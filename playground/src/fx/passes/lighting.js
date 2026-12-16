// Lighting pass: the light arriving at each art pixel, kept separate from the art (the composite multiplies the
// albedo by it). Ambient + the sun or moon (dimmed by its cast shadows) + point lights with a soft falloff; on the
// ground the pools lie flat (stretched sideways). Point lights reach the play plane fully and the far layers less.
// The character answers the light: an outline pixel whose neighbour toward a light is not the character gets a rim.

import { program, bindTex, FULLSCREEN_VS, GLSL_COMMON } from '../../core/gl.js';

export const MAX_LIGHTS = 32;
/** character key lights at once: F.charKey (the hero's) and F.charKeys (any other figure's) */
export const MAX_CK = 6;

const LIGHT_FS = `#version 300 es
precision highp float; precision highp int;
${GLSL_COMMON}
#define MAX_CK ${MAX_CK}
uniform sampler2D uAlb, uEmi, uShd;
uniform vec2 uRes, uSunDir; uniform vec3 uAmb, uSun;
uniform int uN; uniform vec4 uLP[${MAX_LIGHTS}]; uniform vec4 uLC[${MAX_LIGHTS}];
uniform float uShadow, uRim, uRimOn, uENC, uOn, uSteps;
uniform int uCKN; uniform vec4 uCK[MAX_CK]; uniform vec4 uCKC[MAX_CK];   // each character's own key light: x, y, radius, amount; colour
out vec4 o;
int flagAt(ivec2 p) { return int(texelFetch(uEmi, p, 0).a * 4.0 + 0.5); }
void main() {
  ivec2 ip = ivec2(gl_FragCoord.xy); vec2 P = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  if (uOn < 0.5) { o = vec4(vec3(uENC), 1.0); return; }
  vec4 A = texelFetch(uAlb, ip, 0); int f = flagAt(ip);
  if (A.a > 0.97) { o = vec4(vec3(uENC), 1.0); return; }        // the sky shows its own colour
  vec4 S = texelFetch(uShd, ip, 0);
  bool recv = f == 2 || f == 3;
  vec3 sh = recv ? S.rgb * uShadow : vec3(0.0);
  float ao = recv ? 1.0 - S.a * uShadow * 0.6 : 1.0;
  // how much a point light on the play plane reaches this layer: fully on the play plane, a faint spill on the mid
  // trees (they stand well behind the lamp), nothing farther back
  float near = (1.0 - 0.9 * smoothstep(0.22, 0.5, A.a)) * (1.0 - smoothstep(0.5, 0.7, A.a));
  vec3 L = uAmb + uSun * (1.0 - sh.b);
  bool rim = f == 4 && uRimOn > 0.5;
  if (rim && length(uSun) > 0.01) {                               // the sun's rim
    ivec2 q = ip + ivec2(abs(uSunDir.x) > 0.38 ? int(sign(uSunDir.x)) : 0, abs(uSunDir.y) > 0.38 ? -int(sign(uSunDir.y)) : 0);
    if (flagAt(q) != 4) L += uSun * uRim * 1.2;
  }
  for (int i = 0; i < ${MAX_LIGHTS}; i++) {
    if (i >= uN) break;
    vec2 d = P - uLP[i].xy;
    if (f == 2) d.y *= 2.2;                                       // pools lie flat on the ground
    float r = uLC[i].w, dist = length(d);
    float a = clamp(1.0 - dist / r, 0.0, 1.0); a = a * a * (3.0 - 2.0 * a);
    int ch = int(uLP[i].w + 0.5);
    float s = ch == 0 ? sh.r : (ch == 1 ? sh.g : 0.0);
    vec3 c = uLC[i].rgb * a * (1.0 - s) * near;
    if (rim && a > 0.0) {
      vec2 dir = -d / max(dist, 0.001);
      ivec2 q = ip + ivec2(abs(dir.x) > 0.38 ? int(sign(dir.x)) : 0, abs(dir.y) > 0.38 ? -int(sign(dir.y)) : 0);
      if (flagAt(q) != 4) c *= 1.0 + uRim * 1.6;
    }
    L += c;
  }
  // pixelated light: what the lamps add over the ambient is held in whole steps, as a pixel artist paints a pool of
  // light in a few flat bands; a band's edge gets a thin ordered-dither seam (the character: none, it stays clean)
  if (uSteps > 0.5) {
    vec3 base = uAmb + uSun * (1.0 - sh.b), add = max(L - base, 0.0);
    float m = max(max(add.r, add.g), add.b);
    if (m > 0.0) {
      float d = f == 4 ? 0.5 : 0.5 + (bayer4(ip) - 0.5) * 0.4;
      add *= (floor(m * uSteps + d) / uSteps) / m;
    }
    L = base + add;
  }
  // the night look on the character in any scene: the surroundings' light pulled down on the figure and a warm key
  // beside it that models one side and rims the outline facing it, as a lamp does at night
  // (one key per figure on screen: each figure gets the pull down and the warm key beside it, never the pull down alone)
  if (f == 4 && uRimOn > 0.5 && uCKN > 0) {
    vec3 c = vec3(0.0); float w = 0.0;
    for (int i = 0; i < MAX_CK; i++) {
      if (i >= uCKN) break;
      vec4 K = uCK[i]; if (K.w <= 0.0) continue;
      vec2 d = P - K.xy; float dist = length(d);
      float a = clamp(1.0 - dist / K.z, 0.0, 1.0); a = a * a * (3.0 - 2.0 * a);
      vec3 ci = uCKC[i].rgb * a;
      vec2 dir = -d / max(dist, 0.001);
      ivec2 q = ip + ivec2(abs(dir.x) > 0.38 ? int(sign(dir.x)) : 0, abs(dir.y) > 0.38 ? -int(sign(dir.y)) : 0);
      if (flagAt(q) != 4) ci *= 1.0 + max(uRim, 0.6) * 1.6;
      c += ci; w = max(w, K.w);
    }
    float m = max(max(c.r, c.g), c.b);
    if (uSteps > 0.5 && m > 0.0) c *= (floor(m * uSteps + 0.5) / uSteps) / m;
    L = mix(L, L * 0.42 + c, w);
  }
  o = vec4(L * ao * uENC, 1.0);
}`;

export function createLightPass(gl, geo) {
  const p = program(gl, FULLSCREEN_VS, LIGHT_FS, 'lighting');
  const LP = new Float32Array(MAX_LIGHTS * 4), LC = new Float32Array(MAX_LIGHTS * 4), CK = new Float32Array(MAX_CK * 4), CKC = new Float32Array(MAX_CK * 4);
  return {
    /** lights: { x, y, color:[r,g,b] (intensity in), radius, channel (0 fire, 1 lamp, 2 none) } */
    draw(F, T) {
      const n = Math.min(MAX_LIGHTS, F.lights.length);
      LP.fill(0); LC.fill(0);
      for (let i = 0; i < n; i++) { const L = F.lights[i]; LP.set([L.x, L.y, L.z ?? 0, L.channel ?? 2], i * 4); LC.set([L.color[0], L.color[1], L.color[2], L.radius], i * 4); }
      const keys = (F.charKey ? [F.charKey] : []).concat(F.charKeys ?? []).slice(0, MAX_CK);
      CK.fill(0); CKC.fill(0); keys.forEach((k, i) => { CK.set(k.pos, i * 4); CKC.set([k.color[0], k.color[1], k.color[2], 0], i * 4); });
      bindTex(gl, 0, T.scene.tex[0]); bindTex(gl, 1, T.scene.tex[1]); bindTex(gl, 2, T.shadow.tex[0]);
      p.use().set({ uAlb: 0, uEmi: 1, uShd: 2, uRes: F.res, uAmb: F.ambient, uSun: F.sun, uSunDir: F.sunDir, uN: n, uLP: LP, uLC: LC,
        uShadow: F.shadowAmt, uRim: F.rim, uRimOn: F.rimOn ? 1 : 0, uENC: T.enc, uOn: F.lightingOn ? 1 : 0, uSteps: F.values.pixelLight ? F.values.lightSteps : 0,
        uCKN: keys.length, uCK: CK, uCKC: CKC });
      geo.fullscreen();
    },
  };
}

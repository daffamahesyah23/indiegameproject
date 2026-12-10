// Post pass, at the art resolution: composite (albedo × light + emissive + particles + god rays + light volumes), fog
// and ground mist, bloom, then the film look: exposure, white balance, contrast, saturation, lift/gamma/gain, split
// toning, a soft shoulder, vignette, grain and ordered dithering. Every stage has its own switch; with all of them
// off and the light off, the output is the art's own colours, byte for byte.

import { program, bindTex, FULLSCREEN_VS, GLSL_COMMON } from '../../core/gl.js';

const POST_FS = `#version 300 es
precision highp float; precision highp int;
${GLSL_COMMON}
uniform sampler2D uAlb, uEmi, uLight, uGod, uPart, uBloomA, uBloomC;
uniform vec2 uRes; uniform float uTime, uCamX, uENC, uLightOn, uEmisGain;
// volumes
uniform float uVolOn, uVolAmt, uGodOn, uGodAmt, uGroundY;
uniform vec4 uLamp; uniform vec3 uLampCol; uniform vec4 uWin; uniform vec4 uWinCol;
// fog
uniform float uFogOn, uFog, uMist; uniform vec3 uFogCol;
// bloom
uniform float uBloomOn, uBloom;
// grade
uniform float uGradeOn, uExposure, uBright, uContrast, uSat, uTemp, uTint, uGamma, uSplitAmt;
uniform vec3 uLift, uGain, uSplitS, uSplitH;
// film
uniform float uVigOn, uVig, uGrainOn, uGrain, uDitherOn, uLevels, uFrame, uSteps;
out vec4 o;

// light in the air held in whole steps (pixelated light), with a thin dithered seam at each step
vec3 qz(vec3 v, ivec2 ip, bool sky) {
  if (uSteps < 0.5) return v;
  float m = max(max(v.r, v.g), v.b); if (m <= 0.0) return v;
  float n = uSteps * 1.5;
  float d = sky ? 0.5 : 0.5 + (bayer4(ip) - 0.5) * 0.3;   // in the sky: held rings; in the world: a thin dithered seam
  return v * (floor(m * n + d) / n) / m;
}
// a cone of lamp light seen in the air: from the lantern down to the ground, soft at its edges, drifting
float lampCone(vec2 P) {
  vec2 d = P - uLamp.xy; if (d.y < 1.0 || P.y > uGroundY + 14.0) return 0.0;
  float spread = abs(d.x) / (d.y * 0.62 + 2.0);
  float edge = 1.0 - smoothstep(0.55, 1.0, spread);
  float fall = 1.0 - smoothstep(0.0, uGroundY + 14.0 - uLamp.y, d.y);
  float drift = 0.75 + 0.25 * vnoise(vec2((P.x + uCamX) * 0.08 + uTime * 0.25, P.y * 0.06 - uTime * 0.15));
  return edge * (0.35 + 0.65 * fall) * drift;
}
// light falling out of the window: a slanted beam from the sill to the ground in front of the wall
float windowBeam(vec2 P) {
  if (P.y < uWin.y || P.y > uGroundY + 16.0) return 0.0;
  float t = (P.y - uWin.y) / (uGroundY + 16.0 - uWin.y);
  float x0 = mix(uWin.x, uWin.x + 4.0, t), x1 = mix(uWin.z, uWin.z + 22.0, t);
  if (P.x < x0 || P.x > x1) return 0.0;
  float side = min(P.x - x0, x1 - P.x) / max(1.0, (x1 - x0) * 0.5);
  float drift = 0.8 + 0.2 * vnoise(vec2((P.x + uCamX) * 0.1 - uTime * 0.2, P.y * 0.1));
  return smoothstep(0.0, 0.5, side) * (1.0 - t * 0.7) * drift;
}

void main() {
  ivec2 ip = ivec2(gl_FragCoord.xy); vec2 P = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y); vec2 uv = gl_FragCoord.xy / uRes;
  vec4 A = texelFetch(uAlb, ip, 0), E = texelFetch(uEmi, ip, 0);
  bool sky = A.a > 0.97;
  vec3 L = uLightOn > 0.5 ? texelFetch(uLight, ip, 0).rgb / uENC : vec3(1.0);
  vec3 c = sky ? A.rgb : A.rgb * L;
  if (uLightOn > 0.5) c += E.rgb * uEmisGain;
  c += texelFetch(uPart, ip, 0).rgb;
  vec3 air3 = vec3(0.0);
  if (uGodOn > 0.5) air3 += texture(uGod, uv).rgb * uGodAmt;
  if (uVolOn > 0.5) {
    float air = 0.45 + uFog * 0.55;
    air3 += uLampCol * lampCone(P) * uLamp.z * 0.22 * uVolAmt * air;
    air3 += uWinCol.rgb * windowBeam(P) * uWinCol.a * 0.2 * uVolAmt * air;
  }
  c += qz(air3, ip, sky);
  // fog: farther layers fade into the air's colour (lit a little by the lights in it); a mist band lies on the ground
  if (uFogOn > 0.5 && uFog > 0.0) {
    vec3 fogLit = uFogCol + max(L - 1.0, 0.0) * 0.25 * uFogCol;
    float f = sky ? 0.25 * smoothstep(0.45, 0.85, P.y / uRes.y) : pow(A.a, 1.15);
    c = mix(c, fogLit, clamp(f * uFog * 0.85, 0.0, 0.9));
    float band = smoothstep(uGroundY - 46.0, uGroundY - 6.0, P.y) * (1.0 - smoothstep(uGroundY + 6.0, uGroundY + 34.0, P.y));
    float n = fbm(vec2((P.x + uCamX * 0.92) / 46.0 + uTime * 0.035, P.y / 11.0 - uTime * 0.01));
    float m = floor(clamp((n - 0.42) * 2.6, 0.0, 1.0) * 4.0) / 4.0;   // mist in held steps
    vec3 mistLit = uFogCol * 1.05 + max(L - 1.0, 0.0) * 0.35 * uFogCol;
    c = mix(c, mistLit, m * band * uMist * min(1.0, uFog) * 0.55);
  }
  if (uBloomOn > 0.5) c += (texture(uBloomA, uv).rgb * 0.55 + texture(uBloomC, uv).rgb * 0.75) * uBloom;
  // grade
  if (uGradeOn > 0.5) {
    c *= exp2(uExposure);
    c *= vec3(1.0 + uTemp * 0.10, 1.0 + uTemp * 0.015 - uTint * 0.04, 1.0 - uTemp * 0.13);
    c = max(c, 0.0);
    c = mix(c, 0.8 + 0.2 * (1.0 - exp(-(c - 0.8) / 0.2)), step(0.8, c));   // a soft shoulder: highlights roll off toward 1, never past it
    c = (c - 0.5) * uContrast + 0.5 + uBright;
    float l = luma(c);
    c = mix(vec3(l), c, uSat);
    c = uGain * (c + uLift * (1.0 - c));
    c = pow(max(c, 0.0), vec3(1.0 / uGamma));
    l = clamp(luma(c), 0.0, 1.0);
    c += (uSplitS - luma(uSplitS)) * (1.0 - l) * (1.0 - l) * uSplitAmt + (uSplitH - luma(uSplitH)) * l * l * uSplitAmt;   // hue only
  }
  if (uVigOn > 0.5) {
    vec2 q = (uv - 0.5) * vec2(1.0, 0.82);
    c *= 1.0 - smoothstep(0.32, 0.78, length(q)) * uVig * 0.8;
  }
  if (uGrainOn > 0.5) {
    float g = hash12(P + vec2(uFrame * 37.0, uFrame * 17.0)) - 0.5;
    c += g * uGrain * 0.11 * (1.0 - clamp(luma(c), 0.0, 1.0) * 0.5);
  }
  c = clamp(c, 0.0, 1.0);
  if (uDitherOn > 0.5) c = floor(c * uLevels + bayer4(ip)) / uLevels;
  o = vec4(c, 1.0);
}`;

export function createPostPass(gl, geo) {
  const p = program(gl, FULLSCREEN_VS, POST_FS, 'post');
  return {
    draw(F, T) {
      const v = F.values;
      bindTex(gl, 0, T.scene.tex[0]); bindTex(gl, 1, T.scene.tex[1]); bindTex(gl, 2, T.light.tex[0]); bindTex(gl, 3, T.god.tex[0]);
      bindTex(gl, 4, T.part.tex[0]); bindTex(gl, 5, T.bloomA.tex[0]); bindTex(gl, 6, T.bloomC.tex[0]);
      const G = F.grade;
      p.use().set({
        uAlb: 0, uEmi: 1, uLight: 2, uGod: 3, uPart: 4, uBloomA: 5, uBloomC: 6,
        uRes: F.res, uTime: F.time, uCamX: F.camX, uENC: T.enc, uLightOn: F.lightingOn ? 1 : 0, uEmisGain: F.emisGain,
        uVolOn: v.volumes && F.lightingOn ? 1 : 0, uVolAmt: v.godrays, uGodOn: v.godraysOn ? 1 : 0, uGodAmt: v.godrays, uGroundY: F.groundY,
        uLamp: F.vol.lamp, uLampCol: F.vol.lampCol, uWin: F.vol.win, uWinCol: F.vol.winCol,
        uFogOn: v.fogOn ? 1 : 0, uFog: v.fog, uMist: F.mist, uFogCol: F.fogCol,
        uBloomOn: v.bloomOn ? 1 : 0, uBloom: v.bloom,
        uGradeOn: v.grade ? 1 : 0, uExposure: v.exposure, uBright: v.brightness, uContrast: v.contrast, uSat: v.saturation, uTemp: v.temperature, uTint: G.tint,
        uGamma: G.gamma, uLift: G.lift, uGain: G.gain, uSplitS: G.splitS, uSplitH: G.splitH, uSplitAmt: G.splitAmt,
        uVigOn: v.vignetteOn ? 1 : 0, uVig: v.vignette, uGrainOn: v.grainOn ? 1 : 0, uGrain: v.grain, uDitherOn: v.dither ? 1 : 0, uLevels: v.ditherLevels, uFrame: F.frame, uSteps: v.pixelLight && F.lightingOn ? v.lightSteps : 0,
      });
      geo.fullscreen();
    },
  };
}

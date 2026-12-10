// God rays: light scattered toward the camera from the sun or moon. From each pixel we march toward the light's screen
// position and gather how much open sky lies along the way: silhouettes (tree canopies, the roof) cut the gathered
// light into shafts. Computed at half the art resolution and read back smoothly; it is light only, never art.

import { program, bindTex, FULLSCREEN_VS, GLSL_COMMON } from '../../core/gl.js';

const GOD_FS = `#version 300 es
precision highp float; precision highp int;
${GLSL_COMMON}
uniform sampler2D uAlb, uEmi; uniform vec2 uRes, uSun; uniform vec3 uCol; uniform float uDecay, uReach;
out vec4 o;
const int N = 56;
float skyAt(vec2 q) {
  ivec2 t = ivec2(clamp(q.x, 0.0, uRes.x - 1.0), clamp(uRes.y - 1.0 - q.y, 0.0, uRes.y - 1.0));
  vec4 a = texelFetch(uAlb, t, 0);
  float sky = step(0.97, a.a);
  return sky * (0.35 + 0.65 * luma(a.rgb) + luma(texelFetch(uEmi, t, 0).rgb));
}
void main() {
  vec2 P = vec2(gl_FragCoord.x * 2.0, uRes.y - gl_FragCoord.y * 2.0);
  vec2 delta = (uSun - P) * uReach / float(N);
  vec2 q = P; float acc = 0.0, w = 1.0, sum = 0.0;
  for (int i = 0; i < N; i++) { q += delta; acc += skyAt(q) * w; sum += w; w *= uDecay; }
  acc /= sum;
  float self = skyAt(P);
  float shaft = max(acc - 0.18, 0.0) * 1.4;              // keep the shafts, drop the even glow
  o = vec4(uCol * shaft * (1.0 - min(self, 1.0) * 0.7), 1.0);
}`;

export function createGodrayPass(gl, geo) {
  const p = program(gl, FULLSCREEN_VS, GOD_FS, 'godrays');
  return {
    draw(F, T) {
      bindTex(gl, 0, T.scene.tex[0]); bindTex(gl, 1, T.scene.tex[1]);
      p.use().set({ uAlb: 0, uEmi: 1, uRes: F.res, uSun: F.godSun, uCol: F.godCol, uDecay: 0.972, uReach: 0.9 });
      geo.fullscreen();
    },
  };
}

// Selective bloom: only what glows by itself (emissive surfaces, flames, fireflies, embers, the sun's disk) and light
// pools far over white feed it, so sprites never smear. Bright-pass at half resolution, then a gaussian at half and
// at quarter resolution; the post pass adds both back. Glow is light, never a drawn halo.

import { program, bindTex, FULLSCREEN_VS } from '../../core/gl.js';

const BRIGHT_FS = `#version 300 es
precision highp float;
uniform sampler2D uAlb, uEmi, uLight, uPart; uniform float uENC, uEmisGain, uThresh, uLightOn;
out vec4 o;
void main() {
  vec3 s = vec3(0.0);
  for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) {
    ivec2 t = ivec2(gl_FragCoord.xy) * 2 + ivec2(i, j);
    vec4 A = texelFetch(uAlb, t, 0); vec4 E = texelFetch(uEmi, t, 0); vec4 Pt = texelFetch(uPart, t, 0);
    vec3 lit = A.a > 0.97 ? A.rgb : A.rgb * (uLightOn > 0.5 ? texelFetch(uLight, t, 0).rgb / uENC : vec3(1.0));
    s += E.rgb * uEmisGain * 1.4 + max(lit - uThresh, 0.0) * 0.6 + Pt.rgb * Pt.a * 1.5;
  }
  o = vec4(s * 0.25, 1.0);
}`;

const BLUR_FS = `#version 300 es
precision highp float;
uniform sampler2D uSrc; uniform vec2 uDir; in vec2 vUv; out vec4 o;
void main() {
  vec2 px = uDir / vec2(textureSize(uSrc, 0));
  vec3 c = texture(uSrc, vUv).rgb * 0.227;
  c += (texture(uSrc, vUv + px * 1.385).rgb + texture(uSrc, vUv - px * 1.385).rgb) * 0.316;
  c += (texture(uSrc, vUv + px * 3.231).rgb + texture(uSrc, vUv - px * 3.231).rgb) * 0.070;
  o = vec4(c, 1.0);
}`;

const COPY_FS = `#version 300 es
precision highp float;
uniform sampler2D uSrc; in vec2 vUv; out vec4 o;
void main() { o = vec4(texture(uSrc, vUv).rgb, 1.0); }`;

export function createBloomPass(gl, geo) {
  const bright = program(gl, FULLSCREEN_VS, BRIGHT_FS, 'bloom-bright');
  const blur = program(gl, FULLSCREEN_VS, BLUR_FS, 'bloom-blur');
  const copy = program(gl, FULLSCREEN_VS, COPY_FS, 'bloom-copy');
  const pass = (prog, src, dst, set) => { gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fb); gl.viewport(0, 0, dst.w, dst.h); bindTex(gl, 0, src.tex[0]); prog.use().set({ uSrc: 0, ...set }); geo.fullscreen(); };
  return {
    draw(F, T) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, T.bloomA.fb); gl.viewport(0, 0, T.bloomA.w, T.bloomA.h);
      bindTex(gl, 0, T.scene.tex[0]); bindTex(gl, 1, T.scene.tex[1]); bindTex(gl, 2, T.light.tex[0]); bindTex(gl, 3, T.part.tex[0]);
      bright.use().set({ uAlb: 0, uEmi: 1, uLight: 2, uPart: 3, uENC: T.enc, uEmisGain: F.emisGain, uThresh: 1.05, uLightOn: F.lightingOn ? 1 : 0 });
      geo.fullscreen();
      pass(blur, T.bloomA, T.bloomB, { uDir: [1, 0] });
      pass(blur, T.bloomB, T.bloomA, { uDir: [0, 1] });         // A: half-res glow
      pass(copy, T.bloomA, T.bloomC, {});                       // down to quarter
      pass(blur, T.bloomC, T.bloomD, { uDir: [1.5, 0] });
      pass(blur, T.bloomD, T.bloomC, { uDir: [0, 1.5] });       // C: quarter-res wide glow
    },
  };
}

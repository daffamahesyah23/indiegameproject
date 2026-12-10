// Present: the finished art-resolution frame to the screen at a whole-number scale, nearest neighbour, centred
// (every art pixel the same size). Compare mode shows the original graphics (the art's own colours, no light, no
// effects) left of a divider and the processed frame right of it.

import { program, bindTex, FULLSCREEN_VS } from '../../core/gl.js';

const PRESENT_FS = `#version 300 es
precision highp float;
uniform sampler2D uFinal, uOrig; uniform vec2 uRes, uCanvas, uOff; uniform float uScale, uCompare, uSplit;
out vec4 o;
void main() {
  vec2 fc = vec2(gl_FragCoord.x, uCanvas.y - gl_FragCoord.y) - uOff;
  vec2 lp = floor(fc / uScale);
  if (lp.x < 0.0 || lp.y < 0.0 || lp.x >= uRes.x || lp.y >= uRes.y) { o = vec4(0.02, 0.02, 0.03, 1.0); return; }
  ivec2 t = ivec2(lp.x, uRes.y - 1.0 - lp.y);
  vec3 c = texelFetch(uFinal, t, 0).rgb;
  if (uCompare > 0.5) {
    float sx = floor(uSplit * uRes.x);
    if (lp.x < sx) c = texelFetch(uOrig, t, 0).rgb;
    if (lp.x == sx) c = vec3(1.0, 0.86, 0.55);
  }
  o = vec4(c, 1.0);
}`;

export function createPresentPass(gl, geo) {
  const p = program(gl, FULLSCREEN_VS, PRESENT_FS, 'present');
  return {
    /** returns the layout used (scale and offset in device px), for mapping pointer positions */
    draw(T, canvasW, canvasH, compare, split) {
      const W = T.final.w, H = T.final.h;
      const scale = Math.max(1, Math.floor(Math.min(canvasW / W, canvasH / H)));
      const off = [Math.floor((canvasW - W * scale) / 2), Math.floor((canvasH - H * scale) / 2)];
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvasW, canvasH);
      bindTex(gl, 0, T.final.tex[0]); bindTex(gl, 1, T.scene.tex[0]);
      p.use().set({ uFinal: 0, uOrig: 1, uRes: [W, H], uCanvas: [canvasW, canvasH], uOff: off, uScale: scale, uCompare: compare ? 1 : 0, uSplit: split });
      geo.fullscreen();
      return { scale, off };
    },
  };
}

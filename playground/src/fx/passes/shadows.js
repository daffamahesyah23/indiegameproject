// Shadow pass: each caster's silhouette (its own sprite, any shape) laid on the ground away from each shadow light,
// flattened and sheared as a low light would throw it; plus a soft contact shadow under each caster's feet.
// Channels: r = from the campfire, g = from the street lamp, b = from the sun or moon, a = contact (ambient occlusion).
// Blended with MAX, so overlapping shadows never double up; the light pass uses them on ground and grass only.

import { program, bindTex } from '../../core/gl.js';

const CAST_VS = `#version 300 es
layout(location=0) in vec2 aPos;
uniform vec2 uRes, uFoot, uSize; uniform float uShear, uSquash;
out vec2 vLocal;
void main() {
  vLocal = aPos;
  float h = (1.0 - aPos.y) * uSize.y;            // height above the feet
  vec2 p = vec2(uFoot.x + (aPos.x - 0.5) * uSize.x + h * uShear, uFoot.y + h * uSquash);
  vec2 c = p / uRes * 2.0 - 1.0; gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
}`;

const CAST_FS = `#version 300 es
precision highp float;
uniform sampler2D uTex; uniform vec4 uSrc, uMask; uniform float uFlip;
in vec2 vLocal; out vec4 o;
void main() {
  vec2 l = vec2(uFlip > 0.5 ? 1.0 - vLocal.x : vLocal.x, vLocal.y);
  vec4 c = texelFetch(uTex, ivec2(floor(uSrc.xy + l * uSrc.zw)), 0);
  if (c.a < 0.5) discard;
  float fade = 1.0 - (1.0 - vLocal.y) * 0.55;        // lighter toward the tip
  o = uMask * (floor(fade * 4.0 + 0.5) / 4.0);       // in held steps
}`;

const BLOB_VS = `#version 300 es
layout(location=0) in vec2 aPos;
uniform vec2 uRes; uniform vec4 uDst; out vec2 vLocal;
void main() { vLocal = aPos; vec2 p = uDst.xy + aPos * uDst.zw; vec2 c = p / uRes * 2.0 - 1.0; gl_Position = vec4(c.x, -c.y, 0.0, 1.0); }`;

const BLOB_FS = `#version 300 es
precision highp float;
uniform vec4 uMask; in vec2 vLocal; out vec4 o;
void main() { float d = length(vLocal * 2.0 - 1.0); if (d > 1.0) discard; o = uMask * (d < 0.6 ? 1.0 : 0.55); }`;

export function createShadowPass(gl, geo) {
  const cast = program(gl, CAST_VS, CAST_FS, 'shadow-cast');
  const blob = program(gl, BLOB_VS, BLOB_FS, 'shadow-blob');
  const MASK = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]];
  return {
    /**
     * @param {{ res: number[], casters: any[], lights: any[], sun: any, strength: number }} F
     * casters: { tex, src:[x,y,w,h], foot:[x,y] (screen), size:[w,h], flip }
     * lights: { x, y, z, radius, channel (0 fire, 1 lamp), strength }; sun: { shear, strength } | null
     */
    draw(F) {
      gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE);
      cast.use().set({ uRes: F.res, uTex: 0 });
      for (const c of F.casters) {
        bindTex(gl, 0, c.tex);
        cast.set({ uFoot: c.foot, uSize: c.size, uSrc: c.src, uFlip: c.flip ? 1 : 0 });
        for (const L of F.lights) {
          const dx = c.foot[0] - L.x, dist = Math.hypot(dx, (c.foot[1] - L.y) * 0.5);
          if (dist > L.radius || L.strength <= 0.01) continue;
          const reach = 1 - dist / L.radius, s = L.strength * Math.min(1, reach * 1.6);
          const shear = Math.max(-2.2, Math.min(2.2, dx / Math.max(10, L.z)));
          cast.set({ uShear: shear, uSquash: 0.22 + 0.1 * Math.min(1, Math.abs(shear)), uMask: MASK[L.channel].map((v) => v * s) });
          geo.quad();
        }
        if (F.sun && F.sun.strength > 0.01) {
          cast.set({ uShear: F.sun.shear, uSquash: 0.2, uMask: MASK[2].map((v) => v * F.sun.strength) });
          geo.quad();
        }
      }
      blob.use().set({ uRes: F.res });
      for (const c of F.casters) {
        const w = Math.max(6, Math.round(c.contact ?? c.size[0] * 0.5));
        blob.set({ uDst: [Math.round(c.foot[0] - w / 2), c.foot[1] - 1, w, 4], uMask: [0, 0, 0, 0.75] });
        geo.quad();
      }
      gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND);
    },
  };
}

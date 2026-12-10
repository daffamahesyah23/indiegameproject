// Scene pass: draws the sky, the layers, the sprites and solid particles into two buffers at the art resolution:
//   0: albedo rgb (the art's own colours, unlit) + depth in alpha (0 near … 1 sky)
//   1: emissive rgb + material flag in alpha (flag / 4: 0 sky, 1 world, 2 ground, 3 foliage, 4 character)
// Sprites are sampled with texelFetch at whole texels: the art is never filtered or resampled.

import { program, bindTex, FULLSCREEN_VS, GLSL_COMMON } from '../../core/gl.js';

const SPRITE_VS = `#version 300 es
layout(location=0) in vec2 aPos;
uniform vec2 uRes; uniform vec4 uDst;
out vec2 vLocal;
void main() { vLocal = aPos; vec2 p = uDst.xy + aPos * uDst.zw; vec2 c = p / uRes * 2.0 - 1.0; gl_Position = vec4(c.x, -c.y, 0.0, 1.0); }`;

const SPRITE_FS = `#version 300 es
precision highp float; precision highp int;
uniform sampler2D uTex, uEmis; uniform int uHasEmis;
uniform vec4 uSrc; uniform float uFlip, uDepth, uFlag, uSway, uTime, uPhase; uniform vec3 uTint;
uniform int uToneMode; uniform vec3 uTones[3];   // tone-index art (clouds): red = tone × 60, coloured here
in vec2 vLocal;
layout(location=0) out vec4 oAlb; layout(location=1) out vec4 oEmi;
void main() {
  vec2 l = vec2(uFlip > 0.5 ? 1.0 - vLocal.x : vLocal.x, vLocal.y);
  ivec2 ts = textureSize(uTex, 0);
  ivec2 ti = ivec2(floor(uSrc.xy + l * uSrc.zw));
  if (uSway > 0.0) {   // wind: rows high on the layer lean, in whole texels
    float h = clamp(1.0 - l.y, 0.0, 1.0);
    float s = sin(uTime * 1.1 + float(ti.x) * 0.045 + uPhase) * 0.7 + sin(uTime * 2.3 + float(ti.x) * 0.13) * 0.3;
    ti.x += int(floor(s * uSway * h * 2.0 + 0.5));
  }
  ti.x = ((ti.x % ts.x) + ts.x) % ts.x; ti.y = clamp(ti.y, 0, ts.y - 1);
  vec4 c = texelFetch(uTex, ti, 0);
  if (c.a < 0.5) discard;
  if (uToneMode == 1) { int k = clamp(int(c.r * 255.0 / 60.0 + 0.5), 1, 3); c.rgb = uTones[k - 1]; }
  oAlb = vec4(c.rgb * (uToneMode == 1 ? vec3(1.0) : uTint), uDepth);
  vec3 e = vec3(0.0);
  if (uHasEmis == 1) { vec4 ec = texelFetch(uEmis, ti, 0); e = ec.rgb * ec.a; }
  oEmi = vec4(e, uFlag / 4.0);
}`;

const SKY_FS = `#version 300 es
precision highp float; precision highp int;
${GLSL_COMMON}
uniform vec2 uRes; uniform vec3 uTop, uMid, uHor, uBodyCol; uniform vec4 uBody; uniform float uStars, uTime;
layout(location=0) out vec4 oAlb; layout(location=1) out vec4 oEmi;
void main() {
  vec2 P = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y); ivec2 ip = ivec2(gl_FragCoord.xy);
  float t = clamp(P.y / (uRes.y * 0.8), 0.0, 1.0);
  // a banded sky: 16 bands, each edge broken by an ordered dither, as a pixel artist paints a gradient
  float tb = t * 16.0, band = (floor(tb) + step(bayer4(ip), fract(tb))) / 16.0;
  vec3 c = band < 0.55 ? mix(uTop, uMid, band / 0.55) : mix(uMid, uHor, (band - 0.55) / 0.45);
  vec3 e = vec3(0.0);
  if (uStars > 0.0 && t < 0.8) {
    float h = hash12(floor(P));
    if (h > 0.993) {
      float tw = step(0.25, hash12(floor(P) + floor(uTime * 2.5)));
      c = mix(c, vec3(0.92, 0.94, 1.0), uStars * (0.35 + 0.65 * (h - 0.993) / 0.007) * (0.45 + 0.55 * tw) * (1.0 - t));
    }
  }
  if (uBody.w > 0.5) {
    vec2 d = P - uBody.xy; float r = length(d);
    if (uBody.w < 1.5) {          // the sun: a disk and two held rings of glow
      if (r < uBody.z) { c = uBodyCol; e = uBodyCol; }
      else if (r < uBody.z * 1.7) c = mix(c, uBodyCol, 0.42);
      else if (r < uBody.z * 2.8) c = mix(c, uBodyCol, 0.16);
    } else {                      // the moon: a lit disk with a few craters, one faint ring
      if (r < uBody.z) {
        float crater = step(0.74, hash12(floor(P * 0.5) + 7.0)) * step(r, uBody.z - 1.2);
        float lit = step(-0.3, dot(d / uBody.z, vec2(-0.6, -0.6)));
        c = uBodyCol * (0.78 + 0.22 * lit) * (1.0 - crater * 0.14); e = c * 0.6;
      } else if (r < uBody.z * 1.9) c = mix(c, uBodyCol, 0.1);
    }
  }
  oAlb = vec4(c, 1.0); oEmi = vec4(e, 0.0);
}`;

const POINT_VS = `#version 300 es
layout(location=0) in vec2 aPos; layout(location=1) in vec4 aCol;
uniform vec2 uRes; out vec4 vCol;
void main() { vCol = aCol; vec2 c = aPos / uRes * 2.0 - 1.0; gl_Position = vec4(c.x, -c.y, 0.0, 1.0); gl_PointSize = 1.0; }`;

const SOLID_FS = `#version 300 es
precision highp float;
in vec4 vCol; layout(location=0) out vec4 oAlb; layout(location=1) out vec4 oEmi;
void main() { oAlb = vec4(vCol.rgb, 0.18); oEmi = vec4(0.0, 0.0, 0.0, 3.0 / 4.0); }`;

export { POINT_VS };

export function createScenePass(gl, geo) {
  const sprite = program(gl, SPRITE_VS, SPRITE_FS, 'sprite');
  const sky = program(gl, FULLSCREEN_VS, SKY_FS, 'sky');
  const solid = program(gl, POINT_VS, SOLID_FS, 'solid-points');
  const vao = gl.createVertexArray(), buf = gl.createBuffer();
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 24, 8);
  gl.bindVertexArray(null);

  return {
    /** @param {{ res: number[], sky: any, sprites: any[], solidPoints: Float32Array, time: number }} F */
    draw(F) {
      gl.disable(gl.BLEND);
      sky.use().set({ uRes: F.res, uTop: F.sky.top, uMid: F.sky.mid, uHor: F.sky.hor, uBodyCol: F.sky.bodyCol, uBody: F.sky.body, uStars: F.sky.stars, uTime: F.time });
      geo.fullscreen();
      sprite.use().set({ uRes: F.res, uTex: 0, uEmis: 1, uTime: F.time });
      for (const s of F.sprites) {
        bindTex(gl, 0, s.tex); bindTex(gl, 1, s.emis ?? s.tex);
        sprite.set({ uDst: s.dst, uSrc: s.src, uFlip: s.flip ? 1 : 0, uDepth: s.depth, uFlag: s.flag, uSway: s.sway ?? 0, uPhase: s.phase ?? 0, uTint: s.tint ?? [1, 1, 1], uHasEmis: s.emis ? 1 : 0, uToneMode: s.tones ? 1 : 0, ...(s.tones ? { uTones: s.tones } : {}) });
        geo.quad();
      }
      if (F.solidPoints && F.solidPoints.length) {
        solid.use().set({ uRes: F.res });
        gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, F.solidPoints, gl.DYNAMIC_DRAW);
        gl.drawArrays(gl.POINTS, 0, F.solidPoints.length / 6);
        gl.bindVertexArray(null);
      }
    },
  };
}

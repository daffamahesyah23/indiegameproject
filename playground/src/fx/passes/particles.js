// Particle light: points added into their own buffer (one art pixel each). Mode 0 (dust) shows only where light is
// strong (a sunbeam, a lamp's pool), mode 0.5 (rain) always a little and more under lights, mode 1 glows by itself
// (fireflies, embers) and marks itself in alpha so the bloom picks it up.

import { program, bindTex } from '../../core/gl.js';
import { POINT_VS } from './scene.js';

const ADD_FS = `#version 300 es
precision highp float;
uniform sampler2D uLight, uGod; uniform float uENC, uLightOn; uniform vec2 uRes;
in vec4 vCol; out vec4 o;
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
void main() {
  ivec2 ip = ivec2(gl_FragCoord.xy);
  vec3 L = uLightOn > 0.5 ? texelFetch(uLight, ip, 0).rgb / uENC : vec3(1.0);
  vec3 g = texture(uGod, gl_FragCoord.xy / uRes).rgb;
  if (vCol.a > 0.75) o = vec4(vCol.rgb, 1.0);
  else if (vCol.a > 0.25) o = vec4(vCol.rgb * (0.28 + L * 0.35 + g * 2.0), 0.0);
  else o = vec4(vCol.rgb * (max(luma(L) - 0.75, 0.0) * 1.3 * L + g * 5.0 + 0.04), 0.0);
}`;

export function createParticlePass(gl) {
  const p = program(gl, POINT_VS, ADD_FS, 'particles');
  const vao = gl.createVertexArray(), buf = gl.createBuffer();
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 24, 8);
  gl.bindVertexArray(null);
  return {
    draw(F, T) {
      if (!F.points || !F.points.length) return;
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      bindTex(gl, 0, T.light.tex[0]); bindTex(gl, 1, T.god.tex[0]);
      p.use().set({ uLight: 0, uGod: 1, uENC: T.enc, uLightOn: F.lightingOn ? 1 : 0, uRes: F.res });
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, F.points, gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.POINTS, 0, F.points.length / 6);
      gl.bindVertexArray(null); gl.disable(gl.BLEND);
    },
  };
}

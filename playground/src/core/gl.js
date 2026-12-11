// Small WebGL2 helpers: programs with cached uniform locations, textures, render targets and a fullscreen triangle.
// Nothing here knows about the scene; every effect pass builds on these.

export function createContext(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('WebGL2 is not available in this browser.');
  const floatRT = !!gl.getExtension('EXT_color_buffer_float');
  gl.getExtension('OES_texture_float_linear');
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  return { gl, floatRT };
}

function compile(gl, type, src, name) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(s);
    const lines = src.split('\n').map((l, i) => `${String(i + 1).padStart(3)}: ${l}`).join('\n');
    throw new Error(`[${name}] shader compile failed:\n${log}\n${lines}`);
  }
  return s;
}

/** A linked program; `p.u(name)` returns a cached uniform location; `p.set({...})` sets uniforms by value shape. */
export function program(gl, vs, fs, name = 'program') {
  const p = gl.createProgram();
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vs, name + '.vs'));
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs, name + '.fs'));
  gl.bindAttribLocation(p, 0, 'aPos');
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`[${name}] link failed: ${gl.getProgramInfoLog(p)}`);
  const locs = new Map();
  const u = (n) => { if (!locs.has(n)) locs.set(n, gl.getUniformLocation(p, n)); return locs.get(n); };
  const info = new Map();
  const count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i++) { const a = gl.getActiveUniform(p, i); info.set(a.name.replace(/\[0\]$/, ''), a); }
  return {
    prog: p, u, name,
    use() { gl.useProgram(p); return this; },
    /** numbers → float (or int for int/sampler uniforms), arrays → vecN / arrays of vecN by the uniform's declared type */
    set(values) {
      for (const [k, v] of Object.entries(values)) {
        const a = info.get(k); if (!a) continue;
        const loc = u(a.size > 1 ? k + '[0]' : k);
        switch (a.type) {
          case gl.FLOAT: a.size > 1 ? gl.uniform1fv(loc, v) : gl.uniform1f(loc, v); break;
          case gl.FLOAT_VEC2: gl.uniform2fv(loc, v); break;
          case gl.FLOAT_VEC3: gl.uniform3fv(loc, v); break;
          case gl.FLOAT_VEC4: gl.uniform4fv(loc, v); break;
          case gl.INT: case gl.BOOL: case gl.SAMPLER_2D: gl.uniform1i(loc, typeof v === 'boolean' ? (v ? 1 : 0) : v); break;
          default: break;
        }
      }
      return this;
    },
  };
}

/** A texture; `data` may be a canvas/image or a typed array. Nearest sampling by default: the art stays crisp. */
export function texture(gl, w, h, { internal = gl.RGBA8, format = gl.RGBA, type = gl.UNSIGNED_BYTE, filter = gl.NEAREST, wrap = gl.CLAMP_TO_EDGE, data = null } = {}) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  if (data && !(ArrayBuffer.isView(data))) gl.texImage2D(gl.TEXTURE_2D, 0, internal, format, type, data);
  else gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, data);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  return { tex: t, w, h };
}

export const texFromCanvas = (gl, c) => texture(gl, c.width, c.height, { data: c });

/** A render target with one or more colour attachments. `hdr` picks RGBA16F where the GPU can render to it. */
export function target(gl, w, h, attachments, floatRT) {
  const fb = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  const texs = attachments.map((a, i) => {
    const hdr = a.hdr && floatRT;
    const t = texture(gl, w, h, { internal: hdr ? gl.RGBA16F : gl.RGBA8, type: hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, filter: a.filter ?? gl.NEAREST });
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t.tex, 0);
    return t;
  });
  gl.drawBuffers(texs.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
  const st = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
  if (st !== gl.FRAMEBUFFER_COMPLETE) throw new Error('framebuffer incomplete: 0x' + st.toString(16));
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return { fb, tex: texs, w, h, hdr: !!(floatRT && attachments.some((a) => a.hdr)) };
}

export function bindTarget(gl, t) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.fb : null);
  if (t) gl.viewport(0, 0, t.w, t.h);
}

export function bindTex(gl, unit, t) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, t.tex ?? t);
}

/** A unit quad (0..1) and a fullscreen triangle, both on attribute 0. */
export function geometry(gl) {
  const make = (arr) => {
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null); return vao;
  };
  const quad = make([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]);
  const tri = make([-1, -1, 3, -1, -1, 3]);
  return {
    quad() { gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLES, 0, 6); },
    fullscreen() { gl.bindVertexArray(tri); gl.drawArrays(gl.TRIANGLES, 0, 3); },
  };
}

/** The vertex shader of every fullscreen pass. Fragment shaders read pixels with texelFetch(…, ivec2(gl_FragCoord.xy)). */
export const FULLSCREEN_VS = `#version 300 es
layout(location=0) in vec2 aPos;
out vec2 vUv;
void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

/** Shared GLSL: hashes, value noise, the screen-space pixel position (top-left origin, px centres). */
export const GLSL_COMMON = `
float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1, 0)), f.x), mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.03 + 17.1; a *= 0.5; } return s; }
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
float bayer4(ivec2 p) { int i = (p.x & 3) + 4 * (p.y & 3);
  int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5); return (float(m[i]) + 0.5) / 16.0; }
`;

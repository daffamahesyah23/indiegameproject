// The fallback renderer, for browsers without WebGL2 (hardware acceleration off, a blocked GPU, some in-app browsers):
// the same frame description (main.js describe()) composed on the CPU at the art resolution, then shown at a whole
// scale with nearest sampling. It keeps what makes the look: the sky, every layer, ambient and sun, the lamps and the
// campfire with their pools held in whole steps, the night-style key light and rim on the character, emissive windows
// and embers, particles, fog, the colour grade, vignette and grain. Left out: cast shadows, god rays, bloom halos.
// Nothing here changes a pixel of the art: it is multiplied by light, as on the GPU.

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const hash = (x, y) => { let n = (x * 374761393 + y * 668265263) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function createRenderer2D(canvas, W, H) {
  const g = canvas.getContext('2d');
  if (!g) throw new Error('Neither WebGL2 nor a 2D canvas is available in this browser.');
  const view = document.createElement('canvas'); view.width = W; view.height = H;
  const vg = view.getContext('2d'), img = vg.createImageData(W, H), out = img.data;
  const N = W * H;
  const alb = new Float32Array(N * 3), emi = new Float32Array(N * 3), dep = new Float32Array(N), flg = new Uint8Array(N), add = new Float32Array(N * 3);
  const pixCache = new WeakMap();
  /** an image or canvas as RGBA bytes (read once) */
  function pixels(tex) {
    let p = pixCache.get(tex); if (p) return p;
    const c = document.createElement('canvas'); c.width = tex.width; c.height = tex.height;
    const cg = c.getContext('2d', { willReadFrequently: true }); cg.drawImage(tex, 0, 0);
    p = { w: c.width, h: c.height, d: cg.getImageData(0, 0, c.width, c.height).data };
    pixCache.set(tex, p); return p;
  }

  function sky(F) {
    const S = F.sky, [bx, by, bs, kind] = S.body;
    for (let y = 0; y < H; y++) {
      const t = Math.min(1, y / (H * 0.8));
      for (let x = 0; x < W; x++) {
        const i = y * W + x, tb = t * 16, band = (Math.floor(tb) + (BAYER[(y & 3) * 4 + (x & 3)] < tb % 1 ? 1 : 0)) / 16;
        let r, gg, b;
        if (band < 0.55) { const k = band / 0.55; r = S.top[0] + (S.mid[0] - S.top[0]) * k; gg = S.top[1] + (S.mid[1] - S.top[1]) * k; b = S.top[2] + (S.mid[2] - S.top[2]) * k; }
        else { const k = (band - 0.55) / 0.45; r = S.mid[0] + (S.hor[0] - S.mid[0]) * k; gg = S.mid[1] + (S.hor[1] - S.mid[1]) * k; b = S.mid[2] + (S.hor[2] - S.mid[2]) * k; }
        let e = 0;
        if (S.stars > 0 && t < 0.8) {
          const h = hash(x, y);
          if (h > 0.993) { const tw = hash(x + 91, y + Math.floor(F.time * 2.5)) > 0.25 ? 1 : 0, a = S.stars * (0.35 + 0.65 * (h - 0.993) / 0.007) * (0.45 + 0.55 * tw) * (1 - t); r += (0.92 - r) * a; gg += (0.94 - gg) * a; b += (1 - b) * a; }
        }
        if (kind > 0.5) {
          const dx = x + 0.5 - bx, dy = y + 0.5 - by, d = Math.hypot(dx, dy), c = S.bodyCol;
          if (kind < 1.5) {
            if (d < bs) { r = c[0]; gg = c[1]; b = c[2]; e = 1; }
            else { const a = d < bs * 1.7 ? 0.42 : d < bs * 2.8 ? 0.16 : 0; r += (c[0] - r) * a; gg += (c[1] - gg) * a; b += (c[2] - b) * a; }
          } else if (d < bs) { const lit = (dx / bs) * -0.6 + (dy / bs) * -0.6 > -0.3 ? 1 : 0, k = 0.78 + 0.22 * lit; r = c[0] * k; gg = c[1] * k; b = c[2] * k; e = 0.6; }
          else if (d < bs * 1.9) { r += (c[0] - r) * 0.1; gg += (c[1] - gg) * 0.1; b += (c[2] - b) * 0.1; }
        }
        alb[i * 3] = r; alb[i * 3 + 1] = gg; alb[i * 3 + 2] = b; dep[i] = 1; flg[i] = 0;
        emi[i * 3] = r * e; emi[i * 3 + 1] = gg * e; emi[i * 3 + 2] = b * e;
      }
    }
  }

  function sprite(s) {
    const P = pixels(s.tex), E = s.emis ? pixels(s.emis) : null, [sx, sy, sw, sh] = s.src, [dx, dy, dw, dh] = s.dst;
    const x0 = Math.round(dx), y0 = Math.round(dy), tones = s.tones;
    for (let yy = 0; yy < dh; yy++) {
      const y = y0 + yy; if (y < 0 || y >= H) continue;
      const ty = sy + Math.floor(yy * sh / dh); if (ty < 0 || ty >= P.h) continue;
      for (let xx = 0; xx < dw; xx++) {
        const x = x0 + xx; if (x < 0 || x >= W) continue;
        const u = Math.floor(xx * sw / dw); let tx = s.flip ? sx + sw - 1 - u : sx + u;
        tx = ((tx % P.w) + P.w) % P.w;
        const o = (ty * P.w + tx) * 4; if (P.d[o + 3] < 128) continue;
        const i = y * W + x;
        if (tones) { const k = Math.max(1, Math.min(3, Math.round(P.d[o] / 60))) - 1; alb[i * 3] = tones[k * 3]; alb[i * 3 + 1] = tones[k * 3 + 1]; alb[i * 3 + 2] = tones[k * 3 + 2]; }
        else { alb[i * 3] = P.d[o] / 255; alb[i * 3 + 1] = P.d[o + 1] / 255; alb[i * 3 + 2] = P.d[o + 2] / 255; }
        dep[i] = s.depth; flg[i] = s.flag;
        if (E && E.d[o + 3] > 0) { emi[i * 3] = E.d[o] / 255; emi[i * 3 + 1] = E.d[o + 1] / 255; emi[i * 3 + 2] = E.d[o + 2] / 255; }
        else { emi[i * 3] = 0; emi[i * 3 + 1] = 0; emi[i * 3 + 2] = 0; }
      }
    }
  }

  function points(arr, solid) {
    for (let k = 0; k < arr.length; k += 6) {
      const x = Math.floor(arr[k]), y = Math.floor(arr[k + 1]); if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const i = y * W + x;
      if (solid) { alb[i * 3] = arr[k + 2]; alb[i * 3 + 1] = arr[k + 3]; alb[i * 3 + 2] = arr[k + 4]; dep[i] = 0.2; flg[i] = 1; }
      else { add[i * 3] += arr[k + 2]; add[i * 3 + 1] += arr[k + 3]; add[i * 3 + 2] += arr[k + 4]; }
    }
  }

  let shown = { scale: 1, off: [0, 0] };
  return {
    kind: '2d',
    render(F) {
      const v = F.values, lit = F.lightingOn;
      add.fill(0);
      sky(F);
      for (const s of F.sprites) sprite(s);
      if (F.solidPoints) points(F.solidPoints, true);
      if (F.points) points(F.points, false);
      const steps = v.pixelLight && lit ? v.lightSteps : 0, amb = F.ambient, sun = F.sun, Ls = F.lights, ck = F.charKey;
      const flagAt = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : flg[y * W + x]);
      const G = F.grade, grade = v.grade, temp = v.temperature, tint = G.tint ?? 0;
      const fogOn = v.fogOn && v.fog > 0, fog = v.fog, fc = F.fogCol;
      const L = [0, 0, 0], volOn = v.volumes, gy = F.groundY;
      let glowN = 0; while (glowN < Ls.length && Ls[glowN].radius > 40) glowN++;   // the lamps (not the fireflies)
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, f = flg[i], d = dep[i], skyPx = d > 0.97;
        let r = alb[i * 3], gg = alb[i * 3 + 1], b = alb[i * 3 + 2];
        L[0] = 1; L[1] = 1; L[2] = 1;
        if (lit && !skyPx) {
          const near = (1 - 0.9 * sstep(0.22, 0.5, d)) * (1 - sstep(0.5, 0.7, d));
          const b0 = amb[0] + sun[0], b1 = amb[1] + sun[1], b2 = amb[2] + sun[2];
          let a0 = 0, a1 = 0, a2 = 0;
          if (near > 0) for (const l of Ls) {
            const ddx = x + 0.5 - l.x, ddy = (y + 0.5 - l.y) * (f === 2 ? 2.2 : 1), dist = Math.hypot(ddx, ddy);
            if (dist >= l.radius) continue;
            let a = 1 - dist / l.radius; a = a * a * (3 - 2 * a) * near;
            if (f === 4 && F.rimOn) { const ux = -ddx / (dist || 1), uy = -ddy / (dist || 1); if (flagAt(x + (Math.abs(ux) > 0.38 ? Math.sign(ux) : 0), y + (Math.abs(uy) > 0.38 ? Math.sign(uy) : 0)) !== 4) a *= 1 + F.rim * 1.6; }
            a0 += l.color[0] * a; a1 += l.color[1] * a; a2 += l.color[2] * a;
          }
          if (steps > 0) { const m = Math.max(a0, a1, a2); if (m > 0) { const dd = f === 4 ? 0.5 : 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] - 0.5) * 0.4, q = (Math.floor(m * steps + dd) / steps) / m; a0 *= q; a1 *= q; a2 *= q; } }
          L[0] = b0 + a0; L[1] = b1 + a1; L[2] = b2 + a2;
          if (f === 4 && F.rimOn && ck && ck.pos[3] > 0) {   // the night look on the character (lighting.js)
            const ddx = x + 0.5 - ck.pos[0], ddy = y + 0.5 - ck.pos[1], dist = Math.hypot(ddx, ddy);
            let a = Math.max(0, 1 - dist / ck.pos[2]); a = a * a * (3 - 2 * a);
            const ux = -ddx / (dist || 1), uy = -ddy / (dist || 1);
            if (flagAt(x + (Math.abs(ux) > 0.38 ? Math.sign(ux) : 0), y + (Math.abs(uy) > 0.38 ? Math.sign(uy) : 0)) !== 4) a *= 1 + Math.max(F.rim, 0.6) * 1.6;
            let c0 = ck.color[0] * a, c1 = ck.color[1] * a, c2 = ck.color[2] * a; const m = Math.max(c0, c1, c2);
            if (steps > 0 && m > 0) { const q = (Math.floor(m * steps + 0.5) / steps) / m; c0 *= q; c1 *= q; c2 *= q; }
            const w = ck.pos[3]; L[0] += (L[0] * 0.42 + c0 - L[0]) * w; L[1] += (L[1] * 0.42 + c1 - L[1]) * w; L[2] += (L[2] * 0.42 + c2 - L[2]) * w;
          }
          r *= L[0]; gg *= L[1]; b *= L[2];
        }
        if (lit) { r += emi[i * 3] * F.emisGain; gg += emi[i * 3 + 1] * F.emisGain; b += emi[i * 3 + 2] * F.emisGain; }
        r += add[i * 3]; gg += add[i * 3 + 1]; b += add[i * 3 + 2];
        // light in the air: the lamp's cone, the window's beam (post.js), and a small glow round each lamp (for bloom),
        // held in whole steps
        if (lit) {
          let q0 = 0, q1 = 0, q2 = 0;
          if (volOn) {
            const air = 0.45 + fog * 0.55, P = F.vol.lamp, ddx = x + 0.5 - P[0], ddy = y + 0.5 - P[1];
            if (P[2] > 0 && ddy >= 1 && y + 0.5 <= gy + 14) {
              const spread = Math.abs(ddx) / (ddy * 0.62 + 2), k = (1 - sstep(0.55, 1, spread)) * (0.35 + 0.65 * (1 - sstep(0, gy + 14 - P[1], ddy))) * P[2] * 0.22 * v.godrays * air;
              q0 += F.vol.lampCol[0] * k; q1 += F.vol.lampCol[1] * k; q2 += F.vol.lampCol[2] * k;
            }
            const Wn = F.vol.win, wc = F.vol.winCol, py = y + 0.5, px = x + 0.5;
            if (wc[3] > 0 && py >= Wn[1] && py <= gy + 16) {
              const t = (py - Wn[1]) / (gy + 16 - Wn[1]), x0 = Wn[0] + 4 * t, x1 = Wn[2] + 22 * t;
              if (px >= x0 && px <= x1) { const k = sstep(0, 0.5, Math.min(px - x0, x1 - px) / Math.max(1, (x1 - x0) * 0.5)) * (1 - t * 0.7) * wc[3] * 0.2 * v.godrays * air; q0 += wc[0] * k; q1 += wc[1] * k; q2 += wc[2] * k; }
            }
          }
          if (v.bloomOn) for (let k = 0; k < glowN; k++) {
            const l = Ls[k], dist = Math.hypot(x + 0.5 - l.x, y + 0.5 - l.y), R = 22;
            if (dist < R) { const a = (1 - dist / R) ** 2 * 0.22 * v.bloom; q0 += l.color[0] * a; q1 += l.color[1] * a; q2 += l.color[2] * a; }
          }
          const m = Math.max(q0, q1, q2);
          if (m > 0 && steps > 0) { const n = steps * 1.5, dd = skyPx ? 0.5 : 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] - 0.5) * 0.3, qq = (Math.floor(m * n + dd) / n) / m; q0 *= qq; q1 *= qq; q2 *= qq; }
          r += q0; gg += q1; b += q2;
        }
        if (fogOn) {
          const fa = Math.min(0.9, (skyPx ? 0.25 * sstep(0.45, 0.85, y / H) : Math.pow(d, 1.15)) * fog * 0.85);
          const ex = Math.max(Math.max(L[0], L[1], L[2]) - 1, 0) * 0.25;
          r += (fc[0] * (1 + ex) - r) * fa; gg += (fc[1] * (1 + ex) - gg) * fa; b += (fc[2] * (1 + ex) - b) * fa;
        }
        if (grade) {
          const e = Math.pow(2, v.exposure); r *= e * (1 + temp * 0.1); gg *= e * (1 + temp * 0.015 - tint * 0.04); b *= e * (1 - temp * 0.13);
          const sh = (c) => { c = Math.max(c, 0); return c > 0.8 ? 0.8 + 0.2 * (1 - Math.exp(-(c - 0.8) / 0.2)) : c; };
          r = (sh(r) - 0.5) * v.contrast + 0.5 + v.brightness; gg = (sh(gg) - 0.5) * v.contrast + 0.5 + v.brightness; b = (sh(b) - 0.5) * v.contrast + 0.5 + v.brightness;
          let l = r * 0.2126 + gg * 0.7152 + b * 0.0722;
          r = l + (r - l) * v.saturation; gg = l + (gg - l) * v.saturation; b = l + (b - l) * v.saturation;
          const lift = G.lift ?? [0, 0, 0], gain = G.gain ?? [1, 1, 1], gm = G.gamma ?? 1, gam = Array.isArray(gm) ? gm : [gm, gm, gm];
          r = Math.pow(Math.max(0, gain[0] * (r + lift[0] * (1 - r))), 1 / gam[0]);
          gg = Math.pow(Math.max(0, gain[1] * (gg + lift[1] * (1 - gg))), 1 / gam[1]);
          b = Math.pow(Math.max(0, gain[2] * (b + lift[2] * (1 - b))), 1 / gam[2]);
          if (G.splitAmt) {
            l = Math.max(0, Math.min(1, r * 0.2126 + gg * 0.7152 + b * 0.0722));
            const S = G.splitS, Hh = G.splitH, ls = S[0] * 0.2126 + S[1] * 0.7152 + S[2] * 0.0722, lh = Hh[0] * 0.2126 + Hh[1] * 0.7152 + Hh[2] * 0.0722;
            const ws = (1 - l) * (1 - l) * G.splitAmt, wh = l * l * G.splitAmt;
            r += (S[0] - ls) * ws + (Hh[0] - lh) * wh; gg += (S[1] - ls) * ws + (Hh[1] - lh) * wh; b += (S[2] - ls) * ws + (Hh[2] - lh) * wh;
          }
        }
        if (v.vignetteOn) {
          const qx = (x + 0.5) / W - 0.5, qy = ((y + 0.5) / H - 0.5) * 0.82, k = 1 - sstep(0.32, 0.78, Math.hypot(qx, qy)) * v.vignette * 0.8;
          r *= k; gg *= k; b *= k;
        }
        if (v.grainOn) {
          const n = (hash(x + F.frame * 37, y + F.frame * 17) - 0.5) * v.grain * 0.11 * (1 - Math.min(1, Math.max(0, r * 0.2126 + gg * 0.7152 + b * 0.0722)) * 0.5);
          r += n; gg += n; b += n;
        }
        r = Math.max(0, Math.min(1, r)); gg = Math.max(0, Math.min(1, gg)); b = Math.max(0, Math.min(1, b));
        if (v.dither) { const bd = BAYER[(y & 3) * 4 + (x & 3)], lv = v.ditherLevels; r = Math.min(1, Math.floor(r * lv + bd) / lv); gg = Math.min(1, Math.floor(gg * lv + bd) / lv); b = Math.min(1, Math.floor(b * lv + bd) / lv); }
        out[i * 4] = r * 255; out[i * 4 + 1] = gg * 255; out[i * 4 + 2] = b * 255; out[i * 4 + 3] = 255;
      }
      vg.putImageData(img, 0, 0);
    },
    /** the frame at the largest whole scale that fits, centred (the compare split is not shown here) */
    present(cw, ch) {
      let s = Math.floor(Math.min(cw / W, ch / H)); if (s < 1) s = Math.min(cw / W, ch / H);
      const w = Math.round(W * s), h = Math.round(H * s), x = Math.floor((cw - w) / 2), y = Math.floor((ch - h) / 2);
      g.imageSmoothingEnabled = false;
      g.fillStyle = '#000'; g.fillRect(0, 0, cw, ch);
      g.drawImage(view, x, y, w, h);
      shown = { scale: s, off: [x, y] };
      return shown;
    },
  };
}

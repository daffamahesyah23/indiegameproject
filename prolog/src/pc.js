// The prologue's backgrounds, painted with pixelcore: every surface is a SHAPE (which px), a FORM (which way each px
// faces) and a MATERIAL (a ramp and a pattern laid in the surface's own u, v). pixelcore writes albedo plus a normal per
// px; the playground's renderer, reused here, lights from its own light buffers and reads no normals, so the key (from
// the upper left, as in the playground) is baked into whole ramp steps once, at load, the way playground/src/world/
// pcpaint.js does it. Lamps, shadows and the film grade still come from the renderer.
//
// One family of colour: every ramp runs from the same cool dark to the same warm light through its own muted middle,
// so a wall, a shelf, a sign and a chair sit in the same tone (the user asked for one tone over every asset). Small
// hand-placed detail goes through `unify` for the same reason.

import { PixelBuf } from '../../playground/src/vendor/pixelcore/gfx/pixelbuf.js';
import { paintSurface } from '../../playground/src/vendor/pixelcore/paint/form-surface.js';
import { formFlat, formPlane, formBevel, formRidged, formRound } from '../../playground/src/vendor/pixelcore/paint/form-frame.js';
import { shapeRect, shapePoly, shapeEllipse, shapeEdge } from '../../playground/src/vendor/pixelcore/paint/form-shape.js';
import { patternOf } from '../../playground/src/vendor/pixelcore/paint/form-material.js';

export { shapeRect, shapePoly, shapeEllipse, shapeEdge, formFlat, formPlane, formBevel, formRidged, formRound, patternOf };

const LX = -0.55, LY = -0.83;                                    // toward the key: up and to the left
const DARK = 0x17141d, LIGHT = 0xe6d9bf;                         // the two ends every ramp shares
const ch = (c, s) => (c >> s) & 255;
const lerp = (a, b, t) => (Math.round(ch(a, 16) + (ch(b, 16) - ch(a, 16)) * t) << 16) | (Math.round(ch(a, 8) + (ch(b, 8) - ch(a, 8)) * t) << 8) | Math.round(ch(a, 0) + (ch(b, 0) - ch(a, 0)) * t);
const luma = (c) => (ch(c, 16) * 0.3 + ch(c, 8) * 0.59 + ch(c, 0) * 0.11) / 255;

/** a colour pulled into the family: saturation down, a little of the shared dark-to-light tint by its own lightness */
export function mute(c, sat = 0.55) {
  const l = luma(c) * 255;
  const r = l + (ch(c, 16) - l) * sat, g = l + (ch(c, 8) - l) * sat, b = l + (ch(c, 0) - l) * sat;
  const m = (Math.max(0, Math.min(255, Math.round(r))) << 16) | (Math.max(0, Math.min(255, Math.round(g))) << 8) | Math.max(0, Math.min(255, Math.round(b)));
  return lerp(m, lerp(DARK, LIGHT, luma(c)), 0.14);
}
const UNI = new Map();
/** the same, cached, for hand-placed px (posters, packs, bottles): what keeps a red stool from shouting */
export function unify(c) { if (c < 0) return c; let v = UNI.get(c); if (v === undefined) { v = mute(c, 0.62); UNI.set(c, v); } return v; }
/** every opaque px of a Pix through unify */
export function unifyPix(px) {
  const u = px.u32;
  for (let i = 0; i < u.length; i++) {
    const v = u[i]; if (!(v >>> 24)) continue;
    const c = ((v & 0xff) << 16) | (v & 0xff00) | ((v >> 16) & 0xff), o = unify(c);
    u[i] = (0xff000000 | ((o & 0xff) << 16) | (o & 0xff00) | ((o >> 16) & 0xff)) >>> 0;
  }
}

/** a ramp of `n` steps in the family: the shared dark, the muted middle (at 55 %), toward the shared light */
export function ramp(mid, n = 6, top = 0.7) {
  const M = mute(mid, 0.6), out = [];
  for (let k = 0; k < n; k++) {
    const t = k / (n - 1);
    out.push(t <= 0.55 ? lerp(DARK, M, 0.25 + 0.75 * t / 0.55) : lerp(M, LIGHT, (t - 0.55) / 0.45 * top));
  }
  return out;
}

/** a layer painted in pixelcore and baked into a Pix: surfaces paint in order (the later one on top) */
export class Layer {
  constructor(w, h) { this.pb = new PixelBuf(w, h); this.pb.view = [384, 216]; this.ramps = [null]; this.w = w; this.h = h; }
  /** one surface: shape × form × { ramp: colours, body, pattern, wear, vary } */
  surf(shape, form, mat) {
    const m = this.ramps.length; this.ramps.push(mat.ramp);
    const R = Array.from({ length: mat.ramp.length }, (_, k) => (m << 8) | k);
    paintSurface(this.pb, shape, form, { vary: 0.15, ...mat, ramp: R, body: mat.body ?? (mat.ramp.length >> 1) }, { z: 0.5, ztest: false });
    return this;
  }
  /** a flat face-on box (a wall, a panel) */
  flat(x, y, w, h, ramp, o = {}) { return this.surf(shapeRect(x, y, w, h), formFlat({ origin: [x, y] }), { ramp, ...o }); }
  /** a box with its edges turned to the light (a door, a frame, a board, a block) */
  block(x, y, w, h, ramp, o = {}) { const s = shapeRect(x, y, w, h); return this.surf(s, formBevel(s, { width: o.edge ?? 1, profile: o.profile ?? 'bevel' }), { ramp, ...o }); }
  /** an outline with its edges turned to the light */
  poly(pts, ramp, o = {}) { const s = shapePoly(pts); return this.surf(s, formBevel(s, { width: o.edge ?? 1 }), { ramp, ...o }); }
  /** a round mass (a bulb, a dome, a pipe) */
  round(x, y, w, h, ramp, o = {}) { const s = o.ellipse === false ? shapeRect(x, y, w, h) : shapeEllipse(x + w / 2, y + h / 2, w / 2, h / 2); return this.surf(s, formRound({ of: o.of ?? 'sphere', box: [x, y, w, h], tilt: [0.6, -0.35] }), { ramp, ...o }); }
  /** a ground seen from a little above, rows converging to a horizon `hor` px above the layer's top */
  ground(x, y, w, h, ramp, o = {}) { return this.surf(shapeRect(x, y, w, h), formPlane({ origin: [x + w / 2, y + h], horizon: y - (o.hor ?? 70), tilt: 0.25 }), { ramp, ...o }); }
  /** ribs or corrugation over a flat face */
  ribs(x, y, w, h, ramp, o = {}) { return this.surf(shapeRect(x, y, w, h), formRidged(formFlat({ origin: [x, y] }), { along: o.along ?? 'u', period: o.period ?? 3, profile: o.profile ?? 'vee', tilt: 0.6 }), { ramp, ...o }); }
  /** the key baked in: tone + steps from the normal; written into `out` (a Pix) */
  bake(out, ox = 0, oy = 0, gain = 1.6) {
    const pb = this.pb, W = pb.w;
    for (let y = 0; y < pb.h; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (!pb.aux[i]) continue;
      const m = pb.albedo[i + 1], k = pb.albedo[i + 2], R = this.ramps[m]; if (!R) continue;
      const nx = (pb.aux[i + 2] - 128) / 127, ny = (pb.aux[i + 3] - 128) / 127;
      const t = Math.round(k + (nx * LX + ny * LY) * gain);
      out.set(ox + x, oy + y, R[Math.max(0, Math.min(R.length - 1, t))]);
    }
    return out;
  }
}

// ---- the shared ramps (mid tones; ramp() spreads them over the family) --------------------------------------------
export const RAMP = {
  plaster: ramp(0x6e6a62), plasterCool: ramp(0x5e6670), plasterWarm: ramp(0x76665a),
  mint: ramp(0x5e7e74), teal: ramp(0x4e6a66), slate: ramp(0x585c74), sage: ramp(0x64705c),
  wood: ramp(0x6a4c36, 7), woodDark: ramp(0x4a3628), lam: ramp(0x765844),
  iron: ramp(0x50545c, 7), zinc: ramp(0x5a6068), steel: ramp(0x7a7e84),
  tile: ramp(0x6a6a70), tileWarm: ramp(0x6e6458), stone: ramp(0x5a5a5e), asphalt: ramp(0x34363c, 5, 0.4),
  card: ramp(0x86683e), paper: ramp(0xb8b2a0, 5, 0.9), cloth: ramp(0x5a4c66), rose: ramp(0x9a5068),
  red: ramp(0x8e3a32), blue: ramp(0x3e5280), green: ramp(0x447a4e), ochre: ramp(0xb08a40),
};

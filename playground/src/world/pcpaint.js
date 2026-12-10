// pixelcore painters, baked for this playground. pixelcore paints FORMS: albedo plus a quantised normal per pixel, which
// its own engine lights. This playground's renderer lights from separate light buffers and does not read normals, so
// here the key light (from the upper left, as in the reference sheet) is baked into whole ramp steps once, at load:
// painters are handed a ramp of INDEX colours (the blue byte is the tone number), and every painted pixel becomes
// `myRamp[tone + steps from its normal]`. Point lights, shadows and the grade still come from the effects system.

import { PixelBuf } from '../vendor/pixelcore/gfx/pixelbuf.js';
import { treeTrunk, crownMass } from '../vendor/pixelcore/paint/tree.js';
import { hash2, valueNoise } from '../vendor/pixelcore/core/rng.js';

const LX = -0.55, LY = -0.83;                    // toward the key: up and to the left
/** an index ramp: tone k of material m is the colour (m << 8) | k */
const idx = (m, n) => Array.from({ length: n }, (_, k) => (m << 8) | k);

// ---- palettes (dark → light), measured from the user's reference tree (IV): blue-green shade to yellow-green light --
export const LEAF = {
  spring: [0x1e3428, 0x26402c, 0x2f4e30, 0x3c6034, 0x4c7238, 0x60863c, 0x789c44, 0x90b44a, 0xa8c454, 0xc0d05c],
  summer: [0x1a2e24, 0x213a28, 0x2a482c, 0x355632, 0x426636, 0x52783a, 0x668c40, 0x7c9e46, 0x92b04c, 0xaac054],
  olive: [0x24301e, 0x2e3c22, 0x3a4a26, 0x485a2a, 0x586a2e, 0x6a7c34, 0x7e8e3a, 0x94a042, 0xaab04c, 0xbcbe58],
  far: [0x1a2a26, 0x1f322b, 0x253b2f, 0x2c4534, 0x344f38, 0x3d5a3d, 0x476642, 0x527146, 0x5d7c4a, 0x68864e],
};
export const BARK = [0x221e1c, 0x2e2826, 0x3a3330, 0x48403b, 0x564c45, 0x665a50, 0x766a5c];
export const MOSS = [0x2e4424, 0x3c5628, 0x4c682c, 0x5e7a32, 0x708c38];

/**
 * Bake a PixelBuf painted with index ramps into `out` (anything with set(x, y, colour)) at (ox, oy).
 * @param {PixelBuf} pb @param {{ set: Function }} out @param {Record<number, number[]>} ramps material → colours
 * @param {{ gain?: number, bias?: number, grad?: { m: number, y0: number, y1: number, amt: number } }} [o] gain: tone steps
 *   per unit of light (2.4); bias: steps added (0); grad: material m is `amt` steps lighter at row y0 than at y1 (a crown
 *   lit from above, its underside in its own shade)
 */
export function bake(pb, out, ox, oy, ramps, o = {}) {
  const gain = o.gain ?? 2.4, bias = o.bias ?? 0, W = pb.w;
  for (let y = 0; y < pb.h; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    if (!pb.aux[i]) continue;
    const m = pb.albedo[i + 1], k = pb.albedo[i + 2], R = ramps[m]; if (!R) continue;
    const nx = (pb.aux[i + 2] - 128) / 127, ny = (pb.aux[i + 3] - 128) / 127;
    let t = k + bias + (nx * LX + ny * LY) * gain;                  // n · L: facing the light → steps up
    const g = o.grad; if (g && g.m === m) t += g.amt * (0.5 - Math.max(0, Math.min(1, (oy + y - g.y0) / (g.y1 - g.y0))));
    t = Math.round(t);
    out.set(ox + x, oy + y, R[Math.max(0, Math.min(R.length - 1, t))]);
  }
}

/**
 * A broadleaf tree in the reference's manner, painted with pixelcore's treeTrunk and crownMass: a short trunk that
 * leans and bows, limbs into the crown, a wide crown of heaped clumps (one main mass and a mass at each limb tip), lit
 * yellow-green at the upper left, blue-green underneath, and a patch of grass round the foot. Every call varies.
 * @param {{ set: Function }} out @param {number} x foot x @param {number} y foot row @param {number} size crown width / 2
 * @param {{ kind?: 'oak' | 'young' | 'tall' | 'bush', leaf?: number[], seed: number, far?: boolean, grass?: boolean }} o
 * @returns {{ x0: number, x1: number, top: number }}
 */
export function paintBroadleaf(out, x, y, size, o) {
  const seed = o.seed, kind = o.kind ?? 'oak', R = (k) => hash2(k, 7, seed);
  const W = Math.ceil(size * 3.2), H = Math.ceil(size * 3.2), ox = Math.round(x - W / 2), oy = Math.round(y - H + 4);
  const pb = new PixelBuf(W, H); pb.view = [384, 216];
  const fx = x - ox, fy = y - oy;
  const shape = {
    oak: { h: 1.2, w: 0.17, rx: 1.0, ry: 0.62, lean: 0.3, limbs: 4, clumps: 5 },
    young: { h: 1.4, w: 0.12, rx: 0.7, ry: 0.55, lean: 0.15, limbs: 3, clumps: 4 },
    tall: { h: 1.8, w: 0.13, rx: 0.78, ry: 0.72, lean: 0.12, limbs: 4, clumps: 5 },
    bush: { h: 0.25, w: 0.1, rx: 0.9, ry: 0.55, lean: 0, limbs: 0, clumps: 4 },
  }[kind];
  const h = size * shape.h * (0.9 + R(1) * 0.25), lean = (R(2) - 0.5) * 2 * size * shape.lean;
  const t = treeTrunk(pb, { x: fx, y: fy, h, w: Math.max(2, size * shape.w), lean, bend: (R(3) - 0.5) * size * 0.2,
    flare: size * 0.1, knees: 0, limbs: shape.limbs, reach: 0.42, ramp: idx(1, 7), body: 3, seed, unit: [384, 216] });
  const tx = t.top[0] ?? fx + lean, ty = t.top[1] ?? fy - h;
  const rx = size * shape.rx, ry = size * shape.ry, cy = ty - ry * 0.45;
  const leaf = idx(2, (o.leaf ?? LEAF.summer).length), body = 4;
  // limb-tip masses first (they sit behind), then the main crown over them
  for (let k = 0; k + 1 < t.tips.length; k += 2) {
    const sx = t.tips[k], sy = t.tips[k + 1];
    crownMass(pb, { x: sx, y: sy - ry * 0.1, rx: rx * (0.42 + R(10 + k) * 0.18), ry: ry * (0.45 + R(20 + k) * 0.15), ramp: leaf, body, clumps: 3, gaps: 0.2, droop: 0.2, marks: 0.18, seed: seed + 11 * k });
  }
  crownMass(pb, { x: tx, y: cy, rx, ry, ramp: leaf, body, clumps: shape.clumps, gaps: o.far ? 0.3 : 0.18, droop: 0.28, marks: 0.2, seed: seed + 3 });
  bake(pb, out, ox, oy, { 1: BARK, 2: o.leaf ?? LEAF.summer }, { gain: o.far ? 2 : 3, grad: { m: 2, y0: oy + cy - ry * 1.1, y1: oy + cy + ry * 1.1, amt: o.far ? 2 : 3 } });
  // the grass round the foot: a flat ragged patch, lit at its top
  if (o.grass !== false) {
    const gw = size * (0.9 + R(30) * 0.5);
    for (let gx = -gw; gx <= gw; gx++) {
      const u = Math.abs(gx) / gw, hgt = Math.max(0, Math.round((1 - u * u) * 2.2 + (valueNoise(gx * 0.5, 3, seed) - 0.5) * 2.4));
      for (let j = 0; j <= hgt; j++) out.set(Math.round(x + gx), y - j + 1, MOSS[Math.min(4, j === hgt ? 3 + (hash2(gx, j, seed) < 0.4 ? 1 : 0) : 1 + j)]);
    }
  }
  const top = oy;
  return { x0: Math.round(tx - rx * 1.3), x1: Math.round(tx + rx * 1.3), top: Math.round(cy - ry * 1.3), cx: Math.round(tx), _oy: top };
}

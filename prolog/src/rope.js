// Rope, painted the pixelcore way: a SHAPE (a swept band along a smooth path), a FORM (per px a normal: the round of the
// rope across its width, plus the round of each of its three laid strands, which wind along it in a helix) and a
// MATERIAL (one ramp of hemp in the shared family, dark grooves between the strands). The key, from the upper left as in
// every other baked surface here, is folded into whole ramp steps; nothing is smoothed. A rope can cast a contact
// shadow onto what lies under it (down and to the right, away from the key).
//
// Used by the knot close-up and the paying-out gauge (Bab 1), so every rope in the puzzles reads as the same hemp.

import { ramp } from './pc.js';
import { mix } from './paint.js';

const LX = -0.55, LY = -0.83;                                  // toward the key: up and to the left (as pc.js bakes)
export const HEMP = ramp(0xa4865a, 8, 0.8);                    // dark groove .. sunlit fibre
const SHADE = 0x17141d, COOL = 0x2a2c3e;

/** a Catmull-Rom path through control points, sampled about every `step` px: [{ x, y, tx, ty, u }] (u: length so far) */
export function ropePath(ctrl, step = 0.25) {
  const out = [], P = ctrl;
  if (P.length < 2) return out;
  let u = 0, px = P[0][0], py = P[0][1];
  for (let i = 0; i + 1 < P.length; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    const n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let k = i ? 1 : 0; k <= n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      const df = (a, b, c, d) => 0.5 * ((-a + c) + 2 * (2 * a - 5 * b + 4 * c - d) * t + 3 * (-a + 3 * b - 3 * c + d) * t2);
      const x = f(p0[0], p1[0], p2[0], p3[0]), y = f(p0[1], p1[1], p2[1], p3[1]);
      let tx = df(p0[0], p1[0], p2[0], p3[0]), ty = df(p0[1], p1[1], p2[1], p3[1]); const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      u += Math.hypot(x - px, y - py); px = x; py = y;
      out.push({ x, y, tx, ty, u, seg: i });
    }
  }
  return out;
}

/**
 * Paint a rope along `ctrl` (control points in px) into `px` (a Pix).
 * o: w (width, px), back (behind something: a step darker, cooler), period (strand pitch, px), twist (how far the
 *    strands lean), ramp, tint ([colour, amount]: a rope strained toward red), shadow ({ dx, dy, amt }: cast onto
 *    what is already painted), from/to (0..1: paint only this part of the path), fray (px of loose fibres at the end)
 *    phase (px: the strands moved along, a rope running through the hands)
 *    path (samples from ropePath, in place of ctrl: one long rope painted a piece at a time keeps its strands running on)
 * Returns the px the rope covers (a Set of y * w + x), so a caller can keep other paint off it.
 */
export function paintRope(px, ctrl, o = {}) {
  const w = o.w ?? 6, r = w / 2, R = o.ramp ?? HEMP, period = o.period ?? 6, twist = o.twist ?? 1.7;
  const path = o.path ?? ropePath(ctrl), W = px.w, H = px.h, len = path.length ? path[path.length - 1].u : 0;
  const ua = path.length ? path[0].u : 0, u0 = ua + (o.from ?? 0) * (len - ua), u1 = ua + (o.to ?? 1) * (len - ua), fray = o.fray ?? 0;
  const best = new Map(), dc = 0.3 / Math.max(1, r);
  for (const s of path) {
    if (s.u < u0 || s.u > u1) continue;
    const nx = -s.ty, ny = s.tx;
    // the loose end: the strands part and thin out over the last `fray` px
    const end = fray > 0 ? Math.max(0, (s.u - (u1 - fray)) / fray) : 0;
    for (let c = -1; c <= 1.0001; c += dc) {
      const X = Math.floor(s.x + nx * c * r), Y = Math.floor(s.y + ny * c * r);
      if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const q = (s.u + (o.phase ?? 0) + c * r * twist) / period, f = q - Math.floor(q), strand = Math.floor(q) % 3;
      if (end > 0 && (f < 0.2 + end * 0.5 || Math.abs(c) > 1 - end * 0.5)) continue;          // gaps open between strands
      const key = Y * W + X, ac = Math.abs(c), prev = best.get(key);
      if (prev && prev.ac <= ac) continue;
      // the form: round across the rope, and each strand round along its own helix
      const across = Math.sqrt(Math.max(0, 1 - c * c)), sg = f * 2 - 1;
      const NX = nx * c + s.tx * sg * 0.55 * across, NY = ny * c + s.ty * sg * 0.55 * across;
      let k = 4 + Math.round((NX * LX + NY * LY) * 2.4);
      if (f < 0.12 || f > 0.96) k -= 2;                                                           // the groove between strands
      else if (ac < 0.35 && Math.abs(sg) < 0.3 && NX * LX + NY * LY > 0.1) k += 1;               // the crest of a strand catching light
      if (strand === 1 && f > 0.6) k -= 1;                                                      // the strands are not quite one colour
      if (ac > 0.82) k -= 1;                                                                    // the rope's own edge
      if (end > 0.6) k += 1;                                                                    // loose fibre is paler
      best.set(key, { ac, k });
    }
  }
  // the contact shadow first, on what was there before this rope
  if (o.shadow) {
    const { dx = 1, dy = 2, amt = 0.42 } = o.shadow;
    for (const key of best.keys()) {
      const x = key % W, y = (key - x) / W, X = x + dx, Y = y + dy, k2 = Y * W + X;
      if (best.has(k2)) continue;
      const c = px.get(X, Y); if (c >= 0) px.set(X, Y, mix(c, SHADE, amt));
    }
  }
  const tint = o.tint && o.tint[1] > 0 ? o.tint : null;
  for (const [key, v] of best) {
    let c = R[Math.max(0, Math.min(R.length - 1, v.k - (o.back ? 2 : 0)))];
    if (o.back) c = mix(c, COOL, 0.3);
    if (tint) c = mix(c, tint[0], tint[1]);
    px.set(key % W, (key / W) | 0, c);
  }
  return new Set(best.keys());
}

/** a cross lashing (a knot made fast) at x, y: two short turns of thinner cord crossing, a bead of knot in the middle */
export function paintLashing(px, x, y, o = {}) {
  const cord = o.ramp ?? ramp(0x7a5c3c, 7, 0.7), sh = { dx: 1, dy: 1, amt: 0.4 };
  paintRope(px, [[x - 4, y - 4], [x, y], [x + 4, y + 5]], { w: 3, ramp: cord, period: 3, shadow: sh });
  paintRope(px, [[x + 4, y - 4], [x, y], [x - 4, y + 5]], { w: 3, ramp: cord, period: 3, shadow: sh });
  px.set(x - 1, y, cord[5]); px.set(x, y, cord[6]); px.set(x - 1, y + 1, cord[3]); px.set(x, y + 1, cord[2]);
}

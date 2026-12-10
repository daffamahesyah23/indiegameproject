// The temporary test world, painted procedurally in whole pixels: placeholder art only, to give the effects something
// to land on. Albedo is unlit mid-tone colour (light comes from the effects system); a few surfaces carry an emissive
// map (window glass, lamp glass). Every layer has a parallax factor, a depth (0 near … 1 sky, used by fog) and a
// material flag (what the lighting may do to it).

import { Pix, rng, mix } from '../core/pixel.js';

export const VIEW_W = 384, VIEW_H = 216;
export const WORLD_W = 1600;
export const GROUND_Y = 178;            // top of the ground band
export const FOOT_Y = 190;              // the walking line (feet)
export const FLAG = { sky: 0, world: 1, ground: 2, foliage: 3, character: 4 };

// ---- palettes (albedo mid-tones, dark → light) ---------------------------------------------------------------------
const P = {
  grass: [0x243a24, 0x2f4c2c, 0x3d6034, 0x527a40, 0x6c9448],
  dirt: [0x3a2c22, 0x4c3a2c, 0x5e4a36, 0x725c42, 0x86704e],
  soil: [0x221a16, 0x2c221c, 0x382c22],
  plank: [0x3a281e, 0x5a3e2c, 0x6e4c34, 0x82583c, 0x956846],
  roof: [0x2e1e22, 0x4a2c30, 0x5e383a, 0x744644, 0x88524c],
  stone: [0x38383e, 0x4a4a52, 0x5c5c64, 0x707078, 0x86868e],
  iron: [0x1c1c22, 0x2a2a32, 0x3a3a44, 0x4c4c58],
  bark: [0x2a1e16, 0x3a2a1e, 0x4c3826, 0x5e4630],
  leaf: [0x172a1d, 0x1e3624, 0x27452b, 0x325634, 0x40683d, 0x547c48],
  midLeaf: [0x182821, 0x1e3127, 0x253c2c, 0x2e4832, 0x385638, 0x456440],
  far: [0x22363a, 0x2a4244, 0x34504e],
  mount: [0x3c4860, 0x4a5872, 0x5a6a86, 0x6e7e98, 0xa8b6c8],
  flower: [0xc84a50, 0xe8a040, 0xd0d0e8, 0xb070c0],
};

/** a stable 0..1 value per integer cell */
function hash2(a, b) {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shadeIndex(nx, ny, n) {
  // light from the upper left: a whole-step ramp index from a surface direction
  const l = -nx * 0.55 - ny * 0.8;
  return Math.max(0, Math.min(n - 1, Math.floor((l * 0.5 + 0.5) * n + 0.0001)));
}

// ---- value noise in whole-pixel space (stable, seeded) ----------------------------------------------------------------
const smooth = (t) => t * t * (3 - 2 * t);
/** 2D value noise, 0..1; `per` wraps x every `per` cells (0: no wrap) */
function vnoise2(x, y, s = 0, per = 0) {
  let xi = Math.floor(x); const yi = Math.floor(y), u = smooth(x - xi), v = smooth(y - yi);
  const w = (i) => (per ? ((i % per) + per) % per : i) + s * 7919;
  const a = hash2(w(xi), yi), b = hash2(w(xi + 1), yi), c = hash2(w(xi), yi + 1), d = hash2(w(xi + 1), yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm2(x, y, oct = 4, s = 0, per = 0) {
  let t = 0, a = 0.5, n = 0;
  for (let i = 0; i < oct; i++) { t += a * vnoise2(x, y, s + i * 13, per); n += a; x *= 2; y *= 2; per *= 2; a *= 0.5; }
  return t / n;
}
const clampI = (v, n) => Math.max(0, Math.min(n - 1, v));

// ---- clouds (wrap horizontally, drift): thin layers, as high stratocumulus and cirrus are --------------------------
// A density field, stretched sideways and laid in a few bands, decides each pixel: the core is opaque, the thin rim is
// an ordered dither (the sky shows through it, as through a thin cloud), and the ends fray into streaks. The upper
// side of a layer is lit, the lower side a step darker.
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
function paintClouds(r) {
  const w = 768, h = 96, px = new Pix(w, h);
  const C = [0xa9b4c3, 0xbfc8d4, 0xd3dae3, 0xe4e9ef, 0xf2f5f8, 0xfbfcfd];
  const bands = [];
  for (let k = 0; k < 4; k++) bands.push({ y: r.range(14, 70), th: r.range(3.5, 7), s: r.int(0, 999), wisp: k === 0 });
  const dens = (x, y) => {
    let d = 0;
    for (const B of bands) {
      const v = (y - B.y) / (B.wisp ? B.th * 0.45 : B.th), env = Math.exp(-v * v);
      if (env < 0.02) continue;
      const big = fbm2(x / 64, B.s, 3, B.s, 12), fine = fbm2(x / 8, y / 2.2 + B.s, 2, B.s + 3, 96);
      const cover = B.wisp ? (big - 0.42) * 2.2 : (big - 0.38) * 2.0;      // where the layer is, along its length
      d = Math.max(d, env * Math.max(0, cover) * (0.7 + fine * 0.6) * (B.wisp ? 0.85 : 1.15));
    }
    return d;
  };
  const D = new Float32Array(w * (h + 2));
  for (let y = 0; y < h + 2; y++) for (let x = 0; x < w; x++) D[y * w + x] = dens(x, y);
  const at = (x, y) => (y < 0 || y >= h + 2 ? 0 : D[y * w + ((x % w) + w) % w]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const d = at(x, y); if (d < 0.3) continue;
    const thin = (d - 0.3) / 0.14;                                    // 0..1 across the thin rim
    if (thin < 1 && BAYER4[(y & 3) * 4 + (x & 3)] > thin) continue;
    let k = d > 0.85 ? 4 : d > 0.65 ? 3 : d > 0.48 ? 2 : 1;
    if (at(x, y - 2) < d - 0.12) k++;                                 // the lit upper side
    if (at(x, y + 2) < d - 0.12) k--;                                 // the shaded underside
    px.set(x, y, C[clampI(k, C.length)]);
  }
  return { albedo: px.flush() };
}

// ---- mountains: two ranges with sharp ridges, lit and shaded faces split by spines and gullies, rock ribs, snow ------
function paintMountains(r) {
  const w = 640, h = VIEW_H, px = new Pix(w, h);
  const ranges = [
    { base: 124, amp: 44, f: 1 / 120, s: 3, pal: [0x4e5c78, 0x5a6984, 0x687790, 0x7a89a2, 0xb9c3d3, 0xdce2ec], snow: 0.85, trees: false },
    { base: 152, amp: 28, f: 1 / 70, s: 9, pal: [0x34405a, 0x3e4b64, 0x4a5870, 0x58677e, 0x98a4b6, 0xb4bfcd], snow: 0.25, trees: true },
  ];
  for (const R of ranges) {
    const top = new Float32Array(w);
    for (let x = 0; x < w; x++) {
      let v = 0, a = 1, n = 0, f = R.f;
      for (let o = 0; o < 4; o++) { const q = vnoise2(x * f, 0.5, R.s + o); v += a * (1 - Math.abs(q * 2 - 1)); n += a; a *= 0.45; f *= 2.1; }
      top[x] = R.base - R.amp * Math.pow(v / n, 1.6) * 1.35 + (hash2(x, R.s) - 0.5) * 1.2;
    }
    // spines under peaks, gullies under saddles: they split each slope into a lit face and a shaded face
    const lines = [];
    for (let x = 6; x < w - 6; x++) {
      let isPeak = true, isSaddle = true;
      for (let d = -12; d <= 12; d++) { const j = Math.max(0, Math.min(w - 1, x + d)); if (j === x) continue; if (top[j] < top[x]) isPeak = false; if (top[j] > top[x]) isSaddle = false; }
      if (isPeak || isSaddle) lines.push({ x, y: top[x], spine: isPeak, lean: r.range(-0.35, 0.35), s: r.int(0, 999) });
    }
    const boundary = (L, y) => L.x + (y - L.y) * L.lean + (fbm2(y * 0.08, L.s, 2) - 0.5) * 10 * Math.min(1, (y - L.y) / 20);
    for (let x = 0; x < w; x++) {
      const y0 = Math.round(top[x]);
      for (let y = Math.max(0, y0); y < h; y++) {
        // the face: from the last boundary to this pixel's left
        let best = null, bx = -1e9;
        for (const L of lines) { if (y < L.y) continue; const b = boundary(L, y); if (b <= x && b > bx) { bx = b; best = L; } }
        const lit = best ? !best.spine : (top[Math.min(w - 1, x + 2)] < top[Math.max(0, x - 2)]);
        const d = y - y0;
        const rib = fbm2((x + d * (lit ? 0.7 : -0.7)) * 0.11, y * 0.035, 3, R.s + 5);
        let k = lit ? 3 : 1;
        if (rib > 0.6) k++; else if (rib < 0.4) k--;
        if (d === 0 && lit) k = 3;                                  // the crest catches the light
        k = clampI(k, 4);
        const elev = (R.base - top[x]) / R.amp;
        const snowLine = Math.max(0, elev - 0.42) * 34 * R.snow * (0.55 + rib * 0.9);
        let c = R.pal[k];
        if (d < snowLine) c = lit || rib > 0.62 ? R.pal[5] : R.pal[4];
        // lower slopes: forest in clusters on the near range, haze-flat at the foot
        if (R.trees && d > 10 && hash2(x >> 1, (y + (x >> 1)) >> 1) < Math.min(0.75, (d - 10) / 18)) c = (x & 1) && lit ? R.pal[1] : R.pal[0];
        if (y > R.base + 18) c = R.pal[0];
        px.set(x, y, c);
      }
    }
  }
  return { albedo: px.flush() };
}

// ---- conifers: tiers that flare at their lower edge, lit from the left -----------------------------------------------
function paintFir(px, r, x, baseY, tall, pal, bark, opt = {}) {
  const wd = tall * r.range(0.24, 0.32), tiers = Math.max(3, Math.round(tall / 9)), tip = Math.round(baseY - tall);
  const trunk = opt.trunk ?? Math.round(tall * 0.12), crownBot = baseY - trunk;
  for (let y = tip; y < crownBot; y++) {
    const t = (y - tip) / (crownBot - tip), tier = (t * tiers) % 1;
    const half = Math.max(0.5, wd * (0.12 + 0.88 * t) * (0.62 + 0.38 * tier) + (hash2(y, x | 0) - 0.5) * 1.2);
    for (let i = Math.round(x - half); i <= Math.round(x + half); i++) {
      const nx = (i - x) / (half + 0.01);
      let k = (pal.length - 1) * 0.5 + (-nx * 0.9) + (tier < 0.35 ? 0.6 : tier > 0.8 ? -0.8 : 0);   // a tier's top is lit, its lower edge shaded
      if (hash2(i >> 1, y) < 0.18) k -= 1;
      px.set(i, y, pal[clampI(Math.round(k), pal.length)]);
    }
  }
  for (let y = crownBot; y < baseY; y++) for (let i = -1; i <= 1; i++) px.set(Math.round(x) + i, y, bark[i < 0 ? 2 : i > 0 ? 0 : 1] ?? bark[0]);
}

// ---- far forest line: two rows of firs and a few round crowns, hazed by depth --------------------------------------
function paintFarForest(r) {
  const w = 860, h = VIEW_H, px = new Pix(w, h);
  const back = [0x2c4446, 0x325048, 0x3a5a50, 0x44665a], front = [0x203634, 0x26403a, 0x2e4c42, 0x38584a];
  for (const [pal, base, minH, maxH, step] of [[back, 166, 16, 34, [4, 9]], [front, 174, 14, 30, [6, 12]]]) {
    let x = -10;
    while (x < w + 10) {
      const tall = r.range(minH, maxH), by = base + r.range(-3, 3);
      if (r() < 0.82) paintFir(px, r, x, by, tall, pal, [pal[0], pal[0], pal[0]], { trunk: 2 });
      else {
        const rr = tall * 0.34;
        for (let i = 0; i < 5; i++) px.ellipse(x + r.range(-rr, rr) * 0.6, by - tall * 0.45 + r.range(-rr, rr) * 0.4, rr * r.range(0.5, 0.75), rr * r.range(0.45, 0.6), (xx, yy, nx, ny) => pal[clampI(Math.round(1.5 - nx * 0.9 - ny * 1.1 + (hash2(xx >> 1, yy) - 0.5)), 4)]);
      }
      x += r.range(step[0], step[1]);
    }
    for (let xx = 0; xx < w; xx++) for (let y = base + 2 + (hash2(xx >> 1, base) < 0.5 ? 0 : 1); y < h; y++) px.set(xx, y, pal[0]);
  }
  return { albedo: px.flush() };
}

// ---- a broadleaf tree, after a real oak or maple: a flared trunk with bark, limbs, and one dense crown ---------------
// The crown is a few large lobes fused into one mass (the silhouette of a real crown), with a ragged leafy rim. Light
// comes from the upper left: each lobe has its lit top and a shaded crease where it meets the next, the underside of
// the crown is in its own shade, and small leaf clusters break the tones into pixel clumps. A few holes show limbs.
function paintTree(px, r, x, baseY, size, pal, bark, opt = {}) {
  const n = pal.length, seed = r.int(0, 9999);
  const trunkH = size * r.range(0.8, 1.0), tw = Math.max(3, Math.round(size * 0.11));
  const top = baseY - trunkH, RX = size * r.range(0.6, 0.72), RY = size * r.range(0.5, 0.58), cy = top - RY * 0.55;
  const lean = r.range(-1, 1) * size * 0.04;
  // trunk: lit left edge, bark furrows, a shaded right side, roots spreading at the foot
  for (let y = Math.round(cy); y < baseY; y++) {
    const t = (y - cy) / (baseY - cy), off = lean * (1 - t);
    const flare = y > baseY - 7 ? Math.pow((y - (baseY - 7)) / 7, 1.6) * 5 : 0;
    const x0 = Math.round(x + off - tw / 2 - flare), x1 = Math.round(x + off + tw / 2 + flare * 0.8);
    for (let i = x0; i <= x1; i++) {
      const furrow = hash2(i, ((y + hash2(i, 3) * 6) / 4) | 0) < 0.28;
      const u = (i - x0) / Math.max(1, x1 - x0);
      px.set(i, y, u < 0.18 ? bark[3] : u > 0.72 ? bark[0] : furrow ? bark[1] : bark[2]);
    }
  }
  // limbs: up and out from the trunk into the crown
  const limbs = [];
  for (let b = 0; b < 5; b++) {
    const dir = b % 2 ? 1 : -1, sy = top + r.range(-RY * 0.2, size * 0.1), len = size * r.range(0.3, 0.55);
    const ex = x + dir * len, ey = sy - len * r.range(0.5, 0.9);
    limbs.push([x, sy, ex, ey]);
    px.line(x, sy, ex, ey, bark[1]); px.line(x + dir, sy + 1, ex, ey + 1, bark[0]);
  }
  // lobes: around the top and the shoulders, uneven in size, one in the middle
  const lobes = [];
  const nl = r.int(6, 9);
  for (let i = 0; i < nl; i++) {
    const a = Math.PI * (1.0 + (i / (nl - 1)) * 1.0) + r.range(-0.18, 0.18);     // from the left, over the top, to the right
    const d = r.range(0.5, 0.78);
    lobes.push({ x: x + Math.cos(a) * RX * d, y: cy + Math.sin(a) * RY * d * 0.85 + RY * 0.1, r: size * r.range(0.17, 0.3) });
  }
  for (let i = 0; i < 3; i++) lobes.push({ x: x + r.range(-RX, RX) * 0.5, y: cy + RY * r.range(0.2, 0.42), r: size * r.range(0.2, 0.27) });   // the lower crown
  lobes.push({ x, y: cy, r: size * 0.34 });
  const bx0 = Math.floor(x - RX - size * 0.45), bx1 = Math.ceil(x + RX + size * 0.45), by0 = Math.floor(cy - RY - size * 0.45), by1 = Math.ceil(cy + RY + size * 0.35);
  const GW = bx1 - bx0 + 1, GH = by1 - by0 + 1, inside = new Uint8Array(GW * GH);
  const shadeAt = (xx, yy, cnx, cny, wc) => {
    // the strongest lobe here, and how close the runner-up is (a crease)
    let f1 = -9, f2 = -9, L = lobes[0];
    for (const o of lobes) {
      const dx = (xx + 0.5 - o.x) / (o.r * 1.12), dy = (yy + 0.5 - o.y) / o.r, f = 1 - dx * dx - dy * dy;
      if (f > f1) { f2 = f1; f1 = f; L = o; } else if (f > f2) f2 = f;
    }
    const gx = (xx - x) / RX, gy = (yy - cy) / RY, lx = (xx + 0.5 - L.x) / L.r, ly = (yy + 0.5 - L.y) / L.r;
    const wl = 0.75 - wc, wg = 0.25;
    let l = -(wg * gx + wl * lx + wc * cnx) * 0.55 - (wg * gy + wl * ly + wc * cny) * 0.85;
    l -= Math.max(0, gy) * 0.4;                                    // the underside of the crown is in its own shade
    l += (hash2(xx >> 1, yy + seed) - 0.5) * 0.18;
    let k = Math.floor((l * 0.5 + 0.55) * n);
    if (f1 - f2 < 0.16 && ly > -0.3) k -= f1 - f2 < 0.07 ? 2 : 1;  // the crease where one lobe meets the next
    return { k, f1 };
  };
  // the mass: lobes fused, with a ragged leafy rim
  for (let yy = by0; yy <= by1; yy++) for (let xx = bx0; xx <= bx1; xx++) {
    let f1 = -9;
    for (const o of lobes) { const dx = (xx + 0.5 - o.x) / (o.r * 1.12), dy = (yy + 0.5 - o.y) / o.r; f1 = Math.max(f1, 1 - dx * dx - dy * dy); }
    const rag = (vnoise2(xx / 2.4, yy / 2.2, seed) - 0.5) * 0.7 + (hash2(xx, yy + seed) - 0.5) * 0.15;
    if (f1 + rag < 0) continue;
    inside[(yy - by0) * GW + (xx - bx0)] = 1;
    const { k } = shadeAt(xx, yy, 0, 0, 0);
    px.set(xx, yy, pal[clampI(k - 1, n)]);                          // the mass sits a step darker: the clumps on it catch the light
  }
  // leaf clumps on each lobe, laid top first: each one's lit top covers the shaded foot of the one above
  const clumps = [];
  for (const o of lobes) {
    const m = Math.round(o.r * 1.1);
    for (let i = 0; i < m; i++) {
      const a = r.range(0, Math.PI * 2), d = Math.sqrt(r()) * o.r * 0.95;
      clumps.push([o.x + Math.cos(a) * d * 1.1, o.y + Math.sin(a) * d - o.r * 0.12, r.range(2.2, 4.4)]);
    }
  }
  clumps.sort((a, b) => a[1] - b[1]);
  for (const [cx2, cy2, cr] of clumps) px.ellipse(cx2, cy2, cr * 1.2, cr, (xx, yy, cnx, cny) => {
    if (xx < bx0 || xx > bx1 || yy < by0 || yy > by1 || !inside[(yy - by0) * GW + (xx - bx0)]) return undefined;
    let { k } = shadeAt(xx, yy, cnx, cny, 0.3);
    if (cny > 0.55) k -= 1;                                        // the clump's own shaded foot
    return pal[clampI(k, n)];
  });
  // a few gaps where the sky shows through (the far crowns only), each with a limb across it
  if (opt.gaps) for (let g = 0; g < 1 + size * 0.012; g++) {
    const hx = x + r.range(-RX, RX) * 0.5, hy = cy + r.range(-0.2, 0.3) * RY, hw = r.range(1.2, 2.2);
    for (let yy = Math.floor(hy - hw); yy <= hy + hw; yy++) for (let xx = Math.floor(hx - hw * 1.5); xx <= hx + hw * 1.5; xx++) {
      const dx = (xx + 0.5 - hx) / (hw * 1.5), dy = (yy + 0.5 - hy) / hw;
      if (dx * dx + dy * dy + (hash2(xx, yy) - 0.5) * 0.5 < 1) px.set(xx, yy, -1);
    }
  }
  return { x0: x - RX - size * 0.2, x1: x + RX + size * 0.2, top: cy - RY - size * 0.2 };
}

// ---- mid tree line (crowns with gaps: the sun's shafts come through these) -------------------------------------------
function paintMidTrees(r) {
  const w = 1200, h = VIEW_H, px = new Pix(w, h);
  const bark = [0x1c1a18, 0x24201c, 0x2c2620, 0x363024];
  let x = 30;
  while (x < w) {
    if (r() < 0.6) paintTree(px, r, x, 180, r.range(38, 58), P.midLeaf, bark, { gaps: true });
    else paintFir(px, r, x, 180, r.range(64, 96), P.midLeaf, bark);
    x += r.range(40, 90);
  }
  for (let xx = 0; xx < w; xx++) for (let y = 176 + (hash2(xx >> 1, 3) < 0.5 ? 0 : 1); y < h; y++) px.set(xx, y, P.midLeaf[0]);
  return { albedo: px.flush() };
}

// ---- the ground band of the play plane, seen at a low angle: a meadow edge, a dirt trail, a meadow in front --------
// Grass is laid as tufts (fans of blades, lit tips, dark roots), larger and darker toward the viewer; the trail is
// packed dirt, paler where it is walked, with two wheel ruts (a dark groove and a lit lip), soil crumbs, bedded stones
// with their own shadow, and grass growing in over both edges.
function paintGround(r) {
  const G = [0x1b2c1c, 0x233822, 0x2c4729, 0x385a32, 0x4b723e, 0x648c4a, 0x7ea456];
  const D = [0x2c2119, 0x3a2b20, 0x4a3828, 0x5b4633, 0x6c553e, 0x7e664b, 0x917a5a];
  const y0 = GROUND_Y - 10, w = WORLD_W, h = VIEW_H - y0, px = new Pix(w, h);
  const set = (x, y, c) => px.set(x, y - y0, c);
  const get = (x, y) => px.get(x, y - y0);
  const pathTop = (x) => FOOT_Y - 6 + Math.round((fbm2(x * 0.02, 1, 2, 4) - 0.5) * 4);
  const pathBot = (x) => FOOT_Y + 5 + Math.round((fbm2(x * 0.02, 7, 2, 6) - 0.5) * 5);
  /** a tuft: n blades fanned from (cx, by), up to hgt px; `s` shifts the tones (darker toward the viewer) */
  const tuft = (cx, by, hgt, n, s, clip) => {
    for (let i = 0; i < n; i++) {
      const sp = n > 1 ? (i / (n - 1) - 0.5) * 2 : 0, len = hgt * (1 - Math.abs(sp) * 0.45) * (0.75 + hash2(cx * 7 + i, by) * 0.35);
      const curl = (hash2(cx + i, by * 3) - 0.5) * 0.6, lit = sp < 0.2;
      for (let j = 0; j < len; j++) {
        const t = j / len, xx = Math.round(cx + sp * (1.2 + j * 0.32) + curl * t * t * len * 0.3), yy = by - j;
        if (clip && yy > clip(xx)) continue;
        const k = t < 0.25 ? 1 : t < 0.6 ? 2 : t < 0.88 ? 3 : (lit ? 5 : 4);
        set(xx, yy, G[clampI(k + s, G.length)]);
      }
    }
  };
  for (let x = 0; x < w; x++) {
    const pt = pathTop(x), pb = pathBot(x), mid = (pt + pb) / 2, half = (pb - pt) / 2;
    for (let y = GROUND_Y; y < VIEW_H; y++) {
      let c;
      if (y >= pt && y <= pb) {
        // the trail: walked paler in the middle, mottled, crumbs and ruts
        const e = Math.abs(y - mid) / half, m = fbm2(x * 0.11, y * 0.45, 3, 11);
        let k = 4 - (e > 0.7 ? 1 : 0) + (m > 0.62 ? 1 : m < 0.38 ? -1 : 0);
        if (y === pt || y === pt + 1 && hash2(x, 5) < 0.5) k = 1;         // in the shade of the grass edge
        if (y === pb) k = 2;
        const rut = y === FOOT_Y - 3 || y === FOOT_Y + 2, lip = y === FOOT_Y - 2 || y === FOOT_Y + 3;
        const rutOn = fbm2(x * 0.05, y, 2, 17) > 0.38;
        if (rut && rutOn) k = 2; else if (lip && rutOn && hash2(x >> 1, y) < 0.7) k = 5;
        c = D[clampI(k, D.length)];
      } else if (y < pt) {
        // the meadow behind: a base of shaded grass (tufts come later)
        c = G[2 + (hash2(x, y >> 1) < 0.3 ? -1 : 0)];
        if (y < GROUND_Y + 2) c = G[3];
      } else {
        // the meadow in front: darker toward the viewer, soil between tufts low down
        const d = y - pb, m = fbm2(x * 0.05, y * 0.2, 2, 21);
        c = G[d < 6 ? 1 : 0];
        if (d > 12 && m < 0.4) c = D[1];
      }
      set(x, y, c);
    }
  }
  // crumbs of soil on the trail: a lit top pixel and a shaded one under it
  for (let x = 0; x < w; x++) for (let y = pathTop(x) + 2; y < pathBot(x) - 1; y++) {
    const hh = hash2(x * 3 + 1, y * 5);
    if (hh < 0.05) { set(x, y, D[5]); set(x, y + 1, D[2]); if (hh < 0.02) set(x + 1, y, D[6]); }
  }
  // stones bedded in the trail and along its edges: rounded, lit at the upper left, a shadow under and to the right
  for (let i = 0; i < 150; i++) {
    const x = r.int(2, w - 6), edge = r() < 0.45, y = edge ? (r() < 0.5 ? pathTop(x) + 1 : pathBot(x) - 1) : r.int(pathTop(x) + 2, pathBot(x) - 2);
    const sw = r.pick([2, 2, 3, 3, 4, 5]), sh = sw > 3 ? 3 : 2;
    for (let j = 0; j < sh; j++) for (let k = 0; k < sw; k++) {
      if ((j === 0 || j === sh - 1) && (k === 0 || k === sw - 1) && sw > 2) continue;   // round the corners
      const lit = j === 0 ? (k < sw / 2 ? 4 : 3) : j === sh - 1 ? 1 : 2;
      set(x + k, y - sh + 1 + j, P.stone[lit]);
    }
    set(x + sw, y, D[0]); for (let k = 1; k <= sw; k++) set(x + k, y + 1, D[1]);
  }
  // the meadow behind the trail: rows of tufts, the back row breaking the skyline of the ground
  for (let x = -4; x < w + 4; x += r.range(2, 4)) tuft(Math.round(x), GROUND_Y + 1, r.range(3, 9) * (fbm2(x * 0.04, 3, 2, 41) + 0.4), r.int(3, 6), 0);
  for (let row = GROUND_Y + 3; row < FOOT_Y - 4; row += 2) for (let x = r.range(0, 4); x < w; x += r.range(3, 6)) {
    const pt = pathTop(Math.round(x)); if (row >= pt) continue;
    tuft(Math.round(x), row, r.range(2, 5), r.int(3, 5), 0, (xx) => pathTop(xx) + 1);
  }
  // grass growing in over the trail's edges
  for (let x = 0; x < w; x += r.range(2, 6)) { const xi = Math.round(x); if (r() < 0.6) tuft(xi, pathTop(xi) + 1, r.range(2, 4), r.int(2, 4), 0); }
  for (let x = 0; x < w; x += r.range(3, 7)) { const xi = Math.round(x); tuft(xi, pathBot(xi) + 1, r.range(2, 5), r.int(3, 5), -1); }
  // a few sprigs in the trail's middle
  for (let i = 0; i < 70; i++) { const x = r.int(0, w - 1); tuft(x, r.int(pathTop(x) + 3, pathBot(x) - 2), r.range(1.5, 3), r.int(2, 3), -1); }
  // the meadow in front: rows of tufts, bigger and darker as they come nearer
  for (let row = 0; ; row++) {
    let any = false;
    for (let x = r.range(-2, 3); x < w; x += r.range(3, 6)) {
      const xi = Math.round(x), by = pathBot(xi) + 3 + row * 3; if (by > VIEW_H + 6) continue; any = true;
      const near = (by - FOOT_Y) / (VIEW_H - FOOT_Y);
      tuft(xi, by, r.range(3, 6) + near * 6, r.int(4, 7), near > 0.6 ? -2 : near > 0.3 ? -1 : 0);
    }
    if (!any) break;
  }
  // clover and small flowers in the meadows, sparse
  for (let i = 0; i < 90; i++) {
    const x = r.int(0, w - 1), front = r() < 0.6, y = front ? r.int(pathBot(x) + 3, VIEW_H - 4) : r.int(GROUND_Y + 1, pathTop(x) - 2);
    const fc = r.pick(P.flower); set(x, y, fc); if (r() < 0.5) set(x + 1, y, fc); set(x, y + 1, G[2]);
  }
  return { albedo: px.flush(), y: y0, pathTop, pathBot };
}

// ---- the house: stone footing, plank walls, a shingled gable roof, a chimney, a door and a lit window ----------------
function paintHouse(px, em, r, x0, baseY) {
  const w = 112, wallTop = baseY - 58, x1 = x0 + w;
  // footing
  for (let y = baseY - 8; y < baseY; y++) for (let x = x0 - 2; x < x1 + 2; x++) {
    const row = (y - (baseY - 8)) >> 2, brick = ((x + row * 5) % 10 === 0) || ((y - (baseY - 8)) % 4 === 3);
    px.set(x, y, brick ? P.stone[0] : (x + y) % 5 === 0 ? P.stone[3] : P.stone[2]);
  }
  // planks: vertical boards, a dark seam between, knots
  for (let x = x0; x < x1; x++) {
    const board = Math.floor((x - x0) / 5), seam = (x - x0) % 5 === 4, tone = [2, 3, 2, 1, 3, 2][board % 6];
    for (let y = wallTop; y < baseY - 8; y++) {
      let c = seam ? P.plank[0] : P.plank[tone];
      if (!seam && (x - x0) % 5 === 0) c = P.plank[Math.min(4, tone + 1)];
      if (!seam && ((x * 37 + y * 11) % 97 === 0)) c = P.plank[0];
      px.set(x, y, c);
    }
  }
  // a beam under the roof and at the corners
  px.rect(x0 - 2, wallTop, w + 4, 3, P.plank[1]); px.hline(x0 - 2, x1 + 1, wallTop, P.plank[3]);
  px.rect(x0, wallTop, 3, baseY - 8 - wallTop, P.plank[1]); px.rect(x1 - 3, wallTop, 3, baseY - 8 - wallTop, P.plank[1]);
  // roof: a gable, shingles in staggered courses, the eave's dark underside
  const ridgeY = wallTop - 30, cx = (x0 + x1) / 2;
  for (let y = ridgeY; y <= wallTop + 1; y++) {
    const t = (y - ridgeY) / (wallTop + 1 - ridgeY), half = 8 + t * (w / 2 + 10);
    for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) {
      const course = Math.floor((y - ridgeY) / 3), off = course % 2 ? 3 : 0, edgeL = x - (cx - half) < 2, edgeR = (cx + half) - x < 2;
      let c = ((x + off) % 6 === 0 || (y - ridgeY) % 3 === 2) ? P.roof[1] : x < cx ? P.roof[3] : P.roof[2];
      if ((x * 7 + course * 13) % 17 === 0) c = P.roof[4];
      if (edgeL || edgeR) c = P.roof[0];
      px.set(x, y, c);
    }
  }
  px.hline(Math.round(cx - w / 2 - 10), Math.round(cx + w / 2 + 10), wallTop + 2, P.roof[0]);
  // chimney
  for (let y = ridgeY - 10; y < ridgeY + 14; y++) for (let x = x1 - 30; x < x1 - 20; x++) {
    const row = (y - ridgeY) >> 1, brick = (y % 3 === 0) || ((x + (row % 2) * 2) % 4 === 0);
    px.set(x, y, brick ? P.stone[0] : x < x1 - 27 ? P.stone[3] : P.stone[2]);
  }
  px.rect(x1 - 31, ridgeY - 11, 12, 2, P.stone[1]);
  // door
  const dx = x0 + 14, dy = baseY - 38;
  px.rect(dx - 2, dy - 2, 20, 32, P.plank[0]);
  for (let y = dy; y < baseY - 8; y++) for (let x = dx; x < dx + 16; x++) px.set(x, y, (x - dx) % 4 === 3 ? P.plank[0] : P.plank[1]);
  px.rect(dx + 12, dy + 14, 2, 2, 0xc8a050);
  // window: frame, four panes of warm glass (albedo + emissive), a sill and a flower box
  const wx = x0 + 50, wy = baseY - 46, ww = 34, wh = 24;
  px.rect(wx - 2, wy - 2, ww + 4, wh + 4, P.plank[0]);
  for (let y = wy; y < wy + wh; y++) for (let x = wx; x < wx + ww; x++) {
    const mull = x === wx + ww / 2 || x === wx + ww / 2 - 1 || y === wy + wh / 2;
    if (mull) { px.set(x, y, P.plank[1]); continue; }
    const glow = 1 - Math.abs((y - wy) / wh - 0.55) * 0.6, streak = ((x - wx) + (y - wy)) % 11 === 0;
    px.set(x, y, streak ? 0xe8c890 : mix(0xb08a58, 0xd8b070, glow));
    em.set(x, y, mix(0xc07830, 0xffc870, glow * (streak ? 1 : 0.9)));
  }
  px.rect(wx - 4, wy + wh + 2, ww + 8, 2, P.plank[3]);
  px.rect(wx - 2, wy + wh + 4, ww + 4, 4, P.plank[1]);
  for (let i = 0; i < 9; i++) { const fx = wx + 1 + i * 4, c = P.flower[i % 4]; px.set(fx, wy + wh + 3, c); px.set(fx + 1, wy + wh + 2, c); px.set(fx, wy + wh + 2, P.grass[3]); }
  return { window: { x0: wx, y0: wy, x1: wx + ww, y1: wy + wh }, door: { x: dx + 8, y: dy }, chimney: { x: x1 - 25, y: ridgeY - 12 }, x0, x1, top: ridgeY - 12 };
}

// ---- street lamp: an iron post, a scrolled arm and a lantern head with glass ------------------------------------------
function paintLamp(px, em, x, baseY) {
  const top = baseY - 68;
  px.rect(x - 3, baseY - 4, 7, 4, P.iron[1]); px.rect(x - 2, baseY - 7, 5, 3, P.iron[2]);
  for (let y = top; y < baseY - 7; y++) { px.set(x - 1, y, P.iron[3]); px.set(x, y, P.iron[2]); px.set(x + 1, y, P.iron[1]); }
  px.rect(x - 2, top + 20, 5, 2, P.iron[2]);
  // the arm: out to the right, a small scroll under it
  px.hline(x, x + 10, top, P.iron[2]); px.hline(x + 1, x + 10, top + 1, P.iron[1]);
  px.set(x + 3, top + 2, P.iron[2]); px.set(x + 4, top + 3, P.iron[2]); px.set(x + 5, top + 3, P.iron[2]); px.set(x + 6, top + 2, P.iron[2]);
  // lantern: cap, glass, base
  const lx = x + 10;
  px.rect(lx - 4, top + 2, 9, 2, P.iron[1]); px.set(lx, top + 1, P.iron[2]);
  for (let y = top + 4; y < top + 12; y++) for (let i = -3; i <= 3; i++) {
    const frame = Math.abs(i) === 3 || i === 0 && (y === top + 4);
    if (frame) { px.set(lx + i, y, P.iron[2]); continue; }
    px.set(lx + i, y, 0xe8d8a0); em.set(lx + i, y, Math.abs(i) < 2 ? 0xfff0c0 : 0xffd890);
  }
  px.rect(lx - 3, top + 12, 7, 2, P.iron[1]);
  return { light: { x: lx, y: top + 8 }, post: { x0: x - 3, x1: x + 14, top, bottom: baseY } };
}

// ---- campfire: a ring of stones, crossed logs, ash; the flames are their own animated sprite -------------------------
function paintCampfire(px, x, baseY) {
  px.ellipse(x, baseY - 1, 9, 2.5, 0x2a2624);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, sx = x + Math.cos(a) * 9, sy = baseY - 1 + Math.sin(a) * 2.6;
    px.ellipse(sx, sy, 2.2, 1.6, (xx, yy, nx, ny) => P.stone[shadeIndex(nx, ny, 4) + 1]);
  }
  px.line(x - 7, baseY - 1, x + 5, baseY - 4, P.bark[2]); px.line(x - 7, baseY - 2, x + 5, baseY - 5, P.bark[3]);
  px.line(x + 7, baseY - 1, x - 5, baseY - 4, P.bark[1]); px.line(x + 7, baseY - 2, x - 5, baseY - 5, P.bark[2]);
  px.rect(x - 2, baseY - 4, 5, 2, 0x5a2a18);
}

/** flame frames: a teardrop of heat broken by noise, four heat steps; the same colours are its emissive */
export function paintFlames(frames = 8) {
  const fw = 16, fh = 22, px = new Pix(fw * frames, fh);
  const C = [0x8a2214, 0xd05420, 0xf89a30, 0xffd870, 0xfff4c0];
  const h = (x, y, f) => { const s = Math.sin(x * 12.9898 + y * 78.233 + f * 37.7) * 43758.5453; return s - Math.floor(s); };
  for (let f = 0; f < frames; f++) for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) {
    const u = (x + 0.5 - fw / 2) / (fw / 2), v = 1 - (y + 0.5) / fh;   // v: 0 at the base, 1 at the top
    const sway = Math.sin(f * 0.785 + v * 3) * 0.18 * v;
    const width = (1 - v) * 0.75 + 0.06, d = Math.abs(u - sway) / width;
    const flick = (h(Math.floor(x / 2), Math.floor((y + f * 3) / 3), f) - 0.5) * 0.7;
    const heat = (1 - d) * (1.1 - v * 0.8) + flick * v;
    if (heat < 0.12 || v > 0.92) continue;
    const k = heat > 0.85 ? 4 : heat > 0.62 ? 3 : heat > 0.4 ? 2 : heat > 0.22 ? 1 : 0;
    px.set(f * fw + x, y, C[k]);
  }
  return { canvas: px.flush(), fw, fh, frames };
}

// ---- small props -----------------------------------------------------------------------------------------------------
function paintFence(px, x0, x1, baseY) {
  for (let x = x0; x <= x1; x += 12) {
    for (let y = baseY - 18; y < baseY; y++) { px.set(x, y, P.plank[3]); px.set(x + 1, y, P.plank[1]); }
    px.set(x, baseY - 19, P.plank[2]);
  }
  for (const ry of [baseY - 14, baseY - 7]) for (let x = x0; x <= x1 + 1; x++) { px.set(x, ry, P.plank[3]); px.set(x, ry + 1, P.plank[1]); }
}

function paintBush(px, r, x, baseY, size, pal) {
  const n = r.int(3, 5);
  for (let i = 0; i < n; i++) {
    const bx = x + (i - (n - 1) / 2) * size * 0.55, by = baseY - size * r.range(0.35, 0.55), br = size * r.range(0.4, 0.55);
    px.ellipse(bx, by, br, br * 0.8, (xx, yy, nx, ny) => (yy >= baseY ? undefined : pal[shadeIndex(nx, ny, pal.length)]));
  }
}

function paintRock(px, x, baseY, s) {
  px.ellipse(x, baseY - s * 0.45, s, s * 0.6, (xx, yy, nx, ny) => (yy >= baseY ? undefined : P.stone[shadeIndex(nx, ny, 5)]));
}

function paintLogSeat(px, x, baseY) {
  for (let y = baseY - 6; y < baseY; y++) for (let xx = x; xx < x + 30; xx++) {
    const t = (y - (baseY - 6)) / 6;
    px.set(xx, y, t < 0.2 ? P.bark[3] : t > 0.8 ? P.bark[0] : (xx % 9 === 0 ? P.bark[1] : P.bark[2]));
  }
  px.ellipse(x + 30, baseY - 3, 2, 3, (xx, yy, nx, ny) => (nx > 0.3 ? 0xa08058 : 0x8a6a48));
}

function paintSign(px, x, baseY) {
  px.rect(x, baseY - 26, 2, 26, P.plank[2]);
  px.rect(x - 9, baseY - 26, 22, 8, P.plank[3]); px.hline(x - 9, x + 12, baseY - 19, P.plank[1]);
  px.hline(x - 6, x + 8, baseY - 23, P.plank[1]); px.hline(x - 4, x + 5, baseY - 21, P.plank[1]);
}

// ---- front grass: tufts and flowers that sway over the feet and the near ground --------------------------------------
function paintFrontGrass(r, pathBot) {
  const y0 = FOOT_Y - 4, w = WORLD_W, h = VIEW_H - y0, px = new Pix(w, h);
  for (let i = 0; i < 260; i++) {
    const x = r.int(0, w - 1), base = pathBot(x) + r.int(3, 14), n = r.int(2, 5);
    for (let k = 0; k < n; k++) {
      const bx = x + k - (n >> 1), hgt = r.int(2, 6), lean = r.pick([-1, 0, 0, 1]);
      for (let j = 0; j < hgt; j++) px.set(bx + (j > hgt / 2 ? lean : 0), base - j - y0, j === hgt - 1 ? P.grass[4] : j > hgt / 2 ? P.grass[3] : P.grass[2]);
    }
    if (r() < 0.12) { const fx = x + r.int(-2, 2), fy = base - r.int(4, 7); px.set(fx, fy - y0, r.pick(P.flower)); px.set(fx, fy + 1 - y0, P.grass[3]); }
  }
  return { albedo: px.flush(), y: y0 };
}

// ---- foreground silhouettes (nearer than the play plane, parallax > 1) -----------------------------------------------
function paintForeground(r) {
  const w = 2100, h = VIEW_H, px = new Pix(w, h);
  const pal = [0x16201a, 0x1d2a1f, 0x253526, 0x2e422d];
  let x = 40;
  while (x < w) {
    const kind = r();
    if (kind < 0.45) paintBush(px, r, x, h + 9, r.range(12, 18), pal);
    else for (let k = 0; k < 9; k++) {    // a clump of tall grass: blades 2 px at the root, 1 px and bending at the tip
      const bx = x + (k - 4) * 2.2 + r.range(-1, 1), hgt = r.int(10, 24) * (1 - Math.abs(k - 4) / 7), lean = (k - 4) * 0.08 + r.range(-0.15, 0.15);
      for (let j = 0; j < hgt; j++) {
        const t = j / hgt, xx = Math.round(bx + lean * j * (0.4 + t));
        px.set(xx, h - 1 - j, pal[t > 0.75 ? 3 : t > 0.4 ? 2 : 1]);
        if (t < 0.6) px.set(xx + 1, h - 1 - j, pal[0]);
      }
    }
    x += r.range(260, 460);
  }
  return { albedo: px.flush() };
}

/** Build the whole world: layers back to front, lights, casters, volumes, the flame sprite. */
export function buildWorld(seed = 7) {
  const r = rng(seed);
  const objects = new Pix(WORLD_W, VIEW_H), emis = new Pix(WORLD_W, VIEW_H);
  const casters = [];

  // trees and bushes behind the house line
  for (const [x, s] of [[40, 46], [210, 40], [1080, 50], [1230, 42], [1460, 52]]) {
    const t = paintTree(objects, r, x, GROUND_Y + 2, s, P.leaf, P.bark);
    casters.push({ kind: 'tree', x0: Math.round(x - s * 0.6), x1: Math.round(x + s * 0.6), top: Math.round(t.top), foot: GROUND_Y + 2, cx: x });
  }
  for (const x of [130, 470, 700, 980, 1330, 1540]) paintBush(objects, r, x, GROUND_Y + 2, r.range(9, 14), P.leaf);
  paintFence(objects, 120, 286, GROUND_Y + 1);
  paintFence(objects, 432, 516, GROUND_Y + 1);
  const house = paintHouse(objects, emis, r, 310, GROUND_Y + 1);
  const lamp = paintLamp(objects, emis, 610, GROUND_Y + 3);
  casters.push({ kind: 'lamp', x0: lamp.post.x0, x1: lamp.post.x1, top: lamp.post.top, foot: lamp.post.bottom, cx: 610 });
  paintSign(objects, 540, GROUND_Y + 3);
  paintRock(objects, 760, GROUND_Y + 3, 6); paintRock(objects, 1010, GROUND_Y + 2, 4); paintRock(objects, 1390, GROUND_Y + 3, 7);
  const fire = { x: 860, y: FOOT_Y - 6 };
  paintCampfire(objects, fire.x, fire.y + 1);
  paintLogSeat(objects, 892, FOOT_Y - 6);
  casters.push({ kind: 'seat', x0: 892, x1: 924, top: FOOT_Y - 12, foot: FOOT_Y - 6, cx: 908 });

  const ground = paintGround(r);
  const front = paintFrontGrass(r, ground.pathBot);

  const layers = [
    { name: 'clouds', ...paintClouds(r), parallax: 0.06, y: 0, depth: 0.985, flag: FLAG.sky, drift: 2.5, clouds: true },
    { name: 'mountains', ...paintMountains(r), parallax: 0.12, y: 0, depth: 0.9, flag: FLAG.world },
    { name: 'far forest', ...paintFarForest(r), parallax: 0.3, y: 0, depth: 0.74, flag: FLAG.foliage },
    { name: 'mid trees', ...paintMidTrees(r), parallax: 0.58, y: 0, depth: 0.5, flag: FLAG.foliage, sway: 0.6 },
    { name: 'ground', albedo: ground.albedo, parallax: 1, y: ground.y, depth: 0.2, flag: FLAG.ground },
    { name: 'objects', albedo: objects.flush(), emissive: emis.flush(), parallax: 1, y: 0, depth: 0.2, flag: FLAG.world },
    // the character and the flames are drawn here, between the objects and the front grass
    { name: 'front grass', albedo: front.albedo, parallax: 1, y: front.y, depth: 0.12, flag: FLAG.foliage, sway: 1.2, front: true },
    { name: 'foreground', ...paintForeground(r), parallax: 1.3, y: 0, depth: 0.02, flag: FLAG.foliage, sway: 0.8, front: true },
  ];

  return {
    layers, casters, house, fire,
    lamp: { x: lamp.light.x, y: lamp.light.y },
    window: house.window,
    chimney: house.chimney,
    flames: paintFlames(8),
    groundTop: GROUND_Y, footY: FOOT_Y,
    objectsPix: objects,
  };
}

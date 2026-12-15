// The temporary test world, painted procedurally in whole pixels: placeholder art only, to give the effects something
// to land on. Albedo is unlit mid-tone colour (light comes from the effects system); a few surfaces carry an emissive
// map (window glass, lamp glass). Every layer has a parallax factor, a depth (0 near … 1 sky, used by fog) and a
// material flag (what the lighting may do to it).

import { Pix, rng, mix } from '../core/pixel.js';
import { Plate, cloudBank } from '../vendor/pixelcore/paint/backdrop.js';
import { paintBroadleaf, LEAF } from './pcpaint.js';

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

// ---- clouds (wrap horizontally, drift): flat-bottomed cumulus, painted with pixelcore's cloudBank ------------------
// Tone indices, not colours: 1 the shaded underside and pockets, 2 the body, 3 the lit caps. The scene pass turns them
// into colours each frame from the preset's sky, so a cloud's shade is always its own sky's colour mixed into white.
// Under each cloud a flat shelf of the shade tone runs a few px past the body at both ends, as real cumulus bases do.
function paintClouds() {
  const w = 768, h = 96, P = new Plate(w, h), unit = [VIEW_W, VIEW_H];
  const tones = { under: 1, body: 2, cap: 3 };
  // banks at three heights: big heaps high, smaller ones lower and farther, a few tiny puffs. The layer wraps, so each
  // bank is painted on a wider plate and what runs past the right edge is folded back to the left: a cloud crossing
  // the seam goes on whole instead of ending in a cut. Nothing hangs below a bank's floor, over its whole width.
  const PAD = 160;
  for (const b of [
    { top: 4, bottom: 38, size: 11, gaps: 0.62, puff: 0.62, x0: 30, x1: 360, tones, seed: 11, unit },
    { top: 8, bottom: 42, size: 13, gaps: 0.68, puff: 0.62, x0: 420, x1: 730, tones, seed: 23, unit },
    { top: 48, bottom: 66, size: 6, gaps: 0.72, puff: 0.6, x0: 20, x1: 740, tones, seed: 37, unit },
    { top: 74, bottom: 82, size: 3.5, gaps: 0.82, puff: 0.7, x0: 20, x1: 740, tones, seed: 51, unit },
  ]) {
    const Q = new Plate(w + PAD, h), qw = w + PAD;
    cloudBank(Q, b);
    for (let y = 0; y < h; y++) for (let x = 0; x < qw; x++) {
      const t = Q.d[y * qw + x]; if (!t || y >= b.bottom) continue;
      P.d[y * w + (x % w)] = t;
    }
  }
  // the base: the lowest row of each cloud is shade, and a shelf runs out past the body (round the seam too)
  const at = (x, y) => (y < 0 || y >= h ? 0 : P.d[y * w + (((x % w) + w) % w)]);
  const shelf = [];
  for (let y = 1; y < h - 1; y++) {
    // start the scan at a column that is not a cloud's base, so a base across the seam is found as one run
    let s0 = 0; while (s0 < w && at(s0, y) && !at(s0, y + 1)) s0++;
    if (s0 === w) continue;
    let x = s0;
    while (x < s0 + w) {
      if (!(at(x, y) && !at(x, y + 1))) { x++; continue; }
      let e = x; while (e + 1 < s0 + w && at(e + 1, y) && !at(e + 1, y + 1)) e++;
      if (e - x >= 3) shelf.push([x, e, y]);
      x = e + 1;
    }
  }
  for (const [x0, x1, y] of shelf) {
    const len = x1 - x0, ext = Math.max(1, Math.round(len * 0.12));
    for (let x = x0 - ext; x <= x1 + ext; x++) { const xx = ((x % w) + w) % w; P.d[y * w + xx] = 1; if (x > x0 + 1 && x < x1 - 1 && len > 10 && at(x, y - 1)) P.d[(y - 1) * w + xx] = 1; }
  }
  const px = new Pix(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const t = P.d[y * w + x]; if (t) px.set(x, y, (t * 60) << 16); }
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

// ---- mid tree line (crowns with gaps: the sun's shafts come through these) -------------------------------------------
function paintMidTrees(r) {
  const w = 1200, h = VIEW_H, px = new Pix(w, h);
  const bark = [0x1c1a18, 0x24201c, 0x2c2620, 0x363024];
  let x = 30;
  while (x < w) {
    if (r() < 0.62) paintBroadleaf(px, x, 179, r.range(17, 27), { kind: r.pick(['oak', 'tall', 'tall', 'young']), leaf: LEAF.far, seed: r.int(1, 1e6), far: true, grass: false });
    else paintFir(px, r, x, 180, r.range(64, 96), P.midLeaf, bark);
    x += r.range(34, 70);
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
  const w = 112, wallTop = baseY - 58, x1 = x0 + w, footTop = baseY - 8;
  const PL = [0x2a1c14, 0x3a281c, 0x4a3424, 0x5c412c, 0x6e4f35, 0x80603f, 0x94724c];   // weathered boards
  const SH = [0x281a18, 0x3a2420, 0x4c302a, 0x5e3c32, 0x70493a, 0x845844, 0x96684e];   // cedar shingles
  const ST = [0x2c2a2a, 0x3c3a38, 0x4e4b48, 0x62605b, 0x77746e, 0x8c8882];             // fieldstone
  const BR = [0x3a2622, 0x50332c, 0x663f34, 0x7a4c3e, 0x8e5a48];                       // brick
  // footing: fieldstones of uneven size in mortar, lit on their upper left
  for (let y = footTop; y < baseY; y++) for (let x = x0 - 3; x < x1 + 3; x++) {
    const row = (y - footTop) >> 2, cw = 6 + Math.floor(hash2(row, 1) * 3), cx = Math.floor((x + row * 3 + hash2(row, 2) * 6) / cw);
    const lx = (x + row * 3 + Math.floor(hash2(row, 2) * 6)) - cx * cw, ly = (y - footTop) & 3;
    if (lx === 0 || ly === 3) { px.set(x, y, ST[0]); continue; }
    const k = (lx === 1 || ly === 0 ? 4 : lx === cw - 1 || ly === 2 ? 2 : 3) + (hash2(cx, row + 5) < 0.3 ? -1 : hash2(cx, row + 5) > 0.8 ? 1 : 0);
    px.set(x, y, ST[clampI(k, ST.length)]);
  }
  // walls: board and batten; each board its own tone, grain, nail heads, darker at the foot where rain splashes
  for (let x = x0; x < x1; x++) {
    const b = Math.floor((x - x0) / 6), lx = (x - x0) % 6, base = 3 + (hash2(b, 3) < 0.3 ? -1 : hash2(b, 3) > 0.75 ? 1 : 0);
    for (let y = wallTop; y < footTop; y++) {
      let k = base;
      if (lx === 5) k = 1;                                                    // the gap between boards
      else if (lx === 0) k = base + 1;                                        // the batten's lit edge
      else if (lx === 1) k = base;
      else if (hash2(x, (y / 5) | 0) < 0.22) k = base - 1;                    // grain
      if (lx !== 5 && (y - wallTop) % 19 === 4 && lx === 2) k = 5;             // nail heads
      if (y > footTop - 6 && hash2(x, y) < (y - (footTop - 6)) / 6 * 0.7) k -= 1;   // splash
      if (y < wallTop + 6) k -= y < wallTop + 3 ? 2 : 1;                       // the eave's shadow
      px.set(x, y, PL[clampI(k, PL.length)]);
    }
  }
  // corner posts
  for (const cx of [x0, x1 - 3]) for (let y = wallTop; y < footTop; y++) { px.set(cx, y, PL[4]); px.set(cx + 1, y, PL[3]); px.set(cx + 2, y, PL[1]); }
  // roof: overlapping shingle courses on a hip, each course with a shadow line under it, moss in patches
  const ridgeY = wallTop - 30, cx = (x0 + x1) / 2, eave = w / 2 + 11;
  for (let y = ridgeY; y <= wallTop + 2; y++) {
    const t = (y - ridgeY) / (wallTop + 2 - ridgeY), half = 9 + t * (eave - 9), course = Math.floor((y - ridgeY) / 3), cy = (y - ridgeY) % 3;
    for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) {
      const sw = 4 + ((course * 7) % 3), off = Math.floor(hash2(course, 9) * sw), lx = (x + off) % sw, id = Math.floor((x + off) / sw);
      const left = x < cx - (half - 9) * 0.0 - 0.5 && x < cx;
      let k = (left ? 4 : 3) + (hash2(id, course) < 0.25 ? -1 : hash2(id, course) > 0.85 ? 1 : 0);
      if (cy === 2) k = 1;                                                    // the shadow under the course above
      else if (lx === 0) k -= 1;                                              // the joint between shingles
      if (cy === 0 && lx > 0) k += 1;                                         // each shingle's lit butt edge
      const edge = Math.min(x - (cx - half), (cx + half) - x);
      if (edge < 1.5) k = 1; else if (edge < 3) k = left ? 5 : 2;             // the hip's edge and fascia
      let c = SH[clampI(k, SH.length)];
      if (cy !== 2 && vnoise2(x / 7, y / 4, 61) > 0.72 && t > 0.3) c = cy === 0 ? 0x5a6a34 : 0x46562c;   // moss
      px.set(x, y, c);
    }
  }
  for (let x = Math.round(cx - 9); x <= Math.round(cx + 9); x++) { px.set(x, ridgeY - 1, SH[5]); px.set(x, ridgeY, SH[3]); }   // ridge cap
  px.hline(Math.round(cx - eave), Math.round(cx + eave), wallTop + 3, PL[0]);       // the fascia's shadow line
  // chimney: brick courses in mortar, a stone cap, soot near the top
  const chx = x1 - 30;
  for (let y = ridgeY - 10; y < ridgeY + 16; y++) for (let x = chx; x < chx + 10; x++) {
    const row = (y - ridgeY + 10) >> 1, lx = (x - chx + (row & 1) * 2) % 4;
    let c = (y - ridgeY) % 2 === 0 || lx === 0 ? 0x6e665e : BR[clampI((x < chx + 3 ? 3 : x > chx + 7 ? 1 : 2) + (hash2(x >> 2, row) < 0.25 ? -1 : 0), BR.length)];
    if (y < ridgeY - 6 && hash2(x, y) < 0.5) c = 0x2c2624;
    px.set(x, y, c);
  }
  px.rect(chx - 1, ridgeY - 12, 12, 2, ST[3]); px.hline(chx - 1, chx + 10, ridgeY - 12, ST[5]);
  // door: a frame and lintel, boards with a Z brace, a latch, a stone step
  const dx = x0 + 14, dy = baseY - 38;
  px.rect(dx - 2, dy - 3, 20, 33, PL[1]); px.hline(dx - 3, dx + 18, dy - 3, PL[5]); px.hline(dx - 3, dx + 18, dy - 2, PL[2]);
  for (let y = dy; y < footTop; y++) for (let x = dx; x < dx + 16; x++) {
    const lx = (x - dx) % 4; let k = lx === 3 ? 0 : lx === 0 ? 3 : 2;
    if (hash2(x, (y / 4) | 0) < 0.2 && lx !== 3) k -= 1;
    px.set(x, y, PL[clampI(k, PL.length)]);
  }
  for (const yy of [dy + 4, dy + 21]) { px.hline(dx, dx + 15, yy, PL[4]); px.hline(dx, dx + 15, yy + 1, PL[1]); }
  px.line(dx + 1, dy + 20, dx + 14, dy + 6, PL[4]); px.line(dx + 2, dy + 20, dx + 15, dy + 6, PL[1]);
  px.set(dx + 12, dy + 14, 0xb08848); px.set(dx + 13, dy + 14, 0x7a5a30); px.set(dx + 12, dy + 15, 0x5a4024);
  for (let x = dx - 3; x < dx + 19; x++) { px.set(x, baseY - 3, ST[x < dx + 2 ? 5 : 4]); px.set(x, baseY - 2, ST[2]); px.set(x, baseY - 1, ST[1]); }
  // window: a deep frame, curtains at the sides, warm glass with a reflection streak, a sill with its shadow, flowers
  const wx = x0 + 50, wy = baseY - 46, ww = 34, wh = 24;
  px.rect(wx - 3, wy - 3, ww + 6, wh + 6, PL[1]); px.hline(wx - 3, wx + ww + 2, wy - 3, PL[5]); px.rect(wx - 3, wy - 3, 1, wh + 6, PL[4]);
  for (let y = wy; y < wy + wh; y++) for (let x = wx; x < wx + ww; x++) {
    const mull = x === wx + ww / 2 || x === wx + ww / 2 - 1 || y === wy + wh / 2;
    if (mull) { px.set(x, y, x === wx + ww / 2 - 1 ? PL[4] : PL[2]); continue; }
    const curtain = x < wx + 5 + Math.round(Math.sin(y * 0.5) * 0.6) || x > wx + ww - 6 - Math.round(Math.sin(y * 0.5) * 0.6);
    const glow = 1 - Math.abs((y - wy) / wh - 0.55) * 0.6, streak = (x - wx) - (y - wy) * 0.6 > 9 && (x - wx) - (y - wy) * 0.6 < 12;
    if (curtain) { const f = (x + y) % 3 === 0; px.set(x, y, f ? 0x6e4236 : 0x845242); em.set(x, y, f ? 0x2e160e : 0x44241a); continue; }
    px.set(x, y, streak ? 0xf0d8a0 : mix(0xb08a58, 0xd8b070, glow));
    em.set(x, y, mix(0xc07830, 0xffc870, glow * (streak ? 1 : 0.9)));
  }
  px.rect(wx - 5, wy + wh + 3, ww + 10, 2, PL[5]); px.hline(wx - 5, wx + ww + 4, wy + wh + 5, PL[0]);
  px.rect(wx - 2, wy + wh + 6, ww + 4, 4, PL[2]); px.hline(wx - 2, wx + ww + 1, wy + wh + 6, PL[4]);
  for (let i = 0; i < 11; i++) {
    const fx = wx + i * 3 + (i & 1), c = P.flower[(i * 3) % 4];
    px.set(fx, wy + wh + 2, P.grass[2]); px.set(fx + 1, wy + wh + 1, P.grass[3]);
    if (i % 2 === 0) { px.set(fx, wy + wh + 1, c); px.set(fx + 1, wy + wh, c); } else px.set(fx, wy + wh, c);
  }
  return { window: { x0: wx, y0: wy, x1: wx + ww, y1: wy + wh }, door: { x: dx + 8, y: dy }, chimney: { x: x1 - 25, y: ridgeY - 12 }, x0, x1, top: ridgeY - 12 };
}

// ---- street lamp: an iron post, a scrolled arm and a lantern head with glass ------------------------------------------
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
function paintBush(px, r, x, baseY, size, pal) {
  const n = r.int(3, 5);
  for (let i = 0; i < n; i++) {
    const bx = x + (i - (n - 1) / 2) * size * 0.55, by = baseY - size * r.range(0.35, 0.55), br = size * r.range(0.4, 0.55);
    px.ellipse(bx, by, br, br * 0.8, (xx, yy, nx, ny) => (yy >= baseY ? undefined : pal[shadeIndex(nx, ny, pal.length)]));
  }
}

// ---- props, lit from the upper left like everything else in the world ------------------------------------------------
const WOOD = [0x261d17, 0x33271f, 0x433327, 0x543f30, 0x664d39, 0x795d45, 0x8e7154];
const IRON = [0x131317, 0x1d1d23, 0x292930, 0x36363f, 0x45454f, 0x575762, 0x6c6c78];
const ROCK = [0x2b2b2f, 0x38383d, 0x46464c, 0x56565c, 0x67676d, 0x7a7a80, 0x8e8e93];
const MOSS2 = [0x34492a, 0x445c2e, 0x567034, 0x6a843c];
const CUT = [0x5a3e28, 0x7a5636, 0x9a7048, 0xb48a5a, 0xc8a06e];

/** the street lamp: a stepped plinth, a post with collars, a scrolled arm and a four-pane lantern */
function paintLamp(px, em, x, baseY) {
  const top = baseY - 70;
  const col = (y, x0, x1) => { for (let i = x0; i <= x1; i++) { const u = (i - x0) / Math.max(1, x1 - x0); px.set(i, y, IRON[u < 0.25 ? 5 : u < 0.55 ? 4 : u < 0.8 ? 2 : 1]); } };
  // plinth: three steps, the top of each lit
  [[5, 3], [4, 3], [3, 2]].reduce((y, [hw, hh]) => { for (let j = 0; j < hh; j++) col(y - j, x - hw, x + hw); px.hline(x - hw + 1, x + hw - 1, y - hh + 1, IRON[5]); return y - hh; }, baseY - 1);
  // post with a fluted shaft (a dark groove), collars, and a ball finial
  for (let y = top + 3; y < baseY - 8; y++) { col(y, x - 1, x + 1); if (y % 2 === 0) px.set(x, y, IRON[3]); }
  for (const cy of [baseY - 22, top + 16]) { col(cy, x - 2, x + 2); col(cy + 1, x - 2, x + 2); px.hline(x - 2, x + 1, cy, IRON[6]); }
  px.ellipse(x, top + 1, 1.6, 1.6, (xx, yy, nx, ny) => IRON[nx + ny < -0.4 ? 6 : nx + ny > 0.5 ? 2 : 4]);
  // the arm to the right, with a scroll under it
  for (let i = 0; i <= 11; i++) { px.set(x + i, top + 4, IRON[i < 2 ? 4 : 5]); px.set(x + i, top + 5, IRON[2]); }
  const scroll = [[2, 6], [3, 7], [4, 8], [5, 8], [6, 7], [6, 6], [5, 6], [7, 6], [8, 6]];
  for (const [dx, dy] of scroll) px.set(x + dx, top + dy, IRON[3]);
  // lantern: a hood, four panes in a frame, a cone below
  const lx = x + 11, ly = top + 6;
  for (let j = 0; j < 3; j++) px.hline(lx - 1 - j * 2, lx + 1 + j * 2, ly + j, IRON[j === 0 ? 5 : j === 1 ? 4 : 2]);
  px.hline(lx - 5, lx + 5, ly + 3, IRON[1]);
  for (let y = ly + 4; y < ly + 13; y++) for (let i = -4; i <= 4; i++) {
    const frame = Math.abs(i) === 4 || i === 0 || y === ly + 8;
    if (frame) { px.set(lx + i, y, IRON[Math.abs(i) === 4 ? (i < 0 ? 4 : 1) : 3]); continue; }
    const hot = Math.abs(i) < 3 && y > ly + 5 && y < ly + 12;
    px.set(lx + i, y, hot ? 0xf0dca8 : 0xd8c088); em.set(lx + i, y, hot ? 0xfff0c8 : 0xffd890);
  }
  px.hline(lx - 4, lx + 4, ly + 13, IRON[2]); px.hline(lx - 2, lx + 2, ly + 14, IRON[1]); px.set(lx, ly + 15, IRON[1]);
  return { light: { x: lx, y: ly + 8 }, post: { x0: x - 5, x1: x + 16, top, bottom: baseY } };
}

/** a rounded stone, 2 px and up: lit top-left, shaded foot; `moss` puts green on the top */
function stone(px, cx, cy, rx, ry, seed, moss = 0) {
  px.ellipse(cx, cy, rx, ry, (xx, yy, nx, ny) => {
    const f = (vnoise2(xx / 2.2, yy / 2.2, seed) - 0.5) * 0.6;
    let k = Math.round(3 - (nx * 0.55 + ny * 0.85) * 2.2 + f);
    if (moss && ny < -0.35 && vnoise2(xx / 2, yy / 1.5, seed + 9) < moss) return MOSS2[clampI(Math.round(2 - nx), 4)];
    return ROCK[clampI(k, ROCK.length)];
  });
}

/** a boulder: a faceted mass, cracks, a mossy top, sitting on the ground */
function paintRock(px, x, baseY, s) {
  const seed = (x * 7 + s) | 0, rx = s * 1.25, ry = s * 0.8, cy = baseY - ry * 0.75;
  for (let y = Math.floor(cy - ry - 2); y < baseY; y++) for (let xx = Math.floor(x - rx - 2); xx <= x + rx + 2; xx++) {
    const nx = (xx + 0.5 - x) / rx, ny = (y + 0.5 - cy) / ry, d = nx * nx + ny * ny + (vnoise2(xx / 3, y / 3, seed) - 0.5) * 0.5;
    if (d > 1) continue;
    // facets: the surface turns in steps, a cut form
    const fx = nx + (vnoise2(xx / 4, y / 4, seed + 3) - 0.5) * 0.9, fy = ny + (vnoise2(xx / 4, y / 4, seed + 5) - 0.5) * 0.6;
    let k = Math.round(3.2 - (fx * 0.55 + fy * 0.85) * 2.4);
    if (Math.abs(vnoise2(xx / 5, y / 1.4, seed + 7) - 0.5) < 0.04) k -= 2;          // a crack
    if (y >= baseY - 1) k = Math.min(k, 1);                                       // the foot in its own shade
    let c = ROCK[clampI(k, ROCK.length)];
    if (fy < -0.3 && vnoise2(xx / 2.5, y / 1.6, seed + 11) > 0.5) c = MOSS2[clampI(Math.round(2.5 - fx * 1.5), 4)];
    px.set(xx, y, c);
  }
}

/** a fallen log for a seat: a bark cylinder, furrows along it, a sawn end with growth rings, a stub of a branch */
function paintLogSeat(px, x, baseY) {
  const len = 30, r = 4.5, cy = baseY - r;
  for (let xx = x; xx < x + len; xx++) for (let y = Math.floor(cy - r); y < baseY; y++) {
    const v = (y + 0.5 - cy) / r; if (Math.abs(v) > 1) continue;
    let k = Math.round(3.4 - v * 2.6);                                           // a cylinder lit from above
    const fur = hash2((xx / 3) | 0, y) < 0.3 && Math.abs(v) < 0.8;
    if (fur) k -= 1;
    if (hash2(xx, y + 77) < 0.05) k += 1;
    px.set(xx, y, WOOD[clampI(k, WOOD.length)]);
  }
  // the sawn end: rings round the pith, the bark rim darker
  const ex = x + len;
  for (let y = Math.floor(cy - r); y < baseY; y++) for (let xx = ex - 2; xx <= ex + 2; xx++) {
    const u = (xx + 0.5 - ex) / 2.2, v = (y + 0.5 - cy) / r, d = Math.hypot(u, v);
    if (d > 1) continue;
    px.set(xx, y, d > 0.82 ? WOOD[1] : CUT[clampI(Math.round(3 - (Math.floor(d * 4) % 2) - v), CUT.length)]);
  }
  // a branch stub on the top
  px.set(x + 9, cy - r - 1, WOOD[4]); px.set(x + 10, cy - r - 1, WOOD[3]); px.set(x + 9, cy - r - 2, WOOD[5]);
}

/** the campfire: a ring of stones (smaller behind), crossed logs charred at the centre, ash with live embers */
function paintCampfire(px, x, baseY, em) {
  px.ellipse(x, baseY - 1, 9, 2.6, (xx, yy) => (hash2(xx, yy) < 0.15 ? 0x4a4440 : 0x2e2a28));   // ash bed
  if (em) for (let i = -5; i <= 5; i++) if (hash2(i, 3) < 0.55) { const ey = baseY - 1 - (hash2(i, 4) < 0.5 ? 1 : 0); px.set(x + i, ey, 0x8a3018); em.set(x + i, ey, 0xff6020); }
  // logs: two crossing, bark outside, the tips charred
  const logs = [[x - 8, baseY - 1, x + 4, baseY - 6], [x + 8, baseY - 1, x - 4, baseY - 6], [x - 2, baseY, x + 1, baseY - 7]];
  for (const [ax, ay, bx, by] of logs) {
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const t = i / n, xx = Math.round(ax + (bx - ax) * t), yy = Math.round(ay + (by - ay) * t), charred = t > 0.62;
      px.set(xx, yy - 1, charred ? 0x2a1c16 : WOOD[5]); px.set(xx, yy, charred ? 0x1c1412 : WOOD[3]); px.set(xx, yy + 1, charred ? 0x140e0c : WOOD[1]);
      if (charred && em && hash2(xx, yy) < 0.35) { px.set(xx, yy, 0x9a3a1a); em.set(xx, yy, 0xff7a28); }
    }
    px.set(ax, ay, CUT[3]); px.set(ax, ay - 1, CUT[4]);                           // the cut end
  }
  // stones: the back ones smaller and higher, the front ones larger
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.2, front = Math.sin(a) > 0;
    const sx = x + Math.cos(a) * 10, sy = baseY - 1 + Math.sin(a) * 2.8, s = (front ? 2.6 : 1.9) + hash2(i, 9) * 0.8;
    stone(px, sx, sy - (front ? 0 : 1), s, s * 0.7, i * 13 + 5);
  }
}

/** a split-rail fence, weathered: posts with caps and grain, two rails that sag a pixel between posts */
function paintFence(px, x0, x1, baseY) {
  const posts = []; for (let x = x0; x <= x1; x += 15) posts.push(x);
  for (const [ry, th] of [[baseY - 15, 3], [baseY - 8, 3]]) for (let i = 0; i + 1 < posts.length; i++) {
    const a = posts[i], b = posts[i + 1];
    for (let x = a; x <= b; x++) {
      const t = (x - a) / (b - a), sag = Math.round(Math.sin(t * Math.PI) * 1.2);
      for (let j = 0; j < th; j++) {
        let k = j === 0 ? 5 : j === th - 1 ? 1 : 3;
        if (j === 1 && hash2((x / 4) | 0, ry) < 0.3) k = 2;                       // grain along the rail
        if (hash2(x, ry) < 0.03) k = 1;                                            // a knot
        px.set(x, ry + j + sag, WOOD[k]);
      }
    }
  }
  for (const x of posts) {
    const hgt = 20 + Math.round(hash2(x, 1) * 2), lean = hash2(x, 2) < 0.3 ? 1 : 0;
    for (let y = baseY - hgt; y < baseY; y++) {
      const ox = y < baseY - hgt / 2 ? lean : 0;
      for (let i = 0; i < 3; i++) {
        let k = i === 0 ? 5 : i === 1 ? 3 : 1;
        if (i === 1 && hash2(x, (y / 3) | 0) < 0.35) k = 2;
        if (y > baseY - 4) k -= 1;                                                 // damp at the foot
        px.set(x - 1 + i + ox, y, WOOD[clampI(k, WOOD.length)]);
      }
    }
    px.set(x - 1 + lean, baseY - hgt - 1, WOOD[4]); px.set(x + lean, baseY - hgt - 1, WOOD[5]);   // the weathered cap
  }
}

/** a signpost: two posts, a board of two planks with a gap, grain, nails and a carved arrow */
function paintSign(px, x, baseY) {
  for (const sx of [x - 7, x + 8]) for (let y = baseY - 24; y < baseY; y++) { px.set(sx, y, WOOD[4]); px.set(sx + 1, y, WOOD[2]); }
  const bx0 = x - 11, bx1 = x + 12, by0 = baseY - 27;
  for (let y = by0; y < by0 + 10; y++) for (let xx = bx0; xx <= bx1; xx++) {
    const row = y - by0;
    let k = row === 0 || row === 5 ? 5 : row === 4 || row === 9 ? 2 : 4;
    if (row !== 0 && row !== 5 && hash2((xx / 5) | 0, y) < 0.25) k -= 1;
    if (xx === bx0) k += 1; if (xx === bx1) k = 1;
    px.set(xx, y, WOOD[clampI(k, WOOD.length)]);
  }
  for (const [nx, ny] of [[bx0 + 2, by0 + 2], [bx1 - 2, by0 + 2], [bx0 + 2, by0 + 7], [bx1 - 2, by0 + 7]]) px.set(nx, ny, IRON[5]);
  // the arrow, carved: a dark groove with a lit lower lip
  for (let i = -5; i <= 4; i++) { px.set(x + i, by0 + 4, WOOD[1]); px.set(x + i, by0 + 5, WOOD[5]); }
  for (const [dx, dy] of [[3, -2], [4, -1], [3, 2], [4, 1]]) px.set(x + dx, by0 + 4 + dy, WOOD[1]);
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
    const t = paintBroadleaf(objects, x, GROUND_Y + 2, s * 0.6, { kind: r.pick(['oak', 'oak', 'tall', 'young']), leaf: r.pick([LEAF.spring, LEAF.summer, LEAF.summer, LEAF.olive]), seed: r.int(1, 1e6) });
    casters.push({ kind: 'tree', x0: t.x0, x1: t.x1, top: Math.round(t.top), foot: GROUND_Y + 2, cx: x });
  }
  for (const x of [130, 470, 700, 980, 1330, 1540]) paintBroadleaf(objects, x, GROUND_Y + 2, r.range(10, 15), { kind: 'bush', leaf: r.pick([LEAF.summer, LEAF.olive]), seed: r.int(1, 1e6) });
  paintFence(objects, 120, 286, GROUND_Y + 1);
  paintFence(objects, 432, 516, GROUND_Y + 1);
  const house = paintHouse(objects, emis, r, 310, GROUND_Y + 1);
  const lamp = paintLamp(objects, emis, 610, GROUND_Y + 3);
  casters.push({ kind: 'lamp', x0: lamp.post.x0, x1: lamp.post.x1, top: lamp.post.top, foot: lamp.post.bottom, cx: 610 });
  paintSign(objects, 540, GROUND_Y + 3);
  paintRock(objects, 760, GROUND_Y + 3, 6); paintRock(objects, 1010, GROUND_Y + 2, 4); paintRock(objects, 1390, GROUND_Y + 3, 7);
  const fire = { x: 860, y: FOOT_Y - 6 };
  paintCampfire(objects, fire.x, fire.y + 1, emis);
  paintLogSeat(objects, 892, FOOT_Y - 6);
  casters.push({ kind: 'seat', x0: 892, x1: 924, top: FOOT_Y - 12, foot: FOOT_Y - 6, cx: 908 });

  const ground = paintGround(r);
  const front = paintFrontGrass(r, ground.pathBot);

  const layers = [
    { name: 'clouds', ...paintClouds(), parallax: 0.06, y: 0, depth: 0.985, flag: FLAG.sky, drift: 2.5, clouds: true },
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

// the painters, for other pages that build a scene on the same layered concept (the prologue's Bab 1 meadow)
export { paintClouds, paintMountains, paintFarForest, paintMidTrees, paintGround, paintFrontGrass, paintForeground, P as PALETTE };

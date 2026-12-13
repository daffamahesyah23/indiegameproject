// The prologue's places, painted in whole px: the minimarket on its last evening, the walk home, the rented row house
// (rumah petak) and the bedroom, plus the bedroom ceiling seen from the floor. Each room is a set of layers (albedo,
// emissive, parallax, depth, material flag) for the playground's renderer, its lamps, the props that can be looked at,
// and sheets for the props that change. Interiors are cut open like a doll's house: the roof in section, the night
// sky above it. All of it is placeholder-free world art; the people are the user's sprites (or a marked placeholder).

import { Pix, mix, hash, step, box, plaster, stamp, textW, Sheet } from './paint.js';

export const VIEW_W = 384, VIEW_H = 216, FOOT = 190, FLOOR_Y = 178;
export const FLAG = { sky: 0, world: 1, ground: 2, foliage: 3, character: 4 };

// ---- palettes (unlit mid-tones, dark → light) ------------------------------------------------------------------------
const CUT = [0x0e0c10, 0x16141a, 0x1e1b22];                                         // a wall cut in section
const SLAB = [0x24222a, 0x2e2c34, 0x3a3840, 0x46444c];
const IRON = [0x16171c, 0x22242a, 0x30323a, 0x41444c, 0x555860, 0x6c6f78];
const WOOD = [0x2a1c14, 0x3a281c, 0x4a3424, 0x5c412c, 0x6e4f35, 0x80603f];
const CARD = [0x4a3824, 0x5e4830, 0x745a3c, 0x8a6c48, 0x9c7c54];                   // cardboard
const SENG = [0x2a2e34, 0x3a3f46, 0x4c525a, 0x5e646c, 0x727880];                   // zinc roof sheet
const PAPER = [0x8c887c, 0xa8a496, 0xc2bdae, 0xd8d3c2];

/** held flicker in 1/12 s steps: 1 lit, values below for a dip; `seed` keeps two lamps apart */
export function flicker(t, seed, rate = 0.12) {
  const k = Math.floor(t * 12), h = hash(k, 3, seed);
  if (h < rate) return h < rate * 0.5 ? 0.08 : 0.45;
  return 0.92 + hash(k >> 2, 5, seed) * 0.08;
}

// ---- shared pieces ---------------------------------------------------------------------------------------------------
/** a wall cut in section, x0..x1, y0..y1: near black with a faint diagonal hatch */
function cutWall(px, x0, x1, y0, y1) {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) px.set(x, y, (x + y) % 5 === 0 ? CUT[2] : CUT[(x === x0 || x === x1 - 1) ? 1 : 0]);
}
/** the roof in section over a cut-open house: a zinc sheet on rafters, sloping from (x0, yL) to (x1, yR), the dark
 * attic under it down to the ceiling boards at `ceil` */
function roofSection(px, x0, x1, yL, yR, ceil) {
  for (let x = x0; x < x1; x++) {
    const yr = Math.round(yL + (yR - yL) * (x - x0) / (x1 - x0));
    px.set(x, yr - 1, SENG[(x >> 1) % 2 ? 4 : 3]);                    // the corrugation's crests, lit from above
    px.set(x, yr, SENG[(x >> 1) % 2 ? 2 : 1]);
    px.set(x, yr + 1, SENG[0]);
    for (let y = yr + 2; y < ceil - 3; y++) px.set(x, y, (x % 38 < 3) ? WOOD[(x % 38) === 0 ? 2 : 1] : (y === yr + 2 ? 0x121014 : 0x17151a));
    for (let y = ceil - 3; y < ceil; y++) {                            // ceiling boards (triplek), a seam every 32 px
      const seam = x % 32 === 0;
      px.set(x, y, seam ? WOOD[1] : step([0x4a4236, 0x5c5244, 0x6e6452, 0x7e7460], y === ceil - 1 ? 1 : 2 + (hash(x >> 3, 1, 9) < 0.2 ? -1 : 0)));
    }
  }
}
/** plaster wall with damp at the foot and patches where the paint has gone */
function houseWall(px, x0, x1, y0, y1, R, seed) {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    let k = 2 + (hash(x >> 1, y >> 1, seed) < 0.12 ? -1 : 0);
    const damp = (y1 - y) < 16 + hash(x >> 3, 0, seed + 1) * 10;
    if (damp && hash(x >> 1, y >> 1, seed + 2) < 0.55) k -= 1;
    const patch = hash(x >> 4, y >> 4, seed + 3) > 0.93 && hash(x >> 1, y >> 1, seed + 4) < 0.7;
    px.set(x, y, patch ? step([0x5e5c58, 0x72706a, 0x86847c], 1 + (hash(x, y, seed) < 0.3 ? -1 : 0)) : step(R, k));
  }
  for (let x = x0; x < x1; x++) { px.set(x, y0, step(R, 0)); px.set(x, y0 + 1, step(R, 1)); }   // the shadow under the ceiling
  for (let x = x0; x < x1; x++) { px.set(x, y1 - 3, step(R, 3)); px.set(x, y1 - 2, step(R, 1)); px.set(x, y1 - 1, step(R, 0)); }   // skirting
}
/** cement tile floor (tegel), seen from a little above: rows widen toward the viewer */
function tileFloor(px, w, R, size, seed) {
  const rows = [0, 4, 10, 19, 31, 38];
  for (let y = 0; y < 38; y++) {
    const r = rows.findIndex((v, i) => y >= v && y < rows[i + 1]), edge = rows.includes(y);
    const sz = Math.round(size * (0.7 + r * 0.18)), off = (r * 7) % sz;
    for (let x = 0; x < w; x++) {
      const tx = Math.floor((x + off) / sz), grout = (x + off) % sz === 0 || edge;
      let k = grout ? 0 : 2 + (hash(tx, r, seed) < 0.3 ? -1 : hash(tx, r, seed) > 0.8 ? 1 : 0);
      if (!grout && hash(x >> 1, y, seed + 5) < 0.06) k -= 1;
      if (y === 0) k = 1;
      px.set(x, y, step(R, k));
    }
  }
}
/** far rooftops for the sky above a cut-open house or the street: gables, water tanks, antennas, a few lit windows */
function farRoofs(w, seed, top = 96) {
  const px = new Pix(w, VIEW_H), em = new Pix(w, VIEW_H), D = [0x10131c, 0x161a26, 0x1c2130, 0x232838];
  let x = -10;
  while (x < w) {
    const bw = 30 + Math.floor(hash(x, 1, seed) * 46), bh = top + Math.floor(hash(x, 2, seed) * 40), kind = hash(x, 3, seed);
    for (let i = 0; i < bw; i++) {
      const gable = kind < 0.6 ? Math.round(Math.min(i, bw - i) * 0.45) : 0;
      for (let y = bh - gable; y < VIEW_H; y++) px.set(x + i, y, D[y < bh - gable + 2 ? 3 : (i < 2 ? 2 : 1)]);
    }
    if (kind > 0.75) {                                                  // a water tank on legs
      const tx = x + 6 + Math.floor(hash(x, 4, seed) * (bw - 16));
      for (let y = bh - 12; y < bh; y++) { px.set(tx + 1, y, D[0]); px.set(tx + 8, y, D[0]); }
      for (let y = bh - 20; y < bh - 12; y++) for (let i = 0; i < 10; i++) px.set(tx + i, y, D[i < 3 ? 3 : 2]);
    } else if (kind > 0.55) {                                           // an antenna
      const ax = x + Math.floor(bw / 2);
      for (let y = bh - Math.round(bw * 0.45) - 16; y < bh - Math.round(bw * 0.45); y++) px.set(ax, y, D[2]);
      for (let i = -4; i <= 4; i++) px.set(ax + i, bh - Math.round(bw * 0.45) - 12, D[2]);
    }
    for (let k = 0; k < 3; k++) {                                       // windows: most dark, one or two lit
      const wx = x + 4 + Math.floor(hash(x, 10 + k, seed) * (bw - 8)), wy = bh + 8 + Math.floor(hash(x, 20 + k, seed) * 30);
      if (wy > VIEW_H - 10) continue;
      const lit = hash(x, 30 + k, seed) < 0.35;
      for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { px.set(wx + i, wy + j, lit ? 0xb08a50 : D[0]); if (lit) em.set(wx + i, wy + j, j === 0 ? 0x5a3a18 : 0x8a5a24); }
    }
    x += bw + Math.floor(hash(x, 5, seed) * 6);
  }
  return { albedo: px.flush(), emissive: em.flush() };
}

// ---- the people who are not the player: the user's sprite when it exists, else a marked placeholder ---------------
/** a flat placeholder in an 80 × 56 cell (the atlas cell), feet on its row 51: until the user draws the person */
export function placeholderCell(kind) {
  const px = new Pix(80, 56), S = [0x2a2630, 0x37323e, 0x443e4c], F = 51;
  const disc = (cx, cy, r, c) => px.ellipse(cx, cy, r, r, c);
  if (kind === 'feri') {        // a man behind a counter, standing, a little round at the shoulders
    disc(40, F - 37, 4.6, S[1]);
    for (let y = F - 32; y <= F; y++) { const hw = y < F - 28 ? 6 + (y - (F - 32)) : y < F - 12 ? 9 : 7; for (let x = 40 - hw; x <= 40 + hw; x++) px.set(x, y, x < 40 - hw + 2 ? S[2] : S[0]); }
    for (let y = F - 41; y < F - 38; y++) for (let x = 36; x <= 44; x++) px.set(x, y, S[0]);   // hair
  } else if (kind === 'ibu') {  // a woman asleep on her arms at a table, on a stool
    for (let y = F - 6; y <= F; y++) { px.set(31, y, S[0]); px.set(39, y, S[0]); }           // the stool's legs
    for (let x = 29; x <= 41; x++) px.set(x, F - 7, S[1]);
    for (let y = F - 20; y <= F - 8; y++) for (let x = 30; x <= 40; x++) px.set(x, y, S[0]);   // hips and lap
    for (let i = 0; i < 16; i++) for (let j = 0; j < 9; j++) px.set(30 + i + Math.round(j * 0.2), F - 30 + j + Math.round(i * 0.35), j < 2 ? S[2] : S[0]);   // the back, bent forward
    for (let x = 44; x <= 56; x++) for (let y = F - 24; y <= F - 21; y++) px.set(x, y, S[1]);   // the arms on the table
    disc(51, F - 27, 4.4, S[1]);                                                            // the head on them
    for (let x = 47; x <= 55; x++) px.set(x, F - 31, S[0]);
  }
  // the mark: a small "?" so nobody mistakes it for finished art
  px.set(40, 3, 0x6a6470); px.set(41, 2, 0x6a6470); px.set(42, 3, 0x6a6470); px.set(41, 4, 0x6a6470); px.set(41, 6, 0x6a6470);
  return px.flush();
}

// ======================================================================================================================
// 0. The minimarket, its last evening
// ======================================================================================================================
function minimarket() {
  const w = 560, CEIL = 74, px = new Pix(w, VIEW_H), em = new Pix(w, VIEW_H), mid = new Pix(w, VIEW_H), midE = new Pix(w, VIEW_H);
  const WALL = [0x5e5a50, 0x767160, 0x8a8470, 0x9e9780, 0xb0a98f], TILE = [0x3e574f, 0x4d6a62, 0x5f8076, 0x72968a, 0x86aa9c];
  const LAM = [0x3e2a20, 0x523828, 0x664632, 0x7a563e, 0x8c6648];
  // above: the slab in section and the night
  for (let y = 62; y < CEIL; y++) for (let x = 0; x < w; x++) px.set(x, y, y < 64 ? SLAB[3] : (x + y) % 6 === 0 ? SLAB[1] : SLAB[0]);
  for (let x = 0; x < w; x++) px.set(x, 61, SLAB[2]);
  cutWall(px, 0, 6, CEIL, FLOOR_Y); cutWall(px, w - 6, w, CEIL, FLOOR_Y);
  // the wall: paint above, mint tiles below
  for (let y = CEIL; y < FLOOR_Y; y++) for (let x = 6; x < w - 6; x++) {
    if (y >= 150) { const g = (x % 9 === 0) || ((y - 150) % 9 === 0); px.set(x, y, g ? TILE[1] : step(TILE, 3 + (hash(x / 9 | 0, y / 9 | 0, 4) < 0.25 ? -1 : 0))); }
    else px.set(x, y, step(WALL, 2 + (hash(x >> 1, y >> 1, 3) < 0.1 ? -1 : 0) + (y < CEIL + 6 ? -1 : 0)));
  }
  for (let x = 6; x < w - 6; x++) { px.set(x, 149, TILE[4]); px.set(x, FLOOR_Y - 1, TILE[0]); }
  // ceiling panels and three tube lights
  for (let x = 6; x < w - 6; x++) for (let y = CEIL; y < CEIL + 3; y++) px.set(x, y, x % 40 === 0 ? WALL[1] : WALL[y === CEIL + 2 ? 2 : 3]);
  const tubes = [130, 290, 450];
  for (const tx of tubes) {
    for (let x = tx - 20; x <= tx + 20; x++) { px.set(x, CEIL + 3, IRON[3]); px.set(x, CEIL + 4, IRON[4]); px.set(x, CEIL + 6, IRON[2]); }
    for (let x = tx - 18; x <= tx + 18; x++) { px.set(x, CEIL + 5, 0xe8eef0); em.set(x, CEIL + 5, 0xd8f0ff); }
  }
  // behind the counter: a rack of small packs on the wall, a poster
  for (let y = 98; y < 136; y++) for (let x = 22; x < 116; x++) px.set(x, y, IRON[y === 98 || y === 135 ? 3 : 1]);
  const PACK = [0xa83a32, 0xd0b040, 0x3e7a44, 0xd0d0c4, 0x2e4a8a, 0xc06a30];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 15; c++) {
    const x = 25 + c * 6, y = 101 + r * 9, col = PACK[Math.floor(hash(c, r, 7) * PACK.length)];
    for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) px.set(x + i, y + j, i === 4 || j === 6 ? mix(col, 0x000000, 0.45) : j === 0 ? mix(col, 0xffffff, 0.2) : col);
  }
  box(px, 128, 96, 24, 30, [0x6a1e1e, 0x8a2a26, 0xa83a30, 0xc04c3a], 2);                // a promo poster, no brand
  for (let i = 0; i < 5; i++) { px.set(140 + i - 2, 104, 0xe8c040); px.set(140, 102 + i, 0xe8c040); }
  for (let j = 0; j < 3; j++) for (let x = 132; x < 148; x++) if (hash(x, j, 2) < 0.7) px.set(x, 112 + j * 4, 0xe8dcc0);
  // three gondola shelves; the middle one's goods are a sheet of their own (messy, then tidied)
  const shelf = (x0, withGoods) => {
    for (let y = 112; y < FLOOR_Y; y++) for (let x = x0; x < x0 + 84; x++) {
      const hole = (x - x0) % 4 === 2 && (y - 112) % 4 === 2;
      px.set(x, y, x === x0 || x === x0 + 83 ? IRON[4] : hole ? IRON[1] : IRON[2]);
    }
    for (const sy of [124, 138, 152, 166]) for (let x = x0; x < x0 + 84; x++) {
      px.set(x, sy, IRON[5]); px.set(x, sy + 1, IRON[3]);
      if (x % 14 === 3) { px.set(x, sy + 1, 0xe0d060); px.set(x + 1, sy + 1, 0xe0d060); }     // price tags
    }
    for (let x = x0; x < x0 + 84; x++) { px.set(x, FLOOR_Y - 2, IRON[1]); px.set(x, FLOOR_Y - 1, IRON[0]); }
    if (withGoods) goods(px, x0, 7 + x0, false);
  };
  shelf(150, true); shelf(250, false); shelf(350, true);
  // the drinks fridge: a cold glow behind glass
  for (let y = 96; y < FLOOR_Y; y++) for (let x = 448; x < 502; x++) {
    const frame = x < 451 || x > 498 || y < 104 || y > FLOOR_Y - 8;
    if (frame) { px.set(x, y, step([0x6a6e74, 0x84888e, 0x9a9ea4, 0xb0b4b8], x === 448 ? 3 : x > 498 ? 0 : 2)); continue; }
    const sh = (y - 104) % 14 === 13, bottle = !sh && (y - 104) % 14 > 3 && ((x - 452) % 5) < 3;
    const col = bottle ? [0x3a7a9a, 0xa84030, 0x4a9a4a, 0xd0a040][Math.floor(hash((x - 452) / 5 | 0, (y - 104) / 14 | 0, 6) * 4)] : sh ? 0x8a9aa8 : 0x7aa0b4;
    px.set(x, y, col); em.set(x, y, bottle ? mix(col, 0x000000, 0.3) : sh ? 0x5a7a90 : 0x5a8ab0);
  }
  for (let y = 97; y < 103; y++) for (let x = 452; x < 498; x++) { px.set(x, y, 0x2a4a8a); em.set(x, y, 0x203a70); }
  for (let x = 458; x < 492; x += 2) px.set(x, 100, 0xa8c0e8);
  // the glass door, the night outside, the paper
  for (let y = 104; y < FLOOR_Y; y++) for (let x = 512; x < 552; x++) {
    const frame = x < 514 || x > 549 || y < 106 || x === 531 || x === 532;
    if (frame) { px.set(x, y, step(IRON, x === 512 ? 5 : 3)); continue; }
    const streak = ((x - 514) - (y - 106) * 0.5 + 40) % 40 < 2;
    px.set(x, y, streak ? 0x2e3a52 : 0x161c2c); em.set(x, y, streak ? 0x0c1220 : 0x060a12);
  }
  for (let y = 118; y < 136; y++) for (let x = 516; x < 544; x++) px.set(x, y, step(PAPER, (y === 118 && x > 540) ? 0 : 2 + (hash(x, y, 8) < 0.1 ? -1 : 0)));
  stamp(px, 'TUTUP', 520, 121, 0x7a1e1e);
  for (let j = 0; j < 3; j++) for (let x = 519; x < 541; x++) if (hash(x, j, 9) < 0.75) px.set(x, 128 + j * 2, 0x5a5650);
  px.set(543, 118, -1); px.set(542, 119, PAPER[1]);                                         // the corner that will not stay down
  // the counter (in front of the man behind it): laminate, the till, a jar of sweets
  // its top at the man's chest (the people are small: a counter of their height hid him whole)
  const CT = 167;
  for (let y = CT; y < FLOOR_Y; y++) for (let x = 20; x < 120; x++) {
    let k = y < CT + 4 ? (y === CT ? 4 : 3) : 2 + ((x - 20) % 33 === 0 ? -1 : 0) + (y === CT + 4 ? -1 : 0);
    if (hash(x >> 2, y, 11) < 0.08) k -= 1;
    mid.set(x, y, step(LAM, k));
  }
  for (let y = CT - 12; y < CT; y++) for (let x = 26; x < 50; x++) mid.set(x, y, step(IRON, y === CT - 12 ? 4 : x === 26 ? 3 : 2));
  for (let x = 30; x < 46; x++) for (let y = CT - 9; y < CT - 5; y++) { mid.set(x, y, 0x5a9a6a); midE.set(x, y, 0x2a6a3a); }
  mid.ellipse(110, CT - 5, 5, 5, (xx, yy, nx, ny) => (nx + ny < -0.6 ? 0xc0d0d8 : ny > 0.2 ? [0xc04040, 0xe0c040, 0x40a060][(xx + yy) % 3] : 0x8aa0aa));
  const floor = new Pix(w, 38); tileFloor(floor, w, [0x4a4a50, 0x5e5e66, 0x72727a, 0x86868e, 0x98989e], 22, 3);
  return {
    id: 'minimarket', w, ceil: CEIL, enter: 160, exitR: w - 22,
    look: { sky: ['#05070d', '#0a1020', '#141c30'], stars: 0.3, ambient: [0.34, 0.36, 0.42], key: [1.0, 0.95, 0.86], keyAmt: 0.45 },
    layers: [
      { name: 'far', ...farRoofs(560, 3, 92), parallax: 0.5, y: 0, depth: 0.7, flag: FLAG.world },
      { name: 'back', albedo: px.flush(), emissive: em.flush(), parallax: 1, y: 0, depth: 0.22, flag: FLAG.world },
      { name: 'floor', albedo: floor.flush(), parallax: 1, y: FLOOR_Y, depth: 0.2, flag: FLAG.ground },
      { name: 'mid', albedo: mid.flush(), emissive: midE.flush(), parallax: 1, y: 0, depth: 0.21, flag: FLAG.world, slot: 'mid' },
    ],
    lights(t) {
      const L = tubes.map((x, i) => ({ x, y: CEIL + 6, z: 46, color: [0.86, 0.96, 1.05].map((c) => c * (i === 2 ? flicker(t, 4, 0.16) : 1)), radius: 175, channel: 1 }));
      L.push({ x: 474, y: 138, z: 6, color: [0.25, 0.42, 0.62], radius: 64, channel: 2 });
      L.push({ x: 532, y: 150, z: 4, color: [0.08, 0.12, 0.22], radius: 50, channel: 2 });
      return L;
    },
    tubeEmis(t) { return flicker(t, 4, 0.16); },
    props: [
      { id: 'feri', x: 80, label: 'Bang Feri' },
      { id: 'rak', x: 292, label: 'Rapikan rak', req: true },
      { id: 'kertas', x: 530, label: 'Baca kertas' },
    ],
    npcs: [{ id: 'feri', x: 80, foot: 182, facing: -1, placeholder: 'feri' }],
    sheets: { shelf: goodsSheet() },
    dyn(S) { return [{ sheet: 'shelf', frame: S.flags.rak ? 1 : 0, x: 250, y: 112 }]; },
  };
}

/** one shelf unit's goods: noodle packs, bottles, boxes; messy (gaps, a pack fallen flat, labels turned) or tidy */
function goods(px, x0, seed, messy, oy = 0) {
  const PK = [[0xb83a32, 0xe0c048], [0xd0a838, 0xb83a32], [0x3e8a44, 0xe8e0c8], [0xd07030, 0xf0e0a0], [0x3a5a9a, 0xe0e0e0], [0x8a3a8a, 0xf0d060]];
  [124, 138, 152, 166].forEach((sy, r) => {
    const kind = PK[Math.floor(hash(r, 1, seed) * PK.length)], ph = 9 + (r === 3 ? 2 : 0);
    for (let i = 0; i < 10; i++) {
      if (messy && hash(i, r, seed + 3) < 0.28) continue;                                  // gaps
      const x = x0 + 2 + i * 8 + (messy ? Math.round((hash(i, r, seed + 4) - 0.5) * 3) : 0);
      const turned = messy && hash(i, r, seed + 5) < 0.3, flat = messy && hash(i, r, seed + 6) < 0.12;
      const hh = flat ? 4 : ph, ww = flat ? 9 : 7;
      for (let j = 0; j < hh; j++) for (let k = 0; k < ww; k++) {
        const y = sy - hh + j - oy, edge = k === ww - 1 || j === hh - 1, top = j === 0;
        let c = turned ? mix(kind[0], 0x808080, 0.5) : kind[0];
        if (!turned && !flat && j >= 3 && j <= 5 && k > 0 && k < ww - 2) c = kind[1];        // the label band, facing out
        px.set(x + k, y, edge ? mix(c, 0x000000, 0.4) : top ? mix(c, 0xffffff, 0.18) : c);
      }
    }
  });
}
function goodsSheet() {
  const s = new Sheet(84, 66, 2);   // the sheet's top is the shelf's top, y 112
  s.paint(0, (px, em, ox) => goods(px, ox, 21, true, 112)).paint(1, (px, em, ox) => goods(px, ox, 21, false, 112));
  return s.flush();
}

// ======================================================================================================================
// 1. The walk home: a street at night
// ======================================================================================================================
function street() {
  const w = 1280, px = new Pix(w, VIEW_H), em = new Pix(w, VIEW_H);
  const PL = [0x2a2e36, 0x383d46, 0x484e58, 0x5a606a, 0x6c727c];                        // plaster, grey with the night in it
  const lampA = 372, lampB = 846, gangX = 1196;
  // the minimarket's own front, dark now, at the start
  for (let y = 96; y < FLOOR_Y; y++) for (let x = 20; x < 170; x++) px.set(x, y, step(PL, 2 + (hash(x >> 1, y >> 1, 2) < 0.12 ? -1 : 0)));
  for (let y = 98; y < 114; y++) for (let x = 24; x < 166; x++) px.set(x, y, step([0x2a3a5a, 0x34466a, 0x3e527a], y === 98 ? 2 : 1));   // the unlit sign box
  for (let y = 120; y < FLOOR_Y; y++) for (let x = 30; x < 160; x++) {                     // the shutter, pulled down
    const rib = (y - 120) % 3; px.set(x, y, x === 30 || x === 159 ? IRON[1] : step([0x3a3e46, 0x4a4e56, 0x5a5e66], rib === 0 ? 2 : rib === 1 ? 1 : 0));
  }
  for (let y = 140; y < 154; y++) for (let x = 84; x < 106; x++) px.set(x, y, step(PAPER, 2));
  stamp(px, 'TUTUP', 85, 143, 0x7a1e1e);
  // houses and walls along the pavement
  let x = 180;
  while (x < gangX - 10) {
    const bw = 70 + Math.floor(hash(x, 1, 5) * 60), top = 100 + Math.floor(hash(x, 2, 5) * 22), R = hash(x, 3, 5) < 0.5 ? PL : [0x2e2a2c, 0x3e383a, 0x4e4648, 0x60585a, 0x726a6a];
    const gable = hash(x, 4, 5) < 0.6;
    for (let i = 0; i < bw; i++) {
      const g = gable ? Math.round(Math.min(i, bw - i) * 0.35) : 0;
      for (let k = -g - 4; k < -g; k++) px.set(x + i, top + k, step(SENG, k === -g - 4 ? 4 : 1));   // the roof's edge
      for (let y = top - g; y < FLOOR_Y; y++) if (y >= top) px.set(x + i, y, step(R, 2 + (hash((x + i) >> 1, y >> 1, 7) < 0.1 ? -1 : 0) + (y < top + 4 ? -1 : 0)));
    }
    // a window or two, mostly dark; a door; a low wall with an iron gate in front
    for (let k = 0; k < 2; k++) {
      const wx = x + 10 + k * Math.floor(bw / 2), wy = top + 12, lit = hash(x, 10 + k, 5) < 0.3;
      for (let j = 0; j < 16; j++) for (let i = 0; i < 18; i++) {
        const fr = i === 0 || i === 17 || j === 0 || j === 15 || i === 8;
        px.set(wx + i, wy + j, fr ? WOOD[1] : lit ? (i < 3 || i > 14 ? 0x8a5a3a : 0xb08a58) : 0x141824);
        if (lit && !fr) em.set(wx + i, wy + j, i < 3 || i > 14 ? 0x3a2010 : 0x8a5a24);
      }
    }
    for (let y = 154; y < FLOOR_Y; y++) for (let i = 0; i < bw; i++) {
      const gate = i > bw / 2 - 12 && i < bw / 2 + 12;
      if (gate) { if ((i % 3 === 0) || y === 154 || y === 166) px.set(x + i, y, IRON[(i % 3 === 0) ? 3 : 2]); continue; }
      px.set(x + i, y, step(PL, y === 154 ? 4 : 2 + (hash((x + i) >> 1, y >> 1, 9) < 0.15 ? -1 : 0)));
    }
    x += bw + 4;
  }
  // the warung pecel lele, packing up: poles, a banner, the tarp half rolled, a cart with its bulb
  const wx0 = 520;
  for (let y = 108; y < FLOOR_Y; y++) { px.set(wx0, y, WOOD[3]); px.set(wx0 + 1, y, WOOD[1]); px.set(wx0 + 110, y, WOOD[3]); px.set(wx0 + 111, y, WOOD[1]); }
  for (let y = 112; y < 136; y++) for (let i = 2; i < 110; i++) px.set(wx0 + i, y, step([0x9a968a, 0xb4b0a2, 0xcac6b6], y === 112 ? 2 : (i + y) % 17 === 0 ? 0 : 1));
  stamp(px, 'PECEL LELE', wx0 + 20, 116, 0xa02a22);
  stamp(px, 'AYAM  BAKAR', wx0 + 18, 126, 0x2a4a8a);
  for (const fx of [wx0 + 8, wx0 + 90]) { px.ellipse(fx + 5, 124, 6, 3, (xx, yy, nx, ny) => (ny < -0.2 ? 0xe0a040 : 0xc07a30)); px.set(fx + 11, 123, 0xc07a30); px.set(fx + 12, 122, 0xc07a30); px.set(fx + 12, 125, 0xc07a30); px.set(fx + 2, 123, 0x201410); }
  for (let i = 0; i < 112; i++) for (let j = 0; j < 6; j++) px.set(wx0 + i, 102 + j, step([0x1e3a6a, 0x28508a, 0x3264a0], j === 0 ? 2 : j === 5 ? 0 : 1 + ((i >> 2) % 2 ? 0 : -1)));   // the tarp, rolled
  for (let y = 146; y < FLOOR_Y - 4; y++) for (let i = 30; i < 80; i++) px.set(wx0 + i, y, y < 150 ? step(WOOD, y === 146 ? 5 : 4) : y < 162 ? ((i - 30) % 12 < 1 ? WOOD[2] : 0x3a4048) : step(WOOD, 2));   // the cart
  for (const wx of [wx0 + 38, wx0 + 72]) px.ellipse(wx, FLOOR_Y - 4, 3.5, 3.5, (xx, yy, nx, ny) => (Math.hypot(nx, ny) < 0.4 ? IRON[4] : IRON[1]));
  for (let y = 108; y < 136; y++) px.set(wx0 + 56, y, IRON[1]);
  px.ellipse(wx0 + 56, 139, 2.5, 3, 0xf0d8a0); em.ellipse(wx0 + 56, 139, 2.5, 3, 0xffd890);
  for (let k = 0; k < 3; k++) for (let y = 0; y < 5; y++) for (let i = 0; i < 12; i++) px.set(wx0 + 86 + i, FLOOR_Y - 5 - k * 5 + y, step([0x8a2a2a, 0xa83a34, 0xc04c40], y === 0 ? 2 : 1));   // stools, stacked
  // poles and their wires, two street lamps (one that flickers, one that is dead), the gang's arch at the end
  const poles = [220, 660, 1100];
  for (const p of poles) {
    for (let y = 70; y < FLOOR_Y; y++) { px.set(p, y, 0x6a6a6e); px.set(p + 1, y, 0x56565a); px.set(p + 2, y, 0x424246); }
    for (let i = -8; i <= 10; i++) px.set(p + i, 76, 0x3a3a3e);
    for (let y = 88; y < 100; y++) for (let i = 3; i < 9; i++) px.set(p + i, y, step(IRON, i === 3 ? 4 : 2));
  }
  for (let k = 0; k < poles.length - 1; k++) for (let i = 0; i <= poles[k + 1] - poles[k]; i++) {
    const u = i / (poles[k + 1] - poles[k]), sag = Math.round(Math.sin(u * Math.PI) * 9);
    px.set(poles[k] + i, 77 + sag, 0x1e1e22); px.set(poles[k] + i, 81 + Math.round(sag * 1.2), 0x1e1e22);
  }
  const lamp = (lx, alive) => {
    for (let y = 92; y < FLOOR_Y; y++) { px.set(lx, y, IRON[4]); px.set(lx + 1, y, IRON[2]); }
    for (let i = 0; i < 12; i++) px.set(lx + i, 92 - Math.round(i * 0.25), IRON[3]);
    for (let i = 8; i < 16; i++) { px.set(lx + i, 88, IRON[2]); px.set(lx + i, 89, alive ? 0xf0e0b0 : 0x3a3a40); if (alive) em.set(lx + i, 89, 0xfff0c8); }
  };
  lamp(lampA, true); lamp(lampB, false);
  for (let y = 110; y < FLOOR_Y; y++) for (const gx of [gangX, gangX + 3, gangX + 40, gangX + 43]) px.set(gx, y, IRON[gx % 2 ? 2 : 4]);
  for (let i = 0; i < 44; i++) { const ay = 110 - Math.round(Math.sin(i / 43 * Math.PI) * 6); px.set(gangX + i, ay, IRON[4]); px.set(gangX + i, ay + 1, IRON[2]); }
  for (let y = 100; y < 106; y++) for (let i = 8; i < 36; i++) px.set(gangX + i, y, y === 100 ? 0x5a7a5a : 0x3a5a3a);
  stamp(px, 'GANG', gangX + 14, 101, 0xd8d0b0);
  for (let y = 112; y < FLOOR_Y; y++) for (let i = 4; i < 40; i++) px.set(gangX + i, y, 0x0c0e14);   // the dark of the gang
  // the pavement, the curb, the road
  const floor = new Pix(w, 38);
  for (let y = 0; y < 38; y++) for (let i = 0; i < w; i++) {
    let c;
    if (y < 18) { const tx = Math.floor((i + (y >> 3) * 6) / 14), g = (i + (y >> 3) * 6) % 14 === 0 || y % 8 === 0; c = step([0x2e3036, 0x3c3e46, 0x4a4c54, 0x585a62], g ? 0 : 2 + (hash(tx, y >> 3, 4) < 0.25 ? -1 : 0)); }
    else if (y < 21) c = step([0x4a4a50, 0x606066, 0x76767c], y === 18 ? 2 : y === 19 ? 1 : 0);
    else { c = step([0x16171c, 0x1e2026, 0x262830], 1 + (hash(i >> 1, y >> 1, 6) < 0.15 ? 1 : hash(i >> 1, y >> 1, 7) < 0.1 ? -1 : 0)); if (y === 31 && (i % 32) < 14) c = 0x8a8a84; }
    floor.set(i, y, c);
  }
  return {
    id: 'street', w, enter: 120, exitR: gangX + 26,
    look: { sky: ['#03050c', '#0a1022', '#20243a'], stars: 0.25, ambient: [0.16, 0.2, 0.32], key: [1.0, 0.82, 0.58], keyAmt: 0.5 },
    layers: [
      { name: 'far', ...farRoofs(1100, 11, 104), parallax: 0.5, y: 0, depth: 0.66, flag: FLAG.world },
      { name: 'back', albedo: px.flush(), emissive: em.flush(), parallax: 1, y: 0, depth: 0.22, flag: FLAG.world },
      { name: 'floor', albedo: floor.flush(), parallax: 1, y: FLOOR_Y, depth: 0.2, flag: FLAG.ground },
    ],
    lampA, lampB,
    lights(t, S) {
      const a = flicker(t, 9, 0.3);
      const L = [
        { x: lampA + 12, y: 92, z: 90, color: [1.2, 0.95, 0.62].map((c) => c * a), radius: 150, channel: 1 },
        { x: wx0 + 56, y: 140, z: 20, color: [1.0, 0.74, 0.42], radius: 110, channel: 0 },
      ];
      if (S.motor) L.push({ x: S.motor.x - 8, y: 196, z: 8, color: [1.3, 1.2, 1.0], radius: 120, channel: 2 }, { x: S.motor.x + 14, y: 194, z: 4, color: [0.6, 0.08, 0.06], radius: 20, channel: 2 });
      return L;
    },
    lampEmis(t) { return flicker(t, 9, 0.3); },
    props: [],
    npcs: [],
    sheets: { motor: motorSheet() },
    dyn(S) { return S.motor ? [{ sheet: 'motor', frame: 0, x: Math.round(S.motor.x) - 15, y: 186, front: true }] : []; },
  };
}
/** a motorbike and its rider passing in the dark: a silhouette, a headlight, a tail light (they are traffic, not a character) */
function motorSheet() {
  const s = new Sheet(32, 22, 1);
  s.paint(0, (px, em) => {
    const D = [0x0e0e12, 0x18181e, 0x24242c];
    for (const cx of [6, 24]) px.ellipse(cx, 17, 4.5, 4.5, (x, y, nx, ny) => (Math.hypot(nx, ny) < 0.45 ? D[2] : D[0]));
    for (let i = 4; i < 26; i++) for (let j = 10; j < 15; j++) px.set(i, j, D[j === 10 ? 2 : 1]);
    for (let j = 1; j < 10; j++) for (let i = 13; i < 21; i++) px.set(i + Math.round((10 - j) * 0.2), j, D[1]);   // the rider
    px.ellipse(17, 2, 3, 2.5, D[2]);
    for (let j = 8; j < 11; j++) for (let i = 0; i < 3; i++) { px.set(i + 1, j, 0xfff0d0); em.set(i + 1, j, 0xfff8e0); }
    px.set(28, 11, 0xc02020); em.set(28, 11, 0xff3020); px.set(29, 11, 0xc02020); em.set(29, 11, 0xff3020);
  });
  return s.flush();
}

// ======================================================================================================================
// 2. Home: the rumah petak, Ibu asleep at the sewing machine
// ======================================================================================================================
function home() {
  const w = 448, CEIL = 96, px = new Pix(w, VIEW_H), em = new Pix(w, VIEW_H), mid = new Pix(w, VIEW_H);
  const WALL = [0x3a4844, 0x4a5a56, 0x5c6e68, 0x6e827a, 0x82968c];
  roofSection(px, 0, w, 60, 76, CEIL);
  cutWall(px, 0, 6, 58, FLOOR_Y); cutWall(px, w - 6, w, 74, FLOOR_Y);
  houseWall(px, 6, w - 6, CEIL, FLOOR_Y, WALL, 31);
  // the front door, open on the street's dark
  for (let y = 120; y < FLOOR_Y; y++) for (let x = 8; x < 30; x++) px.set(x, y, x < 10 || x > 27 || y < 122 ? WOOD[x < 10 ? 4 : 1] : 0x0c1020);
  for (let y = 122; y < FLOOR_Y; y++) for (let x = 10; x < 28; x++) em.set(x, y, 0x04060c);
  // the wall: a calendar, a framed photo, the bulb on its cord
  for (let y = 108; y < 132; y++) for (let x = 140; x < 158; x++) px.set(x, y, y < 113 ? 0x9a2a26 : step(PAPER, 2 + (x % 3 === 0 && y > 116 && (y - 116) % 3 === 0 ? -2 : 0)));
  box(px, 172, 110, 22, 16, WOOD, 2);
  for (let y = 112; y < 124; y++) for (let x = 174; x < 192; x++) px.set(x, y, step([0x2a2a30, 0x3a3a42, 0x4a4a52, 0x5c5a60], 1 + (hash(x >> 1, y >> 1, 4) < 0.3 ? 1 : 0)));
  for (const [hx, hy] of [[179, 115], [185, 116]]) { px.set(hx, hy, 0x6a5a50); px.set(hx, hy + 1, 0x4a3a36); }   // two faces, small
  const bulbX = 124;
  for (let y = CEIL; y < 112; y++) px.set(bulbX, y, 0x1a1a1e);
  for (let i = -2; i <= 2; i++) px.set(bulbX + i, 112, IRON[3]);
  px.ellipse(bulbX, 116, 2.5, 3, 0xf0d8a0); em.ellipse(bulbX, 116, 2.5, 3, 0xffc070);
  // the sewing table (in front of Ibu, who sits behind it): a treadle machine, the uniform cloth under the needle, and
  // the table's wooden front, which hides her stool and her lap; below it her feet on the treadle
  for (let y = 152; y < 156; y++) for (let x = 44; x < 112; x++) mid.set(x, y, step(WOOD, y === 152 ? 5 : 3));
  for (let y = 156; y < 170; y++) for (let x = 46; x < 110; x++) {
    const seam = y === 156 || y === 169 || x === 46 || x === 109 || x === 78 && y < 163, k = seam ? 1 : y === 157 ? 4 : 3;
    mid.set(x, y, step(WOOD, k + (hash(x >> 3, y >> 2, 31) < 0.15 ? -1 : 0)));
  }
  for (let x = 60; x < 66; x++) mid.set(x, 162, WOOD[1]);                                       // the drawer's pull
  for (let x = 92; x < 98; x++) mid.set(x, 162, WOOD[1]);
  for (let y = 170; y < FLOOR_Y; y++) { for (const lx of [47, 48, 107, 108]) mid.set(lx, y, IRON[lx % 2 ? 1 : 3]); }
  for (let x = 66; x < 104; x += 3) mid.set(x, 172 + ((x >> 1) % 2), IRON[2]);                // the treadle's iron lace
  for (let y = 138; y < 152; y++) for (let x = 74; x < 100; x++) {
    const arm = y < 143 || x < 79 || x > 94;
    if (arm) mid.set(x, y, step(IRON, y === 138 ? 3 : 1 + (x < 77 ? 1 : 0)));
  }
  for (let x = 80; x < 92; x++) mid.set(x, 140, 0xb89a50);                                     // the gold decal
  for (let y = 144; y < 152; y++) mid.set(95, y, IRON[4]);
  for (let y = 149; y < 162; y++) for (let x = 84; x < 104; x++) if (y < 152 || x > 98) mid.set(x, y, step([0x8a8e94, 0xa4a8ae, 0xbcc0c4], y === 149 ? 2 : 1));   // the cloth
  // the dining table, two plastic chairs, Bapak's door (shut), the box, the bedroom doorway
  for (let y = 158; y < 161; y++) for (let x = 254; x < 320; x++) px.set(x, y, step([0x6a5a4a, 0x8a7a66, 0xa49480], y === 158 ? 2 : 1));
  for (let y = 161; y < FLOOR_Y; y++) for (const lx of [257, 316]) { px.set(lx, y, WOOD[2]); px.set(lx + 1, y, WOOD[1]); }
  const chair = (cx, R) => { for (let y = 150; y < FLOOR_Y; y++) { px.set(cx, y, step(R, 1)); px.set(cx + 10, y, step(R, 0)); } for (let i = 0; i <= 10; i++) { px.set(cx + i, 166, step(R, 2)); px.set(cx + i, 150, step(R, 2)); px.set(cx + i, 151, step(R, 1)); } };
  chair(238, [0x6a1e1e, 0x8a2a26, 0xa83a30]); chair(324, [0x1e5a3a, 0x2a7a4a, 0x3a9a5a]);
  for (let y = 118; y < FLOOR_Y; y++) for (let x = 342; x < 366; x++) {
    const fr = x < 344 || x > 363 || y < 120;
    px.set(x, y, fr ? WOOD[fr && x < 344 ? 4 : 1] : step([0x1e3a2e, 0x284a3a, 0x325a46, 0x3c6a52], (x - 344) % 9 === 0 ? 0 : 2 + (y === 140 || y === 160 ? -1 : 0)));
  }
  px.set(360, 148, 0xb09050); px.set(360, 149, 0x7a6030);
  for (let y = 118; y < FLOOR_Y; y++) for (let x = 414; x < 438; x++) px.set(x, y, x < 416 || x > 435 || y < 120 ? WOOD[x < 416 ? 4 : 1] : 0x0e0e14);
  const floor = new Pix(w, 38); tileFloor(floor, w, [0x2e3430, 0x3c443e, 0x4a544c, 0x58625a, 0x66706a], 18, 13);
  return {
    id: 'home', w, ceil: CEIL, enter: 34, exitR: w - 22,
    look: { sky: ['#03050c', '#0a1022', '#1a2036'], stars: 0.5, ambient: [0.22, 0.23, 0.3], key: [1.0, 0.8, 0.52], keyAmt: 0.6 },
    layers: [
      { name: 'far', ...farRoofs(560, 17, 50), parallax: 0.5, y: 0, depth: 0.72, flag: FLAG.world },
      { name: 'back', albedo: px.flush(), emissive: em.flush(), parallax: 1, y: 0, depth: 0.22, flag: FLAG.world },
      { name: 'floor', albedo: floor.flush(), parallax: 1, y: FLOOR_Y, depth: 0.2, flag: FLAG.ground },
      { name: 'mid', albedo: mid.flush(), parallax: 1, y: 0, depth: 0.21, flag: FLAG.world, slot: 'mid' },
    ],
    lights() {
      return [
        { x: bulbX, y: 117, z: 30, color: [1.05, 0.78, 0.46], radius: 150, channel: 1 },
        { x: 18, y: 150, z: 4, color: [0.08, 0.1, 0.18], radius: 40, channel: 2 },
      ];
    },
    props: [
      { id: 'ibu', x: 62, label: 'Ibu' },
      { id: 'tudung', x: 287, label: 'Tudung saji', req: true },
      { id: 'bapak', x: 354, label: 'Pintu kamar Bapak' },
      { id: 'kardus', x: 392, label: 'Kardus', req: true },
    ],
    npcs: [{ id: 'ibu', x: 58, foot: 182, facing: 1, placeholder: 'ibu' }],
    sheets: { tudung: tudungSheet(), kardus: kardusSheet() },
    dyn(S) {
      return [
        { sheet: 'tudung', frame: S.tudungOpen ? 1 : 0, x: 272, y: 142 },
        { sheet: 'kardus', frame: S.flags.kardus ? 2 : S.kardusFolded ? 1 : 0, x: 380, y: 162 },
      ];
    },
  };
}
function tudungSheet() {
  const s = new Sheet(32, 16, 2), PINK = [0x8a3a5a, 0xa84a6e, 0xc05e82, 0xd47a98];
  const dome = (px, ox, lift) => {
    px.ellipse(ox + 16, 15 - lift, 12, 10, (x, y, nx, ny) => (ny > 0.05 ? undefined : step(PINK, 2 + (nx + ny < -0.7 ? 1 : nx > 0.5 ? -1 : 0) + ((x + y) % 3 === 0 ? -1 : 0))));
    px.set(ox + 16, 4 - lift, PINK[3]); px.set(ox + 16, 3 - lift, PINK[1]);
  };
  s.paint(0, (px, em, ox) => { for (let i = 4; i < 28; i++) px.set(ox + i, 15, 0xc8c4b8); dome(px, ox, 0); });
  s.paint(1, (px, em, ox) => {
    for (let i = 5; i < 27; i++) { px.set(ox + i, 15, 0xd8d4c8); px.set(ox + i, 14, i < 9 || i > 23 ? 0xd8d4c8 : -1); }
    px.ellipse(ox + 13, 13, 5, 2, 0xe8e4d8);                                                  // rice
    px.ellipse(ox + 20, 13, 3.5, 1.6, (x, y, nx) => (Math.abs(nx) > 0.7 ? 0xa86a2a : 0xd8a840));   // the omelette, its edge gone hard
    px.set(ox + 24, 13, 0xa02020); px.set(ox + 25, 13, 0x801818);
    dome(px, ox, 7);
  });
  return s.flush();
}
function kardusSheet() {
  const s = new Sheet(26, 16, 3);
  const body = (px, ox) => { for (let y = 4; y < 16; y++) for (let x = 1; x < 25; x++) px.set(ox + x, y, step(CARD, x === 1 ? 3 : x === 24 ? 1 : y === 4 ? 3 : 2 + (hash(x, y, 3) < 0.08 ? -1 : 0))); stamp(px, 'AIR', ox + 6, 8, 0x3a5a8a); };
  s.paint(0, (px, em, ox) => { body(px, ox); for (let x = 2; x < 24; x++) { px.set(ox + x, 3, 0x2a4a3a); px.set(ox + x, 2, x % 4 ? 0x3a5e4a : 0x2a4a3a); } px.set(ox + 1, 1, CARD[3]); px.set(ox + 1, 2, CARD[3]); px.set(ox + 24, 1, CARD[2]); px.set(ox + 24, 2, CARD[2]); });
  s.paint(1, (px, em, ox) => { body(px, ox); for (let x = 1; x < 25; x++) px.set(ox + x, 4, CARD[4]); px.set(ox + 13, 4, CARD[1]); });
  s.paint(2, (px, em, ox) => {
    body(px, ox); for (let x = 1; x < 25; x++) px.set(ox + x, 4, CARD[4]); px.set(ox + 13, 4, CARD[1]);
    const ROPE = 0xd84a8a;
    for (let y = 3; y < 16; y++) px.set(ox + 12, y, ROPE);
    for (let x = 1; x < 25; x++) px.set(ox + x, 9, ROPE);
    px.set(ox + 11, 2, ROPE); px.set(ox + 13, 2, ROPE); px.set(ox + 10, 1, ROPE); px.set(ox + 14, 1, ROPE); px.set(ox + 12, 3, 0xa02a60);   // the knot, neat
  });
  return s.flush();
}

// ======================================================================================================================
// 3. The bedroom
// ======================================================================================================================
export const KAMAR = { door: 20, window: 123, bed: [176, 292], desk: [306, 346], fan: 360, sitX: 232, phoneFloor: 214, glass: 252, pack: 246 };
function kamar() {
  const w = VIEW_W, CEIL = 96, px = new Pix(w, VIEW_H), em = new Pix(w, VIEW_H);
  const WALL = [0x3c3e52, 0x4c4e62, 0x5e6076, 0x70728a, 0x84869c];
  roofSection(px, 0, w, 74, 86, CEIL);
  cutWall(px, 0, 6, 72, FLOOR_Y); cutWall(px, w - 6, w, 84, FLOOR_Y);
  houseWall(px, 6, w - 6, CEIL, FLOOR_Y, WALL, 47);
  // the doorway to the house: the bulb's light lies in it
  for (let y = 118; y < FLOOR_Y; y++) for (let x = 8; x < 32; x++) {
    const fr = x < 10 || x > 29 || y < 120;
    px.set(x, y, fr ? WOOD[x < 10 ? 4 : 1] : 0x3a3024); if (!fr) em.set(x, y, 0x1a1208);
  }
  // the window: frame, the night, a thin flowered curtain drawn half across
  const W0 = 104, W1 = 142, WY = 112;
  for (let y = WY - 3; y < WY + 31; y++) for (let x = W0 - 3; x < W1 + 3; x++) px.set(x, y, WOOD[y === WY - 3 ? 5 : 2]);
  for (let y = WY; y < WY + 28; y++) for (let x = W0; x < W1; x++) {
    if (x === (W0 + W1) / 2 || y === WY + 13) { px.set(x, y, WOOD[3]); continue; }
    const star = hash(x, y, 77) < 0.012, far = y > WY + 20 && hash(x >> 2, 0, 5) < 0.5;
    const c = star ? 0x8a9ab8 : far ? 0x101420 : mix(0x101a30, 0x1c2a48, (y - WY) / 28);
    px.set(x, y, c); em.set(x, y, star ? 0x4a5a78 : mix(0x060a16, 0x0c1424, (y - WY) / 28));
  }
  for (let y = WY - 2; y < WY + 32; y++) for (let x = W1 - 14 + Math.round(Math.sin(y * 0.4)); x < W1 + 4; x++) px.set(x, y, (x + y) % 7 === 0 ? 0x8a5a6a : (x % 3 ? 0x5a5a7a : 0x4e4e6e));
  // a drawing pinned to the wall from long ago: a city on a turtle
  for (let y = 104; y < 124; y++) for (let x = 160; x < 182; x++) px.set(x, y, step(PAPER, 1 + (hash(x, y, 4) < 0.1 ? -1 : 0)));
  px.set(170, 105, 0xa02a2a);
  px.ellipse(171, 119, 8, 3, (x, y, nx, ny) => (ny < -0.3 || Math.abs(nx) > 0.85 ? 0x4a4a52 : undefined));
  for (const [hx, hh] of [[166, 6], [169, 9], [172, 5], [175, 7]]) for (let j = 0; j < hh; j++) px.set(hx, 117 - j, 0x4a4a52);
  px.set(162, 120, 0x4a4a52); px.set(180, 119, 0x4a4a52); px.set(181, 118, 0x4a4a52);
  // the bed against the wall: a low wooden dipan, a thin mattress, the box under it
  const [b0, b1] = KAMAR.bed;
  for (let y = 156; y < 166; y++) for (let x = b0; x < b1; x++) px.set(x, y, y === 156 ? 0x9aa8c0 : step([0x4a5a7a, 0x5a6a8a, 0x6a7a9a, 0x7a8aaa], 2 + ((x >> 3) + (y >> 2)) % 2 - (y > 163 ? 1 : 0)));
  for (let y = 150; y < 158; y++) for (let x = b1 - 20; x < b1 - 4; x++) px.set(x, y, step([0x9a9890, 0xb4b2a8, 0xc8c6bc], y === 150 ? 2 : 1));   // the pillow
  for (let y = 154; y < 160; y++) for (let x = b0 + 8; x < b0 + 44; x++) if (y > 154 + Math.round(Math.sin(x * 0.35) * 1.5)) px.set(x, y, step([0x5a3a4a, 0x6e4a5c, 0x825a6e], 1 + ((x + y) % 5 === 0 ? 1 : 0)));   // a blanket
  for (let y = 166; y < 170; y++) for (let x = b0; x < b1; x++) px.set(x, y, step(WOOD, y === 166 ? 4 : 2));
  for (let y = 170; y < FLOOR_Y; y++) { for (const lx of [b0, b0 + 1, b1 - 2, b1 - 1]) px.set(lx, y, WOOD[lx < b0 + 2 ? 3 : 1]); for (let x = b0 + 2; x < b1 - 2; x++) px.set(x, y, 0x0e0e14); }
  for (let y = 170; y < FLOOR_Y; y++) for (let x = 196; x < 224; x++) px.set(x, y, step(CARD, y === 170 ? 2 : 1 + (hash(x, y, 2) < 0.1 ? -1 : 0)));   // the box, in the dark under the bed
  // the small desk: bills in a pile, the pen set in its plastic
  const [d0, d1] = KAMAR.desk;
  for (let y = 150; y < 153; y++) for (let x = d0; x < d1; x++) px.set(x, y, step(WOOD, y === 150 ? 5 : 3));
  for (let y = 153; y < FLOOR_Y; y++) for (const lx of [d0 + 1, d1 - 2]) { px.set(lx, y, WOOD[2]); px.set(lx + 1, y, WOOD[1]); }
  for (let k = 0; k < 5; k++) for (let x = d0 + 3; x < d0 + 17; x++) px.set(x + (k % 2), 149 - k, step(PAPER, k % 2 ? 2 : 3));
  for (let x = d0 + 18; x < d0 + 32; x++) for (let y = 145; y < 150; y++) px.set(x, y, y === 145 ? 0xd8e0e8 : (x - d0) % 3 === 0 ? 0xc04040 : (x - d0) % 3 === 1 ? 0x2a4a8a : 0x2a2a30);
  for (let x = d0 + 18; x < d0 + 32; x += 4) { px.set(x, 146, 0xe8f0f8); em.set(x, 146, 0x101418); }   // the plastic's sheen
  // the standing fan (its blades are a sheet: they turn until the power goes)
  const fx = KAMAR.fan;
  for (let y = 150; y < FLOOR_Y - 2; y++) { px.set(fx, y, IRON[4]); px.set(fx + 1, y, IRON[2]); }
  for (let x = fx - 6; x < fx + 8; x++) { px.set(x, FLOOR_Y - 2, IRON[3]); px.set(x, FLOOR_Y - 1, IRON[1]); }
  px.ellipse(fx + 0.5, 142, 9, 9, (x, y, nx, ny) => (Math.abs(Math.hypot(nx, ny) - 0.95) < 0.12 || (Math.abs(nx) < 0.08 || Math.abs(ny) < 0.08) && Math.hypot(nx, ny) > 0.4 ? IRON[3] : undefined));
  const floor = new Pix(w, 38); tileFloor(floor, w, [0x2a2c34, 0x363842, 0x444650, 0x52545e, 0x60626c], 18, 23);
  return {
    id: 'kamar', w, ceil: CEIL, enter: 40, exitL: 6,
    look: { sky: ['#03050c', '#0a1022', '#161c30'], stars: 0.6, ambient: [0.2, 0.21, 0.3], key: [0.9, 0.78, 0.6], keyAmt: 0.55 },
    layers: [
      { name: 'far', ...farRoofs(560, 29, 60), parallax: 0.5, y: 0, depth: 0.72, flag: FLAG.world },
      { name: 'back', albedo: px.flush(), emissive: em.flush(), parallax: 1, y: 0, depth: 0.22, flag: FLAG.world },
      { name: 'floor', albedo: floor.flush(), parallax: 1, y: FLOOR_Y, depth: 0.2, flag: FLAG.ground },
    ],
    lights(t, S) {
      const p = S.power === false ? 0 : 1, L = [];
      L.push({ x: 123, y: 128, z: 24, color: [0.3, 0.38, 0.6].map((c) => c * (p ? 1 : 0.35)), radius: 130, channel: 2 });
      if (p && S.doorLight !== false) L.push({ x: 20, y: 150, z: 10, color: [0.55, 0.4, 0.26], radius: 80, channel: 2 });
      if (S.phone === 'lit') L.push({ x: S.phoneX + 4, y: S.phoneY, z: 6, color: [0.45, 0.62, 0.95], radius: 64, channel: 2 });
      if (S.phone === 'down') L.push({ x: S.phoneX + 4, y: S.phoneY + 1, z: 1, color: [0.16, 0.22, 0.36], radius: 22, channel: 2 });
      if (S.torch > 0) L.push({ x: 22, y: 150, z: 20, color: [0.9, 0.94, 1.0].map((c) => c * S.torch), radius: 70 + 120 * S.torch, channel: 2 });
      return L;
    },
    props: [
      { id: 'buku', x: 210, label: 'Kardus di bawah kasur', req: true },
      { id: 'pena', x: 330, label: 'Meja', req: true },
      { id: 'gambar', x: 171, label: 'Gambar lama' },
      { id: 'jendela', x: 123, label: 'Jendela' },
    ],
    npcs: [],
    sheets: { fan: fanSheet(), phone: phoneSheet(), glass: glassSheet(), pack: packSheet(), water: waterSheet(), torch: torchSheet() },
    dyn(S, t) {
      const D = [];
      D.push({ sheet: 'fan', frame: S.power === false ? (S.fanStop ?? 0) : Math.floor(t * 20) % 3, x: fx - 8, y: 133, front: false });
      if (S.phoneShow) D.push({ sheet: 'phone', frame: S.phone === 'lit' ? 1 : S.phone === 'down' ? 2 : 0, x: S.phoneX, y: S.phoneY - 1 });
      if (S.water > 0) D.push({ sheet: 'water', frame: Math.min(7, S.water - 1), x: KAMAR.glass - 52, y: 186 });
      if (S.glass) D.push({ sheet: 'glass', frame: S.glass === 'tipped' ? 2 : S.ripple ? 1 : 0, x: KAMAR.glass - 3, y: S.glass === 'tipped' ? 184 : 181, front: true });
      if (S.pack) D.push({ sheet: 'pack', frame: 0, x: KAMAR.pack, y: 186, front: true });
      if (S.torch > 0) D.push({ sheet: 'torch', frame: Math.min(4, Math.floor(S.torch * 5)), x: 10, y: 120 });
      return D;
    },
  };
}
function fanSheet() {
  const s = new Sheet(18, 18, 3);
  for (let f = 0; f < 3; f++) s.paint(f, (px, em, ox) => {
    for (let b = 0; b < 3; b++) {
      const a = (b / 3 + f / 9) * Math.PI * 2;
      for (let r = 2; r < 8; r++) for (let wdt = -1; wdt <= 1; wdt++) {
        const x = Math.round(9 + Math.cos(a) * r - Math.sin(a) * wdt * (r / 6)), y = Math.round(9 + Math.sin(a) * r + Math.cos(a) * wdt * (r / 6));
        px.set(ox + x, y, wdt === -1 ? 0x8a9ab0 : 0x6a7a90);
      }
    }
    px.ellipse(ox + 9, 9, 1.6, 1.6, IRON[4]);
  });
  return s.flush();
}
function phoneSheet() {
  const s = new Sheet(10, 4, 3);
  s.paint(0, (px, em, ox) => { for (let x = 0; x < 9; x++) { px.set(ox + x, 2, 0x18181e); px.set(ox + x, 3, 0x0e0e12); } });
  s.paint(1, (px, em, ox) => { for (let x = 0; x < 9; x++) { px.set(ox + x, 2, x === 0 || x === 8 ? 0x18181e : 0x9ac0f0); em.set(ox + x, 2, x === 0 || x === 8 ? 0 : 0x6a9ae0); px.set(ox + x, 3, 0x0e0e12); } });
  s.paint(2, (px, em, ox) => { for (let x = 0; x < 9; x++) { px.set(ox + x, 2, 0x22222a); px.set(ox + x, 3, x % 8 === 0 ? 0x3a4a68 : 0x0e0e12); if (x % 8 === 0) em.set(ox + x, 3, 0x2a3a5a); } });
  return s.flush();
}
function glassSheet() {
  const s = new Sheet(8, 8, 3), G = 0x8a9aa8;
  const up = (px, em, ox, rip) => {
    for (let y = 1; y < 8; y++) { px.set(ox + 1, y, G); px.set(ox + 6, y, mix(G, 0, 0.3)); }
    for (let x = 1; x < 7; x++) px.set(ox + x, 7, mix(G, 0, 0.2));
    for (let y = 3; y < 7; y++) for (let x = 2; x < 6; x++) px.set(ox + x, y, y === 3 ? (rip && x % 2 ? 0xa8b8c8 : 0x7a8ea4) : 0x5a6e88);
  };
  s.paint(0, (px, em, ox) => up(px, em, ox, false)).paint(1, (px, em, ox) => up(px, em, ox, true));
  s.paint(2, (px, em, ox) => { for (let x = 0; x < 8; x++) { px.set(ox + x, 3, G); px.set(ox + x, 6, mix(G, 0, 0.3)); } px.set(ox, 4, G); px.set(ox, 5, G); for (let x = 1; x < 7; x++) { px.set(ox + x, 4, 0x4a5a70); px.set(ox + x, 5, 0x3a4a5e); } });
  return s.flush();
}
/** a small packet with no label, no colour, no count: a shape on the floor (C43) */
function packSheet() {
  const s = new Sheet(5, 3, 1);
  s.paint(0, (px, em, ox) => { for (let x = 0; x < 5; x++) for (let y = 0; y < 3; y++) px.set(ox + x, y, y === 0 ? 0x3a3a42 : 0x26262c); });
  return s.flush();
}
/** water creeping over the floor toward the box under the bed, in eight held steps */
function waterSheet() {
  const s = new Sheet(60, 4, 8);
  for (let f = 0; f < 8; f++) s.paint(f, (px, em, ox) => {
    const len = 6 + f * 7;
    for (let i = 0; i < len; i++) {
      const x = 58 - i, th = i < len - 3 ? 2 : 1;
      for (let j = 0; j < th; j++) px.set(ox + x, 1 + j + (hash(x, f, 3) < 0.3 ? 1 : 0), j === 0 ? 0x3a4a62 : 0x2a3448);
      if (i % 9 === 4) px.set(ox + x, 1, 0x6a7a96);
    }
  });
  return s.flush();
}
/** the line of light from the corridor as the door opens: a torch, the power being out */
function torchSheet() {
  const s = new Sheet(24, 60, 5);
  for (let f = 0; f < 5; f++) s.paint(f, (px, em, ox) => {
    const wdt = 1 + f * 4;
    for (let y = 0; y < 58; y++) for (let x = 0; x < wdt; x++) { const c = mix(0xb8c4d8, 0xe8f0ff, 1 - x / Math.max(1, wdt)); px.set(ox + 22 - x, y, c); em.set(ox + 22 - x, y, mix(0x5a6a88, 0xc8d8f0, 1 - x / Math.max(1, wdt))); }
  });
  return s.flush();
}

// ======================================================================================================================
// The bedroom ceiling, seen from the floor in the dark: it comes apart in squares that fall
// ======================================================================================================================
export function ceilingView() {
  const px = new Pix(VIEW_W, VIEW_H), C = [0x0c0d12, 0x121319, 0x181a22, 0x1e2029];
  for (let y = 0; y < VIEW_H; y++) for (let x = 0; x < VIEW_W; x++) {
    const seam = x % 96 === 40 || y % 72 === 30, stain = hash(x >> 3, y >> 3, 81) > 0.9 && hash(x >> 1, y >> 1, 82) < 0.6;
    const k = seam ? 0 : 2 + (hash(x >> 1, y >> 1, 80) < 0.1 ? -1 : 0) + (stain ? -1 : 0) + (x > 250 && y < 90 && (x - 250) * 0.5 + y < 90 ? 1 : 0);
    px.set(x, y, step(C, k));
  }
  px.ellipse(192, 108, 7, 7, (x, y, nx, ny) => (Math.hypot(nx, ny) > 0.7 ? 0x24262e : 0x1a1b22));   // the lamp's fitting, dark
  for (let y = 100; y < 116; y++) px.set(192, y, 0x2a2c34);
  return px;
}
/** the blocks of the ceiling, each with the tick it lets go */
export function ceilingBlocks(size = 4, seed = 5) {
  const B = [];
  for (let by = 0; by < VIEW_H / size; by++) for (let bx = 0; bx < VIEW_W / size; bx++) {
    const cx = bx * size - VIEW_W / 2, cy = by * size - VIEW_H / 2, r = Math.hypot(cx, cy * 1.6) / 260;
    // flakes, not snow: neighbours let go together (a patch of 3 × 3 blocks shares most of its time), from the middle out
    const patch = hash(Math.floor(bx / 3), Math.floor(by / 3), seed + 1);
    B.push({ x: bx * size, y: by * size, at: Math.floor(((1 - Math.min(1, r)) * 0.5 + patch * 0.42 + hash(bx, by, seed) * 0.08) * 420) });
  }
  return B;
}

export function buildRooms() { return [minimarket(), street(), home(), kamar()]; }

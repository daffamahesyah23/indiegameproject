// The prologue's places: the minimarket on its last evening, the walk home, the rented row house (rumah petak) and the
// bedroom, plus the bedroom ceiling seen from the floor. Every big surface is painted with pixelcore (pc.js: a shape, a
// form, a material in one family of ramps), kept plain: few marks, flat calm walls, patterns only where the thing has
// them (tiles, boards, corrugation). Each room is a set of layers (albedo, emissive, parallax, depth, material flag)
// for the playground's renderer, its lamps, the props that can be looked at, and sheets for the props that change.
// Interiors are cut open like a doll's house: the roof in section, the night sky above it.

import { Pix, mix, hash, step, stamp, Sheet } from './paint.js';
import { PixelBuf } from '../../playground/src/vendor/pixelcore/gfx/pixelbuf.js';
import { starField } from '../../playground/src/vendor/pixelcore/paint/air.js';
import { Layer, RAMP, ramp, mute, unifyPix, patternOf, shapeRect, shapePoly, shapeEllipse, shapeEdge, formFlat, formRound } from './pc.js';
import { rng } from '../../playground/src/core/pixel.js';
import { paintBroadleaf, LEAF } from '../../playground/src/world/pcpaint.js';
import { paintClouds, paintMountains, paintFarForest, paintMidTrees, paintGround, paintFrontGrass, paintForeground } from '../../playground/src/world/environment.js';

export const VIEW_W = 384, VIEW_H = 216, FOOT = 190, FLOOR_Y = 178;
export const FLAG = { sky: 0, world: 1, ground: 2, foliage: 3, character: 4 };

const CUT = [0x0e0c10, 0x16141a, 0x1e1b22];                                         // a wall cut in section
const NIGHT = 0x0c0f18;                                                              // an opening onto the dark
const IRON = [0x16171c, 0x22242a, 0x30323a, 0x41444c, 0x555860, 0x6c6f78];
const CARD = [0x4a3824, 0x5e4830, 0x745a3c, 0x8a6c48, 0x9c7c54];                   // cardboard

/** held flicker in 1/12 s steps: 1 lit, values below for a dip; `seed` keeps two lamps apart */
export function flicker(t, seed, rate = 0.12) {
  const k = Math.floor(t * 12), h = hash(k, 3, seed);
  if (h < rate) return h < rate * 0.5 ? 0.08 : 0.45;
  return 0.92 + hash(k >> 2, 5, seed) * 0.08;
}


// ---- shared pieces ---------------------------------------------------------------------------------------------------
/** a wall cut in section: near black, plain */
function cutWall(px, x0, x1, y0, y1) {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) px.set(x, y, CUT[(x === x0 || x === x1 - 1) ? 1 : 0]);
}
const ATTIC = ramp(0x1e1c24, 4, 0.2), FAR = ramp(0x262b3c, 5, 0.22);
/** the roof in section over a cut-open house: a zinc sheet from (x0, yL) to (x1, yR), the dark attic, the ceiling boards */
function roofSection(L, x0, x1, yL, yR, ceil) {
  L.surf(shapePoly([[x0, yL + 2], [x1, yR + 2], [x1, ceil], [x0, ceil]]), formFlat(), { ramp: ATTIC, body: 1, vary: 0 });
  for (let x = x0 + 20; x < x1; x += 52) { const yr = Math.round(yL + (yR - yL) * (x - x0) / (x1 - x0)); L.block(x, yr + 2, 3, ceil - yr - 2, RAMP.woodDark, { body: 2, vary: 0 }); }
  L.poly([[x0, yL - 2], [x1, yR - 2], [x1, yR + 2], [x0, yL + 2]], RAMP.zinc, { body: 3, vary: 0 });
  L.surf(shapeRect(x0, ceil - 3, x1 - x0, 3), formFlat({ origin: [x0, ceil - 3] }), { ramp: RAMP.wood, body: 3, vary: 0.1, pattern: patternOf('boards', { cell: [32, 3] }) });
}
/** a plain wall: one calm tone, a soft band of damp at the foot, the shadow under the ceiling, a skirting */
function houseWall(L, x0, x1, y0, y1, R, seed) {
  L.flat(x0, y0, x1 - x0, y1 - y0, R, { body: 3, vary: 0.08, seed });
  L.surf(shapeEdge(shapeRect(x0, y1 - 20, x1 - x0, 16), { kind: 'wobble', amp: 3, cell: 14, sides: 'top', seed }), formFlat(), { ramp: R, body: 2, vary: 0 });
  L.flat(x0, y0, x1 - x0, 2, R, { body: 1, vary: 0 });
  L.block(x0, y1 - 4, x1 - x0, 4, R, { body: 1, vary: 0 });
}
/** a floor of tiles seen from a little above, the rows closing toward the back */
function tileFloor(w, R, cell, seed) {
  const L = new Layer(w, 38), px = new Pix(w, 38);
  L.ground(0, 0, w, 38, R, { body: 3, vary: 0.12, seed, pattern: patternOf('tiles', { cell: [cell, cell], stagger: 0, seed }) });
  L.flat(0, 0, w, 1, R, { body: 1, vary: 0 });
  return L.bake(px);
}
/** a door frame with the dark (or a lit room) in it; the opening is painted by hand after the bake */
function openingFrame(L, x, w, top) { L.block(x, top, w, FLOOR_Y - top, RAMP.wood, { body: 4, vary: 0 }); }
function openingFill(px, em, x, w, top, col, glow) {
  for (let y = top + 2; y < FLOOR_Y; y++) for (let i = x + 2; i < x + w - 2; i++) { px.set(i, y, col); if (glow) em.set(i, y, glow); }
}
/** a shut door, kept simple: the frame and one plain leaf, no panels, no grain; the knob is painted after the bake
 * (`knob`), on the side the door opens from */
function shutDoor(L, x, w, top, R) {
  L.block(x, top, w, FLOOR_Y - top, RAMP.wood, { body: 4, vary: 0 });
  L.flat(x + 2, top + 2, w - 4, FLOOR_Y - top - 2, R, { body: 3, vary: 0 });
}
/** a door knob: a round brass head with its lit top and the dark under it, at the height of a hand */
function knob(px, x, y) {
  px.set(x, y, 0xe8c878); px.set(x + 1, y, 0xc89a48);
  px.set(x, y + 1, 0xb08038); px.set(x + 1, y + 1, 0x7a5424);
  px.set(x - 1, y + 1, 0x5a3e1e);
}
/** far rooftops for the sky above a cut-open house or the street: plain dark blocks and gables, a few lit windows */
function farRoofs(w, seed, top = 96) {
  const L = new Layer(w, VIEW_H), px = new Pix(w, VIEW_H), em = new Pix(w, VIEW_H), wins = [];
  let x = -10;
  while (x < w) {
    const bw = 34 + Math.floor(hash(x, 1, seed) * 46), bh = top + Math.floor(hash(x, 2, seed) * 40), gable = hash(x, 3, seed) < 0.55;
    const g = gable ? Math.round(bw * 0.22) : 0;
    L.poly([[x, bh], [x + bw / 2, bh - g], [x + bw, bh], [x + bw, VIEW_H], [x, VIEW_H]], FAR, { body: 1, vary: 0.05, seed: x });
    for (let k = 0; k < 2; k++) {
      const wx = x + 6 + Math.floor(hash(x, 10 + k, seed) * (bw - 12)), wy = bh + 10 + Math.floor(hash(x, 20 + k, seed) * 26);
      if (wy < VIEW_H - 10 && hash(x, 30 + k, seed) < 0.3) wins.push([wx, wy]);
    }
    x += bw;
  }
  L.bake(px);
  for (const [wx, wy] of wins) for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { px.set(wx + i, wy + j, 0xa08458); em.set(wx + i, wy + j, j === 0 ? 0x4a3418 : 0x7a5224); }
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
  const L = new Layer(w, VIEW_H), M = new Layer(w, VIEW_H);
  // above: the slab in section; the wall, paint above and mint tiles below; the ceiling strip
  L.block(0, 61, w, CEIL - 61, RAMP.stone, { body: 2, vary: 0 });
  L.flat(6, CEIL, w - 12, 150 - CEIL, RAMP.plaster, { body: 2, vary: 0.06 });
  L.surf(shapeRect(6, 150, w - 12, FLOOR_Y - 150), formFlat({ origin: [6, 150] }), { ramp: RAMP.mint, body: 3, vary: 0.1, pattern: patternOf('tiles', { cell: [9, 9], stagger: 0 }) });
  L.block(6, 148, w - 12, 2, RAMP.mint, { body: 4, vary: 0 });
  L.flat(6, CEIL, w - 12, 3, RAMP.plaster, { body: 4, vary: 0 });
  // three tube lights in their fittings
  const tubes = [130, 290, 450];
  for (const tx of tubes) L.block(tx - 21, CEIL + 3, 42, 4, RAMP.iron, { body: 3, vary: 0 });
  // behind the counter: a rack of small packs; a poster
  L.block(22, 98, 94, 38, RAMP.iron, { body: 2, vary: 0 });
  L.block(128, 96, 24, 30, RAMP.red, { body: 3, vary: 0 });
  // three gondola shelves (the middle one's goods are a sheet of their own: messy, then tidied)
  const shelf = (x0) => {
    L.block(x0, 112, 84, FLOOR_Y - 112, RAMP.iron, { body: 2, vary: 0 });
    for (const sy of [124, 138, 152, 166]) L.block(x0, sy, 84, 2, RAMP.steel, { body: 4, vary: 0 });
    L.block(x0, FLOOR_Y - 3, 84, 3, RAMP.iron, { body: 1, vary: 0 });
  };
  shelf(150); shelf(250); shelf(350);
  // the drinks fridge and the glass door, their frames
  L.block(448, 96, 54, FLOOR_Y - 96, RAMP.steel, { body: 3, vary: 0 });
  L.block(512, 104, 40, FLOOR_Y - 104, RAMP.iron, { body: 3, vary: 0 });
  L.block(516, 118, 28, 18, RAMP.paper, { body: 2, vary: 0 });
  L.bake(px);
  cutWall(px, 0, 6, CEIL, FLOOR_Y); cutWall(px, w - 6, w, CEIL, FLOOR_Y);
  for (const tx of tubes) for (let x = tx - 18; x <= tx + 18; x++) { px.set(x, CEIL + 5, 0xe8eef0); em.set(x, CEIL + 5, 0xd8f0ff); }
  // the packs on the rack: a few colours, in rows
  const PACK = [0xa83a32, 0xd0b040, 0x3e7a44, 0x2e4a8a];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 15; c++) {
    const x = 25 + c * 6, y = 101 + r * 9, col = PACK[(Math.floor(c / 3) + r) % PACK.length];
    for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) px.set(x + i, y + j, i === 4 || j === 6 ? mix(col, 0x000000, 0.4) : j === 0 ? mix(col, 0xffffff, 0.15) : col);
  }
  for (let i = 0; i < 5; i++) { px.set(140 + i - 2, 104, 0xe8c040); px.set(140, 102 + i, 0xe8c040); }
  for (let j = 0; j < 3; j++) for (let x = 132; x < 148; x++) px.set(x, 112 + j * 4, 0xe8dcc0);
  goods(px, 150, 7, false); goods(px, 350, 357, false);
  // the fridge's cold glow behind glass, the bottles in rows
  for (let y = 104; y < FLOOR_Y - 8; y++) for (let x = 451; x < 499; x++) {
    const sh = (y - 104) % 14 === 13, bottle = !sh && (y - 104) % 14 > 3 && ((x - 452) % 5) < 3;
    const col = bottle ? [0x3a7a9a, 0xa84030, 0x4a9a4a, 0xd0a040][((x - 452) / 5 | 0) % 4] : sh ? 0x8a9aa8 : 0x7aa0b4;
    px.set(x, y, col); em.set(x, y, bottle ? mix(col, 0x000000, 0.75) : sh ? 0x1a2630 : 0x1a2a3a);
  }
  for (let y = 97; y < 103; y++) for (let x = 452; x < 498; x++) { px.set(x, y, 0x2a4a8a); em.set(x, y, 0x101c38); }
  // the door's glass, the night outside; the paper
  for (let y = 106; y < FLOOR_Y; y++) for (let x = 514; x < 550; x++) {
    if (x === 531 || x === 532 || (y >= 118 && y < 136 && x >= 516 && x < 544)) continue;
    px.set(x, y, 0x161c2c); em.set(x, y, 0x060a12);                                  // plain glass, the night behind it
  }
  for (let y = 140; y < 150; y++) { px.set(528, y, 0xb8bcc4); px.set(535, y, 0xb8bcc4); }   // the two pull handles
  stamp(px, 'TUTUP', 520, 121, 0x7a1e1e);
  for (let j = 0; j < 3; j++) for (let x = 519; x < 541; x++) px.set(x, 128 + j * 2, 0x5a5650);
  px.set(543, 118, -1); px.set(542, 119, 0xa8a496);                                        // the corner that will not stay down
  unifyPix(px);
  // the counter, in front of the man behind it: laminate with a lit edge, the till, a jar of sweets
  const CT = 167;
  M.surf(shapeRect(20, CT + 3, 100, FLOOR_Y - CT - 3), formFlat({ origin: [20, CT] }), { ramp: RAMP.lam, body: 3, vary: 0.05, pattern: patternOf('panels', { cell: [33, 20] }) });
  M.block(18, CT, 104, 3, RAMP.lam, { body: 4, vary: 0 });
  // the counter's legs, at its corners down to the floor in front, and a rail between them near the floor
  const CF = 184;                                                                  // a little in front of Bang Feri's feet (182)
  for (const lx of [20, 117]) M.block(lx, CT + 3, 3, CF - CT - 3, RAMP.steel, { body: 3, vary: 0 });
  M.block(23, CF - 5, 94, 2, RAMP.steel, { body: 2, vary: 0 });
  M.block(26, CT - 12, 24, 12, RAMP.iron, { body: 3, vary: 0 });
  M.round(104, CT - 10, 12, 10, RAMP.paper, { body: 2 });
  M.bake(mid);
  for (let x = 30; x < 46; x++) for (let y = CT - 9; y < CT - 5; y++) { mid.set(x, y, 0x5a9a6a); midE.set(x, y, 0x2a6a3a); }
  for (let x = 106; x < 114; x++) mid.set(x, CT - 3, [0xc04040, 0xe0c040, 0x40a060][x % 3]);
  unifyPix(mid);
  return {
    id: 'minimarket', w, ceil: CEIL, enter: 160, exitR: w - 22,
    look: { sky: ['#05070d', '#0a1020', '#141c30'], stars: 0.3, ambient: [0.36, 0.37, 0.42], key: [1.0, 0.95, 0.86], keyAmt: 0.45 },
    layers: [
      { name: 'far', ...farRoofs(560, 3, 92), parallax: 0.5, y: 0, depth: 0.7, flag: FLAG.world },
      { name: 'back', albedo: px.flush(), emissive: em.flush(), parallax: 1, y: 0, depth: 0.22, flag: FLAG.world },
      { name: 'floor', albedo: tileFloor(w, RAMP.tile, 22, 3).flush(), parallax: 1, y: FLOOR_Y, depth: 0.2, flag: FLAG.ground },
      { name: 'mid', albedo: mid.flush(), emissive: midE.flush(), parallax: 1, y: 0, depth: 0.21, flag: FLAG.world, slot: 'mid' },
    ],
    lights(t) {
      const Ls = tubes.map((x, i) => ({ x, y: CEIL + 6, z: 46, color: [0.86, 0.96, 1.05].map((c) => c * (i === 2 ? flicker(t, 4, 0.16) : 1)), radius: 175, channel: 1 }));
      Ls.push({ x: 474, y: 138, z: 6, color: [0.25, 0.42, 0.62], radius: 64, channel: 2 });
      Ls.push({ x: 532, y: 150, z: 4, color: [0.08, 0.12, 0.22], radius: 50, channel: 2 });
      return Ls;
    },
    tubeEmis(t) { return flicker(t, 4, 0.16); },
    props: [
      { id: 'feri', x: 80, label: 'Bang Feri' },
      { id: 'rak', x: 292, label: 'Rapikan rak', req: true },
      { id: 'kertas', x: 530, label: 'Baca kertas' },
    ],
    npcs: [{ id: 'feri', who: 'Bang Feri', x: 80, foot: 182, facing: 1, placeholder: 'feri' }],
    sheets: { shelf: goodsSheet() },
    dyn(S) { return [{ sheet: 'shelf', frame: S.flags.rak ? 1 : 0, x: 250, y: 112 }]; },
    floor: 'tile',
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
/** the instant noodle shelf: packs coloured like the common ones in every warung (a white pack, a red brand band, the
 * bowl of noodles in the middle, a flavour stripe), one flavour to a row; messy or tidy as the shelf above */
function noodles(px, x0, seed, messy, oy = 0) {
  const WHITE = 0xf0ebe0, RED = 0xd0281c, BOWL = 0xc87a2c, NOODLE = 0xf0c050;
  const FLAVOUR = [0xd0281c, 0x2e8a3a, 0xe8b020, 0xe06a1a];                        // goreng, soto, kari, ayam bawang
  [124, 138, 152, 166].forEach((sy, r) => {
    const fl = FLAVOUR[r % FLAVOUR.length], ph = 9 + (r === 3 ? 2 : 0);
    for (let i = 0; i < 10; i++) {
      if (messy && hash(i, r, seed + 3) < 0.28) continue;                                  // gaps
      const x = x0 + 2 + i * 8 + (messy ? Math.round((hash(i, r, seed + 4) - 0.5) * 3) : 0);
      const turned = messy && hash(i, r, seed + 5) < 0.3, flat = messy && hash(i, r, seed + 6) < 0.12;
      const hh = flat ? 4 : ph, ww = flat ? 9 : 7;
      for (let j = 0; j < hh; j++) for (let k = 0; k < ww; k++) {
        const y = sy - hh + j - oy, edge = k === ww - 1 || j === hh - 1;
        let c = WHITE;
        if (turned) c = mix(WHITE, 0x9a9488, 0.35);                                    // the back: plain, the print turned away
        else if (flat) c = j === 1 ? RED : j === 2 ? fl : WHITE;
        else {
          const b = hh - 9;                                                              // a taller pack keeps its print at the top
          if (j === 1 + b || j === 2 + b) c = k > 0 && k < ww - 2 ? RED : WHITE;          // the brand band
          else if (j >= 3 + b && j <= 5 + b && k >= 1 && k <= 4) c = (j === 4 + b && (k === 2 || k === 3)) ? NOODLE : BOWL;   // the bowl
          else if (j === 6 + b) c = fl;                                                  // the flavour stripe
        }
        px.set(x + k, y, edge ? mix(c, 0x000000, 0.35) : j === 0 ? mix(c, 0xffffff, 0.2) : c);
      }
    }
  });
}
function goodsSheet() {
  const s = new Sheet(84, 66, 2);   // the sheet's top is the shelf's top, y 112
  s.paint(0, (px, em, ox) => noodles(px, ox, 21, true, 112)).paint(1, (px, em, ox) => noodles(px, ox, 21, false, 112));
  return s.flush();
}


// ======================================================================================================================
// 1. The walk home: a street at night, a row of shophouses and houses wall to wall, the gang at its far end
// ======================================================================================================================
const SIGNS = ['FOTOKOPI', 'SERVIS HP', 'BAKSO', 'LAUNDRY', 'JAHIT', 'BENGKEL'];
function street() {
  const w = 1280, px = new Pix(w, VIEW_H), em = new Pix(w, VIEW_H), L = new Layer(w, VIEW_H), ops = [];
  const lampA = 372, lampB = 846, gangX = w - 58, gangW = 46;
  const PL = [RAMP.plasterCool, RAMP.plasterWarm, RAMP.plaster, ramp(0x6a6458)];
  // a window: a pale frame 20 x 16 with a sill under it, two panes split by a mullion (painted after the bake)
  const window_ = (wx, wy, lit) => {
    L.block(wx, wy, 20, 16, RAMP.plaster, { body: 4, vary: 0 });
    L.block(wx - 2, wy + 16, 24, 2, RAMP.plaster, { body: 5, vary: 0 });
    ops.push(['win', wx + 2, wy + 2, 16, 12, lit]);
  };
  // a shophouse (ruko): two floors, a parapet, windows above, a sign band, a shutter pulled down
  const ruko = (x, bw, top, R, sign, sr) => {
    L.flat(x, top, bw, FLOOR_Y - top, R, { body: 3, vary: 0.05, seed: x });
    L.block(x - 1, top - 3, bw + 2, 4, R, { body: 4, vary: 0 });
    for (const wx of [x + 12, x + bw - 32]) window_(wx, top + 9, hash(wx, 1, 5) < 0.3);
    L.block(x + 4, 98, bw - 8, 14, sr, { body: 3, vary: 0 });
    if (sign) ops.push(['sign', sign, x + bw / 2, 102]);
    L.ribs(x + 6, 118, bw - 12, FLOOR_Y - 118, RAMP.zinc, { along: 'u', period: 3, profile: 'round', body: 2, vary: 0 });
    L.block(x + 6, 116, bw - 12, 3, RAMP.iron, { body: 2, vary: 0 });
  };
  // a house: one floor, the zinc eave, a window, a door, a low wall with an iron gate in front
  const house = (x, bw, top, R) => {
    L.flat(x, top, bw, FLOOR_Y - top, R, { body: 3, vary: 0.05, seed: x });
    L.ribs(x - 2, top - 6, bw + 4, 6, RAMP.zinc, { along: 'v', period: 3, profile: 'vee', body: 3, vary: 0 });
    window_(x + 12, top + 12, hash(x, 2, 5) < 0.35);
    L.flat(x + bw - 34, top + 10, 20, FLOOR_Y - top - 10, RAMP.wood, { body: 2, vary: 0 });
    ops.push(['knob', x + bw - 31, 140]);
    L.block(x, 154, bw, FLOOR_Y - 154, R, { body: 2, vary: 0 });
    L.block(x - 1, 152, bw + 2, 3, R, { body: 4, vary: 0 });
    ops.push(['gate', x + bw - 38, 155, 28]);
  };
  // the minimarket's own front, dark now, at the start
  ruko(0, 170, 74, RAMP.plasterCool, null, RAMP.blue);
  // the row: wall to wall from the minimarket to the gang
  let x = 170, n = 0;
  while (x < gangX) {
    let bw = 92 + Math.floor(hash(x, 1, 5) * 44);
    if (gangX - (x + bw) < 70) bw = gangX - x;                               // the last one closes the row at the gang
    const R = PL[n % PL.length], kind = n % 3 === 1 ? 'house' : 'ruko';
    if (kind === 'ruko') ruko(x, bw, 70 + Math.floor(hash(x, 2, 5) * 12), R, SIGNS[n % SIGNS.length], [RAMP.red, RAMP.green, RAMP.blue, RAMP.ochre][n % 4]);
    else house(x, bw, 104 + Math.floor(hash(x, 2, 5) * 10), R);
    L.block(x, 66, 2, FLOOR_Y - 66, R, { body: 1, vary: 0 });              // the shared wall between two
    x += bw; n++;
  }
  // the gang: the gap between the last house and the corner building, its arch, the dark of it
  L.flat(gangX + gangW, 64, w - gangX - gangW, FLOOR_Y - 64, RAMP.plasterWarm, { body: 3, vary: 0.05 });
  L.block(gangX + gangW, 64, 3, FLOOR_Y - 64, RAMP.plasterWarm, { body: 2, vary: 0 });
  L.block(gangX - 1, 100, 4, FLOOR_Y - 100, RAMP.iron, { body: 3, vary: 0 }); L.block(gangX + gangW - 3, 100, 4, FLOOR_Y - 100, RAMP.iron, { body: 3, vary: 0 });
  L.block(gangX + 6, 92, gangW - 12, 8, RAMP.sage, { body: 3, vary: 0 });
  L.bake(px);
  // the warung pecel lele, packing up in front of a shutter: poles, a banner, the tarp rolled, a cart, stools. Its own
  // layer, painted after the row and its signs, so the shophouse behind it never shows through the banner
  const wx0 = 520, Wr = new Layer(w, VIEW_H);
  for (const p of [wx0, wx0 + 110]) Wr.block(p, 104, 3, FLOOR_Y - 104, RAMP.wood, { body: 3, vary: 0 });
  Wr.round(wx0, 100, 114, 7, RAMP.blue, { of: 'cylinderX', ellipse: false, body: 3 });
  Wr.block(wx0 + 3, 107, 107, 29, RAMP.paper, { body: 3, vary: 0 });
  Wr.block(wx0 + 30, 146, 50, FLOOR_Y - 150, RAMP.wood, { body: 3, vary: 0 });
  for (const cx of [wx0 + 38, wx0 + 72]) Wr.round(cx - 4, FLOOR_Y - 8, 8, 8, RAMP.iron, { body: 2 });
  for (let k = 0; k < 3; k++) Wr.block(wx0 + 86, FLOOR_Y - 5 - k * 5, 12, 5, RAMP.red, { body: 3, vary: 0 });
  // what is painted by hand: windows, signs, gates, the gang's dark, the warung's words and bulb, poles, wires, lamps
  for (const o of ops) {
    if (o[0] === 'win') {
      const [, wx, wy, ww, wh, lit] = o;
      for (let j = 0; j < wh; j++) for (let i = 0; i < ww; i++) {
        const mull = i === (ww >> 1) - 1 || i === (ww >> 1), glint = !lit && j < 5 && (i + j) % 7 === 3 && !mull && i < ww - 2;
        px.set(wx + i, wy + j, mull ? 0x8a8478 : lit ? (j < 2 ? 0x9a7448 : 0xb89060) : glint ? 0x2c3448 : 0x161a26);
        if (lit && !mull) em.set(wx + i, wy + j, j < 2 ? 0x4a3018 : 0x7a5224);
      }
    }
    else if (o[0] === 'sign') stamp(px, o[1], Math.round(o[2] - o[1].length * 2), o[3], 0xe0d6c0);
    else if (o[0] === 'knob') knob(px, o[1], o[2]);
    else if (o[0] === 'gate') { const [, gx, gy, gw] = o; for (let y = gy; y < FLOOR_Y; y++) for (let i = 0; i < gw; i++) px.set(gx + i, y, i % 3 === 0 || y === gy || y === gy + 12 ? 0x41444c : 0x0e1016); }
  }
  for (let y = 102; y < FLOOR_Y; y++) for (let i = gangX + 3; i < gangX + gangW - 3; i++) px.set(i, y, y < 106 ? 0x101218 : NIGHT);
  stamp(px, 'GANG', gangX + 15, 94, 0xd8d0b0);
  Wr.bake(px);
  stamp(px, 'PECEL LELE', wx0 + 20, 116, 0xa02a22);
  stamp(px, 'AYAM  BAKAR', wx0 + 18, 126, 0x2a4a8a);
  for (let y = 150; y < 162; y++) for (let i = wx0 + 32; i < wx0 + 78; i++) px.set(i, y, (i - wx0 - 32) % 12 < 1 ? 0x4a3424 : 0x3a4048);
  for (let y = 108; y < 136; y++) px.set(wx0 + 96, y, 0x22242a);
  px.ellipse(wx0 + 96, 139, 2.5, 3, 0xf0d8a0); em.ellipse(wx0 + 96, 139, 2.5, 3, 0xffd890);
  const poles = [168, 660, 1100];
  for (const p of poles) {
    for (let y = 60; y < FLOOR_Y; y++) { px.set(p, y, 0x6a6a6e); px.set(p + 1, y, 0x56565a); px.set(p + 2, y, 0x424246); }
    for (let i = -8; i <= 10; i++) px.set(p + i, 66, 0x3a3a3e);
  }
  for (let k = 0; k < poles.length - 1; k++) for (let i = 0; i <= poles[k + 1] - poles[k]; i++) {
    const u = i / (poles[k + 1] - poles[k]), sag = Math.round(Math.sin(u * Math.PI) * 9);
    px.set(poles[k] + i, 67 + sag, 0x1e1e22); px.set(poles[k] + i, 71 + Math.round(sag * 1.2), 0x1e1e22);
  }
  const lamp = (lx, alive) => {
    for (let y = 92; y < FLOOR_Y; y++) { px.set(lx, y, 0x555860); px.set(lx + 1, y, 0x30323a); }
    for (let i = 0; i < 12; i++) px.set(lx + i, 92 - Math.round(i * 0.25), 0x41444c);
    for (let i = 8; i < 16; i++) { px.set(lx + i, 88, 0x30323a); px.set(lx + i, 89, alive ? 0xf0e0b0 : 0x3a3a40); if (alive) em.set(lx + i, 89, 0xfff0c8); }
  };
  lamp(lampA, true); lamp(lampB, false);
  unifyPix(px);
  // the pavement, the curb, the road
  const F = new Layer(w, 38), floor = new Pix(w, 38);
  F.ground(0, 0, w, 18, RAMP.stone, { body: 3, vary: 0.1, pattern: patternOf('tiles', { cell: [14, 8], stagger: 0.5 }), hor: 50 });
  F.block(0, 18, w, 3, RAMP.steel, { body: 3, vary: 0 });
  F.flat(0, 21, w, 17, RAMP.asphalt, { body: 2, vary: 0.08 });
  F.bake(floor);
  for (let i = 0; i < w; i++) if ((i % 32) < 14) floor.set(i, 31, 0x8a8a84);
  return {
    id: 'street', w, enter: 120, exitR: gangX + gangW / 2,
    look: { sky: ['#03050c', '#0a1022', '#20243a'], stars: 0.25, ambient: [0.2, 0.22, 0.32], key: [1.0, 0.82, 0.58], keyAmt: 0.5 },
    layers: [
      { name: 'far', ...farRoofs(1100, 11, 84), parallax: 0.5, y: 0, depth: 0.66, flag: FLAG.world },
      { name: 'back', albedo: px.flush(), emissive: em.flush(), parallax: 1, y: 0, depth: 0.22, flag: FLAG.world },
      { name: 'floor', albedo: floor.flush(), parallax: 1, y: FLOOR_Y, depth: 0.2, flag: FLAG.ground },
    ],
    lampA, lampB,
    lights(t) {
      const a = flicker(t, 9, 0.3);
      return [
        { x: lampA + 12, y: 92, z: 90, color: [1.2, 0.95, 0.62].map((c) => c * a), radius: 150, channel: 1 },
        { x: wx0 + 96, y: 140, z: 20, color: [1.0, 0.74, 0.42], radius: 110, channel: 0 },
        { x: gangX + gangW / 2, y: 120, z: 30, color: [0.2, 0.24, 0.36], radius: 70, channel: 2 },
      ];
    },
    lampEmis(t) { return flicker(t, 9, 0.3); },
    props: [],
    npcs: [],
    sheets: {},
    dyn() { return []; },
    floor: 'street',
  };
}

// ======================================================================================================================
// 2. Home: the rumah petak, Ibu asleep at the sewing machine
// ======================================================================================================================
const DOOR_TOP = FLOOR_Y - 52;                                                       // a door a head taller than a person
function home() {
  const w = 448, CEIL = 96, px = new Pix(w, VIEW_H), em = new Pix(w, VIEW_H), mid = new Pix(w, VIEW_H), midE = new Pix(w, VIEW_H);
  const L = new Layer(w, VIEW_H), M = new Layer(w, VIEW_H);
  roofSection(L, 0, w, 60, 76, CEIL);
  houseWall(L, 6, w - 6, CEIL, FLOOR_Y, RAMP.sage, 31);
  openingFrame(L, 6, 34, DOOR_TOP);                                                  // the front door, open on the dark
  L.block(140, 108, 18, 24, RAMP.paper, { body: 3, vary: 0 });                       // a calendar
  L.block(172, 110, 22, 16, RAMP.wood, { body: 3, vary: 0 }); L.block(174, 112, 18, 12, RAMP.stone, { body: 2, vary: 0 });   // a photo
  // the cupboard by the table: two drawers over two doors
  L.block(198, DOOR_TOP, 34, FLOOR_Y - DOOR_TOP, RAMP.wood, { body: 3, vary: 0 });
  for (const y of [DOOR_TOP + 4, DOOR_TOP + 14]) L.block(201, y, 28, 8, RAMP.wood, { body: 3, vary: 0, profile: 'groove' });
  L.block(201, DOOR_TOP + 25, 13, FLOOR_Y - DOOR_TOP - 28, RAMP.wood, { body: 2, vary: 0 }); L.block(216, DOOR_TOP + 25, 13, FLOOR_Y - DOOR_TOP - 28, RAMP.wood, { body: 2, vary: 0 });
  // the dining table with its cloth, two plastic chairs
  L.block(254, 158, 66, 3, RAMP.tileWarm, { body: 4, vary: 0 });
  for (const lx of [257, 316]) L.block(lx, 161, 2, FLOOR_Y - 161, RAMP.wood, { body: 2, vary: 0 });
  const chair = (cx, R) => { L.block(cx, 150, 11, 3, R, { body: 3, vary: 0 }); L.block(cx, 165, 11, 2, R, { body: 3, vary: 0 }); for (const lx of [cx, cx + 9]) L.block(lx, 153, 2, FLOOR_Y - 153, R, { body: 2, vary: 0 }); };
  chair(238, RAMP.red); chair(324, RAMP.green);
  shutDoor(L, 340, 34, DOOR_TOP, RAMP.teal);                                          // Bapak's door, shut
  shutDoor(L, 408, 34, DOOR_TOP, RAMP.wood);                                          // the bedroom door, shut (as it is seen from inside)
  L.bake(px);
  cutWall(px, 0, 6, 58, FLOOR_Y); cutWall(px, w - 6, w, 74, FLOOR_Y);
  openingFill(px, em, 6, 34, DOOR_TOP, NIGHT, 0x04060c);
  knob(px, 340 + 28, FLOOR_Y - 26); knob(px, 408 + 4, FLOOR_Y - 26);
  for (let x = 140; x < 158; x++) for (let y = 108; y < 113; y++) px.set(x, y, 0x9a2a26);
  for (let y = 116; y < 130; y += 3) for (let x = 142; x < 156; x += 3) px.set(x, y, 0x6a665c);
  for (const [hx, hy] of [[179, 115], [185, 116]]) { px.set(hx, hy, 0x6a5a50); px.set(hx, hy + 1, 0x4a3a36); }   // two faces, small
  px.set(214, DOOR_TOP + 8, 0xb09050); px.set(214, DOOR_TOP + 18, 0xb09050); px.set(212, DOOR_TOP + 38, 0xb09050); px.set(218, DOOR_TOP + 38, 0xb09050);
  px.set(368, 152, 0xb09050); px.set(368, 153, 0x7a6030);
  // two bulbs on their cords: over the sewing machine, over the table
  const bulbs = [124, 287];
  for (const bx of bulbs) {
    for (let y = CEIL; y < 112; y++) px.set(bx, y, 0x1a1a1e);
    for (let i = -2; i <= 2; i++) px.set(bx + i, 112, 0x41444c);
    const dim = bx === 287;                                                          // the one over the table: a weak old bulb
    px.ellipse(bx, 116, 2.5, 3, dim ? 0xc8b088 : 0xf0d8a0); em.ellipse(bx, 116, 2.5, 3, dim ? 0x7a5a30 : 0xffc070);
  }
  unifyPix(px);
  // the sewing table, in front of Ibu (her stool a seated person's height, the table's top at her folded arms): the
  // machine, the cloth under the needle, and a closed wooden front down to the floor, so nothing shows under it
  const TT = 162;
  M.block(44, TT, 68, 4, RAMP.wood, { body: 4, vary: 0 });
  M.block(46, TT + 4, 64, FLOOR_Y - TT - 4, RAMP.wood, { body: 3, vary: 0 });        // closed down to the floor: a cabinet
  for (const dx of [50, 80]) M.block(dx, TT + 6, 26, 6, RAMP.wood, { body: 3, vary: 0, profile: 'groove' });
  M.block(50, TT + 14, 56, FLOOR_Y - TT - 17, RAMP.wood, { body: 2, vary: 0, profile: 'groove' });
  M.poly([[74, TT - 14], [100, TT - 14], [100, TT], [95, TT], [95, TT - 9], [79, TT - 9], [79, TT], [74, TT]], RAMP.iron, { body: 2, vary: 0 });
  M.block(84, TT - 3, 20, 3, RAMP.steel, { body: 3, vary: 0 });
  M.bake(mid);
  for (let x = 80; x < 92; x++) mid.set(x, TT - 12, 0xb89a50);                                  // the gold decal
  for (let y = TT - 8; y < TT; y++) mid.set(95, y, 0x6c6f78);
  for (let y = TT; y < TT + 10; y++) for (let x = 99; x < 104; x++) mid.set(x, y, y === TT ? 0xbcc0c4 : 0xa4a8ae);   // the cloth hanging
  unifyPix(mid);
  return {
    id: 'home', w, ceil: CEIL, enter: 30, exitR: w - 23,
    look: { sky: ['#03050c', '#0a1022', '#1a2036'], stars: 0.5, ambient: [0.32, 0.31, 0.36], key: [1.0, 0.8, 0.52], keyAmt: 0.6 },
    layers: [
      { name: 'far', ...farRoofs(560, 17, 50), parallax: 0.5, y: 0, depth: 0.72, flag: FLAG.world },
      { name: 'back', albedo: px.flush(), emissive: em.flush(), parallax: 1, y: 0, depth: 0.22, flag: FLAG.world },
      { name: 'floor', albedo: tileFloor(w, RAMP.tileWarm, 18, 13).flush(), parallax: 1, y: FLOOR_Y, depth: 0.2, flag: FLAG.ground },
      { name: 'mid', albedo: mid.flush(), emissive: midE.flush(), parallax: 1, y: 0, depth: 0.21, flag: FLAG.world, slot: 'mid' },
    ],
    lights(t, S) {
      const Ls = [{ x: 124, y: 117, z: 30, color: [1.05, 0.78, 0.46], radius: 150, channel: 1 }];
      if (!S.houseNight) Ls.push({ x: 287, y: 117, z: 30, color: [0.5, 0.39, 0.24], radius: 120, channel: 1 });   // dim, at the user's word
      Ls.push({ x: 22, y: 150, z: 4, color: [0.08, 0.1, 0.18], radius: 40, channel: 2 });
      return Ls;
    },
    props: [
      { id: 'ibu', x: 62, label: 'Ibu' },
      { id: 'tudung', x: 287, label: 'Tudung saji', req: true, stand: 258, face: 1 },
      { id: 'bapak', x: 357, label: 'Pintu kamar Bapak' },
      { id: 'kardus', x: 393, label: 'Kardus', req: true, stand: 368, face: 1 },
    ],
    npcs: [{ id: 'ibu', who: 'Ibu', x: 58, foot: 182, facing: 1, placeholder: 'ibu', still: true }],
    sheets: { tudung: tudungSheet(), kardus: kardusSheet(), drawer: drawerSheet() },
    dyn(S) {
      return [
        ...(S.drawer ? [{ sheet: 'drawer', frame: S.drawer, x: 199, y: DOOR_TOP + 2 }] : []),
        { sheet: 'tudung', frame: S.tudungOpen ? 1 : 0, x: 272, y: 142 },
        { sheet: 'kardus', frame: S.flags.kardus ? 2 : S.kardusFolded ? 1 : 0, x: 380, y: 162 },
      ];
    },
    cupboard: 215,
    floor: 'tile',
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
/** the cupboard's top drawer coming out toward the room, in held steps: the front lower and a px wider each side as it
 * nears, the dark inside showing above it, the box's own sides. Frames 1 to 3 with a small plain packet in it (no label,
 * no colour, nothing to read, C43), 4 open and the packet gone. Frame 0 is the closed drawer, the room's own */
function drawerSheet() {
  const s = new Sheet(32, 16, 5), W = RAMP.wood, out = [0, 1, 2, 3, 3];
  for (let f = 1; f < 5; f++) s.paint(f, (px, em, ox) => {
    const k = out[f], e = k >= 2 ? 1 : 0, top = 2 + k, x0 = 2 - e, x1 = 30 + e;
    for (let y = 2; y < top; y++) for (let x = 2; x < 30; x++) px.set(ox + x, y, x === 2 || x === 29 ? W[4] : y === 2 ? 0x0c0a0c : 0x16120f);
    if (f < 4 && k >= 1) for (let x = 13; x < 17; x++) px.set(ox + x, top - 1, x === 13 ? 0x6a6a70 : 0x8c8c92);
    for (let y = top; y < top + 8; y++) for (let x = x0; x < x1; x++) {
      const edge = y === top ? W[5] : y === top + 7 ? W[2] : x === x0 ? W[4] : x === x1 - 1 ? W[2] : W[3];
      px.set(ox + x, y, edge);
    }
    for (let x = 12; x < 20; x++) { px.set(ox + x, top + 3, W[1]); px.set(ox + x, top + 4, W[5]); }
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
export const KAMAR = { door: 23, window: 123, bed: [188, 268], desk: [306, 346], fan: 360, sitX: 232, phoneFloor: 214, glass: 252, pack: 246 };
function kamar() {
  const w = VIEW_W, CEIL = 96, px = new Pix(w, VIEW_H), em = new Pix(w, VIEW_H), L = new Layer(w, VIEW_H);
  roofSection(L, 0, w, 74, 86, CEIL);
  houseWall(L, 6, w - 6, CEIL, FLOOR_Y, RAMP.slate, 47);
  shutDoor(L, 6, 34, DOOR_TOP, RAMP.wood);                                            // the door, shut; the house's light under it
  const W0 = 104, W1 = 142, WY = 112;
  L.block(W0 - 3, WY - 3, W1 - W0 + 6, 34, RAMP.wood, { body: 3, vary: 0 });         // the window's frame
  L.block(160, 120, 22, 20, RAMP.paper, { body: 2, vary: 0 });                       // a drawing pinned up long ago, low on the wall
  // the bed against the wall: a low wooden dipan, a thin mattress, a pillow, a blanket; the dark under it
  const [b0, b1] = KAMAR.bed;
  L.block(b0, 158, b1 - b0, 8, ramp(0x56627e), { body: 3, vary: 0 });
  L.round(b1 - 18, 152, 15, 8, RAMP.paper, { body: 3 });
  L.ribs(b0 + 6, 155, 28, 5, RAMP.cloth, { along: 'v', period: 4, profile: 'round', body: 3, vary: 0 });
  L.block(b0, 166, b1 - b0, 4, RAMP.wood, { body: 4, vary: 0 });
  for (const lx of [b0, b1 - 2]) L.block(lx, 170, 2, FLOOR_Y - 170, RAMP.wood, { body: 3, vary: 0 });
  // the small desk
  const [d0, d1] = KAMAR.desk;
  L.block(d0, 150, d1 - d0, 3, RAMP.wood, { body: 4, vary: 0 });
  for (const lx of [d0 + 1, d1 - 3]) L.block(lx, 153, 2, FLOOR_Y - 153, RAMP.wood, { body: 2, vary: 0 });
  L.bake(px);
  cutWall(px, 0, 6, 72, FLOOR_Y); cutWall(px, w - 6, w, 84, FLOOR_Y);
  knob(px, 6 + 28, FLOOR_Y - 26);
  for (let x = 9; x < 37; x++) { px.set(x, FLOOR_Y - 1, 0x6a5232); em.set(x, FLOOR_Y - 1, 0x2a1a08); }   // the gap under it
  for (let y = WY; y < WY + 28; y++) for (let x = W0; x < W1; x++) {
    if (x === (W0 + W1) / 2 || y === WY + 13) { px.set(x, y, 0x5c412c); continue; }
    const star = hash(x, y, 77) < 0.01, far = y > WY + 20 && hash(x >> 2, 0, 5) < 0.5;
    const c = star ? 0x8a9ab8 : far ? 0x101420 : mix(0x101a30, 0x1c2a48, (y - WY) / 28);
    px.set(x, y, c); em.set(x, y, star ? 0x4a5a78 : mix(0x060a16, 0x0c1424, (y - WY) / 28));
  }
  for (let y = WY - 2; y < WY + 32; y++) for (let x = W1 - 13; x < W1 + 4; x++) px.set(x, y, x % 4 === 0 ? 0x5a4a62 : 0x6a5a72);   // the curtain
  px.set(170, 121, 0xa02a2a);
  px.ellipse(171, 135, 8, 3, (x, y, nx, ny) => (ny < -0.3 || Math.abs(nx) > 0.85 ? 0x4a4a52 : undefined));
  for (const [hx, hh] of [[166, 6], [169, 9], [172, 5], [175, 7]]) for (let j = 0; j < hh; j++) px.set(hx, 133 - j, 0x4a4a52);
  for (let y = 170; y < FLOOR_Y; y++) for (let x = b0 + 2; x < b1 - 2; x++) px.set(x, y, 0x0e0e14);
  for (let y = 171; y < FLOOR_Y; y++) for (let x = 196; x < 224; x++) px.set(x, y, y === 171 ? 0x8a6c48 : 0x745a3c);   // the box, in the dark under the bed
  for (let k = 0; k < 5; k++) for (let x = d0 + 3; x < d0 + 17; x++) px.set(x + (k % 2), 149 - k, k % 2 ? 0xc2bdae : 0xd8d3c2);
  for (let x = d0 + 18; x < d0 + 32; x++) for (let y = 145; y < 150; y++) px.set(x, y, y === 145 ? 0xd8e0e8 : (x - d0) % 3 === 0 ? 0xc04040 : (x - d0) % 3 === 1 ? 0x2a4a8a : 0x2a2a30);
  for (let x = d0 + 18; x < d0 + 32; x += 4) { px.set(x, 146, 0xe8f0f8); em.set(x, 146, 0x101418); }
  const fx = KAMAR.fan;
  for (let y = 150; y < FLOOR_Y - 2; y++) { px.set(fx, y, 0x555860); px.set(fx + 1, y, 0x30323a); }
  for (let x = fx - 6; x < fx + 8; x++) { px.set(x, FLOOR_Y - 2, 0x41444c); px.set(x, FLOOR_Y - 1, 0x22242a); }
  px.ellipse(fx + 0.5, 142, 9, 9, (x, y, nx, ny) => (Math.abs(Math.hypot(nx, ny) - 0.95) < 0.12 || (Math.abs(nx) < 0.08 || Math.abs(ny) < 0.08) && Math.hypot(nx, ny) > 0.4 ? 0x41444c : undefined));
  unifyPix(px);
  return {
    id: 'kamar', w, ceil: CEIL, enter: 44, exitL: 8,
    look: { sky: ['#03050c', '#0a1022', '#161c30'], stars: 0.6, ambient: [0.24, 0.24, 0.32], key: [0.9, 0.78, 0.6], keyAmt: 0.55 },
    layers: [
      { name: 'far', ...farRoofs(560, 29, 60), parallax: 0.5, y: 0, depth: 0.72, flag: FLAG.world },
      { name: 'back', albedo: px.flush(), emissive: em.flush(), parallax: 1, y: 0, depth: 0.22, flag: FLAG.world },
      { name: 'floor', albedo: tileFloor(w, ramp(0x5a5c66), 18, 23).flush(), parallax: 1, y: FLOOR_Y, depth: 0.2, flag: FLAG.ground },
    ],
    lights(t, S) {
      const p = S.power === false ? 0 : 1, Ls = [];
      Ls.push({ x: 123, y: 128, z: 24, color: [0.3, 0.38, 0.6].map((c) => c * (p ? 1 : 0.35)), radius: 130, channel: 2 });
      if (p && S.doorLight !== false) Ls.push({ x: 23, y: 178, z: 4, color: [0.34, 0.25, 0.16], radius: 46, channel: 2 });   // only under the door
      if (S.phone === 'lit') Ls.push({ x: S.phoneX + 4, y: S.phoneY, z: 6, color: [0.45, 0.62, 0.95], radius: 64, channel: 2 });
      if (S.phone === 'down') Ls.push({ x: S.phoneX + 4, y: S.phoneY + 1, z: 1, color: [0.16, 0.22, 0.36], radius: 22, channel: 2 });
      if (S.torch > 0) Ls.push({ x: 25, y: 150, z: 20, color: [0.9, 0.94, 1.0].map((c) => c * S.torch), radius: 70 + 120 * S.torch, channel: 2 });
      return Ls;
    },
    props: [
      { id: 'buku', x: 210, label: 'Kardus di bawah kasur', req: true, stand: 238, face: -1 },
      { id: 'pena', x: 330, label: 'Meja', req: true },
      { id: 'gambar', x: 171, label: 'Gambar lama', ay: 112 },                          // the arrow just over the drawing
      { id: 'jendela', x: 123, label: 'Jendela', ay: 100 },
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
      if (S.torch > 0) D.push({ sheet: 'torch', frame: Math.min(4, Math.floor(S.torch * 5)), x: 14, y: DOOR_TOP + 2 });
      return D;
    },
    floor: 'tile',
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
  const s = new Sheet(24, 50, 5);
  for (let f = 0; f < 5; f++) s.paint(f, (px, em, ox) => {
    const wdt = 1 + f * 4;
    for (let y = 0; y < 50; y++) for (let x = 0; x < wdt; x++) { const c = mix(0xb8c4d8, 0xe8f0ff, 1 - x / Math.max(1, wdt)); px.set(ox + 22 - x, y, c); em.set(ox + 22 - x, y, mix(0x5a6a88, 0xc8d8f0, 1 - x / Math.max(1, wdt))); }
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

// ======================================================================================================================
// Bab 1. Padang Gantung: a meadow by day under islands that float, each tied down to a clothes-line pole. Built on the
// playground's layered concept (clouds that drift, mountains, the far forest, mid trees, the play plane, the front
// grass, foreground silhouettes, all with its VFX); the islands, their ropes and the poles are pixelcore surfaces
// ======================================================================================================================
const GRASS = ramp(0x4a7e32, 7, 0.5), DIRT = ramp(0x765236, 7, 0.45), SOIL = ramp(0x4a3424, 5, 0.35), CLAY = ramp(0x5a3c28, 5, 0.35), ROCK = ramp(0x6a6660, 5, 0.4);
const POLE = [0x1e3626, 0x2a5236, 0x3a7048, 0x56925e, 0x74ac78];                    // green paint over iron, dark to lit
const RUST = [0x5a3a26, 0x7a5236, 0x946a46];                                         // where the paint has come off
/** one island, layer by layer as earth is: a turf cap of grass clumps; a band of dark topsoil; the earth under it in
 * strata (pixelcore 'streaks' along the surface), narrowing to a broken point; a clay core with cracks ('cells');
 * stones bedded in it. Everything that joins two layers is painted after the bake (`islandFinish`): the grass lip
 * hanging over the rim, roots and vines from the soil, so no layer floats loose of the next. Returns the tip (where
 * its rope hangs from), the turf's top (trees go there) and what the finish needs */
function island(L, roots, cx, cy, iw, seed) {
  const small = iw <= 32, top = cy, dep = Math.round(iw * (small ? 0.85 : iw > 100 ? 0.5 : 0.6)), ry = small ? 3 : iw > 100 ? 7 : iw > 60 ? 6 : 5, h = (k) => hash(seed, k, 17), cell = Math.max(2, Math.round(iw / 14));
  // the underside: a cluster of rock fangs hanging from the turf, the main one longest (the rope hangs from its tip),
  // one on each side shorter, a third small one on the big islands; the notches between them sit high, so each fang
  // reads on its own. All one surface: nothing hangs loose
  const j = (k, a) => (h(k) - 0.5) * a;
  const sideL = 0.55 + h(60) * 0.2, sideR = 0.5 + h(61) * 0.22;
  // a small (far) island keeps one clean cone, a little lopsided: at that size a cluster of fangs reads as noise
  const under = small ? shapePoly([
    [cx - iw / 2, top + 2], [cx + iw / 2, top + 2], [cx + iw * 0.44, top + 5], [cx + iw * 0.26, top + dep * 0.42],
    [cx + 2, top + dep], [cx - iw * 0.2, top + dep * 0.52], [cx - iw * 0.4, top + dep * 0.2], [cx - iw * 0.48, top + 5],
  ]) : shapePoly([
    [cx - iw / 2, top + 2], [cx + iw / 2, top + 2],
    [cx + iw * 0.47, top + 6 + j(62, 3)],
    ...(iw > 60 ? [[cx + iw * 0.4, top + dep * 0.36], [cx + iw * 0.36, top + dep * 0.22]] : []),
    [cx + iw * 0.3 + j(63, 4), top + dep * sideR], [cx + iw * 0.17, top + dep * 0.36 + j(64, 3)],
    [cx + iw * 0.08, top + dep * 0.72], [cx + 2, top + dep], [cx - iw * 0.05, top + dep * 0.7],
    [cx - iw * 0.14, top + dep * 0.38 + j(65, 3)], [cx - iw * 0.27 + j(66, 4), top + dep * sideL],
    [cx - iw * 0.36, top + dep * 0.3], [cx - iw * 0.47, top + 6 + j(67, 3)],
  ]);
  const roundOf = (bx, by, bw, bh) => formRound({ of: 'sphere', box: [bx, by, bw, bh], tilt: [0.6, -0.35] });
  // the earth: strata running across, a little uneven
  L.surf(shapeEdge(under, { kind: 'wobble', amp: 2, cell: 5, seed }), roundOf(cx - iw / 2, top - dep * 0.4, iw, dep * 1.4),
    { ramp: DIRT, body: 3, vary: 0.05, seed, pattern: patternOf('streaks', { cell: [cell * 6, cell], along: 'u', amount: 0.45, seed }) });
  // the topsoil under the turf: darker, fine-grained, its lower edge ragged into the earth
  L.surf(shapeEdge(shapeRect(cx - iw / 2 + 1, top + 2, iw - 2, ry - 1 + (iw >> 5)), { kind: 'wobble', amp: 1, cell: 3, sides: 'bottom', seed: seed + 3 }),
    roundOf(cx - iw / 2, top - 4, iw, 14), { ramp: SOIL, body: 2, vary: 0.04, seed, pattern: patternOf('grain', { cell: Math.max(2, cell - 1), seed }) });
  // the clay core, cracked, lower down toward the point
  L.surf(shapeEdge(shapePoly([[cx - iw * 0.1, top + dep * 0.5], [cx + iw * 0.12, top + dep * 0.5], [cx + iw * 0.05, top + dep * 0.75], [cx + 2, top + dep - 2], [cx - iw * 0.03, top + dep * 0.72]]), { kind: 'wobble', amp: 1, cell: 4, seed: seed + 1 }),
    roundOf(cx - iw * 0.12, top + dep * 0.4, iw * 0.24, dep * 0.6), { ramp: CLAY, body: 2, vary: 0.04, seed, pattern: patternOf('cells', { cell: Math.max(3, cell + 1), cracks: 0.5, seed }) });
  // stones bedded in the earth: a few, of different sizes
  if (!small) for (let k = 0; k < 2 + (iw >> 5); k++) L.round(Math.round(cx - iw * 0.3 + h(k) * iw * 0.5), Math.round(top + 7 + h(k + 9) * dep * 0.3), 4 + Math.round(h(k + 4) * 4), 3 + Math.round(h(k + 5) * 2), ROCK, { body: 3 });
  // the turf: a rounded cap of grass clumps, a little wider than the earth so it overhangs
  L.surf(shapeEdge(shapeEllipse(cx, top + 1, iw / 2 + (small ? 1 : 3), ry), { kind: 'wobble', amp: 1, cell: 4, sides: 'bottom', seed: seed + 2 }), roundOf(cx - iw / 2 - 3, top - ry, iw + 6, ry * 2),
    { ramp: GRASS, body: 4, vary: 0.05, seed, pattern: patternOf('clumps', { cell: Math.max(3, cell + 1), seed }) });
  if (iw > 36) {
    const mx = cx + (h(70) < 0.5 ? -1 : 1) * iw * 0.22, mw = iw * 0.36;
    L.surf(shapeEdge(shapeEllipse(mx, top - 2, mw / 2, 4), { kind: 'wobble', amp: 1, cell: 4, seed: seed + 5 }), roundOf(mx - mw / 2, top - 6, mw, 8),
      { ramp: GRASS, body: 4, vary: 0.05, seed: seed + 5, pattern: patternOf('clumps', { cell: Math.max(3, cell + 1), seed: seed + 5 }) });
    const rx = cx + (h(71) < 0.5 ? -1 : 1) * (iw / 2 - 2), rw = 6 + Math.round(h(72) * 5);
    L.surf(shapeEdge(shapePoly([[rx - rw / 2, top + 6], [rx - rw / 2 + 1, top - 1], [rx + 1, top - 4], [rx + rw / 2, top], [rx + rw / 2, top + 7]]), { kind: 'wobble', amp: 1, cell: 3, seed: seed + 6 }),
      roundOf(rx - rw / 2, top - 4, rw, 12), { ramp: ROCK, body: 3, vary: 0.05, seed: seed + 6, pattern: patternOf('cells', { cell: 3, cracks: 0.4, seed }) });
  }
  if (!small) for (let k = 0; k < 3 + (iw >> 4); k++) roots.push([Math.round(cx - iw * 0.34 + h(k + 20) * iw * 0.68), top + 6 + Math.round(h(k + 30) * dep * 0.35), 3 + Math.floor(h(k + 40) * 7)]);
  return { tip: [cx + 2, top + dep], top, finish: { cx, top, iw, dep, seed, ry } };
}
/** after the bake: the grass lip hanging over the rim and blades standing on it, roots out of the soil (each starting
 * inside the earth, so none hangs loose), vines with leaves from under the lip */
/** the island's own light, laid into its baked px so it reads as a solid thing in three dimensions, in pixel art's
 * way (flat facets of whole tones, no soft gradients, no noise). The sun is high on the right.
 * - The turf is a slab: its top plane lit (brighter toward the back and the right), a bright lip where the top turns
 *   down into the front face, the front face a step darker, its lowest row darkest.
 * - The earth is rock in facets: each fang (a solid run of its row) is cut into four faces across, the far left in
 *   shade, two faces toward the viewer, a lit face on the right and a bright rim on its edge. The ridges between the
 *   faces wander a little row by row, so they read as cut stone, not stripes.
 * - Strata: every few rows a ledge, a lit lip over a shadow line, wobbling along; the earth darkens with depth and is
 *   darkest right under the turf's overhang. Tones are posterized in tenths, never dithered */
function shadeIsland(px, f) {
  const { cx, top, iw, dep } = f, hw = iw / 2, T = (f.ry ?? 5) - 1, sd = f.seed ?? 1, small = iw <= 32;
  const x0 = Math.floor(cx - hw - 6), x1 = Math.ceil(cx + hw + 6), y0 = top - 10, y1 = top + dep + 3, W = x1 - x0 + 1;
  const orig = new Int32Array(W * (y1 - y0 + 1));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) orig[(y - y0) * W + x - x0] = px.get(x, y);
  const at = (x, y) => (x < x0 || x > x1 || y < y0 || y > y1) ? -1 : orig[(y - y0) * W + x - x0];
  const solid = (x, y) => at(x, y) !== -1;
  const rx = hw + (small ? 1 : 3), period = small ? 4 : iw > 100 ? 7 : 6;
  for (let y = y0; y <= y1; y++) {
    const d = y - top;
    for (let x = x0; x <= x1; x++) {
      const c = at(x, y); if (c === -1) continue;
      const nx = Math.max(-1, Math.min(1, (x - cx) / hw));
      let k;
      if (d <= T) {                                                                     // the turf slab
        const e = Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)), rim = top + 1 + T * e, lip = top + 1 + T * e * 0.25;
        if (y < lip - 0.5) k = 1.04 + 0.14 * nx + (solid(x, y - 1) ? 0 : 0.14) + (d < -T * 0.4 ? 0.06 : 0);   // the top plane
        else if (y < lip + 0.5) k = 1.22 + 0.08 * nx;                                   // the lit lip, where it turns down
        else k = 0.84 + 0.1 * nx - (y >= rim - 0.5 ? 0.14 : 0);                          // the front face, its foot darkest
        if (!solid(x - 1, y)) k -= 0.1; if (!solid(x + 1, y)) k += 0.08;
      } else {                                                                          // the earth, in facets
        let l = x, r = x; while (solid(l - 1, y) && x - l < 80) l--; while (solid(r + 1, y) && r - x < 80) r++;
        const n = r - l + 1, across = n > 1 ? (x - l) / (n - 1) : 0.5, wob = (hash(l >> 2, y >> 1, sd) - 0.5) * 0.08;
        const a1 = 0.24 + wob, a2 = 0.52 + wob * 1.5, a3 = 0.8 + wob;
        k = across < a1 ? 0.7 : across < a2 ? 0.86 : across < a3 ? 1.02 : 1.14;
        if (n > 3 && x === r) k = 1.3; else if (n > 3 && x === l) k = 0.62;            // the lit rim, the edge turned away
        const ny = Math.min(1, (d - T) / Math.max(1, dep - T));
        k *= 1.04 - 0.32 * ny ** 1.2;
        k += 0.06 * nx;
        const s = ((d - T) + Math.round((hash(x >> 3, sd, 7) - 0.5) * 2) + period * 8) % period;   // the ledges
        if (d > T + 3 && n > 4) { if (s === 0) k *= 1.12; else if (s === 1) k *= 0.8; }
        if (d <= T + 4) k -= (T + 5 - d) * 0.07;                                         // under the overhang
        if (!solid(x, y + 1)) k *= 0.86;                                                // the underside of a ledge
      }
      const m = Math.max(0.4, Math.min(1.34, Math.round(k * 10) / 10));
      const R = Math.min(255, Math.round(((c >> 16) & 255) * m)), G = Math.min(255, Math.round(((c >> 8) & 255) * m)), B = Math.min(255, Math.round((c & 255) * m * (m < 1 ? 1.08 : 1)));
      px.set(x, y, (R << 16) | (G << 8) | B);
    }
  }
}
function islandFinish(px, roots, f) {
  if (f) shadeIsland(px, f);
  const { cx, top, iw, seed } = f ?? { cx: 0, top: 0, iw: 0, seed: 0 }, small = iw <= 32, rx = iw / 2 + (small ? 1 : 3), ry = small ? 3 : iw > 100 ? 7 : iw > 60 ? 6 : 5, G = [0x2c4a22, 0x3a5e2a, 0x4a7432, 0x5e8a3a, 0x76a246];
  if (f) for (let x = Math.ceil(cx - rx) + 1; x < cx + rx - 1; x++) {
    const e = Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)), rim = Math.round(top + 1 + ry * e), up = Math.round(top + 1 - ry * e);
    const hang = hash(x, seed, 81) < (small ? 0.25 : 0.5) ? 1 + Math.floor(hash(x, seed, 82) * (small ? 1 : 3)) : 0;               // blades over the rim
    for (let j = 1; j <= hang; j++) if (px.get(x, rim + j) !== -1 || j === 1) px.set(x, rim + j, G[j === hang ? 0 : 1]);
    if (hash(x, seed, 83) < 0.45) { const t = 1 + Math.floor(hash(x, seed, 84) * 2); for (let j = 1; j <= t; j++) px.set(x, up - j + 1, G[j === t ? 4 : 3]); }   // blades on top
  }
  for (const [x, y, len] of roots) {
    let xx = x;
    for (let j = 0; j < len; j++) { if (j > 2 && hash(x, j, y) < 0.3) xx += hash(x, j + 9, y) < 0.5 ? -1 : 1; px.set(xx, y + j, j === len - 1 ? 0x2a1e14 : j % 3 === 2 ? 0x3a2a1c : 0x4c3826); }
  }
  if (f && !small) for (let k = 0; k < 2 + (iw >> 5); k++) {                                         // vines from under the lip
    const vx = Math.round(cx - iw * 0.4 + hash(seed, k, 85) * iw * 0.8), e = Math.sqrt(Math.max(0, 1 - ((vx - cx) / rx) ** 2)), vy = Math.round(top + 2 + 5 * e);
    const len = 5 + Math.floor(hash(seed, k, 86) * 9);
    for (let j = 0; j < len; j++) { const x = vx + (Math.floor(j / 4) % 2); px.set(x, vy + j, 0x3a6a2e); if (j % 3 === 1) px.set(x + (j % 2 ? 1 : -1), vy + j, 0x5a8a3a); }
  }
}
// ---- Bab 1 pieces ----------------------------------------------------------------------------------------------------
/** a banana plant (the book's "satu-dua pohon pisang"): a soft pale stem, long leaves arching out and down from its
 * top, torn into strips at the edges as banana leaves are, a hand of green fruit under the crown on the bigger ones */
export function bananaPlant(px, x, baseY, h, seed, fruit = false) {
  const STEM = [0x3e4a22, 0x56642e, 0x6e7c3a, 0x8a9648], LEAFC = [0x2e5a22, 0x3e7428, 0x56902e, 0x74ac3a, 0x96c450];
  const top = baseY - h;
  for (let y = top; y < baseY; y++) {
    const lean = Math.round((baseY - y) * 0.06 * (hash(seed, 1) < 0.5 ? -1 : 1));
    px.set(x + lean - 1, y, STEM[0]); px.set(x + lean, y, STEM[2]); px.set(x + lean + 1, y, (y >> 2) & 1 ? STEM[1] : STEM[3]);
  }
  const tx = x + Math.round(h * 0.06 * (hash(seed, 1) < 0.5 ? -1 : 1));
  const n = 5 + Math.floor(hash(seed, 2) * 2);
  for (let k = 0; k < n; k++) {
    const side = k % 2 ? 1 : -1, a = (0.25 + (k / n) * 1.2) * side, len = h * (0.7 + hash(seed, k, 3) * 0.35);
    const dx = Math.sin(a), dy = -Math.cos(a), torn = hash(seed, k, 4);
    for (let s = 0; s <= 1; s += 1 / (len * 1.6)) {
      const L = s * len, droop = s * s * len * 0.75;
      const cx = tx + dx * L, cy = top + dy * L + droop, wid = Math.max(0, 2.6 * Math.sin(Math.PI * Math.min(1, s * 1.1)));
      for (let w = -Math.ceil(wid); w <= Math.ceil(wid); w++) {
        if (Math.abs(w) > wid + 0.3) continue;
        if (w > 0 && Math.abs(w) >= 2 && hash(Math.round(L), k, seed) < 0.35 + torn * 0.2) continue;   // the torn strips
        const X = Math.round(cx - dy * w * 0.7), Y = Math.round(cy + Math.abs(dx) * w * 0.7 * (w < 0 ? -1 : 1) * 0.6 + w * 0.5);
        const c = w === 0 ? LEAFC[1] : w < 0 ? LEAFC[s < 0.5 ? 4 : 3] : LEAFC[s < 0.5 ? 2 : 1];
        px.set(X, Y, c);
      }
    }
  }
  if (fruit) {                                                                       // a hand of green bananas, the heart below
    for (let j = 0; j < 4; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + j < 4) px.set(tx + 2 + i, top + 3 + j, j === 0 ? 0x8aa84a : (i + j) % 2 ? 0x6a8a36 : 0x7a9a40);
    px.set(tx + 2, top + 7, 0x5a2a3a); px.set(tx + 2, top + 8, 0x7a3a4a); px.set(tx + 3, top + 8, 0x4a2030); px.set(tx + 2, top + 9, 0x5a2a3a);
  }
}
/** the tight box of a Pix's painted px, with a margin */
function boundsOf(px, m = 2) {
  let x0 = px.w, y0 = px.h, x1 = -1, y1 = -1;
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.u32[y * px.w + x] >>> 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return { x: Math.max(0, x0 - m), y: Math.max(0, y0 - m), w: Math.min(px.w, x1 + m + 1) - Math.max(0, x0 - m), h: Math.min(px.h, y1 + m + 1) - Math.max(0, y0 - m) };
}
function cropOf(px, b) {
  const out = new Pix(b.w, b.h);
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) out.u32[y * b.w + x] = px.u32[(b.y + y) * px.w + b.x + x];
  return out.flush();
}
/** Pak Haji, the cat: 0 and 1 asleep on its back, belly up, breathing; 2 and 3 sitting up, facing right (the dusk) */
export function catSheet() {
  const s = new Sheet(20, 14, 4);
  const P = { K: 0x2e2018, O: 0xc8843a, o: 0xa8662a, D: 0x7a4620, W: 0xf0dcb8, w: 0xd8c09a, P: 0xe09a9a, E: 0x1c1410 };
  const draw = (px, ox, rows) => rows.forEach((r, y) => [...r].forEach((ch, x) => { if (P[ch]) px.set(ox + x, y, P[ch]); }));
  const SLEEP = (up) => [
    '....................',
    '....................',
    '.......K.K..K.K.....',
    '.......O.K..O.K.....',
    up ? '......KOWWWWWOK.....' : '......KOOKKKOOK.....',
    '.....KOWWWWWWWOK....',
    '..KKKOWWWWWWWWWOK...',
    '.KOOOOWWWWWWWWWDOK..',
    'KOOEEODWWWWWWWDOOoK.',
    'KOOOOODODWWWDODOOOoK',
    '.KPOOKKKOOOOOOOKKooK',
    '..KPK..KKKKKKKK..KK.',
    '...K................',
    '....................',
  ];
  const SIT = (flick) => [
    '..........K..K......',
    '..........KPKPK.....',
    '..........KOOOOK....',
    '..........KOEOEK....',
    '..........KOOWOK....',
    '...........KWWK.....',
    '..........KOWWOK....',
    '.........KODWWDOK...',
    '.........KOOWWOOK...',
    '........KoDOWWODoK..',
    flick ? '.KK.....KoOOWWOOoK..' : '........KoOOWWOOoK..',
    flick ? 'KOoK....KoOWWWWOoK..' : '..KKKK..KoOWWWWOoK..',
    flick ? '.KOoKKKKKOWKKWKOK...' : '.KOooOKKKOWKKWKOK...',
    '..KKKKKKKKKK.KKK....',
  ];
  s.paint(0, (px, em, ox) => draw(px, ox, SLEEP(false)));
  s.paint(1, (px, em, ox) => draw(px, ox, SLEEP(true)));
  s.paint(2, (px, em, ox) => draw(px, ox, SIT(false)));
  s.paint(3, (px, em, ox) => draw(px, ox, SIT(true)));
  return s.flush();
}
/** the letter the wind carries: an envelope, flat, then tipped in the air */
function letterSheet() {
  const s = new Sheet(9, 7, 2), W = 0xf2ecdc, w = 0xc8bea8, K = 0x8a7e6a;
  s.paint(0, (px, em, ox) => {
    for (let y = 1; y < 6; y++) for (let x = 0; x < 9; x++) px.set(ox + x, y, y === 5 || x === 8 ? w : W);
    for (let i = 0; i < 4; i++) { px.set(ox + i, 1 + Math.min(i, 3), K); px.set(ox + 8 - i, 1 + Math.min(i, 3), K); }
    px.set(ox + 4, 4, 0xd04a4a);                                                    // the seal
  });
  s.paint(1, (px, em, ox) => {
    for (let x = 0; x < 9; x++) for (let j = 0; j < 4; j++) { const y = 1 + j + (x >> 2); px.set(ox + x, y, j === 3 ? w : W); }
    px.set(ox + 1, 2, K); px.set(ox + 2, 3, K); px.set(ox + 3, 4, K); px.set(ox + 7, 3, K); px.set(ox + 6, 4, K);
  });
  return s.flush();
}
/** a mat of woven pandan, seen from a little above, for eating on the grass */
function matSheet() {
  const s = new Sheet(40, 5, 1), R = [0x8a6a3a, 0xa8864a, 0xc8a460, 0xdcbc78];
  s.paint(0, (px, em, ox) => {
    for (let y = 0; y < 5; y++) for (let x = (4 - y) >> 1; x < 40 - ((4 - y) >> 1); x++) px.set(ox + x, y, y === 4 ? R[0] : R[1 + (((x >> 1) + y) & 1) + (y === 0 ? 1 : 0) - (y === 0 && x % 2 ? 1 : 0)]);
  });
  return s.flush();
}
/** the steam over the cassava pot, in three held wisps */
export function steamSheet() {
  const s = new Sheet(8, 12, 3);
  for (let f = 0; f < 3; f++) s.paint(f, (px, em, ox) => {
    for (let y = 0; y < 12; y++) { const x = 3 + Math.round(Math.sin((y + f * 4) * 0.55) * 1.6); if ((y + f) % 5 !== 4) px.set(ox + x, y, y < 4 ? 0xf4f0ec : 0xe4e0dc); }
  });
  s.raw = true; return s.flush();
}
/** the line at the far edge of the sky at dusk (F7): the place that is not finished, as a pencil sketch, faint, pale
 * on the evening sky. A ground line running on past the drawing, low houses (a box, a roof), a tower that is only its
 * frame, guide lines nobody rubbed out; some strokes stop halfway. Three frames, from a few strokes to all of them,
 * so it comes in held steps */
function sketchSheet() {
  const W = 180, H = 64, s = new Sheet(W, H, 3), INK = [0xcfc2dc, 0xe2d6ec, 0xf4ecf8];
  const st = [];
  const ln = (x0, y0, x1, y1, k = 1, gap = 0, stop = 1) => st.push({ x0, y0, x1, y1, k, gap, stop });
  ln(0, 58, 180, 56, 0, 4);                                                         // the horizon, dotted on into nothing
  ln(6, 58, 30, 44, 0); ln(30, 44, 48, 50, 0, 0, 0.7);                              // a hill
  const house = (x, y, w, h) => { ln(x, y, x, y - h, 1); ln(x + w, y, x + w, y - h, 1, 0, 0.6); ln(x - 2, y - h, x + w / 2, y - h - 7, 2); ln(x + w / 2, y - h - 7, x + w + 2, y - h, 2, 0, 0.8); ln(x + 3, y - h + 4, x + 7, y - h + 4, 0); };
  house(52, 57, 14, 10); house(72, 57, 12, 8); house(118, 57, 16, 11); house(140, 56, 10, 7);
  ln(94, 57, 94, 18, 2); ln(106, 57, 106, 18, 2, 0, 0.75); ln(92, 18, 108, 18, 2); ln(94, 18, 100, 6, 1); ln(100, 6, 106, 18, 1, 0, 0.5);   // the tower's frame
  ln(94, 30, 106, 30, 0, 2); ln(94, 42, 106, 42, 0, 2); ln(94, 30, 106, 42, 0, 3);
  ln(60, 30, 178, 30, 0, 6); ln(88, 4, 88, 60, 0, 5); ln(150, 10, 176, 40, 0, 4);  // guide lines nobody rubbed out
  ln(160, 56, 160, 40, 1, 0, 0.5); ln(156, 40, 170, 40, 1, 0, 0.4);                 // a house only begun
  st.forEach((o, i) => {
    for (let f = 0; f < 3; f++) {
      if (i % 3 > f) continue;
      s.paint(f, (px, em, ox) => {
        const n = Math.max(Math.abs(o.x1 - o.x0), Math.abs(o.y1 - o.y0)), m = Math.round(n * o.stop);
        for (let k = 0; k <= m; k++) {
          if (o.gap && (k % (o.gap * 2)) >= o.gap) continue;
          px.set(ox + Math.round(o.x0 + (o.x1 - o.x0) * k / n), Math.round(o.y0 + (o.y1 - o.y0) * k / n), INK[o.k]);
        }
      });
    }
  });
  s.raw = true; return s.flush();
}

/** the islands, left to right: Mbak Lurus (the calm one, where the night is spent), Si Gendut (the big one, rope number
 * three, the lunch under it), Pak Bandel (tilted, always trying to drift east), the washing island over pole number
 * four (Pak Haji asleep under it), and one more far right. Big, as things that float over you are */
export const ISLANDS = [
  { id: 'lurus', cx: 180, cy: 66, iw: 96, sd: 1 }, { id: 'gendut', cx: 500, cy: 40, iw: 150, sd: 2 },
  { id: 'bandel', cx: 830, cy: 74, iw: 80, sd: 3, tilt: 0.14 }, { id: 'jemuran', cx: 1110, cy: 46, iw: 126, sd: 4 },
  { id: 'ujung', cx: 1370, cy: 80, iw: 70, sd: 5 },
];
export const PT = 140; const PF = FOOT + 1;                                                         // the poles' crossbar and foot
const ropeCore = (iw) => Math.max(1, Math.min(3, Math.round(iw / 45)));
/** a rope, taut and unbroken, from inside the fang (3 px up, behind the island, so it holds when the island floats a px
 * up or down) to the hook at the crossbar's end: two strands twisted round each other, the sun side lighter, a dark
 * edge on the shade side, as thick as the island is near, and a loop over the hook */
function ropeLine(px, tx, ty, ex, ey, core) {
  const n = Math.max(1, Math.abs(ex - tx), Math.abs(ey - ty));
  const ROPE = [[0xa48c5c, 0xd6c290], [0xb09a6a, 0xe2d2a0], [0xbca676, 0xeedfae]], EDGE = 0x5e4c32;
  for (let k = 0; k <= n * 2; k++) {
    const xc = Math.floor(tx + (ex - tx) * k / (n * 2) + 0.5), y = Math.round(ty + (ey - ty) * k / (n * 2)), x = xc - ((core - 1) >> 1);
    if (core > 1) px.set(x - 1, y, EDGE);
    for (let c = 0; c < core; c++) px.set(x + c, y, ROPE[core === 1 ? 1 : Math.round(c * 2 / (core - 1))][((y + x + c) >> 1) & 1]);
  }
  const loop = core > 1 ? [[-1, -1], [0, -2], [1, -2], [2, -1], [-1, 0], [2, 0]] : [[0, -1], [1, -1]];
  for (const [dx, dy] of loop) px.set(ex + dx, ey + dy, dy === -2 || core === 1 ? 0xd6c290 : 0xa48c5c);
}
/** the turf's top at x on an island (the ellipse of its cap), for things that stand on it */
const turfAt = (cx, cy, iw, ry, x) => Math.round(cy + 1 - ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / (iw / 2 + 3)) ** 2)));

/** the cassava seller's cart (gerobak): a wooden box painted teal on a bicycle wheel, a stand leg at the front, two
 * handles at the back; on its shelf a glass case of cassava and a clay stove under a tall aluminium pot (dandang) with
 * its lid and knob; a blue tarp roof on two bamboo poles; a bundle of banana leaves and a bamboo fan hanging off it.
 * Every big surface is pixelcore (a shape, a form, a material) with the key baked in; the coals are emissive.
 * Frames: 0 open for trade; 1 and 2 packed up (tarp folded, lid on, coals out), the wheel's spokes in two phases */
export const CART = { fw: 76, fh: 62, pot: [44, 3], seller: 84 };
function cartSheet() {
  const { fw, fh } = CART, F = 3, s = new Sheet(fw, fh, F), L = new Layer(fw * F, fh);
  const TEAL = ramp(0x3a8478, 6, 0.5), WOOD = ramp(0x8a6038, 6, 0.5), BAMBOO = ramp(0xa89a4a, 5, 0.5), TARP = ramp(0x1f5cc8, 6, 0.6);
  const ALU = ramp(0x8a9098, 7, 0.85), CLAYR = ramp(0x9a5a3a, 5, 0.5), GLASS = [0x7a9aa4, 0x9ab6be, 0xbcd2d8, 0xe2eef0];
  for (let f = 0; f < F; f++) {
    const o = f * fw, open = f === 0;
    L.block(o + 2, 30, 56, 16, TEAL, { body: 3, vary: 0.05, seed: 3, pattern: patternOf('boards', { cell: [56, 5], seed: 3 }) });   // the box
    L.block(o + 0, 27, 61, 3, WOOD, { body: 3, vary: 0.04 });                                                      // the shelf
    L.block(o + 0, 45, 61, 2, WOOD, { body: 2, vary: 0 });                                                         // the frame under
    L.block(o + 6, 46, 3, 15, WOOD, { body: 2, vary: 0 });                                                         // the stand leg
    L.round(o + 37, 21, 18, 7, CLAYR, { of: 'cylinder', ellipse: false, body: 2, vary: 0.05 });                     // the clay stove
    L.round(o + 38, 9, 16, 13, ALU, { of: 'cylinder', ellipse: false, body: 3, vary: 0 });                         // the pot (dandang)
    L.round(o + 37, 8, 18, 2, ALU, { of: 'cylinderX', ellipse: false, body: 4, vary: 0 });                         // its rolled lip
    L.round(o + 38, 3, 16, 7, ALU, { body: 4, vary: 0 });                                                          // the lid, a dome
    L.round(o + 44, 1, 4, 3, WOOD, { body: 2, vary: 0 });                                                          // its wooden knob
    if (open) {
      L.block(o + 3, 4, 2, 24, BAMBOO, { body: 2, vary: 0 }); L.block(o + 56, 4, 2, 24, BAMBOO, { body: 2, vary: 0 });   // the poles
      L.surf(shapeEdge(shapePoly([[o + 0, 2], [o + 61, 2], [o + 61, 7], [o + 31, 9], [o + 0, 7]]), { kind: 'wobble', amp: 1, cell: 4, sides: 'bottom', seed: 9 }),
        formRound({ of: 'cylinderX', box: [o, 1, 62, 9], tilt: [0.6, -0.35] }), { ramp: TARP, body: 3, vary: 0.04, seed: 9, pattern: patternOf('boards', { cell: [8, 9], seed: 9 }) });
      L.block(o + 6, 14, 26, 14, WOOD, { body: 3, vary: 0 });                                                     // the glass case's frame
    } else {
      L.surf(shapePoly([[o + 5, 19], [o + 33, 19], [o + 34, 27], [o + 4, 27]]), formRound({ of: 'cylinderX', box: [o + 4, 18, 31, 10], tilt: [0.6, -0.35] }),
        { ramp: TARP, body: 3, vary: 0.05, seed: 11, pattern: patternOf('boards', { cell: [5, 9], seed: 11 }) });   // the tarp, folded on the case
      L.block(o + 2, 25, 4, 3, BAMBOO, { body: 2, vary: 0 }); L.block(o + 33, 25, 26, 2, BAMBOO, { body: 2, vary: 0 });
    }
    L.round(o + 58, 32, 17, 3, WOOD, { of: 'cylinderX', ellipse: false, body: 3, vary: 0 });                        // the handle
  }
  L.bake(s.px); s.raw = true;                                                         // (ramp() has muted it once: the tarp stays blue)
  const P = s.px, E = s.em;
  for (let f = 0; f < F; f++) {
    const o = f * fw, open = f === 0;
    // the glass case: cassava piled inside, seen through glass, a highlight running across it
    if (open) for (let y = 15; y < 27; y++) for (let x = 7; x < 31; x++) {
      const pile = y >= 21 + Math.round(Math.sin(x * 0.7) * 1.2);
      let c = pile ? ((x * 3 + y * 5) % 7 === 0 ? 0x7a5236 : (x + y) % 3 ? 0xe2cc8a : 0xf0dca0) : GLASS[1 + ((x + y) % 5 === 0 ? 1 : 0)];
      if ((x - y) % 9 === 0 || (x - y) % 9 === 1) c = mix(c, 0xffffff, 0.45);
      if (x === 19) c = mix(c, 0x2a2a30, 0.35);                                                  // the sliding door's edge
      P.set(o + x, y, pile ? mix(c, GLASS[2], 0.25) : c);
    }
    // the sign on the box, hand-lettered, cream on teal, a red stripe under it
    stamp(P, 'SINGKONG', o + 14, 34, 0xf0e2bc);
    for (let x = 12; x < 48; x++) P.set(o + x, 41, (x & 1) ? 0xb0443c : 0x8e3a32);
    // the pot: a bright stripe down its lit side, the bands round it, a dent, its two handles
    for (let y = 10; y < 21; y++) { P.set(o + 41, y, 0xeef2f4); if (y > 11) P.set(o + 42, y, 0xd4dadf); }
    for (const [x, y] of [[41, 4], [42, 4], [40, 5]]) P.set(o + x, y, 0xf4f6f8);                                // the lid's shine
    P.set(o + 38, 21, 0x6a3a26); P.set(o + 53, 21, 0x6a3a26);                                                   // its base rounded off
    for (let y = 33; y < 40; y++) for (let x = 62; x < 67; x++) P.set(o + x, y, ((x >> 1) + (y >> 1)) & 1 ? 0xe8e0d0 : 0xc0443c);   // a checked cloth on the handle
    for (let x = 38; x < 54; x++) { P.set(o + x, 13, mix(P.get(o + x, 13) < 0 ? 0x8a9098 : P.get(o + x, 13), 0x2a2e34, 0.35)); P.set(o + x, 18, mix(P.get(o + x, 18) < 0 ? 0x8a9098 : P.get(o + x, 18), 0x2a2e34, 0.3)); }
    P.set(o + 49, 16, 0x5a6068); P.set(o + 50, 16, 0x6a7078); P.set(o + 49, 17, 0xb8c0c8);
    for (const hx of [36, 54]) { P.set(o + hx, 11, 0x4a5058); P.set(o + hx, 12, 0x4a5058); P.set(o + hx + (hx < 40 ? 0 : 1), 10, 0x6a7078); }
    // the stove's mouth: coals that glow while it is open
    for (let x = 42; x < 50; x++) for (let y = 24; y < 27; y++) {
      const c = open ? ((x + y) % 3 ? 0xf08a2a : 0xffc860) : 0x2a1e1a;
      P.set(o + x, y, y === 24 ? 0x3a2418 : c);
      if (open && y > 24) E.set(o + x, y, (x + y) % 3 ? 0x8a3a10 : 0xc87020);
    }
    // the tarp's ties and the bamboo nodes; the banana leaves and the fan hanging off the side
    if (open) {
      for (const bx of [3, 56]) for (let y = 9; y < 27; y += 5) { P.set(o + bx, y, 0x6a6230); P.set(o + bx + 1, y, 0x6a6230); }
      for (const [x, y] of [[1, 8], [2, 9], [60, 8], [59, 9]]) P.set(o + x, y, 0xd6c290);
      for (let y = 15; y < 21; y++) for (let x = 58; x < 63; x++) if (Math.abs(x - 60) <= (y - 14) >> 1) P.set(o + x, y, (x + y) & 1 ? 0xc8a860 : 0xa8884a);
      for (let y = 21; y < 25; y++) P.set(o + 60, y, 0x6a4c36);
    }
    for (let y = 31; y < 41; y++) for (let x = 0; x < 3; x++) P.set(o + x, y, y === 31 ? 0x7aa44a : (x + y) % 3 ? 0x4a7a32 : 0x5e8e3a);
    P.set(o + 1, 30, 0xd6c290); P.set(o + 2, 30, 0xd6c290);
    P.set(o + 74, 31, 0x2a1e14); P.set(o + 74, 32, 0x2a1e14); P.set(o + 73, 33, 0x3a2a1c);                     // the grip
    // the wheel: a black tyre, a steel rim, eight spokes turning, the hub
    const wx = o + 30, wy = 51, ph = f === 2 ? Math.PI / 8 : 0;
    for (let y = -10; y <= 10; y++) for (let x = -10; x <= 10; x++) {
      const d = Math.hypot(x, y);
      if (d <= 10.4 && d > 8.4) P.set(wx + x, wy + y, d > 9.6 ? 0x16161a : y < 0 && x < 0 ? 0x34343a : 0x24242a);
      else if (d <= 8.4 && d > 7.4) P.set(wx + x, wy + y, x + y < 0 ? 0xc8ccd2 : 0x8a9098);
    }
    for (let k = 0; k < 8; k++) { const a = ph + k * Math.PI / 4; for (let r = 2; r < 8; r++) P.set(wx + Math.round(Math.cos(a) * r), wy + Math.round(Math.sin(a) * r), 0xa8aeb6); }
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) P.set(wx + x, wy + y, x + y < 0 ? 0x8a9098 : 0x4a4e56);
  }
  return s.flush();
}
/** Mbak Lurus's rope in frames, one per 2 px the island is let down (beat 6: lowered to climb on, raised for the night) */
export const DROP_MAX = 30;
function ropeSheet(tip, ex, ey, core) {
  const [tx, ty] = tip, x0 = Math.min(tx, ex) - 4, x1 = Math.max(tx, ex) + 5, y0 = Math.min(ty - 4, ey - 4), y1 = Math.max(ty + DROP_MAX, ey) + 3;
  const fw = x1 - x0, fh = y1 - y0, n = DROP_MAX / 2 + 1, s = new Sheet(fw, fh, n);
  for (let f = 0; f < n; f++) s.paint(f, (px, em, ox) => ropeLine(px, ox + tx - x0, ty - 3 + f * 2 - y0, ox + ex - x0, ey - y0, core));
  s.raw = true; s.flush(); s.at = [x0, y0]; return s;
}

/** a far island, for its size: a turf slab (a lit top, a bright lip, a darker front with blades hanging over) on a
 * rock body that narrows to a point, a little lopsided, with a shorter lobe on one side; the body lit from the right in
 * three faces and darker with depth, a ledge or two across it. A tree or a banana plant on the bigger ones. Returns the
 * point, where its thread hangs from */
export function farIsle(px, cx, cy, iw, seed) {
  const h = (k) => hash(seed, k, 31), hw = iw / 2, ry = iw >= 28 ? 3 : 2, dep = Math.round(iw * 0.62), tipX = cx + Math.round((h(1) - 0.5) * 4);
  const TURF = [0x2e4a26, 0x3e6230, 0x527a38, 0x6a9442, 0x86ac52], EARTH = [0x3c2c22, 0x4e3a2c, 0x624a36, 0x765a42, 0x8a6c4e];
  const lobeSide = h(2) < 0.5 ? -1 : 1, lobeX = cx + lobeSide * hw * 0.5, lobeD = Math.round(dep * (0.45 + h(3) * 0.15));
  // the body: for each row below the turf, its span; the main cone to the point, the lobe beside it
  for (let d = 1; d <= dep; d++) {
    const y = cy + d, t = d / dep, main = hw * (1 - t) ** 0.85 + (d < 3 ? 1 : 0), jit = Math.round((h(10 + d) - 0.5) * 1.6);
    const c0 = tipX + (cx - tipX) * (1 - t);
    let l = Math.round(c0 - main) + (d > 2 ? jit : 0), r = Math.round(c0 + main) - (d > 2 && h(40 + d) < 0.3 ? 1 : 0);
    if (d <= lobeD) { const lw = hw * 0.42 * (1 - d / lobeD) ** 0.8; if (lobeSide < 0) l = Math.min(l, Math.round(lobeX - lw)); else r = Math.max(r, Math.round(lobeX + lw)); }
    if (r < l) continue;
    for (let x = l; x <= r; x++) {
      const across = r > l ? (x - l) / (r - l) : 0.5;
      let i = across < 0.3 ? 1 : across < 0.72 ? 2 : 3;
      if (x === r && r - l > 2) i = 4; if (x === l && r - l > 2) i = 0;
      if (t > 0.55) i = Math.max(0, i - 1); if (d <= 2) i = Math.max(0, i - 2);          // deeper and under the turf: darker
      if (d > 3 && (d + Math.round(h(60 + (x >> 2)) * 1.4)) % 5 === 0 && r - l > 3) i = Math.max(0, i - 1);   // a ledge
      px.set(x, y, EARTH[i]);
    }
  }
  // the turf slab over it, a little wider than the body
  const rx = hw + 1;
  for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
    const e = Math.sqrt(Math.max(0, 1 - ((x - cx) / (rx + 0.5)) ** 2)), up = Math.round(cy - ry * e), dn = Math.round(cy + 1 + e);
    for (let y = up; y <= dn; y++) {
      const lit = (x - cx) / rx;
      px.set(x, y, y === up ? TURF[lit > -0.3 ? 4 : 3] : y < cy ? TURF[lit > 0.2 ? 3 : 2] : y === cy ? TURF[3] : TURF[y === dn ? 0 : 1]);
    }
    if (h(80 + x) < 0.35) px.set(x, dn + 1, TURF[0]);                                  // blades over the rim
    if (h(120 + x) < 0.3) px.set(x, up - 1, TURF[3]);                                  // and on top
  }
  if (iw >= 28) {                                                                       // a little tree: a trunk, a crown lit on the right
    const tx = cx + Math.round((h(5) - 0.5) * hw), base = cy - ry;
    for (let y = base - 4; y < base; y++) px.set(tx, y, 0x4a3828);
    for (let y = -4; y <= 2; y++) for (let x = -4; x <= 4; x++) { if (x * x / 18 + y * y / 9 > 1) continue; px.set(tx + x, base - 7 + y, y < -1 && x > -1 ? TURF[4] : x > 1 ? TURF[3] : y > 1 || x < -2 ? TURF[1] : TURF[2]); }
  } else if (iw >= 22) {                                                                // a banana plant: a stem, two leaves arching
    const tx = cx + Math.round((h(6) - 0.5) * hw * 0.8), base = cy - ry;
    for (let y = base - 5; y < base; y++) px.set(tx, y, 0x7a8a40);
    for (const sgn of [-1, 1]) for (let k = 0; k < 4; k++) px.set(tx + sgn * (k + 1), base - 6 + (k >> 1) + (k === 3 ? 1 : 0), k < 2 ? 0x74ac3a : 0x56902e);
  }
  return [tipX, cy + dep];
}
/** the village of Bab 2, far off at the meadow's east end: a long low hill that rises out of the far forest, houses
 * along its brow with walls lit on the sun side and tile or zinc roofs in two planes, trees between them, the smoke of
 * kitchens going up in held wisps. Its foot runs on down behind the nearer trees, so it stands on the land */
function farVillage(px, fw) {
  const x0 = fw - 280, x1 = fw, ss = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  // a ridge behind, paler in the haze, then the village's own hill rising gently out of the forest
  const crestB = (x) => 202 - Math.round(ss((x - x0) / 210) * 106 + Math.sin((x - x0) / 31) * 2 * ss((x - x0) / 40));
  const crest = (x) => 206 - Math.round(ss((x - x0 - 10) / 200) * 100 + Math.sin((x - x0) / 19) * 1.2 * ss((x - x0) / 40));
  for (let x = x0; x < x1; x++) for (let y = crestB(x); y < VIEW_H; y++) px.set(x, y, y === crestB(x) ? 0x9ab8a8 : 0x86a698);
  // terraced fields down the hill: bands that follow its line, each a lit lip over a darker riser, alternate fields
  // a little greener or yellower; the lowest part in shade, where the forest stands
  for (let x = x0; x < x1; x++) {
    const top = crest(x);
    for (let y = top; y < VIEW_H; y++) {
      const d = y - top, band = Math.floor(d / 5), inb = d % 5, f = hash(band, (x + band * 13) >> 4, 91);
      let c = d === 0 ? 0x8cae6c : inb === 0 ? 0x80a464 : inb === 4 ? 0x4e7044 : f < 0.35 ? 0x6e9454 : f < 0.7 ? 0x649050 : 0x88985a;
      if (d > 34) c = mix(c, 0x3e5a3a, Math.min(0.6, (d - 34) / 30));
      px.set(x, y, c);
    }
    if (hash(x, 5, 78) < 0.35) px.set(x, top - 1, 0x8cae6c);
  }
  const tree = (tx, base, r) => {
    for (let y = -r; y <= r; y++) for (let x = -r - 1; x <= r + 1; x++) { if (x * x / ((r + 1) * (r + 1)) + y * y / (r * r) > 1) continue; px.set(tx + x, base - r + y, y < 0 && x > 0 ? 0x6e9a4c : x < -1 || y > r - 2 ? 0x2e4e2a : 0x46703a); }
  };
  const WALL = [0xd8ccb2, 0xe2d8c4, 0xc8b89a], ROOF = [[0xc4785a, 0x9a5a40, 0x74402e], [0xa8aeb6, 0x80868f, 0x60666e], [0xb86a4a, 0x8a4a34, 0x6a3626]];
  // houses on the slope, in two rows, the upper ones smaller (further up the hill), trees between
  const HOUSES = [[x0 + 92, 12, 0, 6], [x0 + 112, 14, 1, 3], [x0 + 138, 12, 2, 4], [x0 + 160, 15, 0, 3], [x0 + 190, 13, 1, 3], [x0 + 214, 15, 2, 3], [x0 + 244, 12, 0, 3],
    [x0 + 124, 11, 0, 16], [x0 + 172, 12, 2, 15], [x0 + 228, 11, 1, 14]];
  for (const [tx, r, dd] of [[x0 + 80, 4, 8], [x0 + 130, 4, 6], [x0 + 182, 5, 5], [x0 + 205, 3, 18], [x0 + 236, 5, 5], [x0 + 262, 6, 6], [x0 + 150, 4, 19], [x0 + 60, 5, 16]]) tree(tx, crest(tx) + dd, r);
  HOUSES.sort((p, q) => p[3] - q[3]).forEach(([hx, hw, v, dd], i) => {
    const base = crest(hx + (hw >> 1)) + dd, wh = hw > 13 ? 6 : 5, wl = WALL[v], [rl, rm, rd] = ROOF[v], side = hw > 13 ? 4 : 3;
    // the walls: the front, the side toward the sun brighter, a shadow under the eave
    for (let y = base - wh; y < base; y++) {
      for (let x = hx; x < hx + hw; x++) px.set(x, y, y === base - wh ? mix(wl, 0x000000, 0.25) : wl);
      for (let x = hx + hw; x < hx + hw + side; x++) px.set(x, y, y === base - wh ? mix(wl, 0x000000, 0.18) : mix(wl, 0xffffff, 0.14));
    }
    for (let y = base - 4; y < base; y++) px.set(hx + 2, y, 0x3a2e26);                    // the door
    for (const wx of [hx + 5, hx + hw - 4]) if (wx > hx + 4 && wx < hx + hw - 1) { px.set(wx, base - 3, 0x4a5058); px.set(wx + 1, base - 3, 0x4a5058); }
    // the roof: the long front plane, the hip on the sun side lit, the eave's edge under them
    const rh = hw > 13 ? 5 : 4;
    for (let j = 0; j < rh; j++) {
      const y = base - wh - 1 - j;
      for (let x = hx - 1 + j; x < hx + hw + 1 - (j >> 1); x++) px.set(x, y, j === rh - 1 ? rl : (x + j) % 4 === 0 ? rd : rm);
      for (let x = hx + hw + 1 - (j >> 1); x < hx + hw + side + 1 - j; x++) px.set(x, y, rl);
    }
    for (let x = hx - 1; x < hx + hw + side + 1; x++) px.set(x, base - wh - 1, rd);
    if (i % 3 === 1) for (let j = 1; j < 14; j++) { const sx = hx + hw - 3 + Math.round(Math.sin(j * 0.55 + i) * 1.4) + (j >> 2); if (j % 4 !== 3) px.set(sx, base - wh - rh - j, j < 6 ? 0xe4e2de : 0xd2d2d0); }
  });
}
function padang() {
  const w = 1500, px = new Pix(w, VIEW_H), em = new Pix(w, VIEW_H), L = new Layer(w, VIEW_H);
  // the islands over the play plane, each over its own pole. Each island is painted on its own plane and cut out, so it
  // can float (a px up, a px down), jerk on its rope, and be let down; the rope runs up into the fang, behind it
  const ties = [], canopies = [], islands = [];
  const PAINT = ramp(0x2a6e3a, 6, 0.4), TREE_LEAF = [LEAF.spring, LEAF.summer, LEAF.summer, LEAF.olive];
  for (const I of ISLANDS) {
    const { cx, cy, iw, sd } = I, IL = new Layer(w, VIEW_H), ipx = new Pix(w, VIEW_H), roots = [];
    const got = island(IL, roots, cx, cy, iw, sd), ry = got.finish.ry, on = (x) => turfAt(cx, cy, iw, ry, x) + 3;
    IL.bake(ipx); islandFinish(ipx, [], got.finish); islandFinish(ipx, roots, null);
    // banana plants (the book's "satu-dua pohon pisang"), a young tree on the big one; Mbak Lurus keeps the middle of
    // its turf clear: the night is spent lying on it
    if (I.id === 'lurus') bananaPlant(ipx, cx - 32, on(cx - 32), 20, sd * 13 + 1);
    if (I.id === 'gendut') {
      bananaPlant(ipx, cx + 34, on(cx + 34), 26, sd * 13 + 1, true); bananaPlant(ipx, cx + 58, on(cx + 58), 16, sd * 13 + 2);
      const T = paintBroadleaf(ipx, cx - 42, on(cx - 42), 17, { kind: 'young', leaf: TREE_LEAF[(sd + 1) % 4], seed: 900 + sd * 7 + 1, grass: false });
      canopies.push({ x0: T.x0, x1: T.x1, top: T.top });
      paintBroadleaf(ipx, cx - 12, on(cx - 12) - 1, 8, { kind: 'bush', leaf: TREE_LEAF[sd % 4], seed: 940 + sd, grass: false });
    }
    if (I.id === 'bandel') bananaPlant(ipx, cx + 18, on(cx + 18), 14, sd * 13 + 1);
    if (I.id === 'ujung') bananaPlant(ipx, cx - 14, on(cx - 14), 15, sd * 13 + 1, true);
    // the washing on the island over pole four: a line between two sticks, shirts, sarongs, a towel
    if (I.id === 'jemuran') {
      const x0 = cx - 46, x1 = cx + 40, y0 = cy - 24;
      for (const sx of [x0, x1]) for (let y = y0; y < on(sx); y++) { ipx.set(sx, y, 0x6a4c36); ipx.set(sx + 1, y, 0x4a3628); }
      const sagAt = (x) => Math.round(Math.sin((x - x0) / (x1 - x0) * Math.PI) * 3);
      for (let x = x0; x <= x1; x++) ipx.set(x, y0 + 1 + sagAt(x), 0xd8cfb8);
      const CL = [[0xe8e2d4, 9, 10, 'shirt'], [0x3a6ab0, 7, 14, 'sarong'], [0xd0484c, 9, 9, 'shirt'], [0xe0b040, 6, 11, 'towel'], [0x6aa060, 8, 9, 'shirt'], [0x9a4a8a, 7, 13, 'sarong']];
      let x = x0 + 4;
      for (const [c, cw, ch, k] of CL) {
        const sag = sagAt(x + (cw >> 1));
        for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
          if (k === 'shirt' && j > 3 && (i < 2 || i > cw - 3)) continue;
          if (k === 'sarong' && j === ch - 1 && i % 2) continue;
          const col = j === 0 ? mix(c, 0xffffff, 0.25) : i === cw - 1 ? mix(c, 0x000000, 0.22) : (k === 'sarong' && (i + j) % 4 === 0) ? mix(c, 0x000000, 0.3) : (k === 'towel' && j % 3 === 2) ? mix(c, 0xffffff, 0.2) : c;
          ipx.set(x + i, y0 + 2 + sag + j, col);
        }
        for (const pin of [x + 1, x + cw - 2]) ipx.set(pin, y0 + 1 + sag, 0x8a6a4a);
        x += cw + 4;
      }
    }
    // Pak Bandel leans: each row shifted along, so the whole island tips toward the east
    if (I.tilt) {
      const cp = new Uint32Array(ipx.u32); ipx.u32.fill(0);
      for (let y = 0; y < VIEW_H; y++) { const sh = Math.round((cy - y) * I.tilt); for (let x = 0; x < w; x++) { const v = cp[y * w + x]; if (v >>> 24) { const X = x + sh; if (X >= 0 && X < w) ipx.u32[y * w + X] = v; } } }
    }
    // where the rope meets the fang: the lowest solid px of the island near its point
    let tx = cx + 2, ty = cy;
    for (let y = VIEW_H - 1; y > cy; y--) { let hit = false; for (let dx = -8; dx <= 8; dx++) if (ipx.get(cx + 2 + dx, y) !== -1) { tx = cx + 2 + dx; ty = y; hit = true; break; } if (hit) break; }
    const core = ropeCore(iw);
    for (let y = ty - 1 - core; y <= ty + 1; y++) {                                       // the lashing: coils round the fang
      const ww = y === ty + 1 ? Math.max(1, core - 1) : core;
      for (let x = tx - ww + 1; x <= tx + ww; x++) ipx.set(x, y, x === tx - ww + 1 && core > 1 ? 0x5e4c32 : (y - ty) & 1 ? 0x9a8458 : 0xd6c290);
    }
    const b = boundsOf(ipx, 1);
    islands.push({ id: I.id, albedo: cropOf(ipx, b), x: b.x, y: b.y, w: b.w, h: b.h, cx, top: cy, ry, ph: sd * 1.7 });
    const poleX = cx + Math.round((hash(sd, 2, 9) - 0.5) * 50);
    ties.push({ id: I.id, tip: [tx, ty], poleX, sd, cx, cy, iw, core });
  }
  for (const { poleX } of ties) {
    L.round(poleX - 1, PT, 4, PF - PT, PAINT, { of: 'cylinder', ellipse: false, body: 3, vary: 0 });
    L.round(poleX - 11, PT - 1, 26, 3, PAINT, { of: 'cylinderX', ellipse: false, body: 3, vary: 0 });
    L.round(poleX - 3, PF - 3, 8, 3, PAINT, { of: 'cylinderX', ellipse: false, body: 2, vary: 0 });       // the collar it is set in
  }
  L.bake(px);
  const pole = Object.fromEntries(ties.map((t) => [t.id, t.poleX]));
  // the cart stands right of Si Gendut's pole, the mat for lunch to its left
  const CX = pole.gendut + 44, MAT = pole.gendut - 76;
  // trees and bushes on the meadow behind the path, as in the playground's world. They are the canopies leaves fall from
  for (const [x, size, kind] of [[40, 28, 'oak'], [330, 24, 'tall'], [700, 30, 'oak'], [972, 22, 'young'], [1240, 27, 'tall'], [1462, 28, 'oak']]) {
    const T = paintBroadleaf(px, x, FLOOR_Y + 2, size, { kind, leaf: TREE_LEAF[x % 4], seed: 500 + x });
    canopies.push({ x0: T.x0, x1: T.x1, top: T.top });
  }
  for (const x of [110, 404, 760, 1024, 1296, 1490]) paintBroadleaf(px, x, FLOOR_Y + 2, 10 + hash(x, 1, 73) * 4, { kind: 'bush', leaf: TREE_LEAF[(x >> 3) % 4], seed: 700 + x });
  bananaPlant(px, MAT - 22, FLOOR_Y + 2, 22, 77, true);                                // one by the path, by the mat
  const poles = [];
  let ropeL = null;
  for (const { id, tip, poleX, sd, core } of ties) {
    // the paint peeling off the pole in whole patches (rust under it), the hooks at the crossbar's ends
    for (let y = PT + 4; y < PF - 3; y++) for (let i = 0; i < 4; i++) {
      const peel = hash(poleX + i, y >> 2, sd) < 0.08 || (y > PF - 16 && hash(poleX + (i >> 1), y >> 1, sd + 1) < 0.3);
      if (peel && px.get(poleX - 1 + i, y) !== -1) px.set(poleX - 1 + i, y, RUST[i < 2 ? 2 : 1]);
    }
    for (const hx of [poleX - 11, poleX + 14]) { px.set(hx, PT + 2, POLE[1]); px.set(hx, PT + 3, POLE[1]); px.set(hx, PT + 4, POLE[0]); }
    poles.push({ kind: 'pole', x0: poleX - 11, x1: poleX + 15, top: PT - 1, foot: PF });
    // Mbak Lurus's rope is a sheet, so it follows the island when it is let down; the others are painted here
    if (id === 'lurus') ropeL = ropeSheet(tip, poleX + 14, PT + 4, core);
    else ropeLine(px, tip[0], tip[1] - 3, poleX + 14, PT + 4, core);
  }
  // far islands on a plane of their own, in the haze, each tied by one unbroken thread to a far pole. At this distance
  // an island is a few dozen px, so it is painted px by px for that size (farIsle): a turf slab and a rock body under
  // it, lit from the right, nothing finer than 2 px but the blades on the rim
  const fw = Math.ceil((w - VIEW_W) * 0.42) + VIEW_W + 16, F = new Layer(fw, VIEW_H), fpx = new Pix(fw, VIEW_H);
  const FAR_ISL = [[60, 84, 26, 21], [196, 60, 34, 22], [330, 96, 20, 23], [462, 70, 30, 24], [590, 92, 22, 25]];
  for (const [cx] of FAR_ISL) { F.block(cx + 5, 158, 2, 24, PAINT, { body: 2, vary: 0 }); F.block(cx + 1, 158, 9, 1, PAINT, { body: 3, vary: 0 }); }
  F.bake(fpx);
  const farTips = FAR_ISL.map(([cx, cy, iw, sd]) => farIsle(fpx, cx, cy, iw, sd));
  // the village of Bab 2 far off to the right (beat 7: "atap-atap rendah dan asap dapur di kejauhan")
  farVillage(fpx, fw);
  FAR_ISL.forEach(([cx], i) => {                                                     // one unbroken thread, tip to post
    const [tx, ty] = farTips[i], ex = cx + 9, ey = 158, n = Math.max(Math.abs(ex - tx), Math.abs(ey - ty));
    for (let k = 1; k <= n; k++) { const x = Math.round(tx + (ex - tx) * k / n), y = Math.round(ty + (ey - ty) * k / n); fpx.set(x, y, k % 5 === 0 ? 0xa49a80 : 0xc4bca2); }
  });
  // the playground's own planes, painted by its painters (seeded: the meadow is the same every time)
  const r = rng(41), ground = paintGround(r), front = paintFrontGrass(r, ground.pathBot);
  return {
    id: 'padang', w, enter: 150, preset: 'natural', exitR: w - 14,
    look: { ambient: [0.9, 0.92, 0.94], key: [1.0, 0.9, 0.72], keyAmt: 0.3, body: 1 },
    layers: [
      { name: 'clouds', ...paintClouds(), parallax: 0.06, y: 0, depth: 0.985, flag: FLAG.sky, drift: 2.5, clouds: true },
      { name: 'mountains', ...paintMountains(r), parallax: 0.12, y: 0, depth: 0.9, flag: FLAG.world },
      { name: 'far forest', ...paintFarForest(r), parallax: 0.3, y: 0, depth: 0.74, flag: FLAG.foliage },
      { name: 'far islands', albedo: fpx.flush(), parallax: 0.42, y: 0, depth: 0.62, flag: FLAG.world },
      { name: 'mid trees', ...paintMidTrees(r), parallax: 0.58, y: 0, depth: 0.5, flag: FLAG.foliage, sway: 0.6 },
      { name: 'ground', albedo: ground.albedo, parallax: 1, y: ground.y, depth: 0.2, flag: FLAG.ground },
      { name: 'back', albedo: px.flush(), emissive: em.flush(), parallax: 1, y: 0, depth: 0.21, flag: FLAG.world },
      { name: 'front grass', albedo: front.albedo, parallax: 1, y: front.y, depth: 0.12, flag: FLAG.foliage, sway: 1.2, front: true },
      { name: 'foreground', ...paintForeground(r), parallax: 1.3, y: 0, depth: 0.02, flag: FLAG.foliage, sway: 0.8, front: true },
    ],
    islands, pole, cart: CX, mat: MAT,
    casters: [...canopies.map((c) => ({ kind: 'tree', ...c, foot: c.top + 20 })), ...poles],
    // the teplok on Mbak Lurus's crossbar, from dusk to morning: a small warm light that flickers, as the playground's
    // street lamp is a light (channel 1: it casts the shadows), its flame held in 1/12 s steps
    lights(t, S) {
      const B = S.b1; if (!B?.lamp) return [];
      const k = Math.floor(t * 12), fl = 0.88 + 0.06 * Math.sin(t * 7.3) + 0.06 * Math.abs(Math.sin(k * 127.1) * 43758.5453 % 1), on = Math.min(1, (t - B.lamp) / 0.6);
      return [{ x: pole.lurus - 6, y: PT + 9, z: 16, color: [1.05 * fl * on, 0.7 * fl * on, 0.36 * fl * on], radius: Math.round(120 * (0.97 + (fl - 0.9) * 0.4)), channel: 1 }];
    },
    props: [],
    npcs: [],
    sheets: { cat: catSheet(), letter: letterSheet(), mat: matSheet(), steam: steamSheet(), sketch: sketchSheet(), cart: cartSheet(), ropeL, fly: flySheet(), lamp: lampSheet(), ...Object.fromEntries(starSheet().map((s, i) => ['stars' + i, s])), meteor: meteorSheet() },
    dyn(S, t) {
      const B = S.b1 ?? {}, D = [];
      // the stars, on the sky behind everything, coming out with the evening (a touch of parallax: they are far)
      const sk = B.night ? 3 : B.eve > 0.3 ? Math.min(3, Math.floor((B.eve - 0.3) / 0.7 * 4)) : -1;
      if (sk >= 0) D.push({ sheet: 'stars' + sk, frame: Math.floor(t * 2.5) % 4, x: Math.round(S.cam - S.cam * 0.08), y: 0, first: true, depth: 0.99, flag: FLAG.sky });
      // now and then at night a star falls, somewhere across the sky in view (each cycle its own place)
      if (B.night) {
        const cyc = Math.floor(t / 9), a = t - cyc * 9 - 2;
        if (a >= 0 && a < METEOR.frames / 15) D.push({ sheet: 'meteor', frame: Math.floor(a * 15), x: Math.round(S.cam + 40 + hash(cyc, 1, 61) * (VIEW_W - 80)), y: 63 + Math.round(hash(cyc, 2, 61) * 8), after: 'clouds', depth: 0.99, flag: FLAG.sky });
      }
      D.push({ sheet: 'ropeL', frame: Math.max(0, Math.min(DROP_MAX / 2, Math.round((B.drop ?? 0) / 2))), x: ropeL.at[0], y: ropeL.at[1], before: 'islands' });
      if (B.mat) D.push({ sheet: 'mat', frame: 0, x: MAT, y: FOOT - 3 });
      if (B.lamp) D.push({ sheet: 'lamp', frame: Math.floor(t * 3) % 4 === 3 ? 1 : 0, x: pole.lurus - 9, y: PT + 1 });
      // the cart: open for trade, or packed and pushed away at dusk (its wheel turns with the distance)
      const cx = Math.round(B.cartX ?? CX), packed = !!B.packed;
      if (!B.cartGone) D.push({ sheet: 'cart', frame: packed ? 1 + (Math.floor((cx - CX) / 5) & 1) : 0, x: cx, y: FOOT - CART.fh + 2 });
      if (!packed && !B.cartGone) D.push({ sheet: 'steam', frame: Math.floor(t * 5) % 3, x: cx + CART.pot[0] + 1, y: FOOT - CART.fh + 2 + CART.pot[1] - 12 });
      const cat = pole.jemuran + 6;
      D.push({ sheet: 'cat', frame: B.catUp ? 2 + (Math.floor(t * 0.7) % 4 === 0 ? 1 : 0) : Math.floor(t * 0.8) % 2, x: cat, y: B.catUp ? FOOT - 13 : FOOT - 12 });
      if (B.letter) D.push({ sheet: 'letter', frame: B.letter.f ?? 0, x: Math.round(B.letter.x) - 4, y: Math.round(B.letter.y) - 3, front: true });
      if (B.sketch > 0) D.push({ sheet: 'sketch', frame: Math.min(2, B.sketch - 1), x: Math.round(S.cam * 0.9 + 242), y: 40, depth: 0.8, after: 'mountains' });
      if (B.fly) D.push({ sheet: 'fly', frame: Math.floor(t * 3) % 2, x: Math.round(B.fly.x) - 2, y: Math.round(B.fly.y) - 2, front: true });
      return D;
    },
    floor: 'grass',
  };
}
/** a firefly: a warm point that blinks, emissive (the night on Mbak Lurus) */
/** the night sky over the meadow, "penuh bintang yang terlalu dekat", painted with pixelcore's own sky painter
 * (`starField`, paint/air.js): stars one per 6 px cell at most, their density following a slow noise so they gather in
 * patches as real skies do, thinning toward the horizon; the bright few as 2x2 or a 5 px cross, emissive (the bloom
 * gives them their glow, nothing drawn round them). The galaxy is a second field in a band across the sky, dense with
 * the dimmest stars in clumps. Stars are the one place a lone px is right (pixelcore's law 7).
 * Frames: 4 levels (the stars coming out as the evening deepens: the bright first, the galaxy last) times 4 steps of
 * twinkle, held: each bright star flares once a cycle into a 4-point glint (arms 2 px, a white core) and dims once,
 * on its own phase; some faint ones go out for a step. Whole cycles, so the loop closes */
export const STARS_W = VIEW_W + 160, STARS_H = 150;
const STAR = [0x4a5478, 0x6a74a0, 0x9aa4c0, 0xc8d0e8, 0xeef2ff];
export function starSheet() {
  const W = STARS_W, H = STARS_H, main = new PixelBuf(W, H), gal = new PixelBuf(W, H);
  const bright = starField(main, 0, 0, W, H, STAR.slice(1), { density: 30, bright: 0.07, fade: 0.3, emis: 70, seed: 2027 });
  const band = (x) => 104 - x * 0.07;                                              // across the sky seen under a top dialogue
  starField(gal, 0, 0, W, H, STAR.slice(0, 3), { density: 150, bright: 0.015, fade: 0, emis: 40, seed: 4049, mask: (x, y) => Math.abs(y - band(x)) < 10 + 6 * hash(x >> 4, 3, 7) });
  const isB = new Set(); for (let i = 0; i < bright.length; i += 2) isB.add(bright[i + 1] * W + bright[i]);
  // one sheet per level (4 frames each, 2176 px wide): a sheet of all 16 would pass the GPU's texture limit
  const sheets = [0, 1, 2, 3].map(() => new Sheet(W, H, 4));
  for (let L = 0; L < 4; L++) for (let f = 0; f < 4; f++) sheets[L].paint(f, (px, em, ox) => {
    const P = (x, y, c, e) => { if (x < 0 || x >= W || y < 0 || y >= H) return; px.set(ox + x, y, c); if (e) em.set(ox + x, y, e); };
    const layer = (pb, lvlOf) => {
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (!pb.has(x, y)) continue;
        const lv = lvlOf(x, y); if (lv > L) continue;
        const c = pb.colorAt(x, y), e = pb.aux[(y * W + x) * 4 + 1], h = hash(x, y, 51);
        if (!isB.has(y * W + x) && h < 0.12 && Math.floor(hash(x, y, 52) * 4) === f) continue;   // a faint one out for a step
        P(x, y, c, e ? mix(0x000000, c, e / 255 * 1.6) : 0);
      }
    };
    layer(gal, () => 3);
    layer(main, (x, y) => isB.has(y * W + x) ? 0 : hash(x, y, 53) < 0.45 ? 1 : 2);
    // the bright ones twinkle: a flare into a 4-point glint once a cycle, a dim step once, on their own phases
    for (let i = 0; i < bright.length; i += 2) {
      const x = bright[i], y = bright[i + 1], ph = Math.floor(hash(x, y, 54) * 4);
      if (f === ph) {
        P(x, y, 0xffffff, 0xffffff); if (main.colorAt(x + 1, y + 1) === STAR[4]) P(x + 1, y + 1, 0xffffff, 0xffffff);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { P(x + dx, y + dy, STAR[3], 0x6a7090); P(x + dx * 2, y + dy * 2, STAR[1]); }
      } else if (f === (ph + 2) % 4) P(x, y, STAR[2], 0x303448);
    }
  });
  return sheets.map((s) => { s.raw = true; return s.flush(); });
}
/** a star falling: a white head with a tail that grows to 16 px and fades, one unbroken line on a slant (2 across, 1
 * down: whole-px steps, no gaps), down and to the left, in 8 frames (about half a second); the head and the first
 * px of the tail emissive, so the bloom lights it; in the last frames the tail outlives the head */
const METEOR = { fw: 48, fh: 20, frames: 8 };
function meteorSheet() {
  const { fw, fh, frames } = METEOR, s = new Sheet(fw, fh, frames);
  for (let f = 0; f < frames; f++) s.paint(f, (px, em, ox) => {
    const hx = fw - 2 - f * 5, hy = 1 + Math.floor(f * 2.5), tail = Math.min(16, 4 + f * 3), gone = f >= 6 ? (f - 5) * 3 : 0;
    for (let i = gone; i <= tail; i++) {
      const x = hx + i, y = hy - Math.floor(i / 2);
      if (x < 0 || x >= fw || y < 0 || y >= fh) continue;
      const k = i / tail, c = i === 0 ? 0xffffff : k < 0.25 ? STAR[4] : k < 0.55 ? STAR[3] : k < 0.8 ? STAR[2] : STAR[1];
      px.set(ox + x, y, c); if (i < 3) em.set(ox + x, y, i === 0 ? 0xd8dcf0 : 0x5a6078);
    }
    if (!gone && hy + 1 < fh && hx >= 0) { px.set(ox + hx, hy + 1, STAR[3]); em.set(ox + hx, hy + 1, 0x40465a); }   // the head, 2 px
  });
  s.raw = true; return s.flush();
}
/** Bang Simpul's lampu teplok, hung from the end of Mbak Lurus's crossbar for the night: a wire hook, a tin cap, a
 * glass chimney with the flame in it (emissive: a real light lands round it), a brass tank lit on its right. Two
 * frames of the flame, held, as a small flame leans and stands */
function lampSheet() {
  const s = new Sheet(7, 13, 2);
  for (let f = 0; f < 2; f++) s.paint(f, (px, em, ox) => {
    const P = (x, y, c, e) => { px.set(ox + x, y, c); if (e != null) em.set(ox + x, y, e); };
    P(3, 0, 0x3a3a3e); P(3, 1, 0x3a3a3e);
    for (let x = 2; x <= 4; x++) P(x, 2, x === 4 ? 0x8a8a90 : 0x5a5a60);
    for (let x = 1; x <= 5; x++) P(x, 3, x === 5 ? 0x9a9aa0 : 0x6a6a70);
    for (let y = 4; y <= 8; y++) { P(1, y, 0xa8bcbc, 0x403418); P(5, y, 0xd8e8e8, 0x504020); for (let x = 2; x <= 4; x++) P(x, y, 0x8a7a50, 0x5a4420); }
    const fl = f ? [[3, 5, 0xfff4c8], [3, 6, 0xffd070], [3, 7, 0xff9a40], [2, 7, 0xffb050]] : [[3, 4, 0xfff4c8], [3, 5, 0xfff0b8], [3, 6, 0xffd070], [3, 7, 0xff9a40], [4, 7, 0xffb050]];
    for (const [x, y, c] of fl) P(x, y, c, c);
    P(3, 8, 0xc88a3a, 0x804010);
    for (let x = 0; x <= 6; x++) { P(x, 9, x === 0 ? 0x6a5228 : x > 4 ? 0xd6aa56 : 0x9a7a3a); P(x, 10, x === 0 ? 0x5a4420 : x > 4 ? 0xc49a4a : 0x8a6a34); }
    for (let x = 1; x <= 5; x++) { P(x, 11, x > 4 ? 0xa88440 : 0x6a5228); P(x, 12, 0x4a3818); }
  });
  s.raw = true; return s.flush();
}
export function flySheet() {
  const s = new Sheet(5, 5, 2);
  for (let f = 0; f < 2; f++) s.paint(f, (px, em, ox) => {
    const k = f ? 0.55 : 1;
    for (const [x, y] of [[2, 2], [2, 1], [1, 2], [3, 2], [2, 3]]) { const c = x === 2 && y === 2 ? 0xfffbc0 : 0xe8e070; px.set(ox + x, y, c); em.set(ox + x, y, mix(0x000000, c, k)); }
    if (!f) for (const [x, y] of [[1, 1], [3, 1], [1, 3], [3, 3], [2, 0], [0, 2], [4, 2], [2, 4]]) { px.set(ox + x, y, 0x8a9050); em.set(ox + x, y, 0x3a3810); }
  });
  s.raw = true; return s.flush();
}

/** the first thing seen in Bab 1, lying in the grass and looking straight up (the opening POV, as the ceiling was the
 * prologue's last): nothing but a clear sky and the sun. The sky is a ramp of the family (pc.js) laid out by the light:
 * deepest blue away from the sun, paler toward it, in whole steps with a 4x4 ordered dither between them, so it is
 * smooth without a single blurred px. The sun is a pixelcore round mass (a shape, a form, a material: a warm white
 * ramp lit from within), ringed by a corona in stepped bands, with long thin rays that breathe in two held frames,
 * and two small ghosts of it across the sky, as light does in an eye. Returns canvases for the HUD */
export const POV_SUN = [292, 58];
export function povView() {
  const W = VIEW_W, H = VIEW_H, [sx, sy] = POV_SUN;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.47);
  const dith = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
  // the sky: a deep zenith blue to a warm pale near the sun; mute() keeps it in the game's family
  const SKY = [0x1f4fa0, 0x2458aa, 0x2a62b4, 0x316dbe, 0x3a79c6, 0x4585ce, 0x5292d6, 0x62a0dc, 0x76aee2, 0x8cbce6, 0xa4cae8, 0xbed8ea, 0xd8e6ea, 0xeef0e6].map((c) => mute(c, 0.92));
  const sky = new Pix(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot(x - sx, (y - sy) * 1.15), near = Math.max(0, 1 - d / 330) ** 1.7, low = y / H * 0.18;
    const v = (near * 0.82 + low) * (SKY.length - 1) + dith(x, y) * 1.0;
    sky.set(x, y, SKY[Math.max(0, Math.min(SKY.length - 1, Math.floor(v + 0.5)))]);
  }
  // the corona: bands of warm white round the sun, falling off in steps, dithered at each edge
  const HALO = [0xf2f2e2, 0xf6f4e0, 0xfaf6dc, 0xfdf6d2, 0xfff4c6];
  for (let y = sy - 70; y <= sy + 70; y++) for (let x = sx - 80; x <= sx + 80; x++) {
    const d = Math.hypot(x - sx, y - sy); if (d > 72 || d < 15) continue;
    const k = (1 - (d - 15) / 57) ** 2.2 * 5 + dith(x, y) * 1.2;
    const i = Math.floor(k); if (i < 0) continue;
    sky.set(x, y, mix(sky.get(x, y), HALO[Math.min(4, i)], Math.min(1, 0.28 + i * 0.17)));
  }
  // the disk: pixelcore, a round mass in a warm-white ramp, its rim a step warmer; a bright core
  const L = new Layer(W, H), SUN = [0xffd88a, 0xffe6a8, 0xfff0c8, 0xfff8e2, 0xfffdf4, 0xffffff];
  L.round(sx - 14, sy - 14, 28, 28, SUN, { body: 4, vary: 0 });
  L.bake(sky, 0, 0, 1.2);
  for (let y = -15; y <= 15; y++) for (let x = -15; x <= 15; x++) {
    const d = Math.hypot(x, y);
    if (d > 13.6 && d <= 15.2) sky.set(sx + x, sy + y, d > 14.6 ? 0xffeab8 : 0xffe2a0);                // the rim
    else if (d < 7) sky.set(sx + x, sy + y, d < 4 ? 0xffffff : 0xfffef6);
  }
  // the rays, in two frames: broad soft beams of a warmer light over the sky, every other one short, in two whole
  // steps of strength dithered between, turning a little between the frames. Each frame is the whole sky, lit
  const base = new Uint32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) base[y * W + x] = sky.get(x, y);
  const BEAM = 0xfff6dc;
  const rays = [0, 1].map((f) => {
    const r = new Pix(W, H), n = 12, a0 = 0.35 + f * Math.PI / n / 3;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = base[y * W + x], dx = x - sx, dy = y - sy, d = Math.hypot(dx, dy);
      if (d < 15 || d > 300) { r.set(x, y, c); continue; }
      let a = Math.atan2(dy, dx) - a0; a = ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      const seg = a / (2 * Math.PI / n), k = Math.floor(seg), off = Math.abs(seg - k - 0.5) * 2;   // 0 on a beam's axis
      const len = k % 2 ? 130 : 290, wid = k % 2 ? 0.16 : 0.24;
      const s = off < wid && d < len ? (1 - d / len) ** 1.2 * (1 - (off / wid) ** 2) : 0;
      const lv = Math.floor(s * 3.2 + dith(x, y) * 0.9);
      r.set(x, y, lv <= 0 ? c : mix(c, BEAM, lv === 1 ? 0.16 : lv === 2 ? 0.32 : 0.5));
    }
    return r.flush();
  });
  // two ghosts of the sun across the sky (the light in the eye), toward the opposite corner: soft discs a step lighter
  // than the sky under them, their rims a step more, never a lone px
  const ghost = new Pix(W, H), gx = W - sx, gy = H - sy;
  for (const [t, rad, tint] of [[0.62, 9, 0xd8f0ff], [0.9, 4, 0xfff0d0], [1.25, 14, 0xc8e4ff]]) {
    const cx = Math.round(sx + (gx - sx) * t), cy = Math.round(sy + (gy - sy) * t);
    for (let y = -rad - 1; y <= rad + 1; y++) for (let x = -rad - 1; x <= rad + 1; x++) {
      const d = Math.hypot(x, y); if (d > rad) continue;
      const under = sky.get(cx + x, cy + y); if (under < 0) continue;
      ghost.set(cx + x, cy + y, mix(under, tint, d > rad - 1.5 ? 0.3 : 0.14));
    }
  }
  return { rays, ghost: ghost.flush() };
}

export function buildRooms() { return [minimarket(), street(), home(), kamar(), padang()]; }

// Bab 2, Kampung Jam Tujuh (story/buku/01_bagian_satu.md): the village at the meadow's east end, where every clock says
// seven. One long street seen from the side, painted with pixelcore (pc.js: every surface a shape, a form and a
// material in the game's one family of ramps, the key from the upper left baked into whole steps), left to right:
//   the gate in from the meadow; a house with a mattress airing on a bamboo rack; the pos ronda on its stilts; a house;
//   the clock tower in the middle, its hands painted red at seven; a house; the mouth of the gang; under a web of
//   washing lines, Nek Sumi's warung, open to the street (its counter, the steamer on the stove, jars of crackers, a
//   wall clock with its pendulum, at seven); its side wall with Upik's crayon drawing; one last wooden house; then the
//   road turns to earth and runs on along the bamboo fence of the rice fields, past a signpost to the town, over a small
//   bridge across the irrigation ditch: the end of the village, where the almost-lives stand. Electric poles along the
//   street carry the lines from span to span.
// The furniture people sit on (the long table, the bench, the blue chair) is a sheet on the play plane, so the people
// sitting on it are drawn over it. The hour (morning, dusk, night) is the room's preset, mixed in main.js (S.b2).

import { Pix, mix, hash, stamp, Sheet } from './paint.js';
import { Layer, RAMP, ramp, unifyPix, patternOf, shapeRect, shapePoly, formFlat } from './pc.js';
import { rng } from '../../playground/src/core/pixel.js';
import { paintBroadleaf, LEAF } from '../../playground/src/world/pcpaint.js';
import { paintClouds, paintMountains } from '../../playground/src/world/environment.js';
import { VIEW_W, VIEW_H, FOOT, FLOOR_Y, FLAG, catSheet, steamSheet, starSheet, farIsle, bananaPlant } from './rooms.js';

/** where things are, in the street's own px (main.js and bab2.js place people by these) */
export const KP = {
  w: 2080, gate: 64, kasur: [236, 284], jemur: 214, ronda: [330, 424], rondaSeat: 374, tower: 604, gang: 812,
  warung: [868, 1120], counter: [882, 936], stove: 958, table: [984, 1078], chair: 1090, bench: [980, 1060],
  sumi: 912, wall: [1122, 1184], upik: 1160, house: [1196, 1284], dirt: 1300, tree: 1952,
  fence: [1330, 1660], post: 1690, bridge: [1768, 1836], finish: 1612,
  seat: { hero: 1048, kid1: 986, kid2: 1022 }, seatFoot: 182, kidFoot: 186, cam: 1508, end: 1800,
  poles: [96, 436, 790, 1148, 1480, 1880],
};
const W = KP.w;
const TERRA = ramp(0x9a5034, 7, 0.6), ZINC = RAMP.zinc, WOOD = RAMP.wood, BAMBOO = ramp(0xa08a52, 6, 0.6), THATCH = ramp(0x7a6440, 6, 0.5);
// the houses each in their own paint, as a kampung's are: mint, a yellow gone to cream, salmon, sky blue; the warung's side wall a pale lime
const WALLS = [ramp(0x84b89c, 6, 0.8), ramp(0xd2b86e, 6, 0.8), ramp(0xc88c7a, 6, 0.8), ramp(0x7ea6c8, 6, 0.8), ramp(0xaabc72, 6, 0.8)];
const ROOFS = [ramp(0xa85432, 7, 0.65), ramp(0x7a4636, 7, 0.55), ramp(0xb87040, 7, 0.6), ramp(0x8a4a3a, 7, 0.55)];
const WHITE = ramp(0xb2ada2, 6, 0.8), BRICK = ramp(0x8a4a36, 6, 0.5), CEMENT = ramp(0x7a7a76, 6, 0.6), BLUE = ramp(0x2c6cd8, 6, 1);
const DIRT = ramp(0x7a5838, 6, 0.5), GRASS = ramp(0x4e8034, 6, 0.55);

// ---- the street -------------------------------------------------------------------------------------------------------
/** what lights up in the evening, one by one from the end of the village back to the warung: the terrace lamps over
 * the doors and the windows (filled by street(); `ORDER` is the order they come on) */
export const GLOW = [];
export let ORDER = [];
function street() {
  const px = new Pix(W, VIEW_H), em = new Pix(W, VIEW_H), L = new Layer(W, VIEW_H), ops = [];
  GLOW.length = 0;
  /** a window: a pale frame, a sill, two panes and a mullion (painted after), the louvre over it */
  const window_ = (wx, wy, ww = 18, wh = 16) => {
    L.block(wx - 2, wy - 6, ww + 4, 5, WOOD, { body: 4, vary: 0 });
    L.ribs(wx - 1, wy - 5, ww + 2, 3, WOOD, { along: 'v', period: 2, profile: 'vee', body: 3, vary: 0 });
    L.block(wx, wy, ww, wh, WHITE, { body: 4, vary: 0 });
    L.block(wx - 2, wy + wh, ww + 4, 2, WHITE, { body: 3, vary: 0 });
    ops.push(['win', wx + 2, wy + 2, ww - 4, wh - 4]); GLOW.push({ kind: 'win', x: wx + 2, y: wy + 2, w: ww - 4, h: wh - 4 });
  };
  /** a house: a plastered wall in its own colour, a tiled roof slope over the front, a door, a window or two, the
   * terrace's cement step, a pot by the door; `wood`: walls of boards instead (the last house) */
  const house = (x, bw, top, R, seed, o = {}) => {
    const eave = top - 2, rh = 22 + Math.round(hash(seed, 1) * 8), over = 7;
    if (o.wood) L.surf(shapeRect(x, top, bw, FLOOR_Y - top), formFlat({ origin: [x, top] }), { ramp: WOOD, body: 3, vary: 0.12, seed, pattern: patternOf('boards', { cell: [40, 5], seed }) });
    else L.flat(x, top, bw, FLOOR_Y - top, R, { body: 3, vary: 0.06, seed });
    L.flat(x, top, bw, 3, R, { body: 1, vary: 0 });                                         // the shadow under the eave
    L.block(x - 1, FLOOR_Y - 7, bw + 2, 7, CEMENT, { body: 3, vary: 0 });                   // the terrace step
    // the roof: the slope over the front, tiles in overlapping rows, the ridge cap, the fascia board under the eave
    L.surf(shapePoly([[x - over, eave], [x + 14, eave - rh], [x + bw - 14, eave - rh], [x + bw + over, eave]]), formFlat({ origin: [x, eave - rh] }),
      { ramp: o.roof ?? TERRA, body: 3, vary: 0.1, seed, pattern: patternOf('scales', { cell: [6, 4], seed }) });
    L.block(x + 12, eave - rh - 2, bw - 24, 3, o.roof ?? TERRA, { body: 2, vary: 0 });
    L.block(x - over, eave, bw + over * 2, 2, WOOD, { body: 2, vary: 0 });
    const door = o.door ?? Math.round(bw * 0.62);
    L.block(x + door - 2, top + 14, 20, FLOOR_Y - 7 - top - 14, WOOD, { body: 4, vary: 0 });
    L.flat(x + door, top + 16, 16, FLOOR_Y - 7 - top - 16, ramp(o.doorC ?? 0x6a4c36), { body: 3, vary: 0 });
    ops.push(['knob', x + door + 12, top + 34]);
    GLOW.push({ kind: 'lamp', x: x + door + 8, y: top + 6 });                                // the terrace lamp over the door
    window_(x + 12, top + 18);
    if (bw > 120) window_(x + door - 34, top + 18);
    ops.push(['pot', x + door - 8, FLOOR_Y - 7, seed]);
  };
  // the gate in from the meadow: two plastered pillars, the beam with the village's name
  for (const gx of [KP.gate - 26, KP.gate + 20]) { L.block(gx, 96, 7, FLOOR_Y - 96, WHITE, { body: 3, vary: 0 }); L.block(gx - 2, 92, 11, 5, WHITE, { body: 4, vary: 0 }); }
  L.block(KP.gate - 34, 98, 72, 11, ramp(0x3e6a8a), { body: 3, vary: 0 });
  L.block(KP.gate - 34, 98, 72, 1, ramp(0x3e6a8a), { body: 4, vary: 0 });
  ops.push(['sign', 'KP. JAM TUJUH', KP.gate - 30, 101, 0xece4cc]);
  // houses along the street
  house(116, 196, 118, WALLS[0], 3, { roof: ROOFS[0] });
  house(444, 132, 114, WALLS[1], 5, { roof: ROOFS[1], doorC: 0x5a3a2a });
  house(648, 146, 116, WALLS[2], 7, { roof: ROOFS[2], doorC: 0x4e6a7a });
  house(KP.house[0], KP.house[1] - KP.house[0], 124, WALLS[3], 9, { wood: true, door: 52, roof: ROOFS[3] });
  // the mattress airing on a bamboo rack in front of the first house
  {
    const [k0, k1] = KP.kasur;
    for (const bx of [k0, k1 - 3]) L.block(bx, 146, 3, FLOOR_Y - 146, BAMBOO, { body: 3, vary: 0 });
    L.round(k0 - 4, 144, k1 - k0 + 8, 4, BAMBOO, { of: 'cylinderX', ellipse: false, body: 3 });
    L.surf(shapePoly([[k0 - 2, 146], [k1 + 2, 146], [k1 + 4, 160], [k0 - 4, 160]]), formFlat({ origin: [k0, 146] }), { ramp: ramp(0x9a6a72, 6, 0.7), body: 3, vary: 0, pattern: patternOf('panels', { cell: [8, 14] }) });
    L.surf(shapePoly([[k0 - 2, 140], [k1 + 2, 140], [k1 + 2, 146], [k0 - 2, 146]]), formFlat({ origin: [k0, 140] }), { ramp: ramp(0xa87a80, 6, 0.75), body: 4, vary: 0 });
  }
  // the pos ronda: four posts on stones, a slatted platform at sitting height, a thatched roof, the kentongan
  {
    const [r0, r1] = KP.ronda;
    L.surf(shapePoly([[r0 - 8, 118], [r0 + 10, 100], [r1 - 10, 100], [r1 + 8, 118]]), formFlat({ origin: [r0, 100] }), { ramp: THATCH, body: 3, vary: 0.12, pattern: patternOf('streaks', { cell: [10, 2] }) });
    L.block(r0 - 8, 117, r1 - r0 + 16, 3, BAMBOO, { body: 2, vary: 0 });
    for (const p of [r0, r1 - 4]) L.block(p, 119, 4, FLOOR_Y - 119, BAMBOO, { body: 3, vary: 0 });
    L.ribs(r0 + 4, 162, r1 - r0 - 8, 5, BAMBOO, { along: 'u', period: 3, profile: 'round', body: 3, vary: 0 });
    L.block(r0 + 4, 167, r1 - r0 - 8, 2, BAMBOO, { body: 1, vary: 0 });
    for (const p of [r0 + 6, r1 - 10]) L.block(p, 169, 3, FLOOR_Y - 169, BAMBOO, { body: 2, vary: 0 });
    L.round(r0 + 6, 126, 6, 16, WOOD, { of: 'cylinder', ellipse: false, body: 3 });     // the kentongan
    L.block(r0 + 26, 106, 40, 9, WOOD, { body: 4, vary: 0 });
    ops.push(['sign', 'POS RONDA', r0 + 29, 108, 0xf0e2c0]);
    ops.push(['bulb', Math.round((r0 + r1) / 2) + 8, 121]);
  }
  // the clock tower: a brick base, a white shaft, the clock face (painted after), a pointed zinc roof
  {
    const cx = KP.tower, hw = 15;
    L.surf(shapeRect(cx - hw - 2, 146, hw * 2 + 4, FLOOR_Y - 146), formFlat({ origin: [cx - hw, 146] }), { ramp: BRICK, body: 3, vary: 0.08, pattern: patternOf('courses', { cell: [7, 3] }) });
    L.block(cx - hw - 3, 143, hw * 2 + 6, 4, WHITE, { body: 4, vary: 0 });
    L.flat(cx - hw, 58, hw * 2, 85, WHITE, { body: 3, vary: 0.05, seed: 13 });
    L.block(cx - hw, 58, 3, 85, WHITE, { body: 4, vary: 0 }); L.block(cx + hw - 3, 58, 3, 85, WHITE, { body: 2, vary: 0 });
    L.block(cx - 5, 112, 10, 26, ramp(0x2a2e3a), { body: 2, vary: 0 });                   // a slit of a window
    L.block(cx - hw - 3, 54, hw * 2 + 6, 5, WHITE, { body: 4, vary: 0 });
    L.poly([[cx - hw - 4, 55], [cx, 34], [cx + hw + 4, 55]], ramp(0x4e7a66), { body: 3, vary: 0 });
    L.round(cx - 11, 63, 22, 22, WHITE, { body: 4 });
    ops.push(['clock', cx, 74, 9, true]);
  }
  // the mouth of the gang: two thin pillars and the beam with its name
  {
    const g = KP.gang;
    for (const gx of [g - 18, g + 12]) L.block(gx, 108, 5, FLOOR_Y - 108, WHITE, { body: 3, vary: 0 });
    L.block(g - 22, 104, 44, 9, ramp(0x8a3a32), { body: 3, vary: 0 });
    ops.push(['sign', 'GG. MELATI', g - 18, 106, 0xf2e8d0]);
  }
  // the warung: the back wall inside its open front, the zinc awning on two posts, the counter with the glass case,
  // the stove and the steamer, the shelf of jars, the wall clock, a calendar; the name on the fascia
  {
    const [w0, w1] = KP.warung;
    // the back wall in the shade of the awning: planks gone dark with smoke, set upright
    L.surf(shapeRect(w0, 96, w1 - w0, FLOOR_Y - 96), formFlat({ origin: [w0, 96] }), { ramp: ramp(0x7a5c40, 6, 0.6), body: 2, vary: 0.1, seed: 21, pattern: patternOf('boards', { cell: [7, 60], seed: 21 }) });
    L.block(w0, FLOOR_Y - 5, w1 - w0, 5, CEMENT, { body: 2, vary: 0 });
    L.surf(shapeRect(w0 + 6, 124, 120, 3), formFlat({ origin: [w0, 124] }), { ramp: WOOD, body: 4, vary: 0 });   // the shelf
    L.surf(shapeRect(w0 + 150, 124, 70, 3), formFlat({ origin: [w0 + 150, 124] }), { ramp: WOOD, body: 4, vary: 0 });
    const [c0, c1] = KP.counter;
    L.block(c0, 150, c1 - c0, FLOOR_Y - 150, WOOD, { body: 3, vary: 0 });
    L.surf(shapeRect(c0 + 3, 154, c1 - c0 - 6, FLOOR_Y - 158), formFlat({ origin: [c0, 154] }), { ramp: WOOD, body: 2, vary: 0.1, pattern: patternOf('boards', { cell: [30, 5] }) });
    L.block(c0 - 1, 134, c1 - c0 + 2, 17, ramp(0x8aa0a8, 6, 0.85), { body: 2, vary: 0 });   // the glass case
    L.block(c0 + 1, 132, c1 - c0 - 2, 3, WOOD, { body: 4, vary: 0 });
    ops.push(['case', c0 + 2, 136, c1 - c0 - 4, 13]);
    const sx = KP.stove;
    L.block(sx - 16, 156, 32, FLOOR_Y - 156, CEMENT, { body: 3, vary: 0 });                // the stove's bench
    L.block(sx - 10, 152, 20, 4, RAMP.iron, { body: 2, vary: 0 });
    L.round(sx - 10, 128, 20, 25, RAMP.steel, { of: 'cylinder', ellipse: false, body: 3 }); // the steamer
    L.round(sx - 11, 124, 22, 5, RAMP.steel, { of: 'cylinderX', body: 4 });
    L.block(sx - 2, 121, 4, 3, RAMP.iron, { body: 3, vary: 0 });
    ops.push(['flame', sx, 151]);
    // the awning: corrugated zinc out over the front, its fascia board with the name, two posts
    L.ribs(w0 - 12, 84, w1 - w0 + 24, 10, ZINC, { along: 'u', period: 3, profile: 'vee', body: 3, vary: 0 });
    L.block(w0 - 12, 92, w1 - w0 + 24, 9, ramp(0xe8d490, 6, 0.9), { body: 3, vary: 0 });
    ops.push(['sign', 'NASI UDUK  NEK SUMI', Math.round((w0 + w1) / 2) - 38, 94, 0x9a2a24]);
    for (const p of [w0 - 8, w1 + 2]) L.block(p, 101, 4, FLOOR_Y - 101, WOOD, { body: 3, vary: 0 });
    ops.push(['jars', w0 + 8, 124], ['pclock', KP.warung[0] + 146, 96], ['calendar', w0 + 182, 104], ['bulb', w0 + 132, 106]);
    // the side wall, with the gable over it, where Upik draws
    const [s0, s1] = KP.wall;
    L.flat(s0, 98, s1 - s0, FLOOR_Y - 98, WALLS[4], { body: 3, vary: 0.06, seed: 23 });
    L.surf(shapePoly([[s0 - 4, 100], [(s0 + s1) / 2, 74], [s1 + 4, 100]]), formFlat({ origin: [s0, 74] }), { ramp: TERRA, body: 3, vary: 0.1, pattern: patternOf('scales', { cell: [6, 4] }) });
    L.block(s0 - 4, 99, s1 - s0 + 8, 2, WOOD, { body: 2, vary: 0 });
    L.block(s0 - 1, FLOOR_Y - 7, s1 - s0 + 2, 7, CEMENT, { body: 3, vary: 0 });
    if (!OPT.upikArt) ops.push(['drawing', s0 + 8, 124]);   // the user's own drawing, when there is one, is laid on instead (dyn)
  }
  // the end of the village: a bamboo fence along the rice field (posts a little uneven, two rails), the road going on as
  // earth; a signpost to the town; the small bridge over the irrigation ditch, its two low parapets painted white with
  // the black bands of a road bridge; past it the open road
  {
    const [f0, f1] = KP.fence;
    for (let x = f0; x <= f1; x += 22) L.block(x, 157 + (hash(x, 1, 3) < 0.4 ? 1 : 0), 3, FLOOR_Y - 157, BAMBOO, { body: 3, vary: 0 });
    for (const y of [163, 171]) L.round(f0 - 4, y, f1 - f0 + 10, 2, BAMBOO, { of: 'cylinderX', ellipse: false, body: 3 });
    // the signpost: a post, a board with an arrow out of the village
    const sp = KP.post;
    L.block(sp, 128, 3, FLOOR_Y - 128, WOOD, { body: 3, vary: 0 });
    // the board long enough for its words, its right end cut to a point: the way out of the village
    L.block(sp - 15, 124, 44, 9, ramp(0x2e6a4a), { body: 3, vary: 0 }); L.block(sp - 15, 124, 44, 1, ramp(0x2e6a4a), { body: 4, vary: 0 });
    ops.push(['sign', 'KOTA 12 KM', sp - 13, 126, 0xf2ecd8], ['arrow', sp + 29, 128]);
    // the bridge's parapets: a low wall each side of the ditch, white with black bands, a cap
    const [b0, b1] = KP.bridge;
    for (const [x0, x1] of [[b0 - 6, b0 + 10], [b1 - 10, b1 + 6]]) {
      L.block(x0, 166, x1 - x0, FLOOR_Y - 166, WHITE, { body: 3, vary: 0 });
      L.block(x0 - 1, 164, x1 - x0 + 2, 3, CEMENT, { body: 4, vary: 0 });
      ops.push(['bands', x0, 167, x1 - x0, FLOOR_Y - 167]);
    }
    // an iron rail between them, on three posts
    for (const x of [b0 + 10, (b0 + b1) >> 1, b1 - 12]) L.block(x, 168, 2, FLOOR_Y - 168, RAMP.iron, { body: 3, vary: 0 });
    L.block(b0 + 10, 168, b1 - b0 - 20, 2, RAMP.iron, { body: 4, vary: 0 });
  }
  // the pole for the washing lines over the gang; the electric poles along the street: a concrete post, a crossarm,
  // two insulators each side (the lines are drawn after the bake, span by span)
  L.block(KP.gang + 20, 64, 3, FLOOR_Y - 64, RAMP.wood, { body: 3, vary: 0 });
  for (const p of KP.poles) {
    L.block(p, 52, 4, FLOOR_Y - 52, CEMENT, { body: 3, vary: 0 }); L.block(p, 52, 1, FLOOR_Y - 52, CEMENT, { body: 4, vary: 0 });
    L.block(p - 7, 55, 18, 2, WOOD, { body: 3, vary: 0 });
    ops.push(['insul', p - 6, 54], ['insul', p + 9, 54]);
  }
  L.bake(px);

  // ---- what is painted by hand after the bake ----
  const C = { glass: 0x3a4a5a, glass2: 0x56687a, mull: 0x8a8478 };
  for (const o of ops) {
    if (o[0] === 'win') {
      const [, wx, wy, ww, wh] = o;
      for (let j = 0; j < wh; j++) for (let i = 0; i < ww; i++) {
        const mull = i === (ww >> 1), glint = j < 4 && (i + j) % 6 === 2 && !mull;
        px.set(wx + i, wy + j, mull ? C.mull : glint ? C.glass2 : j > wh - 3 ? 0x2a3442 : C.glass);
      }
      for (let j = 0; j < wh; j++) { px.set(wx + 1, wy + j, 0xc8bca8); px.set(wx + ww - 2, wy + j, 0xb8ac98); }   // the curtains, drawn to the sides
    }
    else if (o[0] === 'sign') stamp(px, o[1], o[2], o[3], o[4]);
    else if (o[0] === 'arrow') { const [, x, y] = o; for (let j = -4; j <= 4; j++) for (let i = 0; i <= 4 - Math.abs(j); i++) px.set(x + i, y + j, j === -4 + i ? 0x4e8a66 : i === 4 - Math.abs(j) ? 0x1e4a30 : 0x2e6a4a); }
    else if (o[0] === 'bands') { const [, x, y, w, hh] = o; for (let i = 0; i < w; i++) if ((i >> 2) % 2) for (let j = 0; j < hh; j++) px.set(x + i, y + j, j === 0 ? 0x3a3a40 : i % 4 === 3 ? 0x1a1a1e : 0x26262c); }
    else if (o[0] === 'insul') { const [, x, y] = o; px.set(x, y, 0xe8e4dc); px.set(x + 1, y, 0xb8b2a8); px.set(x, y - 1, 0xd0ccc4); }
    else if (o[0] === 'knob') { px.set(o[1], o[2], 0xe8c878); px.set(o[1] + 1, o[2], 0xc89a48); px.set(o[1], o[2] + 1, 0x7a5424); }
    else if (o[0] === 'pot') {
      const [, x, y, s] = o;
      for (let j = 0; j < 7; j++) for (let i = -3 + (j >> 2); i <= 3 - (j >> 2); i++) px.set(x + i, y - 7 + j, i < -1 ? 0xb86a44 : i > 1 ? 0x7a4028 : 0x9a5434);
      paintBroadleaf(px, x, y - 7, 5 + hash(s, 9) * 2, { kind: 'bush', leaf: LEAF.summer, seed: 300 + s, grass: false });
    }
    else if (o[0] === 'clock') clockFace(px, o[1], o[2], o[3], o[4]);
    else if (o[0] === 'pclock') pendulumClock(px, o[1], o[2]);
    else if (o[0] === 'bulb') { const [, x, y] = o; for (let j = y - 6; j < y; j++) px.set(x, j, 0x2a2a2e); px.ellipse(x, y + 2, 2, 2.5, 0xf6e6b0); em.ellipse(x, y + 2, 2, 2.5, 0xffe2a0); }
    else if (o[0] === 'flame') { const [, x, y] = o; for (let i = -6; i <= 6; i += 3) { px.set(x + i, y, 0x4a6ad8); px.set(x + i, y - 1, 0x8aa8ff); em.set(x + i, y, 0x203a90); } }
    else if (o[0] === 'case') caseGoods(px, o[1], o[2], o[3], o[4]);
    else if (o[0] === 'jars') jars(px, o[1], o[2]);
    else if (o[0] === 'calendar') { const [, x, y] = o; for (let j = 0; j < 16; j++) for (let i = 0; i < 12; i++) px.set(x + i, y + j, j < 4 ? 0xb83a32 : (j > 5 && (i % 3 === 1) && (j % 3 === 0)) ? 0x6a6470 : 0xece6da); px.set(x + 5, y - 1, 0x3a3a3e); }
    else if (o[0] === 'drawing') crayon(px, o[1], o[2]);
  }
  // wires: the electric lines from pole to pole, two of them, each span sagging on its own; and the washing lines
  // across the gang (the clothes on them are a sheet)
  for (let i = 0; i + 1 < KP.poles.length; i++) {
    const a = KP.poles[i], b = KP.poles[i + 1], sag = 5 + Math.round((b - a) / 120);
    wire(px, a - 6, 54, b - 6, 54, sag, 0x2a2a2e); wire(px, a + 9, 54, b + 9, 54, sag + 1, 0x2a2a2e);
  }
  // a big tree past the bridge, where the road runs into the fields, and a clump of bamboo by the ditch
  paintBroadleaf(px, KP.tree, FLOOR_Y + 2, 30, { kind: 'oak', leaf: LEAF.summer, seed: 1952, grass: false });
  for (const [x, hh] of [[KP.bridge[1] + 30, 70], [KP.bridge[1] + 36, 84], [KP.bridge[1] + 43, 64]]) for (let k = 0; k < hh; k++) {
    const xx = x + Math.round(Math.pow(k / hh, 2) * 9);
    px.set(xx, FLOOR_Y - k, k % 9 === 0 ? 0x6a7a3a : 0x8aa04a); px.set(xx + 1, FLOOR_Y - k, 0x5a6a30);
    if (k > hh * 0.45 && k % 5 === 0) for (let q = 1; q < 6; q++) { px.set(xx + q, FLOOR_Y - k + (q >> 1), 0x6a9a44); px.set(xx - q + 1, FLOOR_Y - k + (q >> 1) + 1, 0x5a8a3a); }
  }
  wire(px, -8, 54, KP.poles[0] - 6, 54, 2, 0x2a2a2e); wire(px, -8, 54, KP.poles[0] + 9, 54, 2, 0x2a2a2e);
  { const z = KP.poles[KP.poles.length - 1]; wire(px, z - 6, 54, W + 8, 54, 9, 0x2a2a2e); wire(px, z + 9, 54, W + 8, 54, 10, 0x2a2a2e); }
  for (const [a, b, y, sag] of LINES) wire(px, a, y, b, y, sag, 0xd8cfb8);
  unifyPix(px);
  // the warung's bulb comes on with them, in its place in the street; the evening goes from the end of the village west
  GLOW.push({ kind: 'warung', x: KP.warung[0] + 132, y: 106 });
  ORDER = GLOW.map((g, i) => i).sort((a, b) => GLOW[b].x - GLOW[a].x);
  return { albedo: px.flush(), emissive: em.flush() };
}
/** the washing lines over the gang: [x0, x1, y, sag] */
export const LINES = [[KP.gang + 22, KP.warung[0] - 6, 66, 6], [KP.warung[0] + 40, 1148, 62, 5], [KP.gang + 22, 1148, 76, 9]];
function wire(px, x0, y0, x1, y1, sag, c) {
  for (let x = x0; x <= x1; x++) { const u = (x - x0) / Math.max(1, x1 - x0); px.set(x, Math.round(y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag), c); }
}
/** a clock's face, after pixelcore's rules (whole px, lit from the upper left, clusters not specks): an iron bezel two
 * px wide, lit on its upper left and dark on its lower right; a cream face a step darker toward the lower right with a
 * glint of the glass at its upper left; twelve marks (the quarters two px); the hands at seven: the hour hand to the 7,
 * two px thick, the minute hand to the 12 with a one px shadow beside it; the cap. `red`: the tower's hands, painted red */
function clockFace(px, cx, cy, r, red) {
  for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) {
    const d = Math.hypot(x, y); if (d > r + 0.5) continue;
    const lit = x + y < 0;
    if (d > r - 1.5) px.set(cx + x, cy + y, d > r - 0.5 ? (lit ? 0x5a5a60 : 0x2a2a30) : (lit ? 0x8a8a90 : 0x46464c));
    else px.set(cx + x, cy + y, x + y > r * 0.7 ? 0xe2dccb : 0xf6f2e6);
  }
  const ink = 0x3a3a42, rr = r - 2.6;
  for (let k = 0; k < 12; k++) {
    if (r < 6 && k % 3) continue;
    const a = k / 12 * Math.PI * 2, x = cx + Math.round(Math.sin(a) * rr), y = cy - Math.round(Math.cos(a) * rr);
    px.set(x, y, ink);
    if (k % 3 === 0 && r >= 6) px.set(x - Math.round(Math.sin(a)), y + Math.round(Math.cos(a)), ink);
  }
  if (r >= 6) { px.set(cx - Math.round(r * 0.45), cy - Math.round(r * 0.55), 0xffffff); px.set(cx - Math.round(r * 0.45) + 1, cy - Math.round(r * 0.55), 0xfcfaf4); }
  const H = red ? 0xc0302a : 0x26262c, H2 = red ? 0x84201c : 0x101014, M = red ? 0xd8403a : 0x2e2e34;
  // the minute hand straight up to the 12, its shadow a px to the right
  for (let k = 1; k <= Math.round(r * 0.78); k++) { px.set(cx, cy - k, M); if (r >= 6 && k > 1) px.set(cx + 1, cy - k, red ? 0xd8cfc0 : 0xd8d2c4); }
  // the hour hand to the 7 (210 degrees), two px thick on a big face
  const a7 = 210 * Math.PI / 180, len = Math.round(r * (r >= 6 ? 0.55 : 0.6));
  for (let k = 1; k <= len; k++) {
    const x = cx + Math.round(Math.sin(a7) * k), y = cy - Math.round(Math.cos(a7) * k);
    px.set(x, y, H); if (r >= 6) px.set(x + 1, y, H2);
  }
  px.set(cx, cy, 0x1a1a1e); if (r >= 6) { px.set(cx + 1, cy, 0x1a1a1e); px.set(cx, cy + 1, 0x1a1a1e); px.set(cx + 1, cy + 1, 0x101012); }
}
/** the warung's wall clock: a pendulum clock in a wooden case (a crown on top, the face, a glass door below where the
 * pendulum swings: the pendulum is a sheet, it swings, and the hands stay at seven) */
function pendulumClock(px, x, y) {
  const W0 = 0xa8784a, W1 = 0x8a5e38, W2 = 0x6a4428, W3 = 0x4a2e1c;
  for (let j = 0; j < 26; j++) for (let i = -6; i <= 6; i++) {
    if (j < 3 && Math.abs(i) > 3 + j) continue;                               // the crown
    const edge = i === -6 || i === 6 || j === 25;
    px.set(x + i, y + j, j === 0 || i === -6 ? W0 : edge ? W3 : i > 3 ? W2 : W1);
  }
  for (let i = -5; i <= 5; i++) px.set(x + i, y + 13, W3);                    // the moulding between face and door
  for (let j = 15; j < 24; j++) for (let i = -4; i <= 4; i++) px.set(x + i, y + j, i === -4 || j === 15 ? 0x2a2a30 : (i + j) % 7 === 0 && j < 19 ? 0x5a6270 : 0x34363e);
  clockFace(px, x, y + 7, 5, false);
}
/** the glass case on the counter: fried tempe and fritters in rows, a glint on the glass */
function caseGoods(px, x, y, w, h) {
  for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) {
    const row = j < h / 2 ? 0 : 1, k = (i + row * 3) % 7;
    let c = j === 0 || j === h - 1 ? 0x9aaab0 : row === 0 ? (k < 5 ? (k === 0 ? 0x8a5a24 : 0xb8823a) : 0x6a7a80) : (k < 5 ? (k < 2 ? 0xc89a48 : 0xa87a30) : 0x6a7a80);
    if ((i + j) % 9 === 0 && j < 4) c = 0xd8e4e8;
    px.set(x + i, y + j, c);
  }
}
/** the shelf: jars of crackers with red lids, a row of syrup bottles, a radio */
function jars(px, x, y) {
  for (let k = 0; k < 5; k++) {
    const jx = x + k * 13;
    for (let j = 0; j < 12; j++) for (let i = 0; i < 9; i++) {
      const lid = j < 2, edge = i === 0 || i === 8;
      px.set(jx + i, y - 12 + j, lid ? (i < 4 ? 0xd04a3a : 0xa0302a) : edge ? 0x8a9aa0 : (j + (i >> 1) + k) % 3 === 0 ? 0xe8d48a : j > 9 ? 0xd8b868 : 0xf0e0a0);
    }
  }
  for (let k = 0; k < 4; k++) for (let j = 0; j < 9; j++) { const bx = x + 70 + k * 5; px.set(bx, y - 9 + j, j < 2 ? 0x3a3a3e : 0xc03848); px.set(bx + 1, y - 9 + j, j < 2 ? 0x3a3a3e : 0xe05868); if (j > 2) px.set(bx + 2, y - 9 + j, 0x8a2030); }
  for (let j = 0; j < 8; j++) for (let i = 0; i < 14; i++) px.set(x + 96 + i, y - 8 + j, j === 0 ? 0x5a5a60 : i > 8 && j > 2 && j < 7 ? ((i + j) % 2 ? 0x2a2a2e : 0x4a4a50) : 0x8a6a4a);
}
/** Upik's drawing on the side wall, in crayon: a field with lanterns on a string, a small stage, rain that falls only
 * over the field, and a sun beside it, out of the rain. Strokes with gaps, as crayon on plaster */
function crayon(px, x, y) {
  const P = (i, j, c) => { if (hash(x + i, y + j, 77) < 0.86) px.set(x + i, y + j, c); };
  const R = 0xd04a3a, O = 0xe88a2a, Y = 0xf0c838, G = 0x4a9a3a, B = 0x3a6ad0, Br = 0x8a5a2a;
  for (let i = 4; i < 44; i++) { P(i, 30, G); if (i % 3) P(i, 31, G); if (i % 4 === 1) P(i, 29, G); }   // the field
  for (let i = 22; i < 36; i++) for (let j = 23; j < 29; j++) if (j === 23 || i === 22 || i === 35) P(i, j, Br);   // the stage
  for (let i = 22; i < 36; i++) P(i, 22, R);
  for (let i = 6; i < 42; i++) P(i, 8 + Math.round(Math.sin((i - 6) / 36 * Math.PI) * 3), 0x4a3a30);    // the string
  for (const [i, c] of [[9, R], [15, O], [21, Y], [27, R], [33, O], [39, Y]]) { const j = 10 + Math.round(Math.sin((i - 6) / 36 * Math.PI) * 3); P(i, j, c); P(i + 1, j, c); P(i, j + 1, c); P(i + 1, j + 1, c); }
  for (let k = 0; k < 14; k++) { const i = 8 + (k * 11) % 34, j = 2 + (k * 7) % 14; P(i, j, B); P(i, j + 2, B); P(i + 1, j + 4, B); }   // the rain, over the field only
  for (let i = 4; i < 44; i += 2) P(i, 0, B);                                                          // a cloud line
  for (let j = 14; j < 22; j++) for (let i = -10; i < -2; i++) if (Math.hypot(i + 6, j - 18) < 3.6) P(i, j, Y);   // the sun, off to the side
  for (const [dx, dy] of [[0, -6], [0, 6], [-6, 0], [5, 0], [-4, -4], [4, -4], [-4, 4], [4, 4]]) P(-6 + dx, 18 + dy, O);
}

// ---- far off: the roofs of the rows behind, palms, the rice terraces, and the meadow's islands back the way we came ---
function far() {
  const fw = Math.ceil((W - VIEW_W) * 0.45) + VIEW_W + 16, px = new Pix(fw, VIEW_H);
  // the hill behind everything, pale in the haze
  for (let x = 0; x < fw; x++) { const top = 128 - Math.round(Math.sin(x / 140) * 8 + Math.sin(x / 47) * 3); for (let y = top; y < VIEW_H; y++) px.set(x, y, y === top ? 0x9ab8a4 : 0x88a694); }
  // the rice terraces at the right, the field the road runs into: bands, a lit lip over a darker riser, green and gold
  for (let x = 480; x < fw; x++) {
    const ss = Math.min(1, (x - 480) / 120), top = Math.round(150 - ss * 22 - Math.sin(x / 33) * 2);
    // the terraces step down toward us: thin far up, wider near; each its own wavering lip (a lit bund), its flooded
    // field green (one in four gone gold), a dark riser under it; a few clumps of rice, no ruled stripes
    let y0 = top;
    for (let k = 0; y0 < VIEW_H; k++) {
      const hgt = 3 + k, wob = Math.round(Math.sin(x / (38 + k * 9) + k * 1.7) * 1.2), y1 = y0 + hgt + wob, gold = hash(k, 3, 93) < 0.25;
      for (let y = y0; y < Math.min(VIEW_H, y1); y++) {
        const inb = y - y0, last = y1 - 1 - y, dot = hash(x >> 1, y, 40 + k) < 0.14;
        const c = inb === 0 ? (gold ? 0xd0c47a : 0xa8c47c) : last === 0 && hgt > 3 ? 0x4e6a40 : gold ? (dot ? 0x9a9a50 : 0xb4b062) : (dot ? 0x628e48 : 0x78a658);
        px.set(x, y, c);
      }
      y0 = Math.max(y0 + 2, y1);
    }
  }
  // palms and round trees standing up between the roofs
  const palm = (x, base, h, s) => {
    for (let k = 0; k < h; k++) { const xx = x + Math.round(Math.sin(k / h * 1.4) * 3 * (s < 0.5 ? -1 : 1)); px.set(xx, base - k, k % 4 === 0 ? 0x5a4a3a : 0x7a6650); px.set(xx + 1, base - k, 0x4a3c30); }
    const tx = x + Math.round(Math.sin(1.4) * 3 * (s < 0.5 ? -1 : 1)), ty = base - h;
    for (let f = 0; f < 7; f++) { const a = -Math.PI + f * Math.PI / 6 + (s - 0.5) * 0.3; for (let k = 1; k < 11; k++) { const fx = tx + Math.round(Math.cos(a) * k), fy = ty + Math.round(Math.sin(a) * k * 0.55 + k * k * 0.04); px.set(fx, fy, k < 5 ? 0x4e7a3a : 0x6a9448); if (k > 3) px.set(fx, fy + 1, 0x3e6230); } }
  };
  // a round tree: a crown of a few overlapping clumps, each lit on its upper left, a short trunk under it
  const tree = (tx, base, r) => {
    for (let k = 0; k < 3; k++) px.set(tx, base - k, 0x4a3c30);
    const clumps = [[0, -r * 0.9, r * 0.7], [-r * 0.55, -r * 0.55, r * 0.6], [r * 0.55, -r * 0.5, r * 0.62], [0, -r * 0.3, r * 0.7]];
    for (const [cx, cy, cr] of clumps) for (let y = -Math.ceil(cr); y <= cr; y++) for (let x = -Math.ceil(cr); x <= cr; x++) {
      const d = (x * x + y * y) / (cr * cr); if (d > 1) continue;
      const lit = -(x + y) / cr;
      px.set(Math.round(tx + cx + x), Math.round(base - 2 + cy + y), lit > 0.55 ? 0x7aa456 : lit > -0.2 ? 0x5a8644 : 0x426a38);
    }
  };
  for (const [x, h] of [[60, 52], [210, 60], [330, 48], [470, 56], [612, 50], [760, 58], [890, 46]]) palm(x, 150, h, hash(x, 2, 5));
  for (const [x, r] of [[130, 12], [270, 10], [400, 13], [540, 11], [690, 12], [840, 10]]) tree(x, 150, r);
  // the roofs of the rows behind: tile and zinc in two planes, the walls under them a little lit, a few windows
  let x = -8;
  while (x < 560) {
    const bw = 30 + Math.floor(hash(x, 1, 7) * 30), base = 150 + Math.floor(hash(x, 2, 7) * 6), wh = 10, rh = 9, zinc = hash(x, 3, 7) < 0.35;
    const wall = [0xc8c0a8, 0xb8c4b4, 0xc8b4a8][Math.floor(hash(x, 4, 7) * 3)];
    for (let y = base - wh; y < VIEW_H; y++) for (let i = 0; i < bw; i++) px.set(x + i, y, y === base - wh ? mix(wall, 0, 0.25) : i > bw - 4 ? mix(wall, 0, 0.12) : wall);
    if (hash(x, 5, 7) < 0.6) for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) px.set(x + 6 + i, base - 7 + j, 0x4a5462);
    for (let j = 0; j < rh; j++) for (let i = -2 + j; i < bw + 2 - j; i++) {
      const c = zinc ? (j === rh - 1 ? 0xa8aeb6 : (i % 3 === 0 ? 0x70767e : 0x8a9098)) : (j === rh - 1 ? 0xc4785a : (i + j) % 4 === 0 ? 0x8a4a34 : 0xa85e42);
      px.set(x + i, base - wh - 1 - j, c);
    }
    x += bw + Math.floor(hash(x, 6, 7) * 8);
  }
  // back the way we came: two of the meadow's islands, small in the haze, each on its thread
  for (const [cx, cy, iw, sd] of [[30, 70, 30, 21], [112, 50, 24, 24]]) {
    const [tx, ty] = farIsle(px, cx, cy, iw, sd), ex = cx + 6, ey = 128, n = Math.max(Math.abs(ex - tx), Math.abs(ey - ty));
    for (let k = 1; k <= n; k++) px.set(Math.round(tx + (ex - tx) * k / n), Math.round(ty + (ey - ty) * k / n), k % 5 === 0 ? 0xa49a80 : 0xc4bca2);
  }
  return { albedo: px.flush() };
}

/** the bridge's deck runs from the gutter to this row of the floor (below it the deck's face, then water) */
const DECK = 25;
// ---- the ground: the gutter along the house fronts, the paved street, earth past the last house ----------------------
function ground() {
  const h = VIEW_H - FLOOR_Y, F = new Layer(W, h), px = new Pix(W, h);
  F.block(0, 0, W, 3, CEMENT, { body: 4, vary: 0 });
  F.ground(0, 5, KP.dirt + 40, h - 5, ramp(0x8a8478, 6, 0.6), { body: 3, vary: 0.1, pattern: patternOf('tiles', { cell: [12, 5], stagger: 0.5 }), hor: 40 });
  F.ground(KP.dirt, 3, W - KP.dirt, h - 3, DIRT, { body: 3, vary: 0.12, pattern: patternOf('clumps', { cell: [7, 3] }), hor: 40 });
  F.bake(px);
  for (let x = 0; x < W; x++) { px.set(x, 3, 0x1e2024); px.set(x, 4, x % 9 < 3 ? 0x3a3e44 : 0x2a2c30); }   // the gutter's dark channel and its slabs
  // the paving gives way to earth along a ragged line; tufts of grass where nobody walks
  for (let x = KP.dirt; x < KP.dirt + 40; x++) for (let y = 5; y < h; y++) if (hash(x >> 1, y >> 1, 19) < (x - KP.dirt) / 40) { const c = px.get(x + 50, y); if (c >= 0) px.set(x, y, c); }
  for (let x = KP.dirt + 20; x < W; x += 3) if (hash(x, 1, 31) < 0.3) for (let k = 0; k < 2; k++) px.set(x + k, 5, GRASS[3 + k]);
  for (let x = 4; x < W; x += 5) if (hash(x, 2, 31) < 0.12) { px.set(x, h - 2, 0x6a6a64); px.set(x + 1, h - 2, 0x8a8a84); }
  // the ditch across the road at the bridge: its water behind the deck and in front of it, the deck of slabs where the
  // road crosses, the deck's front face lit on top; earth banks either side (the ripples on it are a sheet)
  const [b0, b1] = KP.bridge;
  for (let x = b0; x < b1; x++) for (let y = 0; y < h; y++) {
    const i = x - b0;
    let c;
    if (y < 4) c = y === 0 ? 0x3a565e : 0x4a6a72;
    // the deck: old cement slabs the colour of the road's dust, the joints dark, earth tracked onto both ends by feet,
    // its two ends a shade darker where the banks take the weight
    else if (y < DECK) {
      const end = Math.min(i, b1 - b0 - 1 - i), dusty = hash(x >> 1, y >> 1, 29) < 0.5 - end / 16;
      c = y === 4 ? 0x9a9286 : i % 17 === 0 ? 0x5e5850 : end < 2 ? 0x6a6258 : dusty ? 0x7e6a54 : (y - 4) % 7 === 0 ? 0x6e685e : hash(x >> 1, y >> 1, 23) < 0.12 ? 0x847c70 : 0x787166;
    }
    else if (y < DECK + 2) c = y === DECK ? 0x948c80 : 0x4a453e;
    else c = y === DECK + 2 ? 0x2e464e : (y - DECK) % 3 === 0 && hash(x, y, 51) < 0.3 ? 0x6a8a90 : 0x4a6a72;
    px.set(x, y, c);
  }
  // the banks: wet dark earth at the water, the lip of the bank lit, tufts of grass hanging over
  for (let y = DECK + 2; y < h; y++) for (const x of [b0 - 1, b0 - 2, b0 - 3, b1, b1 + 1, b1 + 2]) px.set(x, y, x === b0 - 1 || x === b1 ? 0x3a2e22 : x === b0 - 3 || x === b1 + 2 ? 0x7a5e40 : 0x5e4830);
  for (const x of [b0 - 4, b0 - 2, b1 + 1, b1 + 3]) for (let k = 0; k < 2; k++) px.set(x + k, DECK + 2, GRASS[3 + k]);
  unifyPix(px);
  return { albedo: px.flush() };
}

// ---- in front of everything: a few plants at the foot of the picture, the near plane --------------------------------
function front() {
  const fw = Math.ceil((W - VIEW_W) * 1.25) + VIEW_W, px = new Pix(fw, VIEW_H);
  for (const [x, h, s] of [[40, 30, 1], [520, 26, 2], [930, 32, 3]]) bananaPlant(px, x, VIEW_H + 6, h, 600 + s, s === 2);
  for (const x of [260, 760, 1240]) paintBroadleaf(px, x, VIEW_H + 4, 9 + hash(x, 1, 9) * 3, { kind: 'bush', leaf: LEAF.summer, seed: 800 + x, grass: false });
  return { albedo: px.flush() };
}

// ---- sheets: the furniture people sit on, the washing on the lines, a bicycle, a plate, the race number, dust ---------
/** the long table, the bench in front of it, the blue chair at the table's end with its plate (the chair for "the one
 * who has not come yet": light blue, a faded flower sticker on its back). One frame; drawn on the play plane */
export const FURN = { x: KP.bench[0] - 4, w: 124, h: 34 };
function furnSheet() {
  const s = new Sheet(FURN.w, FURN.h, 1), L = new Layer(FURN.w, FURN.h), y0 = FOOT - FURN.h;   // the sheet's top in the street
  const Y = (y) => y - y0, X = (x) => x - FURN.x;
  const [t0, t1] = KP.table, seatY = KP.seatFoot - 2;
  // the table: a top of boards, a dark apron, two legs
  L.block(X(t0), Y(162), t1 - t0, 3, WOOD, { body: 4, vary: 0 });
  L.block(X(t0) + 2, Y(165), t1 - t0 - 4, 2, WOOD, { body: 1, vary: 0 });
  for (const lx of [t0 + 3, t1 - 6]) L.block(X(lx), Y(167), 3, FOOT - 167, WOOD, { body: 2, vary: 0 });
  // the blue chair at the end, its back to the right
  const c = KP.chair;
  L.block(X(c - 7), Y(seatY), 16, 3, BLUE, { body: 4, vary: 0 });
  L.block(X(c - 6), Y(seatY + 3), 14, 1, BLUE, { body: 1, vary: 0 });
  for (const lx of [c - 6, c + 6]) L.block(X(lx), Y(seatY + 3), 2, FOOT - seatY - 3, BLUE, { body: 2, vary: 0 });
  L.block(X(c + 5), Y(seatY - 19), 5, 20, BLUE, { body: 3, vary: 0 });                 // the back: a moulded panel
  L.block(X(c + 4), Y(seatY - 20), 7, 3, BLUE, { body: 4, vary: 0 });
  // the bench, in front of the table: a long plank on four legs
  const [b0, b1] = KP.bench;
  L.block(X(b0), Y(seatY), b1 - b0, 3, WOOD, { body: 3, vary: 0 });
  for (const lx of [b0 + 3, b0 + 28, b1 - 30, b1 - 6]) L.block(X(lx), Y(seatY + 3), 3, FOOT - seatY - 3, WOOD, { body: 2, vary: 0 });
  s.paint(0, (px) => {
    L.bake(px);
    // the sticker on the chair's back: a small flower, its colours gone pale
    const sx = X(c + 7), sy = Y(seatY - 13);
    for (const [dx, dy, col] of [[0, -1, 0xe8c8cc], [-1, 0, 0xe8c8cc], [1, 0, 0xe0b8c0], [0, 1, 0xe0b8c0], [0, 0, 0xf0e0a0]]) px.set(sx + dx, sy + dy, col);
    // its plate on the table's end: nasi uduk, the peanut sauce, a piece of tempe, still warm
    plate(px, X(t1 - 14), Y(161), 1);
  });
  return s.flush();
}
/** a plate seen from the side: `k` 1 full, 0.5 half eaten, 0 empty */
function plate(px, x, y, k) {
  for (let i = 0; i < 12; i++) { px.set(x + i, y, i === 0 || i === 11 ? 0xc8c4bc : 0xf4f0e8); if (i > 0 && i < 11) px.set(x + i, y + 1, 0xd8d4cc); }
  if (k <= 0) return;
  const w = k >= 1 ? 8 : 5, ox = k >= 1 ? 2 : 3;
  for (let i = 0; i < w; i++) for (let j = 1; j <= (k >= 1 ? 3 : 2); j++) { if (j === 3 && (i === 0 || i === w - 1)) continue; px.set(x + ox + i, y - j, j === 1 && i > w / 2 ? 0xa8602a : 0xf0ead8); }
  if (k >= 1) { px.set(x + 3, y - 4, 0xf6f2e4); px.set(x + 4, y - 4, 0xf6f2e4); px.set(x + 8, y - 1, 0xc89a48); px.set(x + 9, y - 1, 0xb8823a); px.set(x + 9, y - 2, 0xd8aa58); }
}
function plateSheet() {
  const s = new Sheet(14, 6, 3);
  [1, 0.5, 0].forEach((k, f) => s.paint(f, (px, em, ox) => plate(px, ox + 1, 5, k)));
  return s.flush();
}
/** the washing on the lines over the gang: shirts, a sarong, a towel, small clothes, each in two held swings */
function clothSheets() {
  const out = {};
  LINES.forEach(([a, b, y, sag], li) => {
    const w = b - a + 1, s = new Sheet(w, 24, 4), SEQ = [0, 1, 2, 1];
    const CL = [[0xe8e2d4, 8, 9, 's'], [0x3a6ab0, 7, 13, 'r'], [0xd0484c, 7, 8, 's'], [0xe0b040, 6, 10, 't'], [0x6aa060, 6, 7, 's'], [0x9a4a8a, 7, 12, 'r'], [0xf0d8e0, 5, 6, 's']];
    // four frames: a gust running along the line, each piece leaning downwind a step behind the one before it
    for (let f = 0; f < 4; f++) s.paint(f, (px, em, ox) => {
      let x = 6 + li * 5, n = li * 2;
      while (x < w - 10) {
        const [c, cw, ch, k] = CL[n % CL.length], u = (x + cw / 2) / w, top = Math.round(Math.sin(u * Math.PI) * sag) + 1;
        const L = SEQ[(f + 4 - (n % 4)) % 4];
        for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
          if (k === 's' && j > 3 && (i < 2 || i > cw - 3)) continue;
          if (k === 'r' && j === ch - 1 && i % 2) continue;
          const dx = Math.round(L * Math.pow(j / ch, 1.5));                               // the hem swings, the pegged top holds
          const col = j === 0 ? mix(c, 0xffffff, 0.25) : i === cw - 1 ? mix(c, 0x000000, 0.22) : (k === 'r' && (i + j) % 4 === 0) ? mix(c, 0x000000, 0.3) : (k === 't' && j % 3 === 2) ? mix(c, 0xffffff, 0.2) : c;
          px.set(ox + x + i + dx, top + j, col);
        }
        for (const pin of [x + 1, x + cw - 2]) px.set(ox + pin, top - 1, 0x8a6a4a);
        x += cw + 5 + Math.floor(hash(x, li, 41) * 10); n++;
      }
    });
    out['cloth' + li] = Object.assign(s.flush(), { at: [a, y] });
  });
  return out;
}
/** the chalk start line of a race that never ran, across the road between the two of them: two px of chalk lying on
 * the road, leaning hard (the road seen from the side, its far edge up the screen), worn in places; 3 frames, coming
 * up out of the dirt. It spans only the strip of road above the feet, so it reads as a mark on the ground, not a stick */
function chalkSheet() {
  const s = new Sheet(12, 12, 3), C0 = 0xf2efe6, C1 = 0xcfcabd;
  for (let f = 0; f < 3; f++) s.paint(f, (px, em, ox) => {
    for (let y = 0; y < 12; y++) {
      const x = 9 - Math.floor(y * 3 / 4);
      if (((y * 7 + f * 3) % 9) > 2 + f * 3) continue;                       // worn chalk, less missing each frame
      if ((y * 5) % 11 === 3) continue;                                        // a few gaps that stay
      px.set(ox + x, y, C0); px.set(ox + x + 1, y, C1);
    }
  });
  s.raw = true; return s.flush();
}
/** the race number off the runner's shirt: a square of white cloth with 27 on it in black, and the four pins */
function bibSheet() {
  const s = new Sheet(13, 9, 1);
  s.paint(0, (px) => {
    for (let j = 0; j < 9; j++) for (let i = 0; i < 13; i++) px.set(i, j, j === 8 || i === 12 ? 0xc8c4b8 : 0xf4f2ea);
    for (const [x, y] of [[1, 1], [11, 1], [1, 7], [11, 7]]) px.set(x, y, 0xa8a8b0);
    stamp(px, '27', 3, 2, 0x16141a);
  });
  s.raw = true; return s.flush();
}
// ---- the fight's marks, after pixelcore's rules: whole px, clusters of 2 or more, lit from the upper left like
// everything else, a few frames held; what flashes is a real light too (the room's lights() reads B.fx) ----------------
/** dust kicked up where a foot pushes off or a body is stopped: clumps of 2 x 2 and 3 x 2, each with a lit top and a
 * shaded lower right, thrown back (to the left as drawn; flipped for a kick to the right), rising and thinning; 4 frames */
const DUST = [0xe0d4b8, 0xc4b698, 0x9a8e76];
export const FXN = { puff: 4, hit: 4, guard: 3, flake: 4, ring: 4 };
function puffSheet() {
  const s = new Sheet(22, 12, 4);
  // each clump: where it starts, which way it goes per frame, its size; frame by frame some go
  const C = [[11, 9, -2, -1, 3, 2], [13, 9, -1, -1, 2, 2], [9, 10, -3, 0, 3, 2], [14, 10, 1, -1, 2, 2], [7, 10, -3, -1, 2, 2], [12, 8, -1, -2, 2, 2]];
  for (let f = 0; f < 4; f++) s.paint(f, (px, em, ox) => {
    C.forEach(([x, y, dx, dy, w, h], k) => {
      if (f >= 2 && k % 2 === f - 2) return;                     // thinning: alternate clumps gone
      if (f === 3 && k > 3) return;
      const cx = x + dx * f, cy = y + Math.round(dy * f * 0.8), ww = f === 3 ? 2 : w;
      for (let j = 0; j < h; j++) for (let i = 0; i < ww; i++) {
        const tone = j === 0 && i < ww - 1 ? 0 : i === ww - 1 || j === h - 1 ? 2 : 1;
        px.set(ox + cx + i, cy + j, DUST[Math.min(2, tone + (f === 3 ? 1 : 0))]);
      }
    });
  });
  s.raw = true; return s.flush();
}
/** where a push lands: a hot core, streaks driven the way the blow went (to the right as drawn), then a broken
 * crescent and two sparks thrown on, then specks; the first two frames glow (bloom does the halo) */
function hitSheet() {
  const s = new Sheet(19, 15, 4), W0 = 0xfffbf0, W1 = 0xffe6b0, W2 = 0xf2b060, W3 = 0xb8763a;
  for (let f = 0; f < 4; f++) s.paint(f, (px, em, ox) => {
    const P = (x, y, c, e) => { px.set(ox + x, y, c); if (e) em.set(ox + x, y, e); };
    const cx = 7, cy = 7;
    if (f === 0) {
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) P(cx + i, cy + j, Math.abs(i) + Math.abs(j) > 1 ? W1 : W0, 0xc0a070);
      for (const [dy, len] of [[0, 6], [-3, 4], [3, 4]]) for (let k = 2; k < 2 + len; k++) P(cx + k, cy + dy + Math.round(dy * k / 8), k < 4 ? W0 : W1, 0x806040);
      for (const [dx, dy] of [[-2, -2], [-2, 2]]) P(cx + dx, cy + dy, W1);
    } else if (f === 1) {
      for (let a = -5; a <= 5; a++) { if (a === -1 || a === 2) continue; const t = a / 6, x = cx + 2 + Math.round(Math.cos(t) * 5), y = cy + Math.round(Math.sin(t) * 6); P(x, y, W1, 0x604020); P(x - 1, y, W2); }
      for (let k = 7; k < 11; k++) P(cx + k, cy, W1, 0x402810);
      P(cx, cy, W1); P(cx + 1, cy, W2);
    } else if (f === 2) {
      for (const [x, y] of [[cx + 9, cy - 4], [cx + 10, cy + 3], [cx + 6, cy - 6]]) { P(x, y, W2); P(x + 1, y, W3); }
      for (const [x, y] of [[cx + 4, cy - 2], [cx + 5, cy + 2]]) P(x, y, W3);
    } else {
      for (const [x, y] of [[cx + 11, cy - 5], [cx + 12, cy + 4]]) { P(x, y, W3); P(x + 1, y + 1, W3); }
    }
  });
  s.raw = true; return s.flush();
}
/** forearms taking a blow: a cool crescent in front of them (open to the left as drawn), breaking into three bits
 * pushed outward, then two glints; the first frame glows */
function guardSheet() {
  const s = new Sheet(12, 24, 3), C0 = 0xf0f8ff, C1 = 0xa8d0f0, C2 = 0x5a8ac0;
  for (let f = 0; f < 3; f++) s.paint(f, (px, em, ox) => {
    const P = (x, y, c, e) => { px.set(ox + x, y, c); if (e) em.set(ox + x, y, e); };
    for (let y = -10; y <= 10; y++) {
      const t = y / 11, x = 3 + Math.round((1 - t * t) * 4) + f * 2;
      if (f === 1 && (Math.abs(y) === 3 || Math.abs(y) === 4 || Math.abs(y) === 8)) continue;
      if (f === 2 && Math.abs(y) % 7 !== 3) continue;
      const c = f === 0 ? (Math.abs(y) < 7 ? C0 : C1) : f === 1 ? C1 : C2;
      P(x, 12 + y, c, f === 0 ? 0x2a4a70 : f === 1 ? 0x14243a : 0); P(x - 1, 12 + y, f === 0 ? C1 : C2);
    }
  });
  s.raw = true; return s.flush();
}
/** a flake coming off someone fading: 2 x 2 of pale, a lit corner, going to one px and gone */
function flakeSheet() {
  const s = new Sheet(2, 2, 4), T = [[0xfff8e8, 0xf0e4c8, 0xe0d0b0], [0xf6ecd4, 0xe4d6b8, 0xd0c09e], [0xe4d8bc, 0xd0c2a2, 0]];
  for (let f = 0; f < 4; f++) s.paint(f, (px, em, ox) => {
    if (f === 3) { px.set(ox, 0, 0xd8ccb0); return; }
    const [a, b, c] = T[f];
    px.set(ox, 0, a); px.set(ox + 1, 0, b); px.set(ox, 1, b); if (c) px.set(ox + 1, 1, c);
    if (f === 0) em.set(ox, 0, 0x403420);
  });
  s.raw = true; return s.flush();
}
/** a sarung over a sleeper on the bench: checks of dark red and blue, folded at the top */
function sarungSheet() {
  const s = new Sheet(30, 8, 1);
  s.paint(0, (px) => {
    for (let j = 0; j < 8; j++) for (let i = 0; i < 30; i++) {
      if (j < 3 && (i < 2 || i > 27)) continue;
      const chk = ((i >> 2) + (j >> 1)) % 2, stripe = i % 4 === 0;
      px.set(i, j, j === 0 ? 0xb85a4a : stripe ? 0x2a3a6a : chk ? 0x8a2e2a : 0x6a2426);
    }
  });
  return s.flush();
}

/** a terrace lamp: a bulb under a little zinc shade, off (frame 0) and on (frame 1, it glows: bloom does the halo) */
function bulbSheet() {
  const s = new Sheet(7, 8, 2);
  for (let f = 0; f < 2; f++) s.paint(f, (px, em, ox) => {
    px.set(ox + 3, 0, 0x2a2a2e); px.set(ox + 3, 1, 0x2a2a2e);
    for (let i = 0; i < 7; i++) px.set(ox + i, 2, i < 3 ? 0x9aa0a6 : 0x6a7076);
    for (let i = 1; i < 6; i++) px.set(ox + i, 3, 0x4a5056);
    const on = f === 1;
    for (const [x, y] of [[2, 4], [3, 4], [4, 4], [2, 5], [3, 5], [4, 5], [3, 6]]) { px.set(ox + x, y, on ? (x === 2 && y === 4 ? 0xfffbe8 : 0xffe6a0) : (x === 2 && y === 4 ? 0xe8e4dc : 0xb8b4aa)); if (on) em.set(ox + x, y, 0xffd890); }
  });
  return s.flush();
}
/** a window lit from inside: warm glass, the two curtains dark against it, the mullion; it glows */
function winlitSheet() {
  const s = new Sheet(14, 12, 1);
  s.paint(0, (px, em) => {
    for (let j = 0; j < 12; j++) for (let i = 0; i < 14; i++) {
      const cur = i < 2 || i > 11, mull = i === 7;
      const c = mull ? 0x8a7458 : cur ? (j % 3 === 0 ? 0xb06a3a : 0xc87a44) : j > 8 ? 0xf0c070 : j < 2 ? 0xffe8b0 : 0xf8d890;
      px.set(i, j, c); if (!cur && !mull) em.set(i, j, j > 8 ? 0x805a20 : 0xa07a38);
    }
  });
  return s.flush();
}
/** the wall clock's pendulum behind its glass: a brass bob on a rod, swinging in four held steps */
function pendSheet() {
  const s = new Sheet(7, 9, 4), SW = [-2, -1, 1, 2];
  for (let f = 0; f < 4; f++) s.paint(f, (px, em, ox) => {
    const d = SW[[0, 1, 3, 2][f]];
    for (let k = 0; k < 6; k++) px.set(ox + 3 + Math.round(d * k / 8), k, 0x9a8a5a);
    const bx = ox + 3 + Math.round(d * 6 / 8);
    for (const [x, y, c] of [[-1, 6, 0xf0d070], [0, 6, 0xe0b850], [1, 6, 0xb08a30], [-1, 7, 0xd8b048], [0, 7, 0xc09a38], [1, 7, 0x8a6a20], [0, 8, 0x8a6a20]]) px.set(bx + x, y, c);
  });
  return s.flush();
}
/** the serbet in Nek Sumi's hand as she swats: white cotton with red checks; 4 frames: raised behind her, whipped over,
 * snapping flat at the end of the swing, falling slack (drawn facing right) */
function serbetSheet() {
  // Nek Sumi swats from the road, a seated child's head well above her hand, so the cloth does the reach: held by a
  // corner it hangs back from the hand (0), lags below the rising hand (1), cracks up and over onto the back of the head (2), falls
  // slack (3). The hand at (5, 22) in every frame. A checked red and white cotton three px thick, a dark edge round
  // it; the light side up and to the left
  const s = new Sheet(SB.w, SB.h, 4), W0 = 0xf6f2ea, W1 = 0xd8d0c2, R0 = 0xd04a3e, R1 = 0x9a2e2a, O = 0x3a2426, H = 0x8a5a44;
  const [hx, hy] = SB.hand;
  const spine = [
    [[0, 0], [-1, 1], [-1, 2], [-2, 3], [-2, 4], [-2, 5], [-3, 6], [-3, 7]],                                   // hanging back
    [[0, 0], [0, 1], [0, 2], [1, 4], [1, 5], [2, 6], [2, 7], [3, 8]],                                      // the hand flies up, the cloth lags below it
    [[0, 0], [0, -1], [0, -2], [1, -4], [1, -5], [1, -6], [2, -8], [2, -9], [2, -10], [3, -12], [3, -13], [4, -14], [5, -15], [6, -15], [7, -14]],   // cracked over
    [[0, 0], [1, 1], [1, 2], [1, 3], [2, 4], [2, 5], [2, 6]],                                                 // slack
  ];
  spine.forEach((sp, f) => s.paint(f, (px, em, ox) => {
    const cells = new Map();
    sp.forEach(([x, y], i) => {
      if (i === 0) return;
      const [nx, ny] = sp[Math.min(sp.length - 1, i + 1)], [px0, py0] = sp[i - 1], across = Math.abs(nx - px0) > Math.abs(ny - py0);
      for (let k = 0; k < 3; k++) { const cx = hx + x + (across ? 0 : k - 1), cy = hy + y + (across ? k - 1 : 0); cells.set(cx + ',' + cy, [cx, cy, i, k]); }
    });
    if (f === 2) for (const [x, y] of [[8, -13], [8, -12], [9, -12]]) cells.set((hx + x) + ',' + (hy + y), [hx + x, hy + y, 15, 1]);   // the end flops down
    for (const [x, y] of cells.values()) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + dx) + ',' + (y + dy); if (!cells.has(k) && !(x + dx === hx && y + dy === hy)) px.set(ox + x + dx, y + dy, O); }
    for (const [x, y, i, k] of cells.values()) { const red = ((i >> 1) + k) % 2 === 0, lit = k === 0; px.set(ox + x, y, red ? (lit ? R0 : R1) : (lit ? W0 : W1)); }
    px.set(ox + hx, hy, H); px.set(ox + hx, hy - 1, H);                                // the fingers round it
  }));
  s.raw = true; return s.flush();
}
/** the serbet's cell and where the hand holds it */
export const SB = { w: 18, h: 33, hand: [6, 22] };
/** the pink envelope: 4 frames turning over in the wind (face, edge, back with the flap, edge); frame 4 lying flat */
function letterSheet() {
  const s = new Sheet(9, 7, 5), P0 = 0xf8c8d8, P1 = 0xe8a0b8, P2 = 0xc87894, O = 0x6a3a4a;
  for (let f = 0; f < 5; f++) s.paint(f, (px, em, ox) => {
    const put = (x, y, c) => px.set(ox + x, y, c);
    if (f === 1 || f === 3) { for (let i = 1; i < 8; i++) { put(i, 3, i < 4 ? P0 : P1); put(i, 4, P2); } put(0, 3, O); put(8, 4, O); return; }
    const h = f === 4 ? 4 : 6, y0 = f === 4 ? 3 : 0;
    for (let j = 0; j < h; j++) for (let i = 0; i < 9; i++) {
      const edge = i === 0 || i === 8 || j === 0 || j === h - 1;
      put(i, y0 + j, edge ? (i === 0 || j === 0 ? P1 : P2) : P0);
    }
    if (f === 2) for (let i = 1; i < 8; i++) put(i, y0 + Math.min(h - 2, Math.abs(i - 4) < 4 ? 4 - Math.abs(i - 4) : 1) - 0, P2);
    if (f === 0) { for (let i = 2; i < 6; i++) put(i, y0 + 3, 0x8a5a6a); put(6, y0 + 1, 0xd04a5a); put(7, y0 + 1, 0xd04a5a); }
  });
  s.raw = true; return s.flush();
}
/** the ditch's ripples running out from under the bridge: pale dashes moving with the water, 4 frames */
function rippleSheet() {
  const w = KP.bridge[1] - KP.bridge[0], s = new Sheet(w, 11, 4);
  for (let f = 0; f < 4; f++) s.paint(f, (px, em, ox) => {
    for (let k = 0; k < 9; k++) {
      const y = 1 + (k * 5) % 10, x = (Math.floor(hash(k, 3, 7) * w) + f * 2) % w;
      for (let i = 0; i < 3; i++) if (x + i < w) px.set(ox + x + i, y, i === 0 ? 0x9ab8bc : 0x7a9aa0);
    }
  });
  s.raw = true; return s.flush();
}
/** a perfect guard: a bright ring bursting outward from the forearms, 4 frames, glowing */
function ringSheet() {
  const s = new Sheet(24, 24, 4), C = [0xffffff, 0xd8f0ff, 0x9ac8f0, 0x5a8ac0];
  for (let f = 0; f < 4; f++) s.paint(f, (px, em, ox) => {
    const r = 3 + f * 3;
    for (let a = 0; a < 48; a++) {
      if (f >= 2 && a % 4 === (f === 2 ? 1 : 0)) continue;
      if (f === 3 && a % 2) continue;
      const t = a / 48 * Math.PI * 2, x = 12 + Math.round(Math.cos(t) * r), y = 12 + Math.round(Math.sin(t) * r);
      px.set(ox + x, y, C[f]); if (f < 2) em.set(ox + x, y, f === 0 ? 0x6080a0 : 0x304860);
    }
  });
  s.raw = true; return s.flush();
}
/** stars circling the head of someone dazed: three 2 px stars going round, 4 frames */
function dizzySheet() {
  const s = new Sheet(16, 7, 4);
  for (let f = 0; f < 4; f++) s.paint(f, (px, em, ox) => {
    for (let k = 0; k < 3; k++) {
      const t = (k / 3 + f / 12) * Math.PI * 2, x = 7 + Math.round(Math.cos(t) * 6), y = 3 + Math.round(Math.sin(t) * 2);
      const front = Math.sin(t) > 0;
      px.set(ox + x, y, front ? 0xfff0a0 : 0xc8b060); px.set(ox + x + 1, y, front ? 0xe8c850 : 0xa08a40);
      if (front) px.set(ox + x, y - 1, 0xfff8d0);
    }
  });
  s.raw = true; return s.flush();
}
/** on the table in the evening: a glass of hot tea (frame 0), the folded sarung (frame 1), the food cover over the blue
 * chair's plate (frame 2) */
function tableSheet() {
  const s = new Sheet(16, 9, 3);
  s.paint(0, (px, em, ox) => {
    for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) px.set(ox + 6 + i, 3 + j, j === 0 ? 0xd8e4e8 : i === 0 ? 0xc87a3a : i === 3 ? 0x8a4a20 : j < 2 ? 0xd8904a : 0xb0662a);
    px.set(ox + 10, 4, 0xb8c4c8); px.set(ox + 10, 5, 0xb8c4c8);
  });
  s.paint(1, (px, em, ox) => {
    for (let j = 0; j < 4; j++) for (let i = 0; i < 14; i++) { const chk = ((i >> 2) + (j >> 1)) % 2; px.set(ox + 1 + i, 5 + j, j === 0 ? 0xb85a4a : i % 4 === 0 ? 0x2a3a6a : chk ? 0x8a2e2a : 0x6a2426); }
  });
  s.paint(2, (px, em, ox) => {
    for (let j = 0; j < 7; j++) for (let i = -7; i <= 7; i++) {
      if (Math.abs(i) > 2 + j * 0.9) continue;
      px.set(ox + 8 + i, 2 + j, j === 0 ? 0x9a6a3a : (i + j) % 3 === 0 ? 0x8a5a2a : i < 0 ? 0xc8945a : 0xa87440);
    }
  });
  return s.flush();
}

let OPT = {};
/** opt.upikArt: the user's drawing for Upik's wall is there (assets/drawings/), so the crayon one is not painted */
export function kampung(opt = {}) {
  OPT = opt;
  const r = rng(77), sky = paintClouds(), mtn = paintMountains(r), back = street(), cats = catSheet();
  const CATS = [[KP.counter[0] - 14, FOOT - 12, 0, false], [KP.ronda[0] + 6, 149, 2, false], [KP.warung[0] + 60, 72, 2, true], [KP.chair + 14, FOOT - 13, 2, true], [KP.wall[0] + 40, 86, 0, false], [KP.gang - 40, FOOT - 13, 2, false]];
  return {
    id: 'kampung', w: W, enter: 30, preset: 'natural', exitR: W - 40,
    look: { ambient: [0.9, 0.92, 0.94], key: [1.0, 0.9, 0.72], keyAmt: 0.3, body: 1 },
    layers: [
      { name: 'clouds', ...sky, parallax: 0.06, y: 0, depth: 0.985, flag: FLAG.sky, drift: 2.5, clouds: true },
      { name: 'mountains', ...mtn, parallax: 0.12, y: 0, depth: 0.9, flag: FLAG.world },
      { name: 'far', ...far(), parallax: 0.45, y: 0, depth: 0.6, flag: FLAG.world },
      { name: 'back', ...back, parallax: 1, y: 0, depth: 0.21, flag: FLAG.world },
      { name: 'floor', ...ground(), parallax: 1, y: FLOOR_Y, depth: 0.2, flag: FLAG.ground },
      { name: 'front', ...front(), parallax: 1.25, y: 0, depth: 0.02, flag: FLAG.foliage, sway: 0.8, front: true },
    ],
    casters: [{ kind: 'tree', x0: KP.tree - 40, x1: KP.tree + 40, top: 90, foot: 110 }],
    // at dusk and at night: the warung's bulb, the pos ronda's, the clock tower faintly; by day nothing but the sun
    lights(t, S) {
      const B = S.b2, L = [], seen = (x) => x > S.cam - 90 && x < S.cam + VIEW_W + 90;
      // a blow landing lights the faces near it for a moment: warm for a hit, cool for a guard, white for a perfect one
      for (const p of B?.fx ?? []) { const a = S.t - p.t0; if (a < 0 || a > 0.12 || (p.kind !== 'hit' && p.kind !== 'guard' && p.kind !== 'ring')) continue; const k = 1 - a / 0.12; L.push({ x: p.x, y: p.y, z: 26, color: p.kind === 'hit' ? [0.8 * k, 0.6 * k, 0.36 * k] : p.kind === 'ring' ? [0.8 * k, 0.9 * k, 1.0 * k] : [0.36 * k, 0.52 * k, 0.8 * k], radius: p.kind === 'ring' ? 44 : 30, channel: 0 }); }
      // the evening: the terrace lamps and the windows that have come on, each a small warm light on what is under it
      const lit = B?.night ? ORDER.length : B?.lit ?? 0;
      for (let k = 0; k < lit; k++) {
        const g = GLOW[ORDER[k]]; if (!seen(g.x) || g.kind === 'warung') continue;
        if (g.kind === 'lamp') L.push({ x: g.x, y: g.y + 6, z: 16, color: [0.95, 0.72, 0.42], radius: 56, channel: 0 });
        else L.push({ x: g.x + g.w / 2, y: g.y + g.h, z: 10, color: [0.5, 0.36, 0.2], radius: 30, channel: 0, soft: true });
      }
      if (B?.senter) L.push({ x: B.senter.x + B.senter.dir * 26, y: FOOT - 4, z: 8, color: [0.9, 0.9, 0.8], radius: 40, channel: 0 });
      if (!B?.lamps) return L;
      const k = Math.floor(t * 12), fl = 0.93 + 0.07 * Math.abs(Math.sin(k * 91.7) * 43758.5453 % 1);
      return [...L,
        { x: KP.warung[0] + 132, y: 110, z: 24, color: [1.15 * fl, 0.82 * fl, 0.48 * fl], radius: 150, channel: 1 },
        { x: (KP.ronda[0] + KP.ronda[1]) / 2 + 8, y: 125, z: 20, color: [1.0, 0.76, 0.44], radius: 90, channel: 0 },
      ];
    },
    lampEmis(t, S) { return S?.b2?.lamps ? 1 : 0.25; },
    props: [], npcs: [],
    sheets: { cat: cats, steam: steamSheet(), furn: furnSheet(), plate: plateSheet(), bib: bibSheet(), chalk: chalkSheet(), puff: puffSheet(), hit: hitSheet(), guard: guardSheet(), flake: flakeSheet(), sarung: sarungSheet(),
      bulb: bulbSheet(), winlit: winlitSheet(), pend: pendSheet(), serbet: serbetSheet(), letter: letterSheet(), ripple: rippleSheet(), ring: ringSheet(), dizzy: dizzySheet(), table: tableSheet(),
      ...clothSheets(), ...Object.fromEntries(starSheet().map((s, i) => ['stars' + i, s])) },
    dyn(S, t) {
      const B = S.b2 ?? {}, D = [], wt = S.windT ?? t;
      const sk = B.night ? 3 : B.eve > 0.3 ? Math.min(3, Math.floor((B.eve - 0.3) / 0.7 * 4)) : -1;
      if (sk >= 0) D.push({ sheet: 'stars' + sk, frame: Math.floor(t * 2.5) % 4, x: Math.round(S.cam - S.cam * 0.08), y: 0, first: true, depth: 0.99, flag: FLAG.sky });
      // the washing sways on the wind in held steps, each line on its own beat
      LINES.forEach(([a, , y], i) => D.push({ sheet: 'cloth' + i, frame: Math.floor(wt * 2.4 + i * 1.3) % 4, x: a, y: y - 1 }));
      if (!B.night) D.push({ sheet: 'steam', frame: Math.floor(t * 5) % 3, x: KP.stove - 4, y: 108 });
      D.push({ sheet: 'furn', frame: 0, x: FURN.x, y: FOOT - FURN.h });
      // the wall clock's pendulum swings (the hands stay at seven); the ditch runs under the bridge
      D.push({ sheet: 'pend', frame: Math.floor(t * 4) % 4, x: KP.warung[0] + 143, y: 111 });
      D.push({ sheet: 'ripple', frame: Math.floor(t * 5) % 4, x: KP.bridge[0], y: FLOOR_Y + DECK + 3 });
      // terrace lamps (off by day) and the windows that are lit
      { const lit = B.night ? ORDER.length : B.lit ?? 0;
        ORDER.forEach((gi, k) => { const g = GLOW[gi], on = k < lit;
          if (g.kind === 'lamp') D.push({ sheet: 'bulb', frame: on ? 1 : 0, x: g.x - 3, y: g.y });
          else if (g.kind === 'win' && on) D.push({ sheet: 'winlit', frame: 0, x: g.x, y: g.y }); }); }
      // the evening table: tea, the folded sarung; the cover over the blue chair's plate
      if (B.tea) D.push({ sheet: 'table', frame: 0, x: KP.seat.hero - 4, y: 153 });
      if (B.sarungFold) D.push({ sheet: 'table', frame: 1, x: KP.seat.hero + 6, y: 153 });
      if (B.tudung) D.push({ sheet: 'table', frame: 2, x: KP.table[1] - 16, y: 153 });
      if (OPT.upikArt) D.push({ sheet: 'upikArt', frame: 0, x: KP.wall[0] + 4, y: 122 });
      if (B.plate != null) D.push({ sheet: 'plate', frame: B.plate, x: B.plateAt ? Math.round(B.plateAt.x) - 7 : KP.seat.hero + 6, y: B.plateAt ? Math.round(B.plateAt.y) : 157, front: !!B.plateAt && !B.plateAt.behind, under: B.plateAt?.behind ? 'sumi' : undefined });
      // six cats at least: asleep under the counter, on the pos ronda (its far end, clear of Pak Ronda; behind whoever walks by), on the awning, by the blue chair, on the gable,
      // by the gang. Night: they are elsewhere, but two
      CATS.forEach(([x, y, f, flip], i) => { if (B.night && i % 3) return; const sit = f === 2; D.push({ sheet: 'cat', frame: sit ? 2 + (Math.floor(t * 0.6 + i) % 5 === 0 ? 1 : 0) : Math.floor(t * 0.8 + i) % 2, x, y, flip }); });
      // the serbet in Nek Sumi's hand, the pink letter (flying, caught on the fence, in a hand), the runner's envelopes
      if (B.serbet) D.push({ sheet: 'serbet', frame: B.serbet.f, x: Math.round(B.serbet.x) - (B.serbet.flip ? SB.w - 1 - SB.hand[0] : SB.hand[0]), y: Math.round(B.serbet.y) - SB.hand[1], front: true, flip: B.serbet.flip });
      if (B.letter) D.push({ sheet: 'letter', frame: B.letter.f, x: Math.round(B.letter.x) - 4, y: Math.round(B.letter.y), front: true });
      for (const sh of B.shots ?? []) D.push({ sheet: 'letter', frame: sh.pop ? 4 : Math.floor((S.t - sh.t0) * 14) % 4, x: Math.round(sh.x) - 4, y: Math.round(sh.y), front: true });
      if (B.dizzy) D.push({ sheet: 'dizzy', frame: Math.floor(t * 10) % 4, x: Math.round(B.dizzy.x) - 8, y: B.dizzy.y, front: true });
      if (B.chalk) D.push({ sheet: 'chalk', frame: Math.min(2, Math.floor((S.t - B.chalk.t0) * 3)), x: Math.round(B.chalk.x) - 6, y: FOOT - 11 });
      if (B.bib) D.push({ sheet: 'bib', frame: 0, x: Math.round(B.bib.x) - 6, y: B.bib.y ?? FOOT - 6, front: true });
      // the fight's marks, each held a step (12 a second), and flakes riding the wind up, a whole px per step
      for (const p of B.fx ?? []) {
        if (p.kind === 'flake') {
          const k = Math.floor((S.t - p.t0) * 8); if (k < 0 || k >= 14) continue;
          D.push({ sheet: 'flake', frame: Math.min(3, k >> 2), x: Math.round(p.x + k * p.vx + Math.floor((wt * 2 + p.ph) % 2)), y: Math.round(p.y - k * p.vy), front: true });
          continue;
        }
        const a = Math.floor((S.t - p.t0) * 12);
        if (a < 0 || a >= FXN[p.kind]) continue;
        if (p.kind === 'ring') { D.push({ sheet: 'ring', frame: a, x: Math.round(p.x) - 12, y: Math.round(p.y) - 12, front: true }); continue; }
        const half = p.kind === 'hit' ? 7 : p.kind === 'guard' ? 3 : 11, top = p.kind === 'guard' ? 12 : p.kind === 'hit' ? 7 : 12;   // a puff's y is the ground
        D.push({ sheet: p.kind, frame: a, x: Math.round(p.x) - (p.flip ? (p.kind === 'hit' ? 11 : p.kind === 'guard' ? 8 : 10) : half), y: Math.round(p.y) - top, front: true, flip: p.flip });
      }
      if (B.sarung) D.push({ sheet: 'sarung', frame: 0, x: B.sarung.x, y: B.sarung.y, front: true });
      return D;
    },
    floor: 'street',
  };
}

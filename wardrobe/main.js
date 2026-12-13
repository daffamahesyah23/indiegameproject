// @ts-check
// ZABUZA: the wardrobe. A character-customise screen over a lit pixelcore room at night (stone wall, a wardrobe,
// a standing mirror, a moonlit window, a brass wall lantern). The characters are the user's own sprites (sprites/*.png,
// the game's atlases), drawn on the UI layer 1 art px = 1 px and recoloured by palette swap: each customisable group
// keeps the sprite's own value steps and takes a new hue, so the user's shading survives every option.
//   hair    6 colours (the sprite's own + 5); the hairstyle is the sprite's own (no style to choose, at the user's word)
//   skin    6 tones
//   outfit  none to choose: everyone wears Outfit 1 (the sprite's own), at the user's word; the other outfits' data stays
// The figure stands in its idle (a breath, a blink): no animation preview to browse. PLAY saves the look and opens the
// prologue (../prolog/), which also offers these same choices after the name, through this module imported headless.
// URL: ?sex=male · ?color=0..5 · ?skin=0..5
import { createApp, setFrame, withUrlEnv, bakeScene, blockoutScene, buildPalette, registerPalette, hexToLinear, mixRamps,
  rampFrom, Z, createUiTheme, createUiHits, createUiMock, panel, divider, uiText, drawButton, drawPointer, FONT_BOLD, FONT_TINY } from './engine/pixelcore.js';
// URLs from this module, not from the page: the prologue imports this file headless (globalThis.__wardrobeHeadless)
// to bake the look it lets the player choose, from its own page
const here = (/** @type {string} */ u) => new URL(u, import.meta.url).href;
const HEADLESS = !!(/** @type {any} */ (globalThis).__wardrobeHeadless);
const [plan, ANIMS] = await Promise.all(['./plan.json', './sprites/anims.json'].map(async (u) => (await fetch(here(u))).json()));

const [W, H] = plan.size;
setFrame(W, H);
const QS = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams('');
const B = blockoutScene(plan, { view: [W, H] });             // the env (key, fill, haze) from the brief; the art is painted below

// ---- the room's ramps, dark → light -------------------------------------------------------------------------------
const STONE = [0x221e28, 0x302a36, 0x3e3746, 0x4c4456, 0x5c5368, 0x6e647c];
const WOOD = [0x24140e, 0x361f14, 0x4c2c1c, 0x643c26, 0x7e5032, 0x9a6640];
const GLASS = [0x0c1424, 0x14223a, 0x1e3250, 0x2c4668, 0x405e84, 0x6a86aa];
const BRASS = [0x4a3012, 0x7a5420, 0xb08430, 0xe0b850];
const RUG = [0x2e0c12, 0x48141c, 0x641e26, 0x822c30, 0xa0403a];
const DRAPE = [0x1a0a10, 0x2a1018, 0x3c1822, 0x52222e, 0x6a2e3a];
const FLAME = [0xffa040, 0xffd070, 0xfff0c0];
const MOON = 0xdce6f6, WAX = 0xe8dcc0, AMBER = 0xc07a30, TALLOW = 0xd8c8a0;
const LAMP_C = hexToLinear(0xffb060), MOON_C = hexToLinear(0x8aa8ff);
const lit = mixRamps([STONE, WOOD, RUG], [LAMP_C.map((v) => v * 1.1), MOON_C.map((v) => v * 0.45)], { fill: B.env.ambient?.near });
registerPalette('room', buildPalette({ ramps: [STONE, WOOD, GLASS, BRASS, RUG, DRAPE, FLAME, ...lit], colors: [MOON, WAX, AMBER, TALLOW] }));
const ENV = withUrlEnv({ ...B.env, palette: 'room', bloom: { halo: 0 }, lights: { dither: 0.02 } });

// fixed places (px of the 320 × 180 frame)
const FLOOR = 152;                                           // the wall's foot (the floor starts here)
const FEET = 156;                                            // the character's foot line, on the rug
const HERO_X = 80;                                           // the character's centre
const GLASS_R = { x: 113, y: 58, w: 21, h: 86 };             // the mirror's glass
const SCONCE = { x: 100, y: 71 };

/** a deterministic hash 0..1 */
const h01 = (/** @type {number} */ a, /** @type {number} */ b) => { let n = (a * 374761393 + b * 668265263) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

// ---- the room, baked once ------------------------------------------------------------------------------------------
/** @param {any} P PixelBuf @param {number} x @param {number} y @param {number} c @param {number} z @param {number} [nx] @param {number} [ny] @param {number} [emis] */
function px(P, x, y, c, z, nx = 0, ny = 0, emis = 0, ztest = true) { P.brush({ z, nx, ny, emis, occ: 0, ztest }); P.put(x, y, c); }
/** a raised block: bevelled edges the lamp can catch @param {any} P */
function block(P, x0, y0, w, h, c, z, edge = 0.6, cEdge = c) {
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    const l = x === x0, r = x === x0 + w - 1, t = y === y0, b = y === y0 + h - 1;
    px(P, x, y, t || l ? cEdge : c, z, l ? -edge : r ? edge : 0, t ? -edge : b ? edge : 0);
  }
}
/** a recessed panel: the edges face inward */
function recess(P, x0, y0, w, h, c, cShade, z) {
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    const l = x === x0, r = x === x0 + w - 1, t = y === y0, b = y === y0 + h - 1;
    px(P, x, y, t || l ? cShade : c, z + 0.004, l ? 0.6 : r ? -0.6 : 0, t ? 0.6 : b ? -0.6 : 0);
  }
}

const paintRoom = { name: 'room', paint(/** @type {any} */ ctx) {
  const P = ctx.layers.surface;
  // the back wall: stone in courses, each block its own tone, bevelled so the candle rakes across it
  for (let y = 0; y < FLOOR - 6; y++) {
    const row = Math.floor(y / 10), ry = y % 10, off = (row % 2) * 11;
    for (let x = 0; x < W; x++) {
      const k = Math.floor((x + off) / 22), rx = (x + off) % 22, bw = 22;
      if (ry === 9 || rx === 0) { px(P, x, y, STONE[1], Z.WALL); continue; }      // mortar
      const v = h01(row, k), c = STONE[v < 0.3 ? 2 : v < 0.8 ? 3 : 4];
      const chip = h01(row * 31 + Math.floor(rx / 3), k * 7 + Math.floor(ry / 3)) > 0.93 && rx > 2 && ry > 1 && ry < 8;
      px(P, x, y, chip ? STONE[2] : (ry === 0 ? STONE[Math.min(5, STONE.indexOf(c) + 1)] : c), Z.WALL,
        rx === 1 ? -0.5 : rx === bw - 1 ? 0.5 : 0, ry === 0 ? -0.6 : ry === 8 ? 0.5 : 0);
    }
  }
  // skirting board
  for (let x = 0; x < W; x++) for (let y = FLOOR - 6; y < FLOOR; y++) px(P, x, y, y === FLOOR - 6 ? WOOD[3] : WOOD[1], Z.WALL - 0.004, 0, y === FLOOR - 6 ? -0.8 : 0);
  // the floor: boards that widen toward the viewer, grain in short runs
  let y = FLOOR, pi = 0;
  while (y < H) {
    const bh = 3 + pi, seamOff = Math.floor(h01(pi, 3) * 40);
    for (let yy = y; yy < Math.min(H, y + bh); yy++) {
      const z = Z.SURFACE + 0.06 - (yy - FLOOR) / (H - FLOOR) * 0.08;
      for (let x = 0; x < W; x++) {
        const seam = (x + seamOff) % 54 === 0, top = yy === y;
        const g = h01(Math.floor((x + seamOff) / 6), yy * 5) > 0.82;
        const c = seam || top ? WOOD[1] : g ? WOOD[2] : WOOD[pi % 2 ? 3 : 2];
        px(P, x, yy, c, z, 0, -0.85);
      }
    }
    y += bh; pi++;
  }
  // the rug under the character: a red runner with a gold border and a diamond row
  const rcx = HERO_X, rcy = 157, rx = 36, ry = 6;
  for (let yy = rcy - ry; yy <= rcy + ry; yy++) for (let x = rcx - rx; x <= rcx + rx; x++) {
    const d = ((x - rcx) / rx) ** 2 + ((yy - rcy) / ry) ** 2;
    if (d > 1) continue;
    const z = Z.SURFACE + 0.06 - (yy - FLOOR) / (H - FLOOR) * 0.08 - 0.004;
    const border = d > 0.72, rim = d > 0.9;
    const dia = Math.abs((x - rcx) % 10) + Math.abs(yy - rcy) * 2 < 4 && !border;
    px(P, x, yy, rim ? RUG[1] : border ? BRASS[1] : dia ? RUG[4] : RUG[yy < rcy ? 3 : 2], z, 0, -0.85);
  }
  // the window: an arched opening in a stone surround, a night sky, a moon, lead mullions, a sill
  const wx0 = 60, wx1 = 92, wy0 = 18, wy1 = 70, wcx = 76, wcy = 34, wr = 16;
  for (let yy = wy0 - 3; yy <= wy1 + 3; yy++) for (let x = wx0 - 3; x <= wx1 + 3; x++) {
    const inArch = (q) => (yy >= wcy ? Math.abs(x - wcx) <= wr + q : (x - wcx) ** 2 + (yy - wcy) ** 2 <= (wr + q) ** 2) && yy <= wy1 + q;
    if (!inArch(3)) continue;
    if (!inArch(0)) { const lft = x < wcx; px(P, x, yy, STONE[yy < wcy ? 4 : 3], Z.WALL - 0.01, lft ? -0.5 : 0.5, yy < wcy ? -0.6 : 0); continue; }
    const mull = x === wcx || yy === 46 || (yy === 58);
    if (mull) { px(P, x, yy, STONE[0], Z.WALL - 0.008, 0, 0, 0, false); continue; }
    const tt = (yy - wy0) / (wy1 - wy0), c = GLASS[tt < 0.3 ? 1 : tt < 0.65 ? 2 : 3];
    const moon = (x - 69) ** 2 + (yy - 28) ** 2 <= 12, star = h01(x, yy) > 0.985 && !moon && yy < 44;
    px(P, x, yy, moon ? MOON : star ? 0xb0c4e8 : c, Z.WALL + 0.01, 0, 0, moon ? 70 : star ? 40 : 10, false);
  }
  block(P, wx0 - 5, wy1 + 3, wx1 - wx0 + 11, 3, STONE[3], Z.WALL - 0.014, 0.7, STONE[4]);   // the sill
  // the lamp: a brass lantern hung from a wall bracket. A plate on the wall, an arm with a scroll brace, a short chain,
  // a peaked cap, four posts round glass panes lit from inside, a candle and its flame, a stepped base and a drop.
  {
    const X = SCONCE.x, Y = SCONCE.y, ZL = Z.WALL - 0.03, ZB = Z.WALL - 0.015, B0 = BRASS[0], B1 = BRASS[1], B2 = BRASS[2], B3 = BRASS[3];
    const brass = (x, y, c, nx = 0, ny = 0, z = ZL) => px(P, x, y, c, z, nx, ny);
    // the wall plate, rounded at both ends, and its two rivets
    for (let y = Y - 11; y <= Y - 1; y++) for (let x = X - 10; x <= X - 8; x++) {
      if ((y === Y - 11 || y === Y - 1) && x !== X - 9) continue;
      brass(x, y, x === X - 10 ? B2 : x === X - 8 ? B0 : B1, x === X - 10 ? -0.6 : x === X - 8 ? 0.6 : 0, y === Y - 11 ? -0.6 : y === Y - 1 ? 0.6 : 0, ZB);
    }
    brass(X - 9, Y - 9, B3, 0, -0.5, ZB - 0.002); brass(X - 9, Y - 3, B3, 0, -0.5, ZB - 0.002);
    // the arm, two px thick (lit top, shaded underside), ending in a curl over the lantern; the brace beneath it
    for (let x = X - 7; x <= X + 1; x++) { brass(x, Y - 9, B3, 0, -0.7); brass(x, Y - 8, B1, 0, 0.6); }
    brass(X + 2, Y - 9, B2, 0.5, -0.5); brass(X + 2, Y - 10, B2, 0.5, -0.5); brass(X + 1, Y - 11, B3, 0, -0.7); brass(X, Y - 11, B2, -0.5, -0.5); brass(X, Y - 10, B1, -0.4, 0.4);
    for (let i = 0; i < 4; i++) { brass(X - 7 + i, Y - 4 - i, B2, -0.3, -0.5); brass(X - 7 + i, Y - 3 - i, B0, 0.3, 0.5); }
    // the chain: links alternate face-on and edge-on
    for (let y = Y - 7; y <= Y - 5; y++) brass(X, y, y % 2 ? B3 : B1, 0, 0);
    // the ring and the peaked cap with its eaves
    brass(X - 1, Y - 4, B2, -0.5, -0.5); brass(X, Y - 4, B3, 0, -0.7); brass(X + 1, Y - 4, B1, 0.5, -0.5);
    const capW = [1, 3, 5, 7, 9, 11];
    capW.forEach((w, i) => { for (let j = 0; j < w; j++) { const x = X - (w >> 1) + j, edge = j === 0 || j === w - 1;
      brass(x, Y - 3 + i, i === capW.length - 1 ? B1 : edge ? (j === 0 ? B3 : B0) : (x < X ? B3 : B2), j === 0 ? -0.7 : j === w - 1 ? 0.7 : (x - X) * 0.12, i === capW.length - 1 ? 0.6 : -0.6); } });
    // the housing: posts at the corners and in the middle, top and bottom rails, glass between, lit from the candle
    const G0 = Y + 3, G1 = Y + 13;                                // glass rows
    for (let y = G0; y <= G1; y++) for (let x = X - 5; x <= X + 5; x++) {
      const post = x === X - 5 || x === X + 5, rail = y === G0 || y === G1;
      if (post || rail) { brass(x, y, post && x === X - 5 ? B2 : post ? B0 : y === G0 ? B2 : B1, x === X - 5 ? -0.7 : x === X + 5 ? 0.7 : 0, y === G0 ? -0.5 : y === G1 ? 0.5 : 0); continue; }
      if (x === X - 3 || x === X + 3) { brass(x, y, B1, 0, 0); continue; }   // the thin bars between the panes
      // the glass: warm, brightest round the flame, a cool glint at the top left of each pane
      const d = Math.hypot((x - X) * 1.2, y - (Y + 7));
      const c = d < 2.2 ? FLAME[1] : d < 4.2 ? FLAME[0] : AMBER;
      px(P, x, y, (y === G0 + 1 && (x === X - 4 || x === X + 4)) ? FLAME[2] : c, ZL + 0.004, 0, 0, d < 2.2 ? 100 : d < 4.2 ? 80 : 60);
    }
    // inside: the candle and the flame (drawn over the glass)
    for (let y = Y + 9; y <= Y + 12; y++) for (let x = X - 1; x <= X + 1; x++) px(P, x, y, x === X - 1 ? WAX : y === Y + 9 ? FLAME[2] : TALLOW, ZL - 0.004, 0, 0, y === Y + 9 ? 110 : 70);
    px(P, X, Y + 8, FLAME[1], ZL - 0.006, 0, 0, 120); px(P, X, Y + 7, FLAME[2], ZL - 0.006, 0, 0, 128); px(P, X, Y + 6, FLAME[2], ZL - 0.006, 0, 0, 125); px(P, X, Y + 5, FLAME[0], ZL - 0.006, 0, 0, 110);
    // the base, stepped in, and the drop finial
    [11, 9, 5].forEach((w, i) => { for (let j = 0; j < w; j++) { const x = X - (w >> 1) + j; brass(x, G1 + 1 + i, j === 0 ? B2 : j === w - 1 ? B0 : i === 0 ? B2 : B1, j === 0 ? -0.6 : j === w - 1 ? 0.6 : 0, 0.6); } });
    brass(X, G1 + 4, B2, 0, 0.5); brass(X, G1 + 5, B1, 0, 0.7);
  }
  // the wardrobe: crown, two doors with recessed panels, brass pulls, a plinth
  const ax0 = 6, ax1 = 54, ay0 = 36;
  block(P, ax0 - 3, ay0 - 6, ax1 - ax0 + 6, 3, WOOD[4], Z.PROP - 0.004, 0.8, WOOD[5]);
  block(P, ax0 - 1, ay0 - 3, ax1 - ax0 + 2, 3, WOOD[2], Z.PROP - 0.002, 0.6, WOOD[3]);
  block(P, ax0, ay0, ax1 - ax0, FLOOR - ay0, WOOD[2], Z.PROP, 0.7, WOOD[3]);
  for (const dx of [ax0 + 3, ax0 + 25]) {
    block(P, dx, ay0 + 4, 20, FLOOR - ay0 - 14, WOOD[3], Z.PROP - 0.004, 0.6, WOOD[4]);
    for (const [py, ph] of [[ay0 + 9, 44], [ay0 + 58, FLOOR - ay0 - 72]]) {
      recess(P, dx + 3, py, 14, ph, WOOD[2], WOOD[1], Z.PROP - 0.004);
      for (let gx = dx + 5; gx < dx + 15; gx += 4) for (let gy = py + 3; gy < py + ph - 2; gy++) if (h01(gx, Math.floor(gy / 5)) > 0.55) px(P, gx, gy, WOOD[1], Z.PROP - 0.0045);
    }
  }
  block(P, ax0 + 22, ay0 + 60, 2, 4, BRASS[2], Z.PROP - 0.008, 0.7, BRASS[3]);
  block(P, ax0 + 26, ay0 + 60, 2, 4, BRASS[2], Z.PROP - 0.008, 0.7, BRASS[3]);
  block(P, ax0 - 1, FLOOR - 5, ax1 - ax0 + 2, 5, WOOD[1], Z.PROP - 0.003, 0.6, WOOD[2]);
  // the standing mirror: a carved frame with a round head, glass, two feet
  const mx0 = GLASS_R.x - 4, mx1 = GLASS_R.x + GLASS_R.w + 4, my0 = GLASS_R.y - 5, my1 = GLASS_R.y + GLASS_R.h + 4, mcx = (mx0 + mx1 - 1) / 2;
  for (let yy = my0 - 6; yy < my1; yy++) for (let x = mx0; x < mx1; x++) {
    const archTop = my0 + 6, inF = yy >= archTop || (x - mcx) ** 2 + ((yy - archTop) * 1.6) ** 2 <= ((mx1 - mx0) / 2) ** 2;
    if (!inF) continue;
    const inG = x >= GLASS_R.x && x < GLASS_R.x + GLASS_R.w && yy >= GLASS_R.y && yy < GLASS_R.y + GLASS_R.h;
    if (inG) {
      const sheen = (x - GLASS_R.x + (yy - GLASS_R.y) * 0.5) % 34;
      px(P, x, yy, sheen > 6 && sheen < 9 ? GLASS[4] : GLASS[(yy - GLASS_R.y) < GLASS_R.h * 0.5 ? 2 : 3], Z.PROP - 0.002, 0, 0, 6);
      continue;
    }
    const lft = x < mcx, edge = x === mx0 || x === mx1 - 1;
    const bead = x === mx0 + 2 || x === mx1 - 3;
    px(P, x, yy, edge ? WOOD[1] : bead ? WOOD[2] : WOOD[3], Z.PROP - 0.006, edge ? (lft ? -0.7 : 0.7) : (lft ? -0.25 : 0.25), yy < GLASS_R.y ? -0.5 : 0);
  }
  block(P, mx0 - 4, FLOOR - 3, 8, 3, WOOD[3], Z.PROP - 0.006, 0.7, WOOD[4]);
  block(P, mx1 - 4, FLOOR - 3, 8, 3, WOOD[3], Z.PROP - 0.006, 0.7, WOOD[4]);
  // the near plane: a drape at the left edge and a scalloped valance across the top, folds the light models
  for (let x = 0; x < W; x++) {
    const fold = Math.cos(x * 0.7), bottom = 6 + Math.round(2 * Math.abs(Math.sin(x * 0.26)));
    for (let yy = 0; yy <= bottom; yy++) px(P, x, yy, yy === bottom ? BRASS[1] : DRAPE[fold > 0.3 ? 3 : fold > -0.4 ? 2 : 1], 0.24, fold * 0.7, yy === bottom ? 0.5 : 0);
  }
  for (let yy = 0; yy < H; yy++) {
    const edge = 9 + Math.round(1.5 * Math.sin(yy * 0.11) + (yy > 150 ? (yy - 150) * 0.2 : 0));
    for (let x = 0; x < edge; x++) { const f = Math.cos(x * 1.1 + yy * 0.02); px(P, x, yy, DRAPE[f > 0.3 ? 3 : f > -0.4 ? 2 : 1], 0.24, f * 0.7, 0); }
  }
} };

// ---- the user's sprites: atlases decoded once ----------------------------------------------------------------------
const CELL_W = ANIMS.cell[0], CELL_H = ANIMS.cell[1], CN = CELL_W * CELL_H;
/** @typedef {{ w: number, h: number, pal: number[], idx: Uint8Array }} Atlas */
/** @param {string} url @returns {Promise<Atlas>} */
async function loadAtlas(url) {
  const blob = await (await fetch(here(url))).blob();
  const bmp = await createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  const cv = document.createElement('canvas'); cv.width = bmp.width; cv.height = bmp.height;
  const g = /** @type {CanvasRenderingContext2D} */ (cv.getContext('2d', { willReadFrequently: true }));
  g.drawImage(bmp, 0, 0);
  const d = g.getImageData(0, 0, bmp.width, bmp.height).data, idx = new Uint8Array(bmp.width * bmp.height).fill(255);
  /** @type {number[]} */ const pal = []; const at = new Map();
  for (let i = 0; i < idx.length; i++) {
    if (d[i * 4 + 3] < 128) continue;
    const c = (d[i * 4] << 16) | (d[i * 4 + 1] << 8) | d[i * 4 + 2];
    let k = at.get(c); if (k === undefined) { k = pal.length; pal.push(c); at.set(c, k); }
    idx[i] = k;
  }
  return { w: bmp.width, h: bmp.height, pal, idx };
}

// ---- colour: a group keeps the sprite's own lightness steps and takes a new hue -----------------------------------
const hex = (/** @type {string} */ s) => parseInt(s, 16);
function toHsl(c) {
  const r = (c >> 16 & 255) / 255, g = (c >> 8 & 255) / 255, b = (c & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function fromHsl(h, s, l) {
  const f = (n) => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
  return (f(0) << 16) | (f(8) << 8) | f(4);
}
/** @param {number} c @param {{ h: number, s: number, l?: number }} t */
/** an outfit slot as a body wears it (a slot may hold another outfit for one body) */
const outfitOf = (sex, i) => OUTFITS[i][sex] ?? OUTFITS[i];
const tint = (c, t) => { const [, , l] = toHsl(c); return fromHsl(t.h, t.s, Math.min(0.94, l * (t.l ?? 1))); };

const COLORS = [
  { name: 'Original', t: null },
  { name: 'Raven', t: { h: 228, s: 0.2, l: 0.72 } },
  { name: 'Pink', t: { h: 345, s: 0.62, l: 1.95 } },
  { name: 'Copper', t: { h: 17, s: 0.66, l: 1.2 } },
  { name: 'Ash', t: { h: 215, s: 0.08, l: 1.75 } },
  { name: 'Honey', t: { h: 38, s: 0.58, l: 1.6 } },
];
const SKIN = new Set(['b67457', 'e7ae88', 'f4cf9f', 'f7dbb0', '965c4b'].map(hex));
/** skin tones: the sprite's four skin steps (shade → light) in each; the eye's glint stays as drawn */
const SKIN_STEPS = ['965c4b', 'b67457', 'e7ae88', 'f4cf9f'].map(hex);
const SKINS = [
  { name: 'Original', r: null },
  { name: 'Fair', r: ['a8695a', 'c98a74', 'f2c4a8', 'fbe0c8'] },
  { name: 'Rosy', r: ['9a5650', 'bc6e66', 'eba696', 'f8cbb8'] },
  { name: 'Tan', r: ['8a5038', 'a8643f', 'd39668', 'e6b382'] },
  { name: 'Brown', r: ['6e3e2c', '8a4f34', 'b8774f', 'cf9466'] },
  { name: 'Deep', r: ['4a281f', '63362a', '8e5a3e', 'a87250'] },
].map((t) => ({ name: t.name, r: t.r && t.r.map(hex) }));
/** a skin tone's step for one of the sprite's skin colours (unchanged if it is none of them) */
const skinOf = (c, skin) => { const R = SKINS[skin ?? 0].r, k = R ? SKIN_STEPS.indexOf(c) : -1; return k >= 0 ? R[k] : c; };
const SWORD = new Set(['3c3530', '715b40', '555f61', 'c9ad6b', 'd3b880', '957449', 'c1c7b9', 'f0e4bb', 'bda67b'].map(hex));
const BODY = {
  female: { label: 'FEMALE', sprite: 'najwa', outline: 0x302526, hair: ['472b2c', '693a34', '894a3d', 'a65d48', 'cc8063'],
    groups: { top: ['a38c69', 'ae9978', 'd5c49f', 'e6d8ad', 'efe1b9'], bottom: ['333537', '454745', '626057'], shoes: ['513d32', '766043'], strap: ['6e4c38'] } },
  male: { label: 'MALE', sprite: 'daffa', outline: 0x292328, hair: ['38282b', '573333', '74403a', '925244', 'ac6853'],
    groups: { top: ['584739', '866953', 'ac8665'], inner: ['b59a70', 'd5c49f', 'efe1b9'], bottom: ['302f34', '414044', '5a5355'], shoes: ['332d2c', '53423a'] } },
};
/** the hair ramp (5 steps, dark → light) of a body in a colour */
const hairRamp = (sex, color) => BODY[sex].hair.map((s) => (COLORS[color].t ? tint(hex(s), COLORS[color].t) : hex(s)));

// ---- added parts' ramps, dark → light ------------------------------------------------------------------------------
const CLOAK = [0x141c16, 0x1e2a1c, 0x2c3e26, 0x3c5430, 0x52703c];
const SCARF = [0x3a0c10, 0x5a141a, 0x7e2024, 0xa63430, 0xc85040];
const HOODIE = [0x2e3034, 0x45484e, 0x5e626a, 0x7a7f88, 0x9a9fa8];
const LEATHER = [0x24140e, 0x3a2216, 0x523220, 0x6c442a, 0x86583a];
const DRESS = [0x6e6878, 0xa8a2b2, 0xd6d2de, 0xeeecf2, 0xffffff];
const RIBBON = [0x6a6472, 0x948e9c, 0xb4aebc, 0xc6c0ce, 0xd6d0de];   // a sash a shade under the dress's white
const FUR = [0x2a2018, 0x4a3a2a, 0x75624a, 0xa08c6c, 0xcbbb98];
const FLETCH = [0x3a0c10, 0x7e2024, 0xc85040, 0xe8d8b8, 0xf8f0e0];
const GOLD = [0x5a3a12, 0x8a6020, 0xc0902c, 0xe8c050, 0xf8e08a];

// hairstyles: the first is the sprite's own hair, animated as drawn; the others are the user's own designs (hair.zip),
// taken at the sprite's scale (sprites/hair-*.png, one 80×56 cell each, laid out about the idle's near eye) and worn
// over the sprite's own face, which stays
const STYLES = {
  female: [{ name: 'Long Waves' }, { name: 'Bob' }, { name: 'Ponytail' }, { name: 'Low Bun' }, { name: 'Braid' }, { name: 'Straight' }],
  male: [{ name: 'Spiky' }, { name: 'Swept' }, { name: 'Messy' }, { name: 'Tail' }, { name: 'Quiff' }, { name: 'Bowl' }],
};
/** per body, per style (1..5): the hair (-1 none, 0..4 a hair ramp step, 5 the outline), and the design's face (skin,
 * eyes, their lines) with what it shows where the sprite's own hair was (a chin, the shirt's back), as sprite colours */
const HAIRDO = { female: [], male: [] }, UNDER = { female: [], male: [] };
const OUTFITS = [
  { name: 'Outfit 1', tint: {}, parts: [] },
  { name: 'Outfit 2', tint: { top: { h: 34, s: 0.26, l: 0.86 }, bottom: { h: 24, s: 0.22, l: 1.05 }, inner: { h: 40, s: 0.2, l: 0.95 } }, parts: ['cloak'] },
  { name: 'Outfit 3', tint: { top: { h: 214, s: 0.2, l: 0.8 }, bottom: { h: 222, s: 0.14, l: 0.78 }, inner: { h: 210, s: 0.08, l: 0.95 } }, parts: ['scarf'] },
  // a plain grey hoodie (it replaced the armour at the user's word: "hoodie polos"): the shirt and jacket greyed to one
  // mid grey on both bodies, the hood bunched behind the neck (at the back only), nothing else on it
  { name: 'Outfit 4', tint: { top: { h: 215, s: 0.06, l: 1.2 }, inner: { h: 215, s: 0.06, l: 0.62 }, bottom: { h: 222, s: 0.14, l: 0.95 } }, parts: ['hood'],
    female: { name: 'Outfit 4', tint: { top: { h: 215, s: 0.06, l: 0.7 }, bottom: { h: 222, s: 0.14, l: 0.95 } }, parts: ['hood'] } },
  { name: 'Outfit 5', tint: { top: { h: 70, s: 0.2, l: 0.74 }, bottom: { h: 30, s: 0.3, l: 0.9 }, inner: { h: 38, s: 0.18, l: 0.86 } }, parts: ['belt', 'pouch', 'strap', 'fur'],
    // the female body wears a white dress in this slot
    female: { name: 'Outfit 5', tint: { top: { h: 40, s: 0.1, l: 1.18 }, bottom: { h: 40, s: 0.08, l: 2.9 }, shoes: { h: 28, s: 0.3, l: 1.25 }, strap: { h: 205, s: 0.45, l: 1.9 } }, parts: ['dress', 'ribbon'] } },
  { name: 'Outfit 6', tint: { top: { h: 225, s: 0.12, l: 0.42 }, bottom: { h: 225, s: 0.1, l: 0.5 }, inner: { h: 40, s: 0.45, l: 1.15 } }, parts: ['belt', 'collar'] },
  // the minimarket's uniform (the prologue, until it is folded into the box): not offered in the menu, baked beside
  // the look. His jacket a maroon vest over the shirt turned white; her blouse a maroon polo. Only colours change.
  { name: 'Seragam', tint: { top: { h: 356, s: 0.45, l: 1.0 }, inner: { h: 40, s: 0.08, l: 1.08 } }, parts: [],
    female: { name: 'Seragam', tint: { top: { h: 356, s: 0.42, l: 0.62 } }, parts: [] } },
];
const UNIFORM = OUTFITS.length - 1;
/** @type {Record<string, Atlas>} */ const ATLAS = {};

// ---- in-betweens: overlapping action between two of the user's own frames ------------------------------------------
// Between frame P and the next frame Q, the bottom of the body arrives first and the top follows: an in-between takes
// Q below a cut and P above it. The cut is a path, one row per column (stepping at most a row between columns), found
// so that no px along it tears: at every px of the cut, P and Q agree on one side of it. Two cuts per pair, one low in
// the rows that change (only the feet and legs have moved) and one high (all but the head has); a pair with no clean
// cut gets no in-between and simply holds. Nothing is drawn that is not the user's own px.
const TWEENS = new Map();
function cellOf(A, row, col) {
  const o = new Uint8Array(CELL_W * CELL_H);
  for (let y = 0; y < CELL_H; y++) for (let x = 0; x < CELL_W; x++) o[y * CELL_W + x] = A.idx[(row * CELL_H + y) * A.w + col * CELL_W + x];
  return o;
}
function cutBetween(P, Q, lo, hi) {
  const same = (x, y) => P[y * CELL_W + x] === Q[y * CELL_W + x], vc = (x, s) => (same(x, s) || same(x, s - 1) ? 0 : 1);
  const hc = (x, s, t) => { let c = Math.abs(s - t) * 0.01; for (let r = Math.min(s, t); r < Math.max(s, t); r++) if (!same(x, r) && !same(x + 1, r)) c++; return c; };
  const R = hi - lo + 1; let best = new Float64Array(R), back = [];
  for (let k = 0; k < R; k++) best[k] = vc(0, lo + k);
  for (let x = 1; x < CELL_W; x++) {
    const nb = new Float64Array(R), bk = new Int8Array(R);
    for (let k = 0; k < R; k++) { let m = Infinity, arg = 0;
      for (const d of [-1, 0, 1]) { const j = k + d; if (j < 0 || j >= R) continue; const v = best[j] + hc(x - 1, lo + j, lo + k); if (v < m) { m = v; arg = j; } }
      nb[k] = m + vc(x, lo + k); bk[k] = arg; }
    best = nb; back.push(bk);
  }
  let k = 0; for (let j = 1; j < R; j++) if (best[j] < best[k]) k = j;
  const cost = best[k], path = new Int16Array(CELL_W); path[CELL_W - 1] = lo + k;
  for (let x = CELL_W - 1; x > 0; x--) { k = back[x - 1][k]; path[x - 1] = lo + k; }
  return { cost, path };
}
/** @returns {Uint8Array[]} the in-betweens from frame `col` of a row to the next (0, 1 or 2) */
function tweensOf(ak, row, col, frames) {
  const key = `${ak}|${row}|${col}`; let T = TWEENS.get(key); if (T) return T;
  const A = ATLAS[ak], P = cellOf(A, row, col), Q = cellOf(A, row, (col + 1) % frames);
  const rows = []; for (let y = 0; y < CELL_H; y++) for (let x = 0; x < CELL_W; x++) if (P[y * CELL_W + x] !== Q[y * CELL_W + x]) { rows.push(y); break; }
  T = [];
  if (rows.length && rows[rows.length - 1] - rows[0] >= 4) {
    const top = rows[0], bot = rows[rows.length - 1], span = bot - top;
    for (const [lo, hi] of [[top + Math.floor(span * 2 / 3), bot], [top + 1, top + Math.floor(span / 3) + 1]]) {
      const { cost, path } = cutBetween(P, Q, Math.max(1, lo), Math.min(CELL_H - 1, hi));
      if (cost >= 0.5) continue;
      const M = new Uint8Array(CELL_W * CELL_H);
      for (let y = 0; y < CELL_H; y++) for (let x = 0; x < CELL_W; x++) M[y * CELL_W + x] = y < path[x] ? P[y * CELL_W + x] : Q[y * CELL_W + x];
      const eq = (U, V) => U.every((v, i) => v === V[i]);
      if (!eq(M, P) && !eq(M, Q) && !(T.length && eq(M, T[0]))) T.push(M);
    }
  }
  TWEENS.set(key, T); return T;
}

// ---- the idle, redrawn: a breath of whole-px poses built on the user's own idle frame --------------------------------
// The body settles 2 px and rises again; feet, head and face are never cut. He sinks at the waist: everything above a
// cut through his jacket drops 1, then 2 px, through ONE cut path for both (so nothing below it ever moves). She
// settles 1 px in her own drawn down-pose (frame 4: the knees give), then 1 px more at the waist, through a cut in
// her shirt. A cut is a path through rows where the cloth runs straight, so a row of plain cloth is all that goes.
const IDLE_T = 72;   // ticks a breath (1.2 s, quicker at the user's word): up 36, settled 1 px 36
const IDLE_CELLS = new Map();
function shiftCell(P, b) { const S = new Uint8Array(CELL_W * CELL_H).fill(255); for (let y = b; y < CELL_H; y++) S.set(P.subarray((y - b) * CELL_W, (y - b + 1) * CELL_W), y * CELL_W); return S; }
function joinCell(S, P, path) { const M = new Uint8Array(CELL_W * CELL_H); for (let y = 0; y < CELL_H; y++) for (let x = 0; x < CELL_W; x++) M[y * CELL_W + x] = y < path[x] ? S[y * CELL_W + x] : P[y * CELL_W + x]; return M; }
// The walk uses the same waist cut (rows measured from the idle's head top) to settle 1 px more on its frames 2 and 6,
// so the body goes 0, 1, 2, 1 px down through each step in place of the atlas's 0, 1, 1, 1; the legs never move.
const WAIST = { male: [20, 29], female: [17, 26] };
function bodyCell(sex, ak, anim, col, level) {
  const key = `${ak}|${anim}|${col}|${level}`; let M = IDLE_CELLS.get(key); if (M) return M;
  const A = ATLAS[ak], I = cellOf(A, ANIMS.anims.idle.row, 0), P = cellOf(A, ANIMS.anims[anim].row, col);
  let topY = CELL_H; for (let i = 0; i < I.length; i++) if (I[i] !== 255) { topY = (i / CELL_W) | 0; break; }
  const [w0, w1] = WAIST[sex], sink = (Q, b, probe) => {
    // the waist band first, then any band lower down the torso (an arm across the waist can block it); never the neck
    for (const o of [0, ...Array.from({ length: 11 }, (_, i) => i - 3).filter((o) => o)]) {
      if (anim === 'idle' && o) break;
      const { cost, path } = cutBetween(shiftCell(Q, probe), Q, topY + w0 + o, topY + w1 + o);
      if (cost < 0.5) return joinCell(shiftCell(Q, b), Q, path);
    }
    return Q;
  };
  M = P;
  if (anim !== 'idle') M = level ? sink(P, level, level) : P;
  else if (sex === 'male' && level) M = sink(P, level, 2);
  else if (level) { const Q = cellOf(A, ANIMS.anims.idle.row, 4); M = level === 2 ? sink(Q, 1, 1) : Q; }
  IDLE_CELLS.set(key, M); return M;
}

// classes of a px: what a cut, an anchor and a part may touch
const EMPTY = 0, LINE = 1, HAIR = 2, SKINK = 3, CLOTH = 4, LOWER = 5, BLADE = 6;
const CLASS = new Map();
function classes(sex, atlasKey) {
  const key = sex + atlasKey; let c = CLASS.get(key); if (c) return c;
  const B = BODY[sex], hs = new Set(B.hair.map(hex)), low = new Set(B.groups.bottom.map(hex));
  c = Uint8Array.from(ATLAS[atlasKey].pal, (p) => (p === B.outline ? LINE : hs.has(p) ? HAIR : SKIN.has(p) ? SKINK : SWORD.has(p) ? BLADE : low.has(p) ? LOWER : CLOTH));
  CLASS.set(key, c); return c;
}
/** palette index → colour for a body, a hair colour and an outfit's base recolour */
const MAPS = new Map();
function colorMap(sex, color, outfit, atlasKey) {
  const key = `${sex}|${color}|${outfit}`; let m = MAPS.get(key); if (m) return m;
  const B = BODY[sex], O = outfitOf(sex, outfit), sw = new Map(), ht = COLORS[color].t;
  if (ht) for (const s of B.hair) sw.set(hex(s), tint(hex(s), ht));
  if (!O.guard) for (const [g, list] of Object.entries(B.groups)) { const t = O.tint[g]; if (t) for (const s of list) sw.set(hex(s), tint(hex(s), t)); }
  m = Uint32Array.from(ATLAS[atlasKey].pal, (p) => sw.get(p) ?? p);
  MAPS.set(key, m); return m;
}

// ---- the composer: one frame of a body, recoloured, with an outfit's parts added, as coloured runs --------------------
// Anchors are read from the frame itself (the top of the hair, the collar, the waist, the feet, the head's and the
// torso's extents), so every added part follows the user's own animation, frame by frame. The sprites face right.
/** @typedef {{ runs: Int16Array, cols: Uint32Array, a: Record<string, number> }} Composed */
/** @type {Map<string, Composed>} */ const COMPOSED = new Map();
/** sway of hanging parts, whole px, per animation frame: + = forward */
function swingOf(anim, col) {
  if (anim === 'run' || anim === 'dodge') return -2 - (col % 2);
  if (anim === 'walk') return [0, -1, -1, 0, 0, -1, -1, 0][col % 8];
  if (anim === 'heavy' || anim === 'light') return col > 2 ? -1 : 0;
  return col % 4 === 2 ? -1 : 0;
}
/** the length of the sprite's blade, px along its own axis: the guard stance holds the whole of it in view */
const BLADE_LEN = new Map();
function bladeLenOf(sex, ak) {
  let L = BLADE_LEN.get(ak); if (L !== undefined) return L;
  const A = ATLAS[ak], cls = classes(sex, ak), row = ANIMS.anims.guard.row, bl = [];
  for (let y = 0; y < CELL_H; y++) for (let x = 0; x < CELL_W; x++) { const k = A.idx[(row * CELL_H + y) * A.w + x]; if (k !== 255 && cls[k] === BLADE) bl.push([x, y]); }
  const mx = bl.reduce((n, p) => n + p[0], 0) / bl.length, my = bl.reduce((n, p) => n + p[1], 0) / bl.length;
  let sxx = 0, sxy = 0, syy = 0; for (const [x, y] of bl) { sxx += (x - mx) ** 2; sxy += (x - mx) * (y - my); syy += (y - my) ** 2; }
  const th = 0.5 * Math.atan2(2 * sxy, sxx - syy), pr = bl.map(([x, y]) => (x - mx) * Math.cos(th) + (y - my) * Math.sin(th));
  L = Math.max(...pr) - Math.min(...pr); BLADE_LEN.set(ak, L); console.log('blade length', ak, L.toFixed(1)); return L;
}
/** @returns {Composed} */
// ---- his face from hers: her idle face (skin, eyes, the lines touching them) about her near eye, and his idle eye --------
const GLINT_HEX = 0xf7dbb0;
function glintOf(A, P) {
  for (let y = 0; y < CELL_H - 1; y++) for (let x = 0; x < CELL_W - 1; x++) {
    const k = P[y * CELL_W + x], r = P[y * CELL_W + x + 1], d = P[(y + 1) * CELL_W + x];
    if (k !== 255 && A.pal[k] === GLINT_HEX && r !== 255 && d !== 255 && A.pal[r] === A.pal[d] && A.pal[r] < 0x404040) return [x, y];
  }
  return null;
}
let FACE_SRC;
function faceSource() {
  if (FACE_SRC !== undefined) return FACE_SRC;
  const A = ATLAS.najwa, P = cellOf(A, ANIMS.anims.idle.row, 0), g = glintOf(A, P), ol = BODY.female.outline;
  if (!g) return (FACE_SRC = null);
  const isSkin = (k) => k !== 255 && SKIN.has(A.pal[k]), face = new Int32Array(CELL_W * CELL_H);   // 0 none, -1 line, else colour
  for (let y = 1; y < CELL_H - 1; y++) for (let x = 1; x < CELL_W - 1; x++) {
    const k = P[y * CELL_W + x]; if (k === 255) continue;
    if (isSkin(k)) face[y * CELL_W + x] = A.pal[k];
    else if (A.pal[k] === ol) { let n = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (isSkin(P[(y + b) * CELL_W + x + a])) n++; if (n) face[y * CELL_W + x] = -1; }
  }
  return (FACE_SRC = { face, gx: g[0], gy: g[1] });
}
const IDLE_FACE = new Map();
function idleFace(ak) {
  if (IDLE_FACE.has(ak)) return IDLE_FACE.get(ak);
  const A = ATLAS[ak], cell = cellOf(A, ANIMS.anims.idle.row, 0), g = glintOf(A, cell), r = g ? { cell, gx: g[0], gy: g[1] } : null;
  IDLE_FACE.set(ak, r); return r;
}

// ---- a hairstyle from the user's designs: the sprite's own hair goes, the design's is laid on about the near eye -------
/** the near eye's glint in a composed frame (a light px with the outline right of it and under it), or null */
function glintIn(C, line, y0, y1) {
  for (let y = Math.max(0, y0); y < Math.min(CELL_H - 1, y1); y++) for (let x = 1; x < CELL_W - 2; x++) {
    const i = y * CELL_W + x;
    if (C[i] === GLINT_HEX && C[i + 1] === line && C[i + CELL_W] === line && C[i + CELL_W + 1] === line) return [x, y];
  }
  return null;
}
function wearHairdo(sex, style, color, ak, row, col, anim, opt, F) {
  const { C, K, SRC, CH, a, neckY, at, outfit } = F, B = BODY[sex], H = HAIRDO[sex][style], I = idleFace(ak);
  if (!I) return;
  // the anchor: this frame's near eye; where the eye is drawn shut, the idle's, moved with the back of the head
  let g = glintIn(C, B.outline, a.topY, neckY);
  if (!g && (row !== 0 || col !== 0)) {
    const R = compose(sex, style, color, outfit, 0, 0, 'idle').a;
    if (R.gX !== undefined) g = [R.gX + (a.hx0 - R.hx0), R.gY + (a.topY - R.topY)];
  } else if (g) { a.gX = g[0]; a.gY = g[1]; }
  if (!g) return;
  const ox = g[0] - I.gx, oy = g[1] - I.gy;
  a.lidX = g[0]; a.lidY = g[1];                                         // the design's near eye lands here: the blink shuts it
  // the sprite's own hair goes, with the lines that only edged it
  const REM = new Uint8Array(CN);
  for (let i = 0; i < CN; i++) if (K[i] === HAIR) { C[i] = -1; K[i] = EMPTY; SRC[i] = 255; REM[i] = 1; }
  for (let i = 0; i < CN; i++) {
    if (K[i] !== LINE) continue;
    const x = i % CELL_W, y = (i / CELL_W) | 0; let body = false, hair = false;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = at(x + dx, y + dy); if (j < 0) continue; if (REM[j]) hair = true; else if (K[j] > LINE) body = true; }
    if (hair && !body) { C[i] = -1; K[i] = EMPTY; SRC[i] = 255; REM[i] = 1; }
  }
  // the face: the skin joined to the near eye. A hand raised to the head is skin too, but not joined to it
  const FACE = new Uint8Array(CN), q = [];
  for (let v = -2; v <= 3; v++) for (let u = -3; u <= 2; u++) { const j = at(g[0] + u, g[1] + v); if (j >= 0 && K[j] === SKINK && !FACE[j]) { FACE[j] = 1; q.push(j); } }
  while (q.length) { const j = q.pop(), x = j % CELL_W, y = (j / CELL_W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = at(x + dx, y + dy); if (n >= 0 && !FACE[n] && K[n] === SKINK && y + dy < neckY) { FACE[n] = 1; q.push(n); } } }
  const bodyLine = (t) => { const x = t % CELL_W, y = (t / CELL_W) | 0;   // a line round a hand, a sleeve or the body
    return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const n = at(x + dx, y + dy); return n >= 0 && (K[n] === CLOTH || K[n] === LOWER || (K[n] === SKINK && !FACE[n])); }); };
  // the design's face (its eyes, skin and lines, as drawn for this style), and what it shows where the old hair was (a
  // chin, the shirt's back), in the sprite's own colours, recoloured as the outfit recolours them. On the face only where
  // this frame draws what the idle draws there: what the frame animates (a mouth, an eye drawn shut) stays the frame's
  const U = UNDER[sex][style], A = ATLAS[ak], cls = classes(sex, ak), map = colorMap(sex, color, outfit, ak);
  const IRIS = hex(B.hair[1]), HS = new Set(B.hair.map(hex)), hairBy = (x, y) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if (!dx && !dy) continue; const u = x + dx, v = y + dy; if (u >= 0 && v >= 0 && u < CELL_W && v < CELL_H && HS.has(U[v * CELL_W + u])) return true; } return false; };
  const still = (t, x, y) => { if (SRC[t] === 255) return true; const ix = x - ox, iy = y - oy;
    return ix >= 0 && iy >= 0 && ix < CELL_W && iy < CELL_H && I.cell[iy * CELL_W + ix] === SRC[t]; };
  if (U) for (let y = 0; y < CELL_H; y++) for (let x = 0; x < CELL_W; x++) {
    const c = U[y * CELL_W + x]; if (c < 0) continue;
    const tx = x + ox, ty = y + oy, t = at(tx, ty), k = A.pal.indexOf(c); if (t < 0 || k < 0) continue;
    const kt = K[t];
    if (!REM[t] && !(ty < neckY && still(t, tx, ty) && (kt === EMPTY || (kt === SKINK && FACE[t]) || (kt === LINE && !bodyLine(t))))) continue;
    C[t] = map[k]; K[t] = cls[k]; SRC[t] = k; REM[t] = 0; if (cls[k] === SKINK && ty < neckY) FACE[t] = 1;
    if (cls[k] === HAIR && c === IRIS && !hairBy(x, y)) { C[t] = c; K[t] = LINE; }   // the design's eye, as the sprite's (compose)
  }
  for (let i = 0; i < CN; i++) if (REM[i]) CH[i] = 1;                   // the outline pass closes what the hair covered
  // the design's hair: over the head, anything but a blade; below the neck, only where nothing of the body is
  const ramp = hairRamp(sex, color), line = B.outline;   // rigid with the head: a sheared fringe reads as a new shape
  let x0 = 99, x1 = -1, y0 = 99;
  for (let y = 0; y < CELL_H; y++) for (let x = 0; x < CELL_W; x++) {
    const h = H[y * CELL_W + x]; if (h < 0) continue;
    const tx = x + ox, ty = y + oy, t = at(tx, ty); if (t < 0) continue;
    const k = K[t];
    if (k === BLADE) continue;
    if (ty < neckY && !REM[t] && (k === CLOTH || k === LOWER || (k === SKINK && !FACE[t]) || (k === LINE && bodyLine(t)))) continue;   // over the head, never a hand
    if (ty >= neckY && k !== EMPTY && !REM[t] && k !== LINE) continue;
    if (ty >= neckY && k === LINE && !REM[t] && h === 5) continue;
    C[t] = h === 5 ? line : ramp[h]; K[t] = h === 5 ? LINE : HAIR; SRC[t] = 255;
    x0 = Math.min(x0, tx); x1 = Math.max(x1, tx); y0 = Math.min(y0, ty);
  }
  // the design is drawn over the idle, whose back arm hides the hair behind it: where this frame moves that arm away
  // (a step, a swing) the gap between the hanging hair and the back fills with the hair's shade, row by row, 4 px at most
  // only where the hair hangs on below the gap: a bob that ends over the shoulder is not lengthened
  const hairBelow = (y, xa, xb) => { if (y >= CELL_H) return false;
    for (let x = Math.max(0, xa); x < Math.min(CELL_W, xb); x++) if (K[y * CELL_W + x] === HAIR) return true; return false; };
  for (let y = neckY; y < CELL_H - 1; y++) {
    let xh = -1, xb = -1;
    for (let x = 1; x < CELL_W - 1; x++) { const k = K[y * CELL_W + x];
      if (k === HAIR) xh = x; else if (k > HAIR || (k === LINE && bodyLine(y * CELL_W + x))) { xb = x; break; } }
    if (xh < 0 || xb < 0 || xb - xh - 1 < 1 || xb - xh - 1 > 4 || xb > a.tcx) continue;
    let gap = false; for (let x = xh + 1; x < xb; x++) if (K[y * CELL_W + x] === EMPTY) gap = true;
    if (!gap || K[y * CELL_W + xb] === BLADE || !hairBelow(y + 2, xh - 3, xb)) continue;
    for (let x = xh + 1; x < xb; x++) { const t = y * CELL_W + x; C[t] = ramp[1]; K[t] = HAIR; SRC[t] = 255; CH[t] = 1; }
  }
  // a wider pocket (an arm raised for a swing): background below the neck walled in by the hair and the body, cut off
  // from the cell's edge, fills the same way (60 px at most)
  { const OUT = new Uint8Array(CN), q = [];
    for (let i = 0; i < CN; i++) { const x = i % CELL_W, y = (i / CELL_W) | 0;
      if ((x === 0 || y === 0 || x === CELL_W - 1 || y === CELL_H - 1) && K[i] === EMPTY) { OUT[i] = 1; q.push(i); } }
    while (q.length) { const j = q.pop(), x = j % CELL_W, y = (j / CELL_W) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = at(x + dx, y + dy); if (n >= 0 && !OUT[n] && K[n] === EMPTY) { OUT[n] = 1; q.push(n); } } }
    const SEEN = new Uint8Array(CN);
    for (let s = neckY * CELL_W; s < CN; s++) {
      if (K[s] !== EMPTY || OUT[s] || SEEN[s]) continue;
      const comp = [s], st = [s]; let hairy = false, high = false; SEEN[s] = 1;
      while (st.length) { const j = st.pop(), x = j % CELL_W, y = (j / CELL_W) | 0; if (y < neckY) high = true;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = at(x + dx, y + dy); if (n < 0) continue;
          if (K[n] === HAIR) hairy = true;
          if (K[n] === EMPTY && !SEEN[n]) { SEEN[n] = 1; comp.push(n); st.push(n); } } }
      if (!hairy || high || comp.length > 60 || comp.some((j) => j % CELL_W > a.tcx)) continue;
      // walled on the left by the hair in every row, and the hair hangs on below it
      const rows = new Map(); for (const j of comp) { const x = j % CELL_W, y = (j / CELL_W) | 0; rows.set(y, Math.min(rows.get(y) ?? 99, x)); }
      const walled = [...rows].filter(([y, x]) => { let l = y * CELL_W + x - 1; for (let n = 0; n < 2 && K[l] === LINE; n++) l--; return K[l] === HAIR; }).length;
      const leftHair = walled >= 2 && walled >= rows.size - 1;   // one row may meet the arm instead
      const yl = Math.max(...rows.keys()), xl = Math.min(...rows.values()), xr = Math.max(...comp.map((j) => j % CELL_W));
      if (!leftHair || !hairBelow(yl + 2, xl - 3, xr + 1)) continue;
      for (const t of comp) { C[t] = ramp[1]; K[t] = HAIR; SRC[t] = 255; CH[t] = 1; }
    } }
  Object.assign(a, { hairX0: x0, hairX1: x1, hairY0: y0 });            // the new head's extent (the menu frames it)
}

/** @param {{ front?: boolean, sw?: number, blink?: number, flash?: boolean, tw?: number, idle?: number, sink?: number }} [opt] idle: the level (0..2 px down) of a redrawn idle pose; sink: px a walk frame settles at the waist; tw: 1 or 2, an in-between toward the next frame; front: the blade over the hair; sw: the
 * hanging cloth's sway in px, between atlas frames (else per frame); blink: 1 half-shut, 2 shut; flash: the blade lit white */
// lying down ("bikin aja kayak pose berdiri cuman dia berbaring dan matanya merem"): the defeat's last frames are the
// standing pose with the eyes shut, turned a quarter in whole px (counter-clockwise: the head to the left, the face
// up), its back on the ground where the sprite's own lying frame lies; the frame before lands from 3 px up. Turning
// keeps every px of the user's drawing (and of the chosen look) as it is: the face and hair read right, as standing.
const LIE_FROM = 5;
function lyingDown(sex, style, color, outfit, row, col, opt) {
  // cols 5 to 7: shut; the get up's own cells past the fall: col 8 the eyes open, col 9 half-shut
  const eye = col === 8 ? 0 : col === 9 ? 1 : 2;
  const I = ANIMS.anims.idle, S = compose(sex, style, color, outfit, I.row, 0, 'idle', { idle: 0, sw: 0, blink: eye, skin: opt.skin });
  const P = [], r = S.runs;
  let x0 = 99, x1 = -1, y1 = -1;
  for (let i = 0, k = 0; i < r.length; i += 3, k++) for (let m = 0; m < r[i + 2]; m++) {
    const nx = r[i + 1], ny = CELL_W - 1 - (r[i] + m);
    P.push(nx, ny, S.cols[k]); x0 = Math.min(x0, nx); x1 = Math.max(x1, nx); y1 = Math.max(y1, ny);
  }
  // where the sprite's own lying frame lies in its cell: the middle of its px across, its lowest row
  const A = ATLAS[outfitOf(sex, outfit).guard ? `${BODY[sex].sprite}-guard` : BODY[sex].sprite];
  let ax0 = 99, ax1 = -1, ay1 = -1;
  for (let y = 0; y < CELL_H; y++) for (let x = 0; x < CELL_W; x++) if (A.idx[(row * CELL_H + y) * A.w + Math.min(col, 7) * CELL_W + x] !== 255) { ax0 = Math.min(ax0, x); ax1 = Math.max(ax1, x); ay1 = Math.max(ay1, y); }
  if (ax1 < 0) { ax0 = 20; ax1 = 60; ay1 = 51; }
  const dx = Math.round((ax0 + ax1) / 2 - (x0 + x1) / 2), dy = ay1 - y1 - (col === LIE_FROM ? 3 : 0);
  const C = new Int32Array(CN).fill(-1);
  for (let i = 0; i < P.length; i += 3) { const x = P[i] + dx, y = P[i + 1] + dy; if (x >= 0 && y >= 0 && x < CELL_W && y < CELL_H) C[y * CELL_W + x] = P[i + 2]; }
  const runs = [], cols = [];
  for (let y = 0; y < CELL_H; y++) { let x = 0; while (x < CELL_W) { const c = C[y * CELL_W + x]; if (c < 0) { x++; continue; } let n = 1; while (x + n < CELL_W && C[y * CELL_W + x + n] === c) n++; runs.push(x, y, n); cols.push(c); x += n; } }
  return { runs: Int16Array.from(runs), cols: Uint32Array.from(cols), a: { ...S.a } };
}
function compose(sex, style, color, outfit, row, col, anim, opt = {}) {
  const bladeFront = !!opt.front;
  const key = `${sex}|${style}|${color}|${outfit}|${row}|${col}|${anim}|${bladeFront}|${opt.sw ?? ''}|${opt.blink ?? 0}|${opt.flash ? 1 : 0}|${opt.tw ?? 0}|${opt.idle ?? ''}|${opt.sink ?? 0}|${opt.skin ?? 0}`; let F = COMPOSED.get(key); if (F) return F;
  if (anim === 'defeat' && col >= LIE_FROM) { F = lyingDown(sex, style, color, outfit, row, col, opt); COMPOSED.set(key, F); return F; }
  const B = BODY[sex], O = outfitOf(sex, outfit), S = STYLES[sex][style];
  const ak = O.guard ? `${B.sprite}-guard` : B.sprite, A = ATLAS[ak], cls = classes(sex, ak), map = colorMap(sex, color, outfit, ak);
  const TWL = opt.tw && ANIMS.anims[anim] ? tweensOf(ak, row, col, ANIMS.anims[anim].frames) : [];
  const TW = opt.idle !== undefined ? bodyCell(sex, ak, 'idle', 0, opt.idle) : opt.sink ? bodyCell(sex, ak, anim, col, opt.sink) : TWL.length ? TWL[Math.min(opt.tw, TWL.length) - 1] : null;
  const C = new Int32Array(CN).fill(-1), K = new Uint8Array(CN), SRC = new Uint8Array(CN).fill(255);
  for (let y = 0; y < CELL_H; y++) for (let x = 0; x < CELL_W; x++) {
    const k = TW ? TW[y * CELL_W + x] : A.idx[(row * CELL_H + y) * A.w + col * CELL_W + x];
    if (k !== 255) { C[y * CELL_W + x] = map[k]; K[y * CELL_W + x] = cls[k]; SRC[y * CELL_W + x] = k; }
  }
  // the eye: both sprites draw one px of it in the hair's second step, alone by the skin under the glint ("ada 1 titik
  // yg ikut berubah warna kalo ganti warna rambut"). A lone px of that step touching skin is the eye, not hair: it keeps
  // the sprite's own colour and is a line, so no hair colour or hairstyle touches it
  const IRIS = hex(B.hair[1]);
  for (let y = 1; y < CELL_H - 1; y++) for (let x = 1; x < CELL_W - 1; x++) {
    const i = y * CELL_W + x; if (K[i] !== HAIR || A.pal[SRC[i]] !== IRIS) continue;
    let hair = false, skin = false;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue;
      const n = K[i + dy * CELL_W + dx]; if (n === HAIR) hair = true; else if (n === SKINK) skin = true; }
    if (!hair && skin) { C[i] = IRIS; K[i] = LINE; }
  }
  // anchors
  let topY = 99, neckY = 99, footY = 0, waistY = 99;
  for (let i = 0; i < CN; i++) {
    const k = K[i], y = (i / CELL_W) | 0;
    if (!k) continue;
    footY = Math.max(footY, y);
    if (k === HAIR) topY = Math.min(topY, y);
    if (k === CLOTH || k === LOWER) neckY = Math.min(neckY, y);
    if (k === LOWER) waistY = Math.min(waistY, y);
  }
  if (neckY === 99) neckY = topY + 16;
  if (waistY === 99) waistY = neckY + 10;
  let hx0 = 99, hx1 = -1, tx0 = 99, tx1 = -1, lx0 = 99, lx1 = -1;
  for (let y = 0; y < CELL_H; y++) for (let x = 0; x < CELL_W; x++) {
    const k = K[y * CELL_W + x];
    if ((k === HAIR || k === SKINK) && y >= topY && y < neckY) { hx0 = Math.min(hx0, x); hx1 = Math.max(hx1, x); }
    if ((k === CLOTH) && y >= neckY && y < Math.min(waistY, neckY + 8)) { tx0 = Math.min(tx0, x); tx1 = Math.max(tx1, x); }
    if (k && k !== BLADE && k !== SKINK && y >= waistY && y <= footY - 3) { lx0 = Math.min(lx0, x); lx1 = Math.max(lx1, x); }
  }
  if (tx1 < 0) { tx0 = hx0 + 2; tx1 = hx1 - 2; }
  if (lx1 < 0) { lx0 = tx0; lx1 = tx1; }
  const a = { topY, neckY, footY, waistY, hx0, hx1, tx0, tx1, lx0, lx1, cx: (hx0 + hx1) / 2, tcx: (tx0 + tx1) / 2 };
  const at0 = (x, y) => (x < 0 || y < 0 || x >= CELL_W || y >= CELL_H ? -1 : y * CELL_W + x);
  // garments follow the body's bob and lean, never the swinging sleeves: the torso is the idle torso, moved with the head
  let eyeX = -1;
  for (let y = topY; y < neckY; y++) for (let x = 1; x < CELL_W - 1; x++) {
    if (K[y * CELL_W + x] !== LINE) continue;
    if (K[y * CELL_W + x + 1] === SKINK || K[y * CELL_W + x - 1] === SKINK || K[(y + 1) * CELL_W + x] === SKINK) eyeX = Math.max(eyeX, x);
  }
  a.eyeX = eyeX;
  // the idle torso's cloth (its top rows), to find the torso again in any frame
  a.torsoPts = [];
  for (let y = neckY; y <= neckY + 6; y++) for (let x = tx0; x <= tx1; x++) if (K[y * CELL_W + x] === CLOTH) a.torsoPts.push([x, y]);
  Object.assign(a, { gtx0: tx0, gtx1: tx1, gtcx: a.tcx });
  if (row !== 0 || col !== 0) {
    const R = compose(sex, style, color, outfit, 0, 0, 'idle').a, dy = opt.idle !== undefined ? opt.idle : topY - R.topY, dx = eyeX < 0 ? 0 : Math.max(0, Math.min(2, eyeX - R.eyeX));
    neckY = R.neckY + dy; waistY = R.waistY + dy;
    Object.assign(a, { neckY, waistY, tx0: R.tx0 + dx, tx1: R.tx1 + dx, tcx: R.tcx + dx });
    // garments follow the torso of THIS frame: the idle torso's cloth, slid sideways to where it best lies on this
    // frame's cloth (a lean, a twist in a wind-up); a tie keeps the head's shift, so a still torso stays put
    let gx = dx, best = -1e9;
    for (let sx = -8; sx <= 8; sx++) {
      let sc = 0;
      for (const [x, y] of R.torsoPts) { const j = at0(x + sx, y + dy); if (j < 0) { sc--; continue; } const k = K[j]; if (k === CLOTH || k === LOWER) sc++; else if (k === EMPTY) sc--; }
      if (sc > best || (sc === best && Math.abs(sx - dx) < Math.abs(gx - dx))) { best = sc; gx = sx; }
    }
    Object.assign(a, { gtx0: R.tx0 + gx, gtx1: R.tx1 + gx, gtcx: R.tcx + gx });
  }
  const at = (x, y) => (x < 0 || y < 0 || x >= CELL_W || y >= CELL_H ? -1 : y * CELL_W + x);
  // no bag (female body, at the user's word): the strap is its own brown and the hair's darks, a diagonal across the
  // torso; find it from its brown px, grow it through the dark px touching it, and fill it with the shirt beside it
  if (sex === 'female') {
    // the strap's end by the hand (its brown dark 513d32) is grown into as well, a row or two past the waist, so the
    // walk leaves no chip of it beside the swinging hand
    const STRAP = 0x6e4c38, STRAP_DK = 0x513d32, T0s = a.gtx0, x0 = T0s + 3, x1 = T0s + 12, y0 = neckY - 1, y1 = waistY + 2;
    const mark = new Uint8Array(CN);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * CELL_W + x; if (SRC[i] !== 255 && A.pal[SRC[i]] === STRAP) mark[i] = 1; }
    for (let pass = 0; pass < 4; pass++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * CELL_W + x; if (mark[i] || !(K[i] === HAIR || (SRC[i] !== 255 && A.pal[SRC[i]] === STRAP_DK && y < waistY))) continue;
      for (let dy = -1; dy <= 1 && !mark[i]; dy++) for (let dx = -1; dx <= 1; dx++) { const j = at(x + dx, y + dy); if (j >= 0 && mark[j]) { mark[i] = 1; break; } }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * CELL_W + x; if (!mark[i]) continue;
      let j = -1;
      for (let d = 1; d <= 4 && j < 0; d++) for (const dx of [-d, d]) { const q = at(x + dx, y); if (q >= 0 && !mark[q] && (K[q] === CLOTH || K[q] === LOWER)) { j = q; break; } }
      if (j >= 0) { C[i] = C[j]; K[i] = K[j]; SRC[i] = SRC[j]; }
    }
    // the sprite's collar shows one px of neck between the strap's two runs: with the strap gone it is a lone dot of skin
    // in the shirt ("bagian atasnya jg ada titik yg seperti warna kulit"); it is shirt as well
    for (let y = neckY; y <= neckY + 1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * CELL_W + x; if (K[i] !== SKINK || K[i + CELL_W] !== CLOTH) continue;
      let by = false; for (let dy = -1; dy <= 1 && !by; dy++) for (let dx = -1; dx <= 1; dx++) { const q = at(x + dx, y + dy); if (q >= 0 && mark[q]) { by = true; break; } }
      if (!by) continue;
      let j = -1;
      for (let d = 1; d <= 4 && j < 0; d++) for (const dx of [-d, d]) { const q = at(x + dx, y); if (q >= 0 && K[q] === CLOTH) { j = q; break; } }
      if (j >= 0) { C[i] = C[j]; K[i] = K[j]; SRC[i] = SRC[j]; }
    }
  }
  // the male face: hers, under his own hair (below), with no nose and a sharper jaw (the back-lower corner of the face cut on a diagonal toward the
  // chin: outline where it is cut, the shade step inside). His eyes are the sprite's own, the same as hers.
  if (sex === 'male') {
    const GLINT = 0xf7dbb0, EDGE = 0xb67457, line = B.outline;
    // the near eye: its glint over the pupil; where the user drew it shut (in the talk), the idle's eye, moved with the head
    let gx = -1, gy = -1;
    for (let y = a.topY; y < neckY - 1 && gx < 0; y++) for (let x = 1; x < CELL_W - 2; x++) {
      const i = y * CELL_W + x;
      if (C[i] === GLINT && C[i + 1] === line && C[i + CELL_W] === line && C[i + CELL_W + 1] === line) { gx = x; gy = y; break; }
    }
    if (gx >= 0) { a.glX = gx; a.glY = gy; }
    else if (row !== 0 || col !== 0) {
      const R = compose(sex, style, color, outfit, 0, 0, 'idle').a;
      if (R.glX !== undefined) { gx = R.glX + (a.hx0 - R.hx0); gy = R.glY + (topY - R.topY); }   // moved with the back of the head
    }
    if (gx >= 0) { const x = gx, y = gy;
      // the jaw: the last three face rows above the collar, from the back of the skin run under the eye
      const rows = []; for (let yy = neckY - 1; yy > y + 2 && rows.length < 3; yy--) if (K[yy * CELL_W + x] === SKINK) rows.push(yy);
      rows.forEach((yy, r) => {                                         // r 0 = the bottom row: cut deepest
        let xl = x; while (xl - 1 >= 0 && K[yy * CELL_W + xl - 1] === SKINK && x - xl < 9) xl--;
        const cut = [2, 1, 0][r], shade = 1;
        for (let k = 0; k < cut + shade; k++) { const j = yy * CELL_W + xl + k; if (xl + k >= x) break;
          if (k < cut) { C[j] = line; K[j] = LINE; } else C[j] = EDGE; }
      });
      // her face under his own hair (the user's choice): over a band about the near eye (3 rows above it to 7 below, 9 px
      // behind it to 6 in front), her skin, eyes and the lines that touch them are laid in, lined up on the eye; his
      // fringe over the eyes stays, and so does whatever his frame draws that his idle does not (a mouth, a shut eye).
      // His skin where hers is hair: behind the eye it stays (his cheek), in front of her face it goes (the nose).
      const FS = faceSource(), I = idleFace(ak);
      if (FS && I) for (let v = -3; v <= 7; v++) for (let u = -9; u <= 6; u++) {
        const tx = x + u, ty = y + v; if (tx < 0 || ty < 0 || tx >= CELL_W || ty >= CELL_H) continue;
        const t = ty * CELL_W + tx, mine = SRC[t], ix = I.gx + u, iy = I.gy + v;
        const still = ix >= 0 && iy >= 0 && ix < CELL_W && iy < CELL_H && I.cell[iy * CELL_W + ix] === mine;
        if (!still) continue;                                              // his own animated detail
        const f = FS.face[(FS.gy + v) * CELL_W + FS.gx + u];
        if (f) { if (K[t] === HAIR && v < 0) continue; C[t] = f === -1 ? line : f; K[t] = f === -1 ? LINE : SKINK; SRC[t] = 255; }
        else if (K[t] === SKINK && u > 3) { C[t] = -1; K[t] = EMPTY; SRC[t] = 255; }
      }
      for (let v = 0; v <= 7; v++) for (let u = 3; u <= 7; u++) {          // a line where the face now meets the background
        const t = (y + v) * CELL_W + x + u;
        if (K[t] === SKINK && K[t + 1] === EMPTY) { C[t + 1] = line; K[t + 1] = LINE; SRC[t + 1] = 255; }
      }
    }
  }
  // the spine in this frame (the neck's centre) and the torso proper: per row, the run of cloth through the spine,
  // stopped by the sprite's own lines, so an arm lying over the body is not torso. Armour and belts go only here.
  let nN = 0, sN = 0;
  for (const y of [neckY - 1, neckY]) for (let x = 0; x < CELL_W; x++) if (K[y * CELL_W + x] === SKINK) { nN++; sN += x; }
  const spineX = nN ? Math.round(sN / nN) : Math.round(a.tcx), TORSO = new Uint8Array(CN);
  for (let y = neckY; y <= waistY + 2; y++) {
    const ok = (x) => { const i = at(x, y); return i >= 0 && (K[i] === CLOTH || K[i] === LOWER) && Math.abs(x - spineX) <= 6; };
    let c = -1; for (const d of [0, -1, 1, -2, 2]) if (ok(spineX + d)) { c = spineX + d; break; }
    if (c < 0) continue;
    let l = c, r = c; while (ok(l - 1)) l--; while (ok(r + 1)) r++;
    for (let x = l; x <= r; x++) TORSO[y * CELL_W + x] = 1;
  }
  // short sleeves: below a cap of three rows, the shirt on each arm becomes the arm itself, in the skin's own steps.
  // The torso is found in this frame, row by row: the run of shirt px through the neck's centre (at most 5 px each
  // side); shirt px outside that run are sleeve. A lean or a stride moves the torso, never punches skin into it.
  if (O.sleeves === 'short') {
    const top = B.groups.top.map(hex), SKN = [0xb67457, 0xb67457, 0xe7ae88, 0xf4cf9f, 0xf7dbb0];
    const isTop = (i) => i >= 0 && K[i] === CLOTH && SRC[i] !== 255 && top.includes(A.pal[SRC[i]]);
    const xc = spineX;
    for (let y = neckY + 3; y < waistY; y++) {
      let c = -1;
      for (const d of [0, -1, 1, -2, 2]) if (isTop(at(xc + d, y))) { c = xc + d; break; }
      let l = c, r = c;
      if (c >= 0) { while (l - 1 >= xc - 5 && isTop(at(l - 1, y))) l--; while (r + 1 <= xc + 5 && isTop(at(r + 1, y))) r++; }
      for (let x = 0; x < CELL_W; x++) {
        const i = y * CELL_W + x; if (!isTop(i) || (c >= 0 && x >= l && x <= r)) continue;
        C[i] = SKN[top.indexOf(A.pal[SRC[i]])]; K[i] = SKINK;
      }
    }
  }
  const s = opt.sw ?? swingOf(anim, col);

  // parts: unions of ellipses, capsules and polygons in cell px, shaded like the sprites (lit up-left, a seam where
  // they lie over the body), drawn behind ('back': only into empty px) or in front (never over hands, face or blade)
  const HR = hairRamp(sex, color);
  /** @param {Array<any>} prims @param {number[]} ramp @param {'back' | 'front'} layer @param {{ hair?: boolean, over?: number, flat?: boolean, onBody?: boolean, torso?: boolean, overHair?: boolean, underHair?: boolean }} [o] */
  function part(prims, ramp, layer, o = {}) {
    const inside = (x, y) => {
      const px = x + 0.5, py = y + 0.5;
      for (const p of prims) {
        if (p[0] === 'e' && ((px - p[1]) / p[3]) ** 2 + ((py - p[2]) / p[4]) ** 2 <= 1) return true;
        if (p[0] === 'c') {
          const [, x0, y0, x1, y1, r0, r1] = p, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
          const t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / L)), qx = x0 + dx * t - px, qy = y0 + dy * t - py;
          if (qx * qx + qy * qy <= (r0 + (r1 - r0) * t) ** 2) return true;
        }
        if (p[0] === 'p') {
          const v = p[1]; let inn = false;
          for (let i = 0, j = v.length - 2; i < v.length; j = i, i += 2) {
            if ((v[i + 1] > py) !== (v[j + 1] > py) && px < (v[j] - v[i]) * (py - v[i + 1]) / (v[j + 1] - v[i + 1]) + v[i]) inn = !inn;
          }
          if (inn) return true;
        }
      }
      return false;
    };
    const M = new Uint8Array(CN);
    for (let y = 0; y < CELL_H; y++) for (let x = 0; x < CELL_W; x++) if (inside(x, y)) M[y * CELL_W + x] = 1;
    const mid = ramp.length >= 5 ? 2 : 1;
    for (let y = 0; y < CELL_H; y++) for (let x = 0; x < CELL_W; x++) {
      const i = y * CELL_W + x; if (!M[i]) continue;
      if (layer === 'back' && K[i] !== EMPTY) continue;
      if (o.onBody && K[i] !== CLOTH && K[i] !== LOWER) continue;      // worn on the body: never past its edge
      if (o.torso && !TORSO[i]) continue;                               // on the torso only: never over an arm
      if (o.overHair && K[i] !== EMPTY && K[i] !== HAIR) continue;
      if (o.underHair && K[i] === HAIR) continue;                       // under the hair hanging down the back     // over the hair hanging down the back, under the body
      if (layer === 'front' && (K[i] === SKINK && !(o.over !== undefined && y >= o.over)) ) continue;
      if (layer === 'front' && (K[i] === BLADE || K[i] === LINE && K[i] === HAIR)) continue;
      const m = (dx, dy) => { const j = at(x + dx, y + dy); return j >= 0 && M[j]; };
      let k = mid;
      if (!o.flat) {
        if (!m(0, -1) || !m(-1, 0)) k++;
        if (!m(0, 1) || !m(1, 0)) k--;
        if (o.hair && ((x * 2 + (y >> 1)) % 5 === 0)) k--;          // strands
        if (o.hair && !m(0, -1) && !m(0, -2)) k = Math.min(ramp.length - 1, k + 1);
      }
      if (layer === 'front') for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = at(x + dx, y + dy); if (j >= 0 && !M[j] && K[j] > LINE) k = 0; }   // the seam
      C[i] = ramp[Math.max(0, Math.min(ramp.length - 1, k))]; K[i] = o.hair ? HAIR : CLOTH; CH[i] = 1;
    }
  }

  const { hx0: X0, hx1: X1, cx, gtx0: T0, gtx1: T1, gtcx: tcx } = a, hw = (X1 - X0) / 2;
  const CH = new Uint8Array(CN);   // px this compose changed: the outline pass only works round them
  // the near eye before any fringe is laid over it (a blink still finds it under a new style's hair)
  const EYE = opt.blink ? glintIn(C, B.outline, a.topY, neckY - 1) : null, EYEFAR = EYE && C[EYE[1] * CELL_W + EYE[0] + 4] === B.outline && C[(EYE[1] + 1) * CELL_W + EYE[0] + 4] === B.outline;
  if (style > 0 && HAIRDO[sex][style]) wearHairdo(sex, style, color, ak, row, col, anim, opt, { C, K, SRC, CH, a, neckY, at, outfit });
  // outfit parts (not on the guard uniform, which is its own drawing)
  for (const p of O.parts) {
    if (p === 'cloak') { part([['p', [T0 + 1, neckY - 1, T0 + 8, neckY, T0 + 7, footY - 4, T0 - 7 + s, footY - 5, T0 - 4 + s * 0.5, neckY + 6]]], CLOAK, 'back');
      part([['e', tcx - 1, neckY + 1, (T1 - T0) / 2 + 1, 2.4], ['p', [T0, neckY + 1, T0 + 5, neckY + 1, T0 + 4, neckY + 9, T0 - 1, neckY + 8]]], CLOAK, 'front');
      part([['e', T1 - 3, neckY + 2, 1.3, 1.3]], GOLD, 'front', { flat: true }); }
    if (p === 'scarf') { part([['e', tcx, neckY + 1, (T1 - T0) / 2 + 0.5, 2.2]], SCARF, 'front');
      const ty = anim === 'run' || anim === 'dodge' ? 3 : 8;
      part([['c', T0 + 2, neckY + 1, T0 - 4 + s * 2, neckY + ty - 2, 2.2, 1.8], ['c', T0 - 4 + s * 2, neckY + ty - 2, T0 - 7 + s * 3, neckY + ty + 2, 1.8, 1.3]], SCARF, 'back'); }
    if (p === 'belt') { part([['p', [a.lx0 - 0.5, waistY - 0.5, a.lx1 + 1.5, waistY - 0.5, a.lx1 + 1.5, waistY + 1.5, a.lx0 - 0.5, waistY + 1.5]]], LEATHER, 'front', { flat: true, onBody: true, torso: true });
      part([['e', T1 - 3, waistY + 0.5, 1.3, 1.3]], GOLD, 'front', { flat: true, onBody: true, torso: true }); }
    if (p === 'quiver') { part([['c', T0 - 3, neckY - 3, T0 + 3, waistY + 1, 2, 1.8]], LEATHER, 'front', { overHair: true });
      part([['e', T0 - 4, neckY - 4.5, 1.5, 1.3], ['e', T0 - 2, neckY - 5, 1.3, 1.3]], FLETCH, 'front', { flat: true, overHair: true }); }
    if (p === 'hood') part([['e', T0 + 1, neckY - 0.5, 3.4, 2.8]], HOODIE, 'back');   // behind the neck only, nothing at the front
    if (p === 'collar') part([['e', tcx, neckY + 1, (T1 - T0) / 2 + 0.5, 1.8]], GOLD, 'front');
    if (p === 'pouch') part([['e', T0 + 1.5, waistY + 2.5, 2.2, 2.2]], LEATHER, 'front', { over: waistY });
    if (p === 'strap') part([['c', T1 - 1.5, neckY + 1.5, T0 + 1.5, waistY - 0.5, 0.8, 0.8]], LEATHER, 'front', { flat: true, onBody: true });
    if (p === 'dress') { const hs = s * 0.5, hem = footY - 3;      // an A-line skirt from the waist, its hem swaying a little
      part([['p', [tcx - 4.5, waistY - 0.5, tcx + 5.5, waistY - 0.5, tcx + 8 + hs, hem, tcx - 7 + hs, hem]], ['e', tcx + 0.5 + hs, hem, 7.5, 1.7]], DRESS, 'front', { underHair: true, over: waistY + 5 }); }
    if (p === 'ribbon') { part([['p', [tcx - 4.5, waistY - 1.5, tcx + 5.5, waistY - 1.5, tcx + 5.5, waistY + 0.5, tcx - 4.5, waistY + 0.5]]], RIBBON, 'front', { flat: true, underHair: true });
      part([['e', tcx - 6, waistY - 1.5, 1.8, 1.3], ['e', tcx - 6, waistY + 1, 1.6, 1.2], ['c', tcx - 5, waistY, tcx - 7 + s, waistY + 5, 0.9, 0.7]], RIBBON, 'back'); }
    if (p === 'fur') part([['e', tcx - 0.5, neckY + 0.5, (T1 - T0) / 2 + 0.5, 1.7]], FUR, 'front');
  }
  // hands and bare arms (female body, every outfit): a 1 px line in the sprite's own outline colour on the cloth
  // beside them, so a hand reads on a white dress as on a dark coat
  if (sex === 'female') {
    const edge = [];
    for (let y = neckY + 2; y < footY; y++) for (let x = 1; x < CELL_W - 1; x++) {
      const i = y * CELL_W + x; if (K[i] !== CLOTH && K[i] !== LOWER) continue;
      // beside and under the hand only: a line over it would sit on the wrist, between the hand and its own sleeve, and
      // reads as an outline left behind when the arm swings ("outline ketinggalan kalo gerak di bagian tangan")
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1]]) { const j = at(x + dx, y + dy); if (j >= 0 && K[j] === SKINK) { edge.push(i); break; } }
    }
    for (const i of edge) { C[i] = B.outline; K[i] = LINE; }
  }
  // one outline round everything new: every empty px beside a drawn, non-outline px
  const line = B.outline, add = [];
  for (let i = 0; i < CN; i++) {
    if (K[i]) continue;
    const x = i % CELL_W, y = (i / CELL_W) | 0;
    let near = false; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const j = at(x + dx, y + dy); if (j >= 0 && CH[j]) near = true; }
    if (!near) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = at(x + dx, y + dy); if (j >= 0 && K[j] > LINE && K[j] !== HAIR) { add.push(i); break; } }
  }
  for (const i of add) { C[i] = line; K[i] = LINE; }
  if (style > 0 && a.lidX !== undefined) {
    const gx = a.lidX;
  // after the outline pass, where a design replaced the hair:
    // the old hair's outline that is left standing alone (it edged hair that swung out over the back in a walk frame,
    // a px off the body): a line with no hair, skin or cloth round it goes, over the head and shoulders
    // first a lone px of cloth walled in by lines on all four sides behind the head (a nub of the shirt the old hair hid)
    for (let y = Math.max(1, a.topY - 2); y < Math.min(CELL_H - 1, neckY + 14); y++) for (let x = 1; x < gx; x++) {
      const i = y * CELL_W + x; if (K[i] !== CLOTH && K[i] !== LOWER) continue;
      const nb = [i - 1, i + 1, i - CELL_W, i + CELL_W];
      if (nb.every((n) => K[n] === LINE || K[n] === HAIR)) {   // walled by lines, or by the hair laid round it: it takes the hair's tone
        const h = nb.find((n) => K[n] === HAIR);
        if (h !== undefined) { C[i] = C[h]; K[i] = HAIR; } else { C[i] = -1; K[i] = EMPTY; } SRC[i] = 255; }
    }
    for (let pass = 0; pass < 4; pass++) {
      const drop = [];
      for (let y = Math.max(1, a.topY - 2); y < Math.min(CELL_H - 1, neckY + 14); y++) for (let x = 1; x < CELL_W - 1; x++) {
        const i = y * CELL_W + x; if (K[i] !== LINE) continue;
        let fill = false; for (let dy = -1; dy <= 1 && !fill; dy++) for (let dx = -1; dx <= 1; dx++) if (K[i + dy * CELL_W + dx] > LINE) { fill = true; break; }
        if (!fill) drop.push(i);
      }
      if (!drop.length) break;
      for (const i of drop) { C[i] = -1; K[i] = EMPTY; SRC[i] = 255; }
    }
  }
  // a blink: the near eye (a glint over the pupil, three rows) and the far eye (a line px four to the right).
  // Half-shut: the lid comes down over the glint. Shut: one lash line across the middle row, skin above and below.
  if (opt.blink) {
    const GLINT = 0xf7dbb0, SK = 0xf4cf9f, line = B.outline, put = (j, c, k) => { if (j >= 0 && (K[j] === SKINK || K[j] === LINE)) { C[j] = c; K[j] = k; } };   // the eye only, never a fringe over it
    // the eye to shut: the design's under a new style, else the sprite's (found before any fringe was laid over it)
    const E0 = style > 0 ? (a.lidX !== undefined ? [a.lidX, a.lidY] : null) : EYE;
    // an eye, the sprite's and every design's: a glint, a line right of it, two rows under them, the lower right px
    // brown (HAIR, it follows the hair colour, as in the sprite). Shut: the middle row is the lash, the rest skin
    const lid = (x, y, lash) => { const j = at(x, y); if (j >= 0 && (K[j] === LINE || K[j] === HAIR || (K[j] === SKINK && C[j] === GLINT_HEX))) {
      C[j] = lash ? line : SK; K[j] = lash ? LINE : SKINK; } };
    if (E0) {
      const [ex, ey] = E0;
      if (opt.blink === 1) put(ey * CELL_W + ex, line, LINE);
      else {
        for (let v = 0; v < 3; v++) for (let u = 0; u < 2; u++) lid(ex + u, ey + v, v === 1);
        // the far eye sits on the face's edge: shut, its top px takes the edge's colour from above, its lower px stay the lash
        if (style > 0 || EYEFAR) { const j = at(ex + 4, ey), u = at(ex + 4, ey - 1);
          if (j >= 0 && u >= 0 && K[j] === LINE && (K[u] === HAIR || K[u] === LINE)) { C[j] = C[u]; K[j] = K[u]; SRC[j] = SRC[u]; } }
      }
    }
  }
  if (opt.flash) for (let i = 0; i < CN; i++) if (K[i] === BLADE) C[i] = (C[i] >> 16 & 255) + (C[i] >> 8 & 255) + (C[i] & 255) > 330 ? 0xffffff : 0xdfe8f4;
  // a blade held in front: the sprite hides the stretch between the blade and the hand behind the head, so the blade's
  // last visible cross-section is carried on, a whole px at a time along its own axis, until it meets the hand
  if (bladeFront) {
    const bl = []; for (let i = 0; i < CN; i++) if (K[i] === BLADE) bl.push([i % CELL_W, (i / CELL_W) | 0, C[i]]);
    if (bl.length > 3) {
      const mx = bl.reduce((n, p) => n + p[0], 0) / bl.length, my = bl.reduce((n, p) => n + p[1], 0) / bl.length;
      let sxx = 0, sxy = 0, syy = 0; for (const [x, y] of bl) { sxx += (x - mx) ** 2; sxy += (x - mx) * (y - my); syy += (y - my) ** 2; }
      const th = 0.5 * Math.atan2(2 * sxy, sxx - syy); let ux = Math.cos(th), uy = Math.sin(th);
      const hx = a.tcx + 1, hy = a.neckY + 3; if ((hx - mx) * ux + (hy - my) * uy < 0) { ux = -ux; uy = -uy; }   // toward the hand
      const pr = bl.map((p) => (p[0] - mx) * ux + (p[1] - my) * uy), pmin = Math.min(...pr);
      // the tip's piece: from the tip toward the hand until the first gap (the hilt may show by the hand, apart)
      const ps = [...pr].sort((p, q) => p - q); let pm = ps[0]; for (const p of ps) { if (p - pm > 1.5) break; pm = p; }
      const sec = bl.filter((_, k) => pr[k] <= pm && pr[k] >= pm - 1.2);
      // the hidden stretch, drawn in front (the user's word: in the light attack the sword is always in front). If the
      // blade shows again by the hand (its root or hilt), the gap between the two pieces is filled on a straight line;
      // else the tip's piece is carried on along its own axis over hair and lines only, until it meets the hand or
      // sleeve, so it never crosses the face. Never longer than the sprite's own blade.
      const far = bl.filter((_, k) => pr[k] > pm + 1.5), L = bladeLenOf(sex, ak);
      const mid = (S) => [S.reduce((n, p) => n + p[0], 0) / S.length, S.reduce((n, p) => n + p[1], 0) / S.length];
      const bodyAt = (j) => j >= 0 && (K[j] === SKINK || K[j] === CLOTH || K[j] === LOWER);
      const sleeveLine = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => bodyAt(at(x + dx, y + dy)));
      const put = (S, ox, oy) => { for (const [x, y, col] of S) { const j = at(x + ox, y + oy); if (j >= 0 && K[j] !== BLADE && (K[j] === HAIR || K[j] === LINE || K[j] === EMPTY)) { C[j] = col; K[j] = BLADE; } } };
      // on along the axis from a piece's hand end, over hair and lines, until the hand or the sleeve's outline
      const carry = (S, n) => { const E = mid(S);
        for (let k = 1; k <= n; k++) {
          const ox = Math.round(ux * k), oy = Math.round(uy * k), cx = Math.round(E[0]) + ox, cy = Math.round(E[1]) + oy, c = at(cx, cy);
          if (bodyAt(c) || (c >= 0 && K[c] === LINE && sleeveLine(cx, cy))) break;
          put(S, ox, oy);
        } };
      if (far.length) {
        // the pieces along the axis (a stray px under the hair, the root or hilt by the hand): each gap between one
        // piece's hand end and the next piece is filled on a straight line
        const idx = bl.map((_, k) => k).sort((p, q) => pr[p] - pr[q]), pieces = [[idx[0]]];
        for (let n = 1; n < idx.length; n++) { if (pr[idx[n]] - pr[idx[n - 1]] > 1.5) pieces.push([]); pieces[pieces.length - 1].push(idx[n]); }
        for (let n = 0; n + 1 < pieces.length; n++) {
          const hi = pr[pieces[n][pieces[n].length - 1]], S = pieces[n].filter((k) => pr[k] >= hi - 1.2).map((k) => bl[k]), E0 = mid(S);
          let fx = 0, fy = 0, fd = 1e9;
          for (const k of pieces[n + 1]) { const [x, y] = bl[k], d = (x - E0[0]) ** 2 + (y - E0[1]) ** 2; if (d < fd) { fd = d; fx = x; fy = y; } }
          const m = Math.max(Math.abs(fx - E0[0]), Math.abs(fy - E0[1]));
          for (let k = 1; k < m; k++) put(S, Math.round((fx - E0[0]) * k / m), Math.round((fy - E0[1]) * k / m));
        }
      } else carry(sec, Math.round(L - (pm - pmin)));
    }
  }
  // the sword: the shoulder it turns about, and the blade px farthest from it (where a slash's smear ends)
  { const px = a.tcx + 1, py = a.neckY + 3; let best = -1, bx = px + 12, by = py;
    for (let i = 0; i < CN; i++) if (K[i] === BLADE) { const x = i % CELL_W, y = (i / CELL_W) | 0, d = (x - px) ** 2 + (y - py) ** 2; if (d > best) { best = d; bx = x; by = y; } }
    Object.assign(a, { pivX: px, pivY: py, tipX: bx, tipY: by }); }
  // the skin tone: every skin px of the finished frame (the sprite's, a design face's, a bare arm's, a shut eye's lid)
  if (opt.skin) for (let i = 0; i < CN; i++) if (K[i] === SKINK) C[i] = skinOf(C[i], opt.skin);
  // runs
  const runs = [], cols = [];
  for (let y = 0; y < CELL_H; y++) {
    let x = 0;
    while (x < CELL_W) {
      const c = C[y * CELL_W + x]; if (c < 0) { x++; continue; }
      let n = 1; while (x + n < CELL_W && C[y * CELL_W + x + n] === c) n++;
      runs.push(x, y, n); cols.push(c); x += n;
    }
  }
  F = { runs: Int16Array.from(runs), cols: Uint32Array.from(cols), a };
  COMPOSED.set(key, F); return F;
}
const DIM = new Map();
const dimOf = (o) => { let d = DIM.get(o); if (d === undefined) { const r = o >> 16 & 255, g = o >> 8 & 255, b = o & 255; d = (Math.round(r * 0.5 + 10) << 16) | (Math.round(g * 0.55 + 16) << 8) | Math.round(b * 0.62 + 30); DIM.set(o, d); } return d; };
/** @param {any} ui @param {Composed} F */
function drawComposed(ui, F, x0, y0, flip = false, dim = false) {
  const r = F.runs;
  for (let i = 0, k = 0; i < r.length; i += 3, k++) {
    const x = flip ? CELL_W - r[i] - r[i + 2] : r[i];
    ui.rect(x0 + x, y0 + r[i + 1], r[i + 2], 1, dim ? dimOf(F.cols[k]) : F.cols[k]);
  }
}

// ---- state ---------------------------------------------------------------------------------------------------------
const PREVIEW = ['idle'];   // at the user's word (13 Des 2026): no animation preview to browse; the figure breathes and blinks
const clamp6 = (v) => Math.max(0, Math.min(5, +(v ?? 0) || 0));
const st = {
  sex: QS.get('sex') === 'male' ? 'male' : 'female',
  style: 0, color: clamp6(QS.get('color')), skin: clamp6(QS.get('skin')), outfit: 0,
  anim: Math.max(0, PREVIEW.indexOf(QS.get('anim') ?? 'idle')), saved: 0, picked: '',
};
const saved = { female: { style: 0, color: 0, skin: 0, outfit: 0 }, male: { style: 0, color: 0, skin: 0, outfit: 0 } };
try { Object.assign(saved, JSON.parse(localStorage.getItem('zabuza.look') ?? '{}')); } catch { /* none yet */ }
// a look saved before these hairstyles (or while the old, dropped ones existed) keeps its colour and outfit, not its style
if (!saved.hairdo) for (const sx of ['female', 'male']) saved[sx].style = 0;
for (const sx of ['female', 'male']) { saved[sx].style = 0; saved[sx].skin = clamp6(saved[sx].skin); saved[sx].outfit = 0; }   // a look saved before skin tones: the sprite's own; no outfit choice: Outfit 1

/** the light attack, posed after the user's reference (stance, anticipation held, smear, hit held, follow-through,
 * recover, overshoot): the user's own atlas frames, a lean in whole px and a computed smear that ends at the blade */
// in whole 60 Hz ticks: slow in, fast through the swing, held on the hit, eased out (0.8 s, quicker at the user's word). The feet never slide: the frames'
// own lunge carries the body, and the settle after it sinks at the waist, never the whole sprite.
const SLASH = [
  { anim: 'guard', col: 0, n: 4 },                                              // stance
  { anim: 'heavy', col: 1, n: 3, front: true },                                 // the wind-up begins
  { anim: 'heavy', col: 2, n: 7, front: true },                                // anticipation (held)
  { anim: 'heavy', col: 3, n: 2, front: true },                                 // the swing starts
  { anim: 'heavy', col: 5, n: 2, smear: { span: 100, w: 4 } },                  // over the top
  { anim: 'light', col: 4, n: 2, smear: { span: 170, w: 7 } },                  // smear 1
  { anim: 'light', col: 4, n: 3, smear: { span: 120, w: 5 }, flash: true },     // hit: the blade flashes
  { anim: 'light', col: 4, n: 5, smear: { span: 80, w: 3 } },                   // hit (held), the smear thinning
  { anim: 'heavy', col: 7, n: 3, smear: { span: 45, w: 2.5 } },                 // follow-through
  { anim: 'heavy', col: 8, n: 3, smear: { span: 22, w: 1.6 } },                 // the last of it
  { anim: 'heavy', col: 5, n: 4 },                                              // recover
  { anim: 'guard', col: 0, n: 4, sink: 1 },                                     // settle: 1 px at the waist
  { anim: 'guard', col: 0, n: 6 },                                              // stance
];
const SLASH_TICKS = SLASH.reduce((n, k) => n + k.n, 0), REST_TICKS = 36;
const slashKey = (k) => ({ row: ANIMS.anims[k.anim].row, col: k.col, anim: k.anim, dx: k.dx, dy: k.dy, sink: k.sink, smear: k.smear, front: k.front, dust: k.dust, flash: k.flash });
/** the atlas frame of an animation at time t: loops cycle; one-shots play, then rest on idle for 0.7 s */
// getting up ("bikin animasi dari tiduran ke duduk atau berdirinya bagus"): only whole frames that read clean, no turned
// in-betweens (a face turned part way reads uncanny). Lying with the eyes shut, they open, blink slow, the body sits up
// (the sit row, settling 1 px), a breath and a blink sitting, then the land's crouch rises to standing. [anim, col, ticks, blink, dy]
const GETUP = [
  ['defeat', 7, 60, 0, 0], ['defeat', 9, 5, 0, 0], ['defeat', 7, 8, 0, 0], ['defeat', 9, 5, 0, 0], ['defeat', 8, 40, 0, 0],
  ['defeat', 9, 3, 0, 0], ['defeat', 7, 6, 0, 0], ['defeat', 9, 3, 0, 0], ['defeat', 8, 30, 0, 0],
  ['sit', 0, 5, 0, 1], ['sit', 0, 40, 0, 0], ['sit', 0, 3, 1, 0], ['sit', 0, 6, 2, 0], ['sit', 0, 3, 1, 0], ['sit', 0, 30, 0, 0],
  ['land', 1, 9, 0, 0], ['land', 2, 7, 0, 0], ['land', 3, 7, 0, 0],
];
const GETUP_T = GETUP.reduce((s, k) => s + k[2], 0), GETUP_REST = 70;
function getupAt(t, ak) {
  let k = Math.floor(t * 60 + 1e-6) % (GETUP_T + GETUP_REST);
  for (const [anim, col, n, blink, dy] of GETUP) {
    if (k < n) return { row: ANIMS.anims[anim].row, col, anim, blink, dy };
    k -= n;
  }
  return withLife('idle', k / 60, loopAt('idle', k / 60, ak));
}
function frameAt(name, t, ak = BODY[st.sex].sprite) {
  if (name === 'getup') return getupAt(t, ak);
  if (name === 'light') {
    let tt = Math.floor(t * 60 + 1e-6) % (SLASH_TICKS + REST_TICKS);
    for (const k of SLASH) { if (tt < k.n) return slashKey(k); tt -= k.n; }
    return withLife('idle', t, loopAt('idle', t, ak));
  }
  const a = ANIMS.anims[name];
  if (a.loop) return withLife(name, t, loopAt(name, t, ak));
  const len = a.frames / a.fps, T = len + 0.7, tt = t % T;
  return tt < len ? { row: a.row, col: Math.min(a.frames - 1, Math.floor(tt * a.fps)), anim: name } : withLife('idle', t, loopAt('idle', tt, ak));
}
/** a looping animation's frame at t, on whole ticks of the 60 Hz clock, with its in-betweens. Each atlas frame is held
 * a whole number of ticks; its in-betweens share that time evenly with it (walk: 2 + 2 + 2, or 3 + 3), or take up to
 * 4 ticks each at the end of a long frame. */
function loopAt(name, t, ak) {
  const a = ANIMS.anims[name], tick = Math.floor(t * 60 + 1e-6);
  if (name === 'idle') {   // the redrawn breath, 1 px deep (2 read as squashed): up half, down half
    const k = tick % IDLE_T, level = k < IDLE_T / 2 ? 0 : 1;
    return { row: a.row, col: 0, anim: name, idle: level, ft: 0, breath: level };
  }
  // the walk steps a little quicker than the atlas's 9 fps: 5 ticks a frame (12 fps, a 0.67 s cycle)
  const N = name === 'walk' ? 5 : Math.max(1, Math.round(60 / a.fps)), c = Math.floor(tick / N) % a.frames, i = tick % N;
  const k = 0;   // the cut in-betweens are off at the user's word (they read as broken); frames to come are drawn
  // the stages of this frame: the frame itself, then its in-betweens (with none, two halves); everything that moves
  // (the body, the hanging cloth) changes only where a stage starts, so no image is shown for a single tick
  let tw = 0, i0 = 0;
  if (k) {
    const g = N <= 8 ? Math.floor(N / (k + 1)) : Math.min(4, Math.floor(N / 3)), P = N - k * g;
    tw = i < P ? 0 : Math.min(k, 1 + Math.floor((i - P) / g)); i0 = tw ? P + (tw - 1) * g : 0;
  } else i0 = i < Math.floor(N / 2) ? 0 : Math.floor(N / 2);
  const sink = name === 'walk' && c % 4 === 2 ? 1 : 0;   // the low point of each step: 0, 1, 2, 1 px
  return { row: a.row, col: c, anim: name, tw, sink, ft: (tick - i + i0) / N };
}
/** what lives between the atlas frames, on the 60 Hz tick: hanging cloth follows the body a frame late, eased, in
 * half px (plus a breath in the idle); the eyes blink every 3.2 s (half, shut, half: 3 + 6 + 3 ticks), every second time twice */
function withLife(name, t, f) {
  const a = ANIMS.anims[name], n = a.frames, c = f.col, ft = f.ft ?? 0, p = ft - Math.floor(ft), e = p * p * (3 - 2 * p);
  let sw = swingOf(name, (c + n - 1) % n) * (1 - e) + swingOf(name, c) * e;
  if (name === 'idle') sw = f.breath ? -0.5 : 0;   // the hanging cloth lifts a little as the body settles
  f.sw = Math.round(sw * 2) / 2;
  // a blink every 3.2 s: half 3 ticks, shut 6, half 3; every second one doubles, 4 ticks after the first
  // in the walk the eyes change only when its frame does (every 5 ticks), so no image lasts a single tick
  const tq = name === 'walk' ? Math.floor(Math.floor(t * 60 + 1e-6) / 5) * 5 / 60 : t;
  let b = Math.floor((tq % 3.2) * 60 + 1e-6); if (b >= 16 && Math.floor(tq / 3.2) % 2) b -= 16;
  f.blink = b < 3 ? 1 : b < 9 ? 2 : b < 12 ? 1 : 0;
  return f;
}
/** a slash's smear in cell px: a crescent about the shoulder, out to the blade's tip, sweeping `span` degrees up and
 * over to the blade; thick at the leading edge, thinning to nothing at its tail; white at the rim, cool grey within */
const SMEARS = new WeakMap();
function smearOf(F, sm) {
  let m = SMEARS.get(F); if (!m) SMEARS.set(F, m = new Map()); const key = sm.span + '|' + sm.w + '|' + (sm.broken ?? 0); let r = m.get(key); if (r) return r;
  const { pivX: px, pivY: py, tipX, tipY } = F.a, R = Math.hypot(tipX - px, tipY - py) + 0.5, a1 = Math.atan2(tipY - py, tipX - px) * 180 / Math.PI;
  const RAMP = [0xaab4c8, 0xd4dcea, 0xf4f8ff, 0xffffff];
  r = [];
  for (let y = 0; y < CELL_H; y++) for (let x = 0; x < CELL_W; x++) {
    const dx = x + 0.5 - px, dy = y + 0.5 - py, d = Math.hypot(dx, dy);
    if (d > R + 0.5 || d < R - sm.w - 0.5) continue;
    const rel = ((Math.atan2(dy, dx) * 180 / Math.PI - (a1 - sm.span)) % 360 + 360) % 360;
    if (rel > sm.span) continue;
    const u = rel / sm.span, th = sm.w * u ** 1.3;
    if (th < 0.6 || d < R - th) continue;
    if (sm.broken && Math.floor(rel / (sm.broken === 1 ? 9 : 5)) % 2 === 1) continue;   // breaking up into dashes
    const q = (R - d) / th;                                             // 0 at the rim, 1 at the inner edge
    let k = q < 0.34 ? 3 : q < 0.67 ? 2 : 1; if (u < 0.35) k = Math.max(0, k - 1);
    r.push(x, y, RAMP[k]);
  }
  m.set(key, r); return r;
}
/** dust kicked up by the lunge: a few px clusters at the front foot and behind the back one, rising and thinning */
const DUST = [[[1, 0, 0], [2, 0, 1], [-2, 0, 1]], [[1, -1, 0], [2, 0, 1], [3, -1, 1], [-2, -1, 1], [-3, 0, 1]],
  [[2, -1, 1], [3, -2, 0], [4, -1, 1], [-3, -1, 1], [-4, -2, 1]], [[3, -2, 1], [5, -2, 1], [-4, -2, 1]], [[4, -3, 1], [-5, -3, 1]]];
/** the night look on the figure: the room's cool dark over it, and the sconce's warm light modelling the side that
 * faces it and rimming the outline there, held in whole steps (the playground lights its character the same way).
 * The sprite's own colours are only multiplied, never redrawn. */
const KEY = { x: SCONCE.x, y: SCONCE.y + 12, r: 96 }, AMB = [0.5, 0.5, 0.66], WARM = [1.25, 0.86, 0.5], STEPS = 6;
const LIT = new WeakMap();
function litOf(F, x0, y0, flip) {
  let m = LIT.get(F); if (!m) LIT.set(F, m = new Map()); const key = x0 + '|' + y0 + '|' + (flip ? 1 : 0); let out = m.get(key); if (out) return out;
  const C = new Int32Array(CN).fill(-1), r = F.runs;
  for (let i = 0, k = 0; i < r.length; i += 3, k++) for (let n = 0; n < r[i + 2]; n++) C[r[i + 1] * CELL_W + r[i] + n] = F.cols[k];
  out = [];
  for (let y = 0; y < CELL_H; y++) for (let x = 0; x < CELL_W; x++) {
    const c = C[y * CELL_W + x]; if (c < 0) continue;
    const sx = x0 + (flip ? CELL_W - 1 - x : x) + 0.5, sy = y0 + y + 0.5, dx = KEY.x - sx, dy = KEY.y - sy, d = Math.hypot(dx, dy);
    let a = Math.max(0, 1 - d / KEY.r); a = a * a * (3 - 2 * a);
    const ux = (flip ? -dx : dx) / (d || 1), uy = dy / (d || 1);
    const qx = x + (Math.abs(ux) > 0.38 ? Math.sign(ux) : 0), qy = y + (Math.abs(uy) > 0.38 ? Math.sign(uy) : 0);
    const edge = qx < 0 || qy < 0 || qx >= CELL_W || qy >= CELL_H || C[qy * CELL_W + qx] < 0;
    let k = a * (edge ? 2.6 : 1); k = Math.round(k * STEPS) / STEPS;
    const ch = [c >> 16 & 255, c >> 8 & 255, c & 255].map((v, j) => Math.min(255, Math.round(v * (AMB[j] + WARM[j] * k))));
    out.push(x, y, (ch[0] << 16) | (ch[1] << 8) | ch[2]);
  }
  m.set(key, out); return out;
}
/** a frame with its lean, settle, smear and dust; the smear behind the body so it never hides a face or a hand */
function drawPose(ui, F, f, x0, y0, flip = false, dim = false, lit = false) {
  const dx = (f.dx ?? 0) * (flip ? -1 : 1), Y = y0 + (f.dy ?? 0), X = (x) => x0 + dx + (flip ? CELL_W - 1 - x : x), col = (c) => (dim ? dimOf(c) : c);
  if (f.smear) { const r = smearOf(F, f.smear); for (let i = 0; i < r.length; i += 3) ui.rect(X(r[i]), Y + r[i + 1], 1, 1, col(r[i + 2])); }
  if (!lit || QS.get('unlit')) drawComposed(ui, F, x0 + dx, Y, flip, dim);
  else { const L = litOf(F, x0 + dx, Y, flip); for (let i = 0; i < L.length; i += 3) ui.rect(x0 + dx + (flip ? CELL_W - 1 - L[i] : L[i]), Y + L[i + 1], 1, 1, L[i + 2]); }
  if (f.dust !== undefined) for (const [ox, oy, k] of DUST[f.dust]) {
    const x = ox > 0 ? F.a.lx1 + ox : F.a.lx0 + ox, y = F.a.footY + oy, c = col(k ? 0x8c7c6a : 0xb4a48e);
    ui.rect(X(x), Y + y, 1, 1, c); ui.rect(X(x + 1), Y + y, 1, 1, c);
  }
}
const look = (o = {}) => ({ sex: st.sex, style: st.style, color: st.color, skin: st.skin, outfit: st.outfit, ...o });
const frameOf = (L, f) => compose(L.sex, L.style, L.color, L.outfit, f.row, f.col, f.anim, { front: f.front, sw: f.sw, blink: f.blink, flash: f.flash, tw: f.tw, idle: f.idle, sink: f.sink, skin: L.skin });

// ---- the UI --------------------------------------------------------------------------------------------------------
const INK = 0x120c12;
const theme = createUiTheme({ ink: INK, fill: 0x221a22, cell: 0x16101a, frame: 0x9a7448, frameLo: 0x4a3426, inner: 0x2e2430,
  text: 0xe6d6b4, textHi: 0xfff2d2, textDim: 0xa08c6e, textOff: 0x5e5048, accent: 0xf2b648, keyCap: 0x2e2430 });
const hits = createUiHits({ theme });
// at the user's word (13 Des 2026) only the hair colour and the skin are chosen here (the hairstyle stays the sprite's own)
const PX0 = 166, PY0 = 6, PW = 146, PH = 100, IX = PX0 + 6;
const ROW = { tabs: 25, hairL: 44, color: 54, skin: 70, btn: 87 };
hits.add('tab:female', IX, ROW.tabs, 66, 13); hits.add('tab:male', IX + 68, ROW.tabs, 66, 13);
for (let i = 0; i < 6; i++) hits.add(`color:${i}`, IX + i * 22, ROW.color, 21, 7);
for (let i = 0; i < 6; i++) hits.add(`skin:${i}`, IX + 28 + i * 18, ROW.skin - 1, 16, 9);
hits.add('random', IX, ROW.btn, 42, 13); hits.add('reset', IX + 45, ROW.btn, 42, 13); hits.add('done', IX + 90, ROW.btn, 44, 13);
hits.add('play', 4, 4, 52, 13);
/** the chosen look for the playground and the combat stage: every row of the game's atlas, composed with the look and
 * laid out like the user's own (same cells, same rows), kept in localStorage. The idle, sit and talk rows keep the
 * user's layout (pose A in cols 0-3, pose B in 4-6, pose A with the eyes shut in col 7) and add col 8, pose A
 * half-shut, so the game's animator (playground/src/world/animator.js) can blink half, shut, half. */
function bakeAtlas(L) {
  const names = Object.keys(ANIMS.anims), rows = Math.max(...names.map((n) => ANIMS.anims[n].row)) + 1;
  const cv = document.createElement('canvas'); cv.width = ANIMS.columns * CELL_W; cv.height = rows * CELL_H;
  const g = /** @type {CanvasRenderingContext2D} */ (cv.getContext('2d')), img = g.createImageData(cv.width, cv.height), d = img.data;
  const put = (F, row, c) => {
    const r = F.runs;
    for (let i = 0, k = 0; i < r.length; i += 3, k++) for (let m = 0; m < r[i + 2]; m++) {
      const o = ((row * CELL_H + r[i + 1]) * cv.width + c * CELL_W + r[i] + m) * 4, col = F.cols[k];
      d[o] = col >> 16 & 255; d[o + 1] = col >> 8 & 255; d[o + 2] = col & 255; d[o + 3] = 255;
    }
  };
  for (const n of names) {
    const A = ANIMS.anims[n];
    for (let c = 0; c < A.frames; c++) {
      // the idle: the redrawn breath (pose A level, pose B settled 1 px, its cloth lifted) and the shut eye on pose A
      const f = n === 'idle' ? { row: A.row, col: 0, anim: n, idle: c >= 4 && c < 7 ? 1 : 0, sw: c >= 4 && c < 7 ? -0.5 : 0, blink: c === 7 ? 2 : 0 }
        : { row: A.row, col: c, anim: n, sink: n === 'walk' && c % 4 === 2 ? 1 : 0 };
      put(frameOf(L, f), A.row, c);
    }
    // pose A half-shut: the in-between of the blink
    if (n === 'idle') put(frameOf(L, { row: A.row, col: 0, anim: n, idle: 0, sw: 0, blink: 1 }), A.row, 8);
    else if (n === 'talk' || n === 'sit') put(frameOf(L, { row: A.row, col: 0, anim: n, blink: 1 }), A.row, 8);
    // lying with the eyes open and half-open, for getting up (animator.js SEQUENCES.getup)
    else if (n === 'defeat') for (const c of [8, 9]) put(frameOf(L, { row: A.row, col: c, anim: n }), A.row, c);
  }
  g.putImageData(img, 0, 0);
  return cv.toDataURL('image/png');
}
// the composer's version: a look baked by an older one is baked again when the wardrobe opens, so the playground
// shows every fix (bump it when compose() changes what a frame looks like)
const ATLAS_V = 11;   // 7: every row of the atlas (the combat stage plays them all) and a half-shut eye; 8: Outfit 1 for all, his eye px keeps its colour; 9: lying down is the standing pose turned, eyes shut; 10: lying with the eyes open and half-open, for getting up; 11: the minimarket uniform baked beside the look
function saveLook() {
  saved[st.sex] = { style: st.style, color: st.color, skin: st.skin, outfit: st.outfit };
  try {
    localStorage.setItem('zabuza.look', JSON.stringify({ ...saved, hairdo: 1 }));
    localStorage.setItem('zabuza.atlas', JSON.stringify({ v: ATLAS_V, sex: st.sex, look: saved[st.sex], png: bakeAtlas(look()), uniform: bakeAtlas(look({ outfit: UNIFORM })) }));
  } catch { /* private mode, or no room */ }
}
let seed = 7;
function onClick(/** @type {string} */ id) {
  const [k, v] = id.split(':');
  if (k === 'tab' && v !== st.sex) { saved[st.sex] = { style: st.style, color: st.color, skin: st.skin, outfit: st.outfit }; st.sex = v; Object.assign(st, { skin: 0 }, saved[v], { outfit: 0 }); }
  else if (k === 'style') st.style = +v;
  else if (k === 'color') st.color = +v;
  else if (k === 'skin') st.skin = +v;
  else if (k === 'random') { seed++; st.color = Math.floor(h01(seed, 2) * 6); st.skin = Math.floor(h01(seed, 5) * 6); }
  else if (k === 'reset') { st.style = 0; st.color = 0; st.skin = 0; }
  else if (k === 'done') { saveLook(); st.saved = 90; }
  else if (k === 'play') { saveLook(); if (typeof location !== 'undefined') location.href = '../prolog/'; }
  else if (k === 'anim') st.anim = (st.anim + (v === 'next' ? 1 : PREVIEW.length - 1)) % PREVIEW.length;
  st.picked = id;
}
/** a cell's frame: accent when chosen, light when hovered, else the low frame line */
function cellFrame(ui, b, dy, chosen, s) {
  ui.rect(b.x, b.y + dy, b.w, b.h, chosen ? theme.accent : s === 'hover' ? theme.textDim : theme.frameLo);
  ui.rect(b.x + 1, b.y + 1 + dy, b.w - 2, b.h - 2, chosen || s === 'hover' ? theme.inner : theme.cell);
}

/** a review sheet (?grid=1): the hair colours, styles and skin tones in a few poses */
function drawGrid(ui, t) {
  ui.rect(0, 0, W, H, 0x3a3440);
  const strip = QS.get('strip');
  if (strip) {   // the preview's own frames, one cell per tick step: ?grid=1&strip=light&dt=0.0333&n=40[&t0=0][&sex=male]
    const dt = +(QS.get('dt') ?? 1 / 30), n = +(QS.get('n') ?? 40), t0 = +(QS.get('t0') ?? 0), ts = QS.get('ts')?.split(',').map(Number);
    for (let k = 0; k < (ts ? ts.length : n); k++) { const f = frameAt(strip, ts ? ts[k] : t0 + k * dt);
      drawPose(ui, frameOf(look(), f), f, (k % 4) * 80, Math.floor(k / 4) * 60); }
    return;
  }
  const an = QS.get('anim2');
  if (an) {   // every frame of one animation, 3 hair colours a sheet: ?grid=1&anim2=walk&set=0|1
    const A = ANIMS.anims[an], set = +(QS.get('set') ?? 0);
    const keys = an === 'light' ? SLASH.map(slashKey) : Array.from({ length: A.frames }, (_, c) => ({ row: A.row, col: c, anim: an }));
    for (let r = 0; r < 3; r++) keys.forEach((f, c) => drawPose(ui, frameOf(look({ color: set * 3 + r }), f), f, 4 + c * (an === 'light' ? 44 : 31) - 26, 4 + r * 58));
    return;
  }
  const rows = QS.get('sk') ? [['skin', 'idle', 0], ['skin', 'walk', 2], ['skin', 'light', 0]] : QS.get('hs') ? [['style', 'idle', 0], ['style', 'walk', 2], ['style', 'walk', 6]] : [['color', 'idle', 0], ['color', 'walk', 2], ['color', 'light', 0]];
  rows.forEach(([what, anim, col], r) => { for (let i = 0; i < 6; i++) {
    const L = look({ [what]: i });
    drawComposed(ui, frameOf(L, { row: ANIMS.anims[anim].row, col, anim }), 12 + i * 50 - 20, 4 + r * 58);
  } });
}
/** time and input, shared by the WebGL app and the 2D fallback */
const rt = { t: 0, /** @type {any} */ input: null };
/** @param {any} app (null in the 2D fallback) */
const scene = (app) => ({
  camera: { x: 0, y: 0 },
  update() {
    hits.setDisabled('reset', st.color === 0 && st.skin === 0);
    if (app) rt.input = app.input;
    // a finger: phones send pointerleave right after pointerup, often between two ticks, so the engine reads the tap
    // as outside the view and the button never sees it. While a finger presses, holds or lifts inside the frame, it is in.
    const p = rt.input?.pointer, fingerIn = p && p.type !== 'mouse' && p.x >= 0 && p.x < W && p.y >= 0 && p.y < H;
    const inp = fingerIn && (p.pressed || p.released || p.down) ? Object.assign(Object.create(rt.input), { pointer: { ...p, inside: true } }) : rt.input;
    const id = hits.update(inp); if (id) onClick(id);
    if (st.saved > 0) st.saved--;
  },
  enter() {
    const baked = bakeScene({ seed: 1, view: [W, H], size: [W, H], layers: [{ name: 'surface', z: Z.SURFACE, parallax: 1 }], stages: [paintRoom] });
    app.renderer.setEnvironment(ENV);
    // the film grade (cool lifted shadows, warm lights, a vignette and held grain) over the room and the figure; the
    // menu panel is left as drawn so its text stays clean (?film=0: off)
    if (QS.get('film') !== '0') app.renderer.setFilm({ amount: 1, vignette: 0.32, grain: 0.03, contrast: 1.06, saturation: 0.97,
      lift: [0.006, 0.014, 0.03], gain: [1.08, 1.02, 0.93], keep: [PX0, PY0, PW, PH] });
    app.renderer.preloadPalette('room');
    app.setLayers(baked);
  },
  /** @param {any} r */
  render(r) {
    const t = r.time, step = Math.floor(t * 8);                 // the flame flickers in held eighths of a second
    r.addLight({ name: 'sconce', x: SCONCE.x, y: SCONCE.y + 7, color: LAMP_C, intensity: 0.72 + 0.06 * (h01(step, 9) - 0.5), radius: 88, kind: 'point', important: true });
    r.addLight({ name: 'moon', x: 76, y: 96, color: MOON_C, intensity: 0.28, radius: 70, soft: true, aspect: 1.6 });
    r.fx.style({ blend: 'alpha', z: 0.3 });
    r.fx.ellipse(HERO_X, FEET, 10, 2, 0x000000, 0.45);       // the character's contact shadow on the rug
    r.fx.style({ z: 0 });
  },
  /** @param {any} ui */
  drawUi(ui) {
    if (app) rt.t = app.renderer.time ?? 0;
    if (QS.get('bare')) return;                                 // the room alone: the 2D fallback's backdrop is baked from it
    if (QS.get('grid')) return drawGrid(ui, rt.t);
    const t = rt.t, f = frameAt('idle', t), F = frameOf(look(), f);   // the idle only: a breath and a blink
    // the character, and its reflection in the mirror's glass
    ui.clip(GLASS_R.x, GLASS_R.y, GLASS_R.w, GLASS_R.h);
    drawPose(ui, F, f, GLASS_R.x + GLASS_R.w / 2 - CELL_W / 2 + 1, FEET - 52 - 6, true, true);
    ui.unclip();
    drawPose(ui, F, f, HERO_X - CELL_W / 2, FEET - 52, false, false, true);
    { const b = hits.rect('play'); drawButton(ui, b.x, b.y, b.w, b.h, 'PLAY >', hits.state('play'), theme); }
    // the panel
    panel(ui, PX0, PY0, PW, PH, theme.panels.window);
    uiText(ui, 'WARDROBE', IX, 12, theme, { font: FONT_BOLD, color: theme.textHi });
    for (const sx of ['female', 'male']) {
      const id = `tab:${sx}`, b = hits.rect(id), on = st.sex === sx;
      drawButton(ui, b.x, b.y, b.w, b.h, BODY[sx].label, on && hits.state(id) === 'idle' ? 'hover' : hits.state(id), theme);
      if (on) ui.rect(b.x + 3, b.y + b.h + 1, b.w - 6, 2, theme.accent);
    }
    divider(ui, IX, 41, PW - 12, theme.frameLo);
    uiText(ui, 'HAIR', IX, ROW.hairL, theme);
    uiText(ui, COLORS[st.color].name.toUpperCase(), PX0 + PW - 7, ROW.hairL + 1, theme, { font: FONT_TINY, align: 'right', color: theme.accent });
    for (let i = 0; i < 6; i++) {                               // the colours: the ramp itself
      const id = `color:${i}`, b = hits.rect(id), s = hits.state(id), dy = s === 'press' ? 1 : 0, R = hairRamp(st.sex, i);
      cellFrame(ui, b, dy, st.color === i, s);
      for (let k = 0; k < 4; k++) ui.rect(b.x + 2 + k * 4 + (k > 1 ? 1 : 0), b.y + 2 + dy, 4, 3, R[k + 1]);
    }
    divider(ui, IX, ROW.skin - 4, PW - 12, theme.frameLo);
    uiText(ui, 'SKIN', IX, ROW.skin, theme);
    for (let i = 0; i < 6; i++) {                               // the tones: the light step over the shade step
      const id = `skin:${i}`, b = hits.rect(id), s = hits.state(id), dy = s === 'press' ? 1 : 0;
      cellFrame(ui, b, dy, st.skin === i, s);
      ui.rect(b.x + 2, b.y + 2 + dy, b.w - 4, 3, skinOf(0xf4cf9f, i)); ui.rect(b.x + 2, b.y + 5 + dy, b.w - 4, 2, skinOf(0xe7ae88, i));
    }
    divider(ui, IX, ROW.btn - 5, PW - 12, theme.frameLo);
    for (const [id, label] of [['random', 'RANDOM'], ['reset', 'RESET'], ['done', 'DONE']]) {
      const b = hits.rect(id); drawButton(ui, b.x, b.y, b.w, b.h, label, hits.state(id), theme);
    }
    if (st.saved > 0) {
      const tw = 70, tx = HERO_X - tw / 2;
      panel(ui, tx, 14, tw, 13, theme.panels.tag);
      uiText(ui, 'LOOK SAVED', HERO_X, 17, theme, { align: 'center', font: FONT_TINY, color: theme.accent });
    }
    const ptr = rt.input?.pointer;                              // a finger needs no arrow under it
    if (ptr && ptr.type !== 'touch') drawPointer(ui, ptr, theme);
  },
  inspect: () => ({ warnings: B.warnings, sex: st.sex, style: STYLES[st.sex][st.style].name, color: COLORS[st.color].name, skin: SKINS[st.skin].name,
    outfit: outfitOf(st.sex, st.outfit).name, anim: PREVIEW[st.anim], picked: st.picked, hover: hits.hover, focus: hits.focus }),
  boxes: () => [
    { name: 'hero', x: HERO_X - 14, y: FEET - 44, w: 28, h: 45 },
    ...['tab:female', 'tab:male', 'color:1', 'reset', 'done'].map((id) => { const b = hits.rect(id); return { name: id.replace(':', '-'), state: hits.state(id), x: b.x, y: b.y, w: b.w, h: b.h }; }),
  ],
});

await Promise.all(['female', 'male'].map(async (sx) => {   // the hairstyles, as ramp steps of the body's own hair
  const A = await loadAtlas(`sprites/hair-${sx}.png?v=35`), B = BODY[sx], hs = B.hair.map(hex);
  for (let s = 1; s < STYLES[sx].length; s++) {
    const H = new Int8Array(CN).fill(-1), U = new Int32Array(CN).fill(-1);
    for (let y = 0; y < CELL_H; y++) for (let x = 0; x < CELL_W; x++) {
      const i = y * CELL_W + x, k = A.idx[y * A.w + (s - 1) * CELL_W + x], f = A.idx[(CELL_H + y) * A.w + (s - 1) * CELL_W + x];
      if (k !== 255) { const c = A.pal[k]; H[i] = c === B.outline ? 5 : hs.indexOf(c); }
      if (f !== 255) U[i] = A.pal[f];
    }
    HAIRDO[sx][s] = H; UNDER[sx][s] = U;
  }
}));
await Promise.all([['najwa', 'sprites/najwa-atlas.png'], ['daffa', 'sprites/daffa-atlas.png'], ['najwa-guard', 'sprites/najwa-guard.png'], ['daffa-guard', 'sprites/daffa-guard.png']]
  .map(async ([k, url]) => { ATLAS[k] = await loadAtlas(url); }));
try {   // a look the playground holds, baked by an older composer: bake it again
  const w = JSON.parse(localStorage.getItem('zabuza.atlas') ?? 'null');
  if (w && w.look && w.v !== ATLAS_V && typeof document !== 'undefined') {
    const L = { sex: w.sex === 'male' ? 'male' : 'female', style: clamp6(w.look.style), color: clamp6(w.look.color), skin: clamp6(w.look.skin), outfit: 0 };
    localStorage.setItem('zabuza.atlas', JSON.stringify({ ...w, look: { ...w.look, outfit: 0 }, v: ATLAS_V, png: bakeAtlas(L), uniform: bakeAtlas({ ...L, outfit: UNIFORM }) }));
  }
} catch { /* none, or no room */ }
/** for the prologue's own look screen: the choices there, the idle cell of a look at time t (breath, blink), its atlases */
export const LOOK_CHOICES = { colors: COLORS.map((c, i) => ({ name: c.name, ramp: hairRamp('female', i) })), skins: SKINS.map((s, i) => ({ name: s.name, light: skinOf(0xf4cf9f, i), shade: skinOf(0xe7ae88, i) })) };
export const hairRampOf = (/** @type {string} */ sex, /** @type {number} */ color) => hairRamp(sex, color);
/** @param {{ sex: string, color: number, skin: number }} L */
const STILLS = new Map();
export function stillCell(L, t = 0) {
  const f = frameAt('idle', t, BODY[L.sex === 'male' ? 'male' : 'female'].sprite), key = `${L.sex}|${L.color}|${L.skin}|${f.idle}|${f.sw}|${f.blink}`;
  const got = STILLS.get(key); if (got) return got;
  const F = frameOf({ sex: L.sex, style: 0, color: L.color, skin: L.skin, outfit: 0 }, f);
  const cv = document.createElement('canvas'); cv.width = CELL_W; cv.height = CELL_H;
  const g = /** @type {CanvasRenderingContext2D} */ (cv.getContext('2d')), img = g.createImageData(CELL_W, CELL_H), d = img.data, r = F.runs;
  for (let i = 0, k = 0; i < r.length; i += 3, k++) for (let m = 0; m < r[i + 2]; m++) {
    const o = (r[i + 1] * CELL_W + r[i] + m) * 4, col = F.cols[k];
    if (r[i] + m < 0 || r[i] + m >= CELL_W || r[i + 1] < 0 || r[i + 1] >= CELL_H) continue;
    d[o] = col >> 16 & 255; d[o + 1] = col >> 8 & 255; d[o + 2] = col & 255; d[o + 3] = 255;
  }
  g.putImageData(img, 0, 0); STILLS.set(key, cv); return cv;
}
/** bake and keep a look as the wardrobe's DONE does; returns what the game reads (zabuza.atlas) */
export function keepLook(/** @type {{ sex: string, color: number, skin: number }} */ L) {
  const sex = L.sex === 'male' ? 'male' : 'female', l = { style: 0, color: clamp6(L.color), skin: clamp6(L.skin), outfit: 0 };
  saved[sex] = l; const full = { sex, ...l };
  const w = { v: ATLAS_V, sex, look: l, png: bakeAtlas(full), uniform: bakeAtlas({ ...full, outfit: UNIFORM }) };
  try { localStorage.setItem('zabuza.look', JSON.stringify({ ...saved, hairdo: 1 })); localStorage.setItem('zabuza.atlas', JSON.stringify(w)); } catch { /* private mode, or no room */ }
  return w;
}
export const savedLook = () => saved;

// for the tools that bake atlases from the user's own sprites (the uniform for the raw atlases, the prologue's people)
window.__bakeAtlas = (L) => bakeAtlas({ sex: 'female', style: 0, color: 0, skin: 0, outfit: 0, ...L, outfit: L.outfit === 'uniform' ? UNIFORM : L.outfit ?? 0 });

/**
 * No WebGL2 (hardware acceleration off, a blocked GPU, some in-app browsers): the same menu on a 2D canvas, over the
 * room baked from the lit page (backdrop/room-0..3.png, ?bare=1 at t = 0, 1/8, 2/8, 3/8 s: the flame's held steps).
 * @param {HTMLCanvasElement} canvas
 */
async function startFallback(canvas) {
  const ui = createUiMock(canvas, { width: W, height: H });
  const rooms = await Promise.all([0, 1, 2, 3].map(async (i) => {
    const bmp = await createImageBitmap(await (await fetch(`backdrop/room-${i}.png`)).blob());
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = /** @type {CanvasRenderingContext2D} */ (cv.getContext('2d', { willReadFrequently: true }));
    g.drawImage(bmp, 0, 0); return g.getImageData(0, 0, W, H).data;
  }));
  // whole-number scale in DEVICE px (a phone at 3x gets 3, 4, 5 … device px per art px), centred; below 1x it fits
  const fit = () => {
    const dpr = devicePixelRatio || 1, vw = innerWidth, vh = innerHeight;
    const kd0 = Math.min(vw * dpr / W, vh * dpr / H), k = (kd0 >= 1 ? Math.floor(kd0) : kd0) / dpr;
    Object.assign(canvas.style, { position: 'absolute', width: `${W * k}px`, height: `${H * k}px`,
      left: `${(vw - W * k) / 2}px`, top: `${(vh - H * k) / 2}px` });
  };
  fit(); addEventListener('resize', fit); visualViewport?.addEventListener('resize', fit);
  // the pointer, in frame px, with the flags createUiHits reads
  let lift = false;                                             // a finger left the glass: gone once the tap is read
  const P = { x: -1, y: -1, inside: false, down: false, moved: false, pressed: false, released: false, type: 'mouse' };
  const at = (/** @type {PointerEvent} */ e) => {
    const r = canvas.getBoundingClientRect();
    P.x = Math.floor((e.clientX - r.left) / r.width * W); P.y = Math.floor((e.clientY - r.top) / r.height * H);
    P.inside = P.x >= 0 && P.x < W && P.y >= 0 && P.y < H; P.type = e.pointerType || 'mouse';
  };
  canvas.style.touchAction = 'none';
  canvas.addEventListener('pointermove', (e) => { at(e); P.moved = true; });
  canvas.addEventListener('pointerdown', (e) => { at(e); P.down = true; P.pressed = true; try { canvas.setPointerCapture?.(e.pointerId); } catch { /* not capturable */ } });
  canvas.addEventListener('pointerup', (e) => { at(e); P.down = false; P.released = true; if (e.pointerType !== 'mouse') lift = true; });
  canvas.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') P.inside = false; else lift = true; });   // a finger leaves right after it lifts: let the tap be read first
  rt.input = { pointer: P, pressed: () => false, down: () => false };
  const sc = scene(null), TICK = 1 / 60;
  /** @type {any} */ (window).__wardrobe = () => sc.inspect();   // the same state as __px.state(), for tests
  let acc = 0, last = performance.now();
  const frame = (/** @type {number} */ now) => {
    acc = Math.min(acc + (now - last) / 1000, 0.25); last = now;
    while (acc >= TICK) { acc -= TICK; rt.t += TICK; sc.update(); P.moved = P.pressed = P.released = false; if (lift) { P.inside = false; lift = false; } }
    ui.unclip(); ui.data.set(rooms[Math.floor(rt.t * 8) % 4]);
    sc.drawUi(ui);
    uiText(ui, 'NO WEBGL2 - STATIC LIGHT', 4, 3, theme, { font: FONT_TINY, color: theme.textDim });
    ui.present();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// WebGL2 first; if the browser has none, or refuses the context it asks for (a blocked GPU can pass a bare test and
// still fail), the 2D fallback on a fresh canvas
let view = /** @type {HTMLCanvasElement} */ (document.getElementById('view'));
let started = HEADLESS;                                         // the prologue draws its own screen
if (!HEADLESS && !QS.get('nogl') && document.createElement('canvas').getContext('webgl2')) {
  try {
    const app = await createApp({ canvas: view, width: W, height: H,
      seed: 1, scenes: { main: scene }, initial: 'main', input: { preset: 'menu' } });
    app.start(); started = true;
  } catch (e) { console.warn('WebGL2 start failed, using the 2D fallback:', e); }
}
if (!started) {
  const fresh = /** @type {HTMLCanvasElement} */ (view.cloneNode(false));
  view.replaceWith(fresh); view = fresh;
  await startFallback(view);
}

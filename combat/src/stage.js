// The stage for chapter 2's fight: "kantor dari kardus", an office built from cardboard on a small theatre stage.
// Painted procedurally in whole pixels as unlit mid-tone albedo (light comes from the effects renderer), in the same
// layer form as the playground's world (playground/src/world/environment.js): each layer has a depth (0 near ... 1 sky,
// used by fog), a material flag and, here, no scrolling (the stage is one screen wide).

import { Pix, rng, mix } from '../../playground/src/core/pixel.js';
import { FONT_BOLD } from '../../wardrobe/engine/ui/font.js';

export const VIEW_W = 384, VIEW_H = 216;
export const FLOOR_Y = 176;       // where the stage floor meets the back
export const FOOT_Y = 190;        // the walking line
export const FLAG = { sky: 0, world: 1, ground: 2, foliage: 3, character: 4 };

const VELVET = [0x1a090f, 0x260c15, 0x34111b, 0x441621, 0x561b28, 0x6a2331];
const CARD = [0x3a2a1c, 0x4e3824, 0x64482e, 0x7a5a3a, 0x8e6c46, 0xa27e54];
const PLANK = [0x22170f, 0x2e1f14, 0x3b2819, 0x48321f, 0x553b25, 0x62452c];
const WALL = [0x110d14, 0x17121b, 0x1e1722];
const IRON = [0x141418, 0x1e1e24, 0x2a2a32, 0x383842];
const TAPE = [0xb8ac8c, 0xd4c8a4];

const hash = (a, b) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const at = (pal, k) => pal[Math.max(0, Math.min(pal.length - 1, Math.round(k)))];

/** velvet hung in folds: each fold lit on its left, dark in its valley */
function velvet(px, x0, x1, y0, y1, seed, foldW = 14) {
  for (let x = x0; x < x1; x++) {
    const ph = ((x + seed * 7 + Math.floor(hash(seed, x >> 4) * 3)) % foldW) / foldW;
    const fold = Math.sin(ph * Math.PI * 2);
    for (let y = y0; y < y1; y++) {
      const v = (y - y0) / Math.max(1, y1 - y0);
      let k = 2.6 + fold * 1.9 - (v > 0.92 ? 1 : 0) - (v < 0.04 ? 1 : 0);
      if (hash(x, y >> 2) < 0.06) k -= 1;
      px.set(x, y, at(VELVET, k));
    }
  }
}

/** a cardboard sheet: flat tone, corrugation ribs, a darker cut edge and pale tape on the corners */
function cardboard(px, x0, y0, w, h, tone = 3, ribs = 'v') {
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    const edge = x === x0 || y === y0 || x === x0 + w - 1 || y === y0 + h - 1;
    let k = tone;
    if (edge) k = tone - 2;
    else if ((ribs === 'v' ? x - x0 : y - y0) % 4 === 0) k = tone - 1;
    else if (hash(x, y) < 0.04) k = tone + 1;
    px.set(x, y, at(CARD, k));
  }
  for (const [cx, cy] of [[x0, y0], [x0 + w - 5, y0], [x0, y0 + h - 3], [x0 + w - 5, y0 + h - 3]]) px.rect(cx, cy, 5, 3, TAPE[0]);
}

/** text stamped in whole pixels with the pixel font (letters inked on a cardboard sign) */
function stamp(px, text, x, y, color, font = FONT_BOLD) {
  let cx = x;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i), g = font.glyphs.get(code) ?? font.missing;
    if (code === 32) { cx += font.space; continue; }
    if (g.bits) for (let r = 0; r < g.h; r++) for (let c = 0; c < g.w; c++) if (g.bits[r * g.w + c]) px.set(cx + c, y + r + (g.yo ?? 0), color);
    cx += g.adv;
  }
}
function textW(text, font = FONT_BOLD) { let w = 0; for (const ch of text) { const g = font.glyphs.get(ch.charCodeAt(0)) ?? font.missing; w += ch === ' ' ? font.space : g.adv; } return w; }

function paintBack(r) {
  const px = new Pix(VIEW_W, VIEW_H), em = new Pix(VIEW_W, VIEW_H);
  // the back wall of the stage house, then the upstage curtain in folds
  px.rect(0, 0, VIEW_W, FLOOR_Y, WALL[1]);
  velvet(px, 0, VIEW_W, 14, FLOOR_Y, 3, 16);
  // the painted backdrop: a city at night on a cardboard flat, windows cut out and lit from behind
  const bx = 118, by = 52, bw = 148, bh = 96;
  cardboard(px, bx, by, bw, bh, 2, 'h');
  for (let x = bx + 4; x < bx + bw - 4;) {
    const w = r.int(10, 18), top = by + r.int(16, 50);
    for (let y = top; y < by + bh - 2; y++) for (let i = 0; i < w && x + i < bx + bw - 3; i++) px.set(x + i, y, at(CARD, i === 0 ? 0 : 1));
    for (let wy = top + 4; wy < by + bh - 8; wy += 6) for (let wx = x + 3; wx < x + w - 3; wx += 4) {
      if (r() < 0.45) { px.rect(wx, wy, 2, 3, 0xd8b060); em.rect(wx, wy, 2, 3, 0x8a6420); } else px.rect(wx, wy, 2, 3, CARD[0]);
    }
    x += w + r.int(1, 3);
  }
  // the struts that hold the flat up
  for (const sx of [bx + 10, bx + bw - 12]) { px.line(sx, by + bh, sx + 6, FLOOR_Y - 1, CARD[1]); px.line(sx + 1, by + bh, sx + 7, FLOOR_Y - 1, CARD[0]); }
  return { albedo: px.flush(), emissive: em.flush() };
}

function paintProps(r) {
  const px = new Pix(VIEW_W, VIEW_H), em = new Pix(VIEW_W, VIEW_H);
  // "KANTOR" on a cardboard sign hung on two strings from the flies
  const label = 'KANTOR', tw = textW(label), sw = tw + 14, sx = Math.round(VIEW_W / 2 - sw / 2), sy = 26;
  px.vline(sx + 4, 0, sy, IRON[2]); px.vline(sx + sw - 5, 0, sy, IRON[2]);
  cardboard(px, sx, sy, sw, 15, 4, 'h');
  stamp(px, label, sx + 7, sy + 4, CARD[0]);
  // a cardboard desk with a cardboard computer on it
  const dx = 58, dw = 56, dTop = 158;
  cardboard(px, dx, dTop, dw, 6, 4, 'h');
  cardboard(px, dx + 3, dTop + 6, 8, FLOOR_Y + 2 - dTop - 6, 3, 'v');
  cardboard(px, dx + dw - 11, dTop + 6, 8, FLOOR_Y + 2 - dTop - 6, 3, 'v');
  cardboard(px, dx + 16, dTop - 16, 20, 14, 3, 'h');
  px.rect(dx + 19, dTop - 13, 14, 8, 0x5a6a7a); em.rect(dx + 19, dTop - 13, 14, 8, 0x1c2c3a);
  px.rect(dx + 24, dTop - 2, 4, 2, CARD[1]);
  // a paper tray and a mug drawn on the desk top
  px.rect(dx + 40, dTop - 3, 9, 3, 0xd8d0bc); px.rect(dx + 41, dTop - 4, 7, 1, 0xe8e2d2);
  // the filing cabinet, three drawers with pulls
  const fx = 298, fTop = 142;
  cardboard(px, fx, fTop, 24, FLOOR_Y + 2 - fTop, 3, 'v');
  for (let k = 0; k < 3; k++) { const y = fTop + 3 + k * 11; px.hline(fx + 2, fx + 21, y + 9, CARD[1]); px.rect(fx + 9, y + 3, 6, 2, IRON[3]); }
  // a clock painted on a cardboard disc, stuck at nine
  const cx = 300, cy = 72;
  px.ellipse(cx, cy, 9, 9, CARD[4]); px.ellipse(cx, cy, 7, 7, 0xd8d0bc);
  px.vline(cx, cy - 5, cy, CARD[0]); px.hline(cx - 4, cx, cy, CARD[0]);
  // a potted plant cut from card
  const pxp = 330;
  cardboard(px, pxp, 166, 10, 12, 2, 'v');
  for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4, len = r.int(9, 14); for (let s = 0; s < len; s++) px.set(Math.round(pxp + 5 + Math.sin(a) * s * 0.7), Math.round(166 - Math.cos(a) * s), mix(0x2e4a2a, 0x4a6a3a, s / len)); }
  return { albedo: px.flush(), emissive: em.flush(), casters: [{ x0: dx, x1: dx + dw, top: dTop - 16, foot: FLOOR_Y + 2 }, { x0: fx, x1: fx + 24, top: fTop, foot: FLOOR_Y + 2 }] };
}

function paintFloor(r) {
  const h = VIEW_H - FLOOR_Y, px = new Pix(VIEW_W, h);
  // boards run across the stage; they get wider toward the audience, seams staggered per row
  const rows = [0, 3, 6, 10, 14, 19, 24, 30, 36, h];
  for (let i = 0; i < rows.length - 1; i++) {
    const y0 = rows[i], y1 = rows[i + 1], len = 34 + i * 10, off = r.int(0, len);
    for (let x = 0; x < VIEW_W; x++) {
      const b = Math.floor((x + off) / len), seam = (x + off) % len === 0, base = 3 + (hash(b, i) < 0.3 ? -1 : hash(b, i) > 0.8 ? 1 : 0);
      for (let y = y0; y < y1; y++) {
        let k = base;
        if (y === y0) k = 1; else if (seam) k = 1;
        else if (hash(x >> 1, y + i * 31) < 0.07) k = base - 1;
        px.set(x, y, at(PLANK, k));
      }
    }
  }
  // spike marks: tape on the floor where the actors stand
  for (const mx of [104, 292]) { const y = FOOT_Y - FLOOR_Y + 1; px.rect(mx - 3, y, 7, 1, TAPE[1]); px.rect(mx, y - 1, 1, 3, TAPE[1]); }
  return { albedo: px.flush() };
}

function paintFront(r) {
  const px = new Pix(VIEW_W, VIEW_H), em = new Pix(VIEW_W, VIEW_H);
  // the side curtains (legs), tied back at hip height so they bunch below the tie
  const leg = (x0, x1, seed) => {
    velvet(px, x0, x1, 0, VIEW_H, seed, 10);
    const ty = 120; for (let x = x0; x < x1; x++) { px.set(x, ty, 0xb89048); px.set(x, ty + 1, 0x8a6430); }
  };
  leg(0, 26, 1); leg(VIEW_W - 26, VIEW_W, 2);
  // a little irregularity on the inner edges so they hang, not stand
  for (let y = 0; y < VIEW_H; y++) {
    const a = Math.round(2 + Math.sin(y * 0.09) * 1.5 + (y > 120 ? (y - 120) * 0.06 : 0));
    for (let i = 0; i < a; i++) { px.set(26 + i, y, at(VELVET, 1 + (i === a - 1 ? -1 : 0))); px.set(VIEW_W - 27 - i, y, at(VELVET, 1 + (i === a - 1 ? -1 : 0))); }
  }
  // the valance: scalloped velvet across the top, a gold fringe on its hem
  for (let x = 0; x < VIEW_W; x++) {
    const s = (x % 32) / 32, drop = Math.round(14 + Math.sin(s * Math.PI) * 5);
    for (let y = 0; y < drop; y++) px.set(x, y, at(VELVET, 2.2 + Math.sin(s * Math.PI * 2) * 1.3 - (y > drop - 3 ? 1 : 0)));
    px.set(x, drop, (x & 1) ? 0xb08a46 : 0x8a6430);
  }
  // the apron: the stage's front edge and its footlights, each bulb under a small iron hood
  const ay = 208;
  for (let y = ay; y < VIEW_H; y++) for (let x = 0; x < VIEW_W; x++) px.set(x, y, at(PLANK, y === ay ? 4 : y === ay + 1 ? 2 : 1));
  const foot = [];
  for (let x = 44; x < VIEW_W - 40; x += 37) {
    px.rect(x - 4, ay - 3, 9, 3, IRON[1]); px.hline(x - 4, x + 4, ay - 3, IRON[3]);
    px.rect(x - 1, ay - 1, 3, 1, 0xffe0a0); em.rect(x - 1, ay - 1, 3, 1, 0xffc870);
    foot.push(x);
  }
  return { albedo: px.flush(), emissive: em.flush(), foot };
}

export function buildStage(seed = 11) {
  const r = rng(seed);
  const back = paintBack(r), props = paintProps(r), floor = paintFloor(r), front = paintFront(r);
  return {
    layers: [
      { name: 'back', ...back, y: 0, depth: 0.3, flag: FLAG.world },
      { name: 'props', albedo: props.albedo, emissive: props.emissive, y: 0, depth: 0.22, flag: FLAG.world },
      { name: 'floor', albedo: floor.albedo, y: FLOOR_Y, depth: 0.2, flag: FLAG.ground },
      // the fighters are drawn here, between the floor and the curtains
      { name: 'front', albedo: front.albedo, emissive: front.emissive, y: 0, depth: 0.05, flag: FLAG.world, front: true },
    ],
    casters: props.casters,
    footlights: front.foot,
  };
}

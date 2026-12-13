// Small painting helpers for the prologue's rooms, on the playground's Pix (whole px, colours 0xRRGGBB, -1 clear).
// Albedo is unlit mid-tone colour in whole ramp steps, lit from the upper left as the playground's world is; the
// effects system adds every lamp. Texture comes from hashes of world coordinates, so a room bakes the same every time.

import { Pix, mix } from '../../playground/src/core/pixel.js';
import { FONT_TINY, FONT_UI } from '../../wardrobe/engine/ui/font.js';
import { unifyPix } from './pc.js';

export { Pix, mix };

/** a stable 0..1 value per integer cell */
export function hash(a, b = 0, s = 0) {
  let h = Math.imul((a | 0) + s * 7919, 374761393) ^ Math.imul(b | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export const clampI = (v, n) => Math.max(0, Math.min(n - 1, Math.round(v)));
/** one step of a ramp, clamped */
export const step = (R, k) => R[clampI(k, R.length)];

/** a box in one ramp: the top row and the left column a step lighter, the bottom row and right column a step darker */
export function box(px, x, y, w, h, R, k, o = {}) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    let s = k;
    if (j === 0 && o.lit !== false) s += 1;
    else if (j === h - 1) s -= 1;
    else if (i === 0 && o.lit !== false) s += 1;
    else if (i === w - 1) s -= 1;
    if (o.grain && hash(x + i, (y + j) >> 1, o.grain) < 0.12) s -= 1;
    px.set(x + i, y + j, step(R, s));
  }
}

/** a flat fill with a light speckle of clusters (2 px), for plaster and concrete */
export function plaster(px, x, y, w, h, R, k, seed = 1, amt = 0.14) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const X = x + i, Y = y + j, c = hash(X >> 1, Y >> 1, seed);
    px.set(X, Y, step(R, k + (c < amt ? -1 : c > 1 - amt * 0.5 ? 1 : 0)));
  }
}

/** text in a pixel font baked into a layer (signs, labels) */
export function stamp(px, text, x, y, color, font = FONT_TINY) {
  let cx = x;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code === 32) { cx += font.space; continue; }
    const g = font.glyphs.get(code) ?? font.missing;
    if (g.bits) for (let r = 0; r < g.h; r++) for (let c = 0; c < g.w; c++) if (g.bits[r * g.w + c]) px.set(cx + c, y + r + (g.yo ?? 0), color);
    cx += g.adv;
  }
  return cx;
}
export const textW = (text, font = FONT_TINY) => { let w = 0; for (const ch of text) w += ch === ' ' ? font.space : (font.glyphs.get(ch.charCodeAt(0)) ?? font.missing).adv; return w; };
export { FONT_TINY, FONT_UI };

/** a canvas of frames side by side, for the props that change (a glass, a phone, the fan, the puddle) */
export class Sheet {
  constructor(fw, fh, frames) {
    this.fw = fw; this.fh = fh; this.frames = frames;
    this.px = new Pix(fw * frames, fh); this.em = new Pix(fw * frames, fh);
  }
  /** paint frame f through fn(px, em, ox) with ox the frame's left edge */
  paint(f, fn) { fn(this.px, this.em, f * this.fw); return this; }
  flush() { if (!this.raw) unifyPix(this.px); this.albedo = this.px.flush(); this.emissive = this.em.flush(); return this; }
}

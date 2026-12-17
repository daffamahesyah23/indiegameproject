// The player character: the user's own sprite atlases, drawn exactly as they are (whole cells, nearest sampling,
// mirrored only by drawing the cell flipped). Nothing here changes a pixel of the art. Which cell shows, and for how
// many ticks, is animator.js: whole 60 Hz ticks, a breath and a short blink.

import { cellAt } from './animator.js';

export const CHARACTERS = {
  najwa: { label: 'Najwa', file: 'najwa-atlas.png' },
  daffa: { label: 'Daffa', file: 'daffa-atlas.png' },
  'najwa-guard': { label: 'Najwa (guard)', file: 'najwa-guard.png' },
  'daffa-guard': { label: 'Daffa (guard)', file: 'daffa-guard.png' },
};

// the look made in the wardrobe (../wardrobe/: PLAY or DONE), kept as a baked atlas in localStorage
export function wardrobeLook() {
  try { const w = JSON.parse(localStorage.getItem('zabuza.atlas')); return w && w.png ? w : null; } catch { return null; }
}
{ const w = wardrobeLook(); if (w) CHARACTERS.wardrobe = { label: `Wardrobe look (${w.sex === 'male' ? 'Daffa' : 'Najwa'})`, data: w.png }; }

export async function loadImage(src) {
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
  await img.decode();
  return img;
}

/** the atlas read once: which cells hold any px, and the lowest painted row of the idle's first cell (where the feet stand) */
function scanAtlas(img, cw, ch, idleRow) {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, img.width, img.height).data, cols = Math.floor(img.width / cw), rows = Math.floor(img.height / ch);
  const cells = new Set();
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
    scan: for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (d[((r * ch + y) * img.width + q * cw + x) * 4 + 3] > 127) { cells.add(r * 64 + q); break scan; }
  }
  let footRow = ch - 1;
  foot: for (let y = ch - 1; y >= 0; y--) for (let x = 0; x < cw; x++) if (d[((idleRow * ch + y) * img.width + x) * 4 + 3] > 127) { footRow = y; break foot; }
  return { cells, footRow };
}

export class Character {
  /** @param {{ anims: any, cell: number[] }} meta the atlas layout (anims.json) */
  constructor(meta) {
    this.meta = meta;
    this.cw = meta.cell[0]; this.ch = meta.cell[1];
    this.x = 520; this.vx = 0; this.facing = 1;
    this.anim = 'idle'; this.t = 0;
    this.sprites = new Map();   // key → { img, tex, footRow, w, h }
    this.key = 'najwa';
    this.walkSpeed = 46;   // walk only: the playground plays the wardrobe's own animations, no run
    this.phase = 0;        // ticks its loops are offset by (two figures on one stage do not breathe as one)
  }

  add(key, img, tex) {
    const { cells, footRow } = scanAtlas(img, this.cw, this.ch, this.meta.anims.idle.row);
    this.sprites.set(key, { img, tex, w: img.width, h: img.height, footRow, cells });
  }

  get sprite() { return this.sprites.get(this.key); }

  /** whether the current atlas has every cell of these animations (an old wardrobe bake holds idle, walk and run only) */
  hasAnims(names) {
    const s = this.sprite; if (!s) return false;
    return names.every((n) => { const A = this.meta.anims[n]; for (let c = 0; c < A.frames; c++) if (!s.cells.has(A.row * 64 + c)) return false; return true; });
  }

  /** @param {{ left: boolean, right: boolean }} input @param {number} dt */
  update(input, dt, minX, maxX) {
    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const target = dir * this.walkSpeed;
    this.vx += (target - this.vx) * Math.min(1, dt * 14);
    if (Math.abs(this.vx) < 1 && !dir) this.vx = 0;
    this.x = Math.max(minX, Math.min(maxX, this.x + this.vx * dt));
    if (dir) this.facing = dir;
    const next = dir ? (this.gait ?? 'walk') : 'idle';   // gait: a scene may set 'run' (and walkSpeed) for a while
    if (next !== this.anim) { this.anim = next; this.t = 0; }
    this.t += dt;
  }

  /** the atlas cell to draw now, on whole ticks (animator.js) */
  frame() {
    const cells = this.sprite?.cells, has = cells ? (r, c) => cells.has(r * 64 + c) : undefined;
    const f = cellAt(this.meta, this.anim, this.t, has, this.phase);
    return { sx: f.col * this.cw, sy: f.row * this.ch, sw: this.cw, sh: this.ch, step: f.step, tick: f.tick, dy: f.dy ?? 0 };
  }

  /** the drawn rectangle on screen (whole px), feet on `footY` */
  rect(camX, footY) {
    const s = this.sprite;
    return { x: Math.round(this.x - camX - this.cw / 2), y: footY - s.footRow + this.frame().dy, w: this.cw, h: this.ch };
  }
}

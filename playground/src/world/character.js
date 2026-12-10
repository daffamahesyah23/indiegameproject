// The player character: the user's own sprite atlases, drawn exactly as they are (whole cells, nearest sampling,
// mirrored only by drawing the cell flipped). Nothing here changes a pixel of the art.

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

/** the lowest painted row of a cell: where the feet stand */
function footRowOf(img, cw, ch, row, col) {
  const c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const g = c.getContext('2d'); g.drawImage(img, col * cw, row * ch, cw, ch, 0, 0, cw, ch);
  const d = g.getImageData(0, 0, cw, ch).data;
  for (let y = ch - 1; y >= 0; y--) for (let x = 0; x < cw; x++) if (d[(y * cw + x) * 4 + 3] > 127) return y;
  return ch - 1;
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
    this.walkSpeed = 46; this.runSpeed = 96;
  }

  add(key, img, tex) {
    this.sprites.set(key, { img, tex, w: img.width, h: img.height, footRow: footRowOf(img, this.cw, this.ch, this.meta.anims.idle.row, 0) });
  }

  get sprite() { return this.sprites.get(this.key); }

  /** @param {{ left: boolean, right: boolean, run: boolean }} input @param {number} dt */
  update(input, dt, minX, maxX) {
    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const speed = input.run ? this.runSpeed : this.walkSpeed;
    const target = dir * speed;
    this.vx += (target - this.vx) * Math.min(1, dt * 14);
    if (Math.abs(this.vx) < 1 && !dir) this.vx = 0;
    this.x = Math.max(minX, Math.min(maxX, this.x + this.vx * dt));
    if (dir) this.facing = dir;
    const next = dir ? (input.run ? 'run' : 'walk') : 'idle';
    if (next !== this.anim) { this.anim = next; this.t = 0; }
    this.t += dt;
  }

  /** the atlas cell to draw now */
  frame() {
    const A = this.meta.anims[this.anim];
    const n = A.frames, f = A.loop === false ? Math.min(n - 1, Math.floor(this.t * A.fps)) : Math.floor(this.t * A.fps) % n;
    return { sx: f * this.cw, sy: A.row * this.ch, sw: this.cw, sh: this.ch };
  }

  /** the drawn rectangle on screen (whole px), feet on `footY` */
  rect(camX, footY) {
    const s = this.sprite;
    return { x: Math.round(this.x - camX - this.cw / 2), y: footY - s.footRow, w: this.cw, h: this.ch };
  }
}

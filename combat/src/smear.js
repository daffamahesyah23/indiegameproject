// The rebuttal's smear: a crescent the blade's tip leaves between two of the user's own frames of the light attack,
// computed from where the blade is in each (never drawn on the figure: it is its own sprite, behind the body, so it
// never hides a face or a hand). Read from the atlas once; whole px, three tones, thick where the blade is now and
// thinning to nothing behind it.

const BRIGHT = 150, GREY = 40;      // a blade px: every channel above BRIGHT, the channels within GREY of each other
const RAMP = ['#b4bed0', '#e2e8f2', '#ffffff'];

/** the bright grey px of one cell that its stance (light col 0) does not cover: the blade, not a white shirt */
function bladeOf(d, W, cw, ch, row, col) {
  const out = [], at = (x, y, c) => ((row * ch + y) * W + c * cw + x) * 4;
  for (let y = 0; y < ch; y++) for (let x = Math.floor(cw / 2) + 4; x < cw; x++) {
    const o = at(x, y, col); if (d[o + 3] < 128) continue;
    const r = d[o], g = d[o + 1], b = d[o + 2];
    if (Math.min(r, g, b) < BRIGHT || Math.max(r, g, b) - Math.min(r, g, b) > GREY) continue;
    if (d[at(x, y, 0) + 3] > 127) continue;
    out.push([x, y]);
  }
  return out;
}

/**
 * @param {HTMLImageElement} img the character's atlas, @param {{ anims: any, cell: number[] }} meta
 * @returns {{ canvas: HTMLCanvasElement, cells: { [col: number]: number } } | null} the smear for light cols 4 and 5, laid
 *   out as cells 0 and 1 of the canvas; null when the blade cannot be found
 */
export function buildSmear(img, meta) {
  const [cw, ch] = meta.cell, row = meta.anims.light.row;
  const src = document.createElement('canvas'); src.width = img.width; src.height = img.height;
  const sg = src.getContext('2d', { willReadFrequently: true }); sg.drawImage(img, 0, 0);
  const d = sg.getImageData(0, 0, img.width, img.height).data;
  const b3 = bladeOf(d, img.width, cw, ch, row, 3), b4 = bladeOf(d, img.width, cw, ch, row, 4), b5 = bladeOf(d, img.width, cw, ch, row, 5);
  if (b3.length < 3 || b4.length < 3 || b5.length < 3) return null;
  // the hand: the blade's px nearest the body in the thrust; each frame's tip: its blade px farthest from the hand
  const piv = b4.reduce((a, p) => (p[0] < a[0] ? p : a)), px = piv[0] + 0.5, py = piv[1] + 0.5;
  const tip = (B) => B.reduce((a, p) => (Math.hypot(p[0] - piv[0], p[1] - piv[1]) > Math.hypot(a[0] - piv[0], a[1] - piv[1]) ? p : a));
  const ang = (p) => Math.atan2(p[1] + 0.5 - py, p[0] + 0.5 - px), len = (p) => Math.hypot(p[0] + 0.5 - px, p[1] + 0.5 - py);
  const t3 = tip(b3), t4 = tip(b4), t5 = tip(b5);
  if (len(t4) < 8 || ang(t4) - ang(t3) < 0.35) return null;   // no sweep worth a smear

  const canvas = document.createElement('canvas'); canvas.width = cw * 2; canvas.height = ch;
  const g = canvas.getContext('2d');
  // one crescent: from angle a0 (its tail) to a1 (where the blade is), radius r0 to r1 at the rim, w px deep at the head
  const crescent = (cell, a0, a1, r0, r1, w) => {
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const dx = x + 0.5 - px, dy = y + 0.5 - py, dd = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      const u = (a - a0) / (a1 - a0); if (u < 0 || u > 1) continue;
      const R = r0 + (r1 - r0) * u + 0.5, th = w * u ** 1.4;
      if (th < 0.75 || dd > R || dd < R - th) continue;
      const q = (R - dd) / th;                                   // 0 at the rim, 1 at the inner edge
      let k = q < 0.34 ? 2 : q < 0.7 ? 1 : 0; if (u < 0.4) k = Math.max(0, k - 1);
      g.fillStyle = RAMP[k]; g.fillRect(cell * cw + x, y, 1, 1);
    }
  };
  crescent(0, ang(t3), ang(t4), len(t3), len(t4), 5);          // the thrust: the full sweep, thick
  // held on the hit: the tail of it gone, the head following the blade on to the next frame, thinner
  crescent(1, ang(t3) + (ang(t4) - ang(t3)) * 0.45, Math.max(ang(t4), ang(t5)), (len(t3) + len(t4)) / 2, Math.max(ang(t4), ang(t5)) === ang(t5) ? len(t5) : len(t4), 3);
  return { canvas, cells: { 4: 0, 5: 1 } };
}

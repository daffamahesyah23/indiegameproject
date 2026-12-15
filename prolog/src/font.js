// The prologue's one pixel font: real lowercase (the wardrobe's UI font draws lowercase as small capitals, so every
// line read as shouting), one size everywhere. Capitals are 7 px tall, lowercase has a 5 px x-height with ascenders
// and descenders of 2 px; a line advances 11 px. Bold is the same glyph struck twice, 1 px apart: the same size.
// Glyph art: rows top to bottom from the cap line, '#' is ink; rows 7 and 8 are below the baseline.

const ART = {
  A: '.###.|#...#|#...#|#####|#...#|#...#|#...#', B: '####.|#...#|#...#|####.|#...#|#...#|####.',
  C: '.###.|#...#|#....|#....|#....|#...#|.###.', D: '####.|#...#|#...#|#...#|#...#|#...#|####.',
  E: '#####|#....|#....|####.|#....|#....|#####', F: '#####|#....|#....|####.|#....|#....|#....',
  G: '.###.|#...#|#....|#.###|#...#|#...#|.####', H: '#...#|#...#|#...#|#####|#...#|#...#|#...#',
  I: '###|.#.|.#.|.#.|.#.|.#.|###', J: '...#|...#|...#|...#|#..#|#..#|.##.',
  K: '#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#', L: '#....|#....|#....|#....|#....|#....|#####',
  M: '#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#', N: '#...#|##..#|#.#.#|#..##|#...#|#...#|#...#',
  O: '.###.|#...#|#...#|#...#|#...#|#...#|.###.', P: '####.|#...#|#...#|####.|#....|#....|#....',
  Q: '.###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#', R: '####.|#...#|#...#|####.|#.#..|#..#.|#...#',
  S: '.###.|#...#|#....|.###.|....#|#...#|.###.', T: '#####|..#..|..#..|..#..|..#..|..#..|..#..',
  U: '#...#|#...#|#...#|#...#|#...#|#...#|.###.', V: '#...#|#...#|#...#|#...#|.#.#.|.#.#.|..#..',
  W: '#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#', X: '#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#',
  Y: '#...#|#...#|.#.#.|..#..|..#..|..#..|..#..', Z: '#####|....#|...#.|..#..|.#...|#....|#####',
  a: '....|....|.##.|...#|.###|#..#|.###', b: '#...|#...|###.|#..#|#..#|#..#|###.',
  c: '....|....|.###|#...|#...|#...|.###', d: '...#|...#|.###|#..#|#..#|#..#|.###',
  e: '....|....|.##.|#..#|####|#...|.###', f: '.##|#..|###|#..|#..|#..|#..',
  g: '....|....|.###|#..#|#..#|#..#|.###|...#|.##.', h: '#...|#...|###.|#..#|#..#|#..#|#..#',
  i: '#|.|#|#|#|#|#', j: '.#|..|.#|.#|.#|.#|.#|.#|#.',
  k: '#...|#...|#..#|#.#.|##..|#.#.|#..#', l: '#.|#.|#.|#.|#.|#.|.#',
  m: '.....|.....|####.|#.#.#|#.#.#|#.#.#|#.#.#', n: '....|....|###.|#..#|#..#|#..#|#..#',
  o: '....|....|.##.|#..#|#..#|#..#|.##.', p: '....|....|###.|#..#|#..#|#..#|###.|#...|#...',
  q: '....|....|.###|#..#|#..#|#..#|.###|...#|...#', r: '....|....|#.##|##..|#...|#...|#...',
  s: '....|....|.###|#...|.##.|...#|###.', t: '.#.|.#.|###|.#.|.#.|.#.|..#',
  u: '....|....|#..#|#..#|#..#|#..#|.###', v: '.....|.....|#...#|#...#|.#.#.|.#.#.|..#..',
  w: '.....|.....|#...#|#...#|#.#.#|#.#.#|.#.#.', x: '....|....|#..#|#..#|.##.|#..#|#..#',
  y: '....|....|#..#|#..#|#..#|#..#|.###|...#|.##.', z: '....|....|####|...#|.##.|#...|####',
  0: '.##.|#..#|#..#|#..#|#..#|#..#|.##.', 1: '.#.|##.|.#.|.#.|.#.|.#.|###',
  2: '.##.|#..#|...#|..#.|.#..|#...|####', 3: '###.|...#|...#|.##.|...#|...#|###.',
  4: '#..#|#..#|#..#|####|...#|...#|...#', 5: '####|#...|#...|###.|...#|...#|###.',
  6: '.##.|#...|#...|###.|#..#|#..#|.##.', 7: '####|...#|...#|..#.|.#..|.#..|.#..',
  8: '.##.|#..#|#..#|.##.|#..#|#..#|.##.', 9: '.##.|#..#|#..#|.###|...#|...#|.##.',
  '.': '.|.|.|.|.|.|#', ',': '.|.|.|.|.|.|#|#', '!': '#|#|#|#|#|.|#', '?': '.##.|#..#|...#|..#.|.#..|....|.#..',
  ':': '.|.|.|#|.|.|#', ';': '.|.|.|#|.|.|#|#', '-': '...|...|...|...|###', "'": '#|#', '"': '#.#|#.#',
  '(': '.#|#.|#.|#.|#.|#.|.#', ')': '#.|.#|.#|.#|.#|.#|#.', '/': '..#|..#|.#.|.#.|.#.|#..|#..',
  '<': '...|..#|.#.|#..|.#.|..#', '>': '...|#..|.#.|..#|.#.|#..', '+': '...|...|.#.|###|.#.',
  '=': '...|...|###|...|###', '*': '#.#|.#.|#.#', '%': '#...#|...#.|...#.|..#..|.#...|.#...|#...#', '_': '....|....|....|....|....|....|####',
};

function build() {
  const glyphs = new Map();
  for (const [ch, art] of Object.entries(ART)) {
    const rows = art.split('|'), w = Math.max(...rows.map((r) => r.length)), cells = [];
    rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === '#') cells.push(x, y); });
    const set = new Set(); for (let k = 0; k < cells.length; k += 2) set.add(cells[k + 1] * 16 + cells[k]);
    glyphs.set(ch, { w, cells, set });
  }
  return glyphs;
}
const G = build(), MISSING = { w: 3, cells: [0, 0, 1, 0, 2, 0, 0, 6, 1, 6, 2, 6], set: new Set() };

export const FONT = { height: 7, lineHeight: 11, space: 3, gap: 1 };

/** width of a line in px (bold is 1 px wider per glyph) */
export function measure(s, bold = false) {
  let w = 0;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    w += ch === ' ' ? FONT.space : (G.get(ch) ?? MISSING).w + (bold ? 1 : 0);
    if (i + 1 < s.length) w += FONT.gap;
  }
  return w;
}

/** words into lines no wider than `maxW` */
export function wrap(s, maxW, bold = false) {
  const out = [];
  for (const para of s.split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const next = line ? line + ' ' + word : word;
      if (line && measure(next, bold) > maxW) { out.push(line); line = word; } else line = next;
    }
    out.push(line);
  }
  return out;
}

/** one glyph in one colour, painted once into its own small canvas: text is then a drawImage per letter, not a fillRect
 * per pixel (the same px, the same colour, a lot less work each frame) */
const CACHE = new Map();
function glyphImage(gl, ch, color, bold) {
  const k = color + (bold ? '|b|' : '||') + ch;
  let c = CACHE.get(k);
  if (c) return c;
  let w = 1, h = 1;
  for (let i = 0; i < gl.cells.length; i += 2) { w = Math.max(w, gl.cells[i] + 2); h = Math.max(h, gl.cells[i + 1] + 1); }
  c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.fillStyle = color;
  for (let i = 0; i < gl.cells.length; i += 2) {
    const gx = gl.cells[i], gy = gl.cells[i + 1];
    g.fillRect(gx, gy, 1, 1);
    // bold thickens a stroke to the right, but never into a 1 px gap between two strokes (m, w, M, W stay open)
    if (bold && !gl.set.has(gy * 16 + gx + 2)) g.fillRect(gx + 1, gy, 1, 1);
  }
  if (CACHE.size > 4000) CACHE.clear();
  CACHE.set(k, c);
  return c;
}

/** draws `s` with its cap line at `y`; returns the x after it */
export function draw(g, s, x, y, color, bold = false) {
  let cx = Math.round(x); y = Math.round(y);
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === ' ') { cx += FONT.space + FONT.gap; continue; }
    const gl = G.get(ch) ?? MISSING;
    if (gl.cells.length) g.drawImage(glyphImage(gl, ch, color, bold), cx, y);
    cx += gl.w + (bold ? 1 : 0) + FONT.gap;
  }
  return cx - FONT.gap;
}

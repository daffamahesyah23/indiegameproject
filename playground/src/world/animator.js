// Which atlas cell a character shows, on whole ticks of a 60 Hz clock. The user's own frames, never redrawn: this
// only decides which of them shows and for how many ticks. Shared by the playground and the combat prototype.
//
// Why: played straight at the fps in anims.json the rows stutter and the eyes stay shut. 60 / 9 fps is 6.67 ticks, so
// the walk holds frames 7, 7, 6 ticks; the idle's last frame (the user's shut-eye frame) is held 0.55 s at 1.8 fps,
// which reads as a slow nod, not a blink. Here every frame is held a whole number of ticks, the walk steps at 5 ticks a
// frame (the wardrobe's preview), the idle breathes in 1.2 s, and the eyes shut for 6 ticks (half 3, shut 6, half 3 when
// the atlas has a half-shut cell, as a look baked by the wardrobe does). A loop is a pure function of time.
//
// The user's atlas layout (checked against both): idle, sit and talk hold pose A in cols 0-3 and pose B in cols 4-6;
// col 7 is pose A with the eyes shut (7 px differ). The wardrobe's baked atlas adds col 8: pose A half-shut.

const SHUT = 7, HALF = 8;

/** a breath: pose A 36 ticks, pose B 36 (1.2 s); with a blink inside A, once or twice */
const breath = (blink) => blink === 0 ? [[0, 36], [4, 36]]
  : blink === 1 ? [[0, 12], [HALF, 3], [SHUT, 6], [HALF, 3], [0, 12], [4, 36]]
  : [[0, 8], [HALF, 2], [SHUT, 5], [HALF, 2], [0, 3], [HALF, 2], [SHUT, 5], [HALF, 2], [0, 7], [4, 36]];
// a blink every third breath (3.6 s), every second one doubled; the loop starts on a plain breath, so the eyes do not
// shut the moment a character stops walking
const IDLE = [...breath(0), ...breath(1), ...breath(0), ...breath(0), ...breath(2), ...breath(0)];
// talking: the mouth's own frames at 8 ticks (7.5 fps), and a blink on pose A between every second pass
const TALK_PASS = [[0, 8], [1, 8], [2, 8], [3, 8], [4, 8], [5, 8], [6, 8]];
const TALK = [...TALK_PASS, ...TALK_PASS, [0, 3], [HALF, 2], [SHUT, 6], [HALF, 2], [0, 3]];

/** timelines as [col, ticks]; anything not listed holds each frame round(60 / fps) ticks */
export const TIMELINES = {
  idle: IDLE,
  sit: IDLE,
  talk: TALK,
  walk: [0, 1, 2, 3, 4, 5, 6, 7].map((c) => [c, 5]),               // 12 fps, 0.67 s a cycle (the wardrobe's)
  run: [0, 1, 2, 3, 4, 5, 6, 7].map((c) => [c, 4]),                // 15 fps
  // the sword: stance, wind-up held, raised, the thrust held on the hit, follow-through, recover (25 ticks)
  light: [[0, 2], [1, 4], [2, 2], [3, 2], [4, 5], [5, 3], [6, 3], [7, 4]],
  heavy: [[0, 3], [1, 4], [2, 8], [3, 2], [4, 2], [5, 2], [6, 5], [7, 4], [8, 4], [9, 6]],
  // the hit lands on the first frame and is held, then the body comes back (19 ticks)
  hurt: [[0, 4], [1, 4], [2, 5], [3, 6]],
  // the fall quickens as it goes; the last frame holds
  defeat: [[0, 8], [1, 7], [2, 7], [3, 6], [4, 5], [5, 4], [6, 4], [7, 6]],
};
/**
 * Getting up from lying down, across rows: [anim, col, ticks, dy]. Only whole frames that read clean (no frame turned
 * part way: a face half turned reads uncanny). Lying with the eyes shut, they open (col 8 open, 9 half: cells a look
 * baked by the wardrobe has; the user's raw atlas keeps them shut), a slow blink, the body sits up (the sit row, 1 px
 * low its first ticks), a blink sitting, then the land's crouch rises to standing. One-shot: it ends on land col 3.
 */
export const SEQUENCES = {
  getup: [
    ['defeat', 7, 60, 0], ['defeat', 9, 5, 0], ['defeat', 7, 8, 0], ['defeat', 9, 5, 0], ['defeat', 8, 40, 0],
    ['defeat', 9, 3, 0], ['defeat', 7, 6, 0], ['defeat', 9, 3, 0], ['defeat', 8, 30, 0],
    ['sit', 0, 5, 1], ['sit', 0, 40, 0], ['sit', HALF, 3, 0], ['sit', SHUT, 6, 0], ['sit', HALF, 3, 0], ['sit', 0, 30, 0],
    ['land', 1, 9, 0], ['land', 2, 7, 0], ['land', 3, 7, 0],
  ],
};
/** named spans of a one-shot, in ticks [from, to): where its blow lands */
export const MARKS = { light: { hit: [10, 18] }, heavy: { hit: [23, 32] } };

const tickOf = (t) => Math.floor(t * 60 + 1e-6);

function timelineOf(meta, name) {
  let T = TIMELINES[name];
  if (!T) {
    const a = meta.anims[name], n = Math.max(2, Math.round(60 / a.fps));
    T = TIMELINES[name] = Array.from({ length: a.frames }, (_, c) => [c, n]);
  }
  return T;
}
const SUMS = new Map();
function totalOf(T) { let n = SUMS.get(T); if (n === undefined) { n = T.reduce((s, k) => s + k[1], 0); SUMS.set(T, n); } return n; }

/** seconds a one-shot plays before it holds its last frame (or a loop's period) */
export function lengthOf(meta, name) { const Q = SEQUENCES[name]; return Q ? Q.reduce((n, k) => n + k[2], 0) / 60 : totalOf(timelineOf(meta, name)) / 60; }

/** a cell of a sequence; a missing cell falls back: an open or half eye lying to the shut one, a blink to the open eye */
function sequenceAt(meta, Q, t, has) {
  let k = tickOf(t), i = 0;
  while (i < Q.length - 1 && k >= Q[i][2]) { k -= Q[i][2]; i++; }
  const [name, c, , dy] = Q[i], row = meta.anims[name].row;
  let col = c;
  if (!has(row, col)) col = name === 'defeat' ? 7 : 0;
  return { row, col, step: i, tick: k, dy };
}
/** a mark of a one-shot in seconds [from, to), or null */
export function markOf(name, mark) { const m = MARKS[name]?.[mark]; return m ? [m[0] / 60, m[1] / 60] : null; }

/**
 * The cell of animation `name` at `t` seconds since it started.
 * @param {{ anims: any }} meta anims.json
 * @param {(row: number, col: number) => boolean} [has] whether the atlas has a cell (a half-shut eye falls back to open)
 * @param {number} [phase] ticks a loop is offset by, so two characters do not breathe and blink as one
 * @returns {{ row: number, col: number, step: number, tick: number, dy?: number }} dy: px the cell is drawn lower; step: the index in the timeline; tick: since that step began
 */
export function cellAt(meta, name, t, has = () => true, phase = 0) {
  if (SEQUENCES[name]) return sequenceAt(meta, SEQUENCES[name], t, has);
  const a = meta.anims[name], T = timelineOf(meta, name), N = totalOf(T);
  let k = tickOf(t);
  if (a.loop === false) { if (k >= N) return { row: a.row, col: T[T.length - 1][0], step: T.length - 1, tick: k - N + T[T.length - 1][1] }; }
  else k = ((k + phase) % N + N) % N;
  for (let i = 0; i < T.length; i++) {
    if (k < T[i][1]) {
      let col = T[i][0];
      if (col === HALF && !has(a.row, HALF)) col = 0;          // no half-shut cell: the eye stays open those ticks
      if (col === SHUT && !has(a.row, SHUT)) col = 0;
      return { row: a.row, col, step: i, tick: k };
    }
    k -= T[i][1];
  }
  return { row: a.row, col: T[0][0], step: 0, tick: 0 };
}

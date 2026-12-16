// The knot (Bab 1, beat 3): "Satu lilitan, satu lipatan, ditarik dari bawah." A close look at a clothes-line pole, its
// rope wound round it in passes. Each pass lies in front of the pole or behind it, and a lashing that holds goes one
// in front, one behind, as a mat is woven (the book: "selang seling seperti anyaman tikar"). The player turns passes
// over until no two neighbours lie on the same side, then pulls from below at the moment the island swings in.
// Some passes are knotted fast and cannot be turned: they fix which way the rest must go. Pak Bandel tugs, and a tug
// turns a pass over again.
//
// The close-up is pixel art at the HUD's own resolution: the pole and the backdrop are pixelcore surfaces (a shape, a
// form, a material) with the key baked in; every pass of rope is painted once, in front and behind, as a canvas.

import { Pix, hash, mix } from './paint.js';
import { Layer, ramp } from './pc.js';

/** the three ropes of the morning, easy to hard */
export const KNOTS = {
  tali3: { name: 'Tali nomor tiga: Si Gendut', start: [1, 1, 0], fixed: [], pulls: 1, zone: 0.17, speed: 2.4 },
  lurus: { name: 'Tali Mbak Lurus', start: [0, 0, 1, 1], fixed: [1], pulls: 1, zone: 0.2, speed: 2.1 },
  bandel: { name: 'Tali Pak Bandel', start: [1, 1, 0, 1, 1, 1], fixed: [0, 4], pulls: 2, zone: 0.12, speed: 3.3, tug: 3.6 },
};

// the panel on the HUD and the close-up inside it, in art px
const PX = 58, PY = 22, PW = 268, PH = 172, AX = PX + 6, AY = PY + 6, AW = 132, AH = PH - 12;
const POLE_X = 66, POLE_W = 18, BX0 = 24, BX1 = 108, BAND = 7, SLANT = 8;
const ROPE = [0x5e4c32, 0x8a7448, 0xa48c5c, 0xc4ae78, 0xd6c290, 0xeedfae];
const css = (c) => '#' + c.toString(16).padStart(6, '0');

let ART = null;
/** the backdrop and the pole, baked once: a sky going pale toward a meadow, the far island's underside at the top,
 * the pole a green-painted iron cylinder with its paint peeling to rust, the crossbar and its hook */
function art() {
  if (ART) return ART;
  const bg = new Pix(AW, AH), B = [0, 2, 3, 1];
  const SKY = [0x6aa6dc, 0x7cb2e2, 0x8ebee6, 0xa2caea, 0xb6d4ec], GR = [0x3e6a2a, 0x4a7a32, 0x5a8a3a, 0x6a9a44];
  for (let y = 0; y < AH; y++) for (let x = 0; x < AW; x++) {
    const hz = AH - 34;
    if (y < hz) { const v = y / hz * (SKY.length - 1) + B[(y & 1) * 2 + (x & 1)] / 4 - 0.375; bg.set(x, y, SKY[Math.max(0, Math.min(SKY.length - 1, Math.floor(v)))]); }
    else { const k = Math.min(3, Math.floor((y - hz) / 9 + (hash(x >> 1, y >> 1, 7) < 0.25 ? 1 : 0))); bg.set(x, y, GR[3 - k]); }
  }
  // the island's underside overhead, off the top of the view: earth in strata, a fringe of roots
  const L = new Layer(AW, AH), EARTH = ramp(0x765236, 6, 0.45), POLER = ramp(0x2a6e3a, 7, 0.45);
  L.round(-20, -40, AW + 40, 58, EARTH, { body: 3, vary: 0.05, seed: 3 });
  L.round(POLE_X - POLE_W / 2, 6, POLE_W, AH, POLER, { of: 'cylinder', ellipse: false, body: 3, vary: 0 });
  L.round(8, 6, AW - 16, 6, POLER, { of: 'cylinderX', ellipse: false, body: 3, vary: 0 });
  const pole = new Pix(AW, AH); L.bake(pole);
  for (let x = 0; x < AW; x++) for (let y = 0; y < 22; y++) { const c = pole.get(x, y); if (c !== -1 && y < 18 && !(x >= POLE_X - 9 && x < POLE_X + 9 && y > 5)) { bg.set(x, y, c); pole.set(x, y, -1); } }
  for (let x = 2; x < AW; x += 3 + (x % 5)) { const n = 3 + Math.floor(hash(x, 1, 5) * 7); for (let j = 0; j < n; j++) bg.set(x + ((j >> 2) & 1), 16 + j, j === n - 1 ? 0x2a1e14 : 0x4c3826); }
  // the crossbar again (in front of the roots), its hook, and the paint coming off the pole in whole patches
  for (let y = 6; y < 12; y++) for (let x = 8; x < AW - 8; x++) { const c = pole.get(x, y); if (c !== -1) bg.set(x, y, c); }
  for (let y = 12; y < AH; y++) for (let x = POLE_X - 9; x < POLE_X + 9; x++) {
    if (pole.get(x, y) === -1) continue;
    if (hash(x >> 1, y >> 2, 11) < 0.06 || (y > AH - 40 && hash(x >> 1, y >> 1, 12) < 0.22)) pole.set(x, y, x < POLE_X ? 0x946a46 : 0x7a5236);
    if (x === POLE_X - 5 && y % 23 < 2) pole.set(x, y, 0x9ad09e);
  }
  for (let y = 11; y < 17; y++) bg.set(AW - 12, y, 0x1e3626); bg.set(AW - 11, 16, 0x1e3626);
  ART = { bg: bg.flush(), pole: pole.flush() };
  return ART;
}
/** one pass of rope across the pole: `dir` 1 runs from the upper right to the lower left, -1 the other way. Two
 * strands twisted round each other, the top edge lit, the lower edge dark; behind the pole it sits in shade */
function bandCanvas(dir, back) {
  const w = BX1 - BX0, h = BAND + SLANT, px = new Pix(w, h);
  for (let u = 0; u < w; u++) {
    const y0 = Math.round((dir > 0 ? (w - 1 - u) : u) * SLANT / (w - 1));
    for (let v = 0; v < BAND; v++) {
      const tw = ((u + v * 2) >> 2) & 1;
      let c = v === 0 ? ROPE[5] : v === BAND - 1 ? ROPE[0] : v === BAND - 2 ? ROPE[1] : tw ? ROPE[4] : ROPE[2];
      if ((u + v * 2) % 4 === 0 && v > 0 && v < BAND - 2) c = ROPE[3];
      if (u < 2 || u > w - 3) c = mix(c, ROPE[0], 0.4);                                  // turning round the pole's side
      px.set(u, y0 + v, back ? mix(c, 0x1e1a24, 0.38) : c);
    }
  }
  return px.flush();
}
let BANDS = null;
const bands = () => BANDS ?? (BANDS = { f: [bandCanvas(1, false), bandCanvas(-1, false)], b: [bandCanvas(1, true), bandCanvas(-1, true)] });

/** a knot to tie: `on(event)` hears 'wrap', 'flip', 'slip', 'tight', 'miss', 'pull', 'tug' (for sound and the island) */
export function createKnot(id, on = () => {}) {
  const spec = KNOTS[id], n = spec.start.length, fixed = new Set(spec.fixed);
  const K = {
    id, spec, n, side: spec.start.slice(), sel: [...Array(n).keys()].find((i) => !fixed.has(i)) ?? 0,
    stage: 'wrap', t: 0, shown: 0, wrong: [], slipT: -9, tugT: spec.tug ? 2.2 : Infinity, tugMsg: -9,
    pulls: 0, ph: 0, missT: -9, tightT: -9, done: false, flash: -9,
  };
  const gap = n <= 4 ? 22 : 17, top = 30;
  const passY = (i) => top + i * gap - (K.stage === 'pull' ? Math.round(Math.min(1, (K.t - K.tightT) * 4) * i * 2) : 0);
  const solved = () => { for (let i = 0; i + 1 < n; i++) if (K.side[i] === K.side[i + 1]) return false; return true; };
  const movable = (i) => !fixed.has(i);
  function flip(i) { if (!movable(i) || K.stage !== 'wrap') return; K.side[i] ^= 1; K.sel = i; on('flip'); }
  function step(d) { let i = K.sel; for (let k = 0; k < n; k++) { i = (i + d + n) % n; if (movable(i)) break; } K.sel = i; }
  function tryPull() {
    if (K.stage === 'wrap') {
      if (K.shown < n) return;
      if (solved()) { K.stage = 'pull'; K.tightT = K.t; K.ph = 0; on('tight'); }
      else { K.wrong = []; for (let i = 0; i + 1 < n; i++) if (K.side[i] === K.side[i + 1]) K.wrong.push(i); K.slipT = K.t; on('slip'); }
    } else if (K.stage === 'pull') {
      const m = 0.5 + 0.44 * Math.sin(K.ph);
      if (Math.abs(m - 0.5) <= spec.zone) { K.pulls++; K.flash = K.t; on('pull'); if (K.pulls >= spec.pulls) { K.stage = 'done'; K.doneT = K.t; } }
      else { K.missT = K.t; on('miss'); }
    }
  }
  K.update = (dt) => {
    K.t += dt;
    const s = Math.min(n, Math.floor(K.t / 0.32));                                    // the passes go on one by one
    if (s > K.shown) { K.shown = s; on('wrap'); }
    if (K.stage === 'pull') K.ph += dt * spec.speed * (K.t - K.missT < 0.5 ? 1.6 : 1);
    if (K.stage === 'wrap' && K.shown >= n && K.t >= K.tugT) {                       // Pak Bandel tugs: a pass turns over
      const free = [...Array(n).keys()].filter(movable), i = free[Math.floor(hash(Math.floor(K.t * 10), n, 77) * free.length)];
      K.side[i] ^= 1; K.tugT = K.t + spec.tug; K.tugMsg = K.t; K.tugged = i; on('tug');
    }
    if (K.stage === 'done' && K.t - K.doneT > 0.9) K.done = true;
  };
  K.key = (code) => {
    if (code === 'ArrowUp' || code === 'KeyW') step(-1);
    else if (code === 'ArrowDown' || code === 'KeyS') step(1);
    else if (code === 'KeyE' || code === 'Enter' || code === 'NumpadEnter') { if (K.stage === 'wrap') flip(K.sel); else tryPull(); }
    else if (code === 'Space') tryPull();
  };
  K.click = (x, y) => {
    if (K.stage === 'pull') { tryPull(); return; }
    const b = K.btn; if (b && x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) { tryPull(); return; }
    const lx = x - AX, ly = y - AY;
    for (let i = 0; i < K.shown; i++) if (lx >= BX0 - 4 && lx < BX1 + 4 && ly >= passY(i) - 2 && ly < passY(i) + BAND + SLANT + 2) { flip(i); return; }
  };
  K.draw = (hud, t, touch) => {
    const g = hud.canvas.getContext('2d'), A = art(), Bd = bands(), R = hud.rect;
    g.globalAlpha = 0.66; R(0, 0, 384, 216, '#080a10'); g.globalAlpha = 1;
    R(PX, PY, PW, PH, '#3a4058'); R(PX + 1, PY + 1, PW - 2, PH - 2, '#141822'); R(PX + 1, PY + 1, PW - 2, 1, '#262c3c');
    // the close-up; it shakes a px when the rope slips or the island tugs
    const shake = (K.t - K.slipT < 0.4 || K.t - K.tugMsg < 0.35 || K.t - K.missT < 0.3) ? ((Math.floor(K.t * 30) & 1) ? 1 : -1) : 0;
    g.save(); g.beginPath(); g.rect(AX, AY, AW, AH); g.clip();
    g.drawImage(A.bg, AX + shake, AY);
    const ox = AX + BX0 + shake, dirOf = (i) => (i % 2 ? -1 : 1);
    const sideRope = (x, y0, y1) => { for (let y = y0; y <= y1; y++) for (let k = 0; k < 6; k++) R(x + k + Math.round(Math.sin((y - y0) / Math.max(1, y1 - y0) * Math.PI) * 3), y, 1, 1, css(k === 0 ? ROPE[5] : k === 5 ? ROPE[0] : ((y + k) >> 1) & 1 ? ROPE[4] : ROPE[2])); };
    // the standing part: down from the island to the hook, then along the pole's side to the first pass
    for (let y = 0; y < 14; y++) R(AX + BX1 + 2 + shake + Math.round((14 - y) * 0.9), AY + y, 3, 1, css(y & 1 ? ROPE[2] : ROPE[4]));
    sideRope(AX + BX1 - 4 + shake, AY + 13, AY + passY(0) + 1);
    for (let i = 0; i < K.shown; i++) if (!K.side[i]) g.drawImage(Bd.b[dirOf(i) > 0 ? 0 : 1], ox, AY + passY(i));
    g.drawImage(A.pole, AX + shake, AY);
    for (let i = 0; i < K.shown; i++) if (K.side[i]) g.drawImage(Bd.f[dirOf(i) > 0 ? 0 : 1], ox, AY + passY(i));
    // round the pole's sides between passes, and the tail hanging off the last
    for (let i = 0; i + 1 < K.shown; i++) { const right = dirOf(i) < 0; sideRope(AX + (right ? BX1 - 4 : BX0 - 2) + shake, AY + passY(i) + SLANT + 2, AY + passY(i + 1) + 2); }
    if (K.shown === n) {
      const right = dirOf(n - 1) < 0, tx = AX + (right ? BX1 - 3 : BX0) + shake, ty = AY + passY(n - 1) + SLANT + 3;
      for (let y = 0; y < 16; y++) R(tx + Math.round(Math.sin(y * 0.4 + t * 2) * 0.6), ty + y, 4, 1, css(y > 13 ? ROPE[1] : (y >> 1) & 1 ? ROPE[4] : ROPE[2]));
      for (const dx of [-1, 1, 3, 5]) R(tx + dx, ty + 16 + (dx & 1), 1, 2, css(ROPE[3]));
    }
    // knotted-fast passes: a cross lashing in their middle; the selected pass outlined; the slipped pairs in red
    for (const i of fixed) if (i < K.shown) { const y = AY + passY(i) + 4 + (K.side[i] ? 0 : 0), x = AX + POLE_X - 3 + shake; R(x, y - 3, 6, 9, '#3a2a1c'); R(x + 1, y - 2, 4, 7, '#6a5232'); R(x + 2, y - 1, 2, 5, '#3a2a1c'); }
    if (K.stage === 'wrap' && K.shown >= n) {
      const y = AY + passY(K.sel), blink = Math.floor(t * 3) & 1;
      R(AX + BX0 - 6, y + 4, 3, 7, blink ? '#f2b648' : '#c8902c'); R(AX + BX0 - 7, y + 5, 1, 5, '#f2b648'); R(AX + BX0 - 8, y + 6, 1, 3, '#f2b648');
      R(AX + BX1 + 3, y + 4, 3, 7, blink ? '#f2b648' : '#c8902c'); R(AX + BX1 + 6, y + 5, 1, 5, '#f2b648'); R(AX + BX1 + 7, y + 6, 1, 3, '#f2b648');
      if (K.t - K.slipT < 1.6 && Math.floor(K.t * 6) & 1) for (const i of K.wrong) { const y0 = AY + passY(i) + SLANT, y1 = AY + passY(i + 1) + BAND; R(AX + 4, y0, 2, y1 - y0, '#e0504a'); R(AX + AW - 6, y0, 2, y1 - y0, '#e0504a'); }
    }
    if (K.stage !== 'wrap') { g.globalAlpha = Math.max(0, 0.5 - (K.t - (K.stage === 'done' ? K.doneT : K.flash)) * 1.2); R(AX, AY, AW, AH, '#fff6d8'); g.globalAlpha = 1; }
    g.restore();
    R(AX - 1, AY - 1, AW + 2, 1, '#3a4058'); R(AX - 1, AY + AH, AW + 2, 1, '#3a4058'); R(AX - 1, AY, 1, AH, '#3a4058'); R(AX + AW, AY, 1, AH, '#3a4058');
    // the words beside it
    const IX = AX + AW + 8, IW = PX + PW - IX - 6;
    let y = hud.para(spec.name, IX, AY + 1, IW, '#f2b648', true);
    y += 3;
    if (K.stage === 'wrap') {
      y = hud.para('Lilitan harus selang seling: satu di depan tiang, satu di belakang.', IX, y, IW, '#efe6d2');
      if (fixed.size) y = hud.para('Yang bersimpul mati tidak bisa dibalik.', IX, y + 2, IW, '#b8b2cc');
      if (spec.tug) y = hud.para(K.t - K.tugMsg < 1.4 ? 'Pak Bandel menyentak!' : 'Pak Bandel suka menyentak.', IX, y + 2, IW, K.t - K.tugMsg < 1.4 ? '#e0504a' : '#b8b2cc');
      if (K.t - K.slipT < 2) hud.para('Melorot. Ada dua lilitan sebelahan di sisi yang sama.', IX, y + 2, IW, '#e0504a');
      const by = PY + PH - 50;
      hud.text(touch ? 'Ketuk lilitan untuk membalik' : 'W S pilih, E balik', IX, by, '#8a8090');
      K.btn = { x: IX, y: by + 14, w: IW, h: 18 };
      R(K.btn.x, K.btn.y, K.btn.w, K.btn.h, '#c9bca0'); R(K.btn.x, K.btn.y + K.btn.h - 1, K.btn.w, 1, '#7a6e60');
      hud.text(touch ? 'TARIK' : 'Spasi: TARIK', IX + IW / 2, K.btn.y + 6, '#120e14', true, 'center');
    } else {
      K.btn = null;
      y = hud.para('Satu lipatan, lalu tarik dari bawah, waktu pulaunya mendekat.', IX, y, IW, '#efe6d2');
      // the gauge: the island swinging on its rope; the band in the middle is when it comes in close
      const gx = IX + IW - 14, gy = y + 6, gh = PY + PH - 20 - gy, z = spec.zone;
      R(gx, gy, 12, gh, '#3a4058'); R(gx + 1, gy + 1, 10, gh - 2, '#0c0e16');
      R(gx + 1, Math.round(gy + gh * (0.5 - z)), 10, Math.round(gh * z * 2), K.stage === 'done' ? '#7ac46a' : '#3e7a42');
      const m = K.stage === 'done' ? 0.5 : 0.5 + 0.44 * Math.sin(K.ph), my = Math.round(gy + gh * m);
      R(gx - 3, my - 1, 18, 3, '#efe6d2'); R(gx - 5, my - 2, 2, 5, '#efe6d2');
      for (let k = 0; k < spec.pulls; k++) { const f = k < K.pulls; R(IX + k * 10, gy + 4, 7, 7, f ? '#f2b648' : '#3a4058'); if (!f) R(IX + k * 10 + 1, gy + 5, 5, 5, '#141822'); }
      hud.para(K.t - K.missT < 1.0 ? 'Kecepetan. Tunggu dia mendekat.' : touch ? 'Ketuk untuk menarik.' : 'Spasi atau E: tarik.', IX, gy + 18, IW - 20, K.t - K.missT < 1.0 ? '#e0504a' : '#8a8090');
    }
  };
  return K;
}

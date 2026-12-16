// Paying out Mbak Lurus's rope (Bab 1, the morning): "ulur waktu angin diam, tahan waktu angin datang". The island wants
// to go home, up; the rope runs out through the hands while the action is held. Every pull of the island strains the
// rope, and a gust pulls twice as hard: held through a gust the strain climbs fast, and at the top the rope gets away
// (the island jerks up, Bang Simpul catches it behind, and the hands need a moment). Let go and the strain eases.
// The wind keeps a beat of its own: a calm, a warning (the grass bending first), a gust.
//
// The gauge is a strip of the same hemp as the knot (rope.js): slack it sags, strained it goes straight and trembles
// and reddens; the wind and the island's height sit either side of it.

import { Pix, hash } from './paint.js';
import { paintRope } from './rope.js';

const RATE = 6, STRAIN = 0.2, GUST = 1.6, EASE = 0.75, SLIP_UP = 6, CATCH = 10, HANDS = 1.1;

/** the wind's beat, a pure function of time: { phase: 'calm' | 'warn' | 'gust', k: 0..1 through it } */
function windAt(t) {
  let t0 = 0.8, i = 0;                                                         // a longer first calm, so the hands can learn
  for (;;) {
    const calm = 1.8 + hash(i, 3, 91) * 1.4, warn = 0.8, gust = 1.5 + hash(i, 5, 91) * 0.5;
    if (t < t0 + calm) return { phase: 'calm', k: (t - t0) / calm, i };
    if (t < t0 + calm + warn) return { phase: 'warn', k: (t - t0 - calm) / warn, i };
    if (t < t0 + calm + warn + gust) return { phase: 'gust', k: (t - t0 - calm - warn) / gust, i };
    t0 += calm + warn + gust; i++;
  }
}

/** the payout from `drop` (px the island is let down) to 0; `on(event)`: 'slide', 'gust', 'slip', 'done' */
export function createPayout(drop, on = () => {}) {
  const P = { drop, from: drop, strain: 0, t: 0, held: false, slipT: -9, slips: 0, lockT: -9, done: false, lastWind: 'calm', slideAcc: 0 };
  P.update = (dt, held) => {
    if (P.done) return;
    P.t += dt;
    const w = windAt(P.t); P.wind = w;
    if (w.phase === 'warn' && P.lastWind !== 'warn') on('gust');
    P.lastWind = w.phase;
    const hands = P.t - P.lockT > HANDS;
    P.held = held && hands;
    if (P.held) {
      P.drop = Math.max(0, P.drop - RATE * dt);
      P.strain += (w.phase === 'gust' ? GUST : STRAIN) * dt;
      P.slideAcc += RATE * dt; if (P.slideAcc >= 2) { P.slideAcc = 0; on('slide'); }
    } else P.strain = Math.max(0, P.strain - EASE * dt * (w.phase === 'gust' ? 0.35 : 1));
    if (P.strain >= 1) {                                                        // it gets away: up it goes, then caught
      P.strain = 0.45; P.slipT = P.t; P.lockT = P.t; P.slips++;
      P.drop = Math.max(0, P.drop - SLIP_UP); on('slip');
      P.catchAt = P.t + 0.35;
    }
    if (P.catchAt && P.t >= P.catchAt) { P.catchAt = 0; P.drop = Math.min(P.from, P.drop + CATCH); }   // Bang Simpul hauls it back a little
    if (P.drop <= 0 && !P.catchAt) { P.drop = 0; P.done = true; on('done'); }
  };
  /** the island's drop in whole steps of 2 px (its rope has a frame per 2 px) */
  P.dropEven = () => Math.round(P.drop / 2) * 2;

  // the gauge's rope, repainted only when its look changes (its sag, its tremble, how red)
  let RC = null, rkey = '';
  const RW = 112, RH = 16;
  function ropeStrip(t) {
    const s = P.strain, sag = Math.round((1 - Math.min(1, s * 1.25)) * 6), tr = s > 0.7 && P.held ? (Math.floor(t * 20) & 1 ? 1 : -1) : 0;
    const red = Math.min(4, Math.max(0, Math.round((s - 0.55) * 9))), slid = Math.floor((P.from - P.drop) * 0.8) % 6;
    const key = sag + '|' + tr + '|' + red + '|' + slid;
    if (key === rkey) return RC;
    const px = new Pix(RW, RH), y = 5 + tr;
    paintRope(px, [[2, y], [RW * 0.3, y + sag * 0.8], [RW * 0.5, y + sag], [RW * 0.7, y + sag * 0.8], [RW - 3, y]], {
      w: 5, period: 5, twist: 1.6, tint: [0xc0402c, red * 0.1], shadow: { dx: 0, dy: 2, amt: 0.5 },
      phase: slid,
    });
    RC = px.flush(); rkey = key;
    return RC;
  }

  P.draw = (hud, t, touch, T) => {
    const g = hud.canvas.getContext('2d'), R = hud.rect, W = 196, H = 52, X = Math.round((384 - W) / 2), Y = 6;
    R(X, Y, W, H, '#3a4058'); R(X + 1, Y + 1, W - 2, H - 2, '#141822'); R(X + 1, Y + 1, W - 2, 1, '#262c3c');
    const w = P.wind ?? { phase: 'calm', k: 0 }, blink = Math.floor(t * 6) & 1;
    // the wind, left: three streaks of air; still in a calm, bending in the warning, streaming in a gust
    const wx = X + 6, wy = Y + 8, col = w.phase === 'gust' ? '#e8eef8' : w.phase === 'warn' ? (blink ? '#f2b648' : '#8a7a50') : '#4a5068';
    for (let k = 0; k < 3; k++) {
      const len = w.phase === 'calm' ? 6 : w.phase === 'warn' ? 9 : 14, off = w.phase === 'gust' ? Math.floor(t * 24 + k * 5) % 6 : k * 2;
      R(wx + off - (w.phase === 'gust' ? 3 : 0), wy + k * 6, len, 2, col);
      if (w.phase !== 'calm') R(wx + off + len - (w.phase === 'gust' ? 3 : 0), wy + k * 6 - 1, 2, 1, col);
    }
    // the rope across the middle, from the hands (left) up to the island (right)
    const rx = X + 34, ry = Y + 6;
    g.drawImage(ropeStrip(t), rx, ry);
    // the strain under it: calm green, then amber, then red at the end where the rope gets away
    const bx = rx + 2, by = ry + 20, bw = RW - 6;
    R(bx - 1, by - 1, bw + 2, 6, '#3a4058'); R(bx, by, Math.round(bw * 0.55), 4, '#1e3a24'); R(bx + Math.round(bw * 0.55), by, Math.round(bw * 0.3), 4, '#3e3418'); R(bx + Math.round(bw * 0.85), by, bw - Math.round(bw * 0.85), 4, '#4a1e1c');
    const sk = Math.min(1, P.strain), sc = sk < 0.55 ? '#7ac46a' : sk < 0.85 ? '#f2b648' : '#e0504a';
    R(bx, by, Math.max(1, Math.round(bw * sk)), 4, sc);
    // the island's height, right: a little island going up its track as the rope runs out
    const tx = X + W - 18, ty = Y + 7, th = H - 16, k = 1 - P.drop / P.from, iy = Math.round(ty + th - 6 - k * (th - 8));
    R(tx + 3, ty, 2, th, '#2a2e40');
    R(tx, iy, 8, 2, '#5a8a3a'); R(tx + 1, iy + 2, 6, 2, '#7a5236'); R(tx + 2, iy + 4, 4, 1, '#5a3c28'); R(tx + 3, iy + 5, 2, 1, '#5a3c28');
    R(tx + 2, ty - 1, 4, 1, '#efe6d2');
    // the words: how, or the wind coming, or the rope got away
    const slipped = P.t - P.slipT < 1.6, windy = w.phase !== 'calm';
    const msg = slipped ? T.paySlip : windy ? T.payWind : (touch ? T.payHintTouch : T.payHint);
    const mc = slipped ? '#e0504a' : windy ? (w.phase === 'gust' || blink ? '#f2b648' : '#c8902c') : P.held ? '#f2d890' : '#efe6d2';
    R(X + 4, Y + 34, W - 8, 1, '#262c3c');
    hud.text(msg, X + W / 2, Y + 38, mc, false, 'center');
  };
  return P;
}

// The fight's HUD at the art resolution, on its own canvas: the conviction bars, the lines in flight (balon kata), the
// commands and the end card. It is drawn without the film grade so it stays readable, in whole pixels with the pixel
// font, then laid over the picture at the same whole-number scale.

import { FONT_UI, FONT_TINY, measure } from '../../wardrobe/engine/ui/font.js';
import { spotX, TUNE } from './fight.js';

const INK = '#1c1418', PAPER = '#efe6d2', PAPER_D = '#c9bca0', WARM = '#f2b648', COLD = '#9fb4d8', GREY = '#6a6470', RED = '#c8484c';

export function createHud(W, H) {
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const g = canvas.getContext('2d');

  function text(s, x, y, color, font = FONT_UI, o = {}) {
    g.fillStyle = color;
    let cx = Math.round(x);
    if (o.align === 'center') cx = Math.round(x - measure(s, font) / 2);
    else if (o.align === 'right') cx = Math.round(x - measure(s, font));
    for (let i = 0; i < s.length; i++) {
      const code = s.charCodeAt(i);
      if (code === 32) { cx += font.space; continue; }
      const gl = font.glyphs.get(code) ?? font.missing, jy = o.jitter ? Math.round(Math.sin(i * 2.3 + o.jitter) * 0.8) : 0;
      if (gl.bits) for (let r = 0; r < gl.h; r++) for (let c = 0; c < gl.w; c++) if (gl.bits[r * gl.w + c]) g.fillRect(cx + c, Math.round(y) + r + (gl.yo ?? 0) + jy, 1, 1);
      cx += gl.adv + (i + 1 < s.length ? (font.kern.get((code << 16) | s.charCodeAt(i + 1)) ?? 0) : 0);
    }
  }
  const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

  function bar(x, y, w, frac, color, right) {
    rect(x - 1, y - 1, w + 2, 7, INK);
    rect(x, y, w, 5, '#2a2228');
    const f = Math.round(w * Math.max(0, Math.min(1, frac)));
    rect(right ? x + w - f : x, y, f, 5, color);
    rect(right ? x + w - f : x, y, f, 1, '#ffffff40');
  }

  // a line in flight: a paper box with a tail toward where it is going; its tip is the bubble's x
  function bubble(b, t) {
    const own = b.kind === 'own', font = FONT_UI;
    const w = measure(b.text, font) + 8, h = 13, dir = Math.sign(b.vx) || 1;
    const age = b.pop ? t - b.pop : 0, grow = b.pop ? Math.min(2, Math.floor(age * 16)) : 0;
    g.globalAlpha = b.pop ? Math.max(0, 1 - age * 4) : b.kind === 'stray' ? (b.y > 100 ? 0.55 : b.y > 80 ? 0.35 : 0.18) : 1;   // a line for the audience drifts up and fades, in steps
    const x0 = Math.round(dir > 0 ? b.x - w - 3 : b.x + 3) - grow, y0 = Math.round(b.y - h / 2) - grow, ww = w + grow * 2, hh = h + grow * 2;
    const fill = own ? '#fbf3dc' : b.kind === 'reflect' ? '#ffe0a0' : PAPER;
    const edge = own ? '#3a4a7a' : b.kind === 'reflect' ? WARM : INK;
    rect(x0, y0 + 1, ww, hh - 2, edge); rect(x0 + 1, y0, ww - 2, hh, edge);
    rect(x0 + 1, y0 + 1, ww - 2, hh - 2, fill);
    rect(x0 + 1, y0 + hh - 2, ww - 2, 1, own ? '#e2d6b4' : PAPER_D);
    // the tail
    const tx = dir > 0 ? x0 + ww : x0 - 1;
    for (let i = 0; i < 3; i++) rect(tx + dir * i, y0 + 5 + i, 1, 3 - i, edge);
    text(b.text, x0 + 4, y0 + 3, own ? '#2a3a6a' : INK, font, own ? { jitter: 1 } : {});
    g.globalAlpha = 1;
  }

  return {
    canvas,
    draw(S, o = {}) {
      g.clearRect(0, 0, W, H);
      const P = S.player, F = S.foe, t = S.t;
      // bars
      text('KAMU', 10, 4, PAPER, FONT_TINY);
      bar(10, 11, 112, P.k / P.max, P.k < 30 ? RED : WARM);
      text(S.cast.name.toUpperCase(), W - 10, 4, PAPER, FONT_TINY, { align: 'right' });
      bar(W - 122, 11, 112, F.k / F.max, COLD, true);
      if (S.truth) text('KEBENARAN DIKETAHUI', W - 10, 19, '#b8d0a8', FONT_TINY, { align: 'right' });
      // the meter for one's own sentence
      const full = P.meter >= 100;
      rect(9, 19, 62, 4, INK); rect(10, 20, 60, 2, '#2a2228');
      rect(10, 20, Math.round(60 * P.meter / 100), 2, full && Math.floor(t * 4) % 2 ? '#fff2c0' : '#d0a050');
      text(full ? 'L: KALIMAT SENDIRI' : 'KALIMAT SENDIRI', 74, 19, full ? '#fff2c0' : GREY, FONT_TINY);
      text(P.inSpot ? 'DI SOROTAN' : 'DI BAYANGAN', 10, 26, P.inSpot ? '#ffe2a0' : GREY, FONT_TINY);
      // lines in flight
      for (const b of S.bubbles) bubble(b, t);
      // the commands; one of them greyed out until chapter 8
      const cmds = [['J', 'SANGGAH'], ['K', 'TAHAN, TEPAT WAKTU: BALAS'], ['L', 'KALIMAT SENDIRI']];
      let cx = 30;
      for (const [k, s] of cmds) { text(k, cx, H - 15, WARM, FONT_TINY); cx += 6; text(s, cx, H - 15, PAPER_D, FONT_TINY); cx += measure(s, FONT_TINY) + 9; }
      text('LEPAS PEDANG', cx, H - 15, '#4a4450', FONT_TINY);
      // the stage's title, at the start
      if (t < 2.6 && !S.result) {
        g.globalAlpha = Math.min(1, (2.6 - t) * 1.5);
        text(`PANGGUNG: ${S.cast.stage.toUpperCase()}`, W / 2, 46, PAPER, FONT_UI, { align: 'center' });
        g.globalAlpha = 1;
      }
      if (o.paused) { rect(0, 0, W, H, '#00000080'); text('JEDA', W / 2, H / 2 - 4, PAPER, FONT_UI, { align: 'center' }); }
      // the end card
      if (S.result && t - S.resultT > 1.0) {
        const a = Math.min(1, (t - S.resultT - 1.0) * 2);
        g.globalAlpha = a * 0.6; rect(0, 84, W, 44, '#000000'); g.globalAlpha = a;
        const win = S.result === 'win';
        text(win ? `${S.cast.name.toUpperCase()} LUPA NASKAH.` : 'NASKAH DIUCAPKAN.', W / 2, 94, win ? '#ffe2a0' : '#e8a0a0', FONT_UI, { align: 'center' });
        text(win ? 'Kamu bicara dengan kalimatmu sendiri.' : 'Kamu menjawab dengan kalimat yang sudah disiapkan.', W / 2, 106, PAPER_D, FONT_UI, { align: 'center' });
        text('R: ULANGI', W / 2, 118, GREY, FONT_TINY, { align: 'center' });
        g.globalAlpha = 1;
      }
      return canvas;
    },
  };
}

/** for the debug view: where the spotlight is and how wide it counts */
export function spotRange(t) { const c = spotX(t); return [c - TUNE.spot.r, c + TUNE.spot.r]; }

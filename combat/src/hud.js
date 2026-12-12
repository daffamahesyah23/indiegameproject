// The fight's HUD at the art resolution, on its own canvas: the two HP bars, the boss's warning, the slam's mark on
// the ground, the controls and the end card. Drawn without the film grade so it stays readable, in whole pixels with
// the pixel font, then laid over the picture at the same whole-number scale.

import { FONT_UI, FONT_TINY, measure } from '../../wardrobe/engine/ui/font.js';
import { ARENA } from './fight.js';

const INK = '#1c1418', PAPER = '#efe6d2', PAPER_D = '#c9bca0', WARM = '#f2b648', GREY = '#6a6470', RED = '#d84a4a', BOSS = '#b84a5a';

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
      const gl = font.glyphs.get(code) ?? font.missing;
      if (gl.bits) for (let r = 0; r < gl.h; r++) for (let c = 0; c < gl.w; c++) if (gl.bits[r * gl.w + c]) g.fillRect(cx + c, Math.round(y) + r + (gl.yo ?? 0), 1, 1);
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

  return {
    canvas,
    /** @param {{ paused?: boolean, last?: boolean, n?: number }} o last: no boss after this one; n: its number */
    draw(S, o = {}) {
      g.clearRect(0, 0, W, H);
      const P = S.player, F = S.foe, t = S.t, k = Math.floor(t * 60 + 1e-6);
      // bars
      text('KAMU', 10, 4, PAPER, FONT_TINY);
      bar(10, 11, 112, P.hp / P.max, P.hp < 30 ? RED : WARM);
      text(S.boss.name.toUpperCase(), W - 10, 4, PAPER, FONT_TINY, { align: 'right' });
      bar(W - 122, 11, 112, F.hp / F.max, BOSS, true);
      // a slam's mark on the ground: walk out of it (it blinks quicker as it comes)
      for (const m of S.marks) {
        const left = Math.max(0, (F.move?.len ?? 0) - (t - (F.move?.at ?? t))), on = left > 0.3 ? (k >> 3) % 2 === 0 : (k >> 1) % 2 === 0;
        const x0 = Math.round(m.x - m.r), w = m.r * 2 + 1;
        for (let x = 0; x < w; x += 4) rect(x0 + x, ARENA.foot + 2, 2, 1, on ? RED : '#7a2a2a');
        rect(x0, ARENA.foot + 1, 1, 3, RED); rect(x0 + w - 1, ARENA.foot + 1, 1, 3, RED);
      }
      // the warning over the boss's head while he winds up
      if (F.move && F.move.stage === 'tell' && (k >> 2) % 2 === 0) {
        const hx = Math.round(F.x), hy = ARENA.foot - 58, slam = F.move.kind === 'slam';
        rect(hx - 4, hy - 1, 9, 13, INK); rect(hx - 3, hy, 7, 11, slam ? RED : WARM);
        text('!', hx - 1, hy + 2, INK, FONT_UI);
        text(slam ? 'MENJAUH' : 'TANGKIS', hx, hy - 9, slam ? '#ff9a9a' : '#ffe2a0', FONT_TINY, { align: 'center' });
      }
      // the controls
      const cmds = [['A D', 'JALAN'], ['J', 'SERANG'], ['K', 'TANGKIS']];
      let w = 0; for (const [a, b] of cmds) w += measure(a, FONT_TINY) + 4 + measure(b, FONT_TINY) + 12;
      let cx = Math.round((W - w + 12) / 2);
      g.globalAlpha = 0.6; rect(cx - 6, H - 15, w - 12 + 12, 11, INK); g.globalAlpha = 1;   // a dark band so the grass does not eat the letters
      for (const [a, b] of cmds) { text(a, cx, H - 12, WARM, FONT_TINY); cx += measure(a, FONT_TINY) + 4; text(b, cx, H - 12, PAPER_D, FONT_TINY); cx += measure(b, FONT_TINY) + 12; }
      // the boss's name, at the start
      if (t < 2.4 && !S.result) {
        g.globalAlpha = Math.min(1, (2.4 - t) * 1.5);
        if (o.n) text(`BOSS ${o.n}`, W / 2, 40, GREY, FONT_TINY, { align: 'center' });
        text(S.boss.name.toUpperCase(), W / 2, 48, PAPER, FONT_UI, { align: 'center' });
        g.globalAlpha = 1;
      }
      if (o.paused) { rect(0, 0, W, H, '#00000080'); text('JEDA', W / 2, H / 2 - 4, PAPER, FONT_UI, { align: 'center' }); }
      // the end card
      if (S.result && t - S.resultT > 1.0) {
        const a = Math.min(1, (t - S.resultT - 1.0) * 2);
        g.globalAlpha = a * 0.6; rect(0, 84, W, 40, '#000000'); g.globalAlpha = a;
        const win = S.result === 'win';
        text(win ? `${S.boss.name.toUpperCase()} TUMBANG.` : 'KAMU TUMBANG.', W / 2, 94, win ? '#ffe2a0' : '#e8a0a0', FONT_UI, { align: 'center' });
        text(win && !o.last ? 'N: BOSS BERIKUTNYA     R: ULANGI' : 'R: ULANGI', W / 2, 108, GREY, FONT_TINY, { align: 'center' });
        g.globalAlpha = 1;
      }
      return canvas;
    },
  };
}

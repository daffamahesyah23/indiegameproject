// Everything drawn over the picture at the art resolution, ungraded so it stays readable: the dialogue box, the
// "look" prompt, passing thoughts, the phone, the screens before the game, the menu and the touch buttons. Whole px,
// the wardrobe's pixel fonts. Returns tap targets in art px for the pointer.

import { FONT, wrap, measure, draw } from './font.js';

// one size everywhere: these say only whether a line is bold
const FONT_UI = false, FONT_TINY = false, FONT_BOLD = true;
import { T, named } from './script.js';

export const C = { ink: '#120e14', ink2: '#1e1820', paper: '#efe6d2', paperD: '#c9bca0', dim: '#8a8090', inner: '#b8b2cc', warm: '#f2b648', grey: '#5a5460', line: '#3a3240' };

// the dialogue box's own colours: paper white, ink black
const D = { paper: '#f7f4ee', edge: '#141018', shade: '#d6d0c4', ink: '#16121a', inner: '#5e566a', faceBg: '#d9d3c7' };

export function createHud(W, H) {
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const g = canvas.getContext('2d');
  const wraps = new Map();
  const wrapC = (s, w, b = false) => { const k = `${w}|${b}|${s}`; let v = wraps.get(k); if (!v) { v = wrap(s, w, b); wraps.set(k, v); } return v; };

  function text(s, x, y, color, bold = false, align = 'left') {
    const cx = align === 'center' ? x - measure(s, bold) / 2 : align === 'right' ? x - measure(s, bold) : x;
    return draw(g, s, Math.round(cx), y, color, bold);
  }
  /** wrapped text, the first `n` characters only (a typewriter), returns the y after it */
  function para(s, x, y, w, color, bold = false, n = Infinity, lh = FONT.lineHeight) {
    let used = 0;
    for (const line of wrapC(s, w, bold)) {
      if (used >= n) break;
      text(line.slice(0, Math.max(0, n - used)), x, y, color, bold);
      used += line.length + 1; y += lh;
    }
    return y;
  }
  const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  function frame(x, y, w, h, fill = C.ink, edge = C.line) { rect(x, y, w, h, edge); rect(x + 1, y + 1, w - 2, h - 2, fill); rect(x + 1, y + 1, w - 2, 1, '#2a2430'); }
  function key(x, y, label) { const w = measure(label) + 6; rect(x, y, w, 11, C.paperD); rect(x, y + 10, w, 1, '#7a6e60'); text(label, x + 3, y + 2, C.ink); return w; }

  /** a button with its key cap in front: the width comes from both words, so a longer cap ("Enter") never runs into the label */
  const btnW = (label, cap) => measure(cap) + 6 + measure(label) + 12;
  function button(x, y, label, cap, on = false) {
    const w = btnW(label, cap);
    frame(x, y, w, 15, on ? '#3a2e1c' : C.ink2, on ? C.warm : C.line);
    const kw = key(x + 2, y + 2, cap);
    text(label, x + 2 + kw + 5, y + 4, C.paper);
    return w;
  }
  let taps = [];
  const tap = (id, x, y, w, h) => taps.push({ id, x, y, w, h });

  return {
    canvas,
    get taps() { return taps; },
    begin() { g.clearRect(0, 0, W, H); taps = []; },
    fade(a, col = '#000000') { if (a <= 0) return; g.globalAlpha = Math.min(1, a); rect(0, 0, W, H, col); g.globalAlpha = 1; },
    text, para, rect,

    /** the dialogue box: a speaker's name over the line, or the protagonist's own thought in a dimmer voice */
    /** the dialogue box: white, the words black. A spoken line has the speaker's face beside it (cut from their own
     * atlas, at 2x, never redrawn) and their name over it; a thought has neither, in a softer grey */
    dialog(line, n, done, t, face = null, name = line.who) {
      const x = 6, w = W - 12, h = 50, y = 17;                // at the top: the sky and the roof are always there, never a person
      frame(x, y, w, h, D.paper, D.edge); rect(x + 1, y + h - 2, w - 2, 1, D.shade);
      const inner = !line.who;
      let tx = x + 8;
      if (face) {
        const s = face.s * 2;
        rect(x + 3, y + 3, s + 2, s + 2, D.edge); rect(x + 4, y + 4, s, s, D.faceBg);
        g.imageSmoothingEnabled = false;
        g.drawImage(face.img, face.sx, face.sy, face.s, face.s, x + 4, y + 4, s, s);
        tx = x + s + 12;
      }
      if (!inner) { const nw = measure(name, true) + 12; frame(x + 4, y - 13, nw, 14, D.paper, D.edge); text(name, x + 10, y - 9, D.ink, FONT_BOLD); }
      para(inner ? line.inner : line.text, tx, y + 8, x + w - tx - 10, inner ? D.inner : D.ink, FONT_UI, n);
      if (done && Math.floor(t * 2.5) % 2 === 0) { rect(x + w - 10, y + h - 9, 5, 1, D.ink); rect(x + w - 9, y + h - 8, 3, 1, D.ink); rect(x + w - 8, y + h - 7, 1, 1, D.ink); }
      tap('advance', 0, 0, W, H);
    },
    /** above a thing that can be looked at: the key and a word */
    prompt(x, y, label, touch) {
      const s = label, w = measure(s) + (touch ? 8 : 22), x0 = Math.round(Math.max(2, Math.min(W - w - 2, x - w / 2)));
      g.globalAlpha = 0.9; frame(x0, y, w, 15, C.ink2); g.globalAlpha = 1;
      let cx = x0 + 4; if (!touch) cx += key(x0 + 2, y + 2, T.act) + 3;
      text(s, cx, y + 4, C.paper);
    },
    /** a small mark over a thing still to be done */
    mark(x, y, t) { const b = Math.floor(t * 3) % 2; rect(x - 1, y + b, 3, 1, C.warm); rect(x, y + 1 + b, 1, 1, C.warm); },
    /** an arrow pointing down at a thing that can be looked at: yellow, glowing and bobbing 1 px until it is looked at,
     * then grey and still; a dark rim keeps it readable on the pale walls. The glow is two soft rings of whole px that
     * breathe (the HUD is not lit, so the halo is drawn) */
    arrow(x, y, t, seen) {
      const b = seen ? 0 : Math.floor(t * 2.5) % 2, c = seen ? '#8c8794' : '#ffd23a', rim = '#140f16', yy = y + b;
      const rows = [[-3, 7], [-2, 5], [-1, 3], [0, 1]];          // 7, 5, 3, 1 px wide: a solid triangle
      if (!seen) {
        const k = 0.75 + 0.25 * Math.sin(t * 4.2);
        g.fillStyle = '#ffc828';
        g.globalAlpha = 0.16 * k; g.fillRect(x - 6, yy - 6, 13, 13); g.fillRect(x - 7, yy - 4, 15, 8); g.fillRect(x - 4, yy - 7, 9, 15);
        g.globalAlpha = 0.24 * k; g.fillRect(x - 5, yy - 4, 11, 8); g.fillRect(x - 3, yy - 5, 7, 11);
        g.globalAlpha = 1;
      }
      rect(x - 1, yy - 3, 3, 3, rim); rect(x - 4, yy - 1, 9, 1, rim);
      rows.forEach(([dx, w], i) => { rect(x + dx - 1, yy + i, w + 2, 1, rim); });
      rect(x, yy + 4, 1, 1, rim);
      rect(x, yy - 2, 1, 2, c);
      rows.forEach(([dx, w], i) => rect(x + dx, yy + i, w, 1, c));
      if (!seen) { rect(x - 2, yy, 2, 1, '#fff6c8'); rect(x, yy - 2, 1, 1, '#fff6c8'); }   // a lit edge, the hottest px
    },
    /** a drawing held up in the middle of the screen, under the dialogue: the paper, two strips of tape, a soft shadow */
    drawing(img, a) {
      const w = img.width + 8, h = img.height + 8, x = Math.round((W - w) / 2), y = 78 + Math.round((1 - a) * 6);
      g.globalAlpha = a;
      g.fillStyle = '#000'; g.globalAlpha = a * 0.45; g.fillRect(x + 3, y + 3, w, h); g.globalAlpha = a;
      rect(x, y, w, h, '#2a2228'); rect(x + 1, y + 1, w - 2, h - 2, '#f6f3ec');
      g.imageSmoothingEnabled = false; g.drawImage(img, x + 4, y + 4);
      for (const tx of [x + 10, x + w - 26]) { rect(tx, y - 3, 16, 7, '#d8ccaa'); rect(tx, y - 3, 16, 1, '#ece2c4'); }
      g.globalAlpha = 1;
    },
    /** a thought that passes over the head, fading in and out */
    thought(s, x, y, a) {
      const hw = measure(s, FONT_UI) / 2 + 4, cx = Math.max(hw, Math.min(W - hw, x));   // kept on the screen near the edges
      g.globalAlpha = Math.max(0, Math.min(1, a)); text(s, Math.round(cx), Math.round(y), C.inner, FONT_UI, 'center'); g.globalAlpha = 1;
    },

    /** the phone: the chat with Nala, what is being typed, the ticks */
    phone(P, t) {
      const ox = Math.round(W - 124 + (1 - P.slide) * 140), x = ox, y = 8, w = 116, h = 198;
      rect(x, y, w, h, '#0a0a0e'); rect(x + 1, y + 1, w - 2, h - 2, '#16161c'); rect(x + 2, y + 2, 1, h - 4, '#24242c');
      const sx = x + 6, sy = y + 12, sw = w - 12, sh = h - 24;
      rect(sx, sy, sw, sh, '#1c2026');
      rect(x + w / 2 - 6, y + 5, 12, 2, '#2a2a32');
      text(P.time ?? '21.47', sx + 3, sy + 3, '#8a90a0', FONT_TINY);
      rect(sx, sy + 10, sw, 15, '#262c36');
      g.fillStyle = '#c08a6a'; rect(sx + 4, sy + 13, 9, 9, '#c08a6a'); rect(sx + 6, sy + 15, 5, 2, '#3a2a2a');
      text(T.chatFrom, sx + 17, sy + 15, C.paper, FONT_UI);
      // the messages, newest at the bottom
      let by = sy + sh - 22;
      const items = [];
      for (const m of P.msgs) {
        if (m.img) items.push({ m, h: 40 });
        else { const L = wrapC(m.text, 64, FONT_UI); items.push({ m, L, h: L.length * 11 + 4 }); }
      }
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i]; by -= it.h + 3; if (by < sy + 27) break;
        const mine = it.m.from === 'me';
        if (it.m.img) {
          rect(sx + 3, by, 66, it.h, '#2e3440');
          rect(sx + 5, by + 2, 62, it.h - 4, '#1e7a4a'); rect(sx + 5, by + 2, 62, 7, '#2a9a5e');
          text(T.chatShot, sx + 8, by + 3, '#eaf8ee', FONT_TINY);
          rect(sx + 10, by + 13, 30, 2, '#cfeedd'); text('Nala', sx + 10, by + 18, '#ffffff'); rect(sx + 10, by + 26, 44, 1, '#8fd0ae'); rect(sx + 10, by + 29, 36, 1, '#8fd0ae');
          continue;
        }
        const bw = Math.max(...it.L.map((l) => measure(l, FONT_UI))) + (mine ? 16 : 8), bx = mine ? sx + sw - bw - 3 : sx + 3;
        rect(bx, by, bw, it.h, mine ? '#2a5a7a' : '#323844');
        it.L.forEach((l, k) => text(l, bx + 4, by + 3 + k * 11, C.paper, FONT_UI));
        if (mine && P.ticks) {
          const col = P.ticks === 2 ? '#5ab8f0' : '#8a90a0';
          for (const dx of [0, 3]) { rect(bx + bw - 10 + dx, by + it.h - 3, 1, 1, col); rect(bx + bw - 9 + dx, by + it.h - 2, 1, 1, col); rect(bx + bw - 8 + dx, by + it.h - 3, 1, 1, col); rect(bx + bw - 7 + dx, by + it.h - 4, 1, 1, col); }
        }
      }
      // the field: what is being typed, the cursor, what the key does
      const fy = sy + sh - 18;
      rect(sx, fy - 2, sw, 20, '#20242c');
      rect(sx + 3, fy + 1, sw - 22, 13, '#2c323c');
      const tx = text(P.draft, sx + 6, fy + 4, C.paper, FONT_UI);
      if (P.cursor && Math.floor(t * 2) % 2 === 0) rect(tx + 1, fy + 3, 1, 9, C.paper);
      rect(sx + sw - 16, fy + 1, 13, 13, P.canSend ? '#2a7aa8' : '#2c323c');
      rect(sx + sw - 12, fy + 7, 6, 1, C.paper); rect(sx + sw - 8, fy + 5, 1, 5, C.paper); rect(sx + sw - 7, fy + 6, 1, 3, C.paper);
      if (P.hint) { const lw = btnW(P.hint, T.act); button(Math.round(x + w / 2 - lw / 2), y + h - 14, P.hint, T.act); }
      tap('advance', 0, 0, W, H);
    },

    /** the content warning (C44) with the skip choice (C46) and where help is (C41) */
    warning(S, t) {
      rect(0, 0, W, H, '#0e0c12');
      let y = 12;
      text(T.warnTitle, 16, y, C.warm, FONT_BOLD); y += 16;
      y = para(T.warn, 16, y, W - 32, C.paper) + 6;
      // the checkbox
      const bx = 16, byy = y;
      rect(bx, byy, 9, 9, C.paperD); rect(bx + 1, byy + 1, 7, 7, C.ink);
      if (S.skip) { rect(bx + 2, byy + 4, 2, 2, C.warm); rect(bx + 4, byy + 5, 1, 1, C.warm); rect(bx + 5, byy + 2, 2, 3, C.warm); }
      text(T.skip, bx + 14, byy + 1, S.focus === 0 ? C.warm : C.paper);
      tap('skip', bx - 2, byy - 2, measure(T.skip, FONT_UI) + 20, 13);
      y = para(T.skipNote, bx + 14, byy + 12, W - 46, C.dim, FONT_TINY) + 8;
      y = para(T.help, 16, y, W - 32, C.paper) + 2;
      for (const l of T.helpLines) { text(l, 24, y, C.warm, FONT_UI); y += 11; }
      text(T.helpDraft, 24, y + 1, C.dim, FONT_TINY);
      const gw = btnW(T.go, T.act), gx = W - gw - 14, gy = H - 22;
      button(gx, gy, T.go, T.act, S.focus === 1);
      tap('go', gx, gy, gw, 15);
    },
    /** the name: typed on the keyboard (a hidden field brings up a phone's keyboard) */
    nameScreen(name, t, touch) {
      rect(0, 0, W, H, '#0e0c12');
      text(T.nameQ, W / 2, 70, C.paper, FONT_BOLD, 'center');
      const fw = 140, fx = W / 2 - fw / 2;
      frame(fx, 90, fw, 18, C.ink2, C.warm);
      const tx = text(name, W / 2 - measure(name, FONT_UI) / 2, 96, C.paper);
      if (Math.floor(t * 2) % 2 === 0) rect(name ? tx + 1 : W / 2, 95, 1, 9, C.warm);
      text(T.nameNote, W / 2, 116, C.dim, FONT_TINY, 'center');
      tap('name', fx, 90, fw, 18);
      if (name.trim()) { const cap = touch ? 'OK' : 'Enter', gw = btnW(T.go, cap), gx = Math.round(W / 2 - gw / 2); button(gx, 136, T.go, cap); tap('go', gx, 136, gw, 15); }
    },
    /** the look: the figure in its idle (a breath, a blink), the body, the hair's colour, the skin; Enter goes on */
    lookScreen(L, focus, cell, hair, skins, wait, touch) {
      rect(0, 0, W, H, '#0e0c12');
      text(T.lookQ, W / 2, 14, C.paper, FONT_BOLD, 'center');
      // the figure at 2x on a lit ground
      frame(22, 36, 132, 136, C.ink2, C.line);
      rect(23, 150, 130, 21, '#1a1620');
      if (cell) { g.imageSmoothingEnabled = false; g.drawImage(cell, 0, 0, 80, 56, 8, 170 - 112 + 2 * 4, 160, 112); }
      const X = 176, rowY = [44, 84, 120];
      const label = (s, i, y) => text(s, X, y, focus === i ? C.warm : C.dim);
      // the body
      label(T.lookBody, 0, rowY[0]);
      [['female', T.lookFemale], ['male', T.lookMale]].forEach(([k, s], j) => {
        const w = 86, x = X + j * (w + 4), y = rowY[0] + 12, on = L.sex === k;
        frame(x, y, w, 15, on ? '#3a2e1c' : C.ink2, on ? C.warm : C.line);
        text(s, x + w / 2, y + 4, on ? C.warm : C.paper, false, 'center'); tap(`look:sex:${k}`, x, y, w, 15);
      });
      // the hair: its ramp, as in the wardrobe
      label(T.lookHair, 1, rowY[1]);
      hair.forEach((R, i) => {
        const x = X + i * 29, y = rowY[1] + 12, on = L.color === i;
        frame(x, y, 26, 14, on ? C.warm : C.line, on ? C.warm : C.line); rect(x + 1, y + 1, 24, 12, C.ink);
        for (let k = 0; k < 4; k++) rect(x + 2 + k * 6, y + 3, 5, 8, '#' + R[k + 1].toString(16).padStart(6, '0'));
        tap(`look:color:${i}`, x, y, 26, 14);
      });
      // the skin: the light step over the shade step
      label(T.lookSkin, 2, rowY[2]);
      skins.forEach((s, i) => {
        const x = X + i * 29, y = rowY[2] + 12, on = L.skin === i;
        frame(x, y, 26, 14, on ? C.warm : C.line, on ? C.warm : C.line); rect(x + 1, y + 1, 24, 12, C.ink);
        rect(x + 3, y + 3, 20, 5, '#' + s.light.toString(16).padStart(6, '0')); rect(x + 3, y + 8, 20, 3, '#' + s.shade.toString(16).padStart(6, '0'));
        tap(`look:skin:${i}`, x, y, 26, 14);
      });
      if (!touch) text(T.lookNote, X, 158, C.dim);
      if (wait) text(T.lookWait, W - 16, H - 18, C.warm, false, 'right');
      else { const cap = touch ? 'OK' : 'Enter', gw = btnW(T.go, cap), gx = W - gw - 16, gy = H - 24; button(gx, gy, T.go, cap, focus === 3); tap('go', gx, gy, gw, 15); }
    },
    card(a, top, main, sub) {
      g.globalAlpha = Math.max(0, Math.min(1, a));
      if (top) text(top, W / 2, H / 2 - 20, C.dim, FONT_UI, 'center');
      text(main, W / 2, H / 2 - 6, C.paper, FONT_BOLD, 'center');
      if (sub) text(sub, W / 2, H / 2 + 12, C.dim, FONT_UI, 'center');
      g.globalAlpha = 1;
    },
    line(s, a, y = H / 2 - 4, color = C.inner) { g.globalAlpha = Math.max(0, Math.min(1, a)); text(s, W / 2, y, color, FONT_UI, 'center'); g.globalAlpha = 1; },
    /** the end: the next chapter, and help again (C41) */
    end(a) {
      g.globalAlpha = Math.max(0, Math.min(1, a));
      text(T.endTitle, W / 2, 50, C.paper, FONT_BOLD, 'center');
      text(T.endNext, W / 2, 68, C.dim, FONT_UI, 'center');
      let y = para(T.help, 40, 100, W - 80, C.paper);
      for (const l of T.helpLines) { text(l, 48, y + 2, C.warm); y += 11; }
      text(T.helpDraft, 48, y + 3, C.dim, FONT_TINY);
      const gw = btnW(T.endAgain, T.act), gx = Math.round(W / 2 - gw / 2);
      button(gx, H - 30, T.endAgain, T.act);
      tap('again', gx, H - 30, gw, 15);
      g.globalAlpha = 1;
    },
    /** Esc: resume, the skip choice, the name, help, start again (and, in the dark scene, leave it) */
    menu(S, inCutscene) {
      g.globalAlpha = 0.86; rect(0, 0, W, H, '#08060a'); g.globalAlpha = 1;
      const items = [...T.menu]; if (inCutscene) items.splice(1, 0, T.menuSkipScene);
      const w = 200, x = W / 2 - w / 2; let y = 46;
      text('Menu', W / 2, 26, C.warm, FONT_BOLD, 'center');
      items.forEach((it, i) => {
        const on = S.sel === i; frame(x, y, w, 15, on ? '#2e2418' : C.ink2, on ? C.warm : C.line);
        let label = it; if (it === T.menu[1]) label += `: ${S.skip ? T.on : T.off}`;
        text(label, x + 8, y + 4, on ? C.warm : C.paper);
        tap(`menu:${i}`, x, y, w, 15); y += 18;
      });
      if (S.showHelp) { frame(16, H - 52, W - 32, 46, C.ink2); let yy = H - 46; for (const l of T.helpLines) { text(l, 24, yy, C.warm); yy += 11; } text(T.helpDraft, 24, yy + 2, C.dim, FONT_TINY); }
      return items;
    },
    /** touch: walk left and right, and the one action key */
    touchPad(show) {
      if (!show) return;
      g.globalAlpha = 0.55;
      frame(6, H - 30, 26, 24, C.ink2); frame(36, H - 30, 26, 24, C.ink2); frame(W - 34, H - 30, 28, 24, C.ink2);
      text('<', 17, H - 22, C.paper); text('>', 47, H - 22, C.paper); text('E', W - 22, H - 22, C.warm);
      g.globalAlpha = 1;
    },
    named,
  };
}

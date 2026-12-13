// Everything drawn over the picture at the art resolution, ungraded so it stays readable: the dialogue box, the
// "look" prompt, passing thoughts, the phone, the screens before the game, the menu and the touch buttons. Whole px,
// the wardrobe's pixel fonts. Returns tap targets in art px for the pointer.

import { FONT_UI, FONT_TINY, FONT_BOLD, wrap, measure } from '../../wardrobe/engine/ui/font.js';
import { T, named } from './script.js';

export const C = { ink: '#120e14', ink2: '#1e1820', paper: '#efe6d2', paperD: '#c9bca0', dim: '#8a8090', inner: '#b8b2cc', warm: '#f2b648', grey: '#5a5460', line: '#3a3240' };

export function createHud(W, H) {
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const g = canvas.getContext('2d');
  const wraps = new Map();
  const wrapC = (s, w, f) => { const k = `${w}|${f.name}|${s}`; let v = wraps.get(k); if (!v) { v = wrap(s, w, f); wraps.set(k, v); } return v; };

  function text(s, x, y, color, font = FONT_UI, align = 'left') {
    g.fillStyle = color;
    let cx = Math.round(align === 'center' ? x - measure(s, font) / 2 : align === 'right' ? x - measure(s, font) : x);
    for (let i = 0; i < s.length; i++) {
      const code = s.charCodeAt(i);
      if (code === 32) { cx += font.space; continue; }
      const gl = font.glyphs.get(code) ?? font.missing;
      if (gl.bits) for (let r = 0; r < gl.h; r++) for (let c = 0; c < gl.w; c++) if (gl.bits[r * gl.w + c]) g.fillRect(cx + c, Math.round(y) + r + (gl.yo ?? 0), 1, 1);
      cx += gl.adv + (i + 1 < s.length ? (font.kern.get((code << 16) | s.charCodeAt(i + 1)) ?? 0) : 0);
    }
    return cx;
  }
  /** wrapped text, the first `n` characters only (a typewriter), returns the y after it */
  function para(s, x, y, w, color, font = FONT_UI, n = Infinity, lh = font.lineHeight) {
    let used = 0;
    for (const line of wrapC(s, w, font)) {
      if (used >= n) break;
      text(line.slice(0, Math.max(0, n - used)), x, y, color, font);
      used += line.length + 1; y += lh;
    }
    return y;
  }
  const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  function frame(x, y, w, h, fill = C.ink, edge = C.line) { rect(x, y, w, h, edge); rect(x + 1, y + 1, w - 2, h - 2, fill); rect(x + 1, y + 1, w - 2, 1, '#2a2430'); }
  function key(x, y, label) { const w = measure(label, FONT_TINY) + 5; rect(x, y, w, 9, C.paperD); rect(x, y + 8, w, 1, '#7a6e60'); text(label, x + 3, y + 2, C.ink, FONT_TINY); return w; }

  let taps = [];
  const tap = (id, x, y, w, h) => taps.push({ id, x, y, w, h });

  return {
    canvas,
    get taps() { return taps; },
    begin() { g.clearRect(0, 0, W, H); taps = []; },
    fade(a, col = '#000000') { if (a <= 0) return; g.globalAlpha = Math.min(1, a); rect(0, 0, W, H, col); g.globalAlpha = 1; },
    text, para, rect,

    /** the dialogue box: a speaker's name over the line, or the protagonist's own thought in a dimmer voice */
    dialog(line, n, done, t, box = { x: 6, w: W - 12 }) {
      const h = 42, y = H - h - 4;
      g.globalAlpha = 0.92; frame(box.x, y, box.w, h, C.ink); g.globalAlpha = 1;
      let ty = y + 7;
      const inner = !line.who;
      if (!inner) { text(line.who.toUpperCase(), box.x + 8, y - 4, C.warm, FONT_BOLD); }
      para(inner ? line.inner : line.text, box.x + 8, ty, box.w - 18, inner ? C.inner : C.paper, FONT_UI, n);
      if (done && Math.floor(t * 2.5) % 2 === 0) { rect(box.x + box.w - 10, y + h - 8, 5, 1, C.warm); rect(box.x + box.w - 9, y + h - 7, 3, 1, C.warm); rect(box.x + box.w - 8, y + h - 6, 1, 1, C.warm); }
      tap('advance', 0, 0, W, H);
    },
    /** above a thing that can be looked at: the key and a word */
    prompt(x, y, label, touch) {
      const s = label, w = measure(s, FONT_TINY) + (touch ? 6 : 18), x0 = Math.round(Math.max(2, Math.min(W - w - 2, x - w / 2)));
      g.globalAlpha = 0.9; frame(x0, y, w, 13, C.ink2); g.globalAlpha = 1;
      let cx = x0 + 3; if (!touch) cx += key(x0 + 2, y + 2, T.act) + 2;
      text(s, cx, y + 4, C.paper, FONT_TINY);
    },
    /** a small mark over a thing still to be done */
    mark(x, y, t) { const b = Math.floor(t * 3) % 2; rect(x - 1, y + b, 3, 1, C.warm); rect(x, y + 1 + b, 1, 1, C.warm); },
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
      text('21.47', sx + 3, sy + 3, '#8a90a0', FONT_TINY);
      rect(sx, sy + 10, sw, 15, '#262c36');
      g.fillStyle = '#c08a6a'; rect(sx + 4, sy + 13, 9, 9, '#c08a6a'); rect(sx + 6, sy + 15, 5, 2, '#3a2a2a');
      text(T.chatFrom, sx + 17, sy + 15, C.paper, FONT_UI);
      // the messages, newest at the bottom
      let by = sy + sh - 22;
      const items = [];
      for (const m of P.msgs) {
        if (m.img) items.push({ m, h: 40 });
        else { const L = wrapC(m.text, 64, FONT_UI); items.push({ m, L, h: L.length * 9 + 6 }); }
      }
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i]; by -= it.h + 3; if (by < sy + 27) break;
        const mine = it.m.from === 'me';
        if (it.m.img) {
          rect(sx + 3, by, 66, it.h, '#2e3440');
          rect(sx + 5, by + 2, 62, it.h - 4, '#1e7a4a'); rect(sx + 5, by + 2, 62, 7, '#2a9a5e');
          text(T.chatShot, sx + 8, by + 3, '#eaf8ee', FONT_TINY);
          rect(sx + 10, by + 13, 30, 2, '#cfeedd'); text('NALA', sx + 10, by + 18, '#ffffff', FONT_TINY); rect(sx + 10, by + 26, 44, 1, '#8fd0ae'); rect(sx + 10, by + 29, 36, 1, '#8fd0ae');
          continue;
        }
        const bw = Math.max(...it.L.map((l) => measure(l, FONT_UI))) + 8, bx = mine ? sx + sw - bw - 3 : sx + 3;
        rect(bx, by, bw, it.h, mine ? '#2a5a7a' : '#323844');
        it.L.forEach((l, k) => text(l, bx + 4, by + 3 + k * 9, C.paper, FONT_UI));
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
      if (P.hint) { const lw = measure(P.hint, FONT_TINY) + 18; frame(x + w / 2 - lw / 2, y + h + 1 - 13, lw, 12, C.ink2); key(x + w / 2 - lw / 2 + 2, y + h - 11, T.act); text(P.hint, x + w / 2 - lw / 2 + 14, y + h - 9, C.paper, FONT_TINY); }
      tap('advance', 0, 0, W, H);
    },

    /** the content warning (C44) with the skip choice (C46) and where help is (C41) */
    warning(S, t) {
      rect(0, 0, W, H, '#0e0c12');
      let y = 12;
      text(T.warnTitle.toUpperCase(), 16, y, C.warm, FONT_BOLD); y += 16;
      y = para(T.warn, 16, y, W - 32, C.paper) + 6;
      // the checkbox
      const bx = 16, byy = y;
      rect(bx, byy, 9, 9, C.paperD); rect(bx + 1, byy + 1, 7, 7, C.ink);
      if (S.skip) { rect(bx + 2, byy + 4, 2, 2, C.warm); rect(bx + 4, byy + 5, 1, 1, C.warm); rect(bx + 5, byy + 2, 2, 3, C.warm); }
      text(T.skip, bx + 14, byy + 1, S.focus === 0 ? C.warm : C.paper);
      tap('skip', bx - 2, byy - 2, measure(T.skip, FONT_UI) + 20, 13);
      y = para(T.skipNote, bx + 14, byy + 12, W - 46, C.dim, FONT_TINY) + 8;
      y = para(T.help, 16, y, W - 32, C.paper) + 2;
      for (const l of T.helpLines) { text(l, 24, y, C.warm, FONT_UI); y += 10; }
      text(T.helpDraft, 24, y + 1, C.dim, FONT_TINY);
      const gw = measure(T.go, FONT_UI) + 22, gx = W - gw - 14, gy = H - 22;
      frame(gx, gy, gw, 15, S.focus === 1 ? '#3a2e1c' : C.ink2, S.focus === 1 ? C.warm : C.line);
      key(gx + 3, gy + 3, T.act); text(T.go, gx + 16, gy + 4, C.paper);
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
      if (name.trim()) { const gw = measure(T.go, FONT_UI) + 22, gx = W / 2 - gw / 2; frame(gx, 136, gw, 15, C.ink2, C.line); key(gx + 3, 139, touch ? 'OK' : 'ENTER'.slice(0, 1)); text(T.go, gx + 16, 140, C.paper); tap('go', gx, 136, gw, 15); }
    },
    card(a, top, main, sub) {
      g.globalAlpha = Math.max(0, Math.min(1, a));
      if (top) text(top.toUpperCase(), W / 2, H / 2 - 18, C.dim, FONT_TINY, 'center');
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
      for (const l of T.helpLines) { text(l, 48, y + 2, C.warm); y += 10; }
      text(T.helpDraft, 48, y + 3, C.dim, FONT_TINY);
      const gw = measure(T.endAgain, FONT_UI) + 22, gx = W / 2 - gw / 2;
      frame(gx, H - 30, gw, 15, C.ink2); key(gx + 3, H - 27, T.act); text(T.endAgain, gx + 16, H - 26, C.paper);
      tap('again', gx, H - 30, gw, 15);
      g.globalAlpha = 1;
    },
    /** Esc: resume, the skip choice, the name, help, start again (and, in the dark scene, leave it) */
    menu(S, inCutscene) {
      g.globalAlpha = 0.86; rect(0, 0, W, H, '#08060a'); g.globalAlpha = 1;
      const items = [...T.menu]; if (inCutscene) items.splice(1, 0, T.menuSkipScene);
      const w = 200, x = W / 2 - w / 2; let y = 46;
      text('MENU', W / 2, 26, C.warm, FONT_BOLD, 'center');
      items.forEach((it, i) => {
        const on = S.sel === i; frame(x, y, w, 15, on ? '#2e2418' : C.ink2, on ? C.warm : C.line);
        let label = it; if (it === T.menu[1]) label += `: ${S.skip ? T.on : T.off}`;
        text(label, x + 8, y + 4, on ? C.warm : C.paper);
        tap(`menu:${i}`, x, y, w, 15); y += 18;
      });
      if (S.showHelp) { frame(16, H - 52, W - 32, 46, C.ink2); let yy = H - 46; for (const l of T.helpLines) { text(l, 24, yy, C.warm); yy += 10; } text(T.helpDraft, 24, yy + 2, C.dim, FONT_TINY); }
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

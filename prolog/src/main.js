// The prologue, playable: the content warning, the name, the title, then four rooms (the minimarket's last evening,
// the walk home, the house, the bedroom), the chat with Nala, and the night told from the dark (C42 to C46). The rooms
// are painted in rooms.js and lit by the playground's renderer, reused as it is; the protagonist is the user's own
// atlas (the wardrobe's look when it was baked), drawn as it is. The HUD (words, phone, menus) is drawn on top,
// ungraded. A fixed 1/60 s tick; the story runs as generators that yield what they wait for.

import { createContext, texFromCanvas, texture } from '../../playground/src/core/gl.js';
import { cssToRgb } from '../../playground/src/core/pixel.js';
import { Character, CHARACTERS, loadImage } from '../../playground/src/world/character.js';
import { createRenderer } from '../../playground/src/fx/renderer.js';
import { createRenderer2D } from '../../playground/src/fx/renderer2d.js';
import { lookOf, valuesOf } from '../../playground/src/fx/settings.js';
import { Particles } from '../../playground/src/world/particles.js';
import { buildRooms, placeholderCell, ceilingView, ceilingBlocks, povView, CART, DROP_MAX, PT, KAMAR, VIEW_W, VIEW_H, FOOT, FLAG } from './rooms.js';
import { createKnot } from './knot.js';
import { createPayout } from './ulur.js';
import { drawTouch, onAct, onAct2, onMenu, HOME, TRAVEL } from './touchui.js';
import { createHud } from './hud.js';
import { createSound } from './sound.js';
import { T, named } from './script.js';
import { kampung, KP } from './kampung.js';
import { createBab2 } from './bab2.js';

const SPRITES = new URL('../../wardrobe/sprites/', import.meta.url);
const NPC = new URL('../../assets/characters/npc/', import.meta.url);   // the user's own atlases of Bang Feri and Ibu, when drawn
const QS = new URLSearchParams(location.search);
const STEP = 1 / 60;
const BEDS = ['neon', 'street', 'house', 'fan', 'meadow', 'kampung'];
const BAB2 = document.body.dataset.start === 'bab2';     // the Bab 2 test page (bab2/): the village is built only there
const TAU = Math.PI * 2;
const SCORE = ['theme', 'theme', 'theme', 'room', 'theme', 'theme'];          // music.js: piano alone until the bedroom, where the violin joins

async function main() {
  const canvas = document.getElementById('view'), over = document.getElementById('hud'), field = document.getElementById('name');
  let gl = null, floatRT = false;
  if (QS.get('gl') !== '0') try { ({ gl, floatRT } = createContext(canvas)); } catch (e) { console.warn('WebGL2 unavailable, using the 2D fallback:', e.message); }
  const tex2 = gl ? (c) => texFromCanvas(gl, c) : (c) => c;
  const texImg = (img) => (gl ? texture(gl, img.width, img.height, { data: img }) : img);
  const meta = await (await fetch(new URL('anims.json', SPRITES))).json();

  // ---- the protagonist: the user's own atlas as it was drawn (Najwa for a woman, Daffa for a man), no recolouring.
  // Each has its minimarket uniform in assets/characters/uniform, worn until it is folded into the box at home ------
  const USED = ['idle', 'walk', 'sit'];
  const hero = new Character(meta);
  const BODY = { female: 'najwa', male: 'daffa' }, bodies = {};
  // a man wears the face the wardrobe gives him (hers under his own hair, no nose, the user's choice there): his atlas
  // as the wardrobe bakes it, in his own clothes, like his uniform; his drawn atlas only if that file is missing
  const WARD = { male: '../../assets/characters/wardrobe/daffa.png' };
  for (const [sex, k] of Object.entries(BODY)) {
    const im = (WARD[sex] && await loadImage(new URL(WARD[sex], import.meta.url).href).catch(() => null)) || await loadImage(new URL(CHARACTERS[k].file, SPRITES).href);
    const um = await loadImage(new URL(`../../assets/characters/uniform/${k}-uniform.png`, import.meta.url).href).catch(() => null);
    bodies[sex] = { key: k, im, um, tex: texImg(im), utex: um ? texImg(um) : null };
  }
  let sexNow = (() => { try { return localStorage.getItem('zabuza.sex') === 'male' ? 'male' : 'female'; } catch { return 'female'; } })();
  let CASUAL = 'najwa', uni = null;
  /** the body chosen: its own atlas for the house and the bedroom, its uniform for the minimarket and the walk */
  function body(sex) {
    const B = bodies[sex]; sexNow = sex;
    hero.add(B.key, B.im, B.tex); CASUAL = B.key; uni = B.um;
    if (B.um) hero.add('uniform', B.um, B.utex);
  }
  body(sexNow);
  const wear = (k) => { if (k === 'uniform' && !uni) return; hero.key = k; };
  wear('uniform');
  if (!hero.hasAnims(USED)) console.warn('the atlas lacks a row the prologue plays:', USED);

  // ---- the others: the user's atlas if it is there, else a flat placeholder marked "?" ------------------------------
  /** Bab 2 is fought bare-handed (the book): the user's atlas rows that hold the sword (light, heavy, guard) are shown
   * without it, in memory only (the files are not touched): every px of the sword's own colours taken out, and the
   * specks left of its hilt (a lone px or two, apart from the body) with them. The thrust reads as a push, the guard as
   * the arms raised. Colours from the wardrobe's own split (wardrobe/main.js SWORD) */
  const SWORD = new Set([0x3c3530, 0x715b40, 0x555f61, 0xc9ad6b, 0xd3b880, 0x957449, 0xc1c7b9, 0xf0e4bb, 0xbda67b]);
  function unsword(img) {
    const { cell: [cw, ch], anims: A } = meta, c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
    const FILLS = {};
    for (const name of ['light', 'heavy', 'guard']) {
      const filled = FILLS[name] = new Int32Array(Math.ceil(img.width / cw));
      const y0 = A[name].row * ch, d = g.getImageData(0, y0, img.width, ch), P = d.data, W = img.width;
      const gone = new Uint8Array(W * ch);
      for (let i = 0; i < P.length; i += 4) if (P[i + 3] && SWORD.has((P[i] << 16) | (P[i + 1] << 8) | P[i + 2])) { P[i + 3] = 0; gone[i >> 2] = 1; }
      const op = (x, y) => x >= 0 && y >= 0 && x < W && y < ch && P[(y * W + x) * 4 + 3] > 0;
      // where the blade lay across the body it leaves a hole through the shirt or the arm: a px it left that has the
      // figure on both sides of it (left and right, or above and below, within 3 px, in the same cell) is filled
      // from the figure's own px around it, the colour most of them share, in passes from the edge inward
      const inCell = (x, x2) => Math.floor(x / cw) === Math.floor(x2 / cw);
      const shut = (x, y) => {
        let l = 0, r = 0, u = 0, d = 0;
        for (let k = 1; k <= 3; k++) { if (inCell(x, x - k) && op(x - k, y)) l = 1; if (inCell(x, x + k) && op(x + k, y)) r = 1; if (op(x, y - k)) u = 1; if (op(x, y + k)) d = 1; }
        return (l && r) || (u && d);
      };
      const hole = []; for (let y = 0; y < ch; y++) for (let x = 0; x < W; x++) if (gone[y * W + x] && shut(x, y)) hole.push([x, y]);
      for (let pass = 0; pass < 6 && hole.length; pass++) {
        const fill = [];
        for (let h = hole.length - 1; h >= 0; h--) {
          const [x, y] = hole[h], seen = new Map(); let n = 0, best = -1, bc = 0;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            if ((!dx && !dy) || !inCell(x, x + dx) || !op(x + dx, y + dy)) continue;
            const j = ((y + dy) * W + x + dx) * 4, c = (P[j] << 16) | (P[j + 1] << 8) | P[j + 2], v = (seen.get(c) ?? 0) + (dx && dy ? 1 : 2);
            seen.set(c, v); n++; if (v > bc) { bc = v; best = c; }
          }
          if (n >= 3) { fill.push([x, y, best]); hole.splice(h, 1); }
        }
        for (const [x, y, c] of fill) { const j = (y * W + x) * 4; P[j] = c >> 16; P[j + 1] = (c >> 8) & 255; P[j + 2] = c & 255; P[j + 3] = 255; filled[Math.floor(x / cw)]++; }
      }
      // a hole still open that the body closes on every side (no way out to the cell's edge through clear px) is a
      // hole for certain, however wide the blade was: fill it the same way, from its rim inward
      for (let cx = 0; cx + cw <= W; cx += cw) {
        const out = new Uint8Array(cw * ch), st = [];
        for (let x = 0; x < cw; x++) for (const y of [0, ch - 1]) st.push([x, y]);
        for (let y = 0; y < ch; y++) for (const x of [0, cw - 1]) st.push([x, y]);
        while (st.length) {
          const [u, v] = st.pop(); if (u < 0 || v < 0 || u >= cw || v >= ch || out[v * cw + u] || op(cx + u, v)) continue;
          out[v * cw + u] = 1; st.push([u + 1, v], [u - 1, v], [u, v + 1], [u, v - 1]);
        }
        let open = []; for (let v = 0; v < ch; v++) for (let u = 0; u < cw; u++) if (!out[v * cw + u] && !op(cx + u, v) && gone[v * W + cx + u]) open.push([cx + u, v]);
        for (let pass = 0; pass < 12 && open.length; pass++) {
          const fill = [];
          open = open.filter(([x, y]) => {
            const seen = new Map(); let n = 0, best = -1, bc = 0;
            for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
              if ((!dx && !dy) || !inCell(x, x + dx) || !op(x + dx, y + dy)) continue;
              const j = ((y + dy) * W + x + dx) * 4, c = (P[j] << 16) | (P[j + 1] << 8) | P[j + 2], v = (seen.get(c) ?? 0) + (dx && dy ? 1 : 2);
              seen.set(c, v); n++; if (v > bc) { bc = v; best = c; }
            }
            if (n >= 2) { fill.push([x, y, best]); return false; } return true;
          });
          for (const [x, y, c] of fill) { const j = (y * W + x) * 4; P[j] = c >> 16; P[j + 1] = (c >> 8) & 255; P[j + 2] = c & 255; P[j + 3] = 255; filled[Math.floor(x / cw)]++; }
        }
      }
      // the grip's wrapping is in colours the body also has, so it stays on the fist as little stripes: peel, twice,
      // the px on the figure's edge that lay against the sword and are not skin (skin: red well above green and blue)
      const near = (x, y) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < ch && inCell(x, xx) && gone[yy * W + xx]) return true; } return false; };
      const skin = (j) => P[j] > 150 && P[j + 1] < P[j] * 0.84 && P[j + 2] < P[j + 1];
      for (let pass = 0; pass < 2; pass++) {
        const peel = [];
        for (let y = 0; y < ch; y++) for (let x = 0; x < W; x++) {
          const j = (y * W + x) * 4; if (!P[j + 3] || gone[y * W + x] || skin(j) || !near(x, y)) continue;
          const edge = !(inCell(x, x - 1) && op(x - 1, y)) || !(inCell(x, x + 1) && op(x + 1, y)) || !op(x, y - 1) || !op(x, y + 1);
          if (edge) peel.push(j);
        }
        for (const j of peel) { P[j + 3] = 0; gone[j >> 2] = 1; }
      }
      // the fingers that were wrapped round the grip now have gaps between them: a gap of 1 px with skin above and
      // below is closed with the skin under it, so the fist reads whole
      for (let y = 1; y < ch - 1; y++) for (let x = 0; x < W; x++) {
        if (!gone[y * W + x] || op(x, y) || !op(x, y - 1) || !op(x, y + 1)) continue;
        const a = ((y - 1) * W + x) * 4, b = ((y + 1) * W + x) * 4, j = (y * W + x) * 4;
        if (!skin(a) || !skin(b)) continue;
        P[j] = P[b]; P[j + 1] = P[b + 1]; P[j + 2] = P[b + 2]; P[j + 3] = 255;
      }
      // inside the fist, what is left of the grip (not skin, ringed by skin on three sides or more) takes the skin's
      // colour that most of its neighbours have
      for (let pass = 0; pass < 2; pass++) {
        const tint = [];
        for (let y = 1; y < ch - 1; y++) for (let x = 1; x < W - 1; x++) {
          const j = (y * W + x) * 4; if (!P[j + 3] || skin(j) || !near(x, y)) continue;
          const nb = [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([dx, dy]) => ((y + dy) * W + x + dx) * 4).filter((q) => P[q + 3] && skin(q));
          if (nb.length >= 3) { const c = new Map(); for (const q of nb) { const k = (P[q] << 16) | (P[q + 1] << 8) | P[q + 2]; c.set(k, (c.get(k) ?? 0) + 1); } tint.push([j, [...c].sort((u, v) => v[1] - u[1])[0][0]]); }
        }
        for (const [j, k] of tint) { P[j] = k >> 16; P[j + 1] = (k >> 8) & 255; P[j + 2] = k & 255; }
      }
      // and a fist still hollow where the grip ran through it: a non-skin px with skin on both sides of it (left and
      // right, or above and below, within 2 px) where the sword lay is skin too
      for (let pass = 0; pass < 2; pass++) {
        const tint = [];
        for (let y = 2; y < ch - 2; y++) for (let x = 2; x < W - 2; x++) {
          const j = (y * W + x) * 4; if (!P[j + 3] || skin(j) || !near(x, y)) continue;
          const sk = (dx, dy) => { for (let k = 1; k <= 2; k++) { const xx = x + dx * k, yy = y + dy * k, q = (yy * W + xx) * 4; if (inCell(x, xx) && P[q + 3] && skin(q)) return q; } return -1; };
          const l = sk(-1, 0), r = sk(1, 0), u = sk(0, -1), d = sk(0, 1);
          const q = l >= 0 && r >= 0 ? l : u >= 0 && d >= 0 ? u : -1;
          if (q >= 0) tint.push([j, q]);
        }
        for (const [j, q] of tint) { P[j] = P[q]; P[j + 1] = P[q + 1]; P[j + 2] = P[q + 2]; }
      }
      for (let y = 0; y < ch; y++) for (let x = 0; x < W; x++) {                                   // a lone px by the sword's place
        if (!op(x, y) || !near(x, y)) continue;
        let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && inCell(x, x + dx) && op(x + dx, y + dy)) n++;
        if (n <= 1) P[(y * W + x) * 4 + 3] = 0;
      }
      // bits left floating apart from the body where the sword was (a tip, a speck of the guard) go: in each cell,
      // any 8-connected piece under 12 px that touches where the sword lay, other than the body itself
      for (let cx = 0; cx + cw <= W; cx += cw) {
        const lab = new Int32Array(cw * ch).fill(-1), parts = [];
        for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
          if (lab[y * cw + x] >= 0 || !op(cx + x, y)) continue;
          const id = parts.length, st = [[x, y]], px_ = []; lab[y * cw + x] = id; let touch = false;
          while (st.length) {
            const [u, v] = st.pop(); px_.push([u, v]); if (near(cx + u, v)) touch = true;
            for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
              const uu = u + dx, vv = v + dy; if (uu < 0 || vv < 0 || uu >= cw || vv >= ch || lab[vv * cw + uu] >= 0 || !op(cx + uu, vv)) continue;
              lab[vv * cw + uu] = id; st.push([uu, vv]);
            }
          }
          parts.push({ px: px_, touch });
        }
        const big = Math.max(0, ...parts.map((q) => q.px.length));
        for (const q of parts) if (q.touch && q.px.length < 12 && q.px.length < big) for (const [u, v] of q.px) P[(v * W + cx + u) * 4 + 3] = 0;
      }
      for (let y = 0; y < ch; y++) for (let x = 0; x < W; x++) {                                   // and what is left alone
        if (!op(x, y)) continue;
        let n = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if ((dx || dy) && inCell(x, x + dx) && op(x + dx, y + dy)) n++;
        if (n <= 2) P[(y * W + x) * 4 + 3] = 0;
      }
      for (let y = 0; y < ch; y++) for (let x = 0; x < W; x++) {
        if (!op(x, y)) continue;
        let n = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if ((dx || dy) && op(x + dx, y + dy)) n++;
        if (n <= 2) P[(y * W + x) * 4 + 3] = 0;
      }
      g.putImageData(d, 0, y0);
    }
    // the thrust's last two frames draw the blade back across the body, where nothing of the body behind it is drawn:
    // the push comes back through the user's own frames instead, the arm drawn in (frame 4) and the stance (frame 1)
    // and a frame where the blade covered so much of the body that over 15 px had to be filled (the first two of the
    // thrust in some atlases: the sword held flat across the chest) is shown as the nearest frame of the same row that
    // needed little (15 px or fewer), the next one first. Only the user's own frames are shown, moved in time, none drawn
    for (const name of ['light', 'guard']) {
      const y0 = A[name].row * ch, n = A[name].frames, k = FILLS[name], src = [...Array(n).keys()];
      if (name === 'light') { src[6] = 3; src[7] = 0; }
      const ok = (f) => k[f] <= 15;
      for (let f = 0; f < n; f++) if (!ok(src[f])) for (let d = 1; d < n; d++) { const g1 = src[f] + d, g2 = src[f] - d; if (g1 < n && ok(g1) && g1 < 6) { src[f] = g1; break; } if (g2 >= 0 && ok(g2)) { src[f] = g2; break; } }
      const snap = document.createElement('canvas'); snap.width = cw * n; snap.height = ch;
      snap.getContext('2d').drawImage(c, 0, y0, cw * n, ch, 0, 0, cw * n, ch);
      for (let f = 0; f < n; f++) if (src[f] !== f) { g.clearRect(f * cw, y0, cw, ch); g.drawImage(snap, src[f] * cw, 0, cw, ch, f * cw, y0, cw, ch); }
    }
    return c;
  }
  if (BAB2) { for (const B of Object.values(bodies)) { B.im = unsword(B.im); B.tex = texImg(B.im); } body(sexNow); }
  let drawn = []; try { drawn = await (await fetch(new URL('list.json', NPC))).json(); } catch { /* none yet */ }
  async function npcArt(id) {
    if (drawn.includes(id)) try {
      const im = await loadImage(new URL(`${id}.png`, NPC).href), c = new Character(meta);
      const art = id === 'pelari' || id === 'sumi' ? unsword(im) : im;   // the runner pushes, Nek Sumi swats: bare hands
      c.add(id, art, texImg(art)); c.key = id; c.phase = 97 + id.length * 13;
      // an atlas drawn with no talk row (Ibu asleep has her idle only): she keeps her idle while she speaks, never a blank cell
      { const { cell: [cw, ch], anims: A } = meta, cv = document.createElement('canvas'); cv.width = cw * A.talk.frames; cv.height = ch;
        const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, A.talk.row * ch, cw * A.talk.frames, ch, 0, 0, cw * A.talk.frames, ch);
        const d = g.getImageData(0, 0, cv.width, ch).data; let any = false; for (let i = 3; i < d.length && !any; i += 4) any = d[i] > 0;
        c.talks = any; }
      // the foot line is the atlas layout's, not the lowest px: Ibu's cells end at her seat, hidden by the table
      c.sprite.footRow = Math.max(c.sprite.footRow, hero.sprites.get(hero.key).footRow);
      return { char: c };
    } catch (e) { console.warn(`npc/${id}.png could not be read, using the placeholder:`, e.message); }
    return { tex: tex2(placeholderCell(id)) };
  }
  const npcs = { feri: await npcArt('feri'), ibu: await npcArt('ibu'), simpul: await npcArt('simpul'), penjual: await npcArt('penjual') };
  // Bab 2's village: Nek Sumi, Upik, the two children, Pak Pos and his runner, the neighbours (only on its test page)
  if (BAB2) for (const id of ['sumi', 'upik', 'anak1', 'anak2', 'pakpos', 'pelari', 'jemur', 'ronda', 'warga', 'sepeda']) npcs[id] = await npcArt(id);
  // Ibu awake, for her face only (her atlas in the room is asleep): the same wardrobe bake, before the sleeping pose
  const ibuAwake = await loadImage(new URL('ibu-awake.png', NPC).href).catch(() => null);

  // ---- faces for the dialogue box: the head and shoulders cut out of each speaker's own atlas, never redrawn. Found
  // once per atlas from the idle's first cell (the top of the head, the middle of the head's px); the talk row's
  // cells, where the atlas has them, move the mouth while the words come ----------------------------------------------
  const FACE = 22, faces = new Map();
  function faceOf(img, cells) {
    if (!img) return null;
    let f = faces.get(img); if (f) return f;
    const { cell: [cw, ch], anims: A } = meta, c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, A.idle.row * ch, cw, ch, 0, 0, cw, ch);
    const d = g.getImageData(0, 0, cw, ch).data, op = (x, y) => d[(y * cw + x) * 4 + 3] > 127;
    let top = 0; find: for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (op(x, y)) { top = y; break find; }
    let sx = 0, n = 0; for (let y = top; y < Math.min(ch, top + 12); y++) for (let x = 0; x < cw; x++) if (op(x, y)) { sx += x; n++; }
    const ox = Math.round((n ? sx / n : cw / 2) - FACE / 2), oy = Math.max(0, top - 2);
    const talk = []; for (let k = 0; k < A.talk.frames; k++) if (!cells || cells.has(A.talk.row * 64 + k)) talk.push(k);
    f = { img, s: FACE, ox, oy, ch, cw, idleRow: A.idle.row, talkRow: A.talk.row, talk };
    faces.set(img, f); return f;
  }
  // ---- lying on the floor: the user's own first sit cell turned a quarter clockwise, px by px (nothing resampled, no
  // px changed): on the side, the knees drawn up, the cheek on the floor, the head toward the glass. The defeat row's
  // last cell lies flat on the back with straight legs, a standing body laid down -------------------------------------
  const lies = new Map();
  /** `up`: the first idle cell (standing, legs straight, eyes open) turned the other way, a quarter counter-clockwise,
   * so the face points at the sky: lying on the back with the legs straight (Bab 1, waking in the grass). Otherwise the
   * sit cell clockwise: on the side, knees drawn up (the floor, that night) */
  function lieOf(spr, up = false) {
    const key = up ? 'up' : 'side', got = lies.get(spr)?.[key]; if (got) return got;
    let L;
    const { cell: [cw, ch], anims: A } = meta, src = document.createElement('canvas'); src.width = cw; src.height = ch;
    const sg = src.getContext('2d', { willReadFrequently: true }); sg.drawImage(spr.img, 0, (up ? A.idle.row : A.sit.row) * ch, cw, ch, 0, 0, cw, ch);
    const a = sg.getImageData(0, 0, cw, ch), c = document.createElement('canvas'); c.width = ch; c.height = cw;
    const g = c.getContext('2d'), b = g.createImageData(ch, cw);
    let minX = ch, maxX = 0;
    const low = new Int32Array(ch).fill(-1);                                        // each column's lowest px, lying
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const i = (y * cw + x) * 4, nx = up ? y : ch - 1 - y, ny = up ? cw - 1 - x : x, j = (ny * ch + nx) * 4;
      for (let q = 0; q < 4; q++) b.data[j + q] = a.data[i + q];
      if (a.data[i + 3] > 127) { minX = Math.min(minX, nx); maxX = Math.max(maxX, nx); low[nx] = Math.max(low[nx], ny); }
    }
    g.putImageData(b, 0, 0);
    const cx = Math.round((minX + maxX) / 2);
    // the body rests on its back (or side), not on the hair that spreads under the head: the line it lies on is where
    // most of its columns end, so the hair and a hand may sink a px or two into the grass, as they would
    const lows = [...low].filter((v) => v >= 0).sort((p, q) => q - p), rest = lows[Math.floor(lows.length * 0.45)] ?? 0;
    L = { tex: tex2(c), w: ch, h: cw, cx, head: up ? cx - minX : maxX - cx, bottom: lows[0] ?? 0, rest };
    lies.set(spr, { ...lies.get(spr), [key]: L }); return L;
  }
  const WHO = { 'Bang Feri': 'feri', 'Bang Simpul': 'simpul', 'Penjual singkong': 'penjual', 'Nek Sumi': 'sumi', 'Upik': 'upik', 'Anak poni': 'anak1', 'Anak jambul': 'anak2',
    'Dua anak': 'anak1', 'Pak Pos': 'pakpos', 'Bu Lastri': 'jemur', 'Pak Ronda': 'ronda', 'Bapak bersepeda': 'sepeda', 'Pelari': 'pelari' };
  /** an island's float, in whole px: a slow beat of its own (one px up, one down), and a jerk on its rope that dies
   * away (two px up at most, one down: the rope runs three px up inside the fang, so it never shows a gap) */
  function isleDy(I, wt) {
    let d = Math.round(Math.sin(wt * TAU / (5.5 + I.ph * 0.4) + I.ph) * 1.2);
    const j = S.b1?.jerk?.[I.id];
    if (j) { const a = S.t - j.t0; if (a < 1.6) d += Math.round(-j.amp * Math.exp(-a * 2.6) * Math.cos(a * 14)); }
    return Math.max(-2, Math.min(1, d)) + (I.id === 'lurus' ? (S.b1?.drop ?? 0) : 0);
  }
  function faceFor(who, moving, t, asleep = false) {
    let f = null;
    const id = WHO[who];
    if (who === 'Aku') f = faceOf(hero.sprite.img, hero.sprite.cells);
    else if (id && npcs[id]?.char) f = faceOf(npcs[id].char.sprite.img, npcs[id].char.sprite.cells);
    else if (who === 'Ibu') f = faceOf(ibuAwake, null);
    if (!f) return null;
    if (asleep) return { img: f.img, s: f.s, sx: 7 * f.cw + f.ox, sy: f.idleRow * f.ch + f.oy };   // the idle's eyes-shut cell
    const talking = moving && f.talk.length, col = talking ? f.talk[Math.floor(t * 6) % f.talk.length] : 0;
    return { img: f.img, s: f.s, sx: col * f.cw + f.ox, sy: (talking ? f.talkRow : f.idleRow) * f.ch + f.oy };
  }

  // ---- the rooms, as textures -----------------------------------------------------------------------------------------
  // Upik's drawing on the warung's wall: the user's own picture when it is listed in assets/drawings/list.json
  const DRAWINGS = new URL('../../assets/drawings/', import.meta.url);
  const upikArt = BAB2 && (await fetch(new URL('list.json', DRAWINGS)).then((r) => r.json()).catch(() => [])).includes('upik-lapangan')
    ? await loadImage(new URL('upik-lapangan.png', DRAWINGS).href).catch(() => null) : null;
  const rooms = [...buildRooms(), ...(BAB2 ? [kampung({ upikArt: !!upikArt })] : [])].map((R) => ({
    ...R,
    L: R.layers.map((Ly) => ({ ...Ly, tex: tex2(Ly.albedo), emisTex: Ly.emissive ? tex2(Ly.emissive) : null, w: Ly.albedo.width, h: Ly.albedo.height })),
    S: Object.fromEntries(Object.entries(R.sheets).map(([k, s]) => [k, { ...s, tex: tex2(s.albedo), emisTex: tex2(s.emissive) }])),
    I: (R.islands ?? []).map((I) => ({ ...I, tex: tex2(I.albedo) })),
  }));
  if (upikArt) rooms[5].S.upikArt = { tex: texImg(upikArt), emisTex: undefined, fw: upikArt.width, fh: upikArt.height };
  const ceilCanvas = ceilingView().flush(), blocks = ceilingBlocks();

  const renderer = gl ? createRenderer(gl, floatRT, VIEW_W, VIEW_H) : createRenderer2D(canvas, VIEW_W, VIEW_H);
  const hud = createHud(VIEW_W, VIEW_H), snd = createSound();
  // the drawing pinned up in the bedroom, the user's own (a city on a turtle), shown in full resolution over the HUD's
  // paper card: an <img> laid exactly on the card's picture area, so the crayon stays sharp at any screen size
  const drawingEl = document.getElementById('drawing');
  const DRAW_AT = [129, 82, 125, 104];                          // the picture area in art px (the card is 8 px larger)
  // the HUD's own art-size canvas is the one shown (no full-screen copy of it each frame)
  hud.canvas.id = 'hud'; over.replaceWith(hud.canvas);
  const rgb = (c) => cssToRgb(c);
  // the look of a place: the prologue's night everywhere, Bab 1's meadow in the playground's natural daylight (the
  // character key light and the film grade stay on in both)
  const PRESETS = new Map();
  function presetOf(name = 'night') {
    let P = PRESETS.get(name);
    if (P) return P;
    const LOOK = lookOf(name), V = valuesOf(name);
    if (name === 'night') Object.assign(V, { rain: false, leaves: false, fireflies: false, embers: false, dust: false, godraysOn: false });
    else if (name === 'natural') Object.assign(V, { rain: false, fireflies: false, embers: false });                            // the playground's Natural daylight as it is: its god rays, haze, dust, leaves and character light
    else Object.assign(V, { rain: false, fireflies: false, embers: false, leaves: true, dust: true, godraysOn: false, charKey: 0.35 });
    const grade = { lift: LOOK.lift ?? [0, 0, 0], gamma: LOOK.gamma, gain: LOOK.gain, splitS: rgb(LOOK.split.shadows), splitH: rgb(LOOK.split.highlights), splitAmt: LOOK.split.amount, tint: LOOK.tint };
    P = { LOOK, V, grade }; PRESETS.set(name, P);
    return P;
  }
  // Bab 1's day turning: two presets mixed number by number and colour by colour (the sky, the sun's place and colour,
  // the haze, the grade), held in 32 steps so the light changes in whole steps and nothing is rebuilt each tick
  const hexOf = (c) => parseInt(c.slice(1), 16), toHex = (v) => '#' + v.toString(16).padStart(6, '0');
  function mixAny(a, b, k) {
    if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * k;
    if (typeof a === 'string' && typeof b === 'string' && /^#[0-9a-f]{6}$/i.test(a) && /^#[0-9a-f]{6}$/i.test(b)) {
      const A = hexOf(a), B = hexOf(b), ch = (sh) => Math.round(((A >> sh) & 255) + (((B >> sh) & 255) - ((A >> sh) & 255)) * k) << sh;
      return toHex(ch(16) | ch(8) | ch(0));
    }
    if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => mixAny(v, b[i], k));
    if (a && b && typeof a === 'object' && typeof b === 'object') { const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) o[key] = key in a && key in b ? mixAny(a[key], b[key], k) : (a[key] ?? b[key]); return o; }
    return k < 0.5 ? a : b;
  }
  function blendOf(a, b, k) {
    const q = Math.round(k * 32) / 32, key = `${a}>${b}@${q}`;
    let P = PRESETS.get(key); if (P) return P;
    if (q <= 0) return presetOf(a); if (q >= 1) return presetOf(b);
    const A = presetOf(a), B = presetOf(b), LOOK = mixAny(A.LOOK, B.LOOK, q), V = mixAny(A.V, B.V, q);
    const grade = { lift: LOOK.lift ?? [0, 0, 0], gamma: LOOK.gamma, gain: LOOK.gain, splitS: rgb(LOOK.split.shadows), splitH: rgb(LOOK.split.highlights), splitAmt: LOOK.split.amount, tint: LOOK.tint };
    P = { LOOK, V, grade }; PRESETS.set(key, P); return P;
  }
  /** the look of the room now: its preset, or in Bab 1 the hour (morning, the dusk coming in, the night) */
  function lookNow(R) {
    const B = R.id === 'padang' ? S.b1 : R.id === 'kampung' ? S.b2 : null;
    if (!B) return presetOf(R.preset);
    if (B.night) return blendOf('natural', 'night', 0.8);                          // a night out of doors, the moon up: dim, never black
    if (B.eve > 0) return eveOf(B.eve);                                             // the evening: sunset going down to that night
    return B.dusk > 0 ? blendOf('natural', 'sunset', B.dusk) : presetOf('natural');
  }
  /** the evening, from the sunset to the night out of doors, k 0..1 (cached in 32 steps like blendOf) */
  function eveOf(k) {
    const q = Math.round(k * 32) / 32, key = `eve@${q}`;
    let P = PRESETS.get(key); if (P) return P;
    if (q <= 0) return presetOf('sunset');
    const A = presetOf('sunset'), B = blendOf('natural', 'night', 0.8), LOOK = mixAny(A.LOOK, B.LOOK, q), V = mixAny(A.V, B.V, q);
    const grade = { lift: LOOK.lift ?? [0, 0, 0], gamma: LOOK.gamma, gain: LOOK.gain, splitS: rgb(LOOK.split.shadows), splitH: rgb(LOOK.split.highlights), splitAmt: LOOK.split.amount, tint: LOOK.tint };
    P = { LOOK, V, grade }; PRESETS.set(key, P); return P;
  }
  // the clouds' three tones from the preset, as the playground makes them: white, with the sky mixed into the shade
  const cloudToneBuf = new Float32Array(9);
  function cloudTones(L) {
    const white = rgb(L.clouds.tint), top = rgb(L.sky[0]), mid = rgb(L.sky[1]);
    const air = top.map((c, i) => c * 0.55 + mid[i] * 0.45), mixc = (a) => white.map((c, i) => c * (1 - a) + air[i] * a);
    cloudToneBuf.set([...mixc(0.5), ...mixc(0.05), ...white]);
    return cloudToneBuf;
  }
  // the playground's particles in a place by day: motes in the sun, leaves off the banana plants, on the same wind
  const PARTS = new Map();
  function particlesOf(R) {
    let p = PARTS.get(R.id);
    if (!p) { p = new Particles({ footY: FOOT, fire: null, casters: R.casters ?? [] }, { w: VIEW_W, h: VIEW_H }); PARTS.set(R.id, p); }
    return p;
  }

  // ---- the state ------------------------------------------------------------------------------------------------------
  let savedName = ''; try { savedName = localStorage.getItem('zabuza.name') ?? ''; } catch { /* private mode */ }
  const S = {
    t: 0, mode: 'warning', focus: 1, skip: QS.get('skip') === '1', name: QS.get('name') ?? savedName,
    room: 0, cam: 0, flags: {}, fade: 0, dim: 0, card: null, dlg: null, phoneUI: null, thoughts: [], said: new Set(), seen: new Set(),
    lock: false, menu: false, sel: 0, showHelp: false, cutscene: false, skipNow: false, ceiling: -1, endA: 0, outro: null,
    // the bedroom's props (rooms.js reads these)
    power: true, doorLight: true, phone: null, phoneShow: false, phoneX: KAMAR.phoneFloor, phoneY: 188, glass: null, ripple: false, pack: false, water: 0, torch: 0, fanStop: 0,
    tudungOpen: false, kardusFolded: false, houseNight: false, drawer: 0,
  };
  const room = () => rooms[S.room];

  // ---- the director: a generator yields seconds to wait, or a function that says when to go on ---------------------
  let co = null, wait = null;
  function run(gen) { co = gen; wait = null; }
  function stepDirector() {
    while (co) {
      if (wait && !wait()) return;
      const g = co, r = g.next();
      if (co !== g) { wait = null; continue; }        // the step started another scene (run): that one goes on now
      if (r.done) { co = null; wait = null; return; }
      const v = r.value;
      // a number: seconds (0: the next tick); a function: go on when it says so
      if (typeof v === 'number') { const end = S.t + Math.max(v, STEP / 2); wait = () => S.t >= end; } else wait = v ?? null;
    }
  }
  /** lines in the box: the player reads them on (E or a click), in the night as well (nothing goes on by itself) */
  function say(lines, auto = false) {
    S.dlg = { lines, i: 0, t0: S.t, auto };
    return () => !S.dlg;
  }
  const lineOf = () => S.dlg.lines[S.dlg.i];
  const textOf = (l) => (l.who ? named(l.text, S.name) : named(l.inner, S.name));
  function dlgTick() {
    const d = S.dlg; if (!d) return;
    if (d.hold) { d.t0 += STEP; takeAct(); return; }                              // the typing waits (the camera is turning to what is named)
    const l = lineOf(), s = textOf(l), n = s.length, shown = Math.floor((S.t - d.t0) * (l.slow ? 18 : 42));
    const done = shown >= n;
    // the typing under the words: a soft key every other letter as it appears (spaces are silent)
    if (shown !== d.shown) { if (!l.asleep && shown <= n && shown > 0 && shown % 2 === 0 && s[shown - 1] !== ' ') snd.play('tick', s.charCodeAt(shown - 1), !l.who); d.shown = shown; }
    if (d.auto) { if (S.t - d.t0 > n / (l.slow ? 18 : 42) + (l.slow ? 2.6 : 1.4 + n * 0.035)) next(); return; }
    if (takeAct()) { if (!done) d.t0 = S.t - 99; else next(); }
    function next() { d.i++; d.t0 = S.t; if (d.i >= d.lines.length) S.dlg = null; }
  }
  /** whether `who` is saying a line right now (its words still coming): the mouth moves only then */
  function talking(who) {
    if (!S.dlg || !who) return false;                                               // no name: never the narrator's lines
    const l = lineOf(); if (l.who !== who) return false;
    return Math.floor((S.t - S.dlg.t0) * 42) < textOf(l).length;
  }
  function* tween(set, a, b, dur) { const t0 = S.t; while (S.t - t0 < dur) { set(a + (b - a) * (S.t - t0) / dur); yield 0; } set(b); }
  const fadeTo = (b, dur) => tween((v) => { S.fade = v; }, S.fade, b, dur);
  const waitAct = () => () => takeAct();

  // ---- input --------------------------------------------------------------------------------------------------------
  const held = new Set(); let act = false, pHeld = false;
  /** the action held down: a key (E, Enter, Space) or a finger on the screen */
  const holding = () => held.has('KeyE') || held.has('Space') || held.has('Enter') || held.has('NumpadEnter') || pHeld;
  const takeAct = () => { const a = act; act = false; return a; };
  // a touch screen: from the start if the device says so, or from its first touch (a laptop with a touch screen)
  let touch = matchMedia('(pointer: coarse)').matches || QS.get('touch') === '1';
  const pad = { left: false, right: false };
  addEventListener('keydown', (e) => {
    snd.unlock();
    if (S.mode === 'name') { nameKey(e); return; }
    if (S.mode === 'look') { lookKey(e); return; }
    held.add(e.code);
    if (e.code === 'Escape' && (S.mode === 'play' || S.mode === 'end')) { S.menu = !S.menu; S.sel = 0; S.showHelp = false; snd.pause(false); }
    else if (S.menu) menuKey(e);
    else if (S.mode === 'warning') warnKey(e);
    else if (S.knot && S.mode === 'play') { if (!e.repeat) S.knot.key(e.code); }
    else if (!e.repeat && ['KeyE', 'Enter', 'Space', 'NumpadEnter'].includes(e.code)) act = true;
    else if (!e.repeat && e.code === 'KeyJ' && S.fight) act = true;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
  });
  addEventListener('keyup', (e) => held.delete(e.code));
  addEventListener('blur', () => { held.clear(); releaseAll(); });
  function warnKey(e) {
    if (e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'Tab') { S.focus = 1 - S.focus; e.preventDefault(); }
    if (['KeyE', 'Enter', 'Space'].includes(e.code)) { if (S.focus === 0) S.skip = !S.skip; else toName(); }
  }
  function nameKey(e) {
    if (e.target === field) return;   // the field types for itself (a phone's keyboard)
    if (e.key === 'Enter') { if (S.name.trim()) fromName(); }
    else if (e.key === 'Backspace') S.name = S.name.slice(0, -1);
    else if (e.key.length === 1 && S.name.length < 14 && /[\p{L}\p{N} '.]/u.test(e.key)) S.name += e.key;
    e.preventDefault();
  }
  field.addEventListener('input', () => { S.name = field.value.slice(0, 14); });
  field.addEventListener('keydown', (e) => { if (e.key === 'Enter' && S.name.trim()) { field.blur(); fromName(); } });
  let menuItems = [];
  function menuKey(e) {
    if (e.code === 'ArrowUp') S.sel = (S.sel + menuItems.length - 1) % menuItems.length;
    if (e.code === 'ArrowDown') S.sel = (S.sel + 1) % menuItems.length;
    if (['KeyE', 'Enter', 'Space'].includes(e.code)) menuPick(S.sel);
  }
  function menuPick(i) {
    const it = menuItems[i];
    if (it === T.menu[0]) S.menu = false;
    else if (it === T.menu[1]) S.skip = !S.skip;
    else if (it === T.menuSkipScene) { S.skipNow = true; S.menu = false; }
    else if (it === T.menu[2]) { S.menu = false; S.back = S.mode; S.mode = 'name'; field.value = S.name; }
    else if (it === T.menu[3]) S.showHelp = !S.showHelp;
    else if (it === T.menu[4]) location.reload();
  }
  // a pointer: every finger is followed on its own (pointerId), so walking with one thumb and pressing with the other
  // never cancel each other. On a touch screen, while the protagonist can walk, a thumb landing on the left of the
  // screen becomes the analog stick (it appears under the thumb); the button on the right is the action key, and so is
  // a tap anywhere else; a drawn target (a menu row, a button) does what it says.
  const toArt = (e) => [(e.clientX * devicePixelRatio - layout.off[0]) / layout.scale, (e.clientY * devicePixelRatio - layout.off[1]) / layout.scale];
  const stick = { id: null, ox: 0, oy: 0, x: 0, y: 0 }, acts = new Set();
  const canWalk = () => S.mode === 'play' && !S.menu && (S.fight ? !S.dlg : !S.cutscene && !S.lock && !co && !S.dlg && !S.phoneUI && !S.knot && !S.pay);
  const guards = new Set();                                            // fingers on the guard button (Bab 2's fight)
  function stickDir() {
    if (stick.id === null || !canWalk()) { pad.left = pad.right = false; return; }
    const dx = stick.x - stick.ox; pad.left = dx < -4; pad.right = dx > 4;
  }
  function releaseAll() { stick.id = null; acts.clear(); guards.clear(); pHeld = false; pad.left = pad.right = false; }
  let wentFull = false;
  /** on a phone: the whole screen, turned sideways, on the first touch (where the browser allows it; quietly not where not) */
  function goFull() {
    if (wentFull || !touch) return; wentFull = true;
    const el = document.documentElement, rq = el.requestFullscreen ?? el.webkitRequestFullscreen;
    if (!rq) return;
    try { Promise.resolve(rq.call(el, { navigationUI: 'hide' })).then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); } catch { /* not allowed here */ }
  }
  document.addEventListener('pointerdown', (e) => {
    snd.unlock();
    if (e.pointerType === 'touch') touch = true;
    goFull();
    const [x, y] = toArt(e);
    if (touch && (S.mode === 'play' || S.mode === 'end') && !S.menu && !S.knot && onMenu(x, y)) { S.menu = true; S.sel = 0; return; }
    if (S.fight && !S.dlg && onAct2(x, y)) { guards.add(e.pointerId); return; }
    if (touch && canWalk() && x < VIEW_W * 0.42 && y > 60 && !onAct(x, y) && stick.id === null) {
      const ox = Math.max(24, Math.min(VIEW_W * 0.42, x)), oy = Math.max(84, Math.min(VIEW_H - 24, y));
      Object.assign(stick, { id: e.pointerId, ox, oy, x, y }); stickDir(); return;
    }
    if (S.knot && S.mode === 'play' && !S.menu) { S.knot.click(x, y); return; }
    const hit = [...hud.taps].reverse().find((b) => b.id !== 'advance' && x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h);
    if (hit) return tapped(hit.id);
    if (S.mode === 'name') { field.focus(); return; }
    if (S.mode === 'look') return;
    act = true; acts.add(e.pointerId); pHeld = true;
  });
  document.addEventListener('pointermove', (e) => {
    if (e.pointerId !== stick.id) return;
    const [x, y] = toArt(e); stick.x = x; stick.y = y;
    // a thumb that runs far keeps the stick under it: the well follows (so the stick never sticks at its edge)
    const dx = x - stick.ox, dy = y - stick.oy, l = Math.hypot(dx, dy), far = TRAVEL + 10;
    if (l > far) { stick.ox = x - dx / l * far; stick.oy = y - dy / l * far; }
    stickDir();
  }, { passive: true });
  const lift = (e) => {
    if (e.pointerId === stick.id) { stick.id = null; stickDir(); }
    acts.delete(e.pointerId); guards.delete(e.pointerId); pHeld = acts.size > 0;
  };
  document.addEventListener('pointerup', lift); document.addEventListener('pointercancel', lift);
  // no long-press menu, no text picking, no pinch or double-tap zoom over the game
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  // the app sent to the background (a call, the home button): nothing stays held down when it comes back
  document.addEventListener('visibilitychange', () => { if (document.hidden) { held.clear(); releaseAll(); } });
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  function tapped(id) {
    if (id === 'skip') { S.skip = !S.skip; S.focus = 0; }
    else if (id === 'go') { if (S.mode === 'warning') toName(); else if (S.mode === 'name' && S.name.trim()) fromName(); else if (S.mode === 'look') fromLook(); }
    else if (id.startsWith('look:')) { const [, k, v] = id.split(':'); lookSet(k, k === 'sex' ? v : +v); }
    else if (id === 'name') field.focus();
    else if (id === 'again') location.reload();
    else if (id.startsWith('menu:')) menuPick(+id.slice(5));
  }

  // ---- the screens before ----------------------------------------------------------------------------------------------
  function toName() { S.mode = 'name'; field.value = S.name; }
  function fromName() {
    S.name = S.name.trim().slice(0, 14); try { localStorage.setItem('zabuza.name', S.name); } catch { /* private mode */ }
    if (S.back) { S.mode = S.back; S.back = null; return; }
    toLook();
  }

  // ---- the body: a woman or a man, the user's own sprites as they are (no customising; the wardrobe is kept aside for
  // making other characters later). The figure breathes in its own idle row --------------------------------------------
  function toLook() { S.mode = 'look'; S.look = { sex: sexNow }; S.lookFocus = 1; }
  function lookSet(k, v) { if (k !== 'sex' || !S.look) return; S.look.sex = v; S.lookFocus = 0; snd.play('tick', 100); }
  function lookKey(e) {
    if (!S.look) return;
    if (e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'Tab') S.lookFocus = 1 - S.lookFocus;
    else if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') lookSet('sex', S.look.sex === 'male' ? 'female' : 'male');
    else if (['Enter', 'NumpadEnter', 'KeyE', 'Space'].includes(e.code) && !e.repeat) fromLook();
    e.preventDefault();
  }
  function fromLook() {
    if (!S.look) return;
    try { localStorage.setItem('zabuza.sex', S.look.sex); } catch { /* private mode */ }
    body(S.look.sex); hero.key = 'uniform';
    if (!uni) hero.key = CASUAL;
    S.mode = 'title'; run(opening());
  }
  /** the figure for the screen: the chosen body's idle cell at this moment */
  const preview = new Character(meta);
  for (const [sex, B] of Object.entries(bodies)) preview.add(sex, B.im, null);
  function figureOf(sex) {
    preview.key = sex; preview.anim = 'idle'; preview.t = performance.now() / 1000; preview.facing = 1;
    return { img: bodies[sex].im, fr: preview.frame() };
  }

  // ---- moving between rooms -----------------------------------------------------------------------------------------
  function enter(i, x) {
    S.room = i; S.camTo = null; hero.x = x ?? rooms[i].enter; hero.vx = 0; hero.facing = 1;
    hero.anim = 'idle'; hero.t = 0; S.thoughts = []; snd.bed(BEDS[i]); if (!S.cutscene) snd.music(SCORE[i]);
    camFollow(true);
  }
  function camFollow(snap) {
    const R = room(), target = S.camTo ?? Math.max(0, Math.min(R.w - VIEW_W, Math.round(hero.x - VIEW_W / 2)));
    S.cam = snap || S.camTo != null ? target : Math.round(S.cam + (target - S.cam) * 0.12);
  }
  // the door each way in leads through: the minimarket's glass door out, the house's front door, the bedroom's door
  const DOOR_INTO = [null, 'glass', 'wood', 'wood', null];
  function* go(i) {
    S.lock = true; if (DOOR_INTO[i]) snd.play('doorOpen', DOOR_INTO[i]); yield* fadeTo(1, 0.6); enter(i); yield 0.3; yield* fadeTo(0, 0.6); S.lock = false;
    if (i === 3) yield say(T.kamarIn);
  }

  function* opening() {
    S.fade = 1; S.card = { top: T.chapter, main: T.title, t0: S.t }; snd.music('theme'); yield 4.2; S.card = null;
    S.mode = 'play'; enter(0); S.lock = true;
    yield* fadeTo(0, 1.2); yield 0.6;
    yield say(T.feriOpen);
    S.lock = false;
  }

  // ---- what each thing does when looked at ---------------------------------------------------------------------------
  const done = (id) => !!S.flags[id];
  const ACT = {
    *feri() { yield say(T.feri); },
    *rak() {
      if (done('rak')) return yield say(T.rakAgain);
      yield say(T.rak); snd.play('packs'); S.flags.rak = true; yield 0.9; snd.play('packs'); yield 0.9; yield say(T.rakDone);
    },
    *kertas() { yield say(T.kertas); },
    *ibu() { yield say(T.ibu); },
    *tudung() {
      if (done('tudung')) return yield say(T.tudungAgain);
      S.tudungOpen = true; snd.play('lid'); yield 0.3; yield say(T.tudung);
      S.tudungOpen = false; snd.play('lid'); yield 0.2; yield say(T.tudungClose); S.flags.tudung = true;
    },
    *bapak() { snd.play('cough'); yield 1.0; yield say(T.bapak); },
    *kardus() {
      if (done('kardus')) return yield say(T.kardusAgain);
      yield* fadeTo(0.9, 0.5); wear(CASUAL); S.kardusFolded = true; yield 0.4; yield* fadeTo(0, 0.5);
      yield say([T.kardus[0]]); snd.play('rafia'); yield 0.7; yield say([T.kardus[1]]);
      S.flags.kardus = true; yield say(T.kardusKnot);
    },
    *buku() { if (done('buku')) return yield say(T.bukuAgain); snd.play('drawer'); yield 0.4; yield say(T.buku); S.flags.buku = true; },
    *pena() { if (done('pena')) return yield say(T.penaAgain); yield say(T.pena); S.flags.pena = true; },
    *gambar() { S.drawing = { t0: S.t }; yield say(T.gambar); S.drawing = null; },
    *jendela() { yield say(T.jendela); },
    *tali3() { yield* B1.tali3(); }, *lurus() { yield* B1.lurus(); }, *bandel() { yield* B1.bandel(); }, *tikar() { yield* B1.tikar(); }, *jual() { yield* B1.jual(); }, *turun() { yield* B1.turun(); }, *ulur() { yield* B1.ulur(); },
  };
  const BLOCK = [{ need: ['rak'], line: T.minimarketBlocked }, null, { need: ['tudung', 'kardus'], line: T.homeBlocked }, { need: null, line: T.kamarBlocked }, { need: ['pagi'], line: T.bab1.notYet }, { need: ['bab2'], line: T.bab2.notYet }];
  function* blocked(dir) { S.lock = true; hero.x -= dir * 6; yield say(BLOCK[S.room].line); S.lock = false; }
  function* interact(p) {
    S.lock = true; S.seen.add(p.id);
    // some things are looked at from beside them, so the body does not stand in front of what opens (the tudung saji)
    if (p.stand !== undefined && Math.abs(hero.x - p.stand) > 1) yield* walkTo(p.stand, 40)();
    hero.facing = p.face ?? (p.x >= hero.x ? 1 : -1);
    yield* (ACT[p.id] ?? B2.act[p.id])(); S.lock = false; afterLook();
  }
  function afterLook() {
    if (S.room === 3 && done('buku') && done('pena') && !S.flags.phone) { S.flags.phone = true; run(phoneScene()); }
  }
  const near = () => {
    if (S.lock || co || S.dlg) return null;
    let best = null, bd = 17;
    for (const p of room().props) { const d = Math.abs(p.x - hero.x); if (d < bd) { bd = d; best = p; } }
    return best;
  };

  // ---- the street: thoughts that pass ----------------------------------------------------------------------------------
  const THINK_AT = [230, 410, 590, 770, 950];
  function streetTick() {
    THINK_AT.forEach((x, i) => { if (hero.x > x && !S.said.has('c' + i)) { S.said.add('c' + i); S.thoughts.push({ s: T.counting[i], t0: S.t }); } });
  }

  // ---- the phone ------------------------------------------------------------------------------------------------------
  function* phoneScene() {
    S.lock = true; hero.anim = 'idle';
    yield 1.4; snd.play('buzz'); yield 0.6; yield say(T.buzz);
    const P = S.phoneUI = { msgs: [], draft: '', cursor: false, ticks: 0, hint: '', canSend: false, slide: 0 };
    yield* tween((v) => { P.slide = v; }, 0, 1, 0.35);
    for (const m of T.chatIn) { P.msgs.push({ from: 'nala', text: m }); snd.play('notif'); yield 0.9; }
    P.msgs.push({ from: 'nala', img: true }); snd.play('notif'); yield 1.4;
    yield say(T.chatAfterRead);
    const typeOut = function* (s, n = s.length) { for (let i = 0; i < n; i++) { P.draft = s.slice(0, i + 1); snd.play('type'); yield 0.09 + (s[i] === ' ' ? 0.08 : 0); } };
    for (const d of T.drafts) {
      P.cursor = true; P.hint = T.typeHint; yield waitAct(); P.hint = '';
      yield* typeOut(d.text, d.cut ?? d.text.length); yield d.cut || d.halt ? 0.7 : 1.0;
      while (P.draft) { P.draft = P.draft.slice(0, -1); snd.play('del'); yield 0.05; }
      yield 0.3; yield say([d.after]);
    }
    P.hint = T.typeHint; yield waitAct(); P.hint = '';
    yield* typeOut(T.sent); P.canSend = true; P.hint = T.sendHint; yield waitAct();
    snd.play('send'); P.msgs.push({ from: 'me', text: T.sent }); P.draft = ''; P.canSend = false; P.hint = ''; P.cursor = false; P.ticks = 1;
    yield 1.5; P.ticks = 2; yield 1.8;
    yield* tween((v) => { P.slide = v; }, 1, 0, 0.35); S.phoneUI = null;
    yield* night();
  }

  // ---- the night (C42, C43): no close up, no input, the moment itself never shown --------------------------------------
  function walkTo(x, speed = 30) {
    return function* () {
      S.walking = true; hero.anim = 'walk'; hero.t = 0; hero.facing = x > hero.x ? 1 : -1;
      while (Math.abs(hero.x - x) > 1) { hero.x += Math.sign(x - hero.x) * Math.min(speed * STEP, Math.abs(x - hero.x)); yield 0; }
      hero.x = x; hero.anim = 'idle'; hero.t = 0; S.walking = false;
    };
  }
  const pose = (a) => { hero.anim = a; hero.t = 0; };
  function* night() {
    // sitting on the floor, the light not switched on: the player reads these, as everywhere
    yield* walkTo(KAMAR.sitX)(); hero.facing = -1; pose('sit');
    snd.music('night');
    yield* tween((v) => { S.dim = v; }, 0, 0.35, 1.5);
    yield say(T.dark);
    yield 1.2;
    S.cutscene = true; S.lock = true; S.skipNow = false;
    pose('idle'); yield 0.6; yield say([{ inner: T.night.up }]);
    yield* walkTo(KAMAR.door + 4, 26)();
    if (S.skip) return yield* nightSkipped();
    // the house at night: only the bulb over the sewing machine; Ibu asleep; the drawer
    snd.play('doorOpen', 'wood', 0.55);
    yield* fadeTo(1, 0.8);
    S.houseNight = true; enter(2, rooms[2].w - 26); hero.facing = -1; S.dim = 0.3;
    yield* fadeTo(0, 0.9);
    yield say([{ inner: T.night.house }]);
    yield* walkTo(122, 30)(); hero.facing = -1; yield 1.4;
    yield say(T.night.ibu);
    if (S.skipNow) return yield* nightSkipped();
    // beside the cupboard (never in front of the drawer): it comes out in three held steps; a bend; the hand in it; the
    // small plain packet gone from it when the body straightens (nothing shown closer than the room)
    yield* walkTo(rooms[2].cupboard + 23, 28)(); hero.facing = -1; yield 0.7;
    snd.play('drawer'); for (let k = 1; k <= 3; k++) { S.drawer = k; yield 0.14; }
    yield 0.8;
    yield say([T.night.drawer[0]]);
    // the bend is the user's own landing row held on its cells: 1 the lowest, 2 a px higher (the hand feeling about)
    const bend = hero.hasAnims(['land']), cellT = (k) => (k + 0.5) / meta.anims.land.fps;
    const lean = (k) => { if (bend) { hero.anim = 'land'; hero.t = cellT(k); hero.rate = 0; } };
    lean(2); yield 0.18; lean(1); yield 0.7;
    for (const k of [2, 1, 2, 1]) { lean(k); yield 0.32; }
    S.drawer = 4; yield 0.5;
    yield say([T.night.drawer[1]]);
    lean(2); yield 0.18;
    if (bend) { hero.anim = 'idle'; hero.t = 0; } hero.rate = 1;
    yield 0.6;
    snd.play('drawerShut'); for (let k = 3; k >= 0; k--) { S.drawer = k === 3 ? 4 : k; yield 0.12; }
    yield 0.6;
    yield say([T.night.drawer[2]]);
    yield 0.6;
    hero.facing = -1; yield 0.8;
    yield say([T.night.sorry, T.night.sorryIbu]);
    if (S.skipNow) return yield* nightSkipped();
    yield* walkTo(rooms[2].w - 26, 30)();
    snd.play('doorOpen', 'wood', 0.55);
    yield* fadeTo(1, 0.8); S.houseNight = false; enter(3, KAMAR.door + 4); S.dim = 0.35;
    yield* fadeTo(0, 0.8);
    yield* walkTo(KAMAR.sitX, 24)(); hero.facing = 1; pose('sit');
    S.glass = 'stand'; S.pack = true;
    yield say([T.night.back[0]]);
    S.ripple = true; yield say([T.night.back[1]]);
    yield 1.6;
    yield say(T.night.long);
    if (S.skipNow) return yield* nightSkipped();
    // the phone lights once more, face up on the floor
    // the phone lights once more, face up on the floor past the glass; what it says is read on its screen, the chat as
    // it was left (the ticks blue under "selamat ya"), and one message more
    S.phoneShow = true; S.phoneX = KAMAR.glass + 16; S.phone = 'lit'; snd.play('buzz'); yield 1.0;
    const P = S.phoneUI = {
      msgs: [...T.chatIn.map((m) => ({ from: 'nala', text: m })), { from: 'nala', img: true }, { from: 'me', text: T.sent }],
      draft: '', cursor: false, ticks: 2, hint: '', canSend: false, slide: 0, time: T.nightTime,
    };
    yield* tween((v) => { P.slide = v; }, 0, 1, 0.35); yield 0.7;
    P.msgs.push({ from: 'nala', text: T.thanks }); snd.play('notif'); yield 3.6;
    yield* tween((v) => { P.slide = v; }, 1, 0, 0.35); S.phoneUI = null;
    yield 0.8; S.phone = 'down'; yield say([{ inner: T.night.flip }]);
    yield say(T.night.nala);
    if (S.skipNow) return yield* nightSkipped();
    // the act (C43 kept: no close up, nothing named, no input): the music stops, the room goes nearly dark, the line is
    // said; what is heard is the glass set down and a breath; the pack is gone when the light comes back
    snd.music(null, 3.5); S.ripple = false;
    yield* fadeTo(0.8, 2.4); yield 1.4;
    yield say([T.night.did]);
    S.pack = false; yield 0.8; snd.play('glassSet'); yield 1.2; snd.play('breath'); yield 0.8;
    yield say(T.night.after);
    // the body lets go, in the dark; when the light comes back it lies on its side on the floor (lieOf), the head toward
    // the glass and the phone, and it lies there to the end
    yield* fadeTo(0.9, 1.4); yield 0.4;
    S.lie = true; hero.x = KAMAR.glass - 7 - lieOf(hero.sprite).head;
    yield* fadeTo(0.65, 1.4);
    yield say([T.night.slump]);
    yield* fadeTo(0.45, 1.6);
    yield say(T.night.regret);
    yield say(T.night.call);
    yield say([{ inner: T.night.reach }]);
    S.glass = 'tipped'; snd.play('glass');
    for (let k = 1; k <= 8; k++) { S.water = k; yield 0.45; }
    yield say([{ inner: T.night.far }]);
    if (S.skipNow) return yield* nightSkipped();
    yield 1.0;
    // the power goes; the fan sighs to a stop
    S.power = false; S.doorLight = false; S.phone = 'down'; snd.play('power'); snd.bed(null); S.fade = 0.9;
    for (let k = 0; k < 3; k++) { S.fanStop = k; yield 0.25 + k * 0.2; }
    yield say([{ inner: T.night.power }]);
    yield 1.0; snd.startSong(); yield 1.5;
    yield say([{ inner: T.night.song }]);
    if (S.skipNow) return yield* nightSkipped();
    // the ceiling comes apart in squares, from the floor
    S.ceiling = S.t; yield* fadeTo(0, 1.0);
    yield say([{ inner: T.night.ceiling }]);
    yield 4.5;
    yield* fadeTo(1, 1.5); S.ceiling = -1;
    // still lying on the floor, in the dark
    S.lie = true; S.glass = 'tipped';
    yield* fadeTo(0.82, 1.5);
    yield say([{ inner: T.night.floor }]);
    yield 1.4;
    yield* doorAndCall();
  }
  /** the door, the line of light, Ibu calling the name; then the dark, the song, the wind */
  function* doorAndCall(shown = true) {
    snd.play('door'); yield 0.6;
    if (shown) for (let k = 1; k <= 20; k++) { S.torch = k / 20; yield 0.08; }
    yield 0.4;
    yield say([{ who: 'Ibu', text: T.call }]);
    yield 0.6; yield say([{ inner: T.night.answer }]);
    yield* fadeTo(1, 2.0); S.torch = 0;
    snd.bed('wind'); snd.stopSong(9);
    // the last lines on the black, each read on by the player; after "Angin." the black opens on Bab 1, no card between
    for (let i = 0; i < T.outro.length; i++) {
      S.outro = { i, t0: S.t, out: null }; yield 0.8; takeAct(); yield waitAct();
      S.outro.out = S.t; yield 0.8;
    }
    S.outro = null; yield 0.8;
    yield* chapterOne();
  }
  /** Bab 1 begins: no card, no words between. The black of the wind opens from inside: eyes opening on a bright sky,
   * blinking it into focus (the POV, as the ceiling was the prologue's last), the islands overhead; then the meadow
   * from the side, the protagonist lying on their back in the grass (MAIN_STORY Bab 1, beats 1 to 7; the words from
   * the book, 01_bagian_satu.md) */
  const P4 = () => rooms[4];
  const simpul = () => P4().npcs.find((n) => n.id === 'simpul');
  const penjual = () => P4().npcs.find((n) => n.id === 'penjual');
  const isle = (id) => P4().I.find((i) => i.id === id);
  const DROP = DROP_MAX, NIGHT_DROP = 24;                                           // Mbak Lurus let down to climb on; at night a little lower, in view
  function jerk(id, amp = 2) { S.b1.jerk[id] = { t0: S.t, amp }; snd.play('tug', amp > 1.5 ? 1 : 0.6); }
  function setProps(list) { P4().props = list; }
  /** the camera looks at x (null: back to following the protagonist), in whole px, eased */
  function* lookAt(x, dur = 1.2) {
    const R = room(), to = x === null ? null : Math.max(0, Math.min(R.w - VIEW_W, Math.round(x - VIEW_W / 2)));
    const from = S.cam, end = to ?? Math.max(0, Math.min(R.w - VIEW_W, Math.round(hero.x - VIEW_W / 2)));
    yield* tween((v) => { S.camTo = Math.round(from + (end - from) * (0.5 - Math.cos(v * Math.PI) / 2)); }, 0, 1, dur);
    S.camTo = to === null ? null : end;
  }
  function* npcWalk(n, x, speed = 32, each = null) {
    n.anim = 'walk'; n.t0 = S.t; n.facing = x > n.x ? 1 : -1;
    while (Math.abs(n.x - x) > 0.5) { n.x += Math.sign(x - n.x) * Math.min(speed * STEP, Math.abs(x - n.x)); if (each) each(n); yield 0; }
    n.x = x; n.anim = undefined; n.t0 = 0;
  }
  /** lines in the box, and as the words come to an island's name the typing waits while the camera turns to that
   * island (it stirs on its rope, as if it heard); after the last line the camera comes back to the protagonist */
  function* sayLooking(lines, spots) {
    const w = say(lines), seen = new Set(); let pan = null, moved = false;
    while (!w()) {
      const d = S.dlg;
      if (pan) { if (pan.g.next().done) { pan.d.hold = false; jerk(pan.id, pan.id === 'bandel' ? 2 : 1); pan = null; } yield 0; continue; }
      if (d && !d.hold) {
        const s = textOf(lineOf()), shown = Math.floor((S.t - d.t0) * 42);
        for (const [name, id] of spots) {
          const k = s.indexOf(name), key = d.i + ':' + name;
          if (k < 0 || seen.has(key) || shown < k + name.length) continue;
          seen.add(key);
          const R = room(), to = Math.max(0, Math.min(R.w - VIEW_W, Math.round(isle(id).cx - VIEW_W / 2)));
          if (Math.abs(to - S.cam) < 24) { jerk(id, 1); break; }                       // already in view: it only stirs
          d.hold = true; moved = true; pan = { g: lookAt(isle(id).cx, 0.9), d, id };
          break;
        }
      }
      yield 0;
    }
    if (moved) { yield* lookAt(null, 1.0); S.camTo = null; }
  }
  /** generators that step once a tick, side by side, until all are done */
  function* together(...gs) { let live = gs; while (live.length) { live = live.filter((g) => !g.next().done); if (live.length) yield 0; } }
  /** the knot puzzle on the HUD, until the rope is tied; its events move the island and make the sounds */
  function* tieKnot(id, isleId) {
    S.knot = createKnot(id, (ev) => {
      if (ev === 'wrap') snd.play('rafia');
      else if (ev === 'flip') snd.play('rub');
      else if (ev === 'slip') { jerk(isleId, 1.4); snd.play('creak', 0.8); }
      else if (ev === 'miss') jerk(isleId, 1.8);
      else if (ev === 'tug') jerk(isleId, 2.4);
      else if (ev === 'tight') snd.play('rafia');
      else if (ev === 'pull') { jerk(isleId, 0.8); snd.play('creak', 0.6); }
    });
    while (!S.knot.done) yield 0;
    S.knot = null; act = false;
  }
  /** the eyes opening (the POV): warm dark through the lids, a slit of glare, closed again; then a blink, two, and the
   * sky comes into focus, in whole blocks of px going finer, never a blur */
  let POV = null;
  const povSet = (o) => Object.assign(S.pov, o);
  function* lids(from, to, dur, o = {}) { yield* tween((v) => { S.pov.open = v; }, from, to, dur); povSet(o); }
  function* openEyes() {
    POV ??= povView();
    S.pov = { open: 0, blur: 8, glare: 0.8, lid: 0.15, t0: S.t };
    S.fade = 0; S.dlgLow = true;
    yield* tween((v) => { S.pov.lid = v; }, 0.15, 1, 1.8);                           // the light coming through the lids
    yield 0.4;
    yield* lids(0, 0.2, 1.0); yield 0.6;
    yield say(T.bab1.eyes1);
    yield* lids(0.2, 0, 0.18); yield 0.7;
    povSet({ blur: 4, glare: 0.45 }); yield* lids(0, 0.5, 0.5); yield 0.35;
    yield* lids(0.5, 0, 0.1); povSet({ blur: 2, glare: 0.18 }); yield 0.12;
    yield* lids(0, 0.85, 0.35); yield 0.45;
    yield* lids(0.85, 0, 0.08); povSet({ blur: 1, glare: 0 }); yield 0.1;
    yield* lids(0, 1.3, 0.45);
    yield 0.6; yield say(T.bab1.eyes2);
    yield* fadeTo(1, 0.8); S.pov = null; S.dlgLow = false;
  }
  function* chapterOne(from = 'awal') {
    S.cutscene = false; S.lock = true; S.fade = 1;
    Object.assign(S, { pay: null, knot: null, power: true, doorLight: true, torch: 0, glass: null, pack: false, phoneShow: false, phone: null, water: 0, ceiling: -1, houseNight: false, dim: 0, drawer: 0 });
    S.b1 = { jerk: {}, dusk: 0, eve: 0, night: false, still: false, mat: false, catUp: false, letter: null, sketch: 0, drop: 0, packed: false, cartX: null, fly: null, star: null };
    const R4 = P4(), pole = R4.pole;
    R4.npcs = [
      { id: 'simpul', who: 'Bang Simpul', x: pole.gendut + 20, facing: -1, foot: FOOT },
      { id: 'penjual', who: 'Penjual singkong', x: R4.cart + CART.seller, facing: -1, foot: FOOT },
    ];
    setProps([]);
    hero.visible = true; hero.rate = 1; wear(CASUAL); S.flags.bab1 = true;
    enter(4, 150); hero.facing = 1; S.lie = 'up'; S.lieAt = null; snd.music('theme');
    if (from !== 'awal') { yield* jumpTo(from); return; }
    yield 0.6;
    if (!S.skipPov) yield* openEyes();
    yield 0.3; yield* fadeTo(0, 1.6);
    yield say(T.bab1.wake);
    S.lie = false; pose('sit'); yield 1.0;
    yield say(T.bab1.sit);
    pose('idle'); yield 0.5;
    // beat 2: "Kok baru balik?", from the pole; the island above him tugs at its rope
    jerk('gendut', 1.5); yield 0.4;
    // the camera turns to the voice: both in view if they fit, else him, with the protagonist at the edge
    {
      const sx = simpul().x, mid = (hero.x + sx) / 2, fits = sx - hero.x < VIEW_W - 70;
      hero.facing = 1; yield* lookAt(fits ? mid : sx - 60, 1.4);
    }
    yield say(T.bab1.call);
    yield* lookAt(null, 1.2); S.camTo = null;
    setProps([{ id: 'tali3', x: pole.gendut - 6, stand: pole.gendut - 9, face: 1, label: 'Pegang tali', ax: pole.gendut + 1, ay: PT - 9 }]);
    S.lock = false;
  }
  const B1 = {
    // beat 3: holding the rope, the names, tying it without being taught (the knot puzzle)
    *tali3() {
      const pole = P4().pole; setProps([]);
      yield say(T.bab1.hold); jerk('gendut', 2.2); yield 0.5;
      yield* sayLooking(T.bab1.names, [['Si Gendut', 'gendut'], ['Mbak Lurus', 'lurus'], ['Pak Bandel', 'bandel']]);
      yield say(T.bab1.tieIntro);
      yield* tieKnot('tali3', 'gendut');
      yield 0.3; yield say(T.bab1.tie);
      yield say(T.bab1.remember);
      // the morning's work: Mbak Lurus and Pak Bandel are slack too
      yield say(T.bab1.chores);
      setProps([
        { id: 'lurus', x: pole.lurus - 6, stand: pole.lurus - 9, face: 1, label: 'Kencangkan', ax: pole.lurus + 1, ay: PT - 9 },
        { id: 'bandel', x: pole.bandel - 6, stand: pole.bandel - 9, face: 1, label: 'Kencangkan', ax: pole.bandel + 1, ay: PT - 9 },
      ]);
    },
    *lurus() { jerk('lurus', 1); yield 0.3; yield* tieKnot('lurus', 'lurus'); yield 0.3; yield say(T.bab1.lurus); S.flags.lurus = true; yield* afterChore('lurus'); },
    *bandel() {
      jerk('bandel', 2.4); yield 0.6; yield say([T.bab1.bandel[0]]);
      yield* tieKnot('bandel', 'bandel'); yield 0.3;
      yield say([T.bab1.bandel[1]]); jerk('bandel', 1.6); yield 0.7; yield say(T.bab1.bandel2);
      S.flags.bandel = true; yield* afterChore('bandel');
    },
    *jual() { yield* seller(); },
    *tikar() { yield* lunch(); },
    *turun() { yield* lowerLurus(); },
    *ulur() { yield* payOut(); },
  };
  function* afterChore(id) {
    setProps(P4().props.filter((p) => p.id !== id));
    if (!done('lurus') || !done('bandel')) return;
    yield 0.6; yield say(T.bab1.joy);
    yield* letter();
  }
  // beat 4: the letter the wind brought to the wrong address: for Pak Haji, the cat under pole four
  function* letter() {
    S.lock = true;
    const L = S.b1.letter = { x: hero.x + 200, y: 120, f: 0 }, x0 = L.x, t0 = S.t;
    snd.play('paper');
    while (S.t - t0 < 2.4) {
      const k = (S.t - t0) / 2.4, e = k * k * (3 - 2 * k);
      L.x = x0 + (hero.x + hero.facing * 4 - x0) * e; L.y = 120 + (FOOT - 26 - 120) * e - Math.round(Math.sin(k * 9) * 10 * (1 - k));
      L.f = Math.floor(S.t * 6) % 2; yield 0;
    }
    L.f = 0; L.x = hero.x + hero.facing * 4; L.y = FOOT - 26; snd.play('paper');
    yield say(T.bab1.letter);
    yield* lookAt(P4().pole.jemuran + 16, 2.0); yield 0.4;
    yield say(T.bab1.cat);
    yield* lookAt(null, 1.6); S.camTo = null;
    yield say(T.bab1.letterRead);
    // the reply written on its back, and let go: it hesitates, then goes the right way
    snd.play('paper'); const t1 = S.t, lx = L.x, ly = L.y;
    while (S.t - t1 < 3.2) {
      const k = (S.t - t1) / 3.2;
      L.x = lx + (k < 0.3 ? -Math.sin(k / 0.3 * Math.PI) * 6 : (k - 0.3) / 0.7 * 260); L.y = ly - k * 90 + Math.round(Math.sin(k * 12) * 3);
      L.f = Math.floor(S.t * 6) % 2; yield 0;
    }
    S.b1.letter = null;
    yield say(T.bab1.laugh);
    // beat 5 begins: noon. The cassava seller's cart under Si Gendut
    yield 0.4; yield say(T.bab1.noon);
    const R4 = P4();
    setProps([{ id: 'jual', x: R4.cart + CART.seller + 20, stand: R4.cart + CART.seller + 30, face: -1, label: 'Beli singkong', ax: R4.cart + CART.seller, ay: FOOT - 54 }]);
    S.lock = false;
  }
  // beat 5: the seller (the book's added scene: "Baru, ya?", the pot that fills itself)
  function* seller() {
    const R4 = P4(), n = simpul(), pj = penjual(); setProps([]);
    hero.facing = -1; pj.facing = 1;
    yield* lookAt(R4.cart + 40, 0.8);
    yield say(T.bab1.cart);
    yield say(T.bab1.seller);
    yield* npcWalk(n, hero.x + 22, 40); n.facing = -1;
    yield say(T.bab1.two); snd.play('paper'); pj.facing = -1;
    yield* lookAt(null, 0.8); S.camTo = null;
    S.b1.mat = true;
    setProps([{ id: 'tikar', x: R4.mat + 10, stand: R4.mat + 4, face: 1, label: 'Duduk', ay: 168 }]);
  }
  // beat 5: sitting to eat (C38), the buttons that are money, "nggak ada yang nyangkut di aku", the sea song
  function* lunch() {
    const R4 = P4(); setProps([]); const n = simpul();
    pose('sit'); hero.facing = 1; yield 0.4;
    yield* npcWalk(n, R4.mat + 36, 34); n.facing = -1; n.anim = 'sit'; n.t0 = S.t; yield 0.6;
    yield say(T.bab1.pay); snd.play('buttons'); yield 0.6;
    yield say(T.bab1.buttons);
    yield say(T.bab1.ask);
    yield say(T.bab1.nothing);
    snd.play('hum'); yield 0.8;
    yield say(T.bab1.hum);
    // sitting, the hours go by (C38): the light slides toward evening
    yield 0.6; snd.music(null, 3);
    yield* tween((v) => { S.b1.dusk = v; }, 0, 0.35, 5.0);
    pose('idle'); n.anim = undefined; yield 0.4;
    yield* together(npcWalk(n, R4.pole.gendut + 20, 30), walkTo(R4.pole.gendut - 9, 30)());
    n.facing = -1; hero.facing = 1; S.b1.mat = false;
    yield* dusk();
  }
  // beat 6: the first dusk (F7). Everything stops and looks right, at a faint line at the edge of the sky
  function* dusk() {
    S.lock = true;
    yield say(T.bab1.duskComes);
    yield* tween((v) => { S.b1.dusk = v; }, 0.35, 1, 2.4);
    yield say(T.bab1.everyone);
    snd.bed(null); S.b1.still = true;
    for (const n of P4().npcs) { n.facing = 1; n.anim = undefined; n.still = true; }
    S.b1.catUp = true; hero.facing = 1; pose('idle');
    yield 1.0;
    yield* lookAt(P4().w - VIEW_W / 2, 4.2);
    for (let k = 1; k <= 3; k++) { S.b1.sketch = k; yield 0.5; }
    yield 3.6;                                                                        // nobody says anything
    for (let k = 2; k >= 0; k--) { S.b1.sketch = k; yield 0.4; }
    S.b1.still = false; snd.bed('meadow'); S.b1.catUp = false;
    for (const n of P4().npcs) { n.still = false; if (n.id === 'simpul') n.facing = -1; else n.facing = -1; }
    yield* lookAt(null, 3.0); S.camTo = null;
    yield say(T.bab1.what);
    yield* evening();
  }
  // from dusk to night, slowly: the sky going purple then deep blue, the seller packing up and pushing her cart home,
  // the bed on Mbak Lurus; then the island let down to climb on
  function* evening() {
    S.lock = true;
    const R4 = P4(), pj = penjual(), n = simpul();
    yield* tween((v) => { S.b1.eve = v; }, 0, 0.25, 3.0);
    yield say(T.bab1.purple);
    // the seller covers the pot, folds the tarp and pushes the cart home (left, past us); its wheel creaks
    S.b1.packed = true; snd.play('lid'); yield 0.5; snd.play('rafia'); yield 0.6;
    yield say(T.bab1.pack);
    const cartAt = () => { S.b1.cartX = pj.x - CART.seller; }, creak = { d: 0 };
    const roll = (m) => { cartAt(); creak.d += 34 * STEP; if (creak.d > 26) { creak.d = 0; snd.play('creak', 0.5); } };
    // she pushes it past us on the far side of the path: behind everyone, the cart behind her
    pj.depth = 0.2;
    yield* npcWalk(pj, hero.x + CART.seller + 26, 26, roll); pj.facing = -1;
    yield say(T.bab1.bye);
    // and away; the moment she is out of the picture, on with the evening (no waiting on an empty path)
    pj.anim = 'walk'; pj.t0 = S.t; pj.facing = -1;
    while (pj.x - S.cam > -26) { pj.x -= 30 * STEP; roll(); yield 0; }
    pj.anim = undefined; pj.hidden = true; pj.depth = undefined; S.b1.cartGone = true;
    // the dusk deepens under the next lines, not before them
    yield* together(tweenGen((v) => { S.b1.eve = v; }, 0.25, 0.42, 2.4), sayGen(T.bab1.bed));
    yield* lookAt(isle('lurus').cx, 1.6); yield 0.6; yield* lookAt(null, 1.2); S.camTo = null;
    // to Mbak Lurus's pole, side by side
    const pl = R4.pole.lurus;
    yield* together(npcWalk(n, pl + 18, 34), walkTo(pl - 22, 34)());
    n.facing = -1; hero.facing = 1;
    // the teplok: a match struck, the lamp hung on the crossbar; from here to the morning it is the night's light
    yield 0.4; snd.play('match'); yield 0.5; S.b1.lamp = S.t; yield 0.6;
    yield say(T.bab1.lamp);
    setProps([{ id: 'turun', x: pl - 6, stand: pl - 9, face: 1, label: 'Tarik tali', ax: pl + 1, ay: PT - 9 }]);
    S.lock = false;
  }
  /** pulling Mbak Lurus down, hand over hand: each press of the key a pull (2 px), Bang Simpul pulling too */
  function* lowerLurus() {
    setProps([]); S.lock = true;
    yield say(T.bab1.lower);
    S.pullUI = { t0: S.t }; let help = S.t;
    while (S.b1.drop < DROP) {
      if (takeAct()) { S.b1.drop = Math.min(DROP, S.b1.drop + 2); jerk('lurus', 0.5); snd.play('creak', 0.7); S.pullUI.hit = S.t; }
      if (S.t - help > 1.3) { help = S.t; S.b1.drop = Math.min(DROP, S.b1.drop + 2); snd.play('creak', 0.4); }
      yield 0;
    }
    S.pullUI = null; yield 0.5;
    yield say(T.bab1.lowered);
    yield* climbUp();
  }
  /** climbing on (in the dark of a short fade), raised back up as the sky goes deep blue, the first star */
  function* climbUp() {
    const lu = isle('lurus'), n = simpul();
    yield* fadeTo(1, 0.9);
    hero.x = lu.cx + 8; S.lie = 'up'; S.lieAt = { isle: 'lurus', y: lu.top };
    n.x = P4().pole.lurus + 16; n.facing = -1; n.anim = 'sit'; n.t0 = S.t; n.still = true;
    S.camTo = Math.max(0, Math.round(lu.cx - VIEW_W / 2)); S.cam = S.camTo;
    yield 0.4; yield* fadeTo(0, 1.0);
    S.dlgLow = false;
    yield say(T.bab1.climb);
    snd.play('creak', 0.6);
    yield* together(tweenGen((v) => { S.b1.drop = Math.round(v / 2) * 2; }, DROP, NIGHT_DROP, 4.0), tweenGen((v) => { S.b1.eve = v; }, 0.42, 0.8, 4.0));
    yield say(T.bab1.rise);
    yield* tween((v) => { S.b1.eve = v; }, 0.8, 1, 2.0);
    S.b1.night = true; S.b1.dusk = 0; snd.bed('wind', 0.5);
    S.b1.star = { x: 268, y: 84, t0: S.t, k: 0 };
    yield 0.6; yield say(T.bab1.firstStar);
    yield* islandNight();
  }
  /** a tween as a plain per-tick generator (for `together`) */
  /** dialogue as a per-tick generator, to run beside others (together) */
  function* sayGen(lines) { const w = say(lines); while (!w()) yield 0; }
  function* tweenGen(set, a, b, dur) { const t0 = S.t; while (S.t - t0 < dur) { const k = (S.t - t0) / dur; set(a + (b - a) * (k * k * (3 - 2 * k))); yield 0; } set(b); }
  // the night on Mbak Lurus, the calm one, under stars too close; Bang Simpul at the foot of the pole
  function* islandNight() {
    S.lock = true; S.dlgLow = false;
    const n = simpul();
    yield say(T.bab1.night);
    yield 0.8;
    S.b1.star = { x: 318, y: 78, t0: S.t, k: 1 };                                      // the one that shifts
    yield say(T.bab1.count);
    yield 0.8;
    yield say(T.bab1.talk1);
    // a firefly up out of the grass by the pole, past the face, on up into the stars
    const lu = isle('lurus'), x0 = n.x - S.cam, y0 = FOOT - 10, x1 = hero.x - S.cam + 6, y1 = lu.top - 14, t0 = S.t;
    S.b1.fly = { x: n.x, y: y0 };
    const flyTo = function* () { while (S.t - t0 < 7) { const k = (S.t - t0) / 7; S.b1.fly = { x: S.cam + x0 + (x1 + 30 - x0) * k + Math.sin(k * 11) * 8, y: y0 + (y1 - 40 - y0) * k + Math.sin(k * 17) * 3 }; yield 0; } S.b1.fly = null; };
    const fly = flyTo(); let flyDone = false;
    const stepFly = () => { if (!flyDone) flyDone = !!fly.next().done; };
    S.b1.flyStep = stepFly;
    yield say(T.bab1.firefly);
    while (!flyDone) yield 0;
    S.b1.flyStep = null;
    yield 0.6;
    yield say(T.bab1.talk2.slice(0, 3));
    yield 1.6; snd.play('creak', 0.35);
    yield say(T.bab1.talk2.slice(3));
    yield 0.6; jerk('lurus', 1); yield 0.4;
    yield say(T.bab1.sway);
    yield 0.8;
    yield say(T.bab1.nothingThought);
    S.dlgLow = false; S.b1.star = null;
    yield* fadeTo(1, 2.4);
    yield* morning();
  }
  // beat 7: the morning; Mbak Lurus let down, a jump to the grass; the protagonist pays her rope out with Bang Simpul
  // (the puzzle), then "Ke Nek Sumi sana"
  function* morning() {
    S.lock = true;
    const R4 = P4(), n = simpul(), pj = penjual(), pl = R4.pole.lurus;
    Object.assign(S.b1, { night: false, eve: 0, dusk: 0, drop: DROP, packed: false, cartX: null, cartGone: false, star: null, fly: null, lamp: null });
    S.lie = false; S.lieAt = null; S.camTo = null;
    hero.x = pl + 14; hero.facing = 1; pose('idle');
    Object.assign(n, { hidden: false, x: pl + 40, facing: -1, anim: undefined, still: false });
    Object.assign(pj, { hidden: false, x: R4.cart + CART.seller, facing: -1 });
    snd.bed('meadow'); snd.music('theme'); camFollow(true);
    yield 0.6; yield* fadeTo(0, 2.0);
    yield say(T.bab1.morning);
    hero.facing = 1; yield say(T.bab1.payAsk);
    setProps([{ id: 'ulur', x: pl - 6, stand: pl - 9, face: 1, label: 'Ulur tali', ax: pl + 1, ay: PT - 9 }]);
    S.lock = false;
  }
  /** paying out Mbak Lurus's rope: held, the rope runs out and the island goes up; held through a gust it gets away */
  function* payOut() {
    const R4 = P4(), n = simpul(), pl = R4.pole.lurus;
    setProps([]); S.lock = true; hero.facing = 1;
    yield* npcWalk(n, pl + 16, 36); n.facing = -1;
    yield say(T.bab1.payGrab);
    act = false; let slides = 0;
    const P = S.pay = createPayout(DROP, (ev) => {
      if (ev === 'slide') { snd.play('slide', 0.8); if (++slides % 3 === 0) jerk('lurus', 0.4); }
      else if (ev === 'gust') snd.play('gust');
      else if (ev === 'slip') { jerk('lurus', 2.6); snd.play('creak', 1); snd.play('slide', 1.6); }
      else if (ev === 'done') snd.play('rafia');
    });
    while (!P.done) { P.update(STEP, holding()); S.b1.drop = P.dropEven(); yield 0; }
    S.b1.drop = 0; yield 0.6; S.pay = null; act = false;
    jerk('lurus', 0.8); yield 0.4;
    if (P.slips) yield say(T.bab1.paySlipped);
    yield say(T.bab1.payDone);
    yield* lookAt(R4.w - VIEW_W / 2, 3.2); yield 0.6;
    yield say(T.bab1.village);
    yield* lookAt(null, 2.6); S.camTo = null;
    yield say(T.bab1.breakfast);
    snd.play('perut'); yield 0.9;
    jerk('gendut', 2); yield say(T.bab1.laughs);
    if (T.bab1.sumi) yield say(T.bab1.sumi);
    S.flags.pagi = true; S.lock = false;
  }
  /** the Bab 1 test page (bab1/): start at a beat with what came before it already done */
  function* jumpTo(from) {
    const R4 = P4(), pole = R4.pole, at = (x) => { hero.x = x; hero.facing = 1; S.lie = false; pose('idle'); camFollow(true); };
    const morningDone = () => Object.assign(S.flags, { lurus: true, bandel: true });
    if (from === 'tali') { at(pole.gendut - 30); setProps([{ id: 'tali3', x: pole.gendut - 6, stand: pole.gendut - 9, face: 1, label: 'Pegang tali', ax: pole.gendut + 1, ay: PT - 9 }]); }
    else if (from === 'surat') { morningDone(); at(pole.bandel - 9); }
    else if (from === 'siang') { morningDone(); at(R4.cart + CART.seller + 40); setProps([{ id: 'jual', x: R4.cart + CART.seller + 20, stand: R4.cart + CART.seller + 30, face: -1, label: 'Beli singkong', ax: R4.cart + CART.seller, ay: FOOT - 54 }]); }
    else if (from === 'senja') { morningDone(); at(pole.gendut - 9); S.b1.dusk = 0.35; snd.music(null, 0.5); }
    else if (from === 'malam') {
      morningDone(); Object.assign(S.b1, { dusk: 1, eve: 0.42, packed: true, cartGone: true, lamp: S.t - 1 }); penjual().hidden = true; snd.music(null, 0.5);
      const pl = pole.lurus; at(pl - 22); Object.assign(simpul(), { x: pl + 18, facing: -1 });
      setProps([{ id: 'turun', x: pl - 6, stand: pl - 9, face: 1, label: 'Tarik tali', ax: pl + 1, ay: PT - 9 }]);
    } else if (from === 'pagi') { morningDone(); at(pole.gendut - 9); }
    if (from === 'pagi') { yield* morning(); return; }
    yield 0.4; yield* fadeTo(0, 1.2);
    if (from === 'surat') { yield* letter(); return; }
    if (from === 'senja') { yield* dusk(); return; }
    S.lock = false;
  }
  /** the end of what is built: the way to the village goes on into Bab 2, not made yet */
  function* toBab2() {
    S.lock = true; yield* fadeTo(1, 1.6); snd.music(null, 2); snd.bed(null);
    S.mode = 'end'; S.endA = 0; yield* tween((v) => { S.endA = v; }, 0, 1, 1.2);
  }
  /** the night skipped (C46): from leaving the room straight to a dark screen, the sound of it, the call */
  function* nightSkipped() {
    S.lock = true; yield* fadeTo(1, 1.0); snd.music(null, 1.5); S.drawer = 0; hero.rate = 1; S.phoneUI = null; S.lie = false;
    if (S.room !== 3) { S.houseNight = false; enter(3, KAMAR.door + 4); }
    hero.visible = false; S.glass = null; S.pack = false; S.phoneShow = false; S.water = 0;
    yield 1.0; snd.play('power'); snd.bed(null); S.power = false; yield 1.5; snd.startSong(); yield 3.0;
    yield* doorAndCall(false);
  }

  // ---- Bab 2 (the bab2/ test page only): its director, with this one's helpers ---------------------------------------
  /** a figure going: its cell now, shrinking a step at a time by whole rows and columns taken out (every px that stays is
   * its own, nothing resampled), washing pale like an old photo, and losing 2 x 2 blocks of px, in held steps */
  function dissolveOf(n) {
    const c = npcs[n.id].char, fr = c.frame(), { cell: [cw, ch] } = meta, foot = c.sprite.footRow;
    const src = document.createElement('canvas'); src.width = cw; src.height = ch;
    const sg = src.getContext('2d', { willReadFrequently: true }); sg.drawImage(c.sprite.img, fr.sx, fr.sy, cw, ch, 0, 0, cw, ch);
    const a = sg.getImageData(0, 0, cw, ch).data, frames = [], N = 9;
    for (let k = 0; k < N; k++) {
      const keep = 1 - k / (N + 1), rows = [], cols = [];
      for (let y = 0; y <= foot; y++) if (Math.floor((y + 1) * keep) !== Math.floor(y * keep)) rows.push(y);
      for (let x = 0; x < cw; x++) if (Math.floor((x + 1) * keep) !== Math.floor(x * keep)) cols.push(x);
      const w = cols.length, h = rows.length, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const g = cv.getContext('2d'), im = g.createImageData(w, h), D = im.data, wash = k / N;
      rows.forEach((y, j) => cols.forEach((x, i) => {
        const si = (y * cw + x) * 4, di = (j * w + i) * 4;
        if (a[si + 3] < 128) return;
        if (((i >> 1) * 7 + (j >> 1) * 13) % 11 < k * 1.3) return;                       // blocks of 2 x 2 going
        for (let q = 0; q < 3; q++) D[di + q] = Math.round(a[si + q] + (236 - a[si + q]) * wash * 0.85);
        D[di + 3] = 255;
      }));
      g.putImageData(im, 0, 0);
      frames.push({ tex: tex2(cv), w, h, foot: h - 1 });
    }
    return { frames, fps: 3.5, t0: S.t, x: n.x + (n.facing < 0 ? -1 : 0), foot: n.foot, flip: n.facing < 0, done: false };
  }
  const B2 = BAB2 ? createBab2({
    S, hero, T, snd, say, lookAt, npcWalk, walkTo, pose, fadeTo, tween, together, STEP, meta, run, camFollow, wear, dissolveOf,
    room, enter, casual: () => CASUAL, busy: () => !!co || S.lock,
    end(title, sub) { S.mode = 'end'; S.endA = 0; S.endText = { title, sub }; run(tween((v) => { S.endA = v; }, 0, 1, 1.2)); },
  }) : null;
  /** the fight's HUD: two bars at the top (the protagonist's breath, the runner's), the hint while it is new */
  function drawFight(t) {
    const F = B2.F; if (!F) return;
    const bar = (x, label, k, col, right) => {
      hud.text(label, right ? x + 110 : x, 8, '#efe6d2', true, right ? 'right' : 'left');
      hud.rect(x, 20, 110, 6, '#141018'); hud.rect(x + 1, 21, 108, 4, '#3a3240');
      const w = Math.round(108 * Math.max(0, k)); hud.rect(right ? x + 109 - w : x + 1, 21, w, 4, col); hud.rect(right ? x + 109 - w : x + 1, 21, w, 1, '#ffffff55');
    };
    bar(10, T.bab2.barMe, F.player.hp / F.player.max, '#7ac8e0', false);
    bar(VIEW_W - 120 - (touch ? 28 : 0), T.bab2.barFoe,                 // on a touch screen it stands clear of the menu button
       F.foe.hp / F.foe.max, '#e0a050', true);
    // what Pak Pos still remembers: three pink envelopes in the middle; one goes grey each time the runner reaches him
    const cx = Math.round(VIEW_W / 2 - (touch ? 14 : 0)), lost = S.t - F.pos.at < 0.6 && Math.floor(S.t * 10) % 2;
    hud.text(T.bab2.barPos, cx, 8, '#efe6d2', true, 'center');
    for (let k = 0; k < F.pos.max; k++) {
      const x = cx - 22 + k * 16, on = k < F.pos.mem, flash = lost && k === F.pos.mem;
      hud.rect(x - 1, 19, 12, 9, '#141018');
      hud.rect(x, 20, 10, 7, flash ? '#ffffff' : on ? '#f8c8d8' : '#3a3240');
      if (on) { hud.rect(x, 20, 10, 1, '#ffe8f0'); hud.rect(x + 2, 22, 6, 1, '#c87894'); hud.rect(x + 4, 23, 2, 1, '#c87894'); }
    }
    if (B2.hintOn()) {
      const s = touch ? T.bab2.hintTouch : T.bab2.hintKeys, w = hud.measure(s) + 16, x = Math.round(VIEW_W / 2 - w / 2), y = touch ? 34 : VIEW_H - 22;
      hud.rect(x, y, w, 15, '#3a4058'); hud.rect(x + 1, y + 1, w - 2, 13, '#141822'); hud.text(s, VIEW_W / 2, y + 4, '#efe6d2', false, 'center');
    }
  }

  // ---- the tick -----------------------------------------------------------------------------------------------------
  let stepAcc = 9, lastX = 0;
  function tick() {
    if (S.menu) { act = false; return; }
    S.t += STEP;
    { const R = room(); if (R.preset && !S.b1?.still) particlesOf(R).update(STEP, S.t, S.cam, lookNow(R).V); }
    if (!S.b1?.still) S.windT = (S.windT ?? 0) + STEP;
    if (S.knot) S.knot.update(STEP);
    if (S.b1?.flyStep) S.b1.flyStep();
    if (S.mode === 'play') {
      const free = !S.lock && !co && !S.dlg && !S.phoneUI;
      stickDir();
      if (S.fight && !S.dlg) {
        // Bab 2's fight: the stick or A / D to step, K or the guard button held to raise the arms, J, E or the push
        // button to push; the fight's own rules move both figures (bab2.js)
        const fl = held.has('KeyA') || held.has('ArrowLeft') || pad.left, fr = held.has('KeyD') || held.has('ArrowRight') || pad.right;
        B2.fightTick({ left: fl, right: fr, guard: held.has('KeyK') || held.has('ShiftLeft') || guards.size > 0, attackPressed: takeAct() });
      }
      const L = free && (held.has('KeyA') || held.has('ArrowLeft') || pad.left), R = free && (held.has('KeyD') || held.has('ArrowRight') || pad.right);
      const Rm = room(), minX = Rm.exitL !== undefined ? Rm.exitL - 4 : 12, maxX = Rm.exitR !== undefined ? Rm.exitR + 4 : Rm.w - 12;
      if (S.fight) { /* the fight places the protagonist */ }
      else if (free) hero.update({ left: L, right: R }, STEP, minX, maxX);
      else { if (hero.anim === 'walk' && !S.walking) { hero.anim = 'idle'; hero.t = 0; } hero.t += STEP * (hero.rate ?? 1); }
      if (free) {
        if (Rm.exitR !== undefined && hero.x >= Rm.exitR) { const B = BLOCK[S.room]; if (B && (!B.need || B.need.some((k) => !done(k)))) run(blocked(1)); else run(S.room === 4 ? toBab2() : go(S.room + 1)); }
        else if (Rm.exitL !== undefined && hero.x <= Rm.exitL) run(blocked(-1));
        else { const p = near(); if (p && takeAct()) run(interact(p)); }
      }
      if (S.room === 1) streetTick();
      if (B2 && S.room === 5) B2.tick();
      camFollow(false);
    }
    dlgTick();
    stepDirector();
    // the protagonist's mouth moves on its own spoken lines (never in the night: no such lines there)
    if (hero.anim === 'idle' && talking('Aku')) { hero.anim = 'talk'; hero.t = 0; }
    else if (hero.anim === 'talk' && !talking('Aku')) { hero.anim = 'idle'; hero.t = 0; }
    S.thoughts = S.thoughts.filter((h) => S.t - h.t0 < 3.6);
    if (S.bubbles) S.bubbles = S.bubbles.filter((h) => S.t - h.t0 < 3.2);
    // a step every 13 px walked (the walk cycle's two contacts), sounding like the floor of the room
    if (hero.anim === 'walk' && hero.visible !== false && S.mode === 'play') { stepAcc += Math.min(4, Math.abs(hero.x - lastX)); if (stepAcc >= 13) { stepAcc -= 13; snd.play('step', S.cutscene ? 0.7 : 1, room().floor); } }
    else stepAcc = 9;
    lastX = hero.x;
    act = false;
  }

  // ---- the frame description ------------------------------------------------------------------------------------------
  function describe(frameNo) {
    // a blow in Bab 2's fight shakes the view: a whole px or two, to and fro, less each step, never in between
    const sk = S.shake && S.t - S.shake.t0 < S.shake.dur ? S.shake : null, ka = sk ? S.t - sk.t0 : 0;
    const shake = sk ? (Math.floor(ka * 30) % 2 ? 1 : -1) * Math.max(1, Math.round(sk.amp * (1 - ka / sk.dur))) : 0;
    const R = room(), t = S.t, cam = S.cam + shake, sprites = [], casters = [], figs = [];
    const { LOOK, V, grade } = lookNow(R), day = !!R.preset, wt = S.windT ?? t, still = !!S.b1?.still;
    // (at dusk in Bab 1 the wind stops with everything else: the clouds hold, the leaves and grass stand still)
    const lay = (Ly) => ({ tex: Ly.tex, emis: Ly.emisTex, src: [Math.round(cam * Ly.parallax + (Ly.drift ? wt * Ly.drift : 0)), 0, VIEW_W, Ly.h], dst: [0, Ly.y, VIEW_W, Ly.h], depth: Ly.depth, flag: Ly.flag,
      sway: still ? 0 : Ly.sway ?? 0, phase: Ly.parallax * 3, tones: Ly.clouds ? cloudTones(LOOK) : undefined });
    const dyn = R.dyn(S, t), sheet = (d) => { const s = R.S[d.sheet]; return { tex: s.tex, emis: s.emisTex, src: [d.frame * s.fw, 0, s.fw, s.fh], dst: [Math.round(d.x - cam), d.y, s.fw, s.fh], flip: !!d.flip, depth: d.depth ?? 0.205, flag: d.flag ?? FLAG.world }; };
    for (const d of dyn) if (d.first) sprites.push(sheet(d));
    for (const Ly of R.L) if (Ly.slot !== 'mid' && !Ly.front) { sprites.push(lay(Ly)); for (const d of dyn) if (d.after === Ly.name) sprites.push(sheet(d)); }
    // the islands, each on its own: floating a px up and down on its own slow beat, jerking on its rope when pulled
    for (const d of dyn) if (d.before === 'islands') sprites.push(sheet(d));
    for (const I of R.I) { const x = I.x - cam; if (x > VIEW_W || x + I.w < 0) continue; sprites.push({ tex: I.tex, src: [0, 0, I.w, I.h], dst: [x, I.y + isleDy(I, wt), I.w, I.h], depth: 0.21, flag: FLAG.world }); }
    for (const d of dyn) if (!d.front && !d.after && !d.before && !d.first && !d.under) sprites.push(sheet(d));
    // an NPC marked front walks before the others (Nek Sumi along the front of the bench); what she carries behind
    // her (under: her id) goes in just before her, over the ones behind
    for (const n of [...R.npcs.filter((m) => !m.front), ...R.npcs.filter((m) => m.front)]) {
      const A = npcs[n.id], x = Math.round(n.x - cam);
      if (n.hidden) continue;
      for (const d of dyn) if (d.under === n.id) sprites.push(sheet(d));
      if (A.char) {
        const c = A.char; c.x = Math.round(n.x); c.facing = n.facing; c.anim = n.anim ?? (c.talks && talking(n.who) ? 'talk' : 'idle'); c.t = n.at != null ? n.at : n.still ? 0 : t - (n.t0 ?? 0);
        const fr = c.frame(), r = c.rect(cam, n.foot);
        if (r.x + r.w > -30 && r.x < VIEW_W + 30) figs.push([x, n.facing < 0 ? -1 : 1, n.foot - 24]);   // its own key light (below)
        sprites.push({ tex: c.sprite.tex, src: [fr.sx, fr.sy, fr.sw, fr.sh], dst: [r.x, r.y, r.w, r.h], flip: n.facing < 0, depth: n.depth ?? 0.195, flag: FLAG.character });
        if (day) casters.push({ tex: c.sprite.tex, src: [fr.sx, fr.sy, fr.sw, c.sprite.footRow + 1], foot: [Math.round(n.x - cam), n.foot], size: [fr.sw, c.sprite.footRow + 1], flip: n.facing < 0, contact: 14 });
      }
      else sprites.push({ tex: A.tex, src: [0, 0, 80, 56], dst: [x - 40, n.foot - 51, 80, 56], flip: n.facing < 0, depth: 0.195, flag: FLAG.character });
    }
    // a figure going (Bab 2: the runner shrinking and fading to his race number), a canvas per held step
    if (S.ghost) { const g = S.ghost, f = g.frames[Math.min(g.frames.length - 1, Math.floor((t - g.t0) * g.fps))]; if (f) sprites.push({ tex: f.tex, src: [0, 0, f.w, f.h], dst: [Math.round(g.x - cam - f.w / 2), g.foot - f.foot, f.w, f.h], flip: g.flip, depth: 0.195, flag: FLAG.character }); if ((t - g.t0) * g.fps >= g.frames.length + 2) g.done = true; }
    for (const Ly of R.L) if (Ly.slot === 'mid') sprites.push(lay(Ly));
    if (hero.visible !== false && S.lie && S.mode === 'play') {
      const L = lieOf(hero.sprite, S.lie === 'up'), at = S.lieAt, I = at && R.I.find((i) => i.id === at.isle);
      const out = R.id === 'padang', fy = at ? at.y + (I ? isleDy(I, wt) : 0) : FOOT + (out ? 1 : 0);                            // on an island: it floats with it
      sprites.push({ tex: L.tex, src: [0, 0, L.w, L.h], dst: [Math.round(hero.x - cam - L.cx), fy - (out ? L.rest : L.bottom), L.w, L.h], flip: false, depth: 0.19, flag: FLAG.character });
    } else if (hero.visible !== false && S.mode !== 'warning' && S.mode !== 'name') {
      const hf = S.heroFoot ?? FOOT, fr = hero.frame(), r = hero.rect(cam, hf), s = hero.sprite;
      sprites.push({ tex: s.tex, src: [fr.sx, fr.sy, fr.sw, fr.sh], dst: [r.x, r.y, r.w, r.h], flip: hero.facing < 0, depth: 0.19, flag: FLAG.character });
      casters.push({ tex: s.tex, src: [fr.sx, fr.sy, fr.sw, s.footRow + 1], foot: [Math.round(hero.x - cam), hf], size: [fr.sw, s.footRow + 1], flip: hero.facing < 0, contact: 14 });
    }
    for (const d of dyn) if (d.front) sprites.push(sheet(d));
    for (const Ly of R.L) if (Ly.front) sprites.push(lay(Ly));

    const lights = R.lights(t, S).map((l) => ({ ...l, x: l.x - cam }));
    const lamp = lights.find((l) => l.channel === 1) ?? lights[0];
    const amb = R.look.ambient.map((c) => c * (1 - S.dim) * (S.power ? 1 : 0.45));
    const hx = hero.x - cam, keyAmt = R.look.keyAmt * (S.power ? 1 : 0.4) * (1 - S.dim * 0.5);
    const emisK = (R.tubeEmis ? R.tubeEmis(t) : R.lampEmis ? R.lampEmis(t, S) : 1) * (S.power ? 1 : 0.3);
    // by day (Bab 1): the preset's own sky, sun, haze and god rays, the sun's shadows of the hero and the poles, leaves
    let sky = { top: rgb(R.look.sky?.[0] ?? '#000'), mid: rgb(R.look.sky?.[1] ?? '#000'), hor: rgb(R.look.sky?.[2] ?? '#000'), bodyCol: rgb('#d6e4ff'), body: [VIEW_W * 0.78, 30, 5, 2], stars: R.look.stars };
    let sun = [0, 0, 0], sunDir = [0, -1], sunShadow = null, godSun = null, godCol = [0, 0, 0], solid = new Float32Array(0), points = dust(R, cam, t);
    if (day) {
      const b = LOOK.body, bp = [b.x * VIEW_W, b.y * VIEW_H], to = [bp[0] - hx, bp[1] - (FOOT - 20)], tl = Math.hypot(...to) || 1;
      sky = { top: rgb(LOOK.sky[0]), mid: rgb(LOOK.sky[1]), hor: rgb(LOOK.sky[2]), bodyCol: rgb(b.color), body: [bp[0], bp[1], b.size ?? 7, b.kind === 'moon' ? 2 : 1], stars: (S.b1?.night || S.b2?.night) ? 0.9 : Math.max(0, Math.min(0.9, (((S.b1 ?? S.b2)?.eve ?? 0) - 0.4) * 1.5)) };
      sun = rgb(LOOK.sunLight.color).map((c) => c * LOOK.sunLight.strength * V.ambient); sunDir = [to[0] / tl, to[1] / tl];
      sunShadow = { shear: Math.max(-1.8, Math.min(1.8, (0.5 - b.x) * 3.2)), strength: Math.min(1, LOOK.sunLight.strength * 2.4) };
      godSun = bp; godCol = rgb(LOOK.rays);
      for (const c of R.casters ?? []) {
        if (c.kind !== 'pole') continue; const cx = (c.x0 + c.x1) / 2 - cam; if (cx < -60 || cx > VIEW_W + 60) continue;
        casters.push({ tex: R.L.find((l) => l.name === 'back').tex, src: [c.x0, c.top, c.x1 - c.x0, c.foot - c.top], foot: [Math.round(cx), c.foot], size: [c.x1 - c.x0, c.foot - c.top], contact: 6 });
      }
      const pts = particlesOf(R).build(cam, V, { rainRGB: [0, 0, 0] }); solid = pts.solid; points = pts.add;
    }
    const heroKey = day ? charKeyOf(LOOK, V, hx, S.lieAt ? S.lieAt.y - 12 : FOOT - 24) : { pos: [hx + hero.facing * 13, S.lieAt ? S.lieAt.y - 12 : FOOT - 24, 30, keyAmt], color: R.look.key };
    return {
      res: [VIEW_W, VIEW_H], time: t, frame: frameNo, camX: cam, values: V, lightingOn: true,
      sky, sprites, solidPoints: solid, points,
      casters, shadowLights: lamp ? [{ x: lamp.x, y: lamp.y, z: lamp.z ?? 30, radius: lamp.radius, channel: lamp.channel ?? 1, strength: 0.8 }] : [], sunShadow,
      lights, ambient: day ? rgb(LOOK.ambient).map((c) => c * V.ambient * (1 - S.dim)) : amb, sun, sunDir,
      shadowAmt: V.shadow, rim: V.rim, rimOn: V.rimLight,
      charKey: heroKey,
      // every other figure on screen gets the same key beside itself: the night look pulls the light on all figures
      // down, and a figure with no key of its own would only be darkened
      charKeys: figs.map(([fx, ff, fy]) => ({ pos: [fx + ff * 13, fy, 30, heroKey.pos[3]], color: heroKey.color })),
      godSun, godCol, emisGain: LOOK.emissive * emisK,
      vol: { lamp: [-999, 0, 0, 0], lampCol: [0, 0, 0], win: [0, 0, 0, 0], winCol: [0, 0, 0, 0] },
      groundY: 178, fogCol: rgb(LOOK.fog), mist: day ? LOOK.mist : 0.15, grade,
    };
  }
  /** the character's own key light, as the playground makes it (its charKeyLight): a warm light a little in front of
   * the figure at chest height, its colour the preset's fire (or its lamp's when there is no fire) leaned warm, its
   * strength the preset's charKey, flickering a touch; so at noon, at dusk and at night the figure is lit by the hour */
  function charKeyOf(LOOK, V, hx, y) {
    const t = S.t, k = Math.floor(t * 12), fl = 0.86 + 0.07 * Math.sin(t * 7.3) + 0.05 * Math.sin(t * 13.7 + 1.1) + 0.06 * Math.abs(Math.sin(k * 127.1) * 43758.5453 % 1);
    const col = rgb(LOOK.fire.strength > 0 ? LOOK.fire.color : LOOK.lamp.color);
    const warm = col.map((c, i) => (c * 0.75 + [1, 0.78, 0.52][i] * 0.25) * 0.95 * (0.94 + (fl - 0.9) * 0.6));
    return { pos: [hx + hero.facing * 13, y, 30, Math.min(1, V.charKey ?? 0.35)], color: warm };
  }
  /** a few motes of dust, drifting in whole px; they show only where the light is (the renderer's mode 0) */
  const DUST = new Float32Array(36 * 6);
  function dust(R, cam, t) {
    if (!S.power || R.id === 'street' || R.id === 'padang' || R.id === 'kampung') return new Float32Array(0);
    for (let i = 0; i < 36; i++) {
      const sx = (i * 97.3) % R.w, sy = 60 + (i * 53.7) % 110, k = Math.floor(t * 6);
      const x = Math.floor(((sx + k * (0.3 + (i % 3) * 0.2) * 0.5 - cam) % VIEW_W + VIEW_W) % VIEW_W) + 0.5;
      const y = Math.floor(sy + Math.sin((k + i * 11) * 0.05) * 3) + 0.5;
      DUST.set([x, y, 0.5, 0.48, 0.42, 0], i * 6);
    }
    return DUST;
  }

  // ---- the HUD ----------------------------------------------------------------------------------------------------------
  function drawHud() {
    hud.begin();
    const t = S.t;
    if (S.mode === 'warning') { hud.warning(S, performance.now() / 1000); return; }
    if (S.mode === 'name') { hud.nameScreen(S.name, performance.now() / 1000, touch); return; }
    if (S.mode === 'look') { hud.lookScreen(S.look?.sex ?? 'female', S.lookFocus, figureOf(S.look?.sex ?? 'female'), touch); return; }
    if (S.ceiling >= 0) drawCeiling(t - S.ceiling);
    if (S.pov) drawPov();
    if (S.b1?.star) drawStar(t);
    // above things that can be looked at: the key, and a mark on what is still to do
    if (S.mode === 'play' && !S.cutscene) {
      // just over a head (the people are 42 px tall): the prompt at the thing near, an arrow over every other thing that
      // can be looked at: yellow until it has been looked at, grey after
      const p = near();
      if (!S.dlg && !S.lock && !co) for (const q of room().props) if (q !== p) hud.arrow(Math.round((q.ax ?? q.x) - S.cam), q.ay ?? FOOT - 54, t, S.seen.has(q.id) || done(q.id));
      if (p) hud.prompt(Math.round((p.ax ?? p.x) - S.cam), (p.ay ?? FOOT - 54) - 4, p.label, touch);
    }
    for (const h of S.thoughts) { const a = Math.min(1, (t - h.t0) / 0.5, (3.6 - (t - h.t0)) / 0.6); hud.thought(h.s, hero.x - S.cam, FOOT - 58, a); }
    // a word over someone else (Bab 2: Pak Pos forgetting, mid fight)
    for (const h of S.bubbles ?? []) { const a = Math.min(1, (t - h.t0) / 0.3, (3.2 - (t - h.t0)) / 0.5); hud.thought(h.s, Math.round(h.x - S.cam), FOOT - 58, a); }
    // a cutscene's black bars, top and bottom, sliding in; a flash of light over everything (the starter's pistol)
    if (S.bars > 0) { const h = Math.round(24 * S.bars); hud.rect(0, 0, VIEW_W, h, '#000000'); hud.rect(0, VIEW_H - h, VIEW_W, h, '#000000'); }
    if (S.flash > 0) hud.fade(S.flash, '#fff3dc');
    hud.fade(S.fade);
    if (S.card) { const a = Math.min(1, (t - S.card.t0) / 1.2, (4.2 - (t - S.card.t0)) / 1.0); hud.card(a, S.card.top, S.card.main); }
    if (S.outro) { const o = S.outro; hud.line(T.outro[o.i], Math.min(1, (t - o.t0) / 0.8, o.out === null ? 1 : 1 - (t - o.out) / 0.8)); if (o.out === null && t - o.t0 > 0.8) hud.more(t); }
    if (S.phoneUI) hud.phone(S.phoneUI, t);
    if (S.knot) S.knot.draw(hud, t, touch);
    if (S.pay && !S.dlg) S.pay.draw(hud, t, touch, T.bab1);
    if (S.pullUI) {
      const hit = t - (S.pullUI.hit ?? -9) < 0.15, s = touch ? T.bab1.lowerHintTouch : T.bab1.lowerHint, x = Math.round(hero.x - S.cam), k = Math.min(1, (S.b1.drop ?? 0) / DROP);
      hud.rect(x - 78, FOOT - 82, 156, 24, '#3a4058'); hud.rect(x - 77, FOOT - 81, 154, 22, hit ? '#2a2414' : '#141822');
      hud.text(s, x, FOOT - 78, hit ? '#f2b648' : '#efe6d2', true, 'center');
      hud.rect(x - 60, FOOT - 67, 120, 4, '#3a4058'); hud.rect(x - 59, FOOT - 66, Math.round(118 * k), 2, '#f2b648');
    }
    if (S.drawing) {
      const a = Math.min(1, (t - S.drawing.t0) / 0.4), dy = Math.round((1 - a) * 6), dpr = devicePixelRatio || 1, k = layout.scale;
      hud.drawing(DRAW_AT, a, dy);
      Object.assign(drawingEl.style, { left: (layout.off[0] + DRAW_AT[0] * k) / dpr + 'px', top: (layout.off[1] + (DRAW_AT[1] + dy) * k) / dpr + 'px',
        width: DRAW_AT[2] * k / dpr + 'px', height: DRAW_AT[3] * k / dpr + 'px', opacity: a });
      drawingEl.classList.remove('hidden');
    } else if (!drawingEl.classList.contains('hidden')) drawingEl.classList.add('hidden');
    if (S.dlg) {
      const l = lineOf(), s = textOf(l), n = Math.floor((t - S.dlg.t0) * (l.slow ? 18 : 42));
      const face = l.who ? faceFor(l.who, n < s.length, t, l.asleep) : null;
      hud.dialog(l.who ? { ...l, text: s } : { inner: s }, n, n >= s.length, t, face, l.who === 'Aku' ? (S.name || 'Aku') : l.who, !!S.dlgLow);
    }
    if (S.fight && !S.dlg) drawFight(t);
    if (S.mode === 'end') hud.end(S.endA, S.endText);
    if (touch && (S.mode === 'play' || S.mode === 'end') && !S.menu) drawTouch(hud, touchState());
    if (S.menu) menuItems = hud.menu(S, S.cutscene);
  }
  /** what the touch controls show now: the stick while the protagonist can walk, the action button while there is
   * something to do with it (a line to read on, a thing near, the rope to pay out), the menu button always (in the
   * night's cutscene too: the way to skip it is in the menu) except over the knot, which has its own buttons */
  function touchState() {
    const play = S.mode === 'play', walk = canWalk(), near0 = walk ? near() : null;
    let label = null;
    if (play && S.fight && !S.dlg) label = T.bab2.push;
    else if (play && S.pay && !S.dlg) label = T.touchHold;
    else if (play && S.dlg && !S.dlg.auto) label = T.touchNext;
    else if (play && S.pullUI) label = T.touchPull;
    else if (near0) label = T.touchLook;
    else if (play && (S.outro || S.phoneUI)) label = T.touchNext;
    return { walk, stick: stick.id !== null && walk ? stick : null, act: !!label && !S.knot, actOn: acts.size > 0 || (S.pullUI && t0hit()), label, menu: !S.knot,
      act2: play && S.fight && !S.dlg ? { label: T.bab2.guard, on: guards.size > 0 } : null };
  }
  const t0hit = () => S.t - (S.pullUI?.hit ?? -9) < 0.15;
  /** the opening POV (Bab 1): nothing but the clear sky and the sun, its rays breathing in two held frames, two ghosts
   * of it in the eye; the eyes' focus in whole blocks (a mosaic of the picture, going finer), the glare as a wash of
   * white, the lids closing over it from above and below, warm with the light coming through them, lashes on their edges */
  const povBuf = document.createElement('canvas'), povSmall = document.createElement('canvas');
  povBuf.width = povSmall.width = VIEW_W; povBuf.height = povSmall.height = VIEW_H;
  function drawPov() {
    const P = S.pov, t = S.t - P.t0, g = hud.canvas.getContext('2d'), b = povBuf.getContext('2d'), sm = povSmall.getContext('2d');
    for (const c of [g, b, sm]) c.imageSmoothingEnabled = false;
    const swim = P.blur > 1.5, sx = swim ? Math.round(Math.sin(t * 1.6) * 2) : 0, sy = swim ? Math.round(Math.cos(t * 1.2)) : 0;
    const sky = POV.rays[Math.floor(t * 1.2) % 2];
    b.drawImage(sky, 0, 0); if (sx || sy) b.drawImage(sky, sx, sy);                  // the still copy fills the edge the swim uncovers
    b.drawImage(POV.ghost, -sx, -sy);                                                // the ghosts are in the eye: they move against the sky
    const k = Math.max(1, Math.round(P.blur));
    if (k > 1) {
      const w = Math.ceil(VIEW_W / k), h = Math.ceil(VIEW_H / k);
      sm.clearRect(0, 0, VIEW_W, VIEW_H); sm.drawImage(povBuf, 0, 0, VIEW_W, VIEW_H, 0, 0, w, h);
      g.drawImage(povSmall, 0, 0, w, h, 0, 0, w * k, h * k);
    } else g.drawImage(povBuf, 0, 0);
    if (P.glare > 0) { g.globalAlpha = Math.min(1, P.glare); g.fillStyle = '#fff8ea'; g.fillRect(0, 0, VIEW_W, VIEW_H); g.globalAlpha = 1; }
    // the lids: their edge an arc, the opening a lens round the middle of the view
    const L = P.lid, lidC = '#' + [0x06 + 0x40 * L, 0x02 + 0x14 * L, 0x03 + 0x0c * L].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
    const rimC = '#' + [0x10 + 0x6a * L, 0x06 + 0x26 * L, 0x05 + 0x14 * L].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
    const cy = VIEW_H / 2;
    for (let x = 0; x < VIEW_W; x++) {
      const e = Math.sqrt(Math.max(0, 1 - ((x - VIEW_W / 2) / 236) ** 2)), half = Math.round(P.open * 150 * e);
      const top = Math.max(0, Math.round(cy - half)), bot = Math.min(VIEW_H, Math.round(cy + half));
      if (top > 0) { g.fillStyle = lidC; g.fillRect(x, 0, 1, Math.max(0, top - 3)); g.fillStyle = rimC; g.fillRect(x, top - 3, 1, 2); g.fillStyle = '#0a0406'; g.fillRect(x, top - 1, 1, 1); if (x % 5 === 0) g.fillRect(x + 1, top, 1, 2); }
      if (bot < VIEW_H) { g.fillStyle = '#0a0406'; g.fillRect(x, bot, 1, 1); g.fillStyle = rimC; g.fillRect(x, bot + 1, 1, 2); g.fillStyle = lidC; g.fillRect(x, bot + 3, 1, VIEW_H - bot - 3); }
      if (half <= 0) { g.fillStyle = lidC; g.fillRect(x, 0, 1, VIEW_H); }
    }
  }
  /** a star of the night on Mbak Lurus that shifts a little to the left, "like someone settling in their seat" */
  function drawStar(t) {
    const s = S.b1.star, a = t - s.t0, x = Math.round(s.x - (s.k ? Math.min(3, Math.floor(Math.max(0, a - 2.5) * 2)) : 0)), y = s.y;
    const tw = (Math.floor(t * 2) & 1) ? '#fff6d8' : '#f2e6c0', on = Math.min(1, a / 1.2);
    hud.canvas.getContext('2d').globalAlpha = on; hud.rect(x, y, 1, 1, tw);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) hud.rect(x + dx, y + dy, 1, 1, '#9a9ab8');
    hud.canvas.getContext('2d').globalAlpha = 1;
  }
  /** the ceiling seen from the floor: it lets go in squares that fall, in whole px, until only the dark is left */
  function drawCeiling(dt) {
    const g = hud.canvas.getContext('2d'), k = Math.floor(dt * 60);
    g.fillStyle = '#000'; g.fillRect(0, 0, VIEW_W, VIEW_H);
    for (const b of blocks) {
      const f = k - b.at;
      if (f < 0) { g.drawImage(ceilCanvas, b.x, b.y, 4, 4, b.x, b.y, 4, 4); continue; }
      const y = b.y + Math.floor(0.5 * 0.09 * f * f);
      if (y < VIEW_H && f < 90) { g.globalAlpha = Math.max(0, 1 - f / 90); g.drawImage(ceilCanvas, b.x, b.y, 4, 4, b.x, y, 4, 4); g.globalAlpha = 1; }
    }
  }

  // ---- debug: start in a room (?scene=0..4), with a name; the state for checks ---------------------------------------
  const scene = QS.get('scene');
  if (BAB2) {
    // the Bab 2 test page: like Bab 1's, black until a beat is picked
    S.name = S.name || 'Kamu'; S.mode = 'play'; S.fade = 1; S.lock = true; wear(CASUAL); enter(5, 40); hero.visible = false;
    window.__bab2 = (from) => { snd.unlock(); co = null; S.dlg = null; S.mode = 'play'; run(B2.start(from)); };
  } else if (document.body.dataset.start === 'bab1') {
    // the Bab 1 test page: black and still until a beat is picked (the click also starts the sound)
    S.name = S.name || 'Kamu'; S.mode = 'play'; S.fade = 1; S.lock = true; wear(CASUAL); enter(4, 150); hero.visible = false;
    window.__bab1 = (from) => { snd.unlock(); co = null; S.dlg = null; run(chapterOne(from)); };
  } else if (scene !== null) {
    S.name = S.name || 'Kamu'; S.mode = 'play';
    const n = Math.max(0, Math.min(5, +scene));
    if (n >= 3) wear(CASUAL);
    if (n === 5) run(chapterOne());
    else if (n === 4) { Object.assign(S.flags, { rak: true, tudung: true, kardus: true, buku: true }); enter(3, 300); }
    else enter(n);
    if (n === 4) run(interact(room().props.find((p) => p.id === 'pena')));
  }

  // ---- the loop -------------------------------------------------------------------------------------------------------
  let acc = 0, last = performance.now(), frameNo = 0, layout = { scale: 1, off: [0, 0] };
  // performance: the game and the HUD are drawn at the art size (384 x 216) and the browser scales both canvases up
  // by a whole number of device px (image-rendering: pixelated), so the GPU never fills a full screen of px per frame
  let sized = '';
  function resize() {
    const dpr = devicePixelRatio || 1, cw = innerWidth * dpr, ch = innerHeight * dpr;
    const k = Math.max(1, Math.floor(Math.min(cw / VIEW_W, ch / VIEW_H)));
    const off = [Math.floor((cw - VIEW_W * k) / 2), Math.floor((ch - VIEW_H * k) / 2)];
    const key = `${k}|${off}|${dpr}`;
    if (key === sized) return false;
    sized = key; layout = { scale: k, off };
    if (canvas.width !== VIEW_W || canvas.height !== VIEW_H) { canvas.width = VIEW_W; canvas.height = VIEW_H; }
    for (const c of [canvas, hud.canvas]) Object.assign(c.style, { left: off[0] / dpr + 'px', top: off[1] / dpr + 'px', width: VIEW_W * k / dpr + 'px', height: VIEW_H * k / dpr + 'px' });
    return true;
  }
  function draw() {
    renderer.render(describe(frameNo++));
    renderer.present(VIEW_W, VIEW_H, false, 0.5);
    drawHud();
  }
  // a phone held upright: a notice to turn it, and the game waits (no ticks, no held keys) until it is turned
  const rotateEl = document.createElement('div');
  rotateEl.id = 'rotate'; rotateEl.className = 'hidden';
  rotateEl.innerHTML = `<div class="phone"></div><div>${T.rotate}</div><small>${T.rotateNote}</small>`;
  document.body.appendChild(rotateEl);
  let upright = false;
  function frame(now) {
    const up = touch && innerHeight > innerWidth * 1.1 && S.mode !== 'name';
    if (up !== upright) { upright = up; rotateEl.classList.toggle('hidden', !up); if (up) { releaseAll(); held.clear(); snd.pause?.(true); } else snd.pause?.(false); }
    if (upright) { last = now; acc = 0; requestAnimationFrame(frame); return; }
    const grew = resize();
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    let ticks = 0;
    acc += dt; while (acc >= STEP) { tick(); acc -= STEP; ticks++; }
    // a new picture only when the game moved on: a 120 or 144 Hz screen does not draw the same frame twice
    if (ticks || grew) draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.__prolog = {
    S, hero, get co() { return co; },
    press() { act = true; tick(); },
    hold(dir, on) { const k = dir === 'left' ? 'ArrowLeft' : 'ArrowRight'; if (on) held.add(k); else held.delete(k); },
    holdAct(on) { if (on) held.add('KeyE'); else held.delete('KeyE'); },
    holdKey(code, on) { if (on) held.add(code); else held.delete(code); },
    get b2() { return B2; },
    atlas(id) { const im = id.startsWith('hero-') ? bodies[id.slice(5)].im : npcs[id]?.char?.sprite.img; if (!im) return null; const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); return c.toDataURL(); },
    advance(sec, show = false) { const n = Math.round(sec * 60); for (let i = 0; i < n; i++) tick(); if (show) draw(); },
    go(id) { tapped(id); },
    props() { return room().props.map((q) => ({ id: q.id, x: q.x, stand: q.stand })); },
    npcs() { return room().npcs; },
  };
}

main().catch((e) => {
  console.error(e);
  const box = document.getElementById('error');
  box.textContent = 'Prolog tidak bisa dimulai: ' + e.message;
  box.classList.remove('hidden');
});

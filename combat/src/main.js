// The combat prototype: one stage fight ("Adu Peran") against Si Mapan, chapter 2. The rules are in fight.js; this file
// loads the user's own character atlases, paints the stage, and every frame describes the scene to the playground's
// effects renderer (../../playground/src/fx/renderer.js), which it reuses as it is. The HUD is drawn on top, ungraded.

import { createContext, texFromCanvas, texture } from '../../playground/src/core/gl.js';
import { cssToRgb } from '../../playground/src/core/pixel.js';
import { Character, CHARACTERS, loadImage, wardrobeLook } from '../../playground/src/world/character.js';
import { createRenderer } from '../../playground/src/fx/renderer.js';
import { createRenderer2D } from '../../playground/src/fx/renderer2d.js';
import { lookOf, valuesOf } from '../../playground/src/fx/settings.js';
import { buildStage, VIEW_W, VIEW_H, FOOT_Y, FLOOR_Y, FLAG } from './stage.js';
import { createFight, step, autopilot, spotX, STEP } from './fight.js';
import { SI_MAPAN } from './lines.js';
import { createHud } from './hud.js';
import { buildSmear } from './smear.js';

const SPRITES = new URL('../../wardrobe/sprites/', import.meta.url);   // the user's own atlases, read as they are
const QS = new URLSearchParams(location.search);

async function main() {
  const canvas = document.getElementById('view'), over = document.getElementById('hud');
  let gl = null, floatRT = false;
  if (QS.get('gl') !== '0') try { ({ gl, floatRT } = createContext(canvas)); } catch (e) { console.warn('WebGL2 unavailable, using the 2D fallback:', e.message); }
  const tex2 = gl ? (c) => texFromCanvas(gl, c) : (c) => c;
  const meta = await (await fetch(new URL('anims.json', SPRITES))).json();

  // ---- the stage and the two figures --------------------------------------------------------------------------------
  const stage = buildStage(11);
  const layers = stage.layers.map((L) => ({ ...L, tex: tex2(L.albedo), emisTex: L.emissive ? tex2(L.emissive) : null, h: L.albedo.height }));
  const propsTex = layers.find((L) => L.name === 'props').tex;
  // the look from the wardrobe when its bake holds every row the fight plays (a bake older than version 7 holds idle,
  // walk and run only: then the user's own atlas of the same body)
  const USED = ['idle', 'walk', 'talk', 'guard', 'light', 'hurt', 'defeat'];
  const hero = new Character(meta), mapan = new Character(meta);
  let key = CHARACTERS[QS.get('char')] ? QS.get('char') : CHARACTERS.wardrobe ? 'wardrobe' : 'najwa';
  let img = await loadImage(CHARACTERS[key].data ?? new URL(CHARACTERS[key].file, SPRITES).href);
  hero.add(key, img, null); hero.key = key;
  if (!hero.hasAnims(USED)) {
    console.warn(`the atlas "${key}" lacks some of ${USED.join(', ')}: open the wardrobe once to bake the look again; using the sprite's own atlas`);
    key = key === 'wardrobe' && wardrobeLook()?.sex === 'male' ? 'daffa' : 'najwa';
    img = await loadImage(new URL(CHARACTERS[key].file, SPRITES).href);
  }
  const tex = gl ? texture(gl, img.width, img.height, { data: img }) : img;
  // Si Mapan is the protagonist's own figure (a stand-in, story bible §8): the same atlas, drawn as it is, mirrored,
  // under a colder light. A costume of his own (a pressed shirt) comes later from the wardrobe.
  hero.add(key, img, tex); hero.key = key; mapan.add(key, img, tex); mapan.key = key;
  mapan.phase = 131;   // he breathes and blinks on his own time
  // the rebuttal's smear, read from the same atlas (null if the blade cannot be found: then none)
  const smear = buildSmear(img, meta), smearTex = smear ? tex2(smear.canvas) : null;
  const renderer = gl ? createRenderer(gl, floatRT, VIEW_W, VIEW_H) : createRenderer2D(canvas, VIEW_W, VIEW_H);
  const hud = createHud(VIEW_W, VIEW_H), og = over.getContext('2d');

  // ---- the look: the dark-fantasy preset, with the campfire, moon and weather taken out (the stage has its own lights)
  const look = lookOf('fantasy'), values = valuesOf('fantasy');
  Object.assign(values, { rain: false, embers: false, fireflies: false, leaves: false, dust: false, godraysOn: false, fog: 0.45, vignette: 0.8, charKey: 0.85, rim: 1.2 });
  const rgb = (c) => cssToRgb(c);
  const AMB = rgb('#6a5c7a').map((c) => c * 0.85), WASH = [0.34, 0.25, 0.3], SPOT = [1.25, 1.1, 0.86], FOOT = [0.55, 0.36, 0.16], COLD = [0.34, 0.46, 0.78];
  const grade = { lift: look.lift, gamma: look.gamma, gain: look.gain, splitS: rgb(look.split.shadows), splitH: rgb(look.split.highlights), splitAmt: look.split.amount, tint: look.tint };

  // ---- the fight ---------------------------------------------------------------------------------------------------
  const truth = QS.get('truth') === '1', seed = +(QS.get('seed') ?? 1), demo = QS.get('demo') === '1' || QS.has('t');
  let S = createFight({ anims: meta.anims, cast: SI_MAPAN, seed, truth });
  let shake = 0, paused = false, lastReflect = -9;
  const FLASH = [1.75, 1.7, 1.65], GOLD = [1.45, 1.3, 0.85];   // the albedo multiplied for a few ticks: a hit, a reflect

  // ---- input: held keys, and presses kept until the next tick reads them --------------------------------------------
  const held = new Set(), pressed = new Set();
  const K = { left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], attack: ['KeyJ', 'KeyZ'], guard: ['KeyK', 'KeyX'], special: ['KeyL', 'KeyC'] };
  const any = (list, set) => list.some((k) => set.has(k));
  addEventListener('keydown', (e) => {
    if (!e.repeat) pressed.add(e.code);
    held.add(e.code);
    if (e.code === 'KeyR') { S = createFight({ anims: meta.anims, cast: SI_MAPAN, seed: seed + Math.floor(performance.now()) % 997, truth }); shake = 0; }
    if (e.code === 'KeyP' || e.code === 'Escape') paused = !paused;
    if (e.code === 'KeyF') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); }
    if (['ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  });
  addEventListener('keyup', (e) => held.delete(e.code));
  addEventListener('blur', () => held.clear());
  function readInput() {
    if (demo) return autopilot(S);
    const inp = { left: any(K.left, held), right: any(K.right, held), guard: any(K.guard, held), guardPressed: any(K.guard, pressed), attackPressed: any(K.attack, pressed), specialPressed: any(K.special, pressed) };
    pressed.clear();
    return inp;
  }

  // ---- the frame description ----------------------------------------------------------------------------------------
  const motes = new Float32Array(6 * 60);
  function describe(t, frameNo) {
    const sx = shake > 0 ? Math.round(Math.sin(t * 90) * shake) : 0;
    const spot = spotX(t), P = S.player, F = S.foe;
    const sprites = [];
    const lay = (L) => sprites.push({ tex: L.tex, emis: L.emisTex, src: [0, 0, VIEW_W, L.h], dst: [sx, L.y, VIEW_W, L.h], depth: L.depth, flag: L.flag });
    for (const L of layers) if (!L.front) lay(L);
    // a figure: the cell its animation shows now (animator.js), and what lives on top of the user's px without
    // touching them: a recoil in whole px and a 3-tick flash when hit (the albedo multiplied), a gold flash on a
    // reflect, the smear of a rebuttal behind the body
    const fig = (c, a, tint) => {
      c.x = a.x; c.facing = a.facing; c.anim = a.anim; c.t = t - a.at;
      const fr = c.frame(), r = c.rect(0, FOOT_Y), s = c.sprite, k = Math.floor((t - a.at) * 60 + 1e-6);
      let dx = 0;
      if (a.anim === 'hurt') { dx = -a.facing * [2, 3, 2, 1][fr.step]; if (k < 3) tint = FLASH; }
      if (a === P && t - lastReflect < 5 / 60) tint = GOLD;
      if (a.anim === 'light' && smear && smear.cells[fr.sx / fr.sw] !== undefined) {
        const cx = smear.cells[fr.sx / fr.sw] * fr.sw;
        sprites.push({ tex: smearTex, emis: smearTex, src: [cx, 0, fr.sw, fr.sh], dst: [r.x + sx, r.y, r.w, r.h], flip: a.facing < 0, depth: 0.19, flag: FLAG.world });
      }
      sprites.push({ tex: s.tex, src: [fr.sx, fr.sy, fr.sw, fr.sh], dst: [r.x + dx + sx, r.y, r.w, r.h], flip: a.facing < 0, depth: 0.19, flag: FLAG.character, tint });
      return { tex: s.tex, src: [fr.sx, fr.sy, fr.sw, s.footRow + 1], foot: [Math.round(a.x) + dx + sx, FOOT_Y], size: [fr.sw, s.footRow + 1], flip: a.facing < 0, contact: 14 };
    };
    const casters = [];
    if (!F.gone) casters.push(fig(mapan, F, [0.86, 0.92, 1.04]));
    casters.push(fig(hero, P, undefined));
    for (const L of layers) if (L.front) lay(L);
    for (const c of stage.casters) casters.push({ tex: propsTex, src: [c.x0, c.top, c.x1 - c.x0, c.foot - c.top], foot: [Math.round((c.x0 + c.x1) / 2) + sx, c.foot], size: [c.x1 - c.x0, c.foot - c.top], contact: 8 });

    // light: the spotlight from the flies, the footlights along the apron, a cold edge behind the stand-in
    const lights = [{ x: spot + sx, y: FOOT_Y - 26, z: 60, color: SPOT, radius: 86, channel: 0 }];
    lights.push({ x: VIEW_W / 2 + sx, y: 30, z: 90, color: WASH, radius: 250, channel: 2 });   // a dim wash from the flies: the house is dark, the stage is not
    for (const fx of stage.footlights) lights.push({ x: fx + sx, y: 205, z: 6, color: FOOT, radius: 52, channel: 2 });
    if (!F.gone) lights.push({ x: F.x - F.facing * 18 + sx, y: FOOT_Y - 40, z: 10, color: COLD, radius: 44, channel: 2 });
    // dust caught in the spotlight's cone (a pure function of time, so a still at ?t= is the same every time)
    let n = 0;
    for (let i = 0; i < 60; i++) {
      const y = ((i * 37.3 + t * (4 + (i % 5))) % 160) + 22, half = (y - 10) * 0.42;
      const x = spot + (((i * 0.6180339) % 1) * 2 - 1) * half + Math.sin(t * 0.7 + i) * 3;
      const b = 0.35 + 0.25 * ((i * 7) % 3);
      motes.set([Math.floor(x) + 0.5 + sx, Math.floor(y) + 0.5, 0.62 * b, 0.56 * b, 0.44 * b, 0], n); n += 6;
    }
    return {
      res: [VIEW_W, VIEW_H], time: t, frame: frameNo, camX: 0, values, lightingOn: true,
      sky: { top: [0.02, 0.02, 0.03], mid: [0.04, 0.03, 0.05], hor: [0.06, 0.04, 0.06], bodyCol: [1, 1, 1], body: [0, 0, 1, 0], stars: 0 },
      sprites, solidPoints: new Float32Array(0), points: motes.subarray(0, n),
      casters, shadowLights: [{ x: spot + sx, y: 40, z: 150, radius: 260, channel: 0, strength: 0.9 }], sunShadow: null,
      lights, ambient: AMB.map((c) => c * values.ambient), sun: [0, 0, 0], sunDir: [0, -1],
      shadowAmt: values.shadow, rim: values.rim, rimOn: values.rimLight,
      charKey: { pos: [P.x + P.facing * 12 + sx, FOOT_Y - 26, 32, values.charKey], color: P.inSpot ? [1.0, 0.86, 0.62] : [0.62, 0.52, 0.42] },
      godSun: null, godCol: [0, 0, 0], emisGain: 1.0,
      vol: { lamp: [spot + sx, 8, 0.9, 0], lampCol: SPOT.map((c) => c * 0.8), win: [0, 0, 0, 0], winCol: [0, 0, 0, 0] },
      groundY: FLOOR_Y, fogCol: rgb('#1c1420'), mist: 0.35, grade,
    };
  }

  // ---- loop: a fixed 1/60 s tick, one render per display frame after a tick ----------------------------------------
  let acc = 0, last = performance.now(), frameNo = 0, layout = { scale: 1, off: [0, 0] };
  const fixedT = QS.has('t');
  function tick() {
    if (paused) return;
    step(S, readInput(), STEP);
    for (const e of S.events) {
      if (e === 'hit' || e === 'ownHit' || e === 'reflectHit') shake = e === 'hit' ? 2 : 1.5;
      if (e === 'reflect') lastReflect = S.t;
    }
    shake = Math.max(0, shake - STEP * 8);
  }
  if (fixedT) { const end = +QS.get('t'); while (S.t < end) tick(); }
  function resize() {
    const w = Math.floor(canvas.clientWidth * devicePixelRatio), h = Math.floor(canvas.clientHeight * devicePixelRatio);
    let changed = false;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; changed = true; }
    if (over.width !== w || over.height !== h) { over.width = w; over.height = h; changed = true; }
    return changed;
  }
  function frame(now) {
    const resized = resize();
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    let ticked = false;
    if (!fixedT) { acc += dt; while (acc >= STEP) { tick(); acc -= STEP; ticked = true; } }
    if (ticked || fixedT || resized || frameNo === 0 || paused) {
      renderer.render(describe(S.t, frameNo++));
      layout = renderer.present(canvas.width, canvas.height, false, 0.5);
      og.imageSmoothingEnabled = false;
      og.clearRect(0, 0, over.width, over.height);
      og.drawImage(hud.draw(S, { paused }), layout.off[0], layout.off[1], VIEW_W * layout.scale, VIEW_H * layout.scale);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.__combat = { get state() { return S; }, renderer };
}

main().catch((e) => {
  console.error(e);
  const box = document.getElementById('error');
  box.textContent = 'The combat prototype could not start: ' + e.message;
  box.classList.remove('hidden');
});

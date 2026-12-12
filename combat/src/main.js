// The boss fight prototype. The rules are in fight.js and the bosses in bosses.js; this file loads the user's own
// character atlases, takes one screen of the playground's night world as the arena, and every frame describes the
// scene to the playground's effects renderer (../../playground/src/fx/renderer.js), reused as it is. The HUD is drawn
// on top, ungraded. The user's sprites are drawn as they are: mirrored, and their albedo multiplied (a tint, a flash).

import { createContext, texFromCanvas, texture } from '../../playground/src/core/gl.js';
import { cssToRgb } from '../../playground/src/core/pixel.js';
import { buildWorld, VIEW_W, VIEW_H, FOOT_Y, FLAG } from '../../playground/src/world/environment.js';
import { Character, CHARACTERS, loadImage, wardrobeLook } from '../../playground/src/world/character.js';
import { Particles } from '../../playground/src/world/particles.js';
import { createRenderer } from '../../playground/src/fx/renderer.js';
import { createRenderer2D } from '../../playground/src/fx/renderer2d.js';
import { lookOf, valuesOf } from '../../playground/src/fx/settings.js';
import { createFight, step, autopilot, STEP } from './fight.js';
import { BOSSES } from './bosses.js';
import { createHud } from './hud.js';
import { buildSmear } from './smear.js';

const SPRITES = new URL('../../wardrobe/sprites/', import.meta.url);         // the user's own atlases, read as they are
const CHARS = new URL('../../assets/characters/', import.meta.url);          // and their disguises, for the bosses
const QS = new URLSearchParams(location.search);
const CAM = 700;   // the arena: one screen of the playground's world, the campfire left of its middle

/** a bolt: a short streak, hot at its head, in whole px (computed, not a bitmap) */
function paintBolt() {
  const c = document.createElement('canvas'); c.width = 12; c.height = 5;
  const g = c.getContext('2d'), put = (x, y, w, col) => { g.fillStyle = col; g.fillRect(x, y, w, 1); };
  put(0, 2, 4, '#7a2030'); put(3, 1, 5, '#c83a40'); put(3, 3, 5, '#c83a40'); put(4, 2, 6, '#ff9a70'); put(8, 1, 3, '#ffd0a0'); put(8, 3, 3, '#ffd0a0'); put(9, 2, 3, '#fff4e0');
  return c;
}

async function main() {
  const canvas = document.getElementById('view'), over = document.getElementById('hud');
  let gl = null, floatRT = false;
  if (QS.get('gl') !== '0') try { ({ gl, floatRT } = createContext(canvas)); } catch (e) { console.warn('WebGL2 unavailable, using the 2D fallback:', e.message); }
  const tex2 = gl ? (c) => texFromCanvas(gl, c) : (c) => c;
  const texImg = (img) => (gl ? texture(gl, img.width, img.height, { data: img }) : img);
  const meta = await (await fetch(new URL('anims.json', SPRITES))).json();

  // ---- the arena: the playground's world, held still ---------------------------------------------------------------
  const world = buildWorld(7);
  const layers = world.layers.map((L) => ({ ...L, tex: tex2(L.albedo), emisTex: L.emissive ? tex2(L.emissive) : null, h: L.albedo.height }));
  const objectsTex = layers.find((L) => L.name === 'objects').tex;
  const flameTex = tex2(world.flames.canvas), boltTex = tex2(paintBolt());
  const particles = new Particles(world, { w: VIEW_W, h: VIEW_H });

  // ---- the hero: the wardrobe's look when its bake holds every row the fight plays, else the user's own atlas --------
  const USED = ['idle', 'walk', 'guard', 'light', 'hurt', 'defeat'];
  const hero = new Character(meta);
  let key = CHARACTERS[QS.get('char')] ? QS.get('char') : CHARACTERS.wardrobe ? 'wardrobe' : 'najwa';
  let img = await loadImage(CHARACTERS[key].data ?? new URL(CHARACTERS[key].file, SPRITES).href);
  hero.add(key, img, null); hero.key = key;
  if (!hero.hasAnims(USED)) {
    console.warn(`the atlas "${key}" lacks some of ${USED.join(', ')}: open the wardrobe once to bake the look again; using the sprite's own atlas`);
    key = key === 'wardrobe' && wardrobeLook()?.sex === 'male' ? 'daffa' : 'najwa';
    img = await loadImage(new URL(CHARACTERS[key].file, SPRITES).href);
  }
  hero.add(key, img, texImg(img)); hero.key = key;
  const heroSmear = buildSmear(img, meta), heroSmearTex = heroSmear ? tex2(heroSmear.canvas) : null;

  // ---- the bosses: each the user's own atlas of a disguise, loaded when it is first fought -------------------------
  const bossFig = new Character(meta); bossFig.phase = 131;   // he breathes and blinks on his own time
  const bossArt = new Map();
  async function loadBoss(B) {
    if (!bossArt.has(B.id)) {
      const bi = await loadImage(new URL(B.atlas, CHARS).href), sm = buildSmear(bi, meta);
      bossFig.add(B.id, bi, texImg(bi));
      bossArt.set(B.id, { smear: sm, smearTex: sm ? tex2(sm.canvas) : null });
    }
    bossFig.key = B.id;
    return bossArt.get(B.id);
  }

  const renderer = gl ? createRenderer(gl, floatRT, VIEW_W, VIEW_H) : createRenderer2D(canvas, VIEW_W, VIEW_H);
  const hud = createHud(VIEW_W, VIEW_H), og = over.getContext('2d');

  // ---- the look: the dark-fantasy preset, as the playground shows it --------------------------------------------------
  const L = lookOf('fantasy'), v = valuesOf('fantasy');
  Object.assign(v, { rain: false, leaves: false, godraysOn: false });
  const rgb = (c) => cssToRgb(c);
  const grade = { lift: L.lift, gamma: L.gamma, gain: L.gain, splitS: rgb(L.split.shadows), splitH: rgb(L.split.highlights), splitAmt: L.split.amount, tint: L.tint };
  const flick = (t) => { const k = Math.floor(t * 12); const h = (Math.sin(k * 127.1) * 43758.5453) % 1; return 0.86 + 0.07 * Math.sin(t * 7.3) + 0.05 * Math.sin(t * 13.7 + 1.1) + 0.06 * Math.abs(h); };

  // ---- the fight ---------------------------------------------------------------------------------------------------
  const seed = +(QS.get('seed') ?? 1), demo = QS.get('demo') === '1' || QS.has('t');
  let bossN = Math.max(0, Math.min(BOSSES.length - 1, (+(QS.get('boss') ?? 1) || 1) - 1));
  let art = await loadBoss(BOSSES[bossN]);
  let S = createFight({ anims: meta.anims, boss: BOSSES[bossN], seed });
  let shake = 0, paused = false, lastBlock = -9, lastSlam = { x: 0, t: -9 };
  const FLASH = [1.75, 1.7, 1.65], GOLD = [1.45, 1.3, 0.85], WARN = [1.55, 0.92, 0.88];   // the albedo multiplied for a few ticks
  async function start(n, s = seed) {
    bossN = n; art = await loadBoss(BOSSES[n]);
    S = createFight({ anims: meta.anims, boss: BOSSES[n], seed: s }); shake = 0; lastBlock = -9; lastSlam = { x: 0, t: -9 };
  }

  // ---- input: held keys, and presses kept until the next tick reads them --------------------------------------------
  const held = new Set(), pressed = new Set();
  const K = { left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], attack: ['KeyJ', 'KeyZ'], guard: ['KeyK', 'KeyX'] };
  const any = (list, set) => list.some((k) => set.has(k));
  addEventListener('keydown', (e) => {
    if (!e.repeat) pressed.add(e.code);
    held.add(e.code);
    if (e.code === 'KeyR') start(bossN, seed + Math.floor(performance.now()) % 997);
    if (e.code === 'KeyN' && S.result === 'win' && bossN + 1 < BOSSES.length) start(bossN + 1);
    if (e.code === 'KeyP' || e.code === 'Escape') paused = !paused;
    if (e.code === 'KeyF') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); }
    if (['ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  });
  addEventListener('keyup', (e) => held.delete(e.code));
  addEventListener('blur', () => held.clear());
  function readInput() {
    if (demo) return autopilot(S);
    const inp = { left: any(K.left, held), right: any(K.right, held), guard: any(K.guard, held), attackPressed: any(K.attack, pressed) };
    pressed.clear();
    return inp;
  }

  // ---- the frame description ----------------------------------------------------------------------------------------
  function describe(t, frameNo) {
    const sx = shake > 0 ? Math.round(Math.sin(t * 90) * shake) : 0, cam = CAM - sx;
    const P = S.player, F = S.foe, fl = flick(t), k = Math.floor(t * 60 + 1e-6);
    const sprites = [], casters = [];
    const lay = (Ly) => ({ tex: Ly.tex, emis: Ly.emisTex, src: [Math.round(cam * Ly.parallax + (Ly.drift ? t * Ly.drift : 0)), 0, VIEW_W, Ly.h], dst: [0, Ly.y, VIEW_W, Ly.h], depth: Ly.depth, flag: Ly.flag, sway: Ly.sway ?? 0, phase: Ly.parallax * 3 });
    for (const Ly of layers) if (!Ly.front) sprites.push(lay(Ly));
    const fw = world.flames.fw, fh = world.flames.fh, ff = Math.floor(t * 11) % world.flames.frames;
    sprites.push({ tex: flameTex, emis: flameTex, src: [ff * fw, 0, fw, fh], dst: [world.fire.x - cam - fw / 2, world.fire.y - fh + 1, fw, fh], depth: 0.2, flag: FLAG.world });

    // a figure: the cell its animation shows now (animator.js), and on top of the user's px without touching them: a
    // recoil in whole px and a flash when hit, a gold flash on a block, a red pulse while the boss winds up, the smear
    const fig = (c, a, tint, sm, isHero) => {
      c.x = a.x + CAM - cam; c.facing = a.facing; c.anim = a.anim; c.t = t - a.at;
      const fr = c.frame(), r = c.rect(0, FOOT_Y), s = c.sprite, into = Math.floor((t - a.at) * 60 + 1e-6);
      let dx = 0;
      if (a.anim === 'hurt') { dx = -a.facing * [2, 3, 2, 1][fr.step]; if (into < 3) tint = FLASH; }
      if (isHero && t - lastBlock < 5 / 60) tint = GOLD;
      if (!isHero && a.move?.stage === 'tell' && (k >> 2) % 2 === 0) tint = WARN;
      if (!isHero && a.anim === 'hurt' && into < 3) tint = FLASH;
      if (a.anim === 'light' && sm && sm.smear && sm.smear.cells[fr.sx / fr.sw] !== undefined) {
        const cx = sm.smear.cells[fr.sx / fr.sw] * fr.sw;
        sprites.push({ tex: sm.tex, emis: sm.tex, src: [cx, 0, fr.sw, fr.sh], dst: [r.x, r.y, r.w, r.h], flip: a.facing < 0, depth: 0.19, flag: FLAG.world });
      }
      sprites.push({ tex: s.tex, src: [fr.sx, fr.sy, fr.sw, fr.sh], dst: [r.x + dx, r.y, r.w, r.h], flip: a.facing < 0, depth: 0.19, flag: FLAG.character, tint });
      casters.push({ tex: s.tex, src: [fr.sx, fr.sy, fr.sw, s.footRow + 1], foot: [Math.round(a.x) + dx + CAM - cam, FOOT_Y], size: [fr.sw, s.footRow + 1], flip: a.facing < 0, contact: 14 });
    };
    fig(bossFig, F, S.boss.tint, { smear: art.smear, tex: art.smearTex }, false);
    fig(hero, P, undefined, { smear: heroSmear, tex: heroSmearTex }, true);
    // the bolts: a streak at chest height, flying the way it goes
    for (const b of S.shots) if (!b.pop) sprites.push({ tex: boltTex, emis: boltTex, src: [0, 0, 12, 5], dst: [Math.round(b.x) - 6 + CAM - cam, Math.round(b.y) - 2, 12, 5], flip: b.vx < 0, depth: 0.18, flag: FLAG.world });
    for (const Ly of layers) if (Ly.front) sprites.push(lay(Ly));
    for (const c of world.casters) {
      const cx = (c.x0 + c.x1) / 2 - cam; if (cx < -200 || cx > VIEW_W + 200) continue;
      casters.push({ tex: objectsTex, src: [c.x0, c.top, c.x1 - c.x0, c.foot - c.top], foot: [Math.round(cx), c.foot], size: [c.x1 - c.x0, c.foot - c.top], contact: c.kind === 'tree' ? 12 : 8 });
    }

    // light: the campfire, the moon, each bolt its own small light, a burst where a slam lands
    const fx = world.fire.x - cam, fy = world.fire.y - 5, fireS = L.fire.strength;
    const lights = [{ x: fx, y: fy, z: 14, color: rgb(L.fire.color).map((c) => c * fireS * 1.5 * fl), radius: Math.round(100 * v.radius * (0.97 + (fl - 0.9) * 0.4)), channel: 0 }];
    lights.push({ x: 330 + sx, y: 60, z: 90, color: [0.2, 0.24, 0.4], radius: 230, channel: 1 });   // the moon's cold fill on the far side
    for (const b of S.shots) if (!b.pop) lights.push({ x: b.x + CAM - cam, y: b.y, z: 8, color: [1.1, 0.42, 0.3], radius: 34, channel: 2 });
    if (t - lastSlam.t < 0.25) { const a = 1 - (t - lastSlam.t) / 0.25; lights.push({ x: lastSlam.x + CAM - cam, y: FOOT_Y - 4, z: 6, color: [1.4 * a, 0.7 * a, 0.4 * a], radius: 50, channel: 2 }); }
    for (const f of particles.lights) lights.push({ x: f.x - cam, y: f.y, color: [0.55 * f.b, 0.75 * f.b, 0.3 * f.b], radius: Math.round(13 * v.radius), channel: 2 });
    const body = L.body, sunStr = L.sunLight.strength, bodyPx = [body.x * VIEW_W, body.y * VIEW_H];
    const toSun = [bodyPx[0] - P.x, bodyPx[1] - (FOOT_Y - 20)], tl = Math.hypot(...toSun) || 1;
    const pts = particles.build(cam, v, { rainRGB: rgb(L.rain) });
    const warm = rgb(L.fire.color).map((c, i) => (c * 0.75 + [1, 0.78, 0.52][i] * 0.25) * 0.95 * (0.94 + (fl - 0.9) * 0.6));
    return {
      res: [VIEW_W, VIEW_H], time: t, frame: frameNo, camX: cam, values: v, lightingOn: true,
      sky: { top: rgb(L.sky[0]), mid: rgb(L.sky[1]), hor: rgb(L.sky[2]), bodyCol: rgb(body.color), body: [bodyPx[0], bodyPx[1], body.size ?? 7, 2], stars: L.stars ?? 0 },
      sprites, solidPoints: pts.solid, points: pts.add,
      casters, shadowLights: [{ x: fx, y: fy, z: 16, radius: 120 * v.radius, channel: 0, strength: Math.min(1, fireS) }], sunShadow: { shear: Math.max(-1.8, Math.min(1.8, (0.5 - body.x) * 3.2)), strength: Math.min(1, sunStr * 2.4) },
      lights, ambient: rgb(L.ambient).map((c) => c * v.ambient), sun: rgb(L.sunLight.color).map((c) => c * sunStr * v.ambient), sunDir: [toSun[0] / tl, toSun[1] / tl],
      shadowAmt: v.shadow, rim: v.rim, rimOn: v.rimLight,
      charKey: { pos: [P.x + P.facing * 13, FOOT_Y - 24, 30, Math.min(1, v.charKey)], color: warm },
      godSun: null, godCol: [0, 0, 0], emisGain: L.emissive,
      vol: { lamp: [-999, 0, 0, 0], lampCol: [0, 0, 0], win: [0, 0, 0, 0], winCol: [0, 0, 0, 0] },
      groundY: world.groundTop, fogCol: rgb(L.fog), mist: L.mist, grade,
    };
  }

  // ---- loop: a fixed 1/60 s tick, one render per display frame after a tick ----------------------------------------
  let acc = 0, last = performance.now(), frameNo = 0, layout = { scale: 1, off: [0, 0] };
  const fixedT = QS.has('t');
  function tick() {
    if (paused) return;
    step(S, readInput(), STEP);
    particles.update(STEP, S.t, CAM, { ...v, fireOn: true });
    for (const e of S.events) {
      if (e === 'hit') shake = 2;
      if (e === 'bossHit') shake = Math.max(shake, 1);
      if (e === 'block') lastBlock = S.t;
      if (e === 'slam') { shake = 3; lastSlam = { x: S.player.x, t: S.t }; }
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
      og.drawImage(hud.draw(S, { paused, n: bossN + 1, last: bossN + 1 >= BOSSES.length }), layout.off[0], layout.off[1], VIEW_W * layout.scale, VIEW_H * layout.scale);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.__combat = { get state() { return S; }, renderer, start };
}

main().catch((e) => {
  console.error(e);
  const box = document.getElementById('error');
  box.textContent = 'The combat prototype could not start: ' + e.message;
  box.classList.remove('hidden');
});

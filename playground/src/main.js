// The playground: loads the user's character atlases, paints the placeholder world, and every frame describes the
// scene to the effects renderer (src/fx/renderer.js). Settings live in one plain object, edited by the panel.

import { createContext, texFromCanvas, texture } from './core/gl.js';
import { cssToRgb } from './core/pixel.js';
import { buildWorld, VIEW_W, VIEW_H, WORLD_W, FOOT_Y, FLAG } from './world/environment.js';
import { Character, CHARACTERS, loadImage } from './world/character.js';
import { Particles } from './world/particles.js';
import { createRenderer } from './fx/renderer.js';
import { createRenderer2D } from './fx/renderer2d.js';
import { lookOf, valuesOf, defaultValues, PRESETS, PRESET_ORDER } from './fx/settings.js';
import { createPanel } from './ui/panel.js';

const SPRITES = new URL('../../wardrobe/sprites/', import.meta.url);   // the user's own atlases, read as they are
const QS = new URLSearchParams(location.search);

async function main() {
  const canvas = document.getElementById('view');
  // WebGL2 when the browser has it; else the same frame composed on the CPU in a 2D canvas (fx/renderer2d.js)
  let gl = null, floatRT = false;
  if (QS.get('gl') !== '0') try { ({ gl, floatRT } = createContext(canvas)); } catch (e) { console.warn('WebGL2 unavailable, using the 2D fallback:', e.message); }
  const tex2 = gl ? (c) => texFromCanvas(gl, c) : (c) => c;
  const meta = await (await fetch(new URL('anims.json', SPRITES))).json();

  // ---- world and character ----------------------------------------------------------------------------------------
  const world = buildWorld(7);
  const layerTex = world.layers.map((L) => ({ ...L, tex: tex2(L.albedo), emisTex: L.emissive ? tex2(L.emissive) : null, h: L.albedo.height }));
  const objectsTex = layerTex.find((L) => L.name === 'objects').tex;
  const flameTex = tex2(world.flames.canvas);
  const hero = new Character(meta);
  const loadChar = async (key) => {
    if (hero.sprites.has(key)) return;
    const C = CHARACTERS[key], img = await loadImage(C.data ?? new URL(C.file, SPRITES).href);
    hero.add(key, img, gl ? texture(gl, img.width, img.height, { data: img }) : img);
  };
  const startChar = CHARACTERS[QS.get('char')] ? QS.get('char') : CHARACTERS.wardrobe ? 'wardrobe' : 'najwa';
  await loadChar(startChar); hero.key = startChar;
  hero.x = +(QS.get('x') ?? 560);
  const particles = new Particles(world, { w: VIEW_W, h: VIEW_H });
  const renderer = gl ? createRenderer(gl, floatRT, VIEW_W, VIEW_H) : createRenderer2D(canvas, VIEW_W, VIEW_H);

  // ---- settings state -----------------------------------------------------------------------------------------------
  const startPreset = PRESETS[QS.get('preset')] ? QS.get('preset') : 'night';
  const state = { preset: startPreset, look: lookOf(startPreset), values: valuesOf(startPreset), compare: QS.get('compare') === '1', split: 0.5, character: startChar };
  const STORE = 'pixel-vfx-playground/v1';
  if (!QS.get('preset')) try { const s = JSON.parse(localStorage.getItem(STORE)); if (s) applySettings(s, false); } catch { /* none saved */ }

  function applySettings(s, announce = true) {
    if (s.preset && PRESETS[s.preset]) state.preset = s.preset;
    state.look = lookOf(state.preset); if (s.look) deepMerge(state.look, s.look);
    state.values = { ...valuesOf(state.preset), ...(s.values ?? {}) };
    if (announce) panel?.message('Settings imported.');
  }
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(settingsJSON())); } catch { /* private mode */ } };
  const settingsJSON = () => ({ app: 'pixel-vfx-playground', version: 1, preset: state.preset, values: state.values, look: state.look });

  // ---- panel --------------------------------------------------------------------------------------------------------
  const ui = document.getElementById('panel'), showBtn = document.getElementById('show-panel');
  let panel = null;
  const api = {
    onChange: () => { save(); },
    applyPreset(name) { state.preset = name; state.look = lookOf(name); state.values = valuesOf(name); panel.sync(); save(); },
    resetPreset() { api.applyPreset(state.preset); panel.message('Back to the preset.'); },
    resetAll() { state.preset = 'natural'; state.look = lookOf('natural'); state.values = defaultValues(); panel.sync(); save(); panel.message('All settings at their defaults.'); },
    exportJSON() {
      const blob = new Blob([JSON.stringify(settingsJSON(), null, 2)], { type: 'application/json' });
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `vfx-${state.preset}.json` });
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
    async copyJSON() { try { await navigator.clipboard.writeText(JSON.stringify(settingsJSON(), null, 2)); panel.message('Copied to the clipboard.'); } catch { panel.message('Clipboard not available: use Export.'); } },
    importJSON(text) {
      try { const s = JSON.parse(text); if (typeof s !== 'object' || !s) throw new Error('not an object'); applySettings(s); panel.sync(); save(); }
      catch (e) { panel.message('Could not read that JSON: ' + e.message); }
    },
    fullscreen() { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); },
    togglePanel(show) { const on = show ?? ui.classList.contains('hidden'); ui.classList.toggle('hidden', !on); showBtn.classList.toggle('hidden', on); document.body.classList.toggle('panel-open', on); },
    async setCharacter(key) { state.character = key; await loadChar(key); hero.key = key; },
  };
  panel = createPanel(ui, state, api);
  document.body.classList.add('panel-open');
  showBtn.addEventListener('click', () => api.togglePanel(true));
  if (QS.get('panel') === '0') api.togglePanel(false);

  // ---- input --------------------------------------------------------------------------------------------------------
  const keys = new Set();
  addEventListener('keydown', (e) => {
    if (e.target.closest?.('input, textarea, select')) return;
    keys.add(e.code);
    const n = +e.key; if (n >= 1 && n <= 9) api.applyPreset(PRESET_ORDER[n - 1]);
    if (e.code === 'KeyC') { state.compare = !state.compare; panel.sync(); }
    if (e.code === 'KeyH') api.togglePanel();
    if (e.code === 'KeyF') api.fullscreen();
    if (e.code === 'KeyR') api.resetPreset();
    if (['ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());
  // drag the compare divider on the picture
  let layout = { scale: 1, off: [0, 0] }, dragging = false;
  const artX = (e) => ((e.clientX * devicePixelRatio) - layout.off[0]) / layout.scale / VIEW_W;
  canvas.addEventListener('pointerdown', (e) => { if (!state.compare) return; if (Math.abs(artX(e) - state.split) < 0.04) { dragging = true; canvas.setPointerCapture(e.pointerId); } });
  canvas.addEventListener('pointermove', (e) => { if (dragging) { state.split = Math.max(0, Math.min(1, artX(e))); panel.sync(); } });
  canvas.addEventListener('pointerup', () => { dragging = false; });

  // ---- the frame ----------------------------------------------------------------------------------------------------
  let camX = Math.max(0, Math.min(WORLD_W - VIEW_W, hero.x - VIEW_W / 2)), camF = camX;
  const flick = (t) => { const k = Math.floor(t * 12); const h = (Math.sin(k * 127.1) * 43758.5453) % 1; return 0.86 + 0.07 * Math.sin(t * 7.3) + 0.05 * Math.sin(t * 13.7 + 1.1) + 0.06 * Math.abs(h); };

  // a preset's colours are css strings: each is parsed once, not every frame
  const rgbCache = new Map();
  const rgbOf = (c) => { let v = rgbCache.get(c); if (!v) { v = cssToRgb(c); rgbCache.set(c, v); } return v; };

  function describe(t, frameNo) {
    const v = state.values, L = state.look, cam = Math.round(camX);
    const rgb = rgbOf;
    const lightingOn = !!v.lighting;
    const fl = v.flicker ? flick(t) : 1;
    // sprites: the layers back to front, the flames and the character on the play plane
    const sprites = [];
    for (const Ly of layerTex) {
      if (Ly.front) continue;
      sprites.push(layerSprite(Ly, cam, t, L));
    }
    const fw = world.flames.fw, fh = world.flames.fh, ff = Math.floor(t * 11) % world.flames.frames;
    sprites.push({ tex: flameTex, emis: flameTex, src: [ff * fw, 0, fw, fh], dst: [world.fire.x - cam - fw / 2, world.fire.y - fh + 1, fw, fh], depth: 0.2, flag: FLAG.world });
    const fr = hero.frame(), hr = hero.rect(cam, FOOT_Y), sp = hero.sprite;
    sprites.push({ tex: sp.tex, src: [fr.sx, fr.sy, fr.sw, fr.sh], dst: [hr.x, hr.y, hr.w, hr.h], flip: hero.facing < 0, depth: 0.19, flag: FLAG.character });
    for (const Ly of layerTex) if (Ly.front) sprites.push(layerSprite(Ly, cam, t, L));

    // light
    const radius = v.radius;
    const fireS = L.fire.strength, lampS = L.lamp.strength, winS = L.window.strength;
    const fx = world.fire.x - cam, fy = world.fire.y - 5;
    const lights = [];
    if (fireS > 0) lights.push({ x: fx, y: fy, z: 14, color: rgb(L.fire.color).map((c) => c * fireS * 1.5 * fl), radius: Math.round(100 * radius * (0.97 + (fl - 0.9) * 0.4)), channel: 0 });
    if (lampS > 0) lights.push({ x: world.lamp.x - cam, y: world.lamp.y, z: FOOT_Y - world.lamp.y, color: rgb(L.lamp.color).map((c) => c * lampS * 1.3), radius: Math.round(118 * radius), channel: 1 });
    const W0 = world.window;
    if (winS > 0) lights.push({ x: (W0.x0 + W0.x1) / 2 - cam, y: W0.y1 + 8, z: 20, color: rgb(L.window.color).map((c) => c * winS * 0.85), radius: Math.round(74 * radius), channel: 2 });
    for (const f of particles.lights) lights.push({ x: f.x - cam, y: f.y, color: [0.55 * f.b, 0.75 * f.b, 0.3 * f.b], radius: Math.round(13 * radius), channel: 2 });

    const body = L.body, kind = body.kind === 'sun' ? 1 : body.kind === 'moon' ? 2 : 0;
    const sunStr = kind ? L.sunLight.strength : 0;
    const bodyPx = [body.x * VIEW_W, body.y * VIEW_H];
    const toSun = [bodyPx[0] - (hero.x - cam), bodyPx[1] - (FOOT_Y - 20)], tl = Math.hypot(...toSun) || 1;

    // shadow casters: the character and the props on screen
    const casters = [{ tex: sp.tex, src: [fr.sx, fr.sy, fr.sw, sp.footRow + 1], foot: [Math.round(hero.x - cam), FOOT_Y], size: [fr.sw, sp.footRow + 1], flip: hero.facing < 0, contact: 16 }];
    for (const c of world.casters) {
      const cx = (c.x0 + c.x1) / 2 - cam; if (cx < -200 || cx > VIEW_W + 200) continue;
      casters.push({ tex: objectsTex, src: [c.x0, c.top, c.x1 - c.x0, c.foot - c.top], foot: [Math.round(cx), c.foot], size: [c.x1 - c.x0, c.foot - c.top], contact: c.kind === 'tree' ? 12 : 8 });
    }
    const shadowLights = [];
    if (fireS > 0) shadowLights.push({ x: fx, y: fy, z: 16, radius: 120 * radius, channel: 0, strength: Math.min(1, fireS) });
    if (lampS > 0) shadowLights.push({ x: world.lamp.x - cam, y: world.lamp.y, z: FOOT_Y - world.lamp.y, radius: 130 * radius, channel: 1, strength: Math.min(1, lampS) });

    // particles
    const pts = particles.build(cam, v, { rainRGB: rgb(L.rain) });

    return {
      res: [VIEW_W, VIEW_H], time: t, frame: frameNo, camX: cam, values: v, lightingOn,
      sky: { top: rgb(L.sky[0]), mid: rgb(L.sky[1]), hor: rgb(L.sky[2]), bodyCol: kind ? rgb(body.color) : [1, 1, 1], body: [bodyPx[0], bodyPx[1], body.size ?? 7, kind], stars: L.stars ?? 0 },
      sprites, solidPoints: pts.solid, points: pts.add,
      casters, shadowLights, sunShadow: sunStr > 0 ? { shear: Math.max(-1.8, Math.min(1.8, (0.5 - body.x) * 3.2)), strength: Math.min(1, sunStr * 2.4) } : null,
      lights, ambient: rgb(L.ambient).map((c) => c * v.ambient), sun: kind ? rgb(L.sunLight.color).map((c) => c * sunStr * v.ambient) : [0, 0, 0], sunDir: [toSun[0] / tl, toSun[1] / tl],
      shadowAmt: v.shadow, rim: v.rim, rimOn: v.rimLight,
      charKey: (v.charKey ?? 0) > 0 ? charKeyLight(L, v, cam, fl) : null,
      godSun: kind ? bodyPx : null, godCol: kind ? rgb(L.rays).map((c) => c * (kind === 2 ? 0.55 : 1)) : [0, 0, 0],
      emisGain: L.emissive,
      vol: { lamp: [world.lamp.x - cam, world.lamp.y + 5, lampS, 0], lampCol: rgb(L.lamp.color), win: [W0.x0 - cam, W0.y1 + 1, W0.x1 - cam, 0], winCol: [...rgb(L.window.color), winS] },
      groundY: world.groundTop, fogCol: rgb(L.fog), mist: L.mist,
      grade: { lift: L.lift, gamma: L.gamma, gain: L.gain, splitS: rgb(L.split.shadows), splitH: rgb(L.split.highlights), splitAmt: L.split.amount, tint: L.tint },
    };
  }

  // the character's own key light: a warm lamp a little in front of the figure at chest height (the campfire's
  // colour, or the street lamp's when the fire is out), so every scene gets the night look on the character
  function charKeyLight(L, v, cam, fl) {
    const col = rgbOf(L.fire.strength > 0 ? L.fire.color : L.lamp.color);
    const warm = col.map((c, i) => (c * 0.75 + [1, 0.78, 0.52][i] * 0.25) * 0.95 * (0.94 + (fl - 0.9) * 0.6));
    return { pos: [hero.x - cam + hero.facing * 13, FOOT_Y - 24, 30, Math.min(1, v.charKey)], color: warm };
  }

  // the clouds' three tones from the preset: white (the cloud tint) with the sky's own colour mixed into the shade
  const cloudToneBuf = new Float32Array(9);
  function cloudTones(L) {
    const white = rgbOf(L.clouds.tint), top = rgbOf(L.sky[0]), mid = rgbOf(L.sky[1]);
    const air = top.map((c, i) => c * 0.55 + mid[i] * 0.45), mixc = (a) => white.map((c, i) => c * (1 - a) + air[i] * a);
    cloudToneBuf.set([...mixc(0.5), ...mixc(0.05), ...white]);
    return cloudToneBuf;
  }

  function layerSprite(Ly, cam, t, L) {
    const drift = Ly.drift ? t * Ly.drift : 0;
    const sx = Math.round(cam * Ly.parallax + drift);
    return { tex: Ly.tex, emis: Ly.emisTex, src: [sx, 0, VIEW_W, Ly.h], dst: [0, Ly.y, VIEW_W, Ly.h], depth: Ly.depth, flag: Ly.flag,
      sway: Ly.sway ?? 0, phase: Ly.parallax * 3, tones: Ly.clouds ? cloudTones(L) : undefined };
  }

  // ---- loop: simulation on a fixed 1/60 s tick, one render per display frame ---------------------------------------
  const STEP = 1 / 60;
  let t = +(QS.get('t') ?? 0), acc = 0, last = performance.now(), frameNo = 0, fpsT = 0, fpsN = 0;
  const fixedT = QS.has('t');
  function tick(dt) {
    const input = { left: keys.has('KeyA') || keys.has('ArrowLeft'), right: keys.has('KeyD') || keys.has('ArrowRight') };
    hero.update(input, dt, 24, WORLD_W - 24);
    const target = Math.max(0, Math.min(WORLD_W - VIEW_W, hero.x - VIEW_W / 2 + hero.facing * 24));
    camF += (target - camF) * Math.min(1, dt * 3.2);
    camX = camF;
    particles.update(dt, t, Math.round(camX), { ...state.values, fireOn: state.look.fire.strength > 0 });
    t += dt;
  }
  // a still for capture (?t=…): run the simulation up to t so particles and the camera have settled
  if (fixedT) { const end = t; t = 0; while (t < end) tick(STEP); }

  function resize() {
    const w = Math.floor(canvas.clientWidth * devicePixelRatio), h = Math.floor(canvas.clientHeight * devicePixelRatio);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; return true; }
    return false;
  }
  // the world moves on a 1/60 s tick, so a display frame with no tick would draw the same picture again: on a 120 or
  // 144 Hz screen only the frames after a tick are drawn (half the work or less, the same pictures)
  function frame(now) {
    const resized = resize();
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    let ticked = false;
    if (!fixedT) { acc += dt; while (acc >= STEP) { tick(STEP); acc -= STEP; ticked = true; } }
    fpsT += dt;
    if (ticked || fixedT || resized || frameNo === 0) {
      renderer.render(describe(t, frameNo++));
      layout = renderer.present(canvas.width, canvas.height, state.compare, state.split);
      fpsN++;
    }
    if (fpsT > 0.5) { panel.setFps(fpsN / fpsT); document.getElementById('fps').textContent = `${(fpsN / fpsT).toFixed(0)} FPS`; fpsT = 0; fpsN = 0; }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.__vfx = { state, renderer, world, hero, api };   // for debugging in the console
}

function deepMerge(a, b) {
  for (const [k, v] of Object.entries(b)) {
    if (v && typeof v === 'object' && !Array.isArray(v) && a[k] && typeof a[k] === 'object') deepMerge(a[k], v); else a[k] = v;
  }
}

main().catch((e) => {
  console.error(e);
  const box = document.getElementById('error');
  box.textContent = 'The playground could not start: ' + e.message;
  box.classList.remove('hidden');
});

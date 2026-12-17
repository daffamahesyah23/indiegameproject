// Bab 2, Hari 1 (story/buku/01_bagian_satu.md, "Kampung Jam Tujuh"), as the director plays it on the bab2/ test page:
// arriving under the clocks at seven, the greetings, the warung and the blue chair, Upik's drawing, the dusk when Pak
// Pos comes and his almost-life stands at the end of the road, the first fight (bare hands: the protagonist raises the
// arms when he lunges and pushes when he is open), the race number left on the road, the first night on the bench.
// main.js hands in its director's helpers (X); everything here runs as generators on that director.
//
// The fight reuses the combat prototype's rules (combat/src/fight.js: a seeded state, a tell before every move, a
// guard that stops a lunge), with one move only, the lunge, and the tell drawn as the runner's crouch (the land row):
// "ia selalu menekuk lututnya dulu sebelum melesat".

import { createFight, step as fightStep, ARENA } from '../../combat/src/fight.js';
import { KP } from './kampung.js';
import { FOOT, VIEW_W } from './rooms.js';

const PELARI = { id: 'pelari', name: 'Pelari', hp: 63, moves: { slash: 1 }, gap: [0.9, 1.5], speed: 42 };

export function createBab2(X) {
  const { S, hero, T, snd, say, lookAt, npcWalk, walkTo, pose, fadeTo, tween, together, STEP } = X;
  const D = T.bab2;
  const R = () => X.room();
  const npc = (id) => R().npcs.find((n) => n.id === id);
  const setProps = (list) => { R().props = list; };
  const addProp = (p) => { if (!R().props.some((q) => q.id === p.id)) R().props.push(p); };
  const dropProp = (id) => setProps(R().props.filter((p) => p.id !== id));
  const fx = (kind, x, y, flip, o) => { S.b2.fx.push({ kind, x, y, t0: S.t, flip, ...o }); if (S.b2.fx.length > 48) S.b2.fx.shift(); };
  /** a blow felt: the fight holds for a few ticks (hit stop) and the view shakes by whole px, less each step */
  const jolt = (ticks, amp) => { if (S.fight) S.fight.stop = ticks; S.shake = { t0: S.t, dur: 0.18, amp }; };
  let seed = 2701; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  // a thought over the protagonist; a new one takes the place of the last, so two never print over each other
  const think = (s) => { S.thoughts.length = 0; S.thoughts.push({ s, t0: S.t }); };

  // people who walk on by themselves while the protagonist is free (the cyclist going off, the children running away)
  const movers = [];
  function walkOff(n, x, speed, anim = 'walk', after = null) { movers.push({ n, x, speed, anim, after }); }

  const CLOCKS = ['ronda', 'menara', 'jamWarung'];
  const PROPS = {
    ronda: { id: 'ronda', x: KP.rondaSeat + 18, stand: KP.rondaSeat + 26, face: -1, label: D.labelGreet, ax: KP.rondaSeat, ay: 128 },
    menara: { id: 'menara', x: KP.tower, label: D.labelClock, ax: KP.tower, ay: 90 },
    jamWarung: { id: 'jamWarung', x: KP.warung[0] + 76, label: D.labelClock, ax: KP.warung[0] + 76, ay: 120 },
    duduk: { id: 'duduk', x: KP.seat.hero, label: D.labelSit, ax: KP.seat.hero, ay: 150 },
    upik: { id: 'upik', x: KP.upik - 16, stand: KP.upik - 22, face: 1, label: D.labelDraw, ax: KP.wall[0] + 30, ay: 118 },
  };

  /** everyone in the village, placed for the morning */
  function people() {
    R().npcs = [
      { id: 'jemur', who: 'Ibu di jemuran', x: KP.jemur, facing: 1, foot: FOOT },
      { id: 'ronda', who: 'Pak Ronda', x: KP.rondaSeat, facing: 1, foot: 168, anim: 'sit' },
      { id: 'warga', who: 'Bapak bersepeda', x: -60, facing: -1, foot: FOOT, hidden: true },
      { id: 'anak1', who: 'Anak poni', x: -60, facing: -1, foot: FOOT, hidden: true },
      { id: 'anak2', who: 'Anak jambul', x: -60, facing: -1, foot: FOOT, hidden: true },
      { id: 'sumi', who: 'Nek Sumi', x: KP.sumi + 30, facing: 1, foot: FOOT },
      { id: 'upik', who: 'Upik', x: KP.upik, facing: -1, foot: FOOT },
      { id: 'pakpos', who: 'Pak Pos', x: -60, facing: 1, foot: FOOT, hidden: true },
      { id: 'pelari', who: 'Pelari', x: KP.end, facing: -1, foot: FOOT, hidden: true },
    ];
  }
  function reset() {
    S.b2 = { dusk: 0, eve: 0, night: false, lamps: false, plate: null, bike: null, bib: null, fx: [], sarung: null, said: new Set() };
    S.fight = null; S.ghost = null; S.heroFoot = null; S.lie = false; S.lieAt = null; S.camTo = null; S.thoughts = [];
    movers.length = 0; people(); setProps([]);
  }

  // ---- the morning, free to walk: things happen as the protagonist comes to them ----------------------------------
  function tick() {
    const B = S.b2; if (!B) return;
    for (const m of [...movers]) {
      const n = m.n, d = m.x - n.x;
      n.anim = m.anim; n.facing = Math.sign(d) || n.facing; n.t0 ??= S.t;
      n.x += Math.sign(d) * Math.min(m.speed * STEP, Math.abs(d));
      if (B.bike && n.id === 'warga') B.bike = { x: n.x + n.facing * 16, facing: n.facing };
      if (Math.abs(m.x - n.x) < 0.5) { movers.splice(movers.indexOf(m), 1); n.anim = undefined; n.t0 = 0; if (m.after) m.after(n); }
    }
    if (S.fight) return;
    // the greetings after the scripted ones: a word over whoever the protagonist walks past (no box)
    if (B.greeted && !S.dlg && !X.busy()) for (const n of R().npcs) {
      if (n.hidden || ['upik', 'pelari', 'pakpos'].includes(n.id) || Math.abs(n.x - hero.x) > 26 || B.said.has('g' + n.id)) continue;
      B.said.add('g' + n.id); think(D.greet[B.said.size % D.greet.length]);
    }
    if (X.busy() || S.dlg) return;
    const x = hero.x, once = (k) => (B.said.has(k) ? false : (B.said.add(k), true));
    if (x > KP.jemur - 64 && once('jemur')) X.run(greetJemur());
    else if (B.said.has('jemur') && x > KP.ronda[1] + 10 && once('sepeda')) X.run(cyclist());
    else if (B.said.has('sepeda') && x > KP.tower + 50 && once('anak')) X.run(children());
    else if (B.said.has('anak') && x > KP.gang - 10 && once('warung')) X.run(warung());
  }
  function* greetJemur() {
    S.lock = true; hero.facing = 1; npc('jemur').facing = -1;
    yield say(D.jemur); S.lock = false;
  }
  function* cyclist() {
    S.lock = true;
    const n = npc('warga'); Object.assign(n, { hidden: false, x: S.cam + VIEW_W + 30, facing: -1 }); S.b2.bike = { x: n.x - 16, facing: -1 };
    snd.play('bell');
    yield* npcWalk(n, hero.x + 34, 40, (m) => { S.b2.bike = { x: m.x - 16, facing: -1 }; });
    hero.facing = 1; yield say(D.sepeda);
    walkOff(n, -80, 40, 'walk', (m) => { m.hidden = true; S.b2.bike = null; });
    S.lock = false;
  }
  function* children() {
    S.lock = true;
    const a = npc('anak1'), b = npc('anak2');
    Object.assign(a, { hidden: false, x: S.cam + VIEW_W + 20, facing: -1 }); Object.assign(b, { hidden: false, x: S.cam + VIEW_W + 44, facing: -1 });
    const running = (m) => { m.anim = 'run'; };
    yield* together(npcWalk(a, hero.x + 30, 72, running), npcWalk(b, hero.x + 46, 72, running));
    hero.facing = 1; yield say(D.anak);
    // they run on, round the protagonist, back toward the warung where they will sit
    walkOff(a, KP.seat.kid1, 70, 'run', (m) => { m.facing = 1; });
    walkOff(b, KP.seat.kid2, 70, 'run', (m) => { m.facing = 1; });
    yield 0.4; yield say(D.seven);
    S.b2.greeted = true;
    setProps([PROPS.ronda, PROPS.menara, PROPS.jamWarung]);
    S.lock = false;
  }
  function* clock(id) {
    if (id === 'ronda') { npc('ronda').facing = 1; yield say(D.ronda); }
    else yield say(D[id]);
    S.flags['clk_' + id] = true;
    if (CLOCKS.every((k) => S.flags['clk_' + k]) && !S.flags.clocks) { S.flags.clocks = true; think(D.clocks); }
  }

  // ---- the warung ------------------------------------------------------------------------------------------------------
  function* warung() {
    S.lock = true;
    const a = npc('anak1'), b = npc('anak2');
    // the children are already on the bench, sitting
    for (const [k, n] of [['kid1', a], ['kid2', b]]) { movers.splice(0, movers.length, ...movers.filter((m) => m.n !== n)); Object.assign(n, { hidden: false, x: KP.seat[k], facing: 1, foot: KP.seatFoot, anim: 'sit', t0: 0 }); }
    yield* lookAt(KP.warung[0] + 120, 1.6);
    const s = npc('sumi'); s.facing = 1;
    yield say(D.warungIn);
    yield* lookAt(null, 1.2); S.camTo = null;
    addProp(PROPS.duduk);
    S.lock = false;
  }
  function* sit() {
    dropProp('duduk'); S.lock = true;
    yield* walkTo(KP.seat.hero, 36)();
    hero.facing = 1; S.heroFoot = KP.seatFoot; pose('sit'); snd.play('creak', 0.4);
    yield 0.6; yield* lookAt(KP.chair - 40, 1.4);
    yield say(D.sit);
    const a = npc('anak1'), b = npc('anak2');
    yield say(D.ghost);
    // the serbet lands on both heads without her turning round
    snd.play('plak'); a.anim = 'hurt'; a.t0 = S.t; yield 0.22; snd.play('plak'); b.anim = 'hurt'; b.t0 = S.t; yield 0.4;
    a.anim = b.anim = 'sit'; a.t0 = b.t0 = 0;
    yield say(D.plak);
    yield say(D.notYetCome);
    yield* lookAt(KP.chair + 10, 1.2); yield 0.4;
    yield say(D.chair);
    yield* lookAt(null, 1.2); S.camTo = null;
    // two plates of nasi uduk
    S.b2.plate = 0; snd.play('plate'); yield 1.0;
    S.b2.plate = 1; yield 0.9; S.b2.plate = 2; snd.play('plate'); yield 0.5;
    S.b2.plate = 0; snd.play('plate'); yield 0.9; S.b2.plate = 1; yield 0.8; S.b2.plate = 2; yield 0.4;
    yield say(D.eat);
    S.b2.plate = null; S.heroFoot = null; pose('idle'); hero.x = KP.seat.hero + 4;
    S.flags.ate = true; addProp(PROPS.upik);
    S.lock = false;
  }
  function* upik() {
    dropProp('upik');
    const u = npc('upik'); u.facing = -1;
    yield say(D.upik);
    u.facing = 1;
    S.flags.upik = true;
    yield 0.6; yield* dusk();
  }

  // ---- the dusk: Pak Pos, and the one at the end of the road -------------------------------------------------------
  function* dusk() {
    S.lock = true;
    yield* fadeTo(1, 1.2);
    for (const id of ['anak1', 'anak2', 'jemur', 'warga']) npc(id).hidden = true;
    Object.assign(S.b2, { dusk: 0.62, greeted: false });
    setProps([]);
    S.camTo = KP.cam; hero.x = KP.cam + 112; hero.facing = 1; pose('idle'); X.camFollow(true);
    const p = npc('pakpos'), r = npc('pelari');
    Object.assign(p, { hidden: false, x: KP.cam - 30, facing: 1, anim: undefined });
    Object.assign(r, { hidden: false, x: KP.end - 16, facing: -1, anim: 'run', t0: 0, foot: FOOT });
    snd.music(null, 2);
    yield 0.4; yield* fadeTo(0, 1.4);
    yield* npcWalk(p, KP.cam + 52, 46);
    p.anim = 'land'; p.at = 0.1; snd.play('breath');           // bent over, hands on the knees
    yield say(D.pos);
    p.anim = undefined; p.at = null; p.facing = 1; hero.facing = 1;
    yield say(D.runner);
    // he turns, this way and that, like a child let go of in the market
    let turning = true;
    const turn = function* () { let k = 0; while (turning) { p.facing = k++ % 2 ? 1 : -1; yield 0.55; } p.facing = 1; };
    const lines = function* () { yield say(D.forget); turning = false; };
    yield* together(turn(), lines());
    r.anim = undefined; r.t0 = 0; yield 0.6;                 // he stops running on the spot, and looks
    yield* walkTo(KP.cam + 150, 80)(); hero.facing = 1;
    yield say(D.stand);
    yield say(D.fightIn);
    yield* fight();
  }

  // ---- the fight -------------------------------------------------------------------------------------------------------
  let F = null, hint = 0;
  function newFight() {
    F = createFight({ anims: X.meta.anims, boss: PELARI, seed: 27 });
    F.player.x = hero.x - KP.cam; F.player.facing = 1; F.foe.x = npc('pelari').x - KP.cam; F.foe.next = 1.4;
    S.fight = { F, t0: S.t, told: false, ready: false };
  }
  function* fight() {
    S.lock = false; S.camTo = KP.cam;
    for (;;) {
      newFight(); hint = S.t;
      yield () => !!F.result;
      const ok = F.result === 'win';
      yield 0.8;
      if (ok) break;
      S.fight = null; S.lock = true;
      yield say(D.lose);
      yield* fadeTo(1, 0.6);
      hero.x = KP.cam + 150; pose('idle'); hero.facing = 1; Object.assign(npc('pelari'), { x: KP.cam + 300, facing: -1, anim: undefined, at: null });
      yield* fadeTo(0, 0.6);
    }
    S.fight = null; S.lock = true;
    yield* won();
  }
  /** one tick of the fight: the input in, the figures out (the protagonist and the runner placed from its state) */
  function fightTick(inp) {
    const st = S.fight; if (!st) return;
    if (st.stop > 0) { st.stop--; return; }                                              // hit stop: everything holds
    fightStep(F, inp);
    const P = F.player, Fo = F.foe, r = npc('pelari'), M = Fo.move;
    hero.x = KP.cam + P.x; hero.facing = P.facing; hero.anim = P.anim; hero.t = F.t - P.at;
    r.x = KP.cam + Fo.x; r.facing = Fo.facing;
    if (M && M.stage === 'tell') { r.anim = 'land'; r.at = 0.07; }                    // the crouch before the lunge
    else if (F.result === 'win') { r.anim = 'land'; r.at = 0.07; }
    else if (st.flinch != null && S.t - st.flinch < 0.22) { r.anim = 'hurt'; r.at = null; r.t0 = st.flinch; }   // pushed: he rocks back
    else { r.anim = Fo.anim === 'guard' ? 'land' : Fo.anim; r.at = null; r.t0 = S.t - (F.t - Fo.at); }
    for (const e of F.events) {
      if (e === 'swing') snd.play('whoosh', 0.7);
      else if (e === 'bossHit') { snd.play('thud', 1); fx('hit', r.x - Fo.facing * 5, FOOT - 17, P.facing < 0); fx('puff', r.x, FOOT, P.facing < 0); jolt(4, 1); st.flinch = S.t; }
      else if (e === 'hit') { snd.play('thud', 1.3); snd.play('oof'); fx('hit', hero.x + P.facing * 6, FOOT - 17, Fo.facing < 0); fx('puff', hero.x, FOOT, Fo.facing < 0); jolt(6, 2); }
      else if (e === 'block') { snd.play('block'); fx('guard', hero.x + P.facing * 9, FOOT - 22, P.facing < 0); jolt(2, 1); if (!st.ready) { st.ready = true; think(D.ready); } }
      else if (e === 'tell') { snd.play('knee'); fx('puff', r.x - Fo.facing * 3, FOOT, Fo.facing < 0); if (!st.told) { st.told = true; think(D.tell); } }
      else if (e === 'win') snd.play('breath');
    }
    if (M && M.stage === 'dash' && S.t - (st.puffT ?? 0) > 0.15) { st.puffT = S.t; fx('puff', r.x - Fo.facing * 8, FOOT, Fo.facing < 0); snd.play('dash'); }
  }
  function* won() {
    const r = npc('pelari'), p = npc('pakpos');
    r.anim = 'land'; r.at = 0.07; hero.anim = 'idle'; hero.t = 0;
    yield say(D.win);
    // he shrinks and fades like a photo washed too long, in held steps of whole px, to the white cloth with 27 on it
    S.ghost = X.dissolveOf(r);
    r.hidden = true; snd.play('fade');
    // flakes of him lift off as he goes, from wherever he still is, and ride the evening wind up and to the right
    const g = S.ghost;
    while (!g.done) {
      const k = Math.min(1, (S.t - g.t0) * g.fps / g.frames.length), hgt = Math.max(6, Math.round(40 * (1 - k * 0.9)));
      for (let q = 0; q < 2; q++) fx('flake', r.x - 6 + Math.floor(rnd() * 12), FOOT - 3 - Math.floor(rnd() * hgt), false, { vx: 0.3 + rnd() * 0.5, vy: 1, ph: Math.floor(rnd() * 2) });
      yield 0.09;
    }
    S.ghost = null; S.b2.bib = { x: r.x };
    yield say(D.bib);
    // the protagonist steps round the cloth to its far side, so Pak Pos has the near side to bend down on
    if (hero.x < r.x + 20) { yield* walkTo(r.x + 26, 50)(); hero.facing = -1; pose('idle'); }
    yield* npcWalk(p, r.x - 10, 34); p.anim = 'land'; p.at = 0.07; yield 0.5;
    S.b2.bib = null; snd.play('paper'); p.anim = undefined; p.at = null; yield 0.3;
    yield say(D.after);
    yield say(D.face);
    yield* night();
  }

  // ---- the first night ----------------------------------------------------------------------------------------------
  function* night() {
    yield* fadeTo(1, 1.6);
    Object.assign(S.b2, { dusk: 0, eve: 0, night: true, lamps: true });
    npc('pakpos').hidden = true; npc('upik').hidden = true;
    const s = npc('sumi'); Object.assign(s, { x: KP.counter[0] + 22, facing: 1, anim: undefined });
    S.camTo = null; hero.x = KP.seat.hero - 8; hero.facing = 1; X.camFollow(true);
    S.lie = 'side'; S.lieAt = { y: KP.seatFoot - 2 }; S.b2.sarung = { x: hero.x - 10, y: KP.seatFoot - 10 };
    snd.music(null, 1); snd.bed('night');
    yield 0.6; yield* fadeTo(0, 2.0);
    snd.play('dishes'); yield 1.0;
    yield say(D.night);
    yield 1.0; yield* fadeTo(1, 2.4);
    S.card = { top: D.chapter, main: D.end, t0: S.t }; yield 4.4; S.card = null;
    X.end(D.end, D.endSub);
  }

  /** the test page: start at a beat with what came before it done */
  function* start(from = 'awal') {
    reset(); S.lock = true; S.fade = 1;
    hero.visible = true; hero.rate = 1; X.wear(X.casual()); X.enter(5, KP.gate - 30);
    snd.music('theme');
    const morningDone = () => { S.b2.said = new Set(['jemur', 'sepeda', 'anak', 'warung']); S.b2.greeted = true; for (const id of ['anak1', 'anak2']) Object.assign(npc(id), { hidden: false, x: KP.seat[id === 'anak1' ? 'kid1' : 'kid2'], facing: 1, foot: KP.seatFoot, anim: 'sit' }); setProps([PROPS.ronda, PROPS.menara, PROPS.jamWarung]); };
    if (from === 'awal') {
      S.card = { top: D.chapter, main: D.title, t0: S.t }; yield 4.2; S.card = null;
      yield* fadeTo(0, 1.4);
      yield say(D.arrive);
      yield* lookAt(KP.tower, 2.2); yield 0.4;
      yield say(D.tower);
      yield* lookAt(null, 1.8); S.camTo = null;
      S.lock = false; return;
    }
    if (from === 'warung') { morningDone(); hero.x = KP.gang - 30; X.camFollow(true); addProp(PROPS.duduk); }
    else if (from === 'upik') { morningDone(); S.flags.ate = true; hero.x = KP.seat.hero + 4; X.camFollow(true); addProp(PROPS.upik); }
    else if (from === 'sore' || from === 'fight' || from === 'malam') { morningDone(); S.flags.ate = S.flags.upik = true; }
    if (from === 'sore') { yield* dusk(); return; }
    if (from === 'fight') {
      for (const id of ['anak1', 'anak2', 'jemur', 'warga']) npc(id).hidden = true;
      S.b2.dusk = 0.62; S.camTo = KP.cam; hero.x = KP.cam + 150; X.camFollow(true);
      Object.assign(npc('pakpos'), { hidden: false, x: KP.cam + 52, facing: 1 }); Object.assign(npc('pelari'), { hidden: false, x: KP.cam + 300, facing: -1 });
      yield* fadeTo(0, 0.8); yield* fight(); return;
    }
    if (from === 'malam') { for (const id of ['anak1', 'anak2']) npc(id).hidden = true; yield* night(); return; }
    yield* fadeTo(0, 1.0); S.lock = false;
  }

  return {
    start, tick, fightTick, reset,
    act: { ronda: () => clock('ronda'), menara: () => clock('menara'), jamWarung: () => clock('jamWarung'), duduk: sit, upik },
    get fighting() { return !!S.fight; },
    get F() { return F; },
    hintOn() { return S.fight && S.t - hint < 9 && !S.fight.ready; },
    ARENA,
  };
}

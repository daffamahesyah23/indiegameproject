// Bab 2, Hari 1 (story/buku/01_bagian_satu.md, "Kampung Jam Tujuh"), as the director plays it on the bab2/ test page:
// arriving under the clocks at seven, the greetings (Bu Lastri, the bapak on his bicycle, two children), the warung and
// the blue chair (Nek Sumi's serbet on two heads), Upik's drawing, then the afternoon in one long take on one street: the
// light going over on the bench, the race to the rice field fence, the pink envelope on the wind, Pak Pos, and his
// almost-life on the little bridge. The fight (hadang.js): the runner wants to get past to Pak Pos and every time he
// reaches him something goes from Pak Pos's face. Then the walk home as the lamps come on one by one, the kentongan,
// tea and a sarung, the night on the bench.
// main.js hands in its director's helpers (X); everything here runs as generators on that director.

import { createHadang, step as hadangStep, ARENA } from './hadang.js';
import { TIMELINES } from '../../playground/src/world/animator.js';
import { KP, GLOW, ORDER } from './kampung.js';
import { FOOT, VIEW_W } from './rooms.js';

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
  const bubble = (s, x) => { S.bubbles = [{ s, x, t0: S.t }]; };
  /** seconds into an animation at which it shows column col (for figures held on one frame: n.at) */
  const colAt = (name, col) => {
    const a = X.meta.anims[name], TL = TIMELINES[name] ?? Array.from({ length: a.frames }, (_, c) => [c, Math.max(2, Math.round(60 / a.fps))]);
    let k = 0; for (const [c, n] of TL) { if (c === col) return (k + 0.5) / 60; k += n; } return 0;
  };
  // waiting inside together(), which steps each generator once a tick and does not read what they yield
  function* wait(w) { if (typeof w === 'number') { const e = S.t + w; while (S.t < e) yield 0; } else while (!w()) yield 0; }
  const sayG = (lines) => wait(say(lines));

  // people who walk on by themselves while the protagonist is free (the cyclist going off, the children running away)
  const movers = [];
  function walkOff(n, x, speed, anim = 'walk', after = null) { for (const m of [...movers]) if (m.n === n) movers.splice(movers.indexOf(m), 1); movers.push({ n, x, speed, anim, after }); }

  const CLOCKS = ['ronda', 'menara', 'jamWarung'];
  const PROPS = {
    ronda: { id: 'ronda', x: KP.rondaSeat + 18, stand: KP.rondaSeat + 26, face: -1, label: D.labelGreet, ax: KP.rondaSeat, ay: 128 },
    menara: { id: 'menara', x: KP.tower, label: D.labelClock, ax: KP.tower, ay: 90 },
    jamWarung: { id: 'jamWarung', x: KP.warung[0] + 146, label: D.labelClock, ax: KP.warung[0] + 146, ay: 122 },
    duduk: { id: 'duduk', x: KP.seat.hero, label: D.labelSit, ax: KP.seat.hero, ay: 150 },
    upik: { id: 'upik', x: KP.upik - 16, stand: KP.upik - 22, face: 1, label: D.labelDraw, ax: KP.wall[0] + 30, ay: 118 },
    // the evening's
    upikEve: { id: 'upikEve', x: KP.upik - 16, stand: KP.upik - 22, face: 1, label: D.labelGreet, ax: KP.upik, ay: 142 },
    kursi: { id: 'kursi', x: KP.chair - 6, stand: KP.chair - 14, face: 1, label: D.labelLook, ax: KP.chair, ay: 140 },
    kucing: { id: 'kucing', x: KP.counter[0] - 22, stand: KP.counter[0] - 30, face: 1, label: D.labelPet, ax: KP.counter[0] - 8, ay: FOOT - 22 },
    rondaW: { id: 'rondaW', x: KP.counter[1] + 30, stand: KP.counter[1] + 42, face: -1, label: D.labelGreet, ax: KP.counter[1] + 26, ay: 136 },
    tidur: { id: 'tidur', x: KP.seat.hero - 14, label: D.labelSleep, ax: KP.seat.hero - 14, ay: 150 },
  };

  /** everyone in the village, placed for the morning. Nek Sumi walks the front of the bench with the plate (front:
   * drawn over the children) */
  function people() {
    R().npcs = [
      { id: 'jemur', who: 'Bu Lastri', x: KP.jemur, facing: 1, foot: FOOT },
      { id: 'ronda', who: 'Pak Ronda', x: KP.rondaSeat, facing: 1, foot: 168, anim: 'sit' },
      { id: 'sepeda', who: 'Bapak bersepeda', x: -80, facing: -1, foot: FOOT, hidden: true },
      { id: 'sumi', who: 'Nek Sumi', x: KP.sumi + 30, facing: 1, foot: FOOT },
      { id: 'anak1', who: 'Anak poni', x: -60, facing: -1, foot: FOOT, hidden: true },
      { id: 'anak2', who: 'Anak jambul', x: -60, facing: -1, foot: FOOT, hidden: true },
      { id: 'upik', who: 'Upik', x: KP.upik, facing: -1, foot: FOOT },
      { id: 'pakpos', who: 'Pak Pos', x: -60, facing: 1, foot: FOOT, hidden: true },
      { id: 'pelari', who: 'Pelari', x: KP.end, facing: -1, foot: FOOT, hidden: true },
    ];
  }
  function reset() {
    S.b2 = {
      dusk: 0, eve: 0, night: false, lamps: false, lit: 0, plate: null, plateAt: null, bib: null, chalk: null, ramp: null, fx: [], sarung: null,
      tea: false, sarungFold: false, tudung: false, serbet: null, letter: null, shots: [], dizzy: null, senter: null,
      said: new Set(), drawing: true, race: null, home: null, seen: new Set(),
    };
    S.fight = null; S.ghost = null; S.bars = 0; S.flash = 0; S.cutscene = false; S.heroFoot = null; S.lie = false; S.lieAt = null; S.camTo = null; S.thoughts = []; S.bubbles = [];
    hero.gait = undefined; hero.walkSpeed = 46;
    movers.length = 0; people(); setProps([]);
  }

  // ---- every tick -----------------------------------------------------------------------------------------------------
  function tick() {
    const B = S.b2; if (!B) return;
    // the starter's pistol: a flash going in 0.7 s, the evening light going gold over 2.4 s
    if (B.ramp) { const a = S.t - B.ramp.t0, [d0, d1] = B.ramp.dusk; S.flash = Math.max(0, 1 - a / 0.7); B.dusk = d0 + (d1 - d0) * Math.min(1, a / 2.4); if (a > 2.4) B.ramp = null; }
    for (const m of [...movers]) {
      const n = m.n, d = m.x - n.x;
      n.anim = m.anim; n.at = null; n.facing = Math.sign(d) || n.facing; n.t0 ??= S.t;
      n.x += Math.sign(d) * Math.min(m.speed * STEP, Math.abs(d));
      if (Math.abs(m.x - n.x) < 0.5) { movers.splice(movers.indexOf(m), 1); n.anim = undefined; n.t0 = 0; if (m.after) m.after(n); }
    }
    // Upik at her wall, drawing: the near arm stroking, four strokes a second (held on whole frames); not while she talks
    const u = npc('upik');
    if (u && !u.hidden) {
      if (B.drawing && !(S.dlg && S.dlg.lines[S.dlg.i]?.who === 'Upik')) { u.anim = 'light'; u.at = colAt('light', Math.floor(S.t * 4) % 8); u.facing = -1; }
      else if (u.anim === 'light') { u.anim = undefined; u.at = null; }
    }
    if (S.fight) return;
    if (B.race) raceTick(B);
    if (B.home) homeTick(B);
    if (X.busy() || S.dlg) return;
    const x = hero.x, once = (k) => (B.said.has(k) ? false : (B.said.add(k), true));
    if (B.home) return;
    if (x > KP.jemur - 64 && once('jemur')) X.run(greetJemur());
    else if (B.said.has('jemur') && x > KP.ronda[1] + 10 && once('sepeda')) X.run(cyclist());
    else if (B.said.has('sepeda') && x > KP.tower + 50 && once('anak')) X.run(children());
    else if (B.said.has('anak') && x > KP.gang - 10 && once('warung')) X.run(warung());
  }

  // ---- the morning ----------------------------------------------------------------------------------------------------
  function* greetJemur() {
    S.lock = true; hero.facing = 1; npc('jemur').facing = -1;
    yield say(D.jemur); S.lock = false;
  }
  /** the bapak on his ontel: he pedals in from the right (the wheels turn, the cranks go round), coasts the last
   * metres, puts a foot down beside the protagonist, rings twice, and pedals off */
  function* cyclist() {
    S.lock = true;
    const n = npc('sepeda'); Object.assign(n, { hidden: false, x: S.cam + VIEW_W + 40, facing: -1, at: null });
    const stopAt = hero.x + 38;
    // pedalling in, then the last stretch coasting: the cranks still (the walk row held on one frame) and slowing
    yield* npcWalk(n, stopAt + 30, 62);
    n.anim = 'walk'; n.at = colAt('walk', 0);
    yield* tween((v) => { n.x = stopAt + 30 - v; }, 0, 30, 0.9);
    n.anim = undefined; n.at = null; snd.play('creak', 0.3);              // the brake, a foot on the road (the idle row)
    yield 0.25; snd.play('bell'); hero.facing = 1;
    yield 0.4; yield say(D.sepeda);
    yield 0.2; snd.play('bell');
    walkOff(n, S.cam - 80, 66, 'walk', (m) => { m.hidden = true; });
    S.lock = false;
  }
  function* children() {
    S.lock = true;
    const a = npc('anak1'), b = npc('anak2');
    Object.assign(a, { hidden: false, x: S.cam + VIEW_W + 20, facing: -1, foot: FOOT }); Object.assign(b, { hidden: false, x: S.cam + VIEW_W + 44, facing: -1, foot: FOOT });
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
  const seatKids = () => {
    for (const [k, id] of [['kid1', 'anak1'], ['kid2', 'anak2']]) {
      const n = npc(id); for (const m of [...movers]) if (m.n === n) movers.splice(movers.indexOf(m), 1);
      Object.assign(n, { hidden: false, x: KP.seat[k], facing: 1, foot: KP.kidFoot, anim: 'sit', t0: 0, at: null });
    }
  };
  function* warung() {
    S.lock = true;
    seatKids();
    yield* lookAt(KP.warung[0] + 120, 1.6);
    const s = npc('sumi'); s.facing = 1;
    yield say(D.warungIn);
    yield* lookAt(null, 1.2); S.camTo = null;
    addProp(PROPS.duduk);
    S.lock = false;
  }
  /** Nek Sumi's serbet: f 0 hanging back, 1 whipping up, 2 cracked over onto the head, 3 slack; placed by her hand */
  // The serbet rides in her own hand: her light row (the sword taken off) has the arm back (col 2), coming over (3),
  // out at full reach (4), falling (5); HAND is where that hand is in each, px from her foot. She stands on the road in
  // front of the bench, behind the child's back, and the cloth does the reach up to the head. Walking, the serbet is
  // the one on her shoulder in her atlas; it leaves the shoulder only for the swat
  const HAND = { 2: [-2, 17], 3: [6, 14], 4: [10, 12], 5: [8, 11] };
  const REACH = 20;                                                       // her foot this far behind the child's
  const swing = (s, col, f) => { s.anim = 'light'; s.at = colAt('light', col); const [hx, hy] = HAND[col]; S.b2.serbet = { f, x: s.x + s.facing * hx, y: s.foot - hy, flip: s.facing < 0 }; };
  /** one swat: the serbet off her shoulder and back, over and down onto the head, plak, the child ducks and rubs */
  function* swat(s, kid) {
    swing(s, 2, 0); snd.play('whoosh', 0.4); yield 0.26;
    swing(s, 3, 1); yield 0.07;
    swing(s, 4, 2);
    snd.play('plak'); kid.anim = 'hurt'; kid.t0 = S.t; kid.at = null;
    fx('hit', S.b2.serbet.x + s.facing * 8, S.b2.serbet.y - 13, false);    // where the cloth's end lands, on the back of the head
    yield 0.16;
    swing(s, 5, 3); yield 0.18;
    kid.anim = 'guard'; kid.t0 = S.t;                                     // rubbing the head (kid.py's guard row)
    s.anim = undefined; s.at = null; S.b2.serbet = null;                  // back over her shoulder
  }
  function* sit() {
    dropProp('duduk'); S.lock = true;
    yield* walkTo(KP.seat.hero, 36)();
    hero.facing = 1; S.heroFoot = KP.seatFoot; pose('sit'); snd.play('creak', 0.4);
    yield 0.6; yield* lookAt(KP.chair - 40, 1.4);
    yield say(D.sit);
    const a = npc('anak1'), b = npc('anak2'), s = npc('sumi');
    yield say(D.ghost);
    // Nek Sumi comes out from behind the glass case with the plate, along behind the bench, not looking at them
    s.foot = FOOT; s.front = true;
    // the plate in her far hand, low at her side (her body before it, the children behind it), a px of bob with her steps
    const carry = (m) => { S.b2.plateAt = { x: m.x - m.facing * 6, y: m.foot - 13 + (m.anim === 'walk' ? Math.floor(S.t * 6) % 2 : 0), behind: true }; };
    S.b2.plate = 0; carry(s);
    yield* npcWalk(s, a.x - REACH, 40, carry); s.facing = 1; carry(s);
    yield* swat(s, a);
    yield* npcWalk(s, b.x - REACH, 40, carry); s.facing = 1; carry(s);
    yield* swat(s, b);
    yield* npcWalk(s, KP.seat.hero - 8, 40, carry); s.facing = 1;
    S.b2.plateAt = null; S.b2.plate = 0; snd.play('plate');               // down in front of the protagonist, not a grain spilt
    yield 0.4;
    yield say(D.plak);
    a.anim = b.anim = 'sit'; a.t0 = b.t0 = 0;
    // "Itu buat yang belum dateng." She stops a moment, then goes back behind the glass case
    yield say(D.notYetCome.slice(0, 2));
    yield 0.7;
    yield* together(npcWalk(s, KP.sumi + 30, 40), sayG(D.notYetCome.slice(2)));
    s.facing = 1; s.front = false;
    yield* lookAt(KP.chair + 10, 1.2); yield 0.4;
    yield say(D.chair);
    yield* lookAt(null, 1.2); S.camTo = null;
    // two plates of nasi uduk
    yield 0.6; S.b2.plate = 1; yield 0.9; S.b2.plate = 2; snd.play('plate'); yield 0.5;
    S.b2.plate = 0; snd.play('plate'); yield 0.9; S.b2.plate = 1; yield 0.8; S.b2.plate = 2; yield 0.4;
    yield say(D.eat);
    // Pak Pos on his round: he jogs up from the gang, runs on the spot before the warung while he calls out his
    // addresses (his own among them), and jogs on; the children tell what everyone knows about him
    { const p = npc('pakpos'); Object.assign(p, { hidden: false, x: S.cam - 30, facing: 1, foot: FOOT, at: null });
      yield* npcWalk(p, KP.table[0] - 22, 64, (m) => { m.anim = 'run'; });
      p.anim = 'run'; p.t0 = S.t;
      yield say(D.posPagi);
      walkOff(p, S.cam + VIEW_W + 40, 64, 'run', (m) => { m.hidden = true; m.anim = undefined; });
      yield 1.4;
      const r = npc('pelari'); Object.assign(r, { hidden: false, x: S.cam - 10, facing: 1, foot: FOOT, anim: 'run', t0: S.t, at: null });
      walkOff(r, S.cam + 26, 30, 'run', (m) => { m.anim = 'run'; m.t0 = S.t; });
      yield 0.8;
      yield say(D.posShadow.slice(0, 1));
      yield* fadeTo(1, 0.1); r.hidden = true; r.anim = undefined; r.x = KP.end; yield 0.12; yield* fadeTo(0, 0.12);
      yield say(D.posShadow.slice(1));
      yield say(D.posGosip); }
    S.b2.plate = null; S.heroFoot = null; pose('idle'); hero.x = KP.seat.hero + 4;
    // the children hop down and run off to play, the way they came
    walkOff(a, S.cam + VIEW_W + 40, 70, 'run', (m) => { m.hidden = true; m.foot = FOOT; });
    walkOff(b, S.cam + VIEW_W + 60, 66, 'run', (m) => { m.hidden = true; m.foot = FOOT; });
    a.foot = b.foot = FOOT;
    S.flags.ate = true; addProp(PROPS.upik);
    S.lock = false;
  }
  function* upik() {
    dropProp('upik');
    const u = npc('upik');
    yield say(D.upik);
    S.flags.upik = true;
    yield 0.6; yield* siang();
  }

  // ---- the afternoon, in one take: the bench, the race, the envelope, Pak Pos, the bridge ---------------------------
  function* siang() {
    S.lock = true; S.b2.greeted = false; setProps([]);
    yield* walkTo(KP.seat.hero, 40)(); hero.facing = 1; S.heroFoot = KP.seatFoot; pose('sit'); snd.play('creak', 0.3);
    // the light goes over while the protagonist sits: noon to the slant of four o'clock, in place
    yield* together(tween((v) => { S.b2.dusk = v; }, S.b2.dusk, 0.4, 9), sayG(D.siang));
    const a = npc('anak1'), b = npc('anak2');
    Object.assign(a, { hidden: false, x: S.cam + VIEW_W + 20, facing: -1, foot: FOOT, at: null }); Object.assign(b, { hidden: false, x: S.cam + VIEW_W + 40, facing: -1, foot: FOOT, at: null });
    const running = (m) => { m.anim = 'run'; };
    yield* together(npcWalk(a, hero.x + 22, 74, running), npcWalk(b, hero.x + 36, 74, running));
    for (const n of [a, b]) { n.anim = 'land'; n.at = colAt('land', 1); n.facing = -1; }   // bent over, already out of breath
    S.heroFoot = null; pose('idle');
    yield say(D.race);
    // they go without waiting: so does the protagonist (hold right)
    S.b2.race = { t0: S.t, kids: [{ n: a, v: 86 }, { n: b, v: 82 }] };
    for (const k of S.b2.race.kids) { k.n.facing = 1; k.n.at = null; k.n.anim = 'run'; k.n.t0 = S.t; }
    hero.gait = 'run'; hero.walkSpeed = 96; hero.facing = 1;
    think(D.raceHint);
    S.lock = false;
  }
  function raceTick(B) {
    const r = B.race, ahead = Math.max(...r.kids.map((k) => k.n.x));
    r.kids.forEach((k, i) => { k.n.x += k.v * STEP * (1 + 0.07 * Math.sin((S.t - r.t0) * 2.6 + i * 2)); });
    if (hero.x >= KP.finish || ahead >= KP.finish) { B.race = null; X.run(raceEnd(hero.x >= ahead)); }
  }
  function* raceEnd(win) {
    S.lock = true; hero.gait = undefined; hero.walkSpeed = 46; pose('idle');
    const [a, b] = [npc('anak1'), npc('anak2')];
    // the children run on to the fence and fold over, hands on their knees
    yield* together(npcWalk(a, KP.finish + 18, 80, (m) => { m.anim = 'run'; }), npcWalk(b, KP.finish + 34, 76, (m) => { m.anim = 'run'; }), walkTo(Math.min(hero.x + 10, KP.finish + 4), 60)());
    for (const n of [a, b]) { n.anim = 'land'; n.at = colAt('land', 1); n.facing = -1; }
    hero.facing = 1; snd.play('breath');
    yield 0.5;
    yield say(win ? D.raceWin : D.raceLose);
    for (const n of [a, b]) { n.anim = undefined; n.at = null; }
    yield* together(tween((v) => { S.b2.dusk = v; }, S.b2.dusk, 0.6, 5), sayG(D.fence));
    yield say(D.called);
    // home: the children run back down the road and out of sight
    walkOff(a, S.cam - 60, 80, 'run', (m) => { m.hidden = true; });
    walkOff(b, S.cam - 40, 76, 'run', (m) => { m.hidden = true; });
    yield 1.4;
    // a gust from the village: the envelope comes tumbling over the roofs and catches on the fence by the protagonist
    snd.play('gust');
    const L = S.b2.letter = { f: 0, x: S.cam + 20, y: 70 }, to = { x: hero.x + 22, y: FOOT - 31 }, from = { x: L.x, y: L.y };
    yield* together(sayG(D.wind), tween((v) => {
      L.x = Math.round(from.x + (to.x - from.x) * v);
      L.y = Math.round(from.y + (to.y - from.y) * v * v - Math.sin(v * Math.PI * 3) * 10 * (1 - v));
      L.f = v < 1 ? Math.floor(S.t * 10) % 4 : 0;
    }, 0, 1, 2.6));
    L.f = 0; snd.play('paper');
    addProp({ id: 'surat', x: to.x - 6, stand: to.x - 12, face: 1, label: D.labelTake, ax: to.x, ay: to.y - 6 });
    S.lock = false;
  }
  function* surat() {
    dropProp('surat');
    S.b2.letter = null; snd.play('paper');
    yield say(D.letter);
    // Pak Pos comes running up the road from the village, out of breath
    const p = npc('pakpos'); Object.assign(p, { hidden: false, x: S.cam - 30, facing: 1, foot: FOOT, at: null });
    hero.facing = -1;
    yield* npcWalk(p, hero.x - 30, 70, (m) => { m.anim = 'run'; });
    p.anim = 'land'; p.at = colAt('land', 1); snd.play('breath');
    yield say(D.pos);
    p.anim = undefined; p.at = null;
    snd.play('paper');
    yield say(D.give);
    // behind them, at the end of the road, on the little bridge: someone running on the spot
    const r = npc('pelari'); Object.assign(r, { hidden: false, x: KP.end, facing: -1, foot: FOOT, anim: 'run', t0: S.t, at: null });
    hero.facing = 1; p.facing = 1;
    yield* lookAt(KP.end - 30, 2.2);
    yield say(D.runner);
    // the camera comes back to frame all three: Pak Pos, the protagonist, the bridge
    yield* lookAt(KP.cam + VIEW_W / 2, 1.6); S.camTo = KP.cam;
    // he knows it at once, his own, and asks for it to be kept off him; it takes one step and the asking is gone
    const step = function* () { r.anim = 'walk'; r.t0 = S.t; yield* npcWalk(r, r.x - 22, 26); r.anim = 'run'; r.t0 = S.t; p.anim = 'hurt'; p.t0 = S.t; yield 0.35; p.anim = undefined; };
    p.facing = 1;
    yield say(D.recog);
    yield* step();
    yield say(D.recogCut);
    // he turns this way and that, like a child let go of in the market
    let turning = true;
    const turn = function* () { let k = 0; while (turning) { p.facing = k++ % 2 ? 1 : -1; yield* wait(0.55); } p.facing = 1; };
    yield* together(turn(), (function* () { yield* sayG(D.forget); turning = false; })());
    // the runner stops running on the spot and steps closer, a step at a time; something goes from Pak Pos each time
    const C = D.closer;
    for (let i = 0; i < C.length; i++) { yield say([C[i]]); if (i < 2) yield* step(); }
    // Pak Pos backs away; the protagonist steps in between
    r.anim = undefined;
    yield* together(npcWalk(p, KP.cam + ARENA.pos, 30), walkTo(KP.cam + 130, 60)());
    p.facing = 1; hero.facing = 1;
    yield say(D.stand);
    yield say(D.fightIn);
    yield* fight();
  }

  // ---- the fight -------------------------------------------------------------------------------------------------------
  let F = null, hint = 0;
  function newFight() {
    F = createHadang({ anims: X.meta.anims, seed: 27 + Math.floor(rnd() * 50) });
    F.player.x = Math.max(ARENA.left, hero.x - KP.cam); F.player.facing = 1;
    const r = npc('pelari'); F.foe.x = Math.min(ARENA.right, Math.max(F.player.x + 60, r.x - KP.cam)); F.foe.home = 300;
    S.fight = { F, t0: S.t, told: {}, ready: false, flinch: -9, posHit: -9, puffT: 0 };
    S.b2.shots = []; S.b2.dizzy = null;
  }
  const tellOnce = (k, s) => { const st = S.fight; if (!st.told[k]) { st.told[k] = true; think(s); } };
  function* fight() {
    S.lock = false; S.camTo = KP.cam;
    for (;;) {
      newFight(); hint = S.t;
      yield () => !!F.result;
      const ok = F.result === 'win', why = F.why;
      S.b2.shots = []; S.b2.dizzy = null;
      yield 0.8;
      if (ok) break;
      S.fight = null; S.lock = true;
      yield say(why === 'mem' ? D.loseMem : D.lose);
      yield* fadeTo(1, 0.6);
      hero.x = KP.cam + 130; pose('idle'); hero.facing = 1;
      Object.assign(npc('pelari'), { x: KP.cam + 300, facing: -1, anim: undefined, at: null, foot: FOOT });
      Object.assign(npc('pakpos'), { x: KP.cam + ARENA.pos, facing: 1, anim: undefined, at: null });
      yield* fadeTo(0, 0.6);
    }
    S.fight = null; S.lock = true;
    yield* won();
  }
  /** one tick of the fight: the input in, the figures out (the protagonist, the runner and Pak Pos placed from its state) */
  function fightTick(inp) {
    const st = S.fight; if (!st) return;
    if (st.stop > 0) { st.stop--; return; }                                              // hit stop: everything holds
    hadangStep(F, inp);
    const P = F.player, Fo = F.foe, r = npc('pelari'), p = npc('pakpos'), M = Fo.move, B = S.b2;
    hero.x = KP.cam + P.x; hero.facing = P.facing; hero.anim = P.anim; hero.t = F.t - P.at;
    r.x = KP.cam + Fo.x; r.facing = Fo.facing; r.foot = FOOT - Fo.y;
    const live = (name, at0) => { r.anim = name; r.at = null; r.t0 = S.t - (F.t - at0); };
    const crouch = () => { r.anim = 'land'; r.at = colAt('land', 1); };
    if (F.result === 'win') crouch();
    else if (Fo.stun > 0) { if (Fo.anim === 'hurt' && F.t - Fo.at < 0.3) live('hurt', Fo.at); else crouch(); }
    else if (M && (M.stage === 'tell' || M.stage === 'tell2')) crouch();               // the knees bend before he goes
    else if (S.t - st.flinch < 0.2) { r.anim = 'hurt'; r.at = null; r.t0 = st.flinch; }  // pushed: he rocks back
    else live(Fo.anim, Fo.at);
    // reeling: stars over his head while he is open
    B.dizzy = Fo.stun > 0.25 && Fo.reel ? { x: r.x, y: FOOT - 52 } : null;
    // Pak Pos, behind: he flinches when the runner reaches him; with less left he turns about, lost
    p.x = KP.cam + ARENA.pos;
    if (S.t - st.posHit < 0.9) { p.anim = 'land'; p.at = colAt('land', 1); }                     // reached: he sags, not struck
    else { p.anim = undefined; p.at = null; p.facing = F.pos.mem <= 1 ? (Math.floor(S.t / 1.4) % 2 ? 1 : -1) : 1; }
    // the envelopes kicked at the protagonist
    B.shots = F.shots.map((b) => ({ x: KP.cam + b.x, y: FOOT - b.y - 4, t0: S.t - (F.t - b.born), pop: !!b.pop }));
    for (const e of F.events) {
      if (e === 'swing') snd.play('whoosh', 0.7);
      else if (e === 'bossHit') { snd.play('thud', 1); fx('hit', r.x - Fo.facing * 5, FOOT - 17, P.facing < 0); fx('puff', r.x, FOOT, P.facing < 0); jolt(4, 1); st.flinch = S.t; }
      else if (e === 'chainHit') { snd.play('thud', 1.2); fx('hit', r.x - Fo.facing * 5, FOOT - 19, P.facing < 0); jolt(4, 1); st.flinch = S.t; tellOnce('combo', D.combo); }
      else if (e === 'bigHit') { snd.play('thud', 1.7); snd.play('oof'); fx('hit', r.x - Fo.facing * 5, FOOT - 18, P.facing < 0); fx('ring', r.x, FOOT - 20); fx('puff', r.x, FOOT, P.facing < 0); fx('puff', r.x + 10, FOOT, P.facing < 0); jolt(9, 3); st.flinch = S.t; }
      else if (e === 'hit') { snd.play('thud', 1.3); snd.play('oof'); fx('hit', hero.x + P.facing * 6, FOOT - 17, Fo.facing < 0); fx('puff', hero.x, FOOT, Fo.facing < 0); jolt(6, 2); }
      else if (e === 'block') { snd.play('block'); fx('guard', hero.x + P.facing * 9, FOOT - 22, P.facing < 0); jolt(2, 1); if (!st.ready) { st.ready = true; think(D.ready); } }
      else if (e === 'parry') { snd.play('parry'); fx('guard', hero.x + P.facing * 9, FOOT - 22, P.facing < 0); fx('ring', hero.x + P.facing * 12, FOOT - 22); jolt(7, 2); st.ready = true; tellOnce('parry', D.parry); }
      else if (e === 'tell') { snd.play('knee'); fx('puff', r.x - Fo.facing * 3, FOOT, Fo.facing < 0); tellOnce('tell', D.tell); }
      else if (e === 'passTell') tellOnce('pass', D.passTell);
      else if (e === 'sprint') tellOnce('sprint', D.sprint);
      else if (e === 'jump') { snd.play('whoosh', 0.5); fx('puff', r.x, FOOT, false); }
      else if (e === 'caught') { snd.play('thud', 1.5); snd.play('oof'); fx('hit', r.x, FOOT - 20, P.facing < 0); fx('ring', r.x, FOOT - 22); fx('puff', r.x, FOOT, false); jolt(9, 3); tellOnce('caught', D.caught); }
      else if (e === 'landed') { snd.play('thud', 0.4); fx('puff', r.x, FOOT, true); }
      else if (e === 'forget') {
        st.posHit = S.t; snd.play('fade'); jolt(3, 1);
        // the runner does not hit him: he reaches him, and a little of Pak Pos comes away, pale flakes off his head
        for (let q = 0; q < 8; q++) fx('flake', p.x - 6 + Math.floor(rnd() * 12), FOOT - 30 - Math.floor(rnd() * 14), false, { vx: 0.3 + rnd() * 0.5, vy: 1, ph: Math.floor(rnd() * 2) });
        bubble(D.memLost[Math.min(D.memLost.length - 1, F.pos.max - F.pos.mem - 1)], p.x);
      }
      else if (e === 'feint') tellOnce('feint', D.feint);
      else if (e === 'kickTell') { snd.play('knee'); tellOnce('letters', D.letters); }
      else if (e === 'shot') { snd.play('whoosh', 0.4); snd.play('paper'); }
      else if (e === 'blockShot') { snd.play('block'); fx('guard', hero.x + P.facing * 9, FOOT - 24, P.facing < 0); }
      else if (e === 'slow') think(D.slow);
      else if (e === 'win') snd.play('breath');
    }
    const running = M && (M.stage === 'dash' || M.stage === 'sprint' || M.stage === 'run' || M.kind === 'back');
    if (running && Fo.y === 0 && S.t - st.puffT > 0.15) { st.puffT = S.t; fx('puff', r.x - Fo.facing * 8, FOOT, Fo.facing < 0); snd.play('dash'); }
  }
  function* won() {
    const r = npc('pelari'), p = npc('pakpos'), B = S.b2, crouch = (n) => { n.anim = 'land'; n.at = colAt('land', 1); };
    r.foot = FOOT; crouch(r); hero.anim = 'idle'; hero.t = 0; B.dizzy = null;
    yield say(D.win);
    // ---- the cutscene: bars in, the wind gone, the camera in on the two of them; Pak Pos is the one who ends it ----
    S.cutscene = true; S.bars = 0; S.flash = 0;
    snd.play('swell');
    yield* together(tween((v) => { S.bars = v; }, 0, 1, 0.9), lookAt(r.x - 40, 1.6));
    yield say(D.cine1);
    // he walks past the protagonist, slow, the way one walks up to a start line, and stops before his runner
    hero.facing = 1; pose('idle');
    p.facing = 1;
    yield* npcWalk(p, r.x - 24, 20);
    p.facing = 1; crouch(p); snd.play('breath');
    yield* lookAt((p.x + r.x) / 2, 1.2);
    yield 0.6;
    yield say(D.cine2.slice(0, 1));
    // his number said out loud: the race's chalk line comes up out of the road under the runner's feet
    snd.play('heart', 2);
    yield say(D.cine2.slice(1));
    B.chalk = { x: r.x - 11, t0: S.t }; snd.play('rub');
    yield 0.9;
    r.anim = undefined; r.at = null;                                         // the runner lifts his head
    yield 0.5;
    yield say(D.cine3);
    p.anim = undefined; p.at = null;                                         // Pak Pos straightens, slowly
    yield 0.6;
    yield say(D.cine4);
    // the starter's pistol, from twenty years off: a flash, the light gone gold, and the runner is away to the city
    snd.play('pistol'); jolt(5, 2);
    B.ramp = { t0: S.t, dusk: [B.dusk, Math.min(1, B.dusk + 0.25)] };            // the flash and the gold, run by tick()
    r.facing = 1; r.anim = 'run'; r.t0 = S.t; r.at = null;
    fx('puff', r.x - 8, FOOT, true); fx('puff', r.x - 2, FOOT, true); snd.play('dash');
    yield say(D.bib.slice(0, 1));
    yield* lookAt(r.x + 90, 1.0);
    // he runs, knees high; a few strides on he starts to go, shrinking and washing out as he runs, flakes coming off him
    // on the evening wind, until a white cloth with 27 on it is left in the air, falling to the road
    const SP = 150;
    for (let k = 0; k < 24; k++) { r.x += SP / 60 * 2; if (k % 4 === 0) fx('puff', r.x - 8, FOOT, true); yield 2 / 60; }
    S.ghost = X.dissolveOf(r); r.hidden = true; snd.play('fade');
    const g = S.ghost;
    while (!g.done) {
      g.x += 2; const k = Math.min(1, (S.t - g.t0) * g.fps / g.frames.length), hgt = Math.max(6, Math.round(40 * (1 - k * 0.9)));
      for (let q = 0; q < 2; q++) fx('flake', g.x - 6 + Math.floor(rnd() * 12), FOOT - 3 - Math.floor(rnd() * hgt), false, { vx: 0.3 + rnd() * 0.5, vy: 1, ph: Math.floor(rnd() * 2) });
      yield 2 / 60;
    }
    const bx = g.x; S.ghost = null;
    // the cloth drifts down, rocking a px side to side, and lies on the road
    for (let k = 0; k <= 30; k++) { B.bib = { x: bx + (Math.floor(k / 5) % 2 ? 1 : 0) + Math.floor(k / 6), y: Math.round(FOOT - 34 + 28 * (k / 30) ** 1.4) }; yield 2 / 60; }
    B.bib = { x: bx + 5, y: FOOT - 6 }; snd.play('paper');
    yield say(D.bib.slice(1));
    yield* tween((v) => { S.bars = v; }, 1, 0, 0.8);
    S.cutscene = false; B.chalk = null;
    // Pak Pos walks over to it and picks it up; the protagonist comes along
    const bib = B.bib.x;
    yield* together(npcWalk(p, bib - 8, 34), walkTo(bib - 34, 46)());
    p.facing = 1; hero.facing = 1; crouch(p); yield 0.5;
    B.bib = null; snd.play('paper'); p.anim = undefined; p.at = null; p.facing = -1; yield 0.3;
    yield say(D.after);
    yield say(D.face);
    yield* homeward();
  }

  // ---- the walk home: the sky going from orange to violet, the lamps coming on, the kentongan, tea and a sarung -------
  function* homeward() {
    const p = npc('pakpos');
    Object.assign(S.b2, { dusk: 1, eve: 0, home: { step: 'walk', x0: hero.x }, tudung: true });
    S.camTo = null; X.camFollow(false);
    p.facing = -1; hero.facing = -1;
    S.lock = false;
  }
  /** the evening while the protagonist walks: Pak Pos beside, the sky by how far they have come, the beats by place */
  function homeTick(B) {
    const H = B.home, p = npc('pakpos'), x = hero.x;
    // the sky: the sunset turning to night over the walk back, never back again
    const k = Math.max(0, Math.min(0.88, (H.x0 - x) / 640));
    if (k > B.eve) B.eve = k;
    // Pak Pos keeps beside the protagonist (on the far side, a step behind) until he says goodbye
    if (!p.hidden && !H.gone && !X.busy()) {
      const want = x + 20, d = want - p.x;
      if (Math.abs(d) > 8) { p.anim = 'walk'; p.at = null; p.t0 ??= S.t; p.facing = Math.sign(d); p.x += Math.sign(d) * Math.min(52 * STEP, Math.abs(d)); }
      else if (p.anim === 'walk') { p.anim = undefined; p.t0 = 0; p.facing = -1; }
    }
    if (X.busy() || S.dlg) return;
    // going back east: it is dark that way, and the warung is the other way
    const east = H.step === 'warung' ? KP.house[1] + 30 : H.x0 + 60;
    if (x > east) { X.run(blockedEast()); return; }
    if (H.step === 'walk' && x < H.x0 - 120) { H.step = 'lamps'; X.run(walkTalk()); }
    else if (H.step === 'lamps' && x < KP.house[1]) { H.step = 'bye'; X.run(lampsOn()); }
    else if (H.step === 'bye' && x < KP.wall[0] - 10) { H.step = 'warung'; X.run(bye()); }
  }
  function* blockedEast() { S.lock = true; hero.x -= 6; hero.facing = -1; yield say(D.notThere); S.lock = false; }
  function* walkTalk() {
    yield* sayG(D.walk);
  }
  function* lampsOn() {
    const B = S.b2;
    // one by one, from the end of the road toward the warung: terrace lamps, the warung's bulb, the windows
    const on = function* () {
      for (let k = 0; k < ORDER.length; k++) {
        B.lit = k + 1;
        if (GLOW[ORDER[k]].kind === 'warung') B.lamps = true;
        yield* wait(0.22 + (k % 3) * 0.08);
      }
      B.lamps = true;
    };
    yield* together(on(), sayG(D.lamps));
    addProp(PROPS.upikEve);
    npc('upik').facing = 1; B.drawing = false;
  }
  function* bye() {
    S.lock = true;
    const p = npc('pakpos'); dropProp('upikEve'); S.b2.home.gone = true;
    if (p.anim === 'walk') { p.anim = undefined; p.t0 = 0; }
    p.facing = -1; hero.facing = 1;
    if (p.x < hero.x) { yield* npcWalk(p, hero.x + 22, 40); p.facing = -1; }
    yield say(D.bye);
    // he goes on to the mouth of the gang, and is gone round the corner
    walkOff(p, KP.gang - 30, 44, 'walk', (m) => { m.hidden = true; });
    hero.facing = -1;
    yield 1.6;
    // seven knocks on the kentongan at the pos ronda; Pak Ronda comes along with his torch and stops at the warung
    snd.play('tok', 7); think(D.kentongan);
    yield 4.6;
    const r = npc('ronda'); Object.assign(r, { x: S.cam - 30, foot: FOOT, anim: undefined, at: null, facing: 1, hidden: false });
    S.b2.senter = { x: r.x, dir: 1 };
    yield* npcWalk(r, KP.counter[1] + 26, 46, (m) => { S.b2.senter = { x: m.x, dir: m.facing }; });
    r.facing = -1; S.b2.senter = { x: r.x, dir: -1 };
    const s = npc('sumi'); s.facing = 1;
    yield* lookAt((KP.counter[0] + KP.counter[1]) / 2 + 20, 1.2);
    yield say(D.ronda2);
    S.b2.senter = null;
    // Nek Sumi brings tea and a sarung to the bench
    yield* walkTo(KP.seat.hero, 40)(); hero.facing = 1; S.heroFoot = KP.seatFoot; pose('sit'); snd.play('creak', 0.3);
    yield* lookAt(null, 1.0); S.camTo = null;
    yield* npcWalk(s, KP.seat.hero - 10, 40); s.facing = 1;
    snd.play('cup'); S.b2.tea = true; yield 0.4; S.b2.sarungFold = true; snd.play('paper'); yield 0.3;
    yield say(D.tea);
    yield* npcWalk(s, KP.sumi + 30, 40); s.facing = 1;
    S.heroFoot = null; pose('idle'); hero.x = KP.seat.hero - 4;
    setProps([PROPS.kursi, PROPS.kucing, PROPS.rondaW, PROPS.tidur]);
    S.lock = false;
  }
  function* upikEve() {
    dropProp('upikEve');
    const u = npc('upik'); u.facing = -1;
    yield say(D.upikEve);
    S.b2.seen.add('upik');
    // she goes home with her biscuit tin, into the house behind the wall
    walkOff(u, KP.house[0] + 30, 30, 'walk', (m) => { m.hidden = true; });
  }
  function* evening(id) {
    S.b2.seen.add(id);
    if (id === 'kursi') yield say(D.chairNight);
    else if (id === 'kucing') { snd.play('purr'); yield say(D.cat); }
    else if (id === 'rondaW') { npc('ronda').facing = 1; yield say(D.rondaTalk); npc('ronda').facing = -1; }
  }
  function* tidur() {
    const seen = ['kursi', 'kucing', 'rondaW'].filter((k) => S.b2.seen.has(k)).length;
    if (seen < 2) { yield say(D.sleepNotYet); return; }
    setProps([]);
    yield* night();
  }

  // ---- the first night ----------------------------------------------------------------------------------------------
  function* night() {
    S.lock = true;
    yield* walkTo(KP.seat.hero - 8, 36)(); hero.facing = 1;
    yield* fadeTo(1, 1.4);
    Object.assign(S.b2, { dusk: 0, eve: 0, night: true, lamps: true, tea: false, sarungFold: false, tudung: true, senter: null, home: null });
    for (const id of ['pakpos', 'upik', 'ronda', 'anak1', 'anak2', 'pelari']) npc(id).hidden = true;
    const s = npc('sumi'); Object.assign(s, { x: KP.counter[0] + 22, facing: 1, anim: undefined, at: null });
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
    const morningDone = () => { S.b2.said = new Set(['jemur', 'sepeda', 'anak', 'warung']); S.b2.greeted = true; seatKids(); setProps([PROPS.ronda, PROPS.menara, PROPS.jamWarung]); };
    if (from === 'awal') {
      S.card = { top: D.chapter, main: D.title, t0: S.t }; yield 4.2; S.card = null;
      yield* fadeTo(0, 1.4);
      yield say(D.arrive);
      yield* lookAt(KP.tower, 2.2); yield 0.4;
      yield say(D.tower);
      yield* lookAt(null, 1.8); S.camTo = null;
      S.lock = false; return;
    }
    morningDone();
    const kidsGone = () => { for (const id of ['anak1', 'anak2']) Object.assign(npc(id), { hidden: true, foot: FOOT, anim: undefined }); };
    if (from === 'warung') { hero.x = KP.gang - 30; X.camFollow(true); addProp(PROPS.duduk); }
    else if (from === 'upik') { kidsGone(); S.flags.ate = true; hero.x = KP.seat.hero + 4; X.camFollow(true); setProps([PROPS.upik]); }
    else { kidsGone(); S.flags.ate = S.flags.upik = true; setProps([]); }
    if (from === 'sore') { hero.x = KP.upik - 22; X.camFollow(true); yield* fadeTo(0, 0.8); yield* siang(); return; }
    if (from === 'fight') {
      S.b2.dusk = 0.6; S.b2.greeted = false; S.camTo = KP.cam; hero.x = KP.cam + 130; X.camFollow(true);
      Object.assign(npc('pakpos'), { hidden: false, x: KP.cam + ARENA.pos, facing: 1 }); Object.assign(npc('pelari'), { hidden: false, x: KP.cam + 280, facing: -1 });
      yield* fadeTo(0, 0.8); yield* fight(); return;
    }
    if (from === 'pulang') {
      S.b2.greeted = false; hero.x = KP.cam + 200; hero.facing = -1; X.camFollow(true);
      Object.assign(npc('pakpos'), { hidden: false, x: hero.x + 20, facing: -1 });
      yield* fadeTo(0, 0.8); yield* homeward(); return;
    }
    if (from === 'malam') { S.b2.greeted = false; S.b2.lit = ORDER.length; S.b2.lamps = true; hero.x = KP.seat.hero; X.camFollow(true); S.fade = 1; yield* night(); return; }
    yield* fadeTo(0, 1.0); S.lock = false;
  }

  return {
    start, tick, fightTick, reset,
    act: {
      ronda: () => clock('ronda'), menara: () => clock('menara'), jamWarung: () => clock('jamWarung'), duduk: sit, upik, surat,
      upikEve, kursi: () => evening('kursi'), kucing: () => evening('kucing'), rondaW: () => evening('rondaW'), tidur,
    },
    get fighting() { return !!S.fight; },
    get F() { return F; },
    hintOn() { return S.fight && S.t - hint < 9 && !S.fight.ready; },
    ARENA,
  };
}

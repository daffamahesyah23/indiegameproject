// "Adu Peran": the stage fight's rules, with no DOM and no drawing, on a fixed 1/60 s tick. Everything that happens
// comes from the state, the input and a seeded random stream, so the same seed and the same inputs give the same fight
// (the tests in ../tools/test-fight.mjs rely on it).
//
// The player and the stand-in each have keyakinan (conviction) in place of HP. The stand-in throws balon kata (lines);
// the player holds them (guard), throws them back with a guard timed just before they land (reflect), rebuts up close
// (light attack), and, with the meter full, says a kalimat sendiri (their own sentence). The spotlight drifts across the
// stage: inside it rebuttals hit harder but the lines are aimed at you; in the shadow nobody aims at you, but your
// conviction slowly drains and the stand-in performs unopposed, getting his back.

import { rng } from '../../playground/src/core/pixel.js';
import { lengthOf, markOf } from '../../playground/src/world/animator.js';
import { linesOf } from './lines.js';

export const STEP = 1 / 60;
export const ARENA = { left: 44, right: 340, foot: 190, chest: 162 };

export const TUNE = {
  walk: 52,                 // px/s
  attackRange: 38,          // px in front of the player
  attackHit: markOf('light', 'hit'),  // seconds into the light attack when it lands: its thrust frames (animator.js)
  attackDmg: 5,
  spotMul: 1.5,             // rebuttals in the spotlight
  perfect: 0.18,            // a guard started this soon before a line lands throws it back
  chip: 3,                  // a held line still costs a little
  lineDmg: [12, 15],        // phase 1, phase 2
  reflectDmg: 9,
  reflectSpeed: 1.6,
  ownDmg: 22,
  meterReflect: 34,
  meterPop: 10,
  drain: 2.5,               // per second in the shadow
  regen: 3,                 // the stand-in's, per second, while the player hides
  interval: [1.7, 1.15],    // between lines, phase 1 and 2
  speed: [72, 92],
  truthSlow: 1.35,          // the truth known: fewer lines
  truthMax: 70,             // and a weaker stand-in
  spot: { center: 192, swing: 112, period: 14, r: 34 },
  hitBox: 8,
};

/** the spotlight's centre at time t: a slow sway across the stage (a pure function of time) */
export function spotX(t) {
  const P = TUNE.spot;
  return Math.round(P.center + P.swing * Math.sin((t * 2 * Math.PI) / P.period));
}

/** the length of a one-shot animation, s: the same whole ticks the figures are drawn on (animator.js) */
export const animLen = (anims, name) => lengthOf({ anims }, name);

/**
 * @param {{ anims: object, cast: object, seed?: number, truth?: boolean }} o
 */
export function createFight({ anims, cast, seed = 1, truth = false }) {
  const max = truth ? TUNE.truthMax : 100;
  return {
    t: 0, seed, truth, cast, anims, rand: rng(seed),
    result: null, resultT: 0,
    player: { x: 104, facing: 1, k: 100, max: 100, meter: 0, anim: 'idle', at: 0, lock: 0, guardStart: -9, hitDone: false, inSpot: false },
    foe: { x: 292, facing: -1, k: max, max, anim: 'idle', at: 0, lock: 0, next: 1.2, phase: 1, gone: false },
    bubbles: [],
    events: [],             // what happened this tick (for sound, shake and the HUD); cleared every step
    nextId: 1,
  };
}

function setAnim(a, name, t) { if (a.anim !== name) { a.anim = name; a.at = t; } }

/**
 * One tick. `input`: { left, right, guard (held), guardPressed, attackPressed, specialPressed }.
 */
export function step(S, input, dt = STEP) {
  S.events.length = 0;
  S.t += dt;
  const P = S.player, F = S.foe, A = S.anims, t = S.t;
  const spot = spotX(t);
  P.inSpot = Math.abs(P.x - spot) <= TUNE.spot.r;
  const mul = P.inSpot ? TUNE.spotMul : 1;

  if (S.result) { endStep(S, dt); moveBubbles(S, dt); return S; }

  // ---- the player ---------------------------------------------------------------------------------------------------
  P.lock = Math.max(0, P.lock - dt);
  if (P.lock === 0) {
    if (input.specialPressed && P.meter >= 100) {
      P.meter = 0; P.lock = 0.5; setAnim(P, 'talk', t);
      for (const b of S.bubbles) if (b.kind === 'line' || b.kind === 'stray') b.pop = t;
      S.bubbles.push({ id: S.nextId++, kind: 'own', text: S.cast.own[0], x: P.x + P.facing * 10, y: ARENA.chest - 6, vx: P.facing * 120, vy: 0, dmg: TUNE.ownDmg, born: t, pop: 0 });
      S.events.push('own');
    } else if (input.attackPressed) {
      P.lock = animLen(A, 'light'); P.hitDone = false; setAnim(P, 'light', t);
      S.events.push('swing');
    } else if (input.guard) {
      if (P.anim !== 'guard') P.guardStart = t;   // the timing of a reflect counts from raising the guard
      setAnim(P, 'guard', t);
    } else {
      const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      if (dir) { P.facing = dir; P.x = clamp(P.x + dir * TUNE.walk * dt, ARENA.left, ARENA.right); setAnim(P, 'walk', t); }
      else setAnim(P, 'idle', t);
    }
  }
  // the light attack lands once, in its active frames
  if (P.anim === 'light' && !P.hitDone) {
    const into = t - P.at;
    if (into >= TUNE.attackHit[0] && into <= TUNE.attackHit[1]) {
      P.hitDone = true;
      const dx = (F.x - P.x) * P.facing;
      if (dx > 0 && dx <= TUNE.attackRange && !F.gone) { hurtFoe(S, TUNE.attackDmg * mul); S.events.push('rebut'); }
      for (const b of S.bubbles) {
        if (b.kind !== 'line' || b.pop) continue;
        const bx = (b.x - P.x) * P.facing;
        if (bx > -4 && bx <= TUNE.attackRange) { b.pop = t; P.meter = Math.min(100, P.meter + TUNE.meterPop); S.events.push('pop'); }
      }
    }
  }
  // the shadow: safe, but the conviction slips away and the stand-in gets his back
  if (!P.inSpot) {
    P.k = Math.max(0, P.k - TUNE.drain * dt);
    F.k = Math.min(F.max, F.k + TUNE.regen * dt);
  }

  // ---- the stand-in -------------------------------------------------------------------------------------------------
  F.lock = Math.max(0, F.lock - dt);
  F.facing = P.x < F.x ? -1 : 1;
  F.phase = F.k < F.max * 0.5 ? 2 : 1;
  if (F.lock === 0) {
    // he loves the spotlight: he drifts toward it, but keeps his distance from the player
    let target = clamp(spot, ARENA.left + 20, ARENA.right);
    const side = F.x >= P.x ? 1 : -1;
    if (Math.abs(target - P.x) < 70 || Math.sign(target - P.x) !== side) target = clamp(P.x + side * 70, ARENA.left, ARENA.right);
    const d = target - F.x;
    if (Math.abs(d) > 2) { F.x += Math.sign(d) * Math.min(Math.abs(d), 30 * dt); setAnim(F, 'walk', t); } else setAnim(F, 'idle', t);
    F.next -= dt;
    if (F.next <= 0) launch(S, spot);
  }

  moveBubbles(S, dt);
  collide(S, mul);

  if (F.k <= 0) { S.result = 'win'; S.resultT = t; setAnim(F, 'defeat', t); setAnim(P, 'idle', t); S.events.push('win'); }
  else if (P.k <= 0) { S.result = 'lose'; S.resultT = t; setAnim(P, 'defeat', t); setAnim(F, 'talk', t); S.events.push('lose'); }
  return S;
}

function launch(S, spot) {
  const P = S.player, F = S.foe, ph = F.phase - 1;
  const lines = linesOf(S.cast, F.phase, S.truth);
  const line = lines[Math.floor(S.rand() * lines.length)];
  const aimed = P.inSpot;
  const sp = TUNE.speed[ph];
  S.bubbles.push({
    id: S.nextId++, kind: aimed ? 'line' : 'stray', text: line.text,
    x: F.x + F.facing * 12, y: ARENA.chest + (aimed ? 0 : -4),
    vx: F.facing * sp * (aimed ? 1 : 0.35), vy: aimed ? 0 : -26,
    dmg: TUNE.lineDmg[ph], born: S.t, pop: 0,
  });
  let gap = TUNE.interval[ph] * (0.85 + 0.3 * S.rand());
  if (S.truth) gap *= TUNE.truthSlow;
  F.next = gap; F.lock = 0.45; setAnim(F, 'talk', S.t);
  S.events.push(aimed ? 'line' : 'stray');
}

function moveBubbles(S, dt) {
  const t = S.t;
  for (const b of S.bubbles) { if (b.pop) continue; b.x += b.vx * dt; b.y += b.vy * dt; }
  S.bubbles = S.bubbles.filter((b) => (b.pop ? t - b.pop < 0.25 : b.x > -80 && b.x < 470 && b.y > 60));
}

function collide(S, mul) {
  const P = S.player, F = S.foe, t = S.t;
  for (const b of S.bubbles) {
    if (b.pop) continue;
    if (b.kind === 'line' && Math.abs(b.x - P.x) <= TUNE.hitBox) {
      if (P.anim === 'guard') {
        if (t - P.guardStart <= TUNE.perfect) {
          b.kind = 'reflect'; b.vx = -b.vx * TUNE.reflectSpeed; b.dmg = TUNE.reflectDmg * mul; b.born = t;
          P.meter = Math.min(100, P.meter + TUNE.meterReflect); S.events.push('reflect');
        } else { b.pop = t; P.k = Math.max(0, P.k - TUNE.chip); S.events.push('block'); }
      } else {
        b.pop = t; P.k = Math.max(0, P.k - b.dmg);
        P.lock = animLen(S.anims, 'hurt'); setAnim(P, 'hurt', t); S.events.push('hit');
      }
    } else if ((b.kind === 'reflect' || b.kind === 'own') && !F.gone && Math.abs(b.x - F.x) <= TUNE.hitBox + 2) {
      b.pop = t; hurtFoe(S, b.dmg); S.events.push(b.kind === 'own' ? 'ownHit' : 'reflectHit');
    }
  }
}

function hurtFoe(S, dmg) {
  const F = S.foe;
  F.k = Math.max(0, F.k - dmg);
  F.lock = animLen(S.anims, 'hurt'); setAnim(F, 'hurt', S.t);
  F.next = Math.max(F.next, 0.5);
}

// after the fight: the loser plays out; the stand-in who forgot his lines walks off the stage
function endStep(S, dt) {
  const F = S.foe, t = S.t;
  if (S.result === 'win' && t - S.resultT > animLen(S.anims, 'defeat') + 0.8 && !F.gone) {
    F.facing = 1; setAnim(F, 'walk', t); F.x += 40 * dt;
    if (F.x > 420) F.gone = true;
  }
}

/** a simple player for demos and tests: walks into the light, guards in time, rebuts up close, speaks when it can */
export function autopilot(S) {
  const P = S.player, F = S.foe, spot = spotX(S.t);
  const inp = { left: false, right: false, guard: false, guardPressed: false, attackPressed: false, specialPressed: false };
  if (S.result) return inp;
  const incoming = S.bubbles.find((b) => b.kind === 'line' && !b.pop && Math.sign(P.x - b.x) === Math.sign(b.vx));
  const eta = incoming ? Math.abs(incoming.x - P.x) / Math.abs(incoming.vx) : 99;
  if (eta < 0.12) { inp.guard = true; inp.guardPressed = P.anim !== 'guard'; return inp; }
  if (P.meter >= 100) { inp.specialPressed = true; return inp; }
  const dx = (F.x - P.x) * P.facing;
  // a rebuttal locks the body for its whole swing: start one only if no line lands before it ends
  if (dx > 0 && dx < TUNE.attackRange - 4 && P.lock === 0 && eta > animLen(S.anims, 'light') + 0.1) { inp.attackPressed = true; return inp; }
  const goal = Math.abs(F.x - spot) < 60 ? F.x - Math.sign(F.x - P.x || 1) * 30 : spot;
  if (Math.abs(goal - P.x) > 3) { if (goal > P.x) inp.right = true; else inp.left = true; }
  return inp;
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

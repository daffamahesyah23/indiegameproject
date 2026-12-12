// The boss fight's rules, with no DOM and no drawing, on a fixed 1/60 s tick. Everything comes from the state, the
// input and a seeded random stream, so the same seed and the same inputs give the same fight (tools/test-fight.mjs).
//
// Three things to know:
//   A / D walk.  J attacks (it lands in the sword's thrust frames).  K held guards: it turns you toward the boss and
//   stops his slash and his bolt, but you cannot attack or walk while guarding.
//   The boss always warns before a move (he flashes and holds still). A slam marks the ground: no guard stops it,
//   walk out of the mark.
//   HP to zero: the boss falls and you win; yours to zero and you lose. R starts again.

import { rng } from '../../playground/src/core/pixel.js';
import { lengthOf, markOf } from '../../playground/src/world/animator.js';
import { MOVES } from './bosses.js';

export const STEP = 1 / 60;
export const ARENA = { left: 30, right: 354, foot: 190, chest: 166 };

export const TUNE = {
  walk: 56,                    // px/s
  reach: 38,                   // the player's sword, px in front
  hit: markOf('light', 'hit'), // seconds into the attack when it can land (animator.js)
  dmg: 7,
  phase2: 0.5,                 // below this share of HP the boss tells and rests quicker
  quick: 0.72,
  keep: 58,                    // the distance the boss walks to between moves
  hitBox: 9,                   // a bolt touches you this close
};

/** the length of a one-shot animation, s: the same whole ticks the figures are drawn on */
export const animLen = (anims, name) => lengthOf({ anims }, name);

/** @param {{ anims: object, boss: object, seed?: number }} o */
export function createFight({ anims, boss, seed = 1 }) {
  return {
    t: 0, seed, anims, boss, rand: rng(seed),
    player: { x: 96, facing: 1, hp: 100, max: 100, anim: 'idle', at: 0, lock: 0, hitDone: false },
    foe: { x: 288, facing: -1, hp: boss.hp, max: boss.hp, anim: 'idle', at: 0, lock: 0, next: 1.2, move: null },
    shots: [], marks: [], events: [], result: null, resultT: 0, nextId: 1,
  };
}

function setAnim(a, name, t) { if (a.anim !== name) { a.anim = name; a.at = t; } }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const quick = (S) => (S.foe.hp < S.foe.max * TUNE.phase2 ? TUNE.quick : 1);
/** the player is guarding toward something at x */
const guards = (P, x) => P.anim === 'guard' && Math.sign(x - P.x || 1) === P.facing;

/** one tick. input: { left, right, guard, attackPressed } */
export function step(S, input, dt = STEP) {
  S.events.length = 0;
  S.t += dt;
  if (S.result) { endStep(S); return S; }
  playerStep(S, input, dt);
  foeStep(S, dt);
  shotStep(S, dt);
  if (S.foe.hp <= 0) { S.result = 'win'; S.resultT = S.t; S.foe.move = null; S.shots = []; S.marks = []; setAnim(S.foe, 'defeat', S.t); setAnim(S.player, 'idle', S.t); S.events.push('win'); }
  else if (S.player.hp <= 0) { S.result = 'lose'; S.resultT = S.t; S.foe.move = null; S.shots = []; S.marks = []; setAnim(S.player, 'defeat', S.t); setAnim(S.foe, 'idle', S.t); S.events.push('lose'); }
  return S;
}

function playerStep(S, inp, dt) {
  const P = S.player, F = S.foe, t = S.t;
  P.lock = Math.max(0, P.lock - dt);
  if (P.lock === 0) {
    if (inp.attackPressed) { P.lock = animLen(S.anims, 'light'); P.hitDone = false; setAnim(P, 'light', t); S.events.push('swing'); }
    else if (inp.guard) { P.facing = Math.sign(F.x - P.x) || P.facing; setAnim(P, 'guard', t); }
    else {
      const dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
      if (dir) { P.facing = dir; P.x = clamp(P.x + dir * TUNE.walk * dt, ARENA.left, ARENA.right); setAnim(P, 'walk', t); }
      else setAnim(P, 'idle', t);
    }
  }
  // the attack lands once, in its thrust frames
  if (P.anim === 'light' && !P.hitDone) {
    const into = t - P.at;
    if (into >= TUNE.hit[0] && into <= TUNE.hit[1]) {
      P.hitDone = true;
      const dx = (F.x - P.x) * P.facing;
      if (dx > 0 && dx <= TUNE.reach) {
        F.hp = Math.max(0, F.hp - TUNE.dmg); S.events.push('bossHit');
        if (!F.move) { F.lock = animLen(S.anims, 'hurt'); setAnim(F, 'hurt', t); }   // mid-move he does not flinch
      }
    }
  }
}

function hurtPlayer(S, dmg) {
  const P = S.player;
  P.hp = Math.max(0, P.hp - dmg);
  P.lock = animLen(S.anims, 'hurt'); setAnim(P, 'hurt', S.t); S.events.push('hit');
}

function pickMove(S) {
  const W = S.boss.moves, total = Object.values(W).reduce((a, b) => a + b, 0);
  let r = S.rand() * total;
  for (const [k, w] of Object.entries(W)) { if (r < w) return k; r -= w; }
  return Object.keys(W)[0];
}

function foeStep(S, dt) {
  const F = S.foe, P = S.player, t = S.t, B = S.boss;
  F.lock = Math.max(0, F.lock - dt);
  const M = F.move;
  if (!M) {
    F.next -= dt;          // hitting him does not stop the clock to his next move
    if (F.lock > 0) return;
    F.facing = Math.sign(P.x - F.x) || F.facing;
    if (F.next <= 0) {   // a new move: it always starts with a tell
      const kind = pickMove(S), D = MOVES[kind];
      F.move = { kind, stage: 'tell', at: t, len: (D.tell * quick(S)) / 60, done: false };
      if (kind === 'slam') S.marks.push({ id: S.nextId++, x: Math.round(P.x), r: D.radius, born: t });
      setAnim(F, 'guard', t); S.events.push('tell');
      return;
    }
    const d = P.x - F.x;   // walk to a little out of reach, then wait
    if (Math.abs(d) > TUNE.keep + 4) { F.x += Math.sign(d) * B.speed * dt; setAnim(F, 'walk', t); }
    else if (Math.abs(d) < TUNE.keep - 20) { F.x = clamp(F.x - Math.sign(d || 1) * B.speed * 0.6 * dt, ARENA.left, ARENA.right); setAnim(F, 'walk', t); F.facing = Math.sign(d) || F.facing; }
    else setAnim(F, 'idle', t);
    F.facing = Math.sign(d) || F.facing;
    return;
  }
  const D = MOVES[M.kind], into = t - M.at;
  if (M.stage === 'tell') {
    if (M.kind !== 'slam') F.facing = Math.sign(P.x - F.x) || F.facing;
    if (into >= M.len) { M.stage = M.kind === 'slash' ? 'dash' : 'act'; M.at = t; setAnim(F, M.kind === 'slash' ? 'run' : M.kind === 'slam' ? 'heavy' : 'light', t); }
    return;
  }
  if (M.stage === 'dash') {   // the slash closes the distance first, fast
    const d = P.x - F.x;
    if (Math.abs(d) > D.reach - 8 && into < 0.6) { F.x = clamp(F.x + Math.sign(d) * D.dash * dt, ARENA.left, ARENA.right); return; }
    M.stage = 'act'; M.at = t; setAnim(F, 'light', t);
    return;
  }
  if (M.stage === 'act') {
    const name = M.kind === 'slam' ? 'heavy' : 'light', mark = markOf(name, 'hit');
    if (!M.done && into >= mark[0]) {
      M.done = true;
      if (M.kind === 'slash') {
        const dx = (P.x - F.x) * F.facing;
        if (dx > 0 && dx <= D.reach) { if (guards(P, F.x)) S.events.push('block'); else hurtPlayer(S, D.dmg); }
      } else if (M.kind === 'shot') {
        S.shots.push({ id: S.nextId++, x: F.x + F.facing * 20, y: ARENA.chest, vx: F.facing * D.speed, dmg: D.dmg, born: t, pop: 0 });
        S.events.push('shot');
      } else {
        const mk = S.marks.shift();
        if (mk && Math.abs(P.x - mk.x) <= mk.r) hurtPlayer(S, D.dmg);
        S.events.push('slam');
      }
    }
    if (into >= animLen(S.anims, name)) { M.stage = 'rest'; M.at = t; M.len = (D.rest * quick(S)) / 60; setAnim(F, 'idle', t); }
    return;
  }
  if (M.stage === 'rest' && into >= M.len) {
    F.move = null;
    F.next = (B.gap[0] + (B.gap[1] - B.gap[0]) * S.rand()) * quick(S);
  }
}

function shotStep(S, dt) {
  const P = S.player, t = S.t;
  for (const b of S.shots) {
    if (b.pop) continue;
    b.x += b.vx * dt;
    if (Math.abs(b.x - P.x) <= TUNE.hitBox && P.anim !== 'defeat') {
      b.pop = t;
      if (guards(P, b.x - b.vx)) S.events.push('block'); else hurtPlayer(S, b.dmg);
    }
  }
  S.shots = S.shots.filter((b) => (b.pop ? t - b.pop < 0.2 : b.x > -20 && b.x < 404));
}

function endStep(S) {
  const F = S.foe, P = S.player;
  if (S.result === 'win') setAnim(P, 'idle', S.t);
  else setAnim(F, 'idle', S.t);
}

/** a simple player for demos and tests: walks out of slam marks, guards bolts and slashes, attacks when it is safe */
export function autopilot(S) {
  const P = S.player, F = S.foe, M = F.move;
  const inp = { left: false, right: false, guard: false, attackPressed: false };
  if (S.result) return inp;
  // a slam mark under you: walk out of it, away from the wall
  const mk = S.marks.find((m) => Math.abs(P.x - m.x) <= m.r + 6);
  if (mk) {
    let dir = P.x >= mk.x ? 1 : -1;
    if (P.x + dir * (mk.r + 10) > ARENA.right || P.x + dir * (mk.r + 10) < ARENA.left) dir = -dir;
    if (dir > 0) inp.right = true; else inp.left = true;
    return inp;
  }
  // a bolt about to land, or a slash coming: guard
  const bolt = S.shots.find((b) => !b.pop && Math.sign(P.x - b.x) === Math.sign(b.vx) && Math.abs(b.x - P.x) / Math.abs(b.vx) < 0.3);
  const slash = M && M.kind === 'slash' && (M.stage === 'dash' || (M.stage === 'act' && !M.done) || (M.stage === 'tell' && S.t - M.at > M.len - 0.15));
  if (bolt || slash) { inp.guard = true; return inp; }
  // attack when he is in reach and nothing lands before the swing ends
  const dist = Math.abs(F.x - P.x), facing = Math.sign(F.x - P.x) === P.facing;
  const safe = !M || M.stage === 'rest' || (M.stage === 'tell' && M.kind !== 'slash' && M.len - (S.t - M.at) > animLen(S.anims, 'light') + 0.05);
  if (dist <= TUNE.reach - 6 && facing && safe && P.lock === 0) { inp.attackPressed = true; return inp; }
  if (dist > TUNE.reach - 10 && safe) { if (F.x > P.x) inp.right = true; else inp.left = true; }
  else if (!facing) { if (F.x > P.x) inp.right = true; else inp.left = true; }
  return inp;
}

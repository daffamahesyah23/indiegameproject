// Bab 2: the fight with Pak Pos's runner (story/buku/01_bagian_satu.md). The runner does not want to fight the
// protagonist: he wants to get past, to Pak Pos, and every time he touches him one more thing goes from Pak Pos's face
// (three: his gang, his number, his name). The protagonist stands between them, bare hands. Rules only: no DOM, no
// drawing, a fixed 1/60 s tick, a seeded random stream, so the same inputs give the same fight.
//
// What the runner does (every move starts with a tell the player can read):
//   lunge   the knees bend (the crouch), then he dashes at you. Guard (hold) stops him; a guard raised just as he
//           arrives (the last 0.2 s) is a parry: he reels for a long moment. Unguarded, it knocks your breath out.
//   pass    he backs off a few steps, then sprints and jumps over you toward Pak Pos. A push while he is in the air in
//           front of you brings him down hard; miss it and he lands behind you and touches Pak Pos.
//   feint   (from the second phase) the knees bend, he stops and waits for your arms to come down, then goes quickly.
//   letters (from the second phase) he kicks Pak Pos's scattered envelopes at you, three in a row: guard each.
// Between moves he rests a moment: that is when a push lands. Three pushes in a row on a reeling runner is a big push.
// In the last phase he slows down (the book: "Sampai akhirnya ia melambat").

import { rng } from '../../playground/src/core/pixel.js';
import { lengthOf, markOf } from '../../playground/src/world/animator.js';

export const STEP = 1 / 60;
export const ARENA = { left: 46, right: 366, pos: 30, chest: 22 };
export const TUNE = {
  walk: 60, reach: 30, hit: markOf('light', 'hit'),
  push: 8, chainPush: 6, bigPush: 16, chainGap: 0.7, caughtDmg: 16,
  keep: 74, speed: 52, dash: 250, slowDash: 160,
  tell: [0.6, 0.46, 0.8], rest: [0.8, 0.55, 1.1], gap: [[0.7, 1.2], [0.45, 0.9], [0.9, 1.4]],
  parryWin: 0.2, blockStun: 0.75, lungeDmg: [12, 15, 10], shotDmg: 5, shotSpeed: 150,
  jumpLen: 0.8, jumpH: 26, jumpDist: 100, catchReach: 38, runUp: 0.75,
};
const animLen = (anims, n) => lengthOf({ anims }, n);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function createHadang({ anims, seed = 27, hp = 140 }) {
  return {
    t: 0, rand: rng(seed), anims, events: [], result: null, why: null, phase: 1, lunges: 0,
    player: { x: 130, facing: 1, hp: 100, max: 100, anim: 'idle', at: 0, lock: 0, guardAt: -9, hitDone: true, chain: 0, chainT: -9 },
    foe: { x: 300, facing: -1, hp, max: hp, anim: 'idle', at: 0, y: 0, move: null, next: 1.4, stun: 0, reel: false, home: 300, flinch: 0 },
    pos: { x: ARENA.pos, mem: 3, max: 3, at: -9 },
    shots: [],
  };
}

function setAnim(a, name, t) { if (a.anim !== name) { a.anim = name; a.at = t; } }
const guarding = (P, x) => P.anim === 'guard' && Math.sign(x - P.x || 1) === P.facing;

export function step(S, inp, dt = STEP) {
  S.events.length = 0; S.t += dt;
  if (S.result) { if (S.result === 'win') setAnim(S.player, 'idle', S.t); return S; }
  const F = S.foe;
  const ph = F.hp > F.max * 0.6 ? 1 : F.hp > F.max * 0.28 ? 2 : 3;
  if (ph !== S.phase) { S.phase = ph; S.events.push(ph === 3 ? 'slow' : 'phase2'); }
  playerStep(S, inp, dt);
  foeStep(S, dt);
  shotStep(S, dt);
  if (F.hp <= 0) { S.result = 'win'; F.move = null; F.y = 0; F.stun = 0; S.shots = []; setAnim(F, 'idle', S.t); S.events.push('win'); }
  else if (S.player.hp <= 0) { S.result = 'lose'; S.why = 'hp'; F.move = null; F.y = 0; S.shots = []; setAnim(S.player, 'defeat', S.t); S.events.push('lose'); }
  else if (S.pos.mem <= 0) { S.result = 'lose'; S.why = 'mem'; F.move = null; F.y = 0; S.shots = []; S.events.push('lose'); }
  return S;
}

function playerStep(S, inp, dt) {
  const P = S.player, F = S.foe, t = S.t;
  P.lock = Math.max(0, P.lock - dt);
  if (inp.guard && P.anim !== 'guard' && P.lock === 0) P.guardAt = t;
  if (P.lock === 0) {
    if (inp.attackPressed) { P.lock = animLen(S.anims, 'light'); P.hitDone = false; setAnim(P, 'light', t); S.events.push('swing'); }
    else if (inp.guard) { P.facing = Math.sign(F.x - P.x) || P.facing; setAnim(P, 'guard', t); }
    else {
      const dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
      if (dir) { P.facing = dir; P.x = clamp(P.x + dir * TUNE.walk * dt, ARENA.left, ARENA.right); setAnim(P, 'walk', t); }
      else setAnim(P, 'idle', t);
    }
  }
  // the push lands once, in its thrust frames
  if (P.anim === 'light' && !P.hitDone) {
    const into = t - P.at;
    if (into >= TUNE.hit[0] && into <= TUNE.hit[1]) {
      P.hitDone = true;
      const dx = (F.x - P.x) * P.facing, M = F.move;
      // in the air over you: brought down
      if (M && M.kind === 'pass' && (M.stage === 'air' || (M.stage === 'sprint' && F.x - P.x <= TUNE.reach + 6)) && Math.abs(F.x - P.x) <= TUNE.catchReach) {
        F.hp = Math.max(0, F.hp - TUNE.caughtDmg); F.move = null; F.y = 0; F.stun = 1.6; F.reel = true; F.x = clamp(P.x + 16, ARENA.left, ARENA.right);
        setAnim(F, 'hurt', t); P.chain = 0; P.chainT = t; S.events.push('caught'); return;
      }
      if (dx > 0 && dx <= TUNE.reach && F.y < 6) {
        const reeling = F.stun > 0 && F.reel;
        P.chain = reeling && t - P.chainT < TUNE.chainGap + 0.4 ? P.chain + 1 : 1; P.chainT = t;
        if (reeling && P.chain >= 3) {
          F.hp = Math.max(0, F.hp - TUNE.bigPush); F.stun = 0; F.reel = false; F.move = null; P.chain = 0;
          F.x = clamp(F.x + P.facing * 38, ARENA.left, ARENA.right); setAnim(F, 'hurt', t); F.flinch = t; F.next = 1.0;
          S.events.push('bigHit');
        } else {
          F.hp = Math.max(0, F.hp - (reeling ? TUNE.chainPush : TUNE.push));
          F.x = clamp(F.x + P.facing * (reeling ? 4 : 8), ARENA.left, ARENA.right);
          if (!reeling) { if (M && M.stage !== 'dash') F.move = null; F.next = Math.max(F.next, 0.5); }
          F.flinch = t; S.events.push(reeling ? 'chainHit' : 'bossHit');
        }
      }
    }
  }
}

function hurtPlayer(S, dmg, push) {
  const P = S.player;
  P.hp = Math.max(0, P.hp - dmg); P.x = clamp(P.x - push, ARENA.left, ARENA.right);
  P.lock = animLen(S.anims, 'hurt'); setAnim(P, 'hurt', S.t); S.events.push('hit');
}

function pick(S) {
  const ph = S.phase, r = S.rand();
  if (S.lunges < 2) return 'lunge';                                     // two plain lunges first: learn the knees
  if (ph === 1) return r < 0.72 ? 'lunge' : 'pass';
  if (ph === 2) return r < 0.34 ? 'lunge' : r < 0.56 ? 'feint' : r < 0.78 ? 'pass' : 'letters';
  return r < 0.6 ? 'lunge' : 'pass';
}

function startRest(S) {
  const F = S.foe, ph = S.phase;
  F.move = { kind: 'rest', stage: 'rest', at: S.t, len: TUNE.rest[ph - 1] };
  setAnim(F, 'idle', S.t);
}

function touchPos(S) {
  const F = S.foe, p = S.pos;
  p.mem = Math.max(0, p.mem - 1); p.at = S.t; S.events.push('forget');
  F.move = { kind: 'back', stage: 'back', at: S.t }; F.y = 0; setAnim(F, 'run', S.t);
}

function foeStep(S, dt) {
  const F = S.foe, P = S.player, t = S.t, ph = S.phase, M = F.move;
  // reeling (after a parry, or brought down): he stands where he is, open
  if (F.stun > 0) {
    F.stun = Math.max(0, F.stun - dt);
    if (F.stun === 0) { F.reel = false; F.next = 0.5; setAnim(F, 'idle', t); }
    else if (F.anim !== 'hurt' || t - F.at > animLen(S.anims, 'hurt')) setAnim(F, 'land', t);
    return;
  }
  // past the protagonist (he walked round, or the protagonist stepped aside): straight to Pak Pos
  if ((!M || M.kind === 'rest') && F.x < P.x - 12) { F.move = { kind: 'run', stage: 'run', at: t }; setAnim(F, 'run', t); }
  const m = F.move;
  if (!m) {
    F.next -= dt;
    F.facing = -1;
    if (F.next <= 0) {
      const kind = pick(S);
      if (kind === 'lunge') S.lunges++;
      F.move = { kind, stage: kind === 'pass' ? 'back' : 'tell', at: t, x0: F.x, shots: 0 };
      if (kind === 'pass') { F.facing = 1; setAnim(F, 'run', t); S.events.push('passTell'); }
      else { setAnim(F, 'land', t); S.events.push(kind === 'letters' ? 'kickTell' : 'tell'); }
      return;
    }
    // keep a little out of reach, on his side of the protagonist; flinching from a push holds him a moment
    if (t - F.flinch < 0.22) return;
    const want = P.x + TUNE.keep, d = want - F.x;
    if (Math.abs(d) > 4) { F.x = clamp(F.x + Math.sign(d) * TUNE.speed * dt, ARENA.left, ARENA.right); setAnim(F, 'walk', t); }
    else setAnim(F, 'idle', t);
    return;
  }
  const into = t - m.at, tell = TUNE.tell[ph - 1];
  switch (m.kind) {
    case 'rest':
      if (into >= m.len) { F.move = null; const g = TUNE.gap[ph - 1]; F.next = g[0] + (g[1] - g[0]) * S.rand(); }
      return;
    case 'back':     // after touching Pak Pos he runs back to his place by the bridge
      F.facing = 1; F.x = clamp(F.x + TUNE.dash * 0.5 * dt, ARENA.left, ARENA.right);
      if (F.x >= Math.max(P.x + TUNE.keep, F.home - 30) || F.x >= ARENA.right) { F.facing = -1; startRest(S); }
      return;
    case 'pass': {
      // turned away, he jogs back a few steps for a run-up, turns, sprints and jumps over the protagonist
      if (m.stage === 'back') {
        F.facing = 1; F.x = clamp(F.x + 50 * dt, ARENA.left, ARENA.right);
        if (into >= TUNE.runUp) { m.stage = 'sprint'; m.at = t; F.facing = -1; setAnim(F, 'run', t); S.events.push('sprint'); }
        return;
      }
      F.facing = -1;
      if (m.stage === 'sprint') {
        F.x = clamp(F.x - TUNE.dash * 0.8 * dt, ARENA.left, ARENA.right);
        if (F.x - P.x < 46 || into > 1.2) { m.stage = 'air'; m.at = t; m.x0 = F.x; setAnim(F, 'jump', t); S.events.push('jump'); }
        return;
      }
      if (m.stage === 'air') {
        const k = Math.min(1, into / TUNE.jumpLen);
        F.x = clamp(m.x0 - TUNE.jumpDist * k, ARENA.pos + 4, ARENA.right);
        F.y = Math.round(Math.sin(k * Math.PI) * TUNE.jumpH);
        if (k > 0.5) setAnim(F, 'fall', t);
        if (k >= 1) { F.y = 0; m.kind = 'run'; m.stage = 'run'; m.at = t; setAnim(F, 'run', t); S.events.push('landed'); }
        return;
      }
      return;
    }
    case 'run': {
      F.facing = -1; F.x = clamp(F.x - TUNE.dash * 0.7 * dt, ARENA.pos + 8, ARENA.right);
      // the protagonist can still step in front of him on the way
      if (P.x < F.x && F.x - P.x < 12 && F.x > P.x) { F.move = null; F.next = 0.3; setAnim(F, 'idle', t); return; }
      if (F.x <= ARENA.pos + 10) touchPos(S);
      return;
    }
    case 'lunge': case 'feint': {
      if (m.stage === 'tell') {
        if (into >= (m.kind === 'feint' ? tell * 0.9 : tell)) {
          if (m.kind === 'feint') { m.stage = 'fake'; m.at = t; setAnim(F, 'idle', t); S.events.push('feint'); }
          else { m.stage = 'dash'; m.at = t; setAnim(F, 'run', t); S.events.push('dash'); }
        }
        return;
      }
      if (m.stage === 'fake') {
        if (into >= 0.5) { m.stage = 'tell2'; m.at = t; setAnim(F, 'land', t); S.events.push('tell'); }
        return;
      }
      if (m.stage === 'tell2') {
        if (into >= 0.16) { m.stage = 'dash'; m.at = t; setAnim(F, 'run', t); S.events.push('dash'); }
        return;
      }
      if (m.stage === 'dash') {
        const sp = ph === 3 ? TUNE.slowDash : TUNE.dash;
        F.x -= sp * dt;
        if (F.x - P.x <= 14 && F.x > P.x - 4) {   // he meets the protagonist
          if (guarding(P, F.x)) {
            if (t - P.guardAt <= TUNE.parryWin) { F.stun = 1.4; F.reel = true; F.x = clamp(P.x + 20, ARENA.left, ARENA.right); F.move = null; setAnim(F, 'hurt', t); S.events.push('parry'); }
            else { F.x = clamp(P.x + 22, ARENA.left, ARENA.right); P.x = clamp(P.x - 3, ARENA.left, ARENA.right); F.stun = TUNE.blockStun; F.reel = false; F.move = null; setAnim(F, 'hurt', t); S.events.push('block'); }
          } else {
            hurtPlayer(S, TUNE.lungeDmg[ph - 1], 16); F.x = clamp(P.x + 30, ARENA.left, ARENA.right); startRest(S);
          }
          return;
        }
        if (F.x < P.x - 4) { m.kind = 'run'; m.stage = 'run'; }   // the protagonist was not in his way
        return;
      }
      return;
    }
    case 'letters': {
      if (m.stage === 'tell') {
        if (into >= tell * 0.8) { m.stage = 'kick'; m.at = t; setAnim(F, 'light', t); }
        return;
      }
      if (m.stage === 'kick') {
        const due = Math.floor(into / 0.34) + 1;
        if (m.shots < Math.min(3, due)) { m.shots++; setAnim(F, 'light', t); F.at = t; S.shots.push({ x: F.x - 12, y: ARENA.chest + (m.shots === 2 ? 4 : 0), vx: -TUNE.shotSpeed * (0.9 + 0.1 * m.shots), born: t, pop: 0 }); S.events.push('shot'); }
        if (m.shots >= 3 && into > 1.2) startRest(S);
      }
      return;
    }
  }
}

function shotStep(S, dt) {
  const P = S.player, t = S.t;
  for (const b of S.shots) {
    if (b.pop) continue;
    b.x += b.vx * dt;
    if (Math.abs(b.x - P.x) <= 8) {
      b.pop = t;
      if (guarding(P, b.x)) S.events.push('blockShot'); else hurtPlayer(S, TUNE.shotDmg, 4);
    }
  }
  S.shots = S.shots.filter((b) => (b.pop ? t - b.pop < 0.3 : b.x > -20 && b.x < 420));
}

/** a player for tests: guards each tell late enough to parry, pushes when he reels or rests, catches him in the air */
export function autopilot(S) {
  const P = S.player, F = S.foe, M = F.move, inp = { left: false, right: false, guard: false, attackPressed: false };
  if (S.result) return inp;
  const dx = F.x - P.x;
  const shot = S.shots.find((b) => !b.pop && b.x > P.x && (b.x - P.x) / -b.vx < 0.25);
  if (shot) { inp.guard = true; return inp; }
  if (M && M.kind === 'pass' && M.stage === 'air' && Math.abs(dx) < 34 && P.lock === 0) { inp.attackPressed = true; return inp; }
  if (M && M.stage === 'dash' && (dx - 14) / (S.phase === 3 ? TUNE.slowDash : TUNE.dash) < 0.12) { inp.guard = true; return inp; }
  if ((F.stun > 0 || (M && M.kind === 'rest')) && dx > 0 && dx < TUNE.reach - 4 && P.lock === 0) { inp.attackPressed = true; return inp; }
  if ((F.stun > 0 || (M && M.kind === 'rest')) && dx > TUNE.reach - 6) inp.right = true;
  else if (!M && dx > 90) inp.right = true;
  else if (P.x > F.x - 8) inp.left = true;
  return inp;
}

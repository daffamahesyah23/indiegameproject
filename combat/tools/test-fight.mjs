// Checks the stage fight's rules without a browser: node combat/tools/test-fight.mjs
import { readFileSync } from 'node:fs';
import { createFight, step, autopilot, spotX, TUNE, STEP, ARENA } from '../src/fight.js';
import { SI_MAPAN, linesOf } from '../src/lines.js';

const anims = JSON.parse(readFileSync(new URL('../../wardrobe/sprites/anims.json', import.meta.url))).anims;
let failed = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'ok  ' : 'FAIL'} ${msg}`); if (!cond) failed++; };
const idle = { left: false, right: false, guard: false, guardPressed: false, attackPressed: false, specialPressed: false };
const fight = (o = {}) => createFight({ anims, cast: SI_MAPAN, ...o });
const run = (S, secs, inp = () => idle, light = false) => { for (let i = 0; i < Math.round(secs / STEP); i++) { if (light) S.player.x = spotX(S.t + STEP); step(S, inp(S)); } return S; };
/** a line already on its way to the player, `px` away */
const lineAt = (S, px) => { S.bubbles.push({ id: 99, kind: 'line', text: 'x', x: S.player.x + px, y: ARENA.chest, vx: -72, vy: 0, dmg: 12, born: S.t, pop: 0 }); S.foe.next = 99; };

// the spotlight
ok(spotX(0) === TUNE.spot.center, 'spotlight starts at the centre');
ok(spotX(TUNE.spot.period / 4) === TUNE.spot.center + TUNE.spot.swing, 'spotlight swings to the right edge');

// a line that lands on a player who does nothing
{ const S = fight(); S.player.x = spotX(0); lineAt(S, 30); run(S, 0.6); ok(S.player.k === 100 - 12, `an unguarded line costs 12 (k=${S.player.k.toFixed(1)})`); ok(S.player.anim === 'hurt' || S.player.lock >= 0, 'player flinches'); }

// a held guard: only the chip
{ const S = fight(); S.player.x = spotX(0); lineAt(S, 60); const g = { ...idle, guard: true };
  run(S, 0.05, () => g, true); run(S, 0.9, () => g, true);
  ok(Math.abs(S.player.k - (100 - TUNE.chip)) < 0.01, `a held guard costs only the chip (k=${S.player.k.toFixed(1)})`); }

// a guard raised just in time throws the line back and hurts the stand-in
{ const S = fight(); S.player.x = spotX(0); S.foe.x = S.player.x + 80; lineAt(S, 14);
  let n = 0; run(S, 1.2, () => (n++ < 1 ? { ...idle, guard: true, guardPressed: true } : { ...idle, guard: true }));
  ok(S.player.meter >= TUNE.meterReflect, `reflect fills the meter (${S.player.meter})`);
  ok(S.foe.k < 100 - TUNE.reflectDmg + 1, `the reflected line hurts the stand-in, x1.5 in the light (foe k=${S.foe.k.toFixed(1)})`); }

// a rebuttal is stronger in the spotlight
{ const hit = (inSpot) => { const S = fight(); S.foe.next = 99; S.player.x = inSpot ? spotX(0) : 60; S.foe.x = S.player.x + 30;
    let n = 0; run(S, 0.5, () => (n++ === 0 ? { ...idle, attackPressed: true } : idle)); return S.foe.max - S.foe.k; };
  const a = hit(true), b = hit(false);
  ok(Math.abs(a - TUNE.attackDmg * TUNE.spotMul) < 0.5, `rebuttal in the light: ${a.toFixed(1)}`);
  ok(b < a, `rebuttal in the shadow is weaker (${b.toFixed(1)}, the shadow's regen included)`); }

// the shadow drains the player and is not aimed at
{ const S = fight(); S.player.x = 50; run(S, 4);
  ok(S.player.k < 100 - TUNE.drain * 3.5, `the shadow drains conviction (k=${S.player.k.toFixed(1)})`);
  ok(S.bubbles.every((b) => b.kind !== 'line'), 'no line is aimed at a player in the shadow'); }

// the truth removes the false lines and weakens the stand-in
{ const lies = linesOf(SI_MAPAN, 1, true).concat(linesOf(SI_MAPAN, 2, true));
  ok(lies.every((l) => !l.false), 'with the truth known no false line is left');
  ok(fight({ truth: true }).foe.max === TUNE.truthMax, 'the stand-in is weaker once the truth is known'); }

// the special move
{ const S = fight(); S.player.meter = 100; S.foe.next = 99; S.player.x = spotX(0); S.foe.x = S.player.x + 90; S.foe.lock = 99;
  let n = 0; run(S, 1.5, () => (n++ === 0 ? { ...idle, specialPressed: true } : idle), true);
  ok(S.player.meter === 0 && S.foe.k <= S.foe.max - TUNE.ownDmg + 1, `kalimat sendiri lands (foe k=${S.foe.k.toFixed(1)})`); }

// whole fights: the autopilot wins; doing nothing loses; same seed, same fight
{ const S = fight({ seed: 3 }); run(S, 120, autopilot); ok(S.result === 'win', `autopilot wins (result=${S.result}, t=${S.resultT.toFixed(1)} s, player k=${S.player.k.toFixed(0)})`); }
{ const S = fight({ seed: 3 }); S.player.x = spotX(0); run(S, 120, (s) => ({ ...idle, ...(Math.abs(s.player.x - spotX(s.t)) > 4 ? { left: s.player.x > spotX(s.t), right: s.player.x < spotX(s.t) } : {}) }));
  ok(S.result === 'lose', `standing in the light doing nothing loses (result=${S.result})`); }
{ const a = fight({ seed: 5 }), b = fight({ seed: 5 }); run(a, 40, autopilot); run(b, 40, autopilot);
  ok(JSON.stringify([a.player, a.foe, a.bubbles]) === JSON.stringify([b.player, b.foe, b.bubbles]), 'same seed, same fight'); }

if (failed) { console.log(`\n${failed} failed`); process.exit(1); }
console.log('\nall passed');

// Checks the boss fight's rules without a browser: node combat/tools/test-fight.mjs
import { readFileSync } from 'node:fs';
import { createFight, step, autopilot, TUNE, STEP, ARENA } from '../src/fight.js';
import { BOSSES, MOVES } from '../src/bosses.js';

const anims = JSON.parse(readFileSync(new URL('../../wardrobe/sprites/anims.json', import.meta.url))).anims;
let failed = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'ok  ' : 'FAIL'} ${msg}`); if (!cond) failed++; };
const idle = { left: false, right: false, guard: false, attackPressed: false };
const guard = { ...idle, guard: true };
const fight = (o = {}) => createFight({ anims, boss: BOSSES[0], ...o });
const run = (S, secs, inp = () => idle, each) => { for (let i = 0; i < Math.round(secs / STEP); i++) { step(S, inp(S)); each?.(S); } return S; };
/** force the boss's next move */
const force = (S, kind) => { S.boss = { ...S.boss, moves: { [kind]: 1 } }; S.foe.next = 0; };

// the player's attack lands in reach, and only in reach
{ const S = fight(); S.foe.next = 99; S.foe.x = S.player.x + 30; let n = 0;
  run(S, 0.6, () => (n++ === 0 ? { ...idle, attackPressed: true } : idle));
  ok(S.foe.max - S.foe.hp === TUNE.dmg, `an attack in reach takes ${TUNE.dmg} (took ${S.foe.max - S.foe.hp})`); }
{ const S = fight(); S.foe.next = 99; S.foe.x = S.player.x + 80; let n = 0;
  run(S, 0.6, () => (n++ === 0 ? { ...idle, attackPressed: true } : idle), (S) => { S.foe.x = S.player.x + 80; });
  ok(S.foe.hp === S.foe.max, 'an attack out of reach misses'); }

// every move starts with a tell, held still, before it acts
for (const kind of Object.keys(MOVES)) {
  const S = fight(); force(S, kind); let tellAt = -1, actAt = -1;
  run(S, 3, () => idle, (S) => { const M = S.foe.move; if (M && M.stage === 'tell' && tellAt < 0) tellAt = S.t; if (M && (M.stage === 'act' || M.stage === 'dash') && actAt < 0) actAt = S.t; });
  ok(tellAt >= 0 && actAt - tellAt >= MOVES[kind].tell / 60 - 1e-6, `${kind}: a tell of ${Math.round((actAt - tellAt) * 60)} ticks before it acts`);
}

// a slash: it hurts a player who stands there, a guard stops it
{ const S = fight(); force(S, 'slash'); S.foe.x = S.player.x + 50; run(S, 2.2);
  ok(S.player.hp === 100 - MOVES.slash.dmg, `an unguarded slash costs ${MOVES.slash.dmg} (hp=${S.player.hp})`); }
{ const S = fight(); force(S, 'slash'); S.foe.x = S.player.x + 50; let blocks = 0; run(S, 2.2, () => guard, (S) => { blocks += S.events.filter((e) => e === 'block').length; });
  ok(S.player.hp === 100 && blocks === 1, `a guard stops the slash (hp=${S.player.hp}, blocks=${blocks})`); }

// a bolt: a guard stops it
{ const S = fight(); force(S, 'shot'); S.foe.x = S.player.x + 120; run(S, 3, () => idle, (S) => { if (S.foe.move?.stage === 'rest') S.foe.next = 99; });
  ok(S.player.hp === 100 - MOVES.shot.dmg, `an unguarded bolt costs ${MOVES.shot.dmg} (hp=${S.player.hp})`); }
{ const S = fight(); force(S, 'shot'); S.foe.x = S.player.x + 120; run(S, 3, () => guard, (S) => { if (S.foe.move?.stage === 'rest') S.foe.next = 99; });
  ok(S.player.hp === 100, `a guard stops the bolt (hp=${S.player.hp})`); }

// a slam: no guard stops it, walking out of the mark does
{ const S = fight(); force(S, 'slam'); S.foe.x = S.player.x + 60; run(S, 2.5, () => guard, (S) => { if (S.foe.move?.stage === 'rest') S.foe.next = 99; });
  ok(S.player.hp === 100 - MOVES.slam.dmg, `a guard does not stop a slam (hp=${S.player.hp})`); }
{ const S = fight(); force(S, 'slam'); S.foe.x = S.player.x + 60; run(S, 2.5, (S) => (S.marks.length ? { ...idle, left: true } : idle), (S) => { if (S.foe.move?.stage === 'rest') S.foe.next = 99; });
  ok(S.player.hp === 100, `walking out of the mark escapes a slam (hp=${S.player.hp})`); }

// whole fights
for (const B of BOSSES) {
  const S = createFight({ anims, boss: B, seed: 3 }); run(S, 90, autopilot);
  ok(S.result === 'win', `autopilot beats ${B.name} (result=${S.result}, t=${S.resultT.toFixed(1)} s, hp=${S.player.hp})`);
  const T = createFight({ anims, boss: B, seed: 3 }); run(T, 90);
  ok(T.result === 'lose', `standing still loses to ${B.name} (result=${T.result})`);
}
{ const a = createFight({ anims, boss: BOSSES[1], seed: 9 }), b = createFight({ anims, boss: BOSSES[1], seed: 9 });
  run(a, 20, autopilot); run(b, 20, autopilot);
  ok(a.player.hp === b.player.hp && a.foe.hp === b.foe.hp && a.player.x === b.player.x, 'same seed, same fight'); }

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);

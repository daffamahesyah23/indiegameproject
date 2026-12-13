// The prologue's score: one original piece in D minor for piano and violin, synthesised (no files, no samples).
//   theme  piano alone: broken chords in the left hand, the tune in the right (the minimarket, the street, home)
//   room   the same, but the violin takes the tune in the second half (the bedroom)
//   night  the violin alone on long notes over a low piano, slower (sitting in the dark); it stops before the act
// The piano is additive: a handful of slightly stretched partials, each dying away at its own rate, a felt thump at the
// start, a damper that lifts at the end. The violin is a bowed sawtooth through the resonances of a wooden body, with
// a vibrato that arrives late, as a player's does. Both go through one room of reverb. Timing and touch are a little
// uneven on purpose (seeded, the same every time), so it breathes instead of ticking.

const N = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const freq = (s) => { const m = /^([A-G][b#]?)(-?\d)$/.exec(s); return 440 * 2 ** ((N[m[1]] + (+m[2] + 1) * 12 - 69) / 12); };
const jit = (i, s) => { let h = Math.imul(i + 1, 2654435761) ^ Math.imul(s + 7, 40503); h ^= h >>> 15; return ((h >>> 0) % 1000) / 1000 - 0.5; };

// ---- the piece ------------------------------------------------------------------------------------------------------
// each bar: the chord as four tones, low to high (the left hand breaks them), the bass under it
const BARS = [
  ['D3 A3 E4 F4', 'D2'], ['Bb2 F3 A3 D4', 'Bb1'], ['A2 F3 A3 C4', 'F2'], ['C3 G3 D4 E4', 'C2'],
  ['D3 A3 E4 F4', 'D2'], ['G2 D3 F3 Bb3', 'G1'], ['Bb2 F3 Bb3 D4', 'Bb1'], ['A2 E3 A3 C#4', 'A1'],
  ['Bb2 F3 A3 D4', 'Bb1'], ['C3 G3 C4 E4', 'C2'], ['A2 E3 G3 C4', 'A1'], ['D3 A3 D4 F4', 'D2'],
  ['G2 D3 F3 Bb3', 'G1'], ['F2 D3 F3 A3', 'F1'], ['Eb3 Bb3 D4 G4', 'Eb2'], ['A2 E3 A3 C#4', 'A1'],
];
// the tune: [bar, beat, beats long, note]; the first eight bars are the question, the last eight the answer
const TUNE = [
  [0, 0, 1.5, 'A4'], [0, 1.5, 0.5, 'G4'], [0, 2, 2, 'F4'],
  [1, 0, 1, 'D4'], [1, 1, 1, 'F4'], [1, 2, 2, 'A4'],
  [2, 0, 1.5, 'C5'], [2, 1.5, 0.5, 'Bb4'], [2, 2, 1, 'A4'], [2, 3, 1, 'F4'],
  [3, 0, 3, 'G4'], [3, 3, 1, 'E4'],
  [4, 0, 1.5, 'A4'], [4, 1.5, 0.5, 'G4'], [4, 2, 1, 'F4'], [4, 3, 1, 'E4'],
  [5, 0, 1, 'D4'], [5, 1, 1, 'F4'], [5, 2, 1, 'Bb4'], [5, 3, 1, 'A4'],
  [6, 0, 3, 'G4'], [6, 3, 1, 'F4'],
  [7, 0, 4, 'E4'],
  [8, 0, 2, 'F5'], [8, 2, 1, 'E5'], [8, 3, 1, 'D5'],
  [9, 0, 3, 'E5'], [9, 3, 1, 'C5'],
  [10, 0, 2, 'C5'], [10, 2, 1, 'A4'], [10, 3, 1, 'G4'],
  [11, 0, 4, 'A4'],
  [12, 0, 2, 'Bb4'], [12, 2, 1, 'A4'], [12, 3, 1, 'G4'],
  [13, 0, 2, 'A4'], [13, 2, 2, 'F4'],
  [14, 0, 3, 'G4'], [14, 3, 1, 'Bb4'],
  [15, 0, 4, 'A4'],
];
const ARP = [0, 1, 2, 3, 2, 1, 2, 1];

/** the events of one pass of a cue: { at (beats), len (beats), f, inst, vel } */
function score(cue) {
  const ev = [], bars = BARS.length;
  BARS.forEach(([chord, bass], b) => {
    const t = chord.split(' ').map(freq), b0 = b * 4;
    if (cue === 'night') {
      ev.push({ at: b0, len: 7, f: freq(bass), inst: 'piano', vel: 0.34 });
      if (b % 2 === 0) ev.push({ at: b0 + 0.02, len: 6, f: t[2], inst: 'piano', vel: 0.16 });
      return;
    }
    ev.push({ at: b0, len: 4.5, f: freq(bass), inst: 'piano', vel: 0.3 });
    ARP.forEach((k, i) => ev.push({ at: b0 + i * 0.5, len: 1.6, f: t[k], inst: 'piano', vel: (i === 0 ? 0.3 : 0.22) + (i % 2 ? -0.03 : 0) }));
  });
  if (cue === 'night') {
    // the violin keeps only the first note of every bar, held, and rests every fourth bar
    for (let b = 0; b < bars; b++) {
      if (b % 4 === 3) continue;
      const n = TUNE.find((x) => x[0] === b);
      ev.push({ at: b * 4 + 0.5, len: 3.2, f: freq(n[3]) / 2 * (b >= 8 ? 1 : 2), inst: 'violin', vel: 0.32 });
    }
  } else {
    for (const [b, beat, len, note] of TUNE) {
      const violin = cue === 'room' && b >= 8;
      ev.push({ at: b * 4 + beat, len: violin ? len * 0.96 : Math.max(len, 1.2), f: freq(note), inst: violin ? 'violin' : 'piano', vel: violin ? 0.34 : 0.4 + (beat === 0 ? 0.06 : 0) });
    }
  }
  return { ev: ev.sort((a, b) => a.at - b.at), beats: bars * 4, bpm: cue === 'night' ? 52 : 64 };
}

export function createMusic(ctx, dest) {
  const out = ctx.createGain(); out.gain.value = 0; out.connect(dest);
  // one room: a stereo tail of noise dying away, made once (seeded)
  const verb = ctx.createConvolver(), wet = ctx.createGain(), dry = ctx.createGain();
  {
    const len = Math.floor(ctx.sampleRate * 2.8), ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c); let s = 12345 + c * 777;
      for (let i = 0; i < len; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; d[i] = ((s >>> 8) / 8388608 - 1) * Math.exp(-i / (ctx.sampleRate * 0.62)) * (i < 200 ? i / 200 : 1); }
    }
    verb.buffer = ir;
  }
  const bus = ctx.createGain(), tone = ctx.createBiquadFilter();
  tone.type = 'lowshelf'; tone.frequency.value = 200; tone.gain.value = -3;
  bus.connect(tone); tone.connect(dry); tone.connect(verb); verb.connect(wet);
  dry.gain.value = 0.8; wet.gain.value = 0.34; dry.connect(out); wet.connect(out);
  let noiseBuf = null;
  const noise = () => {
    if (noiseBuf) return noiseBuf;
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); let s = 99;
    for (let i = 0; i < d.length; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; d[i] = (s >>> 8) / 8388608 - 1; }
    return noiseBuf;
  };

  function piano(t, f, dur, vel) {
    const g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = Math.min(9000, f * (4 + vel * 10)); lp.Q.value = 0.3;
    g.gain.value = vel; g.connect(lp); lp.connect(bus);
    const B = 0.00035, T0 = Math.max(1.4, Math.min(7, 3.4 * (261 / f) ** 0.45)), end = t + dur;
    for (let n = 1; n <= 6; n++) {
      const fn = n * f * Math.sqrt(1 + B * n * n); if (fn > 12000) break;
      const o = ctx.createOscillator(), e = ctx.createGain(), a = 1 / n ** 1.5 * (n === 1 ? 0.8 : 1), Td = T0 / (1 + 0.7 * (n - 1));
      o.frequency.value = fn; o.type = 'sine';
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(a * 0.5, t + 0.004);
      e.gain.setTargetAtTime(0, t + 0.004, Td / 3.2);
      e.gain.setTargetAtTime(0, end, 0.09);                          // the damper comes down
      o.connect(e); e.connect(g); o.start(t); o.stop(end + 0.6);
    }
    // the felt: a short dull knock
    const s = ctx.createBufferSource(), bf = ctx.createBiquadFilter(), ke = ctx.createGain();
    s.buffer = noise(); bf.type = 'bandpass'; bf.frequency.value = Math.min(2400, f * 2.2); bf.Q.value = 1.2;
    ke.gain.setValueAtTime(vel * 0.16, t); ke.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
    s.connect(bf); bf.connect(ke); ke.connect(bus); s.start(t, (f % 0.5)); s.stop(t + 0.05);
  }

  function violin(t, f, dur, vel) {
    const att = Math.min(0.32, dur * 0.3), end = t + dur, rel = 0.45;
    const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), lfo = ctx.createOscillator(), dep = ctx.createGain();
    o1.type = 'sawtooth'; o2.type = 'sawtooth'; o1.frequency.value = f; o2.frequency.value = f; o2.detune.value = 5;
    lfo.frequency.value = 5.2; dep.gain.setValueAtTime(0, t); dep.gain.linearRampToValueAtTime(0, t + 0.35); dep.gain.linearRampToValueAtTime(f * 0.0042, t + 0.9);
    lfo.connect(dep); dep.connect(o1.frequency); dep.connect(o2.frequency);
    const hp = ctx.createBiquadFilter(), b1 = ctx.createBiquadFilter(), b2 = ctx.createBiquadFilter(), b3 = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 190;
    b1.type = 'peaking'; b1.frequency.value = 460; b1.Q.value = 1.4; b1.gain.value = 7;
    b2.type = 'peaking'; b2.frequency.value = 1150; b2.Q.value = 1.6; b2.gain.value = 3;
    b3.type = 'peaking'; b3.frequency.value = 2900; b3.Q.value = 2.2; b3.gain.value = 6;
    lp.type = 'lowpass'; lp.frequency.value = 4800;
    const env = ctx.createGain(), mix = ctx.createGain(); mix.gain.value = 0.11;
    env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(vel * 0.75, t + att);
    env.gain.linearRampToValueAtTime(vel, t + Math.max(att + 0.05, dur * 0.55));   // the bow leans in
    env.gain.linearRampToValueAtTime(vel * 0.8, end); env.gain.setTargetAtTime(0, end, rel / 3);
    o1.connect(mix); o2.connect(mix); mix.connect(hp); hp.connect(b1); b1.connect(b2); b2.connect(b3); b3.connect(lp); lp.connect(env); env.connect(bus);
    // the hair on the string
    const s = ctx.createBufferSource(), nf = ctx.createBiquadFilter(), ng = ctx.createGain();
    s.buffer = noise(); s.loop = true; nf.type = 'bandpass'; nf.frequency.value = 3200; nf.Q.value = 0.8; ng.gain.value = 0.012;
    s.connect(nf); nf.connect(ng); ng.connect(env);
    for (const n of [o1, o2, lfo]) { n.start(t); n.stop(end + rel * 2); }
    s.start(t); s.stop(end + rel * 2);
  }

  // ---- the player: schedules a little ahead, loops the cue, crossfades to another --------------------------------
  let cur = null, tm = 0;
  function pump() {
    if (!cur) return;
    const horizon = ctx.currentTime + 1.6, spb = 60 / cur.sc.bpm;
    while (true) {
      const e = cur.sc.ev[cur.i];
      const at = cur.t0 + (cur.loop * cur.sc.beats + e.at) * spb + jit(cur.i + cur.loop * 97, 3) * (e.inst === 'piano' ? 0.024 : 0.04);
      if (at > horizon) break;
      const v = e.vel * (1 + jit(cur.i, 11) * 0.16), d = e.len * spb;
      if (at > ctx.currentTime - 0.05) (e.inst === 'violin' ? violin : piano)(Math.max(at, ctx.currentTime), e.f, d, v);
      if (++cur.i >= cur.sc.ev.length) { cur.i = 0; cur.loop++; }
    }
  }
  return {
    play(cue, gain = 0.3) {
      if (cur && cur.cue === cue) return;
      const now = ctx.currentTime;
      out.gain.cancelScheduledValues(now); out.gain.setValueAtTime(out.gain.value, now);
      if (cur) { out.gain.linearRampToValueAtTime(0, now + 1.2); }
      const start = now + (cur ? 1.3 : 0.2);
      cur = { cue, sc: score(cue), i: 0, loop: 0, t0: start + 0.05 };
      out.gain.linearRampToValueAtTime(gain, start + 2.5);
      clearInterval(tm); tm = setInterval(pump, 200); pump();
    },
    stop(fade = 2) {
      const now = ctx.currentTime;
      out.gain.cancelScheduledValues(now); out.gain.setValueAtTime(out.gain.value, now); out.gain.linearRampToValueAtTime(0, now + fade);
      const was = cur; setTimeout(() => { if (cur === was) { cur = null; clearInterval(tm); } }, fade * 1000 + 50);
      if (cur) cur.cue = null;
    },
    get cue() { return cur?.cue ?? null; },
  };
}

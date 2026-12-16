// The prologue's sound, all of it synthesised (no files): room beds (a neon hum, the street, the fan), small sounds
// (steps that sound like the floor they fall on, a cough, the phone buzzing, a message arriving, packs set straight on a
// shelf, the typing under a line of dialogue, a drawer, the power going), the score (music.js), the old song from the
// phone, and the wind. Audio starts with the first key or tap (browsers allow nothing before), and is silent until then.

import { playSynth, startSynthLoop, playVoice, noteFreq, noiseBuffer } from '../../wardrobe/engine/audio/synth.js';
import { createMusic } from './music.js';

export function createSound() {
  let ctx = null, master = null, beds = new Map(), song = null, music = null, wantCue = null, foot = 0;
  const now = () => ctx.currentTime;

  function unlock() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
    master = ctx.createGain(); master.gain.value = 0.8; master.connect(comp); comp.connect(ctx.destination);
    music = createMusic(ctx, master);
    if (wantCue) music.play(wantCue);
  }
  const ok = () => !!ctx && ctx.state !== 'closed';

  /** a noise burst through a filter, with an envelope */
  function noise(dest, t, type, f0, f1, q, dur, g, att = 0.005) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), e = ctx.createGain();
    s.buffer = noiseBuffer(ctx); s.loop = true; f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + att); e.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(e); e.connect(dest); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  function tone(dest, t, type, f0, f1, dur, g, att = 0.005) {
    const o = ctx.createOscillator(), e = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + att); e.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(e); e.connect(dest); o.start(t); o.stop(t + dur + 0.05);
    return o;
  }

  /** Bang Simpul humming without knowing it: a tune of his own that rolls like a swell (6/8), the mouth shut, a little
   * vibrato that comes late, as a voice does. Original, a few bars, once */
  function hum(g = 1) {
    const out = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 820; lp.Q.value = 0.7;
    out.gain.value = 0.16 * g; lp.connect(out); out.connect(master);
    const TUNE = [['A3', 1], ['D4', 2], ['E4', 1], ['F#4', 2], ['E4', 1], ['D4', 2], ['B3', 1], ['A3', 3], ['A3', 1], ['B3', 2], ['D4', 1], ['E4', 2], ['F#4', 1], ['G4', 2], ['F#4', 1], ['E4', 3], ['D4', 3]];
    let t = now() + 0.1; const beat = 0.3;
    for (const [n, d] of TUNE) {
      const f = noteFreq(n), dur = d * beat, o = ctx.createOscillator(), o2 = ctx.createOscillator(), e = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = f; o2.frequency.value = f * 2.001;
      lfo.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.012, t + dur);
      lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
      const m = ctx.createGain(); m.gain.value = 0.18; o2.connect(m); m.connect(e); o.connect(e); e.connect(lp);
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(1, t + 0.08); e.gain.setValueAtTime(1, t + dur * 0.75); e.gain.linearRampToValueAtTime(0, t + dur + 0.05);
      for (const x of [o, o2, lfo]) { x.start(t); x.stop(t + dur + 0.1); }
      t += dur;
    }
  }
  const SFX = {
    hum,
    /** a rope pulled taut, the island above answering: a creak of fibre and a low thud of the weight */
    tug(g = 1) { const t = now(); noise(master, t, 'bandpass', 900, 500, 3, 0.25, 0.12 * g, 0.02); tone(master, t, 'sawtooth', 160, 120, 0.22, 0.03 * g, 0.02); tone(master, t + 0.05, 'sine', 70, 45, 0.3, 0.12 * g, 0.01); },
    /** paper: an envelope caught, opened, let go */
    paper() { const t = now(); noise(master, t, 'highpass', 3000, 5000, 0.6, 0.14, 0.06, 0.01); noise(master, t + 0.1, 'bandpass', 2200, 2800, 1, 0.1, 0.04, 0.01); },
    /** three shirt buttons put down on a palm */
    buttons() { const t = now(); for (let k = 0; k < 3; k++) tone(master, t + k * 0.16, 'sine', 2600 - k * 120, 2400, 0.05, 0.05, 0.002); },
    /** a stomach, loudly */
    perut() { const t = now(); for (let k = 0; k < 3; k++) { tone(master, t + k * 0.22, 'sawtooth', 110 - k * 12, 70, 0.28, 0.05, 0.03); noise(master, t + k * 0.22, 'lowpass', 300, 120, 2, 0.3, 0.08, 0.03); } },
    /** a step on `floor`: tile (the minimarket's ceramic), street (pavement grit, outside), tegel (the house's cement
     * tiles, in sandals), soft (the bedroom, barefoot); left and right a little apart */
    step(g = 1, floor = 'tegel') {
      const t = now() + 0.005, side = (foot++ & 1) ? 1 : 0.92, k = g * side;
      if (floor === 'tile') { noise(master, t, 'highpass', 3200, 2600, 0.8, 0.028, 0.12 * k, 0.001); tone(master, t, 'sine', 150 * side, 90, 0.05, 0.11 * k, 0.002); }
      else if (floor === 'street') { noise(master, t, 'bandpass', 1300 * side, 700, 0.9, 0.07, 0.13 * k, 0.003); noise(master, t + 0.03, 'highpass', 4200, 3000, 0.6, 0.05, 0.04 * k, 0.004); tone(master, t, 'sine', 110, 70, 0.06, 0.1 * k, 0.002); }
      else if (floor === 'grass') { noise(master, t, 'highpass', 2400 * side, 1800, 0.7, 0.09, 0.08 * k, 0.01); noise(master, t + 0.02, 'lowpass', 700, 400, 0.7, 0.05, 0.05 * k, 0.004); }
      else if (floor === 'soft') { noise(master, t, 'lowpass', 900 * side, 300, 0.7, 0.06, 0.09 * k, 0.006); tone(master, t, 'sine', 95, 60, 0.06, 0.06 * k, 0.004); }
      else { noise(master, t, 'bandpass', 1900 * side, 1100, 1.1, 0.045, 0.1 * k, 0.002); noise(master, t + 0.055, 'bandpass', 2400, 1800, 1.4, 0.02, 0.035 * k, 0.001); tone(master, t, 'sine', 120, 80, 0.05, 0.08 * k, 0.002); }
    },
    cough() {
      const t = now() + 0.02;
      for (const [d, k] of [[0, 1], [0.42, 0.8]]) { noise(master, t + d, 'bandpass', 900, 500, 1.2, 0.22, 0.32 * k, 0.01); tone(master, t + d, 'sawtooth', 140, 90, 0.16, 0.05 * k); }
    },
    /** packs of noodles pushed to the front and turned: plastic crinkles and a soft knock, in a little run */
    packs() {
      const t = now();
      const at = [0, 0.11, 0.19, 0.36, 0.44, 0.61, 0.7];
      at.forEach((d, i) => { noise(master, t + d, 'highpass', 5200 - (i % 3) * 700, 3800, 1.5, 0.05 + (i % 2) * 0.03, 0.05, 0.004); if (i % 3 === 2) tone(master, t + d, 'sine', 210, 140, 0.05, 0.06, 0.002); });
    },
    /** a message arriving: two soft notes, up */
    notif() { const t = now(); tone(master, t, 'sine', 1318, 1318, 0.14, 0.07, 0.004); tone(master, t + 0.11, 'sine', 1760, 1760, 0.2, 0.06, 0.004); },
    /** the typing under a line: one soft key, its pitch from the letter; an inner line types quieter and lower */
    tick(code = 0, inner = false) {
      const t = now(), f = (inner ? 2600 : 3400) + (code % 7) * 140, k = inner ? 0.7 : 1;
      noise(master, t, 'bandpass', f, f * 0.7, 1.4, 0.03, 0.15 * k, 0.001);
      tone(master, t, 'square', inner ? 620 : 820, inner ? 500 : 660, 0.022, 0.035 * k, 0.001);
    },
    breath() { const t = now() + 0.05; for (let k = 0; k < 3; k++) noise(master, t + k * 1.3, 'bandpass', 700, 500, 0.6, 0.9, 0.06, 0.4); },
    glassSet() { const t = now(); tone(master, t, 'sine', 1900, 1850, 0.12, 0.035, 0.002); noise(master, t, 'lowpass', 800, 300, 0.7, 0.06, 0.05, 0.002); },
    drawerShut() { const t = now() + 0.02; noise(master, t, 'lowpass', 500, 200, 1, 0.35, 0.08, 0.05); noise(master, t + 0.38, 'lowpass', 300, 100, 1, 0.08, 0.1); },
    buzz() { const t = now(); for (let k = 0; k < 3; k++) { tone(master, t + k * 0.55, 'square', 150, 150, 0.32, 0.05, 0.01); noise(master, t + k * 0.55, 'bandpass', 180, 160, 4, 0.32, 0.08, 0.01); } },
    type() { tone(master, now(), 'square', 1800, 1500, 0.025, 0.02, 0.001); },
    del() { tone(master, now(), 'square', 1100, 900, 0.03, 0.018, 0.001); },
    send() { playSynth(ctx, master, 'swish', { gain: 0.25 }); },
    drawer() { const t = now() + 0.02; noise(master, t, 'lowpass', 700, 260, 1, 0.45, 0.12, 0.06); noise(master, t + 0.5, 'lowpass', 400, 120, 1, 0.1, 0.18); },
    lid() { noise(master, now(), 'bandpass', 2400, 1600, 2, 0.12, 0.06); },
    /** a rope or a wheel creaking: a slow wobble in a dry tone */
    creak(g = 1) { const t = now(); for (let k = 0; k < 2; k++) { tone(master, t + k * 0.21, 'sawtooth', 240 + k * 40, 180 + k * 30, 0.18, 0.025 * g, 0.03); noise(master, t + k * 0.21, 'bandpass', 1300, 900, 5, 0.16, 0.03 * g, 0.03); } },
    /** a pass of rope turned over on the pole: a short rub */
    rub() { const t = now(); noise(master, t, 'bandpass', 1500, 2400, 1.4, 0.12, 0.07, 0.01); },
    rafia() { const t = now(); for (let k = 0; k < 3; k++) noise(master, t + k * 0.18, 'highpass', 2600, 3600, 0.7, 0.1, 0.06, 0.02); },
    glass() { const t = now(); tone(master, t, 'sine', 2300, 2200, 0.25, 0.05); noise(master, t + 0.05, 'lowpass', 1200, 400, 0.7, 0.5, 0.05, 0.05); },
    power() { const t = now(); tone(master, t, 'sine', 90, 30, 0.5, 0.35, 0.002); noise(master, t, 'lowpass', 600, 80, 0.7, 0.35, 0.18, 0.002); },
    /** a door opening: the latch, then the leaf on its hinges. wood: the house's doors, a short dry creak; glass: the
     * minimarket's aluminium door, a clack and the rubber seal letting go. `g` lower when someone tries not to be heard */
    doorOpen(kind = 'wood', g = 1) {
      const t = now() + 0.01;
      if (kind === 'glass') {
        noise(master, t, 'highpass', 3800, 3000, 0.9, 0.03, 0.16 * g, 0.001); tone(master, t, 'square', 1200, 900, 0.03, 0.03 * g, 0.001);
        noise(master, t + 0.08, 'bandpass', 600, 260, 0.8, 0.5, 0.1 * g, 0.08);
        tone(master, t + 0.5, 'sine', 2093, 2093, 0.9, 0.035 * g, 0.004); tone(master, t + 0.5, 'sine', 3136, 3136, 0.6, 0.015 * g, 0.004);
        return;
      }
      noise(master, t, 'highpass', 2600, 2000, 1, 0.025, 0.18 * g, 0.001); tone(master, t, 'triangle', 700, 420, 0.04, 0.05 * g, 0.001);
      noise(master, t + 0.04, 'highpass', 3000, 2400, 1, 0.02, 0.1 * g, 0.001);
      tone(master, t + 0.12, 'sawtooth', 240, 380, 0.55, 0.022 * g, 0.12); tone(master, t + 0.3, 'sawtooth', 380, 300, 0.4, 0.016 * g, 0.08);
      noise(master, t + 0.12, 'bandpass', 900, 1500, 7, 0.7, 0.07 * g, 0.12);
      noise(master, t + 0.2, 'lowpass', 400, 150, 0.7, 0.5, 0.05 * g, 0.1);
    },
    door() { const t = now() + 0.02; tone(master, t, 'sawtooth', 210, 330, 0.7, 0.03, 0.1); noise(master, t, 'bandpass', 900, 1400, 6, 0.7, 0.05, 0.1); },
  };

  /** a room's bed of sound; a different one fades the other out */
  function bed(id, gain = 1) {
    if (!ok()) return;
    for (const [k, b] of beds) if (k !== id) { b.stop(1.2); beds.delete(k); }
    if (!id || beds.has(id)) return;
    const map = { neon: ['hum', 0.55], street: ['wind', 0.32], house: ['hum', 0.2], fan: ['machine', 0.5], wind: ['wind', 1.1], meadow: ['wind', 0.5] };
    const [loop, g] = map[id] ?? ['hum', 0.3];
    beds.set(id, startSynthLoop(ctx, master, loop, { gain: g * gain }));
  }

  /** the old song, from a phone in another room, in another year: an original slow tune, thin and breaking up */
  function startSong() {
    if (!ok() || song) return;
    const out = ctx.createGain(), lp = ctx.createBiquadFilter(), hp = ctx.createBiquadFilter(), crush = ctx.createWaveShaper();
    const curve = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 127.5 - 1; curve[i] = Math.round(x * 6) / 6; }
    crush.curve = curve; lp.type = 'lowpass'; lp.frequency.value = 1700; hp.type = 'highpass'; hp.frequency.value = 380;
    out.gain.value = 0; out.gain.linearRampToValueAtTime(0.9, now() + 2.5);
    crush.connect(hp); hp.connect(lp); lp.connect(out); out.connect(master);
    const crackle = () => { if (!song) return; const t = now(); for (let k = 0; k < 6; k++) if (Math.random() < 0.6) noise(out, t + Math.random() * 1.5, 'highpass', 3000, 3000, 0.7, 0.012, 0.03, 0.001); song.cr = setTimeout(crackle, 1500); };
    // A minor, slow: eight bars, then again (the brighter version of this tune belongs to chapter 10)
    const MEL = [['E4', 1], ['G4', 1], ['A4', 1], ['G4', 1], ['E4', 1], ['D4', 1], ['C4', 2], ['D4', 1], ['E4', 1], ['G4', 1], ['E4', 1], ['D4', 4],
      ['E4', 1], ['G4', 1], ['A4', 1], ['C5', 1], ['B4', 1], ['A4', 1], ['G4', 2], ['E4', 1], ['G4', 1], ['D4', 1], ['E4', 1], ['A3', 4]];
    const BASS = ['A2', 'F2', 'G2', 'E2', 'A2', 'F2', 'G2', 'A2'], beat = 0.86;
    let t0 = now() + 0.3;
    const pass = () => {
      if (!song) return;
      let t = t0;
      for (const [n, d] of MEL) { const wob = 1 + (Math.random() - 0.5) * 0.012; playVoice(ctx, crush, 'bell', noteFreq(n) * wob, { when: t, gain: 0.9 }); t += d * beat; }
      BASS.forEach((n, i) => playVoice(ctx, crush, 'pad', noteFreq(n), { when: t0 + i * 4 * beat, len: 3.2 * beat, gain: 0.5 }));
      t0 = t; song.tm = setTimeout(pass, (t0 - now() - 2) * 1000);
    };
    song = { out, tm: 0, cr: 0 }; pass(); crackle();
  }
  function stopSong(fade = 2) {
    if (!song) return; const s = song; song = null; clearTimeout(s.tm); clearTimeout(s.cr);
    s.out.gain.cancelScheduledValues(now()); s.out.gain.setValueAtTime(s.out.gain.value, now()); s.out.gain.linearRampToValueAtTime(0, now() + fade);
  }

  return {
    unlock,
    get on() { return ok(); },
    play(id, ...a) { if (ok() && SFX[id]) SFX[id](...a); },
    bed, startSong, stopSong,
    /** the score: theme, room or night (null: silence) */
    music(cue, fade = 2) { wantCue = cue; if (!music) return; if (cue) music.play(cue); else music.stop(fade); },
    stopAll(fade = 1) { for (const b of beds.values()) b.stop(fade); beds.clear(); stopSong(fade); music?.stop(fade); },
    pause(p) { if (!ok()) return; if (p) ctx.suspend(); else ctx.resume(); },
  };
}

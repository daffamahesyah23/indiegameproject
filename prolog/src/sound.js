// The prologue's sound, all of it synthesised (no files): room beds (a neon hum, the street, the fan), small sounds
// (steps, a cough, a motorbike passing, the phone buzzing, a drawer, the power going), the old song from the phone,
// and the wind. Audio starts with the first key or tap (browsers allow nothing before), and is silent until then.

import { playSynth, startSynthLoop, playVoice, noteFreq, noiseBuffer } from '../../wardrobe/engine/audio/synth.js';

export function createSound() {
  let ctx = null, master = null, beds = new Map(), song = null;
  const now = () => ctx.currentTime;

  function unlock() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
    master = ctx.createGain(); master.gain.value = 0.8; master.connect(comp); comp.connect(ctx.destination);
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

  const SFX = {
    step(g = 1, p = 1) { playSynth(ctx, master, 'footstep_soft', { gain: 0.35 * g, pitch: p }); },
    cough() {
      const t = now() + 0.02;
      for (const [d, k] of [[0, 1], [0.42, 0.8]]) { noise(master, t + d, 'bandpass', 900, 500, 1.2, 0.22, 0.32 * k, 0.01); tone(master, t + d, 'sawtooth', 140, 90, 0.16, 0.05 * k); }
    },
    motor() {   // from the right, past, away to the left: a two-stroke buzz, louder, then lower and gone
      const t = now(), o = ctx.createOscillator(), o2 = ctx.createOscillator(), f = ctx.createBiquadFilter(), e = ctx.createGain(), pan = ctx.createStereoPanner?.();
      o.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.Q.value = 3;
      o.frequency.setValueAtTime(92, t); o.frequency.linearRampToValueAtTime(96, t + 1.4); o.frequency.linearRampToValueAtTime(74, t + 1.9); o.frequency.linearRampToValueAtTime(70, t + 3.6);
      o2.frequency.setValueAtTime(46, t); o2.frequency.linearRampToValueAtTime(37, t + 3.6);
      f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(1400, t + 1.6); f.frequency.linearRampToValueAtTime(380, t + 3.6);
      e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(0.16, t + 1.5); e.gain.exponentialRampToValueAtTime(0.0001, t + 3.6);
      o.connect(f); o2.connect(f); f.connect(e);
      if (pan) { pan.pan.setValueAtTime(0.8, t); pan.pan.linearRampToValueAtTime(-0.8, t + 3.2); e.connect(pan); pan.connect(master); } else e.connect(master);
      o.start(t); o2.start(t); o.stop(t + 3.7); o2.stop(t + 3.7);
    },
    buzz() { const t = now(); for (let k = 0; k < 3; k++) { tone(master, t + k * 0.55, 'square', 150, 150, 0.32, 0.05, 0.01); noise(master, t + k * 0.55, 'bandpass', 180, 160, 4, 0.32, 0.08, 0.01); } },
    type() { tone(master, now(), 'square', 1800, 1500, 0.025, 0.02, 0.001); },
    del() { tone(master, now(), 'square', 1100, 900, 0.03, 0.018, 0.001); },
    send() { playSynth(ctx, master, 'swish', { gain: 0.25 }); },
    drawer() { const t = now() + 0.02; noise(master, t, 'lowpass', 700, 260, 1, 0.45, 0.12, 0.06); noise(master, t + 0.5, 'lowpass', 400, 120, 1, 0.1, 0.18); },
    lid() { noise(master, now(), 'bandpass', 2400, 1600, 2, 0.12, 0.06); },
    rafia() { const t = now(); for (let k = 0; k < 3; k++) noise(master, t + k * 0.18, 'highpass', 2600, 3600, 0.7, 0.1, 0.06, 0.02); },
    shelf() { playSynth(ctx, master, 'footstep_soft', { gain: 0.25, pitch: 1.6 }); },
    glass() { const t = now(); tone(master, t, 'sine', 2300, 2200, 0.25, 0.05); noise(master, t + 0.05, 'lowpass', 1200, 400, 0.7, 0.5, 0.05, 0.05); },
    power() { const t = now(); tone(master, t, 'sine', 90, 30, 0.5, 0.35, 0.002); noise(master, t, 'lowpass', 600, 80, 0.7, 0.35, 0.18, 0.002); },
    door() { const t = now() + 0.02; tone(master, t, 'sawtooth', 210, 330, 0.7, 0.03, 0.1); noise(master, t, 'bandpass', 900, 1400, 6, 0.7, 0.05, 0.1); },
  };

  /** a room's bed of sound; a different one fades the other out */
  function bed(id, gain = 1) {
    if (!ok()) return;
    for (const [k, b] of beds) if (k !== id) { b.stop(1.2); beds.delete(k); }
    if (!id || beds.has(id)) return;
    const map = { neon: ['hum', 0.55], street: ['wind', 0.32], house: ['hum', 0.2], fan: ['machine', 0.5], wind: ['wind', 1.1] };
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
    stopAll(fade = 1) { for (const b of beds.values()) b.stop(fade); beds.clear(); stopSong(fade); },
    pause(p) { if (!ok()) return; if (p) ctx.suspend(); else ctx.resume(); },
  };
}

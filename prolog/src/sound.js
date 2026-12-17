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

  /** Bang Simpul humming without knowing it: a man's voice with the mouth shut ("hmm"), low (around A2 to D3), a tune
   * of his own that rolls like a swell (6/8). The voice is made as a voice is: a buzzing source (the vocal folds: a
   * sawtooth with a little jitter in its pitch and a soft breath under it) through the resonances of a closed mouth and
   * the nose (a strong low formant near 250 Hz, a nasal one near 1 kHz, a faint third), the notes sliding into each
   * other as a hum does, a vibrato that comes late on the long notes, the breath taken between phrases. Original */
  function hum(g = 1) {
    const out = ctx.createGain(); out.gain.value = 0.5 * g; out.connect(master);
    const voice = ctx.createGain(); voice.gain.value = 0;
    const F = [[250, 6, 1.0], [1000, 9, 0.22], [2400, 10, 0.06]].map(([f, q, k]) => {
      const bp = ctx.createBiquadFilter(), m = ctx.createGain(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; m.gain.value = k * 2.2;
      voice.connect(bp); bp.connect(m); m.connect(out); return bp;
    });
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 600; lp.Q.value = 0.5;
    const body = ctx.createGain(); body.gain.value = 0.35; voice.connect(lp); lp.connect(body); body.connect(out);   // the chest
    const src = ctx.createOscillator(); src.type = 'sawtooth';
    const vib = ctx.createOscillator(), vg = ctx.createGain(); vib.frequency.value = 5.4; vg.gain.value = 0; vib.connect(vg); vg.connect(src.detune);
    const jit = ctx.createBufferSource(), jf = ctx.createBiquadFilter(), jg = ctx.createGain(); jit.buffer = noiseBuffer(ctx); jit.loop = true; jf.type = 'lowpass'; jf.frequency.value = 18; jg.gain.value = 22;
    jit.connect(jf); jf.connect(jg); jg.connect(src.detune);                                   // the pitch never quite still
    src.connect(voice);
    const breath = ctx.createBufferSource(), bf = ctx.createBiquadFilter(), bg = ctx.createGain(); breath.buffer = noiseBuffer(ctx); breath.loop = true; bf.type = 'bandpass'; bf.frequency.value = 700; bf.Q.value = 0.7; bg.gain.value = 0;
    breath.connect(bf); bf.connect(bg); bg.connect(out);
    // the tune, an octave below the old one, in phrases; a rest (0) is a breath
    const TUNE = [['A2', 1], ['D3', 2], ['E3', 1], ['F#3', 2], ['E3', 1], ['D3', 2], ['B2', 1], ['A2', 3], [0, 1],
      ['A2', 1], ['B2', 2], ['D3', 1], ['E3', 2], ['F#3', 1], ['G3', 2], ['F#3', 1], ['E3', 3], ['D3', 3]];
    let t = now() + 0.15; const beat = 0.32, t0 = t;
    src.frequency.setValueAtTime(noteFreq('A2'), t);
    voice.gain.setValueAtTime(0, t);
    for (const [n, d] of TUNE) {
      const dur = d * beat;
      if (!n) {                                                                               // a breath between the phrases
        voice.gain.setTargetAtTime(0, t, 0.05); bg.gain.setTargetAtTime(0.05, t + 0.05, 0.06); bg.gain.setTargetAtTime(0, t + dur * 0.8, 0.05);
        t += dur; continue;
      }
      const f = noteFreq(n);
      src.frequency.setTargetAtTime(f, t, 0.035);                                              // slide into the note
      voice.gain.setTargetAtTime(0.55, t, 0.04);
      voice.gain.setTargetAtTime(0.42, t + dur * 0.5, 0.2);                                    // and ease off along it
      vg.gain.setValueAtTime(0, t); if (d >= 2) vg.gain.setTargetAtTime(14, t + dur * 0.4, 0.15);   // vibrato, late, in cents
      F[0].frequency.setTargetAtTime(240 + (f > 150 ? 20 : 0), t, 0.1);
      t += dur;
    }
    voice.gain.setTargetAtTime(0, t - 0.1, 0.12);
    for (const x of [src, vib, jit, breath]) { x.start(t0); x.stop(t + 0.8); }
  }
  /** a stomach growling, as one does: a gurgle, low and wet, that wanders in pitch, bubbles in bursts and ends in a
   * small squeak rising; liquid moving through a pipe, not a tone. Each time a little different */
  function perut(g = 1) {
    const t = now() + 0.02, dur = 1.5 + Math.random() * 0.3, N = 48;
    const out = ctx.createGain(); out.gain.value = 0.9 * g; out.connect(master);
    // the gurgle: noise through a narrow band whose centre wanders 90 to 320 Hz, its loudness in bubbles
    const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), bp2 = ctx.createBiquadFilter(), e = ctx.createGain();
    n.buffer = noiseBuffer(ctx); n.loop = true; bp.type = 'bandpass'; bp.Q.value = 9; bp2.type = 'bandpass'; bp2.Q.value = 5;
    const fc = new Float32Array(N), am = new Float32Array(N);
    let f = 140;
    for (let i = 0; i < N; i++) {
      const k = i / (N - 1);
      f = Math.max(90, Math.min(320, f + (Math.random() - 0.5) * 70 + (k > 0.75 ? 25 : 0)));
      fc[i] = f;
      const env = Math.min(1, k * 8) * Math.min(1, (1 - k) * 5);
      am[i] = env * (0.35 + 0.65 * (Math.random() < 0.55 ? Math.random() : 0.15));       // bubbles: bursts and gaps
    }
    bp.frequency.setValueCurveAtTime(fc, t, dur); bp2.frequency.setValueCurveAtTime(fc.map((v) => v * 2.1), t, dur);
    e.gain.setValueAtTime(0, t); e.gain.setValueCurveAtTime(am.map((v) => v * 1.4), t + 0.001, dur);
    n.connect(bp); bp.connect(e); n.connect(bp2); const m2 = ctx.createGain(); m2.gain.value = 0.35; bp2.connect(m2); m2.connect(e); e.connect(out);
    n.start(t); n.stop(t + dur + 0.1);
    // the rumble under it: a low tone that wobbles, a hollow body
    const o = ctx.createOscillator(), og = ctx.createGain(), lp = ctx.createBiquadFilter(); o.type = 'triangle'; lp.type = 'lowpass'; lp.frequency.value = 180;
    o.frequency.setValueCurveAtTime(fc.map((v) => v * 0.45), t, dur);
    og.gain.setValueAtTime(0, t); og.gain.setValueCurveAtTime(am.map((v) => v * 0.22), t + 0.001, dur);
    o.connect(lp); lp.connect(og); og.connect(out); o.start(t); o.stop(t + dur + 0.1);
    // the squeak at the end, rising
    const sq = ctx.createOscillator(), sg = ctx.createGain(), sb = ctx.createBiquadFilter(); sq.type = 'sawtooth'; sb.type = 'bandpass'; sb.frequency.value = 520; sb.Q.value = 6;
    const ts = t + dur * 0.82; sq.frequency.setValueAtTime(260, ts); sq.frequency.exponentialRampToValueAtTime(520, ts + 0.25);
    sg.gain.setValueAtTime(0, ts); sg.gain.linearRampToValueAtTime(0.08, ts + 0.05); sg.gain.exponentialRampToValueAtTime(0.0001, ts + 0.3);
    sq.connect(sb); sb.connect(sg); sg.connect(out); sq.start(ts); sq.stop(ts + 0.35);
  }
  const SFX = {
    hum,
    /** a rope pulled taut, the island above answering: a creak of fibre and a low thud of the weight */
    tug(g = 1) { const t = now(); noise(master, t, 'bandpass', 900, 500, 3, 0.25, 0.12 * g, 0.02); tone(master, t, 'sawtooth', 160, 120, 0.22, 0.03 * g, 0.02); tone(master, t + 0.05, 'sine', 70, 45, 0.3, 0.12 * g, 0.01); },
    /** paper: an envelope caught, opened, let go */
    paper() { const t = now(); noise(master, t, 'highpass', 3000, 5000, 0.6, 0.14, 0.06, 0.01); noise(master, t + 0.1, 'bandpass', 2200, 2800, 1, 0.1, 0.04, 0.01); },
    /** three shirt buttons put down on a palm */
    buttons() { const t = now(); for (let k = 0; k < 3; k++) tone(master, t + k * 0.16, 'sine', 2600 - k * 120, 2400, 0.05, 0.05, 0.002); },
    perut,
    /** a match struck: the scrape, the flare, the small roar settling to a flame */
    match() { const t = now(); noise(master, t, 'highpass', 2600, 3600, 0.8, 0.12, 0.3, 0.01); noise(master, t + 0.1, 'bandpass', 900, 500, 0.6, 0.35, 0.25, 0.01); noise(master, t + 0.3, 'lowpass', 500, 300, 0.5, 0.6, 0.08, 0.1); },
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
    /** rope running out through the hands, a little at a time: a dry hiss with a squeak of fibre */
    slide(g = 1) { const t = now(); noise(master, t, 'bandpass', 1100, 760, 1.6, 0.16, 0.06 * g, 0.02); tone(master, t + 0.02, 'triangle', 820, 760, 0.05, 0.012 * g); },
    /** a gust coming over the meadow: a swell of air, rising, then falling away */
    gust() { const t = now(); noise(master, t, 'bandpass', 260, 620, 0.7, 1.0, 0.09, 0.45); noise(master, t + 0.9, 'bandpass', 620, 300, 0.7, 1.1, 0.07, 0.05); },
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
    // ---- Bab 2 ----
    /** a bicycle bell: two quick rings of a small steel dome, the second a little softer */
    bell() { const t = now(); for (const [d, k] of [[0, 1], [0.16, 0.75]]) { tone(master, t + d, 'sine', 2350, 2330, 0.5, 0.06 * k, 0.002); tone(master, t + d, 'sine', 3920, 3900, 0.3, 0.025 * k, 0.002); noise(master, t + d, 'highpass', 5000, 4000, 1, 0.02, 0.05 * k, 0.001); } },
    /** a palm on the back of a head: a short flat slap */
    plak() { const t = now(); noise(master, t, 'bandpass', 1800, 900, 0.8, 0.06, 0.3, 0.001); tone(master, t, 'sine', 260, 140, 0.05, 0.1, 0.001); },
    /** an enamel plate set down on wood */
    plate() { const t = now(); tone(master, t, 'sine', 1480, 1460, 0.2, 0.03, 0.002); noise(master, t, 'lowpass', 900, 300, 0.8, 0.07, 0.08, 0.002); },
    /** an arm thrown through the air */
    whoosh(g = 1) { const t = now(); noise(master, t, 'bandpass', 500, 1700, 1.2, 0.16, 0.12 * g, 0.03); },
    /** a body hit: a low thump with a little cloth in it */
    thud(g = 1) { const t = now(); tone(master, t, 'sine', 120, 50, 0.16, 0.3 * g, 0.002); noise(master, t, 'lowpass', 700, 200, 0.7, 0.1, 0.16 * g, 0.002); },
    /** breath knocked out: a short voiced puff */
    oof() { const t = now() + 0.03; noise(master, t, 'bandpass', 600, 420, 2, 0.16, 0.1, 0.01); tone(master, t, 'sawtooth', 170, 120, 0.13, 0.03, 0.01); },
    /** forearms catching a blow: a dull double knock */
    block() { const t = now(); for (const d of [0, 0.03]) { tone(master, t + d, 'triangle', 300, 180, 0.07, 0.12, 0.001); noise(master, t + d, 'bandpass', 1200, 700, 1, 0.05, 0.1, 0.001); } },
    /** the runner bending his knees: a shoe scuffing on the road */
    knee() { const t = now(); noise(master, t, 'bandpass', 2200, 1300, 1.2, 0.2, 0.08, 0.03); },
    /** a dash: a scrape of grit under the shoe */
    dash() { const t = now(); noise(master, t, 'highpass', 2600, 1800, 0.8, 0.09, 0.06, 0.004); },
    /** someone coming apart into the light: a soft rising shimmer, then air */
    fade() { const t = now(); for (let k = 0; k < 5; k++) tone(master, t + k * 0.18, 'sine', 880 * (1 + k * 0.25), 900 * (1 + k * 0.25), 0.7, 0.02, 0.1); noise(master, t, 'bandpass', 900, 2600, 0.7, 1.6, 0.05, 0.5); },
    /** dishes washed in the dark: a clink, water, another clink */
    dishes() { const t = now(); tone(master, t, 'sine', 2100, 2080, 0.18, 0.03, 0.002); noise(master, t + 0.15, 'bandpass', 1400, 900, 0.8, 0.6, 0.04, 0.1); tone(master, t + 0.9, 'sine', 1750, 1740, 0.16, 0.025, 0.002); },
    /** the kentongan at the pos ronda: a hollow bamboo knock, seven of them, a beat apart */
    tok(n = 7) { const t = now(); for (let k = 0; k < n; k++) { const d = t + k * 0.62; tone(master, d, 'triangle', 520, 470, 0.16, 0.14, 0.001); tone(master, d, 'sine', 1040, 980, 0.07, 0.04, 0.001); noise(master, d, 'bandpass', 900, 700, 3, 0.05, 0.08, 0.001); } },
    /** a perfect guard: the knock, and a bright ring over it */
    parry() { const t = now(); tone(master, t, 'triangle', 360, 200, 0.08, 0.14, 0.001); tone(master, t, 'sine', 1560, 1540, 0.6, 0.05, 0.002); tone(master, t + 0.02, 'sine', 2340, 2320, 0.45, 0.03, 0.002); noise(master, t, 'highpass', 3000, 2200, 1, 0.05, 0.1, 0.001); },
    /** a cat purring under a hand */
    purr() { const t = now(); for (let k = 0; k < 6; k++) noise(master, t + k * 0.28, 'lowpass', 160, 120, 1, 0.22, 0.05, 0.06); },
    /** a glass of tea set on wood */
    // a starter's pistol from twenty years off: one dry crack, a short slap back off the houses
    pistol() { const t = now(); noise(master, t, 'highpass', 1800, 900, 0.7, 0.09, 0.5, 0.001); tone(master, t, 'square', 190, 60, 0.07, 0.12, 0.001); noise(master, t + 0.16, 'bandpass', 1300, 700, 1, 0.12, 0.08, 0.001); noise(master, t + 0.34, 'bandpass', 900, 500, 1, 0.2, 0.03, 0.01); },
    // the held breath of the cutscene: a low swell, two soft notes a fifth apart, rising and gone
    swell(g = 1) { const t = now(); for (const [f, d] of [[147, 0], [220, 0.4], [294, 0.9]]) tone(master, t + d, 'sine', f, f, 3.2, 0.05 * g, 1.2); noise(master, t, 'lowpass', 300, 600, 0.6, 3.5, 0.025 * g, 1.6); },
    // a heartbeat, n of them
    heart(n = 2) { const t = now(); for (let k = 0; k < n; k++) for (const d of [0, 0.22]) tone(master, t + k * 0.9 + d, 'sine', 62, 40, 0.16, d ? 0.16 : 0.24, 0.005); },
    cup() { const t = now(); tone(master, t, 'sine', 1900, 1880, 0.12, 0.03, 0.002); noise(master, t, 'lowpass', 1200, 400, 0.8, 0.05, 0.05, 0.002); },
    door() { const t = now() + 0.02; tone(master, t, 'sawtooth', 210, 330, 0.7, 0.03, 0.1); noise(master, t, 'bandpass', 900, 1400, 6, 0.7, 0.05, 0.1); },
  };

  /** a room's bed of sound; a different one fades the other out */
  function bed(id, gain = 1) {
    if (!ok()) return;
    for (const [k, b] of beds) if (k !== id) { b.stop(1.2); beds.delete(k); }
    if (!id || beds.has(id)) return;
    const map = { neon: ['hum', 0.55], street: ['wind', 0.32], house: ['hum', 0.2], fan: ['machine', 0.5], wind: ['wind', 1.1], meadow: ['wind', 0.5], kampung: ['wind', 0.28], night: ['wind', 0.18] };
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

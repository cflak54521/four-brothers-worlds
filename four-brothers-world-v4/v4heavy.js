// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere (this site, Caleb 2026-12-21): "make all of the weapons have more powerful sounds, not all the bright
// tinkling, like heavy, world ending". One place for heavy sounds: sub drops, rock-deep rumbles, low metal clangs and
// gongs, falling roars, stone shatters. Each legendary's own sound player asks here first: a bright sound is replaced
// with a heavy one ('R'), or a heavy layer is added under the sound it already makes ('A').
(function (RW) {
  'use strict';
  const AU = RW.audio;
  // ---------------- the building blocks ----------------
  function kit(C, t, out) {
    const gain = (v, d, att, t0) => { const g = C.createGain(), s = t0 == null ? t : t0; g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(v, s + (att || 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, s + d); g.connect(out); return g; };
    const osc = (type, f0, f1, d, t0) => { const o = C.createOscillator(), s = t0 == null ? t : t0; o.type = type; o.frequency.setValueAtTime(f0, s); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, s + d * 0.8); o.start(s); o.stop(s + d + 0.05); return o; };
    const noise = (d, t0) => { const s = C.createBufferSource(), s0 = t0 == null ? t : t0; s.buffer = AU.noiseBuf; s.loop = true; s.start(s0); s.stop(s0 + d + 0.05); return s; };
    const filt = (type, f0, f1, d, q, t0) => { const f = C.createBiquadFilter(), s = t0 == null ? t : t0; f.type = type; f.frequency.setValueAtTime(f0, s); if (f1 && f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, s + d * 0.8); if (q) f.Q.value = q; return f; };
    return { gain, osc, noise, filt };
  }
  const L = {
    // a sub drop you feel more than hear
    sub(C, t, out, k = 1) { const { gain, osc } = kit(C, t, out); osc('sine', 62, 22, 1.6).connect(gain(0.5 * k, 1.7, 0.004)); },
    // the rock itself groaning: low filtered noise with a slow swell
    rumble(C, t, out, k = 1, d = 2) { const { gain, noise, filt } = kit(C, t, out); const f = filt('lowpass', 220, 70, d, 0.8); noise(d).connect(f); f.connect(gain(0.32 * k, d, 0.06)); },
    // a heavy hit: a low thud with a short crunch
    thud(C, t, out, k = 1) { const { gain, osc, noise, filt } = kit(C, t, out); osc('sine', 130, 38, 0.35).connect(gain(0.45 * k, 0.4, 0.002)); const f = filt('lowpass', 900, 150, 0.2); noise(0.22).connect(f); f.connect(gain(0.22 * k, 0.22, 0.001)); },
    // all three together: the world-ending one
    heavy(C, t, out, k = 1) { L.thud(C, t, out, k); L.sub(C, t, out, k); L.rumble(C, t + 0.05, out, 0.8 * k, 2.4); },
    // a bow string the size of a tree: deep twang and a thump
    twangLow(C, t, out, k = 1) { const { gain, osc, filt } = kit(C, t, out); const f = filt('lowpass', 1200, 300, 0.3, 2); osc('triangle', 190, 72, 0.3).connect(f); osc('sawtooth', 95, 40, 0.3).connect(f); f.connect(gain(0.2 * k, 0.32, 0.002)); osc('sine', 70, 34, 0.2).connect(gain(0.3 * k, 0.22, 0.002)); },
    // something huge falling: a roar that drops in pitch
    fallRoar(C, t, out, k = 1, d = 0.6) { const { gain, osc, noise, filt } = kit(C, t, out); const f = filt('bandpass', 700, 140, d, 1.4); noise(d).connect(f); f.connect(gain(0.16 * k, d, 0.05)); const lp = filt('lowpass', 300, 120, d); osc('sawtooth', 110, 45, d).connect(lp); lp.connect(gain(0.08 * k, d, 0.05)); },
    // stone breaking, not glass
    stoneShatter(C, t, out, k = 1) { const { gain, noise, filt } = kit(C, t, out); for (let i = 0; i < 9; i++) { const d0 = t + Math.random() * 0.3, f = filt('bandpass', 250 + Math.random() * 1100, null, 0.1, 3, d0); noise(0.12, d0).connect(f); f.connect(gain(0.09 * k, 0.12, 0.002, d0)); } L.thud(C, t, out, 0.7 * k); },
    // a small low tick (instead of a bright one)
    tickLow(C, t, out, k = 1) { const { gain, osc } = kit(C, t, out); osc('triangle', 220, 120, 0.06).connect(gain(0.06 * k, 0.07, 0.001)); },
    // a crack of breaking rock
    crackLow(C, t, out, k = 1) { const { gain, noise, filt } = kit(C, t, out); const f = filt('bandpass', 1400, 400, 0.15, 1.2); noise(0.16).connect(f); f.connect(gain(0.22 * k, 0.16, 0.001)); L.thud(C, t, out, 0.6 * k); },
    // a deep rush of air
    whooshLow(C, t, out, k = 1, d = 0.45) { const { gain, noise, filt } = kit(C, t, out); const f = filt('bandpass', 140, 420, d, 1.1); noise(d).connect(f); f.connect(gain(0.12 * k, d, d * 0.3)); },
    // a great bell of stone and bronze, long and low
    gong(C, t, out, k = 1, base = 55) { const { gain, osc, filt } = kit(C, t, out); [1, 2.02, 2.76, 4.07, 5.4].forEach((m, i) => { const lp = filt('lowpass', 1600, 400, 3); osc('sine', base * m, base * m * 0.995, 3.5 - i * 0.5).connect(lp); lp.connect(gain([0.3, 0.14, 0.1, 0.05, 0.03][i] * k, 3.6 - i * 0.5, 0.004)); }); L.thud(C, t, out, 0.5 * k); },
    // heavy metal on metal, low and ringing
    clang(C, t, out, k = 1, base = 82) { const { gain, osc, noise, filt } = kit(C, t, out); [1, 2.32, 4.25, 6.63].forEach((m, i) => { osc(i % 2 ? 'triangle' : 'sine', base * m, base * m * 0.99, 1.8 - i * 0.3).connect(gain([0.22, 0.12, 0.07, 0.04][i] * k, 1.9 - i * 0.3, 0.002)); }); const f = filt('bandpass', 1800, 600, 0.08, 1); noise(0.08).connect(f); f.connect(gain(0.18 * k, 0.08, 0.001)); L.thud(C, t, out, 0.6 * k); },
    // a low chord of brass and choir, an octave down, with a sub under it
    chordLow(C, t, out, k = 1, notes = [65.4, 98, 130.8, 164.8], d = 2) { const { gain, osc, filt } = kit(C, t, out); notes.forEach((fq, i) => [-6, 6].forEach((dt) => { const o = osc(i % 2 ? 'sawtooth' : 'triangle', fq, fq, d); o.detune.value = dt; const lp = filt('lowpass', 1400, 300, d); o.connect(lp); lp.connect(gain(0.04 * k, d, 0.08)); })); L.sub(C, t, out, 0.6 * k); },
    // air sucked in, low
    suckLow(C, t, out, k = 1) { const { gain, noise, filt } = kit(C, t, out); const f = filt('bandpass', 90, 700, 0.25, 1); noise(0.28).connect(f); const g = C.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18 * k, t + 0.22); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28); f.connect(g); g.connect(out); },
  };
  // ---------------- which sounds change, weapon by weapon ----------------
  const R = (fn, ...a) => ({ r: fn, a }), A2 = (fn, ...a) => ({ add: fn, a });
  const MAP = {
    bow: { twang: R('twangLow'), whistle: R('fallRoar', 0.9, 0.4), shatter: R('stoneShatter'), tick: R('tickLow'), crack: R('crackLow'), whoosh: R('whooshLow'), burst: A2('heavy', 0.6), boom: A2('sub', 0.7) },
    staff: { chime: R('gong', 0.7, 110), pop: R('thud', 0.5), zap: R('crackLow', 0.8), crackle: R('crackLow', 0.5), shatter: R('stoneShatter'), stage: R('chordLow', 0.8, [49, 73.4, 98]), ready: R('chordLow', 1, [49, 61.7, 73.4, 98, 123.5], 2.2), full: R('heavy', 1.1), stab: R('chordLow', 1, [41.2, 61.7, 82.4, 98], 1.8), descend: R('fallRoar', 1, 1.1), suck: R('suckLow'), whoosh: R('whooshLow') },
    sword: { chime: R('gong', 0.6, 98), glass: R('stoneShatter', 0.8), ring: R('clang', 0.8, 70), swish: R('whooshLow', 0.9, 0.3), whoosh: R('whooshLow'), impact: A2('sub', 0.6), parry: A2('heavy', 0.9) },
    shield: { bash: A2('heavy', 0.9), beat: A2('sub', 0.5) },
    shuriken: { ting: R('clang', 0.4, 140), throw: R('whooshLow', 0.8, 0.22), tear: A2('thud', 0.6) },
  };
  // the weapon's own sound player calls this first: true = handled here (don't play the bright one)
  function play(weapon, n) { try { const m = MAP[weapon] && MAP[weapon][n]; if (!m || !AU || !AU.ctx || AU.muted || !AU.noiseBuf) return false; const C = AU.ctx, t = C.currentTime, out = AU.sfxGain || AU.master;
      if (m.r) { L[m.r](C, t, out, ...m.a); return true; } L[m.add](C, t, out, ...m.a); return false; } catch (e) { return false; } }
  RW.v4heavy = { play, L, MAP };
})(window.RW = window.RW || {});

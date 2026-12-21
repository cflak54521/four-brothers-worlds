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
    sub(C, t, out, k = 1) { const { gain, osc } = kit(C, t, out); osc('sine', 46, 15, 2).connect(gain(0.7 * k, 2.1, 0.004)); osc('sine', 30, 13, 1.6).connect(gain(0.35 * k, 1.7, 0.01)); },
    // the rock itself groaning: low filtered noise with a slow swell
    rumble(C, t, out, k = 1, d = 2) { const { gain, noise, filt } = kit(C, t, out); const f = filt('lowpass', 150, 45, d, 0.8); noise(d).connect(f); f.connect(gain(0.32 * k, d, 0.06)); },
    // a heavy hit: a low thud with a short crunch
    thud(C, t, out, k = 1) { const { gain, osc, noise, filt } = kit(C, t, out); osc('sine', 95, 26, 0.45).connect(gain(0.6 * k, 0.5, 0.002)); const f = filt('lowpass', 600, 100, 0.25); noise(0.22).connect(f); f.connect(gain(0.22 * k, 0.22, 0.001)); },
    // all three together: the world-ending one
    heavy(C, t, out, k = 1) { L.thud(C, t, out, k); L.sub(C, t, out, k); L.rumble(C, t + 0.05, out, 0.8 * k, 2.4); },
    // a bow string the size of a tree: deep twang and a thump
    twangLow(C, t, out, k = 1) { const { gain, osc, filt } = kit(C, t, out); const f = filt('lowpass', 800, 200, 0.35, 2); osc('triangle', 130, 50, 0.35).connect(f); osc('sawtooth', 65, 28, 0.35).connect(f); f.connect(gain(0.24 * k, 0.38, 0.002)); osc('sine', 52, 22, 0.3).connect(gain(0.42 * k, 0.32, 0.002)); },
    // something huge falling: a roar that drops in pitch
    fallRoar(C, t, out, k = 1, d = 0.6) { const { gain, osc, noise, filt } = kit(C, t, out); const f = filt('bandpass', 480, 90, d, 1.4); noise(d).connect(f); f.connect(gain(0.18 * k, d, 0.05)); const lp = filt('lowpass', 220, 80, d); osc('sawtooth', 75, 30, d).connect(lp); lp.connect(gain(0.08 * k, d, 0.05)); },
    // stone breaking, not glass
    stoneShatter(C, t, out, k = 1) { const { gain, noise, filt } = kit(C, t, out); for (let i = 0; i < 9; i++) { const d0 = t + Math.random() * 0.3, f = filt('bandpass', 250 + Math.random() * 1100, null, 0.1, 3, d0); noise(0.12, d0).connect(f); f.connect(gain(0.09 * k, 0.12, 0.002, d0)); } L.thud(C, t, out, 0.7 * k); },
    // a small low tick (instead of a bright one)
    tickLow(C, t, out, k = 1) { const { gain, osc } = kit(C, t, out); osc('triangle', 220, 120, 0.06).connect(gain(0.06 * k, 0.07, 0.001)); },
    // a crack of breaking rock
    crackLow(C, t, out, k = 1) { const { gain, noise, filt } = kit(C, t, out); const f = filt('bandpass', 1400, 400, 0.15, 1.2); noise(0.16).connect(f); f.connect(gain(0.22 * k, 0.16, 0.001)); L.thud(C, t, out, 0.6 * k); },
    // a deep rush of air
    whooshLow(C, t, out, k = 1, d = 0.45) { const { gain, noise, filt } = kit(C, t, out); const f = filt('bandpass', 90, 260, d, 1.1); noise(d).connect(f); f.connect(gain(0.15 * k, d, d * 0.3)); },
    // a great bell of stone and bronze, long and low
    gong(C, t, out, k = 1, base = 55) { base *= 0.75; const { gain, osc, filt } = kit(C, t, out); [1, 2.02, 2.76, 4.07, 5.4].forEach((m, i) => { const lp = filt('lowpass', 1600, 400, 3); osc('sine', base * m, base * m * 0.995, 3.5 - i * 0.5).connect(lp); lp.connect(gain([0.3, 0.14, 0.1, 0.05, 0.03][i] * k, 3.6 - i * 0.5, 0.004)); }); L.thud(C, t, out, 0.5 * k); },
    // heavy metal on metal, low and ringing
    clang(C, t, out, k = 1, base = 82) { base *= 0.75; const { gain, osc, noise, filt } = kit(C, t, out); [1, 2.32, 4.25, 6.63].forEach((m, i) => { osc(i % 2 ? 'triangle' : 'sine', base * m, base * m * 0.99, 1.8 - i * 0.3).connect(gain([0.22, 0.12, 0.07, 0.04][i] * k, 1.9 - i * 0.3, 0.002)); }); const f = filt('bandpass', 1800, 600, 0.08, 1); noise(0.08).connect(f); f.connect(gain(0.18 * k, 0.08, 0.001)); L.thud(C, t, out, 0.6 * k); },
    // a low chord of brass and choir, an octave down, with a sub under it
    chordLow(C, t, out, k = 1, notes = [65.4, 98, 130.8, 164.8], d = 2) { notes = notes.map((n2) => n2 * 0.75); const { gain, osc, filt } = kit(C, t, out); notes.forEach((fq, i) => [-6, 6].forEach((dt) => { const o = osc(i % 2 ? 'sawtooth' : 'triangle', fq, fq, d); o.detune.value = dt; const lp = filt('lowpass', 1400, 300, d); o.connect(lp); lp.connect(gain(0.04 * k, d, 0.08)); })); L.sub(C, t, out, 0.6 * k); },
    // air sucked in, low
    suckLow(C, t, out, k = 1) { const { gain, noise, filt } = kit(C, t, out); const f = filt('bandpass', 90, 700, 0.25, 1); noise(0.28).connect(f); const g = C.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18 * k, t + 0.22); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28); f.connect(g); g.connect(out); },
  };
  // (Caleb 12:47) no bright sounds at all: every legendary weapon sound goes through one dark bus (high end cut away)
  // with a little cave echo (two quiet, darker repeats)
  let BUS = null, BUSC = null;
  function bus() { try { if (!AU || !AU.ctx) return null; const C = AU.ctx, out = AU.sfxGain || AU.master; if (BUS && BUSC === C) return BUS; BUSC = C;
      const inp = C.createGain(), lp = C.createBiquadFilter(), lp2 = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1150; lp.Q.value = 0.5;   /* (Caleb 13:2x) still deeper */ lp2.type = 'lowpass'; lp2.frequency.value = 1800; const boost = C.createGain(), lim = C.createDynamicsCompressor(); boost.gain.value = 3.0; lim.threshold.value = -8;   /* (Caleb 14:4x) even louder */ lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = 0.003; lim.release.value = 0.25;   /* (Caleb 14:41) louder, with a limiter so the big hits don't crackle */
      inp.connect(lp); lp.connect(lp2); lp2.connect(boost); boost.connect(lim); lim.connect(out);
      const dl = C.createDelay(1.5), fb = C.createGain(), wet = C.createGain(), dlp = C.createBiquadFilter(); dl.delayTime.value = 0.34; fb.gain.value = 0.32; wet.gain.value = 0.22; dlp.type = 'lowpass'; dlp.frequency.value = 650;
      lim.connect(dl); dl.connect(dlp); dlp.connect(fb); fb.connect(dl); dlp.connect(wet); wet.connect(out); BUS = inp; return BUS; } catch (e) { return null; } }
  // ---------------- (Caleb 12:47) the world-ending hit: a sub boom you feel, rock cracking and splitting, thunder rolling
  // on and on, and a low dark choir; it rings out 4 s and more
  L.worldEnd = function (C, t, out, k = 1) { const { gain, osc, noise, filt } = kit(C, t, out);
    osc('sine', 44, 11, 5.5).connect(gain(1 * k, 5.7, 0.003)); osc('sine', 28, 10, 4.5).connect(gain(0.7 * k, 4.7, 0.01)); osc('triangle', 21, 10, 3.5).connect(gain(0.4 * k, 3.2, 0.02));   /* (Caleb 13:0x) a louder, deeper sub boom */
    [0, 0.08, 0.2, 0.36, 0.55, 0.8, 1.1, 1.5, 2.0, 2.6].forEach((d, i) => { const f = filt('bandpass', 200 + Math.random() * 600, 90, 0.6, 1.2, t + d); noise(0.6, t + d).connect(f); f.connect(gain((0.42 - i * 0.03) * k, 0.65, 0.002, t + d)); if (i % 3 === 0) L.stoneShatter(C, t + d, out, 0.6 * k); });   /* more rock splitting, crack after crack */
    { const f = filt('lowpass', 380, 50, 8); noise(8.2).connect(f); const g = C.createGain(); g.gain.setValueAtTime(0.0001, t); [[0.05, 0.55], [0.5, 0.3], [0.9, 0.46], [1.6, 0.24], [2.3, 0.38], [3.2, 0.2], [4.2, 0.3], [5.3, 0.14], [6.4, 0.18], [7.9, 0.0001]].forEach(([d, v]) => g.gain.exponentialRampToValueAtTime(Math.max(0.0001, v * k), t + d)); f.connect(g); g.connect(out); }   /* (Caleb) longer thunder, rolling on and on */
    [55, 65.4, 82.4, 110].forEach((fq, i) => { const o = osc(i % 2 ? 'sawtooth' : 'triangle', fq, fq * 0.97, 4.5); const v1 = filt('bandpass', 420, 380, 4.5, 4), v2 = filt('bandpass', 780, 700, 4.5, 5); o.connect(v1); o.connect(v2); const g = C.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.03 * k, t + 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + 4.6); v1.connect(g); v2.connect(g); g.connect(out); });   /* (Caleb) less choir */
  };
  // (Caleb) a big thunder strike: a split-second crack, then thunder that rolls for seconds
  L.thunderStrike = function (C, t, out, k = 1) { const { gain, noise, filt } = kit(C, t, out); const f = filt('bandpass', 1400, 300, 0.12, 0.8); noise(0.14).connect(f); f.connect(gain(0.5 * k, 0.14, 0.001)); L.thud(C, t, out, 1.2 * k);
    const f2 = filt('lowpass', 500, 60, 6); noise(6.2).connect(f2); const g = C.createGain(); g.gain.setValueAtTime(0.0001, t); [[0.03, 0.7], [0.4, 0.35], [0.8, 0.5], [1.5, 0.28], [2.4, 0.34], [3.6, 0.16], [5.9, 0.0001]].forEach(([d, v]) => g.gain.exponentialRampToValueAtTime(v * k, t + d)); f2.connect(g); g.connect(out); };
  // (Caleb 2026-12-21) the shuriken: a low metal shriek, and a deep wet tearing
  L.shriek = function (C, t, out, k = 1, d = 0.9) { const { gain, osc, filt } = kit(C, t, out); [1, 2.71, 4.13].forEach((m, i) => { const o = osc(i ? 'triangle' : 'sawtooth', 92 * m, 70 * m, d); const lfo = C.createOscillator(), lg = C.createGain(); lfo.frequency.value = 7 + i * 2; lg.gain.value = 6 * m; lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t + d + 0.05); const bp = filt('bandpass', 400 + i * 200, 250 + i * 100, d, 4); o.connect(bp); bp.connect(gain([0.16, 0.1, 0.06][i] * k, d, 0.04)); }); };
  L.wetTear = function (C, t, out, k = 1) { const { gain, noise, filt, osc } = kit(C, t, out); for (let i = 0; i < 4; i++) { const d0 = t + i * 0.06, f = filt('bandpass', 320 + Math.random() * 200, 120, 0.35, 2.5, d0); noise(0.4, d0).connect(f); f.connect(gain(0.22 * k, 0.4, 0.01, d0)); } const lp = filt('lowpass', 260, 90, 0.5); osc('sawtooth', 70, 30, 0.5).connect(lp); lp.connect(gain(0.2 * k, 0.5, 0.01)); L.thud(C, t, out, 0.8 * k); };
  // (Caleb 13:42) the void beam while it stands: a constant deep roar with a slow throb, for as long as it is down
  L.beamHum = function (C, t, out, k = 1, d = 2) { const { noise, filt, osc } = kit(C, t, out); const g = C.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.32 * k, t + 0.15); g.gain.setValueAtTime(0.32 * k, t + Math.max(0.2, d - 0.5)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); g.connect(out);
    const am = C.createGain(); am.gain.value = 0.6; const lfo = C.createOscillator(), lg = C.createGain(); lfo.frequency.value = 3.2; lg.gain.value = 0.4; lfo.connect(lg); lg.connect(am.gain); lfo.start(t); lfo.stop(t + d + 0.05); am.connect(g);
    const f = filt('lowpass', 260, 200, d, 1.5); noise(d).connect(f); f.connect(am); const lp = filt('lowpass', 180, 160, d); osc('sawtooth', 36, 33, d).connect(lp); osc('sawtooth', 36.6, 33.5, d).connect(lp); osc('sine', 18, 17, d).connect(lp); lp.connect(am); };
  // a void roaring down from above (before something lands)
  L.voidRoar = function (C, t, out, k = 1, d = 1.1) { L.fallRoar(C, t, out, 1.2 * k, d); const { gain, osc, filt } = kit(C, t, out); const lp = filt('lowpass', 500, 70, d); osc('sawtooth', 120, 24, d).connect(lp); osc('sawtooth', 61, 18, d).connect(lp); lp.connect(gain(0.2 * k, d, d * 0.85)); };   /* swells right up to the moment it lands */
  // a giant heartbeat: lub-dub, deep enough to feel
  L.realHeart = function (C, t, out, k = 1) { [[0, 1, 46, 0.32], [0.3, 0.75, 58, 0.22]].forEach(([d, v, f0, len]) => { const { gain, osc, noise, filt } = kit(C, t + d, out);
      osc('sine', f0, f0 * 0.55, len).connect(gain(0.9 * v * k, len + 0.05, 0.008)); osc('sine', f0 * 2.02, f0 * 1.1, len * 0.6).connect(gain(0.2 * v * k, len * 0.6, 0.006));   /* the thump, and the chest ringing with it */
      const f = filt('lowpass', 220, 70, len, 1.2); noise(len).connect(f); f.connect(gain(0.45 * v * k, len, 0.004)); const w = filt('bandpass', 150, 110, len, 3); noise(len).connect(w); w.connect(gain(0.2 * v * k, len, 0.01)); });   /* muffled, wet */
    const { noise, filt } = kit(C, t, out); const rf = filt('lowpass', 300, 120, 0.7, 0.7); noise(0.75, t + 0.4).connect(rf); const rg = C.createGain(); rg.gain.setValueAtTime(0.0001, t + 0.4); rg.gain.linearRampToValueAtTime(0.12 * k, t + 0.6); rg.gain.exponentialRampToValueAtTime(0.0001, t + 1.1); rf.connect(rg); rg.connect(out); };   /* (Caleb 15:04) a real heartbeat: lub, dub, and the blood rushing after */
  L.heartbeat = function (C, t, out, k = 1) { [0, 0.34].forEach((d, i) => { const { gain, osc, noise, filt } = kit(C, t + d, out); osc('sine', i ? 40 : 48, 16, 0.7).connect(gain((i ? 0.6 : 0.85) * k, 0.75, 0.006)); osc('triangle', i ? 26 : 30, 14, 0.6).connect(gain(0.35 * k, 0.6, 0.01)); const f = filt('lowpass', 180, 60, 0.3); noise(0.3).connect(f); f.connect(gain(0.25 * k, 0.3, 0.004)); }); };   /* (Caleb) deeper and slower */
  // stone grinding on stone
  L.grind = function (C, t, out, k = 1, d = 0.9) { const { gain, noise, filt } = kit(C, t, out); const f = filt('bandpass', 180, 260, d, 2.5); const s = noise(d); s.playbackRate.value = 0.5; s.connect(f); const g = C.createGain(); g.gain.setValueAtTime(0.0001, t); for (let i = 0; i < 9; i++) g.gain.linearRampToValueAtTime((0.1 + Math.random() * 0.18) * k, t + d * (i + 1) / 10); g.gain.exponentialRampToValueAtTime(0.0001, t + d); f.connect(g); g.connect(out); };
  // an earthquake under the slam
  L.quake = function (C, t, out, k = 1) { L.rumble(C, t, out, 1.6 * k, 4.5); L.sub(C, t, out, k); L.crackLow(C, t + 0.2, out, 0.8 * k); L.crackLow(C, t + 0.6, out, 0.6 * k); };
  // a ghostly low howl
  L.ghostHowl = function (C, t, out, k = 1, d = 1.4) { const { gain, noise, filt } = kit(C, t, out); const f = filt('bandpass', 260, 420, d, 9); noise(d).connect(f); const g = C.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.3 * k, t + d * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + d); f.connect(g); g.connect(out); const f2 = filt('bandpass', 170, 300, d, 12); noise(d).connect(f2); f2.connect(gain(0.2 * k, d, d * 0.4)); };
  // space itself whooshing past: a cosmic roar
  L.cosmic = function (C, t, out, k = 1, d = 1.2) { L.whooshLow(C, t, out, 1.3 * k, d); const { gain, osc, filt } = kit(C, t, out); const lp = filt('lowpass', 700, 150, d); osc('sawtooth', 55, 82, d).connect(lp); osc('sawtooth', 55.6, 81, d).connect(lp); lp.connect(gain(0.1 * k, d, d * 0.3)); };
  // a dark choir that rises while you charge (start it, set how far along, stop it)
  let CH = null;
  L.choirOn = function (k) { try { if (!AU || !AU.ctx || AU.muted) return; const C = AU.ctx, out = bus() || AU.sfxGain || AU.master; if (!CH) { const g = C.createGain(); g.gain.value = 0.0001; g.connect(out); const os = [27.5, 41.2, 49, 55, 61.7, 82.4].map((fq, i) => { const o = C.createOscillator(); o.type = i ? (i % 2 ? 'sawtooth' : 'triangle') : 'sine'; o.frequency.value = fq; const v1 = C.createBiquadFilter(); v1.type = i ? 'bandpass' : 'lowpass'; v1.frequency.value = i ? 300 + i * 30 : 120; v1.Q.value = i ? 4 : 0.7;   /* (Caleb) louder and darker, with a sub drone under it */ o.connect(v1); v1.connect(g); o.start(); return o; }); CH = { g, os }; }
      CH.g.gain.setTargetAtTime(0.04 + 0.34 * Math.min(1, k), C.currentTime, 0.1); CH.os.forEach((o, i) => o.detune.setTargetAtTime(-200 + 200 * k, C.currentTime, 0.2)); } catch (e) { /* */ } };
  L.choirOff = function () { try { if (!CH) return; const C = AU.ctx, c = CH; CH = null; c.g.gain.setTargetAtTime(0.0001, C.currentTime, 0.25); setTimeout(() => c.os.forEach((o) => { try { o.stop(); } catch (e) { /* */ } }), 1500); } catch (e) { /* */ } };
  // ---------------- which sounds change, weapon by weapon ----------------
  const R = (fn, ...a) => ({ r: fn, a }), A2 = (fn, ...a) => ({ add: fn, a });
  const MAP = {   /* (Caleb 12:47) bow: huge deep twang, cosmic roar, meteor impacts; staff: thrum, void roar, thunder; sword: heavy clangs, deep whooshes, cracking chop, ghostly howls; shield: giant heartbeat, grinding, earthquake, gong */
    bow: { twang: R('twangLow', 1.2), whistle: R('voidRoar', 0.5, 0.5), shatter: R('stoneShatter'), tick: R('tickLow'), crack: R('crackLow'), whoosh: R('cosmic', 0.9, 0.9), burst: A2('heavy', 0.6), boom: R('heavy', 0.9), deep: A2('sub', 0.5) },
    staff: { chime: R('gong', 0.7, 55), pop: R('thud', 0.5), zap: R('crackLow', 0.8), crackle: R('crackLow', 0.5), shatter: R('stoneShatter'), stage: R('chordLow', 0.8, [49, 73.4, 98]), ready: R('chordLow', 1, [41.2, 49, 61.7, 73.4], 2.4), full: R('worldEnd', 0.8), stab: R('worldEnd', 1.1), descend: R('voidRoar', 1.3, 1.0), thunder: R('thunderStrike', 1.1), suck: R('suckLow'), whoosh: R('whooshLow'), bell: R('gong', 0.8, 36), choir: R('chordLow', 0.6, [41.2, 55, 61.7, 82.4], 1.2) },
    sword: { chime: R('ghostHowl', 0.7, 1.0), glass: R('stoneShatter', 0.9), ring: R('clang', 1, 62), swish: R('whooshLow', 1.1, 0.35), whoosh: R('whooshLow', 1.3, 0.5), impact: A2('quake', 0.6), parry: A2('worldEnd', 0.8) },
    shield: { bash: A2('heavy', 0.9), beat: R('heartbeat', 1.1) },
    shuriken: { ting: R('clang', 0.4, 110), throw: R('whooshLow', 0.8, 0.22), tear: R('wetTear', 1.2), beat: R('realHeart', 1.3) },
  };
  // the weapon's own sound player calls this first: true = handled here (don't play the bright one)
  function play(weapon, n) { try { const m = MAP[weapon] && MAP[weapon][n]; if (!m || !AU || !AU.ctx || AU.muted || !AU.noiseBuf) return false; const C = AU.ctx, t = C.currentTime, out = AU.sfxGain || AU.master;
      const o = (weapon === 'staff' ? busK(3.6) : weapon === 'shuriken' ? busK(2.4) : bus()) || out;   /* (Caleb) the staff much much louder */
      if (m.r) { L[m.r](C, t, o, ...m.a); return true; } L[m.add](C, t, o, ...m.a); return false; } catch (e) { return false; } }
  // one weapon louder than the rest (the staff, much much louder): a gain in front of the dark bus
  const KB = new Map(); function busK(k) { const b0 = bus(); if (!b0) return null; const C = AU.ctx; let n = KB.get(k); if (!n || n.context !== C) { n = C.createGain(); n.gain.value = k; n.connect(b0); KB.set(k, n); } return n; }
  RW.v4heavy = { play, L, MAP, bus, busK, out: () => bus() || (AU && (AU.sfxGain || AU.master)) };
})(window.RW = window.RW || {});

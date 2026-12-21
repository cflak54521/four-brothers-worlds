// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere (this site, Caleb 2026-12-21): "change all the music to less retro sounding and make the sound effects less
// retro sounding too", "enemies and bosses and music louder".
//  * Less retro: the buzzy square and sawtooth waves (the chiptune sound) are swapped, everywhere, for softer rounded
//    versions of themselves (the high harmonics rolled off), and the music and sound effects get a cave reverb.
//  * Louder: the music about twice as loud; enemy and boss sounds (roars, slams, hits, deaths) about twice as loud.
(function (RW) {
  'use strict';
  // ---------------- softer waves for every oscillator ----------------
  const BAC = window.BaseAudioContext || window.AudioContext || window.webkitAudioContext;
  const OD = window.OscillatorNode && Object.getOwnPropertyDescriptor(OscillatorNode.prototype, 'type');
  const WAVES = new WeakMap();
  function wave(ctx, kind) {
    let m = WAVES.get(ctx); if (!m) { m = {}; WAVES.set(ctx, m); } if (m[kind]) return m[kind];
    const N = 40, re = new Float32Array(N), im = new Float32Array(N);
    for (let n = 1; n < N; n++) {
      if (kind === 'square') im[n] = n % 2 ? (4 / (Math.PI * n)) * Math.exp(-n / 7) : 0;   /* odd harmonics, rolled off */
      else im[n] = (2 / (Math.PI * n)) * Math.exp(-n / 9) * (n % 2 ? 1 : -1);   /* a saw, rolled off */
    }
    m[kind] = ctx.createPeriodicWave(re, im, { disableNormalization: false }); return m[kind];
  }
  if (BAC && BAC.prototype && BAC.prototype.createOscillator && OD && OD.set) {
    const raw = BAC.prototype.createOscillator;
    BAC.prototype.createOscillator = function () {
      const o = raw.apply(this, arguments), ctx = this; let ty = 'sine';
      try { Object.defineProperty(o, 'type', { configurable: true, get() { return ty; }, set(v) { ty = v; if (v === 'square' || v === 'sawtooth') { try { o.setPeriodicWave(wave(ctx, v)); return; } catch (e) { /* fall through */ } } OD.set.call(o, v); } }); } catch (e) { /* plain */ }
      return o;
    };
  }
  // ---------------- a cave reverb, louder music, louder enemies and bosses ----------------
  const AU = RW.audio; if (!AU) return;
  function impulse(C, secs, decay) { const n = Math.floor(C.sampleRate * secs), b = C.createBuffer(2, n, C.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay) * (i < 40 ? i / 40 : 1); } return b; }
  let wired = false;
  function wire() { if (wired || !AU.ctx || !AU.master) return; wired = true; const C = AU.ctx;
    try { const rv = C.createConvolver(); rv.buffer = impulse(C, 2.6, 3.2); const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200; rv.connect(lp); lp.connect(AU.master);
      if (AU.music) { const mw = C.createGain(); mw.gain.value = 0.45; AU.music.connect(mw); mw.connect(rv); AU.music.gain.value = 0.42; }   /* music: twice as loud, in a cave */
      if (AU.sfxGain) { const sw = C.createGain(); sw.gain.value = 0.22; AU.sfxGain.connect(sw); sw.connect(rv); }
      const mlp = C.createBiquadFilter(); mlp.type = 'lowpass'; mlp.frequency.value = 2600; mlp.Q.value = 0.4;   /* the music softer at the top */
      if (AU.music) { try { AU.music.disconnect(AU.master); } catch (e) { /* */ } AU.music.connect(mlp); mlp.connect(AU.master); }
      AU.v4loud = C.createGain(); AU.v4loud.gain.value = 2.1; AU.v4loud.connect(AU.sfxGain); } catch (e) { /* plain sound */ } }
  const bStart = AU.start; AU.start = function () { const r = bStart.apply(this, arguments); try { wire(); } catch (e) { /* */ } return r; };
  if (AU.ctx) wire();
  // ---------------- (Caleb 14:5x) everyday sounds redone, not retro: stone knocks, thumps, whooshes, crumbles ----------------
  const now = () => AU.ctx.currentTime, dst = () => AU.sfxGain;
  function env(node, v, d, att, t0) { const C = AU.ctx, g = C.createGain(), t = t0 == null ? now() : t0; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (att || 0.003)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); node.connect(g); g.connect(dst()); return g; }
  function nz(d, type, f0, f1, q, v, att, t0) { const C = AU.ctx, t = t0 == null ? now() : t0, s2 = C.createBufferSource(); s2.buffer = AU.noiseBuf; s2.loop = true; const f = C.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, t + d * 0.8); f.Q.value = q || 1; s2.connect(f); env(f, v, d, att, t); s2.start(t); s2.stop(t + d + 0.02); }
  function os(type, f0, f1, d, v, att, t0) { const C = AU.ctx, t = t0 == null ? now() : t0, o = C.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + d * 0.8); env(o, v, d, att, t); o.start(t); o.stop(t + d + 0.02); }
  const NEW = {
    mine() { nz(0.05, 'bandpass', 1700 + Math.random() * 500, null, 3, 0.28); os('sine', 150 + Math.random() * 30, 90, 0.07, 0.16); },   /* a stone knock */
    break() { const t = now(); for (let i = 0; i < 6; i++) nz(0.07, 'bandpass', 500 + Math.random() * 1000, null, 2, 0.22, 0.002, t + i * 0.03); os('sine', 110, 55, 0.2, 0.3, 0.004, t); },   /* a crumble */
    punch() { nz(0.08, 'lowpass', 700, 300, 1, 0.35); os('sine', 115, 60, 0.1, 0.3); },
    swing() { nz(0.18, 'bandpass', 380, 1100, 1.2, 0.16, 0.03); },
    hit() { nz(0.12, 'lowpass', 1300, 300, 1, 0.38); os('sine', 150, 70, 0.14, 0.3); nz(0.05, 'bandpass', 2200, null, 2, 0.12); },
    hurt() { nz(0.22, 'bandpass', 380, 260, 2, 0.24, 0.01); os('sine', 210, 120, 0.2, 0.14, 0.01); },
    pickup() { os('sine', 620, 640, 0.16, 0.1); os('triangle', 930, 940, 0.12, 0.04, 0.003, now() + 0.05); },   /* a soft pluck */
    place() { nz(0.06, 'lowpass', 900, 400, 1, 0.3); os('sine', 165, 120, 0.07, 0.2); },
    craft() { const t = now(); [0, 0.11, 0.22].forEach((d) => { nz(0.06, 'bandpass', 900, null, 2.5, 0.28, 0.002, t + d); os('sine', 300 - d * 200, 200, 0.06, 0.12, 0.002, t + d); }); },   /* hammer taps */
    eat() { const t = now(); nz(0.07, 'bandpass', 1900, null, 3, 0.24, 0.002, t); nz(0.07, 'bandpass', 1500, null, 3, 0.24, 0.002, t + 0.1); },
    splash() { nz(0.4, 'lowpass', 2200, 400, 0.8, 0.32, 0.01); const t = now(); for (let i = 0; i < 4; i++) os('sine', 300 + Math.random() * 300, 600 + Math.random() * 200, 0.06, 0.05, 0.003, t + 0.08 + i * 0.05); },
    fire() { nz(0.5, 'lowpass', 900, 300, 0.8, 0.32, 0.04); const t = now(); for (let i = 0; i < 6; i++) nz(0.02, 'highpass', 2500, null, 1, 0.06, 0.001, t + Math.random() * 0.4); },
    lightning() { nz(0.12, 'highpass', 1500, 800, 0.8, 0.45, 0.001); nz(1.1, 'lowpass', 400, 80, 0.8, 0.35, 0.01); },
    roar() { nz(1.2, 'bandpass', 260, 140, 1.5, 0.4, 0.08); os('sine', 70, 38, 1.1, 0.35, 0.05); os('sawtooth', 55, 40, 1, 0.12, 0.06); },
    slam() { os('sine', 62, 28, 0.7, 0.5, 0.003); nz(0.6, 'lowpass', 300, 80, 0.7, 0.5, 0.003); nz(1.4, 'lowpass', 160, 60, 0.7, 0.2, 0.1); },
    die() { os('triangle', 220, 70, 0.7, 0.2, 0.01); nz(0.5, 'lowpass', 600, 150, 0.8, 0.18, 0.02); },
    ui() { nz(0.025, 'bandpass', 2600, null, 2, 0.1, 0.001); os('sine', 880, 860, 0.04, 0.04); },
    bow() { os('triangle', 300, 150, 0.12, 0.16); nz(0.06, 'bandpass', 2400, null, 2, 0.12); },
    deny() { const t = now(); [0, 0.1].forEach((d) => os('sine', 140, 130, 0.08, 0.16, 0.004, t + d)); },
  };
  const baseSfx0 = AU.sfx; AU.sfx = function (n) { if (NEW[n] && AU.ctx && !AU.muted && AU.noiseBuf) { try { NEW[n](); return; } catch (e) { /* fall back */ } } return baseSfx0.apply(this, arguments); };
  // ---------------- (Caleb 14:5x) the music: slower and more atmospheric, darker and deeper ----------------
  // The old generator still runs (so everything that hooks it keeps working) but plays no notes; this plays soft pads an
  // octave lower at about half the speed, a deeper drone, and now and then a low chord swelling up.
  const MOODS = { sea: [98, [0, 2, 3, 7, 8, 12]], caves: [73.4, [0, 3, 5, 7, 10, 12]], village: [87.3, [0, 2, 3, 7, 9, 12]], crystal: [130.8, [0, 3, 7, 10, 12, 14]], tubes: [61.7, [0, 1, 5, 7, 8, 12]], core: [55, [0, 3, 6, 7, 10, 12]], desert: [110, [0, 1, 4, 5, 7, 8]], forest: [98, [0, 2, 3, 7, 9, 12]], peaks: [82.4, [0, 2, 5, 7, 9, 12]], jungle: [87.3, [0, 3, 5, 7, 10, 12]], ghost: [58.3, [0, 1, 5, 6, 10, 12]], duat: [46.2, [0, 1, 4, 5, 7, 8]], boss: [49, [0, 1, 3, 6, 7, 10]] };
  let nn = 0, swellT = 0;
  function pad(f, t, d, v) { const C = AU.ctx, g = C.createGain(), lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700 + Math.random() * 500; lp.Q.value = 0.5;
    [[1, 'sine', 1], [2, 'triangle', 0.3], [0.5, 'sine', 0.5]].forEach(([m, ty, vv]) => { const o = C.createOscillator(); o.type = ty; o.frequency.value = f * m; o.detune.value = (Math.random() - 0.5) * 10; const og = C.createGain(); og.gain.value = vv; o.connect(og); og.connect(lp); o.start(t); o.stop(t + d + 0.1); });
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + d * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + d); lp.connect(g); g.connect(AU.music); if (AU.delay) g.connect(AU.delay); }
  if (AU.tick) { const bT = AU.tick; AU.tick = function (zone) { const keepN = AU.nextNote; AU.nextNote = 1e12; let r; try { r = bT.apply(this, arguments); } finally { AU.nextNote = keepN; }
      try { if (!AU.ctx || AU.muted || !AU.music || zone === 'v4arena' || AU.zone === 'v4arena') return r; const m = MOODS[zone] || MOODS.caves, t = AU.ctx.currentTime, boss = zone === 'boss'; if (nn < t) nn = t + 0.3;
        while (nn < t + 0.3) { if (Math.random() < (boss ? 0.7 : 0.55)) { const st = m[1][Math.floor(Math.random() * m[1].length)] + (Math.random() < 0.2 ? 12 : 0); pad(m[0] * Math.pow(2, st / 12), nn, boss ? 3 : 5 + Math.random() * 3, boss ? 0.07 : 0.06); } nn += (boss ? 0.45 : 1.3) * (Math.random() < 0.35 ? 2 : 1); }   /* slow and sparse */
        if (t > swellT) { swellT = t + 10 + Math.random() * 8; [0, 7, 12].forEach((st, i) => pad(m[0] / 2 * Math.pow(2, (m[1][i % m[1].length] + st * 0) / 12) * (i === 2 ? 2 : 1), t + 0.1, 8, 0.05)); } } catch (e) { /* only music */ }   /* a low chord swelling now and then */
      return r; }; }
  if (AU.drone) { const bD = AU.drone; AU.drone = function (f) { return bD.call(this, f / 2); }; }   /* the drone an octave deeper */
  const LOUD = { roar: 1, slam: 1, die: 1, hit: 1, hurt: 1 };   /* the enemy and boss sounds */
  const bSfx = AU.sfx; AU.sfx = function (n) { if (!LOUD[n] || !AU.v4loud) return bSfx.apply(this, arguments); const keep = AU.sfxGain; AU.sfxGain = AU.v4loud; try { return bSfx.apply(this, arguments); } finally { AU.sfxGain = keep; } };
  RW.v4sound = { wave, wire };
})(window.RW = window.RW || {});

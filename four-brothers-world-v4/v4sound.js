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
  const LOUD = { roar: 1, slam: 1, die: 1, hit: 1, hurt: 1 };   /* the enemy and boss sounds */
  const bSfx = AU.sfx; AU.sfx = function (n) { if (!LOUD[n] || !AU.v4loud) return bSfx.apply(this, arguments); const keep = AU.sfxGain; AU.sfxGain = AU.v4loud; try { return bSfx.apply(this, arguments); } finally { AU.sfxGain = keep; } };
  RW.v4sound = { wave, wire };
})(window.RW = window.RW || {});

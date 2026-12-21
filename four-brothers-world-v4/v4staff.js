// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere (this site, Caleb 2026-12-18): the legendary staff, for mages. Ancient rune magic, violet like the sword.
//  * As tall as the hero, dark and rune-carved, with an orb floating above its cradle and tiny runes circling the orb.
//  * Left click (hold to keep casting): three orbs of rune light bloom around the orb with a chime, then fly with a deep
//    whoosh toward where you aim and curve onto enemies near their path, trailing violet light; each bursts into rune
//    glyphs on a hit. Uses mana.
//  * Right click: a rune circle 10 blocks across draws itself on the floor where you click (with a low choir hum), then a
//    big, dark pillar of void light falls onto it with a thunder boom: a huge hit to everything in the circle, which is
//    thrown up. 6 seconds before the next. Uses a lot of mana.
//  * For now it comes from the F9 test menu. (Later: the heirloom combined with a Leviathan drop at the Hollow Dark forge.)
(function (RW) {
  'use strict';
  const P = RW.player, E = RW.ent, WD = RW.world, A = RW.art, R = RW.register;
  if (!P || !E || !WD || !A || !R || !R.item) return;
  const ID = 'v4_runestaff', TS = RW.TILE || 16, VIO = '170,110,255', PALE = '#efe4ff', MID = '#b48aff', DEEP = '#6a30d0';
  const ORB_DMG = 120, CAST_MANA = 4, PILLAR_DMG = 2600 /* used only if no charge; charged: 800 to 4000 */, PILLAR_MANA = 40, PILLAR_CD = 6, R10 = 5 * TS;
  R.item({ id: ID, name: 'Staff of the Drowned King', kind: 'weapon', stack: 1, power: 1, dmg: ORB_DMG, spd: 0.25, knock: 3, reach: 20, tier: 'legend', v4own: true, v3glowc: '#9a6aff', icon: { s: 'sword', a: '#7a5ad8', b: '#16121e' },
    desc: 'Legendary mage staff. Left click (hold): orbs of rune light that fly where you aim and curve onto enemies. Right click: a rune circle on the floor, then a pillar of void light (6 s). Uses mana.' });
  // ---------------- the pictures ----------------
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.ctx = c.getContext('2d'); return c; };
  const ICON = (() => { const c = mk(16, 16), g = c.ctx, p = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
    for (let k = 0; k < 12; k++) p(2 + k, 15 - k - 2, k % 4 === 1 ? '#7a5ad8' : '#2a2038'); for (let k = 0; k < 11; k++) p(3 + k, 15 - k - 2, '#16121e');
    p(12, 3, '#3a3050'); p(14, 5, '#3a3050'); g.fillStyle = '#6a30d0'; g.fillRect(12, 0, 3, 3); g.fillStyle = '#b48aff'; g.fillRect(13, 0, 2, 2); p(13, 0, '#ffffff'); c.__noHD = true; return c; })();
  const baseIcon = A.icon; A.icon = function (id) { if (id === ID) return ICON; return baseIcon.apply(this, arguments); }; if (A.icons) A.icons[ID] = ICON;
  const holding = () => { const h = P.held && P.held(); return !!(h && h.id === ID); };
  const pc = () => ({ x: P.x + P.w / 2, y: P.y + P.h / 2 });
  // where the orb floats: above the staff in your front hand
  const orbAt = (t) => { const c = pc(), f = P.face || 1, h = P.h * (P.scale ? P.scale() : 1); return { x: c.x + f * 9, y: P.y + P.h - h - 7 + Math.sin(t * 2.2) * 1.5 }; };
  const foes = () => (E.enemies || []).filter((e) => !e.dead && !e.friendly && !e.dummy).concat(E.boss && !E.boss.dead ? [E.boss] : []);
  const boxOf = (e) => (e.hitbox ? e.hitbox() : e), ctr = (e) => { const b = boxOf(e); return { x: b.x + b.w / 2, y: b.y + b.h / 2, r: Math.max(b.w, b.h) / 2 }; };
  function hurt(e, d, kn, up) { if (!e || e.dead) return; const c = Math.random() < 0.08, n = Math.round(d * (P.dmgMul ? P.dmgMul() : 1) * (P.magicMul ? P.magicMul() : 1) * (c ? 1.8 : 1) * (0.9 + Math.random() * 0.2));
    E.damage(e, n, Math.sign(ctr(e).x - pc().x) || 1, kn || 3, c, '#b48aff'); if (up && !(e.isBoss || e === E.boss || e.w * e.h > 900)) e.vy = -up; }
  // ---------------- sounds ----------------
  const AU = RW.audio;
  function snd(n, v) { try { if (!AU || !AU.ctx || AU.muted) return;   /* (this site) v was missing, so the sounds that use it never played */ const C = AU.ctx, t = C.currentTime, out = AU.sfxGain || AU.master;
      const env = (node, v, d, att) => { const g = C.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (att || 0.01)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); node.connect(g); g.connect(out); return g; };
      if (n === 'chime') [1318, 1976, 2637].forEach((f, i) => { const o = C.createOscillator(); o.type = 'sine'; o.frequency.value = f * (1 + (Math.random() - 0.5) * 0.02); env(o, [0.022, 0.012, 0.006][i], 0.5); o.start(t); o.stop(t + 0.55); });
      if (n === 'whoosh') { const s = C.createBufferSource(); s.buffer = AU.noiseBuf; const f = C.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.3; f.frequency.setValueAtTime(160, t); f.frequency.exponentialRampToValueAtTime(420, t + 0.35); s.connect(f); env(f, 0.07, 0.4, 0.06); s.start(t); s.stop(t + 0.42); }
      if (n === 'pop') { const o = C.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(880, t); o.frequency.exponentialRampToValueAtTime(440, t + 0.12); env(o, 0.025, 0.18); o.start(t); o.stop(t + 0.2); }
      if (n === 'choir') [110, 165, 220, 277].forEach((f, i) => { const o = C.createOscillator(); o.type = i % 2 ? 'triangle' : 'sine'; o.frequency.value = f; const v = C.createOscillator(), vg = C.createGain(); v.frequency.value = 5 + i; vg.gain.value = f * 0.006; v.connect(vg); vg.connect(o.frequency); env(o, 0.02, 1.1, 0.5); o.start(t); v.start(t); o.stop(t + 1.15); v.stop(t + 1.15); });
      if (n === 'boom') { const s = C.createBufferSource(); s.buffer = AU.noiseBuf; const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(60, t + 1.4); s.connect(f); env(f, 0.4, 1.6, 0.005); s.start(t); s.stop(t + 1.7);
        const o = C.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(28, t + 1.0); env(o, 0.22, 1.1, 0.005); o.start(t); o.stop(t + 1.15); }
      // (Caleb 2026-12-20: much much more insane) the air sucked up before it falls, a layered impact, thunder rolls, a rumble under the pillar
      if (n === 'suck') { const s2 = C.createBufferSource(); s2.buffer = AU.noiseBuf; const f = C.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.9; f.frequency.setValueAtTime(150, t); f.frequency.exponentialRampToValueAtTime(2400, t + 0.22); s2.connect(f); const gg = C.createGain(); gg.gain.setValueAtTime(0.0001, t); gg.gain.exponentialRampToValueAtTime(0.16, t + 0.2); gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.24); f.connect(gg); gg.connect(out); s2.start(t); s2.stop(t + 0.26);
        const o = C.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(520, t + 0.21); const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400; o.connect(lp); const g2 = C.createGain(); g2.gain.setValueAtTime(0.0001, t); g2.gain.exponentialRampToValueAtTime(0.05, t + 0.2); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.23); lp.connect(g2); g2.connect(out); o.start(t); o.stop(t + 0.25); }
      if (n === 'quake') { const k = v || 0; const o = C.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(55, t); o.frequency.exponentialRampToValueAtTime(18, t + 2.2); env(o, 0.4 + k * 0.15, 2.4, 0.003); o.start(t); o.stop(t + 2.5);
        const s2 = C.createBufferSource(); s2.buffer = AU.noiseBuf; s2.loop = true; const f = C.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1800; s2.connect(f); env(f, 0.3, 0.35, 0.001); s2.start(t); s2.stop(t + 0.4);
        [55, 82, 110, 165, 220].forEach((fq, i) => { const q = C.createOscillator(); q.type = i % 2 ? 'sawtooth' : 'triangle'; q.frequency.setValueAtTime(fq * 2, t); q.frequency.exponentialRampToValueAtTime(fq, t + 0.5); const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(3000, t); lp.frequency.exponentialRampToValueAtTime(200, t + 1.8); q.connect(lp); env(lp, 0.03 + k * 0.01, 2.0, 0.01); q.start(t); q.stop(t + 2.1); }); }
      if (n === 'thunder') { const s2 = C.createBufferSource(); s2.buffer = AU.noiseBuf; s2.loop = true; const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(1600, t); f.frequency.exponentialRampToValueAtTime(90, t + 1.8); s2.connect(f); const gg = C.createGain(); gg.gain.setValueAtTime(0.0001, t); [0, 0.12, 0.3, 0.55, 0.9].forEach((d, i) => { gg.gain.exponentialRampToValueAtTime(0.22 / (i + 1), t + d + 0.02); gg.gain.exponentialRampToValueAtTime(0.03 / (i + 1), t + d + 0.11); }); gg.gain.exponentialRampToValueAtTime(0.0001, t + 2); f.connect(gg); gg.connect(out); s2.start(t); s2.stop(t + 2.05); }
      if (n === 'scream') { [220, 277, 330, 415, 554].forEach((fq, i) => { const o = C.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(fq, t); o.frequency.exponentialRampToValueAtTime(fq * (i === 4 ? 3.2 : 2), t + 0.5); const vb = C.createOscillator(), vg = C.createGain(); vb.frequency.value = 6 + i * 0.7; vg.gain.value = fq * 0.03; vb.connect(vg); vg.connect(o.frequency);
          const bp = C.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1100 + i * 300; bp.Q.value = 1.5; o.connect(bp); env(bp, i === 4 ? 0.05 : 0.03, 1.6, 0.04); o.start(t); vb.start(t); o.stop(t + 1.7); vb.stop(t + 1.7); }); }
      if (n === 'shatter') for (let i = 0; i < 14; i++) { const d = Math.random() * 0.35, s2 = C.createBufferSource(); s2.buffer = AU.noiseBuf; const f = C.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2500 + Math.random() * 6000; f.Q.value = 9; s2.connect(f); const gg = C.createGain(); gg.gain.setValueAtTime(0.0001, t + d); gg.gain.exponentialRampToValueAtTime(0.08, t + d + 0.003); gg.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.09 + Math.random() * 0.15); f.connect(gg); gg.connect(out); s2.start(t + d); s2.stop(t + d + 0.3); }
      if (n === 'roar') { const o = C.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(48, t); o.frequency.linearRampToValueAtTime(62, t + 0.3); o.frequency.exponentialRampToValueAtTime(32, t + 1.6); const s2 = C.createBufferSource(); s2.buffer = AU.noiseBuf; s2.loop = true; const mix = C.createGain(); mix.gain.value = 1; o.connect(mix); const ng = C.createGain(); ng.gain.value = 0.5; s2.connect(ng); ng.connect(mix);
        [300, 700].forEach((fq, i) => { const bp = C.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(fq, t); bp.frequency.exponentialRampToValueAtTime(fq * 0.6, t + 1.6); bp.Q.value = 4; mix.connect(bp); env(bp, i ? 0.12 : 0.22, 1.7, 0.08); }); o.start(t); s2.start(t); o.stop(t + 1.8); s2.stop(t + 1.8); }
      if (n === 'bell') { [1, 2.76, 5.4, 8.93].forEach((m, i) => { const o = C.createOscillator(); o.type = 'sine'; o.frequency.value = (v || 110) * m; env(o, [0.12, 0.05, 0.03, 0.015][i], 3.5 - i * 0.6, 0.002); o.start(t); o.stop(t + 3.6); }); }
      if (n === 'crackle') for (let i = 0; i < 5; i++) { const d = Math.random() * 0.12, s2 = C.createBufferSource(); s2.buffer = AU.noiseBuf; const f = C.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 2500 + Math.random() * 3000; s2.connect(f); const gg = C.createGain(); gg.gain.setValueAtTime(0.0001, t + d); gg.gain.exponentialRampToValueAtTime(0.03 + (v || 0) * 0.04, t + d + 0.002); gg.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.03); f.connect(gg); gg.connect(out); s2.start(t + d); s2.stop(t + d + 0.05); }
      if (n === 'stage') { const st = v || 1; [0, 0.08, 0.16].forEach((d, i) => { const o = C.createOscillator(); o.type = 'triangle'; o.frequency.value = [392, 494, 587, 784][Math.min(3, st - 1 + i)] * (i === 2 ? 1 : 1); const g2 = C.createGain(); g2.gain.setValueAtTime(0.0001, t + d); g2.gain.exponentialRampToValueAtTime(0.04, t + d + 0.01); g2.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.9); o.connect(g2); g2.connect(out); o.start(t + d); o.stop(t + d + 1); }); }
      if (n === 'ready') { [196, 247, 294, 392, 494].forEach((fq, i) => { const o = C.createOscillator(); o.type = i % 2 ? 'sawtooth' : 'triangle'; o.frequency.setValueAtTime(fq * 0.5, t); o.frequency.exponentialRampToValueAtTime(fq, t + 0.25); const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400; o.connect(lp); env(lp, 0.035, 1.6, 0.05); o.start(t); o.stop(t + 1.7); }); }
      if (n === 'rattle') for (let i = 0; i < 22; i++) { const d = 0.1 + Math.random() * 1.4, o = C.createOscillator(); o.type = 'square'; o.frequency.value = 90 + Math.random() * 220; const g2 = C.createGain(); g2.gain.setValueAtTime(0.0001, t + d); g2.gain.exponentialRampToValueAtTime(0.025, t + d + 0.003); g2.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.05); o.connect(g2); g2.connect(out); o.start(t + d); o.stop(t + d + 0.07); }
      if (n === 'rumble') { const s2 = C.createBufferSource(); s2.buffer = AU.noiseBuf; s2.loop = true; const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 140; s2.connect(f); env(f, 0.26, 1.3 + (v || 0) * 2.2, 0.05); s2.start(t); s2.stop(t + 1.4 + (v || 0) * 2.2); }
      if (n === 'zap') { const s2 = C.createBufferSource(); s2.buffer = AU.noiseBuf; const f = C.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 3200 + Math.random() * 1500; f.Q.value = 2; s2.connect(f); env(f, 0.09, 0.12, 0.001); s2.start(t); s2.stop(t + 0.14); }
      // (Caleb 2026-12-20: more sounds for the right click)
      if (n === 'full') {   /* a swell rising into a bright choir chord, crystal bells cascading, a deep thump under it */
        { const s2 = C.createBufferSource(); s2.buffer = AU.noiseBuf; s2.loop = true; const f = C.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 3; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(5000, t + 0.35); s2.connect(f); const g = C.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.33); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42); f.connect(g); g.connect(out); s2.start(t); s2.stop(t + 0.45); }
        const t2 = t + 0.34;
        { const o = C.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(90, t2); o.frequency.exponentialRampToValueAtTime(40, t2 + 0.5); const g = C.createGain(); g.gain.setValueAtTime(0.0001, t2); g.gain.linearRampToValueAtTime(0.5, t2 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.6); o.connect(g); g.connect(out); o.start(t2); o.stop(t2 + 0.65); }
        [261.6, 329.6, 392, 493.9, 587.3, 784].forEach((fq, i) => { [-7, 7].forEach((dt2) => { const o = C.createOscillator(); o.type = i < 3 ? 'sawtooth' : 'triangle'; o.frequency.value = fq; o.detune.value = dt2; const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(5000, t2); f.frequency.exponentialRampToValueAtTime(900, t2 + 2.2); const g = C.createGain(); g.gain.setValueAtTime(0.0001, t2); g.gain.linearRampToValueAtTime(0.028, t2 + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t2 + 2.4); o.connect(f); f.connect(g); g.connect(out); o.start(t2); o.stop(t2 + 2.5); }); });
        [2093, 2637, 3136, 3951, 4186, 5274, 6272].forEach((fq, i) => { const tt = t2 + 0.05 + i * 0.07, o = C.createOscillator(); o.type = 'sine'; o.frequency.value = fq; const g = C.createGain(); g.gain.setValueAtTime(0.0001, tt); g.gain.linearRampToValueAtTime(0.06, tt + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.9); o.connect(g); g.connect(out); o.start(tt); o.stop(tt + 0.95); }); }
      if (n === 'whisper') { const k = v || 0.5, d = 0.9 + Math.random() * 0.6, s2 = C.createBufferSource(); s2.buffer = AU.noiseBuf; s2.loop = true; [620, 1180, 2400].forEach((fq, i) => { const f = C.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 9; const j = 0.7 + Math.random() * 0.6; f.frequency.setValueAtTime(fq * j, t); f.frequency.linearRampToValueAtTime(fq * j * (0.8 + Math.random() * 0.5), t + d); s2.connect(f); env(f, (0.05 + k * 0.06) / (i + 1), d, d * 0.4); }); s2.start(t); s2.stop(t + d + 0.1); }
      if (n === 'heart') { const k = v || 0.5; [0, 0.16].forEach((dl, i) => { const o = C.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(70 - i * 12, t + dl); o.frequency.exponentialRampToValueAtTime(34, t + dl + 0.22); const g = C.createGain(); g.gain.setValueAtTime(0.0001, t + dl); g.gain.linearRampToValueAtTime((0.22 + k * 0.25) * (i ? 0.7 : 1), t + dl + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dl + 0.28); o.connect(g); g.connect(out); o.start(t + dl); o.stop(t + dl + 0.3); }); }
      if (n === 'howl') { const k = v || 0.5, d = 1.6, s2 = C.createBufferSource(); s2.buffer = AU.noiseBuf; s2.loop = true; const f = C.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 14; f.frequency.setValueAtTime(300 + k * 300, t); f.frequency.linearRampToValueAtTime(700 + k * 900, t + d * 0.6); f.frequency.linearRampToValueAtTime(400 + k * 400, t + d); s2.connect(f); env(f, 0.06 + k * 0.1, d, d * 0.5); s2.start(t); s2.stop(t + d + 0.1); }
      if (n === 'descend') { const o = C.createOscillator(), o2 = C.createOscillator(); o.type = 'sine'; o2.type = 'triangle'; o.frequency.setValueAtTime(2400, t); o.frequency.exponentialRampToValueAtTime(140, t + 1.15); o2.frequency.setValueAtTime(1800, t); o2.frequency.exponentialRampToValueAtTime(90, t + 1.15); const g = C.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.09, t + 0.3); g.gain.linearRampToValueAtTime(0.16, t + 1.1); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2); o.connect(g); o2.connect(g); g.connect(out); o.start(t); o2.start(t); o.stop(t + 1.25); o2.stop(t + 1.25); }
      if (n === 'sub') { const k = v || 0.5, o = C.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(62, t); o.frequency.exponentialRampToValueAtTime(24, t + 1.4); env(o, 0.45 + k * 0.35, 1.6, 0.005); o.start(t); o.stop(t + 1.7); }
      if (n === 'stab') { [98, 147, 196, 233, 294, 392].forEach((fq, i) => { const o = C.createOscillator(); o.type = i % 2 ? 'sawtooth' : 'triangle'; o.frequency.value = fq; o.detune.value = (i - 3) * 7; const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(3000, t); f.frequency.exponentialRampToValueAtTime(400, t + 1.6); o.connect(f); env(f, 0.05, 1.8, 0.01); o.start(t); o.stop(t + 1.9); }); }
      if (n === 'sizzle') { const d = v || 1.2; for (let i = 0; i < Math.round(d * 14); i++) { const dl = i / 14 + Math.random() * 0.05, s2 = C.createBufferSource(); s2.buffer = AU.noiseBuf; const f = C.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 2500 + Math.random() * 4000; s2.connect(f); const g = C.createGain(); g.gain.setValueAtTime(0.0001, t + dl); g.gain.linearRampToValueAtTime(0.03 + Math.random() * 0.05, t + dl + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dl + 0.06); f.connect(g); g.connect(out); s2.start(t + dl, Math.random()); s2.stop(t + dl + 0.08); } }
      // (Caleb 00:52) the pillar: much deeper, a thrum, and more sounds while it stands
      if (n === 'thrum') { const d = v || 1.5, mixg = C.createGain(); mixg.gain.setValueAtTime(0.0001, t); mixg.gain.linearRampToValueAtTime(0.55, t + 0.04); mixg.gain.setValueAtTime(0.55, t + d * 0.7); mixg.gain.exponentialRampToValueAtTime(0.0001, t + d);
        const am = C.createGain(); am.gain.value = 0.55; const lfo = C.createOscillator(), lg = C.createGain(); lfo.type = 'sine'; lfo.frequency.setValueAtTime(9, t); lfo.frequency.linearRampToValueAtTime(5, t + d); lg.gain.value = 0.45; lfo.connect(lg); lg.connect(am.gain);   /* the throb */
        const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 170; lp.Q.value = 6; am.connect(lp); lp.connect(mixg); mixg.connect(out);
        [[29, 'sine', 1], [36.5, 'sawtooth', 0.55], [43.5, 'triangle', 0.5], [58, 'sawtooth', 0.25]].forEach(([fq, ty, vv]) => { const o = C.createOscillator(), og = C.createGain(); o.type = ty; o.frequency.setValueAtTime(fq * 1.25, t); o.frequency.exponentialRampToValueAtTime(fq, t + 0.25); o.frequency.setValueAtTime(fq, t + d * 0.75); o.frequency.exponentialRampToValueAtTime(fq * 0.7, t + d); og.gain.value = vv; o.connect(og); og.connect(am); o.start(t); o.stop(t + d + 0.05); });
        lfo.start(t); lfo.stop(t + d + 0.05); }
      if (n === 'swirl') { const s2 = C.createBufferSource(); s2.buffer = AU.noiseBuf; s2.loop = true; const f = C.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 5; f.frequency.setValueAtTime(180, t); f.frequency.exponentialRampToValueAtTime(900, t + 0.5); s2.connect(f); env(f, 0.06, 0.6, 0.2); s2.start(t); s2.stop(t + 0.62); }   /* air spiralling up the pillar */
      if (n === 'groan') { const o = C.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(34 + Math.random() * 8, t); o.frequency.linearRampToValueAtTime(26, t + 1.1); const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 120; o.connect(lp); env(lp, 0.22, 1.2, 0.3); o.start(t); o.stop(t + 1.25); }   /* the rock groaning under it */
      if (n === 'pulse') { const o = C.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(48, t); o.frequency.exponentialRampToValueAtTime(26, t + 0.25); env(o, 0.35 * (v || 1), 0.3, 0.005); o.start(t); o.stop(t + 0.32); }   /* a deep beat */
      if (n === 'voidhum') [73, 110, 146].forEach((fq, i) => { const o = C.createOscillator(); o.type = 'triangle'; o.frequency.value = fq * (1 + (Math.random() - 0.5) * 0.01); const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500; o.connect(lp); env(lp, 0.03, 1, 0.3); o.start(t); o.stop(t + 1.05); });   /* a low choir inside it */
    } catch (e) { /* only a sound */ } }
  // ---------------- left click: orbs of rune light ----------------
  const ORBS = [], PARTS = [], ORBRUNES = [], GLY = [[[1,0],[1,1],[1,2],[1,3],[0,1],[2,2]],[[0,0],[1,1],[2,2],[2,0],[0,2],[1,3]],[[0,0],[0,1],[0,2],[0,3],[1,1],[2,0]],[[1,0],[0,1],[2,1],[1,2],[1,3]],[[0,0],[2,0],[1,1],[1,2],[0,3],[2,3]],[[0,0],[1,0],[2,0],[1,1],[1,2],[1,3]]];
  let castT = 0, castN = 0, pillarCd = 0; const CIRCLES = [], SCARS = [];
  const MAXC = 9;   /* (Caleb 2026-12-20) a charge three times longer: 9 s to full */
  const kOf = (c) => (c.kk != null ? c.kk : (c.ch || 0) / MAXC), endOf = (c) => 1.9 + kOf(c) * 2.2, halfW = (c) => (4 + 6 * kOf(c)) * TS / 2;   /* (Caleb 2026-12-20) 4 to 10 blocks wide and standing longer with charge */
  function cast(now) {
    if (P.mana < CAST_MANA) { if (!cast.warned) { cast.warned = 1; RW.ui && RW.ui.toast('Not enough mana.'); } return; } cast.warned = 0; P.mana -= CAST_MANA;
    const o = orbAt(now), m = RW.mouseWorld ? RW.mouseWorld() : { x: o.x + P.face * 200, y: o.y }, a0 = Math.atan2(m.y - o.y, m.x - o.x); castN++;
    for (let i = 0; i < 5; i++) ORBS.push({ t: 0, ph: (castN * 0.7 + i / 5) * Math.PI * 2, tx: m.x, ty: m.y, a: a0 + (i - 2) * 0.26,   /* (Caleb 2026-12-20) 5 a cast */ x: o.x, y: o.y, vx: 0, vy: 0, tr: [], g: (castN * 3 + i) % GLY.length, tgt: null, life: 1.8 });
    snd('chime'); setTimeout(() => snd('whoosh'), 140);
  }
  // (Caleb 2026-12-20) an orb that hits bursts (2 blocks round), then a beam of void light jumps on to 2 more enemies
  const BEAMS = [], CHAINS = [];
  function orbBoom(x, y, first) { snd('pop'); RW.fx.ring && RW.fx.ring(x, y, PALE, 32, 0.3, 2); RW.fx.light && RW.fx.light(x, y, 0.9, 0.6, 1.4);
    for (let k = 0; k < 18; k++) { const a = Math.random() * 6.283, v = 60 + Math.random() * 160; PARTS.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, l: 0.55, g: k % 3 === 0 ? k % GLY.length : -1 }); }
    foes().forEach((e) => { if (e === first) return; const c = ctr(e); if (Math.hypot(c.x - x, c.y - y) < 2 * TS + (c.r || 0)) hurt(e, Math.round(ORB_DMG * 0.6), 2); });
    CHAINS.push({ from: first, x, y, left: 2, t: 0.08, hit: new Set([first]) }); }
  function chainStep(dt) {
    for (let i = CHAINS.length - 1; i >= 0; i--) { const ch = CHAINS[i]; ch.t -= dt; if (ch.t > 0) continue;
      const src = ch.from && !ch.from.dead ? ctr(ch.from) : { x: ch.x, y: ch.y }; let best = null, bd = 10 * TS; foes().forEach((e) => { if (ch.hit.has(e)) return; const c = ctr(e), d = Math.hypot(c.x - src.x, c.y - src.y); if (d < bd) { bd = d; best = e; } });
      if (!best) { CHAINS.splice(i, 1); continue; } const c = ctr(best); BEAMS.push({ x0: src.x, y0: src.y, x1: c.x, y1: c.y, t: 0, d: 0.45, seed: Math.random() * 99 }); hurt(best, Math.round(ORB_DMG * 1.1), 3); snd('zap'); snd('pop'); RW.fx.ring && RW.fx.ring(c.x, c.y, PALE, 26, 0.3, 2); RW.fx.burst && RW.fx.burst(c.x, c.y, ['#ffffff', PALE, MID, DEEP], 22, 220, { add: true, kind: 'spark', life: 0.45, drag: 0.9 }); RW.fx.shake && RW.fx.shake(1.5, 0.08); ch.hit.add(best); ch.from = best; ch.left--; ch.t = 0.1;
      RW.fx.light && RW.fx.light(c.x, c.y, 0.6, 0.35, 1.1); if (ch.left <= 0) CHAINS.splice(i, 1); }
    for (let i = BEAMS.length - 1; i >= 0; i--) { BEAMS[i].t += dt; if (BEAMS[i].t >= BEAMS[i].d) BEAMS.splice(i, 1); } }
  function updOrbs(dt, now) { chainStep(dt);
    for (let i = ORBS.length - 1; i >= 0; i--) { const q = ORBS[i]; q.t += dt; q.life -= dt;
      if (q.t < 0.14) { const o = orbAt(now), k = q.t / 0.14, a = q.ph + q.t * 9; q.x = o.x + Math.cos(a) * 12 * k; q.y = o.y + Math.sin(a) * 12 * k; if (q.t + dt >= 0.14) { q.vx = Math.cos(q.a) * 520; q.vy = Math.sin(q.a) * 520; } continue; }
      // fly toward the aim, then curve onto an enemy near the path
      if (!q.tgt || q.tgt.dead) { let best = null, bd = 170; foes().forEach((e) => { const c = ctr(e), d = Math.hypot(c.x - q.x, c.y - q.y); if (d < bd) { bd = d; best = e; } }); q.tgt = best; }
      const want = q.tgt ? (() => { const c = ctr(q.tgt); return Math.atan2(c.y - q.y, c.x - q.x); })() : Math.atan2(q.ty - q.y, q.tx - q.x), cur = Math.atan2(q.vy, q.vx), sp = Math.hypot(q.vx, q.vy);
      let d = want - cur; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; const turn = Math.max(-1, Math.min(1, d)) * Math.min(1, dt * (q.tgt ? 9 : 4)), na = cur + turn, ns = Math.min(760, sp + dt * 300);
      q.vx = Math.cos(na) * ns; q.vy = Math.sin(na) * ns; q.tr.push([q.x, q.y]); if (q.tr.length > 10) q.tr.shift(); q.x += q.vx * dt; q.y += q.vy * dt;
      let hit = null; for (const e of foes()) { const b = boxOf(e); if (q.x > b.x - 4 && q.x < b.x + b.w + 4 && q.y > b.y - 4 && q.y < b.y + b.h + 4) { hit = e; break; } }
      const wall = WD.solid && WD.solid(Math.floor(q.x / TS), Math.floor(q.y / TS));
      if (hit || wall || q.life <= 0) { if (hit) { hurt(hit, ORB_DMG, 3); snd('pop'); orbBoom(q.x, q.y, hit); } for (let k = 0; k < 12; k++) PARTS.push({ x: q.x, y: q.y, vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.7) * 160, l: 0.5, g: k % 3 === 0 ? (q.g + k) % GLY.length : -1 }); RW.fx.light && RW.fx.light(q.x, q.y, 0.5, 0.35, 0.9); ORBS.splice(i, 1); continue; }
      if (RW.fx.light && Math.random() < 0.4) RW.fx.light(q.x, q.y, 0.25, 0.16, 0.5); }
    for (let i = PARTS.length - 1; i >= 0; i--) { const q = PARTS[i]; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 300 * dt; q.l -= dt; if (q.l <= 0) PARTS.splice(i, 1); }
  }
  // ---------------- right click: the rune circle and the pillar of void light ----------------
  // (Caleb 2026-12-20) the charge: a hum that rises the longer you hold
  let hum = null;
  function humOn() { try { const AU = RW.audio; if (!AU || !AU.ctx || AU.muted || hum) return; const C = AU.ctx, out = AU.sfxGain || AU.master, o = C.createOscillator(), o2 = C.createOscillator(), g = C.createGain(), f = C.createBiquadFilter();
    o.type = 'sawtooth'; o2.type = 'sine'; o.frequency.value = 70; o2.frequency.value = 140; f.type = 'lowpass'; f.frequency.value = 500; g.gain.value = 0.0001; g.gain.setTargetAtTime(0.09, C.currentTime, 0.2);
    o.connect(f); o2.connect(f); f.connect(g); g.connect(out); o.start(); o2.start();
    /* (Caleb) a deep roar that builds while charging */ const ro = C.createOscillator(), rn = C.createBufferSource(), rm = C.createGain(), rb = C.createBiquadFilter(), rg = C.createGain(); ro.type = 'sawtooth'; ro.frequency.value = 42; rn.buffer = AU.noiseBuf; rn.loop = true; const rng = C.createGain(); rng.gain.value = 0.6; ro.connect(rm); rn.connect(rng); rng.connect(rm); rb.type = 'bandpass'; rb.frequency.value = 260; rb.Q.value = 3; rm.connect(rb); rb.connect(rg); rg.gain.value = 0.0001; rg.connect(out); ro.start(); rn.start();
    hum = { o, o2, g, f, C, ro, rn, rb, rg }; } catch (e) { hum = null; } }
  function humSet(k) { if (!hum) return; const t = hum.C.currentTime; hum.o.frequency.setTargetAtTime(70 + k * 160, t, 0.05); hum.o2.frequency.setTargetAtTime(140 + k * 320, t, 0.05); hum.f.frequency.setTargetAtTime(500 + k * 1500, t, 0.05); hum.g.gain.setTargetAtTime(0.09 + k * 0.1, t, 0.05); if (hum.rg) { hum.rg.gain.setTargetAtTime(0.0001 + k * k * 0.35, t, 0.08); hum.ro.frequency.setTargetAtTime(38 + k * 22 + Math.sin(t * 9) * 3, t, 0.05); hum.rb.frequency.setTargetAtTime(220 + k * 260, t, 0.1); } }
  function humOff() { if (!hum) return; const h = hum; hum = null; try { h.g.gain.setTargetAtTime(0.0001, h.C.currentTime, 0.05); if (h.rg) h.rg.gain.setTargetAtTime(0.0001, h.C.currentTime, 0.03); setTimeout(() => { try { h.o.stop(); h.o2.stop(); if (h.ro) { h.ro.stop(); h.rn.stop(); } } catch (e) { /* */ } }, 300); } catch (e) { /* */ } }
  function chargeSounds(c, k0, k) {   /* (Caleb) more sounds while it charges: a chime at each third, crackles that build, a chord when full */
    [1 / 3, 2 / 3].forEach((th, i) => { if (k0 < th && k >= th) { snd('stage', i + 1); RW.fx.shake && RW.fx.shake(1, 0.15); } });
    if (k0 < 1 && k >= 1) { snd('full'); snd('bell', 82); RW.fx.flash && RW.fx.flash('#b48aff', 0.2); }   /* (Caleb 00:00) a better sound when it's full */
    c.crk = (c.crk || 0) - 1 / 60; if (k > 0.2 && c.crk <= 0) { c.crk = 0.5 - 0.4 * k + Math.random() * 0.3; snd('crackle', k); }
    c.hb = (c.hb || 0) - 1 / 60; if (c.hb <= 0) { c.hb = 1.1 - 0.7 * k; snd('heart', k); }   /* a heartbeat that speeds up */
    c.wh = (c.wh || 0.8) - 1 / 60; if (k > 0.15 && c.wh <= 0) { c.wh = 1.4 - 0.8 * k + Math.random() * 0.5; snd('whisper', k); }   /* whispers */
    c.hw = (c.hw || 1.5) - 1 / 60; if (k > 0.3 && c.hw <= 0) { c.hw = 2.2 - k; snd('howl', k); } }   /* a rising wind */
  function chargeStep(dt, down) { const c = CIRCLES.find((q) => q.charging); if (!c) return;
    if (down && holding() && !P.dead) { const k0 = c.ch / MAXC; c.ch = Math.min(MAXC, c.ch + dt); const k = c.ch / MAXC; chargeSounds(c, k0, k); RW.v4cue && RW.v4cue.charge(k);
      if (c.py0 == null) c.py0 = P.y; const ty = c.py0 - (6 + 12 * k); if (Math.abs(P.x - (c.px0 == null ? (c.px0 = P.x) : c.px0)) < 40) { P.y += (ty - P.y) * Math.min(1, dt * 5); P.vy = 0; }   /* (Caleb) the hero floats up a little */
      if (!c.rocks) c.rocks = []; if (c.rocks.length < 6 + k * 18 && Math.random() < dt * (4 + k * 14)) c.rocks.push({ x: c.x + (Math.random() - 0.5) * R10 * 2.4 * (c.sc || 1), y: c.y - 2, top: c.y - 12 - Math.random() * (20 + 50 * k), w: 2 + Math.floor(Math.random() * 3), h: 2 + Math.floor(Math.random() * 2), ph: Math.random() * 6, vy: 0 });   /* rocks lift off the floor */
      c.rocks.forEach((q) => { q.y += (q.top - q.y) * Math.min(1, dt * 1.5); q.ph += dt * 2; }); c.t = Math.min(1.0, c.t + dt); c.rot += dt * (0.6 + k * 4); c.sc = 0.7 + 0.6 * k; c.glow = 0.35 * k; humSet(k);
      if (RW.fx.shake) RW.fx.shake(0.15 + k * 0.6, 0.08); if (RW.fx.light) RW.fx.light(c.x, c.y - 20, 0.3 + k * 0.6, 0.2 + k * 0.3, 0.6 + k * 0.6); }
    else { c.charging = false; c.t = 0.95; c.py0 = null; const k = c.ch / MAXC; c.dmg = Math.round(800 + 3200 * k); humOff(); snd('suck'); snd('descend');   /* (Caleb) it falls from the sky with a long whistle */ RW.fx.shake && RW.fx.shake(1.5 + k * 1.5, 0.2); } }
  function circle() {
    if (pillarCd > 0) return; if (P.mana < PILLAR_MANA) { RW.ui && RW.ui.toast('Not enough mana.'); return; }
    const m = RW.mouseWorld(), tx = Math.floor(m.x / TS); let ty = Math.floor(m.y / TS), n = 0; while (n++ < 40 && !(WD.solid(tx, ty + 1))) ty++; if (n >= 40) ty = Math.floor(m.y / TS);
    // (Caleb: 3D, no overlapping) the circle lies on this floor only: it stops where the floor ends or a wall rises,
    // and the pillar falls from the roof above, not through it
    const fy = ty + 1, ok = (x) => WD.solid(x, fy) && !WD.solid(x, fy - 1); let xl = tx, xr = tx; const n5 = Math.ceil(R10 / TS);
    while (xl > tx - n5 && ok(xl - 1)) xl--; while (xr < tx + n5 && ok(xr + 1)) xr++; let cy2 = ty; while (cy2 > ty - 60 && !WD.solid(tx, cy2 - 1)) cy2--;
    P.mana -= PILLAR_MANA; pillarCd = PILLAR_CD; let gy = fy; while (gy < fy + 400 && !WD.solid(tx, gy)) gy++;   /* (Caleb 2026-12-20) with open air under the circle the beam goes on down to the ground below, or past the screen */
    CIRCLES.push({ gy: gy * TS, x: m.x, y: fy * TS, t: 0, hit: false, xl: xl * TS, xr: (xr + 1) * TS, roof: cy2 * TS, charging: true, ch: 0, rot: 0, sc: 0.7, glow: 0 }); snd('choir'); humOn();
  }
  function updCircles(dt) {
    for (let i = CIRCLES.length - 1; i >= 0; i--) { const c = CIRCLES[i]; if (c.charging) continue; c.t += dt; if (c.rocks) c.rocks.forEach((q) => { if (c.hit) { q.vy += 900 * dt; q.y += q.vy * dt; q.x += (q.vx || (q.vx = (q.x < c.x ? -1 : 1) * (60 + Math.random() * 120))) * dt; } }); if (c.rot != null) c.rot += dt * (0.6 + kOf(c) * 3.9);
      if (!c.hit && c.t >= 1.15) { c.hit = true; const kk = (c.ch || 0) / MAXC; c.kk = kk; snd('quake', kk); snd('sub', kk); snd('thrum', (c.end || 1.9) - 1.15 + 0.9); c.sndT = 0; snd('sizzle', 1 + kk);   /* (Caleb 00:52) deeper: a thrum instead of the bright stab */ [0.35, 0.75, 1.25].forEach((dl, i) => setTimeout(() => { snd('boom'); }, dl * 1000 * (1 + i * 0.1)));   /* (Caleb) more sounds: sub-bass drop, a choir stab, sizzling, echoes */ snd('boom'); setTimeout(() => snd('boom'), 90); setTimeout(() => snd('thunder'), 220); setTimeout(() => snd('thunder'), 700); setTimeout(() => snd('rumble', kk), 150); snd('shatter'); snd('bell', 33); setTimeout(() => snd('rattle'), 300);   /* (Caleb) no scream; the roar builds while charging; a deep bell toll and falling rubble */ c.end = endOf(c); SCARS.push({ x: c.x, y: (c.gy || c.y), t: 0, w: halfW(c) + TS * 2, seed: Math.random() * 1000 });
        RW.fx.shake && RW.fx.shake(5 + kk * 5, 0.6 + kk * 0.4) /* (Caleb 00:00) less shake */; RW.fx.flashA = 1; RW.fx.flashC = '#ffffff'; setTimeout(() => { RW.fx.flashA = Math.max(RW.fx.flashA, 0.6 + kk * 0.3); RW.fx.flashC = '#8a50ff'; }, 90);   /* (Caleb 2026-12-20) much much more: white then violet flash, far bigger shake */
        if (RW.fx.ring) { RW.fx.ring(c.x, c.y - 6, '#ffffff', 220 + kk * 200, 0.55, 4); RW.fx.ring(c.x, c.y - 6, '#b48aff', 160 + kk * 140, 0.8, 3); RW.fx.ring(c.x, c.y - 6, '#6a30d0', 320 + kk * 260, 1.1, 2); }
        if (RW.fx.debris) { RW.fx.debris(c.x - R10 * 0.6, c.y - 4, ['#5a5560', '#3a3640', '#8a8490'], 30 + Math.round(kk * 30)); RW.fx.debris(c.x + R10 * 0.6, c.y - 4, ['#5a5560', '#3a3640', '#8a8490'], 30 + Math.round(kk * 30)); }
        c.bolts = 8 + Math.round(kk * 22); c.boltT = 0;   /* (Caleb) much more shake and weight, more the longer it charged */
        if (RW.v4ripple) { RW.v4ripple(c.x, (c.gy || c.y), { shape: 'floor', r: 160 + kk * 120, d: 0.7, dust: true, rocks: true, bend: true, pull: true, power: 380 }); RW.v4ripple(c.x, c.y - 40, { r: 110, d: 0.6, bend: true, w: 0.7 }); }   // (Caleb 2026-12-20) a ring along the floor, dust and rocks, the air ripples, enemies pulled in
        foes().forEach((e) => { const q = ctr(e); if (Math.abs(q.x - c.x) < halfW(c) + TS + (q.r || 0) && q.y < (c.gy || c.y) + 8 && q.y > c.y - 600 * TS) hurt(e, c.dmg || PILLAR_DMG, 6, 520); });
        for (let k = 0; k < 90; k++) PARTS.push({ x: c.x + (Math.random() - 0.5) * R10 * 2, y: c.y - 2, vx: (Math.random() - 0.5) * 420, vy: -80 - Math.random() * 460, l: 1.2, g: k % 4 === 0 ? k % GLY.length : -1 }); }
      if (c.t > 1.15 && c.t < (c.end || 1.9) + 0.3 && RW.fx.light) for (let k = 0; k < 4; k++) RW.fx.light(c.x, c.y - k * 60, 0.7, 0.45, 1.1);
      if (c.hit && c.t < (c.end || 1.9) + 0.4) { c.sndT = (c.sndT || 0) - dt; if (c.sndT <= 0) { c.sndT = 0.22; c.beat = (c.beat || 0) + 1; snd('pulse', 0.7 + (c.kk || 0) * 0.5); if (c.beat % 2) snd('swirl'); if (c.beat % 4 === 1) snd('voidhum'); if (c.beat % 5 === 2) snd('groan'); if (c.beat % 3 === 0) snd('crackle', 0.5); }   /* (Caleb 00:52) more sounds while it stands */
        const kk = c.kk || 0; RW.fx.shake && RW.fx.shake(0.8 + kk * 1, 0.08);   /* (Caleb) the ground keeps shaking under it */
        c.boltT -= dt; if (c.bolts > 0 && c.boltT <= 0) { c.bolts--; c.boltT = ((c.end || 1.9) - 1.15) / (8 + kk * 22) * (0.6 + Math.random() * 0.8); const bx = c.x + (Math.random() < 0.5 ? -1 : 1) * (halfW(c) + TS + Math.random() * R10 * 2.2), top = (c.gy || c.y) - 260 - Math.random() * 160;
          let lx = c.x + (Math.random() - 0.5) * R10 * 0.6, ly = top; const n2 = 7; for (let q = 1; q <= n2; q++) { const nx = c.x + (bx - c.x) * (q / n2) + (Math.random() - 0.5) * 26, ny = top + ((c.gy || c.y) - top) * (q / n2); RW.fx.bolt && RW.fx.bolt(lx, ly, nx, ny, q % 2 ? '#e6d8ff' : '#b48aff', 0.18); lx = nx; ly = ny; }
          RW.fx.burst && RW.fx.burst(bx, (c.gy || c.y) - 3, ['#ffffff', '#b48aff', '#6a30d0'], 14, 160); RW.fx.ring && RW.fx.ring(bx, (c.gy || c.y) - 3, '#d8c8ff', 30, 0.3, 2); snd('zap'); RW.fx.shake && RW.fx.shake(1 + kk * 1, 0.12);
          foes().forEach((e) => { const q2 = ctr(e); if (Math.abs(q2.x - bx) < 26 + (q2.r || 0) && Math.abs(q2.y - (c.gy || c.y)) < 60) hurt(e, Math.round((c.dmg || PILLAR_DMG) * 0.12), 3, 200); }); } }
      if (c.t > 1.15 && c.t < (c.end || 1.9) + 0.3 && RW.fx.spawn) { for (let k = 0; k < 6; k++) RW.fx.spawn({ x: c.x + (Math.random() - 0.5) * R10 * 1.4, y: c.y - 2, vx: (Math.random() - 0.5) * 60, vy: -200 - Math.random() * 300, life: 0.6 + Math.random() * 0.5, color: Math.random() < 0.4 ? '#ffffff' : '#b48aff', add: true, kind: Math.random() < 0.5 ? 'spark' : 'glow', size: 1 + (Math.random() < 0.3 ? 1 : 0), drag: 0.97 });
        for (let k = 0; k < 2; k++) RW.fx.spawn({ x: c.x + (Math.random() < 0.5 ? -1 : 1) * R10 * (0.6 + Math.random() * 0.6), y: c.y - 3, vx: (Math.random() - 0.5) * 120, vy: -15 - Math.random() * 30, life: 0.8, color: '#6a6070', add: false, kind: 'smoke', size: 4, drag: 0.94 }); }
      else if (c.t < 1.15 && RW.fx.light) for (let k = -2; k <= 2; k++) RW.fx.light(c.x + k * R10 * 0.4, c.y - 8, 0.5 * Math.min(1, c.t * 1.5), 0.32 * Math.min(1, c.t * 1.5), 0.9 * Math.min(1, c.t * 1.5));
      if (c.t > (c.end || 1.9) + 1.4) CIRCLES.splice(i, 1); }
    for (let i = SCARS.length - 1; i >= 0; i--) { SCARS[i].t += dt; if (SCARS[i].t > 9) SCARS.splice(i, 1); }
  }
  // ---------------- input ----------------
  const baseSwing = P.startSwing;
  P.startSwing = function () { if (holding()) return; return baseSwing.apply(this, arguments); };   // the staff casts instead of swinging
  ['rockSlam', 'cast'].forEach((k) => { const b = P[k]; if (typeof b === 'function') P[k] = function () { if (holding()) return; return b.apply(this, arguments); }; });
  const baseActions = P.actions;
  P.actions = function (dt) {
    const I = RW.input, now = performance.now() / 1000, blocked = RW.ui && RW.ui.blocking && RW.ui.blocking();
    pillarCd -= dt; if (RW.v4noCd && pillarCd > 1) pillarCd = 0;   /* arena: long waits cleared, click cooldowns kept */ if (holding() && RW.v4cue) RW.v4cue.cool(pillarCd, PILLAR_CD);   // (Caleb) the staff greys out until the pillar is ready
    if (holding() && I && I.act && !blocked && !P.dead) {
      if (I.act('attack')) { castT -= dt; if (castT <= 0) { castT = 0.24; cast(now); } } else castT = 0;
      if (I.actHit && I.actHit('use') && !CIRCLES.some((q) => q.charging)) circle(); if (I.act('use')) I.__v4eat = true;
    }
    try { chargeStep(dt, !!(I && I.act && I.act('use') && !blocked)); updOrbs(dt, now); updCircles(dt); } catch (e) { /* next frame */ }
    return baseActions.apply(this, arguments);
  };
  // ---------------- drawing ----------------
  const baseDP = E.drawPlayer;
  E.drawPlayer = function (g, cam, p, look, opts) {
    if (p !== P || !holding()) return baseDP.apply(this, arguments);
    const r = baseDP.call(this, g, cam, p, look, Object.assign({}, opts || {}, { item: null }));
    try { const now = performance.now() / 1000, f = P.face || 1, c = pc(), h = P.h * (P.scale ? P.scale() : 1), x = Math.round(c.x + f * 9 - cam.x), top = Math.round(P.y + P.h - h - cam.y), bot = Math.round(P.y + P.h - 2 - cam.y);
      // (Caleb: thicker, more detailed) a 4-wide shaft: lit edge, body, shadow; carved bands, glowing rune inlays that
      // pulse, a wrapped grip at the hand, a capped foot, and a bigger three-pronged cradle for the orb
      const pulse = 0.55 + 0.45 * Math.sin(now * 2.4), x0 = x - 1, L = bot - top;
      for (let y = top + 2; y <= bot; y++) { const k = y - top; g.fillStyle = '#4a3c62'; g.fillRect(x0, y, 1, 1); g.fillStyle = '#2a2038'; g.fillRect(x0 + 1, y, 2, 1); g.fillStyle = '#140e1e'; g.fillRect(x0 + 3, y, 1, 1);
        if (k % 7 === 3) { const bone = Math.floor(k / 7) % 2 === 0; g.fillStyle = '#140e1e'; g.fillRect(x0 - 1, y - 1, 6, 3); g.fillStyle = bone ? '#d8d0bc' : '#c8d0e0'; g.fillRect(x0 - 1, y, 6, 1); g.fillStyle = bone ? '#f0e8d8' : '#ffffff'; g.fillRect(x0 - 1, y, 2, 1); g.fillStyle = bone ? '#a89e88' : '#7a8498'; g.fillRect(x0 + 3, y, 2, 1); }   // (Caleb 2026-12-20) bone and silver bands
        if (k % 7 === 5) { g.globalAlpha = pulse; g.fillStyle = MID; g.fillRect(x0 + 1, y, 2, 1); g.globalAlpha = 1; } }   // rune inlays
      for (let y = top + 3; y <= bot - 2; y++) { const ph = (y - top) * 0.42 + now * 0.6, sx = Math.sin(ph), front = Math.cos(ph) > 0, vx = Math.round(x0 + 1.5 + sx * 3.2); g.fillStyle = front ? '#0a0612' : 'rgba(10,6,18,0.5)'; g.fillRect(vx, y, 1, 1);   // (Caleb) vines of shadow winding round it
        if (front && (y - top) % 9 === 4) { g.fillStyle = '#3a1a5a'; g.fillRect(vx + (sx > 0 ? 1 : -1), y - 1, 1, 1); g.globalAlpha = 0.5 + 0.5 * pulse; g.fillStyle = MID; g.fillRect(vx + (sx > 0 ? 1 : -1), y - 2, 1, 1); g.globalAlpha = 1; } }   // a thorn with a glint
      const gy = top + Math.round(L * 0.55); for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#3a2a1e' : '#5a4230'; g.fillRect(x0 - 1, gy + k, 6, 1); }   // the wrapped grip
      g.fillStyle = '#5a4a78'; g.fillRect(x0 - 1, bot - 1, 6, 2); g.fillStyle = '#140e1e'; g.fillRect(x0, bot + 1, 4, 1);   // the foot
      g.fillStyle = '#4a3c62'; g.fillRect(x0 - 2, top + 1, 8, 2); g.fillStyle = '#2a2038'; g.fillRect(x0 - 3, top - 1, 2, 2); g.fillRect(x0 + 5, top - 1, 2, 2); g.fillRect(x0 + 1, top - 2, 2, 2);   // the cradle and its prongs
      { const cc = CIRCLES.find((q) => q.charging); if (cc) { const k = (cc.ch || 0) / MAXC; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.25 + 0.6 * k; g.fillStyle = k > 0.6 ? '#ffffff' : '#ffd8ff'; g.fillRect(x0 - 1, top - 2, 6, bot - top + 3); const gr = g.createRadialGradient(x0 + 2, top, 0, x0 + 2, top, 10 + 14 * k); gr.addColorStop(0, 'rgba(255,240,255,' + (0.5 + 0.5 * k) + ')'); gr.addColorStop(1, 'rgba(180,120,255,0)'); g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(x0 - 26, top - 26, 56, 52); g.restore(); } }   /* (Caleb) the staff glows white-hot while charging */
      g.fillStyle = MID; g.globalAlpha = pulse; g.fillRect(x0 - 3, top - 2, 1, 1); g.fillRect(x0 + 6, top - 2, 1, 1); g.fillRect(x0 + 2, top - 3, 1, 1); g.globalAlpha = 1;
    } catch (e) { /* only a look */ }
    return r;
  };
  // (Caleb: like Terraria's magic circles) a flat rune circle facing you, standing on the floor (its bottom on the floor
  // line, so it never covers the ground), turning slowly: three rings that spin opposite ways, runes round the rim and a
  // star inside; it brightens until the pillar falls through it
  function ring(g, c, ox, oy, half) {
    if (half === 'back') return;
    const u = c.t, rv = c.rot != null ? c.rot : c.t, R = R10 * (c.sc || 1), cx = c.x + ox, cy = c.y + oy - 1,   /* (Caleb 2026-12-20) lies flat on the floor */ draw = Math.max(0, Math.min(1, u / 0.6)), bright = Math.max(0, Math.min(1, (u - 0.5) / 0.6)), fade = u > 2.2 ? Math.max(0, 1 - (u - 2.2) / 1) : 1;
    if (fade <= 0) return; g.save(); g.translate(cx, cy); g.scale(1, 0.3); g.translate(-cx, -cy); g.globalCompositeOperation = 'lighter';
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, R * 1.1); gr.addColorStop(0, 'rgba(' + VIO + ',' + ((0.18 * draw + 0.22 * bright) * fade + (c.glow || 0)) + ')'); gr.addColorStop(1, 'rgba(' + VIO + ',0)'); g.fillStyle = gr; g.fillRect(cx - R * 1.1, cy - R * 1.1, R * 2.2, R * 2.2);
    for (let rg = 0; rg < 3; rg++) { const rr = R * [1, 0.82, 0.5][rg], n = Math.round(200 * draw); g.fillStyle = rg === 1 ? MID : PALE; g.globalAlpha = (0.55 + bright * 0.45) * fade;
      for (let i = 0; i < n; i++) { const a = i / 200 * Math.PI * 2 + (rg % 2 ? -1 : 1) * rv * (0.5 + rg * 0.25) - Math.PI / 2; g.fillRect(Math.round(cx + Math.cos(a) * rr), Math.round(cy + Math.sin(a) * rr), rg ? 1 : 2, rg ? 1 : 2); } }
    for (let i = 0; i < 14; i++) { if (i / 14 > draw) continue; const a = i / 14 * Math.PI * 2 + rv * 0.5 - Math.PI / 2, gx = Math.round(cx + Math.cos(a) * R * 0.91), gy = Math.round(cy + Math.sin(a) * R * 0.91); g.globalAlpha = (0.7 + bright * 0.3) * fade; g.save(); g.translate(gx, gy); g.scale(1, 1 / 0.3); g.translate(-gx, -gy); GLY[i % GLY.length].forEach(([p2, v]) => g.fillRect(gx - 1 + p2, gy - 4 + v, 1, 1)); g.restore(); }
    g.globalAlpha = (0.5 + bright * 0.5) * fade * draw; g.strokeStyle = MID; g.lineWidth = 1; g.beginPath(); for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i * 4 * Math.PI / 5 - rv * 0.7, x = cx + Math.cos(a) * R * 0.5, y = cy + Math.sin(a) * R * 0.5; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke();   // the star inside
    if (u > 1.15 && u < 1.6) { const sw = (u - 1.15) / 0.45; g.globalAlpha = 1 - sw; g.strokeStyle = PALE; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R * (1 + sw * 0.6), 0, Math.PI * 2); g.stroke(); }   // a ring of light bursts outward as the pillar lands
    g.restore(); }
  const baseUnder = RW.fx.drawUnder;
  RW.fx.drawUnder = function (g, cam) { try { CIRCLES.forEach((c) => ring(g, c, -cam.x, -cam.y, 'back')); } catch (e) { /* only a look */ } return baseUnder.apply(this, arguments); };
  const baseOver = RW.fx.drawOver;
  RW.fx.drawOver = function (g, cam) {
    const r = baseOver.apply(this, arguments);
    try { const now = performance.now() / 1000, ox = -cam.x, oy = -cam.y; g.save(); g.globalCompositeOperation = 'lighter';
      const glow = (x, y, rr, a, rgb) => { if (a <= 0) return; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(' + (rgb || VIO) + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + (rgb || VIO) + ',0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); };
      // the floating orb and its tiny runes
      if (holding() && !P.dead) { const o = orbAt(now), x = Math.round(o.x + ox), y = Math.round(o.y + oy), pw = castT > 0 ? 1 : 0.4; glow(x, y, 14 + pw * 10, 0.16 + pw * 0.22);   /* softer, so the orb's shading shows */
        // (Caleb 2026-12-20: more detail; runes drifting off it like sparks) a shaded orb, 11 px across: a dark rim, a violet body,
        // a pale highlight top-left, a rune glowing inside, and a slow pulse
        const pu = 0.5 + 0.5 * Math.sin(now * 3);
        for (let yy = -6; yy <= 6; yy++) for (let xx = -6; xx <= 6; xx++) { const d = Math.hypot(xx, yy); if (d > 5.4 && d <= 6.3) { g.fillStyle = '#0c0616'; g.fillRect(x + xx, y + yy, 1, 1); continue; } if (d > 5.4) continue;   /* a crisp dark edge */
          const lit = (-xx - yy) / 7.5, col = d > 4.5 ? DEEP : lit > 0.55 ? '#ffffff' : lit > 0.25 ? PALE : lit > -0.3 ? MID : '#7a48d0'; g.fillStyle = col; g.fillRect(x + xx, y + yy, 1, 1); }
        g.globalAlpha = 0.6 + 0.4 * pu; g.fillStyle = '#ffe8ff'; GLY[Math.floor(now / 1.5) % GLY.length].forEach(([u2, v2]) => g.fillRect(x - 1 + u2, y - 1 + v2, 1, 1)); g.globalAlpha = 1;
        // runes drifting off like sparks
        if (Math.random() < 0.35) { const an = -Math.PI / 2 + (Math.random() - 0.5) * 2.6, sp = 60 + Math.random() * 70; ORBRUNES.push({ x: o.x + Math.cos(an) * 6, y: o.y + Math.sin(an) * 6, px: o.x, py: o.y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, l: 1, g: Math.floor(Math.random() * GLY.length), c: Math.random() });   /* (Caleb: more like sparks) they shoot out, arc and fall */
          if (ORBRUNES.length > 40) ORBRUNES.shift(); }
        ORBRUNES.forEach((q) => { q.l -= 0.016 / 0.75; q.px = q.x; q.py = q.y; q.x += q.vx * 0.016; q.y += q.vy * 0.016; q.vy += 220 * 0.016; q.vx *= 0.97; if (q.l <= 0) return; const a2 = Math.min(1, q.l * 1.8);
          g.globalAlpha = a2 * 0.7; g.strokeStyle = q.c < 0.8 ? MID : '#ff9ad8'; g.lineWidth = 1; g.beginPath(); g.moveTo(q.px + ox - q.vx * 0.03, q.py + oy - q.vy * 0.03); g.lineTo(q.x + ox, q.y + oy); g.stroke();   // the streak
          g.globalAlpha = a2; g.fillStyle = q.l > 0.6 ? '#ffffff' : q.c < 0.5 ? PALE : q.c < 0.8 ? MID : '#ff9ad8'; GLY[q.g].forEach(([u2, v2]) => g.fillRect(Math.round(q.x + ox) - 1 + u2, Math.round(q.y + oy) - 1 + v2, 1, 1)); }); g.globalAlpha = 1;   // the rune at its head, white-hot first
        for (let i = ORBRUNES.length - 1; i >= 0; i--) if (ORBRUNES[i].l <= 0) ORBRUNES.splice(i, 1);
        if (RW.fx.light) RW.fx.light(o.x, o.y, 0.3, 0.2, 0.6); }
      // the orbs of rune light, their trails and their glyphs
      // (Caleb 2026-12-20: projectiles much more visible, the glow shaped like the projectile) a bigger orb with its rune inside,
      // a tapering tail along its path, and a glow that follows their shapes
      ORBS.forEach((q) => { const x = Math.round(q.x + ox), y = Math.round(q.y + oy); g.save(); g.shadowColor = MID; g.shadowBlur = 10; g.lineCap = 'round';
        for (let k = 1; k < q.tr.length; k++) { const u = k / q.tr.length; g.globalAlpha = 0.75 * u; g.strokeStyle = k > q.tr.length - 3 ? PALE : MID; g.lineWidth = 0.6 + 4 * u; g.beginPath(); g.moveTo(q.tr[k - 1][0] + ox, q.tr[k - 1][1] + oy); g.lineTo(q.tr[k][0] + ox, q.tr[k][1] + oy); g.stroke(); }
        g.globalAlpha = 1; g.shadowBlur = 16; g.fillStyle = DEEP; g.beginPath(); g.arc(x + 0.5, y + 0.5, 8, 0, Math.PI * 2); g.fill(); g.fillStyle = MID; g.beginPath(); g.arc(x + 0.5, y + 0.5, 6.5, 0, Math.PI * 2); g.fill(); g.fillStyle = PALE; g.beginPath(); g.arc(x + 0.5, y + 0.5, 4.2, 0, Math.PI * 2); g.fill();   /* (Caleb) bigger and brighter */
        g.shadowBlur = 0; g.fillStyle = '#fff'; GLY[q.g].forEach(([u, v]) => g.fillRect(x - 1 + u, y - 1 + Math.round(v * 0.75), 1, 1)); g.restore(); glow(x, y, 28, 0.8); });
      BEAMS.forEach((bm) => { const k = 1 - bm.t / bm.d, x0 = bm.x0 + ox, y0 = bm.y0 + oy, x1 = bm.x1 + ox, y1 = bm.y1 + oy, L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(3, Math.round(L / 5)), nx = -(y1 - y0) / (L || 1), ny = (x1 - x0) / (L || 1);   /* (Caleb) a much more powerful beam of void light */
        const path = (amp, ph) => { g.beginPath(); g.moveTo(x0, y0); for (let j = 1; j < n; j++) { const u = j / n, w = Math.sin(u * Math.PI) * amp * (Math.sin(j * 1.7 + ph) + (Math.random() - 0.5) * 0.8); g.lineTo(x0 + (x1 - x0) * u + nx * w, y0 + (y1 - y0) * u + ny * w); } g.lineTo(x1, y1); };
        g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
        g.strokeStyle = 'rgba(' + VIO + ',' + 0.35 * k + ')'; g.lineWidth = 16 * k + 2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
        g.strokeStyle = 'rgba(' + VIO + ',' + 0.7 * k + ')'; g.lineWidth = 8 * k + 1; g.stroke();
        g.globalCompositeOperation = 'source-over'; g.strokeStyle = 'rgba(4,0,10,' + 0.95 * k + ')'; g.lineWidth = 4.5 * k + 0.8; g.stroke();
        g.globalCompositeOperation = 'lighter'; for (let w2 = 0; w2 < 3; w2++) { g.strokeStyle = w2 === 0 ? 'rgba(255,255,255,' + k + ')' : 'rgba(210,180,255,' + 0.8 * k + ')'; g.lineWidth = w2 === 0 ? 1.4 : 0.9; path(w2 === 0 ? 2 : 6 + w2 * 3, bm.seed + w2 * 2 + bm.t * 40); g.stroke(); }
        g.restore(); glow(x0, y0, 20, 0.6 * k); glow(x1, y1, 30, 0.75 * k); glow(x1, y1, 10, 0.55 * k, '255,255,255'); });
      PARTS.forEach((q) => { g.globalAlpha = Math.min(1, q.l * 2); g.fillStyle = PALE; if (q.g >= 0) GLY[q.g].forEach(([u, v]) => g.fillRect(Math.round(q.x + ox) + u, Math.round(q.y + oy) + v, 1, 1)); else g.fillRect(Math.round(q.x + ox), Math.round(q.y + oy), 1, 1); }); g.globalAlpha = 1;
      CIRCLES.forEach((c) => { if (c.rocks) c.rocks.forEach((q) => { const bob = c.hit ? 0 : Math.sin(q.ph) * 1.5, x = Math.round(q.x + ox), y = Math.round(q.y + oy + bob); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#2a2630'; g.fillRect(x - 1, y - 1, q.w + 2, q.h + 2); g.fillStyle = '#6a6470'; g.fillRect(x, y, q.w, q.h); g.fillStyle = '#9a94a0'; g.fillRect(x, y, q.w, 1); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.fillStyle = MID; g.fillRect(x, y + q.h + 1, q.w, 1); });
        if (c.charging) { const k = (c.ch || 0) / MAXC, h0 = pc(); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + now * (1.5 + k * 5), rx = Math.round(h0.x + ox + Math.cos(a) * 20), ry = Math.round(h0.y + oy + Math.sin(a) * 9); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (0.3 + 0.7 * k) * (Math.sin(a) > 0 ? 1 : 0.5); g.fillStyle = i % 2 ? PALE : MID; GLY[i % GLY.length].forEach(([p2, v]) => g.fillRect(rx + p2, ry + v - 2, 1, 1)); } } });   /* (Caleb) rocks lift, runes spin round the hero */
      g.globalAlpha = 1; g.globalCompositeOperation = 'lighter';
      // (Caleb) the glowing cracked floor left behind, fading over 9 s
      SCARS.forEach((sc) => { const a = sc.t < 0.3 ? 1 : Math.max(0, 1 - (sc.t - 0.3) / 8.7), cx = sc.x + ox, cy = sc.y + oy - 1; let sd = sc.seed; const rnd = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
        g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(cx, cy, 0, cx, cy, sc.w); gr.addColorStop(0, 'rgba(150,60,255,' + 0.45 * a + ')'); gr.addColorStop(1, 'rgba(90,20,180,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(cx, cy, sc.w, 6, 0, 0, Math.PI * 2); g.fill();
        g.globalCompositeOperation = 'source-over'; for (let k = 0; k < 9; k++) { let x = cx + (rnd() - 0.5) * sc.w * 0.4, y = cy; const dir = rnd() < 0.5 ? -1 : 1, n = 4 + Math.floor(rnd() * 5); for (let q = 0; q < n; q++) { const nx = x + dir * (3 + rnd() * 7), ny = cy - Math.floor(rnd() * 2); if (Math.abs(nx - cx) > sc.w) break; g.globalAlpha = 0.9 * a; g.fillStyle = '#0a0214'; g.fillRect(Math.round(Math.min(x, nx)), Math.round(ny), Math.round(Math.abs(nx - x)) + 1, 2); g.globalAlpha = a * (0.6 + 0.4 * Math.sin(sc.t * 4 + k)); g.fillStyle = k % 3 ? '#b070ff' : '#ffd0ff'; g.fillRect(Math.round(Math.min(x, nx)), Math.round(ny), Math.round(Math.abs(nx - x)) + 1, 1); x = nx; } }
        g.restore(); });
      // rune circles (front halves) and pillars of void light
      CIRCLES.forEach((c) => { const u0 = c.t, dk = c.charging ? 0.45 * (c.ch || 0) / MAXC : u0 < 1.15 ? 0.45 + 0.42 * Math.min(1, (u0 - 0.95) / 0.2) : Math.max(0, 0.87 - (u0 - 1.15) * 0.45);   /* nearly black (Caleb) */   /* (Caleb) the world darkens as it gathers */
        if (dk > 0) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = dk; g.fillStyle = '#05010c'; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); }
        ring(g, c, ox, oy, 'front');
        const u = c.t, cx = c.x + ox, cy = c.y + oy - 1, fall = (u - 0.9) / 0.25;
        if (u > 0.95 && u < 1.15) { g.save(); g.globalCompositeOperation = 'lighter'; const a = (u - 0.95) / 0.2; g.globalAlpha = a; g.fillStyle = '#ffffff'; g.fillRect(Math.round(cx), cy - 9000, 1, 9000); g.globalAlpha = a * 0.4; g.fillStyle = MID; g.fillRect(Math.round(cx) - 2, cy - 9000, 5, 9000); g.restore(); }   /* a warning thread of light first */
        if (c.hit && u < 4) { g.save(); g.globalCompositeOperation = 'lighter'; const sa = Math.max(0, 1 - (u - 1.15) / 2.8); const gr2 = g.createRadialGradient(cx, cy, 0, cx, cy, R10 * 1.6); gr2.addColorStop(0, 'rgba(255,200,255,' + 0.5 * sa + ')'); gr2.addColorStop(0.5, 'rgba(' + VIO + ',' + 0.3 * sa + ')'); gr2.addColorStop(1, 'rgba(' + VIO + ',0)'); g.fillStyle = gr2; g.beginPath(); g.ellipse(cx, cy, R10 * 1.6, 7, 0, 0, Math.PI * 2); g.fill(); g.restore(); }   /* a glowing scar on the floor */
        // the pillar: bigger and darker (Caleb): a wide void core with violet edges and a thin white heart, from the roof down
        if (fall > 0 && u < (c.end || endOf(c)) + 0.7) { const cyB = (c.gy || c.y) + oy - 1, y0 = cy - 9000, bot = Math.min(cyB, y0 + fall * (cyB - y0))   /* (Caleb 2026-12-20) from the sky, through every layer */, life = u < (c.end || endOf(c)) ? 1 : Math.max(0, 1 - (u - (c.end || endOf(c))) / 0.7), bulge = u > 1.15 && u < 1.5 ? 1 + 1.3 * (1 - (u - 1.15) / 0.35) * (1 + (c.kk || 0) * 0.5) : 1, wq = ((halfW(c) / 1.5) * life + Math.sin(u * 40) * 1.2) * bulge;   /* (Caleb) it slams down twice as wide, then settles */
          g.save(); g.beginPath(); g.rect(cx - wq * 4 - 20, y0 - 30, wq * 8 + 40, cyB - y0 + 34); g.clip();
          const gr = g.createLinearGradient(cx - wq * 1.9, 0, cx + wq * 1.9, 0); const DV = '110,30,210'; gr.addColorStop(0, 'rgba(' + DV + ',0)'); gr.addColorStop(0.22, 'rgba(' + DV + ',' + 0.8 * life + ')'); gr.addColorStop(0.5, 'rgba(210,170,255,' + 0.9 * life + ')'); gr.addColorStop(0.78, 'rgba(' + DV + ',' + 0.8 * life + ')'); gr.addColorStop(1, 'rgba(' + DV + ',0)');   /* deeper purple and black (Caleb) */
          g.fillStyle = gr; g.fillRect(cx - wq * 1.9, y0, wq * 3.8, bot - y0);
          g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.95 * life; g.fillStyle = '#030008'; g.fillRect(cx - wq * 0.7, y0, wq * 1.4, bot - y0);
          /* torn void edges (Caleb): black shards jutting out of both sides, flickering */ const tk = Math.floor(u * 14); for (let yy = y0; yy < bot; yy += 3) for (let sd2 = -1; sd2 <= 1; sd2 += 2) { const hh = Math.sin((yy * 12.9898 + tk * 78.233 + sd2 * 37) ) * 43758.5453, r1 = hh - Math.floor(hh); const ext = r1 * wq * 0.7, ex = cx + sd2 * wq * 1.25; g.globalAlpha = 0.92 * life; g.fillStyle = '#07010f'; g.fillRect(Math.round(sd2 > 0 ? ex : ex - ext), yy, Math.round(ext), 3); if (r1 > 0.55) { g.fillStyle = '#7a2ae0'; g.fillRect(Math.round(sd2 > 0 ? ex + ext : ex - ext - 1), yy, 1, 3); } } g.globalAlpha = 0.9 * life; g.fillStyle = '#ffffff'; g.fillRect(Math.round(cx - 1), y0, 2, bot - y0); g.globalAlpha = 1; g.globalCompositeOperation = 'lighter';
          if (fall >= 1 && u < 1.55) { glow(cx, cyB, 320 + (c.kk || 0) * 160, 0.9 * (1 - (u - 1.15) / 0.4), '255,255,255'); glow(cx, cy - 120, 260, 0.6 * (1 - (u - 1.15) / 0.4)); }
          // (Caleb: more vfx on the pillar) sparks spiralling up it, lightning crackling down its sides, a ring of energy at its foot
          if (fall >= 1) { const H2 = bot - y0, life2 = life; g.globalCompositeOperation = 'lighter';
            for (let k = 0; k < 26; k++) { const ph = (u * 1.6 + k / 26) % 1, yy = bot - ph * H2, an = ph * 18 + k, xx = cx + Math.cos(an) * wq * 1.25; g.globalAlpha = life2 * (1 - ph) * (Math.sin(an) > 0 ? 1 : 0.4); g.fillStyle = k % 3 ? MID : '#ffffff'; g.fillRect(Math.round(xx), Math.round(yy), 2, 3); }
            for (let side = -1; side <= 1; side += 2) for (let n3 = 0; n3 < 3; n3++) if (Math.random() < 0.8) { let lx = cx + side * wq * (1.2 + Math.random() * 0.5), ly = y0 + Math.random() * H2 * 0.5; g.shadowColor = '#c8a0ff'; g.shadowBlur = 6; g.strokeStyle = n3 ? 'rgba(200,150,255,' + 0.85 * life2 + ')' : 'rgba(255,255,255,' + life2 + ')'; g.lineWidth = n3 ? 1 : 1.6;   /* crackling lightning edges (Caleb) */ g.beginPath(); g.moveTo(lx, ly); for (let q2 = 0; q2 < 7; q2++) { lx += side * (Math.random() * 6 - 1.5); ly += H2 / 9; g.lineTo(lx, ly); } g.stroke(); }
            for (let k = 0; k < 4; k++) { const ph = (u * 0.9 + k / 4) % 1, yy = bot - ph * H2 * 0.8; g.globalAlpha = life2 * (1 - ph) * 0.8; g.strokeStyle = k % 2 ? PALE : MID; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, yy, wq * (1.6 + ph * 1.2), 3 + ph * 2, 0, 0, Math.PI * 2); g.stroke(); }   /* rings of light climbing the pillar */
            const rr = R10 * (1.1 + 0.15 * Math.sin(u * 20)); g.globalAlpha = 0.8 * life2; g.strokeStyle = PALE; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, cyB - 2, rr, 4, 0, Math.PI, Math.PI * 2); g.stroke(); g.globalAlpha = 1; }
          g.restore(); }
        if (!c.charging && u > 0.95 && u < (c.end || endOf(c)) + 1) { const y0 = c.roof + oy, op = Math.min(1, (u - 0.95) / 0.25), cl2 = u > (c.end || endOf(c)) ? Math.max(0, 1 - (u - (c.end || endOf(c)))) : 1, spread = (halfW(c) * 1.2 + 40) * op;   /* (Caleb) a crack rips open in the roof */
          g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.95 * cl2; g.fillStyle = '#030008'; g.beginPath(); g.ellipse(cx, y0 + 2, spread * 0.55, 6 * op + 2, 0, 0, Math.PI * 2); g.fill();
          g.globalCompositeOperation = 'lighter'; let sd = Math.floor(c.x) * 7 + 3; const rnd = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; }; g.shadowColor = '#b070ff'; g.shadowBlur = 8;
          for (let k = 0; k < 10; k++) { let x = cx, y = y0 + 1; const dir = k % 2 ? 1 : -1, n = 6; g.strokeStyle = k % 3 ? 'rgba(170,90,255,' + cl2 + ')' : 'rgba(255,230,255,' + cl2 + ')'; g.lineWidth = k % 3 ? 1 : 1.5; g.beginPath(); g.moveTo(x, y); for (let q = 1; q <= n; q++) { x = cx + dir * spread * (q / n) * (0.5 + rnd() * 0.6); y = y0 + 1 + (rnd() - 0.3) * 10 * (q / n) * (k % 4 === 0 ? 3 : 1); g.lineTo(x, y); } g.stroke(); }
          g.restore(); } });
      g.restore(); } catch (e) { /* only a look */ }
    return r;
  };
  RW.v4staff = { snd: (n, v) => snd(n, v), give() { P.add(ID, 1); RW.ui && RW.ui.dirty && RW.ui.dirty(); RW.ui && RW.ui.toast && RW.ui.toast('Staff of the Drowned King: hold left click for orbs of rune light, right click for the pillar.'); }, ID };
})(window.RW);

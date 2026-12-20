// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere (this site, Caleb 2026-12-18): the archer's legendary bow, The Last Constellation. Deep blue and white.
//  * Two wings of night-sky glass with stars inside, as tall as the hero, a string that is a chain of tiny stars; it
//    turns to aim at the mouse.
//  * Click: a quick shot of starlight. Hold to charge (up to 3 s, longer = stronger): the arrow glows brighter in a big
//    burst every second, with a sound each burst and a rising shimmer.
//  * Release a charged shot: a comet with a long tail and a sharp crack, that pierces every enemy in its path and stops at
//    the first wall. Then stars rain down on everything it pierced (5 each), whistling as they fall and booming as they
//    land. At a full 3 s the comet hits as hard as the staff's pillar.
//  * For now it comes from the F9 test menu. Each shot or comet uses one arrow (v4arrows.js).
(function (RW) {
  'use strict';
  const P = RW.player, E = RW.ent, WD = RW.world, A = RW.art, R = RW.register;
  if (!P || !E || !WD || !A || !R || !R.item) return;
  const ID = 'v4_lastconst', TS = RW.TILE || 16, BLUE = '90,140,255', ICE = '#cfe0ff';
  const SHOT_DMG = 140, FULL_DMG = 2600, STAR_K = 0.18;
  R.item({ id: ID, name: 'The Last Constellation', kind: 'weapon', stack: 1, power: 1, dmg: SHOT_DMG, spd: 0.3, knock: 2, reach: 20, tier: 'legend', v4own: true, v3glowc: '#6a8aff', icon: { s: 'bow', a: '#1a2a6a', b: '#cfe0ff' },
    desc: 'Legendary bow. Click for a shot of starlight. Hold to charge up to 3 s, then release a comet that pierces every enemy (stops at walls); stars then rain on all it pierced.' });
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.ctx = c.getContext('2d'); return c; };
  const px = (g, x, y, c, a) => { g.globalAlpha = a == null ? 1 : a; g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), 1, 1); g.globalAlpha = 1; };
  // the bow, drawn upright (string on the left, wings bowing right); 14 x 30
  function bowArt(twinkle) { const c = mk(14, 30), g = c.ctx, x = 6, y = 15;
    [-1, 1].forEach((sd) => { for (let k = 0; k <= 14; k++) { const kk = k / 14, wx = x + Math.round(Math.sin(kk * 2.2) * 5 - kk * kk * 2), wy = y + sd * k, wd = Math.max(1, Math.round(4 - kk * 3));
        for (let q = 0; q < wd; q++) px(g, wx - q, wy, q === 0 ? '#9ab8ff' : (k + q) % 3 === 0 ? '#1a2a6a' : '#0c1430', q === 0 ? 0.9 : 1);
        if ((k * 7) % 5 === 1 && wd > 1) px(g, wx - 1, wy, '#ffffff', twinkle[(k + (sd > 0 ? 7 : 0)) % twinkle.length]); }
      for (let f = 0; f < 3; f++) { px(g, x + 3 - f * 3, y + sd * (11 + f), ICE, 0.75); px(g, x + 2 - f * 3, y + sd * (12 + f), '#5a7ac8', 0.6); } });
    return c; }
  // (Caleb 2026-12-20: more detail on the wings, stars inside that twinkle) the bow drawn at twice the detail (28x60, shown at
  // the same size): glass wings with a bright edge and a dark outline, a night sky inside full of stars that twinkle (8 frames),
  // crystal shards at the tips, and a silver grip with a blue gem
  function bowArt2(fr) { const c = mk(28, 60), g = c.ctx, x = 12, y = 30, hs = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
    [-1, 1].forEach((sd) => { for (let k = 0; k <= 28; k++) { const kk = k / 28, wx = x + Math.round(Math.sin(kk * 2.2) * 10 - kk * kk * 4), wy = y + sd * k, wd = Math.max(2, Math.round(8 - kk * 6));
        px(g, wx + 1, wy, '#05060c', 1); px(g, wx - wd, wy, '#05060c', 1);   // the dark outline
        for (let q = 0; q < wd; q++) { const col = q === 0 ? '#e8f0ff' : q === 1 ? '#9ab8ff' : q === wd - 1 ? '#0a1028' : ((k + q) % 4 === 0 ? '#22337a' : (k + q) % 3 === 0 ? '#1a2a6a' : '#101a48'); px(g, wx - q, wy, col, 1); }
        for (let q = 2; q < wd - 1; q++) { const h = hs(k * 13 + q * 7 + (sd > 0 ? 99 : 0)); if (h > 0.84) { const tw = 0.35 + 0.65 * Math.max(0, Math.sin(fr * 0.8 + h * 40)); px(g, wx - q, wy, '#ffffff', tw); if (tw > 0.85 && q > 2) { px(g, wx - q + 1, wy, '#cfe0ff', 0.5); px(g, wx - q, wy - 1, '#cfe0ff', 0.5); } } } }
      // crystal shards at the tip
      const tx = x + Math.round(Math.sin(2.2) * 10 - 4), ty = y + sd * 28; [[0, 1, '#ffffff'], [-1, 1, '#cfe0ff'], [0, 2, '#9ab8ff'], [1, 0, '#cfe0ff'], [0, 3, '#5a7ac8'], [-1, 2, '#5a7ac8']].forEach(([dx, dy, col]) => px(g, tx + dx, ty + sd * dy, col, 1)); });
    // the silver grip and its gem
    for (let yy = -4; yy <= 4; yy++) { px(g, x - 2, y + yy, '#05060c', 1); px(g, x - 1, y + yy, '#e8ecf4', 1); px(g, x, y + yy, '#c8d0e0', 1); px(g, x + 1, y + yy, '#7a8498', 1); px(g, x + 2, y + yy, '#05060c', 1); }
    [[0, -1], [-1, 0], [0, 0], [1, 0], [0, 1]].forEach(([dx, dy]) => px(g, x + dx, y + dy, dx === 0 && dy === 0 ? '#ffffff' : '#5a7aff', 1));
    return c; }
  const FR = [0, 1, 2, 3, 4, 5, 6, 7].map((f) => bowArt2(f));
  const ICON = (() => { const c = mk(16, 16); c.ctx.imageSmoothingEnabled = false; c.ctx.translate(8, 8); c.ctx.rotate(-Math.PI / 4); c.ctx.drawImage(FR[0], -5, -12, 10, 22); c.__noHD = true; return c; })();
  const baseIcon = A.icon; A.icon = function (id) { if (id === ID) return ICON; return baseIcon.apply(this, arguments); }; if (A.icons) A.icons[ID] = ICON;
  const holding = () => { const h = P.held && P.held(); return !!(h && h.id === ID); };
  const pc = () => ({ x: P.x + P.w / 2, y: P.y + P.h / 2 - 2 });
  const aim = () => { const c = pc(), m = RW.mouseWorld ? RW.mouseWorld() : { x: c.x + (P.face || 1) * 100, y: c.y }; return Math.atan2(m.y - c.y, m.x - c.x); };
  const foes = () => (E.enemies || []).filter((e) => !e.dead && !e.friendly && !e.dummy).concat(E.boss && !E.boss.dead ? [E.boss] : []);
  const boxOf = (e) => (e.hitbox ? e.hitbox() : e), ctr = (e) => { const b = boxOf(e); return { x: b.x + b.w / 2, y: b.y + b.h / 2 }; };
  const inBox = (e, x, y, pad) => { const b = boxOf(e); return x > b.x - pad && x < b.x + b.w + pad && y > b.y - pad && y < b.y + b.h + pad; };
  function hurt(e, d, kn) { if (!e || e.dead) return; const c = Math.random() < 0.1, n = Math.round(d * (P.dmgMul ? P.dmgMul() : 1) * (c ? 1.8 : 1) * (0.9 + Math.random() * 0.2)); E.damage(e, n, Math.sign(ctr(e).x - pc().x) || 1, kn || 2, c, '#8ab0ff'); }
  // ---------------- sounds ----------------
  const AU = RW.audio; let shimmer = null;
  function snd(n, v) { try { if (!AU || !AU.ctx || AU.muted) return; const C = AU.ctx, t = C.currentTime, out = AU.sfxGain || AU.master;
      const env = (node, vol, d, att) => { const g = C.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + (att || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); node.connect(g); g.connect(out); return g; };
      if (n === 'twang') { const o = C.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(220, t + 0.12); env(o, 0.05, 0.16); o.start(t); o.stop(t + 0.18); const o2 = C.createOscillator(); o2.frequency.value = 2400; env(o2, 0.012, 0.2); o2.start(t); o2.stop(t + 0.22); }
      if (n === 'burst') [880, 1320, 1760].forEach((f, i) => { const o = C.createOscillator(); o.type = 'sine'; o.frequency.value = f * (1 + (v || 0) * 0.25); env(o, [0.035, 0.02, 0.012][i], 0.45); o.start(t); o.stop(t + 0.5); });
      if (n === 'crack') { const s = C.createBufferSource(); s.buffer = AU.noiseBuf; const f = C.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1200; s.connect(f); env(f, 0.22, 0.25, 0.002); s.start(t); s.stop(t + 0.28); const o = C.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(50, t + 0.3); env(o, 0.12, 0.35, 0.002); o.start(t); o.stop(t + 0.37); }
      if (n === 'whistle') { const o = C.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(2600, t); o.frequency.exponentialRampToValueAtTime(900, t + 0.35); env(o, 0.014, 0.38, 0.04); o.start(t); o.stop(t + 0.4); }
      if (n === 'boom') { const s = C.createBufferSource(); s.buffer = AU.noiseBuf; const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 600; s.connect(f); env(f, 0.12, 0.35, 0.003); s.start(t); s.stop(t + 0.37); const o = C.createOscillator(); o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.25); env(o, 0.08, 0.3); o.start(t); o.stop(t + 0.32); }
    } catch (e) { /* only a sound */ } }
  function shimmerSet(k) { try { if (!AU || !AU.ctx) return; const C = AU.ctx; if (k <= 0) { if (shimmer) { shimmer.g.gain.setTargetAtTime(0.0001, C.currentTime, 0.05); const s = shimmer; setTimeout(() => { try { s.o.stop(); s.o2.stop(); } catch (e) { } }, 300); shimmer = null; } return; }
      if (!shimmer) { const o = C.createOscillator(), o2 = C.createOscillator(), g = C.createGain(); o.type = 'sine'; o2.type = 'sine'; g.gain.value = 0.0001; o.connect(g); o2.connect(g); g.connect(AU.sfxGain || AU.master); o.start(); o2.start(); shimmer = { o, o2, g }; }
      shimmer.o.frequency.setTargetAtTime(600 + k * 500, C.currentTime, 0.05); shimmer.o2.frequency.setTargetAtTime(606 + k * 505, C.currentTime, 0.05); shimmer.g.gain.setTargetAtTime(AU.muted ? 0 : 0.012 + k * 0.012, C.currentTime, 0.05); } catch (e) { /* only a sound */ } }
  // ---------------- shots, comets, falling stars ----------------
  const SHOTS = [], COMETS = [], STARS = [], PARTS = [];
  let holdT = 0, wasDown = false, lastBurst = 0;
  const spark = (x, y, n, sp, life, col) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = sp * (0.4 + Math.random() * 0.6); PARTS.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: life, m: life, c: col || (i % 2 ? '#ffffff' : ICE) }); } };
  function shoot() { try { RW.v4fight && RW.v4fight.now(); } catch (e) { /* */ } const ar = RW.v4ammo ? RW.v4ammo.take() : {}; if (!ar) return; const a = aim(), c = pc(); SHOTS.push({ x: c.x + Math.cos(a) * 10, y: c.y + Math.sin(a) * 10, vx: Math.cos(a) * 760, vy: Math.sin(a) * 760, t: 0, tr: [] }); snd('twang'); }
  function comet(ch) { try { RW.v4fight && RW.v4fight.now(); } catch (e) { /* */ } const ar = RW.v4ammo ? RW.v4ammo.take() : {}; if (!ar) return; const a = aim(), c = pc(), k = Math.min(1, ch / 3), dmg = Math.round(SHOT_DMG * 2 + (FULL_DMG - SHOT_DMG * 2) * k * k);
    COMETS.push({ x: c.x + Math.cos(a) * 12, y: c.y + Math.sin(a) * 12, vx: Math.cos(a) * 980, vy: Math.sin(a) * 980, t: 0, tail: [], hit: new Set(), dmg, k, done: false });
    if (RW.v4ripple) { const bx = c.x + Math.cos(a) * 14, by = c.y + Math.sin(a) * 14; RW.v4ripple(bx, by, { r: 50 + k * 60, d: 0.4, bend: true, push: k > 0.5, power: 260 }); RW.v4ripple(bx, by, { r: 26 + k * 30, d: 0.25, bend: false, w: 1.3 }); }   // (Caleb 2026-12-20) a sonic boom as it fires
    snd('crack'); RW.fx.shake && RW.fx.shake(2 + k * 4, 0.2); spark(c.x + Math.cos(a) * 12, c.y + Math.sin(a) * 12, 16 + Math.round(k * 20), 160, 0.4); }
  function rain(e, dmg) { const q = ctr(e); for (let i = 0; i < 5; i++) STARS.push({ e, x: q.x + (i - 2) * 6 + (Math.random() - 0.5) * 6, y0: q.y - 260 - Math.random() * 60, wait: 0.35 + i * 0.22 + Math.random() * 0.08, t: 0, dmg: Math.round(dmg * STAR_K), played: false }); }
  function step(dt) {
    for (let i = SHOTS.length - 1; i >= 0; i--) { const s = SHOTS[i]; s.t += dt; s.tr.push([s.x, s.y]); if (s.tr.length > 6) s.tr.shift(); s.vy += 120 * dt; let e = null, wall = false;
      for (let k = 0; k < 4 && !e && !wall; k++) { s.x += s.vx * dt / 4; s.y += s.vy * dt / 4; e = foes().find((f) => inBox(f, s.x, s.y, 3)); wall = WD.solid(Math.floor(s.x / TS), Math.floor(s.y / TS)); }   // (Caleb 2026-12-20) small steps, so a fast arrow can't skip past a target
      if (e || wall || s.t > 1.4) { if (e) hurt(e, SHOT_DMG, 2); spark(s.x, s.y, 6, 90, 0.3); SHOTS.splice(i, 1); } }
    for (let i = COMETS.length - 1; i >= 0; i--) { const c = COMETS[i]; c.t += dt;
      if (!c.done) { const n = 4; for (let k = 0; k < n; k++) { c.x += c.vx * dt / n; c.y += c.vy * dt / n; c.tail.push([c.x, c.y]); c.rd = (c.rd || 0) + Math.hypot(c.vx, c.vy) * dt / n; if (c.rd > 46 && RW.v4ripple) { c.rd = 0; RW.v4ripple(c.x, c.y, { r: 12 + c.k * 10, d: 0.45, bend: false, w: 0.7 }); }   /* a trail of ripples */
          foes().forEach((e) => { if (!c.hit.has(e) && inBox(e, c.x, c.y, 6)) { c.hit.add(e); hurt(e, c.dmg, 4); if (!(e.boss || E.boss === e) && !e.dead) { const sp = Math.hypot(c.vx, c.vy) || 1; e.vx = (e.vx || 0) + c.vx / sp * 380 * (0.5 + c.k); e.vy = (e.vy || 0) + c.vy / sp * 380 * (0.5 + c.k) - 120; }   /* (Caleb) the comet pushes what it pierces */ spark(c.x, c.y, 14, 200, 0.45); RW.fx.flashA = Math.max(RW.fx.flashA || 0, 0.12); RW.fx.flashC = '#cfe0ff'; } });
          if (WD.solid(Math.floor(c.x / TS), Math.floor(c.y / TS)) || c.t > 1.2) { c.done = true; c.doneT = c.t; spark(c.x, c.y, 30, 260, 0.6); RW.fx.shake && RW.fx.shake(3, 0.2); c.hit.forEach((e) => rain(e, c.dmg)); break; } }
        if (RW.fx.light) RW.fx.light(c.x, c.y, 0.5, 0.65, 1.1); }
      while (c.tail.length > 80) c.tail.shift(); if (c.done && c.t - c.doneT > 0.7) COMETS.splice(i, 1); }
    for (let i = STARS.length - 1; i >= 0; i--) { const s = STARS[i]; if (s.wait > 0) { s.wait -= dt; continue; } if (!s.played) { s.played = true; snd('whistle'); } s.t += dt;
      const tgt = s.e && !s.e.dead ? ctr(s.e) : { x: s.x, y: s.y0 + 260 }; s.x += (tgt.x - s.x) * Math.min(1, dt * 6); const y = s.y0 + (tgt.y - s.y0) * Math.min(1, s.t / 0.3);
      s.y = y; if (RW.fx.light) RW.fx.light(s.x, y, 0.3, 0.4, 0.8);
      if (s.t >= 0.3) { if (s.e && !s.e.dead) hurt(s.e, s.dmg, 1); snd('boom'); spark(s.x, y, 12, 140, 0.45); if (RW.v4ripple) RW.v4ripple(s.x, y, { r: 26, d: 0.4, bend: false, dust: true });   /* each star lands with a small ring */ STARS.splice(i, 1); } }
    for (let i = PARTS.length - 1; i >= 0; i--) { const q = PARTS[i]; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 200 * dt; q.vx *= 0.96; q.l -= dt; if (q.l <= 0) PARTS.splice(i, 1); }
  }
  // ---------------- input: click to shoot, hold to charge, release the comet ----------------
  const baseSwing = P.startSwing; P.startSwing = function () { if (holding()) return; return baseSwing.apply(this, arguments); };
  const baseActions = P.actions;
  P.actions = function (dt) {
    const I = RW.input, blocked = RW.ui && RW.ui.blocking && RW.ui.blocking(), down = holding() && I && I.act && !blocked && !P.dead && I.act('attack');
    if (down) { holdT += dt; const ch = Math.max(0, holdT - 0.2); shimmerSet(ch > 0 ? Math.min(1, ch / 3) : 0);   // (Caleb 2026-12-20: brought back) a burst each second while charging
      const b = Math.floor(ch); if (ch > 0 && b > lastBurst && b <= 3) { lastBurst = b; snd('burst', b); const c = pc(), a = aim(); spark(c.x + Math.cos(a) * 10, c.y + Math.sin(a) * 10, 18 + b * 10, 120 + b * 50, 0.5); RW.fx.shake && RW.fx.shake(1 + b, 0.1); } }
    else if (wasDown) { const ch = Math.max(0, holdT - 0.2); shimmerSet(0); if (holding()) { if (ch >= 0.35) comet(Math.min(3, ch)); else shoot(); } holdT = 0; lastBurst = 0; }
    else { shimmerSet(0); holdT = 0; lastBurst = 0; if (holding() && I && I.actHit && !blocked && !P.dead && I.actHit('attack')) shoot(); }   // (Caleb 2026-12-20) a very quick click (down and up between frames) still shoots
    wasDown = !!down;
    try { step(dt); } catch (e) { /* next frame */ }
    return baseActions.apply(this, arguments);
  };
  // ---------------- drawing ----------------
  const baseDP = E.drawPlayer;
  E.drawPlayer = function (g, cam, p, look, opts) {
    if (p !== P || !holding()) return baseDP.apply(this, arguments);
    const r = baseDP.call(this, g, cam, p, look, Object.assign({}, opts || {}, { item: null }));
    try { const c = pc(), a = aim(), h = P.h * (P.scale ? P.scale() : 1), s = h / 30 * 1.5,   /* (Caleb) bigger and brighter */ f = FR[Math.floor(performance.now() / 160) % 8], ch = Math.max(0, holdT - 0.2), draw = Math.min(1, ch / 0.3);
      g.save(); g.translate(Math.round(c.x + Math.cos(a) * 9 - cam.x), Math.round(c.y + Math.sin(a) * 9 - cam.y)); g.rotate(a); g.imageSmoothingEnabled = false;
      g.rotate(0); g.drawImage(f, -6 * s + 0, -15 * s, 14 * s, 30 * s);
      // the string: a chain of tiny stars, pulled back while charging
      const sx = -1 * s - draw * 6; g.save(); g.shadowColor = '#9ab8ff'; g.shadowBlur = 6; g.strokeStyle = 'rgba(207,224,255,' + (0.55 + 0.25 * Math.sin(performance.now() / 300)) + ')'; g.lineWidth = 1; g.beginPath(); g.moveTo(-1 * s, -14 * s); g.lineTo(sx, 0); g.lineTo(-1 * s, 14 * s); g.stroke(); g.restore();   // (Caleb) a glowing string
      for (let k = 0; k <= 12; k++) { const u = k / 12, y = (-14 + u * 28) * s, x = u < 0.5 ? (-1 * s) + (sx + 1 * s) * (u / 0.5) : sx + (-1 * s - sx) * ((u - 0.5) / 0.5); g.fillStyle = k % 2 ? 'rgba(207,224,255,0.6)' : '#ffffff'; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
      // the arrow of light, glowing brighter in bursts while charging
      if (down()) { g.fillStyle = ICE; g.fillRect(Math.round(sx), 0, 12, 1); g.fillStyle = '#ffffff'; g.fillRect(Math.round(sx) + 10, -1, 3, 3); }
      g.restore(); } catch (e) { /* only a look */ }
    return r;
  };
  const down = () => holding() && holdT > 0;
  const baseOver = RW.fx.drawOver;
  RW.fx.drawOver = function (g, cam) {
    const r = baseOver.apply(this, arguments);
    try { g.save(); g.globalCompositeOperation = 'lighter'; const ox = -cam.x, oy = -cam.y, t = performance.now() / 1000;
      const glow = (x, y, rr, a, rgb) => { if (a <= 0) return; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(' + (rgb || BLUE) + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + (rgb || BLUE) + ',0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); };
      if (holding() && !P.dead) { const c = pc(), a = aim(), tw = 0.5 + 0.2 * Math.sin(t * 3); glow(c.x + Math.cos(a) * 10 + ox, c.y + Math.sin(a) * 10 + oy, 26, 0.32 * tw); if (RW.fx.light) RW.fx.light(c.x, c.y, 0.18, 0.26, 0.5); }
      // the charge: brighter with each second, a big flare at each burst
      if (down() && !P.dead) { const ch = Math.max(0, holdT - 0.2), c = pc(), a = aim(), x = c.x + Math.cos(a) * 12 + ox, y = c.y + Math.sin(a) * 12 + oy, b = Math.floor(Math.min(3, ch)), fl = Math.max(0, 1 - (ch % 1) / 0.3) * (ch >= 1 ? 1 : 0);
        glow(x, y, 8 + b * 8 + fl * 26, 0.2 + b * 0.18 + fl * 0.45, '200,220,255'); if (RW.fx.light) RW.fx.light(c.x, c.y, 0.2 + b * 0.12, 0.25 + b * 0.15, 0.5 + b * 0.2);
        if (ch >= 3) { g.globalAlpha = 0.6 + 0.4 * Math.sin(t * 12); g.fillStyle = '#ffffff'; g.font = 'bold 9px monospace'; g.textAlign = 'center'; g.fillText('FULL', c.x + ox, P.y + oy - 12); g.textAlign = 'left'; g.globalAlpha = 1; } }
      SHOTS.forEach((s) => { g.lineCap = 'round'; for (let k = 1; k < s.tr.length; k++) { const u = k / s.tr.length; g.globalAlpha = 0.6 * u; g.strokeStyle = ICE; g.lineWidth = 0.5 + 1.5 * u; g.beginPath(); g.moveTo(s.tr[k - 1][0] + ox, s.tr[k - 1][1] + oy); g.lineTo(s.tr[k][0] + ox, s.tr[k][1] + oy); g.stroke(); } g.globalAlpha = 1; glow(s.x + ox, s.y + oy, 18, 0.7);
        { const sp = Math.hypot(s.vx, s.vy) || 1, ux = s.vx / sp, uy = s.vy / sp, hx = s.x + ox, hy = s.y + oy; g.save(); g.shadowColor = 'rgb(' + BLUE + ')'; g.shadowBlur = 12; g.lineCap = 'round';   // (Caleb 2026-12-20) an arrow of light: shaft, head and fletching, glowing in its own shape
          g.strokeStyle = ICE; g.lineWidth = 3; g.beginPath(); g.moveTo(hx - ux * 20, hy - uy * 20); g.lineTo(hx, hy); g.stroke();
          g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(hx + ux * 7, hy + uy * 7); g.lineTo(hx - uy * 4, hy + ux * 4); g.lineTo(hx + uy * 4, hy - ux * 4); g.closePath(); g.fill();
          g.strokeStyle = 'rgb(' + BLUE + ')'; g.lineWidth = 1.5; [-1, 1].forEach((sd) => { g.beginPath(); g.moveTo(hx - ux * 14, hy - uy * 14); g.lineTo(hx - ux * 18 - uy * 3 * sd, hy - uy * 18 + ux * 3 * sd); g.stroke(); }); g.restore(); } });
      // comets: one long tail, widest at the head, fading after it stops
      COMETS.forEach((c) => { const fade = c.done ? Math.max(0, 1 - (c.t - c.doneT) / 0.7) : 1, n = c.tail.length; g.lineCap = 'round';
        // (Caleb: fix the trail) one smooth streak that tapers to nothing: a wide soft blue glow, then a thinner bright core
        for (let pass = 0; pass < 3; pass++) for (let k = 1; k < n; k++) { const [x0, y0] = c.tail[k - 1], [x1, y1] = c.tail[k], u = k / n, e = u * u;
          g.globalAlpha = (pass === 0 ? 0.18 : pass === 1 ? 0.35 : 0.8) * e * fade; g.strokeStyle = pass === 2 ? '#ffffff' : pass === 1 ? ICE : 'rgb(' + BLUE + ')'; g.lineWidth = (pass === 0 ? 10 + c.k * 10 : pass === 1 ? 4 + c.k * 4 : 1.5) * (0.15 + 0.85 * u);
          g.beginPath(); g.moveTo(x0 + ox, y0 + oy); g.lineTo(x1 + ox, y1 + oy); g.stroke(); }
        g.globalAlpha = 1; if (!c.done) { glow(c.x + ox, c.y + oy, 18 + c.k * 18, 0.9, '200,220,255'); g.fillStyle = '#fff'; g.beginPath(); g.arc(c.x + ox, c.y + oy, 2.5 + c.k, 0, Math.PI * 2); g.fill(); } });
      // falling stars: a white head, a blue streak above it
      STARS.forEach((s) => { if (s.wait > 0) return; const x = s.x + ox, y = s.y + oy, gr = g.createLinearGradient(x, y - 40, x, y); gr.addColorStop(0, 'rgba(' + BLUE + ',0)'); gr.addColorStop(1, 'rgba(220,235,255,0.95)'); g.fillStyle = gr; g.fillRect(Math.round(x) - 1, Math.round(y) - 40, 2, 40); glow(x, y, 10, 0.8); g.fillStyle = '#fff'; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); });
      PARTS.forEach((q) => { g.globalAlpha = Math.max(0, q.l / q.m); g.fillStyle = q.c; g.fillRect(Math.round(q.x + ox), Math.round(q.y + oy), 1, 1); }); g.globalAlpha = 1;
      g.restore(); } catch (e) { /* only a look */ }
    return r;
  };
  RW.v4bow = { give() { P.add(ID, 1); P.add('v4arrow_wood', 250); P.add('v4arrow_fire', 100); P.add('v4arrow_poison', 100);   /* (Caleb) arrows with it from F9 */ RW.ui && RW.ui.dirty && RW.ui.dirty(); RW.ui && RW.ui.toast && RW.ui.toast('The Last Constellation: click to shoot, hold to charge (up to 3 s), release for the comet.'); }, ID };
})(window.RW);

// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere (this site, Caleb 2026-12-18/19): the guardian's legendary shield, The Abyssal Aegis.
//  * (Caleb 2026-12-20) aimed at the mouse: the shield turns to it; the bash dashes that way; the pulse, wedge and ghost follow.
//  * Round like Terraria's Cobalt Shield, smooth dark abyss purple, turned well toward the way you face (an oval with its
//    thick edge showing), an engraved rim with rivets and runes, and a big, veined Leviathan heart that beats in the middle.
//  * Left click: bash forward with it: a lunge, three big arcs of force, enemies in front hurt and thrown back.
//  * Hold right click: the heart pulses about twice a second (up to 4 s, then 6 s to recharge): each pulse heals you 5%
//    and a ring of force hurts the enemies it passes.
//  * While you hold it, hits from the front do half damage.
//  * Rings and arcs stay above the floor you stand on. For now it comes from the F9 test menu.
(function (RW) {
  'use strict';
  const P = RW.player, E = RW.ent, WD = RW.world, A = RW.art, R = RW.register;
  if (!P || !E || !WD || !A || !R || !R.item) return;
  const ID = 'v4_aegis', TS = RW.TILE || 16, BASH_DMG = 520 /* (Caleb 2026-12-20) 2x */, PULSE_DMG = 240, VIO = '170,110,255', RED = '255,60,90';
  R.item({ id: ID, name: 'The Abyssal Aegis', kind: 'weapon', stack: 1, power: 1, dmg: BASH_DMG, spd: 0.5, knock: 10, reach: 30, tier: 'legend', v4own: true, v3glowc: '#c02040', icon: { s: 'shield', a: '#3a2260', b: '#d02040' },
    desc: 'Legendary shield. Left click: bash forward. Hold right click: the heart pulses, healing you 5% each time and hurting what is near (4 s, then 6 s to recharge). Hits from the front do half damage while you hold it.' });
  // ---------------- the picture: 4 beats x 2 facings ----------------
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.ctx = c.getContext('2d'); return c; };
  const GLY = [[[0,0],[0,1],[1,1],[0,2]],[[1,0],[0,1],[1,1],[1,2]],[[0,0],[1,0],[0,1],[0,2]],[[0,0],[1,1],[0,2]]];
  function draw(beat, face) { const S = 34, c = mk(S, S), g = c.ctx, px = (x, y, col, a) => { g.globalAlpha = a == null ? 1 : a; g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), 1, 1); g.globalAlpha = 1; }, cx = S / 2, cy = S / 2, Rr = 13, sx = 0.45;   // (Caleb) turned more
    for (let y = -Rr; y <= Rr; y++) { const half = Math.sqrt(Math.max(0, Rr * Rr - y * y)); for (let k = 1; k <= 4; k++) px(cx - face * (half * sx + k), cy + y, k === 4 ? '#08050c' : k === 1 ? '#2a1a40' : '#160e24'); }   // its thick edge
    for (let y = -Rr; y <= Rr; y++) for (let x = -Rr; x <= Rr; x++) { const fx = x / sx, d = Math.hypot(fx, y); if (d > Rr + 0.4) continue;
      px(cx + x, cy + y, d > Rr - 1.2 ? '#0c0814' : d > Rr - 3.6 ? ((Math.round(Math.atan2(y, fx) * 6) % 2) ? '#4a2a78' : '#3e2266') : d > Rr - 4.4 ? '#140c22' : (fx * face + y < -5 ? '#3a2260' : fx * face + y > 7 ? '#1e1236' : '#2a1848')); }
    for (let i = 0; i < 8; i++) { const an = i / 8 * Math.PI * 2 + 0.2, rx = cx + Math.cos(an) * (Rr - 2.3) * sx, ry = cy + Math.sin(an) * (Rr - 2.3); if (i % 2) px(rx, ry, '#9a7ad8'); else GLY[(i / 2) % 4].forEach(([u, v]) => px(rx + u - 0.5, ry + v - 1, '#8a6ac8', 0.9)); }
    for (let a = 0; a < 24; a++) { const an = -2.5 + a * 0.06; px(cx + Math.cos(an) * (Rr - 0.6) * sx * face, cy + Math.sin(an) * (Rr - 0.6), '#7a58b8', 0.85); }
    const k = 1.45 + beat * 0.3, H2 = [[-2, -2], [-1, -3], [1, -3], [2, -2], [-3, -1], [-2, -1], [-1, -1], [0, -2], [1, -1], [2, -1], [3, -1], [-3, 0], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [3, 0], [-2, 1], [-1, 1], [0, 1], [1, 1], [2, 1], [-1, 2], [0, 2], [1, 2], [0, 3], [-3, -2], [3, -2], [0, -1]];
    H2.forEach(([x, y]) => { const X = cx + Math.round(x * k * sx), Y = cy + Math.round(y * k); px(X, Y, (x + y) % 3 === 0 ? '#a01830' : y < 0 && x * face < 0 ? '#ff5070' : '#d02040'); px(X + face, Y, (x + y) % 3 === 0 ? '#801028' : '#c01838'); });
    px(cx - face, cy - 3, '#ffb0c0'); px(cx - face * 2, cy - 3, '#ffd0d8'); px(cx + face, cy + 2, '#600a1a');
    [[-1, 1], [1, 1], [-1, -1], [1, -1], [0, 1], [-1, 0], [1, 0]].forEach(([vx, vy]) => { let x = cx + vx * 3 * sx, y = cy + vy * 3; for (let q = 0; q < 7; q++) { x += vx * sx * (q % 2 ? 1 : 0.6); y += vy * (q % 2 ? 0.6 : 1); px(x, y, '#c02040', (0.35 + beat * 0.55) * (1 - q / 8)); } });
    c.__noHD = true; return c; }
  const PIC = { 1: [0, 0.33, 0.66, 1].map((b) => draw(b, 1)), '-1': [0, 0.33, 0.66, 1].map((b) => draw(b, -1)) };
  const ICON = (() => { const c = mk(16, 16); c.ctx.imageSmoothingEnabled = true; c.ctx.drawImage(PIC[1][2], 0, 0, 16, 16); c.__noHD = true; return c; })();
  const baseIcon = A.icon; A.icon = function (id) { if (id === ID) return ICON; return baseIcon.apply(this, arguments); }; if (A.icons) A.icons[ID] = ICON;
  const holding = () => { const h = P.held && P.held(); return !!(h && h.id === ID); };
  const pc = () => ({ x: P.x + P.w / 2, y: P.y + P.h / 2 });
  // (Caleb 2026-12-20: why can't you aim the shield) the shield turns to the mouse: drawn, bash, pulse and ghost all follow it
  const OUT = 24;   // (Caleb 2026-12-20: my character is invisible) the shield is held well out in front, so the hero shows beside it
  const aimA = () => { const c = pc(), m = RW.mouseWorld ? RW.mouseWorld() : null; return m ? Math.atan2(m.y - c.y, m.x - c.x) : ((P.face || 1) > 0 ? 0 : Math.PI); };
  const foes = () => (E.enemies || []).filter((e) => !e.dead && !e.friendly && !e.dummy).concat(E.boss && !E.boss.dead ? [E.boss] : []);
  const boxOf = (e) => (e.hitbox ? e.hitbox() : e), ctr = (e) => { const b = boxOf(e); return { x: b.x + b.w / 2, y: b.y + b.h / 2, r: Math.max(b.w, b.h) / 2 }; };
  const big = (e) => e === E.boss || e.isBoss || e.w * e.h > 900;
  function hurt(e, d, kn) { const c = Math.random() < 0.08, n = Math.round(d * (P.dmgMul ? P.dmgMul() : 1) * (c ? 1.8 : 1) * (0.9 + Math.random() * 0.2)); E.damage(e, n, Math.sign(ctr(e).x - pc().x) || 1, kn || 4, c, '#e0a0ff'); }
  // ---------------- sounds ----------------
  const AU = RW.audio;
  function snd(n) { try { if (!AU || !AU.ctx || AU.muted) return; const C = AU.ctx, t = C.currentTime, out = AU.sfxGain || AU.master; const env = (node, v, d, att) => { const g = C.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (att || 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); node.connect(g); g.connect(out); };
      if (n === 'bash') { const s = C.createBufferSource(); s.buffer = AU.noiseBuf; const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; s.connect(f); env(f, 0.25, 0.3); s.start(t); s.stop(t + 0.32); const o = C.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.25); env(o, 0.15, 0.3); o.start(t); o.stop(t + 0.32); const o2 = C.createOscillator(); o2.frequency.value = 660; env(o2, 0.02, 0.6); o2.start(t); o2.stop(t + 0.62); }
      if (n === 'beat') [0, 0.14].forEach((d, i) => { const o = C.createOscillator(), g = C.createGain(), t0 = t + d; o.type = 'sine'; o.frequency.setValueAtTime(i ? 55 : 66, t0); o.frequency.exponentialRampToValueAtTime(36, t0 + 0.14); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(i ? 0.22 : 0.34, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);   /* (Caleb 2026-12-19) louder */ o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + 0.22); });
    } catch (e) { /* only a sound */ } }
  // ---------------- left click: the bash ----------------
  const FX = [], CRATERS = [], GHOSTS = []; let bashAt = -9, ghostT = 0, slam = null, slamCd = 0, perfectT = 0; let dash = null, bashCd = 0, pulseT = 0, pulseHeld = 0, pulseCd = 0, beatShow = 0;
  const baseSwing = P.startSwing;
  P.startSwing = function () {
    if (!holding()) return baseSwing.apply(this, arguments);
    if (bashCd > 0) return; bashCd = 0.55; const A0 = aimA(), ux = Math.cos(A0), uy = Math.sin(A0), f = ux >= 0 ? 1 : -1, c = pc(); P.face = f;
    P.vx = ux * 880; dash = { ux, uy, t: 0.38 }; P.v4dashUntil = performance.now() + 400;   /* (Caleb) carries further */ bashAt = performance.now() / 1000; ghostT = 0.42;   /* (Caleb 2026-12-20) much further: held at speed for a moment (faster would skip the collision checks) */   /* (Caleb 2026-12-20) 1.5x as far */ if (uy < -0.3) P.vy = Math.min(P.vy || 0, uy * 560); else if (uy > 0.3) P.vy = Math.max(P.vy || 0, uy * 420); P.swingT = 0.3; P.swingDur = 0.3; P.swingHit = new Set([...foes()]);   /* the bash does its own hits */ snd('bash'); RW.fx.shake && RW.fx.shake(3, 0.2);
    FX.push({ k: 'bash', t: 0, x: c.x + ux * 14, y: c.y + uy * 14, f, a: A0, floor: P.y + P.h });
    if (RW.v4ripple) { RW.v4ripple(c.x + ux * 14, c.y + uy * 14, { shape: 'cone', a: A0, r: 90, d: 0.45, bend: false, push: true, power: 360, w: 0.7 });   /* (Caleb) no screen-bend: it tore into white lines when aimed up */ RW.v4ripple(c.x + ux * 40, P.y + P.h, { shape: 'floor', r: 50, d: 0.5, dust: true, bend: false, w: 0.6 }); }   // (Caleb 2026-12-20) a cone of ripple forward, dust, enemies pushed
    if (uy > -0.5) CRATERS.push({ x: c.x + ux * 40, y: P.y + P.h, t: 0, f, seed: Math.random() * 99 }); if (CRATERS.length > 6) CRATERS.shift();   // (Caleb 2026-12-19) the bash leaves a crater
    setTimeout(() => { const c2 = pc(); foes().forEach((e) => { const q = ctr(e), rx = q.x - c2.x, ry = q.y - c2.y, along = rx * ux + ry * uy, across = Math.abs(rx * uy - ry * ux); if (along > -8 && along < 140 + q.r && across < 48 + q.r) { hurt(e, BASH_DMG, 10); if (!big(e)) e.__stun = 1.2; RW.fx.text && RW.fx.text(q.x, q.y - 18, 'STUNNED', '#ffd0e0');   /* (Caleb) the bash stuns */ if (!big(e)) { e.vx = ux * 520; e.vy = uy * 520 - 200; } RW.fx.burst && RW.fx.burst(q.x, q.y, ['#e0ccff', '#a070ff', '#ffffff'], 14, 200, { add: true, kind: 'spark', life: 0.4 }); } }); }, 90);
  };
  { const bUE = E.updateEnemies; if (bUE && !E.__v4stunWrap) E.__v4stunWrap = 1, E.updateEnemies = function (dt) {   /* (this site) shared with the bow, wrapped once */ const L = E.enemies || [], out = []; for (let i = L.length - 1; i >= 0; i--) { const e = L[i]; if (e && e.__stun > 0 && !e.dead) { e.__stun -= dt || 0.016; e.vx = 0; out.push(e); L.splice(i, 1); } }
      try { return bUE.apply(this, arguments); } finally { out.forEach((e) => { if (!L.includes(e)) L.push(e); }); } }; }
  // (Caleb 2026-12-20) the slam: hold right click to charge (2 s) a leap of 8 to 30 blocks (or up to 5 blocks below a roof);
  // from the air it dives straight down; it lands harder the further you fall, the ground cracking in a wide circle
  let slamHold = 0;
  function roofRoom(maxB) { const tx = Math.floor((P.x + P.w / 2) / TS); let ty = Math.floor(P.y / TS) - 1, n = 0; while (n < maxB + 6 && !(WD.solid && WD.solid(tx, ty))) { ty--; n++; } return n; }
  function landSlam(x, fy, fall) { const k = Math.min(1.8, 0.6 + fall / 320), mx = P.maxHp ? P.maxHp() : 100;
    snd('beat'); snd('bash'); RW.fx.shake && RW.fx.shake(10 * k + 4, 0.5); RW.fx.flashA = Math.max(RW.fx.flashA || 0, 0.35); RW.fx.flashC = '#ffb0c0'; beatShow = 1;
    P.hp = Math.min(mx, P.hp + mx * 0.1); RW.fx.text && RW.fx.text(x, fy - P.h - 8, '+' + Math.round(mx * 0.1), '#7ae07a');
    if (RW.v4ripple) { RW.v4ripple(x, fy, { shape: 'floor', r: 260 * k, d: 0.8, dust: true, rocks: true, bend: true, push: true, power: 520 }); RW.v4ripple(x, fy - 20, { r: 150 * k, d: 0.6, bend: true }); RW.v4ripple(x, fy, { shape: 'floor', r: 120 * k, d: 0.45, bend: false, w: 1.4 }); }
    CRATERS.push({ x, y: fy, t: 0, f: 1, seed: Math.random() * 99, big: k }); if (CRATERS.length > 6) CRATERS.shift();
    FX.push({ k: 'slam', t: 0, x, y: fy - 4, floor: fy });
    foes().forEach((e) => { const q = ctr(e), d = Math.hypot(q.x - x, q.y - fy); if (d < 140 * k + q.r) hurt(e, Math.round(PULSE_DMG * 3 * k), 12); }); }
  // ---------------- hold right click: the heart pulses ----------------
  function pulse() { const c = pc(), mx = P.maxHp ? P.maxHp() : 100; P.hp = Math.min(mx, P.hp + mx * 0.05); RW.fx.text && RW.fx.text(c.x, P.y - 8, '+' + Math.round(mx * 0.05), '#7ae07a'); snd('beat'); beatShow = 1; const PA = aimA(); if (RW.v4ripple) RW.v4ripple(c.x + Math.cos(PA) * 10, c.y + Math.sin(PA) * 10, { r: 120, d: 0.55, bend: false, w: 0.75 });   /* (Caleb) no screen-bend: aimed up it tore into white lines */ FX.push({ k: 'pulse', t: 0, x: c.x + Math.cos(PA) * 10, y: c.y + Math.sin(PA) * 10, hit: new Set(), floor: P.y + P.h }); }
  const baseActions = P.actions;
  P.actions = function (dt) {
    const I = RW.input, blocked = RW.ui && RW.ui.blocking && RW.ui.blocking(); bashCd -= dt; pulseCd -= dt; beatShow = Math.max(0, beatShow - dt * 3);
    if (holding() && !P.dead && !blocked) { try { P.face = Math.cos(aimA()) >= 0 ? 1 : -1; } catch (e) { /* */ } }
    // (Caleb 2026-12-20) right click: GROUND SLAM. Leap up, then slam down: a huge clear shockwave along the floor (big rings),
    // enemies hurt and thrown back, rocks and dust, a crater; the heart beats and heals you 10% on landing. 1.2 s before the next.
    if (dash) { dash.t -= dt; if (dash.t <= 0 || P.dead) dash = null; else { P.vx = dash.ux * 880; if (Math.abs(dash.uy) > 0.3) P.vy = dash.uy * (dash.uy < 0 ? 560 : 420); } }
    slamCd -= dt; perfectT = Math.max(0, perfectT - dt); if (holding() && RW.v4cue) RW.v4cue.cool(slamCd, 1.2);
    if (holding() && I && I.act && !blocked && !P.dead && I.act('use')) I.__v4eat = true;
    { const rd = holding() && I && I.act && !blocked && !P.dead && I.act('use');
      if (rd && !slam && slamCd <= 0) { if (!P.ground) { slam = { st: 'down', t: 0, y0: P.y }; P.vx = 0; snd('bash'); slamHold = 0; }   /* from the air: straight down */
        else { slamHold += dt; const k = Math.min(1, slamHold / 2); RW.v4cue && RW.v4cue.charge(k); P.vx *= 0.8; if (Math.random() < 0.3 + k) { const c = pc(); RW.fx.burst && RW.fx.burst(c.x + (Math.random() - 0.5) * 20, P.y + P.h, ['#ffb0c0', '#a070ff'], 1, 60, { add: true, kind: 'spark', life: 0.4, grav: -200 }); } RW.fx.shake && RW.fx.shake(0.4 + k * 1.6, 0.06); } }
      else if (!rd && slamHold > 0 && !slam && slamCd <= 0 && P.ground) { const k = Math.min(1, slamHold / 2); let H = 10 + 35 * k; const room = roofRoom(H + 5);   /* (Caleb) higher: 10 to 45 blocks; under a roof, up to 5 blocks below it, then down */ if (room < H + 5) H = Math.max(2, room - 5); slam = { st: 'up', t: 0, y0: P.y, ty: P.y - H * TS }; snd('bash'); RW.fx.shake && RW.fx.shake(3 + 4 * k, 0.2); slamHold = 0; }
      else if (!rd) slamHold = 0; }   // (Caleb) the leap: 8 to 30 blocks with the charge
    if (slam) { slam.t += dt; ghostT = Math.max(ghostT, 0.05);
      if (slam.st === 'up') { const left = P.y - slam.ty; P.vy = -Math.max(420, Math.min(1400, left * 7)); P.vx *= 0.9; if (left < 8 || slam.t > 1.6 || (slam.t > 0.15 && Math.abs(P.vy) < 1)) { slam.st = 'hang'; slam.ht = 0; P.vy = 0; } }
      if (slam.st === 'hang') { slam.ht += dt; P.vy = Math.min(P.vy, 40); if (slam.ht > 0.18) slam.st = 'down'; }
      if (slam.st === 'down') { P.vy = Math.max(P.vy || 0, 1150); P.vx = 0; }   /* straight down */
      if (slam.st === 'down' && (P.ground || slam.t > 4)) { const c = pc(), fy = P.y + P.h, fall = Math.max(0, fy - slam.y0 - P.h); slam = null; slamCd = 1.2; landSlam(c.x, fy, fall); } }
    ghostT -= dt; if (ghostT > 0 && GHOSTS.length < 40) GHOSTS.push({ x: P.x + P.w / 2, y: P.y + P.h / 2, a: aimA(), t: 0 });   // the ghost-shield trail
    for (let i = GHOSTS.length - 1; i >= 0; i--) { GHOSTS[i].t += dt; if (GHOSTS[i].t > 0.35) GHOSTS.splice(i, 1); }
    for (let i = CRATERS.length - 1; i >= 0; i--) { CRATERS[i].t += dt; if (CRATERS[i].t > 4) CRATERS.splice(i, 1); }
    // the rings move out and hurt what they pass
    for (let i = FX.length - 1; i >= 0; i--) { const f = FX[i]; f.t += dt;
      if (f.k === 'pulse') { const r = 8 + f.t / 0.6 * 150; foes().forEach((e) => { if (f.hit.has(e)) return; const q = ctr(e), d = Math.hypot(q.x - f.x, q.y - f.y); if (Math.abs(d - r) < 10 + q.r * 0.5) { f.hit.add(e); hurt(e, PULSE_DMG, 4); } }); if (f.t > 0.6) FX.splice(i, 1); }
      else if (f.t > 0.4) FX.splice(i, 1); }
    return baseActions.apply(this, arguments);
  };
  ['rockSlam', 'cast'].forEach((k) => { const b = P[k]; if (typeof b === 'function') P[k] = function () { if (holding()) return; return b.apply(this, arguments); }; });
  // ---------------- hits from the front do half ----------------
  const baseHurt = P.hurt;
  P.hurt = function (d, dir, src) {
    if (holding() && !P.dead && performance.now() / 1000 - bashAt < 0.3 && (!dir || Math.sign(dir) === -(P.face || 1))) {   // (Caleb 2026-12-20) a perfect block: no damage, and a counter
      const c = pc(), f = P.face || 1; perfectT = 0.4; snd('bash'); RW.fx.shake && RW.fx.shake(5, 0.25); RW.fx.flashA = Math.max(RW.fx.flashA || 0, 0.4); RW.fx.flashC = '#ffffff';
      RW.fx.text && RW.fx.text(c.x, P.y - 12, 'PERFECT BLOCK', '#ffd0e0', true); RW.fx.burst && RW.fx.burst(c.x + f * 16, c.y, ['#ffffff', '#ffb0c0', '#a070ff'], 40, 260, { add: true, kind: 'spark', life: 0.45 });
      if (RW.v4ripple) RW.v4ripple(c.x + f * 16, c.y, { shape: 'cone', a: f > 0 ? 0 : Math.PI, r: 140, d: 0.5, bend: true, push: true, power: 600 });
      foes().forEach((e) => { const q = ctr(e), dx = (q.x - c.x) * f; if (dx > -10 && dx < 120 + q.r && Math.abs(q.y - c.y) < 60 + q.r) hurt(e, BASH_DMG * 2, 14); }); return; }
    if (holding() && !P.dead && dir && Math.sign(dir) === -(P.face || 1)) { const c0 = pc(); RW.fx.flashA = Math.max(RW.fx.flashA || 0, 0.15); RW.fx.flashC = '#ffd0e0'; RW.fx.burst && RW.fx.burst(c0.x + (P.face || 1) * 14, c0.y, ['#ffffff', '#ffd0e0', '#a070ff'], 18, 200, { add: true, kind: 'spark', life: 0.35 });   /* (Caleb) a block: sparks and a flash */ arguments[0] = Math.round(d * 0.5); const c = pc(); RW.fx.burst && RW.fx.burst(c.x + (P.face || 1) * 12, c.y, ['#a070ff', '#ffffff'], 6, 120, { add: true, kind: 'spark', life: 0.25 }); } return baseHurt.apply(this, arguments); };
  // ---------------- drawing ----------------
  const baseDP = E.drawPlayer;
  E.drawPlayer = function (g, cam, p, look, opts) {
    if (p !== P || !holding()) return baseDP.apply(this, arguments);
    const r = baseDP.call(this, g, cam, p, look, Object.assign({}, opts || {}, { item: null }));
    try { const f = P.face || 1, c = pc(), now = performance.now() / 1000, b = Math.max(beatShow, Math.max(0, Math.sin(now * 7)) ** 6), fr = PIC[f][Math.min(3, Math.round(b * 3))], s = (P.h * (P.scale ? P.scale() : 1)) / 26;
      const G = 1.8, A1 = aimA(), f1 = Math.cos(A1) >= 0 ? 1 : -1, fr1 = PIC[f1][Math.min(3, Math.round(b * 3))]; g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(c.x + Math.cos(A1) * OUT - cam.x), Math.round(c.y + Math.sin(A1) * OUT - cam.y + 1)); g.rotate(f1 > 0 ? A1 : A1 - Math.PI); g.drawImage(fr1, -17 * s * G, -17 * s * G, 34 * s * G, 34 * s * G); g.restore(); }   /* (Caleb 2026-12-19: more grand, then bigger still) 1.8x */ catch (e) { /* only a look */ }
    return r;
  };
  const baseOver = RW.fx.drawOver;
  RW.fx.drawOver = function (g, cam) {
    const r = baseOver.apply(this, arguments);
    try { const ox0 = -cam.x, oy0 = -cam.y; CRATERS.forEach((q) => { const a = Math.min(1, q.t / 0.15), fade = q.t < 3 ? 1 : 1 - (q.t - 3), x = q.x + ox0, y = q.y + oy0, W = (q.big ? 62 * q.big : 30) * a;   // a scorched dip in the floor, cracks glowing violet, cooling down
        g.save(); g.globalAlpha = 0.75 * fade; g.fillStyle = '#0a0610'; g.beginPath(); g.ellipse(x, y, W, 5 * a, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#1a1024'; g.beginPath(); g.ellipse(x, y - 1, W * 0.7, 3 * a, 0, 0, Math.PI * 2); g.fill();
        g.globalCompositeOperation = 'lighter'; const heat = Math.max(0, 1 - q.t / 2.5) * fade; let sd = q.seed; const rnd = () => ((sd = (sd * 9301 + 49297) % 233280) / 233280);
        for (let k = 0; k < 7; k++) { const an = (k / 7) * Math.PI * 2 + rnd(); let px = x, py = y; g.strokeStyle = 'rgba(190,130,255,' + (0.9 * heat).toFixed(3) + ')'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(px, py);
          for (let j = 0; j < 4; j++) { px += Math.cos(an) * (6 + rnd() * 5) * a; py += Math.sin(an) * (1 + rnd() * 1.5) * a; g.lineTo(px, py); } g.stroke(); }
        const gl = g.createRadialGradient(x, y, 0, x, y, W + 10); gl.addColorStop(0, 'rgba(170,110,255,' + (0.35 * heat).toFixed(3) + ')'); gl.addColorStop(1, 'rgba(170,110,255,0)'); g.fillStyle = gl; g.fillRect(x - W - 10, y - 20, (W + 10) * 2, 30);
        g.restore(); if (q.t < 0.05 && RW.fx.burst) RW.fx.burst(q.x, q.y - 2, ['#5a4a6a', '#8a7a9a', '#2a2030'], 18, 220, { life: 0.6 }); }); } catch (e) { /* only a look */ }
    try { g.save(); g.globalCompositeOperation = 'lighter'; const ox = -cam.x, oy = -cam.y;
      if (holding() && !P.dead) { const c = pc(), f = P.face || 1, AA = aimA(), hx = Math.cos(AA) * OUT, hy = Math.sin(AA) * OUT, now = performance.now() / 1000, b = Math.max(beatShow, Math.max(0, Math.sin(now * 7)) ** 6), gr = g.createRadialGradient(c.x + hx + ox, c.y + hy + oy, 0, c.x + hx + ox, c.y + hy + oy, 18 + b * 30); gr.addColorStop(0, 'rgba(' + RED + ',' + (0.4 + b * 0.55) + ')');   /* (Caleb) the heart glows more */ gr.addColorStop(1, 'rgba(' + RED + ',0)'); g.fillStyle = gr; g.fillRect(c.x + hx + ox - 50, c.y + hy + oy - 50, 100, 100); if (RW.fx.light) RW.fx.light(c.x + hx, c.y + hy, 0.55 + b * 0.7, 0.1, 0.2);
        // (Caleb 2026-12-19: more grand) a slow ring of runes turning round the shield, always
        { const sx0 = c.x + hx + ox, sy0 = c.y + hy + oy; g.strokeStyle = 'rgba(' + VIO + ',' + (0.35 + b * 0.3) + ')'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(sx0, sy0, 16, 30, AA, 0, Math.PI * 2); g.stroke();
          for (let i = 0; i < 6; i++) { const an = now * 0.9 + i * 1.047, lx = Math.cos(an) * 16, ly = Math.sin(an) * 30, rx = sx0 + lx * Math.cos(AA) - ly * Math.sin(AA), ry = sy0 + lx * Math.sin(AA) + ly * Math.cos(AA); g.fillStyle = 'rgba(230,210,255,' + (0.55 + 0.4 * Math.sin(now * 3 + i)) + ')'; GLY[i % GLY.length].forEach(([gx2, gy2]) => g.fillRect(Math.round(rx) - 1 + gx2, Math.round(ry) - 2 + gy2, 1, 1)); } }   /* (Caleb) runes orbit it */
        // (Caleb 2026-12-20) the heart beats visibly: red veins light up out from it with each beat
        { const vx0 = c.x + hx + ox, vy0 = c.y + hy + oy; g.strokeStyle = 'rgba(255,70,110,' + (0.25 + b * 0.65).toFixed(3) + ')'; g.lineWidth = 1 + b; g.lineCap = 'round';
          for (let v = 0; v < 6; v++) { const va = AA + Math.PI / 2 + (v - 2.5) * 0.5 + (v % 2 ? 0.15 : -0.15), L1 = 7 + b * 5, L2 = 12 + b * 6; g.beginPath(); g.moveTo(vx0, vy0); g.lineTo(vx0 + Math.cos(va) * L1 * 0.6, vy0 + Math.sin(va) * L1); g.lineTo(vx0 + Math.cos(va + 0.3) * L2 * 0.6, vy0 + Math.sin(va + 0.3) * L2); g.stroke(); }
          const hb = g.createRadialGradient(vx0, vy0, 0, vx0, vy0, 6 + b * 10); hb.addColorStop(0, 'rgba(255,120,150,' + (0.4 + b * 0.5).toFixed(3) + ')'); hb.addColorStop(1, 'rgba(255,60,90,0)'); g.fillStyle = hb; g.fillRect(vx0 - 20, vy0 - 20, 40, 40); }
        // while the heart pulses: a huge ghost of the shield stands in front of you, with a dome of light behind it
        if (pulseHeld > 0) { const k2 = Math.min(1, pulseHeld / 0.3), gx = c.x + Math.cos(AA) * 34 + ox, gy = c.y + Math.sin(AA) * 34 + oy - 6, G2 = 3.2 + 0.15 * b, fA = Math.cos(AA) >= 0 ? 1 : -1, pic = PIC[fA][Math.min(3, Math.round(b * 3))];
          const dg = g.createRadialGradient(c.x + ox, c.y + oy, 10, c.x + ox, c.y + oy, 58); dg.addColorStop(0, 'rgba(' + VIO + ',0)'); dg.addColorStop(0.8, 'rgba(' + VIO + ',' + 0.12 * k2 + ')'); dg.addColorStop(0.97, 'rgba(255,230,240,' + 0.35 * k2 + ')'); dg.addColorStop(1, 'rgba(' + VIO + ',0)'); g.fillStyle = dg; g.beginPath(); g.arc(c.x + ox, c.y + oy, 58, Math.PI, 0); g.lineTo(c.x + ox + 58, P.y + P.h + oy); g.lineTo(c.x + ox - 58, P.y + P.h + oy); g.closePath(); g.fill();
          g.globalAlpha = 0.38 * k2 * (0.8 + 0.2 * b); g.imageSmoothingEnabled = false; g.save(); g.translate(gx, gy); g.rotate(fA > 0 ? AA : AA - Math.PI); g.drawImage(pic, -17 * G2, -17 * G2, 34 * G2, 34 * G2); g.restore(); g.globalAlpha = 1;
          g.strokeStyle = 'rgba(' + RED + ',' + 0.5 * k2 + ')'; g.lineWidth = 2; g.beginPath(); g.ellipse(gx, gy, 30, 54, AA, 0, Math.PI * 2); g.stroke(); }
      }
      GHOSTS.forEach((q) => { const fA = Math.cos(q.a) >= 0 ? 1 : -1, pic = PIC[fA][2], G4 = 1.5; g.save(); g.globalAlpha = 0.35 * (1 - q.t / 0.35); g.imageSmoothingEnabled = false; g.translate(q.x + Math.cos(q.a) * 20 + ox, q.y + Math.sin(q.a) * 20 + oy); g.rotate(fA > 0 ? q.a : q.a - Math.PI); g.drawImage(pic, -17 * G4, -17 * G4, 34 * G4, 34 * G4); g.restore(); });   // (Caleb) a trail of ghost shields
      FX.forEach((q) => { g.save(); g.beginPath(); g.rect(q.x + ox - 400, q.floor + oy - 800, 800, 800); g.clip();   // above the floor you stood on
        if (q.k === 'bash') { const a = q.t / 0.4, k = 1 - a, a0 = (q.a != null ? q.a : (q.f > 0 ? 0 : Math.PI)) - 1.15, a1 = a0 + 2.3;
          { const G3 = 1.4 + a * 0.9, QA = q.a != null ? q.a : (q.f > 0 ? 0 : Math.PI), pic = PIC[q.f][3]; g.globalAlpha = 0.4 * k; g.imageSmoothingEnabled = false; g.save(); g.translate(q.x + ox + Math.cos(QA) * a * 50, q.y + oy + Math.sin(QA) * a * 50); g.rotate(q.f > 0 ? QA : QA - Math.PI); g.drawImage(pic, -17 * G3, -17 * G3, 34 * G3, 34 * G3); g.restore(); g.globalAlpha = 1; }   /* (Caleb: more grand) a giant ghost of the shield slams forward */
          for (let L = 0; L < 2; L++) { const rr = 14 + a * (60 + L * 20), gr = g.createRadialGradient(q.x + ox, q.y + oy, rr * 0.6, q.x + ox, q.y + oy, rr + 6); gr.addColorStop(0, 'rgba(' + VIO + ',0)'); gr.addColorStop(0.8, 'rgba(' + VIO + ',' + 0.18 * k + ')'); gr.addColorStop(0.95, 'rgba(255,255,255,' + 0.22 * k + ')');   /* (Caleb) softer and smaller: aimed up these were big white lines */ gr.addColorStop(1, 'rgba(' + VIO + ',0)');
            g.fillStyle = gr; g.beginPath(); g.moveTo(q.x + ox, q.y + oy); g.arc(q.x + ox, q.y + oy, rr + 6, a0, a1); g.closePath(); g.fill();   /* (Caleb: less bland) a glowing wedge of force */
            g.strokeStyle = L ? 'rgba(' + VIO + ',' + k + ')' : '#ffffff'; g.globalAlpha = L ? 1 : k; g.lineWidth = 4 - L; g.beginPath(); for (let i = 0; i <= 30; i++) { const an = a0 + (a1 - a0) * i / 30, r2 = rr + Math.sin(an * 9 + q.t * 30 + L) * 2; const X = q.x + ox + Math.cos(an) * r2, Y = q.y + oy + Math.sin(an) * r2; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); } g.stroke(); g.globalAlpha = 1; } }
        else { /* (Caleb 2026-12-20) the pulse is a clear ripple now (RW.v4ripple, made in pulse()) */ }
        g.restore(); });
      g.restore(); } catch (e) { /* only a look */ }
    return r;
  };
  RW.v4aegis = { give() { P.add(ID, 1); RW.ui && RW.ui.dirty && RW.ui.dirty(); RW.ui && RW.ui.toast && RW.ui.toast('The Abyssal Aegis: left click to bash, right click to ground slam; bash just before a hit for a perfect block.'); }, ID };
})(window.RW);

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
  const ID = 'v4_aegis', TS = RW.TILE || 16, BASH_DMG = 520 /* (Caleb 2026-12-20) 2x */, PULSE_DMG = 240, VIO = '170,110,255', RED = RW.v4aegisArt ? '255,110,30' : '255,60,90';
  R.item({ id: ID, name: 'The Abyssal Aegis', kind: 'weapon', stack: 1, power: 1, dmg: BASH_DMG, spd: 0.5, knock: 10, reach: 30, tier: 'legend', v4own: true, v3glowc: '#ff7a20', icon: { s: 'shield', a: '#3a2260', b: '#ff7a20' },
    desc: 'Legendary shield. Left click: blast forward, carrying enemies with you; smash them into a wall for double damage (2 s wait). Hold right click: leap up and slam down; purple stone spikes burst out and stand as walls (4 to 15 s wait). Hits from the front do half damage while you hold it.' });
  // ---------------- the picture: 4 beats x 2 facings ----------------
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.ctx = c.getContext('2d'); return c; };
  // (Caleb 2026-12-20) v3: tall oval of dark purple stone, 12 medium spikes all round (red-hot on a bash), a real heart beating in the middle
  const AG = (() => {
  const W = 64, H = 80, CX = 32, CY = 40, RX = 17, RY = 26;
  const hsh = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
  const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  // the heart, in its own coordinates (x right, y down), about 16 wide and 22 tall
  function heartPart(x, y) {
    const seg = (ax, ay, bx, by, r) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))), qx = ax + dx * t - x, qy = ay + dy * t - y; return Math.hypot(qx, qy) <= r; };
    // vessels on top
    if (seg(0.5, -5, 0, -10, 2.4) || seg(0, -10, 2.5, -13, 2.3) || seg(2.5, -13, 6, -13, 2.1) || seg(6, -13, 8, -10.5, 1.9) || seg(1.5, -12.5, 1, -15.5, 1) || seg(3.6, -13.4, 3.8, -16, 1) || seg(5.4, -13.2, 6, -15.6, 1)) return 'aorta';   /* the arch with its three branches */
    if (seg(-1.5, -5, -4.5, -10, 1.9) || seg(-4.5, -10, -6.8, -10.8, 1.5)) return 'pulm';
    if (seg(5, -5, 5.6, -11.5, 1.5)) return 'cava';
    // the atria
    if (Math.hypot(x - 4.2, y + 3.6) <= 3.6) return 'ra';
    if (Math.hypot(x + 3.6, y + 3.8) <= 3.2) return 'la';
    // the body: a rounded cone, apex at the bottom left
    const a = -0.38, u = x * Math.cos(a) - (y - 2.5) * Math.sin(a), v = x * Math.sin(a) + (y - 2.5) * Math.cos(a);
    const rx = 7.2 * (v > 0 ? 1 - 0.55 * Math.min(1, v / 8.5) : 1), ry = v > 0 ? 8.6 : 6.2;
    if ((u / rx) ** 2 + (v / ry) ** 2 <= 1) return 'body';
    return null;
  }
  const HC = { body: ['#ff7088', '#e0304c', '#b01c38', '#7a0e24'], ra: ['#f06080', '#c82848', '#981a36', '#6a0c22'], la: ['#e85878', '#c02444', '#901832', '#600a1e'],
    aorta: ['#ffa0b4', '#f06a86', '#c84462', '#8a2a44'], pulm: ['#d870a8', '#b04888', '#86306a', '#5a1a48'], cava: ['#9a5a9a', '#74407a', '#542c5c', '#381a40'] };
  function draw3(beat, face, hot) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), img = g.createImageData(W, H), D = img.data;
    const put = (x, y, col, a) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const k = (y * W + x) * 4, A = a == null ? 1 : a, cc = typeof col === 'string' ? rgb(col) : col;
      D[k] = D[k] * (1 - A) + cc[0] * A; D[k + 1] = D[k + 1] * (1 - A) + cc[1] * A; D[k + 2] = D[k + 2] * (1 - A) + cc[2] * A; D[k + 3] = Math.min(255, D[k + 3] + 255 * A); };
    const sx = 0.78;   // turned a little: the face is squashed sideways
    // the thick back edge, showing on the far side
    for (let y = -RY; y <= RY; y++) { const half = RX * Math.sqrt(Math.max(0, 1 - (y / RY) ** 2)); for (let k = 1; k <= 4; k++) put(CX - face * (half * sx + k), CY + y, k === 4 ? '#08050c' : k === 1 ? '#2a1a40' : '#160e24'); }
    // 12 spikes all round, behind the rim
    for (let i = 0; i < 12; i++) { const an = -Math.PI / 2 + i / 12 * Math.PI * 2, bx = RX * Math.cos(an) * sx, by = RY * Math.sin(an); let nx = Math.cos(an) / (RX * sx), ny = Math.sin(an) / RY; const nl = Math.hypot(nx, ny); nx /= nl; ny /= nl;
      const L = 6, Wb = 2.6, tx = -ny, ty = nx;   /* in screen pixels: 12 thick spikes, one straight up and one straight down */
      for (let yy = -L - 4; yy <= L + 4; yy++) for (let xx = -L - 4; xx <= L + 4; xx++) { const rx = xx, ry = yy, along = rx * nx + ry * ny, across = rx * tx + ry * ty;
        if (along < -2 || along > L) continue; const wd = Wb * (1 - Math.max(0, along) / L); if (Math.abs(across) > wd + 0.2) continue;
        const kk = Math.max(0, along) / L, litSide = (across * (ty >= 0 ? 1 : -1)) * face < 0, edge = Math.abs(across) > wd - 1;
        let col; if (hot) col = kk > 0.72 ? '#ffe0e8' : kk > 0.4 ? '#ff5070' : litSide ? '#e02848' : '#a01430';
        else col = kk > 0.78 ? '#c8b4f0' : edge ? (litSide ? '#8a6ac8' : '#120a1e') : litSide ? '#4e3282' : '#2a1846';
        put(CX + bx + xx, CY + by + yy, col); } }
    // the face: stone lit from the top left, a rim of blocks with faint runes, a few cracks
    for (let y = -RY; y <= RY; y++) for (let xs = -RX; xs <= RX; xs++) { const x = xs / sx; if (Math.abs(x) > RX + 1) continue; const d = Math.hypot(x / RX, y / RY); if (d > 1.0) continue;
      const lit = (-x * face * 0.5 - y * 0.7) / RY, n = hsh(Math.floor(x / 2), Math.floor(y / 2)) * 0.25 + hsh(x | 0, y) * 0.1;
      let col;
      if (d > 0.955) col = '#0c0814';
      else if (d > 0.84) { const blk = Math.floor((Math.atan2(y / RY, x / RX) + Math.PI) / (Math.PI * 2) * 20), sh = (blk % 2 ? 0.08 : 0) + lit * 0.35 + n; col = sh > 0.32 ? '#5a3a8a' : sh > 0.16 ? '#4a2a78' : '#3a2064'; if (d > 0.93 && lit > 0.1) col = '#8a6ac8'; }
      else if (d > 0.8) col = '#140c22';
      else { const sh = lit * 0.45 + n; col = sh > 0.34 ? '#3e2468' : sh > 0.18 ? '#301c54' : sh > 0.02 ? '#26164a' : '#1c1038'; }
      put(CX + xs, CY + y, col); }
    // runes in the rim (faint)
    const GLY = [[[0, 0], [0, 1], [1, 1], [0, 2]], [[1, 0], [0, 1], [1, 1], [1, 2]], [[0, 0], [1, 0], [0, 1], [0, 2]], [[0, 0], [1, 1], [0, 2]]];
    for (let i = 0; i < 10; i++) { const an = i / 10 * Math.PI * 2 + 0.3, rx = Math.cos(an) * RX * 0.9 * sx, ry = Math.sin(an) * RY * 0.9; GLY[i % 4].forEach(([u, v]) => put(CX + rx + u - 0.5, CY + ry + v - 1, '#a88ae0', 0.55 + beat * 0.3)); }
    // cracks through the stone, glowing red inside with the beat
    [[[-9, -14], [-6, -10], [-7, -6], [-4, -3]], [[8, 12], [5, 9], [6, 5], [3, 3]], [[-10, 10], [-6, 8], [-5, 4]], [[9, -12], [6, -9], [4, -6]], [[0, 17], [1, 13], [-1, 9]]].forEach((pts) => {
      for (let s = 0; s < pts.length - 1; s++) { const [ax, ay] = pts[s], [bx, by] = pts[s + 1], L = Math.ceil(Math.hypot(bx - ax, by - ay)) * 2; for (let k = 0; k <= L; k++) { const x = ax + (bx - ax) * k / L, y = ay + (by - ay) * k / L; put(CX + x * sx, CY + y, '#0a0610'); put(CX + x * sx, CY + y, '#ff3050', 0.15 + beat * 0.55); } } });
    // veins from the heart out into the stone
    [[0.3, 1], [1.2, 1], [2.3, 0.8], [3.3, 1], [4.2, 0.9], [5.4, 1]].forEach(([an, len]) => { let x = Math.cos(an) * 6, y = Math.sin(an) * 8, a = an; for (let q = 0; q < 14 * len; q++) { a += (hsh(q, an * 10) - 0.5) * 0.6; x += Math.cos(a) * 0.8; y += Math.sin(a) * 0.8; if (Math.hypot(x / RX, y / RY) > 0.78) break; put(CX + x * sx, CY + y, '#b01838', (0.3 + beat * 0.6) * (1 - q / (16 * len))); } });
    // the heart, beating: it swells a little and brightens
    const k = 0.82 + beat * 0.12, hsx = 0.9;
    for (let y = -16; y <= 14; y++) for (let x = -12; x <= 12; x++) { const part = heartPart(x * face / k / hsx * hsx, y / k); }
    for (let py = -18; py <= 16; py++) for (let pxx = -12; pxx <= 12; pxx++) { const hx = (pxx / hsx) / k * face, hy = (py - 1) / k, part = heartPart(hx, hy); if (!part) continue;
      const out = !heartPart(hx + 1 / k / hsx, hy) || !heartPart(hx - 1 / k / hsx, hy) || !heartPart(hx, hy + 1 / k) || !heartPart(hx, hy - 1 / k);
      const pal = HC[part], lit = -hx * 0.09 - hy * 0.07 + hsh(Math.floor(hx), Math.floor(hy)) * 0.18 + beat * 0.25;
      let col = out ? '#30060e' : lit > 0.55 ? pal[0] : lit > 0.15 ? pal[1] : lit > -0.3 ? pal[2] : pal[3];
      if (!out && part === 'body' && Math.abs((hx - 0.5) - (hy - 1) * -0.28) < 0.5 && hy > -1 && hy < 9) col = '#6a0a1e';   /* the groove between the two sides */
      if (!out && Math.hypot(hx + 2.5, hy + 0.5) < 1.1 && part === 'body') col = '#ffe0e8';                                     /* shine */
      put(CX + pxx, CY + py, col); }
    g.putImageData(img, 0, 0); return c; }
  return { draw3, W, H }; })();
  const ART = RW.v4aegisArt;   /* (this site, Caleb 2026-12-22: "redo it", then "the molten rock shield but more lava") the new picture, v4aegisart.js; the old one is only a fallback */
  function draw(beat, face, hot) { const S = 80, c = mk(S, S), art = ART ? ART.draw(4, beat, face, hot, 0.9) : AG.draw3(beat, face, hot); c.ctx.drawImage(art, Math.round((S - art.width) / 2), Math.round((S - art.height) / 2)); c.__noHD = true; return c; }   /* square, so every place that draws it keeps working */
  const PIC = { 1: [0, 0.33, 0.66, 1].map((b) => draw(b, 1)), '-1': [0, 0.33, 0.66, 1].map((b) => draw(b, -1)) };
  const HOTPIC = { 1: [0, 0.33, 0.66, 1].map((b) => draw(b, 1, true)), '-1': [0, 0.33, 0.66, 1].map((b) => draw(b, -1, true)) };   /* (Caleb) the spikes glow red on a bash */
  const NAT = {}, native = (hh, f, hot, b, fl) => { const k = Math.round(hh * 2) + '|' + f + '|' + (hot ? 1 : 0) + '|' + b + '|' + fl; return NAT[k] || (NAT[k] = ART.draw(4, b / 7, f, hot, hh * 2.75 / 88, fl / 16)); };   /* drawn at the very size it is shown, so no pixel is squashed */
  const ICON = (() => { const c = mk(16, 16); c.ctx.imageSmoothingEnabled = true; c.ctx.drawImage(PIC[1][2], 8, 0, 64, 80, 2, 0, 12.8, 16); c.__noHD = true; return c; })();
  const baseIcon = A.icon; A.icon = function (id) { if (id === ID) return ICON; return baseIcon.apply(this, arguments); }; if (A.icons) A.icons[ID] = ICON;
  const holding = () => { const h = P.held && P.held(); return !!(h && h.id === ID); };
  const pc = () => ({ x: P.x + P.w / 2, y: P.y + P.h / 2 });
  // (Caleb 2026-12-20: why can't you aim the shield) the shield turns to the mouse: drawn, bash, pulse and ghost all follow it
  const OUT = 30;   // (Caleb 2026-12-20: my character is invisible) the shield is held well out in front, so the hero shows beside it
  const aimA = () => { const c = pc(), m = RW.mouseWorld ? RW.mouseWorld() : null; return m ? Math.atan2(m.y - c.y, m.x - c.x) : ((P.face || 1) > 0 ? 0 : Math.PI); };
  const foes = () => (E.enemies || []).filter((e) => !e.dead && !e.friendly && !e.dummy).concat(E.boss && !E.boss.dead ? [E.boss] : []);
  const boxOf = (e, qx, qy) => (e.hitbox ? e.hitbox(qx, qy) : e)   /* (this site) a long body answers for the point asked about */, ctr = (e, qx, qy) => { const b = boxOf(e, qx, qy); return { x: b.x + b.w / 2, y: b.y + b.h / 2, r: Math.max(b.w, b.h) / 2 }; };
  const big = (e) => e === E.boss || e.isBoss || e.w * e.h > 900;
  function hurt(e, d, kn) { const c = Math.random() < 0.08, n = Math.round(d * (P.dmgMul ? P.dmgMul() : 1) * (c ? 1.8 : 1) * (0.9 + Math.random() * 0.2)); E.damage(e, n, Math.sign(ctr(e).x - pc().x) || 1, kn || 4, c, '#e0a0ff'); }
  // ---------------- sounds ----------------
  const AU = RW.audio;
  function snd(n) { try { if (!AU || !AU.ctx || AU.muted) return; if (RW.v4heavy && RW.v4heavy.play('shield', n)) return;   /* (this site, Caleb 2026-12-21) heavy, world-ending sounds, not bright tinkling */ const C = AU.ctx, t = C.currentTime, out = (RW.v4heavy && RW.v4heavy.bus()) || AU.sfxGain || AU.master; const env = (node, v, d, att) => { const g = C.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (att || 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); node.connect(g); g.connect(out); };
      if (n === 'bash') { const s = C.createBufferSource(); s.buffer = AU.noiseBuf; const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; s.connect(f); env(f, 0.25, 0.3); s.start(t); s.stop(t + 0.32); const o = C.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.25); env(o, 0.15, 0.3); o.start(t); o.stop(t + 0.32); const o2 = C.createOscillator(); o2.frequency.value = 660; env(o2, 0.02, 0.6); o2.start(t); o2.stop(t + 0.62); }
      if (n === 'beat') [0, 0.14].forEach((d, i) => { const o = C.createOscillator(), g = C.createGain(), t0 = t + d; o.type = 'sine'; o.frequency.setValueAtTime(i ? 55 : 66, t0); o.frequency.exponentialRampToValueAtTime(36, t0 + 0.14); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(i ? 0.22 : 0.34, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);   /* (Caleb 2026-12-19) louder */ o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + 0.22); });
    } catch (e) { /* only a sound */ } }
  // (Caleb 2026-12-21) heavy sound layers from v4heavy, with an optional delay in seconds
  const hv = (n, dl, ...a) => { try { const H = RW.v4heavy; if (!H || !AU || !AU.ctx || AU.muted || !AU.noiseBuf) return; const C = AU.ctx; H.L[n](C, C.currentTime + (dl || 0), H.out(), ...a); } catch (e) { /* only a sound */ } };
  // ---------------- left click: the bash ----------------
  const FX = [], CRATERS = [], GHOSTS = []; let bashAt = -9, ghostT = 0, slam = null, slamCd = 0, slamW = 1.2, perfectT = 0; let dash = null, bashCd = 0, pulseT = 0, pulseHeld = 0, pulseCd = 0, beatShow = 0, beatPh = 0, beatLast = 0;
  const baseSwing = P.startSwing;
  P.startSwing = function () {
    if (!holding()) return baseSwing.apply(this, arguments);
    if (RW.v4ag) { if (RW.v4ag.busy) return; const now = performance.now() / 1000; if (RW.v4ag.blast()) { bashAt = now; P.swingT = 0.3; P.swingDur = 0.3; P.swingHit = new Set([...foes()]); } else if (bashCd <= 0 && RW.v4ag.wait > 0) { bashCd = 0.8; bashAt = now; snd('bash'); hv('grind', 0, 0.7, 0.3); }   /* (this site, Caleb 12-22) while the blast waits, a click still raises the shield, so the perfect block works as before */ return; }
    if (bashCd > 0) return; bashCd = 0.55; const A0 = aimA(), ux = Math.cos(A0), uy = Math.sin(A0), f = ux >= 0 ? 1 : -1, c = pc(); P.face = f;
    P.vx = ux * 880; dash = { ux, uy, t: 0.38 }; P.v4dashUntil = performance.now() + 400;   /* (Caleb) carries further */ bashAt = performance.now() / 1000; ghostT = 0.42;   /* (Caleb 2026-12-20) much further: held at speed for a moment (faster would skip the collision checks) */   /* (Caleb 2026-12-20) 1.5x as far */ if (uy < -0.3) P.vy = Math.min(P.vy || 0, uy * 560); else if (uy > 0.3) P.vy = Math.max(P.vy || 0, uy * 420); P.swingT = 0.3; P.swingDur = 0.3; P.swingHit = new Set([...foes()]);   /* the bash does its own hits */ snd('bash'); RW.fx.shake && RW.fx.shake(3, 0.2);
    FX.push({ k: 'bash', t: 0, x: c.x + ux * 14, y: c.y + uy * 14, f, a: A0, floor: P.y + P.h });
    if (RW.v4ripple) { RW.v4ripple(c.x + ux * 14, c.y + uy * 14, { shape: 'cone', a: A0, r: 90, d: 0.45, bend: false, push: true, power: 360, w: 0.7 });   /* (Caleb) no screen-bend: it tore into white lines when aimed up */ RW.v4ripple(c.x + ux * 40, P.y + P.h, { shape: 'floor', r: 50, d: 0.5, dust: true, bend: false, w: 0.6 }); }   // (Caleb 2026-12-20) a cone of ripple forward, dust, enemies pushed
    if (uy > -0.5) CRATERS.push({ x: c.x + ux * 40, y: P.y + P.h, t: 0, f, seed: Math.random() * 99 }); if (CRATERS.length > 6) CRATERS.shift();   // (Caleb 2026-12-19) the bash leaves a crater
    setTimeout(() => { const c2 = pc(); foes().forEach((e) => { const q = ctr(e, c2.x, c2.y), rx = q.x - c2.x, ry = q.y - c2.y, along = rx * ux + ry * uy, across = Math.abs(rx * uy - ry * ux); if (along > -8 && along < 140 + q.r && across < 48 + q.r) { hurt(e, BASH_DMG, 10); if (!big(e)) e.__stun = 1.2; RW.fx.text && RW.fx.text(q.x, q.y - 18, 'STUNNED', '#ffd0e0');   /* (Caleb) the bash stuns */ if (!big(e)) { e.vx = ux * 520; e.vy = uy * 520 - 200; } RW.fx.burst && RW.fx.burst(q.x, q.y, ['#e0ccff', '#a070ff', '#ffffff'], 14, 200, { add: true, kind: 'spark', life: 0.4 }); } }); }, 90);
  };
  { const bUE = E.updateEnemies; if (bUE && !E.__v4stunWrap) E.__v4stunWrap = 1, E.updateEnemies = function (dt) {   /* (this site) shared with the bow, wrapped once */ const L = E.enemies || [], out = []; for (let i = L.length - 1; i >= 0; i--) { const e = L[i]; if (e && e.__stun > 0 && !e.dead) { e.__stun -= dt || 0.016; e.vx = 0; out.push(e); L.splice(i, 1); } }
      try { return bUE.apply(this, arguments); } finally { out.forEach((e) => { if (!L.includes(e)) L.push(e); }); } }; }
  // (Caleb 2026-12-20) the slam: hold right click to charge (2 s) a leap of 8 to 30 blocks (or up to 5 blocks below a roof);
  // from the air it dives straight down; it lands harder the further you fall, the ground cracking in a wide circle
  let slamHold = 0; const CHARGE = 3.5;   /* (this site, Caleb 12-22 15:04) seconds for a full charge: longer, and much stronger */
  function roofRoom(maxB) { const tx = Math.floor((P.x + P.w / 2) / TS); let ty = Math.floor(P.y / TS) - 1, n = 0; while (n < maxB + 6 && !(WD.solid && WD.solid(tx, ty))) { ty--; n++; } return n; }
  let SHOCK = null;
  function landSlam(x, fy, fall, ck) { const k = Math.min(1.8, 0.6 + fall / 320), mx = P.maxHp ? P.maxHp() : 100, cs = RW.v4ag ? 1 + 4 * Math.max(ck, Math.min(1, fall / (45 * TS))) : 1 + 3 * Math.min(1, fall / (45 * TS));   /* (Caleb 12-22: way bigger) a full charge makes the full crater, even under a low roof */   /* (Caleb 23:57) the crater grows with the height, up to 4x */
    snd('beat'); snd('bash'); hv('worldEnd', 0, 1.2); hv('quake', 0.05, 1.1); hv('crackLow', 0.12, 1);   /* (Caleb 12:47) an earthquake, world-ending */ slamFX(x, fy, cs, k);   /* (Caleb) deeper landing, and pillars, red cracks, heartbeat rings, hanging dust */ RW.fx.shake && RW.fx.shake(22 * k + 12, 0.9);   /* (Caleb 15:02) much more screen shake */ RW.fx.flashA = Math.max(RW.fx.flashA || 0, 0.35); RW.fx.flashC = RW.v4ag ? '#ff7a20' : '#ffb0c0'; beatShow = 1; if (RW.v4ag) RW.v4ag.spikes(x, fy, ck);
    P.hp = Math.min(mx, P.hp + mx * 0.1); RW.fx.text && RW.fx.text(x, fy - P.h - 8, '+' + Math.round(mx * 0.1), '#7ae07a');
    if (RW.v4ag) RW.v4ag.shock(x, fy, ck); else if (RW.v4ripple) { RW.v4ripple(x, fy, { shape: 'floor', r: 260 * k, d: 0.8, dust: true, rocks: true, bend: true, push: true, power: 520 }); RW.v4ripple(x, fy - 20, { r: 150 * k, d: 0.6, bend: true }); RW.v4ripple(x, fy, { shape: 'floor', r: 120 * k, d: 0.45, bend: false, w: 1.4 }); }
    CRATERS.push({ x, y: fy, t: 0, f: 1, seed: Math.random() * 99, big: k * cs }); if (CRATERS.length > 6) CRATERS.shift();
    if (RW.fx.debris) { RW.fx.debris(x - 20 * cs, fy - 4, ['#5a5560', '#3a3640', '#8a8490'], Math.round(14 * cs)); RW.fx.debris(x + 20 * cs, fy - 4, ['#5a5560', '#3a3640', '#8a8490'], Math.round(14 * cs)); }   /* rocks fly out of the crater */
    if (!RW.v4ag) SHOCK = { x, y: fy, t: 0, k: cs };   /* a shockwave across the whole screen */ setTimeout(() => { try { pulse(!!RW.v4ag); } catch (e) { /* */ } }, 120);   /* the heart pulses */
    FX.push({ k: 'slam', t: 0, x, y: fy - 4, floor: fy });
    foes().forEach((e) => { const q = ctr(e, x, fy), d = Math.hypot(q.x - x, q.y - fy); if (d < 140 * k * Math.sqrt(cs) + q.r) { hurt(e, RW.v4ag ? 2500 + 78000 * ck ** 1.5 : Math.round(PULSE_DMG * 6 * k), 12); if (!big(e) && !e.dummy && !e.harmless) { if (RW.v4ag) RW.v4ag.toss(e, (Math.sign(q.x - x) || 1) * 40, -300 - 160 * ck); else e.vy = -520 - 180 * k; e.__stun = Math.max(e.__stun || 0, 2); RW.fx.text && RW.fx.text(q.x, q.y - 16, 'STUNNED', '#ffd0e0'); } } }); }   /* 2x damage; enemies launched upward and stunned 2 s */
  // ---------------- hold right click: the heart pulses ----------------
  function pulse(quiet) { const c = pc(), mx = P.maxHp ? P.maxHp() : 100; P.hp = Math.min(mx, P.hp + mx * 0.05); RW.fx.text && RW.fx.text(c.x, P.y - 8, '+' + Math.round(mx * 0.05), '#7ae07a'); snd('beat'); beatShow = 1; const PA = aimA(); if (RW.v4ripple && !quiet) RW.v4ripple(c.x + Math.cos(PA) * 10, c.y + Math.sin(PA) * 10, { r: 120, d: 0.55, bend: false, w: 0.75 });   /* (Caleb) no screen-bend: aimed up it tore into white lines */ FX.push({ k: 'pulse', t: 0, x: c.x + Math.cos(PA) * 10, y: c.y + Math.sin(PA) * 10, hit: new Set(), floor: P.y + P.h }); }
  const baseActions = P.actions;
  P.actions = function (dt) {
    const I = RW.input, blocked = RW.ui && RW.ui.blocking && RW.ui.blocking(); bashCd -= dt; if (RW.v4noCd && bashCd > 1) bashCd = 0;   /* arena: long waits cleared, click cooldowns kept */ pulseCd -= dt; if (RW.v4noCd && pulseCd > 1) pulseCd = 0;   /* arena: long waits cleared, click cooldowns kept */ beatShow = Math.max(0, beatShow - dt * 3);
    if (holding() && !P.dead && !blocked) { try { P.face = Math.cos(aimA()) >= 0 ? 1 : -1; } catch (e) { /* */ } }
    // (Caleb 2026-12-20) right click: GROUND SLAM. Leap up, then slam down: a huge clear shockwave along the floor (big rings),
    // enemies hurt and thrown back, rocks and dust, a crater; the heart beats and heals you 10% on landing. 1.2 s before the next.
    if (dash) { dash.t -= dt; if (dash.t <= 0 || P.dead) dash = null; else { P.vx = dash.ux * 880; if (Math.abs(dash.uy) > 0.3) P.vy = dash.uy * (dash.uy < 0 ? 560 : 420); } }
    slamCd -= dt; if (RW.v4noCd && slamCd > 1) slamCd = 0;   /* arena: long waits cleared, click cooldowns kept */ perfectT = Math.max(0, perfectT - dt); if (holding() && RW.v4cue && !ART) RW.v4cue.cool(slamCd, slamW);   /* (this site, 12-22) the new shield isn't greyed out while it waits: its lava cools black and fills up again from the bottom */
    if (holding() && I && I.act && !blocked && !P.dead && I.act('use')) I.__v4eat = true;
    { const rd = holding() && I && I.act && !blocked && !P.dead && I.act('use');
      if (rd && !slam && slamCd <= 0) { if (!P.ground) { slam = { st: 'down', t: 0, y0: P.y }; P.vx = 0; snd('bash'); slamHold = 0; }   /* from the air: straight down */
        else { slamHold += dt; const k = Math.min(1, slamHold / (RW.v4ag ? CHARGE : 2)); RW.v4cue && RW.v4cue.charge(k); P.vx *= 0.8; if (Math.random() < 0.3 + k) { const c = pc(); RW.fx.burst && RW.fx.burst(c.x + (Math.random() - 0.5) * 20, P.y + P.h, ['#ffb0c0', '#a070ff'], 1, 60, { add: true, kind: 'spark', life: 0.4, grav: -200 }); } RW.fx.shake && RW.fx.shake(0.4 + k * 1.6, 0.06); } }
      else if (!rd && slamHold > 0 && !slam && slamCd <= 0 && P.ground) { const k = Math.min(1, slamHold / (RW.v4ag ? CHARGE : 2)); let H = RW.v4ag ? 45 + 115 * k /* (Caleb 14:12) higher */ : 16 + 50 * k;   /* (Caleb 15:02) much higher: 16 to 66 blocks */ const room = roofRoom(H + 5);   /* (Caleb) higher: 10 to 45 blocks; under a roof, up to 5 blocks below it, then down */ if (room < H + 5) H = Math.max(2, room - 5); slam = { st: 'up', t: 0, y0: P.y, ty: P.y - H * TS, k }; snd('bash'); hv('suckLow', 0, 1.2); hv('whooshLow', 0.05, 1.3, 0.7); hv('rumble', 0, 0.6, 1.2);   /* (Caleb) the leap: air torn upward, the ground groaning */ RW.fx.shake && RW.fx.shake(3 + 4 * k, 0.2); slamHold = 0; }
      else if (!rd) slamHold = 0; }   // (Caleb) the leap: 8 to 30 blocks with the charge
    if (slam) { slam.t += dt; ghostT = Math.max(ghostT, 0.05);
      if (slam.st === 'up') { const left = P.y - slam.ty; P.vy = -Math.max(420, Math.min(RW.v4ag ? 4200 : 1400, left * (RW.v4ag ? 12 : 7))); P.vx *= 0.9; if (left < 8 || slam.t > (RW.v4ag ? 2.4 : 1.6) || (slam.t > 0.15 && Math.abs(P.vy) < 1)) { slam.st = 'hang'; slam.ht = 0; P.vy = 0; } }
      if (slam.st === 'hang') { slam.ht += dt; P.vy = Math.min(P.vy, 40); if (slam.ht > (RW.v4ag ? 0.22 : 0.04)) slam.st = 'down'; }   /* (Caleb 23:57) barely a pause: straight into the meteor */
      if (slam.st === 'down' && !slam.roar) { slam.roar = true; hv('fallRoar', 0, 1.4, 0.9); hv('fallRoar', 0.08, 1, 0.8); }   /* (Caleb) a rising roar as it falls */
      if (slam.st === 'down' && RW.fx.shake) RW.fx.shake(2 + Math.min(6, slam.t * 8), 0.06);   /* the world trembles as it falls */
      if (slam.st === 'down') { P.vx = 0; P.vy = 0; slam.dt = (slam.dt || 0) + dt; const step = (RW.v4ag ? Math.min(2600, 520 + 2500 * slam.dt) /* faster and faster, so you see the comet */ : 1900) * dt, below = () => { const fy = P.y + P.h + 1; for (let x = P.x + 2; x <= P.x + P.w - 2; x += 4) if (WD.solid(Math.floor(x / TS), Math.floor(fy / TS))) return true; return WD.solid(Math.floor((P.x + P.w - 2) / TS), Math.floor(fy / TS)); };
        for (let m = 0; m < step; m += 3) { if (below()) { P.ground = true; break; } P.y += Math.min(3, step - m); }   /* moved straight down like a meteor, not left to fall */
        const c = pc(); if (RW.fx.burst) RW.fx.burst(c.x, P.y - 4, ['#fff0c0', '#ffb040', '#ff5020', '#c01010'], 8, 110, { add: true, kind: 'spark', life: 0.35, drag: 0.85 }); if (RW.fx.light) RW.fx.light(c.x, c.y, 1, 0.5, 0.6); slam.trail = (slam.trail || []).concat([[c.x, c.y]]).slice(-14); }
      if (slam.st === 'down' && (P.ground || slam.t > (RW.v4ag ? 7 : 4))) { const c = pc(), fy = P.y + P.h, fall = Math.max(0, fy - slam.y0 - P.h); const sk = slam.k != null ? slam.k : Math.max(0.08, Math.min(0.7, fall / (40 * TS))); slam = null; slamCd = slamW = RW.v4ag ? 4 + 11 * sk : 1.2; landSlam(c.x, fy, fall, sk); } }
    ghostT -= dt; if (ghostT > 0 && !(RW.v4ag && slam) && GHOSTS.length < 40) GHOSTS.push({ x: P.x + P.w / 2, y: P.y + P.h / 2, a: aimA(), t: 0 });   // the ghost-shield trail
    for (let i = GHOSTS.length - 1; i >= 0; i--) { GHOSTS[i].t += dt; if (GHOSTS[i].t > 0.35) GHOSTS.splice(i, 1); }
    for (let i = CRATERS.length - 1; i >= 0; i--) { CRATERS[i].t += dt; if (CRATERS[i].t > 4) CRATERS.splice(i, 1); }
    // the rings move out and hurt what they pass
    for (let i = FX.length - 1; i >= 0; i--) { const f = FX[i]; f.t += dt;
      if (f.k === 'pulse') { const r = 8 + f.t / 0.6 * 150; foes().forEach((e) => { if (f.hit.has(e)) return; const q = ctr(e, f.x, f.y), d = Math.hypot(q.x - f.x, q.y - f.y); if (Math.abs(d - r) < 10 + q.r * 0.5) { f.hit.add(e); hurt(e, PULSE_DMG, 4); } }); if (f.t > 0.6) FX.splice(i, 1); }
      else if (f.t > 0.4) FX.splice(i, 1); }
    return baseActions.apply(this, arguments);
  };
  ['rockSlam', 'cast'].forEach((k) => { const b = P[k]; if (typeof b === 'function') P[k] = function () { if (holding()) return; return b.apply(this, arguments); }; });
  // ---------------- hits from the front do half ----------------
  const baseHurt = P.hurt;
  P.hurt = function (d, dir, src) {
    if (holding() && !P.dead && performance.now() / 1000 - bashAt < 0.5 /* (Caleb 2026-12-21 15:50) easier: 0.5 s (was 0.3) */ && (!dir || Math.sign(dir) === -(P.face || 1))) {   // (Caleb 2026-12-20) a perfect block: no damage, and a counter
      const c = pc(), f = P.face || 1; perfectT = 0.4; snd('bash'); hv('gong', 0, 0.9, 44);   /* (Caleb 12:47) a metal gong when you block */ RW.fx.shake && RW.fx.shake(5, 0.25); RW.fx.flashA = Math.max(RW.fx.flashA || 0, 0.4); RW.fx.flashC = '#ffffff';
      RW.fx.text && RW.fx.text(c.x, P.y - 12, 'PERFECT BLOCK', '#ffd0e0', true); RW.fx.burst && RW.fx.burst(c.x + f * 16, c.y, ['#ffffff', '#ffb0c0', '#a070ff'], 40, 260, { add: true, kind: 'spark', life: 0.45 });
      if (RW.v4ripple) RW.v4ripple(c.x + f * 16, c.y, { shape: 'cone', a: f > 0 ? 0 : Math.PI, r: 140, d: 0.5, bend: true, push: true, power: 600 });
      foes().forEach((e) => { const q = ctr(e), dx = (q.x - c.x) * f; if (dx > -10 && dx < 120 + q.r && Math.abs(q.y - c.y) < 60 + q.r) hurt(e, BASH_DMG * 2, 14); }); return; }
    if (holding() && !P.dead && dir && Math.sign(dir) === -(P.face || 1)) { const c0 = pc(); hv('gong', 0, 0.5, 52);   /* a metal gong when it takes a hit */ RW.fx.flashA = Math.max(RW.fx.flashA || 0, 0.15); RW.fx.flashC = '#ffd0e0'; RW.fx.burst && RW.fx.burst(c0.x + (P.face || 1) * 14, c0.y, ['#ffffff', '#ffd0e0', '#a070ff'], 18, 200, { add: true, kind: 'spark', life: 0.35 });   /* (Caleb) a block: sparks and a flash */ arguments[0] = Math.round(d * 0.5); const c = pc(); RW.fx.burst && RW.fx.burst(c.x + (P.face || 1) * 12, c.y, ['#a070ff', '#ffffff'], 6, 120, { add: true, kind: 'spark', life: 0.25 }); } return baseHurt.apply(this, arguments); };
  // ---------------- drawing ----------------
  const baseDP = E.drawPlayer;
  E.drawPlayer = function (g, cam, p, look, opts) {
    if (p !== P || !holding()) return baseDP.apply(this, arguments);
    const r = baseDP.call(this, g, cam, p, look, Object.assign({}, opts || {}, { item: null }));
    try { const c = pc(), now = performance.now() / 1000, mx = P.maxHp ? P.maxHp() : 100, hurtK = 1 - Math.max(0, Math.min(1, (P.hp || 0) / mx));
      beatPh += Math.min(0.1, now - (beatLast || now)) * (6.3 + hurtK * 9); beatLast = now;   /* (Caleb) the heart beats faster the more you're hurt */
      const b = Math.max(beatShow, Math.max(0, Math.sin(beatPh)) ** 6), hot = now - bashAt < 0.6, heroH = P.h * (P.scale ? P.scale() : 1), D = heroH * 2.5 / 0.875;   /* 2.5 heroes tall, spikes included */
      const A1 = RW.v4ag && slam && slam.st !== 'up' ? Math.PI / 2 : aimA(), f1 = Math.cos(A1) >= 0 ? 1 : -1, fr1 = (hot ? HOTPIC : PIC)[f1][Math.min(3, Math.round(b * 3))]; g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(c.x + Math.cos(A1) * OUT - cam.x), Math.round(c.y + Math.sin(A1) * (A1 === Math.PI / 2 && slam ? 16 : OUT) - cam.y + 1)); g.rotate(f1 > 0 ? A1 : A1 - Math.PI);
      if (hot) { g.shadowColor = 'rgba(255,40,70,' + (0.9 * (1 - (now - bashAt) / 0.6)) + ')'; g.shadowBlur = 12; }
      if (ART) { const im = native(heroH, f1, hot, slamCd > 0 ? Math.min(7, Math.floor((beatPh / 6.283 % 1) * 8)) & 6 : Math.min(7, Math.floor((beatPh / 6.283 % 1) * 8)), slamCd > 0 ? Math.floor(16 * (1 - slamCd / slamW)) : 16); g.drawImage(im, -Math.round(im.width / 2), -Math.round(im.height / 2)); } else g.drawImage(fr1, -D / 2, -D / 2, D, D); g.restore(); }   /* (Caleb 2026-12-20) the new art */ catch (e) { /* only a look */ }
    return r;
  };
  { const bO2 = RW.fx.drawOver; RW.fx.drawOver = function (g, cam) { const r = bO2.apply(this, arguments);
      try { if (SHOCK) { SHOCK.t += 1 / 60; const u = SHOCK.t / 0.8, m0 = g.getTransform(), W = g.canvas.width, H = g.canvas.height, sx = m0.a * (SHOCK.x - cam.x) + m0.e, sy = m0.d * (SHOCK.y - cam.y) + m0.f; if (u >= 1) SHOCK = null; else { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(' + (RW.v4ag ? '255,130,50,' : '255,170,200,') + 0.6 * (1 - u) + ')'; g.lineWidth = (10 + SHOCK.k * 4) * (1 - u) + 1; g.beginPath(); g.arc(sx, sy, u * Math.hypot(W, H), 0, 6.283); g.stroke(); g.restore(); } }
        if (slam && slam.trail && slam.trail.length > 1 && !RW.v4ag) { g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; const T2 = slam.trail; for (let i = 1; i < T2.length; i++) { const u = i / T2.length; g.strokeStyle = 'rgba(255,' + Math.round(60 + 160 * u * u) + ',' + Math.round(30 + 60 * u * u) + ',' + 0.8 * u + ')';   /* (Caleb) deep red with fire */ g.lineWidth = 2 + 10 * u; g.beginPath(); g.moveTo(T2[i - 1][0] - cam.x, T2[i - 1][1] - cam.y); g.lineTo(T2[i][0] - cam.x, T2[i][1] - cam.y); g.stroke(); } g.restore(); }   /* the meteor's streak */
      } catch (e) { /* only a look */ } return r; }; }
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
        if (!ART) { const sx0 = c.x + hx + ox, sy0 = c.y + hy + oy; g.strokeStyle = 'rgba(' + VIO + ',' + (0.35 + b * 0.3) + ')'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(sx0, sy0, 16, 30, AA, 0, Math.PI * 2); g.stroke();
          for (let i = 0; i < 6; i++) { const an = now * 0.9 + i * 1.047, lx = Math.cos(an) * 16, ly = Math.sin(an) * 30, rx = sx0 + lx * Math.cos(AA) - ly * Math.sin(AA), ry = sy0 + lx * Math.sin(AA) + ly * Math.cos(AA); g.fillStyle = 'rgba(230,210,255,' + (0.55 + 0.4 * Math.sin(now * 3 + i)) + ')'; GLY[i % GLY.length].forEach(([gx2, gy2]) => g.fillRect(Math.round(rx) - 1 + gx2, Math.round(ry) - 2 + gy2, 1, 1)); } }   /* (Caleb) runes orbit it */
        // (Caleb 2026-12-20) the heart beats visibly: red veins light up out from it with each beat
        if (!ART) { const vx0 = c.x + hx + ox, vy0 = c.y + hy + oy; g.strokeStyle = 'rgba(255,70,110,' + (0.25 + b * 0.65).toFixed(3) + ')'; g.lineWidth = 1 + b; g.lineCap = 'round';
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
  // ---------------- shield up: cover allies behind you, taunt enemies (Caleb 2026-12-20) ----------------
  // Each player's game runs its own enemies, so while you hold the shield your game tells the others where you are and
  // where you aim. On their games: if they stand within 6 blocks behind you they take 75% less damage, and their enemies
  // within 20 blocks of you chase you instead of them. Taunted enemies show a small red heart.
  const COVER_R = 6 * TS, TAUNT_R = 20 * TS, COVER_CUT = 0.75, COVERS = new Map(); let sendT = 0, wasUp = false;
  const N = RW.net;
  if (N && N.on) N.on('aegis', (m) => { if (m.off) COVERS.delete(m.f); else if (Number.isFinite(m.x) && Number.isFinite(m.y)) COVERS.set(m.f, { x: m.x, y: m.y, a: +m.a || 0, w: m.w, at: performance.now() }); });
  RW.v4aegis_cover = COVERS;   /* for tests */
  const liveCovers = () => { const now = performance.now(), out = []; COVERS.forEach((c, k) => { if (now - c.at > 900 || (c.w && RW.world.def && c.w !== RW.world.def.id)) COVERS.delete(k); else out.push(c); }); return out; };
  function coveredBy() { const c = pc(); return liveCovers().find((q) => { const dx = c.x - q.x, dy = c.y - q.y, d = Math.hypot(dx, dy); return d < COVER_R && d > 4 && dx * Math.cos(q.a) + dy * Math.sin(q.a) < 0; }); }
  { const bA = P.actions; P.actions = function (dt) { const r = bA.apply(this, arguments);
      try { const up = holding() && !P.dead && RW.game && RW.game.playing; sendT -= dt;
        if (N && N.send && N.transport) { if (up && sendT <= 0) { sendT = 0.25; const c = pc(); N.send({ k: 'aegis', x: Math.round(c.x), y: Math.round(c.y), a: Math.round(aimA() * 100) / 100, w: RW.world.def && RW.world.def.id }); } else if (!up && wasUp) N.send({ k: 'aegis', off: 1 }); }
        if (up && !wasUp) { hv('grind', 0, 1, 0.8); hv('thud', 0.1, 0.6); }   /* stone grinding as it rises */   /* (Caleb) raising the shield: a low clang, stone grinding */
        wasUp = up; } catch (e) { /* */ }
      return r; }; }
  // 75% less damage when an ally's shield covers you
  { const bH = P.hurt; P.hurt = function (d) { const q = !holding() && coveredBy(); if (q && d > 0) { hv('gong', 0, 0.6, 49);   /* a metal gong when it blocks */ const a = Array.prototype.slice.call(arguments); a[0] = Math.max(1, Math.round(d * (1 - COVER_CUT))); const c = pc(); RW.fx.text && Math.random() < 0.5 && RW.fx.text(c.x, P.y - 14, 'COVERED', '#ffb0c0'); return bH.apply(this, a); } return bH.apply(this, arguments); }; }
  // taunt: enemies near a shield-holding ally chase them (only for that enemy's thinking: what it touches still hurts whoever it touches)
  const tauntOf = (e) => { const cs = liveCovers(); if (!cs.length) return null; const q = ctr(e); let best = null, bd = TAUNT_R; cs.forEach((c) => { const d = Math.hypot(q.x - c.x, q.y - c.y); if (d < bd) { bd = d; best = c; } }); return best; };
  if (E.behaviors) Object.keys(E.behaviors).forEach((k) => { const bB = E.behaviors[k]; if (typeof bB !== 'function') return; E.behaviors[k] = function (e) {
    const t = e && !e.friendly && !e.harmless ? tauntOf(e) : null; if (!t) return bB.apply(this, arguments);
    e.__taunt = performance.now() + 400; const ox = P.x, oy = P.y; P.x = t.x - P.w / 2; P.y = t.y - P.h / 2;
    try { return bB.apply(this, arguments); } finally { P.x = ox; P.y = oy; } }; });
  // the red hearts: over enemies taunted on this game, and (for you, holding the shield) over enemies chasing you
  // the cover: a faint pink dome behind the shield, on your screen and on your allies' screens
  { const bO = RW.fx.drawOver; RW.fx.drawOver = function (g, cam) { const r = bO.apply(this, arguments);
      try { const now = performance.now(), up = holding() && !P.dead, c = pc(), beat = 1 + 0.25 * Math.max(0, Math.sin(now / 1000 * 7)) ** 6;
        const dome = (x, y, a) => { g.save(); g.globalCompositeOperation = 'lighter'; const X = x - cam.x, Y = y - cam.y, back = a + Math.PI, gr = g.createRadialGradient(X, Y, COVER_R * 0.2, X, Y, COVER_R);
          gr.addColorStop(0, 'rgba(255,120,160,0)'); gr.addColorStop(0.75, 'rgba(255,120,160,0.05)'); gr.addColorStop(1, 'rgba(255,150,180,0.14)'); g.fillStyle = gr; g.beginPath(); g.moveTo(X, Y); g.arc(X, Y, COVER_R, back - Math.PI / 2, back + Math.PI / 2); g.closePath(); g.fill();
          g.strokeStyle = 'rgba(255,170,200,' + (0.18 + 0.08 * Math.sin(now / 1000 * 7)) + ')'; g.lineWidth = 1; g.beginPath(); g.arc(X, Y, COVER_R, back - Math.PI / 2, back + Math.PI / 2); g.stroke(); g.restore(); };
        const inside = (q, px, py) => { const dx = px - q.x, dy = py - q.y, d = Math.hypot(dx, dy); return d < COVER_R && d > 4 && dx * Math.cos(q.a) + dy * Math.sin(q.a) < 0; };
        if (up) { const me = { x: c.x, y: c.y, a: aimA() }; let any = false; try { const N2 = RW.net; if (N2 && N2.peers) N2.peers.forEach((pp) => { const t = pp.target; if (t && !t.dead && t.w === (RW.wid ? RW.wid() : WD.def.id) && inside(me, pp.x + 6, pp.y + 14)) any = true; }); } catch (e) { /* */ } if (any) dome(c.x, c.y, me.a); }   /* (Caleb 23:57) only when someone is inside */
        { const mine = !holding() && coveredBy(); if (mine) dome(mine.x, mine.y, mine.a); }
        const SKULL = ['h.......h', 'hh.....hh', '.h#####h.', '.#######.', '#ee#.#ee#', '#ee#.#ee#', '.###.###.', '..#.#.#..', '..#####..'];   /* (Caleb 23:57) a red horned skull */
        (E.enemies || []).concat(E.boss && !E.boss.dead ? [E.boss] : []).forEach((e) => { if (e.dead || e.friendly || e.dummy) return; const q = ctr(e);
          const dd = Math.hypot(q.x - c.x, q.y - c.y), chasing = up && dd < TAUNT_R && (dd < 3 * TS || ((e.vx || 0) * (c.x - q.x) > 0 && Math.abs(e.vx || 0) > 5) || ((e.vy || 0) * (c.y - q.y) > 0 && Math.abs(e.vy || 0) > 20));   /* (Caleb) only enemies actually chasing you */
          if (!((e.__taunt || 0) > now || chasing)) return;
          const x0 = Math.round(q.x - cam.x - 3), y0 = Math.round(e.y - cam.y - 12); g.save(); g.globalAlpha = 0.9;
          const bt2 = beat > 1.1 ? 1 : 0; SKULL.forEach((row, yy) => { for (let xx = 0; xx < row.length; xx++) { const ch = row[xx]; if (ch === '.') continue; g.fillStyle = ch === 'h' ? '#5a0610' : ch === 'e' ? (bt2 ? '#fff4a0' : '#ffb020') : (yy < 4 ? '#e8283c' : '#b81428'); g.fillRect(x0 - 1 + xx, y0 - 3 + yy - bt2, 1, 1); } });   /* the eyes flare with each beat */
          g.fillStyle = '#200208'; g.globalAlpha = 0.7; g.fillRect(x0 - 1, y0 + 6, 9, 1); g.restore(); });
      } catch (e) { /* only a look */ }
      return r; }; }
  // ---------------- (Caleb 2026-12-21) the slam, much cooler: rock pillars burst up round the crater, red cracks race out
  // along the floor, two heartbeat shockwave rings (lub-dub), and a dust cloud that hangs in the air
  const SPIRES = [], RCRACKS = [], DUST = [], LAVA = [];
  // (Caleb 15:02) a puffy cloud of dust in chunky pixels: lit on top, shaded below
  const DP = new Map(), dustPic = (R, sd) => { const k = R * 8 + sd; let c = DP.get(k); if (c) return c; c = mk(R + 1, R + 1); const g = c.ctx, seed = sd * 16.5; for (let yy = -R; yy <= R; yy += 2) for (let xx = -R; xx <= R; xx += 2) { const d = (xx * xx) / (R * R) + (yy * yy) / (R * R * 0.6), wob = Math.sin((xx + seed) * 0.7) * 0.12 + Math.sin((yy - seed) * 0.9) * 0.1; if (d > 1 + wob) continue; g.fillStyle = yy < -R * 0.35 ? '#b8aea2' : yy < R * 0.2 ? '#968c80' : '#6e665e'; g.fillRect((R + xx) / 2, (R + yy) / 2, 1, 1); } c.__noHD = true; if (DP.size > 260) DP.clear(); DP.set(k, c); return c; };
  // (this site, 12-22: lag) the dust is chunky, 2 pixels a dot, so it is put together at half size on its own sheet and laid down once, doubled: a quarter of the work, the same picture
  let DL = null; function dustSheet(g, ox, oy, each) { const vw = Math.ceil(RW.view.w / 2) + 2, vh = Math.ceil(RW.view.h / 2) + 2; if (!DL || DL.width !== vw || DL.height !== vh) DL = mk(vw, vh); const k = DL.ctx, cx = Math.floor(-ox / 2), cy = Math.floor(-oy / 2); k.globalAlpha = 1; k.clearRect(0, 0, vw, vh); let any = false; DUST.forEach((q, i) => each(q, i, (R, x, y, a) => { const X = Math.floor((x - R) / 2) - cx, Y = Math.floor((y - R) / 2) - cy; if (X > vw || Y > vh || X < -R - 1 || Y < -R - 1) return; any = true; k.globalAlpha = a; k.drawImage(dustPic(R, Math.floor(q.seed) % 6), X, Y); })); if (!any) return; g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.drawImage(DL, Math.round(cx * 2 + ox), Math.round(cy * 2 + oy), vw * 2, vh * 2); g.restore(); }
  // ---------------- (Caleb 13:4x) pixel lava with physics like water: it spills from the crater, falls, runs sideways, finds
  // the low places and pools; it never goes into blocks. White-hot, then orange, red, a dark crust, and gone after ~7 s.
  const LG = 3, LCELLS = new Map(), LMAX = 1100;   /* chunky pixels */
  const lsolid = (px, py) => { const F = RW.v3fine; if (F && F.on && F.cellSolid) { const C = TS / 3; return F.cellSolid(Math.floor(px / C), Math.floor(py / C)); } return WD.solid(Math.floor(px / TS), Math.floor(py / TS)); };
  const lkey = (gx, gy) => gx * 100003 + gy;
  function lavaSpill(x, fy, cs) { const n = Math.min(LMAX - LCELLS.size, Math.round(240 + cs * 120)), gx0 = Math.round(x / LG), gy0 = Math.round((fy - 2) / LG);
    for (let k = 0; k < n; k++) { const sd = k % 2 ? 1 : -1, d = (6 + Math.random() * (10 + cs * 6)), gx = gx0 + sd * Math.round(d) + Math.round((Math.random() - 0.5) * 3), gy = gy0 - 1 - Math.round(Math.random() * (4 + (16 - Math.abs(d - 12)) * 0.4));   /* splashed out to both sides of the crater */ const key = lkey(gx, gy); if (LCELLS.has(key) || lsolid(gx * LG, gy * LG)) continue; LCELLS.set(key, { gx, gy, t: 0, life: 5 + Math.random() * 2.5, dir: Math.random() < 0.5 ? -1 : 1, rest: 0 }); } }
  function lavaDrop(x, fy, n) { const gx0 = Math.round(x / LG), gy0 = Math.round((fy - 2) / LG); for (let k = 0; k < n && LCELLS.size < LMAX; k++) { const gx = gx0 + Math.round((Math.random() - 0.5) * 6), gy = gy0 - 1 - Math.floor(Math.random() * 4), key = lkey(gx, gy); if (LCELLS.has(key) || lsolid(gx * LG, gy * LG)) continue; LCELLS.set(key, { gx, gy, t: Math.random(), life: 3 + Math.random() * 2, dir: Math.random() < 0.5 ? -1 : 1, rest: 0 }); } }
  function drawDust(g, ox, oy) { if (DUST.length) dustSheet(g, ox, oy, (q, i, put) => { if (!WD.solid(Math.floor(q.x / TS), Math.floor(q.y / TS))) put(Math.round(q.r / 2) * 2, q.x, q.y, Math.min(1, (q.l0 - q.l) * 4) * Math.min(1, q.l / 1.8) * 0.55); }); }
  // (this site, Caleb 13:32: spikes in front of the smoke looked like they floated) a second, low and thin layer in front, over the feet of the spikes and the wave
  function dustFront(g, ox, oy) { if (DUST.length) dustSheet(g, ox, oy, (q, i, put) => { if (i % 3 || WD.solid(Math.floor(q.x / TS), Math.floor(q.y / TS))) return; const R = Math.min(26, Math.round(q.r * 0.32) * 2); let f = q.y, n = 0; while (n++ < 9 && !WD.solid(Math.floor(q.x / TS), Math.floor(f / TS))) f += TS; if (n > 9) return; put(R, q.x, Math.floor(f / TS) * TS - Math.round(R * 0.25), Math.min(1, (q.l0 - q.l) * 4) * Math.min(1, q.l / 1.8) * 0.5); }); g.globalAlpha = 1; }
  const down = (g, x, y) => { const im = native(P.h * (P.scale ? P.scale() : 1), P.face >= 0 ? 1 : -1, true, 6, 16); g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); g.rotate(P.face >= 0 ? Math.PI / 2 : -Math.PI / 2); g.drawImage(im, -Math.round(im.width / 2), -Math.round(im.height / 2)); g.restore(); };   /* (this site) the shield face down, over the comet's fire */
  RW.v4aegisApi = { slam: () => slam && slam.st, down, dust: dustFront, foes, ctr, big, hurt, snd, hv, pc, aimA, solid: lsolid, lava: lavaDrop };   /* (this site) shared with v4aegisfx.js */
  // (this site, Caleb 12-22) hot lava burns enemies standing in it, two and a half times a second
  let burnT = 0; function lavaBurn(dt) { if (!LCELLS.size || (burnT -= dt) > 0) return; burnT = 0.4; const L = foes().map((e) => { const b = boxOf(e); return { e, x0: b.x - 2, x1: b.x + b.w + 2, y0: b.y, y1: b.y + b.h + 4, n: 0 }; }); LCELLS.forEach((c) => { if (c.t / c.life > 0.7) return; const x = c.gx * LG, y = c.gy * LG; for (const q of L) if (q.n < 6 && x + LG > q.x0 && x < q.x1 && y + LG > q.y0 && y < q.y1) q.n++; }); L.forEach((q) => { if (q.n < 2) return; const s = RW.__v4smallHit; RW.__v4smallHit = true; try { hurt(q.e, 160, 0); } finally { RW.__v4smallHit = s; } const c = ctr(q.e); if (RW.fx.burst) RW.fx.burst(c.x, q.y1 - 6, ['#ffd050', '#ff7a18', '#5a140c'], 5, 70, { add: true, kind: 'spark', life: 0.5, grav: -120 }); }); }
  let lAcc = 0;
  function lavaStep(dt) { if (!LCELLS.size) return; lAcc += dt; let steps = 0; while (lAcc > 1 / 90 && steps < 4) { lAcc -= 1 / 90; steps++;
      const cells = [...LCELLS.values()].sort((a, b) => b.gy - a.gy);   /* the lowest first, like sand */
      for (const c of cells) { const free = (gx, gy) => !LCELLS.has(lkey(gx, gy)) && !lsolid(gx * LG + 1, gy * LG + 1), move = (gx, gy) => { LCELLS.delete(lkey(c.gx, c.gy)); c.gx = gx; c.gy = gy; LCELLS.set(lkey(gx, gy), c); c.rest = 0; };
        const visc = c.t / c.life;   /* thicker as it cools: it stops spreading */
        if (free(c.gx, c.gy + 1)) move(c.gx, c.gy + 1);
        else if (free(c.gx + c.dir, c.gy + 1)) move(c.gx + c.dir, c.gy + 1);
        else if (free(c.gx - c.dir, c.gy + 1)) move(c.gx - c.dir, c.gy + 1);
        else if (c.t < 2.2 && !free(c.gx, c.gy - 1) === true && LCELLS.has(lkey(c.gx, c.gy - 1)) && Math.random() < 0.6 - visc && free(c.gx + c.dir, c.gy)) move(c.gx + c.dir, c.gy);   /* (Caleb) thick: it only oozes sideways while hot and pushed by lava on top of it */
        else if (c.t < 0.8 && Math.random() < 0.08 && free(c.gx + c.dir, c.gy)) move(c.gx + c.dir, c.gy);
        else { c.dir = -c.dir; c.rest++; } } }
    LCELLS.forEach((c, k) => { c.t += dt; if (c.t > c.life) LCELLS.delete(k); });
    if (RW.fx.spawn && Math.random() < 0.5) { const arr = [...LCELLS.values()], c = arr[Math.floor(Math.random() * arr.length)]; if (c && c.t / c.life < 0.5 && !LCELLS.has(lkey(c.gx, c.gy - 1))) RW.fx.spawn({ x: c.gx * LG + 1, y: c.gy * LG, vx: (Math.random() - 0.5) * 20, vy: -30 - Math.random() * 50, life: 0.6 + Math.random() * 0.5, color: Math.random() < 0.5 ? '#ffb040' : '#ff5020', add: true, kind: 'spark', size: 1, drag: 0.98 }); }   /* embers and bubbles popping off the top */
    if (RW.fx.light && Math.random() < 0.3) { let sx = 0, sy = 0, n = 0; LCELLS.forEach((c) => { if (c.t / c.life < 0.6) { sx += c.gx; sy += c.gy; n++; } }); if (n) RW.fx.light(sx / n * LG, sy / n * LG, 1, 0.35, 0.12); } }
  function lavaDraw(g, ox, oy) { if (!LCELLS.size) return; const now = performance.now() / 1000; g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    LCELLS.forEach((c) => { const h = 1 - c.t / c.life, top = !LCELLS.has(lkey(c.gx, c.gy - 1)), x = c.gx * LG + ox, y = c.gy * LG + oy;
      let col; if (h > 0.8) col = '#fff0b0'; else if (h > 0.6) col = '#ffc040'; else if (h > 0.42) col = '#ff7a20'; else if (h > 0.25) col = '#d03a10'; else if (h > 0.12) col = '#7a1c0c'; else col = '#3a1410';
      if (top && h > 0.25) { const fl = Math.sin(now * 9 + c.gx * 1.7) > 0.6; if (fl) col = h > 0.5 ? '#fff6d0' : '#ffb060'; }   /* the surface shimmers */
      if (h < 0.06) g.globalAlpha = h / 0.06; g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), LG, LG); g.globalAlpha = 1; });
    g.globalCompositeOperation = 'lighter'; LCELLS.forEach((c) => { const h = 1 - c.t / c.life; if (h < 0.45 || (c.gx + c.gy) % 3) return; g.fillStyle = 'rgba(255,110,40,' + 0.12 * h + ')'; g.fillRect(Math.round(c.gx * LG + ox) - 2, Math.round(c.gy * LG + oy) - 2, LG + 4, LG + 4); });   /* a soft glow */
    g.restore(); } RW.v4aegis_fx = { SPIRES, RCRACKS, DUST, LAVA, LCELLS: () => LCELLS.size, cells: () => [...LCELLS.values()] };   /* for tests */
  const DIG = []; function dig(n) { const F = RW.v3fine, c = DIG.splice(0, n); if (!c.length || !F || !F.mineCells) return; const bD = E.dropItem; E.dropItem = function () {}; try { F.mineCells(c); } catch (e) { DIG.length = 0; } finally { E.dropItem = bD; } }
  function slamFX(x, fy, cs, k) { const n = Math.round(4 + cs * 2);
    for (let i = 0; i < n; i++) { const sd = i % 2 ? 1 : -1, d = (30 + (i >> 1) * 26) * (0.7 + cs * 0.3) * (0.85 + Math.random() * 0.3), px = x + sd * d; let gy = fy; for (let m = 0; m < 6 && !WD.solid(Math.floor(px / TS), Math.floor(gy / TS)); m++) gy += TS / 2; gy = Math.floor(gy / TS) * TS;
      const ptx = Math.floor(px / TS); let room = 0; const open = WD.solid(ptx, Math.floor(gy / TS)) && Math.abs(gy - fy) <= 3 * TS; if (open) while (room < 8 && !WD.solid(ptx, Math.floor(gy / TS) - room - 1)) room++;   /* (Caleb) never inside walls, but they fit whatever room there is */
      if (open && room >= 2 && !RW.v4ag) SPIRES.push({ x: px, y: gy, h: Math.min(room * TS - 4, (30 + Math.random() * 26) * (0.8 + cs * 0.3) * (1 - (i >> 1) * 0.07)), w: 7 + Math.random() * 5, t: -((i >> 1) * 0.05), seed: Math.random() * 99, hit: false }); }   /* rising one after another outward */
    try { const F = RW.v3fine; if (F && F.mineCells && F.isNat) { const C = TS / 3, cx0 = Math.round(x / C), cy0 = Math.round(fy / C), R = Math.round(5 + cs * (RW.v4ag ? 7 : 3)) /* (Caleb 12-22) even bigger, 14:12 larger again */, cells = []; for (let dx = -R; dx <= R; dx++) { const dp = Math.round(Math.sqrt(R * R - dx * dx) * 0.5 * (0.85 + Math.random() * 0.3)); for (let dy = 0; dy < dp; dy++) { const tx = Math.floor((cx0 + dx) / 3), ty = Math.floor((cy0 + dy) / 3); if (F.isNat(WD.get(tx, ty))) cells.push([cx0 + dx, cy0 + dy]); } }   /* (Caleb 15:02) a real broken crater: the blocks are knocked out */
        if (RW.v4ag) { cells.sort((a, b) => Math.hypot(a[0] - cx0, a[1] - cy0) - Math.hypot(b[0] - cx0, b[1] - cy0)); DIG.push(...cells); dig(cells.length / 4 | 0); }   /* (this site, 12-22: lag) dug outward over a few frames, not all in one */ else { const bD = E.dropItem; E.dropItem = function () {}; try { F.mineCells(cells); } finally { E.dropItem = bD; } } }
      if (RW.wid && RW.wid() === 'v4arena') { const tx = Math.floor(x / TS), ty = Math.floor(fy / TS), n = Math.round(1 + cs * (RW.v4ag ? 1.3 : 0.6)); for (let dx = -n; dx <= n; dx++) for (let dy = 0; dy <= (RW.v4ag ? Math.round(3 * Math.sqrt(1 - (dx / (n + 0.5)) ** 2)) - 1 : Math.abs(dx) < n ? 1 : 0); dy++) { const id = WD.get(tx + dx, ty + dy), t2 = RW.TILES[id]; if (t2 && t2.solid && !t2.chest) WD.setTile(tx + dx, ty + dy, RW.T.air); } } } catch (e) { /* only the ground */ }   /* the arena floor too (it is rebuilt when you go in) */
    if (RW.fx.debris) for (let k = 0; k < 4; k++) RW.fx.debris(x + (Math.random() - 0.5) * 60 * cs, fy - 4, ['#5a5560', '#3a3640', '#8a8490', '#6a6470'], Math.round(10 * cs));
    lavaSpill(x, fy, cs);   /* (Caleb 13:4x) pixel lava that flows like water */
    [0, 0.2].forEach((dl, j) => setTimeout(() => { try { !RW.v4ag && RW.fx.ring && (RW.fx.ring(x, fy - 6, RW.v4ag ? '#ff6a1c' : '#ff2848', (170 + j * 70) * Math.sqrt(cs), 0.6, 4), RW.fx.ring(x, fy - 6, RW.v4ag ? '#ffb060' : '#ff90a8', (120 + j * 50) * Math.sqrt(cs), 0.5, 2)); RW.fx.flashA = Math.max(RW.fx.flashA || 0, 0.18); RW.fx.flashC = '#ff2040'; } catch (e) { /* */ } }, dl * 1000));   /* lub-dub */
    const DN = RW.v4ag ? 40 + cs * 78 : 60 + cs * 30, DK = RW.v4ag ? 1.5 : 1;   /* (Caleb 14:12) much, much more dust: twice as many, bigger, thrown higher */
    for (let i = 0; i < DN; i++) { const sd = Math.random() < 0.5 ? -1 : 1, sp = 60 + Math.random() * 260 * Math.sqrt(cs); DUST.push({ x: x + sd * Math.random() * 20, y: fy - 2 - Math.random() * 10, vx: sd * sp * (DK > 1 ? 1.25 : 1), vy: -8 - Math.random() * 40 * DK - (DK > 1 && i % 3 === 0 ? Math.random() * 150 : 0), r: (6 + Math.random() * 10 * Math.sqrt(cs)) * DK, l: 3 + Math.random() * 2.5, l0: 5.5, seed: Math.random() * 99 }); } }   /* (Caleb 15:02) much more dust: billowing out along the floor both ways, then rising and hanging */
  { const bA2 = P.actions; P.actions = function (dt) { const r = bA2.apply(this, arguments); try {
      for (let i = SPIRES.length - 1; i >= 0; i--) { const q = SPIRES[i]; q.t += dt; if (q.t > 0 && !q.hit && q.t > 0.06) { q.hit = true; hv('crackLow', 0, 0.5); foes().forEach((e) => { const c = ctr(e, q.x, q.y - q.h / 2); if (Math.abs(c.x - q.x) < q.w + c.r && c.y > q.y - q.h - c.r && c.y < q.y + 8) { hurt(e, Math.round(PULSE_DMG * 2), 8); if (!big(e) && !e.dummy && !e.harmless) e.vy = -460; } }); if (RW.fx.debris) RW.fx.debris(q.x, q.y - 3, ['#5a5560', '#3a3640', '#8a8490'], 5); } if (q.t > 1.6) SPIRES.splice(i, 1); }
      if (DIG.length) dig(260); lavaStep(dt); if (RW.v4ag) lavaBurn(dt);
      for (let i = RCRACKS.length - 1; i >= 0; i--) { RCRACKS[i].t += dt; if (RCRACKS[i].t > 5) RCRACKS.splice(i, 1); }
      for (let i = LAVA.length - 1; i >= 0; i--) { const q = LAVA[i]; q.t += dt; if (q.t < 3.5 && RW.fx.spawn && Math.random() < 0.6) RW.fx.spawn({ x: q.x + (Math.random() - 0.5) * q.r * 2, y: q.y - 2, vx: (Math.random() - 0.5) * 30, vy: -40 - Math.random() * 70, life: 0.8 + Math.random() * 0.6, color: Math.random() < 0.5 ? '#ffb040' : '#ff5020', add: true, kind: 'spark', size: 1, drag: 0.98 }); if (q.t < 4 && RW.fx.light) RW.fx.light(q.x, q.y - 6, 1, 0.35, 0.15); if (q.t > 5) LAVA.splice(i, 1); }
      for (let i = DUST.length - 1; i >= 0; i--) { const q = DUST[i]; q.l -= dt; const nx = q.x + q.vx * dt; if (WD.solid(Math.floor(nx / TS), Math.floor(q.y / TS))) q.vx *= -0.3; else q.x = nx; q.y += q.vy * dt; q.vx *= Math.pow(0.12, dt); q.vy = q.vy * Math.pow(0.4, dt) - 6 * dt; q.r += dt * 7; if (q.l <= 0) DUST.splice(i, 1); }
    } catch (e) { /* */ } return r; }; }
  { const bO = RW.fx.drawOver; RW.fx.drawOver = function (g, cam) { const r = bO.apply(this, arguments); try { const ox = -cam.x, oy = -cam.y;
      // red cracks racing out along the floor, glowing, then cooling
      lavaDraw(g, ox, oy);
      LAVA.forEach((q) => { const heat = Math.max(0, 1 - q.t / 4), fade = q.t < 4.2 ? 1 : 1 - (q.t - 4.2) / 0.8, x = Math.round(q.x + ox), y = Math.round(q.y + oy), R = Math.round(q.r * Math.min(1, q.t / 0.2)); g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = fade;   /* lava in the crater */
        g.fillStyle = '#3a1008'; g.beginPath(); g.ellipse(x, y + 3, R + 3, 9, 0, 0, Math.PI * 2); g.fill();   /* (Caleb 13:15) a deeper, solid pool with a crust rim */
        g.fillStyle = heat > 0.05 ? 'rgb(' + Math.round(150 + 105 * heat) + ',' + Math.round(40 + 110 * heat) + ',' + Math.round(20 * heat) + ')' : '#2a1410'; g.beginPath(); g.ellipse(x, y + 3, R, 7, 0, 0, Math.PI * 2); g.fill();
        if (heat > 0.05) for (let k = 0; k < 4; k++) { const ph = (q.t * (0.7 + k * 0.2) + k * 0.29) % 1, bx = x + Math.round(Math.sin(k * 2.7 + 1) * R * 0.6); if (ph < 0.8) { const r = 1 + ph * 5; g.fillStyle = 'rgb(255,' + Math.round(130 + 90 * heat) + ',40)'; g.beginPath(); g.arc(bx, y - r * 0.5, r, 0, 6.283); g.fill(); g.fillStyle = 'rgba(255,245,190,' + heat + ')'; g.fillRect(bx - 1, Math.round(y - r * 1.1), 2, 1); } else { const kk = (ph - 0.8) / 0.2; g.fillStyle = 'rgba(255,210,100,' + (1 - kk) + ')'; for (let m = 0; m < 6; m++) { const an = m / 6 * 6.283; g.fillRect(bx + Math.round(Math.cos(an) * (2 + kk * 6)), y - 3 + Math.round(Math.sin(an) * (1 + kk * 5)) - kk * 4, 1, 1); } } }   /* big bubbles swell and pop */
        if (heat > 0.05) { g.fillStyle = 'rgba(255,230,140,' + heat + ')'; for (let k = 0; k < 5; k++) { const bx = x + Math.round(Math.sin(q.t * 3 + k * 2.3) * R * 0.7), by = y + Math.round(Math.sin(q.t * 5 + k) * 1); g.fillRect(bx, by, 2, 1); }   /* bubbling bright spots */
          g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, y, 0, x, y, R * 2.2); gr.addColorStop(0, 'rgba(255,120,40,' + 0.5 * heat + ')'); gr.addColorStop(1, 'rgba(255,40,10,0)'); g.fillStyle = gr; g.fillRect(x - R * 2.2, y - R * 2.2, R * 4.4, R * 4.4); } g.restore(); });
      RCRACKS.forEach((q) => { const u = Math.min(1, Math.max(0, q.t - q.dl) / 0.35), heat = Math.max(0, 1 - q.t / 3.4), fade = q.t < 4.2 ? 1 : 1 - (q.t - 4.2) / 0.8; if (u <= 0) return; const n = Math.round(q.L * u / 2), pts = [[q.x, q.y + 1]];
        let x = q.x; for (let s2 = 0; s2 < n; s2++) { { const cx = Math.floor((x + q.sd * 2) / TS), flT = Math.floor((q.y + 1) / TS); if (!WD.solid(cx, flT) || WD.solid(cx, flT - 1)) break; }   /* (Caleb) stops at a wall or a drop: never inside walls */
          x += q.sd * 2; if (s2 % 3 === 2 || s2 === n - 1) { const h = Math.abs(Math.sin((q.seed + s2) * 12.9898) * 43758.5453 % 1); pts.push([x, q.y + 1 + Math.round(s2 * 2 * (q.sl || 0) + (h - 0.5) * 4)]); } }   /* jagged zigzag fissures, not wavy */   /* jagged, splitting down into the rock */
        if (pts.length < 2) return; const W0 = (q.w === 1 ? 5 : 8) * (0.6 + 0.4 * Math.min(1, u * 2))   /* thicker */, path = () => { g.beginPath(); pts.forEach(([px, py], i) => (i ? g.lineTo(Math.round(px + ox), Math.round(py + oy)) : g.moveTo(Math.round(px + ox), Math.round(py + oy)))); };
        g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = fade; g.lineJoin = 'miter'; g.miterLimit = 3; g.lineCap = 'round';   /* (Caleb 13:15) solid lava, not thin lines: a dark crust edge, molten body, bright core */
        path(); g.strokeStyle = heat > 0.03 ? '#3a1008' : '#1a0c0c'; g.lineWidth = W0 + 2; g.stroke();
        if (heat > 0.03) { path(); g.strokeStyle = 'rgb(' + Math.round(170 + 85 * heat) + ',' + Math.round(40 + 60 * heat) + ',10)'; g.lineWidth = W0; g.stroke(); path(); g.strokeStyle = 'rgb(255,' + Math.round(150 + 90 * heat) + ',' + Math.round(60 * heat) + ')'; g.lineWidth = Math.max(1, W0 - 3); g.stroke();
          // bubbles: swell up out of the lava, then pop
          for (let b2 = 0; b2 < 3; b2++) { const ph = (q.t * (0.9 + b2 * 0.3) + q.seed * 0.13 + b2 * 0.37) % 1, at = pts[Math.min(pts.length - 1, Math.floor(((q.seed * 7 + b2 * 31) % 10) / 10 * pts.length))], bx = Math.round(at[0] + ox), by = Math.round(at[1] + oy - W0 / 2);
            if (ph < 0.8) { const r = 0.6 + ph * 3.2 * (q.w === 1 ? 0.6 : 1); g.fillStyle = 'rgb(255,' + Math.round(120 + 80 * heat) + ',30)'; g.beginPath(); g.arc(bx, by - r * 0.6, r, 0, 6.283); g.fill(); g.fillStyle = 'rgba(255,240,170,' + heat + ')'; g.fillRect(bx - 1, Math.round(by - r * 1.1), 1, 1); }
            else { const k = (ph - 0.8) / 0.2; g.fillStyle = 'rgba(255,200,90,' + (1 - k) * heat + ')'; [[-1, -1], [1, -1], [-2, 0], [2, 0]].forEach(([dx, dy]) => g.fillRect(bx + Math.round(dx * (1 + k * 3)), by + Math.round(dy * (1 + k * 4)) - 2, 1, 1)); } }   /* pop: specks fly off */
          g.globalCompositeOperation = 'lighter'; path(); g.strokeStyle = 'rgba(255,90,30,' + 0.35 * heat + ')'; g.lineWidth = W0 + 8; g.stroke(); }
        g.restore(); });
      // rock pillars: shoot up out of the floor, stand, then crumble back down
      SPIRES.forEach((q) => { if (q.t <= 0) return; const up = Math.min(1, q.t / 0.12), down = q.t > 1.1 ? Math.min(1, (q.t - 1.1) / 0.5) : 0, h = Math.round(q.h * up * (1 - down)), x = Math.round(q.x + ox), y = Math.round(q.y + oy), w = Math.round(q.w); if (h < 2) return;
        g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#4a4650'; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x - w * 0.6, y - h * 0.7); g.lineTo(x - 1, y - h); g.lineTo(x + w * 0.5, y - h * 0.75); g.lineTo(x + w, y); g.closePath(); g.fill();
        g.fillStyle = '#6e6a76'; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x - w * 0.6, y - h * 0.7); g.lineTo(x - 1, y - h); g.lineTo(x - 1, y); g.closePath(); g.fill();   /* the lit side */
        g.fillStyle = '#2c2a32'; for (let k = 0; k < 4; k++) g.fillRect(x - Math.round(w * 0.4) + k * 3, y - Math.round(h * (0.2 + k * 0.15)), 2, 1);   /* cracks in it */
        if (q.t < 0.5) { g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,70,50,' + (0.6 * (1 - q.t / 0.5)) + ')'; g.fillRect(x - w, y - 2, w * 2, 2); } g.restore(); });
      // the dust that hangs
      drawDust(g, ox, oy);
    } catch (e) { /* only a look */ } return r; }; }
  RW.v4aegis = { dbg: () => (slam ? { st: slam.st, t: +slam.t.toFixed(2), ty: Math.round(slam.ty || 0) } : { hold: +slamHold.toFixed(2), cd: +slamCd.toFixed(2) }), give() { P.add(ID, 1); RW.ui && RW.ui.dirty && RW.ui.dirty(); RW.ui && RW.ui.toast && RW.ui.toast('The Abyssal Aegis: left click to bash, right click to ground slam; bash just before a hit for a perfect block.'); }, ID };
})(window.RW);

// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere (this site, Caleb 2026-12-19): the thrower's legendary shuriken, The Heartrender. Never used up.
//  * Six hooked bone blades with blood-red edges round a beating heart core; they spin to a blur in flight.
//  * Left click (2 a second): a fan of 3. Each goes after a different enemy (or where you aim), hits (140), bounces to
//    another enemy up to 3 times with a metal ting, then vanishes in a red spark. A whirring spin while they fly.
//  * Every 5th throw is the special: a big one flies out and bursts (a heartbeat) in a big round shockwave, and 8
//    big tooth-like fangs fan out with a wet tearing sound, leaving blood-red streaks, then curl back to you, hurting
//    what they pass.
//  * For now it comes from the F9 test menu.
(function (RW) {
  'use strict';
  const P = RW.player, E = RW.ent, WD = RW.world, A = RW.art, R = RW.register, FX = RW.fx;
  if (!P || !E || !WD || !A || !R || !R.item) return;
  const ID = 'v4_heartrender', TS = RW.TILE || 16, DMG = 140, RED = '255,50,70';
  R.item({ id: ID, name: 'The Heartrender', kind: 'weapon', stack: 1, power: 1, dmg: DMG, spd: 0.5, knock: 2, reach: 20, tier: 'legend', v4own: true, v3glowc: '#e02040', icon: { s: 'shard', a: '#d8d0bc', b: '#e02040' },
    desc: 'Legendary shuriken. Left click: a fan of 3 that bounce between enemies. Every 5th throw bursts into 8 fangs that curl back. Hold right click: a giant blood heart beats behind you, faster and faster, while blades circle you; let go and they merge into one enormous blade that tears through 5 enemies and ends in a blood boom. Never used up.' });
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.ctx = c.getContext('2d'); return c; };
  // the picture, drawn once (it's rotated when drawn)
  function art(s) { const S = Math.ceil(26 * s), c = mk(S, S), g = c.ctx, m = S / 2, px = (x, y, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), 1, 1); };
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, L = 9 * s; for (let k = 0; k < L; k++) { const u = k / L, bend = u * u * 1.25, xx = m + Math.cos(a + bend) * (2 + k), yy = m + Math.sin(a + bend) * (2 + k), w = 2.2 * s * Math.pow(1 - u, 1.6);
        px(xx, yy, u > 0.82 ? '#ff5a6a' : '#e02040'); for (let q = 1; q <= Math.floor(w); q++) px(xx - Math.sin(a + bend) * q, yy + Math.cos(a + bend) * q, q === Math.floor(w) ? '#8a8270' : q === 1 ? '#efe8d8' : '#d8d0bc'); } }
    for (let a = 0; a < 6.28; a += 0.35) px(m + Math.cos(a) * 2.4 * s, m + Math.sin(a) * 2.4 * s, '#a89e88'); g.fillStyle = '#e02040'; g.fillRect(m - 1, m - 1, 2, 2); c.__noHD = true; return c; }
  const ART = art(1), BIG = art(1.8), HUGE = art(3.4);
  const ICON = (() => { const c = mk(16, 16); c.ctx.imageSmoothingEnabled = true; c.ctx.drawImage(ART, 0, 0, 16, 16); c.__noHD = true; return c; })();
  const baseIcon = A.icon; A.icon = function (id) { if (id === ID) return ICON; return baseIcon.apply(this, arguments); }; if (A.icons) A.icons[ID] = ICON;
  const holding = () => { const h = P.held && P.held(); return !!(h && h.id === ID); };
  const pc = () => ({ x: P.x + P.w / 2, y: P.y + P.h / 2 - 2 });
  const foes = () => (E.enemies || []).filter((e) => !e.dead && !e.friendly && !e.dummy).concat(E.boss && !E.boss.dead ? [E.boss] : []);
  const boxOf = (e) => (e.hitbox ? e.hitbox() : e), ctr = (e) => { const b = boxOf(e); return { x: b.x + b.w / 2, y: b.y + b.h / 2 }; };
  const inBox = (e, x, y, pad) => { const b = boxOf(e); return x > b.x - pad && x < b.x + b.w + pad && y > b.y - pad && y < b.y + b.h + pad; };
  function hurt(e, d) { const c = Math.random() < 0.1, n = Math.round(d * (P.dmgMul ? P.dmgMul() : 1) * (c ? 1.8 : 1) * (0.9 + Math.random() * 0.2)); E.damage(e, n, Math.sign(ctr(e).x - pc().x) || 1, 2, c, '#ff5a6a'); }
  // ---------------- sounds ----------------
  const AU = RW.audio; let whir = null;
  function snd(n) { try { if (!AU || !AU.ctx || AU.muted) return; if (RW.v4heavy && RW.v4heavy.play('shuriken', n)) return;   /* (this site, Caleb 2026-12-21) heavy, world-ending sounds, not bright tinkling */ const C = AU.ctx, t = C.currentTime, out = (RW.v4heavy && RW.v4heavy.bus()) || AU.sfxGain || AU.master; const env = (node, v, d, att) => { const g = C.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (att || 0.003)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); node.connect(g); g.connect(out); };
      if (n === 'ting') [2600, 3900].forEach((f, i) => { const o = C.createOscillator(); o.frequency.value = f * (1 + (Math.random() - 0.5) * 0.06); env(o, i ? 0.01 : 0.025, 0.25); o.start(t); o.stop(t + 0.27); });
      if (n === 'throw') { const s = C.createBufferSource(); s.buffer = AU.noiseBuf; const f = C.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 2; s.connect(f); env(f, 0.05, 0.15); s.start(t); s.stop(t + 0.17); }
      if (n === 'beat') [0, 0.16].forEach((d, i) => { const o = C.createOscillator(), g = C.createGain(), t0 = t + d; o.type = 'sine'; o.frequency.setValueAtTime(i ? 55 : 68, t0); o.frequency.exponentialRampToValueAtTime(34, t0 + 0.16); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(i ? 0.14 : 0.2, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24); o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + 0.26); });
      if (n === 'thrum') { const o = C.createOscillator(), o2 = C.createOscillator(), g = C.createGain(); o.type = 'sawtooth'; o2.type = 'sine'; o.frequency.setValueAtTime(48, t); o.frequency.exponentialRampToValueAtTime(36, t + 0.9); o2.frequency.setValueAtTime(96, t); const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + 1); o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(out); o.start(t); o2.start(t); o.stop(t + 1.05); o2.stop(t + 1.05); }   // (Caleb) the deep thrum when Blood Orbit is fully charged
      if (n === 'tear') { const s = C.createBufferSource(); s.buffer = AU.noiseBuf; const f = C.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(1600, t + 0.3); s.connect(f); env(f, 0.16, 0.38, 0.02); s.start(t); s.stop(t + 0.4); const o = C.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.3); const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 300; o.connect(lp); env(lp, 0.06, 0.35); o.start(t); o.stop(t + 0.37); }
    } catch (e) { /* only a sound */ } }
  function whirSet(on) { try { if (!AU || !AU.ctx) return; const C = AU.ctx; if (on && !whir) { const s = C.createBufferSource(); s.buffer = AU.noiseBuf; s.loop = true; const f = C.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 6; const lfo = C.createOscillator(), lg = C.createGain(); lfo.frequency.value = 28; lg.gain.value = 400; lfo.connect(lg); lg.connect(f.frequency); const g = C.createGain(); g.gain.value = 0.0001; s.connect(f); f.connect(g); g.connect((RW.v4heavy && RW.v4heavy.bus()) || AU.sfxGain || AU.master); s.start(); lfo.start(); whir = { s, lfo, g }; }
      if (whir) whir.g.gain.setTargetAtTime(on && !AU.muted ? 0.03 : 0.0001, C.currentTime, 0.08); } catch (e) { /* only a sound */ } }
  const hv = (n, dl, ...a) => { try { const H = RW.v4heavy; if (!H || !AU || !AU.ctx || AU.muted || !AU.noiseBuf) return; H.L[n](AU.ctx, AU.ctx.currentTime + (dl || 0), H.out(), ...a); } catch (e) { /* only a sound */ } };
  // ---------------- throwing ----------------
  const STARS = [], FANGS = [], WAVES = [], TR = [], AFT = [];
  let throwCd = 0, count = 0;
  const aimAt = () => { const c = pc(), m = RW.mouseWorld ? RW.mouseWorld() : { x: c.x + (P.face || 1) * 200, y: c.y }; return { c, m, a: Math.atan2(m.y - c.y, m.x - c.x) }; };
  function fan() { const { c, a } = aimAt(), taken = new Set(); const near = foes().map((e) => ({ e, q: ctr(e) })).filter(({ q }) => Math.hypot(q.x - c.x, q.y - c.y) < 320).sort((x, y) => Math.abs(Math.atan2(x.q.y - c.y, x.q.x - c.x) - a) - Math.abs(Math.atan2(y.q.y - c.y, y.q.x - c.x) - a));
    [-0.22, 0, 0.22].forEach((da, k) => { const pick = near.find((n) => !taken.has(n.e)); if (pick) taken.add(pick.e); STARS.push({ x: c.x, y: c.y, vx: Math.cos(a + da) * 620, vy: Math.sin(a + da) * 620, tgt: pick ? pick.e : null, hit: new Set(), bounces: 0, t: 0, rot: Math.random() * 6 }); });
    snd('throw'); }
  function special() { const { c, a } = aimAt(); STARS.push({ x: c.x, y: c.y, vx: Math.cos(a) * 520, vy: Math.sin(a) * 520, big: true, t: 0, rot: 0, hit: new Set() }); snd('throw'); }
  function burst(x, y) { snd('beat'); setTimeout(() => snd('tear'), 160); if (RW.v4ripple) RW.v4ripple(x, y, { r: 120, d: 0.6, bend: true }); else WAVES.push({ x, y, t: 0, d: 0.9, floor: P.y + P.h });   /* (Caleb 2026-12-20) a clear ripple, the red fangs stay */ FX.shake && FX.shake(4, 0.25); FX.burst && FX.burst(x, y, ['#ff3a50', '#ffffff', '#c01020'], 40, 300, { add: true, kind: 'spark', life: 0.5 });
    for (let i = 0; i < 8; i++) FANGS.push({ cx: x, cy: y, a0: i / 8 * Math.PI * 2, t: 0, hit: new Set(), x, y, tr: [] }); }
  // ---------------- (Caleb 2026-12-21) blood: a big red burst on each hit, a pool on the floor that slows enemies, a heal
  // for you, splatters on nearby walls; the last hit is a world-ending blood boom
  const HB = { on: false, k: 0, beat: 0, rings: [], release: 0, veins: null }, POOLS = [], SPLATS = [];
  const floorBelow = (x, y) => { let ty = Math.floor(y / TS); for (let n = 0; n < 8 && !WD.solid(Math.floor(x / TS), ty); n++) ty++; return WD.solid(Math.floor(x / TS), ty) && !WD.solid(Math.floor(x / TS), ty - 1) ? ty * TS : null; };
  function bloodHit(x, y) { FX.burst && FX.burst(x, y, ['#ff2a3a', '#a00818', '#ffe0e4', '#600010'], 50, 300, { add: false, kind: 'spark', life: 0.7 }); FX.flashA = Math.max(FX.flashA || 0, 0.25); FX.flashC = '#ff2040'; FX.shake && FX.shake(6, 0.2); snd('tear'); snd('ting');
    const mx = P.maxHp ? P.maxHp() : 100; P.hp = Math.min(mx, P.hp + mx * 0.03); FX.text && FX.text(pc().x, P.y - 8, '+' + Math.round(mx * 0.03), '#7ae07a');   /* heals you for each enemy hit */
    const fy = floorBelow(x, y); if (fy != null) POOLS.push({ x, y: fy, r: 18 + Math.random() * 10, t: 0, seed: Math.random() * 99 });   /* a blood pool that slows */
    for (const sd of [-1, 1]) for (let d = 1; d <= 4; d++) { const tx = Math.floor(x / TS) + sd * d, ty = Math.floor(y / TS); if (WD.solid(tx, ty)) { SPLATS.push({ x: sd > 0 ? tx * TS : (tx + 1) * TS, y: y + (Math.random() - 0.5) * 12, sd: -sd, t: 0, seed: Math.random() * 99 }); break; } }   /* splatters on the walls */
    if (SPLATS.length > 40) SPLATS.splice(0, SPLATS.length - 40); if (POOLS.length > 24) POOLS.splice(0, POOLS.length - 24); }
  function bloodBoom(x, y, n) { hv('worldEnd', 0, 1); hv('wetTear', 0.05, 1.3); FX.flashA = Math.max(FX.flashA || 0, 0.55); FX.flashC = '#ff1030'; FX.shake && FX.shake(12, 0.6); if (RW.v4ripple) RW.v4ripple(x, y, { r: 200, d: 0.8, bend: true, push: true, power: 600 });
    FX.burst && FX.burst(x, y, ['#ff2a3a', '#a00818', '#ffe0e4', '#600010'], 120, 480, { add: false, kind: 'spark', life: 1 }); WAVES.push({ x, y, t: 0, d: 1, floor: P.y + P.h });
    foes().forEach((e) => { const q = ctr(e), d = Math.hypot(q.x - x, q.y - y); if (d < 140) hurt(e, ODMG * n); });
    for (let k = 0; k < 6; k++) { const px = x + (Math.random() - 0.5) * 160, fy = floorBelow(px, y); if (fy != null) POOLS.push({ x: px, y: fy, r: 16 + Math.random() * 16, t: 0, seed: Math.random() * 99 }); }
    for (let k = 0; k < 8; k++) bloodHit(x + (Math.random() - 0.5) * 60, y + (Math.random() - 0.5) * 40); }
  // (Caleb 2026-12-19) a fully charged Blood Orbit: each blade ends in a small fang burst (4 fangs, a small ring)
  function fangPop(x, y) { snd('tear'); WAVES.push({ x, y, t: 0, d: 0.5, floor: P.y + P.h }); for (let i = 0; i < 4; i++) FANGS.push({ cx: x, cy: y, a0: i / 4 * Math.PI * 2 + Math.random(), t: 0, hit: new Set(), x, y, tr: [] }); }
  const spark = (x, y) => { FX.burst && FX.burst(x, y, ['#ff3a50', '#ffe0e4', '#c01020'], 14, 200, { add: true, kind: 'spark', life: 0.4 }); if (FX.light) FX.light(x, y, 0.9, 0.2, 0.3); };
  // (Caleb 2026-12-19) right click: Blood Orbit, charged by holding. It starts with 4 blades spinning round you; while you
  // hold, one more joins every 0.5 s (up to 12) and the ring grows wider. They cut whatever they touch (70 each, each enemy
  // at most every 0.4 s). Let go (or after 8 s) and every blade flies off at the nearest enemies. 8 s before the next one.
  // Sound: the whirring blades and a heartbeat together.
  const ORB = { on: false, t: 0, cd: 0, hit: new Map(), a: 0, n: 4, beatT: 0, held: false }, ODMG = 140 /* (Caleb 2026-12-20) 2x */, MAXB = 12;
  function orbStart() { ORB.on = true; ORB.t = 0; ORB.a = 0; ORB.n = 4; ORB.beatT = 0; ORB.hit.clear(); snd('beat'); WAVES.push({ x: pc().x, y: pc().y, t: 0, d: 0.6, floor: P.y + P.h }); FX.shake && FX.shake(2, 0.15); }
  const orbR = () => (34 + (ORB.n - 4) * 3) * (1 + 0.12 * Math.max(0, 1 - ((ORB.t % 0.65) / 0.18)));   // (Caleb) the ring pulses out with each heartbeat
  function orbPos(k) { const c = pc(), a = ORB.a + k * 6.283 / ORB.n, grow = Math.min(1, ORB.t / 0.25), R = orbR(); return { x: c.x + Math.cos(a) * R * grow, y: c.y + Math.sin(a) * R * 0.8 * grow, a }; }
  function orbStep(dt) { ORB.cd -= dt; if (RW.v4noCd && ORB.cd > 1) ORB.cd = 0;   /* arena: long waits cleared, click cooldowns kept */ if (holding() && RW.v4cue) RW.v4cue.cool(ORB.cd, 8); if (!ORB.on) return; if (RW.v4cue) RW.v4cue.charge(Math.min(1, (ORB.n - 4) / (MAXB - 4))); ORB.t += dt; ORB.a += dt * (9 + Math.min(1, ORB.t) * 5 + ORB.n * 0.9);   // spins faster as more blades join
    const n0 = ORB.n; ORB.n = Math.min(MAXB, 4 + Math.floor(ORB.t / 0.5)); if (ORB.n > n0) { snd('ting'); spark(pc().x, pc().y); if (ORB.n === MAXB) { snd('thrum'); ORB.flash = 0.35; FX.flashA = Math.max(FX.flashA || 0, 0.25); FX.flashC = '#ffb0bc'; FX.shake && FX.shake(3, 0.2); WAVES.push({ x: pc().x, y: pc().y, t: 0, d: 0.7, floor: P.y + P.h }); } }
    ORB.flash = Math.max(0, (ORB.flash || 0) - dt);
    ORB.beatT -= dt; if (ORB.beatT <= 0) { const kq = Math.min(1, ORB.t / 4); ORB.beatT = 0.9 - 0.55 * kq; snd('beat'); HB.beat = 1; HB.k = kq; HB.rings.push({ t: 0 }); FX.shake && FX.shake(2 + kq * 5, 0.15); if (kq > 0.3) hv('shriek', 0.05, 0.3 + kq * 0.6, 0.5); }   /* (Caleb 2026-12-21) the heartbeat grows faster; every beat: an edge flash, a ring across the screen, a thump; a low metal shriek under it */
    HB.on = true; HB.k = Math.min(1, ORB.t / 4);
    { const c = pc(), R = orbR() + 70; foes().forEach((e) => { if (e.boss || E.boss === e) return; const q = ctr(e), dx = c.x - q.x, dy = c.y - q.y, d = Math.hypot(dx, dy) || 1; if (d > R || d < orbR() * 0.7) return; const pull = 260 * (ORB.n / MAXB + 0.4); e.vx = (e.vx || 0) * 0.85 + dx / d * pull * dt * 6; e.vy = (e.vy || 0) * 0.85 + dy / d * pull * dt * 6; }); }   // (Caleb) the ring pulls enemies in
    for (let k = 0; k < ORB.n; k++) { const q = orbPos(k); TR.push({ x: q.x, y: q.y, t: 0, w: 2 }); if (AFT.length < 160) AFT.push({ x: q.x, y: q.y, rot: ORB.a * 3 + k, t: 0 });   // red afterimages
      foes().forEach((e) => { const last = ORB.hit.get(e) || -9; if (ORB.t - last > 0.4 && inBox(e, q.x, q.y, 6)) { ORB.hit.set(e, ORB.t); RW.__v4smallHit = true; try { hurt(e, ODMG); } finally { RW.__v4smallHit = false; } snd('ting'); spark(q.x, q.y); } }); }
    if ((!ORB.held && ORB.t > 0.3) || ORB.t >= 8 || !holding() || P.dead) { ORB.on = false; ORB.cd = 8; const m = RW.mouseWorld ? RW.mouseWorld() : pc(); const one = foes().map((e) => ({ e, d: Math.hypot(ctr(e).x - m.x, ctr(e).y - m.y) })).filter((o) => o.d < 420).sort((a, b) => a.d - b.d)[0];   // (Caleb) every blade dives at the one enemy nearest the mouse
      { const c = pc(), kk = ORB.n / MAXB; FX.flashA = Math.max(FX.flashA || 0, 0.25 + kk * 0.3); FX.flashC = '#ff8090'; FX.shake && FX.shake(3 + kk * 6, 0.3); if (RW.v4ripple) RW.v4ripple(c.x, c.y, { r: 90 + kk * 90, d: 0.5, bend: true }); FX.burst && FX.burst(c.x, c.y, ['#ff3a50', '#ffffff', '#c01020'], 30 + Math.round(kk * 40), 320, { add: true, kind: 'spark', life: 0.5 }); snd('thrum'); }   // a bigger, flashier release
      { const c = pc(), m2 = RW.mouseWorld ? RW.mouseWorld() : { x: c.x + (P.face || 1) * 200, y: c.y }, a = Math.atan2(m2.y - c.y, m2.x - c.x), tgt = one ? one.e : null; STARS.push({ x: c.x, y: c.y, vx: Math.cos(a) * 560, vy: Math.sin(a) * 560, tgt, hit: new Set(), bounces: 0, t: 0, rot: 0, huge: true, n: ORB.n, dmg: ODMG * 2 * ORB.n });   /* (Caleb 2026-12-21) every blade merges into one enormous blade */
        hv('wetTear', 0, 1.2); hv('shriek', 0, 1, 0.8); hv('sub', 0, 0.8); HB.on = false; HB.release = 1; }
      snd('throw'); } }
  function step(dt) {
    orbStep(dt);
    for (let i = STARS.length - 1; i >= 0; i--) { const s = STARS[i]; s.t += dt; s.rot += dt * 26; TR.push({ x: s.x, y: s.y, t: 0, w: s.big ? 3 : 2 });
      if (s.tgt && !s.tgt.dead) { const q = ctr(s.tgt), want = Math.atan2(q.y - s.y, q.x - s.x), sp = Math.hypot(s.vx, s.vy); let cur = Math.atan2(s.vy, s.vx), d = want - cur; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283; cur += Math.max(-1, Math.min(1, d)) * Math.min(1, dt * 12); s.vx = Math.cos(cur) * sp; s.vy = Math.sin(cur) * sp; }
      s.x += s.vx * dt; s.y += s.vy * dt;
      const wall = WD.solid && WD.solid(Math.floor(s.x / TS), Math.floor(s.y / TS));
      if (s.huge) { const e = foes().find((f) => !s.hit.has(f) && inBox(f, s.x, s.y, 18));
        if (e) { s.hit.add(e); hurt(e, s.dmg); s.bounces++; bloodHit(s.x, s.y); const q = ctr(e), next = foes().filter((f) => !s.hit.has(f)).map((f) => ({ f, d: Math.hypot(ctr(f).x - q.x, ctr(f).y - q.y) })).filter((o) => o.d < 320).sort((a, b) => a.d - b.d)[0];
          if (s.bounces >= 5 || !next) { bloodBoom(s.x, s.y, s.n); STARS.splice(i, 1); continue; } s.tgt = next.f; const nq = ctr(next.f), na = Math.atan2(nq.y - s.y, nq.x - s.x); s.vx = Math.cos(na) * 620; s.vy = Math.sin(na) * 620; continue; }
        if (s.t > 2.2) { bloodBoom(s.x, s.y, s.n); STARS.splice(i, 1); } continue; }   /* it tears through rock: only its hits or its time end it */
      if (s.big) { const e = foes().find((f) => inBox(f, s.x, s.y, 6)); if (e || wall || s.t > 0.45) { if (e) hurt(e, DMG * 2); burst(s.x, s.y); STARS.splice(i, 1); } continue; }
      const e = foes().find((f) => !s.hit.has(f) && inBox(f, s.x, s.y, 4));
      if (e) { s.hit.add(e); hurt(e, DMG); snd('ting'); spark(s.x, s.y); s.bounces++; const q = ctr(e), next = foes().filter((f) => !s.hit.has(f)).map((f) => ({ f, d: Math.hypot(ctr(f).x - q.x, ctr(f).y - q.y) })).filter((o) => o.d < 220).sort((a, b) => a.d - b.d)[0];
        if (s.bounces >= 3 || !next) { spark(s.x, s.y); if (s.fang) fangPop(s.x, s.y); STARS.splice(i, 1); continue; } s.tgt = next.f; const nq = ctr(next.f), na = Math.atan2(nq.y - s.y, nq.x - s.x); s.vx = Math.cos(na) * 640; s.vy = Math.sin(na) * 640; continue; }
      if (wall || s.t > 1.4) { spark(s.x, s.y); if (s.fang) fangPop(s.x, s.y); STARS.splice(i, 1); } }
    for (let i = FANGS.length - 1; i >= 0; i--) { const f = FANGS[i]; f.t += dt; const out = Math.min(1, f.t / 0.35), back = Math.max(0, (f.t - 0.55) / 0.8), curl = back * 2.6, r = 78 * out * (1 - back), c = pc();
      const sx = f.cx + Math.cos(f.a0 + curl) * r, sy = f.cy + Math.sin(f.a0 + curl) * r * 0.85, nx = sx + (c.x - sx) * back * back, ny = Math.min(sy + (c.y - sy) * back * back, P.y + P.h - 4);
      f.ang = Math.atan2(ny - f.y, nx - f.x); f.tr.push([f.x, f.y]); if (f.tr.length > 14) f.tr.shift(); f.x = nx; f.y = ny;
      foes().forEach((e) => { if (!f.hit.has(e) && inBox(e, f.x, f.y, 6)) { f.hit.add(e); hurt(e, DMG); spark(f.x, f.y); } });
      if (back >= 1) FANGS.splice(i, 1); }
    for (let i = WAVES.length - 1; i >= 0; i--) { WAVES[i].t += dt; if (WAVES[i].t > WAVES[i].d) WAVES.splice(i, 1); }
    for (let i = POOLS.length - 1; i >= 0; i--) { const q = POOLS[i]; q.t += dt; if (q.t > 8) { POOLS.splice(i, 1); continue; } foes().forEach((e) => { const b = boxOf(e); if (b.x + b.w > q.x - q.r && b.x < q.x + q.r && Math.abs(b.y + b.h - q.y) < 10) { const k = (e.boss || E.boss === e) ? 0.9 : 0.55; e.vx = (e.vx || 0) * k; e.v4slowT = 0.2; } }); }   /* the pools slow enemies */
    for (let i = SPLATS.length - 1; i >= 0; i--) { SPLATS[i].t += dt; if (SPLATS[i].t > 12) SPLATS.splice(i, 1); }
    HB.beat = Math.max(0, HB.beat - dt * 2.5); HB.release = Math.max(0, HB.release - dt * 2); for (let i = HB.rings.length - 1; i >= 0; i--) { HB.rings[i].t += dt; if (HB.rings[i].t > 0.9) HB.rings.splice(i, 1); } if (!ORB.on) HB.on = false;
    for (let i = TR.length - 1; i >= 0; i--) { TR[i].t += dt; if (TR[i].t > 0.3) TR.splice(i, 1); }
    for (let i = AFT.length - 1; i >= 0; i--) { AFT[i].t += dt; if (AFT[i].t > 0.22) AFT.splice(i, 1); }
    whirSet(STARS.length > 0 || FANGS.length > 0 || ORB.on);
  }
  const baseSwing = P.startSwing; P.startSwing = function () { if (holding()) return; return baseSwing.apply(this, arguments); };
  const baseActions = P.actions;
  P.actions = function (dt) {
    const I = RW.input, blocked = RW.ui && RW.ui.blocking && RW.ui.blocking(); throwCd -= dt; if (RW.v4noCd && throwCd > 1) throwCd = 0;   /* arena: long waits cleared, click cooldowns kept */
    if (holding() && I && I.act && !blocked && !P.dead && I.act('use')) { I.__v4eat = true; if (!ORB.on && ORB.cd <= 0) orbStart(); }
    ORB.held = !!(holding() && I && I.act && I.act('use'));
    if (holding() && I && I.act && !blocked && !P.dead && !ORB.on && (I.act('attack') || (I.actHit && I.actHit('attack'))) && throwCd <= 0)   /* quick clicks count too */ { throwCd = 0.5; count++; if (count % 5 === 0) special(); else fan(); }
    try { step(dt); } catch (e) { /* next frame */ }
    return baseActions.apply(this, arguments);
  };
  // ---------------- drawing ----------------
  // (Caleb 2026-12-21) the giant blood heart, drawn small in pixels and scaled up: two chambers, the great vessels on top, veins
  const HEART = (() => { const W2 = 44, H2 = 46, c = mk(W2, H2), g = c.ctx, px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
    for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { const u = (x - W2 / 2) / (W2 / 2), v = (y - 14) / 30; const inH = (Math.pow(u, 2) + Math.pow(v * 1.1 - Math.sqrt(Math.abs(u)) * 0.55, 2)) < 0.85 && y > 8;
      if (inH) { const sh = 0.5 + 0.5 * (-u * 0.6 - v * 0.5), n = Math.sin(x * 1.7 + y * 0.9) * 0.08; px(x, y, sh + n > 0.75 ? '#e83048' : sh + n > 0.5 ? '#b01428' : sh + n > 0.3 ? '#800c1c' : '#4a0410'); } }
    [[16, 2, 5, 10, '#a01828'], [23, 0, 6, 11, '#c02034'], [30, 3, 4, 9, '#901020']].forEach(([x, y, w, h, col]) => { g.fillStyle = col; g.fillRect(x, y, w, h); g.fillStyle = '#ff6070'; g.fillRect(x + 1, y, 1, h - 2); });   /* the great vessels */
    g.fillStyle = '#ff8090'; for (let k = 0; k < 9; k++) { const x = 12 + k * 2, y = 14 + Math.round(Math.sin(k) * 2) + k; g.fillRect(x, y, 1, 1); }   /* a highlight */
    g.fillStyle = '#300008'; [[20, 16, 1, 18], [21, 33, 4, 1], [13, 22, 6, 1], [28, 20, 1, 12], [29, 31, 5, 1]].forEach(([x, y, w, h]) => g.fillRect(x, y, w, h));   /* veins and the groove between chambers */
    c.__noHD = true; return c; })();
  const VEINS = (() => { const out = []; for (let i = 0; i < 18; i++) { const side = i % 4, pts = []; let x = side === 0 ? 0 : side === 1 ? 1 : Math.random(), y = side === 2 ? 0 : side === 3 ? 1 : Math.random(); const ang = side === 0 ? 0 : side === 1 ? Math.PI : side === 2 ? Math.PI / 2 : -Math.PI / 2; let a = ang;
      for (let k = 0; k < 14; k++) { pts.push([x, y]); a += (Math.random() - 0.5) * 0.9; x += Math.cos(a) * 0.022; y += Math.sin(a) * 0.022 * 1.6; } out.push({ pts, br: Math.floor(4 + Math.random() * 6) }); } return out; })();   /* veins creeping in from the screen edges */
  { const bU = FX.drawUnder; FX.drawUnder = function (g, cam) { const r = bU.apply(this, arguments); try { if (!(HB.on || HB.release > 0)) return r; const c = pc(), v = RW.view || { w: 800, h: 450 }, Hh = v.h * 0.5 * (1 + 0.08 * HB.beat), Ww = Hh * HEART.width / HEART.height, a = (HB.on ? 0.25 + 0.5 * HB.k : 0.75 * HB.release);
      g.save(); g.imageSmoothingEnabled = false; g.globalAlpha = a; g.drawImage(HEART, Math.round(c.x - cam.x - Ww / 2), Math.round(c.y - cam.y - Hh * 0.55), Math.round(Ww), Math.round(Hh)); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * HB.beat * 0.6; g.drawImage(HEART, Math.round(c.x - cam.x - Ww / 2), Math.round(c.y - cam.y - Hh * 0.55), Math.round(Ww), Math.round(Hh)); g.restore(); } catch (e) { /* only a look */ } return r; }; }   /* half the screen tall, behind you, beating */
  const baseDP = E.drawPlayer;
  E.drawPlayer = function (g, cam, p, look, opts) {
    if (p !== P || !holding()) return baseDP.apply(this, arguments);
    const r = baseDP.call(this, g, cam, p, look, Object.assign({}, opts || {}, { item: null }));
    try { const c = pc(), f = P.face || 1; g.save(); g.translate(Math.round(c.x + f * 9 - cam.x), Math.round(c.y + 2 - cam.y)); g.rotate(performance.now() / 600); g.imageSmoothingEnabled = false; g.drawImage(ART, -8, -8, 16, 16); g.restore(); } catch (e) { /* only a look */ }
    return r;
  };
  const baseOver = FX.drawOver;
  FX.drawOver = function (g, cam) {
    const r = baseOver.apply(this, arguments);
    try { const ox = -cam.x, oy = -cam.y, t = performance.now() / 1000, beat = Math.max(0, Math.sin(t * 6)) ** 4; g.save(); g.imageSmoothingEnabled = false;
      g.globalCompositeOperation = 'lighter'; TR.forEach((q) => { const a = 1 - q.t / 0.3; g.globalAlpha = 0.5 * a; g.fillStyle = '#ff3a50'; g.fillRect(Math.round(q.x + ox - q.w / 2), Math.round(q.y + oy - q.w / 2), q.w, q.w); }); g.globalAlpha = 1;
      // the round shockwave, kept above the floor
      WAVES.forEach((w) => { const v = w.t / w.d, sc = 8 + v * 110; g.save(); g.beginPath(); g.rect(w.x + ox - 400, w.floor + oy - 800, 800, 800); g.clip();
        const grd = g.createRadialGradient(w.x + ox, w.y + oy, 0, w.x + ox, w.y + oy, sc); grd.addColorStop(0, 'rgba(' + RED + ',0)'); grd.addColorStop(0.85, 'rgba(' + RED + ',' + 0.18 * (1 - v) + ')'); grd.addColorStop(1, 'rgba(' + RED + ',0)'); g.fillStyle = grd; g.fillRect(w.x + ox - sc, w.y + oy - sc, sc * 2, sc * 2);
        [[4, RED], [1.5, '255,230,235']].forEach(([lw, col]) => { g.strokeStyle = 'rgba(' + col + ',' + (1 - v) + ')'; g.lineWidth = lw; g.beginPath(); for (let i = 0; i <= 64; i++) { const th = i / 64 * Math.PI * 2, rr = sc + Math.sin(th * 9 + w.t * 20) * 1.8; const px = w.x + ox + Math.cos(th) * rr, py = w.y + oy + Math.sin(th) * rr; if (i) g.lineTo(px, py); else g.moveTo(px, py); } g.stroke(); });   /* (Caleb) just a circle */ g.restore(); });
      // fangs: blood-red streaks, then the tooth
      FANGS.forEach((f) => { g.lineCap = 'round'; for (let k = 1; k < f.tr.length; k++) { const u = k / f.tr.length; g.globalAlpha = 0.7 * u; g.strokeStyle = '#c01020'; g.lineWidth = 1 + u * 2.5; g.beginPath(); g.moveTo(f.tr[k - 1][0] + ox, f.tr[k - 1][1] + oy); g.lineTo(f.tr[k][0] + ox, f.tr[k][1] + oy); g.stroke(); } g.globalAlpha = 1; });
      g.globalCompositeOperation = 'source-over';
      FANGS.forEach((f) => { g.save(); g.translate(Math.round(f.x + ox), Math.round(f.y + oy)); g.rotate(f.ang || 0); g.shadowColor = '#ff2a40'; g.shadowBlur = 7; g.scale(1.3, 1.3); for (let k = 0; k < 13; k++) { const kk = k / 13, wd = Math.max(1, Math.round(3.4 * (1 - kk))); g.fillStyle = k < 3 ? '#c01828' : k > 11 ? '#ffffff' : '#d8d0bc'; g.fillRect(k - 6, -wd / 2 - kk * kk * 3, 1, wd); g.fillStyle = '#efe8d8'; g.fillRect(k - 6, -wd / 2 - kk * kk * 3, 1, 1); } g.restore(); });
      AFT.forEach((q) => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 * (1 - q.t / 0.22); g.translate(Math.round(q.x + ox), Math.round(q.y + oy)); g.rotate(q.rot); g.drawImage(ART, -ART.width / 2, -ART.height / 2); g.restore(); });   // red afterimages
      if (ORB.on) for (let k = 0; k < ORB.n; k++) { const q = orbPos(k); g.save(); g.translate(Math.round(q.x + ox), Math.round(q.y + oy)); g.rotate(t * 30 + k); g.drawImage(ART, -ART.width / 2, -ART.height / 2); g.restore();
        g.globalCompositeOperation = 'lighter'; const go = g.createRadialGradient(q.x + ox, q.y + oy, 0, q.x + ox, q.y + oy, 13); go.addColorStop(0, ORB.flash > 0 || ORB.n === MAXB ? 'rgba(255,220,225,' + (0.5 + ORB.flash * 1.4).toFixed(2) + ')' : 'rgba(' + RED + ',0.55)'); go.addColorStop(1, 'rgba(' + RED + ',0)'); g.fillStyle = go; g.fillRect(q.x + ox - 13, q.y + oy - 13, 26, 26); g.globalCompositeOperation = 'source-over'; if (FX.light) FX.light(q.x, q.y, 0.4, 0.08, 0.12); }
      STARS.forEach((s) => { if (s.huge) return; const img = s.big ? BIG : ART, SC = 1.7; g.save(); g.translate(Math.round(s.x + ox), Math.round(s.y + oy)); g.rotate(s.rot); g.shadowColor = '#ff2a40'; g.shadowBlur = 12; g.drawImage(img, -img.width * SC / 2, -img.height * SC / 2, img.width * SC, img.height * SC);   /* (Caleb 2026-12-20) bigger, with a red glow in the blade's own shape */ g.restore();
        g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(s.x + ox, s.y + oy, 0, s.x + ox, s.y + oy, s.big ? 22 : 12); gr.addColorStop(0, 'rgba(' + RED + ',' + (0.5 + beat * 0.3) + ')'); gr.addColorStop(1, 'rgba(' + RED + ',0)'); g.fillStyle = gr; g.fillRect(s.x + ox - 22, s.y + oy - 22, 44, 44); g.globalCompositeOperation = 'source-over'; if (FX.light) FX.light(s.x, s.y, 0.6, 0.12, 0.2); });
      // blood pools on the floor: chunky pixels, glossy, never inside walls
      POOLS.forEach((q) => { const sp = Math.min(1, q.t / 0.3), fade = q.t < 6 ? 1 : 1 - (q.t - 6) / 2, R2 = q.r * sp; g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = fade;
        for (let dx = -R2; dx <= R2; dx += 2) { const tx = Math.floor((q.x + dx) / TS), ty = Math.floor(q.y / TS); if (!WD.solid(tx, ty) || WD.solid(tx, ty - 1)) continue; const h = Math.round(2 + 2 * Math.sqrt(Math.max(0, 1 - (dx / (R2 + 1)) ** 2))); g.fillStyle = '#6a0614'; g.fillRect(Math.round(q.x + dx + ox), Math.round(q.y + oy) - h + 1, 2, h); g.fillStyle = '#a00c20'; g.fillRect(Math.round(q.x + dx + ox), Math.round(q.y + oy) - h + 1, 2, 1); }
        g.fillStyle = 'rgba(255,170,180,0.8)'; g.fillRect(Math.round(q.x + ox - R2 * 0.3), Math.round(q.y + oy) - 3, 3, 1); g.restore(); });
      // splatters on the walls, with drips running down
      SPLATS.forEach((q) => { const fade = q.t < 9 ? 1 : 1 - (q.t - 9) / 3; g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = fade; let sd = q.seed; const rnd = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
        for (let k = 0; k < 10; k++) { const dy = (rnd() - 0.5) * 16, w = 1 + Math.round(rnd() * 3), x = Math.round(q.x + ox + q.sd * rnd() * 3), y = Math.round(q.y + oy + dy); g.fillStyle = rnd() < 0.5 ? '#8a0818' : '#c01028'; g.fillRect(q.sd > 0 ? x : x - w, y, w, 2); if (k < 3) { const L = Math.min(14, q.t * 6 * (0.5 + rnd())); g.fillStyle = '#7a0614'; g.fillRect(q.sd > 0 ? x : x - 1, y, 1, Math.round(L)); } } g.restore(); });
      // the enormous blade, with a heavy red trail
      STARS.forEach((s2) => { if (!s2.huge) return; g.save(); g.translate(Math.round(s2.x + ox), Math.round(s2.y + oy)); g.rotate(s2.rot); g.shadowColor = '#ff2a40'; g.shadowBlur = 18; g.drawImage(HUGE, -HUGE.width * 1.3, -HUGE.height * 1.3, HUGE.width * 2.6, HUGE.height * 2.6); g.restore(); });
      g.restore(); } catch (e) { /* only a look */ }
    // (Caleb 2026-12-21) on every heartbeat while charging: red at the screen's edges, a ring rolling across, veins creeping in
    try { if (HB.on || HB.rings.length || HB.release > 0) { const W2 = g.canvas.width, H2 = g.canvas.height, k = HB.k; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
        const ea = (HB.on ? HB.beat * (0.25 + 0.4 * k) + 0.08 * k : 0) + HB.release * 0.4; if (ea > 0.01) { const gr = g.createRadialGradient(W2 / 2, H2 / 2, Math.min(W2, H2) * 0.3, W2 / 2, H2 / 2, Math.max(W2, H2) * 0.72); gr.addColorStop(0, 'rgba(160,0,20,0)'); gr.addColorStop(1, 'rgba(190,0,25,' + Math.min(0.85, ea) + ')'); g.fillStyle = gr; g.fillRect(0, 0, W2, H2); }
        HB.rings.forEach((q) => { const u = q.t / 0.9, sx = (pc().x - cam.x) / (RW.view ? RW.view.w : W2) * W2, sy = (pc().y - cam.y) / (RW.view ? RW.view.h : H2) * H2; g.strokeStyle = 'rgba(255,40,60,' + 0.5 * (1 - u) + ')'; g.lineWidth = Math.max(2, W2 / 200) * (1 - u * 0.5); g.beginPath(); g.arc(sx, sy, u * Math.hypot(W2, H2) * 0.8, 0, 6.283); g.stroke(); });
        if (HB.on && k > 0.05) { const px = Math.max(1, Math.round(W2 / 400)); VEINS.forEach((vn) => { const n = Math.floor(vn.pts.length * Math.min(1, k * 1.2)); g.fillStyle = 'rgba(' + (150 + Math.round(90 * HB.beat)) + ',10,30,' + (0.55 + 0.35 * HB.beat) + ')'; for (let i = 0; i < n; i++) { const [x, y] = vn.pts[i], w = Math.max(px, Math.round(px * 3 * (1 - i / vn.pts.length))); g.fillRect(Math.round(x * W2), Math.round(y * H2), w, w); if (i === vn.br && n > i + 2) { const [x2, y2] = vn.pts[i + 2]; g.fillRect(Math.round((x + x2) / 2 * W2 + w * 3), Math.round((y + y2) / 2 * H2 - w * 3), px, px); } } }); }
        g.restore(); } } catch (e) { /* only a look */ }
    return r;
  };
  RW.v4heartrender = { ORB, give() { P.add(ID, 1); RW.ui && RW.ui.dirty && RW.ui.dirty(); RW.ui && RW.ui.toast && RW.ui.toast('The Heartrender: click to throw a fan of 3; every 5th throw bursts into fangs. Right click: Blood Orbit.'); }, ID };
})(window.RW);

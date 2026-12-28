// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere (this site, Caleb 2026-12-19: "add much more unnecessary vfx to all the weapons", then "more realistic vfx and
// even more"): extra effects on every weapon. The four legendaries (sword, staff, bow, shield) get the full show in their
// own colours; every other weapon gets a smaller version in its own colour (fire orange, poison green, lightning cyan,
// otherwise warm white-gold).
//  Realistic: sparks fly in arcs and fall under gravity; hits and kills throw up smoke and bits of debris; light flashes
//  light up the cave around them; shockwaves are soft glowing waves; the aura is flickering tongues of light rising off
//  you; lightning branches, and sometimes strikes down to the ground; orbiting motes leave streaks.
//  * While held: the aura, motes orbiting you, rising sparks and embers, crackling lightning, a glow on the floor under
//    you (kept to the floor line), afterimages when you move fast.
//  * Every attack: a flash and a spray of sparks from the weapon, a ring.
//  * Every hit: a big spray of sparks, smoke, two soft waves, glyphs popping, a light flash, a small shake; crits flash.
//  * Every kill: an explosion of light, sparks, smoke and debris, a shockwave, a column of embers.
//  Round 3 (Caleb: more realistic): sparks are streaks that bounce off the floor, bright things bloom, no floating glyphs,
//  the air ripples (heat shimmer) around shockwaves and above you, flashes light the walls and floor, lightning flickers
//  and lingers, and dust is kicked up off the ground.
(function (RW) {
  'use strict';
  const P = RW.player, E = RW.ent, FX = RW.fx; if (!P || !E || !FX) return;
  const LEG = {
    v4_heirloom: { k: 'flame', c: ['#ffffff', '#efe4ff', '#b88cff', '#7a3aff', '#3a1a8a'], rgb: '170,110,255', glyph: '#efe4ff', s: 1.6 },
    v4_runestaff: { k: 'rune', c: ['#ffffff', '#efe4ff', '#c8a8ff', '#9a5aff', '#5a2ab0'], rgb: '180,120,255', glyph: '#e0d0ff', s: 1.6 },
    v4_lastconst: { k: 'stars', c: ['#ffffff', '#e0ecff', '#9ab8ff', '#5a7aff', '#1a2a6a'], rgb: '110,160,255', glyph: '#ffffff', s: 1.6 },
    v4_aegis: { k: 'ward', c: ['#fff0c0', '#ffc050', '#ff7a20', '#8a5ac8', '#3a1408'], rgb: '255,120,40', glyph: '#ffc890', s: 1.6 },
    v4_heartrender: { k: 'blood', c: ['#ffffff', '#ffe0e4', '#ff3a50', '#c01020', '#5a0810'], rgb: '255,50,70', glyph: '#ffe0e4', s: 1.6 } };
  const SMALL = { fire: { c: ['#fff0c0', '#ffc060', '#ff7a20', '#c03a10', '#5a1a08'], rgb: '255,140,60' }, poison: { c: ['#f0ffd0', '#b8f080', '#6ad84a', '#2a8a2a', '#123a12'], rgb: '120,230,90' },
    lightning: { c: ['#ffffff', '#d0f4ff', '#7ae0ff', '#3a9ad8', '#14405a'], rgb: '120,220,255' }, plain: { c: ['#ffffff', '#fff0c8', '#ffd080', '#c08040', '#604020'], rgb: '255,210,140' } };
  // (Caleb) Settings > Performance > Weapon effects: Full, Less, Off. The heat shimmer is off in Performance mode.
  const ST = RW.store, level = () => { try { if (RW.v4hunt && RW.v4hunt.IN) { const h = P.held && P.held(); if (!h || !LEG[h.id]) return 'off'; }   /* (Caleb 2026-12-28) on a hunt a hit is only stone chips and dust */ return ST.get('v4_wfx', 'full'); } catch (e) { return 'full'; } };
  const perf = () => !!(RW.v3perf && RW.v3perf.mode), shimmerOn = () => level() === 'full' && !perf();
  const theme = () => { const L = level(); if (L === 'off') return null; const t0 = theme0(); if (!t0 || L === 'full') return t0; return Object.assign({}, t0, { s: t0.s * 0.4, less: true }); };
  const CROWN = { k: 'crown', c: ['#ffffff', '#efe4ff', '#c8a8ff', '#8a5ae0', '#3a2260'], rgb: '180,120,255', glyph: '#efe4ff', s: 1.6 };   // the worn crown-helm gets the full show
  const theme0 = () => { const h = P.held && P.held(); if (h && LEG[h.id]) return LEG[h.id]; if (RW.v4crown && RW.v4crown.wearing()) return CROWN; if (!h) return null; const it = RW.ITEMS[h.id] || h; if (it.kind !== 'weapon' && !it.dmg) return null;
    const b = SMALL[it.fx] || SMALL.plain; return { k: 'small', c: b.c, rgb: b.rgb, glyph: b.c[1], s: 0.45, el: !!SMALL[it.fx] && it.fx !== 'plain' }; };
  const pc = () => ({ x: P.x + P.w / 2, y: P.y + P.h / 2 });
  // (Caleb 2026-12-19) faint normally, full in fights: full for 4 s after you attack, hit or get hit, then fading over 1.5 s
  let fightAt = -99; const fightNow = () => { fightAt = performance.now() / 1000; };
  const fight = () => { const d = performance.now() / 1000 - fightAt; return d < 4 ? 1 : Math.max(0.3, 1 - (d - 4) / 1.5 * 0.7); };
  RW.v4fight = { now: fightNow, level: fight };
  // (Caleb 2026-12-20) being touched by an enemy no longer flares the weapon's aura (only your own attacks do)
  const pick = (a) => a[(Math.random() * a.length) | 0];
  const MAXP = 1800, spawn = (o) => { if ((FX.parts ? FX.parts.length : 0) < MAXP && FX.spawn) FX.spawn(o); };
  // sparks that fly in arcs and fall; glowing embers that float; smoke that rises and spreads; debris that drops
  const SP = [], DUST = [], WD = RW.world, TS = RW.TILE || 16;
  function sparks(x, y, th, n, sp, up) { for (let i = 0; i < n && SP.length < 700; i++) { const a = Math.random() * 6.283, v = sp * (0.35 + Math.random() * 0.65); SP.push({ x, y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (up || 60), l: 0.45 + Math.random() * 0.6, m: 1, col: pick(th.c.slice(0, 3)), rgb: th.rgb, b: 0 }); SP[SP.length - 1].m = SP[SP.length - 1].l; } }
  function dust(x, y, n) { for (let i = 0; i < n && DUST.length < 160; i++) { const d = Math.random() < 0.5 ? -1 : 1; DUST.push({ x: x + (Math.random() - 0.5) * 10, y: y - Math.random() * 3, vx: d * (30 + Math.random() * 90), vy: -10 - Math.random() * 30, r: 3 + Math.random() * 4, l: 0.8 + Math.random() * 0.7, m: 1.5 }); } }
  const floorBelow = (x, y) => { const tx = Math.floor(x / TS); let ty = Math.floor(y / TS); for (let k = 0; k < 6; k++, ty++) if (WD.solid && WD.solid(tx, ty)) return ty * TS; return null; };
  function embers(x, y, th, n, sp) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = sp * Math.random(); spawn({ x: x + (Math.random() - 0.5) * 6, y: y + (Math.random() - 0.5) * 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.5 - 30 - Math.random() * 50, life: 0.8 + Math.random() * 0.9, color: pick(th.c.slice(1, 4)), add: true, kind: 'glow', size: Math.random() < 0.3 ? 2 : 1, grav: -30, drag: 0.97 }); } }
  function smoke(x, y, n, col) { for (let i = 0; i < n; i++) spawn({ x: x + (Math.random() - 0.5) * 10, y: y + (Math.random() - 0.5) * 8, vx: (Math.random() - 0.5) * 40, vy: -20 - Math.random() * 40, life: 0.7 + Math.random() * 0.8, color: col || pick(['#2a2630', '#3a3440', '#1c1824']), add: false, kind: 'smoke', size: 3 + Math.random() * 3, grav: -20, drag: 0.95 }); }
  function debris(x, y, n) { for (let i = 0; i < n; i++) { const a = -Math.PI * Math.random(), v = 120 + Math.random() * 220; spawn({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.6 + Math.random() * 0.6, color: pick(['#4a4440', '#2a2622', '#6a6258', '#1a1612']), add: false, kind: 'dot', size: 1 + (Math.random() < 0.4 ? 1 : 0), grav: 900, drag: 0.99 }); } }
  const WAVES = [], POPS = [], ARCS = [], GHOSTS = [], TRAILS = [], RIP = [];
  const wave = (x, y, th, r, d, w) => { WAVES.push({ x, y, rgb: th.rgb, c: th.c, r, d, w: w || 6, t: 0, seed: Math.random() * 100 });
    if (r > 40) { for (let i = 0; i < Math.min(40, r / 3) && SP.length < 700; i++) { const a = Math.random() * 6.283, v = r / d * (0.8 + Math.random() * 0.5); SP.push({ x: x + Math.cos(a) * 6, y: y + Math.sin(a) * 6, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, l: d * 0.9, m: d * 0.9, col: pick(th.c.slice(0, 3)), rgb: th.rgb, b: 0 }); } RIP.push({ x, y, r, t: 0, d }); } };   // (Caleb: less bland) sparks ride out with the wave
  const FLASH = []; const flash = (x, y, th, k) => FLASH.push({ x, y, rgb: th.rgb.split(',').map((v) => +v / 255), k, t: 0, d: 0.25 + 0.2 * k });   // lights the walls and floor for a moment, fading
  // ---------------- every attack ----------------
  let wasA = false, wasU = false, ghostT = 0, arcT = 0, boltT = 3; const killSeen = new WeakSet();
  const bAct = P.actions;
  P.actions = function (dt) {
    const r = bAct.apply(this, arguments);
    try { const th = theme(), I = RW.input, blocked = RW.ui && RW.ui.blocking && RW.ui.blocking(); if (!th || th.k === 'crown' || !I || !I.act || blocked || P.dead) { wasA = wasU = false; return r; }   /* (Caleb 2026-12-20) the crown is armour: clicking with empty hands makes no coloured wave */
      const a = I.act('attack'), u = I.act('use'), c = pc(), m = RW.mouseWorld ? RW.mouseWorld() : { x: c.x + P.face * 50, y: c.y }, ang = Math.atan2(m.y - c.y, m.x - c.x), wx = c.x + Math.cos(ang) * 14, wy = c.y + Math.sin(ang) * 14, S = th.s;
      if ((a && !wasA) || (u && !wasU)) { sparks(wx, wy, th, Math.round(26 * S), 260 * Math.sqrt(S), 40); embers(wx, wy, th, Math.round(10 * S), 60); wave(wx, wy, th, 30 * S, 0.35, 4); flash(wx, wy, th, 0.5 * S); }
      if ((a || u) && Math.random() < S) for (let i = 0; i < Math.ceil(2 * S); i++) spawn({ x: wx + (Math.random() - 0.5) * 8, y: wy + (Math.random() - 0.5) * 8, vx: Math.cos(ang) * 160 + (Math.random() - 0.5) * 80, vy: Math.sin(ang) * 160 + (Math.random() - 0.5) * 80, life: 0.35, color: pick(th.c), add: true, kind: 'spark', size: 1, grav: 400, drag: 0.92 });
      wasA = a; wasU = u;
    } catch (e) { /* only a look */ }
    return r;
  };
  // ---------------- (Caleb 2026-12-20) clear ripples: shockwaves are clear, like air bending, not coloured ----------------
  //  RW.v4ripple(x, y, { r, d, shape: 'ring' | 'floor' | 'cone', a (cone direction), dust, rocks, bend, push, pull, power })
  //  * ring: a full circle; floor: a flat oval along the ground; cone: a wedge pointing at a.
  //  * The ring is a faint bright line with a darker line just inside it (how bent light looks), and the picture inside
  //    ripples (bend; off in Performance mode). dust/rocks kick up from the floor. push/pull move enemies (not bosses) once.
  const CLR = [];
  function ripple(x, y, o) { o = o || {}; const q = { x, y, r: o.r || 40, d: o.d || 0.6, t: 0, shape: o.shape || 'ring', a: o.a || 0, bend: o.bend !== false, w: o.w || 1 };
    if (q.shape === 'floor') { const fy = floorBelow(x, y - 2); if (fy == null || fy - y > 24) { q.shape = 'ring'; q.r *= 0.6; q.bend = false; } else q.y = fy; }   /* (Caleb 2026-12-20) in the air there is no floor: a round ring instead of a flat one */ CLR.push(q); if (CLR.length > 40) CLR.shift();
    if (o.dust || o.rocks) { const fy = floorBelow(x, y - 2); if (fy != null && fy - y < 60) { if (o.dust) dust(x, fy, Math.round(q.r / 5)); if (o.rocks) debris(x, fy - 2, Math.round(q.r / 8)); } }
    if (o.push || o.pull) { const pw = o.power || 420; (E.enemies || []).forEach((e) => { if (e.dead || e.friendly || e.sp === 'v4_dummy') return; const b = e.hitbox ? e.hitbox() : e, ex = b.x + b.w / 2, ey = b.y + b.h / 2, dx = ex - x, dy = ey - y, dd = Math.hypot(dx, dy) || 1; if (dd > q.r) return;
      if (q.shape === 'cone') { let da = Math.atan2(dy, dx) - q.a; if (!(Math.abs(da) < 99)) da = da % 6.2832 || 0; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283; if (Math.abs(da) > 0.7) return; }
      const k = (o.pull ? -1 : 1) * pw * (1 - dd / q.r * 0.5); e.vx = (e.vx || 0) + dx / dd * k; e.vy = (e.vy || 0) + dy / dd * k - (o.pull ? 0 : 120); }); }
    return q; }
  RW.v4ripple = ripple;
  let BENT = 0;   /* (this site, 12-22: lag) the air bends for the 3 newest ripples at most */
  function drawRipples(g, cam, t) { const ox = -cam.x, oy = -cam.y;
    CLR.slice().reverse().forEach((q) => { const a = Math.min(1, q.t / q.d), e = 1 - (1 - a) * (1 - a), rr = q.r * (0.1 + 0.9 * e), k = 1 - a, x = q.x + ox, y = q.y + oy; if (rr < 2) return;
      const path = () => { g.beginPath(); if (q.shape === 'floor') g.ellipse(x, y, rr, rr * 0.22, 0, Math.PI, 0); else if (q.shape === 'cone') g.arc(x, y, rr, q.a - 0.7, q.a + 0.7); else g.arc(x, y, rr, 0, Math.PI * 2); };
      g.save(); g.lineCap = 'round';
      g.globalCompositeOperation = 'source-over'; g.strokeStyle = 'rgba(0,0,0,' + (0.18 * k * q.w).toFixed(3) + ')'; g.lineWidth = 3; g.save(); g.translate(0, 0); const r0 = rr; rr > 4 && (g.beginPath(), q.shape === 'floor' ? g.ellipse(x, y, r0 - 3, (r0 - 3) * 0.22, 0, Math.PI, 0) : q.shape === 'cone' ? g.arc(x, y, r0 - 3, q.a - 0.7, q.a + 0.7) : g.arc(x, y, r0 - 3, 0, Math.PI * 2), g.stroke()); g.restore();
      g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(235,245,255,' + (0.45 * k * q.w).toFixed(3) + ')'; g.lineWidth = 1.5; path(); g.stroke();
      g.strokeStyle = 'rgba(235,245,255,' + (0.12 * k * q.w).toFixed(3) + ')'; g.lineWidth = 5; path(); g.stroke();
      g.restore();
      if (q.bend && shimmerOn() && k > 0.1 && ++BENT <= 3) { const hh = q.shape === 'floor' ? rr * 0.3 : rr; shimmer(g, x - rr, y - hh, rr * 2, q.shape === 'floor' ? hh : hh * 2, 1.8 * k, t); } }); }
  // ---------------- every hit, every kill ----------------
  let lastHit = 0; const bDmg = E.damage;
  E.damage = function (e, n, dir, kn, crit) {
    const r = bDmg.apply(this, arguments);
    try { const th0 = theme(), now = performance.now(), quick = now - lastHit < 130 || !!RW.__v4smallHit; lastHit = now; fightNow(); const th = th0 && quick ? Object.assign({}, th0, { s: th0.s * 0.3 }) : th0;   // back-to-back hits get small effects, so rapid hitters don't blind you
      if (th && e && e !== P) { const b = e.hitbox ? e.hitbox() : e, hp = e.__hp && now - e.__hp.t < 40 ? e.__hp : null, x = hp ? hp.x : b.x + b.w / 2, y = hp ? hp.y : b.y + b.h / 2, S = th.s, big = (n > 600 || crit) && !quick;
        sparks(x, y, th, Math.round((big ? 26 : 12) * S), (big ? 300 : 200) * Math.sqrt(S), 70); embers(x, y, th, Math.round(5 * S), 70); smoke(x, y, Math.round(2 * S));   // (Caleb 2026-12-20) smaller hit sparks, so the ripples show

        // (Caleb 2026-12-20) hits: no coloured waves. Normal weapons: a faint clear ring (bigger on a crit); the crown: a tiny one;
        // the sword: none; the other legendaries make their own shockwaves on their big attacks
        if (th.k === 'small') ripple(x, y, { r: crit ? 40 : 22, d: 0.5, bend: false, w: 0.8 }); else if (th.k === 'crown') ripple(x, y, { r: 16, d: 0.4, bend: false, w: 0.8 });
        { const fy = floorBelow(x, y); if (fy != null && fy - y < 40) dust(x, fy, Math.round((big ? 10 : 4) * Math.max(0.5, S))); }
        if (!quick) { flash(x, y, th, big ? 1 : 0.6); if (FX.shake) FX.shake((big ? 3 : 1.2) * Math.min(1, S), 0.09); }
        if (crit && S > 1) { FX.flashA = Math.max(FX.flashA || 0, 0.2); FX.flashC = th.c[2]; }
        if ((e.dead || e.hp <= 0) && !killSeen.has(e) && !(e.v4hrT && now - e.v4hrT < 250 && RW.v4hg)) {   /* (this site) the Heartrender's kills burst into blood instead, v4heartgore.js */ killSeen.add(e);
          sparks(x, y, th, Math.round(110 * S), 520 * Math.sqrt(S), 160); embers(x, y, th, Math.round(40 * S), 140); smoke(x, y, Math.round(14 * S)); debris(x, y, Math.round(18 * S)); { const fy = floorBelow(x, y); if (fy != null) dust(x, fy, Math.round(22 * Math.max(0.5, S))); } RIP.push({ x, y, r: 120 * Math.min(1.4, S), t: 0, d: 0.6 });
          if (th.k !== 'flame') ripple(x, y, { r: th.k === 'small' ? 50 : 80, d: 0.6, bend: true });
          flash(x, y, th, 1.5 * Math.min(1, S)); if (S > 1) { FX.flashA = Math.max(FX.flashA || 0, 0.3); FX.flashC = th.c[1]; } if (FX.shake) FX.shake(5 * Math.min(1, S), 0.3);
          for (let i = 0; i < Math.round(30 * S); i++) spawn({ x: x + (Math.random() - 0.5) * 14, y, vx: (Math.random() - 0.5) * 30, vy: -180 - Math.random() * 320, life: 0.9 + Math.random() * 0.6, color: pick(th.c), add: true, kind: 'glow', size: 2, grav: 200, drag: 0.97 }); } } } catch (x) { /* only a look */ }
    return r;
  };
  // ---------------- while held ----------------
  const bUp = E.updateShots;
  E.updateShots = function (dt) {
    const r = bUp.apply(this, arguments);
    try { const th = theme(); dt = dt || 0.016;
      [WAVES, POPS, ARCS, GHOSTS, TRAILS, RIP, FLASH, CLR].forEach((L) => L.forEach((q) => (q.t += dt)));
      for (let i = CLR.length - 1; i >= 0; i--) if (CLR[i].t > CLR[i].d) CLR.splice(i, 1);
      for (let i = RIP.length - 1; i >= 0; i--) if (RIP[i].t > RIP[i].d) RIP.splice(i, 1);
      for (let i = FLASH.length - 1; i >= 0; i--) { const f = FLASH[i]; if (f.t > f.d) { FLASH.splice(i, 1); continue; } const a = 1 - f.t / f.d; if (FX.light) for (let k = -2; k <= 2; k++) FX.light(f.x + k * 34 * f.k, f.y + (k % 2) * 16, f.rgb[0] * 2.2 * f.k * a, f.rgb[1] * 2.2 * f.k * a, f.rgb[2] * 2.2 * f.k * a); }
      for (let i = SP.length - 1; i >= 0; i--) { const q = SP[i]; q.l -= dt; if (q.l <= 0) { SP.splice(i, 1); continue; } q.px = q.x; q.py = q.y; q.vy += 700 * dt; q.vx *= Math.pow(0.985, dt * 60); q.x += q.vx * dt; q.y += q.vy * dt;
        if (q.vy > 0 && WD.solid && WD.solid(Math.floor(q.x / TS), Math.floor(q.y / TS))) { if (q.b < 2 && q.vy > 80) { q.b++; q.y = Math.floor(q.y / TS) * TS - 0.5; q.vy = -q.vy * 0.38; q.vx *= 0.65; } else { SP.splice(i, 1); continue; } }
        if (i % 12 === 0 && FX.light) FX.light(q.x, q.y, 0.12, 0.1, 0.14); }
      for (let i = DUST.length - 1; i >= 0; i--) { const q = DUST[i]; q.l -= dt; if (q.l <= 0) { DUST.splice(i, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= Math.pow(0.9, dt * 60); q.vy *= Math.pow(0.92, dt * 60); q.r += dt * 8; }
      for (let i = WAVES.length - 1; i >= 0; i--) if (WAVES[i].t > WAVES[i].d) WAVES.splice(i, 1);
      for (let i = POPS.length - 1; i >= 0; i--) if (POPS[i].t > 0.8) POPS.splice(i, 1);
      for (let i = ARCS.length - 1; i >= 0; i--) if (ARCS[i].t > ARCS[i].d) ARCS.splice(i, 1);
      for (let i = GHOSTS.length - 1; i >= 0; i--) if (GHOSTS[i].t > 0.4) GHOSTS.splice(i, 1);
      for (let i = TRAILS.length - 1; i >= 0; i--) if (TRAILS[i].t > 0.35) TRAILS.splice(i, 1);
      if (!th || P.dead || !(RW.game && RW.game.playing)) return r;
      const c = pc(), S = th.s;
      const K = th.k, FI = fight();   // (Caleb 2026-12-19) every legendary has its own aura
      try { const I = RW.input; if (I && I.act && (I.act('attack') || I.act('use')) ) { fightNow(); if (I.act('attack') && performance.now() / 1000 - XS.swingAt > 0.35) XS.swingAt = performance.now() / 1000; } } catch (e) { /* */ }
      if (K === 'stars') { if (Math.random() < dt * 30 * S * FI) spawn({ x: c.x + (Math.random() - 0.5) * 60, y: c.y + (Math.random() - 0.5) * 56, vx: 0, vy: -4, life: 0.5 + Math.random() * 0.7, color: pick(th.c), add: true, kind: 'glow', size: 1, grav: 0, drag: 0.9 }); }
      else if (K === 'blood') { if (Math.random() < dt * 18 * S * FI) spawn({ x: c.x + (Math.random() - 0.5) * P.w * 1.6, y: c.y + (Math.random() - 0.5) * P.h, vx: (Math.random() - 0.5) * 10, vy: 10, life: 0.8 + Math.random() * 0.5, color: pick(th.c.slice(2)), add: true, kind: 'spark', size: 1, grav: 160, drag: 0.99 }); }
      else if (K === 'rune') { if (Math.random() < dt * 30 * S * FI) { const a = Math.random() * 6.283, r0 = 34 + Math.random() * 10; spawn({ x: c.x + Math.cos(a) * r0, y: c.y + Math.sin(a) * r0, vx: -Math.cos(a) * 40 - Math.sin(a) * 30, vy: -Math.sin(a) * 40 + Math.cos(a) * 30, life: 0.7, color: pick(th.c), add: true, kind: 'glow', size: 1, grav: 0, drag: 0.96 }); } }
      else if (K === 'ward') { if (Math.random() < dt * 22 * S * FI) { const a = Math.random() * 6.283; spawn({ x: c.x + Math.cos(a) * 30, y: c.y + Math.sin(a) * 36, vx: Math.cos(a) * 20, vy: Math.sin(a) * 20, life: 0.4 + Math.random() * 0.3, color: pick(th.c), add: true, kind: 'spark', size: 1, grav: 0, drag: 0.9 }); } }
      else if (Math.random() < dt * 45 * S * FI) spawn({ x: c.x + (Math.random() - 0.5) * P.w * 1.8, y: P.y + P.h - Math.random() * 6, vx: (Math.random() - 0.5) * 24, vy: -50 - Math.random() * 70, life: 0.7 + Math.random() * 0.6, color: pick(th.c), add: true, kind: Math.random() < 0.4 ? 'glow' : 'spark', size: 1, grav: -40, drag: 0.98 });
      if (FX.light) FX.light(c.x, c.y, 0.25 * S, 0.22 * S, 0.32 * S);
      // (Caleb 2026-12-19: make every legendary itself more visible) a light in the weapon's own colour at your hand, so
      // the weapon is lit even in pitch dark (the crown lights your head instead)
      if (FX.light && S > 1) { const rgbA = th.rgb.split(',').map(Number), hx = K === 'crown' ? c.x : c.x + (P.face || 1) * 9, hy = K === 'crown' ? P.y - 4 : c.y; FX.light(hx, hy, 0.35 + rgbA[0] / 255 * 0.55, 0.35 + rgbA[1] / 255 * 0.55, 0.35 + rgbA[2] / 255 * 0.55); }
      if (S > 1 && (K === 'flame' || K === 'crown')) { const t = performance.now() / 1000; for (let i = 0; i < 6; i++) { const a = t * 2.6 + i * 1.047; 0 && TRAILS.push({ x: c.x + Math.cos(a) * 24, y: c.y + Math.sin(a) * 8 - 2, t: 0, rgb: th.rgb, front: Math.sin(a) > 0 }); }
        arcT -= dt; if (false && arcT <= 0) {   /* (Caleb 2026-12-20: the hero was invisible with the crown) no more lightning arcs across the body */ arcT = 0.08 + Math.random() * 0.25; const a1 = t * 2.6 + Math.floor(Math.random() * 6) * 1.047; ARCS.push({ a1, a2: a1 + 1.047 * (1 + ((Math.random() * 3) | 0)), t: 0, d: 0.3 + Math.random() * 0.25, rgb: th.rgb, seed: Math.random() }); /* flickers and lingers */ }
        if (K === 'flame') boltT -= dt; if (boltT <= 0) { boltT = 1.5 + Math.random() * 3; { const fy = floorBelow(c.x, P.y + P.h - 2); if (fy != null) dust(c.x, fy, 6); } ARCS.push({ ground: true, t: 0, d: 0.45, rgb: th.rgb, gx: c.x + (Math.random() - 0.5) * 70, seed: Math.random() }); sparks(c.x, P.y + P.h, th, 10, 160, 120); } }   // now and then, a bolt to the ground
      ghostT -= dt; if (Math.abs(P.vx) > 150 && ghostT <= 0 && !(K === 'crown' && RW.v4regalia)) {   /* (this site, Caleb 12-22) the king's helm leaves the light of its eyes instead of a block */ ghostT = 0.04; GHOSTS.push({ x: P.x, y: P.y, w: P.w, h: P.h, t: 0, rgb: th.rgb }); }
    } catch (e) { /* only a look */ }
    return r;
  };
  // (Caleb 2026-12-19: the hero was lost in the glow) the aura is drawn BEHIND the hero now
  function drawAura(g, cam) { const th = theme(); if (!th || P.dead) return; const t = performance.now() / 1000, ox = -cam.x, oy = -cam.y, c = pc(), cx = c.x + ox, cy = c.y + oy, S = th.s, K = th.k, rgb = th.rgb, M = Math.min(1, S);
    const col = (a) => 'rgba(' + rgb + ',' + a.toFixed(3) + ')';
    g.save(); g.globalCompositeOperation = 'lighter'; const FI = th.s > 1 ? fight() : 1; g.globalAlpha = FI;
    // a soft round glow round the whole body, egg-shaped (rounded under the feet too, no straight edge)
    const R0 = 40 * Math.min(1.4, S); g.save(); g.translate(cx, cy + 2); g.scale(0.8, 1); const gr = g.createRadialGradient(0, 0, 2, 0, 0, R0 + 5 * Math.sin(t * 4)); gr.addColorStop(0, col(0.24 * M)); gr.addColorStop(0.6, col(0.08 * M)); gr.addColorStop(1, col(0)); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R0 + 6, 0, 6.283); g.fill(); g.restore();
    const H = P.h, W = P.w, top = P.y + oy, feet = P.y + P.h + oy;
    if (S > 1 && K === 'flame') {   // the sword: violet flames wrapping round the body from a rounded bowl under the feet
      for (let i = 0; i < 9; i++) { const u = (i - 4) / 4, x = cx + u * W * 0.75, h = 10 + 8 * (0.5 + 0.5 * Math.sin(t * 9 + i * 2.1)) + 6 * Math.sin(t * 4.3 + i), sw = Math.sin(t * 6 + i) * 2.5, base = feet + 5 * Math.sqrt(1 - u * u * 0.9), tip = top - h + Math.abs(u) * 12;
        const g2 = g.createLinearGradient(0, tip, 0, base); g2.addColorStop(0, col(0)); g2.addColorStop(0.55, col(0.12)); g2.addColorStop(1, col(0.2)); g.fillStyle = g2;
        g.beginPath(); g.moveTo(x - 3.5, base - 2); g.quadraticCurveTo(x - 2 + sw, (base + tip) / 2, x + sw * 2, tip); g.quadraticCurveTo(x + 2 + sw, (base + tip) / 2, x + 3.5, base - 2); g.quadraticCurveTo(x, base + 3, x - 3.5, base - 2); g.fill(); } }
    else if (S > 1 && K === 'rune') {   // the staff: three runes slowly circling on a tilted ring, with a swirl of abyss mist
      for (let k = 0; k < 3; k++) { const a = t * 0.9 + k * 2.094, rx = cx + Math.cos(a) * 30, ry = cy + Math.sin(a) * 12 - 2, al = 0.5 + 0.35 * Math.sin(a); const gl = GLY[(k * 2 + Math.floor(t / 3)) % GLY.length];
        g.fillStyle = col(0.18 * al); g.beginPath(); g.arc(rx, ry, 9, 0, 6.283); g.fill(); g.fillStyle = 'rgba(235,220,255,' + (0.8 * al).toFixed(3) + ')'; gl.forEach(([gx, gy]) => g.fillRect(Math.round(rx - 3 + gx * 2), Math.round(ry - 4 + gy * 2), 2, 2)); }
      g.lineWidth = 1.5; for (let k = 0; k < 3; k++) { const a0 = t * 1.6 + k * 2.094; g.strokeStyle = col(0.22); g.beginPath(); g.ellipse(cx, cy, 26 + k * 4, 30 + k * 3, 0, a0, a0 + 1.6); g.stroke(); } }
    else if (S > 1 && K === 'stars') {   // the bow: a slowly turning constellation round you, stars joined by faint lines, twinkling
      const pts = []; for (let k = 0; k < 7; k++) { const a = t * 0.35 + k * 0.898, r = 30 + 6 * Math.sin(k * 2.7); pts.push([cx + Math.cos(a) * r * 0.85, cy + Math.sin(a) * r]); }
      g.strokeStyle = col(0.22); g.lineWidth = 1; g.beginPath(); pts.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.stroke();
      pts.forEach(([x, y], k) => { const tw = 0.5 + 0.5 * Math.sin(t * 5 + k * 1.9), L = 3 + tw * 4; g.fillStyle = 'rgba(255,255,255,' + (0.5 + 0.5 * tw).toFixed(3) + ')'; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2); g.fillStyle = col(0.45 * tw); g.fillRect(Math.round(x - L), Math.round(y), Math.round(L * 2), 1); g.fillRect(Math.round(x), Math.round(y - L), 1, Math.round(L * 2)); }); }
    else if (S > 1 && K === 'ward') {   // (this site, Caleb 12-22) the shield: no more hexagons; splinters of purple stone hang round you, lava-hot on one side, and embers rise
      for (let k = 0; k < 7; k++) { const a = k * 0.898 + t * 0.35, r = 27 + 4 * Math.sin(k * 2.7 + t), hx = Math.round(cx + Math.cos(a) * r), hy = Math.round(cy + Math.sin(a) * (r + 5) + Math.sin(t * 2 + k) * 2), h2 = 3 + k % 3; g.fillStyle = '#0c0717'; g.fillRect(hx - 2, hy - h2, 4, h2 * 2); g.fillStyle = '#66459a'; g.fillRect(hx - 1, hy - h2 + 1, 1, h2 * 2 - 2); g.fillStyle = k % 2 ? '#ff9a24' : '#452b70'; g.fillRect(hx, hy - h2 + 1, 1, h2 * 2 - 2); }
      for (let k = 0; k < 8; k++) { const u = (t * (0.35 + k * 0.05) + k * 0.37) % 1; g.globalAlpha = 1 - u; g.fillStyle = k % 2 ? '#ffc050' : '#ff7a20'; g.fillRect(Math.round(cx + Math.sin(k * 5.1 + u * 3) * 24), Math.round(cy + 18 - u * 52), 1, 1 + (k % 2)); } g.globalAlpha = 1; }
    else if (S > 1 && K === 'blood') {   // the Heartrender: a heartbeat; two thumps send out round red rings, then a rest
      const ph = (t % 1.1); [[0, 1], [0.22, 0.7]].forEach(([d, s2]) => { const q = (ph - d) / 0.6; if (q < 0 || q > 1) return; g.strokeStyle = col(0.5 * (1 - q) * s2); g.lineWidth = 3 * (1 - q) + 1; g.beginPath(); g.ellipse(cx, cy + 2, 16 + q * 26, 20 + q * 30, 0, 0, 6.283); g.stroke(); });
      const beat = Math.max(0, 1 - ph / 0.15) + 0.7 * Math.max(0, 1 - Math.abs(ph - 0.22) / 0.12); g.fillStyle = col(0.18 * beat); g.beginPath(); g.ellipse(cx, cy + 2, 20, 26, 0, 0, 6.283); g.fill(); }
    else if (S > 1 && K === 'crown') {   // the crown: a ring of light round the head and a soft column of light down the body
      g.strokeStyle = col(0.4 + 0.15 * Math.sin(t * 3)); g.lineWidth = 2; g.beginPath(); g.ellipse(cx, top - 6, 13, 4, 0, 0, 6.283); g.stroke();
      const g3 = g.createLinearGradient(0, top - 6, 0, feet + 6); g3.addColorStop(0, col(0.07));   /* (Caleb) fainter */ g3.addColorStop(1, col(0)); g.fillStyle = g3; g.beginPath(); g.ellipse(cx, (top + feet) / 2, W * 0.9, H * 0.65, 0, 0, 6.283); g.fill(); }
    if (S > 1) { try { extras(g, K, t, cx, cy, top, feet, W, H, col, FI, true); } catch (e) { /* only a look */ } }
    g.restore(); }
  // ---------------- (Caleb 2026-12-19) something special round each legendary, not just orbs ----------------
  const XS = { stars: [], petals: [], cracks: [], veins: [], beat: 0, swingAt: -9 };
  const hash = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  // (Caleb 2026-12-19) the drowned hands grab enemies: anything touching a raised hand moves at 40% speed for 0.6 s
  if (typeof E.updateEnemies === 'function') { const bU = E.updateEnemies; E.updateEnemies = function () {
    const hs = XS.hands, th = theme(); if (!hs || !hs.length || !th || th.k !== 'rune') return bU.apply(this, arguments);
    const now = performance.now() / 1000, keep = [];
    (E.enemies || []).forEach((e) => { if (e.dead || e.friendly) return; const b = e.hitbox ? e.hitbox() : e; if (hs.some((h) => h.x > b.x - 6 && h.x < b.x + b.w + 6 && h.y > b.y - 6 && h.y < b.y + b.h + 10)) e.__v4grab = now + 0.6; if ((e.__v4grab || 0) > now) keep.push([e, e.x, e.y]); });
    const r = bU.apply(this, arguments);
    keep.forEach(([e, x, y]) => { e.x = x + (e.x - x) * 0.4; e.y = y + (e.y - y) * 0.4; if (e.vx) e.vx *= 0.9; });
    return r; }; }
  // drawn twice: under (behind the hero, before the light: only the ghost king) and over (after the light, so they glow in the dark)
  // (Caleb 2026-12-19: every legendary itself more visible, a thick soft glow edge) the hero is drawn twice off-screen, with and
  // without the weapon; the pixels that differ are the weapon. Those are drawn again after the light (so the weapon is never
  // lost in the dark) with a thick soft glow in its colour behind them.
  const OS = 128, oA = document.createElement('canvas'), oB = document.createElement('canvas'), oM = document.createElement('canvas'), oG = document.createElement('canvas');
  [oA, oB, oM, oG].forEach((c) => { c.width = c.height = OS; });   // resized to the screen's scale when drawn
  const xA = oA.getContext('2d', { willReadFrequently: true }), xB = oB.getContext('2d', { willReadFrequently: true }), xM = oM.getContext('2d'), xG = oG.getContext('2d');
  let inOutline = false;
  // (Caleb 2026-12-20) charging and cooldowns made obvious, for every legendary: the weapons report here each frame.
  //  * charging: the weapon glows brighter and shakes, a rising tone; when full, a flash and a chord.
  //  * the special on cooldown: the weapon is greyed out; when it's ready again, a chime and a sparkle.
  const CUE = { k: 0, kt: 0, full: false, cool: 0, coolT: 0, wasCool: false, hum: null };
  function cueTone(k) { try { const AU = RW.audio; if (!AU || !AU.ctx) return; const C = AU.ctx; if (k <= 0) { if (CUE.hum) { const h = CUE.hum; CUE.hum = null; h.g.gain.setTargetAtTime(0.0001, C.currentTime, 0.04); setTimeout(() => { try { h.o.stop(); h.o2.stop(); } catch (e) { /* */ } }, 300); } return; }
      if (!CUE.hum) { const o = C.createOscillator(), o2 = C.createOscillator(), g = C.createGain(); o.type = 'triangle'; o2.type = 'sine'; g.gain.value = 0.0001; o.connect(g); o2.connect(g); g.connect(AU.sfxGain || AU.master); o.start(); o2.start(); CUE.hum = { o, o2, g }; }
      const t = C.currentTime; CUE.hum.o.frequency.setTargetAtTime(220 + k * 660, t, 0.05); CUE.hum.o2.frequency.setTargetAtTime(331 + k * 990, t, 0.05); CUE.hum.g.gain.setTargetAtTime(AU.muted ? 0 : 0.008 + k * 0.022, t, 0.05); } catch (e) { /* */ } }
  function cueSnd(n) { try { const AU = RW.audio; if (!AU || !AU.ctx || AU.muted) return; const C = AU.ctx, t = C.currentTime, out = AU.sfxGain || AU.master;
      const notes = n === 'full' ? [523, 659, 784, 1047] : [1319, 1976]; notes.forEach((f, i) => { const o = C.createOscillator(), g = C.createGain(), d = n === 'full' ? 0 : i * 0.07; o.type = n === 'full' ? 'triangle' : 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(n === 'full' ? 0.04 : 0.035, t + d + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d + (n === 'full' ? 0.9 : 0.5)); o.connect(g); g.connect(out); o.start(t + d); o.stop(t + d + 1); }); } catch (e) { /* */ } }
  RW.v4cue = {
    charge(k) { const now = performance.now(); k = Math.max(0, Math.min(1, k || 0)); if (k >= 1 && !CUE.full) { CUE.full = true; cueSnd('full'); FX.flash && FX.flash('#ffffff', 0.22); try { const c = pc(); FX.burst && FX.burst(c.x + (P.face || 1) * 9, c.y, ['#ffffff', '#e8f0ff', '#ffe8a0'], 22, 160, { add: true, kind: 'spark', life: 0.5, drag: 0.9 }); } catch (e) { /* */ } } if (k < 1) CUE.full = false; CUE.k = k; CUE.kt = now; cueTone(k); },
    cool(left, total) { CUE.cool = left > 0 ? Math.min(1, left / (total || 1)) : 0; CUE.coolT = performance.now(); }, state: () => CUE };
  setInterval(() => { const now = performance.now(); if (now - CUE.kt > 150 && CUE.k > 0) { CUE.k = 0; CUE.full = false; cueTone(0); } if (now - CUE.coolT > 300) CUE.cool = 0;
    const cooling = CUE.cool > 0; if (CUE.wasCool && !cooling && now - CUE.coolT < 400) { cueSnd('ready'); try { const c = pc(); FX.burst && FX.burst(c.x + (P.face || 1) * 9, c.y - 4, ['#ffffff', '#cfe8ff'], 16, 110, { add: true, kind: 'spark', life: 0.45, drag: 0.9 }); } catch (e) { /* */ } } CUE.wasCool = cooling; }, 50);
  const oC = document.createElement('canvas'), xC = oC.getContext('2d');
  function weaponOutline(g, cam, th) {
    if (inOutline || !E.drawPlayer || th.k === 'crown' || (th.s <= 1 && !th.el)) return; inOutline = true; const soft = th.s <= 1 ? 0.5 : 1;   // (Caleb) element weapons get a fainter edge
    try { const fc = { x: Math.round(P.x + P.w / 2 - OS / 2), y: Math.round(P.y + P.h / 2 - OS / 2) }, look = P.look;
      // (Caleb 2026-12-20) drawn at the screen's real resolution, so the weapon's fine detail isn't blurred
      const SC = Math.max(1, Math.min(4, Math.round((g.getTransform().a || 1) * 2) / 2)), W = Math.round(OS * SC);
      [oA, oB, oM, oG].forEach((c) => { if (c.width !== W) { c.width = c.height = W; } });
      [xA, xB].forEach((x) => { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, W); x.setTransform(SC, 0, 0, SC, 0, 0); x.imageSmoothingEnabled = false; });
      E.drawPlayer(xA, fc, P, look, {}); const bHeld = P.held; P.held = () => null; try { E.drawPlayer(xB, fc, P, look, { item: null }); } finally { P.held = bHeld; }   // the second time with empty hands
      const a = xA.getImageData(0, 0, W, W), b = xB.getImageData(0, 0, W, W), A = a.data, B = b.data; let any = false;
      for (let i = 0; i < A.length; i += 4) { if (A[i + 3] && (A[i] !== B[i] || A[i + 1] !== B[i + 1] || A[i + 2] !== B[i + 2] || A[i + 3] !== B[i + 3])) any = true; else A[i + 3] = 0; }
      if (!any) return; xM.putImageData(a, 0, 0);
      // the glow: the weapon's shape in its colour, blurred thick and soft
      xG.setTransform(1, 0, 0, 1, 0, 0); xG.clearRect(0, 0, W, W); xG.globalCompositeOperation = 'source-over'; xG.drawImage(oM, 0, 0); xG.globalCompositeOperation = 'source-in'; xG.fillStyle = 'rgb(' + th.rgb + ')'; xG.fillRect(0, 0, W, W); xG.globalCompositeOperation = 'source-over';
      const dx = fc.x - cam.x, dy = fc.y - cam.y, pulse = 0.75 + 0.25 * Math.sin(performance.now() / 260);
      const ck = CUE.k, jx = ck > 0 ? Math.round((Math.random() - 0.5) * (1 + ck * 3)) : 0, jy = ck > 0 ? Math.round((Math.random() - 0.5) * (1 + ck * 3)) : 0, boost = 1 + ck * 1.6 + (CUE.full ? 0.6 : 0);
      g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(4px)'; g.globalAlpha = Math.min(1, 0.9 * pulse * soft * boost); g.drawImage(oG, dx + jx, dy + jy, OS, OS); if (ck > 0) g.drawImage(oG, dx + jx, dy + jy, OS, OS); g.filter = 'blur(1.5px)'; g.globalAlpha = Math.min(1, 0.7 * soft * boost); g.drawImage(oG, dx + jx, dy + jy, OS, OS); g.filter = 'none'; g.restore();
      g.save(); g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false; g.drawImage(oM, dx + jx, dy + jy, OS, OS);   // the weapon itself, fully lit (shaking while it charges)
      if (ck > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 * ck + (CUE.full ? 0.25 : 0); g.drawImage(oM, dx + jx, dy + jy, OS, OS); }   // brighter as it charges
      if (CUE.cool > 0 && ck <= 0) { if (oC.width !== oM.width) { oC.width = oM.width; oC.height = oM.height; } xC.globalCompositeOperation = 'source-over'; xC.clearRect(0, 0, oC.width, oC.height); xC.drawImage(oM, 0, 0); xC.globalCompositeOperation = 'source-atop'; xC.fillStyle = '#56565e'; xC.fillRect(0, 0, oC.width, oC.height);
        g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.8; g.drawImage(oC, dx, dy, OS, OS); }   // greyed out until the special is ready
      g.restore();
    } catch (e) { /* only a look */ } finally { inOutline = false; } }
  function extrasOver(g, cam) { cam0 = cam; try { const th0 = theme(); if (th0 && !P.dead && !(th0.s <= 1 && level() !== 'full')) weaponOutline(g, cam, th0); } catch (e) { /* */ } XS.hands = null; const th = theme(); if (!th || P.dead || th.s <= 1) return; const c = pc(), FI = fight(), rgb = th.rgb; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1;
    { const hx = (th.k === 'crown' ? c.x : c.x + (P.face || 1) * 9) - cam.x, hy = (th.k === 'crown' ? P.y - 4 : c.y) - cam.y, R = 14, gw = g.createRadialGradient(hx, hy, 0, hx, hy, R);   // a soft halo round the weapon itself
      gw.addColorStop(0, 'rgba(' + rgb + ',0.22)'); gw.addColorStop(1, 'rgba(' + rgb + ',0)'); g.fillStyle = gw; g.fillRect(hx - R, hy - R, R * 2, R * 2); }
    extras(g, th.k, performance.now() / 1000, c.x - cam.x, c.y - cam.y, P.y - cam.y, P.y + P.h - cam.y, P.w, P.h, (a) => 'rgba(' + rgb + ',' + a.toFixed(3) + ')', FI, false); g.restore(); }
  let cam0 = { x: 0, y: 0 };
  function extras(g, K, t, cx, cy, top, feet, W, H, col, FI, under) {
    const f = P.face || 1; if (under !== (K === 'crown')) { if (K !== 'crown') return; }
    if (K === 'flame') {   // ghost blades: three faint copies of the sword hover beside you and swing slowly
      const ic = RW.art && RW.art.icon && RW.art.icon('v4_heirloom'); if (!ic) return;
      for (let k = 0; k < 3; k++) { const side = k === 1 ? -f : f, bx = cx + side * (22 + k * 7), by = cy - 6 + Math.sin(t * 1.7 + k * 2) * 5, sw0 = Math.sin(t * 1.3 + k * 2.4) * 0.5 + (k === 1 ? 0.3 : -0.3), sp = Math.min(1, Math.max(0, (t - XS.swingAt - k * 0.05) / 0.3)), sw = sw0 + (sp > 0 && sp < 1 ? Math.sin(sp * Math.PI) * 2.2 * side : 0);   // they swing a beat after you, one after another
        g.save(); g.translate(bx, by); g.rotate(sw - 0.8 * side); g.globalAlpha = FI * (0.42 + 0.12 * Math.sin(t * 3 + k)); g.imageSmoothingEnabled = false; const s2 = 1.2; g.drawImage(ic, -ic.width * s2 / 2, -ic.height * s2 / 2, ic.width * s2, ic.height * s2); g.restore(); }
      g.globalAlpha = FI; }
    else if (K === 'rune') {   // drowned hands: shadowy hands reach up out of the floor round you, then sink back
      const SPOT = [-34, -21, 21, 34];   // beside you, never over your body
      XS.hands = [];
      for (let k = 0; k < 4; k++) { const cyc = (t * 0.45 + hash(k)) % 1, up = Math.sin(cyc * Math.PI), hx = cx + SPOT[k] + Math.sin(t + k) * 2, len = 4 + up * 14, y0 = feet + 1, lean = Math.sin(t * 0.9 + k) * 2 * up;
        if (up < 0.05) continue; const A1 = (0.6 * up * FI).toFixed(3); if (up > 0.4) XS.hands.push({ x: hx + cam0.x, y: feet - len + cam0.y });
        g.fillStyle = 'rgba(150,90,255,' + A1 + ')'; g.beginPath(); g.moveTo(hx - 2.5, y0); g.lineTo(hx + 2.5, y0); g.lineTo(hx + 2 + lean, y0 - len); g.lineTo(hx - 2 + lean, y0 - len); g.fill();   // the forearm, thicker at the floor
        const px = hx + lean, py = y0 - len; g.beginPath(); g.ellipse(px, py - 1.5, 3, 2.5, 0, 0, 6.283); g.fill();   // the palm
        const curl = (1 - up) * 0.9 + Math.sin(t * 3 + k) * 0.15;
        [[-0.55, 4], [-0.2, 5], [0.15, 5], [0.45, 4]].forEach(([sp, fl], q) => { const ang = -Math.PI / 2 + sp + curl * (q < 2 ? 0.4 : -0.4), mid = fl * 0.55, x1 = px - 1.5 + q, y1 = py - 3;
          g.strokeStyle = 'rgba(170,120,255,' + A1 + ')'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x1, y1); const xm = x1 + Math.cos(ang) * mid, ym = y1 + Math.sin(ang) * mid; g.lineTo(xm, ym); g.lineTo(xm + Math.cos(ang + curl) * (fl - mid), ym + Math.sin(ang + curl) * (fl - mid)); g.stroke(); });   // fingers, bending at the knuckle
        g.beginPath(); g.moveTo(px + (SPOT[k] < 0 ? 2.5 : -2.5), py - 1); g.lineTo(px + (SPOT[k] < 0 ? 5 : -5), py - 3.5); g.stroke();   // the thumb
        g.fillStyle = 'rgba(235,215,255,' + (0.5 * up * FI).toFixed(3) + ')'; g.fillRect(Math.round(px - 1), Math.round(py - 2), 2, 1); } }
    else if (K === 'stars') {   // shooting stars: tiny meteors streak past and fade
      if (Math.random() < 0.05 * FI && XS.stars.length < 6) { const a = 0.5 + Math.random() * 0.5, d = Math.random() < 0.5 ? 1 : -1; XS.stars.push({ x: cx - d * 70 + (Math.random() - 0.5) * 30, y: cy - 50 - Math.random() * 20, vx: d * 180 * a, vy: 90 * a, t: 0, ox: cx, oy: cy }); }
      XS.stars = XS.stars.filter((q) => q.t < 0.7); XS.stars.forEach((q) => { q.t += 1 / 60; const x = q.x + q.vx * q.t + (cx - q.ox), y = q.y + q.vy * q.t + (cy - q.oy), a = Math.sin(q.t / 0.7 * Math.PI);
        const gr = g.createLinearGradient(x - q.vx * 0.12, y - q.vy * 0.12, x, y); gr.addColorStop(0, col(0)); gr.addColorStop(1, 'rgba(230,240,255,' + (0.8 * a).toFixed(3) + ')'); g.strokeStyle = gr; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - q.vx * 0.12, y - q.vy * 0.12); g.lineTo(x, y); g.stroke(); g.fillStyle = 'rgba(255,255,255,' + a.toFixed(3) + ')'; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2); }); }
    else if (K === 'ward') {   // cracks of light spread over the ward, then heal over
      if (Math.random() < 0.03 && XS.cracks.length < 3) { const a = Math.random() * 6.283, pts = [[Math.cos(a) * 28, Math.sin(a) * 34]]; let ang = a + Math.PI + (Math.random() - 0.5); for (let q = 0; q < 5; q++) { const [px, py] = pts[pts.length - 1]; ang += (Math.random() - 0.5) * 1.2; pts.push([px + Math.cos(ang) * 6, py + Math.sin(ang) * 6]); } XS.cracks.push({ pts, t: 0 }); }
      XS.cracks = XS.cracks.filter((q) => q.t < 1.6); XS.cracks.forEach((q) => { q.t += 1 / 60; const grow = Math.min(1, q.t / 0.3), fade = q.t < 0.8 ? 1 : 1 - (q.t - 0.8) / 0.8, n = Math.max(2, Math.round(q.pts.length * grow));
        [[3, col(0.3 * fade)], [1, 'rgba(255,235,240,' + (0.9 * fade).toFixed(3) + ')']].forEach(([lw, c2]) => { g.strokeStyle = c2; g.lineWidth = lw; g.beginPath(); for (let i = 0; i < n; i++) { const [px, py] = q.pts[i]; i ? g.lineTo(cx + px, cy + py) : g.moveTo(cx + px, cy + py); } g.stroke(); }); }); }
    else if (K === 'blood') {   // blood mist round the feet, and veins that pulse out across the floor with each beat
      for (let k = 0; k < 5; k++) { const mx = cx + Math.sin(t * 0.4 + k * 1.9) * 22, my = feet - 3 + Math.sin(t * 0.7 + k) * 2, r = 12 + 4 * Math.sin(t + k), gr = g.createRadialGradient(mx, my, 0, mx, my, r); gr.addColorStop(0, 'rgba(150,10,25,' + (0.18 * FI).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(150,10,25,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(mx, my, r, r * 0.55, 0, 0, 6.283); g.fill(); }
      const ph = t % 1.1; if (ph < XS.beat) { XS.veins = []; for (let k = 0; k < 6; k++) { const d = k % 2 ? 1 : -1, pts = [[0, 0]]; let x = 0, y = 0; for (let q = 0; q < 7; q++) { x += d * (5 + Math.random() * 4); y += (Math.random() - 0.5) * 2.5; pts.push([x, Math.max(-1, Math.min(1.5, y))]); } XS.veins.push(pts); } } XS.beat = ph;
      const reach = Math.min(1, ph / 0.35), fade = ph < 0.35 ? 1 : Math.max(0, 1 - (ph - 0.35) / 0.6);
      XS.veins.forEach((pts) => { const n = Math.max(2, Math.round(pts.length * reach)); [[2.5, 'rgba(255,40,60,' + (0.25 * fade * FI).toFixed(3) + ')'], [1, 'rgba(255,120,130,' + (0.7 * fade * FI).toFixed(3) + ')']].forEach(([lw, c2]) => { g.strokeStyle = c2; g.lineWidth = lw; g.beginPath(); for (let i = 0; i < n; i++) { const [px, py] = pts[i]; i ? g.lineTo(cx + px, feet - 1 + py) : g.moveTo(cx + px, feet - 1 + py); } g.stroke(); }); }); }
    else if (K === 'crown') {   // a ghost king stands tall behind you, and petals of light fall slowly
      if (under) {
      const kh = H * 1.7, kx = cx - f * 4, ky = feet, sway = Math.sin(t * 0.8) * 1.5; g.fillStyle = col(0.2 * FI);
      g.beginPath(); g.moveTo(kx - W * 0.9, ky); g.quadraticCurveTo(kx - W * 0.7 + sway, ky - kh * 0.6, kx - W * 0.45 + sway, ky - kh * 0.82); g.lineTo(kx + W * 0.45 + sway, ky - kh * 0.82); g.quadraticCurveTo(kx + W * 0.7 + sway, ky - kh * 0.6, kx + W * 0.9, ky); g.closePath(); g.fill();   // robe and shoulders
      g.beginPath(); g.ellipse(kx + sway, ky - kh * 0.9, W * 0.32, H * 0.2, 0, 0, 6.283); g.fill();   // head
      g.fillStyle = col(0.6 * FI); for (let q = 0; q < 5; q++) g.fillRect(Math.round(kx + sway - W * 0.3 + q * W * 0.15), Math.round(ky - kh * 1.02 - (q % 2 ? 4 : 2)), 2, q % 2 ? 4 : 2);   // its crown
      g.fillStyle = 'rgba(255,240,255,' + (0.5 * FI).toFixed(3) + ')'; g.fillRect(Math.round(kx + sway - 3), Math.round(ky - kh * 0.9), 1, 1); g.fillRect(Math.round(kx + sway + 2), Math.round(ky - kh * 0.9), 1, 1);   // eyes
      return; }
      if (Math.random() < 0.12 * FI && XS.petals.length < 14) XS.petals.push({ x: (Math.random() - 0.5) * 50, y: -H - 10, t: 0, s: Math.random() * 6 });
      XS.petals = XS.petals.filter((q) => q.t < 2.2); XS.petals.forEach((q) => { q.t += 1 / 60; const x = cx + q.x + Math.sin(q.t * 2.5 + q.s) * 6, y = cy + q.y + q.t * 22, a = Math.min(1, q.t * 3) * (1 - q.t / 2.2); g.fillStyle = 'rgba(240,220,255,' + (0.8 * a).toFixed(3) + ')'; const w2 = Math.abs(Math.sin(q.t * 4 + q.s)) * 2 + 1; g.fillRect(Math.round(x), Math.round(y), Math.round(w2), 1); }); }
  }
  const GLY = [[[1,0],[1,1],[1,2],[1,3],[0,1],[2,2]],[[0,0],[1,1],[2,2],[2,0],[0,2],[1,3]],[[0,0],[0,1],[0,2],[0,3],[1,1],[2,0]],[[1,0],[0,1],[2,1],[1,2],[1,3]],[[0,0],[2,0],[1,1],[1,2],[0,3],[2,3]],[[0,1],[1,0],[2,1],[1,2],[0,3],[2,3]]];
  const bUnder = FX.drawUnder;
  FX.drawUnder = function (g, cam) {
    try { if (!(RW.v4wetvis && RW.v4wetvis.later((h) => drawAura(h, cam)))) drawAura(g, cam); } catch (e) { /* only a look */ }   // (this site) underwater it goes above the water
    try { const th = theme(); if (th && !P.dead) { const c = pc(), x = c.x - cam.x, y = P.y + P.h - cam.y, t = performance.now() / 1000, R = 44 * Math.min(1.3, th.s + 0.3);
        g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y - 1); g.scale(1, 0.3); g.beginPath(); g.arc(0, 0, R, 0, 6.283); g.clip(); const gr = g.createRadialGradient(0, 0, 0, 0, 0, R); gr.addColorStop(0, 'rgba(' + th.rgb + ',' + (0.3 + 0.12 * Math.sin(t * 5)) * Math.min(1, th.s) + ')'); gr.addColorStop(1, 'rgba(' + th.rgb + ',0)'); g.fillStyle = gr; g.fillRect(-R, -R, R * 2, R * 2); g.restore(); }
      GHOSTS.forEach((q) => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.4 * (1 - q.t / 0.4); g.fillStyle = 'rgb(' + q.rgb + ')'; g.fillRect(Math.round(q.x - cam.x), Math.round(q.y - cam.y), q.w, q.h); g.restore(); }); } catch (e) { /* only a look */ }
    return bUnder.apply(this, arguments);
  };
  function bolt(g, x1, y1, x2, y2, seed, rgb, a, branch) { let s = seed * 9999; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647); const pts = [[x1, y1]], n = 7;
    for (let k = 1; k < n; k++) { const u = k / n; pts.push([x1 + (x2 - x1) * u + (rnd() - 0.5) * 12, y1 + (y2 - y1) * u + (rnd() - 0.5) * 12]); } pts.push([x2, y2]);
    [[6, 'rgba(' + rgb + ',' + 0.25 * a + ')'], [2.5, 'rgba(' + rgb + ',' + 0.7 * a + ')'], [1, 'rgba(255,255,255,' + a + ')']].forEach(([w, col]) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); });
    if (branch) for (let b = 0; b < 2; b++) { const [bx, by] = pts[2 + b * 2]; bolt(g, bx, by, bx + (rnd() - 0.5) * 30, by + rnd() * 20, rnd(), rgb, a * 0.6, false); } }
  const blooms = {}; function BLOOM(rgb) { if (blooms[rgb]) return blooms[rgb]; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.15, 'rgba(' + rgb + ',0.7)'); gr.addColorStop(1, 'rgba(' + rgb + ',0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return (blooms[rgb] = c); }
  // heat shimmer: the picture already drawn is shifted in thin rows, a little, so the air seems to ripple
  // (this site, 12-22: "it lags") the screen is copied once and the rows are cut from that copy; before, every row copied the whole screen
  let SHF = null;   /* the copy all of this frame's wobbles share */
  let SHC = null; const snap = (cv, x, y, w, h) => { if (!SHC) { SHC = document.createElement('canvas'); } if (SHC.width !== cv.width || SHC.height !== cv.height) { SHC.width = cv.width; SHC.height = cv.height; } const k = SHC.getContext('2d'); x = Math.max(0, Math.floor(x)); y = Math.max(0, Math.floor(y)); w = Math.min(cv.width - x, Math.ceil(w) + 1); h = Math.min(cv.height - y, Math.ceil(h) + 1); if (w < 1 || h < 1) return null; k.globalCompositeOperation = 'copy'; k.imageSmoothingEnabled = false; k.save(); k.beginPath(); k.rect(x, y, w, h); k.clip(); k.drawImage(cv, x, y, w, h, x, y, w, h); k.restore(); return SHC; };
  RW.v4snap = snap;
  function shimmer(g, x, y, w, h, amp, t) { const cw = g.canvas.width, ch = g.canvas.height; x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); if (x + w < 0 || y + h < 0 || x > cw || y > ch) return;
    const x0 = Math.max(0, x), y0 = Math.max(0, y), x1 = Math.min(cw, x + w), y1 = Math.min(ch, y + h); if (x1 - x0 < 4 || y1 - y0 < 4) return;
    const tr = g.getTransform ? g.getTransform() : null; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.85;
    const sx = tr ? tr.a : 1, sy = tr ? tr.d : 1, ex = tr ? tr.e : 0, ey = tr ? tr.f : 0;
    try { if (![x0, y0, x1, y1, sx, sy, ex, ey, amp].every(Number.isFinite)) return; const small = (x1 - x0) * (y1 - y0) < cw * ch * 0.12, src = SHF || (small ? snap(g.canvas, x0 * sx + ex - 6 * sx, y0 * sy + ey - 2, (x1 - x0) * sx + 12 * sx, (y1 - y0) * sy + 6) : (SHF = snap(g.canvas, 0, 0, cw, ch))); if (!src) return;   /* (this site, 12-25: lag) a small wobble copies only its own spot, not the whole screen */ for (let yy = y0; yy < y1; yy += 2) { const off = Math.sin(yy * 0.35 + t * 14) * amp; if (Math.abs(off) < 0.3) continue; g.drawImage(src, x0 * sx + ex, yy * sy + ey, (x1 - x0) * sx, 2 * sy, x0 * sx + ex + off * sx, yy * sy + ey, (x1 - x0) * sx, 2 * sy); } } finally { g.restore(); } }
  const bOver = FX.drawOver;
  FX.drawOver = function (g, cam) {
    const r = bOver.apply(this, arguments);
    try { extrasOver(g, cam); } catch (e) { /* only a look */ }
    try { const th = theme(), t = performance.now() / 1000, ox = -cam.x, oy = -cam.y;
      SHF = null; BENT = 0; try { drawRipples(g, cam, t); } catch (e) { /* only a look */ }
      if (shimmerOn() && BENT < 3) RIP.slice(-2).forEach((q) => { const a = q.t / q.d, rr = q.r * (0.2 + 0.8 * a); shimmer(g, q.x + ox - rr, q.y + oy - rr, rr * 2, rr * 2, 2.2 * (1 - a), t); });
      if (th && th.s > 1 && !P.dead && shimmerOn() && !(RW.v4arena && RW.v4arena.inside())) shimmer(g, P.x + ox - 8, P.y + oy - 26, P.w + 16, 26, 0.9, t);   // heat rising above you (this site: not in the arena, where it looks like shaking)
      g.save(); g.globalCompositeOperation = 'source-over'; DUST.forEach((q) => { const a = Math.min(1, q.l / q.m) * 0.35; g.globalAlpha = a; g.fillStyle = '#8a8070'; g.beginPath(); g.arc(q.x + ox, q.y + oy, q.r, 0, Math.PI * 2); g.fill(); }); g.restore(); g.globalAlpha = 1;
      g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      if (th && !P.dead) { const c = pc(), cx = c.x + ox, cy = c.y + oy, S = th.s;
        // the motes and their streaks
        if (S > 1 && false) { TRAILS.forEach((q) => { const a = 1 - q.t / 0.35; g.globalAlpha = a * (q.front ? 0.5 : 0.2); g.fillStyle = 'rgb(' + q.rgb + ')'; g.fillRect(Math.round(q.x + ox), Math.round(q.y + oy), 1, 1); }); g.globalAlpha = 1;
          for (let i = 0; i < 6; i++) { const a = t * 2.6 + i * 1.047, x = cx + Math.cos(a) * 24, y = cy + Math.sin(a) * 8 - 2, front = Math.sin(a) > 0, g3 = g.createRadialGradient(x, y, 0, x, y, 6); g3.addColorStop(0, 'rgba(' + th.rgb + ',' + (front ? 0.5 : 0.2) + ')'); g3.addColorStop(1, 'rgba(' + th.rgb + ',0)'); g.fillStyle = g3; g.fillRect(x - 9, y - 9, 18, 18); g.fillStyle = front ? '#ffffff' : th.c[2]; g.fillRect(Math.round(x) - (front ? 1 : 0), Math.round(y) - (front ? 1 : 0), front ? 3 : 1, front ? 3 : 1); }
          } if (S > 1) { ARCS.forEach((q) => { const a = fight() * (1 - q.t / q.d) * (Math.random() < 0.25 ? 0.25 : 1), sd = q.seed + Math.floor(q.t / 0.05) * 0.137; if (q.ground) { const sx = cx + (P.face || 1) * (P.w * 0.5 + 10); bolt(g, sx, cy - 4, q.gx + ox + (P.face || 1) * 20, P.y + P.h + oy, sd % 1, q.rgb, a, true); }   /* starts beside the hero, not through the body */ else bolt(g, cx + Math.cos(q.a1) * 24, cy + Math.sin(q.a1) * 8 - 2, cx + Math.cos(q.a2) * 24, cy + Math.sin(q.a2) * 8 - 2, sd % 1, q.rgb, a, Math.random() < 0.3); }); } }
      // soft glowing waves
      WAVES.forEach((q) => { const a = q.t / q.d, e = 1 - (1 - a) * (1 - a), rr = q.r * (0.12 + 0.88 * e), x = q.x + ox, y = q.y + oy; if (rr < 2) return; const k = 1 - a;
        // a soft fill inside, coloured bands trailing the edge
        let gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(' + q.rgb + ',0)'); gr.addColorStop(0.55, 'rgba(' + q.rgb + ',' + 0.08 * k + ')'); gr.addColorStop(0.82, 'rgba(' + q.rgb + ',' + 0.3 * k + ')'); gr.addColorStop(0.94, 'rgba(255,255,255,' + 0.5 * k + ')'); gr.addColorStop(1, 'rgba(' + q.rgb + ',0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
        // the jagged bright leading edge, in three strokes (wide colour, thin light, white core)
        const n = Math.max(24, Math.round(rr / 2)); [[q.w * 0.9 * k + 1, 'rgba(' + q.rgb + ',' + 0.55 * k + ')'], [2, (q.c ? q.c[1] : '#ffffff')], [1, '#ffffff']].forEach(([lw, col], pass) => { g.globalAlpha = pass ? k : 1; g.strokeStyle = col; g.lineWidth = lw; g.beginPath();
          for (let i2 = 0; i2 <= n; i2++) { const an = i2 / n * Math.PI * 2, j2 = Math.sin(an * 7 + q.seed + a * 9) * 1.6 + Math.sin(an * 13 + q.seed * 2) * 1.1, r2 = rr + j2 * (pass === 0 ? 1.4 : 1); const px2 = x + Math.cos(an) * r2, py2 = y + Math.sin(an) * r2; if (i2) g.lineTo(px2, py2); else g.moveTo(px2, py2); } g.stroke(); }); g.globalAlpha = 1;
        // a second, slower echo ring behind it
        if (a > 0.15) { const r3 = rr * 0.72; g.strokeStyle = 'rgba(' + q.rgb + ',' + 0.35 * k + ')'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r3, 0, Math.PI * 2); g.stroke(); } });
      // sparks: streaks, with a soft bloom around them
      SP.forEach((q, i) => { const a = Math.min(1, q.l / q.m * 1.6), x = q.x + ox, y = q.y + oy, lx = (q.x - q.px) * 1.8, ly = (q.y - q.py) * 1.8;
        if (i % 3 === 0) { g.globalAlpha = 0.35 * a; g.drawImage(BLOOM(q.rgb), x - 6, y - 6, 12, 12); }
        g.globalAlpha = a; g.strokeStyle = q.col; g.lineWidth = 1; g.beginPath(); g.moveTo(x - lx, y - ly); g.lineTo(x, y); g.stroke(); }); g.globalAlpha = 1;
      // the brightest moments bloom
      FLASH.forEach((f) => { const a = 1 - f.t / f.d, R = 60 * f.k + 30; g.globalAlpha = 0.5 * a; g.drawImage(BLOOM(f.rgb.map((v) => Math.round(v * 255)).join(',')), f.x + ox - R, f.y + oy - R, R * 2, R * 2); }); g.globalAlpha = 1;
      g.restore(); } catch (e) { /* only a look */ }
    return r;
  };
  // the setting's row, under Performance
  const U = RW.ui, bOpts = U && U.renderOpts;
  if (bOpts) U.renderOpts = function () { const r = bOpts.apply(this, arguments);
    try { const box = document.getElementById('optbody'); if (!box || box.querySelector('#v4wfxrow')) return r; const row = document.createElement('label'); row.className = 'opt-row'; row.id = 'v4wfxrow'; const t = document.createElement('span'); t.textContent = 'Weapon effects (sparks, lightning, glows around weapons)'; const sel = document.createElement('select');
      [['full', 'Full'], ['less', 'Less (faster)'], ['off', 'Off']].forEach(([v, n]) => { const o = document.createElement('option'); o.value = v; o.textContent = n; if (level() === v) o.selected = true; sel.append(o); }); sel.onchange = () => { try { ST.set('v4_wfx', sel.value); } catch (e) { } };
      row.append(t, sel);
      // (Caleb 2026-12-19) smooth light, on by default; turn off for the old blocky look (or a little more speed)
      const r2 = document.createElement('label'); r2.className = 'opt-row'; r2.id = 'v4smoothrow'; const t2 = document.createElement('span'); t2.textContent = 'Smooth light (soft light between blocks; off = blocky, a little faster)'; const cb = document.createElement('input'); cb.type = 'checkbox';
      try { cb.checked = !!ST.get('v4_smoothlight', 1); } catch (e) { cb.checked = true; } cb.onchange = () => { try { ST.set('v4_smoothlight', cb.checked ? 1 : 0); } catch (e) { } }; r2.append(t2, cb);
      const fpsRow0 = [...box.querySelectorAll('.opt-row')].find((q) => /frames per second/.test(q.textContent)); if (fpsRow0) fpsRow0.before(r2); else box.append(r2);
      const fpsRow = [...box.querySelectorAll('.opt-row')].find((q) => /frames per second/.test(q.textContent)); if (fpsRow) fpsRow.before(row); else box.append(row); } catch (e) { /* settings still work */ }
    return r; };
  // (Caleb 2026-12-20: after star rain "the whole screen goes wrong" until you zoom) a drawing step that failed half way could
  // leave the game canvas in a wrong state (an unfinished save, a blur, a glow mode) for every frame after. At the start of
  // each frame the game canvas is put back to its normal state, so one failed effect can only spoil one frame.
  const guard = () => { const WD = RW.world; if (!WD || WD.__v4guard || !WD.drawBackdrop) return; WD.__v4guard = true; const bB = WD.drawBackdrop;
    WD.drawBackdrop = function (g) { try { if (g && g.canvas && g.canvas.id === 'game') { for (let i = 0; i < 40; i++) g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if ('filter' in g) g.filter = 'none'; g.shadowBlur = 0; g.shadowColor = 'rgba(0,0,0,0)'; g.lineCap = 'butt'; g.imageSmoothingEnabled = false; } } catch (e) { /* */ } return bB.apply(this, arguments); }; };
  requestAnimationFrame(() => requestAnimationFrame(guard)); setTimeout(guard, 3000);
})(window.RW);

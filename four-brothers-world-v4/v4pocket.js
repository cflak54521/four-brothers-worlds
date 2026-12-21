// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere (this site, Caleb 2026-12-20): the rune forges' own halls, outside the world.
//  * Touching a forge's round door (in the world it is only a small block of ancient stone) ripples the screen like water
//    and takes you into that forge's hall: a long hall 1000 blocks long of glossy black marble, the roof out of sight,
//    a faint blue shine along the floor, total silence but your echoing steps, and the anvil at the far end.
//  * The world is set aside while you are in there and comes back exactly as it was: saving keeps your place by the
//    door, the map and minimap can't be opened, and nothing is shown on the screen (no GUI at all). The screen's edge
//    goes red when you are hurt. If you would die, you are back at the start of the hall instead. Alone only.
//  * About 6 traps in random places each visit, rare enough to surprise: spikes from the floor, a swinging blade,
//    floor tiles that fall away, and a rune beam that sweeps along the floor.
//  * Once you have used the anvil, a door rises from the floor in front of you: touch it to go back.
(function (RW) {
  'use strict';
  const WD = RW.world, E = RW.ent, P = RW.player, U = RW.ui, FX = RW.fx, FO = RW.v4forges;
  if (!WD || !E || !P || !U || !FX || !FO) return;
  const T = RW.T, TS = RW.TILE || 16, STILL = FO.STILL, HIDE = FO.HIDE;
  const tile = (d) => { if (T[d.key] != null) return T[d.key]; const id = RW.TILES.length; RW.TILES.push(Object.assign({}, d, { id })); T[d.key] = id; return id; };
  const MARBLE = tile({ key: 'v4p_marble', name: 'Black Marble', solid: true, hard: 999, time: 9, drop: null, decor: 'v4still', colors: ['#040408', '#06060c', '#030306'], lockedMsg: 'Black marble. Nothing can break it.' });
  const LEN = 1000, PAD = 24, PW = LEN + PAD * 2, PH = 60, FLOOR = PH - 10, TOP = 6;
  let IN = null, rip = 0, red = 0;
  RW.v4pocket = { inside: () => !!IN, enter, leave, LEN };

  // ---------------- going in and out ----------------
  function enter(f) {
    if (IN || !(RW.game && RW.game.playing) || P.dead || !f || !f.door) return;
    const save = { W: WD.W, H: WD.H, fg: WD.fg, bg: WD.bg, meta: WD.meta, explored: WD.explored, skyTop: WD.skyTop, plant: WD.plant, wActive: WD.wActive, enemies: E.enemies, boss: E.boss };
    const Ctor = WD.fg.constructor, fg = new Ctor(PW * PH).fill(MARBLE);
    for (let y = TOP; y < FLOOR; y++) for (let x = PAD; x < PAD + LEN; x++) fg[y * PW + x] = STILL;
    const ax = PAD + LEN - 14, ay = FLOOR - 5; for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) fg[(ay + y) * PW + ax + x] = HIDE;
    const pf = { li: f.li, kind: f.kind, x: PW / 2, y: PH / 2, rw: PW / 2, rh: PH / 2,   /* the whole hall, pits included */ floorY: FLOOR, iy: null, iw: 0, anvil: { x: ax, y: ay }, door: null, steps: [], id: f.id, pocket: true };
    Object.assign(WD, { W: PW, H: PH, fg, bg: new Ctor(PW * PH), meta: Object.assign({}, save.meta, { v4forges: [pf], v4hall: null }), explored: new Uint8Array(PW * PH), skyTop: new Int16Array(PW), plant: new Map(), wActive: new Set() });
    try { WD.recalcSky && WD.recalcSky(); } catch (e) { /* */ } if (WD.light) WD.light.w = 0;
    E.enemies = []; E.boss = null;
    const sx = (PAD + 5) * TS, sy = FLOOR * TS - P.h - 1;
    IN = { save, f, pf, t: 0, sx, sy, used: false, sawModal: false, exit: null, traps: makeTraps() };
    place(sx, sy); rip = 1.2; snd('enter');
    document.body.classList.add('v4pocket');
  }
  function leave() {
    if (!IN) return; const s = IN.save, d = IN.f.door, f = IN.f;
    Object.assign(WD, { W: s.W, H: s.H, fg: s.fg, bg: s.bg, meta: s.meta, explored: s.explored, skyTop: s.skyTop, plant: s.plant, wActive: s.wActive });
    try { WD.recalcSky && WD.recalcSky(); } catch (e) { /* */ } if (WD.light) WD.light.w = 0;
    E.enemies = s.enemies || []; E.boss = s.boss || null;
    IN = null; document.body.classList.remove('v4pocket'); document.body.classList.remove('v4pkfar');
    place((d.x + d.side * 6) * TS, (f.floorY - 1) * TS - P.h - 2); rip = 1.2; snd('enter');
  }
  function place(x, y) { P.x = x; P.y = y; P.vx = 0; P.vy = 0; try { const v = RW.view, cam = RW.cam; cam.x = P.x + P.w / 2 - v.w / 2; cam.y = P.y + P.h / 2 - v.h / 2; } catch (e) { /* */ } }
  // saving while inside keeps your place by the door, and the world's own explored map
  const wrapSnap = () => { const G = RW.game; if (!G || !G.snapshot || G.__v4pk) return !!(G && G.__v4pk); G.__v4pk = true; const bSnap = G.snapshot; G.snapshot = function () { const s = bSnap.apply(this, arguments); try { if (IN) { const d = IN.f.door, x = Math.round((d.x + d.side * 6) * TS), y = Math.round((IN.f.floorY - 1) * TS - P.h - 2); s.x = x; s.y = y; const key = WD.def && (WD.def.store || WD.def.id); if (s.pos && key) s.pos[key] = { x, y }; } } catch (e) { /* */ } return s; }; return true; };
  if (!wrapSnap()) { const iv = setInterval(() => { if (wrapSnap()) clearInterval(iv); }, 200); }
  const bExp = WD.saveExplored; if (bExp) WD.saveExplored = function () { if (!IN) return bExp.apply(this, arguments); const cur = WD.explored; WD.explored = IN.save.explored; try { return bExp.apply(this, arguments); } finally { WD.explored = cur; } };
  const bMark = WD.markExplored; if (bMark) WD.markExplored = function () { if (IN) return; return bMark.apply(this, arguments); };
  // no map in there
  const bOpen = U.openModal; U.openModal = function (id) { if (IN && id === 'map') return; return bOpen.apply(this, arguments); };
  // hurt: the screen's edge goes red; a death sends you back to the start of the hall instead
  const bHurt = P.hurt; P.hurt = function (d) { if (IN && typeof d === 'number' && d > 0 && !P.god) { red = 1; if (P.hp - d <= 0) { P.hp = P.maxHp ? P.maxHp() : 100; place(IN.sx, IN.sy); rip = 1.2; snd('enter'); return; } } return bHurt.apply(this, arguments); };
  // the whole screen goes quiet: no GUI in the hall
  const css = document.createElement('style'); css.textContent = 'body.v4pocket #hud, body.v4pocket .v4crys, body.v4pocket #v4pins, body.v4pocket #v4cq, body.v4pocket #v4depth, body.v4pocket #v3mini, body.v4pocket #v3minibtn, body.v4pocket #helpbtns, body.v4pocket #v2coins, body.v4pocket #v4leghelp, body.v4pocket .v4leghelp, body.v4pocket #held, body.v4pocket.v4pkfar #v4voice { visibility: hidden !important; }';
  document.head.append(css);

  // ---------------- the traps: about 6, rare and sudden ----------------
  function makeTraps() { const L = [], kinds = ['spikes', 'blade', 'fall', 'beam']; let x = PAD + 70; while (L.length < 6) { x += 90 + Math.random() * 90; if (x > PAD + LEN - 60) break; L.push({ x: x * TS, kind: kinds[Math.floor(Math.random() * 4)], st: 'wait', t: 0 }); } return L; }
  const pcx = () => P.x + P.w / 2, feet = () => P.y + P.h;
  function hit(d) { if (P.hurtT > 0 || P.invT > 0) return; P.hurt(d, Math.sign(P.vx) || 1, 'trap'); }
  function trapTick(q, dt) {
    const px = pcx(), fy = FLOOR * TS;
    if (q.st === 'wait') { if (px > q.x - 5 * TS) { q.st = 'go'; q.t = 0; q.at = px + (P.vx > 0 ? 3.5 * TS : 0); snd('tick'); if (q.kind === 'fall') { q.x0 = Math.floor(q.at / TS) - 1; } if (q.kind === 'beam') q.bx = px + 26 * TS; if (q.kind === 'blade') q.at = px + 6 * TS; } return; }
    if (q.st !== 'go') return; q.t += dt;
    if (q.kind === 'spikes') { const up = q.t > 0.35 && q.t < 1.3; if (q.t > 0.33 && !q.snd) { q.snd = true; snd('spike'); } if (up && Math.abs(px - q.at) < 1.8 * TS && feet() > fy - 4) hit(30); if (q.t > 1.6) q.st = 'done'; }
    if (q.kind === 'blade') { const a = Math.sin(q.t * 2.6) * 1.2, R = 13 * TS, bx = q.at + Math.sin(a) * R, by = fy - 14 * TS + Math.cos(a) * R; q.bx = bx; q.by = by; q.a = a; if (Math.hypot(px - bx, P.y + P.h / 2 - by) < 1.6 * TS) hit(40); if (!q.w || Math.sign(Math.cos(q.t * 2.6)) !== q.w) { q.w = Math.sign(Math.cos(q.t * 2.6)); snd('whoosh'); } if (q.t > 4.2) q.st = 'done'; }
    if (q.kind === 'fall') { if (q.t > 0.5 && !q.fell) { q.fell = true; snd('crumble'); for (let x = q.x0; x < q.x0 + 4; x++) for (let y = FLOOR; y < FLOOR + 3; y++) WD.fg[y * PW + x] = STILL; }
      if (q.t > 4.5 && !q.back) { q.back = true; for (let x = q.x0; x < q.x0 + 4; x++) for (let y = FLOOR; y < FLOOR + 3; y++) WD.fg[y * PW + x] = MARBLE; if (feet() > fy + 2) place(P.x, fy - P.h - 2); q.st = 'done'; }
      if (q.fell && !q.hurt && feet() > fy + 2 * TS && P.vy >= 0 && Math.abs(px - (q.x0 + 2) * TS) < 2.5 * TS) { q.hurt = true; hit(20); } }
    if (q.kind === 'beam') { q.bx -= 340 * dt; if (Math.abs(px - q.bx) < 10 && feet() > fy - TS * 1.2) hit(35); if (q.bx < px - 30 * TS || q.t > 6) q.st = 'done'; if (!q.hm) { q.hm = true; snd('beam'); } }
  }
  // (Caleb: keep everything pixel art) traps drawn with whole pixels only
  const R2 = (g, x, y, w, h, c, a) => { g.globalAlpha = a == null ? 1 : a; g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  function trapDraw(g, q, cam) {
    if (q.st !== 'go') return; const fy = Math.round(FLOOR * TS - cam.y); g.save();
    if (q.kind === 'spikes') { const up = q.t < 0.35 ? 0 : q.t < 0.45 ? (q.t - 0.35) / 0.1 : q.t < 1.3 ? 1 : Math.max(0, 1 - (q.t - 1.3) / 0.3), x0 = Math.round(q.at - 2 * TS - cam.x), H = Math.round(14 * up);
      for (let i = 0; i < 9; i++) { const x = x0 + i * 7; for (let k = 0; k < H; k++) { const w = Math.max(1, Math.round(5 * (1 - k / 14))), xo = Math.floor((5 - w) / 2); R2(g, x + xo, fy - 1 - k, w, 1, k > H - 3 ? '#9ab8ff' : k % 3 ? '#1c2034' : '#2a3050'); } } }
    if (q.kind === 'blade' && q.bx != null) { const px0 = Math.round(q.at - cam.x), py0 = fy - 14 * TS, bx = Math.round(q.bx - cam.x), by = Math.round(q.by - cam.y), n = Math.max(1, Math.round(Math.hypot(bx - px0, by - py0) / 3));
      for (let k = 0; k <= n; k++) R2(g, px0 + (bx - px0) * k / n, py0 + (by - py0) * k / n, 1, 1, '#3a4468', 0.8);   // the chain, a dotted pixel line
      for (let y = -14; y <= 14; y++) for (let x = -14; x <= 14; x++) { const d = Math.hypot(x, y); if (d > 14 || d < 4) continue; const an = Math.atan2(y, x) + q.a; if (Math.sin(an) < 0.25) continue; R2(g, bx + x, by + y, 1, 1, d > 12.5 ? '#9ab8ff' : (x + y) % 4 ? '#22283c' : '#2e3650'); } }   /* a half-moon blade of pixels */
    if (q.kind === 'fall') { const x = Math.round(q.x0 * TS - cam.x); if (!q.fell) { for (let k = 0; k < 9; k++) R2(g, x + 4 + k * 7, fy + (k % 3), 1, 2 + (k % 2) * 2, '#7a9ae8', 0.8); }
      else if (q.t < 1.6) { const dy = Math.round((q.t - 0.5) * (q.t - 0.5) * 900); for (let k = 0; k < 4; k++) { R2(g, x + k * TS, fy + dy, TS - 1, TS - 1, '#080a14'); R2(g, x + k * TS, fy + dy, TS - 1, 1, '#5a7ae0', 0.7); } } }
    if (q.kind === 'beam') { const x = Math.round(q.bx - cam.x), h = Math.round(TS * 1.1); R2(g, x - 5, fy - h, 11, h, '#2a4aa0', 0.35); R2(g, x - 3, fy - h, 7, h, '#5a8ae8', 0.6); R2(g, x - 1, fy - h, 3, h, '#cfe0ff', 0.9); R2(g, x, fy - h, 1, h, '#ffffff', 1); }
    g.restore(); }

  // ---------------- every frame ----------------
  const bUp = E.updateShots;
  E.updateShots = function (dt) {
    dt = dt || 0.016; rip = Math.max(0, rip - dt); red = Math.max(0, red - dt * 1.4);
    try {
      if (!IN) { // touching a forge's door in the world takes you in
        if (RW.game && RW.game.playing && !P.dead && WD.def && WD.def.id === 'rock' && !(U.blocking && U.blocking())) { const c = P.center(); (FO.list() || []).forEach((f) => { if (IN || !f.noAnvil || !f.door) return; const d = f.door, dx = (d.x + 0.5) * TS - c.x, dy = (d.y + 0.5) * TS - c.y; if (Math.abs(dx) < 4 * TS && Math.abs(dy) < 5 * TS) enter(f); }); }
      } else {
        IN.t += dt; IN.traps.forEach((q) => trapTick(q, dt));
        if (P.y > (PH - 2) * TS) place(IN.sx, IN.sy);   // never lost below the floor
        // the anvil was used: when its window closes, the way out rises from the floor in front of you
        if (U.open) { const ac = { x: (IN.pf.anvil.x + 4) * TS, y: (IN.pf.anvil.y + 1) * TS }; if (Math.hypot(ac.x - pcx(), ac.y - P.y) < 14 * TS) IN.sawModal = true; }
        else if (IN.sawModal && !IN.exit) { IN.exit = { x: Math.max((PAD + 3) * TS, Math.min(IN.pf.anvil.x * TS - 2 * TS, pcx() + (P.face || 1) * 5 * TS)), t: 0 };   /* in front of you, never inside the anvil */ snd('rise'); FX.shake && FX.shake(2, 2); }
        { const ac = (IN.pf.anvil.x + 4) * TS; document.body.classList.toggle('v4pkfar', Math.abs(ac - pcx()) > 30 * TS); }   /* the rune keeper's words only near the anvil */
        if (IN.exit) { IN.exit.t += dt; if (IN.exit.t > 2.2 && Math.abs(pcx() - IN.exit.x) < 1.6 * TS) { leave(); } }
      }
    } catch (e) { console.warn('v4pocket', e); }
    return bUp.apply(this, arguments);
  };
  // drawing: the blue shine on the floor, the traps, the way out; then the ripple and the red edge over everything
  const bOver = FX.drawOver;
  FX.drawOver = function (g, cam) {
    const r = bOver.apply(this, arguments);
    g.save();
    try {
      if (IN) { const t = performance.now() / 1000, c = P.center(), fy = FLOOR * TS - cam.y;
        // (Caleb) everything glows slightly blue, the background too
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1; g.fillStyle = 'rgb(7,13,34)'; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.fillStyle = 'rgb(4,8,20)'; g.fillRect(0, fy, g.canvas.width, g.canvas.height - fy);
        // glossy black marble: a faint blue shine line along the floor, brightest near you, and pixel gloss streaks that slide past as you walk
        g.globalCompositeOperation = 'source-over';
        for (let sx = -40; sx < g.canvas.width + 40; sx += 2) { const wx = sx + cam.x, d = Math.abs(wx - c.x) / TS; if (d > 26) continue; const a = 0.55 * (1 - d / 26); R2(g, sx, fy, 2, 1, '#5a7ae0', a); R2(g, sx, fy + 1, 2, 1, '#5a7ae0', a * 0.35); }
        for (let k = Math.floor((cam.x - 200) / 140); k < (cam.x + g.canvas.width + 200) / 140; k++) { const wx = k * 140 + ((k * 37) % 60), d = Math.abs(wx - c.x) / TS; if (d > 22) continue; const sx = Math.round(wx - cam.x), a = 0.16 * (1 - d / 22); for (let j = 0; j < 30; j++) R2(g, sx + j, fy + 3 + j, 2, 1, '#7a9aff', a * (1 - Math.abs(j - 15) / 15)); }
        g.globalAlpha = 1;
        // you, faintly lit in the blue
        try { E.drawPlayer(g, cam, P, P.look, {}); } catch (e) { /* */ }
        IN.traps.forEach((q) => trapDraw(g, q, cam));
        if (IN.exit) { const k = Math.min(1, IN.exit.t / 2.2), ex = Math.round(IN.exit.x - cam.x), W = 3 * TS, H = 5 * TS, top = fy - Math.round(H * k);   /* (Caleb) a simple pixel door, rising from the floor */
          g.save(); g.beginPath(); g.rect(ex - W / 2 - 4, fy - H - 6, W + 8, H + 6); g.clip();
          R2(g, ex - W / 2 - 3, top - 3, W + 6, H + 3, '#3a4468'); R2(g, ex - W / 2 - 2, top - 2, W + 4, H + 2, '#1a2034'); R2(g, ex - W / 2, top, W, H, '#0c1020');
          R2(g, ex - W / 2 + 4, top + 4, W / 2 - 6, H / 2 - 6, '#141a30'); R2(g, ex + 2, top + 4, W / 2 - 6, H / 2 - 6, '#141a30'); R2(g, ex - W / 2 + 4, top + H / 2 + 2, W / 2 - 6, H / 2 - 8, '#141a30'); R2(g, ex + 2, top + H / 2 + 2, W / 2 - 6, H / 2 - 8, '#141a30');
          R2(g, ex + W / 2 - 9, top + H / 2, 3, 3, '#9ab8ff', 0.6 + 0.4 * Math.sin(t * 3)); g.restore(); }
      }
      // the water ripple when you pass through a door
      if (rip > 0) { const k = rip / 1.2, W = g.canvas.width, H = g.canvas.height, tt = performance.now() / 1000; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
        for (let y = 0; y < H; y += 3) { const off = Math.sin(y * 0.06 + tt * 9) * 10 * k * (W / 640); g.drawImage(g.canvas, 0, y, W, 3, off, y, W, 3); }
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.25 * k; g.fillStyle = '#3a6ad0'; g.fillRect(0, 0, W, H); }
      // hurt in the hall: the edge of the screen goes red
      if (IN && red > 0) { const W = g.canvas.width, H = g.canvas.height; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; const st = Math.max(4, Math.round(W / 160)); for (let i = 0; i < 6; i++) { const a = 0.6 * red * (1 - i / 6), o = i * st; g.globalAlpha = a; g.fillStyle = '#c00000'; g.fillRect(o, o, W - o * 2, st); g.fillRect(o, H - o - st, W - o * 2, st); g.fillRect(o, o + st, st, H - o * 2 - st * 2); g.fillRect(W - o - st, o + st, st, H - o * 2 - st * 2); } }   /* stepped, like pixels */
    } catch (e) { /* only a look */ } finally { g.restore(); }
    return r;
  };
  // the faint blue light that leaks from a forge door in the world
  const bUnder = FX.drawUnder;
  FX.drawUnder = function (g, cam) { const r = bUnder.apply(this, arguments); if (IN || !WD.def || WD.def.id !== 'rock') return r; try { (FO.list() || []).forEach((f) => { if (!f.noAnvil || !f.door) return; const d = f.door, x = (d.x + 0.5) * TS - cam.x, y = (d.y + 0.5) * TS - cam.y; if (x < -200 || y < -200 || x > g.canvas.width + 200 || y > g.canvas.height + 200) return; FX.light && FX.light((d.x + 0.5) * TS, (d.y + 0.5) * TS, 0.18, 0.36, 0.85);   /* the game's own (pixel) light */ }); } catch (e) { /* */ } return r; };

  // ---------------- sounds ----------------
  function snd(n) { try { const AU = RW.audio; if (!AU || !AU.ctx || AU.muted) return; const C = AU.ctx, t = C.currentTime, out = AU.sfxGain || AU.master;
      const env = (node, v, d, att) => { const gg = C.createGain(); gg.gain.setValueAtTime(0.0001, t); gg.gain.linearRampToValueAtTime(v, t + (att || 0.01)); gg.gain.exponentialRampToValueAtTime(0.0001, t + d); node.connect(gg); gg.connect(out); };
      const noise = (type, fq, v, d, att) => { const s = C.createBufferSource(); s.buffer = AU.noiseBuf; s.loop = true; const f = C.createBiquadFilter(); f.type = type; f.frequency.value = fq; s.connect(f); env(f, v, d, att); s.start(t); s.stop(t + d + 0.05); return f; };
      if (n === 'enter') { const f = noise('bandpass', 300, 0.12, 1.2, 0.2); f.frequency.setValueAtTime(200, t); f.frequency.exponentialRampToValueAtTime(1400, t + 0.6); f.frequency.exponentialRampToValueAtTime(150, t + 1.2); const o = C.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(110, t + 1.1); env(o, 0.05, 1.2, 0.1); o.start(t); o.stop(t + 1.25); }
      if (n === 'tick') { const o = C.createOscillator(); o.type = 'square'; o.frequency.value = 1800; env(o, 0.02, 0.04, 0.001); o.start(t); o.stop(t + 0.05); }
      if (n === 'spike') { noise('highpass', 2500, 0.2, 0.15, 0.002); const o = C.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(400, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.12); env(o, 0.06, 0.15, 0.002); o.start(t); o.stop(t + 0.16); }
      if (n === 'whoosh') { const f = noise('bandpass', 500, 0.08, 0.45, 0.15); f.frequency.setValueAtTime(250, t); f.frequency.exponentialRampToValueAtTime(900, t + 0.25); f.frequency.exponentialRampToValueAtTime(250, t + 0.45); }
      if (n === 'crumble') { noise('lowpass', 500, 0.25, 0.6, 0.005); for (let i = 0; i < 8; i++) { const o = C.createOscillator(); o.type = 'square'; o.frequency.value = 80 + Math.random() * 160; const gg = C.createGain(), d = Math.random() * 0.4; gg.gain.setValueAtTime(0.0001, t + d); gg.gain.exponentialRampToValueAtTime(0.03, t + d + 0.003); gg.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.06); o.connect(gg); gg.connect(out); o.start(t + d); o.stop(t + d + 0.08); } }
      if (n === 'beam') { const o = C.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(1600, t); o.frequency.exponentialRampToValueAtTime(700, t + 2); env(o, 0.03, 2.2, 0.3); o.start(t); o.stop(t + 2.3); }
      if (n === 'rise') { noise('lowpass', 160, 0.25, 2.2, 0.2); const o = C.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(110, t); o.frequency.linearRampToValueAtTime(165, t + 2.2); env(o, 0.04, 2.4, 0.5); o.start(t); o.stop(t + 2.5); }
    } catch (e) { /* only a sound */ } }
})(window.RW);

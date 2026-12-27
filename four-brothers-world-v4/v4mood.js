// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere (this site, Caleb 2026-12-18): more natural light in every layer, and scarier, faster fights.
//  Light ("a little" brighter):
//   * glowing crystals set into the cave walls, in each layer's own colour;
//   * glowing plants on dry cave floors that sway a little;
//   * pale blue-white shafts of light falling from cracks in cave roofs, with dust drifting in them;
//   * everything a little brighter overall.
//  Fights:
//   * below half health the edges of the screen go dark, with a heartbeat that quickens as you weaken;
//   * creatures move 25% faster;
//   * creepier sounds: a low growl or hiss when a creature first comes for you, and far-off moans and clicks in the deep;
//   * creatures sometimes burst out of the cave wall right beside you, with no warning.
(function (RW) {
  'use strict';
  const F = RW.v3fine, WD = RW.world, E = RW.ent, P = RW.player, U = RW.ui, A = RW.art;
  if (!F || !WD || !E || !P || !A) return;
  const T = RW.T, TS = RW.TILE || 16;
  const tile = (d) => { if (T[d.key] != null) return T[d.key]; const id = RW.TILES.length; RW.TILES.push(Object.assign({}, d, { id })); T[d.key] = id; return id; };

  // ---------------- the glowing things, one kind per layer (6 = the top, 0 = the Heart Chamber) ----------------
  const COL = { 6: ['#9ae8ff', [0.16, 0.3, 0.36]], 5: ['#ff9ac0', [0.36, 0.14, 0.22]], 4: ['#7af0a0', [0.1, 0.34, 0.18]], 3: ['#ffb060', [0.4, 0.22, 0.08]], 2: ['#cfe4ff', [0.26, 0.3, 0.38]], 1: ['#b48aff', [0.24, 0.14, 0.4]], 0: ['#ff7a8a', [0.38, 0.1, 0.14]] };
  const CRY = {}, PLANT = {};
  Object.keys(COL).forEach((j) => { const [c, l] = COL[j];
    CRY[j] = tile({ key: 'v4glowcry_' + j, name: 'Glow Crystal', solid: true, hard: 1, time: 0.6, drop: RW.ITEMS.crystal_dust ? 'crystal_dust' : null, colors: [shade(c, -0.45), c, shade(c, -0.7)], tex: 'facet', light: l, flicker: false });
    PLANT[j] = tile({ key: 'v4glowplant_' + j, name: 'Glowcap', solid: false, hard: 0, time: 0.15, drop: null, decor: 'v4glowplant', glowC: c, light: l.map((v) => +(v * 0.7).toFixed(2)) }); });
  function shade(hex, k) { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)))); return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join(''); }
  A.decorExtra = A.decorExtra || {};
  A.decorExtra.v4glowplant = function (g, t, x, y, time, h, wx, wy) {   // a little glowing mushroom stalk, swaying
    const c = t.glowC || '#9ae8ff', sw = Math.round(Math.sin(time * 1.4 + (wx || 0) * 0.9) * 1.2), k = ((wx || 0) * 7 + (wy || 0) * 3) % 3;
    g.fillStyle = shade(c, -0.55); g.fillRect(x + 7, y + 8, 2, 8); if (k) g.fillRect(x + 3, y + 11, 1, 5);
    g.fillStyle = c; g.fillRect(x + 4 + sw, y + 5, 8, 3); g.fillRect(x + 5 + sw, y + 4, 6, 1); if (k) { g.fillRect(x + 2, y + 9, 3, 2); }
    g.fillStyle = shade(c, 0.6); g.fillRect(x + 6 + sw, y + 5, 2, 1);
  };

  // ---------------- placing them when a world is made ----------------
  const bPre = F.preRoughen;
  F.preRoughen = function (out) {
    if (bPre) bPre.apply(this, arguments);
    try { place(out); } catch (e) { console.warn('v4mood', e); }
  };
  function place(out) {
    const L = RW.v3ringsLib; if (!L || !L.on || !out.meta) return;
    const W = out.W, H = out.H, fg = out.fg, m = out.meta, TL = RW.TILES, AIR = T.air, WATER = T.water, seed = (m.seed | 0) || 1;
    let st = (seed ^ 0x3c6ef372) >>> 0; const rnd = () => { st = (Math.imul(st ^ (st >>> 15), 2246822507) + 0x7f4a7c15) >>> 0; return st / 4294967296; };
    const get = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? T.bedrock : fg[y * W + x]);
    const nat = (id) => { const t = TL[id]; return !!(t && t.solid && !t.decor && (t.hard || 0) < 50 && /^(rough|layer|sand|soil|soil2|pebble|nodule|spire)$/.test(t.tex || '')); };
    const open = (id) => id === AIR || id === WATER;
    const towns = (m.caverns || []).filter((c) => c.kind === 'village' || c.kind === 'town'), inTown = (x, y) => towns.some((c) => Math.abs(x - c.cx) < (c.rx || 60) + 6 && Math.abs(y - c.cy) < (c.ry || 40) + 6);
    const forges = m.v4forges || [], inForge = (x, y) => forges.some((f) => Math.abs(x - f.x) < f.rw + 12 && Math.abs(y - f.y) < f.rh + 12);
    const skip = (x, y) => inTown(x, y) || inForge(x, y);
    // crystals in walls
    const nC = Math.round(W * H / 240);
    for (let i = 0; i < nC; i++) { const x = 3 + Math.floor(rnd() * (W - 6)), y = 40 + Math.floor(rnd() * (H - 44)), id = get(x, y); if (!nat(id)) continue;
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => open(get(x + dx, y + dy))); if (!dirs.length || skip(x, y)) continue;
      const j = L.regionAt(x, y).j, cr = CRY[j] != null ? CRY[j] : CRY[6]; fg[y * W + x] = cr;
      const [dx, dy] = dirs[0]; for (let k = 0; k < 2; k++) { const ax = x - dy * (k ? -1 : 1), ay = y - dx * (k ? -1 : 1); if (rnd() < 0.55 && nat(get(ax, ay)) && dirs.length) fg[ay * W + ax] = cr; } }
    // glowcaps on dry floors
    const nP = Math.round(W * H / 450);
    for (let i = 0; i < nP; i++) { const x = 3 + Math.floor(rnd() * (W - 6)), y = 40 + Math.floor(rnd() * (H - 44)); if (get(x, y) !== AIR || !nat(get(x, y + 1)) || skip(x, y)) continue;
      const j = L.regionAt(x, y).j, pl = PLANT[j] != null ? PLANT[j] : PLANT[6]; fg[y * W + x] = pl; if (rnd() < 0.5 && get(x + 1, y) === AIR && nat(get(x + 1, y + 1))) fg[y * W + x + 1] = pl; }
    // shafts of light from cracks in cave roofs (tall dry caves only)
    const shafts = [], nS = Math.round(W * H / 14000);
    for (let i = 0; i < nS * 6 && shafts.length < nS; i++) { const x = 6 + Math.floor(rnd() * (W - 12)), y = 60 + Math.floor(rnd() * (H - 70)); if (!open(get(x, y)) || skip(x, y)) continue;
      let top = y; while (top > 1 && open(get(x, top - 1))) top--; let bot = y; while (bot < H - 2 && (get(x, bot + 1) === AIR || get(x, bot + 1) === WATER)) bot++;
      if (bot - top < 14 || bot - top > 90 || !nat(get(x, top - 1)) || shafts.some((s) => Math.abs(s.x - x) < 30 && Math.abs(s.top - top) < 40)) continue;
      shafts.push({ x, top, bot, w: 2 + Math.floor(rnd() * 3), lean: (rnd() - 0.5) * 0.25 }); }
    m.v4shafts = shafts;
  }

  // ---------------- a little brighter overall ----------------
  const def = RW.WORLDS && RW.WORLDS.rock, bAmb = def && def.ambientAt;
  if (bAmb) def.ambientAt = function () { const v = bAmb.apply(this, arguments); return v > 0 ? Math.min(1, v * 1.12 + 0.015) : v; };   // (Caleb 2026-12-19: Performance mode as bright as normal; it keeps its lights now, see v3s52)

  // ---------------- the light shafts: drawn over the dark, with dust ----------------
  const baseOver = RW.fx.drawOver;
  RW.fx.drawOver = function (g, cam) {
    const r = baseOver.apply(this, arguments);
    try { const S = WD.meta && WD.meta.v4shafts; if (S && WD.def && WD.def.id === 'rock') { const t = performance.now() / 1000, vw = g.canvas.width, vh = g.canvas.height; g.save(); g.globalCompositeOperation = 'lighter';
        for (const s of S) { const x0 = (s.x + 0.5) * TS - cam.x, y0 = s.top * TS - cam.y, y1 = (s.bot + 1) * TS - cam.y; if (x0 < -300 || x0 > vw + 300 || y1 < 0 || y0 > vh) continue;
          // (Caleb: more realistic) soft-edged light that spreads and fades as it falls, a few brighter rays inside that
          // shift slowly, a soft pool of light where it lands, and dust drifting through it
          const H = y1 - y0, lx = s.lean * H, sh = 0.85 + 0.15 * Math.sin(t * 0.5 + s.x), wT = s.w * TS * 0.45, wB = s.w * TS * 2.2;
          for (let k = 0; k < 5; k++) { const f = 1 + k * 0.45, a = (0.085 / (1 + k * 0.9)) * sh, gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, 'rgba(215,235,255,' + a * 1.4 + ')'); gr.addColorStop(0.35, 'rgba(195,222,255,' + a + ')'); gr.addColorStop(1, 'rgba(180,210,255,0)');
            g.fillStyle = gr; g.beginPath(); g.moveTo(x0 - wT * f, y0); g.lineTo(x0 + wT * f, y0); g.lineTo(x0 + lx + wB * f, y1); g.lineTo(x0 + lx - wB * f, y1); g.closePath(); g.fill(); }
          for (let k = 0; k < 3; k++) { const o = Math.sin(t * 0.23 + k * 2.4 + s.x) * 0.6, a = 0.05 * (0.6 + 0.4 * Math.sin(t * 0.9 + k * 1.7)), gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, 'rgba(235,245,255,' + a + ')'); gr.addColorStop(0.8, 'rgba(220,235,255,0)');
            g.fillStyle = gr; g.beginPath(); g.moveTo(x0 + o * wT - 1, y0); g.lineTo(x0 + o * wT + 1, y0); g.lineTo(x0 + lx + o * wB + 3, y0 + H * 0.8); g.lineTo(x0 + lx + o * wB - 3, y0 + H * 0.8); g.closePath(); g.fill(); }
          { let a2 = Math.floor((s.x * TS + lx) / TS), b2 = a2; const fy = s.bot + 1, okF = (x) => WD.solid(x, fy) && !WD.solid(x, fy - 1); while (b2 - a2 < 24 && okF(a2 - 1) && a2 > s.x - 12) a2--; while (b2 - a2 < 24 && okF(b2 + 1) && b2 < s.x + 12) b2++; g.save(); g.beginPath(); g.rect(a2 * TS - cam.x, y1 - wB * 2, (b2 - a2 + 1) * TS, wB * 2); g.clip(); }   // (Caleb: same as the magic circles) above the floor line only   // (Caleb: 3D) the pool lies on its floor only
          const pool = g.createRadialGradient(x0 + lx, y1, 1, x0 + lx, y1, wB * 1.8); pool.addColorStop(0, 'rgba(190,220,255,' + 0.12 * sh + ')'); pool.addColorStop(1, 'rgba(190,220,255,0)'); g.fillStyle = pool; g.save(); g.translate(x0 + lx, y1); g.scale(1, 0.35); g.translate(-(x0 + lx), -y1); g.fillRect(x0 + lx - wB * 2, y1 - wB * 2, wB * 4, wB * 4); g.restore(); g.restore();
          g.fillStyle = 'rgba(235,248,255,' + (0.45 * sh) + ')'; g.fillRect(Math.round(x0 - wT), Math.round(y0), Math.round(wT * 2), 1);   // the crack in the roof
          for (let k = 0; k < 14; k++) { const u = ((t * 0.025 + k * 0.0713 + s.x * 0.37) % 1), dy = y0 + u * H, dx = x0 + lx * u + Math.sin(t * 0.4 + k * 2.1) * wB * 0.7 * u; g.fillStyle = 'rgba(235,245,255,' + (0.4 * (1 - u) * (0.5 + 0.5 * Math.sin(t * 2 + k))) + ')'; g.fillRect(Math.round(dx), Math.round(dy), 1, 1); }
          if (RW.fx.light && Math.random() < 0.5) { const u = Math.random() * 0.9; RW.fx.light(s.x * TS + 8 + s.lean * u * (s.bot - s.top) * TS, (s.top + u * (s.bot - s.top)) * TS, 0.13, 0.16, 0.21); } }
        g.restore(); } } catch (e) { /* only a look */ }
    return r;
  };

  // ---------------- dark edges and a heartbeat below half health ----------------
  const vig = document.createElement('div'); vig.id = 'v4vig';
  vig.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:40;opacity:0;background:radial-gradient(ellipse at center, rgba(0,0,0,0) 38%, rgba(10,0,2,0.55) 70%, rgba(0,0,0,0.95) 100%);transition:opacity .4s';
  document.body.appendChild(vig);
  let beatT = 0, low = 0;
  const AU = RW.audio;
  function thump(v) { try { if (!AU || !AU.ctx || AU.muted) return; const C = AU.ctx, out = AU.sfxGain || AU.master; [0, 0.17].forEach((d, i) => { const t = C.currentTime + d, o = C.createOscillator(), g = C.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(i ? 52 : 60, t); o.frequency.exponentialRampToValueAtTime(34, t + 0.14); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime((i ? 0.12 : 0.18) * v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.22); }); } catch (e) { /* only a sound */ } }
  function eerie(kind, vol) { try { if (!AU || !AU.ctx || AU.muted) return; const C = AU.ctx, t = C.currentTime, out = AU.sfxGain || AU.master, v = vol || 1;
      if (kind === 'growl') { const o = C.createOscillator(), o2 = C.createOscillator(), g = C.createGain(), fl = C.createBiquadFilter(); o.type = 'sawtooth'; o2.type = 'sawtooth'; const f0 = 55 + Math.random() * 25; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f0 * 0.8, t + 0.9); o2.frequency.value = f0 * 1.02; fl.type = 'lowpass'; fl.frequency.value = 420;
        const lfo = C.createOscillator(), lg = C.createGain(); lfo.frequency.value = 22; lg.gain.value = 0.5; lfo.connect(lg); lg.connect(g.gain); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.09 * v, t + 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.0); o.connect(fl); o2.connect(fl); fl.connect(g); g.connect(out); [o, o2, lfo].forEach((n) => { n.start(t); n.stop(t + 1.05); }); }
      if (kind === 'hiss') { const s = C.createBufferSource(); s.buffer = AU.noiseBuf; const fl = C.createBiquadFilter(); fl.type = 'highpass'; fl.frequency.value = 2400; const g = C.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.07 * v, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7); s.connect(fl); fl.connect(g); g.connect(out); s.start(t); s.stop(t + 0.75); }
      if (kind === 'moan') { const o = C.createOscillator(), g = C.createGain(), fl = C.createBiquadFilter(); o.type = 'triangle'; const f0 = 150 + Math.random() * 90; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f0 * 0.66, t + 2.6); fl.type = 'bandpass'; fl.frequency.value = 500; fl.Q.value = 4; const d = C.createDelay(); d.delayTime.value = 0.33; const fb = C.createGain(); fb.gain.value = 0.45;
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05 * v, t + 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.8); o.connect(fl); fl.connect(g); g.connect(out); g.connect(d); d.connect(fb); fb.connect(d); d.connect(out); o.start(t); o.stop(t + 2.9); setTimeout(() => { try { fb.disconnect(); d.disconnect(); } catch (e) { } }, 6000); }
      if (kind === 'clicks') { for (let i = 0; i < 5 + Math.floor(Math.random() * 5); i++) { const t0 = t + i * (0.07 + Math.random() * 0.06), s = C.createBufferSource(); s.buffer = AU.noiseBuf; const fl = C.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = 1800 + Math.random() * 1500; fl.Q.value = 8; const g = C.createGain(); g.gain.setValueAtTime(0.06 * v, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.03); s.connect(fl); fl.connect(g); g.connect(out); s.start(t0); s.stop(t0 + 0.04); } }
      if (kind === 'burst') { const s = C.createBufferSource(); s.buffer = AU.noiseBuf; const fl = C.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 900; const g = C.createGain(); g.gain.setValueAtTime(0.3 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45); s.connect(fl); fl.connect(g); g.connect(out); s.start(t); s.stop(t + 0.5); }
    } catch (e) { /* only a sound */ } }
  RW.v4eerie = eerie;
  RW.v4mood = { ambush: (c) => ambush(c || P.center()) };

  // ---------------- creatures: 25% faster ----------------
  const isBoss = (sp, e) => !!(sp && (sp.boss || sp.role === 'boss' || sp.role === 'npc')) || (E.boss && E.boss === e);
  const bSpawn = E.spawnEnemy;
  E.spawnEnemy = function () {
    const e = bSpawn.apply(this, arguments);
    try { if (e && WD.def && WD.def.id === 'rock') { const sp = RW.SPECIES[e.sp]; if (sp && !sp.__v4fast && sp.role !== 'npc' && e.sp !== 'gemscale_leviathan' && sp.speed) { sp.__v4fast = 1; sp.speed *= 1.25; /* (Caleb) ring bosses +25% too */ } } } catch (x) { /* as it was */ }
    return e;
  };

  // ---------------- each frame: heartbeat, growls, far-off sounds, ambushes ----------------
  let farT = 20 + Math.random() * 20, ambT = 70 + Math.random() * 60;
  const bUp = E.updateShots;
  E.updateShots = function (dt) {
    const r = bUp.apply(this, arguments);
    try { tick(dt || 0.016); } catch (e) { /* next frame */ }
    return r;
  };
  function tick(dt) {
    if (!RW.game || !RW.game.playing || !WD.def || WD.def.id !== 'rock') { vig.style.opacity = 0; return; }
    const mx = P.maxHp ? P.maxHp() : 100, f = P.dead ? 0 : Math.max(0, Math.min(1, (0.5 - P.hp / mx) / 0.5));
    low += (f - low) * Math.min(1, dt * 3); vig.style.opacity = low.toFixed(3);
    if (f > 0) { beatT -= dt; if (beatT <= 0) { beatT = 1.1 - f * 0.55; thump(0.5 + f * 0.6); } } else beatT = 0;
    const c = P.center(), tx = c.x / TS, ty = c.y / TS, rg = RW.v3ringAt && RW.v3ringAt(tx, ty), deep = !!rg || ty > 120;
    const inForge = RW.v4forges && RW.v4forges.at(c.x, c.y);
    // a growl or a hiss the first time each creature comes for you
    for (const e of E.enemies) { if (!e || e.v4growled) continue; const d = Math.hypot(e.x + e.w / 2 - c.x, e.y + e.h / 2 - c.y) / TS; if (d < 11) { e.v4growled = 1; const sp = RW.SPECIES[e.sp]; if (!isBoss(sp, e)) eerie(Math.random() < 0.5 ? 'growl' : 'hiss', 0.6 + (11 - d) / 22); } }
    const towns = ((WD.meta && WD.meta.caverns) || []).filter((q) => q.kind === 'village' || q.kind === 'town'), inTown = towns.some((q) => Math.abs(tx - q.cx) < (q.rx || 60) + 10 && Math.abs(ty - q.cy) < (q.ry || 40) + 10);
    if (!deep || inForge || inTown) return;
    // far-off moans and clicks in the deep
    farT -= dt; if (farT <= 0) { farT = 18 + Math.random() * 30; eerie(Math.random() < 0.55 ? 'moan' : 'clicks', 0.5 + Math.random() * 0.4); }
    // a creature bursts out of the wall beside you, with no warning
    ambT -= dt; if (ambT <= 0) { ambT = 60 + Math.random() * 90; ambush(c); }
  }
  function ambush(c) {
    if (P.dead || (U && U.open)) return;
    const near = E.enemies.filter((e) => e && !isBoss(RW.SPECIES[e.sp], e) && Math.hypot(e.x - c.x, e.y - c.y) < 90 * TS), sp = near.length ? near[Math.floor(Math.random() * near.length)].sp : null; if (!sp || !RW.SPECIES[sp]) return;
    const S = RW.SPECIES[sp], cx = Math.floor(c.x / TS), cy = Math.floor(c.y / TS);
    for (let k = 0; k < 40; k++) { const side = Math.random() < 0.5 ? -1 : 1, y = cy - 2 + Math.floor(Math.random() * 4); let x = cx + side; while (Math.abs(x - cx) < 16 && !(RW.TILES[WD.get(x, y)] || {}).solid) x += side; if (Math.abs(x - cx) < 2) continue; const t = RW.TILES[WD.get(x, y)];
      if (!t || !t.solid || (t.hard || 0) >= 50 || t.decor || !RW.TILES[WD.get(x - side, y)] || RW.TILES[WD.get(x - side, y)].solid) continue;
      const w = Math.ceil((S.w || 16) / TS), h = Math.ceil((S.h || 16) / TS); for (let yy = y - h + 1; yy <= y; yy++) for (let xx = x; xx !== x + side * w; xx += side) { const tt = RW.TILES[WD.get(xx, yy)]; if (tt && tt.solid && (tt.hard || 0) < 50 && !tt.decor) WD.setTile(xx, yy, T.air); }
      const e = E.spawnEnemy(sp, x * TS + (side < 0 ? TS - (S.w || 16) : 0), (y + 1) * TS - (S.h || 16)); if (e) { e.vx = -side * (S.speed || 80) * 2.2; e.vy = -120; e.v4growled = 1; e.aggro = true; }
      RW.fx.burst && RW.fx.burst(x * TS + 8, y * TS + 8, ['#4a4440', '#2a2622', '#8a8070'], 28, 200, { life: 0.6, grav: 500 }); RW.fx.shake && RW.fx.shake(4, 0.3); eerie('burst', 1); eerie('growl', 1.2); return; }
  }
  // (Caleb 2026-12-19: lamps flicker a little) every light-giving block on screen gets a soft glow of its own colour that
  // breathes and flickers gently, each at its own pace (drawn after the light, so it shows in the dark)
  if (RW.fx && RW.fx.drawOver) { const bF = RW.fx.drawOver; RW.fx.drawOver = function (g, cam) {
    const r = bF.apply(this, arguments);
    try { const WD = RW.world, TS = RW.TILE || 16, v = RW.view; if (!WD || !WD.fg || !cam || !v || (RW.v3zoom && RW.v3zoom.far()) || (RW.v4altar && RW.v4altar.inside()) || (RW.v4sealed && RW.v4sealed())) return r;
      const x0 = Math.floor(cam.x / TS) - 1, y0 = Math.floor(cam.y / TS) - 1, x1 = Math.ceil((cam.x + v.w) / TS) + 1, y1 = Math.ceil((cam.y + v.h) / TS) + 1, t = performance.now() / 1000, TL = RW.TILES;
      g.save(); g.globalCompositeOperation = 'lighter'; let n = 0;
      for (let y = y0; y <= y1 && n < 60; y++) for (let x = x0; x <= x1 && n < 60; x++) { const tl = TL[WD.get(x, y)]; if (!tl || !Array.isArray(tl.light)) continue; const L = tl.light; if (L[0] + L[1] + L[2] < 0.25) continue; n++;
        const h = (x * 73856093 ^ y * 19349663) & 1023, f = Math.max(0.15, 0.55 + 0.25 * Math.sin(t * (2.1 + (h % 7) * 0.3) + h) + 0.15 * Math.sin(t * (9.3 + (h % 5)) + h * 0.7) + 0.12 * Math.sin(t * 23 + h * 1.3)), R = 20 + 12 * f;   // (Caleb: clear, like a candle)
        const cx = x * TS + 8 - cam.x, cy = y * TS + 8 - cam.y, gr = g.createRadialGradient(cx, cy, 0, cx, cy, R), c = 'rgba(' + Math.round(L[0] * 255) + ',' + Math.round(L[1] * 255) + ',' + Math.round(L[2] * 255) + ',';
        gr.addColorStop(0, c + (0.34 * f).toFixed(3) + ')'); gr.addColorStop(0.4, c + (0.12 * f).toFixed(3) + ')'); gr.addColorStop(1, c + '0)'); g.fillStyle = gr; g.fillRect(cx - R, cy - R, R * 2, R * 2); }
      g.restore(); } catch (e) { /* only a look */ }
    return r; }; }
})(window.RW);

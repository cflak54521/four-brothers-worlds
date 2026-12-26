// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere (this site, Caleb 2026-12-18): the gem guardians, redone as small gem serpents (previews/guardians.html).
//  * Four at once, one per gem: ruby, sapphire, emerald, amethyst. About a tenth of the Leviathan's length, ghostly
//    see-through gem bodies (rims and gems solid), long dragon heads with more horns, crystal fangs and glowing gem eyes.
//  * They still come with its shield, guarding it as before (the shield holds until all four are broken).
//  * Each has a twentieth of the Leviathan's health and is gone for the fight once killed; while alive it heals the
//    Leviathan slowly through a thin beam of its gem's colour. When one dies, the Leviathan roars.
//  * They dart quickly, shoot a fan of 5 jagged crystal shards, and coil up (about 1 s, shaking, glowing brighter) then
//    shoot straight at you.
//  * Drops: its gem and gem scales (for gem armour: helmet, chest, legs; set bonus by gem, still to be made).
(function (RW) {
  'use strict';
  const E = RW.ent, P = RW.player, WD = RW.world;
  if (!E || !P || !WD || !E.behaviors) return;
  const GEMS = {
    v3g_ruby: { key: 'ruby', name: 'Ruby', c: ['#ff6a84', '#8a1030', '#3a0614', '#120208'] },
    v3g_sapphire: { key: 'sapphire', name: 'Sapphire', c: ['#7ab0ff', '#183a8a', '#0a1840', '#03081a'] },
    v3g_emerald: { key: 'emerald', name: 'Emerald', c: ['#6affa8', '#0c6a3a', '#04301a', '#010f08'] },
    v3g_amethyst: { key: 'amethyst', name: 'Amethyst', c: ['#d090ff', '#4e1a8a', '#22083e', '#0a0216'] } };
  const LEV = 'gemscale_leviathan', NS = 22, GAP = 30, K = 3;
  const inRock = () => WD.def && WD.def.id === 'rock';
  const pc = () => ({ x: P.x + P.w / 2, y: P.y + P.h / 2 });
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const segR = (i) => (8 - 5.2 * Math.pow(i / NS, 1.2)) * K;   // world px
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };

  // ---------------- the pictures: drawn small, shown 3x (pixel art like the Leviathan) ----------------
  function seg(C, r, withGem) { const s = Math.ceil(r) * 2 + 7, [c, g] = mk(s, s), m = s / 2, px = (x, y, col, a) => { g.globalAlpha = a; g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), 1, 1); };
    for (let dy = -Math.ceil(r); dy <= r; dy++) for (let dx = -Math.ceil(r); dx <= r; dx++) { const d2 = dx * dx + dy * dy; if (d2 > r * r) continue; const edge = d2 > (r - 1.2) * (r - 1.2);
      // ghostly: rims solid, the inside faint; facet lines across
      const col = edge ? C[1] : dy < -r * 0.45 ? C[0] : dy < 0 ? C[1] : dy < r * 0.5 ? C[2] : C[3], facet = Math.abs(dx - dy * 0.6) < 0.5;
      px(m + dx, m + dy, facet && !edge ? C[0] : col, edge ? 0.8 : facet ? 0.35 : Math.abs(dy) < r * 0.35 ? 0.1 : 0.22); }
    if (withGem) { const gs = r > 5.5 ? 3 : 2, gx = m, gy = m - r * 0.55; for (let dy = -gs; dy <= gs; dy++) for (let dx = -gs; dx <= gs; dx++) { if (Math.abs(dx) + Math.abs(dy) > gs) continue; px(gx + dx, gy + dy, Math.abs(dx) + Math.abs(dy) === gs ? C[3] : dx + dy < 0 ? C[0] : C[1], 1); } px(gx - 1, gy - 1, '#ffffff', 1); }
    for (let k = 0; k < 3; k++) px(m + k * 0.3, m - r - 1 - k, k < 2 ? C[1] : C[0], 0.9);   // a little crystal spine
    return c; }
  function headPic(C, open) { const [c, g] = mk(34, 24), px = (x, y, col, a) => { g.globalAlpha = a == null ? 1 : a; g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), 1, 1); }, hx = 9, hy = 12;
    for (let f = -8; f <= 19; f++) for (let s = -8; s <= 8; s++) { const w = f < -2 ? 8 : f < 4 ? 7.5 : Math.max(2.5, 7.5 - (f - 4) * 0.4), top = -w, bot = open && f > 3 ? w + 2 : w; if (s < top || s > bot) continue; if (open && f > 3 && s > 0.5 && s < 2.5) continue;
      const edge = s <= top + 1 || s >= bot - 1; px(hx + f, hy + s, edge ? C[1] : s < -w * 0.4 ? C[0] : s < 0 ? C[1] : C[2], edge ? 0.85 : 0.3); }
    for (let f = 4; f <= 18; f += 2) { px(hx + f, hy + (open ? 1 : 0.5), '#f4f0ff'); px(hx + f, hy + (open ? 2 : 1), C[0]); }   // crystal fangs
    [[-6, -7, 1.5, -1.2, 6], [-6, 7, 1.5, 1.2, 6], [2, -8, 0.8, -1.6, 3], [-1, -8, 1.2, -1.4, 4]].forEach(([f0, s0, df, ds, n]) => { for (let k = 0; k < n; k++) px(hx + f0 - k * df, hy + s0 + k * ds, k < n / 2 ? C[1] : C[0]); });   // horns
    px(hx + 5, hy - 4, '#ffffff'); px(hx + 4, hy - 4, C[0]); px(hx + 6, hy - 4, C[0]);   // the gem eye
    return c; }
  const PICS = {}; function pics(id) { if (PICS[id]) return PICS[id]; const C = GEMS[id].c; return (PICS[id] = { segs: Array.from({ length: NS }, (_, i) => seg(C, segR(i) / K, i % 2 === 0 && segR(i) / K > 2.5)), head: headPic(C, false), headOpen: headPic(C, true), C }); }

  // ---------------- spawning: the old crystal guardians become serpents ----------------
  const baseSpawn = E.spawnEnemy;
  E.spawnEnemy = function (id) {
    const e = baseSpawn.apply(this, arguments);
    if (e && GEMS[id] && inRock()) {
      const b = E.boss, hp = Math.round(((b && b.sp === LEV && b.maxhp) || 400000) / 20);
      const cx = e.x + e.w / 2, cy = e.y + e.h / 2; e.w = 44; e.h = 44; e.x = cx - 22; e.y = cy - 22;
      e.hp = e.maxhp = hp; e.customDraw = true; e.provoked = true;
      e.v4s = { segs: Array.from({ length: NS }, (_, i) => ({ x: cx - (i + 1) * GAP, y: cy })), ang: 0, mode: 'swim', t: 0, tgt: null, cdF: 1.5 + Math.random() * 2, cdC: 5 + Math.random() * 3, healT: 0 };
      setTimeout(() => { if (!e.dead) e.hp = e.maxhp = hp; }, 0);   // after v3s4 sets its own health
    }
    return e;
  };
  // ---------------- how they move and fight ----------------
  const SH = [];   // their shards
  const head = (e) => ({ x: e.x + e.w / 2, y: e.y + e.h / 2 });
  function follow(e) { let x0 = head(e).x, y0 = head(e).y; for (const s of e.v4s.segs) { const dx = s.x - x0, dy = s.y - y0, d = Math.hypot(dx, dy) || 1; s.x = x0 + dx / d * GAP; s.y = y0 + dy / d * GAP; x0 = s.x; y0 = s.y; } }
  function moveTo(e, nx, ny) { e.x = nx - e.w / 2; e.y = ny - e.h / 2; follow(e); }
  function steer(e, dt, tx, ty, spd, turn) { const S = e.v4s, h = head(e); let da = Math.atan2(ty - h.y, tx - h.x) - S.ang; if (!(Math.abs(da) < 99)) da = da % 6.2832 || 0; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283; S.ang += clamp(da, -turn * dt, turn * dt); moveTo(e, h.x + Math.cos(S.ang) * spd * dt, h.y + Math.sin(S.ang) * spd * dt); }
  const hurtP = (frac, from) => { if (P.dead || P.invulnT > 0) return; P.hurt(Math.round((P.maxHp ? P.maxHp() : 100) * frac), Math.sign(pc().x - from) || 1, 'v4gem'); };
  const baseBeh = E.behaviors.v3guardian;
  E.behaviors.v3guardian = function (e, dt) {
    if (!e.v4s) return baseBeh && baseBeh.apply(this, arguments);
    const S = e.v4s, p = pc(), h = head(e); S.t += dt; S.cdF -= dt; S.cdC -= dt; e.vx = e.vy = 0;
    if (S.mode === 'swim') {   // quick darting: a new spot near you every so often
      if (!S.tgt || S.t > S.next || Math.hypot(S.tgt.x - h.x, S.tgt.y - h.y) < 40) { const a = Math.random() * 6.283, r = 220 + Math.random() * 180; S.tgt = { x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r * 0.7 }; S.next = S.t + 0.7 + Math.random() * 0.6; }
      steer(e, dt, S.tgt.x, S.tgt.y, 560, 7);
      if (S.cdC <= 0) { S.mode = 'coil'; S.mt = 0; S.cx = h.x; S.cy = h.y; }
      else if (S.cdF <= 0) { S.mode = 'fan'; S.mt = 0; }
    } else if (S.mode === 'fan') { S.mt += dt; steer(e, dt, p.x, p.y, 60, 8); S.open = true;
      if (S.mt > 0.3 && !S.fired) { S.fired = 1; const a = Math.atan2(p.y - h.y, p.x - h.x); for (let k = -2; k <= 2; k++) { const aa = a + k * 0.22; SH.push({ x: h.x + Math.cos(a) * 20, y: h.y + Math.sin(a) * 20, vx: Math.cos(aa) * 430, vy: Math.sin(aa) * 430, a: aa, t: 0, C: pics(e.sp).C }); } RW.audio && RW.audio.sfx('crystal'); }
      if (S.mt > 0.55) { S.mode = 'swim'; S.fired = 0; S.open = false; S.cdF = 2.5 + Math.random() * 1.5; }
    } else if (S.mode === 'coil') { S.mt += dt; S.coilA = (S.coilA || 0) + dt * 11;   // about 1 s, shaking, glowing brighter
      moveTo(e, S.cx + Math.cos(S.coilA) * 34 + (Math.random() - 0.5) * 4, S.cy + Math.sin(S.coilA) * 24 + (Math.random() - 0.5) * 4); S.ang = S.coilA + Math.PI / 2;
      if (S.mt > 1) { S.mode = 'strike'; S.mt = 0; S.sa = Math.atan2(p.y - h.y, p.x - h.x); S.ang = S.sa; S.hit = false; RW.audio && RW.audio.sfx('swing'); }
    } else if (S.mode === 'strike') { S.mt += dt; S.open = true; moveTo(e, h.x + Math.cos(S.sa) * 1300 * dt, h.y + Math.sin(S.sa) * 1300 * dt); S.ang = S.sa;
      if (!S.hit && Math.hypot(p.x - h.x, p.y - h.y) < 40) { S.hit = true; hurtP(0.25, h.x); RW.fx.shake && RW.fx.shake(5, 0.2); }
      if (S.mt > 0.55) { S.mode = 'swim'; S.open = false; S.cdC = 6 + Math.random() * 3; } }
    // keep inside the Heart Chamber
    const c = WD.meta && WD.meta.arena; if (c) { const T = RW.TILE, ax = c.cx * T + 8, ay = c.cy * T + 8, rx = c.rx * T - 60, ry = c.ry * T - 60, hh = head(e), u = (hh.x - ax) / rx, v = (hh.y - ay) / ry, d = Math.hypot(u, v); if (d > 1) moveTo(e, ax + u / d * rx, ay + v / d * ry); }
    // its body hurts to touch too (a little)
    S.touchT = (S.touchT || 0) - dt; if (S.touchT <= 0) for (let i = 2; i < NS; i += 3) { const s = S.segs[i]; if (Math.hypot(p.x - s.x, p.y - s.y) < segR(i) + 8) { S.touchT = 1; hurtP(0.08, s.x); break; } }
    // it heals the Leviathan slowly while alive
    const b = E.boss; if (b && b.sp === LEV && !b.dead && b.hp < b.maxhp) { S.healT -= dt; if (S.healT <= 0) { S.healT = 1; b.hp = Math.min(b.maxhp, b.hp + Math.round(b.maxhp * 0.0005)); } }
  };
  // shards fly, hit you, break on rock; when a guardian dies the Leviathan roars
  const seen = new WeakSet();
  const baseShots = E.updateShots;
  E.updateShots = function (dt) {
    const r = baseShots.apply(this, arguments);
    for (let i = SH.length - 1; i >= 0; i--) { const s = SH[i]; s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; const p = pc();
      if (Math.abs(p.x - s.x) < P.w / 2 + 6 && Math.abs(p.y - s.y) < P.h / 2 + 6) { hurtP(0.12, s.x); SH.splice(i, 1); continue; }
      if (s.t > 2.5 || (WD.solid && WD.solid(Math.floor(s.x / RW.TILE), Math.floor(s.y / RW.TILE)))) SH.splice(i, 1); }
    E.enemies.forEach((e) => { if (e.v4s && e.dead && !seen.has(e)) { seen.add(e); const b = E.boss; if (b && b.sp === LEV && !b.dead) { RW.audio && RW.audio.sfx('roar'); RW.fx.shake && RW.fx.shake(10, 0.8); } const C = pics(e.sp).C, h = head(e); RW.fx.burst && RW.fx.burst(h.x, h.y, [C[0], C[1], '#ffffff'], 40, 260, { add: true, kind: 'spark', life: 0.7 }); } });
    return r;
  };
  // ---------------- drawing: over the light (they glow softly), ghostly ----------------
  const baseOver = RW.fx && RW.fx.drawOver;
  if (baseOver) RW.fx.drawOver = function (g, cam) {
    const r = baseOver.apply(this, arguments), ox = -Math.round(cam.x), oy = -Math.round(cam.y), b = E.boss;
    try {
      g.save(); g.imageSmoothingEnabled = false;
      E.enemies.forEach((e) => { if (!e.v4s || e.dead) return; const S = e.v4s, PC = pics(e.sp), h = head(e), glowK = S.mode === 'coil' ? 0.5 + 0.3 * Math.sin(S.mt * 30) : 0.18;
        // soft glow around it
        const gr = g.createRadialGradient(h.x + ox, h.y + oy, 4, h.x + ox, h.y + oy, 90); gr.addColorStop(0, hexA(PC.C[1], glowK)); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(h.x + ox - 90, h.y + oy - 90, 180, 180);
        // the heal beam to the Leviathan
        if (b && b.sp === LEV && !b.dead && b.segs) { let best = b.segs[0], bd = 1e9; for (let i = 0; i < b.segs.length; i += 5) { const s = b.segs[i], d = Math.hypot(s.x - h.x, s.y - h.y); if (d < bd) { bd = d; best = s; } } g.globalCompositeOperation = 'lighter'; g.strokeStyle = hexA(PC.C[0], 0.35 + 0.15 * Math.sin(S.t * 6)); g.lineWidth = 1.5; g.beginPath(); g.moveTo(h.x + ox, h.y + oy); g.lineTo(best.x + ox, best.y + oy); g.stroke(); g.globalCompositeOperation = 'source-over'; }
        for (let i = NS - 1; i >= 0; i--) { const s = S.segs[i], prev = i ? S.segs[i - 1] : h, a = Math.atan2(prev.y - s.y, prev.x - s.x), im = PC.segs[i]; g.save(); g.translate(Math.round(s.x + ox), Math.round(s.y + oy)); g.rotate(a); g.drawImage(im, -im.width * K / 2, -im.height * K / 2, im.width * K, im.height * K); g.restore(); }
        const hi = S.open ? PC.headOpen : PC.head; g.save(); g.translate(Math.round(h.x + ox), Math.round(h.y + oy)); g.rotate(S.ang); if (Math.cos(S.ang) < 0) g.scale(1, -1); g.globalAlpha = e.hitT > 0 ? 0.7 : 1; g.drawImage(hi, -9 * K, -12 * K, hi.width * K, hi.height * K); g.restore();
        if (e.showBar > 0 && e.hp < e.maxhp) { g.fillStyle = '#0c0a10'; g.fillRect(h.x + ox - 30, h.y + oy - 46, 60, 4); g.fillStyle = PC.C[0]; g.fillRect(h.x + ox - 30, h.y + oy - 46, 60 * Math.max(0, e.hp / e.maxhp), 4); } });
      // the jagged shards
      SH.forEach((s) => { g.save(); g.translate(s.x + ox, s.y + oy); g.rotate(s.a); g.fillStyle = s.C[1]; g.beginPath(); [[14, 0], [6, -3], [4, -6], [0, -3], [-4, -6], [-6, -2], [-10, -3], [-7, 1], [-10, 4], [-3, 3], [0, 6], [4, 3], [8, 3]].forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
        g.fillStyle = s.C[0]; g.fillRect(-6, -2, 16, 2); g.fillStyle = '#ffffff'; g.fillRect(12, -1, 2, 2); g.globalCompositeOperation = 'lighter'; g.fillStyle = hexA(s.C[1], 0.35); g.fillRect(-26, -1, 18, 2); g.restore(); });
      g.restore();
    } catch (err) { /* only a look */ }
    return r;
  };
  function hexA(h, a) { return 'rgba(' + parseInt(h.slice(1, 3), 16) + ',' + parseInt(h.slice(3, 5), 16) + ',' + parseInt(h.slice(5, 7), 16) + ',' + a + ')'; }

  // ---------------- names, drops ----------------
  const R = RW.register;
  Object.keys(GEMS).forEach((id) => { const G = GEMS[id], sp = RW.SPECIES[id]; if (!sp) return;
    sp.name = G.name + ' Guardian'; sp.blurb = 'A gem serpent of the Heart Chamber, its body ' + G.name.toLowerCase() + ' glass you can see through. It darts, throws fans of crystal shards and coils before it strikes, and while it lives it slowly heals the Abyssal Sovereign.';
    if (R && R.item) { if (!RW.ITEMS['v4gem_' + G.key]) R.item({ id: 'v4gem_' + G.key, name: G.name + ' Heartgem', kind: 'material', stack: 20, icon: { s: 'gem', a: G.c[1], b: G.c[0] }, desc: 'The gem at the heart of a ' + G.name + ' Guardian.' });
      if (!RW.ITEMS['v4gemscale_' + G.key]) R.item({ id: 'v4gemscale_' + G.key, name: G.name + ' Gem Scale', kind: 'material', stack: 40, icon: { s: 'scale', a: G.c[2], b: G.c[0] }, desc: 'A see-through scale of ' + G.name.toLowerCase() + ' glass. For gem armour.' }); }
    sp.drops = [['v4gem_' + G.key, 1, 1, 1], ['v4gemscale_' + G.key, 1, 2, 4]]; });
  RW.v4guardians = { GEMS, pics };
})(window.RW);

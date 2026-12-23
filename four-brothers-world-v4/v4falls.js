// © 2026 Isaac Flake. All Rights Reserved.
// v4falls (Caleb 2026-12-04): a few huge waterfalls in the Hollow (the top rock layer, where the town of Stalagmere is).
// New worlds only, placed from the world's own seed (random per world, the same every time you load it).
// Each pours from a glowing Crystal Spring in a cave roof that never runs dry, down a tall open drop into a pool with a
// Sinkhole at the bottom that drains it, so the fall keeps going without flooding the caves. The spring pauses if its
// pool ever gets too full. Looks: v4water.js (crystal waterfalls).
(function (RW) {
  'use strict';
  const F = RW.v3fine, A = RW.art, WD = RW.world; if (!F || !RW.TILES || !WD) return;
  const T = RW.T, TS = RW.TILE || 16;
  const addTile = (d) => { if (T[d.key] != null) return T[d.key]; const id = RW.TILES.length; RW.TILES.push(Object.assign({}, d, { id })); T[d.key] = id; return id; };
  const SPRING = addTile({ key: 'v4spring', name: 'Crystal Spring', solid: true, hard: 99, time: 9, colors: ['#9fe0ff', '#e8fbff', '#4a8ab0'], tex: 'nodule', light: [0.22, 0.38, 0.5] });
  const SINK = addTile({ key: 'v4sink', name: 'Sinkhole', solid: true, hard: 99, time: 9, colors: ['#1a1e26', '#2e3440', '#08090c'], tex: 'rough' });
  if (A && A.buildTiles) { try { A.buildTiles(); } catch (e) { /* plain */ } }

  // ---------------- at world creation: find tall drops in the Hollow ----------------
  const bPre = F.preRoughen;
  F.preRoughen = function (out) {
    if (bPre) bPre.apply(this, arguments);
    try {
      const W = out.W, H = out.H, fg = out.fg, m = out.meta || (out.meta = {}), TL = RW.TILES, AIR = T.air, WATER = T.water;
      const seed = (m.seed | 0) || 1; let st = (seed ^ 0x2545f491) >>> 0; const rnd = () => { st = (Math.imul(st ^ (st >>> 15), 2246822507) + 0x9e3779b9) >>> 0; return st / 4294967296; };
      const solid = (x, y) => { if (x < 0 || y < 0 || x >= W || y >= H) return true; const t = TL[fg[y * W + x]]; return !!(t && t.solid && !t.decor); };
      const open = (x, y) => x >= 0 && y >= 0 && x < W && y < H && fg[y * W + x] === AIR;
      // the Hollow: from under the sea floor down to the first deep layer
      const TOP = (RW.v3ringsLib && RW.v3ringsLib.TOP) || [452]; let seaFloor = 0, n = 0;
      for (let x = 20; x < W - 20; x += 41) { let s = -1; for (let y = 0; y < Math.min(H, 400); y++) { if (s < 0 && fg[y * W + x] === WATER) s = y; if (s >= 0 && solid(x, y)) { seaFloor += y; n++; break; } } }
      seaFloor = n ? Math.round(seaFloor / n) : 130; const y0 = seaFloor + 14, y1 = TOP[0] - 20;
      const avoid = []; (m.caverns || []).forEach((c) => avoid.push([c.x, c.y, (c.w || 60) / 2 + 40])); (m.towns || []).forEach((c) => avoid.push([c.x, c.y, 80])); (m.v3structs || []).forEach((c) => avoid.push([c.x, c.y, 30]));
      const near = (x, y) => avoid.some(([ax, ay, r]) => ax != null && Math.hypot(x - ax, y - ay) < r);
      const cands = [];
      for (let x = 30; x < W - 30; x += 3) for (let y = y0; y < y1; y++) {
        if (!(solid(x, y) && open(x, y + 1) && open(x - 2, y + 2) && open(x + 2, y + 2))) continue;
        let L = 0; while (y + 1 + L < H && open(x, y + 1 + L)) L++;
        if (L < 26 || near(x, y) || near(x, y + L)) continue;
        let wide = 0; for (let k = 4; k < L - 2; k += 4) if (open(x - 3, y + k) && open(x + 3, y + k)) wide++;
        if (wide < (L - 6) / 4 * 0.7) continue;   // a real open drop, not a crack
        cands.push({ x, y, L, s: L + rnd() * 12 }); y += L;
      }
      cands.sort((a, b) => b.s - a.s);
      // (Caleb 2026-12-12) big worlds: about 20 falls, a little closer together
      const big = W > 1280, want = big ? 18 + Math.floor(rnd() * 5) : 3 + Math.floor(rnd() * 2), gap = big ? 70 : 110, picked = [];
      for (const c of cands) { if (picked.length >= want) break; if (picked.some((p) => Math.abs(p.x - c.x) < gap)) continue; picked.push(c); }
      picked.forEach((c) => {
        const fy = c.y + 1 + c.L;   // the floor it lands on
        fg[c.y * W + c.x] = SPRING;
        for (let dx = -6; dx <= 6; dx++) for (let dy = 0; dy <= 2; dy++) { const x = c.x + dx, y = fy + dy; if (Math.abs(dx) === 6 || dy === 2 && Math.abs(dx) > 4) continue; if (x > 0 && x < W && y < H) fg[y * W + x] = WATER; }   // a pool
        if (fy + 3 < H) fg[(fy + 3) * W + c.x] = SINK;
        for (let dx = -7; dx <= 7; dx++) { const y = fy + 3; if (y < H && !solid(c.x + dx, y) && fg[y * W + c.x + dx] !== SINK) fg[y * W + c.x + dx] = T.stone; }   // a floor under the pool
      });
      m.v4falls = picked.map((c) => ({ x: c.x, y: c.y, fy: c.y + 1 + c.L }));
    } catch (e) { console.warn('v4falls', e); }
  };

  // ---------------- while playing: springs pour, sinkholes drain ----------------
  let acc = 0, last = performance.now();
  const tick = (now) => {
    const dt = Math.min(0.2, (now - last) / 1000); last = now; acc += dt;
    try {
      const m = WD.meta, P = RW.player; if (acc >= 0.25 && m && m.v4falls && RW.game && RW.game.playing && WD.fg && WD.def && WD.def.id === 'rock') { acc = 0;
        const px = (P.x + P.w / 2) / TS, py = (P.y + P.h / 2) / TS;
        m.v4falls.forEach((f) => {
          if (Math.abs(f.x - px) > 140 || Math.abs((f.y + f.fy) / 2 - py) > 120) return;
          if (WD.get(f.x, f.y) !== SPRING) return;   // someone broke it
          if (f.still) { f.pour = performance.now(); return; }   // (this site) over the lakes of the grand biomes it only looks like it pours: the lake keeps its level by itself
          // how full is the pool?
          let full = 0; for (let dx = -6; dx <= 6; dx++) for (let dy = -6; dy <= 2; dy++) { const x = f.x + dx, y = f.fy + dy; if (WD.get(x, y) === T.water) full++; else if (F.waterAt) { let s = 0; for (let k = 0; k < 9; k++) { const v = F.waterAt(x * 3 + (k % 3), y * 3 + ((k / 3) | 0)); if (v > 0) s += v === 9 ? 8 : v; } full += s / 72; } }
          if (full < 40) { f.pour = performance.now(); if (WD.get(f.x, f.y + 1) === T.air) WD.setTile(f.x, f.y + 1, T.water); }   // pour (v4water draws the column while it does)
          // the sinkhole drinks from just above it
          const sy = f.fy + 2; if (WD.get(f.x, sy) === T.water) WD.setTile(f.x, sy, T.air);
          else if (F.water && F.water.lv) { const lv = F.water.lv, CW = WD.W * 3; for (let k = 0; k < 9; k++) { const cx = f.x * 3 + (k % 3), cy = sy * 3 + ((k / 3) | 0), i = cy * CW + cx; if (lv[i] > 0 && lv[i] < 9) { lv[i] = 0; F.water.act && F.water.act.add(i); } } }
        });
      }
    } catch (e) { /* keep going */ }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})(window.RW);

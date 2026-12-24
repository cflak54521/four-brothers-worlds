// © 2026 Isaac Flake. All Rights Reserved.
// v3s58 (3.44 test branch): water for small blocks (McKay 2026-12-02: "too slow to flow, moves in big blocky steps, water should
// have levels, pools don't level out, doesn't go on slopes"). Only in small-block worlds (v3s57).
//  * Every small block can hold 0-8 levels of water. Still lakes and seas stay whole water blocks (fast to draw) until
//    something opens beside them; then the water next to the gap breaks into small-block water and pours.
//  * Fast, like Terraria: 20 steps a second. Water falls first, then spreads sideways, sharing evenly with its neighbours,
//    so pools level out. A thin film that can't go anywhere dries up.
//  * When the 9 small blocks of an empty block are all full, it turns back into a whole water block.
//  * Drawn as water at its own height in each small block, with a light line on top; it also fills the cut part of a
//    small slope when the water beside it is high enough.
//  * You swim when the small block you are in is at least half full. Saved (`w<i>` beside `t<i>`) and sent to guests.
(function (RW) {
  'use strict';
  const WD = RW.world, F = RW.v3fine, TS = RW.TILE, C = TS / 3, N = RW.net;
  if (!WD || !F) return;
  const PF = 1 << 20, WET = 1 << 18, ALL = 0x1FF;
  let lv = null, CW = 0, CH = 0;
  const act = new Set(), held = new Set();   // active small blocks; blocks that hold some small-block water
  const T = () => RW.T;
  function ensure() {
    if (!F.on) { lv = null; return false; }
    if (!lv || CW !== WD.W * 3 || CH !== WD.H * 3) { CW = WD.W * 3; CH = WD.H * 3; lv = new Uint8Array(CW * CH); act.clear(); held.clear(); }
    return true;
  }
  // what a small block is: -1 rock, 9 a whole water block / the still water in a wet block's open part, else its level 0-8
  function at(cx, cy) {
    if (cx < 0 || cy < 0 || cx >= CW || cy >= CH) return -1;
    const tx = (cx / 3) | 0, ty = (cy / 3) | 0, i = ty * WD.W + tx, id = WD.fg[i];
    if (id === T().water || (RW.TILES[id] && RW.TILES[id].soak)) return 9;   /* (this site) plants standing in water */
    if (F.cellAt(cx, cy) !== -1) return -1;
    const s = WD.sub[i]; if ((s & PF) && (s & WET) && RW.TILES[id].solid) return 9;
    return lv[cy * CW + cx];
  }
  F.keepWater = { get: () => ({ lv, CW, CH, act: Array.from(act), held: Array.from(held) }), put(s) { lv = s.lv; CW = s.CW; CH = s.CH; act.clear(); s.act.forEach((k) => act.add(k)); held.clear(); s.held.forEach((k) => held.add(k)); } };   // (this site) v4trial.js puts the world outside back as it was
  F.waterAt = (cx, cy) => (lv ? at(cx, cy) : -1);
  // a still whole water block (or a wet block's still part) next to a gap breaks into small-block water
  let melts = 0;
  function melt(tx, ty) {
    if (!WD.inb(tx, ty) || melts > (Math.abs(tx * TS - RW.player.x) < 900 && Math.abs(ty * TS - RW.player.y) < 600 ? 160 : 40)) return;   /* (this site) water near you goes first */ const i = ty * WD.W + tx, id = WD.fg[i];
    if (id === T().water) {
      melts++; F.internal++; try { WD.setTile(tx, ty, T().air); } finally { F.internal--; }
      for (let b = 0; b < 9; b++) { const k = (ty * 3 + ((b / 3) | 0)) * CW + tx * 3 + b % 3; lv[k] = 8; act.add(k); }
      held.add(i); dirtyW(i);
    } else if ((WD.sub[i] & PF) && (WD.sub[i] & WET)) {
      melts++; for (let b = 0; b < 9; b++) { const cx = tx * 3 + b % 3, cy = ty * 3 + ((b / 3) | 0); if (F.cellAt(cx, cy) === -1) { lv[cy * CW + cx] = 8; act.add(cy * CW + cx); } }
      F.setSub(i, WD.sub[i] & ~WET, WD.sub2[i]); held.add(i); dirtyW(i);
    }
  }
  // wake the small blocks in and around a block that changed (mined, placed, water moved)
  F.onChange = function (tx, ty) {
    if (!ensure()) return;
    for (let y = (ty - 1) * 3; y < (ty + 2) * 3; y++) for (let x = (tx - 1) * 3; x < (tx + 2) * 3; x++) { if (x < 0 || y < 0 || x >= CW || y >= CH) continue; const v = at(x, y); if (v >= 0 && v < 9) act.add(y * CW + x); }
  };
  const roomAt = (cx, cy) => { const v = at(cx, cy); return v < 0 || v === 9 ? 0 : 8 - v; };
  // ---------------- the flow ----------------
  let tickT = 0;
  function step() {
    melts = 0;
    // (this site, Caleb 2026-12-22 22:38) water near you moves every step; water far away only every 8th, so it can't use up the work the water you see needs
    let list = Array.from(act); act.clear(); if (list.length > 300 && tickN % 8) { const px = RW.player.x / C, py = RW.player.y / C, near = []; for (const k of list) { if (Math.abs(k % CW - px) < 240 && Math.abs(((k / CW) | 0) - py) < 160) near.push(k); else act.add(k); } list = near; } list.sort((a, b) => b - a);   // bottom rows first
    const touched = new Set(); let moves = 0;
    const put = (k, v) => { if (v < lv[k] && lv[k - CW]) act.add(k - CW); /* (this site) what stood on it falls after it */ lv[k] = v; act.add(k); const cx = k % CW, cy = (k / CW) | 0; touched.add(((cy / 3) | 0) * WD.W + ((cx / 3) | 0)); };
    for (const k of list) {
      if (moves > 6000) { act.add(k); continue; }
      const cx = k % CW, cy = (k / CW) | 0;
      // a whole water block beside open space: break it up
      if (lv[k] === 0) { [[0, -1], [-1, 0], [1, 0]].forEach(([dx, dy]) => { if (at(cx + dx, cy + dy) === 9 && roomAt(cx, cy) > 0) melt(((cx + dx) / 3) | 0, ((cy + dy) / 3) | 0); }); if (!lv[k]) continue; }
      if (F.cellAt(cx, cy) !== -1) { lv[k] = 0; continue; }   // a block was put here
      let L = lv[k];
      // feed from a whole water block above or beside
      for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0]]) if (L < 8 && at(cx + dx, cy + dy) === 9) melt(((cx + dx) / 3) | 0, ((cy + dy) / 3) | 0);
      // fall
      const rb = roomAt(cx, cy + 1);
      if (rb > 0) { const m = Math.min(L, rb), kb = k + CW; put(kb, lv[kb] + m); L -= m; put(k, L); moves++; if (!L) continue; }
      if (at(cx, cy + 1) === 9) melt((cx / 3) | 0, ((cy + 1) / 3) | 0);
      // spread sideways: share evenly with the open neighbours lower than this one (pools level out)
      const sides = []; let sum = L;
      for (const dx of [-1, 1]) { const v = at(cx + dx, cy); if (v >= 0 && v < 9 && v < L) { sides.push(k + dx); sum += v; } else if (v === 9) melt(((cx + dx) / 3) | 0, (cy / 3) | 0); }
      if (sides.length) {
        const n = sides.length + 1, avg = Math.floor(sum / n); let rem = sum - avg * n;
        if (avg === L && rem === 0) continue;
        const order = (cx + cy + tickN) & 1 ? sides : sides.slice().reverse();
        put(k, avg + (rem > 0 ? (rem--, 1) : 0));
        for (const q of order) put(q, avg + (rem > 0 ? (rem--, 1) : 0));
        moves++;
        L = lv[k];
      } else if (L === 1 && roomAt(cx, cy + 1) === 0 && at(cx - 1, cy) < 1 && at(cx + 1, cy) < 1 /* (this site) only a lone drop */ && Math.random() < 0.08) { put(k, 0); continue; }   // a thin film dries up
      // levelling out: a unit goes along the surface to the lowest spot within 16 small blocks either way (pools go flat fast)
      if (L >= 2) for (const dir of ((cx + tickN) & 1 ? [1, -1] : [-1, 1])) {
        let mk = -1, mv = L - 1;
        for (let j = 1; j <= 16; j++) { const x = cx + dir * j, v = at(x, cy); if (v < 0 || v === 9) break; if (roomAt(x, cy + 1) > 0) { if (roomAt(x, cy) > 1) { mk = cy * CW + x; mv = -1; } break; }   /* (this site, Caleb 2026-12-22) only if it has room: a full spot was given 9 or 10 of 8, counted as a whole block of water, and stood in the air as a little tower for ever */ if (v < mv) { mv = v; mk = cy * CW + x; } }
        if (mk >= 0 && mv <= L - 2) { const m = mv < 0 ? Math.min(2, L) : Math.min(2, (L - mv) >> 1); put(mk, lv[mk] + m); L -= m; put(k, L); moves++; if (L < 2) break; }
      }
    }
    finish(touched);
  }
  // full blocks turn back into whole water; finished blocks are saved
  function finish(touched) {
    touched.forEach((i) => {
      const tx = i % WD.W, ty = (i / WD.W) | 0, id = WD.fg[i]; let full = true, any = false;
      for (let b = 0; b < 9; b++) { const cx = tx * 3 + b % 3, cy = ty * 3 + ((b / 3) | 0); if (F.cellAt(cx, cy) !== -1) continue; const v = lv[cy * CW + cx]; if (v) any = true; if (v < 8) full = false; }
      if (full && any && (id === T().air || (RW.TILES[id].solid && (WD.sub[i] & PF)))) {
        for (let b = 0; b < 9; b++) lv[(ty * 3 + ((b / 3) | 0)) * CW + tx * 3 + b % 3] = 0;
        if (id === T().air) { F.internal++; try { WD.setTile(tx, ty, T().water); } finally { F.internal--; } } else F.setSub(i, WD.sub[i] | WET, WD.sub2[i]);
        held.delete(i);
      } else if (any) held.add(i); else held.delete(i);
      dirtyW(i);
    });
  }
  let tickN = 0;
  // ---------------- (this site, Caleb 2026-12-22 22:38: "make waters surface even out") every body of water levels out ----------------
  // A body is all the water that hangs together (whole blocks and small blocks). Its highest surface spots give to its lowest ones, a little each time, until the whole surface is flat;
  // also from one side of a wall to the other, if they are joined below. When it is flat it stops, so still water costs nothing. A sea or a big lake is endless: its own level is the right one.
  const BIG = 2600, pend = new Set();   /* pend: pools that are not flat yet, remembered until they are */
  function level() {
    const W3 = WD.W, wt = T().water, px = RW.player.x / C, py = RW.player.y / C, seen = new Set(); let bodies = 0; const t0 = performance.now();
    const own = Array.from(pend); pend.clear(); const seeds = own.concat(Array.from(act)), s0 = seeds.length ? own.length && Math.random() < 0.7 ? Math.floor(Math.random() * own.length) : Math.floor(Math.random() * seeds.length) : 0; for (let si = 0; si < seeds.length; si++) { const seed = seeds[(si + s0) % seeds.length]; /* a new place to start each time, so every pool gets its turn */ if (seen.has(seed) || !lv[seed] || Math.abs(seed % CW - px) > 260 || Math.abs(((seed / CW) | 0) - py) > 170) continue; if (++bodies > 24 || performance.now() - t0 > 4) { let c = 0; for (let z = si; z < seeds.length && c < 600; z++) { const k = seeds[(z + s0) % seeds.length]; if (lv[k] && !seen.has(k)) { pend.add(k); c++; } } own.forEach((k) => { if (!seen.has(k) && lv[k]) pend.add(k); }); break; }   /* no time left: the others keep their place in the queue */
      // gather it: whole blocks as one piece (numbered below zero), small blocks one by one
      const q = [seed], top = [], cells = []; seen.add(seed); let moving = false, n = 0, big = false; const push = (k) => { if (!seen.has(k)) { seen.add(k); q.push(k); } };
      while (q.length) { const k = q.pop(); if (++n > BIG) { big = true; break; }
        if (k < 0) { const i = -k - 1, tx = i % W3, ty = (i / W3) | 0; [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx, dy]) => { const X = tx + dx, Y = ty + dy; if (!WD.inb(X, Y)) return; if (WD.fg[Y * W3 + X] === wt) { push(-(Y * W3 + X) - 1); return; } for (let b = 0; b < 3; b++) { const cx = dx ? X * 3 + (dx < 0 ? 2 : 0) : X * 3 + b, cy = dy ? Y * 3 + (dy < 0 ? 2 : 0) : Y * 3 + b, v = at(cx, cy); if (v > 0 && v < 9) push(cy * CW + cx); if (dy < 0 && v === 0) top.push([cx, ty * 3, ty * 24, true]); if (dy > 0 && v >= 0 && v < 8) moving = true; if (dx && v === 0) moving = true; } }); continue; }
        const cx = k % CW, cy = (k / CW) | 0, v = lv[k], up = at(cx, cy - 1), dn = roomAt(cx, cy + 1); cells.push(k); if (dn > 0) moving = true; else if (up === 0 || (up < 0 && v < 8)) top.push([cx, cy, cy * 8 + 8 - v, false]);   /* full and shut in by rock: neither gives nor takes */
        [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx, dy]) => { const w = at(cx + dx, cy + dy); if (w === 9) { const i = (((cy + dy) / 3) | 0) * W3 + (((cx + dx) / 3) | 0); if (WD.fg[i] === wt) push(-i - 1); } else if (w > 0 && (dy === 0 || v === 8 || w === 8)) push((cy + dy) * CW + cx + dx); }); }
      if (top.length < 2) continue; top.sort((a, b) => a[2] - b[2]); const touched = new Set(), mark = (cx, cy) => touched.add(((cy / 3) | 0) * W3 + ((cx / 3) | 0));
      const give = (o, m) => { if (at(o[0], o[1]) === 9) melt((o[0] / 3) | 0, (o[1] / 3) | 0); const k = o[1] * CW + o[0]; if (lv[k] < m) return false; lv[k] -= m; act.add(k); if (lv[k - CW]) act.add(k - CW); mark(o[0], o[1]); return true; }, take = (o, m) => { const v = at(o[0], o[1]); let cy = o[1]; if (v >= 8) cy--; const a = at(o[0], cy); if (a < 0 || a > 8 - m) return false; const k = cy * CW + o[0]; lv[k] += m; act.add(k); mark(o[0], cy); return true; };
      if (big) { // an endless water: the level most of its whole blocks have. Lumps above it sink in, dips fill up
        const cnt = {}; top.forEach((o) => { if (o[3]) cnt[o[2]] = (cnt[o[2]] || 0) + 1; }); const H = +Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0]; if (!(H >= 0)) continue; top.forEach((o) => { if (o[3] || o[2] === H) return; const d = o[2] - H; if (d > 0 && d < 60) take(o, Math.min(4, d, 8 - (at(o[0], o[1]) >= 8 ? 0 : lv[o[1] * CW + o[0]]))); else if (d < 0) give(o, Math.min(4, -d, lv[o[1] * CW + o[0]])); }); finish(touched); continue; }
      let a = 0, b = top.length - 1, did = 0; melts = 0; while (a < b && did < 500 && melts < 40) { const hi = top[a], lo = top[b], d = lo[2] - hi[2]; if (d < 2) break; const v = at(hi[0], hi[1]), w = at(lo[0], lo[1]), m = Math.max(1, Math.min(4, d >> 1, v === 9 ? 8 : v, w >= 8 ? 8 : 8 - w)); if (!give(hi, m)) { a++; continue; } if (take(lo, m)) { did++; a++; } else lv[hi[1] * CW + hi[0]] += m; b--; }
      // flat but for a hair: make it truly flat, and let it rest
      if (!did && !moving && top[top.length - 1][2] - top[0][2] <= 1) { let c0 = 0; top.forEach((o) => { if (o[2] === top[0][2]) c0++; }); const whole = top.find((o) => o[3]), H = whole ? whole[2] : c0 * 2 >= top.length ? top[0][2] : top[top.length - 1][2]; top.forEach((o) => { if (o[2] < H) give(o, 1); else if (o[2] > H) take(o, 1); }); cells.forEach((k) => { act.delete(k); if (lv[k - CW] && roomAt(k % CW, (k / CW) | 0) > 0) act.add(k - CW); }); top.forEach((o) => act.delete(o[1] * CW + o[0])); }
      else if (did || (moving && top[top.length - 1][2] - top[0][2] > 1)) { let n2 = 0; for (let z = cells.length - 1; z >= 0 && n2 < 4; z -= Math.max(1, cells.length >> 2)) if (lv[cells[z]]) { pend.add(cells[z]); n2++; } }
      if (touched.size) finish(touched); } }
  F.levelWater = level;
  // ---------------- saving: each block's 9 levels packed into one number ----------------
  const dirty = new Set(); let saveT = 0;
  function dirtyW(i) { dirty.add(i); }
  function flushSaves(dt) {
    if ((saveT -= dt) > 0 || !dirty.size || !N || !N.pending || !N.chunkOf) return; saveT = 1.5;
    dirty.forEach((i) => { const tx = i % WD.W, ty = (i / WD.W) | 0; let v = 0; for (let b = 8; b >= 0; b--) v = v * 9 + lv[(ty * 3 + ((b / 3) | 0)) * CW + tx * 3 + b % 3]; const id = N.chunkOf(i); (N.pending[id] = N.pending[id] || {})['w' + i] = v; });
    dirty.clear();
  }
  if (N && N.applyDoc) { const bd = N.applyDoc; N.applyDoc = function (fields) {
    const r = bd.apply(this, arguments);
    if (fields && ensure()) for (const k in fields) { if (k[0] !== 'w') continue; const i = +k.slice(1); if (!(i >= 0 && i < WD.W * WD.H)) continue; let v = +fields[k] || 0; const tx = i % WD.W, ty = (i / WD.W) | 0;
      for (let b = 0; b < 9; b++) { const q = (ty * 3 + ((b / 3) | 0)) * CW + tx * 3 + b % 3; lv[q] = v % 9; v = Math.floor(v / 9); if (lv[q]) act.add(q); } held.add(i); }
    return r; }; }
  // ---------------- replacing the old whole-block water flow ----------------
  const bFlow = WD.flowWater; WD.flowWater = function (dt) {
    if (!F.on) return bFlow.apply(this, arguments);
    if (!ensure()) return; WD.wActive && WD.wActive.clear();
    if (RW.net && RW.net.transport && RW.sync && !RW.sync.auth) return;   // the player who runs the world moves its water
    tickT -= dt; if (tickT <= 0) { tickT = 0.05; tickN++; if (act.size) step(); if (tickN % 2 && (act.size || pend.size)) level(); }
    flushSaves(dt);
  };
  if (WD.looseWater) { const bL = WD.looseWater; WD.looseWater = function () { if (F.on) return; return bL.apply(this, arguments); }; }
  { const bi = WD.init; WD.init = function () { const r = bi.apply(this, arguments); lv = null; ensure(); return r; }; }
  // swimming
  { const bw = WD.isWaterAt; WD.isWaterAt = function (px, py) {
    if (bw.apply(this, arguments)) return true; if (!F.on || !lv) return false;
    const cx = Math.floor(px / C), cy = Math.floor(py / C); const v = at(cx, cy); return v >= 4 && v !== 9 ? true : v === 9; }; }
  // ---------------- drawing ----------------
  const isSlope = (cx, cy) => { const id = F.cellAt(cx, cy); if (id === -1 || !F.isNat(id)) return 0; const o = (x, y) => F.cellAt(x, y) === -1; const up = o(cx, cy - 1), dn = o(cx, cy + 1), lf = o(cx - 1, cy), rt = o(cx + 1, cy); return up && !dn && lf !== rt ? (lf ? -1 : 1) : 0; };
  const bDraw = WD.drawWater;
  WD.drawWater = function (g, cam, vw, vh, time) {
    const r = bDraw.apply(this, arguments);
    if (WD.v4dry || !F.on || !lv ||   /* (this site) the giant star bow has laid the water down already (v4starbow.js) */
      (RW.v3zoom && RW.v3zoom.far())) return r;
    const own = RW.v4waterMix ? RW.v4waterMix() : null /* (this site) */, wc = own ? own.c : WD.def.waterColor || [26, 92, 140], hi = '170,228,245', ox = -Math.round(cam.x), oy = -Math.round(cam.y);
    const tx0 = Math.floor(cam.x / TS) - 1, tx1 = Math.ceil((cam.x + vw) / TS) + 1, ty0 = Math.floor(cam.y / TS) - 1, ty1 = Math.ceil((cam.y + vh) / TS) + 1;
    g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    const body = `rgba(${wc[0]},${wc[1]},${wc[2]},${own ? (0.5 * own.a).toFixed(3) : 0.5})`, top = `rgba(${hi},0.55)`;
    const ex = (k) => Math.round(k * C);   // small-block pixel edges
    held.forEach((i) => {
      const tx = i % WD.W, ty = (i / WD.W) | 0; if (tx < tx0 || tx > tx1 || ty < ty0 || ty > ty1) return;
      for (let b = 0; b < 9; b++) {
        const cx = tx * 3 + b % 3, cy = ty * 3 + ((b / 3) | 0), v = lv[cy * CW + cx]; if (!v) continue;
        const x0 = ex(cx), x1 = ex(cx + 1), yb = ex(cy + 1), ch = yb - ex(cy), above = at(cx, cy - 1), h = Math.max(1, Math.round(ch * v / 8)), y0 = yb - h;
        if (above > 0) { g.fillStyle = body; g.fillRect(x0 + ox, ex(cy) + oy, x1 - x0, ch); }   // (this site, Caleb 2026-12-21) water with water above it is drawn full: no wavy line or gap inside a body of water
        else {
          // McKay: less jagged: the surface slopes smoothly from the level beside it on the left to the one on the right
          const side = (dx) => { const q = at(cx + dx, cy); if (q < 0) return v; const w = q === 9 ? 8 : q; return at(cx + dx, cy - 1) > 0 ? 8 : (q === 0 && at(cx + dx, cy + 1) >= 0 && at(cx + dx, cy + 1) < 8 ? v * 0.5 : w); };
          const hl = (v + side(-1)) / 2, hr = (v + side(1)) / 2, n = x1 - x0;
          for (let q = 0; q < n; q++) { const lev = hl + (hr - hl) * (q + 0.5) / n, hh = Math.max(1, Math.round(ch * Math.min(8, lev) / 8));
            g.fillStyle = body; g.fillRect(x0 + q + ox, yb - hh + oy, 1, hh); g.fillStyle = top; g.fillRect(x0 + q + ox, yb - hh + oy, 1, 1); }
        }
        // the cut part of a slope beside it fills to the same height
        for (const dx of [-1, 1]) { const sd = isSlope(cx + dx, cy); if (!sd || sd !== -dx) continue; const sx0 = ex(cx + dx), sx1 = ex(cx + dx + 1);
          g.fillStyle = body; g.beginPath(); const yt = ex(cy);   // triangle: the open half of the slope, cut at the water line
          if (dx > 0) { g.moveTo(sx0 + ox, yt + oy); g.lineTo(sx0 + ox, yb + oy); g.lineTo(sx1 + ox, yt + oy); } else { g.moveTo(sx1 + ox, yt + oy); g.lineTo(sx1 + ox, yb + oy); g.lineTo(sx0 + ox, yt + oy); }
          g.closePath(); g.save(); g.clip(); g.fillRect(sx0 + ox, y0 + oy, sx1 - sx0, yb - y0); g.restore(); }
      }
    });
    // slopes beside whole water blocks: fill their cut part too
    for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
      if (!WD.inb(tx, ty) || WD.fg[ty * WD.W + tx] !== T().water) continue;
      for (const [dx, cyy] of [[-1, 0], [-1, 1], [-1, 2], [1, 0], [1, 1], [1, 2]]) {
        const cx = dx < 0 ? tx * 3 - 1 : tx * 3 + 3, cy = ty * 3 + cyy, sd = isSlope(cx, cy); if (!sd || sd !== -dx) continue;
        const sx0 = ex(cx), sx1 = ex(cx + 1), yt = ex(cy), yb = ex(cy + 1);
        g.fillStyle = body; g.beginPath();
        if (dx < 0) { g.moveTo(sx0 + ox, yt + oy); g.lineTo(sx1 + ox, yt + oy); g.lineTo(sx1 + ox, yb + oy); } else { g.moveTo(sx0 + ox, yt + oy); g.lineTo(sx1 + ox, yt + oy); g.lineTo(sx0 + ox, yb + oy); }
        g.closePath(); g.fill();
      }
    }
    g.restore();
    return r;
  };
  F.water = { act, held, get lv() { return lv; }, step };
})(window.RW);

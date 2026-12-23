// © 2026 Isaac Flake. All Rights Reserved.
// v4water (Caleb 2026-12-03): water that looks more real, in chunky pixels. Drawn over the water the game already
// draws (base + small-block water in v3s58), only where there is water:
//  * deeper = darker and more blue-green (each small block shaded by how far under the surface it is)
//  * slow murk drifting through the body, so the inside isn't one flat colour
//  * rippling light patterns (caustics) near the top, fading with depth, and soft light rays from the surface
//  * bubbles rising from deep water, sparkles riding the surface, foam where falling water lands
// Settings > Performance > Water: Simple turns all of this off.
(function (RW) {
  'use strict';
  const WD = RW.world, TS = RW.TILE || 16;
  if (!WD || !WD.drawWater) return;
  const F = () => RW.v3fine;
  const T = () => RW.T;

  // ---------------- textures made once: rippling light (16 frames, tileable) and murk (tileable) ----------------
  const N = 48, FR = 16, caus = [], hs = (x, y, k) => { let h = (x * 374761393 + y * 668265263 + k * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function causFrame(f) {
    const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), img = g.createImageData(N, N), D = img.data, t = f / FR * Math.PI * 2;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = x / N * Math.PI * 2, v = y / N * Math.PI * 2;   // whole periods across the tile, so it repeats without seams
      // soft wobbly patches of light (no sharp lines): smooth blobs that drift and change shape
      const a = Math.sin(u * 2 + Math.sin(v * 2 + t) * 0.9 + t) * Math.sin(v * 2 + Math.sin(u * 2 - t) * 0.8 - t * 0.5) + Math.sin((u + v) * 1 + t) * 0.35;
      const q = (y * N + x) * 4, k = Math.max(0, a - 0.15) / 0.85;
      if (k > 0) { D[q] = 175; D[q + 1] = 228; D[q + 2] = 250; D[q + 3] = Math.round(Math.min(1, k * 1.3) ** 1.4 * 115); }
    }
    g.putImageData(img, 0, 0); return c;
  }
  for (let f = 0; f < FR; f++) caus.push(causFrame(f));
  const MN = 64, murk = document.createElement('canvas'); murk.width = murk.height = MN;
  { const g = murk.getContext('2d'), img = g.createImageData(MN, MN), D = img.data;
    for (let y = 0; y < MN; y++) for (let x = 0; x < MN; x++) { const u = x / MN * Math.PI * 2, v = y / MN * Math.PI * 2;
      const n = Math.sin(u * 2 + Math.sin(v * 2) * 1.2) * 0.5 + Math.sin(v * 3 + Math.sin(u) * 1.5) * 0.35 + Math.sin((u - v) * 2) * 0.25 + (hs(x, y, 3) - 0.5) * 0.25;
      const q = (y * MN + x) * 4; if (n > 0.25) { D[q] = 4; D[q + 1] = 30; D[q + 2] = 40; D[q + 3] = Math.min(90, (n - 0.25) * 140); } else if (n < -0.45) { D[q] = 60; D[q + 1] = 140; D[q + 2] = 150; D[q + 3] = Math.min(40, (-0.45 - n) * 80); } }
    g.putImageData(img, 0, 0); }

  // ---------------- working canvases ----------------
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = 1; return c; };
  const maskC = mk(), depthC = mk(), lightC = mk(), fx = mk();
  let wet = new Uint8Array(1), dep = new Uint8Array(1), MW = 0, MH = 0, cx0 = 0, cy0 = 0;
  const WETBIT = 1 << 18;
  const bubbles = [], foam = [], specks = [], steam = [], part = [], glow = [], mist = [], dust = [], fallGlow = [];
  // waterfall colour per layer: pale icy crystal, tinted with the layer's crystal colour (top, Coral, Kelp, Scald, Bone, Void)
  const GLINT = [[159, 224, 255], [255, 138, 184], [168, 240, 112], [255, 160, 64], [240, 236, 192], [192, 144, 255]];
  const CRYS = GLINT.map((c) => c.map((v, i) => Math.round([215, 240, 255][i] * 0.7 + v * 0.3)));
  // crystal dust: falls with the water, then some drifts off into the cave; it glows a little (drawn over the darkness)
  function spawnDust(x, y, lay, falling) { if (dust.length > 420) return; dust.push({ x, y, vx: (Math.random() - 0.5) * (falling ? 4 : 30), vy: falling ? 150 + Math.random() * 60 : -6 - Math.random() * 14, life: falling ? 1.2 + Math.random() : 2.5 + Math.random() * 3.5, lay, p: Math.random() * 9, falling, rb: Math.random() < 0.3 }); }
  // a rushing sound, louder the closer the nearest waterfall's foot is (heard within 40 blocks)
  let rush = null;
  function fallSound(dist) { const A = RW.audio; if (!A || !A.ctx || !A.master) return; const ctx = A.ctx;
    if (!rush) { const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 0.6; const gn = ctx.createGain(); gn.gain.value = 0; src.connect(bp); bp.connect(gn); gn.connect(A.master); src.start(); rush = gn; }
    const want = A.muted || !RW.game.playing ? 0 : Math.max(0, 1 - dist / (40 * TS)) * 0.09; rush.gain.setTargetAtTime(want, ctx.currentTime, 0.3); }
  // each layer tints its water (Caleb): sea/top blue, Coral pink, Kelp green, Scald murky orange, Bone milky, Void purple; [r, g, b, base alpha]
  const TINT = [[2, 26, 44, 25], [140, 40, 96, 95], [24, 110, 50, 90], [150, 80, 24, 100], [176, 176, 156, 85], [70, 26, 130, 95]];
  const layerAt = (cy, C) => { const ty = cy * C / TS, T0 = (RW.v3ringsLib && RW.v3ringsLib.TOP) || []; let j = 0; for (let k = 0; k < T0.length - 1; k++) if (ty >= T0[k]) j = k + 1; return Math.min(5, j); };

  // which small blocks on screen hold water, and how deep each is (in small blocks below the surface, up to 60)
  function scan(cam, vw, vh) {
    const f = F(), fine = f && f.on && f.waterAt, C = fine ? f.C : TS, per = fine ? 3 : 1;
    cx0 = Math.floor(cam.x / C) - 1; cy0 = Math.floor(cam.y / C) - 61; const cx1 = Math.ceil((cam.x + vw) / C) + 1, cy1 = Math.ceil((cam.y + vh) / C) + 1;
    part.length = 0; MW = cx1 - cx0 + 1; MH = cy1 - cy0 + 1; if (wet.length < MW * MH) { wet = new Uint8Array(MW * MH); dep = new Uint8Array(MW * MH); } else { wet.fill(0, 0, MW * MH); }
    const held = fine && f.water && f.water.held, Tw = T().water, W = WD.W;
    const tx0 = Math.floor(cx0 / per), tx1 = Math.floor(cx1 / per), ty0 = Math.max(0, Math.floor(cy0 / per)), ty1 = Math.floor(cy1 / per);
    for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
      if (tx < 0 || tx >= W || ty >= WD.H) continue; const i = ty * W + tx, whole = WD.fg[i] === Tw || (RW.TILES[WD.fg[i]] || {}).soak;   // (this site) plants that stand in water (v4grand.js)
      if (!whole && !(held && held.has(i)) && !(fine && WD.sub && (WD.sub[i] & WETBIT))) continue;   // also blocks that are part rock, part still water
      for (let b = 0; b < per * per; b++) { const cx = tx * per + (b % per), cy = ty * per + ((b / per) | 0), mx = cx - cx0, my = cy - cy0; if (mx < 0 || my < 0 || mx >= MW || my >= MH) continue;
        if (whole) wet[my * MW + mx] = 1; else { const v = f.waterAt(cx, cy); if (v >= 4 && v !== 9 && v < 8 && f.waterAt(cx, cy - 1) <= 0) part.push(mx, my, v); else if (v >= 4) wet[my * MW + mx] = 1; else if (v > 0) part.push(mx, my, v); } }
    }
    for (let mx = 0; mx < MW; mx++) { let d = 0; for (let my = 0; my < MH; my++) { const k = my * MW + mx; if (wet[k]) { dep[k] = Math.min(60, d); d++; } else d = 0; } }
    return C;
  }
  const size = (c, w, h) => { if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c.getContext('2d'); };

  // (Caleb 2026-12-21) the world never generates a pool hanging over open air (it would flood what is below): under every
  // run of 3 or more water blocks with air beneath, a floor of the rock beside it is laid. Streams 1 or 2 wide stay: those are
  // the waterfalls. Runs once on the generated world, so it holds for every world, old saves too (your own digging stays).
  ['rock'].forEach((id) => { const def = RW.WORLDS && RW.WORLDS[id]; if (!def || !def.generate || def.__v4seal) return; def.__v4seal = true; const base = def.generate;
    def.generate = function () { const gen = base.apply(this, arguments); try { seal(gen); } catch (e) { console.warn('water seal', e); } return gen; }; });
  function seal(gen) { const T2 = RW.T, Wd = gen.W, H = gen.fg.length / Wd, fg = gen.fg, TL = RW.TILES; let n = 0;
    for (let y = 1; y < H - 2; y++) { let x = 0; while (x < Wd) { if (fg[y * Wd + x] !== T2.water) { x++; continue; } let x2 = x; while (x2 + 1 < Wd && fg[y * Wd + x2 + 1] === T2.water) x2++;
        if (x2 - x + 1 >= 3) for (let k = x; k <= x2; k++) { const b = (y + 1) * Wd + k; if (fg[b] !== T2.air) continue;
          let rock = T2.stone; for (let r = 1; r < 6; r++) { const c = [(y + 1) * Wd + k - r, (y + 1) * Wd + k + r, (y + 2) * Wd + k].find((q) => q >= 0 && q < fg.length && TL[fg[q]] && TL[fg[q]].solid && TL[fg[q]].key !== 'bedrock'); if (c != null) { rock = fg[c]; break; } }
          fg[b] = rock; n++; }
        x = x2 + 1; } }
    if (n) console.log('water floors laid:', n); }
  const bDraw = WD.drawWater;
  WD.drawWater = function (g, cam, vw, vh, time) {
    fallGlow.length = 0;   /* (this site, 2026-12-23) a waterfall's light used to stay on the screen once no water was in view */
    const r = bDraw.apply(this, arguments); if (WD.v4dry) return r;   /* (this site) the giant star bow has laid the water down already (v4starbow.js) */
    try {
      if ((RW.v3perf && RW.v3perf.water === 'simple') || (RW.v3zoom && RW.v3zoom.far()) || !WD.fg) return r;
      const t = time || performance.now() / 1000, C = scan(cam, vw, vh), ox = cx0 * C - cam.x, oy = cy0 * C - cam.y;
      // 1) per small block: depth tint (deeper = darker, more blue-green) and how much light reaches it
      const dg = size(depthC, MW, MH), lg = size(lightC, MW, MH), di = dg.createImageData(MW, MH), li = lg.createImageData(MW, MH), DD = di.data, LL = li.data;
      let any = false; const own = RW.v4ownWater ? RW.v4ownWater(cam, vw, vh) : null, tintOf = (k) => { if (own) { const x = ((k % MW) + cx0) * C / TS, y = (((k / MW) | 0) + cy0) * C / TS; for (const o of own) if (((x - o.x) / o.rx) ** 2 + ((y - o.y) / o.ry) ** 2 < 1) return o.c; } return TINT[layerAt(((k / MW) | 0) + cy0, C)]; };   // (this site) a grand biome's own clear water
      for (let k = 0; k < MW * MH; k++) { if (!wet[k]) continue; any = true; const d = dep[k], q = k * 4;
        const f = Math.min(1, d / 45), tc = tintOf(k); DD[q] = tc[0] * (1 - f * 0.5); DD[q + 1] = tc[1] * (1 - f * 0.5); DD[q + 2] = tc[2] * (1 - f * 0.4); DD[q + 3] = tc.own ? tc[3] : Math.round(tc[3] * 0.55 + f * 85);   /* (Caleb 2026-12-19: all water more see-through) */
        const l = Math.pow(Math.max(0, 1 - d / 40), 1.5); LL[q] = LL[q + 1] = LL[q + 2] = 255; LL[q + 3] = Math.round(l * 255); }
      if (!any) return r;
      dg.putImageData(di, 0, 0); lg.putImageData(li, 0, 0);
      g.save(); g.imageSmoothingEnabled = false;
      const sx = Math.round(ox), sy = Math.round(oy), SW = MW * C, SH = MH * C;
      if (!(RW.v3perf && RW.v3perf.mode)) {   // gentle wobble (off in Performance mode)
        const path = new Path2D(); let top = 1e9, bot = -1e9;
        for (let my = 61; my < MH; my++) { let run = -1; for (let mx = 0; mx <= MW; mx++) { const w = mx < MW && wet[my * MW + mx]; if (w && run < 0) run = mx; if (!w && run >= 0) { path.rect(run * C + ox, my * C + oy, (mx - run) * C, C); run = -1; top = Math.min(top, my * C + oy); bot = Math.max(bot, (my + 1) * C + oy); } } }
        if (bot > top) { const m = g.getTransform(), y9 = Math.max(0, Math.floor(top)), cv = (RW.v4snap && RW.v4snap(g.canvas, 0, m.d * y9 + m.f, g.canvas.width, m.d * (Math.min(vh, bot) - y9 + 3))) || g.canvas, H = 3;   /* (this site, 12-22: lag) the screen is copied once, not once a strip */ g.save(); g.clip(path);
          for (let y = Math.max(0, Math.floor(top)); y < Math.min(vh, bot); y += H) { const off = Math.round(Math.sin((y + cam.y) * 0.09 + t * 2.2) * 1.2); if (!off) continue;
            g.drawImage(cv, 0, m.d * y + m.f, cv.width, Math.max(1, m.d * H), -m.e / m.a + off, y, cv.width / m.a, H); }   // a strip of what's already drawn, nudged sideways
          g.restore(); }
      }
      // 2) the murk, then the depth tint (both only on water)
      const half = 2, ew = Math.ceil(SW / half), eh = Math.ceil(SH / half), eg = size(fx, ew, eh); eg.imageSmoothingEnabled = false;
      eg.clearRect(0, 0, ew, eh);
      const mp = eg.createPattern(murk, 'repeat'); eg.save(); const mxo = (-(cam.x * 0.9 + t * 4) / half) % MN, myo = (-(cam.y + Math.sin(t * 0.2) * 20) / half) % MN; eg.translate(mxo - (sx / half) % MN, myo); eg.fillStyle = mp; eg.fillRect(-MN, -MN, ew + MN * 2, eh + MN * 2); eg.restore();
      eg.globalCompositeOperation = 'destination-in'; eg.drawImage(depthC, 0, 0, ew, eh); eg.globalCompositeOperation = 'source-over';
      let smw = true; try { smw = !!RW.store.get('v4_smoothlight', 1); } catch (e) { /* on */ } g.imageSmoothingEnabled = smw;   // (Caleb 2026-12-19) smooth light: the depth colour blends too
      g.globalAlpha = 0.55; g.drawImage(fx, sx, sy, SW, SH); g.globalAlpha = 1;   // the murk, lighter
      g.drawImage(depthC, sx, sy, SW, SH); g.imageSmoothingEnabled = false;
      // thin edges (partly filled small blocks): the same layer tint, only over the water part
      for (let k = 0; k < part.length; k += 3) { const mx = part[k], my = part[k + 1], v = part[k + 2], tc = TINT[layerAt(my + cy0, C)], h = Math.max(1, Math.round(C * v / 8));
        g.fillStyle = 'rgba(' + tc[0] + ',' + tc[1] + ',' + tc[2] + ',' + (tc[3] / 255).toFixed(2) + ')'; g.fillRect(Math.round(mx * C + ox), Math.round((my + 1) * C + oy - h), Math.ceil(C), h); }
      // 3) rippling light and light rays near the top, faded by how deep each small block is
      eg.clearRect(0, 0, ew, eh);
      // two layers of rippling light at different sizes and drifts, so no grid shows
      eg.imageSmoothingEnabled = smw;   // (Caleb 2026-12-19) smooth light: the ripples are scaled up a lot, so they blend instead of showing squares
      [[3.2, 0, 1, 0.85], [4.6, 7, -0.6, 0.55]].forEach(([sc, fo, drift, al]) => {
        const cf = caus[(Math.floor(t * 3) + fo) % FR], cp = eg.createPattern(cf, 'repeat'), P = N * sc;
        eg.save(); eg.globalAlpha = al; eg.translate((((-cam.x * 0.95 + t * 5 * drift) / half) % P) - P, (((-cam.y) / half) % P) - P); eg.scale(sc, sc); eg.fillStyle = cp; eg.fillRect(0, 0, (ew + P * 2) / sc, (eh + P * 2) / sc); eg.restore(); });
      eg.imageSmoothingEnabled = false;
      // (Caleb 2026-12-19: more realistic) shafts of sunlight through the water: soft-edged beams that sway slowly, leaning
      // together, breathing brighter and dimmer; bright near the surface and fading away deeper (the light mask does the fade)
      if (!RW.__v4beam) { const bc = document.createElement('canvas'); bc.width = 32; bc.height = 128; const bx = bc.getContext('2d'), id = bx.createImageData(32, 128);
        for (let y = 0; y < 128; y++) for (let x = 0; x < 32; x++) { const u = (x - 15.5) / 16, v = y / 127, a = Math.exp(-u * u * 5) * Math.pow(1 - v, 1.6) * (0.85 + 0.15 * Math.sin(y * 0.3)); const q = (y * 32 + x) * 4; id.data[q] = 190; id.data[q + 1] = 235; id.data[q + 2] = 255; id.data[q + 3] = Math.round(a * 255); }
        bx.putImageData(id, 0, 0); RW.__v4beam = bc; }
      const beam = RW.__v4beam, span = ew + 300; eg.save(); eg.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 7; k++) { const wide = k % 2 === 0, x0 = (((k * 173 - cam.x * 0.6 + Math.sin(t * 0.12 + k * 1.7) * 30) / half) % span + span) % span - 150;
        const w = (wide ? 46 : 20) * (0.8 + 0.2 * Math.sin(t * 0.17 + k)), a = (wide ? 0.42 : 0.3) * (0.6 + 0.4 * Math.sin(t * 0.35 + k * 2.1)) * (0.8 + 0.2 * Math.sin(t * 1.3 + k * 4.7)), lean = 0.28 + 0.06 * Math.sin(t * 0.1 + k);
        eg.globalAlpha = Math.max(0, a); eg.setTransform(1, 0, lean, 1, x0, 0); eg.drawImage(beam, -w / 2, 0, w, eh * 1.1); }
      eg.restore();
      eg.globalCompositeOperation = 'destination-in'; eg.imageSmoothingEnabled = true; eg.drawImage(lightC, 0, 0, ew, eh); eg.imageSmoothingEnabled = false; eg.globalCompositeOperation = 'source-over';   // smoothed, so the light fades softly with depth (no squares)
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.9; g.imageSmoothingEnabled = smw; g.drawImage(fx, sx, sy, SW, SH); g.imageSmoothingEnabled = false; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      // 4) the surface: sparkles riding it; foam where a falling stream lands
      glow.length = 0; fallGlow.length = 0;
      const W2 = (mx, my) => mx >= 0 && my >= 0 && mx < MW && my < MH && wet[my * MW + mx];
      for (let my = 61; my < MH; my++) for (let mx = 0; mx < MW; mx++) {
        if (!W2(mx, my)) continue; const top = !W2(mx, my - 1), wx = (mx + cx0), wy = (my + cy0);
        const lay = layerAt(my + cy0, C);
        if (lay === 5 && (mx & 1) === 0 && (my & 1) === 0) glow.push(mx * C + ox, my * C + oy, C * 2);
        if (top && lay === 3 && steam.length < 70 && Math.random() < 0.04) steam.push({ x: (mx + cx0 + Math.random()) * C, y: (my + cy0) * C, life: 1.6 + Math.random(), s: Math.random() * 9 });
        if (top && (F() && F().on ? F().cellAt(wx, wy - 1) === -1 : true)) {
          const s = hs(wx, 0, 7), on = ((t * 1.3 + s * 7) % 3) < 0.35; if (on) { g.fillStyle = 'rgba(240,252,255,0.85)'; g.fillRect(Math.round(mx * C + ox + (s * C) % (C - 1)), Math.round(my * C + oy), 1, 1); }
        }
      }
      const dt = 1 / 60;
      // ---- waterfalls: narrow columns of falling water ----
      // a falling cell is water in a narrow run (6 small blocks or less across) with water above it or open air below
      const runW = new Uint8Array(MW * MH);
      for (let my = 61; my < MH; my++) { let st = -1; for (let mx = 0; mx <= MW; mx++) { const w = mx < MW && wet[my * MW + mx]; if (w && st < 0) st = mx; if (!w && st >= 0) { const L = mx - st; for (let q = st; q < mx; q++) runW[my * MW + q] = Math.min(255, L); st = -1; } } }
      const openC = (mx, my) => { const f = F(); if (!(f && f.on)) return false; return f.cellAt(mx + cx0, my + cy0) === -1 && !W2(mx, my); };
      // join the falling pieces into one continuous column: in each narrow column, gaps of up to 6 small blocks between
      // bits of falling water are filled with stream (the game moves falling water in chunks)
      const anyW = new Uint8Array(MW * MH); for (let k = 0; k < MW * MH; k++) if (wet[k]) anyW[k] = 1; for (let k = 0; k < part.length; k += 3) anyW[part[k + 1] * MW + part[k]] = 2;
      const fallC = new Uint8Array(MW * MH);
      for (let mx = 0; mx < MW; mx++) { let last = -1; for (let my = 61; my < MH; my++) { const k = my * MW + mx; if (!anyW[k]) continue; if (anyW[k] === 1 && runW[k] > 6) { last = -1; continue; }
        if (last >= 0 && my - last > 1 && my - last <= 14) { let free = true; for (let q = last + 1; q < my; q++) if (!openC(mx, q)) free = false; if (free) for (let q = last; q <= my; q++) fallC[q * MW + mx] = 1; }
        last = my; } }
      // mark every falling small block (joined gaps + narrow runs with water above or air below)
      // (Caleb 2026-12-12: far too many sparkles) a narrow run only counts as falling if, going down through narrow water,
      // it reaches open air; narrow gaps between rocks deep under water are just water, not waterfalls
      const dropsOut = new Uint8Array(MW * MH);
      for (let my = MH - 2; my >= 61; my--) for (let mx = 0; mx < MW; mx++) { const k = my * MW + mx, w = runW[k]; if (!w || w > 6) continue; dropsOut[k] = openC(mx, my + 1) || (dropsOut[k + MW] && runW[k + MW] <= 6) ? 1 : 0; }
      for (let my = 62; my < MH - 1; my++) for (let mx = 0; mx < MW; mx++) { const k = my * MW + mx, w = runW[k]; if (!w || w > 6 || !dropsOut[k]) continue; if ((W2(mx, my - 1) && runW[k - MW] <= 6) || openC(mx, my + 1)) { if (!fallC[k]) fallC[k] = runW[k] <= 1 && !(W2(mx, my - 1) && W2(mx, my - 2)) ? 2 : 1; } }
      // the waterfall (Caleb): shimmering, pale crystal blue-white with the layer's crystal colour in it, a wide veil
      // either side, streaks racing down, rainbow glints, crystal dust falling with it
      // the big spring waterfalls (v4falls): a full column from the spring down to the pool while it pours
      const FL = WD.meta && WD.meta.v4falls; if (FL && C < TS) for (const f of FL) { if (!f.pour || performance.now() - f.pour > 1500) continue;
        const per = Math.round(TS / C); for (let cy = (f.y + 1) * per; cy < (f.fy + 1) * per; cy++) { const my = cy - cy0; if (my < 61 || my >= MH) continue;
          let hitPool = false; for (let i = 0; i < per; i++) { const mx = f.x * per + i - cx0; if (mx < 0 || mx >= MW) continue; const k = my * MW + mx; if (wet[k] && runW[k] > 6) hitPool = true; else fallC[k] = 1; } if (hitPool) break; } }
      const VEIL = 5;
      for (let my = 61; my < MH; my++) for (let mx = 0; mx < MW; mx++) { const f = fallC[my * MW + mx]; if (!f) continue;
        const X = Math.round(mx * C + ox), Y = Math.round(my * C + oy), wx = (mx + cx0) * C, wy = (my + cy0) * C, cw = Math.ceil(C), rh = Math.round((my + 1) * C + oy) - Y, lay = layerAt(my + cy0, C), cc = CRYS[lay];   // rh: exact row height, so rows meet without lines
        if (f === 2) { const ph = (t * 3 + hs(mx + cx0, 0, 5) * 7) % 1; g.fillStyle = 'rgba(225,245,255,0.8)'; g.fillRect(Math.round(X + C / 2), Math.round(Y + ph * C), 1, 2); if (Math.random() < 0.008) spawnDust(wx + C / 2, wy, lay, true); continue; }   // a trickle: drips
        g.fillStyle = 'rgba(' + cc[0] + ',' + cc[1] + ',' + cc[2] + ',0.5)'; g.fillRect(X, Y, cw, rh);
        // the veil: see-through shimmer spreading out either side, fading
        for (const side of [-1, 1]) { if (fallC[my * MW + mx + side]) continue;
          for (let v = 1; v <= VEIL; v++) { const a = 0.24 * (1 - v / (VEIL + 1)) * (0.94 + 0.06 * Math.sin(t * 2 + v)); g.fillStyle = 'rgba(' + cc[0] + ',' + cc[1] + ',' + cc[2] + ',' + a.toFixed(3) + ')'; g.fillRect(side < 0 ? X - v * cw : X + v * cw, Y, cw, rh); } }
        // streaks racing down, and glints in rainbow colours
        // streaks: long dashes that run straight down the whole fall (worked out per pixel row, so no bands between rows)
        for (let i = -VEIL * cw; i < cw + VEIL * cw; i += 1) {
          const edge = i < 0 || i >= cw, inVeil = (i < 0 && !fallC[my * MW + mx - 1]) || (i >= cw && !fallC[my * MW + mx + 1]); if (edge && !inVeil) continue;
          const col = Math.floor(wx + i), per = 24 + Math.floor(hs(col, 0, 8) * 16), len = 5 + Math.floor(hs(col, 0, 9) * 6), ph = (t * 170 + hs(col, 0, 6) * 97) % per;
          let run = -1; g.fillStyle = 'rgba(245,252,255,' + (edge ? 0.12 : 0.4) + ')';
          for (let yy = 0; yy <= rh; yy++) { const on = yy < rh && ((((wy + yy - ph) % per) + per) % per) < len; if (on && run < 0) run = yy; if (!on && run >= 0) { g.fillRect(X + i, Y + run, 1, yy - run); run = -1; } } }
        if (Math.random() < 0.015) { const h = (t * 120 + wy) % 360; g.fillStyle = 'hsla(' + h.toFixed(0) + ',90%,80%,0.9)'; g.fillRect(Math.round(X - VEIL * cw + Math.random() * (cw * (VEIL * 2 + 1))), Math.round(Y + Math.random() * cw), 1, 1); }
        if (Math.random() < 0.05) spawnDust(wx - VEIL * C + Math.random() * C * (VEIL * 2 + 1), wy + Math.random() * C, lay, true);
        fallGlow.push(X - VEIL * cw, Y, cw * (VEIL * 2 + 1), rh, lay);
      }
      let nearFall = 1e9; const pc = RW.player.center ? RW.player.center() : { x: RW.player.x, y: RW.player.y };
      for (let my = 62; my < MH - 1; my++) for (let mx = 0; mx < MW; mx++) {
        const k = my * MW + mx, w = runW[k]; if (!w || w > 6 || !dropsOut[k]) continue;   // (this site) only real falls splash
        const above = W2(mx, my - 1) && runW[k - MW] <= 6, below = openC(mx, my + 1); if (!above && !below) continue;
        const X = mx * C + ox, Y = my * C + oy, trickle = w <= 2, wx = (mx + cx0) * C, wy = (my + cy0) * C;
        // where it lands: in a wider pool below, or on rock
        const land = !W2(mx, my + 1) ? !openC(mx, my + 1) : runW[k + MW] > 6;
        if (land) { const d = Math.hypot(wx - pc.x, wy - pc.y); if (!trickle && d < nearFall) nearFall = d;
          const big = !trickle, lx = wx + Math.random() * C, ly = (my + cy0 + 1) * C;
          if (big) { g.fillStyle = 'rgba(240,250,255,0.55)'; for (let k2 = 0; k2 < 7; k2++) g.fillRect(Math.round(lx - cam.x + (Math.random() - 0.5) * C * 3.5), Math.round(ly - cam.y - Math.random() * 4), 2 + (k2 & 1), 1 + (k2 % 3 === 0)); }   // churning white
          if (foam.length < 260 && Math.random() < (big ? 0.95 : 0.12)) foam.push({ x: lx, y: ly - 1, vx: (Math.random() - 0.5) * (big ? 70 : 30), vy: -20 - Math.random() * (big ? 50 : 20), life: 0.4 + Math.random() * 0.4 });   // splash drops
          if (big && Math.random() < 0.5) for (let q = 0; q < 1; q++) spawnDust(lx + (Math.random() - 0.5) * C * 6, ly - Math.random() * 6, layerAt(my + cy0, C), false);
          if (big && mist.length < 180 && Math.random() < 0.8) mist.push({ x: lx + (Math.random() - 0.5) * C * 6, y: ly - 2, vx: (Math.random() - 0.5) * 40, vy: -8 - Math.random() * 12, life: 1.6 + Math.random() * 1.2, z: 2 });                   // mist
        }
      }
      for (let k = mist.length - 1; k >= 0; k--) { const q = mist[k]; q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += dt * 3; if (q.life <= 0) { mist.splice(k, 1); continue; }
        const z = Math.round(q.z); g.fillStyle = 'rgba(230,242,250,' + Math.min(0.26, q.life * 0.16).toFixed(2) + ')'; g.fillRect(Math.round(q.x - cam.x - z / 2), Math.round(q.y - cam.y - z / 2), z, z); }
      for (let k = dust.length - 1; k >= 0; k--) { const q = dust[k]; q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt;
        if (q.falling) { const mx = Math.floor(q.x / C) - cx0, my = Math.floor(q.y / C) - cy0; const inFall = mx >= 0 && my >= 0 && mx < MW && my < MH && (fallC[my * MW + mx] || fallC[my * MW + mx - 1] || fallC[my * MW + mx + 1] || fallC[my * MW + mx - 2] || fallC[my * MW + mx + 2]);
          if (!inFall && q.life > 0) { q.falling = false; q.vy = -4 - Math.random() * 12; q.vx = (Math.random() - 0.5) * 34; q.life = Math.random() < 0.35 ? 3 + Math.random() * 4 : 0.5; } }
        else { q.vx *= 0.99; q.vy = q.vy * 0.98 + Math.sin(t + q.p) * 0.3; }
        if (q.life <= 0) dust.splice(k, 1); }
      fallSound(nearFall);
      // bubbles rise from deep water and pop at the top
      if (bubbles.length < 90 && Math.random() < 0.9) { for (let k = 0; k < 6; k++) { const mx = (Math.random() * MW) | 0, my = 61 + ((Math.random() * (MH - 61)) | 0); if (W2(mx, my) && dep[my * MW + mx] > 6) { bubbles.push({ x: (mx + cx0 + Math.random()) * C, y: (my + cy0 + 1) * C, w: Math.random() * 6, s: 1 + (Math.random() < 0.3 ? 1 : 0), v: 18 + Math.random() * 22 }); break; } } }
      for (let k = bubbles.length - 1; k >= 0; k--) { const b = bubbles[k]; b.y -= b.v * dt; const bx = b.x + Math.sin(t * 3 + b.w) * 1.5, mx = Math.floor(bx / C) - cx0, my = Math.floor(b.y / C) - cy0;
        if (!W2(mx, my)) { bubbles.splice(k, 1); continue; } g.fillStyle = 'rgba(200,240,255,0.55)'; g.fillRect(Math.round(bx - cam.x), Math.round(b.y - cam.y), b.s, b.s); if (b.s > 1) { g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(Math.round(bx - cam.x), Math.round(b.y - cam.y), 1, 1); } }
      // specks: tiny bits floating in the water, drifting slowly, catching the light now and then
      if (specks.length < 140) for (let k = 0; k < 8; k++) { const mx = (Math.random() * MW) | 0, my = 61 + ((Math.random() * (MH - 61)) | 0); if (W2(mx, my)) specks.push({ x: (mx + cx0 + Math.random()) * C, y: (my + cy0 + Math.random()) * C, p: Math.random() * 9, life: 4 + Math.random() * 6 }); }
      for (let k = specks.length - 1; k >= 0; k--) { const q = specks[k]; q.life -= dt; q.x += Math.sin(t * 0.5 + q.p) * 3 * dt; q.y += Math.cos(t * 0.4 + q.p) * 2 * dt; const mx = Math.floor(q.x / C) - cx0, my = Math.floor(q.y / C) - cy0;
        if (q.life <= 0 || !W2(mx, my)) { specks.splice(k, 1); continue; } const a = Math.min(1, q.life / 1.5, (10 - q.life) / 1.5) * (0.25 + 0.35 * Math.max(0, Math.sin(t * 1.7 + q.p * 3))); g.fillStyle = 'rgba(210,235,230,' + a.toFixed(2) + ')'; g.fillRect(Math.round(q.x - cam.x), Math.round(q.y - cam.y), 1, 1); }
      // steam off the Scald layer's water: soft wisps that rise, drift and grow
      for (let k = steam.length - 1; k >= 0; k--) { const q = steam[k]; q.life -= dt; q.y -= 14 * dt; q.x += Math.sin(t * 1.2 + q.s) * 6 * dt; if (q.life <= 0) { steam.splice(k, 1); continue; }
        const age = 2.6 - q.life, z = 2 + Math.round(age * 2.2), a = Math.min(0.3, q.life * 0.25) * Math.min(1, age * 2); g.fillStyle = 'rgba(225,220,215,' + a.toFixed(2) + ')'; g.fillRect(Math.round(q.x - cam.x - z / 2), Math.round(q.y - cam.y - z / 2), z, z); }
      for (let k = foam.length - 1; k >= 0; k--) { const p = foam[k]; p.life -= dt; p.vy += 60 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.life <= 0) { foam.splice(k, 1); continue; } g.fillStyle = 'rgba(235,250,255,' + Math.min(0.85, p.life * 1.6).toFixed(2) + ')'; g.fillRect(Math.round(p.x - cam.x), Math.round(p.y - cam.y), 1, 1); }
      g.restore();
    } catch (e) { /* the plain water still shows */ }
    return r;
  };
  // a faint purple glow on the Void's water, over the darkness, slowly pulsing
  if (RW.fx && RW.fx.drawOver) { const bO = RW.fx.drawOver; RW.fx.drawOver = function (g, cam, time) {
    const r = bO.apply(this, arguments); if (RW.v4altar && RW.v4altar.inside()) return r;   /* (this site) not in the altar room */
    if (RW.v4altar && RW.v4altar.inside()) return r;   /* (this site) no waterfall light in the altar room */
    try { if ((fallGlow.length || dust.length) && !(RW.v3perf && RW.v3perf.water === 'simple')) { const t = time || performance.now() / 1000; g.save(); g.globalCompositeOperation = 'lighter';
      for (let k = 0; k < fallGlow.length; k += 5) { const c = CRYS[fallGlow[k + 4]], a = 0.05 + 0.015 * Math.sin(t * 3); g.fillStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a.toFixed(3) + ')'; g.fillRect(Math.round(fallGlow[k] - 6), Math.round(fallGlow[k + 1]), Math.ceil(fallGlow[k + 2] + 12), fallGlow[k + 3]); }
      for (const q of dust) { const tw = 0.75 + 0.25 * Math.sin(t * 4 + q.p * 3), c = q.rb ? null : GLINT[q.lay], a = Math.min(1, q.life * 1.5) * (0.35 + 0.65 * tw);
        g.fillStyle = c ? 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a * 0.25).toFixed(2) + ')' : 'hsla(' + ((t * 90 + q.p * 40) % 360).toFixed(0) + ',90%,75%,' + (a * 0.25).toFixed(2) + ')'; g.fillRect(Math.round(q.x - cam.x) - 1, Math.round(q.y - cam.y) - 1, 3, 3);
        g.fillStyle = 'rgba(255,255,255,' + a.toFixed(2) + ')'; g.fillRect(Math.round(q.x - cam.x), Math.round(q.y - cam.y), 1, 1); }
      g.restore(); } } catch (e) { /* keep drawing */ }
    try { if (glow.length && !(RW.v3perf && RW.v3perf.water === 'simple')) { const t = time || performance.now() / 1000; g.save(); g.globalCompositeOperation = 'lighter';
      for (let k = 0; k < glow.length; k += 3) { const a = 0.05 + 0.03 * Math.sin(t * 0.8 + glow[k] * 0.01 + glow[k + 1] * 0.013); g.fillStyle = 'rgba(150,80,255,' + a.toFixed(3) + ')'; g.fillRect(Math.round(glow[k]), Math.round(glow[k + 1]), Math.ceil(glow[k + 2]), Math.ceil(glow[k + 2])); }
      g.restore(); } } catch (e) { /* keep drawing */ }
    return r; }; }
})(window.RW);

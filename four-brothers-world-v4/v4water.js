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
      const a = Math.sin(u * 3 + Math.sin(v * 2 + t) * 1.3 + t) + Math.sin(v * 3 + Math.sin(u * 2 - t) * 1.2 - t) * 0.9 + Math.sin((u - v) * 2 + t * 2) * 0.6 + Math.sin((u + 2 * v) * 1 - t) * 0.4;
      const b = Math.abs(a); const q = (y * N + x) * 4;
      if (b < 0.09) { D[q] = 200; D[q + 1] = 244; D[q + 2] = 255; D[q + 3] = 140; }       // the thin bright web lines
      else if (b < 0.2) { D[q] = 120; D[q + 1] = 200; D[q + 2] = 235; D[q + 3] = 45; }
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
  const bubbles = [], foam = [], specks = [], steam = [], part = [], glow = [];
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
      if (tx < 0 || tx >= W || ty >= WD.H) continue; const i = ty * W + tx, whole = WD.fg[i] === Tw;
      if (!whole && !(held && held.has(i)) && !(fine && WD.sub && (WD.sub[i] & WETBIT))) continue;   // also blocks that are part rock, part still water
      for (let b = 0; b < per * per; b++) { const cx = tx * per + (b % per), cy = ty * per + ((b / per) | 0), mx = cx - cx0, my = cy - cy0; if (mx < 0 || my < 0 || mx >= MW || my >= MH) continue;
        if (whole) wet[my * MW + mx] = 1; else { const v = f.waterAt(cx, cy); if (v >= 4 && v !== 9 && v < 8 && f.waterAt(cx, cy - 1) <= 0) part.push(mx, my, v); else if (v >= 4) wet[my * MW + mx] = 1; else if (v > 0) part.push(mx, my, v); } }
    }
    for (let mx = 0; mx < MW; mx++) { let d = 0; for (let my = 0; my < MH; my++) { const k = my * MW + mx; if (wet[k]) { dep[k] = Math.min(60, d); d++; } else d = 0; } }
    return C;
  }
  const size = (c, w, h) => { if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c.getContext('2d'); };

  const bDraw = WD.drawWater;
  WD.drawWater = function (g, cam, vw, vh, time) {
    const r = bDraw.apply(this, arguments);
    try {
      if ((RW.v3perf && RW.v3perf.water === 'simple') || (RW.v3zoom && RW.v3zoom.far()) || !WD.fg) return r;
      const t = time || performance.now() / 1000, C = scan(cam, vw, vh), ox = cx0 * C - cam.x, oy = cy0 * C - cam.y;
      // 1) per small block: depth tint (deeper = darker, more blue-green) and how much light reaches it
      const dg = size(depthC, MW, MH), lg = size(lightC, MW, MH), di = dg.createImageData(MW, MH), li = lg.createImageData(MW, MH), DD = di.data, LL = li.data;
      let any = false;
      for (let k = 0; k < MW * MH; k++) { if (!wet[k]) continue; any = true; const d = dep[k], q = k * 4;
        const f = Math.min(1, d / 45), tc = TINT[layerAt(((k / MW) | 0) + cy0, C)]; DD[q] = tc[0] * (1 - f * 0.5); DD[q + 1] = tc[1] * (1 - f * 0.5); DD[q + 2] = tc[2] * (1 - f * 0.4); DD[q + 3] = Math.round(tc[3] + f * 150);
        const l = Math.max(0, 1 - d / 16); LL[q] = LL[q + 1] = LL[q + 2] = 255; LL[q + 3] = Math.round(l * 255); }
      if (!any) return r;
      dg.putImageData(di, 0, 0); lg.putImageData(li, 0, 0);
      g.save(); g.imageSmoothingEnabled = false;
      const sx = Math.round(ox), sy = Math.round(oy), SW = MW * C, SH = MH * C;
      if (!(RW.v3perf && RW.v3perf.mode)) {   // gentle wobble (off in Performance mode)
        const path = new Path2D(); let top = 1e9, bot = -1e9;
        for (let my = 61; my < MH; my++) { let run = -1; for (let mx = 0; mx <= MW; mx++) { const w = mx < MW && wet[my * MW + mx]; if (w && run < 0) run = mx; if (!w && run >= 0) { path.rect(run * C + ox, my * C + oy, (mx - run) * C, C); run = -1; top = Math.min(top, my * C + oy); bot = Math.max(bot, (my + 1) * C + oy); } } }
        if (bot > top) { const m = g.getTransform(), cv = g.canvas, H = 3; g.save(); g.clip(path);
          for (let y = Math.max(0, Math.floor(top)); y < Math.min(vh, bot); y += H) { const off = Math.round(Math.sin((y + cam.y) * 0.09 + t * 2.2) * 1.2); if (!off) continue;
            g.drawImage(cv, 0, m.d * y + m.f, cv.width, Math.max(1, m.d * H), -m.e / m.a + off, y, cv.width / m.a, H); }   // a strip of what's already drawn, nudged sideways
          g.restore(); }
      }
      // 2) the murk, then the depth tint (both only on water)
      const half = 2, ew = Math.ceil(SW / half), eh = Math.ceil(SH / half), eg = size(fx, ew, eh); eg.imageSmoothingEnabled = false;
      eg.clearRect(0, 0, ew, eh);
      const mp = eg.createPattern(murk, 'repeat'); eg.save(); const mxo = (-(cam.x * 0.9 + t * 4) / half) % MN, myo = (-(cam.y + Math.sin(t * 0.2) * 20) / half) % MN; eg.translate(mxo - (sx / half) % MN, myo); eg.fillStyle = mp; eg.fillRect(-MN, -MN, ew + MN * 2, eh + MN * 2); eg.restore();
      eg.globalCompositeOperation = 'destination-in'; eg.drawImage(depthC, 0, 0, ew, eh); eg.globalCompositeOperation = 'source-over';
      g.drawImage(fx, sx, sy, SW, SH);
      g.drawImage(depthC, sx, sy, SW, SH);
      // thin edges (partly filled small blocks): the same layer tint, only over the water part
      for (let k = 0; k < part.length; k += 3) { const mx = part[k], my = part[k + 1], v = part[k + 2], tc = TINT[layerAt(my + cy0, C)], h = Math.max(1, Math.round(C * v / 8));
        g.fillStyle = 'rgba(' + tc[0] + ',' + tc[1] + ',' + tc[2] + ',' + (tc[3] / 255).toFixed(2) + ')'; g.fillRect(Math.round(mx * C + ox), Math.round((my + 1) * C + oy - h), Math.ceil(C), h); }
      // 3) rippling light and light rays near the top, faded by how deep each small block is
      eg.clearRect(0, 0, ew, eh);
      // two layers of rippling light at different sizes and drifts, so no grid shows
      [[1, 0, 1, 1], [1.43, 7, -0.6, 0.75]].forEach(([sc, fo, drift, al]) => {
        const cf = caus[(Math.floor(t * 6) + fo) % FR], cp = eg.createPattern(cf, 'repeat'), P = N * sc;
        eg.save(); eg.globalAlpha = al; eg.translate((((-cam.x * 0.95 + t * 5 * drift) / half) % P) - P, (((-cam.y) / half) % P) - P); eg.scale(sc, sc); eg.fillStyle = cp; eg.fillRect(0, 0, (ew + P * 2) / sc, (eh + P * 2) / sc); eg.restore(); });
      eg.fillStyle = 'rgba(170,225,255,0.10)';
      for (let k = 0; k < 7; k++) { const x0 = (((k * 173 - cam.x * 0.7 + Math.sin(t * 0.3 + k) * 30) / half) % (ew + 120) + ew + 120) % (ew + 120) - 60; eg.beginPath(); eg.moveTo(x0, 0); eg.lineTo(x0 + 10, 0); eg.lineTo(x0 + 40, eh); eg.lineTo(x0 + 22, eh); eg.fill(); }
      eg.globalCompositeOperation = 'destination-in'; eg.drawImage(lightC, 0, 0, ew, eh); eg.globalCompositeOperation = 'source-over';
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.9; g.drawImage(fx, sx, sy, SW, SH); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      // 4) the surface: sparkles riding it; foam where a falling stream lands
      glow.length = 0;
      const W2 = (mx, my) => mx >= 0 && my >= 0 && mx < MW && my < MH && wet[my * MW + mx];
      for (let my = 61; my < MH; my++) for (let mx = 0; mx < MW; mx++) {
        if (!W2(mx, my)) continue; const top = !W2(mx, my - 1), wx = (mx + cx0), wy = (my + cy0);
        const lay = layerAt(my + cy0, C);
        if (lay === 5 && (mx & 1) === 0 && (my & 1) === 0) glow.push(mx * C + ox, my * C + oy, C * 2);
        if (top && lay === 3 && steam.length < 70 && Math.random() < 0.04) steam.push({ x: (mx + cx0 + Math.random()) * C, y: (my + cy0) * C, life: 1.6 + Math.random(), s: Math.random() * 9 });
        if (top && (F() && F().on ? F().cellAt(wx, wy - 1) === -1 : true)) {
          const s = hs(wx, 0, 7), on = ((t * 1.3 + s * 7) % 3) < 0.35; if (on) { g.fillStyle = 'rgba(240,252,255,0.85)'; g.fillRect(Math.round(mx * C + ox + (s * C) % (C - 1)), Math.round(my * C + oy), 1, 1); }
        }
        // a narrow column of water (a stream) meeting wider water below: foam
        if (!top && W2(mx, my - 1) && !W2(mx - 1, my - 1) && !W2(mx + 1, my - 1) && (W2(mx - 1, my) || W2(mx + 1, my)) && foam.length < 90 && Math.random() < 0.25)
          foam.push({ x: (mx + cx0) * C + Math.random() * C, y: (my + cy0) * C, vx: (Math.random() - 0.5) * 30, vy: -10 - Math.random() * 25, life: 0.5 + Math.random() * 0.4 });
      }
      // bubbles rise from deep water and pop at the top
      if (bubbles.length < 90 && Math.random() < 0.9) { for (let k = 0; k < 6; k++) { const mx = (Math.random() * MW) | 0, my = 61 + ((Math.random() * (MH - 61)) | 0); if (W2(mx, my) && dep[my * MW + mx] > 6) { bubbles.push({ x: (mx + cx0 + Math.random()) * C, y: (my + cy0 + 1) * C, w: Math.random() * 6, s: 1 + (Math.random() < 0.3 ? 1 : 0), v: 18 + Math.random() * 22 }); break; } } }
      const dt = 1 / 60;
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
    const r = bO.apply(this, arguments);
    try { if (glow.length && !(RW.v3perf && RW.v3perf.water === 'simple')) { const t = time || performance.now() / 1000; g.save(); g.globalCompositeOperation = 'lighter';
      for (let k = 0; k < glow.length; k += 3) { const a = 0.05 + 0.03 * Math.sin(t * 0.8 + glow[k] * 0.01 + glow[k + 1] * 0.013); g.fillStyle = 'rgba(150,80,255,' + a.toFixed(3) + ')'; g.fillRect(Math.round(glow[k]), Math.round(glow[k + 1]), Math.ceil(glow[k + 2]), Math.ceil(glow[k + 2])); }
      g.restore(); } } catch (e) { /* keep drawing */ }
    return r; }; }
})(window.RW);

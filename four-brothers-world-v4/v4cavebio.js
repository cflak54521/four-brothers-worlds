// © 2026 Isaac Flake. All Rights Reserved.
// v4cavebio (this site, Caleb 2026-12-23): the biomes feel like caves. Pictures and sounds only: no block changes, so every world stays the same.
//  * Grand biomes (not the peaceful ones), through v4grand.js's CAVE table: pale white-blue light shafts from cracks in the roof (4 to 6),
//    haze far back, thick fog over lakes, thin mist along the floor that swirls when you walk through it.
//  * Small regular biomes (geode, jade, ember, pearl...): the cave wall behind (from v4grand.js) and floor mist.
//  * Both: small black stalactites along the top edge of the screen, in front of everything, with drips every few seconds that land
//    with a soft plink.
(function (RW) {
  'use strict';
  const WD = RW.world, P = RW.player, TS = RW.TILE || 16, BIO = RW.v4biomes, GR = RW.v4grand; if (!WD || !P || !BIO || !GR) return;
  const TAU = Math.PI * 2, cl = (v, a, b) => (v < a ? a : v > b ? b : v), hs = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7 + 7.3) * 43758.5453; return v - Math.floor(v); };
  const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)], hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  const mixc = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const PEACE = { plains: 1, cherrygrove: 1, lilylake: 1 };
  const rock = () => WD.def && WD.def.id === 'rock' && WD.meta && WD.meta.v4biomes;
  // which kind of cave look a biome gets: 'grand', 'small' or none
  const kind = (b) => { const d = BIO.B[b.id]; if (!d || PEACE[b.id]) return null; if (d.grand) return GR.CAVE && GR.CAVE[b.id] ? 'grand' : null; return 'small'; };
  const inEll = (b, x, y, m) => ((x / TS - b.x) / b.rx) ** 2 + ((y / TS - b.y) / b.ry) ** 2 < (m || 1);
  const floorY = (b) => (b.floor || b.y + b.ry * 0.6) * TS, roofY = (b) => (b.roof || b.y - b.ry * 0.9) * TS;
  const seen = (cam, vw, vh, fn) => { const L = rock(); if (!L) return; for (const b of L) { const k = kind(b); if (k && Math.abs(b.x * TS - cam.x - vw / 2) < b.rx * TS + vw && Math.abs(b.y * TS - cam.y - vh / 2) < b.ry * TS + vh) fn(b, k, BIO.B[b.id]); } };
  const clipE = (g, b, cam) => { g.beginPath(); g.ellipse(b.x * TS - cam.x, b.y * TS - cam.y, b.rx * TS, b.ry * TS, 0, 0, TAU); g.clip(); };

  // ---------------- behind the blocks ----------------
  const bBack = WD.drawBackdrop;
  WD.drawBackdrop = function (g, cam, vw, vh, time) {
    const r = bBack.apply(this, arguments);
    try { const t = time || performance.now() / 1000;
      seen(cam, vw, vh, (b, k, d) => { g.save(); clipE(g, b, cam); g.imageSmoothingEnabled = false;
        if (k === 'small') {   // the cave wall behind a small biome, in its own glow colour
          const gl = rgb(d.glow || '#8090a0'), W2 = GR.caveWall(b.id, hex(mixc(gl, [0, 0, 0], 0.82)), hex(mixc(gl, [0, 0, 0], 0.55))), w2 = W2.width * 2, h2 = W2.height * 2, p = 0.14;
          const sy = vh / 2 + (b.y * TS - cam.y - vh / 2) * (1 - p) - h2 / 2; let x = -Math.round(cam.x * p) % w2; if (x > 0) x -= w2;
          g.globalAlpha = 0.9; for (; x < vw; x += w2) g.drawImage(W2, x, Math.round(sy), w2, h2); g.globalAlpha = 1; }
        const fy = floorY(b) - cam.y;
        if (k === 'grand') {   // haze far back, low over the floor
          const q = g.createLinearGradient(0, fy - 150, 0, fy + 10); q.addColorStop(0, 'rgba(150,175,205,0)'); q.addColorStop(1, 'rgba(150,175,205,0.16)'); g.fillStyle = q; g.fillRect(0, fy - 150, vw, 160);
        }
        g.restore(); }); } catch (e) { /* only a look */ }
    return r; };

  // light shafts from cracks in the roof: pale white-blue, 4 to 6, clearly visible. Drawn over the darkness, as light in the air.
  function shafts(g, cam, v, t, b) { const fy = floorY(b) - cam.y, ry = roofY(b) - cam.y, n = 4 + Math.floor(hs(b.x, b.y) * 3); g.save(); clipE(g, b, cam); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const wx = (b.x + (-0.8 + 1.6 * (i + 0.5) / n + (hs(i, b.x) - 0.5) * 0.12) * b.rx) * TS - cam.x, w = 14 + 22 * hs(i, b.y), H = fy - ry, sl = H * (0.16 + 0.1 * hs(i, 3)), a = 0.16 * (0.8 + 0.2 * Math.sin(t * 0.4 + i * 1.9));
      if (wx + sl + w * 1.5 < -40 || wx - w * 1.5 > v.w + 40) continue;
      const q2 = g.createLinearGradient(0, ry, 0, fy); q2.addColorStop(0, 'rgba(215,232,255,' + a + ')'); q2.addColorStop(0.75, 'rgba(195,218,255,' + a * 0.75 + ')'); q2.addColorStop(1, 'rgba(190,215,255,' + a * 0.25 + ')');
      g.fillStyle = q2; g.beginPath(); g.moveTo(wx - w * 0.5, ry); g.lineTo(wx + w * 0.5, ry); g.lineTo(wx + sl + w * 1.4, fy + 8); g.lineTo(wx + sl - w * 1.4, fy + 8); g.closePath(); g.fill();
      g.fillStyle = 'rgba(235,242,255,0.8)'; for (let m = 0; m < 14; m++) { const u = (hs(i * 14 + m, 5) + t * (0.012 + 0.018 * hs(m, i))) % 1, yy = ry + u * (fy - ry), xx = wx + sl * u + (hs(m, i * 3) - 0.5) * w * (0.8 + u) + Math.sin(t * 0.7 + m) * 2; g.globalAlpha = 0.6 * Math.sin(u * Math.PI); g.fillRect(Math.round(xx), Math.round(yy), 1, 1); } g.globalAlpha = 1; }   // dust in the light
    g.restore(); }
  // the light and the mist are drawn half size, then their see-through is stepped (with a dither) and blown up, so they stay pixel art
  let LO = null; const low = (v) => { const w = Math.ceil(v.w / 2), h = Math.ceil(v.h / 2); if (!LO || LO.width !== w || LO.height !== h) { LO = document.createElement('canvas'); LO.width = w; LO.height = h; } return LO; };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pixelate(c) { const g = c.getContext('2d'), im = g.getImageData(0, 0, c.width, c.height), D = im.data, W = c.width; for (let i = 3; i < D.length; i += 4) { const a = D[i]; if (!a) continue; const p = (i - 3) / 4, x = p % W, y = (p / W) | 0, st = Math.floor(a / 255 * 7 + BAY[(y & 3) * 4 + (x & 3)] / 16); D[i] = Math.min(255, st * 255 / 7) | 0; } g.putImageData(im, 0, 0); }
  // ---------------- in front of everything ----------------
  const puffs = new Map(), drops = [];   // mist puffs per biome; falling drips
  let dripT = 2, lastT = 0;
  function plink(x, y, cam) { try { const A = RW.audio; if (!A || !A.ctx || A.muted || !A.sfxGain) return; const v = RW.view, d = Math.hypot(x - cam.x - v.w / 2, y - cam.y - v.h / 2); if (d > v.w) return; const C = A.ctx, t = C.currentTime, f = 1500 + Math.random() * 900, vol = 0.05 * (1 - d / v.w);
    [[0, 1], [0.11, 0.35], [0.23, 0.12]].forEach(([dl, k]) => { const o = C.createOscillator(), gg = C.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f, t + dl); o.frequency.exponentialRampToValueAtTime(f * 0.62, t + dl + 0.07); gg.gain.setValueAtTime(0.0001, t + dl); gg.gain.linearRampToValueAtTime(vol * k, t + dl + 0.003); gg.gain.exponentialRampToValueAtTime(0.0001, t + dl + 0.12); o.connect(gg); gg.connect(A.sfxGain); o.start(t + dl); o.stop(t + dl + 0.14); }); } catch (e) { /* only a sound */ } }   // a soft plink with a little cave echo
  const solidAt = (x, y) => { const q = RW.TILES[WD.get(Math.floor(x / TS), Math.floor(y / TS))]; return !!(q && q.solid); };
  const bOver = RW.fx.drawOver;
  RW.fx.drawOver = function (g, cam, time) {
    const r = bOver.apply(this, arguments);   // (g is reused below for the small picture the mist is drawn in)
    try { const v = RW.view, t = time || performance.now() / 1000, dt = cl(t - (lastT || t), 0, 0.1); lastT = t; if (!RW.game || !RW.game.playing) return r;
      const here = BIO.here && BIO.here(), hk = here && kind(here), pc = { x: P.x + P.w / 2, y: P.y + P.h / 2 };
      const lo = low(v), lg = lo.getContext('2d'); lg.setTransform(1, 0, 0, 1, 0, 0); lg.clearRect(0, 0, lo.width, lo.height); lg.setTransform(0.5, 0, 0, 0.5, 0, 0); let any = false;
      seen(cam, v.w, v.h, (b, k) => { if (k === 'grand') { shafts(lg, cam, v, t, b); any = true; } });
      if (any) { pixelate(lo); g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = false; g.drawImage(lo, 0, 0, lo.width * 2, lo.height * 2); g.restore(); }
      lg.setTransform(1, 0, 0, 1, 0, 0); lg.clearRect(0, 0, lo.width, lo.height); lg.setTransform(0.5, 0, 0, 0.5, 0, 0); any = false; const g0 = g; g = lg;
      // mist along the floor (thick over lakes) that swirls when you walk through it
      seen(cam, v.w, v.h, (b, k) => { let L = puffs.get(b); if (!L) { L = []; const fy = floorY(b), n = Math.round(b.rx * 2 * TS / 26);
          for (let i = 0; i < n; i++) { const x = (b.x - b.rx) * TS + i * 26 + hs(i, b.x) * 14; let y = fy - 40; while (y > fy - 260 && (solidAt(x, y) || WD.isWaterAt(x, y))) y -= 4; while (y < fy + 120 && !solidAt(x, y) && !WD.isWaterAt(x, y)) y += 2; const lake = WD.isWaterAt(x, y + 2); if (y >= fy + 120 || !inEll(b, x, y, 0.95)) continue; L.push({ x, y: y - (lake ? 6 : 3), lake, ox: 0, oy: 0, s: 0.6 + hs(i, 7) * 0.8 }); } puffs.set(b, L); }
        g.save(); g.globalCompositeOperation = 'source-over';
        L.forEach((q, i) => { const X = q.x + q.ox - cam.x, Y = q.y + q.oy - cam.y; if (X < -60 || X > v.w + 60 || Y < -40 || Y > v.h + 40) return;
          const dx = q.x + q.ox - pc.x, dy = q.y + q.oy - pc.y, dd = Math.hypot(dx, dy); if (dd < 34 && (Math.abs(P.vx || 0) > 20 || Math.abs(P.vy || 0) > 40)) { q.ox += (dx / (dd || 1) * 40 + (P.vx || 0) * 0.35) * dt; q.oy += (dy / (dd || 1) * 14 - 8) * dt; }   // swirl away from you
          q.ox *= 1 - dt * 0.35; q.oy *= 1 - dt * 0.5;
          const w = (q.lake ? 46 : 30) * q.s, h = (q.lake ? 14 : 7) * q.s, a = (q.lake ? 0.2 : 0.09) * (k === 'small' ? 0.8 : 1) * (0.75 + 0.25 * Math.sin(t * 0.6 + i)), dr = Math.sin(t * 0.25 + i * 0.7) * 8;
          const gq = g.createRadialGradient(X + dr, Y, 0, X + dr, Y, w); gq.addColorStop(0, 'rgba(200,215,230,' + a + ')'); gq.addColorStop(1, 'rgba(200,215,230,0)'); g.fillStyle = gq; g.save(); g.translate(X + dr, Y); g.scale(1, h / w); g.translate(-(X + dr), -Y); g.fillRect(X + dr - w, Y - w, w * 2, w * 2); g.restore(); });
        g.restore(); any = true; });
      g = g0; if (any) { pixelate(lo); g.save(); g.imageSmoothingEnabled = false; g.drawImage(lo, 0, 0, lo.width * 2, lo.height * 2); g.restore(); }
      // drips falling from the dark above every few seconds (Caleb 20:5x: no stalactites drawn in front)
      if (hk) { dripT -= dt; if (dripT <= 0) { dripT = 2 + Math.random() * 3; const x = cam.x + 20 + Math.random() * (v.w - 40); drops.push({ x, y: cam.y - 4, vy: 60 }); } }
      for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d.vy += 600 * dt; d.y += d.vy * dt; const hit = solidAt(d.x, d.y) || WD.isWaterAt(d.x, d.y);
        if (hit || d.y > cam.y + v.h + 200) { if (hit) { plink(d.x, d.y, cam); if (RW.fx.spawn) for (let k = 0; k < 3; k++) RW.fx.spawn({ x: d.x, y: d.y - 2, vx: (Math.random() - 0.5) * 50, vy: -30 - Math.random() * 40, life: 0.3, color: '#bcd8f0', size: 1 }); } drops.splice(i, 1); continue; }
        g.fillStyle = 'rgba(190,220,250,0.85)'; g.fillRect(Math.round(d.x - cam.x), Math.round(d.y - cam.y), 1, 2); }
    } catch (e) { g.globalAlpha = 1; }
    return r; };
  // a new world: forget the mist of the last one
  const bPre = RW.v3fine && RW.v3fine.preRoughen; if (bPre) RW.v3fine.preRoughen = function () { puffs.clear(); drops.length = 0; return bPre.apply(this, arguments); };
  RW.v4cavebio = { kind, puffs, drops };
})(window.RW);

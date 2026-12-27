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
  const kind = (b) => { const d = BIO.B[b.id]; if (!d || (PEACE[b.id] && !b.cave)) return null; if (d.grand) return b.cave || GR.CAVE && GR.CAVE[b.id] ? 'grand' : null; return 'small'; };
  const inEll = (b, x, y, m) => ((x / TS - b.x) / b.rx) ** 2 + ((y / TS - b.y) / b.ry) ** 2 < (m || 1);
  const floorY = (b) => (b.floor || b.y + b.ry * 0.6) * TS, roofY = (b) => (b.roof || b.y - b.ry * 0.9) * TS;
  const seen = (cam, vw, vh, fn) => { const L = rock(); if (!L) return; for (const b of L) { const k = kind(b); if (k && Math.abs(b.x * TS - cam.x - vw / 2) < b.rx * TS + vw && Math.abs(b.y * TS - cam.y - vh / 2) < b.ry * TS + vh) fn(b, k, BIO.B[b.id]); } };
  const clipE = (g, b, cam) => { g.beginPath(); g.ellipse(b.x * TS - cam.x, b.y * TS - cam.y, b.rx * TS, b.ry * TS, 0, 0, TAU); g.clip(); };

  // ---------------- the cave wall picture (moved here from v4grand.js so it can go live on its own) ----------------
  const PW = 480, PH = 330, BAYW = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], dith = (x, y) => BAYW[(y & 3) * 4 + (x & 3)] / 16 - 0.5, hsW = (a, b) => RW.hash2(a, b, 4177);
  const paper = (w2, h2) => { const c = document.createElement('canvas'); c.width = w2; c.height = h2; const g = c.getContext('2d'), im = g.createImageData(w2, h2), D = im.data; return { c, w: w2, h: h2, dot(x, y, q) { x = Math.round(x); y = Math.round(y); if (this.wrap) x = ((x % w2) + w2) % w2; if (x < 0 || y < 0 || x >= w2 || y >= h2) return; const o = (y * w2 + x) * 4; D[o] = q[0]; D[o + 1] = q[1]; D[o + 2] = q[2]; D[o + 3] = q[3] == null ? 255 : q[3]; }, done() { g.putImageData(im, 0, 0); return c; } }; };
  const CWALL = {};
  const mixw = (a, b2, k) => a.map((v, i) => Math.round(v + (b2[i] - v) * k));
  // a glow in steps of 2 px with a dither, so it stays pixel art
  const PGLOW = {}; function pixGlow(R, c) { const k0 = R + ':' + c.join(','); if (PGLOW[k0]) return PGLOW[k0]; const cv = document.createElement('canvas'); cv.width = cv.height = R * 2; const g = cv.getContext('2d');
    for (let y = 0; y < R; y++) for (let x = 0; x < R; x++) { const d = Math.hypot(x - R / 2 + 0.5, y - R / 2 + 0.5) / (R / 2), v = (1 - d) * 4 + (BAYW[(y & 3) * 4 + (x & 3)] / 16 - 0.5); const st = Math.floor(v); if (st <= 0) continue; g.fillStyle = 'rgba(' + c.join(',') + ',' + (st * 0.06).toFixed(2) + ')'; g.fillRect(x * 2, y * 2, 2, 2); }
    return (PGLOW[k0] = cv); }
  function caveWall(id, top, low) {
    if (CWALL[id]) return CWALL[id]; const t0 = rgb(top), l0 = rgb(low), stone = [58, 56, 64], sd = id.length * 7 + id.charCodeAt(0);
    const C = (id === 'sunkencity' ? [0.74, 0.58, 0.4, 0.2, 0] /* (22:52) more of the cave to be seen */ : [0.88, 0.78, 0.64, 0.5, 0.34]).map((k, i) => mixw(mixw(mixw(t0, stone, 0.55), l0, i * 0.08), [0, 0, 0], k));   // dark to light, in the biome's own colour
    const acc = mixw(mixw(l0, [255, 255, 255], 0.45), t0, 0.1), p = paper(PW, PH); p.wrap = true;
    const TOP = new Float32Array(PW), BOT = new Float32Array(PW);
    for (let x = 0; x < PW; x++) { const a = x / PW * Math.PI * 2; TOP[x] = 14 + Math.sin(a * 4 + sd) * 6 + Math.sin(a * 11 + sd) * 3; BOT[x] = 16 + Math.sin(a * 5 + sd * 3) * 7 + Math.sin(a * 13 + sd) * 3; }
    const spike = (A, x, L, w) => { for (let k = -Math.ceil(w); k <= w; k++) { const X = ((Math.round(x + k) % PW) + PW) % PW; A[X] = Math.max(A[X], 12 + L * Math.pow(1 - Math.abs(k) / (w + 1), 1.5)); } };
    for (let i = 0; i < 15; i++) { const L = (i % 4 === 0 ? 150 + 70 * hsW(i, sd + 3) : 40 + 70 * hsW(i, sd + 4)); spike(TOP, hsW(i, sd + 1) * PW, L, 4 + L * 0.13); }   // stalactites, some reaching half way down
    for (let i = 0; i < 12; i++) { const L = (i % 4 === 1 ? 120 + 60 * hsW(i, sd + 7) : 30 + 60 * hsW(i, sd + 8)); spike(BOT, hsW(i, sd + 5) * PW, L, 6 + L * 0.2); }   // stalagmites
    for (let i = 0; i < 2; i++) { const x = hsW(i, sd + 9) * PW; spike(TOP, x, PH, 9); spike(BOT, x, PH, 13); }   // columns where they meet
    for (let x = 0; x < PW; x++) for (let y = 0; y < PH; y++) {
      const inT = y < TOP[x], inB = PH - 1 - y < BOT[x], d = inT ? TOP[x] - y : inB ? BOT[x] - (PH - 1 - y) : 0;
      if (inT || inB) { const A2 = inT ? TOP : BOT, sl = A2[(x + 2) % PW] - A2[(x + PW - 2) % PW], v = (2.2 + cl(sl * 0.2, -1.4, 1.4)) * cl(0.55 + d / 26, 0, 1) + dith(x, y) * 0.8 + (hsW(x >> 2, y >> 3) - 0.5) * 0.5; p.dot(x, y, C[cl(Math.round(v), 1, 4)]); }
      else { const str = Math.sin(y * 0.11 + Math.sin(x * 0.02 + sd) * 2.2) * 0.5 + 0.5, v = 0.4 + str * 0.9 + dith(x, y) * 0.9 + (hsW(x >> 3, y >> 2) - 0.5) * 0.6; if (id !== 'sunkencity') { p.dot(x, y, C[cl(Math.round(v), 0, 2)]); continue; }
        // the Sunken City (this site, 22:52 "more like a cave"): layers of rock with light upper edges, and cracks between big stones
        const vn = (N, k) => { const u = x / PW * N, i = Math.floor(u), f = u - i, w = f * f * (3 - 2 * f); return hsW(i % N, k) * (1 - w) + hsW((i + 1) % N, k) * w; }, bandH = 23, L3 = y + Math.round((vn(9, 151) * 40 + vn(31, 152) * 15 + vn(90, 153) * 5) / 3) * 3 + (hsW(x >> 3, y >> 4) > 0.8 ? 4 : 0), r = Math.floor(L3 / bandH), q = L3 - r * bandH + Math.round(hsW(r, x >> 4) * 4) - 2, xx = (x + r * 37) % 40, crack = Math.abs(xx - 4 - Math.sin(q * 0.5 + r) * 2) < 0.8 && hsW(r, Math.floor((x + r * 37) / 40)) > 0.4; p.dot(x, y, C[crack ? 0 : cl(Math.round(q < 1 + (hsW(x >> 2, r) > 0.45) ? 2.5 : 1.75 - q * 0.06 + hsW(r, 5) * 0.7 + dith(x, y) * 0.8), 0, 3)]); } }
    if (id === 'sunkencity') for (let i = 0; i < 46; i++) { const x = Math.round(hsW(i, 141) * (PW - 8)) + 3, y = Math.round(30 + hsW(i, 142) * (PH - 90)); if (y < TOP[x] + 6 || PH - y < BOT[x] + 14) continue; const lit = hsW(i, 143) < 0.4; for (let v = 0; v < 7; v++) for (let k = -2; k <= 2; k++) { if (v === 0 && Math.abs(k) > 1) continue; const ed = Math.abs(k) === 2 || v === 0; p.dot(x + k, y + v, ed ? C[4] : lit ? [214, 148, 66] : C[0]); } if (i % 3 === 0) for (let k = -5; k <= 5; k++) p.dot(x + k, y + 8, C[4]); }   // homes cut into the far wall   // the far wall: strata in the dark
    for (let i = 0; i < 26; i++) { const x = Math.round(hsW(i, sd + 11) * PW), fromTop = i % 2, y = fromTop ? Math.round(TOP[x] - 2 - hsW(i, sd + 12) * 8) : Math.round(PH - BOT[x] + 1 + hsW(i, sd + 12) * 8);   // glow crystals on the rock
      if (y < 2 || y > PH - 3) continue; for (let k = 0; k < 3 + (i % 3); k++) { const cx = x + (k - 1) * 2, h2 = 2 + ((i + k) % 3); for (let j = 0; j < h2; j++) p.dot(cx, y + (fromTop ? j : -j), mixw(acc, [255, 255, 255], j === 0 ? 0.35 : 0)); }
      for (let a = 0; a < 16; a++) { const r = 3 + (a % 3), X = x + Math.round(Math.cos(a) * r), Y = y + Math.round(Math.sin(a) * r * 0.8); p.dot(X, Y, mixw(C[2], acc, 0.45)); } }
    const spots = []; for (let i = 0; i < 18; i++) { const x = Math.round(hsW(i, sd + 21) * PW), y = PH - 1 - Math.round(BOT[x]) - 1; if (y < PH * 0.4) continue; const h2 = 3 + (i % 4), cw = 2 + (i % 3);   // glowing mushrooms at the feet of the stalagmites
      for (let j = 0; j < h2; j++) p.dot(x, y - j, mixw(C[3], acc, 0.25)); for (let k = -cw; k <= cw; k++) { p.dot(x + k, y - h2, mixw(acc, [255, 255, 255], 0.2)); if (Math.abs(k) < cw) p.dot(x + k, y - h2 - 1, mixw(acc, [255, 255, 255], 0.5)); } spots.push([x, y - h2, 1]); }
    for (let i = 0; i < 26; i++) { const x = Math.round(hsW(i, sd + 11) * PW), fromTop = i % 2, y = fromTop ? Math.round(TOP[x] - 2 - hsW(i, sd + 12) * 8) : Math.round(PH - BOT[x] + 1 + hsW(i, sd + 12) * 8); if (y >= 2 && y <= PH - 3) spots.push([x, y, 0]); }
    const c = p.done(); c.spots = spots; c.acc = acc; return (CWALL[id] = c); }

  // ---------------- behind the blocks ----------------
  const bBack = WD.drawBackdrop;
  WD.drawBackdrop = function (g, cam, vw, vh, time) {
    const r = bBack.apply(this, arguments);
    try { const t = time || performance.now() / 1000;
      seen(cam, vw, vh, (b, k, d) => { g.save(); clipE(g, b, cam); g.imageSmoothingEnabled = false;
        if (k === 'small') {   // the cave wall behind a small biome, in its own glow colour
          const gl = rgb(d.glow || '#8090a0'), W2 = caveWall(b.id, hex(mixc(gl, [0, 0, 0], 0.82)), hex(mixc(gl, [0, 0, 0], 0.55))), w2 = W2.width * 2, h2 = W2.height * 2, p = 0.14;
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
  let LO = null; const low = (v) => { const w = Math.ceil(v.w / 2) + 1, h = Math.ceil(v.h / 2) + 1; if (!LO || LO.width !== w || LO.height !== h) { LO = document.createElement('canvas'); LO.width = w; LO.height = h; } return LO; };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pixelate(c, wx, wy) { const g = c.getContext('2d'), im = g.getImageData(0, 0, c.width, c.height), D = im.data, W = c.width; for (let i = 3; i < D.length; i += 4) { const a = D[i]; if (!a) continue; const p = (i - 3) / 4, x = p % W + (wx || 0), y = ((p / W) | 0) + (wy || 0), st = Math.floor(a / 255 * 7 + BAY[(y & 3) * 4 + (x & 3)] / 16); D[i] = Math.min(255, st * 255 / 7) | 0; } g.putImageData(im, 0, 0); }
  // ---------------- in front of everything ----------------
  const puffs = new Map(), drops = [];   // mist puffs per biome; falling drips
  let dripT = 2, lastT = 0;
  function plink(x, y, cam) { try { const A = RW.audio; if (!A || !A.ctx || A.muted || !A.sfxGain) return; const v = RW.view, d = Math.hypot(x - cam.x - v.w / 2, y - cam.y - v.h / 2); if (d > v.w) return; const C = A.ctx, t = C.currentTime, f = 1500 + Math.random() * 900, vol = 0.05 * (1 - d / v.w);
    [[0, 1], [0.11, 0.35], [0.23, 0.12]].forEach(([dl, k]) => { const o = C.createOscillator(), gg = C.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f, t + dl); o.frequency.exponentialRampToValueAtTime(f * 0.62, t + dl + 0.07); gg.gain.setValueAtTime(0.0001, t + dl); gg.gain.linearRampToValueAtTime(vol * k, t + dl + 0.003); gg.gain.exponentialRampToValueAtTime(0.0001, t + dl + 0.12); o.connect(gg); gg.connect(A.sfxGain); o.start(t + dl); o.stop(t + dl + 0.14); }); } catch (e) { /* only a sound */ } }   // a soft plink with a little cave echo
  const solidAt = (x, y) => { const q = RW.TILES[WD.get(Math.floor(x / TS), Math.floor(y / TS))]; return !!(q && q.solid); };
  const bOver = RW.fx.drawOver;
  RW.fx.drawOver = function (g, cam, time) {
    const r = bOver.apply(this, arguments);   // (g is reused below for the small picture the mist is drawn in)
    try { const v = RW.view, t = time || performance.now() / 1000, dt = cl(t - (lastT || t), 0, 0.1); lastT = t; if (!RW.game || !RW.game.playing || (RW.v4sealed && RW.v4sealed())) return r;
      const here = BIO.here && BIO.here(), hk = here && kind(here), pc = { x: P.x + P.w / 2, y: P.y + P.h / 2 };
      const lo = low(v), lg = lo.getContext('2d'), ox2 = ((Math.round(cam.x) % 2) + 2) % 2, oy2 = ((Math.round(cam.y) % 2) + 2) % 2; lg.setTransform(1, 0, 0, 1, 0, 0); lg.clearRect(0, 0, lo.width, lo.height); lg.setTransform(0.5, 0, 0, 0.5, ox2 / 2, oy2 / 2); let any = false;   // its cells line up with the world
      seen(cam, v.w, v.h, (b, k) => { if (k === 'grand') { shafts(lg, cam, v, t, b); any = true; } });
      if (any) { pixelate(lo, Math.round(cam.x / 2), Math.round(cam.y / 2)); g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = false; g.drawImage(lo, -ox2, -oy2, lo.width * 2, lo.height * 2); g.restore(); }
      // (Caleb 21:0x) fog that looks better and stays put: a band of 2 px cells pinned to the world (its dither follows the world too),
      // thin along the floor, thick over lakes, rolling slowly, and it parts and swirls where you walk through it
      seen(cam, v.w, v.h, (b, k) => { let F2 = puffs.get(b); if (!F2) { const x0 = Math.floor(((b.x - b.rx) * TS) / 4) * 4, n = Math.ceil(b.rx * 2 * TS / 4), ys = new Float32Array(n), lake = new Uint8Array(n), fy = floorY(b);
          for (let i = 0; i < n; i++) { const x = x0 + i * 4 + 2; let y = fy - 40; while (y > fy - 260 && (solidAt(x, y) || WD.isWaterAt(x, y))) y -= 4; while (y < fy + 120 && !solidAt(x, y) && !WD.isWaterAt(x, y)) y += 2; const ok = y < fy + 120 && y > fy - 250 && inEll(b, x, y, 0.95) && !WD.isWaterAt(x, y - 20);   /* no fog band across a flooded biome */ ys[i] = ok ? y : NaN; lake[i] = ok && WD.isWaterAt(x, y + 2) ? 1 : 0; }
          F2 = { x0, n, ys, lake, stir: new Float32Array(n), push: new Float32Array(n) }; puffs.set(b, F2); }
        const cx0 = Math.max(0, Math.floor((cam.x - F2.x0) / 4) - 2), cx1 = Math.min(F2.n - 1, Math.ceil((cam.x + v.w - F2.x0) / 4) + 2), mv = Math.abs(P.vx || 0) > 20 || Math.abs(P.vy || 0) > 60;
        for (let i = cx0; i <= cx1; i++) { const y0 = F2.ys[i]; if (y0 !== y0) continue; const wx = F2.x0 + i * 4, d = wx + 2 - pc.x;
          if (mv && Math.abs(d) < 30 && Math.abs(y0 - (P.y + P.h)) < 40) { F2.stir[i] = Math.min(1, F2.stir[i] + dt * 4); F2.push[i] += Math.sign(d || 1) * dt * 26 + (P.vx || 0) * dt * 0.1; }
          F2.stir[i] *= 1 - dt * 0.6; F2.push[i] *= 1 - dt * 0.8;
          const roll = 0.65 + 0.35 * Math.sin(wx * 0.013 + t * 0.35) * Math.sin(wx * 0.031 - t * 0.22), H = (F2.lake[i] ? 34 : 18) * roll * (1 - 0.7 * F2.stir[i]) * (k === 'small' ? 0.8 : 1), top = Math.round((y0 - H) / 2) * 2, A = (F2.lake[i] ? 0.42 : 0.3) * (k === 'small' ? 0.85 : 1);
          const sx = Math.round((wx + F2.push[i] + Math.sin(t * 0.5 + i * 0.2) * 3 * F2.stir[i]) / 2) * 2 - Math.round(cam.x / 2) * 2;
          for (let yy = top; yy < y0 + 2; yy += 2) { const u = cl((y0 - yy) / (H || 1), 0, 1), cxw = (wx >> 1) & 3, cyw = (yy >> 1) & 3, st = Math.floor((1 - u) ** 1.6 * 5 + BAY[cyw * 4 + cxw] / 16); if (st <= 0) continue;
            g.fillStyle = 'rgba(196,212,228,' + (A * st / 5).toFixed(3) + ')'; g.fillRect(sx, yy - Math.round(cam.y / 2) * 2, 4, 2); } } });
      // drips falling from the dark above every few seconds (Caleb 20:5x: no stalactites drawn in front)
      if (hk) { dripT -= dt; if (dripT <= 0) { dripT = 2 + Math.random() * 3; const x = cam.x + 20 + Math.random() * (v.w - 40); drops.push({ x, y: cam.y - 4, vy: 60 }); } }
      for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d.vy += 600 * dt; d.y += d.vy * dt; const hit = solidAt(d.x, d.y) || WD.isWaterAt(d.x, d.y);
        if (hit || d.y > cam.y + v.h + 200) { if (hit) { plink(d.x, d.y, cam); if (RW.fx.spawn) for (let k = 0; k < 3; k++) RW.fx.spawn({ x: d.x, y: d.y - 2, vx: (Math.random() - 0.5) * 50, vy: -30 - Math.random() * 40, life: 0.3, color: '#bcd8f0', size: 1 }); } drops.splice(i, 1); continue; }
        g.fillStyle = 'rgba(190,220,250,0.85)'; g.fillRect(Math.round(d.x - cam.x), Math.round(d.y - cam.y), 1, 2); }
    } catch (e) { g.globalAlpha = 1; }
    return r; };
  // a new world: forget the mist of the last one
  const bPre = RW.v3fine && RW.v3fine.preRoughen; if (bPre) RW.v3fine.preRoughen = function () { puffs.clear(); drops.length = 0; return bPre.apply(this, arguments); };
  RW.v4cavebio = { kind, puffs, drops, caveWall, pixGlow };
})(window.RW);

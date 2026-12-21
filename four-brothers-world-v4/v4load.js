// © 2026 Isaac Flake. All Rights Reserved.
// v4load: loading screens for V4 (Caleb 2026-12-03). A painted pixel scene of Rock World (the open sea on top, the rock
// layers and caves below), a chunky pixel loading bar with your rock rolling along it, and a tip.
//   V4Load.show(kind, { title, sub })   kind: 'page' | 'world' | 'join' | 'travel' | 'respawn'
//   V4Load.set(fraction, text)          moves the bar (0..1) and the line under it
//   V4Load.hide()                       fades out
//   V4Load.paintScene(g, w, h, t, opts) the scene alone (also used behind the title menu)
(function () {
  'use strict';
  const PW = 400, PH = 225, SH = 560;          // the view's own pixels (scaled up to fill the screen); the whole scene is SH tall and the view pans down it
  const rng = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const mix = (a, b, f) => a.map((v, i) => Math.round(v + (b[i] - v) * f));

  // ---------------- the still part of the scene, painted once per seed ----------------
  // night sky 0-58, the sea 58-130, then six rock layers (each ~70 tall, wavy borders that blend), caves and caverns through them
  const LAYERS = [
    { rock: '#4e463e', dark: '#221e1a', glow: '#9fe0ff', moss: '#4a7a3c', alt: '#3e4a5a', alt2: '#6a5038', vine: '#3a6a30' },   // top stone
    { rock: '#5e3a46', dark: '#24141a', glow: '#ff8ab8', moss: '#a8587a', alt: '#7a4a3a', alt2: '#4a3a5e', vine: '#c86a8a' },   // coral
    { rock: '#334a30', dark: '#121c10', glow: '#a8f070', moss: '#4e8a38', alt: '#2a4450', alt2: '#4a4a28', vine: '#4a9a3a' },   // kelp
    { rock: '#58301e', dark: '#1e0e08', glow: '#ffa040', moss: '#a8602c', alt: '#5a2a2a', alt2: '#6a5020', vine: '#c8702c' },   // scald
    { rock: '#625c4c', dark: '#24221a', glow: '#f0ecc0', moss: '#8a8468', alt: '#4a5058', alt2: '#6a5a44', vine: '#9a9478' },   // bone
    { rock: '#2e2442', dark: '#0c0818', glow: '#c090ff', moss: '#6a4ca8', alt: '#1e2e4a', alt2: '#4a2448', vine: '#7a5ac8' },   // void
  ];
  const SEA = 58, FLOOR = 130, LH = 72;
  const RUNES = [['.###.', '#...#', '#.#.#', '..#..', '.###.'], ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'], ['..#..', '.###.', '#.#.#', '..#..', '..#..'], ['###..', '#..#.', '###..', '#..#.', '#...#'], ['.#.#.', '#####', '.#.#.', '#####', '.#.#.'], ['#....', '##...', '#.#..', '#..#.', '#####']];
  let still = null, stillSeed = null, deco = null, bord = null;
  function paintStill(seed) {
    const r = rng(seed), c = document.createElement('canvas'); c.width = PW; c.height = SH; const g = c.getContext('2d');
    const img = g.createImageData(PW, SH), D = img.data, put = (x, y, col) => { const q = (y * PW + x) * 4; D[q] = col[0]; D[q + 1] = col[1]; D[q + 2] = col[2]; D[q + 3] = 255; };
    const N = 128, grid = []; for (let i = 0; i < N * N; i++) grid.push(r());
    const nz = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, a = (i, j) => grid[((j & 127) * N + (i & 127))]; const sm = (t) => t * t * (3 - 2 * t);
      return a(xi, yi) * (1 - sm(u)) * (1 - sm(v)) + a(xi + 1, yi) * sm(u) * (1 - sm(v)) + a(xi, yi + 1) * (1 - sm(u)) * sm(v) + a(xi + 1, yi + 1) * sm(u) * sm(v); };
    const hs = (x, y, k) => { let h = (x * 374761393 + y * 668265263 + k * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    // wavy layer borders (each its own roll of hills), and the sea floor
    bord = []; for (let j = 0; j <= 6; j++) { const row = []; for (let x = 0; x < PW; x++) row.push(FLOOR + j * LH + (j ? (nz(x / 46 + j * 9, j * 3) - 0.5) * 30 + (nz(x / 11, j * 7 + 2) - 0.5) * 8 : (nz(x / 30, 1) - 0.5) * 10 + (nz(x / 7, 4) - 0.5) * 3)); bord.push(row); }
    const layerAt = (x, y) => { let j = 0; const d = (hs(x, y, 3) - 0.5) * 7; for (let k = 1; k < 6; k++) if (y + d >= bord[k][x]) j = k; return j; };
    const open = new Uint8Array(PW * SH);
    deco = { crystals: [], lamps: [], kelp: [], fish: [], wreck: null, runes: [], motes: [] };
    for (let y = 0; y < SH; y++) for (let x = 0; x < PW; x++) {
      let col;
      if (y < SEA) { const f = y / SEA; col = mix(hex('#060a1c'), hex('#2a2244'), Math.pow(f, 1.4)); if (f > 0.75) col = mix(col, hex('#4a3a5a'), (f - 0.75) * 2);       // night sky
        if (hs(x, y, 1) > 0.993) col = hs(x, y, 2) > 0.5 ? [220, 230, 255] : [150, 160, 200]; }                                                                  // stars
      else if (y < bord[0][x]) { const f = (y - SEA) / (FLOOR - SEA); col = mix(hex('#0e3048'), hex('#020810'), Math.pow(f, 0.8)); }                               // the sea, dark
      else {
        const j = layerAt(x, y), L = LAYERS[j], depth = (y - FLOOR) / (SH - FLOOR);
        const cave = nz(x / 62, y / 21 + j * 4) * 0.74 + nz(x / 16, y / 8) * 0.2 + nz(x / 3, y / 3) * 0.06;
        const lip = y - bord[0][x];
        if (lip > 6 && cave > 0.62) { open[y * PW + x] = 1;
          // the back wall: uneven cobbles, each a mix of the layer's stone and its two other colours, with dark cracks between
          const cx = Math.floor((x + (nz(x / 6, y / 6) - 0.5) * 4) / 5), cy = Math.floor((y + (nz(x / 7 + 9, y / 7) - 0.5) * 4) / 4), h1 = hs(cx, cy, 11), h2 = hs(cx, cy, 12);
          const lx = ((x % 5) + 5) % 5, ly = ((y % 4) + 4) % 4, crack = (hs(x, y, 13) < 0.25 && (lx === 0 || ly === 0));
          let wc = mix(hex(L.rock), h1 < 0.33 ? hex(L.alt) : h1 < 0.6 ? hex(L.alt2) : hex(L.dark), 0.35 + h2 * 0.4);
          wc = mix(wc, [255, 255, 255], ly === 1 && lx > 0 ? 0.05 : 0); if (crack) wc = mix(wc, [0, 0, 0], 0.5);
          const deep = cave - 0.62; col = mix(wc, [3, 3, 8], 0.38 + depth * 0.3 + Math.min(0.25, deep * 1.2)); }
        else {
          const warp = (nz(x / 30, y / 30) - 0.5) * 10, strata = Math.sin((y + warp) / 2.6) > 0.55 ? 0.12 : 0, n = nz(x / 4, y / 3), speck = hs(x, y, 5);
          // the layer's stone, with blobby patches of its other two stones, thin veins and pebbles
          const pa = nz(x / 16 + 40, y / 11), pb = nz(x / 13 + 80, y / 9 + 30), vein = Math.abs(nz(x / 24 + 7, y / 24) - 0.5) < 0.01 && nz(x / 20 + 60, y / 20 + 60) > 0.66 && hs(x, y, 44) > 0.25;
          let base = hex(L.rock); if (pa > 0.7) base = mix(base, hex(L.alt), Math.min(1, (pa - 0.7) * 7)); else if (pb > 0.72) base = mix(base, hex(L.alt2), Math.min(1, (pb - 0.72) * 7));
          const peb = hs(Math.floor(x / 3), Math.floor(y / 2), 41), pl = (x % 3 === 1 && y % 2 === 0 && peb > 0.8);
          col = mix(base, hex(L.dark), 0.15 + n * 0.42 + strata + (speck > 0.97 ? 0.25 : 0) - (pl ? 0.12 : 0));
          if (vein) col = mix(col, hex(L.glow), 0.22);
          if (speck < 0.012) col = mix(col, hex(L.glow), 0.35);                                                     // little ore flecks
          const nb = j + 1 < 6 ? bord[j + 1][x] - y : 99; if (nb < 5) col = mix(col, hex(LAYERS[j + 1].dark), (5 - nb) / 10);   // the border shades into the next layer
        }
        col = mix(col, [2, 2, 6], Math.min(0.92, 0.3 + depth * 0.6));                                             // darker going down
      }
      put(x, y, col);
    }
    // cave rims: lit tops, shaded undersides; moss on floors near the top
    for (let y = FLOOR; y < SH - 1; y++) for (let x = 1; x < PW - 1; x++) {
      if (open[y * PW + x]) continue; const q = (y * PW + x) * 4, k = (m) => { D[q] = Math.min(255, D[q] * m); D[q + 1] = Math.min(255, D[q + 1] * m); D[q + 2] = Math.min(255, D[q + 2] * m); };
      if (open[(y - 1) * PW + x]) { k(1.6); const j = layerAt(x, y); if (hs(x, y, 8) < 0.7 - (y - FLOOR) / 900) { const mc = mix(hex(LAYERS[j].moss), [4, 4, 8], Math.min(0.8, (y - FLOOR) / 520)); D[q] = mc[0]; D[q + 1] = mc[1]; D[q + 2] = mc[2]; } }
      else if (open[(y - 2) * PW + x]) k(1.2);
      else if (open[(y + 1) * PW + x] || open[y * PW + x - 1] || open[y * PW + x + 1]) k(0.55);
    }
    // cave details: stalactites, stalagmites, hanging vines and roots, puddles, little mushrooms
    const setC = (x, y, col, a) => { if (x < 0 || x >= PW || y < 0 || y >= SH) return; const q = (y * PW + x) * 4, f = a == null ? 1 : a; D[q] = D[q] + (col[0] - D[q]) * f; D[q + 1] = D[q + 1] + (col[1] - D[q + 1]) * f; D[q + 2] = D[q + 2] + (col[2] - D[q + 2]) * f; };
    const shade = (col, y) => mix(col, [2, 2, 6], Math.min(0.88, 0.28 + (y - FLOOR) / (SH - FLOOR) * 0.6));
    deco.shrooms = [];
    for (let y = FLOOR + 8; y < SH - 2; y++) for (let x = 2; x < PW - 2; x++) {
      const o0 = open[y * PW + x]; if (!o0) continue; const L = LAYERS[layerAt(x, y)];
      if (!open[(y - 1) * PW + x]) {                                                         // ceiling above this open cell
        const h = hs(x, y, 21);
        if (h < 0.06) { const len = 3 + Math.floor(hs(x, y, 22) * 7); for (let i = 0; i < len && open[(y + i) * PW + x]; i++) { setC(x, y + i, shade(mix(hex(L.rock), hex(L.alt2), 0.3), y + i)); if (i < len / 2) { setC(x - 1, y + i, shade(hex(L.dark), y + i)); setC(x + 1, y + i, shade(hex(L.rock), y + i)); } } }
        else if (h < 0.13 && y < FLOOR + LH * 3.2) { const len = 4 + Math.floor(hs(x, y, 23) * 12); for (let i = 0; i < len && open[(y + i) * PW + x]; i++) setC(x + Math.round(Math.sin(i / 3 + x) * 0.6), y + i, shade(hex(L.vine), y + i), 0.9 - i / len * 0.4); }
      }
      if (!open[(y + 1) * PW + x]) {                                                         // floor below this open cell
        const h = hs(x, y, 31);
        if (h < 0.04) { const len = 2 + Math.floor(hs(x, y, 32) * 5); for (let i = 0; i < len && open[(y - i) * PW + x]; i++) { setC(x, y - i, shade(mix(hex(L.rock), hex(L.alt), 0.3), y - i)); if (i < len / 2) setC(x + 1, y - i, shade(hex(L.dark), y - i)); } }
        else if (h < 0.07) deco.shrooms.push({ x, y, c: L.glow, k: hs(x, y, 33) });
        if (nz(x / 9, y / 4 + 50) > 0.72) { for (let i = 0; i < 2 && open[(y - i) * PW + x]; i++) setC(x, y - i, shade([40, 110, 160], y), i ? 0.45 : 0.65); if (hs(x, y, 34) < 0.2) setC(x, y - 1, shade([170, 230, 255], y), 0.6); }   // puddles
      }
    }
    // the sea floor's top edge: sand and kelp roots
    for (let x = 0; x < PW; x++) { const y = Math.ceil(bord[0][x]); if (y < SH) put(x, y, mix(hex('#6a6048'), [10, 10, 16], 0.35)); }
    g.putImageData(img, 0, 0);
    // animated things
    for (let k = 0; k < 4000 && deco.crystals.length < 90; k++) { const x = 2 + Math.floor(r() * (PW - 4)), y = FLOOR + 8 + Math.floor(r() * (SH - FLOOR - 12));
      if (open[y * PW + x] && !open[(y + 1) * PW + x] && r() < 0.5) deco.crystals.push({ x, y, c: LAYERS[layerAt(x, y + 1)].glow, p: r() * 6, h: 2 + Math.floor(r() * 3) }); }
    for (let k = 0; k < 3000 && deco.runes.length < 16; k++) { const x = 4 + Math.floor(r() * (PW - 10)), y = FLOOR + 14 + Math.floor(r() * (SH - FLOOR - 24)); let ok = true;
      for (let dy = -1; dy < 6 && ok; dy++) for (let dx = -1; dx < 6 && ok; dx++) if (open[(y + dy) * PW + x + dx]) ok = false;
      let near = false; for (let dy = -6; dy < 12 && !near; dy++) for (let dx = -6; dx < 12; dx++) if (open[(y + dy) * PW + x + dx]) { near = true; break; }
      if (ok && near && !deco.runes.some((q) => Math.abs(q.x - x) < 30 && Math.abs(q.y - y) < 20)) deco.runes.push({ x, y, g: RUNES[Math.floor(r() * RUNES.length)], c: LAYERS[layerAt(x, y)].glow, p: r() * 6 }); }
    for (let k = 0; k < 4000 && deco.motes.length < 70; k++) { const x = Math.floor(r() * PW), y = FLOOR + 8 + Math.floor(r() * (SH - FLOOR - 10)); if (open[y * PW + x]) deco.motes.push({ x, y, c: LAYERS[layerAt(x, y)].glow, p: r() * 100, v: 2 + r() * 4 }); }
    let lampAt = null; for (let k = 0; k < 2000 && !lampAt; k++) { const x = 100 + Math.floor(r() * 200), y = FLOOR + 10 + Math.floor(r() * 30); if (open[y * PW + x] && open[(y + 6) * PW + x] && open[y * PW + x - 16] && open[y * PW + x + 16]) lampAt = [x, y]; }
    if (lampAt) for (let k = 0; k < 7; k++) deco.lamps.push({ x: lampAt[0] - 15 + k * 5, y: lampAt[1] + (k % 2), p: r() * 6 });
    for (let k = 0; k < 18; k++) { const x = Math.floor(r() * PW); deco.kelp.push({ x, b: Math.floor(bord[0][x]), h: 8 + Math.floor(r() * 20), p: r() * 6 }); }
    for (let k = 0; k < 8; k++) deco.fish.push({ x: r() * PW, y: SEA + 12 + r() * 50, v: (r() < 0.5 ? -1 : 1) * (4 + r() * 8), s: 1 + Math.floor(r() * 2) });
    const wx = 40 + Math.floor(r() * (PW - 120)); deco.wreck = { x: wx, y: Math.floor(bord[0][wx + 18]) };
    still = c; stillSeed = seed;
  }

  // ---------------- one frame of the scene ----------------
  // opts: seed, pan (0 top .. 1 bottom; default: slowly down and back up over ~70 s), lift (move the view up a little)
  function paintScene(g, w, h, t, opts) {
    opts = opts || {}; const seed = opts.seed || 7; if (stillSeed !== seed) paintStill(seed);
    const pan = opts.pan != null ? opts.pan : 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / 70), vy = Math.round((SH - PH) * pan);
    const s = Math.max(w / PW, h / PH), ox = (w - PW * s) / 2, oy = (h - PH * s) / 2 - (opts.lift || 0) * s;
    g.save(); g.imageSmoothingEnabled = false; g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.translate(Math.round(ox), Math.round(oy)); g.scale(s, s);
    g.beginPath(); g.rect(0, 0, PW, PH); g.clip(); g.translate(0, -vy);
    g.drawImage(still, 0, 0);
    const vis = (y, m) => y > vy - (m || 10) && y < vy + PH + (m || 10);
    const px = (x, y, c, a) => { g.globalAlpha = a == null ? 1 : a; g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), 1, 1); };
    if (vis(SEA / 2, 60)) {
      // aurora: soft ribbons of green, teal and pink
      for (let band = 0; band < 3; band++) { const col = ['#58f0a8', '#4ad8e8', '#e070c8'][band];
        for (let x = 0; x < PW; x += 2) { const y = 10 + band * 7 + Math.sin(x / 31 + t * 0.35 + band) * 6 + Math.sin(x / 13 - t * 0.6 + band * 2) * 2, hgt = 8 + Math.sin(x / 19 + t * 0.5 + band) * 4;
          const a = (0.1 + 0.08 * Math.sin(x / 23 + t * 0.8 + band * 1.7)) * (band === 2 ? 0.6 : 1); g.globalAlpha = Math.max(0, a); g.fillStyle = col; g.fillRect(x, Math.round(y), 2, Math.round(hgt)); g.globalAlpha = Math.max(0, a * 1.6); g.fillRect(x, Math.round(y + hgt) - 1, 2, 1); } }
      // the moon
      g.globalAlpha = 1; g.fillStyle = '#e8ecf8'; g.fillRect(318, 20, 8, 8); g.fillRect(317, 21, 10, 6); g.fillStyle = '#c4c8dc'; g.fillRect(320, 22, 2, 2); g.fillRect(323, 25, 2, 1);
      // the sea surface, moonlight on it, light rays going down
      for (let x = 0; x < PW; x++) { const y = SEA + Math.round(Math.sin(x / 9 + t * 1.6) * 1.2 + Math.sin(x / 4 - t * 2.3) * 0.6); px(x, y, '#8ab8d8', 0.8); px(x, y + 1, '#3a7aa0', 0.5);
        if (Math.abs(x - 322) < 24 && (x * 7 + Math.floor(t * 6)) % 5 === 0) px(x, y + 1 + (x % 3), '#e8f4ff', 0.6); }
      g.globalAlpha = 0.05; g.fillStyle = '#c8f0ff'; for (let k = 0; k < 6; k++) { const x0 = ((k * 71 + t * 4) % (PW + 40)) - 20; g.beginPath(); g.moveTo(x0, SEA + 2); g.lineTo(x0 + 10, SEA + 2); g.lineTo(x0 + 34, FLOOR + 4); g.lineTo(x0 + 16, FLOOR + 4); g.fill(); }
    }
    if (vis(FLOOR - 30, 50)) {
      const W = deco.wreck; g.globalAlpha = 1; g.fillStyle = '#140c0a'; g.fillRect(W.x, W.y - 4, 36, 5); g.fillRect(W.x + 4, W.y - 7, 26, 3); g.fillRect(W.x + 15, W.y - 24, 2, 17); g.fillStyle = '#1e1410'; g.fillRect(W.x + 17, W.y - 22, 8, 6);
      deco.kelp.forEach((k) => { for (let i = 0; i < k.h; i++) px(k.x + Math.round(Math.sin(t * 1.3 + k.p + i / 4) * (i / k.h) * 2.5), k.b - 1 - i, i % 3 ? '#1c4a26' : '#2a6234', 0.9); });
      deco.fish.forEach((f) => { const x = ((f.x + t * f.v) % (PW + 20) + PW + 20) % (PW + 20) - 10, y = f.y + Math.sin(t + f.x) * 2; g.globalAlpha = 0.8; g.fillStyle = '#020a12'; g.fillRect(Math.round(x), Math.round(y), 3 * f.s, f.s + 1); g.fillRect(Math.round(x) + (f.v > 0 ? -f.s : 3 * f.s), Math.round(y) - 1, f.s, f.s + 3); });
      for (let k = 0; k < 24; k++) { const bx = (k * 37) % PW, by = FLOOR - ((t * (8 + k % 5) + k * 19) % (FLOOR - SEA)); px(bx + Math.sin(t * 2 + k) * 1.5, by, '#a8d8f0', 0.35); }
    }
    // glowing runes in the rock
    deco.runes.forEach((q) => { if (!vis(q.y)) return; const a = 0.35 + 0.35 * Math.sin(t * 0.9 + q.p); g.globalAlpha = a * 0.25; g.fillStyle = q.c; g.fillRect(q.x - 2, q.y - 2, 9, 9);
      g.globalAlpha = a; q.g.forEach((row, yy) => [...row].forEach((ch, xx) => { if (ch === '#') g.fillRect(q.x + xx, q.y + yy, 1, 1); })); });
    // crystals and lamps
    deco.crystals.forEach((c) => { if (!vis(c.y)) return; const a = 0.55 + 0.45 * Math.sin(t * 2 + c.p); g.globalAlpha = 0.16 * a; g.fillStyle = c.c; g.fillRect(c.x - 3, c.y - c.h - 2, 7, c.h + 4); g.globalAlpha = 0.9; g.fillRect(c.x, c.y - c.h + 1, 1, c.h); g.globalAlpha = a; g.fillStyle = '#ffffff'; g.fillRect(c.x, c.y - c.h + 1, 1, 1); });
    (deco.shrooms || []).forEach((m) => { if (!vis(m.y)) return; const a = 0.6 + 0.4 * Math.sin(t * 1.5 + m.k * 9); g.globalAlpha = 0.18 * a; g.fillStyle = m.c; g.fillRect(m.x - 2, m.y - 4, 5, 4); g.globalAlpha = 0.9; g.fillStyle = '#d8ccb8'; g.fillRect(m.x, m.y - 1, 1, 1); g.fillStyle = m.c; g.fillRect(m.x - 1, m.y - 2, 3, 1); g.globalAlpha = a; g.fillRect(m.x, m.y - 3, 1, 1); });
    deco.lamps.forEach((l) => { const a = 0.7 + 0.3 * Math.sin(t * 3 + l.p); g.globalAlpha = 0.22 * a; g.fillStyle = '#ffc860'; g.fillRect(l.x - 4, l.y - 4, 9, 9); g.globalAlpha = 1; g.fillStyle = '#ffe0a0'; g.fillRect(l.x, l.y, 2, 2); g.fillStyle = '#3a2e24'; g.fillRect(l.x, l.y - 5, 1, 5); });
    // floating light motes drifting up through the caves
    deco.motes.forEach((m) => { const y = m.y - ((t * m.v + m.p) % 40), x = m.x + Math.sin(t * 0.7 + m.p) * 3; if (!vis(y)) return; const a = Math.sin(((t * m.v + m.p) % 40) / 40 * Math.PI); g.globalAlpha = a * 0.25; g.fillStyle = m.c; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); g.globalAlpha = a * 0.9; g.fillRect(Math.round(x), Math.round(y), 1, 1); });
    g.restore(); g.save(); g.globalAlpha = 1;
    const vg = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.7)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
    g.restore();
  }

  // ---------------- Stalagmere: the hanging town, for behind the title menu ----------------
  // the houses hang on chains from the cave roof, joined by sagging rope bridges; townsfolk walk the bridges
  let town = null;
  function paintTownStill(seed) {
    const r = rng(seed + 101), c = document.createElement('canvas'); c.width = PW; c.height = PH; const g = c.getContext('2d');
    const img = g.createImageData(PW, PH), D = img.data;
    const N = 128, grid = []; for (let i = 0; i < N * N; i++) grid.push(r());
    const nz = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, a = (i, j) => grid[((j & 127) * N + (i & 127))]; const sm = (t) => t * t * (3 - 2 * t);
      return a(xi, yi) * (1 - sm(u)) * (1 - sm(v)) + a(xi + 1, yi) * sm(u) * (1 - sm(v)) + a(xi, yi + 1) * (1 - sm(u)) * sm(v) + a(xi + 1, yi + 1) * sm(u) * sm(v); };
    const hs = (x, y, k) => { let h = (x * 374761393 + y * 668265263 + k * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const L = LAYERS[0];
    // the cavern: an oval of open space; rock all round it
    const roofAt = (x) => 14 + Math.sin(x / 37) * 5 + (nz(x / 9, 3) - 0.5) * 6, wallL = (y) => 18 + (nz(2, y / 14) - 0.5) * 22 + Math.pow(Math.max(0, (y - 120) / 105), 2) * 60, wallR = (y) => PW - 18 - (nz(5, y / 14) - 0.5) * 22 - Math.pow(Math.max(0, (y - 120) / 105), 2) * 60;
    const open = new Uint8Array(PW * PH);
    for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
      const q = (y * PW + x) * 4; let col; const isOpen = y > roofAt(x) && x > wallL(y) && x < wallR(y);
      if (isOpen) { open[y * PW + x] = 1;
        const cx = Math.floor((x + (nz(x / 6, y / 6) - 0.5) * 4) / 6), cy = Math.floor((y + (nz(x / 7 + 9, y / 7) - 0.5) * 4) / 5), h1 = hs(cx, cy, 11), h2 = hs(cx, cy, 12), lx = ((x % 6) + 6) % 6, ly = ((y % 5) + 5) % 5;
        col = mix(hex(L.rock), h1 < 0.33 ? hex(L.alt) : h1 < 0.6 ? hex(L.alt2) : hex(L.dark), 0.3 + h2 * 0.4); if (hs(x, y, 13) < 0.3 && (lx === 0 || ly === 0)) col = mix(col, [0, 0, 0], 0.5);
        const dy = y / PH; col = mix(col, [4, 4, 10], 0.62 + dy * 0.25);                                             // far back wall, dim; darker toward the abyss below
        const glowd = Math.hypot((x - PW / 2) / 1.6, y - 95) / 140; col = mix(col, [70, 52, 30], Math.max(0, 0.22 - glowd * 0.22)); }   // warm light from the town
      else { const n = nz(x / 4, y / 3), pa = nz(x / 16 + 40, y / 11); let base = hex(L.rock); if (pa > 0.7) base = mix(base, hex(L.alt), Math.min(1, (pa - 0.7) * 7));
        col = mix(mix(base, hex(L.dark), 0.25 + n * 0.4), [3, 3, 8], 0.45); }
      D[q] = col[0]; D[q + 1] = col[1]; D[q + 2] = col[2]; D[q + 3] = 255;
    }
    for (let y = 1; y < PH - 1; y++) for (let x = 1; x < PW - 1; x++) { if (open[y * PW + x]) continue; const q = (y * PW + x) * 4, k = (m) => { D[q] *= m; D[q + 1] *= m; D[q + 2] *= m; };
      if (open[(y + 1) * PW + x] || open[y * PW + x + 1] || open[y * PW + x - 1]) k(1.5); else if (open[(y + 2) * PW + x]) k(1.2); }
    // stalactites from the roof
    for (let x = 4; x < PW - 4; x += 1) if (hs(x, 1, 50) < 0.12) { const y0 = Math.floor(roofAt(x)), len = 3 + Math.floor(hs(x, 2, 51) * 14); for (let i = 0; i < len; i++) { const w = Math.max(0, Math.round((1 - i / len) * 2)); for (let dx = -w; dx <= w; dx++) { const q = ((y0 + i) * PW + x + dx) * 4; const cc = mix(hex(L.rock), [3, 3, 8], 0.35 + (dx > 0 ? 0.15 : 0)); D[q] = cc[0]; D[q + 1] = cc[1]; D[q + 2] = cc[2]; } } }
    // a glowing pool far below
    for (let y = 196; y < PH; y++) for (let x2 = 0; x2 < PW; x2++) { if (!open[y * PW + x2]) continue; const d = Math.hypot((x2 - PW / 2) / 3.2, (y - 222) * 1.4) / 40; if (d < 1) { const q = (y * PW + x2) * 4, a = (1 - d) * 0.55, cc = y > 214 + Math.sin(x2 / 6) ? [40, 120, 170] : [30, 80, 120]; D[q] += (cc[0] - D[q]) * a; D[q + 1] += (cc[1] - D[q + 1]) * a; D[q + 2] += (cc[2] - D[q + 2]) * a; } }
    g.putImageData(img, 0, 0);
    // houses
    const houses = []; let x = 34 + Math.floor(r() * 8), forgeAt = 2 + Math.floor(r() * 3);
    while (x < PW - 60) { const two = r() < 0.4, w = 26 + Math.floor(r() * 14) + (two ? 6 : 0), h = two ? 36 + Math.floor(r() * 8) : 18 + Math.floor(r() * 8), top = 92 + Math.floor(r() * 34) - (two ? 14 : 0);
      const forge = houses.length === forgeAt;
      houses.push({ x, w, h, top, two, forge, roof: Math.floor(r() * 3), wall: forge ? '#4a4440' : ['#6a4a30', '#5a4636', '#7a5a3a', '#54402e'][Math.floor(r() * 4)], p: r() * 6, chim: forge || r() < 0.6, cx: 4 + Math.floor(r() * (w - 12)) }); x += w + 12 + Math.floor(r() * 12); }
    const runes = []; for (let k = 0; k < 400 && runes.length < 6; k++) { const rx = Math.floor(r() * PW), ry = 30 + Math.floor(r() * 150); if (!open[ry * PW + rx] && open[ry * PW + Math.min(PW - 1, rx + 8)] !== open[ry * PW + Math.max(0, rx - 8)]) runes.push({ x: rx, y: ry, g: RUNES[Math.floor(r() * RUNES.length)], p: r() * 6 }); }
    const motes = []; for (let k = 0; k < 60; k++) motes.push({ x: 40 + r() * (PW - 80), y: 40 + r() * 170, p: r() * 100, v: 2 + r() * 3, c: r() < 0.7 ? '#ffd890' : '#9fe0ff' });
    const folk = []; for (let k = 0; k < houses.length - 1; k++) if (r() < 0.8) folk.push({ b: k, s: r(), v: (0.05 + r() * 0.06) * (r() < 0.5 ? -1 : 1), c: ['#8a8278', '#7a6e64', '#9a9088', '#6a6460'][Math.floor(r() * 4)] });
    town = { still: c, seed, houses, runes, motes, folk, roofAt };
  }
  function paintTown(g, w, h, t, opts) {
    opts = opts || {}; const seed = opts.seed || 7; if (!town || town.seed !== seed) paintTownStill(seed);
    const s = Math.max(w / PW, h / PH), ox = (w - PW * s) / 2, oy = (h - PH * s) / 2;
    g.save(); g.imageSmoothingEnabled = false; g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.translate(Math.round(ox), Math.round(oy)); g.scale(s, s);
    g.drawImage(town.still, 0, 0);
    const R = (x, y, ww, hh, c, a) => { g.globalAlpha = a == null ? 1 : a; g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), ww, hh); };
    // where each house is this frame (a gentle sway on its chains)
    const H = town.houses.map((hz) => { const sw = Math.sin(t * 0.8 + hz.p) * 0.8; return Object.assign({}, hz, { X: hz.x + sw, porch: hz.top + hz.h }); });
    // chains
    H.forEach((hz) => { [hz.X + 4, hz.X + hz.w - 5].forEach((cx, i) => { const y0 = town.roofAt(cx), sx = hz.x + (i ? hz.w - 5 : 4); for (let y = y0; y < hz.top - 6; y += 2) { const f = (y - y0) / (hz.top - y0); R(sx + (cx - sx) * f, y, 1, 1, '#2e2a26'); if (Math.floor(y / 2) % 2) R(sx + (cx - sx) * f + 1, y, 1, 1, '#4a4440'); } }); });
    // bridges between neighbouring porches: sagging rope with planks
    const bridge = (a, b, f) => { const x0 = a.X + a.w, y0 = a.porch, x1 = b.X, y1 = b.porch, x = x0 + (x1 - x0) * f; return [x, y0 + (y1 - y0) * f + Math.sin(f * Math.PI) * (6 + Math.sin(t * 0.9 + a.p) * 1)]; };
    for (let k = 0; k < H.length - 1; k++) { const a = H[k], b = H[k + 1];
      for (let f = 0; f <= 1; f += 0.02) { const [x, y] = bridge(a, b, f); R(x, y - 5, 1, 1, '#6a5a44', 0.8); if (Math.round(f * 50) % 3 === 0) { R(x, y, 2, 1, '#5a3e26'); R(x, y + 1, 2, 1, '#2a1c12'); R(x, y - 4, 1, 4, '#4a3a2a', 0.6); } } }
    // houses: plank (or stone) walls, a pointed roof, chimney, lit windows and a door; the forge glows orange
    H.forEach((hz) => { const x = Math.round(hz.X), y = hz.top, ww = hz.w, hh = hz.h;
      R(x - 2, y + hh, ww + 4, 2, '#3a2818'); R(x - 2, y + hh + 2, ww + 4, 1, '#1a120a');                                          // porch floor
      R(x, y, ww, hh, hz.wall); for (let yy = y + 3; yy < y + hh; yy += 4) R(x, yy, ww, 1, '#000', 0.25); if (hz.forge) for (let yy = y + 1; yy < y + hh; yy += 4) for (let xx = x + ((yy >> 2) % 2) * 3; xx < x + ww; xx += 6) R(xx, yy, 1, 3, '#000', 0.3);
      R(x + ww - 2, y, 2, hh, '#000', 0.25); if (hz.two) { R(x - 1, y + Math.floor(hh / 2), ww + 2, 2, '#3a2818'); }
      if (hz.chim) { R(x + hz.cx, y - 12, 4, 10, hz.forge ? '#3a3430' : '#4a3a30'); R(x + hz.cx - 1, y - 13, 6, 2, '#2a2420'); }
      const rc = ['#3a2a3a', '#2a3440', '#40302a'][hz.roof]; for (let i = 0; i < 9; i++) R(x - 3 + i, y - i, ww + 6 - 2 * i, 1, i % 3 === 2 ? '#000' : rc, i % 3 === 2 ? 0.4 : 1);
      const fl = 0.75 + 0.25 * Math.sin(t * 6 + hz.p) * Math.sin(t * 2.3 + hz.p * 2), wc = hz.forge ? '#ff9a40' : '#ffd890';
      const rows = hz.two ? [y + 5, y + Math.floor(hh / 2) + 5] : [y + 5];
      rows.forEach((wy) => [x + 4, x + ww - 11].forEach((wx) => { R(wx - 3, wy - 3, 13, 12, wc, 0.1 * fl); R(wx, wy, 7, 6, wc, fl); R(wx + 3, wy, 1, 6, '#3a2818'); R(wx, wy + 3, 7, 1, '#3a2818'); }));
      R(x + Math.floor(ww / 2) - 3, y + hh - 11, 6, 11, '#2a1a10'); R(x + Math.floor(ww / 2) + 1, y + hh - 6, 1, 1, '#c8a060');
      if (hz.forge) { R(x - 6, y - 6, ww + 12, hh + 12, '#ff7a20', 0.06 * fl); R(x + Math.floor(ww / 2) - 3, y + hh - 11, 6, 11, '#ff8a30', 0.5 * fl); }
      R(x + ww / 2, y + hh + 3, 1, 4, '#3a2e24'); R(x + ww / 2 - 1, y + hh + 7, 3, 3, '#ffd080', fl); R(x + ww / 2 - 5, y + hh + 3, 11, 11, '#ffc060', 0.08 * fl);
      // chimney smoke: puffs drifting up and to one side, fading
      if (hz.chim) for (let k = 0; k < 7; k++) { const a = ((t * 0.35 + k / 7 + hz.p) % 1), sx = x + hz.cx + 2 + Math.sin(a * 5 + hz.p) * 2 + a * 10, sy = y - 14 - a * 34, sz = 2 + Math.round(a * 4); R(sx - sz / 2, sy - sz / 2, sz, sz, hz.forge ? '#6a5a50' : '#5a5450', 0.35 * (1 - a)); } });
    // townsfolk walking the bridges
    town.folk.forEach((p) => { const a = H[p.b], b = H[p.b + 1]; let f = (p.s + t * p.v) % 2; if (f < 0) f += 2; const dir = f < 1 ? Math.sign(p.v) : -Math.sign(p.v); f = f < 1 ? f : 2 - f; f = 0.05 + f * 0.9; if (p.v < 0) f = 1 - f;
      const [x, y] = bridge(a, b, f), bob = Math.abs(Math.sin(t * 8 + p.s * 9)) * 0.8;
      R(x - 2, y - 6 - bob, 5, 5, p.c); R(x - 1, y - 7 - bob, 3, 1, p.c); R(x - 2, y - 2 - bob, 5, 1, '#000', 0.3); R(x + (dir > 0 ? 1 : -1), y - 5 - bob, 1, 1, '#101010'); });
    // runes on the walls and light motes
    town.runes.forEach((q) => { const a = 0.35 + 0.35 * Math.sin(t * 0.9 + q.p); g.globalAlpha = a * 0.25; g.fillStyle = '#9fe0ff'; g.fillRect(q.x - 2, q.y - 2, 9, 9); g.globalAlpha = a; q.g.forEach((row, yy) => [...row].forEach((ch, xx) => { if (ch === '#') g.fillRect(q.x + xx, q.y + yy, 1, 1); })); });
    town.motes.forEach((m) => { const k = (t * m.v + m.p) % 50, y = m.y - k, x = m.x + Math.sin(t * 0.7 + m.p) * 3, a = Math.sin(k / 50 * Math.PI); g.globalAlpha = a * 0.22; g.fillStyle = m.c; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); g.globalAlpha = a * 0.85; g.fillRect(Math.round(x), Math.round(y), 1, 1); });
    g.restore(); g.save(); const vg = g.createRadialGradient(w / 2, h * 0.42, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.75)'); g.fillStyle = vg; g.fillRect(0, 0, w, h); g.restore();
  }

  // ---------------- the screen ----------------
  const TIPS = [
    'Hold right click and drag to build a straight line.',
    'Double-tap S on a long slope to curl up and roll.',
    'Climbing Claws let you cling to walls. Make them at the forge.',
    'The sea is above you. Dig up and you will hit water.',
    'Place a block over a soft one to swap it in one go.',
    'Hammers shape blocks into slopes, halves and stairs.',
    'Each layer down is darker. Bring light.',
    'Waystones take you across the world once you have woken them.',
    'Press B to mine 3 by 3.',
    'Ores glitter in the dark.',
    // lore: quiet, old, and from the townsfolk
    'The deeper you dig, the quieter the stone gets.',
    'Some nights the sea above goes still, and the caves hold their breath.',
    'Nobody has come back from the Void with the same shadow.',
    'The first rocks hung their homes on chains so the floods could pass beneath.',
    'The runes in the walls were old before Stalagmere was built.',
    'They say the sea was once the sky, and the sky was once stone.',
    'Gneiss says: never lick a glowing crystal. Twice.',
    'Slagg says the forge is hungry. Feed it bars, not fingers.',
    'Cubert has been "about to tidy" since the last flood.',
  ];
  const KIND = { page: 'Getting the game ready', world: 'Making your world', join: "Joining your friend's world", travel: 'Travelling', respawn: 'Coming back' };
  let el = null, cv = null, g = null, raf = 0, shown = false, frac = 0, shownFrac = 0, line = '', t0 = 0, tip = 0, kind = 'world', heroFrames = null, opts = {};
  function build() {
    if (el) return;
    const st = document.createElement('style'); st.textContent = `
#v4load{position:fixed;inset:0;z-index:9999;background:#05060c;display:none;opacity:0;transition:opacity .35s;font-family:'Press Start 2P','VT323',monospace;color:#f4ecdc;user-select:none}
#v4load.on{display:block;opacity:1}
#v4load canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
/* (this site, Caleb 2026-12-21 16:12) the screen keeps moving even while the world is being carved: these animations run
   on the browser's own compositor, so they don't stop when the game is busy */
#v4load > canvas:first-child{will-change:transform;transform-origin:50% 60%;animation:v4lpan 16s ease-in-out infinite alternate}
@keyframes v4lpan{0%{transform:scale(1.05) translate(-1.6%,-1.2%)}50%{transform:scale(1.1) translate(1.2%,0.6%)}100%{transform:scale(1.14) translate(-0.6%,1.4%)}}
#v4load .v4l-motes{position:absolute;left:-50%;top:-50%;width:200%;height:200%;pointer-events:none;will-change:transform;opacity:.55;
  background-image:radial-gradient(circle,rgba(255,240,200,.55) 0 1.5px,transparent 2px),radial-gradient(circle,rgba(170,220,255,.4) 0 1px,transparent 1.5px),radial-gradient(circle,rgba(255,255,255,.3) 0 1px,transparent 1.5px);
  background-size:173px 211px,97px 131px,251px 167px;background-position:0 0,40px 60px,90px 20px;animation:v4lmote 38s linear infinite}
#v4load .v4l-motes.b{opacity:.35;background-size:311px 263px,149px 191px,223px 277px;animation:v4lmote2 61s linear infinite}
@keyframes v4lmote{from{transform:translate(0,0)}to{transform:translate(-173px,-422px)}}
@keyframes v4lmote2{from{transform:translate(0,0)}to{transform:translate(311px,-526px)}}
#v4load .v4l-title{animation:v4lglow 3.2s ease-in-out infinite alternate}
@keyframes v4lglow{from{opacity:.82}to{opacity:1}}
#v4load .v4l-box{position:absolute;left:50%;bottom:5%;transform:translateX(-50%);width:min(440px,84vw);text-align:center;padding:10px 16px 8px;background:rgba(4,4,10,.66);box-shadow:0 0 0 3px #000,0 0 0 5px #2a2636}
#v4load .v4l-title{font-size:clamp(16px,2.6vw,26px);text-shadow:3px 3px 0 #000,0 0 18px rgba(120,200,255,.35);margin-bottom:6px;letter-spacing:1px}
#v4load .v4l-sub{font-size:9px;color:#bfe6ff;text-shadow:2px 2px 0 #000;margin-bottom:12px}
#v4load .v4l-line{font-family:'VT323',monospace;font-size:18px;color:#dcd0bc;text-shadow:2px 2px 0 #000;margin-top:4px;min-height:18px}
#v4load .v4l-tip{font-family:'VT323',monospace;font-size:18px;color:#ffe8a0;text-shadow:2px 2px 0 #000;margin-top:2px}
`; document.head.appendChild(st);
    el = document.createElement('div'); el.id = 'v4load';
    el.innerHTML = '<canvas></canvas><div class="v4l-motes"></div><div class="v4l-motes b"></div><div class="v4l-box"><div class="v4l-title"></div><div class="v4l-sub"></div><canvas class="v4l-bar" style="position:relative;width:100%;height:52px;display:block"></canvas><div class="v4l-line"></div><div class="v4l-tip"></div></div>';
    document.body.appendChild(el); cv = el.querySelector('canvas'); g = cv.getContext('2d');
  }
  // your rock: its own running frames when the game is up, else a plain painted boulder
  function hero() {
    try { const A = window.RW && RW.art, P = RW.player; if (A && A.dressed && P) { const fr = A.dressed('rock', P.look || A.defaultLook('rock'), P.armor || {}); if (fr && fr[8]) return [8, 9, 10, 11].map((i) => fr[i][0]); } } catch (e) { /* fall back */ }
    const c = document.createElement('canvas'); c.width = c.height = 16; const h = c.getContext('2d');
    const rows = ['....bbbbbb......', '..bbmmmmmmbb....', '.bmmllmmmmmmb...', '.bmlllmmmmmmmb..', 'bmmllmmmmmmmmb..', 'bmmmmmmewmmmmb..', 'bmmmmmmeemmmmmb.', 'bmmmmmmmmmmmmdb.', 'bmmmmmmmmmmmddb.', '.bmmmmmmmmmdddb.', '.bdmmmmmmmdddb..', '..bddddddddbb...', '...bbbbbbbb.....'];
    const P = { b: '#1a1410', m: '#8a8278', l: '#b8b0a4', d: '#5a544c', e: '#101010', w: '#ffffff' };
    rows.forEach((row, y) => [...row].forEach((ch, x) => { if (P[ch]) { h.fillStyle = P[ch]; h.fillRect(x, y + 2, 1, 1); } })); return [c];
  }
  function drawBar(t) {
    const bc = el.querySelector('.v4l-bar'), W = Math.round(bc.clientWidth), H = 52; if (bc.width !== W) { bc.width = W; bc.height = H; }
    const b = bc.getContext('2d'); b.imageSmoothingEnabled = false; b.clearRect(0, 0, W, H);
    const y0 = 26, bh = 18, x0 = 4, bw = W - 8, k = 3;   // a chunky stepped frame (3 px pixels)
    b.fillStyle = '#000'; b.fillRect(x0 + k, y0, bw - 2 * k, bh); b.fillRect(x0, y0 + k, bw, bh - 2 * k);
    b.fillStyle = '#2a2430'; b.fillRect(x0 + 2 * k, y0 + k, bw - 4 * k, bh - 2 * k); b.fillRect(x0 + k, y0 + 2 * k, bw - 2 * k, bh - 4 * k);
    const fw = Math.round((bw - 4 * k) * shownFrac);
    if (fw > 0) { const gr = b.createLinearGradient(0, y0 + k, 0, y0 + bh - k); gr.addColorStop(0, '#9fe8ff'); gr.addColorStop(0.45, '#3fa8d8'); gr.addColorStop(1, '#1a5a88'); b.fillStyle = gr; b.fillRect(x0 + 2 * k, y0 + k + 3, fw, bh - 2 * k - 3);
      b.fillStyle = 'rgba(255,255,255,.5)'; for (let x = 0; x < fw; x += 12) b.fillRect(x0 + 2 * k + x + ((t * 20) % 12 | 0), y0 + k + 3, 4, 3); }
    // the rock rolling along the top of the bar
    if (!heroFrames) heroFrames = hero();
    const f = heroFrames[Math.floor(t * 10) % heroFrames.length], sc = 2, hx = x0 + 2 * k + fw, hy = y0 - 1;
    b.save(); b.translate(hx, hy - (f.height * sc) / 2 + 4); if (heroFrames.length === 1) b.rotate(t * 6); b.drawImage(f, -f.width * sc / 2, -f.height * sc / 2, f.width * sc, f.height * sc); b.restore();
    b.fillStyle = 'rgba(200,180,150,.6)'; for (let i = 0; i < 4; i++) { const a = (t * 3 + i * 0.25) % 1; b.fillRect(hx - 10 - a * 18, hy + 2 - a * 6, 3, 3); }
  }
  function loop() {
    if (!shown) return; const t = (performance.now() - t0) / 1000;
    const w = Math.ceil(innerWidth / 2), h = Math.ceil(innerHeight / 2); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }   // half size: it's pixel art, and cheaper
    paintScene(g, cv.width, cv.height, t, { seed: opts.seed || 7 });
    if (holdTo) { const k = Math.min(1, (performance.now() - holdFrom) / Math.max(1, holdTo - holdFrom)); frac = Math.max(frac, holdF + (1 - holdF) * k * k * (3 - 2 * k)); }   /* (this site) the bar fills smoothly through the minimum time */
    shownFrac += (frac - shownFrac) * 0.18; if (Math.abs(frac - shownFrac) < 0.002) shownFrac = frac;
    drawBar(t); if (Math.floor(t / 6) !== tip) { tip = Math.floor(t / 6); el.querySelector('.v4l-tip').textContent = TIPS[(tipStart + tip) % TIPS.length]; }
    raf = requestAnimationFrame(loop);
  }
  let tipStart = 0, hiding = false, holdTo = 0, holdFrom = 0, holdF = 0, holdTimer = 0;
  // (this site, Caleb 2026-12-21 16:12) loading takes a little time: a loading screen stays up at least this long (seconds)
  const MIN = { page: 2.5, world: 5, join: 4, travel: 2, respawn: 2 };
  const V4Load = window.V4Load = {
    show(k, o) { build(); hiding = false; holdTo = 0; clearTimeout(holdTimer); const pre = document.getElementById('v4pre'); if (pre) pre.remove(); opts = o || {}; kind = k || 'world'; frac = 0; shownFrac = 0; heroFrames = null; t0 = performance.now(); tip = 0; tipStart = Math.floor(Math.random() * TIPS.length);
      el.querySelector('.v4l-title').textContent = opts.title || V4Load.name;
      el.querySelector('.v4l-sub').textContent = opts.sub || KIND[kind] || '';
      el.querySelector('.v4l-line').textContent = ''; el.querySelector('.v4l-tip').textContent = TIPS[tipStart];
      el.style.transition = 'none'; el.classList.add('on'); el.style.opacity = 1; void el.offsetWidth; el.style.transition = '';
      if (!shown) { shown = true; raf = requestAnimationFrame(loop); } },
    set(f, text) { if (!el) return; frac = Math.max(frac, Math.min(1, f)); if (text != null) el.querySelector('.v4l-line').textContent = text; },
    hide() { if (!el || !shown) return; const left = (MIN[kind] || 2) * 1000 - (performance.now() - t0); if (left > 60) { if (!holdTo) { holdFrom = performance.now(); holdTo = holdFrom + left; holdF = frac; clearTimeout(holdTimer); holdTimer = setTimeout(() => { holdTo = 0; V4Load.hide(); }, left); } return; } holdTo = 0; frac = 1; hiding = true; setTimeout(() => { el.style.opacity = 0; setTimeout(() => { shown = false; hiding = false; cancelAnimationFrame(raf); el.classList.remove('on'); }, 360); }, 180); },
    get shown() { return shown; },
    get covering() { return shown && !hiding; },
    paintScene,
    paintTown,
    name: 'Stalagmere',
  };
})();

// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere (this site, Caleb 2026-12-22): "redo it". The Abyssal Aegis's new picture, his pick: "the molten rock shield but more lava".
//  It is modelled as a height map (how far every spot sticks out), lit from the top left, then cut down to a few flat colours,
//  so it is real pixel art with a real shape. RW.v4aegisArt.draw(4, beat 0..1, face 1/-1, hot, size, how full of lava 0..1) gives a picture.
(function (RW) {
  'use strict';
  const W = 76, H = 88, CX = 38, CY = 44, SQ = 0.84, TAU = Math.PI * 2;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v), hs = (a, b) => { const v = Math.sin(a * 12.9898 + (b || 0) * 78.233) * 43758.5453; return v - Math.floor(v); }, mix = (a, b, t) => a + (b - a) * t, sm = (a, b, v) => { const t = cl((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const RAMP = { iron: ['#07050c', '#130e20', '#211838', '#372a56', '#58447f', '#9076c0'], slate: ['#040307', '#0b0812', '#130e1f', '#1d162e', '#2a2140', '#44366a'], stone: ['#0c0717', '#1b1130', '#2d1c4c', '#452b70', '#66459a', '#9a78d2'], bone: ['#17100f', '#3c2e28', '#6c5a49', '#a08c70', '#cebe9e', '#f4ecd8'], horn: ['#0a0709', '#1d1518', '#33262a', '#51403f', '#7c6a60', '#b6a58e'], lavaRock: ['#0a0509', '#1a0c14', '#2c1522', '#432236', '#63364e', '#8c5670'] };
  // how far inside a closed shape a spot is (minus = outside)
  const poly = (pts) => { const P = pts.concat(pts.slice(1, -1).reverse().map(([x, y]) => [-x, y])); return (x, y) => { let d = 1e9, ins = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, ay] = P[j], [bx, by] = P[i], dx = bx - ax, dy = by - ay, t = cl(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); d = Math.min(d, Math.hypot(x - ax - dx * t, y - ay - dy * t)); if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) ins = !ins; } return ins ? d : -d; }; };
  // a tapering bent limb (horns, spikes, teeth): how far inside, along a line of points
  const limb = (pts, r0, r1) => (x, y) => { let b = -1e9; const n = pts.length - 1; for (let i = 0; i < n; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax, dy = by - ay, t = cl(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); b = Math.max(b, mix(r0, r1, (i + t) / n) - Math.hypot(x - ax - dx * t, y - ay - dy * t)); } return b; };
  const seg = (pts) => (x, y) => { let d = 1e9; for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax, dy = by - ay, t = cl(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); d = Math.min(d, Math.hypot(x - ax - dx * t, y - ay - dy * t)); } return d; };
  const S = {};
  // ---------------- 4: molten rock (Caleb 12:56: his pick, "but more lava"): a slab of purple stone split open from the middle. A pool of lava
  // with crust floating on it, wide cracks and thin ones, lava running down and dripping off the bottom, stone spikes all round ----------------
  { const slab = poly([[0, -30], [9, -31], [17, -23], [18, -11], [20, 0], [17, 12], [11, 24], [0, 32]]), spk = [[0, -28, 0, -42, 4.6], [10, -28, 17, -39, 4], [17, -17, 28, -25, 4], [19, -3, 31, -5, 4.2], [17, 11, 28, 17, 3.8], [10, 23, 17, 33, 3.8], [0, 29, 0, 43, 4.8]].map(([ax, ay, bx, by, r]) => limb([[ax, ay], [bx, by]], r, 0.2));
    // [points, width at the middle, width at its end]
    const LV = [[[[0, -3], [-4, -11], [1, -18], [-2, -30]], 4, 1.5], [[[0, -3], [8, -8], [11, -15], [19, -18]], 3.8, 1.3], [[[0, -3], [-9, -3], [-13, -9], [-20, -10]], 3.6, 1.3], [[[0, -3], [7, 5], [4, 13], [10, 24]], 4.2, 2], [[[0, -3], [-6, 8], [-12, 12], [-16, 17]], 3.8, 1.6], [[[-4, 6], [-3, 15], [1, 22], [-1, 33]], 3.2, 2.2], [[[7, 5], [13, 3], [21, 6]], 2.6, 1.2],
      [[[1, -18], [6, -22], [8, -31]], 1.6, 0.7], [[[-4, -11], [-10, -17], [-12, -26]], 1.7, 0.7], [[[-12, 12], [-9, 19], [-10, 26]], 1.5, 0.8], [[[11, -15], [15, -9], [20, -6]], 1.3, 0.6], [[[4, 13], [11, 13], [17, 14]], 1.4, 0.7], [[[-13, -9], [-14, -1], [-20, 3]], 1.3, 0.6]].map(([p, a, z]) => limb(p, a, z));
    const seeds = []; for (let i = 0; i < 22; i++) seeds.push([(hs(i, 1) - 0.5) * 42, (hs(i, 2) - 0.5) * 66]);
    S[4] = { at(x, y, b) { const X = Math.abs(x), d = slab(x, y), ang = Math.atan2(y + 3, x); let sp = -1e9; spk.forEach((q) => { sp = Math.max(sp, q(X, y)); });
        if (d < 0) { // drips hanging off the bottom, where the cracks run out
          for (const [dx, y0, len, ph] of [[-15, 15, 8, 0.1], [-9.5, 23, 12, 0.6], [10.5, 23, 13, 0.3], [16.5, 12, 7, 0.8]]) { const l = len * (0.5 + 0.5 * Math.sin((b * 0.5 + ph) * TAU) ** 2), Y = y - y0; if (Y > -1 && Y < l && Math.abs(x - dx) < (Y > l - 3 ? 1.7 : 1.1)) return { h: 0, m: 'stone', glow: Y > l - 2.4 ? '#ffd050' : Math.abs(x - dx) < 0.6 ? '#ffb030' : '#e8480e' }; }
          return sp > 0 ? { h: 3 + 3 * Math.sqrt(sp), m: 'stone', near: -d + 0.4 } : null; }
        const core = Math.hypot(x * 1.08, y + 3), pool = 8.6 + 1.5 * Math.sin(ang * 3 + 1) + 0.9 * Math.sin(ang * 7) + b * 1.1; let v = -1e9; LV.forEach((q) => { v = Math.max(v, q(x, y) + (hs(Math.floor(x / 2), Math.floor(y / 2) + 9) - 0.5) * 0.5); }); v += b * 0.45; const inn = Math.max(v, (pool - core) * 0.62);
        if (inn > 0) { // hottest deep inside, darker at its edges, with slow swirls and black crust floating on the pool
          const crust = core < pool && core > 3.4 && Math.sin(x * 0.9 + Math.sin(y * 0.6 + b * 2) * 1.6) + Math.sin(y * 1.05 - b * 2.4 + x * 0.35) > 1.28; if (crust) return { h: 2, m: 'stone', glow: hs(Math.floor(x), Math.floor(y)) > 0.55 ? '#5a140c' : '#360a0c' };
          const t = inn / 3.4 + (Math.sin(x * 0.7 + y * 0.35 - b * 4) + Math.sin(y * 0.55 + b * 5)) * 0.1; return { h: 0, m: 'stone', glow: t > 1.35 && core < 6.5 ? '#fff4c0' : t > 0.95 ? '#ffd050' : t > 0.6 ? '#ff9a24' : t > 0.3 ? '#f4600f' : '#c43408' }; }
        if (inn > -1) return { h: 0, m: 'stone', glow: '#4a0c10' };
        let a1 = 1e9, id = 0; seeds.forEach(([px, py], i) => { const q = Math.hypot(x - px, y - py); if (q < a1) { a1 = q; id = i; } }); const tx = (hs(id, 5) - 0.5) * 0.7, ty = (hs(id, 6) - 0.5) * 0.7;
        return { h: 5 + 2.4 * Math.sqrt(cl(d / 6, 0, 1)) + tx * (x - seeds[id][0]) + ty * (y - seeds[id][1]) + 1.5 * sm(0, 3, -inn - 1), m: 'stone', near: (-inn - 1) * 1.5 }; } }; }
  // z: how big (1 = 76 x 88). fill: how full of lava it is (1 = full); above that line the lava has cooled to black crust
  const COLD = { '#fff4c0': '#6a2814', '#ffd050': '#52200f', '#ffb030': '#52200f', '#ff9a24': '#3c160e', '#f4600f': '#2a100c', '#e8480e': '#2a100c', '#c43408': '#1c0a0c', '#4a0c10': '#12070c' };
  function draw(st, beat, face, hot, z, fill) { z = z || 1; const line = fill == null || fill >= 1 ? -1 : Math.round(88 * z * (0.95 - 0.9 * fill)); const W = Math.round(76 * z), H = Math.round(88 * z), CX = W / 2 - 0.5 * (z !== 1), CY = H / 2 - 0.5 * (z !== 1), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), D = im.data, s = S[st], M = new Array(W * H).fill(null), side = Math.max(2, Math.round((s.side || 5) * z));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) M[y * W + x] = s.at((x - CX) * face / SQ / z, (y - CY) / z, beat, hot);
    const put = (x, y, col) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const k = (y * W + x) * 4, q = typeof col === 'string' ? rgb(col) : col; D[k] = q[0]; D[k + 1] = q[1]; D[k + 2] = q[2]; D[k + 3] = 255; }, at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? null : M[y * W + x]);
    // its thick side, behind it
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = at(x, y); if (!q || q.thin) continue; for (let k = 1; k <= side; k++) { const X = x - face * k; if (!at(X, y)) put(X, y, k === side ? '#040307' : k === 1 ? '#2e2148' : k < 4 ? '#17102a' : '#0c0816'); } }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = at(x, y); if (!q || q.thin) continue; const cold = y < line + Math.round(Math.sin(x * 0.7 + beat * 6.28) * 1.2); if (q.glow) { put(x, y, cold ? COLD[q.glow] || q.glow : line > 0 && y < line + 2 && q.glow !== '#4a0c10' ? '#fff4c0' : q.glow); continue; }
      const hh = (X, Y, d) => { const r = at(X, Y); return r && !r.thin ? (r.glow === '#000000' ? d : r.h) : d - 3.2; }, dx = (hh(x + 1, y, q.h) - hh(x - 1, y, q.h)) / 2, dy = (hh(x, y + 1, q.h) - hh(x, y - 1, q.h)) / 2, n = Math.hypot(dx, dy, 1.25), l = (dx * 0.52 + dy * 0.68 + 1.25 * 0.5) / n;   // light from the top left, whichever way it faces
      const edge = !at(x - 1, y) || !at(x + 1, y) || !at(x, y - 1) || !at(x, y + 1), R = RAMP[q.m]; let v = cl(Math.floor((l + 0.32) * 4.3 + (hs(x, y) - 0.5) * 0.35), 0, 5); if (edge) v = l > 0.62 ? 4 : 0; let col = rgb(R[v]);
      if (hot && q.m !== 'bone') col = [Math.min(255, col[0] * 1.5 + 46), col[1] * 0.85 + 10, col[2] * 0.45];   /* red-hot stone in the dash */ if (!cold && q.near != null && q.near < 3.6) { const w = (1 - q.near / 3.6) * (0.4 + 0.35 * beat); col = [mix(col[0], 214, w), mix(col[1], 62, w), mix(col[2], 26, w)]; } put(x, y, col); }
    g.putImageData(im, 0, 0); c.ctx = g; c.__noHD = true; return c; }
  RW.v4aegisArt = { draw, W, H };
})(window.RW = window.RW || {});

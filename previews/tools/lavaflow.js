// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere previews (this site, Caleb 2026-12-22 21:27): lava that looks like lava. A dark crust in plates with fire in the gaps, drifting on slow thick currents.
// LAVA.at(u, v, heat) -> colour index 0-9; LAVA.C the colours. The textures are painted once and repeat.
(function (root) {
  'use strict';
  const TW = 256, TH = 128, cl = (v, a, b) => (v < a ? a : v > b ? b : v), hs = (a, b) => { const v = Math.sin(a * 12.9898 + (b || 0) * 78.233 + 4.1) * 43758.5453; return v - Math.floor(v); }, hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const C = ['#1a0504', '#350a06', '#5e1207', '#94200a', '#cc3c0c', '#f0660f', '#ff9420', '#ffc248', '#ffe796', '#fffbe6'].map(hex), gap = new Float32Array(TW * TH), soft = new Float32Array(TW * TH), md = (a, n) => ((a % n) + n) % n;
  const CS = 16, GX = TW / CS, GY = TH / CS; for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { let a = 99, b = 99; const cx = Math.floor(x / CS), cy = Math.floor(y / CS); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const gx = md(cx + i, GX), gy = md(cy + j, GY), px = (cx + i + 0.15 + 0.7 * hs(gx + gy * 57, 1)) * CS, py = (cy + j + 0.15 + 0.7 * hs(gx + gy * 57, 2)) * CS, d = Math.hypot(px - x, py - y); if (d < a) { b = a; a = d; } else if (d < b) b = d; } gap[y * TW + x] = b - a; let s = 0; [[8, 0.5], [16, 0.32], [32, 0.18]].forEach(([n, w], k) => { const fx = x / TW * n * 2, fy = y / TH * n, i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, U = u * u * (3 - 2 * u), Q = v * v * (3 - 2 * v), h = (p, q) => hs(md(p, n * 2) + md(q, n) * 131, 7 + k); s += w * ((h(i, j) * (1 - U) + h(i + 1, j) * U) * (1 - Q) + (h(i, j + 1) * (1 - U) + h(i + 1, j + 1) * U) * Q); }); soft[y * TW + x] = s; }
  const S = (t, u, v) => t[(Math.floor(v) & (TH - 1)) * TW + (Math.floor(u) & (TW - 1))];
  // heat 0 = mostly cooled over, 1 = white hot
  const at = (u, v, heat) => { const w = S(soft, u * 0.5 + 40, v * 0.5) - 0.5, g = S(gap, u + w * 26, v + w * 20), s = S(soft, u * 1.3 + 9, v * 1.3 + 77); const crust = cl(g / (3 + 7 * (1 - heat)), 0, 1); return cl(7.4 + heat * 1.6 - crust * (6.4 - 5.2 * heat) + (s - 0.5) * 3.4, 0, 9); };
  // falling lava: long smooth streaks, a dark skin that tears into flakes, a hot heart. n = how far from the middle (0-1), heat 0-1
  const fall = (u, v, n, heat) => { const a = S(soft, u * 1.1 + 20, v * 0.2) - 0.5, b = S(soft, u * 2.3 + 90, v * 0.42 + 31) - 0.5, k = S(soft, u * 1.5 + 5, v * 0.5 + 60 + a * 10); return cl(3.9 + heat * 2.3 + a * 5.4 + b * 2.6 - 2.9 * n ** 3 - cl((k - 0.55) * 22, 0, 1) * (2.9 - heat * 1.1), 0, 8.4); };
  // lying lava: dark plates pulled long by the current, thin fire between them
  const lie = (u, v, heat) => { const w = S(soft, u * 0.5 + 40, v * 0.5) - 0.5, g = S(gap, u * 0.55 + w * 30, v + w * 16), s = S(soft, u * 1.1 + 9, v * 1.4 + 77) - 0.5, c = cl(g / (2.2 + 3.4 * (1 - heat)), 0, 1); return cl(6.9 + heat * 1.3 - c * (5.6 - 2.7 * heat) + s * 3.2, 0, 9); };
  root.LAVA = { fall, lie, at, C, S, soft, gap, TW, TH };
})(window);

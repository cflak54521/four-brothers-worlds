// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere previews (this site, Caleb 2026-12-22 17:05): the closed king's helm worn by the hero, turned to the right, flat shading. draw(scale, blink) -> {w, h, d}; the chin's middle is at (w/2, h-1)
(function (root) {
  'use strict';
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)], M = ['#0d0a16', '#1b1628', '#2d2542', '#463a66', '#7a68a8'].map(hex), V = ['#1a0838', '#3a1478', '#6428c0', '#9a50f4', '#c898ff', '#ffffff'].map(hex);
  function draw(s) { const w = Math.round(30 * s) + 4, h = Math.round(33 * s) + 3, d = new Uint8ClampedArray(w * h * 4), cx = w / 2, by = h - 1, put = (x, y, c) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= w || y >= h) return; const i = (y * w + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; };
    const poly = (Q, c) => { const P = Q.map(([x, y]) => [cx + x * s, by - y * s]); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let ins = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, ay] = P[i], [bx, by2] = P[j]; if ((ay > y + 0.5) !== (by2 > y + 0.5) && x + 0.5 < (bx - ax) * (y + 0.5 - ay) / (by2 - ay) + ax) ins = !ins; } if (ins) put(x, y, c); } }, ln = (ax, ay, bx, by2, c) => { const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by2 - ay)) * s) || 1; for (let k = 0; k <= n; k++) put(cx + (ax + (bx - ax) * k / n) * s, by - (ay + (by2 - ay) * k / n) * s, c); };
    // the spikes of the crown: light side, dark side
    [[-9, -13, 25], [-5, -6.5, 29], [0, 0, 32], [5, 6.5, 29], [9, 12.5, 25]].forEach(([a, t, y]) => { poly([[a - 2, 16], [t, y], [a, 16]], M[4]); poly([[a, 16], [t, y], [a + 2, 16]], V[2]); });
    // the fin at the back, and a small one in front
    poly([[-8, 17], [-15, 21], [-12.6, 14], [-14.5, 11], [-10.5, 8], [-8, 7]], M[3]); poly([[-8, 13], [-12.6, 14], [-14.5, 11], [-10.5, 8], [-8, 7]], M[2]);
    // the helm itself, the front plates past the nose ridge darker
    poly([[-10, 17], [-10.5, 8], [-7, 2], [2, 0], [7, 1.5], [10.5, 7], [10.5, 17]], M[2]); poly([[-10, 17], [-10.5, 8], [-7, 2], [-5, 2], [-7.4, 8], [-7, 17]], M[3]); poly([[4.4, 17], [4.4, 1], [7, 1.5], [10.5, 7], [10.5, 17]], M[1]); poly([[3, 17], [2.6, 8], [3.6, 0.6], [5, 0.6], [5.2, 8], [5, 17]], M[4]);
    // band, with its bright line
    poly([[-11, 19.5], [4, 18], [11.4, 19.5], [11.4, 16], [4, 14.6], [-11, 16]], M[3]); ln(-10.4, 16, 4, 14.8, V[4]); ln(4, 14.8, 11, 16, V[3]);
    // eyes
    poly([[-5.6, 13], [2.6, 10.6], [2.6, 8], [-3, 9]], M[0]); poly([[5.4, 10.6], [10.6, 13], [10.6, 10.4], [5.4, 8]], M[0]); ln(-4, 11.4, 1.8, 9.6, V[5]); ln(-4.6, 12.2, -2, 11.6, V[4]); ln(6, 9.6, 9.6, 11.2, V[5]);
    // breathing slits
    [-3.4, -1, 1.2].forEach((x) => ln(x, 6, x + 0.2, 3.4, M[0])); [6.6, 8.4].forEach((x) => ln(x, 6, x, 4, M[0]));
    // the red heart
    const H = Math.max(1, Math.round(1.5 * s)), hx = Math.round(cx + 3.9 * s), hy = Math.round(by - 17.4 * s), red = ['#ff8a9c', '#e83050', '#980f2c'].map(hex); for (let y = -H - 1; y <= H + 1; y++) for (let x = -H - 1; x <= H + 1; x++) { const q = y < 0 ? Math.min(Math.hypot(x - H * 0.55, y + H * 0.3), Math.hypot(x + H * 0.55, y + H * 0.3)) < H * 0.85 : Math.abs(x) + y * 0.95 < H + 0.7; if (q) put(hx + x, hy + y, red[x + y < -H * 0.6 ? 0 : x > H * 0.4 || y > H * 0.6 ? 2 : 1]); }
    const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] === 255, E = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x + 1, y) || on(x - 1, y) || on(x, y + 1) || on(x, y - 1))) E.push([x, y]); E.forEach(([x, y]) => { const i = (y * w + x) * 4; d[i] = 3; d[i + 1] = 2; d[i + 2] = 7; d[i + 3] = 254; }); return { w, h, d }; }
  const G = { draw }; if (typeof module !== 'undefined') module.exports = G; else root.KINGHELM = G;
})(typeof window !== 'undefined' ? window : globalThis);

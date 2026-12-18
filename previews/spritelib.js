// © 2026 Isaac Flake. All Rights Reserved.
// Small pixel-sprite library for the weapon previews: Terraria-style items with coloured outlines.
window.SL = (() => {
  const toh = (a) => '#' + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mixc = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const ramp = (c) => [mixc(c, [255, 255, 255], 0.5), mixc(c, [255, 255, 255], 0.18), c, mixc(c, [0, 0, 0], 0.4)];
  // abyssal palettes: dark violet metal, bioluminescent teal, pale abyss bone, black-blue depths, a deep red heart
  const PAL = {
    MT: [[150, 140, 210], [100, 90, 168], [64, 54, 120], [34, 28, 70]],
    AB: [[210, 255, 248], [100, 236, 220], [40, 160, 172], [18, 88, 108]],
    DK: [[84, 80, 120], [54, 50, 86], [34, 30, 58], [16, 14, 30]],
    BN: [[244, 240, 226], [206, 200, 180], [156, 150, 128], [100, 96, 82]],
    BL: [[236, 240, 255], [190, 196, 236], [134, 136, 196], [84, 84, 140]],
    SV: [[214, 220, 240], [150, 158, 196], [98, 102, 146], [58, 58, 96]],
    WD: [[120, 96, 110], [88, 66, 84], [60, 42, 60], [36, 24, 38]],
    HR: [[255, 150, 160], [210, 40, 70], [140, 16, 44], [70, 6, 24]],
  };
  function sprite(n, draw) {
    const N = n, G = new Array(N * N).fill(null);
    const P = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < N && y < N && c) G[y * N + x] = c; };
    const at = (x, y) => (x >= 0 && y >= 0 && x < N && y < N ? G[y * N + x] : null);
    const dpx = (x, y, k) => { if (k === 0) return [x, y]; const a = Math.abs(k), s = Math.sign(k), h = Math.ceil(a / 2), l = Math.floor(a / 2); return a % 2 ? [x + s * h, y + s * (h - 1)] : [x + s * l, y + s * l]; };
    const diag = (bx, by, len, wFn, cFn) => { for (let u = 0; u < len; u++) { const w = wFn(u); for (let k = -w; k <= w; k++) { const [x, y] = dpx(bx + u, by - u, k); P(x, y, cFn(u, k, w)); } } };
    const rect = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, typeof c === 'function' ? c(i, j) : c); };
    const disc = (cx, cy, r, pal) => { for (let y = -Math.ceil(r); y <= r; y++) for (let x = -Math.ceil(r); x <= r; x++) { const d = Math.hypot(x, y); if (d > r + 0.3) continue; P(cx + x, cy + y, pal[d > r - 0.8 ? 3 : x + y < -r * 0.5 ? 0 : x + y < r * 0.3 ? 1 : 2]); } };
    const line = (x0, y0, x1, y1, c) => { const n2 = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n2; i++) P(x0 + (x1 - x0) * i / n2, y0 + (y1 - y0) * i / n2, typeof c === 'function' ? c(i / n2) : c); };
    // a thick stroke along a list of points, shaded light on its upper-left side
    const stroke = (pts, w, pal) => { for (let i = 0; i + 1 < pts.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n2 = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2)); for (let j = 0; j <= n2; j++) { const x = x0 + (x1 - x0) * j / n2, y = y0 + (y1 - y0) * j / n2, ww = typeof w === 'function' ? w((i + j / n2) / (pts.length - 1)) : w;
      for (let dy = -ww; dy <= ww; dy += 0.5) for (let dx = -ww; dx <= ww; dx += 0.5) { if (dx * dx + dy * dy > ww * ww) continue; const l = (-dx - dy) / Math.max(0.5, ww); P(x + dx, y + dy, pal[l > 0.55 ? 0 : l > -0.1 ? 1 : l > -0.7 ? 2 : 3]); } } } };
    const glow = (x, y, c) => { P(x, y, c[0]); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { if (!at(x + a, y + b)) return; P(x + a, y + b, c[1]); }); };
    // an animal heart: a lopsided muscular body with its point down-left, the aorta arching up and over to the right, the pulmonary
    // trunk and veins as stubs on top, coronary vessels running across, wet highlights
    // a tiny hand-placed heart for small sprites (scale under 0.7): body, aorta, a blue vessel, a glint
    const SMALL = ['.aa.b', 'RRaRb', 'RhRRR', 'RRRRd', '.RRd.', '..d..'];
    const heart = (cx, cy, s) => { s = s || 1; const H = PAL.HR;
      if (s < 0.7) { const C = { a: [200, 60, 90], b: [100, 84, 170], R: H[1], h: H[0], d: H[3] }; SMALL.forEach((row, j) => [...row].forEach((ch, i) => { if (C[ch]) P(cx - 2 + i, cy - 3 + j, C[ch]); })); P(cx - 1, cy + 1, H[2]); P(cx + 1, cy, H[2]); return; }
      const rot = -0.45, ca = Math.cos(rot), sa = Math.sin(rot);
      for (let y = -6 * s; y <= 7 * s; y++) for (let x = -6 * s; x <= 6 * s; x++) { const X = (x * ca - y * sa) / s, Y = (x * sa + y * ca) / s;
        const rx = 4.4 - Math.max(0, Y) * 0.62 + (X > 0 ? 0.7 : 0) + Math.max(0, -Y) * 0.1, ry = 5.4, q = (X / rx) ** 2 + ((Y - 0.6) / ry) ** 2; if (q > 1) continue;
        const l = -x * 0.5 - y * 0.6 + (1 - q) * 3; P(cx + x, cy + y, l > 4.6 ? H[0] : l > 1.6 ? H[1] : l > -1.4 ? H[2] : H[3]); }
      // vessels on top
      const V = [[200, 70, 100], [150, 40, 70], [100, 24, 50], [60, 12, 30]], B = [[150, 130, 200], [100, 84, 160], [70, 56, 120], [40, 30, 80]];
      stroke([[cx - 0.5 * s, cy - 4 * s], [cx - 0.5 * s, cy - 6.5 * s], [cx + 1.5 * s, cy - 7.5 * s], [cx + 3.2 * s, cy - 6.5 * s], [cx + 3.6 * s, cy - 4.5 * s]], 0.9 * s, V);   // the aorta arch
      stroke([[cx - 2.4 * s, cy - 3.4 * s], [cx - 3.4 * s, cy - 6 * s]], 0.8 * s, B);   // pulmonary trunk (bluish)
      stroke([[cx + 2.6 * s, cy - 3 * s], [cx + 4.4 * s, cy - 3.8 * s]], 0.6 * s, B);   // a vein
      // coronary vessels across the surface
      for (let t = 0; t <= 1; t += 0.12 / s) { P(cx - 1 * s + t * 3 * s, cy - 1.5 * s + t * 6 * s - Math.sin(t * 3) * s, [120, 20, 50]); P(cx + 2 * s - t * 4 * s, cy + 0.5 * s + t * 3 * s, [110, 16, 46]); }
      P(cx - 2 * s, cy - 2 * s, [255, 230, 236]); P(cx - 2 * s + 1, cy - 2 * s, [255, 190, 200]); };
    draw({ P, at, diag, rect, disc, line, dpx, stroke, glow, heart, N });
    const out = G.slice();
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (G[y * N + x]) continue; let best = null;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const c = at(x + a, y + b); if (c && (!best || c[0] + c[1] + c[2] < best[0] + best[1] + best[2])) best = c; });
      if (best) out[y * N + x] = mixc(best, [6, 2, 14], 0.66); }
    out.n = N; return out; }
  function canvasOf(px, scale) { const N = px.n, c = document.createElement('canvas'); c.width = N * scale; c.height = N * scale; const g = c.getContext('2d'); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = px[y * N + x]; if (!v) continue; g.fillStyle = toh(v); g.fillRect(x * scale, y * scale, scale, scale); } return c; }
  // show a list of [name, label, sprite] in inventory slots (1x, 2x) and close up
  function show(items, ids, bigScale) {
    items.forEach(([nm, cls, px]) => {
      [[ids[0], 1], [ids[1], 2]].forEach(([id, sc]) => { const s = document.createElement('div'); s.className = 'slot'; if (sc === 2) s.style.width = s.style.height = '116px'; s.append(canvasOf(px, sc)); document.getElementById(id).append(s); });
      const d = document.createElement('div'); d.className = 'c'; d.append(canvasOf(px, bigScale || 5)); d.insertAdjacentHTML('beforeend', '<b>' + nm + '</b>' + cls); document.getElementById(ids[2]).append(d); }); }
  return { sprite, canvasOf, show, PAL, mixc, ramp, toh };
})();

// © 2026 Isaac Flake. All Rights Reserved.
// v4caves (this site, Caleb 2026-12-25 "Yes, build them for new worlds"): the five forests (Giant Mushroom, Weeping, Cherry Blossom, Quiet Plains,
// Lily Lake) inside real caves: low lumpy roofs, thick rock walls that part them into chambers, rock ledges with trees of their own, vines to climb,
// and cracks in the roof where light falls in. Only in worlds made with set 3 (v4grand.js); the halls of older worlds are never touched.
// RW.v4caves(h) is called by hall() in v4grand.js while the world is made. The vines are added here, after every other block.
(function (RW) {
  'use strict';
  const V = RW.v4grand, T = RW.T; if (!V || !T) return; const { addTile, lib } = V, { block, cl } = lib, sm = (a, b, v) => { const q = cl((v - a) / ((b - a) || 1), 0, 1); return q * q * (3 - 2 * q); };
  const VINE = { green: ['Cave Vines', ['#7cb84c', '#487c34', '#b4e070', '#d8f49c']], pink: ['Blossom Vines', ['#e088a8', '#8c4866', '#ffc0d4', '#fff0f4']], gold: ['Golden Vines', ['#c89858', '#7c5c34', '#ffe0a0', '#fff4cc']] };
  Object.keys(VINE).forEach((k) => { const [nm, pal] = VINE[k], key = 'v4c_vine_' + k; addTile({ key, name: nm, solid: false, climb: true, hard: 1, time: 0.2, drop: key, decor: 'v4gp', v4gp: 'weep', pal, sway: 1 }); addTile({ key: 'v4c_vineend_' + k, name: nm, solid: false, climb: true, hard: 1, time: 0.2, drop: key, decor: 'v4gp', v4gp: 'weepend', pal, sway: 1 }); block(key, nm, pal[2], pal[1], 'Vines from a cave roof. You can climb them.'); });
  const KIND = { v4g_glowmoss: 'gold', v4g_cherry_moss: 'pink' };   // the moss of the place decides its vines; the Weeping Forest hangs its own strands of light

  // h: { ctx, t, o, X0, n, fl, ce, lake }. Changes ce (the roof) and gives { solid(x, y), ledges, finish() }
  RW.v4caves = (h) => { const { ctx, t, o, X0, n, fl, ce, lake } = h, { cx, cy, rx, ry, noise, rnd } = ctx, calm = !!o.calm, X1 = X0 + n - 1, base = (x) => lake[x - X0] || fl[x - X0];
    const keep = ctx.falls.map((f) => [f.x, 12]); if (!calm) keep.push([cx, 34]); (o.lakes || []).forEach(([u, half]) => { if (half < 60) keep.push([Math.round(cx + u * rx), half + 4]); });
    const isLake = (x) => !!lake[cl(Math.round(x) - X0, 0, n - 1)], free = (x, r) => keep.every(([k, w]) => Math.abs(k - x) > w + r);
    // the thick walls between the chambers, each with a way through at the bottom
    const necks = []; for (let x = X0 + 38 + Math.floor(rnd() * 14); x < X1 - 34;) { const w = 5 + Math.floor(rnd() * 6); if (free(x, w + 2)) { necks.push({ x, w, h: 9 + Math.floor(rnd() * 4) }); x += 44 + Math.floor(rnd() * 22); } else x += 6; }
    // how high each place is: lumpy, higher in the middle and over a waterfall, low at the walls
    const tall = (x) => { let q = (calm ? 27 : 31) + (noise(x / 30, 131) - 0.5) * 20 + (noise(x / 9, 132) - 0.5) * 9; if (!calm) q += 30 * Math.exp(-(((x - cx) / 30) ** 2)); keep.forEach(([k, w]) => { if (k !== cx || calm) q += 9 * Math.exp(-(((x - k) / (w + 6)) ** 2)); }); necks.forEach((k) => { const d = Math.abs(x - k.x); if (d < k.w + 17) q = Math.min(q, k.h + (q - k.h) * sm(k.w, k.w + 17, d)); }); return q + (noise(x / 3, 133) - 0.5) * 3; };
    for (let x = X0; x <= X1; x++) ce[x - X0] = Math.max(ce[x - X0], Math.min(base(x) - 7, Math.round(base(x) - tall(x))));
    ctx.falls.forEach((f) => { f.y = ce[f.x - X0]; });
    // rock ledges growing out of those walls, moss and trees on top, some with a second one higher up
    const H2 = ry * 2 + 1, rock = new Uint8Array(n * H2), at = (x, y) => (y - cy + ry) * n + x - X0, ledges = [], put = (x, y, v) => { if (x > X0 + 2 && x < X1 - 2 && y > cy - ry && y < cy + ry && (v === 2 || !rock[at(x, y)])) rock[at(x, y)] = v; };
    const ledge = (x0, s, len, up, thick) => { const y0 = Math.round(base(cl(x0 + s * Math.round(len * 0.6), X0 + 6, X1 - 6)) - up), L = { x0: 1e9, x1: -1e9, y: {} };
      for (let k = 0; k <= len; k++) { const x = x0 + s * k; if (x < X0 + 6 || x > X1 - 6 || ctx.falls.some((f) => Math.abs(f.x - x) < 9)) break; const u = k / len, y = y0 + Math.round((noise(x / 7, 134 + up) - 0.5) * 3 + u * u * 1.4), th = Math.max(2, Math.round((thick + 2) * Math.pow(1 - u, 0.7) + 1 + (noise(x / 3, 135) - 0.5) * 2)); if (base(x) - y - th < 7) continue; for (let v = 0; v < th; v++) put(x, y + v, v === 0 ? 2 : 1); if (y - ce[x - X0] > 7) { L.x0 = Math.min(L.x0, x); L.x1 = Math.max(L.x1, x); L.y[x] = y; } }
      if (L.x1 - L.x0 > 5) { L.tip = s > 0 ? L.x1 : L.x0; L.s = s; L.at = (x) => L.y[cl(Math.round(x), L.x0, L.x1)] || y0; ledges.push(L); } };
    necks.forEach((k) => [-1, 1].forEach((s) => { if (rnd() < 0.12) return; const up = 14 + Math.floor(rnd() * 6), len = k.w + 17 + Math.floor(rnd() * 14); if (free(k.x + s * len, calm ? 0 : -8)) ledge(k.x + s * 2, s, len, up, 4 + Math.floor(rnd() * 3)); }));
    [[X0 + 8, 1], [X1 - 8, -1]].forEach(([x, s]) => ledge(x, s, 26 + Math.floor(rnd() * 12), 15 + Math.floor(rnd() * 5), 5));
    // a crack in the roof: light falls through (v4cavebio.js draws it)
    ctx.cave = 1;
    const solid = (x, y) => { const q = x >= X0 && x <= X1 && y >= cy - ry && y <= cy + ry ? rock[at(x, y)] : 0; return q; };
    // vines: from the roof and from under the ledges, and one from each ledge down to the ground, so that you can get up
    const finish = () => { const { set, get } = ctx, kind = KIND[(RW.TILES[t.moss] || {}).key] || 'green', glow = t.teal, id = glow ? t.teal.w : T['v4c_vine_' + kind], end = glow ? t.teal.e : T['v4c_vineend_' + kind], air = (x, y) => get(x, y) === T.air && h.open(x, y);
      const hang = (x, y0, len) => { let k = 0; while (k < len && air(x, y0 + k)) k++; if (k < 2) return 0; for (let i = 0; i < k; i++) set(x, y0 + i, i === k - 1 ? end : id); return k; };
      ledges.forEach((L) => { for (const d of [1, 0, 2, 3]) { const x = L.tip - L.s * d; let y = L.at(x) + 1; if (L.y[x] == null) continue; while (solid(x, y)) y++; let b = y; while (air(x, b)) b++; if (b - y > 3 && b - y < 40 && RW.TILES[get(x, b)].solid) { set(x + L.s * 0, y, id); hang(x, y, b - y - 1); break; } } });
      for (let x = X0 + 8; x < X1 - 8; x++) for (let y = Math.max(cy - ry + 2, ce[x - X0] - 1); y < fl[x - X0] - 5; y++) { if (!air(x, y) || !RW.TILES[get(x, y - 1)].solid || get(x, y - 1) === t.chest || /^v4g_(cap|leaf|calm|gill|shelf)/.test(RW.TILES[get(x, y - 1)].key || '')) continue; const q = rnd(); if (q < 0.13) hang(x, y, 2 + Math.floor(rnd() * rnd() * 11)); } };
    // how far the rock above a place is
    const roofOver = (x, f) => { let y = f - 1; while (y > cy - ry && h.open(x, y)) y--; return y; };
    // the middle of the chamber that is nearest to x (for a big tree)
    const chamber = (x) => { const e = [X0 + 14, ...necks.map((k) => k.x), X1 - 14]; let b = x, bd = 1e9; for (let i = 1; i < e.length; i++) { const m = Math.round((e[i - 1] + e[i]) / 2); if (Math.abs(m - x) < bd && !isLake(m)) { bd = Math.abs(m - x); b = m; } } return b; };
    return { solid, ledges, finish, roofOver, chamber, necks }; };
})(window.RW);

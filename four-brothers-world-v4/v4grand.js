// © 2026 Isaac Flake. All Rights Reserved.
// v4grand (this site, Caleb 2026-12-22): grand biomes. Huge hidden caverns, built from real blocks you can walk on and mine,
// with something giant moving far behind, light, falling things and animals. Only in worlds made since (v4_grand@w<id>).
//  2. Weeping Forest (the Hollow, dry): willows of light with strands you can climb, a glowing moon, deer of light, a colossal stag far behind.
//  1. Giant Mushroom Forest (the Hollow, dry): caps as wide as a house on tall stems, glowing gills, little shelves to climb.
// Big round things are real blocks whose outline is cut into small blocks (a third of a block), so they stay blocky and pixelated.
// The caverns are placed by v4biomes.js (they go first, so they get the room); this file must load after every file that
// adds blocks, so old block numbers stay the same.
(function (RW) {
  'use strict';
  const BIO = RW.v4biomes, F = RW.v3fine, A = RW.art, WD = RW.world, R = RW.register, P = RW.player, T = RW.T, TS = RW.TILE || 16; if (!BIO || !F || !WD || !R) return;
  RW.v4grandOn = () => { const N = RW.net; if (N && N.transport === 'p2p' && !N.isHost && RW.v4grandHost != null) return !!RW.v4grandHost; if (window.__v4grand) return true; const w = RW.v3slots && RW.v3slots.world; return !!(w && RW.store.get('v4_grand@w' + w, 0)); };
  const addTile = (d) => { if (T[d.key] != null) return T[d.key]; const id = RW.TILES.length; RW.TILES.push(Object.assign({}, d, { id })); T[d.key] = id; return id; };
  const addWall = (key, colors, art) => { if (RW.W[key] != null) return RW.W[key]; const id = RW.WALLS.length; RW.WALLS.push({ key, colors, v4art: !!art }); RW.W[key] = id; return id; };
  const block = (key, name, a, b, desc) => R.item({ id: key, name, kind: 'place', place: key, stack: 99, icon: { s: 'block', a, b }, desc });
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v), hs = (a, b) => RW.hash2(a, b, 4177), BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const G = {};   // what each grand biome draws and does: { back(b), life(...) }

  // ---------------- shaped blocks: a cap or a stem is real blocks, but its outline and colours follow its own round shape,
  // one small block (a third of a block) at a time. v3s57.js asks here when it makes the world and when it paints.
  const ART = new Map(), WART = new Map(); let AW = 0;   // block -> what it belongs to (made again with the world each time)
  const NOW = (tx, ty) => ty * AW + tx, CX = (cx) => (cx + 0.5) / 3;   // the middle of a small block, in blocks
  const mem = (q, k, cx, cy) => { const m = q['_' + k] || (q['_' + k] = new Map()), id = cy * 65536 + cx; let c = m.get(id); if (c === undefined) { if (m.size > 6000) m.clear(); c = q[k](cx, cy); m.set(id, c); } return c; };   // each small block is worked out once
  F.artMask = (tx, ty) => { const q = ART.get(NOW(tx, ty)); if (!q || !q.inside) return null; let m = 0; for (let b = 0; b < 9; b++) if (q.inside(tx * 3 + b % 3, ty * 3 + ((b / 3) | 0))) m |= 1 << b; return m; };
  F.artBlock = (id, tx, ty, cx, cy, lx, ly, cw, ch) => { const q = ART.get(NOW(tx, ty)); if (!q || !q.col || q.ids.indexOf(id) < 0) return null; const c = mem(q, 'col', cx, cy), k = lx === cw - 1 || ly === ch - 1 ? 0.9 : 1; return [c[0] * k, c[1] * k, c[2] * k]; };
  F.artWall = (tx, ty, cx, cy, lx, ly, cw, ch) => { const q = WART.get(NOW(tx, ty)); if (!q) return undefined; const c = mem(q, 'wall', cx, cy); if (!c) return 0;
    if ((lx === 0 && !mem(q, 'wall', cx - 1, cy)) || (lx === cw - 1 && !mem(q, 'wall', cx + 1, cy))) return [c[0] * 0.35, c[1] * 0.35, c[2] * 0.35]; const k = lx === cw - 1 || ly === ch - 1 ? 0.93 : 1; return [c[0] * k, c[1] * k, c[2] * k]; };

  // ---------------- small plants (one block each) ----------------
  const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const PLANT = {
    mush(g, p, k) { const x = k ? 4 : 5, h = k ? 6 : 9; px(g, x + 2, 16 - h, 3, h, p[4]); px(g, x + 2, 16 - h, 1, h, p[5]); px(g, x + 4, 16 - h, 1, h, p[3]); const y = 16 - h; px(g, x - 1, y - 2, 9, 3, p[1]); px(g, x, y - 4, 7, 2, p[1]); px(g, x + 1, y - 5, 5, 1, p[1]); px(g, x, y - 4, 3, 2, p[0]); px(g, x + 6, y - 3, 2, 3, p[2]); px(g, x - 1, y + 1, 9, 1, p[6]); px(g, x + 2, y - 3, 1, 1, '#ffffff'); if (!k) { px(g, 1, 12, 1, 4, p[4]); px(g, 0, 11, 3, 1, p[1]); px(g, 0, 12, 3, 1, p[6]); } },
    fern(g, p) { for (let k = 0; k < 6; k++) { const x = 1 + k * 2.6 | 0, h = 5 + ((k * 7) % 7); for (let y = 0; y < h; y++) px(g, x + (y > h - 3 ? (k % 2 ? 1 : -1) : 0), 15 - y, 1, 1, y > h - 2 ? p[0] : y > h / 2 ? p[1] : p[2]); } },
    hang(g, p) { for (let k = 0; k < 4; k++) { const x = 1 + k * 4 + (k % 2), h = 6 + ((k * 5) % 9); for (let y = 0; y < h; y++) px(g, x + (y % 6 < 3 ? 0 : 1), y, 1, 1, y > h - 2 ? '#ffffff' : y > h - 5 ? p[0] : p[1]); } },
  }, plantPic = {};
  const bDecor = A.drawDecor; A.drawDecor = function (g, t, sx, sy, time, stage, wx, wy) { if (t && t.v4gp) { const v = t.sway && wx != null ? (wx * 7 + wy * 3) & 3 : 0, key = t.id * 4 + v; let c = plantPic[key]; if (!c) { c = document.createElement('canvas'); c.width = 18; c.height = 16; PLANT[t.v4gp](c.getContext('2d'), t.pal, t.small, v); plantPic[key] = c; } g.drawImage(c, sx + (t.sway && time ? Math.round(Math.sin(time * 0.9 + wx * 0.35 + wy * 0.16) * 1.4) : 0), sy); return; } return bDecor.apply(this, arguments); };

  // ---------------- the hall itself: a huge rounded cavern with a rolling floor, solid rock all round, and a way in at each end ----------------
  function hall(ctx, t, rockWall) {
    const { set, get, setBg, cx, cy, rx, ry, noise } = ctx, X0 = cx - rx, X1 = cx + rx, n = X1 - X0 + 1, fl = new Int32Array(n), ce = new Int32Array(n), AIR = T.air;
    for (let x = X0; x <= X1; x++) { const u = (x - cx) / (rx * 0.94), half = Math.abs(u) >= 1 ? 0 : Math.pow(1 - u * u, 0.32); ce[x - X0] = Math.round(cy - ry * 0.84 * half + (noise(x / 13, 3) - 0.5) * 9 * half + (noise(x / 4, 8) - 0.5) * 3); fl[x - X0] = Math.round(cy + ry * 0.6 * Math.min(1, half * 1.5) + (noise(x / 24, 5) - 0.5) * 13 * half + (noise(x / 7, 6) - 0.5) * 2); }
    const open = (x, y) => x > X0 + 4 && x < X1 - 4 && y > ce[x - X0] && y < fl[x - X0], air = (x, y) => get(x, y) === AIR;
    // solid all round first, so no sea or lake runs in; then the open hall, its moss, soil and rock
    for (let y = cy - ry; y <= cy + ry; y++) for (let x = X0; x <= X1; x++) { const e = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2, o = open(x, y); if (!o && e > 1) continue;
      const f = fl[x - X0], d = y - f; set(x, y, o ? AIR : d === 0 ? t.moss : d > 0 && d < 5 + noise(x / 6, 11) * 5 ? t.soil : t.rock); setBg(x, y, o || open(x - 1, y) || open(x + 1, y) || open(x, y - 1) || open(x, y + 1) ? 0 : rockWall); }
    // moss on the steep sides too
    for (let x = X0 + 2; x < X1 - 1; x++) for (let y = cy - ry; y <= cy + ry; y++) if (get(x, y) === t.soil && (air(x - 1, y) || air(x + 1, y) || air(x, y - 1))) set(x, y, t.moss);
    // a way in at each end, running out until it meets a dry cave
    [-1, 1].forEach((dir) => { let x = cx + dir * Math.round(rx * 0.86), y = fl[x - X0] - 3, k = 0; for (; k < 90; k++, x += dir) { y += Math.round((noise(k / 9, 40 + dir) - 0.5) * 1.6); if (Math.abs(x - cx) > rx + 3 && air(x + dir * 2, y)) break; if (get(x + dir * 2, y) === T.water || get(x, y - 4) === T.water) break; for (let dy = -2; dy <= 2; dy++) { const g0 = get(x, y + dy); if (g0 === T.water) return; set(x, y + dy, AIR); } } });
    ctx.spots = [[cx, fl[rx] - 2], [cx - Math.round(rx * 0.5), fl[Math.round(rx * 0.5)] - 2], [cx + Math.round(rx * 0.5), fl[Math.round(rx * 1.5)] - 2]]; let sum = 0, k = 0; for (let i = Math.round(rx * 0.3); i < rx * 1.7; i++, k++) sum += fl[i]; ctx.floor = Math.round(sum / k);
    return { X0, X1, n, fl, ce, open, air, near: (x, y) => y * ctx.W + x }; }
  // put a chest down on whatever is below
  const chestAt = (ctx, chest, x, y0) => { let y = y0; const { get, set, cy, ry } = ctx; while (y < cy + ry && !RW.TILES[get(x, y + 1)].solid) y++; if (y < cy + ry && !RW.TILES[get(x, y)].solid) set(x, y, chest); };
  const ramp = (L) => L.map(rgb), hexOf = (c) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join(''), nat = { solid: true, hard: 3, time: 0.6 }, n01 = (x, y, k) => RW.noise2(x, y, 5200 + k), any = (x, y, fn) => { for (let b = 0; b < 9; b++) if (fn(x * 3 + b % 3, y * 3 + ((b / 3) | 0))) return true; return false; };

  // ---------------- painting what is far behind, in big pixels (one = 2 in the world), and drawing it ----------------
  const PW = 480, PH = 330, GY = 268;
  const paper = (w2, h2) => { const c = document.createElement('canvas'); c.width = w2; c.height = h2; const g = c.getContext('2d'), im = g.createImageData(w2, h2), D = im.data; return { c, w: w2, h: h2, dot(x, y, q) { x = Math.round(x); y = Math.round(y); if (this.wrap) x = ((x % w2) + w2) % w2; if (x < 0 || y < 0 || x >= w2 || y >= h2) return; const o = (y * w2 + x) * 4; D[o] = q[0]; D[o + 1] = q[1]; D[o + 2] = q[2]; D[o + 3] = 255; }, done() { g.putImageData(im, 0, 0); return c; } }; };
  const dith = (x, y) => BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5;
  const mist = (SKY, mid, wide) => { const p = paper(64, PH * 2); for (let y = 0; y < PH * 2; y++) for (let x = 0; x < 64; x++) p.dot(x, y, SKY[cl(Math.round(0.4 + 4.4 * Math.exp(-(((y - mid) / wide) ** 2)) + dith(x, y) * 0.8), 0, SKY.length - 1)]); return p.done(); };
  const hills = (p, C, sd, base) => { for (let x = 0; x < PW; x++) { const a = x / PW * Math.PI * 2, y0 = Math.round(base + Math.sin(a * 2 + sd) * 7 + Math.sin(a * 5 + sd * 2) * 4 + Math.sin(a * 13 + sd) * 2); for (let y = y0; y < PH; y++) p.dot(x, y, C[cl(Math.round((y === y0 ? 4 : 2.4 - (y - y0) * 0.05) + dith(x, y) * 0.8), 0, 4)]); if (hs(x, sd) > 0.6) for (let k = 1; k < 4 * hs(x, sd + 1) + 1; k++) p.dot(x, y0 - k, C[4]); } };
  // o: { sky, top, low, rows: [[picture, how fast it moves, its ground line, colour below], ...], between(off) }
  function scenery(g, cam, vw, vh, b, clip, o) {
    const base = (b.floor || b.y + b.ry * 0.6) * TS - cam.y, off = (p) => Math.round(vh * 0.74 + (base - vh * 0.74) * p);
    g.save(); g.beginPath(); clip(g); g.clip(); g.imageSmoothingEnabled = false;
    const y0 = off(0.3) - 236 * 2; for (let x = 0; x < vw; x += 64) g.drawImage(o.sky, x, y0); g.fillStyle = o.top; if (y0 > 0) g.fillRect(0, 0, vw, y0); g.fillStyle = o.low; if (y0 + PH * 2 < vh) g.fillRect(0, y0 + PH * 2, vw, vh); if (o.first) o.first(off);
    o.rows.forEach(([c, p, gy, col], i) => { if (i === 1 && o.between) o.between(off); const y = off(p) - gy * 2, w2 = PW * 2; let x = -Math.round(cam.x * p) % w2; g.fillStyle = col; for (; x < vw; x += w2) if (x > -w2) g.drawImage(c, x, y, w2, PH * 2); if (y + PH * 2 < vh) g.fillRect(0, y + PH * 2, vw, vh); });
    g.restore(); }

  // ================= 1. Giant Mushroom Forest =================
  {
    const CAPS = {   // name, cap from dark to light, pale spots, gills (dark, light), their glow
      red: ['Red', ramp(['#5c1428', '#84203a', '#b43042', '#d84e48', '#f47c5c', '#ffb68c']), ramp(['#c8a090', '#f4dcc4', '#fff8ec']), ramp(['#b8702c', '#ffc868', '#fff0b0']), [0.5, 0.32, 0.12]],
      violet: ['Violet', ramp(['#2c1450', '#46246e', '#683a98', '#8c58c0', '#b484e4', '#e0bcff']), ramp(['#a890c0', '#e4d0f4', '#ffffff']), ramp(['#2a9078', '#74ecc8', '#d8fff0']), [0.14, 0.48, 0.38]],
      blue: ['Blue', ramp(['#0c2a44', '#164a6c', '#246c94', '#3c94b8', '#6cc4dc', '#b4f0f8']), ramp(['#88b4c4', '#d4f0f4', '#ffffff']), ramp(['#4490b8', '#a0e0ff', '#f0fcff']), [0.2, 0.38, 0.5]],
    }, t = {};
    t.moss = addTile(Object.assign({ key: 'v4g_glowmoss', name: 'Glow Moss', drop: 'v4g_glowmoss', colors: ['#4a7a44', '#74a854', '#305434'], tex: 'rough', top: '#8ac858' }, nat));
    t.soil = addTile(Object.assign({ key: 'v4g_mushsoil', name: 'Mushroom Soil', drop: 'v4g_mushsoil', colors: ['#4a4038', '#60544a', '#342c28'], tex: 'soil' }, nat));
    t.rock = addTile(Object.assign({ key: 'v4g_mushrock', name: 'Mossrock', drop: 'v4g_mushrock', colors: ['#40524c', '#546a60', '#2c3c38'], tex: 'rough' }, nat));
    t.shelf = addTile(Object.assign({ key: 'v4g_shelf', name: 'Shelf Mushroom', drop: 'v4g_shelf', colors: ['#d8b478', '#f4dca8', '#a07a48'], tex: 'rough', v4art: true, light: [0.1, 0.08, 0.04] }, nat));
    Object.keys(CAPS).forEach((k) => { const [nm, c, , gl, li] = CAPS[k], key = 'v4g_cap_' + k; t[k] = {
      m: addTile(Object.assign({ key, name: nm + ' Mushroom Cap', drop: key, colors: [hexOf(c[2]), hexOf(c[3]), hexOf(c[1])], tex: 'rough', v4art: true, light: c[3].map((v) => +(v / 255 * 0.42).toFixed(3)) }, nat)),
      g: addTile(Object.assign({ key: 'v4g_gill_' + k, name: nm + ' Glowing Gills', drop: 'v4g_gill_' + k, colors: [hexOf(gl[1]), hexOf(gl[2]), hexOf(gl[0])], tex: 'rough', v4art: true, light: li }, nat)) };
      block(key, nm + ' Mushroom Cap', hexOf(c[4]), hexOf(c[1]), 'Cut from a giant mushroom. For building.'); block('v4g_gill_' + k, nm + ' Glowing Gills', hexOf(gl[2]), hexOf(gl[0]), 'The glowing underside of a giant mushroom. It lights up.'); });
    block('v4g_glowmoss', 'Glow Moss', '#8ac858', '#305434', 'Soft moss from the Giant Mushroom Forest.'); block('v4g_mushsoil', 'Mushroom Soil', '#4c443c', '#282422', 'Dark, crumbly soil.'); block('v4g_mushrock', 'Mossrock', '#44564e', '#24302e', 'Damp green rock.');
    block('v4g_shelf', 'Shelf Mushroom', '#f4dca8', '#a07a48', 'Grows out of giant stems. You can stand on it.');
    const pl = (key, name, kind, pal, light, small) => addTile({ key, name, solid: false, hard: 1, time: 0.2, drop: null, decor: 'v4gp', v4gp: kind, pal, light, small });
    t.p = [pl('v4g_mush_v', 'Glowcap', 'mush', ['#caa0f8', '#8c54c4', '#582e88', '#6a7c74', '#a0c4a8', '#dcf0d8', '#7af0d0'], [0.07, 0.22, 0.18]), pl('v4g_mush_o', 'Emberling', 'mush', ['#ffb088', '#e06848', '#98303c', '#8a7058', '#d8c098', '#fff0d0', '#ffd070'], [0.24, 0.15, 0.06]), pl('v4g_mush_s', 'Little Glowcap', 'mush', ['#caa0f8', '#8c54c4', '#582e88', '#6a7c74', '#a0c4a8', '#dcf0d8', '#7af0d0'], [0.05, 0.16, 0.13], 1)];
    t.fern = pl('v4g_fern', 'Glow Fern', 'fern', ['#d8f890', '#78b850', '#3c6c3c'], null); t.hang = pl('v4g_hang', 'Spore Strands', 'hang', ['#ffe0a0', '#c89858'], [0.1, 0.07, 0.03]); t.hangV = pl('v4g_hangv', 'Spore Strands', 'hang', ['#a0ffe4', '#48a890'], [0.03, 0.12, 0.1]);
    t.chest = addTile({ key: 'v4g_mushchest', name: 'Mushroom Chest', solid: true, hard: 1, time: 1.0, decor: 'chest', loot: 'v4mushforest', light: [0.2, 0.16, 0.08] });
    if (RW.LOOT) RW.LOOT.v4mushforest = [['glow_mushroom', 4, 10, 1], ['iron_bar', 4, 9, 0.7], ['bronze_bar', 2, 6, 0.6], ['moss_bandage', 2, 5, 0.6], ['torch', 8, 14, 0.5], ['v4g_gill_red', 6, 12, 0.5], ['crystal_purple', 1, 2, 0.4]];
    const w = { stem: addWall('v4g_stem', ['#a89878', '#c4b490', '#847458'], true), rock: addWall('v4g_rockwall', ['#24302c', '#2e3c36', '#1a2320']) };
    const STEM = ramp(['#4c4238', '#665a4a', '#84765e', '#a49474', '#c4b48e', '#e4d6b0']), SHELF = ramp(['#8c5c34', '#d0a05c', '#fff0c4']);
    // one mushroom as a shape. Everything in blocks; r half its width, y the row where the glowing underside starts
    const shape = (q, ids) => { const C = CAPS[q.col], X = q.x + q.lean + 0.5, H = Math.max(3, Math.round(q.r * 0.6)), gd = Math.max(1, q.r * 0.17), hwAt = (y) => { const z = (q.y - y) / H; return z >= 1 || z < 0 ? -1 : q.r * Math.pow(1 - Math.pow(z, 2.3), 0.5) * (z < 0.12 ? 0.985 : 1); };
      const cap = (cx, cy) => { const y = CX(cy); return y < q.y && Math.abs(CX(cx) - X) <= hwAt(y); }, gill = (cx, cy) => { const v = (CX(cy) - q.y) / gd; return v >= 0 && v < 1 && Math.abs(CX(cx) - X) <= q.r * 0.92 * Math.sqrt(1 - v * v); };
      const spot = (x, y) => { const gx = 2.7, gy = 1.9, i0 = Math.floor(x / gx), j0 = Math.floor(y / gy); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = i0 + i, b = j0 + j, h = hs(a + q.x * 7, b + 31); if (h < 0.42) continue; const px0 = (a + 0.3 + 0.4 * hs(a, b + q.x)) * gx, py0 = (b + 0.3 + 0.4 * hs(b, a + q.x * 3)) * gy, s = (0.42 + 0.75 * (h - 0.42)) * (q.r < 8 ? 0.7 : 1); const d = Math.hypot((x - px0) / 1.35, (y - py0)) / s; if (d < 1) return y - py0 < -s * 0.25 ? 2 : d > 0.75 ? 0 : 1; } return -1; };
      const capCol = (cx, cy) => { if (gill(cx, cy) && !cap(cx, cy)) { const v = (CX(cy) - q.y) / gd, k = ((cx - Math.round(X * 3)) % 3 + 3) % 3; return C[3][k === 0 ? 0 : v < 0.4 ? 2 : 1]; }
        const x = CX(cx) - X, y = CX(cy), z = (q.y - y) / H, hw = hwAt(y) || 1, e = x / hw, sp = spot(x + 60, y); if (sp >= 0 && z > 0.12 && Math.abs(e) < 0.94) return e > 0.45 && sp > 0 ? C[2][sp - 1] : C[2][sp];
        const s = 1.5 + z * 2.5 - e * 1.15 + (n01(cx / 5, cy / 3, 1) - 0.5) * 1.5 + (BAY[(cy & 3) * 4 + (cx & 3)] / 16 - 0.5) * 0.5; return C[1][cl(Math.round(s), 0, 5)]; };
      const ax = (y) => q.x + 0.5 + q.lean * cl((q.f - y) / q.h, 0, 1) ** 2, sw = Math.max(0.8, q.r * 0.15), sh = (y) => { const u = cl((q.f - y) / q.h, 0, 1); return sw * (1 + 1.1 * (1 - u) ** 6 + 0.3 * u ** 5 - 0.12 * Math.sin(u * 3)); }, ry = q.y + gd + q.h * 0.14;
      const wall = (cx, cy) => { const y = CX(cy), x = CX(cx), c0 = ax(y), h = sh(y), e = (x - c0) / h; if (q.r > 8 && y > ry && y < ry + 1.4) { const k = (y - ry) / 1.4, w2 = h * (1.15 + 0.35 * k), f = (x - c0) / w2; if (Math.abs(f) < 1 && !(k > 0.76 && (cx & 1))) return STEM[cl(Math.round(4.8 - k * 1.2 - f * 1.1), 0, 5)]; }   // a ragged skirt under the cap
        if (Math.abs(e) >= 1) return null; const ring = Math.abs(((y + e * e * 0.8) % 3.1) - 1.2) < 0.17 ? -0.9 : 0, s = 3 - e * 1.7 + ring + (n01(cx / 1.3, cy / 14, 2) - 0.5) * 1.5 - (y < q.y + gd + 1.5 ? 1 : 0); return STEM[cl(Math.round(s), 0, 5)]; };
      return { cap, gill, wall, H, gd, ax, sh, ids, col: capCol, inside: (cx, cy) => cap(cx, cy) || gill(cx, cy) }; };
    // a shelf mushroom growing out sideways: flat on top, thinner toward its tip
    const shelf = (x0, y, s, n) => { const i = (cx) => (s > 0 ? cx - x0 * 3 : x0 * 3 + 2 - cx), inside = (cx, cy) => { const k = i(cx) / (n * 3), l = cy - y * 3; return k >= 0 && k < 1 && l < (k < 0.35 ? 3 : k < 0.8 ? 2 : 1); }; return { inside, ids: [t.shelf], col: (cx, cy) => SHELF[cy === y * 3 ? 2 : inside(cx, cy + 1) && cy === y * 3 + 1 ? 1 : (cx & 1) ? 1 : 0] }; };

    const def = { id: 'mushforest', name: 'Giant Mushroom Forest', grand: true, layer: 0, tiles: t, w: 240, h: 78, chance: [1, 1], glow: '#ffc878', amb: 1.05, tint: [0.98, 1.08, 0.98], motes: null, wall: '',
      build(ctx) {
        const { set, get, setBg, cx, cy, rx, ry, noise, rnd } = ctx, { X0, X1, n, fl, ce, open, air, near } = hall(ctx, t, w.rock);
        // the mushrooms: [x, height, half width, colour, lean]
        const M = [], tryM = (x, h, r, col, lean) => { if (x < X0 + r + 8 || x > X1 - r - 8) return; const f = fl[x - X0]; h = Math.min(h, f - ce[Math.round(x + lean) - X0] - Math.round(r * 0.62) - 3); if (h < 5) return; const y = f - h; if (M.some((q) => Math.abs(q.x + q.lean - x - lean) < q.r + r + 2 && Math.abs(q.y - y) < 9 + (q.r + r) * 0.2) || M.some((q) => Math.abs(q.x - x) < 5)) return; M.push({ x, f, h, r, col, lean, y }); };
        const cols = ['red', 'violet', 'red', 'blue', 'violet']; let ci = Math.floor(rnd() * 5);
        for (let x = X0 + 22; x < X1 - 20; x += 24 + Math.floor(rnd() * 9)) tryM(x, 22 + Math.floor(rnd() * 16), 12 + Math.floor(rnd() * 7), cols[ci++ % 5], Math.round((rnd() - 0.5) * 9));
        for (let k = 0; k < 90 && M.length < 22; k++) tryM(X0 + 12 + Math.floor(rnd() * (n - 24)), 8 + Math.floor(rnd() * 13), 5 + Math.floor(rnd() * 5), cols[Math.floor(rnd() * 5)], Math.round((rnd() - 0.5) * 5));
        const later = [];   // shelves and strands go in after every cap, so no cap has a hole round somebody else's shelf
        M.sort((a, b) => b.r - a.r).forEach((q) => { const C = t[q.col], S = shape(q, [C.m, C.g]), x0 = q.x + q.lean, ok = (x, y) => open(x, y) && air(x, y);
          // the stem is back wall: you can walk past it, and take it down with a hammer
          for (let y = q.y; y <= q.f + 9; y++) { const c0 = S.ax(y + 0.5), h = S.sh(y + 0.5) * 2 + 2; for (let x = Math.floor(c0 - h); x <= c0 + h; x++) if ((y <= q.f || open(x, y)) && any(x, y, S.wall)) { setBg(x, y, w.stem); WART.set(near(x, y), S); } }
          // the cap: a dome of blocks with a glowing underside
          for (let y = Math.floor(q.y - S.H - 1); y <= q.y + S.gd + 1; y++) for (let x = x0 - q.r - 1; x <= x0 + q.r + 1; x++) if (ok(x, y) && any(x, y, S.inside)) { set(x, y, any(x, y, S.cap) ? C.m : C.g); ART.set(near(x, y), S); }
          later.push(() => { for (let x = x0 - q.r + 1; x < x0 + q.r; x++) { let y = q.y; while (ART.get(near(x, y)) === S) y++; if (ok(x, y) && ok(x, y + 1) && S.gill(x * 3 + 1, y * 3 - 1) && rnd() < 0.42) set(x, y, q.col === 'red' ? t.hang : t.hangV); }
          // shelves up the stem, left and right in turn, so every big cap can be climbed, and two past the rim to get on top
          const put = (x, y, s, n) => { const Q = shelf(x, y, s, n); for (let k = 0; k < n; k++) if (ok(x + s * k, y)) { set(x + s * k, y, t.shelf); ART.set(near(x + s * k, y), Q); } };
          if (q.h > 11) for (let y = q.f - 4, s = rnd() < 0.5 ? 1 : -1; y > q.y + 4; y -= 4, s = -s) put(Math.round(S.ax(y) - 0.5 + s * S.sh(y)), y, s, 4);
          if (q.r > 9) { const s = q.lean > 0 ? -1 : 1; put(x0 + s * (q.r + 2), q.y + 4, s, 3); put(x0 + s * (q.r + 3), q.y, s, 3); } }); }); later.forEach((f) => f());
        // plants on the moss and on the caps; roots of the roof
        for (let x = X0 + 5; x < X1 - 4; x++) for (let y = ce[x - X0] + 1; y < fl[x - X0]; y++) { if (!air(x, y) || !air(x, y - 1)) continue; const b = get(x, y + 1); if (b === t.moss) { const q = rnd(); if (q < 0.1) set(x, y, t.p[0]); else if (q < 0.18) set(x, y, t.p[1]); else if (q < 0.3) set(x, y, t.p[2]); else if (q < 0.72) set(x, y, t.fern); } }
        // three chests: one on top of the tallest cap, two on the ground
        const tall = M.slice().sort((a, b) => a.y - b.y)[0]; if (tall) chestAt(ctx, t.chest, tall.x + tall.lean, tall.y - Math.round(tall.r * 0.6) - 2); chestAt(ctx, t.chest, cx - Math.round(rx * 0.55), fl[Math.round(rx * 0.45)] - 3); chestAt(ctx, t.chest, cx + Math.round(rx * 0.6), fl[Math.round(rx * 1.6)] - 3);
      } };
    BIO.B.mushforest = def;

    // ---------- far behind: two rows of giant mushrooms in the mist (drawn once, in big pixels), and a colossal snail ----------
    let pics = null; const SKY = ['#123230', '#163c38', '#1c4640', '#224c45', '#306257', '#437c6b'].map(rgb);
    const farMush = (p, x, b, h, r, lean, C) => { const tx = x + lean, ty = b - h; for (let y = b + 8; y > ty; y--) { const u = cl((b - y) / h, 0, 1), c0 = x + lean * u * u, w2 = r * (0.15 + 0.1 * (1 - u) ** 5); for (let k = -Math.floor(w2); k <= w2; k++) p.dot(c0 + k, y, C.stem[cl(Math.round(2.2 - (k / w2) * 1.6 + dith(c0 + k | 0, y) + ((y >> 2) % 4 === 0 ? -0.5 : 0)), 0, 4)]); }
      for (let v = 0; v < r * 0.24; v++) { const w2 = r * 0.93 * Math.sqrt(1 - (v / (r * 0.24)) ** 2); for (let k = -Math.floor(w2); k <= w2; k++) p.dot(tx + k, ty + v, C.gill[Math.abs(Math.sin((k / (w2 + 1)) * 15)) > 0.55 ? 1 : 0]); }
      for (let v = 0; v < r * 0.6; v++) { const q = 1 - v / (r * 0.6), w2 = r * Math.pow(1 - q ** 2.4, 0.5); for (let k = -Math.floor(w2); k <= w2; k++) { const X = tx + k, Y = ty - r * 0.6 + v + 1, sp = hs(Math.floor((X + 900) / 9), Math.floor(Y / 6)) > 0.86 && ((X + 900) % 9) < 6 && Y % 6 < 4; p.dot(X, Y, sp ? C.spot : C.cap[cl(Math.round(2.9 - (k / (w2 + 0.1)) * 1.1 - (1 - q) * 1.4 + dith(X | 0, Y | 0)), 0, 4)]); } } };
    const pal = (o) => ({ stem: o.stem.map(rgb), cap: o.cap.map(rgb), gill: o.gill.map(rgb), spot: rgb(o.spot) });
    function paint() {
      const FAR = pal({ stem: ['#1f4640', '#24504a', '#2a5c54', '#316960', '#3a776c'], cap: ['#24504c', '#2b5e58', '#336d65', '#3d7d73', '#4a8f82'], gill: ['#4a9482', '#74bca2'], spot: '#5ca08e' }), NEAR = pal({ stem: ['#16302e', '#1c3b38', '#234843', '#2c5750', '#38695f'], cap: ['#2c2850', '#393362', '#484078', '#5a5090', '#7066aa'], gill: ['#46a08a', '#8adcc0'], spot: '#8c82c4' });
      const row = (C, L, sd, base) => { const p = paper(PW, PH); p.wrap = true; L.forEach(([x, h, r, l]) => farMush(p, x, base, h, r, l, C)); hills(p, C.stem, sd, base); return p.done(); };
      // the colossal snail: a shell like a hill with mushrooms on it, a long neck, two lit eyes
      const sn = paper(190, 120), SH = ['#1c2c3c', '#263c4e', '#324e62', '#42657a', '#588296', '#78a8b4'].map(rgb), SK = ['#23403a', '#2d524a', '#39675c', '#487e70', '#5c9884'].map(rgb);
      for (let x = 8; x < 176; x++) { const u = (x - 8) / 168, h = 10 + 13 * Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.86) * (u < 0.1 ? u * 10 : 1); for (let k = 0; k < h; k++) sn.dot(x, 118 - k, SK[cl(Math.round(4 - (1 - k / h) * 3.4 + dith(x, k)), 0, 4)]); }
      for (let k = 0; k < 44; k++) { const u = k / 44, x = 150 + u * 16 + Math.sin(u * 3) * 6, y = 104 - k, w2 = 13 - 5 * u + (k > 34 ? 5 * Math.sin((k - 34) / 10 * Math.PI) : 0); for (let q = -Math.floor(w2); q <= w2; q++) sn.dot(x + q, y, SK[cl(Math.round(2.6 - (q / w2) * 1.5 + dith(x + q | 0, y)), 0, 4)]); }
      [[164, 60, 178, 34], [158, 60, 160, 30]].forEach(([a, b, c, d]) => { for (let k = 0; k <= 30; k++) { const u = k / 30; for (let q = 0; q < 3; q++) sn.dot(a + (c - a) * u + q, b + (d - b) * u, SK[3 - q]); } for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (x * x + y * y < 12) sn.dot(c + 1 + x, d + y, x * x + y * y < 4 ? [255, 246, 200] : [240, 190, 110]); });
      for (let y = -56; y <= 50; y++) for (let x = -62; x <= 62; x++) { const e = Math.hypot(x / 62, y / 56); if (e > 1) continue; const a = Math.atan2(y - 6, x - 4), sp = (Math.log(e * 9 + 0.6) * 1.9 + a / (Math.PI * 2)) % 1, rib = Math.abs(Math.sin(a * 13 + e * 6)) < 0.18 ? -0.5 : 0; sn.dot(78 + x, 62 + y, SH[cl(Math.round(3.4 - (x / 62) * 1.3 + -(y / 56) * 1.3 - (sp < 0.12 || sp > 0.93 ? 2 : 0) + rib + dith(x + 62, y + 56)), 0, 5)]); }
      [[52, 12, 12, 7, -3], [82, 6, 9, 9, 2], [108, 15, 10, 6, 4]].forEach(([x, b, h, r, l]) => farMush(sn, x, b + 4, h, r, l, NEAR));
      pics = { sky: mist(SKY, 410, 190), far: row(FAR, [[38, 178, 44, 10], [150, 128, 30, -8], [236, 200, 52, 6], [330, 142, 34, 10], [430, 168, 40, -10]], 1, 236), near: row(NEAR, [[92, 120, 36, 8], [282, 88, 25, -6], [388, 132, 40, 8]], 4, GY), snail: sn.done() };
    }
    G.mushforest = { back(g, cam, vw, vh, t, b, clip) { if (!pics) paint();
      scenery(g, cam, vw, vh, b, clip, { sky: pics.sky, top: '#123230', low: '#1f4640', rows: [[pics.far, 0.3, 236, '#1f4640'], [pics.near, 0.55, GY, '#16302e']],
        // it slides past very slowly, over and over, one way
        between(off) { const span = 2600, sx = ((t * 7 - cam.x * 0.42) % span + span) % span - 400, up = Math.round(Math.sin(t * 0.9)); g.drawImage(pics.snail, Math.round(sx), off(0.42) - 118 * 2 - 6 + up * 2, 380, 240); } }); },
      spores: ['#fff0c0', '#ffd890', '#b0ffe4'], animals: 'beetle' };
  }

  // ================= 2. Weeping Forest (the Hollow, dry): willows of light under a glowing moon, deer of light =================
  // strokes for paper(): a line that gets thinner, and a curve through points
  const curve = (L, n) => { const o = []; for (let i = 0; i < L.length - 1; i++) { const q = (j) => L[cl(j, 0, L.length - 1)], [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; for (let k = 0; k < n; k++) { const u = k / n, f = (m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * u * u + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * u * u * u); o.push([f(0), f(1)]); } } o.push(L[L.length - 1]); return o; };
  const stroke = (p, L, w0, w1, C, tone) => { let tot = 0; const S = []; for (let i = 1; i < L.length; i++) { const d = Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); S.push(d); tot += d; } let at = 0; for (let i = 1; i < L.length; i++) { const n = Math.max(1, Math.ceil(S[i - 1] * 1.5)); for (let k = 0; k < n; k++) { const u = (at + S[i - 1] * k / n) / tot, x = L[i - 1][0] + (L[i][0] - L[i - 1][0]) * k / n, y = L[i - 1][1] + (L[i][1] - L[i - 1][1]) * k / n, r = (w0 + (w1 - w0) * u) / 2; for (let b = Math.floor(y - r); b <= y + r; b++) for (let a = Math.floor(x - r); a <= x + r; a++) { const e = Math.hypot(a - x, b - y); if (e > r + 0.3) continue; p.dot(a, b, C[cl(Math.round((tone == null ? 2.4 : tone) - ((a - x) + (b - y)) / (r + 0.6) * 1.1), 0, C.length - 1)]); } } at += S[i - 1]; } };
  // a deer, facing right, standing on y = b. s: size (1 = the colossal one), ph: how far through its walk (0-1), lift: how high its feet go
  function deer(p, x, b, s, ph, C, horns, run) {
    const q = (a, c) => [x + a * s, b - c * s], w = (v) => Math.max(1.2, v * s), bob = Math.sin(ph * Math.PI * 4) * 1.5 * (run ? 3 : 1), leg = (hx, hy, f, back, tone) => { const a = (ph + f) * Math.PI * 2, sw = Math.sin(a) * (run ? 30 : 16), up = Math.max(0, Math.cos(a)) * (run ? 22 : 9), foot = q(hx + sw, up), knee = q(hx + sw * 0.45 + (back ? -7 : 5) - (up > 1 ? (back ? 0 : -5) : 0), 30 + up * 0.8); stroke(p, [q(hx, hy + bob), knee], w(11), w(5.5), C, tone); stroke(p, [knee, foot], w(5), w(3.6), C, tone); };
    leg(-30, 62, 0.5, true, 1); leg(26, 60, 0, false, 1);
    stroke(p, curve([q(-36, 72 + bob), q(-6, 68 + bob), q(30, 72 + bob)], 6), w(30), w(32), C); stroke(p, curve([q(28, 78 + bob), q(42, 98 + bob), q(50, 122 + bob)], 6), w(24), w(12), C); stroke(p, [q(48, 124 + bob), q(68, 117 + bob)], w(13), w(7), C, 3); stroke(p, [q(46, 128 + bob), q(36, 136 + bob)], w(5), w(2), C); stroke(p, [q(-46, 82 + bob), q(-55, 74 + bob)], w(8), w(4), C, 4);
    leg(-34, 62, 0, true, 2.6); leg(22, 60, 0.5, false, 2.6);
    if (horns) [[0, 1], [-7, 0]].forEach(([o, near]) => { const T1 = near ? 4 : 2.4; stroke(p, curve([q(49 + o, 130 + bob), q(40 + o, 150 + bob), q(46 + o, 172 + bob), q(66 + o, 186 + bob)], 6), w(4.4), w(1.6), C, T1); [[41, 150, 58, 160], [42, 160, 26, 176], [46, 172, 38, 192], [55, 180, 58, 198]].forEach(([a, c, d, e]) => stroke(p, [q(a + o, c + bob), q(d + o, e + bob)], w(3), w(1.2), C, T1)); });
    const eye = q(56, 126 + bob); p.dot(eye[0], eye[1], [255, 255, 255]);
  }
  const GLOWDEER = ramp(['#2c6c8c', '#46a0b0', '#78d4d0', '#b4fbec', '#ecfffa']);
  {
    const LEAF = {   // leaves from dark to light, the strands (dark, mid, light, tip), their light
      teal: ['Teal', ramp(['#0c3448', '#125068', '#1c7884', '#34aca8', '#78e4d0', '#d8fff2']), ['#1c7488', '#32a8b0', '#6ae4d8', '#dcfff8'], [0.1, 0.36, 0.34]],
      violet: ['Violet', ramp(['#22184c', '#382874', '#5844a4', '#8468d4', '#b89cf8', '#ece0ff']), ['#4c3c98', '#7860d0', '#ac90f8', '#f0e8ff'], [0.24, 0.17, 0.42]],
      gold: ['Golden', ramp(['#44280c', '#6c4414', '#a07020', '#d8a43c', '#f8d878', '#fff8d0']), ['#94641c', '#cc983c', '#f8d470', '#fffbe0'], [0.42, 0.31, 0.1]],
    }, t = {}, MOON = [[24, 74, 92], [52, 142, 150], [122, 226, 208]];
    t.moss = addTile(Object.assign({ key: 'v4g_moonmoss', name: 'Moon Moss', drop: 'v4g_moonmoss', colors: ['#3a6a78', '#5a9aa0', '#264a58'], tex: 'rough', mossC: MOON, top: '#6ad8c8' }, nat));
    t.soil = addTile(Object.assign({ key: 'v4g_moonsoil', name: 'Moon Soil', drop: 'v4g_moonsoil', colors: ['#363a50', '#484e68', '#262a3c'], tex: 'soil', mossC: MOON }, nat));
    t.rock = addTile(Object.assign({ key: 'v4g_moonrock', name: 'Moonrock', drop: 'v4g_moonrock', colors: ['#3e465e', '#525c78', '#2a3044'], tex: 'rough', mossC: MOON }, nat));
    block('v4g_moonmoss', 'Moon Moss', '#5a9aa0', '#264a58', 'Cool blue moss from the Weeping Forest.'); block('v4g_moonsoil', 'Moon Soil', '#484e68', '#262a3c', 'Soft night-blue soil.'); block('v4g_moonrock', 'Moonrock', '#525c78', '#2a3044', 'Pale blue rock.');
    Object.keys(LEAF).forEach((k) => { const [nm, c, st, li] = LEAF[k], key = 'v4g_leaf_' + k; t[k] = {
      m: addTile(Object.assign({ key, name: nm + ' Willow Leaves', drop: key, colors: [hexOf(c[2]), hexOf(c[3]), hexOf(c[1])], tex: 'rough', v4art: true, light: li.map((v) => +(v * 0.5).toFixed(3)) }, nat)),
      w: addTile({ key: 'v4g_weep_' + k, name: nm + ' Willow Strands', solid: false, climb: true, hard: 1, time: 0.2, drop: 'v4g_weep_' + k, decor: 'v4gp', v4gp: 'weep', pal: st, sway: 1, light: li.map((v) => +(v * 0.4).toFixed(3)) }),
      e: addTile({ key: 'v4g_weepend_' + k, name: nm + ' Willow Strands', solid: false, climb: true, hard: 1, time: 0.2, drop: 'v4g_weep_' + k, decor: 'v4gp', v4gp: 'weepend', pal: st, sway: 1, light: li }) };
      block(key, nm + ' Willow Leaves', hexOf(c[4]), hexOf(c[1]), 'Thick glowing leaves from a weeping willow. For building.'); block('v4g_weep_' + k, nm + ' Willow Strands', st[2], st[0], 'Hanging strands of light. You can climb them.'); });
    // the strands: five threads, all a little different, so the four pictures of a block never look stamped
    const threads = (end) => (g, p, k, v) => { for (let i = 0; i < 5; i++) { const x = 1 + i * 3 + ((v * 7 + i * 5) % 3 === 0 ? 1 : 0), h = end ? 5 + ((v * 5 + i * 7) % 11) : 16; for (let y = 0; y < h; y++) { const z = (v * 13 + i * 29 + y * 3) % 17; if (z === 4) continue; px(g, x + ((y + i * 3 + v) % 9 < 2 ? 1 : 0), y, z > 13 ? 2 : 1, 1, end && y > h - 3 ? p[3] : end && y > h - 7 ? p[2] : p[z % 5 === 0 ? 2 : (i + v) % 3 === 0 ? 0 : 1]); } } };
    PLANT.weep = threads(false); PLANT.weepend = threads(true);
    PLANT.bell = (g, p) => { px(g, 7, 5, 1, 11, '#3a7a78'); px(g, 8, 3, 3, 1, '#3a7a78'); px(g, 11, 4, 1, 2, '#3a7a78'); px(g, 9, 6, 5, 4, p[1]); px(g, 10, 5, 3, 1, p[1]); px(g, 9, 6, 2, 3, p[0]); px(g, 9, 10, 1, 1, p[2]); px(g, 11, 10, 1, 1, '#ffffff'); px(g, 13, 10, 1, 1, p[2]); px(g, 4, 12, 3, 1, '#4a9a90'); px(g, 3, 11, 2, 1, '#4a9a90'); };
    const pl = (key, name, kind, pal, light) => addTile({ key, name, solid: false, hard: 1, time: 0.2, drop: null, decor: 'v4gp', v4gp: kind, pal, light });
    t.bell = pl('v4g_moonbell', 'Moonbell', 'bell', ['#f4f8ff', '#a8c8ff', '#6888d8'], [0.16, 0.24, 0.4]); t.bellV = pl('v4g_duskbell', 'Duskbell', 'bell', ['#fff0ff', '#dca8f8', '#9860c8'], [0.3, 0.17, 0.38]); t.fern = pl('v4g_moonfern', 'Moon Fern', 'fern', ['#c8fff0', '#58b8b0', '#2c6c78'], null);
    t.chest = addTile({ key: 'v4g_willowchest', name: 'Willow Chest', solid: true, hard: 1, time: 1.0, decor: 'chest', loot: 'v4weepforest', light: [0.1, 0.22, 0.24] });
    if (RW.LOOT) RW.LOOT.v4weepforest = [['glow_mushroom', 3, 8, 0.7], ['iron_bar', 4, 9, 0.7], ['bronze_bar', 3, 7, 0.6], ['moss_bandage', 3, 6, 0.7], ['torch', 8, 14, 0.4], ['v4g_weep_teal', 8, 16, 0.6], ['crystal_purple', 1, 2, 0.4]];
    const w = { trunk: addWall('v4g_willow', ['#4c5674', '#6a7698', '#343a54'], true), rock: addWall('v4g_moonwall', ['#242a3c', '#2e364a', '#1a1e2c']) };
    const BARK = ramp(['#1c2036', '#2e3450', '#464e70', '#646e94', '#8c98bc', '#c4d0ec']);
    // one willow: q = { x, f: ground, h: height, hw: half its trunk, r: half its crown, col, s: its own number }
    const willow = (q, leaf) => { const L = LEAF[q.col], top = q.f - q.h, mid = (y) => { const u = cl((q.f - y) / q.h, 0, 1); return q.x + 0.5 + Math.sin(u * 4.2 + q.s) * 1.5 * u + q.lean * u * u; }, half = (y) => { const u = cl((q.f - y) / q.h, 0, 1); return q.hw * (1 - 0.45 * u + 1.25 * (1 - u) ** 6); };
      const arms = []; for (let i = 0; i < 7; i++) { const s = i % 2 ? 1 : -1, y0 = top + q.h * (0.1 + 0.055 * i), l = q.r * (0.5 + 0.42 * hs(i, q.s * 9 | 0)); arms.push([[mid(y0), y0 + 1], [mid(y0) + s * l * 0.45, y0 - 2.6 - 1.5 * hs(i, 5)], [mid(y0) + s * l * 0.8, y0 - 2.4], [mid(y0) + s * l, y0 - 0.5]]); }
      const seg = arms.map((a) => { const c = curve(a, 6); return { c, x0: Math.min(...c.map((v) => v[0])) - 1.2, x1: Math.max(...c.map((v) => v[0])) + 1.2, y0: Math.min(...c.map((v) => v[1])) - 1.2, y1: Math.max(...c.map((v) => v[1])) + 1.2 }; });
      const wall = (cx, cy) => { const x = CX(cx), y = CX(cy); if (y > top) { const e = (x - mid(y)) / half(y); if (Math.abs(e) < 1) { const knot = Math.hypot(e * 1.9 + 0.3, (y - q.f + q.h * 0.42) / 2.3), s = 2.8 - e * 1.7 + (n01(cx / 1.25 + Math.sin(cy / 9) * 1.2, cy / 16, 7) - 0.5) * 3.2; return BARK[cl(Math.round(knot < 0.42 ? 0 : knot < 0.7 ? s + 1 : s), 0, 5)]; } }
        for (const a of seg) { if (x < a.x0 || x > a.x1 || y < a.y0 || y > a.y1) continue; for (let i = 1; i < a.c.length; i++) { const [ax, ay] = a.c[i - 1], [bx, by] = a.c[i], dx = bx - ax, dy = by - ay, u = cl(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy + 1e-6), 0, 1), d = y - ay - dy * u, e = Math.hypot(x - ax - dx * u, d), r = q.hw * 0.42 * (1 - 0.8 * (i + u) / a.c.length) + 0.12; if (e < r) return BARK[cl(Math.round(2.7 - d / r * 1.5), 0, 5)]; } } return null; };
      // the crown: a long arch of leaves, thick in the middle, ragged below
      const cx0 = mid(top), arch = (x) => { const u = (x - cx0) / q.r; return Math.abs(u) >= 1 ? null : top - q.r * 0.26 + q.r * 0.46 * Math.pow(Math.abs(u), 2.3) + (n01(x * 0.9, q.s * 7, 8) - 0.5) * 1.1; }, thick = (x) => (1 - 0.55 * Math.abs((x - cx0) / q.r)) * q.r * 0.24 + 0.7;
      const inside = (cx, cy) => { const x = CX(cx), a = arch(x); if (a == null) return false; const v = CX(cy) - a; return v >= 0 && v < thick(x) + (n01(cx / 1.6, 3 + q.s * 5, 9) - 0.5) * 1.6; };
      const col = (cx, cy) => { const x = CX(cx), a = arch(x), v = a == null ? 1 : (CX(cy) - a) / thick(x), cl0 = n01(cx / 2.6, cy / 2, 12), e = (x - cx0) / q.r, s = 4.3 - v * 2.4 - e * 0.7 + (cl0 - 0.5) * 3 + (hs(cx, cy) > 0.93 ? 1.2 : 0); return L[1][cl(Math.round(s), 0, 5)]; };
      return { wall, inside, col, ids: [leaf], top, cx0, arch, thick }; };

    const def = { id: 'weepforest', name: 'Weeping Forest', grand: true, layer: 0, tiles: t, w: 240, h: 84, chance: [1, 1], glow: '#7af0e0', amb: 0.95, tint: [0.72, 0.98, 1.28], motes: null, wall: '',
      build(ctx) {
        const { set, get, setBg, cx, cy, rx, rnd } = ctx, { X0, X1, n, fl, ce, open, air, near } = hall(ctx, t, w.rock), M = [];
        for (let x = X0 + 24; x < X1 - 20; x += 25 + Math.floor(rnd() * 9)) { const f = fl[x - X0], r = 11 + Math.floor(rnd() * 6), h = Math.min(20 + Math.floor(rnd() * 19), f - ce[x - X0] - Math.round(r * 0.3) - 3); if (h < 12) continue; M.push({ x, f, h, r, hw: 1.5 + r * 0.075 + rnd() * 0.4, lean: (rnd() - 0.5) * 5, s: rnd() * 6, col: rnd() < 0.14 ? 'gold' : M.length % 2 ? 'violet' : 'teal' }); }
        if (M.length && !M.some((q) => q.col === 'gold')) M[Math.floor(rnd() * M.length)].col = 'gold';   // always one golden willow
        const later = []; M.forEach((q) => { const C = t[q.col], S = willow(q, C.m), ok = (x, y) => open(x, y) && air(x, y);
          for (let y = Math.floor(S.top - q.r * 0.3); y <= q.f + 9; y++) for (let x = Math.floor(q.x - q.r - 6); x <= q.x + q.r + 6; x++) if (open(x, y) || y === q.f) { if (any(x, y, S.wall)) { setBg(x, y, w.trunk); WART.set(near(x, y), S); } }
          for (let x = Math.floor(S.cx0 - q.r); x <= S.cx0 + q.r; x++) for (let y = Math.floor(S.top - q.r * 0.3 - 2); y < S.top + q.r * 0.7; y++) if (ok(x, y) && any(x, y, S.inside)) { set(x, y, C.m); ART.set(near(x, y), S); }
          later.push(() => { for (let x = Math.floor(S.cx0 - q.r); x <= S.cx0 + q.r; x++) { let y = Math.round(S.top - q.r * 0.3) - 2; while (y < q.f && get(x, y) !== C.m) y++; if (y >= q.f) continue; while (get(x, y) === C.m) y++; const u = (x - S.cx0) / q.r; if (rnd() < 0.2 + 0.25 * (1 - Math.abs(u))) continue;
            // long in the middle and at the rim, now and then one that reaches the ground
            const L = Math.round(q.h * (0.22 + 0.42 * rnd() + 0.16 * Math.abs(u))), end = Math.min(y + L, fl[x - X0] - (rnd() < 0.2 ? 1 : 4)); for (let k = y; k <= end; k++) { if (!ok(x, k)) break; const last = k === end || !ok(x, k + 1); set(x, k, last ? C.e : C.w); if (last) break; } } }); });
        later.forEach((f) => f());
        for (let x = X0 + 5; x < X1 - 4; x++) for (let y = ce[x - X0] + 1; y < fl[x - X0]; y++) if (air(x, y) && air(x, y - 1) && get(x, y + 1) === t.moss) { const q = rnd(); if (q < 0.09) set(x, y, t.bell); else if (q < 0.16) set(x, y, t.bellV); else if (q < 0.6) set(x, y, t.fern); }
        const gold = M.find((q) => q.col === 'gold'); if (gold) chestAt(ctx, t.chest, Math.round(gold.x + gold.lean), gold.f - gold.h - Math.round(gold.r * 0.3) - 4); chestAt(ctx, t.chest, cx - Math.round(rx * 0.6), fl[Math.round(rx * 0.4)] - 2); chestAt(ctx, t.chest, cx + Math.round(rx * 0.55), fl[Math.round(rx * 1.55)] - 2);
      } };
    BIO.B.weepforest = def;

    // far behind: a glowing moon set in the far roof, two rows of willows in the mist, and a colossal stag of light walking between them
    let pics = null; const SKY = ['#101c3a', '#142648', '#1a3458', '#1e446c', '#2c608c', '#4484ac'].map(rgb);
    const farWillow = (p, x, b, h, r, C, S, sd) => { stroke(p, curve([[x - 2, b + 6], [x + 5 * Math.sin(sd), b - h * 0.45], [x - 3, b - h]], 8), r * 0.42, r * 0.2, C); [-1, 1, -1, 1, -1, 1].forEach((s, i) => { const y = b - h * (0.7 + 0.05 * i), l = r * (0.6 + 0.4 * hs(i, sd)); stroke(p, curve([[x, y], [x + s * l * 0.5, y - l * 0.32], [x + s * l, y - l * 0.1]], 6), r * 0.14, 2, C); });
      for (let i = 0; i < r * 2.4; i++) { const u = hs(i, sd + 1) * 2 - 1, X = x + u * r, y0 = b - h * 1.02 - r * 0.24 + r * 0.44 * Math.pow(Math.abs(u), 2.3) + 5 * hs(i, sd + 2), l = h * (0.3 + 0.38 * hs(i, sd + 3)); for (let k = 0; k < l; k++) { if (hs(i, k + 50) < 0.1) continue; p.dot(X + Math.sin(k * 0.06 + i) * 1.6, y0 + k, S[cl(Math.floor(k / l * 3 + hs(i, k >> 1) * 1.3), 0, 3)]); } } };
    function paint() {
      const FAR = ramp(['#17304e', '#1c3a5a', '#224668', '#2a5478', '#34648a']), NEAR = ramp(['#101a34', '#16233f', '#1e2e4e', '#283c60', '#365078']);
      const row = (C, S, L, sd, base) => { const p = paper(PW, PH); p.wrap = true; L.forEach(([x, h, r], i) => farWillow(p, x, base, h, r, C, S[i % S.length], sd * 7 + i * 3)); hills(p, C, sd, base); return p.done(); };
      const mo = paper(150, 150); for (let y = -74; y <= 74; y++) for (let x = -74; x <= 74; x++) { const e = Math.hypot(x, y); if (e < 46) { const cr = [[-15, -8, 11], [14, 12, 8], [5, -26, 7], [-20, 18, 6], [26, -10, 5]].some(([a, b, r]) => Math.hypot(x - a, y - b) < r); mo.dot(75 + x, 75 + y, rgb(cr ? (e > 40 ? '#94bce0' : '#b4d4ee') : (x + y) / 60 + dith(x + 80, y + 80) * 0.5 > 0.5 ? '#c4e0f4' : '#eaf6ff')); } else { const g0 = [[52, '#5488b0'], [62, '#3a6c98'], [74, '#28527c']].find(([r]) => e < r + dith(x + 80, y + 80) * 5); if (g0 && e < 73 && (g0[0] < 60 || (x + y & 1))) mo.dot(75 + x, 75 + y, rgb(g0[1])); } }
      const DEER = ramp(['#2e6088', '#3c7ca4', '#549cbc', '#7cc4d8', '#b4ecf4']), walk = []; for (let i = 0; i < 16; i++) { const p = paper(170, 216); deer(p, 76, 212, 1.02, i / 16, DEER, true, false); walk.push(p.done()); }
      pics = { sky: mist(SKY, 440, 170), moon: mo.done(), walk, far: row(FAR, [ramp(['#1e4668', '#265a7c', '#307494', '#44a0b4'])], [[50, 112, 48], [178, 84, 36], [300, 126, 50], [412, 92, 38]], 2, 236), near: row(NEAR, [ramp(['#1c4a68', '#24687c', '#349098', '#64ccc4']), ramp(['#2c2c60', '#403c80', '#5c54a4', '#8c80d4'])], [[104, 138, 48], [330, 160, 56]], 5, GY) };
    }
    G.weepforest = { back(g, cam, vw, vh, t, b, clip) { if (!pics) paint();
      scenery(g, cam, vw, vh, b, clip, { sky: pics.sky, top: '#101c3a', low: '#17304e', rows: [[pics.far, 0.3, 236, '#17304e'], [pics.near, 0.55, GY, '#101a34']],
        first(off) { g.drawImage(pics.moon, Math.round(vw * 0.62 - (cam.x - b.x * TS + vw / 2) * 0.05) - 150, off(0.2) - 330, 300, 300); },
        between(off) { const span = 2400, d = t * 17, sx = ((d - cam.x * 0.42) % span + span) % span - 500; g.drawImage(pics.walk[Math.floor(d / 8.2) % 16], Math.round(sx), off(0.42) - 424 + 4, 340, 432); } }); },
      spores: ['#a0fff0', '#d8c8ff', '#ffffff', '#ffe8a0'], drift: 1, animals: 'deer' };
  }

  // ---------------- drawing what is behind, falling and walking about ----------------
  const rock = () => WD.def && WD.def.id === 'rock' && WD.meta && WD.meta.v4biomes;
  const inView = (cam, vw, vh, fn) => { const L = rock(); if (!L) return; for (const b of L) if (G[b.id] && (b.x + b.rx) * TS > cam.x && (b.x - b.rx) * TS < cam.x + vw && (b.y + b.ry) * TS > cam.y && (b.y - b.ry) * TS < cam.y + vh) fn(b, G[b.id]); };
  // only inside the cavern's round outline (in whole blocks); solid blocks are drawn over it afterwards
  const outline = (b, cam, vw, vh) => (g) => { const y0 = Math.max(b.y - b.ry, Math.floor(cam.y / TS)), y1 = Math.min(b.y + b.ry, Math.ceil((cam.y + vh) / TS)); for (let y = y0; y <= y1; y += 2) { const q = Math.max(((y - b.y) / b.ry) ** 2, ((y + 1 - b.y) / b.ry) ** 2); if (q >= 1) continue; const w = Math.floor(b.rx * Math.sqrt(1 - q)), x0 = Math.max(0, (b.x - w) * TS - cam.x), x1 = Math.min(vw, (b.x + w) * TS - cam.x); if (x1 > x0) g.rect(x0, y * TS - cam.y, x1 - x0, TS * 2); } };
  const bBack = WD.drawBackdrop; WD.drawBackdrop = function (g, cam, vw, vh, time) { const r = bBack.apply(this, arguments); try { inView(cam, vw, vh, (b, d) => d.back && d.back(g, cam, vw, vh, time || performance.now() / 1000, b, outline(b, cam, vw, vh))); } catch (e) { /* only a look */ } return r; };
  const solid = (x, y) => { const q = RW.TILES[WD.get(Math.floor(x / TS), Math.floor(y / TS))]; return !!(q && q.solid); };

  // animals: they wander over the ground (and the caps), and run when you come close. One kind a biome.
  //  beetle: a lantern beetle. deer: deer of light, bigger, shyer and much faster; every other one has antlers.
  let bugs = [], lastT = 0;
  const KIND = {
    beetle: { max: 5, walk: 14, run: 62, shy: 46, step: 4, w: 24, light: [11, 15, 0.6, 0.44, 0.18], pics: null, make() { const mk = (leg) => { const c = document.createElement('canvas'); c.width = 26; c.height = 18; const g = c.getContext('2d'); [[5, 0], [9, 1], [13, 0]].forEach(([x, k]) => px(g, x + ((leg + k) % 2 ? 1 : -1), 13, 1, 4, '#1c2418')); px(g, 3, 6, 14, 8, '#121810'); px(g, 5, 4, 10, 2, '#121810'); px(g, 4, 6, 12, 7, '#4c6434'); px(g, 5, 5, 10, 2, '#7a9a48'); px(g, 6, 5, 5, 1, '#b4d070'); px(g, 4, 11, 12, 2, '#304024'); px(g, 10, 5, 1, 8, '#304024'); px(g, 17, 7, 5, 6, '#121810'); px(g, 17, 8, 4, 4, '#6a8440'); px(g, 19, 9, 1, 1, '#fff4c0'); px(g, 20, 3, 1, 5, '#304024'); px(g, 21, 2, 1, 2, '#304024'); px(g, 22, 0, 4, 4, '#ffcf70'); px(g, 23, 1, 2, 2, '#fffbe0'); return c; }; const L = [mk(0), mk(1)]; return () => ({ L, ox: 12, oy: 17, n: 4 }); } },
    deer: { max: 3, walk: 15, run: 165, shy: 105, step: 7, w: 30, light: [4, 24, 0.22, 0.5, 0.5], pics: null, make() { const set = (s, horns, run) => { const L = []; for (let i = 0; i < 12; i++) { const p = paper(Math.ceil(150 * s), Math.ceil(212 * s) + 3); deer(p, 68 * s, 212 * s, s, i / 12, GLOWDEER, horns, run); L.push(p.done()); } return { L, ox: Math.round(68 * s), oy: Math.round(212 * s), n: run ? 9 : 2.2 }; }, A0 = [set(0.3, true, false), set(0.3, true, true), set(0.24, false, false), set(0.24, false, true)]; return (q) => A0[(q.odd ? 2 : 0) + (q.run ? 1 : 0)]; } },
  };
  function animals(g, cam, time, b, name) {
    const K = KIND[name]; if (!K.pics) K.pics = K.make(); const v = RW.view, dt = Math.min(0.05, Math.max(0, time - lastT)); lastT = time;
    bugs = bugs.filter((q) => q.kind === name && Math.abs(q.x - P.x) < 640 && Math.abs(q.y - P.y) < 460);
    if (bugs.length < K.max && Math.random() < dt * 1.5) { const x = P.x + (Math.random() < 0.5 ? -1 : 1) * (v.w / 2 + 30 + Math.random() * 120); let y = P.y - 120; for (let k = 0; k < 24 && !(solid(x, y + 16) && !solid(x, y)); k++) y += 16; if (!solid(x, y) && solid(x, y + 16) && ((x / TS - b.x) / b.rx) ** 2 < 0.8) bugs.push({ kind: name, odd: Math.random() < 0.5, x, y: Math.floor(y / TS + 1) * TS, d: Math.random() < 0.5 ? 1 : -1, s: 0, w: 0 }); }
    bugs.forEach((q) => { const dx = q.x - (P.x + P.w / 2), near = Math.abs(dx) < K.shy && Math.abs(q.y - P.y) < 60; if (near && P.dead !== true) { q.d = dx < 0 ? -1 : 1; q.run = 1.2; } q.run = Math.max(0, (q.run || 0) - dt); q.w -= dt; if (q.w < 0) { q.w = 1.5 + Math.random() * 4; q.stop = Math.random() < 0.4; if (Math.random() < 0.3) q.d = -q.d; }
      const sp = q.run ? K.run : q.stop ? 0 : K.walk, nx = q.x + q.d * sp * dt; if (sp) { const c = Math.floor((q.y - 1) / (TS / 3)); let ny = null; for (let k = K.step; k >= -K.step - 1; k--) { const y = (c - k) * (TS / 3); if (!cell(nx + q.d * 6, y) && cell(nx + q.d * 6, y + TS / 3)) { ny = Math.round(y + TS / 3); break; } } if (ny != null) { q.x = nx; const lim = K.run * 1.6 * dt + 1; q.y += cl(ny - q.y, -lim, lim); q.s += sp * dt; } else { q.d = -q.d; q.run = 0; } }
      const X = Math.round(q.x - cam.x), Y = Math.round(q.y - cam.y); if (X < -60 || X > v.w + 60) return; const S = K.pics(q), f = Math.floor(q.s / S.n) % S.L.length; g.save(); g.imageSmoothingEnabled = false; g.translate(X, Y); if (q.d < 0) g.scale(-1, 1); g.drawImage(S.L[sp ? f : name === 'deer' ? 3 : 0], -S.ox, -S.oy); g.restore(); RW.fx.light(q.x + q.d * K.light[0], q.y - K.light[1], K.light[2], K.light[3], K.light[4]); });
  }
  const cell = (x, y) => { const f = F.on && F.cellAt ? F.cellAt(Math.floor(x / (TS / 3)), Math.floor((y + 0.5) / (TS / 3))) : null; return f == null ? solid(x, y) : f !== -1; };
  const bUnder = RW.fx.drawUnder; RW.fx.drawUnder = function (g, cam) { const r = bUnder.apply(this, arguments); try { const b = BIO.here(), d = b && G[b.id]; if (d && d.animals && RW.game.playing) animals(g, cam, performance.now() / 1000, b, d.animals); else if (bugs.length) bugs = []; } catch (e) { /* only a look */ } return r; };
  // spores: slow falling specks, brighter than the dark, never over rock
  const bOver = RW.fx.drawOver; RW.fx.drawOver = function (g, cam, time) { const r = bOver.apply(this, arguments);
    try { const v = RW.view, t = time || performance.now() / 1000; inView(cam, v.w, v.h, (b, d) => { if (!d.spores) return; for (let i = 0; i < 70; i++) { const z = 0.6 + hs(i, 3) * 0.6, w = v.w + 40, h = v.h + 40, x = (((hs(i, 1) * w + Math.sin(t * 0.5 + i) * 14 + (d.drift ? t * 7 : 0) - cam.x * z) % w) + w) % w - 20, y = (((hs(i, 2) * h + t * (6 + 9 * hs(i, 4)) - cam.y * z) % h) + h) % h - 20, wx = x + cam.x, wy = y + cam.y; if (((wx / TS - b.x) / b.rx) ** 2 + ((wy / TS - b.y) / b.ry) ** 2 > 0.95 || solid(wx, wy)) continue; g.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(t * 0.8 + i * 2)); g.fillStyle = d.spores[i % d.spores.length]; const s = hs(i, 5) > 0.8 ? 2 : 1; g.fillRect(Math.round(x), Math.round(y), s, s); } g.globalAlpha = 1; }); } catch (e) { g.globalAlpha = 1; }
    return r; };
  // a new world is being made: forget the shapes of the last one
  const bPre = F.preRoughen; F.preRoughen = function (out) { ART.clear(); WART.clear(); AW = out.W; const r = bPre.apply(this, arguments), m = out.meta || {}; if (m.v4shafts && m.v4biomes) m.v4shafts = m.v4shafts.filter((q) => !m.v4biomes.some((b) => G[b.id] && ((q.x - b.x) / b.rx) ** 2 < 1.1 && q.bot > b.y - b.ry && q.top < b.y + b.ry)); return r; };   // the roof-crack lights (v4mood.js) don't suit these
  RW.v4grand = { G, ART, WART, addTile, addWall };
})(window.RW);

// © 2026 Isaac Flake. All Rights Reserved.
// v4whalecity (this site, Caleb 2026-12-24: "the whole city is on the whales back and you wake it up with the bell and it moves with everything on it"):
// THE CITY WHALE. The trial's city stands on the back of a whale about 1200 blocks long. rise() takes the cave away from round the city and leaves the whale:
//  * its back is real blocks (whale hide) you can walk on, from tail to snout; its side is a wall of the same hide, so you can swim along it and see it;
//  * its shape and shades come from the whale's picture (v4whaleart.js), one dot of the picture = 1.12 blocks, with wrinkles, scars and speckles in small blocks;
//  * the city keeps every block it had. The roof of the cave, and everything that hung from it, is gone; the great pillars are broken off.
// The world stands still and the sea moves past it (SWIM), so everything on its back goes with it.
(function (RW) {
  'use strict';
  const WD = RW.world, F = RW.v3fine, V = RW.v4grand, WH = RW.v4whale, BIO = RW.v4biomes, T = RW.T; if (!V || !WH || !F || !BIO || !BIO.B.sunkencity) return;
  const { ART, WART, addTile, addWall, lib } = V, { cl, n01, G = V.G } = lib, M = WH.M, S = 1.12, SH = 0.1, AX = 550, AY = 197, ALL = 511, PF = 1 << 20, WET = 1 << 18;   // as in v3s57.js
  const def = BIO.B.sunkencity, hide = addTile({ key: 'v4g_whalehide', name: 'Whale Hide', drop: null, colors: ['#2a4654', '#3a5c6a', '#1a303c'], tex: 'rough', v4art: true, solid: true, hard: 9, time: 9 }), skin = addWall('v4g_whaleskin', ['#1c3440', '#284654', '#122430'], true);
  let PX = null, C = null;
  // the whale's picture without its little town, read once
  function picture() { if (PX) return PX; if (WH.IM.ok !== 2) return null; const c = document.createElement('canvas'); c.width = M.W; c.height = M.H; const g = c.getContext('2d'); ['finB', 'tail', 'body', 'jaw', 'fin'].forEach((n) => g.drawImage(WH.IM[n][0], M.parts[n].x, M.parts[n].y)); PX = g.getImageData(0, 0, M.W, M.H).data; const top = PX.top = new Int16Array(M.W).fill(-1); for (let x = 0; x < M.W; x++) { const i = (x - M.X0) / 10, j = Math.floor(i); if (j >= 0 && j * 2 + 2 < M.back.length) { top[x] = Math.round(M.back[j * 2] + (M.back[j * 2 + 2] - M.back[j * 2]) * (i - j)); continue; } for (let y = 0; y < M.H; y++) if (PX[(y * M.W + x) * 4 + 3] > 100) { top[x] = y; break; } } return PX; }   // its back, without the corals and harpoons on it
  const at = (x, y) => { x = Math.floor(x); y = Math.floor(y); return x < 0 || y < 0 || x >= M.W || y >= M.H || PX[(y * M.W + x) * 4 + 3] <= 100 ? null : (y * M.W + x) * 4; };
  const toArt = (x, y) => { const ax = AX + C.dir * (x - C.cx) / S; return [ax, (y - C.base) / S + AY - SH * (ax - AX)]; };
  const toTile = (ax, ay) => [C.cx + C.dir * (ax - AX) * S, C.base + (ay + SH * (ax - AX) - AY) * S];
  // the colour of one small block of the whale: the picture's shade there, with folds, scratches and speckles
  function shade(cx, cy) { let [ax, ay] = toArt((cx + 0.5) / 3, (cy + 0.5) / 3); ax += (n01(cx / 5, cy / 5, 301) - 0.5) * 2.2; ay += (n01(cx / 5, cy / 5, 302) - 0.5) * 2.2; const i = at(ax, ay); if (i == null) return null; const j = at(ax + 1, ay + 1), r = PX[i], gr = PX[i + 1], bl = PX[i + 2]; let k = 1.5; const dark = Math.max(r, gr, bl) < 96 && bl >= r;
    if (dark) { const fold = Math.sin(ay * 0.9 + n01(cx / 60, cy / 24, 303) * 9), cr = n01(cx / 9, cy / 26, 304), sp = n01(cx / 1.3, cy / 1.3, 305); k = 1.75 + (fold > 0.8 ? -0.42 : fold > 0.62 ? 0.2 : 0) + (cr > 0.78 ? 0.3 : 0) + (sp > 0.86 ? 0.45 : sp < 0.1 ? -0.3 : 0) + (n01(cx / 24, cy / 14, 306) - 0.5) * 0.7; k = Math.round(k * 5) / 5; if (j == null) k *= 0.6; return [cl(r * k + 6, 0, 255), cl(gr * k + 10, 0, 255), cl(bl * k + 12, 0, 255)]; }
    k = 0.9 + (n01(cx / 3, cy / 9, 307) - 0.5) * 0.4; k = Math.round(k * 7) / 7; return [cl(r * k, 0, 255), cl(gr * k, 0, 255), cl(bl * k, 0, 255)]; }
  const BODY = { wall: shade, col: shade, inside: (cx, cy) => !!shade(cx, cy), ids: [hide], wet: true };

  function rise(dir) { const L = def.last; if (!L || !picture()) return false; const { W, H, fg, bg, sub, sub2 } = WD, t0 = performance.now(), X0 = L.X0, X1 = L.X1, fl = L.fl, water = T.water, rock = T.v4g_cityrock, rockW = RW.W.v4g_cityrockwall, TL = RW.TILES; C = { dir: dir || 1, cx: L.cx, base: Math.max(...fl) + 7 }; BODY._wall = BODY._col = BODY._inside = null;
    // 1. what belongs to the city: everything joined to its floor, below a ragged line under the old roof
    const n = X1 - X0 + 1, b = WD.meta.v4biomes[0], y0 = b.y - b.ry - 4, hh = Math.max(...fl) - y0 + 1, keep = new Uint8Array(n * hh), st = [], cut = (x) => { let y = y0; const f = fl[x - X0]; while (y < f && TL[fg[y * W + x]].solid) y++; return y + 9 + n01(x / 5, 2, 310) * 16 + n01(x / 19, 4, 311) * 16; }, line = new Float32Array(n); for (let i = 0; i < n; i++) line[i] = cut(X0 + i);
    const used = (x, y) => { const k = y * W + x, q = TL[fg[k]]; return (bg[k] && bg[k] !== rockW) || (fg[k] !== water && fg[k] !== T.air && (fg[k] !== rock || y > line[x - X0] + 26)); };
    for (let i = 6; i < n - 6; i++) { const y = fl[i] - 1; for (let v = 0; v < 3; v++) { const j = (y - v - y0) * n + i; if (y - v > line[i] && used(X0 + i, y - v) && !keep[j]) { keep[j] = 1; st.push(j); } } } while (st.length) { const j = st.pop(), i = j % n, y = ((j / n) | 0) + y0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = i + dx, Y = y + dy; if (X < 6 || X >= n - 6 || Y <= line[X] || Y >= fl[X]) continue; const q = (Y - y0) * n + X; if (!keep[q] && used(X0 + X, Y)) { keep[q] = 1; st.push(q); } } }
    // 2. the crust of rock the city stands on, with broken cliffs at both ends
    const edge = (x) => (x < X0 + 7 ? fl[7] + (X0 + 7 - x) * (1.1 + 1.2 * n01(x / 9, 6, 312)) + (n01(x / 3, 7, 313) - 0.5) * 7 : x > X1 - 7 ? fl[n - 8] + (x - X1 + 7) * (1.1 + 1.2 * n01(x / 9, 6, 312)) + (n01(x / 3, 7, 313) - 0.5) * 7 : fl[x - X0]);
    ART.forEach((q, k) => { const x = k % W, y = (k / W) | 0, i = x - X0; if (i < 0 || i >= n || y < y0 || (y < fl[i] && !keep[(y - y0) * n + i])) ART.delete(k); }); WART.forEach((q, k) => { const x = k % W, y = (k / W) | 0, i = x - X0; if (i < 0 || i >= n || y < y0 || y >= fl[i] + 2 || (y < fl[i] && !keep[(y - y0) * n + i])) WART.delete(k); });
    let hides = 0, skins = 0; for (let x = 3; x < W - 3; x++) { const [ax] = toArt(x + 0.5, 0), tp = PX.top[cl(Math.floor(ax), 0, M.W - 1)], back = tp < 0 || ax < 0 || ax >= M.W ? 1e6 : toTile(ax, tp)[1], sf = edge(x), i = x - X0, inC = i >= 7 && i < n - 7;
      for (let y = 3; y < H - 3; y++) { const k = y * W + x; if (inC && y >= y0 && y < fl[i]) { if (keep[(y - y0) * n + i]) { if (bg[k] === rockW) bg[k] = 0; continue; } fg[k] = water; bg[k] = 0; sub[k] = sub2[k] = 0; continue; }
        if (y >= sf && y < back + 1 && x > X0 - 70 && x < X1 + 70) { if (!inC || y > fl[i] + 6) { fg[k] = rock; bg[k] = rockW; sub[k] = sub2[k] = 0; } continue; }
        sub[k] = sub2[k] = 0; const [bx, by] = toArt(x + 0.5, y + 0.5); if (bx > -3 && by > -3 && bx < M.W + 3 && by < M.H + 3) { let m = 0; for (let q = 0; q < 9; q++) if (shade(x * 3 + q % 3, y * 3 + ((q / 3) | 0))) m |= 1 << q; if (m) { WART.set(k, BODY); bg[k] = skin; skins++; if (y < back + 6 && ax > 150) { ART.set(k, BODY); fg[k] = hide; hides++; if (m !== ALL) sub[k] = PF | m | WET; } else fg[k] = water; continue; } } fg[k] = water; bg[k] = 0; } }
    b.lamps = []; Object.assign(b, { x: L.cx, y: C.base, rx: 1400, ry: 700, risen: true }); const P = RW.player; for (let y = Math.max(0, y0 - 40); y < Math.min(H, C.base + 260); y += 4) for (let x = 0; x < W; x += 4) F.dirty(x, y); C.info = { hides, skins, ms: Math.round(performance.now() - t0) }; return C; }
  // the sea goes by: everything far behind is drawn from where the whale has got to
  const SWIM = { x: 0, y: 0 }; { const b = V.G.sunkencity.back; V.G.sunkencity.back = function (g, cam, vw, vh, t, q, clip) { return b.call(this, g, q.risen ? { x: cam.x + SWIM.x, y: cam.y + SWIM.y } : cam, vw, vh, t, q, clip); }; }
  RW.v4whalecity = { rise, SWIM, toTile, toArt, get C() { return C; }, S, hide, skin };
})(window.RW = window.RW || {});

// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere (this site, Caleb 2026-12-21, 22:09): "make it so that blocks and things are still visible when everything goes dark".
// The bow's night sky and the staff's darkness ask here which parts must stay visible: blocks next to open air, plants and chests, and
// (for the staff) you and the enemies. Blocks also get a thin bright line where they meet the air. Rock deep inside stays dark.
(function (RW) {
  'use strict';
  const WD = RW.world, TS = RW.TILE || 16, mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.ctx = c.getContext('2d'); return c; };
  let map = null, key = '', x0 = 0, y0 = 0, edges = [], at = 0;
  const tile = (x, y) => { const t = RW.TILES[WD.get(x, y)]; return !t || t.key === 'air' || t.liquid ? 0 : t.solid ? 2 : 1; };
  function build(ox, oy) { const v = RW.view, tx = Math.floor(-ox / TS) - 1, ty = Math.floor(-oy / TS) - 1, W = Math.ceil(v.w / TS) + 3, H = Math.ceil(v.h / TS) + 3, k = tx + ',' + ty + ',' + W + ',' + H, now = performance.now(); if (k === key && now - at < 250) return; key = k; at = now; x0 = tx; y0 = ty;
    if (!map || map.width !== W || map.height !== H) map = mk(W, H); const T = new Uint8Array((W + 4) * (H + 4)), im = map.ctx.createImageData(W, H), g = (x, y) => T[(y + 2) * (W + 4) + x + 2]; for (let y = -2; y < H + 2; y++) for (let x = -2; x < W + 2; x++) T[(y + 2) * (W + 4) + x + 2] = tile(tx + x, ty + y); edges = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = g(x, y); let a = 0; if (c === 1) a = 0.5; else if (c === 2) { const o = (d) => { for (let j = -d; j <= d; j++) for (let i = -d; i <= d; i++) if (g(x + i, y + j) !== 2) return true; return false; }; a = o(1) ? 0.6 : o(2) ? 0.34 : 0.08; const X = (tx + x) * TS, Y = (ty + y) * TS; if (g(x, y - 1) !== 2) edges.push([X, Y, TS, 1, 1]); if (g(x, y + 1) !== 2) edges.push([X, Y + TS - 1, TS, 1, 0.45]); if (g(x - 1, y) !== 2) edges.push([X, Y, 1, TS, 0.6]); if (g(x + 1, y) !== 2) edges.push([X + TS - 1, Y, 1, TS, 0.6]); } im.data[(y * W + x) * 4 + 3] = Math.round(a * 255); }
    map.ctx.putImageData(im, 0, 0); }
  // take the blocks out of a dark picture the size of the view (c: its context, in world pixels)
  function cut(c, ox, oy, k) { build(ox, oy); c.save(); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = k == null ? 1 : k; c.imageSmoothingEnabled = false; c.drawImage(map, x0 * TS + ox, y0 * TS + oy, map.width * TS, map.height * TS); c.restore(); }
  function rims(g, ox, oy, col, a) { build(ox, oy); if (a <= 0.01) return; g.save(); g.fillStyle = col; edges.forEach(([x, y, w, h, v]) => { g.globalAlpha = a * v; g.fillRect(x + ox, y + oy, w, h); }); g.restore(); }
  let cv = null; const layer = () => { const v = RW.view, w = Math.ceil(v.w), h = Math.ceil(v.h); if (!cv || cv.width !== w || cv.height !== h) cv = mk(w, h); cv.ctx.setTransform(1, 0, 0, 1, 0, 0); cv.ctx.globalAlpha = 1; cv.ctx.globalCompositeOperation = 'source-over'; cv.ctx.clearRect(0, 0, w, h); return cv; };
  // the whole job: darkness k (0..1) in this colour, with the blocks, you and the enemies left visible
  function veil(g, ox, oy, k, col, rim) { if (k <= 0.005) return; const v = RW.view, c = layer(), q = c.ctx; q.fillStyle = col; q.fillRect(0, 0, c.width, c.height); cut(q, ox, oy, 1); q.globalCompositeOperation = 'destination-out'; const P = RW.player, E = RW.ent, see = [P].concat((E.enemies || []).filter((e) => !e.dead), E.boss && !E.boss.dead ? [E.boss] : [], E.npcs || [], E.drops || []); see.forEach((e) => { const w = e.w || 8, h = e.h || 8, x = e.x + w / 2 + ox, y = e.y + h / 2 + oy, r = Math.min(150, Math.max(w, h) * 0.75 + 9); if (x < -r || y < -r || x > c.width + r || y > c.height + r) return; const s = q.createRadialGradient(x, y, r * 0.35, x, y, r); s.addColorStop(0, 'rgba(0,0,0,0.62)'); s.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = s; q.fillRect(x - r, y - r, r * 2, r * 2); });
    g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = k; g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, c.width, c.height); g.restore(); rims(g, ox, oy, rim, 0.55 * k); }
  RW.v4dark = { cut, rims, layer, veil };
})(window.RW);

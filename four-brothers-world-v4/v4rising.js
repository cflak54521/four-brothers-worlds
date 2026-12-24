// © 2026 Isaac Flake. All Rights Reserved.
// v4rising (this site, Caleb 2026-12-24): THE WHALE RISES, in the sword's trial, when the huge knight has fallen. Three things, one after the other:
//  1. you are in the city: the whole world shakes, more and more, and the cave breaks open round you; the lights of the city come back on;
//  2. its eye opens, right beside the city, and looks for you;
//  3. you see the whole whale once, from very far, with its name; then back to you.
// After that the sea goes by behind the city for as long as you are on it (RW.v4whalecity.SWIM). RW.v4rising.begin(trial, done) / stop() / R.
(function (RW) {
  'use strict';
  const P = RW.player, FX = RW.fx, WD = RW.world, TS = RW.TILE || 16, Q = RW.v4whalecity, L = RW.v4grand && RW.v4grand.lib; if (!P || !FX || !Q || !L) return;
  const { cl, n01, rgb } = L, sm = (a, b, v) => { const q = cl((v - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); }, B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], NAME = 'LIVYATAN';
  const hv = (n, dl, ...a) => { try { const H = RW.v4heavy, AU = RW.audio; if (!H || !AU || !AU.ctx || AU.muted || !AU.noiseBuf) return; H.L[n](AU.ctx, AU.ctx.currentTime + (dl || 0), H.out(), ...a); } catch (e) { /* only a sound */ } }, call = (k) => RW.v4trial && RW.v4trial.call(k);
  // when each thing happens, in seconds
  const T1 = 6, OPEN = 6.45, EYE0 = 13.2, EYE1 = 19.4, FAR1 = 28.6; let R = null;

  // the whole whale as a small picture, one dot for two blocks, painted a few columns at a time
  function mapWork(ms) { const M = R.map; if (M.done) return; const t0 = performance.now(), W = WD.W, { fg, bg } = WD, A = RW.v4grand.ART, B = RW.v4grand.WART, hx = R.hx; while (M.x < M.w) { const x = M.x * 2 + 1; for (let y = 0; y < M.h; y++) { const Y = M.y0 + y * 2, k = Y * W + x, w = bg[k], t = RW.TILES[fg[k]]; let q = null; if (t.solid) { const a = A.get(k); q = (a && a.col && a.col(x * 3 + 1, Y * 3 + 1)) || hx((t.colors || ['#50605c'])[0]); } else if (w) { const b = B.get(k) || RW.v4skinAt(x, Y); q = b && b.wall ? b.wall(x * 3 + 1, Y * 3 + 1) : hx((RW.WALLS[w].colors || ['#333333'])[0]); } if (!q) continue; const i = (y * M.w + M.x) * 4; M.im.data[i] = q[0]; M.im.data[i + 1] = q[1]; M.im.data[i + 2] = q[2]; M.im.data[i + 3] = 255; } M.x++; if (performance.now() - t0 > ms) return; }
    const g = M.c.getContext('2d'); g.putImageData(M.im, 0, 0); const [ex, ey] = Q.eyeAt(), w = Q.EW / 6, h = Q.EH / 6; g.imageSmoothingEnabled = true; g.drawImage(Q.eyePic(10, 12, 6), ex / 32 - w / 2, (ey / 16 - M.y0) / 2 - h / 2, w, h); M.half = document.createElement('canvas'); M.half.width = M.w >> 1; M.half.height = M.h >> 1; const o = M.half.getContext('2d'); o.imageSmoothingEnabled = true; o.drawImage(M.c, 0, 0, M.w >> 1, M.h >> 1); { const im = o.getImageData(0, 0, M.half.width, M.half.height), D = im.data; for (let i = 3; i < D.length; i += 4) D[i] = D[i] > 110 ? 255 : 0; o.putImageData(im, 0, 0); } M.done = true; }

  function begin(I, done) { const c = new Map(); R = { I, done, t: 0, shook: 0, hx: (h) => { let q = c.get(h); if (!q) c.set(h, q = rgb(h)); return q; }, map: null, up: 0, vx: 0, over: false, bub: [], T: 0 }; Q.look.open = 0; }
  function stop() { R = null; Q.SWIM.x = Q.SWIM.y = 0; Q.look.open = 0; Q.look.blink = 0; Q.reset(); }
  function burst() { const I = R.I, C = Q.rise(1), b = WD.meta.v4biomes[0]; if (!C) return; const M = R.map = { x: 0, w: WD.W >> 1, y0: Math.max(4, Math.floor(C.base - 235)), h: 340, c: document.createElement('canvas'), done: false }; M.c.width = M.w; M.c.height = M.h; M.im = M.c.getContext('2d').createImageData(M.w, M.h); b.lamps = []; I.dark = 0; R.lamps = (I.lamps0 || []).filter((q) => { const x = Math.floor(q[0]) - I.L.X0; return x >= C.eL && x <= C.eR; }); R.lit = 0; }

  function step(dt) { const r = R, was = r.t, t = (r.t += dt), at = (a) => was < a && t >= a, I = r.I; r.T += dt; const S = Q.SWIM;
    if (t < T1) { const k = t / T1; if (at(0.05)) { hv('rumble', 0, 0.7, 6); } if (at(2.2)) { call(1.2); hv('rumble', 0, 1.1, 4.5); } if (at(4.4)) { hv('quake', 0, 1.2); }
      if ((r.shook -= dt) <= 0) { r.shook = 0.16; FX.shake(1 + 9 * k * k, 0.24); } I.bell.v += (Math.random() - 0.5) * 2.4 * k; const n = dt * (8 + 60 * k); for (let i = Math.floor(n + Math.random()); i > 0; i--) FX.debris(RW.cam.x + Math.random() * RW.view.w, RW.cam.y + 2, ['#6c948e', '#44686a', '#2c4c4c'], 1); if (k > 0.5 && Math.random() < dt * 5) hv('crackLow', 0, 0.8); if (at(5.4)) { hv('worldEnd', 0, 1.3); FX.shake(22, 1.8); } }
    if (at(OPEN)) { burst(); hv('worldEnd', 0, 1.2); hv('thud', 0, 1.8); call(1.4); }
    if (t < OPEN) return; if (r.map) mapWork(t > EYE1 - 1 ? 1e9 : 5);
    // up out of the sea floor, then away
    r.up = 900 * (1 - sm(OPEN, OPEN + 6, t)); r.vx += (250 - r.vx) * Math.min(1, dt * 0.35); S.y -= r.up * dt; S.x += r.vx * dt * (Q.C ? Q.C.dir : 1); if (t < OPEN + 5) { if ((r.shook -= dt) <= 0) { r.shook = 0.2; FX.shake(7 * (1 - sm(OPEN + 1, OPEN + 5, t)), 0.3); } }
    // the lights come back, from the palace to the edges
    if (r.lamps) { const R0 = sm(OPEN + 1.2, OPEN + 4.5, t) * 330, b = WD.meta.v4biomes[0]; if (r.lit < R0) { r.lit = R0; b.lamps = r.lamps.filter((q) => Math.abs(q[0] * TS - I.bell.x) < R0 * TS); } if (at(OPEN + 1.2)) I.lightsBack && I.lightsBack(); }
    if (t > OPEN && t < FAR1 + 0.6) P.vx = 0;
    // the camera floats up over the roofs, so that you see the cave is gone and the sea goes by
    { const k = sm(OPEN + 0.3, OPEN + 3.2, t) * (t < EYE0 ? 1 : 0); if (k > 0) { RW.cam.y -= 860 * k * Math.min(1, dt * 9); RW.cam.x += 170 * sm(OPEN + 2.4, EYE0, t) * Math.min(1, dt * 9); } }
    const [ex, ey] = Q.eyeAt();
    if (t > EYE0 && t < EYE1) { const u = t - EYE0; RW.cam.x = ex - RW.view.w / 2 + 6 * Math.sin(r.T * 0.5); RW.cam.y = ey - RW.view.h / 2 + 5 * Math.sin(r.T * 0.4); Q.look.open = sm(1.5, 3.3, u); Q.look.blink = u > 4 ? Math.max(0, 1 - Math.abs(u - 4.35) / 0.17) : 0; if (at(EYE0 + 1.4)) { hv('rumble', 0, 0.6, 2); hv('suckLow', 0, 0.9); } if (at(EYE0 + 3)) call(0.8); }
    if (at(EYE1 + 2.6)) { hv('gong', 0, 1.2, 36); call(1.5); }
    if (at(FAR1 - 0.35)) { RW.cam.x = P.x + 6 - RW.view.w / 2; RW.cam.y = P.y + 14 - RW.view.h / 2; } if (t > FAR1 + 0.4 && !r.over) { r.over = true; Q.look.open = 1; if (r.done) r.done(); } }

  // ---------------- drawing ----------------
  const FO = ['#0e3a44', '#1c5a62', '#3c8a8c', '#7cc0ba', '#d0f4ea'];
  function foam(g, vw, vh, k, sd) { if (k <= 0) return; const z = 6; for (let y = 0; y < vh; y += z) for (let x = 0; x < vw; x += z) { const n = n01(x / 38 + sd, y / 38 - sd * 2, 441) * 0.7 + n01(x / 11, y / 11 + sd * 5, 442) * 0.3 + (B4[((y / z) & 3) * 4 + ((x / z) & 3)] / 16 - 0.5) * 0.06, q = k * 1.35 - n; if (q <= 0) continue; g.fillStyle = FO[Math.min(4, Math.floor(q * 9))]; g.fillRect(x, y, z, z); } }   // white water that swallows the screen
  function far(g, vw, vh, u) { const M = R.map, dur = FAR1 - EYE1, z = Math.exp(Math.log(3) + (Math.log(0.5) - Math.log(3)) * sm(0.2, 2.9, u) + (Math.log(3.4) - Math.log(0.5)) * sm(dur - 1.7, dur - 0.1, u)); Q.sea(g, { x: u * 260, y: (Q.C ? Q.C.base * TS : 0) - 700 }, vw, vh, u); if (!M || !M.done) return; const small = z < 0.75, im = small ? M.half : M.c, s = small ? z * 2 : z, C = Q.C, fx = ((C.cx) / 2) / (small ? 2 : 1), fy = ((C.base - 20 - M.y0) / 2) / (small ? 2 : 1), k = sm(3, 0.5, z), midX = im.width / 2, midY = im.height * 0.47, cx = fx + (midX - fx) * (1 - Math.min(1, (z - 0.5) / 2)) , cy = fy + (midY - fy) * (1 - Math.min(1, (z - 0.5) / 2)); g.imageSmoothingEnabled = false; const cw = small ? 3 : 4; for (let x = 0; x < im.width; x += cw) { const X = (x - cx) * s + vw / 2; if (X < -cw * s - 1 || X > vw + 1) continue; const e = 1 - x / im.width, d = Math.round((Math.sin(u * 1.5 + e * 4.4) * (2 + 20 * e * e * e) / (small ? 1 : 0.5)) * s); g.drawImage(im, x, 0, cw, im.height, Math.floor(X), Math.round((0 - cy) * s + vh / 2) + d, Math.ceil(cw * s) + (s === 1 ? 0 : 1), Math.round(im.height * s)); } void k;
    // its name
    const a = sm(3.1, 3.9, u) * (1 - sm(dur - 2.2, dur - 1.7, u)); if (a > 0) { g.globalAlpha = a; g.textAlign = 'center'; g.font = '48px VT323, monospace'; const n = NAME.length, sp = 30 + 3 * sm(3, 7, u); [...NAME].forEach((ch, i) => { const X = Math.round(vw / 2 + (i - (n - 1) / 2) * sp), Y = 46; g.fillStyle = '#02080c'; [[-2, 0], [2, 0], [0, -2], [0, 2], [2, 2]].forEach(([p, q]) => g.fillText(ch, X + p, Y + q)); g.fillStyle = '#d8f4ec'; g.fillText(ch, X, Y); }); g.fillStyle = '#7cc0ba'; const w = Math.round(sm(3.3, 4.6, u) * 130); g.fillRect(Math.round(vw / 2 - w), 56, w * 2, 1); g.textAlign = 'left'; g.globalAlpha = 1; } }
  { const b = FX.drawOver; FX.drawOver = function (g) { const o = b.apply(this, arguments); if (R) try { const vw = RW.view.w, vh = RW.view.h, t = R.t; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); { const c = g.canvas; if (c.width !== vw) g.scale(c.width / vw, c.height / vh); }
        // the sea rushing past, over everything, while you are on it
        if (t > OPEN && !(t > EYE1 && t < FAR1)) { const up = R.up / 900, k = Math.min(1, R.vx / 250); g.fillStyle = '#b8ece4'; for (let i = 0; i < 34; i++) { const s = 0.6 + (i % 7) * 0.16, sx = Q.SWIM.x * 1.5 * s, sy = Q.SWIM.y * 0.9 * s, x = (((i * 131.7 - sx) % (vw + 60)) + vw + 60) % (vw + 60) - 30, y = (((i * 77.3 - sy) % (vh + 60)) + vh + 60) % (vh + 60) - 30; g.globalAlpha = 0.1 + 0.05 * (i % 4); g.fillRect(Math.round(x), Math.round(y), Math.round(2 + 9 * k * s * (1 - up)), Math.round(1 + 16 * up * s)); } g.globalAlpha = 1; }
        if (t > EYE1 && t < FAR1) far(g, vw, vh, t - EYE1);
        const f = Math.max(sm(T1 - 0.35, T1 + 0.35, t) * (1 - sm(OPEN + 0.25, OPEN + 1.7, t)), sm(FAR1 - 0.5, FAR1 - 0.05, t) * (1 - sm(FAR1 + 0.1, FAR1 + 0.9, t))); foam(g, vw, vh, f, Math.floor(t * 12) * 0.13);
        const d = Math.max(sm(EYE0 - 0.5, EYE0, t) * (1 - sm(EYE0 + 0.15, EYE0 + 0.9, t)), sm(EYE1 - 0.35, EYE1, t) * (1 - sm(EYE1 + 0.05, EYE1 + 0.5, t))); if (d > 0) { g.globalAlpha = d; g.fillStyle = '#000000'; g.fillRect(0, 0, vw, vh); g.globalAlpha = 1; } g.restore(); } catch (e) { g.restore(); console.error(e); } return o; }; }
  { const b = P.hurt; P.hurt = function () { if (R && R.t > OPEN && !R.over) return; return b.apply(this, arguments); }; }   // nothing hurts you while you only watch
  { const b = FX.update; FX.update = function (dt) { const r = b.apply(this, arguments); if (R) try { step(Math.min(0.05, dt)); } catch (e) { console.error(e); } return r; }; }
  RW.v4rising = { begin, stop, get R() { return R; }, times: { T1, OPEN, EYE0, EYE1, FAR1 } };
})(window.RW = window.RW || {});

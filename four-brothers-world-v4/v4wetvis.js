// © 2026 Isaac Flake. All Rights Reserved.
// (this site) Things in water stay clear (Caleb 2026-12-20). The game drew everyone, then the water and the cave darkness
// on top, so weapons, heroes and enemies faded out underwater. Now, when there is water on screen, the creatures pass
// (drops, NPCs, enemies, the boss, other players, the hero with the held weapon) is drawn once into a side layer and put
// down as normal; after the water and the light it is put down again, only where there is water, with a light blue tint.
// Out of the water everything looks exactly as before. Auras go the same way but added as light, so they look as on land.
// Also: lots of bubbles when you swing underwater. Loaded last.
(function (RW) {
  const E = RW.ent, WD = RW.world, P = RW.player, TS = RW.TILE || 16;
  if (!E || !E.drawPlayer || !RW.fx || !WD) return;
  const ON = { tint: 'rgba(40,120,170,0.16)' };
  RW.v4wetvis = ON;
  const mk = () => document.createElement('canvas');
  const layer = mk(), aura = mk(), mask = mk();   /* aura = the glow layer: anything drawn as added light goes there, so it adds up as on land */
  // a drawing surface that sends normal drawing to one canvas and added-light drawing ('lighter', 'screen') to the other,
  // keeping both in the same state (transform, colours, paths, clips)
  const GLOWOPS = { lighter: 1, screen: 1, 'plus-lighter': 1 };
  const DRAW = { fill: 1, stroke: 1, fillRect: 1, strokeRect: 1, fillText: 1, strokeText: 1, drawImage: 1 };
  const ONLYA = { createRadialGradient: 1, createLinearGradient: 1, createConicGradient: 1, createPattern: 1, getImageData: 1, createImageData: 1, putImageData: 1, measureText: 1, getTransform: 1, isPointInPath: 1, isPointInStroke: 1, getLineDash: 1, getContextAttributes: 1 };
  const PR = CanvasRenderingContext2D.prototype, METH = {}; Object.getOwnPropertyNames(PR).forEach((n) => { const d = Object.getOwnPropertyDescriptor(PR, n); if (d && typeof d.value === 'function') METH[n] = d.value; });
  function split(a, b) { const fns = {}, over = {}; return new Proxy(a, {
    get(t, k) { if (k in over) return over[k]; const v = METH[k]; if (!v) return a[k]; if (fns[k]) return fns[k];   /* always the canvas's own methods, so patches can't loop */
      return (fns[k] = DRAW[k] ? (...x) => v.apply(GLOWOPS[a.globalCompositeOperation] ? b : a, x) : ONLYA[k] ? (...x) => v.apply(a, x) : (...x) => { const r = v.apply(a, x); try { v.apply(b, x); } catch (e) { /* */ } return r; }); },
    set(t, k, v) { if (typeof v === 'function' || METH[k]) { over[k] = v; if (v === fns[k]) delete over[k]; return true; }   /* a file swapping a method for a moment */
      a[k] = v; try { b[k] = v; } catch (e) { /* */ } return true; } }); }
  const fit = (c, cv) => { if (c.width !== cv.width || c.height !== cv.height) { c.width = cv.width; c.height = cv.height; } };
  const fresh = (c) => { const h = c.getContext('2d'); h.setTransform(1, 0, 0, 1, 0, 0); h.globalAlpha = 1; h.globalCompositeOperation = 'source-over'; h.filter = 'none'; h.clearRect(0, 0, c.width, c.height); h.imageSmoothingEnabled = false; return h; };
  let mainG = null, on = false, cam0 = null, m0 = null, busy = false, auraUsed = false; const runs = [], queue = [];
  // the water on screen, as runs of tiles per row
  function findWater(cam, vw, vh) { runs.length = 0; const T = RW.T, x0 = Math.floor(cam.x / TS) - 1, y0 = Math.floor(cam.y / TS) - 1, x1 = Math.ceil((cam.x + vw) / TS) + 1, y1 = Math.ceil((cam.y + vh) / TS) + 1;
    for (let y = y0; y <= y1; y++) { let a = -1; for (let x = x0; x <= x1 + 1; x++) { const w = x <= x1 && WD.get(x, y) === T.water; if (w && a < 0) a = x; else if (!w && a >= 0) { runs.push(a, x - 1, y); a = -1; } } } }
  // other files can hand over a drawing (an aura) to be added as light, above the water too where there is water
  ON.later = (fn) => { if (!on || busy) return false; queue.push(fn); return true; };
  const bU = RW.fx.drawUnder;
  RW.fx.drawUnder = function (g, cam) {
    mainG = g; on = false; queue.length = 0; auraUsed = false;
    try { if (ON.off !== true && RW.game && RW.game.playing && cam && RW.view) { findWater(cam, RW.view.w, RW.view.h); on = runs.length > 0; }
      if (on) { cam0 = { x: cam.x, y: cam.y }; m0 = g.getTransform(); fit(layer, g.canvas); fit(aura, g.canvas); fresh(layer); fresh(aura); } } catch (e) { on = false; }
    const r = bU.apply(this, arguments);
    if (on && queue.length) { try { const h = SP(); h.setTransform(m0); queue.forEach((fn) => { h.save(); try { fn(h); } catch (e) { /* only a look */ } h.restore(); h.setTransform(m0); }); } catch (e) { /* */ } }
    queue.length = 0; return r;
  };
  let spl = null; const SP = () => spl || (spl = split(layer.getContext('2d'), aura.getContext('2d')));
  // the creatures pass goes into the side layer (each drawn once)
  const into = (obj, key) => { const base = obj[key]; if (typeof base !== 'function') return; obj[key] = function (g) {
    if (!on || busy || g !== mainG) return base.apply(this, arguments);
    busy = true; const h = SP(); try { h.setTransform(g.getTransform()); h.globalAlpha = 1; h.globalCompositeOperation = 'source-over'; h.filter = 'none'; h.imageSmoothingEnabled = false; const a = Array.prototype.slice.call(arguments); a[0] = h; return base.apply(this, a); } finally { busy = false; } }; };
  ON.into = into;   /* a file that draws on the hero later (v4fight.js) asks for the same */ into(E, 'draw'); if (RW.net) into(RW.net, 'drawPeers'); into(E, 'drawExtra'); into(E, 'drawPlayer');
  // put it down as normal just before the water
  const bW = WD.drawWater;
  WD.drawWater = function (g) {
    if (on && g === mainG) { try { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.globalCompositeOperation = 'source-over'; g.drawImage(layer, 0, 0); g.globalCompositeOperation = 'lighter'; g.drawImage(aura, 0, 0); g.restore(); } catch (e) { /* */ } }
    return bW.apply(this, arguments);
  };
  // after the water and the light: again, only where there is water
  const bO = RW.fx.drawOver;
  RW.fx.drawOver = function (g) {
    if (RW.v4altar && RW.v4altar.inside()) on = false;   /* (this site) not in the altar room */
    if (on && g === mainG) { on = false;
      try { const k = fresh(mask); k.setTransform(m0); k.fillStyle = '#fff'; for (let i = 0; i < runs.length; i += 3) k.fillRect(runs[i] * TS - Math.round(cam0.x), runs[i + 2] * TS - Math.round(cam0.y), (runs[i + 1] - runs[i] + 1) * TS, TS);
        const h = layer.getContext('2d'); h.setTransform(1, 0, 0, 1, 0, 0); h.globalAlpha = 1; h.filter = 'none'; h.globalCompositeOperation = 'destination-in'; h.drawImage(mask, 0, 0); h.globalCompositeOperation = 'source-atop'; h.fillStyle = ON.tint; h.fillRect(0, 0, layer.width, layer.height); h.globalCompositeOperation = 'source-over';
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.globalCompositeOperation = 'source-over'; g.drawImage(layer, 0, 0);
        { const a = aura.getContext('2d'); a.setTransform(1, 0, 0, 1, 0, 0); a.globalAlpha = 1; a.globalCompositeOperation = 'destination-in'; a.drawImage(mask, 0, 0); a.globalCompositeOperation = 'source-over'; g.globalCompositeOperation = 'lighter'; g.drawImage(aura, 0, 0); }
        g.restore(); } catch (e) { /* never break the frame */ }
    }
    on = false; drawBubbles(g, arguments[1]);
    return bO.apply(this, arguments);
  };

  // ---------------- bubbles when you swing underwater (lots: Caleb) ----------------
  const BUB = [], MAXB = 260;
  const wetAt = (x, y) => { try { return WD.isWaterAt(x, y); } catch (e) { return false; } };
  const aimNow = () => { try { const m = RW.mouseWorld(), c = P.center(); const dx = m.x - c.x, dy = m.y - c.y, d = Math.hypot(dx, dy) || 1; return { c, ux: dx / d, uy: dy / d }; } catch (e) { return null; } };
  function puff(x, y, n, sp, ux, uy) { for (let i = 0; i < n && BUB.length < MAXB; i++) { const a = Math.random() * 6.283, s = Math.random() * sp; if (!wetAt(x, y)) return;
    BUB.push({ x: x + (Math.random() - 0.5) * 6, y: y + (Math.random() - 0.5) * 6, vx: Math.cos(a) * s + (ux || 0) * sp * 0.8, vy: Math.sin(a) * s + (uy || 0) * sp * 0.8, r: Math.random() < 0.25 ? 2 : Math.random() < 0.6 ? 1 : 0, t: 0, life: 0.9 + Math.random() * 1.4, ph: Math.random() * 6.283 }); } }
  ON.puff = puff;
  let swWas = 0, last = performance.now(), rpT = 0, erT = 0;
  function tick() {
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    try {
      if (RW.game && RW.game.playing && !P.dead && (P.water || wetAt(P.x + P.w / 2, P.y + P.h / 2))) {
        const I = RW.input, A = aimNow(), held = P.held && P.held();
        const swing = P.swingT > 0, start = (swing && !(swWas > 0)) || (I && I.mouse && (I.mouse.lp || I.mouse.rp) && held);
        if (A && start) { const reach = 26 * (P.scale ? P.scale() : 1); for (let k = 0; k < 7; k++) { const sp = (k - 3) * 0.28, ux = A.ux * Math.cos(sp) - A.uy * Math.sin(sp), uy = A.ux * Math.sin(sp) + A.uy * Math.cos(sp); puff(A.c.x + ux * reach * (0.5 + k % 3 * 0.35), A.c.y + uy * reach * (0.5 + k % 3 * 0.35), 5, 60, ux, uy); } }
        if (A && swing) { const reach = 30 * (P.scale ? P.scale() : 1); puff(A.c.x + A.ux * reach, A.c.y + A.uy * reach, 3, 40, A.ux * 0.5, A.uy * 0.5); }   /* a trail off the weapon */
        swWas = P.swingT;
        rpT -= dt; const sp = Math.hypot(P.vx || 0, P.vy || 0); if (RW.v4ripple && (rpT <= 0) && (sp > 50 || swing)) { rpT = swing ? 0.12 : 0.28; const c2 = { x: P.x + P.w / 2 - (P.vx || 0) * 0.04, y: P.y + P.h / 2 - (P.vy || 0) * 0.04 }; RW.v4ripple(c2.x, c2.y, { r: swing ? 22 : 14, d: 0.5, bend: true, w: 0.55 }); }   /* (Caleb 2026-12-21) small ripples behind you as you move underwater */
      } else swWas = 0;
      erT -= dt; if (erT <= 0 && RW.v4ripple && RW.game && RW.game.playing && RW.cam && RW.view) { erT = 0.35; const cam = RW.cam, v = RW.view; let n = 0; (RW.ent.enemies || []).forEach((e) => { if (n >= 4 || e.dead || Math.hypot(e.vx || 0, e.vy || 0) < 50) return; const x = e.x + e.w / 2, y = e.y + e.h / 2; if (x < cam.x || x > cam.x + v.w || y < cam.y || y > cam.y + v.h || !wetAt(x, y)) return; n++; RW.v4ripple(x, y, { r: Math.min(30, 10 + Math.max(e.w, e.h) * 0.3), d: 0.5, bend: true, w: 0.5 }); }); }   /* and behind creatures swimming nearby */
    } catch (e) { /* */ }
    for (let i = BUB.length - 1; i >= 0; i--) { const b = BUB[i]; b.t += dt; b.vx *= Math.pow(0.15, dt); b.vy = b.vy * Math.pow(0.2, dt) - 70 * dt; b.x += (b.vx + Math.sin(b.t * 9 + b.ph) * 14) * dt; b.y += b.vy * dt;
      if (b.t > b.life || !wetAt(b.x, b.y)) BUB.splice(i, 1); }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  function drawBubbles(g, cam) { if (!BUB.length || !cam) return; g.save(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none';
    BUB.forEach((b) => { const x = Math.round(b.x - cam.x), y = Math.round(b.y - cam.y), fade = Math.min(1, (b.life - b.t) * 3); g.globalAlpha = 0.85 * fade;
      if (b.r === 0) { g.fillStyle = '#dff6ff'; g.fillRect(x, y, 1, 1); }
      else if (b.r === 1) { g.fillStyle = '#bfe8ff'; g.fillRect(x - 1, y, 1, 1); g.fillRect(x + 1, y, 1, 1); g.fillRect(x, y - 1, 1, 1); g.fillRect(x, y + 1, 1, 1); g.fillStyle = '#ffffff'; g.fillRect(x - 1, y - 1, 1, 1); }
      else { g.fillStyle = '#bfe8ff'; g.fillRect(x - 1, y - 2, 3, 1); g.fillRect(x - 1, y + 2, 3, 1); g.fillRect(x - 2, y - 1, 1, 3); g.fillRect(x + 2, y - 1, 1, 3); g.fillStyle = '#ffffff'; g.fillRect(x - 1, y - 1, 1, 1); } });
    g.restore(); }
})(window.RW);

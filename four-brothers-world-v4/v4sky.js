// © 2026 Isaac Flake. All Rights Reserved.
// v4sky (Caleb 2026-12-03): what's behind the world in Rock World, and the ocean above you.
//  * Above the sea: a painted pixel sky (day or night from the game's clock), drifting pixel clouds, far-off sea stacks.
//  * In the sea: deep blue with light rays.  * Underground: far cave walls (each layer its own colours), slow parallax,
//    faint glints and dust.  * The closer you are to the sea floor, the bluer and brighter the caves, with wavy light
//    from the water above.  * Drips from cave roofs in the top layer, a faint sound of waves and drips that fades as you
//    go deeper, and a depth meter beside the minimap (the sea, the layers, and you).
(function (RW) {
  'use strict';
  const WD = RW.world, TS = RW.TILE || 16, P = RW.player;
  if (!WD) return;
  const isRock = () => WD.def && WD.def.id === 'rock';
  const LAY = [   // the layers' far-wall colours (top stone, coral, kelp, scald, bone, void): base, dark, glint
    ['#3a342e', '#16130f', '#9fe0ff'], ['#4a2a36', '#180c12', '#ff8ab8'], ['#24381f', '#0b140a', '#a8f070'],
    ['#432414', '#150906', '#ffa040'], ['#4a4538', '#191710', '#f0ecc0'], ['#241c36', '#08060f', '#c090ff']];
  const tops = () => (RW.v3ringsLib && RW.v3ringsLib.TOP) || [452, 612, 804, 1034, 1310, 1641];
  const layerOf = (ty) => { const T = tops(); let j = 0; for (let k = 0; k < T.length - 1; k++) if (ty >= T[k]) j = k + 1; return Math.min(5, j); };
  const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; };

  // where the sea is: its surface row and the average sea-floor row (worked out once per world)
  let seaFor = null, SURF = 70, FLOOR = 125;
  function sea() {
    if (seaFor === WD.fg) return; seaFor = WD.fg; let surf = 999, fl = 0, n = 0;
    for (let x = 20; x < WD.W - 20; x += 37) { let s = -1; for (let y = 0; y < Math.min(WD.H, 400); y++) { const t = WD.get(x, y); if (s < 0 && t === RW.T.water) s = y; if (s >= 0 && RW.TILES[t] && RW.TILES[t].solid) { fl += y; n++; break; } } if (s >= 0) surf = Math.min(surf, s); }
    if (surf < 999) SURF = surf; if (n) FLOOR = Math.round(fl / n);
  }

  // ---------------- far cave walls: one tileable picture per layer, painted once ----------------
  const far = [];
  function farTex(j) {
    if (far[j]) return far[j];
    const N = 192, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), img = g.createImageData(N, N), D = img.data;
    const [b, d, gl] = LAY[j].map((h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; });
    const hs = (x, y, k) => { let h = ((x % N + N) % N) * 374761393 + ((y % N + N) % N) * 668265263 + k * 2147483647 | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      // big soft rock shapes (wrap-around), cobbles, cracks
      const s1 = Math.sin(x / N * Math.PI * 4 + Math.sin(y / N * Math.PI * 2) * 2) * Math.cos(y / N * Math.PI * 6 + Math.sin(x / N * Math.PI * 2)), shade = 0.45 + s1 * 0.25;
      const cx = Math.floor(x / 6), cy = Math.floor(y / 5), cell = hs(cx, cy, 3), crack = ((x % 6 === 0) || (y % 5 === 0)) && hs(x, y, 4) < 0.5;
      let f = shade + (cell - 0.5) * 0.25; if (crack) f -= 0.25; f = Math.max(0, Math.min(1, f));
      const q = (y * N + x) * 4; for (let k = 0; k < 3; k++) D[q + k] = d[k] + (b[k] - d[k]) * f; D[q + 3] = 255;
      if (hs(x, y, 9) > 0.9985) { D[q] = gl[0] * 0.6; D[q + 1] = gl[1] * 0.6; D[q + 2] = gl[2] * 0.6; }   // far glints
    }
    g.putImageData(img, 0, 0); return (far[j] = c);
  }

  // ---------------- the sky above the sea ----------------
  const clouds = []; for (let k = 0; k < 14; k++) clouds.push({ x: Math.random() * 4000, y: 8 + Math.random() * 120, w: 50 + Math.random() * 90, v: 3 + Math.random() * 6, par: 0.15 + Math.random() * 0.2 });
  function drawSky(g, cam, vw, top, bottom, sky, time) {
    if (bottom <= 0) return; const h = Math.min(bottom, 2000);
    const gr = g.createLinearGradient(0, bottom - Math.max(300, h), 0, bottom); gr.addColorStop(0, (sky && sky.top) || '#2a3e66'); gr.addColorStop(1, (sky && sky.bottom) || '#c8a0a0');
    g.fillStyle = gr; g.fillRect(0, 0, vw, bottom);
    const night = sky && sky.night;
    if (night) { g.fillStyle = 'rgba(220,230,255,.8)'; for (let k = 0; k < 90; k++) { const sx = ((k * 211.7 - cam.x * 0.05) % vw + vw) % vw, sy = bottom - 40 - ((k * 97.3) % Math.max(40, bottom - 40)); if (sy > 0) g.fillRect(Math.round(sx), Math.round(sy), (k % 7) ? 1 : 2, (k % 7) ? 1 : 2); } }
    // far sea stacks on the horizon
    const hz = bottom; g.fillStyle = night ? '#141a2a' : '#5a6a84';
    for (let k = 0; k < 9; k++) { const sx = ((k * 431 - cam.x * 0.12) % (vw + 300) + vw + 300) % (vw + 300) - 150, w = 30 + (k * 37) % 60, hh = 18 + (k * 53) % 46;
      g.fillRect(Math.round(sx), hz - hh, w, hh); g.fillRect(Math.round(sx) + 4, hz - hh - 6, w - 12, 6); g.fillRect(Math.round(sx) + 10, hz - hh - 10, Math.max(4, w - 26), 4); }
    // pixel clouds
    clouds.forEach((c) => { const x = ((c.x + time * c.v - cam.x * c.par) % (vw + 300) + vw + 300) % (vw + 300) - 150, y = bottom - 30 - c.y * 1.4; if (y < -20) return;
      g.fillStyle = night ? 'rgba(150,160,195,.6)' : 'rgba(255,246,240,.8)'; const X = Math.round(x), Y = Math.round(y), W = Math.round(c.w);
      g.fillRect(X, Y, W, 8); g.fillRect(X + 8, Y - 6, W - 20, 6); g.fillRect(X + 20, Y - 10, Math.max(6, W - 46), 4);
      g.fillStyle = night ? 'rgba(90,98,130,.55)' : 'rgba(200,180,200,.6)'; g.fillRect(X + 4, Y + 8, W - 8, 2); });
  }

  // ---------------- the backdrop ----------------
  const bB = WD.drawBackdrop;
  // (Caleb 2026-12-18: fix zooming) this backdrop replaces the older ones in Rock World, and those were also where the
  // canvas gets its size and scale for the zoom each frame; without that, zooming changed how much world is shown but
  // not the canvas, so zoomed out the hero went off screen and zoomed in the world only filled a corner. Do it here.
  const cvG = document.getElementById('game');
  let lw = 0, lh = 0;
  function sizeForZoom(g) {
    try { const v = RW.view, HD = RW.v2hd; if (RW.v2hdApply) RW.v2hdApply(false);
      // keep the middle of the screen still while the view changes size (the zoom glides)
      if (lw && lh && (v.w !== lw || v.h !== lh) && RW.game && RW.game.playing) { RW.cam.x += (lw - v.w) / 2; RW.cam.y += (lh - v.h) / 2; }
      lw = v.w; lh = v.h;
      const sc = HD ? HD.scale : 1; g.setTransform(sc, 0, 0, sc, 0, 0); g.imageSmoothingEnabled = false;
      const k = (RW.v3zoom ? RW.v3zoom.get() : 1) / (RW.v3camZoom || 1);
      if (k !== 1 && cvG && !(RW.v3pixMode && RW.v3pixMode())) { v.scale = sc / k; v.w = Math.ceil(cvG.width / v.scale); v.h = Math.ceil(cvG.height / v.scale); g.setTransform(v.scale, 0, 0, v.scale, 0, 0); }
    } catch (e) { /* keep drawing */ }
  }
  RW.v4sizeOnly = sizeForZoom;   // for the trial's ship, where nothing of the world behind is drawn (index.html)
  WD.drawBackdrop = function (g, cam, vw, vh, time, sky) {
    if (!isRock() || !WD.fg) return bB.apply(this, arguments);
    sizeForZoom(g);
    sea();
    const yS = SURF * TS - cam.y, yF = FLOOR * TS - cam.y, t = time || performance.now() / 1000;
    // underground: far walls with parallax, each layer its colour
    if (yF < vh && !(RW.v4sealed && RW.v4sealed())) {   /* (12-26: lag) the trial's sea covers all of it */
      const y0 = Math.max(0, Math.floor(yF));
      const ty0 = Math.floor((cam.y + y0) / TS), ty1 = Math.floor((cam.y + vh) / TS), j0 = layerOf(ty0), j1 = layerOf(ty1);
      for (let j = j0; j <= j1; j++) {
        const T = tops(), a = j === 0 ? -1e9 : T[j - 1] * TS - cam.y, b = j < 5 ? T[j] * TS - cam.y : 1e9, ya = Math.max(y0, Math.floor(a)), yb = Math.min(vh, Math.ceil(b)); if (yb <= ya) continue;
        const tex = farTex(j), px = Math.floor(-cam.x * 0.35) % tex.width, py = Math.floor(-cam.y * 0.35) % tex.height;
        g.save(); g.beginPath(); g.rect(0, ya, vw, yb - ya); g.clip(); g.imageSmoothingEnabled = false;
        for (let y = py - tex.height; y < vh; y += tex.height * 2) for (let x = px - tex.width; x < vw; x += tex.width * 2) g.drawImage(tex, x, y, tex.width * 2, tex.height * 2);
        const depth = Math.min(1, j * 0.16 + 0.35); g.fillStyle = 'rgba(4,4,10,' + depth + ')'; g.fillRect(0, ya, vw, yb - ya);
        g.restore();
      }
    }
    // the sea itself
    if (yS < vh && yF > 0) { const a = Math.max(0, yS), b = Math.min(vh, yF); const gr = g.createLinearGradient(0, yS, 0, yF); gr.addColorStop(0, '#1a5a7e'); gr.addColorStop(1, '#06182a'); g.fillStyle = gr; g.fillRect(0, a, vw, b - a);
      g.fillStyle = 'rgba(200,240,255,0.05)'; for (let k = 0; k < 7; k++) { const x0 = ((k * 233 - cam.x * 0.4 + t * 6) % (vw + 200) + vw + 200) % (vw + 200) - 100; g.beginPath(); g.moveTo(x0, a); g.lineTo(x0 + 30, a); g.lineTo(x0 + 110, b); g.lineTo(x0 + 60, b); g.fill(); } }
    // the sky
    if (yS > 0) drawSky(g, cam, vw, 0, Math.min(vh, yS), sky, t);
    WD.backdropUnder = cam.y + vh / 2 > SURF * TS;
  };

  // ---------------- the ocean above: blue light pouring down near the sea floor (drawn over the darkness) ----------------
  if (RW.fx && RW.fx.drawOver) { const bO = RW.fx.drawOver; RW.fx.drawOver = function (g, cam, time) {
    const r = bO.apply(this, arguments);
    try { if (isRock() && WD.fg && !(RW.v4arena && RW.v4arena.inside())) /* (this site) no ocean in the arena */ { sea(); const v = RW.view, vw = v.w, vh = v.h, yF = FLOOR * TS - cam.y, reach = 220 * TS, t = time || performance.now() / 1000;
      const below = cam.y + vh / 2 - FLOOR * TS;
      if (below > -vh && below < reach && yF < vh) {
        // (this site, Caleb 2026-12-19: 'fix the water') the light is drawn on its own layer, faded in softly at the top
        // instead of starting on a hard line, and only kept over open space (air and water), never over solid rock
        const y0 = Math.max(0, yF), m = g.getTransform(), cw = Math.ceil(vw), ch = Math.ceil(vh);
        if (!RW.__v4oceanC) { RW.__v4oceanC = document.createElement('canvas'); RW.__v4oceanM = document.createElement('canvas'); }
        const L = RW.__v4oceanC, M = RW.__v4oceanM; if (L.width !== cw || L.height !== ch) { L.width = cw; L.height = ch; } const lg = L.getContext('2d'); lg.setTransform(1, 0, 0, 1, 0, 0); lg.clearRect(0, 0, cw, ch);
        const gr = lg.createLinearGradient(0, yF, 0, yF + reach); gr.addColorStop(0, 'rgba(40,120,190,0)'); gr.addColorStop(0.02, 'rgba(40,120,190,0.15)'); gr.addColorStop(0.12, 'rgba(30,100,170,0.09)'); gr.addColorStop(0.55, 'rgba(25,80,150,0.045)'); gr.addColorStop(1, 'rgba(20,60,120,0)');
        lg.fillStyle = gr; lg.fillRect(0, y0, cw, ch - y0);
        if (false) for (let k = 0; k < 6; k++) { const base = yF + 24 + k * 110; if (base < -40) continue; if (base > vh + 40) break; const a = 0.018 * (1 - k / 6); lg.fillStyle = 'rgba(140,210,255,' + a + ')';   // (Caleb 2026-12-20: 'fix this') the wavy bands looked like a strange line across the dark: removed
          for (let x = 0; x < vw; x += 4) { const wx = x + cam.x, yy = base + Math.sin(wx / 53 + t * 0.8 + k * 1.7) * 16 + Math.sin(wx / 21 - t * 1.4 + k) * 5; if (yy > y0 && yy < vh) { lg.fillRect(x, Math.round(yy) - 3, 4, 7); lg.fillRect(x, Math.round(yy) - 1, 4, 3); } } }
        // the mask: open blocks only, softened a little at their edges
        const tx0 = Math.floor(cam.x / TS), ty0 = Math.floor(cam.y / TS), tw = Math.ceil(vw / TS) + 2, th = Math.ceil(vh / TS) + 2; if (M.width !== tw || M.height !== th) { M.width = tw; M.height = th; }
        const mg = M.getContext('2d'), id = mg.createImageData(tw, th), D = id.data, TL = RW.TILES;
        for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) { const t2 = TL[WD.get(tx0 + x, ty0 + y)]; if (!t2 || !t2.solid) D[(y * tw + x) * 4 + 3] = 255; }
        mg.putImageData(id, 0, 0); lg.globalCompositeOperation = 'destination-in'; lg.imageSmoothingEnabled = true; lg.drawImage(M, tx0 * TS - cam.x, ty0 * TS - cam.y, tw * TS, th * TS); lg.globalCompositeOperation = 'source-over';
        g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(L, 0, 0, cw, ch);
        g.restore(); } } } catch (e) { /* keep drawing */ }
    return r; }; }

  // ---------------- drips from the roofs in the top layer ----------------
  const F = () => RW.v3fine;
  let dripT = 0;
  function drips(dt) {
    if (!isRock() || !RW.game.playing || !RW.fx || !RW.fx.spawn) return; dripT -= dt; if (dripT > 0) return; dripT = 0.18;
    const ty = Math.floor((P.y) / TS); if (ty > tops()[0] || ty < FLOOR) return;
    const v = RW.view, cam = RW.cam, f = F();
    for (let tries = 0; tries < 6; tries++) {
      const wx = cam.x + Math.random() * v.w, wy0 = cam.y + Math.random() * v.h * 0.6;
      if (f && f.on) { const C = f.C, cx = Math.floor(wx / C); let cy = Math.floor(wy0 / C); for (let k = 0; k < 30; k++, cy++) { if (f.cellAt(cx, cy) !== -1 && f.cellAt(cx, cy + 1) === -1) { spawnDrip(wx, (cy + 1) * C); return; } } }
      else { const tx = Math.floor(wx / TS); let tyy = Math.floor(wy0 / TS); for (let k = 0; k < 10; k++, tyy++) { const a = RW.TILES[WD.get(tx, tyy)], b = RW.TILES[WD.get(tx, tyy + 1)]; if (a && a.solid && b && !b.solid) { spawnDrip(wx, (tyy + 1) * TS); return; } } }
    }
  }
  function spawnDrip(x, y) { RW.fx.spawn({ x, y, vx: 0, vy: 30, life: 1.4, color: '#9fd8ff', size: 1, grav: 520 }); if (Math.random() < 0.25) plink(Math.hypot(x - P.x, y - P.y)); }

  // ---------------- sounds: waves above, drips ----------------
  let snd = null;
  function sound() {
    const A = RW.audio; if (!A || !A.ctx || !A.master) return null; if (snd) return snd;
    const ctx = A.ctx, len = ctx.sampleRate * 3, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0); let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }   // brown noise
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380; const gn = ctx.createGain(); gn.gain.value = 0;
    src.connect(lp); lp.connect(gn); gn.connect(A.master); src.start(); snd = { ctx, gn }; return snd;
  }
  function plink(dist) { const A = RW.audio; if (!A || A.muted || !A.ctx || !A.master || dist > 500) return; const ctx = A.ctx, o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime, f = 900 + Math.random() * 700;
    o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.55, t + 0.09); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.025 * (1 - dist / 500) + 0.0002, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    o.connect(g); g.connect(A.master); o.start(t); o.stop(t + 0.16); }
  function waves(time) {
    const s = sound(); if (!s) return; const A = RW.audio;
    let want = 0; if (isRock() && RW.game.playing && !A.muted) { const ty = (P.y + P.h / 2) / TS; want = ty < FLOOR ? 0.05 : Math.max(0, 1 - (ty - FLOOR) / 160) * 0.04; want *= 0.7 + 0.3 * Math.sin(time * 0.4) * Math.sin(time * 0.23 + 1); }
    s.gn.gain.setTargetAtTime(want, s.ctx.currentTime, 0.6);
  }

  // ---------------- depth meter beside the minimap ----------------
  let meter = null;
  function drawMeter() {
    const mini = document.getElementById('v3mini'); const show = isRock() && RW.game.playing && mini && getComputedStyle(mini).display !== 'none' && mini.getBoundingClientRect().width > 0;
    if (!meter) { meter = document.createElement('canvas'); meter.id = 'v4depth'; meter.width = 14; meter.height = 104; meter.title = 'Depth: the sea, the layers, and you';
      meter.style.cssText = 'position:fixed;z-index:5;image-rendering:pixelated;border:2px solid #2a2636;background:#000;pointer-events:none'; document.body.appendChild(meter); }
    meter.style.display = show ? 'block' : 'none'; if (!show) return;
    const r = mini.getBoundingClientRect(); meter.style.left = Math.round(r.right + 6) + 'px'; meter.style.top = Math.round(r.top) + 'px'; meter.style.height = Math.round(r.height) + 'px'; meter.style.width = '14px';
    const g = meter.getContext('2d'), H = meter.height, W = meter.width, rows = WD.H, y = (ty) => Math.round(ty / rows * H);
    g.fillStyle = '#5a7aa8'; g.fillRect(0, 0, W, y(SURF)); g.fillStyle = '#1a6a9a'; g.fillRect(0, y(SURF), W, y(FLOOR) - y(SURF));
    const T = tops(); for (let j = 0; j < 6; j++) { const a = j === 0 ? FLOOR : T[j - 1], b = j < 5 ? T[j] : rows; g.fillStyle = LAY[j][0]; g.fillRect(0, y(a), W, y(b) - y(a)); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, y(a), W, 1); }
    const py = y((P.y + P.h / 2) / TS); g.fillStyle = '#000'; g.fillRect(0, py - 2, W, 5); g.fillStyle = '#ffe080'; g.fillRect(1, py - 1, W - 2, 3);
  }

  // every frame, alongside the game
  let lastT = performance.now(), meterT = 0;
  const tick = (now) => { const dt = Math.min(0.1, (now - lastT) / 1000); lastT = now; try { if (WD.fg && isRock()) { sea(); drips(dt); } waves(now / 1000); meterT -= dt; if (meterT <= 0) { meterT = 0.2; drawMeter(); } } catch (e) { /* keep going */ } requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  RW.v4sky = { sea: () => ({ SURF, FLOOR }) };
})(window.RW);

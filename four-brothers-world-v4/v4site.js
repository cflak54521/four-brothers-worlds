// © 2026 Isaac Flake. All Rights Reserved.
// v4site: this site's own V4 changes (Caleb 2026-12-03): the game is called Stalagmere; the title menu sits in front of the
// hanging town (V4Load.paintTown, gently moving); in-game menus are dark carved-stone panels.
(function () {
  'use strict';
  const NAME = 'Stalagmere';
  document.title = NAME;
  const st = document.createElement('style');
  st.textContent = `
#v4titlebg{position:fixed;inset:0;width:100%;height:100%;image-rendering:pixelated;z-index:0;pointer-events:none}
#title{background:radial-gradient(ellipse at 50% 55%, rgba(4,4,10,.0), rgba(4,4,10,.55)) !important}
#title .wrap{position:relative;z-index:1}
#logo.v4logo{font-family:'Press Start 2P',monospace;font-size:clamp(26px,5.4vw,54px);line-height:1.1;color:#f4ecdc;letter-spacing:2px;
  text-shadow:0 4px 0 #2a1e14,0 8px 0 #000,0 0 28px rgba(255,200,120,.35)}
#title:not(.hidden-ui){display:block !important}
#title .wrap{height:100%;max-width:none !important;justify-content:space-between;padding:5vh 16px 4vh !important;box-sizing:border-box}
#title .v4top{display:flex;flex-direction:column;align-items:center;gap:12px}
#title .v4bottom{display:flex;flex-direction:column;align-items:center;gap:10px;width:100%}
#title .sub{text-shadow:2px 2px 0 #000;color:#d8cfc0 !important;font-size:19px !important;max-width:min(46ch,92vw) !important}
#v4fold{display:flex;flex-direction:column;gap:8px;align-items:center}
#v4fold[hidden]{display:none}
#title #version{font-size:13px;opacity:.6}
#c-sp{display:none !important}
#title .v4bottom .row{flex-wrap:nowrap !important;gap:8px !important}
#title .v4bottom .row .btn{white-space:nowrap;padding-left:12px;padding-right:12px}
@media (max-width:900px){#title .v4bottom .row{flex-wrap:wrap !important}}
`;
  document.head.appendChild(st);
  // ---------------- Stalagmere as it looks in the game, close up: built from the game's own block pictures and townsfolk ----------------
  const TS = 16, MW = 48, MH = 26;
  const bridgeY = (xa, xb, ya, yb, x) => { const dy = yb - ya, st = Math.min(Math.abs(dy), xb - xa), s0 = xa + Math.floor((xb - xa - st) / 2); return ya + Math.sign(dy) * Math.max(0, Math.min(st, x - s0)); };   // stairs in the middle

  let tw = null;
  function buildTown() {
    const A = RW.art, T = RW.T, WL = RW.W, TL = RW.TILES; if (!A || !A.tiles || !A.tiles[T.brick] || !A.tiles[T.brick][0]) return null;
    const fg = new Int16Array(MW * MH).fill(-1), bg = new Int16Array(MW * MH).fill(-1), set = (x, y, t) => { if (x >= 0 && y >= 0 && x < MW && y < MH) fg[y * MW + x] = t; }, setb = (x, y, w) => { if (x >= 0 && y >= 0 && x < MW && y < MH) bg[y * MW + x] = w; };
    const H = (a, b, k) => RW.hash2(a, b, 900 + (k || 0));
    const roofY = []; for (let x = 0; x < MW; x++) roofY.push(2 + Math.round(Math.sin(x / 5.3) * 1.2 + H(x, 1) * 1.4));
    for (let x = 0; x < MW; x++) for (let y = 0; y < MH; y++) { if (y <= roofY[x]) set(x, y, H(x, y, 2) < 0.2 ? T.deepstone : T.stone); setb(x, y, WL.cave); }
    [[11, 4], [21, 6], [33, 3], [45, 5]].forEach(([sx, len]) => { for (let k = 0; k < len; k++) { const w = Math.max(0, Math.round((1 - k / len) * 1.4)); for (let dx = -w; dx <= w; dx++) set(sx + dx, roofY[sx] + 1 + k, T.spire); } });
    const lanterns = [], walkers = [];
    const house = (x0, x1, roof, floor) => {
      for (let x = x0; x <= x1; x++) for (let y = roof; y <= floor; y++) { const edge = x === x0 || x === x1 || y === roof || y === floor; set(x, y, edge ? (y === floor ? T.ironplate : T.brick) : -1); setb(x, y, WL.brick); }
      for (let y = floor - 3; y < floor; y++) { set(x0, y, -1); set(x1, y, -1); }
      [x0 + 1, x1 - 1].forEach((cx) => { for (let y = roofY[cx] + 1; y < roof; y++) set(cx, y, T.chain); });
      const lx = Math.round((x0 + x1) / 2); set(lx, roof + 1, T.lantern); lanterns.push([lx, roof + 1]);
      return { x0, x1, roof, floor };
    };
    const a = house(2, 14, 8, 14), b = house(27, 39, 10, 16);
    // furniture, from the game's own blocks
    const put = (k, x, y) => { if (T[k] != null) set(x, y, T[k]); };
    put('bed', 4, 13); put('woodchest', 7, 13); put('workbench', 9, 13); put('bookshelf', 12, 13); put('bookshelf', 12, 12); put('bookshelf', 12, 11);
    put('banner_r', 6, 10); put('window', 9, 10); put('window', 10, 10); put('torchwall', 4, 11);
    put('forge', 29, 15); put('stonechest', 32, 15); put('v3cauldron', 34, 15); put('bookshelf', 37, 15); put('bookshelf', 37, 14); put('banner_r', 31, 12); put('window', 34, 12); put('window', 35, 12); put('torchwall', 29, 13);
    [[4, 11], [29, 13], [29, 15]].forEach((q) => lanterns.push(q));
    // (Caleb 2026-12-12) bridges are flat and straight, with stairs at the lower end (the game's town bridges are built the same way)
    const bridges = []; const walk = (xa, xb, ya, yb) => { bridges.push([xa, xb, ya, yb]); for (let x = xa; x <= xb; x++) { const y = bridgeY(xa, xb, ya, yb, x); if (x === xa || x === xb || x === Math.round((xa + xb) / 2)) for (let yy = roofY[x] + 1; yy < y; yy++) if (fg[yy * MW + x] === -1) set(x, yy, T.chain); } };
    walk(15, 26, 14, 16); walk(0, 1, 14, 14); walk(40, 47, 16, 16);
    // a stalagmite from below with a little farm ledge
    for (let y = 18; y < MH; y++) { const w = Math.round((y - 18) * 0.35); for (let dx = -w; dx <= w; dx++) set(22 + dx, y, T.spire); }
    for (let x = 18; x <= 21; x++) { set(x, 19, T.soil); set(x, 18, x % 2 ? T.crop_mush : T.crop_moss); }
    set(22, 17, T.lantern); lanterns.push([22, 17]);
    walkers.push({ id: 'v3vil_2', x0: a.x0 + 2, x1: a.x1 - 2, y: a.floor, v: 10, p: 0.2 }, { id: 'v3vil_5', x0: 16, x1: 26, ya: 14, yb: 16, v: 9, p: 0.7 }, { id: 'v3vil_8', x0: b.x0 + 2, x1: b.x1 - 2, y: b.floor, v: 7, p: 0.4 });
    // the still picture: back walls, then blocks; decor (chains, walkway, lantern) is drawn each frame
    const c = document.createElement('canvas'); c.width = MW * TS; c.height = MH * TS; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    g.fillStyle = '#07070c'; g.fillRect(0, 0, c.width, c.height);
    // back walls: cave wall at small-block size, so no big squares show (Caleb 2026-12-12); built walls (brick) stay whole
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const w = bg[y * MW + x]; if (w < 0 || !A.walls[w]) continue;
      if (w !== WL.cave) { const im = A.walls[w][(x * 7 + y * 3) % 3]; if (im) g.drawImage(im, x * TS, y * TS); continue; }
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const cx = x * 3 + i, cy = y * 3 + j, im = A.walls[w][Math.floor(H(cx, cy, 11) * 3) % 3]; if (!im) continue;
        const X = Math.ceil(cx * 16 / 3), Y = Math.ceil(cy * 16 / 3), X2 = Math.ceil((cx + 1) * 16 / 3), Y2 = Math.ceil((cy + 1) * 16 / 3);
        g.drawImage(im, (i * 16 / 3) | 0, (j * 16 / 3) | 0, 5, 5, X, Y, X2 - X, Y2 - Y); } }
    const decor = [];
    // (Caleb 2026-12-12) bridges are one smooth sloped plank, not separate big-block pieces with steps between them
    bridges.forEach(([xa, xb, ya, yb]) => { const X0 = xa * TS, X1 = (xb + 1) * TS;
      // the plank height at each pixel: flat across a block; where the next block is a row lower (or higher), that block is three stair steps
      const yAt = (X) => { const x = Math.floor(X / TS), y = bridgeY(xa, xb, ya, yb, x) * TS, prev = x > xa ? bridgeY(xa, xb, ya, yb, x - 1) * TS : y;
        if (prev === y) return y; const step = Math.min(2, Math.floor((X - x * TS) / (TS / 3))); return prev + (y - prev) * (step + 1) / 3; };
      for (let X = X0; X < X1; X++) { const Y = Math.round(yAt(X)), seam = (X - X0) % 9 === 0, end = X === X0 || X === X1 - 1, rise = Math.round(yAt(X - 1)) !== Y && X > X0;
        g.fillStyle = '#1c1a20'; g.fillRect(X, Y - 1, 1, 6); if (rise) { const Yp = Math.round(yAt(X - 1)); g.fillRect(X, Math.min(Y, Yp) - 1, 1, Math.abs(Y - Yp) + 6); }
        if (end) continue;
        g.fillStyle = seam ? '#4a4652' : '#8a8490'; g.fillRect(X, Y, 1, 1);
        g.fillStyle = seam ? '#3a3640' : '#6a6470'; g.fillRect(X, Y + 1, 1, 2);
        g.fillStyle = '#3a3640'; g.fillRect(X, Y + 3, 1, 1);
        if (H(X, 3, 14) < 0.12) { g.fillStyle = '#5a5660'; g.fillRect(X, Y + 1, 1, 1); } } });
    // natural rock as V4 draws it: made of small blocks (3 across a big block's space), ragged at open edges, each a tiny copy of the stone's picture
    const NAT = new Set([T.stone, T.deepstone, T.spire, T.soil]), solidAt = (x, y) => { if (x < 0 || x >= MW) return true; if (y < 0) return true; if (y >= MH) return false; const t = fg[y * MW + x]; return t >= 0 && !(TL[t] && TL[t].decor); };
    const cell = new Uint8Array(MW * 3 * MH * 3), cid = new Int16Array(MW * 3 * MH * 3).fill(-1), CW3 = MW * 3;
    // (Caleb 2026-12-12: no big steps) the ceiling, stalactites and the stalagmite are shaped at small-block size
    const CH = MH * 3, roofS = (cx) => (2.4 + Math.sin(cx / 15.9) * 1.2 + (RW.noise2(cx / 4, 0.5, 931) - 0.5) * 2.2) * 3 + (H(cx, 0, 12) < 0.3 ? 1 : 0);
    const tips = [[11, 4], [21, 6], [33, 3], [45, 5]];
    const rockS = (cx, cy) => { const r = roofS(cx); if (cy <= r) return T.stone;
      for (const [sx, len] of tips) { const k = (cy - r) / (len * 3); if (k < 0 || k > 1) continue; const w = (1 - k) * 4.6 + 0.6 + (RW.noise2(cx / 2, cy / 3, 933) - 0.5) * 1.2; if (Math.abs(cx + 0.5 - (sx * 3 + 1.5)) <= w) return T.spire; }
      if (cy >= 54) { const w = (cy - 54) * 0.35 + 0.8 + (RW.noise2(cx / 2, cy / 3, 935) - 0.5) * 1.4; if (Math.abs(cx + 0.5 - (22 * 3 + 1.5)) <= w) return T.spire; }
      return -1; };
    for (let cy = 0; cy < CH; cy++) for (let cx = 0; cx < MW * 3; cx++) { const m = rockS(cx, cy); if (m < 0) continue; const big = fg[Math.floor(cy / 3) * MW + Math.floor(cx / 3)]; if (big >= 0 && !NAT.has(big)) continue;
      cell[cy * MW * 3 + cx] = 1; cid[cy * MW * 3 + cx] = m === T.stone && RW.noise2(cx / 5, cy / 5, 917) > 0.62 ? T.deepstone : m; }
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const t = fg[y * MW + x]; if (t < 0) continue; const td = TL[t];
      if (td && td.decor) { decor.push([x, y, t]); continue; }
      if (t === T.stone || t === T.deepstone || t === T.spire) continue;
      if (!NAT.has(t)) { const v = A.tiles[t]; if (v && v.length) g.drawImage(v[(x * 5 + y * 3) % v.length], x * TS, y * TS); continue; }
      const oU = !solidAt(x, y - 1), oD = !solidAt(x, y + 1), oL = !solidAt(x - 1, y), oR = !solidAt(x + 1, y);
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const cx = x * 3 + i, cy = y * 3 + j, hh = H(cx, cy, 7);
        let open = false; const eU = j === 0 && oU, eD = j === 2 && oD, eL = i === 0 && oL, eR = i === 2 && oR, edges = eU + eD + eL + eR;
        if (edges >= 2) open = hh < 0.85; else if (edges === 1) open = (i === 1 || j === 1) ? hh < 0.18 : hh < 0.45;
        // (Caleb 2026-12-12: no 3x3 squares) dark stone comes in blobs at small-block size, not whole big blocks
        let tt = t; if (t === T.stone || t === T.deepstone) tt = (RW.noise2 ? RW.noise2(cx / 5, cy / 5, 917) : H(cx >> 1, cy >> 1, 3)) > (RW.noise2 ? 0.62 : 0.8) ? T.deepstone : T.stone;
        if (!open) { cell[cy * CW3 + cx] = 1; cid[cy * CW3 + cx] = tt; } } }
    const cx0 = (i) => Math.ceil(i * 16 / 3);
    for (let cy = 0; cy < MH * 3; cy++) for (let cx = 0; cx < CW3; cx++) { if (!cell[cy * CW3 + cx]) continue; const t = cid[cy * CW3 + cx], v = A.tiles[t]; if (!v || !v.length) continue;
      const X = cx0(cx), Y = cx0(cy), W = cx0(cx + 1) - X, Hh = cx0(cy + 1) - Y; g.drawImage(v[(cx * 5 + cy * 3) % v.length], X, Y, W, Hh);
      const op = (a, b) => a < 0 || a >= CW3 || b < 0 ? false : b >= MH * 3 ? true : !cell[b * CW3 + a];
      if (op(cx, cy - 1)) { g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(X, Y, W, 1); }
      if (op(cx, cy + 1)) { g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(X, Y + Hh - 1, W, 1); }
      if (op(cx - 1, cy)) { g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(X, Y, 1, Hh); }
      if (op(cx + 1, cy)) { g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(X + W - 1, Y, 1, Hh); } }
    return { c, decor, lanterns, walkers, fg };
  }
  function gameTown(g, w, h, t) {
    if (!tw) { tw = buildTown(); if (!tw) return false; }
    const A = RW.art, TL = RW.TILES, sc = Math.max(w / (MW * TS), h / (MH * TS)) * 1.0;
    // a slow drift across the town
    const vw = w / sc, vh = h / sc, ox = Math.max(0, (MW * TS - vw) / 2 + Math.sin(t * 0.05) * Math.max(0, (MW * TS - vw) / 2)), oy = Math.max(0, (MH * TS - vh) * 0.45);
    g.save(); g.imageSmoothingEnabled = false; g.setTransform(sc, 0, 0, sc, -ox * sc, -oy * sc);
    g.drawImage(tw.c, 0, 0);
    tw.decor.forEach(([x, y, id]) => { try { A.drawDecor(g, TL[id], x * TS, y * TS, t, 0, x, y); } catch (e) { /* skip */ } });
    tw.walkers.forEach((m) => { const fr = A.species(m.id); if (!fr) return; const span = m.x1 - m.x0, k = ((t * m.v / TS / span + m.p) % 2), f = k < 1 ? k : 2 - k, dir = k < 1 ? 0 : 1, xt = m.x0 + f * span;
      const yt = m.y != null ? m.y : bridgeY(Math.round(m.x0), Math.round(m.x1), m.ya, m.yb, Math.floor(xt)); const im = fr[58 + (Math.floor(t * 10) % 12)] || fr[0]; const pic = im[dir] || im[0];
      g.drawImage(pic, Math.round(xt * TS - pic.width / 2), Math.round(yt * TS - pic.height + 2)); });
    // light: dark everywhere except round the lanterns (flickering) and a dim blue from below
    g.setTransform(1, 0, 0, 1, 0, 0);
    const L = (lx, ly, r, col, a) => { const X = (lx * TS + 8 - ox) * sc, Y = (ly * TS + 8 - oy) * sc, gr = g.createRadialGradient(X, Y, 0, X, Y, r * sc); gr.addColorStop(0, col.replace('A', a)); gr.addColorStop(1, col.replace('A', 0)); g.fillStyle = gr; g.fillRect(X - r * sc, Y - r * sc, r * 2 * sc, r * 2 * sc); };
    g.fillStyle = 'rgba(3,3,8,0.64)'; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'lighter';
    tw.lanterns.forEach(([lx, ly], i) => { const fl = 0.85 + 0.15 * Math.sin(t * 7 + i * 2) * Math.sin(t * 2.7 + i); L(lx, ly, 110, 'rgba(255,190,110,A)', 0.22 * fl); });
    const gr = g.createLinearGradient(0, h * 0.7, 0, h); gr.addColorStop(0, 'rgba(30,90,140,0)'); gr.addColorStop(1, 'rgba(30,90,140,0.25)'); g.fillStyle = gr; g.fillRect(0, h * 0.7, w, h * 0.3);
    g.globalCompositeOperation = 'source-over';
    // floating motes
    for (let k = 0; k < 40; k++) { const mx = ((k * 97.3) % w), my = h - ((t * (6 + k % 5) * sc / 2 + k * 53) % (h + 20)), a = 0.3 + 0.3 * Math.sin(t + k); g.fillStyle = k % 3 ? 'rgba(255,216,144,' + a + ')' : 'rgba(159,224,255,' + a + ')'; g.fillRect(Math.round(mx + Math.sin(t * 0.7 + k) * 6), Math.round(my), Math.max(1, Math.round(sc)), Math.max(1, Math.round(sc))); }
    const vg = g.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.7)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
    g.restore(); return true;
  }
  window.V4Site = { gameTown };

  // ---------------- Rock World only (Caleb 2026-12-03): new heroes are rocks; no portal to other worlds; the Field Guide shows Rock World ----------------
  const RWx = window.RW, U = RWx && RWx.ui;
  if (U && U.showCreator) { const bSC = U.showCreator; U.showCreator = function (fresh) {
    const r = bSC.apply(this, arguments);
    if (fresh || !RWx.player.look) { const box = document.getElementById('c-sp'); const b = box && [...box.querySelectorAll('button')].find((x) => x.textContent === 'Rock'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); }
    try { pickStart(!!(fresh || !RWx.player.look)); } catch (e) { /* the maker still works */ }
    return r; }; }
  // (Caleb 2026-12-20) a new hero starts with no head (bare) until you pick one; nothing else has to be picked and Start always works
  let pickOn = false, headPicked = false, pickTimer = null;
  const headRow = () => { const cr = document.getElementById('creator'); if (!cr) return null; return [...cr.querySelectorAll('.opt')].find((r) => { const l = r.querySelector('.label'); return l && l.textContent.trim() === 'Head' && r.querySelector('.chips button') && r.style.display !== 'none'; }) || null; };
  function pickTick() {
    const cr = document.getElementById('creator'); if (!cr || cr.classList.contains('hidden-ui')) { clearInterval(pickTimer); pickTimer = null; return; }
    if (!pickOn || headPicked) return; const r = headRow(); if (r) r.querySelectorAll('.chips button').forEach((b) => b.setAttribute('aria-pressed', /^bare$/i.test(b.textContent.trim()) ? 'true' : 'false')); }
  function pickStart(fresh) {
    pickOn = fresh; headPicked = false;
    const cr = document.getElementById('creator');
    if (cr && !cr.__v4pick) { cr.__v4pick = true; cr.addEventListener('click', (ev) => { if (!pickOn) return; const b = ev.target.closest && ev.target.closest('button'); if (!b) return;
        if (b.id === 'c-rand') { headPicked = true; return; } const r = b.closest('.opt'), l = r && r.querySelector('.label'); if (l && l.textContent.trim() === 'Head' && b.closest('.chips')) headPicked = true; }, true); }
    const A = RWx.art; if (A && A.dressed && !A.__v4pickD) { A.__v4pickD = true; const bD = A.dressed; A.dressed = function (sp, look) { try { const c2 = document.getElementById('creator'); if (pickOn && !headPicked && look && sp === 'rock' && c2 && !c2.classList.contains('hidden-ui') && look.topper !== 'bare') look.topper = 'bare'; } catch (e) { /* */ } return bD.apply(this, arguments); }; }
    if (!pickTimer) pickTimer = setInterval(pickTick, 120); pickTick(); }
  if (U && U.renderGuide) { const bRG = U.renderGuide; U.renderGuide = function () {
    const SP = RWx.SPECIES, TY = RWx.TYPES, rockSp = {}; Object.entries(SP).forEach(([k, v]) => { if (v.world === 'rock') rockSp[k] = v; });
    const ty = {}; Object.entries(TY).forEach(([k, v]) => { if (Object.values(rockSp).some((q) => q.type === k)) ty[k] = v; });
    if (!ty[U.guideType]) U.guideType = Object.keys(ty)[0] || U.guideType;
    RWx.SPECIES = rockSp; RWx.TYPES = ty; try { return bRG.apply(this, arguments); } finally { RWx.SPECIES = SP; RWx.TYPES = TY; const gb = document.getElementById('gblurb'); if (gb) gb.textContent = gb.textContent.replace(/\s*Created by:[^.]*\.?\s*$/, ''); } }; }
  const RDEF = RWx && RWx.WORLDS && RWx.WORLDS.rock;
  if (RDEF && RDEF.generate) { const bG = RDEF.generate; RDEF.generate = function () {
    const w = bG.apply(this, arguments), T = RWx.T;
    if (w && w.fg && T.townportal != null) for (let i = 0; i < w.fg.length; i++) if (w.fg[i] === T.townportal) w.fg[i] = T.air;
    return w; }; }

  // ---------------- loading screens (Caleb 2026-12-03): page open, making/loading a world, joining, waystones/portkeys, respawning ----------------
  const L = window.V4Load, P = RWx && RWx.player;
  const frames = (n) => new Promise((res) => { let k = 0; const f = () => (++k >= n ? res() : requestAnimationFrame(f)); requestAnimationFrame(f); });
  const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
  // draw the small-block chunks round a point before you see it; moves the bar from a to b
  async function prewarm(px, py, a, b) {
    const F = RWx.v3fine; if (!F || !F.on || !F.prewarmChunk || !RWx.world.sub) { L.set(b); return; }
    const vw = (RWx.view && RWx.view.w) || 1100, vh = (RWx.view && RWx.view.h) || 680, k0 = Math.floor((px - vw * 0.75) / F.CW), k1 = Math.floor((px + vw * 0.75) / F.CW), j0 = Math.floor((py - vh * 0.75) / F.CW), j1 = Math.floor((py + vh * 0.75) / F.CW);
    const list = []; for (let j = j0; j <= j1; j++) for (let k = k0; k <= k1; k++) list.push([k, j, Math.hypot(k * F.CW - px, j * F.CW - py)]); list.sort((p1, p2) => p1[2] - p2[2]);
    let t = performance.now();
    for (let i = 0; i < list.length; i++) { F.prewarmChunk(list[i][0], list[i][1]); if (performance.now() - t > 24) { L.set(a + (b - a) * (i / list.length)); await frames(1); t = performance.now(); } }
    L.set(b);
  }
  let busy = 0;   // > 0 while a loading screen this file opened is up
  // called by the game just before it boots (main.js), once RW.game exists
  window.V4Site.wire = function () {
    const G = RWx.game; if (!L || !G || G.v4wired) return; G.v4wired = true;
    // (Caleb 2026-12-25) opening the page used to build the world you played last, only to throw it away and build it again after the menu (a minute or
    // two for a Huge one). Now there is just a small empty room in memory until you pick a world or join a friend.
    RWx.v4waitRoom = () => { const WD = RWx.world, def = RWx.WORLDS.rock, W = 64, H = 48, spawn = def.spawn || { x: 32, y: 24 }; if (!def.spawn) def.spawn = spawn; WD.plant = new Map(); if (WD.light) WD.light.w = 0; WD.wActive = new Set(); Object.assign(WD, { def, W, H, fg: new Uint16Array(W * H), bg: new Uint16Array(W * H), meta: { npcs: {}, wait: 1 }, explored: new Uint8Array(W * H), skyTop: new Int16Array(W), genMs: 0 }); WD.dirtySky = false; };
    // page open: up from the first moment, down when the title menu shows
    L.show('page'); L.set(0.08, 'Loading the game…'); busy++;
    const A = RWx.art;
    if (A && A.buildTiles) { const b0 = A.buildTiles; A.buildTiles = function () { L.set(0.18, 'Painting the blocks…'); return b0.apply(this, arguments); }; }
    if (A && A.loadSpeciesImages) { const b0 = A.loadSpeciesImages; A.loadSpeciesImages = async function () { L.set(0.3, 'Waking the townsfolk…'); const r = await b0.apply(this, arguments); L.set(0.42); return r; }; }
    if (RWx.net && RWx.net.init) { const b0 = RWx.net.init; RWx.net.init = async function () { L.set(0.5, 'Getting ready to play together…'); const r = await b0.apply(this, arguments); L.set(0.58); return r; }; }
    if (U && U.showTitle) { const b0 = U.showTitle; U.showTitle = function () { const r = b0.apply(this, arguments); if (L.shown && busy) { L.set(1, 'Ready'); busy = 0; L.hide(); } return r; }; }
    // making or loading a world (and the world a friend's room sends): let the screen show, then build the world
    const bEW = G.enterWorld; G.enterWorld = async function (id) {
      const mine = !L.shown; if (mine) { L.show(G.v4joining ? 'join' : 'world'); busy++; }
      if (mine) { L.set(0.06, 'Opening the world…'); await frames(2); }
      L.set(mine ? 0.12 : 0.62, RWx.v4hugeOn && RWx.v4hugeOn() ? 'Carving a Huge world… this takes a minute or two, and the picture may stand still while it works.' : 'Carving caves and filling the sea…'); await frames(2);   // (Caleb 2026-12-18) Huge worlds take a while
      const r = await bEW.apply(this, arguments);
      L.set(mine ? 0.62 : 0.8, 'Waking the townsfolk…'); await frames(1);
      if (mine && !G.v4inStart && !G.v4joining) { busy--; L.hide(); }
      return r;
    };
    const bStart = G.start; G.start = async function () {
      G.v4inStart = true; let r;
      try { r = await bStart.apply(this, arguments); } finally { G.v4inStart = false; }
      if (!L.shown) { L.show('world'); busy++; L.set(0.7); }
      L.set(0.7, 'Getting the world ready to draw…');
      const c = P.center ? P.center() : { x: P.x, y: P.y }; await prewarm(c.x, c.y, 0.72, 0.98);
      busy = 0; L.hide(); return r;
    };
    if (RWx.net && RWx.net.joinGame) { const b0 = RWx.net.joinGame; RWx.net.joinGame = async function () { G.v4joining = true; L.show('join'); busy++; L.set(0.1, 'Finding the room…');
      try { const r = await b0.apply(this, arguments); L.set(0.4, 'Your friend is sending their world…'); return r; } catch (e) { busy = 0; L.hide(); G.v4joining = false; throw e; } }; }
    // once a join has brought the world in, the screen comes down
    { const b0 = G.enterWorld; G.enterWorld = async function () { const r = await b0.apply(this, arguments); if (G.v4joining) { G.v4joining = false; busy = 0; L.set(1, 'Joined'); L.hide(); } return r; }; }
    // respawning, and big jumps across the world (waystones, Portkeys)
    if (P && P.respawn) { const b0 = P.respawn; P.respawn = function () { const r = b0.apply(this, arguments); travel('respawn'); return r; }; }
    let last = null;
    const travel = async (kind) => { if (L.shown) return; L.show(kind); busy++; L.set(0.1, kind === 'respawn' ? 'Waking up…' : 'Stepping through…'); await frames(2); const c = P.center(); await prewarm(c.x, c.y, 0.15, 0.97); P.invulnT = Math.max(P.invulnT || 0, 1); busy = Math.max(0, busy - 1); L.hide(); last = c; };
    const watch = () => { if (window.__v4noTravel) last = null;   /* (this site) the altar room comes and goes without the travelling screen */ if (RWx.game.playing && !P.dead && !L.shown && !window.__v4noTravel) { const c = P.center(); if (last && Math.hypot(c.x - last.x, c.y - last.y) > 70 * 16) travel('travel'); last = c; } requestAnimationFrame(watch); };
    requestAnimationFrame(watch);
  }

  // ---------------- dark carved-stone panels for the menus in the game (bag, crafting, settings, controls, guide, map, talking) ----------------
  function stoneFrame() {
    const S = 12, N = S * 3, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
    const hsh = (x, y, k) => { let h = (x * 374761393 + y * 668265263 + k * 99991) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const d = Math.min(x, y, N - 1 - x, N - 1 - y); if (d >= S) continue;   // the frame is S wide; the middle stays clear
      const blk = hsh(Math.floor(x / 4), Math.floor(y / 3), 1), v = 30 + Math.floor(blk * 18) + Math.floor(hsh(x, y, 2) * 7);
      let col = [v, v - 3, v + 4];
      if (d === 0 || d === S - 1) col = [10, 9, 14];                                   // dark outline outside and inside
      else if (d === 1) col = [v + 26, v + 23, v + 30];                               // lit bevel
      else if (d === S - 2) col = [18, 16, 24];                                       // shadow toward the middle
      else if (x % 4 === 0 && y % 3 === 0) col = [v - 16, v - 18, v - 12];           // block seams
      g.fillStyle = 'rgb(' + col.join(',') + ')'; g.fillRect(x, y, 1, 1);
    }
    const rune = ['#.#.#.#', '.#####.', '##.#.##', '.##.##.', '##.#.##', '.#####.', '#.#.#.#']; // a bit larger (Caleb 2026-12-09)
    [[2, 2], [N - 9, 2], [2, N - 9], [N - 9, N - 9]].forEach(([rx, ry]) => { g.fillStyle = 'rgba(30,60,80,.75)'; g.fillRect(rx - 1, ry - 1, 9, 9); g.fillStyle = 'rgba(40,80,100,.2)'; g.fillRect(rx - 2, ry - 2, 11, 11); g.fillStyle = '#6fa4b8'; // darker runes (Caleb 2026-12-09)
      rune.forEach((row, yy) => [...row].forEach((ch, xx) => { if (ch === '#') g.fillRect(rx + xx, ry + yy, 1, 1); })); });
    return c.toDataURL();
  }
  {
    const st2 = document.createElement('style');
    st2.textContent = `
.modal{z-index:40}
#v3mini,#v3minibtn{z-index:5}
#ui{z-index:6}
body:has(.modal:not(.hidden-ui)) #v3minibtn{visibility:hidden}
.modal > .panel.stone{border:30px solid transparent !important;border-image:url(${stoneFrame()}) 12 / 30px / 0 round !important;image-rendering:pixelated;
  background:#0b0a10 radial-gradient(ellipse at 50% 0%, rgba(120,200,255,.05), rgba(0,0,0,0) 60%) padding-box !important;box-shadow:0 10px 0 rgba(0,0,0,.45), 0 0 40px rgba(0,0,0,.6) !important}
.modal > .panel.stone .phead h3, .modal > .panel.stone > h3{color:#f0e6d2;text-shadow:2px 2px 0 #000}
.modal .slot{background:#13111a !important;border-color:#2e2a38 !important;box-shadow:inset 0 2px 0 #000, inset 0 -1px 0 #3a3446 !important}
`;
    document.head.appendChild(st2);
  }

  const ready = () => {
    const logo = document.getElementById('logo'); if (logo) { logo.className = 'v4logo'; logo.textContent = NAME; }
    // layout: name and tagline at the top, the town in the middle, the buttons along the bottom; 'Play together' folds away
    const wrap = document.querySelector('#title .wrap'), row = document.querySelector('#title .row');
    if (wrap && row && !wrap.querySelector('.v4top')) {
      const top = document.createElement('div'); top.className = 'v4top'; const bot = document.createElement('div'); bot.className = 'v4bottom';
      const fold = document.createElement('div'); fold.id = 'v4fold'; fold.hidden = true;
      ['mp', 'netstatus', 'cloudstatus'].forEach((id) => { const e = document.getElementById(id); if (e) fold.appendChild(e); });
      const pt = document.createElement('button'); pt.className = 'btn'; pt.type = 'button'; pt.id = 'v4together'; pt.textContent = 'Play together';
      pt.onclick = () => { fold.hidden = !fold.hidden; pt.classList.toggle('primary', !fold.hidden); };
      const home = document.getElementById('b-home2'); row.insertBefore(pt, home || null); if (home) home.textContent = 'Home page';
      const ver = document.getElementById('version');
      [logo, document.querySelector('#title .sub')].forEach((e) => e && top.appendChild(e));
      bot.append(fold, row); if (ver) bot.appendChild(ver);
      wrap.innerHTML = ''; wrap.append(top, bot);
    }
    const sub = document.querySelector('#title .sub'); if (sub) sub.textContent = 'A world of rock under an endless sea. Dig down through the layers, build, and face what waits in the deep.';
    const ver = document.getElementById('version'); if (ver) ver.textContent = '';
    // the town behind the title menu, while the menu is up
    const title = document.getElementById('title'); if (!title || !window.V4Load) return;
    const cv = document.createElement('canvas'); cv.id = 'v4titlebg'; title.prepend(cv); const g = cv.getContext('2d'); const t0 = performance.now();
    const frame = () => {
      if (!title.classList.contains('hidden-ui') && getComputedStyle(title).display !== 'none') {
        const w = Math.ceil(innerWidth / 2), h = Math.ceil(innerHeight / 2);   // half size: it's pixel art anyway, and cheaper
        if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
        const tt = (performance.now() - t0) / 1000; if (!gameTown(g, w, h, tt)) V4Load.paintTown(g, w, h, tt, { seed: 7 });
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();

// ---------------- problem catcher (Caleb 2026-12-12: a screen glitch on Safari we can't see here) ----------------
// Any error, or a warning carrying an error, is kept and shown in a small box in the corner, so a screenshot of it tells
// us what broke. Press F8 to show or hide the box (it also shows the screen and canvas sizes); the Copy button puts the text on the clipboard.
(function () {
  'use strict';
  const log = [], add = (kind, args) => { try { const s = Array.from(args).map((a) => (a && a.stack) ? String(a.stack).split('\n').slice(0, 3).join(' | ') : typeof a === 'object' ? (() => { try { return JSON.stringify(a); } catch (e) { return String(a); } })() : String(a)).join(' ').slice(0, 400);
      if (/willReadFrequently/.test(s)) return; const last = log[log.length - 1]; if (last && last.s === s) { last.n++; } else { log.push({ kind, s, n: 1, t: new Date().toLocaleTimeString() }); if (log.length > 30) log.shift(); } show(kind === 'error' || /Error|TypeError|undefined|null/.test(s)); } catch (e) { /* never break the game */ } };
  // count the canvases the game makes and how many pixels they hold (Safari has a limit)
  try { const list = []; const bc = document.createElement.bind(document); document.createElement = function (t) { const el = bc.apply(document, arguments); if (String(t).toLowerCase() === 'canvas') { list.push(new WeakRef(el)); if (list.length > 20000) list.splice(0, 5000); } return el; };
    window.__v4cv = { get n() { return list.filter((w) => w.deref()).length; }, area: () => list.reduce((a, w) => { const c = w.deref(); return a + (c ? c.width * c.height : 0); }, 0) }; } catch (e) { /* no counting */ }
  // (Caleb 2026-12-21) if the browser runs out of room for pictures, give back the painted ground and try again before giving up
  try { const Pr = CanvasRenderingContext2D.prototype, gi = Pr.getImageData; Pr.getImageData = function (x, y, w, h) { try { return gi.apply(this, arguments); } catch (e) { if (!e || e.name === 'SecurityError' || e.name === 'IndexSizeError' || e instanceof TypeError) throw e;
        try { const F = window.RW && RW.v3fine; if (F && F.chunks) { F.chunks.forEach((c) => { if (c && c.cv) c.cv.width = c.cv.height = 0; }); F.chunks.clear(); } } catch (e2) { /* */ } return gi.apply(this, arguments); } }; } catch (e) { /* the plain one */ }
  const bw = console.warn, be = console.error;
  console.warn = function () { add('warn', arguments); return bw.apply(console, arguments); };
  console.error = function () { add('error', arguments); return be.apply(console, arguments); };
  window.addEventListener('error', (e) => add('error', [e.error || e.message, (e.filename || '').split('/').pop() + ':' + e.lineno]));
  window.addEventListener('unhandledrejection', (e) => add('error', [e.reason]));
  let box = null, hidden = false;
  function show(auto) {
    if (auto === false && !box) return; if (hidden && auto) return;
    if (!box) { box = document.createElement('div'); box.id = 'v4errors'; box.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:9999;max-width:min(560px,90vw);max-height:40vh;overflow:auto;background:rgba(20,8,10,.92);border:2px solid #a03a3a;color:#ffd8d0;font:12px/1.35 monospace;padding:8px 10px;white-space:pre-wrap';
      const head = document.createElement('div'); head.style.cssText = 'display:flex;gap:8px;align-items:center;margin-bottom:6px;color:#fff'; head.innerHTML = '<b style="flex:1">Problem box: take a screenshot of this</b>';
      const cp = document.createElement('button'); cp.textContent = 'Copy'; cp.onclick = () => { try { navigator.clipboard.writeText(box.querySelector('.b').textContent); cp.textContent = 'Copied'; } catch (e) { /* no clipboard */ } };
      const x = document.createElement('button'); x.textContent = 'Hide (F8)'; x.onclick = () => { hidden = true; box.style.display = 'none'; };
      head.append(cp, x); box.appendChild(head); const body = document.createElement('div'); body.className = 'b'; box.appendChild(body); document.body.appendChild(box); }
    let diag = ''; try { const c = document.getElementById('game'), r = c.getBoundingClientRect(), RWd = window.RW, v = RWd && RWd.view, hd = RWd && RWd.v2hd;
      diag = 'screen ' + innerWidth + 'x' + innerHeight + ' dpr ' + devicePixelRatio + ' | game canvas ' + c.width + 'x' + c.height + ' shown ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' | view ' + (v && Math.round(v.w) + 'x' + Math.round(v.h) + ' scale ' + v.scale) + ' | hd ' + (hd && hd.scale + ' k' + hd.k) + ' | pix ' + (RWd && RWd.v3pixMode ? RWd.v3pixMode() : '-') + ' | zoom ' + (RWd && RWd.v3zoom ? RWd.v3zoom.get() : '-') + ' res ' + (RWd && RWd.v3resScale ? RWd.v3resScale(devicePixelRatio) : '-') + ' | playing ' + !!(RWd && RWd.game && RWd.game.playing) + ' | canvases ' + (window.__v4cv ? window.__v4cv.n + ' (' + Math.round(window.__v4cv.area() / 1e6) + ' Mpx)' : '?') + '\n'; } catch (e) { diag = 'diag failed ' + e + '\n'; }
    box.querySelector('.b').textContent = diag + navigator.userAgent.replace(/^Mozilla\/5\.0 /, '') + '\n' + log.map((l) => l.t + ' ' + l.kind + (l.n > 1 ? ' x' + l.n : '') + ': ' + l.s).join('\n');
    if (!hidden) box.style.display = 'block';
  }
  window.addEventListener('keydown', (e) => { if (e.code !== 'F8') return; e.preventDefault();
    const open = box && box.style.display !== 'none'; if (open) { hidden = true; box.style.display = 'none'; return; }
    hidden = false; if (!box) { log.length || log.push({ kind: 'info', s: 'no problems logged', n: 1, t: new Date().toLocaleTimeString() }); show(true); } else show(true); });
  window.V4Errors = { log };
})();

// ---------------- zooming keeps you in the middle (Caleb 2026-12-12) ----------------
// The camera is kept by its top-left corner, so when zooming changed the view's size the picture jumped toward the upper
// left and slid back. Now, when the view changes size, the camera moves by half the change, so the middle stays put.
(function () {
  'use strict';
  const RW = window.RW, WD = RW && RW.world; if (!WD || !WD.drawBackdrop) return;
  const b = WD.drawBackdrop; let lw = 0, lh = 0;
  WD.drawBackdrop = function (g, cam) {
    try { const v = RW.view; if (RW.v2hdApply) RW.v2hdApply(false);   // size the view for this frame first
      if (lw && lh && (v.w !== lw || v.h !== lh) && RW.game && RW.game.playing) { const dx = (lw - v.w) / 2, dy = (lh - v.h) / 2;
        RW.cam.x += dx; RW.cam.y += dy; if (cam && cam !== RW.cam) { cam.x = Math.round(cam.x + dx); cam.y = Math.round(cam.y + dy); } }
      lw = v.w; lh = v.h; } catch (e) { /* keep drawing */ }
    return b.apply(this, arguments);
  };
})();

// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere (this site, Caleb 2026-12-18): the rune forges, part C of the rune system.
//  * The Stalagmere hall (runes 1-8): small, carved into the cliff beside town, an open arch with two statues, pillars,
//    old dwarven statues, fire braziers, carvings of runes 1-8 on the wall, grey stone and warm fire light.
//  * A forge cavern deep in each layer, in a random place (about 200 x 200 blocks; the Hollow Dark's twice as tall and
//    much grander, and it wakes runes 17-20). A dry pocket of air, walls of ancient stone nothing can break, themed to
//    its layer (a drowned coral temple; kelp curtains; basalt columns with lava cracks, some broken and leaning; inside
//    the ribs of a giant ancient beast; a giant ancestor statue, a ring of huge runes and floating islands).
//  * The anvil sits on a floating island, reached by gently bobbing stepping stones. Click the anvil for the forge
//    window: Wake a tablet, or Upgrade your rune (5 times, +10% mining speed, reach, ore sense and light each; each new
//    rune starts at 0).
//  * The way in is a big round rune door: touch it and it splits into 4 and slides slowly, heavily away.
//  * A deep hum can be heard from about 100 blocks; never on the map; inside: the music fades out, footsteps echo
//    loud and eerie, you heal fully in 10 seconds, no creatures, and nothing can be built (it is sacred).
//  * Waking (4 s, can't be stopped): 3 strikes of an invisible hammer with sparks, the tablet floats over the anvil, the
//    runes on the walls light up, the ancestor speaks, a flash and a shake, then a big banner and the rune's name burns
//    above the anvil and stays there.
(function (RW) {
  'use strict';
  const F = RW.v3fine, WD = RW.world, E = RW.ent, P = RW.player, U = RW.ui, R = RW.register, A = RW.art;
  if (!F || !WD || !E || !P || !U || !R || !A) return;
  const T = RW.T, TS = RW.TILE || 16;
  const tile = (d) => { if (T[d.key] != null) return T[d.key]; const id = RW.TILES.length; RW.TILES.push(Object.assign({}, d, { id })); T[d.key] = id; return id; };

  // ---------------- themes ----------------
  const TH = {
    hall: { name: 'Stalagmere Hall', st: ['#8a8690', '#6a6670', '#4a464e', '#2a282e'], glow: [255, 170, 80], rune: '#ffcf8a', bg: '#2e2c30', runes: [1, 8] },
    coral: { name: 'Coral Forge', st: ['#a07880', '#7a5660', '#563a44', '#2e1e26'], glow: [255, 140, 170], rune: '#ffc0d4', bg: '#120c12', li: 1, runes: [9, 10] },
    kelp: { name: 'Kelp Forge', st: ['#7a8a74', '#56664f', '#3a4834', '#1e2a1a'], glow: [120, 240, 140], rune: '#b0ffc0', bg: '#0a110c', li: 2, runes: [11, 12] },
    scald: { name: 'Scald Forge', st: ['#4a4040', '#342c2c', '#221c1c', '#100c0c'], glow: [255, 140, 60], rune: '#ffc070', bg: '#0c0808', li: 3, runes: [13, 14] },
    bone: { name: 'Boneyard Forge', st: ['#d8d0bc', '#b0a68e', '#847a64', '#4a4436'], glow: [200, 220, 255], rune: '#e0f0ff', bg: '#0c0b0a', li: 4, runes: [15, 16] },
    void: { name: 'Hollow Dark Forge', st: ['#2a2434', '#1c1824', '#121018', '#08070c'], glow: [160, 110, 255], rune: '#d0b4ff', bg: '#040308', li: 5, runes: [17, 20] } };
  const KIND = [null, 'coral', 'kelp', 'scald', 'bone', 'void'];
  const rgba = (c, a) => 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';

  // ---------------- tiles ----------------
  const STILL = tile({ key: 'v4f_still', name: 'Still Air', solid: false, hard: 999, time: 9, drop: null, decor: 'v4still', colors: ['#000000', '#000000', '#000000'] });   // air water can't flow into
  const HIDE = tile({ key: 'v4f_hide', name: 'Ancient Stone', solid: true, hard: 999, time: 9, drop: null, decor: 'v4still', colors: ['#000000', '#000000', '#000000'], lockedMsg: 'Ancient stone. Nothing can break it.' });   // anvil, door and stepping stones (drawn on their own)
  const STONE = {}; Object.keys(TH).forEach((k) => { const S = TH[k].st; STONE[k] = tile({ key: 'v4f_stone_' + k, name: 'Ancient Stone', solid: true, hard: 999, time: 9, drop: null, colors: [S[1], S[0], S[2]], tex: 'plate', lockedMsg: 'Ancient stone. Nothing can break it.' }); });
  A.decorExtra = A.decorExtra || {}; A.decorExtra.v4still = function () { };
  const isForgeTile = (id) => id === STILL || id === HIDE || Object.values(STONE).includes(id);

  // ---------------- carving them when a world is made ----------------
  const bPre = F.preRoughen;
  F.preRoughen = function (out) {
    if (bPre) bPre.apply(this, arguments);
    try { carveAll(out); } catch (e) { console.warn('v4forges', e); }
  };
  function carveAll(out) {
    const L = RW.v3ringsLib; if (!L || !L.on || !out.meta) return;
    const W = out.W, H = out.H, fg = out.fg, bg = out.bg, m = out.meta, seed = (m.seed | 0) || 1;
    let st = (seed ^ 0x6a09e667) >>> 0; const rnd = () => { st = (Math.imul(st ^ (st >>> 15), 2246822507) + 0x7f4a7c15) >>> 0; return st / 4294967296; };
    const get = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? T.bedrock : fg[y * W + x]);
    const set = (x, y, t) => { if (x > 2 && y > 2 && x < W - 3 && y < H - 3) fg[y * W + x] = t; };
    const setBg = (x, y, w) => { if (bg && x > 0 && y > 0 && x < W && y < H) bg[y * W + x] = w; };
    const avoid = []; (m.v4minis || []).forEach((a) => avoid.push([a.x, a.y, Math.max(a.rx, a.ry) + 30])); (m.v3lairs || []).forEach((l) => avoid.push([l.x, l.y, Math.max(l.rx, l.ry) + 20]));
    (m.v4biomes || []).forEach((b) => avoid.push([b.x, b.y, Math.max(b.rx, b.ry) + 10])); if (m.v3shaft) avoid.push([m.v3shaft.x, (m.v3shaft.y0 + m.v3shaft.y1) / 2, 40]);
    const list = [];
    for (let li = 1; li <= 5; li++) {
      const kind = KIND[li], j = 6 - li, k = L.BJ.indexOf(j), y0 = L.TOP[k] + 8, y1 = (k < 5 ? L.TOP[k + 1] : H) - 8, band = y1 - y0;
      const rw = Math.min(150, Math.floor((W - 160) / 2)), rh = Math.max(24, Math.min(100, Math.floor(band / 2) - 14));   // (Caleb 2026-12-18) 300 wide; all the same height, the roof far out of sight   // half sizes: 200 x 200 (the Hollow Dark 200 x 400) where it fits
      let best = null;
      for (let tries = 0; tries < 400 && !best; tries++) {
        const cx = Math.round(60 + rw + rnd() * (W - 120 - 2 * rw)), cy = Math.round(y0 + rh + 6 + rnd() * Math.max(1, band - 2 * rh - 12));
        if (avoid.some(([ax, ay, r]) => Math.abs(ax - cx) < r + rw && Math.abs(ay - cy) < r + rh) && tries < 300) continue;
        let ok = true; for (let q = 0; q < 24 && ok; q++) { const a = q / 24 * Math.PI * 2, rr = L.regionAt(Math.round(cx + Math.cos(a) * (rw + 6)), Math.round(cy + Math.sin(a) * (rh + 6))); if (rr.j !== j || rr.seal) ok = false; }
        if (ok || tries > 380) best = { cx, cy };
      }
      if (!best) continue;
      list.push(cavern(li, kind, best.cx, best.cy, rw, rh, get, set, setBg, rnd, L.ROCK[j]));
    }
    m.v4forges = list;
    try { m.v4hall = hall(m, get, set, setBg, W, H); } catch (e) { console.warn('v4 hall', e); }
  }
  // a dry cavern: a squarish round pocket with a flat floor, ancient stone all round, a floating island with the anvil
  function cavern(li, kind, cx, cy, rw, rh, get, set, setBg, rnd, rock) {
    // (Caleb) a perfectly flat floor: round at the top, straight walls in the lower half down to a flat floor
    const S = STONE[kind], Q = (x, y, g) => (y >= cy ? Math.abs((x - cx) / (rw + g)) ** 4 + (y > cy + rh + g ? 9 : 0) : Math.abs((x - cx) / (rw + g)) ** 4 + Math.abs((y - cy) / (rh + g)) ** 4), inside = (x, y) => Q(x, y, 0) < 1;
    const floorY = cy + Math.round(rh * 0.86);
    let nw = 0, na = 0; for (let q = 0; q < 24; q++) { const a = q / 24 * Math.PI * 2, t = get(Math.round(cx + Math.cos(a) * (rw + 14)), Math.round(cy + Math.sin(a) * (rh + 14))); if (t === T.water) nw++; else if (t === T.air) na++; }
    const OPEN = nw > na ? T.water : T.air;
    for (let y = cy - rh - 6; y <= cy + rh + 6; y++) for (let x = cx - rw - 6; x <= cx + rw + 6; x++) {
      if (Q(x, y, 5) >= 1) continue;
      if (inside(x, y) && y < floorY) { set(x, y, STILL); setBg(x, y, 0); } else set(x, y, S);
    }
    // the door: in the side wall at the floor, a tunnel outside it
    const side = rnd() < 0.5 ? -1 : 1; let wx = cx; while (inside(wx + side, floorY - 4) && Math.abs(wx - cx) < rw + 2) wx += side;   // the last open column on that side
    const door = { x: wx + side * 3, y: floorY - 5, side, open: false };
    for (let y = floorY - 9; y <= floorY - 1; y++) for (let t = 1; t <= 5; t++) set(wx + side * t, y, HIDE);
    for (let y = floorY - 8; y <= floorY - 2; y++) for (let t = 6; t < 40; t++) { const x = wx + side * t, c = get(x, y); if (t > 10 && (c === T.air || c === T.water)) break; set(x, y, OPEN); }
    // (Caleb 2026-12-18) a massive pitch-black room: the anvil on the floor at the wall farthest from the door
    let fx = cx; while (inside(fx - side, floorY - 3) && Math.abs(fx - cx) < rw + 2) fx -= side;
    const ax = side > 0 ? fx + 2 : fx - 10, ay = floorY - 5; for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) set(ax + x, ay + y, HIDE);
    const iy = null, iw = 0, steps = [];
    return { li, kind, x: cx, y: cy, rw, rh, floorY, iy, iw, anvil: { x: ax, y: ay }, door, steps, id: 'f' + li };
  }
  // the Stalagmere hall, carved into the cliff beside the town
  function hall(m, get, set, setBg, W, H) {
    const V = (m.caverns || []).find((c) => c.kind === 'village'); if (!V) return null;
    const S = STONE.hall, solid = (x, y) => { const t = RW.TILES[get(x, y)]; return !!(t && t.solid); };
    const tryside = (side) => { const x0 = Math.round(V.cx + side * V.rx * 0.6); let fy = Math.round(V.cy); while (fy < V.cy + V.ry + 10 && !solid(x0, fy)) fy++; let wx = x0; while (!solid(wx + side, fy - 3) && Math.abs(wx - V.cx) < V.rx + 30) wx += side; return { side, fy, wx, wet: get(wx, fy - 1) === T.water }; };
    const a = tryside(1), b = tryside(-1), s = !a.wet ? a : !b.wet ? b : a, side = s.side, fy = s.fy, wx = s.wx;
    const HW = 40, HH = 14, inX = (t) => wx + side * (2 + t);
    for (let t = -1; t <= HW + 3; t++) for (let y = fy - HH - 4; y <= fy + 3; y++) { const x = inX(t); if (t < 0) continue;
      if (t >= 2 && t <= HW && y < fy && y >= fy - HH + Math.max(0, Math.round(4 - Math.sin((t - 2) / (HW - 2) * Math.PI) * 4))) { set(x, y, STILL); setBg(x, y, 0); }
      else if (t <= 1 && y < fy && y >= fy - 9) { set(x, y, STILL); setBg(x, y, 0); }   // the open arch
      else set(x, y, S); }
    for (let t = -3; t < 2; t++) for (let y = fy - 9; y < fy; y++) { const x = wx + side * (t + 0); const c = get(x, y); if (c !== T.air && c !== T.water && c !== STILL) set(x, y, T.air); }   // clear the way from town to the arch
    const ax = inX(Math.round(HW / 2)) - 4; for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) set(ax + x, fy - 5 + y, HIDE);
    const x0 = Math.min(inX(0), inX(HW + 3)), x1 = Math.max(inX(0), inX(HW + 3));
    return { kind: 'hall', id: 'hall', x: (x0 + x1) / 2, y: fy - HH / 2, rw: (x1 - x0) / 2, rh: HH / 2 + 2, x0, x1, floorY: fy, top: fy - HH, side, archX: inX(0), anvil: { x: ax, y: fy - 5 }, door: null, steps: [] };
  }

  // ---------------- where things are ----------------
  const forges = () => { const m = WD.meta || {}, l = (m.v4forges || []).slice(); if (m.v4hall) l.push(m.v4hall); return l; };
  const inBox = (f, x, y, pad) => (f.kind === 'hall' ? x >= f.x0 - (pad || 0) && x <= f.x1 + (pad || 0) && y >= f.top - 1 - (pad || 0) && y <= f.floorY + (pad || 0) : Math.abs(x - f.x) <= f.rw + (pad || 0) && Math.abs(y - f.y) <= f.rh + (pad || 0));
  const forgeAt = (x, y, pad) => { const tx = x / TS, ty = y / TS; return forges().find((f) => inBox(f, tx, ty, pad)) || null; };
  const insideAir = (f) => { const c = P.center(), t = WD.get(Math.floor(c.x / TS), Math.floor(c.y / TS)); return f && inBox(f, c.x / TS, c.y / TS) && (t === STILL); };
  RW.v4forges = { list: forges, at: forgeAt, TH, STILL, HIDE, STONE };

  // ---------------- art: the anvils, the door, the stepping stones ----------------
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const GLY = [[[1,0],[1,1],[1,2],[1,3],[0,1],[2,2]],[[0,0],[1,1],[2,2],[2,0],[0,2],[1,3]],[[0,0],[0,1],[0,2],[0,3],[1,1],[2,0]],[[1,0],[0,1],[2,1],[1,2],[1,3]],[[0,0],[2,0],[1,1],[1,2],[0,3],[2,3]],[[0,0],[1,0],[2,0],[1,1],[1,2],[1,3]],[[0,1],[1,0],[2,1],[1,2],[0,3],[2,3]],[[0,0],[0,1],[1,1],[2,1],[2,2],[2,3]],[[0,0],[2,0],[0,1],[2,1],[1,2],[1,3]],[[1,0],[0,1],[1,1],[2,1],[0,3],[2,3]]];
  function painter(g) { const o = {};
    o.px = (x, y, c, a) => { g.globalAlpha = a == null ? 1 : a; g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), 1, 1); g.globalAlpha = 1; };
    o.rect = (x, y, w, h, c, a) => { g.globalAlpha = a == null ? 1 : a; g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); g.globalAlpha = 1; };
    o.runes = (x, y, n, c, a) => { for (let i = 0; i < n; i++) GLY[(i * 7 + Math.floor(x + y)) % GLY.length].forEach(([u, v]) => o.px(x + i * 4 + u, y + v, c, a)); };
    o.block = (x0, y0, w, h, B, bev) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = bev ? Math.max(0, bev - y, y - (h - 1 - bev)) : 0; if (x < i || x >= w - i) continue; const e = x === i || x === w - 1 - i || y === 0 || y === h - 1; o.px(x0 + x, y0 + y, e ? B[3] : y === 1 ? B[0] : y < 3 ? B[1] : (x * 3 + y * 7) % 17 === 0 ? B[0] : B[2]); } };
    return o; }
  // anvils: 64 x 40 art pixels, drawn at 2x (8 x 5 blocks), each layer its own shape, covered in runes
  const anvilArt = {};
  function anvilSprite(kind) { if (anvilArt[kind]) return anvilArt[kind];
    const T2 = TH[kind], B = T2.st, base = cv(80, 44), gl = cv(80, 44), p = painter(base.getContext('2d')), q = painter(gl.getContext('2d')), x0 = 10, y0 = 2;
    const pit = () => { p.rect(x0 + 24, y0 + 2, 16, 5, '#030205'); for (let i = 0; i < 16; i++) q.px(x0 + 24 + i, y0 + 2, T2.rune, 0.8); q.runes(x0 + 25, y0 + 3, 4, T2.rune, 1); };
    if (kind === 'coral') { p.block(x0 + 6, y0 + 26, 52, 8, B, 1); p.block(x0, y0, 64, 10, B, 2); for (let x = 0; x < 10; x++) for (let y = y0 + 2 + x * 0.3; y <= y0 + 8 - x * 0.2; y++) p.px(x0 - 10 + x, y, B[2]); p.block(x0 + 20, y0 + 10, 24, 16, B, 0); p.block(x0 + 2, y0 + 34, 60, 6, B, 1);
      [[-6, 3, 9], [2, -1, 4], [62, 0, 5], [60, 26, 10], [4, 26, 8]].forEach(([x, y, n], j) => { let cx = x0 + x, cy = y0 + y + (y < 5 ? 4 : 0); for (let k = 0; k < n; k++) { cx += Math.sin(k * 1.3 + j) * 0.8; cy -= 1; p.px(cx, cy, k % 2 ? '#ff8aa8' : '#e0607a'); } }); }
    else if (kind === 'kelp') { p.block(x0 + 4, y0, 56, 10, B, 2); p.block(x0 + 22, y0 + 10, 20, 16, B, 0); p.block(x0 + 8, y0 + 26, 48, 8, B, 2); p.block(x0 + 2, y0 + 34, 60, 6, B, 1);
      for (let s = 0; s < 3; s++) for (let y = 0; y < 26; y++) { const x = x0 + 20 + s * 10 + Math.sin(y * 0.45 + s) * 2; p.px(x, y0 + 8 + y, '#3a8a4a'); p.px(x + 1, y0 + 8 + y, y % 4 ? '#2a6a3a' : '#5ab86a'); } }
    else if (kind === 'scald') { p.block(x0 - 2, y0 + 2, 68, 9, B, 2); p.block(x0 + 14, y0 + 11, 36, 12, B, 0); for (let c = 0; c < 7; c++) { const cx = x0 + 2 + c * 9, ch = 12 + (c % 3) * 3; p.block(cx, y0 + 40 - ch, 8, ch, B, 0); q.px(cx + 3, y0 + 42 - ch, '#ff8a30'); }
      [[8, 6], [52, 7], [20, 14], [40, 16]].forEach(([x, y]) => { for (let k = 0; k < 6; k++) q.px(x0 + x + k, y0 + y + (k % 3 === 1 ? 1 : 0), '#ff7a20'); }); }
    else if (kind === 'bone') { p.block(x0, y0, 64, 9, B, 2); p.block(x0 + 14, y0 + 9, 36, 16, B, 0); p.rect(x0 + 20, y0 + 13, 7, 6, '#1a1612'); p.rect(x0 + 37, y0 + 13, 7, 6, '#1a1612'); q.rect(x0 + 22, y0 + 15, 3, 2, '#e0f0ff'); q.rect(x0 + 39, y0 + 15, 3, 2, '#e0f0ff');
      for (let r = 0; r < 7; r++) { const rx = x0 + 6 + r * 9; for (let y = 0; y < 13; y++) { p.px(rx + Math.sin(y / 13 * Math.PI) * 3, y0 + 26 + y, '#e8e0cc'); p.px(rx + 1 + Math.sin(y / 13 * Math.PI) * 3, y0 + 26 + y, B[2]); } } p.rect(x0, y0 + 38, 64, 2, B[2]); }
    else if (kind === 'void') { p.block(x0, y0, 64, 9, B, 2); p.block(x0 + 18, y0 + 12, 28, 10, B, 0); p.block(x0 + 6, y0 + 25, 52, 8, B, 2); p.block(x0 + 12, y0 + 36, 40, 4, B, 1);
      [[-8, -1], [70, 4], [68, 24], [-8, 28]].forEach(([x, y]) => { for (let k = 0; k < 4; k++) q.px(x0 + x + (k === 1 ? 1 : 0), y0 + y + k, k < 2 ? '#d0b4ff' : '#6a4ab8'); }); }
    else { p.block(x0, y0, 64, 10, B, 2); for (let x = 0; x < 10; x++) for (let y = y0 + 2 + x * 0.3; y <= y0 + 8 - x * 0.2; y++) p.px(x0 - 10 + x, y, B[2]); p.block(x0 + 20, y0 + 10, 24, 14, B, 0); p.block(x0 + 6, y0 + 24, 52, 8, B, 2); p.block(x0 + 2, y0 + 32, 60, 8, B, 1); }   // the hall's plain dwarven anvil
    pit(); q.runes(x0 + 6, y0 + 4, 4, T2.rune, 0.85); q.runes(x0 + 42, y0 + 4, 4, T2.rune, 0.85); q.runes(x0 + 10, y0 + 35, 11, T2.rune, 0.7); q.runes(x0 + 23, y0 + 14, 4, T2.rune, 0.85);
    return (anvilArt[kind] = { base, gl }); }
  // the round door: 36 art px across at 2x (about 9 blocks); four quarters that slide apart
  const doorArt = {};
  function doorSprite(kind) { if (doorArt[kind]) return doorArt[kind]; const r = 17, S = 38, c = cv(S, S), p = painter(c.getContext('2d')), gl = cv(S, S), q = painter(gl.getContext('2d')), m = S / 2;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x + 0.5, y + 0.5); if (d > r) continue; let col = (x + y * 3) % 9 === 0 ? '#4a4452' : '#34303c'; if (d > r - 1.5) col = '#141218'; else if (Math.abs(d - (r - 5)) < 0.6 || Math.abs(d - 7) < 0.6) col = '#1e1b24'; if (x === 0 || y === 0) col = '#100e14'; p.px(m + x, m + y, col); }
    for (let i = 0; i < 12; i++) { const an = (i + 0.5) / 12 * 6.283, gx = m + Math.cos(an) * (r - 3) - 1, gy = m + Math.sin(an) * (r - 3) - 2; GLY[i % GLY.length].forEach(([u, v]) => q.px(gx + u, gy + v, '#9ad0ff', 0.9)); }
    [[0, -6], [0, -4], [0, -2], [-2, 2], [2, 2], [0, 4], [0, 6], [-2, -4], [2, -4]].forEach(([a, b]) => q.px(m + a + 1, m + b, '#b0e0ff'));
    return (doorArt[kind] = { c, gl, S }); }
  const stepArt = {};
  function stepSprite(kind) { if (stepArt[kind]) return stepArt[kind]; const c = cv(24, 9), p = painter(c.getContext('2d')), B = TH[kind].st; p.block(0, 0, 24, 6, B, 1); for (let x = 3; x < 21; x++) p.px(x, 6 + (x % 4 === 0 ? 1 : 0), B[3]); p.px(10, 2, TH[kind].rune); p.px(13, 2, TH[kind].rune); return (stepArt[kind] = c); }

  // ---------------- art: each cavern's themed walls (built when you come near, dropped when you leave) ----------------
  // drawn at 2x (8 art pixels a block) and only where the cavern is open, so nothing covers its stone
  const SC = 8; let built = null;
  function buildDecor(f) {
    if (f.kind !== 'hall') { f.wallRunes = []; const y0 = (f.floorY - 14) * TS; for (let x = (f.x - f.rw + 6) * TS; x < (f.x + f.rw - 6) * TS; x += 92) f.wallRunes.push([x, y0 + (((x / 92) | 0) % 2) * 28]); return { f, dark: true }; }
    const W8 = Math.ceil((f.kind === 'hall' ? f.x1 - f.x0 + 1 : f.rw * 2 + 1) * SC), H8 = Math.ceil((f.kind === 'hall' ? f.floorY - f.top + 2 : f.rh * 2 + 1) * SC);
    const ox = f.kind === 'hall' ? f.x0 : f.x - f.rw, oy = f.kind === 'hall' ? f.top - 1 : f.y - f.rh;
    const base = cv(W8, H8), gl = cv(W8, H8), g = base.getContext('2d'), h = gl.getContext('2d'), p = painter(g), q = painter(h), Th = TH[f.kind];
    let s = 7 + f.li * 31; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const glow = (x, y, r, a, ctx) => { const c = ctx || h, gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(Th.glow, a)); gr.addColorStop(1, rgba(Th.glow, 0)); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); };
    const floorA = (f.floorY - oy) * SC, cxA = (f.x - ox) * SC;
    p.rect(0, 0, W8, H8, Th.bg);
    // far silhouettes and the carved block lines of the back wall
    for (let layer = 0; layer < 2; layer++) { const n = 6 + layer * 4; for (let i = 0; i < n; i++) { const cw = W8 / n * 0.45, ch = H8 * (0.3 + 0.4 * ((i * 7 + layer * 3) % 5) / 5); p.rect((i + 0.5) * W8 / n - cw / 2 + layer * 10, floorA - ch, cw, ch, layer ? shade(Th.bg, 0.06) : shade(Th.bg, 0.03)); } }
    for (let y = 12; y < floorA; y += 16) { for (let x = 0; x < W8; x += 2) p.px(x, y, shade(Th.bg, 0.08), 0.6); for (let x = ((y / 16) % 2) * 16; x < W8; x += 32) p.rect(x, y, 1, 16, shade(Th.bg, 0.08), 0.5); }
    // the wall runes (they light up while a tablet wakes): a band all round at about head height of the island
    f.wallRunes = []; const ry0 = (f.iy != null ? f.iy - oy - 14 : f.floorY - oy - 10) * SC; for (let x = 20; x < W8 - 20; x += 46) { f.wallRunes.push([x, ry0 + ((x / 46) % 2) * 14]); }
    f.wallRunes.forEach(([x, y], i) => GLY[i % GLY.length].forEach(([u, v]) => p.rect(x + u * 3, y + v * 3, 3, 3, shade(Th.bg, 0.12))));
    const K = f.kind;
    if (K === 'coral') {
      const top = 40; p.rect(60, top, W8 - 120, 24, '#5a4048'); for (let x = 0; x < W8 - 120; x++) p.rect(60 + x, top - Math.max(0, 24 - Math.abs(x - (W8 - 120) / 2) * 0.05), 1, 24, '#6a4c54');
      for (let i = 0; i < 9; i++) { const cx = 70 + i * (W8 - 140) / 8, broken = i % 3 === 1, t0 = broken ? top + 60 + rnd() * 200 : top + 24; for (let y = t0; y < floorA; y++) for (let x = 0; x < 28; x++) p.px(cx + x, y, x < 2 || x > 25 ? '#2e1e26' : x % 6 < 2 ? '#4a3640' : '#6a4c54'); if (broken) for (let x = 0; x < 28; x++) p.px(cx + x, t0 - (x % 5), '#2e1e26'); }
      for (let i = 0; i < 900; i++) { let cx = rnd() * W8, cy = 20 + rnd() * (H8 - 30); const col = [['#ff8aa8', '#c05070'], ['#ffb070', '#c07040'], ['#c08aff', '#7a50b0'], ['#ff6a8a', '#a03050']][i % 4]; for (let k = 0; k < 6 + rnd() * 12; k++) { cx += (rnd() - 0.5) * 2; cy -= 1; p.px(cx, cy, k % 2 ? col[0] : col[1]); if (k % 3 === 2) { p.px(cx - 1, cy - 1, col[0]); p.px(cx + 1, cy - 1, col[0]); } } if (i % 9 === 0) q.px(cx, cy, col[0], 0.6); }
      for (let i = 0; i < 40; i++) { const bx = rnd() * W8, by = floorA - 8; for (let a = 0; a < 14; a++) for (let b = 0; b < 8; b++) if ((a - 7) ** 2 / 49 + (b - 7) ** 2 / 49 < 1) p.px(bx + a, by + b, (a + b) % 2 ? '#e08a9a' : '#b05a6a'); }
    } else if (K === 'kelp') {
      for (let s2 = 0; s2 < W8 / 6; s2++) { const x = 3 + s2 * 6, len = 80 + ((s2 * 37) % 9) * 50; for (let y = 0; y < len; y++) { p.px(x + Math.sin(y * 0.08 + s2) * 4, y, y % 9 ? '#2a6a3a' : '#3a8a4a'); if (y % 30 === 0) { p.px(x + Math.sin(y * 0.08 + s2) * 4 + 1, y, '#5ab86a'); p.px(x + Math.sin(y * 0.08 + s2) * 4 + 2, y + 1, '#5ab86a'); } } }
      for (let s2 = 0; s2 < W8 / 10; s2++) { const x = 5 + s2 * 10, len = 20 + ((s2 * 23) % 7) * 18; for (let y = 0; y < len; y++) p.px(x + Math.sin(y * 0.1 + s2) * 3, floorA - y, y % 6 ? '#2a6a3a' : '#5ab86a'); }
      for (let i = 0; i < 120; i++) q.px(rnd() * W8, rnd() * floorA, '#7af0a0', 0.5);
    } else if (K === 'scald') {
      const n = Math.round(W8 / 40); for (let c = 0; c < n; c++) { const cw = W8 / n - 4, cx = c * W8 / n, broken = c % 4 === 1, lean = c % 5 === 3 ? (c < n / 2 ? 0.18 : -0.18) : 0, top = broken ? floorA * (0.35 + rnd() * 0.3) : (c % 4) * 20;
        for (let y = top; y < floorA; y++) { const off = lean * (floorA - y); for (let x = 0; x < cw; x++) p.px(cx + x + off, y, x === 0 ? '#100c0c' : y % 44 === 0 ? '#100c0c' : x < 5 ? '#4a4040' : '#2a2222'); }
        if (broken) for (let x = 0; x < cw; x++) p.px(cx + x, top - (x % 5) - (x % 3), '#4a4040');
        let lx = cx + cw / 2, ly = top + 10; while (ly < floorA - 4) { lx += Math.sin(ly * 0.09 + c) * 0.9; ly += 2; const off = lean * (floorA - ly); q.px(lx + off, ly, '#ff7a20'); q.px(lx + off, ly + 1, '#ffb040'); } }
      for (let x = 0; x < W8; x++) if (x % 80 < 52) { q.px(x, floorA - 3, '#ff7a20'); q.px(x, floorA - 2, '#c04a10'); }
      for (let i = 0; i < 30; i++) glow(rnd() * W8, floorA - rnd() * floorA, 40, 0.12);
    } else if (K === 'bone') {
      const sy = 24; for (let i = 0; i < W8 / 20; i++) { const vx = 14 + i * 20; p.rect(vx - 6, sy - 6, 13, 13, '#d8d0bc'); p.rect(vx - 2, sy - 13, 5, 7, '#b0a68e'); p.rect(vx - 1, sy - 1, 3, 3, '#847a64'); }
      // ribs: from the spine they arch out wide, then sweep down toward the floor (thick, bone white, shaded)
      const nr = 7, span = floorA - 60; for (let r = 0; r < nr; r++) { const rx = W8 * (0.2 + 0.6 * r / (nr - 1)), k = 1 - Math.abs(r - (nr - 1) / 2) / nr * 0.8;
        [-1, 1].forEach((sd) => { for (let t = 0; t <= 1; t += 0.0015) { const x = rx + sd * Math.sin(Math.min(1, t * 1.6) * Math.PI / 2) * W8 * 0.16 * k - sd * Math.max(0, t - 0.7) * W8 * 0.05, y = sy + 8 + t * span * k, w2 = Math.max(3, 9 * (1 - t * 0.6)); p.rect(x - w2 / 2, y, w2, 2, '#e8e0cc'); p.rect(x + sd * w2 / 2 - (sd > 0 ? 2 : 0), y, 2, 2, '#b0a68e'); p.rect(x - sd * w2 / 2 - (sd > 0 ? 0 : 2), y, 2, 2, '#847a64'); } }); }
      const kx = 10, ky = 60; for (let y = 0; y < 120; y++) for (let x = 0; x < 110; x++) if ((x - 55) ** 2 / 2900 + (y - 55) ** 2 / 3100 < 1) p.px(kx + x, ky + y, (x + y) % 6 === 0 ? '#b0a68e' : '#d8d0bc'); p.rect(kx + 60, ky + 36, 24, 20, '#1a1612'); q.rect(kx + 66, ky + 42, 10, 8, '#e0f0ff', 0.7);
      for (let i = 0; i < 10; i++) p.rect(kx + 14 + i * 9, ky + 112, 5, 16, '#f4f0e0');
    } else if (K === 'void') {
      for (let i = 0; i < W8 * H8 / 900; i++) q.px(rnd() * W8, rnd() * H8, rnd() < 0.3 ? '#6a7ac8' : '#3a4080', 0.8);
      // the giant ancestor statue behind the island, head bowed, hands on a great hammer
      const iyA = (f.iy - oy) * SC, sh = Math.min(iyA - 40, 900), sw = sh * 0.45, st = iyA - sh, B2 = (x, y, w, hh) => { for (let yy = 0; yy < hh; yy++) for (let xx = 0; xx < w; xx++) { const e = xx < 3 || xx >= w - 3; p.px(cxA + x + xx, st + y + yy, e ? '#0c0a12' : ((xx * 3 + yy * 5) % 19 === 0 ? '#2e2838' : xx < 10 ? '#262030' : '#1c1824')); } };
      const u = sh / 220; B2(-44 * u, 70 * u, 88 * u, 150 * u); B2(-62 * u, 62 * u, 24 * u, 26 * u); B2(38 * u, 62 * u, 24 * u, 26 * u); B2(-60 * u, 88 * u, 18 * u, 80 * u); B2(42 * u, 88 * u, 18 * u, 80 * u); B2(-40 * u, 160 * u, 80 * u, 16 * u); B2(-30 * u, 6 * u, 60 * u, 58 * u);
      p.rect(cxA - 36 * u, st, 72 * u, 14 * u, '#3a2a26'); q.rect(cxA - 18 * u, st + 30 * u, 10 * u, 6 * u, '#d0b4ff'); q.rect(cxA + 8 * u, st + 30 * u, 10 * u, 6 * u, '#d0b4ff'); glow(cxA - 13 * u, st + 33 * u, 30 * u, 0.6); glow(cxA + 13 * u, st + 33 * u, 30 * u, 0.6);
      for (let k = 0; k < 8; k++) for (let i = 0; i < 16; i++) GLY[(i + k) % GLY.length].forEach(([a, b]) => q.rect(cxA - 34 * u + i * 4.3 * u + a * u, st + (86 + k * 9) * u + b * u, Math.max(1, u), Math.max(1, u), Th.rune, 0.35));
      // the ring of huge runes, and many floating islands
      const rc = { x: cxA, y: iyA - sh * 0.35 }; f.ring = { x: rc.x, y: rc.y, rx: W8 * 0.42, ry: sh * 0.4 };
      for (let i = 0; i < 40; i++) { const fx = rnd() * W8, fy = 40 + rnd() * (floorA - 200), fw = 30 + rnd() * 90; if (Math.abs(fx - cxA) < sw * 0.8 && fy > st) continue; for (let y = 0; y < fw * 0.3; y++) { const half = fw / 2 * (1 - (y / (fw * 0.3)) ** 1.6); for (let x = -half; x <= half; x++) p.px(fx + x, fy + y, y < 2 ? Th.st[0] : (Math.round(x) + y) % 7 === 0 ? Th.st[3] : Th.st[2]); } glow(fx, fy + fw * 0.2, fw * 0.6, 0.18); }
    } else if (K === 'hall') {
      const iw = W8, F2 = [255, 170, 80];
      for (let i = 0; i < 8; i++) { const rx = 60 + i * (iw - 120) / 7, ry = floorA - 84; p.rect(rx - 10, ry - 6, 28, 30, '#3a3840'); GLY[i].forEach(([a, b]) => { q.rect(rx + a * 3, ry + b * 4, 3, 4, '#ffcf8a'); }); }
      [0.16, 0.38, 0.62, 0.84].forEach((t) => { const x = iw * t - 9; p.rect(x - 4, 10, 26, 6, '#5a5660'); p.rect(x, 16, 18, floorA - 26, '#4a464e'); p.rect(x, 16, 3, floorA - 26, '#6a6670'); p.rect(x + 15, 16, 3, floorA - 26, '#2a282e'); p.rect(x - 4, floorA - 10, 26, 10, '#5a5660'); });
      const dwarf = (sx, sy, fc) => { p.rect(sx, sy - 52, 26, 52, '#6a6670'); p.rect(sx + 4, sy - 70, 18, 18, '#7a7680'); p.rect(sx + 4, sy - 52, 18, 22, '#8a8690'); p.rect(sx + 2, sy - 75, 22, 5, '#5a5660'); p.rect(sx + 7, sy - 64, 3, 2, '#2a282e'); p.rect(sx + 16, sy - 64, 3, 2, '#2a282e'); p.rect(sx + (fc > 0 ? 25 : -8), sy - 60, 9, 10, '#4a464e'); p.rect(sx + (fc > 0 ? 28 : -5), sy - 50, 2, 40, '#3a3840'); p.rect(sx - 4, sy, 34, 6, '#4a464e'); };
      dwarf(iw * 0.27, floorA - 6, -1); dwarf(iw * 0.70, floorA - 6, 1);
      f.braziers = [0.07, 0.5, 0.93].map((t) => { const bx = iw * t - 10; p.rect(bx, floorA - 26, 22, 6, '#3a3230'); p.rect(bx + 8, floorA - 20, 6, 20, '#2a2420'); return [bx + 11, floorA - 30]; });
      // the two statues at the open arch
      const ax = (f.archX - ox) * SC + (f.side > 0 ? 0 : SC); [ax - f.side * 6, ax + f.side * 22].forEach((sx) => { p.rect(sx - 10, floorA - 88, 22, 88, '#5a5660'); p.rect(sx - 8, floorA - 106, 18, 18, '#6a6670'); p.rect(sx - 6, floorA - 88, 14, 26, '#7a7680'); q.px(sx - 4, floorA - 99, '#ffcf8a'); q.px(sx + 4, floorA - 99, '#ffcf8a'); });
    }
    // only where the cavern is open (its stone and the island stay as tiles)
    const mask = cv(W8, H8), mg = mask.getContext('2d'); mg.fillStyle = '#fff';
    for (let y = oy; y < oy + H8 / SC; y++) for (let x = ox; x < ox + W8 / SC; x++) { const t = WD.get(x, y); if (t === STILL || t === T.air) mg.fillRect((x - ox) * SC, (y - oy) * SC, SC, SC); }
    g.globalCompositeOperation = 'destination-in'; g.drawImage(mask, 0, 0); h.globalCompositeOperation = 'destination-in'; h.drawImage(mask, 0, 0);
    return { f, base, gl, ox, oy, W8, H8 };
  }
  function shade(hex, k) { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v + 255 * k)))); return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join(''); }

  // ---------------- state per character ----------------
  const FL = () => { P.flags = P.flags || {}; return (P.flags.v4f = P.flags.v4f || { names: {}, up: 0, upFor: 0 }); };
  const RS = () => RW.v4runes, RQ = () => RW.v4rq;
  const ups = () => { const s = FL(), n = RS() ? RS().lvl() : 0; if (s.upFor !== n) { s.upFor = n; s.up = 0; } return s.up; };   // each new rune starts at 0 upgrades
  RW.v4runeMul = () => 1 + 0.1 * ups();
  const bMine = P.mineMul; P.mineMul = function () { return bMine.apply(this, arguments) * RW.v4runeMul(); };

  // ---------------- what goes on near and inside a forge ----------------
  let near = null, inside = null, wake = null, doorAnim = {}, hum = null, stepT = 0, gainWas = null, enteredId = null;
  const AU = RW.audio;
  function humSet(v) { try { if (!AU || !AU.ctx) return; const C = AU.ctx; if (!hum) { if (v < 0.002) return; const o = C.createOscillator(), o2 = C.createOscillator(), gN = C.createGain(); o.type = 'sine'; o.frequency.value = 55; o2.type = 'triangle'; o2.frequency.value = 82.5; gN.gain.value = 0; o.connect(gN); o2.connect(gN); gN.connect(AU.sfxGain || AU.master); o.start(); o2.start(); hum = { o, o2, gN }; }
      hum.gN.gain.setTargetAtTime(AU.muted ? 0 : v, C.currentTime, 0.4); } catch (e) { /* no sound */ } }
  function step() { try { if (!AU || !AU.ctx || AU.muted) return; const C = AU.ctx, t = C.currentTime, out = AU.sfxGain || AU.master;
      for (let k = 0; k < 4; k++) { const s = C.createBufferSource(); s.buffer = AU.noiseBuf; const fl = C.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 520 - k * 90; const g = C.createGain(), t0 = t + k * 0.23, v = 0.16 * Math.pow(0.45, k);
        g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16 + k * 0.05); s.connect(fl); fl.connect(g); g.connect(out); s.start(t0); s.stop(t0 + 0.3); } } catch (e) { /* only a sound */ } }
  function strike(big) { try { if (!AU || !AU.ctx || AU.muted) return; const C = AU.ctx, t = C.currentTime, out = AU.sfxGain || AU.master;
      [[880, 0.05, 1.4], [1320, 0.03, 1.0], [2210, 0.018, 0.7], [140, 0.09, 0.4]].forEach(([fq, v, d]) => { const o = C.createOscillator(); o.type = fq < 200 ? 'triangle' : 'sine'; o.frequency.value = fq * (big ? 0.75 : 1); const g = C.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * (big ? 1.4 : 1), t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.05); });
      const s = C.createBufferSource(); s.buffer = AU.noiseBuf; const fl = C.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = 3000; const g = C.createGain(); g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08); s.connect(fl); fl.connect(g); g.connect(out); s.start(t); s.stop(t + 0.1); } catch (e) { /* only a sound */ } }
  function rumble(d) { try { if (!AU || !AU.ctx || AU.muted) return; const C = AU.ctx, t = C.currentTime, out = AU.sfxGain || AU.master; const s = C.createBufferSource(); s.buffer = AU.noiseBuf; s.loop = true; const fl = C.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 140; const g = C.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.22, t + 0.3); g.gain.setValueAtTime(0.22, t + d - 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(fl); fl.connect(g); g.connect(out); s.start(t); s.stop(t + d + 0.1); } catch (e) { /* only a sound */ } }
  const serves = (f, n) => n >= TH[f.kind].runes[0] && n <= TH[f.kind].runes[1];
  const center = (f) => ({ x: (f.anvil.x + 4) * TS, y: (f.anvil.y + 1) * TS });

  const baseUp = E.updateShots;
  E.updateShots = function (dt) {
    const r = baseUp.apply(this, arguments);
    try { tick(dt || 0.016); } catch (e) { console.warn('v4forges', e); }
    return r;
  };
  function tick(dt) {
    if (!RW.game || !RW.game.playing || !WD.def || WD.def.id !== 'rock') { humSet(0); return; }
    const c = P.center(), list = forges(); near = null; let best = 1e9;
    list.forEach((f) => { const ac = center(f), d = Math.hypot(ac.x - c.x, ac.y - c.y) / TS - Math.max(f.rw, f.rh); if (d < best) { best = d; near = f; } });
    // the hum, heard from about 100 blocks
    humSet(near && near.kind !== 'hall' && best < 100 && !(near && insideAir(near)) ? 0.09 * Math.pow(1 - Math.max(0, best) / 100, 2) : 0);
    if (near && best < 60) { if (!built || built.f !== near) built = buildDecor(near); } else built = null;
    inside = near && insideAir(near) ? near : null;
    // music fades out inside, and comes back after
    try { if (AU && AU.music && AU.ctx) { if (inside && gainWas == null) { gainWas = (AU.music.gain.gain || AU.music.gain).value || 0.22; } if (inside) (AU.music.gain.gain || AU.music.gain).setTargetAtTime ? (AU.music.gain.gain || AU.music.gain).setTargetAtTime(0, AU.ctx.currentTime, 1.2) : 0; else if (gainWas != null) { (AU.music.gain.gain || AU.music.gain).setTargetAtTime(gainWas, AU.ctx.currentTime, 1.5); gainWas = null; } } } catch (e) { /* no music */ }
    if (inside) {
      // heal fully in 10 seconds
      const mx = P.maxHp ? P.maxHp() : 100; if (!P.dead && P.hp < mx) P.hp = Math.min(mx, P.hp + mx * dt / 10);
      // loud, eerie footsteps
      if (P.ground && Math.abs(P.vx) > 20) { stepT -= dt; if (stepT <= 0) { stepT = 0.36; step(); } } else stepT = 0.05;
      // no creatures
      for (let i = E.enemies.length - 1; i >= 0; i--) { const e = E.enemies[i]; if (e && !e.boss && inBox(inside, (e.x + e.w / 2) / TS, (e.y + e.h / 2) / TS)) E.enemies.splice(i, 1); }
      // the ancestor gives the next quest when you come to a forge
      if (enteredId !== inside.id) { enteredId = inside.id; const Q = RQ(); if (Q && RS()) { const n = RS().lvl() + 1, s = Q.state(); if (n <= RS().MAX && s.r !== n && s.r !== -n && !P.count('v4tab_' + n)) Q.give(n); } }
      // light: the anvil, and a gentle glow so the cavern can be seen
      if (inside.kind === 'hall') { const ac = center(inside), gc = TH[inside.kind].glow; RW.fx.light(ac.x, ac.y, gc[0] / 255 * 1.2, gc[1] / 255 * 1.2, gc[2] / 255 * 1.2); }
    } else enteredId = null;
    if (near && best < 40 && near.kind === 'hall') { const ac = center(near), gc = TH[near.kind].glow; RW.fx.light(ac.x, ac.y - 20, gc[0] / 400, gc[1] / 400, gc[2] / 400); if (near.kind === 'hall' && built && built.f.braziers) built.f.braziers.forEach(([x, y]) => RW.fx.light((built.ox * TS) + x * 2, (built.oy * TS) + y * 2, 0.9, 0.55, 0.22)); }
    // the door: touch it and it opens
    forges().forEach((f) => { const d = f.door; if (!d) return; const closed = WD.get(d.x, d.y) === HIDE; d.open = !closed; if (!closed || doorAnim[f.id]) return;
      const dx = (d.x + 0.5) * TS - c.x, dy = (d.y + 0.5) * TS - c.y; if (Math.abs(dx) < 5 * TS && Math.abs(dy) < 5 * TS) { doorAnim[f.id] = { t: 0 }; rumble(2.6); RW.fx.shake && RW.fx.shake(2, 2.4); } });
    Object.keys(doorAnim).forEach((id) => { const a = doorAnim[id]; a.t += dt; const f = forges().find((q) => q.id === id); if (!f) { delete doorAnim[id]; return; }
      if (a.t > 2.6 && !a.done) { a.done = true; const d = f.door, fy = f.floorY, sd = d.side; for (let y = fy - 9; y <= fy - 1; y++) for (let t = 1; t <= 5; t++) { const x = d.x - sd * 3 + sd * t; if (WD.get(x, y) === HIDE) WD.setTile(x, y, STILL); } RW.game.saveSoon && RW.game.saveSoon(); }
      if (a.t > 3.2) delete doorAnim[id]; });
    if (wake) wakeTick(dt);
  }
  // never on the map
  const bMark = WD.markExplored; if (bMark) WD.markExplored = function (cx, cy, r) { const f = forgeAt(cx * TS, cy * TS, 8); if (f && f.kind !== 'hall') return; return bMark.apply(this, arguments); };
  // nothing can be built inside
  const bPlace = P.tryPlace; if (bPlace) P.tryPlace = function () { try { const m = RW.mouseWorld(), f = forgeAt(m.x, m.y, 1); if (f) { if (RW.input && RW.input.actHit && RW.input.actHit('attack')) U.toast('This place is sacred. Nothing can be built here.'); return false; } } catch (e) { /* place as usual */ } return bPlace.apply(this, arguments); };
  // a brighter cavern, so its walls can be seen
  const def = RW.WORLDS && RW.WORLDS.rock, bAmb = def && def.ambientAt;
  if (bAmb) def.ambientAt = function (x, y) { const v = bAmb.apply(this, arguments); const t = WD.get(Math.floor(x), Math.floor(y)); if (t !== STILL) return v; const f = forgeAt(x * TS, y * TS); return f && f.kind === 'hall' ? Math.max(v, 0.26) : 0; };

  // ---------------- drawing ----------------
  const baseUnder = RW.fx.drawUnder;
  RW.fx.drawUnder = function (g, cam) {
    try { if (built && !built.dark) { const b = built; g.save(); g.imageSmoothingEnabled = false; g.drawImage(b.base, b.ox * TS - cam.x, b.oy * TS - cam.y, b.W8 * 2, b.H8 * 2); g.restore(); }
      const t = performance.now() / 1000; forges().forEach((f) => { const ax = f.anvil.x * TS - cam.x, ay = f.anvil.y * TS - cam.y; if (ax < -400 || ay < -400 || ax > g.canvas.width + 400 || ay > g.canvas.height + 400) return;
        const sp = anvilSprite(f.kind); g.save(); g.imageSmoothingEnabled = false; g.drawImage(sp.base, ax - 2 * 10 + 4 * TS - 64, ay - 4 + 0, 160, 88);
        if (f.steps) f.steps.forEach((s, i) => g.drawImage(stepSprite(f.kind), s.x * TS - cam.x, s.y * TS - cam.y + Math.round(Math.sin(t * 1.1 + i * 1.3) * 1.5), 48, 18));
        if (f.door) { const a = doorAnim[f.id], d = f.door; if (WD.get(d.x, d.y) === HIDE || a) drawDoor(g, f, d.x * TS - cam.x + TS / 2, (d.y + 0.5) * TS - cam.y, a ? Math.min(1, a.t / 2.6) : 0, false); }
        g.restore(); }); } catch (e) { /* only a look */ }
    return baseUnder.apply(this, arguments);
  };
  function drawDoor(g, f, x, y, k, glowOnly) { const D = doorSprite(f.kind), m = D.S / 2, q = m * 4, off = (k * k * (3 - 2 * k)) * 64;   // slow and heavy: eases in and out
    [[0, 0, -1, -1], [m, 0, 1, -1], [0, m, -1, 1], [m, m, 1, 1]].forEach(([sx, sy, dx, dy]) => g.drawImage(glowOnly ? D.gl : D.c, sx, sy, m, m, Math.round(x - q + (sx ? q : 0) + dx * off), Math.round(y - q + (sy ? q : 0) + dy * off), q, q)); }
  const baseOver = RW.fx.drawOver;
  RW.fx.drawOver = function (g, cam) {
    const r = baseOver.apply(this, arguments);
    try { const t = performance.now() / 1000; g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = false;
      if (built && built.dark && wake && wake.f === built.f) { const gc = TH[built.f.kind].glow; built.f.wallRunes.forEach(([x, y], i) => { const on = Math.max(0, Math.min(1, (wake.t - 1.8 - i * 0.03) / 0.4)) * (wake.t > 4 ? Math.max(0, 1 - (wake.t - 4) * 2.5) : 1); if (on <= 0) return; GLY[i % GLY.length].forEach(([u, v]) => { g.fillStyle = rgba(gc, on); g.fillRect(x + u * 6 - cam.x, y + v * 6 - cam.y, 6, 6); }); }); }
      if (built && !built.dark) { const b = built; g.globalAlpha = 0.85; g.drawImage(b.gl, b.ox * TS - cam.x, b.oy * TS - cam.y, b.W8 * 2, b.H8 * 2); g.globalAlpha = 1;
        // the wall runes: dim, and lit while a tablet wakes
        const lit = wake && wake.f === b.f ? wake.t : -1, gc = TH[b.f.kind].glow; (b.f.wallRunes || []).forEach(([x, y], i) => { const on = lit < 0 ? 0.12 : Math.max(0.12, Math.min(1, (lit - 1.8 - i * 0.04) / 0.4)); GLY[i % GLY.length].forEach(([u, v]) => { g.fillStyle = rgba(gc, on); g.fillRect(b.ox * TS + (x + u * 3) * 2 - cam.x, b.oy * TS + (y + v * 3) * 2 - cam.y, 6, 6); }); });
        if (b.f.braziers) b.f.braziers.forEach(([x, y], i) => { for (let k = 0; k < 10; k++) { g.fillStyle = k % 3 ? 'rgba(255,170,60,0.9)' : 'rgba(255,240,160,0.9)'; g.fillRect(b.ox * TS + x * 2 - cam.x - 8 + ((k * 5 + Math.floor(t * 12)) % 16), b.oy * TS + y * 2 - cam.y - (k % 5) * 3 - ((k + Math.floor(t * 9)) % 3) * 2, 3, 3); } });
        if (b.f.ring) { const R2 = b.f.ring; for (let i = 0; i < 14; i++) { const an = i / 14 * 6.283 + t * 0.06, rx = b.ox * TS - cam.x + (R2.x + Math.cos(an) * R2.rx) * 2, ry = b.oy * TS - cam.y + (R2.y + Math.sin(an) * R2.ry) * 2; GLY[i % GLY.length].forEach(([u, v]) => { g.fillStyle = 'rgba(208,180,255,0.8)'; g.fillRect(rx + u * 10, ry + v * 10, 10, 10); }); } } }
      forges().forEach((f) => { const ax = f.anvil.x * TS - cam.x, ay = f.anvil.y * TS - cam.y; if (ax < -400 || ay < -400 || ax > g.canvas.width + 400 || ay > g.canvas.height + 400) return;
        const sp = anvilSprite(f.kind), fl = 0.65 + 0.35 * (Math.sin(t * 13) * 0.3 + Math.sin(t * 7.3) * 0.4 + Math.sin(t * 21) * 0.3);   // flickers like fire when idle
        g.globalAlpha = fl; g.drawImage(sp.gl, ax - 20 + 4 * TS - 64, ay - 4, 160, 88); g.globalAlpha = 1;
        const gc = TH[f.kind].glow, gr = g.createRadialGradient(ax + 4 * TS, ay + 8, 2, ax + 4 * TS, ay + 8, 110); gr.addColorStop(0, rgba(gc, 0.28 * fl)); gr.addColorStop(1, rgba(gc, 0)); g.fillStyle = gr; g.fillRect(ax + 4 * TS - 110, ay + 8 - 110, 220, 220);
        if (f.door) { const a = doorAnim[f.id], d = f.door; if (WD.get(d.x, d.y) === HIDE || a) drawDoor(g, f, d.x * TS - cam.x + TS / 2, (d.y + 0.5) * TS - cam.y, a ? Math.min(1, a.t / 2.6) : 0, true); }
        // the names burned above the anvil, kept forever
        const names = (FL().names[f.id] || []); g.globalCompositeOperation = 'source-over'; names.forEach((nm, i) => { g.font = 'bold 22px Georgia, serif'; g.textAlign = 'center'; g.fillStyle = TH[f.kind].rune; g.shadowColor = rgba(gc, 1); g.shadowBlur = 10; g.globalAlpha = 0.85; g.fillText(nm.toUpperCase(), ax + 4 * TS, ay - 60 - i * 26); g.shadowBlur = 0; g.globalAlpha = 1; }); g.globalCompositeOperation = 'lighter'; });
      if (inside && inside.kind !== 'hall') {   // (Caleb) truly nothing but the anvil, hidden until you're close
        g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, g.canvas.width, g.canvas.height);
        const f = inside, ac = center(f), c = P.center(), d = Math.hypot(ac.x - c.x, ac.y - c.y) / TS, vis = Math.max(0, Math.min(1, (30 - d) / 15));
        { // (Caleb) a slight outline of the ground around you: the top edge of the floor, fading with distance
          const px0 = Math.floor(c.x / TS), py0 = Math.floor(c.y / TS); g.fillStyle = '#8a8698';
          for (let y = py0 - 10; y <= py0 + 10; y++) for (let x = px0 - 14; x <= px0 + 14; x++) { const t1 = RW.TILES[WD.get(x, y)], t0 = WD.get(x, y - 1); if (!t1 || !t1.solid || (t0 !== STILL && t0 !== T.air)) continue;
            const dd = Math.hypot(x - px0, y - py0); if (dd > 13) continue; g.globalAlpha = 0.22 * (1 - dd / 13); g.fillRect(x * TS - cam.x, y * TS - cam.y, TS, 1); }
          g.globalAlpha = 1; }
        if (vis > 0) { const ax = f.anvil.x * TS - cam.x, ay = f.anvil.y * TS - cam.y, sp = anvilSprite(f.kind), fl = 0.65 + 0.35 * (Math.sin(t * 13) * 0.3 + Math.sin(t * 7.3) * 0.4 + Math.sin(t * 21) * 0.3), gc = TH[f.kind].glow;
          g.globalAlpha = vis * 0.55; g.drawImage(sp.base, ax - 20, ay - 4, 160, 88); g.globalCompositeOperation = 'lighter'; g.globalAlpha = vis * fl; g.drawImage(sp.gl, ax - 20, ay - 4, 160, 88);
          const gr = g.createRadialGradient(ax + 4 * TS, ay + 8, 2, ax + 4 * TS, ay + 8, 90); gr.addColorStop(0, rgba(gc, 0.25 * fl * vis)); gr.addColorStop(1, rgba(gc, 0)); g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(ax + 4 * TS - 90, ay + 8 - 90, 180, 180);
          const names = (FL().names[f.id] || []); g.globalCompositeOperation = 'source-over'; names.forEach((nm, i) => { g.font = 'bold 22px Georgia, serif'; g.textAlign = 'center'; g.fillStyle = TH[f.kind].rune; g.shadowColor = rgba(gc, 1); g.shadowBlur = 10; g.globalAlpha = 0.85 * vis; g.fillText(nm.toUpperCase(), ax + 4 * TS, ay - 60 - i * 26); g.shadowBlur = 0; g.globalAlpha = 1; }); }
        g.globalCompositeOperation = 'lighter';
        if (built && built.dark && wake && wake.f === built.f) { const gc = TH[built.f.kind].glow; built.f.wallRunes.forEach(([x, y], i) => { const on = Math.max(0, Math.min(1, (wake.t - 1.8 - i * 0.03) / 0.4)) * (wake.t > 4 ? Math.max(0, 1 - (wake.t - 4) * 2.5) : 1); if (on <= 0) return; GLY[i % GLY.length].forEach(([u, v]) => { g.fillStyle = rgba(gc, on); g.fillRect(x + u * 6 - cam.x, y + v * 6 - cam.y, 6, 6); }); }); } }
      if (wake) wakeDraw(g, cam);
      g.restore(); } catch (e) { /* only a look */ }
    return r;
  };

  // ---------------- the forge window ----------------
  const css = document.createElement('style');
  css.textContent = '#v4forge .panel{max-width:520px;width:92vw}#v4forge .ft{font:700 20px Georgia,serif;letter-spacing:.06em;text-align:center;margin:2px 0 10px}#v4forge .row{display:flex;gap:14px;align-items:flex-start;margin:8px 0}'
    + '#v4forge canvas.tab{width:64px;height:64px;image-rendering:pixelated;background:#0c0a10;border:1px solid #2a2630}#v4forge .ok{color:#7ae0a0}#v4forge .no{color:#e07a7a}#v4forge .tabs{display:flex;gap:6px;justify-content:center;margin-bottom:6px}';
  document.head.appendChild(css);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const win = el('div', 'modal hidden-ui'); win.id = 'v4forge'; const panel = el('div', 'panel stone'); win.append(panel); document.body.appendChild(win);
  win.addEventListener('mousedown', (e) => { if (e.target === win) U.closeModal(); });
  const bOpen = U.openModal, bClose = U.closeModal;
  U.openModal = function () { win.classList.add('hidden-ui'); return bOpen.apply(this, arguments); };
  U.closeModal = function () { win.classList.add('hidden-ui'); return bClose.apply(this, arguments); };
  let tabF = 'wake', winF = null;
  const UPC = (f, n, k) => { const li = TH[f.kind].li || 0, bars = ['iron_bar', 'coralite_bar', 'verdigrite_bar', 'cindrite_bar', 'fossilite_bar', 'nullstone_bar'][li], need = {};
    need[n >= 19 ? 'abyssite_bar' : n <= 3 ? 'stone' : n <= 5 ? 'iron_bar' : n <= 8 ? 'platinum_bar' : bars] = (n <= 3 ? 20 : 4) + k * 3;
    if (li) need['v4mm_' + li + '_' + (k % 2)] = 1; return { coins: Math.round((40 + n * n * 12) * (1 + k * 0.5)), need }; };
  function openForge(f) {
    if (U.open) U.closeModal(); winF = f; render(); win.classList.remove('hidden-ui'); U.open = 'v4forge'; RW.audio && RW.audio.sfx('ui'); }
  function render() {
    const f = winF, Th = TH[f.kind], Q = RQ(), S = RS(); panel.innerHTML = ''; if (!Q || !S) return;
    const n = S.lvl() + 1, L = S.lvl();
    const t = el('div', 'ft', Th.name.toUpperCase()); t.style.color = Th.rune; t.style.textShadow = '0 0 10px ' + rgba(Th.glow, 0.8); panel.append(t);
    const tabs = el('div', 'tabs'); [['wake', 'Wake'], ['up', 'Upgrade ' + ups() + '/5']].concat(RW.v4altarfix && Th.li ? [['altar', 'Altar part']] : []).forEach(([k, s]) => { const b = el('button', 'btn small' + (tabF === k ? ' primary' : ''), s); b.type = 'button'; b.onclick = () => { tabF = k; render(); }; tabs.append(b); }); panel.append(tabs);
    const line = (txt, ok) => el('div', ok ? 'ok' : 'no', (ok ? '+ ' : '- ') + txt);
    if (tabF === 'altar' && RW.v4altarfix && Th.li) RW.v4altarfix.forgeTab(panel, Th.li, el, line, render, () => strike(true));   /* (this site, Caleb 12-22) one part of the broken altar is forged in each layer */
    else if (tabF === 'wake' || tabF === 'altar') {
      if (n > S.MAX) { panel.append(el('div', 'label', 'You carry every rune there is.')); }
      else if (!serves(f, n)) { const at = forges().find((q) => serves(q, n)); panel.append(el('div', 'label', 'This forge wakes the ' + S.RUNES[Th.runes[0]].n + ' to ' + S.RUNES[Th.runes[1]].n + ' runes. Your next rune, ' + S.RUNES[n].n + ', wakes at the ' + (at ? TH[at.kind].name : 'another forge') + '.')); }
      else if (Q.cur() && Q.cur().k === 'bring' && Q.state().r === n) { const cq = Q.cur(), ok = Q.needOf(cq).every(([id, k]) => P.count(id) >= k); panel.append(el('div', 'label', 'Your ancestors asked for:'));
        Q.needOf(cq).forEach(([id, k]) => panel.append(line((RW.ITEMS[id] ? RW.ITEMS[id].name : id) + '  ' + Math.min(k, P.count(id)) + ' / ' + k, P.count(id) >= k)));
        const b = el('button', 'btn primary', 'LAY THEM ON THE ANVIL'); b.type = 'button'; b.disabled = !ok; b.onclick = () => { if (!Q.needOf(cq).every(([id, k]) => P.count(id) >= k)) return; Q.needOf(cq).forEach(([id, k]) => P.remove(id, k)); strike(false); Q.advance(); render(); }; panel.append(b); }
      else { const has = P.count('v4tab_' + n) > 0, c = Q.ACT[n], row = el('div', 'row'), tc = el('canvas', 'tab'); tc.width = tc.height = 16; try { tc.getContext('2d').drawImage(A.icon('v4tab_' + n), 0, 0); } catch (e) { /* no icon */ } row.append(tc);
        const col = el('div'); col.append(line(S.RUNES[n].n + ' Tablet', has)); Q.needOf(c).forEach(([id, k]) => col.append(line((RW.ITEMS[id] ? RW.ITEMS[id].name : id) + '  ' + Math.min(k, P.count(id)) + ' / ' + k, P.count(id) >= k))); col.append(line('Coins  ' + Math.min(c.coins, P.count('coin')) + ' / ' + c.coins, P.count('coin') >= c.coins)); row.append(col); panel.append(row);
        if (!has) panel.append(el('div', 'label', 'Finish the ' + S.RUNES[n].n + ' rune\'s quests to earn its tablet (Runes, U).'));
        const b = el('button', 'btn primary', 'WAKE  (4 s)'); b.type = 'button'; b.disabled = !has || !Q.canPay(c) || !!wake; b.onclick = () => { if (!P.count('v4tab_' + n) || !Q.canPay(c) || wake) return; Q.pay(c); P.remove('v4tab_' + n, 1); U.closeModal(); startWake(f, n); }; panel.append(b); }
    } else {
      const k = ups(); panel.append(el('div', 'label', L ? 'Upgrade your ' + S.RUNES[L].n + ' rune: +10% mining speed, reach, ore sense and light each time (' + k + ' of 5). A new rune starts again at 0.' : 'You have no rune to upgrade yet.'));
      if (L && k < 5 && serves(f, L)) { const c = UPC(f, L, k), col = el('div'); Q.needOf(c).forEach(([id, q2]) => col.append(line((RW.ITEMS[id] ? RW.ITEMS[id].name : id) + '  ' + Math.min(q2, P.count(id)) + ' / ' + q2, P.count(id) >= q2))); col.append(line('Coins  ' + Math.min(c.coins, P.count('coin')) + ' / ' + c.coins, P.count('coin') >= c.coins)); panel.append(col);
        const b = el('button', 'btn primary', 'UPGRADE'); b.type = 'button'; b.disabled = !Q.canPay(c); b.onclick = () => { if (!Q.canPay(c)) return; Q.pay(c); FL().up = ups() + 1; strike(true); const ac = center(f); RW.fx.burst(ac.x, ac.y - 10, ['#ffffff', TH[f.kind].rune], 40, 160, { add: true, kind: 'spark', life: 0.6 }); U.toast(S.RUNES[L].n + ' rune upgraded (' + FL().up + ' of 5).'); RW.game.saveSoon && RW.game.saveSoon(); render(); }; panel.append(b); }
      else if (L && k < 5) panel.append(el('div', 'label', 'Your rune is upgraded at the forge that woke it.'));
    }
    const close = el('button', 'btn small', 'Close'); close.type = 'button'; close.style.marginTop = '10px'; close.onclick = () => U.closeModal(); panel.append(close);
  }
  // clicking the anvil opens the window
  window.addEventListener('mousedown', (e) => {
    if (e.button !== 0 || !RW.game || !RW.game.playing || U.open || (U.blocking && U.blocking())) return;
    try { const m = RW.mouseWorld(), tx = Math.floor(m.x / TS), ty = Math.floor(m.y / TS), f = forges().find((q) => tx >= q.anvil.x && tx < q.anvil.x + 8 && ty >= q.anvil.y - 1 && ty < q.anvil.y + 5);
      if (!f) return; const c = P.center(); if (Math.hypot(c.x - m.x, c.y - m.y) > 9 * TS) { U.toast('Come closer to the anvil.'); return; }
      e.stopImmediatePropagation(); e.preventDefault(); openForge(f); } catch (x) { /* not the anvil */ }
  }, true);

  // ---------------- waking a tablet (4 seconds, can't be stopped) ----------------
  function startWake(f, n) { wake = { f, n, t: 0, hits: 0, flashed: false, spoke: false }; }
  function wakeTick(dt) {
    const w = wake, ac = center(w.f); w.t += dt;
    [0.35, 1.0, 1.65].forEach((s, i) => { if (w.hits === i && w.t >= s) { w.hits++; strike(i === 2); RW.fx.shake && RW.fx.shake(1.5 + i, 0.15); RW.fx.burst(ac.x, ac.y - 6, ['#ffffff', '#ffe0b0', TH[w.f.kind].rune], 36, 220, { add: true, kind: 'spark', life: 0.5, grav: 300 }); RW.fx.flashA = 0.12; RW.fx.flashC = '#ffffff'; } });
    if (!w.spoke && w.t >= 2.0) { w.spoke = true; RQ() && RQ().speak(RW.pick(['Our rune wakes in your hands.', 'Stone remembers stone. Take it.', 'We forged this long before you. Now it is yours.'])); }
    if (!w.flashed && w.t >= 3.4) { w.flashed = true; RW.fx.flashA = 0.85; RW.fx.flashC = '#ffffff'; RW.fx.shake && RW.fx.shake(6, 0.5); strike(true);
      const S = RS(); S.set(w.n); const s = FL(); s.names[w.f.id] = s.names[w.f.id] || []; if (!s.names[w.f.id].includes(S.RUNES[w.n].n)) s.names[w.f.id].push(S.RUNES[w.n].n);
      const pc = P.center(); RW.fx.burst(pc.x, pc.y - 6, [S.RUNES[w.n].c, '#ffffff'], 50, 140, { add: true, kind: 'glow', grav: -40 }); }
    if (w.t >= 3.6 && !w.banner) { w.banner = true; const S = RS(); U.banner(S.RUNES[w.n].n + ' rune', 'Your rune marks blaze. ' + (RW.v4runeBreaks ? RW.v4runeBreaks(w.n) : '')); RW.audio.sfx('crystal');
      if (w.n < S.MAX) setTimeout(() => RQ() && RQ().give(w.n + 1), 3500); RW.game.saveSoon && RW.game.saveSoon(); }
    if (w.t >= 4.4) wake = null;
  }
  function wakeDraw(g, cam) {
    const w = wake, ac = center(w.f), up = Math.min(1, Math.max(0, (w.t - 0.5) / 1.6)), x = ac.x - cam.x, y = ac.y - cam.y - 18 - up * 36 + Math.sin(w.t * 3) * 2, br = Math.min(1, w.t / 3.4);
    const gc = TH[w.f.kind].glow; let gr = g.createRadialGradient(x, y, 2, x, y, 60 + br * 60); gr.addColorStop(0, rgba([200, 150, 255], 0.35 + br * 0.45)); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - 120, y - 120, 240, 240);
    g.globalCompositeOperation = 'source-over'; try { g.drawImage(A.icon('v4tab_' + w.n), Math.round(x - 24), Math.round(y - 24), 48, 48); } catch (e) { /* no icon */ } g.globalCompositeOperation = 'lighter';
    // your rune marks flash bright, then settle
    if (w.t > 3.4 && w.t < 4.4) { const pc = P.center(), a = 1 - (w.t - 3.4); gr = g.createRadialGradient(pc.x - cam.x, pc.y - cam.y, 2, pc.x - cam.x, pc.y - cam.y, 40); gr.addColorStop(0, rgba(gc, a)); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(pc.x - cam.x - 40, pc.y - cam.y - 40, 80, 80); }
  }

  // the Rune Keeper only points the way now (the forges wake the tablets)
  const bTalk = U.talk;
  U.talk = function (npc) { if (!npc || npc.id !== 'v2_runekeeper' || !RS()) return bTalk.apply(this, arguments);
    const S = RS(), n = S.lvl() + 1, f = n <= S.MAX ? forges().find((q) => serves(q, n)) : null; U.openModal('talk'); const box = document.getElementById('talk');
    box.querySelector('.who').textContent = 'Ancient Rune Keeper'; try { U.portrait(box.querySelector('canvas'), 'v2_runekeeper'); } catch (e) { /* fine */ }
    const says = box.querySelector('.says'), acts = box.querySelector('.acts'), extra = box.querySelector('.extra'); acts.innerHTML = ''; extra.innerHTML = '';
    const dir = (q) => { const c = P.center(), dx = q.x - c.x / TS; return (Math.abs(dx) < 60 ? 'below us' : dx < 0 ? 'to the west' : 'to the east'); };
    if (!f) says.textContent = 'There is nothing left to wake. You carry every rune there is.';
    else if (f.kind === 'hall') says.textContent = 'Your ancestors carved a hall into the cliff ' + (f.side > 0 ? 'on the east' : 'on the west') + ' side of town. Go to its anvil. They will speak to you there.';
    else says.textContent = 'The ' + TH[f.kind].name + ' sleeps deep in the ' + ['', 'Coral Reaches', 'Kelp Grottos', 'Scald Vents', 'Boneyard Hollows', 'Hollow Dark'][TH[f.kind].li] + ', ' + dir(f) + '. You will hear it hum before you see it. Touch its door.';
    const bye = el('button', 'btn small', 'Goodbye'); bye.type = 'button'; bye.onclick = () => U.closeModal(); acts.append(bye); };
})(window.RW);

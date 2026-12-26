// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere (this site, Caleb 2026-12-18): the archer's legendary bow, The Last Constellation. Deep blue and white.
//  * Two wings of night-sky glass with stars inside, as tall as the hero, a string that is a chain of tiny stars; it
//    turns to aim at the mouse.
//  * Click: a quick shot of starlight. Hold to charge (up to 3 s, longer = stronger): the arrow glows brighter in a big
//    burst every second, with a sound each burst and a rising shimmer.
//  * Release a charged shot: a comet with a long tail and a sharp crack, that pierces every enemy in its path and stops at
//    the first wall. Then stars rain down on everything it pierced (5 each), whistling as they fall and booming as they
//    land. At a full 3 s the comet hits as hard as the staff's pillar.
//  * For now it comes from the F9 test menu. Each shot or comet uses one arrow (v4arrows.js).
(function (RW) {
  'use strict';
  const P = RW.player, E = RW.ent, WD = RW.world, A = RW.art, R = RW.register;
  if (!P || !E || !WD || !A || !R || !R.item) return;
  const ID = 'v4_lastconst', TS = RW.TILE || 16, BLUE = '90,140,255', ICE = '#cfe0ff';
  const SHOT_DMG = 140, FULL_DMG = 2600, STAR_K = 0.18;
  R.item({ id: ID, name: 'The Last Constellation', kind: 'weapon', stack: 1, power: 1, dmg: SHOT_DMG, spd: 0.3, knock: 2, reach: 20, tier: 'legend', v4own: true, v3glowc: '#6a8aff', icon: { s: 'bow', a: '#1a2a6a', b: '#cfe0ff' },
    desc: 'Legendary bow. Click, or hold to keep shooting: every arrow that hits calls three beams of light down from the sky. Hold right click: stars fly in and draw a giant bow made of the night sky. Let go to shoot a constellation that pierces everything and blows up where you aim. The giant bow needs 30 s to come back.' });
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.ctx = c.getContext('2d'); return c; };
  const px = (g, x, y, c, a) => { g.globalAlpha = a == null ? 1 : a; g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), 1, 1); g.globalAlpha = 1; };
  // the bow, drawn upright (string on the left, wings bowing right); 14 x 30
  function bowArt(twinkle) { const c = mk(14, 30), g = c.ctx, x = 6, y = 15;
    [-1, 1].forEach((sd) => { for (let k = 0; k <= 14; k++) { const kk = k / 14, wx = x + Math.round(Math.sin(kk * 2.2) * 5 - kk * kk * 2), wy = y + sd * k, wd = Math.max(1, Math.round(4 - kk * 3));
        for (let q = 0; q < wd; q++) px(g, wx - q, wy, q === 0 ? '#9ab8ff' : (k + q) % 3 === 0 ? '#1a2a6a' : '#0c1430', q === 0 ? 0.9 : 1);
        if ((k * 7) % 5 === 1 && wd > 1) px(g, wx - 1, wy, '#ffffff', twinkle[(k + (sd > 0 ? 7 : 0)) % twinkle.length]); }
      for (let f = 0; f < 3; f++) { px(g, x + 3 - f * 3, y + sd * (11 + f), ICE, 0.75); px(g, x + 2 - f * 3, y + sd * (12 + f), '#5a7ac8', 0.6); } });
    return c; }
  // (Caleb 2026-12-20: more detail on the wings, stars inside that twinkle) the bow drawn at twice the detail (28x60, shown at
  // the same size): glass wings with a bright edge and a dark outline, a night sky inside full of stars that twinkle (8 frames),
  // crystal shards at the tips, and a silver grip with a blue gem
  function bowArt3(fr, O) { O = O || {};   /* (Caleb 2026-12-20) the grand bow, shape A: a wing of crystal blades, night blue */
  const W = O.W || 46, H = O.H || 78, c = mk(W, H), g = c.ctx, CY = O.CY || 39, GX = O.GX || 30;
  const hs = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
  const M = new Map(), key = (x, y) => x + ',' + y, hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), tohx = (r) => '#' + r.map((v) => Math.round(v).toString(16).padStart(2, '0')).join(''),
    put = (x, y, col, a) => { if (x < 0 || y < 0 || x >= W || y >= H) return; a = a == null ? 1 : a; const old = M.get(key(x, y)); if (a < 1 && old && old[1] === 1) { const A = hx(old[0]), B = hx(col); M.set(key(x, y), [tohx(A.map((v, i) => v + (B[i] - v) * a)), 1]); return; } M.set(key(x, y), [col, a]); };
  // the limb centre line, from the grip (t=0) to the tip (t=1); sd -1 is the top limb
  const cl = O.cl ? (t, sd) => O.cl(t, sd, GX, CY) : (t, sd) => ({ x: GX + 4.5 * Math.sin(t * Math.PI * 0.85) - 22 * t * t, y: CY + sd * (6 + t * 28) });
  const wid = O.wid || ((t) => 9 - 5.5 * t);
  const NEB = O.neb || ['#1b0c3a', '#2c1260', '#4a1a86', '#7a2aa8', '#b04aa8', '#e070b8'], FC = O.fc || ['#ffffff', '#ffd8f6', '#f0b8f6', '#c070e8', '#8a40c8', '#4a2088'];
  const shape = new Set(), edge = new Set(), plate = new Set();
  if (O.halo) { const R = O.halo, hx0 = GX + 1, hy0 = CY - 1; for (let k = 0; k < 360; k++) { const an = k / 360 * Math.PI * 2; if (Math.cos(an) < -0.35) continue; for (let w = 0; w < 2; w++) { const x = Math.round(hx0 + Math.cos(an) * (R + w)), y = Math.round(hy0 + Math.sin(an) * (R + w)); put(x, y, w ? '#8a94ac' : (k % 30 < 4 ? '#ffffff' : '#d8deec')); shape.add(key(x, y)); } }
    for (let k = 0; k < 7; k++) { const an = -Math.PI * 0.38 + k * Math.PI * 0.76 / 6, x = Math.round(hx0 + Math.cos(an) * (R + 4)), y = Math.round(hy0 + Math.sin(an) * (R + 4)); const tw = 0.4 + 0.6 * Math.max(0, Math.sin(fr * 0.785 + k * 1.3)); put(x, y, '#ffffff', 1); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => put(x + dx, y + dy, '#cfe0ff', tw)); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => shape.add(key(x + dx, y + dy))); shape.add(key(x, y)); } }
  [-1, 1].forEach((sd) => {
    const S = []; for (let i = 0; i <= 120; i++) { const t = i / 120, p = cl(t, sd), q = cl(Math.min(1, t + 0.005), sd), r = cl(Math.max(0, t - 0.005), sd); const tx = q.x - r.x, ty = q.y - r.y, L = Math.hypot(tx, ty) || 1; let nx = -ty / L, ny = tx / L; if (nx < 0) { nx = -nx; ny = -ny; } S.push({ t, x: p.x, y: p.y, nx, ny }); }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let best = null, bd = 1e9; for (const s of S) { const d = (x + 0.5 - s.x) ** 2 + (y + 0.5 - s.y) ** 2; if (d < bd) { bd = d; best = s; } }
      const d = Math.sqrt(bd), w = wid(best.t) / 2; if (d > w) continue;
      const side = ((x + 0.5 - best.x) * best.nx + (y + 0.5 - best.y) * best.ny); // + = outer (away from the string)
      shape.add(key(x, y));
      if (side > w - 1.2) { // silver filigree edge with little curls
        const k = Math.round(best.t * 60); put(x, y, k % 5 === 0 ? '#ffffff' : k % 5 === 1 ? '#e8ecf6' : '#b8c0d4'); edge.add(key(x, y)); }
      else if (side < -w + 1.1) put(x, y, '#120828');
      else if (O.space) { const rel = (side + w) / (2 * w), seg = best.t * 7, su = seg - Math.floor(seg);   /* (Caleb) black crystal you see stars through, silver plates with engraved stars, veins of starlight */
        if (rel > 0.66 && best.t < 0.96 && Math.floor(seg) % 2 === 0) { plate.add(key(x, y));   /* fewer plates, more black crystal (Caleb) */ put(x, y, su < 0.07 || su > 0.95 ? '#262a36' : rel > 0.86 ? '#eef2fa' : rel > 0.74 ? '#bcc4d6' : '#868fa6'); }
        else { const hv = hs(x * 13 + y * 7 + sd * 3); let col = NEB[Math.max(0, Math.min(5, Math.floor(rel * 3.2 + hs(Math.floor(x / 2) * 7 + Math.floor(y / 2) * 31) * 1.2)))]; if (Math.abs(rel - 0.18) < 0.07) col = '#18244a';
          put(x, y, col); if (hv > 0.93) put(x, y, hv > 0.985 ? '#ffffff' : '#9ab8ff', 0.5 + 0.5 * Math.max(0, Math.sin(fr * 0.785 + hv * 50)));
          if (Math.abs(rel - 0.42) < 0.075) { const pw = 0.5 + 0.5 * Math.sin(best.t * 22 - fr * 0.785 * 2); put(x, y, pw > 0.75 ? '#e8f4ff' : '#6a90e8', 0.45 + 0.5 * pw); } } }
      else { const n = hs(Math.floor(x / 2) * 7 + Math.floor(y / 2) * 31) * 0.6 + hs(x * 3 + y * 17) * 0.4, base = 1 + (side + w) / (2 * w) * 2.6 + n * 1.8; put(x, y, NEB[Math.max(0, Math.min(5, Math.floor(base)))]); }
    }
    if (O.space) for (let k = 0; k < 7; k++) { const t = (k + 0.5) / 7; if (t > 0.93) continue; const ss = S[Math.round(t * 120)], w = wid(t) / 2, ex = Math.round(ss.x + ss.nx * w * 0.55), ey = Math.round(ss.y + ss.ny * w * 0.55); [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { if (plate.has(key(ex + dx, ey + dy))) put(ex + dx, ey + dy, dx || dy ? '#4a5068' : '#1a1e2a'); }); }   /* an engraved star on each plate */
    // filigree curls just outside the silver edge
    [0.12, 0.27, 0.42, 0.57, 0.72].forEach((t, i) => { const p = cl(t, sd), s = S[Math.round(t * 120)], w = wid(t) / 2 + 0.6; const ex = Math.round(p.x + s.nx * w), ey = Math.round(p.y + s.ny * w); put(ex, ey, '#d8deec'); put(ex, ey + sd, '#8a94ac'); shape.add(key(ex, ey)); shape.add(key(ex, ey + sd)); });
    // crystal fins on the outer side, swept back toward the tip
    (O.fins || [[0.14, 10], [0.4, 9.5], [0.66, 8], [0.88, 5.5]]).forEach(([t, len, sw], fi) => { sw = sw == null ? 1.05 : sw; { const s = S[Math.round(t * 120)], w = wid(t) / 2; const bx = s.x + s.nx * w, by = s.y + s.ny * w;
      const tx = cl(Math.min(1, t + 0.01), sd).x - cl(t, sd).x, ty = cl(Math.min(1, t + 0.01), sd).y - cl(t, sd).y, L = Math.hypot(tx, ty); const ax = bx + s.nx * len + tx / L * len * sw, ay = by + s.ny * len * 0.85 + ty / L * len * sw;
      const bw2 = O.W ? len * (O.finBold ? 0.34 : 0.55) : 6, bw1 = O.W ? len * (O.finBold ? 0.1 : 0.12) : 1.5,   /* thin star rays */   /* (Caleb) bolder fins */ b2x = bx + tx / L * bw2, b2y = by + ty / L * bw2, b1x = bx - tx / L * bw1, b1y = by - ty / L * bw1;
      const tri = (x, y) => { const s1 = (b2x - b1x) * (y - b1y) - (b2y - b1y) * (x - b1x), s2 = (ax - b2x) * (y - b2y) - (ay - b2y) * (x - b2x), s3 = (b1x - ax) * (y - ay) - (b1y - ay) * (x - ax); return (s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0); };
      for (let y = Math.floor(Math.min(ay, b1y, b2y)) - 1; y <= Math.ceil(Math.max(ay, b1y, b2y)) + 1; y++) for (let x = Math.floor(Math.min(ax, b1x, b2x)) - 1; x <= Math.ceil(Math.max(ax, b1x, b2x)) + 1; x++) { if (!tri(x + 0.5, y + 0.5) || shape.has(key(x, y)) && !M.has(key(x, y))) continue; if (edge.has(key(x, y))) continue;
        const along = ((x - bx) * (ax - bx) + (y - by) * (ay - by)) / (len * len * 1.9), lx = ax - b1x, ly = ay - b1y, ld = Math.abs((x + 0.5 - b1x) * ly - (y + 0.5 - b1y) * lx) / Math.hypot(lx, ly); put(x, y, ld < 1 ? (along > 0.5 ? FC[0] : FC[1]) : along > 0.7 ? FC[2] : along > 0.4 ? FC[3] : along > 0.15 ? FC[4] : FC[5]); if (!O.finNoOut) shape.add(key(x, y)); }
      put(Math.round(ax), Math.round(ay), '#ffffff', 0.6 + 0.4 * Math.max(0, Math.sin(fr * 0.8 + fi * 2 + (sd > 0 ? 1 : 0)))); if (O.finBold) { const sx0 = Math.round(ax + s.nx * 1.2), sy0 = Math.round(ay + s.ny * 1.2); (fi % 2 ? [[0, 0, '#ffffff'], [1, 0, '#cfe0ff'], [-1, 0, '#cfe0ff'], [0, 1, '#cfe0ff'], [0, -1, '#cfe0ff']] : [[0, 0, '#ffffff'], [1, 0, '#ffffff'], [-1, 0, '#ffffff'], [0, 1, '#ffffff'], [0, -1, '#ffffff'], [2, 0, '#9ab8ff'], [-2, 0, '#9ab8ff'], [0, 2, '#9ab8ff'], [0, -2, '#9ab8ff']]).forEach(([dx, dy, col]) => { if (!M.has(key(sx0 + dx, sy0 + dy)) || !dx && !dy) put(sx0 + dx, sy0 + dy, col, dx || dy ? 0.85 : 1); });   /* (Caleb) a star at every fin tip */
        const mx = Math.round(bx * 0.45 + b2x * 0.15 + ax * 0.4), my = Math.round(by * 0.45 + b2y * 0.15 + ay * 0.4); if (M.has(key(mx, my))) put(mx, my, '#ffffff', 0.5 + 0.5 * Math.max(0, Math.sin(fr * 0.785 + fi * 1.9 + (sd > 0 ? 2 : 0)))); }   /* and a twinkling star inside it */
      (c.fins || (c.fins = [])).push({ x: ax + s.nx * 1.2, y: ay + s.ny * 1.2, sd, fi }); } });
    // constellation inside the limb: three stars joined by faint lines, twinkling
    const st = (O.cons ? [0.06, 0.2, 0.33, 0.47, 0.6, 0.74, 0.88] : [0.18, 0.4, 0.62, 0.84]).map((t, i) => { const p = cl(t, sd), s = S[Math.round(t * 120)], o = (i % 2 ? 1 : -1) * wid(t) * (O.cons ? 0.22 : 0.18); return { x: Math.round(p.x + s.nx * o), y: Math.round(p.y + s.ny * o) }; });
    for (let i = 0; i < st.length - 1; i++) { const a = st[i], b = st[i + 1], n = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)); for (let k = 1; k < n; k++) { const x = Math.round(a.x + (b.x - a.x) * k / n), y = Math.round(a.y + (b.y - a.y) * k / n); if (M.has(key(x, y)) && !edge.has(key(x, y)) && !plate.has(key(x, y))) put(x, y, '#9ab8ff', O.cons ? 0.8 : 0.55); } }
    st.forEach((s, i) => { const tw = 0.5 + 0.5 * Math.max(0, Math.sin(fr * 0.785 * 2 + i * 1.7 + (sd > 0 ? 2.3 : 0))); put(s.x, s.y, '#ffffff', 1); if (tw > 0.7 || (O.cons && i % 2 === 0)) { [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { if (M.has(key(s.x + dx, s.y + dy)) && !edge.has(key(s.x + dx, s.y + dy))) put(s.x + dx, s.y + dy, '#cfe0ff', tw * 0.8); }); } });
    // silver hook at the tip, where the string ties on
    const tp = cl(1, sd); if (O.moon) { const R = O.moon, cx = tp.x - R * 0.35, cy = tp.y + sd * R * 0.15, ix = cx - R * 0.55, iy = cy + sd * R * 0.45;   /* (Caleb) a crescent moon at each tip */
      for (let y = Math.floor(cy - R - 1); y <= Math.ceil(cy + R + 1); y++) for (let x = Math.floor(cx - R - 1); x <= Math.ceil(cx + R + 1); x++) { const d1 = Math.hypot(x + 0.5 - cx, y + 0.5 - cy), d2 = Math.hypot(x + 0.5 - ix, y + 0.5 - iy); if (d1 > R || d2 < R * 0.82) continue; const lit = (x + 0.5 - cx) * -0.6 + (y + 0.5 - cy) * -sd * 0.8; put(x, y, d1 > R - 0.9 ? '#ffffff' : lit > 0 ? '#dce8ff' : '#9aaccc');   /* silver-blue moons */ shape.add(key(x, y)); } }
    else if (O.horn) { for (let k = 0; k <= 60; k++) { const q = k / 60, an = Math.PI * 0.5 + q * Math.PI * 1.7, r = O.horn * (1 - q * 0.75), cx = tp.x - O.horn * 0.2, cy = tp.y + sd * O.horn * 0.1; const x = Math.round(cx + Math.cos(an) * r * -1), y = Math.round(cy + sd * Math.sin(an) * -r); const th = q < 0.5 ? 1 : 0; for (let o = 0; o <= th; o++) { put(x, y + sd * o, q < 0.15 ? '#ffffff' : (k % 6 < 2 ? '#e8ecf6' : '#a8b0c4')); shape.add(key(x, y + sd * o)); } } }
    if (!O.horn) ([[0, 0], [-1, 0], [-1, sd], [-2, sd], [-2, sd * 2], [-1, sd * 3], [0, sd * 3], [1, sd * 2]]).forEach(([dx, dy], i) => { const x = Math.round(tp.x) + dx, y = Math.round(tp.y) + dy; put(x, y, i === 3 ? '#ffffff' : i % 2 ? '#e8ecf6' : '#a8b0c4'); shape.add(key(x, y)); });
  });
  // the grip: silver, with wraps; a comet carved on it below the gem
  const GH = O.gripH || 6; for (let y = CY - GH; y <= CY + GH; y++) for (let x = GX - 2; x <= GX + 3; x++) { const e = x === GX - 2 ? '#7a8498' : x === GX + 3 ? '#e8ecf6' : (y % 3 === 0 ? '#9aa4b8' : x === GX + 2 ? '#d8deec' : '#b8c0d4'); put(x, y, e); shape.add(key(x, y)); }
  // the guard wings above and below the gem
  [-1, 1].forEach((sd) => [[4, 0], [5, 0], [5, 1], [6, 1], [6, 2], [7, 2], [4, 1]].forEach(([dx, dy]) => { const x = GX + dx, y = CY + sd * (GH - dy); put(x, y, dy === 2 ? '#ffffff' : '#c8d0e0'); shape.add(key(x, y)); }));
  // the comet carving: a bright head and a tail running up the grip
  [[1, 5, '#ffffff'], [0, 4, '#cfe0ff'], [1, 4, '#9ab8ff'], [0, 3, '#7a9ae0'], [-1, 2, '#5a7ac8'], [-1, 1, '#4a5a98']].forEach(([dx, dy, col]) => put(GX + dx, CY + dy + (O.gem ? O.gem + 2 : 0), col));
  // the gem: a star heart, pulsing (O.gem = radius)
  const pul = 0.5 + 0.5 * Math.sin(fr * 0.785), R = O.gem || 3, GC = O.gc || ['#ffffff', '#ffd8f4', '#ffb8e8', '#e070b8', '#b04aa8', '#7a2aa8'], gx0 = GX + 1, gy0 = CY - 1;
  for (let dy = -R - 1; dy <= R + 1; dy++) for (let dx = -R - 1; dx <= R + 1; dx++) { const d = Math.abs(dx) + Math.abs(dy) * 0.85; if (d > R + 0.3) continue; const k = d / (R + 0.3), lit = (dx + dy < 0) ? 0 : 1; put(gx0 + dx, gy0 + dy, GC[Math.min(5, Math.floor(k * 4.5) + lit)]); shape.add(key(gx0 + dx, gy0 + dy)); }
  put(gx0 - 1, gy0 - 1, '#ffffff'); put(gx0, gy0, '#ffffff');
  if (pul > 0.5) [[0, -R - 2], [0, R + 2], [-R - 2, 0], [R + 2, 0]].forEach(([dx, dy]) => put(gx0 + dx, gy0 + dy, GC[1], pul * 0.8));
  // a dark outline round everything
  const out = []; shape.forEach((k) => { const [x, y] = k.split(',').map(Number); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { if (!shape.has(key(x + dx, y + dy))) out.push([x + dx, y + dy]); }); });
  out.forEach(([x, y]) => { if (!M.has(key(x, y))) put(x, y, '#07030e'); });
  M.forEach(([col, a], k) => { const [x, y] = k.split(',').map(Number); px(g, x, y, col, a); });
  c.tipTop = cl(1, -1); c.tipBot = cl(1, 1); c.grip = { x: GX, y: CY };
  return c; }
  const NB = { cons: true, space: true, neb: ['#000000', '#020208', '#04050e', '#080a18', '#0c1024', '#121830'],   /* darker, so the stars stand out (Caleb) */ fc: ['#ffffff', '#dcecff', '#a8c8ff', '#6a90e8', '#3a58b8', '#1a2a78'], gc: ['#ffffff', '#c8f0ff', '#5ad0e0', '#8a3ad8', '#3a1a6a', '#160830'] };   /* gem darker, teal and violet (Caleb) */
  const HOT = ['#ffffff', '#ffffff', '#e8f4ff', '#c8dcff', '#9ab8ff', '#6a90e8'];   /* full charge: pure white-blue */
  const optA = (Z, spread) => Object.assign({ W: Math.ceil(84 * Z), H: Math.ceil(110 * Z), CY: Math.round(55 * Z), GX: Math.round(46 * Z), gem: Math.max(2, Math.round(5 * Z)), gripH: Math.max(4, Math.round(8 * Z)), horn: Math.max(3, Math.round(6 * Z)), moon: Math.max(4, Math.round(7 * Z)),
    wid: (t) => (12 - 8 * t) * Z, cl: (t, sd, GX, CY) => ({ x: GX + 8 * Z * Math.sin(t * Math.PI * 0.85) - 38 * Z * t * t, y: CY + sd * (9 + t * 40) * Z }),
    finNoOut: false, finBold: Z < 1.6, fins: (Z < 1.6 ? [[0.07, 12, 0.65], [0.24, 13, 0.7], [0.41, 12, 0.72], [0.58, 11, 0.72], [0.75, 9.5, 0.7], [0.91, 7, 0.65]] : [[0.08, 15, 1.2], [0.24, 14, 1.25], [0.4, 13, 1.3], [0.55, 11, 1.3], [0.7, 9, 1.3], [0.84, 7, 1.2], [0.95, 5, 1]]).map(([t, l, w]) => [t, l * Z * (spread ? 1.3 : 1), spread ? w * 0.45 : w]) }, NB, spread ? { fc: HOT } : {});
  const ZOD = [[[0,0],[1,1],[2,0],[1,2]], [[0,0],[0,1],[1,2],[2,1],[2,0]], [[0,0],[0,2],[1,1],[2,0],[2,2]], [[0,1],[1,0],[1,2],[2,1]], [[0,2],[1,1],[1,0],[2,0]], [[0,0],[1,0],[1,1],[1,2],[2,2]], [[0,2],[1,2],[2,2],[1,0],[1,1]], [[0,0],[1,1],[2,2],[2,1]], [[0,2],[1,1],[2,0],[2,1],[1,0]], [[0,0],[0,1],[1,1],[2,2]], [[0,1],[1,0],[2,1],[1,2],[1,1]], [[0,0],[2,0],[1,1],[0,2],[2,2]]];
  // the archer figure (x forward toward the aim, in hero heights): head, neck, drawing hand, elbow, bow hand, hip, knees, feet, and the bow's tips
  const ARCHER = [[-0.15, -1.25], [-0.15, -0.95], [-0.75, -0.85], [-0.45, -0.75], [0.55, -0.85], [-0.2, -0.3], [0.1, 0.2], [0.25, 0.75], [-0.55, 0.2], [-0.7, 0.75], [0.75, -1.45], [0.75, -0.25]];
  const ARCHER_L = [[0, 1], [1, 3], [3, 2], [1, 4], [1, 5], [5, 6], [6, 7], [5, 8], [8, 9], [10, 4], [4, 11], [10, 11], [2, 4]];
  const BOWC = {}; function bowFrame(Z, spread, f) { const k = Z.toFixed(2) + (spread ? 's' : 'n') + f; return BOWC[k] || (BOWC[k] = bowArt3(f, optA(Z, spread))); }
  const FR = [bowFrame(0.62, false, 0)];
  const ICON = (() => { const c = mk(16, 16); c.ctx.imageSmoothingEnabled = false; c.ctx.translate(8, 8); c.ctx.rotate(-Math.PI / 4); c.ctx.drawImage(FR[0], -7, -9, 14, 18); c.__noHD = true; return c; })();
  const baseIcon = A.icon; A.icon = function (id) { if (id === ID) return ICON; return baseIcon.apply(this, arguments); }; if (A.icons) A.icons[ID] = ICON;
  const holding = () => { const h = P.held && P.held(); return !!(h && h.id === ID); };
  const pc = () => ({ x: P.x + P.w / 2, y: P.y + P.h / 2 - 2 });
  const aim = () => { const c = pc(), m = RW.mouseWorld ? RW.mouseWorld() : { x: c.x + (P.face || 1) * 100, y: c.y }; return Math.atan2(m.y - c.y, m.x - c.x); };
  const foes = () => (E.enemies || []).filter((e) => !e.dead && !e.friendly && !e.dummy).concat(E.boss && !E.boss.dead ? [E.boss] : []);
  const boxOf = (e, qx, qy) => (e.hitbox ? e.hitbox(qx, qy) : e)   /* (this site) a long body answers for the point asked about */, ctr = (e, qx, qy) => { const b = boxOf(e, qx, qy); return { x: b.x + b.w / 2, y: b.y + b.h / 2 }; };
  const inBox = (e, x, y, pad) => { const b = boxOf(e, x, y); return x > b.x - pad && x < b.x + b.w + pad && y > b.y - pad && y < b.y + b.h + pad; };
  function hurt(e, d, kn) { if (!e || e.dead) return; const c = Math.random() < 0.1, n = Math.round(d * (P.dmgMul ? P.dmgMul() : 1) * (c ? 1.8 : 1) * (0.9 + Math.random() * 0.2)); E.damage(e, n, Math.sign(ctr(e).x - pc().x) || 1, kn || 2, c, '#8ab0ff'); }
  // ---------------- sounds ----------------
  const AU = RW.audio; let shimmer = null;
  function snd(n, v) { try { if (!AU || !AU.ctx || AU.muted) return; if (RW.v4heavy && RW.v4heavy.play('bow', n)) return;   /* (this site, Caleb 2026-12-21) heavy, world-ending sounds, not bright tinkling */ const C = AU.ctx, t = C.currentTime, out = (RW.v4heavy && RW.v4heavy.bus()) || AU.sfxGain || AU.master;
      const env = (node, vol, d, att) => { const g = C.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + (att || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); node.connect(g); g.connect(out); return g; };
      if (n === 'tick') { const o = C.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(1600 + pickI * 120, t); env(o, 0.07 * (v || 1), 0.09, 0.002); o.start(t); o.stop(t + 0.1); return; }   /* a small star chime as you scroll */
      if (n === 'whoosh') { const k = v || 0, d = 0.25 + k * 0.5, s2 = C.createBufferSource(); s2.buffer = AU.noiseBuf; s2.loop = true; const f = C.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.1; f.frequency.setValueAtTime(300 + k * 200, t); f.frequency.exponentialRampToValueAtTime(1800 + k * 1500, t + d * 0.4); f.frequency.exponentialRampToValueAtTime(260, t + d); s2.connect(f); env(f, 0.05 + k * 0.12, d, 0.02); s2.start(t); s2.stop(t + d + 0.05); }   /* (Caleb) a whoosh, bigger with charge */
      if (n === 'thump') { const k = v || 1, o = C.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.35); env(o, 0.35 * k, 0.45, 0.003); o.start(t); o.stop(t + 0.5); const s2 = C.createBufferSource(); s2.buffer = AU.noiseBuf; const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 300; s2.connect(f); env(f, 0.2 * k, 0.2, 0.002); s2.start(t); s2.stop(t + 0.25); }   /* (Caleb) a deep thump */
      if (n === 'twang') { const o = C.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(220, t + 0.12); env(o, 0.05, 0.16); o.start(t); o.stop(t + 0.18); const o2 = C.createOscillator(); o2.frequency.value = 2400; env(o2, 0.012, 0.2); o2.start(t); o2.stop(t + 0.22); }
      if (n === 'burst') [880, 1320, 1760].forEach((f, i) => { const o = C.createOscillator(); o.type = 'sine'; o.frequency.value = f * (1 + (v || 0) * 0.25); env(o, [0.035, 0.02, 0.012][i], 0.45); o.start(t); o.stop(t + 0.5); });
      if (n === 'crack') { const s = C.createBufferSource(); s.buffer = AU.noiseBuf; const f = C.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1200; s.connect(f); env(f, 0.22, 0.25, 0.002); s.start(t); s.stop(t + 0.28); const o = C.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(50, t + 0.3); env(o, 0.12, 0.35, 0.002); o.start(t); o.stop(t + 0.37); }
      if (n === 'thrum') { const d = v || 1.6, mixg = C.createGain(); mixg.gain.setValueAtTime(0.0001, t); mixg.gain.linearRampToValueAtTime(0.5, t + 0.05); mixg.gain.setValueAtTime(0.5, t + d * 0.6); mixg.gain.exponentialRampToValueAtTime(0.0001, t + d);   /* (Caleb 01:2x) a deep thrum when the star bow is whole */
        const am = C.createGain(); am.gain.value = 0.55; const lfo = C.createOscillator(), lg = C.createGain(); lfo.frequency.setValueAtTime(8, t); lfo.frequency.linearRampToValueAtTime(4, t + d); lg.gain.value = 0.45; lfo.connect(lg); lg.connect(am.gain); const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 180; lp.Q.value = 6; am.connect(lp); lp.connect(mixg); mixg.connect(out);
        [[31, 'sine', 1], [41, 'sawtooth', 0.5], [46.5, 'triangle', 0.5], [62, 'sawtooth', 0.22]].forEach(([fq, ty, vv]) => { const o = C.createOscillator(), og = C.createGain(); o.type = ty; o.frequency.setValueAtTime(fq * 1.3, t); o.frequency.exponentialRampToValueAtTime(fq, t + 0.3); og.gain.value = vv; o.connect(og); og.connect(am); o.start(t); o.stop(t + d + 0.05); }); lfo.start(t); lfo.stop(t + d + 0.05); return; }
 { const o = C.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(2600, t); o.frequency.exponentialRampToValueAtTime(900, t + 0.35); env(o, 0.014, 0.38, 0.04); o.start(t); o.stop(t + 0.4); }
      if (n === 'shatter') { for (let i = 0; i < 16; i++) { const d = Math.random() * 0.4, s2 = C.createBufferSource(); s2.buffer = AU.noiseBuf; const f = C.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 3000 + Math.random() * 5000; f.Q.value = 8; s2.connect(f); const g = C.createGain(); g.gain.setValueAtTime(0.0001, t + d); g.gain.linearRampToValueAtTime(0.06, t + d + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.12); f.connect(g); g.connect(out); s2.start(t + d, Math.random()); s2.stop(t + d + 0.15); } return; }
      if (n === 'rumbleUp') { const d = v || 1.1, s2 = C.createBufferSource(); s2.buffer = AU.noiseBuf; s2.loop = true; const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(120, t); f.frequency.linearRampToValueAtTime(420, t + d); s2.connect(f); const g = C.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + d); g.gain.linearRampToValueAtTime(0.0001, t + d + 0.05); f.connect(g); g.connect(out); s2.start(t); s2.stop(t + d + 0.1);
        const o = C.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(32, t); o.frequency.linearRampToValueAtTime(48, t + d); const g2 = C.createGain(); g2.gain.setValueAtTime(0.0001, t); g2.gain.exponentialRampToValueAtTime(0.3, t + d); g2.gain.linearRampToValueAtTime(0.0001, t + d + 0.05); o.connect(g2); g2.connect(out); o.start(t); o.stop(t + d + 0.1); return; }   /* a rumble that grows as it falls */
      if (n === 'deep') { const k = v == null ? 1 : v, o = C.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(22, t + 1.6); env(o, 0.6 * k, 1.9, 0.004); o.start(t); o.stop(t + 2); const s2 = C.createBufferSource(); s2.buffer = AU.noiseBuf; const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(120, t + 1.2); s2.connect(f); env(f, 0.35 * k, 1.4, 0.003); s2.start(t); s2.stop(t + 1.5); return; }   /* a deep boom; quieter copies make the long echo */
      if (n === 'boom') { const s = C.createBufferSource(); s.buffer = AU.noiseBuf; const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 600; s.connect(f); env(f, 0.12, 0.35, 0.003); s.start(t); s.stop(t + 0.37); const o = C.createOscillator(); o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.25); env(o, 0.08, 0.3); o.start(t); o.stop(t + 0.32); }
    } catch (e) { /* only a sound */ } }
  function shimmerSet(k) { try { if (!AU || !AU.ctx) return; const C = AU.ctx; if (k <= 0) { if (shimmer) { shimmer.g.gain.setTargetAtTime(0.0001, C.currentTime, 0.05); const s = shimmer; setTimeout(() => { try { s.o.stop(); s.o2.stop(); } catch (e) { } }, 300); shimmer = null; } return; }
      if (!shimmer) { const o = C.createOscillator(), o2 = C.createOscillator(), g = C.createGain(); o.type = 'sine'; o2.type = 'sine'; g.gain.value = 0.0001; o.connect(g); o2.connect(g); g.connect((RW.v4heavy && RW.v4heavy.bus()) || AU.sfxGain || AU.master); o.start(); o2.start(); shimmer = { o, o2, g }; }
      shimmer.o.frequency.setTargetAtTime(600 + k * 500, C.currentTime, 0.05); shimmer.o2.frequency.setTargetAtTime(606 + k * 505, C.currentTime, 0.05); shimmer.g.gain.setTargetAtTime(AU.muted ? 0 : 0.012 + k * 0.012, C.currentTime, 0.05); } catch (e) { /* only a sound */ } }
  // ---------------- shots, comets, falling stars ----------------
  const SHOTS = [], COMETS = [], STARS = [], PARTS = [];
  let holdT = 0, wasDown = false, lastBurst = 0, wasFull = false, lastDrawT = 0, lastA = null, tipAcc = 0, nebAcc = 0, shootAcc = 1; const DRIFT = [], NEBS = [], SHOOT = [];
  const spark = (x, y, n, sp, life, col) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = sp * (0.4 + Math.random() * 0.6); PARTS.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: life, m: life, c: col || (i % 2 ? '#ffffff' : ICE) }); } };
  function shoot() { try { RW.v4fight && RW.v4fight.now(); } catch (e) { /* */ } const ar = RW.v4ammo ? RW.v4ammo.take() : {}; if (!ar) return; const a = aim(), c = pc(); SHOTS.push({ x: c.x + Math.cos(a) * 10, y: c.y + Math.sin(a) * 10, vx: Math.cos(a) * 760, vy: Math.sin(a) * 760, t: 0, tr: [] }); snd('twang'); snd('whoosh', 0); }
  function comet(ch) { try { RW.v4fight && RW.v4fight.now(); } catch (e) { /* */ } const ar = RW.v4ammo ? RW.v4ammo.take() : {}; if (!ar) return; const a = aim(), c = pc(), k = Math.min(1, ch / 3), dmg = Math.round(SHOT_DMG * 2 + (FULL_DMG - SHOT_DMG * 2) * k * k);
    COMETS.push({ x: c.x + Math.cos(a) * 12, y: c.y + Math.sin(a) * 12, vx: Math.cos(a) * 980, vy: Math.sin(a) * 980, t: 0, tail: [], hit: new Set(), dmg, k, done: false });
    if (RW.v4ripple) { const bx = c.x + Math.cos(a) * 14, by = c.y + Math.sin(a) * 14; RW.v4ripple(bx, by, { r: 50 + k * 60, d: 0.4, bend: true, push: k > 0.5, power: 260 }); RW.v4ripple(bx, by, { r: 26 + k * 30, d: 0.25, bend: false, w: 1.3 }); }   // (Caleb 2026-12-20) a sonic boom as it fires
    snd('crack'); snd('whoosh', k); RW.fx.shake && RW.fx.shake(2 + k * 4, 0.2); spark(c.x + Math.cos(a) * 12, c.y + Math.sin(a) * 12, 16 + Math.round(k * 20), 160, 0.4); }
  // (Caleb 2026-12-20) after the comet, a real rain of star arrows over the whole area, not aimed: for crowds
  // (Caleb 23:24) the comet no longer rains a hundred arrows: it calls down about five heavenly rods, long spears of
  // light falling from the sky, onto enemies near it if there are any
  const RODS = [], PILLARS = [], ROD_SCARS = [];
  function rainArea(cx, cy, k, dmg) { const half = (6 + 6 * k) * TS, near = foes().filter((f) => Math.abs(ctr(f).x - cx) < half && Math.abs(ctr(f).y - cy) < 12 * TS).sort((f1, f2) => Math.hypot(ctr(f1, cx, cy).x - cx, ctr(f1, cx, cy).y - cy) - Math.hypot(ctr(f2, cx, cy).x - cx, ctr(f2, cx, cy).y - cy));
    for (let i = 0; i < 5; i++) { const t = near[i % Math.max(1, near.length)], x = t && i < near.length ? ctr(t).x : cx + (i - 2) * half * 0.35 + (Math.random() - 0.5) * TS;
      RODS.push({ x, y: cy - 560 - i * 30, ty: cy, vy: 4600, wait: 0.15 + i * 0.2, dmg: Math.round(dmg * (0.9 + 0.6 * k)), tr: [] }); } RW.fx.shake && RW.fx.shake(1.5, 0.6); }
  function rain(e, dmg) { const q = ctr(e); rainArea(q.x, q.y, 0.5, dmg); }
  // (Caleb 00:51) every enemy the comet passes through calls down its own set of rods, which follow it as they fall
  const RODS_EACH = 3, RODS_MAX = 45;
  function rodsOn(e, k, dmg, order) { const q = ctr(e); for (let i = 0; i < RODS_EACH && RODS.length < RODS_MAX; i++) RODS.push({ x: q.x + (i - 1) * 0.6 * TS, y: q.y - 560 - i * 40, ty: q.y, vy: 4600, wait: 0.06 + order * 0.04 + i * 0.09,   /* (Caleb 01:4x) faster */ dmg: Math.round(dmg * (0.6 + 0.4 * k)), tr: [], e, off: (i - 1) * 0.6 * TS }); }
  // ---------------- right click (Caleb 2026-12-20): a constellation of joined stars flies out; where it lands every star
  // explodes and its light flies on, homing in on enemies. Hold to add stars (5 to 12), let go to throw it.
  const CONS = [], HOMERS = []; let rHold = 0, rWas = false, rCd = 0, rCdMax = 6;
  // ---------------- right click (Caleb 2026-12-20): real constellations ----------------
  // Hold to gather: the longer you hold, the bigger the constellation (Crux, Cassiopeia, Cygnus, the Big Dipper, Orion,
  // Leo, Scorpius). While you hold, everything dims but the stars, the enemies and you. Let go: the stars glide out of the
  // bow into their real places, the lines draw star to star one after another, and the same figure is drawn huge across the
  // whole sky behind. It flies to where you aimed; as it lands time runs at half speed for half a second, every star bursts,
  // and each constellation does its own thing. Star sizes follow their real brightness.
  const SKY = {   // x right, y down, roughly 0..1; m = magnitude (smaller is brighter)
    crux: { name: 'Crux', fx: 'cross', st: [[0.5, 0.0, 1.6], [0.5, 1.0, 0.8], [0.88, 0.42, 1.25], [0.12, 0.36, 2.8], [0.62, 0.62, 4.0]], ln: [[0, 1], [2, 3]] },
    cassiopeia: { name: 'Cassiopeia', fx: 'throne', st: [[0.0, 0.1, 2.3], [0.24, 0.5, 2.2], [0.5, 0.3, 2.5], [0.74, 0.62, 2.7], [1.0, 0.36, 3.4]], ln: [[0, 1], [1, 2], [2, 3], [3, 4]] },
    cygnus: { name: 'Cygnus', fx: 'swan', st: [[0.5, 0.0, 1.25], [0.5, 0.36, 2.2], [0.5, 0.62, 3.9], [0.5, 1.0, 3.1], [0.06, 0.46, 2.5], [0.94, 0.24, 2.9]], ln: [[0, 1], [1, 2], [2, 3], [4, 1], [1, 5]] },
    dipper: { name: 'The Big Dipper', fx: 'pour', st: [[0.0, 0.08, 1.8], [0.05, 0.42, 2.4], [0.36, 0.5, 2.4], [0.4, 0.18, 3.3], [0.62, 0.14, 1.8], [0.8, 0.1, 2.2], [1.0, 0.26, 1.9]], ln: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]] },
    orion: { name: 'Orion', fx: 'hunt', st: [[0.25, 0.0, 3.4], [0.05, 0.18, 0.5], [0.55, 0.22, 1.6], [0.22, 0.56, 1.8], [0.3, 0.53, 1.7], [0.38, 0.5, 2.2], [0.1, 0.95, 2.1], [0.6, 0.9, 0.1], [0.78, 0.04, 4.4], [0.85, 0.17, 3.7], [0.87, 0.31, 3.2], [0.83, 0.45, 3.9]], ln: [[0, 1], [0, 2], [1, 3], [2, 5], [3, 4], [4, 5], [3, 6], [5, 7], [2, 9], [8, 9], [9, 10], [10, 11]] },   /* with his bow (the shield stars) */
    leo: { name: 'Leo', fx: 'roar', st: [[0.18, 0.72, 1.4], [0.22, 0.48, 3.5], [0.28, 0.32, 2.0], [0.24, 0.16, 3.4], [0.14, 0.04, 3.9], [0.04, 0.12, 3.0], [0.72, 0.44, 2.6], [1.0, 0.6, 2.1], [0.76, 0.6, 3.3]], ln: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [6, 7], [7, 8], [8, 0]] },
    scorpius: { name: 'Scorpius', fx: 'sting', st: [[0.08, 0.02, 2.6], [0.1, 0.12, 2.3], [0.16, 0.22, 2.9], [0.3, 0.3, 1.0], [0.37, 0.38, 2.8], [0.44, 0.54, 2.3], [0.47, 0.68, 3.0], [0.5, 0.8, 3.6], [0.6, 0.9, 3.3], [0.74, 0.94, 1.9], [0.84, 0.88, 3.0], [0.88, 0.78, 2.4], [0.8, 0.7, 1.6], [0.76, 0.68, 2.7]], ln: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13]] } };
  // (Caleb 2026-12-20, 23:24) only four, each very different, each a combination of the old effects
  const ORDER = ['orion', 'scorpius', 'cassiopeia', 'leo'];
  // (Caleb 23:30) each one obviously different: its own colour everywhere (sky, stars, lines, effects, wheel, tip)
  const TINT = { orion: { hi: '255,236,190', mid: '255,200,110', lo: '230,150,60', hex: '#ffcf70' }, scorpius: { hi: '220,255,200', mid: '120,240,100', lo: '60,180,60', hex: '#8cf070' },
    cassiopeia: { hi: '240,250,255', mid: '170,225,255', lo: '110,180,255', hex: '#bfe6ff' }, leo: { hi: '255,230,190', mid: '255,150,70', lo: '230,90,40', hex: '#ff9a50' } };
  const GLYPH = {   /* the symbol in each target ring, pixel by pixel */
    orion: ['...#...', '..#.#..', '.#...#.', '#######', '.#...#.', '..#.#..', '...#...'],
    scorpius: ['#.#.#..', '#.#.#..', '#.#.#..', '#.#.#..', '#.#.#.#', '....##.', '.....#.'],
    cassiopeia: ['#.....#', '#.....#', '.#...#.', '.#.#.#.', '.#.#.#.', '..#.#..', '..#.#..'],
    leo: ['.###...', '#...#..', '#...#..', '.###...', '...#...', '...#..#', '....##.'] };
  // (Caleb 00:48) what each constellation is meant to be, drawn faint behind its stars: shapes in its own unit square
  const FIG = {
    orion: [['poly', [[0.2, 0.06], [0.32, 0.06], [0.55, 0.2], [0.44, 0.48], [0.62, 0.92], [0.52, 0.96], [0.33, 0.62], [0.17, 0.96], [0.06, 0.93], [0.2, 0.55], [0.05, 0.2]]], ['circle', 0.26, -0.02, 0.06],
      ['line', [[0.06, 0.2], [-0.03, 0.02], [0.0, -0.14]], 0.035], ['line', [[0.0, -0.14], [0.04, -0.24]], 0.07], ['line', [[0.55, 0.2], [0.82, 0.22]], 0.03], ['line', [[0.78, 0.02], [0.86, 0.12], [0.88, 0.25], [0.86, 0.36], [0.82, 0.46]], 0.025], ['line', [[0.78, 0.02], [0.82, 0.46]], 0.008]],
    scorpius: [['line', [[0.1, 0.12], [0.3, 0.3], [0.37, 0.38], [0.44, 0.54], [0.47, 0.68], [0.5, 0.8], [0.6, 0.9], [0.74, 0.94], [0.84, 0.88], [0.88, 0.78], [0.8, 0.7], [0.76, 0.68]], 0.06],
      ['line', [[0.1, 0.12], [0.02, 0.0], [0.09, -0.06]], 0.03], ['line', [[0.1, 0.12], [0.2, 0.02], [0.25, 0.09]], 0.03], ['line', [[0.3, 0.3], [0.22, 0.42]], 0.015], ['line', [[0.3, 0.3], [0.4, 0.22]], 0.015], ['line', [[0.37, 0.38], [0.28, 0.5]], 0.015], ['line', [[0.37, 0.38], [0.48, 0.32]], 0.015], ['line', [[0.76, 0.68], [0.7, 0.6], [0.74, 0.55]], 0.02]],
    cassiopeia: [['poly', [[0.62, -0.12], [0.84, -0.12], [0.84, 0.72], [0.62, 0.72]]], ['poly', [[0.3, 0.5], [0.84, 0.5], [0.84, 0.6], [0.3, 0.6]]], ['line', [[0.34, 0.6], [0.34, 0.9]], 0.02], ['line', [[0.8, 0.6], [0.8, 0.9]], 0.02],
      ['circle', 0.48, 0.1, 0.06], ['poly', [[0.42, 0.03], [0.45, -0.04], [0.48, 0.02], [0.51, -0.04], [0.54, 0.03]]], ['poly', [[0.41, 0.18], [0.56, 0.18], [0.63, 0.5], [0.35, 0.5]]], ['line', [[0.43, 0.22], [0.22, 0.1], [0.14, -0.04]], 0.025], ['line', [[0.4, 0.55], [0.28, 0.86]], 0.03]],
    leo: [['ellipse', 0.56, 0.5, 0.32, 0.12], ['circle', 0.2, 0.28, 0.15], ['circle', 0.16, 0.28, 0.08], ['line', [[0.32, 0.55], [0.24, 0.86]], 0.035], ['line', [[0.4, 0.58], [0.38, 0.88]], 0.035], ['line', [[0.74, 0.58], [0.72, 0.9]], 0.035], ['line', [[0.84, 0.55], [0.9, 0.86]], 0.035], ['line', [[0.86, 0.46], [1.0, 0.56], [1.05, 0.42]], 0.02]] };
  const figCv = document.createElement('canvas');
  function drawFigure(g, cn, ox, oy, a) { const F = FIG[cn.key]; if (!F || a <= 0.01) return; const PX = 3, W = Math.ceil(cn.S / PX), H = Math.ceil(cn.S * 0.55 / PX) + Math.ceil(cn.S * 0.4 / PX), padY = Math.ceil(cn.S * 0.2 / PX);
    if (figCv.width !== W || figCv.height !== H) { figCv.width = W; figCv.height = H; } const x = figCv.getContext('2d'), T5 = TN(cn.key), sx = (u) => u * W, sy = (v) => padY + v * (H - padY * 2) ; x.clearRect(0, 0, W, H);
    x.fillStyle = 'rgba(' + T5.mid + ',0.35)'; x.strokeStyle = 'rgba(' + T5.hi + ',0.6)'; x.lineJoin = 'round'; x.lineCap = 'round';
    F.forEach((sh) => { x.beginPath(); if (sh[0] === 'poly') { sh[1].forEach(([u, v], i) => (i ? x.lineTo(sx(u), sy(v)) : x.moveTo(sx(u), sy(v)))); x.closePath(); x.fill(); x.lineWidth = 1; x.stroke(); }
      else if (sh[0] === 'circle') { x.arc(sx(sh[1]), sy(sh[2]), sh[3] * W, 0, 6.283); x.fill(); x.lineWidth = 1; x.stroke(); }
      else if (sh[0] === 'ellipse') { x.ellipse(sx(sh[1]), sy(sh[2]), sh[3] * W, sh[4] * W, 0, 0, 6.283); x.fill(); x.lineWidth = 1; x.stroke(); }
      else if (sh[0] === 'line') { sh[1].forEach(([u, v], i) => (i ? x.lineTo(sx(u), sy(v)) : x.moveTo(sx(u), sy(v)))); x.lineWidth = Math.max(1, sh[2] * W); x.strokeStyle = 'rgba(' + T5.mid + ',0.45)'; x.stroke(); x.strokeStyle = 'rgba(' + T5.hi + ',0.6)'; } });
    g.save(); g.globalAlpha = 0.55 * a; g.imageSmoothingEnabled = false; g.globalCompositeOperation = 'lighter'; const X0 = cn.cx - cn.S / 2 + ox, Y0 = cn.cy - cn.S * 0.55 / 2 + oy - padY * PX; g.drawImage(figCv, Math.round(X0), Math.round(Y0), W * PX, H * PX); g.restore(); }   /* drawn small, then scaled up: pixel art */
  const TN = (key) => TINT[key] || { hi: '235,242,255', mid: '160,190,255', lo: '120,150,255', hex: '#cfe0ff' };
  const COMBO = { orion: ['hunt'], scorpius: ['sting', 'venom'], cassiopeia: ['throne', 'shatter'], leo: ['charge', 'roar'] };
  let pickI = 0; try { pickI = Math.max(0, Math.min(ORDER.length - 1, +localStorage.getItem('v4_consPick') || 0)); } catch (e) { /* */ }
  const pickCons = () => ORDER[pickI];   /* (Caleb) the scroll wheel picks while you hold right click; it remembers your last one */
  let ON_PICK = null; const setPick = (i) => { if (i === pickI) return; pickI = i; try { localStorage.setItem('v4_consPick', pickI); } catch (er) { /* */ } snd('tick', 0.5); if (ON_PICK) ON_PICK(); };
  const WHEEL_ON = false;   /* (Caleb 2026-12-21) the constellation wheel is scratched: not shown, and scrolling works as normal again */
  window.addEventListener('wheel', (e) => { if (!WHEEL_ON || !holding() || !(RW.game && RW.game.playing) || (RW.ui && RW.ui.blocking && RW.ui.blocking())) return; e.preventDefault(); e.stopPropagation(); setPick((pickI + (e.deltaY > 0 ? 1 : ORDER.length - 1)) % ORDER.length); }, { capture: true, passive: false });   /* (Caleb) with the bow out, the scroll wheel picks the constellation (number keys still change the hotbar) */
  const consCd = () => 30;   /* (Caleb 2026-12-21 20:25) "30 seconds, but much stronger" (it was 15) */
  const CHARGE = 6;   /* (this site, Caleb 2026-12-21 20:25) "slower and more dramatic": it was 3 */     /* (Caleb) 3 s to full; let go early for a weaker one */
  const starR = (m) => Math.max(0.7, 2.6 - m * 0.45);   // brighter stars are bigger
  // a time warp for slow motion: every animation frame is told a slower clock for a moment
  let warp = { scale: 1, until: 0, v: null, last: null };
  if (!window.__v4warp) { window.__v4warp = true; const rAF = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (cb) => rAF((rt) => { if (warp.last == null) { warp.last = rt; warp.v = rt; } const sc = performance.now() < warp.until ? warp.scale : 1; warp.v += (rt - warp.last) * sc; warp.last = rt; cb(warp.v); }); }
  RW.v4consDbg = () => CONS.map((cn) => [cn.key, cn.st, Math.round(cn.x), Math.round(cn.y), Math.round(cn.tx), Math.round(cn.ty)]);
  RW.v4slow = (scale, secs) => { warp.scale = scale; warp.until = performance.now() + secs * 1000; };
  let dim = 0, dimHold = 0;
  let chargeK = 0;
  // a choir that rises while you charge: a few detuned voices through 'aah' formants, pitch and loudness rising with the charge
  let CH = null;
  function choir(k) { try { if (!AU || !AU.ctx || AU.muted) return; const C = AU.ctx, t = C.currentTime, out = (RW.v4heavy && RW.v4heavy.bus()) || AU.sfxGain || AU.master;
      if (k < 0) { if (CH) { CH.g.gain.cancelScheduledValues(t); CH.g.gain.setValueAtTime(CH.g.gain.value, t); CH.g.gain.linearRampToValueAtTime(0, t + 0.25); const o = CH.os; setTimeout(() => o.forEach((x) => { try { x.stop(); } catch (e) { /* */ } }), 400); CH = null; } return; }
      if (!CH) { const g = C.createGain(); g.gain.value = 0; const f1 = C.createBiquadFilter(), f2 = C.createBiquadFilter(); f1.type = f2.type = 'bandpass'; f1.frequency.value = 750; f2.frequency.value = 1150; f1.Q.value = f2.Q.value = 4;
        const mix = C.createGain(); mix.gain.value = 0.5; mix.connect(f1); mix.connect(f2); f1.connect(g); f2.connect(g); g.connect(out);
        const os = [0, 7, 12, 16, 19].map((st, i) => { const o = C.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 110 * Math.pow(2, st / 12); o.detune.value = (i - 2) * 6; const l = C.createOscillator(), lg = C.createGain(); l.frequency.value = 5 + i * 0.3; lg.gain.value = 6; l.connect(lg); lg.connect(o.detune); o.connect(mix); o.start(t); l.start(t); return o; });
        CH = { g, os, base: os.map((o) => o.frequency.value) }; }
      CH.g.gain.setTargetAtTime(0.02 + k * 0.11, t, 0.08); CH.os.forEach((o, i) => o.frequency.setTargetAtTime(CH.base[i] * (1 + k * 0.5), t, 0.1)); } catch (e) { /* */ } }
  let cine = 0, cineHold = 0, shock = null;   /* letterbox bars, the screen-wide shockwave */
  // (Caleb 00:47) v5: the constellation stays in the sky at the top middle of the screen, half the screen wide, with a faint
  // picture of what it is behind it. Every star at once sends a falling star streaking down (one huge strike), then its
  // own grand attack, then all the beams merge into one giant beam onto the target. About 3 s.
  const FALLS = [], CLOUDS = [], SPIKES = [];
  function throwCons(key, k) { try { RW.v4fight && RW.v4fight.now(); } catch (e) { /* */ } const ar = RW.v4ammo ? RW.v4ammo.take() : {}; if (!ar) return; const C = SKY[key], c = pc(), m = RW.mouseWorld ? RW.mouseWorld() : { x: c.x + (P.face || 1) * 300, y: c.y };
    let gy = m.y; for (let n = 0; n < 40 && !WD.solid(Math.floor(m.x / TS), Math.floor(gy / TS)); n++) gy += TS; gy = Math.floor(gy / TS) * TS;
    const crackPts = Array.from({ length: 11 }, (_, i) => [0.12 + i * 0.076 + (Math.random() - 0.5) * 0.02, 0.07 + (Math.random() - 0.5) * 0.06]);
    const cn = { key, C, pow: 0.25 + 0.75 * k, k, tx: m.x, ty: m.y, gy, t: 0, st: 'sky', crack: 0, crackPts, shards: [], fade: 0, later: [], pts: C.st.map(([sx, sy, mg]) => ({ sx, sy, m: mg, r: starR(mg) * (1.5 + k), x: 0, y: 0, tw: Math.random() * 6, bt: -1 })) };
    skyPlace(cn); CONS.push(cn); effect(cn);
    dimHold = 4.5; cineHold = 4; snd('twang'); snd('rumbleUp', 0.6); RW.fx.shake && RW.fx.shake(2 + k * 2, 0.2); }
  function skyPlace(cn) { const v = RW.view || { w: 800, h: 450 }, cam = RW.cam || { x: 0, y: 0 }, S = v.w * 0.5, cx = cam.x + v.w / 2, cy = cam.y + v.h * 0.24; cn.S = S; cn.cx = cx; cn.cy = cy;
    cn.pts.forEach((q) => { q.x = cx + (q.sx - 0.5) * S; q.y = cy + (q.sy - 0.5) * S * 0.55; }); }   /* always at the top middle of the screen */
  function fall(cn, q, x, y, d, fn) { FALLS.push({ key: cn.key, x0: q.x, y0: q.y, x1: x, y1: y, t: 0, d: d || 0.35, fn, q }); }
  const onScreen = () => { const v = RW.view || { w: 800, h: 450 }, cam = RW.cam || { x: 0, y: 0 }; return foes().filter((f) => { const q = ctr(f); return q.x > cam.x - 40 && q.x < cam.x + v.w + 40 && q.y > cam.y - 40 && q.y < cam.y + v.h + 40; }); };
  // ---------------- (Caleb 01:06) the star bow: hold right click and the hero draws and slowly lets shooting stars go
  // into the sky, one for every star of a huge copy of his bow, which builds up behind him at his bow's angle. When it is
  // whole it thrums. Let go: it draws back with a random constellation as its arrow, arrow-sized, which pierces
  // everything in line and explodes huge. Then the star bow breaks into falling stars that hurt what they land on.
  const SBP = (() => { const o = [], n = [];
    for (let i = 0; i <= 10; i++) { const v = i / 5 - 1; o.push([0.56 * Math.pow(1 - v * v, 0.8), v]); }
    for (let i = 0; i <= 8; i++) { const v = i / 4 - 1; n.push([0.33 * Math.pow(1 - v * v, 0.8) + 0.06, v * 0.84]); }
    const all = o.concat(n, [[0.47, 0]]); return { all, nO: o.length, nI: n.length, order: all.map((q, i) => i).sort((a2, b2) => Math.abs(all[b2][1]) - Math.abs(all[a2][1])) }; })();
  const SBN = SBP.all.length; let SB = null, sbSpark = 0, sbDust = 0; const SBSHOT = [], SBDRIFT = [];
  const sbGlass = Array.from({ length: 60 }, (_, i) => { const h = (k) => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }; return { v: h(1) * 1.7 - 0.85, f: h(2), tw: h(3) * 6 }; });
  function sbGeo() { const v = RW.view || { w: 800, h: 450 }, c = pc(), a = SB && SB.ang != null ? SB.ang : aim(), H2 = v.h * 0.42, ca = Math.cos(a), sa = Math.sin(a), hx = c.x + ca * 17, hy = c.y + sa * 17, cx = hx - ca * H2 * 0.47, cy = hy - sa * H2 * 0.47;   /* (Caleb 01:3x) you hold it: its grip and gem are in your hand */   /* (Caleb) behind the hero, centred on him, far bigger than the bow he holds */
    return { a, H2, cx, cy, at: (f, vv) => ({ x: cx + ca * f * H2 - sa * vv * H2, y: cy + sa * f * H2 + ca * vv * H2 }) }; }
  function sbCharge(k) { if (RW.v4sb) { SB = RW.v4sb.charge(SB, k); try { RW.v4heavy && RW.v4heavy.L.choirOn(k); } catch (e) { /* */ } return; } /* (this site, Caleb 2026-12-21) the rebuilt star bow lives in v4starbow.js */ if (!SB) SB = { t: 0, lit: new Set(), fly: [], n: 0, whole: false, key: ORDER[Math.floor(Math.random() * ORDER.length)] };
    try { RW.v4heavy && RW.v4heavy.L.choirOn(k); } catch (e) { /* */ }   /* (Caleb) a dark choir rising as you charge */
    while (SB.n < SBN && k >= (SB.n / SBN) * 0.9) { const i = SBP.order[SB.n++], G = sbGeo(), c = pc(); { const v = RW.view || { w: 800, h: 450 }, cm = RW.cam || { x: c.x - 400, y: c.y - 225 }, side = Math.floor(Math.random() * 4), u = Math.random(); const ex = side === 0 ? cm.x - 20 : side === 1 ? cm.x + v.w + 20 : cm.x + u * v.w, ey = side === 2 ? cm.y - 20 : side === 3 ? cm.y + v.h + 20 : cm.y + u * v.h;   /* (Caleb 16:2x) stars swirl in from the edges of the screen */
      SB.fly.push({ i, t: 0, d: 0.75, x0: ex, y0: ey, sw: (Math.random() < 0.5 ? -1 : 1) * (0.6 + Math.random() * 0.6) }); } snd('twang'); } }
  function sbRelease(k) { try { RW.v4heavy && RW.v4heavy.L.choirOff(); } catch (e) { /* */ } if (!SB) return; if (RW.v4sb) { RW.v4sb.release(SB, k); return; } SB.fly.forEach((f) => SB.lit.add(f.i)); SB.fly = []; SBP.order.forEach((i) => SB.lit.add(i)); SB.ang = SB.ang != null ? SB.ang : aim(); SB.pow = 0.25 + 0.75 * k; SB.pull = 0; SB.st = 'pull'; SB.pt = 0;
    if (!SB.whole) { SB.whole = true; snd('thrum', 1.4); } }
  function sbStep(dt) { if (!SB) return; if (RW.v4sb) { if (RW.v4sb.step(SB, dt, holding() && rHold > 0)) sbBreak(); return; } SB.t += dt;
    for (let j = SB.fly.length - 1; j >= 0; j--) { const f = SB.fly[j]; f.t += dt; if (f.t >= f.d) { SB.lit.add(f.i); SB.fly.splice(j, 1); const G = sbGeo(), q = G.at(...SBP.all[f.i]); spark(q.x, q.y, 6, 70, 0.35); chime(SB.lit.size); } }
    if (!SB.whole && SB.lit.size >= SBN) { SB.whole = true; snd('thrum', 2.2); RW.fx.shake && RW.fx.shake(2, 0.3); const G = sbGeo(); RW.fx.ring && RW.fx.ring(G.cx, G.cy, '#cfe0ff', G.H2 * 0.9, 0.5, 2); }
    if (SB.st === 'pull') { SB.pt += dt; SB.pull = Math.min(1, SB.pt / 0.35); if (SB.pt >= 0.12 && !SB.shot) { SB.shot = true; sbShoot(); } if (SB.pt >= 0.6) { SB.st = 'gone'; sbBreak(); } }
    else if (!SB.st && !(holding() && rHold > 0)) { sbBreak(); } }
  function sbShoot() { const G = sbGeo(), a = G.a, c0 = pc(), o = { x: c0.x + Math.cos(a) * 20, y: c0.y + Math.sin(a) * 20 },   /* leaves from your bow, not from inside the rock behind you */ D = SHOT_DMG * 2 * POWER * SB.pow * SBK; snd('deep', 0.5); snd('whoosh', 0); RW.fx.shake && RW.fx.shake(4, 0.25); RW.fx.flash && RW.fx.flash('#ffffff', 0.25);
    SBSHOT.push({ key: SB.key, x: o.x, y: o.y, vx: Math.cos(a) * 420, vy: Math.sin(a) * 420,   /* (Caleb) slower so you can see it */ t: 0, hit: new Set(), D, k: SB.pow, tr: [], st: 'fly' }); }
  function sbBreak() { try { RW.v4heavy && RW.v4heavy.L.choirOff(); } catch (e) { /* */ } if (!SB) return; if (RW.v4sb) { RW.v4sb.broke(SB); SB = null; return; } const G = sbGeo(), D = SHOT_DMG * 2 * POWER * (SB.pow || 0.3) * 0.35 * SBK;   /* (Caleb: A) it breaks into falling stars that hurt what they land on */
    [...SB.lit].forEach((i, n) => { const q = G.at(...SBP.all[i]); STARS.push({ x: q.x, y0: q.y, ty: pc().y + 4 * TS, vx: (Math.random() - 0.5) * 80, wait: n * 0.025, dmg: Math.round(D), t: 0, sb: true }); });
    if (SB.lit.size) snd('shatter'); SB = null; }
  function sbStepShots(dt) { if (RW.v4sb) RW.v4sb.stepAll(dt); for (let i = SBSHOT.length - 1; i >= 0; i--) { const s2 = SBSHOT[i]; s2.t += dt;
      if (s2.st === 'fly') { const n = 6; for (let k = 0; k < n && s2.st === 'fly'; k++) { s2.x += s2.vx * dt / n; s2.y += s2.vy * dt / n; s2.tr.push([s2.x, s2.y]); if (s2.tr.length > 26) s2.tr.shift();
          foes().forEach((e) => { if (!s2.hit.has(e) && inBox(e, s2.x, s2.y, 8)) { s2.hit.add(e); hurt(e, s2.D, 4); spark(s2.x, s2.y, 14, 220, 0.45); snd('thump', 0.3); } });   /* it pierces everything in line */
          if (WD.solid(Math.floor(s2.x / TS), Math.floor(s2.y / TS)) || s2.t > 2.2) { s2.st = 'boom'; s2.bt = 0; sbBoom(s2); } } }
      else { s2.bt += dt; if (s2.bt > 1.3) SBSHOT.splice(i, 1); } } }
  function sbBoom(s2) { const x = s2.x, y = s2.y, D = s2.D; snd('deep', 1); try { const H = RW.v4heavy; if (H && AU && AU.ctx && !AU.muted && AU.noiseBuf) H.L.worldEnd(AU.ctx, AU.ctx.currentTime, H.out(), 1.2); } catch (e) { /* */ }   /* (Caleb 12:47) the world-ending one */ [[260, 0.4], [600, 0.2], [1100, 0.1]].forEach(([ms, vv]) => setTimeout(() => snd('deep', vv), ms)); snd('shatter'); RW.v4slow && RW.v4slow(0.5, 0.25);
    RW.fx.flash && RW.fx.flash('#ffffff', 0.45); RW.fx.shake && RW.fx.shake(10 + s2.k * 6, 0.6); spark(x, y, 70, 420, 0.8); RW.fx.ring && (RW.fx.ring(x, y, '#ffffff', 9 * TS, 0.5, 4), RW.fx.ring(x, y, TN(s2.key).hex, 14 * TS, 0.8, 3));
    foes().forEach((f) => { const q = ctr(f, x, y), dd = Math.hypot(q.x - x, q.y - y); if (dd < 6 * TS + (q.r || 0)) hurt(f, D * 3, 12); else if (dd < 13 * TS) hurt(f, D, 6); });   /* explodes huge */
    if (RW.v4ripple) RW.v4ripple(x, y, { r: 14 * TS, d: 0.8, dust: true, rocks: true, bend: true, push: true, power: 700 }); if (RW.fx.light) RW.fx.light(x, y, 1, 1, 1.6); }
  // the drawing, in world space (called from the overlay with its star() and tint)
  function mkStar(g) { let ST = TN(''); const star = (x, y, r, a, tw) => { const R = r * (2.4 + tw * 0.8), gr = g.createRadialGradient(x, y, 0, x, y, R * 2.2); gr.addColorStop(0, 'rgba(' + ST.hi + ',' + 0.6 * a + ')'); gr.addColorStop(0.35, 'rgba(' + ST.mid + ',' + 0.3 * a + ')'); gr.addColorStop(1, 'rgba(' + ST.lo + ',0)'); g.fillStyle = gr; g.fillRect(x - R * 2.2, y - R * 2.2, R * 4.4, R * 4.4); g.fillStyle = 'rgba(255,255,255,' + a + ')'; const k = Math.max(1, Math.round(r)); g.fillRect(Math.round(x) - k, Math.round(y), k * 2 + 1, 1); g.fillRect(Math.round(x), Math.round(y) - k, 1, k * 2 + 1); };
    return { star, setST: (v) => { ST = v; } }; }
  // (Caleb 16:2x) a soft chime as each star finds its place, climbing a minor scale, so the build sounds like the sky filling
  function chime(n) { try { const AU = RW.audio; if (!AU || !AU.ctx || AU.muted) return; const C = AU.ctx, t = C.currentTime, sc = [0, 3, 5, 7, 10], f = 392 * Math.pow(2, (sc[n % 5] + 12 * Math.floor(n / 5)) / 12 * 0.5);
    [1, 2.01].forEach((m, i) => { const o = C.createOscillator(), gg = C.createGain(); o.type = 'sine'; o.frequency.value = f * m; gg.gain.setValueAtTime(0.0001, t); gg.gain.linearRampToValueAtTime(i ? 0.02 : 0.05, t + 0.005); gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.9); o.connect(gg); gg.connect(AU.sfxGain || AU.master); o.start(t); o.stop(t + 0.95); }); } catch (e) { /* only a sound */ } }
  const SBNIGHT = Array.from({ length: 140 }, (_, i) => { const h = (k) => { const v = Math.sin((i + 7) * 91.17 + k * 13.7) * 43758.5453; return v - Math.floor(v); }; return { x: h(1), y: h(2), r: h(3) < 0.85 ? 1 : 2, tw: h(4) * 6, c: h(5) < 0.7 ? '255,255,255' : h(5) < 0.85 ? '190,210,255' : '255,220,190' }; });
  function sbDraw(g, ox, oy, tnow, star, setST, part) {
    if (RW.v4sb) { RW.v4sb.draw(SB, g, ox, oy, tnow, part); return; }
    if (SB && part !== 'front') { const v = RW.view || { w: 800, h: 450 }, cm = RW.cam || { x: -ox, y: -oy }, k = Math.min(1, SB.lit.size / SBN + SB.fly.length * 0.01);   /* (Caleb 16:2x) the screen darkens to a night sky as it builds */
      g.save(); g.globalAlpha = 0.55 * k; g.fillStyle = '#04061a'; g.fillRect(cm.x + ox, cm.y + oy, v.w, v.h); g.globalCompositeOperation = 'lighter';
      SBNIGHT.forEach((q, i) => { if (i / SBNIGHT.length > k * 1.2) return; const a = (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(tnow * 2.4 + q.tw))) * k; g.globalAlpha = 1; g.fillStyle = 'rgba(' + q.c + ',' + a + ')'; g.fillRect(Math.round(cm.x + ox + q.x * v.w), Math.round(cm.y + oy + q.y * v.h * 0.8), q.r, q.r); });
      g.restore();
      // constellation lines drawn star to star as they light
      const G0 = sbGeo(), P0 = SBP.all.map(([f, vv]) => G0.at(f, vv)); g.save(); g.globalCompositeOperation = 'lighter'; g.lineWidth = 1.2;
      const seg = (a2, b2) => { if (!SB.lit.has(a2) || !SB.lit.has(b2)) return; g.strokeStyle = 'rgba(200,220,255,' + (0.45 + 0.2 * Math.sin(tnow * 3 + a2)) + ')'; g.beginPath(); g.moveTo(P0[a2].x + ox, P0[a2].y + oy); g.lineTo(P0[b2].x + ox, P0[b2].y + oy); g.stroke(); };
      for (let i = 0; i + 1 < SBP.nO; i++) seg(i, i + 1); for (let i = 0; i + 1 < SBP.nI; i++) seg(SBP.nO + i, SBP.nO + i + 1); seg(0, SBP.nO); seg(SBP.nO - 1, SBP.nO + SBP.nI - 1); seg(5, SBN - 1); seg(SBP.nO + 4, SBN - 1);
      g.restore(); }
    if (SB && part !== 'front') { const G = sbGeo(), lit = SB.lit, full = lit.size / SBN, P2 = SBP.all.map(([f, vv]) => G.at(f, vv)), gem = P2[SBN - 1]; setST(TN('')); g.save(); g.globalCompositeOperation = 'lighter';
      // light rays behind it, slowly turning
      if (full > 0.2) for (let i = 0; i < 10; i++) { const an = tnow * 0.25 + i * 0.628, L = G.H2 * (1.3 + 0.25 * Math.sin(tnow * 2 + i)), w = 0.07, gr = g.createRadialGradient(gem.x + ox, gem.y + oy, 0, gem.x + ox, gem.y + oy, L); gr.addColorStop(0, 'rgba(200,220,255,' + 0.18 * full + ')'); gr.addColorStop(1, 'rgba(160,190,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(gem.x + ox, gem.y + oy); g.arc(gem.x + ox, gem.y + oy, L, an - w, an + w); g.closePath(); g.fill(); }
      { const gr = g.createRadialGradient(G.cx + ox, G.cy + oy, 0, G.cx + ox, G.cy + oy, G.H2 * 1.2); gr.addColorStop(0, 'rgba(60,80,170,' + 0.35 * full + ')'); gr.addColorStop(1, 'rgba(30,40,110,0)'); g.fillStyle = gr; g.fillRect(G.cx + ox - G.H2 * 1.2, G.cy + oy - G.H2 * 1.2, G.H2 * 2.4, G.H2 * 2.4); }
      g.globalCompositeOperation = 'source-over';
      // glass wings filled with night sky
      if (full > 0.3) { const wa = Math.min(1, (full - 0.3) / 0.7); [1, -1].forEach((side) => { const o = [], n = []; for (let i = 0; i < SBP.nO; i++) if ((i / 5 - 1) * side >= -0.001) o.push(P2[i]); for (let i = 0; i < SBP.nI; i++) if ((i / 4 - 1) * side >= -0.001) n.push(P2[SBP.nO + i]);
          g.beginPath(); o.concat(n.reverse()).forEach((q, k) => (k ? g.lineTo(q.x + ox, q.y + oy) : g.moveTo(q.x + ox, q.y + oy))); g.closePath(); const gr = g.createLinearGradient(G.cx + ox, G.cy + oy - G.H2, G.cx + ox, G.cy + oy + G.H2); gr.addColorStop(0, 'rgba(40,56,140,' + 0.8 * wa + ')'); gr.addColorStop(0.5, 'rgba(80,56,170,' + 0.8 * wa + ')'); gr.addColorStop(1, 'rgba(36,52,130,' + 0.8 * wa + ')'); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(200,220,255,' + 0.7 * wa + ')'; g.lineWidth = 1.5; g.stroke(); });
        g.globalCompositeOperation = 'lighter'; for (let b2 = 0; b2 < 3; b2++) { const ph = ((tnow * 0.35 + b2 / 3) % 1) * 2.4 - 1.2; for (let k = -6; k <= 6; k++) { const vv = ph + k * 0.012, q = G.at(0.1 + 0.36 * Math.pow(Math.max(0, 1 - vv * vv), 0.8), vv), q2 = G.at(0.08, vv); if (Math.abs(vv) > 0.95) continue; g.strokeStyle = 'rgba(190,170,255,' + 0.05 * wa * (1 - Math.abs(k) / 7) + ')'; g.lineWidth = 2; g.beginPath(); g.moveTo(q2.x + ox, q2.y + oy); g.lineTo(q.x + ox, q.y + oy); g.stroke(); } }   /* (Caleb: more detail) slow bands of light moving through the glass */
        { const gp = (q) => G.at(0.08 + q.f * 0.42 * Math.pow(1 - q.v * q.v, 0.8), q.v); g.lineWidth = 1; for (let i = 0; i + 1 < sbGlass.length; i += 1) { if (i % 4 === 3) continue; const A1 = gp(sbGlass[i]), A2 = gp(sbGlass[i + 1]); if (Math.hypot(A2.x - A1.x, A2.y - A1.y) > G.H2 * 0.22) continue; g.strokeStyle = 'rgba(170,190,255,' + 0.22 * wa * (0.6 + 0.4 * Math.sin(tnow * 2 + i)) + ')'; g.beginPath(); g.moveTo(A1.x + ox, A1.y + oy); g.lineTo(A2.x + ox, A2.y + oy); g.stroke(); } }   /* (Caleb: more detail) little constellations etched in the glass */
        for (let w2 = 0; w2 < 2; w2++) { g.strokeStyle = 'rgba(220,200,255,' + (0.3 - w2 * 0.12) * wa + ')'; g.lineWidth = 1; g.beginPath(); for (let k = 0; k <= 40; k++) { const vv = -0.92 + k / 40 * 1.84, q = G.at((0.5 - w2 * 0.1) * Math.pow(1 - vv * vv, 0.8) + 0.04 * Math.sin(vv * 18 + tnow * 1.5 + w2), vv); k ? g.lineTo(q.x + ox, q.y + oy) : g.moveTo(q.x + ox, q.y + oy); } g.stroke(); }   /* filigree running along each wing */
        for (let k = 0; k < 2; k++) { const vv = Math.sin(tnow * 0.3 + k * 3) * 0.6, q = G.at(0.28, vv), R2 = G.H2 * 0.18, gr = g.createRadialGradient(q.x + ox, q.y + oy, 0, q.x + ox, q.y + oy, R2); gr.addColorStop(0, 'rgba(' + (k ? '200,120,255' : '120,170,255') + ',' + 0.16 * wa + ')'); gr.addColorStop(1, 'rgba(80,60,200,0)'); g.fillStyle = gr; g.fillRect(q.x + ox - R2, q.y + oy - R2, R2 * 2, R2 * 2); }   /* a slow nebula drifting inside */
        sbGlass.forEach((q) => { const p = G.at(0.08 + q.f * 0.42 * Math.pow(1 - q.v * q.v, 0.8), q.v); g.globalAlpha = wa * (0.5 + 0.5 * Math.sin(tnow * 3 + q.tw)); g.fillStyle = '#ffffff'; g.fillRect(Math.round(p.x + ox), Math.round(p.y + oy), 1, 1); }); g.globalAlpha = 1; }
      g.globalCompositeOperation = 'lighter';
      // star lines along each edge, then the stars
      g.lineWidth = 2.5; [[0, SBP.nO], [SBP.nO, SBP.nI]].forEach(([n0, nn]) => { for (let i = 0; i < nn - 1; i++) if (lit.has(n0 + i) && lit.has(n0 + i + 1)) { g.strokeStyle = 'rgba(170,200,255,' + (0.5 + 0.3 * Math.sin(tnow * 6 + i)) + ')'; g.beginPath(); g.moveTo(P2[n0 + i].x + ox, P2[n0 + i].y + oy); g.lineTo(P2[n0 + i + 1].x + ox, P2[n0 + i + 1].y + oy); g.stroke(); } });
      P2.forEach((q, i) => { if (!lit.has(i) || i === SBN - 1) return; star(q.x + ox, q.y + oy, i === 0 || i === SBP.nO - 1 ? 3.4 : 2.2, 1, 0.5 + 0.5 * Math.sin(tnow * 5 + i)); });
      // (Caleb: more detail) crystal spikes of light along the outer edge, like your bow's fins, and silver hooks at the tips
      for (let i = 1; i < SBP.nO - 1; i++) { if (!lit.has(i)) continue; const [f, vv] = SBP.all[i], b = G.at(f, vv), L2 = (i % 2 ? 0.2 : 0.13) + 0.03 * Math.sin(tnow * 3 + i), t2 = G.at(f + L2, vv * 1.08), w1 = G.at(f, vv - 0.06), w2 = G.at(f, vv + 0.06), mid = G.at(f + L2 * 0.45, vv * 1.03);   /* (Caleb: more detail) alternating long and short crystals */ g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(120,150,230,0.9)'; g.beginPath(); g.moveTo(w1.x + ox, w1.y + oy); g.lineTo(t2.x + ox, t2.y + oy); g.lineTo(mid.x + ox, mid.y + oy); g.closePath(); g.fill(); g.fillStyle = 'rgba(210,228,255,0.95)'; g.beginPath(); g.moveTo(w2.x + ox, w2.y + oy); g.lineTo(t2.x + ox, t2.y + oy); g.lineTo(mid.x + ox, mid.y + oy); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,255,255,' + (0.6 + 0.4 * Math.sin(tnow * 4 + i)) + ')'; g.lineWidth = 1; g.beginPath(); g.moveTo(mid.x + ox, mid.y + oy); g.lineTo(t2.x + ox, t2.y + oy); g.stroke(); g.globalCompositeOperation = 'lighter';   /* faceted: a dark side, a light side, a bright ridge */ g.fillStyle = 'rgba(190,215,255,' + 0.25 * (0.55 + 0.25 * Math.sin(tnow * 4 + i)) + ')'; g.beginPath(); g.moveTo(w1.x + ox, w1.y + oy); g.lineTo(t2.x + ox, t2.y + oy); g.lineTo(w2.x + ox, w2.y + oy); g.closePath(); g.fill(); star(t2.x + ox, t2.y + oy, 1, 0.8, 1); }
      [[0, -1], [SBP.nO - 1, 1]].forEach(([i, sd]) => { if (!lit.has(i)) return; const q = P2[i], h1 = G.at(SBP.all[i][0] - 0.06, SBP.all[i][1] + sd * 0.06), h2 = G.at(SBP.all[i][0] - 0.12, SBP.all[i][1]); g.strokeStyle = 'rgba(230,235,255,0.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(q.x + ox, q.y + oy); g.lineTo(h1.x + ox, h1.y + oy); g.lineTo(h2.x + ox, h2.y + oy); g.stroke();
        { const tp = G.at(SBP.all[i][0] + 0.04, SBP.all[i][1] + sd * 0.1), R3 = G.H2 * 0.035; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#b8d0ff'; g.beginPath(); g.moveTo(tp.x + ox, tp.y + oy - R3 * 1.8 * sd); g.lineTo(tp.x + ox + R3, tp.y + oy); g.lineTo(tp.x + ox, tp.y + oy + R3 * sd); g.lineTo(tp.x + ox - R3, tp.y + oy); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(Math.round(tp.x + ox) - 1, Math.round(tp.y + oy - R3 * 0.6 * sd), 1, 2); g.globalCompositeOperation = 'lighter'; for (let m = 0; m < 4; m++) { const an = tnow * 1.5 + m * 1.57, sx2 = tp.x + ox + Math.cos(an) * R3 * 2.4, sy2 = tp.y + oy + Math.sin(an) * R3 * 2.4; star(sx2, sy2, 0.8, 0.8, 1); } } });   /* a teardrop crystal at each tip, with a little cluster of stars circling it */
      for (let i = 0; i < SBP.nI - 1; i++) { if (!lit.has(SBP.nO + i) || !lit.has(SBP.nO + i + 1)) continue; const A1 = P2[SBP.nO + i], A2 = P2[SBP.nO + i + 1]; for (let k = 1; k < 5; k++) { const x = A1.x + (A2.x - A1.x) * k / 5 + ox, y = A1.y + (A2.y - A1.y) * k / 5 + oy; g.globalAlpha = 0.5 + 0.5 * Math.sin(tnow * 9 + i * 5 + k); g.fillStyle = '#ffffff'; g.fillRect(Math.round(x), Math.round(y), 1, 1); } } g.globalAlpha = 1;   /* a fine chain of tiny stars on the inner rim */
      if (full > 0.6) { sbSpark = (sbSpark || 0) + 0.25; while (sbSpark > 1) { sbSpark -= 1; const i = 1 + Math.floor(Math.random() * (SBP.nO - 2)), [f, vv] = SBP.all[i], q = G.at(f + 0.18, vv * 1.08); SBDRIFT.push({ x: q.x, y: q.y, vx: Math.cos(G.a) * 20 + (Math.random() - 0.5) * 20, vy: -10 - Math.random() * 20, l: 1 }); } }   /* sparkles drifting off the spike tips */
      for (let i = SBDRIFT.length - 1; i >= 0; i--) { const q = SBDRIFT[i]; q.l -= 1 / 60; q.x += q.vx / 60; q.y += q.vy / 60; if (q.l <= 0) { SBDRIFT.splice(i, 1); continue; } g.globalAlpha = q.l; g.fillStyle = q.l > 0.6 ? '#ffffff' : '#9ab8ff'; g.fillRect(Math.round(q.x + ox), Math.round(q.y + oy), 1, 1); } g.globalAlpha = 1; if (SBDRIFT.length > 120) SBDRIFT.splice(0, SBDRIFT.length - 120);
      // (Caleb 2026-12-21: still more detail) a second, finer crescent of stars inside the wings; the twelve zodiac marks
      // along the outer edge; aurora ribbons streaming from both tips; stardust sifting down from the lower wing
      if (full > 0.4) { const fa = Math.min(1, (full - 0.4) / 0.6);
        for (let k = 0; k <= 30; k++) { const vv = -0.86 + k / 30 * 1.72, q = G.at(0.27 * Math.pow(1 - vv * vv, 0.8) + 0.1, vv); g.globalAlpha = fa * (0.45 + 0.55 * Math.sin(tnow * 6 + k * 1.3)); g.fillStyle = k % 5 ? '#b8c8ff' : '#ffffff'; g.fillRect(Math.round(q.x + ox), Math.round(q.y + oy), k % 5 ? 1 : 2, k % 5 ? 1 : 2); }
        for (let z = 0; z < 12; z++) { const vv = -0.82 + z / 11 * 1.64, q = G.at(0.56 * Math.pow(1 - vv * vv, 0.8) + 0.035, vv), lit2 = (Math.floor(tnow * 3) % 12) === z; g.globalAlpha = fa * (lit2 ? 1 : 0.55); g.fillStyle = lit2 ? '#ffe6a0' : '#cfd8ff'; const x = Math.round(q.x + ox), y = Math.round(q.y + oy);
          [[0, 0], [1, 0], [0, 1], [1, 1], [z % 2 ? -1 : 2, z % 3 ? 0 : 1], [0, z % 4 ? -1 : 2]].forEach(([dx, dy]) => g.fillRect(x + dx, y + dy, 1, 1)); }   /* the zodiac marks light one after another */
        [[0, -1], [SBP.nO - 1, 1]].forEach(([i, sd]) => { const q = P2[i]; for (let r2 = 0; r2 < 3; r2++) { g.strokeStyle = ['rgba(120,255,200,', 'rgba(150,120,255,', 'rgba(120,180,255,'][r2] + 0.22 * fa + ')'; g.lineWidth = 3 - r2 * 0.6; g.beginPath(); for (let k = 0; k <= 16; k++) { const u = k / 16, ax = q.x + ox - Math.cos(G.a) * u * G.H2 * 0.5 + Math.sin(tnow * 2 + u * 6 + r2) * 6, ay = q.y + oy + sd * u * G.H2 * 0.25 + Math.cos(tnow * 1.7 + u * 5 + r2 * 2) * 5; k ? g.lineTo(ax, ay) : g.moveTo(ax, ay); } g.stroke(); } });   /* aurora ribbons */
        sbDust = (sbDust || 0) + 0.4; while (sbDust > 1) { sbDust -= 1; const vv = 0.2 + Math.random() * 0.7, q = G.at(Math.random() * 0.45, vv); SBDRIFT.push({ x: q.x, y: q.y, vx: (Math.random() - 0.5) * 6, vy: 14 + Math.random() * 16, l: 1.4 }); }   /* stardust sifting down */
        g.globalAlpha = 1; }
      // the gem: big and glowing
      if (lit.has(SBN - 1)) { const R = G.H2 * 0.09, x = gem.x + ox, y = gem.y + oy, gr = g.createRadialGradient(x, y, 0, x, y, R * 5); gr.addColorStop(0, 'rgba(255,220,140,0.8)'); gr.addColorStop(1, 'rgba(255,160,60,0)'); g.fillStyle = gr; g.fillRect(x - R * 5, y - R * 5, R * 10, R * 10);
        g.globalCompositeOperation = 'source-over'; [[[0, -1.6], [1, 0], [0, 0], '#ffd27a'], [[1, 0], [0, 1.6], [0, 0], '#b8701c'], [[0, 1.6], [-1, 0], [0, 0], '#8a4e10'], [[-1, 0], [0, -1.6], [0, 0], '#e8a440']].forEach(([a1, b1, c1, col]) => { g.fillStyle = col; g.beginPath(); g.moveTo(x + a1[0] * R, y + a1[1] * R); g.lineTo(x + b1[0] * R, y + b1[1] * R); g.lineTo(x + c1[0] * R * 0.3, y + c1[1] * R * 0.3); g.closePath(); g.fill(); });   /* (Caleb: more detail) cut facets */ g.strokeStyle = '#fff2c8'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - R * 1.6); g.lineTo(x + R, y); g.lineTo(x, y + R * 1.6); g.lineTo(x - R, y); g.closePath(); g.stroke(); { const gl = ((tnow * 0.6) % 1.6) - 0.3; if (gl > 0 && gl < 1) { g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(Math.round(x - R + gl * R * 2), Math.round(y - R * 1.2 + gl * R * 0.6), 1, Math.round(R * 1.2)); } }   /* a glint sweeping across */ g.fillStyle = '#c07a20'; g.beginPath(); g.moveTo(x, y - R * 0.3); g.lineTo(x + R * 0.2, y); g.lineTo(x, y + R * 0.3); g.lineTo(x - R * 0.2, y); g.closePath(); g.fill(); g.fillStyle = '#ffe6a0'; g.beginPath(); g.moveTo(x, y - R * 1.6); g.lineTo(x + R * 0.5, y - R * 0.2); g.lineTo(x - R * 0.5, y - R * 0.2); g.closePath(); g.fill(); g.globalCompositeOperation = 'lighter'; }
      if (lit.has(SBN - 1)) { const R = G.H2 * 0.09, x = gem.x + ox, y = gem.y + oy; g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,210,130,' + (0.35 + 0.2 * Math.sin(tnow * 3)) + ')'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, R * 2.6, 0, 6.283); g.stroke(); const cr = R * (3.5 + Math.sin(tnow * 4)); g.fillStyle = 'rgba(255,230,170,0.6)'; g.fillRect(Math.round(x - cr), Math.round(y), Math.round(cr * 2), 1); g.fillRect(Math.round(x), Math.round(y - cr), 1, Math.round(cr * 2)); }   /* a halo ring and a cross of light */
      // stars orbiting it
      if (full > 0.5) for (let i = 0; i < 9; i++) { const an = tnow * 0.8 + i / 9 * 6.283, q = G.at(0.3 + Math.cos(an) * 0.55, Math.sin(an) * 1.05); g.globalAlpha = (full - 0.5) * 2 * (0.6 + 0.4 * Math.sin(tnow * 5 + i)); g.fillStyle = i % 2 ? '#cfe0ff' : '#ffffff'; g.fillRect(Math.round(q.x + ox) - 1, Math.round(q.y + oy), 3, 1); g.fillRect(Math.round(q.x + ox), Math.round(q.y + oy) - 1, 1, 3); } g.globalAlpha = 1;
      // the string: a chain of small stars, drawn back when it shoots, with the constellation nocked on it
      if (SB.whole) { const A1 = P2[0], A2 = P2[SBP.nO - 1], cc = pc(), drawn = { x: cc.x - Math.cos(G.a) * 4, y: cc.y - Math.sin(G.a) * 4 }, rest = G.at(0.08, 0), sn = SB.st === 'pull' ? Math.min(1, SB.pull * 3) : 0, M = { x: drawn.x + (rest.x - drawn.x) * sn, y: drawn.y + (rest.y - drawn.y) * sn };   /* drawn back to you; it snaps forward when you let go */ { g.strokeStyle = 'rgba(140,170,255,0.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(A1.x + ox, A1.y + oy); g.lineTo(M.x + ox, M.y + oy); g.lineTo(A2.x + ox, A2.y + oy); g.stroke(); g.strokeStyle = 'rgba(230,240,255,0.7)'; g.lineWidth = 1; g.stroke(); }   /* (Caleb: more detail) a glowing thread under the beads */
        const vib = sn > 0 ? Math.sin(tnow * 90) * (1 - sn) * 4 : 0, nx = -Math.sin(G.a), ny = Math.cos(G.a);   /* it hums after it snaps */
        for (let i = 0; i <= 36; i++) { const q = i / 36, u = q < 0.5 ? q / 0.5 : (q - 0.5) / 0.5, a1 = q < 0.5 ? A1 : M, b1 = q < 0.5 ? M : A2, w = Math.sin(q * Math.PI) * vib, x = a1.x + (b1.x - a1.x) * u + ox + Math.cos(G.a) * w, y = a1.y + (b1.y - a1.y) * u + oy + Math.sin(G.a) * w; g.globalAlpha = 0.65 + 0.35 * Math.sin(tnow * 8 + i * 0.7);
          if (i % 9 === 0) { star(x, y, 1.3, 1, 1); g.fillStyle = '#ffffff'; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); } else if (i % 3 === 0) { g.fillStyle = '#e8f0ff'; g.fillRect(Math.round(x) - 1, Math.round(y), 2, 2); } else { g.fillStyle = '#9ab8ff'; g.fillRect(Math.round(x), Math.round(y), 1, 1); } } g.globalAlpha = 1;   /* beads: big star beads, small beads, tiny links */
        if (sn < 1) { const tip = { x: M.x + Math.cos(G.a) * 3 * TS, y: M.y + Math.sin(G.a) * 3 * TS }; g.strokeStyle = 'rgba(' + TN(SB.key).mid + ',0.8)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(M.x + ox, M.y + oy); g.lineTo(tip.x + ox, tip.y + oy); g.stroke(); miniCons(g, SB.key, tip.x + ox, tip.y + oy, G.a, 1, tnow, star, setST); } }
      g.restore(); }
    if (SB && part !== 'back') { const G = sbGeo(), P2 = SBP.all.map(([f, vv]) => G.at(f, vv)); g.save(); g.globalCompositeOperation = 'lighter';
      // shooting stars on their way up
      SB.fly.forEach((f) => { const q = P2[f.i], u = f.t / f.d, e = 1 - (1 - u) * (1 - u), arc = Math.sin(u * Math.PI) * G.H2 * 0.35, dx0 = f.x0 - q.x, dy0 = f.y0 - q.y, rot = (f.sw || 0) * Math.PI * (1 - e), cr = Math.cos(rot), sr = Math.sin(rot), x = q.x + (dx0 * cr - dy0 * sr) * (1 - e), y = q.y + (dx0 * sr + dy0 * cr) * (1 - e) - arc * (f.sw ? 0.3 : 1);   /* swirling in */
        for (let k = 1; k <= 10; k++) { const u2 = Math.max(0, u - k * 0.025), e2 = 1 - (1 - u2) * (1 - u2), x2 = f.x0 + (q.x - f.x0) * e2, y2 = f.y0 + (q.y - f.y0) * e2 - Math.sin(u2 * Math.PI) * G.H2 * 0.35; g.globalAlpha = (1 - k / 10) * 0.8; g.fillStyle = k < 3 ? '#ffffff' : '#9ab8ff'; g.fillRect(Math.round(x2 + ox), Math.round(y2 + oy), 2, 2); }
        g.globalAlpha = 1; star(x + ox, y + oy, 1.6, 1, 1); });
      g.restore(); }
    // the shot constellation: arrow-sized in flight, huge when it explodes
    if (part !== 'back') SBSHOT.forEach((s2) => { g.save(); g.globalCompositeOperation = 'lighter'; const T3 = TN(s2.key), a = Math.atan2(s2.vy, s2.vx);
      if (s2.st === 'fly') { s2.tr.forEach(([x, y], k) => { g.globalAlpha = k / s2.tr.length * 0.7; g.fillStyle = 'rgb(' + T3.mid + ')'; g.fillRect(Math.round(x + ox), Math.round(y + oy), 2, 2); }); g.globalAlpha = 1; miniCons(g, s2.key, s2.x + ox, s2.y + oy, a, 1, tnow, star, setST); }
      else { const e = Math.min(1, s2.bt / 1.1), sc = 1 + e * 9, A = 1 - e; miniCons(g, s2.key, s2.x + ox, s2.y + oy, 0, sc, tnow, star, setST, A); const R = 14 * TS * e, gr = g.createRadialGradient(s2.x + ox, s2.y + oy, 0, s2.x + ox, s2.y + oy, Math.max(1, R)); gr.addColorStop(0, 'rgba(255,255,255,' + 0.5 * A + ')'); gr.addColorStop(0.5, 'rgba(' + T3.mid + ',' + 0.3 * A + ')'); gr.addColorStop(1, 'rgba(' + T3.lo + ',0)'); g.fillStyle = gr; g.fillRect(s2.x + ox - R, s2.y + oy - R, R * 2, R * 2); }
      g.restore(); }); }
  // a constellation drawn arrow-sized (about 3 blocks), turned to point where it flies
  function miniCons(g, key, x, y, ang, sc, tnow, star, setST, A) { const C = SKY[key], T3 = TN(key), L = 3 * TS * sc, ca = Math.cos(ang), sa = Math.sin(ang), al = A == null ? 1 : A;
    const pts = C.st.map(([sx, sy]) => { const lx = (sx - 0.5) * L, ly = (sy - 0.5) * L * 0.7; return [x + ca * lx - sa * ly, y + sa * lx + ca * ly]; }); setST(T3);
    g.strokeStyle = 'rgba(' + T3.hi + ',' + 0.8 * al + ')'; g.lineWidth = 1.2 + sc * 0.3; C.ln.forEach(([i, j]) => { g.beginPath(); g.moveTo(pts[i][0], pts[i][1]); g.lineTo(pts[j][0], pts[j][1]); g.stroke(); });
    pts.forEach(([px, py], i) => star(px, py, (0.9 + 0.25 * sc) * (1 + 0.3 * Math.sin(tnow * 9 + i)), al, 1)); }
  const FXK = { orion: 1, scorpius: 1, cassiopeia: 1, leo: 1.3 };   /* (Caleb) the four about equally strong: tuned by test */
  const POWER = 5;
  // (Caleb 2026-12-21 16:2x) the held right click was doing 200k+ damage a second: "much much much weaker". About a twelfth,
  // and no more than 8 of its falling stars can hit the same enemy within 2 s.
  const SBK = 0.6;   /* (Caleb 2026-12-21) cut to 0.08, then "right click should be stronger" (0.2), then "30 seconds, but much stronger" (three times that) */
  function sbCap(e) { const now = performance.now(); if (!e.__v4sbT || now - e.__v4sbT > 2000) { e.__v4sbT = now; e.__v4sbN = 0; } e.__v4sbN++; return e.__v4sbN > 8; }   /* (Caleb 23:25) five times stronger than before */
  let D = SHOT_DMG * 2;
  // stunned or frozen enemies skip their turn (the shield file uses the same one; only wrapped once)
  { const bUE = E.updateEnemies; if (bUE && !E.__v4stunWrap) { E.__v4stunWrap = 1; E.updateEnemies = function (dt) { const L = E.enemies || [], out = []; for (let i = L.length - 1; i >= 0; i--) { const e = L[i]; if (e && e.__stun > 0 && !e.dead) { e.__stun -= dt || 0.016; e.vx = 0; out.push(e); L.splice(i, 1); } }
      try { return bUE.apply(this, arguments); } finally { out.forEach((e) => { if (!L.includes(e)) L.push(e); }); } }; } }
  function effect(cn) { D = cn.D = SHOT_DMG * 2 * POWER * cn.pow * (FXK[cn.key] || 1); const at = (t, fn) => cn.later.push({ t, fn }), N = cn.pts.length, T2 = TN(cn.key), hit = (x, y, r, dmg, kb, also) => foes().forEach((f) => { const q = ctr(f, x, y); if (Math.hypot(q.x - x, q.y - y) < r + (q.r || 0)) { hurt(f, dmg, kb || 2); if (also) also(f, q); } });
    const boom = (x, y, big) => { spark(x, y, big ? 40 : 18, big ? 320 : 200, 0.5); RW.fx.ring && RW.fx.ring(x, y, T2.hex, (big ? 4 : 2) * TS, 0.4, 2); if (RW.fx.light) RW.fx.light(x, y, 1, 1, 1); };
    const spot = (i) => { const near = onScreen().sort((a, b) => Math.hypot(ctr(a, cn.tx, cn.ty).x - cn.tx, ctr(a, cn.tx, cn.ty).y - cn.ty) - Math.hypot(ctr(b, cn.tx, cn.ty).x - cn.tx, ctr(b, cn.tx, cn.ty).y - cn.ty)); return near.length ? ctr(near[i % near.length]) : { x: cn.tx + (i - N / 2) * 1.5 * TS, y: cn.gy - 4 }; };
    // the one huge strike: every star at once (Caleb), falling stars streaking down
    at(0.55, () => { snd('whistle'); snd('deep', 0.6); RW.fx.shake && RW.fx.shake(5, 0.3); cn.pts.forEach((q) => (q.bt = 0));
      if (cn.key === 'orion') cn.pts.forEach((q, i) => { const p = spot(i); fall(cn, q, p.x, p.y, 0.35, () => { boom(p.x, p.y); hit(p.x, p.y, 2 * TS, D * 1.2, 3, (f) => { f.__omark = performance.now(); }); }); });   /* every star hunts a different enemy and marks it */
      if (cn.key === 'scorpius') { const tgt = foes().filter((f) => Math.hypot(ctr(f, cn.tx, cn.ty).x - cn.tx, ctr(f, cn.tx, cn.ty).y - cn.ty) < 30 * TS).sort((a, b) => (b.maxhp || b.hp || 0) - (a.maxhp || a.hp || 0))[0]; cn.tgt = tgt || null; const p = tgt ? ctr(tgt) : { x: cn.tx, y: cn.gy - 4 };
        cn.pts.forEach((q, i) => fall(cn, q, p.x + (Math.random() - 0.5) * 10, p.y + (Math.random() - 0.5) * 10, 0.32 + i * 0.012, () => { boom(p.x, p.y); if (tgt && !tgt.dead) hurt(tgt, D * 0.9, 2); else hit(p.x, p.y, 2 * TS, D * 0.9, 2); })); at(0.95, () => RW.fx.text && RW.fx.text(p.x, p.y - 22, 'STUNG', '#b8ff90', true)); }   /* all of them onto the strongest */
      if (cn.key === 'cassiopeia') cn.pts.forEach((q, i) => { const a = i / N * Math.PI * 2, x = cn.tx + Math.cos(a) * 6 * TS, y = cn.gy - 4; fall(cn, q, x, y, 0.35, () => { boom(x, y); }); });   /* a ring of stars around the target */
      if (cn.key === 'leo') cn.pts.forEach((q, i) => { const x = cn.tx + (i / (N - 1) - 0.5) * 24 * TS, y = cn.gy - 4; fall(cn, q, x, y, 0.3 + i * 0.04, () => { boom(x, y); hit(x, y, 2.5 * TS, D * 1.1, 10); }); }); });   /* a sweeping line, like a pounce */
    // its own grand attack
    if (cn.key === 'orion') at(1.25, () => { const marked = foes().filter((f) => f.__omark && performance.now() - f.__omark < 2000); snd('twang'); marked.forEach((f, i) => { const q = cn.pts[i % N], p = ctr(f); fall(cn, q, p.x, p.y, 0.3, () => { if (!f.dead) { hurt(f, D * 1.6, 4); RW.fx.text && RW.fx.text(p.x, p.y - 20, 'HUNTED', '#ffd890', true); } boom(p.x, p.y, true); }); }); });   /* the marked are hunted again */
    if (cn.key === 'scorpius') at(1.15, () => { const p = cn.tgt && !cn.tgt.dead ? ctr(cn.tgt) : { x: cn.tx, y: cn.gy - 8 }; CLOUDS.push({ x: p.x, y: p.y, t: 0, d: 2.2, D: cn.D * 0.18, tick: 0 }); snd('deep', 0.4); });   /* a poison nebula spreads round it */
    if (cn.key === 'cassiopeia') { at(0.95, () => { hit(cn.tx, cn.gy - TS, 11 * TS, D * 0.8, 0, (f, q) => { f.__stun = Math.max(f.__stun || 0, 2.8); RW.fx.text && RW.fx.text(q.x, q.y - 16, 'FROZEN', '#cfe0ff'); }); cn.ice = { t: 0, x: cn.tx }; snd('crack'); RW.fx.shake && RW.fx.shake(6, 0.3); });   /* everything in the ring freezes */
      at(1.6, () => { snd('shatter'); foes().forEach((f) => { const q = ctr(f, cn.tx, cn.gy); if (Math.hypot(q.x - cn.tx, q.y - cn.gy) < 12 * TS) { const fr = f.__stun > 0; hurt(f, D * (fr ? 3 : 1.5), 6); if (fr) { f.__stun = 0; RW.fx.text && RW.fx.text(q.x, q.y - 16, 'SHATTERED', '#ffffff', true); } SPIKES.push({ x: q.x, y: cn.gy, t: 0 }); spark(q.x, q.y, 24, 240, 0.5); } }); }); }   /* ice spikes erupt under each */
    if (cn.key === 'leo') at(1.3, () => { snd('boom'); snd('deep', 0.7); RW.fx.shake && RW.fx.shake(10, 0.5); if (RW.v4ripple) RW.v4ripple(cn.tx, cn.gy, { r: 14 * TS, d: 0.8, bend: true, push: true, power: 800 }); hit(cn.tx, cn.gy - TS, 14 * TS, D * 1.6, 16, (f, q) => { f.__stun = Math.max(f.__stun || 0, 1.5); }); cn.roar = { t: 0 }; });   /* a roar from the sky: everyone thrown back and stunned */
    // the finisher: all the beams merge into one giant beam
    at(2.2, () => { cn.merge = 0; snd('rumbleUp', 0.45); });
    at(2.6, () => { cn.beam = { t: 0 }; cn.column = { t: 0 }; snd('deep', 1); [[300, 0.4], [700, 0.2], [1200, 0.1]].forEach(([ms, vv]) => setTimeout(() => snd('deep', vv), ms)); RW.v4slow && RW.v4slow(0.6, 0.3); RW.fx.flash && RW.fx.flash('#ffffff', 0.4 + cn.k * 0.2); RW.fx.shake && RW.fx.shake(10 + cn.k * 6, 0.6);
      shock = { x: cn.tx, y: cn.gy, t: 0, k: cn.k }; hit(cn.tx, cn.gy - 2 * TS, 4 * TS, D * 4, 14); hit(cn.tx, cn.gy - 2 * TS, 10 * TS, D * 1, 8); if (RW.v4ripple) RW.v4ripple(cn.tx, cn.gy, { shape: 'floor', r: 160, d: 0.7, dust: true, rocks: true, bend: true, push: true, power: 600 }); });
    at(3.05, () => { cn.leaving = true; }); }
  function stepCons(dt) {
    { const w0 = rCd; rCd -= dt; if (RW.v4sb && w0 > 0 && rCd <= 0 && holding()) { const c = pc(); chime(4); chime(9); spark(c.x, c.y - 8, 18, 110, 0.5, '#cfe8ff'); } }   /* (this site) a chime and a sparkle when the giant bow is ready again */ if (RW.v4noCd && rCd > 1) rCd = 0;   /* arena: long waits cleared, click cooldowns kept */ dimHold = Math.max(0, dimHold - dt); cineHold = Math.max(0, cineHold - dt); if (shock) { shock.t += dt; if (shock.t > 0.9) shock = null; }
    const chK = rHold > 0.15 && rCd <= 0 && holding() ? Math.min(1, (rHold - 0.15) / CHARGE) : 0;   /* the screen slowly darkens as you charge */
    const dimTo = chK > 0 ? 0.25 + 0.6 * chK : (dimHold > 0 || CONS.some((cn) => cn.st !== 'done')) ? 0.78 : 0; dim += (dimTo - dim) * Math.min(1, dt * (chK > 0 ? 6 : 3));
    cine += ((cineHold > 0 ? 1 : 0) - cine) * Math.min(1, dt * 5); chargeK = chK;
    for (let i = CONS.length - 1; i >= 0; i--) { const cn = CONS[i]; cn.t += dt; skyPlace(cn);
      cn.fade = cn.leaving ? Math.max(0, cn.fade - dt * 2.2) : Math.min(1, cn.fade + dt * 3); cn.lines = Math.min(1, cn.t / 0.45) * cn.C.ln.length; cn.crack = cn.leaving ? Math.max(0, cn.crack - dt * 2) : Math.min(1, cn.crack + dt * 2.5);
      cn.later = cn.later.filter((l) => { if (cn.t >= l.t) { l.fn(); return false; } return true; });
      cn.pts.forEach((q) => { if (q.bt >= 0) q.bt += dt; }); if (cn.merge != null) cn.merge = Math.min(1, cn.merge + dt / 0.4); if (cn.beam) cn.beam.t += dt; if (cn.column) cn.column.t += dt; if (cn.ice) cn.ice.t += dt; if (cn.roar) cn.roar.t += dt;
      if (cn.leaving && cn.fade <= 0 && !cn.later.length) { CONS.splice(i, 1); continue; } }
    for (let i = FALLS.length - 1; i >= 0; i--) { const f = FALLS[i]; f.t += dt; if (f.t >= f.d) { try { f.fn && f.fn(); } catch (e) { /* */ } FALLS.splice(i, 1); } }
    for (let i = CLOUDS.length - 1; i >= 0; i--) { const c = CLOUDS[i]; c.t += dt; c.tick -= dt; if (c.tick <= 0) { c.tick = 0.2; foes().forEach((f) => { const q = ctr(f, c.x, c.y); if (Math.hypot(q.x - c.x, q.y - c.y) < 4 * TS + (q.r || 0)) { hurt(f, c.D, 0); f.poison = Math.max(f.poison || 0, 2); } }); } if (c.t > c.d) CLOUDS.splice(i, 1); }
    for (let i = SPIKES.length - 1; i >= 0; i--) { SPIKES[i].t += dt; if (SPIKES[i].t > 0.9) SPIKES.splice(i, 1); }
    for (let i = HOMERS.length - 1; i >= 0; i--) { const hm = HOMERS[i]; hm.t += dt; if (!hm.e || hm.e.dead) { const l = foes().filter((f) => Math.hypot(ctr(f, hm.x, hm.y).x - hm.x, ctr(f, hm.x, hm.y).y - hm.y) < 380).sort((f1, f2) => Math.hypot(ctr(f1, hm.x, hm.y).x - hm.x, ctr(f1, hm.x, hm.y).y - hm.y) - Math.hypot(ctr(f2, hm.x, hm.y).x - hm.x, ctr(f2, hm.x, hm.y).y - hm.y)); hm.e = l[0] || null; }
      if (hm.e) { const q = ctr(hm.e), dx = q.x - hm.x, dy = q.y - hm.y, dd = Math.hypot(dx, dy) || 1, sp = 420 + hm.t * 300, st = Math.min(1, dt * (4 + hm.t * 6)); hm.vx += (dx / dd * sp - hm.vx) * st; hm.vy += (dy / dd * sp - hm.vy) * st; } else { hm.vy += 120 * dt; }
      hm.x += hm.vx * dt; hm.y += hm.vy * dt; hm.tr.push([hm.x, hm.y]); if (hm.tr.length > 8) hm.tr.shift();
      if (hm.e && inBox(hm.e, hm.x, hm.y, 3)) { hurt(hm.e, Math.round(SHOT_DMG * 2.8 * (hm.k || 1)), 2); if (hm.boom) { const bx = hm.x, by = hm.y; foes().forEach((f) => { if (f !== hm.e && Math.hypot(ctr(f, bx, by).x - bx, ctr(f, bx, by).y - by) < 2.5 * TS) hurt(f, Math.round(SHOT_DMG * 1.4 * (hm.k || 1)), 2); }); RW.fx.ring && RW.fx.ring(bx, by, '#cfe0ff', 2.5 * TS, 0.3, 2); }   /* Orion's arrows burst into star blasts */   /* double (Caleb) */ spark(hm.x, hm.y, 12, 150, 0.4); snd('thump', 0.3); HOMERS.splice(i, 1); continue; }
      if (hm.t > 2.5 || (hm.t > 0.5 && WD.solid(Math.floor(hm.x / TS), Math.floor(hm.y / TS)))) {   /* (this site) not lost in the rock they start in */ spark(hm.x, hm.y, 6, 80, 0.3); HOMERS.splice(i, 1); } } }
  function step(dt) { stepCons(dt); try { sbStep(dt); sbStepShots(dt); } catch (e) { /* next frame */ }
    for (let i = SHOTS.length - 1; i >= 0; i--) { const s = SHOTS[i]; s.t += dt; s.tr.push([s.x, s.y]); if (s.tr.length > 6) s.tr.shift(); if (!s.sd || Math.hypot(s.x - s.sd[0], s.y - s.sd[1]) > 20) { s.sd = [s.x, s.y]; (s.cs || (s.cs = [])).push({ x: s.x + (Math.random() - 0.5) * 6, y: s.y + (Math.random() - 0.5) * 6, big: Math.random() < 0.35 }); if (s.cs.length > 15) s.cs.shift(); }   /* (Caleb) a trail of stars joined by lines */ s.vy += 120 * dt; let e = null, wall = false;
      for (let k = 0; k < 4 && !e && !wall; k++) { s.x += s.vx * dt / 4; s.y += s.vy * dt / 4; e = foes().find((f) => inBox(f, s.x, s.y, 3)); wall = WD.solid(Math.floor(s.x / TS), Math.floor(s.y / TS)); }   // (Caleb 2026-12-20) small steps, so a fast arrow can't skip past a target
      if (e || wall || s.t > 1.4) { if (e) hurt(e, SHOT_DMG, 2); spark(s.x, s.y, 6, 90, 0.3); SHOTS.splice(i, 1); } }
    for (let i = COMETS.length - 1; i >= 0; i--) { const c = COMETS[i]; c.t += dt;
      if (!c.done) { const n = 4; for (let k = 0; k < n; k++) { c.x += c.vx * dt / n; c.y += c.vy * dt / n; c.tail.push([c.x, c.y]); if (!c.sd || Math.hypot(c.x - c.sd[0], c.y - c.sd[1]) > 34) { c.sd = [c.x, c.y]; (c.cs || (c.cs = [])).push({ x: c.x + (Math.random() - 0.5) * 14, y: c.y + (Math.random() - 0.5) * 14, big: Math.random() < 0.4 }); if (c.cs.length > 14) c.cs.shift(); } c.rd = (c.rd || 0) + Math.hypot(c.vx, c.vy) * dt / n; if (c.rd > 46 && RW.v4ripple) { c.rd = 0; RW.v4ripple(c.x, c.y, { r: 12 + c.k * 10, d: 0.45, bend: false, w: 0.7 }); }   /* a trail of ripples */
          foes().forEach((e) => { if (!c.hit.has(e) && inBox(e, c.x, c.y, 6)) { c.hit.add(e); hurt(e, c.dmg, 4); rodsOn(e, c.k || 0, c.dmg, c.hit.size - 1); if (!(e.boss || E.boss === e) && !e.dead) { const sp = Math.hypot(c.vx, c.vy) || 1; e.vx = (e.vx || 0) + c.vx / sp * 380 * (0.5 + c.k); e.vy = (e.vy || 0) + c.vy / sp * 380 * (0.5 + c.k) - 120; }   /* (Caleb) the comet pushes what it pierces */ spark(c.x, c.y, 14, 200, 0.45); RW.fx.flashA = Math.max(RW.fx.flashA || 0, 0.12); RW.fx.flashC = '#cfe0ff'; } });
          if (WD.solid(Math.floor(c.x / TS), Math.floor(c.y / TS)) || c.t > 1.2) { c.done = true; c.doneT = c.t; spark(c.x, c.y, 30, 260, 0.6); RW.fx.shake && RW.fx.shake(3, 0.2); if (!c.hit.size) rainArea(c.x, c.y, c.k || 0, c.dmg);   /* (Caleb 00:51) if it pierced nothing, a set falls where it stopped */ break; } }
        if (RW.fx.light) RW.fx.light(c.x, c.y, 0.5, 0.65, 1.1); }
      while (c.tail.length > 80) c.tail.shift(); if (c.done && c.t - c.doneT > 0.7) COMETS.splice(i, 1); }
    for (let i = STARS.length - 1; i >= 0; i--) { const s = STARS[i]; if (s.wait > 0) { s.wait -= dt; continue; } if (!s.played) { s.played = true; snd('whistle'); } s.t += dt;
      if (s.y == null) s.y = s.y0; s.x += (s.vx || 0) * dt; s.y += 900 * dt; if (Math.random() < 0.25 && RW.fx.light) RW.fx.light(s.x, s.y, 0.2, 0.28, 0.6);
      const e = foes().find((f) => inBox(f, s.x, s.y, 2)), ground = WD.solid(Math.floor(s.x / TS), Math.floor(s.y / TS)) || s.y > s.ty + 30 * TS;
      if (e || ground) { if (e && !(s.sb && sbCap(e))) { hurt(e, s.dmg, 1); if (s.green) e.poison = Math.max(e.poison || 0, 3); } if (Math.random() < 0.08) snd('boom'); spark(s.x, s.y, e ? 8 : 4, 110, 0.35); if (e && RW.v4ripple && Math.random() < 0.3) RW.v4ripple(s.x, s.y, { r: 16, d: 0.3, bend: false });   /* each lands where it falls: rain, not aimed */ STARS.splice(i, 1); } }
    for (let i = RODS.length - 1; i >= 0; i--) { const r = RODS[i]; if (r.wait > 0) { r.wait -= dt; if (r.wait <= 0) snd('whistle'); continue; }
      if (r.e && !r.e.dead) { const q = ctr(r.e); r.x += (q.x + r.off - r.x) * Math.min(1, dt * 12); r.ty = q.y; }   /* it follows its enemy */
      let hit = null, ground = false; for (let k = 0; k < 6 && !hit && !ground; k++) { r.y += r.vy * dt / 6; hit = foes().find((f) => inBox(f, r.x, r.y, 4)); ground = (r.y > r.ty - 8 && WD.solid(Math.floor(r.x / TS), Math.floor(r.y / TS))) || r.y > r.ty + 30 * TS;   /* (Caleb) they go through the rock above */ }
      if (hit || ground) { foes().forEach((f) => { const q = ctr(f, r.x, r.y); if (Math.hypot(q.x - r.x, q.y - r.y) < 2.5 * TS + (q.r || 0)) hurt(f, r.dmg, 6); }); spark(r.x, r.y, 40, 320, 0.6); snd('boom'); snd('crack'); RW.fx.shake && RW.fx.shake(9, 0.35);   /* (Caleb 01:4x) more shake */
        { let gy = r.y; for (let n = 0; n < 6 && !WD.solid(Math.floor(r.x / TS), Math.floor(gy / TS)); n++) gy += TS / 2; gy = Math.floor(gy / TS) * TS; if (!WD.solid(Math.floor(r.x / TS), Math.floor(gy / TS) - 1)) ROD_SCARS.push({ x: r.x, y: gy, t: 0, seed: Math.random() * 99 });   /* only on a real floor, not inside a wall */ if (ROD_SCARS.length > 24) ROD_SCARS.shift();
          try { const F = RW.v3fine; if (F && F.mineCells) { const C = TS / 3, cx0 = Math.round(r.x / C), cy0 = Math.round(gy / C), cells = [], R = 5; for (let dx = -R; dx <= R; dx++) { const dp = Math.round(Math.sqrt(R * R - dx * dx) * 0.55); for (let dy = 0; dy < dp; dy++) { const tx = Math.floor((cx0 + dx) / 3), ty = Math.floor((cy0 + dy) / 3); if (F.isNat && F.isNat(WD.get(tx, ty))) cells.push([cx0 + dx, cy0 + dy]); } }   /* natural rock only: never built blocks */   /* (Caleb 01:5x) a real small crater in the blocks */
            const bD = E.dropItem; E.dropItem = function () {}; try { F.mineCells(cells); } finally { E.dropItem = bD; } } } catch (e) { /* only the ground */ }
          try { if (RW.wid && RW.wid() === 'v4arena') { const tx = Math.floor(r.x / TS), ty = Math.floor(gy / TS), AIR = RW.T.air; [[0, 0], [-1, 0], [1, 0], [0, 1]].forEach(([dx, dy]) => { const id = WD.get(tx + dx, ty + dy), t2 = RW.TILES[id]; if (t2 && t2.solid && !t2.chest && WD.solid(tx + dx, ty + dy) && !(RW.v3fine && RW.v3fine.isNat && RW.v3fine.isNat(id))) WD.setTile(tx + dx, ty + dy, AIR); }); } } catch (e) { /* only the ground */ }   /* (Caleb) craters in the arena too: its floor is rebuilt each time you enter */
          { const sc = ROD_SCARS[ROD_SCARS.length - 1]; if (sc && sc.x === r.x) { let yy = sc.y; for (let m = 0; m < 8 && !WD.solid(Math.floor(sc.x / TS), Math.floor((yy + 1) / TS)); m++) yy += TS / 3; sc.y = Math.floor((yy + 1) / (TS / 3)) * (TS / 3); } }   /* the scorch sits on the crater's new floor */   /* it damages the ground: a scorched dip with glowing cracks */
          if (RW.fx.debris) RW.fx.debris(r.x, gy - 3, ['#5a5560', '#3a3640', '#8a8490', '#cfe0ff'], 12); }
        if (RW.v4ripple) RW.v4ripple(r.x, r.y, { shape: 'floor', r: 70, d: 0.5, dust: true, rocks: true, bend: false }); if (RW.fx.light) RW.fx.light(r.x, r.y, 1, 1, 1.4); PILLARS.push({ x: r.x, y: r.y, t: 0 }); RODS.splice(i, 1); } }
    for (let i = PILLARS.length - 1; i >= 0; i--) { PILLARS[i].t += dt; if (PILLARS[i].t > 0.7) PILLARS.splice(i, 1); }
    for (let i = ROD_SCARS.length - 1; i >= 0; i--) { ROD_SCARS[i].t += dt; if (ROD_SCARS[i].t > 6) ROD_SCARS.splice(i, 1); }
    for (let i = PARTS.length - 1; i >= 0; i--) { const q = PARTS[i]; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 200 * dt; q.vx *= 0.96; q.l -= dt; if (q.l <= 0) PARTS.splice(i, 1); }
  }
  RW.v4bowApi = { wait: () => (holding() && !P.dead && !SB && rCd > 0.05 ? [rCd, rCdMax] : null), pc, aim, foes, ctr, inBox, hurt, spark, snd, chime, capped: sbCap, tint: (k) => TN(k), SHOT_DMG, bigDmg: (pow) => SHOT_DMG * 2 * POWER * pow * SBK, worldEnd: () => { try { const H = RW.v4heavy; if (H && AU && AU.ctx && !AU.muted && AU.noiseBuf) H.L.worldEnd(AU.ctx, AU.ctx.currentTime, H.out(), 1.2); } catch (e) { /* */ } } };   /* (this site) shared with v4starbow.js */
  // ---------------- input: click to shoot, hold to charge, release the comet ----------------
  const baseSwing = P.startSwing; P.startSwing = function () { if (holding()) return; return baseSwing.apply(this, arguments); };
  const baseActions = P.actions;
  P.actions = function (dt) {
    const I = RW.input, blocked = RW.ui && RW.ui.blocking && RW.ui.blocking(), down = holding() && I && I.act && !blocked && !P.dead && I.act('attack');
    if (RW.v4sb) { RW.v4sb.shot(dt, down || !!(holding() && I && I.actHit && !blocked && !P.dead && I.actHit('attack'))); holdT = 0; }   /* (this site, Caleb 2026-12-21) left click: a normal arrow with a special effect; the held comet is gone */
    else if (down) { holdT += dt; const ch = Math.max(0, holdT - 0.2); if (ch > 0 && RW.v4cue) RW.v4cue.charge(Math.min(1, ch / 3)); shimmerSet(ch > 0 ? Math.min(1, ch / 3) : 0);   // (Caleb 2026-12-20: brought back) a burst each second while charging
      const b = Math.floor(ch); if (ch > 0 && b > lastBurst && b <= 3) { lastBurst = b; snd('burst', b); const c = pc(), a = aim(); spark(c.x + Math.cos(a) * 10, c.y + Math.sin(a) * 10, 18 + b * 10, 120 + b * 50, 0.5); RW.fx.shake && RW.fx.shake(1 + b, 0.1); } }
    else if (wasDown) { const ch = Math.max(0, holdT - 0.2); shimmerSet(0); if (holding()) { if (ch >= 0.35) comet(Math.min(3, ch)); else shoot(); } holdT = 0; lastBurst = 0; }
    else { shimmerSet(0); holdT = 0; lastBurst = 0; if (holding() && I && I.actHit && !blocked && !P.dead && I.actHit('attack')) shoot(); }   // (Caleb 2026-12-20) a very quick click (down and up between frames) still shoots
    wasDown = !!down;
    { const rd = holding() && I && I.act && !blocked && !P.dead && I.act('use'); if (rd) { I.__v4eat = true; rHold += dt; if (rCd <= 0) { const kq = Math.min(1, Math.max(0, rHold - 0.15) / CHARGE); if (RW.v4cue) RW.v4cue.charge(kq); if (rHold > 0.15) sbCharge(kq); if (RW.fx.shake && kq > 0 && !RW.v4sb) RW.fx.shake(0.4 + kq * 2.4, 0.1);   /* (this site) v4starbow.js shakes it now, a little less */   /* (Caleb 16:2x) the ground shakes more as it builds */ } } else if (rWas) { if (holding() && rCd <= 0 && SB && SB.whole && !SB.st) { sbRelease(1); rCd = consCd(); rCdMax = rCd; } else if (SB && !SB.st) { if (RW.v4sb && RW.v4sb.fizzle) RW.v4sb.fizzle(SB); /* (this site, Caleb 12-22) it falls apart in front of you first */ else sbBreak(); rCd = Math.max(rCd, 1.5); rCdMax = Math.max(rCdMax, 1.5); }   /* (Caleb) let go early: it only breaks into falling stars (now with a short wait, so it can't be spammed) */ rHold = 0; }   /* (Caleb 01:06) the star bow, in place of the falling constellation */ rWas = !!rd; if (holding() && RW.v4cue && !RW.v4sb) RW.v4cue.cool(rCd, rCdMax); }   /* (this site) it stays bright now: a little timer beside you instead (v4starbow.js) */
    try { step(dt); } catch (e) { /* next frame */ }
    return baseActions.apply(this, arguments);
  };
  // ---------------- drawing ----------------
  const baseDP = E.drawPlayer;
  E.drawPlayer = function (g, cam, p, look, opts) {
    if (p !== P || !holding()) return baseDP.apply(this, arguments);
    const r = baseDP.call(this, g, cam, p, look, Object.assign({}, opts || {}, { item: null }));
    if (SB && SB.whole) return r;   /* (Caleb 01:3x) your bow hides: you are holding the star bow */
    if (RW.v4sb) { try { RW.v4sb.drawSmall(g, -cam.x, -cam.y, performance.now() / 1000, SB ? Math.max(0, 1 - 1.5 * SB.lit.size / SB.N) : 1); } catch (e) { /* only a look */ } return r; }   /* (this site, Caleb 2026-12-21 19:27) the small bow: a plain little version of the star bow */
    let fadeOn = false; const fk = SB ? Math.max(0, 1 - SB.lit.size / (SB.N || SBN)) : 1;   /* (Caleb 01:4x) your own bow fades out as the star bow builds */
    if (fk < 0.999) { try { const pd = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'globalAlpha'); Object.defineProperty(g, 'globalAlpha', { configurable: true, get() { return pd.get.call(g) / Math.max(0.001, fk); }, set(v) { pd.set.call(g, v * fk); } }); fadeOn = true; g.globalAlpha = 1; } catch (e) { fadeOn = false; } }
    try { const c = pc(), a = SB && SB.ang != null ? SB.ang : aim(), h = P.h * (P.scale ? P.scale() : 1), now = performance.now(), t = now / 1000, ch = Math.max(0, holdT - 0.2), draw = SB ? 1 : RW.v4sb ? RW.v4sb.pull() : Math.min(1, ch / 0.3),   /* (Caleb 01:2x) held drawn the whole time */ k = down() ? Math.min(1, ch / 3) : 0, full = down() && ch >= 3;
      // (Caleb 2026-12-20) the grand bow, drawn at the screen's own sharpness
      const rr = Math.abs(g.getTransform().a) || 1, Z = Math.max(1.08, Math.min(4, Math.round(rr * 2) / 2 * 1.08)), fi = Math.floor(now / 160) % 8, f = bowFrame(Z, full, fi), T1 = f.tipTop, T2 = f.tipBot, u = h * 3.5 / (T2.y - T1.y), gx = 3;   /* (Caleb) 3.5 heroes tall */
      const ox0 = Math.round(c.x + Math.cos(a) * 17 - cam.x), oy0 = Math.round(c.y + Math.sin(a) * 17 - cam.y), ca = Math.cos(a), sa = Math.sin(a);
      const L = (sx2, sy2) => ({ x: gx + (sx2 - f.grip.x) * u, y: (sy2 - f.grip.y) * u }), W2 = (p2) => ({ x: ox0 + cam.x + ca * p2.x - sa * p2.y, y: oy0 + cam.y + sa * p2.x + ca * p2.y });
      if (full && !wasFull) { const wq = W2(L(f.grip.x, f.grip.y)); spark(wq.x, wq.y, 30, 200, 0.5); RW.fx.flash && RW.fx.flash('#cfe0ff', 0.25); snd('burst', 1); } wasFull = full;
      g.save(); g.translate(ox0, oy0); g.rotate(a); g.imageSmoothingEnabled = false;
      const G = L(f.grip.x + 1, f.grip.y - 1);
      // behind: the spinning ring of stars round the gem, and the tiny stars orbiting the whole bow (back half)
      g.save(); g.globalCompositeOperation = 'lighter'; g.shadowBlur = 0; const RR = 13 + 2.5 * k, spin = t * (1.2 + 4 * k);
      g.globalAlpha = 0.35 + 0.3 * k; g.strokeStyle = '#8ab0ff'; g.lineWidth = 0.6; g.beginPath(); g.arc(G.x, G.y, RR, 0, Math.PI * 2); g.stroke();
      for (let i = 0; i < 12; i++) { const an = spin + i / 12 * Math.PI * 2, x = Math.round(G.x + Math.cos(an) * RR), y = Math.round(G.y + Math.sin(an) * RR); const lit = down() && i < Math.floor(k * 12 + 0.001) + (full ? 1 : 0); g.globalAlpha = lit ? 1 : 0.3 + 0.15 * Math.sin(t * 4 + i); g.fillStyle = lit ? '#ffffff' : '#9ab8ff'; if (lit) { g.shadowColor = '#cfe0ff'; g.shadowBlur = 4; } else g.shadowBlur = 0; ZOD[i].forEach(([dx, dy]) => g.fillRect(x - 1 + dx * 0.75, y - 1 + dy * 0.75, 0.75, 0.75)); }   /* (Caleb) a zodiac ring: the twelve star signs */
      /* (the orbiting stars are drawn in front, below) */
      g.restore();
      g.drawImage(f, Math.round(gx - f.grip.x * u), Math.round(-f.grip.y * u), Math.round(f.width * u), Math.round(f.height * u));
      g.save(); g.globalCompositeOperation = 'lighter';
      // the fins: glow while charging, twinkle always, joined by star lines at full charge
      const fins = (f.fins || []).map((q) => Object.assign(L(q.x, q.y), { sd: q.sd, fi: q.fi }));
      fins.forEach((q, i) => { const tw = Math.max(0, Math.sin(t * 3 + i * 1.7)); const gA = 0.15 * tw + 0.6 * k; if (gA > 0.02) { const gr = g.createRadialGradient(q.x, q.y, 0, q.x, q.y, 3 + 4 * k); gr.addColorStop(0, 'rgba(220,236,255,' + Math.min(1, gA) + ')'); gr.addColorStop(1, 'rgba(120,160,255,0)'); g.fillStyle = gr; g.fillRect(q.x - 8, q.y - 8, 16, 16); }
        if (tw > 0.97) { g.globalAlpha = 1; g.fillStyle = '#ffffff'; g.fillRect(q.x - 1.5, q.y - 0.25, 3, 0.5); g.fillRect(q.x - 0.25, q.y - 1.5, 0.5, 3); } });
      { [-1, 1].forEach((sd) => { const row = fins.filter((q) => q.sd === sd).sort((p1, p2) => p1.fi - p2.fi); g.globalAlpha = full ? 0.6 + 0.3 * Math.sin(t * 8) : 0.18 + 0.1 * Math.sin(t * 2) + 0.3 * k;   /* constellation lines between the fin stars: faint always, bright at full charge */ g.strokeStyle = '#e8f0ff'; g.lineWidth = 0.6; g.shadowColor = '#9ab8ff'; g.shadowBlur = 4; g.beginPath(); row.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y))); g.stroke(); g.shadowBlur = 0; if (full) row.forEach((q) => { g.globalAlpha = 1; g.fillStyle = '#ffffff'; g.fillRect(q.x - 1, q.y - 1, 2, 2); }); }); }
      // the gem: bigger glow, brighter while charging
      { const gr = g.createRadialGradient(G.x, G.y, 0, G.x, G.y, 4 + 7 * k); gr.addColorStop(0, 'rgba(200,240,255,' + (0.35 + 0.6 * k) + ')'); gr.addColorStop(0.5, 'rgba(140,60,220,' + (0.2 + 0.4 * k) + ')'); gr.addColorStop(1, 'rgba(60,20,120,0)'); g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(G.x - 12, G.y - 12, 24, 24);
        for (let arm = 0; arm < 2; arm++) for (let j = 0; j < 9; j++) { const rr2 = 0.4 + j * 0.42, an = -t * 2.2 + arm * Math.PI + j * 0.55; g.globalAlpha = (1 - j / 10) * (0.7 + 0.3 * k); g.fillStyle = j < 2 ? '#ffffff' : j % 2 ? '#c8a0ff' : '#9ae0ff'; g.fillRect(G.x + Math.cos(an) * rr2 - 0.35, G.y + Math.sin(an) * rr2 * 0.7 - 0.35, 0.7, 0.7); } }   /* (Caleb) a galaxy swirling in the gem */
      // (Caleb) more constellation: a loop of stars round the bow, joined by faint lines
      { const n = 11, PT = []; for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2 + Math.sin(i * 7.3) * 0.18, rx = 15 + Math.sin(i * 3.1) * 3, ry = h * 1.95 + Math.cos(i * 5.7) * 4; PT.push({ x: gx - 6 + Math.cos(an) * rx + Math.sin(t * 0.8 + i) * 0.6, y: Math.sin(an) * ry + Math.cos(t * 0.7 + i) * 0.6 }); }
        const A2 = 0.3 + 0.45 * k + (full ? 0.25 : 0); g.globalAlpha = A2 * 0.6; g.strokeStyle = '#9ab8ff'; g.lineWidth = 0.5; g.beginPath(); PT.forEach((q, i) => { const r2 = PT[(i + 1) % n]; if (i % 4 === 3) return; g.moveTo(q.x, q.y); g.lineTo(r2.x, r2.y); }); g.stroke();
        PT.forEach((q, i) => { const tw = 0.6 + 0.4 * Math.sin(t * 3 + i * 2.1), big = i % 3 === 0; g.globalAlpha = Math.min(1, A2 + 0.3) * tw; g.fillStyle = '#ffffff'; if (big) { g.fillRect(q.x - 1.5, q.y - 0.3, 3, 0.6); g.fillRect(q.x - 0.3, q.y - 1.5, 0.6, 3); } else g.fillRect(q.x - 0.5, q.y - 0.5, 1, 1); }); }
      // tiny stars orbiting (front half)
      for (let i = 0; i < 7; i++) { const an = t * 0.6 + i / 7 * Math.PI * 2; g.globalAlpha = 0.55 + 0.45 * Math.sin(t * 4 + i * 2); g.fillStyle = i % 2 ? '#cfe0ff' : '#ffffff'; g.fillRect(gx - 2 + Math.cos(an) * 16, Math.sin(an) * h * 1.0, 1, 1); }
      g.restore();
      // the string: a chain of tiny stars, pulled back while charging
      const A1 = L(T1.x - 2, T1.y + 4), A2 = L(T2.x - 2, T2.y - 4), sx = A1.x - draw * 9;
      g.save(); g.globalCompositeOperation = 'lighter'; g.shadowColor = '#9ab8ff'; g.shadowBlur = 5;
      for (let i = 0; i <= 22; i++) { const q = i / 22, y = A1.y + (A2.y - A1.y) * q, x = q < 0.5 ? A1.x + (sx - A1.x) * (q / 0.5) : sx + (A2.x - sx) * ((q - 0.5) / 0.5), big = i % 4 === 0, tw = 0.55 + 0.45 * Math.sin(t * 6 + i * 1.3);
        g.globalAlpha = tw; g.fillStyle = big ? '#ffffff' : '#bcd0ff'; if (big) { g.fillRect(x - 1, y - 0.3, 2, 0.6); g.fillRect(x - 0.3, y - 1, 0.6, 2); } else g.fillRect(x - 0.4, y - 0.4, 0.8, 0.8); }
      g.restore();
      // the arrow of light
      if (down()) { g.fillStyle = ICE; g.fillRect(Math.round(sx), 0, 12, 1); g.fillStyle = '#ffffff'; g.fillRect(Math.round(sx) + 10, -1, 3, 3); }
      g.restore();
      // stars drifting off the curled tips, and a faint star trail as you aim (world space)
      const dtR = Math.min(0.05, (now - (lastDrawT || now)) / 1000); lastDrawT = now; const da = Math.abs(Math.atan2(Math.sin(a - (lastA == null ? a : lastA)), Math.cos(a - (lastA == null ? a : lastA)))); lastA = a;
      tipAcc += dtR * 5; while (tipAcc > 1) { tipAcc -= 1; [L(T1.x - 3, T1.y), L(T2.x - 3, T2.y)].forEach((q) => { const w = W2(q); DRIFT.push({ x: w.x, y: w.y, vx: (Math.random() - 0.5) * 10, vy: -6 - Math.random() * 10, l: 1.4, m: 1.4 }); }); }
      if (da > 0.03) { const n = Math.min(6, Math.round(da * 25)); for (let i = 0; i < n; i++) { const q = fins.length ? fins[Math.floor(Math.random() * fins.length)] : L(f.grip.x, f.grip.y), w = W2(q); DRIFT.push({ x: w.x, y: w.y, vx: 0, vy: 0, l: 0.6, m: 0.6, trail: true }); } }
      { /* (Caleb) a hunter's eye constellation above the hero; the pupil star looks where you aim */ const ex = c.x - cam.x, ey = P.y - cam.y - 16, A3 = 0.35 + 0.45 * k + (full ? 0.2 : 0), E = []; for (let i = 0; i <= 12; i++) { const q = i / 12 * Math.PI * 2; E.push({ x: ex + Math.cos(q) * 17, y: ey + Math.sin(q) * 6 * (Math.abs(Math.cos(q)) < 0.999 ? 1 : 0) * (1 - Math.abs(Math.cos(q)) * 0.35) }); }
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = A3 * 0.55; g.strokeStyle = '#9ab8ff'; g.lineWidth = 0.5; g.beginPath(); E.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y))); g.stroke(); g.beginPath(); for (let i = 0; i <= 8; i++) { const q = i / 8 * Math.PI * 2; const x = ex + Math.cos(q) * 4.2, y = ey + Math.sin(q) * 4.2; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
        E.forEach((q, i) => { if (i % 2) return; g.globalAlpha = A3 * (0.7 + 0.3 * Math.sin(t * 3 + i)); g.fillStyle = '#ffffff'; g.fillRect(Math.round(q.x), Math.round(q.y), 1, 1); });
        const px2 = ex + Math.cos(a) * 2.2, py2 = ey + Math.sin(a) * 1.6; g.globalAlpha = Math.min(1, A3 + 0.3); g.fillStyle = '#ffffff'; g.fillRect(Math.round(px2) - 1, Math.round(py2), 3, 1); g.fillRect(Math.round(px2), Math.round(py2) - 1, 1, 3); g.restore(); }
      nebAcc += dtR * 2.5; while (nebAcc > 1) { nebAcc -= 1; const q = fins.length ? fins[Math.floor(Math.random() * fins.length)] : L(f.grip.x, f.grip.y), w = W2(q); NEBS.push({ x: w.x, y: w.y, vx: (Math.random() - 0.5) * 8, vy: -4 - Math.random() * 6, l: 2.2, m: 2.2, r: 5 + Math.random() * 6, c: Math.random() < 0.5 ? '120,80,220' : '70,110,230' }); }   /* nebula clouds drifting off it */
      for (let i = NEBS.length - 1; i >= 0; i--) { const q = NEBS[i]; q.l -= dtR; q.x += q.vx * dtR; q.y += q.vy * dtR; q.r += dtR * 3; if (q.l <= 0) { NEBS.splice(i, 1); continue; } const x = q.x - cam.x, y = q.y - cam.y, al = 0.16 * Math.sin(Math.PI * q.l / q.m); const gr = g.createRadialGradient(x, y, 0, x, y, q.r); gr.addColorStop(0, 'rgba(' + q.c + ',' + al + ')'); gr.addColorStop(1, 'rgba(' + q.c + ',0)'); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(x - q.r, y - q.r, q.r * 2, q.r * 2); g.restore(); }
      shootAcc -= dtR; if (shootAcc <= 0) { shootAcc = 0.9 + Math.random() * 1.4; const an = Math.PI * (0.15 + Math.random() * 0.2) * (Math.random() < 0.5 ? 1 : -1) + (Math.random() < 0.5 ? 0 : Math.PI), sx2 = c.x + (Math.random() - 0.5) * 90, sy2 = c.y - 40 - Math.random() * 40; SHOOT.push({ x: sx2, y: sy2, vx: Math.cos(an) * 220, vy: Math.abs(Math.sin(an)) * 220, l: 0.45, m: 0.45 }); }   /* shooting stars streaking past */
      for (let i = SHOOT.length - 1; i >= 0; i--) { const q = SHOOT[i]; q.l -= dtR; q.x += q.vx * dtR; q.y += q.vy * dtR; if (q.l <= 0) { SHOOT.splice(i, 1); continue; } const x = q.x - cam.x, y = q.y - cam.y, sp = Math.hypot(q.vx, q.vy), ux = q.vx / sp, uy = q.vy / sp, al = Math.sin(Math.PI * q.l / q.m); g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(x, y, x - ux * 22, y - uy * 22); gr.addColorStop(0, 'rgba(255,255,255,' + al + ')'); gr.addColorStop(1, 'rgba(150,180,255,0)'); g.strokeStyle = gr; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x - ux * 22, y - uy * 22); g.stroke(); g.restore(); }
      for (let i = DRIFT.length - 1; i >= 0; i--) { const q = DRIFT[i]; q.l -= dtR; q.x += q.vx * dtR; q.y += q.vy * dtR; if (q.l <= 0) { DRIFT.splice(i, 1); continue; } g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (q.l / q.m) * (q.trail ? 0.45 : 0.85); g.fillStyle = q.trail ? '#9ab8ff' : '#ffffff'; g.fillRect(Math.round(q.x - cam.x), Math.round(q.y - cam.y), 1, 1); g.restore(); }
      if (DRIFT.length > 160) DRIFT.splice(0, DRIFT.length - 160);
    } catch (e) { /* only a look */ } finally { if (fadeOn) { try { delete g.globalAlpha; g.globalAlpha = 1; } catch (e) { /* */ } } }
    return r;
  };
  const down = () => holding() && holdT > 0;
  // (Caleb 23:24) while charging: the screen slowly darkens to night, stars come out one by one, and the chosen
  // constellation draws itself in the sky above you, line by line
  const NIGHT = Array.from({ length: 110 }, (_, i) => { const h = (n) => { const v = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); }; return { x: h(1), y: h(2) * 0.85, r: h(3) < 0.12 ? 2 : h(3) < 0.4 ? 1 : 0, tw: h(4) * 6 }; });
  function skyFigure(g, key, prog, A, cx, cy, SZ, tnow) { const T = TN(key), C = SKY[key], SP = C.st.map(([x, y]) => [cx + (x - 0.5) * SZ, cy + (y - 0.5) * SZ]), nL = C.ln.length;
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    C.ln.forEach(([i, j], k) => { const u = Math.max(0, Math.min(1, prog * nL - k)); if (u <= 0) return; g.strokeStyle = 'rgba(' + T.mid + ',' + 0.5 * A + ')'; g.lineWidth = 2; g.beginPath(); g.moveTo(SP[i][0], SP[i][1]); g.lineTo(SP[i][0] + (SP[j][0] - SP[i][0]) * u, SP[i][1] + (SP[j][1] - SP[i][1]) * u); g.stroke(); g.strokeStyle = 'rgba(' + T.hi + ',' + 0.8 * A + ')'; g.lineWidth = 0.8; g.stroke(); });
    C.st.forEach(([x, y, mg], k) => { const on = Math.max(0, Math.min(1, prog * (C.st.length + 1) - k)); if (on <= 0) return; const R = starR(mg) * 3.2 * (0.6 + 0.4 * on), tw = 0.6 + 0.4 * Math.sin(tnow * 3 + k * 1.9), gr = g.createRadialGradient(SP[k][0], SP[k][1], 0, SP[k][0], SP[k][1], R * 3);
      gr.addColorStop(0, 'rgba(' + T.hi + ',' + 0.9 * A * on + ')'); gr.addColorStop(0.3, 'rgba(' + T.mid + ',' + 0.4 * A * on * tw + ')'); gr.addColorStop(1, 'rgba(' + T.lo + ',0)'); g.fillStyle = gr; g.fillRect(SP[k][0] - R * 3, SP[k][1] - R * 3, R * 6, R * 6); });
    g.restore(); }
  { const bU = RW.fx.drawUnder; RW.fx.drawUnder = function (g, cam) { const r = bU.apply(this, arguments);
      if (dim > 0.01) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = dim; g.fillStyle = '#02030a'; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); }   /* (Caleb) everything dims but the stars, the enemies and you */
      try { const W = g.canvas.width, H = g.canvas.height, tnow = performance.now() / 1000, night = Math.max(chargeK, CONS.length ? 1 : 0) * Math.min(1, dim / 0.6);
        if (night > 0.01) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; const n = Math.floor(NIGHT.length * (chargeK > 0 ? chargeK : 1)), px = Math.max(1, Math.round(W / 640));
          for (let i = 0; i < n; i++) { const q = NIGHT[i], a = night * (0.45 + 0.4 * Math.sin(tnow * 2.5 + q.tw)) * Math.min(1, (chargeK > 0 ? chargeK * NIGHT.length - i : 9) / 3); g.globalAlpha = Math.max(0, a); g.fillStyle = q.r === 2 ? '#ffffff' : '#c8d8ff'; const X = Math.round(q.x * W), Y = Math.round(q.y * H);
            g.fillRect(X, Y, px, px); if (q.r >= 1) { g.globalAlpha *= 0.5; g.fillRect(X - px, Y, px, px); g.fillRect(X + px, Y, px, px); g.fillRect(X, Y - px, px, px); g.fillRect(X, Y + px, px, px); } }
          g.restore(); }
        CONS.forEach((cn) => { if (!(cn.crack > 0.01)) return; const T2 = TN(cn.key), op = cn.crack * Math.min(1, W / 640) * 16, P2 = cn.crackPts.map(([x, y]) => [x * W, y * H]); g.save(); g.setTransform(1, 0, 0, 1, 0, 0);   /* (Caleb) the sky cracks open: deep space inside */
          g.beginPath(); P2.forEach(([x, y], i) => { const w = op * Math.sin((i / (P2.length - 1)) * Math.PI); i ? g.lineTo(x, y - w) : g.moveTo(x, y - w); }); for (let i = P2.length - 1; i >= 0; i--) { const w = op * Math.sin((i / (P2.length - 1)) * Math.PI); g.lineTo(P2[i][0], P2[i][1] + w); } g.closePath();
          g.fillStyle = '#000006'; g.fill(); g.save(); g.clip(); g.fillStyle = '#ffffff'; for (let i = 0; i < 60; i++) { const sx = (Math.sin(i * 91.7) * 0.5 + 0.5) * W, sy = (Math.sin(i * 37.3) * 0.5 + 0.5) * H * 0.18; g.globalAlpha = 0.5 + 0.5 * Math.sin(tnow * 3 + i); g.fillRect(Math.round(sx), Math.round(sy), 1, 1); } g.restore();
          g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(' + T2.mid + ',' + 0.8 * cn.crack + ')'; g.lineWidth = 2; g.shadowColor = T2.hex; g.shadowBlur = 10; g.stroke(); g.restore(); });
        /* (Caleb 01:06) the constellation no longer draws itself in the sky while charging: the star bow builds instead */
        if (SB || RW.v4sb) { const S2 = mkStar(g); sbDraw(g, -cam.x, -cam.y, tnow, S2.star, S2.setST, 'back'); }   /* (Caleb) the star bow is drawn behind the hero */   /* it draws itself in the sky */
      } catch (e) { /* only a look */ }
      return r; }; }
  const baseOver = RW.fx.drawOver;
  RW.fx.drawOver = function (g, cam) {
    const r = baseOver.apply(this, arguments);
    try { g.save(); g.globalCompositeOperation = 'lighter'; const ox = -cam.x, oy = -cam.y, t = performance.now() / 1000;
      const glow = (x, y, rr, a, rgb) => { if (a <= 0) return; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(' + (rgb || BLUE) + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + (rgb || BLUE) + ',0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); };
      if (holding() && !P.dead && !(RW.v4sb && SB)) { const c = pc(), a = aim(), tw = 0.5 + 0.2 * Math.sin(t * 3); glow(c.x + Math.cos(a) * 10 + ox, c.y + Math.sin(a) * 10 + oy, 26, 0.32 * tw); if (RW.fx.light) RW.fx.light(c.x, c.y, 0.18, 0.26, 0.5); }
      // the charge: brighter with each second, a big flare at each burst
      if (down() && !P.dead) { const ch = Math.max(0, holdT - 0.2), c = pc(), a = aim(), x = c.x + Math.cos(a) * 12 + ox, y = c.y + Math.sin(a) * 12 + oy, b = Math.floor(Math.min(3, ch)), fl = Math.max(0, 1 - (ch % 1) / 0.3) * (ch >= 1 ? 1 : 0);
        glow(x, y, 8 + b * 8 + fl * 26, 0.2 + b * 0.18 + fl * 0.45, '200,220,255'); if (RW.fx.light) RW.fx.light(c.x, c.y, 0.2 + b * 0.12, 0.25 + b * 0.15, 0.5 + b * 0.2);
        if (ch >= 3) { g.globalAlpha = 0.6 + 0.4 * Math.sin(t * 12); g.fillStyle = '#ffffff'; g.font = 'bold 9px monospace'; g.textAlign = 'center'; g.fillText('FULL', c.x + ox, P.y + oy - 12); g.textAlign = 'left'; g.globalAlpha = 1; } }
      const csDraw = (cs, a0, hx, hy) => { if (!cs || !cs.length) return; g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#9ab8ff'; g.lineWidth = 0.6; for (let i = 1; i < cs.length; i++) { g.globalAlpha = a0 * 0.6 * (i / cs.length); g.beginPath(); g.moveTo(cs[i - 1].x + ox, cs[i - 1].y + oy); g.lineTo(cs[i].x + ox, cs[i].y + oy); g.stroke(); }
        if (hx != null) { const l = cs[cs.length - 1]; g.globalAlpha = a0 * 0.6; g.beginPath(); g.moveTo(l.x + ox, l.y + oy); g.lineTo(hx, hy); g.stroke(); }
        cs.forEach((q, i) => { const u = (i + 1) / cs.length, tw = 0.6 + 0.4 * Math.sin(performance.now() / 120 + i * 1.7); g.globalAlpha = a0 * u * tw; g.fillStyle = '#ffffff'; const x = Math.round(q.x + ox), y = Math.round(q.y + oy); if (q.big) { g.fillRect(x - 2, y, 5, 1); g.fillRect(x, y - 2, 1, 5); } else g.fillRect(x, y, 1, 1); }); g.restore(); };   /* (Caleb) constellation trails: stars joined by lines */
      SHOTS.forEach((s) => { csDraw(s.cs, 1, s.x + ox, s.y + oy); g.lineCap = 'round'; for (let k = 1; k < s.tr.length; k++) { const u = k / s.tr.length; g.globalAlpha = 0.6 * u; g.strokeStyle = ICE; g.lineWidth = 0.5 + 1.5 * u; g.beginPath(); g.moveTo(s.tr[k - 1][0] + ox, s.tr[k - 1][1] + oy); g.lineTo(s.tr[k][0] + ox, s.tr[k][1] + oy); g.stroke(); } g.globalAlpha = 1; glow(s.x + ox, s.y + oy, 18, 0.7);
        { const sp = Math.hypot(s.vx, s.vy) || 1, ux = s.vx / sp, uy = s.vy / sp, hx = s.x + ox, hy = s.y + oy; g.save(); g.shadowColor = 'rgb(' + BLUE + ')'; g.shadowBlur = 12; g.lineCap = 'round';   // (Caleb 2026-12-20) an arrow of light: shaft, head and fletching, glowing in its own shape
          g.strokeStyle = ICE; g.lineWidth = 3; g.beginPath(); g.moveTo(hx - ux * 20, hy - uy * 20); g.lineTo(hx, hy); g.stroke();
          g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(hx + ux * 7, hy + uy * 7); g.lineTo(hx - uy * 4, hy + ux * 4); g.lineTo(hx + uy * 4, hy - ux * 4); g.closePath(); g.fill();
          g.strokeStyle = 'rgb(' + BLUE + ')'; g.lineWidth = 1.5; [-1, 1].forEach((sd) => { g.beginPath(); g.moveTo(hx - ux * 14, hy - uy * 14); g.lineTo(hx - ux * 18 - uy * 3 * sd, hy - uy * 18 + ux * 3 * sd); g.stroke(); }); g.restore(); } });
      // comets: one long tail, widest at the head, fading after it stops
      COMETS.forEach((c) => { const fade = c.done ? Math.max(0, 1 - (c.t - c.doneT) / 0.7) : 1, n = c.tail.length; g.lineCap = 'round';
        // (Caleb: fix the trail) one smooth streak that tapers to nothing: a wide soft blue glow, then a thinner bright core
        for (let pass = 0; pass < 3; pass++) for (let k = 1; k < n; k++) { const [x0, y0] = c.tail[k - 1], [x1, y1] = c.tail[k], u = k / n, e = u * u;
          g.globalAlpha = (pass === 0 ? 0.18 : pass === 1 ? 0.35 : 0.8) * e * fade; g.strokeStyle = pass === 2 ? '#ffffff' : pass === 1 ? ICE : 'rgb(' + BLUE + ')'; g.lineWidth = (pass === 0 ? 10 + c.k * 10 : pass === 1 ? 4 + c.k * 4 : 1.5) * (0.15 + 0.85 * u);
          g.beginPath(); g.moveTo(x0 + ox, y0 + oy); g.lineTo(x1 + ox, y1 + oy); g.stroke(); }
        g.globalAlpha = 1; csDraw(c.cs, fade, c.done ? null : c.x + ox, c.done ? null : c.y + oy); if (!c.done) { glow(c.x + ox, c.y + oy, 18 + c.k * 18, 0.9, '200,220,255'); g.fillStyle = '#fff'; g.beginPath(); g.arc(c.x + ox, c.y + oy, 2.5 + c.k, 0, Math.PI * 2); g.fill(); } });
      // (Caleb) heavenly rods: a long white-gold spear with a blue glow and a long fading streak; then a pillar of light where it struck
      RODS.forEach((r) => { if (r.wait > 0) return; const x = Math.round(r.x + ox), y = Math.round(r.y + oy), now = performance.now() / 1000; g.save(); g.globalCompositeOperation = 'lighter';   /* (Caleb 00:02) a crystal spear with a star in its core */
        const gr = g.createLinearGradient(x, y - 300, x, y - 40); gr.addColorStop(0, 'rgba(120,170,255,0)'); gr.addColorStop(1, 'rgba(170,210,255,0.5)'); g.fillStyle = gr; g.fillRect(x - 4, y - 300, 8, 260);   /* its streak */
        for (let k = 0; k < 6; k++) { const sy = y - 40 - ((now * 900 + k * 47) % 260), sx = x + Math.sin(now * 20 + k * 2) * 6; g.fillStyle = 'rgba(220,240,255,' + (1 - (y - sy) / 300) + ')'; g.fillRect(Math.round(sx), Math.round(sy), 1, 1); }   /* sparkles left behind */
        g.globalCompositeOperation = 'source-over'; const L = 62, Wd = 5;   /* the crystal: a long faceted diamond, light side and dark side */
        g.fillStyle = '#e8f6ff'; g.beginPath(); g.moveTo(x, y - L); g.lineTo(x - Wd, y - L * 0.35); g.lineTo(x, y); g.closePath(); g.fill();
        g.fillStyle = '#8ec4f0'; g.beginPath(); g.moveTo(x, y - L); g.lineTo(x + Wd, y - L * 0.35); g.lineTo(x, y); g.closePath(); g.fill();
        g.fillStyle = '#5a8ed0'; g.fillRect(x, y - L * 0.95, 1, L * 0.9); g.fillStyle = '#ffffff'; g.fillRect(x - 2, y - L * 0.7, 1, L * 0.3);
        g.globalCompositeOperation = 'lighter'; const sy = y - L * 0.35, tw = 0.7 + 0.3 * Math.sin(now * 25), gl = g.createRadialGradient(x, sy, 0, x, sy, 16); gl.addColorStop(0, 'rgba(255,250,220,' + tw + ')'); gl.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = gl; g.fillRect(x - 16, sy - 16, 32, 32);
        g.fillStyle = '#ffffff'; g.fillRect(x - 6, sy, 13, 1); g.fillRect(x, sy - 6, 1, 13); g.fillRect(x - 1, sy - 1, 3, 3); g.restore(); });   /* the star in its core */
      ROD_SCARS.forEach((q) => { const a = Math.min(1, q.t / 0.1), fade = q.t < 4.5 ? 1 : 1 - (q.t - 4.5) / 1.5, heat = Math.max(0, 1 - q.t / 2.5), x = Math.round(q.x + ox), y = Math.round(q.y + oy), W2 = Math.round(22 * a); g.save(); g.globalAlpha = fade;   /* (Caleb 01:4x) the ground it hit: a dark scorched dip, cracks glowing white-blue then cooling */
        g.globalCompositeOperation = 'source-over'; g.fillStyle = '#1a1820'; g.beginPath(); g.ellipse(x, y + 1, W2, 4, 0, 0, Math.PI); g.fill(); g.fillStyle = '#2c2a34'; g.fillRect(x - W2, y, W2 * 2, 1);
        for (let k = 0; k < 7; k++) { const h = (n) => { const v = Math.sin((q.seed + k * 7.1 + n) * 12.9898) * 43758.5453; return v - Math.floor(v); }, an = Math.PI * (0.05 + 0.9 * h(1)), L = 6 + h(2) * 16 * a; let cx2 = x, cy2 = y + 1; g.fillStyle = heat > 0.02 ? 'rgba(' + Math.round(140 + 115 * heat) + ',' + Math.round(170 + 80 * heat) + ',255,' + (0.4 + 0.6 * heat) + ')' : '#120f16';
          for (let s3 = 0; s3 < L; s3++) { cx2 += Math.cos(an) * (h(3) > 0.5 ? 1 : -1) + (h(4 + s3) - 0.5) * 1.2; cy2 += Math.sin(an) * 0.5; g.fillRect(Math.round(cx2), Math.round(cy2), 1, 1); } }
        if (heat > 0.05) { g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, y, 0, x, y, W2 * 1.4); gr.addColorStop(0, 'rgba(180,210,255,' + 0.5 * heat + ')'); gr.addColorStop(1, 'rgba(120,160,255,0)'); g.fillStyle = gr; g.fillRect(x - W2 * 1.4, y - W2 * 1.4, W2 * 2.8, W2 * 2.8); }
        g.restore(); });
      PILLARS.forEach((q) => { const k = 1 - q.t / 0.7, x = Math.round(q.x + ox), y = Math.round(q.y + oy), w = Math.max(1, Math.round(14 * k)); g.save(); g.globalCompositeOperation = 'lighter';
        const gr = g.createLinearGradient(x, y - 400, x, y); gr.addColorStop(0, 'rgba(200,220,255,0)'); gr.addColorStop(1, 'rgba(255,250,230,' + 0.8 * k + ')'); g.fillStyle = gr; g.fillRect(x - w, y - 400, w * 2, 400); g.fillStyle = 'rgba(255,255,255,' + k + ')'; g.fillRect(x - Math.ceil(w / 4), y - 400, Math.ceil(w / 2), 400); g.restore(); });
      // falling stars: a white head, a blue streak above it
      STARS.forEach((s) => { if (s.wait > 0 || !Number.isFinite(s.x) || !Number.isFinite(s.y)) return; const x = Math.round(s.x + ox), y = Math.round(s.y + oy), sl = (s.vx || 0) / 900;   /* (Caleb) a rain of small star arrows: pixel streaks along their fall */
        for (let k = 0; k < 18; k++) { g.globalAlpha = (1 - k / 18) * 0.85; g.fillStyle = k < 2 ? '#ffffff' : s.green ? (k < 6 ? '#c8ffb0' : '#5ad04a') : k < 6 ? ICE : 'rgb(' + BLUE + ')'; g.fillRect(Math.round(x - sl * k * 2), y - k * 2, 1, 2); } g.globalAlpha = 1; g.fillStyle = '#ffffff'; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); });
      // (Caleb) the constellations: soft stars sized by their brightness, lines drawn star to star, a huge copy across the sky
      let ST = TN(''); const star = (x, y, r, a, tw) => { const R = r * (2.4 + tw * 0.8), gr = g.createRadialGradient(x, y, 0, x, y, R * 2.2); gr.addColorStop(0, 'rgba(' + ST.hi + ',' + 0.6 * a + ')'); gr.addColorStop(0.35, 'rgba(' + ST.mid + ',' + 0.3 * a + ')'); gr.addColorStop(1, 'rgba(' + ST.lo + ',0)'); g.fillStyle = gr; g.fillRect(x - R * 2.2, y - R * 2.2, R * 4.4, R * 4.4);
        g.globalAlpha = a; g.strokeStyle = 'rgba(255,255,255,' + (0.5 + 0.5 * tw) + ')'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(x - R * 1.6, y); g.lineTo(x + R * 1.6, y); g.moveTo(x, y - R * 1.6); g.lineTo(x, y + R * 1.6); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, Math.max(0.6, r * 0.55), 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; };
      const tnow = performance.now() / 1000;
      sbDraw(g, ox, oy, tnow, star, (v) => { ST = v; }, 'front');
      CONS.forEach((cn) => { ST = TN(cn.key); const A = cn.fade, T = cn.t;
        // (Caleb 00:48) the real picture of what it is, faint behind the stars, once the stars fall
        if (T > 0.5) drawFigure(g, cn, ox, oy, Math.min(1, (T - 0.5) / 0.4) * A);
        g.save(); g.globalCompositeOperation = 'lighter';
        // the target: a zodiac ring with its symbol, flat on the ground
        if (!cn.beam || cn.beam.t < 0.5) { const a0 = Math.min(1, T * 2) * A, x = cn.tx + ox, y = cn.gy + oy - 1, R = 3.5 * TS, rot = tnow * 0.8; g.save(); g.translate(x, y); g.scale(1, 0.32);
          g.strokeStyle = 'rgba(' + ST.mid + ',' + 0.8 * a0 + ')'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, R, 0, 6.283); g.stroke(); g.lineWidth = 1; g.beginPath(); g.arc(0, 0, R * 0.78, 0, 6.283); g.stroke();
          for (let i = 0; i < 12; i++) { const an = rot + i * Math.PI / 6; g.beginPath(); g.moveTo(Math.cos(an) * R * 0.8, Math.sin(an) * R * 0.8); g.lineTo(Math.cos(an) * R * 0.98, Math.sin(an) * R * 0.98); g.stroke(); }
          const GL = GLYPH[cn.key] || GLYPH.orion, gs = 3; g.fillStyle = 'rgba(' + ST.hi + ',' + 0.9 * a0 + ')'; GL.forEach((row, yy) => { for (let xx = 0; xx < row.length; xx++) if (row[xx] === '#') g.fillRect((xx - row.length / 2) * gs, (yy - GL.length / 2) * gs * 1.6, gs, gs * 1.6); }); g.restore(); }
        // the lines, star to star
        g.strokeStyle = 'rgba(' + ST.hi + ',' + 0.85 * A + ')'; g.lineWidth = 1.6; g.shadowColor = ST.hex; g.shadowBlur = 8; g.lineCap = 'round';
        cn.C.ln.forEach(([i, j], k) => { const u = Math.max(0, Math.min(1, cn.lines - k)); if (u <= 0) return; const P1 = cn.pts[i], P2 = cn.pts[j]; g.beginPath(); g.moveTo(P1.x + ox, P1.y + oy); g.lineTo(P1.x + ox + (P2.x - P1.x) * u, P1.y + oy + (P2.y - P1.y) * u); g.stroke(); }); g.shadowBlur = 0;
        // the finisher: every star's beam bends in to one point, then one giant beam falls onto the target
        const MX = cn.cx, MY = cn.cy + cn.S * 0.3;
        if (cn.merge != null && (!cn.beam || cn.beam.t < 0.5)) { const u = cn.merge; cn.pts.forEach((q) => { g.strokeStyle = 'rgba(' + ST.hi + ',' + 0.7 * u * A + ')'; g.lineWidth = 1 + 2 * u; g.beginPath(); g.moveTo(q.x + ox, q.y + oy); g.lineTo(q.x + ox + (MX - q.x) * u, q.y + oy + (MY - q.y) * u); g.stroke(); }); star(MX + ox, MY + oy, 3 + 6 * u, A, 1); }
        if (cn.beam && cn.beam.t < 0.7) { const k = 1 - cn.beam.t / 0.7, w = (18 + 22 * cn.k) * (0.4 + 0.6 * k), x0 = MX + ox, y0 = MY + oy, x1 = cn.tx + ox, y1 = cn.gy + oy, ang = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0);
          g.save(); g.translate(x0, y0); g.rotate(ang); g.fillStyle = 'rgba(' + ST.mid + ',' + 0.55 * k + ')'; g.fillRect(0, -w, L, w * 2); g.fillStyle = 'rgba(' + ST.hi + ',' + 0.8 * k + ')'; g.fillRect(0, -w * 0.45, L, w * 0.9); g.fillStyle = 'rgba(255,255,255,' + k + ')'; g.fillRect(0, -w * 0.15, L, w * 0.3); g.restore(); }
        // a huge column of starlight where it strikes
        if (cn.column && cn.column.t < 1.4) { const k = 1 - cn.column.t / 1.4, x = cn.tx + ox, y = cn.gy + oy, w = 3 * TS * (0.5 + 0.5 * k), H2 = 1400, gr = g.createLinearGradient(0, y - H2, 0, y); gr.addColorStop(0, 'rgba(' + ST.mid + ',0)'); gr.addColorStop(1, 'rgba(' + ST.hi + ',' + 0.7 * k + ')'); g.fillStyle = gr; g.fillRect(x - w, y - H2, w * 2, H2); }
        // the stars, flaring when they fire
        cn.pts.forEach((q) => { const pulse = q.bt >= 0 && q.bt < 0.4 ? 1 + 2 * (1 - q.bt / 0.4) : 1; star(q.x + ox, q.y + oy, q.r * pulse, A, 0.5 + 0.5 * Math.sin(tnow * 4 + q.tw)); });
        // Cassiopeia's ice spreading along the ground
        if (cn.ice && cn.ice.t < 3) { const k = Math.min(1, cn.ice.t / 0.6), al = Math.max(0, 1 - Math.max(0, cn.ice.t - 2.2) / 0.8), R = 11 * TS * k, y = cn.gy + oy; for (let x = -R; x <= R; x += 6) { const h = 3 + (Math.sin(x * 1.7) + 1) * 4 * (1 - Math.abs(x) / (R + 1) * 0.5); g.fillStyle = 'rgba(210,240,255,' + 0.8 * al + ')'; g.beginPath(); g.moveTo(cn.ice.x + ox + x - 2, y); g.lineTo(cn.ice.x + ox + x, y - h); g.lineTo(cn.ice.x + ox + x + 2, y); g.fill(); } }
        g.restore(); });
      // falling stars: a bright head with a long streak of the constellation's colour behind it
      FALLS.forEach((f) => { const T3 = TN(f.key), u = Math.min(1, f.t / f.d) ** 1.6, x = f.x0 + (f.x1 - f.x0) * u, y = f.y0 + (f.y1 - f.y0) * u, dx = f.x1 - f.x0, dy = f.y1 - f.y0, d = Math.hypot(dx, dy) || 1, tl = Math.min(160, d * u);
        g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(x + ox - dx / d * tl, y + oy - dy / d * tl, x + ox, y + oy); gr.addColorStop(0, 'rgba(' + T3.mid + ',0)'); gr.addColorStop(1, 'rgba(' + T3.hi + ',0.95)');
        g.strokeStyle = gr; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + ox - dx / d * tl, y + oy - dy / d * tl); g.lineTo(x + ox, y + oy); g.stroke(); g.restore(); ST = T3; star(x + ox, y + oy, 2.2, 1, 1); });
      // Scorpius's poison nebula
      CLOUDS.forEach((c) => { const k = Math.min(1, c.t * 3) * Math.max(0, 1 - Math.max(0, c.t - c.d + 0.5) / 0.5); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const a = i * 0.9 + c.t * 0.6, r = 4 * TS * (0.4 + 0.15 * i), x = c.x + ox + Math.cos(a) * r * 0.4, y = c.y + oy + Math.sin(a) * r * 0.25, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(120,240,100,' + 0.16 * k + ')'); gr.addColorStop(1, 'rgba(40,120,40,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); } g.restore(); });
      // Cassiopeia's ice spikes
      SPIKES.forEach((q) => { const k = q.t < 0.15 ? q.t / 0.15 : Math.max(0, 1 - (q.t - 0.5) / 0.4), h = 3 * TS * k; g.save(); g.fillStyle = 'rgba(220,245,255,0.9)'; [[-8, 0.7], [0, 1], [8, 0.8]].forEach(([dx, s2]) => { g.beginPath(); g.moveTo(q.x + ox + dx - 4, q.y + oy); g.lineTo(q.x + ox + dx, q.y + oy - h * s2); g.lineTo(q.x + ox + dx + 4, q.y + oy); g.fill(); }); g.restore(); });
      /* (Caleb) the name over the hero is gone: the wheel by the mana crystal shows it */
      HOMERS.forEach((hm) => { g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 1; k < hm.tr.length; k++) { g.globalAlpha = 0.7 * k / hm.tr.length; g.strokeStyle = hm.col || ICE; g.lineWidth = 0.6 + k / hm.tr.length * 1.4; g.beginPath(); g.moveTo(hm.tr[k - 1][0] + ox, hm.tr[k - 1][1] + oy); g.lineTo(hm.tr[k][0] + ox, hm.tr[k][1] + oy); g.stroke(); } g.globalAlpha = 1; glow(hm.x + ox, hm.y + oy, 8, 0.7, hm.rgb || '200,220,255'); g.fillStyle = '#ffffff'; g.fillRect(Math.round(hm.x + ox) - 1, Math.round(hm.y + oy) - 1, 3, 3); g.restore(); });
      PARTS.forEach((q) => { g.globalAlpha = Math.max(0, q.l / q.m); g.fillStyle = q.c; g.fillRect(Math.round(q.x + ox), Math.round(q.y + oy), 1, 1); }); g.globalAlpha = 1;
      if (shock) { const m0 = g.getTransform(), W = g.canvas.width, H = g.canvas.height, u = shock.t / 0.9, sx = m0.a * (shock.x + ox) + m0.e, sy = m0.d * (shock.y + oy) + m0.f, R = u * Math.hypot(W, H) * 1.05;   /* (Caleb) a shockwave across the whole screen */
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(220,232,255,' + (0.7 * (1 - u)) + ')'; g.lineWidth = (14 + shock.k * 10) * (1 - u) + 1; g.beginPath(); g.arc(sx, sy, R, 0, 6.283); g.stroke();
        g.strokeStyle = 'rgba(150,180,255,' + (0.35 * (1 - u)) + ')'; g.lineWidth = 40 * (1 - u); g.beginPath(); g.arc(sx, sy, R * 0.92, 0, 6.283); g.stroke(); g.restore(); }
      if (cine > 0.01) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const W = g.canvas.width, H = g.canvas.height, bh = Math.round(H * 0.085 * cine); g.fillStyle = '#000'; g.fillRect(0, 0, W, bh); g.fillRect(0, H - bh, W, bh); g.restore(); }   /* cinema bars */
      g.restore(); } catch (e) { /* only a look */ }
    return r;
  };
  // ---------------- the constellation wheel (Caleb 2026-12-20): bottom left by the mana crystal, while you hold the bow ----------------
  // A stone heptagon, one side for each constellation with its stars in it; the one you have turns to the top under a
  // silver pointer. Scroll while holding right click, or with the mouse over the wheel. Hover a side: its summary shows
  // in the help box (bottom right). The middle shows the wait after a throw. Kept as its own piece so other mechanics can use one later.
  const SUM = {   /* (Caleb 00:47) it stays in the sky; every star strikes at once, then its own attack, then one giant beam */
    orion: ['The Hunter', 'Every star strikes a different enemy and marks it; then the marked are hunted down again. Ends in one giant beam.'],
    scorpius: ['The Sting', 'Every star falls on the strongest enemy; then a poison nebula spreads round it. Ends in one giant beam.'],
    cassiopeia: ['The Throne', 'Stars fall in a ring and freeze everything inside; then ice spikes erupt under each one (double if frozen). Ends in one giant beam.'],
    leo: ['The Lion', 'Stars fall in a sweeping line; then a roar from the sky throws everyone back and stuns them. Ends in one giant beam.'],
  };


  const WL = 92, WSC = 1.52, wcv = document.createElement('canvas'); wcv.id = 'v4conswheel'; wcv.width = wcv.height = WL;   /* the wheel the same size as before, with a rock socket round it */
  wcv.style.cssText = 'position:absolute;image-rendering:pixelated;z-index:6;pointer-events:auto;display:none;width:' + WL * WSC + 'px;height:' + WL * WSC + 'px';
  let wOver = false, wHover = -1, wRot = 0, wFlash = 0, wDrawn = -1, wKey = '';
  const NS = () => ORDER.length, WC = WL / 2, WR = ORDER.length <= 4 ? 37 : 33, RS = (12 + WR * Math.cos(Math.PI / ORDER.length)) / 2 + 1;   /* RS: where each side's stars sit */
  const vtx = (i, r, rot) => { const a = -Math.PI / 2 + (i + 0.5) * 2 * Math.PI / NS() + rot; return [WC + Math.cos(a) * r, WC + Math.sin(a) * r]; };   /* corners sit between the sides' middles */
  const midA = (i, rot) => -Math.PI / 2 + i * 2 * Math.PI / NS() + rot;
  function wedgeAt(mx, my) { const dx = mx - WC, dy = my - WC, d = Math.hypot(dx, dy); if (d < 12 || d > WR + 1) return -1; let a = Math.atan2(dy, dx) - (-Math.PI / 2 + wRot); a = ((a % 6.2832) + 6.2832) % 6.2832; return Math.round(a / (2 * Math.PI / NS())) % NS(); }
  const hs2 = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
  // the rock socket: the same stone as the crystal corner, a carved groove and a lit lip round the wheel, fading out at its edge
  const rock = (() => { const c = document.createElement('canvas'); c.width = c.height = WL; const x = c.getContext('2d'), img = x.createImageData(WL, WL), D = img.data, n = ORDER.length;
    const inP = (px, py, r) => { for (let i = 0; i < n; i++) { const a0 = -Math.PI / 2 + (i - 0.5) * 2 * Math.PI / n, a1 = a0 + 2 * Math.PI / n, ax = WC + Math.cos(a0) * r, ay = WC + Math.sin(a0) * r, bx = WC + Math.cos(a1) * r, by = WC + Math.sin(a1) * r; if ((bx - ax) * (py - ay) - (by - ay) * (px - ax) < 0) return false; } return true; };
    for (let py = 0; py < WL; py++) for (let px = 0; px < WL; px++) { const cx = px + 0.5, cy = py + 0.5, r = Math.hypot(cx - WC, cy - WC); if (r > WC) continue;
      const n2 = hs2(px, py) * 10 + hs2(Math.floor(px / 4), Math.floor(py / 4)) * 14; let c = [11 + n2 * 0.55, 10 + n2 * 0.55, 14 + n2 * 0.55];
      if (hs2(px * 3, py * 5) > 0.93) c = c.map((v) => v - 10);   /* pits in the stone */
      if (r < WR + 6) c = c.map((v) => v * 0.6);   /* the hollow it sits in */
      if (Math.abs(r - WR - 5) < 1) c = [14, 12, 18]; else if (Math.abs(r - WR - 6.3) < 0.6) c = c.map((v) => v + 12);   /* carved groove, its lit lip */
      const fade = Math.min(1, (1 - r / WC) * 5), k = (py * WL + px) * 4; D[k] = c[0]; D[k + 1] = c[1]; D[k + 2] = c[2]; D[k + 3] = Math.round(120 + 115 * Math.max(0, fade)) * (fade > 0 ? 1 : 0); }
    x.putImageData(img, 0, 0); return c; })();
  function drawWheel(dt) {
    const x = wcv.getContext('2d'), n = NS(), tgt = -pickI * 2 * Math.PI / n; let d = tgt - wRot; if (!(Math.abs(d) < 99)) d = d % 6.2832 || 0; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; wRot += d * Math.min(1, dt * 12); if (Math.abs(d) < 0.002) wRot = tgt; wFlash = Math.max(0, wFlash - dt * 3);
    const now = performance.now() / 1000, cdK = rCd > 0 ? 1 - rCd / Math.max(0.01, rCdMax) : 1, key = [wRot.toFixed(3), wHover, pickI, Math.round(cdK * 40), Math.floor(now * 8), wFlash > 0].join();
    if (key === wKey) return; wKey = key;   /* only redrawn when something changes (stars twinkle 8 times a second) */
    x.clearRect(0, 0, WL, WL); if (!(RW.v4hud && RW.v4hud.wheelSocket)) x.drawImage(rock, 0, 0);   /* (Caleb 00:18) it sits in a hollow of the crystals' own rock now */
    const img = x.getImageData(0, 0, WL, WL), D = img.data;
    const inPoly = (px, py, r) => { for (let i = 0; i < n; i++) { const [ax, ay] = vtx(i - 1, r, wRot), [bx, by] = vtx(i, r, wRot); if ((bx - ax) * (py - ay) - (by - ay) * (px - ax) < 0) return false; } return true; };
    const put = (px, py, c, a) => { px |= 0; py |= 0; if (px < 0 || py < 0 || px >= WL || py >= WL) return; const k = (py * WL + px) * 4, A = a == null ? 1 : a; D[k] = D[k] * (1 - A) + c[0] * A; D[k + 1] = D[k + 1] * (1 - A) + c[1] * A; D[k + 2] = D[k + 2] * (1 - A) + c[2] * A; D[k + 3] = Math.max(D[k + 3], 255 * A); };
    const NEB = [[0, 0, 0], [2, 2, 8], [4, 5, 14], [8, 10, 24], [12, 16, 36], [18, 24, 48]];
    // the black space crystal: each side a facet lit from the top left, a faint nebula and star specks inside, silver edges
    for (let py = 0; py < WL; py++) for (let px = 0; px < WL; px++) { const cx = px + 0.5, cy = py + 0.5; if (!inPoly(cx, cy, WR)) continue;
      const r = Math.hypot(cx - WC, cy - WC), edge = !inPoly(cx, cy, WR - 1), lip = !edge && !inPoly(cx, cy, WR - 2.2);
      let a = Math.atan2(cy - WC, cx - WC) - (-Math.PI / 2 + wRot); a = ((a % 6.2832) + 6.2832) % 6.2832; const w = Math.round(a / (2 * Math.PI / n)) % n;
      const fa = midA(w, wRot), lit = Math.max(0, -Math.cos(fa) * 0.55 - Math.sin(fa) * 0.65);   /* facing the light, top left */
      const neb = hs2(Math.floor(px / 3) + w * 7, Math.floor(py / 3)) * 0.6 + lit * 2.2 + (r / WR) * 1.4; let c = NEB[Math.max(0, Math.min(5, Math.floor(neb * 1.6)))].slice();
      if (hs2(px * 7 + w, py * 3) > 0.985) c = [150, 170, 220];   /* star specks inside the crystal */
      if (w === pickI && r > 12) c = [c[0] + 6, c[1] + 12, c[2] + 34 + 10 * Math.sin(now * 3)];   /* the chosen side glows */
      if (w === wHover && w !== pickI && r > 12) c = c.map((v) => v + 9);
      { let aa = Math.atan2(cy - WC, cx - WC) - (-Math.PI / 2 + wRot) - Math.PI / n; aa = ((aa % (2 * Math.PI / n)) + 2 * Math.PI / n) % (2 * Math.PI / n); const off = Math.min(aa, 2 * Math.PI / n - aa) * r; if (off < 0.7 && r > 12) c = [110, 118, 140]; }   /* silver seams between the sides */
      if (lip) c = w === pickI ? [200, 225, 255] : [150 + lit * 80, 158 + lit * 80, 180 + lit * 70]; if (edge) c = [24, 26, 40];
      { const desc = wHover >= 0 ? wHover : pickI; if (w === desc && r > 12) { let aa = Math.atan2(cy - WC, cx - WC) - (-Math.PI / 2 + wRot) - Math.PI / n; aa = ((aa % (2 * Math.PI / n)) + 2 * Math.PI / n) % (2 * Math.PI / n); const off = Math.min(aa, 2 * Math.PI / n - aa) * r; if (off < 1.3 || r < 13.5 || lip) c = [235, 242, 255]; } }   /* (Caleb) the side the tip talks about is outlined */
      put(px, py, c); }
    // each side's stars, small (bright stars bigger)
    ORDER.forEach((key2, i) => { const C = SKY[key2], a = midA(i, wRot), cx = WC + Math.cos(a) * RS, cy = WC + Math.sin(a) * RS, S = 12, sel = i === pickI;
      const pts = C.st.map(([sx, sy]) => [cx - S / 2 + sx * S, cy - S / 2 + sy * S]);
      C.ln.forEach(([p0, p1]) => { const [ax, ay] = pts[p0], [bx, by] = pts[p1], L = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay))); for (let k = 0; k <= L; k++) { const m2 = TN(key2).mid.split(',').map(Number); put(ax + (bx - ax) * k / L, ay + (by - ay) * k / L, sel ? m2 : m2.map((v) => v * 0.5), sel ? 0.8 : 0.6); } });
      C.st.forEach(([sx, sy, mg], k) => { const [px, py] = pts[k], tw = 0.75 + 0.25 * Math.sin(now * 4 + k * 2 + i), col = sel ? TN(key2).hi.split(',').map(Number) : TN(key2).mid.split(',').map((v) => +v * 0.8);
        put(px, py, col, tw); if (mg <= 1.9) { [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([ox, oy]) => put(px + ox, py + oy, col, tw * 0.5)); } }); });
    // the middle: the chosen constellation bigger, in a round black gem; a silver ring fills back up during the wait
    for (let py = WC - 12; py <= WC + 12; py++) for (let px = WC - 12; px <= WC + 12; px++) { const r = Math.hypot(px + 0.5 - WC, py + 0.5 - WC); if (r > 11.5) continue;
      let c; if (r > 10.2) { let a = Math.atan2(py + 0.5 - WC, px + 0.5 - WC) + Math.PI / 2; a = ((a % 6.2832) + 6.2832) % 6.2832; c = a / 6.2832 <= cdK ? (cdK >= 1 ? [190, 210, 245] : [140, 160, 210]) : [30, 32, 44]; }
      else { const nb = hs2(px >> 1, py >> 1) * 0.5 + (1 - r / 10) * 0.6; c = NEB[Math.min(5, Math.floor(nb * 3))].slice(); c[2] += 6; }
      put(px, py, c); }
    { const C = SKY[ORDER[pickI]], S = 15, ready = rCd <= 0, pts = C.st.map(([sx, sy]) => [WC - S / 2 + sx * S, WC - S / 2 + sy * S]);
      C.ln.forEach(([p0, p1]) => { const [ax, ay] = pts[p0], [bx, by] = pts[p1], L = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay))); for (let k = 0; k <= L; k++) put(ax + (bx - ax) * k / L, ay + (by - ay) * k / L, TN(ORDER[pickI]).mid.split(',').map(Number), ready ? 0.75 : 0.4); });
      C.st.forEach(([sx, sy, mg], k) => { const [px, py] = pts[k], tw = 0.7 + 0.3 * Math.sin(now * 5 + k * 1.7), A = (ready ? 1 : 0.5) * tw; put(px, py, [255, 255, 255], A); if (mg <= 2.2) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([ox, oy]) => put(px + ox, py + oy, TN(ORDER[pickI]).hi.split(',').map(Number), A * 0.7)); }); }
    // the pointer: a silver notch on the rock at the top
    [[0, 0], [-1, -1], [0, -1], [1, -1], [-2, -2], [-1, -2], [0, -2], [1, -2], [2, -2]].forEach(([ox, oy]) => put(WC + ox, WC - WR - 1 + oy, oy === -2 ? [120, 130, 150] : [230, 236, 250]));
    if (wFlash > 0) for (let py = 0; py < WL; py++) for (let px = 0; px < WL; px++) { if (Math.hypot(px + 0.5 - WC, py + 0.5 - WC) > WR) continue; const kk = (py * WL + px) * 4; D[kk] = Math.min(255, D[kk] + 70 * wFlash); D[kk + 1] = Math.min(255, D[kk + 1] + 85 * wFlash); D[kk + 2] = Math.min(255, D[kk + 2] + 120 * wFlash); }
    x.putImageData(img, 0, 0);
  }
  ON_PICK = () => { wFlash = 1; };
  wcv.addEventListener('mouseenter', () => (wOver = true));
  wcv.addEventListener('mouseleave', () => { wOver = false; wHover = -1; });
  wcv.addEventListener('mousemove', (e) => { const r = wcv.getBoundingClientRect(), w = wedgeAt((e.clientX - r.left) / r.width * WL, (e.clientY - r.top) / r.height * WL); if (w !== wHover) wHover = w; });
  wcv.addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); });   /* clicking the wheel doesn't shoot */
  wcv.addEventListener('contextmenu', (e) => e.preventDefault());
  // ---------------- the tip above the wheel (Caleb 2026-12-20): always shows what the chosen constellation does ----------------
  // its star picture, name and job, and a silver line down to its side of the wheel (the chosen one is under the pointer
  // at the top); hovering another side shows that one instead, with the line moving to it
  const tipEl = document.createElement('div'); tipEl.id = 'v4constip';
  tipEl.style.cssText = 'position:absolute;z-index:6;pointer-events:none;display:none;font-family:VT323,monospace;color:#e8dcc8;background:linear-gradient(rgba(40,30,14,.9),rgba(24,18,8,.92));box-shadow:0 0 0 2px #2a1e08,0 0 0 3px #d8b060,inset 0 0 0 1px rgba(255,230,160,.35);padding:4px 8px 5px 6px;width:250px;line-height:1.05';
  const tipPic = document.createElement('canvas'); tipPic.width = 30; tipPic.height = 22; tipPic.style.cssText = 'float:left;width:60px;height:44px;image-rendering:pixelated;margin:2px 7px 0 0';
  const tipTxt = document.createElement('div'); tipEl.append(tipPic, tipTxt);
  const link = document.createElement('canvas'); link.id = 'v4conslink'; link.style.cssText = 'position:absolute;z-index:6;pointer-events:none;display:none;image-rendering:pixelated';
  let tipKey = '';
  function drawTip(key, chosen) { const C = SKY[key], x = tipPic.getContext('2d'); x.clearRect(0, 0, 30, 22); x.fillStyle = '#05060f'; x.fillRect(0, 0, 30, 22);
    const pts = C.st.map(([sx, sy]) => [2 + sx * 26, 2 + sy * 18]); x.fillStyle = 'rgba(' + TN(key).mid + ',0.9)';
    C.ln.forEach(([a, b]) => { const [ax, ay] = pts[a], [bx, by] = pts[b], L = Math.ceil(Math.hypot(bx - ax, by - ay)); for (let k = 0; k <= L; k++) x.fillRect(Math.round(ax + (bx - ax) * k / L), Math.round(ay + (by - ay) * k / L), 1, 1); });
    C.st.forEach(([sx, sy, mg], k) => { const [px, py] = pts[k]; x.fillStyle = '#ffffff'; x.fillRect(Math.round(px), Math.round(py), 1, 1); if (mg <= 2) { x.fillStyle = 'rgba(' + TN(key).hi + ',0.75)'; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([ox, oy]) => x.fillRect(Math.round(px) + ox, Math.round(py) + oy, 1, 1)); } });
    tipTxt.innerHTML = '<div style="color:' + TN(key).hex + ';font-size:17px">' + C.name + ' <span style="color:' + TN(key).hex + ';opacity:.75">\u00B7 ' + SUM[key][0] + '</span></div><div style="font-size:15px">' + SUM[key][1] + '</div><div style="font-size:14px;color:#a8a0b8">' + (chosen ? 'Hold right click 3 s, let go \u00B7 ' : 'Scroll to choose \u00B7 ') + consCd(key) + ' s wait</div>'; }
  function placeTip() { if (!wcv.parentNode) return; if (!tipEl.parentNode) wcv.parentNode.append(link, tipEl);
    const i = wHover >= 0 ? wHover : pickI, key = ORDER[i], chosen = i === pickI, k2 = key + chosen;
    if (k2 !== tipKey) { tipKey = k2; drawTip(key, chosen); }
    const pr = wcv.parentNode.getBoundingClientRect(), wr = wcv.getBoundingClientRect(), U = wr.width / (WL * WSC) || 1, left = 8, bottom = Math.round((pr.bottom - wr.top) / U + 16);   /* U: the HUD's own scale (page px per screen px) */
    tipEl.style.left = left + 'px'; tipEl.style.bottom = bottom + 'px'; tipEl.style.display = 'none'; link.style.display = 'none'; return;   /* (Caleb 01:3x) the tip panel is hidden until the wheel's new use */
    // the line: from under the tip's picture down to the side's stars on the wheel
    const tr = tipEl.getBoundingClientRect(), sc = wr.width / WL, a = midA(i, wRot), sxp = wr.left + (WC + Math.cos(a) * RS) * sc, syp = wr.top + (WC + Math.sin(a) * RS) * sc, fx = tr.left + 34 * U, fy = tr.bottom + 1;
    const x0 = Math.min(fx, sxp) - 4, y0 = Math.min(fy, syp) - 4, w = Math.ceil((Math.abs(sxp - fx) + 8) / U), h = Math.ceil((Math.abs(syp - fy) + 8) / U), Z = 2;
    link.width = Math.max(1, Math.ceil(w / Z)); link.height = Math.max(1, Math.ceil(h / Z)); link.style.width = link.width * Z + 'px'; link.style.height = link.height * Z + 'px';
    link.style.left = Math.round((x0 - pr.left) / U) + 'px'; link.style.top = Math.round((y0 - pr.top) / U) + 'px'; link.style.display = 'block';
    const lx = link.getContext('2d'), ax = (fx - x0) / U / Z, ay = (fy - y0) / U / Z, bx = (sxp - x0) / U / Z, by = (syp - y0) / U / Z, L = Math.ceil(Math.hypot(bx - ax, by - ay)), now = performance.now() / 1000;
    lx.clearRect(0, 0, link.width, link.height); for (let k = 0; k <= L; k++) { const u = k / L, on = ((k + Math.floor(now * 10)) % 4) !== 0; lx.fillStyle = on ? (chosen ? '#dfe8ff' : '#9ab0e8') : 'rgba(150,170,255,0.35)'; lx.fillRect(Math.round(ax + (bx - ax) * u), Math.round(ay + (by - ay) * u), 1, 1); }
    lx.fillStyle = '#ffffff'; lx.fillRect(Math.round(bx) - 1, Math.round(by), 3, 1); lx.fillRect(Math.round(bx), Math.round(by) - 1, 1, 3); }   /* a little star where it touches the wheel */
  let wLast = performance.now();
  function wTick(now) { const dt = Math.min(0.1, (now - wLast) / 1000); wLast = now;
    try { const show = WHEEL_ON && RW.game && RW.game.playing && !P.dead && holding() && !(window.V4Load && V4Load.covering) && !(RW.ui && RW.ui.blocking && RW.ui.blocking());
      if (show) { const hb = document.getElementById('hotbar'), hp = RW.v4hud && RW.v4hud.crystal; if (hb && !wcv.parentNode) hb.parentNode.append(wcv);
        if (RW.v4hud && RW.v4hud.wheelSpot && wcv.parentNode) { RW.v4hud.wheelSocket(true); const pr = wcv.parentNode.getBoundingClientRect(), sp = RW.v4hud.wheelSpot(), wr = wcv.getBoundingClientRect(), U = (wr.width / (WL * WSC)) || 1; wcv.style.left = Math.round((sp.x - pr.left) / U - WL * WSC / 2) + 'px'; wcv.style.bottom = Math.round((pr.bottom - sp.y) / U - WL * WSC / 2) + 'px'; }   /* centred in the rock's third hollow */
        else if (hp && hp.parentNode && wcv.parentNode) { const pr = wcv.parentNode.getBoundingClientRect(), hr = hp.getBoundingClientRect(); wcv.style.left = Math.round(hr.right - pr.left + 72 * 1.35 * 0.95 - 8) + 'px'; wcv.style.bottom = Math.round(pr.bottom - hr.bottom + (hr.height - WL * WSC) / 2) + 'px'; }
        wcv.style.display = 'block'; drawWheel(dt); placeTip(); }
      else if (wcv.style.display !== 'none') { wcv.style.display = 'none';   /* the hollow stays, empty (Caleb) */ tipEl.style.display = 'none'; link.style.display = 'none'; wOver = false; wHover = -1; }
    } catch (e) { /* only the HUD */ }
    requestAnimationFrame(wTick); }
  requestAnimationFrame(wTick);
  RW.v4bow = { rodAt: (x, y) => RODS.push({ x, y: y - 400, ty: y, vy: 4600, wait: 0, dmg: 100, tr: [] }), sbDbg: () => { if (!SB) return null; const G = sbGeo(); return { lit: SB.lit.size, n: SBN, whole: SB.whole, pts: SBP.all.map(([f, vv]) => G.at(f, vv)), cam: RW.cam, view: RW.view }; }, rods: () => RODS.length, picked: () => (SKY[pickCons()] || {}).name, give() { P.add(ID, 1); P.add('v4arrow_wood', 250); P.add('v4arrow_fire', 100); P.add('v4arrow_poison', 100);   /* (Caleb) arrows with it from F9 */ RW.ui && RW.ui.dirty && RW.ui.dirty(); RW.ui && RW.ui.toast && RW.ui.toast('The Last Constellation: click to shoot, hold to charge (up to 3 s), release for the comet.'); }, ID };
})(window.RW);

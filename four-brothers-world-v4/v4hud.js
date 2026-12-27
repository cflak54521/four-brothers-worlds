// © 2026 Isaac Flake. All Rights Reserved.
// v4hud (Caleb 2026-12-08, batch 2c: the game screen)
//  * Health is a big glowing red 3D gem that slowly turns (lit from the top left, a shadow under it) left of the hotbar (about 190 px): it drains from the top down and goes dark.
//    Rings around it: stamina (yellow) and, when you're under water and losing air, air (white).
//    A little heart glows inside it and the crystal beats like a heart (faster when you're low).
//    Smooth and even at full health; the more you're hurt, the more chipped, cloudy and uneven it gets (Caleb 2026-12-11).
//  * Mana is its own smaller diamond beside it, only once you have magic: blue shifting to purple, a glowing rune inside,
//    tiny sparkles orbiting it, and it floats gently up and down.
//  * Numbers show when you point at them. Getting hurt: a quick white flash and a tiny shake.
//  * Rock heroes start with 100 health (was 110).
(function (RW) {
  'use strict';
  const P = RW.player, U = RW.ui;
  if (!P || !U) return;
  if (RW.HEROES) Object.values(RW.HEROES).forEach((h) => { if (h && h.start === 'rock' && h.hp > 100) h.hp = 100; });

  const css = document.createElement('style'); css.textContent = `
.v4crys{position:absolute;image-rendering:pixelated;z-index:6;pointer-events:auto;display:none}
#hpbar,#stbar,#mpbar,#brbar{display:none !important}
#bars.v4empty{display:none}
/* minimap: top right, chipped pixel frame, a bit see-through (Caleb 2026-12-11) */
#v3mini{left:auto !important;right:38px !important;top:calc(12px + env(safe-area-inset-top,0px)) !important;border:3px solid #2a2532 !important;opacity:.82 !important;
  clip-path:polygon(0 6px,3px 6px,3px 3px,6px 3px,6px 0,calc(100% - 6px) 0,calc(100% - 6px) 3px,calc(100% - 3px) 3px,calc(100% - 3px) 6px,100% 6px,100% calc(100% - 6px),calc(100% - 3px) calc(100% - 6px),calc(100% - 3px) calc(100% - 3px),calc(100% - 6px) calc(100% - 3px),calc(100% - 6px) 100%,6px 100%,6px calc(100% - 3px),3px calc(100% - 3px),3px calc(100% - 6px),0 calc(100% - 6px))}
#v4depth{border-color:#2a2532 !important;opacity:.82}
#v3minibtn{left:auto !important;right:38px !important;top:calc(130px + env(safe-area-inset-top,0px)) !important;opacity:.75}
#v2coins{left:16px !important;right:auto !important;transform:none !important}
/* hotbar: see-through slots like the bag, no bar behind; the picked slot gets a gold pixel outline and grows a little */
#hotbar{background:none !important;border:0 !important;box-shadow:none !important;gap:4px}
#hotbar .slot{background:rgba(14,12,19,.45) !important;border-color:rgba(70,64,82,.5) !important;box-shadow:inset 0 2px 0 rgba(0,0,0,.35) !important;transition:transform .08s steps(2)}
#hotbar .slot.sel{border-color:#d8b060 !important;box-shadow:0 0 0 2px #d8b060,inset 0 2px 0 rgba(0,0,0,.35) !important;transform:scale(1.12);z-index:1;background:rgba(40,32,18,.55) !important}`;
  document.head.append(css);

  const RED = { full: [[255, 156, 150], [234, 62, 72], [176, 26, 44], [104, 10, 28]], lit: [255, 200, 190], line: [255, 160, 150], edge: [30, 6, 10], glow: [200, 30, 40],
    empty: [[70, 36, 44], [54, 28, 36], [44, 22, 30], [32, 14, 22]] };
  const PURPLE = { full: [[226, 180, 255], [170, 110, 240], [116, 56, 196], [66, 26, 130]], lit: [240, 220, 255], line: [220, 190, 255], edge: [16, 8, 30], glow: [130, 60, 220],
    empty: [[60, 44, 76], [48, 34, 64], [38, 26, 52], [26, 18, 40]] };
  const mix = (A, B, k) => { const m = (a, b) => (Array.isArray(a) ? a.map((v, i) => m(v, b[i])) : a + (b - a) * k); const o = {}; Object.keys(A).forEach((n) => (o[n] = m(A[n], B[n]))); return o; };
  const HEART = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
  const RUNE = ['.##..', '#....', '#....', '.##..'];
  const BLUE = { full: [[170, 214, 255], [90, 150, 245], [50, 96, 204], [26, 54, 140]], lit: [210, 235, 255], line: [170, 210, 255], edge: [8, 12, 30], glow: [50, 100, 220],
    empty: [[40, 48, 72], [32, 38, 60], [26, 30, 50], [18, 22, 38]] };

  function make(id, L, SC) { const c = document.createElement('canvas'); c.id = id; c.className = 'v4crys'; c.width = L; c.height = L; c.style.width = c.style.height = L * SC + 'px'; return c; }
  const hpC = make('v4crys', 96, 1.35), mpC = make('v4mana', 72, 1.35); // same size on screen, 4x the pixels (Caleb 2026-12-11)
  const st = { hp: { shown: 1, last: null, flash: 0, shake: 0 }, mp: { shown: 1, last: null, flash: 0, shake: 0 } };
  let t = 0;

  // a real little 3D gem: six sides, a short crown on top and a long point below, turning slowly.
  // Each face is lit by how much it faces the light (top left, in front), so it looks solid.
  const LV = (() => { const v = [-0.55, -0.65, -0.55], n = Math.hypot(...v); return v.map((c) => c / n); })();
  // a diamond: points at the top and bottom, widest in the middle (a tall square on its corner), cut into many facets:
  // ten sides, and a ring of smaller facets halfway up and halfway down, so the outline stays a clean diamond
  // (this site, 12-26: lag) the same gem, worked out with plain numbers: it used to make thousands of little lists 25 times a second, 5 to 10 ms in Safari
  const GN = 20, GRY = [-0.82, -0.64, -0.46, -0.28, -0.1, 0.08, 0.26, 0.44, 0.62, 0.8], GR = GRY.length, jit = (i, j, k) => { const v = Math.sin(i * 12.9898 + j * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v) - 0.5; };
  const JT = new Float64Array(GR * GN * 3); for (let j = 0; j < GR; j++) for (let k = 0; k < GN; k++) for (let i = 0; i < 3; i++) JT[(j * GN + k) * 3 + i] = jit(i + 1, j, k);
  const FI = []; for (let k = 0; k < GN; k++) { const k1 = (k + 1) % GN, T = GR * GN, B = T + 1, RL = GR - 1; FI.push([T, k, k1], [B, RL * GN + k, RL * GN + k1]); for (let j = 0; j < RL; j++) { const a = j * GN, b = a + GN; FI.push([a + k, b + k, b + k1], [a + k, b + k1, a + k1]); } }
  const VX = new Float64Array(GR * GN + 2), VY = VX.slice(), VZ = VX.slice(), GB = {}, FT = new Float64Array(FI.length), hsh = (a, b2) => { const v = Math.sin(a * 91.7 + b2 * 47.3) * 43758.5; return v - Math.floor(v); }; FI.forEach((q, f) => { FT[f] = hsh(f, 3) - 0.5; });
  function gem(L, CX, CY, DW, DH, rot, tilt, rough) {
    rough = rough == null ? 1 : rough; // 0 = smooth and even, 1 = badly chipped
    // rough-cut, not perfect: each corner is nudged a little (always the same way), like a stone chipped by hand
    const h = Math.PI / GN, cr = Math.cos(tilt), sr = Math.sin(tilt), B0 = GB[L] || (GB[L] = { id: new Int16Array(L * L), br: new Float32Array(L * L) }), id = B0.id.fill(-1), br = B0.br.fill(0);
    const vert = (n, x, y, z) => { VX[n] = x; VY[n] = y * cr - z * sr; VZ[n] = y * sr + z * cr; };
    for (let j = 0; j < GR; j++) { const y = DH * GRY[j], r = DW * (1 - Math.abs(GRY[j])), off = j % 2 ? 0 : h; for (let k = 0; k < GN; k++) { const n = j * GN + k, a = rot + off + (k + JT[n * 3] * 0.8 * rough) * Math.PI * 2 / GN, rr = r * (1 + JT[n * 3 + 1] * 0.42 * rough); vert(n, Math.cos(a) * rr, y + JT[n * 3 + 2] * DH * 0.13 * rough, Math.sin(a) * rr); } }   // many rings: lots of faces
    vert(GR * GN, DW * 0.12 * rough, -DH * (1 - 0.03 * rough), DW * 0.05 * rough); vert(GR * GN + 1, -DW * 0.1 * rough, DH, -DW * 0.04 * rough);
    for (let f = 0; f < FI.length; f++) { const a = FI[f][0], b = FI[f][1], c = FI[f][2], ux = VX[b] - VX[a], uy = VY[b] - VY[a], uz = VZ[b] - VZ[a], vx = VX[c] - VX[a], vy = VY[c] - VY[a], vz = VZ[c] - VZ[a];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      if (nx * ((VX[a] + VX[b] + VX[c]) / 3) + ny * ((VY[a] + VY[b] + VY[c]) / 3) + nz * ((VZ[a] + VZ[b] + VZ[c]) / 3) < 0) { nx = -nx; ny = -ny; nz = -nz; } // point outward
      if (nz >= 0) continue; // facing away
      const lit = Math.max(0, nx * LV[0] + ny * LV[1] + nz * LV[2]), ax = VX[a] + CX, bx = VX[b] + CX, cx = VX[c] + CX, ay = VY[a] + CY, by = VY[b] + CY, cy = VY[c] + CY;
      const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(L - 1, Math.ceil(Math.max(ax, bx, cx))), y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(L - 1, Math.ceil(Math.max(ay, by, cy)));
      const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(den) < 1e-6) continue;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + 0.5, py = y + 0.5, w0 = ((by - cy) * (px - cx) + (cx - bx) * (py - cy)) / den, w1 = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) / den;
        if (w0 >= -0.001 && w1 >= -0.001 && 1 - w0 - w1 >= -0.001) { id[y * L + x] = f; br[y * L + x] = lit; } } }
    return B0;
  }
  function crystal(cv, frac, pal, rings, S, dt, o) {
    o = o || {};
    const L = cv.width, g = S.g || (S.g = cv.getContext('2d')), img = S.img || (S.img = g.createImageData(L, L)), d = img.data; d.fill(0);
    const CX = L / 2, CY = L / 2 + 0.5, HH = o.hh ? L * o.hh : rings.length ? L * 0.38 : L * 0.42, HW = HH * 0.68;
    const BS = 1 + (o.beat || 0) * 0.06, DH = HH * BS, DW = HW * BS; // the gem beats; the rings stay still
    S.shown += (frac - S.shown) * Math.min(1, dt * 8);
    S.rot = (S.rot || 0) + dt * (o.spin || 0.22);
    const put = (x, y, r, gg, b, a) => { const i = (y * L + x) * 4; if (a >= 255) { d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = 255; return; } const A = a / 255, B = d[i + 3] / 255, O = A + B * (1 - A); if (O <= 0) return;
      d[i] = (r * A + d[i] * B * (1 - A)) / O; d[i + 1] = (gg * A + d[i + 1] * B * (1 - A)) / O; d[i + 2] = (b * A + d[i + 2] * B * (1 - A)) / O; d[i + 3] = O * 255; };
    const top = CY - DH, bot = CY + DH, lvl = bot - S.shown * (bot - top), red = pal === RED;
    const pulse = 0.75 + 0.25 * Math.sin(t * 2.4), low = frac < 0.25 ? 0.55 + 0.45 * Math.sin(t * 9) : 1;
    const PX = L / 48, R0 = HH + 1.6 * PX, ringW = 2.4 * PX, gap = 0.6 * PX; // PX: how many pixels one old pixel is now
    const mark = o.mark, MW = mark ? mark[0].length : 0, MH = mark ? mark.length : 0, MS = (o.markS || 2) * PX | 0, MX = Math.round(CX - MW * MS / 2), MY = Math.round(CY + HH * (o.markY || 0) - MH * MS / 2), atm = (i, j) => i >= 0 && j >= 0 && i < MW && j < MH && mark[j][i] === '#';
    const sx = S.shake > 0 ? Math.round(Math.random() * 2 - 1) : 0, sy = S.shake > 0 ? Math.round(Math.random() * 2 - 1) : 0; // hurt: only the gem shakes
    const rough = o.rough == null ? 1 : o.rough, G3 = gem(L, CX + sx, CY + sy, DW, DH, S.rot, 0.08, rough), ID = G3.id, BR = G3.br, RO = R0 + rings.length * (ringW + gap);
    const at3 = (x, y) => (x < 0 || y < 0 || x >= L || y >= L ? -1 : ID[y * L + x]), E0 = pal.empty[0], F0 = pal.full[0], LT = pal.lit, tk = (0.06 + 0.16 * rough) * (red ? 0.5 : 1), CK = 1.25 + (1 - rough) * 0.6, FK = 0.965 + (1 - rough) * 0.03, LK = low + (1 - low) * 0.6, LW = L * 0.7;
    for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
      const rdx = x + 0.5 - CX, rdy = y + 0.5 - CY, r = Math.hypot(rdx, rdy), f = ID[y * L + x]; if (f < 0 && r >= RO + 5 * PX) continue;
      const px = x + 0.5 - sx, py = y + 0.5 - sy;
      if (r < R0 - 0.5) { const gl = Math.max(0, 1 - r / (R0 - 0.5)) * S.shown * pulse; if (gl > 0.04) put(x, y, pal.glow[0], pal.glow[1], pal.glow[2], Math.round(Math.round(gl * 4) / 4 * (red ? 45 : 85))); } // round soft glow
      // a soft shadow under the point
      { const ex = (px - CX) / (DW * 0.9), ey = (py - (CY + DH + 1.2 * PX)) / (1.6 * PX); if (ex * ex + ey * ey < 1) put(x, y, 0, 0, 0, 120); }
      if (r >= R0) for (let k = 0; k < rings.length; k++) { const rg = rings[k], a0 = R0 + k * (ringW + gap), a1 = a0 + ringW; if (r < a0 || r >= a1) continue;
        let a = Math.atan2(rdx, -rdy) / (Math.PI * 2); if (a < 0) a += 1;
        if (a <= rg.f) { const c = rg.blink && Math.sin(t * 12) > 0 ? rg.blink : rg.col; put(x, y, c[0], c[1], c[2], 255); if (r < a0 + 0.7 * PX) put(x, y, 255, 255, 230, 90); }
        else put(x, y, rg.dark[0], rg.dark[1], rg.dark[2], 200);
        if (r >= a1 - 0.8 * PX) put(x, y, 8, 7, 10, 120); }
      if (f < 0) continue; const fl = at3(x - 1, y), fr = at3(x + 1, y), fu = at3(x, y - 1), fd = at3(x, y + 1);
      if (fl < 0 || fr < 0 || fu < 0 || fd < 0) { put(x, y, pal.edge[0], pal.edge[1], pal.edge[2], 255); continue; } // outline
      const full = py >= lvl, b = Math.max(0, Math.min(1, (BR[y * L + x] - 0.2) / 0.7)); // stretched: strong light and shadow
      const S4 = (full ? pal.full : pal.empty)[Math.max(0, Math.min(3, Math.round((1 - b) * 3)))]; // flat faces: one of 4 shades each
      // not a pure stone (Caleb 2026-12-11): each face a slightly different tint, cloudy patches and a few dark flecks inside
      const tint = FT[f] * tk, H0 = full ? F0 : E0; let c0 = S4[0] * (1 + tint), c1 = S4[1] * (1 - tint * 0.6), c2 = S4[2] * (1 + tint * 0.4), k;
      if (Math.sin(px * 0.55 + f * 1.3) + Math.sin(py * 0.47 - f * 0.9) > CK) { c0 += (H0[0] - c0) * 0.3; c1 += (H0[1] - c1) * 0.3; c2 += (H0[2] - c2) * 0.3; }
      if (hsh(x * 13 + f, y * 7) > FK) { c0 *= 0.45; c1 *= 0.45; c2 *= 0.45; }
      if (fl !== f || fu !== f) { k = red ? (full ? 0.84 : 0.88) : (full ? 0.5 : 0.65); c0 *= k; c1 *= k; c2 *= k; }   /* (Caleb) health gem: softer face edges */      // facet edges: a dark line...
      else if (fr !== f || fd !== f) { const l = full ? LT : E0; k = red ? 0.06 : 0.4; c0 += (l[0] - c0) * k; c1 += (l[1] - c1) * k; c2 += (l[2] - c2) * k; } // ...and a light one, so each face stands out
      if (full) {
        if (b > 0.9) { k = red ? 0.3 : 0.75; c0 += (LT[0] - c0) * k; c1 += (LT[1] - c1) * k; c2 += (LT[2] - c2) * k; }   /* (Caleb 2026-12-12) health gem less shiny */                            // a face turned right at the light
        if (b > 0.99 && !red) c0 = c1 = c2 = 255;                                                          // the shiny spot
        if (f % 2 === 1 && (x + y) % 2 === 0 && Math.sin(px * 1.7 + t * 2) + Math.sin(py * 1.3 - t * 1.4) > 1.6) { k = red ? 0.12 : 0.4; c0 += (LT[0] - c0) * k; c1 += (LT[1] - c1) * k; c2 += (LT[2] - c2) * k; } // inner fire
        if (py < lvl + PX) { c0 = pal.line[0]; c1 = pal.line[1]; c2 = pal.line[2]; }                                                      // the surface line
        if (!red) { const sh = ((px - py * 0.6 - t * 11) % LW + LW) % LW; if (sh < 1.4 * PX) { c0 = 255; c1 = 240; c2 = 236; } // a glint
          if ((x * 7 + y * 13) % 41 === 0 && Math.sin(t * 3 + x) > 0.6) c0 = c1 = c2 = 255; }             // tiny sparkles
        c0 *= LK; c1 *= LK; c2 *= LK;
      }
      if (mark) { const mx = Math.floor((x - sx - MX) / MS), my = Math.floor((y - sy - MY) / MS);
        if (atm(mx, my)) { const c = full ? o.markCol : o.markDim; c0 = c[0]; c1 = c[1]; c2 = c[2]; }
        else if (atm(Math.floor((x - MX + 1) / MS), my) || atm(Math.floor((x - MX - 1) / MS), my) || atm(mx, Math.floor((y - MY + 1) / MS)) || atm(mx, Math.floor((y - MY - 1) / MS))) {
          if (full && o.markEdge) { c0 = o.markEdge[0]; c1 = o.markEdge[1]; c2 = o.markEdge[2]; } else { k = full ? 0.55 : 0.7; c0 *= k; c1 *= k; c2 *= k; } } }
      if (S.flash > 0) { c0 += (255 - c0) * 0.8; c1 += (255 - c1) * 0.8; c2 += (255 - c2) * 0.8; }
      put(x, y, c0, c1, c2, 255);
    }
    // sparkles orbiting (mana)
    for (let k = 0; k < (o.orbit || 0); k++) { const a = t * 1.3 + k * Math.PI * 2 / o.orbit, rx = DW + 6 * PX, ry = DH * 0.55, sx2 = Math.round(CX + Math.cos(a) * rx), sy2 = Math.round(CY + Math.sin(a) * ry);
      const front = Math.sin(a) > 0, tw = 0.6 + 0.4 * Math.sin(t * 6 + k * 2); if (!front && at3(sx2, sy2) >= 0) continue;
      [[0, 0, 255], [1, 0, 150], [-1, 0, 150], [0, 1, 150], [0, -1, 150]].forEach(([ox, oy, al]) => { const X = sx2 + ox, Y = sy2 + oy, c = ox || oy ? pal.full[0] : pal.lit; if (X >= 0 && Y >= 0 && X < L && Y < L) put(X, Y, c[0], c[1], c[2], al * tw); }); }
    g.putImageData(img, 0, 0);
    const fy = o.float ? Math.round(Math.sin(t * 1.6) * 3) : 0, tr = fy ? '0 ' + fy + 'px' : '';
    if (S.tr !== tr) { S.tr = tr; cv.style.translate = tr; }
  }
  const hurt = (S, v) => { if (S.last != null && v < S.last - 0.01) { S.flash = 0.12; S.shake = 0.2; } S.last = v; };
  const tickS = (S, dt) => { S.flash = Math.max(0, S.flash - dt); S.shake = Math.max(0, S.shake - dt); };

  // a carved stone corner piece the gems sit in (Caleb 2026-12-11): a quarter-round slab, rough edge, the rings' groove cut into it
  let CW = 84; const CH = 52, CS = 3, corner = document.createElement('canvas'); corner.id = 'v4corner'; corner.className = 'v4crys'; corner.width = CW; corner.height = CH;
  corner.style.cssText = 'left:0;bottom:0;width:' + CW * CS + 'px;height:' + CH * CS + 'px;z-index:5;pointer-events:none';
  // (this site, Caleb 2026-12-21) a third hollow for the constellation wheel, in the same rock, when the bow is out
  const WH = [101, 22], WHR = 19; let ext = false;
  function paintCorner(on) { ext = !!on; CW = ext ? 128 : 84; corner.width = CW; corner.style.width = CW * CS + 'px';
    const g = corner.getContext('2d'), img = g.createImageData(CW, CH), d = img.data, hsh = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return v - Math.floor(v); };
    const HC = [23, 22], HR = 21, MC = [58, 19], MR = 15; // health and mana spots (corner pixels from the bottom left)
    const inside0 = (x, y) => { const e = Math.pow(x / 84, 2.2) + Math.pow(y / CH, 2.2); return e < 1 - hsh(Math.floor(x / 3), Math.floor(y / 3)) * 0.06; };
    const inside = (x, y) => inside0(x, y) || (ext && ((Math.hypot(x - WH[0], y - WH[1]) < WHR + 6 - hsh(Math.floor(x / 3), Math.floor(y / 3)) * 2) || (x > 60 && x < WH[0] && y < 30 - (x - 60) * 0.12 - hsh(Math.floor(x / 3), 7) * 2)));   /* the corner, plus a lobe for the wheel joined by a ridge */
    for (let py = 0; py < CH; py++) for (let x = 0; x < CW; x++) { const y = CH - 1 - py; if (!inside(x, y)) continue;
      const edge = !inside(x + 1, y) || !inside(x, y + 1) || !inside(x + 1, y + 1), rim = !inside(x + 2, y + 2) || !inside(x + 3, y);
      const n = hsh(x, y) * 10 + hsh(Math.floor(x / 4), Math.floor(y / 4)) * 14; let c = [11 + n * 0.55, 10 + n * 0.55, 14 + n * 0.55];
      if (rim) c = c.map((v) => v + 7); if (edge) c = [6, 5, 8];
      if (hsh(x * 3, y * 5) > 0.93) c = c.map((v) => v - 10);                                    // pits in the stone
      const dh = Math.hypot(x - HC[0], y - HC[1]), dm = Math.hypot(x - MC[0], y - MC[1]), dw = ext ? Math.hypot(x - WH[0], y - WH[1]) : 999;
      if (dh < HR - 1 || dm < MR - 1 || dw < WHR - 1) c = c.map((v) => v * 0.55);                                 // the hollows the gems sit in
      if (Math.abs(dh - HR) < 1 || Math.abs(dm - MR) < 1 || Math.abs(dw - WHR) < 1) c = [14, 12, 18];                       // carved groove
      else if (Math.abs(dh - HR - 1.2) < 0.6 || Math.abs(dm - MR - 1.2) < 0.6 || Math.abs(dw - WHR - 1.2) < 0.6) c = c.map((v) => v + 12); // its lit lip
      const fade = Math.min(1, ext && x > 60 ? Math.min((WH[0] + WHR + 6 - x) / 4, (CH - y) / 8, 1) * 1 : (1 - Math.pow(x / 84, 2.2) - Math.pow(y / CH, 2.2)) * 6); // blends into the dark at its edge
      const i = (py * CW + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = Math.round(120 + 115 * Math.max(0, fade)); }
    g.putImageData(img, 0, 0);
  }
  paintCorner(true);   /* (Caleb 2026-12-21) the third hollow is always there, empty when unused */
  function place() {
    const hb = document.getElementById('hotbar'); if (!hb) return false;
    if (!hpC.parentNode) hb.parentNode.append(corner, mpC, hpC);
    const rc = hb.getBoundingClientRect(), pr = hb.parentNode.getBoundingClientRect(), base = Math.max(2, pr.bottom - rc.bottom - 10);
    hpC.style.right = 'auto'; hpC.style.left = Math.round(23.5 * CS - hpC.offsetWidth / 2) + 'px'; hpC.style.bottom = Math.round(22.5 * CS - hpC.offsetHeight / 2) + 'px'; // set into the corner stone
    mpC.style.right = 'auto'; mpC.style.left = Math.round(58.5 * CS - mpC.offsetWidth / 2) + 'px'; mpC.style.bottom = Math.round(19.5 * CS - mpC.offsetHeight / 2) + 'px';
    return true;
  }
  // (this site, 12-22: lag) the gems are painted 25 times a second, not on every frame, and their place is checked twice a second: this cost 5 ms on every frame of the game
  let lt = performance.now(), pt = 0, plT = 9, was = false;
  function frame(now) {
    if (now - lt < 38 && now >= lt) { requestAnimationFrame(frame); return; }
    const dt = Math.min(0.1, (now - lt) / 1000); lt = now; t += dt; plT += dt;
    const on = RW.game && RW.game.playing && !(window.V4Load && V4Load.covering); if (on !== was) { was = on; plT = 9; }
    const magic = on && P.spells && P.spells.length > 0;
    hpC.style.display = corner.style.display = on ? 'block' : 'none'; mpC.style.display = magic ? 'block' : 'none';
    if (on && (plT < 0.5 || (place() && ((plT = 0), true)))) {
      const max = P.maxHp ? P.maxHp() : 100; if (P.hp > max) P.hp = max; const hp = Math.max(0, P.hp || 0); hurt(st.hp, hp); tickS(st.hp, dt);
      const sm = P.maxStamina ? P.maxStamina() : 120, sf = Math.max(0, Math.min(1, (P.stamina == null ? sm : P.stamina) / sm));
      const rings = [{ f: sf, col: [242, 201, 76], dark: [34, 30, 24], blink: P.exhausted ? [230, 120, 40] : null }];
      if (P.maxBreath && P.breath < P.maxBreath - 0.01) rings.push({ f: Math.max(0, P.breath / P.maxBreath), col: [230, 240, 255], dark: [30, 34, 44], blink: P.breath <= 0 ? [255, 90, 90] : null });
      const per = hp / max < 0.25 ? 0.6 : 1.1, ph = (t % per) / per, beat = Math.max(0, 1 - ph / 0.12) + 0.6 * Math.max(0, 1 - Math.abs(ph - 0.22) / 0.08);
      crystal(hpC, hp / max, RED, rings, st.hp, dt, { rough: Math.min(1, Math.max(0, 1 - hp / max) * 1.3), mark: null, markS: 3, markY: 0.08, markCol: [255, 205, 214], markDim: [120, 54, 70], markEdge: [110, 10, 30], shine: true, beat: Math.min(1, beat) });
      if (magic) { const mm = P.maxMana ? P.maxMana() : 60, mv = Math.max(0, P.mana || 0); tickS(st.mp, dt); crystal(mpC, mv / mm, mix(BLUE, PURPLE, 0.5 + 0.5 * Math.sin(t * 0.45)), [], st.mp, dt, { hh: 0.3, mark: RUNE, markS: 2, markY: 0.05, markCol: [235, 250, 255], markDim: [70, 70, 110], markEdge: [30, 20, 80], orbit: 7, float: true }); }
      pt += dt; if (pt > 0.5) { pt = 0; const b = document.getElementById('bars'); if (b) b.classList.toggle('v4empty', !(document.getElementById('stats') || {}).childElementCount); }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  const tip = (cv, lines) => { cv.addEventListener('mouseenter', () => { const t2 = document.getElementById('tooltip'); if (!t2) return; t2.innerHTML = ''; lines().forEach((l, k) => { const n = document.createElement(k ? 'i' : 'b'); n.textContent = l; if (k) n.style.fontStyle = 'normal'; t2.append(n); }); t2.classList.remove('hidden-ui'); });
    cv.addEventListener('mouseleave', () => { const t2 = document.getElementById('tooltip'); if (t2) t2.classList.add('hidden-ui'); }); };
  tip(hpC, () => ['Health ' + Math.ceil(P.hp) + ' / ' + P.maxHp(), 'Stamina ' + Math.floor(P.stamina) + ' / ' + P.maxStamina() + ' (yellow ring)'].concat(P.maxBreath && P.breath < P.maxBreath ? ['Air ' + Math.ceil(P.breath) + ' / ' + P.maxBreath + ' (white ring)'] : []));
  tip(mpC, () => ['Mana ' + Math.floor(P.mana) + ' / ' + (P.maxMana ? P.maxMana() : '')]);
  RW.v4hud = { crystal: hpC, mana: mpC, corner, wheelSocket(on) { if (!!on !== ext) paintCorner(on); }, wheelSpot() { const r = corner.getBoundingClientRect(), u = r.height / (CH * CS) || 1; return { x: r.left + (WH[0] + 0.5) * CS * u, y: r.bottom - (WH[1] + 0.5) * CS * u, r: WHR * CS * u }; } };   /* (this site) the wheel's hollow, in screen pixels */
})(window.RW);

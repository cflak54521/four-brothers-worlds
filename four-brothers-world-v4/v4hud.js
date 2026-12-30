// © 2026 Isaac Flake. All Rights Reserved.
// v4hud (Caleb 2026-12-08, batch 2c: the game screen)
//  * Health is a rough red stone left of the hotbar (Caleb 2026-12-29): it breaks from the top, pieces fall when you are hurt and fly back when you heal (see stone below).
//    Before that: a big glowing red 3D gem that slowly turned and drained from the top down.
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
  // ---------- (this site, Caleb 2026-12-29, boxes 104-107) the health crystal as a real red stone: it breaks from the top, piece by piece.
  // Pieces fall down when you are hurt and fly back when you heal. Everything that doesn't change is worked out once.
  const stone = (() => { const L = 96, PX = L / 48, N = 15, CX = L / 2, CY = L / 2 + 0.5, HH = L * 0.38, HW = HH * 0.7; let D = null;
    const h2 = (a, b, s) => { const v = Math.sin(a * 127.1 + b * 311.7 + (s || 0) * 74.7) * 43758.5453; return v - Math.floor(v); };
    const noi = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return (h2(i, j, s) * (1 - f) + h2(i + 1, j, s) * f) * (1 - g) + (h2(i, j + 1, s) * (1 - f) + h2(i + 1, j + 1, s) * f) * g; };
    const fbm = (x, y, s) => noi(x, y, s) * 0.6 + noi(x * 2.2, y * 2.2, s + 1) * 0.4;
    const RAMP = [[26, 7, 9], [74, 14, 17], [128, 26, 25], [178, 42, 35], [208, 78, 60], [226, 122, 94]], ramp = (v) => { v = Math.max(0, Math.min(0.999, v)) * 5; const i = v | 0, f = Math.round((v - i) * 3) / 3; return [0, 1, 2].map((k) => RAMP[i][k] * (1 - f) + RAMP[i + 1][k] * f); };
    function build() { const nn = L * L, id = new Int8Array(nn).fill(-1), id2 = new Int8Array(nn).fill(-1), col = new Uint8Array(nn * 3), brk = new Uint8Array(nn * 3), pl = [];
      const plane = (x, y, z, d) => { const n = Math.hypot(x, y, z); pl.push([x / n, y / n, z / n, d]); };
      for (const up of [-1, 1]) for (let k = 0; k < 7; k++) { const a = 0.1 + (k + (h2(k, up, 4) - 0.5) * 0.44 + (up > 0 ? 0.5 : 0)) * Math.PI * 2 / 7, x = Math.cos(a) / HW, y = up / HH * (0.95 + h2(k, up, 5) * 0.1), z = Math.sin(a) / HW; plane(x, y, z, (0.96 + h2(k, up, 6) * 0.08) / Math.hypot(x, y, z)); }
      plane(-0.3, 0.2, 0.9, HH * 0.43); plane(0.7, -0.42, 0.55, HH * 0.49); plane(-0.55, -0.5, 0.6, HH * 0.52); plane(0.25, 0.55, 0.75, HH * 0.47);
      const lit = new Float32Array(nn), pts = [];
      for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const X = x + 0.5 - CX, Y = y + 0.5 - CY; let zf = 1e9, zb = -1e9, f = 0; for (let k = 0; k < pl.length; k++) { const q = pl[k]; if (Math.abs(q[2]) < 1e-3) continue; const z = (q[3] - q[0] * X - q[1] * Y) / q[2]; if (q[2] > 0) { if (z < zf) { zf = z; f = k; } } else if (z > zb) zb = z; } if (zf <= zb) continue; id[y * L + x] = 0; lit[y * L + x] = Math.max(0, (pl[f][0] * -0.55 + pl[f][1] * -0.62 + pl[f][2] * 0.56) / 1.002); pts.push([X, Y, y * L + x]); }
      // the pieces: about the same size each, with straight broken edges
      const sx = [], sy = []; for (let k = 0; k < N; k++) { const q = pts[Math.floor((k + 0.2 + h2(k, 3) * 0.6) / N * pts.length)]; sx.push(q[0]); sy.push(q[1]); }
      for (let it = 0; it < 4; it++) { const ax = Array(N).fill(0), ay = Array(N).fill(0), an = Array(N).fill(0); for (const [X, Y, i] of pts) { let b = 1e9, b2 = 1e9, w = 0, w2 = 0; for (let k = 0; k < N; k++) { const d = Math.hypot((X - sx[k]) * (1 + (k % 3) * 0.06), Y - sy[k]); if (d < b) { b2 = b; w2 = w; b = d; w = k; } else if (d < b2) { b2 = d; w2 = k; } } id[i] = w; id2[i] = b2 - b < PX * 0.62 ? w2 : -1; ax[w] += X; ay[w] += Y; an[w]++; } if (it < 3) for (let k = 0; k < N; k++) if (an[k]) { sx[k] = ax[k] / an[k]; sy[k] = ay[k] / an[k]; } }
      const P0 = sx.map((X, k) => ({ x: X, y: sy[k], n: 0, r: 0, st: 0, ox: 0, oy: 0, vx: 0, vy: 0, a: 0, va: 0, k: 1, t: 0, c: 0, dots: [] }));
      for (const [X, Y, i] of pts) { const p = P0[id[i]], v = 0.2 + lit[i] * 0.6 + (h2(id[i], 7) - 0.5) * 0.14 + (fbm(X * 0.09 + 9, Y * 0.09 + 9, 2) - 0.5) * 0.26 + (noi((X + Y * 0.3) * 0.13, (Y - X * 0.35) * 0.62, 5) - 0.5) * 0.09 - Math.max(0, Y / HH) * 0.05; let c = ramp(v);
        const veil = fbm(X * 0.13 + 3, Y * 0.06, 61); if (veil > 0.62) c = c.map((q, j) => q * 0.76 + [150, 92, 78][j] * 0.24 * (0.5 + lit[i])); if (h2(X, Y, 12) > 0.988) c = c.map((q) => q * 0.62);
        const y = (i / L) | 0, x = i % L; if (id[i + 1] < 0 || id[i + L] < 0) c = c.map((q) => q * 0.6); else if (id[i - 1] < 0 || id[i - L] < 0) c = c.map((q) => q * 1.14);
        const b = ramp(0.52 + h2(Math.floor((x + y * 0.4) / 4), Math.floor(y / 3), 8) * 0.36); for (let j = 0; j < 3; j++) { col[i * 3 + j] = Math.min(255, c[j]); brk[i * 3 + j] = b[j]; } p.n++; p.r = Math.max(p.r, Math.hypot(X - p.x, Y - p.y)); p.dots.push(i); }
      let cum = 0; P0.map((p, k) => [p.y + (h2(k, 21) - 0.5) * 6, p]).sort((a, b) => a[0] - b[0]).forEach(([, p], o) => { p.at = (cum + p.n * 0.5) / pts.length; cum += p.n; p.rx = (h2(o, 31) - 0.5) * L * 0.5; p.ry = HH * 0.93 - Math.abs(p.rx) * 0.2 - h2(o, 32) * 3; }); P0.reduce((a, b) => (a.at > b.at ? a : b)).at = 1;   // the last piece only goes when you fall
      return { id, id2, col, brk, P: P0 }; }
    return { set(frac, now) { D = D || build(); for (const p of D.P) { const gone = frac <= 0 || 1 - frac >= p.at; p.c = Math.max(0, Math.min(1, (1 - frac - p.at + 0.2) / 0.2));
        if (now) { p.st = gone ? 2 : 0; if (gone) { p.ox = p.rx - p.x; p.oy = p.ry - p.y; p.k = 0.4; p.a = p.rx; } continue; }
        if (gone && (p.st === 0 || p.st === 3)) { p.st = 1; p.t = 0; if (!p.k || p.k > 0.99) { p.ox = p.oy = p.a = 0; p.k = 1; } p.vx = (p.rx - p.x) * 1.5; p.vy = -26 - Math.random() * 22; p.va = (Math.random() - 0.5) * 9; }
        else if (!gone && (p.st === 1 || p.st === 2)) { p.st = 3; p.t = -Math.random() * 0.25; p.fx = p.ox; p.fy = p.oy; p.fa = p.a; p.fk = p.k; } } },
      paint(cv, S, rings, dt, beat) { D = D || build(); const g = S.g || (S.g = cv.getContext('2d')), img = S.img || (S.img = g.createImageData(L, L)), d = img.data, { id, id2, col, brk, P } = D; d.fill(0);
        for (const p of P) { if (p.st === 1) { p.vy += 330 * dt; p.ox += p.vx * dt; p.oy += p.vy * dt; p.a += p.va * dt; p.k = Math.max(0.4, p.k - dt * 1.3); if (p.y + p.oy >= p.ry && p.vy > 0) { p.oy = p.ry - p.y; if (p.vy > 60) { p.vy *= -0.28; p.vx *= 0.4; p.va *= 0.4; } else p.st = 2; } }
          else if (p.st === 2) p.k = Math.max(0.4, p.k - dt * 1.3); else if (p.st === 3) { p.t += dt; const u = Math.max(0, Math.min(1, p.t / 0.45)), e = u * u * (3 - 2 * u); p.ox = p.fx * (1 - e); p.oy = p.fy * (1 - e) - Math.sin(u * Math.PI) * 6; p.a = p.fa * (1 - e); p.k = p.fk + (1 - p.fk) * e; if (u >= 1) { p.st = 0; p.k = 1; p.ox = p.oy = p.a = 0; p.w = 0.3; } } if (p.w > 0) p.w -= dt; }
        const sx = S.shake > 0 ? Math.round(Math.random() * 2 - 1) : 0, sy = S.shake > 0 ? Math.round(Math.random() * 2 - 1) : 0, B = 1 + beat * 0.16, fl = S.flash > 0 ? 0.35 : 0, R0 = HH + 1.6 * PX, ringW = 2.4 * PX, gap = 0.6 * PX;
        for (let y = 1; y < L - 1; y++) for (let x = 1; x < L - 1; x++) { const o = (y * L + x) * 4, rx = x + 0.5 - CX, ry = y + 0.5 - CY, r = Math.sqrt(rx * rx + ry * ry);
          if (r >= R0) { for (let k = 0; k < rings.length; k++) { const rg = rings[k], a0 = R0 + k * (ringW + gap), a1 = a0 + ringW; if (r < a0 || r >= a1) continue; let a = Math.atan2(rx, -ry) / (Math.PI * 2); if (a < 0) a += 1; const c = a <= rg.f ? (rg.blink && Math.sin(t * 12) > 0 ? rg.blink : rg.col) : rg.dark, m = a <= rg.f ? (r < a0 + 0.7 * PX ? 1.16 : 0.82 + noi(x * 0.3, y * 0.3, 3) * 0.26) : 1; d[o] = c[0] * m; d[o + 1] = c[1] * m; d[o + 2] = c[2] * m; d[o + 3] = a <= rg.f ? 255 : 200; } continue; }
          const qx = x - sx, qy = y - sy, i = qy * L + qx; if (qx < 1 || qy < 3 || qx >= L - 1 || qy >= L - 1 || id[i] < 0) continue; const p = P[id[i]];
          if (p.st !== 0) { const edge = id[i + 1] < 0 || id[i + L] < 0; d[o] = edge ? 46 : 5; d[o + 1] = edge ? 34 : 4; d[o + 2] = edge ? 34 : 5; d[o + 3] = edge ? 170 : 205; continue; }   // the hollow it leaves
          const up1 = id[i - L], up3 = id[i - 3 * L]; let A = col, m = B; if (up3 >= 0 && P[up3].st !== 0) { A = brk; if (up1 >= 0 && P[up1].st !== 0) m *= 1.2; }                  // the fresh break
          const q = id2[i]; if (q >= 0) { const c = Math.max(p.c, P[q].c); m *= 0.86 - c * 0.62; } let w = fl; if (p.w > 0) w = Math.max(w, p.w); const j = i * 3; d[o] = A[j] * m + (255 - A[j]) * w; d[o + 1] = A[j + 1] * m + (190 - A[j + 1]) * w; d[o + 2] = A[j + 2] * m + (160 - A[j + 2]) * w; d[o + 3] = 255; }
        for (const p of P) { if (p.st === 0) continue; const X = CX + p.x + p.ox, Y = CY + p.y + p.oy, R = p.r * p.k + 1, ca = Math.cos(p.a) / p.k, sa = Math.sin(p.a) / p.k, me = P.indexOf(p), dim = p.st === 2 ? 0.8 : 1;                                      // pieces on their way, or lying below
          for (let y = Math.max(0, Math.floor(Y - R)); y <= Math.min(L - 1, Math.ceil(Y + R)); y++) for (let x = Math.max(0, Math.floor(X - R)); x <= Math.min(L - 1, Math.ceil(X + R)); x++) { const u = x + 0.5 - X, v = y + 0.5 - Y, ix = Math.floor(CX + p.x + u * ca + v * sa), iy = Math.floor(CY + p.y - u * sa + v * ca); if (ix < 0 || iy < 0 || ix >= L || iy >= L) continue; const i = iy * L + ix; if (id[i] !== me) continue; const o = (y * L + x) * 4, j = i * 3, m = dim * (id2[i] >= 0 ? 0.62 : 1); d[o] = col[j] * m; d[o + 1] = col[j + 1] * m; d[o + 2] = col[j + 2] * m; d[o + 3] = 255; } }
        g.putImageData(img, 0, 0); } }; })();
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
  let lt = performance.now(), pt = 0, plT = 9, was = false, fresh = true;
  function frame(now) {
    if (now - lt < 38 && now >= lt) { requestAnimationFrame(frame); return; }
    const dt = Math.min(0.1, (now - lt) / 1000); lt = now; t += dt; plT += dt;
    const on = RW.game && RW.game.playing && !(window.V4Load && V4Load.covering); if (on !== was) { was = on; plT = 9; fresh = true; }
    const magic = on && P.spells && P.spells.length > 0;
    hpC.style.display = corner.style.display = on ? 'block' : 'none'; mpC.style.display = magic ? 'block' : 'none';
    if (on && (plT < 0.5 || (place() && ((plT = 0), true)))) {
      const max = P.maxHp ? P.maxHp() : 100; if (P.hp > max) P.hp = max; const hp = Math.max(0, P.hp || 0); hurt(st.hp, hp); tickS(st.hp, dt);
      const sm = P.maxStamina ? P.maxStamina() : 120, sf = Math.max(0, Math.min(1, (P.stamina == null ? sm : P.stamina) / sm));
      const rings = [{ f: sf, col: [150, 118, 58], dark: [28, 25, 22], blink: P.exhausted ? [168, 84, 36] : null }];
      if (P.maxBreath && P.breath < P.maxBreath - 0.01) rings.push({ f: Math.max(0, P.breath / P.maxBreath), col: [230, 240, 255], dark: [30, 34, 44], blink: P.breath <= 0 ? [255, 90, 90] : null });
      const per = hp / max < 0.25 ? 0.6 : 1.1, ph = (t % per) / per, beat = Math.max(0, 1 - ph / 0.12) + 0.6 * Math.max(0, 1 - Math.abs(ph - 0.22) / 0.08);
      stone.set(hp / max, fresh); fresh = false; stone.paint(hpC, st.hp, rings, dt, Math.min(1, beat));
      if (magic) { const mm = P.maxMana ? P.maxMana() : 60, mv = Math.max(0, P.mana || 0); tickS(st.mp, dt); crystal(mpC, mv / mm, mix(BLUE, PURPLE, 0.5 + 0.5 * Math.sin(t * 0.45)), [], st.mp, dt, { hh: 0.3, mark: RUNE, markS: 2, markY: 0.05, markCol: [235, 250, 255], markDim: [70, 70, 110], markEdge: [30, 20, 80], orbit: 7, float: true }); }
      pt += dt; if (pt > 0.5) { pt = 0; const b = document.getElementById('bars'); if (b) b.classList.toggle('v4empty', !(document.getElementById('stats') || {}).childElementCount); }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  const tip = (cv, lines) => { cv.addEventListener('mouseenter', () => { const t2 = document.getElementById('tooltip'); if (!t2) return; t2.innerHTML = ''; lines().forEach((l, k) => { const n = document.createElement(k ? 'i' : 'b'); n.textContent = l; if (k) n.style.fontStyle = 'normal'; t2.append(n); }); t2.classList.remove('hidden-ui'); });
    cv.addEventListener('mouseleave', () => { const t2 = document.getElementById('tooltip'); if (t2) t2.classList.add('hidden-ui'); }); };
  tip(hpC, () => ['Health ' + Math.ceil(P.hp) + ' / ' + P.maxHp(), 'Stamina ' + Math.floor(P.stamina) + ' / ' + P.maxStamina() + ' (brass ring)'].concat(P.maxBreath && P.breath < P.maxBreath ? ['Air ' + Math.ceil(P.breath) + ' / ' + P.maxBreath + ' (white ring)'] : []));
  tip(mpC, () => ['Mana ' + Math.floor(P.mana) + ' / ' + (P.maxMana ? P.maxMana() : '')]);
  RW.v4hud = { crystal: hpC, mana: mpC, corner, wheelSocket(on) { if (!!on !== ext) paintCorner(on); }, wheelSpot() { const r = corner.getBoundingClientRect(), u = r.height / (CH * CS) || 1; return { x: r.left + (WH[0] + 0.5) * CS * u, y: r.bottom - (WH[1] + 0.5) * CS * u, r: WHR * CS * u }; } };   /* (this site) the wheel's hollow, in screen pixels */
})(window.RW);

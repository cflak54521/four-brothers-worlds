// © 2026 Isaac Flake. All Rights Reserved.
// v4hud (Caleb 2026-12-08, batch 2c: the game screen)
//  * Health is a big glowing red cut diamond left of the hotbar (about 190 px): it drains from the top down and goes dark.
//    Rings around it: stamina (yellow) and, when you're under water and losing air, air (white).
//    A little heart glows inside it and the crystal beats like a heart (faster when you're low).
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
#bars.v4empty{display:none}`;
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
  const hpC = make('v4crys', 64, 3), mpC = make('v4mana', 48, 3);
  const st = { hp: { shown: 1, last: null, flash: 0, shake: 0 }, mp: { shown: 1, last: null, flash: 0, shake: 0 } };
  let t = 0;

  // one cut diamond: a crown (bright table and side facets) over a pavilion of long facets that meet at the tip
  function crystal(cv, frac, pal, rings, S, dt, o) {
    o = o || {};
    const L = cv.width, g = cv.getContext('2d'), img = g.createImageData(L, L), d = img.data;
    const CX = L / 2, CY = L / 2 + 0.5, HH = o.hh ? L * o.hh : rings.length ? L * 0.38 : L * 0.42, HW = HH * 0.68;
    const BS = 1 + (o.beat || 0) * 0.06, DH = HH * BS, DW = HW * BS, GY = CY - DH * 0.38; // the diamond beats; the rings stay still
    S.shown += (frac - S.shown) * Math.min(1, dt * 8);
    const put = (x, y, c, a) => { const i = (y * L + x) * 4, A = a / 255, B = d[i + 3] / 255, O = A + B * (1 - A); if (O <= 0) return;
      for (let k = 0; k < 3; k++) d[i + k] = (c[k] * A + d[i + k] * B * (1 - A)) / O; d[i + 3] = O * 255; };
    const top = CY - DH, bot = CY + DH, lvl = bot - S.shown * (bot - top);
    const pulse = 0.75 + 0.25 * Math.sin(t * 2.4), low = frac < 0.25 ? 0.55 + 0.45 * Math.sin(t * 9) : 1;
    // facets: crown = bright table in the middle, two side facets each way; pavilion = 6 long facets meeting at the tip
    const facetAt = (px, py) => { const dx = px - CX, dy = py - CY, hw = DW * (1 - Math.abs(dy) / DH), u = hw > 0 ? dx / hw : 0;
      if (py < GY) { const tb = py > top + (GY - top) * 0.3; if (Math.abs(u) < 0.34 && tb) return 0; if (!tb) return u < 0 ? 1 : 4; return u < -0.68 ? 1 : u < 0 ? 2 : u < 0.68 ? 3 : 4; }
      return 5 + Math.min(5, Math.max(0, Math.floor((u + 1) * 3))); };
    const SHADE = [0, 0, 0, 1, 2, 0, 1, 1, 2, 2, 3], ALT = [1, 1, 0.9, 1, 0.92, 1, 0.9, 1, 0.9, 1, 0.92];
    const R0 = HH + 1.6, ringW = 2.4, gap = 0.6;
    const mark = o.mark, MW = mark ? mark[0].length : 0, MH = mark ? mark.length : 0, MS = o.markS || 2, MX = Math.round(CX - MW * MS / 2), MY = Math.round(CY + HH * (o.markY || 0) - MH * MS / 2);
    const sx = S.shake > 0 ? Math.round(Math.random() * 2 - 1) : 0, sy = S.shake > 0 ? Math.round(Math.random() * 2 - 1) : 0; // hurt: only the diamond shakes
    for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
      const rdx = x + 0.5 - CX, rdy = y + 0.5 - CY, r = Math.hypot(rdx, rdy);
      const px = x + 0.5 - sx, py = y + 0.5 - sy, dx = px - CX, dy = py - CY, e = Math.abs(dx) / DW + Math.abs(dy) / DH;
      if (e > 1 && r < R0 - 0.5) { const gl = Math.max(0, 1 - (e - 1) * 1.6) * S.shown * pulse; if (gl > 0.05) put(x, y, pal.glow, Math.round(Math.round(gl * 3) / 3 * 70)); }
      rings.forEach((rg, k) => { const a0 = R0 + k * (ringW + gap), a1 = a0 + ringW; if (r < a0 || r >= a1) return;
        let a = Math.atan2(rdx, -rdy) / (Math.PI * 2); if (a < 0) a += 1;
        if (a <= rg.f) { const c = rg.blink && Math.sin(t * 12) > 0 ? rg.blink : rg.col; put(x, y, c, 255); if (r < a0 + 0.7) put(x, y, [255, 255, 230], 90); }
        else put(x, y, rg.dark, 200);
        if (r >= a1 - 0.8) put(x, y, [8, 7, 10], 120); });
      if (e > 1) { const ex = Math.abs(dx - 2) / DW + Math.abs(dy - 2.5) / DH; if (ex <= 1) put(x, y, pal.edge.map((v, k) => v * 0.5 + pal.full[3][k] * 0.25), 255); continue; } // its thickness, down and right
      if (e > 0.9) { put(x, y, pal.edge, 255); continue; }
      const f = facetAt(px, py), full = py >= lvl;
      let c = (full ? pal.full : pal.empty)[SHADE[f]].map((v) => v * ALT[f]);
      if (facetAt(px - 1, py) !== f || facetAt(px, py - 1) !== f) c = c.map((v) => v * 0.78);   // facet lines
      if (full) {
        if (f === 0) c = c.map((v, k) => v + (pal.lit[k] - v) * 0.35);                         // the bright table
        { const hx = dx + DW * 0.32, hy = dy + DH * 0.5; if (hx * hx + hy * hy < 5) c = [255, 255, 255]; else if (hx * hx + hy * hy < 11) c = c.map((v) => v + (255 - v) * 0.5); } // a shiny spot
        c = c.map((v) => v * (1 - Math.max(0, dx / DW + dy / DH) * 0.18));                     // rounder: darker toward the bottom right
        if (e > 0.74 && dx < 0 && dy < 0) c = pal.lit.slice();                                 // lit top-left edge
        else if (e > 0.78 && dx > 0 && dy > 0) c = c.map((v, k) => v + (pal.full[1][k] - v) * 0.6); // light bouncing back on the bottom-right rim
        if (f >= 5 && Math.abs(dx) < DW * 0.25 && dy > DH * 0.2) c = c.map((v) => v * 0.85);     // a darker core near the tip
        const fire = Math.sin(px * 1.7 + t * 2) + Math.sin(py * 1.3 - t * 1.4); if (f >= 5 && fire > 1.6 && (x + y) % 2 === 0) c = c.map((v, k) => v + (pal.lit[k] - v) * 0.4); // inner fire
        if (py < lvl + 1) c = pal.line.slice();                                                // the surface line
        const sh = ((px - py * 0.6 - t * 11) % (L * 0.7) + L * 0.7) % (L * 0.7); if (sh < 1.4 && e < 0.82) c = [255, 240, 236]; // a glint
        if ((x * 7 + y * 13) % 41 === 0 && Math.sin(t * 3 + x) > 0.6) c = [255, 255, 255];       // tiny sparkles
        c = c.map((v) => v * low + (1 - low) * v * 0.6);
      }
      if (mark) { const mx = Math.floor((x - sx - MX) / MS), my = Math.floor((y - sy - MY) / MS);
        const at = (i, j) => i >= 0 && j >= 0 && i < MW && j < MH && mark[j][i] === '#';
        if (at(mx, my)) { const b = o.beat || 0; c = full ? o.markCol.map((v) => Math.min(255, v + b * 60)) : o.markDim;
          if (full && o.shine && my <= 1 && !at(mx, my - 1) && !at(mx - 1, my) && (x - sx - MX) % MS === 0 && (y - sy - MY) % MS === 0) c = [255, 255, 255]; }          // shine on the mark
        else if (at(Math.floor((x - MX + 1) / MS), my) || at(Math.floor((x - MX - 1) / MS), my) || at(mx, Math.floor((y - MY + 1) / MS)) || at(mx, Math.floor((y - MY - 1) / MS)))
          c = full ? o.markEdge || c.map((v) => v * 0.55) : c.map((v) => v * 0.7); }                                                       // its dark outline
      if (S.flash > 0) c = c.map((v) => v + (255 - v) * 0.8);
      put(x, y, c, 255);
    }
    // sparkles orbiting (mana)
    for (let k = 0; k < (o.orbit || 0); k++) { const a = t * 1.3 + k * Math.PI * 2 / o.orbit, rx = DW + 6, ry = DH * 0.55, sx = Math.round(CX + Math.cos(a) * rx), sy = Math.round(CY + Math.sin(a) * ry);
      const front = Math.sin(a) > 0, tw = 0.6 + 0.4 * Math.sin(t * 6 + k * 2); if (!front && Math.abs(sx - CX) / DW + Math.abs(sy - CY) / DH < 1) continue;
      [[0, 0, 255], [1, 0, 150], [-1, 0, 150], [0, 1, 150], [0, -1, 150]].forEach(([ox, oy, al]) => { const X = sx + ox, Y = sy + oy; if (X >= 0 && Y >= 0 && X < L && Y < L) put(X, Y, ox || oy ? pal.full[0] : pal.lit, al * tw); }); }
    g.putImageData(img, 0, 0);
    const fy = o.float ? Math.round(Math.sin(t * 1.6) * 3) : 0;
    cv.style.translate = S.shake > 0 && !rings.length ? ((Math.random() * 2 - 1) * 3 | 0) + 'px ' + (((Math.random() * 2 - 1) * 3 | 0) + fy) + 'px' : fy ? '0 ' + fy + 'px' : '';
  }
  const hurt = (S, v) => { if (S.last != null && v < S.last - 0.01) { S.flash = 0.12; S.shake = 0.2; } S.last = v; };
  const tickS = (S, dt) => { S.flash = Math.max(0, S.flash - dt); S.shake = Math.max(0, S.shake - dt); };

  function place() {
    const hb = document.getElementById('hotbar'); if (!hb) return false;
    if (!hpC.parentNode) hb.parentNode.append(mpC, hpC);
    const rc = hb.getBoundingClientRect(), pr = hb.parentNode.getBoundingClientRect(), base = Math.max(2, pr.bottom - rc.bottom - 10);
    hpC.style.right = (pr.right - rc.left + 4) + 'px'; hpC.style.bottom = base + 'px';
    mpC.style.right = (pr.right - rc.left + 4 + hpC.offsetWidth - 6) + 'px'; mpC.style.bottom = base + 'px';
    return true;
  }
  let lt = performance.now(), pt = 0;
  function frame(now) {
    const dt = Math.min(0.1, (now - lt) / 1000); lt = now; t += dt;
    const on = RW.game && RW.game.playing && !(window.V4Load && V4Load.covering);
    const magic = on && P.spells && P.spells.length > 0;
    hpC.style.display = on ? 'block' : 'none'; mpC.style.display = magic ? 'block' : 'none';
    if (on && place()) {
      const max = P.maxHp ? P.maxHp() : 100; if (P.hp > max) P.hp = max; const hp = Math.max(0, P.hp || 0); hurt(st.hp, hp); tickS(st.hp, dt);
      const sm = P.maxStamina ? P.maxStamina() : 120, sf = Math.max(0, Math.min(1, (P.stamina == null ? sm : P.stamina) / sm));
      const rings = [{ f: sf, col: [242, 201, 76], dark: [34, 30, 24], blink: P.exhausted ? [230, 120, 40] : null }];
      if (P.maxBreath && P.breath < P.maxBreath - 0.01) rings.push({ f: Math.max(0, P.breath / P.maxBreath), col: [230, 240, 255], dark: [30, 34, 44], blink: P.breath <= 0 ? [255, 90, 90] : null });
      const per = hp / max < 0.25 ? 0.6 : 1.1, ph = (t % per) / per, beat = Math.max(0, 1 - ph / 0.12) + 0.6 * Math.max(0, 1 - Math.abs(ph - 0.22) / 0.08);
      crystal(hpC, hp / max, RED, rings, st.hp, dt, { mark: null, markS: 3, markY: 0.08, markCol: [255, 205, 214], markDim: [120, 54, 70], markEdge: [110, 10, 30], shine: true, beat: Math.min(1, beat) });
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
  RW.v4hud = { crystal: hpC, mana: mpC };
})(window.RW);

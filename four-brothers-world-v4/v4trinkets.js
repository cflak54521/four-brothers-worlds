// © 2026 Isaac Flake. All Rights Reserved.
// v4trinkets (this site, Caleb 2026-12-21): about 190 trinkets, each with its own pixel picture.
//  * PREVIEW STAGE: this file only holds the pictures and the list. Nothing here is wired into the game yet.
//  * Pictures are 16x16 pixel art made from simple parts (discs, rings, gems, cords), shaded from the top left
//    and outlined automatically, so every trinket matches the game's look.
//  * Eight damage classes (Caleb: "theres eight classes"): Melee, Ranged, Magic, Holy, Thrower, Trapper,
//    Summoner, Guardian. Plus everyday trinkets, weapon-changers, new moves, trade-offs and helpers.
(function (root) {
  'use strict';
  // ---------------- colours ----------------
  const C = {
    gold: '#f0c040', silver: '#cdd2dc', iron: '#8a92a2', brass: '#c8a050', bone: '#e6dcc0', wood: '#8a6038', obs: '#3e3450',
    copper: '#c87848', stone: '#8a8490', jade: '#50c890', ruby: '#e03040', sapph: '#3a70e0', amet: '#a060f0', emer: '#30d070',
    topaz: '#f0a030', pearl: '#f0eef8', void: '#6a30c0', ember: '#ff6a20', ice: '#90e0ff', blood: '#a01828', moss: '#5a9a40',
    coral: '#ff7a6a', shell: '#f0d0b8', sun: '#ffd860', moon: '#c8d8ff', leaf: '#58b040', teal: '#40d0b0', glass: '#c0e8f0',
    paper: '#e8dcb0', red: '#d04030', black: '#2e2a36', rose: '#ff8cb0', cord: '#8a6a48', white: '#ffffff', slate: '#5a6478',
    rust: '#a05a30', ghost: '#d8f0ff', lava: '#ff4a10', sea: '#2a8ac0',
  };
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (c, t, k) => c.map((v, i) => Math.round(v + (t[i] - v) * k));
  const css = (c, al) => al == null ? 'rgb(' + c.join(',') + ')' : 'rgba(' + c.join(',') + ',' + al + ')';

  // ---------------- the grid painter ----------------
  // material numbers: 0 empty, 1 main (a), 2 second (b), 3 gem (g), 4 cord, 5 carved dark, 6 white glint
  function Grid() { this.m = new Uint8Array(256); }
  Grid.prototype = {
    set(x, y, k) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < 16 && y < 16) this.m[y * 16 + x] = k; },
    get(x, y) { return x < 0 || y < 0 || x > 15 || y > 15 ? 0 : this.m[y * 16 + x]; },
    each(f, k) { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (f(x + 0.5, y + 0.5)) this.set(x, y, k); },
    disc(cx, cy, r, k) { this.each((x, y) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r, k); },
    ell(cx, cy, rx, ry, k) { this.each((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, k); },
    ring(cx, cy, r1, r2, k) { this.each((x, y) => { const d = (x - cx) ** 2 + (y - cy) ** 2; return d <= r1 * r1 && d > r2 * r2; }, k); },
    rect(x0, y0, x1, y1, k) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.set(x, y, k); },
    poly(P, k) { this.each((x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }, k); },
    line(x0, y0, x1, y1, k) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2 + 1; for (let i = 0; i <= n; i++) this.set(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), k); },
    thick(x0, y0, x1, y1, r, k) { const n = 24; for (let i = 0; i <= n; i++) this.disc(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, k); },
  };
  // small carved signs, 3 wide by 5 tall
  const GLY = ['010111010010010', '101101111101101', '111100110100111', '010101010101010', '111010010010111', '100110101110100', '011100010001110', '101010010010101', '110101110101110', '010111111111010', '111101101101111', '001010100010001'];
  function glyph(g, n, x, y, k) { const s = GLY[n % GLY.length]; for (let i = 0; i < 15; i++) if (s[i] === '1') g.set(x + (i % 3), y + ((i / 3) | 0), k); }
  const cordV = (g, y) => { g.line(2, 0, 7, y, 4); g.line(13, 0, 8, y, 4); };

  // ---------------- the shapes ----------------
  const SH = {
    ring(g, v) { g.ring(8, 10.5, 5, 3, 1); g.rect(6, 5, 9, 6, 2); g.disc(8, 3.6, 2.3, 3); g.set(7, 2, 6); },
    charm(g, v) { cordV(g, 5); g.poly([[8, 4.5], [12.8, 9.5], [8, 15.5], [3.2, 9.5]], 1); g.disc(8, 9.7, 1.9, 3); g.set(7, 9, 6); },
    rune(g, v) { g.rect(4, 2, 11, 13, 1); g.set(4, 2, 0); g.set(11, 2, 0); g.set(4, 13, 0); g.set(11, 13, 0); g.rect(12, 4, 12, 11, 1); glyph(g, v, 6, 5, 3); },
    medal(g, v) { cordV(g, 4); g.disc(8, 9.5, 5.6, 2); g.disc(8, 9.5, 4.1, 1); glyph(g, v, 7, 7, 5); },
    tooth(g, v) { g.poly([[4.5, 3], [11.5, 3], [10.8, 8], [8, 15], [5.2, 8]], 1); g.rect(5, 2, 10, 3, 2); g.line(3, 1, 12, 1, 4); },
    feather(g, v) { for (let i = 0; i <= 12; i++) { const t = i / 12; g.disc(4 + 8.5 * t, 14 - 12 * t, 0.6 + 2.6 * Math.sin(Math.PI * t), 1); } g.line(3, 15, 12, 2, 2); g.set(6, 9, 3); g.set(8, 7, 3); },
    coin(g, v) { g.disc(8, 8, 6.4, 2); g.disc(8, 8, 4.8, 1); glyph(g, v, 7, 6, 5); },
    bell(g, v) { g.ring(8, 2.2, 1.7, 0.7, 2); g.poly([[5.5, 3], [10.5, 3], [11.5, 8], [13.5, 12.5], [2.5, 12.5], [4.5, 8]], 1); g.rect(3, 12, 12, 12, 2); g.disc(8, 13.8, 1.3, 2); g.line(5, 6, 5, 10, 6); },
    lens(g, v) { g.line(11, 11, 15, 15, 4); g.ring(7, 7, 5.4, 3.6, 2); g.disc(7, 7, 3.6, 3); g.set(5, 5, 6); g.set(6, 5, 6); },
    eye(g, v) { g.ell(8, 8, 7, 4.3, 1); g.disc(8, 8, 3, 3); g.disc(8, 8, 1.3, 5); g.set(7, 6, 6); g.line(1, 8, 2, 8, 2); g.line(14, 8, 15, 8, 2); },
    mask(g, v) { g.poly([[1, 0.5], [4.5, 4], [11.5, 4], [15, 0.5], [13.6, 7], [12.8, 11], [8, 15], [3.2, 11], [2.4, 7]], 1); g.poly([[1, 0.5], [4.5, 4], [2.6, 5]], 2); g.poly([[15, 0.5], [11.5, 4], [13.4, 5]], 2); g.poly([[3.5, 6.5], [7, 7.5], [6.5, 9], [4, 8.5]], 5); g.poly([[12.5, 6.5], [9, 7.5], [9.5, 9], [12, 8.5]], 5); g.line(6, 12, 10, 12, 5); g.line(8, 5, 8, 10, 3); g.set(5, 8, 3); g.set(11, 8, 3); },
    skull(g, v) { g.disc(8, 7, 5.6, 1); g.rect(5, 10, 10, 13, 1); g.disc(6, 7.6, 1.5, 3); g.disc(10.2, 7.6, 1.5, 3); g.set(8, 10, 5); g.set(6, 13, 5); g.set(8, 13, 5); g.set(10, 13, 5); },
    key(g, v) { g.ring(5, 5, 3.8, 1.7, 1); g.thick(7, 7, 13, 13, 0.8, 1); g.rect(11, 13, 11, 14, 1); g.rect(13, 11, 14, 11, 1); g.disc(5, 5, 1.2, 3); },
    horn(g, v) { for (let i = 0; i <= 16; i++) { const t = i / 16, a = Math.PI * (0.95 - 0.9 * t); g.disc(8 + 5 * Math.cos(a), 11 - 7 * Math.sin(a) * 0.9, 0.5 + 2.4 * t, t > 0.85 ? 2 : 1); } g.line(10, 4, 12, 6, 2); },
    shell(g, v) { g.ell(8, 8.5, 6.8, 5.8, 1); g.rect(1, 9, 15, 15, 0); g.poly([[1.4, 9], [14.6, 9], [8, 14.5]], 1); for (let i = 0; i < 5; i++) { const a = Math.PI * (0.15 + 0.175 * i); g.line(8, 13, 8 + 5.5 * Math.cos(a + Math.PI), 9 - 5 * Math.sin(a), 2); } g.rect(6, 13, 10, 14, 2); },
    shard(g, v) { g.poly([[8, 0.5], [12, 6], [10.5, 15], [5.5, 15.5], [4.5, 7]], 3); g.poly([[8, 1], [8.6, 7], [6, 14], [5, 7]], 1); g.line(8, 2, 8, 8, 6); },
    beads(g, v) { for (let i = 0; i < 9; i++) { const a = Math.PI * (0.1 + 0.8 * i / 8); g.disc(8 - 6 * Math.cos(a), 1.5 + 7 * Math.sin(a), 1.3, i % 2 ? 2 : 1); } g.disc(8, 12.5, 2.4, 3); g.set(7, 11, 6); },
    idol(g, v) { g.disc(8, 4, 2.8, 1); g.poly([[5, 7], [11, 7], [12, 13], [4, 13]], 1); g.rect(2, 8, 3, 10, 1); g.rect(12, 8, 13, 10, 1); g.rect(3, 13, 12, 14, 2); g.set(7, 4, 3); g.set(9, 4, 3); g.rect(7, 9, 8, 10, 3); },
    vial(g, v) { g.rect(7, 1, 8, 2, 2); g.rect(6, 3, 9, 5, 1); g.disc(8, 10.2, 4.8, 1); g.each((x, y) => y > 9.5 && (x - 8) ** 2 + (y - 10.2) ** 2 <= 3.6 * 3.6, 3); g.set(6, 8, 6); g.set(6, 9, 6); },
    claw(g, v) { g.disc(8, 3.8, 2.8, 2); g.line(8, 0, 8, 1, 4); [-1, 0, 1].forEach((d) => { for (let i = 0; i <= 10; i++) { const t = i / 10; g.disc(8 + d * (1.6 + 4 * t) - (d || 1) * 1.8 * t * t * t, 5.5 + 8.5 * t - 2.2 * t * t * t * (d ? 0 : 0), 1.5 - 1.0 * t, 1); } }); g.set(5, 4, 3); g.set(8, 3, 3); },
    moth(g, v) { g.ell(4.5, 6, 3.6, 3.3, 1); g.ell(11.5, 6, 3.6, 3.3, 1); g.ell(5, 11.5, 2.6, 2.2, 1); g.ell(11, 11.5, 2.6, 2.2, 1); g.ell(8, 8.5, 1.2, 4.8, 2); g.disc(4.5, 6, 1.2, 3); g.disc(11.5, 6, 1.2, 3); g.line(7, 3, 5, 0, 4); g.line(9, 3, 11, 0, 4); },
    leaf(g, v) { g.poly([[2.5, 13.5], [3.5, 7], [8, 3], [14, 1.5], [12.5, 8], [8, 12.5]], 1); g.line(3, 13, 12, 3, 2); g.line(1, 15, 3, 13, 2); g.line(6, 10, 6, 7, 2); g.line(9, 7, 11, 7, 2); },
    gear(g, v) { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.disc(8 + 5.9 * Math.cos(a), 8 + 5.9 * Math.sin(a), 1.5, 1); } g.disc(8, 8, 5.2, 1); g.ring(8, 8, 3, 1.7, 2); g.disc(8, 8, 1.7, 0); },
    star(g, v) { const P = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3 : 7.5; P.push([8 + r * Math.cos(a), 8.5 + r * Math.sin(a)]); } g.poly(P, 1); g.disc(8, 8.5, 1.6, 3); },
    heart(g, v) { g.disc(5.3, 6, 3.6, 1); g.disc(10.7, 6, 3.6, 1); g.poly([[1.8, 7], [14.2, 7], [8, 14.5]], 1); g.set(4, 4, 6); g.set(4, 5, 6); g.disc(8, 8.5, 1.4, 3); },
    moon(g, v) { g.disc(7.5, 8, 6.4, 1); g.disc(10.6, 6.2, 5.2, 0); g.set(4, 9, 3); g.set(6, 12, 3); g.set(12, 12, 6); },
    sun(g, v) { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, c = Math.cos(a), s = Math.sin(a); g.poly([[8 + 7.6 * c, 8 + 7.6 * s], [8 + 4.4 * c - 1.6 * s, 8 + 4.4 * s + 1.6 * c], [8 + 4.4 * c + 1.6 * s, 8 + 4.4 * s - 1.6 * c]], 2); } g.disc(8, 8, 4.5, 1); g.disc(8, 8, 1.6, 3); },
    knot(g, v) { g.ring(5.2, 8, 4, 2, 1); g.ring(10.8, 8, 4, 2, 2); g.rect(9, 5, 9, 6, 1); },
    orb(g, v) { g.disc(8, 7.5, 5.8, 3); g.ell(8, 14, 4, 1.4, 2); g.rect(6, 12, 9, 13, 2); g.line(5, 7, 8, 5, 1); g.line(8, 10, 11, 8, 1); g.set(5, 4, 6); g.set(6, 4, 6); },
    scroll(g, v) { g.rect(3, 4, 12, 12, 1); g.rect(2, 3, 3, 13, 2); g.rect(12, 3, 13, 13, 2); for (let y = 6; y <= 10; y += 2) g.line(5, y, 10 - (y === 10 ? 2 : 0), y, 5); g.disc(8, 13, 1.2, 3); },
    brooch(g, v) { g.line(0, 13, 15, 3, 4); g.ell(8, 8, 6.4, 4.8, 2); g.ell(8, 8, 4.2, 3, 3); g.set(6, 6, 6); },
    scarab(g, v) { g.line(3, 7, 1, 5, 2); g.line(13, 7, 15, 5, 2); g.line(3, 11, 1, 13, 2); g.line(13, 11, 15, 13, 2); g.ell(8, 9.5, 4.8, 5.4, 1); g.disc(8, 3.6, 2.2, 2); g.line(8, 6, 8, 14, 5); g.set(6, 8, 3); g.set(10, 8, 3); },
    bone(g, v) { g.thick(4.5, 11.5, 11.5, 4.5, 1.1, 1); g.disc(3, 11.5, 1.6, 1); g.disc(4.5, 13, 1.6, 1); g.disc(11.5, 3, 1.6, 1); g.disc(13, 4.5, 1.6, 1); },
    compass(g, v) { g.ring(8, 1.6, 1.6, 0.6, 2); g.disc(8, 8.5, 6.4, 2); g.disc(8, 8.5, 4.8, 1); g.poly([[8, 4.5], [9.3, 8.5], [6.7, 8.5]], 3); g.poly([[8, 12.5], [9.3, 8.5], [6.7, 8.5]], 5); },
    hourglass(g, v) { g.rect(3, 1, 12, 2, 2); g.rect(3, 13, 12, 14, 2); g.poly([[4, 3], [12, 3], [8.6, 8], [12, 13], [4, 13], [7.4, 8]], 1); g.poly([[5, 13], [11, 13], [8, 9.5]], 3); g.rect(7, 4, 8, 5, 3); },
    lantern(g, v) { g.ring(8, 2.5, 2.2, 1, 2); g.rect(5, 4, 10, 5, 2); g.rect(5, 6, 10, 12, 3); g.line(5, 6, 5, 12, 2); g.line(10, 6, 10, 12, 2); g.line(7, 6, 7, 12, 2); g.rect(4, 13, 11, 14, 2); g.set(8, 8, 6); },
    die(g, v) { g.rect(2, 3, 13, 14, 1); g.set(2, 3, 0); g.set(13, 3, 0); g.set(2, 14, 0); g.set(13, 14, 0); [[5, 6], [10, 11], [7, 8], [5, 11], [10, 6]].slice(0, 2 + v % 4).forEach(([x, y]) => g.rect(x, y, x + 1, y + 1, 5)); },
    totem(g, v) { g.rect(5, 1, 10, 15, 1); g.rect(2, 5, 4, 7, 2); g.rect(11, 5, 12, 7, 2); g.rect(6, 3, 6, 3, 5); g.rect(9, 3, 9, 3, 5); g.rect(7, 5, 8, 6, 3); g.line(5, 9, 10, 9, 5); g.rect(6, 11, 6, 11, 3); g.rect(9, 11, 9, 11, 3); g.line(6, 13, 9, 13, 5); },
    torc(g, v) { g.ring(8, 9, 6.5, 4.6, 1); g.rect(6, 1, 9, 5, 0); g.disc(5.3, 3.8, 1.6, 3); g.disc(10.7, 3.8, 1.6, 3); },
    pebble(g, v) { g.ell(8, 9.5, 6.4, 5, 1); g.ell(6, 7, 2, 1.3, 2); g.disc(6, 9.5, 1.1, 6); g.disc(10, 9.5, 1.1, 6); g.set(6, 10, 5); g.set(10, 10, 5); g.line(7, 12, 9, 12, 5); },
    fin(g, v) { g.poly([[2, 14], [6, 2], [14, 9], [11, 14]], 1); for (let i = 0; i < 4; i++) g.line(3 + i * 2, 14, 6 + i * 2, 4 + i * 1.5, 2); },
    crab(g, v) { g.ell(8, 10, 5.2, 3.6, 1); g.disc(3, 5.5, 2.2, 1); g.disc(13, 5.5, 2.2, 1); g.set(3, 4, 0); g.set(13, 4, 0); g.line(4, 8, 3, 7, 1); g.line(12, 8, 13, 7, 1); g.line(3, 12, 1, 14, 2); g.line(13, 12, 15, 14, 2); g.set(6, 7, 6); g.set(10, 7, 6); },
    anchor(g, v) { g.ring(8, 2.5, 1.8, 0.7, 1); g.rect(7, 4, 8, 13, 1); g.rect(4, 6, 11, 6, 1); g.ring(8, 9, 6, 4.6, 1); g.rect(1, 3, 15, 9, 0); g.rect(7, 4, 8, 13, 1); g.rect(4, 6, 11, 6, 1); },
  };

  // ---------------- turning the grid into pixels ----------------
  function shade(g, cols) {
    const out = new Array(256).fill(null);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const k = g.get(x, y); if (!k) continue;
      let c = cols[k];
      if (k <= 3) { const up = g.get(x, y - 1) !== k, lf = g.get(x - 1, y) !== k, dn = g.get(x, y + 1) !== k, rt = g.get(x + 1, y) !== k;
        if (up || lf) c = mix(c, [255, 255, 255], k === 3 ? 0.45 : 0.32); else if (dn || rt) c = mix(c, [0, 0, 0], 0.32); }
      out[y * 16 + x] = c;
    }
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {   // the outline
      if (g.get(x, y)) continue;
      let n = 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const k = g.get(x + dx, y + dy); if (k && k !== 6) n = k; });
      if (n) { const c = cols[n], lum = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; out[y * 16 + x] = n === 4 ? null : lum < 75 ? mix(c, [150, 140, 175], 0.55) : mix(c, [10, 8, 16], 0.78); }
    }
    return out;
  }
  const CACHE = new Map();
  function pixels(def) {
    const key = def.id; if (CACHE.has(key)) return CACHE.get(key);
    const g = new Grid(); (SH[def.sh] || SH.charm)(g, def.v || 0);
    const a = hex(C[def.a] || def.a), b = hex(C[def.b] || def.b), gm = hex(C[def.g] || def.g);
    const px = shade(g, [null, a, b, gm, hex(C.cord), mix(a, [0, 0, 0], 0.62), [255, 255, 255]]);
    CACHE.set(key, px); return px;
  }
  // draw a trinket's picture at x, y, s screen pixels per pixel
  function paint(ctx, def, x, y, s) {
    const px = pixels(def); s = s || 1;
    for (let i = 0; i < 256; i++) { const c = px[i]; if (!c) continue; ctx.fillStyle = css(c); ctx.fillRect(x + (i % 16) * s, y + ((i / 16) | 0) * s, s, s); }
  }

  // ---------------- the list ----------------
  // [name, shape, main, second, gem, what it does]
  const CLASSES = {
    melee: { name: 'Melee', col: '#e0604c', list: [
      ["Berserker's Knuckle", 'ring', 'iron', 'brass', 'ruby', '+15% melee damage, +10% swing speed'],
      ['Whetstone Fob', 'rune', 'stone', 'iron', 'ruby', '+8% melee damage'],
      ["Brawler's Wrap", 'knot', 'red', 'cord', 'ruby', '+12% swing speed'],
      ['Bloodied Tooth', 'tooth', 'bone', 'blood', 'ruby', 'Melee hits heal you 1 health'],
      ["Duelist's Pin", 'brooch', 'silver', 'silver', 'ruby', '+10% melee crit chance'],
      ['Ogre Knucklebone', 'bone', 'bone', 'bone', 'ruby', 'Melee hits knock enemies 40% farther'],
      ['Iron Fang Necklace', 'beads', 'iron', 'bone', 'ruby', '+12% melee damage'],
      ['Red Rage Bead', 'orb', 'blood', 'iron', 'ruby', 'Each melee hit in a row adds 2% damage (up to +20%)'],
      ["Sword-Saint's Coin", 'coin', 'silver', 'iron', 'ruby', '+6% melee damage and +6% crit chance'],
      ["Cleaver's Charm", 'charm', 'iron', 'iron', 'ruby', 'Your swings reach 20% farther'],
      ["Warlord's Signet", 'ring', 'gold', 'gold', 'blood', '+20% melee damage against bosses'],
      ['Shatterhand Stone', 'rune', 'obs', 'obs', 'ember', 'Melee hits crack enemy armour (-3 each hit)'],
      ['Ember Fist Idol', 'idol', 'copper', 'stone', 'ember', 'Melee hits have a 15% chance to set enemies burning'],
      ["Executioner's Mark", 'skull', 'bone', 'bone', 'ruby', '+50% melee damage to enemies below a quarter health'],
      ["Champion's Torc", 'torc', 'gold', 'gold', 'ruby', '+10% melee damage and +10 armour'],
    ] },
    ranged: { name: 'Ranged', col: '#e8c050', list: [
      ["Hawk's Eye Lens", 'lens', 'gold', 'brass', 'topaz', '+12% ranged damage, +10% crit chance'],
      ["Fletcher's Feather", 'feather', 'paper', 'wood', 'topaz', 'Arrows fly 25% faster'],
      ['Quiver Clasp', 'brooch', 'wood', 'brass', 'topaz', '20% chance not to use up an arrow'],
      ['Eagle Talon', 'claw', 'bone', 'brass', 'topaz', '+10% ranged damage'],
      ['Steady Hand Bead', 'orb', 'brass', 'wood', 'topaz', 'Arrows drop half as much'],
      ["Marksman's Monocle", 'lens', 'silver', 'silver', 'sapph', '+15% crit chance with bows'],
      ['Longshot Coin', 'coin', 'brass', 'copper', 'topaz', '+1% ranged damage per block the arrow flew (up to +25%)'],
      ['Owlfeather Fan', 'feather', 'shell', 'wood', 'sun', '+20% ranged damage in the dark'],
      ['Bowstring Ring', 'ring', 'wood', 'brass', 'topaz', 'Bows draw 15% faster'],
      ['Heartseeker Charm', 'heart', 'topaz', 'gold', 'ruby', '1 in 8 arrows bends toward an enemy'],
      ["Hunter's Tooth", 'tooth', 'bone', 'wood', 'topaz', '+8% ranged damage and +8% draw speed'],
      ['Windrider Shell', 'shell', 'shell', 'brass', 'topaz', 'Arrows go through 1 enemy'],
      ['Sunbolt Medallion', 'medal', 'sun', 'gold', 'topaz', 'Arrows light up where they land'],
      ['Deadeye Idol', 'idol', 'gold', 'wood', 'ruby', '+20% ranged damage while standing still'],
      ['Volley Knot', 'knot', 'brass', 'wood', 'topaz', '1 in 6 shots fires two arrows'],
    ] },
    magic: { name: 'Magic', col: '#b080ff', list: [
      ['Arcane Prism', 'shard', 'amet', 'silver', 'amet', '+15% magic damage, spells cost 15% less'],
      ['Mana Pearl', 'orb', 'pearl', 'silver', 'sapph', '+40 max mana'],
      ['Starlit Vial', 'vial', 'glass', 'silver', 'amet', 'Mana comes back 25% faster'],
      ["Witch's Eye", 'eye', 'pearl', 'amet', 'amet', '+10% magic damage'],
      ['Rune of Focus', 'rune', 'slate', 'slate', 'amet', 'Staffs charge 12% faster'],
      ['Moon Sliver', 'moon', 'moon', 'silver', 'amet', '+8% magic damage and +20 max mana'],
      ['Void Shard', 'shard', 'void', 'obs', 'void', 'Spells go through 1 more enemy'],
      ["Spellweaver's Knot", 'knot', 'amet', 'sapph', 'amet', '+12% magic crit chance'],
      ['Ink Scroll', 'scroll', 'paper', 'wood', 'amet', 'Spells cost 10% less'],
      ['Chime of Clarity', 'bell', 'silver', 'amet', 'amet', 'Kills with magic give back 5 mana'],
      ['Astral Compass', 'compass', 'amet', 'silver', 'sapph', 'Magic bolts curve a little toward enemies'],
      ["Sorcerer's Signet", 'ring', 'silver', 'silver', 'amet', '+12% magic damage'],
      ['Hex Doll', 'idol', 'wood', 'cord', 'amet', 'Magic hits slow enemies by 20%'],
      ['Stormcrown Pin', 'brooch', 'gold', 'gold', 'ice', 'Magic hits have a 10% chance to chain lightning'],
      ['Hourglass of Ages', 'hourglass', 'glass', 'brass', 'amet', '+15% magic damage while above half mana'],
    ] },
    holy: { name: 'Holy', col: '#ffe8a0', list: [
      ['Sunlit Reliquary', 'charm', 'sun', 'gold', 'white', '+15% holy damage, heals friends near you'],
      ["Saint's Coin", 'coin', 'gold', 'gold', 'white', '+8% holy damage'],
      ['Halo Ring', 'ring', 'sun', 'gold', 'white', 'Heal 2 health a second'],
      ['Prayer Beads', 'beads', 'pearl', 'wood', 'sun', 'Healing you do is 20% stronger'],
      ['Sun Disc', 'sun', 'sun', 'gold', 'white', 'Holy hits dazzle enemies so they miss more'],
      ['Angel Feather', 'feather', 'pearl', 'gold', 'sun', 'You fall slowly while holding jump'],
      ['Candle Idol', 'idol', 'paper', 'gold', 'sun', 'Light around you and +10% holy damage'],
      ['Blessed Vial', 'vial', 'glass', 'gold', 'sun', 'Potions heal 25% more'],
      ["Martyr's Heart", 'heart', 'rose', 'gold', 'white', 'When you are hurt, friends near you heal 5'],
      ['Choir Bell', 'bell', 'gold', 'pearl', 'sun', '+15% holy damage to ghosts and the dead'],
      ['Dawn Shard', 'shard', 'sun', 'gold', 'white', 'Holy hits burn creatures of the dark'],
      ['Sanctified Key', 'key', 'gold', 'gold', 'white', 'Chests within 20 blocks show on the minimap'],
      ['Seraph Pin', 'brooch', 'pearl', 'gold', 'sun', '+10% holy crit chance'],
      ['Guiding Star', 'star', 'sun', 'gold', 'white', '+12% holy damage'],
      ["Pilgrim's Shell", 'shell', 'pearl', 'gold', 'sun', 'Once every 5 minutes, a killing hit leaves you at 1 health'],
    ] },
    thrower: { name: 'Thrower', col: '#70c8ff', list: [
      ["Juggler's Strap", 'torc', 'sapph', 'silver', 'ice', '+15% thrown damage, +1 bounce'],
      ['Whirl Bead', 'orb', 'ice', 'silver', 'ice', 'Thrown things fly 15% faster'],
      ['Knife-Belt Buckle', 'brooch', 'iron', 'iron', 'sapph', '20% chance not to use up a thrown item'],
      ['Featherweight Knot', 'knot', 'ice', 'silver', 'sapph', 'Thrown things fly 25% farther'],
      ['Gull Feather', 'feather', 'pearl', 'slate', 'sapph', '+10% thrown damage'],
      ["Slinger's Pebble", 'pebble', 'stone', 'slate', 'sapph', '+12% thrown crit chance'],
      ['Boomerang Moon', 'moon', 'ice', 'silver', 'sapph', 'Thrown blades come back to you'],
      ['Quickdraw Ring', 'ring', 'silver', 'silver', 'ice', 'Throw 15% faster'],
      ['Venom Tooth', 'tooth', 'bone', 'emer', 'emer', 'Thrown hits poison (6 a second for 4 seconds)'],
      ['Sharpshell', 'shell', 'ice', 'silver', 'sapph', 'Thrown things go through 1 enemy'],
      ['Catcher Claw', 'claw', 'silver', 'sapph', 'ice', 'Catch your thrown weapon for +10% damage on the next throw'],
      ['Three-Coin Bundle', 'coin', 'silver', 'iron', 'sapph', '1 in 6 throws throws three'],
      ['Wind Idol', 'idol', 'ice', 'slate', 'sapph', 'Thrown things drop half as much'],
      ['Hawkwing Pin', 'brooch', 'slate', 'silver', 'ice', '+8% thrown damage and +8% throw speed'],
      ['Juggling Star', 'star', 'ice', 'silver', 'sapph', 'After 5 thrown hits in a row, the next one does double'],
    ] },
    trapper: { name: 'Trapper', col: '#f0a050', list: [
      ["Tinkerer's Cog", 'gear', 'copper', 'brass', 'topaz', '+20% trap damage, one more trap at a time'],
      ['Springcoil Ring', 'ring', 'copper', 'iron', 'ember', 'Traps arm 30% faster'],
      ['Snare Knot', 'knot', 'cord', 'rust', 'ember', 'Trapped enemies are held 1 second longer'],
      ['Powder Vial', 'vial', 'glass', 'black', 'ember', 'Bombs and traps blast 20% bigger'],
      ['Iron Jaw', 'tooth', 'iron', 'rust', 'ember', '+12% trap damage'],
      ['Fuse Charm', 'charm', 'rust', 'copper', 'ember', '+10% trap damage and one more trap at a time'],
      ['Clockwork Beetle', 'scarab', 'copper', 'brass', 'topaz', 'Enemies do not see your traps'],
      ['Tripwire Cog', 'gear', 'iron', 'rust', 'ember', 'Trap hits slow enemies by 30%'],
      ["Sapper's Medal", 'medal', 'copper', 'brass', 'ember', 'Your own traps and bombs never hurt you'],
      ['Rust Key', 'key', 'rust', 'rust', 'ember', 'Trap hits crack enemy armour'],
      ['Blackpowder Bead', 'orb', 'black', 'copper', 'ember', '+15% bomb damage'],
      ['Spike Shell', 'shell', 'rust', 'iron', 'ember', 'Traps hit twice'],
      ['Mole Idol', 'idol', 'wood', 'stone', 'topaz', 'Place traps 2 blocks farther away'],
      ['Ember Cog', 'gear', 'lava', 'copper', 'sun', 'Traps set enemies burning'],
      ["Mastermind's Signet", 'ring', 'brass', 'brass', 'topaz', 'Two more traps at a time'],
    ] },
    summoner: { name: 'Summoner', col: '#60e0b0', list: [
      ["Beastcaller's Horn", 'horn', 'bone', 'jade', 'teal', 'One more helper at a time'],
      ['Bond Ring', 'ring', 'jade', 'silver', 'teal', 'Helpers do 15% more damage'],
      ["Shepherd's Bell", 'bell', 'jade', 'brass', 'teal', 'Helpers move 25% faster'],
      ['Soulstone', 'rune', 'slate', 'slate', 'teal', 'Helpers have 30% more health'],
      ['Spirit Feather', 'feather', 'ghost', 'jade', 'teal', '+10% helper damage'],
      ['Little Totem', 'totem', 'wood', 'jade', 'teal', '+12% helper damage'],
      ['Pack Fang', 'tooth', 'bone', 'jade', 'teal', 'Helpers attack 15% faster'],
      ['Kinship Beads', 'beads', 'jade', 'wood', 'teal', 'Helpers heal when you heal'],
      ['Moth Lamp', 'moth', 'ghost', 'jade', 'teal', 'Helpers glow and light the dark'],
      ['Howling Horn', 'horn', 'slate', 'jade', 'teal', 'One more helper, but helpers do 10% less damage'],
      ['Leash Charm', 'charm', 'jade', 'cord', 'teal', 'Helpers stay closer and guard you'],
      ['Spirit Orb', 'orb', 'teal', 'jade', 'teal', 'Helpers come back twice as fast after falling'],
      ['Grove Leaf', 'leaf', 'leaf', 'moss', 'teal', 'Helpers heal 2 health a second'],
      ["Alpha's Mark", 'skull', 'bone', 'jade', 'teal', 'Your hits mark enemies: helpers do +25% to them'],
      ["Caller's Brooch", 'brooch', 'jade', 'gold', 'teal', '+8% helper damage and one more helper'],
    ] },
    guardian: { name: 'Guardian', col: '#a8b0c8', list: [
      ['Bulwark Stone', 'rune', 'stone', 'stone', 'sapph', '+8 armour'],
      ['Aegis Pin', 'brooch', 'silver', 'iron', 'sapph', 'Blocked hits do 20% less'],
      ['Tower Ring', 'ring', 'iron', 'iron', 'sapph', '+6 armour and +5% max health'],
      ['Parry Bead', 'orb', 'sapph', 'iron', 'sapph', 'Perfect-block window 40% longer'],
      ['Thorn Shell', 'shell', 'slate', 'iron', 'emer', 'Blocked enemies take 15 damage'],
      ['Oak Heart', 'heart', 'wood', 'moss', 'leaf', '+40 max health'],
      ['Iron Bell', 'bell', 'iron', 'slate', 'sapph', 'When you block, enemies near you are pushed back'],
      ['Turtle Shell', 'shell', 'moss', 'wood', 'leaf', '+15 armour'],
      ["Shield-Bearer's Torc", 'torc', 'silver', 'silver', 'sapph', 'Shield bashes do 20% more'],
      ['Steadfast Key', 'key', 'iron', 'iron', 'sapph', 'Nothing knocks you back while blocking'],
      ['Mountain Idol', 'idol', 'stone', 'slate', 'sapph', '+10% guardian damage (shield slams and bashes)'],
      ['Vow Medallion', 'medal', 'silver', 'iron', 'sapph', '+12% guardian damage'],
      ['Mirror Charm', 'charm', 'silver', 'silver', 'ice', 'Perfect blocks send shots back'],
      ['Rampart Knot', 'knot', 'iron', 'slate', 'sapph', '+4 armour for each friend near you'],
      ["Warden's Signet", 'ring', 'silver', 'slate', 'sapph', 'After a block, your next hit does +30%'],
    ] },
  };
  const OTHER = {
    everyday: { name: 'Everyday', col: '#c8c0b0', list: [
      ['Lucky Clover', 'leaf', 'emer', 'moss', 'sun', 'Enemies and chests drop a little more'],
      ["Miner's Charm", 'rune', 'stone', 'stone', 'topaz', '+25% mining speed'],
      ['Glowstone Pendant', 'charm', 'teal', 'silver', 'white', 'A soft light around you'],
      ['Bubble Pearl', 'orb', 'glass', 'sea', 'sea', 'Hold your breath twice as long'],
      ['Frog Charm', 'idol', 'leaf', 'moss', 'sun', 'Jump higher'],
      ["Rabbit's Foot", 'bone', 'shell', 'shell', 'rose', '+10% running speed'],
      ['Magnet Stone', 'rune', 'red', 'iron', 'silver', 'Pick things up from much farther'],
      ['Coin of Greed', 'coin', 'gold', 'gold', 'topaz', '+25% rupees'],
      ['Ring of Mending', 'ring', 'emer', 'silver', 'emer', 'Heal 1 health a second'],
      ['Heart Locket', 'heart', 'ruby', 'gold', 'pearl', '+20 max health'],
      ['Ironbark Knot', 'knot', 'wood', 'iron', 'leaf', '+4 armour'],
      ['Featherfall Plume', 'feather', 'pearl', 'sea', 'ice', 'No fall damage'],
      ['Lava Charm', 'sun', 'lava', 'obs', 'sun', '3 seconds of lava safety, then it cools'],
      ['Sea Shell', 'shell', 'coral', 'shell', 'pearl', 'Swim 30% faster'],
      ["Owl's Eye", 'eye', 'sun', 'wood', 'topaz', 'See farther in the dark'],
      ['Sand Hourglass', 'hourglass', 'glass', 'wood', 'sun', 'Potion effects last 25% longer'],
      ['Mana Crystal', 'shard', 'sapph', 'ice', 'sapph', '+20 max mana'],
      ['Vampire Fang', 'tooth', 'pearl', 'blood', 'blood', 'Every 10th hit heals you 5'],
      ['Star Compass', 'compass', 'brass', 'brass', 'ruby', 'Points to the nearest chest'],
      ['Ancient Key', 'key', 'copper', 'copper', 'jade', 'Opens locked doors and chests'],
      ['Climbing Claw', 'claw', 'iron', 'wood', 'ruby', 'Slide slowly down walls and jump off them'],
      ['Bell of Warning', 'bell', 'brass', 'wood', 'red', 'Rings when an enemy comes near'],
      ['Spore Flask', 'vial', 'glass', 'moss', 'moss', 'Poison cannot hurt you'],
      ['Coral Ring', 'ring', 'coral', 'shell', 'pearl', '+2 armour and +10 max health'],
      ['Moonstone', 'moon', 'pearl', 'silver', 'sapph', '+5% damage of every kind'],
      ['Sunstone', 'sun', 'topaz', 'gold', 'ruby', '+5% crit chance of every kind'],
      ['Gilded Scarab', 'scarab', 'gold', 'gold', 'jade', '+10% damage of every kind'],
      ['Twin Bead', 'beads', 'sapph', 'ruby', 'amet', '+8 max mana and +8 max health'],
      ['Wind Bead', 'orb', 'ghost', 'silver', 'ice', '+15% speed in the air'],
      ['Stoneskin Idol', 'idol', 'stone', 'stone', 'jade', '+6 armour while standing still'],
      ["Dwarf's Lantern", 'lantern', 'iron', 'iron', 'sun', 'Light around you and +10% mining speed'],
      ['Old Anchor', 'anchor', 'iron', 'iron', 'rust', 'Sink fast in water and nothing pushes you in currents'],
    ] },
    changer: { name: 'Changes a weapon', col: '#ff9ad0', list: [
      ['Splitting Fletch', 'feather', 'pearl', 'wood', 'ice', 'Arrows split into 3 when they hit'],
      ['Ricochet Band', 'torc', 'teal', 'silver', 'teal', 'Thrown things bounce two more times'],
      ['Echo Bell', 'bell', 'amet', 'brass', 'amet', '1 in 5 spells casts twice'],
      ['Ember Brand', 'rune', 'obs', 'obs', 'ember', 'Melee hits set enemies burning'],
      ['Frost Brand', 'rune', 'slate', 'slate', 'ice', 'Melee hits chill and slow enemies'],
      ['Storm Brand', 'rune', 'obs', 'obs', 'sun', 'Melee hits throw lightning to a nearby enemy'],
      ['Twin Fang', 'tooth', 'bone', 'sapph', 'sapph', 'Throw two at once'],
      ['Comet Seed', 'orb', 'lava', 'obs', 'sun', 'Spells blow up where they land'],
      ['Mirror Shard', 'shard', 'glass', 'silver', 'glass', 'Every shot also fires one backwards'],
      ['Seeker Eye', 'eye', 'pearl', 'red', 'ruby', 'Arrows chase enemies'],
      ['Gravity Stone', 'pebble', 'obs', 'void', 'void', 'Bolts arc down and burst on the floor'],
      ['Ghost Thread', 'knot', 'ghost', 'ghost', 'ghost', 'Shots pass through rock'],
      ['Spiral Shell', 'shell', 'rose', 'shell', 'amet', 'Shots spiral as they fly and hit more'],
      ['Boomerang Charm', 'charm', 'wood', 'brass', 'topaz', 'Your third sword swing throws the blade and it comes back'],
    ] },
    move: { name: 'A new move', col: '#9ae0ff', list: [
      ['Stormstep Anklet', 'torc', 'ice', 'silver', 'sapph', 'Jump again in the air'],
      ['Shadow Sash', 'knot', 'obs', 'black', 'amet', 'Double-tap left or right to dash'],
      ['Grapple Claw', 'claw', 'iron', 'iron', 'silver', 'Hook onto walls and ceilings'],
      ['Wall-Kick Band', 'ring', 'stone', 'iron', 'sapph', 'Kick off walls to jump again'],
      ['Ground-Pound Stone', 'rune', 'stone', 'stone', 'ember', 'Press down in the air to slam the ground'],
      ['Blink Pearl', 'orb', 'amet', 'silver', 'amet', 'Teleport a few blocks toward the mouse'],
      ['Glide Feather', 'feather', 'sun', 'brass', 'topaz', 'Hold jump to glide'],
      ['Tumbler Knot', 'knot', 'copper', 'brass', 'topaz', 'Roll through enemies without getting hurt'],
      ['Spring Coil', 'gear', 'iron', 'silver', 'ice', 'Hold down, then jump for a huge leap'],
      ["Swimmer's Fin", 'fin', 'sea', 'ice', 'sea', 'Dash through water'],
    ] },
    trade: { name: 'Trade-off', col: '#ff6060', list: [
      ['Glass Heart', 'heart', 'glass', 'silver', 'rose', '+40% damage, but 30% less max health'],
      ['Berserk Mask', 'mask', 'red', 'black', 'blood', 'Up to +60% damage the lower your health'],
      ['Leaden Boots', 'anchor', 'slate', 'slate', 'iron', 'Nothing knocks you back, but 15% slower'],
      ['Blood Pact Ring', 'ring', 'blood', 'black', 'ruby', 'Spells cost health instead of mana'],
      ['Cursed Coin', 'coin', 'obs', 'void', 'void', '+50% loot, but enemies hit 25% harder'],
      ['Featherbones', 'bone', 'pearl', 'pearl', 'ice', '+30% speed, but -20 armour'],
      ["Gambler's Die", 'die', 'pearl', 'pearl', 'ruby', 'Every hit does anywhere from 0% to 200%'],
      ["Hermit's Shell", 'shell', 'stone', 'moss', 'leaf', '+30 armour, but you cannot run fast'],
      ['Burning Heart', 'heart', 'lava', 'obs', 'sun', '+25% damage, but you slowly lose health'],
      ['Silent Bell', 'bell', 'slate', 'black', 'slate', 'Enemies do not notice you, but -20% damage'],
    ] },
    helper: { name: 'Helper', col: '#a0ffd0', list: [
      ['Wisp Lantern', 'lantern', 'brass', 'brass', 'teal', 'A wisp circles you and zaps enemies'],
      ['Pebble Familiar', 'pebble', 'stone', 'slate', 'stone', 'A little rock that fights beside you'],
      ['Bone Moth', 'moth', 'bone', 'shell', 'pearl', 'A moth that drains 1 health per hit for you'],
      ['Ember Sprite', 'orb', 'lava', 'copper', 'sun', 'A spark that flies at enemies and burns them'],
      ['Little Crab', 'crab', 'coral', 'shell', 'pearl', 'A crab that pinches enemies near your feet'],
      ['Ghost Owl', 'feather', 'ghost', 'slate', 'ice', 'An owl that swoops at the nearest enemy'],
    ] },
  };
  const LIST = [], GROUPS = [];
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  function add(key, grp) {
    GROUPS.push({ key, name: grp.name, col: grp.col });
    grp.list.forEach(([name, sh, a, b, g, desc], i) => LIST.push({ id: 'v4t_' + slug(name), name, sh, a, b, g, desc, grp: key, v: i * 7 + key.length }));
  }
  Object.keys(CLASSES).forEach((k) => add(k, CLASSES[k]));
  Object.keys(OTHER).forEach((k) => add(k, OTHER[k]));
  const api = { LIST, GROUPS, CLASSES, SH, paint, pixels, C };
  if (root && root.RW) root.RW.v4trinkets = api; else if (root) root.V4TRINKETS = api;
})(typeof window !== 'undefined' ? window : globalThis);

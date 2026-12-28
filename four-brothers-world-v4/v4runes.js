// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere (this site, Caleb 2026-12-18): the new rune system, part A: the ladder of 20 runes, mining power, the
// layers' hardness, the small extras, and the rune marks on your body. (Quests, tablets and the forges come next.)
//  * 20 runes: 1 Flint 2 Stone 3 Iron 4 Bronze 5 Platinum 6 Stygian 7 Soulsteel 8 Duat | 9 Coralite 10 Fangstone |
//    11 Verdigrite 12 Leafscale | 13 Cindrite 14 Magmashell | 15 Fossilite 16 Gravesteel | 17 Voidglass 18 Nullstone |
//    19 Abyssite 20 Sovereign. In each layer the first rune mines that layer's ores and the second (the ring rune) opens
//    the next seal. Kept in P.flags.v4rune; old saves start from no rune (the old P.flags.rune is ignored).
//  * Hardness: each layer's rock and its seal stay as they were (Coral 9, Kelp 11, Scald 13, Bone 15, Void 17, Heart 19);
//    each layer's ores move one step up (10, 12, 14, 16, 18) and Abyssite ore needs the Nullstone rune (19).
//  * Small extras, growing with each rune: a little more light around you, mining reach (+1 block by the last rune),
//    ore sense (ores nearby glow faintly through the dark; the range grows), and faster block placing.
//  * Rune marks: a different carved symbol on your stone body for each rune you have, in your current rune's colour,
//    slowly pulsing.
(function (RW) {
  'use strict';
  const P = RW.player, A = RW.art, E = RW.ent, WD = RW.world;
  if (!P || !A) return;
  const RUNES = [
    { n: 'Bare', p: 1, c: '#e8dcc0' },
    { n: 'Flint', p: 2, c: '#e8dcc0' }, { n: 'Stone', p: 3, c: '#9a9aa8' }, { n: 'Iron', p: 4, c: '#c0b8a8' }, { n: 'Bronze', p: 5, c: '#e09a4a' },
    { n: 'Platinum', p: 6, c: '#e0ecf4' }, { n: 'Stygian', p: 7, c: '#9a6ae8' }, { n: 'Soulsteel', p: 8, c: '#6ae0f4' }, { n: 'Duat', p: 9, c: '#f4d060' },
    { n: 'Coralite', p: 10, c: '#ff8a9a', layer: 1 }, { n: 'Fangstone', p: 11, c: '#ff6a7a', layer: 1, ring: 1 },
    { n: 'Verdigrite', p: 12, c: '#7ae0a0', layer: 2 }, { n: 'Leafscale', p: 13, c: '#5ac86a', layer: 2, ring: 1 },
    { n: 'Cindrite', p: 14, c: '#ff9a4a', layer: 3 }, { n: 'Magmashell', p: 15, c: '#ff6a2a', layer: 3, ring: 1 },
    { n: 'Fossilite', p: 16, c: '#f0e8cc', layer: 4 }, { n: 'Gravesteel', p: 17, c: '#d8d0b4', layer: 4, ring: 1 },
    { n: 'Voidglass', p: 18, c: '#b08aff', layer: 5 }, { n: 'Nullstone', p: 19, c: '#8a5ae0', layer: 5, ring: 1 },
    { n: 'Abyssite', p: 22, c: '#6c4aa8', layer: 6 }, { n: 'Sovereign', p: 26, c: '#d8a0ff', layer: 6 } ];
  const MAX = RUNES.length - 1;
  const lvl = () => Math.max(0, Math.min(MAX, (P.flags && P.flags.v4rune) | 0));
  RW.v4runes = { RUNES, MAX, lvl, set(n) { P.flags = P.flags || {}; P.flags.v4rune = Math.max(0, Math.min(MAX, n | 0)); marksDirty(); } };

  // ---------------- mining power ----------------
  P.power = () => RUNES[lvl()].p;
  P.bestPower = () => RUNES[lvl()].p;
  if (RW.v2runes) { const R2 = RW.v2runes; R2.power = () => RUNES[lvl()].p; R2.name = (t) => { const k = t == null ? lvl() : t; return k ? RUNES[k].n + ' rune' : 'No rune yet'; }; R2.color = (t) => RUNES[t == null ? lvl() : Math.min(MAX, t)].c; R2.v4 = true; }

  // ---------------- the layers' ores one step harder than their rock ----------------
  const ORE_HARD = { v3coralite: 10, v3verdigrite: 12, v3cindrite: 14, v3fossilite: 16, v3nullstone: 18, abyssite: 19 };
  Object.keys(ORE_HARD).forEach((k) => { const id = RW.T[k]; if (id != null && RW.TILES[id]) RW.TILES[id].hard = ORE_HARD[k]; });

  // ---------------- small extras ----------------
  RW.v4reach = () => (5.2 + lvl() / MAX) * (RW.v4runeMul ? RW.v4runeMul() : 1);   // forge upgrades add 10% each   // up to +1 block by the last rune
  const senseR = () => (lvl() ? (3 + lvl() * 1.2) * (RW.v4runeMul ? RW.v4runeMul() : 1) : 0);   // ore sense range in blocks
  const baseUp = E && E.updateShots;
  if (baseUp) E.updateShots = function (dt) { const r = baseUp.apply(this, arguments);
    try { const n = lvl(); if (n && !P.dead && RW.fx && RW.fx.light) { const c = P.center(), k = (0.1 + n * 0.012) * (RW.v4runeMul ? RW.v4runeMul() : 1), col = RUNES[n].c, rgb = [1, 3, 5].map((i) => parseInt(col.slice(i, i + 2), 16) / 255); RW.fx.light(c.x, c.y, k * (0.6 + rgb[0] * 0.4), k * (0.6 + rgb[1] * 0.4), k * (0.6 + rgb[2] * 0.4)); } } catch (e) { /* only light */ }
    return r; };
  // faster placing: the place cooldown, if the game has one, shrinks a little with each rune
  const baseTP = P.tryPlace;
  if (baseTP) P.tryPlace = function () { const r = baseTP.apply(this, arguments); if (P.placeCd > 0) P.placeCd *= 1 - lvl() * 0.02; return r; };
  // ore sense: ores within range glow faintly through the dark (drawn over the light)
  const baseOver = RW.fx && RW.fx.drawOver;
  if (baseOver) RW.fx.drawOver = function (g, cam) { const r = baseOver.apply(this, arguments);
    try { const R = senseR(); if (R && WD && WD.fg && !P.dead) { const TS = RW.TILE, c = P.center(), cx = Math.floor(c.x / TS), cy = Math.floor(c.y / TS), ox = -Math.round(cam.x), oy = -Math.round(cam.y), Ri = Math.ceil(R), t = performance.now() / 1000;
        g.save(); g.globalCompositeOperation = 'lighter';
        for (let y = cy - Ri; y <= cy + Ri; y++) for (let x = cx - Ri; x <= cx + Ri; x++) { const d2 = (x - cx) ** 2 + (y - cy) ** 2; if (d2 > R * R || !WD.inb(x, y)) continue; const tt = RW.TILES[WD.fg[y * WD.W + x]]; if (!tt || tt.tex !== 'ore') continue;
          const fall = 1 - Math.sqrt(d2) / R, a = 0.18 * fall * (0.75 + 0.25 * Math.sin(t * 2 + x * 0.7 + y)); g.fillStyle = tt.ore || '#ffffff'; g.globalAlpha = a; g.fillRect(x * TS + ox + 2, y * TS + oy + 2, TS - 4, TS - 4); }
        g.restore(); } } catch (e) { /* only a look */ }
    return r; };

  // ---------------- rune marks on the body ----------------
  // 20 different carved symbols (3 wide, 4 tall), placed on the grey stone below the cap, one per rune you have
  const SYM = [[[1,0],[1,1],[1,2],[1,3],[0,1],[2,2]],[[0,0],[1,1],[2,2],[2,0],[0,2],[1,3]],[[0,0],[0,1],[0,2],[0,3],[1,1],[2,0]],[[1,0],[0,1],[2,1],[1,2],[1,3]],[[0,0],[2,0],[1,1],[1,2],[0,3],[2,3]],
    [[0,0],[1,0],[2,0],[1,1],[1,2],[1,3]],[[0,1],[1,0],[2,1],[1,2],[0,3],[2,3]],[[0,0],[0,1],[1,1],[2,1],[2,2],[2,3]],[[0,0],[2,0],[0,1],[2,1],[1,2],[1,3]],[[1,0],[0,1],[1,1],[2,1],[0,3],[2,3]],
    [[0,0],[1,0],[0,1],[0,2],[1,2],[0,3]],[[2,0],[1,1],[0,2],[1,2],[2,3]],[[0,0],[2,0],[1,1],[0,2],[2,2],[1,3]],[[1,0],[1,1],[0,2],[2,2],[1,3]],[[0,0],[1,1],[1,2],[2,3],[0,3]],
    [[0,0],[0,1],[0,2],[1,2],[2,2],[2,1]],[[1,0],[2,1],[1,2],[0,1],[1,3]],[[0,0],[2,0],[0,3],[2,3],[1,1],[1,2]],[[0,1],[1,1],[2,1],[1,0],[1,3]],[[0,0],[1,0],[2,1],[1,2],[0,3],[1,3]]];
  RW.v4runes.SYM = SYM;   // (this site) the new rock heroes carve it into their own stone (v4rocks.js)
  const marked = new WeakMap(); let ver = 0; function marksDirty() { ver++; }
  function bake(fr, n) {
    const w = fr.width, h = fr.height, src = fr.getContext('2d').getImageData(0, 0, w, h).data;
    const grey = (x, y) => { if (x < 0 || y < 0 || x >= w || y >= h) return false; const i = (y * w + x) * 4; if (src[i + 3] < 200) return false; return Math.max(src[i], src[i + 1], src[i + 2]) - Math.min(src[i], src[i + 1], src[i + 2]) < 70; };
    const top = Math.round(h * 0.45), spots = []; for (let y = top; y < h - 4; y += 5) for (let x = 1; x < w - 3; x += 4) { let ok = true; for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 3; dx++) if (!grey(x + dx, y + dy)) ok = false; if (ok) spots.push([x, y]); }
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647); for (let i = spots.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [spots[i], spots[j]] = [spots[j], spots[i]]; }
    const out = document.createElement('canvas'); out.width = w; out.height = h; const g = out.getContext('2d'); g.drawImage(fr, 0, 0);
    const lay = document.createElement('canvas'); lay.width = w; lay.height = h; const q = lay.getContext('2d'); q.fillStyle = RUNES[n].c;
    const cnt = Math.max(1, Math.round(n * n / MAX));   // (Caleb) fewer in the middle levels, covered at the top: 5 -> 1, 12 -> 7, 20 -> 20
    for (let k = 0; k < cnt && spots.length; k++) { const [x, y] = spots[k % spots.length]; SYM[k % SYM.length].forEach(([a, b]) => q.fillRect(x + a, y + b, 1, 1)); }
    g.drawImage(lay, 0, 0); out.__v4marks = lay; return out;
  }
  const baseRS = A.rockSprites;
  A.rockSprites = function (look) {
    const fr = baseRS.apply(this, arguments), n = lvl(); if (!n || !look || !P.look || JSON.stringify(look) !== JSON.stringify(P.look)) return fr;   // only your own hero carries your marks
    let m = marked.get(fr); if (!m || m.n !== n || m.ver !== ver) { m = { n, ver, frames: fr.map(([a, b]) => { const a2 = bake(a, n); const b2 = A.flip ? A.flip(a2) : a2; if (b2 !== a2) b2.__v4marks = A.flip(a2.__v4marks); return [a2, b2]; }) }; marked.set(fr, m); }
    return m.frames;
  };
  // the marks pulse slowly: a soft glowing copy of them drawn over the hero, brighter and dimmer
  const baseDP = E && E.drawPlayer;
  if (baseDP) E.drawPlayer = function (g) {
    const raw = g.drawImage; let lay = null, args = null;
    g.drawImage = function (img) { const r = raw.apply(this, arguments); if (img && img.__v4marks && !lay) { lay = img.__v4marks; args = [].slice.call(arguments, 1); this.save(); this.globalCompositeOperation = 'lighter'; this.globalAlpha = 0.25 + 0.25 * Math.sin(performance.now() / 900); raw.apply(this, [lay].concat(args)); this.restore(); } return r; };
    try { return baseDP.apply(this, arguments); } finally { g.drawImage = raw; }
  };
})(window.RW);

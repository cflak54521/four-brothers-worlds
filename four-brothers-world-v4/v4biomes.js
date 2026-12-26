// © 2026 Isaac Flake. All Rights Reserved.
// v4biomes (Caleb 2026-12-12): biome pockets inside each layer, about 150 blocks wide.
//  * Each layer has 6 biomes. Every world rolls each one: it shows up with its own chance (30% to 90%, also from the seed),
//    so a world has some and not others. What a missing biome gives you can be crafted from other things instead.
//  * Each biome has its own stone, plants and glowing things, its own gem or ore, a block set for building, loot chests,
//    its own creatures and its own sound. Its name shows by the depth meter while you are inside it.
//  * Built so far: Amethyst Geode (the Hollow) and Sunken Lagoon (the Coral Caverns). The rest follow once these look right.
(function (RW) {
  'use strict';
  const F = RW.v3fine, A = RW.art, WD = RW.world, R = RW.register, P = RW.player; if (!F || !RW.TILES || !WD || !R) return;
  // (Caleb 2026-12-17) switched on for everyone, with the bigger worlds
  const T = RW.T, TS = RW.TILE || 16;
  const addTile = (d) => { if (T[d.key] != null) return T[d.key]; const id = RW.TILES.length; RW.TILES.push(Object.assign({}, d, { id })); T[d.key] = id; return id; };
  const item = (o) => R.item(Object.assign({ stack: 99 }, o));
  const recipe = (r) => { if (R.recipe) R.recipe(r); else RW.RECIPES.push(r); };
  const shade = (c, k) => (RW.shade ? RW.shade(c, k) : c);
  const addWall = (d) => { if (RW.W[d.key] != null) return RW.W[d.key]; const id = RW.WALLS.length; RW.WALLS.push(d); RW.W[d.key] = id; return id; };
  // each biome's own back wall, a little brighter than cave rock so its glow shows in the open space
  addWall({ key: 'v4amwall', colors: ['#3a2858', '#46326a', '#2e1e48'] });
  addWall({ key: 'v4lagwall', colors: ['#1e3e48', '#264a56', '#18323a'] });

  // ---------------- decorations (small things that don't block you) ----------------
  const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const DECOR = {
    // a cluster of amethyst points growing from the floor (flip: from the ceiling)
    amcluster(g, p) { [[3, 7, 3], [7, 2, 3], [10, 6, 3], [12, 10, 2]].forEach(([x, y, w]) => { px(g, x, y + 1, w, 16 - y - 1, p[2]); px(g, x + 1, y, w - 1, 1, p[1]); px(g, x, y + 1, 1, 16 - y - 1, p[0]); px(g, x + w - 1, y + 3, 1, 13 - y, p[3]); px(g, x + 1, y + 2, 1, 2, '#ffffff'); }); },
    // a glowing lagoon anemone: a short stalk and a bright frill
    lanemone(g, p) { px(g, 6, 11, 4, 5, p[3]); px(g, 7, 11, 1, 5, p[2]); for (let k = 0; k < 6; k++) { const x = 3 + k * 2, h = 3 + (k % 3); px(g, x, 11 - h, 1, h, p[1]); px(g, x, 10 - h, 1, 1, p[0]); } },
    // tall glowing sea grass
    lgrass(g, p) { for (let k = 0; k < 5; k++) { const x = 2 + k * 3, h = 8 + ((k * 7) % 6); for (let y = 0; y < h; y++) px(g, x + (y % 4 < 2 ? 0 : 1), 15 - y, 1, 1, y > h - 3 ? p[0] : p[2]); } },
  };
  const decSprites = {};
  const baseDecor = A.drawDecor;
  A.drawDecor = function (g, t, sx, sy) {
    if (t && t.v4bio) { let c = decSprites[t.id]; if (!c) { c = document.createElement('canvas'); c.width = c.height = 16; const gg = c.getContext('2d'); DECOR[t.v4bio](gg, t.pal); if (t.flip) { const d = document.createElement('canvas'); d.width = d.height = 16; const dg = d.getContext('2d'); dg.translate(0, 16); dg.scale(1, -1); dg.drawImage(c, 0, 0); c = d; } decSprites[t.id] = c; } g.drawImage(c, sx, sy); return; }
    return baseDecor.apply(this, arguments);
  };

  // a crystal shape for the overlay, and (Caleb 2026-12-12) often a cluster: 1-3 smaller ones fanning out from the same root
  function addCrystal(ctx, x, y, ux, uy, L, w0, rnd) {
    const list = ctx.crystals || (ctx.crystals = []), put = (a, l2, w2) => list.push([x + 0.5, y + 0.5, +Math.cos(a).toFixed(3), +Math.sin(a).toFixed(3), +l2.toFixed(1), +w2.toFixed(2)]);
    const a0 = Math.atan2(uy, ux); put(a0, L, w0);
    if (rnd() < 0.55) { const n = 1 + Math.floor(rnd() * 3); for (let i = 0; i < n; i++) { const side = i % 2 ? 1 : -1; put(a0 + side * (0.3 + rnd() * 0.4) * (1 + Math.floor(i / 2) * 0.6), L * (0.45 + rnd() * 0.35), w0 * (0.5 + rnd() * 0.3)); } }
  }
  // ---------------- the biomes ----------------
  // layer: 0 Hollow, 1 Coral, 2 Kelp, 3 Scald, 4 Bone, 5 Hollow Dark
  const B = {};
  // Amethyst Geode: a huge hollow stone egg lined with glowing purple crystal, giant crystals pointing in from every wall
  {
    const pal = ['#f0d8ff', '#c890f8', '#8a4ad0', '#4a2280'];
    const t = {
      shell: addTile({ key: 'v4b_geoshell', name: 'Geode Shell', solid: true, hard: 4, time: 1.0, drop: 'v4b_geoshell', colors: ['#2e2a34', '#3a3640', '#221f28'], tex: 'nodule', nod: '#5a5664' }),
      quartz: addTile({ key: 'v4b_quartz', name: 'Geode Quartz', solid: true, hard: 4, time: 1.0, drop: 'v4b_quartz', colors: ['#8a8498', '#a49eb4', '#6a647a'], tex: 'facet' }),
      agate: addTile({ key: 'v4b_agate', name: 'Banded Agate', solid: true, hard: 4, time: 1.0, drop: 'v4b_agate', colors: ['#4e3a5a', '#664c74', '#382a44'], tex: 'layer' }),
      deepam: addTile({ key: 'v4b_deepam', name: 'Deep Amethyst', solid: true, hard: 4, time: 1.2, drop: 'v4gem_amethyst', colors: ['#4a2478', '#6a3aa0', '#2e1450'], tex: 'facet' }),
      crust: addTile({ key: 'v4b_amcrust', name: 'Amethyst Crust', solid: true, hard: 4, time: 1.1, drop: 'v4b_amcrust', colors: ['#3a2460', '#4a3478', '#26163e'], tex: 'facet' }),
      crystal: addTile({ key: 'v4b_amcrystal', name: 'Amethyst Crystal', solid: true, hard: 4, time: 1.4, drop: 'v4gem_amethyst', colors: ['#a870f0', '#e0c8ff', '#6a38b8'], tex: 'facet', light: [0.14, 0.05, 0.22] }),
      floor: addTile({ key: 'v4b_amfloor', name: 'Crystal Floor', solid: true, hard: 4, time: 1.0, drop: 'v4b_amfloor', colors: ['#8a5ad0', '#c8a8f8', '#5a3290'], tex: 'facet', light: [0.07, 0.03, 0.11] }),
      bricks: addTile({ key: 'v4b_ambricks', name: 'Amethyst Bricks', solid: true, hard: 3, time: 0.9, drop: 'v4b_ambricks', colors: ['#6a48a0', '#8a68c0', '#4a2e78'], tex: 'brick' }),
      cluster: addTile({ key: 'v4b_amcluster', name: 'Amethyst Cluster', solid: false, hard: 1, time: 0.3, drop: 'v4gem_amethyst', decor: 'v4bio', v4bio: 'amcluster', pal, light: [0.1, 0.04, 0.16] }),
      clusterD: addTile({ key: 'v4b_amclusterd', name: 'Amethyst Cluster', solid: false, hard: 1, time: 0.3, drop: 'v4gem_amethyst', decor: 'v4bio', v4bio: 'amcluster', flip: true, pal, light: [0.1, 0.04, 0.16] }),
      chest: addTile({ key: 'v4b_geochest', name: 'Geode Chest', solid: true, hard: 1, time: 1.0, decor: 'chest', loot: 'v4geode', light: [0.18, 0.08, 0.26] }),
    };
    item({ id: 'v4gem_amethyst', name: 'Amethyst', kind: 'material', icon: { s: 'gem', a: '#b880f8', b: '#5a2a98' }, desc: 'Mined from the giant crystals of an Amethyst Geode in the Hollow. Can also be made at a forge.' });
    [['v4b_geoshell', 'Geode Shell', '#5c5664', '#36323c', 'The rough grey outside of a geode.'], ['v4b_amcrust', 'Amethyst Crust', '#7a52b0', '#3a2260', 'Glowing purple crust from inside a geode.'],
      ['v4b_quartz', 'Geode Quartz', '#ece6f6', '#9a92ac', 'Milky white quartz from a geode band.'], ['v4b_agate', 'Banded Agate', '#a07ab0', '#56406a', 'Striped purple agate from a geode wall.'],
      ['v4b_amfloor', 'Crystal Floor', '#c8a8f8', '#5a3290', 'Smooth glowing crystal floor. For building.'], ['v4b_ambricks', 'Amethyst Bricks', '#8a68c0', '#4a2e78', 'Purple crystal bricks. For building.']]
      .forEach(([id, name, a, b, desc]) => item({ id, name, kind: 'place', place: id, icon: { s: 'block', a, b }, desc }));
    recipe({ out: 'v4b_ambricks', n: 4, in: { v4gem_amethyst: 1, stone: 4 } });
    recipe({ out: 'v4b_amfloor', n: 4, in: { v4gem_amethyst: 1, v4b_amcrust: 4 } });
    recipe({ out: 'v4gem_amethyst', in: { crystal_purple: 1, stone: 10, glow_mushroom: 1 }, at: 'forge' }); // if your world has no geode
    RW.LOOT && (RW.LOOT.v4geode = [['v4gem_amethyst', 3, 8, 1], ['crystal_purple', 1, 2, 0.6], ['iron_bar', 2, 5, 0.6], ['bronze_bar', 1, 3, 0.4], ['glow_mushroom', 2, 4, 0.5], ['v4b_ambricks', 8, 16, 0.4]]);
    B.geode = { id: 'geode', name: 'Amethyst Geode', layer: 0, tiles: t, crys: pal, w: 150, h: 84, chance: [0.3, 0.9], glow: '#b070ff', amb: 0.62, tint: [1.15, 0.7, 1.6], motes: ['#e8c8ff', '#b070ff'], wall: 'v4amwall',
      build(ctx) {
        // (look pass 2) not one empty egg but a cluster of 5-8 crystal-lined chambers joined together, so wherever you
        // stand you can see crystal walls, giant crystals and glowing floors
        const { set, get, cx, cy, rx, ry, noise, rnd, isAir } = ctx;
        // two winding rows of smaller chambers (about one screen each), so crystal is always in view
        const ch = [], nC = 12 + Math.floor(rnd() * 4);
        for (let i = 0; i < nC; i++) { const row = i % 2, k = Math.floor(i / 2) / Math.max(1, Math.ceil(nC / 2) - 1); ch.push({ x: Math.round(cx - rx * 0.78 + k * rx * 1.56 + (rnd() - 0.5) * 8), y: Math.round(cy + (row ? 0.3 : -0.3) * ry + (rnd() - 0.5) * ry * 0.3), rx: 9 + rnd() * 8, ry: 6 + rnd() * 5 }); }
        const field = (x, y) => { let best = 9; for (const c of ch) { const nx = (x - c.x) / c.rx, ny = (y - c.y) / c.ry, a = Math.atan2(ny, nx), e = 1 + (noise(Math.cos(a) * 1.5 + c.x * 0.1, Math.sin(a) * 1.5 + c.y * 0.1) - 0.5) * 0.45; best = Math.min(best, Math.sqrt(nx * nx + ny * ny) / e); } return best; };
        const near = (x, y) => { let best = null, bd = 9; for (const c of ch) { const d = Math.hypot((x - c.x) / c.rx, (y - c.y) / c.ry); if (d < bd) { bd = d; best = c; } } return best; };
        for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) { const f = field(x, y);
          const eo = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + (noise(x / 8 + 40, y / 8) - 0.5) * 0.3;
          const nb = (noise(x / 6 + 70, y / 6) - 0.5) * 0.08;   /* banded walls like a cut geode: crystal, deep amethyst, white quartz, agate stripes, grey shell */
          if (f < 0.9) set(x, y, T.air); else if (f < 0.97 + nb) set(x, y, noise(x / 3, y / 3 + 90) > 0.62 ? t.deepam : t.crust); else if (f < 1.02 + nb) set(x, y, t.quartz); else if (f < 1.1 + nb) set(x, y, Math.floor((f + nb) * 40) % 2 ? t.agate : t.deepam); else if (f < 1.14 + nb) set(x, y, t.quartz); else if (f < 1.2 || eo < 1) set(x, y, f < 1.3 && noise(x / 4, y / 4 + 120) > 0.7 ? t.agate : t.shell); }   /* the whole pocket is solid geode around its chambers */
        // a way in at each end
        [ch.reduce((a, c) => (c.x < a.x ? c : a)), ch.reduce((a, c) => (c.x > a.x ? c : a))].forEach((c, e) => { const dir = e ? 1 : -1; for (let x = c.x; Math.abs(x - c.x) < rx * 0.6; x += dir) { for (let dy = -2; dy <= 1; dy++) set(x, c.y + dy, T.air); if (Math.abs(x - cx) > rx * 1.05) break; } });
        // tunnels between neighbouring chambers
        for (let i = 1; i < ch.length; i++) { const a = ch[i - 1], b = ch[i], n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y)); for (let s = 0; s <= n; s++) { const x = a.x + (b.x - a.x) * s / n, y = a.y + (b.y - a.y) * s / n + Math.sin(s * 0.2) * 2; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 5) set(Math.round(x + dx), Math.round(y + dy), T.air); } }
        // glowing crystal floors in each chamber
        ch.forEach((c) => { for (let x = Math.round(c.x - c.rx); x <= c.x + c.rx; x++) { let y = Math.round(c.y + c.ry * 0.45); if (!isAir(x, y)) continue; while (isAir(x, y + 1) && y < c.y + c.ry + 4) y++; if (!isAir(x, y + 1)) set(x, y + 1, t.floor); } });
        // giant crystals growing in from the walls, toward the middle of their chamber
        for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
          if (get(x, y) !== t.crust || rnd() > 0.13) continue; const c = near(x, y); if (!c) continue;
          let ux = (c.x - x) + (rnd() - 0.5) * 6, uy = (c.y - y) + (rnd() - 0.5) * 6; const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d; const big = rnd() < 0.5, L = big ? 5.5 + rnd() * 5 : 2.5 + rnd() * 3, w0 = big ? 1.4 + rnd() * 0.8 : 0.9 + rnd() * 0.4;   /* (Caleb) larger, fewer */
          addCrystal(ctx, x, y, ux, uy, L, w0, rnd);
          for (let s2 = 0; s2 <= L; s2 += 0.5) { const w = w0 * (1 - s2 / L * 0.9), x0 = x + ux * s2, y0 = y + uy * s2; for (let o = -Math.ceil(w); o <= Math.ceil(w); o++) { if (Math.abs(o) > w) continue; const xx = Math.round(x0 - uy * o), yy = Math.round(y0 + ux * o); if (field(xx, yy) < 1) set(xx, yy, t.crystal); } } }
        // crystal pillars joining floor and roof, and floating crystal formations in the bigger chambers
        ch.forEach((c) => { const np = 1 + Math.floor(rnd() * 2); for (let i = 0; i < np; i++) { const x0 = Math.round(c.x + (rnd() - 0.5) * c.rx); let top = c.y, bot = c.y; while (isAir(x0, top - 1) && top > c.y - c.ry - 4) top--; while (isAir(x0, bot + 1) && bot < c.y + c.ry + 4) bot++;
            if (bot - top < 4) continue; for (let y = top; y <= bot; y++) { const mid = Math.abs(y - (top + bot) / 2) / ((bot - top) / 2 + 0.01), w = 0.7 + mid * 1.6; for (let o = -2; o <= 2; o++) if (Math.abs(o) <= w) set(x0 + o, y, Math.abs(o) <= w - 0.8 ? t.crystal : t.deepam); } }
          if (c.rx > 12 && rnd() < 0.7) { const fx = c.x + (rnd() - 0.5) * c.rx * 0.6, fy = c.y - c.ry * 0.2; for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 + rnd(), L = 2 + rnd() * 3; for (let s2 = 0; s2 <= L; s2 += 0.5) { const xx = Math.round(fx + Math.cos(a) * s2), yy = Math.round(fy + Math.sin(a) * s2 * 0.8); if (field(xx, yy) < 0.85) set(xx, yy, s2 < 1 ? t.deepam : t.crystal); } } } });
        // small clusters on floors and hanging from roofs
        for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) { if (!isAir(x, y)) continue;
          const open3 = isAir(x - 1, y) && isAir(x + 1, y);   /* only in open space, never in a one-block hole */
          if (open3 && !isAir(x, y + 1) && isAir(x, y - 1) && isAir(x, y - 2) && rnd() < 0.15) set(x, y, t.cluster); else if (open3 && !isAir(x, y - 1) && isAir(x, y + 1) && isAir(x, y + 2) && rnd() < 0.1) set(x, y, t.clusterD); }
        // a chest in two of the chambers
        ch.slice(1, 3).forEach((c) => { for (let tries = 0; tries < 40; tries++) { const x = Math.round(c.x + (rnd() - 0.5) * c.rx); let y = c.y; while (y < c.y + c.ry + 4 && isAir(x, y + 1)) y++; if (isAir(x, y) && !isAir(x, y + 1)) { set(x, y, t.chest); break; } } });
        ctx.spots = ch.map((c) => [c.x, Math.round(c.y + c.ry * 0.3)]);
      } };
  }
  // Sunken Lagoon: a huge open flooded cavern, its floor of pale sand and glowing pearl beds, lit cyan by anemones and sea grass
  {
    const pal = ['#e8fffa', '#7af0e0', '#2aa8a0', '#1a5a60'];
    const t = {
      stone: addTile({ key: 'v4b_lagstone', name: 'Lagoon Stone', solid: true, hard: 9, time: 1.2, drop: 'v4b_lagstone', colors: ['#2e4a56', '#3e5e6a', '#20363e'], tex: 'rough' }),
      sand: addTile({ key: 'v4b_lagsand', name: 'Lagoon Sand', solid: true, hard: 2, time: 0.4, drop: 'v4b_lagsand', colors: ['#b8c8b0', '#d8e4cc', '#8a9c88'], tex: 'sand' }),
      pearl: addTile({ key: 'v4b_pearlbed', name: 'Glowpearl Bed', solid: true, hard: 9, time: 1.6, drop: 'v4gem_lagoonpearl', colors: ['#3e5e6a', '#4e707c', '#2a4048'], tex: 'nodule', nod: '#7ab8b0', light: [0.05, 0.16, 0.15] }),
      glass: addTile({ key: 'v4b_lagglass', name: 'Lagoon Glass', solid: true, hard: 3, time: 0.8, drop: 'v4b_lagglass', colors: ['#5ad8d0', '#b8fff4', '#2a8a88'], tex: 'facet', light: [0.1, 0.3, 0.3] }),
      tiles: addTile({ key: 'v4b_lagtiles', name: 'Lagoon Tiles', solid: true, hard: 3, time: 0.9, drop: 'v4b_lagtiles', colors: ['#3e6a74', '#5a8a92', '#2a4a52'], tex: 'plate' }),
      spire: addTile({ key: 'v4b_lagspire', name: 'Glow Coral Spire', solid: true, hard: 9, time: 1.2, drop: 'v4b_lagstone', colors: ['#3a7a7a', '#7ae8d8', '#1e4a4a'], tex: 'spire' }),
      anemone: addTile({ key: 'v4b_lanemone', name: 'Lagoon Anemone', solid: false, hard: 1, time: 0.3, drop: 'v4b_lanemone', decor: 'v4bio', v4bio: 'lanemone', pal, light: [0.05, 0.18, 0.17] }),
      hang: addTile({ key: 'v4b_lhang', name: 'Glow Weed', solid: false, hard: 1, time: 0.2, drop: null, decor: 'v4bio', v4bio: 'lgrass', flip: true, pal }),
      grass: addTile({ key: 'v4b_lgrass', name: 'Glow Sea Grass', solid: false, hard: 1, time: 0.2, drop: null, decor: 'v4bio', v4bio: 'lgrass', pal }),
      chest: addTile({ key: 'v4b_lagchest', name: 'Lagoon Chest', solid: true, hard: 1, time: 1.0, decor: 'chest', loot: 'v4lagoon', light: [0.08, 0.26, 0.24] }),
    };
    item({ id: 'v4gem_lagoonpearl', name: 'Lagoon Pearl', kind: 'material', icon: { s: 'gem', a: '#c8fff4', b: '#2a8a88' }, desc: 'A glowing pearl from the pearl beds of a Sunken Lagoon in the Coral Caverns. Can also be made at a forge.' });
    [['v4b_lagstone', 'Lagoon Stone', '#3e5e6a', '#20363e', 'Blue-grey stone from a sunken lagoon.'], ['v4b_lagsand', 'Lagoon Sand', '#d8e4cc', '#8a9c88', 'Pale sand from a lagoon floor.'],
      ['v4b_lagglass', 'Lagoon Glass', '#b8fff4', '#2a8a88', 'Glowing sea-green glass. For building; it lights up.'], ['v4b_lagtiles', 'Lagoon Tiles', '#5a8a92', '#2a4a52', 'Square lagoon-stone tiles. For building.'],
      ['v4b_lanemone', 'Lagoon Anemone', '#7af0e0', '#1a5a60', 'A glowing anemone. Place it for light.']]
      .forEach(([id, name, a, b, desc]) => item({ id, name, kind: 'place', place: id, icon: { s: 'block', a, b }, desc }));
    recipe({ out: 'v4b_lagglass', n: 4, in: { v4gem_lagoonpearl: 1, v4b_lagsand: 4 }, at: 'forge' });
    recipe({ out: 'v4b_lagtiles', n: 4, in: { v4b_lagstone: 4 } });
    recipe({ out: 'v4gem_lagoonpearl', in: { v3gem_pearl: 1, v3reefrock: 6, glow_mushroom: 1 }, at: 'forge' }); // if your world has no lagoon
    RW.LOOT && (RW.LOOT.v4lagoon = [['v4gem_lagoonpearl', 3, 7, 1], ['v3gem_pearl', 1, 2, 0.5], ['coralite_ore', 4, 9, 0.6], ['v4b_lagglass', 6, 12, 0.4], ['glow_mushroom', 2, 4, 0.4]]);
    B.lagoon = { id: 'lagoon', name: 'Sunken Lagoon', layer: 1, tiles: t, w: 150, h: 96, chance: [0.3, 0.9], glow: '#5af0e0', water: [70, 230, 215], motes: ['#c8fff4', '#5af0e0'], amb: 0.5, tint: [0.35, 1.15, 1.2], wall: 'v4lagwall',
      build(ctx) {
        const { set, get, cx, cy, rx, ry, noise, rnd, isWater } = ctx, inside = (x, y, k) => { const nx = (x - cx) / rx, ny = (y - cy) / ry, a = Math.atan2(ny, nx), e = 1 + (noise(Math.cos(a) * 2 + 9, Math.sin(a) * 2 + 9) - 0.5) * 0.4; return (nx * nx + ny * ny) < (k * e) ** 2; };
        // one huge open body of water with a thick stone rim
        for (let y = cy - ry - 3; y <= cy + ry + 3; y++) for (let x = cx - rx - 3; x <= cx + rx + 3; x++) {
          if (!inside(x, y, 1)) continue; set(x, y, inside(x, y, 0.92) ? T.water : t.stone);
        }
        // a rolling sand floor, with pearl beds in it
        const floorY = (x) => cy + Math.round(ry * 0.55 + (noise(x / 14, 7) - 0.5) * ry * 0.35);
        for (let x = cx - rx; x <= cx + rx; x++) { const fy = floorY(x); for (let y = fy; y <= cy + ry + 3; y++) if (inside(x, y, 0.93)) set(x, y, y < fy + 2 ? (noise(x / 5, y / 3 + 20) > 0.8 ? t.pearl : t.sand) : (noise(x / 4, y / 4 + 40) > 0.86 ? t.pearl : t.stone)); }
        // (look pass 2) arches and floating coral rocks so there is always something in view
        for (let i = 0; i < 16; i++) { const fx0 = cx - rx * 0.8 + rnd() * rx * 1.6, fy0 = cy - ry * 0.55 + rnd() * ry * 0.8, frx = 4 + rnd() * 8, fry = 2 + rnd() * 3;
          for (let y = Math.floor(fy0 - fry - 1); y <= fy0 + fry + 6; y++) for (let x = Math.floor(fx0 - frx - 1); x <= fx0 + frx + 1; x++) { const nx = (x - fx0) / frx, ny = (y - fy0) / (y > fy0 ? fry * 2.2 : fry); if (nx * nx + ny * ny + (noise(x / 3, y / 3 + 60) - 0.5) * 0.6 < 1 && inside(x, y, 0.88)) set(x, y, y <= fy0 - fry + 1 && rnd() < 0.3 ? t.pearl : t.stone); } }
        // glowing stalactites hanging from the roof
        for (let x = cx - rx; x <= cx + rx; x++) { if (rnd() > 0.12) continue; let y = cy - ry; while (y < cy && !isWater(x, y)) y++; const L = 3 + rnd() * 12; for (let s2 = 0; s2 < L; s2++) { const w = 1.6 * (1 - s2 / L); for (let o = -1; o <= 1; o++) if (Math.abs(o) <= w && isWater(x + o, y + s2)) set(x + o, y + s2, s2 > L - 3 ? t.glass : t.spire); } }
        // glowing coral spires rising from the floor
        for (let i = 0; i < 24; i++) { const x0 = Math.round(cx - rx * 0.85 + rnd() * rx * 1.7), fy = floorY(x0), L = 6 + rnd() * ry * 0.6, w0 = 0.9 + rnd() * 1.3;
          for (let s = 0; s < L; s++) { const w = w0 * (1 - s / L * 0.85), xx = x0 + Math.sin(s * 0.25 + i) * 1.5; for (let o = -Math.ceil(w); o <= Math.ceil(w); o++) if (Math.abs(o) <= w && inside(Math.round(xx + o), fy - s, 0.9)) set(Math.round(xx + o), fy - s, t.spire); } }
        // reef mounds of living coral on the floor and branching coral fans
        if (T.v3coral != null) for (let i = 0; i < 14; i++) { const x0 = Math.round(cx - rx * 0.85 + rnd() * rx * 1.7), fy = floorY(x0), r0 = 3 + rnd() * 5;
          for (let y = Math.floor(fy - r0); y <= fy; y++) for (let x = Math.floor(x0 - r0 * 1.4); x <= x0 + r0 * 1.4; x++) { const nx = (x - x0) / (r0 * 1.4), ny = (y - fy) / r0; if (nx * nx + ny * ny + (noise(x / 2, y / 2 + 80) - 0.5) * 0.5 < 1 && isWater(x, y)) { const nn = noise(x / 3, y / 3 + 99); set(x, y, nn > 0.88 ? t.pearl : nn > 0.6 ? t.spire : (T.v3reefrock != null ? T.v3reefrock : t.stone)); } }
          for (let b2 = 0; b2 < 3; b2++) { let x = x0 + (b2 - 1) * r0 * 0.7, y = fy - r0; const a = -Math.PI / 2 + (b2 - 1) * 0.5; for (let s2 = 0; s2 < 4 + rnd() * 6; s2++) { x += Math.cos(a + Math.sin(s2) * 0.4); y += Math.sin(a); if (isWater(Math.round(x), Math.round(y))) set(Math.round(x), Math.round(y), t.spire); } } }
        // anemones and sea grass on the floor, hanging pearl beds in the roof
        for (let x = cx - rx; x <= cx + rx; x++) for (let y = cy - ry; y <= cy + ry; y++) {
          if (!isWater(x, y)) continue; const below = get(x, y + 1);
          if ((below === t.sand || below === t.stone || below === t.pearl) && isWater(x, y - 1)) { const q = rnd(); if (q < 0.22) set(x, y, t.anemone); else if (q < 0.7) set(x, y, t.grass); }
          /* plants on the spires and rocks too */ else if ((below === t.spire || below === t.pearl) && isWater(x, y - 1) && rnd() < 0.5) set(x, y, rnd() < 0.4 ? t.anemone : t.grass);
          if (get(x, y - 1) === t.stone && rnd() < 0.02) set(x, y - 1, t.pearl);
          else if (!isWater(x, y - 1) && get(x, y - 1) !== T.air && isWater(x, y + 1) && rnd() < 0.35) set(x, y, t.hang);
        }
        for (let k = 0; k < 2; k++) for (let tries = 0; tries < 60; tries++) { const x = Math.round(cx + (rnd() - 0.5) * rx * 1.3), y = floorY(x) - 1; if (isWater(x, y) && get(x, y + 1) !== T.water) { set(x, y, t.chest); break; } }
      } };
  }
  // ---------------- the other five geodes (Caleb 2026-12-12): each in its layer's colours and with its own shape ----------------
  // Pearl: flooded round bubbles lined with pearl and shell. Jade: tall cracks with six-sided jade columns standing in them.
  // Ember: one jagged crack with lava veins in the walls and red crystals. Marrow: a long hall of rib-like arches with
  // bone-white crystals. Null: a dark round hollow with floating crystal shards. The deep ones are full of water like their layer.
  // Chests: like Terraria, each holds one main item (the geode's own heart trinket) plus gems, bars, bandages and torches.
  const trinket = (id, name, col, fx, val, where) => R.item({ id, name, kind: 'armor', slot: 'trinket', def: 0, stack: 1, v3trinket: true, v4fx: [fx, val], icon: { s: 'v3glow', a: col, b: 'dim' },
    desc: 'Trinket (wear it: right-click). ' + { hp: '+' + val + '% max health', dmg: '+' + val + '% damage', mine: '+' + val + '% mining speed', move: '+' + val + '% speed', def: '+' + val + ' armour', regen: 'Heal ' + val + ' health every 5 seconds' }[fx] + '. Found in the chests of ' + where + '.' });
  trinket('v4tr_amethyst', 'Amethyst Heart', '#b880f8', 'hp', 15, 'an Amethyst Geode');
  if (RW.LOOT) RW.LOOT.v4geode = [['v4tr_amethyst', 1, 1, 1], ['v4gem_amethyst', 3, 8, 1], ['iron_bar', 3, 8, 0.6], ['bronze_bar', 2, 5, 0.4], ['moss_bandage', 2, 4, 0.5], ['torch', 6, 12, 0.6], ['crystal_purple', 1, 1, 0.3]];
  function makeGeode(c) {
    const p = c.pal, k = (s) => 'v4b_' + c.key + '_' + s, deep = c.layer > 0;
    const t = {
      shell: addTile({ key: k('shell'), name: c.name.replace(' Geode', '') + ' Shell', solid: true, hard: c.hard, time: 1.1, drop: k('shell'), colors: c.shell.map((q) => shade(q, -0.3)), tex: 'nodule', nod: c.shell[1] }),
      band: addTile({ key: k('band'), name: c.bandName, solid: true, hard: c.hard, time: 1.0, drop: k('band'), colors: c.band.map((q) => shade(q, -0.35)), tex: 'layer' }),
      crust: addTile({ key: k('crust'), name: c.gemName + ' Crust', solid: true, hard: c.hard, time: 1.1, drop: k('crust'), colors: [shade(p[3], -0.1), shade(p[2], -0.2), shade(p[3], -0.35)], tex: 'facet' }),   /* darker walls so crystals pop */
      deep: addTile({ key: k('deep'), name: 'Deep ' + c.gemName, solid: true, hard: c.hard, time: 1.2, drop: c.gem, colors: [p[3], p[2], shade(p[3], -0.3)], tex: 'facet' }),
      crystal: addTile({ key: k('crystal'), name: c.gemName + ' Crystal', solid: true, hard: c.hard, time: 1.4, drop: c.gem, colors: [p[1], p[0], p[2]], tex: 'facet', light: c.light.map((v) => Math.min(0.5, v * 1.8)) }),
      bricks: addTile({ key: k('bricks'), name: c.gemName + ' Bricks', solid: true, hard: 3, time: 0.9, drop: k('bricks'), colors: [p[2], p[1], p[3]], tex: 'brick' }),
      cluster: addTile({ key: k('cluster'), name: c.gemName + ' Cluster', solid: false, hard: 1, time: 0.3, drop: c.gem, decor: 'v4bio', v4bio: 'amcluster', pal: p, light: c.light.map((v) => v * 0.6) }),
      clusterD: addTile({ key: k('clusterd'), name: c.gemName + ' Cluster', solid: false, hard: 1, time: 0.3, drop: c.gem, decor: 'v4bio', v4bio: 'amcluster', flip: true, pal: p, light: c.light.map((v) => v * 0.6) }),
      chest: addTile({ key: k('chest'), name: c.gemName + ' Chest', solid: true, hard: 1, time: 1.0, decor: 'chest', loot: 'v4' + c.key, light: c.light.map((v) => v * 0.8) }),
    };
    if (c.extra) Object.assign(t, c.extra(k));
    item({ id: c.gem, name: c.gemName, kind: 'material', icon: { s: 'gem', a: p[1], b: p[3] }, desc: 'Mined from the crystals of a ' + c.name + ' in ' + c.where + '. Can also be made at a forge.' });
    [[k('shell'), c.name.replace(' Geode', '') + ' Shell', c.shell[1], c.shell[2]], [k('band'), c.bandName, c.band[1], c.band[2]], [k('crust'), c.gemName + ' Crust', p[1], p[3]], [k('bricks'), c.gemName + ' Bricks', p[1], p[3]]]
      .forEach(([id, name, a, b]) => item({ id, name, kind: 'place', place: id, icon: { s: 'block', a, b }, desc: 'From a ' + c.name + '. For building.' }));
    recipe({ out: k('bricks'), n: 4, in: { [c.gem]: 1, stone: 4 } });
    recipe({ out: c.gem, in: c.standin, at: 'forge' }); // if your world has no geode of this kind
    trinket(c.heart[0], c.heart[1], p[1], c.heart[2], c.heart[3], 'a ' + c.name);
    if (RW.LOOT) RW.LOOT['v4' + c.key] = [[c.heart[0], 1, 1, 1], [c.gem, 3, 8, 1], [c.bar, 3, 8, 0.6], ['moss_bandage', 2, 4, 0.5], ['torch', 6, 12, 0.6], [c.ore, 4, 10, 0.5]];
    addWall({ key: k('wall'), colors: c.wall });
    B[c.key] = { id: c.key, name: c.name, layer: c.layer, tiles: t, crys: p, w: 150, h: c.h || 84, chance: [0.3, 0.9], glow: p[1], amb: c.amb * 0.8, tint: c.tint.map((v, i) => v * 0.35 + [0.95, 0.92, 1.1][i] * 0.65),   /* (Caleb) less coloured, more normal-looking */ motes: [p[0], p[1]], wall: k('wall'), water: null,
      build(ctx) {
        const { set, get, cx, cy, rx, ry, noise, rnd } = ctx, OPEN = deep ? T.water : T.air, isOpen = (x, y) => get(x, y) === OPEN;
        const S = c.shape(ctx, t, OPEN);   // { field(x, y): < 0.9 open, ~1 the wall; spots; after() }
        // fill the pocket: open inside, then the banded walls, then solid shell all round
        for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) { const f = S.field(x, y), nb = (noise(x / 6 + 70, y / 6) - 0.5) * 0.08;
          const eo = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + (noise(x / 8 + 40, y / 8) - 0.5) * 0.3;
          if (f < 0.9) set(x, y, OPEN); else if (f < 0.97 + nb) set(x, y, noise(x / 3, y / 3 + 90) > 0.62 ? t.deep : t.crust); else if (f < 1.03 + nb) set(x, y, t.band); else if (f < 1.1 + nb) set(x, y, Math.floor((f + nb) * 40) % 2 ? t.band : t.deep);
          else if (f < 1.2 || eo < 1) set(x, y, t.shell); }
        // ways in at both ends
        const sp = S.spots; [sp.reduce((a, q) => (q[0] < a[0] ? q : a)), sp.reduce((a, q) => (q[0] > a[0] ? q : a))].forEach((q, e) => { const dir = e ? 1 : -1; for (let x = q[0]; Math.abs(x - q[0]) < rx; x += dir) { for (let dy = -2; dy <= 1; dy++) set(x, q[1] + dy, OPEN); if (Math.abs(x - cx) > rx * 1.05) break; } });
        if (S.after) S.after();
        // crystal points growing out of the walls
        for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
          if (get(x, y) !== t.crust || rnd() > 0.14) continue; let ux = 0, uy = 0; for (let a = 0; a < 8; a++) { const dx = Math.round(Math.cos(a * 0.785)), dy = Math.round(Math.sin(a * 0.785)); if (isOpen(x + dx * 2, y + dy * 2)) { ux += dx; uy += dy; } }
          const d = Math.hypot(ux, uy); if (!d) continue; ux /= d; uy /= d; const big = rnd() < 0.5, L = big ? 5.5 + rnd() * 5 : 2.5 + rnd() * 3, w0 = big ? 1.4 + rnd() * 0.8 : 0.9 + rnd() * 0.4;   /* (Caleb) larger */
          addCrystal(ctx, x, y, ux, uy, L, w0, rnd);
          for (let s2 = 0; s2 <= L; s2 += 0.5) { const w = w0 * (1 - s2 / L * 0.9), x0 = x + ux * s2, y0 = y + uy * s2; for (let o = -Math.ceil(w); o <= Math.ceil(w); o++) { if (Math.abs(o) > w) continue; const xx = Math.round(x0 - uy * o), yy = Math.round(y0 + ux * o); if (S.field(xx, yy) < 1) set(xx, yy, t.crystal); } } }
        // small clusters in open space, never in one-block holes
        for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) { if (!isOpen(x, y)) continue; const o3 = isOpen(x - 1, y) && isOpen(x + 1, y);
          if (o3 && !isOpen(x, y + 1) && get(x, y + 1) !== T.air && isOpen(x, y - 1) && isOpen(x, y - 2) && rnd() < 0.13) set(x, y, t.cluster); else if (o3 && !isOpen(x, y - 1) && isOpen(x, y + 1) && isOpen(x, y + 2) && rnd() < 0.08) set(x, y, t.clusterD); }
        // two chests resting on floors
        let placedC = 0; for (let tries = 0; tries < 300 && placedC < 2; tries++) { const q = sp[Math.floor(rnd() * sp.length)], x = Math.round(q[0] + (rnd() - 0.5) * 16); let y = q[1]; while (y < cy + ry && isOpen(x, y + 1)) y++; if (isOpen(x, y) && !isOpen(x, y + 1) && get(x, y + 1) !== T.air) { set(x, y, t.chest); placedC++; } }
        ctx.spots = sp;
      } };
  }
  const SH = {
    // round bubbles of many sizes, overlapping
    bubbles(ctx) { const { cx, cy, rx, ry, rnd } = ctx, bs = []; for (let i = 0; i < 26; i++) bs.push({ x: cx + (rnd() - 0.5) * rx * 1.6, y: cy + (rnd() - 0.5) * ry * 1.3, r: 5 + rnd() * 9 });
      bs.sort((a, b) => a.x - b.x); return { field: (x, y) => { let m = 9; for (const b of bs) m = Math.min(m, Math.hypot(x - b.x, (y - b.y) * 1.08) / b.r); return m; }, spots: bs.map((b) => [Math.round(b.x), Math.round(b.y)]) }; },
    // tall cracks running up and down, with six-sided columns standing in them
    cracks(ctx, t, OPEN) { const { cx, cy, rx, ry, rnd, noise, set, get } = ctx, cs = []; for (let i = 0; i < 7; i++) cs.push({ x: cx - rx * 0.8 + i / 6 * rx * 1.6 + (rnd() - 0.5) * 8, w: 3 + rnd() * 3, top: cy - ry * (0.5 + rnd() * 0.4), bot: cy + ry * (0.5 + rnd() * 0.4) });
      const field = (x, y) => { let m = 9; for (const c of cs) { if (y < c.top - 6 || y > c.bot + 6) continue; const wob = (noise(y / 7, c.x) - 0.5) * 6, taper = 1 - Math.max(0, Math.abs(y - (c.top + c.bot) / 2) / ((c.bot - c.top) / 2) - 0.7) * 2; m = Math.min(m, Math.max(Math.abs(x - c.x - wob) / Math.max(0.5, c.w * taper), (c.top - y) / 3, (y - c.bot) / 3)); }
        // and a winding passage joining them across the middle
        const py = cy + Math.sin(x / 13) * ry * 0.25; m = Math.min(m, Math.abs(y - py) / 3.2); return m; };
      return { field, spots: cs.map((c) => [Math.round(c.x), Math.round(cy + Math.sin(c.x / 13) * ry * 0.25)]), after() {
        // hexagon columns: flat-topped pillars of crystal of different heights, standing on the crack floors
        cs.forEach((c) => { for (let x = Math.round(c.x - c.w); x <= c.x + c.w; x += 3) { let y = Math.round(c.bot); while (y > c.top && get(x, y) !== OPEN) y--; if (get(x, y) !== OPEN) continue; let floor = y; while (get(x, floor + 1) === OPEN) floor++;
          const hgt = 3 + Math.floor(rnd() * 9); for (let k2 = 0; k2 < hgt; k2++) for (let o = 0; o < 2; o++) if (get(x + o, floor - k2) === OPEN) set(x + o, floor - k2, k2 === hgt - 1 ? t.crust : t.crystal); } }); } }; },
    // one long jagged zigzag crack, wider in places
    jagged(ctx) { const { cx, cy, rx, ry, rnd } = ctx, pts = []; for (let i = 0; i <= 10; i++) pts.push([cx - rx * 0.9 + i / 10 * rx * 1.8, cy + (rnd() - 0.5) * ry * 1.1, 3 + rnd() * 5]);
      const field = (x, y) => { let m = 9; for (let i = 1; i < pts.length; i++) { const [ax, ay, aw] = pts[i - 1], [bx, by, bw] = pts[i], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy, s = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L2)), qx = ax + dx * s, qy = ay + dy * s; m = Math.min(m, Math.hypot(x - qx, y - qy) / (aw + (bw - aw) * s)); } return m; };
      return { field, spots: pts.map((q) => [Math.round(q[0]), Math.round(q[1])]) }; },
    // a long hall with rib-like arches across it
    ribs(ctx, t, OPEN) { const { cx, cy, rx, ry, rnd, set, get, noise } = ctx;
      const field = (x, y) => { const py = cy + Math.sin(x / 19) * ry * 0.2, h = ry * 0.55 + (noise(x / 11, 5) - 0.5) * 8; return Math.abs(y - py) / h + Math.max(0, Math.abs(x - cx) - rx * 0.88) / 4; };
      const sp = []; for (let x = cx - rx * 0.8; x <= cx + rx * 0.8; x += 15) sp.push([Math.round(x), Math.round(cy + Math.sin(x / 19) * ry * 0.2 + ry * 0.3)]);
      return { field, spots: sp, after() {
        // (Caleb: ribs looked wrong) a giant ribcage seen from the side: a thick spine along the roof, and ribs curving
        // down from it like ")" shapes, ending above the floor so you can walk under them
        const roof = (x) => { let y = Math.round(cy + Math.sin(x / 19) * ry * 0.2); while (get(x, y - 1) === OPEN && y > cy - ry) y--; return y; };
        const floor = (x) => { let y = Math.round(cy + Math.sin(x / 19) * ry * 0.2); while (get(x, y + 1) === OPEN && y < cy + ry) y++; return y; };
        for (let x = Math.round(cx - rx * 0.85); x <= cx + rx * 0.85; x++) { const r0 = roof(x); for (let k2 = 0; k2 < 3; k2++) if (get(x, r0 + k2) === OPEN) set(x, r0 + k2, k2 === 2 ? t.crust : t.crystal); }   // the spine
        for (let x0 = cx - rx * 0.8; x0 <= cx + rx * 0.8; x0 += 7 + rnd() * 3) { const xr = Math.round(x0), top = roof(xr) + 2, bot = floor(xr) - 4, L = bot - top; if (L < 6) continue;
          const bulge = 4 + rnd() * 3, th = 1.6 + rnd() * 0.6;
          for (let s2 = 0; s2 <= L; s2 += 0.5) { const q = s2 / L, xx = x0 + Math.sin(q * Math.PI) * bulge - q * 2, yy = top + s2, w = th * (1 - q * 0.5);
            for (let o = -Math.ceil(w); o <= Math.ceil(w); o++) if (Math.abs(o) <= w && get(Math.round(xx + o), Math.round(yy)) === OPEN) set(Math.round(xx + o), Math.round(yy), Math.abs(o) > w - 0.8 ? t.crust : t.crystal); } } } }; },
    // one big dark round hollow with crystal shards floating in it
    shards(ctx, t, OPEN) { const { cx, cy, rx, ry, rnd, set, get } = ctx, R2 = Math.min(rx, ry * 1.6) * 0.88;
      const field = (x, y) => Math.hypot((x - cx) / (rx * 0.9), (y - cy) / (ry * 0.9));
      const sp = []; for (let i = 0; i < 9; i++) sp.push([Math.round(cx + (i - 4) * rx * 0.18), Math.round(cy + ry * 0.55)]);
      return { field, spots: sp, after() { for (let i = 0; i < 26; i++) { const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * 0.7, fx = cx + Math.cos(a) * rx * 0.9 * d, fy = cy + Math.sin(a) * ry * 0.9 * d * 0.85, L = 3 + rnd() * 6, ang = rnd() * Math.PI;
        // a floating diamond shard: thick in the middle, pointed at both ends
        for (let s2 = -L; s2 <= L; s2 += 0.5) { const w = (1 - Math.abs(s2) / L) * (1.2 + L * 0.2); for (let o = -Math.ceil(w); o <= Math.ceil(w); o++) { if (Math.abs(o) > w) continue; const xx = Math.round(fx + Math.cos(ang) * s2 - Math.sin(ang) * o), yy = Math.round(fy + Math.sin(ang) * s2 + Math.cos(ang) * o); if (get(xx, yy) === OPEN) set(xx, yy, Math.abs(o) < w - 1 ? t.crystal : t.deep); } } } } }; },
  };
  makeGeode({ key: 'pearl', name: 'Pearl Geode', gemName: 'Nacre', gem: 'v4gem_nacre', layer: 1, where: 'the Coral Caverns', hard: 9, shape: SH.bubbles, h: 90,
    pal: ['#fff8f4', '#f0d8e0', '#c8a0b0', '#8a6070'], shell: ['#5a4a50', '#6e5c62', '#40343a'], band: ['#e8e0d8', '#f8f4ee', '#b8aca0'], bandName: 'Shell Band', wall: ['#3a2e36', '#463840', '#2e242a'],
    light: [0.12, 0.1, 0.11], amb: 0.5, tint: [1.2, 0.95, 1.05], water: [240, 200, 215], bar: 'iron_bar', ore: 'coralite_ore', heart: ['v4tr_pearl', 'Pearl Heart', 'regen', 4], standin: { v3gem_pearl: 1, v3reefrock: 8, glow_mushroom: 1 } });
  makeGeode({ key: 'jade', name: 'Jade Geode', gemName: 'Jade', gem: 'v4gem_jadestone', layer: 2, where: 'the Kelp Grottos', hard: 11, shape: SH.cracks,
    pal: ['#d8ffe0', '#7ae0a0', '#3a9a60', '#1e5a3a'], shell: ['#2e3a30', '#3e4e40', '#222c24'], band: ['#5a8a6a', '#78a888', '#3e604a'], bandName: 'Jade Band', wall: ['#1e3a2a', '#264834', '#183022'],
    light: [0.05, 0.16, 0.08], amb: 0.5, tint: [0.45, 1.25, 0.7], water: [90, 220, 140], bar: 'bronze_bar', ore: 'verdigrite_ore', heart: ['v4tr_jade', 'Jade Heart', 'def', 6], standin: { v3gem_jade: 1, v3kelprock: 8, glow_mushroom: 1 } });
  makeGeode({ key: 'ember', name: 'Ember Geode', gemName: 'Garnet', gem: 'v4gem_garnet', layer: 3, where: 'the Scald Vents', hard: 13, shape: SH.jagged,
    pal: ['#ffe0c8', '#ff6a4a', '#b02a20', '#5a1010'], shell: ['#1e1a1c', '#2c2628', '#141012'], band: ['#3a1a14', '#5a2a1e', '#2a100c'], bandName: 'Scorched Band', wall: ['#2a1412', '#341a16', '#200e0c'],
    light: [0.2, 0.05, 0.03], amb: 0.45, tint: [1.5, 0.6, 0.45], water: [255, 110, 60], bar: 'platinum_bar', ore: 'cindrite_ore', heart: ['v4tr_ember', 'Ember Heart', 'dmg', 12], standin: { v3gem_ember: 1, v3basalt: 8, glow_mushroom: 1 },
    extra: (k) => ({}) });
  makeGeode({ key: 'marrow', name: 'Marrow Geode', gemName: 'Bone Opal', gem: 'v4gem_boneopal', layer: 4, where: 'the Boneyard Hollows', hard: 15, shape: SH.ribs,
    pal: ['#fffcf0', '#f0e8d0', '#c8bc98', '#8a8064'], shell: ['#6a665a', '#8a8472', '#4e4a42'], band: ['#a89c80', '#c8bca0', '#7a7060'], bandName: 'Fossil Band', wall: ['#3e3a30', '#4a463a', '#322e26'],
    light: [0.12, 0.11, 0.08], amb: 0.45, tint: [1.2, 1.12, 0.85], water: [230, 220, 180], bar: 'stygian_bar', ore: 'fossilite_ore', heart: ['v4tr_marrow', 'Marrow Heart', 'hp', 25], standin: { v3gem_marrow: 1, v3fossil: 8, glow_mushroom: 1 } });
  makeGeode({ key: 'null', name: 'Null Geode', gemName: 'Voidglass', gem: 'v4gem_voidglass', layer: 5, where: 'the Hollow Dark', hard: 17, shape: SH.shards, h: 96,
    pal: ['#e8e0ff', '#8a6aff', '#4a2ab0', '#1a0e40'], shell: ['#0c0a12', '#16121e', '#06050a'], band: ['#1e1636', '#2a2048', '#120c22'], bandName: 'Null Band', wall: ['#0e0a18', '#140e20', '#0a0712'],
    light: [0.08, 0.05, 0.2], amb: 0.32, tint: [0.7, 0.55, 1.5], water: [110, 80, 255], bar: 'abyssite_bar', ore: 'nullstone_ore', heart: ['v4tr_null', 'Null Heart', 'mine', 30], standin: { v3gem_null: 1, v3voidrock: 8, glow_mushroom: 1 } });
  // the Ember Geode's walls carry veins of glowing magma (the Scald layer's Superheated Rock)
  { const bE = B.ember.build; B.ember.build = function (ctx) { bE.call(this, ctx); const { cx, cy, rx, ry, get, set, noise } = ctx, mag = T.v3magma; if (mag == null) return;
      const tl = B.ember.tiles; for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) { const q = get(x, y); if ((q === tl.shell || q === tl.band || q === tl.deep) && Math.abs(noise(x / 9 + 300, y / 9) - 0.5) < 0.025) set(x, y, mag); } }; }
  const LIST = Object.values(B);

  // ---------------- placing them in a new world ----------------
  const bPre = F.preRoughen;
  F.preRoughen = function (out) {
    if (bPre) bPre.apply(this, arguments);
    try {
      const L = RW.v3ringsLib; if (!L || !out.meta || !out.meta.v3rings) return;
      if (!(RW.v4bigOn && RW.v4bigOn()) && !window.__v4biomesPreview) return;   // only new (big) worlds: older worlds keep the caves they were made with
      const W = out.W, H = out.H, fg = out.fg, m = out.meta, TL = RW.TILES;
      const seed = (m.seed | 0) || 1; let st = (seed ^ 0x6b1d5a37) >>> 0; const rnd = () => { st = (Math.imul(st ^ (st >>> 15), 2246822507) + 0x9e3779b9) >>> 0; return st / 4294967296; };
      const set = (x, y, t) => { if (x > 2 && y > 2 && x < W - 3 && y < H - 3) { const cur = TL[fg[y * W + x]]; if (cur && (cur.hard || 0) >= 50) return; fg[y * W + x] = t; } };
      const get = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? T.bedrock : fg[y * W + x]);
      const isAir = (x, y) => get(x, y) === T.air, isWater = (x, y) => get(x, y) === T.water;
      const TOP = L.TOP; let seaFloor = 0, n = 0;
      for (let x = 20; x < W - 20; x += 41) { let s = -1; for (let y = 0; y < Math.min(H, 400); y++) { if (s < 0 && fg[y * W + x] === T.water) s = y; if (s >= 0) { const tt = TL[fg[y * W + x]]; if (tt && tt.solid) { seaFloor += y; n++; break; } } } }
      seaFloor = n ? Math.round(seaFloor / n) : 130;
      // where each layer's biomes can go (rows), avoiding the seals
      const band = (layer) => layer === 0 ? [seaFloor + 20, TOP[0] - 6] : [TOP[layer - 1] + 6, (TOP[layer] || H - 10) - 6];
      const avoid = []; (m.caverns || []).forEach((c) => avoid.push([c.x, c.y, (c.w || 60) / 2 + 30])); (m.towns || []).forEach((c) => avoid.push([c.x, c.y, 100])); (m.v3structs || []).forEach((c) => avoid.push([c.x, c.y, 30]));
      (m.v3lairs || []).forEach((l) => avoid.push([l.x, l.y, Math.max(l.rx || 30, l.ry || 30) + 6])); (m.v4falls || []).forEach((f) => avoid.push([f.x, (f.y + f.fy) / 2, 40, 'fall']));
      avoid.push([L.CX + 120, TOP[0] - 20, 30]); // the shaft down from the Hollow
      const placed = [];
      // a different order every world, so when a layer is too full it isn't always the same biome left out
      const reps = RW.v4hugeOn && RW.v4hugeOn() ? 4 : 1;   // (Caleb 2026-12-18) Huge worlds: each biome can turn up to 4 times
      const order = [].concat(...Array.from({ length: reps }, () => LIST)); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      if (RW.v4grandOn && RW.v4grandOn()) { const gr = RW.v4grandSet().map((id) => B[id]).filter((b) => b && (!window.__v4onlyGrand || b.id === window.__v4onlyGrand)), pick = [];   // (this site) v4grand.js: the huge caverns are placed first
        // (Caleb 2026-12-23) each world has some of them, not the same ones: about half of each layer's (Huge worlds: all)
        for (let L2 = 0; L2 < 6; L2++) { const q = gr.filter((b) => b.layer === L2); for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } pick.push(...q.slice(0, reps > 1 ? q.length : Math.ceil(q.length * 0.5))); } order.unshift(...pick); }
      order.forEach((b) => {
        const ch = b.chance[0] + rnd() * (b.chance[1] - b.chance[0]); if (rnd() > ch && !window.__v4allBiomes) return; // this world doesn't have it
        const [y0, y1] = band(b.layer); let rx = Math.round(b.w / 2), ry = Math.min(Math.round(b.h / 2), Math.floor((y1 - y0) / 2) - 2); if (ry < 20) return;
        // (this site) the huge caverns: a natural waterfall in the way gives way to them; if there is no room at all they shrink a little, and look again
        const blocks = b.grand ? avoid.filter((q) => !q[3]) : avoid, tMax = b.grand ? 3200 : 300;
        const why = { avoid: 0, overlap: 0, zone: 0 }; let ok = false;
        for (let tries = 0; tries < tMax; tries++) { if (b.grand && tries && tries % 800 === 0) { rx = Math.round(rx * 0.88); ry = Math.round(ry * 0.92); }
          const cx = Math.round(rx + 10 + rnd() * (W - 2 * rx - 20)), cy = Math.round(y0 + ry + rnd() * Math.max(0, y1 - y0 - 2 * ry));
          if (blocks.some(([ax, ay, r]) => Math.abs(ax - cx) < rx + r && Math.abs(ay - cy) < ry + r)) { why.avoid++; continue; }
          if (placed.some((p) => Math.abs(p.x - cx) < p.rx + rx + 3 && Math.abs(p.y - cy) < p.ry + ry + 3)) { why.overlap++; continue; }
          // stay out of towns and other named places: every sample point must be in this layer's own zone
          const ZN = [['caves', 'r_shell'], ['r_coral'], ['r_kelp'], ['r_heat'], ['r_bone'], ['r_void']][b.layer], zAt = (RW.WORLDS.rock && RW.WORLDS.rock.zoneAt) || null;
          if (zAt) { let bad = false; for (let k = 0; k < 24 && !bad; k++) { const a = k / 24 * Math.PI * 2, rr = k % 2 ? 0.95 : 0.6; if (!ZN.includes(zAt.call(RW.WORLDS.rock, Math.round(cx + Math.cos(a) * rx * rr), Math.round(cy + Math.sin(a) * ry * rr)))) bad = true; } if (bad || !ZN.includes(zAt.call(RW.WORLDS.rock, cx, cy))) { why.zone++; continue; } }
          const noise = (a, c) => RW.noise2(a, c, seed + b.id.length * 131 + tries);
          if (b.grand && m.v4falls) m.v4falls = m.v4falls.filter((f) => { if (Math.abs(f.x - cx) > rx + 8 || f.fy < cy - ry - 4 || f.y > cy + ry + 4) return true; [f.y, f.fy + 3].forEach((y) => { const i = y * W + f.x; if (fg[i] === T.v4spring || fg[i] === T.v4sink) fg[i] = T.stone; }); return false; });
          const ctx = { set, get, W, H, cx, cy, rx, ry, noise, rnd, isAir, isWater, setBg: (x, y, w) => { if (out.bg && x > 2 && y > 2 && x < W - 3 && y < H - 3) out.bg[y * W + x] = w; } }; b.build(ctx); if (ctx.after) ctx.after();   // (this site) v4caves.js
          const wl = (RW.W && (RW.W[b.wall] || RW.W.deep || RW.W.cave)) || 0; if (wl && out.bg && !b.grand) for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 0.97 && x > 2 && y > 2 && x < W - 3 && y < H - 3) out.bg[y * W + x] = wl;
          placed.push({ id: b.id, x: cx, y: cy, rx, ry, spots: ctx.spots || [[cx, cy]], crystals: ctx.crystals || [], floor: ctx.floor, roof: ctx.roof, lamps: ctx.lamps }); if (ctx.cave) placed[placed.length - 1].cave = 1; if (ctx.falls && ctx.falls.length) m.v4falls = (m.v4falls || []).concat(ctx.falls); ok = true; break;
        }
        if (!ok && (window.__v4allBiomes || b.grand)) console.warn('v4biomes: no room for ' + b.id, JSON.stringify(why));
      });
      m.v4biomes = placed;
    } catch (e) { console.warn('v4biomes', e); }
  };
  if (A && A.buildTiles) { try { A.buildTiles(); } catch (e) { /* plain */ } }

  // ---------------- light: each biome fills with its own soft glow (Caleb: crystal caves and lakes as pretty as possible) ----------------
  // The light pass asks ambientAt(x, y) and then reads ambientColor for the same block, so the colour follows the biome.
  const def = RW.WORLDS && RW.WORLDS.rock;
  if (def) {
    let tintNow = null; const baseAmb = def.ambientAt, baseCol = def.ambientColor;
    def.ambientAt = function (x, y) {
      const a = baseAmb ? baseAmb.apply(this, arguments) : 0.035, m = WD.meta; tintNow = null;
      const list = m && m.v4biomes; if (!list) return a;
      for (let i = 0; i < list.length; i++) { const b = list[i]; if (Math.abs(x - b.x) > b.rx || Math.abs(y - b.y) > b.ry) continue; const q = ((x - b.x) / b.rx) ** 2 + ((y - b.y) / b.ry) ** 2; if (q >= 1) continue;
        const d = B[b.id]; if (!d || !d.amb) continue; const k = d.grand ? 1 - q ** 5 : 1 - q * q; tintNow = d.tint; return Math.max(a, d.amb * k); }
      return a; };
    Object.defineProperty(def, 'ambientColor', { configurable: true, get() { return tintNow || baseCol; }, set(v) { /* keep */ } });
  }

  // ---------------- giant crystals drawn as real pointed crystals (Caleb 2026-12-12) ----------------
  // Each big crystal in a geode is also stored as a shape (where it grows from, which way, how long, how wide). Over the
  // crystal blocks it is drawn as a six-sided crystal in chunky pixels: a lit face, a middle face and a shadowed face, an
  // edge line, a nearly white tip and a soft glow round it. Mine its root block and the shape is gone (the blocks stay
  // to mine for gems).
  { const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const mixc = (a, b2, k) => a.map((v, i) => Math.round(v + (b2[i] - v) * k)), css = (c, a) => 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a == null ? 1 : a) + ')';
    const cache = new Map(), PX = 16 / 3;   // (Caleb 2026-12-12) one pixel of a crystal = one small block, lined up with the small-block grid
    function sprite(key, cr, pal) {
      let sp = cache.get(key); if (sp) return sp;
      const [x, y, ux, uy, L, w] = cr, U = 16, bx = x * U, by = y * U, len = L * U, hw0 = (w + 0.35) * U, s0 = -0.8 * U, sh = 0.62 * len;
      const nx = -uy, ny = ux, lit = nx * -0.6 + ny * -0.8 > 0 ? 1 : -1;   // which side faces the light (top left)
      const P = pal.map(hex).map((c) => { const gr = (c[0] + c[1] + c[2]) / 3; return c.map((v) => Math.round(Math.min(255, (v + (gr - v) * 0.3) * 1.05))); }), lightC = mixc(P[1], [255, 255, 255], 0.1), midC = P[2], darkC = mixc(P[3], [0, 0, 0], 0.25),   /* strong faces */ edge = mixc(P[3], [0, 0, 0], 0.55), white = [255, 255, 255];
      const pts = [[s0, -hw0], [sh, -hw0], [len, 0], [sh, hw0], [s0, hw0]].map(([a, b2]) => [bx + ux * a + nx * b2, by + uy * a + ny * b2]);
      const G = 1.5 * PX, x0 = Math.floor((Math.min(...pts.map((q) => q[0])) - G) / PX) * PX, y0 = Math.floor((Math.min(...pts.map((q) => q[1])) - G) / PX) * PX;
      const x1 = Math.ceil((Math.max(...pts.map((q) => q[0])) + G) / PX) * PX, y1 = Math.ceil((Math.max(...pts.map((q) => q[1])) + G) / PX) * PX;
      const cw = (x1 - x0) / PX, ch = (y1 - y0) / PX, c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d');
      const hwAt = (a) => (a < sh ? hw0 : hw0 * Math.max(0, (len - a) / (len - sh)));
      for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
        const wx = x0 + (i + 0.5) * PX - bx, wy = y0 + (j + 0.5) * PX - by, a = wx * ux + wy * uy, v = wx * nx + wy * ny, hw = hwAt(a);
        const inside = a >= s0 && a <= len && Math.abs(v) <= hw;
        if (!inside) { // the soft glow round it
          const dv = Math.max(0, Math.abs(v) - hw), da = Math.max(0, s0 - a, a - len), d = Math.hypot(dv, da); if (d < G) { g.fillStyle = css(lightC, (0.1 * (1 - d / G)).toFixed(3)); g.fillRect(i, j, 1, 1); } continue; }
        const isEdge = Math.abs(v) > hw - PX * 1.1 || a < s0 + PX;
        let col = v * lit < -hw / 3 ? lightC : v * lit > hw / 3 ? darkC : midC;
        if (Math.abs(Math.abs(v) - hw / 3) < PX * 0.55 && a < sh) col = mixc(col, white, 0.25);      // the facet lines
        if (a > sh * 0.55) col = mixc(col, P[0], Math.min(1, (a - sh * 0.55) / (len - sh * 0.55)) * 0.7);
        if (a > sh) col = mixc(col, white, Math.min(0.4, (a - sh) / (len - sh) * 0.5));               // a nearly white tip
        if (isEdge) col = a > sh ? mixc(edge, P[1], 0.5) : edge;
        g.fillStyle = css(col); g.fillRect(i, j, 1, 1);
      }
      sp = { c, x0, y0, w: cw * PX, h: ch * PX, mid: [bx + ux * len * 0.5, by + uy * len * 0.5], tip: [bx + ux * len * 0.9, by + uy * len * 0.9] };
      cache.set(key, sp); if (cache.size > 160) cache.delete(cache.keys().next().value); return sp;
    }
    // drawn over the light layer: crystals glow with their own light, so the blocky light underneath doesn't show through them
    const rip = document.createElement('canvas'), rq = rip.getContext('2d');
    function ripple(mask, t) { if (rip.width !== mask.width || rip.height !== mask.height) { rip.width = mask.width; rip.height = mask.height; } rq.globalCompositeOperation = 'source-over'; rq.clearRect(0, 0, rip.width, rip.height);
      rq.drawImage(mask, 0, 0); rq.globalCompositeOperation = 'source-in'; rq.fillStyle = 'rgba(0,0,0,0)'; rq.clearRect(0, 0, rip.width, rip.height); rq.drawImage(mask, 0, 0); rq.globalCompositeOperation = 'source-atop';
      rq.fillStyle = 'rgba(170,230,255,0.9)'; for (let y = 0; y < rip.height; y += 4) { const off = Math.sin(y * 0.5 + t * 2.2) * 3 + Math.sin(y * 0.17 - t * 1.3) * 2, len = 3 + ((y * 7) % 5); for (let x = ((y * 13) % 9) + off; x < rip.width; x += 11) rq.fillRect(Math.round(x), y, len, 1); }
      rq.globalCompositeOperation = 'destination-out'; rq.fillStyle = '#000'; return rip; }
    const wetCache = new Map();
    function wetSprite(key, sp) { let c = wetCache.get(key); if (c) return c; c = document.createElement('canvas'); c.width = sp.c.width; c.height = sp.c.height; const q = c.getContext('2d');
      q.drawImage(sp.c, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#2a6a8a'; q.fillRect(0, 0, c.width, c.height);
      wetCache.set(key, c); if (wetCache.size > 120) wetCache.delete(wetCache.keys().next().value); return c; }
    if (WD.drawTiles) { const bt = WD.drawTiles; WD.drawTiles = function (g, cam, vw, vh) {
      const r = bt.apply(this, arguments);   // (Caleb) under the light, so the cave's light falls on them like on the rock
      try { const m = WD.meta, list = m && m.v4biomes; if (!list || !WD.def || WD.def.id !== 'rock') return r;
        const X0 = cam.x / TS - 30, X1 = (cam.x + vw) / TS + 30, Y0 = cam.y / TS - 30, Y1 = (cam.y + vh) / TS + 30;
        list.forEach((b, bi) => { const d = B[b.id]; if (!d || !d.crys || !b.crystals || b.x + b.rx < X0 || b.x - b.rx > X1 || b.y + b.ry < Y0 || b.y - b.ry > Y1) return;
          const cid = d.tiles.crystal, lc = d.light || (d.tiles && RW.TILES[cid] && RW.TILES[cid].light) || [0.2, 0.1, 0.3];
          b.crystals.forEach((cr, k) => { if (cr[0] < X0 || cr[0] > X1 || cr[1] < Y0 || cr[1] > Y1) return;
            if (WD.get(Math.floor(cr[0] + cr[2] * 1.2), Math.floor(cr[1] + cr[3] * 1.2)) !== cid) return;   // its root was mined
            const sp = sprite(bi + ':' + k, cr, d.crys), clear = ((k * 2654435761) >>> 0) % 100 < 38;   // some crystals are see-through
            const wet = WD.get(Math.floor(sp.mid[0] / TS), Math.floor(sp.mid[1] / TS)) === T.water;            // under water: water tints it
            g.save(); g.imageSmoothingEnabled = false; g.globalAlpha = (clear ? 0.6 : 1) * (wet ? 0.85 : 1); g.drawImage(sp.c, Math.round(sp.x0 - cam.x), Math.round(sp.y0 - cam.y), sp.w, sp.h);
            if (wet) { g.globalAlpha = 0.28; g.globalCompositeOperation = 'source-atop'; } g.restore();
            if (wet) { const wsp = wetSprite(bi + ':' + k, sp); g.save(); g.imageSmoothingEnabled = false; g.globalAlpha = 0.28; g.drawImage(wsp, Math.round(sp.x0 - cam.x), Math.round(sp.y0 - cam.y), sp.w, sp.h);
              // (Caleb) moving ripples of light across it, only inside its shape
              const rp = ripple(wsp, performance.now() / 1000 + k); g.globalAlpha = 0.5; g.drawImage(rp, Math.round(sp.x0 - cam.x), Math.round(sp.y0 - cam.y), sp.w, sp.h); g.restore(); }
            if (RW.fx && RW.fx.light) { RW.fx.light(sp.mid[0], sp.mid[1], lc[0] * 1.8, lc[1] * 1.8, lc[2] * 1.8); RW.fx.light(sp.tip[0], sp.tip[1], lc[0] * 2.2, lc[1] * 2.2, lc[2] * 2.2); } }); });
      } catch (e) { /* only a look */ }
      return r; }; }
  }

  // ---------------- glowing water: a soft moving shimmer over the water of a biome that has it (Sunken Lagoon) ----------------
  if (WD.drawWater) { const bd = WD.drawWater; WD.drawWater = function (g, cam, vw, vh, time) {
    const r = bd.apply(this, arguments); if (WD.v4dry) return r;   /* (this site) the giant star bow has laid the water down already (v4starbow.js) */
    try { const m = WD.meta, list = m && m.v4biomes; if (list && WD.def && WD.def.id === 'rock') {
      const ox = -Math.round(cam.x), oy = -Math.round(cam.y), cw = vw, chh = vh, x0 = Math.floor(cam.x / TS) - 1, y0 = Math.floor(cam.y / TS) - 1, x1 = x0 + Math.ceil(cw / TS) + 2, y1 = y0 + Math.ceil(chh / TS) + 2;
      list.forEach((b) => { const d = B[b.id]; if (!d || !d.water || b.x + b.rx < x0 || b.x - b.rx > x1 || b.y + b.ry < y0 || b.y - b.ry > y1) return;
        const [cr, cg, cb] = d.water; g.save(); g.globalCompositeOperation = 'lighter';
        for (let y = Math.max(y0, b.y - b.ry); y <= Math.min(y1, b.y + b.ry); y++) for (let x = Math.max(x0, b.x - b.rx); x <= Math.min(x1, b.x + b.rx); x++) {
          const q = ((x - b.x) / b.rx) ** 2 + ((y - b.y) / b.ry) ** 2; if (q >= 1 || WD.get(x, y) !== T.water) continue;
          const k = (1 - q) * 0.5;   /* drawn at small-block size (5 px), never whole-block squares */
          for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const sx = x * 3 + i, sy = y * 3 + j, wave = 0.5 + 0.5 * Math.sin(time * 1.3 + sx * 0.17 + Math.sin(sy * 0.12 + time * 0.7) * 2.2);
            const X = Math.ceil(sx * TS / 3) + ox, Y = Math.ceil(sy * TS / 3) + oy, w2 = Math.ceil((sx + 1) * TS / 3) + ox - X, h2 = Math.ceil((sy + 1) * TS / 3) + oy - Y;
            g.fillStyle = 'rgba(' + cr + ',' + cg + ',' + cb + ',' + ((0.12 + 0.14 * wave) * k * 2).toFixed(3) + ')'; g.fillRect(X, Y, w2, h2);
            if (wave > 0.96 && ((sx * 7 + sy * 13) % 5) === 0) { g.fillStyle = 'rgba(210,255,250,' + (0.35 * k).toFixed(3) + ')'; g.fillRect(X + 1, Y + 2, 2, 1); } } }
        g.restore(); }); } } catch (e) { /* skip */ }
    return r; }; }

  // ---------------- floating glowing motes around you inside a biome that has them ----------------
  { let lastM = performance.now(); const moteLoop = (now) => { const dt = Math.min(0.1, (now - lastM) / 1000); lastM = now;
      try { const b = RW.game && RW.game.playing && !P.dead ? here() : null, d = b && B[b.id];
        if (d && d.motes && RW.fx && RW.fx.spawn && Math.random() < dt * 4) { const c = P.center(), col = d.motes[Math.random() < 0.6 ? 0 : 1];
          RW.fx.spawn({ x: c.x + RW.rand(-230, 230), y: c.y + RW.rand(-140, 140), vx: RW.rand(-6, 6), vy: RW.rand(-10, -2), life: RW.rand(2.5, 5), color: col, add: true, size: 0 }); } } catch (e) { /* only a look */ }
      requestAnimationFrame(moteLoop); };
    requestAnimationFrame(moteLoop); }

  // ---------------- while playing: which biome you are in, shown by the depth meter ----------------
  const here = () => { const m = WD.meta; if (!m || !m.v4biomes || !WD.def || WD.def.id !== 'rock') return null; const x = (P.x + P.w / 2) / TS, y = (P.y + P.h / 2) / TS;
    return m.v4biomes.find((b) => ((x - b.x) / b.rx) ** 2 + ((y - b.y) / b.ry) ** 2 < 1.05) || null; };
  let tag = null, cur = null;
  const tick = () => {
    try {
      const b = RW.game && RW.game.playing ? here() : null, meter = document.getElementById('v4depth');
      if (!tag) { tag = document.createElement('div'); tag.id = 'v4biome'; tag.style.cssText = 'position:fixed;z-index:5;pointer-events:none;font:13px VT323,monospace;color:#efe6d4;text-shadow:1px 1px 0 #000,0 0 6px rgba(0,0,0,.9);white-space:nowrap;text-align:right;transition:opacity .6s'; document.body.appendChild(tag); }
      const show = !!(b && meter && meter.style.display !== 'none');
      if (show) { const r = meter.getBoundingClientRect(); tag.style.right = Math.round(innerWidth - r.right) + 'px'; tag.style.top = Math.round(r.bottom + 4) + 'px'; const def = B[b.id]; if (cur !== b.id) { tag.textContent = def.name; tag.style.color = def.glow; } }
      cur = b ? b.id : null; tag.style.opacity = show ? '1' : '0';
    } catch (e) { /* keep going */ }
    setTimeout(tick, 250);
  };
  tick();
  RW.v4biomes = { B, here };
})(window.RW);

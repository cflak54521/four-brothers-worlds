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
  // not finished yet (Caleb 2026-12-12): off on the live site until he says the biomes are ready; previews turn it on
  let on = false; try { on = !!(window.__v4biomesPreview || localStorage.getItem('v4biomesPreview')); } catch (e) { /* off */ }
  if (!on) return;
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

  // ---------------- the biomes ----------------
  // layer: 0 Hollow, 1 Coral, 2 Kelp, 3 Scald, 4 Bone, 5 Hollow Dark
  const B = {};
  // Amethyst Geode: a huge hollow stone egg lined with glowing purple crystal, giant crystals pointing in from every wall
  {
    const pal = ['#f0d8ff', '#c890f8', '#8a4ad0', '#4a2280'];
    const t = {
      shell: addTile({ key: 'v4b_geoshell', name: 'Geode Shell', solid: true, hard: 4, time: 1.0, drop: 'v4b_geoshell', colors: ['#4a4450', '#5c5664', '#36323c'], tex: 'nodule', nod: '#8a8494' }),
      quartz: addTile({ key: 'v4b_quartz', name: 'Geode Quartz', solid: true, hard: 4, time: 1.0, drop: 'v4b_quartz', colors: ['#c8c0d8', '#ece6f6', '#9a92ac'], tex: 'facet' }),
      agate: addTile({ key: 'v4b_agate', name: 'Banded Agate', solid: true, hard: 4, time: 1.0, drop: 'v4b_agate', colors: ['#7a5a8a', '#a07ab0', '#56406a'], tex: 'layer' }),
      deepam: addTile({ key: 'v4b_deepam', name: 'Deep Amethyst', solid: true, hard: 4, time: 1.2, drop: 'v4gem_amethyst', colors: ['#4a2478', '#6a3aa0', '#2e1450'], tex: 'facet' }),
      crust: addTile({ key: 'v4b_amcrust', name: 'Amethyst Crust', solid: true, hard: 4, time: 1.1, drop: 'v4b_amcrust', colors: ['#5a3a8a', '#7a52b0', '#3a2260'], tex: 'facet' }),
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
    B.geode = { id: 'geode', name: 'Amethyst Geode', layer: 0, tiles: t, w: 150, h: 84, chance: [0.3, 0.9], glow: '#b070ff', amb: 0.62, tint: [1.15, 0.7, 1.6], motes: ['#e8c8ff', '#b070ff'], wall: 'v4amwall',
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
          if (get(x, y) !== t.crust || rnd() > 0.2) continue; const c = near(x, y); if (!c) continue;
          const d = Math.hypot(c.x - x, c.y - y) || 1, ux = (c.x - x) / d + (rnd() - 0.5) * 0.5, uy = (c.y - y) / d + (rnd() - 0.5) * 0.5, big = rnd() < 0.45, L = big ? 8 + rnd() * 8 : 4 + rnd() * 5, w0 = big ? 2.4 + rnd() * 1.6 : 1.3 + rnd() * 0.8;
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
  const LIST = Object.values(B);

  // ---------------- placing them in a new world ----------------
  const bPre = F.preRoughen;
  F.preRoughen = function (out) {
    if (bPre) bPre.apply(this, arguments);
    try {
      const L = RW.v3ringsLib; if (!L || !out.meta || !out.meta.v3rings) return;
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
      (m.v3lairs || []).forEach((l) => avoid.push([l.x, l.y, Math.max(l.rx || 30, l.ry || 30) + 20])); (m.v4falls || []).forEach((f) => avoid.push([f.x, (f.y + f.fy) / 2, 40]));
      avoid.push([L.CX + 120, TOP[0] - 20, 30]); // the shaft down from the Hollow
      const placed = [];
      LIST.forEach((b) => {
        const ch = b.chance[0] + rnd() * (b.chance[1] - b.chance[0]); if (rnd() > ch && !window.__v4allBiomes) return; // this world doesn't have it
        const [y0, y1] = band(b.layer), rx = Math.round(b.w / 2), ry = Math.min(Math.round(b.h / 2), Math.floor((y1 - y0) / 2) - 2); if (ry < 20) return;
        for (let tries = 0; tries < 300; tries++) {
          const cx = Math.round(rx + 10 + rnd() * (W - 2 * rx - 20)), cy = Math.round(y0 + ry + rnd() * Math.max(0, y1 - y0 - 2 * ry));
          if (avoid.some(([ax, ay, r]) => Math.abs(ax - cx) < rx + r && Math.abs(ay - cy) < ry + r)) continue;
          if (placed.some((p) => Math.abs(p.x - cx) < p.rx + rx + 10 && Math.abs(p.y - cy) < p.ry + ry + 10)) continue;
          // stay out of towns and other named places: every sample point must be in this layer's own zone
          const ZN = [['caves', 'r_shell'], ['r_coral'], ['r_kelp'], ['r_heat'], ['r_bone'], ['r_void']][b.layer], zAt = (RW.WORLDS.rock && RW.WORLDS.rock.zoneAt) || null;
          if (zAt) { let bad = false; for (let k = 0; k < 24 && !bad; k++) { const a = k / 24 * Math.PI * 2, rr = k % 2 ? 0.95 : 0.6; if (!ZN.includes(zAt.call(RW.WORLDS.rock, Math.round(cx + Math.cos(a) * rx * rr), Math.round(cy + Math.sin(a) * ry * rr)))) bad = true; } if (bad || !ZN.includes(zAt.call(RW.WORLDS.rock, cx, cy))) continue; }
          const noise = (a, c) => RW.noise2(a, c, seed + b.id.length * 131 + tries);
          const ctx = { set, get, W, H, cx, cy, rx, ry, noise, rnd, isAir, isWater }; b.build(ctx);
          const wl = (RW.W && (RW.W[b.wall] || RW.W.deep || RW.W.cave)) || 0; if (wl && out.bg) for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 0.97 && x > 2 && y > 2 && x < W - 3 && y < H - 3) out.bg[y * W + x] = wl;
          placed.push({ id: b.id, x: cx, y: cy, rx, ry, spots: ctx.spots || [[cx, cy]] }); break;
        }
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
        const d = B[b.id]; if (!d || !d.amb) continue; const k = 1 - q * q; tintNow = d.tint; return Math.max(a, d.amb * k); }
      return a; };
    Object.defineProperty(def, 'ambientColor', { configurable: true, get() { return tintNow || baseCol; }, set(v) { /* keep */ } });
  }

  // ---------------- glowing water: a soft moving shimmer over the water of a biome that has it (Sunken Lagoon) ----------------
  if (WD.drawWater) { const bd = WD.drawWater; WD.drawWater = function (g, cam, vw, vh, time) {
    const r = bd.apply(this, arguments);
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

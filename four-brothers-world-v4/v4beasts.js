// © 2026 Isaac Flake. All Rights Reserved.
// v4beasts (Caleb 2026-12-12): 15 creatures in every layer
//  * Each world makes up 10 brand-new creatures for each layer (the Hollow and the five below it): random looks, sizes
//    from tiny to huge (5+ blocks), colours that fit the layer, and a random way of moving: walking, swimming, flying
//    or clinging to ceilings and dropping on you. 4 of the 10 are harmless, 6 attack. Made-up names (Glimmerback...).
//  * Plus 5 existing creatures per layer, picked at random for that world.
//  * Every made-up creature drops its own material, which makes a trinket, a potion and dyed stone.
//  * Different every world (it all comes from the world's seed), the same every time you load that world.
(function (RW) {
  'use strict';
  const A = RW.art, E = RW.ent, P = RW.player, R = RW.register, T = RW.T;
  if (!A || !E || !P || !R || !RW.TILES) return;
  const D = A.drawers, mk = A.canvas, { px, rect, line, ell } = A;
  const LAYERS = [
    { k: 'hollow', name: 'the Hollow', zones: ['caves', 'r_shell'], hue: [[120, 110, 104], [150, 130, 110], [96, 104, 120]] },
    { k: 'coral', name: 'the Coral Caverns', zones: ['r_coral'], hue: [[232, 110, 140], [250, 150, 120], [200, 90, 180]] },
    { k: 'kelp', name: 'the Kelp Grottos', zones: ['r_kelp'], hue: [[90, 170, 90], [60, 140, 120], [150, 180, 70]] },
    { k: 'heat', name: 'the Scald Vents', zones: ['r_heat'], hue: [[230, 120, 50], [200, 70, 40], [250, 180, 70]] },
    { k: 'bone', name: 'the Boneyard Hollows', zones: ['r_bone'], hue: [[220, 210, 180], [180, 170, 150], [200, 190, 120]] },
    { k: 'void', name: 'the Hollow Dark', zones: ['r_void'], hue: [[120, 70, 200], [70, 50, 160], [170, 90, 220]] },
  ];
  const N = 10;
  const hexOf = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mul = (c, k) => c.map((v) => v * k), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

  // ---------------- dyed stone: 12 colours, made from creature materials ----------------
  const DYES = [[200, 60, 60], [230, 130, 50], [230, 200, 70], [120, 190, 70], [60, 160, 110], [60, 170, 190], [70, 110, 210], [120, 80, 200], [190, 80, 180], [230, 140, 170], [220, 215, 200], [70, 64, 72]];
  const addTile = (d) => { if (T[d.key] != null) return T[d.key]; const id = RW.TILES.length; RW.TILES.push(Object.assign({}, d, { id })); T[d.key] = id; return id; };
  DYES.forEach((c, i) => { const id = 'v4dye_' + i;
    addTile({ key: id, name: 'Dyed Stone', solid: true, hard: 2, time: 0.8, drop: id, colors: [hexOf(c), hexOf(mix(c, [255, 255, 255], 0.25)), hexOf(mul(c, 0.7))], tex: 'brick' });
    R.item({ id, name: 'Dyed Stone', kind: 'place', place: id, icon: { s: 'brick', a: hexOf(c), b: hexOf(mul(c, 0.7)) }, desc: 'Stone dyed with a creature\'s colour. A building block.' }); });
  const nearestDye = (c) => { let b = 0, bd = 1e9; DYES.forEach((d, i) => { const q = (d[0] - c[0]) ** 2 + (d[1] - c[1]) ** 2 + (d[2] - c[2]) ** 2; if (q < bd) { bd = q; b = i; } }); return b; };

  // ---------------- fixed ids: the same items and recipes in every world; names and looks change per world ----------------
  const FX = ['hp', 'dmg', 'mine', 'move', 'def', 'regen'];
  LAYERS.forEach((L, li) => { for (let k = 0; k < N; k++) {
    const b = li + '_' + k;
    R.item({ id: 'v4bm_' + b, name: 'Creature part', kind: 'material', icon: { s: 'v4part', a: '#888', b: '#555' }, desc: '' });
    R.item({ id: 'v4bt_' + b, name: 'Creature charm', kind: 'armor', slot: 'trinket', def: 0, stack: 1, v3trinket: true, icon: { s: 'v3glow', a: '#888', b: 'dim' }, desc: '' });
    R.item({ id: 'v4bp_' + b, name: 'Creature potion', kind: 'food', heal: 25 + li * 15, icon: { s: 'v4potion', a: '#888', b: '#555' }, desc: '' });
    R.recipe({ out: 'v4bt_' + b, in: { ['v4bm_' + b]: 6 } });
    R.recipe({ out: 'v4bp_' + b, in: { ['v4bm_' + b]: 2, glow_mushroom: 1 } });
    // dyed stone recipes are set per world (the colour depends on the creature)
  } });
  const dyeRecipes = LAYERS.flatMap((L, li) => Array.from({ length: N }, (_, k) => { const r = { out: 'v4dye_0', n: 4, in: { ['v4bm_' + li + '_' + k]: 1, stone: 4 } }; R.recipe(r); return r; }));

  // icons for parts and potions
  A.iconExtra.v4part = function (g, a, b) { rect(g, 4, 4, 8, 8, '#141118'); rect(g, 3, 6, 10, 5, '#141118'); rect(g, 5, 5, 6, 6, a); rect(g, 4, 7, 8, 3, a); rect(g, 8, 5, 3, 6, b); px(g, 5, 6, '#ffffff'); px(g, 6, 9, b); };
  A.iconExtra.v4potion = function (g, a, b) { rect(g, 6, 1, 4, 2, '#8a6a40'); rect(g, 6, 3, 4, 2, '#141118'); rect(g, 7, 3, 2, 2, '#c8d8e0'); rect(g, 3, 5, 10, 10, '#141118'); rect(g, 4, 6, 8, 8, '#c8d8e0'); rect(g, 4, 9, 8, 5, a); rect(g, 9, 9, 3, 5, b); px(g, 5, 7, '#ffffff'); px(g, 6, 11, '#ffffff'); };

  // ---------------- the generator ----------------
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const PRE = ['Glim', 'Snarl', 'Mur', 'Vex', 'Thorn', 'Gloam', 'Brine', 'Skit', 'Dusk', 'Grit', 'Fen', 'Cinder', 'Shard', 'Mire', 'Wisp', 'Gul', 'Krag', 'Silt', 'Lurk', 'Quill', 'Drift', 'Ember', 'Pale', 'Hush', 'Bram', 'Nib', 'Spool', 'Grub', 'Ooz', 'Clatter', 'Flick', 'Sorrow', 'Murk', 'Rattle', 'Tide', 'Slag', 'Blight', 'Wharl', 'Skarr', 'Tumble'];
  const SUF = ['back', 'wisp', 'maw', 'crawl', 'fin', 'skulk', 'wing', 'tooth', 'shell', 'grub', 'lurk', 'strider', 'eel', 'moth', 'beak', 'horn', 'tail', 'snap', 'creep', 'glow', 'drift', 'gnash', 'nibbler', 'hopper', 'ling', 'spine', 'mite', 'gulper', 'flitter', 'clacker'];
  const PART = { walker: ['Hide', 'Claw', 'Shell', 'Spine'], swimmer: ['Scale', 'Fin', 'Ink Sac', 'Gill'], flyer: ['Wing', 'Feather', 'Dust', 'Membrane'], climber: ['Claw', 'Silk', 'Grip Pad', 'Fang'] };
  const FXTXT = { hp: (v) => '+' + v + '% max health', dmg: (v) => '+' + v + '% damage', mine: (v) => '+' + v + '% mining speed', move: (v) => '+' + v + '% speed', def: (v) => '+' + v + ' armour', regen: (v) => 'heal ' + v + ' health every 5 seconds' };
  let made = { seed: null, list: [] }, saved = {};
  function generate(seed) {
    // put back what the previous world changed on existing creatures
    Object.entries(saved).forEach(([id, sp]) => { if (RW.SPECIES[id]) RW.SPECIES[id].spawn = sp; }); saved = {};
    const list = [];
    LAYERS.forEach((L, li) => {
      const r = rng((seed * 7919 + li * 104729) >>> 0);
      const used = new Set();
      for (let k = 0; k < N; k++) {
        const pick = (a) => a[Math.floor(r() * a.length)];
        let name; do { name = pick(PRE) + pick(SUF); } while (used.has(name)); used.add(name);
        const harmless = k < 4;
        const mode = pick(['walker', 'walker', 'swimmer', 'flyer', 'climber']);
        const sz = r(); const big = sz < 0.6 ? 10 + r() * 14 : sz < 0.85 ? 24 + r() * 16 : sz < 0.95 ? 40 + r() * 24 : 64 + r() * 32; // tiny .. huge (5+ blocks)
        const long = mode === 'swimmer' ? 1.6 + r() * 0.8 : 0.8 + r() * 0.8;
        const w = Math.max(8, Math.round(mode === 'swimmer' ? big * long : big * (0.7 + r() * 0.7))), h = Math.max(7, Math.round(mode === 'swimmer' ? big * 0.6 : big * (0.6 + r() * 0.5)));
        const base = pick(L.hue), col = mix(base, [r() * 255, r() * 255, r() * 255], 0.25 + r() * 0.2).map((v) => Math.round(Math.min(255, v))), k2 = 0.6 + r() * 0.6, col2 = mix(col, pick(L.hue), 0.5).map((v) => Math.round(Math.min(255, v * k2)));
        const art = { draw: 'v4beast', w, h, mode, col, col2, eye: pick([[255, 240, 120], [255, 90, 70], [120, 240, 255], [255, 255, 255], [200, 120, 255]]),
          eyes: 1 + Math.floor(r() * 4), legs: mode === 'walker' || mode === 'climber' ? 2 + Math.floor(r() * 3) * 2 : 0, spikes: r() < 0.5 ? 2 + Math.floor(r() * 5) : 0,
          tail: r() < 0.5, horns: r() < 0.3, pattern: pick(['none', 'spots', 'stripes', 'belly']), shape: pick(['round', 'long', 'lumpy', 'tall']), seed: Math.floor(r() * 1e9) };
        const id = 'v4b_' + li + '_' + k, size = (w * h) / 300, deep = li + 1;
        const behavior = harmless ? (mode === 'swimmer' ? 'swimmer' : mode === 'flyer' ? 'mcfly' : 'critter') : (mode === 'walker' ? pick(['crawler', 'charger', 'hopper', 'stalker']) : mode === 'swimmer' ? pick(['swimmer', 'dasher', 'lurker']) : mode === 'flyer' ? 'flyer' : 'v4climber');
        const medium = mode === 'swimmer' ? 'water' : mode === 'flyer' ? 'air' : 'ground';
        const sp = { id, type: 'monsters', name, world: 'rock', role: harmless ? 'critter' : 'enemy', status: 'active', art, w, h,
          hp: Math.round((10 + size * 14) * (0.8 + deep * 0.7)), dmg: harmless ? 0 : Math.round((4 + size * 2.5) * (0.7 + deep * 0.6)), speed: Math.round(30 + r() * 90 / Math.max(1, Math.sqrt(size))),
          behavior, temper: harmless ? 'critter' : undefined, hops: mode === 'walker' && r() < 0.3,
          spawn: { worlds: ['rock'], medium, zones: L.zones.slice(), weight: harmless ? 5 : big > 60 ? 1 : 4 },
          drops: [['v4bm_' + li + '_' + k, harmless ? 0.6 : 0.8, 1, big > 40 ? 4 : 2]],
          desc: (harmless ? 'A harmless creature' : 'A dangerous creature') + ' of ' + L.name + ', ' + (mode === 'swimmer' ? 'swimming in its water' : mode === 'flyer' ? 'flitting through the dark' : mode === 'climber' ? 'clinging to the ceilings' : 'roaming the cave floors') + '. Drops ' + name + ' ' + pick(PART[mode]).toLowerCase() + '.' };
        R.species(sp); if (A._spCache) delete A._spCache[id];
        // its material, charm, potion and dye
        const part = name + ' ' + pick(PART[mode]), c1 = hexOf(col), c2 = hexOf(mul(col, 0.65)), fx = FX[Math.floor(r() * FX.length)];
        const val = { hp: 6 + deep * 4, dmg: 5 + deep * 4, mine: 8 + deep * 6, move: 4 + deep * 3, def: 2 + deep * 2, regen: 2 + deep }[fx];
        Object.assign(RW.ITEMS['v4bm_' + li + '_' + k], { name: part, icon: { s: 'v4part', a: c1, b: c2 }, desc: 'Dropped by the ' + name + ' in ' + L.name + '. Makes a charm, a potion or dyed stone.' });
        Object.assign(RW.ITEMS['v4bt_' + li + '_' + k], { name: name + ' Charm', icon: { s: 'v3glow', a: c1, b: 'dim' }, v4fx: [fx, val], desc: 'Trinket (wear it: right-click). ' + FXTXT[fx](val).replace(/^./, (m) => m.toUpperCase()) + '.' });
        Object.assign(RW.ITEMS['v4bp_' + li + '_' + k], { name: name + ' Tonic', icon: { s: 'v4potion', a: c1, b: c2 }, desc: 'Drink to heal ' + RW.ITEMS['v4bp_' + li + '_' + k].heal + '.' });
        dyeRecipes[li * N + k].out = 'v4dye_' + nearestDye(col);
        ['v4bm_', 'v4bt_', 'v4bp_'].forEach((p0) => { if (A.icons) delete A.icons[p0 + li + '_' + k]; });
        list.push(sp);
      }
      // 5 existing creatures for this layer, picked by the world's seed
      const pool = Object.values(RW.SPECIES).filter((s) => s.status === 'active' && s.spawn && s.role !== 'boss' && !/^v4b_/.test(s.id) && s.art && D[s.art.draw] && !(s.spawn.zones || []).includes(L.zones[0]));
      for (let k = 0; k < 5 && pool.length; k++) { const s = pool.splice(Math.floor(r() * pool.length), 1)[0];
        if (!saved[s.id]) saved[s.id] = s.spawn; s.spawn = Object.assign({}, s.spawn, { worlds: Array.from(new Set([...(s.spawn.worlds || [s.world]), 'rock'])), zones: Array.from(new Set([...(s.spawn.zones || []), ...L.zones])) }); }
    });
    made = { seed, list };
  }
  function tickWorld() { const W = RW.world, s = W && W.meta && W.meta.seed; if (s != null && s !== made.seed && W.def && W.def.id === 'rock') generate(s); }
  { const b = E.trySpawn; E.trySpawn = function () { tickWorld(); return b.apply(this, arguments); }; }
  RW.v4beasts = { generate, made: () => made, LAYERS };

  // ---------------- drawing a made-up creature (two frames) ----------------
  D.v4beast = function (a) {
    const out = [];
    for (let f = 0; f < 2; f++) {
      const r = rng(a.seed), W = a.w, H = a.h, c = mk(W, H), g = c.ctx, col = a.col, col2 = a.col2;
      const C = hexOf(col), HI = hexOf(mix(col, [255, 255, 255], 0.3)), LO = hexOf(mul(col, 0.65)), C2 = hexOf(col2);
      const legH = a.legs ? Math.max(2, Math.round(H * 0.22)) : 0, wingH = a.mode === 'flyer' ? Math.round(H * 0.3) : 0;
      const bx = W / 2 - (a.mode === 'swimmer' ? W * 0.08 : 0), by = wingH + (H - legH - wingH) / 2;
      const rx = Math.max(3, Math.floor((a.mode === 'swimmer' ? W * 0.4 : W * 0.44) * (a.shape === 'tall' ? 0.8 : 1))), ry = Math.max(2, Math.floor((H - legH - wingH) / 2 - 1));
      // wings (behind)
      if (wingH) { const up = f === 0 ? -1 : 1; for (const s of [-1, 1]) { const x0 = Math.round(bx + s * rx * 0.3); for (let i = 0; i < rx; i++) line(g, x0, Math.round(by - 1), Math.round(x0 + s * i * 0.6), Math.round(by - wingH * (1 - i / rx) * (up < 0 ? 1 : 0.4) - 1), i % 2 ? LO : C2); } }
      // legs
      if (a.legs) { for (let i = 0; i < a.legs; i++) { const lx = Math.round(bx - rx * 0.7 + (i + 0.5) * (rx * 1.4 / a.legs)), sw = ((i + f) % 2 ? 1 : -1); line(g, lx, Math.round(by + ry * 0.6), lx + sw, H - 1, LO); px(g, lx + sw, H - 1, hexOf(mul(col, 0.4))); } }
      // tail
      if (a.tail || a.mode === 'swimmer') { const tx = Math.round(bx - rx), ty = Math.round(by); if (a.mode === 'swimmer') { for (let i = 0; i < Math.max(3, rx * 0.5); i++) line(g, tx - i, ty, tx - i, ty + (f ? 1 : -1) * Math.round(i * 0.8) + (i % 2), C2); line(g, tx - Math.round(rx * 0.5), ty - Math.round(ry * 0.8), tx - Math.round(rx * 0.5), ty + Math.round(ry * 0.8), C2); }
        else line(g, tx, ty, tx - Math.round(rx * 0.6), ty - Math.round(ry * (f ? 0.6 : 0.3)), LO); }
      // body
      ell(g, Math.round(bx), Math.round(by), rx, ry, C);
      if (a.shape === 'lumpy') { ell(g, Math.round(bx - rx * 0.4), Math.round(by - ry * 0.5), Math.max(2, Math.round(rx * 0.45)), Math.max(1, Math.round(ry * 0.5)), C); ell(g, Math.round(bx + rx * 0.3), Math.round(by - ry * 0.6), Math.max(2, Math.round(rx * 0.4)), Math.max(1, Math.round(ry * 0.45)), C); }
      if (a.shape === 'long') ell(g, Math.round(bx + rx * 0.6), Math.round(by - ry * 0.2), Math.max(2, Math.round(rx * 0.5)), Math.max(2, Math.round(ry * 0.7)), C); // a head
      // shading: light on top, dark underneath
      { const id = g.getImageData(0, 0, W, H), d = id.data, cr = Math.round(col[0]), cg = Math.round(col[1]), cb = Math.round(col[2]), hi = mix(col, [255, 255, 255], 0.3), lo = mul(col, 0.65);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (d[i + 3] < 40 || d[i] !== cr || d[i + 1] !== cg || d[i + 2] !== cb) continue;
          const q = y < by - ry * 0.45 ? hi : y > by + ry * 0.45 ? lo : null; if (q) { d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; } }
        g.putImageData(id, 0, 0); }
      // pattern
      if (a.pattern === 'spots') for (let i = 0; i < 3 + rx / 3; i++) { const sx = Math.round(bx + (r() - 0.5) * rx * 1.4), sy = Math.round(by + (r() - 0.5) * ry * 1.2); px(g, sx, sy, C2); if (rx > 8) px(g, sx + 1, sy, C2); }
      if (a.pattern === 'stripes') for (let x = Math.round(bx - rx * 0.7); x < bx + rx * 0.7; x += 3) line(g, x, Math.round(by - ry * 0.7), x, Math.round(by + ry * 0.3), C2);
      if (a.pattern === 'belly') ell(g, Math.round(bx), Math.round(by + ry * 0.45), Math.max(2, Math.round(rx * 0.6)), Math.max(1, Math.round(ry * 0.35)), hexOf(mix(col2, [255, 255, 255], 0.3)));
      // spikes and horns
      for (let i = 0; i < a.spikes; i++) { const sx = Math.round(bx - rx * 0.6 + i * (rx * 1.2 / Math.max(1, a.spikes - 1 || 1))), top = Math.round(by - ry); line(g, sx, top, sx, top - 1 - Math.round(ry * 0.25), C2); }
      if (a.horns) { const hx = Math.round(bx + rx * 0.6); line(g, hx, Math.round(by - ry * 0.7), hx + 2, Math.round(by - ry - 2), HI); }
      // eyes, at the front (right)
      for (let i = 0; i < a.eyes; i++) { const ex = Math.round(bx + rx * (0.45 + (i % 2) * 0.2)), ey = Math.round(by - ry * 0.25 + Math.floor(i / 2) * 2 - (i % 2)); px(g, ex, ey, hexOf(a.eye)); if (W > 30) { px(g, ex + 1, ey, hexOf(a.eye)); px(g, ex, ey + 1, '#141118'); } }
      A.outline(c, hexOf(mul(col, 0.25)));
      out.push(c);
    }
    return out;
  };

  // ---------------- clinging to the ceiling, then dropping on you ----------------
  E.behaviors.v4climber = function (e, dt, sp) {
    const pc = P.center(), cx = e.x + e.w / 2, W = RW.world, TS = RW.TILE || 16;
    if (!e.v4drop) {
      const r = E.move(e, dt); e.vy = -120; // pulled up onto the ceiling
      const ceil = W.solid(Math.floor(cx / TS), Math.floor((e.y - 2) / TS));
      if (ceil) { e.wt = (e.wt || 0) - dt; if (e.wt <= 0) { e.wt = 1 + Math.random() * 2; e.wd = Math.random() < 0.5 ? -1 : 1; } e.vx = (e.wd || 1) * sp.speed * 0.4; if (r.wallL || r.wallR) e.wd = -(e.wd || 1); }
      if (!P.dead && Math.abs(pc.x - cx) < 14 && pc.y > e.y && pc.y - e.y < 9 * TS) { e.v4drop = true; e.vy = 40; e.vx = 0; RW.audio && RW.audio.sfx('roar'); }
      e.face = e.vx >= 0 ? 1 : -1; e.fr = Math.floor(e.t * 6) % 2; e.harmless = true;
    } else { (E.behaviors.crawler || E.behaviors.swimmer)(e, dt, sp); e.harmless = false; }
  };

  // ---------------- what the charms do ----------------
  const worn = () => (RW.v4trinketSlots || ['trinket', 'trinket2', 'trinket3']).map((k) => RW.ITEMS[P.armor && P.armor[k]]).filter((it) => it && it.v4fx);
  const sum = (k) => worn().reduce((s, it) => s + (it.v4fx[0] === k ? it.v4fx[1] : 0), 0);
  { const b = P.maxHp; P.maxHp = function () { return Math.round(b.apply(this, arguments) * (1 + sum('hp') / 100)); }; }
  { const b = P.dmgMul; P.dmgMul = function () { return b.apply(this, arguments) * (1 + sum('dmg') / 100); }; }
  { const b = P.mineMul; P.mineMul = function () { return b.apply(this, arguments) * (1 + sum('mine') / 100); }; }
  { const b = P.moveMul; P.moveMul = function () { return (b ? b.apply(this, arguments) : 1) * (1 + sum('move') / 100); }; }
  { const b = P.defense; P.defense = function () { return b.apply(this, arguments) + sum('def'); }; }
  setInterval(() => { if (RW.game && RW.game.playing && !P.dead) { const v = sum('regen'); if (v && P.hp < P.maxHp()) P.hp = Math.min(P.maxHp(), P.hp + v); } }, 5000);
})(window.RW);

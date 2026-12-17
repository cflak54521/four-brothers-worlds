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
  // natural animal colours: browns, tans, greys, olives, moss, slate, rust, ochre, cream, charcoal, dusky rose, sea teal, sand, bark
  const NAT2 = [[112, 86, 62], [138, 106, 74], [164, 136, 98], [96, 92, 86], [128, 124, 116], [104, 108, 70], [82, 104, 66], [70, 86, 100], [150, 78, 52], [176, 132, 64], [204, 186, 150], [54, 50, 48], [150, 100, 104], [70, 112, 110], [190, 160, 112], [86, 66, 54], [120, 96, 120], [60, 80, 60], [180, 110, 70], [140, 150, 140]];
  // colour schemes copied from real animals (Caleb 2026-12-12): [name, body, markings, accent, pattern or null]
  const SCHEMES = [
    ['tiger', [214, 120, 40], [30, 24, 22], [236, 228, 210], 'stripes'], ['poison frog', [40, 110, 200], [20, 18, 24], [90, 170, 230], 'spots'],
    ['crow', [34, 32, 40], [52, 60, 90], [70, 70, 80], null], ['koi', [236, 230, 220], [224, 110, 40], [30, 26, 26], 'spots'],
    ['zebra', [232, 228, 220], [28, 26, 28], [60, 56, 56], 'stripes'], ['fire salamander', [30, 28, 30], [236, 196, 40], [60, 50, 40], 'spots'],
    ['cardinal', [196, 40, 40], [40, 28, 28], [232, 150, 60], null], ['ladybug', [210, 40, 36], [24, 20, 22], [236, 230, 220], 'spots'],
    ['monarch', [232, 130, 30], [26, 22, 22], [240, 236, 226], 'stripes'], ['clownfish', [238, 110, 30], [244, 240, 236], [22, 20, 22], 'stripes'],
    ['snow leopard', [206, 204, 196], [70, 66, 70], [150, 150, 146], 'spots'], ['panda', [236, 234, 228], [28, 26, 28], [60, 56, 58], 'spots'],
    ['gecko', [110, 170, 60], [230, 130, 50], [200, 220, 120], 'spots'], ['leopard', [210, 160, 70], [60, 40, 24], [240, 226, 190], 'spots'],
    ['tree frog', [100, 190, 60], [60, 110, 200], [230, 60, 40], null], ['coral snake', [200, 40, 40], [240, 210, 60], [24, 22, 24], 'stripes'],
    ['peacock', [30, 90, 170], [40, 150, 110], [220, 180, 60], 'scales'], ['flamingo', [238, 150, 160], [250, 200, 200], [30, 26, 30], null],
    ['polar bear', [236, 234, 224], [210, 206, 190], [40, 36, 40], 'fur'], ['raccoon', [130, 126, 122], [36, 34, 36], [220, 216, 206], 'stripes'],
    ['fox', [214, 110, 40], [244, 236, 222], [40, 30, 26], null], ['wolf', [120, 118, 116], [210, 204, 190], [50, 46, 46], 'fur'],
    ['fawn', [160, 106, 64], [240, 230, 210], [60, 42, 32], 'spots'], ['owl', [140, 104, 70], [226, 210, 176], [240, 190, 60], 'scales'],
    ['axolotl', [240, 170, 180], [250, 210, 214], [200, 60, 110], null], ['octopus', [170, 70, 50], [220, 140, 110], [240, 200, 160], 'spots'],
    ['jellyfish', [200, 170, 230], [240, 220, 250], [150, 110, 200], null], ['lionfish', [200, 60, 50], [244, 236, 226], [40, 30, 30], 'stripes'],
    ['emerald beetle', [40, 150, 90], [20, 80, 60], [200, 230, 110], 'plates'], ['scarab', [40, 90, 150], [60, 160, 140], [200, 170, 60], 'plates'],
    ['wasp', [236, 196, 40], [26, 22, 24], [200, 160, 90], 'stripes'], ['luna moth', [180, 220, 150], [230, 240, 210], [170, 120, 80], 'spots'],
    ['shark', [110, 124, 136], [226, 230, 232], [40, 46, 54], null], ['manta', [34, 36, 44], [230, 232, 236], [90, 96, 110], null],
    ['lobster', [40, 60, 120], [200, 80, 50], [230, 200, 150], 'plates'], ['pufferfish', [220, 196, 110], [70, 60, 40], [240, 236, 220], 'spots'],
    ['mandrill', [80, 90, 60], [60, 110, 200], [220, 50, 50], null], ['blue jay', [70, 120, 200], [240, 240, 240], [24, 24, 30], 'stripes'],
    ['skunk', [24, 22, 26], [240, 238, 232], [70, 66, 70], 'stripes'], ['armadillo', [176, 150, 120], [120, 96, 76], [220, 200, 170], 'plates'],
    ['seahorse', [236, 190, 60], [210, 120, 40], [250, 230, 160], 'plates'], ['rattlesnake', [170, 140, 96], [90, 66, 46], [220, 200, 160], 'spots'],
  ];
  // a few bolder markings some animals have (orange, yellow, red, blue, white)
  const BOLD = [[220, 130, 40], [220, 190, 70], [190, 60, 50], [70, 120, 180], [235, 232, 220], [30, 28, 30]];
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
  // what each layer's creatures sometimes drop: [item, chance, up to]
  const LOOT = [[['iron_ore', 0.2, 2], ['bronze_ore', 0.12, 2]], [['coralite_ore', 0.22, 2], ['v3gem_pearl', 0.06, 1]], [['verdigrite_ore', 0.22, 2], ['v3gem_jade', 0.06, 1]],
    [['cindrite_ore', 0.22, 2], ['v3gem_ember', 0.06, 1]], [['fossilite_ore', 0.22, 2], ['v3gem_marrow', 0.06, 1]], [['nullstone_ore', 0.22, 2], ['v3gem_null', 0.06, 1]]];
  const ATXT = { bite: 'bites', lunge: 'pounces', spit: 'spits globs' }, FXN = { poison: 'poison', burn: 'burning' };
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
        const PLANS = { walker: ['insect', 'beast', 'crab', 'snail', 'golem', 'centipede', 'beetle', 'frog', 'turtle', 'lizard', 'scorpion', 'urchin', 'shroom'], swimmer: ['fish', 'eel', 'squid', 'jelly', 'ray', 'angler', 'seahorse', 'turtle'], flyer: ['bat', 'moth', 'wisp', 'jelly', 'bird', 'eye', 'drake', 'wraith'], climber: ['spider', 'centipede', 'crab', 'insect', 'lizard', 'scorpion'] };
        const ASPECT = { insect: 1.7, beast: 1.35, crab: 1.7, snail: 1.4, golem: 0.95, centipede: 3, beetle: 1.5, fish: 2.1, eel: 3.4, squid: 0.8, jelly: 0.85, ray: 1.9, bat: 1.9, moth: 1.7, wisp: 1, spider: 1.7, frog: 1.3, turtle: 1.6, lizard: 2.6, scorpion: 1.6, angler: 1.4, seahorse: 0.6, urchin: 1, shroom: 0.9, bird: 1.3, eye: 1.1, drake: 2, wraith: 0.75 };
        let plan = pick(PLANS[mode]); if (plan === 'wisp' && big > 22) plan = pick(['bat', 'moth', 'bird', 'eye', 'wraith']); const asp = ASPECT[plan] * (0.85 + r() * 0.3);
        const w = Math.max(10, Math.round(big * Math.sqrt(asp))), h = Math.max(8, Math.round(big / Math.sqrt(asp)));
        // natural colours (Caleb 2026-12-12): earthy browns, greys, olives, rust, sand and slate, tinted toward the layer
        const NAT = [[120, 100, 80], [92, 82, 72], [140, 120, 90], [100, 110, 78], [80, 96, 90], [150, 108, 78], [110, 92, 100], [128, 128, 118], [162, 142, 110], [92, 72, 60], [72, 82, 96], [148, 92, 70], [110, 120, 100], [178, 160, 128], [60, 64, 58]];
        // colours (Caleb 2026-12-12): more varied and natural; body, markings and accents each picked on their own, only a little layer tint
        pick(NAT); pick(L.hue); r(); r(); pick(L.hue); r(); r(); /* the old colour dice, still rolled so sizes and shapes stay the same */
        const cr = rng(((seed * 131 + li * 7331 + k * 337) ^ 0x2f6b1a9d) >>> 0), cp = (a2) => a2[Math.floor(cr() * a2.length)];
        const tint = (c, amt) => mix(c, cp(L.hue), amt).map((v) => Math.round(Math.min(255, v)));
        const sch = cp(SCHEMES), vivid = cr() < 0.3, jig = (c) => { const k = 0.88 + cr() * 0.24, gr = (c[0] + c[1] + c[2]) / 3, dull = vivid ? 0 : 0.4; return c.map((v) => Math.round(Math.max(0, Math.min(255, (v + (gr - v) * dull) * k * (vivid ? 1 : 0.9))))); }; /* (Caleb 2026-12-12) most are muted, about 1 in 3 keep the animal's bright colours */
        const col = tint(jig(sch[1]), 0.2 + cr() * 0.15), col2 = tint(jig(sch[2]), 0.12), col3v = jig(sch[3]); /* leaning toward the layer's colours */ cp(NAT2); cp(BOLD);
        const art = { draw: 'v4beast', w, h, mode, plan, col, col2, col3: col3v,
          eye: pick([[255, 240, 120], [255, 90, 70], [120, 240, 255], [255, 255, 255], [200, 120, 255], [140, 255, 140]]), eyes: pick([1, 2, 2, 2, 3, 4]),
          tex: pick(['none', 'scales', 'stripes', 'spots', 'plates', 'fur', 'cracks']), spikes: r() < 0.45, horns: r() < 0.35, glow: li >= 3 && r() < 0.5, seed: Math.floor(r() * 1e9), scheme: sch[0] };
        if (sch[4]) art.tex = sch[4];
        const id = 'v4b_' + li + '_' + k, size = (w * h) / 300, deep = li + 1;
        const behavior = 'v4beast';
        // how it fights (Caleb 2026-12-12): its own dice, so the looks above stay the same for this world
        const q = rng(((seed * 31 + li * 977 + k * 7919) ^ 0x5bd1e995) >>> 0), cls = big < 24 ? 's' : big < 40 ? 'm' : 'b';
        const melee = () => (q() < 0.5 ? 'bite' : 'lunge');
        let kinds = cls === 's' ? [q() < 0.25 ? 'spit' : melee()] : cls === 'm' ? ['bite', 'lunge'] : ['spit', melee()];
        if (cls === 'm' && q() < 0.25) kinds[q() < 0.5 ? 0 : 1] = 'spit';
        const afx = q() < 0.4 ? (li === 3 ? 'burn' : li === 1 || li === 2 ? 'poison' : q() < 0.5 ? 'poison' : 'burn') : null, fxAt = Math.floor(q() * kinds.length);
        const slow = Math.min(0.35, big / 260);
        const attacks = kinds.map((t, i) => ({ t, fx: i === fxAt ? afx : null,
          cd: t === 'bite' ? 0.9 + q() * 0.6 : t === 'lunge' ? 2 + q() * 1.2 : 2.2 + q() * 1.4,
          wind: (t === 'bite' ? 0.22 : t === 'lunge' ? 0.42 : 0.5) + slow, mul: t === 'bite' ? 1 : t === 'lunge' ? 1.3 : 0.8 }));
        const ai = { calm: harmless, aggro: 4 + Math.round(q() * 12), attacks: harmless ? [] : attacks, cls };
        const medium = mode === 'swimmer' ? 'water' : mode === 'flyer' ? 'air' : 'ground';
        const sp = { id, type: 'monsters', name, world: 'rock', role: harmless ? 'critter' : 'enemy', status: 'active', art, w, h,
          hp: Math.round((10 + size * 14) * (0.8 + deep * 0.7)), dmg: harmless ? 0 : Math.round((4 + size * 2.5) * (0.7 + deep * 0.6)), speed: Math.round(30 + r() * 90 / Math.max(1, Math.sqrt(size))),
          behavior, ai, temper: harmless ? 'critter' : undefined, hops: mode === 'walker' && r() < 0.3,
          spawn: { worlds: ['rock'], medium, zones: L.zones.slice(), weight: harmless ? 5 : big > 60 ? 1 : 4 },
          // its own part; sometimes an ore or gem from its layer; rarely its own charm (Caleb 2026-12-12)
          drops: [['v4bm_' + li + '_' + k, harmless ? 0.6 : 0.8, 1, big > 40 ? 4 : 2], ...LOOT[li].map(([id, ch, n]) => [id, ch * (harmless ? 0.5 : 1) * (big > 40 ? 2 : 1), 1, n]), ['v4bt_' + li + '_' + k, big > 40 ? 0.05 : 0.02, 1, 1]],
          desc: (harmless ? 'A harmless creature' : 'A dangerous creature') + ' of ' + L.name + ', ' + (mode === 'swimmer' ? 'swimming in its water' : mode === 'flyer' ? 'flitting through the dark' : mode === 'climber' ? 'clinging to the ceilings' : 'roaming the cave floors') + '. Drops ' + name + ' ' + pick(PART[mode]).toLowerCase() + '.' };
        sp.blurb = sp.desc.replace(/ Drops .*$/, '') + (harmless ? ' It runs from you.' : ' It ' + ai.attacks.map((x) => ATXT[x.t] + (x.fx ? ' (' + FXN[x.fx] + ')' : '')).join(' and ') + ', and notices you ' + ai.aggro + ' blocks away.');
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
  // Every creature is built from a body plan (insect, beast, crab, snail, golem, centipede, beetle, fish, eel, squid, jelly,
  // ray, bat, moth, wisp, spider). Each part is shaded like a little 3D shape lit from the top left, then given a texture
  // (scales, stripes, spots, plates, fur, cracks), eyes, and outlined. Frame 2 moves the legs, wings, fins or tentacles.
  const LV = [-0.5, -0.62, 0.6];
  const beastPix = (area, mini) => (mini ? 3 : area > 2400 ? 4 : area > 500 ? 3 : 2);   /* (Caleb 2026-12-17) mini-bosses: finer pixels, more detail */
  // ---------------- what makes a mini-boss look like one (Caleb 2026-12-17) ----------------
  // A crest of horns and spikes along its back, bone armour plates over its top half, battle scars, and glowing markings
  // in its eye colour. (Its colours are a darker, older version of the creature it copies; its eyes glow.)
  function miniExtras(buf, W, H, a, R1, R3, setPx, f) {
    const hsh = (x, y) => { let h = Math.imul(x * 374761393 + y * 668265263 + (a.seed | 0), 1274126177); h ^= h >>> 13; return ((h >>> 0) % 10000) / 10000; };
    const op = (x, y) => x >= 0 && y >= 0 && x < W && y < H && buf[(y * W + x) * 4 + 3] > 0;
    const top = new Int16Array(W).fill(-1), bot = new Int16Array(W).fill(-1);
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (op(x, y)) { if (top[x] < 0) top[x] = y; bot[x] = y; }
    const bone = [[236, 226, 200], [206, 194, 166], [160, 148, 122], [110, 100, 82], [70, 62, 52]], glow = mix(a.eye, [255, 255, 255], 0.35), glow2 = a.eye;
    const xs = []; for (let x = 0; x < W; x++) if (top[x] >= 0 && bot[x] - top[x] >= 3) xs.push(x);
    if (!xs.length) return; const x0 = xs[0], x1 = xs[xs.length - 1], span = Math.max(1, x1 - x0);
    // armour plates: bands of bone over the top part of the body, each with a lit edge and a dark seam
    for (const x of xs) { const h = bot[x] - top[x], depth = Math.max(1, Math.round(h * 0.35)), seam = Math.floor((x - x0) / Math.max(3, span / 5)) !== Math.floor((x - x0 + 1) / Math.max(3, span / 5));
      for (let k = 0; k < depth; k++) { const y = top[x] + k; setPx(x, y, seam ? bone[4] : k === 0 ? bone[0] : k === depth - 1 ? bone[3] : bone[k < depth / 2 ? 1 : 2]); } }
    // a crest of spikes and horns along the back (taller toward the head, the right side)
    for (let x = x0 + 1; x <= x1; x += 2) { const k = (x - x0) / span, hgt = Math.round(1 + k * 2 + (x % 4 === 1 ? 1 : 0)), y = top[x]; if (y < 0) continue;
      for (let j = 1; j <= hgt; j++) setPx(x, y - j, j === hgt ? bone[0] : bone[2]); }
    // battle scars: two or three short diagonal cuts, dark with a pale edge
    for (let i = 0; i < 3; i++) { const sx = x0 + Math.floor(hsh(i, 41) * span), sy = top[sx] >= 0 ? top[sx] + Math.round((bot[sx] - top[sx]) * (0.45 + hsh(i, 43) * 0.3)) : -1; if (sy < 0) continue;
      for (let k = 0; k < 4; k++) { const x = sx + k, y = sy + k * (i % 2 ? 1 : -1); if (op(x, y)) { setPx(x, y, [40, 20, 22]); if (op(x, y - 1)) setPx(x, y - 1, mix(R1[0], [255, 230, 220], 0.3)); } } }
    // glowing markings: a zigzag line in its eye colour along the lower body, brighter on the second frame
    for (const x of xs) { const y = Math.round(top[x] + (bot[x] - top[x]) * 0.62 + ((x >> 1) % 2 ? 1 : 0)); if (op(x, y) && (x % 3 !== 0)) setPx(x, y, f ? glow : glow2); }
  }
  D.v4beast = function (a0) {
    const S = beastPix(a0.w * a0.h, a0.mini); /* chunky pixels; chunkier again (Caleb 2026-12-12: more pixelated) */
    const a = S > 1 ? Object.assign({}, a0, { w: Math.max(7, Math.round(a0.w / S)), h: Math.max(6, Math.round(a0.h / S)) }) : a0;
    const out = [];
    for (let f = 0; f < 2; f++) {
      const W = a.w, H = a.h, r = rng(a.seed), buf = new Uint8ClampedArray(W * H * 4), zb = new Float32Array(W * H).fill(-1e9);
      const ramp = (c) => [mix(c, [255, 240, 220], 0.38), mix(c, [255, 240, 220], 0.14), c, mul(c, 0.66), mul(c, 0.4)];
      const R1 = ramp(a.col), R2 = ramp(a.col2), R3 = ramp(a.col3);
      // (Caleb 2026-12-17) not one colour: the body gets a pale belly and a darker back in its own shades
      const RB = ramp(mix(mix(a.col3, a.col, 0.35), [240, 228, 200], 0.2)), RK = ramp(mul(mix(a.col, a.col2, 0.45), 0.8));
      // (Caleb 2026-12-17) colour patterns, two per creature, picked from its own seed: bands across the back, big patches,
      // legs in another colour, a head in another colour, or a front/back two-tone split. Each in its own natural shade.
      const pr = rng(((a.seed | 0) ^ 0x51ed27a3) >>> 0), PAT = ['bands', 'patches', 'limbs', 'head', 'split'], pat = {};
      { const p1 = PAT[Math.floor(pr() * 5)]; let p2 = PAT[Math.floor(pr() * 5)]; if (p2 === p1 || (p1 === 'head' && p2 === 'split') || (p1 === 'split' && p2 === 'head')) p2 = p1 === 'limbs' ? 'patches' : 'limbs'; pat[p1] = pat[p2] = 1; }
      const shift = (c) => [Math.round(c[0] * 0.6 + c[1] * 0.4), Math.round(c[1] * 0.6 + c[2] * 0.4), Math.round(c[2] * 0.6 + c[0] * 0.4)];
      const pc = [mul(a.col, 0.55), mix(a.col3, [235, 225, 200], 0.4), mix(a.col2, a.col, 0.2), mix(shift(a.col), a.col, 0.4), mix(a.col, [40, 32, 28], 0.5)][Math.floor(pr() * 5)];
      const RP = ramp(pc), RH = ramp([mix(a.col, a.col3, 0.5), mix(a.col2, a.col, 0.3), mul(mix(a.col, a.col2, 0.6), 0.85)][Math.floor(pr() * 3)]);
      const RL = ramp([mul(a.col2, 0.7), mul(a.col3, 0.6), mix(a.col, [30, 26, 24], 0.45)][Math.floor(pr() * 3)]), RS = ramp(mix(mul(a.col, 0.75), a.col2, 0.3));
      const bw = Math.max(2, Math.round(W / (6 + Math.floor(pr() * 4)))), pth = 0.56 + pr() * 0.1, hx0 = W * (0.62 + pr() * 0.08), sx0 = W * (0.4 + pr() * 0.1);
      const tex = a.tex, ph = f ? 1 : -1;
      const setPx = (x, y, c, z) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; if (z != null && z < zb[i]) return; if (z != null) zb[i] = z; buf[i * 4] = c[0]; buf[i * 4 + 1] = c[1]; buf[i * 4 + 2] = c[2]; buf[i * 4 + 3] = 255; };
      // a shaded ellipse (a round part): light from the top left, dithered between tones, with the creature's texture
      const blob = (cx, cy, rx, ry, R, z, tx) => { rx = Math.max(0.8, rx); ry = Math.max(0.8, ry);
        for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, q = nx * nx + ny * ny; if (q > 1) continue;
          const nz = Math.sqrt(1 - q), l = nx * LV[0] + ny * LV[1] + nz * LV[2];
          // the game's own fish style: flat body colour on top, a lighter belly below, a dark rim, a small highlight
          // Terraria-like: hard bands of light from the top left, a dark rim around every part, a darker underside
          let t = l > 0.78 ? 0 : l > 0.45 ? 1 : l > 0.12 ? 2 : 3; if (q > 0.72) t = Math.max(t, 3); if (q > 0.88) t = 4;
          const T = tx === undefined ? tex : tx;
          if (T === 'scales' && ((x + (y % 2) * 2) % 4 === 0) && y % 2 === 0) t = Math.min(4, t + 1);
          let mark = false; if (T === 'stripes' && Math.floor((x - cx + rx) / Math.max(2, rx / 2.5)) % 2) mark = true;
          if (T === 'plates' && (Math.abs(((x - cx) / Math.max(2, rx / 2.2)) % 1) < 0.15)) t = Math.min(4, t + 2);
          if (T === 'fur' && hsh(x, y) > 0.7) t = Math.max(0, t + (hsh(y, x) > 0.5 ? 1 : -1));
          if (T === 'cracks' && Math.abs(Math.sin(x * 0.9 + Math.sin(y * 0.7) * 2)) < 0.12) t = 4;
          let c = R[Math.max(0, Math.min(4, t))];
          if (R === R1 && T !== 'none') { if (ny > 0.38 + hsh(x, 7) * 0.08) c = RB[Math.max(0, Math.min(4, t))]; else if (ny < -0.6) c = RK[Math.max(0, Math.min(4, t))]; }
          if (R === R1) { const tt = Math.max(0, Math.min(4, t));
            if (pat.split && x < sx0) c = RS[tt];
            if (pat.head && x > hx0) c = RH[tt];
            if (pat.bands && ny < 0.35 && Math.floor(x / bw) % 2 === 1 && q < 0.86) c = RP[Math.min(4, tt + (ny < -0.3 ? 0 : 0))];
            if (pat.patches && q < 0.84 && hsh(Math.floor(x / 4), Math.floor(y / 4)) * 0.6 + hsh(Math.floor(x / 2) + 50, Math.floor(y / 2)) * 0.4 > pth) c = RP[tt]; }
          if (T === 'spots' && hsh(Math.floor(x / 2), Math.floor(y / 2)) > 0.78 && q < 0.8) mark = true;
          if (mark) c = R2[Math.min(4, t)];
          setPx(x, y, c, z + nz); } };
      const seg = (x0, y0, x1, y1, w0, w1, R, z) => { const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0))); for (let i = 0; i <= n; i++) { const k = i / n, w = w0 + (w1 - w0) * k; blob(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, w, w, R, z, 'none'); } };
      const leg = (x0, y0, kx, ky, x1, y1, w, R, z) => { if (pat.limbs) R = R === R1 ? RL : ramp(mul(RL[2], 0.85)); seg(x0, y0, kx, ky, w, w * 0.8, R, z); seg(kx, ky, x1, y1, w * 0.8, w * 0.55, R, z); setPx(kx, ky, R[0], z + 2); setPx(x1, y1, R3[0], z + 2); setPx(x1 + 1, y1, R3[1], z + 2); }; // a lit joint and a claw
      const tri = (pts, R, z) => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
          let inside = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y + 0.5) !== (yj > y + 0.5) && x + 0.5 < (xj - xi) * (y + 0.5 - yi) / (yj - yi) + xi) inside = !inside; }
          if (inside) setPx(x, y, R[(y - Math.min(...ys)) / Math.max(1, Math.max(...ys) - Math.min(...ys)) < 0.4 ? 1 : 3], z); } };
      const eyes = (x, y, s, z) => { setPx(x + 1, y + Math.max(2, s * 2.2), [20, 14, 16], z + 6); setPx(x, y + Math.max(2, s * 2.2) + 0.4, [20, 14, 16], z + 6); /* and a mouth */ const n = a.eyes; for (let i = 0; i < n; i++) { const ex = x - (i % 2) * Math.max(2, s * 2.2) * 0.9, ey = y + Math.floor(i / 2) * Math.max(2, s * 1.8) - (i % 2) * 0.5;
          if (s >= 1.5) { blob(ex, ey, s, s, [a.eye, a.eye, a.eye, mul(a.eye, 0.8), mul(a.eye, 0.6)], z + 5, 'none'); setPx(ex + 0.5, ey, [16, 12, 18], z + 6); setPx(ex - 0.5, ey - 0.8, [255, 255, 255], z + 6); }
          else { setPx(ex, ey, a.eye, z + 6); } } };
      const hsh = (x, y) => { const v = Math.sin(x * 12.9898 + y * 78.233 + a.seed * 0.001) * 43758.5; return v - Math.floor(v); };
      const U = Math.min(W, H), sw = (k) => Math.sin(f * Math.PI + k) ; // sway between frames
      const P = a.plan;
      if (P === 'insect' || P === 'beetle') { // head, thorax, abdomen; six jointed legs; antennae or horns
        const gy = H - 1, by = H * 0.48, hx = W * 0.82, tx = W * 0.55, ax = W * 0.28;
        for (let i = 0; i < 3; i++) { const lx = W * (0.38 + i * 0.16), d = (i + f) % 2 ? 1.5 : -1.5; leg(lx, by + 1, lx - W * 0.06 + d, by - H * 0.05, lx - W * 0.1 + d, gy, Math.max(0.6, U * 0.045), R2, 1); }
        blob(ax, by, W * (P === 'beetle' ? 0.3 : 0.26), H * (P === 'beetle' ? 0.38 : 0.3), R1, 3);
        if (P === 'beetle') { blob(ax + W * 0.04, by - H * 0.08, W * 0.26, H * 0.24, R2, 4, 'plates'); }
        blob(tx, by - H * 0.04, W * 0.14, H * 0.2, R1, 4); blob(hx, by - H * 0.1, W * 0.13, H * 0.2, R1, 5);
        if (a.horns) seg(hx + W * 0.05, by - H * 0.2, W - 1, by - H * 0.42, U * 0.05, U * 0.02, R3, 6);
        else { seg(hx, by - H * 0.26, hx + W * 0.08, H * 0.05 + (f ? 1 : 0), 0.6, 0.6, R2, 6); seg(hx - W * 0.03, by - H * 0.26, hx - W * 0.02, H * 0.04 - (f ? 0 : 1), 0.6, 0.6, R2, 6); }
        seg(hx + W * 0.1, by, W - 1, by + H * 0.08 * ph, 0.7, 0.5, R3, 6); // mandible
        eyes(hx + W * 0.05, by - H * 0.14, Math.max(0.8, U * 0.07), 5);
      } else if (P === 'beast') { // a four-legged animal with a snout, ears or horns and a tail
        const gy = H - 1, by = H * 0.5, bx = W * 0.45;
        for (let i = 0; i < 4; i++) { const lx = W * (0.28 + (i % 2) * 0.05 + Math.floor(i / 2) * 0.32), d = (i + f) % 2 ? 1.2 : -1.2, back = i % 2 === 0; leg(lx, by + H * 0.1, lx + d, H * 0.78, lx + d * 1.5, gy, Math.max(0.8, U * 0.07), back ? R2 : R1, back ? 1 : 6); }
        seg(W * 0.18, by - H * 0.05, 1 + (f ? 1 : 0), by - H * 0.3, U * 0.05, U * 0.03, R1, 2); // tail
        blob(bx, by, W * 0.3, H * 0.24, R1, 3);
        blob(W * 0.78, by - H * 0.18, W * 0.14, H * 0.18, R1, 5); blob(W * 0.9, by - H * 0.1, W * 0.08, H * 0.09, R2, 6, 'none'); // head and snout
        if (a.horns) { seg(W * 0.76, by - H * 0.32, W * 0.68, 1, U * 0.05, U * 0.02, R3, 6); } else { tri([[W * 0.7, by - H * 0.28], [W * 0.74, by - H * 0.46], [W * 0.78, by - H * 0.3]], R2, 6); }
        if (a.spikes) for (let i = 0; i < 4; i++) tri([[bx - W * 0.2 + i * W * 0.1, by - H * 0.2], [bx - W * 0.17 + i * W * 0.1, by - H * 0.34], [bx - W * 0.14 + i * W * 0.1, by - H * 0.2]], R3, 4);
        eyes(W * 0.82, by - H * 0.22, Math.max(0.8, U * 0.06), 6);
      } else if (P === 'crab') { // a wide shell, two big claws, little legs and eyes on stalks
        const by = H * 0.55;
        for (let i = 0; i < 3; i++) for (const s2 of [-1, 1]) { const lx = W / 2 + s2 * W * (0.14 + i * 0.08), d = (i + f) % 2 ? 1 : -1; leg(lx, by, lx + s2 * W * 0.12, by - H * 0.05 + d, lx + s2 * W * 0.16, H - 1, Math.max(0.6, U * 0.05), R2, 1); }
        blob(W / 2, by, W * 0.32, H * 0.26, R1, 3, a.tex === 'none' ? 'plates' : a.tex);
        for (const s2 of [-1, 1]) { const cx = W / 2 + s2 * W * 0.38, cy = by - H * 0.2 + (f ? -1 : 0); seg(W / 2 + s2 * W * 0.25, by - H * 0.05, cx, cy, U * 0.07, U * 0.06, R1, 4); blob(cx, cy - H * 0.06, W * 0.09, H * 0.13, R2, 5); setPx(cx + s2 * W * 0.04, cy - H * 0.14, [10, 8, 12], 7); }
        for (const s2 of [-0.12, 0.12]) { seg(W / 2 + s2 * W, by - H * 0.2, W / 2 + s2 * W * 1.2, by - H * 0.42, 0.6, 0.6, R2, 5); blob(W / 2 + s2 * W * 1.2, by - H * 0.45, Math.max(1, U * 0.06), Math.max(1, U * 0.06), [a.eye, a.eye, a.eye, mul(a.eye, 0.8), mul(a.eye, 0.6)], 6, 'none'); }
      } else if (P === 'snail') { // a spiral shell on a soft body, with eye stalks
        const gy = H - 1, sx = W * 0.4, sy = H * 0.45, sr = Math.min(W * 0.3, H * 0.42);
        blob(W * 0.5, gy - H * 0.12, W * 0.45, H * 0.13, R2, 2, 'none');
        blob(sx, sy, sr, sr, R1, 4, a.tex);
        for (let t2 = 0; t2 < 11; t2 += 0.15) { const rr = sr * (1 - t2 / 12), x = sx + Math.cos(t2) * rr * 0.85, y = sy + Math.sin(t2) * rr * 0.85; setPx(x, y, R1[4], 6); }
        seg(W * 0.82, gy - H * 0.2, W * 0.86, H * 0.12 + (f ? 1 : 0), 0.7, 0.6, R2, 5); seg(W * 0.9, gy - H * 0.2, W * 0.97, H * 0.16 - (f ? 0 : 1), 0.7, 0.6, R2, 5);
        setPx(W * 0.86, H * 0.1, a.eye, 7); setPx(W * 0.97, H * 0.14, a.eye, 7);
      } else if (P === 'golem') { // a blocky stone body with crystals growing out of it
        const gy = H - 1;
        for (const s2 of [-1, 1]) { const lx = W / 2 + s2 * W * 0.18, d = f ? s2 : -s2; seg(lx, H * 0.7, lx + d * 0.5, gy, U * 0.11, U * 0.1, R2, 1); }
        tri([[W * 0.12, H * 0.25], [W * 0.88, H * 0.2], [W * 0.95, H * 0.72], [W * 0.05, H * 0.75]], R1, 3);
        blob(W / 2, H * 0.47, W * 0.36, H * 0.27, R1, 3.5, a.tex === 'none' ? 'cracks' : a.tex);
        blob(W * 0.5, H * 0.16, W * 0.18, H * 0.13, R1, 5);
        for (const s2 of [-1, 1]) seg(W / 2 + s2 * W * 0.36, H * 0.35, W / 2 + s2 * W * 0.42, H * 0.62 + (f ? 1 : 0), U * 0.09, U * 0.11, R2, 4);
        for (let i = 0; i < 3; i++) { const cx = W * (0.3 + i * 0.2); tri([[cx - U * 0.05, H * 0.3], [cx, H * 0.3 - H * (0.12 + r() * 0.12)], [cx + U * 0.05, H * 0.3]], R3, 6); }
        eyes(W * 0.55, H * 0.16, Math.max(0.8, U * 0.05), 6);
      } else if (P === 'centipede') { // a long chain of segments with a pair of legs on each
        const n = Math.max(4, Math.round(W / Math.max(4, H * 0.5))), sr = H * 0.26, by = H * 0.45;
        for (let i = 0; i < n; i++) { const x = W * 0.08 + i * (W * 0.8 / n), y = by + Math.sin(i * 0.9 + f * 1.6) * H * 0.06, d = (i + f) % 2 ? 1 : -1;
          leg(x, y, x - 1 + d, y + sr * 1.1, x - 2 + d, H - 1, 0.6, R2, 1); blob(x, y, sr * 1.15, sr, i % 2 ? R1 : ramp(mix(a.col, a.col2, 0.3)), 3 + i * 0.01, a.tex); }
        const hx = W * 0.9; blob(hx, by - H * 0.04, sr * 1.3, sr * 1.2, R1, 5); seg(hx + sr, by + sr * 0.4, W - 1, by + sr * 0.9 * ph, 0.6, 0.5, R3, 6);
        seg(hx, by - sr, hx + sr * 1.5, 1 + (f ? 1 : 0), 0.6, 0.5, R2, 6); eyes(hx + sr * 0.5, by - sr * 0.4, Math.max(0.8, U * 0.06), 6);
      } else if (P === 'fish' || P === 'ray') { // a lens body, forked tail, fins, gills and a toothy mouth
        const by = H * 0.5, bx = W * 0.52;
        const tf = W * 0.16; tri([[W * 0.2, by], [1, by - H * 0.38 + ph], [W * 0.06, by], [1, by + H * 0.38 - ph]], R2, 1);
        if (P === 'ray') { tri([[bx - W * 0.2, by], [bx + W * 0.05, 0], [bx + W * 0.25, by]], R2, 2); tri([[bx - W * 0.2, by], [bx + W * 0.05, H - 1], [bx + W * 0.25, by]], R2, 2); }
        else { tri([[bx - W * 0.15, by - H * 0.28], [bx - W * 0.02, 0 + (f ? 1 : 0)], [bx + W * 0.12, by - H * 0.3]], R2, 2); tri([[bx, by + H * 0.25], [bx - W * 0.08, H - 1], [bx + W * 0.06, by + H * 0.28]], R2, 2); }
        blob(bx, by, W * 0.34, H * (P === 'ray' ? 0.22 : 0.33), R1, 3, a.tex === 'none' ? 'scales' : a.tex);
        for (let i = 0; i < 3; i++) seg(bx + W * (0.12 + i * 0.03), by - H * 0.15, bx + W * (0.1 + i * 0.03), by + H * 0.12, 0.5, 0.5, R1.map((c) => mul(c, 0.7)), 5);
        seg(W * 0.8, by + H * 0.08, W - 1, by + H * 0.06, 0.6, 0.5, [[16, 12, 18], [16, 12, 18], [16, 12, 18], [16, 12, 18], [16, 12, 18]], 6);
        for (let x = W * 0.8; x < W - 1; x += 2) setPx(x, by + H * 0.05, [240, 236, 220], 7);
        eyes(W * 0.76, by - H * 0.1, Math.max(0.8, U * 0.1), 6);
      } else if (P === 'eel') { // a long wavy body with a fin along its back
        const n = Math.max(6, Math.round(W / 2)), by = H * 0.5;
        for (let i = 0; i < n; i++) { const k = i / n, x = 2 + k * (W - 6), y = by + Math.sin(k * 6 + f * 1.5) * H * 0.18, rr = H * 0.18 * (0.4 + 0.6 * Math.sin(k * Math.PI * 0.9 + 0.2));
          if (i % 2 === 0) setPx(x, y - rr - 1, R2[1], 2); blob(x, y, rr + 0.4, rr + 0.4, R1, 3 + k, a.tex); }
        const hy = by + Math.sin(6 + f * 1.5) * H * 0.18; blob(W - 4, hy, H * 0.22, H * 0.2, R1, 5); eyes(W - 3, hy - H * 0.06, Math.max(0.8, U * 0.08), 6); setPx(W - 1, hy + 1, [16, 12, 18], 7);
      } else if (P === 'squid' || P === 'jelly') { // a dome with wavy tentacles hanging below
        const top = P === 'squid' ? H * 0.3 : H * 0.25, n = P === 'squid' ? 6 : 5;
        for (let i = 0; i < n; i++) { const x0 = W * (0.22 + i * 0.56 / (n - 1)); let x = x0, y = top + H * 0.15; for (let j = 0; j < H * 0.55; j++) { const nx = x0 + Math.sin(j * 0.35 + i + f * 1.6) * W * 0.05; setPx(nx, y + j, j % 3 ? R2[2] : R2[1], 1); if (P === 'squid' && j < H * 0.3) setPx(nx + 1, y + j, R2[3], 1); } }
        if (P === 'squid') blob(W / 2, top, W * 0.3, H * 0.28, R1, 3, a.tex); else { for (let y = 0; y < top + H * 0.2; y++) for (let x = 0; x < W; x++) { const nx = (x - W / 2) / (W * 0.42), ny = (y - (top + H * 0.15)) / (H * 0.38); if (nx * nx + ny * ny <= 1 && y < top + H * 0.15) { const c = (nx * nx + ny * ny) > 0.7 ? R1[1] : R1[2]; setPx(x, y, c, 3); } } }
        eyes(W * 0.6, top + (P === 'squid' ? H * 0.05 : H * 0.02), Math.max(0.8, U * 0.07), 6);
      } else if (P === 'bat' || P === 'moth') { // a small body with big wings: bony fingers (bat) or patterned wings (moth)
        const bx = W / 2, by = H * 0.5, up = f ? -1 : 1;
        for (const s2 of [-1, 1]) { const tip = [bx + s2 * W * 0.48, by - up * H * 0.38], low = [bx + s2 * W * 0.35, by + H * (P === 'moth' ? 0.4 : 0.18)];
          tri([[bx, by - H * 0.1], tip, low, [bx, by + H * 0.15]], P === 'moth' ? R2 : R1, 2);
          if (P === 'bat') { seg(bx, by - H * 0.1, tip[0], tip[1], 0.6, 0.5, R1.map((c) => mul(c, 0.6)), 3); seg(bx, by - H * 0.05, low[0], low[1], 0.5, 0.5, R1.map((c) => mul(c, 0.6)), 3); }
          else { blob(bx + s2 * W * 0.24, by - up * H * 0.08, Math.max(1, W * 0.06), Math.max(1, H * 0.1), R3, 3, 'none'); } }
        blob(bx, by, Math.max(1.2, W * 0.08), H * 0.22, R1, 5, 'fur');
        if (P === 'bat') { tri([[bx - W * 0.06, by - H * 0.2], [bx - W * 0.04, by - H * 0.38], [bx - W * 0.01, by - H * 0.22]], R1, 6); tri([[bx + W * 0.01, by - H * 0.22], [bx + W * 0.04, by - H * 0.38], [bx + W * 0.06, by - H * 0.2]], R1, 6); }
        else { seg(bx - 1, by - H * 0.2, bx - W * 0.1, 1, 0.5, 0.5, R2, 6); seg(bx + 1, by - H * 0.2, bx + W * 0.1, 1, 0.5, 0.5, R2, 6); }
        eyes(bx + Math.max(1, W * 0.03), by - H * 0.08, Math.max(0.8, U * 0.06), 6);
      } else if (P === 'wisp') { // a small glowing mote: a bright core, a soft halo and a few flickering tendrils
        const cx = W * 0.55, cy = H * 0.45;
        for (let i = 0; i < 3; i++) { let x = cx, y = cy; for (let j = 0; j < H * 0.5; j++) { x += Math.sin(j * 0.8 + i * 2 + f * 2) * 0.6 - 0.35; y += 0.6; setPx(x, y, j % 2 ? R2[1] : R2[2], 1); } }
        blob(cx, cy, W * 0.3, H * 0.3, R2, 2, 'none'); blob(cx, cy, W * 0.18, H * 0.18, [[255, 255, 240], [255, 250, 220], a.eye, a.eye, a.eye], 3, 'none'); setPx(cx - 1, cy - 1, [255, 255, 255], 5);
      } else if (P === 'frog') { // a squat toad: wide mouth, bulging eyes, folded back legs
        const gy = H - 1, bx = W * 0.5, by = H * 0.6;
        for (const s2 of [-1, 1]) { leg(bx + s2 * W * 0.25, by + H * 0.1, bx + s2 * W * 0.4, by - H * (f ? 0.15 : 0.02), bx + s2 * W * 0.46, gy, Math.max(0.8, U * 0.08), R2, 1); seg(bx + s2 * W * 0.15, by + H * 0.15, bx + s2 * W * 0.18, gy, U * 0.05, U * 0.06, R1, 2); }
        blob(bx, by, W * 0.34, H * 0.3, R1, 3, a.tex === 'none' ? 'spots' : a.tex);
        for (const s2 of [-1, 1]) { blob(bx + s2 * W * 0.18, by - H * 0.3, Math.max(1, U * 0.13), Math.max(1, U * 0.13), R1, 5, 'none'); setPx(bx + s2 * W * 0.18 + 0.5, by - H * 0.32, a.eye, 7); setPx(bx + s2 * W * 0.18 + 0.5, by - H * 0.28, [16, 12, 18], 7); }
        for (let x = bx - W * 0.22; x < bx + W * 0.22; x++) setPx(x, by - H * 0.02, R1[4], 6);
      } else if (P === 'turtle') { // a domed shell with plates, stubby legs, a head poking out
        const gy = H - 1, by = H * 0.55;
        for (let i = 0; i < 2; i++) for (const s2 of [-1, 1]) { const lx = W * 0.5 + s2 * W * (0.12 + i * 0.16), d = (i + f) % 2 ? 1 : -1; seg(lx, by, lx + d, gy, U * 0.09, U * 0.09, R2, 1); }
        blob(W * 0.84, by - H * 0.08 + (f ? 1 : 0), W * 0.12, H * 0.16, R2, 2); eyes(W * 0.88, by - H * 0.14, Math.max(0.8, U * 0.05), 4);
        blob(W * 0.48, by - H * 0.05, W * 0.36, H * 0.36, R1, 3, 'plates'); for (let x = W * 0.15; x < W * 0.82; x++) setPx(x, by + H * 0.22, R3[2], 5);
      } else if (P === 'lizard') { // a long low body on four splayed legs, a long tail and a pointed head
        const gy = H - 1, by = H * 0.55;
        seg(W * 0.3, by, 1, by + (f ? -1 : 1) * H * 0.12, U * 0.14, U * 0.05, R1, 2);
        for (let i = 0; i < 2; i++) for (const s2 of [-1, 1]) { const lx = W * (0.4 + i * 0.25), d = (i + f + (s2 > 0 ? 1 : 0)) % 2 ? 1.5 : -1.5; leg(lx, by, lx + d * 2, by - H * 0.1 * s2, lx + d * 3, gy, Math.max(0.7, U * 0.07), s2 < 0 ? R2 : R1, s2 < 0 ? 1 : 6); }
        blob(W * 0.52, by, W * 0.24, H * 0.2, R1, 3, a.tex === 'none' ? 'stripes' : a.tex); blob(W * 0.84, by - H * 0.06, W * 0.12, H * 0.15, R1, 5);
        if (a.spikes) for (let i = 0; i < 5; i++) setPx(W * (0.35 + i * 0.08), by - H * 0.22, R3[1], 6);
        eyes(W * 0.88, by - H * 0.12, Math.max(0.8, U * 0.06), 6); setPx(W - 1, by - H * 0.02, [200, 60, 80], 7);
      } else if (P === 'scorpion') { // a flat body, two pincers in front and a curled stinger tail
        const gy = H - 1, by = H * 0.66;
        for (let i = 0; i < 4; i++) { const lx = W * (0.3 + i * 0.1), d = (i + f) % 2 ? 1 : -1; leg(lx, by, lx + d, by + H * 0.12, lx + d * 2, gy, 0.6, R2, 1); }
        for (let i = 0; i < 5; i++) { const t2 = i / 4, x = W * (0.25 - t2 * 0.12), y = by - H * (0.1 + t2 * 0.5) + (f ? 1 : 0); blob(x + t2 * t2 * W * 0.2, y, U * 0.1 * (1 - t2 * 0.4), U * 0.1 * (1 - t2 * 0.4), R1, 2 + i * 0.1, 'plates'); }
        tri([[W * 0.3, H * 0.1], [W * 0.38, H * 0.02], [W * 0.34, H * 0.2]], R3, 4);
        blob(W * 0.5, by, W * 0.26, H * 0.16, R1, 3, 'plates');
        for (const s2 of [-1, 1]) { const cx = W * 0.86, cy = by - H * 0.08 + s2 * H * 0.12; seg(W * 0.7, by, cx, cy, U * 0.06, U * 0.07, R1, 4); blob(cx + W * 0.04, cy, W * 0.06, H * 0.09, R2, 5); }
        eyes(W * 0.72, by - H * 0.1, Math.max(0.8, U * 0.04), 6);
      } else if (P === 'angler') { // the original lurker's cousin: a big head, a glowing lure on a stalk, a mouth full of teeth
        const by = H * 0.58;
        tri([[W * 0.25, by], [1, by - H * 0.3 + ph], [1, by + H * 0.3 - ph]], R2, 1);
        blob(W * 0.5, by, W * 0.32, H * 0.36, R1, 3, a.tex === 'none' ? 'spots' : a.tex);
        seg(W * 0.62, by - H * 0.32, W * 0.82, H * 0.06, 0.6, 0.6, R2, 4); blob(W * 0.86, H * 0.08 + (f ? 1 : 0), Math.max(1, U * 0.08), Math.max(1, U * 0.08), [[255, 255, 220], [255, 250, 180], a.eye, mul(a.eye, 0.8), mul(a.eye, 0.6)], 5, 'none');
        for (let x = W * 0.66; x < W * 0.84; x++) { setPx(x, by + H * 0.1, [16, 12, 18], 6); if (Math.round(x) % 2) { setPx(x, by + H * 0.04, [240, 236, 220], 7); setPx(x, by + H * 0.16, [240, 236, 220], 7); } }
        eyes(W * 0.64, by - H * 0.16, Math.max(0.8, U * 0.07), 6);
      } else if (P === 'seahorse') { // an upright curled body, a long snout and a curled tail
        for (let i = 0; i < 7; i++) { const t2 = i / 6, x = W * (0.45 + Math.sin(t2 * 3.2) * 0.15), y = H * (0.18 + t2 * 0.68); blob(x, y, W * 0.2 * (1 - t2 * 0.5), H * 0.07, R1, 3 + i * 0.01, a.tex === 'none' ? 'plates' : a.tex); }
        for (let t2 = 0; t2 < 5; t2 += 0.3) setPx(W * 0.42 + Math.cos(t2) * W * 0.1 * (1 - t2 / 6), H * 0.88 + Math.sin(t2) * H * 0.06, R1[3], 4);
        blob(W * 0.6, H * 0.15, W * 0.2, H * 0.11, R1, 5); seg(W * 0.7, H * 0.17, W - 1, H * 0.2, U * 0.07, U * 0.05, R1, 5);
        tri([[W * 0.25, H * 0.35], [1, H * 0.42 + ph], [W * 0.25, H * 0.5]], R2, 2); eyes(W * 0.64, H * 0.12, Math.max(0.8, U * 0.08), 6);
      } else if (P === 'urchin') { // a round ball of long spines on tiny feet
        const bx = W / 2, by = H * 0.55, rr = Math.min(W, H) * 0.28;
        for (let i = 0; i < 14; i++) { const an = i / 14 * Math.PI * 2 + (f ? 0.1 : 0); seg(bx, by, bx + Math.cos(an) * rr * 1.8, by + Math.sin(an) * rr * 1.6, 0.6, 0.5, i % 2 ? R2 : R3, 1); }
        blob(bx, by, rr, rr, R1, 3, a.tex); eyes(bx + rr * 0.3, by - rr * 0.2, Math.max(0.8, U * 0.07), 6);
      } else if (P === 'shroom') { // a walking mushroom: a spotted cap on a stalk, little legs
        const gy = H - 1;
        for (const s2 of [-1, 1]) { const d = f ? s2 : -s2; seg(W / 2 + s2 * W * 0.1, H * 0.75, W / 2 + s2 * W * 0.14 + d, gy, U * 0.06, U * 0.07, R2, 1); }
        blob(W / 2, H * 0.62, W * 0.16, H * 0.2, ramp(mix(a.col2, [240, 230, 210], 0.6)), 2, 'none');
        blob(W / 2, H * 0.32, W * 0.44, H * 0.26, R1, 3, 'spots'); for (let i = 0; i < 5; i++) blob(W * (0.25 + i * 0.12), H * (0.22 + (i % 2) * 0.1), Math.max(0.8, U * 0.05), Math.max(0.8, U * 0.05), R3, 4, 'none');
        eyes(W * 0.56, H * 0.6, Math.max(0.8, U * 0.05), 6);
      } else if (P === 'bird') { // a round bird with a hooked beak, flapping wings and claws
        const bx = W * 0.48, by = H * 0.5, up = f ? -1 : 1;
        for (const s2 of [-1, 1]) tri([[bx - W * 0.1, by - H * 0.05], [bx - W * 0.45, by - up * H * 0.35 + s2 * H * 0.05], [bx + W * 0.05, by + H * 0.05]], s2 < 0 ? R2 : R1, s2 < 0 ? 1 : 5);
        blob(bx, by, W * 0.22, H * 0.24, R1, 3, 'fur'); blob(bx + W * 0.2, by - H * 0.16, W * 0.12, H * 0.14, R1, 4);
        tri([[bx + W * 0.3, by - H * 0.2], [W - 1, by - H * 0.1], [bx + W * 0.3, by - H * 0.05]], R3, 5);
        seg(bx, by + H * 0.22, bx - 1, H - 1, 0.6, 0.6, R3, 2); seg(bx + W * 0.06, by + H * 0.22, bx + W * 0.08, H - 1, 0.6, 0.6, R3, 2);
        eyes(bx + W * 0.24, by - H * 0.2, Math.max(0.8, U * 0.06), 6);
      } else if (P === 'eye') { // a floating eye (Caleb 2026-12-12): a veined eyeball, a heavy lid, trailing nerve tendrils
        const cx = W * 0.5, cy = H * 0.42, rr = Math.min(W, H) * 0.36;
        for (let i = 0; i < 4; i++) { let x = cx + (i - 1.5) * rr * 0.35, y = cy + rr * 0.8; for (let j = 0; j < H * 0.45; j++) { x += Math.sin(j * 0.5 + i * 1.7 + f * 1.8) * 0.5; y += 0.7; setPx(x, y, j % 3 ? R2[2] : R2[3], 1); } }
        blob(cx, cy, rr, rr, ramp(mix([228, 220, 206], a.col, 0.25)), 3, 'none');
        for (let i = 0; i < 6; i++) { let x = cx + Math.cos(i * 1.1) * rr * 0.95, y = cy + Math.sin(i * 1.1) * rr * 0.95; for (let j = 0; j < rr * 0.5; j++) { x += (cx - x) * 0.12 + Math.sin(j + i) * 0.4; y += (cy - y) * 0.12; setPx(x, y, [170, 50, 50], 4.5); } }
        const lx = cx + rr * 0.25, irisR = Math.max(1, rr * 0.42);
        blob(lx, cy, irisR, irisR, [a.eye, a.eye, mul(a.eye, 0.85), mul(a.eye, 0.65), mul(a.eye, 0.45)], 5, 'none'); blob(lx + 0.4, cy, Math.max(0.8, irisR * 0.45), Math.max(0.8, irisR * 0.7), [[14, 10, 14], [14, 10, 14], [14, 10, 14], [14, 10, 14], [14, 10, 14]], 6, 'none'); setPx(lx - irisR * 0.4, cy - irisR * 0.5, [255, 255, 255], 7);
        for (let x = cx - rr; x <= cx + rr; x++) { const k = (x - cx) / rr, top = cy - Math.sqrt(Math.max(0, 1 - k * k)) * rr; for (let y = top; y < top + rr * (f ? 0.35 : 0.28); y++) setPx(x, y, (y - top) < 1 ? R1[1] : R1[3], 8); }
      } else if (P === 'drake') { // a winged lizard (Caleb 2026-12-12): long neck and tail, bat wings, horns, clawed feet
        const by = H * 0.55, bx = W * 0.45, up = f ? -1 : 1;
        tri([[bx - W * 0.05, by - H * 0.1], [bx - W * 0.25, by - up * H * 0.5], [bx + W * 0.15, by - up * H * 0.42], [bx + W * 0.12, by - H * 0.08]], R2, 1);
        seg(bx - W * 0.05, by - H * 0.1, bx - W * 0.25, by - up * H * 0.5, 0.6, 0.5, R1.map((c) => mul(c, 0.6)), 1.5);
        seg(bx - W * 0.15, by, 1, by - H * 0.1 + (f ? 1 : -1) * H * 0.08, U * 0.12, U * 0.04, R1, 2); tri([[2, by - H * 0.2], [0, by - H * 0.05], [5, by - H * 0.05]], R3, 2.5);
        for (const s2 of [0, 1]) seg(bx + W * (s2 ? 0.1 : -0.06), by + H * 0.12, bx + W * (s2 ? 0.12 : -0.04) + (f ? 1 : -1), H - 2, Math.max(0.6, U * 0.06), Math.max(0.6, U * 0.04), s2 ? R1 : R2, s2 ? 5 : 1);
        blob(bx, by, W * 0.2, H * 0.17, R1, 3, a.tex === 'none' ? 'scales' : a.tex);
        for (let x = bx - W * 0.16; x < bx + W * 0.18; x++) setPx(x, by + H * 0.1, R3[1], 3.5);
        seg(bx + W * 0.15, by - H * 0.05, W * 0.8, by - H * 0.3, U * 0.1, U * 0.08, R1, 4); blob(W * 0.86, by - H * 0.32, W * 0.08, H * 0.1, R1, 5); tri([[W * 0.9, by - H * 0.36], [W - 1, by - H * 0.3], [W * 0.9, by - H * 0.24]], R1, 5);
        seg(W * 0.82, by - H * 0.4, W * 0.74, by - H * 0.56, 0.7, 0.5, R3, 6);
        tri([[bx + W * 0.05, by - H * 0.1], [bx + W * 0.3, by - up * H * 0.45], [bx + W * 0.4, by - up * H * 0.3], [bx + W * 0.2, by - H * 0.05]], R1, 7);
        seg(bx + W * 0.05, by - H * 0.1, bx + W * 0.3, by - up * H * 0.45, 0.6, 0.5, R1.map((c) => mul(c, 0.6)), 7.5);
        eyes(W * 0.88, by - H * 0.36, Math.max(0.8, U * 0.05), 6);
      } else if (P === 'wraith') { // a ghostly wraith (Caleb 2026-12-12): a hood, a tattered trailing cloak, thin arms, two eyes burning in the dark
        const cx = W * 0.5;
        for (let y = Math.floor(H * 0.2); y < H; y++) { const k = (y - H * 0.2) / (H * 0.8), half = W * (0.22 + k * 0.2); for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x++) {
          const tear = y > H * 0.78 && hsh(Math.floor(x / 2), f) * H * 0.22 < y - H * 0.78; if (tear) continue;
          const sx = (x - cx) / half, t2 = sx < -0.55 ? 1 : sx < 0.4 ? 2 : 3; setPx(x + Math.sin(y * 0.3 + f * 2) * k * 1.5, y, R1[Math.min(4, t2 + (y % 5 === 0 ? 1 : 0))], 2); } }
        blob(cx, H * 0.2, W * 0.26, H * 0.18, R1, 3, 'none'); blob(cx + W * 0.04, H * 0.23, W * 0.16, H * 0.12, [[10, 8, 14], [10, 8, 14], [14, 10, 18], [10, 8, 14], [6, 4, 8]], 4, 'none');
        for (const s2 of [-1, 1]) setPx(cx + W * 0.04 + s2 * Math.max(1, W * 0.07), H * 0.22, a.eye, 6);
        for (const s2 of [-1, 1]) seg(cx + s2 * W * 0.2, H * 0.38, cx + s2 * W * 0.42, H * (0.5 + (f ? 0.05 : -0.04)), 0.6, 0.5, R2, 5);
      } else { // spider: a round body, a small head and eight long jointed legs
        const bx = W * 0.45, by = H * 0.45;
        for (let i = 0; i < 4; i++) for (const s2 of [-1, 1]) { const d = (i + f) % 2 ? 1 : -1, ax = bx + s2 * W * 0.04 * i; leg(ax, by, ax + s2 * W * (0.18 + i * 0.05), by - H * 0.3 + d, ax + s2 * W * (0.28 + i * 0.06), H - 1, Math.max(0.6, U * 0.04), R2, 1); }
        blob(bx - W * 0.1, by, W * 0.22, H * 0.28, R1, 3, a.tex); blob(bx + W * 0.16, by + H * 0.04, W * 0.11, H * 0.16, R1, 4);
        eyes(bx + W * 0.2, by - H * 0.02, Math.max(0.8, U * 0.05), 6);
        if (a.spikes) for (let i = 0; i < 3; i++) setPx(bx - W * 0.2 + i * W * 0.08, by - H * 0.28, R3[1], 6);
      }
      // spikes along the back for the plans that don't place their own
      if (a.spikes && ['insect', 'fish', 'eel', 'golem', 'snail', 'centipede'].includes(P)) for (let i = 0; i < 4; i++) { const x = W * (0.25 + i * 0.12); for (let y = 0; y < H; y++) if (buf[(y * W + Math.round(x)) * 4 + 3]) { setPx(x, y - 1, R3[1]); setPx(x, y - 2, R3[2]); break; } }
      // glowing spots for creatures of the deep
      if (a.glow) for (let i = 0; i < 4; i++) { const x = Math.floor(hsh(i, 3) * W), y = Math.floor(hsh(3, i) * H), j = (y * W + x) * 4; if (buf[j + 3]) setPx(x, y, mix(a.eye, [255, 255, 255], 0.4)); }
      if (a.mini) miniExtras(buf, W, H, a, R1, R3, setPx, f);
      const c = mk(W, H); c.ctx.putImageData(new ImageData(buf, W, H), 0, 0);
      A.outline(c, hexOf(mul(a.col, 0.22)));
      if (S > 1) { const big = mk(a0.w, a0.h); big.ctx.imageSmoothingEnabled = false; big.ctx.drawImage(c, 0, 0, W, H, 0, 0, a0.w, a0.h); out.push(big); } else out.push(c);
    }
    return out;
  };

  // ---------------- how the made-up creatures move and fight (Caleb 2026-12-12) ----------------
  //  * Each one notices you from its own distance (4 to 16 blocks) and chases you; it gives up if you get far enough away.
  //    Harmless ones run from you instead.
  //  * Attacks by size: small ones have one attack they repeat, medium ones two close attacks, big ones a spit and a close one
  //    (some small and medium ones spit too). Bite (up close), pounce (a leap or dash at you), spit (a glob that flies at you).
  //    Some attacks poison you or set you burning.
  //  * Every attack has a wind-up you can see: the creature crouches and flashes red first.
  const TS = RW.TILE || 16, ec = E.center, W0 = () => RW.world;
  const globs = [];
  const lerp = (a, b, k) => a + (b - a) * Math.min(1, k);
  function hitPlayer(e, sp, at) {
    const pc = P.center(), c = ec(e), dir = Math.sign(pc.x - c.x) || 1;
    const before = P.hp; P.hurt(Math.max(1, Math.round(sp.dmg * at.mul)), dir, e.sp);
    if (P.hp < before) addFx(at.fx);
  }
  function addFx(fx) {
    if (fx === 'poison') { P.poisonT = Math.max(P.poisonT || 0, 4); RW.ui && RW.ui.toast && RW.ui.toast('Poisoned!'); }
    else if (fx === 'burn') { P.v4burnT = Math.max(P.v4burnT || 0, 3.5); }
  }
  const near = (e, pad) => { const o = { x: e.x - pad, y: e.y - pad, w: e.w + pad * 2, h: e.h + pad * 2 }; return E.overlap(o, P); };
  function canUse(e, sp, at, d, dx, dy) {
    if (at.t === 'stomp') return d < 7 * TS;
    if (at.t === 'bite') return near(e, 6);
    if (at.t === 'lunge') return d < 6 * TS + e.w / 2 && (sp.art.mode !== 'walker' && sp.art.mode !== 'climber' || (e.ground && Math.abs(dy) < 3 * TS)) && !near(e, 2);
    return d > 2.5 * TS && d < Math.min(sp.ai.aggro, 14) * TS;
  }
  function release(e, sp, at) {
    if (at.t === 'roar') return;
    const pc = P.center(), c = ec(e), dx = pc.x - c.x, dy = pc.y - c.y, d = Math.hypot(dx, dy) || 1, mode = sp.art.mode;
    e.face = Math.sign(dx) || e.face;
    if (at.t === 'stomp') {   // (mini-bosses) a shockwave along the ground: hurts and throws you back within 5 blocks
      e.snapT = 0.3; RW.fx.shake && RW.fx.shake(9, 0.5); RW.audio && RW.audio.sfx('roar');
      for (let k = 0; k < 28; k++) { const a2 = k / 28 * Math.PI * 2; RW.fx.spawn({ x: c.x + Math.cos(a2) * 10, y: c.y + e.h * 0.3, vx: Math.cos(a2) * 260, vy: Math.sin(a2) * 60 - 40, life: 0.5, color: '#d8c8a0', size: 1 }); }
      if (d < 5 * TS) { hitPlayer(e, sp, at); P.vx += Math.sign(dx || 1) * 380; P.vy -= 220; }
    } else if (at.t === 'bite') { e.snapT = 0.16; if (near(e, 8)) hitPlayer(e, sp, at); RW.audio && RW.audio.sfx('swing'); }
    else if (at.t === 'lunge') {
      e.lungeT = 0.55; e.lungeHit = false; e.lungeAt = at;
      const v = Math.max(230, sp.speed * 3.2);
      if (mode === 'walker' || mode === 'climber') { e.vx = Math.sign(dx) * v; e.vy = -200 - Math.min(160, Math.max(0, -dy) * 2); }
      else { e.vx = dx / d * v; e.vy = dy / d * v; }
      RW.audio && RW.audio.sfx('roar');
    } else {
      const mx = c.x + e.face * e.w * 0.4, my = c.y - e.h * 0.1, spd = 190, grav = mode === 'walker' || mode === 'climber' ? 320 : 0;
      const t = Math.hypot(pc.x - mx, pc.y - my) / spd;
      const r = sp.ai.cls === 'b' ? 4 : sp.ai.cls === 'm' ? 3 : 2;
      globs.push({ x: mx, y: my, vx: (pc.x - mx) / t, vy: (pc.y - my) / t - 0.5 * grav * t, grav, life: 3, dmg: Math.max(1, Math.round(sp.dmg * at.mul)), fx: at.fx, r,
        col: at.fx === 'poison' ? [140, 230, 90] : at.fx === 'burn' ? [255, 150, 60] : mix(sp.art.col2, [255, 255, 255], 0.2) });
      RW.audio && RW.audio.sfx('swing');
    }
  }
  E.behaviors.v4beast = function (e, dt, sp) {
    const ai = sp.ai || { calm: true, aggro: 6, attacks: [] }, mode = sp.art.mode, W = W0();
    e.customDraw = true; e.harmless = true; // it only hurts you with its attacks
    const pc = P.center(), c = ec(e), dx = pc.x - c.x, dy = pc.y - c.y, d = Math.hypot(dx, dy);
    const R = ai.aggro * TS * (e.provoked ? 1.6 : 1);
    if (ai.calm) e.st = !P.dead && (d < 5 * TS || (e.hitT > -2 && e.provoked)) ? 'flee' : 'wander';
    else if (P.dead) e.st = 'wander';
    else if (d < R) { if (ai.mini && !e.roared) { e.roared = 1; RW.audio && RW.audio.sfx('roar'); RW.fx.shake && RW.fx.shake(7, 0.6); RW.fx.text(c.x, e.y - 8, 'ROAR!', '#ffd890', true); e.wind = { at: { t: 'roar', mul: 0 }, t: 0.6, T: 0.6 }; } e.st = 'chase'; }
    else if (e.st === 'chase' && d > R * 1.5) e.st = 'wander';
    else if (!e.st) e.st = 'wander';
    // attacks
    if (!e.cds) e.cds = ai.attacks.map(() => 0.6 + Math.random());
    // (mini-bosses) faster at half health; calls two smaller creatures of its layer at 2/3 and 1/3 health
    if (ai.mini) { if (!e.enraged && e.hp < e.maxhp / 2) { e.enraged = 1; RW.fx.text(c.x, e.y - 8, 'ENRAGED', '#ff6a4a', true); RW.audio && RW.audio.sfx('roar'); }
      [0.66, 0.33].forEach((th, i) => { if (e.hp < e.maxhp * th && !(e.called & (1 << i))) { e.called = (e.called || 0) | (1 << i); const li = (e.sp.match(/^v4b_mini_(\d)/) || [])[1];
        const helpers = Object.values(RW.SPECIES).filter((s2) => s2.id.startsWith('v4b_' + li + '_') && s2.ai && !s2.ai.calm && s2.art.w * s2.art.h < 900);
        for (let k = 0; k < 2 && helpers.length; k++) { const h = helpers[Math.floor(Math.random() * helpers.length)], ne = E.spawnEnemy(h.id, c.x + (k ? 30 : -30), c.y - 10); if (ne) { ne.provoked = true; RW.fx.burst(c.x + (k ? 30 : -30), c.y - 10, ['#ffffff', '#c8b8ff'], 10, 80); } }
        RW.fx.text(c.x, e.y - 8, 'calls for help!', '#c8b8ff'); } }); }
    const cdK = e.enraged ? 1.5 : 1;
    e.cds = e.cds.map((v) => v - dt * cdK); e.snapT = (e.snapT || 0) - dt;
    if (e.wind) { e.wind.t -= dt; if (e.wind.t <= 0) { const at = e.wind.at; e.wind = null; release(e, sp, at); } }
    else if (e.st === 'chase' && !(e.lungeT > 0) && (mode !== 'climber' || e.v4drop)) {
      for (let i = 0; i < ai.attacks.length; i++) { const at = ai.attacks[i]; if (e.cds[i] <= 0 && canUse(e, sp, at, d, dx, dy)) { e.wind = { at, t: at.wind, T: at.wind }; e.cds[i] = at.cd + at.wind; e.face = Math.sign(dx) || e.face; break; } }
    }
    if (e.lungeT > 0) { e.lungeT -= dt; if (!e.lungeHit && near(e, 2)) { e.lungeHit = true; hitPlayer(e, sp, e.lungeAt); } }
    // where it wants to go
    let tx = 0, ty = 0, spd = sp.speed * (e.enraged ? 1.5 : 1);
    if (e.st === 'chase') { tx = dx; ty = mode === 'flyer' ? dy - TS * 1.2 : dy; }
    else if (e.st === 'flee') { tx = -dx; ty = -dy; spd *= 1.4; }
    else { e.wt = (e.wt || 0) - dt; if (e.wt <= 0) { e.wt = 1.5 + Math.random() * 2.5; e.wa = Math.random() * 6.28; e.wd = Math.random() < 0.35 ? 0 : Math.random() < 0.5 ? -1 : 1; } tx = e.wd * 60; ty = mode === 'walker' ? 0 : Math.sin(e.wa) * 30 * (e.wd ? 1 : 0.3); spd *= 0.5; }
    const busy = e.wind || e.lungeT > 0;
    if (mode === 'climber' && !e.v4drop) {
      // clinging to the ceiling, then dropping on you
      e.vy = -120; const r = E.move(e, dt);
      if (W.solid(Math.floor(c.x / TS), Math.floor((e.y - 2) / TS))) { e.vx = lerp(e.vx, (e.st === 'wander' ? e.wd : Math.sign(tx) || 0) * spd * 0.5, dt * 5); if (r.wallL || r.wallR) e.wd = -(e.wd || 1); } else e.vx *= 0.9;
      if (!ai.calm && e.st === 'chase' && Math.abs(dx) < TS * 1.5 && dy > 0) { e.v4drop = true; e.vy = 60; e.vx = 0; RW.audio && RW.audio.sfx('roar'); }
      e.flip = true;
    } else if (mode === 'walker' || mode === 'climber') {
      e.flip = false;
      const wet = W.isWaterAt(c.x, c.y), dir = Math.abs(tx) < 4 ? 0 : Math.sign(tx);
      if (busy) { if (e.wind) e.vx *= Math.pow(0.02, dt); }
      else e.vx = lerp(e.vx, dir * spd * (wet ? 0.5 : 1), dt * 6);
      e.vy += (wet ? 250 : 900) * dt; if (wet) e.vy = Math.min(e.vy, 90);
      const r = E.move(e, dt, { step: true, grounded: e.ground }); e.ground = r.ground;
      if (r.ground && e.lungeT > 0 && e.lungeT < 0.4) e.lungeT = 0;
      if (e.ground && dir && !busy && (r.wallL || r.wallR)) { e.vy = -300; if (e.st === 'wander') e.wd = -e.wd; }
      if (sp.hops && e.ground && dir && !busy) e.vy = -170;
    } else if (mode === 'swimmer') {
      const wet = W.isWaterAt(c.x, c.y);
      if (wet) {
        e.dryT = 0; const m = Math.hypot(tx, ty) || 1;
        if (!(e.lungeT > 0)) { const k = e.wind ? 0.1 : 1; e.vx = lerp(e.vx, tx / m * spd * k, dt * 2.5); e.vy = lerp(e.vy, ty / m * spd * k, dt * 2.5); }
        if (!W.isWaterAt(c.x + e.vx * 0.15, c.y + e.vy * 0.15)) { e.vy = Math.abs(e.vy) * 0.5 + 10; e.vx *= -0.3; }
        if (Math.random() < dt * 0.6) RW.fx.spawn({ x: c.x, y: c.y - 3, vy: -20, life: 1, color: '#bfeaff', kind: 'bubble', add: true, size: 0 });
      } else { e.vy += 700 * dt; e.dryT = (e.dryT || 0) + dt; if (Math.random() < dt * 2) { e.vy = -160; e.vx = RW.rand(-60, 60); } if (e.dryT > 5) E.damage(e, 2, 0, 0); }
      E.move(e, dt);
    } else { // flyer
      const m = Math.hypot(tx, ty) || 1, bob = Math.sin(e.t * 3 + e.x * 0.01) * 30;
      if (!(e.lungeT > 0)) { const k = e.wind ? 0.1 : 1; e.vx = lerp(e.vx, tx / m * spd * k, dt * 2.2); e.vy = lerp(e.vy, ty / m * spd * k + bob, dt * 2.2); }
      const r = E.move(e, dt); if ((r.wallL || r.wallR) && e.st === 'wander') e.wd = -e.wd; if (r.ceil || r.ground) e.vy *= -0.5;
    }
    if (!e.wind && !(e.lungeT > 0) && Math.abs(e.vx) > 4) e.face = Math.sign(e.vx);
    // animation clock: faster when moving
    const mv = Math.abs(e.vx) + Math.abs(e.vy);
    e.moving = mode === 'swimmer' || mode === 'flyer' || mv > 14;
    e.ac = (e.ac || 0) + dt * (e.moving ? 5 + Math.min(8, mv / 25) : 0);
  };

  // enemy globs, and burning on the player
  { const b = E.updateEnemies; E.updateEnemies = function (dt) {
    const r = b.apply(this, arguments), W = W0();
    for (let i = globs.length - 1; i >= 0; i--) { const s = globs[i];
      s.life -= dt; s.vy += s.grav * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      if (Math.random() < dt * 20) RW.fx.spawn({ x: s.x, y: s.y, vy: 0, life: 0.3, color: hexOf(s.col), add: !!s.fx });
      let gone = s.life <= 0 || W.solid(Math.floor(s.x / TS), Math.floor(s.y / TS));
      if (!gone && !P.dead && E.overlap({ x: s.x - s.r, y: s.y - s.r, w: s.r * 2, h: s.r * 2 }, P)) { const before = P.hp; P.hurt(s.dmg, Math.sign(s.vx) || 1, 'v4glob'); if (P.hp < before) addFx(s.fx); gone = true; }
      if (gone) { RW.fx.burst(s.x, s.y, [hexOf(s.col), hexOf(mul(s.col, 0.6))], 7, 70, { grav: 300 }); globs.splice(i, 1); }
    }
    if (P.dead) P.v4burnT = 0;
    if (P.v4burnT > 0) { P.v4burnT -= dt; const pc = P.center();
      if (Math.random() < dt * 14) RW.fx.spawn({ x: pc.x + RW.rand(-6, 6), y: pc.y + RW.rand(-8, 8), vy: -40, life: 0.5, color: '#ff9a3a', add: true, kind: 'ember' });
      if ((P.v4burnTick = (P.v4burnTick || 0) - dt) <= 0) { P.v4burnTick = 0.5; P.hp -= 3; RW.fx.text(pc.x, P.y - 4, '-3', '#ffa040'); if (P.hp <= 0) P.die(); } }
    return r; }; }

  // ---------------- drawing them: a 4-step walk / swim / flap, breathing, wind-up crouch, lunge stretch, hurt squash ----------------
  // tinted copies are made once per frame picture and kept, not made fresh every frame (less memory churn)
  const tintCache = new WeakMap(), tinted = (cv, col, a) => { let m = tintCache.get(cv); if (!m) tintCache.set(cv, (m = {})); return m[col] || (m[col] = A.tint(cv, col, a)); };
  function drawBeast(g, e, ox, oy) {
    const sp = RW.SPECIES[e.sp]; if (!sp) return;
    const fs = A.species(e.sp), face = e.face > 0 ? 0 : 1, S = beastPix(sp.art.w * sp.art.h, sp.art.mini);
    let f = 0, sx = 1, sy = 1, bob = 0, shake = 0, lean = 0, tint = null;
    if (e.moving) { const st = Math.floor(e.ac) % 4; f = st < 2 ? 0 : 1; bob = st % 2 ? -S : 0; if (sp.art.mode === 'flyer') bob = st % 2 ? -S : S; }
    else { f = 0; if (Math.sin(e.t * 2.4 + e.x) > 0.2) sy = 1 + S / Math.max(8, fs[0][0].height); } // breathing: 1 pixel taller
    if (e.wind) { const k = 1 - e.wind.t / e.wind.T; sx = 1 + 0.14 * k; sy = 1 - 0.14 * k; shake = Math.round(Math.sin(e.t * 60) * k * 1.5); if (Math.sin(e.t * 35) > 0) tint = '#ff3a2a'; f = 0; }
    else if (e.lungeT > 0) { sx = 1.16; sy = 0.88; f = 1; }
    else if (e.snapT > 0) { sx = 1.12; sy = 0.92; lean = 3 * e.face; f = 1; }
    if (e.hitT > 0) { const k = e.hitT / 0.15; sx *= 1 + 0.2 * k; sy *= 1 - 0.2 * k; }
    const fr0 = fs[f % fs.length][face];
    const fr = e.hitT > 0 ? tinted(fr0, '#ffffff', 0.8) : tint ? tinted(fr0, tint, 0.45) : e.poison > 0 ? tinted(fr0, '#8be04a', 0.3) : fr0;
    const w = Math.round(fr.width * sx), h = Math.round(fr.height * sy);
    const mid = sp.art.mode === 'swimmer' || sp.art.mode === 'flyer';
    const dx = Math.round(e.x + ox + e.w / 2 - w / 2 + shake + lean);
    const dy = e.flip ? Math.round(e.y + oy) : mid ? Math.round(e.y + oy + e.h / 2 - h / 2 + bob) : Math.round(e.y + oy + e.h - h + bob);
    if (sp.ai && sp.ai.mini) {   // a faint glowing aura round a mini-boss (red pulsing when it's enraged)
      const ex = e.x + ox + e.w / 2, ey = e.y + oy + e.h / 2, rr = Math.max(e.w, e.h) * 0.75, ac = e.enraged ? [255, 80, 60] : sp.art.eye || [200, 160, 255], pa = 0.3 + 0.1 * Math.sin(e.t * (e.enraged ? 8 : 2.5));   /* (Caleb 2026-12-17) brighter, and it lights the water round it */
      RW.fx.light && RW.fx.light(e.x + e.w / 2, e.y + e.h / 2, ac[0] / 400, ac[1] / 400, ac[2] / 400);
      const gr = g.createRadialGradient(ex, ey, rr * 0.2, ex, ey, rr); gr.addColorStop(0, 'rgba(' + ac.join(',') + ',' + pa.toFixed(3) + ')'); gr.addColorStop(1, 'rgba(' + ac.join(',') + ',0)');
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(ex - rr, ey - rr, rr * 2, rr * 2); g.restore(); }
    g.imageSmoothingEnabled = false;
    if (e.alpha != null) g.globalAlpha = e.alpha;
    if (e.flip) { g.save(); g.translate(dx, dy + h); g.scale(1, -1); g.drawImage(fr, 0, 0, w, h); g.restore(); } else g.drawImage(fr, dx, dy, w, h);
    g.globalAlpha = 1;
    if (e.showBar > 0 && e.hp < e.maxhp) { g.fillStyle = '#0c0a10'; g.fillRect(e.x + ox, e.y + oy - 6, e.w, 3); g.fillStyle = '#e0525a'; g.fillRect(e.x + ox, e.y + oy - 6, e.w * Math.max(0, e.hp / e.maxhp), 3); }
  }
  { const b = E.draw; E.draw = function (g, cam, time) {
    const r = b.apply(this, arguments), ox = -Math.round(cam.x), oy = -Math.round(cam.y);
    E.enemies.forEach((e) => { if (/^v4b_/.test(e.sp || '') && !e.dead) drawBeast(g, e, ox, oy); });
    globs.forEach((s) => { const x = Math.round(s.x + ox), y = Math.round(s.y + oy), r2 = s.r;
      g.fillStyle = hexOf(mul(s.col, 0.35)); g.fillRect(x - r2, y - r2 + 1, r2 * 2, r2 * 2 - 2); g.fillRect(x - r2 + 1, y - r2, r2 * 2 - 2, r2 * 2);
      g.fillStyle = hexOf(s.col); g.fillRect(x - r2 + 1, y - r2 + 1, r2 * 2 - 2, r2 * 2 - 2);
      g.fillStyle = '#ffffff'; g.fillRect(x - r2 + 1, y - r2 + 1, 1, 1);
      if (s.fx) RW.fx.light(s.x, s.y, s.col[0] / 255, s.col[1] / 255, s.col[2] / 255); });
    return r; }; }
  RW.v4beasts.globs = globs;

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

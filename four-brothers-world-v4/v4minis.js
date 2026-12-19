// © 2026 Isaac Flake. All Rights Reserved.
// v4minis (Caleb 2026-12-17): mini-boss lairs and arenas in big worlds.
//  * Worlds made from now on (v4_arena@w) get arenas instead of lairs: see 'arenas' below.
//  * Every deep layer (Coral down to the Hollow Dark) gets two small lairs: a round flooded cave with a ring of dark rock
//    and a chest on its floor. Each lair is guarded by a mini-boss: a great, tougher copy of one of that layer's
//    made-up creatures (about 2.4x bigger, the same health, more damage, notices you from far away, uses all three attacks).
//  * Beat it and it stays beaten in that world (it drops its layer's charm and gems; the chest is yours).
//  * Only big worlds (RW.v4bigOn) get lairs; older worlds stay as they were.
(function (RW) {
  'use strict';
  const F = RW.v3fine, WD = RW.world, E = RW.ent, P = RW.player, R = RW.register; if (!F || !WD || !E || !R) return;
  const T = RW.T, TS = RW.TILE || 16;
  const tile = (d) => { if (T[d.key] != null) return T[d.key]; const id = RW.TILES.length; RW.TILES.push(Object.assign({}, d, { id })); T[d.key] = id; return id; };
  const CHEST = tile({ key: 'v4_minichest', name: 'Guarded Chest', solid: true, hard: 1, time: 1.0, decor: 'chest', loot: 'v4mini' });
  if (RW.LOOT) RW.LOOT.v4mini = [['iron_bar', 4, 9, 0.8], ['bronze_bar', 2, 6, 0.6], ['platinum_bar', 1, 4, 0.4], ['moss_bandage', 3, 5, 0.7], ['torch', 8, 14, 0.6], ['glow_mushroom', 2, 5, 0.6]];
  // (Caleb 2026-12-17) each mini-boss has its own special material, 1-2 in its arena's chest (named after it once the world's
  // creatures are made). Used for boss weapons, boss armour, rune upgrades and building blocks (those still to come).
  const MCHEST = {};
  for (let li = 1; li <= 5; li++) for (let n = 0; n < 2; n++) { const b = li + '_' + n;
    R.item({ id: 'v4mm_' + b, name: 'Boss material', kind: 'material', icon: { s: 'gem', a: '#c8a878', b: '#6a5438' }, desc: 'A special material from a mini-boss arena.' });
    MCHEST[b] = tile({ key: 'v4_minichest_' + b, name: 'Arena Chest', solid: true, hard: 1, time: 1.0, decor: 'chest', loot: 'v4mini_' + b, light: [0.2, 0.15, 0.06] });
    if (RW.LOOT) RW.LOOT['v4mini_' + b] = [['v4mm_' + b, 1, 2, 1], ['iron_bar', 4, 9, 0.8], ['bronze_bar', 2, 6, 0.6], ['platinum_bar', 1, 4, 0.4], ['moss_bandage', 3, 5, 0.7], ['torch', 8, 14, 0.6], ['glow_mushroom', 2, 5, 0.6]]; }
  const JOF = [null, 5, 4, 3, 2, 1];   // creature layer index -> ring number (Coral 5 ... Hollow Dark 1)

  // ---------------- carving the lairs when a big world is made ----------------
  const bPre = F.preRoughen;
  F.preRoughen = function (out) {
    if (bPre) bPre.apply(this, arguments);
    try {
      const L = RW.v3ringsLib; if (!L || !out.meta || !out.meta.v3rings || !(RW.v4bigOn && RW.v4bigOn())) return;
      const W = out.W, H = out.H, fg = out.fg, m = out.meta, seed = (m.seed | 0) || 1;
      let st = (seed ^ 0x2c1b3c6d) >>> 0; const rnd = () => { st = (Math.imul(st ^ (st >>> 15), 2246822507) + 0x7f4a7c15) >>> 0; return st / 4294967296; };
      const avoid = []; (m.v3lairs || []).forEach((l) => avoid.push([l.x, l.y, Math.max(l.rx, l.ry) + 30])); (m.v4biomes || []).forEach((b) => avoid.push([b.x, b.y, Math.max(b.rx, b.ry) + 20]));
      if (m.v3shaft) avoid.push([m.v3shaft.x, (m.v3shaft.y0 + m.v3shaft.y1) / 2, 40]);
      if (RW.v4arenaOn && RW.v4arenaOn()) { m.v4minis = arenas(out, L, rnd, avoid); return; }   // (Caleb 2026-12-17) worlds made from now on: arenas
      const minis = [];
      for (let li = 1; li <= 5; li++) { const j = JOF[li], y0 = L.TOP[5 - j] + 20, y1 = (5 - j + 1 < 6 ? L.TOP[5 - j + 1] : L.TOP[5]) - 20;
        for (let n = 0; n < 2; n++) for (let tries = 0; tries < 200; tries++) {
          const rx = 15 + Math.floor(rnd() * 6), ry = 9 + Math.floor(rnd() * 3), cx = Math.round(60 + rnd() * (W - 120)), cy = Math.round(y0 + ry + rnd() * Math.max(1, y1 - y0 - 2 * ry));
          if (avoid.some(([ax, ay, r]) => Math.abs(ax - cx) < r + rx && Math.abs(ay - cy) < r + ry)) continue;
          if (minis.some((q) => Math.abs(q.x - cx) < 200 && Math.abs(q.y - cy) < 60)) continue;
          let okZone = true; for (let k = 0; k < 12 && okZone; k++) { const a = k / 12 * Math.PI * 2, rr = L.regionAt(Math.round(cx + Math.cos(a) * (rx + 3)), Math.round(cy + Math.sin(a) * (ry + 3))); if (rr.j !== j || rr.seal) okZone = false; } if (!okZone) continue;
          const rock = typeof L.ROCK[j] === 'number' ? L.ROCK[j] : T[L.ROCK[j]];
          for (let y = cy - ry - 3; y <= cy + ry + 3; y++) for (let x = cx - rx - 3; x <= cx + rx + 3; x++) { const q = ((x - cx) / (rx + 3)) ** 2 + ((y - cy) / (ry + 3)) ** 2; if (q > 1) continue;
            const inner = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1; fg[y * W + x] = inner ? T.water : (rock != null ? rock : T.deepstone); }
          for (let x = cx - rx + 2; x <= cx + rx - 2; x++) for (let k = 0; k < 2; k++) fg[(cy + ry - 1 - k) * W + x] = rock != null ? rock : T.deepstone;   // a flat floor
          fg[(cy + ry - 3) * W + cx] = CHEST;
          // two ways in, left and right
          [-1, 1].forEach((d) => { for (let x = cx + d * (rx - 1); Math.abs(x - cx) < rx + 10; x += d) for (let dy = -2; dy <= 1; dy++) { const r2 = L.regionAt(x, cy + dy); if (r2.j === j && !r2.seal) fg[(cy + dy) * W + x] = T.water; } });
          minis.push({ li, x: cx, y: cy, rx, ry, k: n }); break;
        } }
      m.v4minis = minis;
    } catch (e) { console.warn('v4minis', e); }
  };

  // ---------------- (Caleb 2026-12-17) mini-boss arenas, for worlds made from now on ----------------
  // Four kinds, picked at random, and each one built at random: a ruined stone colosseum (steps along the walls, broken
  // pillars), a deep pit (you come down a shaft from above, ledges on the walls), a bone den (bone piles on the floor,
  // great ribs leaning in from the walls, a spine along the ceiling) and a crystal dome (walls lined with the layer's
  // crystal, crystals pointing in, clusters on the floor and ceiling). About 50 blocks wide. Walk in and stone slams
  // shut behind you until the mini-boss is beaten.
  const ABRICK = tile({ key: 'v4_arenabrick', name: 'Old Arena Stone', solid: true, hard: 3, time: 1.0, drop: 'stone', colors: ['#5a564e', '#6e6a60', '#44403a'], tex: 'brick' });
  const ACOL = tile({ key: 'v4_arenacol', name: 'Broken Pillar', solid: true, hard: 3, time: 1.0, drop: 'stone', colors: ['#7a7468', '#948e80', '#5a554c'], tex: 'plate' });
  const ABONE = tile({ key: 'v4_arenabone', name: 'Old Bone', solid: true, hard: 2, time: 0.8, drop: 'bone', colors: ['#c8bc9c', '#e4dabc', '#8e8468'], tex: 'plate' }   /* worked shapes (bricks, pillars, bones) keep their edges: only natural rock is roughened */);
  // (Caleb) lamps set in the walls so you can see in deep water, in each arena's own colour: amber in a colosseum, ember red
  // in a pit, pale ghost-green in a bone den, and the layer's crystal colour in a crystal dome
  const lamp = (k, name, c, light) => tile({ key: 'v4_arenalamp' + k, name, solid: true, hard: 3, time: 0.8, drop: 'torch', colors: c, tex: 'plate', light, v4lamp: 1 });
  const ALAMPS = { colosseum: lamp('', 'Arena Lamp', ['#6a5a3a', '#f0c070', '#3a2e20'], [0.55, 0.38, 0.16]), pit: lamp('_pit', 'Ember Lamp', ['#5a2a22', '#f07050', '#2a1210'], [0.6, 0.2, 0.1]),
    bones: lamp('_bones', 'Bone Lamp', ['#5a5a48', '#d8f0c0', '#2e2e24'], [0.32, 0.45, 0.3]) };
  const isLamp = (id) => !!(RW.TILES[id] && RW.TILES[id].v4lamp);
  function domeLamp(geo) { if (!geo) return ALAMPS.colosseum; const k = '_dome_' + geo.id; if (T['v4_arenalamp' + k] != null) return T['v4_arenalamp' + k];
    const h = geo.glow || '#a0d0ff', rgb = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), cs = geo.crys || []; return lamp(k, 'Crystal Lamp', [cs[3] || '#333344', h, cs[3] || '#222233'], rgb.map((v) => +(v * 0.5).toFixed(2))); }
  Object.values((RW.v4biomes && RW.v4biomes.B) || {}).forEach((b) => { if (b.tiles && b.tiles.crust) domeLamp(b); });   // made now, so block numbers stay the same every visit
  const ASEAL = tile({ key: 'v4_arenaseal', name: 'Arena Seal', solid: true, hard: 99, time: 9, drop: null, colors: ['#2a2426', '#3e3436', '#161214'], tex: 'plate', lockedMsg: 'The arena is sealed. Beat the mini-boss to open it.' });
  const KINDS = ['colosseum', 'pit', 'bones', 'dome'];
  function arenas(out, L, rnd, avoid) {
    const W = out.W, H = out.H, fg = out.fg, TL = RW.TILES, list = [], BIO = (RW.v4biomes && RW.v4biomes.B) || {};
    const get = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? T.bedrock : fg[y * W + x]);
    const set = (x, y, t) => { if (x > 2 && y > 2 && x < W - 3 && y < H - 3) { const c = TL[fg[y * W + x]]; if (c && (c.hard || 0) >= 50) return; fg[y * W + x] = t; } };
    for (let li = 1; li <= 5; li++) { const j = JOF[li], y0 = L.TOP[5 - j] + 24, y1 = (5 - j + 1 < 6 ? L.TOP[5 - j + 1] : L.TOP[5]) - 24;
      const rock0 = typeof L.ROCK[j] === 'number' ? L.ROCK[j] : T[L.ROCK[j]], rock = rock0 != null ? rock0 : T.deepstone;
      const geo = Object.values(BIO).find((b) => b.layer === li && b.tiles && b.tiles.crust) || null;
      const per = RW.v4hugeOn && RW.v4hugeOn() ? 6 : 2;   // (Caleb 2026-12-18) Huge worlds: 6 arenas a layer
      for (let n = 0; n < per; n++) for (let tries = 0; tries < 300; tries++) {
        const kind = KINDS[Math.floor(rnd() * 4)], rx = 23 + Math.floor(rnd() * 5), ry = kind === 'pit' ? 17 + Math.floor(rnd() * 4) : 12 + Math.floor(rnd() * 4);
        const cx = Math.round(70 + rnd() * (W - 140)), cy = Math.round(y0 + ry + 4 + rnd() * Math.max(1, y1 - y0 - 2 * ry - 8));
        if (avoid.some(([ax, ay, r]) => Math.abs(ax - cx) < r + rx && Math.abs(ay - cy) < r + ry)) continue;
        if (list.some((q) => Math.abs(q.x - cx) < 220 && Math.abs(q.y - cy) < 80)) continue;
        let ok = true; for (let k = 0; k < 16 && ok; k++) { const a = k / 16 * Math.PI * 2, rr = L.regionAt(Math.round(cx + Math.cos(a) * (rx + 6)), Math.round(cy + Math.sin(a) * (ry + 6))); if (rr.j !== j || rr.seal) ok = false; } if (!ok) continue;
        list.push(build({ kind, li, k: n, cx, cy, rx, ry, rock, geo, j }, get, set, rnd, L)); break;
      } }
    return list;
  }
  function build(A, get, set, rnd, L) {
    const { kind, cx, cy, rx, ry, rock, geo, j } = A;
    // each kind has its own shape: a squarish hall, a tall round pit, a round den, a dome with a flat floor
    const Q = (x, y, g) => { const dx = (x - cx) / (rx + g), dy = (y - cy) / (ry + g);
      if (kind === 'colosseum') return dx ** 4 + dy ** 4;
      if (kind === 'dome') return dy < 0 ? dx * dx + dy * dy : dx ** 6 + (dy * 2.2) ** 6;
      return dx * dx + dy * dy; };
    const inside = (x, y) => Q(x, y, 0) < 1;
    let nw = 0, na = 0; for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2, t = get(Math.round(cx + Math.cos(a) * (rx + 10)), Math.round(cy + Math.sin(a) * (ry + 10))); if (t === T.water) nw++; else if (t === T.air) na++; }
    const OPEN = nw >= na ? T.water : T.air;   // the deep layers are under water, so most arenas are too
    const fy = cy + Math.round(ry * ({ colosseum: 0.8, bones: 0.72, pit: 0.85, dome: 0.4 })[kind]);   // the top of the floor
    const crust = geo ? geo.tiles.crust : rock, lining = kind === 'colosseum' ? ABRICK : kind === 'dome' ? crust : rock;
    for (let y = cy - ry - 4; y <= cy + ry + 4; y++) for (let x = cx - rx - 4; x <= cx + rx + 4; x++) {
      if (Q(x, y, 3) >= 1) continue;
      if (inside(x, y)) set(x, y, y >= fy ? (kind === 'colosseum' ? ABRICK : rock) : OPEN);
      else set(x, y, (inside(x + 1, y) || inside(x - 1, y) || inside(x, y + 1) || inside(x, y - 1)) ? lining : rock); }
    const edge = (y, d) => { let x = cx; while (inside(x + d, y) && Math.abs(x - cx) < rx + 2) x += d; return x; };   // the last open cell of a row
    const topAt = (x) => { let y = cy; while (inside(x, y - 1) && y > cy - ry - 2) y--; return y; };              // the first open cell of a column
    const open = (x, y) => get(x, y) === OPEN;
    const doors = []; let tunRow = fy - 4;
    if (kind === 'colosseum') {
      const nT = 2 + Math.floor(rnd() * 3); tunRow = fy - nT - 4;
      [-1, 1].forEach((d) => { const xe = edge(fy - 1, d); for (let k = 0; k < nT; k++) for (let i = 0; i < 3; i++) for (let h = 1; h <= nT - k; h++) set(xe - d * (k * 3 + i), fy - h, ABRICK); });   // stone steps along both walls
      const room = rx - nT * 3 - 4, used = [];
      for (let p = 0, np = 3 + Math.floor(rnd() * 3); p < np; p++) { const px0 = cx + Math.round((rnd() * 2 - 1) * room); if (Math.abs(px0 - cx) < 4 || used.some((u) => Math.abs(u - px0) < 5)) continue; used.push(px0);
        const ty = topAt(px0), full = fy - ty, r2 = rnd();
        const stub = r2 < 0.35 ? full : 3 + Math.floor(rnd() * Math.max(1, full * 0.5));
        for (let h = 1; h <= stub; h++) { set(px0, fy - h, ACOL); set(px0 + 1, fy - h, ACOL); }
        if (stub < full) { for (let i = -1; i <= 2; i++) if (rnd() < 0.7) set(px0 + i, fy - stub, ABRICK);   // a broken cap
          if (r2 > 0.7) for (let h = 0, hh = 2 + Math.floor(rnd() * 4); h < hh; h++) { set(px0, ty + h, ACOL); set(px0 + 1, ty + h, ACOL); } } }   // and a piece still hanging from the roof
      for (let x = cx - room; x <= cx + room; x++) if (Math.abs(x - cx) > 2 && open(x, fy - 1) && rnd() < 0.12) set(x, fy - 1, ACOL);   // rubble
    } else if (kind === 'pit') {
      let side = rnd() < 0.5 ? -1 : 1;
      for (let y = fy - 4 - Math.floor(rnd() * 2); y > cy - ry + 5; y -= 4 + Math.floor(rnd() * 2)) { const xe = edge(y, side), len = 4 + Math.floor(rnd() * 4);
        for (let i = 0; i < len; i++) { set(xe - side * i, y, i === len - 1 ? ABRICK : rock); if (i < len - 2) set(xe - side * i, y + 1, rock); } side = -side; }   // ledges, left and right in turn
      for (let x = cx - rx; x <= cx + rx; x++) if (Math.abs(x - cx) > 2 && open(x, fy - 1) && rnd() < 0.2) { set(x, fy - 1, ABONE); if (rnd() < 0.3 && open(x, fy - 2)) set(x, fy - 2, ABONE); }
      // the way in: a shaft from above, sealed at the top of the pit
      const ty = topAt(cx); for (let dx = -1; dx <= 1; dx++) doors.push([cx + dx, ty - 1]);
      for (let y = ty - 1, n = 0; y > ty - 30; y--, n++) { if (n > 4 && [-1, 0, 1].every((dx) => open(cx + dx, y))) break; const rr = L.regionAt(cx, y); if (rr.j !== j || rr.seal) break; for (let dx = -1; dx <= 1; dx++) set(cx + dx, y, OPEN); }
    } else if (kind === 'bones') {
      for (let x = cx - rx; x <= cx + rx; x++) if (Math.abs(x - cx) > 3 && open(x, fy - 1)) { const r2 = rnd(), h = r2 < 0.45 ? 0 : r2 < 0.82 ? 1 : 2; for (let k = 1; k <= h; k++) if (open(x, fy - k)) set(x, fy - k, ABONE); }   // bone piles
      [-1, 1].forEach((d) => { const xe = edge(fy - 3, d);
        for (let r = 0, nR = 2 + Math.floor(rnd() * 3); r < nR; r++) { const xb = xe - d * (3 + r * 4 + Math.floor(rnd() * 2)), hr = Math.round(ry * 1.4 * (0.55 + rnd() * 0.3)), cur = 0.5 + rnd() * 0.4;
          for (let i = 0; i <= hr; i++) { const x = xb - d * Math.round(cur * (i / hr) ** 2 * hr * 0.6), y = fy - 1 - i; if (!inside(x, y)) break; set(x, y, ABONE); if (inside(x + d, y)) set(x + d, y, ABONE); if (i < 2) set(x - d, y, ABONE); } } });   // great ribs leaning in, two blocks thick
      for (let x = cx - rx; x <= cx + rx; x++) { const ty = topAt(x); if (!inside(x, ty) || ty >= fy - 6) continue; if (x % 5 !== 0) set(x, ty, ABONE); if (x % 4 === 0 && inside(x, ty + 1)) set(x, ty + 1, ABONE); }   // a spine along the roof
    } else if (kind === 'dome') {
      const cry = geo ? geo.tiles.crystal : ACOL;
      for (let s = 0, ns = 8 + Math.floor(rnd() * 5); s < ns; s++) { const a = Math.PI + rnd() * Math.PI, ux = Math.cos(a), uy = Math.sin(a);   // crystals pointing in from the walls and roof
        let x = cx, y = cy, steps = 0; while (inside(Math.round(x + ux), Math.round(y + uy)) && steps++ < 80) { x += ux; y += uy; }
        for (let i = 0, len = 3 + Math.floor(rnd() * 5); i < len; i++) { const px0 = Math.round(x - ux * i), py0 = Math.round(y - uy * i); if (py0 >= fy - 3 || Math.abs(px0 - cx) < 3) break; set(px0, py0, cry); const wd = Math.round((1 - i / len) * 2.4); for (let k = 1; k <= wd; k++) for (const sg of [-1, 1]) if (inside(px0 + Math.round(-uy * k * sg), py0 + Math.round(ux * k * sg))) set(px0 + Math.round(-uy * k * sg), py0 + Math.round(ux * k * sg), cry); } }   // thick at the root, thin at the tip
      if (geo) for (let x = cx - rx; x <= cx + rx; x++) { if (Math.abs(x - cx) > 2 && open(x, fy - 1) && rnd() < 0.3) set(x, fy - 1, geo.tiles.cluster); const ty = topAt(x); if (inside(x, ty) && open(x, ty) && rnd() < 0.22) set(x, ty, geo.tiles.clusterD); }
      for (let x = cx - rx; x <= cx + rx; x++) if (get(x, fy) === rock) set(x, fy, crust);   // a crystal floor
    }
    if (kind !== 'pit') [-1, 1].forEach((d) => {   // two ways in, left and right, at the floor (above the steps in a colosseum)
      for (let y = tunRow; y < tunRow + 4; y++) { const xe = edge(y, d); doors.push([xe + d, y]);
        for (let x = xe + d, n = 0; n < 30; x += d, n++) { if (n > 5 && open(x, y)) break; const rr = L.regionAt(x, y); if (rr.j !== j || rr.seal) break; set(x, y, OPEN); } } });
    for (let y = cy - ry - 4; y <= fy; y++) for (let x = cx - rx - 4; x <= cx + rx + 4; x++) { const t = get(x, y); if (inside(x, y) || Q(x, y, 3) >= 1 || t === OPEN) continue;   // lamps set into the walls, about every 7 blocks
      if ((inside(x + 1, y) || inside(x - 1, y) || inside(x, y + 1)) && (x * 7 + y * 3) % 23 === 0 && y < fy - 1) set(x, y, kind === 'dome' ? domeLamp(geo) : ALAMPS[kind]); }
    set(cx, fy - 1, MCHEST[A.li + '_' + A.k] || CHEST);
    const side = rnd() < 0.5 ? -1 : 1;
    return { li: A.li, k: A.k, kind, x: cx, y: cy, rx, ry, fy, top: cy - ry, doors, wet: OPEN === T.water, sx: cx + side * Math.round(rx * 0.45), sy: fy - 2 };
  }

  // ---------------- the mini-boss creatures, made from the world's own creatures ----------------
  let madeFor = null;
  function makeMinis() {
    const B = RW.v4beasts; if (!B || !B.made) return; const mk = B.made(); if (!mk || mk.seed == null || madeFor === mk.seed) return; madeFor = mk.seed;
    for (let li = 1; li <= 5; li++) {
      const pool = mk.list.filter((s) => s.id.startsWith('v4b_' + li + '_') && s.ai && !s.ai.calm).sort((a, b) => (b.art.w * b.art.h) - (a.art.w * a.art.h));
      for (let n = 0; n < 2; n++) { const base = pool[n % Math.max(1, pool.length)]; if (!base) continue;
        const id = 'v4b_mini_' + li + '_' + n, k = 2.4, old = (c) => { const gr = (c[0] + c[1] + c[2]) / 3; return c.map((v) => Math.round((v + (gr - v) * 0.2) * 0.72)); },   /* darker, older colours */
          art = Object.assign({}, base.art, { w: Math.min(170, Math.round(base.art.w * k)), h: Math.min(140, Math.round(base.art.h * k)), mini: true, horns: true, spikes: true,
            col: old(base.art.col), col2: old(base.art.col2), eye: [[255, 90, 60], [120, 255, 200], [255, 220, 80], [190, 120, 255]][(li + n) % 4], seed: base.art.seed + 7 });   /* (Caleb 2026-12-17) larger */
        const ai = { calm: false, aggro: 18, cls: 'b', mini: true, attacks: [
          { t: 'bite', fx: null, cd: 1.1, wind: 0.35, mul: 1.1 }, { t: 'stomp', fx: null, cd: 4.5, wind: 0.8, mul: 1.5 }, { t: 'lunge', fx: null, cd: 2.4, wind: 0.5, mul: 1.4 },
          { t: 'spit', fx: li === 3 ? 'burn' : li <= 2 ? 'poison' : (base.ai.attacks.find((a) => a.fx) || {}).fx || null, cd: 2.6, wind: 0.6, mul: 0.9 }] };
        const sp = Object.assign({}, base, { id, name: 'Great ' + base.name, role: 'enemy', art, w: Math.round(base.w * k), h: Math.round(base.h * k), hp: base.hp,   /* (Caleb) same health as the creature it copies */ dmg: Math.round(base.dmg * 1.6) + 2, speed: Math.round(base.speed * 1.1), ai, spawn: null,
          drops: [['v4bt_' + base.id.slice(4), 0.6, 1, 1], ...(base.drops || []).filter((d) => !/^v4bt_/.test(d[0])).map(([d0, c, a, b2]) => [d0, Math.min(1, c * 3), a + 1, b2 * 2])],
          desc: 'A mini-boss: a great ' + base.name + ' guarding a lair in its layer.', blurb: 'A mini-boss guarding a lair: a great ' + base.name + '. It roars when it sees you, bites, pounces, spits and stomps out shockwaves, calls smaller creatures to help, and gets faster at half health.' });
        R.species(sp); if (RW.art._spCache) delete RW.art._spCache[id];
        const mat = RW.ITEMS['v4mm_' + li + '_' + n], hx = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, v | 0)).toString(16).padStart(2, '0')).join('');
        if (mat) { Object.assign(mat, { name: base.name + ' ' + ['Core', 'Heartstone', 'Crown Shard', 'Trophy Bone', 'Ember Scale', 'Old Fang'][(li * 3 + n * 5 + (base.art.seed | 0)) % 6],
          icon: { s: 'gem', a: hx(art.eye), b: hx(art.col) }, desc: 'A special material from the arena of the Great ' + base.name + '. Only found in its chest.' }); if (RW.art.icons) delete RW.art.icons['v4mm_' + li + '_' + n]; }
      } }
  }

  // ---------------- guarding: a lair's mini-boss appears when you come near, until it is beaten ----------------
  const key = (q) => 'v4minibeat@' + (WD.def && WD.def.store) + ':' + q.li + '_' + q.k;
  const beaten = (q) => { try { return !!RW.store.get(key(q), 0); } catch (e) { return false; } };
  const live = new Map();
  setInterval(() => {
    try {
      if (!RW.game || !RW.game.playing || !WD.meta || !WD.meta.v4minis || !WD.def || WD.def.id !== 'rock') return;
      makeMinis(); const pc = P.center();
      WD.meta.v4minis.forEach((q) => { const id = 'v4b_mini_' + q.li + '_' + q.k; if (q.kind || !RW.SPECIES[id] || beaten(q)) return;   /* arenas are run below */
        const e = live.get(q); if (e && E.enemies.includes(e) && !e.dead) return;
        const d = Math.hypot(pc.x / TS - q.x, pc.y / TS - q.y); if (d > 45 || d < 8) return;
        const ne = E.spawnEnemy(id, q.x * TS, (q.y - 2) * TS); if (ne) { ne.v4mini = q; ne.showBar = 99; live.set(q, ne); } });
    } catch (e) { /* keep going */ }
  }, 700);
  // ---------------- arenas: stone slams shut when you walk in, opens slowly when the mini-boss is beaten ----------------
  // If you die inside, or get out some other way, the seals open and the mini-boss goes away, back to full health next time.
  const ast = new Map(); let seenMeta = null;
  const openId = (q) => (q.wet ? T.water : T.air);
  function seal(q, close) {
    const gen = q._sg = (q._sg || 0) + 1;   // a newer slam or opening cancels the rest of an older one
    const cells = q.doors.slice().sort((a, b) => (close ? a[1] - b[1] : b[1] - a[1]));   // slam top first; open from the bottom up
    cells.forEach(([x, y], i) => setTimeout(() => { if (q._sg !== gen) return; try {
      if (close) { const t = RW.TILES[WD.get(x, y)]; if (t && t.solid) return; WD.setTile(x, y, ASEAL); RW.fx.burst && RW.fx.burst(x * TS + 8, y * TS + 14, ['#8a8078', '#5a524c'], 4, 60, { grav: 200 }); }
      else if (WD.get(x, y) === ASEAL) { WD.setTile(x, y, openId(q)); RW.fx.burst && RW.fx.burst(x * TS + 8, y * TS + 8, ['#8a8078', '#5a524c'], 3, 40, { grav: 120 }); }
    } catch (e) { /* fine */ } }, close ? Math.round(i * 500 / cells.length) : 150 + Math.round(i * 2850 / cells.length)));   /* (Caleb) slams in about half a second, opens over about 3 seconds */
    if (close) { RW.fx.shake && RW.fx.shake(6, 0.35); RW.audio && RW.audio.sfx && RW.audio.sfx('slam'); }
    else setTimeout(() => { RW.audio && RW.audio.sfx && RW.audio.sfx('dust'); }, 150);
  }
  const inArena = (q, tx, ty) => tx > q.x - q.rx + 2 && tx < q.x + q.rx - 2 && ty > q.top + 2 && ty < q.fy;
  function release(q, st) { if (st.e && !st.e.dead) { st.e.dead = true; st.e.hp = 0; } live.delete(q); st.e = null; st.locked = false; seal(q, false); }
  setInterval(() => {
    try {
      if (!RW.game || !RW.game.playing || !WD.meta || !WD.meta.v4minis || !WD.def || WD.def.id !== 'rock') return;
      const qs = WD.meta.v4minis.filter((q) => q.kind); if (!qs.length) return;
      if (seenMeta !== WD.meta) { seenMeta = WD.meta; ast.clear(); qs.forEach((q) => q.doors.forEach(([x, y]) => { if (WD.get(x, y) === ASEAL) WD.setTile(x, y, openId(q)); })); }   // a seal left in a saved world opens again
      makeMinis(); const pc = P.center(), tx = pc.x / TS, ty = pc.y / TS;
      qs.forEach((q) => { let st = ast.get(q); if (!st) ast.set(q, (st = { locked: false, e: null }));
        const id = 'v4b_mini_' + q.li + '_' + q.k;
        if (st.locked) {
          if (beaten(q)) { st.locked = false; st.e = null; seal(q, false); return; }
          if (P.dead || Math.abs(tx - q.x) > q.rx * 1.7 || Math.abs(ty - q.y) > q.ry * 2.2) { release(q, st); return; }
          if (!st.e || st.e.dead || !E.enemies.includes(st.e)) { st.e = E.spawnEnemy(id, q.sx * TS, q.sy * TS - (RW.SPECIES[id].h || 16) + TS); if (st.e) { st.e.v4mini = q; st.e.showBar = 99; } }
          return; }
        if (P.dead || beaten(q) || !RW.SPECIES[id] || !inArena(q, tx, ty)) return;
        st.locked = true; seal(q, true);
        const sx = tx < q.x ? q.x + Math.round(q.rx * 0.45) : q.x - Math.round(q.rx * 0.45);   // it appears on the far side from you
        st.e = E.spawnEnemy(id, sx * TS, q.sy * TS - (RW.SPECIES[id].h || 16) + TS); if (st.e) { st.e.v4mini = q; st.e.showBar = 99; live.set(q, st.e); }
        RW.ui && RW.ui.toast && RW.ui.toast('The arena is sealed! ' + RW.SPECIES[id].name);
      });
    } catch (e) { /* keep going */ }
  }, 200);
  // (Caleb 2026-12-17) a drum-heavy fight tune while an arena is sealed: the game's own boss tune, with a drum beat under it
  const AU = RW.audio; let beatT = 0, step = 0;
  const PAT = { kick: [1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 1, 0], tom: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 1], hit: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0] };
  function drum(t, kind) { const c = AU.ctx, g = c.createGain(); g.connect(dg || AU.music);
    if (kind === 'hit') { const n = c.createBufferSource(), b = c.createBuffer(1, Math.floor(c.sampleRate * 0.18), c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
      n.buffer = b; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1400; n.connect(f); f.connect(g); g.gain.value = 0.16; n.start(t); return; }
    const o = c.createOscillator(); o.type = kind === 'kick' ? 'sine' : 'triangle'; const f0 = kind === 'kick' ? 130 : 210, f1 = kind === 'kick' ? 42 : 95;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + 0.16); g.gain.setValueAtTime(kind === 'kick' ? 0.55 : 0.26, t); g.gain.exponentialRampToValueAtTime(0.001, t + (kind === 'kick' ? 0.32 : 0.22));
    o.connect(g); o.start(t); o.stop(t + 0.35); }
  const anySealed = () => { for (const st of ast.values()) if (st.locked) return true; return false; };
  let dg = null, mix = 0, lastT = 0;   // (Caleb) the fight tune fades in and out over about 2 seconds
  if (AU && AU.tick) { const bt = AU.tick; AU.tick = function (zm) {
    const now = performance.now() / 1000, dt = Math.min(0.1, Math.max(0, now - (lastT || now))); lastT = now;
    mix = Math.max(0, Math.min(1, mix + (anySealed() ? dt : -dt) / 2));
    if (mix <= 0) return bt.apply(this, arguments);
    const r = bt.call(this, mix > 0.5 ? 'boss' : zm);
    try { if (AU.ctx && !AU.muted) { if (!dg) { dg = AU.ctx.createGain(); dg.connect(AU.music); } dg.gain.setTargetAtTime(mix, AU.ctx.currentTime, 0.05);
      const t = AU.ctx.currentTime, SP = 60 / 132 / 4; if (beatT < t) beatT = t + 0.05;
      while (beatT < t + 0.2) { for (const k in PAT) if (PAT[k][step]) drum(beatT, k); step = (step + 1) % 16; beatT += SP; } } } catch (e) { /* no drums */ }
    return r; }; }
  // no digging out of a sealed arena: its walls, roof and floor can't be mined until it opens (things inside still can)
  if (P.mineTile) { const bm = P.mineTile; let said = 0; P.mineTile = function (tx, ty) {
    try { const qs = WD.meta && WD.meta.v4minis; if (qs) for (const q of qs) { const st = q.kind && ast.get(q); if (!st || !st.locked) continue;
      const inBox = Math.abs(tx - q.x) <= q.rx + 6 && ty >= q.top - (q.kind === 'pit' ? 8 : 6) && ty <= q.fy + 6, inner = Math.abs(tx - q.x) < q.rx - 1 && ty > q.top && ty < q.fy;
      if (inBox && !(inner && RW.TILES[WD.get(tx, ty)] && !isLamp(WD.get(tx, ty)) && !isWall(q, tx, ty))) { P.mine = null; if (performance.now() - said > 1500) { said = performance.now(); RW.fx.text && RW.fx.text(tx * TS + 8, ty * TS, 'Sealed!', '#ffb070'); } return; } } } catch (e) { /* fine */ }
    return bm.apply(this, arguments); }; }
  function isWall(q, tx, ty) { const t = WD.get(tx, ty); return t !== ABRICK && t !== ACOL && t !== ABONE && t !== CHEST && !(RW.TILES[t] && (RW.TILES[t].decor || /crystal/.test(RW.TILES[t].key || ''))); }   // inside, only the arena's own pieces can be dug
  if (E.kill) { const bk = E.kill; E.kill = function (e) { try { if (e && e.v4mini) { RW.store.set(key(e.v4mini), 1); RW.ui && RW.ui.toast && RW.ui.toast(RW.SPECIES[e.sp].name + ' is beaten!'); } } catch (x) { /* fine */ } return bk.apply(this, arguments); }; }

  // its name over it
  if (E.draw) { const bd = E.draw; E.draw = function (g, cam) { const r = bd.apply(this, arguments);
    try { const ox = -Math.round(cam.x), oy = -Math.round(cam.y); E.enemies.forEach((e) => { if (!e.v4mini || e.dead) return; const sp = RW.SPECIES[e.sp]; if (!sp) return;
      g.save(); g.font = '8px VT323, monospace'; g.textAlign = 'center'; g.fillStyle = '#000'; g.fillText(sp.name, Math.round(e.x + ox + e.w / 2) + 1, Math.round(e.y + oy - 9) + 1); g.fillStyle = '#ffd890'; g.fillText(sp.name, Math.round(e.x + ox + e.w / 2), Math.round(e.y + oy - 9));
      g.fillStyle = '#0c0a10'; g.fillRect(Math.round(e.x + ox), Math.round(e.y + oy - 6), e.w, 3); g.fillStyle = '#e0525a'; g.fillRect(Math.round(e.x + ox), Math.round(e.y + oy - 6), Math.round(e.w * Math.max(0, e.hp / e.maxhp)), 3); g.restore(); }); } catch (x) { /* only a look */ }
    return r; }; }
  RW.v4minis = { makeMinis, beaten, ast, ASEAL };
})(window.RW);

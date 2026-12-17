// © 2026 Isaac Flake. All Rights Reserved.
// v4minis (Caleb 2026-12-17): mini-boss lairs in big worlds.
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
      WD.meta.v4minis.forEach((q) => { const id = 'v4b_mini_' + q.li + '_' + q.k; if (!RW.SPECIES[id] || beaten(q)) return;
        const e = live.get(q); if (e && E.enemies.includes(e) && !e.dead) return;
        const d = Math.hypot(pc.x / TS - q.x, pc.y / TS - q.y); if (d > 45 || d < 8) return;
        const ne = E.spawnEnemy(id, q.x * TS, (q.y - 2) * TS); if (ne) { ne.v4mini = q; ne.showBar = 99; live.set(q, ne); } });
    } catch (e) { /* keep going */ }
  }, 700);
  if (E.kill) { const bk = E.kill; E.kill = function (e) { try { if (e && e.v4mini) { RW.store.set(key(e.v4mini), 1); RW.ui && RW.ui.toast && RW.ui.toast(RW.SPECIES[e.sp].name + ' is beaten!'); } } catch (x) { /* fine */ } return bk.apply(this, arguments); }; }

  // its name over it
  if (E.draw) { const bd = E.draw; E.draw = function (g, cam) { const r = bd.apply(this, arguments);
    try { const ox = -Math.round(cam.x), oy = -Math.round(cam.y); E.enemies.forEach((e) => { if (!e.v4mini || e.dead) return; const sp = RW.SPECIES[e.sp]; if (!sp) return;
      g.save(); g.font = '8px VT323, monospace'; g.textAlign = 'center'; g.fillStyle = '#000'; g.fillText(sp.name, Math.round(e.x + ox + e.w / 2) + 1, Math.round(e.y + oy - 9) + 1); g.fillStyle = '#ffd890'; g.fillText(sp.name, Math.round(e.x + ox + e.w / 2), Math.round(e.y + oy - 9));
      g.fillStyle = '#0c0a10'; g.fillRect(Math.round(e.x + ox), Math.round(e.y + oy - 6), e.w, 3); g.fillStyle = '#e0525a'; g.fillRect(Math.round(e.x + ox), Math.round(e.y + oy - 6), Math.round(e.w * Math.max(0, e.hp / e.maxhp)), 3); g.restore(); }); } catch (x) { /* only a look */ }
    return r; }; }
  RW.v4minis = { makeMinis, beaten };
})(window.RW);

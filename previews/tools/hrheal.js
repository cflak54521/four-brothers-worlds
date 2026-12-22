// © 2026 Isaac Flake. All Rights Reserved.
// how much the Heartrender heals: a full charge and the left click, against the same time with nothing done
const F = require('./film.js');
(async () => { const G = await require('./arena.js')({ width: 1920, height: 1080 }); const p = G.p; await F.setup(p);
 console.log(await p.evaluate(() => { const P = RW.player, out = []; P.inv[0] = { id: 'v4_heartrender', n: 1 }; P.sel = 0; out.push('maxhp ' + (P.maxhp || P.maxHp || '?'));
  // count only what is added to your health while the heart's own step runs, so the arena's refill can't hide it
  const mx = P.maxHp(); const step0 = RW.v4hg.step; let got = 0, drops = 0; RW.v4hg.step = function () { const keep = P.hp; P.hp = 1; const r = step0.apply(this, arguments); if (P.hp > 1) { got += P.hp - 1; drops++; } P.hp = keep; return r; };
  for (const [name, k, many] of [['full charge, 1 enemy', 172, 1], ['full charge, 6 enemies', 172, 6], ['half charge, 1 enemy', 80, 1]]) { __zone(0, 8); __setAim(150, -6); __step(400, 25); for (let i = 1; i < many; i++) { const e = RW.ent.spawnEnemy('crystal_crawler', P.x + 120 + i * 25, P.y - 6); e.friendly = false; e.hp = e.maxhp = 1e7; } got = drops = 0; __btn(2, true); __step(k, 25); __btn(2, false); __step(300, 25); out.push(name + ': healed ' + got.toFixed(1) + ' of ' + mx + ' health, in ' + drops + ' steps'); }
  return out; }), G.errs); await G.close(); })().catch((e) => { console.error(e); process.exit(1); });

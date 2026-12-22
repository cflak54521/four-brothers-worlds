// © 2026 Isaac Flake. All Rights Reserved.
// does lava on the floor burn an enemy that stands in it, wherever it stands
const F = require('./film.js');
(async () => { const G = await require('./arena.js')({ width: 1920, height: 1080 }); const p = G.p; await F.setup(p);
 console.log(await p.evaluate(() => { const P = RW.player, out = []; P.inv[0] = { id: 'v4_aegis', n: 1 }; P.sel = 0; __zone(0, 8); __setAim(150, -6); __step(300, 25); for (const dx of [40, 70, 100, 130, -60, -100]) { const e = RW.ent.spawnEnemy('crystal_crawler', P.x + dx, P.y - 2); e.friendly = false; e.hp = e.maxhp = 1e6; __step(20, 25); e.__stun = 4; __step(8, 25); const h = e.hp, x = e.x, y = e.y; RW.v4aegisApi.lava(e.x + e.w / 2, e.y + e.h, 60); const cells = RW.v4aegis_fx.LCELLS(); __step(80, 25); out.push('at ' + dx + ': burnt ' + Math.round(h - e.hp) + ' (lava pieces ' + cells + ', enemy moved ' + Math.round(e.x - x) + ',' + Math.round(e.y - y) + ')'); e.dead = true; __step(260, 25); }
  const h0 = P.hp; out.push('you in your own lava: ' + h0 + ' -> ' + P.hp); return out; }), G.errs); await G.close(); })().catch((e) => { console.error(e); process.exit(1); });

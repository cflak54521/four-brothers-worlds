// © 2026 Isaac Flake. All Rights Reserved.
// how much one fully charged pillar does to the training dummy
(async () => { const F = require('./film.js'); const G = await require('./arena.js')({ width: 1440, height: 900 }); const p = G.p; await F.setup(p);
 console.log(await p.evaluate(() => { const P = RW.player, E = RW.ent, L = []; const b = E.damage; E.damage = function (e, n) { L.push([e.sp, Math.round(n)]); return b.apply(this, arguments); };
  P.inv[0] = { id: 'v4_runestaff', n: 1 }; P.sel = 0; __zone(2, 10); __setAim(90, 0); __step(40, 25); P.mana = 999; __btn(2, true); __step(400, 25); __btn(2, false); __step(300, 25); const by = {}; L.forEach(([s, n]) => (by[s] = by[s] || []).push(n)); return Object.entries(by).map(([s, a]) => s + ' ' + a.length + ' hits, total ' + a.reduce((x, y) => x + y, 0) + ' : ' + a.slice(0, 8)).join('\n') + '\nfoes ' + E.enemies.length; }));
 console.log(G.errs); await G.close(); })().catch((e) => { console.error(e); process.exit(1); });

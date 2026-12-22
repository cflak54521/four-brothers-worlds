// © 2026 Isaac Flake. All Rights Reserved.
// films the finished Heartrender: a full right click through a group of weak enemies, and checks that kills burst
const F = require('./film.js');
(async () => { const G = await require('./arena.js')({ width: 1920, height: 1080 }); const p = G.p; await F.setup(p); p.on('console', (m) => { if (m.type() === 'error') console.log('ERR', m.text().slice(0, 300)); });
 await p.evaluate(() => { const P = RW.player; P.inv[0] = { id: 'v4_heartrender', n: 1 }; P.sel = 0; window.__es = []; window.__sp = () => { for (let i = 0; i < 4; i++) { const e = RW.ent.spawnEnemy('crystal_crawler', P.x + 95 + i * 34, P.y - 6); if (e) { e.friendly = false; e.hp = e.maxhp = 900; __es.push(e); } } }; const bu = RW.fx.drawUnder; RW.fx.drawUnder = function (g) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(7,9,20,.75)'; g.fillRect(0, 0, 480, 270); g.restore(); return bu.apply(this, arguments); }; __zone(0, 8); __setAim(150, -6); __step(300, 25); RW.cam.x = P.x - 240; });
 await F.film(p, 'out/heart-final.mp4', 9.5, [[0.3, '__btn(2,true)'], [3.9, '__sp()'], [4.6, '__btn(2,false)']], 30, 'scale=1440:810:flags=neighbor');
 console.log(await p.evaluate(() => __es.map((e) => e.sp + ' dead ' + !!e.dead)), G.errs); await G.close(); })().catch((e) => { console.error(e); process.exit(1); });

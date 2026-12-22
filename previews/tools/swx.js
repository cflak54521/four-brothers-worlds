// © 2026 Isaac Flake. All Rights Reserved.
// films the sword's two shockwave X's, then the star bow's four arrows
const F = require('./film.js');
(async () => { const G = await require('./arena.js')({ width: 1920, height: 1080 }); const p = G.p; await F.setup(p); p.on('console', (m) => { if (m.type() === 'error') console.log('ERR', m.text().slice(0, 300)); });
 await p.evaluate(() => { const bu = RW.fx.drawUnder; window.__shade = 0.8; RW.fx.drawUnder = function (g) { if (__shade) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(7,9,20,' + __shade + ')'; g.fillRect(0, 0, 480, 270); g.restore(); } return bu.apply(this, arguments); }; });
 for (const n of [1, 2]) { await p.evaluate((n) => { const P = RW.player; P.inv[0] = { id: 'v4_heirloom', n: 1 }; P.sel = 0; RW.v4sw.x = n; __zone(0, 10); __setAim(120, -6); __step(80, 25); }, n); await F.film(p, 'out/sword-x-' + n + '.mp4', 6, [[0.5, '__btn(0,true)'], [4.6, '__btn(0,false)']], 30, 'scale=1440:810:flags=neighbor'); }
 for (const n of [1, 2, 3, 4]) { await p.evaluate((n) => { __shade = 0.45; const P = RW.player; P.inv[0] = { id: 'v4_lastconst', n: 1 }; P.sel = 0; RW.v4sb.arrow = n; RW.v4sb.key = ['leo', 'scorpius', 'orion', 'leo'][n - 1]; __zone(3, 2); __setAim(330, -40); __step(60, 30); __btn(2, true); __step(130, 30); }, n); await F.film(p, 'out/bow-arrow-' + n + '.mp4', 5, [[2.7, '__btn(2,false)']], 30, 'scale=1440:810:flags=neighbor'); await p.evaluate(() => __step(150, 30)); }
 console.log(G.errs); await G.close(); })().catch((e) => { console.error(e); process.exit(1); });

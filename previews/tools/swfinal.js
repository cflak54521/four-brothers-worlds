// © 2026 Isaac Flake. All Rights Reserved.
// films the finished sword: left clicks to the right, then to the left, the right click, and the parry
const F = require('./film.js');
(async () => { const G = await require('./arena.js')({ width: 1920, height: 1080 }); const p = G.p; await F.setup(p); p.on('console', (m) => { if (m.type() === 'error') console.log('ERR', m.text().slice(0, 300)); });
 await p.evaluate(() => { const P = RW.player; P.inv[0] = { id: 'v4_heirloom', n: 1 }; P.sel = 0; const bu = RW.fx.drawUnder; RW.fx.drawUnder = function (g) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(7,9,20,.86)'; g.fillRect(0, 0, 480, 270); g.restore(); return bu.apply(this, arguments); }; __zone(0, 10); __setAim(120, -6); __step(80, 25); });
 await F.film(p, 'out/sword-finished-arena.mp4', 12, [[0.8, '__btn(0,true)'], [4.9, '__btn(0,false)'], [6, '__setAim(-120,-40)'], [6.2, '__btn(0,true)'], [9.4, '__btn(0,false)'], [10.2, '__setAim(120,-6)'], [10.4, '__btn(2,true)'], [11.4, '__btn(2,false)'], ], 30, 'scale=1440:810:flags=neighbor');
 console.log(G.errs); await G.close(); })().catch((e) => { console.error(e); process.exit(1); });

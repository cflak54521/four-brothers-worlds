// © 2026 Isaac Flake. All Rights Reserved.
// films the making of a legendary (args: item ids), and saves each legendary's own picture
const F = require('./film.js'), fs = require('fs');
(async () => { const G = await require('./arena.js')({ width: 1920, height: 1080 }); const p = G.p; await F.setup(p); p.on('console', (m) => { if (m.type() === 'error') console.log('ERR', m.text().slice(0, 300)); });
 console.log(await p.evaluate(() => { __zone(0, 8); __setAim(150, -6); __step(200, 25); return [RW.v4legend.DROPS(), Object.keys(RW.v4legend.SIX).map((id) => { const c = RW.v4legend.picOf(id); return id + ' ' + c.width + 'x' + c.height; })]; }));
 const u = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 1560; c.height = 300; const g = c.getContext('2d'); g.fillStyle = '#17141f'; g.fillRect(0, 0, 1560, 300); g.imageSmoothingEnabled = false; Object.keys(RW.v4legend.SIX).forEach((id, i) => { const m = RW.v4legend.picOf(id), k = Math.min(2, 250 / Math.max(m.width, m.height)); g.drawImage(m, i * 260 + 5, 5, m.width * k, m.height * k); }); return c.toDataURL(); }); fs.writeFileSync('m/six.png', Buffer.from(u.split(',')[1], 'base64'));
 for (const id of process.argv.slice(2)) { await p.evaluate(() => { __step(200, 25); RW.cam.x = RW.player.x - 240; }); await F.film(p, 'out/make-' + id + '.mp4', 10, [[0.3, "RW.v4legend.scene('" + id + "', RW.player.x + 6, RW.player.y + 14)"]], 30, 'scale=1440:810:flags=neighbor'); }
 console.log(G.errs); await G.close(); })().catch((e) => { console.error(e); process.exit(1); });

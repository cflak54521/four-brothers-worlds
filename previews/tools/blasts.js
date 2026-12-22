// © 2026 Isaac Flake. All Rights Reserved.
const F = require('./film.js'), fs = require('fs');
(async () => { const G = await require('./arena.js')({ width: 1920, height: 1080 }); const p = G.p; await F.setup(p); p.on('console', (m) => { if (m.type() === 'error') console.log('ERR', m.text().slice(0, 300)); });
 const N = ['Star ring', 'New constellation', 'Flies apart', 'Long rays'];
 for (let b = 1; b <= 4; b++) { await p.evaluate((b) => { RW.v4sb.blast(b); RW.v4sb.key = 'leo'; __zone(5, 2); __setAim(135, -26); __step(20, 30); __btn(2, true); __step(212, 30); }, b);
  await F.film(p, `m/blast${b}.mp4`, 4, [[0.25, '__btn(2,false)']], 30, `scale=2*iw:2*ih:flags=neighbor,drawtext=text='${b}. ${N[b - 1]}':x=16:y=14:fontsize=30:fontcolor=white:borderw=3:bordercolor=black`); await p.evaluate(() => __step(60, 30)); }
 // the timer, outside the arena's no-wait rule
 const u = await p.evaluate(() => { const c = document.getElementById('game'); Object.defineProperty(RW, 'v4noCd', { get: () => false, configurable: true }); __zone(5, 2); __setAim(135, -10); __btn(2, true); __step(214, 30); __btn(2, false); __step(330, 30); return c.toDataURL().slice(22); }); fs.writeFileSync('m/timer.png', Buffer.from(u, 'base64'));
 console.log(G.errs); await G.close(); })().catch((e) => { console.error(e); process.exit(1); });

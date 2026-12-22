// © 2026 Isaac Flake. All Rights Reserved.
// films the finished star bow, and checks its picture and damage
const F = require('./film.js'), fs = require('fs');
(async () => { const G = await require('./arena.js')({ width: 1920, height: 1080 }); const p = G.p; await F.setup(p); p.on('console', (m) => { if (m.type() === 'error') console.log('ERR', m.text().slice(0, 300)); });
 const ic = await p.evaluate(() => { const O = document.createElement('canvas'); O.width = 320; O.height = 160; const g = O.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#1a1820'; g.fillRect(0, 0, 320, 160); g.drawImage(RW.art.icon('v4_lastconst'), 0, 0, 160, 160); g.drawImage(RW.art.icon('v4_lastconst'), 200, 50, 48, 48); return O.toDataURL().slice(22); }); fs.writeFileSync('m/icon.png', Buffer.from(ic, 'base64'));
 await p.evaluate(() => { window.__tot = {}; const d = RW.ent.damage; RW.ent.damage = function (e, n) { const k = Math.round(e.x); __tot[k] = (__tot[k] || 0) + n; return d.apply(this, arguments); }; __zone(5, 2); __setAim(170, 2); __step(60, 25); RW.v4sb.key = 'orion'; });
 const swing = Array.from({ length: 50 }, (_, i) => { const u = i / 49, a = -0.23 - Math.sin(u * Math.PI) * 1.25; return [8.2 + u * 2, `__setAim(${Math.round(Math.cos(a) * 150)},${Math.round(Math.sin(a) * 150)})`]; });
 await F.film(p, 'm/final.mp4', 15.2, [[0.3, '__btn(0,true)'], [2.8, '__btn(0,false);__setAim(145,-34)'], [3.4, '__tot={};__btn(2,true)'], ...swing, [10.7, '__btn(2,false)']], 30);
 console.log('right click damage by dummy', await p.evaluate(() => JSON.stringify(Object.values(__tot).map(Math.round))), G.errs); await G.close(); })().catch((e) => { console.error(e); process.exit(1); });

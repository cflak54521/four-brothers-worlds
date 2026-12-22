// © 2026 Isaac Flake. All Rights Reserved.
const F = require('./film.js');
(async () => { const [a, b] = process.argv.slice(2).map(Number); const G = await require('./arena.js')({ width: 1920, height: 1080 }); const p = G.p; await F.setup(p);
 for (let n = a; n <= b; n++) { const nm = await p.evaluate((n) => { RW.v4sb.pick(n); RW.v4sb.key = RW.v4sb.KEYS[(n - 1) % 4]; __zone(5, 2); __setAim(170, 2); __step(120, 25); return RW.v4sb.LOOKS[n - 1].n; }, n);
  const fps = 30, t0 = Date.now(); await F.film(p, `m/bow${String(n).padStart(2, '0')}.mp4`, 11.6, [[0.3, '__btn(0,true)'], [3, '__btn(0,false);__setAim(145,-34)'], [3.6, '__btn(2,true)'], ...Array.from({ length: 36 }, (_, i) => { const u = i / 35, a = -0.23 - Math.sin(u * Math.PI) * 1.25; return [5.6 + u * 1.7, `__setAim(${Math.round(Math.cos(a) * 150)},${Math.round(Math.sin(a) * 150)})`]; }), [7.45, '__btn(2,false)']], fps, `scale=2*iw:2*ih:flags=neighbor,drawtext=text='${n}. ${nm}':x=16:y=14:fontsize=30:fontcolor=white:borderw=3:bordercolor=black`);
  console.log(n, nm, Math.round((Date.now() - t0) / 1000) + 's', G.errs.length); }
 await G.close(); })().catch((e) => { console.error(e); process.exit(1); });

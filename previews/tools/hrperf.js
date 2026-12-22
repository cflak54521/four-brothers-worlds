// © 2026 Isaac Flake. All Rights Reserved.
// where the Heartrender's frame time goes while charging and while the blade and waves are out
const F = require('./film.js');
(async () => { const G = await require('./arena.js')({ width: 1920, height: 1080 }); const p = G.p; await F.setup(p);
 console.log(await p.evaluate(() => { const P = RW.player, out = []; P.inv[0] = { id: 'v4_heartrender', n: 1 }; P.sel = 0; let ms = 0; const d = RW.v4hg.draw, rt = window.__rt || (() => new Date().getTime()); RW.v4hg.draw = function (g) { const a = rt(); const r = d.apply(this, arguments); g.getImageData && 0; ms += rt() - a; return r; };
  const t = (name, n) => { ms = 0; const a = rt(); __step(n, 16.667); out.push(name + ': ' + ((rt() - a) / n).toFixed(1) + ' ms a frame, the heart part ' + (ms / n).toFixed(1)); };
  __zone(0, 8); __setAim(150, -6); __step(300, 25); t('nothing', 100); __btn(2, true); t('charging, first second', 60); __step(100, 25); t('fully charged', 60); __btn(2, false); t('let go', 20); t('blade', 60); __step(20, 25); t('burst and waves', 60); return out; }), G.errs); await G.close(); })().catch((e) => { console.error(e); process.exit(1); });

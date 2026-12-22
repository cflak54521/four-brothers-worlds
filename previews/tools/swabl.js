// © 2026 Isaac Flake. All Rights Reserved.
// the sword's frame time in the same room, for comparing two versions (ROOT=folder)
const F = require('./film.js');
(async () => { const G = await require('./arena.js')({ width: 1920, height: 1080 }); const p = G.p; await F.setup(p);
 console.log((process.env.ROOT || 'work branch') + '\n' + await p.evaluate(() => { const P = RW.player, out = [], cv = document.getElementById('game'), g = cv.getContext('2d'); P.inv[0] = { id: 'v4_heirloom', n: 1 }; P.sel = 0; __zone(0, 8); __setAim(130, -10); __step(200, 25); const es = []; for (let i = 0; i < 3; i++) { const e = RW.ent.spawnEnemy('crystal_crawler', P.x + 50 + i * 34, P.y - 4); e.friendly = false; e.hp = e.maxhp = 1e9; es.push([e, e.x, e.y]); }
  const T = (nm, n, f) => { const L = []; for (let i = 0; i < n; i++) { if (f) f(i); es.forEach(([e, x, y]) => { e.x = x; e.y = y; e.__stun = 9; }); const a = new Date().getTime(); __step(1, 16.667); g.getImageData(0, 0, 1, 1); L.push(new Date().getTime() - a); } const m = L.reduce((a, b) => a + b, 0) / n; L.sort((a, b) => a - b); out.push('  ' + nm.padEnd(22) + m.toFixed(1) + ' ms, slow frames ' + L[Math.floor(n * 0.9)] + ', worst ' + L[n - 1]); };
  const C = CanvasRenderingContext2D.prototype, S = RW.v4sw, FX = RW.fx, E = RW.ent; const sw = (nm) => { __step(150, 25); T(nm, 330, (i) => { if (i === 0) __btn(0, true); }); __btn(0, false); }; T('holding', 100); sw('all on'); sw('all on');
  { const d = S.draw; S.draw = () => {}; sw('no v4sword draw'); S.draw = d; }
  { const d = E.damage; E.damage = function (e) { return 0; }; sw('no hits at all'); E.damage = d; }
  { const t = FX.text; FX.text = () => {}; sw('no damage numbers'); FX.text = t; }
  { const t = FX.shake; FX.shake = () => {}; sw('no shake'); FX.shake = t; }
  { const t = FX.light; FX.light = () => {}; sw('no lights'); FX.light = t; }
  { const t = RW.v4ripple; RW.v4ripple = () => {}; sw('no ripples'); RW.v4ripple = t; }
  { RW.store.set('v4_wfx', 'off'); sw('no weapon extras (v4vfx)'); RW.store.set('v4_wfx', 'full'); }
  { const g0 = g.createRadialGradient; const f = g.fillRect; sw('all on'); }
  return out.join('\n'); }), G.errs.length ? G.errs : ''); await G.close(); })().catch((e) => { console.error(e); process.exit(1); });

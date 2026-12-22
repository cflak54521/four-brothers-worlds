// © 2026 Isaac Flake. All Rights Reserved.
// which effect calls happen while the Heartrender kills something
const F = require('./film.js');
(async () => { const G = await require('./arena.js')({ width: 1920, height: 1080 }); const p = G.p; await F.setup(p);
 console.log(await p.evaluate(() => { const P = RW.player, out = {}; P.inv[0] = { id: 'v4_heartrender', n: 1 }; P.sel = 0; __zone(0, 8); __setAim(150, -6); __step(100, 25); let on = false; for (const k of Object.keys(RW.fx)) if (typeof RW.fx[k] === 'function' && !/draw|update|step/i.test(k)) { const b = RW.fx[k]; RW.fx[k] = function (...a) { if (on) { const s = (new Error().stack.split('\n')[2] || '').replace(/.*\/(\S+?)\?.*?:(\d+):.*/, '$1:$2'); const n = k + ' ' + s + ' ' + JSON.stringify(a.slice(2)).slice(0, 130); out[n] = (out[n] || 0) + 1; } return b.apply(this, a); }; }
  const e = RW.ent.spawnEnemy('crystal_crawler', P.x + 95, P.y - 6); e.friendly = false; e.hp = e.maxhp = 900; e.v4hrT = performance.now(); on = true; RW.ent.damage(e, 5000, 1, 2, false, '#ff5a6a'); on = false; return Object.keys(out).map((k) => out[k] + 'x ' + k); }), G.errs); await G.close(); })().catch((e) => { console.error(e); process.exit(1); });

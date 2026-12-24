// © 2026 Isaac Flake. All Rights Reserved.
// films the hero running, jumping and turning with the king's helm (bounce, then tumble), then an iron helm; closer in
const F = require('./film.js');
(async () => { const G = await require('./arena.js')({ width: 1920, height: 1080 }); const p = G.p; await F.setup(p); p.on('console', (m) => { if (m.type() === 'error') console.log('ERR', m.text().slice(0, 300)); });
 await p.evaluate(() => { const P = RW.player; for (let i = 0; i < 10; i++) P.inv[i] = null; P.hp = P.maxHp(); window.__set = (h, m, x) => { __zone(0, x); P.armor.head = h; P.look = Object.assign({}, P.look, { topper: 'bare', hat: 'none', shape: 'egg.stubby.' + m }); __step(20, 25); }; });
 const run = [[0.4, "RW.input.press('KeyD')"], [1.2, "RW.input.press('Space')"], [1.5, "RW.input.release('Space')"], [2.2, "RW.input.release('KeyD')"], [2.6, "RW.input.press('KeyA')"], [3.4, "RW.input.press('Space')"], [3.7, "RW.input.release('Space')"], [4.4, "RW.input.release('KeyA')"]];
 let k = 0; for (const [h, m] of [['v4_crownhelm', 'bounce'], ['v4_crownhelm', 'tumble'], ['iron_helm', 'tumble']]) { await p.evaluate(([h, m]) => __set(h, m, 5), [h, m]); await F.film(p, 'out/helm-' + k++ + '.mp4', 4.8, run, 30, 'crop=iw/2:ih/2:iw/4:ih/3,scale=1440:810:flags=neighbor'); }
 console.log(G.errs); await G.close(); })().catch((e) => { console.error(e); process.exit(1); });

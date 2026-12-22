const { open } = require('./sitegame.js'), F = require('./film.js');
(async () => { const G = await open({ width: 1920, height: 1080 }); const p = G.p;
 await p.waitForFunction(() => window.RW && RW.world && RW.world.fg && !(window.V4Load && V4Load.covering), null, { timeout: 90000 }); await p.waitForTimeout(1500);
 const click = (t) => p.evaluate((t) => { const b = [...document.querySelectorAll('button')].find((q) => q.offsetParent && q.textContent.trim().startsWith(t)); if (!b) return 'no ' + t; b.click(); return 'ok ' + t; }, t);
 await p.evaluate(() => { RW.audio.muted = true; }); for (const t of ['Play', 'Create a new character', 'Start your adventure', 'Create world']) { await click(t); await p.waitForTimeout(800); }
 await p.waitForFunction(() => RW.game.playing && !(window.V4Load && V4Load.covering), null, { timeout: 150000 }); await p.waitForTimeout(2500);
 await p.keyboard.press('F9'); await p.waitForTimeout(400); console.log(await click('God mode'), await click('Legendary sword'), await click('Coral')); await p.waitForTimeout(6000); await p.keyboard.press('F9');
 await p.evaluate(() => { const P = RW.player, i = P.inv.findIndex((q) => q && q.id === 'v4_heirloom'); P.sel = i; RW.ui.dirty && RW.ui.dirty(); const ar = RW.v4ammo && RW.v4ammo.ARROWS && RW.v4ammo.ARROWS[0]; if (ar) P.add(ar.id, 50); }); console.log('loading screen still up after 6 s: ' + await p.evaluate(() => !!(window.V4Load && V4Load.covering))); await p.waitForFunction(() => !(window.V4Load && V4Load.covering), null, { timeout: 60000 }); await p.waitForTimeout(1500); await F.setup(p);
 console.log(await p.evaluate(() => JSON.stringify([RW.player.held(), RW.ent.enemies.length, RW.player.x, RW.player.y]).slice(0, 200)));
 await p.evaluate(() => { __setAim(130, -20); __step(40, 25); });
 await p.evaluate(() => { RW.player.inv[0] = { id: 'v4_aegis', n: 1 }; RW.player.sel = 0; __setAim(130, 0); __step(20, 25); });
 await p.evaluate(() => { RW.player.inv[0] = { id: 'v4_heirloom', n: 1 }; RW.player.sel = 0; __setAim(170, -10); __step(60, 25); });
 await F.film(p, 'm/swcave.mp4', 6, [[0.2, '__btn(0,true)'], [2, '__btn(0,false)'], [2.6, '__btn(2,true)'], [3.8, '__btn(2,false)']], 30); await p.evaluate(() => { RW.player.inv[0] = { id: 'v4_heartrender', n: 1 }; __setAim(150, 0); __step(100, 25); });
 await F.film(p, 'm/hrcave2.mp4', 8, [[0.2, '__btn(2,true)'], [2.6, '__btn(2,false)']], 30);
 console.log('errors', G.errs, await p.evaluate(() => (window.V4Errors ? V4Errors.log : []).map((l) => l.s.slice(0, 160)))); await G.close(); })().catch((e) => { console.error(e); process.exit(1); });

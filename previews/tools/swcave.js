// © 2026 Isaac Flake. All Rights Reserved.
const { open } = require('./sitegame.js'), F = require('./film.js');
(async () => { const G = await open({ width: 1920, height: 1080 }); const p = G.p;
 await p.waitForFunction(() => window.RW && RW.world && RW.world.fg && !(window.V4Load && V4Load.covering), null, { timeout: 90000 }); await p.waitForTimeout(1500);
 const click = (t) => p.evaluate((t) => { const b = [...document.querySelectorAll('button')].find((q) => q.offsetParent && q.textContent.trim().startsWith(t)); if (!b) return 'no ' + t; b.click(); return 'ok ' + t; }, t);
 await p.evaluate(() => { RW.audio.muted = true; }); for (const t of ['Play', 'Create a new character', 'Start your adventure', 'Create world']) { await click(t); await p.waitForTimeout(800); }
 await p.waitForFunction(() => RW.game.playing && !(window.V4Load && V4Load.covering), null, { timeout: 150000 }); await p.waitForTimeout(2500);
 await p.keyboard.press('F9'); await p.waitForTimeout(400); console.log(await click('God mode'), await click('Legendary sword'), await click('Coral')); await p.waitForTimeout(6000); await p.keyboard.press('F9');
 await p.evaluate(() => { const P = RW.player, i = P.inv.findIndex((q) => q && q.id === 'v4_heirloom'); P.sel = i; RW.ui.dirty && RW.ui.dirty(); const ar = RW.v4ammo && RW.v4ammo.ARROWS && RW.v4ammo.ARROWS[0]; if (ar) P.add(ar.id, 50); }); await F.setup(p);
 console.log(await p.evaluate(() => JSON.stringify([RW.player.held(), RW.ent.enemies.length, RW.player.x, RW.player.y]).slice(0, 200)));
 await p.evaluate(() => { __setAim(130, -20); __step(40, 25); });
 await F.film(p, 'out/sword-finished-coral-cave.mp4', 13, [[0.4, '__btn(0,true)'], [6.6, '__btn(0,false)'], [8.2, '__btn(0,true);__btn(2,true)'], [8.4, 'RW.player.god=false;RW.player.invulnT=0;window.__hp=RW.player.hp;RW.player.hurt(20,1);window.__hp2=RW.player.hp;RW.player.god=true;__btn(0,false);__btn(2,false)'], [9.6, '__btn(0,true)'], [10, '__btn(0,false)']], 30, 'scale=1440:810:flags=neighbor'); console.log('parry: health', await p.evaluate(() => [__hp, __hp2]));
 console.log('errors', G.errs, await p.evaluate(() => (window.V4Errors ? V4Errors.log : []).map((l) => l.s.slice(0, 160)))); await G.close(); })().catch((e) => { console.error(e); process.exit(1); });

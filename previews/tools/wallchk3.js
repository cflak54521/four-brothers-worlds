// © 2026 Isaac Flake. All Rights Reserved.
// how many of the 15 points of the hero are inside rock: before a shield dash, just after, and a second later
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
 await p.evaluate(() => { RW.player.sel = 5; __step(150, 25); window.__M = {}; });
 const watch = (n) => p.evaluate((n) => { const P = RW.player, S = RW.v4aegisApi.solid; for (let k = 0; k < n; k++) { __step(1, 25); let c = 0; for (let y = 0; y <= 4; y++) for (let x = 0; x <= 2; x++) if (S(P.x + 1 + x * (P.w - 2) / 2, P.y + 1 + y * (P.h - 3) / 4)) c++; __M[c] = (__M[c] || 0) + 1; } return [Math.round(P.x), Math.round(P.y)]; }, n);
 let most = 0, last = null; for (let r = 0; r < 14; r++) { const k = r % 2 ? 'a' : 'd'; await p.keyboard.down(k); for (let j = 0; j < 5; j++) { await p.keyboard.down('Space'); const q = await watch(10); await p.keyboard.up('Space'); await watch(12); if (last) most += Math.abs(q[0] - last[0]); last = q; } await p.keyboard.up(k); }
 console.log('plain walking and jumping, walked', most, 'px. frames by how many of 15 points were in rock:', JSON.stringify(await p.evaluate(() => __M)));
 // after a dash: can he always walk away?
 const res = []; await p.evaluate(() => { RW.player.sel = 0; }); for (let i = 0; i < 24; i++) { const a = await p.evaluate((i) => { __setAim(Math.cos(i * 1.1) * 120, Math.sin(i * 1.1) * 120); __step(90, 25); __btn(0, true); __step(2, 25); __btn(0, false); __step(40, 25); return RW.player.x; }, i); let far = 0; for (const k of ['a', 'd']) { await p.keyboard.down(k); await p.keyboard.down('Space'); const x = await p.evaluate(() => { __step(30, 25); return RW.player.x; }); await p.keyboard.up('Space'); await p.keyboard.up(k); far = Math.max(far, Math.abs(x - a)); } res.push(Math.round(far)); }
 console.log('after 24 dashes, how far he could walk/jump away (px):', res.join(' '));
 console.log('errors', G.errs || ''); await G.close(); })();

// © 2026 Isaac Flake. All Rights Reserved.
// the go-live check: load the page, make a hero and a world, play, enter the arena; the game must still be running each time
const { open } = require('./sitegame.js');
(async () => { const G = await open({ width: 1280, height: 720 }), p = G.p; const stays = async (n) => { const a = await p.evaluate(() => RW.game.time); await p.waitForTimeout(2500); const b = await p.evaluate(() => RW.game.time); console.log(n, 'stays:', b - a > 1); };
 await p.waitForFunction(() => window.RW && RW.world && RW.world.fg && !(window.V4Load && V4Load.covering), null, { timeout: 90000 }); await p.waitForTimeout(1500); await stays('title');
 const click = (t) => p.evaluate((t) => { const b = [...document.querySelectorAll('button')].find((q) => q.offsetParent && q.textContent.trim().startsWith(t)); if (b) b.click(); return !!b; }, t);
 for (const t of ['Play', 'Create a new character', 'Start your adventure', 'Create world']) { await click(t); await p.waitForTimeout(800); }
 await p.waitForFunction(() => RW.game.playing && !(window.V4Load && V4Load.covering), null, { timeout: 150000 }); await stays('world');
 await p.keyboard.press('F9'); await p.waitForTimeout(400); await click('God mode'); await click('Grindmaw'); await p.waitForTimeout(7000); for (let i = 0; i < 12; i++) await p.evaluate(() => { const b = RW.ent.boss; if (b) { b.invuln = 0; RW.ent.damage(b, 1e7, 1, 3, true); } }); await stays('boss killed'); await p.screenshot({ path: 'm/live.png' });
 await p.evaluate(() => RW.v4arena.enter()); await p.waitForTimeout(3500); await stays('arena'); console.log('errors', G.errs, await p.evaluate(() => (window.V4Errors ? V4Errors.log : []).map((l) => l.s.slice(0, 160)))); await G.close(); })().catch((e) => { console.error(e); process.exit(1); });

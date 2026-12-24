// © 2026 Isaac Flake. All Rights Reserved.
// pictures inside each small regular biome of a new world: node smallbio.js
const { open } = require('./sitegame.js');
(async () => { const G = await open({ width: 1280, height: 720 }), p = G.p, errs = [];
  p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Canvas2D')) errs.push(m.text().slice(0, 200)); });
  await p.waitForFunction(() => window.RW && RW.world && RW.world.fg && !(window.V4Load && V4Load.covering), null, { timeout: 90000 }); await p.waitForTimeout(1500);
  const click = (t) => p.evaluate((t) => { const b = [...document.querySelectorAll('button')].find((q) => q.offsetParent && q.textContent.trim().startsWith(t)); if (!b) return 'no'; b.click(); return 'ok'; }, t);
  await p.evaluate(() => { RW.audio.muted = true; }); for (const t of ['Play', 'Create a new character', 'Start your adventure', 'Create world']) { await click(t); await p.waitForTimeout(1500); }
  await p.waitForFunction(() => RW.game.playing && !(window.V4Load && V4Load.covering), null, { timeout: 200000 }); await p.waitForTimeout(2500);
  const L = await p.evaluate(() => (RW.world.meta.v4biomes || []).filter((b) => RW.v4biomes.B[b.id] && !RW.v4biomes.B[b.id].grand).map((b) => [b.id, b.x, b.y, b.ry]));
  console.log(JSON.stringify(L)); let k = 0;
  for (const [id, x, y, ry] of L.slice(0, 4)) {
    await p.evaluate(([x, y]) => { RW.v3test.goTo(x, y); }, [x, y]); await p.waitForTimeout(2500);
    await p.evaluate(([x, y, ry]) => { const W = RW.world, P = RW.player; for (let yy = y; yy < y + ry; yy++) { const q = RW.TILES[W.get(x, yy + 1)]; if (q && q.solid && !RW.TILES[W.get(x, yy)].solid) { P.x = x * 16; P.y = yy * 16 - P.h; break; } } P.vx = P.vy = 0; }, [x, y, ry]);
    await p.waitForTimeout(2500); await p.screenshot({ path: '/tmp/sb' + (k++) + '.jpg', type: 'jpeg', quality: 80 }); console.log(id, await p.evaluate(() => RW.v4biomes.here() && RW.v4biomes.here().id));
  }
  console.log('errs', errs.length, errs.slice(0, 3)); await G.close(); })();

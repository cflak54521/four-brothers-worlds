// © 2026 Isaac Flake. All Rights Reserved.
// takes pictures of the health crystal as it is now (v4hud.js alone, without the game): node crystalnow.js OUTDIR
const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs'), path = require('path');
(async () => { const out = process.argv[2] || '/tmp/crys'; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 420, height: 220 } });
  await p.setContent('<body style="margin:0;background:#17161a"><div id="wrap" style="position:absolute;inset:0"><div id="hotbar" style="position:absolute;left:300px;bottom:10px;width:50px;height:50px"></div><div id="bars"></div></div>');
  await p.evaluate(() => { window.RW = { ui: {}, game: { playing: true }, player: { hp: 100, stamina: 90, maxHp: () => 100, maxStamina: () => 120, spells: [] } }; });
  await p.addScriptTag({ content: fs.readFileSync(path.join(__dirname, '../../four-brothers-world-v4/v4hud.js'), 'utf8') });
  for (const h of [100, 55, 15]) { await p.evaluate((v) => { RW.player.hp = v; }, h); await p.waitForTimeout(2500); await p.screenshot({ path: `${out}/now${h}.png`, clip: { x: 0, y: 64, width: 156, height: 156 } }); }
  await b.close(); })();

// © 2026 Isaac Flake. All Rights Reserved.
// pictures of the 3D sketch: node sketch3d.js OUTDIR PATH_TO_three.module.min.js
const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs'), path = require('path');
(async () => { const out = process.argv[2], lib = fs.readFileSync(process.argv[3]); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('CON', m.text().slice(0, 600)); });
  await p.route('**/three.module.min.js', (r) => r.fulfill({ body: lib, contentType: 'text/javascript' })); await p.goto('file://' + path.join(__dirname, '../sketch-3d.html')); await p.waitForFunction(() => window.sketch, null, { timeout: 90000 });
  const shot = async (n, f) => { await p.evaluate(f); await p.screenshot({ path: `${out}/${n}.png` }); };
  await shot('1start', () => sketch.run(20)); console.log(await p.evaluate(() => JSON.stringify(sketch.info())));
  await shot('2rat', () => { const { B, H } = sketch; B.x = 3.4; B.z = 1; B.st = 'rest'; B.t = 99; B.a = -1.2; sketch.run(25); });
  await shot('2close', () => { const { B, H } = sketch; B.x = H.x + 3.2; B.z = H.z + 1.6; B.a = -2.6; sketch.look(1.2, .12); sketch.run(30); });
  await shot('3walk', () => { sketch.look(3.6, .15); sketch.K.w = 1; sketch.run(45); delete sketch.K.w; });
  await shot('4pond', () => { sketch.H.x = 2; sketch.H.z = -5; sketch.look(2.1, .25); sketch.run(40); });
  await shot('5ship', () => { sketch.H.x = 1; sketch.H.z = 5; sketch.look(.2, .1); sketch.run(40); });
  await shot('6side', () => { sketch.H.x = 0; sketch.H.z = 0; sketch.B.x = 4; sketch.B.z = 0; sketch.B.a = -1.57; sketch.view(); sketch.run(60); });
  await shot('7dark', () => { sketch.view(); sketch.cover(); sketch.run(60); });
  await shot('8fight', () => { sketch.cover(); sketch.look(1.57, .2); sketch.H.a = 1.57; const { B, H } = sketch; B.x = H.x + 2.4; B.z = H.z; B.a = -1.57; B.st = 'rest'; B.t = 99; sketch.run(20); H.a = 1.57; sketch.punch(); sketch.run(8); });
  console.log(await p.evaluate(() => { const s = sketch; s.B.st = 'hunt'; s.B.t = .5; const seen = {}; for (let i = 0; i < 40; i++) { s.run(15); seen[s.B.st] = 1; if (!isFinite(s.H.x + s.B.x + s.H.z)) return 'NaN'; } return JSON.stringify(seen); }));
  await b.close(); })();

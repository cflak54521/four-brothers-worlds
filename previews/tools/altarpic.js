// © 2026 Isaac Flake. All Rights Reserved.
// renders the altar room previews
const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); await p.setContent('<body style="margin:0;background:#000"></body>'); await p.addScriptTag({ content: fs.readFileSync(__dirname + '/altarscene.js', 'utf8') });
 for (const s of (process.argv[2] || 'broken,lava,void,both').split(',')) { const u = await p.evaluate((s) => { const a = altar(s), c = document.createElement('canvas'); c.width = 1920; c.height = 1080; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(a, 0, 0, 1920, 1080); return c.toDataURL(); }, s); fs.writeFileSync('out/altar-' + s + '.png', Buffer.from(u.split(',')[1], 'base64')); } await b.close(); })().catch((e) => { console.error(e); process.exit(1); });

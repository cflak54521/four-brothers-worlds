// © 2026 Isaac Flake. All Rights Reserved.
// opens Stalagmere headless on a stepped clock: await step(n) runs n frames of 1/30 s
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const ROOT = process.env.ROOT || '/home/claude/four-brothers-worlds';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json' };
async function open(o) { o = o || {};
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
    fs.readFile(fs.existsSync(f) && fs.statSync(f).isDirectory() ? f + '/index.html' : f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(f)] || 'text/html' }); r.end(d); }); });
  await new Promise((k) => srv.listen(0, '127.0.0.1', k)); const port = srv.address().port;
  const b = await chromium.launch({ args: ['--mute-audio'] }); const ctx = await b.newContext({ viewport: { width: o.width || 960, height: o.height || 540 }, deviceScaleFactor: +(process.env.DPR || 1) });
  await ctx.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort());
  const p = await ctx.newPage(), errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 300)));
  await p.addInitScript(() => { const rn = performance.now.bind(performance), rr = window.requestAnimationFrame.bind(window); let vt = 0, man = false, off = 0, q = [];
    performance.now = () => (man ? vt : rn()); window.requestAnimationFrame = (cb) => { if (!man) return rr((t) => { if (man) q.push(cb); else cb(t); }); q.push(cb); return q.length; };
    window.__freeze = () => { vt = rn(); man = true; }; window.__step = (n, ms) => { for (let i = 0; i < n; i++) { vt += ms || 1000 / 30; const L = q; q = []; L.forEach((f) => { try { f(vt); } catch (e) { console.error(e); } }); } }; });
  await p.goto(`http://127.0.0.1:${port}/four-brothers-world-v4/index.html`, { waitUntil: 'load', timeout: 120000 });
  if (!process.env.TOWN) await p.evaluate(() => { if (window.RW) RW.v4townStart = false; }).catch(() => 0);   // older tests start in the caves; TOWN=1: in the new town, as in the game
  return { b, p, errs, port, close: async () => { await b.close(); srv.close(); } }; }
module.exports = { open, ROOT };

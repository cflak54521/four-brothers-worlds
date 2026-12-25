// © 2026 Isaac Flake. All Rights Reserved.
// errors while the page loads
const { chromium } = require('playwright'); void chromium; const { open } = require('./sitegame.js'); (async () => { const G = await open({ width: 640, height: 360 }), p = G.p, E = []; p.on('pageerror', (e) => E.push((e.stack || e.message).split('\n').slice(0, 3).join(' '))); await p.reload(); await p.waitForTimeout(9000); console.log(E.slice(0, 6).join('\n') || 'none'); await G.close(); })();

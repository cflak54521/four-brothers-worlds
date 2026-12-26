// © 2026 Isaac Flake. All Rights Reserved.
// the whale's tail alone, quick look without the game: node tail3d.js -> /tmp/t3.ppm
global.RW = {}; require('/home/claude/four-brothers-worlds/four-brothers-world-v4/v4whaletail.js'); const fs = require('fs');
const h = (x, y, s) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 2246822519) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }, n01 = (x, y, s) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, U = u * u * (3 - 2 * u), V = v * v * (3 - 2 * v); return (h(a, b, s) * (1 - U) + h(a + 1, b, s) * U) * (1 - V) + (h(a, b + 1, s) * (1 - U) + h(a + 1, b + 1, s) * U) * V; };
const SK = ['#05090e', '#0a141c', '#0f1f2a', '#162d3a', '#1f3f4d', '#2b5564', '#3c6f7c', '#58909a', '#88bcbc'].map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
const t = Date.now(), T = RW.v4whaletail(n01, 190, 278); console.log('built in', Date.now() - t, 'ms'); const W = 220, H = 310, K = 4, b = Buffer.alloc(W * K * H * K * 3);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = T.at(x, y + 140), c = q ? SK[Math.max(0, Math.min(8, Math.round(q[0] + (n01(x / 9, y / 6, 3) - 0.5) * 1.2)))].map((v) => Math.min(255, v * 1.5)) : [4, 26, 36]; for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) { const k = ((y * K + j) * W * K + x * K + i) * 3; b[k] = c[0]; b[k + 1] = c[1]; b[k + 2] = c[2]; } }
fs.writeFileSync('/tmp/t3.ppm', Buffer.concat([Buffer.from(`P6 ${W * K} ${H * K} 255\n`), b]));

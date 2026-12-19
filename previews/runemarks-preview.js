// © 2026 Isaac Flake. All Rights Reserved.
// preview: glowing carved rune lines on the rock hero, more as you level, each rune's own colour; the rune tablet item
const { open } = require('./sitegame.js'); const fs = require('fs');
(async () => { const { b, p, errs } = await open({ width: 1280, height: 720 }); await p.waitForFunction(() => !V4Load.shown, null, { timeout: 30000 });
  const url = await p.evaluate(() => {
    const A = RW.art, look = A.defaultLook('rock'), S = A.heroSprites('rock', look), fr = S[0][0], w = fr.width, h = fr.height;
    const src = fr.getContext('2d').getImageData(0, 0, w, h).data, body = (x, y) => x >= 0 && y >= 0 && x < w && y < h && src[(y * w + x) * 4 + 3] > 200;
    // 20 rune colours, shallow to deep
    const COL = ['#e8dcc0', '#9a9aa8', '#c0b8a8', '#a8b4c0', '#e09a4a', '#e0ecf4', '#9a6ae8', '#6ae0f4', '#f4d060', '#ff8a70', '#7ae06a', '#ff7a3a', '#f0e8cc', '#8a5ae0', '#5ac8ff', '#ff5a9a', '#5affd0', '#ffd0ff', '#b0ffff', '#d8a0ff'];
    // carved strokes: short angular lines that stay inside the body, one more per rune
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const strokes = []; for (let k = 0; k < 20; k++) { let x, y, tries = 0; do { x = 2 + Math.floor(rnd() * (w - 4)); y = 3 + Math.floor(rnd() * (h - 6)); tries++; } while (!body(x, y) && tries < 200);
      const pts = [[x, y]], dirs = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 1]]; let d = dirs[Math.floor(rnd() * dirs.length)]; for (let s = 0; s < 3 + Math.floor(rnd() * 3); s++) { if (rnd() < 0.35) d = dirs[Math.floor(rnd() * dirs.length)]; const nx = x + d[0], ny = y + d[1]; if (!body(nx, ny) || !body(nx + 1, ny) || !body(nx - 1, ny)) break; x = nx; y = ny; pts.push([x, y]); } strokes.push(pts); }
    const SC = 9, levels = [1, 4, 8, 12, 16, 20], cv = document.createElement('canvas'); cv.width = levels.length * (w * SC + 40) + 260; cv.height = h * SC + 110; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    g.fillStyle = '#07060c'; g.fillRect(0, 0, cv.width, cv.height);
    levels.forEach((n, i) => { const x0 = 20 + i * (w * SC + 40), y0 = 40, c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.drawImage(fr, 0, 0);
      const col = COL[n - 1]; for (let k = 0; k < n; k++) strokes[k].forEach(([x, y]) => { q.fillStyle = col; q.fillRect(x, y, 1, 1); });
      // always-bright glow under the marks
      g.save(); g.globalCompositeOperation = 'lighter'; strokes.slice(0, n).forEach((st) => st.forEach(([x, y]) => { const gr = g.createRadialGradient(x0 + (x + 0.5) * SC, y0 + (y + 0.5) * SC, 1, x0 + (x + 0.5) * SC, y0 + (y + 0.5) * SC, SC * 2.2); gr.addColorStop(0, col + '55'); gr.addColorStop(1, col + '00'); g.fillStyle = gr; g.fillRect(x0 + (x - 2) * SC, y0 + (y - 2) * SC, SC * 5, SC * 5); })); g.restore();
      g.drawImage(c, x0, y0, w * SC, h * SC);
      g.fillStyle = '#cfc6e8'; g.font = '16px monospace'; g.fillText('rune ' + n, x0, y0 + h * SC + 30); g.fillStyle = col; g.fillRect(x0 + 80, y0 + h * SC + 18, 14, 14); });
    // the rune tablet item (32x32 shown 6x)
    { const T = document.createElement('canvas'); T.width = 20; T.height = 24; const q = T.getContext('2d'), px = (x, y, c) => { q.fillStyle = c; q.fillRect(x, y, 1, 1); };
      for (let y = 1; y < 23; y++) for (let x = 2; x < 18; x++) { const e = x === 2 || x === 17 || y === 1 || y === 22; px(x, y, e ? '#2a2630' : (x + y) % 7 === 0 ? '#5a5462' : y < 6 ? '#6a6472' : '#4a4452'); }
      px(2, 1, '#07060c'); px(17, 1, '#07060c'); px(2, 22, '#07060c'); px(17, 22, '#07060c'); px(3, 2, '#7a7482');
      [[9, 5], [9, 6], [9, 7], [9, 8], [9, 9], [10, 9], [11, 10], [12, 11], [8, 10], [7, 11], [6, 12], [9, 12], [9, 13], [9, 14], [8, 15], [10, 15], [7, 16], [11, 16], [9, 18]].forEach(([x, y]) => px(x, y, '#9a6ae8'));
      const x0 = cv.width - 220, y0 = 50; g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x0 + 60, y0 + 70, 4, x0 + 60, y0 + 70, 90); gr.addColorStop(0, 'rgba(154,106,232,0.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x0 - 40, y0 - 30, 200, 200); g.restore();
      g.drawImage(T, x0, y0, 120, 144); g.fillStyle = '#cfc6e8'; g.font = '16px monospace'; g.fillText('a found rune', x0, y0 + 180); }
    g.fillStyle = '#cfc6e8'; g.font = '16px monospace'; g.fillText('rune marks: glowing carved lines, one more per rune, in the current rune\'s colour, always bright', 20, 22);
    return cv.toDataURL(); });
  fs.writeFileSync('rune-marks-preview.png', Buffer.from(url.split(',')[1], 'base64')); console.log('errs', errs.slice(0, 3)); await b.close(); })();

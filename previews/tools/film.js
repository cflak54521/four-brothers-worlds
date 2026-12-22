// © 2026 Isaac Flake. All Rights Reserved.
// films the canvas on the stepped clock. acts: [[time, fn-string]] run in the page; returns jpeg/png frames piped to ffmpeg
const { spawn } = require('child_process');
exports.film = async function (p, out, secs, acts, fps, vf) { fps = fps || 30;
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'png', '-r', String(fps), '-i', '-', '-vf', vf || 'scale=2*iw:2*ih:flags=neighbor', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]);
  const done = new Promise((k) => ff.on('close', k)); const N = Math.round(secs * fps), L = (acts || []).slice(); const CH = 15;
  for (let i = 0; i < N; i += CH) { const now = L.filter((a) => a[0] * fps < i + CH); now.forEach((a) => L.splice(L.indexOf(a), 1));
    const u = await p.evaluate(({ i, CH, N, fps, now }) => { const c = document.getElementById('game'), o = []; for (let j = i; j < Math.min(N, i + CH); j++) { now.forEach((a) => { if (Math.round(a[0] * fps) === j) (0, eval)(a[1]); }); __step(1, 1000 / fps / 2); __step(1, 1000 / fps / 2); o.push(c.toDataURL('image/png').slice(22)); } return o; }, { i, CH, N, fps, now });
    for (const s of u) if (!ff.stdin.write(Buffer.from(s, 'base64'))) await new Promise((k) => ff.stdin.once('drain', k)); }
  ff.stdin.end(); await done; };
// helpers in the page: stand in a zone, aim at a world offset, hold buttons
exports.setup = async (p) => { await setup0(p); await p.waitForTimeout(400); };
const setup0 = (p) => p.evaluate(() => { const M = RW.input.mouse, cv = document.getElementById('game'); window.__aim = null;
  window.__setAim = (dx, dy) => { __aim = [dx, dy]; }; const mw = RW.mouseWorld; RW.mouseWorld = () => (__aim ? { x: RW.player.x + 6 + __aim[0], y: RW.player.y + 12 + __aim[1] } : mw());
  window.__btn = (b, on) => { if (on) RW.input.press('Mouse' + b); else RW.input.release('Mouse' + b); };
  window.__zone = (z, off) => { const P = RW.player; P.x = (8 + z * 64 + (off || 4)) * 16; P.y = 70 * 16 - P.h - 1; P.vx = P.vy = 0; RW.cam.x = P.x - RW.view.w / 2; RW.cam.y = P.y - RW.view.h / 2; }; const C2 = CanvasRenderingContext2D.prototype, ft = C2.fillText; const cv2 = document.getElementById('game').getContext('2d'), f2 = cv2.fillText; cv2.fillText = function (x) { if (/DPS|Total|Talk/.test(x)) return; return f2.apply(this, arguments); }; __freeze(); });

// © 2026 Isaac Flake. All Rights Reserved.
// tests the sword's parry: shots fly back, enemies near you are stunned, the wait ends with a glint
const F = require('./film.js'), fs = require('fs');
(async () => { const G = await require('./arena.js')({ width: 1920, height: 1080 }); const p = G.p; await F.setup(p);
 const u = await p.evaluate(() => { const P = RW.player, E = RW.ent, c = document.getElementById('game'), O = document.createElement('canvas'); O.width = 1920; O.height = 810; const g = O.getContext('2d'); let i = 0; const shot = () => { g.drawImage(c, (i % 4) * 480, Math.floor(i / 4) * 270); i++; };
  P.inv[0] = { id: 'v4_heirloom', n: 1 }; P.sel = 0; __zone(0, 10); __setAim(120, -6); __step(60, 25); const e = E.spawnEnemy('crystal_crawler', P.x + 70, P.y - 4); e.friendly = false; __step(4, 25); const dm = []; const D = E.damage; E.damage = function (q, n) { if (q === e) dm.push(Math.round(n)); return D.apply(this, arguments); }; e.hp = e.maxhp = 1e6;
  for (let k = 0; k < 3; k++) E.shots.push({ x: P.x + 60 + k * 14, y: P.y + 4 - k * 8, vx: -40, vy: 0, life: 5, owner: 'e', dmg: 10, kind: 'orb' }); __btn(0, true); __btn(2, true); __step(4, 25); shot(); __btn(0, false); __btn(2, false);
  let h = null; const inside = RW.v4sw; inside.parried(e); const own = E.shots.map((q) => q.owner + ' ' + Math.round(q.vx)); const st = e.__stun, x0 = e.x; for (let k = 0; k < 8; k++) { __step(3, 25); shot(); } const st2 = e.__stun; inside.ready(); for (let k = 0; k < 3; k++) { __step(4, 25); shot(); }
  return [O.toDataURL().slice(22), { own, st, st2, moved: Math.round(e.x - x0), dm }]; }); fs.writeFileSync('m/parry.png', Buffer.from(u[0], 'base64')); console.log(JSON.stringify(u[1]), G.errs); await G.close(); })().catch((e) => { console.error(e); process.exit(1); });

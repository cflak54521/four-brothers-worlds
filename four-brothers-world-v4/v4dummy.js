// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere (this site, Caleb 2026-12-19): the Admin Dummy, a training dummy that never dies, for trying weapons.
//  * F9 admin menu only > "Admin dummy": it stays where you place it (saved per world) and comes back when you're near; stands on the floor in front of you. It takes every hit (damage numbers show) but its
//    health never goes down, it never moves and never hurts you. Above it: damage in the last hit and damage per second
//    (over the last 3 s), and the total since it was placed. "Remove training dummies" takes them all away.
(function (RW) {
  'use strict';
  const P = RW.player, E = RW.ent, TS = RW.TILE || 16; if (!P || !E || !RW.SPECIES) return;
  const ID = 'v4_dummy', BIG = 1e9;
  RW.SPECIES[ID] = { id: ID, type: 'monsters', name: 'Admin Dummy', world: 'rock', role: 'enemy', status: 'hidden', w: 18, h: 34, hp: BIG, dmg: 0, speed: 0, behavior: 'v4dummy',
    art: Object.assign({}, (RW.SPECIES.creepy_fish || {}).art || {}), blurb: 'A straw dummy for practice. It never falls.' };
  E.behaviors = E.behaviors || {};
  E.behaviors.v4dummy = function (e) { e.vx = 0; e.vy = 0; const K = e.v4k || 1; e.w = 18 * K; e.h = 34 * K; if (e.homeX != null) { e.x = e.homeX; e.y = e.homeY; }
    // (Caleb 2026-12-20: a better hitbox) the box matches the drawing at any size: arms to arms, head to foot
    if (!e.hitbox) e.hitbox = () => { const k = e.v4k || 1, cx = e.x + e.w / 2, by = e.y + e.h; return { x: cx - 12 * k, y: by - 37 * k, w: 24 * k, h: 37 * k }; }; e.harmless = true; e.customDraw = true; e.hp = e.maxhp = BIG; };
  const LOG = new Map();   // dummy -> [[time, damage], ...]
  const bD = E.damage;
  E.damage = function (e, n) { const isD = e && e.sp === ID; const r = bD.apply(this, arguments);
    if (isD) { e.hp = e.maxhp = BIG; e.dead = false; const now = performance.now() / 1000, L = LOG.get(e) || []; L.push([now, Math.max(0, +n || 0)]); while (L.length && now - L[0][0] > 3) L.shift(); LOG.set(e, L); e.__last = +n || 0; e.__tot = (e.__tot || 0) + (+n || 0); e.__wob = 1; }
    return r; };
  if (E.kill) { const bK = E.kill; E.kill = function (e) { if (e && e.sp === ID) { e.hp = e.maxhp = BIG; e.dead = false; return; } return bK.apply(this, arguments); }; }
  // (Caleb 2026-12-19: stay where placed) the spots are saved for this world and the dummies come back when you're near
  const WD = RW.world, KEY = () => 'v4dummies@' + (WD.def && WD.def.store);
  const spots = () => { try { return JSON.parse(RW.store.get(KEY(), '[]')) || []; } catch (e) { return []; } };
  function saveAll() { try { const L = (E.enemies || []).filter((e) => e.sp === ID && !e.dead).map((e) => [Math.round(e.homeX), Math.round(e.homeY), e.v4k || 1]); const old = spots().filter(([x, y]) => !L.some(([a, b]) => a === x && b === y) && Math.hypot(x - P.x, y - P.y) > 70 * TS); RW.store.set(KEY(), JSON.stringify(old.concat(L))); } catch (e) { /* not saved */ } }
  let chk = 0; const bU = E.updateEnemies;
  E.updateEnemies = function (dt) { try { if ((chk -= dt) <= 0) { chk = 1; spots().forEach(([x, y, k]) => { k = k || 1; if (Math.hypot(x - P.x, y - P.y) > 60 * TS) return; if ((E.enemies || []).some((e) => e.sp === ID && !e.dead && Math.abs(e.homeX - x) < 2 && Math.abs(e.homeY - y) < 2)) return;
      const e = E.spawnEnemy(ID, x, y); if (e) { e.homeX = x; e.homeY = y; e.v4k = k; e.w = 18 * k; e.h = 34 * k; e.hp = e.maxhp = BIG; e.harmless = true; e.customDraw = true; e.showBar = 0; } }); } } catch (e) { /* next second */ } return bU.apply(this, arguments); };
  // stand it exactly on the floor under its middle (big ones too)
  function settle(e) { const W2 = RW.world, sol = (px, py) => W2.solid && W2.solid(Math.floor(px / TS), Math.floor(py / TS)); const mx = e.x + e.w / 2; let y = e.y, n = 0;
    while (!sol(mx, y + e.h + 0.5) && n++ < 400) y += 1; n = 0; while (sol(mx, y + e.h - 0.5) && n++ < 400) y -= 1; e.y = e.homeY = y; }
  function spawn(k) { k = k || 1; const f = P.face || 1; let tx = Math.floor((P.x + P.w / 2) / TS) + f * 3, ty = Math.floor((P.y + P.h) / TS);
    for (let k = 0; k < 12 && !(RW.world.solid && RW.world.solid(tx, ty)); k++) ty++;   // stand it on the floor
    const x = tx * TS + 8 - 9 * k, y = ty * TS - 34 * k, e = E.spawnEnemy(ID, x, y); if (!e) return; e.homeX = x; e.homeY = y; e.v4k = k; e.w = 18 * k; e.h = 34 * k; settle(e); e.hp = e.maxhp = BIG; e.harmless = true; e.customDraw = true; e.showBar = 0;
    saveAll(); RW.ui && RW.ui.toast && RW.ui.toast('Admin dummy placed' + (k > 1 ? ' (' + (k >= 6 ? 'boss-sized' : 'big') + ')' : '') + '. It never dies and stays here.'); }
  function clear() { (E.enemies || []).forEach((e) => { if (e.sp === ID) { e.dead = true; e.hp = 0; } }); E.enemies = (E.enemies || []).filter((e) => e.sp !== ID); LOG.clear(); try { RW.store.set(KEY(), '[]'); } catch (e) { /* */ } RW.ui && RW.ui.toast && RW.ui.toast('Admin dummies removed.'); }
  // the drawing: a post, cross arms, a straw body and a sack head with a red target; it wobbles when hit
  const bX = E.drawExtra;
  E.drawExtra = function (g, cam) {
    const r = bX ? bX.apply(this, arguments) : undefined;
    try { const now = performance.now() / 1000; (E.enemies || []).forEach((e) => { if (e.sp !== ID || e.dead) return; e.__wob = Math.max(0, (e.__wob || 0) - 0.04);
      const bx = Math.round(e.x + e.w / 2 - cam.x), by = Math.round(e.y + e.h - cam.y), tilt = Math.sin(now * 30) * 3 * e.__wob;
      const K = e.v4k || 1; g.save(); g.translate(bx, by); g.rotate(tilt * 0.03); g.scale(K, K);
      g.fillStyle = '#5a3e26'; g.fillRect(-1, -34, 3, 34);            // post
      g.fillStyle = '#6a4a2e'; g.fillRect(-11, -24, 23, 3);           // arms
      g.fillStyle = '#c8a860'; g.fillRect(-7, -25, 15, 16); g.fillStyle = '#a88848'; for (let i = 0; i < 4; i++) g.fillRect(-6 + i * 4, -25, 1, 16);   // straw body
      g.fillStyle = '#d8c8a0'; g.fillRect(-6, -36, 13, 11); g.fillStyle = '#b8a878'; g.fillRect(-6, -27, 13, 2);   // sack head
      g.fillStyle = '#c02030'; g.fillRect(-3, -34, 7, 7); g.fillStyle = '#f0e8d8'; g.fillRect(-2, -33, 5, 5); g.fillStyle = '#c02030'; g.fillRect(0, -31, 1, 1);   // target
      g.fillStyle = '#3a2a18'; g.fillRect(-8, -2, 17, 2); g.restore();
      // damage per second over the last 3 s, and the last hit
      const L = LOG.get(e) || [], t0 = now - 3; while (L.length && L[0][0] < t0) L.shift(); const sum = L.reduce((a, q) => a + q[1], 0), span = L.length ? Math.max(1, now - L[0][0]) : 1, dps = L.length ? Math.round(sum / span) : 0;
      e.__dps = dps; if (e.v4arena && e.v4group) return;   /* (this site) in the arena a group of dummies shows one combined number instead */
      g.font = '12px VT323, monospace'; g.textAlign = 'center'; const TY = by - 36 * (e.v4k || 1) - 8;   // (Caleb) bigger text
      const t1 = 'DPS ' + dps.toLocaleString() + (e.__last ? '  ·  last ' + Math.round(e.__last).toLocaleString() : '');
      g.fillStyle = '#0c0a10'; g.fillText(t1, bx + 1, TY + 1); g.fillStyle = '#ffe9b0'; g.fillText(t1, bx, TY);
      if (e.__tot) { const t2 = 'Total ' + Math.round(e.__tot).toLocaleString(); g.fillStyle = '#0c0a10'; g.fillText(t2, bx + 1, TY - 11); g.fillStyle = '#c8b898'; g.fillText(t2, bx, TY - 12);  /* (Caleb) total damage too */ } }); } catch (err) { /* only a look */ }
    return r; };
  RW.v4dummy = { spawn, clear, ID };
})(window.RW);

// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere (this site, Caleb 2026-12-19): the summoner's legendary crown-helm, Crown of the Drowned King.
//  * Worn in the head slot: a small bone crown with a beating heart gem, sitting on the cap. Always there while worn.
//  * Its helper: a crown of 12 blades in abyss purple, turning round you on a tilted ring (the back ones pass behind you).
//    When an enemy comes within 3 blocks, the nearest blades dart out, strike, and come back, leaving trails.
//  * It gets the full set of weapon effects too (v4vfx.js).
//  * For now it comes from the F9 test menu.
(function (RW) {
  'use strict';
  const P = RW.player, E = RW.ent, A = RW.art, R = RW.register, FX = RW.fx;
  if (!P || !E || !A || !R || !R.item) return;
  const ID = 'v4_crownhelm', TS = RW.TILE || 16, DMG = 100 /* (Caleb 2026-12-20) */, REACH = 3 * TS, WEAK_R = 8 * TS, WEAK = 0.4, N = 12, VIO = '180,120,255';
  R.item({ id: ID, name: 'Crown of the Drowned King', kind: 'armor', stack: 1, slot: 'head', def: 6, tier: 'legend', v4own: true, icon: { s: 'helm', a: '#d8d0bc', b: '#c02040' },
    desc: 'Legendary summoner crown. Wear it: a crown of 12 abyss blades turns round you and strikes anything that comes within 3 blocks.' });
  const ICON = (() => { const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'), r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    r(2, 9, 12, 4, '#d8d0bc'); r(2, 12, 12, 1, '#a89e88'); [[2, 2], [5, 3], [7, 5], [10, 3], [13, 2]].forEach(([x, h], i) => { r(x, 9 - h, 1 + (i === 2 ? 1 : 0), h, '#e8e0cc'); r(x, 9 - h, 1, 1, '#ffffff'); }); r(7, 9, 2, 3, '#c02040'); r(7, 9, 1, 1, '#ff7090'); c.__noHD = true; return c; })();
  const baseIcon = A.icon; A.icon = function (id) { if (id === ID) return ICON; return baseIcon.apply(this, arguments); }; if (A.icons) A.icons[ID] = ICON;
  const wearing = () => !!(P.armor && P.armor.head === ID);
  const pc = () => ({ x: P.x + P.w / 2, y: P.y + P.h / 2 });
  const foes = () => (E.enemies || []).filter((e) => !e.dead && !e.friendly && !e.dummy).concat(E.boss && !E.boss.dead ? [E.boss] : []);
  const boxOf = (e, qx, qy) => (e.hitbox ? e.hitbox(qx, qy) : e)   /* (this site) a long body answers for the point asked about */, ctr = (e) => { const b = boxOf(e); return { x: b.x + b.w / 2, y: b.y + b.h / 2, r: Math.max(b.w, b.h) / 2 }; };
  const AU = RW.audio;
  function snd() { try { if (!AU || !AU.ctx || AU.muted) return; const C = AU.ctx, t = C.currentTime, out = AU.sfxGain || AU.master, o = C.createOscillator(), g = C.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(1400 + Math.random() * 300, t); o.frequency.exponentialRampToValueAtTime(600, t + 0.1); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.02, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.16); } catch (e) { /* only a sound */ } }
  // ---------------- the blades ----------------
  const B = []; for (let i = 0; i < N; i++) B.push({ i, st: 'orbit', t: 0, x: 0, y: 0, cd: Math.random() * 0.3, tr: [] });
  let spin = 0, pickT = 0;
  // (Caleb 2026-12-19) the ring floats above your head, wider, and the blades are larger
  const ringAt = (b, c) => { const a = spin + b.i / N * Math.PI * 2, top = P.y + P.h - P.h * (P.scale ? P.scale() : 1); return { x: c.x + Math.cos(a) * 30, y: top - 16 + Math.sin(a) * 7, a, front: Math.sin(a) > 0 }; };
  const bUp = E.updateShots;
  E.updateShots = function (dt) {
    const r = bUp.apply(this, arguments);
    try { dt = dt || 0.016; if (!wearing() || P.dead || !(RW.game && RW.game.playing)) { B.forEach((b) => { b.st = 'orbit'; b.tr.length = 0; }); return r; }
      const c = pc(); spin += dt * 1.4; pickT -= dt;
      // send the nearest free blades at enemies within reach
      if (pickT <= 0) { pickT = 0.09; const near = foes().filter((e) => { const q = ctr(e); return Math.hypot(q.x - c.x, q.y - c.y) < REACH + q.r; });
        if (near.length) { const e = near[(Math.random() * near.length) | 0], q = ctr(e), free = B.filter((b) => b.st === 'orbit' && b.cd <= 0).sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y))[0];
          if (free) { free.st = 'go'; free.t = 0; free.tgt = e; free.sx = free.x; free.sy = free.y; } } }
      B.forEach((b) => { const o = ringAt(b, c); b.front = o.front; b.cd -= dt;
        if (b.st === 'orbit') { b.x = o.x; b.y = o.y; b.ang = o.a + Math.PI / 2; b.tr.length = 0; return; }
        b.tr.push([b.x, b.y]); if (b.tr.length > 8) b.tr.shift(); b.t += dt;
        if (b.st === 'go') { const q = b.tgt && !b.tgt.dead ? ctr(b.tgt) : { x: b.sx, y: b.sy }, u = Math.min(1, b.t / 0.16); const side = Math.sign(q.x - c.x) || 1, bow = Math.sin(u * Math.PI), nx = b.sx + (q.x - b.sx) * u + side * bow * 22, ny = b.sy + (q.y - b.sy) * u - bow * 18;   /* (Caleb 2026-12-20) the blade swings out round you, not through you */ b.ang = Math.atan2(ny - b.y, nx - b.x); b.x = nx; b.y = ny; b.front = true;
          if (u >= 1) { if (b.tgt && !b.tgt.dead) { const n = Math.round(DMG * (P.dmgMul ? P.dmgMul() : 1) * (0.9 + Math.random() * 0.2)); E.damage(b.tgt, n, Math.sign(q.x - c.x) || 1, 2, Math.random() < 0.08, '#c8a8ff'); snd(); } b.st = 'back'; b.t = 0; b.bx = b.x; b.by = b.y; } }
        else { const u = Math.min(1, b.t / 0.22); { const side = Math.sign(b.bx - c.x) || 1, bow = Math.sin(u * Math.PI); b.x = b.bx + (o.x - b.bx) * u + side * bow * 22; b.y = b.by + (o.y - b.by) * u - bow * 18; } b.ang = Math.atan2(o.y - b.y, o.x - b.x) + Math.PI; if (u >= 1) { b.st = 'orbit'; b.cd = 0.35; } } });
      if (FX.light) FX.light(c.x, c.y - 10, 0.25, 0.15, 0.4);
    } catch (e) { /* next frame */ }
    return r;
  };
  // ---------------- drawing ----------------
  function blade(g, x, y, a, back) { g.save(); g.translate(x, y); g.scale(1.7, 1.7); g.translate(-x, -y); blade1(g, x, y, a, back); g.restore(); }   // larger
  function blade1(g, x, y, a, back) { const dx = Math.cos(a), dy = Math.sin(a); g.globalAlpha = back ? 0.55 : 1;
    for (let k = -4; k <= 5; k++) { g.fillStyle = k > 3 ? '#ffffff' : back ? '#5a3a8a' : k > 0 ? '#c8a8ff' : '#8a5ae0'; g.fillRect(x + dx * k, y + dy * k, 1, 1); if (k < 3 && k > -2) { g.fillStyle = back ? '#3a2260' : '#6a3ab0'; g.fillRect(Math.round(x + dx * k - dy), Math.round(y + dy * k + dx), 1, 1); } }
    g.fillStyle = '#d8d0bc'; g.fillRect(Math.round(x - dx * 5 - dy * 1.5), Math.round(y - dy * 5 + dx * 1.5), 1, 1); g.fillRect(Math.round(x - dx * 5 + dy * 1.5), Math.round(y - dy * 5 - dx * 1.5), 1, 1); g.globalAlpha = 1; }
  const bUnder = FX.drawUnder;
  FX.drawUnder = function (g, cam) { try { if (wearing() && !P.dead) B.forEach((b) => { if (!b.front && b.st === 'orbit') blade(g, b.x - cam.x, b.y - cam.y, b.ang, true); }); } catch (e) { /* only a look */ } return bUnder.apply(this, arguments); };
  // the crown itself, drawn on your cap (the game's own helmet is not drawn under it)
  const bDP = E.drawPlayer;
  E.drawPlayer = function (g, cam, p) {
    if (p !== P || !wearing()) return bDP.apply(this, arguments);
    const keep = P.armor.head; P.armor.head = null; let r; try { r = bDP.apply(this, arguments); } finally { P.armor.head = keep; }
    try { const c = pc(), h = P.h * (P.scale ? P.scale() : 1), x = Math.round(c.x - 5 - cam.x), y = Math.round(P.y + P.h - h - cam.y - 3), t = performance.now() / 1000, rr = (a, b, w, hh, col) => { g.fillStyle = col; g.fillRect(x + a, y + b, w, hh); };
      rr(0, 0, 10, 2, '#d8d0bc'); rr(0, 1, 10, 1, '#a89e88'); [0, 2, 5, 7, 9].forEach((k, i) => { const hh = i === 2 ? 3 : i % 2 ? 2 : 1; rr(k, -hh, 1, hh, '#e8e0cc'); rr(k, -hh, 1, 1, '#ffffff'); });
      const b = Math.max(0, Math.sin(t * 6)) ** 4; rr(4, 0, 2, 2, '#c02040'); rr(4, 0, 1, 1, b > 0.5 ? '#ffb0c0' : '#ff7090'); } catch (e) { /* only a look */ }
    return r;
  };
  const bOver = FX.drawOver;
  FX.drawOver = function (g, cam) {
    const r = bOver.apply(this, arguments);
    try { if (wearing() && !P.dead) { const ox = -cam.x, oy = -cam.y; g.save(); g.globalCompositeOperation = 'lighter';
        B.forEach((b) => { b.tr.forEach(([x, y], k) => { g.globalAlpha = (k + 1) / b.tr.length * 0.6; g.fillStyle = 'rgb(' + VIO + ')'; g.fillRect(Math.round(x + ox), Math.round(y + oy), 1, 1); }); });
        B.forEach((b) => { if (!b.front && b.st === 'orbit') return; const gr = g.createRadialGradient(b.x + ox, b.y + oy, 0, b.x + ox, b.y + oy, 7); gr.addColorStop(0, 'rgba(' + VIO + ',0.45)'); gr.addColorStop(1, 'rgba(' + VIO + ',0)'); g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(b.x + ox - 7, b.y + oy - 7, 14, 14); });
        g.globalCompositeOperation = 'source-over'; B.forEach((b) => { if (!b.front && b.st === 'orbit') return; blade(g, b.x + ox, b.y + oy, b.ang, false); });
        // the heart gem's glow
        const c = pc(), h = P.h * (P.scale ? P.scale() : 1), t = performance.now() / 1000, bt = Math.max(0, Math.sin(t * 6)) ** 4, gx = c.x + ox, gy = P.y + P.h - h + oy - 2; g.globalCompositeOperation = 'lighter'; const g2 = g.createRadialGradient(gx, gy, 0, gx, gy, 5 + bt * 5); g2.addColorStop(0, 'rgba(255,60,90,' + (0.5 + bt * 0.4) + ')'); g2.addColorStop(1, 'rgba(255,60,90,0)'); g.fillStyle = g2; g.fillRect(gx - 10, gy - 10, 20, 20);
        g.restore(); } } catch (e) { /* only a look */ }
    return r;
  };
  // (Caleb 2026-12-20) the crown is armour, so instead of moves it has passives: its blades strike by themselves (above), and
  // every enemy within 8 blocks of you is weakened: it hits you 40% softer. A small violet mark floats over each one.
  const weakNear = (e) => { if (!e || e.friendly) return false; const q = ctr(e), c = pc(); return Math.hypot(q.x - c.x, q.y - c.y) < WEAK_R; };
  const bHurt = P.hurt; if (typeof bHurt === 'function') P.hurt = function (d, dir, src) { try { if (wearing() && typeof d === 'number' && d > 0) { const hit = typeof src === 'string' ? foes().some((f) => f.sp === src && weakNear(f)) : !!(src && typeof src === 'object' && (src.hp != null || src.sp) && weakNear(src)); if (hit) d = Math.max(1, Math.round(d * (1 - WEAK)));   /* only hits from a weakened enemy, never a fall or drowning */ } } catch (e2) { /* */ } return bHurt.call(this, d, dir, src); };
  const bOver2 = FX.drawOver;
  FX.drawOver = function (g, cam) { const r = bOver2.apply(this, arguments); if (!wearing() || P.dead) return r; g.save(); try { const t = performance.now() / 1000; g.globalCompositeOperation = 'lighter';
      foes().forEach((e) => { if (!weakNear(e)) return; const b = boxOf(e), x = Math.round(b.x + b.w / 2 - cam.x), y = Math.round(b.y - 6 - cam.y + Math.sin(t * 3 + b.x) * 1.2); g.globalAlpha = 0.55 + 0.25 * Math.sin(t * 4); g.fillStyle = 'rgb(' + VIO + ')'; [[0, 0], [-1, -1], [1, -1], [-2, -2], [2, -2], [0, 2], [-1, 1], [1, 1], [-2, 0], [2, 0]].forEach(([dx, dy]) => g.fillRect(x + dx, y + dy, 1, 1)); });   /* a little downward chevron: weakened */
    } catch (e) { /* only a look */ } finally { g.restore(); } return r; };
  RW.v4crown = { give() { P.add(ID, 1); RW.ui && RW.ui.dirty && RW.ui.dirty(); RW.ui && RW.ui.toast && RW.ui.toast('Crown of the Drowned King: wear it (head slot) and its 12 blades guard you.'); }, ID, wearing };
})(window.RW);

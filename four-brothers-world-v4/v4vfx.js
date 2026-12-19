// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere (this site, Caleb 2026-12-19: "add much more unnecessary vfx to all the weapons"): extra effects on top of the
// four legendaries (sword, staff, bow, shield), each in its own colours.
//  * While held: a glowing aura, motes orbiting you, a constant stream of rising sparks, little lightning crackles between
//    the motes, a glow on the ground under you, and afterimages of you when you move fast.
//  * Every attack (left or right click): a flash and a burst of sparks at your weapon, and a ring.
//  * Every hit: a big burst, two rings, sparks shooting out, glyphs/stars popping, a small shake; crits flash the screen.
//  * Every kill: an explosion of light, a shockwave, a column of sparks.
(function (RW) {
  'use strict';
  const P = RW.player, E = RW.ent, FX = RW.fx; if (!P || !E || !FX) return;
  const THEME = {
    v4_heirloom: { c: ['#ffffff', '#efe4ff', '#b88cff', '#7a3aff', '#3a1a8a'], rgb: '170,110,255', glyph: '#efe4ff' },
    v4_runestaff: { c: ['#ffffff', '#efe4ff', '#c8a8ff', '#9a5aff', '#5a2ab0'], rgb: '180,120,255', glyph: '#e0d0ff' },
    v4_lastconst: { c: ['#ffffff', '#e0ecff', '#9ab8ff', '#5a7aff', '#1a2a6a'], rgb: '110,160,255', glyph: '#ffffff' },
    v4_aegis: { c: ['#ffffff', '#ffd0d8', '#ff5070', '#b84aff', '#5a1030'], rgb: '255,70,110', glyph: '#ffb0c0' } };
  const theme = () => { const h = P.held && P.held(); return h && THEME[h.id] ? THEME[h.id] : null; };
  const pc = () => ({ x: P.x + P.w / 2, y: P.y + P.h / 2 });
  const pick = (a) => a[(Math.random() * a.length) | 0];
  const MAXP = 900; const parts = () => (FX.parts ? FX.parts.length : 0);
  const spawn = (o) => { if (parts() < MAXP && FX.spawn) FX.spawn(o); };
  function burst(x, y, th, n, sp, life) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = sp * (0.3 + Math.random() * 0.7); spawn({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, life: life * (0.6 + Math.random() * 0.6), color: pick(th.c), add: true, kind: i % 4 ? 'spark' : 'glow', size: i % 5 ? 1 : 2, drag: 0.92 }); } }
  const RINGS = [], POPS = [], ARCS = [], GHOSTS = [];
  const ring = (x, y, th, r, d, w) => RINGS.push({ x, y, rgb: th.rgb, r, d, w: w || 2, t: 0 });
  // ---------------- every attack ----------------
  let wasA = false, wasU = false, ghostT = 0, arcT = 0, killSeen = new WeakSet();
  const bAct = P.actions;
  P.actions = function (dt) {
    const r = bAct.apply(this, arguments);
    try { const th = theme(), I = RW.input, blocked = RW.ui && RW.ui.blocking && RW.ui.blocking(); if (!th || !I || !I.act || blocked || P.dead) { wasA = wasU = false; return r; }
      const a = I.act('attack'), u = I.act('use'), c = pc(), m = RW.mouseWorld ? RW.mouseWorld() : { x: c.x + P.face * 50, y: c.y }, ang = Math.atan2(m.y - c.y, m.x - c.x), wx = c.x + Math.cos(ang) * 14, wy = c.y + Math.sin(ang) * 14;
      if ((a && !wasA) || (u && !wasU)) { burst(wx, wy, th, 22, 180, 0.45); ring(wx, wy, th, 26, 0.3, 2); FX.light && FX.light(wx, wy, 1, 0.8, 1); }
      if (a || u) { for (let i = 0; i < 2; i++) spawn({ x: wx + (Math.random() - 0.5) * 8, y: wy + (Math.random() - 0.5) * 8, vx: Math.cos(ang) * 120 + (Math.random() - 0.5) * 60, vy: Math.sin(ang) * 120 + (Math.random() - 0.5) * 60, life: 0.3, color: pick(th.c), add: true, kind: 'spark', size: 1, drag: 0.9 }); }
      wasA = a; wasU = u;
    } catch (e) { /* only a look */ }
    return r;
  };
  // ---------------- every hit, every kill ----------------
  const bDmg = E.damage;
  E.damage = function (e, n, dir, kn, crit) {
    const r = bDmg.apply(this, arguments);
    try { const th = theme(); if (th && e && e !== P) { const b = e.hitbox ? e.hitbox() : e, x = b.x + b.w / 2, y = b.y + b.h / 2, big = n > 600 || crit;
        burst(x, y, th, big ? 40 : 18, big ? 320 : 220, 0.5); ring(x, y, th, 20 + Math.min(60, n / 30), 0.35, 2); ring(x, y, th, 34 + Math.min(80, n / 20), 0.5, 1);
        for (let k = 0; k < (big ? 3 : 1); k++) POPS.push({ x: x + (Math.random() - 0.5) * 20, y: y - 6 - Math.random() * 10, t: 0, g: (Math.random() * 6) | 0, col: th.glyph });
        FX.light && FX.light(x, y, 1.2, 1, 1.4); if (FX.shake) FX.shake(big ? 2.5 : 1, 0.08);
        if (crit) { FX.flashA = Math.max(FX.flashA || 0, 0.18); FX.flashC = th.c[2]; }
        if ((e.dead || e.hp <= 0) && !killSeen.has(e)) { killSeen.add(e); burst(x, y, th, 70, 420, 0.9); ring(x, y, th, 90, 0.6, 3); ring(x, y, th, 140, 0.8, 1); FX.flashA = Math.max(FX.flashA || 0, 0.22); FX.flashC = th.c[1]; if (FX.shake) FX.shake(4, 0.25);
          for (let i = 0; i < 24; i++) spawn({ x: x + (Math.random() - 0.5) * 10, y, vx: (Math.random() - 0.5) * 30, vy: -150 - Math.random() * 260, life: 0.8 + Math.random() * 0.5, color: pick(th.c), add: true, kind: 'glow', size: 2, drag: 0.97 }); } } } catch (x) { /* only a look */ }
    return r;
  };
  // ---------------- while held: aura, orbiting motes, rising sparks, crackles, afterimages ----------------
  const bUp = E.updateShots;
  E.updateShots = function (dt) {
    const r = bUp.apply(this, arguments);
    try { const th = theme(); dt = dt || 0.016;
      RINGS.forEach((q) => (q.t += dt)); for (let i = RINGS.length - 1; i >= 0; i--) if (RINGS[i].t > RINGS[i].d) RINGS.splice(i, 1);
      POPS.forEach((q) => (q.t += dt)); for (let i = POPS.length - 1; i >= 0; i--) if (POPS[i].t > 0.7) POPS.splice(i, 1);
      ARCS.forEach((q) => (q.t += dt)); for (let i = ARCS.length - 1; i >= 0; i--) if (ARCS[i].t > 0.12) ARCS.splice(i, 1);
      GHOSTS.forEach((q) => (q.t += dt)); for (let i = GHOSTS.length - 1; i >= 0; i--) if (GHOSTS[i].t > 0.35) GHOSTS.splice(i, 1);
      if (!th || P.dead || !(RW.game && RW.game.playing)) return r;
      const c = pc();
      if (Math.random() < dt * 30) spawn({ x: c.x + (Math.random() - 0.5) * P.w * 1.6, y: P.y + P.h - Math.random() * 4, vx: (Math.random() - 0.5) * 20, vy: -40 - Math.random() * 60, life: 0.7 + Math.random() * 0.5, color: pick(th.c), add: true, kind: Math.random() < 0.3 ? 'glow' : 'spark', size: 1, drag: 0.98 });
      FX.light && FX.light(c.x, c.y, 0.35, 0.3, 0.45);
      arcT -= dt; if (arcT <= 0) { arcT = 0.18 + Math.random() * 0.5; const t = performance.now() / 1000, a1 = t * 2.4 + Math.floor(Math.random() * 6) * 1.047, a2 = a1 + 1.047 * (1 + ((Math.random() * 2) | 0)); ARCS.push({ a1, a2, t: 0, rgb: th.rgb }); }
      ghostT -= dt; if (Math.abs(P.vx) > 160 && ghostT <= 0) { ghostT = 0.05; GHOSTS.push({ x: P.x, y: P.y, w: P.w, h: P.h, t: 0, rgb: th.rgb }); }
    } catch (e) { /* only a look */ }
    return r;
  };
  const GLY = [[[1,0],[1,1],[1,2],[1,3],[0,1],[2,2]],[[0,0],[1,1],[2,2],[2,0],[0,2],[1,3]],[[0,0],[0,1],[0,2],[0,3],[1,1],[2,0]],[[1,0],[0,1],[2,1],[1,2],[1,3]],[[0,0],[2,0],[1,1],[1,2],[0,3],[2,3]],[[0,1],[1,0],[2,1],[1,2],[0,3],[2,3]]];
  const bUnder = FX.drawUnder;
  FX.drawUnder = function (g, cam) {
    try { const th = theme(); if (th && !P.dead) { const c = pc(), x = c.x - cam.x, y = P.y + P.h - cam.y, t = performance.now() / 1000;   // a glow on the ground under you (kept to the floor line, nothing on the ground)
        g.save(); g.globalCompositeOperation = 'lighter'; g.beginPath(); g.rect(x - 60, y - 40, 120, 40); g.clip(); g.translate(x, y); g.scale(1, 0.3); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 40); gr.addColorStop(0, 'rgba(' + th.rgb + ',' + (0.35 + 0.1 * Math.sin(t * 3)) + ')'); gr.addColorStop(1, 'rgba(' + th.rgb + ',0)'); g.fillStyle = gr; g.fillRect(-40, -40, 80, 80); g.restore(); }
      GHOSTS.forEach((q) => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 * (1 - q.t / 0.35); g.fillStyle = 'rgb(' + q.rgb + ')'; g.fillRect(Math.round(q.x - cam.x), Math.round(q.y - cam.y), q.w, q.h); g.restore(); }); } catch (e) { /* only a look */ }
    return bUnder.apply(this, arguments);
  };
  const bOver = FX.drawOver;
  FX.drawOver = function (g, cam) {
    const r = bOver.apply(this, arguments);
    try { const th = theme(), t = performance.now() / 1000, ox = -cam.x, oy = -cam.y; g.save(); g.globalCompositeOperation = 'lighter';
      if (th && !P.dead) { const c = pc(), cx = c.x + ox, cy = c.y + oy;
        // the aura
        const gr = g.createRadialGradient(cx, cy, 2, cx, cy, 34 + 4 * Math.sin(t * 4)); gr.addColorStop(0, 'rgba(' + th.rgb + ',0.22)'); gr.addColorStop(0.6, 'rgba(' + th.rgb + ',0.08)'); gr.addColorStop(1, 'rgba(' + th.rgb + ',0)'); g.fillStyle = gr; g.fillRect(cx - 40, cy - 40, 80, 80);
        // six motes orbiting you, on a tilted ring
        const pts = []; for (let i = 0; i < 6; i++) { const a = t * 2.4 + i * 1.047, x = cx + Math.cos(a) * 20, y = cy + Math.sin(a) * 7 - 2; pts.push([x, y]); const front = Math.sin(a) > 0; g.globalAlpha = front ? 1 : 0.45; g.fillStyle = th.c[front ? 0 : 2]; g.fillRect(Math.round(x), Math.round(y), front ? 2 : 1, front ? 2 : 1); const g2 = g.createRadialGradient(x, y, 0, x, y, 6); g2.addColorStop(0, 'rgba(' + th.rgb + ',0.5)'); g2.addColorStop(1, 'rgba(' + th.rgb + ',0)'); g.fillStyle = g2; g.fillRect(x - 6, y - 6, 12, 12); }
        g.globalAlpha = 1;
        // lightning crackles between motes
        ARCS.forEach((q) => { const p1 = [cx + Math.cos(q.a1) * 20, cy + Math.sin(q.a1) * 7 - 2], p2 = [cx + Math.cos(q.a2) * 20, cy + Math.sin(q.a2) * 7 - 2]; g.strokeStyle = 'rgba(255,255,255,' + (1 - q.t / 0.12) + ')'; g.lineWidth = 1; g.beginPath(); g.moveTo(p1[0], p1[1]); for (let k = 1; k < 5; k++) { const u = k / 5; g.lineTo(p1[0] + (p2[0] - p1[0]) * u + (Math.random() - 0.5) * 6, p1[1] + (p2[1] - p1[1]) * u + (Math.random() - 0.5) * 6); } g.lineTo(p2[0], p2[1]); g.stroke(); }); }
      RINGS.forEach((q) => { const a = q.t / q.d; g.strokeStyle = 'rgba(' + q.rgb + ',' + (1 - a) + ')'; g.lineWidth = q.w; g.beginPath(); g.arc(q.x + ox, q.y + oy, q.r * (0.2 + 0.8 * Math.sqrt(a)), 0, Math.PI * 2); g.stroke(); });
      POPS.forEach((q) => { const a = q.t / 0.7, s = 2 + a * 2; g.globalAlpha = 1 - a; g.fillStyle = q.col; GLY[q.g].forEach(([u, v]) => g.fillRect(Math.round(q.x + ox + (u - 1) * s), Math.round(q.y + oy - a * 14 + (v - 2) * s), Math.ceil(s), Math.ceil(s))); }); g.globalAlpha = 1;
      g.restore(); } catch (e) { /* only a look */ }
    return r;
  };
})(window.RW);

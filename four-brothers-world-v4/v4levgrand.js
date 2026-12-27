// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere (this site, Caleb 2026-12-18): the Leviathan's grand attacks and cleaner movement.
//  * One new grand attack per stage, picked at random from the ones its stage has, about every 40 s. No warnings (learn
//    them), big screen shakes, each about half your health; the music goes quiet, then a big hit.
//    1  Beam: black core, violet edge, one slow 6 s sweep across the whole chamber floor.
//    2  Whirlpool: 5 s, it circles you and closes in, a strong pull toward its glowing jaws (spiral lines, swirling sand,
//       bubbles, darker water in the middle); only a dash breaks free; then it just ends.
//    3  Bone rain: lines of 16 big bone spears fall above you for a few seconds; they stick and block your way until it ends.
//    4  Wall dive: it dives into the nearest wall, travels hidden (no hint), and bursts out near you leaving a huge crater
//       (the wall stays broken for good); rocks fly everywhere, a shockwave rings out, and it lunges straight at you once.
//  * Faster paced: its moves come about 50% more often, with shorter pauses. Turns at 30% of the old rate.
//  * New name: The Abyssal Sovereign. Its title card shows at its first roar. A big bone-white boss bar at the bottom with
//    its name carved in.
//  * Cleaner movement: it keeps a steady speed (no jitter) and steers away from its own body, so it doesn't cross itself.
//  * The legendary sword does half damage to it, and glows brighter near it (it resonates).
(function (RW) {
  'use strict';
  const E = RW.ent, P = RW.player, WD = RW.world;
  if (!E || !P || !WD || !E.updateBoss) return;
  const LEV = 'gemscale_leviathan', K = 3, NSEG = 100, GAPW = 66, EVERY = 40;
  const isLev = (b) => b && b.sp === LEV && WD.def && WD.def.id === 'rock' && b.segs && !b.dead;
  const head = (b) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
  const pc = () => ({ x: P.x + P.w / 2, y: P.y + P.h / 2 });
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const segR = (i) => (34 - 24 * Math.pow(i / NSEG, 1.3)) * K;
  const arena = () => { const c = WD.meta && WD.meta.arena, T = RW.TILE; return c ? { cx: c.cx * T + 8, cy: c.cy * T + 8, rx: c.rx * T, ry: c.ry * T } : null; };
  const half = () => Math.round((P.maxHp ? P.maxHp() : 100) * 0.5);
  const hitP = (d, from) => { if (P.dead || P.invulnT > 0) return; P.hurt(d, Math.sign(pc().x - from) || 1, 'leviathan_grand');   /* its own name: v3s38 drops 'leviathan' hits that aren't from the head */ };
  const shake = (a, t) => RW.fx && RW.fx.shake && RW.fx.shake(a, t);
  const sfx = (n) => RW.audio && RW.audio.sfx && RW.audio.sfx(n);

  // its own steering and body (the same chain as the rest of its code)
  function follow(b) { let x0 = b.x + b.w / 2, y0 = b.y + b.h / 2; for (const s of b.segs) { const dx = s.x - x0, dy = s.y - y0, d = Math.hypot(dx, dy) || 1; s.x = x0 + dx / d * GAPW; s.y = y0 + dy / d * GAPW; x0 = s.x; y0 = s.y; } }
  function steer(b, dt, tx, ty, spd, turn) { const h = head(b); let da = Math.atan2(ty - h.y, tx - h.x) - (b.ang || 0); if (!(Math.abs(da) < 99)) da = da % 6.2832 || 0; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283;
    b.ang = (b.ang || 0) + clamp(da, -turn * dt, turn * dt); if (RW.v3levNeck) RW.v3levNeck(b); moveHead(b, h.x + Math.cos(b.ang) * spd * dt, h.y + Math.sin(b.ang) * spd * dt, dt); }
  function moveHead(b, nx, ny, dt) { const h = head(b); b.vx = (nx - h.x) / Math.max(dt, 1e-4); b.vy = (ny - h.y) / Math.max(dt, 1e-4); b.x = nx - b.w / 2; b.y = ny - b.h / 2; follow(b); }

  // ---- music: quiet, then the big hit ----
  function hush(on) { try { const A = RW.audio; if (!A || !A.ctx || !A.music) return; A.music.gain.setTargetAtTime(on ? 0.02 : 0.22, A.ctx.currentTime, on ? 0.15 : 0.6); } catch (e) { /* no music */ } }
  function bigHit() { sfx('roar'); sfx('break'); shake(14, 0.6); if (RW.fx) { RW.fx.flashA = 0.35; RW.fx.flashC = '#b89aff'; } }

  // ---- the attacks ----
  const G = {};
  G.beam = { dur: 7.2, start(b, m) { const a = arena(); m.side = pc().x < a.cx ? 1 : -1; m.hitT = 0; },
    run(b, m, dt) { const a = arena(); // rise to the top of the chamber, on the far side from you
      if (m.t < 1.2) { steer(b, dt, a.cx, a.cy - a.ry * 0.35, 900, 3); return; }   // rises toward the middle of the chamber
      if (m.a0 == null) { const h = head(b), fy = a.cy + a.ry * 0.8, near = h.x < a.cx ? -1 : 1; m.a0 = Math.atan2(fy - h.y, a.cx + near * a.rx * 0.95 - h.x); m.a1 = Math.atan2(fy - h.y, a.cx - near * a.rx * 0.95 - h.x); if (Math.abs(m.a1 - m.a0) > Math.PI) m.a1 += m.a1 < m.a0 ? 6.283 : -6.283; }   // (Caleb) one slow sweep across the whole chamber floor
      const k = clamp((m.t - 1.2) / 6, 0, 1); m.beamA = m.a0 + (m.a1 - m.a0) * (k * k * (3 - 2 * k)); m.on = m.t < 7.2;
      if (!m.big) { m.big = 1; bigHit(); }
      const h = head(b); b.ang = m.beamA; moveHead(b, h.x - Math.cos(m.beamA) * 10 * dt, h.y - Math.sin(m.beamA) * 10 * dt, dt);
      // the beam: from the jaws, long enough to cross the chamber
      const L = Math.max(a.rx, a.ry) * 2.4, p = pc(), dx = p.x - h.x, dy = p.y - h.y, along = dx * Math.cos(m.beamA) + dy * Math.sin(m.beamA), off = Math.abs(-dx * Math.sin(m.beamA) + dy * Math.cos(m.beamA));
      m.minOff = Math.min(m.minOff == null ? 1e9 : m.minOff, along > 0 ? off : 1e9); m.hitT -= dt; if (m.on && along > 0 && along < L && off < 40 && m.hitT <= 0) { m.hitT = 1; hitP(half(), h.x); shake(8, 0.3); }
      if (RW.fx && Math.random() < dt * 30) shake(2, 0.05);
    },
    draw(g, b, m, ox, oy) { if (!m.beamA || m.t < 1.2) return; const h = head(b), a = arena(), L = Math.max(a.rx, a.ry) * 2.4, fl = 0.85 + 0.15 * Math.sin(m.t * 40);
      g.save(); g.translate(h.x + ox, h.y + oy); g.rotate(m.beamA);
      g.globalCompositeOperation = 'lighter'; [[120, 'rgba(110,40,220,0.10)'], [92, 'rgba(150,80,255,0.22)'], [74, 'rgba(200,150,255,0.45)']].forEach(([w, c]) => { g.fillStyle = c; g.fillRect(0, -w * fl / 2, L, w * fl); });
      g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(4,0,10,0.95)'; g.fillRect(0, -30 * fl, L, 60 * fl);   // the black core
      g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(230,210,255,0.8)'; g.fillRect(0, -31 * fl, L, 2); g.fillRect(0, 29 * fl, L, 2);   // violet-white edges
      g.restore(); } };
  G.whirl = { dur: 5.6, start(b, m) { const p = pc(), h = head(b); m.big = 0; m.ang = Math.atan2(h.y - p.y, h.x - p.x); m.hitT = 0; m.cx = p.x; m.cy = p.y; },
    run(b, m, dt) { const cx = m.cx, cy = m.cy, R = 420 - 300 * clamp(m.t / 5, 0, 1);   // it circles round where you were, closing in
      if (!m.big) { m.big = 1; bigHit(); }
      m.ang += dt * 2.6; const h0 = head(b); if (Math.hypot(h0.x - cx, h0.y - cy) > R * 1.6) steer(b, dt, cx + Math.cos(m.ang) * R, cy + Math.sin(m.ang) * R, 1700, 6); else moveHead(b, h0.x + (cx + Math.cos(m.ang) * R - h0.x) * Math.min(1, dt * 6), h0.y + (cy + Math.sin(m.ang) * R - h0.y) * Math.min(1, dt * 6), dt), b.ang = m.ang + Math.PI / 2;
      if (P.v3dashT > 0 || P.dashT > 0) m.free = 1;   // (Caleb) only a dash breaks free
      if (m.t < 5 && !m.free) { const p = pc(), hh = head(b), dx = hh.x - p.x, dy = hh.y - p.y, d = Math.hypot(dx, dy) || 1, f = 1100;   // a strong pull toward its jaws, swirling
        P.vx += (dx / d * f - dy / d * f * 0.8) * dt; P.vy += (dy / d * f + dx / d * f * 0.8) * dt;
        const h = head(b); m.hitT -= dt; if (Math.hypot(p.x - h.x, p.y - h.y) < 110 && m.hitT <= 0) { m.hitT = 1.2; hitP(half(), h.x); shake(10, 0.3); } }
      if (RW.fx && RW.fx.spawn && Math.random() < dt * 40) { const an = Math.random() * 6.283, r = 40 + Math.random() * 520; RW.fx.spawn({ x: cx + Math.cos(an) * r, y: cy + Math.sin(an) * r, vx: -Math.sin(an) * 260, vy: Math.cos(an) * 260, life: 0.6, color: Math.random() < 0.5 ? '#6a7ad8' : '#b8c8ff', add: true, kind: 'glow', size: 1 }); }
    },
    draw(g, b, m, ox, oy) { if (m.t > 5.2) return; const k = Math.min(1, m.t / 0.6) * (m.t > 4.6 ? (5.2 - m.t) / 0.6 : 1); g.save(); g.translate(m.cx + ox, m.cy + oy); g.globalCompositeOperation = 'lighter';
      // darker water in the middle
      { const gr = g.createRadialGradient(0, 0, 10, 0, 0, 380); gr.addColorStop(0, 'rgba(0,0,6,' + 0.7 * k + ')'); gr.addColorStop(1, 'rgba(0,0,6,0)'); g.globalCompositeOperation = 'source-over'; g.fillStyle = gr; g.fillRect(-400, -400, 800, 800); g.globalCompositeOperation = 'lighter'; }
      // swirling sand and rising bubbles
      for (let i = 0; i < 70; i++) { const u = (i * 0.61803) % 1, r = 50 + u * 520, an = u * 40 - m.t * (3.5 - u * 2), x = Math.cos(an) * r, y = Math.sin(an) * r; g.fillStyle = i % 3 ? 'rgba(190,170,130,' + 0.35 * k + ')' : 'rgba(170,200,255,' + 0.5 * k + ')'; if (i % 3) g.fillRect(x, y, 3, 2); else { g.beginPath(); g.arc(x, y - ((m.t * 60 + i * 13) % 80), 2.5, 0, 6.283); g.stroke && (g.strokeStyle = 'rgba(190,215,255,' + 0.6 * k + ')'); g.lineWidth = 1; g.stroke(); } }
      for (let i = 0; i < 5; i++) { g.strokeStyle = 'rgba(120,140,255,' + 0.16 * k + ')'; g.lineWidth = 6; g.beginPath(); for (let t = 0; t < 1; t += 0.02) { const r = 30 + t * 560, an = t * 9 - m.t * 3 + i * 1.256; const x = Math.cos(an) * r, y = Math.sin(an) * r * 0.8; t ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
      g.restore();
      // a glow on its jaws
      { const h = head(b), gr = g.createRadialGradient(h.x + ox, h.y + oy, 4, h.x + ox, h.y + oy, 120); gr.addColorStop(0, 'rgba(150,180,255,' + 0.55 * k + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(h.x + ox - 120, h.y + oy - 120, 240, 240); g.restore(); } } };
  G.bones = { dur: 6, start(b, m) { m.big = 0; m.sp = []; m.next = 0; },
    run(b, m, dt) { const a = arena(); if (!m.big) { m.big = 1; bigHit(); }
      { const p = pc(); steer(b, dt, p.x + 300, p.y - 520, 300, 2); }   // hangs above you
      m.next -= dt; if (m.t < 4.2 && m.next <= 0) { m.next = 0.45; const p = pc(), ang = Math.random() < 0.5 ? 0 : (Math.random() - 0.5) * 0.6, n = 16, gap = 52, x0 = p.x + (Math.random() - 0.5) * 300;   // a line of spears
        for (let i = 0; i < n; i++) { const x = x0 + (i - n / 2) * gap * Math.cos(ang); m.sp.push({ x, y: p.y - 620 - i * 14, vy: 0, t: 0, hit: false, stuck: 0 }); } sfx('swing'); }
      m.sp.forEach((s) => { if (s.stuck) { s.stuck += dt; return; } s.t += dt; s.vy = Math.min(1400, s.vy + 2600 * dt); s.y += s.vy * dt;
        const tx = Math.floor(s.x / RW.TILE), ty = Math.floor((s.y + 24) / RW.TILE); if (WD.solid && WD.solid(tx, ty)) { s.stuck = 0.01; if (Math.random() < 0.3) sfx('break'); }
        const p = pc(); if (!s.hit && Math.abs(p.x - s.x) < 14 + P.w / 2 && Math.abs(p.y - s.y) < 44 + P.h / 2) { s.hit = true; hitP(Math.round(half() * 0.4), s.x); shake(5, 0.15); } });
      // (Caleb) stuck spears stay and block your way: you can't walk through them
      m.sp.forEach((s) => { if (!s.stuck) return; const p = pc(); if (Math.abs(p.x - s.x) < 7 + P.w / 2 && p.y > s.y - 50 && p.y < s.y + 40) { const side = p.x < s.x ? -1 : 1; P.x = s.x + side * (7 + P.w / 2) - P.w / 2; if (Math.sign(P.vx) === -side) P.vx = 0; } });
      if (m.t > this.dur - 0.6) m.sp.forEach((s) => { s.stuck = Math.max(s.stuck, 1); });
    },
    draw(g, b, m, ox, oy) { m.sp.forEach((s) => { const al = m.t > 5.4 ? Math.max(0, (6 - m.t) / 0.6) : 1; g.save(); g.globalAlpha = al; g.translate(s.x + ox, s.y + oy); g.scale(1.5, 1.5);   /* bigger */
      g.fillStyle = '#d8d0c0'; g.beginPath(); g.moveTo(0, 30); g.lineTo(4, 6); g.lineTo(3, -26); g.lineTo(-3, -26); g.lineTo(-4, 6); g.closePath(); g.fill();   // a bone spear, point down
      g.fillStyle = '#9a9080'; g.fillRect(-1, -24, 2, 40); g.fillStyle = '#f0ead8'; g.fillRect(-4, -30, 8, 5);
      if (!s.stuck) { g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(150,170,255,0.25)'; g.fillRect(-2, -70, 4, 44); }
      g.restore(); }); } };
  G.dive = { dur: 9, start(b, m) { const a = arena(), h = head(b), p = pc(); m.inA = Math.atan2((h.y - a.cy) / a.ry, (h.x - a.cx) / a.rx); m.outA = Math.atan2((p.y - a.cy) / a.ry, (p.x - a.cx) / a.rx); m.big = 0; m.ph = 0; m.hitT = 0; m.rocks = []; },
    run(b, m, dt) { const a = arena(), T = RW.TILE;
      const carve = (x, y, r) => { const tx0 = Math.floor((x - r) / T), tx1 = Math.floor((x + r) / T), ty0 = Math.floor((y - r) / T), ty1 = Math.floor((y + r) / T), air = RW.T && RW.T.air; if (air == null) return;
        for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) { if ((tx * T + 8 - x) ** 2 + (ty * T + 8 - y) ** 2 > r * r) continue; const id = WD.get(tx, ty), t = RW.TILES[id]; if (!t || !t.solid || id === (RW.T.bedrock)) continue;
          WD.setTile(tx, ty, air); if (Math.random() < 0.06) m.rocks.push({ x: tx * T + 8, y: ty * T + 8, vx: (Math.random() - 0.5) * 500, vy: -200 - Math.random() * 400, t: 0 }); } };   // the wall stays broken for good
      const h = head(b);
      if (m.ph === 0) { const tx = a.cx + Math.cos(m.inA) * (a.rx + 260), ty = a.cy + Math.sin(m.inA) * (a.ry + 260); steer(b, dt, tx, ty, 1800, 3); carve(h.x, h.y, 120); const u = ((h.x - a.cx) / a.rx) ** 2 + ((h.y - a.cy) / a.ry) ** 2; if (u > 1.08 || m.t > 3.5) { m.ph = 1; m.t2 = 0; sfx('break'); shake(10, 0.4); } }
      else if (m.ph === 1) { m.t2 += dt; // underground: it swings round to the other side, hidden
        let dA = m.outA - m.inA; if (!(Math.abs(dA) < 99)) dA = dA % 6.2832 || 0; while (dA > Math.PI) dA -= 6.283; while (dA < -Math.PI) dA += 6.283; const an = m.inA + dA * clamp(m.t2 / 1.1, 0, 1); moveHead(b, a.cx + Math.cos(an) * (a.rx + 200), a.cy + Math.sin(an) * (a.ry + 200), dt); b.ang = Math.atan2(a.cy - head(b).y, a.cx - head(b).x); carve(head(b).x, head(b).y, 60); if (m.t2 > 1.1) { m.ph = 2; m.t3 = 0; m.big = 0; } }
      else { m.t3 += dt; if (!m.big) { m.big = 1; bigHit(); m.ring = 0.01; carve(h.x, h.y, 280);   /* (Caleb) a huge crater */ for (let i = 0; i < 26; i++) m.rocks.push({ x: h.x, y: h.y, vx: (Math.random() - 0.5) * 900, vy: (Math.random() - 0.7) * 800, t: 0 }); }
        const p = pc(); b.ang = Math.atan2(p.y - h.y, p.x - h.x) * 0.15 + b.ang * 0.85; moveHead(b, h.x + Math.cos(b.ang) * 1500 * dt, h.y + Math.sin(b.ang) * 1500 * dt, dt); carve(h.x, h.y, 60);   // the lunge
        if (m.t3 > 2.6) m.t = 99;
        m.hitT -= dt; if (Math.hypot(p.x - h.x, p.y - h.y) < 100 && m.hitT <= 0) { m.hitT = 2; hitP(half(), h.x); shake(12, 0.4); } }
      if (m.ring) { m.ring += dt; const p = pc(), d = Math.hypot(p.x - head(b).x, p.y - head(b).y), rr = m.ring * 900; if (!m.ringHit && Math.abs(d - rr) < 40 && m.ring < 0.8) { m.ringHit = 1; hitP(Math.round(half() * 0.5), head(b).x); } }
      m.rocks.forEach((r) => { r.t += dt; r.vy += 1400 * dt; r.x += r.vx * dt; r.y += r.vy * dt; }); m.rocks = m.rocks.filter((r) => r.t < 1.6);
    },
    draw(g, b, m, ox, oy) { m.rocks.forEach((r) => { g.fillStyle = r.t > 1.2 ? 'rgba(90,80,70,' + (1.6 - r.t) / 0.4 + ')' : '#6a6058'; g.fillRect(r.x + ox - 4, r.y + oy - 4, 8, 7); g.fillStyle = '#8a8070'; g.fillRect(r.x + ox - 4, r.y + oy - 4, 8, 2); });
      if (m.ring && m.ring < 0.8) { const h = head(b), rr = m.ring * 900; g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(200,170,255,' + (0.8 - m.ring) + ')'; g.lineWidth = 10; g.beginPath(); g.arc(h.x + ox, h.y + oy, rr, 0, 6.283); g.stroke(); g.restore(); } } };
  const BY_STAGE = [null, 'beam', 'whirl', 'bones', 'dive'];

  // ---- the loop: outermost, so a grand attack takes over the boss while it runs ----
  const baseUp = E.updateBoss;
  E.updateBoss = function (dt) {
    const b = E.boss;
    if (!isLev(b) || b.state === 'emerge' || b.state === 'dying') { if (b && !b.v4g) hush(false); return baseUp.apply(this, arguments); }
    if (b.v4g) { const m = b.v4g; m.t += dt; try { G[m.id].run(b, m, dt); } catch (e) { console.error(e); m.t = 99; } if (m.t >= G[m.id].dur) { b.v4g = null; hush(false); b.state = 'cruise'; } return; }
    b.v4gT = (b.v4gT == null ? EVERY * 0.5 : b.v4gT) - dt;
    if (b.v4gT <= 0 && !b.v3xf && b.state !== 'v3m') { b.v4gT = EVERY; const ids = BY_STAGE.slice(1, (b.stage || 1) + 1), id = ids[(Math.random() * ids.length) | 0]; b.v4g = { id, t: 0 }; G[id].start(b, b.v4g); hush(true); return; }
    // (Caleb) faster paced: about 50% more often, shorter pauses between attacks
    if (b.state === 'cruise') b.st = (b.st || 0) + dt * 0.5; if (b.state !== 'emerge') { b.v3sT = (b.v3sT || 0) + dt * 0.5; b.v3uT = (b.v3uT || 0) + dt * 0.5; }
    // the title card at its first roar
    if (b.state === 'roar' && !b.v4card) { b.v4card = 1; const U = RW.ui; if (U && baseBanner) baseBanner.call(U, NAME, SUB); }
    // cleaner movement: steady speed, and it steers away from its own body
    const h0 = head(b); const r = baseUp.apply(this, arguments); if (!isLev(b) || b.v4g) return r;
    const h1 = head(b), dx = h1.x - h0.x, dy = h1.y - h0.y, sp = Math.hypot(dx, dy) / Math.max(dt, 1e-4);
    b.v4sp = b.v4sp == null ? sp : b.v4sp + (sp - b.v4sp) * Math.min(1, dt * 3);
    if (sp > 1 && Math.abs(sp - b.v4sp) > 8 && b.state !== 'v3m') { const k = b.v4sp / sp; moveHead(b, h0.x + dx * k, h0.y + dy * k, dt); }
    for (let i = 14; i < b.segs.length; i += 3) { const s = b.segs[i], ex = h1.x - s.x, ey = h1.y - s.y, d = Math.hypot(ex, ey); if (d < segR(i) + 130) { const away = Math.atan2(ey, ex); let da = away - b.ang; if (!(Math.abs(da) < 99)) da = da % 6.2832 || 0; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283; b.ang += clamp(da, -1, 1) * dt * 2.2; break; } }
    return r;
  };
  // drawing: over the light, so the beam and the spears read in the dark
  const baseOver = RW.fx && RW.fx.drawOver;
  if (baseOver) RW.fx.drawOver = function (g, cam) { const r = baseOver.apply(this, arguments); const b = E.boss; if (isLev(b) && b.v4g) { try { G[b.v4g.id].draw(g, b, b.v4g, -Math.round(cam.x), -Math.round(cam.y)); } catch (e) { /* only a look */ } } return r; };

  // ---- the legendary sword: half damage to it, and it resonates near it ----
  const baseDmg = E.damage;
  E.damage = function (e, d) { if (isLev(e)) { const h = P.held && P.held(); if (h && h.id === 'v4_heirloom') { const a = [].slice.call(arguments); a[1] = Math.max(1, Math.round(d * 0.5)); return baseDmg.apply(this, a); } } return baseDmg.apply(this, arguments); };
  RW.v4levNear = () => { const b = E.boss; if (!isLev(b)) return 0; const p = pc(); let best = 1e9; for (let i = 0; i < b.segs.length; i += 6) { const s = b.segs[i]; best = Math.min(best, Math.hypot(s.x - p.x, s.y - p.y)); } return clamp(1 - best / 900, 0, 1); };
  // ---- its new name (Caleb): The Abyssal Sovereign; the card waits for its first roar ----
  const NAME = 'The Abyssal Sovereign', SUB = 'Guardian of the Elder Crystals';
  if (RW.SPECIES[LEV]) RW.SPECIES[LEV].name = NAME;
  const U0 = RW.ui, baseBanner = U0 && U0.banner;
  if (baseBanner) U0.banner = function (a) { if (a === 'The Gemscale Leviathan' || a === NAME) return; return baseBanner.apply(this, arguments); };
  // ---- a big bone-white boss bar at the bottom, its name carved in ----
  const bar = (() => { try { const st = document.createElement('style'); st.textContent = '#v4lbar{position:fixed;left:50%;top:58px;transform:translateX(-50%);width:min(62vw,820px);height:30px;display:none;z-index:30;pointer-events:none;'
      + 'background:#140f0c;border:2px solid #3a3228;border-radius:4px;box-shadow:0 0 0 2px #0a0806,0 6px 18px rgba(0,0,0,.6)}'
      + '#v4lbar i{position:absolute;left:3px;top:3px;bottom:3px;background:linear-gradient(#f4eee0,#d8ceb6 50%,#b0a488);border-radius:2px;transition:width .25s}'
      + '#v4lbar b{position:absolute;left:0;right:0;top:4px;text-align:center;font:bold 19px VT323,monospace;letter-spacing:7px;color:#4a4034;text-shadow:0 1px 0 rgba(255,250,235,.7),0 -1px 0 rgba(0,0,0,.45);mix-blend-mode:multiply}'
      + '#v4lbar s{position:absolute;inset:3px;text-decoration:none;background:repeating-linear-gradient(90deg,transparent 0 46px,rgba(60,50,38,.3) 46px 48px)}';
      document.head.appendChild(st); const d = document.createElement('div'); d.id = 'v4lbar'; d.innerHTML = '<s></s><i></i><b>' + NAME.toUpperCase() + '</b>'; document.body.appendChild(d); return d; } catch (e) { return null; } })();
  setInterval(() => { if (!bar) return; const b = E.boss, on = isLev(b) && b.state !== 'emerge' && RW.game && RW.game.playing && !P.dead; bar.style.display = on ? 'block' : 'none'; const ob = document.getElementById('bossbar'); if (ob) ob.style.visibility = on ? 'hidden' : ''; if (on) bar.querySelector('i').style.width = 'calc(' + (100 * Math.max(0, b.hp / b.maxhp)).toFixed(2) + '% - 6px)'; }, 120);
  RW.v3levTurnK = 0.3;   // (Caleb) even wider turns: 30% of the old rate
  // (this site, Caleb 2026-12-21) you couldn't see it: the camera glides out (about 2.2x) while you fight it, and an arrow
  // at the edge of the screen points to its head whenever it is off screen
  { let zc = 1, last = 0; const ZOUT = 0.45;
    const tick = (now) => { const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now;
      try { const b = E.boss, A = arena(), q = pc(), inCh = !A || (((q.x - A.cx) / (A.rx + 400)) ** 2 + ((q.y - A.cy) / (A.ry + 300)) ** 2 < 1), on = isLev(b) && inCh && b.state !== 'emerge' && RW.game && RW.game.playing && !P.dead, cut = (RW.v3camZoom || 1) > 1.001 && Math.abs((RW.v3camZoom || 1) - zc) > 0.01;
        if (!cut) { const tgt = on ? ZOUT : 1; if (Math.abs(zc - tgt) > 0.002 || (on && RW.v3camZoom !== zc)) { zc += (tgt - zc) * Math.min(1, dt * 1.6); if (Math.abs(zc - tgt) < 0.003) zc = tgt; RW.v3camZoom = zc; } } } catch (e) { /* next frame */ }
      requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    const ov = document.createElement('canvas'); ov.id = 'v4levarrow'; ov.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;z-index:5;image-rendering:pixelated';   /* its own layer over the game, so the chamber's darkness can't hide it */
    const draw = () => { try { const gc = document.getElementById('game'), b = E.boss, v = RW.view, cam = RW.cam; if (!ov.parentNode) document.body.appendChild(ov);
        if (!isLev(b) && ov.style.display === 'none') return; const show = gc && v && cam && isLev(b) && b.state !== 'emerge' && RW.game && RW.game.playing && !P.dead && !(b.fx || []).some((f) => f && f.type === 'v3hide');
        const r = gc ? gc.getBoundingClientRect() : null; if (r && (ov.width !== Math.round(r.width) || ov.height !== Math.round(r.height))) { ov.width = Math.round(r.width); ov.height = Math.round(r.height); } if (r) { ov.style.left = r.left + 'px'; ov.style.top = r.top + 'px'; }
        if (!show) { if (ov.style.display !== 'none') { ov.getContext('2d').clearRect(0, 0, ov.width, ov.height); ov.style.display = 'none'; } return; } if (ov.style.display === 'none') ov.style.display = '';   /* (this site, 12-26: lag) this whole layer was wiped every frame, even with no Leviathan */
        const g = ov.getContext('2d'); g.clearRect(0, 0, ov.width, ov.height);
        const k = ov.width / v.w, h = head(b), sx = (h.x - cam.x) * k, sy = (h.y - cam.y) * k, W2 = ov.width, H2 = ov.height; if (sx > -20 && sx < W2 + 20 && sy > -20 && sy < H2 + 20) return;
        const cx = W2 / 2, cy = H2 * 0.44, a = Math.atan2(sy - cy, sx - cx), m = Math.max(50, H2 * 0.14), kk = Math.min((W2 / 2 - m) / Math.max(0.001, Math.abs(Math.cos(a))), (H2 * 0.44 - m) / Math.max(0.001, Math.abs(Math.sin(a)))), x = cx + Math.cos(a) * kk, y = cy + Math.sin(a) * kk, pulse = 0.6 + 0.4 * Math.sin(performance.now() / 160), S = Math.max(2, Math.round(H2 / 240));
        g.save(); g.translate(Math.round(x), Math.round(y)); { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 14 * S); gr.addColorStop(0, 'rgba(255,80,100,' + 0.45 * pulse + ')'); gr.addColorStop(1, 'rgba(255,40,60,0)'); g.fillStyle = gr; g.fillRect(-14 * S, -14 * S, 28 * S, 28 * S); }
        g.rotate(a); g.scale(S, S); g.globalAlpha = pulse; g.fillStyle = '#e8e2d0'; g.beginPath(); g.moveTo(9, 0); g.lineTo(-6, -7); g.lineTo(-3, 0); g.lineTo(-6, 7); g.closePath(); g.fill(); g.fillStyle = '#a03040'; g.beginPath(); g.moveTo(6, 0); g.lineTo(-3, -4); g.lineTo(-1, 0); g.lineTo(-3, 4); g.closePath(); g.fill(); g.restore(); } catch (e) { /* only a look */ } };
    const loop = () => { draw(); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }   /* a bone-white arrow toward its head */
  // (this site, Caleb 2026-12-21) it was lost in the chamber's darkness: its eyes, gems and scales now give off light
  { const bU = E.updateBoss; E.updateBoss = function () { const r = bU.apply(this, arguments); try { const b = E.boss; if (isLev(b) && RW.fx && RW.fx.light && !(b.fx || []).some((f) => f && f.type === 'v3hide')) { const cam = RW.cam, v = RW.view, on = (x, y) => x > cam.x - 200 && x < cam.x + v.w + 200 && y > cam.y - 200 && y < cam.y + v.h + 200, h = head(b), t = performance.now() / 1000;
        if (on(h.x, h.y)) { RW.fx.light(h.x, h.y, 0.9, 0.5, 1); RW.fx.light(h.x + Math.cos(b.ang || 0) * 60, h.y + Math.sin(b.ang || 0) * 60, 1, 0.3, 0.4); }   /* the head, and the glow of its jaws */
        (b.segs || []).forEach((sg, i) => { if (i % 3 || !on(sg.x, sg.y)) return; const p = 1.1 + 0.3 * Math.sin(t * 2 + i * 0.3), c = [[0.55, 0.45, 1], [0.4, 0.75, 1], [0.75, 0.4, 0.95]][(i / 3) % 3]; RW.fx.light(sg.x, sg.y, c[0] * p, c[1] * p, c[2] * p); }); } } catch (e) { /* only a look */ } return r; }; }   /* gems glowing down its body */
  RW.v4levGrand = G;
})(window.RW);

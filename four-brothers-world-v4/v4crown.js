// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere (this site, Caleb 2026-12-19): the summoner's legendary crown-helm, Crown of the Drowned King.
//  * Worn in the head slot: a small black crown with purple edges and a beating heart gem, a plain black circle behind it, sitting on the cap. Always there while worn.
//  * Its helper: a crown of 12 blades in abyss purple, turning round you on a tilted ring (the back ones pass behind you).
//    When an enemy comes within 3 blocks, the nearest blades dart out, strike, and come back, leaving trails.
//  * It gets the full set of weapon effects too (v4vfx.js).
//  * For now it comes from the F9 test menu.
(function (RW) {
  'use strict';
  const P = RW.player, E = RW.ent, A = RW.art, R = RW.register, FX = RW.fx;
  if (!P || !E || !A || !R || !R.item) return;
  const ID = 'v4_crownhelm', TS = RW.TILE || 16, DMG = 40 /* (Caleb 2026-12-21 23:45) weak: the blades are mostly for blocking (was 100) */, REACH = 3 * TS, WEAK_R = 8 * TS, WEAK = 0.4, N = 12, VIO = '180,120,255';
  R.item({ id: ID, name: 'Crown of the Drowned King', kind: 'armor', stack: 1, slot: 'head', def: 6, tier: 'legend', v4own: true, icon: { s: 'helm', a: '#d8d0bc', b: '#c02040' },
    desc: 'Legendary summoner crown. Wear it: 12 blades turn round you. They cut down shots that come close and strike anything within 3 blocks.' });
  const ICON = (() => { const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'), r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    r(1, 8, 14, 6, '#9a5aff'); r(2, 9, 12, 4, '#140a28'); r(2, 12, 12, 1, '#07030e'); [[2, 2], [5, 3], [7, 5], [10, 3], [13, 2]].forEach(([x, h], i) => { r(x - 1, 8 - h, 3 + (i === 2 ? 1 : 0), h + 1, '#9a5aff'); }); [[2, 2], [5, 3], [7, 5], [10, 3], [13, 2]].forEach(([x, h], i) => { r(x, 9 - h, 1 + (i === 2 ? 1 : 0), h, '#1e1038'); r(x, 9 - h, 1, 1, '#dcc0ff'); }); r(7, 9, 2, 3, '#c02040'); r(7, 9, 1, 1, '#ff7090'); c.__noHD = true; return c; })();
  const baseIcon = A.icon; A.icon = function (id) { if (id === ID) return ICON; return baseIcon.apply(this, arguments); }; if (A.icons) A.icons[ID] = ICON; if (RW.v4regalia) { try { const h = RW.v4regalia.helm(1.3), b = document.createElement('canvas'); b.width = b.height = 48; b.getContext('2d').drawImage(h, Math.round((48 - h.width) / 2), Math.round((48 - h.height) / 2)); b.__noHD = true; ICON.__big48 = ICON.__hd2 = b; ICON.__v3px = true; } catch (e) { /* the old picture */ } }
  const wearing = () => !!(P.armor && P.armor.head === ID);
  const pc = () => ({ x: P.x + P.w / 2, y: P.y + P.h / 2 });
  const foes = () => (E.enemies || []).filter((e) => !e.dead && !e.friendly && !e.dummy).concat(E.boss && !E.boss.dead ? [E.boss] : []);
  const boxOf = (e, qx, qy) => (e.hitbox ? e.hitbox(qx, qy) : e)   /* (this site) a long body answers for the point asked about */, ctr = (e, qx, qy) => { const b = boxOf(e, qx, qy); return { x: b.x + b.w / 2, y: b.y + b.h / 2, r: Math.max(b.w, b.h) / 2 }; };
  const AU = RW.audio;
  function snd() { try { if (!AU || !AU.ctx || AU.muted) return; const C = AU.ctx, t = C.currentTime, out = AU.sfxGain || AU.master, o = C.createOscillator(), g = C.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(1400 + Math.random() * 300, t); o.frequency.exponentialRampToValueAtTime(600, t + 0.1); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.02, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.16); } catch (e) { /* only a sound */ } }
  // ---------------- the big crown (Caleb 2026-12-21, 23:45): small, on the head, black with purple edges ----------------
  // Painted by the pixel: a black band and five black points with bright purple edges, and the beating heart in front. Behind it a simple black circle (with a thin violet edge, or it could not be seen in dark caves).
  const SIZE = 1, SZS = [[19, 13, 11, 0]], PIC = {};   // width, height, the circle's size, how high it floats
  function paint(n) { if (PIC[n]) return PIC[n]; const [W, H] = SZS[n - 1], c = document.createElement('canvas'); c.width = W + 2; c.height = H + 2; const g = c.getContext('2d'), p = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x) + 1, Math.round(y) + 1, Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); }, bh = Math.max(4, Math.round(H * 0.32)), by = H - bh, B2 = ['#07030e', '#0c0618', '#140a28', '#1e1038', '#2c1850', '#dcc0ff'];
    // the points: the middle one tallest, the outer ones leaning out
    [[-1, 0.62], [-0.52, 0.8], [0, 1], [0.52, 0.8], [1, 0.62]].forEach(([u, k], i) => { const h = (H - bh) * k, bw = Math.max(3, W * 0.2), cx = W / 2 + u * (W / 2 - bw / 2); for (let y = 0; y <= h; y++) { const v = y / h, w = Math.max(1, bw * (1 - v) ** 0.75 + (Math.abs(v - 0.62) < 0.07 && W > 24 ? 2 : 0)), x = cx + u * v * W * 0.07 - w / 2; for (let q = 0; q < Math.round(w); q++) { const s = q / Math.max(1, w - 1); p(x + q, by - y, 1, 1, B2[v > 0.93 ? 5 : s < 0.2 ? 4 : s < 0.55 ? 3 : s < 0.82 ? 2 : 1]); } } });
    // the band, rounded like a drum: lit on the left, dark on the right, with a rim above and below
    for (let x = 0; x < W; x++) { const u = x / (W - 1), sag = Math.round(Math.sin(u * Math.PI) * H * 0.05), s = 1 - Math.abs(u - 0.32) * 1.25; for (let y = 0; y < bh - 1; y++) p(x, by + y + sag * 0 + 0, 1, 1, B2[y === 0 ? (s > 0.5 ? 5 : 3) : y === bh - 2 ? 1 : s > 0.75 ? 4 : s > 0.45 ? 3 : s > 0.2 ? 2 : 1]); p(x, by + bh - 1, 1, 1, B2[0]); }
    // the outline
    const im = g.getImageData(0, 0, c.width, c.height), D = im.data, on = (x, y) => x >= 0 && y >= 0 && x < c.width && y < c.height && D[(y * c.width + x) * 4 + 3] > 0, E2 = []; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (!on(x, y) && (on(x + 1, y) || on(x - 1, y) || on(x, y + 1) || on(x, y - 1))) E2.push((y * c.width + x) * 4); E2.forEach((k) => { D[k] = 154; D[k + 1] = 90; D[k + 2] = 255; D[k + 3] = 255; }); g.putImageData(im, 0, 0); c.__noHD = true; return (PIC[n] = c); }
  const disc = (g, x, y, r, col) => { g.fillStyle = col; for (let v = -Math.ceil(r); v <= r; v++) { const w = Math.sqrt(Math.max(0, r * r - v * v)); if (w >= 0.5) g.fillRect(Math.round(x - w), y + v, Math.round(w * 2), 1); } };
  const headTop = (p) => p.y + p.h - p.h * (P.scale ? P.scale() : 1);
  function drawCrown(g, ox, oy, part) { if (RW.v4regalia) { if (part !== 'back') RW.v4regalia.worn(g, { x: -ox, y: -oy }); return; }   /* (this site, Caleb 12-22) the closed king's helm */
    const n = SIZE, [W, H, R, F] = SZS[n - 1], t = performance.now() / 1000, c = pc(), x = Math.round(c.x + ox), bob = F ? Math.round(Math.sin(t * 2) * (F > 5 ? 2 : 1)) : 0, base = Math.round(headTop(P) + oy + 3 - F + bob), top = base - H;
    if (part === 'back') { const cy = Math.round(base - H * 0.55); disc(g, x, cy, R + 1.5, '#4a2a80'); disc(g, x, cy, R, '#000000'); return; }
    g.drawImage(paint(n), x - Math.round(W / 2) - 1, top - 1); const bh = Math.max(4, Math.round(H * 0.32)), r = Math.max(1, Math.round(W / 15)), b = Math.max(0, Math.sin(t * 6)) ** 4, hy = base - Math.round(bh / 2), hr = r + (b > 0.5 && r > 1 ? 1 : 0); g.save(); g.globalCompositeOperation = 'lighter'; { const q = g.createRadialGradient(x, hy, 0, x, hy, 6 + r * 3 + b * 5); q.addColorStop(0, 'rgba(255,60,90,' + (0.5 + b * 0.4) + ')'); q.addColorStop(1, 'rgba(255,60,90,0)'); g.fillStyle = q; const z = 6 + r * 3 + b * 5; g.fillRect(x - z, hy - z, z * 2, z * 2); } g.restore(); disc(g, x, hy, hr + 1, '#3a0814'); disc(g, x, hy, hr, b > 0.5 ? '#ff4a70' : '#c02040'); g.fillStyle = '#ffb0c0'; g.fillRect(x - Math.ceil(hr / 2), hy - Math.ceil(hr / 2), Math.max(1, Math.round(hr / 2)), Math.max(1, Math.round(hr / 2))); }

  // thin cuts the blades leave in the air (Caleb 23:24), and shots they stop
  const CUTS = []; function cutAt(x, y, a, L) { if (CUTS.length > 40) CUTS.shift(); CUTS.push({ x, y, a, L, t: performance.now() / 1000 }); }
  function drawCuts(g, ox, oy) { const t = performance.now() / 1000; for (let i = CUTS.length - 1; i >= 0; i--) { const u = (t - CUTS[i].t) / 0.4; if (u > 1 || u < 0) { CUTS.splice(i, 1); continue; } const q = CUTS[i], c = Math.cos(q.a), k = Math.sin(q.a), l = q.L * Math.min(1, u * 8); g.save(); g.globalAlpha = 1 - u; [[u < 0.25 ? 4 : 3, '#9a5aff'], [u < 0.25 ? 2 : 1, '#ffffff']].forEach(([w, col]) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(q.x + ox - c * l, q.y + oy - k * l); g.lineTo(q.x + ox + c * l, q.y + oy + k * l); g.stroke(); }); g.restore(); } }

  // ---------------- the blades ----------------
  const B = []; for (let i = 0; i < N; i++) B.push({ i, st: 'orbit', t: 0, x: 0, y: 0, cd: Math.random() * 0.3, tr: [] });
  let spin = 0, pickT = 0;
  // (Caleb 2026-12-19) the ring floats above your head, wider, and the blades are larger
  const ringAt = (b, c) => { const a = spin + b.i / N * Math.PI * 2, top = P.y + P.h - P.h * (P.scale ? P.scale() : 1); const [W, H, , F] = SZS[SIZE - 1], rx = Math.max(30, W * 0.5 + 20); if (RW.v4regalia) return { x: c.x + Math.cos(a) * 45, y: P.y + P.h - 9 + Math.sin(a) * 9, a, front: Math.sin(a) > 0 };   /* (this site, Caleb 12-22) a wide ring low round you, so the helm's face stays free */ return { x: c.x + Math.cos(a) * rx, y: top + 3 - F - H * 0.5 + Math.sin(a) * rx * 0.26, a, front: Math.sin(a) > 0 }; };
  const bUp = E.updateShots;
  E.updateShots = function (dt) {
    const r = bUp.apply(this, arguments);
    try { dt = dt || 0.016; if (!wearing() || P.dead || !(RW.game && RW.game.playing)) { B.forEach((b) => { b.st = 'orbit'; b.tr.length = 0; }); return r; }
      const c = pc(); spin += dt * 1.4; pickT -= dt;
      // send the nearest free blades at enemies within reach
      if (pickT <= 0) { pickT = 0.09; const near = foes().filter((e) => { const q = ctr(e, c.x, c.y); return Math.hypot(q.x - c.x, q.y - c.y) < REACH + q.r; });
        if (near.length) { const e = near[(Math.random() * near.length) | 0], q = ctr(e), free = B.filter((b) => b.st === 'orbit' && b.cd <= 0).sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y))[0];
          if (free) { free.st = 'go'; free.t = 0; free.tgt = e; free.sx = free.x; free.sy = free.y; } } }
      // (Caleb 23:24) they block shots for you: the nearest free blade cuts down any shot that comes close
      (E.shots || []).forEach((q) => { if (q.owner !== 'e' || q.v4cut || q.warn > 0 || Math.hypot(q.x - c.x, q.y - c.y) > 62) return; const free = B.filter((b) => b.st === 'orbit' && b.cd <= 0).sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y))[0]; if (!free) return; q.v4cut = 1; q.life = 0; q.dmg = 0; cutAt(q.x, q.y, Math.atan2(q.vy, q.vx) + 1.2, 15); RW.fx.burst && RW.fx.burst(q.x, q.y, ['#ffffff', '#c8a8ff', '#8a5ae0'], 8, 140, { kind: 'spark', life: 0.3 }); snd(); free.tr = [[free.x, free.y], [(free.x + q.x) / 2, (free.y + q.y) / 2]]; free.st = 'back'; free.t = 0; free.bx = q.x; free.by = q.y; free.x = q.x; free.y = q.y; });
      B.forEach((b) => { const o = ringAt(b, c); b.front = o.front; b.cd -= dt;
        if (b.st === 'orbit') { b.x = o.x; b.y = o.y; b.ang = RW.v4regalia ? Math.atan2(Math.cos(o.a) * 9, -Math.sin(o.a) * 45) : o.a + Math.PI / 2; b.tr.length = 0; return; }
        b.tr.push([b.x, b.y]); if (b.tr.length > 8) b.tr.shift(); b.t += dt;
        if (b.st === 'go') { const q = b.tgt && !b.tgt.dead ? ctr(b.tgt) : { x: b.sx, y: b.sy }, u = Math.min(1, b.t / 0.16); const side = Math.sign(q.x - c.x) || 1, bow = Math.sin(u * Math.PI), nx = b.sx + (q.x - b.sx) * u + side * bow * 22, ny = b.sy + (q.y - b.sy) * u - bow * 18;   /* (Caleb 2026-12-20) the blade swings out round you, not through you */ b.ang = Math.atan2(ny - b.y, nx - b.x); b.x = nx; b.y = ny; b.front = true;
          if (u >= 1) { if (b.tgt && !b.tgt.dead) { const n = Math.round(DMG * (P.dmgMul ? P.dmgMul() : 1) * (0.9 + Math.random() * 0.2)); E.damage(b.tgt, n, Math.sign(q.x - c.x) || 1, 2, Math.random() < 0.08, '#c8a8ff'); snd(); cutAt(q.x, q.y, Math.random() * Math.PI, 16 + q.r); } b.st = 'back'; b.t = 0; b.bx = b.x; b.by = b.y; } }
        else { const u = Math.min(1, b.t / 0.22); { const side = Math.sign(b.bx - c.x) || 1, bow = Math.sin(u * Math.PI); b.x = b.bx + (o.x - b.bx) * u + side * bow * 22; b.y = b.by + (o.y - b.by) * u - bow * 18; } b.ang = Math.atan2(o.y - b.y, o.x - b.x) + Math.PI; if (u >= 1) { b.st = 'orbit'; b.cd = 0.35; } } });
      if (FX.light) FX.light(c.x, c.y - 10, 0.25, 0.15, 0.4);
    } catch (e) { /* next frame */ }
    return r;
  };
  // ---------------- drawing ----------------
  function blade(g, x, y, a, back, n) { if (RW.v4regalia) return RW.v4regalia.blade(g, x, y, a, back, n); g.save(); g.translate(x, y); g.scale(1.7, 1.7); g.translate(-x, -y); blade1(g, x, y, a, back); g.restore(); }   // larger
  function blade1(g, x, y, a, back) { const dx = Math.cos(a), dy = Math.sin(a); g.globalAlpha = back ? 0.55 : 1;
    for (let k = -4; k <= 5; k++) { g.fillStyle = k > 3 ? '#ffffff' : back ? '#5a3a8a' : k > 0 ? '#c8a8ff' : '#8a5ae0'; g.fillRect(x + dx * k, y + dy * k, 1, 1); if (k < 3 && k > -2) { g.fillStyle = back ? '#3a2260' : '#6a3ab0'; g.fillRect(Math.round(x + dx * k - dy), Math.round(y + dy * k + dx), 1, 1); } }
    g.fillStyle = '#d8d0bc'; g.fillRect(Math.round(x - dx * 5 - dy * 1.5), Math.round(y - dy * 5 + dx * 1.5), 1, 1); g.fillRect(Math.round(x - dx * 5 + dy * 1.5), Math.round(y - dy * 5 - dx * 1.5), 1, 1); g.globalAlpha = 1; }
  const bUnder = FX.drawUnder;
  FX.drawUnder = function (g, cam) { try { if (wearing() && !P.dead) drawCrown(g, -Math.round(cam.x), -Math.round(cam.y), 'back'); if (wearing() && !P.dead) B.forEach((b) => { if (!b.front && b.st === 'orbit') blade(g, b.x - cam.x, b.y - cam.y, b.ang, true, b.i); }); } catch (e) { /* only a look */ } return bUnder.apply(this, arguments); };
  // the crown itself, drawn on your cap (the game's own helmet is not drawn under it)
  const bDP = E.drawPlayer;
  E.drawPlayer = function (g, cam, p, look, opts) {
    if (p !== P || !wearing()) return bDP.apply(this, arguments);
    const keep = P.armor.head; P.armor.head = null; let r; RW.v4drawn = null; RW.v4grab = true; try { r = bDP.apply(this, arguments); } finally { P.armor.head = keep; RW.v4grab = false; }
    try { if (!opts || !opts.dead) drawCrown(g, -Math.round(cam.x), -Math.round(cam.y), 'front'); } catch (e) { /* only a look */ }
    return r;
  };
  const bOver = FX.drawOver;
  FX.drawOver = function (g, cam) {
    const r = bOver.apply(this, arguments);
    try { if (wearing() && !P.dead) { const ox = -cam.x, oy = -cam.y; g.save(); g.globalCompositeOperation = 'lighter';
        B.forEach((b) => { b.tr.forEach(([x, y], k) => { g.globalAlpha = (k + 1) / b.tr.length * 0.6; g.fillStyle = 'rgb(' + VIO + ')'; g.fillRect(Math.round(x + ox), Math.round(y + oy), 1, 1); }); });
        B.forEach((b) => { if (!b.front && b.st === 'orbit') return; const gr = g.createRadialGradient(b.x + ox, b.y + oy, 0, b.x + ox, b.y + oy, 7); gr.addColorStop(0, 'rgba(' + VIO + ',0.45)'); gr.addColorStop(1, 'rgba(' + VIO + ',0)'); g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(b.x + ox - 7, b.y + oy - 7, 14, 14); });
        g.globalCompositeOperation = 'source-over'; B.forEach((b) => { if (!b.front && b.st === 'orbit') return; blade(g, b.x + ox, b.y + oy, b.ang, false, b.i); });
        g.globalAlpha = 1; if (RW.v4regalia) RW.v4regalia.eyes(g, cam, performance.now() / 1000); drawCuts(g, ox, oy);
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
  RW.v4crown = { pic: () => (RW.v4regalia ? RW.v4regalia.helmPic() : paint(SZS.length)) /* (this site) its biggest picture, for v4legend.js */, give() { P.add(ID, 1); RW.ui && RW.ui.dirty && RW.ui.dirty(); RW.ui && RW.ui.toast && RW.ui.toast('Crown of the Drowned King: wear it (head slot) and its 12 blades guard you.'); }, ID, wearing };
})(window.RW);

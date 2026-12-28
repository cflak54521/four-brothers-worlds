// © 2026 Isaac Flake. All Rights Reserved.
// v4fight (this site, Caleb 2026-12-27: "make the game's fighting very very very different, much harder and more realistic, more towards monster hunter than terraria"):
//  * Weapons have WEIGHT. Five kinds (sword and shield, great sword, hammer, twin blades, spear), each with its own combo and its own heavy hit when you hold the click.
//    A swing can't be stopped halfway and you walk slowly while you do it.
//  * C rolls (nothing hits you), rolling at the very last moment slows time and your next hit is twice as hard. Hold right click to block. Rolls, blocks and heavy hits cost stamina.
//  * BIG monsters (the cave bosses): 4 or 5 hits kill you, a hard hit throws you on the floor, their roar makes you cover your ears. They flinch, get dizzy, tired, angry and hurt;
//    head, tail and legs take different damage; you never see their health. Healing in such a fight takes 2 seconds and works only a few times.
//  * Small enemies stay as they were. The five legendary weapons keep their own attacks for now.
// RW.v4fight: S (what the hero does), KIND(id), big(), cond(e), on.
(function (RW) {
  'use strict';
  const P = RW.player, E = RW.ent, FX = RW.fx, WD = RW.world, I = RW.input, U = RW.ui, A = RW.art; if (!P || !E || !FX || !I || !P.startSwing || !E.drawPlayer) return;
  const TS = RW.TILE || 16, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pcx = () => P.x + 6, pcy = () => P.y + P.h / 2, R = (a, b) => a + Math.random() * (b - a);
  const hv = (n, d, ...a) => { try { const H = RW.v4heavy, AU = RW.audio; if (H && H.L[n] && AU && AU.ctx && !AU.muted && AU.noiseBuf) H.L[n](AU.ctx, AU.ctx.currentTime + (d || 0), H.out(), ...a); } catch (e) { /* only a sound */ } };

  // ---------------- the five kinds ----------------
  // steps: [seconds, damage, from angle, to angle, step forward (dots), big]. charge: [seconds, damage] for each level. move: how fast you walk while you swing
  const K = {
    sword: { n: 'Sword and shield', size: 1.25, reach: 34, move: 0.45, block: 0.85, steps: [[0.36, 0.95, -2.1, 0.8, 5], [0.34, 0.95, 1.1, -1.7, 5], [0.62, 1.9, -2.9, 0.95, 14, 1]], charge: [[0.55, 2.6]], cost: 16 },
    great: { n: 'Great sword', size: 2.1, reach: 54, move: 0.12, block: 0.75, steps: [[0.86, 2.1, -2.5, 0.85, 8, 1], [0.92, 2.3, 0.9, -2.3, 8, 1], [1.2, 3.8, -3.4, 0.9, 16, 1]], charge: [[0.6, 3.2], [1.2, 5.2], [1.9, 8.5]], cost: 26 },
    hammer: { n: 'Hammer', size: 1.7, reach: 42, move: 0.2, block: 0, steps: [[0.66, 1.5, -2.3, 1.0, 6], [0.62, 1.5, 0.9, -1.9, 6], [1.05, 3, -3.2, 0.9, 12, 1]], charge: [[0.6, 2.8], [1.25, 5]], cost: 22, dizzy: 1 },
    twin: { n: 'Twin blades', size: 1, reach: 28, move: 0.7, block: 0, steps: [[0.17, 0.42, -1.9, 0.7, 4], [0.17, 0.42, 0.9, -1.5, 4], [0.17, 0.45, -1.9, 0.7, 4], [0.17, 0.45, 0.9, -1.5, 4], [0.44, 1.5, -2.9, 0.95, 12, 1]], charge: [[0.3, 0.38]], cost: 0 },
    spear: { n: 'Spear', size: 1.75, reach: 58, move: 0.5, block: 0, thrust: 1, steps: [[0.36, 0.95, 0, 0, 6], [0.36, 0.95, 0, 0, 6], [0.62, 1.9, 0, 0, 18, 1]], charge: [[0.65, 3]], cost: 18 },
    fist: { n: 'Fists', size: 1, reach: 22, move: 0.6, block: 0, steps: [[0.26, 0.9, 0, 0, 5], [0.26, 0.9, 0, 0, 5], [0.5, 1.8, 0, 0, 14, 1]], charge: [[0.55, 2.8]], cost: 14 } };
  const LEG = new Set(['v4_heirloom', 'v4_runestaff', 'v4_lastconst', 'v4_aegis', 'v4_heartrender']), memo = {};
  function KIND(id) { if (!id) return 'fist'; if (id in memo) return memo[id]; const i = RW.ITEMS[id]; let k = null;
    if (i && i.kind === 'weapon' && !LEG.has(id) && !i.ranged && !i.v3shot && !i.v3lantern && !i.v2style && !i.v4own && i.dmg > 3 && !/pick/.test(id)) {
      if (/spear|lance|trident/.test(id)) k = 'spear'; else if (/mace|club|maul|hammer|anchor/.test(id)) k = 'hammer'; else if (/knife|wisp_blade|handaxe|prism_splitter|fang/.test(id)) k = 'twin';
      else if (/great|cleaver|axe|scythe|reaper|nullblade/.test(id)) k = 'great'; else k = 'sword'; } return (memo[id] = k); }
  const held = () => { const h = P.held && P.held(); return h ? h.id : null; }, mine = () => (P.species === 'rock' && F.on ? KIND(held()) : null);

  // ---------------- the big monsters and how they feel ----------------
  const NAMES = new Set(), CO = new WeakMap(), isBig = (e) => !!e && !e.dead && (e.isRingBoss || /^v3b_/.test(e.sp || '')) && !e.v4trial, ctr = (e) => E.center ? E.center(e) : { x: e.x + e.w / 2, y: e.y + e.h / 2 };
  let BIG = null, fightT = 0; const far = (e) => { const c = ctr(e); return Math.hypot(c.x - pcx(), c.y - pcy()); };
  function cond(e) { let c = CO.get(e); if (!c) { c = { fl: 0, n: 0, stun: 0, why: '', dizzy: 0, legs: 0, energy: 50, tired: 0, angry: 0, top: 0, push: 0, dir: 1, bleed: 0, scars: [] }; CO.set(e, c); const s = RW.SPECIES[e.sp]; if (s) { NAMES.add(s.name); NAMES.add(e.sp); NAMES.add(String(s.name).replace(/^The /, '')); } } return c; }
  // where you hit it: its head looks where it faces
  function part(e) { const h = e.hitbox ? null : e, c = ctr(e); if (!h) return 'body'; const f = (e.v3gm && e.v3gm.face) || e.face || 1, x = clamp(pcx() + Math.cos(S.aim) * 20, e.x, e.x + e.w), y = clamp(pcy() + Math.sin(S.aim) * 20, e.y, e.y + e.h), u = (x - c.x) / (e.w / 2) * f, v = (y - c.y) / (e.h / 2); return u > 0.42 ? 'head' : u < -0.5 ? 'tail' : v > 0.3 ? 'legs' : 'body'; }
  const PART = { head: [1.5, '#ffb040'], tail: [1.15, '#ffe08a'], legs: [0.95, '#e8e0d0'], body: [0.8, '#a8a0a8'] };
  function stagger(e, c, t, why) { if (e.v3gm && e.v3gm.chew) return; c.stun = Math.max(c.stun, t); c.why = why; c.push = 0.35; c.dir = Math.sign(ctr(e).x - pcx()) || 1; if (e.v3gm) { e.v3gm.mv = null; e.v3gm.open = 0; e.v3gm.gap = 1.2; } hv('thud', 0, 1); }
  function roar(e, c) { try { RW.audio.sfx('roar'); } catch (x) { /* */ } hv('voidRoar', 0, 1.1, 1.4); FX.shake(5, 0.6); c.roar = 0.9; ears(e); }
  function ears(e) { if (far(e) > 330 || S.act === 'roll' || S.act === 'block' || S.act === 'down' || P.dead || S.earsCd > 0) return; go('ears', 0.95); S.earsCd = 14; }

  // ---------------- what the hero is doing ----------------
  const S = { act: null, t: 0, d: 0, kind: 'sword', step: 0, combo: 0, aim: 0, mul: 1, held: 0, lvl: 0, q: false, counter: 0, sips: 5, earsCd: 0, red: 0, trail: [], chips: [], ghosts: [], hitN: 0 };
  function go(a, d) { S.act = a; S.t = 0; S.d = d; S.q = false; if (a !== 'swing') P.swingT = 0; }
  const free = () => !S.act, aimAt = () => { try { const m = RW.mouseWorld(); return Math.atan2(m.y - pcy(), m.x - pcx()); } catch (e) { return P.face < 0 ? Math.PI : 0; } };
  function shove(vx, vy, dt) { const o = { x: P.x, y: P.y, w: P.w, h: P.h, vx, vy, face: P.face }; try { E.move(o, dt, { step: true, grounded: P.ground }); P.x = o.x; P.y = o.y; } catch (e) { /* stays */ } }
  function swing(k, charge) { const D = K[k]; S.kind = k; S.aim = aimAt(); P.face = Math.cos(S.aim) < 0 ? -1 : 1;
    if (charge) { const c = D.charge[charge - 1]; S.cur = [k === 'great' ? 0.95 : k === 'spear' ? 0.6 : 0.8, c[1], -3.3, 0.9, k === 'spear' ? 70 : k === 'sword' ? 40 : 14, 1]; S.lvl = charge; S.step = 0; } else { if (S.combo <= 0) S.step = 0; S.cur = D.steps[S.step % D.steps.length]; S.step = (S.step + 1) % D.steps.length; S.lvl = 0; }
    go('swing', S.cur[0]); S.mul = S.cur[1]; S.hitN = 0; S.struck = false; P.swingDur = S.d; P.swingT = S.d; P.swingHit = new Set(); S.trail.length = 0; if (S.cur[5]) hv('whooshLow', S.d * 0.25, 0.5 + 0.2 * S.lvl); else try { RW.audio.sfx('swing'); } catch (e) { /* */ } }
  // a slow draw back, a fast cut, a slow end: 0..1 over the time of a swing. big ones draw back longer
  const ease = (u, big) => { const a = big ? 0.42 : 0.26, b = a + (big ? 0.16 : 0.3); return u < a ? 0.2 * (u / a) : u < b ? 0.2 + 0.65 * ((u - a) / (b - a)) : 0.85 + 0.15 * ((u - b) / (1 - b)); };
  const angle = () => { const D = K[S.kind], c = S.cur, big = c && c[5]; if (S.act !== 'swing') return 0; const u = S.t / S.d, a = big ? 0.42 : 0.26, b = a + (big ? 0.16 : 0.3); if (D.thrust) return 0; if (u < a) return c[2] - Math.sin(u / a * 1.57) * 0.35 * Math.sign(c[3] - c[2]); if (u < b) { const q = (u - a) / (b - a); return c[2] + (c[3] - c[2]) * (1 - Math.pow(1 - q, 2)); } return c[3] + Math.sin((u - b) / (1 - b) * 3.14) * 0.12; };

  function startDrink(it, args) { if (S.sips <= 0) { U.toast && U.toast('Nothing left to heal with in this fight.'); return; } go('drink', 2); S.drink = args; S.it = it; hv('tickLow', 0, 0.4); }
  { const b = P.useItem; if (b) P.useItem = function (it) { if (F.on && !S.pass && fightT > 0 && it && it.kind === 'food' && P.species === 'rock') { if (free()) startDrink(it, arguments); return; } return b.apply(this, arguments); }; }

  // ---- the keys, before the game reads them
  const lock = new Set(); ['act', 'actHit'].forEach((n) => { const b = I[n]; if (typeof b === 'function') I[n] = function (k) { return lock.has(k) ? false : b.apply(this, arguments); }; });
  if (RW.ACTIONS && !RW.ACTIONS.some((a) => a[0] === 'roll')) { const at = RW.ACTIONS.findIndex((a) => a[0] === 'attack'); RW.ACTIONS.splice(at + 1, 0, ['roll', 'Dodge roll (nothing hits you)', ['KeyC']]); if (!RW.binds.roll) RW.binds.roll = ['KeyC']; }
  const minable = () => { try { const m = RW.mouseWorld(), x = Math.floor(m.x / TS), y = Math.floor(m.y / TS), id = WD.get(x, y); if (id === RW.T.air || id === RW.T.water) return false; const t = RW.TILES[id]; return !!t && Math.hypot(x * TS + 8 - pcx(), y * TS + 8 - pcy()) <= (RW.v4reach ? RW.v4reach() : 5.2) * TS; } catch (e) { return false; } };
  const foeNear = (d) => !!BIG || (E.enemies || []).some((e) => !e.dead && !e.friendly && Math.abs(ctr(e).x - pcx()) < d + e.w / 2 && Math.abs(ctr(e).y - pcy()) < d + e.h / 2);

  function keys(dt) {
    const typing = U && U.blocking && U.blocking(), ui = U && U.pointerOverUI, k = mine(), wet = P.water; if (typing || P.dead) { if (S.act === 'charge' || S.act === 'block') S.act = null; return; }
    // the roll: also ends the slow last part of a swing, never the cut itself
    const canCut = S.act === 'swing' && S.t / S.d > 0.72;
    if (P.species === 'rock' && I.actHit('roll') && (free() || canCut || S.act === 'charge' || S.act === 'block' || S.act === 'drink') && (wet ? !!BIG : P.ground) && !P.climbing) { if (P.tire(22)) { const l = I.act('left'), r = I.act('right'); S.rd = l ? -1 : r ? 1 : P.face; go('roll', 0.44); S.seen = false; hv('whooshLow', 0, 0.35); for (let i = 0; i < 6; i++) FX.debris(pcx(), P.y + P.h - 2, ['#8a8478', '#5a544c'], 1); } }
    if (BIG) lock.add('float');
    if (!k) { if (S.act === 'charge' || S.act === 'block') S.act = null; return; }
    const fighting = foeNear(210) || S.act === 'swing' || S.act === 'charge', atk = I.act('attack') && !ui, hit = I.actHit('attack') && !ui, use = I.act('use') && !ui;
    // a block in reach is mined as always, when nothing is near
    if (!fighting && atk && minable()) return;
    lock.add('attack');
    if (hit && free()) { S.press = 0.0001; } if (hit && S.act === 'swing' && S.t / S.d > 0.25) S.q = true;
    if (S.press > 0) { S.press += dt; if (!atk) { S.press = 0; if (free()) swing(k); } else if (S.press > 0.17 && free()) { S.press = 0; charge(k); } }
    if (S.act === 'charge' && !atk) release(k);
    // the shield
    let door = false; if (I.actHit('use') && !ui) { try { const m = RW.mouseWorld(); door = !!(P.useTile && Math.hypot(m.x - pcx(), m.y - pcy()) < 5.2 * TS && P.useTile(Math.floor(m.x / TS), Math.floor(m.y / TS))); } catch (e) { /* */ } S.door = door; } if (!use) S.door = false;
    lock.add('use'); if (use && !S.door && K[k].block && free() && !P.exhausted) { S.kind = k; go('block', 1e9); S.aim = aimAt(); } if (S.act === 'block' && (!use || !K[k].block)) S.act = null;
  }
  function charge(k) { S.kind = k; S.lvl = 0; S.aim = aimAt(); go('charge', 1e9); S.flurry = 0; }
  function release(k) { const n = S.lvl, D = K[k]; if (k === 'twin') { S.act = null; if (S.flurry) { S.step = 4; S.combo = 1; swing(k); } return; } S.act = null; if (!n) { swing(k); return; } if (P.tire(D.cost)) swing(k, n); else swing(k); }

  // ---- one step of what he does, before the game moves him
  function step(dt) {
    S.counter = Math.max(0, S.counter - dt); S.combo = Math.max(0, S.combo - dt); S.earsCd -= dt; S.red = Math.max(0, S.red - dt * 0.7); S.t += dt; const u = S.t / S.d;
    if (S.act === 'swing') { const c = S.cur, big = c[5], a = big ? 0.42 : 0.26, b = a + (big ? 0.16 : 0.3); if (KIND(held()) !== S.kind) { S.act = null; P.swingT = 0; return; }
      if (u >= a && u < b) { const v = c[4] / ((b - a) * S.d) * 2.2; shove(Math.cos(S.aim) * v, 0, dt); if (!S.struck) { S.struck = true; if (big) { hv('whooshLow', 0, 0.7); if (S.kind === 'hammer' || S.kind === 'great') S.slam = S.d * (b - a); } } }
      if (S.slam > 0 && (S.slam -= dt) <= 0 && P.ground) { FX.shake(S.lvl > 1 ? 7 : 3, 0.2); hv('thud', 0, 0.8 + 0.4 * S.lvl); for (let i = 0; i < 6 + 5 * S.lvl; i++) FX.debris(pcx() + P.face * (K[S.kind].reach - 6) + R(-14, 14), P.y + P.h - 2, ['#8a8478', '#5a544c', '#b0a898'], 2); }
      P.swingDur = S.d; P.swingT = Math.max(0.001, S.d * (1 - ease(Math.min(1, u), big))) + dt; if (u >= 1) { S.act = null; P.swingT = 0; S.combo = 0.55; S.trail.length = 0; const k = mine(); if (k && S.q) { S.q = false; if (I.act('attack') && !lock.has('x')) S.press = 0.05; else swing(k); } } }
    else if (S.act === 'charge') { const D = K[S.kind]; S.aim = aimAt(); P.face = Math.cos(S.aim) < 0 ? -1 : 1; if (KIND(held()) !== S.kind) { S.act = null; return; }
      if (S.kind === 'twin') { if (S.t > 0.12) { if (!P.tire(34 * dt, true) || P.exhausted) { S.act = null; return; } S.flurry += dt; if (S.flurry > 0.1) { S.flurry = 0.001; S.mul = D.charge[0][1]; S.side = -(S.side || 1); P.swingHit = new Set(); strikeNow(); if (Math.random() < 0.5) try { RW.audio.sfx('swing'); } catch (e) { /* */ } } } }
      else { D.charge.forEach((c, i) => { if (S.t >= c[0] && S.lvl === i) { S.lvl = i + 1; hv('tickLow', 0, 0.8 + i * 0.4); S.flash = 0.16; FX.shake(1.5 + i, 0.1); } }); if (S.t > D.charge[D.charge.length - 1][0] + 1.4) release(S.kind); } }
    else if (S.act === 'roll') { const v = 330 * (u < 0.7 ? 1 : (1 - u) / 0.3 * 0.8 + 0.2); P.vx = 0; shove(S.rd * v, 0, dt); P.face = S.rd; if (u < 0.75 && Math.random() < dt * 40) FX.debris(pcx() - S.rd * 6, P.y + P.h - 2, ['#8a8478', '#5a544c'], 1); if (S.seen && Math.random() < dt * 60) S.ghosts.push({ x: P.x, y: P.y, t: 0, a: u * 6.283 * S.rd }); if (u >= 1) { S.act = null; P.vx = S.rd * 60; } }
    else if (S.act === 'block') { S.aim = aimAt(); P.face = Math.cos(S.aim) < 0 ? -1 : 1; if (P.exhausted) broken(); }
    else if (S.act === 'down') { if (u < 0.32) { shove(S.rd * 300 * (1 - u * 2), 0, dt); } P.vx = 0; P.invulnT = Math.max(P.invulnT || 0, 0.3); if (!S.landed && u > 0.2 && (P.ground || P.water)) { S.landed = true; hv('thud', 0, 0.9); FX.shake(4, 0.2); for (let i = 0; i < 8; i++) FX.debris(pcx() + R(-10, 10), P.y + P.h - 2, ['#8a8478', '#5a544c'], 1); } if (u >= 1) { S.act = null; P.invulnT = Math.max(P.invulnT, 0.5); } }
    else if (S.act === 'ears') { P.vx = 0; if (u >= 1) S.act = null; }
    else if (S.act === 'broken') { P.vx = 0; if (u >= 1) S.act = null; }
    else if (S.act === 'drink') { if (Math.random() < dt * 10) FX.spawn({ x: pcx() + R(-6, 6), y: P.y + 6, vy: -22, life: 0.6, color: '#8df08a', add: true, kind: 'glow' }); if (u >= 1) { S.act = null; S.sips--; S.pass = true; try { P.useItem.apply(P, S.drink); } finally { S.pass = false; } if (U.toast) U.toast(S.sips ? 'You can heal ' + S.sips + ' more time' + (S.sips > 1 ? 's' : '') + ' in this fight.' : 'That was the last one in this fight.'); } }
    S.flash = Math.max(0, (S.flash || 0) - dt);
    for (let i = S.chips.length - 1; i >= 0; i--) { const q = S.chips[i]; q.t += dt; if (!q.lie) { q.vy += 700 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += dt * 9; if (q.vy > 0 && WD.solid(Math.floor(q.x / TS), Math.floor((q.y + 3) / TS))) { if (q.vy > 90) { q.vy *= -0.35; q.vx *= 0.5; } else q.lie = true; } } if (q.t > 6) S.chips.splice(i, 1); }
    for (let i = S.ghosts.length - 1; i >= 0; i--) if ((S.ghosts[i].t += dt) > 0.35) S.ghosts.splice(i, 1);
  }
  function broken() { go('broken', 0.9); hv('stoneShatter', 0, 0.8); FX.text(pcx(), P.y - 8, 'Too tired to block!', '#ff9a7a'); }
  const strikeNow = () => { const t = P.swingT, d = P.swingDur; P.swingDur = 1; P.swingT = 0.5; try { P.swingHits(); } finally { P.swingT = t; P.swingDur = d; } };

  // ---- hooks into the hero: speed, reach, damage
  { const b = P.update; P.update = function (dt) { lock.clear(); if (!F.on) return b.apply(this, arguments);
    BIG = null; let bd = 1300; (E.enemies || []).forEach((e) => { if (isBig(e) && !e.v3immune) { const d = far(e); if (d < bd) { bd = d; BIG = e; } cond(e); } }); if (BIG) { if (fightT <= 0) S.sips = 5; fightT = 12; } else fightT = Math.max(0, fightT - dt);
    if (!P.dead) { step(dt); keys(dt); } else if (S.act) S.act = null;
    if (S.act) { if (S.act !== 'drink') { lock.add('jump'); lock.add('up'); } if (S.act === 'down' || S.act === 'ears' || S.act === 'roll' || S.act === 'broken') ['left', 'right', 'attack', 'use', 'cast', 'down'].forEach((q) => lock.add(q)); if (S.act === 'drink') ['attack', 'use', 'jump', 'up'].forEach((q) => lock.add(q)); }
    const j0 = P.ground; let r; try { r = b.apply(this, arguments); } finally { lock.clear(); }
    if (BIG && j0 && !P.ground && P.vy < -100 && !P.water) P.tire(9);   /* jumping about is no way out of a big fight */
    if (S.act === 'ears' || S.act === 'broken') P.anim = 87; else if (S.act === 'down') P.anim = S.t / S.d < 0.72 ? 85 : 81; else if (S.act === 'block') P.anim = Math.abs(P.vx) > 8 ? P.anim : 81; else if (S.act === 'charge') P.anim = Math.abs(P.vx) > 8 ? P.anim : 81; return r; }; }
  { const b = P.moveMul; P.moveMul = function () { const m = b ? b.apply(this, arguments) : 1; if (!F.on || !S.act) return m; return m * (S.act === 'swing' ? K[S.kind].move : S.act === 'charge' ? (S.kind === 'twin' ? 0.8 : 0.3) : S.act === 'block' ? 0.35 : S.act === 'drink' ? 0.12 : 0); }; }
  const acting = () => F.on && (S.act === 'swing' || (S.act === 'charge' && S.kind === 'twin'));
  { const b = P.dmgMul; P.dmgMul = function () { let v = b.apply(this, arguments); if (acting()) v *= S.mul; if (F.on && S.counter > 0 && acting()) v *= 2; return v; }; }
  { const b = P.swingBox; P.swingBox = function () { if (!acting()) return b.apply(this, arguments); const D = K[S.kind], h = P.held(), s = P.scale ? P.scale() : 1, r = Math.max(D.reach, (h && h.reach) || 0) * s * (S.lvl ? 1.2 : 1), tall = D.thrust ? 22 : r * 1.5, x = pcx() + Math.cos(S.aim) * r * 0.55, y = pcy() + Math.sin(S.aim) * r * 0.55; return { x: x - r * 0.62, y: y - tall / 2, w: r * 1.24, h: tall }; }; }
  { const b = P.startSwing; P.startSwing = function () { if (F.on && S.act) return; return b.apply(this, arguments); }; }

  // ---- when you hit something
  { const b = E.damage; E.damage = function (e, d, dir, knock, crit, color) { if (!F.on || !e || e.dead || e.friendly) return b.apply(this, arguments);
    const a = Array.prototype.slice.call(arguments), me = acting() && P.swingHit && P.swingHit.has(e), heavy = me && (S.cur && S.act === 'swing' && S.cur[5]), c = isBig(e) ? cond(e) : null; let pt = null;
    if (c) { pt = me ? part(e) : 'body'; const q = PART[pt]; a[1] = Math.max(1, Math.round(d * (me ? q[0] : 1))); if (me) a[5] = crit ? undefined : q[1]; if (c.stun > 0 && me) a[1] = Math.round(a[1] * 1.25); }
    const r = b.apply(this, a);
    if (me) { const at = { x: clamp(pcx() + Math.cos(S.aim) * K[S.kind].reach * 0.8, e.x, e.x + e.w), y: clamp(pcy() + Math.sin(S.aim) * K[S.kind].reach * 0.8, e.y, e.y + e.h) };
      if (heavy && S.hitN++ < 1) { const w = 0.05 + 0.02 * S.lvl; if (RW.v4slow) RW.v4slow(0.04, w); FX.shake(3 + 1.5 * S.lvl, 0.16); hv('crackLow', 0, 0.8); }
      const n = heavy ? 10 : 3; for (let i = 0; i < n; i++) { FX.debris(at.x + R(-4, 4), at.y + R(-4, 4), ['#8a8478', '#5a544c', '#b0a898'], 1); if (i % 2 || !heavy) FX.spawn({ x: at.x, y: at.y, vx: R(-70, 70) + Math.cos(S.aim) * 60, vy: R(-120, 10), grav: 420, life: 0.6, size: heavy ? 2 : 1, color: i % 3 ? '#7a0e18' : '#b01c28' }); }
      if (S.counter > 0) { S.counter = 0; FX.text(pcx(), P.y - 14, 'Payback!', '#a8e0ff'); hv('gong', 0, 0.6, 72); }
      if (c) { if (!e.dead) hurtBig(e, c, a[1], pt, heavy); if (c.scars.length < 26 && heavy) c.scars.push([(at.x - ctr(e).x) / e.w * ((e.v3gm && e.v3gm.face) || e.face || 1), (at.y - ctr(e).y) / e.h, R(-0.6, 0.6)]); } }
    else if (c && !e.dead) hurtBig(e, c, a[1], null, false); return r; }; }
  function hurtBig(e, c, d, pt, heavy) { c.fl += d * (heavy ? 1.3 : 1); if (pt === 'head') c.dizzy += (K[S.kind].dizzy ? 24 : 4) * (heavy ? 1.7 : 1); if (pt === 'legs') c.legs += d; if (c.stun > 0) return;
    if (c.dizzy >= 130) { c.dizzy = 0; c.legs = 0; stagger(e, c, 4, 'dizzy'); FX.text(ctr(e).x, e.y - 10, 'Dizzy!', '#ffe08a'); hv('gong', 0, 0.8, 55); return; }
    if (c.legs > e.maxhp * 0.11) { c.legs = 0; stagger(e, c, 2.2, 'fall'); hv('quake', 0, 0.5); FX.shake(6, 0.4); return; }
    if (c.fl > e.maxhp * 0.085) { c.fl = 0; c.n++; stagger(e, c, 0.75, 'flinch'); if (c.n % 3 === 0 && c.tired <= 0) { c.rage = 0.8; } } }

  // ---- how a big monster lives: its own thinking runs slower when it is tired and hurt, faster when it is angry, and stops when it stumbles
  if (E.behaviors) Object.keys(E.behaviors).forEach((key) => { const b = E.behaviors[key]; if (typeof b !== 'function') return; E.behaviors[key] = function (e, dt) { if (!F.on || !isBig(e) || e.v3immune || (e.v3gm && e.v3gm.chew)) return b.apply(this, arguments); const c = cond(e), a = Array.prototype.slice.call(arguments), low = e.hp / e.maxhp;
    if (c.stun > 0) { c.stun -= dt; if (c.push > 0) { c.push -= dt; const o = { x: e.x, y: e.y, w: e.w, h: e.h, vx: c.dir * 70, vy: 0, face: e.face }; try { E.move(o, dt); e.x = o.x; } catch (x) { /* */ } } e.vx = 0; if (c.stun <= 0 && c.rage > 0) { c.rage = 0; c.angry = 18; roar(e, c); } return; }
    if (c.tired > 0) { c.tired -= dt; if (c.tired <= 0) c.energy = 50; } else { c.energy -= dt * (c.angry > 0 ? 1.6 : 1); if (c.energy <= 0) { c.tired = 9; c.angry = 0; } } c.angry = Math.max(0, c.angry - dt);
    if (!c.met) { c.met = 1; ears(e); }
    a[1] = dt * (c.tired > 0 ? 0.55 : c.angry > 0 ? 1.25 : 1) * (low < 0.15 ? 0.7 : low < 0.3 ? 0.87 : 1); const r = b.apply(this, a); if (!e.v4hard && c.met) { e.v4hard = 1; e.hp = Math.round(e.hp * 2.2); e.maxhp = Math.round(e.maxhp * 2.2); } return r; }; });

  // ---- when a hit comes for you
  { const b = P.hurt; P.hurt = function (d, dir, src) { if (!F.on || P.dead || typeof d !== 'number' || d <= 0 || P.species !== 'rock' || src === 'fall' || d > 90000) return b.apply(this, arguments);
    const u = S.t / S.d;
    if (S.act === 'roll' && u < 0.72) { if (!S.seen && u < 0.42) { S.seen = true; S.counter = 2; if (RW.v4slow) RW.v4slow(0.28, 0.85); FX.flash('#a8e0ff', 0.08); FX.text(pcx(), P.y - 10, 'Perfect!', '#a8e0ff'); hv('gong', 0, 0.5, 96); P.stamina = Math.min(P.maxStamina(), P.stamina + 22); } return; }
    if (P.invulnT > 0) return b.apply(this, arguments); const a = Array.prototype.slice.call(arguments), max = P.maxHp(), small = BIG && src && !NAMES.has(src) && Object.values(RW.SPECIES).some((s) => s.name === src && !/^v3b_/.test(s.id || '')); let k = 0;
    if (BIG && !small && far(BIG) < 700) { const c = cond(BIG); c.top = Math.max(c.top, d); k = d / c.top; const def = P.defense ? P.defense() : 0, own = (1 - Math.min(0.4, P.stats.gold * 0.03)) * (100 / (100 + def * 8)); a[0] = max * (0.07 + 0.165 * k) * (c.angry > 0 ? 1.12 : 1) * (100 / (100 + def * 0.9)) / own; }
    if (S.act === 'block') { const inFront = !dir || Math.sign(dir) !== P.face || Math.abs(Math.sin(S.aim)) > 0.7; if (inFront) { const D = K[S.kind], need = clamp((k ? 16 + 26 * k : 5 + d * 0.5), 5, 44); if (P.stamina >= need && P.tire(need)) { a[0] *= 1 - D.block; hv('gong', 0, 0.5, 130); hv('thud', 0, 0.5); FX.shake(k > 0.5 ? 4 : 1.5, 0.15); for (let i = 0; i < 8; i++) FX.spawn({ x: pcx() + P.face * 14, y: pcy() + R(-10, 8), vx: P.face * R(20, 120), vy: R(-100, 40), grav: 300, life: 0.35, color: i % 2 ? '#ffe08a' : '#ffffff', add: true }); const vx = P.vx; if (a[0] < 1.5) { P.invulnT = 0.3; } else { const f = FX.flash; FX.flash = () => {}; try { b.apply(this, a); } finally { FX.flash = f; } } P.vx = vx * 0.2; shove(-P.face * 160, 0, 0.05 + 0.07 * k); return; } broken(); } }
    const h0 = P.hp, r = b.apply(this, a); if (P.hp < h0 && !P.dead) { if (S.act === 'drink') { S.act = null; U.toast && U.toast('It knocked it out of your hand!'); } if (k) { S.red = Math.min(1, 0.5 + 0.5 * k); chips(3 + Math.round(6 * k)); if (k > 0.55) { S.rd = Math.sign(dir) || -P.face; go('down', 1.35); S.landed = false; P.vy = P.water ? -90 : -210; P.vx = 0; FX.shake(7, 0.3); hv('stoneShatter', 0, 1); if (RW.v4slow) RW.v4slow(0.05, 0.07); } } } return r; }; }
  // pieces of your own stone break off and stay on the floor for a while
  const col = () => { try { const V = RW.v4rocks, k = V && P.look && P.look.nr && V.K[P.look.rock || 'granite']; if (k) return k.c.map((q) => 'rgb(' + q.join() + ')'); const c = A.rockColors(P.look); return [c.dark, c.dark, c.base, c.base, c.light, c.light]; } catch (e) { return ['#222', '#333', '#555', '#777', '#999', '#bbb']; } };
  function chips(n) { const C = col(); for (let i = 0; i < n; i++) S.chips.push({ x: pcx() + R(-5, 5), y: pcy() + R(-10, 6), vx: R(-150, 150), vy: R(-240, -60), r: Math.random() < 0.35 ? 3 : 2, a: R(0, 6), t: 0, C, s: Math.floor(R(0, 99)) }); }
  // a roar anywhere near: you hold your ears
  { const b = RW.audio && RW.audio.sfx; if (b) RW.audio.sfx = function (n) { if (n === 'roar' && F.on && BIG && !BIG.v3immune && !P.dead) { const c = cond(BIG); if (!c.roar) ears(BIG); } return b.apply(this, arguments); }; }

  // ================ how it looks ================
  const dot = (g, x, y, w, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, w); };
  function hand(back) { try { const fr = A.dressed('rock', P.look, P.armorList ? P.armorList() : Object.values(P.armor || {}).filter(Boolean))[P.anim || 0][0], s = P.scale(), h = fr.hand || { x: fr.width / 2 + 7, y: fr.height / 2 }, w = fr.width * s, dx = P.x + 6 - w / 2, dy = P.y + 28 - fr.height * s + 1, x = back ? fr.width - h.x : h.x; return [P.face > 0 ? dx + x * s : dx + (fr.width - x) * s, dy + h.y * s]; } catch (e) { return [pcx() + P.face * 7, pcy()]; } }
  const pic = {}; function icon(id) { if (!(id in pic)) { let c = null; try { c = (RW.v3hdIcon && RW.v3hdIcon(id)) || A.icon(id); } catch (e) { c = null; } pic[id] = c; } return pic[id]; }
  function blade(g, x, y, a, size, id, f, glow) { const c = icon(id); if (!c) return; const s = 16 * size; g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); g.scale(f, 1); g.rotate(a + 0.785); if (glow) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = glow; } g.drawImage(c, -3 * size, -13 * size, s, s); g.restore(); }
  // the shield: a round slab of stone with an iron rim
  let SH = null; function shield() { if (SH) return SH; const c = document.createElement('canvas'); c.width = c.height = 19; const g = c.getContext('2d'); for (let y = 0; y < 19; y++) for (let x = 0; x < 19; x++) { const d = Math.hypot(x - 9, y - 9); if (d > 9.3) continue; const n = ((x * 7 + y * 13) % 5) / 5, l = 0.5 - (x + y - 18) / 30; g.fillStyle = d > 8.4 ? '#08080c' : d > 6.4 ? (l > 0.62 ? '#a8a4a0' : l > 0.4 ? '#6e6a6c' : '#403c42') : d < 2.4 ? (l > 0.55 ? '#c8c2b8' : '#5c5658') : ['#2c2830', '#3a353c', '#4a444a', '#5a5456'][clamp(Math.floor(l * 3 + n), 0, 3)]; g.fillRect(x, y, 1, 1); } g.fillStyle = '#16131a'; [[5, 5], [6, 6], [6, 7], [13, 11], [12, 12], [12, 13], [11, 5], [12, 4]].forEach(([x, y]) => g.fillRect(x, y, 1, 1)); return (SH = c); }
  let V4 = null; function edge(w, h) { if (V4 && V4.width === w && V4.height === h) return V4; const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x >> 1, Y = y >> 1, d = Math.min(x, w - x, y * 1.3, (h - y) * 1.3) / (h * 0.17), v = (1 - d) * 1.05 - (B[(Y & 3) * 4 + (X & 3)] + 0.5) / 16 * 0.75; if (v <= 0) continue; const i = (y * w + x) * 4; im.data[i] = v > 0.5 ? 58 : 96; im.data[i + 1] = 0; im.data[i + 2] = 6; im.data[i + 3] = v > 0.5 ? 215 : 165; } g.putImageData(im, 0, 0); return (V4 = c); }
  function weapon(g, cam, opts) { const id = held(), k = mine(); if (!k || k === 'fist' || P.dead) return; const D = K[k], f = P.face < 0 ? -1 : 1, ox = -cam.x, oy = -cam.y, [hx, hy] = hand(false), s = P.scale() * D.size, tilt = clamp(Math.atan2(Math.sin(S.aim), Math.abs(Math.cos(S.aim))), -1.2, 1.2), L = 15 * s * 1.2; let a = k === 'great' ? -2.45 : k === 'hammer' ? -2.3 : k === 'spear' ? -1.25 : -0.7, px = 0, gl = 0;
    if (S.act === 'swing' && S.kind === k) { const c = S.cur, u = S.t / S.d; if (D.thrust) { const p = ease(u, c[5]); a = tilt; px = p < 0.2 ? -10 * p / 0.2 : p < 0.85 ? -10 + 34 * (p - 0.2) / 0.65 : 24 * (1 - (p - 0.85) / 0.15); } else a = angle() + tilt * 0.8; gl = S.lvl ? 0.35 + 0.15 * S.lvl : 0; }
    else if (S.act === 'charge' && S.kind === k) { if (k === 'twin') { a = S.t > 0.12 ? (S.side > 0 ? 0.6 : -1.5) + tilt : -1.9; } else { a = D.thrust ? tilt : -3 - 0.1 * Math.min(3, S.t); px = D.thrust ? -10 : 0; const j = Math.min(1, S.lvl) * 0.7; a += (Math.random() - 0.5) * 0.05 * j; gl = 0.12 * S.lvl + (S.flash > 0 ? 0.6 : 0); } }
    else if (S.act === 'block') a = k === 'great' ? -0.35 : -1.9;
    const wx = hx + ox + (D.thrust ? f * px * Math.cos(tilt) : 0), wy = hy + oy + (D.thrust ? px * Math.sin(tilt) : 0);
    // the cut left in the air
    if ((S.act === 'swing' && !D.thrust) || (S.act === 'charge' && k === 'twin')) { const T = S.trail; T.push({ a, x: hx, y: hy, f, t: performance.now() }); while (T.length > 9) T.shift(); const hot = S.lvl || S.counter > 0, C = S.counter > 0 ? ['#ffffff', '#a8e0ff', '#5aa0e0'] : hot ? ['#fff6d0', '#ffc050', '#c05a20'] : ['#ffffff', '#c8d0d8', '#707884']; const seen = new Set(); for (let i = T.length - 1; i > 0; i--) { const q = T[i], p = T[i - 1], n = Math.min(90, Math.ceil(Math.abs(q.a - p.a) * L / 1.3)), age = (T.length - i) / T.length; for (let j = 0; j <= n; j++) { const an = p.a + (q.a - p.a) * j / Math.max(1, n); for (let r = L * (0.6 + 0.35 * age); r < L * 1.12; r += 1.5) { const X = Math.round((q.x + ox + q.f * Math.cos(an) * r) / 2) * 2, Y = Math.round((q.y + oy + Math.sin(an) * r) / 2) * 2, e = r / L; if (seen.has(X * 4096 + Y) || (age > 0.3 && (((X + Y) >> 1) & 1)) || (age > 0.65 && ((X >> 1) & 1))) continue; seen.add(X * 4096 + Y); g.globalAlpha = 0.85 - age * 0.6; dot(g, X, Y, 2, e > 1 ? C[0] : e > 0.86 ? C[1] : C[2]); } } } g.globalAlpha = 1; } else if (S.act !== 'swing') S.trail.length = 0;
    if (D.thrust && S.act === 'swing') { const p = ease(S.t / S.d, S.cur[5]); if (p > 0.25 && p < 0.9) for (let i = 0; i < 12; i++) { g.globalAlpha = 0.7 * (1 - i / 12); dot(g, wx + f * Math.cos(tilt) * (L * 1.1 - i * 4), wy + Math.sin(tilt) * (L * 1.1 - i * 4) + ((i % 3) - 1) * 3, 2, S.lvl ? '#ffc050' : '#dfe6ee'); } g.globalAlpha = 1; }
    if (k === 'twin') { const [bx, by] = hand(true); blade(g, bx + ox, by + oy, S.act === 'swing' ? -a - 0.9 : S.act === 'charge' ? (S.side > 0 ? -1.5 : 0.6) + tilt : -0.5, s, id, f); }
    blade(g, wx, wy, a, s, id, f); if (gl > 0) blade(g, wx, wy, a, s, id, f, Math.min(1, gl));
    if (k === 'sword') { const [bx, by] = hand(true), up = S.act === 'block', sh = shield(), z = up ? 17 : 13, X = up ? pcx() + f * 12 : bx + f * 1, Y = up ? pcy() + Math.sin(S.aim) * 6 : by - 1; g.imageSmoothingEnabled = false; g.drawImage(sh, Math.round(X + ox - z / 2), Math.round(Y + oy - z / 2), z, z); } }
  { const b = E.drawPlayer; E.drawPlayer = function (g, cam, p, look, opts) { if (!F.on || p !== P || !opts || opts.species !== 'rock' || opts.dead) return b.apply(this, arguments); const k = mine(), a = Array.prototype.slice.call(arguments); if (k) a[4] = Object.assign({}, opts, { item: null, swing: 0 }); if (S.act === 'down' || S.act === 'roll') a[4] = Object.assign({}, a[4], { invuln: 0 });
    const X = pcx() - cam.x, Y = P.y + P.h - 11 - cam.y, eight = (v) => Math.round(v / 0.785) * 0.785; let r;
    if (S.act === 'roll') { S.ghosts.forEach((q) => { g.save(); g.globalAlpha = 0.5 * (1 - q.t / 0.35); for (let i = 0; i < 26; i++) { const an = i / 26 * 6.283; dot(g, q.x + 6 - cam.x + Math.cos(an) * 10, q.y + P.h - 11 - cam.y + Math.sin(an) * 10, 2, i % 2 ? '#a8e0ff' : '#5a90d0'); } g.restore(); }); g.save(); g.translate(Math.round(X), Math.round(Y + 2)); g.rotate(eight(S.t / S.d * 6.283) * S.rd); g.scale(0.92, 0.92); g.translate(-Math.round(X), -Math.round(Y + 2)); try { r = b.apply(this, a); } finally { g.restore(); } return r; }
    if (S.act === 'down') { const u = S.t / S.d, an = u < 0.3 ? eight(u / 0.3 * 1.57 * 1) : u < 0.74 ? 1.57 : 1.57 * (1 - (u - 0.74) / 0.26); g.save(); g.translate(Math.round(X), Math.round(Y + (u < 0.3 ? 0 : 5 * an / 1.57))); g.rotate(an * S.rd); g.translate(-Math.round(X), -Math.round(Y)); try { r = b.apply(this, a); } finally { g.restore(); } return r; }
    if (S.act === 'ears') { const j = Math.floor(performance.now() / 40) % 2; g.save(); g.translate(j, 0); try { r = b.apply(this, a); } finally { g.restore(); } const C = col(), hy = Y - 12; [-1, 1].forEach((s) => { for (let y = -4; y <= 4; y += 2) for (let x = -4; x <= 4; x += 2) { const d = Math.hypot(x, y); if (d > 5) continue; dot(g, X + s * 10 + x + j, hy + y, 2, d > 3.6 ? '#08080c' : C[clamp(3 - Math.round((x + y) / 3), 1, 5)]); } }); return r; }
    r = b.apply(this, a); if (S.counter > 0 && Math.random() < 0.5) dot(g, X + R(-12, 12), Y + R(-24, 10), 2, '#a8e0ff'); if (k) try { weapon(g, cam, opts); } catch (e) { if (!F.err) { F.err = e; console.error(e); } }
    if (S.act === 'drink') { const u = S.t / S.d, c = icon(S.it.id); if (c) { g.imageSmoothingEnabled = false; g.drawImage(c, Math.round(X + P.face * 7 - 5), Math.round(Y - 14 - 2 * Math.sin(u * 20)), 10, 10); } g.fillStyle = '#08080c'; g.fillRect(Math.round(X - 13), Math.round(Y - 38), 26, 4); g.fillStyle = '#7ad87a'; g.fillRect(Math.round(X - 12), Math.round(Y - 37), Math.round(24 * u), 2); } return r; }; }
  if (RW.v4wetvis && RW.v4wetvis.into) RW.v4wetvis.into(E, 'drawPlayer');   /* clear underwater too */
  // on the big monsters: wounds, blood, stars when dizzy, breath when tired, red steam when angry
  function mood(g, cam) { (E.enemies || []).forEach((e) => { if (!isBig(e) || !CO.has(e) || e.v3immune) return; const c = cond(e), m = ctr(e), f = (e.v3gm && e.v3gm.face) || e.face || 1, x = m.x - cam.x, y = m.y - cam.y, low = e.hp / e.maxhp, now = performance.now() / 1000, hx = x + f * e.w * 0.36, hy = y - e.h * 0.2; e.showBar = 0;
    c.scars.forEach(([u, v, t]) => { for (let i = -4; i <= 4; i++) dot(g, x + u * f * e.w * 0.8 + i * 2, y + v * e.h * 0.7 + i * t * 2, 2, Math.abs(i) < 3 ? '#8a1420' : '#3a060c'); });
    if (c.stun > 0 && c.why === 'dizzy') for (let i = 0; i < 5; i++) { const a = now * 4 + i * 1.2566, X = hx + Math.cos(a) * 26, Y = hy - 30 + Math.sin(a) * 7; dot(g, X - 2, Y, 6, '#c08a30'); dot(g, X, Y - 2, 2, '#ffe08a'); dot(g, X, Y + 4 + 2, 2, '#ffe08a'); dot(g, X, Y + 2, 2, '#fff6d0'); }
    if (RW.game && RW.game.paused) return; if (low < 0.6 && Math.random() < (0.7 - low) * 0.5) FX.spawn({ x: m.x + R(-0.35, 0.35) * e.w, y: m.y + R(-0.1, 0.35) * e.h, vy: 20, grav: 260, life: 0.9, size: 2, color: Math.random() < 0.5 ? '#7a0e18' : '#4a0810' });
    if (c.tired > 0 && Math.random() < 0.25) FX.spawn({ x: m.x + f * e.w * 0.46, y: m.y + R(-6, 8), vx: f * R(20, 50), vy: R(-14, 6), life: 0.8, size: 2, color: '#c8d4dc', kind: 'smoke' }); if (c.angry > 0 && Math.random() < 0.6) FX.spawn({ x: m.x + f * e.w * 0.3 + R(-16, 16), y: m.y - e.h * 0.3, vy: R(-70, -30), life: 0.6, size: 2, color: Math.random() < 0.5 ? '#ff4030' : '#a01818', add: true, kind: 'glow' }); if (c.roar > 0) { c.roar -= 1 / 60; const r0 = (0.9 - c.roar) * 260; g.globalAlpha = Math.max(0, c.roar) * 0.5; for (let k = 0; k < 3; k++) for (let i = 0; i < 70; i++) { const a = i / 70 * 6.283, q = r0 - k * 22; if (q > 10) dot(g, hx + Math.cos(a) * q, hy + Math.sin(a) * q, 2, '#e8e0f0'); } g.globalAlpha = 1; } }); }
  { const b = FX.drawOver; FX.drawOver = function (g, cam) { const r = b.apply(this, arguments); if (!F.on) return r; try { const c = { x: Math.round(cam.x), y: Math.round(cam.y) }; mood(g, c); S.chips.forEach((q) => { const X = q.x - c.x, Y = q.y - c.y; for (let y = -q.r; y <= q.r; y++) for (let x = -q.r; x <= q.r; x++) { const d = Math.abs(x) + Math.abs(y) + ((x * 3 + y * 5 + q.s) % 3 === 0 ? 0.8 : 0); if (d > q.r + 0.9) continue; g.globalAlpha = q.t > 5 ? 6 - q.t : 1; dot(g, X + x, Y + y, 1, d > q.r ? '#08080c' : q.C[clamp(3 - Math.round((x + y) / 2), 1, 5)]); } }); g.globalAlpha = 1;
    if (S.red > 0.02) { g.globalAlpha = Math.min(1, S.red * 1.2); g.drawImage(edge(g.canvas.width, g.canvas.height), 0, 0); g.globalAlpha = 1; } } catch (e) { if (!F.err) { F.err = e; console.error(e); } } return r; }; }
  // no health bar for the big ones: you must watch them
  { const st = document.createElement('style'); st.textContent = 'body.v4hunt #v3rbbar{display:none!important}'; document.head.append(st); setInterval(() => document.body.classList.toggle('v4hunt', !!(F.on && BIG)), 400); }

  const F = RW.v4fight = { on: true, S, K, KIND, cond, go, big: () => BIG, get fight() { return fightT; }, part, err: null };
})(window.RW = window.RW || {});

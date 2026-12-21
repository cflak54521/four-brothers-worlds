// © 2026 Isaac Flake. All Rights Reserved.
// (this site) The training arena (Caleb 2026-12-20): from the F9 menu, a plain grey room outside the world, 400 blocks wide,
// with six zones side by side: one enemy, five enemies, twenty enemies, flying dummies, a boss-sized dummy, and a row of
// dummies. Nothing in there can hurt you, there are no cooldowns, mana stays full and arrows aren't used up. Enemies come
// back when they die. A panel gives every legendary, resets the zones, toggles half speed and shows your damage per second.
// F9 (or Leave) takes you back exactly where you were. The world is set aside and put back as it was; saving while inside
// keeps your real place.
(function (RW) {
  'use strict';
  const WD = RW.world, E = RW.ent, P = RW.player, U = RW.ui, FX = RW.fx;
  if (!WD || !E || !P || !FX) return;
  const T = RW.T, TS = RW.TILE || 16;
  const tile = (d) => { if (T[d.key] != null) return T[d.key]; const id = RW.TILES.length; RW.TILES.push(Object.assign({}, d, { id })); T[d.key] = id; return id; };
  const STONE = tile({ key: 'v4a_stone', name: 'Arena Stone', solid: true, hard: 999, time: 9, drop: null, colors: ['#6a6a70', '#5e5e64', '#76767c'], lockedMsg: 'Arena stone. Nothing can break it.' });
  const ZW = 64, PADX = 8, AW = PADX * 2 + ZW * 6, AH = 80, FLOOR = AH - 10;
  const ZONES = [{ n: 'One enemy', k: 'e', c: 1 }, { n: 'Five enemies', k: 'e', c: 5 }, { n: 'Twenty enemies', k: 'e', c: 20 }, { n: 'Flying dummies', k: 'fly' }, { n: 'Boss-sized dummy', k: 'boss' }, { n: 'Dummy row', k: 'row' }];
  let IN = null;
  const ON = { inside: () => !!IN, enter, leave };
  RW.v4arena = ON;
  Object.defineProperty(RW, 'v4noCd', { get: () => !!IN, configurable: true });   /* the weapons read this: no cooldowns in here */

  function place(x, y) { P.x = x; P.y = y; P.vx = 0; P.vy = 0; try { const v = RW.view, cam = RW.cam; cam.x = P.x + P.w / 2 - v.w / 2; cam.y = P.y + P.h / 2 - v.h / 2; } catch (e) { /* */ } }
  function enter() {
    if (IN || !(RW.game && RW.game.playing) || P.dead) return;
    if (RW.v4pocket && RW.v4pocket.inside && RW.v4pocket.inside()) { U && U.toast && U.toast('Leave the hall first.'); return; }
    const save = { W: WD.W, H: WD.H, fg: WD.fg, bg: WD.bg, meta: WD.meta, explored: WD.explored, skyTop: WD.skyTop, plant: WD.plant, wActive: WD.wActive, enemies: E.enemies, boss: E.boss, x: P.x, y: P.y, god: P.god, inv: JSON.parse(JSON.stringify(P.inv)), armor: JSON.parse(JSON.stringify(P.armor || {})), drops: E.drops };   /* the bag is put back on the way out: no loot from in here */
    const Ctor = WD.fg.constructor, fg = new Ctor(AW * AH), bg = new Ctor(AW * AH);
    for (let y = 0; y < AH; y++) for (let x = 0; x < AW; x++) { const i = y * AW + x, wall = x < 3 || x >= AW - 3 || y >= FLOOR || y < 2; fg[i] = wall ? STONE : T.air; bg[i] = STONE; }
    for (let z = 1; z < ZONES.length; z++) { const x = PADX + z * ZW; for (let y = FLOOR - 2; y < FLOOR; y++) fg[y * AW + x] = STONE; }   /* a low step between zones */
    Object.assign(WD, { W: AW, H: AH, fg, bg, meta: Object.assign({}, save.meta, { v4forges: [], v4hall: null, v4arena: true }), explored: new Uint8Array(AW * AH).fill(1), skyTop: new Int16Array(AW).fill(AH), plant: new Map(), wActive: new Set() });
    try { WD.recalcSky && WD.recalcSky(); } catch (e) { /* */ } if (WD.light) WD.light.w = 0;
    E.enemies = []; E.boss = null; E.drops = [];
    IN = { save, t: 0, slow: false, spawned: ZONES.map(() => []), dmg: [], total: 0 };
    place((PADX + 4) * TS, FLOOR * TS - P.h - 1);
    fillZones(true); document.body.classList.add('v4arena'); panel(true); U && U.toast && U.toast('Training arena. Nothing can hurt you here, no cooldowns. F9 to leave.');
  }
  function leave() {
    if (!IN) return; const s = IN.save;
    Object.assign(WD, { W: s.W, H: s.H, fg: s.fg, bg: s.bg, meta: s.meta, explored: s.explored, skyTop: s.skyTop, plant: s.plant, wActive: s.wActive });
    try { WD.recalcSky && WD.recalcSky(); } catch (e) { /* */ } if (WD.light) WD.light.w = 0;
    E.enemies = s.enemies || []; E.boss = s.boss || null; E.drops = s.drops || []; P.god = s.god;
    try { const had = new Set(); const scan = (o) => (o || []).forEach((it) => it && had.add(it.id)); scan(s.inv); Object.values(s.armor || {}).forEach((it) => it && had.add(it.id || it));
      const LEG = new Set((P.inv || []).concat(Object.values(P.armor || {})).map((it) => it && (it.id || it)).filter((id) => id && /^v4_(heirloom|runestaff|lastconst|aegis|crownhelm|heartrender)$/.test(id) && !had.has(id)));
      P.inv = s.inv; P.armor = s.armor; LEG.forEach((id) => P.add && P.add(id, 1)); U && U.dirty && U.dirty(); } catch (e) { /* */ }   /* the bag as it was, plus any legendaries you took in here */
    if (IN.slow && RW.v4slow) RW.v4slow(1, 0);
    IN = null; document.body.classList.remove('v4arena'); panel(false); place(s.x, s.y);
  }
  // ---------------- the zones ----------------
  const zx = (z) => (PADX + z * ZW) * TS, floorY = FLOOR * TS;
  const pool = () => Object.values(RW.SPECIES || {}).filter((s) => s.status === 'active' && s.spawn && (s.spawn.worlds || [s.world]).includes('rock') && s.role !== 'boss' && s.behavior !== 'swimmer' && !/^v4b_|^v3b_/.test(s.id) && !(s.spawn.medium === 'water'));
  function dummy(x, y, k, fly) { const e = E.spawnEnemy('v4_dummy', x, y); if (!e) return null; e.v4k = k; e.w = 18 * k; e.h = 34 * k; e.hp = e.maxhp = 1e12; e.harmless = true; e.customDraw = true; e.showBar = 0; e.homeX = x; e.homeY = y; e.noGrav = !!fly; e.v4arena = true; return e; }
  function fillZones(all) {
    if (!IN) return; const L = pool();
    ZONES.forEach((Z, z) => { const have = IN.spawned[z].filter((e) => !e.dead && E.enemies.includes(e)); IN.spawned[z] = have; const x0 = zx(z) + 3 * TS, w = (ZW - 6) * TS;
      if (Z.k === 'e') { while (have.length < Z.c && L.length) { const sp = L[Math.floor(Math.random() * L.length)], e = E.spawnEnemy(sp.id, x0 + Math.random() * w, floorY - 60 - Math.random() * 120); if (!e) break; e.v4arena = true; have.push(e); } }
      else if (!all) return;
      else if (Z.k === 'fly') [[0.15, 6], [0.4, 12], [0.65, 18], [0.88, 9]].forEach(([u, h]) => have.push(dummy(x0 + u * w, floorY - h * TS, 1, true)));
      else if (Z.k === 'boss') have.push(dummy(x0 + w / 2 - 9 * 8, floorY - 34 * 8, 8, false));
      else if (Z.k === 'row') for (let i = 0; i < 6; i++) have.push(dummy(x0 + 6 * TS + i * 7 * TS, floorY - 34, 1, false));
    }); }
  function resetZones() { if (!IN) return; E.enemies.filter((e) => e.v4arena).forEach((e) => { e.dead = true; }); E.enemies = E.enemies.filter((e) => !e.v4arena); IN.spawned = ZONES.map(() => []); fillZones(true); IN.dmg = []; IN.total = 0; }
  // ---------------- while inside ----------------
  let respawnT = 0;
  { const bA = P.actions; P.actions = function (dt) { const r = bA.apply(this, arguments);
      if (IN) { IN.t += dt; try { const mx = P.maxMana ? P.maxMana() : 0; if (mx) P.mana = mx; if (P.maxHp) P.hp = P.maxHp(); } catch (e) { /* */ }   /* mana and health stay full */
        if ((respawnT -= dt) <= 0) { respawnT = 2; fillZones(false); }
        E.enemies.forEach((e) => { if (e.v4arena && e.homeX != null) { e.x = e.homeX; e.y = e.homeY; e.vx = 0; e.vy = 0; } });   /* dummies stay put */
        if (P.y > (AH + 10) * TS) place((PADX + 4) * TS, FLOOR * TS - P.h - 1); }
      return r; }; }
  { const bH = P.hurt; P.hurt = function () { if (IN) return; return bH.apply(this, arguments); }; }   /* nothing hurts you here */
  if (E.dropItem) { const bDI = E.dropItem; E.dropItem = function () { if (IN) return; return bDI.apply(this, arguments); }; }   /* and nothing drops */
  if (RW.v4ammo && RW.v4ammo.take) { const bT = RW.v4ammo.take; RW.v4ammo.take = function () { if (!IN) return bT.apply(this, arguments); const id = RW.v4ammo.chosen && RW.v4ammo.chosen(); return (RW.v4ammo.ARROWS && (RW.v4ammo.ARROWS.find ? RW.v4ammo.ARROWS.find((a) => a.id === id) : null)) || (RW.v4ammo.ARROWS && RW.v4ammo.ARROWS[0]) || {}; }; }   /* arrows aren't used up */
  // damage per second: every hit on anything in here
  { const bD = E.damage; if (bD) E.damage = function (e, n) { if (IN && typeof n === 'number' && n > 0) { IN.dmg.push([performance.now(), n]); IN.total += n; } return bD.apply(this, arguments); }; }
  // keep saves on your real place and world; no map, no admin dummies saved from in here
  const wrapSnap = () => { const G = RW.game; if (!G || !G.snapshot || G.__v4ar) return !!(G && G.__v4ar); G.__v4ar = true; const bSnap = G.snapshot; G.snapshot = function () { const s = bSnap.apply(this, arguments); try { if (IN) { const x = Math.round(IN.save.x), y = Math.round(IN.save.y); s.x = x; s.y = y; const key = WD.def && (WD.def.store || WD.def.id); if (s.pos && key) s.pos[key] = { x, y }; } } catch (e) { /* */ } return s; }; return true; };
  if (!wrapSnap()) { const iv = setInterval(() => { if (wrapSnap()) clearInterval(iv); }, 200); }
  const bExp = WD.saveExplored; if (bExp) WD.saveExplored = function () { if (!IN) return bExp.apply(this, arguments); const cur = WD.explored; WD.explored = IN.save.explored; try { return bExp.apply(this, arguments); } finally { WD.explored = cur; } };
  const bMark = WD.markExplored; if (bMark) WD.markExplored = function () { if (IN) return; return bMark.apply(this, arguments); };
  if (U && U.openModal) { const bOpen = U.openModal; U.openModal = function (id) { if (IN && id === 'map') return; return bOpen.apply(this, arguments); }; }
  if (RW.v4dummy) ['spawn', 'clear'].forEach((k) => { const b = RW.v4dummy[k]; if (b) RW.v4dummy[k] = function () { if (IN) { U && U.toast && U.toast('The arena has its own dummies.'); return; } return b.apply(this, arguments); }; });
  // F9 while inside: straight back out
  window.addEventListener('keydown', (e) => { if (IN && e.code === 'F9') { e.preventDefault(); e.stopImmediatePropagation(); leave(); } }, true);
  // ---------------- plain grey, signs, light ----------------
  if (WD.drawHills) { const bHl = WD.drawHills; WD.drawHills = function (g) { if (!IN) return bHl.apply(this, arguments); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#55555b'; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); }; }   /* no sky, no hills: plain grey */
  const SIGN = ZONES.map((Z) => { const c = document.createElement('canvas'), x = c.getContext('2d'); x.font = '16px VT323, monospace'; const w = Math.ceil(x.measureText(Z.n).width) + 10; c.width = w; c.height = 18; x.font = '16px VT323, monospace'; x.textBaseline = 'top'; x.fillStyle = 'rgba(20,20,26,0.75)'; x.fillRect(0, 0, w, 18); x.fillStyle = '#f0f0f4'; x.fillText(Z.n, 5, 1); return c; });
  { const bO = FX.drawOver; FX.drawOver = function (g, cam) { const r = bO.apply(this, arguments);
      if (IN) try { ZONES.forEach((Z, z) => { const c = SIGN[z], x = Math.round(zx(z) + ZW * TS / 2 - cam.x - c.width / 2), y = Math.round(floorY - 9 * TS - cam.y); g.save(); g.imageSmoothingEnabled = false; g.drawImage(c, x, y); g.restore(); }); } catch (e) { /* */ }   /* the zone names, drawn once as pictures */
      return r; }; }
  { const bU = FX.drawUnder; FX.drawUnder = function () { if (IN && FX.light) { const v = RW.view || { w: 800, h: 450 }, cam = RW.cam || { x: 0, y: 0 }; for (let x = -40; x < v.w + 120; x += 80) for (let y = -40; y < v.h + 120; y += 80) FX.light(cam.x + x, cam.y + y, 0.55, 0.55, 0.58); } return bU.apply(this, arguments); }; }   /* evenly lit, plain grey */
  // ---------------- the panel ----------------
  const css = document.createElement('style'); css.textContent = '#v4arenaP{position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:40;font-family:VT323,monospace;color:#e8e8ee;background:rgba(20,20,26,.86);box-shadow:0 0 0 2px rgba(8,8,12,.7),inset 0 0 0 1px rgba(200,200,220,.3);padding:5px 10px;display:none;text-align:center}' +
    '#v4arenaP button{font-family:VT323,monospace;font-size:16px;background:#2a2a34;color:#e8e8ee;border:1px solid #6a6a80;margin:2px 3px;padding:1px 8px;cursor:pointer}#v4arenaP button:hover{border-color:#fff}#v4arenaP .d{font-size:20px;color:#ffe8a0}' +
    'body.v4arena #v3mini,body.v4arena #v3minibtn{visibility:hidden!important}';
  document.head.append(css);
  const box = document.createElement('div'); box.id = 'v4arenaP'; document.body.append(box);
  const btn = (t, fn) => { const b = document.createElement('button'); b.textContent = t; b.onmousedown = (e) => { e.stopPropagation(); }; b.onclick = (e) => { e.stopPropagation(); fn(); }; return b; };
  const dps = document.createElement('div'); dps.className = 'd';
  function giveAll() { ['v4heirloom', 'v4staff', 'v4bow', 'v4aegis', 'v4crown', 'v4heartrender'].forEach((k) => { try { RW[k] && RW[k].give && RW[k].give(); } catch (e) { /* */ } }); }
  function slow() { if (!IN) return; IN.slow = !IN.slow; if (RW.v4slow) RW.v4slow(IN.slow ? 0.5 : 1, IN.slow ? 1e6 : 0); render(); }
  function render() { box.innerHTML = ''; const t = document.createElement('div'); t.textContent = 'Training arena: nothing hurts you, no cooldowns'; box.append(t, dps);
    const r = document.createElement('div'); r.append(btn('Give all legendaries', giveAll), btn('Reset zones', resetZones), btn(IN && IN.slow ? 'Half speed: ON' : 'Half speed: off', slow), btn('Leave (F9)', leave)); box.append(r); }
  function panel(on) { box.style.display = on ? 'block' : 'none'; if (on) render(); }
  setInterval(() => { if (!IN) return; const now = performance.now(); IN.dmg = IN.dmg.filter(([t]) => now - t < 5000); const s1 = IN.dmg.filter(([t]) => now - t < 1000).reduce((a, [, n]) => a + n, 0), s5 = IN.dmg.reduce((a, [, n]) => a + n, 0) / 5;
    dps.textContent = 'DPS ' + Math.round(s1).toLocaleString() + '  \u00B7  5 s avg ' + Math.round(s5).toLocaleString() + '  \u00B7  total ' + Math.round(IN.total).toLocaleString(); }, 200);
})(window.RW);

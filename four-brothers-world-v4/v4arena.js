// © 2026 Isaac Flake. All Rights Reserved.
// (this site) The training arena (Caleb 2026-12-20): from the F9 menu, a plain grey room outside the world, 400 blocks wide,
// with six zones side by side: one enemy, five enemies, twenty enemies, flying dummies, a boss-sized dummy, and a row of
// dummies. Nothing in there can hurt you, there are no cooldowns, mana stays full and arrows aren't used up. Enemies come
// back when they die. A panel gives every legendary, resets the zones, toggles half speed and shows your damage per second.
// Leave (panel or F9 menu) takes you back exactly where you were. The world is set aside and put back as it was; saving while inside
// keeps your real place.
(function (RW) {
  'use strict';
  const WD = RW.world, E = RW.ent, P = RW.player, U = RW.ui, FX = RW.fx;
  if (!WD || !E || !P || !FX) return;
  const T = RW.T, TS = RW.TILE || 16;
  const tile = (d) => { if (T[d.key] != null) return T[d.key]; const id = RW.TILES.length; RW.TILES.push(Object.assign({}, d, { id })); T[d.key] = id; return id; };
  const STONE = tile({ key: 'v4a_stone', name: 'Arena Stone', solid: true, hard: 999, time: 9, drop: null, colors: ['#c4c6cc', '#bcbec4', '#caccd2'], lockedMsg: 'Arena stone. Nothing can break it.' });   /* (Caleb) light grey like the Rivals arena */
  const ZW = 64, PADX = 8, AW = PADX * 2 + ZW * 7, AH = 90, FLOOR = AH - 20;
  const ZONES = [{ n: 'One enemy', k: 'e', c: 1 }, { n: 'Five enemies', k: 'e', c: 5 }, { n: 'Twenty enemies', k: 'e', c: 20 }, { n: 'Flying dummies', k: 'fly' }, { n: 'Boss-sized dummy', k: 'boss' }, { n: 'Dummy row', k: 'row' }, { n: 'Water pool', k: 'water' }];
  let IN = null;
  const ON = { inside: () => !!IN, enter, leave };
  RW.v4arena = ON;
  Object.defineProperty(RW, 'v4noCd', { get: () => !!IN, configurable: true });   /* the weapons read this: long waits (over 1 s) are cleared in here; click cooldowns stay (Caleb 23:56) */

  function place(x, y) { P.x = x; P.y = y; P.vx = 0; P.vy = 0; try { const v = RW.view, cam = RW.cam; cam.x = P.x + P.w / 2 - v.w / 2; cam.y = P.y + P.h / 2 - v.h / 2; } catch (e) { /* */ } }
  function enter() {
    if (IN || !(RW.game && RW.game.playing) || P.dead) return;
    if (RW.v4pocket && RW.v4pocket.inside && RW.v4pocket.inside()) { U && U.toast && U.toast('Leave the hall first.'); return; }
    const save = { W: WD.W, H: WD.H, fg: WD.fg, bg: WD.bg, meta: WD.meta, explored: WD.explored, skyTop: WD.skyTop, plant: WD.plant, wActive: WD.wActive, enemies: E.enemies, boss: E.boss, x: P.x, y: P.y, god: P.god, inv: JSON.parse(JSON.stringify(P.inv)), armor: JSON.parse(JSON.stringify(P.armor || {})), drops: E.drops };   /* the bag is put back on the way out: no loot from in here */
    const Ctor = WD.fg.constructor, fg = new Ctor(AW * AH), bg = new Ctor(AW * AH);
    for (let y = 0; y < AH; y++) for (let x = 0; x < AW; x++) { const i = y * AW + x, wall = x < 3 || x >= AW - 3 || y >= FLOOR || y < 2;   /* the pool is dug into the floor after */ fg[i] = wall ? STONE : T.air; bg[i] = STONE; }
    for (let z = 1; z < ZONES.length; z++) { const x = PADX + z * ZW; for (let y = FLOOR - 2; y < FLOOR; y++) fg[y * AW + x] = STONE; }   /* a low step between zones */
    // (Caleb) ramps and raised platforms, Rivals style: a platform 3 high with stepped ramps each side, in the enemy and row zones
    [0, 1, 2, 5].forEach((z) => { const x0 = PADX + z * ZW + 40, w = 12; for (let h = 1; h <= 3; h++) { const y = FLOOR - h; for (let x = x0 - (3 - h) - 1; x <= x0 + w + (3 - h); x++) fg[y * AW + x] = STONE; } });
    [3].forEach((z) => { const x0 = PADX + z * ZW + 8; for (let k = 0; k < 3; k++) { const y = FLOOR - 6 - k * 5, xa = x0 + k * 16; for (let x = xa; x < xa + 9; x++) fg[y * AW + x] = STONE; } });   /* floating ledges by the flying dummies */
    { const z = 6, x0 = PADX + z * ZW + 20; for (let y = FLOOR; y < FLOOR + 8 && y < AH - 1; y++) for (let x = x0; x < x0 + 20; x++) fg[y * AW + x] = T.water; }   /* a small pool, 20 x 8 */
    Object.assign(WD, { W: AW, H: AH, fg, bg, meta: Object.assign({}, save.meta, { v4forges: [], v4hall: null, v4arena: true, v3lairs: ((save.meta && save.meta.v3lairs) || []).map((l) => Object.assign({}, l, { x: PADX + 4 * ZW + ZW / 2, y: FLOOR - Math.min(24, (l.ry || 10) + 2) })) }),   /* the ring bosses' lairs, copied into the boss zone */ explored: new Uint8Array(AW * AH).fill(1), skyTop: new Int16Array(AW).fill(AH), plant: new Map(), wActive: new Set() });
    try { WD.recalcSky && WD.recalcSky(); } catch (e) { /* */ } if (WD.light) WD.light.w = 0;
    E.enemies = []; E.boss = null; E.drops = [];
    const fl = P.flags || (P.flags = {}); save.introGM = fl.v3introGM; save.introSJ = fl.v3introSJ; fl.v3introGM = 1; fl.v3introSJ = 1;   /* no boss intro cutscenes in here (they freeze you); your own flags come back on the way out */
    IN = { save, t: 0, slow: false, spawned: ZONES.map(() => []), dmg: [], total: 0 };
    place((PADX + 4) * TS, FLOOR * TS - P.h - 1);
    fillZones(true); document.body.classList.add('v4arena'); panel(true); U && U.toast && U.toast('Training arena. Nothing can hurt you here, no cooldowns. Leave from the panel at the top.');
  }
  function leave() {
    if (!IN) return; const s = IN.save;
    Object.assign(WD, { W: s.W, H: s.H, fg: s.fg, bg: s.bg, meta: s.meta, explored: s.explored, skyTop: s.skyTop, plant: s.plant, wActive: s.wActive });
    try { WD.recalcSky && WD.recalcSky(); } catch (e) { /* */ } if (WD.light) WD.light.w = 0;
    E.enemies = s.enemies || []; E.boss = s.boss || null; E.drops = s.drops || []; P.god = s.god; if (P.flags) { P.flags.v3introGM = s.introGM; P.flags.v3introSJ = s.introSJ; }
    try { const had = new Set(); const scan = (o) => (o || []).forEach((it) => it && had.add(it.id)); scan(s.inv); Object.values(s.armor || {}).forEach((it) => it && had.add(it.id || it));
      const LEG = new Set((P.inv || []).concat(Object.values(P.armor || {})).map((it) => it && (it.id || it)).filter((id) => id && /^v4_(heirloom|runestaff|lastconst|aegis|crownhelm|heartrender)$/.test(id) && !had.has(id)));
      P.inv = s.inv; P.armor = s.armor; LEG.forEach((id) => P.add && P.add(id, 1)); U && U.dirty && U.dirty(); } catch (e) { /* */ }   /* the bag as it was, plus any legendaries you took in here */
    if (IN.slow && RW.v4slow) RW.v4slow(1, 0);
    IN = null; document.body.classList.remove('v4arena'); panel(false); place(s.x, s.y);
  }
  // ---------------- the zones ----------------
  const zx = (z) => (PADX + z * ZW) * TS, floorY = FLOOR * TS;
  const pool = () => Object.values(RW.SPECIES || {}).filter((s) => s.status === 'active' && s.spawn && (s.spawn.worlds || [s.world]).includes('rock') && s.role !== 'boss' && s.behavior !== 'swimmer' && !/^v4b_|^v3b_/.test(s.id) && !(s.spawn.medium === 'water'));
  function dummy(x, y, k, fly) { const e = E.spawnEnemy('v4_dummy', x, y); if (!e) return null; e.v4k = k; e.w = 18 * k; e.h = 34 * k; e.hp = e.maxhp = 1e12; e.harmless = true; e.customDraw = true; e.showBar = 0; e.homeX = x; e.homeY = y; e.noGrav = !!fly; e.v4arena = true; e.v3summon = true; return e; }
  function fillZones(all) {
    if (!IN) return; const L = pool();
    IN.want = IN.want || [];
    ZONES.forEach((Z, z) => { let have = IN.spawned[z].filter((e) => !e.dead && E.enemies.includes(e)); const x0 = zx(z) + 3 * TS, w = (ZW - 6) * TS;
      // the game drops anything over 75 blocks from you, so a zone is rebuilt whenever you come near and some are missing
      const near = Math.abs(zx(z) + ZW * TS / 2 - (P.x + P.w / 2)) < 66 * TS; if (!near && !all) { IN.spawned[z] = have; return; }
      if (!all && have.length >= (IN.want[z] || 0)) { IN.spawned[z] = have; return; }
      have.forEach((e) => { e.dead = true; }); E.enemies = E.enemies.filter((e) => !have.includes(e)); have = []; IN.spawned[z] = have;
      if (Z.k === 'e') { const n = Z.c, plat = (x) => x > zx(z) + 35 * TS && x < zx(z) + 58 * TS, free = []; for (let x = x0; x < x0 + w; x += TS) if (!plat(x)) free.push(x); for (let k = 0; k < n; k++) { const x = n === 1 ? x0 + w * 0.3 : free[Math.min(free.length - 1, Math.floor((k + 0.5) / n * free.length))]; const d0 = dummy(x, floorY - 34, 1, false); if (d0 && n > 1) d0.v4group = z; have.push(d0); } }   /* dummies instead of enemies (Caleb 23:58), spread over the free floor; a group shows one combined number */
      else if (Z.k === 'fly') [[0.15, 6], [0.4, 12], [0.65, 18], [0.88, 9]].forEach(([u, h]) => have.push(dummy(x0 + u * w, floorY - h * TS, 1, true)));
      else if (Z.k === 'boss') have.push(dummy(x0 + w / 2 - 9 * 8, floorY - 34 * 8, 8, false));
      else if (Z.k === 'row') for (let i = 0; i < 6; i++) have.push(dummy(x0 + 6 * TS + i * 7 * TS, floorY - 34, 1, false));
      else if (Z.k === 'water') { const px = zx(z) + 20 * TS; have.push(dummy(px + 5 * TS, floorY + 3 * TS, 1, true)); have.push(dummy(px + 13 * TS, floorY + 2 * TS, 1, true));
      }   /* no fish: only dummies (Caleb 23:58) */
      IN.want[z] = have.length; }); }
  function resetZones() { if (!IN) return; E.enemies.filter((e) => e.v4arena).forEach((e) => { e.dead = true; }); E.enemies = E.enemies.filter((e) => !e.v4arena); IN.spawned = ZONES.map(() => []); fillZones(true); IN.dmg = []; IN.total = 0; }
  // ---------------- while inside ----------------
  let respawnT = 0;
  { const bA = P.actions; P.actions = function (dt) { const r = bA.apply(this, arguments);
      if (IN) { IN.t += dt; try { const mx = P.maxMana ? P.maxMana() : 0; if (mx) P.mana = mx; if (P.maxHp && !IN.fight) P.hp = P.maxHp(); } catch (e) { /* */ }   /* mana (and health, unless they fight back) stay full */
        if ((respawnT -= dt) <= 0) { respawnT = 2; fillZones(false); }
        E.enemies.forEach((e) => { if (e.v4arena && !e.homeX && e.homeX !== 0) e.harmless = !IN.fight; if (e.v4arena && e.homeX != null) { e.x = e.homeX; e.y = e.homeY; e.vx = 0; e.vy = 0; } });   /* dummies stay put */
        if (P.y > (AH + 10) * TS) place((PADX + 4) * TS, FLOOR * TS - P.h - 1); }
      return r; }; }
  { const bH = P.hurt; P.hurt = function (d) { if (IN && !IN.fight) return; if (IN && typeof d === 'number') { const a = Array.prototype.slice.call(arguments); a[0] = Math.max(0, Math.min(d, (P.hp || 1) - 1)); if (a[0] <= 0) return; return bH.apply(this, a); } return bH.apply(this, arguments); }; }   /* nothing hurts you here, unless enemies fight back (then never below 1) */
  if (RW.net && RW.net.queueEdit) { const bQ = RW.net.queueEdit; RW.net.queueEdit = function () { if (IN) return; return bQ.apply(this, arguments); }; }   /* craters in here never reach the real world */
  RW.wid = () => (IN ? 'v4arena' : (WD.def && WD.def.id));   /* other players see you only if they're in the arena too */
  if (E.dropItem) { const bDI = E.dropItem; E.dropItem = function () { if (IN) return; return bDI.apply(this, arguments); }; }   /* and nothing drops */
  if (RW.v4ammo && RW.v4ammo.take) { const bT = RW.v4ammo.take; RW.v4ammo.take = function () { if (!IN) return bT.apply(this, arguments); const id = RW.v4ammo.chosen && RW.v4ammo.chosen(); return (RW.v4ammo.ARROWS && (RW.v4ammo.ARROWS.find ? RW.v4ammo.ARROWS.find((a) => a.id === id) : null)) || (RW.v4ammo.ARROWS && RW.v4ammo.ARROWS[0]) || {}; }; }   /* arrows aren't used up */
  // damage per second and the damage log: every hit on anything in here, named by what you held and which button you used last
  let lastL = 0, lastR = 0, logOn = false; const LOG = { by: new Map(), recent: [], big: null, crits: 0 };
  window.addEventListener('mousedown', (e) => { if (!IN) return; if (e.button === 0) lastL = performance.now(); if (e.button === 2) lastR = performance.now(); }, true);
  const attackName = () => { const h = P.held && P.held(), it = h && RW.ITEMS[h.id], nm = it ? it.name.replace(/^The /, '') : 'Fists', right = lastR > lastL; let x = right ? 'right click' : 'left click';
    if (h && h.id === 'v4_lastconst' && right && RW.v4bow && RW.v4bow.picked) x += ' (' + RW.v4bow.picked() + ')'; return nm + ' \u00B7 ' + x; };
  { const bD = E.damage; if (bD) E.damage = function (e, n) { if (IN && typeof n === 'number' && n > 0) { IN.dmg.push([performance.now(), n]); IN.total += n;
      const crit = !!arguments[4], k = attackName(), q = LOG.by.get(k) || { t: 0, n: 0, big: 0, c: 0 }; q.t += n; q.n++; q.big = Math.max(q.big, n); if (crit) { q.c++; LOG.crits++; } LOG.by.set(k, q);
      LOG.recent.unshift([k, Math.round(n), crit]); LOG.recent.length = Math.min(LOG.recent.length, 8); if (!LOG.big || n > LOG.big[1]) LOG.big = [k, Math.round(n)]; } return bD.apply(this, arguments); }; }
  const logBox = document.createElement('div'); logBox.style.cssText = 'text-align:left;font-size:15px;margin-top:4px;max-width:560px';
  function drawLog() { if (!logOn) { logBox.innerHTML = ''; return; } const f = (n) => Math.round(n).toLocaleString(), rows = [...LOG.by.entries()].sort((a, b) => b[1].t - a[1].t);
    logBox.innerHTML = '<div style="color:#ffe8a0">Biggest hit: ' + (LOG.big ? f(LOG.big[1]) + ' (' + LOG.big[0] + ')' : '-') + ' \u00B7 crits: ' + LOG.crits + '</div>' +
      '<table style="border-collapse:collapse;width:100%"><tr style="color:#9aa"><td>Attack</td><td>Total</td><td>Hits</td><td>Biggest</td><td>Crits</td></tr>' + rows.map(([k, q]) => '<tr><td>' + k + '</td><td>' + f(q.t) + '</td><td>' + q.n + '</td><td>' + f(q.big) + '</td><td>' + q.c + '</td></tr>').join('') + '</table>' +
      '<div style="color:#9aa;margin-top:3px">Last hits: ' + LOG.recent.map(([k, n, c]) => (c ? '<b style="color:#ffd070">' : '') + f(n) + (c ? '!</b>' : '')).join(', ') + '</div>'; }
  // bosses to call (Caleb: all of them, a list)
  function bossList() { const L = [['', '(choose)']]; Object.values(RW.SPECIES || {}).forEach((s) => { if (!s || s.status === 'cut') return; const boss = s.role === 'boss' || /^v3b_/.test(s.id) || s.isBoss; if (!boss || /_gk_|_hand|_part/.test(s.id)) return; L.push([s.id, s.name || s.id]); }); return L; }
  let calling = false;
  { const bS = E.spawnEnemy; E.spawnEnemy = function (id) { if (IN && !calling && /^v3b_/.test(String(id)) && !/_gk_/.test(String(id))) return null; return bS.apply(this, arguments); }; }   /* the lairs copied in here never wake a ring boss by themselves */
  function callBoss(id) { if (!IN || !id) return; const sp = RW.SPECIES[id]; if (!sp) return; const x = zx(4) + ZW * TS / 2, y = floorY - 12 * TS;
    calling = true; try { const e = E.spawnEnemy(id, x - (sp.art && sp.art.w || 40) / 2, y - (sp.art && sp.art.h || 40)); if (!e) { U && U.toast && U.toast('That boss can\'t come here.'); return; } e.v4arena = true; e.v4arenaBoss = true; e.v3summon = true; e.provoked = true; if (/^v3b_/.test(id)) { e.customDraw = true; e.isRingBoss = true; e.v3lair = id; }
      if (sp.hp) e.hp = e.maxhp = sp.hp; U && U.toast && U.toast((sp.name || id) + ' is here.'); } catch (e) { U && U.toast && U.toast('That boss can\'t come here yet.'); } finally { calling = false; } }
  // called bosses stay inside the arena (some ring bosses head for their real lair far away and would be dropped)
  if (E.behaviors) Object.keys(E.behaviors).forEach((k) => { const bB = E.behaviors[k]; if (typeof bB !== 'function') return; E.behaviors[k] = function (e) { const r = bB.apply(this, arguments);
    if (IN && e && e.v4arenaBoss) { const cx = zx(4) + ZW * TS / 2; if (!Number.isFinite(e.x) || !Number.isFinite(e.y)) { e.x = cx; e.y = floorY - 12 * TS; } e.x = Math.max(3 * TS, Math.min((AW - 3) * TS - (e.w || 16), e.x)); e.y = Math.max(2 * TS, Math.min(floorY - (e.h || 16), e.y)); }
    return r; }; });
  function clearBosses() { E.enemies.filter((e) => e.v4arenaBoss).forEach((e) => { e.dead = true; }); E.enemies = E.enemies.filter((e) => !e.v4arenaBoss); }
  // keep saves on your real place and world; no map, no admin dummies saved from in here
  const wrapSnap = () => { const G = RW.game; if (!G || !G.snapshot || G.__v4ar) return !!(G && G.__v4ar); G.__v4ar = true; const bSnap = G.snapshot; G.snapshot = function () { const s = bSnap.apply(this, arguments); try { if (IN) { const x = Math.round(IN.save.x), y = Math.round(IN.save.y); s.x = x; s.y = y; if (s.flags) { s.flags = Object.assign({}, s.flags, { v3introGM: IN.save.introGM, v3introSJ: IN.save.introSJ }); } const key = WD.def && (WD.def.store || WD.def.id); if (s.pos && key) s.pos[key] = { x, y }; } } catch (e) { /* */ } return s; }; return true; };
  if (!wrapSnap()) { const iv = setInterval(() => { if (wrapSnap()) clearInterval(iv); }, 200); }
  const bExp = WD.saveExplored; if (bExp) WD.saveExplored = function () { if (!IN) return bExp.apply(this, arguments); const cur = WD.explored; WD.explored = IN.save.explored; try { return bExp.apply(this, arguments); } finally { WD.explored = cur; } };
  const bMark = WD.markExplored; if (bMark) WD.markExplored = function () { if (IN) return; return bMark.apply(this, arguments); };
  if (U && U.openModal) { const bOpen = U.openModal; U.openModal = function (id) { if (IN && id === 'map') return; return bOpen.apply(this, arguments); }; }
  if (RW.v4dummy) ['spawn', 'clear'].forEach((k) => { const b = RW.v4dummy[k]; if (b) RW.v4dummy[k] = function () { if (IN) { U && U.toast && U.toast('The arena has its own dummies.'); return; } return b.apply(this, arguments); }; });
  /* (Caleb 23:53) F9 opens the test menu in here as everywhere; leave with the panel's Leave button or the menu's */
  // ---------------- plain grey, signs, light ----------------
  if (WD.drawHills) { const bHl = WD.drawHills; WD.drawHills = function (g) { if (!IN) return bHl.apply(this, arguments); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#a4a7ae'; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); }; }   /* no sky, no hills: light grey */
  if (WD.drawLight) { const bL = WD.drawLight; WD.drawLight = function () { if (IN) return; return bL.apply(this, arguments); }; }   /* (Caleb) bright, even light: no darkness in here */
  // the tile grid: a darker line along the top and left of every arena block, and a faint grid on the back wall
  { const bU2 = FX.drawUnder; FX.drawUnder = function (g, cam) { if (IN) try { const v = RW.view || { w: 800, h: 450 }, x0 = Math.floor(cam.x / TS), y0 = Math.floor(cam.y / TS), x1 = x0 + Math.ceil(v.w / TS) + 1, y1 = y0 + Math.ceil(v.h / TS) + 1; g.save();
        for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) { const t = WD.get(tx, ty), X = Math.round(tx * TS - cam.x), Y = Math.round(ty * TS - cam.y);
          if (t === STONE) { g.fillStyle = 'rgba(70,74,86,0.55)'; g.fillRect(X, Y, TS, 1); g.fillRect(X, Y, 1, TS); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(X + 1, Y + 1, TS - 2, 1); }
          else if (t === T.air && (tx % 4 === 0 || ty % 4 === 0)) { g.fillStyle = 'rgba(80,84,96,0.18)'; if (tx % 4 === 0) g.fillRect(X, Y, 1, TS); if (ty % 4 === 0) g.fillRect(X, Y, TS, 1); } }
        g.restore(); } catch (e) { /* only a look */ } return bU2.apply(this, arguments); }; }
  const SIGN = ZONES.map((Z) => { const c = document.createElement('canvas'), x = c.getContext('2d'); x.font = '16px VT323, monospace'; const w = Math.ceil(x.measureText(Z.n).width) + 10; c.width = w; c.height = 18; x.font = '16px VT323, monospace'; x.textBaseline = 'top'; x.fillStyle = 'rgba(20,20,26,0.75)'; x.fillRect(0, 0, w, 18); x.fillStyle = '#f0f0f4'; x.fillText(Z.n, 5, 1); return c; });
  { const bO = FX.drawOver; FX.drawOver = function (g, cam) { const r = bO.apply(this, arguments);
      if (IN) try { ZONES.forEach((Z, z) => { const grp = E.enemies.filter((e) => e.v4group === z && !e.dead); if (grp.length) { const dps = grp.reduce((a, e) => a + (e.__dps || 0), 0), tot = grp.reduce((a, e) => a + (e.__tot || 0), 0), x = Math.round(zx(z) + ZW * TS / 2 - cam.x), y = Math.round(floorY - 6 * TS - cam.y);   /* (Caleb) one combined DPS for the whole group */
          g.save(); g.font = '14px VT323, monospace'; g.textAlign = 'center'; const t = 'All ' + grp.length + ': DPS ' + Math.round(dps).toLocaleString() + '  \u00B7  total ' + Math.round(tot).toLocaleString(); g.fillStyle = '#0c0a10'; g.fillText(t, x + 1, y + 1); g.fillStyle = '#ffe9b0'; g.fillText(t, x, y); g.restore(); } });
        ZONES.forEach((Z, z) => { const c = SIGN[z], x = Math.round(zx(z) + ZW * TS / 2 - cam.x - c.width / 2), y = Math.round(floorY - 9 * TS - cam.y); g.save(); g.imageSmoothingEnabled = false; g.drawImage(c, x, y); g.restore(); }); } catch (e) { /* */ }   /* the zone names, drawn once as pictures */
      return r; }; }
  // ---------------- upbeat training music (Caleb) ----------------
  if (RW.audio && RW.audio.tick) { const AU = RW.audio, bT = AU.tick; let next = 0, step = 0; const BPM = 124, S16 = 60 / BPM / 4, SC = [0, 3, 5, 7, 10, 12, 15], BASS = [0, 0, 7, 5, 3, 3, 5, 7];
    AU.tick = function () { if (!IN) return bT.apply(this, arguments); if (!AU.ctx || AU.muted || !AU.music) return; const C = AU.ctx, now = C.currentTime; if (next < now) next = now + 0.05; if (AU.zone !== 'v4arena') { AU.zone = 'v4arena'; try { AU.drone && AU.drone(55); } catch (e) { /* */ } }
      while (next < now + 0.25) { const t = next, st = step % 64, beat = st % 4 === 0;
        const env = (node, v, d) => { const g = C.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + d); node.connect(g); g.connect(AU.music); };
        if (beat) { const o = C.createOscillator(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12); env(o, 0.5, 0.18); o.start(t); o.stop(t + 0.2); }   /* kick */
        if (st % 4 === 2 && AU.noiseBuf) { const n = C.createBufferSource(); n.buffer = AU.noiseBuf; const f = C.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000; n.connect(f); env(f, 0.12, 0.05); n.start(t, Math.random()); n.stop(t + 0.06); }   /* hat */
        if (st % 16 === 8 && AU.noiseBuf) { const n = C.createBufferSource(); n.buffer = AU.noiseBuf; const f = C.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; n.connect(f); env(f, 0.22, 0.14); n.start(t, Math.random()); n.stop(t + 0.15); }   /* snare */
        if (st % 2 === 0) { const o = C.createOscillator(); o.type = 'square'; o.frequency.value = 55 * Math.pow(2, BASS[Math.floor(st / 8) % 8] / 12); const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 600; o.connect(f); env(f, 0.12, S16 * 1.8); o.start(t); o.stop(t + S16 * 2); }   /* bass */
        if (st % 2 === 1 || st % 8 === 0) { const o = C.createOscillator(); o.type = 'triangle'; o.frequency.value = 220 * Math.pow(2, (SC[(st * 3 + Math.floor(st / 16) * 2) % SC.length] + BASS[Math.floor(st / 8) % 8]) / 12); env(o, 0.06, S16 * 1.5); o.start(t); o.stop(t + S16 * 2); }   /* arpeggio */
        next += S16; step++; } }; }
  // ---------------- the panel ----------------
  const css = document.createElement('style'); css.textContent = '#v4arenaP td{padding:0 6px}#v4arenaP{position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:40;font-family:VT323,monospace;color:#e8e8ee;background:rgba(20,20,26,.86);box-shadow:0 0 0 2px rgba(8,8,12,.7),inset 0 0 0 1px rgba(200,200,220,.3);padding:5px 10px;display:none;text-align:center}' +
    '#v4arenaP button{font-family:VT323,monospace;font-size:16px;background:#2a2a34;color:#e8e8ee;border:1px solid #6a6a80;margin:2px 3px;padding:1px 8px;cursor:pointer}#v4arenaP button:hover{border-color:#fff}#v4arenaP .d{font-size:20px;color:#ffe8a0}' +
    'body.v4arena #v3mini,body.v4arena #v3minibtn{visibility:hidden!important}';
  document.head.append(css);
  const box = document.createElement('div'); box.id = 'v4arenaP'; document.body.append(box);
  const btn = (t, fn) => { const b = document.createElement('button'); b.textContent = t; b.onmousedown = (e) => { e.stopPropagation(); }; b.onclick = (e) => { e.stopPropagation(); fn(); }; return b; };
  const dps = document.createElement('div'); dps.className = 'd';
  function giveAll() { ['v4heirloom', 'v4staff', 'v4bow', 'v4aegis', 'v4crown', 'v4heartrender'].forEach((k) => { try { RW[k] && RW[k].give && RW[k].give(); } catch (e) { /* */ } }); }
  function slow() { if (!IN) return; IN.slow = !IN.slow; if (RW.v4slow) RW.v4slow(IN.slow ? 0.5 : 1, IN.slow ? 1e6 : 0); render(); }
  function render() { box.innerHTML = ''; const t = document.createElement('div'); t.textContent = 'Training arena: nothing hurts you, no long cooldowns'; box.append(t, dps);
    const r = document.createElement('div'); r.append(btn('Give all legendaries', giveAll), btn('Reset zones', resetZones), btn(IN && IN.slow ? 'Half speed: ON' : 'Half speed: off', slow), btn(IN && IN.fight ? 'Enemies fight back: ON' : 'Enemies fight back: off', () => { if (IN) { IN.fight = !IN.fight; render(); } }), btn(logOn ? 'Damage log: ON' : 'Damage log: off', () => { logOn = !logOn; render(); }), btn('Leave the arena', leave)); box.append(r);
    const r2 = document.createElement('div'); const sel = document.createElement('select'); sel.style.cssText = 'font-family:VT323,monospace;font-size:16px;background:#2a2a34;color:#e8e8ee;border:1px solid #6a6a80'; bossList().forEach(([id, n]) => { const o = document.createElement('option'); o.value = id; o.textContent = n; sel.append(o); }); sel.onmousedown = (e) => e.stopPropagation();
    r2.append(document.createTextNode('Call a boss: '), sel, btn('Call', () => callBoss(sel.value)), btn('Clear bosses', clearBosses)); box.append(r2); box.append(logBox); }
  function panel(on) { box.style.display = on ? 'block' : 'none'; if (on) render(); }
  setInterval(() => { if (!IN) return; const now = performance.now(); IN.dmg = IN.dmg.filter(([t]) => now - t < 5000); const s1 = IN.dmg.filter(([t]) => now - t < 1000).reduce((a, [, n]) => a + n, 0), s5 = IN.dmg.reduce((a, [, n]) => a + n, 0) / 5;
    drawLog(); dps.textContent = 'DPS ' + Math.round(s1).toLocaleString() + '  \u00B7  5 s avg ' + Math.round(s5).toLocaleString() + '  \u00B7  total ' + Math.round(IN.total).toLocaleString(); }, 200);
})(window.RW);

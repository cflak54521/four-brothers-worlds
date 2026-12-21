// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere (this site, Caleb 2026-12-18): arrows.
//  * Every bow now needs arrows (the legendary one too). No arrows: no shot. Arrows are used up (never picked back up).
//  * Four kinds to start: Wooden, Stone (a little harder), Fire (sets things burning) and Poison. 25 per craft.
//  * They're made at a Fletcher's Table, which is also where all bows are made now. The table is made at a workbench.
//  * Arrows go straight into the bag, never onto the hotbar (Caleb 2026-12-21).
//  * The ammo slot: choose which arrows you shoot, in the bag (the Ammo box) or by right-clicking arrows in the bag. If
//    your chosen arrows run out, the next kind you have is used. A small ammo counter sits by the hotbar.
(function (RW) {
  'use strict';
  const P = RW.player, U = RW.ui, A = RW.art, R = RW.register, E = RW.ent;
  if (!P || !U || !A || !R || !R.item) return;
  const T = RW.T;
  const tile = (d) => { if (T[d.key] != null) return T[d.key]; const id = RW.TILES.length; RW.TILES.push(Object.assign({}, d, { id })); T[d.key] = id; return id; };
  const has = (id) => !!RW.ITEMS[id];
  // ---------------- the arrows ----------------
  const ARROWS = [
    { id: 'v4arrow_wood', name: 'Wooden Arrow', dmg: 0, fx: null, shaft: '#9a7048', head: '#c8c0b4', fl: '#e8e0d0', desc: 'Plain arrows. Every bow needs arrows.' },
    { id: 'v4arrow_stone', name: 'Stone Arrow', dmg: 3, fx: null, shaft: '#9a7048', head: '#7d787e', fl: '#e8e0d0', desc: 'A knapped stone head: a little more damage.' },
    { id: 'v4arrow_fire', name: 'Fire Arrow', dmg: 2, fx: 'fire', shaft: '#9a7048', head: '#ff8a30', fl: '#ffd080', desc: 'Sets what it hits burning.' },
    { id: 'v4arrow_poison', name: 'Poison Arrow', dmg: 2, fx: 'poison', shaft: '#6a7a48', head: '#7ad86a', fl: '#c8f0a0', desc: 'Poisons what it hits.' } ];
  const BY = {}; ARROWS.forEach((a) => { BY[a.id] = a; if (!has(a.id)) R.item({ id: a.id, name: a.name, kind: 'material', stack: 999, v4arrow: 1, icon: { s: 'shard', a: a.head, b: a.shaft }, desc: a.desc + ' Shot from any bow. Choose your arrows in the bag (Ammo).' }); });
  const icon = (a) => { const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'), p = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
    for (let k = 0; k < 10; k++) p(3 + k, 12 - k, a.shaft); p(13, 2, a.head); p(12, 2, a.head); p(13, 3, a.head); p(14, 1, a.head); p(11, 3, a.head);
    p(2, 12, a.fl); p(3, 13, a.fl); p(2, 13, a.fl); p(1, 13, a.fl); p(3, 14, a.fl); if (a.fx === 'fire') { p(14, 0, '#ffe08a'); p(15, 1, '#ff6a20'); } if (a.fx === 'poison') { p(12, 4, '#4ab84a'); } c.__noHD = true; return c; };
  const ICONS = {}; ARROWS.forEach((a) => (ICONS[a.id] = icon(a)));
  const baseIcon = A.icon; A.icon = function (id) { if (ICONS[id]) return ICONS[id]; return baseIcon.apply(this, arguments); }; Object.keys(ICONS).forEach((id) => { if (A.icons) A.icons[id] = ICONS[id]; });
  // ---------------- the Fletcher's Table ----------------
  const FT = tile({ key: 'v4fletcher', name: 'Fletcher\'s Table', solid: true, hard: 1, time: 0.6, drop: 'v4_fletcher', decor: 'v4fletch', station: 'fletch' });
  if (!has('v4_fletcher')) R.item({ id: 'v4_fletcher', name: 'Fletcher\'s Table', kind: 'place', place: 'v4fletcher', icon: { s: 'bench', a: '#a07a52', b: '#e8e0d0' }, desc: 'Work station. Stand near it to make bows and arrows.' });
  A.decorExtra = A.decorExtra || {};
  A.decorExtra.v4fletch = function (g, t, x, y) { const r = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(x + a, y + b, w, h); };
    r(1, 6, 14, 3, '#a07a52'); r(1, 6, 14, 1, '#c09a6a'); r(2, 9, 2, 7, '#6a4a2e'); r(12, 9, 2, 7, '#6a4a2e'); r(4, 12, 8, 1, '#6a4a2e');
    r(3, 3, 1, 3, '#e8e0d0'); r(4, 2, 1, 4, '#ffffff'); r(5, 4, 1, 2, '#e8e0d0');   // feathers in a pot
    r(7, 5, 7, 1, '#9a7048'); r(13, 4, 1, 1, '#c8c0b4'); r(8, 4, 5, 1, '#7d787e'); };
  // recipes: the table at a workbench (or a knapping stone); arrows and every bow at the table
  const recipe = (r) => { if (has(r.out) && Object.keys(r.in).every(has) && !RW.RECIPES.some((q) => q.out === r.out && q.v4arrowR)) RW.RECIPES.push(Object.assign({ v4arrowR: 1 }, r)); };
  recipe({ out: 'v4_fletcher', in: { wood: 12, flint: 2 }, at: 'knap' });
  recipe({ out: 'v4arrow_wood', in: { wood: 5 }, at: 'fletch', n: 25 });
  recipe({ out: 'v4arrow_stone', in: { wood: 3, stone: 5 }, at: 'fletch', n: 25 });
  recipe({ out: 'v4arrow_fire', in: has('ember_gland') ? { wood: 3, ember_gland: 1 } : { wood: 3, torch: 3 }, at: 'fletch', n: 25 });
  recipe({ out: 'v4arrow_poison', in: has('scorpion_stinger') ? { wood: 3, scorpion_stinger: 1 } : { wood: 3, slime_gel: 3 }, at: 'fletch', n: 25 });
  const isBow = (it) => !!(it && ((it.ranged && it.ranged.kind === 'arrow') || it.id === 'v4_lastconst'));
  function moveBowRecipes() { RW.RECIPES.forEach((r) => { if (isBow(RW.ITEMS[r.out])) r.at = 'fletch'; }); }
  moveBowRecipes(); window.addEventListener('load', moveBowRecipes);
  // ---------------- the ammo slot ----------------
  const kinds = () => ARROWS.filter((a) => P.count(a.id) > 0);
  const chosen = () => { const f = P.flags || {}; const c = f.v4ammo && P.count(f.v4ammo) > 0 ? f.v4ammo : null; return c || (kinds()[0] || {}).id || null; };
  function choose(id) { P.flags = P.flags || {}; P.flags.v4ammo = id; U.toast && U.toast('Shooting ' + (BY[id] ? BY[id].name + 's' : 'arrows') + '.'); hud(); try { if (U.open === 'inv') ammoBox(); } catch (e) { } }
  // take one arrow for a shot: returns its kind, or null (and says so) when you have none
  let warnT = 0;
  function take() { const id = chosen(); if (!id) { if (performance.now() - warnT > 1500) { warnT = performance.now(); U.toast && U.toast('No arrows. Make some at a Fletcher\'s Table.'); RW.audio && RW.audio.sfx('deny'); } return null; } P.remove(id, 1); hud(); U.dirty && U.dirty(); return BY[id]; }
  RW.v4ammo = { take, chosen, ARROWS, choose };
  // (Caleb 2026-12-21 12:41) arrows go straight into the bag, never onto the hotbar (0-9); any on the hotbar move into the bag
  const HOT = 10, isArrow = (id) => !!BY[id];
  function tidy() { let moved = false; for (let i = 0; i < HOT; i++) { const s2 = P.inv[i]; if (!s2 || !isArrow(s2.id)) continue;
      let n = s2.n; const max = (RW.ITEMS[s2.id] || {}).stack || 999;
      for (let j = HOT; j < P.SLOTS && n > 0; j++) { const q = P.inv[j]; if (q && q.id === s2.id && q.n < max) { const k = Math.min(n, max - q.n); q.n += k; n -= k; } }
      for (let j = HOT; j < P.SLOTS && n > 0; j++) if (!P.inv[j]) { const k = Math.min(n, max); P.inv[j] = { id: s2.id, n: k }; n -= k; }
      if (n !== s2.n) moved = true; if (n <= 0) P.inv[i] = null; else s2.n = n; }   /* a full bag: what doesn't fit stays where it was */
    if (moved) { RW.ui && RW.ui.dirty && RW.ui.dirty(); } return moved; }
  const baseAdd = P.add; P.add = function (id, n) { if (!isArrow(id)) return baseAdd.apply(this, arguments);
    const it = RW.ITEMS[id]; if (!it) return n; const max = it.stack || 999;
    for (let i = 0; i < P.SLOTS && n > 0; i++) { const s2 = P.inv[i]; if (s2 && s2.id === id && s2.n < max) { const k = Math.min(n, max - s2.n); s2.n += k; n -= k; } }
    for (let i = HOT; i < P.SLOTS && n > 0; i++) if (!P.inv[i]) { const k = Math.min(n, max); P.inv[i] = { id, n: k }; n -= k; }   /* new stacks: the bag first */
    if (n > 0) n = baseAdd.call(this, id, n);   /* the bag is full: anywhere there is room */
    tidy(); RW.ui && RW.ui.dirty && RW.ui.dirty(); return n; };
  setInterval(() => { try { if (RW.game && RW.game.playing && !(U.open === 'inv')) tidy(); } catch (e) { /* */ } }, 1500);   /* also arrows already on the hotbar, but not while you are sorting the bag */
  // every normal bow uses one arrow a shot; the arrow adds its damage and its fire or poison
  const baseSwing = P.startSwing;
  P.startSwing = function () {
    const h = P.held && P.held(); if (!h || !h.ranged || h.ranged.kind !== 'arrow' || h.id === 'v4_lastconst') return baseSwing.apply(this, arguments);
    if (P.swingT > 0) return baseSwing.apply(this, arguments);
    const n0 = E.shots.length, a = take(); if (!a) return;
    const r = baseSwing.apply(this, arguments); const s = E.shots[E.shots.length - 1];
    if (E.shots.length > n0 && s && s.owner === 'p') { s.dmg += a.dmg; if (a.fx && !s.fx) s.fx = a.fx; if (a.fx === 'fire') s.color = '#ffb060'; if (a.fx === 'poison') s.color = '#9ae07a'; }
    else P.add(a.id, 1);   // it didn't shoot after all (too tired): give the arrow back
    return r;
  };
  // right-click arrows in the bag to choose them
  window.addEventListener('contextmenu', (e) => { try { if (U.open !== 'inv') return; const slot = e.target.closest && e.target.closest('.slot'); if (!slot) return; const i = [...slot.parentNode.children].indexOf(slot) + (slot.parentNode.id === 'invgrid' ? 0 : 0); const s = P.inv[i]; if (s && BY[s.id]) { e.preventDefault(); e.stopImmediatePropagation(); choose(s.id); } } catch (x) { /* fine */ } }, true);
  // the Ammo box in the bag
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  function ammoBox() { const host = document.getElementById('invtools'); if (!host) return; let box = document.getElementById('v4ammobox'); if (!box) { box = el('div'); box.id = 'v4ammobox'; box.style.cssText = 'display:flex;gap:4px;align-items:center;margin-top:6px'; host.parentNode.insertBefore(box, host.nextSibling); }
    box.innerHTML = ''; box.append(el('span', 'label', 'Ammo:'));
    ARROWS.forEach((a) => { const b = el('button', 'btn small' + (chosen() === a.id ? ' primary' : '')); b.type = 'button'; b.title = a.name + ' (' + P.count(a.id) + ')'; b.disabled = !P.count(a.id); const c = el('canvas'); c.width = c.height = 16; c.style.cssText = 'width:16px;height:16px;image-rendering:pixelated;vertical-align:middle'; c.getContext('2d').drawImage(ICONS[a.id], 0, 0); b.append(c, el('span', null, ' ' + P.count(a.id))); b.onclick = () => choose(a.id); box.append(b); }); }
  const baseRI = U.renderInv; U.renderInv = function () { const r = baseRI.apply(this, arguments); try { ammoBox(); } catch (e) { } return r; };
  // the ammo counter by the hotbar (only while you hold a bow)
  const tag = el('div'); tag.id = 'v4ammohud'; tag.style.cssText = 'position:fixed;left:50%;bottom:58px;transform:translateX(-50%);font:12px monospace;color:#e8e0d0;background:rgba(10,8,14,.7);padding:2px 6px;border:1px solid #3a3448;border-radius:3px;display:none;pointer-events:none;z-index:30';
  document.body.appendChild(tag);
  function hud() { const h = P.held && P.held(); if (!h || !isBow(h) || !(RW.game && RW.game.playing)) { tag.style.display = 'none'; return; } const id = chosen(); tag.style.display = 'block'; tag.textContent = id ? BY[id].name + 's: ' + P.count(id) : 'No arrows'; tag.style.color = id ? '#e8e0d0' : '#e07a7a'; }
  setInterval(hud, 300);
})(window.RW);

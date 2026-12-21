// © 2026 Isaac Flake. All Rights Reserved.
// v4bag (Caleb 2026-12-03, to-do list batch 2a: the bag)
//  * Sort: button or R while the bag is open. Bag slots only (the hotbar stays), locked slots skipped; by type
//    (tools and weapons, armour, blocks, ores and bars, food, everything else), then by name.
//  * Quick-stack: Q (or the button) pushes bag items into chests within 8 blocks that already hold the same thing.
//    Q still switches spells when no chest is near.
//  * Chests: 'Put everything in' beside 'Take everything'; click or Shift-click moves a whole stack either way.
//  * Right-click a stack of blocks, ores or other plain things to split it in half (food, crystals and armour still get
//    used or worn on right-click).
//  * Middle-click a bag slot to lock it (a padlock): sorting, quick-stack and 'Put everything in' leave it alone.
//  * Trash slot: drop an item on it to throw it away; click the trash to get the last one back. Rare things ask first.
//  * Search box at the top right of the bag and of every chest: things that don't match go dim.
//  * Bigger stacks: blocks and ores 999, bars and materials 250.
//  * A small yellow sparkle on things you just picked up, until you point at them.
//  * Drag and drop; right-click (or right-drag) while holding a stack puts 1 in each slot; double-click gathers a stack.
//  * F1 / F2 / F3: three sets of armour and trinkets. Press the set you're on to save what you wear into it.
(function (RW) {
  'use strict';
  const U = RW.ui, P = RW.player, I = () => RW.input, CH = () => RW.chests;
  if (!U || !P || !U.renderInv) return;
  const TS = RW.TILE || 16, HOT = 10;
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const paint = (c, id) => { const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.restore();   /* (this site, Caleb 2026-12-21) clear the whole picture: a bigger slot kept the last item's picture underneath */  if (id) try { g.drawImage(RW.art.icon(id), 0, 0); } catch (e) { /* no icon */ } };
  const save = () => { U.dirty && U.dirty(); RW.game && RW.game.saveSoon && RW.game.saveSoon(); };
  const flags = () => (P.flags = P.flags || {});
  const locked = () => (flags().v4locked = flags().v4locked || []);
  const isLocked = (i) => locked().includes(i);

  // ---------------- bigger stacks ----------------
  const isOre = (id, it) => /_ore$/.test(id) || it.kind === 'ore';
  Object.entries(RW.ITEMS).forEach(([id, it]) => {
    if (!it || (it.stack || 999) <= 1) return;
    const want = it.kind === 'place' || isOre(id, it) ? 999 : (/_bar$/.test(id) || it.kind === 'material') ? 250 : 0;
    if (want && (it.stack || 999) < want) it.stack = want;
  });

  // ---------------- sorting ----------------
  const group = (it) => { if (!it) return 9; if (it.kind === 'weapon' || it.kind === 'tool' || it.kind === 'rod' || it.power || it.dmg) return 0; if (it.kind === 'armor') return 1;
    if (it.kind === 'place' || it.kind === 'torch') return 2; if (/_ore$|_bar$/.test(it.id) || it.kind === 'material' || it.kind === 'ore') return 3; if (it.kind === 'food' || it.kind === 'crystal') return 4; return 5; };
  function sortBag() {
    const idx = []; for (let i = HOT; i < P.SLOTS; i++) if (!isLocked(i)) idx.push(i);
    const items = idx.map((i) => P.inv[i]).filter(Boolean); idx.forEach((i) => (P.inv[i] = null));
    const merged = []; items.forEach((s) => { const max = (RW.ITEMS[s.id] || {}).stack || 999; let n = s.n; merged.forEach((m) => { if (m.id === s.id && m.n < max && n > 0) { const k = Math.min(n, max - m.n); m.n += k; n -= k; } }); while (n > 0) { const k = Math.min(n, max); merged.push({ id: s.id, n: k }); n -= k; } });
    merged.sort((a, b) => { const A = RW.ITEMS[a.id] || {}, B = RW.ITEMS[b.id] || {}; return (group(A) - group(B)) || String(A.name || a.id).localeCompare(String(B.name || b.id)) || b.n - a.n; });
    merged.forEach((s, k) => { P.inv[idx[k]] = s; });
    RW.audio && RW.audio.sfx('ui'); U.toast('Bag sorted.'); save(); if (U.open === 'inv') U.renderInv();
  }

  // ---------------- quick-stack and putting everything in ----------------
  const chestsNear = (r) => { const C = CH(); if (!C) return []; const all = C.all(), tx = Math.floor((P.x + P.w / 2) / TS), ty = Math.floor((P.y + P.h / 2) / TS);
    return Object.keys(all).filter((k) => { if (k === 'pet_bags') return false; const [x, y] = k.split(',').map(Number); const t = RW.world.tile(x, y); return (t.storage || t.loot) && Math.hypot(x - tx, y - ty) <= r; }); };
  const putInto = (box, s) => { const max = (RW.ITEMS[s.id] || {}).stack || 999; let n = s.n; for (const b of box) if (b && b.id === s.id && b.n < max && n > 0) { const k = Math.min(n, max - b.n); b.n += k; n -= k; }
    for (let j = 0; j < box.length && n > 0; j++) if (!box[j]) { const k = Math.min(n, max); box[j] = { id: s.id, n: k }; n -= k; } return n; };
  function quickStack() {
    const keys = chestsNear(8); if (!keys.length) return false; const all = CH().all(); let moved = 0;
    for (let i = HOT; i < P.SLOTS; i++) { const s = P.inv[i]; if (!s || isLocked(i)) continue;
      for (const k of keys) { const box = all[k]; if (!box.some((b) => b && b.id === s.id)) continue; const before = s.n, left = putInto(box, s); moved += before - left; if (left > 0) s.n = left; else { P.inv[i] = null; break; } } }
    CH().save(); RW.audio && RW.audio.sfx(moved ? 'place' : 'ui'); U.toast(moved ? 'Put ' + moved + ' thing' + (moved > 1 ? 's' : '') + ' into nearby chests.' : 'Nothing here matches what the nearby chests hold.');
    save(); if (U.open === 'inv') U.renderInv(); if (U.open === 'chest') U.renderChest(); return true;
  }
  function putAll() {
    const at = U.chestAt; if (!at) return; const box = CH().ensure(at.x, at.y); let moved = 0, full = false;
    for (let i = HOT; i < P.SLOTS; i++) { const s = P.inv[i]; if (!s || isLocked(i)) continue; const before = s.n, left = putInto(box, s); moved += before - left; if (left > 0) { s.n = left; full = true; } else P.inv[i] = null; }
    CH().save(); RW.audio && RW.audio.sfx('place'); U.toast(moved ? (full ? 'The chest is full. ' : '') + 'Put ' + moved + ' thing' + (moved > 1 ? 's' : '') + ' in (not your hotbar or locked slots).' : 'Nothing to put in.'); save(); U.renderChest();
  }

  // ---------------- the trash slot ----------------
  let trash = null, trashArm = 0;
  const rare = (s) => { const it = RW.ITEMS[s.id] || {}; return it.tier === 'legendary' || it.tier === 'secret' || it.secret || it.v3loot || (it.stack === 1 && (it.kind === 'weapon' || it.kind === 'armor')); };
  function trashClick() {
    const cur = U.cursor;
    if (cur) {
      if (rare(cur) && trashArm < performance.now()) { trashArm = performance.now() + 3000; U.toast('Throw away the ' + RW.ITEMS[cur.id].name + '? Click the trash again.'); return; }
      trashArm = 0; trash = cur; U.cursor = null; RW.audio && RW.audio.sfx('break'); U.toast('Threw away ' + (cur.n > 1 ? cur.n + ' ' : '') + RW.ITEMS[cur.id].name + '. Click the trash to get it back.');
    } else if (trash) { U.cursor = trash; trash = null; RW.audio && RW.audio.sfx('pickup'); }
    const h = document.getElementById('held'); if (h) { h.classList.toggle('hidden-ui', !U.cursor); if (U.cursor) paint(h, U.cursor.id); }
    save(); U.renderInv();
  }

  // ---------------- "new" sparkles ----------------
  const fresh = new Set();
  { const bA = P.add; P.add = function (id, n) { const left = bA.apply(this, arguments); if (left < n && RW.game && RW.game.playing && !U._v4noNew) fresh.add(id); return left; }; }

  // ---------------- gear sets: F1 F2 F3 ----------------
  const GEAR = ['head', 'body', 'trinket', 'trinket2', 'trinket3'];
  function gearSet(k) {
    const f = flags(); f.v4sets = f.v4sets || {}; const cur = f.v4set || 1;
    const now = {}; GEAR.forEach((s) => (now[s] = P.armor[s] || null));
    if (k === cur) { f.v4sets[k] = now; U.toast('Saved what you wear as set ' + k + '.'); RW.audio && RW.audio.sfx('ui'); save(); return; }
    f.v4sets[cur] = now; const want = f.v4sets[k];
    if (!want) { f.v4set = k; U.toast('Set ' + k + ' is empty. Put on what you want, then press F' + k + ' to save it.'); save(); if (U.open === 'inv') U.renderInv(); return; }
    U._v4noNew = true;
    try { GEAR.forEach((s) => { if (P.armor[s] && P.armor[s] !== want[s]) P.unwear(s); });
      let missing = 0; GEAR.forEach((s) => { const id = want[s]; if (!id || P.armor[s] === id) return; if (P.has(id)) { const it = RW.ITEMS[id]; if (it.slot === 'trinket') { P.remove(id, 1); const old = P.armor[s]; P.armor[s] = id; if (old) P.add(old, 1); } else P.wear(it); } else missing++; });
      f.v4set = k; U.toast('Wearing set ' + k + (missing ? ' (' + missing + ' piece' + (missing > 1 ? 's' : '') + ' not in your bag)' : '') + '.'); } finally { U._v4noNew = false; }
    RW.audio && RW.audio.sfx('craft'); save(); if (U.open === 'inv') U.renderInv();
  }

  // ---------------- keys ----------------
  window.addEventListener('keydown', (e) => {
    if (RW.typing() || (I() && I().capturing) || !RW.game || !RW.game.playing) return;
    if (/^F[123]$/.test(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); gearSet(+e.code[1]); return; }
    if (e.code === 'KeyR' && U.open === 'inv') { e.preventDefault(); e.stopImmediatePropagation(); sortBag(); return; }
    if (e.code === 'KeyQ' && (!U.open || U.open === 'inv' || U.open === 'chest') && chestsNear(8).length) { e.preventDefault(); e.stopImmediatePropagation(); quickStack(); }
  }, true);

  // ---------------- the bag window: toolbar, trash, locks, sparkles, search, split ----------------
  const st = el('style'); st.textContent = `
.v4bar{display:flex;align-items:center;gap:6px;margin-left:auto;margin-right:8px}
.v4bar input{width:12ch;font:inherit;font-size:17px;padding:3px 6px;background:#0c0b12;color:#efe6d6;border:2px solid #2e2a38}
.v4bar .slot{width:34px;height:34px;position:relative;cursor:pointer}
.v4bar .slot::after{content:'';position:absolute;inset:0;background:no-repeat center/18px url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 9 9' shape-rendering='crispEdges'%3E%3Cpath fill='%23a89cb4' d='M1 2h7v1H1zM3 1h3v1H3zM2 3h5v5H2z'/%3E%3Cpath fill='%2312111a' d='M3 4h1v3H3zM5 4h1v3H5z'/%3E%3C/svg%3E");opacity:.55;pointer-events:none}
.v4bar .slot.full::after{opacity:0}
.slot{position:relative}
.slot .v4lock{position:absolute;left:1px;top:1px;width:9px;height:9px;pointer-events:none;background:no-repeat center/9px url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 9 9' shape-rendering='crispEdges'%3E%3Cpath fill='%23ffd890' d='M2 1h5v1H2zM2 2h1v2H2zM6 2h1v2H6zM1 4h7v5H1z'/%3E%3Cpath fill='%233a2a10' d='M4 5h1v2H4z'/%3E%3C/svg%3E")}
.slot .v4new{position:absolute;right:1px;top:1px;width:7px;height:7px;pointer-events:none;background:no-repeat center/7px url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 7 7' shape-rendering='crispEdges'%3E%3Cpath fill='%23ffe066' d='M3 0h1v7H3zM0 3h7v1H0z'/%3E%3Cpath fill='%23fff' d='M3 3h1v1H3z'/%3E%3C/svg%3E");animation:v4tw 1s steps(2) infinite}
@keyframes v4tw{50%{opacity:.4}}
.slot.v4dim{opacity:.25}
.v4sets{display:flex;gap:6px;align-items:center;margin:6px 0 2px;grid-column:1/-1;white-space:nowrap}
.v4sets .btn{white-space:nowrap}
#stash .v3hint{white-space:normal !important;max-width:500px}
.v4sets button{min-width:0;padding:2px 7px !important}
`; document.head.appendChild(st);
  let query = '';
  const matches = (s) => !query || (s && ((RW.ITEMS[s.id] || {}).name || s.id).toLowerCase().includes(query));
  const searchBox = (onChange) => { const i = el('input'); i.type = 'search'; i.placeholder = 'Search'; i.value = query; i.setAttribute('aria-label', 'Search');
    i.addEventListener('input', () => { query = i.value.trim().toLowerCase(); onChange(); }); i.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') i.blur(); }); return i; };
  const slotsOf = (g) => Array.from(g.children).filter((c) => c.classList.contains('slot'));
  const dimAll = () => { const g = document.getElementById('invgrid'); if (g) slotsOf(g).forEach((d, i) => d.classList.toggle('v4dim', !matches(P.inv[i]) && !!P.inv[i])); };

  const bR = U.renderInv;
  U.renderInv = function () {
    const r = bR.apply(this, arguments);
    try {
      const g = document.getElementById('invgrid'); if (!g) return r;
      slotsOf(g).forEach((d, i) => {
        if (isLocked(i)) d.append(el('i', 'v4lock'));
        const s = P.inv[i]; if (s && fresh.has(s.id)) { d.append(el('i', 'v4new')); d.addEventListener('mouseenter', () => { fresh.delete(s.id); const n = d.querySelector('.v4new'); if (n) n.remove(); }, { once: true }); }
      });
      dimAll();
      // the toolbar in the window's title row
      const head = document.querySelector('#inv .phead'); if (head) {
        let bar = head.querySelector('.v4bar'); if (bar) bar.remove(); bar = el('div', 'v4bar');
        const sort = el('button', 'btn small', 'Sort (R)'); sort.type = 'button'; sort.onclick = sortBag;
        const qs = el('button', 'btn small', 'Quick-stack (Q)'); qs.type = 'button'; qs.title = 'Puts bag items into chests within 8 blocks that already hold the same thing'; qs.onclick = () => { if (!quickStack()) U.toast('No chest within 8 blocks.'); };
        const tr = el('div', 'slot' + (trash ? ' full' : '')); tr.title = trash ? 'Click to get back: ' + RW.ITEMS[trash.id].name : 'Trash: drop an item here to throw it away';
        if (trash) { const c = el('canvas'); c.width = c.height = 16; paint(c, trash.id); tr.append(c); if (trash.n > 1) tr.append(el('span', 'n', trash.n)); }
        tr.addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); trashClick(); });
        bar.append(searchBox(dimAll), sort, qs, tr); const close = head.querySelector('[data-close]'); head.insertBefore(bar, close);
      }
      // gear sets beside the equipment
      const eq = document.querySelector('#statsbox .v3equip') || document.querySelector('#statsbox .wearing');
      document.querySelectorAll('.v4sets').forEach((x, i) => { if (i) x.remove(); });   // (Caleb 2026-12-19: F1 F2 F3 over and over) only ever one row of gear-set buttons
      if (eq && !document.querySelector('.v4sets')) { const box = el('div', 'v4sets'); box.append(el('span', 'lbl v4setlbl', 'Gear sets'));   /* (Caleb 2026-12-19: what is F1 F2 F3) now labelled: 3 saved sets of armour and trinkets */
        [1, 2, 3].forEach((k) => { const b = el('button', 'btn small' + ((flags().v4set || 1) === k ? ' primary' : ''), String(k)); b.type = 'button'; b.title = (flags().v4set || 1) === k ? 'Gear set ' + k + ' (wearing now). Click again, or press F' + k + ', to save the armour and trinkets you wear into it.' : 'Switch to gear set ' + k + ' (or press F' + k + '): swaps in the armour and trinkets saved there'; b.onclick = () => gearSet(k); box.append(b); });
        eq.after(box); }
      // the hint line knows about the new clicks
      const hint = document.querySelector('#stash .v3hint'); if (hint) hint.textContent = 'Click: pick up / move · Right-click: use, wear or split a stack · Middle-click: lock · Shift-click: drop a stack';
    } catch (e) { /* the bag still works */ }
    return r;
  };
  // middle-click locks, right-click on a plain stack splits it (caught before the slot's own click)
  document.addEventListener('mousedown', (e) => {
    const g = document.getElementById('invgrid'); if (!g || !g.contains(e.target)) return;
    const d = e.target.closest('.slot'); if (!d || d.parentElement !== g) return; const i = slotsOf(g).indexOf(d); if (i < 0) return;
    if (e.button === 1) { e.preventDefault(); e.stopPropagation(); const L = locked(), k = L.indexOf(i); if (k >= 0) L.splice(k, 1); else L.push(i); RW.audio && RW.audio.sfx('ui'); save(); U.renderInv(); return; }
    if (e.button === 2 && !U.cursor) { const s = P.inv[i], it = s && RW.ITEMS[s.id]; if (!s || s.n < 2 || !it || it.kind === 'food' || it.kind === 'crystal' || it.kind === 'armor' || (RW.v3useItem && RW.v3useItem[s.id])) return;
      e.preventDefault(); e.stopPropagation(); const half = Math.ceil(s.n / 2); s.n -= half; U.cursor = { id: s.id, n: half };
      const h = document.getElementById('held'); if (h) { h.classList.remove('hidden-ui'); paint(h, s.id); } RW.audio && RW.audio.sfx('ui'); save(); U.renderInv(); }
  }, true);
  // (Caleb 2026-12-20: dragging looked like it duplicated things) real drag and drop: press on a slot, move, let go over
  // another slot and the item lands there (swapping or stacking, like a second click). Let go on the same slot and it stays
  // picked up, as before. Let go over the world and it is thrown on the ground.
  let dragFrom = -1, dragAt = null;
  document.addEventListener('mousedown', (e) => { dragFrom = -1; const g = document.getElementById('invgrid'); if (e.button !== 0 || !g || !g.contains(e.target) || e.shiftKey) return;
    const d = e.target.closest('.slot'); if (!d || d.parentElement !== g) return; const i = slotsOf(g).indexOf(d); if (i >= 0 && P.inv[i] && !U.cursor) { dragFrom = i; dragAt = [e.clientX, e.clientY]; } }, true);
  document.addEventListener('mouseup', (e) => { const from = dragFrom; dragFrom = -1; if (from < 0 || e.button !== 0 || !U.cursor) return;
    if (dragAt && Math.hypot(e.clientX - dragAt[0], e.clientY - dragAt[1]) < 6) return;   // a click, not a drag
    const g = document.getElementById('invgrid'), el2 = document.elementFromPoint(e.clientX, e.clientY), d = el2 && el2.closest && el2.closest('.slot');
    if (el2 && el2.tagName === 'CANVAS' && !el2.closest('#inv,#hud')) { const c = U.cursor; U.cursor = null; if (P.throwItem) P.throwItem(c.id, c.n); else P.add(c.id, c.n); const h0 = document.getElementById('held'); if (h0) h0.classList.add('hidden-ui'); RW.audio && RW.audio.sfx('ui'); save(); U.renderInv(); return; }   // (Caleb) let go over the world: throw it on the ground
    if (el2 && el2.closest && el2.closest('.v4cslot')) { el2.closest('.v4cslot').dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0, buttons: 1, clientX: e.clientX, clientY: e.clientY })); return; }   // dropped on a chest slot
    if (!g || !d || d.parentElement !== g) return;
    const i = slotsOf(g).indexOf(d); if (i < 0 || i === from) return;
    d.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0, buttons: 1, clientX: e.clientX, clientY: e.clientY }));   // the same as clicking there
    const h = document.getElementById('held'); if (h && !U.cursor) h.classList.add('hidden-ui'); }, true);
  // (Caleb 2026-12-20) shift-click a stack: hotbar -> bag, bag -> hotbar (stacks onto the same item first). Drag it over the
  // world to drop it now.
  document.addEventListener('mousedown', (e) => { if (e.button !== 0 || !e.shiftKey || U.cursor || U.open !== 'inv') return; const i = slotAt(e.clientX, e.clientY); if (i < 0 || !P.inv[i]) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (RW.v4chest && RW.v4chest.open()) { RW.v4chest.bagToChest(i); return; }   // a chest is open: into the chest
    const s0 = P.inv[i], max = (RW.ITEMS[s0.id] && RW.ITEMS[s0.id].stack) || 999, to = i < HOT ? [HOT, P.SLOTS] : [0, HOT];
    for (let k = to[0]; k < to[1] && s0.n > 0; k++) { const o = P.inv[k]; if (o && o.id === s0.id && o.n < max) { const t = Math.min(s0.n, max - o.n); o.n += t; s0.n -= t; } }
    for (let k = to[0]; k < to[1] && s0.n > 0; k++) if (!P.inv[k] && !(k >= HOT && isLocked(k))) { P.inv[k] = { id: s0.id, n: s0.n }; s0.n = 0; }
    if (s0.n <= 0) P.inv[i] = null; else U.toast && U.toast(i < HOT ? 'Your bag is full.' : 'Your hotbar is full.'); RW.audio && RW.audio.sfx('ui'); save(); U.renderInv(); }, true);
  // (Caleb 2026-12-20) holding a stack: right click a slot to put 1 in it; keep right button down and sweep over slots to
  // spread one into each (empty slots or the same item)
  let spreadOn = false, spreadDone = new Set();
  function putOne(i) { const c = U.cursor; if (!c || spreadDone.has(i)) return; const s0 = P.inv[i], max = (RW.ITEMS[c.id] && RW.ITEMS[c.id].stack) || 999;
    if (s0 && (s0.id !== c.id || s0.n >= max)) return; spreadDone.add(i); if (s0) s0.n += 1; else P.inv[i] = { id: c.id, n: 1 }; c.n -= 1;
    if (c.n <= 0) { U.cursor = null; const h = document.getElementById('held'); if (h) h.classList.add('hidden-ui'); } RW.audio && RW.audio.sfx('ui'); save(); U.renderInv(); }
  const slotAt = (x, y) => { const g = document.getElementById('invgrid'), el2 = document.elementFromPoint(x, y), d = el2 && el2.closest && el2.closest('.slot'); return g && d && d.parentElement === g ? slotsOf(g).indexOf(d) : -1; };
  document.addEventListener('mousedown', (e) => { if (e.button !== 2 || !U.cursor || U.open !== 'inv') return; const i = slotAt(e.clientX, e.clientY); if (i < 0) return;
    e.preventDefault(); e.stopImmediatePropagation(); spreadOn = true; spreadDone = new Set(); putOne(i); }, true);
  document.addEventListener('mousemove', (e) => { if (!spreadOn || !(e.buttons & 2)) { spreadOn = false; return; } const i = slotAt(e.clientX, e.clientY); if (i >= 0) putOne(i); }, true);
  document.addEventListener('mouseup', (e) => { if (e.button === 2) spreadOn = false; }, true);
  // double-click a stack: gather the rest of that item from the bag onto it (locked slots left alone)
  document.addEventListener('dblclick', (e) => { if (U.open !== 'inv' || e.button !== 0) return; const i = slotAt(e.clientX, e.clientY); if (i < 0) return;
    if (U.cursor && !P.inv[i]) { P.inv[i] = U.cursor; U.cursor = null; } const s0 = P.inv[i]; if (!s0 || U.cursor) return; const max = (RW.ITEMS[s0.id] && RW.ITEMS[s0.id].stack) || 999; if (max <= 1) return; let got = 0;
    for (let k = HOT; k < P.SLOTS && s0.n < max; k++) { if (k === i || isLocked(k)) continue;   /* (Caleb) from the bag only, not the hotbar */ const o = P.inv[k]; if (!o || o.id !== s0.id) continue; const take = Math.min(o.n, max - s0.n); s0.n += take; o.n -= take; got += take; if (o.n <= 0) P.inv[k] = null; }
    const h = document.getElementById('held'); if (h && !U.cursor) h.classList.add('hidden-ui'); if (got) { RW.audio && RW.audio.sfx('pickup'); save(); } U.renderInv(); }, true);
  document.addEventListener('auxclick', (e) => { if (e.button === 1 && e.target.closest && e.target.closest('#invgrid')) e.preventDefault(); }, true);

  // ---------------- chests: put everything in, search ----------------
  const bC = U.renderChest;
  U.renderChest = function () {
    const r = bC.apply(this, arguments);
    try {
      const take = document.getElementById('c-take'); if (take && !document.getElementById('c-put')) { const b = el('button', 'btn small', 'Put everything in'); b.id = 'c-put'; b.type = 'button'; b.title = 'Not your hotbar or locked slots'; b.onclick = putAll; take.after(b); }
      const head = document.querySelector('#chest .phead'); if (head && !head.querySelector('.v4bar')) { const bar = el('div', 'v4bar'); const qs = el('button', 'btn small', 'Quick-stack (Q)'); qs.type = 'button'; qs.onclick = quickStack;
        bar.append(searchBox(() => U.renderChest()), qs); head.insertBefore(bar, head.querySelector('[data-close]')); }
      const dim = (box, list) => { const g = document.getElementById(box); if (g) slotsOf(g).forEach((d, i) => d.classList.toggle('v4dim', !!list[i] && !matches(list[i]))); };
      const at = U.chestAt; if (at) dim('chestslots', CH().ensure(at.x, at.y)); dim('chestbag', P.inv);
    } catch (e) { /* the chest still works */ }
    return r;
  };
  RW.v4bag = { sortBag, quickStack, putAll, gearSet };
})(window.RW);

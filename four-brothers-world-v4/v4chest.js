// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere (this site, Caleb 2026-12-20): chests work like the bag, Terraria-style.
//  * Opening a chest opens your bag with the chest underneath it: 60 slots in 6 rows of 10, the same size as the bag's.
//    Crafting moves to the right while a chest is open.
//  * The same controls as the bag: click to pick up and put down, drag and drop (bag <-> chest too), right-click or
//    right-drag while holding a stack to put one in each slot, double-click to gather a stack, shift-click to move a whole
//    stack between the chest and your bag.
//  * Buttons: Take all, Put all (not your hotbar or locked slots), Quick stack (only things the chest already has), Sort.
//  * Click the chest's name to rename it (saved per world).
//  * Every chest holds 60 now; older chests grow to 60 when opened. Walk away and it closes.
(function (RW) {
  'use strict';
  const U = RW.ui, P = RW.player, CH = RW.chests; if (!U || !P || !CH || !U.openChest) return;
  const SIZE = 60, HOT = 10, TS = RW.TILE || 16;
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const paint = (c, id) => { const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.restore();   /* (this site, Caleb 2026-12-21) clear the whole picture: a bigger slot kept the last item's picture underneath */  if (id) try { g.drawImage(RW.art.icon(id), 0, 0); } catch (e) { /* no icon */ } };
  const locked = () => ((P.flags = P.flags || {}).v4locked = P.flags.v4locked || []);
  let at = null;   // { x, y, key } of the open chest
  const keyOf = (x, y) => (typeof x === 'string' ? x : x + ',' + y);
  const box = () => (at ? CH.all()[at.key] : null);
  const open = () => !!at && U.open === 'inv';
  const save = () => { CH.save(); U.dirty && U.dirty(); RW.game && RW.game.saveSoon && RW.game.saveSoon(); };
  const max = (id) => (RW.ITEMS[id] && RW.ITEMS[id].stack) || 999;
  const held = () => document.getElementById('held');
  const showHeld = () => { const h = held(); if (!h) return; h.classList.toggle('hidden-ui', !U.cursor); if (U.cursor) paint(h, U.cursor.id); };
  // names
  const NKEY = () => 'v4chestnames@' + (RW.world.def && (RW.world.def.store || RW.world.def.id));
  const names = () => { try { return RW.store.get(NKEY(), {}) || {}; } catch (e) { return {}; } };
  const nameOf = () => names()[at.key] || (CH.tileOf(at.x, at.y) || {}).name || 'Chest';

  // ---------------- opening and closing ----------------
  const baseOpenChest = U.openChest;
  U.openChest = function (x, y) {
    if (typeof x === 'string') return baseOpenChest.apply(this, arguments);   // a pet's saddlebags keep their own window
    const b = CH.ensure(x, y); while (b.length < SIZE) b.push(null); CH.save();
    at = { x, y, key: keyOf(x, y) }; U.chestAt = { x, y };
    document.body.classList.add('v4chestopen'); U.openModal('inv'); RW.audio && RW.audio.sfx('place'); U.renderInv();
  };
  const baseClose = U.closeModal;
  U.closeModal = function () { if (at) { CH.save(); at = null; U.chestAt = null; document.body.classList.remove('v4chestopen'); const p = document.getElementById('v4chest'); if (p) p.remove(); } return baseClose.apply(this, arguments); };
  // walk away (or the chest is broken) and it closes
  setInterval(() => { try { if (!at) return; if (U.open !== 'inv') { at = null; document.body.classList.remove('v4chestopen'); const p = document.getElementById('v4chest'); if (p) p.remove(); return; }
    const t = RW.world.tile(at.x, at.y), tx = (P.x + P.w / 2) / TS, ty = (P.y + P.h / 2) / TS; if (!t || !(t.storage || t.loot) || Math.abs(at.x - tx) > 7 || Math.abs(at.y - ty) > 5) U.closeModal(); } catch (e) { /* next time */ } }, 300);

  // ---------------- moving things ----------------
  function addTo(arr, from, to, it) { let n = it.n; const m = max(it.id);
    for (let i = from; i < to && n > 0; i++) { const s = arr[i]; if (s && s.id === it.id && s.n < m) { const k = Math.min(n, m - s.n); s.n += k; n -= k; } }
    for (let i = from; i < to && n > 0; i++) if (!arr[i]) { const k = Math.min(n, m); arr[i] = { id: it.id, n: k }; n -= k; }
    return n; }   // what didn't fit
  function bagToChest(i) { const s = P.inv[i], b = box(); if (!s || !b) return false; const left = addTo(b, 0, SIZE, s); if (left === s.n) { U.toast && U.toast('The chest is full.'); return false; } if (left > 0) s.n = left; else P.inv[i] = null; return true; }
  function chestToBag(i) { const b = box(), s = b && b[i]; if (!s) return false; const left = P.add(s.id, s.n); if (left === s.n) { U.toast && U.toast('Your bag is full.'); return false; } if (left > 0) s.n = left; else b[i] = null; return true; }
  RW.v4chest = { open, bagToChest: (i) => { const r = bagToChest(i); if (r) { RW.audio && RW.audio.sfx('place'); save(); U.renderInv(); } return r; } };

  function clickSlot(i, e) {   // the same as a bag slot: pick up, put down, swap, stack; shift moves the stack to the bag
    const b = box(); if (!b) return; const s = b[i], c = U.cursor;
    if (e.shiftKey && e.button === 0 && !c) { if (chestToBag(i)) { RW.audio && RW.audio.sfx('pickup'); save(); U.renderInv(); } return; }
    if (e.button === 2) { if (c) return putOne(i); if (s && s.n > 1) { const half = Math.ceil(s.n / 2); s.n -= half; U.cursor = { id: s.id, n: half }; showHeld(); save(); U.renderInv(); } return; }
    if (!c && s) { U.cursor = s; b[i] = null; }
    else if (c && !s) { b[i] = c; U.cursor = null; }
    else if (c && s) { if (c.id === s.id && max(c.id) > 1) { const k = Math.min(c.n, max(s.id) - s.n); s.n += k; c.n -= k; if (c.n <= 0) U.cursor = null; } else { b[i] = c; U.cursor = s; } }
    showHeld(); RW.audio && RW.audio.sfx('ui'); save(); U.renderInv(); }
  let spreadDone = new Set();
  function putOne(i) { const c = U.cursor, b = box(); if (!c || !b || spreadDone.has(i)) return; const s = b[i]; if (s && (s.id !== c.id || s.n >= max(c.id))) return; spreadDone.add(i);
    if (s) s.n += 1; else b[i] = { id: c.id, n: 1 }; c.n -= 1; if (c.n <= 0) U.cursor = null; showHeld(); RW.audio && RW.audio.sfx('ui'); save(); U.renderInv(); }
  const chestSlotAt = (x, y) => { const e = document.elementFromPoint(x, y), d = e && e.closest && e.closest('.v4cslot'); return d ? +d.dataset.i : -1; };
  let dragFrom = -1, dragAt = null, spreadOn = false;
  document.addEventListener('mousedown', (e) => { if (!open()) return; const i = chestSlotAt(e.clientX, e.clientY); if (i < 0) return; e.preventDefault(); e.stopImmediatePropagation();
    if (e.button === 2 && U.cursor) { spreadOn = true; spreadDone = new Set(); putOne(i); return; }
    dragFrom = e.button === 0 && !e.shiftKey && !U.cursor && box()[i] ? i : -1; dragAt = [e.clientX, e.clientY]; clickSlot(i, e); }, true);
  document.addEventListener('mousemove', (e) => { if (!spreadOn) return; if (!(e.buttons & 2)) { spreadOn = false; return; } const i = chestSlotAt(e.clientX, e.clientY); if (i >= 0) putOne(i); }, true);
  document.addEventListener('mouseup', (e) => { if (e.button === 2) spreadOn = false; const from = dragFrom; dragFrom = -1; if (from < 0 || e.button !== 0 || !U.cursor || !open()) return;
    if (dragAt && Math.hypot(e.clientX - dragAt[0], e.clientY - dragAt[1]) < 6) return;
    const i = chestSlotAt(e.clientX, e.clientY); if (i >= 0 && i !== from) { clickSlot(i, { button: 0, shiftKey: false }); return; }
    const t = document.elementFromPoint(e.clientX, e.clientY), d = t && t.closest && t.closest('#invgrid > .slot'); if (d) d.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0, buttons: 1, clientX: e.clientX, clientY: e.clientY })); }, true);
  document.addEventListener('dblclick', (e) => { if (!open()) return; const i = chestSlotAt(e.clientX, e.clientY); if (i < 0) return; const b = box(); if (U.cursor && !b[i]) { b[i] = U.cursor; U.cursor = null; }
    const s = b[i]; if (!s || U.cursor) return; for (let k = 0; k < SIZE && s.n < max(s.id); k++) { if (k === i) continue; const o = b[k]; if (!o || o.id !== s.id) continue; const t = Math.min(o.n, max(s.id) - s.n); s.n += t; o.n -= t; if (o.n <= 0) b[k] = null; }
    showHeld(); save(); U.renderInv(); }, true);
  document.addEventListener('contextmenu', (e) => { if (open() && e.target.closest && e.target.closest('#v4chest')) e.preventDefault(); }, true);

  // ---------------- buttons ----------------
  const bagIdx = () => { const L = locked(), out = []; for (let i = HOT; i < P.SLOTS; i++) if (P.inv[i] && !L.includes(i)) out.push(i); return out; };
  function takeAll() { const b = box(); let full = false; for (let i = 0; i < SIZE; i++) if (b[i] && !chestToBag(i)) full = true; if (full) U.toast && U.toast('Your bag is full.'); RW.audio && RW.audio.sfx('pickup'); save(); U.renderInv(); }
  function putAll() { bagIdx().forEach((i) => bagToChest(i)); RW.audio && RW.audio.sfx('place'); save(); U.renderInv(); }
  function quickStack() { const b = box(), have = new Set(b.filter(Boolean).map((s) => s.id)); bagIdx().forEach((i) => { if (have.has(P.inv[i].id)) bagToChest(i); }); RW.audio && RW.audio.sfx('place'); save(); U.renderInv(); }
  function sortChest() { const b = box(), items = b.filter(Boolean), merged = []; items.forEach((s) => addTo(merged, 0, SIZE, s));
    const grp = (id) => { const it = RW.ITEMS[id] || {}; return it.kind === 'weapon' || it.dmg || it.power ? 0 : it.kind === 'armor' ? 1 : it.kind === 'place' ? 2 : /_ore$|_bar$/.test(id) || it.kind === 'material' ? 3 : it.kind === 'food' ? 4 : 5; };
    const L = merged.filter(Boolean).sort((a, c) => grp(a.id) - grp(c.id) || String((RW.ITEMS[a.id] || {}).name).localeCompare(String((RW.ITEMS[c.id] || {}).name)) || c.n - a.n);
    for (let i = 0; i < SIZE; i++) b[i] = L[i] || null; RW.audio && RW.audio.sfx('ui'); save(); U.renderInv(); }

  // ---------------- the panel ----------------
  const css = el('style'); css.textContent = `
#v4chest{position:fixed;z-index:31;pointer-events:auto;box-sizing:border-box;padding:6px 10px 8px;background:rgba(16,14,20,.52);box-shadow:0 0 0 2px rgba(8,7,11,.55)}
#v4chest .hd{display:flex;align-items:center;gap:6px;margin-bottom:5px;font-family:var(--small,monospace)}
#v4chest .nm{color:#ffd98a;font-size:14px;cursor:text;min-width:60px;border-bottom:1px dashed transparent} #v4chest .nm:hover{border-bottom-color:#a89c88}
#v4chest .nm input{font:inherit;color:#ffd98a;background:#16121e;border:1px solid #5a4a3a;width:140px}
#v4chest .hd .btn{font-size:12px;padding:2px 7px;height:auto}
#v4cgrid{display:grid;grid-template-columns:repeat(10,36px);gap:1px}
#v4cgrid .slot{width:36px !important;height:36px !important;box-sizing:border-box;background:rgba(14,12,19,.45) !important;border-color:rgba(70,64,82,.5) !important;cursor:pointer}
#v4cgrid .slot canvas{width:28px !important;height:28px !important}
#v4cgrid .slot .n{position:absolute;right:2px;bottom:0;font-size:11px;color:#fff;text-shadow:1px 1px 0 #000}`;
  document.head.append(css);
  function rename(nm) { const inp = el('input'); inp.value = nameOf(); nm.textContent = ''; nm.append(inp); inp.focus(); inp.select();
    let fin = false; const done = (ok) => { if (fin) return; fin = true; if (ok) { const N = names(); const v = inp.value.trim().slice(0, 30); if (v) N[at.key] = v; else delete N[at.key]; try { RW.store.set(NKEY(), N); } catch (e) { /* not saved */ } } inp.remove(); nm.textContent = nameOf(); U.renderInv(); };
    inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') done(true); if (e.key === 'Escape') done(false); }); inp.addEventListener('blur', () => done(true)); }
  function render() { let p = document.getElementById('v4chest'); if (!open()) { if (p) p.remove(); return; } const host = document.querySelector('#inv > .panel') || document.getElementById('inv'); if (!host) return;
    if (!p) { p = el('div', 'v4px'); p.id = 'v4chest'; host.append(p); }
    if (p.querySelector('.nm input')) return;   // typing a name
    p.innerHTML = ''; const hd = el('div', 'hd'), nm = el('span', 'nm', nameOf()); nm.title = 'Click to rename this chest'; nm.onclick = () => rename(nm); hd.append(nm);
    [['Take all', takeAll, 'Take everything into your bag'], ['Put all', putAll, 'Put everything from your bag in (not your hotbar or locked slots)'], ['Quick stack', quickStack, 'Put in only the things this chest already has'], ['Sort', sortChest, 'Sort the chest']].forEach(([t, f, tip]) => { const b = el('button', 'btn small', t); b.type = 'button'; b.title = tip; b.onclick = f; hd.append(b); });
    const g = el('div'); g.id = 'v4cgrid'; const b = box();
    for (let i = 0; i < SIZE; i++) { const s = b[i], d = el('div', 'slot v4cslot'); d.dataset.i = i; const c = el('canvas'); c.width = c.height = 16; paint(c, s && s.id); d.append(c); if (s && s.n > 1) d.append(el('span', 'n', s.n));
      if (U.attachTip) U.attachTip(d, () => box() && box()[i]); g.append(d); }
    p.append(hd, g); place(); }
  // under the bag; the crafting moves to the right of the armour box
  function place() { if (!open()) return; const Z = RW.v4uiZ || 1, p = document.getElementById('v4chest'), st = document.getElementById('stash'), cr = document.getElementById('craft'), sb = document.getElementById('statsbox'), am = document.getElementById('v4ammobox'); if (!p || !st) return;
    const r = st.getBoundingClientRect(); p.style.left = Math.round(r.left / Z) + 'px'; p.style.top = Math.round(r.bottom / Z + 6) + 'px';
    if (cr) { const right = Math.max(sb ? sb.getBoundingClientRect().right : 0, am ? am.getBoundingClientRect().right : 0, r.right); const top = sb ? sb.getBoundingClientRect().top : r.top;
      cr.style.left = Math.round(right / Z + 8) + 'px'; cr.style.top = Math.round((am ? am.getBoundingClientRect().bottom : top) / Z + 8) + 'px'; } }
  // ---------------- (Caleb 2026-12-20) the lid opens with a creak; the name shows when you point at a chest ----------------
  function creak() { try { const AU = RW.audio; if (!AU || !AU.ctx || AU.muted) return; const C = AU.ctx, t = C.currentTime, out = AU.sfxGain || AU.master, o = C.createOscillator(), g = C.createGain(), f = C.createBiquadFilter();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(170, t); o.frequency.linearRampToValueAtTime(110, t + 0.18); o.frequency.linearRampToValueAtTime(140, t + 0.3); f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 3;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34); o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t + 0.36);
      const o2 = C.createOscillator(), g2 = C.createGain(); o2.type = 'sine'; o2.frequency.setValueAtTime(90, t + 0.3); o2.frequency.exponentialRampToValueAtTime(50, t + 0.42); g2.gain.setValueAtTime(0.0001, t + 0.3); g2.gain.exponentialRampToValueAtTime(0.2, t + 0.31); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.45); o2.connect(g2); g2.connect(out); o2.start(t + 0.3); o2.stop(t + 0.47); } catch (e) { /* no sound */ } }
  const bOC = U.openChest; U.openChest = function (x) { const r = bOC.apply(this, arguments); if (typeof x !== 'string') { creak(); lidT = 0; } return r; };
  let lidT = 0;
  if (RW.fx && RW.fx.drawOver) { const bO = RW.fx.drawOver; RW.fx.drawOver = function (g, cam) { const r = bO.apply(this, arguments);
    try { const ox = -Math.round(cam.x), oy = -Math.round(cam.y);
      if (at) { lidT = Math.min(1, lidT + 0.12); const x = at.x * TS + ox, y = at.y * TS + oy, lift = Math.round(lidT * 6);   // the lid swung up, the dark inside, a glint of what's in it
        g.save(); g.fillStyle = '#120c08'; g.fillRect(x + 2, y + 3, TS - 4, 4); if (box() && box().some(Boolean)) { g.fillStyle = '#e8c060'; g.fillRect(x + 5, y + 4, 2, 1); g.fillRect(x + 10, y + 5, 1, 1); }
        g.fillStyle = '#6a4a2a'; g.fillRect(x + 1, y + 2 - lift, TS - 2, 3); g.fillStyle = '#8a6a3a'; g.fillRect(x + 1, y + 2 - lift, TS - 2, 1); g.fillStyle = '#c8a050'; g.fillRect(x + TS / 2 - 1, y + 4 - lift, 2, 1); g.restore(); }
      const m = RW.mouseWorld && RW.mouseWorld(); if (m && !U.open) { const tx = Math.floor(m.x / TS), ty = Math.floor(m.y / TS), t = RW.world.tile(tx, ty), nm = t && (t.storage || t.loot) && names()[tx + ',' + ty];
        if (nm) { g.save(); g.font = '10px VT323, monospace'; g.textAlign = 'center'; const cx = tx * TS + TS / 2 + ox, cy = ty * TS + oy - 5; g.fillStyle = '#0c0a10'; g.fillText(nm, cx + 1, cy + 1); g.fillStyle = '#ffe9b0'; g.fillText(nm, cx, cy); g.restore(); } } } catch (e) { /* only a look */ }
    return r; }; }
  const baseRI = U.renderInv; U.renderInv = function () { const r = baseRI.apply(this, arguments); try { render(); requestAnimationFrame(place); } catch (e) { /* the bag still works */ } return r; };
  window.addEventListener('resize', () => requestAnimationFrame(place));
})(window.RW);

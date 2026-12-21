// © 2026 Isaac Flake. All Rights Reserved.
// v4craft (Caleb 2026-12-08, to-do list batch 2b: crafting)
//  * Chests within 10 blocks count when crafting; a small chest mark shows how much of a part comes from them.
//  * Craft 1 / 5 / Max. Max uses your bag and the chests around you.
//  * A craft queue: blocks take about 0.15 s each, tools, weapons and armour about 1 s, other things in between.
//    A bar above the hotbar shows it (click its x to stop). It keeps going if you walk away (from then on it uses your bag only).
//  * Recipe book: a recipe shows once you've held one of its parts (or what it makes). The rest are '???'.
//  * The list is a grid of item icons (like Terraria). Hover one for its tooltip and parts; click it to pick it, and the
//    box under the grid shows its parts with Craft / x5 / Max / pin. (Caleb 2026-12-08: no riddles, smaller, details on hover.)
//  * Tooltips, Terraria style: tags ('Material', 'Can be placed'), stats, then a short flavour line in italics, then 'Used in'.
//  * Pin up to 3 recipes: a small stone box left of the hotbar shows their parts and turns gold when you can make one.
//    Click a pinned recipe to make one.
//  * Item tooltips say what a thing is used in.
(function (RW) {
  'use strict';
  const U = RW.ui, P = RW.player, CH = RW.chests;
  if (!U || !P || !U.renderCraft || !CH) return;
  const TS = RW.TILE || 16, REACH = 10, MAXPINS = 3;
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const paint = (c, id, dark) => { const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.restore();   /* (this site, Caleb 2026-12-21) clear the whole picture: a bigger slot kept the last item's picture underneath */  if (!id) return; try { g.drawImage(RW.art.icon(id), 0, 0); } catch (e) { return; }
    if (dark) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#15121a'; g.fillRect(0, 0, 16, 16); g.globalCompositeOperation = 'source-over'; } };
  const flags = () => (P.flags = P.flags || {});
  const save = () => { U.dirty && U.dirty(); RW.game && RW.game.saveSoon && RW.game.saveSoon(); };
  const name = (id) => (RW.ITEMS[id] ? RW.ITEMS[id].name : id);
  const STN = { forge: 'a forge', knap: 'a knapping stone', grow: 'a growing altar', v3brew: 'a brewing cauldron', fletch: 'a Fletcher\'s Table' };   // (this site) fletch: v4arrows.js

  // ---------------- chests within 10 blocks ----------------
  const baseNearby = CH.nearby;
  CH.nearby = function () {
    const out = new Set(); try { baseNearby.call(CH).forEach((k) => out.add(k)); } catch (e) { /* none */ }
    const all = CH.all(), tx = Math.floor((P.x + P.w / 2) / TS), ty = Math.floor((P.y + P.h / 2) / TS);
    Object.keys(all).forEach((k) => { if (k === 'pet_bags' || out.has(k)) return; const [x, y] = k.split(',').map(Number); const t = RW.world.tile(x, y);
      if ((t.loot || t.storage) && Math.hypot(x - tx, y - ty) <= REACH) out.add(k); });
    return Array.from(out);
  };

  // ---------------- things you've held ----------------
  const seen = () => (flags().v4seen = flags().v4seen || {});
  const markHeld = () => { const s = seen(); P.inv.forEach((it) => { if (it) s[it.id] = 1; }); Object.values(P.armor || {}).forEach((id) => { if (id) s[id] = 1; }); };
  { const bA = P.add; P.add = function (id, n) { const left = bA.apply(this, arguments); if (left < n && RW.ITEMS[id]) seen()[id] = 1; return left; }; }
  const known = (r) => { const s = seen(); return !!(s[r.out] || Object.keys(r.in).some((id) => s[id])); };

  // ---------------- counting and making ----------------
  const cnt = (id, boxes) => P.count(id) + CH.nearCount(id, boxes);
  const maxOf = (r, boxes) => Math.min(999, ...Object.entries(r.in).map(([id, n]) => Math.floor(cnt(id, boxes) / n)));
  const craftTime = (r) => { const it = RW.ITEMS[r.out] || {}; if (it.kind === 'weapon' || it.kind === 'tool' || it.kind === 'armor' || it.kind === 'rod' || it.dmg || it.power || it.slot) return 1;
    if (it.kind === 'place' || it.kind === 'torch') return 0.15; const parts = Object.values(r.in).reduce((a, b) => a + b, 0); return parts <= 2 ? 0.15 : parts <= 6 ? 0.4 : 0.7; };
  let lastSnd = 0;
  function makeOne(r) {
    const boxes = CH.nearby();
    if (!Object.entries(r.in).every(([id, n]) => cnt(id, boxes) >= n)) return false;
    Object.entries(r.in).forEach(([id, n]) => { const fromBag = Math.min(n, P.count(id)); P.remove(id, fromBag); if (n > fromBag) CH.takeNear(id, n - fromBag, boxes); });
    const left = P.add(r.out, r.n || 1); if (left > 0 && P.throwItem) P.throwItem(r.out, left);
    if (r.at === 'forge') P.flags.used_forge = 1;
    const now = performance.now(); if (now - lastSnd > 380) { lastSnd = now; RW.audio && RW.audio.sfx('craft'); }
    try { const c = P.center(); RW.fx.burst(c.x, c.y - 10, r.at === 'forge' ? ['#ff9a3a', '#ffe08a'] : ['#c8c0b4', '#ffffff'], 8, 60, { add: true, kind: r.at === 'forge' ? 'ember' : 'glow', grav: -30 }); } catch (e) { /* no sparks */ }
    return true;
  }
  const Q = []; // { r, left, made, t, dur }
  function enqueue(r, n) {
    if (n <= 0) return; const last = Q[Q.length - 1];
    if (last && last.r === r) last.left += n; else Q.push({ r, left: n, made: 0, t: 0, dur: craftTime(r) });
    RW.audio && RW.audio.sfx('ui'); drawBar();
  }
  U.craft = function (r) { enqueue(r, 1); }; // old callers (and other scripts) now queue one
  RW.v4craft = { queue: Q, enqueue, cancel: () => { finish(true); Q.length = 0; drawBar(); } };
  function finish(stopped) { const q = Q[0]; if (!q) return; if (q.made) U.toast('Made ' + name(q.r.out) + ' ×' + q.made * (q.r.n || 1) + (stopped ? ' (stopped)' : '') + '.'); }
  let lt = performance.now();
  function tick(now) {
    const dt = Math.min(0.1, (now - lt) / 1000); lt = now;
    if (Q.length && RW.game && RW.game.playing) {
      const q = Q[0]; q.t += dt;
      if (q.t >= q.dur) { q.t = 0;
        if (makeOne(q.r)) { q.made++; q.left--; save(); } else { finish(); U.toast('Ran out of parts for ' + name(q.r.out) + '.'); Q.shift(); }
        if (q.left <= 0 && Q[0] === q) { finish(); Q.shift(); RW.audio && RW.audio.sfx('craft'); }
      }
      drawBar();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  // ---------------- the bar above the hotbar, and the pins to its left ----------------
  // stepped pixel corners: n steps of 4px on each corner (top-left, top-right, bottom-right, bottom-left)
  function cpOf(n) { const S = 4, X = (v) => (v < 0 ? 'calc(100% - ' + -v + 'px)' : v + 'px'), pts = [], P2 = (x, y) => pts.push(X(x) + ' ' + X(y));
    const [tl, tr, br, bl] = n, F = -0.0001; // negative = measured from the far edge (100% - v)
    for (let k = 0; k < tl; k++) { P2(k * S, (tl - k) * S); P2((k + 1) * S, (tl - k) * S); } P2(tl * S, 0);
    for (let k = 0; k < tr; k++) { P2(-(tr - k) * S, k * S); P2(-(tr - k) * S, (k + 1) * S); } P2(tr ? -0 || F : F, tr * S);
    for (let k = 0; k < br; k++) { P2(k ? -k * S : F, -(br - k) * S); P2(-(k + 1) * S, -(br - k) * S); } P2(-br * S, br ? F : F);
    for (let k = 0; k < bl; k++) { P2((bl - k) * S, k ? -k * S : F); P2((bl - k) * S, -(k + 1) * S); } P2(0, -bl * S);
    return 'polygon(' + pts.join(',').replace(/calc\(100% - 0\.0001px\)/g, '100%') + ')'; }
  const CP1 = cpOf([1, 1, 1, 1]), CP2 = cpOf([1, 2, 1, 2]), CP3 = cpOf([2, 2, 2, 2]);
  const css = el('style'); css.textContent = `
#v4cq{position:absolute;left:50%;transform:translateX(-50%);display:none;align-items:center;gap:6px;padding:3px 6px 3px 4px;font-size:13px;color:#e8e0d0;z-index:6;pointer-events:auto}
#v4cq canvas{width:20px;height:20px;image-rendering:pixelated}
#v4cq .bar{width:120px;height:8px;background:#1a1620;border:1px solid #4a4450;position:relative}
#v4cq .bar i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#ffd98a,#d8902a)}
#v4cq .x{cursor:pointer;color:#c8b8a8;padding:0 3px;font-weight:bold} #v4cq .x:hover{color:#fff}
#v4pins{position:absolute;display:none;flex-direction:column;align-items:flex-end;gap:3px;padding:4px;z-index:6;pointer-events:auto}
#v4pins .pin{display:flex;align-items:center;gap:4px;padding:4px 7px;cursor:pointer;font-size:12px;color:#d0c8bc;white-space:nowrap}
#v4pins .pin canvas{width:18px;height:18px;image-rendering:pixelated} #v4pins .pin .pt{display:inline-flex;align-items:center;gap:1px} #v4pins .pin .pt canvas{width:12px;height:12px}
#v4pins .pin .no{color:#c87c74} #v4pins .pin .ok{color:#8cba90}
.v4px{position:relative;isolation:isolate;--ol:#0b090e;--fill:#1d1a22;--hi:#27232c;--lo:#141118;background:var(--ol);clip-path:var(--cp,${CP3})}
.v4px::before{content:'';position:absolute;inset:2px;z-index:-1;background:var(--fill);clip-path:var(--cp,${CP3});box-shadow:inset 0 2px 0 var(--hi),inset 0 -2px 0 var(--lo)}
.v4px.can{--ol:#3c6440} .v4px.on,.v4px.sel{--ol:#9a7c40} .v4px:hover{--ol:#4e4856}
#v4cq.v4px,#v4pins .pin.v4px{--cp:${CP2}}
#v4rcats{display:flex;flex-direction:column;gap:5px;margin:2px 0 6px}
#v4rcats .big{display:flex;gap:5px}
#v4rcats .big button{width:40px;height:34px;display:flex;align-items:center;justify-content:center;cursor:pointer;border:0;padding:0;transition:transform .1s steps(2)}
#v4rcats .big button canvas{width:22px;height:22px;image-rendering:pixelated;opacity:.65}
#v4rcats .big button:hover{transform:translateY(-2px)} #v4rcats .big button:hover canvas,#v4rcats .big button.on canvas{opacity:1}
#v4rcats .sub{display:flex;flex-wrap:wrap;gap:4px}
#v4rcats .sub button{font:inherit;font-size:12px;color:#a89c90;cursor:pointer;border:0;padding:3px 9px;--cp:${CP1}} #v4rcats .sub button:hover{color:#e8e0d0} #v4rcats .sub button.on{color:#e8d0a0}
#inv #rlist{max-height:max(130px,calc(100vh - 470px))}
#v4rgrid{display:grid;grid-template-columns:repeat(auto-fill,44px);gap:5px 4px;padding:4px 2px}
#v4rgrid .v4cell{width:40px;height:40px;display:flex;align-items:center;justify-content:center;cursor:pointer;transform:translate(var(--dx),var(--dy));transition:transform .1s steps(2)}
#v4rgrid .v4cell canvas{width:32px;height:32px;image-rendering:pixelated}
#v4rgrid .v4cell.no canvas{opacity:.35;filter:saturate(.4)}
#v4rgrid .v4cell:hover{transform:translate(var(--dx),calc(var(--dy) - 2px));z-index:2;animation:v4bob 1s steps(2) .2s infinite}
@keyframes v4bob{0%,100%{margin-top:0}50%{margin-top:-2px}}
#v4rgrid .v4cell .n{position:absolute;right:4px;bottom:2px;font-size:11px;color:#fff;text-shadow:1px 1px 0 #000}
#v4rgrid .v4cell .pn{position:absolute;left:3px;top:0;font-size:9px}
#v4rgrid .v4notyet,#cfilter .label{display:none}
#v4rgrid .v4sepg{grid-column:1/-1;font-size:12px;color:#8a8078;letter-spacing:1px;margin-top:4px}
#v4rgrid .v4unk{grid-column:1/-1;text-align:center;padding:3px;color:#7a7068;font-size:12px}
#v4rdet{margin-top:6px;padding:8px 10px;display:grid;grid-template-columns:36px minmax(0,1fr);gap:4px 8px;align-items:start;--cp:${CP3}}
#v4rdet>canvas{width:32px;height:32px;image-rendering:pixelated}
#v4rdet .nm{font-size:16px;color:#f0e8d8} #v4rdet .ing{display:flex;flex-wrap:wrap;gap:3px 8px;margin-top:2px}
#v4rdet .chip2{display:inline-flex;align-items:center;gap:3px;font-size:14px} #v4rdet .chip2 canvas{width:18px;height:18px;image-rendering:pixelated}
#v4rdet .chip2.ok{color:#8ad8a0} #v4rdet .chip2.no{color:#e08080} #v4rdet .chip2 .fc{font-size:11px;color:#c8a870;margin-left:2px}
#v4rdet .at{font-size:12px;color:#e0a050} #v4rdet .lock{font-size:12px;color:#c08080}
#v4rdet .v4b{grid-column:1/-1;display:flex;gap:4px;flex-wrap:wrap} #v4rdet .v4b button{min-width:0;padding:2px 9px}
#v4rdet .v4pin{opacity:.45} #v4rdet .v4pin.on{opacity:1;filter:drop-shadow(0 0 3px #e0b04a)}
#tooltip .v4tag{color:#8ec8f0;font-style:normal} #tooltip .v4flav{color:#b0a49a;font-style:italic} #tooltip .v4need{font-style:normal;color:#d8d0c4}
#v4rsearch{width:110px;margin-left:auto;font:inherit;font-size:13px;padding:2px 5px;background:#1a1620;color:#e8e0d0;border:1px solid #4a4450}
#tooltip .v4used{color:#c8b08a}`;
  document.head.append(css);
  const hud = () => document.getElementById('hotbar');
  const bar = el('div', 'v4px'); bar.id = 'v4cq';
  const pins = el('div'); pins.id = 'v4pins';
  const mount = () => { const hb = hud(); if (!hb || bar.parentNode) return !!hb; hb.parentNode.append(bar, pins); return true; };
  function drawBar() {
    if (!mount()) return; const q = Q[0];
    if (!q) { bar.style.display = 'none'; return; }
    const hb = hud(); bar.style.bottom = (parseFloat(getComputedStyle(hb).bottom) || 12) + hb.offsetHeight + 6 + 'px';
    if (bar._id !== q.r.out) { bar._id = q.r.out; bar.innerHTML = ''; const c = el('canvas'); c.width = c.height = 16; paint(c, q.r.out); const x = el('span', 'x', '×'); x.title = 'Stop crafting';
      x.onclick = (e) => { e.stopPropagation(); RW.v4craft.cancel(); }; bar.append(c, el('span', 'nm', name(q.r.out)), el('div', 'bar'), el('span', 'left'), x); bar.querySelector('.bar').append(el('i')); }
    bar.querySelector('.bar i').style.width = Math.min(100, 100 * q.t / q.dur) + '%';
    const more = Q.slice(1).reduce((a, b) => a + b.left, 0);
    bar.querySelector('.left').textContent = '×' + q.left + ' left' + (more ? ' (+' + more + ' queued)' : '');
    bar.style.display = 'flex';
  }
  const pinList = () => (flags().v4pins = (flags().v4pins || []).filter((i) => RW.RECIPES[i]));
  const recipeIdx = (r) => RW.RECIPES.indexOf(r);
  function togglePin(r) {
    const L = pinList(), i = recipeIdx(r), k = L.indexOf(i);
    if (k >= 0) L.splice(k, 1); else { if (L.length >= MAXPINS) { U.toast('You can pin ' + MAXPINS + ' recipes. Unpin one first.'); return; } L.push(i); }
    RW.audio && RW.audio.sfx('ui'); save(); drawPins(true);
  }
  let pinSig = '';
  function drawPins(force) {
    if (!mount()) return; const L = pinList(), playing = RW.game && RW.game.playing;
    if (!L.length || !playing) { pins.style.display = 'none'; pinSig = ''; return; }
    const boxes = CH.nearby();
    const rows = L.map((i) => { const r = RW.RECIPES[i]; return { r, have: Object.entries(r.in).map(([id, n]) => [id, n, cnt(id, boxes)]), st: !r.at || P.nearStation(r.at) }; });
    const sig = rows.map((x) => x.have.map((h) => Math.min(h[2], h[1])).join(',') + x.st).join('|');
    const hb = hud(), cr = ['v4mana', 'v4crys'].map((i) => document.getElementById(i)).find((n) => n && n.style.display !== 'none'), rc = (cr || hb).getBoundingClientRect(), pr = hb.parentNode.getBoundingClientRect();
    const hr = hb.getBoundingClientRect(), cz = document.getElementById('v4corner') || document.getElementById('v4crys'), czr = cz && cz.style.display !== 'none' ? cz.getBoundingClientRect() : null;
    const Z = RW.v4uiZ || 1;
    if (czr) { pins.style.right = 'auto'; pins.style.left = ((czr.left - pr.left) / Z + 6) + 'px'; pins.style.alignItems = 'flex-start'; pins.style.bottom = ((pr.bottom - czr.top) / Z + 2) + 'px'; } // above the health crystal
    else { pins.style.right = ((pr.right - rc.left) / Z + 6) + 'px'; pins.style.bottom = ((pr.bottom - hr.bottom) / Z) + 'px'; } pins.style.display = 'flex';
    if (sig === pinSig && !force) return; pinSig = sig; pins.innerHTML = '';
    rows.forEach(({ r, have, st }) => {
      const ok = st && have.every((h) => h[2] >= h[1]), d = el('div', 'pin v4px' + (ok ? ' can' : '')), c = el('canvas'); c.width = c.height = 16; paint(c, r.out); d.append(c);
      have.forEach(([id, n, h]) => { const p = el('span', 'pt'), ic = el('canvas'); ic.width = ic.height = 16; paint(ic, id); p.append(ic, el('span', h >= n ? 'ok' : 'no', Math.min(h, n) + '/' + n)); d.append(p); });
      d.title = name(r.out) + (r.at && !st ? ' (needs ' + STN[r.at] + ')' : '') + '. Click to make one.';
      d.onclick = (e) => { e.stopPropagation(); if (!ok) { U.toast(st ? 'Not enough parts yet.' : 'You need to be at ' + STN[r.at] + '.'); return; } enqueue(r, 1); };
      pins.append(d);
    });
  }
  setInterval(() => drawPins(false), 400);

  // ---------------- categories: four big ones, small ones under each ----------------
  const CATS = [
    { k: 'all', name: 'Everything', icon: 'knapping_stone', subs: [] },
    { k: 'build', name: 'Building', icon: 'stone_brick', subs: [['blocks', 'Blocks'], ['plat', 'Platforms'], ['furn', 'Furniture'], ['light', 'Light'], ['stn', 'Stations']] },
    { k: 'gear', name: 'Gear', icon: 'iron_axe', subs: [['weap', 'Weapons'], ['tool', 'Tools'], ['armor', 'Armour'], ['trink', 'Trinkets']] },
    { k: 'sup', name: 'Supplies', icon: 'moss_bandage', subs: [['heal', 'Healing'], ['fish', 'Fishing'], ['other', 'Other']] },
    { k: 'mat', name: 'Materials', icon: 'iron_bar', subs: [['bars', 'Bars'], ['keys', 'Keys & other']] },
  ];
  function catOf(id) {
    const it = RW.ITEMS[id] || {};
    if (it.kind === 'place' || it.kind === 'torch') { const t = RW.TILES[RW.T[it.place]] || {};
      if (/^v3pf_|walkway/.test(id) || t.platform) return ['build', 'plat']; if (t.station) return ['build', 'stn']; if (it.kind === 'torch' || t.light) return ['build', 'light'];
      if (t.solid) return ['build', 'blocks']; return ['build', 'furn']; }
    if (it.kind === 'armor') return ['gear', it.slot === 'trinket' ? 'trink' : 'armor'];
    if (it.kind === 'rod') return ['sup', 'fish'];
    if (it.kind === 'weapon' || it.dmg) return ['gear', (it.power || 0) >= 2 || /pick|shovel|drill/.test(id) ? 'tool' : 'weap'];
    if (it.kind === 'food' || it.heal) return ['sup', 'heal'];
    if (it.kind === 'material') return ['mat', /_bar$/.test(id) ? 'bars' : 'keys'];
    return ['sup', 'other'];
  }
  let catBig = 'all', catSub = 'all';
  function drawCats(list) {
    let box = document.getElementById('v4rcats'); if (!box) { box = el('div'); box.id = 'v4rcats'; list.before(box); }
    box.innerHTML = ''; const big = el('div', 'big');
    CATS.forEach((C) => { const b = el('button', 'v4px' + (C.k === catBig ? ' on' : '')); b.type = 'button'; b.title = C.name; const c = el('canvas'); c.width = c.height = 16; paint(c, RW.ITEMS[C.icon] ? C.icon : null); b.append(c);
      b.onclick = () => { catBig = C.k; catSub = 'all'; RW.audio && RW.audio.sfx('ui'); U.renderCraft(); }; big.append(b); });
    box.append(big);
    const C = CATS.find((x) => x.k === catBig);
    if (C && C.subs.length) { const sub = el('div', 'sub'); [['all', 'All ' + C.name.toLowerCase()]].concat(C.subs).forEach(([k, n]) => { const b = el('button', 'v4px' + (k === catSub ? ' on' : ''), n); b.type = 'button';
      b.onclick = () => { catSub = k; RW.audio && RW.audio.sfx('ui'); U.renderCraft(); }; sub.append(b); }); box.append(sub); }
  }
  const inCat = (q) => { if (catBig === 'all') return true; const [b, s2] = catOf(q.out); return b === catBig && (catSub === 'all' || s2 === catSub); };
  const jit = (i) => { const h = (i * 2654435761) >>> 0; return '--dx:' + (((h & 3) - 1.5) | 0) * 2 + 'px;--dy:' + ((((h >> 2) & 3) - 1.5) | 0) * 2 + 'px;--cp:' + cpOf([2 + ((h >> 5) & 1), 2 + ((h >> 6) & 1), 1 + ((h >> 7) % 3), 2 + ((h >> 9) & 1)]); };

  // ---------------- the recipe grid ----------------
  let query = '', pick = -1;
  const v3Craft = U.renderCraft;
  const partsLine = (q, boxes) => Object.entries(q.in).filter(([id]) => RW.ITEMS[id]).map(([id, n]) => (seen()[id] ? name(id) : '???') + ' ' + Math.min(cnt(id, boxes), n) + '/' + n).join(', ');
  U.renderCraft = function () {
    const r0 = v3Craft.apply(this, arguments);
    try {
      markHeld();
      const f = document.getElementById('cfilter'), list = document.getElementById('rlist'); if (!list) return r0;
      const keepScroll = list.scrollTop;
      if (f && !f.querySelector('#v4rsearch')) { f.style.display = 'flex'; f.style.alignItems = 'center'; const i = el('input'); i.id = 'v4rsearch'; i.type = 'search'; i.placeholder = 'Find recipe'; i.value = query;
        i.oninput = () => { query = i.value.trim().toLowerCase(); U.renderCraft(); const j = document.getElementById('v4rsearch'); if (j) { j.focus(); j.setSelectionRange(j.value.length, j.value.length); } }; f.append(i); }
      const boxes = CH.nearby(), near = {}, atNear = (st) => (st in near ? near[st] : (near[st] = P.nearStation(st)));
      { const lab = f && f.querySelector('.label'); if (lab) lab.textContent = lab.textContent.replace(/, \d+ chests?/, '') + (boxes.length ? ', ' + boxes.length + (boxes.length > 1 ? ' chests' : ' chest') + ' (10 blocks)' : ''); }
      const pinned = pinList();
      const all = RW.RECIPES.filter((q) => RW.ITEMS[q.out]);
      drawCats(list);
      const rows = all.filter(known).filter(inCat).filter((q) => !query || name(q.out).toLowerCase().includes(query) || Object.keys(q.in).some((id) => name(id).toLowerCase().includes(query)))
        .map((q) => { const m = maxOf(q, boxes), st = !q.at || atNear(q.at); return { q, m, st, ok: m > 0 && st && !q.locked }; });
      rows.sort((a, b) => (b.ok - a.ok) || ((b.m > 0) - (a.m > 0)) || (pinned.includes(recipeIdx(b.q)) - pinned.includes(recipeIdx(a.q))));
      if (!rows.some((x) => recipeIdx(x.q) === pick)) pick = rows.length ? recipeIdx(rows[0].q) : -1;
      list.innerHTML = ''; const grid = el('div'); grid.id = 'v4rgrid'; list.append(grid);
      let sep = false;
      rows.forEach(({ q, ok }, k) => {
        if (!ok && !sep) { sep = true; if (k > 0) grid.append(el('div', 'v4sepg v4notyet', 'NOT YET')); }
        const i = recipeIdx(q), d = el('div', 'v4cell v4px ' + (ok ? 'can' : 'no') + (i === pick ? ' sel' : '')), c = el('canvas'); d.style.cssText = jit(i); c.width = c.height = 16; paint(c, q.out); d.append(c);
        if (q.n > 1) d.append(el('span', 'n', q.n)); if (pinned.includes(i)) d.append(el('span', 'pn', '📌'));
        if (U.attachTip) { U.attachTip(d, () => ({ id: q.out })); d.addEventListener('mouseenter', () => { const t = document.getElementById('tooltip'); if (!t) return;
          t.append(el('i', 'v4need', 'Needs: ' + partsLine(q, CH.nearby()))); if (q.at) t.append(el('i', 'v4need', 'At ' + STN[q.at])); }); }
        d.onclick = () => { pick = i; RW.audio && RW.audio.sfx('ui'); U.renderCraft(); };
        d.ondblclick = () => { if (ok) enqueue(q, 1); };
        grid.append(d);
      });
      const unk = all.filter((q) => !known(q)).length;
      if (unk && !query && catBig === 'all') grid.append(el('div', 'v4unk', unk + ' recipes still to find'));
      if (!rows.length) grid.append(el('div', 'v4sepg', query ? 'No recipe matches.' : catBig !== 'all' ? 'Nothing here yet.' : 'Pick up some blocks to learn recipes.'));
      list.scrollTop = keepScroll;
      // the picked recipe, under the grid
      let det = document.getElementById('v4rdet'); if (!det) { det = el('div', 'v4px'); det.id = 'v4rdet'; list.after(det); }
      det.innerHTML = ''; const R = rows.find((x) => recipeIdx(x.q) === pick);
      det.style.display = R ? '' : 'none';
      if (R) { const { q, m, st, ok } = R, c = el('canvas'); c.width = c.height = 16; paint(c, q.out); if (U.attachTip) U.attachTip(c, () => ({ id: q.out }));
        const mid = el('div'); mid.append(el('div', 'nm', name(q.out) + (q.n > 1 ? ' ×' + q.n : '')));
        const ing = el('div', 'ing');
        Object.entries(q.in).forEach(([id, n]) => { if (!RW.ITEMS[id]) return; const bag = P.count(id), box = CH.nearCount(id, boxes), have = bag + box, isSeen = seen()[id];
          const ch = el('span', 'chip2 ' + (have >= n ? 'ok' : 'no')), ic = el('canvas'); ic.width = ic.height = 16; paint(ic, id, !isSeen);
          ch.append(ic, document.createTextNode(Math.min(have, n) + '/' + n)); if (box > 0 && bag < n) ch.append(el('span', 'fc', '(' + Math.min(box, n - bag) + ' from chests)'));
          if (isSeen && U.attachTip) U.attachTip(ch, () => ({ id })); else ch.title = '???'; ing.append(ch); });
        mid.append(ing);
        if (q.at) mid.append(el('div', 'at', 'At ' + STN[q.at] + (st ? '' : ' (not nearby)')));
        if (q.locked) mid.append(el('div', 'lock', q.locked));
        const bx = el('div', 'v4b');
        const mk = (txt, n, title) => { const b = el('button', 'btn small', txt); b.type = 'button'; b.title = title; b.disabled = !ok || m < 1; b.onclick = (e) => { e.stopPropagation(); enqueue(q, Math.min(n, maxOf(q, CH.nearby()))); }; return b; };
        const pin = el('button', 'btn small v4pin' + (pinned.includes(pick) ? ' on' : ''), '📌'); pin.type = 'button'; pin.title = 'Pin next to the hotbar (up to 3)'; pin.onclick = (e) => { e.stopPropagation(); togglePin(q); U.renderCraft(); };
        bx.append(mk('Craft', 1, 'Make one'), mk('×5', 5, 'Make 5 (or as many as you can)'), mk('Max', 999, 'Make as many as your bag and nearby chests allow' + (ok ? ' (' + m + ')' : '')), pin);
        det.append(c, mid, bx); }
    } catch (e) { console.warn('v4craft', e); }
    return r0;
  };

  // ---------------- tooltips, Terraria style: tags, stats, flavour, used in ----------------
  const baseTip = U.tipFor;
  U.tipFor = function (it) {
    const r = baseTip.apply(this, arguments);
    try { const id = it && (it.id || Object.keys(RW.ITEMS).find((k) => RW.ITEMS[k] === it)); if (!id) return r;
      const t = document.getElementById('tooltip'), head = t.querySelector('b'), lines = Array.from(t.querySelectorAll(':scope > i'));
      const outs = []; RW.RECIPES.forEach((q) => { if (q.in[id] && RW.ITEMS[q.out] && !outs.includes(q.out)) outs.push(q.out); });
      const tags = []; if (outs.length) tags.push('Material'); if (it.kind === 'place') tags.push('Can be placed');
      let flav = null; lines.forEach((l) => { if (l.textContent === 'Placeable') l.remove(); else if (it.desc && l.textContent === it.desc) flav = l; });
      if (head && tags.length) head.after(el('i', 'v4tag', tags.join(' · ')));
      if (flav) { flav.className = 'v4flav'; t.append(flav); }
      if (outs.length) { const shown = outs.filter((o) => known(RW.RECIPES.find((q) => q.out === o && q.in[id]))).map(name);
        const more = outs.length - shown.length;
        t.append(el('i', 'v4used', 'Used in: ' + (shown.slice(0, 5).join(', ') || '') + (shown.length > 5 ? ' and ' + (shown.length - 5) + ' more' : '') + (more ? (shown.length ? ', ' : '') + more + ' not found yet' : ''))); }
    } catch (e) { /* plain tip */ }
    return r;
  };
})(window.RW);

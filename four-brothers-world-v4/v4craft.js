// © 2026 Isaac Flake. All Rights Reserved.
// v4craft (Caleb 2026-12-08, to-do list batch 2b: crafting)
//  * Chests within 10 blocks count when crafting; a small chest mark shows how much of a part comes from them.
//  * Craft 1 / 5 / Max. Max uses your bag and the chests around you.
//  * A craft queue: blocks take about 0.15 s each, tools, weapons and armour about 1 s, other things in between.
//    A bar above the hotbar shows it (click its x to stop). It keeps going if you walk away (from then on it uses your bag only).
//  * Recipe book: a recipe shows once you've held one of its parts (or what it makes). The rest are '???'.
//  * Missing parts say where to find them: a riddle until you've held that thing once, then the plain answer.
//  * Pin up to 3 recipes: a small stone box left of the hotbar shows their parts and turns gold when you can make one.
//    Click a pinned recipe to make one.
//  * Item tooltips say what a thing is used in.
(function (RW) {
  'use strict';
  const U = RW.ui, P = RW.player, CH = RW.chests;
  if (!U || !P || !U.renderCraft || !CH) return;
  const TS = RW.TILE || 16, REACH = 10, MAXPINS = 3;
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const paint = (c, id, dark) => { const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 16, 16); if (!id) return; try { g.drawImage(RW.art.icon(id), 0, 0); } catch (e) { return; }
    if (dark) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#15121a'; g.fillRect(0, 0, 16, 16); g.globalCompositeOperation = 'source-over'; } };
  const flags = () => (P.flags = P.flags || {});
  const save = () => { U.dirty && U.dirty(); RW.game && RW.game.saveSoon && RW.game.saveSoon(); };
  const name = (id) => (RW.ITEMS[id] ? RW.ITEMS[id].name : id);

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

  // ---------------- where things come from ----------------
  const LAYERS = [
    { k: 'hollow', plain: 'the Hollow', clue: ['It is closer to home than you think.', 'Look around the caves near Stalagmere.'], lore: ['The Hollow keeps it close.', 'The old caves around the town remember it.'] },
    { k: 'coral', plain: 'the Coral Caverns', clue: ['It waits where the reef glows pink.', 'Look where the fish swim through stone.'], lore: ['The coral keeps it, and the coral bites.', 'Pink teeth guard it in the shallow deep.'] },
    { k: 'kelp', plain: 'the Kelp Grottos', clue: ['Look where the green ropes sway.', 'It hides behind the swaying green.'], lore: ['The kelp hides it from the light.', 'The green forest below holds it close.'] },
    { k: 'scald', plain: 'the Scald Vents', clue: ['Seek it where the water boils.', 'Follow the steam down.'], lore: ['The hot vents guard it, and they do not share.', 'Fire under water keeps it warm.'] },
    { k: 'bone', plain: 'the Boneyard Hollows', clue: ['Dig among the old bones.', 'It lies where the giants fell.'], lore: ['The dead keep it, and the dead do not wake.', 'Old bones sleep on top of it.'] },
    { k: 'void', plain: 'the Hollow Dark', clue: ['Go down until the dark is total.', 'It glows where no light reaches.'], lore: ['The dark below the dark holds it.', 'Nothing lives where it lies. Almost nothing.'] },
  ];
  const layerOf = (s) => { s = String(s).toLowerCase(); if (/coral|reef|fang/.test(s)) return 1; if (/kelp|verdig|leaf|frond/.test(s)) return 2; if (/cindr|basalt|magma|scald|heat|vent/.test(s)) return 3;
    if (/fossil|bone|grave/.test(s)) return 4; if (/null|void|abyss/.test(s)) return 5; return 0; };
  const BOSS = { fangstone: ['Grindmaw', 1], leafscale: ['the Frondwraith', 2], magmashell: ['Scaldjaw', 3], gravesteel: ['the Gravekeeper', 4] };
  let SRC = null, srcKey = null;
  // which blocks really are in this world, and in which layer most of them sit (rows only, from the layer tops)
  function scanWorld() {
    const W = RW.world; if (!W || !W.fg || !W.W) return null;
    const L = RW.v3ringsLib, TOP = L && L.on ? L.TOP : null, n = RW.TILES.length, cnt = new Uint32Array(n * 6), w = W.W, fg = W.fg;
    for (let y = 0; y < W.H; y++) { let j = 0; if (TOP) { j = 0; for (let k = 0; k < 6; k++) if (y >= TOP[k]) j = Math.min(5, k + 1); }
      const o = y * w; for (let x = 0; x < w; x++) { const t = fg[o + x]; if (t < n) cnt[t * 6 + j]++; } }
    return cnt;
  }
  function sources() {
    const key = RW.world && RW.world.fg ? (RW.world.meta && RW.world.meta.seed) + ':' + RW.world.W : null;
    if (SRC && srcKey === key) return SRC; SRC = {}; srcKey = key;
    const put = (id, s) => { if (!id || !RW.ITEMS[id]) return; (SRC[id] = SRC[id] || []).push(s); };
    Object.entries(BOSS).forEach(([id, [who, j]]) => put(id, { t: 'boss', who, j }));
    let cnt = null; try { cnt = key ? scanWorld() : null; } catch (e) { cnt = null; }
    const mined = [];
    (RW.TILES || []).forEach((t, ti) => { if (!t || !t.drop || t.hard >= 99) return; const id = Array.isArray(t.drop) ? t.drop[0] : t.drop;
      if (!cnt) { mined.push({ id, n: id === t.key ? 0 : 1, s: { t: 'mine', from: t.name, j: layerOf(t.key + ' ' + t.name) } }); return; }
      let best = -1, tot = 0; for (let j = 0; j < 6; j++) { const c = cnt[ti * 6 + j]; tot += c; if (best < 0 || c > cnt[ti * 6 + best]) best = j; }
      if (tot > 0) mined.push({ id, n: tot, s: { t: 'mine', from: t.name, j: best } }); });
    mined.sort((a, b) => b.n - a.n).forEach((m) => put(m.id, m.s));
    Object.values(RW.SPECIES || {}).forEach((sp) => { if (!sp || !sp.drops || (sp.world && sp.world !== 'rock')) return; sp.drops.forEach((d) => put(d[0], { t: 'mob', who: sp.name, j: layerOf(sp.id + ' ' + (sp.type || '')) })); });
    RW.RECIPES.forEach((r) => put(r.out, { t: 'craft', at: r.at }));
    Object.values(RW.LOOT || {}).forEach((list) => list.forEach((d) => { if (!(SRC[d[0]] || []).some((s) => s.t === 'chest')) put(d[0], { t: 'chest' }); }));
    return SRC;
  }
  const hash = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
  const STN = { forge: 'a forge', knap: 'a knapping stone', grow: 'a growing altar', v3brew: 'a brewing cauldron' };
  function whereFrom(id) {
    const list = sources()[id] || [], h = hash(id), s = list.find((x) => x.t === 'mine' || x.t === 'boss') || list.find((x) => x.t === 'mob') || list[0];
    if (seen()[id]) { // plain answer once you've held it
      if (!s) return 'Found in chests or sold by traders.';
      if (s.t === 'boss') return 'Dropped by ' + s.who + ' in ' + LAYERS[s.j].plain + '.';
      if (s.t === 'mine') return 'Mined from ' + s.from + ' in ' + LAYERS[s.j].plain + '.';
      if (s.t === 'mob') return 'Dropped by ' + s.who + '.';
      if (s.t === 'craft') return 'Crafted' + (s.at ? ' at ' + STN[s.at] : '') + '.';
      return 'Found in old chests.';
    }
    if (!s) return h % 2 ? 'Someone in town might trade for it.' : 'Old chests remember it.';
    const L = LAYERS[s.j || 0], pool = h % 2 ? L.clue : L.lore, line = pool[(h >>> 3) % pool.length];
    if (s.t === 'boss') return (h % 2 ? 'A great beast carries it. ' : 'Only the guardian gives it up. ') + line;
    if (s.t === 'mine') return line;
    if (s.t === 'mob') return (h % 2 ? 'Something that crawls carries it.' : 'It walks around on someone else.');
    if (s.t === 'craft') return s.at === 'forge' ? 'No pick finds it. Fire and hammer make it.' : 'Hands make it from simpler things.';
    return h % 2 ? 'Old chests remember it.' : 'Someone left it behind, long ago.';
  }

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
  RW.v4craft = { queue: Q, enqueue, whereFrom, sources: () => sources(), cancel: () => { finish(true); Q.length = 0; drawBar(); } };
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
  const css = el('style'); css.textContent = `
#v4cq{position:absolute;left:50%;transform:translateX(-50%);display:none;align-items:center;gap:6px;padding:3px 6px 3px 4px;font-size:13px;color:#e8e0d0;z-index:6;pointer-events:auto}
#v4cq canvas{width:20px;height:20px;image-rendering:pixelated}
#v4cq .bar{width:120px;height:8px;background:#1a1620;border:1px solid #4a4450;position:relative}
#v4cq .bar i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#ffd98a,#d8902a)}
#v4cq .x{cursor:pointer;color:#c8b8a8;padding:0 3px;font-weight:bold} #v4cq .x:hover{color:#fff}
#v4pins{position:absolute;display:none;flex-direction:column;gap:3px;padding:4px;z-index:6;pointer-events:auto}
#v4pins .pin{display:flex;align-items:center;gap:4px;padding:2px 4px;border:2px solid #3a3440;background:rgba(20,17,24,.7);cursor:pointer;font-size:12px;color:#d8d0c4;white-space:nowrap}
#v4pins .pin.can{border-color:#e0b04a;box-shadow:0 0 6px rgba(240,190,80,.45)}
#v4pins .pin canvas{width:18px;height:18px;image-rendering:pixelated} #v4pins .pin .pt{display:inline-flex;align-items:center;gap:1px} #v4pins .pin .pt canvas{width:12px;height:12px}
#v4pins .pin .no{color:#e08080} #v4pins .pin .ok{color:#8ad8a0}
#inv .recipe.v4r{grid-template-columns:40px minmax(0,1fr)}
#inv .recipe .v4b{display:flex;gap:4px;margin-top:4px;flex-wrap:wrap}
#inv .recipe .v4b button{min-width:0;padding:2px 7px}
#inv .recipe .v4pin{opacity:.45} #inv .recipe .v4pin.on{opacity:1;filter:drop-shadow(0 0 3px #e0b04a)}
#inv .recipe .chip2 .fc{font-size:11px;color:#c8a870;margin-left:2px}
#inv .recipe .where{font-size:12px;color:#a89cc0;font-style:italic}
#inv .recipe .where.plain{font-style:normal;color:#9cb0c0}
#inv .recipe.unk{opacity:.55} #inv .recipe.unk .nm{letter-spacing:2px}
#inv .v4unk{cursor:pointer;text-align:center;padding:4px;color:#a89c90;border:1px dashed #4a4450;margin-top:4px}
#inv .v4unk:hover{color:#e8e0d0}
#v4rsearch{width:110px;margin-left:auto;font:inherit;font-size:13px;padding:2px 5px;background:#1a1620;color:#e8e0d0;border:1px solid #4a4450}
#tooltip .v4used{color:#c8b08a}`;
  document.head.append(css);
  const hud = () => document.getElementById('hotbar');
  const bar = el('div', 'stone'); bar.id = 'v4cq';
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
    const hb = hud(), rc = hb.getBoundingClientRect(), pr = hb.parentNode.getBoundingClientRect();
    pins.style.right = (pr.right - rc.left + 6) + 'px'; pins.style.bottom = (pr.bottom - rc.bottom) + 'px'; pins.style.display = 'flex';
    if (sig === pinSig && !force) return; pinSig = sig; pins.innerHTML = '';
    rows.forEach(({ r, have, st }) => {
      const ok = st && have.every((h) => h[2] >= h[1]), d = el('div', 'pin' + (ok ? ' can' : '')), c = el('canvas'); c.width = c.height = 16; paint(c, r.out); d.append(c);
      have.forEach(([id, n, h]) => { const p = el('span', 'pt'), ic = el('canvas'); ic.width = ic.height = 16; paint(ic, id); p.append(ic, el('span', h >= n ? 'ok' : 'no', Math.min(h, n) + '/' + n)); d.append(p); });
      d.title = name(r.out) + (r.at && !st ? ' (needs ' + STN[r.at] + ')' : '') + '. Click to make one.';
      d.onclick = (e) => { e.stopPropagation(); if (!ok) { U.toast(st ? 'Not enough parts yet.' : 'You need to be at ' + STN[r.at] + '.'); return; } enqueue(r, 1); };
      pins.append(d);
    });
  }
  setInterval(() => drawPins(false), 400);

  // ---------------- the recipe list ----------------
  let query = '', showUnk = false;
  const v3Craft = U.renderCraft;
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
      const rows = all.filter(known).filter((q) => !query || name(q.out).toLowerCase().includes(query) || Object.keys(q.in).some((id) => name(id).toLowerCase().includes(query)))
        .map((q) => { const m = maxOf(q, boxes), st = !q.at || atNear(q.at); return { q, m, st, ok: m > 0 && st && !q.locked }; });
      rows.sort((a, b) => (b.ok - a.ok) || ((b.m > 0) - (a.m > 0)) || (pinned.includes(recipeIdx(b.q)) - pinned.includes(recipeIdx(a.q))));
      list.innerHTML = '';
      let sep = false;
      rows.forEach(({ q, m, st, ok }) => {
        if (!ok && !sep) { sep = true; list.append(el('div', 'v3sep', rows[0] && rows[0].ok ? 'Not yet' : 'Nothing you can make right now')); }
        const it = RW.ITEMS[q.out], row = el('div', 'recipe v4r ' + (ok ? 'can' : 'no'));
        const c = el('canvas'); c.width = c.height = 16; paint(c, q.out);
        const mid = el('div'); mid.append(el('div', 'nm', it.name + (q.n > 1 ? ' ×' + q.n : '')));
        const ing = el('div', 'ing'), wheres = [];
        Object.entries(q.in).forEach(([id, n]) => { if (!RW.ITEMS[id]) return; const bag = P.count(id), box = CH.nearCount(id, boxes), have = bag + box, isSeen = seen()[id];
          const ch = el('span', 'chip2 ' + (have >= n ? 'ok' : 'no')), ic = el('canvas'); ic.width = ic.height = 16; paint(ic, id, !isSeen);
          ch.append(ic, document.createTextNode(Math.min(have, n) + '/' + n)); if (box > 0 && bag < n) ch.append(el('span', 'fc', '(' + Math.min(box, n - bag) + ' from chests)'));
          ch.title = isSeen ? name(id) : '???'; if (isSeen && U.attachTip) U.attachTip(ic, () => ({ id })); ing.append(ch);
          if (have < n) wheres.push([isSeen, (isSeen ? name(id) + ': ' : '') + whereFrom(id)]); });
        mid.append(ing);
        wheres.forEach(([plain, t]) => mid.append(el('div', 'where' + (plain ? ' plain' : ''), t)));
        if (q.at) mid.append(el('div', 'at', 'At ' + STN[q.at] + (st ? '' : ' (not nearby)')));
        if (q.locked) mid.append(el('div', 'lock', q.locked));
        const bx = el('div', 'v4b');
        const mk = (txt, n, title) => { const b = el('button', 'btn small', txt); b.type = 'button'; b.title = title; b.disabled = !ok || m < 1; b.onclick = (e) => { e.stopPropagation(); enqueue(q, Math.min(n, maxOf(q, CH.nearby()))); }; return b; };
        bx.append(mk('Craft', 1, 'Make one'), mk('×5', 5, 'Make 5 (or as many as you can)'));
        const pin = el('button', 'btn small v4pin' + (pinned.includes(recipeIdx(q)) ? ' on' : ''), '📌'); pin.type = 'button'; pin.title = 'Pin next to the hotbar (up to 3)'; pin.onclick = (e) => { e.stopPropagation(); togglePin(q); U.renderCraft(); };
        bx.append(mk('Max', 999, 'Make as many as your bag and nearby chests allow' + (ok ? ' (' + m + ')' : '')), pin);
        mid.append(bx);
        if (U.attachTip) U.attachTip(c, () => ({ id: q.out }));
        row.append(c, mid); list.append(row);
      });
      const unk = all.filter((q) => !known(q));
      if (unk.length && !query) {
        const t = el('div', 'v4unk', (showUnk ? '▾ ' : '▸ ') + unk.length + ' recipes not found yet'); t.onclick = () => { showUnk = !showUnk; U.renderCraft(); }; list.append(t);
        if (showUnk) unk.forEach((q) => { const row = el('div', 'recipe unk'), c = el('canvas'); c.width = c.height = 16; paint(c, q.out, true);
          const mid = el('div'); mid.append(el('div', 'nm', '???'), el('div', 'where', 'Hold one of its parts to learn it.')); row.append(c, mid); row.classList.add('v4r'); list.append(row); });
      }
      list.scrollTop = keepScroll;
    } catch (e) { console.warn('v4craft', e); }
    return r0;
  };

  // ---------------- tooltips: used in ----------------
  const baseTip = U.tipFor;
  U.tipFor = function (it) {
    const r = baseTip.apply(this, arguments);
    try { const id = it && (it.id || Object.keys(RW.ITEMS).find((k) => RW.ITEMS[k] === it)); if (!id) return r;
      const outs = []; RW.RECIPES.forEach((q) => { if (q.in[id] && RW.ITEMS[q.out] && !outs.includes(q.out)) outs.push(q.out); });
      if (outs.length) { const shown = outs.filter((o) => known(RW.RECIPES.find((q) => q.out === o && q.in[id]))).map(name);
        const more = outs.length - shown.length; const t = document.getElementById('tooltip');
        t.append(el('i', 'v4used', 'Used in: ' + (shown.slice(0, 5).join(', ') || '') + (shown.length > 5 ? ' and ' + (shown.length - 5) + ' more' : '') + (more ? (shown.length ? ', ' : '') + more + ' not found yet' : ''))); }
    } catch (e) { /* plain tip */ }
    return r;
  };
})(window.RW);

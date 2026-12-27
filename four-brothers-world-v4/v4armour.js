// © 2026 Isaac Flake. All Rights Reserved.
// v4armour (Caleb 2026-12-11): armour redone
//  * Four armour slots: Head, Body, Legs, Boots, and five trinket slots (was three).
//  * Every armour set gets Legs and Boots, made from half the materials (legs: half the mail, boots: half the helm).
//  * Defense is spread over the four pieces: Body 40%, Head 25%, Legs 25%, Boots 10% (the same total as helm + mail before).
//  * Wear all four pieces of one set for a strong set bonus.
//  * Leg plates and boots are drawn on your rock; new pixel icons for helms, chest plates, leg plates and boots.
(function (RW) {
  'use strict';
  const P = RW.player, U = RW.ui, A = RW.art, E = RW.ent, WD = RW.world, R = RW.register;
  if (!P || !U || !A || !R || !RW.ITEMS) return;
  const el = (t, cls, txt) => { const e = document.createElement(t); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  // ---------------- the sets ----------------
  const SETS = [ // key, helm, mail, legs name, boots name, bonus text
    ['hide', 'hide_cap', 'hide_vest', 'Hide Leggings', 'Hide Boots', '+60% running speed and you jump much higher'],
    ['scale', 'scale_helm', 'scale_mail', 'Scale Leggings', 'Scale Boots', 'You swim four times as fast'],
    ['iron', 'iron_helm', 'iron_mail', 'Iron Greaves', 'Iron Boots', '+18 armour'],
    ['bronze', 'bronze_helm', 'bronze_mail', 'Bronze Greaves', 'Bronze Boots', '+75% mining speed'],
    ['platinum', 'platinum_helm', 'platinum_mail', 'Platinum Greaves', 'Platinum Boots', '+90% max health'],
    ['stygian', 'stygian_helm', 'stygian_mail', 'Stygian Greaves', 'Stygian Boots', 'You glow, lighting the dark far around you'],
    ['reef', 'reef_helm', 'reef_mail', 'Reef Greaves', 'Reef Boots', 'Your hits make enemies bleed (12 a second for 6 seconds)'],
    ['frond', 'frond_helm', 'frond_mail', 'Frond Greaves', 'Frond Boots', 'In water you heal 8 health a second'],
    ['scald', 'scald_helm', 'scald_mail', 'Scald Greaves', 'Scald Boots', 'Hot water cannot hurt you and heat and fire hurt a quarter as much'],
    ['grave', 'grave_helm', 'grave_mail', 'Grave Greaves', 'Grave Boots', '+27 armour and nothing can knock you back'],
    ['null', 'null_helm', 'null_mail', 'Null Greaves', 'Null Boots', '+90% damage'],
    ['abyssite', 'abyssite_helm', 'abyssite_mail', 'Abyssite Greaves', 'Abyssite Boots', '+135% mining speed and +45% damage'],
  ];
  const SET_OF = {};
  const half = (inp) => { const o = {}; Object.entries(inp || {}).forEach(([k, n]) => { o[k] = Math.max(1, Math.ceil(n / 2)); }); return o; };
  SETS.forEach(([key, hid, mid, lname, bname, bonus]) => {
    const H = RW.ITEMS[hid], M = RW.ITEMS[mid]; if (!H || !M) return;
    const T = (H.def || 0) + (M.def || 0), lid = key + '_legs', bid = key + '_boots';
    H.def = Math.max(1, Math.round(T * 0.25)); M.def = Math.max(1, Math.round(T * 0.4));
    const base = { kind: 'armor', stack: 1, tint: H.tint, glow: H.glow, v4set: key };
    R.item(Object.assign({}, base, { id: lid, name: lname, slot: 'legs', def: Math.max(1, Math.round(T * 0.25)), icon: { s: 'v4legs', a: (H.icon && H.icon.a) || H.tint, b: (H.icon && H.icon.b) || RW.shade(H.tint, -0.3) } }));
    R.item(Object.assign({}, base, { id: bid, name: bname, slot: 'boots', def: Math.max(1, Math.round(T * 0.1)), icon: { s: 'v4boots', a: (H.icon && H.icon.a) || H.tint, b: (H.icon && H.icon.b) || RW.shade(H.tint, -0.3) } }));
    const rm = RW.RECIPES.find((q) => q.out === mid), rh = RW.RECIPES.find((q) => q.out === hid);
    if (rm) R.recipe({ out: lid, in: half(rm.in), at: rm.at });
    if (rh) R.recipe({ out: bid, in: half(rh.in), at: rh.at });
    [hid, mid, lid, bid].forEach((id) => { SET_OF[id] = key; const it = RW.ITEMS[id]; if (!it) return; it.v4set = key; it.v4bonus = bonus;
      if (it.icon && (it.icon.s === 'helm' || it.icon.s === 'chest')) it.icon.s = it.icon.s === 'helm' ? 'v4helm' : 'v4chest'; });
  });
  // other single pieces get the new icons too
  Object.values(RW.ITEMS).forEach((it) => { if (it.kind === 'armor' && it.icon && (it.icon.s === 'helm' || it.icon.s === 'chest')) it.icon.s = it.icon.s === 'helm' ? 'v4helm' : 'v4chest'; });
  if (A.icons) Object.keys(A.icons).forEach((k) => { if (RW.ITEMS[k] && RW.ITEMS[k].kind === 'armor') delete A.icons[k]; });

  // ---------------- icons ----------------
  const I = A.iconExtra, px = A.px, rect = A.rect, sh = (c, k) => RW.shade(c, k);
  const OL = '#141118';
  const ramp = (a) => ({ hi: sh(a, 0.42), lt: sh(a, 0.2), md: a, dk: sh(a, -0.25), dd: sh(a, -0.45) });
  I.v4helm = function (g, a) { const c = ramp(a); // a rounded helm: dome, crest, rim, cheek guards
    rect(g, 5, 2, 6, 1, OL); rect(g, 3, 3, 10, 1, OL); rect(g, 2, 4, 12, 8, OL); rect(g, 1, 10, 14, 2, OL); rect(g, 2, 12, 3, 2, OL); rect(g, 11, 12, 3, 2, OL);
    rect(g, 5, 3, 6, 1, c.hi); rect(g, 3, 4, 10, 6, c.md); rect(g, 3, 4, 4, 5, c.lt); rect(g, 10, 4, 3, 6, c.dk); rect(g, 12, 5, 1, 5, c.dd);
    rect(g, 7, 2, 2, 8, c.hi); px(g, 7, 2, '#ffffff'); px(g, 4, 5, '#ffffff');
    rect(g, 2, 10, 12, 1, c.dk); rect(g, 2, 11, 12, 1, c.dd); rect(g, 3, 12, 1, 1, c.dk); rect(g, 12, 12, 1, 1, c.dd); px(g, 4, 10, c.lt); px(g, 11, 10, c.lt); };
  I.v4chest = function (g, a) { const c = ramp(a); // a breastplate with shoulder pieces, ridge and rivets
    rect(g, 1, 3, 14, 4, OL); rect(g, 2, 3, 12, 11, OL); rect(g, 5, 2, 6, 1, OL);
    rect(g, 2, 4, 3, 2, c.hi); rect(g, 11, 4, 3, 2, c.dk); rect(g, 3, 4, 10, 9, c.md); rect(g, 3, 6, 3, 6, c.lt); rect(g, 10, 6, 3, 7, c.dk);
    rect(g, 6, 3, 4, 1, c.dd); rect(g, 7, 4, 2, 8, c.hi); rect(g, 8, 5, 1, 7, c.lt);
    rect(g, 3, 10, 10, 1, c.dd); px(g, 4, 7, '#ffffff'); px(g, 4, 5, c.hi); px(g, 11, 5, c.lt); px(g, 5, 8, c.hi); px(g, 11, 8, c.md); rect(g, 3, 13, 10, 1, OL); rect(g, 3, 12, 10, 1, c.dk); };
  I.v4legs = function (g, a) { const c = ramp(a); // trousers: belt with buckle, two legs with knee plates
    rect(g, 2, 2, 12, 3, OL); rect(g, 3, 3, 10, 1, '#4a3420'); px(g, 8, 3, '#f0d070'); px(g, 7, 3, '#b08a40');
    rect(g, 2, 5, 5, 10, OL); rect(g, 9, 5, 5, 10, OL); rect(g, 7, 5, 2, 3, OL);
    rect(g, 3, 5, 3, 9, c.md); rect(g, 3, 5, 1, 9, c.lt); rect(g, 5, 5, 1, 9, c.dk); rect(g, 7, 5, 2, 2, c.dk);
    rect(g, 10, 5, 3, 9, c.dk); rect(g, 10, 5, 1, 9, c.md); rect(g, 12, 5, 1, 9, c.dd);
    rect(g, 3, 9, 3, 2, c.hi); px(g, 3, 9, '#ffffff'); rect(g, 10, 9, 3, 2, c.lt); rect(g, 3, 13, 3, 1, c.dd); rect(g, 10, 13, 3, 1, c.dd); };
  I.v4boots = function (g, a) { const c = ramp(a); // a pair of boots: cuff, shin, toe cap, sole
    rect(g, 1, 3, 6, 11, OL); rect(g, 1, 10, 8, 4, OL); rect(g, 8, 4, 6, 10, OL); rect(g, 8, 10, 8, 4, OL);
    rect(g, 2, 4, 4, 1, c.hi); rect(g, 2, 5, 4, 6, c.md); rect(g, 2, 5, 1, 6, c.lt); rect(g, 2, 11, 6, 1, c.md); rect(g, 6, 11, 2, 1, c.hi); rect(g, 2, 12, 6, 1, c.dd);
    rect(g, 9, 5, 4, 1, c.lt); rect(g, 9, 6, 4, 5, c.dk); rect(g, 9, 6, 1, 5, c.md); rect(g, 9, 11, 6, 1, c.dk); rect(g, 13, 11, 2, 1, c.lt); rect(g, 9, 12, 6, 1, c.dd);
    px(g, 3, 6, '#ffffff'); rect(g, 2, 8, 4, 1, c.dk); rect(g, 9, 8, 4, 1, c.dd); };

  // ---------------- slots ----------------
  P.armor = P.armor || {};
  const TRINK = RW.v3glow && RW.v3glow.SLOTS; if (TRINK) ['trinket4', 'trinket5'].forEach((k) => { if (!TRINK.includes(k)) TRINK.push(k); });
  RW.v4trinketSlots = TRINK || ['trinket', 'trinket2', 'trinket3', 'trinket4', 'trinket5'];
  { const bD = P.defense; P.defense = function () { return bD.apply(this, arguments) + ['legs', 'boots'].reduce((d, k) => d + ((RW.ITEMS[P.armor[k]] || {}).def || 0), 0) + (setOn('iron') ? 18 : 0) + (setOn('grave') ? 27 : 0); }; }
  // the equipment box: legs and boots next to head and body
  const paint = (c, id) => { const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.restore();   /* (this site, Caleb 2026-12-21) clear the whole picture: a bigger slot kept the last item's picture underneath */  if (id) g.drawImage(A.icon(id), 0, 0); };
  const bInv = U.renderInv;
  U.renderInv = function () {
    const r = bInv.apply(this, arguments);
    try {
      const sb = document.getElementById('statsbox'); if (!sb) return r;
      const grp = sb.querySelector('.v3equip .grp') || sb.querySelector('.wearing:not(.v3trinket)'); if (!grp || grp.querySelector('.v4legslot')) return r;
      [['legs', 'Legs'], ['boots', 'Boots']].forEach(([k, n]) => {
        const it = RW.ITEMS[P.armor[k]], slot = el('div', 'slot armorslot v4legslot'), c = el('canvas'); c.width = c.height = 16; paint(c, it && it.id); slot.append(c, el('span', 'k', n));
        slot.title = it ? it.name + ' (click to take off)' : 'No ' + n.toLowerCase() + '. Right-click ' + n.toLowerCase() + ' in your bag to wear them.';
        slot.addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); if (it) { P.unwear(k); U.renderInv(); } });
        if (it) U.attachTip(slot, () => ({ id: it.id }));
        grp.append(slot); });
      const s = currentSet(); document.querySelectorAll('.v4setline').forEach((o) => o.remove());
      if (s) { const line = el('div', 'v4setline', 'Set bonus: ' + (SETS.find((q) => q[0] === s) || [])[5]); sb.querySelector('.v3equip') ? sb.querySelector('.v3equip').after(line) : sb.prepend(line); }
    } catch (e) { console.warn('v4armour', e); }
    return r;
  };
  { const css = el('style'); css.textContent = '#statsbox .v4setline{color:#e8c870;font-size:13px;padding:2px 2px 4px}'; document.head.append(css); }
  // tooltips: which set, and its bonus
  { const bT = U.tipFor; U.tipFor = function (it) { const r = bT.apply(this, arguments); try { if (it && it.v4set) { const t = document.getElementById('tooltip'), on = currentSet() === it.v4set;
    const n = ['head', 'body', 'legs', 'boots'].filter((k) => SET_OF[P.armor[k]] === it.v4set).length; const l = el('i', null, 'Set (' + n + '/4): ' + it.v4bonus); l.style.fontStyle = 'normal'; l.style.color = on ? '#e8c870' : '#8a8078'; t.append(l); } } catch (e) { /* fine */ } return r; }; }

  // ---------------- set bonuses ----------------
  const currentSet = () => { const a = P.armor || {}, k = SET_OF[a.head]; return k && SET_OF[a.body] === k && SET_OF[a.legs] === k && SET_OF[a.boots] === k ? k : null; };
  const setOn = (k) => currentSet() === k;
  RW.v4armour = { SETS, SET_OF, currentSet };
  const inWater = () => WD && WD.isWaterAt && WD.isWaterAt(P.x + P.w / 2, P.y + P.h / 2);
  { const b = P.maxHp; P.maxHp = function () { const v = b.apply(this, arguments); return setOn('platinum') ? Math.round(v * 1.9) : v; }; }
  { const b = P.dmgMul; P.dmgMul = function () { return b.apply(this, arguments) * (setOn('null') ? 1.9 : setOn('abyssite') ? 1.45 : 1); }; }
  { const b = P.mineMul; P.mineMul = function () { return b.apply(this, arguments) * (setOn('bronze') ? 1.75 : setOn('abyssite') ? 2.35 : 1); }; }
  { const b = P.moveMul; P.moveMul = function () { const m = b ? b.apply(this, arguments) : 1; if (setOn('hide') && !inWater()) return m * 1.6; if (setOn('scale') && inWater()) return m * 4; return m; }; }
  { const b = P.hurt; P.hurt = function (d, dir, src) {
    if (setOn('scald')) { const s = String(src && (src.kind || src.id || src.name || src) || ''); if (/fire|ember|magma|lava|scald|vent|burn|heat|cinder|steam/i.test(s)) d = d * 0.25; }
    const vx = P.vx, vy = P.vy, r = b.call(this, d, dir, src); if (setOn('grave')) { P.vx = vx; P.vy = vy; } return r; }; }
  let bleeding = false;
  if (E && E.damage) { const b = E.damage; E.damage = function (e) { const r = b.apply(this, arguments); try { if (!bleeding && setOn('reef') && e && e.lastHitBy === 'p' && e.hp > 0) e.v4bleed = 6; } catch (x) { /* fine */ } return r; }; }
  if (WD && WD.computeLight) { const b = WD.computeLight; WD.computeLight = function (tx0, ty0, tw, th, extra) { if (Array.isArray(extra) && RW.game && RW.game.playing && !P.dead && setOn('stygian')) extra.push({ x: P.x + 6, y: P.y + 10, r: 1.25, g: 1.05, b: 1.5, v3: true }); return b.apply(this, arguments); }; }
  let lt = performance.now(), wasGround = true, bleedT = 0;
  (function tick(now) {
    const dt = Math.min(0.1, (now - lt) / 1000); lt = now;
    if (RW.game && RW.game.playing && !P.dead) {
      if (setOn('hide') && wasGround && !P.ground && P.vy < -160 && P.vy > -180) P.vy *= 1.5; // a higher jump
      wasGround = !!P.ground;
      if (setOn('frond') && inWater() && P.hp < P.maxHp()) P.hp = Math.min(P.maxHp(), P.hp + 8 * dt);
      bleedT += dt; if (bleedT >= 1) { bleedT = 0; (E && E.enemies || []).forEach((e) => { if (e.v4bleed > 0 && e.hp > 0) { e.v4bleed--; const by = e.lastHitBy; bleeding = true; try { E.damage(e, 12, 0, 0, false, '#c83a3a'); } finally { bleeding = false; } e.lastHitBy = by; e.v4bleed = Math.max(0, e.v4bleed); } }); }
    }
    requestAnimationFrame(tick);
  })(lt);

  // ---------------- armour drawn on your rock (all four pieces, Caleb 2026-12-11) ----------------
  // The plain rock is drawn first, then each piece is painted over its part of the body:
  // a helmet over the top (stopping above the eyes), a chest plate with shoulder pieces, trousers with a belt and a split
  // between the legs, and boots over each foot.
  const dCache = {};
  const bDressed = A.dressed;
  const hex = (h) => RW.hexToRgb(h);
  function longerLegs(f, n) {
    const W = f.width, H = f.height, src = f.getContext('2d').getImageData(0, 0, W, H).data, on = (x, y) => src[(y * W + x) * 4 + 3] > 40;
    let b0 = -1; for (let y = H - 1; y >= 0 && b0 < 0; y--) for (let x = 0; x < W; x++) if (on(x, y)) { b0 = y; break; }
    if (b0 < 0) return f;
    const runs = (y) => { let k = 0, inR = false; for (let x = 0; x < W; x++) { const o = on(x, y); if (o && !inR) k++; inR = o; } return k; };
    let ft = b0; while (ft - 1 >= 0 && runs(ft - 1) >= 2) ft--;               // the first row of the separate feet
    const c = document.createElement('canvas'); c.width = W; c.height = H + n; const g = c.getContext('2d');
    g.drawImage(f, 0, 0, W, ft, 0, 0, W, ft);                                  // body, moved up
    for (let k = 0; k < n; k++) g.drawImage(f, 0, ft, W, 1, 0, ft + k, W, 1); // the top row of the feet, repeated: longer legs
    g.drawImage(f, 0, ft, W, H - ft, 0, ft + n, W, H - ft);                    // the feet
    return c;
  }
  // (this site) the helmet as a picture over the rock's own body (no arms, no legs), at the size of the game: made once for each look, helmet and eye state
  const HC = {}; function helmPic(look, q, it) { const key = JSON.stringify(look) + it.id + (q.body === q.open ? '' : q.body.__n || (q.body.__n = ++HN)); if (HC[key]) return HC[key];
    const half = (B) => { const s = B.getContext('2d').getImageData(0, 0, 80, 84).data, o = new Uint8ClampedArray(40 * 42 * 4); for (let y = 0; y < 42; y++) for (let x = 0; x < 40; x++) { let b = 0, bi = 0; for (const [ax, ay] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const i = ((y * 2 + ay) * 80 + x * 2 + ax) * 4; if (s[i + 3] > b) { b = s[i + 3]; bi = i; } } const j = (y * 40 + x) * 4; for (let n = 0; n < 4; n++) o[j + n] = s[bi + n]; } return o; };
    const p = half(q.open), e2 = q.body === q.open ? p : half(q.body), W = 40, H = 42, on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && p[(y * W + x) * 4 + 3] > 40, lit = (D, i) => D[i] + D[i + 1] + D[i + 2] > 330 && Math.max(D[i], D[i + 1], D[i + 2]) - Math.min(D[i], D[i + 1], D[i + 2]) > 60, E = []; let t0 = H, b0 = 0; for (let y = 0; y < H; y++) { let l = -1, r = -1; for (let x = 0; x < W; x++) if (on(x, y)) { if (l < 0) l = x; r = x; } E[y] = [l, r]; if (l >= 0) { t0 = Math.min(t0, y); b0 = y; } }
    // the eyes: the rows with the most of the glow colour, between a quarter and two thirds of the way down (a veined rock has bright spots elsewhere)
    const gl = hex(RW.GLOWS[look.glow] || look.glow || RW.GLOWS.amber), near = (D, i) => D[i + 3] > 40 && Math.abs(D[i] - gl[0]) + Math.abs(D[i + 1] - gl[1]) + Math.abs(D[i + 2] - gl[2]) < 90; let eT = 0, eB = -1; for (let y = Math.round(t0 + (b0 - t0) * 0.2); y < t0 + (b0 - t0) * 0.7; y++) { let n = 0; for (let x = 0; x < W; x++) if (near(p, (y * W + x) * 4)) n++; if (n >= 2) { if (eB < 0) eT = y; if (eB < 0 || y - eB < 3) eB = y; } } if (eB < 0) { eT = t0 + Math.round((b0 - t0) * 0.42); eB = eT + 1; }
    if (it.v4paint) return (HC[key] = it.v4paint({ W, H, E, t0, b0, eT, eB, p, e2, on, near }));   /* what you breathe with in the sea: v4quest.js */
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), d = g.createImageData(W, H), b = it.tint, sh2 = (k) => hex(RW.shade(b, k)), S = { hi: sh2(0.42), lt: sh2(0.19), md: sh2(0.04), dk: sh2(-0.24), ol: sh2(-0.62) }, put = (x, y, q2, a) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; if (a != null && d.data[i + 3]) { for (let n = 0; n < 3; n++) d.data[i + n] = d.data[i + n] * (1 - a) + q2[n] * a; return; } d.data[i] = q2[0]; d.data[i + 1] = q2[1]; d.data[i + 2] = q2[2]; d.data[i + 3] = 255; }, yb = Math.min(eB + 2, b0 - 3);
    for (let y = t0; y <= yb; y++) { const [l, r] = E[y]; for (let x = l; x <= r; x++) { if (!on(x, y)) continue; const u = (x - l) / Math.max(1, r - l), i = (y * W + x) * 4; let k = u < 0.3 ? S.lt : u > 0.72 ? S.dk : S.md; if (y === t0) k = S.hi; if (y === eT - 1 || y === eB + 1) k = S.dk; if (y >= eT && y <= eB) k = near(e2, i) || (lit(e2, i) && near(p, i)) ? [e2[i], e2[i + 1], e2[i + 2]] : [16, 12, 18]; if (!on(x - 1, y) || !on(x + 1, y) || y === yb) k = y === yb && x > l && x < r ? S.dk : S.ol; put(x, y, k); } }
    const [l0, r0] = E[t0], mid = Math.round((l0 + r0) / 2); for (let x = l0 + 1; x < r0; x++) { put(x, t0 - 1, x < mid ? S.hi : S.lt); put(x, t0 - 2, S.ol); } put(l0, t0 - 1, S.ol); put(r0, t0 - 1, S.ol); for (let y = t0 - 1; y < eT - 1; y++) put(mid, y, S.hi, 0.85); put(mid + 2, eB + 1, S.ol); if (it.glow) { put(mid - 3, t0 + 1, hex(it.glow)); put(mid + 3, t0 + 1, hex(it.glow)); }
    g.putImageData(d, 0, 0); return (HC[key] = c); } let HN = 0;
  function helmOn(g, look, frame, it) { const q = A.rockPose(look, frame), c = helmPic(look, q, it); g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(q.cx / 2), Math.round(q.cy / 2)); if (q.rot) g.rotate(q.rot); g.scale(q.sx, q.sy); g.drawImage(c, -20, -26); g.restore(); }
  A.dressed = function (species, look, armor) {
    armor = armor || [];
    const ids = [armor[0], armor[1], armor[2], armor[3]].map((id) => RW.ITEMS[id] || null);
    if (!ids.some(Boolean) || species !== 'rock') return bDressed.apply(this, arguments);
    const key = species + '|' + JSON.stringify(look || {}) + '|' + armor.join(',');
    if (dCache[key]) return dCache[key];
    const lk = Object.assign({}, look || {}); if (ids[0]) { lk.hat = 'none'; lk.topper = 'none'; }
    const plain = bDressed.call(this, species, lk, []);
    const out = plain.map((pair, frameNo) => {
      // trousers on: the rock stands a little taller, its legs 3 px longer, so the trousers show (Caleb 2026-12-11)
      const f = ids[2] ? longerLegs(pair[0], 3) : pair[0], W = f.width, H = f.height, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.drawImage(f, 0, 0);
      const d = g.getImageData(0, 0, W, H), p = d.data, A_ = (x, y) => x >= 0 && y >= 0 && x < W && y < H && p[(y * W + x) * 4 + 3] > 40;
      let t0 = H, b0 = 0, eT = H, eB = -1; const ext = [];
      for (let y = 0; y < H; y++) { let l = -1, r = -1, runs = 0, inR = false;
        for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, on = p[i + 3] > 40; if (on) { if (l < 0) l = x; r = x; if (!inR) runs++; } inR = on;
          if (on && p[i] + p[i + 1] > 330 && Math.max(p[i], p[i + 1], p[i + 2]) - Math.min(p[i], p[i + 1], p[i + 2]) > 70) { eT = Math.min(eT, y); eB = Math.max(eB, y); } }
        ext[y] = { l, r, runs }; if (l >= 0) { t0 = Math.min(t0, y); b0 = Math.max(b0, y); } }
      if (b0 <= t0) return pair;
      const h = b0 - t0 + 1; if (eB < 0) { eT = t0 + Math.round(h * 0.4); eB = eT + 1; }
      let feetTop = b0; while (feetTop - 1 > eB + 3 && ext[feetTop - 1].runs >= 2) feetTop--;
      if (feetTop === b0 && ext[b0].runs < 2) feetTop = b0 - 1;
      const torsoTop = eB + 2, legsBot = feetTop - 1, belt = torsoTop + Math.max(2, Math.round((legsBot - torsoTop) * 0.5));
      const put = (x, y, q, a) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; a = a == null ? 1 : a; for (let n = 0; n < 3; n++) p[i + n] = p[i + n] * (1 - a) + q[n] * a; p[i + 3] = Math.max(p[i + 3], 255 * a); };
      const shades = (it, k) => { const b = it.tint; return { hi: hex(RW.shade(b, 0.38 + k)), lt: hex(RW.shade(b, 0.15 + k)), md: hex(RW.shade(b, k)), dk: hex(RW.shade(b, -0.28 + k)), ol: hex(RW.shade(b, -0.62)) }; };
      // fill a band of rows over the body, shaded left (lit) to right (shadow), outlined
      const band = (ya, yb, S, opts) => { opts = opts || {};
        for (let y = ya; y <= yb; y++) { const e = ext[y]; if (!e || e.l < 0) continue;
          for (let x = e.l; x <= e.r; x++) { if (!A_(x, y)) continue; const u = (x - e.l) / Math.max(1, e.r - e.l);
            let q = u < 0.3 ? S.lt : u > 0.72 ? S.dk : S.md; if (y === ya) q = S.hi; if (y === yb) q = S.dk;
            if (!A_(x - 1, y) || !A_(x + 1, y) || (opts.outlineBottom && y === yb)) q = S.ol; put(x, y, q); } } };
      // the chest plate
      if (ids[1]) { const S = shades(ids[1], 0), ya = torsoTop, yb = belt - 1; band(ya, yb, S, { outlineBottom: true });
        const e = ext[ya], mid = Math.round((e.l + e.r) / 2);
        for (let y = ya + 1; y < yb; y++) put(mid, y, S.hi, 0.7);                                           // the centre ridge
        put(e.l + 2, ya + 1, S.hi); put(e.r - 2, ya + 1, S.hi);                                              // rivets
        [[e.l - 1, 1], [e.r + 1, -1]].forEach(([x, s2]) => { put(x, ya, S.ol); put(x, ya + 1, S.ol); put(x + s2, ya, s2 > 0 ? S.hi : S.md); }); // shoulder pieces
        if (ids[1].glow) put(mid, ya + 2, hex(ids[1].glow)); }
      // the feet: two runs on the row just above the bottom
      const feet = []; { const y = Math.max(feetTop, b0 - 1); let x = 0; while (x < W) { if (!A_(x, y)) { x++; continue; } let r = x; while (r + 1 < W && A_(r + 1, y)) r++; feet.push([x, r]); x = r + 1; } }
      const box = (x, y, col) => put(x, y, col);
      // trousers: a belt across the hips, then a tube down each leg to the boot, with a knee pad (Caleb: separate legs, knee pads)
      if (ids[2]) { const S = shades(ids[2], -0.06), ya = belt, yb = legsBot;
        const e = ext[ya]; for (let x = e.l; x <= e.r; x++) if (A_(x, ya)) put(x, ya, x === Math.round((e.l + e.r) / 2) ? [240, 200, 100] : x === e.l || x === e.r ? S.ol : [64, 44, 28]); // belt and buckle
        for (let x = e.l + 1; x < e.r; x++) if (A_(x, ya + 1)) put(x, ya + 1, S.dk); // the hip band under the belt
        feet.forEach(([fl, fr], k) => { const l = fl - (k === 0 ? 1 : 0), r = fr + (k === feet.length - 1 ? 1 : 0), ky = Math.round((ya + 2 + yb) / 2);
          for (let y = ya + 2; y <= yb; y++) for (let x = l; x <= r; x++) { let col = x === l || x === r ? S.ol : x === l + 1 ? S.lt : x === r - 1 ? S.dk : S.md; if (y === ya + 2 && x > l && x < r) col = S.dk; box(x, y, col); }
          for (let x = l + 1; x < r; x++) { box(x, ky, x === l + 1 ? S.hi : S.lt); box(x, ky + 1, S.md); } box(l + 1, ky - 1, S.ol); box(r - 1, ky - 1, S.ol); box(l + 1, ky, [255, 255, 255]); }); }
      // boots: bigger than the foot, a cuff, a strap with a buckle, a toe cap and a dark sole (the front is on the right)
      if (ids[3]) { const S = shades(ids[3], -0.12), ya = feetTop - 1, yb = b0;
        feet.forEach(([fl, fr], k) => { const l = fl - 1, r = fr + 1 + (k === feet.length - 1 ? 1 : 0), sy = Math.round((ya + yb) / 2);
          for (let y = ya; y <= yb; y++) for (let x = l; x <= r; x++) {
            let col = x === l || x === r ? S.ol : x === l + 1 ? S.lt : S.md;
            if (y === ya) col = x === l || x === r ? S.ol : S.hi;                     // the cuff
            if (y === sy && x > l && x < r) col = x === r - 2 ? [230, 196, 110] : S.ol; // the strap and buckle
            if (y === yb - 1 && x >= r - 2 && x < r) col = S.hi;                       // the toe cap
            if (y === yb) col = [24, 18, 16];                                          // the sole
            box(x, y, col); } }); }
      // the helmet: a round knight's helm over the whole head with a dark visor slit where the eyes look out
      const onHead = ids[0] && A.rockPose;   // (this site, Caleb 2026-12-23) it is shaped on the rock's own head once and then moves and turns with it (helmOn, below); this older way painted it over raised arms and kept it upright in a roll
      if (ids[0] && !onHead) { const S = shades(ids[0], 0.04), yb = Math.min(eB + 1, belt - 2), slitA = eT, slitB = eB;
        for (let y = t0; y <= yb; y++) { const e = ext[y]; if (!e || e.l < 0) continue;
          for (let x = e.l; x <= e.r; x++) { if (!A_(x, y)) continue; const u = (x - e.l) / Math.max(1, e.r - e.l), i = (y * W + x) * 4;
            const eye = p[i] + p[i + 1] > 330 && Math.max(p[i], p[i + 1], p[i + 2]) - Math.min(p[i], p[i + 1], p[i + 2]) > 70;
            let q = u < 0.3 ? S.lt : u > 0.72 ? S.dk : S.md; if (y === t0) q = S.hi;
            if (y >= slitA && y <= slitB) q = eye ? null : [16, 12, 18];            // the slit: eyes glow through it
            if (y === slitA - 1 || y === slitB + 1) q = q && S.dk;
            if (!A_(x - 1, y) || !A_(x + 1, y)) q = S.ol;
            if (q) put(x, y, q); } }
        const e0 = ext[t0]; for (let x = e0.l + 1; x < e0.r; x++) put(x, t0 - 1, x < (e0.l + e0.r) / 2 ? S.hi : S.lt);
        put(e0.l, t0 - 1, S.ol); put(e0.r, t0 - 1, S.ol); for (let x = e0.l + 1; x < e0.r; x++) put(x, t0 - 2, S.ol);
        const mid = Math.round((e0.l + e0.r) / 2); for (let y = t0 - 1; y < slitA - 1; y++) put(mid, y, S.hi, 0.85); // crest ridge
        for (let y = slitB + 2; y <= yb; y += 2) put(mid + 2, y, S.ol);                                                  // breathing holes
        const eb = ext[yb]; if (eb && eb.l >= 0) for (let x = eb.l; x <= eb.r; x++) if (A_(x, yb)) put(x, yb, x === eb.l || x === eb.r ? S.ol : S.dk); // the bottom rim
        if (ids[0].glow) { put(mid - 3, t0 + 1, hex(ids[0].glow)); put(mid + 3, t0 + 1, hex(ids[0].glow)); } }
      g.putImageData(d, 0, 0); if (onHead) helmOn(g, lk, frameNo, ids[0]);
      const m = document.createElement('canvas'); m.width = W; m.height = H; const mg = m.getContext('2d'); mg.translate(W, 0); mg.scale(-1, 1); mg.drawImage(c, 0, 0);
      return [c, m];
    });
    dCache[key] = out; return out;
  };
  if (E && E.drawPlayer) { const b = E.drawPlayer; E.drawPlayer = function (g, cam, p, look, opts) { if (p === P && opts && Array.isArray(opts.armor)) opts.armor = [(RW.v4quest && RW.v4quest.face()) || P.armor.head, P.armor.body, P.armor.legs, P.armor.boots]; return b.apply(this, arguments); }; }
})(window.RW);

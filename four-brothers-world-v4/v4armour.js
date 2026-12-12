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
    ['hide', 'hide_cap', 'hide_vest', 'Hide Leggings', 'Hide Boots', '+40% running speed and you jump higher'],
    ['scale', 'scale_helm', 'scale_mail', 'Scale Leggings', 'Scale Boots', 'You swim three times as fast'],
    ['iron', 'iron_helm', 'iron_mail', 'Iron Greaves', 'Iron Boots', '+12 armour'],
    ['bronze', 'bronze_helm', 'bronze_mail', 'Bronze Greaves', 'Bronze Boots', '+50% mining speed'],
    ['platinum', 'platinum_helm', 'platinum_mail', 'Platinum Greaves', 'Platinum Boots', '+60% max health'],
    ['stygian', 'stygian_helm', 'stygian_mail', 'Stygian Greaves', 'Stygian Boots', 'You glow, lighting the dark far around you'],
    ['reef', 'reef_helm', 'reef_mail', 'Reef Greaves', 'Reef Boots', 'Your hits make enemies bleed (8 a second for 5 seconds)'],
    ['frond', 'frond_helm', 'frond_mail', 'Frond Greaves', 'Frond Boots', 'In water you heal 5 health a second'],
    ['scald', 'scald_helm', 'scald_mail', 'Scald Greaves', 'Scald Boots', 'Hot water cannot hurt you and heat and fire hurt half as much'],
    ['grave', 'grave_helm', 'grave_mail', 'Grave Greaves', 'Grave Boots', '+18 armour and nothing can knock you back'],
    ['null', 'null_helm', 'null_mail', 'Null Greaves', 'Null Boots', '+60% damage'],
    ['abyssite', 'abyssite_helm', 'abyssite_mail', 'Abyssite Greaves', 'Abyssite Boots', '+90% mining speed and +30% damage'],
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
  I.v4helm = function (g, a, b) { // a rounded helm with a dark eye slit and a ridge
    rect(g, 4, 3, 8, 1, OL); rect(g, 3, 4, 10, 1, OL); rect(g, 2, 5, 12, 7, OL); rect(g, 3, 12, 3, 1, OL); rect(g, 10, 12, 3, 1, OL);
    rect(g, 4, 4, 8, 1, sh(a, 0.25)); rect(g, 3, 5, 10, 6, a); rect(g, 3, 11, 3, 1, b); rect(g, 10, 11, 3, 1, b);
    rect(g, 9, 5, 4, 6, b); rect(g, 7, 3, 2, 8, sh(a, 0.35)); px(g, 7, 3, '#ffffff');
    rect(g, 4, 8, 3, 1, OL); rect(g, 9, 8, 3, 1, OL); px(g, 5, 6, sh(a, 0.45)); };
  I.v4chest = function (g, a, b) { // a breastplate with shoulders and a centre line
    rect(g, 2, 3, 12, 11, OL); rect(g, 1, 4, 14, 4, OL);
    rect(g, 2, 4, 3, 3, sh(a, 0.2)); rect(g, 11, 4, 3, 3, b); rect(g, 3, 4, 10, 9, a); rect(g, 9, 4, 4, 9, b);
    rect(g, 6, 3, 4, 1, OL); rect(g, 7, 5, 2, 7, sh(a, 0.3)); rect(g, 4, 10, 8, 1, sh(b, -0.2)); px(g, 4, 5, '#ffffff'); rect(g, 3, 13, 10, 1, OL); };
  I.v4legs = function (g, a, b) { // two leg plates joined by a belt
    rect(g, 3, 2, 10, 3, OL); rect(g, 4, 3, 8, 1, sh(b, -0.1)); px(g, 8, 3, '#e8d08a');
    rect(g, 3, 5, 4, 10, OL); rect(g, 9, 5, 4, 10, OL); rect(g, 4, 5, 2, 9, a); rect(g, 10, 5, 2, 9, b); rect(g, 6, 5, 1, 9, sh(a, -0.15)); rect(g, 9, 5, 1, 9, sh(b, 0.1));
    rect(g, 4, 9, 3, 1, sh(a, 0.3)); rect(g, 10, 9, 2, 1, sh(b, 0.25)); px(g, 4, 6, '#ffffff'); };
  I.v4boots = function (g, a, b) { // a pair of boots, side on
    rect(g, 2, 5, 5, 9, OL); rect(g, 2, 11, 7, 3, OL); rect(g, 8, 5, 5, 9, OL); rect(g, 8, 11, 7, 3, OL);
    rect(g, 3, 6, 3, 6, a); rect(g, 3, 12, 5, 1, sh(a, -0.25)); rect(g, 9, 6, 3, 6, b); rect(g, 9, 12, 5, 1, sh(b, -0.25));
    rect(g, 3, 6, 3, 1, sh(a, 0.35)); rect(g, 9, 6, 3, 1, sh(b, 0.3)); px(g, 3, 7, '#ffffff'); };

  // ---------------- slots ----------------
  P.armor = P.armor || {};
  const TRINK = RW.v3glow && RW.v3glow.SLOTS; if (TRINK) ['trinket4', 'trinket5'].forEach((k) => { if (!TRINK.includes(k)) TRINK.push(k); });
  RW.v4trinketSlots = TRINK || ['trinket', 'trinket2', 'trinket3', 'trinket4', 'trinket5'];
  { const bD = P.defense; P.defense = function () { return bD.apply(this, arguments) + ['legs', 'boots'].reduce((d, k) => d + ((RW.ITEMS[P.armor[k]] || {}).def || 0), 0) + (setOn('iron') ? 12 : 0) + (setOn('grave') ? 18 : 0); }; }
  // the equipment box: legs and boots next to head and body
  const paint = (c, id) => { const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 16, 16); if (id) g.drawImage(A.icon(id), 0, 0); };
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
      const s = currentSet(); const old = sb.querySelector('.v4setline'); if (old) old.remove();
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
  { const b = P.maxHp; P.maxHp = function () { const v = b.apply(this, arguments); return setOn('platinum') ? Math.round(v * 1.6) : v; }; }
  { const b = P.dmgMul; P.dmgMul = function () { return b.apply(this, arguments) * (setOn('null') ? 1.6 : setOn('abyssite') ? 1.3 : 1); }; }
  { const b = P.mineMul; P.mineMul = function () { return b.apply(this, arguments) * (setOn('bronze') ? 1.5 : setOn('abyssite') ? 1.9 : 1); }; }
  { const b = P.moveMul; P.moveMul = function () { const m = b ? b.apply(this, arguments) : 1; if (setOn('hide') && !inWater()) return m * 1.4; if (setOn('scale') && inWater()) return m * 3; return m; }; }
  { const b = P.hurt; P.hurt = function (d, dir, src) {
    if (setOn('scald')) { const s = String(src && (src.kind || src.id || src.name || src) || ''); if (/fire|ember|magma|lava|scald|vent|burn|heat|cinder|steam/i.test(s)) d = d * 0.5; }
    const vx = P.vx, vy = P.vy, r = b.call(this, d, dir, src); if (setOn('grave')) { P.vx = vx; P.vy = vy; } return r; }; }
  let bleeding = false;
  if (E && E.damage) { const b = E.damage; E.damage = function (e) { const r = b.apply(this, arguments); try { if (!bleeding && setOn('reef') && e && e.lastHitBy === 'p' && e.hp > 0) e.v4bleed = 5; } catch (x) { /* fine */ } return r; }; }
  if (WD && WD.computeLight) { const b = WD.computeLight; WD.computeLight = function (tx0, ty0, tw, th, extra) { if (Array.isArray(extra) && RW.game && RW.game.playing && !P.dead && setOn('stygian')) extra.push({ x: P.x + 6, y: P.y + 10, r: 1.25, g: 1.05, b: 1.5, v3: true }); return b.apply(this, arguments); }; }
  let lt = performance.now(), wasGround = true, bleedT = 0;
  (function tick(now) {
    const dt = Math.min(0.1, (now - lt) / 1000); lt = now;
    if (RW.game && RW.game.playing && !P.dead) {
      if (setOn('hide') && wasGround && !P.ground && P.vy < -160 && P.vy > -180) P.vy *= 1.35; // a higher jump
      wasGround = !!P.ground;
      if (setOn('frond') && inWater() && P.hp < P.maxHp()) P.hp = Math.min(P.maxHp(), P.hp + 5 * dt);
      bleedT += dt; if (bleedT >= 1) { bleedT = 0; (E && E.enemies || []).forEach((e) => { if (e.v4bleed > 0 && e.hp > 0) { e.v4bleed--; const by = e.lastHitBy; bleeding = true; try { E.damage(e, 8, 0, 0, false, '#c83a3a'); } finally { bleeding = false; } e.lastHitBy = by; e.v4bleed = Math.max(0, e.v4bleed); } }); }
    }
    requestAnimationFrame(tick);
  })(lt);

  // ---------------- leg plates and boots on your rock ----------------
  const dCache = {};
  const bDressed = A.dressed;
  A.dressed = function (species, look, armor) {
    const frames = bDressed.apply(this, arguments);
    const legs = armor && RW.ITEMS[armor[2]], boots = armor && RW.ITEMS[armor[3]];
    if (!legs && !boots) return frames;
    const key = species + '|' + JSON.stringify(look || {}) + '|' + (armor || []).join(',');
    if (dCache[key]) return dCache[key];
    const out = frames.map((pair) => {
      const f = pair[0], W = f.width, H = f.height, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(f, 0, 0);
      const d = g.getImageData(0, 0, W, H), p = d.data; let t0 = H, b0 = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (p[(y * W + x) * 4 + 3] > 40) { t0 = Math.min(t0, y); b0 = Math.max(b0, y); }
      const h = b0 - t0 + 1, lA = t0 + Math.round(h * 0.68), lB = t0 + Math.round(h * 0.88), bA = lB + 1;
      const col = (hex) => RW.hexToRgb(hex);
      const paintBand = (ya, yb, it, k, alpha) => { const cc = col(it.tint), hi = col(RW.shade(it.tint, 0.3)), lo = col(RW.shade(it.tint, -0.35));
        for (let y = ya; y <= yb; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (p[i + 3] <= 40) continue;
          const edge = !(p[((y) * W + x - 1) * 4 + 3] > 40) || !(p[((y) * W + x + 1) * 4 + 3] > 40);
          let q = y === ya ? hi : edge ? lo : cc; if (k && y === Math.round((ya + yb) / 2)) q = lo; // a plate seam
          for (let n = 0; n < 3; n++) p[i + n] = p[i + n] * (1 - alpha) + q[n] * alpha; } };
      if (legs) paintBand(lA, lB, legs, true, 0.78);
      if (boots) paintBand(bA, b0, Object.assign({}, boots, { tint: RW.shade(boots.tint, -0.15) }), false, 0.92);
      g.putImageData(d, 0, 0);
      const m = document.createElement('canvas'); m.width = W; m.height = H; const mg = m.getContext('2d'); mg.translate(W, 0); mg.scale(-1, 1); mg.drawImage(c, 0, 0);
      return [c, m];
    });
    dCache[key] = out; return out;
  };
  if (E && E.drawPlayer) { const b = E.drawPlayer; E.drawPlayer = function (g, cam, p, look, opts) { if (p === P && opts && Array.isArray(opts.armor)) opts.armor = [P.armor.head, P.armor.body, P.armor.legs, P.armor.boots]; return b.apply(this, arguments); }; }
})(window.RW);

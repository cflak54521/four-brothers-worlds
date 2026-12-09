// © 2026 Isaac Flake. All Rights Reserved.
// v4menus (Caleb 2026-12-08, to-do list batch 2c: menus)
//  * The bag like Terraria: no window over the game. The bag sits top-left (under the health bars), crafting under it,
//    armour, trinkets, gear sets and stats top-right; the middle of the screen stays clear and isn't dimmed.
//    You can walk and mine with it open. The hotbar stays at the bottom: click its slots to move things in and out.
(function (RW) {
  'use strict';
  const U = RW.ui, P = RW.player;
  if (!U || !P || !U.renderInv) return;
  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  const css = el('style'); css.textContent = `
body.v4bagopen #inv.modal{background:none;pointer-events:none;display:block;padding:0;z-index:30}
body.v4bagopen #inv > .panel{all:unset;display:contents}
body.v4bagopen #inv .cols{display:contents}
body.v4bagopen #inv #stash,body.v4bagopen #inv #craft,body.v4bagopen #inv #statsbox{position:fixed;pointer-events:auto;box-sizing:border-box;
  --fill:rgba(16,14,20,.52);--ol:rgba(8,7,11,.55);--hi:rgba(255,255,255,.04);--lo:rgba(0,0,0,.18);padding:8px 10px}
body.v4bagopen #inv .phead{position:static;padding:0 0 6px;display:flex;align-items:center;gap:6px;margin:0;background:none;border:0}
body.v4bagopen #inv .phead .btn,body.v4bagopen #inv .phead input{font-size:12px;padding:2px 7px;height:auto}
body.v4bagopen #inv .phead input{width:96px}
body.v4bagopen #helpbtns{display:none}
body.v4bagopen #invgrid{grid-template-columns:repeat(10,34px) !important;gap:3px !important}
body.v4bagopen #inv .slot{width:34px !important;height:34px !important;background:rgba(14,12,19,.45) !important;border-color:rgba(70,64,82,.5) !important;box-shadow:inset 0 2px 0 rgba(0,0,0,.35) !important}
body.v4bagopen #inv .slot canvas{width:26px !important;height:26px !important}
body.v4bagopen #inv .slot .n{font-size:11px}
body.v4bagopen #statsbox .slot{width:34px !important;height:34px !important}
body.v4bagopen #v4rgrid .v4cell{--fill:rgba(24,21,30,.55);--ol:rgba(8,7,11,.5)}
body.v4bagopen #v4rdet,body.v4bagopen #v4rcats .v4px{--fill:rgba(24,21,30,.55);--ol:rgba(8,7,11,.5)}
body.v4bagopen #v4rgrid .v4cell.can,body.v4bagopen #v4rcats .v4px.on{--ol:#3c6440} body.v4bagopen #v4rgrid .v4cell.sel,body.v4bagopen #v4rcats .big .v4px.on{--ol:#9a7c40}
body.v4bagopen #inv .phead h3{display:none}
body.v4bagopen #inv #stash{width:auto}
body.v4bagopen #inv #stash > .label,body.v4bagopen #inv #stash > .hint,body.v4bagopen #inv .v3hint,body.v4bagopen #inv #invtools{display:none !important}
body.v4bagopen #inv #invgrid .v2hb,body.v4bagopen #inv #invgrid .v2sep{display:none}
body.v4bagopen #inv #invgrid > .slot.v4hot{display:none}
body.v4bagopen #inv #craft{width:330px;overflow:auto}
body.v4bagopen #inv #statsbox{width:auto;max-width:420px;display:flex;flex-direction:column;gap:8px}
body.v4bagopen #inv #statsbox > div:not(.v3equip):not(.v4sets){display:none}
body.v4bagopen #v3mini,body.v4bagopen #v3minibtn{visibility:hidden}
body.v4bagopen #hotbar{z-index:31;pointer-events:auto}
body.v4bagopen #statsbox{width:240px !important}
body.v4bagopen #statsbox .v3equip{flex-direction:column;align-items:flex-start;gap:6px;background:none;border:0;padding:0}
body.v4bagopen #statsbox .v3equip > b{display:none}
body.v4bagopen #statsbox .v3equip .grp{flex-wrap:wrap}
body.v4bagopen #statsbox .v3equip .grp span.lbl{width:100%}
body.v4bagopen #statsbox .v4sets{background:none;padding:0}
`;
  document.head.append(css);

  // everything that sits over the screen gets the pixel frame (from v4craft)
  const frame = (n) => { if (n && !n.classList.contains('v4px')) n.classList.add('v4px'); };

  function layout() {
    if (U.open !== 'inv') return;
    const bars = $('#bars'), top0 = bars ? Math.round(bars.getBoundingClientRect().bottom) + 8 : 12;
    const head = $('#inv .phead'), stash = $('#stash'), craft = $('#craft'), stats = $('#statsbox'), hb = $('#hotbar');
    if (stats && stash && stash.contains(stats)) $('#inv > .panel').append(stats); // a clipped frame would hide it
    if (head && stash && head.parentNode !== stash) stash.prepend(head);
    [stash, craft, stats].forEach(frame);
    if (stash) { stash.style.left = '12px'; stash.style.top = top0 + 'px'; }
    const sBot = stash ? stash.getBoundingClientRect().bottom : hBot;
    const floor = hb ? hb.getBoundingClientRect().top - 8 : window.innerHeight - 12;
    if (craft) { craft.style.left = '12px'; craft.style.top = (sBot + 6) + 'px'; const cm = Math.max(160, floor - sBot - 12); craft.style.maxHeight = cm + 'px'; const rl = $('#rlist'), det = $('#v4rdet'), cats = $('#v4rcats'), cf = $('#cfilter');
      if (rl) rl.style.maxHeight = Math.max(88, cm - 40 - (det ? det.offsetHeight + 8 : 0) - (cats ? cats.offsetHeight + 8 : 0) - (cf ? cf.offsetHeight : 0)) + 'px'; }
    if (stats) { const tr = $('#topright') || $('#ui'); const rp = $('#rupees') || [...document.querySelectorAll('#hud *')].find((n) => /rupees/.test(n.textContent) && n.children.length < 3); const t = rp ? Math.round(rp.getBoundingClientRect().bottom) + 8 : 90; stats.style.right = '12px'; stats.style.top = t + 'px'; stats.style.maxHeight = (floor - t) + 'px'; stats.style.overflow = 'auto'; }
  }

  // the hotbar row of the bag is hidden; mark those slots so CSS can hide them
  const baseInv = U.renderInv;
  U.renderInv = function () {
    const r = baseInv.apply(this, arguments);
    try {
      const slots = Array.from(document.querySelectorAll('#invgrid > .slot'));
      slots.forEach((s, i) => s.classList.toggle('v4hot', i < 10));
      requestAnimationFrame(layout);
    } catch (e) { /* plain bag */ }
    return r;
  };
  const baseCraft = U.renderCraft;
  U.renderCraft = function () { const r = baseCraft.apply(this, arguments); requestAnimationFrame(layout); return r; };

  const baseOpen = U.openModal, baseClose = U.closeModal;
  U.openModal = function (id) { document.body.classList.toggle('v4bagopen', id === 'inv'); const r = baseOpen.apply(this, arguments); if (id === 'inv') requestAnimationFrame(layout); return r; };
  U.closeModal = function () { document.body.classList.remove('v4bagopen'); return baseClose.apply(this, arguments); };
  window.addEventListener('resize', layout);

  // hotbar slots at the bottom act like the bag's hotbar row while the bag is open
  const hotbar = () => $('#hotbar');
  document.addEventListener('mousedown', (e) => {
    if (U.open !== 'inv') return; const hb = hotbar(); if (!hb || !hb.contains(e.target)) return;
    const hs = Array.from(hb.querySelectorAll('.slot')), slot = e.target.closest('.slot'), i = hs.indexOf(slot); if (i < 0) return;
    const twin = document.querySelectorAll('#invgrid > .slot')[i]; if (!twin) return;
    e.preventDefault(); e.stopImmediatePropagation();
    twin.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, button: e.button, buttons: e.buttons, shiftKey: e.shiftKey, ctrlKey: e.ctrlKey, altKey: e.altKey, clientX: e.clientX, clientY: e.clientY }));
  }, true);
  document.addEventListener('mouseover', (e) => {
    if (U.open !== 'inv') return; const hb = hotbar(); if (!hb || !hb.contains(e.target)) return;
    const hs = Array.from(hb.querySelectorAll('.slot')), slot = e.target.closest('.slot'), i = hs.indexOf(slot); if (i < 0 || (e.relatedTarget && slot.contains(e.relatedTarget))) return;
    const it = P.inv[i]; if (it && RW.ITEMS[it.id]) { U.tipFor(RW.ITEMS[it.id]); $('#tooltip').classList.remove('hidden-ui'); }
  });
  document.addEventListener('mouseout', (e) => { if (U.open !== 'inv') return; const hb = hotbar(); if (hb && hb.contains(e.target) && !(e.relatedTarget && hb.contains(e.relatedTarget))) $('#tooltip').classList.add('hidden-ui'); });

  // your stats show when you point at your character while the bag is open
  let overMe = false;
  document.addEventListener('mousemove', () => {
    if (U.open !== 'inv' || !RW.mouseWorld) { if (overMe) { overMe = false; $('#tooltip').classList.add('hidden-ui'); } return; }
    const m = RW.mouseWorld(), pad = 6, on = m.x >= P.x - pad && m.x <= P.x + P.w + pad && m.y >= P.y - pad && m.y <= P.y + P.h + pad;
    const tgt = document.elementFromPoint(RW.input.mouse.x, RW.input.mouse.y), onCanvas = tgt && tgt.tagName === 'CANVAS' && !tgt.closest('#inv,#hud > div');
    if (on && onCanvas) { if (!overMe) { overMe = true; const t = $('#tooltip'); t.innerHTML = ''; t.append(el('b', null, P.name || 'You'));
        document.querySelectorAll('#statsbox > div:not(.v3equip):not(.v4sets)').forEach((d) => { const i = el('i', 'v4stat'); i.textContent = d.textContent.replace(/\s+/g, ' ').trim(); i.style.fontStyle = 'normal'; const c = d.style.getPropertyValue('--c'); if (c) i.style.color = c; t.append(i); });
        const ex = el('i', 'v4stat'); ex.style.fontStyle = 'normal'; ex.textContent = 'Health ' + Math.ceil(P.hp) + ' / ' + P.maxHp() + (P.maxStamina ? ' · Stamina ' + P.maxStamina() : '') + ' · Armour ' + (P.defense ? P.defense() : 0);
        t.insertBefore(ex, t.children[1] || null);
        t.classList.remove('hidden-ui'); } }
    else if (overMe) { overMe = false; $('#tooltip').classList.add('hidden-ui'); }
  });

  // click the world while holding something from the bag: throw it on the ground (like Terraria)
  document.addEventListener('mousedown', (e) => {
    if (U.open !== 'inv' || !U.cursor || e.target.tagName !== 'CANVAS' || e.target.closest('#inv,#hud')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const c = U.cursor; U.cursor = null; $('#held').classList.add('hidden-ui');
    if (P.throwItem) P.throwItem(c.id, c.n); else P.add(c.id, c.n);
    RW.audio && RW.audio.sfx('ui'); U.dirty && U.dirty(); RW.game && RW.game.saveSoon && RW.game.saveSoon(); U.renderInv();
  }, true);

  RW.v4menus = { layout };
})(window.RW);

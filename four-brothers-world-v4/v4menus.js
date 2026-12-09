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
body.v4bagopen #inv .phead,body.v4bagopen #inv #stash,body.v4bagopen #inv #craft,body.v4bagopen #inv #statsbox{position:fixed;pointer-events:auto;box-sizing:border-box;
  --fill:rgba(22,19,27,.93);padding:10px 12px}
body.v4bagopen #inv .phead{padding:6px 10px;display:flex;align-items:center;gap:8px;margin:0}
body.v4bagopen #inv .phead h3{display:none}
body.v4bagopen #inv #stash{width:auto}
body.v4bagopen #inv #stash > .label,body.v4bagopen #inv #stash > .hint,body.v4bagopen #inv .v3hint,body.v4bagopen #inv #invtools{display:none !important}
body.v4bagopen #inv #invgrid .v2hb,body.v4bagopen #inv #invgrid .v2sep{display:none}
body.v4bagopen #inv #invgrid > .slot.v4hot{display:none}
body.v4bagopen #inv #craft{width:330px;overflow:auto}
body.v4bagopen #inv #statsbox{width:auto;max-width:420px;display:flex;flex-direction:column;gap:8px}
body.v4bagopen #inv #statsbox > div:not(.v3equip):not(.v4sets){display:none}
body.v4bagopen #inv #statsbox.v4showstats > div{display:block !important}
body.v4bagopen #v3mini,body.v4bagopen #v3minibtn{visibility:hidden}
body.v4bagopen #hotbar{z-index:31;pointer-events:auto}
#v4statsbtn{font-size:12px;align-self:flex-start}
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
    [head, stash, craft, stats].forEach(frame);
    if (head) { head.style.left = '12px'; head.style.top = top0 + 'px'; }
    const hBot = head ? head.getBoundingClientRect().bottom : top0;
    if (stash) { stash.style.left = '12px'; stash.style.top = (hBot + 6) + 'px'; }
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
      const st = $('#statsbox');
      if (st && !st.querySelector('#v4statsbtn')) { const b = el('button', 'btn small', st.classList.contains('v4showstats') ? 'Hide stats' : 'Stats'); b.id = 'v4statsbtn'; b.type = 'button';
        b.onclick = () => { st.classList.toggle('v4showstats'); b.textContent = st.classList.contains('v4showstats') ? 'Hide stats' : 'Stats'; RW.audio && RW.audio.sfx('ui'); layout(); }; st.append(b); }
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

  RW.v4menus = { layout };
})(window.RW);

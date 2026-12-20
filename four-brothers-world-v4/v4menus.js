// © 2026 Isaac Flake. All Rights Reserved.
// v4menus (Caleb 2026-12-08, to-do list batch 2c: menus)
//  * The bag like Terraria: no window over the game. The bag sits top-left (under the health bars), crafting under it,
//    armour, trinkets, gear sets and stats top-right; the middle of the screen stays clear and isn't dimmed.
//    You can walk and mine with it open. The hotbar stays at the bottom: click its slots to move things in and out.
//  * Tooltips compare with what you wear or hold: green +n / red -n for armour, damage and swing speed.
//  * Esc menu: Resume, Settings, Controls, Full screen, Sound, Save & quit, then your stats (world, time played, depth,
//    deepest, deaths; no bosses). The top buttons moved into it; only the rupees stay on screen. Pauses in solo.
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
body.v4bagopen #invgrid{grid-template-columns:repeat(10,30px) !important;gap:1px !important}
body.v4bagopen #inv .slot{width:30px !important;height:30px !important;background:rgba(14,12,19,.45) !important;border-color:rgba(70,64,82,.5) !important;box-shadow:inset 0 2px 0 rgba(0,0,0,.35) !important}
body.v4bagopen #inv .slot canvas{width:24px !important;height:24px !important}
body.v4bagopen #inv .slot .n{font-size:11px}
body.v4bagopen #statsbox .slot{width:30px !important;height:30px !important}
body.v4bagopen #v4rgrid .v4cell{--fill:rgba(24,21,30,.55);--ol:rgba(8,7,11,.5)}
body.v4bagopen #v4rdet,body.v4bagopen #v4rcats .v4px{--fill:rgba(24,21,30,.55);--ol:rgba(8,7,11,.5)}
body.v4bagopen #v4rgrid .v4cell.can,body.v4bagopen #v4rcats .v4px.on{--ol:#3c6440} body.v4bagopen #v4rgrid .v4cell.sel,body.v4bagopen #v4rcats .big .v4px.on{--ol:#9a7c40}
body.v4bagopen #inv .phead h3{display:none}
body.v4bagopen #inv #stash{width:auto}
body.v4bagopen #inv #stash > .label,body.v4bagopen #inv #stash > .hint,body.v4bagopen #inv .v3hint,body.v4bagopen #inv #invtools{display:none !important}
body.v4bagopen #inv #invgrid .v2hb,body.v4bagopen #inv #invgrid .v2sep{display:none}
/* (this site, Caleb 2026-12-19) the hotbar sits in the bag as its top row while the bag is open, and every slot (bag and hotbar) is the same size */
body.v4bagopen #inv #invgrid > .slot.v4hot{border-color:rgba(176,136,58,.75) !important;margin-bottom:7px}
body.v4bagopen #inv #invgrid > .slot.v4hot.sel{border-color:#d8b060 !important;box-shadow:0 0 0 2px #d8b060,inset 0 2px 0 rgba(0,0,0,.35) !important}
body.v4bagopen #inv #invgrid > .slot.v4hot .k{display:block;position:absolute;left:2px;top:0;font-size:10px;color:#ffd98a;pointer-events:none}
body.v4bagopen #hotbar{visibility:hidden !important}
body.v4bagopen #invgrid{grid-template-columns:repeat(10,36px) !important}
body.v4bagopen #inv .slot,body.v4bagopen #statsbox .slot{width:36px !important;height:36px !important;box-sizing:border-box}
body.v4bagopen #inv .slot canvas{width:28px !important;height:28px !important}
#hotbar .slot{width:36px !important;height:36px !important;box-sizing:border-box}
#hotbar .slot canvas{width:28px !important;height:28px !important}
body.v4bagopen #statsbox .v4setlbl{font-size:11px;color:#c8b898;margin-right:2px}
/* (Caleb 2026-12-19) armour slots bigger, each labelled underneath */
body.v4bagopen #statsbox .v3equip .slot.armorslot{width:42px !important;height:42px !important;margin-bottom:13px}
body.v4bagopen #statsbox .v3equip .slot.armorslot canvas{width:34px !important;height:34px !important}
body.v4bagopen #statsbox .v3equip .grp{position:relative}
body.v4bagopen #statsbox .v4lab{position:absolute;font-size:10px;color:#a89c88;white-space:nowrap;pointer-events:none;transform:translateX(-50%)}
#statsbox .v4lab{display:none} body.v4bagopen #statsbox .v4lab{display:block}
/* (Caleb 2026-12-19) ammo sits right beside the hotbar row */
body.v4bagopen #v4ammobox{position:fixed;margin:0 !important;z-index:32;padding:2px 10px 8px;background:rgba(16,14,20,.52);box-shadow:0 0 0 2px rgba(8,7,11,.55);clip-path:inset(0 -2px -2px -2px);box-sizing:border-box}
body.v4bagopen #inv #statsbox{background:rgba(16,14,20,.52) !important;box-shadow:0 0 0 2px rgba(8,7,11,.55) !important}   /* (Caleb) the same dark frame as the bag, armour and ammo as one box */
body.v4bagopen #inv #craft{width:286px;overflow:auto;--fill:rgba(16,14,20,.32) !important;--ol:rgba(8,7,11,.35) !important}
/* crafting a bit smaller and more see-through (Caleb 2026-12-12) */
body.v4bagopen #v4rgrid{grid-template-columns:repeat(auto-fill,36px) !important;gap:4px 3px !important}
body.v4bagopen #v4rgrid .v4cell{width:33px !important;height:33px !important;--fill:rgba(24,21,30,.35) !important}
body.v4bagopen #v4rgrid .v4cell canvas{width:26px !important;height:26px !important}
body.v4bagopen #v4rcats .big button{width:32px !important;height:28px !important;--fill:rgba(24,21,30,.35) !important}
body.v4bagopen #v4rcats .big button canvas{width:18px !important;height:18px !important}
body.v4bagopen #v4rcats .sub button{font-size:11px !important;padding:2px 7px !important;--fill:rgba(24,21,30,.35) !important}
body.v4bagopen #v4rdet{--fill:rgba(24,21,30,.35) !important;padding:5px 7px !important}
body.v4bagopen #v4rdet .nm{font-size:14px !important} body.v4bagopen #v4rdet .chip2{font-size:12px !important}
body.v4bagopen #v4rdet .v4b button{font-size:12px;padding:1px 7px !important}
body.v4bagopen #cfilter input{font-size:12px !important;width:96px !important}
body.v4bagopen #inv #statsbox{width:auto;max-width:420px;display:flex;flex-direction:column;gap:8px}
body.v4bagopen #inv #statsbox > div:not(.v3equip):not(.v4sets):not(.v4setline){display:none}
body.v4bagopen #v3mini,body.v4bagopen #v3minibtn,body.v4bagopen #v4depth{visibility:hidden}
body.v4bagopen #hotbar{z-index:31;pointer-events:auto}
/* armour row and trinket row under the bag, not in perfect lines: each slot a little off, like stones (Caleb 2026-12-12) */
body.v4bagopen #inv #statsbox{width:auto !important;max-width:none;padding:6px 10px 8px !important;gap:4px}
body.v4bagopen #statsbox .v3equip{flex-direction:column;align-items:flex-start;gap:6px;background:none;border:0;padding:0}
body.v4bagopen #statsbox .v3equip > b{display:none}
body.v4bagopen #statsbox .v3equip .grp{flex-direction:row;flex-wrap:nowrap;gap:3px;align-items:flex-start}
body.v4bagopen #statsbox .v3equip .grp:nth-of-type(2){margin-left:14px}
body.v4bagopen #statsbox .v3equip .grp span.lbl{display:none}
body.v4bagopen #statsbox .v3equip .slot{translate:var(--jx,0) var(--jy,0);width:30px !important;height:30px !important;min-width:0 !important;min-height:0 !important;padding:0 !important}
body.v4bagopen #statsbox .v3equip .slot canvas{width:22px !important;height:22px !important}
body.v4bagopen #statsbox .v3equip .grp{background:none !important;border:0 !important;padding:0 !important;box-shadow:none !important}
body.v4bagopen #statsbox .v3equip .slot .k{display:none}
body.v4bagopen #inv #statsbox{background:none !important;clip-path:none !important;--ol:transparent;--fill:transparent}
body.v4bagopen #inv #statsbox::before{display:none}
body.v4bagopen #statsbox .v3equip .slot.v4hide{display:none}
body.v4bagopen #inv .phead .v4sets{flex-direction:row;gap:2px;background:none;padding:0;margin-right:auto;font-size:10px}
body.v4bagopen #inv .phead .v4sets > :not(button):not(.v4setlbl){display:none}
body.v4bagopen #inv .phead .v4sets{align-items:center}
body.v4bagopen #inv .phead .v4sets button{padding:0 5px;font-size:11px;height:22px}
body.v4bagopen #statsbox .v3equip .label,body.v4bagopen #statsbox .v3equip .chip,body.v4bagopen #statsbox details{display:none}
body.v4bagopen #statsbox .v4sets{background:none;padding:0 0 0 6px;flex-direction:column;gap:1px;font-size:9px;text-align:center;align-self:center}
body.v4bagopen #statsbox .v4sets button{padding:0 4px;font-size:10px}
body.v4bagopen #inv .v4setline{position:fixed;width:180px;padding:5px 9px;background:rgba(16,14,20,.78);font-size:12px;color:#e8c870;pointer-events:none}
/* the bag's top row: pixel stone search box and buttons with pixel icons (Caleb 2026-12-12: 'look nicer') */
body.v4bagopen #inv .phead .v4bar{gap:4px;margin-right:4px}
body.v4bagopen #inv .phead input{width:104px !important;height:24px;box-sizing:border-box;font-size:13px;padding:2px 6px 2px 22px !important;border:0 !important;color:#e8dcc4;
  background:#0c0a10 url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%209%209%27%20shape-rendering%3D%27crispEdges%27%3E%3Crect%20x%3D%272%27%20y%3D%270%27%20width%3D%273%27%20height%3D%271%27%20fill%3D%27%238a8078%27/%3E%3Crect%20x%3D%271%27%20y%3D%271%27%20width%3D%271%27%20height%3D%271%27%20fill%3D%27%238a8078%27/%3E%3Crect%20x%3D%275%27%20y%3D%271%27%20width%3D%271%27%20height%3D%271%27%20fill%3D%27%238a8078%27/%3E%3Crect%20x%3D%270%27%20y%3D%272%27%20width%3D%271%27%20height%3D%273%27%20fill%3D%27%238a8078%27/%3E%3Crect%20x%3D%276%27%20y%3D%272%27%20width%3D%271%27%20height%3D%273%27%20fill%3D%27%238a8078%27/%3E%3Crect%20x%3D%271%27%20y%3D%275%27%20width%3D%271%27%20height%3D%271%27%20fill%3D%27%238a8078%27/%3E%3Crect%20x%3D%275%27%20y%3D%275%27%20width%3D%271%27%20height%3D%271%27%20fill%3D%27%238a8078%27/%3E%3Crect%20x%3D%272%27%20y%3D%276%27%20width%3D%273%27%20height%3D%271%27%20fill%3D%27%238a8078%27/%3E%3Crect%20x%3D%276%27%20y%3D%276%27%20width%3D%271%27%20height%3D%271%27%20fill%3D%27%238a8078%27/%3E%3Crect%20x%3D%277%27%20y%3D%277%27%20width%3D%271%27%20height%3D%271%27%20fill%3D%27%238a8078%27/%3E%3Crect%20x%3D%278%27%20y%3D%278%27%20width%3D%271%27%20height%3D%271%27%20fill%3D%27%238a8078%27/%3E%3C/svg%3E") no-repeat 6px 50%/11px 11px !important;box-shadow:inset 0 2px 0 rgba(0,0,0,.6),inset 0 0 0 2px #2e2836;clip-path:polygon(0 4px,2px 4px,2px 2px,4px 2px,4px 0,calc(100% - 4px) 0,calc(100% - 4px) 2px,calc(100% - 2px) 2px,calc(100% - 2px) 4px,100% 4px,100% calc(100% - 4px),calc(100% - 2px) calc(100% - 4px),calc(100% - 2px) calc(100% - 2px),calc(100% - 4px) calc(100% - 2px),calc(100% - 4px) 100%,4px 100%,4px calc(100% - 2px),2px calc(100% - 2px),2px calc(100% - 4px),0 calc(100% - 4px))}
body.v4bagopen #inv .phead input::placeholder{color:#6a6070}
body.v4bagopen #inv .phead input:focus{outline:none;box-shadow:inset 0 2px 0 rgba(0,0,0,.6),inset 0 0 0 2px #9a7c40}
body.v4bagopen #inv .phead .btn.v4ico,body.v4bagopen #inv .phead .v4bar .slot{width:24px !important;height:24px !important;padding:0 !important;border:0 !important;font-size:0 !important;color:transparent;
  background:#221e28 no-repeat center/13px 13px !important;box-shadow:inset 0 2px 0 rgba(255,255,255,.08),inset 0 -2px 0 rgba(0,0,0,.5) !important;clip-path:polygon(0 4px,2px 4px,2px 2px,4px 2px,4px 0,calc(100% - 4px) 0,calc(100% - 4px) 2px,calc(100% - 2px) 2px,calc(100% - 2px) 4px,100% 4px,100% calc(100% - 4px),calc(100% - 2px) calc(100% - 4px),calc(100% - 2px) calc(100% - 2px),calc(100% - 4px) calc(100% - 2px),calc(100% - 4px) 100%,4px 100%,4px calc(100% - 2px),2px calc(100% - 2px),2px calc(100% - 4px),0 calc(100% - 4px));cursor:pointer}
body.v4bagopen #inv .phead .btn.v4ico:hover,body.v4bagopen #inv .phead .v4bar .slot:hover{background-color:#302a36 !important;box-shadow:inset 0 2px 0 rgba(255,255,255,.1),inset 0 -2px 0 rgba(0,0,0,.5),inset 0 0 0 2px #9a7c40 !important}
body.v4bagopen #inv .phead .btn.v4ico[data-v4ico=sort]{background-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%209%209%27%20shape-rendering%3D%27crispEdges%27%3E%3Crect%20x%3D%272%27%20y%3D%270%27%20width%3D%271%27%20height%3D%271%27%20fill%3D%27%23e8dcc4%27/%3E%3Crect%20x%3D%271%27%20y%3D%271%27%20width%3D%273%27%20height%3D%271%27%20fill%3D%27%23e8dcc4%27/%3E%3Crect%20x%3D%272%27%20y%3D%272%27%20width%3D%271%27%20height%3D%275%27%20fill%3D%27%23e8dcc4%27/%3E%3Crect%20x%3D%276%27%20y%3D%272%27%20width%3D%271%27%20height%3D%275%27%20fill%3D%27%23e8dcc4%27/%3E%3Crect%20x%3D%275%27%20y%3D%277%27%20width%3D%273%27%20height%3D%271%27%20fill%3D%27%23e8dcc4%27/%3E%3Crect%20x%3D%276%27%20y%3D%278%27%20width%3D%271%27%20height%3D%271%27%20fill%3D%27%23e8dcc4%27/%3E%3C/svg%3E") !important}
body.v4bagopen #inv .phead .btn.v4ico[data-v4ico=qs]{background-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%209%209%27%20shape-rendering%3D%27crispEdges%27%3E%3Crect%20x%3D%274%27%20y%3D%270%27%20width%3D%271%27%20height%3D%274%27%20fill%3D%27%23e8dcc4%27/%3E%3Crect%20x%3D%272%27%20y%3D%273%27%20width%3D%275%27%20height%3D%271%27%20fill%3D%27%23e8dcc4%27/%3E%3Crect%20x%3D%273%27%20y%3D%274%27%20width%3D%273%27%20height%3D%271%27%20fill%3D%27%23e8dcc4%27/%3E%3Crect%20x%3D%274%27%20y%3D%275%27%20width%3D%271%27%20height%3D%271%27%20fill%3D%27%23e8dcc4%27/%3E%3Crect%20x%3D%270%27%20y%3D%276%27%20width%3D%271%27%20height%3D%273%27%20fill%3D%27%23e8dcc4%27/%3E%3Crect%20x%3D%278%27%20y%3D%276%27%20width%3D%271%27%20height%3D%273%27%20fill%3D%27%23e8dcc4%27/%3E%3Crect%20x%3D%270%27%20y%3D%278%27%20width%3D%279%27%20height%3D%271%27%20fill%3D%27%23e8dcc4%27/%3E%3C/svg%3E") !important}
body.v4bagopen #inv .phead .btn.v4ico[data-v4ico=close]{background-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%209%209%27%20shape-rendering%3D%27crispEdges%27%3E%3Crect%20x%3D%271%27%20y%3D%271%27%20width%3D%271%27%20height%3D%271%27%20fill%3D%27%23e8dcc4%27/%3E%3Crect%20x%3D%272%27%20y%3D%272%27%20width%3D%271%27%20height%3D%271%27%20fill%3D%27%23e8dcc4%27/%3E%3Crect%20x%3D%273%27%20y%3D%273%27%20width%3D%271%27%20height%3D%271%27%20fill%3D%27%23e8dcc4%27/%3E%3Crect%20x%3D%274%27%20y%3D%274%27%20width%3D%271%27%20height%3D%271%27%20fill%3D%27%23e8dcc4%27/%3E%3Crect%20x%3D%275%27%20y%3D%275%27%20width%3D%271%27%20height%3D%271%27%20fill%3D%27%23e8dcc4%27/%3E%3Crect%20x%3D%276%27%20y%3D%276%27%20width%3D%271%27%20height%3D%271%27%20fill%3D%27%23e8dcc4%27/%3E%3Crect%20x%3D%277%27%20y%3D%277%27%20width%3D%271%27%20height%3D%271%27%20fill%3D%27%23e8dcc4%27/%3E%3Crect%20x%3D%277%27%20y%3D%271%27%20width%3D%271%27%20height%3D%271%27%20fill%3D%27%23e8dcc4%27/%3E%3Crect%20x%3D%276%27%20y%3D%272%27%20width%3D%271%27%20height%3D%271%27%20fill%3D%27%23e8dcc4%27/%3E%3Crect%20x%3D%275%27%20y%3D%273%27%20width%3D%271%27%20height%3D%271%27%20fill%3D%27%23e8dcc4%27/%3E%3Crect%20x%3D%273%27%20y%3D%275%27%20width%3D%271%27%20height%3D%271%27%20fill%3D%27%23e8dcc4%27/%3E%3Crect%20x%3D%272%27%20y%3D%276%27%20width%3D%271%27%20height%3D%271%27%20fill%3D%27%23e8dcc4%27/%3E%3Crect%20x%3D%271%27%20y%3D%277%27%20width%3D%271%27%20height%3D%271%27%20fill%3D%27%23e8dcc4%27/%3E%3C/svg%3E") !important}
body.v4bagopen #inv .phead .v4bar .slot::after{background-size:13px !important}
`;
  document.head.append(css);

  // everything that sits over the screen gets the pixel frame (from v4craft)
  const frame = (n) => { if (n && !n.classList.contains('v4px')) n.classList.add('v4px'); };

  const isBlank = (c) => { try { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i]) return false; return true; } catch (e) { return true; } };
  function layout() {
    if (U.open !== 'inv') return;
    const Z = RW.v4uiZ || 1, R = (n) => { const r = n.getBoundingClientRect(); return { top: r.top / Z, bottom: r.bottom / Z }; }; // the screen is drawn at UI size Z
    const tops = ['#bars', '#v2coins'].map((q) => $(q)).filter((n) => n && n.offsetParent).map((n) => R(n).bottom), top0 = Math.round(Math.max(4, ...tops)) + 8;
    const head = $('#inv .phead'), stash = $('#stash'), craft = $('#craft'), stats = $('#statsbox'), hb = $('#hotbar');
    if (stats && stash && stash.contains(stats)) $('#inv > .panel').append(stats); // a clipped frame would hide it
    if (head && stash && head.parentNode !== stash) stash.prepend(head);
    [stash, craft, stats].forEach(frame);   // (Caleb 2026-12-19) the armour column gets the same frame as the bag
    if (stash) { stash.style.left = '12px'; stash.style.top = top0 + 'px'; }
    const sBot = stash ? R(stash).bottom : top0;
    const gemTop = ['#v4corner', '#v4crys', '#v4mana'].map((q) => $(q)).filter((n) => n && n.style.display !== 'none').map((n) => R(n).top);
    const floor = Math.min(hb ? R(hb).top - 8 : window.innerHeight / Z - 12, ...gemTop.map((v) => v - 8));
    let below = sBot;
    const sRight = stash ? Math.round(stash.getBoundingClientRect().right / Z) : 380;   // (Caleb 2026-12-19: move all of it) armour and ammo in a column right of the bag
    if (stats && stash) { stats.style.right = 'auto'; stats.style.left = (sRight + 8) + 'px'; stats.style.top = top0 + 'px'; stats.style.maxHeight = 'none'; stats.style.overflow = 'visible';
      // gear sets at the end of the armour row; every slot nudged a little so the rows aren't perfect lines
      const sets = stats.querySelector('.v4sets'); if (sets && head) head.insertBefore(sets, head.firstChild); // gear sets in the bag's top row
      // empty trinket slots only show once you own a trinket (Caleb 2026-12-12: less clutter)
      const hasTrinket = P.inv.some((it) => it && RW.ITEMS[it.id] && RW.ITEMS[it.id].kind === 'armor' && /^trinket/.test(RW.ITEMS[it.id].slot || ''));
      const grps = stats.querySelectorAll('.v3equip .grp'); if (grps[1]) grps[1].querySelectorAll('.slot').forEach((sl) => sl.classList.toggle('v4hide', !hasTrinket && !sl.querySelector('canvas[data-id]') && !sl.title.match(/click to take off/i) && !(sl.querySelector('canvas') && !isBlank(sl.querySelector('canvas')))));
      stats.querySelectorAll('.v3equip .slot').forEach((sl, i) => { const h = Math.sin(i * 12.9898 + 3.1) * 43758.5, f = h - Math.floor(h), f2 = (h * 7.3) - Math.floor(h * 7.3);
        sl.style.setProperty('--jx', Math.round((f - 0.5) * 4) + 'px'); sl.style.setProperty('--jy', Math.round((f2 - 0.5) * 6) + 'px'); });
      below = sBot;   // the crafting goes straight under the bag now
      const sl = document.querySelector('#statsbox .v4setline') || document.querySelector('#inv > .panel > .v4setline'); if (sl) { if (sl.parentNode !== $('#inv > .panel')) $('#inv > .panel').append(sl); const tr2 = R(stats); sl.style.left = Math.round(stats.getBoundingClientRect().right / Z + 4) + 'px'; sl.style.top = Math.round(tr2.top) + 'px'; } }
    try { const LAB = [[/head/i, 'Head'], [/body/i, 'Body'], [/legs/i, 'Legs'], [/boots/i, 'Boots'], [/trinket/i, 'Trinket']];
      document.querySelectorAll('#statsbox .v4lab').forEach((x) => x.remove());
      document.querySelectorAll('#statsbox .v3equip .slot.armorslot').forEach((sl) => { const m = LAB.find(([re]) => re.test(sl.title || '')); if (!m || sl.classList.contains('v4hide') || !sl.offsetParent) return;
        const lb = document.createElement('span'); lb.className = 'v4lab'; lb.textContent = m[1]; lb.style.left = (sl.offsetLeft + sl.offsetWidth / 2) + 'px'; lb.style.top = (sl.offsetTop + sl.offsetHeight + 1) + 'px'; sl.parentNode.append(lb); });
      const ab = $('#v4ammobox'), hot = document.querySelectorAll('#invgrid > .slot.v4hot'); if (ab && hot.length) { const pn = $('#inv > .panel'); if (pn && ab.parentNode !== pn) pn.append(ab);   // out of the bag's frame, which would cut it off
        const st = $('#statsbox'), sr = st ? st.getBoundingClientRect() : null; ab.style.left = (sRight + 8) + 'px'; ab.style.top = Math.round(sr ? sr.bottom / Z : top0) + 'px'; ab.style.width = 'auto'; st.style.setProperty('background', 'rgba(16,14,20,.52)', 'important'); const aw = ab.getBoundingClientRect().width / Z; if (sr && sr.width / Z < aw) st.style.minWidth = Math.round(aw) + 'px'; ab.style.width = Math.round(Math.max(aw, st.getBoundingClientRect().width / Z)) + 'px'; ab.style.flexWrap = 'wrap'; ab.style.maxWidth = '280px'; if (ab.firstElementChild) ab.firstElementChild.style.flexBasis = '100%'; /* under the armour, right of the bag */ } } catch (e) { /* only placing */ }
    if (craft) { craft.style.left = '12px'; craft.style.top = (below + 6) + 'px'; const cm = Math.max(90, floor - below - 12); craft.style.maxHeight = cm + 'px'; const rl = $('#rlist'), det = $('#v4rdet'), cats = $('#v4rcats'), cf = $('#cfilter');
      if (rl) rl.style.maxHeight = Math.max(88, cm - 40 - (det ? det.offsetHeight + 8 : 0) - (cats ? cats.offsetHeight + 8 : 0) - (cf ? cf.offsetHeight : 0)) + 'px'; }
  }

  // the hotbar row of the bag is hidden; mark those slots so CSS can hide them
  const baseInv = U.renderInv;
  U.renderInv = function () {
    const r = baseInv.apply(this, arguments);
    try {
      const slots = Array.from(document.querySelectorAll('#invgrid > .slot'));
      slots.forEach((s, i) => s.classList.toggle('v4hot', i < 10));
      // icon-only buttons in the bag's top row (their names show when you point at them)
      document.querySelectorAll('#inv .phead .btn').forEach((b) => { if (b.dataset.v4ico) return; const t = b.textContent.trim(), m = { 'Sort (R)': ['sort', 'Sort (R)'], 'Quick-stack (Q)': ['qs', 'Quick-stack into nearby chests (Q)'], 'Close (E)': ['close', 'Close (E)'] }[t];
        if (m) { b.dataset.v4ico = m[0]; b.title = m[1]; b.classList.add('v4ico'); } });
      requestAnimationFrame(layout);
    } catch (e) { /* plain bag */ }
    return r;
  };
  const baseCraft = U.renderCraft;
  U.renderCraft = function () { const r = baseCraft.apply(this, arguments); requestAnimationFrame(layout); return r; };

  const baseOpen = U.openModal, baseClose = U.closeModal;
  U.openModal = function (id) { document.body.classList.toggle('v4bagopen', id === 'inv'); const r = baseOpen.apply(this, arguments); if (id === 'inv') requestAnimationFrame(layout); return r; };
  U.closeModal = function () { document.body.classList.remove('v4bagopen'); return baseClose.apply(this, arguments); };
  // (Caleb 2026-12-20: clicking X on the bag made the hotbar disappear) the X button calls the game's first close, not this one,
  // so whenever the bag isn't open the bag-open look is taken off (and the hotbar shows again)
  setInterval(() => { if (U.open !== 'inv' && document.body.classList.contains('v4bagopen')) document.body.classList.remove('v4bagopen'); }, 150);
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

  // ---------------- tooltips: compare with what you wear or hold ----------------
  { const css3 = el('style'); css3.textContent = '#tooltip .v4cmp{font-style:normal;color:#a89c90} #tooltip .v4cmp .up{color:#7ee08a} #tooltip .v4cmp .dn{color:#f07a6a}'; document.head.append(css3); }
  const baseTip = U.tipFor;
  U.tipFor = function (it) {
    const r = baseTip.apply(this, arguments);
    try {
      if (!it) return r; const t = $('#tooltip'); let other = null;
      if (it.kind === 'armor' && (it.slot === 'head' || it.slot === 'body')) other = P.armor && P.armor[it.slot] ? RW.ITEMS[P.armor[it.slot]] : null;
      else if (it.dmg || (it.power || 0) > 1) { const h = P.inv[P.sel]; other = h && RW.ITEMS[h.id] && (RW.ITEMS[h.id].dmg || RW.ITEMS[h.id].power) ? RW.ITEMS[h.id] : null; }
      else return r;
      if (other === it) { t.append(el('i', 'v4cmp', it.kind === 'armor' ? 'You are wearing this.' : 'You are holding this.')); return r; }
      const parts = [];
      const add = (label, a, b, more = 1, dec = 0) => { const d = (a || 0) - (b || 0); if (Math.abs(d) < 1e-6) return; const sp = el('span', d * more > 0 ? 'up' : 'dn', (d > 0 ? '+' : '') + d.toFixed(dec)); parts.push([label, sp]); };
      if (it.kind === 'armor') add('armour', it.def, other && other.def);
      else { add('damage', it.dmg, other && other.dmg); if (it.spd && other && other.spd) add('swings/s', 1 / it.spd, 1 / other.spd, 1, 1); } // mining comes from runes now, so it isn't compared
      const line = el('i', 'v4cmp'); line.append(document.createTextNode(other ? 'vs ' + other.name + ': ' : (it.kind === 'armor' ? 'vs nothing worn: ' : 'vs bare hands: ')));
      if (!parts.length) line.append(document.createTextNode('the same'));
      parts.forEach(([l, sp], i) => { if (i) line.append(document.createTextNode(' · ')); line.append(document.createTextNode(l + ' '), sp); });
      t.append(line);
    } catch (e) { /* plain tip */ }
    return r;
  };

  // ---------------- the Esc menu ----------------
  const css2 = el('style'); css2.textContent = `
#topright{display:none !important}
#v2coins{top:calc(12px + env(safe-area-inset-top,0px)) !important}
#pause.modal{background:rgba(6,5,9,.72)}
body.v4pauseopen #hud,body.v4pauseopen .v4crys,body.v4pauseopen #v4pins,body.v4pauseopen #v4cq,body.v4pauseopen #v4depth,body.v4pauseopen #v3mini,body.v4pauseopen #v3minibtn,body.v4pauseopen #helpbtns,body.v4pauseopen #v2coins{visibility:hidden !important}
#pause .pausebox{width:min(480px,100%);gap:5px;padding:26px 34px 20px;-webkit-font-smoothing:none;font-smooth:never}
#pause .pausebox h3{letter-spacing:3px;font-size:26px;margin-bottom:10px;text-shadow:2px 2px 0 #000}
#pause .pausebox > .btn{position:relative;display:block;text-align:center;font-size:17px;padding:6px 12px;--ol:rgba(10,9,14,.7);border:0;background:none;--fill:rgba(30,26,36,.95);--cp:polygon(0 4px,2px 4px,2px 2px,4px 2px,4px 0,calc(100% - 4px) 0,calc(100% - 4px) 2px,calc(100% - 2px) 2px,calc(100% - 2px) 4px,100% 4px,100% calc(100% - 4px),calc(100% - 2px) calc(100% - 4px),calc(100% - 2px) calc(100% - 2px),calc(100% - 4px) calc(100% - 2px),calc(100% - 4px) 100%,4px 100%,4px calc(100% - 2px),2px calc(100% - 2px),2px calc(100% - 4px),0 calc(100% - 4px));text-shadow:2px 2px 0 #000}
#pause .pausebox > .btn::before{inset:2px !important;box-shadow:inset 0 2px 0 var(--hi),inset 0 -2px 0 var(--lo) !important}
#pause .pausebox > .btn kbd{display:none}
#pause .pausebox > .btn:hover{--fill:rgba(46,40,54,.98)}
#pause .pausebox > .btn kbd{position:absolute;right:14px;top:50%;transform:translateY(-50%);font:inherit;font-size:11px;color:#8a8078;text-shadow:none}
#pause .pausebox > .btn.primary{--ol:#9a7c40}
#pause #p-travel,#pause #p-home,#pause .pausebox > .label:not(.copyright){display:none}
#v4pstats{margin-top:10px;padding:10px 16px;--cp:polygon(0 4px,2px 4px,2px 2px,4px 2px,4px 0,calc(100% - 4px) 0,calc(100% - 4px) 2px,calc(100% - 2px) 2px,calc(100% - 2px) 4px,100% 4px,100% calc(100% - 4px),calc(100% - 2px) calc(100% - 4px),calc(100% - 2px) calc(100% - 2px),calc(100% - 4px) calc(100% - 2px),calc(100% - 4px) 100%,4px 100%,4px calc(100% - 2px),2px calc(100% - 2px),2px calc(100% - 4px),0 calc(100% - 4px));display:grid;grid-template-columns:auto 1fr;gap:3px 12px;text-align:left;font-size:13px;--fill:rgba(18,16,22,.9)}
#v4pstats span{color:#8a8078} #v4pstats b{color:#e0d8c8;font-weight:normal;text-align:right}
#v4pstats .w{grid-column:1/-1;color:#c8b890;text-align:center;margin-bottom:2px}`;
  document.head.append(css2);
  const F = () => (P.flags = P.flags || {});
  const depthNow = () => { const m = /(\d+)\s*m deep/.exec(($('#zone') || {}).textContent || ''); return m ? +m[1] : null; };
  // time played, deepest point, deaths
  let lt2 = performance.now();
  (function track(now) { const dt = Math.min(1, (now - lt2) / 1000); lt2 = now;
    if (RW.game && RW.game.playing && !(U.paused && U.paused())) { const f = F(); f.v4time = (f.v4time || 0) + dt; const d = depthNow(); if (d != null && d > (f.v4deep || 0)) f.v4deep = d; }
    requestAnimationFrame(track); })(lt2);
  if (P.die) { const bD = P.die; P.die = function () { if (!P.dead) F().v4deaths = (F().v4deaths || 0) + 1; return bD.apply(this, arguments); }; }
  const hms = (s) => { s = Math.floor(s || 0); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? h + 'h ' + m + 'm' : m ? m + 'm' : s + 's'; };
  function setupPause() {
    const box = $('#pause .pausebox'); if (!box || box.dataset.v4) return; box.dataset.v4 = 1;
    const label = (b, txt, key) => { if (!b) return; b.textContent = ''; b.append(el('span', null, txt)); if (key) b.append(el('kbd', null, key)); b.classList.add('v4px'); };
    const mk = (id, txt, key, fn) => { const b = el('button', 'btn', txt); b.id = id; b.type = 'button'; b.onclick = fn; label(b, txt, key); return b; };
    const resume = $('#p-resume'), opts = $('#p-opts'), help = $('#p-help'), quit = $('#p-title');
    label(resume, 'Resume', 'Esc'); label(opts, 'Settings', 'O'); label(help, 'Controls', 'H'); label(quit, 'Save & quit', '');
    const fsOn = () => document.fullscreenElement || document.webkitFullscreenElement;
    const fs = mk('p-fs', fsOn() ? 'Exit full screen' : 'Full screen', '', () => { RW.game.toggleFullscreen(); setTimeout(() => label(fs, fsOn() ? 'Exit full screen' : 'Full screen', ''), 300); });
    const snd = mk('p-snd', '', '', () => { RW.audio.start(); RW.audio.setMuted(!RW.audio.muted); label(snd, RW.audio.muted ? 'Sound: off' : 'Sound: on', ''); const mb = $('#b-mute'); if (mb) mb.textContent = RW.audio.muted ? 'Sound off' : 'Sound on'; });
    label(snd, RW.audio && RW.audio.muted ? 'Sound: off' : 'Sound: on', '');
    help.after(fs, snd); snd.after(quit);
    const st = el('div', 'v4px'); st.id = 'v4pstats'; quit.after(st);
  }
  function fillStats() {
    const st = $('#v4pstats'); if (!st) return; st.innerHTML = ''; const f = F();
    const on = ($('#online') || {}).textContent || 'Solo world';
    st.append(el('div', 'w', 'Stalagmere · ' + on.replace(/\s*\(this browser\)/, '')));
    const d = depthNow();
    [['Time played', hms(f.v4time)], ['Depth', d != null ? d + ' m' : '-'], ['Deepest', (f.v4deep || d || 0) + ' m'], ['Deaths', String(f.v4deaths || 0)]].forEach(([a, b]) => st.append(el('span', null, a), el('b', null, b)));
    const snd = $('#p-snd'); if (snd) snd.firstChild.textContent = RW.audio && RW.audio.muted ? 'Sound: off' : 'Sound: on';
  }
  { const bO = U.openModal; U.openModal = function (id) { const r = bO.apply(this, arguments); document.body.classList.toggle('v4pauseopen', id === 'pause'); if (id === 'pause') { setupPause(); fillStats(); } return r; }; }
  { const bC = U.closeModal; U.closeModal = function () { document.body.classList.remove('v4pauseopen'); return bC.apply(this, arguments); }; }

  RW.v4menus = { layout };
})(window.RW);

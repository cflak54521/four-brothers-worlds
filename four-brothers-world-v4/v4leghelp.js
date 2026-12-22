// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere (this site, Caleb 2026-12-19: make it more obvious what the attacks are for the legendaries)
//  * Holding a legendary (or wearing the crown) shows a small card above the hotbar: each attack with its button
//    (left click, hold left, right click, hold right, both together) and what it does. Bottom right, above the menu buttons. Full
//    for 6 s after you pick it up or switch to it, then it folds down to one short line.
//  * The same lines are added to the item's tooltip in the bag.
(function (RW) {
  'use strict';
  const P = RW.player, U = RW.ui; if (!P) return;
  const MOVES = {
    v4_heirloom: ['Heirloom of the Drowned King', [['L', 'Click', 'Combo: rising slash, wide spin (both leave a cut in the air that snaps shut), a black X that flies forward and splits the ground, then throw the blade on a chain (click again to snap it)'], ['R', 'Hold', 'Charge (1 s), let go: dash to the mouse through everything, a line of cuts snaps shut, then one huge last slash (up to 30,000; 2 s wait)'], ['LR', 'Both', 'Parry: block a hit, shots fly back, enemies are stunned, time slows, next swing hits 3x']]],
    v4_runestaff: ['Staff of the Drowned King', [['L', 'Hold', '3 big black orbs that chase enemies and explode (4 mana)'], ['R', 'Hold', 'Charge the rune circle (up to 9 s), let go: a black hole opens and a black beam falls that pulls enemies in (up to 100,000; 40 mana, 4 to 30 s wait)']]],
    v4_lastconst: ['The Last Constellation', [['L', 'Hold', 'Arrows that call light beams down and leave stars that chase enemies. 5 hits make a constellation that bursts, and every 5th arrow is a star beast (uses arrows)'], ['R', 'Hold', 'Hold 6 s: stars fly in and draw a giant bow (let go early and it breaks). Let go: a constellation pierces everything in line and blows up where you aim (30 s wait)']]],
    v4_aegis: ['The Abyssal Aegis', [['L', 'Click', 'Blast forward and carry enemies along; smash them into walls (5,000, double on a wall, 2 s wait)'], ['R', 'Hold', 'Charge (3.5 s), let go: leap up and come down like a comet; stone spikes burst out and stand as walls (up to 90,000; 4 to 15 s wait; heals 15%)'], ['', 'Block', 'Front hits do half; a hit just after a left click is a perfect block: no damage + counter']]],
    v4_heartrender: ['The Heartrender', [['L', 'Click', 'Throw 3 hunting blades (every 5th throw bursts into fangs)'], ['R', 'Hold', 'Charge the heart (4 s), let go: a giant blade of blood rolls along the floor and pulls enemies in (up to 50,000; 4 to 15 s wait)']]],
    crown: ['Crown of the Drowned King', [['', 'Worn', '12 blades circle above your head and strike enemies within 3 blocks']]] };
  const css = document.createElement('style'); css.textContent = `
#v4leg{position:fixed;right:14px;z-index:30;pointer-events:none;font-family:VT323,monospace;color:#e8dcc8;background:rgba(14,12,19,.72);box-shadow:0 0 0 2px rgba(8,7,11,.6),inset 0 0 0 1px rgba(170,110,255,.35);padding:5px 10px 6px;transition:opacity .3s;max-width:420px}
#v4leg .t{color:#d8c0ff;font-size:15px;margin-bottom:2px;text-align:center}
#v4leg .m{display:flex;gap:8px;align-items:center;font-size:14px;line-height:17px}
#v4leg .b{display:inline-flex;gap:2px;min-width:64px}
#v4leg .ms{display:inline-block;width:11px;height:15px;border:1px solid #a89c88;border-radius:5px 5px 6px 6px;position:relative;background:#1a1622}
#v4leg .ms::after{content:'';position:absolute;top:0;width:5px;height:6px;background:transparent}
#v4leg .ms.l::after{left:0;background:#ffd98a;border-radius:4px 0 0 0} #v4leg .ms.r::after{right:0;background:#ffd98a;border-radius:0 4px 0 0} #v4leg .ms.lr::after{left:0;width:9px;background:#ffd98a;border-radius:4px 4px 0 0}
#v4leg .w{color:#ffd98a;font-size:12px;min-width:38px}
#v4leg.small .m{display:none} #v4leg.small .t{display:none} #v4leg .s{display:none;font-size:13px;color:#c8b898} #v4leg.small .s{display:block}
body.v4bagopen #v4leg{display:none}`;
  document.head.appendChild(css);
  const box = document.createElement('div'); box.id = 'v4leg'; box.style.display = 'none'; document.body.appendChild(box);
  const mouse = (b) => b ? '<span class="ms ' + b.toLowerCase() + '"></span>' : '';
  function which() { const h = P.held && P.held(); if (h && MOVES[h.id]) return h.id; return null; }
  let cur = null, shownAt = 0, full = false;
  function render(id) { const [name, mv] = MOVES[id];
    box.innerHTML = '<div class="t">' + name + '</div>' + mv.map(([b, w, d]) => '<div class="m"><span class="b">' + mouse(b) + '<span class="w">' + w + '</span></span><span>' + d + '</span></div>').join('') +
      '<div class="s">' + mv.map(([b, w, d]) => (b === 'L' ? 'Left' : b === 'R' ? 'Right' : b === 'LR' ? 'Both' : w) + (b && w !== 'Click' ? ' ' + w.toLowerCase() : '') + ': ' + d.split(/[:(,]/)[0]).join('  ·  ') + '</div>'; }
  // bottom right, just above the Bag / Map / Settings buttons (the middle bottom is where the game's tips show)
  function place() { const bs = [...document.querySelectorAll('button')].filter((b) => /^(Bag|Map|Field Guide|Controls|Settings)\b/.test(b.textContent || '') && b.offsetParent); let top = window.innerHeight - 90;
    bs.forEach((b) => { const r = b.getBoundingClientRect(); if (r.top > window.innerHeight * 0.5) top = Math.min(top, r.top); }); box.style.bottom = Math.round(window.innerHeight - top + 8) + 'px'; }
  // (this site) another part of the HUD can show its own lines here for a moment (the constellation wheel's summaries)
  let peek = null, peekWas = null; RW.v4leghelp = { peek(title, lines) { peek = title ? [title, lines] : null; } };
  function tick() { try { const id = (RW.game && RW.game.playing && !P.dead) ? which() : null;
      if (peek !== peekWas) { peekWas = peek; if (peek) { box.innerHTML = '<div class="t">' + peek[0] + '</div>' + peek[1].map((l) => '<div class="m"><span>' + l + '</span></div>').join(''); box.classList.remove('small'); box.style.opacity = '1'; } else cur = '__redo'; }
      if (peek) { box.style.display = 'block'; place(); requestAnimationFrame(tick); return; }
      if (id !== cur) { cur = id; if (id) { render(id); shownAt = performance.now(); full = true; } }
      if (!id) box.style.display = 'none'; else { box.style.display = 'block'; place(); if (full && performance.now() - shownAt > 6000) full = false; box.classList.toggle('small', !full); box.style.opacity = full ? '1' : '0.8'; }
    } catch (e) { /* only a hint */ } requestAnimationFrame(tick); }
  requestAnimationFrame(tick);
  // the crown: shown in its tooltip only (it is worn, not held)
  if (U && U.tipFor) { const bT = U.tipFor; U.tipFor = function (it) { const r = bT.apply(this, arguments);
    try { const id = it && (it.id === (RW.v4crown && RW.v4crown.ID) ? 'crown' : it.id); if (MOVES[id]) { const tip = document.getElementById('tooltip'); if (tip && !tip.querySelector('.v4legtip')) { const d = document.createElement('div'); d.className = 'v4legtip'; d.style.cssText = 'margin-top:6px;color:#d8c0ff;font-size:13px;line-height:15px';
      d.innerHTML = MOVES[id][1].map(([b, w, t]) => '<div><b style="color:#ffd98a">' + (b === 'L' ? 'Left ' : b === 'R' ? 'Right ' : b === 'LR' ? 'Left + right ' : '') + w.toLowerCase() + ':</b> ' + t + '</div>').join(''); tip.append(d); } } } catch (e) { /* tooltip still shows */ }
    return r; }; }
  RW.v4leghelp.MOVES = MOVES;   /* (this site) keeps peek() */
})(window.RW);

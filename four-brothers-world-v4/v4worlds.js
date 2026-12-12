// © 2026 Isaac Flake. All Rights Reserved.
// v4worlds (Caleb 2026-12-11): the world list on the main menu
//  * Each world shows a small picture (160x100) of the game where you last stood, taken now and then while you play.
//  * Under its name: last played ('2 hours ago'), time played and the deepest point reached in that world.
//  * The character and world windows: a stone window with the rune frame; each world/character on a carved stone slab;
//    small pixel stone buttons (Caleb 2026-12-11).
//  * Rock World wording on the character and world screens (no more 'home planets').
(function (RW) {
  'use strict';
  const S = RW.store, U = RW.ui;
  if (!S || !U) return;
  const el = (t, cls, txt) => { const e = document.createElement(t); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const curW = () => S.get('v3_curworld', null);
  const statK = (w) => 'v4wstat_' + w, picK = (w) => 'v4wpic_' + w;

  // ---------------- keep each world's time, deepest point and picture ----------------
  const depthNow = () => { const m = /(\d+)\s*m deep/.exec((document.getElementById('zone') || {}).textContent || ''); return m ? +m[1] : null; };
  let st = null, stFor = null, lt = performance.now(), saveT = 0, picT = 20;
  function stats() { const w = curW(); if (!w) return null; if (stFor !== w) { stFor = w; st = Object.assign({ time: 0, deep: 0, at: 0 }, S.get(statK(w), null) || {}); } return st; }
  function snap() {
    const w = curW(), g = document.getElementById('game'); if (!w || !g || !g.width) return;
    try { const c = document.createElement('canvas'); c.width = 160; c.height = 100; const x = c.getContext('2d');
      const k = Math.max(160 / g.width, 100 / g.height) * 1.6, sw = 160 / k, sh = 100 / k; // a bit zoomed in on the middle, where you stand
      x.drawImage(g, (g.width - sw) / 2, (g.height - sh) / 2, sw, sh, 0, 0, 160, 100);
      S.set(picK(w), c.toDataURL('image/jpeg', 0.72)); } catch (e) { /* no picture this time */ }
  }
  (function tick(now) {
    const dt = Math.min(1, (now - lt) / 1000); lt = now;
    const G = RW.game, playing = G && G.playing && !(window.V4Load && V4Load.covering) && !(U.paused && U.paused());
    if (playing) { const s = stats(); if (s) { s.time += dt; s.at = Date.now(); const d = depthNow(); if (d != null && d > s.deep) s.deep = d;
      saveT += dt; if (saveT > 10) { saveT = 0; S.set(statK(curW()), s); }
      picT += dt; if (picT > 25 && !U.open) { picT = 0; snap(); } } }
    requestAnimationFrame(tick);
  })(lt);
  // also when you open the Esc menu or leave the page
  { const bO = U.openModal; U.openModal = function (id) { if (id === 'pause' && RW.game && RW.game.playing) { snap(); const s = stats(); if (s) S.set(statK(curW()), s); } return bO.apply(this, arguments); }; }
  window.addEventListener('pagehide', () => { const s = stats(); if (s && RW.game && RW.game.playing) { S.set(statK(curW()), s); snap(); } });

  // ---------------- the world list ----------------
  const ago = (t) => { if (!t) return 'never played'; const s = (Date.now() - t) / 1000; if (s < 60) return 'just now'; const m = s / 60; if (m < 60) return Math.floor(m) + (Math.floor(m) === 1 ? ' minute ago' : ' minutes ago');
    const h = m / 60; if (h < 24) return Math.floor(h) + (Math.floor(h) === 1 ? ' hour ago' : ' hours ago'); const d = h / 24; if (d < 30) return Math.floor(d) + (Math.floor(d) === 1 ? ' day ago' : ' days ago'); return new Date(t).toLocaleDateString(); };
  const hms = (s) => { s = Math.floor(s || 0); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? h + 'h ' + m + 'm' : m ? m + 'm' : s + 's'; };
  const css = el('style'); css.textContent = `
#v3sel .v3row .v4wpic{width:160px;height:100px;flex:none;image-rendering:pixelated;object-fit:cover;background:#0b0a0f;border:2px solid #2a2532;
  clip-path:polygon(0 4px,2px 4px,2px 2px,4px 2px,4px 0,calc(100% - 4px) 0,calc(100% - 4px) 2px,calc(100% - 2px) 2px,calc(100% - 2px) 4px,100% 4px,100% calc(100% - 4px),calc(100% - 2px) calc(100% - 4px),calc(100% - 2px) calc(100% - 2px),calc(100% - 4px) calc(100% - 2px),calc(100% - 4px) 100%,4px 100%,4px calc(100% - 2px),2px calc(100% - 2px),2px calc(100% - 4px),0 calc(100% - 4px))}
#v3sel .v3row .v4wpic.none{display:flex;align-items:center;justify-content:center;color:#5a5260;font-size:12px}
#v3sel .v3row .v4wmeta{display:flex;flex-wrap:wrap;gap:2px 12px;font-size:13px;color:#a89c90}
#v3sel .v3row .v4wmeta b{font-weight:normal;color:#e0d8c8}
#v3sel .v3row:has(.v4wpic){gap:14px;align-items:center}
#v3sel .box.v4stone{border:30px solid transparent !important;border-image:var(--v4frame) 12 / 30px / 0 round !important;image-rendering:pixelated;background:#0b0a10 padding-box !important;padding:10px 14px !important;box-shadow:0 10px 0 rgba(0,0,0,.45),0 0 40px rgba(0,0,0,.6)}
#v3sel .box.v4stone h2{color:#f0e6d2;text-shadow:2px 2px 0 #000;letter-spacing:2px}
#v3sel .box.v4stone .sub{color:#a89c90}
#v3sel .box.v4stone .v3row{border:0 !important;margin:10px 0;padding:14px 18px;position:relative;clip-path:polygon(0 8px,4px 8px,4px 4px,8px 4px,8px 0,calc(100% - 8px) 0,calc(100% - 8px) 4px,calc(100% - 4px) 4px,calc(100% - 4px) 8px,100% 8px,100% calc(100% - 8px),calc(100% - 4px) calc(100% - 8px),calc(100% - 4px) calc(100% - 4px),calc(100% - 8px) calc(100% - 4px),calc(100% - 8px) 100%,8px 100%,8px calc(100% - 4px),4px calc(100% - 4px),4px calc(100% - 8px),0 calc(100% - 8px));
  background:var(--v4spots,none),radial-gradient(ellipse at 25% 20%,rgba(255,255,255,.06),transparent 55%),repeating-linear-gradient(28deg,rgba(255,255,255,.025) 0 2px,transparent 2px 6px),repeating-linear-gradient(-61deg,rgba(0,0,0,.12) 0 1px,transparent 1px 5px),radial-gradient(ellipse 120% 160% at 30% 10%,#2e2a33,#1c1920 55%,#121016);
  box-shadow:inset 0 6px 8px rgba(255,255,255,.05),inset 0 -10px 14px rgba(0,0,0,.55),inset -10px 0 14px rgba(0,0,0,.35)}
#v3sel .box.v4stone .v3row:hover,#v3sel .box.v4stone .v3row.on{background:var(--v4spots,none),radial-gradient(ellipse at 25% 20%,rgba(255,230,170,.1),transparent 55%),repeating-linear-gradient(28deg,rgba(255,255,255,.025) 0 2px,transparent 2px 6px),repeating-linear-gradient(-61deg,rgba(0,0,0,.12) 0 1px,transparent 1px 5px),radial-gradient(ellipse 120% 160% at 30% 10%,#3a3540,#24202a 55%,#16131a);
  box-shadow:inset 0 4px 0 rgba(255,255,255,.1),inset 0 -4px 0 rgba(0,0,0,.4);filter:drop-shadow(0 0 0 #9a7c40) brightness(1.08)}
#v3sel .box.v4stone .v3row .nm{color:#f0e6d2;text-shadow:2px 2px 0 rgba(0,0,0,.6)}
#v3sel .box.v4stone .btn{border:0 !important;clip-path:polygon(0 4px,2px 4px,2px 2px,4px 2px,4px 0,calc(100% - 4px) 0,calc(100% - 4px) 2px,calc(100% - 2px) 2px,calc(100% - 2px) 4px,100% 4px,100% calc(100% - 4px),calc(100% - 2px) calc(100% - 4px),calc(100% - 2px) calc(100% - 2px),calc(100% - 4px) calc(100% - 2px),calc(100% - 4px) 100%,4px 100%,4px calc(100% - 2px),2px calc(100% - 2px),2px calc(100% - 4px),0 calc(100% - 4px));background:#1e1a24 !important;color:#d8d0c4;box-shadow:inset 0 2px 0 rgba(255,255,255,.07),inset 0 -2px 0 rgba(0,0,0,.45) !important;padding:5px 12px;font-size:15px}
#v3sel .box.v4stone .btn:hover{background:#2a2530 !important;color:#fff}
#v3sel .box.v4stone .btn.primary{background:#2a2414 !important;color:#ffe0a0;box-shadow:inset 0 0 0 2px #9a7c40,inset 0 -2px 0 rgba(0,0,0,.45) !important}
#v3sel .box.v4stone .btn.del{color:#d89080}
#v3sel .box.v4stone input{background:#120f16;border:0;color:#e8e0d0;padding:6px 10px;box-shadow:inset 0 2px 0 rgba(0,0,0,.5),inset 0 0 0 2px #2a2532;clip-path:polygon(0 4px,2px 4px,2px 2px,4px 2px,4px 0,calc(100% - 4px) 0,calc(100% - 4px) 2px,calc(100% - 2px) 2px,calc(100% - 2px) 4px,100% 4px,100% calc(100% - 4px),calc(100% - 2px) calc(100% - 4px),calc(100% - 2px) calc(100% - 2px),calc(100% - 4px) calc(100% - 2px),calc(100% - 4px) 100%,4px 100%,4px calc(100% - 2px),2px calc(100% - 2px),2px calc(100% - 4px),0 calc(100% - 4px))}`;
  document.head.append(css);
  // each slab its own rough, uneven outline and blotchy stone, slightly tilted (Caleb 2026-12-11: 'more organic')
  function organic(box) {
    Array.from(box.querySelectorAll('.v3row')).forEach((r, i) => { if (r.dataset.v4org) return; r.dataset.v4org = 1;
      let h = (i + 1) * 9301 + 49297; const rnd = () => { h = (h * 16807) % 2147483647; return h / 2147483647; };
      // a lumpy boulder outline: smooth bumps, not sharp teeth
      const pts = [], N = 18, bump = (k, n, ph) => Math.round(5 + 5 * Math.sin(k / n * Math.PI * (2 + rnd() * 2) + ph) + rnd() * 3);
      const ph1 = rnd() * 6, ph2 = rnd() * 6, ph3 = rnd() * 6, ph4 = rnd() * 6;
      for (let k = 0; k <= N; k++) pts.push((k / N * 100).toFixed(1) + '% ' + bump(k, N, ph1) + 'px');
      for (let k = 1; k <= 5; k++) pts.push('calc(100% - ' + bump(k, 5, ph2) + 'px) ' + (k * 100 / 6).toFixed(1) + '%');
      for (let k = N; k >= 0; k--) pts.push((k / N * 100).toFixed(1) + '% calc(100% - ' + bump(k, N, ph3) + 'px)');
      for (let k = 5; k >= 1; k--) pts.push(bump(k, 5, ph4) + 'px ' + (k * 100 / 6).toFixed(1) + '%');
      r.style.clipPath = 'polygon(' + pts.join(',') + ')';
      r.style.rotate = ((rnd() - 0.5) * 0.8).toFixed(2) + 'deg';
      // cracks: a few jagged dark lines with a lit edge, drawn as a small picture
      const W = 400, H = 100; let svg = '';
      for (let c = 0; c < 3; c++) { let x = rnd() * W, y = rnd() < 0.5 ? 0 : H, d = 'M' + x.toFixed(0) + ' ' + y.toFixed(0); const steps = 4 + Math.floor(rnd() * 4), dir = y === 0 ? 1 : -1;
        for (let k = 0; k < steps; k++) { x += (rnd() - 0.5) * 50; y += dir * (8 + rnd() * 16); d += ' L' + x.toFixed(0) + ' ' + y.toFixed(0); }
        svg += '<path d="' + d + '" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="3" transform="translate(1 1)"/><path d="' + d + '" fill="none" stroke="rgba(0,0,0,.6)" stroke-width="2"/>'; }
      const crack = 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none">' + svg + '</svg>') + '") 0 0/100% 100% no-repeat';
      const sp = [crack]; for (let k = 0; k < 6; k++) sp.push('radial-gradient(ellipse ' + Math.round(30 + rnd() * 80) + 'px ' + Math.round(14 + rnd() * 30) + 'px at ' + Math.round(rnd() * 100) + '% ' + Math.round(rnd() * 100) + '%,rgba(' + (rnd() > 0.5 ? '0,0,0,.22' : '255,255,255,.04') + '),transparent)');
      if (rnd() > 0.35) sp.push('radial-gradient(ellipse 26px 8px at ' + Math.round(rnd() * 100) + '% 100%,rgba(60,95,50,.4),transparent)'); // a bit of moss
      r.style.setProperty('--v4spots', sp.join(','));
    });
  }
  function frameUrl() { const p = document.querySelector('.modal > .panel.stone'); return p ? getComputedStyle(p).borderImageSource : 'none'; }
  function decorate(box) {
    const h = box.querySelector('h2'); if (!h) return;
    if (!box.classList.contains('v4stone')) { box.classList.add('v4stone'); const f = frameUrl(); if (f && f !== 'none') document.documentElement.style.setProperty('--v4frame', f); }
    const sub = box.querySelector('.sub');
    if (h.textContent === 'Choose a character') organic(box);
    if (h.textContent === 'Choose a character' && sub && !sub.dataset.v4) { sub.dataset.v4 = 1; sub.textContent = 'Every hero here is a rock. Pick one, then pick a world to play in.'; }
    if (h.textContent !== 'Choose a world' || box.dataset.v4w) return; box.dataset.v4w = 1;
    if (sub) sub.textContent = 'A world keeps its caves, everything built in it and its bosses. Pick one or make a new one.';
    const list = (S.get('v3_worlds', []) || []).slice().sort((a, q) => (q.at || 0) - (a.at || 0));
    const rows = Array.from(box.querySelectorAll('.v3row')).filter((r) => !r.closest('[data-v3test]') && !r.hasAttribute('data-v3test'));
    organic(box);
    rows.forEach((r, i) => { const w = list[i]; if (!w) return;
      const s = Object.assign({ time: 0, deep: 0, at: 0 }, S.get(statK(w.id), null) || {}), pic = S.get(picK(w.id), null);
      let im; if (pic) { im = el('img', 'v4wpic'); im.src = pic; im.alt = ''; } else im = el('div', 'v4wpic none', 'no picture yet');
      r.prepend(im);
      const meta = r.querySelector('.meta'); if (meta) { meta.className = 'v4wmeta'; meta.innerHTML = '';
        [['Last played', ago(s.at || w.at)], ['Played', hms(s.time)], ['Deepest', (s.deep || 0) + ' m']].forEach(([a, b]) => { const sp = el('span'); sp.append(a + ' ', el('b', null, b)); meta.append(sp); }); }
    });
  }
  (function watch() { const box = document.getElementById('v3sel'); if (!box) { setTimeout(watch, 200); return; }
    new MutationObserver(() => { const b = box.querySelector('.box'); if (b) decorate(b); }).observe(box, { childList: true, subtree: true }); })();
})(window.RW);

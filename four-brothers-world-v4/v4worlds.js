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
#v3sel .box.v4stone .v3row{border:0 !important;margin:10px 0;padding:16px 20px;position:relative;background:#1a171e;box-shadow:none;filter:drop-shadow(0 4px 0 rgba(0,0,0,.45))}
#v3sel .box.v4stone .v3row:hover,#v3sel .box.v4stone .v3row.on{filter:drop-shadow(0 4px 0 rgba(0,0,0,.45)) brightness(1.25) sepia(.15)}
#v3sel .box.v4stone .v3row .nm{color:#f0e6d2;text-shadow:2px 2px 0 rgba(0,0,0,.6)}
#v3sel .box.v4stone .btn{border:0 !important;clip-path:polygon(0 4px,2px 4px,2px 2px,4px 2px,4px 0,calc(100% - 4px) 0,calc(100% - 4px) 2px,calc(100% - 2px) 2px,calc(100% - 2px) 4px,100% 4px,100% calc(100% - 4px),calc(100% - 2px) calc(100% - 4px),calc(100% - 2px) calc(100% - 2px),calc(100% - 4px) calc(100% - 2px),calc(100% - 4px) 100%,4px 100%,4px calc(100% - 2px),2px calc(100% - 2px),2px calc(100% - 4px),0 calc(100% - 4px));background:#1e1a24 !important;color:#d8d0c4;box-shadow:inset 0 2px 0 rgba(255,255,255,.07),inset 0 -2px 0 rgba(0,0,0,.45) !important;padding:5px 12px;font-size:15px}
#v3sel .box.v4stone .btn:hover{background:#2a2530 !important;color:#fff}
#v3sel .box.v4stone .btn.primary{background:#2a2414 !important;color:#ffe0a0;box-shadow:inset 0 0 0 2px #9a7c40,inset 0 -2px 0 rgba(0,0,0,.45) !important}
#v3sel .box.v4stone .btn.del{color:#d89080}
#v3sel .box.v4stone input{background:#120f16;border:0;color:#e8e0d0;padding:6px 10px;box-shadow:inset 0 2px 0 rgba(0,0,0,.5),inset 0 0 0 2px #2a2532;clip-path:polygon(0 4px,2px 4px,2px 2px,4px 2px,4px 0,calc(100% - 4px) 0,calc(100% - 4px) 2px,calc(100% - 2px) 2px,calc(100% - 2px) 4px,100% 4px,100% calc(100% - 4px),calc(100% - 2px) calc(100% - 4px),calc(100% - 2px) calc(100% - 2px),calc(100% - 4px) calc(100% - 2px),calc(100% - 4px) 100%,4px 100%,4px calc(100% - 2px),2px calc(100% - 2px),2px calc(100% - 4px),0 calc(100% - 4px))}`;
  document.head.append(css);
  // each slab its own rough, uneven outline and blotchy stone, slightly tilted (Caleb 2026-12-11: 'more organic')
  // each slab is a pixel-art boulder painted for its size: lumpy outline, rounded shading, cracks, moss (Caleb 2026-12-11)
  function organic(box) {
    Array.from(box.querySelectorAll('.v3row')).forEach((r, i) => { const Wc = r.offsetWidth, Hc = r.offsetHeight; if (!Wc || r.dataset.v4org === Wc + 'x' + Hc) return; r.dataset.v4org = Wc + 'x' + Hc;
      let h = (i + 1) * 9301 + 49297; const rnd = () => { h = (h * 16807) % 2147483647; return h / 2147483647; };
      const PX = 5, w = Math.ceil(Wc / PX), hh = Math.ceil(Hc / PX), c = document.createElement('canvas'); c.width = w; c.height = hh;
      const g = c.getContext('2d'), img = g.createImageData(w, hh), d = img.data;
      const ph = [rnd() * 6, rnd() * 6, rnd() * 6, rnd() * 6], fr = [2 + rnd() * 2, 2 + rnd() * 2, 1 + rnd(), 1 + rnd()];
      const edge = (t, k) => 1 + 1 * Math.sin(t * Math.PI * fr[k] + ph[k]) + 0.8 * Math.sin(t * Math.PI * fr[k] * 3.1 + ph[k] * 2); // how far in the edge is, in pixels
      const crack = new Uint8Array(w * hh);
      for (let n = 0; n < 3; n++) { let x = rnd() * w, y = rnd() < 0.5 ? 0 : hh - 1; const dir = y === 0 ? 1 : -1, len = 6 + rnd() * hh * 0.7;
        for (let k = 0; k < len; k++) { crack[(Math.round(y) * w + Math.round(x))] = 1; y += dir * 0.8; x += (rnd() - 0.5) * 1.8; if (y < 0 || y >= hh || x < 0 || x >= w) break; } }
      const mossX = rnd() * w, hasMoss = rnd() > 0.35, hsh = (x, y) => { const v = Math.sin(x * 12.99 + y * 78.23 + i * 3.1) * 43758.5; return v - Math.floor(v); };
      for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
        const it = edge(x / w, 0), ib = edge(x / w, 1), il = edge(y / hh, 2), ir = edge(y / hh, 3);
        if (y < it || y > hh - 1 - ib || x < il || x > w - 1 - ir) continue; // outside the boulder
        const rim = y < it + 1 || y > hh - 2 - ib || x < il + 1 || x > w - 2 - ir;
        const u = x / w, v = y / hh, lit = 1 - Math.hypot((u - 0.3) * 0.9, (v - 0.1) * 1.4); // light from the top left, round
        let k = 14 + Math.max(0, lit) * 30 + (hsh(Math.floor(x / 3), Math.floor(y / 3)) - 0.5) * 8 + (hsh(x, y) - 0.5) * 5;
        // texture: grainy specks, a few lighter pebbles and faint layers in the stone
        const sp = hsh(x * 7, y * 3); if (sp > 0.88) k += 9; else if (sp < 0.1) k -= 7;
        if (Math.sin(y * 1.7 + Math.sin(x * 0.35 + i) * 1.4) > 0.93) k -= 6;
        let col = [k, k * 0.93, k * 1.08];
        if (hsh(Math.floor(x / 2) * 5 + 1, Math.floor(y / 2) * 9) > 0.975) col = [k + 22, k + 20, k + 24];
        if (rim) col = (y < it + 1 && v < 0.5) ? col.map((q) => q + 14) : [8, 7, 10];               // lit top edge, dark outline
        if (crack[y * w + x]) col = [6, 5, 8]; else if (x > 0 && crack[y * w + x - 1]) col = col.map((q) => q + 10); // crack and its lit side
        if (hasMoss && y > hh - 3 - ib - 1 && Math.abs(x - mossX) < 6 && hsh(x, y * 2) > 0.35) col = [40, 62 + hsh(y, x) * 20, 36];
        const o = (y * w + x) * 4; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255; }
      g.putImageData(img, 0, 0);
      r.style.background = 'url(' + c.toDataURL() + ') 0 0/100% 100% no-repeat'; r.style.imageRendering = 'pixelated'; r.style.clipPath = 'none';
      r.style.rotate = ((rnd() - 0.5) * 0.6).toFixed(2) + 'deg';
    });
  }
  function frameUrl() { const p = document.querySelector('.modal > .panel.stone'); return p ? getComputedStyle(p).borderImageSource : 'none'; }
  function decorate(box) {
    const h = box.querySelector('h2'); if (!h) return;
    if (!box.classList.contains('v4stone')) { box.classList.add('v4stone'); const f = frameUrl(); if (f && f !== 'none') document.documentElement.style.setProperty('--v4frame', f); }
    const sub = box.querySelector('.sub');
    if (h.textContent === 'Choose a character') requestAnimationFrame(() => organic(box));
    if (h.textContent === 'Choose a character' && sub && !sub.dataset.v4) { sub.dataset.v4 = 1; sub.textContent = 'Every hero here is a rock. Pick one, then pick a world to play in.'; }
    if (h.textContent !== 'Choose a world' || box.dataset.v4w) return; box.dataset.v4w = 1;
    if (sub) sub.textContent = 'A world keeps its caves, everything built in it and its bosses. Pick one or make a new one.';
    const list = (S.get('v3_worlds', []) || []).slice().sort((a, q) => (q.at || 0) - (a.at || 0));
    const rows = Array.from(box.querySelectorAll('.v3row')).filter((r) => !r.closest('[data-v3test]') && !r.hasAttribute('data-v3test'));
    rows.forEach((r, i) => { const w = list[i]; if (!w) return;
      const s = Object.assign({ time: 0, deep: 0, at: 0 }, S.get(statK(w.id), null) || {}), pic = S.get(picK(w.id), null);
      let im; if (pic) { im = el('img', 'v4wpic'); im.src = pic; im.alt = ''; } else im = el('div', 'v4wpic none', 'no picture yet');
      r.prepend(im);
      const meta = r.querySelector('.meta'); if (meta) { meta.className = 'v4wmeta'; meta.innerHTML = '';
        [['Last played', ago(s.at || w.at)], ['Played', hms(s.time)], ['Deepest', (s.deep || 0) + ' m']].forEach(([a, b]) => { const sp = el('span'); sp.append(a + ' ', el('b', null, b)); meta.append(sp); });
        // (Caleb 2026-12-17) worlds made before worlds got bigger say so
        { const szn = S.get('v4_size@w' + w.id, 0); if (szn) { const n2 = el('span', 'v4wsize', { small: 'Small', medium: 'Medium', huge: 'Huge' }[szn] || ''); n2.style.cssText = 'opacity:.75;color:#b8c8e0'; meta.append(n2); } }   // (Caleb 2026-12-18) the world's size
        if (!S.get('v4_big@w' + w.id, 0) && !S.get('v4_size@w' + w.id, 0)) { const n = el('span', 'v4wold', 'Made before worlds got bigger'); n.style.cssText = 'opacity:.7;font-style:italic;color:#b8a88a'; meta.append(n); } }
    });
    requestAnimationFrame(() => organic(box));
  }
  (function watch() { const box = document.getElementById('v3sel'); if (!box) { setTimeout(watch, 200); return; }
    new MutationObserver(() => { const b = box.querySelector('.box'); if (b) decorate(b); }).observe(box, { childList: true, subtree: true }); })();
})(window.RW);

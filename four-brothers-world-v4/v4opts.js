// © 2026 Isaac Flake. All Rights Reserved.
// v4opts (Caleb 2026-12-09, batch 2c: settings)
//  * Settings in five tabs across the top: Game, Controls, Video, Sound, Performance. Wider window, two columns.
//  * Sound tab: volume sliders for everything, music, sound effects and menu clicks (saved in this browser).
//  * UI size in Video: Auto, Small 65%, Normal 85%, Large 110%, Huge 140% (everything on screen but the game world).
//  * Menu sounds: a soft pebble tick when you point at a button or slot, a stone knock when you click one.
(function (RW) {
  'use strict';
  const U = RW.ui, AU = RW.audio, ST = RW.store;
  if (!U || !U.renderOpts || !AU) return;
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  // ---------------- volumes ----------------
  const VOL = { master: ST.get('v4vol_master', 100), music: ST.get('v4vol_music', 100), sfx: ST.get('v4vol_sfx', 100), menu: ST.get('v4vol_menu', 80) };
  let menuGain = null;
  function apply() {
    if (!AU.ctx) return;
    if (AU.master) AU.master.gain.value = AU.muted ? 0 : 0.7 * VOL.master / 100;
    if (AU.music) AU.music.gain.value = 0.22 * VOL.music / 100;
    if (AU.sfxGain) AU.sfxGain.gain.value = 0.55 * VOL.sfx / 100;
    if (!menuGain && AU.master) { menuGain = AU.ctx.createGain(); menuGain.connect(AU.master); }
    if (menuGain) menuGain.gain.value = 0.5 * VOL.menu / 100;
  }
  { const bS = AU.start; AU.start = function () { const r = bS.apply(this, arguments); apply(); return r; }; }
  { const bM = AU.setMuted; AU.setMuted = function () { const r = bM.apply(this, arguments); apply(); return r; }; }
  apply();

  // ---------------- stone menu sounds ----------------
  function stone(kind) {
    if (!AU.ctx || AU.muted || !menuGain || VOL.menu <= 0) return;
    const C = AU.ctx, t = C.currentTime;
    const n = Math.floor(C.sampleRate * (kind === 'knock' ? 0.09 : 0.03)), buf = C.createBuffer(1, n, C.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, kind === 'knock' ? 3 : 6);
    const src = C.createBufferSource(); src.buffer = buf;
    const f = C.createBiquadFilter(); f.type = kind === 'knock' ? 'lowpass' : 'bandpass'; f.frequency.value = kind === 'knock' ? 900 : 3200 + Math.random() * 800; f.Q.value = kind === 'knock' ? 0.7 : 4;
    const g = C.createGain(); g.gain.value = kind === 'knock' ? 0.9 : 0.25;
    src.connect(f); f.connect(g); g.connect(menuGain); src.start(t);
    if (kind === 'knock') { const o = C.createOscillator(), og = C.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.08);
      og.gain.setValueAtTime(0.5, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.1); o.connect(og); og.connect(menuGain); o.start(t); o.stop(t + 0.12); }
  }
  { const bF = AU.sfx; AU.sfx = function (n) { if (n === 'ui' && menuGain) { stone('knock'); return; } return bF.apply(this, arguments); }; }
  const CLICKABLE = '.btn,button,.slot,.v4cell,#v4rcats button,.pin,.recipe';
  let lastTick = 0, lastOver = null;
  document.addEventListener('mouseover', (e) => { const n = e.target.closest && e.target.closest(CLICKABLE); if (!n || n === lastOver) return; lastOver = n; const now = performance.now(); if (now - lastTick > 45) { lastTick = now; stone('tick'); } });
  document.addEventListener('mousedown', (e) => { const n = e.target.closest && e.target.closest('.btn,button'); if (n && !n.disabled) stone('knock'); }, true);
  RW.v4sound = { stone, VOL, apply };

  // ---------------- UI size ----------------
  const SIZES = [['auto', 'Auto (fits your screen)'], ['small', 'Small'], ['normal', 'Normal'], ['large', 'Large'], ['huge', 'Huge']], ZOOM = { small: 0.65, normal: 0.85, large: 1.1, huge: 1.4 }; // all a step smaller (Caleb 2026-12-11)
  let uiSize = ST.get('v4ui_size', 'auto');
  const autoZ = () => { const w = Math.min(window.innerWidth, window.innerHeight * 1.8); return w < 760 ? 0.65 : w < 1500 ? 0.85 : w < 2300 ? 1.1 : 1.4; };
  { const zc = el('style'); zc.textContent = `#ui,#v3mini{zoom:var(--v4z,1)}
#tooltip,#held{zoom:calc(1 / var(--v4z,1));scale:var(--v4z,1);transform-origin:0 0}`; document.head.append(zc); }
  function applyZ() { const z = uiSize === 'auto' ? autoZ() : ZOOM[uiSize] || 1; RW.v4uiZ = z; document.documentElement.style.setProperty('--v4z', z);
    if (RW.v4menus && RW.v4menus.layout) RW.v4menus.layout(); }
  applyZ(); window.addEventListener('resize', () => { if (uiSize === 'auto') applyZ(); });
  function sizeSection() {
    const sec = el('div', 'v4sec'); sec.append(el('div', 'label opt-h', 'UI size'));
    const row = el('label', 'opt-row'), sel = el('select'); SIZES.forEach(([k, n]) => { const o = el('option', null, n); o.value = k; if (k === uiSize) o.selected = true; sel.append(o); });
    sel.onchange = () => { uiSize = sel.value; ST.set('v4ui_size', uiSize); applyZ(); };
    row.append(el('span', null, 'How big menus, bag, hotbar, gems and map are'), sel); sec.append(row); return sec;
  }

  // ---------------- tabs ----------------
  const TABS = [['game', 'Game'], ['controls', 'Controls'], ['video', 'Video'], ['sound', 'Sound'], ['perf', 'Performance']];
  const WHERE = { look: 'video', screen: 'video', lighting: 'video', 'ui size': 'video', mouse: 'game', 'hold or toggle': 'game', 'your progress': 'game', controls: 'controls', performance: 'perf' };
  let tab = ST.get('v4opt_tab', 'game');
  const css = el('style'); css.textContent = `
#opts > .panel{width:min(880px,100%) !important}
#v4otabs{display:flex;gap:4px;margin:6px 0 0;padding-left:8px;flex-wrap:wrap;align-items:flex-end}
#v4otabs button{font:inherit;font-size:16px;color:#8a8078;border:0;cursor:pointer;padding:6px 16px 5px;margin-top:4px;background:#17141c;
  clip-path:polygon(0 4px,2px 4px,2px 2px,4px 2px,4px 0,calc(100% - 4px) 0,calc(100% - 4px) 2px,calc(100% - 2px) 2px,calc(100% - 2px) 4px,100% 4px,100% 100%,0 100%);box-shadow:inset 0 2px 0 rgba(255,255,255,.04)}
#v4otabs button:hover{color:#d8d0c4;background:#1d1a23}
#v4otabs button.on{color:#ffe0a0;background:#1c1712;padding:9px 18px 6px;margin-top:0;box-shadow:inset 0 2px 0 #9a7c40}
#optbody.v4tabbed{display:flex;flex-direction:column;gap:6px;max-height:min(64vh,620px);overflow:auto;padding:14px;background:#1c1712}
#optbody.v4tabbed > .v4sec{position:relative;isolation:isolate;display:flex;flex-direction:column;gap:0;min-width:0;padding:24px 26px 22px;color:#3a2814}
#optbody.v4tabbed > .v4sec::before{content:'';position:absolute;z-index:-1;left:10px;right:10px;top:6px;bottom:6px;clip-path:polygon(6px 10px,calc(100% - 6px) 10px,calc(100% - 8px) 12.0%,calc(100% - 3px) 14.9%,calc(100% - 6px) 17.8%,calc(100% - 8px) 20.8%,calc(100% - 6px) 23.7%,calc(100% - 4px) 26.6%,calc(100% - 6px) 29.5%,calc(100% - 8px) 32.5%,calc(100% - 6px) 35.4%,calc(100% - 4px) 38.3%,calc(100% - 4px) 41.2%,calc(100% - 3px) 44.2%,calc(100% - 3px) 47.1%,calc(100% - 3px) 50.0%,calc(100% - 1px) 52.9%,calc(100% - 8px) 55.8%,calc(100% - 4px) 58.8%,calc(100% - 8px) 61.7%,calc(100% - 6px) 64.6%,calc(100% - 4px) 67.5%,calc(100% - 6px) 70.5%,calc(100% - 4px) 73.4%,calc(100% - 8px) 76.3%,calc(100% - 1px) 79.2%,calc(100% - 1px) 82.2%,calc(100% - 8px) 85.1%,calc(100% - 6px) 88.0%,calc(100% - 6px) calc(100% - 10px),6px calc(100% - 10px),3px 88.0%,4px 85.1%,3px 82.2%,6px 79.2%,6px 76.3%,1px 73.4%,1px 70.5%,8px 67.5%,8px 64.6%,4px 61.7%,4px 58.8%,4px 55.8%,8px 52.9%,6px 50.0%,8px 47.1%,6px 44.2%,1px 41.2%,1px 38.3%,4px 35.4%,6px 32.5%,1px 29.5%,1px 26.6%,4px 23.7%,8px 20.8%,6px 17.8%,4px 14.9%,6px 12.0%);background:radial-gradient(ellipse at 20% 30%,rgba(120,80,30,.18),transparent 45%),radial-gradient(ellipse at 80% 75%,rgba(100,60,20,.22),transparent 40%),repeating-linear-gradient(0deg,rgba(90,60,20,.05) 0 1px,transparent 1px 3px),linear-gradient(90deg,#8a6a3a,#d9c48f 7%,#e6d3a2 50%,#d9c48f 93%,#8a6a3a);box-shadow:inset 0 0 18px rgba(70,40,10,.55)}
#optbody.v4tabbed > .v4sec::after{content:'';position:absolute;z-index:0;left:0;right:0;top:0;bottom:0;pointer-events:none;background:linear-gradient(#5a3a1e,#b88a52 35%,#e0c08a 50%,#8a5e30 75%,#3a2410) top/100% 14px no-repeat,linear-gradient(#5a3a1e,#b88a52 35%,#e0c08a 50%,#8a5e30 75%,#3a2410) bottom/100% 14px no-repeat;clip-path:polygon(0 0,100% 0,100% 14px,0 14px,0 calc(100% - 14px),100% calc(100% - 14px),100% 100%,0 100%);border-radius:7px}
#optbody.v4tabbed > .v4sec > *{position:relative;z-index:1}
#optbody.v4tabbed > .v4sec > .opt-h{margin:0 0 6px;color:#5a2e10;letter-spacing:2px;border-bottom:1px solid rgba(90,50,20,.35);padding-bottom:5px;font-weight:bold}
#optbody.v4tabbed > .v4sec > .opt-row,#optbody.v4tabbed > .v4sec > .v4vol{padding:7px 0;border-top:1px solid rgba(90,50,20,.18);color:#3a2814;gap:12px}
#optbody.v4tabbed .opt-row{display:flex !important;align-items:center;justify-content:space-between;flex-wrap:nowrap !important}
#optbody.v4tabbed > .v4sec > .opt-p{margin:2px 0 8px;font-size:15px;color:#6a4a2a}
#optbody input[type=checkbox]{appearance:none;-webkit-appearance:none;flex:none;width:36px;height:18px;margin:0;cursor:pointer;position:relative;background:#120f16;
  box-shadow:inset 0 0 0 2px #3a3440,inset 0 4px 0 rgba(0,0,0,.4);clip-path:polygon(0 2px,2px 2px,2px 0,calc(100% - 2px) 0,calc(100% - 2px) 2px,100% 2px,100% calc(100% - 2px),calc(100% - 2px) calc(100% - 2px),calc(100% - 2px) 100%,2px 100%,2px calc(100% - 2px),0 calc(100% - 2px))}
#optbody input[type=checkbox]::after{content:'';position:absolute;left:4px;top:4px;width:10px;height:10px;background:#6a6270;box-shadow:inset 0 2px 0 #8a8290,inset 0 -2px 0 #4a4450;transition:left .08s steps(2)}
#optbody input[type=checkbox]:checked{background:#2a3a20;box-shadow:inset 0 0 0 2px #6a8a40,inset 0 4px 0 rgba(0,0,0,.3)}
#optbody input[type=checkbox]:checked::after{left:22px;background:#d8c060;box-shadow:inset 0 2px 0 #f8e890,inset 0 -2px 0 #a08830}
#optbody.v4tabbed > .v4sec.wide{grid-column:1/-1}
#optbody.v4tabbed .binds{grid-template-columns:minmax(0,1fr) 96px 96px minmax(0,1fr) 96px 96px;font-size:15px}
#optbody.v4tabbed .binds > :nth-child(6n+4){padding-left:22px}
#optbody .v4vol{display:grid;grid-template-columns:1fr 180px 56px;align-items:center;gap:10px;padding:3px 0}
#optbody .v4vol input{width:100%;accent-color:#7a4a1a} #optbody .v4vol b{font-weight:normal;color:#3a2814;text-align:right}
@media (max-width:700px){#optbody.v4tabbed{grid-template-columns:1fr} #optbody.v4tabbed .binds{grid-template-columns:minmax(0,1fr) 96px 96px} #optbody.v4tabbed .binds > :nth-child(6n+4){padding-left:0}}`;
  document.head.append(css);

  function soundSection() {
    const sec = el('div', 'v4sec'); sec.append(el('div', 'label opt-h', 'Volume'));
    [['master', 'Everything'], ['music', 'Music'], ['sfx', 'Sound effects'], ['menu', 'Menu clicks']].forEach(([k, name]) => {
      const row = el('label', 'v4vol'), r = el('input'), v = el('b', null, VOL[k] + '%'); r.type = 'range'; r.min = 0; r.max = 100; r.step = 5; r.value = VOL[k];
      r.oninput = () => { VOL[k] = +r.value; v.textContent = r.value + '%'; ST.set('v4vol_' + k, VOL[k]); AU.start && AU.start(); apply(); };
      r.onchange = () => { if (k === 'menu') stone('knock'); else if (k !== 'music') AU.sfx('craft'); };
      row.append(el('span', null, name), r, v); sec.append(row); });
    const mute = el('label', 'opt-row'), cb = el('input'); cb.type = 'checkbox'; cb.checked = !!AU.muted; cb.onchange = () => { AU.start(); AU.setMuted(cb.checked); };
    mute.append(el('span', null, 'Mute everything'), cb); sec.append(mute);
    return sec;
  }

  const baseOpts = U.renderOpts;
  U.renderOpts = function () {
    const r = baseOpts.apply(this, arguments);
    try {
      const box = document.getElementById('optbody'); if (!box) return r;
      // group the rows under their headings
      const secs = []; let cur = null;
      Array.from(box.children).forEach((n) => { if (n.classList.contains('opt-h')) { cur = { name: n.textContent.trim().toLowerCase(), nodes: [n] }; secs.push(cur); } else if (cur) cur.nodes.push(n); else { cur = { name: '', nodes: [n] }; secs.push(cur); } });
      box.innerHTML = ''; box.classList.add('v4tabbed');
      let bar = document.getElementById('v4otabs'); if (!bar) { bar = el('div'); bar.id = 'v4otabs'; box.before(bar); }
      bar.innerHTML = '';
      TABS.forEach(([k, name]) => { const b = el('button', 'v4px' + (k === tab ? ' on' : ''), name); b.type = 'button'; b.onclick = () => { tab = k; ST.set('v4opt_tab', k); U.renderOpts(); }; bar.append(b); });
      // rock heroes only: drop other heroes' controls and tidy the labels (Caleb 2026-12-09)
      secs.forEach((sc) => sc.nodes.forEach((n) => { if (!n.classList || !n.classList.contains('binds')) return; const kids = Array.from(n.children);
        for (let i = 0; i + 2 < kids.length; i += 3) { const lab = kids[i]; let tx = lab.textContent;
          if (/^(acorn|ghost|fuzzy|ghosts|acorns|fuzzies)\b/i.test(tx)) { kids[i].remove(); kids[i + 1].remove(); kids[i + 2].remove(); continue; }
          tx = tx.replace(/^Hero ability.*$/i, 'Rock slam').replace(/\s*\((others?|ghost|acorn|fuzzy)[^)]*\)/gi, '').replace(/^Rocks?:\s*/i, '');
          lab.textContent = tx.charAt(0).toUpperCase() + tx.slice(1); } }));
      const shown = secs.filter((s) => (WHERE[s.name] || 'game') === tab);
      shown.forEach((s) => { const d = el('div', 'v4sec' + (s.name === 'controls' || s.name === 'performance' ? ' wide' : '')); s.nodes.forEach((n) => d.append(n)); box.append(d); });
      if (tab === 'sound') box.append(soundSection());
      if (tab === 'video') box.prepend(sizeSection());
      if (!box.children.length) box.append(el('p', 'opt-p', 'Nothing here yet.'));
    } catch (e) { console.warn('v4opts', e); }
    return r;
  };
})(window.RW);

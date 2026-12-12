// © 2026 Isaac Flake. All Rights Reserved.
// v4opts (Caleb 2026-12-09, batch 2c: settings)
//  * Settings in five tabs across the top: Game, Controls, Video, Sound, Performance. Wider window, two columns.
//  * Sound tab: volume sliders for everything, music, sound effects and menu clicks (saved in this browser).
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
#optbody.v4tabbed{display:flex;flex-direction:column;gap:12px;max-height:min(64vh,620px);overflow:auto;padding:14px;background:#1c1712}
#optbody.v4tabbed > .v4sec{display:flex;flex-direction:column;gap:0;min-width:0;padding:12px 16px 10px;border-radius:4px;border:1px solid #7a5c30;box-shadow:inset 0 0 0 1px rgba(0,0,0,.5),inset 0 0 24px rgba(0,0,0,.45),0 2px 0 rgba(0,0,0,.35);background:radial-gradient(ellipse at 30% 20%,#3a2e22,#2a2119 70%),#2a2119;background-image:radial-gradient(ellipse at 30% 20%,rgba(90,70,45,.35),transparent 70%),repeating-linear-gradient(17deg,rgba(255,240,210,.018) 0 2px,transparent 2px 5px),repeating-linear-gradient(-23deg,rgba(0,0,0,.05) 0 1px,transparent 1px 4px)}
#optbody.v4tabbed > .v4sec > .opt-h{margin:0 0 6px;color:#d8b870;letter-spacing:2px;border-bottom:1px solid rgba(200,160,90,.25);padding-bottom:5px}
#optbody.v4tabbed > .v4sec > .opt-row,#optbody.v4tabbed > .v4sec > .v4vol{padding:7px 0;border-top:1px solid rgba(200,160,90,.1);color:#e8dcc4;gap:12px}
#optbody.v4tabbed .opt-row{display:flex !important;align-items:center;justify-content:space-between;flex-wrap:nowrap !important}
#optbody.v4tabbed > .v4sec > .opt-p{margin:2px 0 8px;font-size:15px;color:#9a8e84}
#optbody input[type=checkbox]{appearance:none;-webkit-appearance:none;flex:none;width:36px;height:18px;margin:0;cursor:pointer;position:relative;background:#120f16;
  box-shadow:inset 0 0 0 2px #3a3440,inset 0 4px 0 rgba(0,0,0,.4);clip-path:polygon(0 2px,2px 2px,2px 0,calc(100% - 2px) 0,calc(100% - 2px) 2px,100% 2px,100% calc(100% - 2px),calc(100% - 2px) calc(100% - 2px),calc(100% - 2px) 100%,2px 100%,2px calc(100% - 2px),0 calc(100% - 2px))}
#optbody input[type=checkbox]::after{content:'';position:absolute;left:4px;top:4px;width:10px;height:10px;background:#6a6270;box-shadow:inset 0 2px 0 #8a8290,inset 0 -2px 0 #4a4450;transition:left .08s steps(2)}
#optbody input[type=checkbox]:checked{background:#2a3a20;box-shadow:inset 0 0 0 2px #6a8a40,inset 0 4px 0 rgba(0,0,0,.3)}
#optbody input[type=checkbox]:checked::after{left:22px;background:#d8c060;box-shadow:inset 0 2px 0 #f8e890,inset 0 -2px 0 #a08830}
#optbody.v4tabbed > .v4sec.wide{grid-column:1/-1}
#optbody.v4tabbed .binds{grid-template-columns:minmax(0,1fr) 96px 96px minmax(0,1fr) 96px 96px;font-size:15px}
#optbody.v4tabbed .binds > :nth-child(6n+4){padding-left:22px}
#optbody .v4vol{display:grid;grid-template-columns:1fr 180px 56px;align-items:center;gap:10px;padding:3px 0}
#optbody .v4vol input{width:100%;accent-color:#c8a050} #optbody .v4vol b{font-weight:normal;color:#e0d8c8;text-align:right}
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
      if (!box.children.length) box.append(el('p', 'opt-p', 'Nothing here yet.'));
    } catch (e) { console.warn('v4opts', e); }
    return r;
  };
})(window.RW);

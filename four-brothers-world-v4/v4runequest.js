// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere (this site, Caleb 2026-12-18): the new rune system, part B: quests, the ancestor's voice, tablets, wall runes
// and the Runes window.
//  * Every rune is earned by quests, strictly one after another: 1 quest each for runes 1-8, 2 for each layer rune
//    (9-18), 3 for the last two. Early quests bring materials (teaching mining) or beat creatures; layer quests find a
//    hidden wall rune and beat creatures or a mini-boss of that layer; the last two need a gem guardian / the Sovereign.
//  * Quests are made fresh for each world: the wall runes sit in different places (deep in their layer, off the paths,
//    a faint violet glow through the rock). Touching one: the ancestor speaks one line. No map marks, only hints.
//  * The ancestor speaks in one short line at the bottom of the screen, like subtitles, ghostly white-blue, for 3 seconds,
//    with a low whisper. Every line can be read again in the Runes window.
//  * Finishing a rune's quests gives its tablet (a dark slab with a glowing violet rune). Until the forges are built, the
//    Rune Keeper in Stalagmere activates tablets (coins + materials; layer runes need the layer boss's ore) and gives the
//    next quest. Bring-quests are handed to him.
//  * The Runes window: a button in the bag's header, or U. Shows your rune and its powers, the quest, and the words heard.
(function (RW) {
  'use strict';
  const P = RW.player, E = RW.ent, U = RW.ui, A = RW.art, WD = RW.world, TS = RW.TILE || 16;
  const RS = RW.v4runes;
  if (!P || !E || !U || !A || !RS) return;
  const RUNES = RS.RUNES, MAX = RS.MAX;
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const save = () => { try { U.dirty && U.dirty(); RW.game && RW.game.saveSoon && RW.game.saveSoon(); } catch (e) { /* later */ } };
  const has = (id) => !!RW.ITEMS[id];
  const plural = (w, k) => (k > 1 && /(bar|shard|ember|scale|gem)$/.test(w) ? w + 's' : w);
  const nm = (id) => (RW.ITEMS[id] ? RW.ITEMS[id].name : id.replace(/_/g, ' '));

  // ---------------- what each rune breaks ----------------
  const BREAKS = ['soft ground', 'stone', 'iron ore and deep stone', 'bronze ore and Duat stone', 'platinum ore', 'stygian ore', 'everything a little faster',
    'everything faster again', 'the Reef Seal and the Coral layer\'s rock', 'the Coral layer\'s ores', 'the Kelp seal and its rock', 'the Kelp layer\'s ores',
    'the Scald seal and its rock', 'the Scald layer\'s ores', 'the Boneyard seal and its rock', 'the Boneyard\'s ores', 'the Hollow Dark\'s seal and its rock',
    'the Hollow Dark\'s ores', 'the Heart Chamber\'s seal and abyssite ore', 'everything fastest', 'everything, as fast as the world allows'];
  const LAYER = ['', 'Coral Reaches', 'Kelp Grottos', 'Scald Vents', 'Boneyard Hollows', 'Hollow Dark', 'Heart Chamber'];
  const layerOf = (n) => (n >= 19 ? 6 : n >= 9 ? Math.floor((n - 9) / 2) + 1 : 0);

  // ---------------- tablet items ----------------
  const R = RW.register;
  for (let n = 1; n <= MAX; n++) { const id = 'v4tab_' + n; if (!has(id) && R && R.item) R.item({ id, name: RUNES[n].n + ' Tablet', kind: 'material', stack: 5, icon: { s: 'gem', a: '#9a5aff', b: '#1a1428' },
    desc: 'A dark stone slab with the ' + RUNES[n].n + ' rune glowing in it. Bring it to the Rune Keeper to wake it.' }); }
  const tabIcon = (() => { const cache = {}; return (n) => { if (cache[n]) return cache[n]; const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d');
    // a chipped dark slab
    g.fillStyle = '#0c0a12'; g.fillRect(3, 1, 10, 14); g.fillRect(2, 2, 12, 12);
    g.fillStyle = '#2a2436'; g.fillRect(4, 2, 8, 12); g.fillRect(3, 3, 10, 10);
    g.fillStyle = '#3a3248'; g.fillRect(4, 3, 3, 1); g.fillRect(3, 4, 1, 3);
    g.clearRect(12, 1, 2, 2); g.clearRect(2, 12, 1, 2); g.fillStyle = '#0c0a12'; g.fillRect(11, 2, 1, 1); g.fillRect(3, 13, 1, 1);
    // the glowing rune (a different mark for each)
    const MK = [[[8, 4], [8, 5], [8, 6], [8, 7], [8, 8], [8, 9], [8, 10], [8, 11], [6, 6], [10, 8]], [[6, 4], [7, 5], [8, 6], [9, 7], [10, 8], [10, 4], [9, 5], [7, 9], [6, 10], [8, 11]],
      [[6, 4], [6, 5], [6, 6], [6, 7], [6, 8], [6, 9], [6, 10], [6, 11], [7, 6], [8, 5], [9, 4]], [[8, 4], [7, 5], [9, 5], [6, 6], [10, 6], [8, 7], [8, 8], [8, 9], [8, 10], [8, 11]]];
    const mk = MK[n % MK.length]; g.fillStyle = 'rgba(150,90,255,0.45)'; mk.forEach(([x, y]) => g.fillRect(x - 1, y, 3, 1)); g.fillStyle = '#c8a8ff'; mk.forEach(([x, y]) => g.fillRect(x, y, 1, 1));
    g.fillStyle = '#f4ecff'; g.fillRect(mk[0][0], mk[0][1], 1, 1); return (cache[n] = c); }; })();
  const baseIcon = A.icon;
  A.icon = function (id) { const m = /^v4tab_(\d+)$/.exec(id || ''); if (m) return tabIcon(+m[1]); return baseIcon.apply(this, arguments); };

  // ---------------- state ----------------
  const S = () => { P.flags = P.flags || {}; const q = (P.flags.v4rq = P.flags.v4rq || { r: 0, i: 0, n: 0, lines: [] }); q.lines = q.lines || []; return q; };
  const lvl = () => RS.lvl();
  const seed = () => ((WD.meta && WD.meta.seed) | 0) || 1;
  const rng = (k) => { let st = (seed() ^ Math.imul(k + 1, 0x9e3779b1)) >>> 0; return () => { st = (Math.imul(st ^ (st >>> 15), 2246822507) + 0x7f4a7c15) >>> 0; return st / 4294967296; }; };
  const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];

  // ---------------- the quests ----------------
  // bring: materials handed to the Rune Keeper · kill: creatures (in a layer, or anywhere) · mini: a layer's mini-boss
  // find: touch a hidden wall rune · guard: a gem guardian · lev: the Abyssal Sovereign
  function questsFor(n) {
    const r = rng(n * 977), v = (a) => a + Math.floor(r() * 3), L = layerOf(n), minis = !!(WD.meta && WD.meta.v4minis && WD.meta.v4minis.some((q) => q.li === L));
    const kill = (c) => ({ k: 'kill', L, c }), find = (i) => ({ k: 'find', L, i }), mini = () => (minis ? { k: 'mini', L } : kill(20));
    switch (n) {
      case 1: return [{ k: 'bring', need: { flint: 3, rubble: 6 } }];
      case 2: return [{ k: 'bring', need: { stone: v(20), flint: 4 } }];
      case 3: return [{ k: 'kill', L: 0, c: v(8) }];
      case 4: return [{ k: 'bring', need: { iron_bar: v(5) } }];
      case 5: return [{ k: 'bring', need: { bronze_bar: v(6) } }];
      case 6: return [{ k: 'bring', need: { platinum_bar: v(6) } }];
      case 7: return [{ k: 'kill', L: 0, c: v(20) }];
      case 8: return [{ k: 'bring', need: { soul_shard: v(8), mirror_shard: 2 } }];
      case 19: return [find(0), { k: 'guard' }, kill(15)];
      case 20: return [find(1), { k: 'lev' }, kill(25)];
      default: return n % 2 ? [find(0), kill(v(10))] : [mini(), find(1)];
    }
  }
  const cur = () => { const q = S(), n = lvl() + 1; if (n > MAX || q.r !== n) return null; const list = questsFor(n); return list[q.i] || null; };

  // ---------------- activating a tablet (at the Rune Keeper, until the forges are built) ----------------
  const ACT = [null, { coins: 15 }, { coins: 30, need: { flint: 2 } }, { coins: 60, need: { stone: 15 } }, { coins: 100, need: { iron_bar: 3 } }, { coins: 150, need: { bronze_bar: 3 } },
    { coins: 220, need: { platinum_bar: 3 } }, { coins: 320, need: { soulsteel_bar: 4 } }, { coins: 500, need: { soulsteel_bar: 8, star_ember: 3 } },
    { coins: 400, need: { fangstone: 3 } }, { coins: 500, need: { coralite_bar: 8, fangstone: 3 } },
    { coins: 700, need: { leafscale: 3 } }, { coins: 900, need: { verdigrite_bar: 12, leafscale: 5 } },
    { coins: 1100, need: { magmashell: 4 } }, { coins: 1500, need: { cindrite_bar: 16, magmashell: 6 } },
    { coins: 1800, need: { gravesteel: 5 } }, { coins: 2400, need: { fossilite_bar: 20, gravesteel: 8 } },
    { coins: 2800, need: { fossilite_bar: 10, gravesteel: 4 } }, { coins: 3600, need: { nullstone_bar: 28, fangstone: 4, leafscale: 4, magmashell: 4, gravesteel: 4 } },
    { coins: 4000, need: { abyssite_bar: 12 } }, { coins: 6000, need: { v4gem_ruby: 1, v4gem_sapphire: 1, v4gem_emerald: 1, v4gem_amethyst: 1 } }];
  const needOf = (c) => Object.entries((c && c.need) || {}).filter(([id]) => has(id));
  const canPay = (c) => P.count('coin') >= c.coins && needOf(c).every(([id, k]) => P.count(id) >= k);
  const pay = (c) => { P.remove('coin', c.coins); needOf(c).forEach(([id, k]) => P.remove(id, k)); };

  // ---------------- the ancestor's voice ----------------
  const css = document.createElement('style');
  css.textContent = '#v4voice{position:fixed;left:50%;bottom:16%;transform:translateX(-50%);max-width:70vw;text-align:center;pointer-events:none;z-index:60;font:italic 600 19px/1.35 Georgia,serif;color:#dfeaff;letter-spacing:.04em;text-shadow:0 0 10px rgba(140,180,255,.9),0 0 24px rgba(90,130,255,.6),0 1px 2px #000;opacity:0;transition:opacity .5s}#v4voice.on{opacity:.92}#v4voice.hush{opacity:0!important}'
    + '#v4runes .panel{max-width:560px;width:92vw;max-height:84vh;overflow:auto}#v4runes .rn{font-size:22px;font-weight:700;letter-spacing:.03em}#v4runes .pw{display:grid;grid-template-columns:auto 1fr;gap:3px 12px;margin:8px 0 12px}'
    + '#v4runes .pw span:nth-child(odd){opacity:.7}#v4runes h4{margin:12px 0 4px;font-size:14px;opacity:.85}#v4runes .ghost{font:italic 15px/1.45 Georgia,serif;color:#cfe0ff;text-shadow:0 0 8px rgba(120,160,255,.7)}'
    + '#v4runes .ql{margin:3px 0}#v4runes .done{opacity:.45;text-decoration:line-through}';
  document.head.appendChild(css);
  const vo = el('div'); vo.id = 'v4voice'; document.body.appendChild(vo);
  const VQ = []; let vT = null;
  function whisper() { try { const AU = RW.audio; if (!AU || !AU.ctx || AU.muted) return; const C = AU.ctx, t = C.currentTime, out = AU.sfxGain || AU.master;
      const s = C.createBufferSource(); s.buffer = AU.noiseBuf; s.loop = true; const f = C.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 3; f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(300, t + 1.6);
      const g = C.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05, t + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + 1.9);
      const o = C.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(98, t); o.frequency.linearRampToValueAtTime(82, t + 1.6); const g2 = C.createGain(); g2.gain.setValueAtTime(0.0001, t); g2.gain.linearRampToValueAtTime(0.025, t + 0.4); g2.gain.exponentialRampToValueAtTime(0.0001, t + 1.8); o.connect(g2); g2.connect(out); o.start(t); o.stop(t + 1.9);
    } catch (e) { /* only a sound */ } }
  function nextVoice() { if (vT || !VQ.length) return; if (U.open && U.open !== 'inv') { vT = setTimeout(() => { vT = null; nextVoice(); }, 400); return; }   // (Caleb) waits until windows close
    vo.textContent = VQ.shift(); vo.classList.add('on'); whisper(); vT = setTimeout(() => { vo.classList.remove('on'); setTimeout(() => { vT = null; nextVoice(); }, 600); }, 3000); }
  function speak(line) { const q = S(); q.lines.push(line); if (q.lines.length > 200) q.lines.shift(); VQ.push(line); nextVoice(); save(); }

  // ---------------- the lines ----------------
  const dirWord = (x) => (x < WD.W * 0.35 ? 'toward the west' : x > WD.W * 0.65 ? 'toward the east' : 'beneath the middle of the world');
  function questLine(q, n) {
    const r = rng(n * 31 + 7), L = LAYER[q.L] || '';
    if (q.k === 'bring') return 'Lay ' + needOf(q).map(([id, k]) => k + ' ' + plural(nm(id).toLowerCase(), k)).join(' and ') + ' on the anvil. ' + pick(r, ['Learn the stone with your hands.', 'The world gives to those who break it.', 'Begin small.']);
    if (q.k === 'kill') return q.L ? 'Silence ' + q.c + ' of what crawls in the ' + L + '.' : pick(r, ['Prove your fist on ' + q.c + ' of the creatures that roam.', 'Strike down ' + q.c + ' creatures. Stone must learn to fight.']);
    if (q.k === 'mini') return 'Something great guards the ' + L + '. Break it.';
    if (q.k === 'find') { const sp = spotFor(n, q.i); return 'A rune of ours sleeps in the ' + L + ', deep in the rock' + (sp ? ', ' + dirWord(sp.x) : '') + '. Find its light.'; }
    if (q.k === 'guard') return 'The gem guardians coil around the Heart. Shatter one.';
    if (q.k === 'lev') return 'The Abyssal Sovereign still breathes. End it.';
    return '';
  }
  const TOUCH = ['We carved this before the sea came.', 'You found us. Good.', 'Our hands were stone, like yours.', 'Listen. The rock remembers.', 'Deeper, child of stone.', 'This one was cut by your blood.'];
  const TABLET = (n) => 'The ' + RUNES[n].n + ' rune is yours. Take its tablet to the forge.';

  // ---------------- wall runes: hidden deep in their layer ----------------
  const spots = {};
  function spotFor(n, i) {
    const key = seed() + ':' + n + ':' + i; if (key in spots) return spots[key];
    const Lb = RW.v3ringsLib, L = layerOf(n), j = L ? 6 - L : null, W = WD.W, H = WD.H, r = rng(n * 131 + i * 17 + 5);
    const solidAround = (x, y) => { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (!WD.solid(x + dx, y + dy)) return false; return true; };
    let out = null;
    for (let t = 0; t < 6000 && !out; t++) {
      const rings = !!(Lb && Lb.on && j != null && RW.v3ringsOn && RW.v3ringsOn()), y0 = rings ? (Lb.CUT | 0) : Math.floor(H * 0.3), x = 40 + Math.floor(r() * (W - 80)), y = Math.floor(y0 + r() * (H - y0 - 6));
      if (Lb && Lb.on && j != null && RW.v3ringsOn && RW.v3ringsOn()) { const a = Lb.regionAt(x, y), b = Lb.regionAt(x, y - 22); if (a.j !== j || b.j !== j || a.seal) continue; }
      if (WD.inb && !WD.inb(x, y)) continue;
      if (!solidAround(x, y)) continue;
      out = { x, y };
    }
    return (spots[key] = out);
  }

  // ---------------- progress ----------------
  function advance() {
    const q = S(), n = q.r, list = questsFor(n); q.i++; q.n = 0; q.lev0 = (P.flags.v3levKills | 0);
    if (q.i >= list.length) { q.r = -n; q.i = 0; P.add('v4tab_' + n, 1); speak(TABLET(n)); U.toast && U.toast('You have the ' + RUNES[n].n + ' Tablet.'); }
    else speak(questLine(list[q.i], n));
    save();
  }
  function give(n) { const q = S(); q.r = n; q.i = 0; q.n = 0; q.lev0 = (P.flags.v3levKills | 0); speak(questLine(questsFor(n)[0], n)); save(); }
  // creatures
  const baseKill = E.kill;
  E.kill = function (e) {
    const r = baseKill.apply(this, arguments);
    try { const q = cur(); if (q && e && !e.v4rqCounted) { e.v4rqCounted = 1; const sp = String(e.sp || '');
        if (q.k === 'kill') { let ok = true; if (q.L) { const rg = RW.v3ringAt && RW.v3ringAt((e.x + (e.w || 0) / 2) / TS, (e.y + (e.h || 0) / 2) / TS); ok = !!(rg && rg.j === 6 - q.L); }
          if (ok) { const s = S(); s.n++; if (s.n >= q.c) advance(); else save(); } }
        if (q.k === 'mini' && sp.indexOf('v4b_mini_' + q.L + '_') === 0) advance();
        if (q.k === 'guard' && /^v3g/.test(sp)) advance(); } } catch (x) { console.warn('v4 rune quests', x); }
    return r;
  };
  // touching wall runes, and the Sovereign's fall
  const baseUp = E.updateShots;
  E.updateShots = function () {
    const r = baseUp.apply(this, arguments);
    try { const q = cur(); if (q && !P.dead) {
        if (q.k === 'find') { const sp = spotFor(S().r, q.i); if (sp) { const c = P.center(); if (Math.hypot(c.x - (sp.x + 0.5) * TS, c.y - (sp.y + 0.5) * TS) < 1.7 * TS) { const p = c;
            RW.fx.burst && RW.fx.burst(p.x, p.y, ['#efe4ff', '#9a5aff', '#6a30d0'], 40, 160, { add: true, kind: 'glow', life: 0.8, drag: 0.92 }); RW.fx.ring && RW.fx.ring((sp.x + 0.5) * TS, (sp.y + 0.5) * TS, '#b88cff', 60, 0.6, 3);
            speak(pick(rng(S().r * 13 + q.i), TOUCH)); advance(); } } }
        if (q.k === 'lev' && (P.flags.v3levKills | 0) > (S().lev0 | 0)) advance(); } } catch (x) { /* next frame */ }
    return r;
  };
  // the faint glow through the rock
  const baseOver = RW.fx && RW.fx.drawOver;
  if (baseOver) RW.fx.drawOver = function (g, cam) {
    const r = baseOver.apply(this, arguments);
    try { const q = cur(); if (q && q.k === 'find') { const sp = spotFor(S().r, q.i); if (sp) { const ox = -Math.round(cam.x), oy = -Math.round(cam.y), X = (sp.x + 0.5) * TS + ox, Y = (sp.y + 0.5) * TS + oy;
          if (X > -200 && Y > -200 && X < g.canvas.width + 200 && Y < g.canvas.height + 200) { const t = performance.now() / 1000, open = !WD.solid(sp.x, sp.y), a = (open ? 0.5 : 0.16) * (0.7 + 0.3 * Math.sin(t * 1.6));
            g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(X, Y, 1, X, Y, 70); gr.addColorStop(0, 'rgba(170,110,255,' + a + ')'); gr.addColorStop(0.4, 'rgba(110,60,220,' + a * 0.5 + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(X - 70, Y - 70, 140, 140);
            g.globalAlpha = Math.min(1, a * 2); g.drawImage(tabIcon(S().r), Math.round(X - 16), Math.round(Y - 16), 32, 32); g.restore(); } } } } catch (x) { /* only a look */ }
    return r;
  };

  // ---------------- the Rune Keeper (the forge, until the forges are built) ----------------
  const baseTalk = U.talk;
  U.talk = function (npc) { if (npc && npc.id === 'v2_runekeeper') return keeper(); return baseTalk.apply(this, arguments); };
  function keeper() {
    U.openModal('talk'); const box = document.getElementById('talk');
    box.querySelector('.who').textContent = 'Ancient Rune Keeper';
    try { U.portrait(box.querySelector('canvas'), 'v2_runekeeper'); } catch (e) { /* fine */ }
    const says = box.querySelector('.says'), acts = box.querySelector('.acts'), extra = box.querySelector('.extra');
    const show = () => {
      acts.innerHTML = ''; extra.innerHTML = ''; const q = S(), n = lvl() + 1, L = lvl();
      extra.append(el('div', 'label', 'Your rune: ' + (L ? RUNES[L].n + ' (' + L + ' of ' + MAX + ')' : 'none yet')));
      if (n > MAX) { says.textContent = 'There is nothing left to wake. You carry every rune there is.'; }
      else if (P.count('v4tab_' + n) > 0) {
        says.textContent = 'The ' + RUNES[n].n + ' Tablet. I can wake it for you. The deep forges still sleep; until they stir, bring your tablets to me.';
        const c = ACT[n], bits = needOf(c).map(([id, k]) => k + ' ' + nm(id) + ' (' + P.count(id) + ')'); bits.push(c.coins + ' coins (' + P.count('coin') + ')');
        const row = el('div', 'trade'); row.append(el('div', null, RUNES[n].n + ' rune: breaks ' + BREAKS[n] + '.'), el('div', 'label', 'To wake it: ' + bits.join(', ') + '.'));
        const b = el('button', 'btn small primary', 'Wake the tablet'); b.type = 'button'; b.disabled = !canPay(c);
        b.onclick = () => { if (!canPay(c) || P.count('v4tab_' + n) < 1) return; pay(c); P.remove('v4tab_' + n, 1); RS.set(n);
          const pc = P.center(); RW.fx.burst(pc.x, pc.y - 6, [RUNES[n].c, '#ffffff', '#b88cff'], 40, 120, { add: true, kind: 'glow', grav: -40 }); RW.fx.ring(pc.x, pc.y, RUNES[n].c, 50, 0.6, 3); RW.fx.shake && RW.fx.shake(3, 0.3); RW.audio.sfx('crystal');
          U.banner(RUNES[n].n + ' rune', 'You can break ' + BREAKS[n] + '.'); if (n < MAX) give(n + 1); save(); show(); };
        row.append(b); extra.append(row);
      } else if (q.r !== n && q.r !== -n) { says.textContent = 'Stand still. Do you hear it? Your ancestors speak to those who will listen.'; give(n); setTimeout(show, 50); return; }
      else { const cq = cur();
        if (cq && cq.k === 'bring') { says.textContent = 'You were told what to bring. Have you brought it?';
          const ok = needOf(cq).every(([id, k]) => P.count(id) >= k); const b = el('button', 'btn small primary', 'Give ' + needOf(cq).map(([id, k]) => k + ' ' + nm(id) + ' (' + P.count(id) + ')').join(', ')); b.type = 'button'; b.disabled = !ok;
          b.onclick = () => { if (!needOf(cq).every(([id, k]) => P.count(id) >= k)) return; needOf(cq).forEach(([id, k]) => P.remove(id, k)); RW.audio.sfx('place'); advance(); show(); }; extra.append(b); }
        else { says.textContent = 'Your ancestors have set you a task. Open your runes (U) to hear it again.'; if (cq) extra.append(el('div', 'label', questLine(cq, n))); }
      }
      const rb = el('button', 'btn small', 'Runes'); rb.type = 'button'; rb.onclick = () => openRunes(); acts.append(rb);
      const bye = el('button', 'btn small', 'Goodbye'); bye.type = 'button'; bye.onclick = () => U.closeModal(); acts.append(bye);
    };
    show();
  }

  // ---------------- the Runes window ----------------
  const win = el('div', 'modal hidden-ui'); win.id = 'v4runes';
  const panel = el('div', 'panel stone'); win.append(panel); document.body.appendChild(win);
  win.addEventListener('mousedown', (e) => { if (e.target === win) U.closeModal(); });
  let tab = 'rune';
  function render() {
    panel.innerHTML = ''; const L = lvl(), q = S(), n = L + 1;
    const head = el('div', 'phead'); head.append(el('h3', null, 'Runes')); const cl = el('button', 'btn small', 'Close (U)'); cl.type = 'button'; cl.onclick = () => U.closeModal(); head.append(cl); panel.append(head);
    const tabs = el('div'); tabs.style.cssText = 'display:flex;gap:6px;margin:0 0 10px'; [['rune', 'Your rune'], ['quest', 'Quest']].forEach(([k, t]) => { const b = el('button', 'btn small' + (tab === k ? ' primary' : ''), t); b.type = 'button'; b.onclick = () => { tab = k; render(); }; tabs.append(b); }); panel.append(tabs);
    if (tab === 'quest') { questTab(L, q, n); return; }
    const rn = el('div', 'rn', L ? RUNES[L].n + ' rune' : 'No rune yet'); rn.style.color = RUNES[L].c; rn.style.textShadow = '0 0 10px ' + RUNES[L].c; panel.append(rn);
    panel.append(el('div', 'label', 'Rune ' + L + ' of ' + MAX));
    const pw = el('div', 'pw'); const row = (a, b) => pw.append(el('span', null, a), el('span', null, b));
    row('Mining strength', String(RUNES[L].p)); row('Breaks', BREAKS[L]); row('Reach', (RW.v4reach ? RW.v4reach() : 5.2).toFixed(1) + ' blocks');
    row('Light around you', L ? '+' + Math.round((0.1 + L * 0.012) * 100) + '%' : 'none'); row('Ore sense', L ? (3 + L * 1.2).toFixed(0) + ' blocks' : 'none'); panel.append(pw);
    // (Caleb 2026-12-18) only your rune and its powers here; the quest has its own tab
  }
  function questTab(L, q, n) {
    if (n > MAX) { panel.append(el('div', 'ghost', 'You carry every rune there is.')); return; }
    panel.append(el('h4', null, 'Next: ' + RUNES[n].n + ' rune'));
    if (P.count('v4tab_' + n) > 0 || q.r === -n) panel.append(el('div', 'ghost', 'You have the ' + RUNES[n].n + ' Tablet. Take it to a forge to wake it.'));
    else if (q.r !== n) panel.append(el('div', 'ghost', 'Visit a forge. Your ancestors will speak there.'));
    else questsFor(n).forEach((qq, i) => { const d = el('div', 'ghost ql' + (i < q.i ? ' done' : ''), i > q.i ? '…' : questLine(qq, n) + (i === q.i && qq.k === 'kill' ? '  (' + q.n + ' / ' + qq.c + ')' : '')); panel.append(d); });
    if (q.lines.length) { panel.append(el('h4', null, 'Words of your ancestors')); q.lines.slice().reverse().forEach((t) => panel.append(el('div', 'ghost ql', t))); }
  }
  function openRunes() { if (U.open) U.closeModal(); render(); win.classList.remove('hidden-ui'); vo.classList.add('hush'); U.open = 'v4runes'; RW.audio && RW.audio.sfx('ui'); }
  const baseOpen = U.openModal, baseClose = U.closeModal;
  U.openModal = function (id) { win.classList.add('hidden-ui'); vo.classList.toggle('hush', id !== 'inv'); return baseOpen.apply(this, arguments); };
  U.closeModal = function () { win.classList.add('hidden-ui'); vo.classList.remove('hush'); return baseClose.apply(this, arguments); };
  RW.ACTIONS && !RW.ACTIONS.some((a) => a[0] === 'runes') && RW.ACTIONS.push(['runes', 'Runes: your rune, its powers and your quest', ['KeyU']]);
  if (RW.binds && !RW.binds.runes) RW.binds.runes = ['KeyU'];
  window.addEventListener('keydown', (e) => {
    if (!RW.game || !RW.game.playing || (RW.typing && RW.typing())) return; const keys = (RW.binds && RW.binds.runes) || ['KeyU']; if (!keys.includes(e.code)) return;
    e.preventDefault(); if (U.open === 'v4runes') U.closeModal(); else if (!U.open || U.open === 'inv') openRunes();
  });
  // a button in the bag's header
  try { const ph = document.querySelector('#inv .phead'); if (ph) { const b = el('button', 'btn small', 'Runes (U)'); b.type = 'button'; b.style.marginLeft = 'auto'; b.style.marginRight = '6px'; b.onclick = () => openRunes(); ph.insertBefore(b, ph.querySelector('[data-close]')); } } catch (e) { /* fine */ }

  RW.v4rq = { state: S, questsFor, cur, give, advance, spotFor, speak, openRunes, ACT, line: questLine, needOf, canPay, pay };
  RW.v4runeBreaks = (n) => 'You can break ' + BREAKS[n] + '.';
})(window.RW);

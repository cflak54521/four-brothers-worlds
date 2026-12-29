// © 2026 Isaac Flake. All Rights Reserved.
// v4tp (this site, Caleb 2026-12-21): a Teleport tab in the F9 test menu, with a search.
//  * Every boss and mini-boss (you land in the fight), every place, town, biome, structure, waystone and person,
//    every chest and forge in the world, and every kind of enemy (the nearest one; if none is alive, one is called to you).
//  * Built from whatever this world has, so older and newer worlds both work.
(function (RW) {
  'use strict';
  const P = RW.player, WD = RW.world, E = RW.ent, TS = RW.TILE;
  if (!P || !WD || !E) return;
  const css = document.createElement('style');
  css.textContent = '#v3test .v4tabs{display:flex;gap:4px;margin:0 0 8px}#v3test .v4tabs button.on{background:#4a3a70;border-color:#c0a8ff}' +
    '#v4tp .grp{color:#c0a8ff;font-size:12px;margin:8px 0 3px;border-bottom:1px solid #3a2e58}#v4tp .it{display:flex;justify-content:space-between;align-items:center;gap:6px;padding:2px 0}' +
    '#v4tp .it span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#v4tp .it i{color:#7a6a98;font-style:normal;font-size:10px}#v4tp input{width:100%;box-sizing:border-box;margin-bottom:4px}';
  document.head.appendChild(css);
  const el = (t, txt, fn) => { const e = document.createElement(t); if (txt != null) e.textContent = txt; if (fn) e.onclick = fn; return e; };
  const say = (t) => RW.ui && RW.ui.toast && RW.ui.toast(t);
  const goTo = (x, y) => (RW.v3test && RW.v3test.goTo ? RW.v3test.goTo(Math.round(x), Math.round(y)) : false);
  const nm = (id) => (RW.SPECIES[id] && RW.SPECIES[id].name) || String(id).replace(/^v\d+b?_/, '').replace(/_/g, ' ');
  const cap = (s) => String(s || '').replace(/^./, (c) => c.toUpperCase());
  const deep = (y) => { const sea = WD.def && WD.def.sea; return sea != null ? (y > sea ? (y - sea) + ' m deep' : 'above the sea') : ''; };

  // ---------------- what you can go to ----------------
  function bosses() {
    const M = WD.meta || {}, L = [];
    if (M.arena) L.push({ n: 'The Leviathan (Heart Chamber)', x: M.arena.cx - 40, y: M.arena.cy, go() { goTo(this.x, this.y); E.boss = null; setTimeout(() => E.maybeSpawnBoss && E.maybeSpawnBoss(), 300); } });
    (M.v3lairs || []).forEach((l) => L.push({ n: nm(l.boss) + ' (' + (typeof l.ring === 'string' ? cap(l.ring) + ' ' : '') + 'boss)', x: l.x - 10, y: l.y, go() { goTo(this.x, this.y); setTimeout(() => RW.v3callBoss && RW.v3callBoss(l.boss), 300); } }));
    (M.v4minis || []).forEach((q) => { const id = 'v4b_mini_' + q.li + '_' + q.k; L.push({ n: nm(id) + ' (mini-boss' + (q.kind ? ', ' + q.kind : '') + ')', x: q.x, y: q.y + Math.max(0, (q.ry || 0) - 4), go() { goTo(this.x, this.y); } }); });
    return L;
  }
  function places() {
    const M = WD.meta || {}, L = [], add = (n, x, y) => { if (x != null && y != null) L.push({ n, x, y }); };
    if (WD.def.spawn) add('Stalagmere', WD.def.spawn.x, WD.def.spawn.y);
    if (M.starter) add('Where you start', M.starter.x, M.starter.y);
    (M.towns || []).forEach((t) => add('Town: ' + (t.name || 'town'), t.cx, t.cy));
    (M.caverns || []).forEach((c, i) => add((c.name ? c.name + ' ' : '') + '(' + c.kind + ' cavern ' + (i + 1) + ')', c.cx, c.cy));
    (M.v3ways || []).forEach((w) => add('Waystone: ' + (w.name || w.id), w.x, w.y));
    Object.entries(M.npcs || {}).forEach(([k, q]) => add('Person: ' + cap(k), q.x, q.y));
    (M.v4biomes || []).forEach((b, i) => { const B = RW.v4biomes && RW.v4biomes.B && RW.v4biomes.B[b.id || b.kind]; add('Biome: ' + ((B && B.name) || b.name || b.id || b.kind || 'biome ' + (i + 1)), b.cx != null ? b.cx : b.x, b.cy != null ? b.cy : b.y); });
    (M.v3structs || []).forEach((s, i) => add('Structure: ' + s.kind + ' ' + (i + 1), s.x + (s.w || 0) / 2, s.y + (s.h || 0) / 2));
    (M.secrets || []).forEach((s, i) => add('Secret: ' + s.kind + ' ' + (i + 1), s.x, s.y));
    (M.v3nests || []).forEach((s, i) => add('Nest ' + (i + 1), s.x, s.y));
    (M.v4falls || []).forEach((f, i) => add('Great waterfall ' + (i + 1), f.x, f.fy - 4));
    (M.waterfalls || []).forEach((f, i) => add('Waterfall ' + (i + 1) + (f.kind ? ' (' + f.kind + ')' : ''), f.x, f.y1 - 2));
    if (M.v4hall) add('The hall', M.v4hall.x, M.v4hall.floorY - 2);
    if (M.portal) add('Town portal', M.portal.x, M.portal.y);
    if (M.duatStone) add('Duat Stone', M.duatStone.x, M.duatStone.y);
    if (M.v3cauldron) add('Cauldron', M.v3cauldron.x, M.v3cauldron.y);
    if (M.v3shaft) add('Ring shaft', M.v3shaft.x, M.v3shaft.y0 - 4);
    if (M.v3altar) add('Altar', M.v3altar.x, M.v3altar.y);
    if (M.riftAt) add('The rift', M.riftAt.x, M.riftAt.y);
    if (M.arena) add('Heart Chamber', M.arena.cx - 40, M.arena.cy);
    Object.entries(M.special || {}).forEach(([k, v]) => { const [x, y] = k.split(',').map(Number); add('Special: ' + String(v).replace(/_/g, ' '), x, y); });
    const RL = RW.v3ringsLib; if (RL && RW.v3ringsOn && RW.v3ringsOn()) [['Coral Caverns', 5], ['Kelp Grottos', 4], ['Scald Vents', 3], ['Boneyard Hollows', 2], ['Hollow Dark', 1]].forEach(([n, j]) => { try { add('Layer: ' + n, Math.round(RL.CX), RL.midOf(j)); } catch (e) { /* */ } });
    (M.v4pocket || M.v4pockets || []).forEach && (M.v4pocket || M.v4pockets || []).forEach((h, i) => add('Rune hall ' + (i + 1), h.x, h.y));
    return L;
  }
  // (Caleb 2026-12-23) every biome, grand or small, landing on its floor
  function biomes() { const L = [], B = RW.v4biomes && RW.v4biomes.B; (WD.meta && WD.meta.v4biomes || []).forEach((b, i) => { const d = B && B[b.id]; if (!d) return; const nm2 = (d.grand ? 'Grand: ' : '') + (d.name || b.id);
      L.push({ n: nm2, x: b.x, y: b.y, go() { let x = b.spots && b.spots[0] ? b.spots[0][0] : b.x, y = b.spots && b.spots[0] ? b.spots[0][1] - 2 : b.y; if (!(b.spots && b.spots[0])) { for (let yy = b.y - Math.round(b.ry * 0.5); yy < b.y + b.ry; yy++) { const q = RW.TILES[WD.get(x, yy + 1)], q0 = RW.TILES[WD.get(x, yy)]; if (q && q.solid && q0 && !q0.solid) { y = yy - 1; break; } } }
        goTo(x, y); say('Teleported: ' + nm2); } }); }); L.sort((a, b) => a.n.localeCompare(b.n)); return L; }
  function legendary() { const L = [];
    // (Caleb 2026-12-25) the secret altar room, where the legendary weapons are made: the room itself, or the cracked wall that hides it
    if (RW.v4town && WD.def.id === 'rock') L.push({ n: 'Stalagmere, the new town of the hunters', x: 0, y: 0, go() { if (RW.v4town.inside()) RW.v4town.leave(); else RW.v4town.enter(); } });
    { const AL = RW.v4altar; if (AL && WD.def.id === 'rock') { const st = () => { let s = AL.state; if (!s && AL.put()) s = AL.state; return s; }, wall = (then) => { if (AL.inside()) { say('You are there already.'); return; } const s = st(); if (!s) { say('This world has no altar room.'); return; } goTo(s.x - s.side * 2, s.y - 1); if (then) then(); }; L.push({ n: 'Legendary altar room (you land inside)', go() { wall(() => setTimeout(() => { if (!AL.inside()) AL.enter(); say('Teleported: legendary altar room'); }, 250)); } }, { n: 'Legendary altar: the cracked wall that hides it', go() { wall(() => say('Teleported: the cracked wall')); } }); } }
    return L; }
  let chestCache = null;
  function chests() {
    if (chestCache && chestCache.w === WD.meta) return chestCache.L;
    const L = [], TL = RW.TILES, W = WD.W || (WD.def.size && WD.def.size[0]) || 1280, H = WD.H || (WD.def.size && WD.def.size[1]) || 1880, want = new Map();
    TL.forEach && TL.forEach((t, i) => { if (t && /chest|forge|anvil/.test(t.key || '') && !/_open$/.test(t.key || '')) want.set(i, t); });
    if (!TL.forEach) Object.keys(TL).forEach((i) => { const t = TL[i]; if (t && /chest|forge|anvil/.test(t.key || '')) want.set(+i, t); });
    const seen = new Set();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const id = WD.get(x, y), t = want.get(id); if (!t) continue; const k = t.key + ':' + (x >> 1) + ',' + (y >> 1); if (seen.has(k)) continue; seen.add(k); seen.add(t.key + ':' + ((x + 1) >> 1) + ',' + (y >> 1));
      L.push({ n: (t.name || t.key) , x, y: y - 1, sort: y }); }
    (WD.meta.v4forges || []).forEach((f) => L.push({ n: 'Forge: ' + cap(f.kind), x: f.anvil ? f.anvil.x + 2 : f.x, y: f.floorY ? f.floorY - 2 : f.y, sort: f.y }));
    L.sort((a, b) => a.sort - b.sort); const cnt = {}; L.forEach((q) => { cnt[q.n] = (cnt[q.n] || 0) + 1; q.n += ' ' + cnt[q.n]; });
    chestCache = { w: WD.meta, L }; return L;
  }
  function enemies() {
    const L = [], live = (E.enemies || []).filter((e) => e && !e.dead && e.hp > 0);
    Object.keys(RW.SPECIES).forEach((id) => { const s = RW.SPECIES[id]; if (!s || /dummy/i.test(id) || !/^(enemy|boss|critter)$/.test(s.role || '') || (s.world && WD.def && s.world !== WD.def.id && !/^v[34]/.test(id))) return;
      L.push({ n: s.name || id, id, enemy: true, go() { const c = { x: P.x, y: P.y }; let best = null, bd = 1e18; live.concat((E.enemies || []).filter((e) => e && !e.dead)).forEach((e) => { if ((e.sp || e.species || e.id) !== id) return; const d = (e.x - c.x) ** 2 + (e.y - c.y) ** 2; if (d < bd) { bd = d; best = e; } });
        if (best) { goTo(best.x / TS - 6 * (Math.sign(best.x - P.x) || 1), best.y / TS); say('Teleported next to a ' + this.n); }
        else { const zs = (s.spawn && s.spawn.zones) || [], spot = zs.length ? homeOf(zs) : null;   /* (Caleb 16:0x) none alive: take me where it lives and spawn one there */
          if (spot) goTo(spot.x, spot.y);
          setTimeout(() => { const e = E.spawnEnemy && E.spawnEnemy(id, P.x + (P.face || 1) * 90, P.y - 20); if (e) { e.provoked = true; say(spot ? 'Took you to ' + ((WD.def.zones[spot.z] || {}).name || 'where it lives') + ' and woke a ' + this.n : 'No home found for ' + this.n + ': called one to you'); } else say('Could not find or call a ' + this.n); }, 250); } } }); });
    L.sort((a, b) => a.n.localeCompare(b.n)); return L;
  }
  // an open spot in one of these zones, the nearest of many random tries
  function homeOf(zs) { const W = WD.W || 1280, H = WD.H || 1880, px = P.x / TS, py = P.y / TS; let best = null, bd = 1e18;
    for (let i = 0; i < 6000; i++) { const x = 2 + Math.floor(Math.random() * (W - 4)), y = 2 + Math.floor(Math.random() * (H - 4)); let z; try { z = WD.zoneAt(x, y); } catch (e) { continue; } if (!zs.includes(z)) continue;
      const t = RW.TILES[WD.get(x, y)], t2 = RW.TILES[WD.get(x, y - 1)]; if (!t || !t2 || t.solid || t2.solid) continue; const d = (x - px) ** 2 + (y - py) ** 2; if (d < bd) { bd = d; best = { x, y, z }; } }
    return best; }

  // ---------------- the tab ----------------
  let tab = 'test', q = '';
  function panel(box) {
    const wrap = el('div'); wrap.id = 'v4tp';
    const inp = el('input'); inp.placeholder = 'Search: boss, chest, town, geode, crab...'; inp.value = q; wrap.append(inp);
    const list = el('div'); wrap.append(list);
    const groups = [...(RW.v4speed ? [['Why does it lag?', () => [{ n: 'Speed test (40 seconds, then take a picture)', go: () => { box.classList.add('hide'); RW.v4speed.run(); } }]]] : []), ['Legendary weapons', legendary], ...(RW.v4trialgo ? [["The sword's trial (to try it out)", RW.v4trialgo.list]] : []), ['Biomes (you land on the floor)', biomes], ['Bosses and mini-bosses (you land in the fight)', bosses], ['Places', places], ['Chests and forges', chests], ['Enemies (the nearest one)', enemies]];
    const data = groups.map(([g, f]) => { let L = []; try { L = f(); } catch (e) { console.warn('v4tp', g, e); } return [g, L]; });
    function draw() { list.innerHTML = ''; const s = q.trim().toLowerCase(); let shown = 0;
      data.forEach(([g, L]) => { const M = L.filter((it) => !s || it.n.toLowerCase().includes(s) || g.toLowerCase().includes(s)); if (!M.length) return; { const gd = el('div', g + ' (' + M.length + ')'); gd.className = 'grp'; list.append(gd); }
        M.slice(0, s ? 400 : 60).forEach((it) => { const r = el('div'); r.className = 'it'; const sp = el('span', it.n); sp.title = it.n; r.append(sp); if (it.y != null) r.append(el('i', deep(it.y)));
          r.append(el('button', 'Go', () => { try { if (it.go) it.go(); else { goTo(it.x, it.y); say('Teleported: ' + it.n); } } catch (e) { say('Could not teleport: ' + e.message); } })); list.append(r); shown++; });
        if (!s && M.length > 60) { const m2 = el('div', '... ' + (M.length - 60) + ' more: type to search'); m2.className = 'lab'; list.append(m2); } });
      if (!shown) list.append(el('div', 'Nothing matches "' + q + '"')); }
    inp.oninput = () => { q = inp.value; draw(); }; ['keydown', 'keyup', 'keypress'].forEach((ev) => inp.addEventListener(ev, (e) => { if (e.code !== 'F9' && e.code !== 'Escape') e.stopPropagation(); }));   /* typing here doesn't move you */ draw(); setTimeout(() => inp.focus(), 0);
    return wrap;
  }
  function decorate() {
    const box = document.getElementById('v3test'); if (!box || box.querySelector('.v4tabs')) return;
    const bar = el('div'); bar.className = 'v4tabs';
    const mk = (k, t) => { const b = el('button', t, () => { tab = k; box.querySelectorAll('.v4tabs, #v4tp').forEach((n) => n.remove()); decorate(); }); if (tab === k) b.className = 'on'; return b; };
    bar.append(mk('test', 'Test'), mk('tp', 'Teleport'));
    const h = box.querySelector('h3'); if (h) h.after(bar); else box.prepend(bar);
    const kids = [...box.children].filter((n) => n !== bar && n.tagName !== 'H3');
    kids.forEach((n) => { if (n.dataset.v4keep == null) n.dataset.v4keep = n.style.display || ''; n.style.display = tab === 'tp' ? 'none' : n.dataset.v4keep; });
    if (tab === 'tp') { const pn = panel(box); bar.after(pn); const close = el('button', 'Close (F9)', () => box.classList.add('hide')); close.style.marginTop = '8px'; pn.append(close); }
  }
  const mo = new MutationObserver(() => decorate());
  const hook = setInterval(() => { const box = document.getElementById('v3test'); if (!box) return; clearInterval(hook); mo.observe(box, { childList: true }); decorate(); }, 300);
  RW.v4tp = { biomes, bosses, places, chests, enemies, show: () => { tab = 'tp'; RW.v3test && RW.v3test.open(); } };
})(window.RW);

// © 2026 Isaac Flake. All Rights Reserved.
// v4class (this site, Caleb 2026-12-27: "make it so each one is a class"; "the weapon classes like magic, ranger and melee make each body type have bonuses for each class"):
// THE BODY OF A NEW ROCK HERO IS ITS CLASS. Each one is better or worse with close weapons, bows and magic, and has its own health, speed, mana, mining and luck.
// A class grows: enemies and mining give experience, up to level 20. Every level makes its bonuses a little stronger. Old heroes (no `nr` in their look) have no class.
// RW.v4class: LIST, of(), kind(itemId), level(), add(xp).
(function (RW) {
  'use strict';
  const P = RW.player, E = RW.ent, U = RW.ui; if (!P || !E) return;
  // melee, bow, magic: damage. hp, spd, mana, mine: times. luck: the chance that an enemy leaves its things twice
  const LIST = {
    golem: { n: 'Golem', short: 'most health, slow', best: 'melee', melee: 1.15, bow: 0.85, magic: 0.9, hp: 1.4, spd: 0.88 },
    jagged: { n: 'Shardling', short: 'best with bows', best: 'bow', melee: 1, bow: 1.25, magic: 0.85, hp: 1.05, spd: 1.03 },
    cute: { n: 'Pebble', short: 'fast, lucky miner', best: 'bow', melee: 0.9, bow: 1.1, magic: 1, hp: 0.9, spd: 1.12, mine: 1.3, luck: 0.25 },
    knight: { n: 'Dark Knight', short: 'best with swords', best: 'melee', melee: 1.3, bow: 0.8, magic: 0.85, hp: 1.1 },
    wizard: { n: 'Wizard', short: 'strongest magic', best: 'magic', melee: 0.75, bow: 0.95, magic: 1.35, hp: 0.75, mana: 1.6 },
    beast: { n: 'Beast', short: 'runs fastest', best: 'melee', melee: 1.15, bow: 0.75, magic: 0.8, spd: 1.28 },
    float: { n: 'Runestone', short: 'magic and bows', best: 'magic', melee: 0.85, bow: 1.15, magic: 1.15, hp: 0.9, mana: 1.25 } }, NAME = { melee: 'close weapons', bow: 'bows', magic: 'magic' }, pc = (v) => (v > 1 ? '+' : '') + Math.round((v - 1) * 100) + '%';
  Object.values(LIST).forEach((c) => { const g = [], b = []; ['melee', 'bow', 'magic'].forEach((k) => { if (c[k] !== 1 && c[k]) (c[k] > 1 ? g : b).push(pc(c[k]) + ' ' + NAME[k]); }); [['hp', 'health'], ['spd', 'speed'], ['mana', 'mana'], ['mine', 'mining']].forEach(([k, n]) => { if (c[k]) (c[k] > 1 ? g : b).push(pc(c[k]) + ' ' + n); }); if (c.luck) g.push('+' + Math.round(c.luck * 100) + '% more loot'); c.lines = [g.join(', '), b.join(', ')].filter(Boolean); });
  const of = () => { const n = P.species === 'rock' && P.look && P.look.nr; return n ? LIST[n.body] || LIST.golem : null; };
  const kind = (id) => { const i = RW.ITEMS[id]; if (!i || i.kind !== 'weapon') return null; if (i.ranged || /bow|sling/.test(id) || id === 'v4_lastconst') return 'bow'; if (i.v2style || i.v3lantern || (i.v3shot && !/gravewake|silentfathom/.test(id)) || /staff|codex|wand|tome|orb/.test(id)) return 'magic'; return 'melee'; };
  // ---- experience: level n needs 60 n (n + 1) / 2
  let xp = 0; const need = (l) => 30 * l * (l + 1), level = () => { let l = 0; while (l < 20 && xp >= need(l + 1)) l++; return l; }, grow = (v) => (v > 1 ? v + level() * 0.01 : v);
  function add(n) { if (!of()) return; const a = level(); xp += n; const b = level(); if (b > a) { try { U.banner && U.banner(of().n + ' level ' + b, 'Your bonuses grow'); RW.audio.sfx('levelup'); } catch (e) { /* */ } if (P.maxHp) P.hp = Math.min(P.maxHp(), P.hp + 20); } }
  const wrap = (k, f) => { const b = P[k]; if (typeof b !== 'function') return; P[k] = function () { const v = b.apply(this, arguments), c = of(); return c ? f(v, c) : v; }; };
  wrap('dmgMul', (v, c) => { const h = P.held && P.held(), t = h && kind(h.id); return t && c[t] ? v * grow(c[t]) : t ? v : v * (c.melee > 1 ? grow(c.melee) : 1); }); wrap('maxHp', (v, c) => (c.hp ? Math.round(v * grow(c.hp)) : v)); wrap('maxMana', (v, c) => (c.mana ? Math.round(v * grow(c.mana)) : v)); wrap('spdMul', (v, c) => (c.spd ? v * c.spd : v)); wrap('mineMul', (v, c) => (c.mine ? v * grow(c.mine) : v));
  { const b = E.kill; E.kill = function (e) { const was = e && e.dead, n0 = E.drops ? E.drops.length : 0, r = b.apply(this, arguments); try { if (e && !was && e.dead && !e.friendly && !e.dummy && !e.harmless && of()) { add(Math.max(2, Math.min(400, Math.round(Math.sqrt(e.maxhp || 20))))); const c = of(); if (c.luck && E.drops && Math.random() < c.luck) E.drops.slice(n0).forEach((d) => { const q = Object.assign({}, d); q.x += (Math.random() - 0.5) * 14; q.vy = -120; E.drops.push(q); }); } } catch (er) { /* */ } return r; }; }
  { const b = P.mineTile; if (b) P.mineTile = function () { const W = RW.world, r = b.apply(this, arguments); if (P.mine && P.mine.done) add(0); void W; return r; }; }
  (function hook() { const G = RW.game; if (!G || !G.snapshot || !G.load) { setTimeout(hook, 30); return; } const s = G.snapshot, l = G.load; G.snapshot = function () { const o = s.apply(this, arguments); if (o && typeof o === 'object') o.v4cls = xp; return o; }; G.load = function (o) { xp = (o && +o.v4cls) || 0; return l.apply(this, arguments); }; const n = G.newCharacter; if (n) G.newCharacter = function () { xp = 0; const r = n.apply(this, arguments); P.hp = P.maxHp(); return r; }; })();
  RW.v4class = { LIST, of, kind, level, need, add, get xp() { return xp; }, set xp(v) { xp = v; } };
})(window.RW = window.RW || {});

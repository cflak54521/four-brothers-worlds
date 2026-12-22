// © 2026 Isaac Flake. All Rights Reserved.
const { open } = require('./sitegame.js');
module.exports = async function arena(o) { const G = await open(o), p = G.p;
  await p.waitForFunction(() => window.RW && RW.world && RW.world.fg && !(window.V4Load && V4Load.covering), null, { timeout: 90000 }); await p.waitForTimeout(1500);
  await p.evaluate(async () => { window.__v3direct = true; window.__v4noTravel = true; const P = RW.player; try { RW.audio.muted = true; } catch (e) {} P.species = 'rock'; P.look = RW.art.defaultLook('rock'); P.name = 'Tester'; P.world = P.startWorld = 'rock'; await RW.game.enterWorld('rock'); await RW.game.start(); });
  await p.waitForFunction(() => RW.game.playing && !(window.V4Load && V4Load.covering), null, { timeout: 90000 });
  await p.waitForTimeout(1500);
  await p.evaluate(() => { const P = RW.player; document.querySelectorAll('.v3cut,.dlg').forEach((e) => e.remove()); RW.v4arena.enter(); P.inv[0] = { id: 'v4_lastconst', n: 1 }; P.sel = 0; RW.ui.dirty && RW.ui.dirty(); });
  await p.waitForTimeout(1200); return G; };

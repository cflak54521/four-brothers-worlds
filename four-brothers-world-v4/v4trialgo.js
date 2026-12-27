// © 2026 Isaac Flake. All Rights Reserved.
// v4trialgo (this site, Caleb 2026-12-25: "Hidden button in the F9 menu"): jump straight to any part of the sword's trial to try it out: the city,
// the knight, the harbor, the whale and each of its weak places, the stomach. Each starts the way the trial itself starts it. Your world, bag and save
// are set aside while you are in there and come back when you leave or die, as always in the trial.
// RW.v4trialgo.go(part, n) / list() for the F9 menu (v4tp.js).
(function (RW) {
  'use strict';
  const P = RW.player, TR = RW.v4trial, U = RW.ui; if (!P || !TR || !RW.v4ship || !RW.v4shipwhale || !RW.v4harbor || !RW.v4climb || !RW.v4stomach || !RW.v4whalecity) return;
  const say = (t) => U && U.toast && U.toast(t);
  // your own things (Caleb 12-25: "My own bag and weapons"): copies, so nothing you use up in here is gone afterwards. The city itself starts with nothing, as the trial does
  const copy = (q) => (q ? JSON.parse(JSON.stringify(q)) : null);
  function gear() { const o = TR.IN.o; P.inv = o.inv.map(copy); P.armor = Object.assign({}, o.armor); P.sel = o.sel || 0; P.hp = P.maxHp(); P.mana = P.maxMana(); U && U.dirty && U.dirty(); }
  // (12-26: "one long freeze when I jump there") the whale is painted a little at a time behind this picture, with a bar that shows how far it is
  let box = null, busy = 0; function bar(k, t) { if (k == null) { if (box) box.remove(); box = null; return; } if (!box) { box = document.createElement('div'); box.id = 'v4trialwait'; box.style.cssText = 'position:fixed;inset:0;z-index:60;background:#04121a;color:#d8ecec;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;font:28px VT323,monospace;image-rendering:pixelated'; box.innerHTML = '<div></div><div style="width:360px;height:22px;border:4px solid #2a7c86;padding:3px"><div style="height:100%;width:0;background:#7cc4c4"></div></div><div></div>'; document.body.appendChild(box); } const [a, b, c] = box.children; a.textContent = t; b.firstChild.style.width = Math.round(k * 100) + '%'; c.textContent = Math.round(k * 100) + '%'; }
  const slices = (id, f, k0, k1, part, t) => new Promise((ok, no) => { const go = () => { if (id !== busy || !TR.inside()) return no(new Error('stopped')); let d = false; try { d = f(60); } catch (e) { return no(e); } bar(k0 + (k1 - k0) * Math.min(1, part()), t); if (d) ok(); else setTimeout(go, 0); }; go(); });
  async function go(part, n) { const N = RW.net; if (N && N.transport === 'p2p') { say('The trial can only be tried when you play alone.'); return false; } if (TR.inside()) TR.leave(false); if (!TR.enter()) { say('You cannot start the trial here.'); return false; } const I = TR.IN, C = RW.v4whalecity, W4 = RW.v4shipwhale, id = ++busy; I.t = 9; if (part === 'city') return true; gear(); if (RW.v4quest && part !== 'knight') RW.v4quest.give(part);
    if (part === 'knight') { const B = I.bell; I.rung = 8.15; P.x = B.x - I.L.sg * 40; P.y = B.fl - P.h - 2; P.vx = P.vy = 0; RW.cam.x = P.x - RW.view.w / 2; RW.cam.y = P.y - RW.view.h / 2; return true; }
    const whale = part === 'whale' || part === 'canyon'; try { RW.v4hold = true; bar(0, 'The Livyatan is coming...'); await slices(id, (ms) => C.work(ms), 0, whale ? 0.3 : 0.9, () => C.part, 'The Livyatan is coming...'); I.rung = 60; I.up = true; I.dark = 0; if (!C.rise(1)) { say('The whale is not ready.'); return false; }
      if (part === 'stomach') return RW.v4stomach.begin(I, () => TR.leave(true));
      if (part === 'harbor') return RW.v4harbor.begin(I, RW.v4harbor.onWake);
      let st = 0; await slices(id, (ms) => W4.work(ms), 0.3, 0.98, () => { const a = W4.pic ? 1 : W4.at, b = W4.poses ? W4.poses() : 1; st = 0.8 * a + 0.2 * b; return st; }, 'The Livyatan is coming...');
      RW.v4ship.begin(I); if (!W4.begin()) return false; const Q = W4.Q; Q.ay += 60; Q.wait = 14; const cn = part === 'canyon'; if (cn) n = 1; else Q.canyon = 1;
      if (n != null) { W4.weakSpot(); RW.v4climb.W.forEach((q, i) => { if (i < n) { q.gone = true; q.hp = 0; } }); const w = W4.weakSpot(); if (w) { Q.ax = w[0]; Q.ay = w[1]; } Q.wp = 25.5; Q.wait = 40; const gx = RW.v4shipart.GUNS[1]; P.x = RW.v4ship.X(gx) - P.w / 2; P.y = RW.v4ship.Y(RW.v4shipart.topAt(gx)) - P.h - 2; } else Q.canyon = 0; if (cn) { const [wx, wy] = RW.v4shipart.wagon ? [340, 280] : [130, 248]; P.x = RW.v4ship.X(wx) - P.w / 2; P.y = RW.v4ship.Y(wy) - P.h - 2; RW.v4canyon && RW.v4canyon.start(); } return true; }
    finally { if (id === busy) { bar(null); RW.v4hold = false; } } }
  const L = [['The Sunken City (you wake up)', 'city'], ['The knight of the bell', 'knight'], ['The harbor and the old ship', 'harbor'], ['The whale beside the ship', 'whale'], ['The whale: 1st weak place (tail)', 'whale', 0], ['The whale: down the giant canyon', 'canyon'], ['The whale: 2nd weak place (back)', 'whale', 1], ['The whale: 3rd weak place (side)', 'whale', 2], ['The whale: 4th weak place (head), then it swallows you', 'whale', 3], ['Inside its stomach', 'stomach']];
  const run = (t, a) => { say('One moment: ' + t); setTimeout(() => { go(...a).catch((e) => { bar(null); if (e.message === 'stopped') return; console.error('v4trialgo', e); say('That did not work: ' + e.message); }); }, 60); };
  RW.v4trialgo = { go, list: () => { const o = L.map(([t, ...a]) => ({ n: t, go: () => run(t, a) })); if (TR.inside()) o.unshift({ n: 'Leave the trial (back to where you were)', go: () => TR.leave(false) }); return o; } };
})(window.RW);

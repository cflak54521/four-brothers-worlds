// © 2026 Isaac Flake. All Rights Reserved.
// v4mute (this site, Caleb 2026-12-24: "only for the foresty biomes jsut make them elss vibrant and mroe fiftting with the cave like", "dont make them just darker make them less vibrant and alive"):
//  * In the forest biomes the blocks, trees and what is far behind lose part of their colour and get the dark tone of cave rock.
//    You, monsters, weapons and magic keep theirs. All other places stay as they are.
//  * Only looks: no block changes. FO: per biome [how much colour goes, the tone it is multiplied with, how strongly].
(function (RW) {
  'use strict';
  const FX = RW.fx, WD = RW.world, TS = RW.TILE || 16; if (!FX || !WD) return;
  const FO = { mushforest: [0.5, '#a8a49e', 0.4], weepforest: [0.62, '#9aa0a2', 0.45], cherrygrove: [0.52, '#a89ea2', 0.45], plains: [0.55, '#a2a298', 0.45], lilylake: [0.55, '#9aa09e', 0.45] }, api = RW.v4mute = { FO, on: true, k: 1 };
  // the part of the screen inside a biome, row by row in steps of 6, softer at its edge
  function area(g, b, cam, grow, vw, vh) { for (let y = 0; y < vh; y += 6) { const e = (y + 3 + cam.y - b.y * TS) / (b.ry * TS * grow); if (Math.abs(e) >= 1) continue; const w = Math.sqrt(1 - e * e) * b.rx * TS * grow, c = b.x * TS - cam.x, x0 = Math.max(0, Math.round((c - w) / 6) * 6), x1 = Math.min(vw, Math.round((c + w) / 6) * 6); if (x1 > x0) g.fillRect(x0, y, x1 - x0, 6); } }
  function tone(g, cam, light) { const L = WD.meta && WD.meta.v4biomes, vw = RW.view.w, vh = RW.view.h; if (!L || !WD.def || WD.def.id !== 'rock') return; for (const b of L) { const f = FO[b.id]; if (!f || Math.abs(b.x * TS - cam.x - vw / 2) > b.rx * TS * 1.05 + vw / 2 || Math.abs(b.y * TS - cam.y - vh / 2) > b.ry * TS * 1.05 + vh / 2) continue; g.save(); for (let i = 0; i < 3; i++) { const gr = 1.03 - i * 0.03, k = api.k * (light ? 0.35 : 1); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.globalAlpha = 1 - Math.pow(1 - f[0] * k, 1 / 3); area(g, b, cam, gr, vw, vh); if (light) continue; g.globalCompositeOperation = 'multiply'; g.fillStyle = f[1]; g.globalAlpha = 1 - Math.pow(1 - f[2] * k, 1 / 3); area(g, b, cam, gr, vw, vh); } g.restore(); } }
  { const b = FX.drawUnder; FX.drawUnder = function (g, cam) { if (api.on && WD.fg) try { tone(g, cam, false); } catch (e) { g.restore(); } return b.apply(this, arguments); }; }
  { const b = FX.drawOver; FX.drawOver = function (g, cam) { if (api.on && WD.fg) try { tone(g, cam, true); } catch (e) { g.restore(); } return b.apply(this, arguments); }; }   // the coloured light of these places too, a little
})(window.RW = window.RW || {});

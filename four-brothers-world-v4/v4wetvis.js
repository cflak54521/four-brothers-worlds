// © 2026 Isaac Flake. All Rights Reserved.
// (this site) Underwater, the hero and whatever they hold were drawn first and then covered by the water and the
// cave darkness, so weapons faded out. Now, while you're in water, the hero (with the held weapon and its glow)
// is drawn once, after the water and the light, with a light blue tint so it still looks wet. Loaded last.
(function (RW) {
  const E = RW.ent, WD = RW.world, P = RW.player;
  if (!E || !E.drawPlayer || !RW.fx) return;
  const ON = { tint: 'rgba(40,120,170,0.16)' };
  RW.v4wetvis = ON;
  let inFrame = false, late = null, lay = null, mainG = null, wetNow = false; const queue = [];
  // other files can hand over a drawing (an aura, say) to go above the water too: returns false when not underwater
  ON.later = (fn) => { if (!inFrame || !wetNow || ON.off === true) return false; queue.push(fn); return true; };
  const wet = () => { try { if (P.water) return true; const s = P.scale ? P.scale() : 1; return WD.isWaterAt(P.x + P.w / 2, P.y + P.h * 0.2 * s); } catch (e) { return false; } };
  const baseDP = E.drawPlayer;
  E.drawPlayer = function (g, cam, p, look, opts) {
    if (inFrame && wetNow && !late && g === mainG && p === P && RW.game && RW.game.playing && ON.off !== true) {
      late = { g, args: Array.prototype.slice.call(arguments), m: g.getTransform() };   /* drawn after the water instead */
      return;
    }
    return baseDP.apply(this, arguments);
  };
  const bU = RW.fx.drawUnder;
  RW.fx.drawUnder = function (g) { inFrame = true; late = null; queue.length = 0; mainG = g; wetNow = !!(RW.game && RW.game.playing && !P.dead && wet()); return bU.apply(this, arguments); };
  const bO = RW.fx.drawOver;
  RW.fx.drawOver = function (g) {
    const L = late || (queue.length ? { g, args: null, m: g.getTransform() } : null); late = null; inFrame = false; const Q = queue.splice(0);
    if (L) {
      try {
        const cv = L.g.canvas;
        if (!lay) { lay = document.createElement('canvas'); }
        if (lay.width !== cv.width || lay.height !== cv.height) { lay.width = cv.width; lay.height = cv.height; }
        const h = lay.getContext('2d');
        h.setTransform(1, 0, 0, 1, 0, 0); h.globalAlpha = 1; h.globalCompositeOperation = 'source-over'; h.filter = 'none'; h.clearRect(0, 0, lay.width, lay.height);
        h.imageSmoothingEnabled = false; h.setTransform(L.m);
        Q.forEach((fn) => { h.save(); try { fn(h); } catch (e) { /* only a look */ } h.restore(); h.setTransform(L.m); });
        if (L.args) { const a = L.args.slice(); a[0] = h; baseDP.apply(E, a); }
        h.setTransform(1, 0, 0, 1, 0, 0); h.globalAlpha = 1; h.filter = 'none'; h.globalCompositeOperation = 'source-atop'; h.fillStyle = ON.tint; h.fillRect(0, 0, lay.width, lay.height); h.globalCompositeOperation = 'source-over';
        L.g.save(); L.g.setTransform(1, 0, 0, 1, 0, 0); L.g.globalAlpha = 1; L.g.globalCompositeOperation = 'source-over'; L.g.filter = 'none'; L.g.imageSmoothingEnabled = false; L.g.drawImage(lay, 0, 0); L.g.restore();
      } catch (e) { /* never break the frame */ }
    }
    return bO.apply(this, arguments);
  };
})(window.RW);

// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere (this site, Caleb 2026-12-20: "make all the text in the game pixelated", like Terraria's text):
//  * Menus, buttons and banners: font smoothing off (hard pixel edges on a Mac), and a thin dark outline round all the
//    text, menus too. Panels stay see-through: only the letters change.
//  * Text drawn in the world (R: Talk, damage numbers, labels): each piece is drawn once off screen, every pixel made
//    fully on or off (no soft edge), kept, and stamped where it belongs.
(function (RW) {
  'use strict';
  if (!RW) return;
  const on = () => { try { return !RW.store || RW.store.get('v4_pixtext', true) !== false; } catch (e) { return true; } };
  // ---------------- the page's text ----------------
  const st = document.createElement('style'); st.id = 'v4pixtextcss';
  st.textContent = 'html.v4pix, html.v4pix * { -webkit-font-smoothing: none; -moz-osx-font-smoothing: unset; font-smooth: never; text-rendering: optimizeSpeed; }\n'
    + 'html.v4pix body, html.v4pix body *'   /* (Caleb) the outline everywhere, menus too */
    + ' { text-shadow: 1px 0 0 #000, -1px 0 0 #000, 0 1px 0 #000, 0 -1px 0 #000, 1px 1px 0 #000, -1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000 !important; }';
  document.head.append(st);
  const apply = () => document.documentElement.classList.toggle('v4pix', on());
  apply(); setInterval(apply, 1000);
  // ---------------- text drawn on the game canvas ----------------
  const proto = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype; if (!proto || proto.__v4pix) return; proto.__v4pix = true;
  const bFill = proto.fillText, CACHE = new Map();
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };
  proto.fillText = function (txt, x, y, maxW) {
    try {
      if (!this.canvas || this.canvas.id !== 'game' || maxW != null || typeof this.fillStyle !== 'string' || !on() || !Number.isFinite(x) || !Number.isFinite(y)) return bFill.apply(this, arguments);
      const s = String(txt); if (!s) return;
      const m = this.getTransform(), sc = Math.max(1, Math.hypot(m.a, m.b)), al = this.textAlign, bl = this.textBaseline;
      // (this site, 12-22: lag) text that fades: the letters are painted once and only drawn fainter, not painted again for every step of the fade
      const fa = /^rgba\((\d+, \d+, \d+), ([\d.]+)\)$/.exec(this.fillStyle), col = fa ? 'rgb(' + fa[1] + ')' : this.fillStyle, ga = this.globalAlpha;
      const key = this.font + '|' + col + '|' + s + '|' + sc.toFixed(2) + '|' + al + '|' + bl + '|' + this.direction;
      let it = CACHE.get(key);
      if (!it) {
        const mt = this.measureText(s), fpx = parseFloat((this.font.match(/(\d+(?:\.\d+)?)px/) || [0, 12])[1]) || 12, pad = 3;
        const asc = mt.actualBoundingBoxAscent || fpx, desc = mt.actualBoundingBoxDescent || fpx * 0.3, left = mt.actualBoundingBoxLeft || 0, right = mt.actualBoundingBoxRight || mt.width;
        const w = Math.ceil((left + right + pad * 2) * sc), h = Math.ceil((asc + desc + pad * 2) * sc), c = mk(w, h), g = c.getContext('2d', { willReadFrequently: true });   /* (this site, 12-25: lag) every new damage number used to be read back from the graphics card */
        g.scale(sc, sc); g.font = this.font; g.fillStyle = col; g.textAlign = al; g.textBaseline = bl; g.direction = this.direction;
        bFill.call(g, s, left + pad, asc + pad);
        const d = g.getImageData(0, 0, w, h), D = d.data; for (let i = 3; i < D.length; i += 4) D[i] = D[i] >= 110 ? 255 : 0;   // every pixel fully on or off
        g.putImageData(d, 0, 0);
        it = { c, ox: left + pad, oy: asc + pad, sc }; CACHE.set(key, it); if (CACHE.size > 600) CACHE.delete(CACHE.keys().next().value);
      }
      const sm = this.imageSmoothingEnabled; this.imageSmoothingEnabled = false;
      if (fa) this.globalAlpha = ga * +fa[2]; this.drawImage(it.c, x - it.ox, y - it.oy, it.c.width / it.sc, it.c.height / it.sc); if (fa) this.globalAlpha = ga;
      this.imageSmoothingEnabled = sm;
    } catch (e) { try { return bFill.apply(this, arguments); } catch (e2) { /* only a look */ } }
  };
  // ---------------- the setting ----------------
  RW.v4pixtext = { set(v) { try { RW.store.set('v4_pixtext', !!v); } catch (e) { /* */ } apply(); }, on };
})(window.RW);

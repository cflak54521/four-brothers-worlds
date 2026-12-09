// © 2026 Isaac Flake. All Rights Reserved.
// v4hud (Caleb 2026-12-08, batch 2c: the game screen)
//  * Health is a glowing red diamond crystal left of the hotbar: it drains from the top down and goes dark.
//    Stamina is a yellow ring around it. Numbers show when you point at it. Getting hurt: a quick white flash and a tiny shake.
//  * Rock heroes start with 100 health (was 110).
(function (RW) {
  'use strict';
  const P = RW.player, U = RW.ui;
  if (!P || !U) return;
  if (RW.HEROES) Object.values(RW.HEROES).forEach((h) => { if (h && h.start === 'rock' && h.hp > 100) h.hp = 100; });

  const L = 44, SC = 2; // logical pixels, scale
  const cv = document.createElement('canvas'); cv.id = 'v4crys'; cv.width = L; cv.height = L;
  const g = cv.getContext('2d');
  const css = document.createElement('style'); css.textContent = `
#v4crys{position:absolute;width:${L * SC}px;height:${L * SC}px;image-rendering:pixelated;z-index:6;pointer-events:auto;display:none}
#hpbar,#stbar{display:none !important}
#bars.v4empty{display:none}`;
  document.head.append(css);

  const CX = 21.5, CY = 21.5, HW = 11.5, HH = 16.5, R0 = 18, R1 = 20.6;
  let shown = 1, lastHp = null, flash = 0, shake = 0, t = 0;
  function draw(dt) {
    t += dt; const max = P.maxHp ? P.maxHp() : 100; if (P.hp > max) P.hp = max; const hp = Math.max(0, P.hp || 0), frac = Math.min(1, hp / max);
    shown += (frac - shown) * Math.min(1, dt * 8);
    if (lastHp != null && hp < lastHp - 0.01) { flash = 0.12; shake = 0.2; } lastHp = hp;
    flash = Math.max(0, flash - dt); shake = Math.max(0, shake - dt);
    const sm = P.maxStamina ? P.maxStamina() : 120, sf = Math.max(0, Math.min(1, (P.stamina == null ? sm : P.stamina) / sm));
    const img = g.createImageData(L, L), d = img.data;
    const put = (x, y, r, gg, b, a) => { const i = (y * L + x) * 4, A = a / 255, B = d[i + 3] / 255, O = A + B * (1 - A); if (O <= 0) return;
      d[i] = (r * A + d[i] * B * (1 - A)) / O; d[i + 1] = (gg * A + d[i + 1] * B * (1 - A)) / O; d[i + 2] = (b * A + d[i + 2] * B * (1 - A)) / O; d[i + 3] = O * 255; };
    const top = CY - HH, bot = CY + HH, lvl = bot - shown * (bot - top); // fill line
    const pulse = 0.75 + 0.25 * Math.sin(t * 2.4), low = frac < 0.25 ? 0.5 + 0.5 * Math.sin(t * 9) : 1;
    for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
      const px = x + 0.5, py = y + 0.5, dx = px - CX, dy = py - CY, e = Math.abs(dx) / HW + Math.abs(dy) / HH, r = Math.hypot(dx, dy);
      // soft red glow behind, in steps
      if (e > 1 && r < R0 - 0.5) { const gl = Math.max(0, 1 - (e - 1) * 1.6) * shown * pulse; if (gl > 0.05) put(x, y, 200, 30, 40, Math.round(Math.round(gl * 3) / 3 * 70)); }
      // stamina ring (clockwise from the top)
      if (r >= R0 && r < R1) { let a = Math.atan2(dx, -dy) / (Math.PI * 2); if (a < 0) a += 1;
        if (a <= sf) { const ex = P.exhausted && Math.sin(t * 12) > 0; put(x, y, ex ? 230 : 242, ex ? 120 : 201, ex ? 40 : 76, 255); if (r < R0 + 0.7) put(x, y, 255, 240, 170, 110); }
        else put(x, y, 34, 30, 24, 200); }
      if (r >= R1 && r < R1 + 1) put(x, y, 10, 8, 12, 170);
      if (e > 1) continue;
      // the diamond
      if (e > 0.86) { put(x, y, 26, 6, 10, 255); continue; } // outline
      const full = py >= lvl, left = dx < 0, upper = dy < 0;
      let c;
      if (full) { c = left ? (upper ? [255, 110, 110] : [226, 52, 62]) : (upper ? [214, 44, 56] : [160, 22, 38]);
        if (Math.abs(dx) < 0.9) c = [c[0] * 0.9, c[1] * 0.9, c[2] * 0.9];                 // the middle ridge
        if (left && upper && e > 0.62) c = [255, 190, 180];                              // lit edge
        if (py < lvl + 1) c = [255, 150, 140];                                           // the surface line
        const sh = ((px - py * 0.6 - t * 9) % 26 + 26) % 26; if (sh < 1.5 && e < 0.8) c = [255, 220, 210]; // a glint sliding past
        c = c.map((v) => v * low + (1 - low) * v * 0.6);
      } else c = left ? (upper ? [58, 30, 38] : [44, 22, 30]) : (upper ? [40, 20, 28] : [30, 14, 22]);
      if (flash > 0) c = c.map((v) => v + (255 - v) * 0.8);
      put(x, y, c[0], c[1], c[2], 255);
    }
    g.putImageData(img, 0, 0);
    cv.style.translate = shake > 0 ? ((Math.random() * 2 - 1) * 2 | 0) + 'px ' + ((Math.random() * 2 - 1) * 2 | 0) + 'px' : '';
  }
  function place() {
    const hb = document.getElementById('hotbar'); if (!hb) return false;
    if (!cv.parentNode) hb.parentNode.append(cv);
    const rc = hb.getBoundingClientRect(), pr = hb.parentNode.getBoundingClientRect();
    cv.style.right = (pr.right - rc.left + 8) + 'px'; cv.style.bottom = Math.max(4, pr.bottom - rc.bottom - (L * SC - rc.height) / 2) + 'px';
    return true;
  }
  let lt = performance.now(), pt = 0;
  function frame(now) {
    const dt = Math.min(0.1, (now - lt) / 1000); lt = now;
    const on = RW.game && RW.game.playing && !(window.V4Load && V4Load.covering);
    cv.style.display = on ? 'block' : 'none';
    if (on && place()) { draw(dt); pt += dt;
      if (pt > 0.5) { pt = 0; const b = document.getElementById('bars'); if (b) { const vis = ['mpbar', 'brbar'].some((id) => { const n = document.getElementById(id); return n && n.style.display !== 'none'; }); b.classList.toggle('v4empty', !vis && !(document.getElementById('stats') || {}).childElementCount); } } }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  cv.addEventListener('mouseenter', () => { const t2 = document.getElementById('tooltip'); if (!t2) return; t2.innerHTML = ''; const b = document.createElement('b'); b.textContent = 'Health ' + Math.ceil(P.hp) + ' / ' + P.maxHp();
    const i = document.createElement('i'); i.style.fontStyle = 'normal'; i.textContent = 'Stamina ' + Math.floor(P.stamina) + ' / ' + P.maxStamina() + ' (the ring)'; t2.append(b, i); t2.classList.remove('hidden-ui'); });
  cv.addEventListener('mouseleave', () => { const t2 = document.getElementById('tooltip'); if (t2) t2.classList.add('hidden-ui'); });
  RW.v4hud = { crystal: cv };
})(window.RW);

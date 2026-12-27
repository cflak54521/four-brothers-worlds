// © 2026 Isaac Flake. All Rights Reserved.
// v4wagonart (this site, Caleb 2026-12-26: "think of better ideas than a boat"): THE BEAST WAGON that carries the secret cargo.
// A long wagon of dark wood and iron, pulled through the sea by a statue of a horse, put together from metal plates, with a fish's tail.
//  * It takes the place of the old ship in v4shipart.js: the same questions, other answers. Everything is measured in dots (one = 1.5 pixels of the
//    world), the deck is at y = 280 from x = 58 to 394, just like the ship's, so the whale and its attacks work the same.
//  * A room on the deck (the cargo, boards for repairs), an open roof to fight on, a rope ladder, a high pole to hold on to, two cannons, two harpoons,
//    a bell, and the driver's seat with the reins: pull them, and the horse charges.
// RW.v4wagonOff = true (before this file) brings the old ship back. Pictures: v4wagonpics.js.
(function (RW) {
  'use strict';
  const A = RW.v4shipart, PICS = RW.v4wagonpics; if (!A || !PICS || RW.v4wagonOff) return;
  const im = {}, C = {}; let left = 0; Object.keys(PICS).forEach((k) => { left++; const i = im[k] = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); C[k] = c; delete im[k]; left--; }; i.src = PICS[k]; }); RW.v4wagonpics = null;
  const ship = { work: A.work, pics: () => Object.getOwnPropertyDescriptor(SHIP, 'pics').get() }, SHIP = Object.create(null, { pics: Object.getOwnPropertyDescriptor(A, 'pics') });
  const DK = 280, RF = 226.67, R0 = 128, R1 = 300, roofed = (x) => x >= R0 - 6 && x <= R1 + 15, none = document.createElement('canvas'); none.width = none.height = 1; let P2 = null;
  Object.defineProperty(A, 'pics', { configurable: true, get: () => (left ? null : P2 || (P2 = { back: C.back, front: C.front, ledge: none })) });
  Object.assign(A, { wagon: true, work: (ms) => { const a = ship.work(ms); return a && !left; }, wreckPics: ship.pics,   /* the old ships still lie about as wrecks */
    // ---- where you can stand
    X0: 58, X1: 394, CE: 2, deck: () => DK, topAt: (x) => (roofed(x) ? RF : DK), keel: (x) => (x < 66 || x > 386 ? 300 : 307), solid: (x, y) => x >= 58 && x <= 394 && y >= DK && y <= (x < 66 || x > 386 ? 300 : 307),
    CASTLE: [[R0 - 6, R1 + 15, RF]], YARDS: [], NEST: [], MASTS: [[68], [288], [362]], LADDERS: [[307, RF, DK]], CRATES: [[36, 9, 64.67], [37.5, 6, 59.33]], CLIMB: [288, 168, RF, 8, 1, 1], OUT: 412,
    inside: (x, y0, y1) => x > R0 && x < R1 && y0 > RF + 2 && y1 < DK + 6, floorY: (x) => (roofed(x) ? RF : DK), landY: (x) => (roofed(x) ? RF : DK),
    // ---- things on it
    CANNON: [102, 158], PILE: [120, 182], GUNS: [86, 258], GONG: 328, LEVER: 362, PLANKS: 158, DRILL: [470, 306, 120, 20], RAM: [618, 316], TIP: [22, -34], OFF: { mount: 15, barrel: 22, foot: 19, gun: 41 }, WHEEL: [362, DK],
    LAMPS: [[114, 193, 0.8], [186, 190, 0.8], [252, 180, 0.8], [391, 239, 0.9], [146, 250, 0.5], [204, 250, 0.5], [180, 262, 0.7]],
    LINES: [{ ch: 0, a: [22, 274], b: [62, 286], at: [36, 262], hp: 70 }, { ch: 1, a: [-60, 60], b: [64, 258], at: [66, 258], hp: 170 }, { ch: 1, a: [560, 50], b: [390, 280], at: [384, 262], hp: 170 }, { ch: 0, a: [345, 96], b: [240, RF], at: [240, 210], hp: 70 }],
    // where it can touch the rock of the canyon: under it, the horse's hooves, its roof, the pole, the horse's head
    HULL: [[66, 306, 1], [150, 310, 1], [240, 310, 1], [330, 310, 1], [390, 302, 1], [505, 300, 1], [585, 338, 1], [68, 178, -1, 0], [135, 222, -1], [288, 150, -1, 1], [620, 132, -1]],
    // ---- holes: under the deck you mend them from above; in the wall of the room from inside
    SPOTS: [[80, 0], [116, 0], [152, 0], [188, 0], [224, 0], [290, 0], [326, 0], [362, 0], [142, 1], [172, 1], [212, 1]], holeY: (x, f) => (f ? 256 : 296), holeFl: () => DK, WOODS: ['#a87c4c', '#6e5038'],
    // ---- what breaks off
    CUTS: { 2: [330, 210, 398, 264, 1], 1: [80, 146, 304, 222, -1], 0: [34, 174, 76, 270, -1] }, inCut: (i, x, y) => (i === 1 ? y < 204 || x > 270 : i === 2 ? !(x > 340 && x < 378 && y > 240) : y < 262),
    BITES: [
      { n: 'stern', box: [30, 236, 100, 312], mid: [66, 276], in: (x) => x < 86, tiles: [58, 256, 78, 304], hang: [[88, 284, 13], [92, 292, 9]] },
      { n: 'mast', mast: 2 },
      { n: 'roof', box: [184, 194, 226, 246], mid: [205, 226], in: (x, y) => Math.hypot((x - 205) / 16, (y - 224) / 18) < 1, tiles: [194, 224, 216, 232], hang: [[190, 234, 12], [221, 233, 15]] },
      { n: 'front', box: [366, 262, 398, 312], mid: [386, 284], in: (x) => x > 376, tiles: [378, 276, 394, 306], hang: [[374, 288, 14], [373, 296, 10]] } ], WAVE: 50, SPIT: 322,
    // ---- pictures of the small things
    mount: () => C.mount || none, barrel: (i) => C['barrel' + (i % 2)] || none, ball: () => C.ball || none, gunFoot: () => C.gunFoot || none, gun: (l) => C['gun' + (l ? 1 : 0)] || none, plankPic: () => C.plank || none, drill: () => none });

  // ---------------- the horse: 8 pictures of its stride. It trots along, stands still in the harbor, and goes wild when it charges ----------------
  const HX = 505, HY = 252, OX = 130, OY = 128, W = 330, H = 236, N = 8, D = 1.5; let t = 0, v = 0, last = 0;
  A.horse = (g, X, Y, cx, cy, S) => { const c = C.horse; if (!c) return; const now = S.T, dt = Math.min(0.1, Math.max(0, now - last)); last = now; const HB = RW.v4harbor && RW.v4harbor.H, still = HB && HB.st === 'moored', to = S.drill > 0 ? 2.3 : still ? 0 : 0.85; v += (to - v) * Math.min(1, dt * 2); t += v * dt; const i = ((Math.floor(t * N) % N) + N) % N, run = S.drill > 0 ? Math.min(1, (6 - S.drill) * 1.4) * Math.min(1, S.drill) : 0, x = X(HX - OX + run * 14) - cx, y = Y(HY - OY + 2.4 * Math.sin(now * 1.1)) - cy; S.hx = run * 14; S.hy = 2.4 * Math.sin(now * 1.1);
    line(g, X, Y, cx, cy, [[392, 291], [470, 297 + S.hy], [HX + 82 + S.hx, 266 + S.hy]], 3, ['#1a110d', '#523a28', '#6e5038']);
    if (x < RW.view.w && x + W * D > 0 && y < RW.view.h && y + H * D > 0) g.drawImage(c, (i % 4) * W, (i >> 2) * H, W, H, Math.round(x), Math.round(y), W * D, H * D);
    line(g, X, Y, cx, cy, [[374, 262], [480, 246 + S.hy], [HX + 76 + S.hx, 214 + S.hy], [HX + 150 + S.hx, 190 + S.hy]], 2, ['#1c1610', '#80694a', '#a48a64']);
    // the light in its eyes and in its cracks
    const k = 0.75 + 0.15 * Math.sin(now * 2.3) + run * 0.8, L = (a, b, q) => RW.fx.light(X(HX + a + S.hx), Y(HY + b + S.hy), 0.28 * q * k, 0.95 * q * k, 0.8 * q * k); for (const [a, b, q] of [[-90, -30, 0.8], [-50, 0, 0.95], [0, -10, 1], [45, -14, 1], [90, -10, 1], [84, 50, 0.9], [104, -58, 1], [140, -80, 1]]) RW.fx.light(X(HX + a + S.hx), Y(HY + b + S.hy), 0.92 * q, 0.98 * q, q);   /* so that you see it well in the dark water */
    for (let a = 62; a < 400; a += 41) { RW.fx.light(X(a), Y(268), 1, 0.96, 0.9); if (a > R0 - 10 && a < R1 + 10) { RW.fx.light(X(a), Y(236), 0.95, 0.9, 0.84); RW.fx.light(X(a), Y(210), 0.95, 0.95, 0.95); } } L(136, -84, 1.1); L(100, -56, 0.9); L(42, 4, 0.8); L(-40, 8, 0.5); L(86, 40, 0.5); };
  // a rope or a pole, in dots
  function line(g, X, Y, cx, cy, P, w, col) { for (let pass = 0; pass < 2; pass++) for (let i = 0; i + 1 < P.length; i++) { const [a, b] = P[i], [c, d] = P[i + 1], n = Math.ceil(Math.max(Math.abs(c - a), Math.abs(d - b))); for (let k = 0; k <= n; k += 2) { const u = k / n, s = 1 - (2 * ((i + u) / (P.length - 1)) - 1) ** 2, x = Math.round((X(a + (c - a) * u) - cx) / 1.5) * 1.5, y = Math.round((Y(b + (d - b) * u + 4 * s) - cy) / 1.5) * 1.5; if (x < -9 || x > RW.view.w + 9) continue; g.fillStyle = pass ? ((k >> 1) % 3 ? col[1] : col[2]) : col[0]; if (pass) g.fillRect(x, y, 3, w * 1.5); else g.fillRect(x - 1.5, y - 1.5, 6, w * 1.5 + 3); } } }
})(window.RW = window.RW || {});

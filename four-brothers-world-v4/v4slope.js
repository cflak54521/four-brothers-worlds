// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere (this site, Caleb 2026-12-22 15:40): "make the blood waves and other effects go up and down slopes smoother".
//  The floor is made of steps. This follows it from a spot to both sides and turns the steps into one gentle line that effects can ride on.
//  RW.v4slope(x, y, left, right): y is about where the floor is; left and right are how far to look, in pixels.
//    .at(X)  the smooth floor under world x = X, or null past a wall that is too tall or an edge that is too deep
//    .y(X)   the same, but never null: past the ends it keeps the last height
(function (RW) {
  'use strict';
  const WD = RW.world, TS = RW.TILE || 16, ST = 4, UP = 3 * TS, DOWN = 7 * TS;
  const solid = (px, py) => { const F = RW.v3fine; if (F && F.on && F.cellSolid) { const C = TS / 3; return F.cellSolid(Math.floor(px / C), Math.floor(py / C)); } return WD.solid(Math.floor(px / TS), Math.floor(py / TS)); };
  function side(x, y, d, L) { const r = []; for (let s = ST; s <= L; s += ST) { const X = x + d * s; let Y = y - 2; if (solid(X, Y)) { let n = 0; while (n < UP && solid(X, Y)) { Y -= 2; n += 2; } if (n >= UP) break; Y += 2; } else { let n = 0; while (n < DOWN && !solid(X, Y + 2)) { Y += 2; n += 2; } if (n >= DOWN) break; Y += 2; } y = Y; r.push(y); } return r; }
  RW.v4slope = function (x, y, left, right) { const A = side(x, y, -1, left), B = side(x, y, 1, right), n0 = A.length; let ys = A.reverse().concat([y], B); const n = ys.length;
    // three gentle passes: a 16-pixel step becomes a slope about 60 pixels long; the two ends keep their height
    for (let k = 0; k < 3; k++) { const o = new Array(n); for (let i = 0; i < n; i++) { const R = Math.min(6, i, n - 1 - i); let s = 0; for (let j = -R; j <= R; j++) s += ys[i + j]; o[i] = s / (R * 2 + 1); } ys = o; }
    const read = (X, clamp) => { const q = (X - x) / ST + n0; if (!clamp && (q < 0 || q > n - 1)) return null; const c = Math.max(0, Math.min(n - 1, q)), i = Math.min(n - 1, Math.floor(c)), j = Math.min(n - 1, i + 1); return ys[i] + (ys[j] - ys[i]) * (c - i); };
    return { x0: x - n0 * ST, x1: x + (n - 1 - n0) * ST, at: (X) => read(X, false), y: (X) => read(X, true), tilt: (X) => (read(X + 5, true) - read(X - 5, true)) / 10 }; };
})(window.RW);

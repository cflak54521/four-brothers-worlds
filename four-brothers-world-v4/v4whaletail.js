// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere (this site, Caleb 2026-12-25 "even more 3D"): the whale's tail as a real solid shape. The two flat halves are bent sheets with a
// thickness, the end of the body is a round tube; they are turned a little towards you, lit from above, shade each other, and
// are turned into blocks once. at(x, y) gives how light the tail is there (0..8) and which side you see, or null beside it.
(function (RW) {
  'use strict';
  // step by step (gen) or all at once
  RW.v4whaletail = (...a) => { const g = gen(...a); for (;;) { const r = g.next(); if (r.done) return r.value; } }; RW.v4whaletail.gen = gen;
  function* gen(n01, FX, FY, o0) { const op = Object.assign({ el: 0.72, yaw: 0.1, pitch: 0, lag: 1 }, o0);   /* el: how much from above, pitch: back edge up (-) or down (+), lag: tips dragged down (+) or up (-) */
    const cl = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (a, b, v) => { const q = cl((v - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); }, PI = Math.PI;
    const R = op.fast ? 1 : 2, X0 = o0 ? -30 : 14, X1 = 206, Y0 = FY - (o0 ? 200 : 130), Y1 = FY + (o0 ? 200 : 170), W = (X1 - X0) * R, H = (Y1 - Y0) * R, Z = new Float32Array(W * H).fill(-1e9), Q = new Float32Array(W * H), M = new Uint8Array(W * H), U = new Float32Array(W * H), V = new Float32Array(W * H);
    const EL = op.el, YAW = op.yaw, SPAN = 158, ce = Math.cos(EL), se = Math.sin(EL), cw = Math.cos(YAW), sw = Math.sin(YAW), cp = Math.cos(op.pitch), sp0 = Math.sin(op.pitch), L = (() => { const v = [0.3, -0.83, 0.47], n = Math.hypot(...v); return v.map((q) => q / n); })();
    // the end of the body: a tube that flattens into the notch between the halves
    const ry = (x) => 39 * Math.pow(sm(92, 206, x), 0.46), rz = (x) => 34 * Math.pow(sm(60, 150, x), 0.5), cy0 = (x) => FY - 1 + (190 - x) * 0.03;
    const inTube = (x, y, z) => { const a = ry(x), b = rz(x); if (a < 1 || b < 1) return 0; const q = ((y - cy0(x)) / a) ** 2 + (z / b) ** 2; return q < 1 ? 1 - q : 0; };
    // a half: s across (0 at the body, 1 at the tip), c along (0 front edge, 1 back edge)
    const front = (s) => 12 * Math.exp(-((s / 0.3) ** 2)) - 6 - 20 * s - 92 * Math.pow(s, 2) - 12 * Math.pow(s, 12), back = (s) => -100 - 34 * sm(0.01, 0.32, s) + 15 * Math.sin(PI * cl((s - 0.35) / 0.65, 0, 1)) - 12 * s * s;
    const P = (sd, s, c, face) => { const f = front(s), b = Math.min(back(s), f - 1), X = f + (b - f) * Math.sqrt(Math.max(0.01, 1 - Math.pow(s, 7))) * c, z = sd * SPAN * s, th = (17 * (1 - 0.72 * s) + 2) * Math.pow(Math.sin(PI * Math.pow(c, 0.42)), 0.9) * (1 - 0.25 * c);
      // bent: the tips are dragged behind the stroke and the back edge curls the other way
      const yb = op.lag * 34 * Math.pow(s, 1.8) * (sd > 0 ? 1 : 0.55) - (sd > 0 ? 24 : 9) * Math.pow(c, 2.2) * Math.pow(s, 0.8) * (1 - 0.35 * s) - 9 * Math.sin(PI * s) * (1 - c) + (sd > 0 ? 6 * Math.sin(s * 7 + c * 2.5) * s : 4 * Math.sin(s * 6 + 2) * s) + face * th * 0.5, y = yb * cp - X * sp0, Xp = X * cp + yb * sp0;
      const x1 = Xp * cw - z * sw, z1 = Xp * sw + z * cw, y2 = y * ce + z1 * se, z2 = z1 * ce - y * se, p = 1 / (1 - z2 / (op.cam || 900)); return [FX + x1 * p, FY + 4 + (y2 + 5) * p, z2]; };
    const put = (x, y, z, q, m, u, v) => { const i = Math.round((x - X0) * R), j = Math.round((y - Y0) * R); if (i < 0 || j < 0 || i >= W || j >= H) return; const k = j * W + i; if (z <= Z[k]) return;  Z[k] = z; Q[k] = q; M[k] = m; U[k] = u; V[k] = v; };
    const torn = (sd, s) => { const a = n01(s * 15 + sd * 9, 3, 431), b = n01(s * 70, 5 + sd, 432); return (Math.max(0, a - 0.6) * 0.34 + (b - 0.5) * 0.035) * sm(0.1, 0.26, s) + (sd > 0 ? 0.16 * Math.max(0, 1 - Math.abs(s - 0.56) / 0.03) : 0); };
    const NA = 440 / (3 - R), NB = 290 / (3 - R); for (const sd of [-1, 1]) { yield; const G = [-1, 1].map((face) => { const g = new Float32Array((NA + 1) * (NB + 1) * 3); for (let a = 0, k = 0; a <= NA; a++) for (let b = 0; b <= NB; b++, k += 3) { const p = P(sd, a / NA, b / NB, face); g[k] = p[0]; g[k + 1] = p[1]; g[k + 2] = p[2]; } return g; });
      for (let f = 0; f < 2; f++) { const g = G[f], h = G[1 - f], face = f ? 1 : -1, ix = (a, b) => (a * (NB + 1) + b) * 3; for (let a = 0; a <= NA; a++) { if (a % 6 === 0) yield; const s = a / NA, cut = 1 - torn(sd, s); for (let b = 0; b <= NB; b++) { const c = b / NB; if (c > cut) break; const k = ix(a, b), A = ix(Math.min(NA, a + 2), b), B = ix(Math.max(0, a - 2), b), C = ix(a, Math.min(NB, b + 2)), D = ix(a, Math.max(0, b - 2)), x = g[k], y = g[k + 1], z = g[k + 2];
        const ax = g[A] - g[B], ay = g[A + 1] - g[B + 1], az = g[A + 2] - g[B + 2], bx = g[C] - g[D], by = g[C + 1] - g[D + 1], bz = g[C + 2] - g[D + 2]; let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const m = Math.hypot(nx, ny, nz) || 1; let o = (x - h[k]) * nx + (y - h[k + 1]) * ny + (z - h[k + 2]) * nz; if (!o) o = ny * face; if (o < 0) { nx = -nx; ny = -ny; nz = -nz; } nx /= m; ny /= m; nz /= m;   /* outwards: away from the other face */
        const i0 = Math.round((x - X0) * R), j0 = Math.round((y - Y0) * R); if (i0 < 0 || j0 < 0 || i0 >= W || j0 >= H || z <= Z[j0 * W + i0]) continue;
        let li = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]), sh = 0; if (li > 0) for (let q = 1; q <= 9; q++) { const t = q * 8, d = inTube(x + L[0] * t, y + L[1] * t, z + L[2] * t); if (d > 0) { sh = Math.max(sh, Math.min(1, d * 5)); if (sh >= 1) break; } } li *= 1 - 0.85 * sh;
        const near = Math.abs(y - cy0(x)) / Math.max(4, ry(x)), ao = near < 1.7 && x > 70 ? (1.7 - near) * 1.6 * sm(90, 150, x) : 0, sp = Math.pow(Math.max(0, nx * L[0] * 0.6 + ny * L[1] * 0.75 + nz * 0.75), 14);
        put(x, y, z, (sd > 0 ? (o0 ? 0.3 + 4.7 * li + 2 * sp : 0.9 + 4 * li + 1.5 * sp) + 0.7 * Math.max(0, nz) : 0.5 + 2.7 * li + 0.6 * sp + z / 160) + (face > 0 ? 1.3 + 1.1 * (1 - sm(0.02, 0.12, c)) : 0) - ao + (cut - c < 0.012 ? -1.6 : 0), face > 0 ? 2 : 1, sd * s, c); } } } }
    for (let a = 0; a <= 560; a++) { if (a % 24 === 0) yield; const x = 90 + a / 560 * 116, A = ry(x), B = rz(x); if (A < 0.6) continue; for (let b = 0; b <= 460; b++) { const t = -PI / 2 + b / 460 * PI, y = cy0(x) + A * Math.sin(t), z = B * Math.cos(t), nx = -(ry(x + 1) - ry(x - 1)) / 2, n = [nx, Math.sin(t) / A * B, Math.cos(t)], m = Math.hypot(...n), li = Math.max(0, (n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / m); put(x, y, z, 2.3 + 3.5 * li + 0.8 * Math.pow(li, 10) - 1.2 * (1 - sm(92, 128, x)), 3, Math.sin(t), x); } }
    // small holes left by the rounding are filled from beside them
    yield; for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const k = j * W + i; if (M[k]) continue; const a = M[k - 1] && M[k + 1] ? k - 1 : M[k - W] && M[k + W] ? k - W : -1; if (a >= 0) { M[k] = M[a]; Q[k] = Q[a]; U[k] = U[a]; V[k] = V[a]; } }
    const o = [0, 0, 0, 0]; return { X1, front, back, at: (x, y) => { const i = Math.round((x - X0) * R), j = Math.round((y - Y0) * R); if (i < 0 || j < 0 || i >= W || j >= H) return null; const k = j * W + i; if (!M[k]) return null; o[0] = Q[k]; o[1] = M[k]; o[2] = U[k]; o[3] = V[k]; return o; } };
  }
})(typeof window !== 'undefined' ? window.RW : global.RW);

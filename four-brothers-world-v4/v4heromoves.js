// © 2026 Isaac Flake. All Rights Reserved.
// v4heromoves (this site, Caleb 2026-12-29, box 95: "more pixelated and animations"): MORE PICTURES FOR THE ROCK HEROES.
//  * Walking, running, breathing, climbing, swimming, mining and dozing have twice as many pictures, so they flow.
//  * New: he turns round (you see him turn), lands with his knees, leans back when he stops, looks up and about, shakes dust off, stretches, sits down for a while.
//  Pictures 200-411 of a hero (0-93 are the old ones, 100-195 the fighting ones of v4fight.js). A.v4pose(move, number) knows them all.
(function (RW) {
  'use strict';
  const A = RW.art, P = RW.player; if (!A || !A.v4pose || !P) return; const N = 412, base = A.v4pose, sin = Math.sin, PI = Math.PI;
  const mix = (a, b, t) => { const o = {}; Object.keys(Object.assign({}, a, b)).forEach((k) => { const x = a[k], y = b[k]; o[k] = typeof x === 'number' && typeof y === 'number' ? x + (y - x) * t : k === 'legs' ? x.map((l, i) => l.map((v, j) => v + (y[i][j] - v) * t)) : t < 0.5 ? x : y; }); return o; };
  // [first old picture, how many, seconds for all of them, first new picture]
  const FINE = [[27, 12, 0.4, 200], [39, 12, 0.32, 224], [51, 12, 2.4, 248], [63, 6, 0, 272], [69, 6, 0.7, 284], [75, 6, 0.5, 296], [88, 6, 3.2, 308]], ACT = { turn: [320, 6, 0.032], land: [326, 6, 0.04], stop: [396, 8, 0.035], look: [332, 16, 0.13], shake: [348, 16, 0.055], stretch: [364, 16, 0.11], sit: [380, 16, 0.12] };
  const up = (a, d) => Object.assign({}, a, d), ease = (u) => u * u * (3 - 2 * u), hill = (u) => ease(Math.min(1, Math.min(u, 1 - u) * 3.2));
  A.v4pose = function (move, f) { if (f < 200 || f >= N) return base(move, f); for (const [f0, n, , b] of FINE) if (f >= b && f < b + 2 * n) { const i = (f - b) >> 1, h = (f - b) & 1, a = base(move, f0 + i); if (!h) return a; const c = base(move, f0 + (i + 1) % n), q = mix(a, c, 0.5); if (a.rot > 4 && c.rot < 1.6) q.rot = (a.rot + c.rot + 2 * PI) / 2; return q; }
    const o = base(move === 'tumble' ? 'trundle' : move, 0), q = (k) => (f - ACT[k][0]) / (ACT[k][1] - 1), is = (k) => f >= ACT[k][0] && f < ACT[k][0] + ACT[k][1];
    if (is('turn')) { const u = q('turn'); return up(o, { yaw: 2.7 * (1 - ease(u)), bob: -sin(u * PI) * 1.2, armF: 1.25 - 0.5 * sin(u * PI), legs: [[-8 + 6 * (1 - u), 0], [8 - 6 * (1 - u), 0]] }); }
    if (is('land')) { const u = q('land'), k = sin(Math.min(1, u * 1.15) * PI) * (1 - u * 0.3); return up(o, { low: 5 * k, sy: 1 - 0.13 * k, sx: 1 + 0.08 * k, armF: 1.25 - 1.1 * k, armB: 1.9 + 1.2 * k, legs: [[-8 - 3 * k, 0], [8 + 3 * k, 0]] }); }
    if (is('stop')) { const u = q('stop'), k = 1 - ease(u); return up(o, { lean: -0.2 * k, tilt: -0.05 * k, dx: 2 * k, legs: [[-7, 0], [8 + 5 * k, 0]], armF: 1.25 - 1.3 * k, armB: 1.9 + 0.9 * k, low: 1.4 * k }); }
    if (is('look')) { const u = q('look'), k = hill(u); return up(o, { eyes: u > 0.16 && u < 0.86 ? 'look' : undefined, tilt: -0.09 * k + 0.05 * k * sin(u * 9), lean: -0.05 * k, yaw: u > 0.42 && u < 0.86 ? 0.55 * hill((u - 0.42) / 0.44) : 0, bob: 0.6 * sin(u * 6), armF: 1.25 - 0.9 * hill(Math.min(1, u * 1.7)) }); }
    if (is('shake')) { const u = q('shake'), k = hill(u), s = sin(u * 34) * k; return up(o, { tilt: 0.11 * s, sx: 1 + 0.03 * Math.abs(s), dx: 1.4 * s, armF: 1.3 + 0.6 * s, armB: 1.9 - 0.6 * s, eyes: 'squint', low: 1.4 * k }); }
    if (is('stretch')) { const u = q('stretch'), k = hill(u); return up(o, { sy: 1 + 0.055 * k, sx: 1 - 0.035 * k, armF: 1.25 - 3.1 * k, armB: 1.9 + 2.9 * k, tilt: 0.05 * sin(u * 7) * k, eyes: k > 0.7 ? 'closed' : undefined }); }
    const u = q('sit'), k = ease(Math.min(1, u * 1.2)), s = base(move, 26); return mix(o, s, k); };
  RW.v4heroN = N;
  // ---------------- which picture now ----------------
  let la = -1, lt = 0, act = null, at = 0, idle = 0, next = 6, face = 0, ground = true, fv = 0, fast = 0, back = 0; const nr = () => P.species === 'rock' && P.look && P.look.nr, IDLE = ['look', 'shake', 'sit', 'look', 'stretch'], bag = [];
  function go(k) { act = k; at = 0; }
  { const b = P.update; P.update = function (dt) { const g0 = ground, r = b.apply(this, arguments); ground = !!P.ground; if (!nr() || P.dead) { act = null; face = P.face; return r; } const a = P.anim, calm = a === 16 || a === 17 || (a >= 51 && a <= 62), walk = a >= 27 && a <= 50, v = Math.abs(P.vx || 0);
    if (!ground) fv = Math.max(fv, P.vy || 0); if (ground && !g0) { if (fv > 230 && (calm || walk)) go('land'); fv = 0; }
    if (P.face !== face) { if (face && ground && (calm || walk) && !(P.swingT > 0)) go('turn'); face = P.face; }
    if (fast > 95 && calm && act !== 'turn') go('stop'); fast = walk ? v : 0;
    if (calm && !act) { idle += dt; if (idle > next) { idle = 0; next = 4 + Math.random() * 5; if (!bag.length) bag.push(...IDLE.slice().sort(() => Math.random() - 0.5)); go(bag.pop()); } } else if (!calm) { idle = 0; if (act && !/^(turn|land)$/.test(act)) act = null; if (a !== 0 && !walk && !calm) act = null; }
    if (act) { const [f0, n, d] = ACT[act]; at += dt; let i = Math.floor(at / d); if (act === 'sit') { const L = n * d; if (at < L) back = 0; else if (at < L + 7) i = n - 1; else i = n - 1 - Math.floor((at - L - 7) / d); if (i < 0) { act = null; i = 0; } } else if (i >= n) { act = null; i = n - 1; } if (act === 'shake' && Math.random() < dt * 22) RW.fx.debris(P.x + 6 + (Math.random() - 0.5) * 16, P.y + Math.random() * 16, ['#8a8478', '#5a544c'], 1); if (act) { P.anim = f0 + i; return r; } }
    for (const [f0, n, sec, nb] of FINE) if (a >= f0 && a < f0 + n) { if (a !== la) { la = a; lt = 0; } lt += dt; const half = sec ? lt > sec / n / 2 : (Math.abs(P.y) / 10) % 1 > 0.5; P.anim = nb + 2 * (a - f0) + (half ? 1 : 0); break; } void back; return r; }; }
})(window.RW = window.RW || {});

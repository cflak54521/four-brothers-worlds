// © 2026 Isaac Flake. All Rights Reserved.
// the test cave
// ---------- the cave
const RAD = 25, PX = 10, PZ = -10, rim = (a) => RAD * (.82 + .3 * noi(Math.cos(a) * 1.6 + 5, Math.sin(a) * 1.6 + 5, 1)), wall = (x, z) => Math.hypot(x, z) / rim(Math.atan2(z, x));
const pond = (x, z) => cl(1 - Math.hypot((x - PX) / 8, (z - PZ) / 6), 0, 1);
const floor = (x, z) => { const w = Math.max(0, wall(x, z) - .8); return noi(x * .16, 0, z * .16) * 1.5 + noi(x * .55, 3, z * .55) * .28 - Math.min(2, pond(x, z) * 4.2) + w * w * 190 + w * noi(x * .5, 8, z * .5) * 14; };
const roof = (x, z) => 12.5 + noi(x * .13, 20, z * .13) * 6 - Math.pow(Math.max(0, wall(x, z) - .6), 2) * 50 - noi(x * .6, 30, z * .6) * 1.2;
sheet(floor, true); sheet(roof, false);
for (let i = 0; i < 17; i++) { const q = spot(1.6); if (!q) continue; const h = R(1.2, 5.5), r = h * R(.17, .27); add(sc, spike(h, r, i), dripM, q[0], floor(...q) + h / 2 - .25, q[1]); solid.push([...q, r * .9]); }
for (let i = 0; i < 46; i++) { const a = R(0, 6.283), d = Math.sqrt(rnd()) * RAD * .95, x = Math.cos(a) * d, z = Math.sin(a) * d, h = R(1.2, 6), m = add(sc, spike(h, h * R(.1, .17), i + 40), dripM, x, roof(x, z) - h / 2 + .7, z, i % 3 === 0); m.rotation.x = Math.PI; }
for (let i = 0; i < 26; i++) { const q = spot(1); if (!q) continue; const r = R(.3, 1.3); const m = add(sc, stone(r, 1.2, .8, 1, i + 3, 2), dripM, q[0], floor(...q) + r * .25, q[1]); m.rotation.y = R(0, 6); solid.push([...q, r]); }
for (let i = 0; i < 30; i++) { const a = R(2.1, 4.4), d = R(8, 21), x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(z) < 2.6 || solid.some((q) => Math.hypot(q[0] - x, q[1] - z) < q[2] + 1.1)) continue; const h = R(2, 7); shroom(x, z, h, i); solid.push([x, z, h * .1 + .1]); }
for (let i = 0; i < 44; i++) { const q = spot(.3, 1.4); if (q) shroom(...q, R(.25, .8), i); }
moss();
// water
const wat = new T.Mesh(new T.PlaneGeometry(19, 15, 26, 20).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x0b1a1c, roughness: .16, metalness: .35, transparent: true, opacity: .84, flatShading: true })); wat.position.set(PX, -.12, PZ); sc.add(wat); const wy = wat.geometry.attributes.position;

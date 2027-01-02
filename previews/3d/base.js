// © 2026 Isaac Flake. All Rights Reserved.
// Stalagmere in 3D: the picture, noise, materials (T is three.js, set by the page)
const $ = (i) => document.getElementById(i), say = (t) => { $('say').textContent = t; };
// ---------- chance that is always the same, and soft noise
let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }, R = (a, b) => a + rnd() * (b - a);
const h3 = (x, y, z) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); }, sm = (t) => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t, cl = (v, a, b) => Math.max(a, Math.min(b, v));
function noi(x, y, z) { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = sm(x - i), g = sm(y - j), h = sm(z - k), q = (a, b, c) => h3(i + a, j + b, k + c);
  return mix(mix(mix(q(0,0,0), q(1,0,0), f), mix(q(0,1,0), q(1,1,0), f), g), mix(mix(q(0,0,1), q(1,0,1), f), mix(q(0,1,1), q(1,1,1), f), g), h); }
// ---------- picture: few big dots
const ren = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' }); ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.15; ren.shadowMap.enabled = true; ren.shadowMap.type = T.BasicShadowMap;
document.body.prepend(ren.domElement);
const sc = new T.Scene(); sc.background = new T.Color(0x020203); sc.fog = new T.FogExp2(0x020304, .034);
const cam = new T.PerspectiveCamera(55, 1, .05, 90);
const size = () => { ren.setPixelRatio(1 / 2); ren.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }; addEventListener('resize', size); size();
// every material gets small square dots of lighter and darker stone
function mat(c, o = {}, grain = .5, fine = 9) { const m = new T.MeshStandardMaterial({ color: c, roughness: .92, flatShading: true, ...o });
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOp=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOp;float hq(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}').replace('#include <color_fragment>', `#include <color_fragment>
      {float far=clamp(1.-vViewPosition.z/22.,0.,1.);float a=hq(floor(vOp*${fine.toFixed(1)}+.01)),b=hq(floor(vOp*${(fine / 4).toFixed(2)}+.01));diffuseColor.rgb*=1.+${grain.toFixed(2)}*((a-.5)*far+(b-.5)*.8);}`); };
  m.customProgramCacheKey = () => grain + '|' + fine; return m; }
// ---------- things that grow and lie in every place. A place-*.js gives floor, roof, wall (1 = at the rock), pond, rim, wat, wy, and Pl with its own rules
const Pl = {};
const rockM = mat(0xffffff, { vertexColors: true }, .42, 5);
function sheet(fn, up, N = 104, W = 72) { const g0 = new T.PlaneGeometry(W, W, N, N); g0.rotateX(up ? -Math.PI / 2 : Math.PI / 2); const p0 = g0.attributes.position; for (let i = 0; i < p0.count; i++) { const x = p0.getX(i) + (h3(i, 1, 0) - .5) * .4, z = p0.getZ(i) + (h3(i, 2, 0) - .5) * .4; p0.setXYZ(i, x, cl(fn(x, z), -4, 24), z); }
  const g = g0.toNonIndexed(), p = g.attributes.position, c = new Float32Array(p.count * 3), A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), col = new T.Color();
  for (let i = 0; i < p.count; i += 3) { A.fromBufferAttribute(p, i); B.fromBufferAttribute(p, i + 1); C.fromBufferAttribute(p, i + 2); const cx = (A.x + B.x + C.x) / 3, cy = (A.y + B.y + C.y) / 3, cz = (A.z + B.z + C.z) / 3; B.sub(A); C.sub(A); B.cross(C).normalize(); const flat = Math.abs(B.y), n = noi(cx * .3, cy * .3, cz * .3);
    col.setHSL(.075 + n * .03, .07 + n * .05, .11 + n * .09 + (h3(i, 5, 5) - .5) * .02); if (up && flat > .72 && n > .33 && pond(cx, cz) < .1) col.lerp(new T.Color().setHSL(.22 + n * .05, .20, .12 + n * .08), cl((n - .33) * 4, 0, .9)); if (up && pond(cx, cz) > .02) col.multiplyScalar(.55);
    for (let k = 0; k < 3; k++) { c[(i + k) * 3] = col.r; c[(i + k) * 3 + 1] = col.g; c[(i + k) * 3 + 2] = col.b; } }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, rockM); m.receiveShadow = true; m.castShadow = !up; sc.add(m); }
// a rough stone, cut flat on some sides
function stone(r, sx, sy, sz, s = 1, det = 2, rough = .28) { const g = new T.IcosahedronGeometry(r, det), p = g.attributes.position, v = new T.Vector3(), cut = [...Array(6)].map((_, k) => [new T.Vector3(h3(s, k, 1) - .5, h3(s, k, 2) - .5, h3(s, k, 3) - .5).normalize(), r * (.72 + h3(s, k, 4) * .2)]);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(1 + (noi(v.x / r * 1.7 + s, v.y / r * 1.7, v.z / r * 1.7) - .5) * rough * 2); for (const [n, d] of cut) { const o = v.dot(n) - d; if (o > 0) v.addScaledVector(n, -o * .85); } p.setXYZ(i, v.x * sx, v.y * sy, v.z * sz); } g.computeVertexNormals(); return g; }
const add = (par, g, m, x = 0, y = 0, z = 0, sh = true) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = sh; o.receiveShadow = true; par.add(o); return o; };
const solid = [];   // round things you bump into: x, z, r
function spike(h, r, s) { const g = new T.CylinderGeometry(r * .06, r, h, 9, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + (noi(x * 2 + s, y * 1.3, z * 2) - .5) * .9 + Math.sin(y * 3.1 + s) * .07; p.setXYZ(i, x * k + noi(s, y * .4, 1) * .5 * r, y, z * k); } const q = g.toNonIndexed(); q.computeVertexNormals(); return q; }
const dripM = mat(0x6b6058, { roughness: .6 }, .55, 6);
const spot = (min, band = 2.6) => { for (let t = 0; t < 60; t++) { const a = R(0, 6.283), d = Math.sqrt(rnd()) * RAD, x = Math.cos(a) * d, z = Math.sin(a) * d; if (wall(x, z) < .86 && Math.abs(z) > band && pond(x, z) < .05 && Math.hypot(x, z) > 5 && !(Pl.keepOut && Pl.keepOut(x, z)) && solid.every((q) => Math.hypot(q[0] - x, q[1] - z) > q[2] + min)) return [x, z]; } return null; };
// giant mushrooms
const capM = mat(0x6a4a3c, { roughness: .55 }, .6, 7), gillM = mat(0x8a7a66, { side: T.DoubleSide }, .5, 10), stemM = mat(0x8d8272, {}, .55, 8);
function shroom(x, z, h, s) { const g = new T.Group(); g.position.set(x, floor(x, z) - .1, z); g.rotation.set(R(-.1, .1), R(0, 6), R(-.1, .1)); const r = h * R(.32, .5), st = new T.CylinderGeometry(h * .05, h * .1, h, 8, 6), p = st.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / h + .5; p.setX(i, p.getX(i) + Math.sin(y * 2.4 + s) * h * .06); } st.computeVertexNormals(); add(g, st, stemM, 0, h / 2, 0);
  const c = new T.SphereGeometry(r, 15, 7, 0, 6.2832, 0, 1.5), q = c.attributes.position; for (let i = 0; i < q.count; i++) { const X = q.getX(i), Y = q.getY(i), Z = q.getZ(i), a = Math.atan2(Z, X), e = 1 - Y / r, n = 1 + (noi(Math.cos(a) * 1.5 + s, Math.sin(a) * 1.5, 3) - .5) * .5 * e; q.setXYZ(i, X * n, Y * .5 - e * e * .16 * r + (noi(X * 3, s, Z * 3) - .5) * .1 * r, Z * n); } c.computeVertexNormals(); add(g, c, capM, Math.sin(2.4 + s) * h * .06, h * .97, 0);
  const u = new T.ConeGeometry(r * .93, r * .28, 15, 1, true); u.rotateX(Math.PI); add(g, u, gillM, Math.sin(2.4 + s) * h * .06, h * .97 - r * .1, 0, false); sc.add(g); return g; }
// moss
function moss(n = 2600, W = 24) { const g = new T.ConeGeometry(.055, .3, 3); g.translate(0, .1, 0); const im = new T.InstancedMesh(g, mat(0xffffff, {}, .2, 9), n), o = new T.Object3D(), c = new T.Color(); let k = 0; for (let t = 0; t < n * 3.5 && k < n; t++) { const x = R(-W, W), z = R(-W, W); if (wall(x, z) > .9 || (Pl.keepOut && Pl.keepOut(x, z)) || pond(x, z) > .06 || noi(x * .3, floor(x, z) * .3, z * .3) < .42) continue; o.position.set(x, floor(x, z), z); o.rotation.set(R(-.5, .5), R(0, 6), R(-.5, .5)); o.scale.setScalar(R(.5, 1.7)); o.updateMatrix(); im.setMatrixAt(k, o.matrix); im.setColorAt(k++, c.setHSL(R(.17, .25), R(.12, .26), R(.07, .15))); } im.count = k; im.receiveShadow = true; sc.add(im); }

// a soft round spot: dust, drops and bubbles are drawn with it, so nothing looks square
const discT = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), q = g.createRadialGradient(16, 16, 1, 16, 16, 15); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.45, 'rgba(255,255,255,.75)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 32, 32); return new T.CanvasTexture(c); })();

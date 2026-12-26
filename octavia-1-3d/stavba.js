// Stavebnice: malé funkce, ze kterých se skládají díly. Vše v metrech, x = dozadu, y = nahoru, +z = levá strana auta.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
// hladké normály s ostrými hranami tam, kde se plochy lámou víc než o úhel. Výsledek je stejný jako z toCreasedNormals v three.js, jen bez textových klíčů: na skládání auta jde o vteřiny
function hrany(g, uhel) {
  g.scale(100, 100, 100); // body se slévají do setiny jednotky, v metrech by to byl 1 cm a malé díly by přišly o hrany
  const Z = g.attributes.position.array, I = g.index?.array, n = I ? I.length : Z.length / 3, P = I ? new Float32Array(n * 3) : Z; if (I) for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) P[i * 3 + k] = Z[I[i] * 3 + k];
  const F = new Float64Array(n), N = new Float32Array(n * 3), C = new Int32Array(n * 3), mez = Math.cos(uhel); // F = normály trojúhelníků, C = zaokrouhlené souřadnice
  for (let i = 0; i < n * 3; i++) C[i] = ~~(P[i] * ((1 + 1e-10) * 100));
  for (let i = 0; i < n; i += 3) { const j = i * 3, ax = P[j + 6] - P[j + 3], ay = P[j + 7] - P[j + 4], az = P[j + 8] - P[j + 5], bx = P[j] - P[j + 3], by = P[j + 1] - P[j + 4], bz = P[j + 2] - P[j + 5], x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, d = 1 / (Math.sqrt(x * x + y * y + z * z) || 1); F[i] = x * d; F[i + 1] = y * d; F[i + 2] = z * d; }
  let m = 16; while (m < n * 2) m *= 2; const T = new Int32Array(m).fill(-1), prvni = new Int32Array(n), dalsi = new Int32Array(n).fill(-1), posledni = new Int32Array(n); // rohy na stejném místě jsou spojené do řady
  for (let i = 0; i < n; i++) { const x = C[i * 3], y = C[i * 3 + 1], z = C[i * 3 + 2]; let h = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791), r; h = (h ^ h >>> 15) & m - 1; while ((r = T[h]) >= 0 && (C[r * 3] !== x || C[r * 3 + 1] !== y || C[r * 3 + 2] !== z)) h = h + 1 & m - 1; if (r < 0) T[h] = r = i; else dalsi[posledni[r]] = i; prvni[i] = r; posledni[r] = i; }
  for (let i = 0; i < n; i++) { const f = i - i % 3, a = F[f], b = F[f + 1], c = F[f + 2]; let x = 0, y = 0, z = 0; for (let q = prvni[i]; q >= 0; q = dalsi[q]) { const e = q - q % 3, u = F[e], v = F[e + 1], w = F[e + 2]; if (a * u + b * v + c * w > mez) { x += u; y += v; z += w; } } const d = 1 / (Math.sqrt(x * x + y * y + z * z) || 1); N[i * 3] = x * d; N[i * 3 + 1] = y * d; N[i * 3 + 2] = z * d; }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return o.scale(.01, .01, .01);
}
const clean = g => { // jen poloha a normály, vždy s indexem, aby šly díly slít dohromady
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  if (!g.index) { const n = g.attributes.position.count, a = new Uint32Array(n); for (let i = 0; i < n; i++) a[i] = i; g.setIndex(new THREE.BufferAttribute(a, 1)); }
  g.clearGroups(); return g;
};
// ---- tvary ----
export const box = (a, b, c, r = .004, s = 2) => { const m = Math.min(a, b, c); return r > .0007 && m > .0022 ? new RoundedBoxGeometry(a, b, c, m < .009 ? 1 : s, Math.min(r, a / 2.01, b / 2.01, c / 2.01)) : new THREE.BoxGeometry(a, b, c); }; // drobné kvádry bez zaoblení, šetří trojúhelníky
const turn = (g, ax) => ax === 'x' ? g.rotateZ(-Math.PI / 2) : ax === 'z' ? g.rotateX(Math.PI / 2) : g;
export const cyl = (r, h, ax = 'y', r2 = r, n = 28) => turn(new THREE.CylinderGeometry(r2, r, h, n), ax); // r na začátku osy, r2 na konci
export const lat = (prof, ax = 'y', n = 36, a0 = 0, a = Math.PI * 2) => { // rotační díl: [[poloměr, výška], …]
  const p = []; prof.forEach(([r, h], i) => { p.push(new THREE.Vector2(r, h)); }); // ostré hrany řeší hrany()
  return turn(hrany(new THREE.LatheGeometry(p, n, a0, a), .55), ax);
};
export const sph = (r, sx = 1, sy = 1, sz = 1, n = 24) => new THREE.SphereGeometry(r, n, Math.round(n * .7)).scale(sx, sy, sz);
export const tor = (R, r, ax = 'z', n = 32, a = Math.PI * 2) => { const g = new THREE.TorusGeometry(R, r, 8, n, a); return ax === 'x' ? g.rotateY(Math.PI / 2) : ax === 'y' ? g.rotateX(Math.PI / 2) : g; };
export function tube(pts, r, o = {}) { // hadice nebo trubka; o.rib = rozteč vlnek
  const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), !!o.closed, 'centripetal'), L = c.getLength(), ns = o.rib ? Math.min(400, Math.ceil(L / o.rib * 4)) : (o.n || Math.max(8, Math.min(90, Math.ceil(L / .012)))), nr = o.m || (r > .02 ? 18 : r > .008 ? 12 : 8);
  const g = new THREE.TubeGeometry(c, ns, r, nr, !!o.closed);
  if (o.rib || o.r) { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i <= ns; i++) { const t = i / ns, k = o.r ? o.r(t) : 1, w = o.rib ? 1 + (o.dep || .10) * (Math.sin(t * L / o.rib * Math.PI * 2) > 0 ? 1 : -1) * .5 : 1; for (let j = 0; j <= nr; j++) { const q = i * (nr + 1) + j, d = r * (k * w - 1); p.setXYZ(q, p.getX(q) + n.getX(q) * d, p.getY(q) + n.getY(q) * d, p.getZ(q) + n.getZ(q) * d); } } if (o.rib) { g.deleteAttribute('uv'); return hrany(g, .5); } }
  return g;
}
const shape = (pts, r) => { // mnohoúhelník se zaoblenými rohy; bod může mít vlastní poloměr jako třetí číslo
  const s = new THREE.Shape(), n = pts.length;
  pts.forEach((b, i) => { const a = pts[(i + n - 1) % n], c = pts[(i + 1) % n], R = b[2] ?? r, u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]], lu = Math.hypot(...u), lv = Math.hypot(...v), k = Math.min(R, lu * .48, lv * .48);
    const p = [b[0] + u[0] / lu * k, b[1] + u[1] / lu * k], q = [b[0] + v[0] / lv * k, b[1] + v[1] / lv * k]; s[i ? 'lineTo' : 'moveTo'](...p); if (k > 1e-5) s.quadraticCurveTo(b[0], b[1], ...q); });
  s.closePath(); return s;
};
export function ext(plane, pts, c0, c1, o = {}) { // vytažený profil; plane 'xy' podél z, 'zy' podél x, 'xz' podél y; c0→c1 jsou souřadnice konců
  const s = shape(pts, o.r ?? .006), b = Math.min(o.b ?? .003, Math.abs(c1 - c0) / 2.02), lo = Math.min(c0, c1), d = Math.abs(c1 - c0) - 2 * b;
  for (const h of o.holes || []) { const p = new THREE.Path(); if (h.length === 3) p.absarc(h[0], h[1], h[2], 0, Math.PI * 2, true); else { const q = shape(h[0], h[1] || 0); p.setFromPoints(q.getPoints(6).reverse()); } s.holes.push(p); }
  let g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 2, curveSegments: o.cs || 8 }); g.deleteAttribute('uv'); g = hrany(g, .6); g.translate(0, 0, lo + b);
  if (plane === 'zy') { g.applyMatrix4(new THREE.Matrix4().set(0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1)); flip(g); }
  if (plane === 'xz') { g.applyMatrix4(new THREE.Matrix4().set(1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1)); flip(g); }
  return g;
}
const flip = g => { clean(g); const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; } }; // zrcadlení obrací plochy
export function loft(rings, o = {}) { // plášť přes řady bodů (každá řada má stejný počet bodů)
  const n = rings[0].length, m = rings.length, p = [], ix = [], cl = o.open ? 0 : 1; rings.forEach(r => r.forEach(q => p.push(...q)));
  for (let i = 0; i < m - 1; i++) for (let j = 0; j < n - 1 + cl; j++) { const a = i * n + j, b = i * n + (j + 1) % n, c = a + n, d = b + n; ix.push(a, c, b, b, c, d); }
  if (o.cap !== false && cl) for (const [k, inv] of [[0, 0], [m - 1, 1]]) { const c = p.length / 3, s = [0, 0, 0]; rings[k].forEach(q => q.forEach((v, i) => s[i] += v / n)); p.push(...s); for (let j = 0; j < n; j++) { const a = k * n + j, b = k * n + (j + 1) % n; inv ? ix.push(c, b, a) : ix.push(c, a, b); } }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals();
  if (cl) { g.computeBoundingBox(); const c = g.boundingBox.getCenter(V()), P = g.attributes.position, N = g.attributes.normal; let s = 0; for (let i = 0; i < P.count; i++) s += (P.getX(i) - c.x) * N.getX(i) + (P.getY(i) - c.y) * N.getY(i) + (P.getZ(i) - c.z) * N.getZ(i); if (s < 0) { flip(g); g.computeVertexNormals(); } }
  return hrany(g, o.crease ?? .8);
}
export const ring = (ax, c, a, b, e = 2, n = 24, rot = 0) => { // řez: superelipsa kolem bodu c kolmo na osu ax; a, b = poloviční rozměry; e = hranatost (2 = elipsa)
  const o = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, C = Math.cos(t), S = Math.sin(t), u0 = a * Math.sign(C) * Math.abs(C) ** (2 / e), v0 = b * Math.sign(S) * Math.abs(S) ** (2 / e), u = u0 * Math.cos(rot) - v0 * Math.sin(rot), v = u0 * Math.sin(rot) + v0 * Math.cos(rot); o.push(ax === 'x' ? [c[0], c[1] + v, c[2] + u] : ax === 'y' ? [c[0] + u, c[1], c[2] + v] : [c[0] + u, c[1] + v, c[2]]); } return o; };
// drážkový řemen: kladky [x, y, r, +1 | -1] po směru hodin při pohledu z pravé strany auta (−1 = kladka z vnější strany řemene)
export function belt(P, z0, z1, th = .004) {
  const n = P.length, seg = P.map((a, i) => { const b = P[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], D = Math.hypot(dx, dy), f = Math.atan2(dy, dx) + Math.asin((a[3] * a[2] - b[3] * b[2]) / D), nx = Math.sin(f), ny = -Math.cos(f); return { nx, ny, A: [a[0] + a[3] * a[2] * nx, a[1] + a[3] * a[2] * ny], B: [b[0] + b[3] * b[2] * nx, b[1] + b[3] * b[2] * ny] }; });
  const L = []; // body řemene s normálou ven
  seg.forEach((s, i) => { const j = (i + 1) % n, c = P[j], t = seg[j]; L.push([...s.A, s.nx, s.ny], [...s.B, s.nx, s.ny]); let a0 = Math.atan2(s.ny * c[3], s.nx * c[3]), a1 = Math.atan2(t.ny * c[3], t.nx * c[3]); if (c[3] > 0) while (a1 < a0) a1 += 2 * Math.PI; else while (a1 > a0) a1 -= 2 * Math.PI; const k = Math.max(2, Math.ceil(Math.abs(a1 - a0) / .16)); for (let q = 1; q < k; q++) { const w = a0 + (a1 - a0) * q / k; L.push([c[0] + c[2] * Math.cos(w), c[1] + c[2] * Math.sin(w), Math.cos(w) * c[3], Math.sin(w) * c[3]]); } });
  const rings = L.map(([x, y, a, b]) => [[x, y, z0], [x, y, z1], [x + a * th, y + b * th, z1], [x + a * th, y + b * th, z0]]); rings.push(rings[0]); const g = loft(rings, { cap: false, crease: .5 }); return g;
}
// ---- skládání dílů ----
export const naraz = g => { let k; do k = g.next(); while (!k.done); return k.value; }; // složí najednou to, co se jinak skládá po krocích (function*)
export function kit(M) {
  const parts = {}, stack = [new THREE.Matrix4()]; let cur = null;
  const K = {
    M, parts, mirror: 1, posun: null, // posun(x, y, z) → [dx, dy, dz] doladí polohu celé skupiny dílů
    p(id) { cur = id; return K; },
    // přidá tvar do aktuálního dílu: materiál, poloha, natočení
    a(geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) {
      const g = clean(geo); if (g.attributes.position.array.some(Number.isNaN)) console.error('NaN v dílu', cur, mat, new Error().stack.split('\n')[2]); const m = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), typeof s === 'number' ? V(s, s, s) : V(...s)); m.premultiply(stack.at(-1)); g.applyMatrix4(m); if (m.determinant() < 0) flip(g); if (K.posun) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), d = K.posun(a, b, c); p.setXYZ(i, a + d[0], b + d[1], c + d[2]); } }
      ((parts[cur] ||= {})[mat] ||= []).push(g); return K;
    },
    // vnořená soustava: posun, sklon a volitelně zrcadlení
    in(x, y, z, rx, ry, rz, fn, s = [1, 1, 1]) { stack.push(stack.at(-1).clone().multiply(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(...s)))); fn(); stack.pop(); return K; },
    both(fn) { for (const s of [1, -1]) K.in(0, 0, 0, 0, 0, 0, () => fn(s, s > 0 ? 'L' : 'R'), [1, 1, s]); return K; },
    // soustava zadaná počátkem a směry místních os x a z (y = kolmice nahoru)
    fr(o, ex, ez, fn) { const X = V(...ex).normalize(), Y = V(...ez).cross(X).normalize(), Z = V().crossVectors(X, Y); stack.push(stack.at(-1).clone().multiply(new THREE.Matrix4().makeBasis(X, Y, Z).setPosition(...o))); fn(); stack.pop(); return K; },
    pt(x, y, z) { const v = V(x, y, z).applyMatrix4(stack.at(-1)); return [v.x, v.y, v.z]; },
    bolt(x, y, z, ax = 'y', r = .0065, mat = 'steel', h = .007) { const d = { y: [0, 1, 0], x: [1, 0, 0], z: [0, 0, 1] }[ax.at(-1)], s = ax[0] === '-' ? -1 : 1; K.a(cyl(r * 1.45, .0025, ax.at(-1), r * 1.45, 16), mat, x, y, z); K.a(cyl(r, h, ax.at(-1), r, 6), mat, x + d[0] * s * h / 2, y + d[1] * s * h / 2, z + d[2] * s * h / 2); return K; },
    clamp(x, y, z, ax, r) { return K.a(cyl(r + .0022, .009, ax, r + .0022, 20), 'steel', x, y, z); },
    finish(parent, groups = {}) { // slije geometrie: jeden objekt na díl a materiál
      for (const id in parts) { const G = groups[id] || (groups[id] = new THREE.Group()); G.name = id; G.userData.id = id; if (!G.parent) parent.add(G); for (const m in parts[id]) { const g = mergeGeometries(parts[id][m], false); parts[id][m].forEach(q => q.dispose()); const o = new THREE.Mesh(g, M[m] || (() => { throw new Error('materiál ' + m); })()); o.castShadow = !/^(glass|lens|clear)/.test(m); o.receiveShadow = true; G.add(o); } }
      return groups;
    }
  };
  return K;
}
// ---- společné agregáty ----
export function pulley(K, x, y, z0, w, r, o = {}) { // řemenice s drážkami, náboj a šroub; z0 = vnější čelo (pravá strana auta)
  const g = o.flat ? [[r, 0], [r, w]] : [[r, 0], [r, .003], ...[...Array(6)].flatMap((_, i) => { const a = .003 + (w - .006) * i / 6, d = (w - .006) / 6; return [[r - .003, a + d * .5], [r, a + d]]; }), [r, w]];
  K.a(lat([[0, w * .55], [r * .30, w * .55], [r * .42, w * .5], [r * .80, w * .42], [r * .88, 0], ...g, [r * .5, w], [0, w]], 'z', 40), o.mat || 'black', x, y, z0);
  K.a(cyl(r * .30, w * .5, 'z', r * .34, 24), o.hub || 'steel', x, y, z0 + w * .34); if (o.bolt !== 0) K.bolt(x, y, z0 + w * .12, '-z', o.bolt || .009, 'steel', .009);
  if (o.holes) for (let i = 0; i < o.holes; i++) { const a = i / o.holes * 6.2832; K.a(box(r * .28, r * .34, .002, .0009), 'pit', x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, z0 + w * .44, 0, 0, a); }
}
export function alternator(K, x, y, zp, rot = 0, r = .066) { // zp = vnější čelo řemenice, těleso pokračuje směrem k převodovce
  K.p('alternator'); K.in(x, y, zp, 0, 0, rot, () => {
    pulley(K, 0, 0, 0, .026, .029, { mat: 'steel', bolt: .008 }); K.a(cyl(.012, .03, 'z'), 'steel', 0, 0, .036);
    for (const [z, l, s] of [[.044, .052, 1], [.100, .046, -1]]) { // dva víčkovité kryty s okny
      K.a(lat(s > 0 ? [[0, 0], [r * .46, 0], [r * .70, .004], [r * .97, .016], [r, .024], [r, l]] : [[r, 0], [r, l - .024], [r * .95, l - .010], [r * .72, l], [0, l]], 'z', 44), 'alu', 0, 0, z);
      for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * 6.2832; K.a(box(.004, .0105, l * .52, .0015), 'pit', Math.cos(a) * (r + .0004), Math.sin(a) * (r + .0004), z + (s > 0 ? l * .68 : l * .34), 0, 0, a); K.a(box(r * .30, .009, .003, .001), 'pit', Math.cos(a) * r * .60, Math.sin(a) * r * .60, z + (s > 0 ? .0018 : l - .001), 0, 0, a); }
      K.a(cyl(r * .965, .006, 'z', r * .965, 40), 'copper', 0, 0, z + l * .7);
    }
    K.a(cyl(r * .94, .010, 'z', r * .94, 44), 'steel', 0, 0, .098);
    K.a(ext('xy', [[-r * .72, -r * .5], [r * .35, -r * .72], [r * .72, -r * .1], [r * .55, r * .62], [-r * .45, r * .66]], .142, .168, { r: .014 }), 'black', 0, 0, 0); K.a(box(.030, .024, .026, .004), 'black', r * .25, r * .55, .172); K.a(cyl(.006, .02, 'z'), 'steel', -r * .4, r * .25, .174);
    for (const [a, l] of [[1.95, .022], [-1.25, .022]]) { K.a(box(.030, .026, .070, .006), 'alu', Math.cos(a) * (r + .008), Math.sin(a) * (r + .008), .096, 0, 0, a); K.a(cyl(.0055, .084, 'z', .0055, 10), 'steel', Math.cos(a) * (r + .013), Math.sin(a) * (r + .013), .096); }
  }); K.p('alternator');
}
export function compressor(K, x, y, zp, rot = 0) { // kompresor klimatizace
  K.p('kompresor'); K.in(x, y, zp, 0, 0, rot, () => {
    K.a(lat([[0, .004], [.018, .004], [.020, 0], [.046, 0], [.050, .005], [.0575, .005], ...[...Array(6)].flatMap((_, i) => [[.0550, .0065 + i * .0033], [.0575, .008 + i * .0033]]), [.0575, .027], [.045, .032], [0, .032]], 'z', 44), 'black', 0, 0, 0); K.bolt(0, 0, .004, '-z', .007); for (let i = 0; i < 3; i++) { const a = i * 2.094; K.a(box(.026, .012, .004, .0015), 'steel', Math.cos(a) * .026, Math.sin(a) * .026, .001, 0, 0, a); }
    K.a(lat([[0, 0], [.040, 0], [.052, .012], [.054, .055], [.058, .058], [.058, .066], [.054, .070], [.054, .118], [.046, .132], [0, .134]], 'z', 36), 'alu', 0, 0, .034);
    for (const [a, z] of [[.9, .055], [.9, .145], [3.9, .055], [3.9, .145]]) { K.a(cyl(.012, .03, 'z', .012, 16), 'alu', Math.cos(a) * .061, Math.sin(a) * .061, z); K.a(cyl(.005, .04, 'z', .005, 8), 'steel', Math.cos(a) * .061, Math.sin(a) * .061, z); }
    K.a(box(.044, .030, .040, .006), 'alu', 0, .058, .125); K.a(cyl(.010, .016, 'y'), 'alu', -.011, .079, .125); K.a(cyl(.008, .016, 'y'), 'alu', .012, .079, .125); K.a(box(.022, .018, .022, .003), 'black', -.045, .032, .163);
  });
}
export function starter(K, x, y, z, rot = 0) { // startér; osa podél z, pastorek k zvonu převodovky (z = čelo zvonu)
  K.p('starter'); K.in(x, y, z, 0, 0, rot, () => {
    K.a(lat([[0, 0], [.028, 0], [.036, .010], [.038, .045], [.034, .050], [0, .050]], 'z', 30), 'alu'); K.a(cyl(.036, .100, 'z', .036, 36), 'steelDark', 0, 0, .10); K.a(lat([[.037, 0], [.037, .018], [.030, .026], [0, .027]], 'z', 30), 'steel', 0, 0, .150); for (let i = 0; i < 2; i++) K.bolt((i ? -1 : 1) * .022, .012, .176, 'z', .004);
    K.a(cyl(.022, .062, 'z', .022, 28), 'steelDark', -.012, .058, .085); K.a(cyl(.019, .014, 'z', .017, 24), 'black', -.012, .058, .122); K.a(cyl(.005, .02, 'z'), 'steel', -.018, .064, .136); K.a(cyl(.005, .02, 'z'), 'steel', -.006, .05, .136); K.a(box(.05, .035, .03, .008), 'alu', -.005, .035, .030);
  });
}
export { V, THREE, mergeGeometries };
// ohnutí tvaru: každý bod se posune funkcí f([x, y, z]) a přepočítají se normály
export const ohni = (g, f, crease = .6) => { clean(g); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...f([p.getX(i), p.getY(i), p.getZ(i)])); g.deleteAttribute('normal'); g.computeVertexNormals(); return hrany(g, crease); };

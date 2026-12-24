// Karoserie Fabie I (hatchback, provedení do faceliftu 2004): plechy z fabia.glb a k nim maska, světla, stěrače, kliky a zrcátka.
// Tvar vychází z bočního výkresu, předek je přeměřený ze dvou fotek, podrobnosti z výkresů v dílenské příručce.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { box, cyl, lat, sph, tor, tube, ext, loft, ring } from './stavba.js';
import { OBRYS } from './prostor.js';
const S = 3.879e-3, X = p => (p - 2) * S, Y = p => (571 - p) * S, PX = x => x / S + 2, PY = y => 571 - y / S, H = Math.PI / 2;
const lerp = (A, B, x) => { if (x <= A[0]) return B[0]; for (let i = 1; i < A.length; i++) if (x <= A[i]) return B[i - 1] + (B[i] - B[i - 1]) * (x - A[i - 1]) / (A[i] - A[i - 1]); return B.at(-1); };

// izraelská vlajka na žerdi místo střešní antény: poměr stran 8 : 11, rozměry pruhů a hvězdy v setinách výšky podle předlohy 160 × 220
function vlajka(K, x, y) {
  const H = .28, W = H * 220 / 160, dole = y + .27, tyc = .0045, j = H / 160;
  const bod = (u, v, d) => { const p = u / 220; return [x + tyc + u * j, dole + v * j - .012 * p * p, Math.sin(p * 7.2) * .020 * Math.min(1, p * 2.2) + d]; }; // látka se vlní směrem od žerdi
  // plocha mezi dvěma čarami a → b, rozdělená na dílky, aby kopírovala vlnu
  const pas = (a0, a1, b0, b1, n, m, d) => {
    const g = new THREE.BufferGeometry(), P = [], I = [], mez = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    for (let i = 0; i <= n; i++) for (let k = 0; k <= m; k++) P.push(...bod(...mez(mez(a0, a1, i / n), mez(b0, b1, i / n), k / m), d));
    for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const q = i * (m + 1) + k; I.push(q, q + m + 1, q + 1, q + 1, q + m + 1, q + m + 2); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(P.length / 3 * 2).fill(0), 2)); g.setIndex(I); g.computeVertexNormals(); return g;
  };
  K.a(cyl(tyc, .56, 'y', tyc, 14), 'alu', x, y + .285, 0); K.a(sph(.0085, 1, 1, 1, 16), 'alu', x, y + .568, 0);
  K.a(pas([0, 0], [220, 0], [0, 160], [220, 160], 48, 8, 0), 'vlajkaBila');
  for (const d of [.0014, -.0014]) {
    for (const v of [15, 120]) K.a(pas([0, v], [220, v], [0, v + 25], [220, v + 25], 48, 2, d), 'vlajkaModra');
    for (const s of [1, -1]) { // dva trojúhelníky hvězdy
      const roh = (r, i) => { const a = Math.PI / 2 * s + i * Math.PI * 2 / 3; return [110 + r * Math.cos(a), 80 + r * Math.sin(a)]; };
      for (let i = 0; i < 3; i++) K.a(pas(roh(33, i), roh(33, i + 1), roh(22, i), roh(22, i + 1), 14, 1, d), 'vlajkaModra');
    }
  }
}
export async function nactiPlechy(bin) { // GLB s celočíselnými souřadnicemi převede na běžné sítě
  const gltf = await new GLTFLoader().parseAsync(bin, ''), src = {};
  gltf.scene.traverse(o => { if (!o.isMesh) return; const p = o.geometry.attributes.position, q = o.geometry.attributes.normal, n = p.count, P = new Float32Array(n * 3), Q = new Float32Array(n * 3), k = o.scale.x; for (let i = 0; i < n; i++) { P[3 * i] = p.getX(i) * k; P[3 * i + 1] = p.getY(i) * k; P[3 * i + 2] = p.getZ(i) * k; Q[3 * i] = q.getX(i); Q[3 * i + 1] = q.getY(i); Q[3 * i + 2] = q.getZ(i); }
    src[o.name] = { P, Q, I: Uint32Array.from(o.geometry.index.array) }; });
  return src;
}
const kus = (src, n) => { const s = src[n]; if (!s) throw new Error('chybí plech ' + n); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(s.P.slice(), 3)); g.setAttribute('normal', new THREE.BufferAttribute(s.Q.slice(), 3)); g.setIndex(new THREE.BufferAttribute(s.I.slice(), 1)); return g; };
// průsečíky přímky rovnoběžné s osou s plechem: osa 'x' → (y, z), 'y' → (x, z), 'z' → (x, y)
export function dopad(src, names, ax, u, v) {
  const a = 'xyz'.indexOf(ax), b = a === 0 ? 1 : 0, c = a === 2 ? 1 : 2, r = [];
  for (const n of [].concat(names)) { const { P, I } = src[n]; for (let i = 0; i < I.length; i += 3) { const p = I[i] * 3, q = I[i + 1] * 3, s = I[i + 2] * 3, x0 = P[p + b] - u, x1 = P[q + b] - u, x2 = P[s + b] - u; if ((x0 > 0 && x1 > 0 && x2 > 0) || (x0 < 0 && x1 < 0 && x2 < 0)) continue; const y0 = P[p + c] - v, y1 = P[q + c] - v, y2 = P[s + c] - v, w0 = x1 * y2 - x2 * y1, w1 = x2 * y0 - x0 * y2, w2 = x0 * y1 - x1 * y0; if ((w0 < 0 || w1 < 0 || w2 < 0) && (w0 > 0 || w1 > 0 || w2 > 0)) continue; const d = w0 + w1 + w2; if (Math.abs(d) < 1e-12) continue; r.push((P[p + a] * w0 + P[q + a] * w1 + P[s + a] * w2) / d); } }
  return r.sort((m, n) => m - n);
}
// spodní hrana čelního skla: vzdálenost od středu, x, y
const OKNO = [[0, .1, .2, .3, .4, .45, .5, .55, .6, .63, .66, .69], [1.005, 1.010, 1.022, 1.039, 1.060, 1.071, 1.084, 1.097, 1.113, 1.121, 1.130, 1.140], [1.001, 1.000, .999, .996, .990, .988, .986, .984, .983, .982, .981, .979]];
const sklo = (z, d, n = .010) => { const a = Math.abs(z), t = .607 - .10 * a; return [lerp(OKNO[0], OKNO[1], a) + d - n * .52, lerp(OKNO[0], OKNO[2], a) + d * t + n * .85, z]; }; // bod na skle: d = nad spodní hranou, n = nad povrchem

const MAT = { headlight: 'lens', lensrib: 'lensRib', lamphouse: 'reflector', lampwall: 'lampwall', pena: 'pit', lampbody: 'black', taillight: 'red', tailwhite: 'white', windscreen: 'glass', rearglass: 'glass', glassF: 'glass', glassR: 'glass', glassQ: 'glass', frit: 'frit', fritR: 'frit', gumaF: 'gumaO', gumaR: 'gumaO', gumaQ: 'gumaO', seal: 'black2', seal_F: 'black2', seal_R: 'black2', seal_sklo: 'black2', fstrip: 'plasticD', rstrip: 'plasticD', intake: 'blackD', intake_rim: 'pit', grille: 'pit', grille_rim: 'pit', chromering: 'chrome', lamely: 'plastic', zebra: 'plasticD', lista_narazniku: 'paintDark', mouldF: 'plastic', mouldR: 'plastic', bonnet_in: 'paintDark', apron: 'paintDark', platerec: 'paintDark', shell_in: 'trim', hatch_in: 'dash', doorF_in: 'paint', doorR_in: 'paint', doorF_ram: 'ramecek', doorR_ram: 'ramecek', doorF_okno: 'ramecek', doorR_okno: 'ramecek', ram: 'paint', tesneni_dveri: 'rubber', lem_dveri: 'lem', strop: 'strop', obklad_h: 'strop', obklad_d: 'dash', kartaF: 'dashL', kartaR: 'dashL', kapsaR: 'pit', latkaF: 'latka', latkaR: 'latka' };

export function karoserie(K, src, root) {
  const groups = {}, pivots = {}, put = (n, m) => K.a(kus(src, n), m || MAT[n] || (n.endsWith('_in') ? 'trim' : 'paint'));
  const skupina = (id, parent) => { const g = new THREE.Group(); g.name = id; g.userData.id = id; parent.add(g); return groups[id] = g; };
  const osa = (name, x, y, z, axis, angle) => { const g = new THREE.Group(), i = new THREE.Group(); g.position.set(x, y, z); i.position.set(-x, -y, -z); root.add(g); g.add(i); pivots[name] = { g, axis, angle, t: 0, to: 0 }; return i; };
  const kapota = osa('bonnet', X(248), Y(322), 0, 'z', -.95), kufr = osa('hatch', X(848), Y(214), 0, 'z', 1.25);
  for (const id of ['kapota', 'maska']) skupina(id, kapota); for (const id of ['kufr', 'zadni-sterac', 'treti-brzdove-svetlo', 'zadni-sklo']) skupina(id, kufr);
  const boky = ['doorF', 'doorR', 'glassR', 'glassQ', 'glassF', 'gumaF', 'gumaR', 'gumaQ'], zat = (px, py) => dopad(src, boky, 'z', X(px), Y(py)).at(-1) ?? .8;

  // lem podběhů: spojuje vnitřek podběhu s vnějším plechem a nárazníkem
  const lem = (cx, cy, R, z0, a0, a1, kde) => { const P = []; for (let i = 0; i <= 36; i++) { const a = a0 + (a1 - a0) * i / 36, x = cx + Math.cos(a) * R, y = Math.max(.268, cy + Math.sin(a) * R), z = dopad(src, kde, 'z', x, y).at(-1); if (z > z0 + .006) P.push([[x, y, z0], [x, y, z - .004]]); } return loft(P, { open: 1, crease: .7 }); };
  const lemy = [lem(.830, .2987, .364, .762, -.10, Math.PI + .12, ['fbumper', 'fstrip', 'intake', 'shell']), lem(3.282, .287, .372, .752, -.05, Math.PI + .05, ['rbumper', 'rstrip', 'shell'])];
  K.both((s, l) => {
    K.p('karoserie'); lemy.forEach(g => K.a(g.clone(), 'liner')); ['shell', 'shell_in', 'sill', 'apron', 'seal', 'ram', 'tesneni_dveri', 'lem_dveri', 'strop', 'obklad_h', 'obklad_d'].forEach(n => put(n)); K.p('celni-sklo'); put('windscreen'); put('frit');
    if (s > 0) { K.p('karoserie'); put('zaplata'); } else { K.p('dvirka-paliva'); put('fuelflap'); const z = dopad(src, 'fuelflap', 'z', X(898), Y(342.5)).at(-1); K.a(box(.018, .009, .006, .002), 'paintDark', X(884), Y(345), z - .003); }
    K.p('kapota'); ['bonnet', 'bonnet_in', 'grilleframe'].forEach(n => put(n)); K.p('maska'); ['grille', 'grille_rim', 'chromering', 'lamely'].forEach(n => put(n));
    K.p('kufr'); ['hatch', 'hatch_in', 'platerec'].forEach(n => put(n)); K.p('zadni-sklo'); put('rearglass'); put('fritR'); put('seal_sklo');
    K.p('naraznik-predni'); ['fbumper', 'fbumper_in', 'fstrip', 'intake', 'intake_rim', 'zebra', 'lista_narazniku', 'pena', 'seal_F'].forEach(n => put(n)); K.p('naraznik-zadni'); ['rbumper', 'rbumper_in', 'rstrip', 'seal_R'].forEach(n => put(n));
    svetlomet(K, src, s, l, put); K.p('zadni-svetlo-' + l); put('taillight'); put('tailwhite');
    // boční směrovka na blatníku
    K.p('smerovka-' + l); { const z = dopad(src, 'shell', 'z', X(267.4), Y(395)).at(-1); K.fr([X(267.4), Y(395), z], [1, 0, .02], [0, .05, 1], () => { K.a(ext('xy', [[-.0165, -.021], [.0165, -.021], [.0165, .021], [-.0165, .021]], -.004, .0035, { r: .006, b: .002 }), 'rubber'); K.a(ext('xy', [[-.0140, -.0185], [.0140, -.0185], [.0140, .0185], [-.0140, .0185]], .001, .0070, { r: .005, b: .003 }), 'smer'); for (let i = 0; i < 6; i++) K.a(box(.024, .0010, .0006, 0), 'white', 0, -.013 + i * .0052, .0071); }); }
    // dveře se zrcátkem
    const oF = osa('dvere-predni-' + l, X(324), .6, s * .80, 'y', -1.1 * s), oR = osa('dvere-zadni-' + l, X(588), .6, s * .80, 'y', -1.1 * s); skupina('dvere-predni-' + l, oF); skupina('zrcatko-' + l, oF); skupina('dvere-zadni-' + l, oR); skupina('vypln-predni-' + l, oF); skupina('vypln-zadni-' + l, oR);
    for (const [d, n] of [['dvere-predni-' + l, 'spara_F'], ['dvere-zadni-' + l, 'spara_R']]) { const g = skupina('spara-' + d, root); g.userData.id = 'karoserie'; pivots[d].spara = g; K.p('spara-' + d); put(n, 'black2'); } // tmavý podklad spáry, jen u zavřených dveří
    K.p('dvere-predni-' + l); ['doorF', 'doorF_in', 'doorF_ram', 'doorF_okno', 'glassF', 'gumaF', 'mouldF'].forEach(n => put(n)); klika(K, 553, 359.5, zat); K.p('dvere-zadni-' + l); ['doorR', 'doorR_in', 'doorR_ram', 'doorR_okno', 'glassR', 'glassQ', 'gumaR', 'gumaQ', 'mouldR'].forEach(n => put(n)); klika(K, 793, 352, zat);
    { const L = []; for (let i = 0; i <= 10; i++) { const py = 225.8 + i * 9.42, px = lerp([224, 272, 320], [773.6, 769.8, 766.7], py), z = Math.max(zat(px, py), zat(px - 2, py), zat(px + 2, py)); L.push([[X(px - 3), Y(py), z - .036], [X(px - 3), Y(py), z + .0018], [X(px + 3), Y(py), z + .0018], [X(px + 3), Y(py), z - .036]]); } // sloupek mezi zadním a trojúhelníkovým oknem
      const b = L.at(-1)[1][2]; K.a(loft([...L, L.at(-1).map(([x, y, z]) => [x - .0006, y - .0085, z + .0005])], { crease: .5 }), 'rubber'); K.a(box(.034, .020, .040, 0), 'ramecek', X(766.4), Y(323.4), b - .0245); }
    zrcatko(K, l, zat); vyplne(K, src, l, s, put);
  });
  predek(K, src); zadek(K, src); podSklem(K); strecha(K, src); vzpera(K, root, kapota, groups);
  return { groups, pivots };
}
function klika(K, px, py, zat) { // miska v plechu a černé madlo
  const z = zat(px, py), z2 = zat(px, py - 6), n = Math.atan2(z2 - z, 6 * S); K.in(X(px), Y(py), z, n, 0, .01, () => {
    K.a(sph(1, .042, .038, .010, 30), 'paintDark', -.016, .001, -.0065); K.a(sph(1, .036, .031, .0085, 28), 'miska', -.016, .001, -.0035);
    K.a(loft([[-.088, .0045, .008, .020], [-.080, .0125, .0125, .024], [-.050, .0150, .0125, .034], [0, .0160, .0130, .037], [.050, .0155, .0130, .035], [.078, .0140, .0130, .026], [.092, .0100, .0110, .019], [.096, .0040, .006, .017]].map(([x, b, a, c]) => ring('x', [x, 0, c], a * .72, b, 3, 20)), { crease: .7 }), 'plastic');
    for (const x of [-.072, .082]) K.a(cyl(.0115, .024, 'z', .0125, 18), 'plastic', x, 0, .009); K.a(cyl(.0062, .003, 'z', .0062, 20), 'steelDark', .082, 0, .0335); });
}
// výplně dveří: madlo, klička, obložení (podle S70-0278, S70-0185 a fotek)
const lin = (P, x) => { let i = 0; while (i < P.length - 2 && x > P[i + 1][0]) i++; const [a, b] = [P[i], P[i + 1]], t = b[0] === a[0] ? 0 : Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * t; };
function vyplne(K, src, l, s, put) { // tvar podle fotky čtyř původních výplní usazené do změřených dveřních otvorů, výbava s ručními kličkami podle S70-0278 a S70-0185; polohy v px bočního výkresu
  const na = (n, px, py) => dopad(src, n, 'z', X(px), Y(py))[0] ?? .70, F = ['kartaF', 'latkaF'], R = ['kartaR', 'latkaR'];
  const rovina = (n, px, py, fn, r = 7) => { const z = na(n, px, py), gx = (na(n, px + r, py) - na(n, px - r, py)) / (2 * r * S), gy = (na(n, px, py - r) - na(n, px, py + r)) / (2 * r * S), L = Math.hypot(1, gx), N = Math.hypot(gx, gy, 1); K.fr([X(px), Y(py), z], [1 / L, 0, gx / L], [-gx / N, -gy / N, 1 / N], fn); }; // místní osa z míří ven z auta
  const madlo = (n, T, B, H) => { const x0 = T[0][0], x1 = T.at(-1)[0], xs = [...new Set([...T, ...B, ...H].map(p => p[0]).concat(Array.from({ length: 13 }, (_, i) => x0 + (x1 - x0) * i / 12)))].sort((a, b) => a - b); // opěrka: spodní a horní obrys, vyložení do kabiny
    K.a(loft(xs.map(x => { const t = lin(T, x), b = lin(B, x), h = Math.max(.0025, (b - t) / 2 * S), d = lin(H, x), z = na(n, x, (t + b) / 2); return ring('x', [X(x), Y((t + b) / 2), z + .010 - (d + .010) / 2], (d + .010) / 2, h, 3.4, 26); }), { crease: .55 }), 'dashL'); };
  const klicka = (n, R4, pk) => { const m = R4.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4], [0, 0]); rovina(n, ...m, () => { const Q = R4.map(p => [(p[0] - m[0]) * S, (m[1] - p[1]) * S]), v = k => Q.map(([x, y]) => [x * k, y * (k - .06)]);
      K.a(ext('xy', Q, -.0052, .012, { r: .013, b: .0022 }), 'dashL'); K.a(ext('xy', v(.88), -.0060, -.0046, { r: .010, b: 0 }), 'pit');
      K.a(loft(pk.map(([x, y, h, d]) => ring('x', [(x - m[0]) * S, (m[1] - y) * S, -.0060 - d], .0042, h * S, 3, 16))), 'dashL'); K.a(cyl(.0070, .004, 'z', .0070, 18), 'dashH', (pk[0][0] - m[0]) * S, (m[1] - pk[0][1]) * S, -.0082); }); };
  const okno = (n, px, py, u, v, L) => rovina(n, px, py, () => { K.a(lat([[0, .001], [.0285, .001], [.0285, -.005], [.0215, -.009], [0, -.010]], 'z', 34), 'dashL'); // ruční klička okna: růžice, rameno, otočný knoflík
      K.a(loft([[-.012, .010, .0045, 0], [.0, .0135, .0065, .001], [.35, .0110, .0058, .004], [.8, .0095, .0050, .010], [1, .0110, .0050, .011], [1.1, .0050, .0035, .011]].map(([t, a, b, d]) => { const x = u * L * t, y = v * L * t, c = [x, y, -.0135 - d], o = []; for (let i = 0; i < 14; i++) { const f = i / 14 * Math.PI * 2, p = a * Math.cos(f), q = b * Math.sin(f); o.push([c[0] - v * p, c[1] + u * p, c[2] + q]); } return o; })), 'dashL');
      K.a(lat([[0, 0], [.0105, 0], [.0120, -.004], [.0125, -.018], [.0105, -.025], [0, -.027]], 'z', 24), 'dashL', u * L, v * L, -.0265); });
  const cary = (n, P, d, w, mat, k = 7) => { for (const [a, b] of P) { const t = [b[0] - a[0], b[1] - a[1]], q = Math.hypot(...t), o = [-t[1] / q * w / 2 / S, t[0] / q * w / 2 / S], r1 = [], r2 = []; for (let i = 0; i <= k; i++) { const x = a[0] + t[0] * i / k, y = a[1] + t[1] * i / k, z = na(n, x, y) - d; r1.push([X(x + o[0]), Y(y + o[1]), z]); r2.push([X(x - o[0]), Y(y - o[1]), z]); } K.a(loft([r1, r2], { open: 1 }), mat); } };
  // přední dveře
  K.p('vypln-predni-' + l); put('kartaF'); put('latkaF');
  klicka(F, [[402.6, 357.9], [403, 341.8], [437, 339.7], [442.6, 354.4]], [[416.6, 345.2, 1.6, .001], [418.6, 346.4, 3.6, .003], [422.0, 348.0, 3.9, .007], [426.5, 349.8, 2.6, .010], [434, 350.8, 2.0, .010], [440.2, 351.6, 1.5, .006]]);
  madlo(F, [[422.2, 374.4], [428, 373], [436.4, 372.7], [473.5, 373.4], [477, 375.6], [479.9, 380.4], [482.7, 384.6], [501.8, 384.2], [506, 379.5], [510.2, 376.3], [523.4, 376.9], [536.8, 380.7], [546, 387.2], [547.9, 390.2]], [[422.2, 375], [429.8, 381.1], [441.2, 388.6], [458.8, 396.7], [476.3, 400.6], [498.3, 402.4], [524.7, 402.6], [537.8, 400.1], [544.6, 395.3], [547.9, 390.8]], [[422.2, .004], [426, .016], [436, .029], [455, .039], [480, .046], [525, .050], [540, .044], [546, .028], [547.9, .008]]);
  { const Q = [[437.5, 376.4], [470.5, 377], [474.2, 379.5], [473.4, 389], [468, 393.4], [452, 390], [440, 383.6]], cx = 456, cy = 384, H = [[422.2, .004], [426, .016], [436, .029], [455, .039], [480, .046]], f = p => na(F, p, 384) - lin(H, p); // prohlubeň na prsty v přední části opěrky
    const g = (f(470) - f(440)) / (30 * S), L = Math.hypot(1, g); K.fr([X(cx), Y(cy), f(cx)], [1 / L, 0, g / L], [-g / L, 0, 1 / L], () => { const q = k => Q.map(([a, b]) => [(a - cx) * S * k, (cy - b) * S * k]); K.a(ext('xy', q(1.08), -.0016, .010, { r: .016, b: .0014 }), 'dashL'); K.a(ext('xy', q(.93), -.0022, .0, { r: .014, b: 0 }), 'pit'); }); }
  okno(F, 416.2, 416.1, .978, -.208, .102);
  { const A = [399.3, 395.1], B = [374.2, 418.9], C = [388.9, 438.8], D = [412.9, 404.9], P = []; for (let i = 0; i <= 17; i++) { const t = i / 17, a = [A[0] + (D[0] - A[0]) * t, A[1] + (D[1] - A[1]) * t], b = [B[0] + (C[0] - B[0]) * t, B[1] + (C[1] - B[1]) * t]; P.push([a, b]); } cary(F, P, .0006, .0028, 'pit', 6); } // štěrbiny reproduktoru
  rovina(F, 524.8, 457.9, () => { K.a(ext('xy', [[-.0290, -.0125], [.0290, -.0125], [.0290, .0125], [-.0290, .0125]], -.0032, .010, { r: .003, b: .0012 }), 'red'); }, 4); // výstražné světlo ve spodní části
  { const z = na(F, 546.9, 333.6) + .012; K.a(lat([[.0068, -.004], [.0068, .001], [.0048, .003], [.0042, .003], [.0042, .021], [.0030, .0235], [0, .024]], 'y', 18), 'plastic', X(546.9), Y(331.4), z); }
  // zadní dveře
  K.p('vypln-zadni-' + l); put('kartaR'); put('latkaR'); put('kapsaR');
  klicka(R, [[623.6, 341.5], [623.6, 329.4], [663.9, 328.9], [664.1, 341.2]], [[634.5, 331.8, 1.5, .001], [636.6, 333.0, 3.2, .003], [640, 334.4, 3.5, .007], [645, 336.0, 2.4, .010], [653, 337.2, 1.9, .010], [660.5, 338, 1.4, .006]]);
  madlo(R, [[645.3, 362.8], [648, 360.2], [651.5, 358.8], [668.8, 359.4], [764.7, 376.6]], [[645.3, 363.6], [651.7, 370.6], [669.1, 378.6], [685.4, 386.2], [687.7, 386.2], [690.2, 380.3], [710.2, 382.1], [714, 384.6], [717.6, 390], [746.5, 389.8], [758.9, 386.9], [764.7, 377.4]], [[645.3, .004], [649, .016], [660, .030], [685, .042], [715, .046], [745, .044], [757, .030], [764.7, .006]]);
  okno(R, 623.1, 396.4, -.518, .855, .088);
}
const ohnout = (g, f) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + f(p.getX(i), p.getY(i))); g.computeVertexNormals(); return g; }; // plochý díl přiloží na zakřivený plech
function zrcatko(K, l, zat) { // kryt, sklo a trojúhelníková patka v rohu okna; velikost a vyložení podle bočního snímku a šikmého snímku zepředu
  K.p('zrcatko-' + l); const z0 = zat(366, 330), P = [[352.5, 331.5], [366.5, 313.5], [385.5, 296], [385.5, 333], [353, 334.6]].map(([a, b]) => [X(a), Y(b)]), Pi = [[353.2, 333.4], [352.6, 317.6], [383.2, 292.6], [385.8, 291.4], [385.8, 333]].map(([a, b]) => [X(a), Y(b)]), w = z => .802 + (z - .832) * .845, cy = .979, plech = (x, y) => zat(PX(x), PY(y));
  K.a(ohnout(ext('xy', P, -.012, .0045, { r: .003, b: .002 }), plech), 'plastic'); K.a(ohnout(ext('xy', Pi, -.043, -.034, { r: .006, b: .002 }), plech), 'dashL'); K.a(loft([[z0 - .012, 1.440, .950, .038, .026], [z0 + .014, 1.440, .957, .038, .028], [z0 + .036, 1.438, .966, .037, .034]].map(([z, x, y, a, b]) => ring('z', [x, y, z], a, b, 2.6, 24))), 'plastic');
  K.a(loft([[.826, .024, .036, .014, -.012], [.832, .036, .050, .008, -.006], [.845, .045, .060, .004, -.001], [.870, .050, .0655, .001, 0], [.910, .053, .0665, 0, 0], [.955, .052, .0640, .002, .001], [.985, .046, .0570, .006, .002], [1.002, .034, .0440, .013, .003], [1.008, .018, .026, .020, .004]].map(([z, a, b, dx, dy]) => ring('z', [1.434 + dx, cy + dy, w(z)], a, b, 3.2, 32)), { crease: .9 }), 'plastic');
  const sk = (m, dx0, dx1, r, b, mat) => K.a(ext('zy', [[.848, -.050], [.986, -.048], [.994, .001], [.982, .050], [.852, .051], [.842, .001]].map(([z, y]) => [w(z) + (z > .91 ? -m : m), cy + y * (1 - m * 20)]), dx0, dx1, { r, b }), mat); sk(0, 1.4842, 1.4872, .020, .001, 'plastic'); sk(.006, 1.4866, 1.4886, .018, .0006, 'chrome');
}
function svetlomet(K, src, s, l, put) { // čiré sklo s vroubkovaným lemem, tři odrazové plochy, žárovky a kryt vzadu (podle S94-0092, S94-0093 a S94-0148)
  K.p('svetlomet-' + l); ['headlight', 'lensrib', 'lamphouse', 'lampwall', 'lampbody'].forEach(n => put(n));
  K.a(cyl(.0062, .040, 'x', .0055, 18), 'chrome', .268, .683, .432); K.a(lat([[0, 0], [.010, .001], [.0155, .005], [.0165, .012], [.0145, .022]], 'x', 30), 'chrome', .240, .683, .432); // dálkové s clonou před žárovkou H3
  K.a(cyl(.0060, .036, 'x', .0060, 18), 'lens', .300, .678, .543); K.a(cyl(.0062, .010, 'x', .0055, 18), 'steelDark', .283, .678, .543); K.a(lat([[.0200, 0], [.0235, .002], [.0235, .006], [.0200, .008], [.0165, .006], [.0165, .002], [.0200, 0]], 'x', 34), 'chrome', .322, .678, .543); // potkávací H7
  K.a(cyl(.0075, .010, 'x', .0075, 18), 'steelDark', .318, .6365, .545); K.a(sph(.0050, 1.2, 1, 1, 16), 'lens', .311, .6365, .545); // obrysové
  K.a(cyl(.0100, .016, 'x', .0100, 22), 'steel', .358, .689, .645); K.a(sph(.0125, 1.15, 1, 1, 22), 'amber', .343, .689, .645); K.a(lat([[.0185, 0], [.0210, .002], [.0210, .005], [.0180, .007]], 'x', 30), 'chrome', .357, .689, .645); // směrové
  // zadní kryt se dvěma sponami, konektor, seřizovací šrouby, objímka směrovky
  K.fr([.3560, .688, .500], [.939, 0, -.345], [.345, 0, .939], () => {
    K.a(ext('zy', [[-.142, .030], [-.128, .048], [-.045, .050], [-.030, .040], [.012, .040], [.030, .050], [.092, .048], [.104, .034], [.104, -.026], [.090, -.044], [-.030, -.050], [-.126, -.048], [-.142, -.034]], .0, .020, { r: .010, b: .003 }), 'plastic'); K.a(ext('zy', [[-.124, .030], [-.056, .030], [-.056, -.030], [-.124, -.030]], .018, .0225, { r: .006, b: .001 }), 'plastic'); K.a(cyl(.0060, .004, 'x', .0060, 18), 'black', .0235, 0, -.090); for (let i = 0; i < 3; i++) K.a(box(.004, .058, .003, .001), 'plastic', .0205, -.002, .010 + i * .030);
    for (const z of [-.095, .062]) { K.a(box(.010, .012, .020, .002), 'plastic', .012, .054, z); K.a(box(.004, .020, .016, .001), 'black', .020, .052, z); } K.a(box(.026, .022, .040, .003), 'black', .012, -.060, -.060); K.a(cyl(.0095, .030, 'y', .0095, 14), 'steelDark', .010, .062, -.012); for (let i = 0; i < 10; i++) K.a(box(.0025, .008, .0025, .0005), 'steelDark', .010 + Math.cos(i * .628) * .0098, .074, -.012 + Math.sin(i * .628) * .0098);
  });
  K.a(cyl(.021, .020, 'x', .021, 26), 'black', .436, .686, .642); K.a(box(.034, .012, .030, .003), 'black', .452, .686, .640);
}
function predek(K, src) {
  // maska: 28 svislých lamel a kulatý znak
  K.p('maska');
  K.fr([.1150, Y(380.7) + .0050, 0], [.515, .857, 0], [0, 0, 1], () => znak(K, .0350)); // místní osa y míří ven z masky
  // zámek na kapotě: třmen a páčka pojistky, která vyčnívá maskou
  K.p('kapota'); K.a(tube([[.312, .795, -.018], [.312, .752, -.016], [.316, .744, 0], [.312, .752, .016], [.312, .795, .018]], .0042, { m: 10 }), 'steel'); K.a(box(.060, .004, .070, .002), 'zinc', .312, .806, 0); for (const z of [-.026, .026]) K.bolt(.312, .803, z, '-y', .0055, 'zinc', .005);
  K.a(tube([[.300, .800, -.038], [.268, .786, -.040], [.215, .772, -.040], [.172, .762, -.040]], .0038, { m: 8 }), 'steelDark'); K.a(box(.030, .006, .016, .002), 'black', .160, .759, -.040);
  for (const z of [-.500, .500]) { K.a(cyl(.0125, .016, 'y', .0110, 20), 'rubber', .420, .794, z); } // gumové dorazy
  K.both(() => { K.a(ext('xy', [[.900, .905], [.985, .930], [.985, .950], [.900, .930]], .612, .617, { r: .006, b: .001 }), 'zinc'); K.a(cyl(.0085, .014, 'z', .0085, 18), 'steelDark', X(248), .950, .612); for (const x of [.912, .945]) K.bolt(x, .922 + (x - .912) * .3, .612, '-z', .0050, 'zinc', .004); }); // závěsy
  // nárazník: držák značky, značka, žebra spodního otvoru
  K.p('naraznik-predni'); const bx = (y, z) => dopad(src, ['fbumper', 'fstrip'], 'x', y, Math.max(.0012, Math.abs(z)))[0];
  const ram = (w, h, c, n = 6) => { const P = []; for (const [sz, sy, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= n; i++) { const a = (a0 + i / n) * H; P.push([sz * (w - c) + c * Math.cos(a), sy * (h - c) + c * Math.sin(a)]); } const Q = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], d = Math.hypot(q[0] - p[0], q[1] - p[1]), m = d > .06 ? Math.ceil(d / .045) : 1; for (let j = 0; j < m; j++) Q.push([p[0] + (q[0] - p[0]) * j / m, p[1] + (q[1] - p[1]) * j / m]); }); return Q; };
  const yd = .4640, R0 = ram(.2705, .0690, .010), R1 = ram(.2730, .0715, .012), nad = ([z, y]) => (bx(y + yd, z) ?? .05) + .004; K.a(loft([R1.map(p => [nad(p), p[1] + yd, p[0]]), R1.map(([z, y]) => [.0170, y + yd, z]), R0.map(([z, y]) => [.0135, y + yd, z])], { crease: .5 }), 'plastic');
  K.a(ext('zy', [[-.260, -.055], [.260, -.055], [.260, .055], [-.260, .055]].map(([a, b]) => [a, b + yd - .003]), .0112, .0134, { r: .008, b: .0005 }), 'plate'); for (const z of [-.150, .150]) K.a(cyl(.0055, .002, 'x', .0055, 16), 'plastic', .0106, yd + .024, z);
}
// kulatý znak: černé mezikruží s nápisem a ratolestí, uprostřed zelený okřídlený šíp; místní osa x nahoru, z doprava, y ven
const PISMO = { S: [[.60, .84, .42, 1], [.42, 1, .14, .96], [.14, .96, .06, .74], [.06, .74, .54, .36], [.54, .36, .58, .14], [.58, .14, .34, 0], [.34, 0, .04, .10], [.16, 1.36, .32, 1.16], [.32, 1.16, .48, 1.36]], K: [[.06, 0, .06, 1], [.06, .42, .60, 1], [.24, .60, .64, 0]], O: [[.18, 0, .50, 0], [.50, 0, .68, .24], [.68, .24, .68, .76], [.68, .76, .50, 1], [.50, 1, .18, 1], [.18, 1, 0, .76], [0, .76, 0, .24], [0, .24, .18, 0]], D: [[.06, 0, .06, 1], [.06, 1, .40, 1], [.40, 1, .66, .72], [.66, .72, .66, .28], [.66, .28, .40, 0], [.40, 0, .06, 0]], A: [[0, 0, .33, 1], [.33, 1, .66, 0], [.12, .34, .54, .34]] };
const SIP = [[272, 426], [310, 416], [405, 414], [420, 427], [458, 404], [411, 390], [415, 402], [395, 401], [390, 392], [405, 380], [417, 360], [418, 330], [408, 295], [390, 268], [370, 258], [335, 263], [352, 283], [354, 291], [300, 281], [326, 298], [335, 309], [283, 303], [312, 321], [322, 332], [268, 333], [295, 346], [311, 363], [305, 384], [285, 398]];
function znak(K, R) {
  K.a(lat([[0, -.014], [R * 1.12, -.012], [R * 1.13, .0010], [R * 1.10, .0024], [R * 1.05, .0028], [R * 1.005, .0014], [0, .0014]], 'y', 60), 'chrome'); K.a(cyl(R, .0008, 'y', R, 60), 'black', 0, .0019, 0); K.a(cyl(R * .655, .0010, 'y', R * .655, 50), 'silver', 0, .0021, 0);
  const u = R * .655 / 118; K.a(ext('xz', SIP.map(([a, b]) => [(360 - b) * u, (a - 367) * u]), .0024, .0032, { r: R * .012, b: .0002 }), 'emblem'); K.a(cyl(14 * u, .0006, 'y', 14 * u, 18), 'silver', -2 * u, .0033, 16 * u);
  [['S', 145], ['K', 114], ['O', 84], ['D', 54], ['A', 23]].forEach(([c, d]) => { const a = d * Math.PI / 180, h = R * .20, k = R * .20; for (const [x0, y0, x1, y1] of PISMO[c]) { const q = (x, y) => { const e = (x - .33) * k, f = R * .725 + y * h; return [f * Math.sin(a) - e * Math.cos(a), f * Math.cos(a) + e * Math.sin(a)]; }, [ux, uz] = q(x0, y0), [vx, vz] = q(x1, y1); K.a(box(.0006, .0006, Math.hypot(vx - ux, vz - uz) + R * .035, 0), 'silver', (ux + vx) / 2, .0025, (uz + vz) / 2, 0, Math.atan2(vx - ux, vz - uz)); } });
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) for (const e of [-1, 1]) { const a = -Math.PI / 2 + s * (.10 + i * .135), f = R * (.80 + e * .055), g = a + s * (Math.PI / 2 - e * .6); K.a(sph(R * .062, 1, .10, .32, 8), 'silver', f * Math.sin(a), .0024, f * Math.cos(a), 0, Math.atan2(-Math.cos(g), Math.sin(g))); }
}
function zadek(K, src) {
  const zx = (y, z) => dopad(src, ['hatch', 'platerec', 'rearglass', 'fritR'], 'x', y, Math.max(.0012, Math.abs(z))).at(-1);
  // značka, její osvětlení, madlo, znak a nápisy
  K.p('kufr'); const xp = zx(Y(368.6), 0); K.a(ext('zy', [[-.260, -.055], [.260, -.055], [.260, .055], [-.260, .055]].map(([a, b]) => [a, b + Y(368.6)]), xp + .004, xp + .006, { r: .008, b: .0005 }), 'plate'); K.a(box(.008, .100, .46, .003), 'plastic', xp + .001, Y(368.6), 0); K.both(() => K.a(box(.014, .006, .070, .002), 'white', xp + .010, Y(352.3), .100));
  K.a(box(.012, .010, .150, .003), 'plastic', xp + .010, Y(352.0), 0); const xe = zx(Y(325.6), 0); K.fr([xe, Y(325.6), 0], [-.14, .99, 0], [0, 0, -1], () => znak(K, .0350));
  const PIS = { F: [[0, 0, 0, 1], [0, 1, .62, 1], [0, .54, .52, .54]], A: [[0, 0, 0, .78], [0, .78, .18, 1], [.18, 1, .62, 1], [.62, 1, .62, 0], [0, .46, .62, .46]], B: [[0, 0, 0, 1], [0, 1, .52, 1], [.52, 1, .60, .78], [.60, .78, .50, .54], [0, .54, .50, .54], [.50, .54, .62, .30], [.62, .30, .54, 0], [.54, 0, 0, 0]], I: [[0, 0, 0, 1]] }; // nápis na pravé straně víka
  { let z = -.396; const h = .027, k = .0245; for (const c of 'FABIA') { for (const [a, b, d, e] of PIS[c]) { const za = z - a * k, zb = z - d * k, ya = Y(337) + b * h, yb = Y(337) + e * h, zm = (za + zb) / 2, ym = (ya + yb) / 2, L = Math.hypot(za - zb, ya - yb); K.a(box(.0034, .0042, L + .0036, .0008), 'silver', zx(ym, zm) + .0012, ym, zm, Math.atan2(-(yb - ya), zb - za)); } z -= (c === 'I' ? .013 : .62 * k + .0085); } }
  // zadní stěrač: osa prochází sklem uprostřed dole, raménko leží k pravé straně
  K.p('zadni-sterac'); const g = (py, z, o) => { const x = zx(Y(py), z); return [x + o * .76, Y(py) + o * .65, z]; }; const c = g(297.2, 0, 0); K.fr(c, [-.65, .76, 0], [0, 0, -1], () => { K.a(lat([[.0230, -.004], [.0230, .006], [.0190, .016], [.0120, .022], [0, .023]], 'y', 36), 'plastic'); });
  const sk = (z, d, o) => g(np(z) - d, z, o), np = z => 303.7 + 6.6 * Math.abs(z) ** 1.6; // d = nad spodní hranou skla
  K.a(loft([[.018, .0135, .024], [-.03, .0125, .026], [-.10, .0105, .024], [-.19, .0085, .021], [-.245, .0070, .019]].map(([z, w, o]) => { const p = sk(z, 6.2 - 1.4 * Math.abs(z) / .24, o); return ring('z', p, w * .60, w, 3, 14); })), 'plastic'); K.a(tube([-.035, -.14, -.25, -.36, -.472].map(z => sk(z, 4.6, .009)), .0052, { m: 8 }), 'black'); K.a(tube([-.05, -.15, -.25, -.35, -.46].map(z => sk(z, 5.0, .0160)), .0042, { m: 6 }), 'plastic');
  // třetí brzdové světlo za sklem nahoře (podle S94-0084)
  K.p('treti-brzdove-svetlo'); { const R = Array.from({ length: 13 }, (_, i) => { const z = -.165 + i * .0275, y = Y(231.5 + 6 * z * z); return [zx(y, z) - .010, y, z]; }); for (const [dy, m, d] of [[0, 'red', 0], [-.004, 'black', .022]]) K.a(loft(R.map(([x, y, z]) => [[x - d - .004, y + dy - .007, z], [x - d + .008, y + dy - .012, z], [x - d + (d ? .016 : .004), y + dy + .010, z], [x - d - .012, y + dy + .012, z]]), { crease: .5 }), m); }
  // vyhřívání skla a plynové vzpěry
  K.p('zadni-sklo'); for (let i = 0; i < 11; i++) { const py = 243 + i * 4.7, w = .40 + .10 * i / 10; K.a(tube(Array.from({ length: 9 }, (_, j) => { const z = -w + 2 * w * j / 8; return [(zx(Y(py), z) ?? 3.6) - .003, Y(py), z]; }), .0007, { m: 4, n: 16 }), 'copper'); }
}
function podSklem(K) { // kryt pod čelním sklem s mřížkou, stěrače, trysky (S66-0069, S92-0038)
  K.p('kryt-pod-sklem'); const SE = OBRYS.slice(16).reverse(), sz = SE.map(p => p[2]), sx = SE.map(p => p[0]), sy = SE.map(p => p[1]), zN = .718, KR = [[...OKNO[0], .704, .718], [...OKNO[1], 1.124, 1.100], [...OKNO[2], .966, .955]];
  const profil = z => { const a = Math.abs(z), x0 = lerp([...sz, .690, .718], [...sx, 1.000, 1.050], a) + .010, y0 = lerp([...sz, .690, .718], [...sy, .918, .930], a) + .004, x1 = lerp(KR[0], KR[1], a) + .004, y1 = lerp(KR[0], KR[2], a) - .004, d = x1 - x0; // okraj u těsnění → mřížka → hřbítek → prohlubeň → sklo
    return [[x0 - .002, y0 - .008], [x0, y0], [x0 + .012 * Math.min(1, d / .09), y0 + .001], [x0 + d * .36, y0 + .014], [x0 + d * .44, y0 + .015], [x0 + d * .52, y0 + .011], [x0 + d * .64, y0 + .010 + (y1 - y0 - .010) * .22], [x0 + d * .84, y0 + .010 + (y1 - y0 - .010) * .66], [x1, y1], [x1 + .006, y1 - .006]].map(([x, y]) => [x, y, z]); };
  const Z = Array.from({ length: 65 }, (_, i) => -zN + 2 * zN * i / 64); K.a(loft(Z.map(profil), { open: 1, crease: .7 }), 'kryt');
  const na = (z, t) => { const p = profil(z), a = p[2], b = p[3]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z]; };
  for (const [z0, z1] of [[-.440, -.386], [-.350, -.258], [-.224, -.030], [.012, .206], [.246, .340], [.380, .438]]) { const n = Math.round((z1 - z0) / .0066); for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n; for (let j = 0; j < 3; j++) { const p = na(z, .20 + j * .29); K.a(box(.0060, .0012, .0036, .0004), 'pit', p[0], p[1] + .0008, p[2], 0, .5, .42); } } }
  for (const z of [-.368, -.008, .358]) { const p = na(z, .40); K.a(cyl(.0085, .003, 'y', .0075, 20), 'black', p[0], p[1] + .002, z, 0, 0, .3); } K.p('trysky-ostrikovacu'); for (const z of [-.241, .226]) { const p = na(z, .52); K.a(box(.022, .010, .020, .003), 'black', p[0], p[1] + .005, z, 0, 0, .35); K.a(sph(.0030, 1, 1, 1, 10), 'steel', p[0] + .008, p[1] + .011, z); }
  // stěrače v klidové poloze: levý delší 530 mm, pravý kratší
  K.p('sterace'); const list = (z0, z1, d0, d1) => { const q = t => sklo(z0 + (z1 - z0) * t, d0 + (d1 - d0) * t, .010), h = t => sklo(z0 + (z1 - z0) * t, d0 + (d1 - d0) * t, .021), T = Array.from({ length: 13 }, (_, i) => i / 12); K.a(tube(T.map(q), .0040, { m: 6 }), 'rubber'); K.a(tube(T.slice(1, 12).map(t => { const p = h(t); return [p[0], p[1] + .004 * Math.sin(t * Math.PI), p[2]]; }), .0032, { m: 6 }), 'black'); for (const t of [.12, .32, .68, .88]) { const a = q(t), b = h(t); K.a(tube([a, b], .0032, { m: 6, n: 3 }), 'black'); } };
  const rameno = (p0, p1, p2, p3) => { K.a(cyl(.0145, .024, 'y', .0130, 24), 'plastic', p0[0], p0[1] + .006, p0[2], 0, 0, .25); K.a(sph(.0135, 1, .55, 1, 20), 'plastic', p0[0] - .002, p0[1] + .019, p0[2]); const R = [[p0, .0140, .0070], [p1, .0110, .0085], [p2, .0075, .0060], [p3, .0060, .0040]]; const d = new THREE.Vector3(...p3).sub(new THREE.Vector3(...p0)).normalize(); K.a(loft(R.map(([p, w, h]) => { const c = new THREE.Vector3(p[0], p[1] + .012, p[2]), up = new THREE.Vector3(-.5, .86, 0), sd = new THREE.Vector3().crossVectors(d, up).normalize(); return [[1, -1], [1, 1], [-1, 1], [-1, -1]].map(([a, b]) => { const q = c.clone().addScaledVector(sd, a * w).addScaledVector(up, b * h); return [q.x, q.y, q.z]; }); }), { crease: .5 }), 'plastic'); };
  list(.352, -.178, .014, .006); list(-.205, -.645, .010, .014);
  rameno([1.012, .966, .566], [1.052, .984, .478], sklo(.30, .008, .012), sklo(.095, .014, .012)); rameno([.956, .972, .124], [.968, .986, .020], sklo(-.20, .002, .012), sklo(-.425, .014, .012));
}
function strecha(K, src) {
  K.p('karoserie'); const vr = (x, z) => dopad(src, 'shell', 'y', x, z).at(-1);
  K.both(() => { const P = []; for (let i = 0; i <= 16; i++) { const px = 492 + (846 - 492) * i / 16, z = .520 - .010 * ((px - 660) / 190) ** 2; const y = vr(X(px), z); if (y !== undefined) P.push([X(px), y, z]); } if (P.length > 6) K.a(loft(P.map(([x, y, z]) => [[x, y - .004, z - .0065], [x, y + .0012, z - .0052], [x, y - .0004, z + .0052], [x, y - .006, z + .0065]]), { crease: .7 }), 'plastic'); }); // lišty ve střešních žlábcích
  K.p('antena'); const y = vr(X(812), .002) ?? Y(204.6); K.a(loft([[-.030, 0, .019], [-.022, .010, .0165], [-.002, .020, .012], [.014, .026, .008]].map(([x, h, w]) => ring('y', [X(812) + x * .35, y + h, 0], w * 1.5, w, 2.4, 24))), 'plastic'); K.in(X(812), 0, 0, 0, -.62, 0, () => vlajka(K, 0, y)); /* pootočená, aby byla vidět i zepředu */
}
function vzpera(K, root, kapota, groups) { // vzpěra: složená leží na kapotě, při otevření stojí v oranžovém držáku u věže tlumiče
  K.p('vzpera-kapoty'); K.a(ext('xz', [[.826, .612], [.876, .612], [.884, .640], [.866, .652], [.832, .648]], .808, .814, { r: .006 }), 'orange'); K.a(cyl(.0085, .020, 'y', .0075, 18), 'orange', .851, .820, .631);
  const slozena = new THREE.Group(), stoji = new THREE.Group(); slozena.userData.id = stoji.userData.id = 'vzpera-kapoty'; kapota.add(slozena); root.add(stoji);
  const m = (pts, r, par) => { const o = new THREE.Mesh(tube(pts, r, { m: 10 }), K.M.black); o.castShadow = true; par.add(o); };
  m([[.838, .872, .586], [.834, .864, .592], [.800, .853, .594], [.700, .823, .592], [.640, .803, .590], [.628, .799, .584]], .0036, slozena); m([[.8512, .816, .631], [.8515, .90, .620], [.852, .97, .604], [.8525, 1.030, .590]], .0036, stoji); stoji.visible = false;
  K.p('kapota'); K.a(box(.034, .024, .004, .001), 'zinc', .846, .884, .592); K.a(cyl(.0095, .010, 'z', .0095, 18), 'rubber', .840, .876, .590); K.a(box(.018, .012, .012, .003), 'black', .690, .824, .592); groups.__vzpera = { slozena, stoji };
}
// zkouška v laboratoři
export async function LAB(K, o) { const b = await (await fetch('/fabia.glb')).arrayBuffer(), src = await nactiPlechy(b), root = new THREE.Group(), r = karoserie(K, src, root); const f = K.finish; K.finish = (p, g) => { p.add(root); const v = r.groups.__vzpera; delete r.groups.__vzpera; for (const k in o.open || {}) if (r.pivots[k]) { const q = r.pivots[k]; q.g.rotation[q.axis] = q.angle * o.open[k]; if (q.spara) q.spara.visible = false; } if (o.open?.bonnet) { v.slozena.visible = false; v.stoji.visible = true; } return f(root, { ...r.groups, ...g }); }; }

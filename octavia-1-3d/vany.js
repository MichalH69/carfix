// Olejová vana dieselů ('tdi'), stejná pro všechny čtyři. Vany benzinových motorů mají své soubory.
import { cyl, lat, ext as profil, loft } from './stavba.js';
import { box, rovne } from './pomucky.js';
import { X0, Y0 } from './miry.js';
const ext = (p, P, a, b, o) => rovne(profil(p, P, a, b, o), p, a, b);

// Obrys příruby je v rovině spodku bloku [u, z] (u = dozadu od osy klikového hřídele), F = sklon motoru, vb = výška spodku bloku.
// Miska je z příčných řezů [z, x vpředu, x vzadu, y dna] ve vozových souřadnicích; dy = o kolik je dno vzadu výš než vpředu.
const VANY = {
  // litá vana se žebry, vlevo se rozšiřuje k převodovce; řezy ve voze, motor je nakloněný o 15° dozadu
  tdi: { F: -.262, vb: -.066, t: .012, mat: 'aluDark', r: .034, zebra: .0165,
    obrys: [[-.106, -.276, .02], [-.090, -.298, .02], [.088, -.298, .02], [.104, -.276, .02], [.110, -.060, .02], [.134, .020, .02], [.134, .074, .008], [-.124, .074, .008], [-.124, .010, .02], [-.106, -.050, .02]],
    rezy: [[-.294, .640, .806, .245], [-.288, .630, .814, .212], [-.272, .626, .816, .196], [-.240, .625, .817, .190], [-.200, .625, .817, .191], [-.100, .626, .818, .199], [0, .628, .822, .213], [.044, .630, .828, .224], [.059, .636, .824, .237]] }
};

// krajní u obrysu na příčce z
const mez = (P, z) => { const X = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; if (a[1] !== b[1] && (a[1] - z) * (b[1] - z) <= 0) X.push(a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1])); }); return [Math.min(...X), Math.max(...X)]; };

export function vana(K, typ) {
  const V = VANY[typ], { F, vb, t, mat, obrys: P } = V, c = Math.cos(F), s = Math.sin(F), zs = P.map(p => p[1]), z0 = Math.min(...zs) + .004, z1 = Math.max(...zs) - .004;
  const svet = (u, v) => [X0 + u * c - v * s, Y0 + u * s + v * c], hrana = x => Y0 + vb * c + (x - X0 + vb * s) * s / c - .002; // výška příruby nad bodem x
  // řez: od příruby vpředu dolů, přes dno a nahoru vzadu; d = o kolik zvětšit do stran
  const rez = ([z, a, b, y], d = 0, h = 0) => { const [u0, u1] = mez(P, Math.min(z1, Math.max(z0, z))), xa = Math.max(a - .004, svet(u0, vb)[0] + .012), xb = Math.min(b + .004, svet(u1, vb)[0] - .012), ya = hrana(xa), yb = hrana(xb), w1 = y + (V.dy || 0), r = Math.min(V.r, (Math.min(ya - y, yb - w1) - .016) * .62), o = [[xa, ya], [xa, ya - .010], [a - d, y + r + (ya - .010 - y - r) * .58], [a - d, y + r]];
    for (let i = 1; i <= 5; i++) { const w = i / 5 * Math.PI / 2; o.push([a - d + r * (1 - Math.cos(w)), y + h + (r - h) * (1 - Math.sin(w))]); } o.push([(a + b) / 2, (y + w1) / 2 + h]); for (let i = 5; i >= 1; i--) { const w = i / 5 * Math.PI / 2; o.push([b + d - r * (1 - Math.cos(w)), w1 + h + (r - h) * (1 - Math.sin(w))]); }
    o.push([b + d, w1 + r], [b + d, w1 + r + (yb - .010 - w1 - r) * .58], [xb, yb - .010], [xb, yb]); return o.map(([x, q]) => [x, q, z]); };
  K.p('olejova-vana'); K.a(loft(V.rezy.map(q => rez(q)), { crease: .55 }), mat);
  const mezi = z => { const R = V.rezy; let i = R.findIndex(q => q[0] >= z); if (i < 1) i = 1; const a = R[i - 1], b = R[i], k = (z - a[0]) / (b[0] - a[0]); return a.map((v, j) => v + (b[j] - v) * k); };
  // příruba se šrouby po obvodu
  K.in(X0, Y0, 0, 0, 0, F, () => { K.a(ext('xz', P, vb - t, vb, { r: .014, b: Math.min(.0012, t * .4) }), mat);
    const n = P.length, L = P.map((a, i) => { const b = P[(i + 1) % n]; return Math.hypot(b[0] - a[0], b[1] - a[1]); }), O = L.reduce((q, v) => q + v, 0), N = Math.round(O / .052); let area = 0; P.forEach((a, i) => { const b = P[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; });
    for (let k = 0; k < N; k++) { let d = (k + .4) / N * O, i = 0; while (d > L[i]) d -= L[i++]; const a = P[i], b = P[(i + 1) % n], q = Math.min(.92, Math.max(.08, d / L[i])), nx = (b[1] - a[1]) / L[i] * Math.sign(area), nz = -(b[0] - a[0]) / L[i] * Math.sign(area), x = a[0] + (b[0] - a[0]) * q - nx * .0085, z = a[1] + (b[1] - a[1]) * q - nz * .0085; K.bolt(x, vb - t, z, '-y', .0050, 'zinc', .006); if (t > .006) K.a(cyl(.0085, .012, 'y', .0085, 14), mat, x, vb - t + .003, z); }
    if (t < .006) K.a(ext('xz', P, vb - .0055, vb - .0025, { r: .014, b: .0008 }), mat); }); // ohnutý lem plechové vany
  // litá žebra na bocích
  if (V.zebra) for (let z = V.rezy[2][0] + .010; z < V.rezy.at(-2)[0]; z += V.zebra) { const q = mezi(z); K.a(loft([rez([z - .0016, ...q.slice(1)], .0035, .012), rez([z + .0016, ...q.slice(1)], .0035, .012)], { crease: .4 }), mat); }
  const sroub = (x, y, z, ax) => { K.a(cyl(.0165, .010, ax.at(-1), .0165, 22), mat, x, y, z); const d = ax[0] === '-' ? -1 : 1, e = ax.at(-1); K.a(cyl(.0135, .0022, e, .0135, 22), 'copper', x + (e === 'x' ? d * .0060 : 0), y + (e === 'y' ? d * .0060 : 0), z + (e === 'z' ? d * .0060 : 0)); K.bolt(x + (e === 'x' ? d * .0070 : 0), y + (e === 'y' ? d * .0070 : 0), z + (e === 'z' ? d * .0070 : 0), ax, .0105, 'zinc', .011); }; // výpustný šroub s těsnicím kroužkem
    sroub(.624, .220, -.140, '-x'); // výpust na přední stěně
    // snímač hladiny a teploty oleje vzadu u převodovky, tři šrouby a kabel dozadu
    K.in(-.012, -.001, 0, 0, 0, 0, () => { K.a(lat([[0, 0], [.040, 0], [.042, .003], [.042, .010], [0, .010]], 'y', 40), mat, .790, .1985, -.030); K.p('snimac-oleje'); K.a(ext('xz', [[.756, -.056], [.808, -.062], [.822, -.030], [.808, .002], [.756, -.004]], .184, .198, { r: .014, b: .002 }), 'black'); for (let i = 0; i < 4; i++) K.a(box(.003, .003, .040, 0), 'black', .766 + i * .009, .1828, -.030); for (const [x, z] of [[.758, -.030], [.812, -.054], [.812, -.006]]) K.bolt(x, .184, z, '-y', .0042, 'zinc', .005); K.a(box(.034, .016, .022, .003), 'black', .832, .192, -.030); K.a(box(.022, .020, .026, .003), 'grey', .852, .1946, -.030); K.p('olejova-vana'); });
    // tři šrouby do skříně převodovky
    for (const [x, y] of [[.625, .325], [.735, .245], [.836, .282]]) { K.a(cyl(.015, .030, 'z', .015, 20), mat, x, y, .054); K.bolt(x, y, .039, '-z', .0085, 'zinc', .009); }
}

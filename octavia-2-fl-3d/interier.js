// Interiér Octavie II: palubní deska, přístroje, volant, střední konzola, pedály, topení, pojistky a relé. Sedadla, pásy, koberec a obložení jsou v interier-kabina.js.
// Polohy jsou ze společného vyrovnání fotek interiéru a karoserie (x od předního nárazníku, y od země, +z vlevo), tvary z fotek a z dílenské příručky (kapitoly 68, 70, 80, 90, 94, 97).
import { THREE, box, cyl, sph, tor, tube, ring } from './stavba.js';
import { tunel } from './podvozek.js';
import { H, lerp, sst, SPL, lat, loft, ext, ohni, barvy, kabina } from './interier-kabina.js';

// ---- polohy hlavních celků (pro doladění podle karoserie) ----
export const DESKA = [0, 0]; // posun celé desky [x, y]
export const VOLANT = { c: [1.800, .903, .371], sklon: 29 * Math.PI / 180, r: .1875 }; // střed věnce, sklon sloupku, vnější poloměr
const ZK = .702; // poloviční šířka desky
const PRED = [[0, .12, .24, .36, .47, .59, .66, .702], [1.195, 1.200, 1.228, 1.264, 1.302, 1.342, 1.354, 1.356]]; // přední hrana desky pod čelním sklem
const BUD = { x: 1.546, y: .8985, z: .373, a: .349 }; // střed přístrojů a sklon čela
const KAP = { z: .373, w: .181 }; // kapota nad přístroji
const PAN = { x: 1.6385, y: .9030, a: .4119 }; // horní hrana středového panelu a jeho sklon

const smer = a => [Math.sin(a), -Math.cos(a), 0];
const plocha = (K, x, y, z, a, fn, dz = 0) => K.fr([x, y, z], smer(a), [dz, 0, 1], fn); // místně x dolů po ploše, z doleva, y ven k cestujícím
const zrc = P => [...P, ...P.filter(p => Math.abs(p[1]) > 1e-6).map(([a, b, r]) => [a, -b, r]).reverse()]; // doplní zrcadlovou polovinu obrysu

// ================= palubní deska =================
const PL = [[1.425, .9752], [1.470, .9730], [1.505, .9692], [1.530, .9640], [1.5475, .9570], [1.5650, .9460], [1.5850, .9302], [1.6050, .9142], [1.6225, .8992], [1.6325, .8892], [1.6365, .8790], [1.6382, .8670], [1.6388, .8580], [1.6375, .8548], [1.6320, .8535]]; // prostý řez vrškem
const ST = [[1.425, .9782], [1.470, .9822], [1.510, .9832], [1.543, .9800], [1.567, .9728], [1.5825, .9610], [1.600, .9470], [1.6140, .9340], [1.6225, .9235], [1.6290, .9130], [1.6350, .9020], [1.6400, .8900], [1.6440, .8790], [1.6400, .8700], [1.6320, .8600]]; // řez středními výdechy
const BO = [[1.432, .9778], [1.475, .9770], [1.515, .9727], [1.548, .9648], [1.575, .9532], [1.592, .9425], [1.6005, .9340], [1.6080, .9225], [1.6175, .9065], [1.6275, .8925], [1.6345, .8800], [1.6378, .8670], [1.6388, .8580], [1.6375, .8548], [1.6320, .8535]]; // hned vedle kapoty přístrojů
const mix = (A, B, k) => A.map(([x, y], i) => [x + (B[i][0] - x) * k, y + (B[i][1] - y) * k]);
function kapota(z) { // řez kapotou přístrojů: vršek, hrana, vnitřek a dno
  const d = Math.min(Math.abs(z - KAP.z), KAP.w), q = d / KAP.w, y = .9417 + .0931 * (1 - q ** 1.87) ** .667, x = 1.6637 - .0649 * (y - .95) - .0684 * q * q, P = [];
  for (const t of [.10, .28, .47, .66, .84, .965]) { const X = 1.408 + (x - .004 - 1.408) * t, a = .9765 + (y + .0015 - .9765) * (1 - (1 - t) ** 1.45), b = lerp(BO.map(p => p[0]), BO.map(p => p[1]), X); P.push([X, (a + b + Math.hypot(a - b, .004)) / 2]); } // po stranách navazuje na desku vedle kapoty
  P.push([x, y - .0025], [x - .0010, y - .0075], [x - .0085, y - .0110]);
  if (d > .155) { const w = BUD.x + (d - .155) / (KAP.w - .155) * .046; P.push([w - .012, Math.min(y - .016, .955)], [w + .008, .848]); }
  else { const n = lerp([0, .045, .085, .12, .150, .155], [.080, .0795, .068, .056, .042, .038], d); P.push([BUD.x - .342 * n - .0045, BUD.y + .940 * n - .0016], [BUD.x + .342 * .0615 - .0045, BUD.y - .940 * .0615 - .0016]); }
  P.push([1.600, .846], [1.624, .8515], [1.6375, .8548], [1.6320, .8535]); return P;
}
const sed = z => sst(.17, .26, -z) * (1 - sst(.50, .585, -z)); // mělká prohlubeň před spolujezdcem
export function horni(z) { // řez horním tmavým dílem desky
  const a = Math.abs(z), d = Math.abs(z - KAP.z) - KAP.w, b = sed(z), P0 = PL.map(([x, y], i) => [x - (i > 4 && i < 9 ? .004 * b : 0), y - b * (i < 5 ? .011 : i < 9 ? .006 : 0)]);
  let P; if (d <= 0) P = kapota(z); else if (a < .20 && z > 0) P = mix(ST, BO, sst(.150, .191, a)); else if (a < .20) P = mix(ST, P0, sst(.150, .197, a)); else P = z > 0 ? mix(BO, P0, sst(0, .048, d)) : P0;
  return [[1.4005, .9685 - .011 * b, z], [1.4045, .9738 - .011 * b, z], [1.4110, .9762 - .011 * b, z], ...P.map(([x, y]) => [x, y, z])];
}
const DOL = [[1.6320, .8270], [1.6300, .8230], [1.6365, .8185], [1.6395, .8080], [1.6390, .7850], [1.6350, .7500], [1.6285, .7150], [1.6205, .6900], [1.6120, .6735], [1.5930, .6630], [1.5200, .6550], [1.4200, .6500], [1.3600, .6480]];
const vyr = z => sst(.255, .285, z) * (1 - sst(.455, .485, z)); // výřez pod sloupkem řízení
const konec = z => lerp([-.585, -.565, -.276, -.266, -.156, -.146, .146, .156], [1.360, 1.490, 1.490, 1.514, 1.514, 1.580, 1.580, 1.360], z); // kam dopředu sahá spodek desky: u topení a ventilátoru je otevřený
const dolni = z => DOL.map(([x, y], i) => { const X = i > 9 ? Math.max(x, konec(z)) : x; return [X - (i < 4 ? .004 : 0) * vyr(z), (i > 9 ? lerp([1.360, 1.420, 1.520, 1.593], [.648, .650, .655, .663], X) : y) - vyr(z) * lerp([0, 3, 5, 8], [.048, .046, .020, 0], i), z]; });
const RAD = [.0925, .8925, .7850], bezR = (P, h) => P.map(([x, y, z]) => Math.abs(z) < RAD[0] && (h ? y < RAD[1] : y > RAD[2]) ? [1.6390, h ? RAD[1] : RAD[2], z] : [x, y, z]); // otvor pro rádio: poloviční šířka, y od a do
const lice = (z, y) => { const P = dolni(z).slice(2, 10); return lerp(P.map(p => -p[1]), P.map(p => p[0]), -y); }; // x na spodním dílu ve výšce y, i ve výřezu pod sloupkem

function deska(K) {
  K.p('palubni-deska'); const S = []; for (let i = 0; i <= 88; i++) S.push(-ZK + 2 * ZK * i / 88);
  for (const e of [-1, 1]) { for (const d of [0, .0006, .002, .005, .010, .017, .026, .036, .048]) S.push(KAP.z + e * (KAP.w - d)); for (const d of [.0015, .006, .014, .026, .040]) S.push(KAP.z + e * (KAP.w + d)); for (const d of [.0922, .0928, .150, .160, .170, .180, .188]) S.push(e * d); }
  const T = [...new Set(S.map(v => +v.toFixed(5)))].filter(v => Math.abs(v) <= ZK + 1e-6).sort((a, b) => a - b);
  K.a(loft(T.map(z => bezR(horni(z), 1)), { open: 1, crease: .8 }), 'deskaT');
  const D = T.filter((z, i) => i % 2 === 0 || i === T.length - 1 || Math.abs(Math.abs(z) - .0925) < .0004); K.a(loft(D.map(z => bezR(dolni(z))), { open: 1, crease: .8 }), 'deskaS');
  K.a(loft([[1.572, .846], [1.566, .840], [1.560, .800], [1.558, .742]].map(([x, y]) => [[x, y, .168], [x, y, .330], [x, y, .492]]), { open: 1, crease: .6 }), 'deskaP'); // tmavé pozadí výřezu kolem sloupku řízení
  // přední pás s dlouhou mřížkou odmrazování a snímačem slunce
  const xf = z => lerp(PRED[0], PRED[1], Math.abs(z)); K.a(loft(D.map(z => { const f = xf(z), b = sed(z); return [[1.362, .9640], [Math.max(f + .010, 1.350), .9660], [f + .006, .9668], [f, .9695], [f + .003, .9732], [f + .014, .9748], [(f + 1.40) / 2, .9752 - .004 * b], [1.394, .9738 - .011 * b], [1.3990, .9700 - .011 * b], [1.4000, .9640 - .011 * b]].map(([x, y]) => [x, y, z]); }), { open: 1, crease: .8 }), 'deskaP');
  const mr = z => xf(z) + .034; K.a(loft(Array.from({ length: 41 }, (_, i) => { const z = -.56 + 1.12 * i / 40, w = .0115 * (1 - (Math.abs(z) / .5605) ** 14) + .0005; return [[mr(z) - w, .9756, z], [mr(z) + w, .9757, z]]; }), { open: 1 }), 'pit');
  for (let i = 0; i < 74; i++) { const z = -.545 + 1.09 * i / 73; K.a(box(.021, .0012, .0035, 0), 'deskaP', mr(z), .9757, z); }
  K.a(ext('xz', [[-.018, -.030], [.010, -.036], [.016, -.020], [.016, .020], [.010, .036], [-.018, .030]], 0, .006, { r: .004, b: .0015 }), 'deskaV', 1.312, .974, .020); K.a(lat([[0, .0125], [.008, .0115], [.0135, .007], [.0145, 0]], 'y', 24), 'knof', 1.312, .979, .020);
  // výdechy na boční skla
  for (const e of [1, -1]) K.in(1.442, .9752 - .001, e * .602, 0, e * .25, -.03, () => { K.a(ext('xz', [[-.024, -.032], [.022, -.036], [.024, .036], [-.022, .032]], -.003, .0026, { r: .006, b: .001 }), 'deskaV'); for (let i = 0; i < 9; i++) K.a(box(.036, .0016, .0040, 0), 'pit', 0, .0026, -.0275 + i * .0069); });
}
// ---- výdechy vzduchu (S80-0124, S80-0125) ----
const yst = x => lerp(ST.map(p => p[0]), ST.map(p => p[1]), x);
function vydechy(K) {
  K.p('palubni-deska'); const L = []; // víko nad středními výdechy
  for (let i = 0; i <= 28; i++) { const u = -1 + i / 14, a = Math.abs(u), xf = 1.450 + .007 * a * a + .026 * sst(.80, 1, a), R = []; for (const [v, h] of [[0, -.004], [.012, .0018], [.05, .0030], [.2, .0032], [.45, .0032], [.72, .0032], [.93, .0030], [1, .0026]]) { const x = xf + (1.5675 - xf) * v; R.push([x, yst(x) + (a > .999 ? -.004 : a > .97 ? h * .4 : h), u * (.131 + .0185 * v)]); } L.push(R); }
  K.a(loft(L, { open: 1, crease: .8 }), 'deskaV'); K.a(box(.0016, .0010, .098, 0), 'deskaL', 1.5450, yst(1.545) + .0036, 0, 0, 0, -.10);
  const pil = (x, z, w) => { K.a(ext('xz', [[x - .0036, z - w], [x + .0036, z - w], [x + .0036, z + w], [x - .0036, z + w]], .0020, .0032, { r: .0035, b: .0002 }), 'pit'); K.a(cyl(.0062, w * 1.15, 'z', .0062, 16), 'knof', x, -.0008, z); K.a(box(.0010, .0014, w * .16, 0), 'deskaL', x, .0052, z); };
  const stup = (x0, z, n, d) => { K.a(box(n * d + .006, .0012, .0070, 0), 'knof', x0, .0030, z); for (let i = 0; i < n; i++) K.a(box(d * .42, .0022, .0052, .0004), i === n - 1 ? 'deskaL' : 'knofS', x0 + (i - (n - 1) / 2) * d, .0038, z); };
  plocha(K, 1.5893, .9567, 0, Math.PI / 2 - .6687, () => { // čelo se dvěma mřížkami a výstražným tlačítkem mezi nimi
    const B = e => [[[-.0262, .0162 * e], [.0258, .0168 * e], [.0258, .1285 * e], [-.0262, .1260 * e]], .003];
    K.a(ext('xz', zrc([[-.0305, .1495, .002], [.0100, .1500], [.0330, .1480, .02], [.0455, .1390, .012]]), -.008, .0030, { r: .006, b: .0018, holes: [B(1), B(-1), [[[-.0262, -.0128], [.0258, -.0128], [.0258, .0128], [-.0262, .0128]], .002]] }), 'deskaV');
    K.a(box(.0530, .0008, .2560, 0), 'black2', 0, -.0004, 0);
    for (const e of [1, -1]) { for (let i = 0; i < 4; i++) K.a(box(.0024, .0030, .1105, .0006), 'deskaV', -.0157 + i * .0104, .0012, e * .0726);  stup(.001, e * .1375, 5, .0068); pil(.0362, e * .0767, .0215); }
    K.p('spinace-stred'); K.a(ext('xz', [[-.0195, -.0112], [.0140, -.0112], [.0140, .0112], [-.0195, .0112]], -.004, .0034, { r: .003, b: .0014 }), 'knof'); K.a(ext('xz', [[-.0110, 0], [.0050, -.0085], [.0050, .0085]], .0032, .0038, { r: .001, b: 0, holes: [[[[-.0072, 0], [.0030, -.0056], [.0030, .0056]], 0]] }), 'red'); K.a(ext('xz', [[-.0050, 0], [.0018, -.0036], [.0018, .0036]], .0032, .0038, { r: .0003, b: 0 }), 'popis'); K.p('palubni-deska'); K.a(box(.0100, .0040, .0224, .001), 'knof', .0202, .0002, 0);
  });
  for (const e of [1, -1]) K.in(0, 0, 0, 0, 0, 0, () => plocha(K, 1.5870, .9292, .6400, Math.PI / 2 - .6870, () => { // boční výdech: nahoře vykloněný k okraji
    const s = x => -.10 * x, O = (a, b, m) => [[-.0510 + m, a + m], [-.0510 + m, b - m], [.0660 - m, b - m], [.0660 - m, a + m]].map(([x, z]) => [x, z + s(x)]);
    K.a(ext('xz', O(-.0480, .0420, 0), -.010, .0034, { r: .010, b: .0020, holes: [[[[-.0435, -.0255], [-.0435, .0335], [.0435, .0335], [.0435, -.0255]].map(([x, z]) => [x, z + s(x)]), .003]] }), 'deskaV'); K.a(ext('xz', [[-.0440, -.0262], [-.0440, .0342], [.0440, .0342], [.0440, -.0262]].map(([x, z]) => [x, z + s(x)]), .0014, .0022, { r: .002, b: 0 }), 'black2');
    for (let i = 0; i < 7; i++) { const x = -.0327 + i * .0109; K.a(box(.0024, .0026, .0590, .0006), 'deskaV', x, .0032, .004 + s(x)); } 
    K.in(-.004, 0, -.0365, 0, .10, 0, () => stup(0, 0, 5, .0072)); pil(.0565, .004 + s(.0565), .0150);
  }, .10), [1, 1, e]);
}
// ---- ozdobné lišty, spínač světel, panel vedle volantu ----
function lista(K, z0, z1, k0, k1) { // vypouklá lišta podél desky; k0, k1 = sešikmení konců
  const R = [[1.6310, .8560], [1.6405, .8562], [1.6452, .8530], [1.6482, .8460], [1.6502, .8360], [1.6500, .8265], [1.6470, .8212], [1.6400, .8192], [1.6310, .8202]], n = Math.max(6, Math.round(Math.abs(z1 - z0) / .06)), P = [], c = [1.638, .8375];
  const st = [[0, .55], [.0012, .82], [.004, 1]]; const rada = (z, s, k) => R.map(([x, y]) => [c[0] + (x - c[0]) * s, c[1] + (y - c[1]) * (.5 + .5 * s), z + k * (y - .8375)]);
  for (const [d, s] of st) P.push(rada(z0 + Math.sign(z1 - z0) * d, s, k0)); for (let i = 1; i < n; i++) P.push(rada(z0 + (z1 - z0) * i / n, 1, k0 + (k1 - k0) * i / n)); for (const [d, s] of [...st].reverse()) P.push(rada(z1 - Math.sign(z1 - z0) * d, s, k1)); K.a(loft(P, { crease: .7 }), 'deskaL');
}
function ovladace(K) {
  K.p('palubni-deska'); lista(K, -.1760, -.6900, .20, .40); lista(K, .1760, .2660, -.20, 0);
  plocha(K, 1.6440, .8456, .607, .235, () => {
    const Q = [[-.0105, -.1290], [-.0105, .0900], [.0190, .0810], [.0215, .0520]]; for (let i = 0; i <= 10; i++) { const a = .50 + i / 10 * (Math.PI - 1.0); Q.push([.0460 * Math.sin(a), .0460 * Math.cos(a)]); } Q.push([.0205, -.0560], [.0180, -.0750], [.0180, -.1290]);
    K.a(ext('xz', Q, -.008, .0040, { r: .004, b: .0026 }), 'deskaL');
    K.p('spinac-svetel'); K.a(lat([[.0375, -.004], [.0375, .0040], [.0362, .0066], [.0330, .0074], [.0318, .0058], [0, .0058]], 'y', 56), 'knof'); // kruhový spínač
    K.a(lat([[0, .0215], [.0135, .0212], [.0160, .0195], [.0175, .0070], [.0185, .0058]], 'y', 40), 'knofS'); K.a(box(.0335, .0100, .0080, .0028), 'knof', 0, .0240, 0, 0, .35, 0); K.a(box(.0110, .0006, .0014, 0), 'popis', -.0095, .0294, -.0036, 0, .35, 0);
    for (let i = 0; i < 7; i++) { const a = -1.15 + i * .46; K.a(box(.0030, .0006, i % 2 ? .0032 : .0018, 0), i === 4 ? 'green' : 'popis', -Math.cos(a) * .0262, .0062, Math.sin(a) * .0262, 0, -a, 0); } for (const e of [1, -1]) K.a(ext('xz', [[-.0050, -.0062], [.0050, -.0062], [.0050, .0062], [-.0050, .0062]], .0056, .0070, { r: .0015, b: .0004 }), 'knofS', .0215, 0, e * .0115);
    K.a(ext('xz', [[-.0125, -.0770], [.0165, -.0770], [.0165, -.0440], [-.0125, -.0440]], .0010, .0062, { r: .004, b: .0012 }), 'knof'); for (const e of [0, 1]) { K.a(cyl(.0095, .0085, 'z', .0095, 24), 'knofS', .002, .0012, -.0530 - e * .0150); K.a(box(.0008, .0004, .0050, 0), 'popis', -.0100, .0064, -.0530 - e * .0150); } // jas přístrojů a sklon světlometů
    K.p('palubni-deska');
  });
  // odkládací schránka řidiče: víko od spínače světel dovnitř až ke spodní hraně desky, nahoře úchyt (poloha z fotek 16 a 28)
  const vic = (z0, z1, y0, y1, o, m, k = 0) => { // spára je tmavá deska pod víkem, víko má hranu strmou
    const mr = (a, b, n) => { const e = Math.sign(b - a) * .0014, L = [a]; for (let i = 0; i <= n; i++) L.push(a + e + (b - a - 2 * e) * i / n); return [...L, b]; }, Z = mr(z0, z1, 12), Y = mr(y0, y1, 8);
    K.a(loft(Z.map((q, i) => Y.map((y, j) => { const z = q - k * (y0 - y) * (z1 - q) / (z1 - z0); return [lice(z, y) + (m !== 'pit' && (i === 0 || i === Z.length - 1 || j === 0 || j === Y.length - 1) ? 0 : o), y, z]; })), { open: 1, crease: .6 }), m);
  };
  vic(.6102, .4548, .7892, .6688, .0009, 'pit', .09); vic(.6080, .4570, .7870, .6710, .0028, 'deskaS', .09);
  plocha(K, lice(.525, .7700) + .0026, .7730, .5250, -.06, () => { K.a(ext('xz', [[-.0128, -.0270], [.0205, -.0250], [.0205, .0250], [-.0128, .0270]], -.001, .0004, { r: .011, b: 0 }), 'pit'); K.a(ext('xz', [[-.0135, -.0278, .006], [.0213, -.0258, .013], [.0213, .0258, .013], [-.0135, .0278, .006]], .0002, .0024, { r: .010, b: .0007, holes: [[[[-.0128, -.0236], [.0125, -.0216], [.0125, .0244], [-.0128, .0264]], .006]] }), 'deskaV'); });
  K.a(ext('zy', [[.150, -.0110], [.196, -.0110], [.196, .0110], [.150, .0110]], 0, .010, { r: .004, b: .001 }).translate(0, 0, 0), 'pit', 1.598, .6705, .395, 0, 0, -.55); // diagnostická zásuvka vespod
  // odkládací schránka spolujezdce
  K.p('odkladaci-schranka'); vic(-.1956, -.6584, .8154, .6676, .0009, 'pit'); vic(-.1980, -.6560, .8130, .6700, .0032, 'deskaS'); plocha(K, lice(-.4, .796) + .0036, .7965, -.4000, .02, () => { K.a(ext('xz', [[-.0110, -.0520], [.0110, -.0480], [.0110, .0480], [-.0110, .0520]], -.001, .0004, { r: .005, b: 0 }), 'pit'); K.a(ext('xz', [[-.0045, -.0440], [.0110, -.0440], [.0110, .0440], [-.0045, .0440]], .0002, .0030, { r: .004, b: .0012 }), 'deskaS'); });
}
// čísla na budících
const CISLA = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcfgd' };
const SEG = { a: [0, 1, 1, 1], b: [1, 1, 1, .5], c: [1, .5, 1, 0], d: [0, 0, 1, 0], e: [0, 0, 0, .5], f: [0, .5, 0, 1], g: [0, .5, 1, .5] };
function cislo(K, t, u, v, h, m, y = .0012) { // u doprava, v nahoru v rovině budíku; místně x dolů, z doleva
  const w = h * .52, L = t.length * w * 1.45 - w * .45; [...t].forEach((c, i) => { const u0 = u - L / 2 + i * w * 1.45; for (const q of CISLA[c]) { const [a, b, d, e] = SEG[q], lx = Math.abs(d - a) * w + h * .13, ly = Math.abs(e - b) * h + h * .13; K.a(box(ly, .0004, lx, 0), m, -(v - h / 2 + (b + e) / 2 * h), y, -(u0 + (a + d) / 2 * w)); } });
}
function pristroje(K) { // přístroje faceliftu: dva velké budíky v chromovém kroužku, dole v nich teplota chladicí kapaliny a palivo, mezi nimi displej na výšku
  K.p('pristroje'); plocha(K, BUD.x, BUD.y, BUD.z, BUD.a, () => {
    const Z = .0963, R = .0512, kr = (r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const f = (a + (b - a) * i / n) * Math.PI / 180; return [-Math.cos(f) * r, Z + Math.sin(f) * r]; });
    K.a(ext('xz', zrc([[-.0725, 0, .03], [-.0710, .034, .03], [-.0640, .070, .02], ...kr(.0572, 18, 158, 12), [.0545, .070, .02], [.0480, .040, .02], [.0470, 0]]), -.012, -.0006, { r: .004, b: .001 }), 'deskaP');
    K.a(loft(Array.from({ length: 25 }, (_, i) => { const u = i / 12 - 1, a = Math.abs(u), z = u * .0790, x = -.0690 + .0190 * a ** 2.6; return [[x - .0010, -.0004, z], [x - .0006, .0012, z], [x + .0006, .0012, z], [x + .0010, -.0004, z]]; }), { open: 1, crease: .7 }), 'deskaL'); // tenký oblouk nad displejem
    const ruka = (r0, r1, a, w, y, m) => { const s = Math.sin(a), k = Math.cos(a); K.a(loft([[r0, w], [r0 + (r1 - r0) * .6, w * .8], [r1, w * .35]].map(([r, q]) => [[-k * r + s * q, y, -s * r - k * q], [-k * r + s * q, y + .0007, -s * r - k * q], [-k * r - s * q, y + .0007, -s * r + k * q], [-k * r - s * q, y, -s * r + k * q]]), { crease: .5 }), m); }; // ručička; úhel 0 = nahoru, po směru hodin
    const bud = (z, stup) => K.in(0, 0, z, 0, 0, 0, () => { // stupnice od −124° do 124°: [čísla, dílků na číslo, prostřední dílek, od kdy červené, výška čísel, barvy]
      K.a(cyl(R, .0010, 'y', R, 56), 'pit', 0, .0002, 0); K.a(lat([[R + .0038, .0002], [R + .0032, .0036], [R + .0018, .0046], [R + .0004, .0036], [R - .0004, .0006]], 'y', 72), 'chrome');
      const A = 124 * Math.PI / 180; for (const [cis, krok, dil, cerv, h, bi, ce] of stup) { const n = (cis.length - 1) * krok; for (let i = 0; i <= n; i++) { const f = i / n, a = -A + 2 * A * f, s = Math.sin(a), k = Math.cos(a), v = i % krok === 0, L = R * (v ? .115 : i % dil === 0 ? .085 : .055), r = R * .740 - L / 2; K.a(box(L, .0004, v ? .0012 : .0007, 0), f > cerv ? ce : bi, -k * r, .0010, -s * r, 0, a, 0); if (v) { const q = R * .872; cislo(K, cis[i / krok], s * q, k * q, h, bi); } } }
      K.a(box(.0012, .0004, .0120, 0), 'popis', -R * .52, .0010, 0);
      ruka(-.0090, R * .80, -A, .0013, .0036, 'popis'); K.a(lat([[0, .0064], [.0062, .0060], [.0074, .0010]], 'y', 28), 'steelDark');
    });
    const maly = (z, a, cl, cp) => K.in(.0345, 0, z, 0, 0, 0, () => { for (let i = 0; i <= 8; i++) { const f = -62 + i * 15.5, b = f * Math.PI / 180, L = i % 4 ? .0018 : .0030, r = .0172 - L / 2; K.a(box(L, .0004, i % 4 ? .0006 : .0010, 0), i < cl || i > 8 - cp ? 'popisC' : 'popis', -Math.cos(b) * r, .0011, -Math.sin(b) * r, 0, b, 0); } ruka(-.0030, .0150, a * Math.PI / 180, .0009, .0030, 'popis'); K.a(lat([[0, .0052], [.0040, .0048], [.0048, .0010]], 'y', 20), 'steelDark'); });
    bud(Z, [[['0', '10', '20', '30', '40', '50', '60', '70', '80'], 5, 5, .77, .0058, 'popisB', 'popisBC'], [['0', '10', '20', '30', '40', '50', '60'], 5, 5, .82, .0058, 'popisD', 'popisDC']]); maly(Z, -66, 0, 2); bud(-Z, [[['0', '20', '40', '60', '80', '100', '120', '140', '160', '180', '200', '220', '240'], 4, 2, 2, .0052, 'popis', 'popisC']]); maly(-Z, 24, 2, 0);
    const kont = (z, u, v, m) => K.a(box(.0036, .0004, .0052, 0), m, -v * R, .0010, z - u * R); for (const [u, v, m] of [[-.42, -.10, 'amber'], [.44, -.10, 'amber'], [0, .24, 'popisC']]) kont(Z, u, v, m); for (const [u, v, m] of [[.06, .34, 'green'], [.36, -.02, 'popisC'], [.12, -.22, 'popisC'], [-.16, -.24, 'popisC'], [.40, -.26, 'amber']]) kont(-Z, u, v, m); // kontrolky v budících
    K.a(ext('xz', [[-.0385, -.0258], [.0305, -.0258], [.0305, .0258], [-.0385, .0258]], -.001, .0020, { r: .005, b: .0008, holes: [[[[-.0365, -.0238], [.0285, -.0238], [.0285, .0238], [-.0365, .0238]], .003]] }), 'knof'); K.a(box(.0660, .0006, .0484, 0), 'black2', -.0040, .0006, 0);
    cislo(K, '10', -.0098, .0305, .0060, 'popis'); cislo(K, '45', .0020, .0305, .0060, 'popis'); for (const v of [.0290, .0320]) K.a(box(.0009, .0004, .0009, 0), 'popis', -v, .0012, .0039); for (const v of [.0252, -.0110]) K.a(box(.0005, .0004, .0420, 0), 'popis', -v, .0012, 0); // hodiny, dojezd, denní a celkové kilometry
    cislo(K, '580', -.0010, .0090, .0074, 'popis'); K.a(box(.0060, .0004, .0042, 0), 'popis', -.0090, .0012, .0165); cislo(K, '128', .0070, -.0168, .0044, 'popis'); cislo(K, '84530', .0040, -.0242, .0044, 'popis');
    for (const e of [1, -1]) K.a(ext('xz', [[0, -.0046], [-.0036, 0], [-.0016, 0], [-.0016, .0042], [.0016, .0042], [.0016, 0], [.0036, 0]].map(([a, b]) => [a - .0530, -b * e + e * .0330]), .0000, .0004, { r: .0003, b: 0 }), 'lcdA'); // směrovky
    K.a(cyl(.0044, .0080, 'y', .0040, 20), 'knofS', .0400, .0034, -.0400);
  });
}
// ---- střední část: bloky po stranách, rám, rádio, ovládání topení (S68-0091) ----
const pan = (v, n, z) => [PAN.x + Math.sin(PAN.a) * v + Math.cos(PAN.a) * n, PAN.y - Math.cos(PAN.a) * v + Math.sin(PAN.a) * n, z]; // v dolů po panelu, n ven
const naPan = (K, fn) => plocha(K, PAN.x, PAN.y, 0, PAN.a, fn);
const sirB = v => lerp([-.02, 0, .02, .06, .12, .18, .2425, .29, .325], [.160, .1660, .1690, .1680, .1600, .1475, .1335, .1250, .1205], v); // vnější poloviční šířka bloku
function stredni(K) {
  K.p('palubni-deska'); const V = [-.016, 0, .02, .05, .09, .13, .17, .21, .238, .2425, .256, .272, .290, .306, .318], nn = v => -.0205 * sst(.235, .312, v);
  for (const e of [1, -1]) K.a(loft(V.map(v => { const w = sirB(v), n = nn(v), i = v <= .2425 ? .10 : lerp([.2425, .256, .32], [.1035, .0985, .0915], v), hl = v <= .2425 ? 0 : -.055 * sst(.2425, .2440, v); return [pan(v, -.130, w + .012), pan(v, -.070, w + .0065), pan(v, -.030 + n, w + .0025), pan(v, -.010 + n, w + .0002), pan(v, -.0030 + n, w - .0035), pan(v, n, w - .0100), pan(v, n, Math.max(i + .006, w - .030)), pan(v, n - (v > .2425 ? .003 : 0), i), pan(v, n + hl - (v > .2425 ? .003 : 0), i - .0005)].map(([x, y, z]) => [x, y, z * e]); }), { open: 1, crease: .7 }), 'deskaT');
  naPan(K, () => { // faceliftu: stříbrná deska kolem rádia i topení, dole v ní řada tlačítek
    K.a(ext('xz', zrc([[-.0010, .1440], [.0040, .1565, .020], [.0600, .1525], [.1300, .1405], [.1900, .1270], [.2425, .1090, .012]]), -.006, .0034, { r: .004, b: .0018, holes: [[zrc([[.0062, .1240], [.1286, .1160]]), .010], [zrc([[.2222, .1070], [.2388, .1035]]), .003]] }), 'deskaL'); K.a(ext('xz', [[.004, -.125], [.232, -.125], [.232, .125], [.004, .125]], -.0070, -.0060, { r: .003, b: 0, holes: [[[[.0165, -.0905], [.1165, -.0905], [.1165, .0905], [.0165, .0905]], .003]] }), 'deskaT');
    K.p('spinace-stred'); K.a(ext('xz', zrc([[.2218, .1074], [.2392, .1038]]), -.0060, -.0010, { r: .003, b: .0006 }), 'pit'); for (let i = 0; i < 5; i++) { const z = .0832 - i * .0416; K.a(box(.0134, .0050, .0402, .0012), 'knof', .2305, .0008, z); if (i === 0 || i === 2) K.a(box(.0024, .0006, i ? .0170 : .0120, 0), 'popis', i ? .2305 : .2285, .0034, z); if (!i) K.a(box(.0024, .0006, .0100, 0), 'popis', .2330, .0034, z); }
    // autorádio Swing: přes celou šířku, mechanika CD, displej se šesti předvolbami, dole tlačítka mezi dvěma knoflíky
    K.p('radio'); K.a(box(.098, .160, .178, .004), 'steelDark', .0665, -.090, 0); K.a(ext('xz', zrc([[.0078, .1220, .010], [.1270, .1142, .010]]), -.006, .0044, { r: .008, b: .0022 }), 'knof');
    const tl = (x, z, a, b, m = 'knofS', y = .0046) => K.a(box(a, .0026, b, .0009), m, x, y, z), cara = (x, z, b, y = .0062, a = .0010) => K.a(box(a, .0004, b, 0), 'popis', x, y, z);
    for (let i = 0; i < 5; i++) K.a(box(.0038, .0004, .0026, 0), 'popis', .0126, .0047, .0086 - i * .0043); // značka nad mechanikou CD
    K.a(ext('xz', [[.0180, -.1130], [.0300, -.1122], [.0300, .1122], [.0180, .1130]], .0030, .0050, { r: .003, b: .0006 }), 'deskaP'); K.a(box(.0034, .0008, .1480, 0), 'black2', .0240, .0050, 0); for (const e of [1, -1]) { tl(.0240, e * .0930, .0076, .0290); cara(.0240, e * .0930, .0090); }
    K.a(ext('xz', zrc([[.0385, .1105], [.0815, .1080]]), .0030, .0050, { r: .004, b: .0008 }), 'deskaP'); K.a(ext('xz', [[.0405, -.0760], [.0795, -.0760], [.0795, .0760], [.0405, .0760]], .0046, .0054, { r: .003, b: .0003 }), 'lcdM');
    for (const e of [1, -1]) for (let i = 0; i < 3; i++) { tl(.0468 + i * .0131, e * .0925, .0112, .0290, 'knofS', .0050); cara(.0468 + i * .0131, e * .0925, .0200, .0065); }
    for (const [x, z, b] of [[.0470, .058, .020], [.0470, .004, .030], [.0470, -.058, .020], [.0600, .058, .020], [.0600, -.058, .020], [.0730, .058, .020], [.0730, -.058, .020]]) K.a(box(.0034, .0003, b, 0), 'lcdT', x, .0056, z); K.a(box(.0064, .0003, .0470, 0), 'lcdT', .0605, .0056, 0); for (const x of [.0530, .0690]) K.a(box(.0005, .0003, .0520, 0), 'lcdT', x, .0056, 0); // frekvence a šest předvoleb
    K.a(box(.0014, .0016, .2160, .0004), 'chrome', .0850, .0048, 0); K.a(ext('xz', [[.0895, -.0725], [.1155, -.0720], [.1155, .0720], [.0895, .0725]], .0034, .0050, { r: .003, b: .0006 }), 'pit'); for (let i = 0; i < 5; i++) for (const j of [0, 1]) { const z = .0568 - i * .0284; tl(.0962 + j * .0126, z, .0116, .0272, 'deskaP', .0052); cara(.0962 + j * .0126, z, [.0070, .0100, .0060, .0120, .0050][(i + j * 2) % 5], .0067, .0020); }
    for (const e of [1, -1]) { K.a(lat([[.0186, .0036], [.0184, .0056], [.0172, .0060], [.0166, .0046]], 'y', 40), 'steelDark', .1010, 0, e * .0930); K.a(lat([[.0150, .0050], [.0140, .0060], [.0136, .0126]], 'y', 40), 'knof', .1010, 0, e * .0930); K.a(lat([[.0137, .0122], [.0134, .0140], [.0126, .0148], [.0116, .0144]], 'y', 40), 'chrome', .1010, 0, e * .0930); K.a(lat([[.0118, .0140], [.0100, .0150], [0, .0152]], 'y', 40), 'knof', .1010, 0, e * .0930); }
    K.a(ext('xz', [[.1170, -.0300], [.1222, -.0300], [.1222, .0300], [.1170, .0300]], .0036, .0052, { r: .002, b: .0004 }), 'deskaP'); K.a(box(.0016, .0006, .0300, 0), 'black2', .1197, .0053, 0);
    // topení a ruční klimatizace: tři otočné ovladače s chromovým kroužkem, nahoře tři tlačítka
    K.p('ovladani-topeni'); K.a(ext('xz', zrc([[.1465, .1290, .008], [.1640, .1262], [.2150, .1130, .012]]), .0010, .0060, { r: .008, b: .0018 }), 'deskaP'); K.a(ext('xz', zrc([[.1470, .0640], [.1578, .0590]]), .0040, .0070, { r: .003, b: .0008 }), 'knof');
    for (const i of [1, 0, -1]) { tl(.1524, i * .0402, .0086, .0382, 'knofS', .0066); K.a(box(.0026, .0005, i ? .0070 : .0084, 0), 'popis', .1522, .0081, i * .0402); } for (const e of [1, -1]) K.a(cyl(.0022, .0012, 'y', .0022, 12), 'black2', .1668, .0062, e * .0408);
    for (const [z, u, n] of [[.0815, .85, 9], [0, 1.25, 5], [-.0815, 0, 6]]) {
      K.a(lat([[.0282, .0052], [.0278, .0072], [.0268, .0078], [.0262, .0066], [0, .0066]], 'y', 56), 'knof', .1855, 0, z); K.a(lat([[.0204, .0066], [.0198, .0136], [.0190, .0150]], 'y', 52), 'knof', .1855, 0, z); K.a(lat([[.0198, .0138], [.0194, .0158], [.0182, .0168], [.0168, .0166], [.0164, .0150]], 'y', 52), 'chrome', .1855, 0, z); K.a(lat([[.0166, .0146], [.0158, .0164], [.0120, .0172], [0, .0174]], 'y', 44), 'knofS', .1855, 0, z);
      K.a(box(.0058, .0012, .0014, 0), 'popis', .1855 - Math.cos(u) * .0180, .0172, z - Math.sin(u) * .0180, 0, u, 0);
      for (let i = 0; i < n; i++) { const a = n === 6 ? i * Math.PI / 3 : -2.1 + i * 4.2 / (n - 1), m = n === 9 ? (i < 2 ? 'blue' : i > 6 ? 'popisC' : 'popis') : 'popis'; K.a(box(n === 9 ? .0016 : .0032, .0005, n === 9 ? .0016 : .0024, 0), m, .1855 - Math.cos(a) * .0233, .0068, z - Math.sin(a) * .0233, 0, a, 0); }
    }
  });
}
// ================= volant, sloupek, pedály =================
function volant(K) { // čtyřramenný volant faceliftu bez tlačítek (S69-0142): kryt airbagu ve tvaru štítu, znak nahoře, pod ním chromový oblouk
  const { c, sklon: t } = VOLANT, TR = .0148, R = VOLANT.r - TR, v = fn => K.fr(c, [Math.sin(t), -Math.cos(t), 0], [0, 0, 1], fn); // místně x dolů, z doleva, y k řidiči
  K.p('volant'); v(() => {
    const kruh = new THREE.TorusGeometry(R, TR, 18, 110); kruh.rotateX(H); kruh.scale(1, 1.10, 1); K.a(kruh, 'kuze');
    // ramena: horní skoro vodorovná, dolní šikmá. Řezy jsou oblouky soustředné s věncem, proto na něj hrany i líc navazují plynule. [hrana u náboje, hrana u věnce] v x, z; zaoblení u věnce
    const rv = R - TR, hr = (A, B, r) => { const d = Math.hypot(B[0] - A[0], B[1] - A[1]), u = (B[0] - A[0]) / d, w = (B[1] - A[1]) / d, s = A[0] * u + A[1] * w, q = Math.sqrt(Math.max(0, r * r - (A[0] * w - A[1] * u) ** 2)) - s; return Math.atan2(A[1] + w * q, A[0] + u * q); }, za = (f, r) => { const q = Math.min(1, Math.max(0, 1 - (rv - r) / f)); return f * (1 - Math.sqrt(1 - q * q)) / r; };
    const rameno = (e, H1, f1, H2, f2) => { const rez = (r, k = 1) => { const a = hr(...H1, r) + za(f1, r), b = hr(...H2, r) - za(f2, r), m = (a + b) / 2 * e, w = (a - b) / 2, L = R - .0085 - r, h = lerp([.086, .110, .135], [.0150, .0118, .0106], r) + (L < .0074 ? .052 * (L - .0074) ** 2 / .001 : 0); return Array.from({ length: 28 }, (_, i) => { const f = i / 28 * Math.PI * 2, C = Math.cos(f), S = Math.sin(f), t = m + w * Math.sign(C) * Math.abs(C) ** (2 / 3.4), b = Math.sign(S) * Math.abs(S) ** (2 / 2.8); return [Math.cos(t) * r * k, b > 0 ? h * b : .0095 * b, Math.sin(t) * r * k]; }); }; K.a(loft([rez(.0865, .72), rez(.0865, .90), ...[.0865, .094, .102, .110, .118, .125, .131, .136, .1405, .144, .147, .1495, .1515, .153, .1542, .1552, .1572, .1592, .1605, R - .0085].map(r => rez(r))], { crease: 1.3 }), 'deskaP'); };
    for (const e of [1, -1]) { rameno(e, [[-.0451, .0858], [-.0245, .1358]], .020, [[.0221, .0843], [.0201, .1407]], .012); rameno(e, [[.0539, .0706], [.0833, .1113]], .011, [[.0814, .0328], [.1118, .0721]], .012); }
    K.a(lat([[.0640, -.0040], [.0640, -.0180], [.0560, -.0360], [.0420, -.0470], [0, -.0480]], 'y', 40), 'deskaP', .008, 0, 0); // zadní kryt náboje
    // kryt airbagu: obrys podle fotky, výška povrchu se dá zjistit v každém bodě (pás, švy a znak na něm leží)
    const sx = .010, N = 104, S0 = new THREE.CatmullRomCurve3(zrc([[-.0605, 0], [-.0597, .0420], [-.0550, .0655], [-.0440, .0815], [-.0300, .0868], [-.0010, .0850], [.0284, .0800], [.0480, .0738], [.0652, .0612], [.0770, .0425], [.0808, .0220]]).map(([a, b]) => new THREE.Vector3(a - sx, 0, b)), true, 'centripetal').getPoints(500).slice(0, 500).map(q => [Math.atan2(q.z, q.x), Math.hypot(q.x, q.z)]).sort((a, b) => a[0] - b[0]);
    const ua = Array.from({ length: N + 1 }, (_, i) => -Math.PI + i / N * Math.PI * 2); let ur = ua.map(f => lerp(S0.map(p => p[0]), S0.map(p => p[1]), f)); for (let k = 0; k < 3; k++) ur = ur.map((_, i) => (ur[(i + N - 1) % N] + 2 * ur[i % N] + ur[(i + 1) % N]) / 4);
    const O = Array.from({ length: N }, (_, i) => ({ x: Math.cos(ua[N - i]) * ur[N - i], z: Math.sin(ua[N - i]) * ur[N - i] }));
    const PK = [[-.020, .94], [.0040, .985], [.0095, .998], [.0140, 1], [.0182, .996], [.0218, .984], [.0247, .963], [.0270, .930], [.0287, .880], [.0300, .790], [.0308, .640], [.0313, .430], [.0315, .200], [.0316, .040]], kk = PK.slice(3).map(p => p[1]).reverse(), kv = PK.slice(3).map(p => p[0]).reverse();
    const na = (x, z) => lerp(kk, kv, Math.hypot(x - sx, z) / lerp(ua, ur, Math.atan2(z, x - sx)));
    K.a(loft(PK.map(([y, k]) => O.map(q => [sx + q.x * k, y, q.z * k])), { crease: 1.4 }), 'deskaT');
    const cara = (P, w, h, m, n = 40) => { const L = SPL(P, n); K.a(loft(L.map(([x, z], i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, nz = (b[0] - a[0]) / d, W = typeof w === 'function' ? w(i / (L.length - 1)) : w; return [[-1, -.0004], [-.72, h], [.72, h], [1, -.0004]].map(([k, y]) => [x + nx * W * k, na(x + nx * W * k, z + nz * W * k) + y, z + nz * W * k]); }), { open: 1, crease: .7 }), m); }; // pásek ležící na krytu
    const U = zrc([[.0400, 0], [.0390, .0170], [.0355, .0335], [.0285, .0455], [.0170, .0536], [-.0002, .0598], [-.0190, .0631]]), Uu = [...U.slice(0, 7).reverse(), ...U.slice(7).reverse()]; // chromový oblouk od pravého konce k levému
    const zU = x => lerp([-.0190, -.0002, .0170, .0285, .0355, .0390], [.0623, .0590, .0528, .0447, .0327, .0162], x); K.a(loft([-.0184, -.0080, .0020, .0110, .0190, .0260, .0310, .0350, .0380].map(x => Array.from({ length: 13 }, (_, i) => { const z = zU(x) * (i / 6 - 1); return [x, na(x, z) + .0006, z]; })), { open: 1, crease: .9 }), 'deskaV'); // hladší pole uvnitř oblouku
    cara(Uu, u => .0015 + .0013 * Math.sin(Math.PI * u) ** 1.5, .0020, 'chromeD', 56);
    for (const e of [1, -1]) { cara([[-.0186, e * .0625], [-.0187, e * .0470], [-.0188, e * .0310]], .0005, .0003, 'pit', 8); cara([[-.0186, e * .0640], [-.0330, e * .0660], [-.0460, e * .0590], [-.0530, e * .0400]], .0005, .0003, 'pit', 14); K.a(box(.0010, .0006, .0080, 0), 'knofS', -.0300, na(-.030, .0780) + .0002, e * .0780); K.a(box(.0055, .0006, .0010, 0), 'knofS', -.0300, na(-.030, .0780) + .0002, e * .0780 + .0035); } for (let i = 0; i < 6; i++) K.a(box(.0046, .0006, .0008, 0), 'knofS', .0573, na(.0573, 0) + .0002, .0130 - i * .0052);
    K.in(-.0248, na(-.0248, 0), 0, 0, 0, 0, () => { K.a(lat([[.0345, -.0020], [.0332, .0006], [.0300, .0020], [.0272, .0022], [.0264, .0010]], 'y', 56), 'deskaT'); K.a(lat([[.0266, .0008], [.0261, .0034], [.0250, .0038], [.0241, .0028], [0, .0026]], 'y', 56), 'chrome'); K.a(cyl(.0240, .0008, 'y', .0240, 48), 'black', 0, .0030, 0); K.a(cyl(.0168, .0008, 'y', .0168, 40), 'silver', 0, .0036, 0);
      const u = .0164 / 118, SIP = [[272, 426], [310, 416], [405, 414], [420, 427], [458, 404], [411, 390], [415, 402], [395, 401], [390, 392], [405, 380], [417, 360], [418, 330], [408, 295], [390, 268], [370, 258], [335, 263], [352, 283], [354, 291], [300, 281], [326, 298], [335, 309], [283, 303], [312, 321], [322, 332], [268, 333], [295, 346], [311, 363], [305, 384], [285, 398]]; K.a(ext('xz', SIP.map(([a, b]) => [(b - 360) * u, -(a - 367) * u]), .0038, .0046, { r: .0003, b: .0002 }), 'znakV'); for (let i = 0; i < 14; i++) { const a = -1.3 + i * .2; K.a(box(.0030, .0004, .0018, 0), 'silver', -Math.cos(a) * .0205, .0036, -Math.sin(a) * .0205, 0, a, 0); } });
  });
  K.p('sloupek-rizeni'); v(() => { // kryt sloupku ze dvou dílů, páčky, spínací skříňka, páka seřízení
    const kr = (h, m) => K.a(loft([[-.026, .058, .060], [-.045, .060, .064], [-.085, .060, .066], [-.130, .056, .066], [-.175, .050, .062], [-.210, .044, .056]].map(([y, a, b]) => { const P = []; for (let i = 0; i <= 16; i++) { const f = i / 16 * Math.PI, C = Math.cos(f), S = Math.sin(f), e = 3.0; P.push([.006 - h * a * (h > 0 ? .82 : lerp([-.21, -.14, -.05], [1.95, 1.60, 1.05], y)) * Math.abs(S) ** (2 / e), y, b * Math.sign(C) * Math.abs(C) ** (2 / e)]); } return P; }), { crease: .8 }), m); kr(1, 'deskaT'); kr(-1, 'deskaP');
    K.a(box(.0016, .176, .1335, 0), 'pit', .006, -.118, 0);
    for (const e of [1, -1]) { K.a(loft([[.054, .011, .008, 0], [.085, .010, .0075, .003], [.125, .011, .0075, .008], [.152, .014, .0080, .012], [.168, .012, .0070, .013], [.172, .006, .0040, .013]].map(([z, a, b, d]) => ring('z', [-.010 - d, -.052 + d * .6, e * z], a, b, 3, 18))), 'knofS'); K.a(box(.0014, .0006, .012, 0), 'popis', -.022, -.0370, e * .146); K.a(box(.0024, .0006, .0024, 0), 'popis', -.016, -.0385, e * .118); }
    K.a(cyl(.0165, .024, 'z', .0160, 28), 'knofS', .046, -.096, -.070); K.a(cyl(.0110, .004, 'z', .0110, 24), 'steel', .046, -.096, -.0835); K.a(box(.0150, .0026, .030, .0010), 'knof', .046, -.096, -.103); K.a(box(.0080, .0016, .010, 0), 'steel', .046, -.096, -.0880);
    K.a(loft([[-.060, .010, .003], [-.072, .012, .004], [-.110, .020, .004], [-.128, .018, .003]].map(([y, w, h], i) => ring('y', [.066 + i * .002, y, .010], h, w, 3, 14)), {}), 'knof'); // páka výšky a délky volantu
    K.a(cyl(.0120, .50, 'y', .0120, 16), 'steelDark', 0, -.42, 0); K.a(lat([[.030, -.225], [.032, -.300], [.026, -.420], [.026, -.600]], 'y', 28), 'steelDark'); });
}
function pedaly(K) { // spojka, brzda, plyn, opěrka nohy (S30, S46, S20)
  K.p('pedaly'); const gum = (x, y, z, a, b, sk) => K.fr([x, y, z], [Math.sin(sk), -Math.cos(sk), 0], [0, 0, 1], () => { K.a(ext('xz', [[-a, -b * .90], [a, -b], [a, b], [-a, b * .90]], -.004, .006, { r: .009, b: .002 }), 'rubber'); for (let i = -2; i <= 2; i++) K.a(box(.0052, .0028, b * 1.62, .0012), 'guma2', i * a * .36, .0066, 0); });
  const pak = (x, y, z, dz) => { K.a(loft([[x - .008, y + .006, z], [x - .034, y + .060, z + dz * .15], [x - .062, y + .150, z + dz * .6], [x - .092, y + .262, z + dz]].map(([a, b, c]) => [[-.011, -.0042], [.011, -.0042], [.011, .0042], [-.011, .0042]].map(([u, w]) => [a + u, b + u * .35, c + w])), { crease: .4 }), 'steelDark'); K.a(cyl(.0140, .048, 'z', .0140, 18), 'steelDark', x - .092, y + .262, z + dz); };
  gum(1.352, .4510, .4060, .0280, .0270, .50); pak(1.352, .451, .406, .030); gum(1.366, .4680, .2920, .0290, .0340, .50); pak(1.366, .468, .292, -.064); // rameno brzdy se stáčí dovnitř k posilovači
  K.fr([1.348, .4000, .2140], [Math.sin(.60), -Math.cos(.60), 0], [0, 0, 1], () => { K.a(ext('xz', [[-.075, -.0195], [.075, -.0225], [.075, .0225], [-.075, .0195]], -.006, .006, { r: .010, b: .002 }), 'rubber'); for (let i = 0; i < 9; i++) K.a(box(.0050, .0026, .036, .0010), 'guma2', -.060 + i * .0150, .0066, 0); }); K.a(tube([[1.330, .432, .214], [1.290, .500, .216], [1.262, .580, .222], [1.250, .640, .230]], .0065, { m: 8 }), 'steelDark'); K.a(box(.050, .110, .060, .008), 'black', 1.232, .620, .2300);
  K.a(ext('xy', [[1.206, .660], [1.296, .690], [1.302, .760], [1.262, .800], [1.202, .800]], .198, .452, { r: .012, b: .003 }), 'cernyKov'); K.a(cyl(.0100, .070, 'x', .0100, 16), 'steel', 1.236, .712, .222); K.a(box(.040, .030, .024, .003), 'black', 1.296, .7450, .254); // držák, táhlo k posilovači, spínač brzdových světel
  K.fr([1.1815, .6550, .3985], [.951, 0, .309], [0, 1, 0], () => { K.a(lat([[0, 0], [.0070, 0], [.0075, .008], [.0130, .012], [.0130, .060], [.0142, .062], [.0142, .069], [.0060, .071], [0, .071]], 'x', 18), 'black'); K.a(cyl(.0034, .032, 'x', .0034, 10), 'steel', .084, 0, 0); }); K.a(tube([[1.178, .700, .402], [1.189, .699, .403], [1.196, .689, .404], [1.198, .664, .405]], .0055, { m: 8 }), 'rubber'); // spojkový válec: trubka i hadička z nádobky k němu jdou stěnou z motorového prostoru (poloha podle nich, tvar odhad)
  // opěrka levé nohy
  const OP = [[1.440, .2400, 1.438, .2370], [1.420, .2560, 1.404, .2360], [1.384, .3140, 1.336, .2560], [1.342, .3799, 1.312, .3300], [1.300, .4458, 1.286, .4320], [1.290, .4575, 1.279, .4540], [1.272, .4660, 1.274, .4640]]; // líc [x, y] a pata boku na koberci [x, y]
  K.a(loft(OP.map(([x, y, a, b]) => [[a, b, .5475], [x, y, .553], [x, y + .002, .561], [x, y + .002, .637], [x, y, .645], [a, b, .6505]]), { open: 1, crease: .5 }), 'plastic'); for (let i = 0; i < 4; i++) K.a(loft([[1.3820, .3185], [1.342, .3810], [1.3035, .4415]].map(([x, y]) => [[x, y, .567 + i * .0195], [x + .003, y + .002, .5685 + i * .0195], [x + .003, y + .002, .5765 + i * .0195], [x, y, .578 + i * .0195]]), { open: 1, crease: .4 }), 'rubber');
}
// ================= střední konzola (S68-0091) =================
const KY = [[1.735, 1.80, 1.86, 1.92, 1.96, 2.00, 2.04, 2.075, 2.112, 2.130, 2.150, 2.172, 2.198, 2.225, 2.26, 2.33, 2.415, 2.440], [.6225, .6015, .5835, .5660, .5560, .5490, .5450, .5440, .5440, .5470, .5590, .5800, .6050, .6260, .6385, .6430, .6430, .6400]];
const KW = [[1.735, 1.80, 1.92, 2.00, 2.10, 2.20, 2.45], [.1205, .1135, .1015, .0980, .0980, .1010, .1030]];
const ky = x => lerp(KY[0], KY[1], x), kw = x => lerp(KW[0], KW[1], x), kz = x => lerp([1.76, 1.92, 2.05, 2.20], [0, .008, .008, 0], x); // horní hrana, poloviční šířka, posun k řidiči
const VLO = [[1.700, 1.735, 1.785, 1.860, 1.915, 1.945], [.0925, .0885, .0815, .0705, .0640, .0600]]; // poloviční šířka vložky s řadicí pákou
const vlo = x => lerp(VLO[0], VLO[1], x), vy = x => lerp([1.735, 1.785, 1.950], [.6190, .6045, .5560], x);
function panel(K) {
  K.p('stredovy-panel');
  // hřbet konzoly: dvě lišty podél vložky, sedlo za pákou, zvýšená zadní část
  const X = [1.738, 1.745, 1.77, 1.80, 1.83, 1.86, 1.89, 1.92, 1.938, 1.950, 1.956, 1.97, 1.99, 2.01, 2.03, 2.05, 2.075, 2.095, 2.115, 2.135, 2.155, 2.175, 2.195, 2.215, 2.24, 2.27, 2.33, 2.40, 2.428, 2.440];
  K.a(loft(X.map(x => { const y = ky(x), w = kw(x), c = kz(x), i = x < 1.953 ? vlo(x) + .0012 : w - .022, h = x < 1.953 ? .022 : 0, L = [[-w - .010, y - .060], [-w - .0055, y - .030], [-w - .0020, y - .012], [-w + .0030, y - .0030], [-w + .0110, y], [-i - .0010, y + .0002], [-i, y - .0015], [-i + .001, y - h], [-i * .5, y - h], [0, y - h]]; return [...L, ...L.slice(0, -1).map(([z, v]) => [-z, v]).reverse()].map(([z, v]) => [x, v, z + c]); }), { open: 1, crease: .6 }), 'deskaT');
  // boční kryty až pod palubní desku
  const S = [1.515, 1.54, 1.58, 1.64, 1.69, 1.74, 1.80, 1.86, 1.92, 1.98, 2.04, 2.10, 2.16, 2.22, 2.30, 2.38, 2.440], hor = x => lerp([1.46, 1.64, 1.70, 1.74], [.700, .700, .640, ky(1.74) - .030], x), sir = x => lerp([1.46, 1.60, 1.70, 1.74], [.150, .1440, .1330, kw(1.74) + .0052], x), tk = x => Math.max(lerp([1.18, 1.35, 1.60, 1.90, 2.66], [.225, .185, .130, .118, .118], x) + .016, .137), hx = x => x > 1.74 ? ky(x) - .030 : hor(x), wx = x => x > 1.74 ? kw(x) + .0052 : sir(x);
  for (const e of [1, -1]) K.a(loft(S.map(x => { const y = hx(x), w = wx(x), b = tk(x), c = kz(x) * e, g = tunel(x) - .055; return [[x, y, w + c + .0004], [x, y - .010, w + .0035 + c], [x, y + (g - y) * .30, w + .0040 + c * .6], [x, y + (g - y) * .62, w + lerp([1.70, 1.80, 2.32, 2.44], [(b - w) * .56 + .006, .0060, .0060, (b - w) * .56 + .006], x)], [x, y + (g - y) * .78, lerp([1.70, 1.80, 2.32, 2.44], [w + (b - w) * .80 + .004, .1200, .1200, w + (b - w) * .80 + .004], x)], [x, y + (g - y) * .92, b + .002], [x, g, b - .004]].map(([a, q, z]) => [a, q, z * e]); }), { open: 1, crease: .7 }), 'bokK');
  for (const e of [1, -1]) { K.a(cyl(.0095, .0030, 'z', .0085, 18), 'deskaP', 1.545, .560, e * .1700, 0, e * -.12, 0); K.a(box(.014, .0022, .0016, 0), 'pit', 1.545, .560, e * .1716); } // šroub bočního krytu
  // vložka kolem řadicí páky
  const vlozka = (x0, x1, dy, m, o) => ext('xz', o, 0, .003, { r: .012, b: .0008 }); const sk = Math.atan2(vy(1.785) - vy(1.945), .160);
  K.in(1.865, vy(1.865), kz(1.90), 0, 0, -sk, () => {
    const P = [[-.0815, -.0820, .003], [-.0815, .0820, .003], [.0500, .0650], [.0840, .0575, .022], [.0840, -.0575, .022], [.0500, -.0650]]; K.a(ext('xz', P, -.004, .0008, { r: .012, b: .0010, holes: [[[[-.0700, -.0700], [-.0700, .0700], [.0620, .0535], [.0620, -.0535]], .018]] }), 'deskaL');
    K.a(ext('xz', [[-.0755, -.0755], [-.0755, .0755], [.0680, .0590], [.0680, -.0590]], .0002, .0042, { r: .021, b: .0018, holes: [[[[-.0690, -.0690], [-.0690, .0690], [.0615, .0530], [.0615, -.0530]], .017]] }), 'deskaT'); K.a(ext('xz', [[-.0725, -.0725], [-.0725, .0725], [.0650, .0560], [.0650, -.0560]], -.0035, .0014, { r: .016, b: 0 }), 'kuze'); /* okraj manžety vyplňuje celý rámeček */
  });
  // zásuvka 12 V vpravo, vedle ní dvě tlačítka zamykání, za nimi dva držáky nápojů za sebou; vlevo od nich vede ruční brzda
  const sed0 = (x, z, fn) => K.in(x, ky(x) + .0004, z, 0, 0, Math.atan2(ky(x + .01) - ky(x - .01), .02), fn);
  sed0(2.062, -.016, () => { K.a(ext('xz', zrc([[-.0680, .0300, .028], [-.0420, .0375, .02], [-.0200, .0375, .02], [0, .0300, .02], [.0200, .0375, .02], [.0420, .0375, .02], [.0660, .0300, .028]]), -.003, .0030, { r: .02, b: .0014 }), 'deskaV'); for (const x of [-.0310, .0310]) { K.a(lat([[.0335, .0028], [.0325, .0042], [.0306, .0040], [.0298, .0026]], 'y', 40), 'deskaP', x, 0, 0); K.a(cyl(.0300, .0004, 'y', .0300, 36), 'black2', x, .0034, 0); } });
  sed0(1.9745, -.036, () => { K.a(lat([[.0168, 0], [.0165, .0034], [.0140, .0040], [.0126, .0014]], 'y', 32), 'chrome'); K.a(lat([[.0124, .0016], [.0112, .0076], [.0095, .0090], [0, .0092]], 'y', 28), 'knof'); K.a(tor(.0045, .0006, 'y', 16, 4.6), 'popis', 0, .0093, 0); });
  sed0(1.9760, .0080, () => { K.a(ext('xz', [[-.0100, -.0165], [.0100, -.0165], [.0100, .0165], [-.0100, .0165]], -.002, .0026, { r: .004, b: .0008 }), 'knof'); for (const e of [1, -1]) { K.a(box(.0165, .0022, .0150, .0010), 'knofS', 0, .0030, e * .0078); K.a(box(.0040, .0004, .0050, 0), 'popis', 0, .0043, e * .0078); } });
  // odkládací prostor ve zvýšené části (bez loketní opěrky, ta patřila k vyšší výbavě)
  K.a(ext('xz', [[2.235, -.0760], [2.405, -.0760], [2.405, .0760], [2.235, .0760]], .6405, .6452, { r: .016, b: .0016, holes: [[[[2.243, -.0680], [2.397, -.0680], [2.397, .0680], [2.243, .0680]], .012]] }), 'deskaV'); K.a(ext('xz', [[2.241, -.070], [2.399, -.070], [2.399, .070], [2.241, .070]], .6428, .6440, { r: .012, b: 0 }), 'pit'); K.a(lat([[.0345, 0], [.0340, .0016], [.0320, .0016], [.0312, -.0002]], 'y', 40), 'deskaV', 2.352, .6440, -.032); K.a(box(.0030, .0016, .132, 0), 'deskaV', 2.300, .6446, 0);
  // zadní čelo: rám, výdechy pro zadní cestující a popelník
  const RC = [[.6400, 2.440], [.6330, 2.4490], [.6000, 2.4680], [.5400, 2.4880], [.4700, 2.5060], [.4000, 2.5180], [.3750, 2.5210]], rx = y => lerp(RC.map(p => -p[0]), RC.map(p => p[1]), -y), rw = y => lerp([.375, .43, .54, .60, .64], [.1335, .1270, .1160, .1070, .1010], y);
  K.a(loft(RC.map(([y, x]) => { const w = rw(y); return [[2.425, y - .010, -w - .006], [x - .022, y, -w - .003], [x - .006, y, -w], [x, y, -w + .008], [x + .0010, y, 0], [x, y, w - .008], [x - .006, y, w], [x - .022, y, w + .003], [2.425, y - .010, w + .006]]; }), { open: 1, crease: .7 }), 'deskaT');
  const celo = (y0, y1, fn) => { const a = rx(y0), b = rx(y1); plocha(K, (a + b) / 2 + .001, (y0 + y1) / 2, 0, Math.atan2(b - a, y0 - y1), fn); };
  celo(.6120, .5080, () => { K.a(ext('xz', [[-.0530, -.0790], [.0530, -.0820], [.0530, .0820], [-.0530, .0790]], -.004, .0030, { r: .006, b: .0014, holes: [1, -1].map(e => [[[-.0330, .0110 * e], [.0300, .0110 * e], [.0300, .0690 * e], [-.0330, .0680 * e]], .003]) }), 'deskaV'); K.a(box(.080, .001, .150, 0), 'pit', 0, -.0090, 0); for (const e of [1, -1]) { for (let i = 0; i < 6; i++) K.a(box(.0095, .0014, .0560, 0), 'knofS', -.0270 + i * .0104, -.0010, e * .0395, 0, 0, -.6); K.a(box(.0060, .0030, .0240, .001), 'knof', .0415, .0026, e * .0390); K.a(box(.0010, .0010, .006, 0), 'deskaL', .0415, .0044, e * .0390); } K.a(box(.0340, .0030, .0080, .001), 'knof', 0, .0026, 0); });
  K.p('popelnik'); celo(.5000, .3950, () => { K.a(ext('xz', [[-.0510, -.0830], [.0510, -.0860], [.0510, .0860], [-.0510, .0830]], -.006, .0040, { r: .008, b: .0016 }), 'deskaV'); K.a(box(.0016, .0010, .060, 0), 'deskaL', -.0330, .0042, 0); K.a(box(.0010, .0010, .168, 0), 'pit', .0060, .0040, 0); });
  // přední popelník: prohnuté víko pod ovládáním topení
  const A = SPL([[1.6880, .6750], [1.6935, .6590], [1.7060, .6400], [1.7230, .6235], [1.7440, .6110], [1.7680, .6060], [1.7830, .6046]], 16); K.a(loft(A.map(([x, y]) => { const w = lerp([1.688, 1.70, 1.735, 1.785], [.0915, .0920, .0880, .0815], x), c = kz(x); return [[x - .002, y - .004, -w + c], [x, y, -w + .002 + c], [x, y, c], [x, y, w - .002 + c], [x - .002, y - .004, w + c]]; }), { open: 1, crease: .8 }), 'deskaL'); K.a(box(.0018, .0012, .094, 0), 'pit', 1.7440, .6113, kz(1.744), 0, 0, -.35);
  // řadicí páka s koženou manžetou a rukojetí
  K.p('radici-paka'); { const osa = t => [1.8500 + .006 * t, .5785 + .072 * t], c = .010, T = [0, .03, .07, .11, .16, .22, .28, .34, .40, .46, .53, .60, .68, .77, .87, .97, 1.03], A = [[0, .04, .09, .16, .25, .33, .39, .46, .56, .66, .78, .90, 1.05], [.0690, .0725, .0715, .0630, .0510, .0465, .0470, .0400, .0335, .0300, .0235, .0190, .0158]];
    K.a(loft(T.map(t => { const [x, y] = osa(t), a = lerp(A[0], A[1], t), b = a * lerp([0, .3, 1], [.905, .90, 1], t), rg = .15 * Math.sin(Math.PI * Math.min(1, t / .95)), P = []; for (let i = 0; i < 48; i++) { const f = i / 48 * Math.PI * 2, q = lerp([0, .5, 1], [4, 2.6, 2], t), C = Math.cos(f), S = Math.sin(f), h = 1 + rg * (Math.abs(Math.sin(2 * f)) ** 2.5 - .42) + .055 * Math.sin(Math.PI * Math.min(1, t * 1.6)) * Math.sin(3 * f + 1.3 + 9 * t), u = a * h * Math.sign(C) * Math.abs(C) ** (2 / q), v = b * h * Math.sign(S) * Math.abs(S) ** (2 / q); P.push([x + u, y - u * Math.tan(sk) * (1 - t) + .008 * Math.sin(Math.PI * Math.min(1, t * 1.8)) * Math.sin(2 * f + 1.1), c + v]); } return P; }), { crease: 1.15 }), 'kuze'); }
  const HL = [[1.8555, .6440, .0165, .0160], [1.8562, .6520, .0180, .0172], [1.8580, .6660, .0192, .0184], [1.8602, .6820, .0212, .0198], [1.8620, .6980, .0236, .0214], [1.8632, .7120, .0250, .0224], [1.8638, .7240, .0246, .0220], [1.8636, .7330, .0212, .0192], [1.8630, .7390, .0156, .0142], [1.8624, .7420, .0086, .0078], [1.8620, .7428, .0020, .0018]]; // hlavice: kůže, vzadu a nahoře chromované čelo
  K.a(loft(HL.map(([x, y, a, b]) => ring('y', [x, y, .010], a, b, 2.3, 32))), 'kuze'); const HX = HL.map(h => h[1]), hl = (y, k) => lerp(HX, HL.map(h => h[k]), y); K.a(loft([.6700, .6725, .6780, .6860, .6980, .7100, .7200, .7290, .7350, .7390, .7415, .7427].map(y => { const w = lerp([.6700, .6725, .6780, .6860, .6980, .7120, .7427], [.10, .42, .72, .95, 1.12, 1.24, 1.50], y), x = hl(y, 0), a = hl(y, 2) + .0007, b = hl(y, 3) + .0007; return Array.from({ length: 15 }, (_, i) => { const f = (i / 7 - 1) * w, C = Math.cos(f), S = Math.sin(f); return [x + a * Math.sign(C) * Math.abs(C) ** (2 / 2.3), y + .0004, .010 + b * Math.sign(S) * Math.abs(S) ** (2 / 2.3)]; }); }), { open: 1, crease: 1.2 }), 'chromeD'); K.a(cyl(.0172, .0050, 'y', .0168, 30), 'chrome', 1.8552, .6425, .010);
  // ruční brzda
  K.p('rucni-brzda'); const zb = .062; K.a(loft([[2.215, .5700, .0110, .0120], [2.170, .5760, .0125, .0140], [2.120, .5830, .0165, .0165], [2.060, .5920, .0175, .0175], [2.010, .6000, .0165, .0170], [1.985, .6035, .0150, .0155], [1.976, .6048, .0110, .0115]].map(([x, y, a, b]) => ring('x', [x, y, zb], b, a, 2.5, 24))), 'deskaT'); K.a(cyl(.0085, .020, 'x', .0088, 20), 'chrome', 1.9720, .6054, zb, 0, 0, -.14); for (const e of [1, -1]) K.a(box(.150, .0010, .0014, 0), 'pit', 2.070, .5907 + .0172, zb + e * .0050, 0, 0, -.14);
  K.a(ext('xy', [[2.140, .565], [2.225, .555], [2.225, .480], [2.180, .455], [2.150, .490]], zb - .006, zb + .006, { r: .010, b: .0015 }), 'cernyKov'); K.a(ext('xz', [[2.135, -.0200], [2.226, -.0200], [2.226, .0200], [2.135, .0200]], -.002, .0014, { r: .014, b: .0006 }), 'pit', 0, .5745, zb, 0, 0, 0); 
}
// ================= topení, ventilátor a pylový filtr (S80-0116, S80-0141) =================
function topeni(K) {
  const d = (P, a, b, m, r = .016) => K.a(ext('xy', P, a, b, { r, b: .003 }), m);
  K.p('topeni'); // rozdělovací skříň za středem desky, nahoře buben klapek, dole vývody k nohám
  d([[1.268, .840], [1.262, .600], [1.300, .520], [1.330, .486], [1.420, .478], [1.490, .500], [1.545, .590], [1.556, .688], [1.520, .722], [1.480, .808], [1.440, .852], [1.380, .866]], -.140, .140, 'black'); K.a(box(.285, .008, .288, .003), 'plastic', 1.408, .600, 0); K.a(box(.258, .008, .288, .003), 'plastic', 1.392, .720, 0); // vzadu nahoře ustupuje rádiu
  K.a(cyl(.042, .300, 'z', .042, 36), 'plastic', 1.438, .810, 0); for (const e of [1, -1]) { K.a(cyl(.030, .012, 'z', .028, 28), 'black', 1.438, .810, e * .156); K.a(ext('xy', [[1.400, .500], [1.500, .520], [1.500, .470], [1.440, .440], [1.396, .446]], e * .140, e * .172, { r: .008, b: .002 }), 'plastic'); }
  d([[1.262, .800], [1.266, .660], [1.300, .640], [1.502, .640], [1.506, .700], [1.480, .800]], -.262, -.142, 'black'); // výparník a kanál k filtru
  for (let i = 0; i < 5; i++) K.a(box(.210, .150, .003, 0), 'plastic', 1.390, .720, -.160 - i * .022);
  K.a(box(.040, .070, .030, .004), 'plastic', 1.420, .752, .156); K.a(cyl(.008, .012, 'z', .008, 14), 'silver', 1.420, .768, .176); // nastavovač směšovací klapky
  for (const [a, b] of [[-.2420, -.2385], [-.1800, -.1765]]) K.a(ext('xy', [[1.262, .441], [1.562, .441], [1.562, .564], [1.505, .645], [1.262, .645]], a, b, { r: .004, b: .001 }), 'black'); K.a(loft([[1.5625, .560], [1.5055, .6455], [1.440, .6465]].map(([x, y]) => [[x, y, -.2400], [x, y, -.1785]]), { open: 1, crease: .3 }), 'black'); // komora filtru
  K.p('ventilator-topeni'); // ventilátor u nohou spolujezdce, motor se vyndává dolů
  K.a(lat([[.060, .800], [.098, .796], [.112, .782], [.114, .690], [.108, .676], [.080, .670], [.0, .670]], 'y', 44), 'black', 1.372, 0, -.440); d([[1.300, .790], [1.300, .690], [1.460, .690], [1.460, .790]], -.360, -.264, 'black'); K.a(loft([[1.262, .800], [1.262, .846], [1.316, .849], [1.330, .860], [1.420, .840], [1.440, .800]].map(([x, y]) => [[x, y, -.335], [x, y, -.545]]), { open: 1 }), 'blackD');
  K.a(lat([[0, .640], [.036, .640], [.040, .646], [.040, .668], [.096, .672], [.100, .680], [.100, .690]], 'y', 44), 'plastic', 1.372, 0, -.440); for (let i = 0; i < 3; i++) { const a = .5 + i * 2.094; K.a(box(.024, .008, .016, .002), 'plastic', 1.372 + Math.cos(a) * .106, .676, -.440 + Math.sin(a) * .106, 0, -a, 0); } for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2; K.a(box(.012, .070, .0016, 0), 'knofS', 1.372 + Math.cos(a) * .078, .738, -.440 + Math.sin(a) * .078, 0, -a + .5, 0); } K.a(box(.030, .020, .026, .003), 'black', 1.330, .642, -.410);
  K.p('kabinovy-filtr'); // stojí mezi ventilátorem a výparníkem, vyndává se zdola po sundání víčka se dvěma západkami
  const F = [[1.274, .444], [1.552, .444], [1.552, .560], [1.500, .636], [1.274, .636]]; for (const z of [-.226, -.192]) K.a(ext('xy', F.map(([x, y]) => [x, y]), z - .001, z + .001, { r: .003, b: 0, holes: [[F.map(([x, y]) => [1.413 + (x - 1.413) * .92, .540 + (y - .540) * .90]), .003]] }), 'white'); for (let i = 0; i < 34; i++) { const x = 1.282 + i * .0080; K.a(box(.0016, lerp([1.50, 1.552], [.184, .112], x), .0320, 0), 'white', x, .448 + lerp([1.50, 1.552], [.184, .112], x) / 2, -.209, 0, i % 2 ? .20 : -.20); }
  d([[1.262, .640], [1.266, .440], [1.270, .440], [1.270, .640]], -.236, -.182, 'black', .001); d([[1.555, .558], [1.555, .440], [1.560, .440], [1.560, .558]], -.236, -.182, 'black', .001);
  K.a(box(.300, .010, .056, .003), 'plastic', 1.413, .436, -.209); for (const e of [-1, 1]) { K.a(box(.046, .010, .040, .003), 'knofS', 1.413 + e * .085, .4290, -.209); K.a(box(.008, .012, .044, .002), 'plastic', 1.413 + e * .135, .4300, -.209); }
}
// ================= pojistky v boku desky, řídicí jednotky a relé (S97-3822 až S97-3824, S07-9022; osazení kabiny po faceliftu od 11/2008: schémata od 05/2007, kapitola 805; pozdější změny viz stav/interier.md) =================
export const POJISTKY = { 1: 10, 2: 5, 3: 5, 4: 5, 5: 5, 6: 5, 12: 10, 13: 10, 14: 5, 15: 5, 16: 10, 19: 5, 21: 10, 22: 40, 23: 30, 24: 25, 25: 25, 26: 20, 27: 15, 29: 10, 30: 20, 31: 20, 32: 30, 33: 25, 34: 20, 35: 5, 36: 20, 37: 30, 38: 30, 40: 40, 41: 15, 43: 15, 44: 20, 45: 15, 46: 5, 47: 5, 49: 5 };
const BARVA = { 5: 'poj5', 7.5: 'poj7', 10: 'poj10', 15: 'poj15', 20: 'poj20', 25: 'poj25', 30: 'poj30', 40: 'orange' }, MM = .000335;
export function slot(n) { // poloha pojistky na skříňce podle výkresu: [u doprava, v dolů, malá?]
  const R = [[1, 6, 344, 73, 24.1, 1], [7, 11, 368, 128, 24.1, 1], [12, 21, 368, 182, 24.1, 1], [22, 31, 344, 249, 25.7, 0], [32, 39, 344, 324, 25.7, 0], [40, 45, 344, 398, 25.7, 0], [46, 49, 353, 464, 24.3, 1]];
  for (const [a, b, x, y, k, m] of R) if (n >= a && n <= b) return [(x + (n - a) * k - 317) * MM, (y - 36) * MM, m];
}
function pojistky(K) {
  K.p('pojistky'); const z = ZK - .024, x0 = 1.4450, y0 = .8640, q = (px, py) => [x0 + (px - 317) * MM, y0 - (py - 36) * MM];
  K.a(ext('xy', [q(317, 36), q(484, 36), q(508, 134), q(610, 134), q(610, 300), q(487, 452), q(444, 452), q(444, 504), q(324, 504), q(324, 177), q(352, 166), q(352, 112), q(317, 100)], z - .042, z, { r: .003, b: .0015 }), 'plastic'); K.a(ext('xy', [q(263, 94), q(320, 94), q(320, 286), q(312, 286), q(312, 263), q(263, 263)], z - .030, z - .012, { r: .006, b: .001, holes: [[[q(285, 131), q(320, 131), q(320, 224), q(285, 224)], .002]] }), 'plastic');
  K.a(tube([[...q(420, 500), z - .03], [...q(424, 560), z - .036], [...q(470, 640), z - .060]], .0085, { rib: .003 }), 'black'); K.a(tube([[...q(540, 400), z - .03], [...q(556, 480), z - .040], [...q(560, 580), z - .070]], .0070, { rib: .003 }), 'black');
  for (let n = 1; n <= 49; n++) { const [u, v, m] = slot(n), x = x0 + u, y = y0 - v, A = POJISTKY[n], h = m ? .0112 : .0190, w = m ? .0038 : .0052; K.a(box(w + .0014, h + .0044, .0012, .0004), 'pit', x, y, z + .0002); if (A) { K.a(ext('xy', [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([a, b]) => [a + x, b + y]), z - .002, z + (m ? .0062 : .0088), { r: .0008, b: .0006 }), BARVA[A]); if (!m) for (const e of [-1, 1]) K.a(box(.0012, .0024, .0006, 0), 'steelDark', x, y + e * h * .30, z + .0090); } }
  // konce desky: vlevo otvor k pojistkám s odnímatelným krytem, vpravo stejný kryt bez skříňky
  const obrys = (z, m) => { const a = horni(z).filter(p => p[0] > 1.41).map(([x, y]) => [x - .0040, y - .0035]), b = dolni(z).slice(2, 12).map(([x, y]) => [x - .0040, y + .0030]); return [...a, ...b, [1.372, .651], [1.372, .9680]].map(([x, y]) => [x, y]); };
  const O = obrys(ZK); K.p('palubni-deska'); K.a(ext('xy', O, ZK - .014, ZK - .006, { r: .006, b: .001, cs: 4, holes: [[[[1.418, .690], [1.556, .690], [1.556, .900], [1.418, .900]], .010]] }), 'deskaP'); K.a(ext('xy', O, -ZK, -ZK + .010, { r: .006, b: .002, cs: 4 }), 'deskaT'); K.a(ext('xy', [[1.472, .682], [1.564, .682], [1.564, .908], [1.472, .908]], z - .050, z - .046, { r: .010, b: 0 }), 'pit');
  const kryt = (a, b) => ext('xy', O.map(([x, y]) => [1.500 + (x - 1.500) * .955, .812 + (y - .812) * .955]), a, b, { r: .008, b: .002, cs: 5 });
  K.a(kryt(-ZK - .0045, -ZK + .002), 'deskaT'); K.p('viko-pojistek'); K.a(kryt(ZK - .005, ZK + .0045), 'deskaT'); for (const e of [1, -1]) { K.p(e > 0 ? 'viko-pojistek' : 'palubni-deska'); K.a(cyl(.0110, .0024, 'z', .0110, 28), 'deskaP', 1.522, .8760, e * (ZK + .0050)); K.a(box(.0040, .0150, .0010, 0), 'pit', 1.522, .8760, e * (ZK + .0064), 0, 0, .5); } // rýha na pootočení zámku
}
function jednotky(K) { // po faceliftu řídí zamykání a okna přímo centrální jednotka J519, samostatná komfortní jednotka J393 už v autě není (schémata od 05/2007, kap. 806)
  K.p('centralni-jednotka'); K.in(1.420, .742, .524, 0, 0, .10, () => { // jednotka J519 v držáku pod deskou u řidiče, vlevo od sloupku řízení
    K.a(box(.030, .098, .238, .005), 'black', 0, 0, 0); K.a(box(.006, .112, .244, .003), 'plastic', -.019, 0, 0); for (const e of [1, -1]) K.a(box(.036, .030, .005, .002), 'plastic', .002, 0, e * .1212); for (let i = 0; i < 6; i++) K.a(box(.018, .024, .032, .002), i % 2 ? 'knofS' : 'plastic', .020, -.022, -.094 + i * .0375);
    const rel = (z, y, a, b, m) => { K.a(box(.030, b, a, .002), m, .018, y, z); K.a(box(.0006, b * .4, a * .55, 0), 'popis', .0332, y, z); };
    K.p('rele'); K.a(ext('zy', [[-.120, -.052], [.120, -.052], [.120, -.060], [.112, -.060], [.112, -.088], [-.112, -.088], [-.112, -.060], [-.120, -.060]], -.012, .006, { r: .003, b: .001 }), 'plastic'); // reléový box pod jednotkou (S97-6337): zleva zapalování 15, zadní sklo, houkačka, startér 50, X-kontakt
    rel(.0880, -.0725, .0370, .0290, 'black'); rel(.0440, -.0725, .0370, .0290, 'steelDark'); rel(-.0095, -.0725, .0160, .0270, 'black'); K.a(box(.002, .0230, .0160, 0), 'pit', .0065, -.0725, .0095); rel(-.0440, -.0725, .0370, .0290, 'black'); rel(-.0880, -.0725, .0370, .0290, 'grey');
    K.a(ext('zy', [[-.120, .062], [.100, .062], [.112, .072], [.112, .106], [-.120, .106]], -.012, .004, { r: .005, b: .001 }), 'plastic'); for (const z of [.088, .044, 0, -.044, -.088]) K.a(box(.002, .031, .034, 0), 'pit', .0045, .084, z); rel(-.0350, .0840, .0160, .0290, 'black'); rel(-.0530, .0840, .0160, .0290, 'black'); // přídavný nosič nad ní (S97-4858): osazená jen relé palivového čerpadla
  });
}
export function interier(K) {
  barvy(K.M); const [dx, dy] = DESKA;
  // konce desky za z .60 jsou o 17 % užší, aby se vešly mezi karty dveří (karta má v té výšce líc na z .693)
  K.posun = (x, y, z) => [0, 0, Math.abs(z) > .60 ? -Math.sign(z) * (Math.abs(z) - .60) * .17 : 0];
  K.in(dx, dy, 0, 0, 0, 0, () => { deska(K); vydechy(K); ovladace(K); pristroje(K); stredni(K); pojistky(K); jednotky(K); }); K.posun = null;
  topeni(K); volant(K); pedaly(K); panel(K); kabina(K);
}
export const LAB = K => interier(K);

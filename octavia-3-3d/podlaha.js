// Podlaha s tunelem, prahy, podélníky a prohlubní rezervy, kryty zespodu a vložky podběhů. x = dozadu, y = nahoru, +z = levá strana auta.
import { box, cyl, lat, ext as profil, loft, ring, naraz } from './stavba.js';
import { proti } from './pomucky.js';
import { KP, KZ } from './rozmery.js';

const PI = Math.PI, PI2 = PI * 2;
export const lerp = (X, Y, x) => { if (x <= X[0]) return Y[0]; for (let i = 1; i < X.length; i++) if (x <= X[i]) return Y[i - 1] + (Y[i] - Y[i - 1]) * (x - X[i - 1]) / (X[i] - X[i - 1]); return Y.at(-1); };
export const sst = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const ext = (p, P, a, b, o = {}) => profil(p, o.holes ? proti(P) : P, a, b, { cs: o.holes ? 6 : 4, ...o }); // obrys s otvory musí jít proti směru hodin
const sq = (c, a, b, e = 6, n = 20) => ring('x', c, a, b, e, n);

// ---------------- pevné výšky podlahy (měřené v pohledu zespodu S20-10018, S00-10014 a zboku S53-10054) ----------------
export const PODLAHA = { spodek: .232, sedak: .424, kufr: .440, stupen: [2.690, 2.735], zadniCelo: 4.500 };
export const REZERVA = { x: 4.106, z: -.042, r: .354, dno: .214 }; // střed prohlubně pro rezervu
export const tunel = x => lerp([1.10, 1.25, 1.45, 1.77, 2.25, 2.62, 2.690, 2.740], [.520, .500, .470, .440, .415, .400, .396, .4236], x); // výška stropu tunelu
export const tunelSirka = x => lerp([1.10, 1.28, 1.45, 2.23, 2.34, 2.72], [.255, .215, .172, .172, .107, .107], x); // poloviční šířka tunelu dole
const tunelVrch = x => lerp([1.10, 1.45, 2.23, 2.34, 2.72], [.125, .086, .086, .062, .062], x);
const spodek = x => lerp([1.095, 1.125, 1.200, 1.330, 1.460, 2.690, 2.735, 3.215, 3.262, 3.290], [.500, .440, .362, .278, .232, .232, .424, .424, .437, .440], x);
// osa a velikost zadního podélníku: [y, z, poloviční šířka, poloviční výška]
export const zadniPodelnik = x => [lerp([2.60, 2.72, 2.85, 3.02, 3.16, 3.32, 3.50, 4.48], [.240, .275, .330, .366, .386, .404, .407, .407], x), lerp([2.60, 2.72, 2.95, 3.12, 3.20, 3.30, 3.42, 4.48], [.620, .630, .640, .632, .585, .530, .497, .497], x), lerp([2.60, 2.95, 3.12, 3.30, 4.48], [.040, .072, .070, .038, .036], x), lerp([2.60, 2.72, 3.02, 3.32, 4.48], [.016, .032, .040, .033, .033], x)];
const okraj = x => lerp([1.095, 1.300, 1.3002, 3.130, 3.1302, 3.200, 3.262], [.470, .470, .690, .690, .660, .580, .545], x); // kam sahá podlahový plech do strany

function* kostra(K) { const m = 'spodek', F = PODLAHA.spodek; K.p('podlaha');
  // přední podlaha s tunelem, schod před nádrží a plech pod zadními sedadly: příčné řezy podél auta
  const zebra = [[.365, .405], [.555, .600]], pole = [[1.500, 2.030], [2.130, 2.620], [2.800, 3.160]];
  const rez = x => { const T = tunel(x), w = tunelSirka(x), s = tunelVrch(x), y = spodek(x), Y = Math.max(T, y + .0004), h = Y - y, zo = okraj(x), P = [[0, Y], [s * .60, Y], [s, Y - Math.min(.004, h * .02)], [s + .010, Y - h * .07], [s + (w - s) * .72, y + h * .34], [w - .004, y + h * .06], [w + .006, y]];
    for (const [z, b] of [[.262, 0], [.360, 0], [.372, 1], [.398, 1], [.410, 0], [.545, 0], [.557, 1], [.596, 1], [.608, 0], [.650, 0], [.675, 0], [.690, 0]]) { let q = 0; if (b) for (const [a, c] of pole) q = Math.max(q, sst(a, a + .015, x) * sst(c, c - .015, x)); P.push([Math.min(z, zo), y + (x > 2.75 ? -.006 : .006) * q]); }
    return P.map(([z, q]) => [x, q, Math.max(z, 0)]); };
  const X = [1.095, 1.110, 1.125, 1.160, 1.200, 1.260, 1.298, 1.3002, 1.330, 1.390, 1.450, 1.500, 1.515, 1.650, 1.770, 1.900, 2.015, 2.030, 2.130, 2.145, 2.230, 2.285, 2.340, 2.480, 2.605, 2.620, 2.684, 2.692, 2.702, 2.722, 2.733, 2.742, 2.800, 2.815, 2.960, 3.130, 3.1302, 3.145, 3.160, 3.215, 3.262];
  K.both(() => K.a(loft(X.map(rez), { open: 1, crease: .42 }), m)); yield;
  // prahy: uzavřený profil se spodním lemem, zespodu výztuhy pro zvedák u předního a zadního kola
  K.both(s => { const S = (x, k = 1) => [[.676, F - .001], [.690, .2215], [.722, .2160], [.7275, .1945], [.7325, .1940], [.7360, .2150], [.768, .2220], [.776, .2400], [.776, .3180], [.764, .3430], [.700, .3440], [.676, .3300]].map(([z, y]) => [x, y, z]); K.a(loft([S(1.312), S(1.316), S(3.128), S(3.132)], { crease: .5 }), m);
    for (const x of [1.462, 3.020]) { K.a(ext('xy', [[x - .062, .2200, .004], [x - .054, .1945, .008], [x + .054, .1945, .008], [x + .062, .2200, .004]], .7230, .7375, { b: .001 }), m); K.a(box(.030, .006, .018, .0015), 'pit', x, .1965, .7302); }
    for (const x of [1.62, 1.95, 2.30, 2.62, 2.85]) K.a(cyl(.0085, .0022, 'y', .0085, 14), 'black2', x, .2184, .7060); });
  // podélníky pod přední podlahou: vnější navazují na přední podélníky, vnitřní vedou podél tunelu
  K.both(() => { const zv = x => lerp([1.20, 1.45, 1.75, 2.70], [.440, .462, .482, .535], x);
    K.a(loft([[1.205, .3300, .022, .020], [1.255, .2880, .030, .030], [1.330, .2420, .036, .034], [1.450, .2180, .036, .0185], [1.750, .2160, .036, .0165], [2.200, .2165, .036, .0160], [2.600, .2170, .034, .0155], [2.672, .2220, .030, .0110]].map(([x, y, a, b]) => sq([x, y, zv(x)], a, b))), m);
    K.a(loft([[1.300, .2600, .024, .016], [1.420, .2290, .026, .012], [1.750, .2205, .026, .0125], [2.260, .2205, .026, .0125], [2.360, .2205, .026, .0125], [2.640, .2215, .026, .0115], [2.676, .2270, .022, .0060]].map(([x, y, a, b]) => sq([x, y, lerp([1.30, 1.42, 2.26, 2.40], [.262, .232, .232, .170], x)], a, b))), m);
    for (const x of [1.500, 1.690, 2.080, 2.430]) K.a(cyl(.0105, .0020, 'y', .0105, 14), 'pit', x, .1992, zv(x)); for (const [x, z, r] of [[1.600, .300, .024], [1.842, .640, .017], [2.060, .305, .021], [2.440, .310, .026], [2.560, .640, .017]]) K.a(lat([[0, -.0016], [r, -.0016], [r + .0030, -.0006], [r + .0030, .0004]], 'y', 22), 'black2', x, F, z); });
  // příčné prolisy pod předními sedadly a u schodu
  K.both(() => { for (const x of [1.765, 2.080]) for (const [a, b] of [[.272, .352], [.420, .438]]) K.a(box(.055, .0070, b - a, .003), m, x, F - .0012, (a + b) / 2); K.a(ext('xy', [[2.640, F - .0004], [2.655, F - .0090], [2.706, F - .0070], [2.716, F + .0180], [2.700, F + .0180]], .110, .505, { r: .004, b: .001 }), m); }); yield;
  // zadní podélníky od prahu dovnitř a přes nápravu až k zadnímu čelu
  for (const s of [1, -1]) { K.a(loft([2.640, 2.700, 2.780, 2.880, 2.960, 3.060, 3.120, 3.170, 3.220, 3.280, 3.340, 3.420, 3.600, 3.900, 4.200, 4.492].map(x => { const [y, z, a, b] = zadniPodelnik(x); return sq([x, y, s * z], a, b); })), m);
    for (const [x, r] of [[3.857, .0100], [3.990, .0140], [4.230, .0100], [4.380, .0100]]) { const [y, z, , b] = zadniPodelnik(x); K.a(cyl(r, .0018, 'y', r, 16), 'pit', x, y - b - .0002, s * z); } K.a(box(.100, .0012, .056, .0003), 'pit', 3.070, zadniPodelnik(3.07)[0] - zadniPodelnik(3.07)[3] - .0002, s * .638);
    K.a(lat([[.0200, .3700], [.0230, .3640], [.0520, .3640], [.0560, .3690], [.0560, .3760], [.0600, .3800]], 'y', 34), m, 3.486, 0, s * .513); K.a(cyl(.0200, .002, 'y', .0200, 18), 'pit', 3.486, .3720, s * .513); } // miska pro horní konec pružiny
  // příčníky: za nádrží nad nápravou a před prohlubní rezervy
  K.a(ext('xy', [[3.196, .4300], [3.206, .3900], [3.222, .3780], [3.268, .3780], [3.286, .3920], [3.300, .4420]], -.500, .500, { r: .009, b: .001 }), m); K.a(ext('xy', [[3.628, .4420], [3.640, .4020], [3.652, .3950], [3.716, .3950], [3.728, .4020], [3.738, .4420]], -.465, .465, { r: .008, b: .001 }), m);
  for (const [z, w] of [[-.255, .190], [0, .110], [.255, .190]]) K.a(ext('xz', [[3.470, z - w / 2], [3.550, z - w / 2 + .012], [3.550, z + w / 2 - .012], [3.470, z + w / 2]], .4340, .4402, { r: .024, b: .002 }), m);
  // víka otvorů pod zadním sedadlem: vlevo jen prolis, vpravo nad čerpadlem
  for (const [z, r] of [[.277, 0], [-.277, 1]]) { K.a(lat([[0, .4232], [.088, .4232], [.091, .4205], [.100, .4198], [.103, .4240]], 'y', 44), m, 2.955, 0, z); if (!r) for (const a of [-.5, 0, .5]) K.a(box(.080, .005, .011, .002), m, 2.955 + Math.sin(a) * .01, .4218, z + a * .06, 0, a); }
  K.both(() => { for (const [x, z, a] of [[3.080, .115, .5], [3.060, .420, -.5]]) K.a(box(.150, .006, .014, .003), m, x, .4225, z, 0, a); }); yield;
  // podlaha kufru s prohlubní pro rezervu: vpředu půlkruh, dozadu zúžená k zadnímu čelu
  const { x: cx, z: cz, r: R, dno } = REZERVA, zc = PODLAHA.zadniCelo, uh = Array.from({ length: 60 }, (_, i) => i / 60 * PI2), ro = uh.map(a => { const c = Math.cos(a), q = Math.abs(Math.sin(a)); if (c < .30) return R; const k = .372, w = lerp([.30, .62, 1], [.340, .300, .290], c); return ((c / k) ** 6 + (q / w) ** 6) ** (-1 / 6); }).map((r, i, A) => (A.at(i - 1) + r * 2 + A[(i + 1) % 60]) / 4), E = (k, y, d = 0) => uh.map((a, i) => { const r = ro[i] * k - d; return [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r]; });
  const kr = [[3.256, .545], [3.330, .532], [3.900, .532], [3.932, .600], [3.945, .790], [4.100, .778], [4.260, .735], [4.440, .672], [zc, .600]]; K.a(ext('xz', [...kr, ...kr.slice().reverse().map(([x, z]) => [x, -z])], PODLAHA.kufr, PODLAHA.kufr + .003, { r: .010, b: 0, holes: [[E(1, 0).map(([x, , z]) => [x, z]), 0]] }), m);
  K.a(loft([E(1.004, .4432), E(1, .4390, .004), E(1, .4240, .010), E(1, .3200, .018), E(1, .2560, .025), E(1, .2300, .037), E(1, .2180, .058), E(1, dno, .080), E(.60, dno), E(.575, dno + .008), E(.36, dno + .008), E(.335, dno), E(.01, dno)], { cap: false, crease: .45 }), m);
  for (const [q, n] of [[.090, .160], [.190, .190], [-.090, .160], [-.190, .190]]) K.a(loft(Array.from({ length: 9 }, (_, i) => { const t = i / 8, x = cx + .100 + .215 * t, z = cz + q * (1 + .32 * (1 - t) ** 2) * .95, h = Math.sin(t * PI) * .004; return [[x, dno + .001, z - .013], [x, dno - .002 - h, z - .006], [x, dno - .002 - h, z + .006], [x, dno + .001, z + .013]]; }), { crease: .5 }), m); // podélné prolisy dna
  K.a(ext('xz', [[cx - .250, cz - .150], [cx - .205, cz - .190], [cx - .205, cz + .190], [cx - .250, cz + .150]], dno - .003, dno + .002, { r: .014, b: .001 }), m); for (const z of [cz - .068, cz + .068]) K.a(lat([[0, -.0030], [.0230, -.0030], [.0270, -.0010], [.0270, .0010]], 'y', 24), 'black2', cx + .052, dno, z);
  K.a(lat([[0, -.0050], [.030, -.0050], [.036, .0010]], 'y', 26), m, cx - .010, dno, cz); K.a(cyl(.0060, .004, 'y', .0060, 12), 'steel', cx - .010, dno - .0065, cz);
  // zadní čelo
  K.a(ext('zy', [[-.600, .4700], [-.560, .4050], [-.440, .3760, .014], [-.385, .3000, .020], [-.330, .2600, .020], [.245, .2600, .020], [.300, .3000, .020], [.440, .3760, .014], [.560, .4050], [.600, .4700], [.640, .5600], [.625, .6600], [-.625, .6600], [-.640, .5600]], zc, zc + .003, { r: .02, b: 0 }), m); for (const s of [-1, 1]) K.a(ext('zy', [[s * .452, .364], [s * .545, .364], [s * .545, .456], [s * .452, .456]], zc + .003, zc + .012, { r: .008, b: .001 }), m); yield;
  // vnitřní oblouky zadních kol: běhoun oblouku, vnitřní stěna a její přechod ke karoserii
  K.both(() => { const A = [], n = 28; for (let i = 0; i <= n; i++) { const a = -.02 + (PI + .10) * i / n, c = Math.cos(a), s = Math.sin(a), Rr = .392, px = KZ[0] + c * Rr, py = Math.max(.262, KZ[1] + s * Rr), zv = lerp([.26, .34, .43, .56, .66, .70], [.800, .820, .838, .852, .860, .862], py), vn = c < -.55 ? .640 : lerp([-.55, -.30, 0], [.640, .575, .545], c), kv = sst(.44, .56, py);
      A.push([[px + c * .010, py + s * .010, zv + .004], [px, py, zv - .008], [px, py, .740], [px, py + .003 * s, vn + .050], [px - c * .008, py - s * .002, vn + .016], [px - c * .030, py - s * .028, vn], [px - c * .110, py - s * .110 * (s > 0 ? 1 : 0), vn - .002], [px - c * (.130 + .240 * kv), Math.max(lerp([0, 1], [.262, .430], kv), py - s * (.130 + .240 * kv)), vn - .003]]); } K.a(loft(A, { open: 1, crease: .55 }), m); });
  // tažné oko: pouzdro se závitem na konci pravého podélníku
  K.p('tazne-oko'); K.a(lat([[.0125, 0], [.0195, 0], [.0195, .100], [.0125, .100], [.0125, 0]], 'x', 26), 'steelDark', 4.4200, .4130, -.4560); K.a(cyl(.0126, .002, 'x', .0126, 18), 'pit', 4.5120, .4130, -.4560); K.a(box(.080, .024, .012, .002), 'steelDark', 4.4600, .4360, -.4640); }

// ---------------- plastové kryty zespodu ----------------
const plachta = (K, Z, n, x0, x1, f, mat = 'kryt') => K.a(loft(Z.map(z => { const a = x0(z), b = Math.max(a + .002, x1(z)); return Array.from({ length: n + 1 }, (_, i) => { const x = a + (b - a) * i / n; return [x, f(x, z, Math.min(x - a, b - x)), z]; }); }), { open: 1, crease: .42 }), mat); // plocha y = f(x, z) mezi okraji x0(z) a x1(z)
const pole = (x, z, a, b, c, d, w = .012) => sst(a, a + w, x) * sst(b, b - w, x) * sst(c, c + w, z) * sst(d, d - w, z); // 0 až 1 uvnitř obdélníku
const matice = (K, x, y, z) => { K.a(lat([[.0028, -.0085], [.0068, -.0085], [.0075, -.0030], [.0125, -.0022], [.0125, -.0010], [.0045, -.0010]], 'y', 12), 'zinc', x, y, z); K.a(cyl(.0030, .026, 'y', .0030, 6), 'zinc', x, y + .008, z); };
// kryt pod motorem v jednom kuse: vana s oblými rohy, boky zvednuté k podběhům, šest šroubů (S01-10050)
function spodniKryt(K) { K.p('spodni-kryt'); const D = .1500, bok = [[.235, .400], [.300, .452], [.560, .452], [.660, .440], [.800, .392], [.935, .262]], wx = x => lerp(bok.map(b => b[0]), bok.map(b => b[1]), x), zm = .452;
  const pred = z => .205 + .055 * (Math.abs(z) / .452) ** 3, zad = z => { const a = Math.abs(z); if (a <= .262) return .935; for (let i = bok.length - 1; i > 2; i--) { const [xa, za] = bok[i - 1], [xb, zb] = bok[i]; if (a <= za) return xb + (xa - xb) * (a - zb) / Math.max(za - zb, 1e-6); } return .560; };
  const f = (x, z) => { const a = Math.abs(z), v = lerp([.235, .300, .56, .70, .80, .935], [.340, .372, .372, .372, .345, .225], x), k = Math.max(sst(v - .030, v + .022, a), sst(.300, .245, x)); let y = D + .0480 * k + .010 * sst(.880, .930, x);
    for (const q of [-.236, .236]) y -= .0035 * pole(x, z, .300, .880, q - .008, q + .008, .005) * (1 - k); y -= .0050 * pole(x, z, .628, .640, -.300, .300, .005); for (const [p, q] of [[.400, -.250], [.400, 0], [.400, .235], [.780, -.190], [.780, .200]]) y += .0065 * pole(x, z, p - .034, p + .034, q - .016, q + .016, .007); return y; };
  const Z = [...new Set([-.452, -.445, -.430, -.415, -.400, -.392, -.384, -.376, -.368, -.360, -.350, -.340, -.310, -.300, -.250, -.236, -.200, -.150, -.100, -.050, 0, .266, .234, .219, .184, .174, .016, -.016, -.206, -.174, -.266, -.244, -.228, -.234].flatMap(z => [z, -z]))].sort((a, b) => a - b); plachta(K, Z, 72, pred, zad, f);
  for (let i = -5; i <= 5; i++) { const z = i * .070, x = pred(z); K.a(loft([[x + .012, .0010], [x - .006, .0014], [x - .020, .0080]].map(([a, h]) => [[a, f(a, z) + h, z - .020], [a, f(a, z) + h, z + .020], [a, f(a, z) + h + .0022, z + .020], [a, f(a, z) + h + .0022, z - .020]])), 'kryt'); } // zuby do nárazníku
  for (const [x, z] of [[.480, -.205], [.480, 0], [.480, .165], [.640, -.170], [.640, .130]]) { K.a(lat([[0, -.0040], [.0190, -.0040], [.0215, -.0020], [.0250, -.0014], [.0250, .0004]], 'y', 24), 'kryt', x, D, z); K.a(box(.028, .0030, .006, .001), 'kryt', x, D - .0048, z, 0, .6); } // zátky pro vypuštění oleje a chladicí kapaliny
  for (const z of [-.180, 0, .180]) K.a(ext('xz', [[.915, z - .032], [.950, z - .026], [.966, z - .014], [.966, z + .014], [.950, z + .026], [.915, z + .032]], .1590, .1614, { r: .010, b: .0007 }), 'kryt');
  K.both(() => { for (const [x, z] of [[.318, .424], [.520, .424], [.735, .390]]) { const y = f(x, z) - .0004; K.a(cyl(.0120, .0016, 'y', .0120, 20), 'zinc', x, y - .0004, z); K.bolt(x, y - .0012, z, '-y', .0055, 'zinc', .005); K.a(cyl(.0040, .020, 'y', .0040, 8), 'zinc', x, y + .010, z); } }); }
// kryty podlahy po obou stranách tunelu, vpředu vlevo doplněk a vpravo vzadu malý díl u kola (S50-10023)
function krytyPodlahy(K) { K.p('kryty-podlahy'); const M = [[1.455, .595], [1.440, .262], [1.860, .600], [1.850, .285], [2.230, .602], [2.250, .285], [2.545, .604], [2.560, .285]], yz = z => lerp([.196, .215, .440, .560, .640, .668], [.1860, .1815, .1815, .1815, .1840, .1900], z);
  K.both(s => { const x0 = z => lerp([.196, .230, .430, .470, .600, .668], [1.372, 1.346, 1.346, 1.392, 1.410, 1.440], z), x1 = z => lerp([.196, .240, .620, .668], [2.590, 2.628, 2.628, 2.600], z), Z = [.196, .204, .215, .232, .244, .256, .268, .280, .292, .304, .318, .350, .385, .393, .403, .411, .440, .470, .500, .508, .518, .526, .552, .570, .582, .594, .606, .618, .630, .645, .658, .668];
    const f = (x, z, e) => { let y = yz(z) + .0060 * (1 - sst(0, .012, e)) - .0030 * sst(2.560, 2.600, x), k = 0; for (const [a, b] of M) { const w = lerp([-.02, .02, .085], [.032, .030, .010], x - a), q = z - b; k = Math.max(k, .010 * sst(a - .030, a - .021, x) * sst(a + .085, a + .018, x) * sst(w, w - .012, Math.abs(q))); }
      for (const [c, d] of [[.385, .411], [.500, .526]]) k = Math.max(k, .0055 * pole(x, z, 1.500, 2.500, c, d, .008)); return y + k; };
    plachta(K, Z, 78, x0, x1, (x, z) => f(x, z, Math.min(x - x0(z), x1(z) - x))); for (const [a, b] of M) matice(K, a, f(a, b, .2) - .0004, b);
    for (let i = 0; i < 26; i++) K.a(box(.030, .0040, .0055, .001), 'kryt', 2.606, f(2.606, .245 + i * .0145, .022) - .0024, .245 + i * .0145); }); // hřeben na zadní hraně
  // doplněk vpředu vlevo a malý díl před pravým zadním kolem
  K.a(ext('xz', [[1.232, .505, .01], [1.420, .560, .006], [1.424, .660, .012], [1.330, .668, .02], [1.300, .640, .02], [1.226, .560, .01]], .1905, .1930, { r: .01, b: .0007 }), 'kryt'); for (const [x, z] of [[1.258, .540], [1.375, .634]]) matice(K, x, .1905, z);
  K.a(loft([[2.640, .1885, -.660, -.560], [2.700, .1880, -.690, -.545], [2.830, .1920, -.700, -.548], [2.950, .2060, -.705, -.572], [3.005, .2200, -.700, -.610]].map(([x, y, a, b]) => [[x, y + .010, a], [x, y, a + .012], [x, y, (a + b) / 2 - .02], [x, y - .004, (a + b) / 2], [x, y, (a + b) / 2 + .02], [x, y, b - .012], [x, y + .010, b]]), { open: 1, crease: .5 }), 'kryt'); for (const [x, y, z] of [[2.690, .1880, -.640], [2.820, .1912, -.660], [2.960, .2078, -.650]]) matice(K, x, y, z); }

// ---------------- vložky podběhů ----------------
// oblouk kolem kola: a0..a1 = úhel od zadní vodorovné poloosy přes vršek dopředu
function podbehy(K) { K.p('podbehy'); const m = 'liner';
  K.both(() => { // přední vložka: vršek a obě spodní části, vnitřní stěna je kolem tlumiče a poloosy otevřená (S66-10001)
    const [cx, cy, ] = KP, n = 40, G = [], a0 = -.300, a1 = PI + .42, vn = c => lerp([-1, -.55, -.15, .45, .80, 1], [.520, .555, .612, .612, .575, .535], c);
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, c = Math.cos(a), s = Math.sin(a), R = .378 + .012 * Math.max(0, c) + .006 * Math.max(0, -c), px = cx + c * R, py = Math.max(.196, cy + s * R), zv = lerp([.19, .30, .45, .62, .70], [.838, .846, .852, .860, .862], py), z0 = vn(c), hl = lerp([-1, -.50, -.20, .20, .52, 1], [.085, .085, .030, .030, .090, .090], c), v = i % 4 === 2 ? .003 : 0;
      G.push([[px + c * .006, py + (s > 0 ? s * .006 : 0), zv + .004], [px, py, zv - .004], [px - c * v, py - s * v, .800], [px - c * v, py - s * v, .735], [px - c * v, py - s * v, .670], [px, py, z0 + .020], [px - c * .006, py - (s > 0 ? s * .006 : 0), z0 + .004], [px - c * .018, py - (s > 0 ? s * .018 : 0), z0], [px - c * hl, py - (s > 0 ? s * hl : 0), z0 - .002]]); }
    K.a(loft(G, { open: 1, crease: .5 }), m);
    // zadní díl před prahem a jazyk pod nárazník
    K.a(loft([[1.262, .1965, .840], [1.272, .1950, .848], [1.300, .1945, .836]].map(([x, y, z]) => [[x, y, .560], [x, y, z]]), { open: 1 }), m); K.a(loft([[.560, .1960, .560, .838], [.480, .1940, .540, .836], [.380, .1965, .480, .800], [.300, .2020, .420, .720], [.250, .2080, .380, .640]].map(([x, y, a, b]) => [[x, y + .008, a], [x, y, a + .010], [x, y - .002, (a + b) / 2], [x, y, b - .010], [x, y + .008, b]]), { open: 1, crease: .5 }), m);
    for (const a of [.10, .75, 1.35, 1.95, 2.55, 3.10]) { const c = Math.cos(a), s = Math.sin(a), R = .377 + .012 * Math.max(0, c) + .006 * Math.max(0, -c); K.fr([cx + c * R, cy + s * R, .828], [-s, c, 0], [-c, -s, 0], () => { K.a(cyl(.0095, .0022, 'z', .0095, 16), 'zinc', 0, 0, .0006); K.a(cyl(.0050, .0040, 'z', .0050, 6), 'zinc', 0, 0, .0030); }); } });
  K.both(() => { // zadní vložka přes celý oblouk, vnitřní stěna s výřezem nad nápravou (S66-10003)
    const [cx, cy] = KZ, n = 40, G = [], a0 = -.300, a1 = PI + .250; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, c = Math.cos(a), s = Math.sin(a), R = .372, px = cx + c * R, py = Math.max(.205, cy + s * R), zv = lerp([.20, .30, .45, .62, .70], [.836, .842, .848, .854, .856], py), z0 = lerp([-1, -.80, -.45, .45, .85, 1], [.660, .640, .588, .588, .610, .640], c), hl = lerp([-1, -.55, -.25, .25, .55, 1], [.120, .120, .040, .040, .110, .110], c), v = i % 5 === 2 ? .003 : 0;
      G.push([[px + c * .006, py + (s > 0 ? s * .006 : 0), zv + .004], [px, py, zv - .004], [px - c * v, py - s * v, .795], [px - c * v, py - s * v, .735], [px - c * v, py - s * v, .680], [px, py, z0 + .020], [px - c * .006, py - (s > 0 ? s * .006 : 0), z0 + .004], [px - c * .018, py - (s > 0 ? s * .018 : 0), z0], [px - c * hl, py - (s > 0 ? s * hl : 0), z0 - .001]]); }
    K.a(loft(G, { open: 1, crease: .5 }), m); for (const a of [-.05, .62, 1.20, 1.90, 2.50, 3.12]) { const c = Math.cos(a), s = Math.sin(a), R = .371; K.fr([cx + c * R, cy + s * R, .826], [-s, c, 0], [-c, -s, 0], () => { K.a(cyl(.0095, .0022, 'z', .0095, 16), 'zinc', 0, 0, .0006); K.a(cyl(.0050, .0040, 'z', .0050, 6), 'zinc', 0, 0, .0030); }); } }); }

export function* podlahaKroky(K) { yield* kostra(K); spodniKryt(K); yield; krytyPodlahy(K); yield; podbehy(K); } // po krocích, aby stránka při stavbě nezamrzla
export const podlaha = K => naraz(podlahaKroky(K));

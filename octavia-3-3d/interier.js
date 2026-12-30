// Interiér Octavie III před faceliftem: palubní deska, přístroje, volant, střední konzola, pedály, topení, pojistky, koberec, obložení sloupků a strop.
// Polohy jsou ze společného vyrovnání čtyř fotek interiéru a výkresu desky z příručky topení; tvary z výkresů příruček karoserie, elektriky, topení, brzd a podvozku.
import { THREE, cyl, lat, sph, tor, ring, loft, ext as profil } from './stavba.js';
import { box, tube, proti } from './pomucky.js';

// ---- polohy hlavních celků ----
export const KYCEL = [2.260, .480, .370]; // bod H řidiče (stejný má sedadla.js)
export const VOLANT = { c: [1.797, .904, .357], sklon: 24.5 * Math.PI / 180, r: .185 }; // střed věnce, sklon sloupku, vnější poloměr
export const DESKA = { z: .690, predek: [[0, .20, .35, .49, .60, .655, .69], [1.190, 1.197, 1.212, 1.236, 1.262, 1.285, 1.322]], vrch: 1.011, hrana: [1.531, .944], spodek: .586 }; // poloviční šířka, přední hrana pod sklem [|z|, x], výšky
export const SKLO = [[1.110, 1.000], [1.300, 1.105], [1.600, 1.262], [1.904, 1.405]]; // vnitřní strana čelního skla uprostřed
export const STRED = [[.903, 1.5860, .152], [.893, 1.5915, .150], [.883, 1.5970, .1480], [.8175, 1.6297, .1345], [.7560, 1.6604, .1218], [.7500, 1.6590, .1200], [.7440, 1.6470, .1160], [.7000, 1.6553, .1103], [.6560, 1.6640, .1048], [.6490, 1.6625, .1030], [.6440, 1.6530, .1000]]; // čelo střední části: y, x, poloviční šířka
export const KONZOLA = { x: [1.655, 2.476], lista: [[1.699, .606], [1.860, .516]] }; // konzola od desky dozadu, lišta s řadicí pákou
export const PODLAHA_Y = .246; // koberec u pat řidiče
const RADIO = { x: 1.5970, y: .8830, a: .4629, l: .1464 }, KLIMA = { x: 1.6460, y: .7440, a: .2022, l: .0880 }; // roviny rádia a ovládání topení: horní hrana, sklon od svislice, délka
const BUD = { x: 1.500, y: .900, z: VOLANT.c[2], a: .31 }, ZW = .1865; // střed přístrojů a jejich sklon, poloviční šířka stříšky

const PI = Math.PI, H = PI / 2;
const lerp = (X, Y, x) => { if (x <= X[0]) return Y[0]; for (let i = 1; i < X.length; i++) if (x <= X[i]) return Y[i - 1] + (Y[i] - Y[i - 1]) * (x - X[i - 1]) / (X[i] - X[i - 1]); return Y.at(-1); };
const sst = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const SPL = (P, n, z = false) => new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(p[0], p[1], p[2] || 0)), z, 'centripetal').getSpacedPoints(n).map(v => [v.x, v.y, v.z]);
const sl = (L, i) => L.map(p => p[i]), rada = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
const ext = (p, P, a, b, o = {}) => profil(p, o.holes ? proti(P) : P, a, b, { cs: 5, ...o });
const zrc = P => [...P, ...P.filter(p => Math.abs(p[1]) > 1e-6).map(([a, b, r]) => [a, -b, r]).reverse()]; // doplní zrcadlovou polovinu obrysu
const plocha = (K, x, y, z, a, fn, dz = 0) => K.fr([x, y, z], [Math.sin(a), -Math.cos(a), 0], [dz, 0, 1], fn); // místně x dolů po ploše, z doleva, y ven k cestujícím

// látky interiéru: celý tmavý (Ambition), stříbrné lišty
const T = 'interierT', P = 'interierP', VV = 'interierV', S = 'interierS', L = 'interierL', KN = 'interierK', KS = 'interierKs', KB = 'interierKob', KG = 'interierGum', KO = 'interierLem', ST = 'interierStrop', LK = 'interierLak', SED = 'interierSed', KZ = 'interierKuze', SV = 'interierSvit';
export function barvy(M) {
  const n = (k, color, roughness, metalness = 0, o = {}) => { M[k] ||= new THREE.MeshStandardMaterial({ color, roughness, metalness, side: THREE.DoubleSide, ...o }); };
  n(T, 0x3b3f43, .80); n(P, 0x25282b, .84); n(VV, 0x44494d, .66); n(S, 0x404448, .84); n(L, 0xbfc3c5, .36, .5); n(KN, 0x17191b, .5); n(KS, 0x3f4346, .52); n(KB, 0x27292a, 1); n(KG, 0x323435, 1); n(KO, 0x5c5f5f, .9); n(ST, 0xbdbcb5, .95); n(LK, 0x0a0b0c, .12); n(SED, 0x74797d, .46, .35); n(KZ, 0x26292b, .58); n(SV, 0xe9e7df, .35, 0, { emissive: 0x4a4944 });
}
const pasek = (K, C, w, h, m, y0 = 0, n = 40, zav = false) => { // proužek ležící na rovině: C = osa [x, z], w = poloviční šířka (číslo nebo funkce)
  const B = SPL(C.map(p => [p[0], p[1]]), n, zav); if (zav) B.pop(); const N = B.length, R = B.map(([x, z], i) => { const a = zav ? B[(i + N - 1) % N] : B[Math.max(0, i - 1)], b = zav ? B[(i + 1) % N] : B[Math.min(N - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, nz = (b[0] - a[0]) / d, W = typeof w === 'function' ? w(i / (N - 1)) : w; return [[-1, -.0004], [-.66, h], [.66, h], [1, -.0004]].map(([k, y]) => [x + nx * W * k, y0 + y, z + nz * W * k]); }); if (zav) R.push(R[0]);
  K.a(loft(R, { open: 1, crease: .7 }), m);
};

// ================= palubní deska: vršek se stříškou přístrojů, líc, střední část =================
const VRS = [[1.300, 1.0110], [1.345, 1.0075], [1.390, 1.0010], [1.430, .9915], [1.462, .9812], [1.487, .9710], [1.506, .9612], [1.519, .9530], [1.5310, .9440]], vrs = x => lerp(sl(VRS, 0), sl(VRS, 1), x);
const STR = [[0, .03, .065, .10, .13, .150, .165, .176, .183, .1865], [1.0410, 1.0405, 1.0360, 1.0240, 1.0060, .9890, .9720, .9570, .9480, .9440]]; // zadní hrana stříšky: vzdálenost od středu, výška
const okr = z => sst(.24, .52, Math.abs(z)); // ke krajům deska vystupuje víc k cestujícím
const LICS = [[.944, 1.531], [.934, 1.5445], [.918, 1.5660], [.902, 1.5850], [.882, 1.5975], [.858, 1.6045], [.832, 1.6070], [.806, 1.6060], [.780, 1.6015], [.755, 1.5950], [.730, 1.5855], [.706, 1.5715], [.680, 1.5510], [.652, 1.5255], [.624, 1.4990], [.600, 1.4745], [.586, 1.4600]];
const LICK = [[.950, 1.546], [.934, 1.5715], [.918, 1.5975], [.905, 1.6135], [.885, 1.6215], [.858, 1.6255], [.832, 1.6255], [.806, 1.6220], [.780, 1.6150], [.755, 1.6050], [.730, 1.5920], [.706, 1.5755], [.680, 1.5540], [.652, 1.5270], [.624, 1.4995], [.600, 1.4745], [.586, 1.4600]];
const naY = (Q, y) => lerp(Q.map(p => -p[0]), sl(Q, 1), -y), lem = z => .944 + .006 * okr(z);
const zw = y => lerp([.858, .864, .872, .885, .905, .925, .944], [.140, .158, .171, .181, .1858, .1865, .1865], y); // boční hrana otvoru pro přístroje
function lic(z, y) { // x na líci desky; za přístroji a kolem sloupku řízení ustupuje dopředu
  const k = okr(z), x = naY(LICS, y) * (1 - k) + naY(LICK, y) * k, d = Math.abs(z - BUD.z); if (z < 0) return x;
  const h = y > .858 ? 1 - sst(zw(y) - .014, zw(y) - .003, d) : 0, v = (1 - sst(.076, .098, d)) * sst(.655, .690, y);
  return x - (x - 1.462) * h * sst(.856, .866, y) - (x - 1.480) * v * (1 - h) * .8;
}
const norm = (z, y) => { const f = (lic(z, y + .002) - lic(z, y - .002)) / .004, d = Math.hypot(1, f); return [1 / d, -f / d]; };
const naLic = (K, Y, a, b, o, m, n = 10) => K.a(loft(rada(0, 1, n + 2).map((_, i) => { const q = i === 0 ? 0 : i === n + 2 ? 1 : i === 1 ? .004 : i === n + 1 ? .996 : (i - 1) / n; return Y.map((y, j) => { const z = a(y) + (b(y) - a(y)) * q, k = i === 0 || i === n + 2 || j === 0 || j === Y.length - 1 ? -.0012 : o, N = norm(z, y); return [lic(z, y) + N[0] * k, y + N[1] * k, z]; }); }), { open: 1, crease: .7 }), m); // víko ležící na líci: a, b = krajní z podle výšky
const zb = y => lerp([.600, .644, .656, .700, .750, .800, .860, .8995, .9000], [.146, .160, .172, .184, .188, .190, .193, .195, .195], y); // kde končí střední část a začíná líc desky
const dolHr = [[1.4480, .5805], [1.4000, .5860], [1.3300, .5980]];
function* deska(K) {
  K.p('palubni-deska'); const Z0 = DESKA.z, Zs = rada(-Z0, Z0, 58); for (const e of [1, -1]) for (const d of [-.020, -.008, -.002, 0, .002, .005, .009, .014, .021, .029, .039, .052, .068]) Zs.push(BUD.z + e * (ZW - d));
  const Zu = [...new Set(Zs.map(v => +v.toFixed(5)))].filter(v => Math.abs(v) <= Z0 + 1e-6).sort((a, b) => a - b), t0 = [0, .18, .34, .49, .62, .73, .82, .89, .945, 1];
  const rez = z => { const a = Math.abs(z), xf = lerp(...DESKA.predek, a), k = okr(z), yf = lerp([0, .40, .69], [1.000, .996, .984], a), d = Math.abs(z - BUD.z), st = d < ZW, xr = st ? 1.531 + .062 * (1 - (d / ZW) ** 2.6) + .015 * k * (d / ZW) ** 6 : 1.531 + .015 * k, yr = st ? lerp(...STR, d) + .006 * k * (d / ZW) ** 6 : lem(z), x0 = Math.max(1.300, xf + .014), dol = .010 * sst(.58, .69, a), s0 = lem(z) - .944;
    const Q = [[xf + .003, yf - .030], [xf, yf - .007], [xf + .0045, yf], [(xf + x0) / 2, yf + (vrs(x0) - yf) * .72 - dol * .4]]; for (const t of t0) { const x = x0 + (xr - x0) * t, y = vrs(x - .015 * k * sst(1.42, 1.54, x)) + s0 * sst(1.40, 1.54, x); Q.push([x, y + (st ? (yr - lem(z)) * sst(0, .92, t) : 0) - dol * (1 - t)]); }
    Q.push([xr + .0004, yr - .0040], [xr - .0030, yr - .0080], [xr - .0120, yr - .0095]); return Q.map(([x, y]) => [x, y, z]); };
  K.a(loft(Zu.map(rez), { open: 1, crease: .9 }), T); yield;
  // líc desky vlevo a vpravo od střední části
  const Yl = [1, .934, .926, .918, .910, .902, .892, .882, .874, .866, .860, .854, .845, .832, .819, .806, .793, .780, .767, .755, .742, .730, .718, .706, .693, .680, .666, .652, .638, .624, .612, .600, .592, .586], qq = (s) => s > 0 ? [0, .02, .05, .08, .11, .135, .15, .16, .17, .18, .19, .205, .23, .26, .30, .35, .40, .45, .50, .54, .575, .60, .612, .622, .632, .642, .652, .665, .69, .72, .76, .82, .88, .94, 1] : rada(0, 1, 16);
  for (const s of [1, -1]) K.a(loft(qq(s).map(q => [...Yl.map(y0 => { const y = y0 === 1 ? .944 : y0, a = zb(y), z = s * (a + (Z0 - a) * q), Y = y0 === 1 ? lem(z) - .0060 : y; return [lic(z, Y) - (y0 === 1 ? .006 : 0), Y, z]; }), ...dolHr.map(([x, y]) => [x, y, s * (.146 + (Z0 - .146) * q)])]), { open: 1, crease: .9 }), T); yield;
  // střední část: čelo a zaoblené boky, které přecházejí do líce
  K.a(loft(STRED.map(([y, x, w]) => { const b = zb(y), R = [0, .5, .9].map(t => [x, y, w * t]).concat([[x - .0006, y, w - .004], [x - .0040, y, w + .0010]]); for (const t of [.12, .26, .42, .58, .74, .88, 1]) { const z = w + (b - w) * t, xd = lic(-z, y); R.push([x - .004 - (x - .004 - xd) * sst(-.05, 1, t), y, z]); } return [...R.slice(1).map(([a, c, z]) => [a, c, -z]).reverse(), ...R]; }), { open: 1, crease: .75 }), T);
  K.a(loft([[1.6530, .6440, .1000], [1.600, .6440, .1000], [1.540, .6440, .100]].map(([x, y, w]) => [[x, y, -w], [x, y, 0], [x, y, w]]), { open: 1 }), P); // spodek střední části nad odkládacím prostorem
  for (const s of [1, -1]) K.a(loft([.6440, .630, .615, .600].map(y => { const a = lerp([.60, .644], [.128, .1015], y), b = zb(y) + .004, xd = lic(-b, y); return [[1.6530, y, a], [1.6200, y, a + .010], [1.560, y, (a + b) / 2 + .008], [xd - .002, y, b]].map(([x, v, z]) => [x, v, z * s]); }), { open: 1, crease: .8 }), P);
  yield;
  // trychtýř kolem přístrojů: od hrany stříšky k jejich obrysu
  const HR = [[0, 1.041], [.03, 1.0405], [.065, 1.036], [.10, 1.024], [.13, 1.006], [.150, .989], [.165, .972], [.176, .957], [.1835, .9465], [.1865, .925], [.1858, .905], [.181, .885], [.171, .872], [.150, .8615], [.10, .858], [.05, .857], [0, .857]];
  const uzel = HR.map(([d, y], i) => [i < 9 ? 1.531 + .062 * (1 - (d / ZW) ** 2.6) : naY(LICS, y) * .75 + naY(LICK, y) * .25 + (i > 12 ? .004 : 0), y, d]), cele = Q => [...Q, ...Q.slice(1, -1).reverse().map(([a, b, c]) => [a, b, -c])], up = n => [BUD.x - Math.sin(BUD.a) * n, BUD.y + Math.cos(BUD.a) * n];
  const vn = PRIS.map(([d, n]) => [...up(n), d]), stred = [1.56, .925, 0], smrsti = (Q, k, dx) => Q.map(([x, y, z]) => [x + dx, y + (stred[1] - y) * k, z * (1 - k)]), mezi = (t, dx) => uzel.map((u, i) => [u[0] + (vn[i][0] - u[0]) * t + dx, u[1] + (vn[i][1] - u[1]) * t, u[2] + (vn[i][2] - u[2]) * t]);
  K.in(0, 0, BUD.z, 0, 0, 0, () => K.a(loft([smrsti(uzel, 0, -.0035), smrsti(uzel, .004, .0008), smrsti(uzel, .020, .0022), smrsti(uzel, .045, .0004), smrsti(uzel, .070, -.0060), mezi(.55, -.006), mezi(.86, -.004), mezi(1, .0030), mezi(1.02, -.004)].map(cele), { cap: false, crease: .9 }), P));
  // odmrazování čelního skla, snímač slunce, výdechy na boční skla
  const xs = z => lerp([0, .20, .35, .494], [1.264, 1.270, 1.288, 1.313], Math.abs(z)), ys = (x, z) => { const xf = lerp(...DESKA.predek, Math.abs(z)), yf = lerp([0, .40, .69], [1.000, .996, .984], Math.abs(z)), x0 = Math.max(1.3, xf + .014), xm = (xf + x0) / 2, ym = yf + (vrs(x0) - yf) * .72; return x < xm ? lerp([xf + .0045, xm], [yf, ym], x) : lerp([xm, x0], [ym, vrs(x0)], x); };
  K.a(loft(rada(-.498, .498, 40).map(z => { const w = .0095 * (1 - (Math.abs(z) / .4985) ** 14) + .0004, x = xs(z); return [[x - w, ys(x - w, z) + .0007, z], [x + w, ys(x + w, z) + .0007, z]]; }), { open: 1 }), 'pit'); for (let i = 0; i < 66; i++) { const z = -.486 + .972 * i / 65, x = xs(z); if (Math.abs(z) > .024) K.a(box(.0165, .0014, .0030, 0), P, x, ys(x, z) + .0010, z, 0, 0, .08); }
  K.a(ext('xz', zrc([[-.020, .021], [.014, .024], [.020, .016]]), -.002, .0050, { r: .005, b: .0015 }), VV, 1.262, ys(1.262, 0), 0, 0, 0, .06); K.a(lat([[0, .0065], [.007, .0060], [.0115, .0036], [.0125, 0]], 'y', 20), KN, 1.262, ys(1.262, 0) + .0045, 0);
  for (const s of [1, -1]) K.in(1.4720, .9870, s * .6260, 0, s * .22, -.23, () => { K.a(ext('xz', [[-.017, -.044], [.021, -.040], [.017, .044], [-.013, .044]], -.004, .0026, { r: .007, b: .0010 }), VV); K.a(ext('xz', [[-.012, -.038], [.016, -.035], [.012, .038], [-.009, .038]], .0010, .0030, { r: .005, b: 0 }), 'pit'); for (let i = 0; i < 7; i++) K.a(box(.024, .0022, .0030, 0), KN, .002, .0034, -.030 + i * .0100, 0, .5, 0); });
  // boky desky a ozdobný zlom pod výdechy
  for (const s of [1, -1]) { const O = [...rez(s * Z0).slice(1, -2).map(p => [p[0], p[1]]), ...Yl.slice(1).map(y => [lic(s * Z0, y), y]), ...dolHr]; K.a(ext('xy', O.map(([x, y]) => [1.47 + (x - 1.47) * .985, .78 + (y - .78) * .985]), s * (Z0 - .004), s * (Z0 + .0045), { r: .004, b: .002, cs: 2 }), P); K.a(ext('xy', [[1.440, .650], [1.545, .700], [1.572, .800], [1.560, .895], [1.440, .930], [1.390, .840]], s * (Z0 + .0040), s * (Z0 + .0062), { r: .030, b: .0008 }), S); }
}
// obrys přístrojů v jejich rovině: [vzdálenost od středu, výška nad středem]; body jdou po řadě proti hraně trychtýře
const PRIS = [[0, .0670], [.028, .0670], [.046, .0637], [.075, .0628], [.100, .0605], [.120, .0535], [.136, .0415], [.146, .0270], [.1505, .0120], [.1515, -.0040], [.149, -.0200], [.140, -.0370], [.124, -.0510], [.104, -.0585], [.070, -.0600], [.035, -.0600], [0, -.0600]];

// ================= výdechy (S80-10009, S80-10006) =================
const RV = { x: 1.5585, y: .9250, a: .8957 }, RB = { x: 1.5775, y: .9305, z: .6075, a: 1.0160 }; // rovina středních a bočních výdechů
function vydechy(K) {
  const lam = (n, x0, d, za, zc, m = VV) => { for (let i = 0; i < n; i++) { const x = x0 + i * d, a = za(x), b = zc(x); K.a(box(.0118, .0017, b - a, 0), m, x, -.0046, (a + b) / 2, 0, 0, .62); K.a(box(.0016, .0022, b - a, 0), m, x - .0050, -.0006, (a + b) / 2); } };
  const jazy = (x, z) => { K.a(ext('xz', [[x - .0052, z - .021], [x + .0052, z - .021], [x + .0052, z + .021], [x - .0052, z + .021]], -.001, .0050, { r: .0035, b: .0014 }), L); K.a(box(.0016, .0008, .030, 0), SED, x, .0052, z); };
  const kolec = (x, z, sk = 0) => { K.a(box(.0350, .0008, .0112, 0), 'pit', x, .0036, z); K.a(cyl(.0190, .0086, 'z', .0190, 26), KN, x, -.0120, z); for (let i = 0; i < 5; i++) K.a(box(.0010, .0008, .0050 - i * .0006, 0), 'popis', x - .0100 + i * .0044, .0072 - (i - 2) ** 2 * .0004, z); K.a(ext('xz', [[x + .0118, z - .0024], [x + .0118, z + .0024], [x + .0150, z]], .0044, .0050, { r: .0002, b: 0 }), 'popis'); };
  K.p('vetraci-otvory'); plocha(K, RV.x, RV.y, 0, RV.a, () => {
    const okraj = x => .1865 - (x + .0352) * .6108, OT = zrc([[-.0338, .1835, .004], [.0300, .1455, .020]]);
    K.a(ext('xz', zrc([[-.0400, .1965], [.0366, .1965]]), -.0100, .0004, { r: .002, b: .0004, holes: [[OT, .006]] }), T); K.a(ext('xz', OT, -.0420, -.0320, { r: .01, b: 0 }), 'black2'); K.a(loft([0, -.0340].map(y => [...zrc([[-.0338, .1835], [.0230, .1500], [.0300, .1400]]), [-.0338, .1835]].map(([a, b]) => [a, y, b])), { open: 1, crease: .5 }), KN);
    for (const e of [1, -1]) K.in(0, 0, 0, 0, 0, 0, () => { lam(5, -.0262, .0126, () => .0360, x => okraj(x) - .0070); for (let i = 0; i < 5; i++) K.a(box(.058, .012, .0014, 0), KN, -.002, -.0170, .052 + i * .0235); jazy(-.0060, .0900); }, [1, 1, e]);
    pasek(K, [[-.0350, .1862], [-.0180, .1758], [.0060, .1610], [.0200, .1518], [.0290, .1420], [.0322, .1260], [.0326, .0600], [.0326, 0], [.0326, -.0600], [.0322, -.1260], [.0290, -.1420], [.0200, -.1518], [.0060, -.1610], [-.0180, -.1758], [-.0350, -.1862]], u => .0014 + .0012 * Math.min(1, 14 * Math.min(u, 1 - u)), .0034, 'chromeD', 0, 74); // chromová lišta po stranách a dole
    K.a(ext('xz', [[-.0368, -.0350], [.0335, -.0350], [.0335, .0350], [-.0368, .0350]], -.0100, .0030, { r: .002, b: .0012 }), SED); for (const e of [1, -1]) kolec(-.0015, e * .0245);
    K.p('spinace-stred'); K.a(ext('xz', [[-.0165, -.0122], [.0135, -.0122], [.0135, .0122], [-.0165, .0122]], .0010, .0056, { r: .0025, b: .0014 }), KS); K.a(ext('xz', [[-.0088, 0], [.0052, -.0082], [.0052, .0082]], .0054, .0061, { r: .001, b: 0, holes: [[[[-.0050, 0], [.0033, -.0049], [.0033, .0049]], 0]] }), 'red'); K.a(ext('xz', [[-.0028, 0], [.0020, -.0028], [.0020, .0028]], .0054, .0060, { r: .0002, b: 0 }), 'red');
  });
  for (const s of [1, -1]) K.in(0, 0, 0, 0, 0, 0, () => { K.p('vetraci-otvory'); plocha(K, RB.x, RB.y, RB.z, RB.a, () => { // boční výdech, u dveří kolečko
    const OT = [[-.0330, .0740, .006], [-.0330, -.0720, .006], [.0290, -.0440, .020], [.0300, .0760, .006]];
    K.a(ext('xz', [[-.0380, .0805], [-.0380, -.0850], [.0360, -.0850], [.0360, .0805]], -.0100, .0010, { r: .004, b: .0005, holes: [[OT, .006]] }), T); K.a(ext('xz', OT, -.0420, -.0320, { r: .01, b: 0 }), 'black2'); K.a(loft([0, -.0340].map(y => [...OT, OT[0]].map(([a, b]) => [a, y, b])), { open: 1, crease: .5 }), KN);
    lam(4, -.0236, .0138, x => -.0672 + (x + .033) * .45, () => .0530); for (let i = 0; i < 4; i++) K.a(box(.056, .012, .0014, 0), KN, -.002, -.0170, -.036 + i * .022); jazy(-.0040, .0060); K.a(box(.0610, .0120, .0190, .002), KN, -.0018, -.0040, .0645); kolec(-.0020, .0645);
    pasek(K, [[-.0345, .0760], [.0100, .0776], [.0270, .0772], [.0322, .0700], [.0324, .0300], [.0322, -.0300], [.0290, -.0460], [.0180, -.0540], [-.0060, -.0640], [-.0345, -.0755]], u => .0014 + .0010 * Math.min(1, 14 * Math.min(u, 1 - u)), .0036, 'chromeD', .0008, 56);
  }); }, [1, 1, s]);
}
// ================= spínač světel, odkládací schránky =================
function ovladace(K) {
  K.p('spinac-svetel'); plocha(K, lic(.619, .840) + .0006, .8400, .6190, .03, () => {
    K.a(lat([[.0345, -.004], [.0345, .0016], [.0330, .0030], [.0316, .0022]], 'y', 48), T); K.a(lat([[.0318, .0004], [.0312, .0052], [.0296, .0062], [0, .0062]], 'y', 48), KN);
    K.a(ext('xz', [[-.0215, -.0062, .005], [.0215, -.0062, .005], [.0215, .0062, .005], [-.0215, .0062, .005]], .0050, .0210, { r: .005, b: .0030 }), KN); K.a(box(.0120, .0006, .0013, 0), 'popis', -.0125, .0212, 0); // otočná páčka
    for (let i = 0; i < 6; i++) { const a = -.95 + i * .52; K.a(box(i === 1 ? .0040 : .0028, .0005, i % 2 ? .0040 : .0026, 0), 'popis', -Math.cos(a) * .0246, .0063, -Math.sin(a) * .0246, 0, a, 0); } K.a(box(.0040, .0005, .0040, 0), 'popis', .0250, .0063, 0);
  });
  plocha(K, lic(.548, .842) + .0002, .8420, .5480, .03, () => { K.a(ext('xz', [[-.0095, -.0200], [.0095, -.0200], [.0095, .0200], [-.0095, .0200]], -.002, .0022, { r: .003, b: .0008 }), KN); for (const e of [1, -1]) { K.a(box(.0140, .0008, .0100, 0), 'pit', 0, .0024, e * .0095); K.a(cyl(.0085, .0080, 'z', .0085, 20), KS, 0, -.0032, e * .0095); K.a(box(.0010, .0005, .0040, 0), 'popis', 0, .0054, e * .0095); } }); // jas přístrojů a sklon světlometů
  // odkládací schránka řidiče: za jejím víkem jsou pojistky
  const vic = (Y, a, b, m, n) => { naLic(K, [Y[0] + .0028, ...Y.slice(1, -1), Y.at(-1) - .0028], y => a(y) - Math.sign(b(y) - a(y)) * .0028, y => b(y) + Math.sign(b(y) - a(y)) * .0028, .0008, 'pit', n); naLic(K, Y, a, b, .0036, m, n); };
  K.p('viko-pojistek'); vic([.768, .7665, .752, .735, .718, .706, .693, .680, .666, .652, .6385, .637], () => .446, y => lerp([.637, .660, .74, .768], [.606, .628, .640, .642], y), T, 10);
  plocha(K, lic(.545, .748) + .0030, .7480, .5450, -.40, () => { K.a(ext('xz', [[-.0110, -.0440, .010], [.0120, -.0440, .010], [.0120, .0440, .010], [-.0110, .0440, .010]], -.0010, .0014, { r: .01, b: .0006 }), 'pit'); K.a(ext('xz', [[-.0145, -.0480], [-.0060, -.0480], [-.0060, .0480], [-.0145, .0480]], .0004, .0046, { r: .004, b: .0014 }), T); });
  K.p('palubni-deska'); K.a(ext('xy', [[1.415, .580], [1.445, .580], [1.445, .5930], [1.415, .5930]], .500, .546, { r: .003, b: .001 }), P); K.a(ext('xz', [[1.419, .5045], [1.441, .5065], [1.441, .5395], [1.419, .5415]], .5785, .5802, { r: .003, b: 0 }), 'pit'); // diagnostická zásuvka
  // odkládací schránka spolujezdce, okraj podle fotky středu desky
  K.p('odkladaci-schranka'); const lev = y => -lerp([.5890, .620, .655, .690, .720, .745, .770, .790, .806, .815, .821, .824], [.1720, .180, .190, .201, .212, .2225, .234, .2455, .262, .279, .300, .324], y);
  vic([.8235, .8220, .8180, .812, .804, .793, .780, .767, .755, .742, .730, .718, .706, .693, .680, .666, .652, .638, .624, .612, .601, .5900, .5890], lev, y => -lerp([.5890, .610, .640, .79, .815, .8235], [.610, .632, .638, .638, .630, .612], y), S, 16);
  plocha(K, lic(-.300, .782) + .0034, .7820, -.3000, .02, () => { K.a(ext('xz', [[-.0200, -.0700, .013], [.0200, -.0700, .013], [.0200, .0600, .010], [-.0200, .0600, .016]], -.0020, .0012, { r: .012, b: .0008 }), 'pit'); K.a(ext('xz', [[-.0188, -.0020, .003], [.0188, -.0020, .003], [.0188, .0588, .009], [-.0188, .0588, .015]], .0000, .0056, { r: .01, b: .0020 }), S); for (const e of [1, -1]) pasek(K, [[e * .0206, .055], [e * .0206, -.010], [e * .0200, -.0610]], .0012, .0018, S, .0008, 10); });
}

// ================= přístroje =================
const CISLA = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcfgd' };
const SEG = { a: [0, 1, 1, 1], b: [1, 1, 1, .5], c: [1, .5, 1, 0], d: [0, 0, 1, 0], e: [0, 0, 0, .5], f: [0, .5, 0, 1], g: [0, .5, 1, .5] };
function cislo(K, t, u, v, h, m = 'popis', y = .0012) { // u doprava, v nahoru v rovině budíku; místně x dolů, z doleva
  const w = h * .52, l = t.length * w * 1.45 - w * .45; [...t].forEach((c, i) => { const u0 = u - l / 2 + i * w * 1.45; for (const q of CISLA[c]) { const [a, b, d, e] = SEG[q], lx = Math.abs(d - a) * w + h * .13, ly = Math.abs(e - b) * h + h * .13; K.a(box(ly, .0004, lx, 0), m, -(v - h / 2 + (b + e) / 2 * h), y, -(u0 + (a + d) / 2 * w)); } });
}
function pristroje(K, m = {}) { // dva budíky v tenkém kroužku, dole v nich teplota chladicí kapaliny a palivo, mezi nimi displej
  K.p('pristroje'); plocha(K, BUD.x, BUD.y, BUD.z, BUD.a, () => {
    const Z = .0905, R = .0512, U = Math.PI / 180;
    K.a(ext('xz', zrc(PRIS.map(([d, n]) => [-n, d * .998])), -.012, -.0004, { r: .001, b: .0006, cs: 2 }), 'pristrC');
    const ruka = (r0, r1, a, w, y, mt) => { const s = Math.sin(a), k = Math.cos(a); K.a(loft([[r0, w], [r0 + (r1 - r0) * .6, w * .8], [r1, w * .35]].map(([r, q]) => [[-k * r + s * q, y, -s * r - k * q], [-k * r + s * q, y + .0007, -s * r - k * q], [-k * r - s * q, y + .0007, -s * r + k * q], [-k * r - s * q, y, -s * r + k * q]]), { crease: .5 }), mt); }; // ručička; 0 = nahoru, po směru hodin
    const bud = (z, uhl, cis, del, cerv, h) => K.in(0, 0, z, 0, 0, 0, () => { // uhl = úhly popsaných hodnot, del = dílků mezi nimi, cerv = od kterého čísla je pole červené
      K.a(cyl(R, .0010, 'y', R, 52), 'pit', 0, .0002, 0); K.a(lat([[R + .0044, .0000], [R + .0038, .0030], [R + .0022, .0038], [R + .0006, .0030], [R - .0002, .0006]], 'y', 72), 'silver');
      uhl.forEach((a, i) => { const s = Math.sin(a * U), k = Math.cos(a * U); if (cis[i]) cislo(K, cis[i], s * R * .870, k * R * .870, h, i > cerv ? 'popisC' : 'popis'); if (i < uhl.length - 1) for (let j = 0; j <= (i === uhl.length - 2 ? del : del - 1); j++) { const f = (a + (uhl[i + 1] - a) * j / del) * U, v = j % del === 0, l = R * (v ? .125 : j * 2 === del ? .10 : .07), r = R * .735 - l / 2; K.a(box(l, .0004, v ? .0012 : .0007, 0), i + j / del > cerv ? 'popisC' : 'popis', -Math.cos(f) * r, .0010, -Math.sin(f) * r, 0, f, 0); } });
      ruka(-.0080, R * .80, uhl[0] * U, .0013, .0036, 'popis'); K.a(lat([[0, .0064], [.0058, .0060], [.0070, .0010]], 'y', 26), 'steelDark');
    });
    const maly = (z, a, cl, cp) => K.in(.0302, 0, z, 0, 0, 0, () => { for (let i = 0; i <= 8; i++) { const b = (-88 + i * 22) * U, l = i % 4 ? .0018 : .0030, r = .0172 - l / 2; K.a(box(l, .0004, i % 4 ? .0006 : .0010, 0), i < cl || i > 8 - cp ? 'popisC' : 'popis', -Math.cos(b) * r, .0011, -Math.sin(b) * r, 0, b, 0); } ruka(-.0030, .0145, a * U, .0009, .0030, 'popis'); K.a(lat([[0, .0052], [.0036, .0048], [.0044, .0010]], 'y', 18), 'steelDark'); });
    const nafta = !m.ben, ot = nafta ? 7 : 9; bud(Z, Array.from({ length: ot }, (_, i) => -130 + 260 * i / (ot - 1)), Array.from({ length: ot }, (_, i) => String(i * 10)), 10, nafta ? 4.79 : 6.29, .0062); maly(Z, -88, 0, 2); // otáčkoměr: benzin do 80, nafta do 60
    bud(-Z, [...Array.from({ length: 11 }, (_, i) => -130 + 21.7 * i), 111, 134], ['0', '20', '40', '60', '80', '100', '120', '140', '160', '180', '200', '230', '260'], 4, 20, .0056); maly(-Z, 20, 2, 0);
    for (const [z, u, v, b] of [[Z, 0, .0215, .0180], [-Z, 0, .0215, .0100]]) K.a(box(.0024, .0004, b, 0), 'popis', -v, .0010, z - u); K.a(box(.0036, .0004, .0050, 0), 'popisC', -.0100, .0010, Z); for (const [u, v, q] of [[-.0220, -.0040, 'popisC'], [-.0060, .0180, 'amber'], [.0060, .0180, 'amber']]) K.a(box(.0036, .0004, .0050, 0), q, -v + .0015, .0011, Z - u); K.a(box(.0036, .0004, .0050, 0), 'green', -.0060, .0011, -Z - .0110);
    // displej mezi budíky v šikmém rámečku
    K.a(ext('xz', zrc([[-.0530, .0385, .004], [.0240, .0300, .004]]), -.002, .0030, { r: .004, b: .0012, holes: [[zrc([[-.0480, .0262], [.0200, .0262]]), .002]] }), P); K.a(box(.0690, .0006, .0530, 0), 'black2', -.0140, .0006, 0); K.a(ext('xz', zrc([[-.0472, .0254], [.0192, .0254]]), .0008, .0012, { r: .001, b: 0, holes: [[zrc([[-.0465, .0247], [.0185, .0247]]), .001]] }), 'popis'); K.a(box(.0005, .0004, .0494, 0), 'popis', .0040, .0011, 0);
    const auto = SPL([[-.0380, 0], [-.0372, .0055], [-.0320, .0074], [-.0200, .0076], [-.0090, .0072], [-.0062, .0050], [-.0055, 0]], 14); for (const e of [1, -1]) pasek(K, auto.map(([a, b]) => [a, b * e]), .0004, .0004, 'popis', .0009, 16); for (const [x, b] of [[-.0300, .0050], [-.0255, .0056], [-.0130, .0054], [-.0100, .0046]]) K.a(box(.0005, .0003, b * 2, 0), 'popis', x, .0011, 0);
    cislo(K, '16', -.0170, .0000 - .0120, .0052); cislo(K, '13', .0170, -.0120, .0052); for (const e of [1, -1]) { K.a(box(.0018, .0004, .0070, 0), 'popis', .0068, .0011, e * .0175); K.a(ext('xz', [[0, -.0046], [-.0036, 0], [-.0016, 0], [-.0016, .0042], [.0016, .0042], [.0016, 0], [.0036, 0]].map(([a, b]) => [a - .0530, -b * e + e * .0460]), .0000, .0004, { r: .0003, b: 0 }), 'lcdA'); }
    K.a(ext('xz', zrc([[.0300, .0350], [.0420, .0390]]), -.002, .0014, { r: .002, b: .0006 }), P); K.a(box(.0040, .0004, .0062, 0), 'popisC', .0360, .0018, .0100);
  });
}

// ================= střední část: rádio Swing, ovládání topení =================
function stredni(K) {
  plocha(K, RADIO.x, RADIO.y, 0, RADIO.a, () => { // místně x od horní hrany dolů
    K.p('radio'); K.a(box(.150, .150, .185, .004), 'steelDark', .0760, -.0860, 0);
    const ob = (d, x0 = .0030, x1 = .1005) => zrc([[x0 + d, .1455 - .088 * x0 - d, .012 - d * .5], [x1 - d, .1455 - .185 * x1 - d, .012 - d * .5]]);
    K.a(ext('xz', ob(0), -.002, .0046, { r: .01, b: .0016, holes: [[ob(.0034), .010]] }), L); K.a(ext('xz', ob(.0030), -.002, .0032, { r: .01, b: .0010 }), KN); // rámeček a čelo horní části
    const tl = (x, z, a, b, m = KS, y = .0036) => K.a(box(a, .0028, b, .0009), m, x, y, z), nap = (x, z, b, y = .0052, a = .0016) => K.a(box(a, .0004, b, 0), 'popis', x, y, z);
    for (let i = 0; i < 5; i++) K.a(box(.0028, .0004, .0020, 0), 'popis', .0105, .0035, .0066 - i * .0033); // značka Swing
    K.a(ext('xz', [[.0180, -.0720], [.0640, -.0720], [.0640, .0720], [.0180, .0720]], .0022, .0040, { r: .003, b: .0006 }), LK); K.a(ext('xz', [[.0205, -.0690], [.0615, -.0690], [.0615, .0690], [.0205, .0690]], .0030, .0044, { r: .002, b: .0002 }), 'lcd');
    for (const [x, z, b] of [[.0265, .0000, .010], [.0265, -.0560, .012], [.0345, 0, .012], [.0420, 0, .058]]) K.a(box(.0030, .0003, b, 0), 'popis', x, .0046, z); K.a(box(.0005, .0003, .1340, 0), 'popis', .0490, .0046, 0); for (let i = 0; i < 5; i++) K.a(box(.0028, .0003, [.013, .016, .019, .020, .017][i], 0), 'popis', .0550, .0046, .0540 - i * .0270); // stanice
    for (const e of [1, -1]) for (let i = 0; i < 3; i++) { const x = .0235 + i * .0148, z = e * (.1015 - i * .0020); tl(x, z, .0130, .0400); nap(x, z, .0150); }
    for (let i = 0; i < 5; i++) { tl(.0705, .0540 - i * .0270, .0060, .0235); K.a(box(.0010, .0004, .0090, 0), 'popis', .0705, .0052, .0540 - i * .0270); }
    K.a(box(.0042, .0010, .1500, 0), 'pit', .0850, .0036, 0); K.a(box(.0010, .0014, .1900, 0), KS, .0800, .0036, 0); for (const z of [.1010, .0850]) { tl(.0850, z, .0070, .0140); nap(.0850, z, .0026, .0052, .0026); } tl(.0850, -.0940, .0070, .0270); nap(.0850, -.0940, .0034, .0052, .0022); // CD, vysunutí
    // dolní část s knoflíky a čtečkou karet
    K.a(ext('xz', zrc([[.1015, .1255], [.1425, .1195, .010]]), -.004, .0030, { r: .003, b: .0016 }), T); for (const e of [1, -1]) K.in(.1245, .0024, e * .0980, 0, 0, 0, () => { K.a(lat([[.0205, -.0010], [.0195, .0012], [.0180, .0004], [.0165, -.0006]], 'y', 36), P); K.a(lat([[.0150, 0], [.0140, .0010], [.0132, .0100]], 'y', 36), KN); K.a(lat([[.0132, .0096], [.0128, .0118], [.0118, .0126], [.0108, .0122]], 'y', 36), 'chrome'); K.a(lat([[.0110, .0120], [.0094, .0130], [0, .0132]], 'y', 32), KS); if (e > 0) K.a(tor(.0036, .0005, 'y', 14, 4.6), 'popis', 0, .0134, 0); });
    K.a(ext('xz', [[.1185, -.0640], [.1300, -.0640], [.1300, .0640], [.1185, .0640]], .0024, .0040, { r: .002, b: .0005 }), KS); K.a(box(.0022, .0006, .0300, 0), 'pit', .1240, .0044, 0); K.a(box(.0040, .0004, .0110, 0), 'popis', .1204, .0043, 0);
  });
  plocha(K, KLIMA.x, KLIMA.y, 0, KLIMA.a, () => { // tři otočné ovladače, nahoře tlačítka
    K.p('ovladani-topeni'); K.a(box(.080, .050, .190, .004), 'black', .0420, -.0300, 0); K.a(ext('xz', zrc([[.0020, .1120, .002], [.0860, .1010, .006]]), -.004, .0010, { r: .003, b: .0008 }), T); K.a(ext('xz', zrc([[.0045, .1030, .003], [.0235, .0985, .006]]), 0, .0024, { r: .003, b: .0010 }), LK);
    for (let i = 0; i < 6; i++) { const z = .0735 - i * .0294; K.a(box(.0140, .0034, .0284, .0010), KS, .0135, .0022, z); if (i > 0 && i < 5) K.a(box(.0030, .0004, [0, .0080, .0070, .0090, .0070][i], 0), 'popis', .0125, .0041, z); }
    for (const [z, u, n] of [[.0715, -.9, 9], [0, -1.9, 7], [-.0715, 0, 6]]) K.in(.0520, 0, z, 0, 0, 0, () => {
      K.a(lat([[.0240, .0008], [.0232, .0026], [.0222, .0014]], 'y', 44), P); K.a(lat([[.0204, .0010], [.0200, .0148], [.0194, .0160]], 'y', 44), KN); for (let i = 0; i < 36; i++) { const a = i / 36 * PI * 2; K.a(box(.0010, .0110, .0014, 0), KS, Math.cos(a) * .0203, .0075, Math.sin(a) * .0203, 0, -a, 0); }
      K.a(lat([[.0201, .0144], [.0199, .0168], [.0188, .0180], [.0172, .0176], [.0168, .0160]], 'y', 48), 'chrome'); K.a(lat([[.0170, .0158], [.0163, .0170], [0, .0172]], 'y', 40), KN); K.a(box(.0050, .0014, .0030, 0), 'chrome', -Math.cos(u) * .0186, .0176, -Math.sin(u) * .0186, 0, u, 0);
      if (n === 9) for (const [a, q] of [[-2.2, 'blue'], [2.2, 'popisC']]) K.a(box(.0018, .0004, .0046, 0), q, -Math.cos(a) * .0128, .0174, -Math.sin(a) * .0128, 0, a, 0); if (n === 9) K.a(tor(.0128, .0004, 'y', 30, 3.6), 'popis', 0, .0173, 0, 0, 1.34 + PI, 0);
      if (n === 7) for (let i = 0; i < 7; i++) { const a = -2.0 + i * .667; cislo(K, String(i), Math.sin(a) * .0118, Math.cos(a) * .0118, .0036, 'popis', .0174); } if (n === 6) for (let i = 0; i < 6; i++) { const a = i * PI / 3; K.a(box(.0030, .0004, .0036, 0), 'popis', -Math.cos(a) * .0112, .0174, -Math.sin(a) * .0112, 0, a, 0); }
    });
  });
}

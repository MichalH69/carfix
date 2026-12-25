// Převodovky Octavie II: pětistupňová 0AF (1.4 a 1.6), pětistupňová 0A4 (1.9 TDI) a šestistupňová 02Q (2.0 TDI).
// Příruby a šrouby k motoru: S34-0280 (1.4), S34-0442 (1.6), S34-0892 (1.9 TDI), S34-0878 (2.0 TDI). Délky, dělicí roviny a rozteče hřídelů: řezy S34-0777, S34-0815 a S34-0853.
// Tvar skříní, víka, řazení a patky: S34-0412, S34-0413, S34-0590, S34-0665, S34-0793 až S34-0795 (0AF); S00-0221, S00-0224, S30-0071, S34-0310, S34-0504, N34-1803 (0A4); S00-0245, S34-0844, S34-0853, S34-0855, S34-0869, S34-0870, N34-10038 (02Q).
import { box as kvadr, cyl, lat, sph, tube as tube0, ext as profil, loft, ring, starter, ohni, THREE, V } from './stavba.js';

// kvádry do 4,5 cm mají zaoblenou hranu z jednoho dílku místo dvou, šetří to trojúhelníky (používají je i motory a prostor)
export const box = (a, b, c, r = .004, s = 2) => kvadr(a, b, c, r, Math.max(a, b, c) < .045 ? 1 : s);
// velké rovné plochy vytažených profilů (kryty, víka) bez pruhů od zaoblené hrany: body v rovině čela dostanou přesnou kolmici
export const rovne = (g, p, a, b) => { const k = p === 'zy' ? 0 : p === 'xz' ? 1 : 2, P = g.attributes.position.array, N = g.attributes.normal.array, lo = Math.min(a, b), hi = Math.max(a, b); for (let i = 0; i < P.length; i += 3) { const v = P[i + k], s = Math.abs(v - hi) < 2e-6 ? 1 : Math.abs(v - lo) < 2e-6 ? -1 : 0; if (s && N[i + k] * s > .7) for (let j = 0; j < 3; j++) N[i + j] = j === k ? s : 0; } return g; };
// vlnitá hadice nebo prachovka: na každou vlnku jen dva prstence (používají ji i motory)
// uzavření konců trubek a hadic, aby bylo z obou stran vidět plné čelo, ne dutý vnitřek
export const zaslep = g => { const o = g.parameters; if (!o || !o.path || o.closed || !g.index) return g; const ns = o.tubularSegments, m = o.radialSegments, P = g.attributes.position, pos = Array.from(P.array), nor = Array.from(g.attributes.normal.array), ind = Array.from(g.index.array), bod = (i, j) => V().fromBufferAttribute(P, i * (m + 1) + j);
  for (const [i, k] of [[0, 1], [ns, ns - 1]]) { const d = V(); for (let j = 0; j < m; j++) d.add(bod(i, j)).sub(bod(k, j)); if (d.lengthSq() < 1e-16) continue; d.normalize(); const b = pos.length / 3, a = bod(i, 0), s = bod(i, 1).sub(a).cross(bod(i, 2).sub(a)).dot(d) > 0; for (let j = 0; j < m; j++) { const v = bod(i, j); pos.push(v.x, v.y, v.z); nor.push(d.x, d.y, d.z); } for (let j = 1; j < m - 1; j++) ind.push(b, b + (s ? j : j + 1), b + (s ? j + 1 : j)); }
  const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); h.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); h.setIndex(ind); return h; };
export const tube = (pts, r, o) => zaslep(tube0(pts, r, o));
// vodiče od zásuvek k nejbližšímu svazku: [díl, poloměr, body…]; silný kabel alternátoru má na svorníku pryžovou čepičku
export const draty = (K, S) => { for (const [id, r, ...P] of S) { const L = P.reduce((s, p, i) => i ? s + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1], p[2] - P[i - 1][2]) : 0, 0); K.p(id); K.a(tube(P, r, { m: r > .004 ? 8 : 6, n: Math.max(6, Math.min(44, Math.round(L / .011))) }), 'black'); if (r > .005) K.a(cyl(.0102, .018, 'z', .0074, 12), 'rubber', P[0][0], P[0][1], P[0][2] + .0020); } };
export const vlna = (pts, r, { rib = .0110, dep = .13, m = 14 } = {}) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal'), n = 2 * Math.max(3, Math.round(c.getLength() / rib)), g = new THREE.TubeGeometry(c, n, r, m, false), p = g.attributes.position, q = g.attributes.normal; for (let i = 0; i <= n; i++) for (let j = 0, d = r * dep * (i % 2 ? -.5 : .5); j <= m; j++) { const k = i * (m + 1) + j; p.setXYZ(k, p.getX(k) + q.getX(k) * d, p.getY(k) + q.getY(k) * d, p.getZ(k) + q.getZ(k) * d); } return ohni(zaslep(g), a => a, .5); };

const X0 = .740, Y0 = .400, Z = .072, PI = Math.PI, PI2 = PI * 2; // osa klikového hřídele, dělicí rovina motor/převodovka
const plocha = P => P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
const ext = (p, P, a, b, o = {}) => rovne(profil(p, o.holes && plocha(P) < 0 ? P.slice().reverse() : P, a, b, { cs: o.holes ? 6 : 4, ...o }), p, a, b); // méně dílků na rohu šetří trojúhelníky; obrys s otvory musí jít proti směru hodin, jinak mají otvory stěny naruby
const zrc = L => L.map(([u, v, ...z]) => [630 - u, v, ...z]); // výkres S34-0878 je kreslený od převodovky, proto zrcadlení
// vez = osa řadicí jednotky [x, z], val = osa pracovního válečku spojky [x, y]
// c = klikový hřídel ve výkresu, s = metry na bod výkresu, P = obrys příruby [u, v, zaoblení], B = šrouby [u, v, poloměr nálitku], k = vnitřní kružnice zvonu [u, v, r]
const PRIRUBY = {
  '0AF': { c: [516.6, 358.2], s: .530e-3, k: [520, 362, 250],
    P: [[296, 128, 10], [300, 101, 10], [316, 93, 10], [548, 36, 10], [568, 44, 10], [590, 94, 8], [636, 108, 6], [640, 80, 8], [664, 76, 8], [668, 112, 6], [678, 126, 6], [752, 150, 8], [778, 178, 10], [812, 226, 12], [830, 272, 14], [832, 368, 6], [806, 380, 6], [782, 398, 10], [764, 474, 10], [780, 500, 12], [766, 524, 10], [742, 548, 10], [706, 580, 12], [676, 590, 8], [672, 622, 8], [650, 630, 8], [636, 612, 8], [634, 640, 10], [612, 654, 10], [590, 640, 10], [574, 622, 10], [520, 629, 12], [440, 614, 10], [428, 646, 4], [372, 648, 8], [350, 652, 10], [330, 636, 10], [326, 606, 10], [292, 576, 10], [282, 524, 10], [254, 510, 10], [254, 482, 10], [276, 452, 10], [266, 350, 14], [280, 280, 14], [298, 200, 10]],
    B: [[320, 118, 17], [548, 61, 19], [737, 177, 17], [798, 365, 15], [758, 503, 18], [352, 626, 19], [610, 630, 17], [275, 498, 20]] },
  '0AF16': { c: [546, 868], s: .774e-3, k: [551, 868, 188],
    P: [[380, 672], [572, 624], [586, 636], [594, 660], [640, 690], [650, 655], [662, 668], [700, 700], [738, 718], [734, 740], [752, 790], [786, 800], [786, 880], [770, 900], [752, 965], [744, 985], [725, 1000], [720, 1040], [692, 1040], [690, 1012], [640, 1060], [632, 1090], [610, 1094], [600, 1070], [545, 1072], [480, 1066], [478, 1090], [420, 1092], [404, 1075], [408, 1050], [385, 1010], [352, 992], [348, 975], [356, 900], [362, 840], [384, 760]],
    B: [[396, 686, 12], [570, 643, 12], [714, 732, 12], [760, 875, 12], [730, 980, 12], [617, 1077, 12], [420, 1073, 12], [362, 977, 12]] },
  '0A4': { c: [673, 735], s: 1.4e-3, k: [673, 735, 102],
    P: [[576, 628, 5], [582, 618, 5], [600, 611, 5], [684, 592, 5], [698, 600, 5], [708, 624, 5], [760, 645, 5], [776, 652, 5], [784, 690, 6], [786, 718, 5], [802, 736, 5], [808, 762, 4], [806, 786, 4], [784, 806, 5], [752, 826, 5], [730, 850, 5], [708, 862, 5], [692, 860, 4], [640, 864, 4], [604, 858, 5], [598, 836, 5], [598, 816, 5], [574, 812, 5], [558, 800, 5], [562, 786, 5], [572, 752, 6], [576, 700, 6]],
    B: [[586, 634, 7], [687, 607, 7], [763, 658, 7], [790, 736, 7], [772, 797, 7], [707, 849, 7], [611, 843, 7], [570, 798, 7]],
    okna: [[[[596, 629], [614, 622], [621, 641], [604, 645]], 2], [[[620, 621], [655, 609], [660, 627], [628, 636]], 2], [[[583, 645], [599, 656], [585, 673]], 2]] },
  '02Q': { c: [315, 1312], s: .86e-3, k: [315, 1312, 181],
    P: zrc([[300, 1075], [470, 1128], [470, 1230], [500, 1270], [508, 1340], [492, 1400], [503, 1420], [484, 1433], [452, 1470], [448, 1515], [420, 1522], [255, 1522], [225, 1490], [195, 1470], [185, 1435], [165, 1445], [142, 1430], [130, 1410], [128, 1360], [100, 1330], [100, 1305], [118, 1295], [138, 1220], [140, 1175], [165, 1162], [185, 1165], [235, 1120], [272, 1110]]),
    B: zrc([[295, 1098, 11.5], [453, 1140, 11.5], [484, 1413, 12], [433, 1501, 11], [256, 1505, 11], [147, 1417, 11], [117, 1317, 12], [157, 1181, 12]]),
    okna: [[zrc([[312, 1096], [440, 1127], [442, 1151], [456, 1168], [452, 1174], [406, 1143], [356, 1127], [312, 1116]]), 3]] }
};
// D = osa rozvodovky, sp = dělicí rovina skříní, zb = konec zvonu, zs = konec skříně s převody, zk = konec víka, rd = poloměr skříně nad stálým převodem, st = startér,
// G = řez skříně s převody u dělicí roviny, H = u víka, S = šrouby obou skříní, vika = laloky víka [x, y, r, konec z]
const T = {
  '0AF': { vez: [.695, .262], val: [.795, .512], D: [.927, .402], sp: .201, zb: .160, zs: .382, zk: .438, rd: .090, st: [.600, .441], zebD: 10,
    G: [[.650, .318], [.697, .287], [.846, .297], [.873, .325], [.873, .452], [.850, .477], [.728, .471], [.668, .441], [.643, .400]], H: [[.655, .345], [.690, .317], [.822, .317], [.854, .345], [.860, .440], [.842, .472], [.712, .470], [.668, .448], [.653, .415]],
    S: [[.717, .473], [.823, .488], [.891, .492], [.940, .490], [.993, .467], [1.025, .425], [1.022, .373], [.991, .3255], [.938, .296], [.883, .288], [.835, .285], [.794, .281], [.7535, .276], [.692, .274], [.636, .318], [.629, .363], [.6555, .435]],
    vika: [[X0 - .004, Y0 - .002, .062, .438], [.807, .398, .040, .414]] },
  '0A4': { vez: [.672, .278], val: [.770, .522], D: [.925, .376], sp: .197, zb: .166, zs: .380, zk: .418, rd: .104, st: [.587, .452], zebD: 22,
    G: [[.650, .330], [.692, .294], [.836, .286], [.872, .312], [.874, .440], [.850, .475], [.700, .478], [.662, .452], [.646, .400]], H: [[.664, .345], [.694, .326], [.832, .324], [.854, .345], [.854, .418], [.826, .446], [.796, .470], [.692, .475], [.666, .446]],
    S: [[.672, .474], [.716, .490], [.772, .490], [.826, .490], [.876, .492], [.912, .4905], [.946, .490], [.979, .477], [1.006, .456], [1.025, .427], [1.036, .394], [1.036, .359], [1.026, .326], [1.007, .298], [.979, .276], [.945, .264], [.908, .262], [.862, .268], [.810, .270], [.750, .272], [.690, .280], [.646, .313], [.633, .360], [.640, .424]],
    vika: [] },
  '02Q': { D: [.928, .374], sp: .174, zb: .146, zs: .356, zk: .402, rd: .112, st: [.577, .456], zebD: 16, sest: 1,
    hridele: [[X0, Y0, .056, .047, .402], [X0 + .045, Y0 - .069, .058, .050, .400], [X0 + .078, Y0 + .043, .061, .053, .384], [.690, .318, .034, .026, .336]] } // hnací, 5./6. stupeň, 1. až 4. stupeň, zpátečka [x, y, r stěny, r víčka, konec z]
};
T['0AF16'] = { ...T['0AF'], st: [.592, .447] }; // stejná převodovka, jiný zvon pro motor 1.6
T['0AJ'] = { ...T['0AF'], zs: .350, zk: .442, vika: [[X0 - .004, Y0 - .002, .0430, .4420], [.8070, .3980, .0400, .4405]] }; PRIRUBY['0AJ'] = PRIRUBY['0AF']; // 0AJ k motorům TSI: příruba a zvon jako 0AF, pátý a šestý stupeň pod hlubokým litým víkem (N34-10947, N34-1559)
export const DIF = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, v.D])); // osa hnacích hřídelů pro poloosy

const auto = (t, u, v) => { const G = PRIRUBY[t]; return [X0 - (u - G.c[0]) * G.s, Y0 - (v - G.c[1]) * G.s]; };
// vzdálenost obrysu od středu ve směru úhlu a
const dosah = (P, c, a) => { const dx = Math.cos(a), dy = Math.sin(a); let m = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length], x1 = p[0] - c[0], y1 = p[1] - c[1], ex = q[0] - p[0], ey = q[1] - p[1], d = dx * ey - dy * ex; if (Math.abs(d) < 1e-9) return; const t = (x1 * ey - y1 * ex) / d, w = (x1 * dy - y1 * dx) / d; if (t > 0 && w >= -1e-6 && w <= 1.000001) m = Math.max(m, t); }); return m; };
const obal = Q => { const p = Q.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), pul = L => { const h = []; for (const q of L) { while (h.length > 1 && cr(h.at(-2), h.at(-1), q) <= 0) h.pop(); h.push(q); } h.pop(); return h; }; return [...pul(p), ...pul(p.reverse())]; };
const kruh = (c, r, n = 24) => Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos(i / n * PI2), c[1] + r * Math.sin(i / n * PI2)]);
const N = 96, C = [.756, .388]; // řezy skříní se berou paprsky z bodu C
const vyhlad = (R, k) => R.map((_, i) => { let q = 0; for (let j = -k; j <= k; j++) q += R[(i + j + N) % N]; return q / (2 * k + 1); });
const paprsky = (P, k = 1) => vyhlad(Array.from({ length: N }, (_, i) => dosah(P, C, i / N * PI2)), k);
const rez = (z, f) => Array.from({ length: N }, (_, i) => { const a = i / N * PI2, q = f(i); return [C[0] + q * Math.cos(a), C[1] + q * Math.sin(a), z]; });
const smer = (x, y) => (Math.round(Math.atan2(y - C[1], x - C[0]) / PI2 * N) + N) % N; // číslo paprsku k bodu

const konec = (K, a, b, r, mat = 'black') => { const L = Math.hypot(...b.map((v, i) => v - a[i])), u = b.map((v, i) => (v - a[i]) / L); valec(K, b.map((v, i) => v - u[i] * .003), b.map((v, i) => v + u[i] * .0008), r, mat); }; // uzavře konec trubky, a = předposlední bod
export function gearbox(K, typ) {
  const t = T[typ] ? typ : '0AF', G = T[t]; K.p('prevodovka');
  const Gs = paprsky(G.sest ? obal(G.hridele.flatMap(([x, y, r]) => kruh([x, y], r + .006, 40))) : G.G), Hs = paprsky(G.sest ? obal(G.hridele.flatMap(([x, y, r]) => kruh([x, y], r - .004, 40))) : G.H);
  const stena = (i, z) => { const w = Math.min(1, Math.max(0, (z - G.sp) / (G.zs - G.sp))); return Gs[i] + (Hs[i] - Gs[i]) * w; }; // poloměr stěny skříně s převody
  zvon(K, t, G, Gs); vypinani(K, t, G); lem(K, G); rozvodovka(K, t, G);
  const zeb = zebra(K, stena); (G.sest ? skrin6 : skrin5)(K, G, t, stena, zeb);
  patky(K, t); lanka(K, t, (G.sest ? razeni6 : razeni5)(K, t));
  starter(K, ...G.st, Z - .012, .2);
}

// příruba k motoru, dutý zvon spojky a jeho žebra
function zvon(K, t, G, Gs) {
  const F = PRIRUBY[t], s = F.s, P = F.P.map(([u, v, r]) => [...auto(t, u, v), (r ?? 8) * s]), [kx, ky] = auto(t, F.k[0], F.k[1]), kr = F.k[2] * s;
  K.a(ext('xy', P, Z, Z + .011, { r: .006, b: 0, holes: [[Array.from({ length: 64 }, (_, i) => { const a = i / 64 * PI2, q = Math.min(kr, dosah(P, [kx, ky], a) - .0035); return [kx + q * Math.cos(a), ky + q * Math.sin(a)]; }), 0], ...(F.okna || []).map(([q, r]) => [q.map(([u, v]) => auto(t, u, v)), r * s])] }), 'alu');
  for (const [q, r] of F.okna || []) { const U = q.map(([u, v]) => auto(t, u, v)); K.a(loft([.0108, .0186].map(d => U.map(([x, y]) => [x, y, Z + d])), { cap: false, crease: .3 }), 'shield'); K.a(ext('xy', U, Z + .0186, Z + .0196, { r: r * s, b: 0 }), 'aluDark'); } // okna příruby jsou slepé kapsy
  for (const [u, v, r] of F.B) { const [x, y] = auto(t, u, v), q = Math.max(.0088, r * s); K.a(cyl(q * 1.15, .034, 'z', q, 22), 'alu', x, y, Z + .0185); K.bolt(x, y, Z + .0358, 'z', .0090, 'zinc', .009); }
  const R0 = Array.from({ length: N }, (_, i) => dosah(P, C, i / N * PI2)), U = d => { const L = kruh([kx, ky], kr + d, 64); return i => dosah(L, C, i / N * PI2); }, u1 = U(.0022), R = vyhlad(R0, 4).map((q, i) => Math.max(Math.min(q, R0[i] + .003) - .003, u1(i))), /* plášť obejde vnitřní stěnu zvonu */ S = Gs.map(q => q + .003), m = w => i => R[i] * (1 - .10 * w) * (1 - w) + S[i] * w;
  const u0 = U(.0008); K.a(loft([rez(Z + .002, i => R[i] > u1(i) + .0040 ? R[i] : u0(i)), rez(Z + .004, i => R[i]), rez(Z + .034, i => R[i] * .985), rez(G.zb - .030, i => R[i] * .965), rez(G.zb - .012, i => R[i] * .945), rez(G.zb - .003, m(.16)), rez(G.zb, m(.40)), rez(G.zb + .003, m(.94)), rez(G.sp - .008, m(1))], { cap: false, crease: .6 }), 'alu');
  K.a(lat([[0, G.zb - .008], [.050, G.zb - .008], [.054, G.zb - .012], [kr * .80, G.zb - .014], [kr * .94, G.zb - .030], [kr - .0060, Z + .016], [kr - .0008, Z + .0095], [kr - .0005, Z + .004], [kr + .0008, Z + .002]], 'z', 56), 'alu', kx, ky, 0); // vnitřek zvonu
  for (let i = 0; i < 12; i++) { const a = (i + .3) / 12 * PI2; K.in(kx, ky, G.zb - .018, 0, 0, a, () => K.a(box(kr * .42, .0045, .014, .001), 'alu', kr * .66, 0, 0)); }
  for (let i = 0; i < 16; i++) { const j = Math.round((i + .5) / 16 * N) % N, a = j / N * PI2, r = R[j], q = S[j], ri = Math.max(r * .92, u1(j) - .0010); K.in(C[0], C[1], 0, 0, 0, a, () => { K.a(ext('xz', [[ri, Z + .008], [r + .0025, Z + .008], [r * .985 + .0025, Z + .034], [r * .950 + .003, G.zb - .014], [r * .90, G.zb - .004]], -.0021, .0021, { r: 0, b: 0 }), 'alu'); if (r * .9 - q > .016) K.a(ext('xz', [[q * .94, G.zb - .004], [r * .86, G.zb - .004], [r * .78, G.zb + .004], [q + .002, G.sp - .012], [q * .94, G.sp - .010]], -.0021, .0021, { r: 0, b: 0 }), 'alu'); }); } // žebra na plášti a na čele zvonu
  if (G.val) { // okénko s koncem vypínací páky v horní stěně zvonu (V34-2678)
    const x = G.val[0] + .008, bod = i => { const k = (i + N) % N, a = k / N * PI2, q = R[k] * .975; return [C[0] + q * Math.cos(a), C[1] + q * Math.sin(a)]; }; let j = 0; for (let i = 1; i < N / 2; i++) if (Math.abs(bod(i)[0] - x) < Math.abs(bod(j)[0] - x)) j = i;
    const [[xa, ya], [xb, yb]] = [bod(j + 1), bod(j - 1)]; K.in(x, ya + (yb - ya) * (x - xa) / (xb - xa), .1160, 0, 0, Math.atan2(yb - ya, xb - xa), () => { K.a(ext('xz', Array.from({ length: 28 }, (_, i) => { const a = i / 28 * PI2; return [Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** .7 * .0135, Math.sin(a) * .0235]; }), -.010, .0040, { r: 0, b: .0015 }), 'black'); K.a(box(.0080, .0070, .0240, .0015), 'steelDark', 0, .0050, -.001); });
  }
}
// hnací hřídel, vypínací ložisko a páka spojky, u 02Q souosý váleček s přívodem
function vypinani(K, t, G) {
  const z = G.zb - .008; K.a(cyl(.0115, z - Z - .016, 'z', .0115, 22), 'steel', X0, Y0, (z + Z + .016) / 2); for (let i = 0; i < 16; i++) { const a = i / 16 * PI2; K.a(box(.0020, .0016, .032, 0), 'steelDark', X0 + Math.cos(a) * .0118, Y0 + Math.sin(a) * .0118, Z + .036, 0, 0, a); }
  if (G.sest) { K.a(lat([[.018, z - .040], [.034, z - .040], [.037, z - .036], [.037, z - .024], [.041, z - .022], [.041, z], [.018, z], [.018, z - .040]], 'z', 40), 'black', X0, Y0, 0); K.a(lat([[.018, z - .048], [.030, z - .048], [.032, z - .040], [.018, z - .040], [.018, z - .048]], 'z', 36), 'steelDark', X0, Y0, 0); for (const a of [1.75, 3.55, 5.75]) { const c = Math.cos(a), s = Math.sin(a); K.a(cyl(.0085, .0096, 'z', .0085, 14), 'black', X0 + c * .0465, Y0 + s * .0465, z - .0046); K.a(box(.0140, .0150, .0096, 0), 'black', X0 + c * .0395, Y0 + s * .0395, z - .0046, 0, 0, a); K.bolt(X0 + c * .0465, Y0 + s * .0465, z - .0100, '-z', .0050, 'zinc', .006); } K.a(tube([[X0 - .026, Y0 + .028, z - .012], [.660, .496, z - .012], [.626, .534, z - .014]], .0070, { m: 12 }), 'black'); return; }
  K.a(lat([[.0135, z - .046], [.0165, z - .046], [.0165, z - .006], [.026, z - .004], [.026, z], [.0135, z]], 'z', 32), 'steelDark', X0, Y0, 0); K.a(lat([[.018, z - .038], [.030, z - .038], [.032, z - .034], [.032, z - .022], [.018, z - .020], [.018, z - .038]], 'z', 36), 'steel', X0, Y0, 0);
  K.in(X0, Y0, z - .016, 0, 0, .118, () => { K.a(ext('xy', [[-.016, .088, .014], [.012, .090, .014], [.022, .030, .02], [.021, -.030, .02], [.012, -.092, .012], [-.012, -.092, .012], [-.021, -.030, .02], [-.022, .030, .02]], -.004, .004, { r: .012, b: .0015, holes: [[0, 0, .0185]] }), 'steelDark'); K.a(cyl(.0085, .012, 'z', .0085, 18), 'steel', -.002, .074, .004); K.a(sph(.0100, 1, 1, .6, 16), 'steel', 0, -.078, .004); });
}
// lem obou skříní se šrouby v nálitcích
function lem(K, G) {
  const Q = G.S || null, L0 = d => Q ? obal(Q.flatMap(p => kruh(p, d, 14))) : obal([...G.hridele.flatMap(([x, y, r]) => kruh([x, y], r + .008 + d, 36)), ...kruh(G.D, G.rd + .004 + d, 44)]), L = L0(.0105);
  K.a(ext('xy', L, G.sp - .013, G.sp - .0004, { r: 0, b: .001 }), 'alu'); K.a(ext('xy', L, G.sp + .0004, G.sp + .010, { r: 0, b: .001 }), 'alu');
  let B = Q; if (!B) { const E = L0(.002), dl = E.map((a, i) => { const b = E[(i + 1) % E.length]; return Math.hypot(b[0] - a[0], b[1] - a[1]); }), O = dl.reduce((a, b) => a + b, 0), n = Math.round(O / .048); B = Array.from({ length: n }, (_, k) => { let d = (k + .3) / n * O, i = 0; while (d > dl[i]) d -= dl[i++]; const a = E[i], b = E[(i + 1) % E.length], w = d / dl[i]; return [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w]; }); }
  for (const [x, y] of B) { const u = Math.hypot(x - G.D[0], y - G.D[1]) < G.rd + .022, l = u ? .034 : .020; K.a(cyl(.0100, .036, 'z', .0112, 13), 'alu', x, y, G.sp - .020); K.a(cyl(.0118, l, 'z', .0104, 13), 'alu', x, y, G.sp + l / 2); K.a(cyl(.0054, .006, 'z', .0054, 12), 'zinc', x, y, G.sp - .0400); K.bolt(x, y, G.sp + l + .0008, 'z', .0066, 'zinc', .007); }
}
// skříň rozvodovky: vpravo žebrovaný kužel k zvonu, vlevo plochý kryt; příruby pro poloosy
function rozvodovka(K, t, G) {
  const { D, rd, sp, zb } = G, F = PRIRUBY[t], [kx, ky] = auto(t, F.k[0], F.k[1]), k = (z, r) => ring('z', [...D, z], r, r, 2, 52), n = G.zebD, q = Math.hypot(D[0] - kx, D[1] - ky) - F.k[2] * F.s - .001, e = Math.min(.050, q + .004), am = Math.atan2(ky - D[1], kx - D[0]);
  K.a(loft([k(.046, .036), k(.050, Math.min(.041, q)), k(Z + .010, Math.min(.046, q)), k(zb - .014, e), k(zb - .003, Math.max(e, rd * .52)), k(sp - .024, rd * .90), k(sp - .016, rd * .98), k(sp - .008, rd)], { crease: .6 }), 'alu');
  K.a(loft([k(sp + .004, rd), k(.219, rd * .985), k(.230, rd * .94), k(.2345, rd * .84), k(.2370, .056), k(.2470, .048), k(.2500, .042)], { crease: .6 }), 'alu');
  for (let i = 0; i < n; i++) { const a = (i + .5) / n * PI2; K.in(...D, 0, 0, 0, a, () => { if (Math.cos(a - am) < .30) K.a(ext('xz', [[.032, .054], [.046, .056], [.052, .086], [rd * .70, zb - .034], [rd * .965, sp - .030], [rd + .004, sp - .010], [rd * .7, sp - .010], [.036, zb - .014]], -.0019, .0019, { r: 0, b: 0 }), 'alu'); K.a(ext('xz', [[.044, .2455], [.052, .2435], [rd * .86, .2385], [rd * .985, .230], [rd + .002, sp + .008], [rd * .6, sp + .008]], -.0018, .0018, { r: 0, b: 0 }), 'alu'); }); }
  if (n > 12) K.a(lat([[rd * .76, .234], [rd * .80, .234], [rd * .80, .2405], [rd * .76, .2405], [rd * .76, .234]], 'z', 52), 'alu', ...D, 0);
  K.a(lat([[0, .0225], [.030, .0225], [.032, .020], [.0495, .020], [.0505, .021], [.0505, .0285], [.0495, .0295], [.0340, .0310], [.0310, .036], [.0285, .050], [0, .050]], 'z', 44), 'steelDark', ...D, 0); K.a(lat([[0, .246], [.0300, .246], [.0330, .2500], [.0495, .2525], [.0505, .2535], [.0505, .2610], [.0495, .2620], [.032, .2620], [.030, .2595], [0, .2595]], 'z', 44), 'steelDark', ...D, 0);
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI2 + .3, x = D[0] + Math.cos(a) * .043, y = D[1] + Math.sin(a) * .043; for (const z of [.0198, .2622]) K.a(cyl(.0046, .0008, 'z', .0046, 14), 'pit', x, y, z); }
  K.a(cyl(.0125, .006, 'z', .0125, 6), 'zinc', D[0] + .030, D[1] - rd * .70, .2405); K.a(cyl(.0060, .001, 'z', .0060, 6), 'pit', D[0] + .030, D[1] - rd * .70, .2440); // vypouštěcí šroub
}
// žebra na stěně skříně: podélné na paprsku i, příčné mezi paprsky i0 a i1
const zebra = (K, stena) => ({
  podel: (i, a, b, h = .006, w = .0021) => K.a(loft([a, (a + b) / 2, b].map(z => { const al = i / N * PI2, r = stena(i, z), c = Math.cos(al), s = Math.sin(al); return [[r - .006, -w], [r + h, -w * .7], [r + h, w * .7], [r - .006, w]].map(([q, e]) => [C[0] + c * q - s * e, C[1] + s * q + c * e, z]); }), { crease: .4 }), 'alu'),
  pricne: (i0, i1, z, h = .006, w = .0021) => K.a(loft(Array.from({ length: i1 - i0 + 1 }, (_, j) => { const i = (i0 + j + N) % N, al = i / N * PI2, r = stena(i, z), c = Math.cos(al), s = Math.sin(al); return [[r - .006, z - w], [r + h, z - w * .7], [r + h, z + w * .7], [r - .006, z + w]].map(([q, e]) => [C[0] + c * q, C[1] + s * q, e]); }), { crease: .4 }), 'alu') });
// skříň pětistupňových převodovek: hranatý plášť s žebry na spodku a tažené víko pátého stupně
function skrin5(K, G, t, stena, zeb) {
  const a4 = t === '0A4', z0 = G.sp, z1 = G.zs, m = 'alu', Rz = (z, d = 0) => rez(z, i => stena(i, z) + d);
  K.a(loft([Rz(z0 + .002, .003), Rz(z0 + .020), Rz((z0 + z1) / 2), Rz(z1 - .012), Rz(z1 - .008, .007), Rz(z1, .008)], { crease: .6 }), m);
  const dn = smer(.705, .30), du = smer(.835, .30); for (const x of [.700, .722, .790, .828]) zeb.podel(smer(x, .305), z0 + .008, z1 - .008, .006); for (const z of [z0 + .070, z0 + .092]) zeb.pricne(dn - 5, du + 4, z, .006); // žebra na spodku
  for (const x of [.700, .760, .822]) zeb.podel(smer(x, .475), z0 + .008, z1 - .008, .004); for (const y of [.350, .405]) zeb.podel(smer(.62, y), z0 + .010, z1 - .010, .005);
  for (const [x, z] of [[.742, z0 + .058], [.742, z0 + .128]]) { const y = C[1] - stena(smer(x, .30), z); K.a(cyl(.0125, .018, 'y', .0140, 22), m, x, y - .001, z); K.bolt(x, y - .010, z, '-y', .0070, 'zinc', .006); } // čepy vidliček zespodu
  // víko: příruba se šrouby, vyklenutá miska a laloky nad pátým stupněm
  const V = i => stena(i, z1) + .008, R = (z, d) => rez(z, i => V(i) + d), vm = t === '0AJ' ? 'aluL' : 'steelDark'; K.a(loft([R(z1 + .0005, 0), R(z1 + .0045, 0)], { crease: .5 }), vm);
  if (t !== '0AJ') for (let k = 0; k < 6; k++) { const i = Math.round((k + .55) / 6 * N) % N, a = i / N * PI2, r = V(i) - .004; K.a(cyl(.0105, .006, 'z', .0105, 20), vm, C[0] + r * Math.cos(a), C[1] + r * Math.sin(a), z1 + .0035); K.bolt(C[0] + r * Math.cos(a), C[1] + r * Math.sin(a), z1 + .0065, 'z', .0058, 'zinc', .006); }
  if (a4) { // víko 0A4 má dva laloky: hranatý nad hnacím hřídelem a menší oblý nad hnaným
    const A = [[.676, .352], [.700, .336], [.770, .336], [.790, .356], [.792, .440], [.774, .462], [.702, .464], [.678, .440]], pl = (P, d, z) => { const c = P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length], [0, 0]); return Array.from({ length: 48 }, (_, i) => { const a = i / 48 * PI2, q = Math.min(dosah(P, c, a), dosah(P, c, a + .10) + .004, dosah(P, c, a - .10) + .004) + d; return [c[0] + q * Math.cos(a), c[1] + q * Math.sin(a), z]; }); };
    K.a(loft([pl(A, .002, z1 + .003), pl(A, 0, z1 + .026), pl(A, -.004, z1 + .034), pl(A, -.012, z1 + .038)], { crease: .6 }), vm); K.a(lat([[0, z1 + .0375], [.024, z1 + .0375], [.026, z1 + .0395], [.022, z1 + .0410], [0, z1 + .0410]], 'z', 36), vm, .735, .400, 0);
    K.a(loft([[.046, .003], [.045, .024], [.041, .031], [.032, .034]].map(([r, h]) => ring('z', [.806, .382, z1 + h], r, r * .98, 2.4, 40)), { crease: .6 }), vm);
  } else if (t === '0AJ') viko6(K, G, V, z1);
  else { K.a(loft([R(z1 + .004, -.010), R(z1 + .018, -.013), R(z1 + .023, -.018), R(z1 + .025, -.028)], { crease: .6 }), vm); for (const [x, y, r, ze] of G.vika) K.a(lat([[0, z1 + .010], [r + .006, z1 + .010], [r + .004, z1 + .024], [r, ze - .008], [r - .003, ze - .002], [r - .010, ze], [0, ze]], 'z', 44), vm, x, y, 0); }
  // kontrolní šroub oleje a u 0AF spínač zpětného světla na přední stěně
  const px = (y, z) => C[0] - stena(smer(.60, y), z) * Math.cos(Math.atan2(y - C[1], .156)); K.a(cyl(.0165, .010, 'x', .0165, 24), m, px(.352, .290) - .002, .352, .290); K.a(cyl(.0115, .006, 'x', .0115, 20), 'zinc', px(.352, .290) - .009, .352, .290); K.a(cyl(.0060, .001, 'x', .0060, 6), 'pit', px(.352, .290) - .0125, .352, .290);
  if (!a4) { const [sy, sz] = [.424, .268], sx = px(sy, sz); K.a(cyl(.0135, .010, 'x', .0135, 20), m, sx - .002, sy, sz); K.a(cyl(.0105, .012, 'x', .0105, 6), 'zinc', sx - .012, sy, sz); K.a(cyl(.0075, .012, 'x', .0075, 18), 'steel', sx - .022, sy, sz); K.a(box(.024, .018, .016, .003), 'black', sx - .036, sy, sz); K.a(tube([[sx - .047, sy, sz], [sx - .056, sy + .010, sz], [.597, .475, .262], [.606, .510, .2575], [.616, .540, .247], [.606, .557, .229]], .0042, { m: 8 }), 'black'); konec(K, [.616, .540, .247], [.606, .557, .229], .0046); }
}
// 0AJ: hluboké hliníkové víko pátého a šestého stupně, dvě kulatá lůžka ložisek, mezi nimi žebro a u hrany tři svislé výztuhy (N34-1559)
function viko6(K, G, V, z1) { const m = 'aluL', ze = G.zk, R = (z, d) => rez(z, i => V(i) + d), [[ax, ay, ar, az], [bx, by, br, bz]] = G.vika;
  K.a(loft([R(z1 + .0040, .0005), R(z1 + .0085, .0005), R(z1 + .0095, -.0060), R(z1 + .0420, -.0085), R(ze - .0260, -.0110), R(ze - .0190, -.0140), R(ze - .0150, -.0210), R(ze - .0140, -.0320)], { crease: .6 }), m);
  for (const [x, y, r, z] of [[ax, ay, ar, az], [bx, by, br, bz]]) K.a(lat([[0, ze - .0300], [r + .0060, ze - .0300], [r + .0045, ze - .0160], [r + .0020, ze - .0130], [r, z - .0050], [r - .0030, z - .0010], [r - .0070, z], [r - .0120, z], [r - .0140, z - .0030], [.0100, z - .0030], [.0085, z - .0015], [0, z - .0015]], 'z', 44), m, x, y, 0);
  { const l = Math.hypot(bx - ax, by - ay), w = Math.atan2(by - ay, bx - ax); K.in((ax + bx) / 2, (ay + by) / 2, 0, 0, 0, w, () => { K.a(box(l * .7, .0045, .0140, .001), m, 0, 0, ze - .0110); for (const s of [-1, 1]) K.a(box(.0040, .0420, .0100, .001), m, s * l * .02, s * .0300, ze - .0140); }); }
  for (const i of [6, 20, 42, 57, 70, 84]) { const a = i / N * PI2, r = V(i); K.a(loft([[z1 + .0060, .0030], [ze - .0300, -.0050], [ze - .0180, -.0110]].map(([z, d]) => { const c = Math.cos(a), s = Math.sin(a), q = r + d; return [[q - .010, -.0030], [q, -.0022], [q, .0022], [q - .010, .0030]].map(([e, f]) => [C[0] + c * e - s * f, C[1] + s * e + c * f, z]); }), { crease: .4 }), m); }
  for (let k = 0; k < 6; k++) { const i = Math.round((k + .55) / 6 * N) % N, a = i / N * PI2, r = V(i) - .004; K.a(cyl(.0100, .0240, 'z', .0088, 20), m, C[0] + r * Math.cos(a), C[1] + r * Math.sin(a), z1 + .0170); K.bolt(C[0] + r * Math.cos(a), C[1] + r * Math.sin(a), z1 + .0290, 'z', .0056, 'zinc', .0055); } }
// skříň šestistupňové převodovky: lůžka tří hřídelů s víčky, zpátečka a výztužná žebra (S34-0853, N34-10038)
function skrin6(K, G, t, stena, zeb) {
  const z0 = G.sp, z1 = G.zs, Rz = (z, d = 0) => rez(z, i => stena(i, z) + d), H = G.hridele; K.a(loft([Rz(z0 + .002, .003), Rz(z0 + .024), Rz((z0 + z1) / 2), Rz(z1 - .020), Rz(z1 - .006, -.005), Rz(z1, -.014)], { crease: .6 }), 'alu');
  for (const [x, y, r, rv, ze] of H) K.a(lat([[0, z1 - .060], [r - .001, z1 - .060], [r - .002, Math.min(z1 + .010, ze - .024)], [rv + .003, Math.min(z1 + .016, ze - .018)], [rv + .001, ze - .008], [rv - .003, ze - .002], [rv - .009, ze], [0, ze]], 'z', 44), 'alu', x, y, 0);
  K.a(lat([[0, .4010], [.0330, .4010], [.0345, .4025], [.0345, .4040], [.0325, .4055], [.0080, .4055], [.0060, .4040], [0, .4040]], 'z', 44), 'steelDark', X0, Y0, 0); // uzavírací víčko hnacího hřídele
  for (const [a, b] of [[0, 1], [1, 2], [2, 0], [1, 3], [0, 3]]) { const [x0, y0] = H[a], [x1, y1] = H[b], l = Math.hypot(x1 - x0, y1 - y0), q = Math.min(H[a][4], H[b][4]) - .010; K.in((x0 + x1) / 2, (y0 + y1) / 2, 0, 0, 0, Math.atan2(y1 - y0, x1 - x0), () => K.a(ext('xz', [[-l / 2, z1 - .014], [l / 2, z1 - .014], [l / 2, q], [l * .2, z1 + .012], [-l * .2, z1 + .012], [-l / 2, q]], -.0030, .0030, { r: 0, b: 0 }), 'alu')); }
  for (const a of [.4, 1.9, 3.4, 4.9]) for (const h of [1, 2]) K.in(H[h][0], H[h][1], 0, 0, 0, a, () => K.a(ext('xz', [[H[h][3] - .012, z1 - .010], [H[h][2] - .001, z1 - .010], [H[h][3] + .003, H[h][4] - .012], [H[h][3] - .012, H[h][4] - .012]], -.0020, .0020, { r: 0, b: 0 }), 'alu'));
  for (const i of [4, 14, 24, 33, 42, 51, 60, 67, 74, 81, 88]) zeb.podel(i, z0 + .010, z1 - .016, .006); for (const z of [z0 + .052, z0 + .108]) { zeb.pricne(56, 90, z, .006); zeb.pricne(6, 40, z, .005); }
  for (const [x, z] of [[.700, .250], [.790, .300]]) { const i = smer(x, .30), y = C[1] - stena(i, z) * Math.abs(Math.sin(i / N * PI2)); K.a(cyl(.0165, .012, 'y', .0165, 24), 'alu', x, y + .001, z); K.a(cyl(.0115, .006, 'y', .0115, 20), 'zinc', x, y - .008, z); K.a(cyl(.0060, .001, 'y', .0060, 6), 'pit', x, y - .0115, z); } // plnicí a vypouštěcí šroub
  const sx = Array.from({ length: 40 }, (_, k) => { const i = k + 28, a = i / N * PI2, q = stena(i, .300); return [Math.abs(C[1] + q * Math.sin(a) - .440), C[0] + q * Math.cos(a)]; }).sort((a, b) => a[0] - b[0])[0][1] + .004; // místo na stěně ve výšce .440
  let ko; K.fr([sx - .004, .438, .296], [-.44, .15, .885], [.9, 0, .45], () => { K.a(cyl(.0140, .026, 'x', .0125, 20), 'alu', -.006, 0, 0); K.a(cyl(.0110, .010, 'x', .0110, 6), 'zinc', .012, 0, 0); K.a(cyl(.0078, .012, 'x', .0078, 18), 'steel', .022, 0, 0); K.a(box(.028, .018, .017, .003), 'black', .040, 0, 0); ko = K.pt(.053, 0, 0); });
  K.a(tube([ko, [ko[0] - .010, ko[1] + .006, ko[2] + .010], [.616, .486, .318], [.598, .528, .262], [.586, .557, .228]], .0042, { m: 8 }), 'black'); konec(K, [.598, .528, .262], [.586, .557, .228], .0046); // spínač zpětného světla (N34-11099, S34-0858)
}
// patky pro kyvnou vzpěru zespodu a litá konzola uložení nahoře
function patky(K, t) {
  const F = PRIRUBY[t], [kx, ky] = auto(t, F.k[0], F.k[1]), kr = F.k[2] * F.s, dno = x => ky - Math.sqrt(kr * kr - (x - kx) ** 2) + .001; // spodní stěna zvonu
  for (const [x, z, y] of [[.803, .093, .2222], [.694, .095, .1942]]) K.a(cyl(.0145, dno(x) - y, 'y', .0170, 24), 'alu', x, (dno(x) + y) / 2, z);
  K.a(ext('xy', [[.666, dno(.666)], [.684, .200], [.704, .200], [.716, .232], [.782, .240], [.792, .228], [.814, .228], [.832, dno(.832)], [.760, dno(.760)], [.720, dno(.720)]], .0890, .0985, { r: .004, b: .001 }), 'alu');
  // litá konzola uložení (S10-0392): u pětistupňových deska přišroubovaná zleva na dvě patky skříně, u 02Q na patkách shora
  K.a(ext('xy', [[.647, .5290], [.658, .5176], [.752, .5176], [.763, .5290], [.763, .5476], [.728, .5476], [.721, .5405], [.689, .5405], [.682, .5476], [.647, .5476]], .3380, .3820, { r: .005, b: .0012 }), 'alu'); // dosedací plocha ramene, mezi šrouby snížená
  if (t === '02Q') {
    const L = [[.765, .272, .474], [.868, .318, .470], [.858, .366, .462]]; K.a(ext('xz', [[.650, .338], [.688, .336], [.695, .309], [.722, .309], [.728, .331], [.735, .330], [.748, .262], [.766, .252], [.784, .262], [.796, .300], [.866, .298], [.888, .314], [.880, .378], [.860, .386], [.780, .372], [.746, .382], [.650, .382]], .5340, .5476, { r: .012, b: .0025 }), 'alu'); K.a(ext('xy', [[.668, .536], [.868, .536], [.852, .522], [.780, .514], [.690, .516]], .3560, .3620, { r: .010, b: .001 }), 'alu');
    for (const [x, z, y] of L) { K.a(cyl(.0190, .536 - y, 'y', .0160, 24), 'alu', x, (y + .536) / 2, z); K.bolt(x, .5485, z, 'y', .0088, 'zinc', .009); }
    return;
  }
  if (t === '0AJ') { // trojúhelníková konzola na třech svislých šroubech (N34-1828)
    const L = [[.7540, .2610, .4740], [.8460, .3200, .4700], [.7140, .3180, .4700]]; K.a(ext('xz', [[.650, .382], [.648, .340], [.684, .336], [.697, .306], [.714, .299], [.730, .300], [.736, .264], [.741, .247], [.754, .242], [.768, .247], [.774, .268], [.784, .302], [.812, .308], [.846, .301], [.865, .320], [.856, .338], [.812, .344], [.770, .350], [.763, .382]], .5340, .5476, { r: .012, b: .0025, holes: [[kruh([.764, .318], .0125, 20), 0]] }), 'alu');
    K.a(ext('xy', [[.672, .536], [.838, .536], [.826, .524], [.770, .516], [.700, .518]], .3500, .3560, { r: .008, b: .001 }), 'alu'); for (const [x, z, y] of L) { K.a(cyl(.0175, .536 - y, 'y', .0155, 24), 'alu', x, (y + .536) / 2, z); K.bolt(x, .5485, z, 'y', .0088, 'zinc', .009); } return; }
  const E = t === '0A4' ? [[.666, .498], [.755, .498]] : [[.702, .498], [.810, .498]], [[a], [b]] = E;
  for (const [x, y] of E) { K.a(cyl(.0160, .035, 'z', .0145, 24), 'alu', x, y, .3540); K.a(ext('zy', [[.337, .500], [.371, .500], [.371, .462], [.345, .462], [.325, .470]], x - .0105, x + .0105, { r: .003, b: .001 }), 'alu'); K.bolt(x, y, .3850, 'z', .0090, 'zinc', .009); }
  K.a(ext('xy', [[a - .016, .486], [a, .4825], [a + .016, .486], [a + .026, .506], [b - .026, .506], [b - .016, .486], [b, .4825], [b + .016, .486], [b + .018, .506], [Math.max(.750, b - .030), .5476], [.662, .5476], [a - .018, .510]], .3715, .3840, { r: .009, b: .0022, holes: [[kruh([(a + b) / 2, .526], .0085, 20), 0]] }), 'alu');
}
// část mezikruží v rovině xz (kulisa páky řazení) a oko bovdenu se svislým nebo ležatým čepem
const oblouk = (r0, r1, a0, a1) => { const n = Math.round((a1 - a0) / (PI2 / 28)), q = i => a0 + (a1 - a0) * i / n; return [...Array.from({ length: n + 1 }, (_, i) => [Math.cos(q(i)) * r1, Math.sin(q(i)) * r1]), ...Array.from({ length: n + 1 }, (_, i) => [Math.cos(q(n - i)) * r0, Math.sin(q(n - i)) * r0])]; };
const oko = (K, x, y, z, osa, ry = 0) => K.in(x, y, z, 0, ry, 0, () => { K.a(osa === 'y' ? box(.033, .016, .033, .006) : box(.033, .033, .016, .006), 'black2'); K.a(cyl(.0066, .0186, osa, .0066, 18), 'steelDark'); });
// řadicí jednotka pětistupňových převodovek: víko s nálitky, trubka volicí páky, páka řazení se závažím (0A4: S34-0887, S34-0985, S34-0989, S30-0133; 0AF: S30-0140, N34-1820, N34-1856, S34-0802)
function razeni5(K, t) {
  const a4 = t === '0A4', [x, z] = T[t].vez, R = a4 ? .0355 : .0305, zt = a4 ? -.052 : -.048, zl = zt - .0045; let cepy, ko;
  K.in(x, .470, z, 0, 0, 0, () => {
    K.a(loft([[-.066, .036, .018], [-.034, .016, .034], [-.006, 0, .0405], [.0045, 0, .0405]].map(([h, d, r]) => ring('y', [d, h, 0], r, r, 2, 36)), { crease: .6 }), 'alu'); K.a(ext('xz', [[-.016, -.057], [.016, -.057], [.040, -.020], [.040, .020], [.016, .057], [-.016, .057], [-.040, .020], [-.040, -.020]], .004, .013, { r: .014, b: .0015 }), 'alu'); for (const q of [-1, 1]) K.bolt(0, .0135, q * .044, 'y', .0064, 'zinc', .008);
    K.a(lat([[0, .010], [R, .010], [R, .039], [R - .0025, .0425], [.0165, .0425], [.0150, .0405], [0, .0405]], 'y', 40), 'alu'); K.a(lat([[.0076, .0400], [.0152, .0400], [.0150, .0420], [.0110, .0425], [.0076, .0412]], 'y', 32), 'rubber'); K.a(cyl(.0076, .030, 'y', .0076, 20), 'steel', 0, .050, 0);
    const nalit = ([dx, dz], r, l, fn) => K.in(0, .024, 0, 0, Math.atan2(-dz, dx), 0, () => { K.a(cyl(r, l + .010, 'x', r * .95, 22), 'alu', R - .010 + (l + .010) / 2, 0, 0); fn(R + l); }), zatka = q => K.a(cyl(.0080, .005, 'x', .0072, 6), 'zinc', q + .0022, 0, 0);
    const kolik = q => { K.a(cyl(.0062, .008, 'x', .0062, 16), 'steelDark', q + .0035, 0, 0); K.a(tube([[q + .006, 0, 0], [q + .015, 0, 0], [q + .019, .004, .005], [q + .020, .007, .022]], .0026, { m: 8, n: 12 }), 'steel'); }; // aretační čep s ohnutou páčkou
    if (a4) { nalit([-.50, -.86], .0105, .012, kolik); nalit([-.95, -.28], .0100, .008, zatka); nalit([.64, .77], .0105, .010, zatka); nalit([1, -.10], .0085, .006, zatka); nalit([-.71, .71], .0135, .008, q => { K.a(cyl(.0112, .010, 'x', .0112, 6), 'zinc', q + .005, 0, 0); K.a(cyl(.0078, .010, 'x', .0078, 18), 'steel', q + .014, 0, 0); K.a(box(.028, .018, .016, .003), 'black', q + .031, 0, 0); ko = K.pt(q + .044, 0, 0); }); } // u 0A4 je ve víku i spínač zpětného světla
    else { nalit([-.74, .67], .0115, .012, kolik); nalit([-.74, -.67], .0110, .016, zatka); nalit([.74, .67], .0110, .010, zatka); K.a(cyl(.0052, .010, 'y', .0052, 16), 'alu', .020, .0470, .017); }
    // trubka s uložením volicí páky a volicí páka; celé ústrojí je proti ose auta pootočené, aby bovdeny mířily k tunelu
    K.in(0, 0, 0, 0, .40, 0, () => {
    K.a(ext('zy', [[zt + .003, .082], [zt + .010, .030], [.018, .030], [.010, .056], [zt + .043, .082]], .0265, .0375, { r: .005, b: .0015 }), 'alu'); K.a(cyl(.0112, .044, 'z', .0112, 26), 'alu', .032, .082, zt + .022); K.a(cyl(.0056, .004, 'z', .0050, 16), 'steelDark', .032, .082, zt + .0455); K.a(cyl(.0085, .004, 'z', .0085, 20), 'steelDark', .032, .082, zl - .0035);
    K.a(ext('xy', [[-.012, .052], [.002, .050], [.022, .062], [.042, .073], [.060, .092], [.080, .116], [.070, .132], [.059, .124], [.042, .106], [.018, .093], [-.008, .066]], zl - .002, zl + .002, { r: .007, b: .0008 }), 'steelDark'); K.a(cyl(.0042, .026, 'z', .0042, 16), 'steel', .070, .121, zl + .013); K.a(cyl(.0035, .010, 'z', .0035, 12), 'steel', -.005, .060, zl + .005); K.a(box(.012, .0095, .012, .001), 'black', -.005, .060, zl + .011);
    // páka řazení: náboj na drážkovaném hřídeli, kulisa pro volicí páku, čep bovdenu a závaží
    for (const [h0, h1, r0] of [[.0505, .0540, .030], [.0660, .0695, .012], [.0505, .0695, .030]]) K.a(ext('xz', oblouk(r0, h1 - h0 > .01 ? .034 : .0525, -PI / 2 - .55, -PI / 2 + .55), h0, h1, { r: 0, b: 0 }), 'steelDark');
    if (a4) {
      K.a(lat([[.0076, .058], [.0150, .058], [.0150, .0735], [.0130, .0750], [.0076, .0750]], 'y', 28), 'steelDark'); K.bolt(0, .0755, 0, 'y', .0064, 'zinc', .007); K.a(cyl(.0040, .010, 'y', .0036, 12), 'steel', 0, .0860, 0);
      K.a(ext('xz', [[-.012, -.010], [.004, -.014], [.018, .006], [.041, .030], [.041, .050], [.020, .050], [-.004, .018], [-.014, .006]], .0600, .0690, { r: .007, b: .002 }), 'steelDark'); K.a(cyl(.0044, .024, 'y', .0044, 16), 'steel', .030, .080, .040); cepy = [K.pt(.030, .0785, .040)];
      K.fr([0, .064, 0], [-.848, 0, -.53], [.53, 0, -.848], () => { K.a(ext('xy', [[.004, -.004], [.004, .006], [.022, .010], [.044, .034], [.058, .048], [.080, .050], [.080, .030], [.060, .022], [.034, -.002]], -.0100, .0100, { r: .008, b: .0025 }), 'steelDark'); K.a(box(.032, .052, .046, .006), 'steelDark', .086, .034, 0); });
    } else {
      K.a(lat([[.0076, .049], [.0275, .049], [.0295, .051], [.0295, .067], [.0280, .069], [.0235, .069], [.0225, .067], [.0225, .056], [.0076, .056]], 'y', 40), 'steelDark'); K.bolt(0, .0570, 0, 'y', .0064, 'zinc', .007); K.a(cyl(.0040, .008, 'y', .0036, 12), 'steel', 0, .0670, 0);
      K.a(ext('xz', [[-.018, -.016], [-.026, .004], [-.044, -.020], [-.042, -.052], [-.022, -.084], [-.002, -.090], [.010, -.080], [.008, -.066], [-.010, -.062], [-.026, -.044]], .0500, .0580, { r: .008, b: .002 }), 'steelDark'); K.a(cyl(.0044, .026, 'y', .0044, 16), 'steel', -.003, .070, -.077); cepy = [K.pt(-.003, .0690, -.077)];
      K.a(loft([[-.018, .050, .064, .018, 0], [-.040, .049, .063, .026, .004], [-.056, .036, .056, .033, .010], [-.068, .020, .054, .036, .012], [-.088, .016, .054, .037, .012], [-.093, .020, .050, .035, .012]].map(([d, y0, y1, w, c]) => [[d, y0, c - w], [d, y1, c - w], [d, y1, c + w], [d, y0, c + w]]), { crease: .5 }), 'steelDark');
    }
    oko(K, .070, .121, zl + .013, 'z'); cepy.push(K.pt(.070, .121, zl + .013)); }); });
  if (ko) K.a(tube([ko, [ko[0] - .012, ko[1] + .001, ko[2] + .006], [.578, .496, .312], [.571, .508, .262], [.590, .548, .228]], .0042, { m: 8 }), 'black'), konec(K, [.571, .508, .262], [.590, .548, .228], .0046); // vodiče spínače ke svazku startéru
  return cepy;
}
// pracovní váleček spojky na patce zvonu za řadicí jednotkou, s odvzdušňovacím šroubem a přípojkou (V34-2678, S30-0140, S30-0141, N30-10139)
function valecek(K, t) {
  const [x, y] = T[t].val, z = .200; K.a(ext('xy', [[x - .039, .462], [x + .039, .462], [x + .039, y + .012], [x + .024, y + .025], [x - .024, y + .025], [x - .039, y + .012]], .146, z, { r: .008, b: .002 }), 'alu');
  K.a(ext('xy', [[x - .049, y], [x - .046, y - .009], [x - .022, y - .0165], [x + .022, y - .0165], [x + .046, y - .009], [x + .049, y], [x + .046, y + .009], [x + .022, y + .0165], [x - .022, y + .0165], [x - .046, y + .009]], z + .0004, z + .0100, { r: .005, b: .0012 }), 'black'); for (const q of [-1, 1]) K.bolt(x + q * .036, y, z + .0112, 'z', .0062, 'zinc', .007);
  K.a(lat([[0, z + .009], [.0195, z + .009], [.0195, z + .017], [.0168, z + .020], [.0168, z + .062], [.0148, z + .066], [.0148, z + .092], [.0128, z + .096], [0, z + .096]], 'z', 32), 'black', x, y, 0);
  K.a(cyl(.0076, .026, 'y', .0066, 18), 'black', x - .003, y + .022, z + .052); K.a(cyl(.0056, .005, 'y', .0056, 6), 'zinc', x - .003, y + .0370, z + .052); K.a(cyl(.0046, .012, 'y', .0040, 14), 'rubber', x - .003, y + .0445, z + .052);
  K.a(cyl(.0088, .0230, 'y', .0088, 20), 'black', x + .002, y + .0215, z + .082); K.a(cyl(.0102, .004, 'y', .0102, 20), 'steel', x + .002, y + .0300, z + .082);
  K.a(tube([[x + .002, y + .030, z + .082], [x + .004, y + .056, z + .080], [x + .018, y + .084, z + .060], [.840, .630, .236], [.876, .628, .228], [.950, .594, .245], [1.055, .574, .290], [1.110, .598, .350], [1.135, .638, .388], [1.158, .655, .398], [1.180, .655, .398]], .0044, { m: 7, n: 50 }), 'black'); konec(K, [1.158, .655, .398], [1.180, .655, .398], .0058, 'steel');
}
// řadicí jednotka šestistupňové převodovky: víko na dvou šroubech, aretační šroub, páka s oknem a závažím, lomená volicí páka (S34-0858, N34-10054, N34-10061, N34-11099)
function razeni6(K) { let cepy; const T = [.65, .76], F = [.76, -.65], b = (p, q, y) => y === undefined ? [T[0] * p + F[0] * q, T[1] * p + F[1] * q] : [T[0] * p + F[0] * q, y, T[1] * p + F[1] * q]; // T = osa trubky volicí páky, F = kolmo k ní dozadu
  K.a(cyl(.0145, .040, 'z', .0145, 24), 'alu', .690, .466, .2520); K.a(cyl(.0125, .004, 'z', .0125, 22), 'zinc', .690, .466, .2738); K.a(cyl(.0108, .011, 'z', .0108, 6), 'zinc', .690, .466, .2810);
  K.fr([.712, .461, .214], [.95, .22, 0], [0, 0, 1], () => {
    K.a(lat([[0, -.034], [.041, -.034], [.036, .012], [0, .012]], 'y', 36), 'alu'); K.a(ext('xz', [b(-.053, -.010), b(-.022, -.036), b(.022, -.036), b(.053, -.010), b(.053, .010), b(.022, .040), b(-.022, .036), b(-.053, .010)], .012, .021, { r: .013, b: .0015 }), 'alu'); for (const q of [-1, 1]) K.bolt(...b(q * .040, 0, .021), 'y', .0066, 'zinc', .007);
    K.a(lat([[0, .020], [.026, .020], [.024, .034], [.018, .040], [.0135, .042], [.0125, .044], [0, .044]], 'y', 32), 'alu'); K.a(lat([[.0080, .043], [.0130, .043], [.0110, .046], [.0080, .046]], 'y', 28), 'rubber'); K.a(cyl(.0083, .034, 'y', .0083, 20), 'steel', 0, .058, 0); K.a(cyl(.0105, .014, 'y', .0100, 22), 'steelDark', -.036, .024, .012);
    // trubka volicí páky na rameni víka
    K.in(...b(.024, .036, .068), 0, Math.atan2(-T[1], T[0]), 0, () => { K.a(cyl(.0112, .050, 'x', .0112, 26), 'alu'); K.a(cyl(.0056, .004, 'x', .0056, 16), 'steelDark', -.0265, 0, 0); K.a(ext('xy', [[-.016, 0], [-.030, -.047], [-.006, -.050], [.018, -.047], [.018, 0]], -.0060, .0060, { r: .005, b: .0015 }), 'alu'); });
    K.a(loft([[.049, -.001, .062], [.049, .018, .060], [.052, .036, .068], [.050, .046, .088], [.041, .056, .115], [.037, .064, .140], [.037, .067, .151]].map(([p, q, y], i, L) => { const [, q0, y0] = L[Math.max(0, i - 1)], [, q1, y1] = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(q1 - q0, y1 - y0), w = i % 6 ? .0095 : .0065, nq = -(y1 - y0) / l * w, ny = (q1 - q0) / l * w; return [b(p - .002, q - nq, y - ny), b(p - .002, q + nq, y + ny), b(p + .002, q + nq, y + ny), b(p + .002, q - nq, y - ny)]; }), { crease: .7 }), 'steelDark');
    const ab = Math.atan2(-T[1], T[0]), [px, py, pz] = b(.024, .064, .141); K.in(...b(.024, .064, .141), 0, ab, 0, () => { K.a(cyl(.0042, .027, 'x', .0042, 16), 'steel', .0025, 0, 0); K.a(box(.016, .033, .033, .006), 'black2'); K.a(cyl(.0066, .0186, 'x', .0066, 18), 'steelDark'); }); K.in(...b(.045, .002, .064), 0, ab, 0, () => K.a(box(.0132, .0095, .0125, .001), 'black'));
    // páka řazení: náboj, rameno s trojúhelníkovým oknem k čepu bovdenu, kulisa a závaží
    for (const [h0, h1, r0] of [[.0545, .0580, .030], [.0700, .0735, .012], [.0545, .0735, .030]]) K.a(ext('xz', oblouk(r0, h1 - h0 > .01 ? .034 : .0525, .864 - .5, .864 + .5), h0, h1, { r: 0, b: 0 }), 'steelDark');
    K.a(lat([[.0083, .060], [.0160, .060], [.0160, .0800], [.0145, .0815], [.0083, .0815]], 'y', 28), 'steelDark'); K.bolt(0, .0820, 0, 'y', .0066, 'zinc', .007); K.a(cyl(.0042, .009, 'y', .0038, 12), 'steel', 0, .0925, 0);
    K.a(ext('xz', [[.013, .012], [-.013, .011], [-.026, -.062], [-.021, -.080], [-.003, -.081], [.006, -.069], [.030, -.047], [.028, -.032], [.017, -.006]], .0680, .0780, { r: .008, b: .002, holes: [[[[-.010, -.056], [.015, -.041], [.003, -.018]], .004]] }), 'steelDark');
    K.a(loft([[.022, -.040, .010, .070, .0775], [.036, -.046, .010, .071, .088], [.056, -.043, .010, .069, .092], [.076, -.034, .012, .066, .092]].map(([x, z, w, y0, y1]) => [[x, y0, z - w], [x, y1, z - w], [x, y1, z + w], [x, y0, z + w]]), { crease: .5 }), 'steelDark'); K.a(box(.036, .040, .044, .006), 'steelDark', .094, .080, -.030);
    K.a(cyl(.0052, .024, 'y', .0052, 16), 'steel', -.012, .088, -.066); cepy = [K.pt(-.012, .0885, -.066), K.pt(px, py, pz)]; });
  return cepy;
}
// plný váleček mezi dvěma body
const valec = (K, a, b, r, mat) => { const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d); K.fr(a, d, [-d[2], 0, d[0]], () => K.a(cyl(r, l, 'x', r, 18), mat, l / 2, 0, 0)); };
// bovdeny řazení a volby: oka na čepech pák, pružiny a prachovky, opěrka na převodovce a lanka k tunelu (S34-0985, N34-1821)
function lanka(K, t, [A, B]) {
  const s = t === '02Q', zn = t === '0A4' ? 1 : -1, zo = .5 * (A[2] + B[2]) - .006, ya = .556, yb = .592, yt = yb + .026, y0 = s ? .522 : .486; // zn = na které straně je bovden řazení
  K.a(ext('zy', [[zo - .040, y0 - .004], [zo + .046, y0 - .004], [zo + .044, yt], [zo - .038, yt - .004]], .872, .877, { r: .012, b: .0008 }), 'zinc'); K.a(ext('zy', [[zo - .038, yt - .006], [zo + .044, yt - .003], [zo + .044, yt], [zo - .038, yt - .002]], .862, .877, { r: 0, b: 0 }), 'zinc'); K.a(box(.050, .004, .070, .001), 'zinc', .852, y0, zo); for (const q of [-.022, .022]) { K.a(cyl(.0105, .010, 'y', .0105, 20), 'rubber', .848, y0 - .005, zo + q); K.bolt(.848, y0 + .0025, zo + q, 'y', .0066, 'zinc', .007); }
  [[A, ya, zn * .022], [B, yb, -zn * .022]].forEach(([p, y, d], i) => { const o = [.8745, y, zo + d], j = zn > 0 ? i : 1 - i, q = u => p.map((v, k) => v + (o[k] - v) * u); K.a(cyl(.0150, .020, 'x', .0150, 26), 'black', ...o);
    if (!i) oko(K, ...p, 'y', Math.atan2(p[2] - o[2], o[0] - p[0])); { K.a(vlna([q(.08), q(.21), q(.34)], .0074, { rib: .0052, dep: .45, m: 10 }), 'steel'); valec(K, q(.33), q(.39), .0094, 'black'); valec(K, q(.38), q(.50), .0042, 'steel'); valec(K, q(.452), q(.475), .0108, 'rubber'); K.a(vlna([q(.46), q(.70), q(.94)], .0098, { rib: .0066, dep: .30, m: 12 }), 'rubber'); }
    K.a(tube([[.884, o[1], o[2]], ...(t.startsWith('0AF') ? [[.930, o[1] - .006, o[2] - .012], [1.010, .520 - j * .008, .112 - j * .026], [1.090, .478 - j * .010, .062 - j * .030]] : [[.935, o[1] - .008, o[2] - .004], [1.010, .524 - j * .008, .152 - j * .026], [1.090, .490 - j * .010, .120 - j * .028]]), [1.180, .436 - j * .006, .046 - j * .030], [1.290, .428 - j * .005, .040 - j * .030], [1.420, .4100 - j * .003, .034 - j * .029], [1.550, .3975, .024 - j * .028], [1.676, .3845, .018 - j * .028]], .0066, { m: 8, n: 46 }), 'black'); konec(K, [1.550, .3975, .024 - j * .028], [1.676, .3845, .018 - j * .028], .0072, 'steel'); K.a(tube([[1.300, .4265 - j * .005, .0395 - j * .030], [1.420, .4100 - j * .003, .034 - j * .029], [1.500, .4025 - j * .001, .0285 - j * .0285]], .0098, { m: 12, n: 10 }), 'rubber'); for (const [a, b] of [[[1.296, .4270 - j * .005, .0397 - j * .030], [1.306, .4256 - j * .005, .0390 - j * .030]], [[1.496, .4028 - j * .001, .0288 - j * .0286], [1.506, .4018 - j * .001, .0281 - j * .0284]]]) valec(K, a, b, .0104, 'rubber'); }); // v tunelu mají lanka tlumicí rukáv a končí v tělese řazení; u dieselů vedou vlevo kolem katalyzátoru
  if (s) { K.a(cyl(.0090, .044, 'x', .0100, 18), 'black', .617, .534, .124); K.a(tube([[.598, .534, .124], [.584, .556, .140], [.588, .584, .178], [.604, .600, .220], [.650, .603, .256], [.740, .603, .264], [.820, .609, .264], [.850, .6120, .264], [.885, .6160, .252], [.950, .594, .245], [1.055, .574, .290], [1.110, .598, .350], [1.135, .638, .388], [1.158, .655, .398], [1.180, .655, .398]], .0044, { m: 7, n: 56 }), 'black'); konec(K, [1.158, .655, .398], [1.180, .655, .398], .0058, 'steel'); return; } // vedení jde před řadicí jednotkou doleva a teprve potom dozadu (S34-0826)
  valecek(K, t);
}

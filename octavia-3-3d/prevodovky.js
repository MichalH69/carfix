// Převodovky Octavie III: pětistupňová 0AH (1.2 TSI 63 kW, 1.6 MPI), šestistupňová 0AJ (1.2 TSI 77 kW), šestistupňová 02S (1.4 a 1.8 TSI), pětistupňová 0A4 (1.6 TDI) a šestistupňová 02Q (2.0 TDI).
// Příruby k motoru: A34-11049 (motory EA211), S34-0892 (1.6 TDI a 1.8 TSI), N34-11723 a S34-0878 (2.0 TDI). Délky a dělicí roviny: řezy A34-0322, N34-1508, S34-0981, S34-0815, S34-0853.
// Tvar skříní, vík a řazení: N34-0843, A34-0289, N34-10144 (0AH); N34-10947 (0AJ); S00-0266, S00-0267, S34-1200, N34-11722 (02S); S00-0224, S34-0990 (0A4); S00-0245, N34-10038, N34-10052, N34-10054, S34-1219 (02Q).
// Uložení: N10-10696, A34-11053, N34-1828 (0AH, 0AJ), A10-11521 (02S, 0A4), A10-11518 (02Q); kyvná vzpěra A10-11615; poloosy S40-0280; kryt kloubu N34-11369.
import { cyl, lat, sph, ext as profil, loft, ring, ohni, V } from './stavba.js';
import { box, rovne, tube, vlna } from './pomucky.js';
import { X0 as KX, Y0 as KY, ZS, DIF, KP, VZPERA, ULOZENI_L } from './rozmery.js';
import { MOTORY } from './motory-udaje.js';

const PI = Math.PI, PI2 = PI * 2;
// Skříně jsou kreslené v soustavě výkresů: klika v bodě [X0, Y0], příruba k motoru v rovině Z. Do auta je natočí a posune vAute() tak, aby rozvodovka ležela na DIF.
const X0 = .740, Y0 = .400, Z = .072;
const plocha = P => P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
const ext = (p, P, a, b, o = {}) => rovne(profil(p, o.holes && plocha(P) < 0 ? P.slice().reverse() : P, a, b, { cs: o.holes ? 6 : 4, ...o }), p, a, b); // méně dílků na rohu šetří trojúhelníky; obrys s otvory musí jít proti směru hodin
const zrc = L => L.map(([u, v, ...z]) => [630 - u, v, ...z]); // výkres S34-0878 je kreslený od převodovky, proto zrcadlení
// c = klikový hřídel ve výkresu, s = metry na bod výkresu, P = obrys příruby [u, v, zaoblení], B = šrouby [u, v, poloměr nálitku], k = vnitřní kružnice zvonu [u, v, r],
// S = které dva šrouby drží i startér, st = osa startéru, auto = výkres už je v poloze, jak převodovka leží v autě
const PRIRUBY = {
  EA211: { c: [226, 147], s: 1.466e-3, k: [229, 146, 100], auto: 1, st: [333, 122], S: [3, 4],
    P: [[143, 54, 3], [145, 43, 4], [153, 39, 4], [236, 20, 6], [250, 20, 6], [262, 34, 5], [290, 42, 5], [300, 50, 4], [303, 62, 5], [314, 68, 5], [326, 74, 6], [329, 84, 6], [326, 92, 4], [331, 104, 8], [335, 122, 10], [338, 140, 6], [347, 146, 6], [349, 157, 6], [343, 166, 5], [339, 180, 8], [336, 194, 8], [333, 206, 5], [329, 217, 6], [316, 224, 5], [311, 240, 8], [294, 246, 8], [286, 256, 6], [276, 264, 6], [262, 270, 6], [248, 270, 5], [180, 270, 5], [168, 267, 5], [146, 262, 6], [143, 250, 5], [137, 238, 8], [130, 218, 8], [118, 208, 6], [117, 194, 6], [124, 184, 6], [126, 165, 10], [125, 146, 10], [123, 126, 6], [111, 118, 6], [110, 104, 6], [120, 98, 6], [128, 98, 8], [136, 80, 10]],
    B: [[120, 110, 7], [150, 48, 7.5], [240, 28, 7.5], [314, 79.5, 7.5], [336.5, 153, 7.5], [319, 208, 6.5], [255, 258, 6.5], [155, 252, 6.5], [126.5, 199, 7]],
    okna: [[[[164, 43], [222, 29], [224, 41], [204, 45], [184, 51], [170, 60], [164, 64]], 2], [[[168, 240], [184, 243], [205, 250], [238, 254], [238, 262], [182, 262], [170, 256]], 2]] },
  '0A4': { c: [673, 735], s: 1.4e-3, k: [673, 735, 102], st: [782.3, 697.9], S: [2, 3],
    P: [[576, 628, 5], [582, 618, 5], [600, 611, 5], [684, 592, 5], [698, 600, 5], [708, 624, 5], [760, 645, 5], [776, 652, 5], [784, 690, 6], [786, 718, 5], [802, 736, 5], [808, 762, 4], [806, 786, 4], [784, 806, 5], [752, 826, 5], [730, 850, 5], [708, 862, 5], [692, 860, 4], [640, 864, 4], [604, 858, 5], [598, 836, 5], [598, 816, 5], [574, 812, 5], [558, 800, 5], [562, 786, 5], [572, 752, 6], [576, 700, 6]],
    B: [[586, 634, 7], [687, 607, 7], [763, 658, 7], [790, 736, 7], [772, 797, 7], [707, 849, 7], [611, 843, 7], [570, 798, 7]],
    okna: [[[[596, 629], [614, 622], [621, 641], [604, 645]], 2], [[[620, 621], [655, 609], [660, 627], [628, 636]], 2], [[[583, 645], [599, 656], [585, 673]], 2]] },
  '02Q': { c: [315, 1312], s: .86e-3, k: [315, 1312, 181], st: [504.5, 1246.9], S: [6, 7],
    P: zrc([[300, 1075], [470, 1128], [470, 1230], [500, 1270], [508, 1340], [492, 1400], [503, 1420], [484, 1433], [452, 1470], [448, 1515], [420, 1522], [255, 1522], [225, 1490], [195, 1470], [185, 1435], [165, 1445], [142, 1430], [130, 1410], [128, 1360], [100, 1330], [100, 1305], [118, 1295], [138, 1220], [140, 1175], [165, 1162], [185, 1165], [235, 1120], [272, 1110]]),
    B: zrc([[295, 1098, 11.5], [453, 1140, 11.5], [484, 1413, 12], [433, 1501, 11], [256, 1505, 11], [147, 1417, 11], [117, 1317, 12], [157, 1181, 12]]),
    okna: [[zrc([[312, 1096], [440, 1127], [442, 1151], [456, 1168], [452, 1174], [406, 1143], [356, 1127], [312, 1116]]), 3]] }
};
// D = osa rozvodovky, sp = dělicí rovina skříní, zb = konec zvonu, zs = konec skříně s převody, zk = konec víka, rd = poloměr skříně nad stálým převodem, pp, pl = čelo pravé a levé příruby poloosy, vez = osa řadicí jednotky [x, z], val = osa válečku spojky [x, y],
// G = řez skříně s převody u dělicí roviny, H = u víka, S = šrouby obou skříní, vika = laloky víka [x, y, r, konec z]
const T = {
  '0AH': { vez: [.695, .262], val: [.795, .512], D: [.927, .402], sp: .201, zb: .160, zs: .382, zk: .438, rd: .090, zebD: 10, pp: .004, pl: .262,
    G: [[.650, .318], [.697, .287], [.846, .297], [.873, .325], [.873, .452], [.850, .477], [.728, .471], [.668, .441], [.643, .400]], H: [[.655, .345], [.690, .317], [.822, .317], [.854, .345], [.860, .440], [.842, .472], [.712, .470], [.668, .448], [.653, .415]],
    S: [[.717, .473], [.823, .488], [.891, .492], [.940, .490], [.993, .467], [1.025, .425], [1.022, .373], [.991, .3255], [.938, .296], [.883, .288], [.835, .285], [.794, .281], [.7535, .276], [.692, .274], [.636, .318], [.629, .363], [.6555, .435]],
    vika: [[X0 - .004, Y0 - .002, .062, .438], [.807, .398, .040, .414]] },
  '0A4': { vez: [.672, .278], val: [.770, .522], D: [.925, .376], sp: .197, zb: .166, zs: .380, zk: .418, rd: .104, zebD: 22, pp: .034, pl: .270,
    G: [[.650, .330], [.692, .294], [.836, .286], [.872, .312], [.874, .440], [.850, .475], [.700, .478], [.662, .452], [.646, .400]], H: [[.664, .345], [.694, .326], [.832, .324], [.854, .345], [.854, .418], [.826, .446], [.796, .470], [.692, .475], [.666, .446]],
    S: [[.672, .474], [.716, .490], [.772, .490], [.826, .490], [.876, .492], [.912, .4905], [.946, .490], [.979, .477], [1.006, .456], [1.025, .427], [1.036, .394], [1.036, .359], [1.026, .326], [1.007, .298], [.979, .276], [.945, .264], [.908, .262], [.862, .268], [.810, .270], [.750, .272], [.690, .280], [.646, .313], [.633, .360], [.640, .424]],
    vika: [] },
  '02Q': { f: '02Q', D: [.928, .374], sp: .174, zb: .146, zs: .356, zk: .402, rd: .112, zebD: 16, sest: 1, pp: .012, pl: .282,
    hridele: [[X0, Y0, .056, .047, .402], [X0 + .045, Y0 - .069, .058, .050, .400], [X0 + .078, Y0 + .043, .061, .053, .384], [.690, .318, .034, .026, .336]] } // hnací, 5./6. stupeň, 1. až 4. stupeň, zpátečka [x, y, r stěny, r víčka, konec z]
};
T['0AJ'] = { ...T['0AH'], zs: .350, zk: .442, vika: [[X0 - .004, Y0 - .002, .0430, .4420], [.8070, .3980, .0400, .4405]] }; // stejná skříň, pátý a šestý stupeň pod hlubokým litým víkem
const VIKO02S = [[-.078, -.006], [-.078, -.066], [-.067, -.074], [-.048, -.087], [.062, -.088], [.095, -.068], [.108, -.038], [.108, -.010], [.088, .014], [.073, .029], [.052, .032], [.034, .050], [-.031, .050], [-.046, .036], [-.067, .000]].map(([x, y]) => [X0 + x, Y0 + y + .004]); // obrys víka 02S (S00-0267)
T['02S'] = { ...T['0A4'], zs: .360, zk: .459, H: VIKO02S }; // příbuzná 0A4, pátý a šestý stupeň na hnacím hřídeli pod velkým víkem

// údaje o převodovce k motoru m: f = příruba, a, k = natočení a měřítko, kterými se výkres vejde na osu kliky a osu DIF, Rp = poloměr příruby poloosy (klouby 100 nebo 107 mm)
const typ = m => {
  const pr = T[m.pr] ? m.pr : '0AH', D = T[pr].D, f = T[pr].f || (!m.ben || m.id === '18-132' ? '0A4' : 'EA211'), a = Math.atan2(DIF[1] - KY, DIF[0] - KX) - Math.atan2(D[1] - Y0, D[0] - X0), k = Math.hypot(DIF[1] - KY, DIF[0] - KX) / Math.hypot(D[1] - Y0, D[0] - X0);
  return { pr, f, a, k, sf: PRIRUBY[f].auto ? PRIRUBY[f].s / k : PRIRUBY[f].s, Rp: !m.ben || m.id === '18-132' ? .0540 : .0505 };
};
const vAute = (K, t, fn) => K.in(KX, KY, ZS, 0, 0, t.a, () => K.in(-X0 * t.k, -Y0 * t.k, -Z, 0, 0, 0, fn, [t.k, t.k, 1]));
const naAuto = (t, [x, y, z]) => { const p = (x - X0) * t.k, q = (y - Y0) * t.k, c = Math.cos(t.a), s = Math.sin(t.a); return [KX + p * c - q * s, KY + p * s + q * c, z - Z + ZS]; }; // bod převodovky v souřadnicích auta
const auto = (t, u, v) => { const F = PRIRUBY[t.f], x = -(u - F.c[0]) * F.s, y = -(v - F.c[1]) * F.s, c = Math.cos(t.a), s = Math.sin(t.a); return F.auto ? [X0 + (x * c + y * s) / t.k, Y0 + (y * c - x * s) / t.k] : [X0 + x, Y0 + y]; }; // bod výkresu příruby v soustavě převodovky
// vzdálenost obrysu od středu ve směru úhlu a
const dosah = (P, c, a) => { const dx = Math.cos(a), dy = Math.sin(a); let m = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length], x1 = p[0] - c[0], y1 = p[1] - c[1], ex = q[0] - p[0], ey = q[1] - p[1], d = dx * ey - dy * ex; if (Math.abs(d) < 1e-9) return; const t = (x1 * ey - y1 * ex) / d, w = (x1 * dy - y1 * dx) / d; if (t > 0 && w >= -1e-6 && w <= 1.000001) m = Math.max(m, t); }); return m; };
const obal = Q => { const p = Q.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), pul = L => { const h = []; for (const q of L) { while (h.length > 1 && cr(h.at(-2), h.at(-1), q) <= 0) h.pop(); h.push(q); } h.pop(); return h; }; return [...pul(p), ...pul(p.reverse())]; };
const kruh = (c, r, n = 24) => Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos(i / n * PI2), c[1] + r * Math.sin(i / n * PI2)]);
const N = 96, C = [.756, .388]; // řezy skříní se berou paprsky z bodu C
const vyhlad = (R, k) => R.map((_, i) => { let q = 0; for (let j = -k; j <= k; j++) q += R[(i + j + N) % N]; return q / (2 * k + 1); });
const paprsky = (P, k = 1) => vyhlad(Array.from({ length: N }, (_, i) => dosah(P, C, i / N * PI2)), k);
const rez = (z, f) => Array.from({ length: N }, (_, i) => { const a = i / N * PI2, q = f(i); return [C[0] + q * Math.cos(a), C[1] + q * Math.sin(a), z]; });
const smer = (x, y) => (Math.round(Math.atan2(y - C[1], x - C[0]) / PI2 * N) + N) % N; // číslo paprsku k bodu
// plný váleček mezi dvěma body
const valec = (K, a, b, r, mat) => { const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d); K.fr(a, d, [-d[2], 0, d[0]], () => K.a(cyl(r, l, 'x', r, 18), mat, l / 2, 0, 0)); };
const konec = (K, a, b, r, mat = 'black') => { const L = Math.hypot(...b.map((v, i) => v - a[i])), u = b.map((v, i) => (v - a[i]) / L); valec(K, b.map((v, i) => v - u[i] * .003), b.map((v, i) => v + u[i] * .0008), r, mat); }; // uzavře konec trubky, a = předposlední bod
// celá převodovka se vším, co na ní drží
export function prevodovka(K, m, o = {}) {
  const t = typ(m), G = T[t.pr]; let cepy;
  vAute(K, t, () => {
    K.p('prevodovka'); const obrys = r => paprsky(obal(G.hridele.flatMap(([x, y, q]) => kruh([x, y], q + r, 40)))), Gs = G.sest ? obrys(.006) : paprsky(G.G), Hs = G.sest ? obrys(-.004) : paprsky(G.H);
    const stena = (i, z) => { const w = Math.min(1, Math.max(0, (z - G.sp) / (G.zs - G.sp))); return Gs[i] + (Hs[i] - Gs[i]) * w; }; // poloměr stěny skříně s převody
    zvon(K, t, G, Gs); vypinani(K, G); lem(K, G); rozvodovka(K, t, G); hrdlo(K, t);
    (G.sest ? skrin6 : skrin5)(K, G, t, stena, zebra(K, stena)); starter(K, t); cepy = (G.sest ? razeni6 : razeni5)(K, t); valecek(K, t, G); operka(K, t, cepy);
  });
  patky(K, t); lanka(K, t, cepy); spojka(K, t, m, G); ulozeni(K, t); kyvnaVzpera(K); poloosy(K, t, G);
}
// příruba k motoru, dutý zvon spojky a jeho žebra
function zvon(K, t, G, Gs) {
  const F = PRIRUBY[t.f], s = t.sf, P = F.P.map(([u, v, r]) => [...auto(t, u, v), (r ?? 8) * s]), [kx, ky] = auto(t, F.k[0], F.k[1]), kr = F.k[2] * s;
  K.a(ext('xy', P, Z, Z + .011, { r: .006, b: 0, holes: [[Array.from({ length: 64 }, (_, i) => { const a = i / 64 * PI2, q = Math.min(kr, dosah(P, [kx, ky], a) - .0035); return [kx + q * Math.cos(a), ky + q * Math.sin(a)]; }), 0], ...(F.okna || []).map(([q, r]) => [q.map(([u, v]) => auto(t, u, v)), r * s])] }), 'alu');
  for (const [q, r] of F.okna || []) { const U = q.map(([u, v]) => auto(t, u, v)); K.a(loft([.0108, .0186].map(d => U.map(([x, y]) => [x, y, Z + d])), { cap: false, crease: .3 }), 'shield'); K.a(ext('xy', U, Z + .0186, Z + .0196, { r: r * s, b: 0 }), 'aluDark'); } // okna příruby jsou slepé kapsy
  for (const [i, [u, v, r]] of F.B.entries()) if (!F.S.includes(i)) { const [x, y] = auto(t, u, v), q = Math.max(.0088, r * s); K.a(cyl(q * 1.15, .034, 'z', q, 22), 'alu', x, y, Z + .0185); K.bolt(x, y, Z + .0358, 'z', .0090, 'zinc', .009); }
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
function vypinani(K, G) {
  const z = G.zb - .008; K.a(cyl(.0115, z - Z - .016, 'z', .0115, 22), 'steel', X0, Y0, (z + Z + .016) / 2); for (let i = 0; i < 16; i++) { const a = i / 16 * PI2; K.a(box(.0020, .0016, .032, 0), 'steelDark', X0 + Math.cos(a) * .0118, Y0 + Math.sin(a) * .0118, Z + .036, 0, 0, a); }
  if (G.sest) { K.p('valecek-spojky'); K.a(lat([[.018, z - .026], [.034, z - .026], [.037, z - .023], [.037, z - .017], [.041, z - .015], [.041, z], [.018, z], [.018, z - .026]], 'z', 40), 'black', X0, Y0, 0); K.a(lat([[.018, z - .032], [.030, z - .032], [.032, z - .026], [.018, z - .026], [.018, z - .032]], 'z', 36), 'steelDark', X0, Y0, 0); for (const a of [1.75, 3.55, 5.75]) { const c = Math.cos(a), s = Math.sin(a); K.a(cyl(.0085, .0096, 'z', .0085, 14), 'black', X0 + c * .0465, Y0 + s * .0465, z - .0046); K.a(box(.0140, .0150, .0096, 0), 'black', X0 + c * .0395, Y0 + s * .0395, z - .0046, 0, 0, a); K.bolt(X0 + c * .0465, Y0 + s * .0465, z - .0100, '-z', .0050, 'zinc', .006); } K.a(tube([[X0 - .026, Y0 + .028, z - .012], [.660, .496, z - .012], [.626, .534, z - .014]], .0070, { m: 12 }), 'black'); K.p('prevodovka'); return; }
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
function rozvodovka(K, t, G) { const v = t.Rp - .0505, l = G.pl - .262;
  const { D, rd, sp, zb } = G, F = PRIRUBY[t.f], [kx, ky] = auto(t, F.k[0], F.k[1]), k = (z, r) => ring('z', [...D, z], r, r, 2, 52), n = G.zebD, q = Math.hypot(D[0] - kx, D[1] - ky) - F.k[2] * t.sf - .001, e = Math.min(.050, q + .004), am = Math.atan2(ky - D[1], kx - D[0]);
  K.a(loft([k(.046, .0335), k(.052, Math.min(.0345, q)), k(Z + .010, Math.min(.0420, q)), k(zb - .014, e), k(zb - .003, Math.max(e, rd * .52)), k(sp - .024, rd * .90), k(sp - .016, rd * .98), k(sp - .008, rd)], { crease: .6 }), 'alu');
  K.a(loft([k(sp + .004, rd), k(.219, rd * .985), k(.230, rd * .94), k(.2345, rd * .84), k(.2370 + l * .3, .056), k(.2470 + l, .048), k(.2500 + l, .042)], { crease: .6 }), 'alu');
  for (let i = 0; i < n; i++) { const a = (i + .5) / n * PI2; K.in(...D, 0, 0, 0, a, () => { if (Math.cos(a - am) < .30) K.a(ext('xz', [[.032, .054], [.046, .056], [.052, .086], [rd * .70, zb - .034], [rd * .965, sp - .030], [rd + .004, sp - .010], [rd * .7, sp - .010], [.036, zb - .014]], -.0019, .0019, { r: 0, b: 0 }), 'alu'); K.a(ext('xz', [[.044, .2455], [.052, .2435], [rd * .86, .2385], [rd * .985, .230], [rd + .002, sp + .008], [rd * .6, sp + .008]], -.0018, .0018, { r: 0, b: 0 }), 'alu'); }); }
  if (n > 12) K.a(lat([[rd * .76, .234], [rd * .80, .234], [rd * .80, .2405], [rd * .76, .2405], [rd * .76, .234]], 'z', 52), 'alu', ...D, 0);
  K.a(lat([[0, G.pp + .0025], [.030, G.pp + .0025], [.032, G.pp], [.0495 + v, G.pp], [.0505 + v, G.pp + .001], [.0505 + v, G.pp + .0085], [.0495 + v, G.pp + .0095], [.0370, G.pp + .0110], [.0350, G.pp + .0140], [.0320, .0480], [0, .0490]], 'z', 44), 'steelDark', ...D, 0); K.a(lat([[0, .246 + l], [.0300, .246 + l], [.0330, .2500 + l], [.0495 + v, .2525 + l], [.0505 + v, .2535 + l], [.0505 + v, .2610 + l], [.0495 + v, .2620 + l], [.032, .2620 + l], [.030, .2595 + l], [0, .2595 + l]], 'z', 44), 'steelDark', ...D, 0);
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI2 + .3, x = D[0] + Math.cos(a) * .043, y = D[1] + Math.sin(a) * .043; for (const z of [G.pp - .0002, G.pl + .0002]) K.a(cyl(.0046, .0008, 'z', .0046, 14), 'pit', x, y, z); }
  K.a(cyl(.0125, .006, 'z', .0125, 6), 'zinc', D[0] + .030, D[1] - rd * .70, .2405); K.a(cyl(.0060, .001, 'z', .0060, 6), 'pit', D[0] + .030, D[1] - rd * .70, .2440); // vypouštěcí šroub
}
// žebra na stěně skříně: podélné na paprsku i, příčné mezi paprsky i0 a i1
const zebra = (K, stena) => ({
  podel: (i, a, b, h = .006, w = .0021) => K.a(loft([a, (a + b) / 2, b].map(z => { const al = i / N * PI2, r = stena(i, z), c = Math.cos(al), s = Math.sin(al); return [[r - .006, -w], [r + h, -w * .7], [r + h, w * .7], [r - .006, w]].map(([q, e]) => [C[0] + c * q - s * e, C[1] + s * q + c * e, z]); }), { crease: .4 }), 'alu'),
  pricne: (i0, i1, z, h = .006, w = .0021) => K.a(loft(Array.from({ length: i1 - i0 + 1 }, (_, j) => { const i = (i0 + j + N) % N, al = i / N * PI2, r = stena(i, z), c = Math.cos(al), s = Math.sin(al); return [[r - .006, z - w], [r + h, z - w * .7], [r + h, z + w * .7], [r - .006, z + w]].map(([q, e]) => [C[0] + c * q, C[1] + s * q, e]); }), { crease: .4 }), 'alu') });
// skříň převodovek se dvěma hřídeli: hranatý plášť s žebry na spodku a víko nejvyšších stupňů
function skrin5(K, G, t, stena, zeb) {
  const a4 = t.pr === '0A4', z0 = G.sp, z1 = G.zs, m = 'alu', Rz = (z, d = 0) => rez(z, i => stena(i, z) + d);
  K.a(loft([Rz(z0 + .002, .003), Rz(z0 + .020), Rz((z0 + z1) / 2), Rz(z1 - .012), Rz(z1 - .008, .007), Rz(z1, .008)], { crease: .6 }), m);
  const dn = smer(.705, .30), du = smer(.835, .30); for (const x of [.700, .722, .790, .828]) zeb.podel(smer(x, .305), z0 + .008, z1 - .008, .006); for (const z of [z0 + .070, z0 + .092]) zeb.pricne(dn - 5, du + 4, z, .006); // žebra na spodku
  for (const x of [.700, .760, .822]) zeb.podel(smer(x, .475), z0 + .008, z1 - .008, .004); for (const y of [.350, .405]) zeb.podel(smer(.62, y), z0 + .010, z1 - .010, .005);
  for (const [x, z] of [[.742, z0 + .058], [.742, z0 + .128]]) { const y = C[1] - stena(smer(x, .30), z); K.a(cyl(.0125, .018, 'y', .0140, 22), m, x, y - .001, z); K.bolt(x, y - .010, z, '-y', .0070, 'zinc', .006); } // čepy vidliček zespodu
  // víko: příruba se šrouby, vyklenutá miska a laloky nad pátým stupněm
  const V = i => stena(i, z1) + .008, R = (z, d) => rez(z, i => V(i) + d), s6 = t.pr === '0AJ' || t.pr === '02S', vm = s6 ? 'aluL' : 'steelDark'; K.a(loft([R(z1 + .0005, 0), R(z1 + .0045, 0)], { crease: .5 }), vm);
  if (!s6) for (let k = 0; k < 6; k++) { const i = Math.round((k + .55) / 6 * N) % N, a = i / N * PI2, r = V(i) - .004; K.a(cyl(.0105, .006, 'z', .0105, 20), vm, C[0] + r * Math.cos(a), C[1] + r * Math.sin(a), z1 + .0035); K.bolt(C[0] + r * Math.cos(a), C[1] + r * Math.sin(a), z1 + .0065, 'z', .0058, 'zinc', .006); }
  if (a4) { // víko 0A4 má dva laloky: hranatý nad hnacím hřídelem a menší oblý nad hnaným
    const A = [[.676, .352], [.700, .336], [.770, .336], [.790, .356], [.792, .440], [.774, .462], [.702, .464], [.678, .440]], pl = (P, d, z) => { const c = P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length], [0, 0]); return Array.from({ length: 48 }, (_, i) => { const a = i / 48 * PI2, q = Math.min(dosah(P, c, a), dosah(P, c, a + .10) + .004, dosah(P, c, a - .10) + .004) + d; return [c[0] + q * Math.cos(a), c[1] + q * Math.sin(a), z]; }); };
    K.a(loft([pl(A, .002, z1 + .003), pl(A, 0, z1 + .026), pl(A, -.004, z1 + .034), pl(A, -.012, z1 + .038)], { crease: .6 }), vm); K.a(lat([[0, z1 + .0375], [.024, z1 + .0375], [.026, z1 + .0395], [.022, z1 + .0410], [0, z1 + .0410]], 'z', 36), vm, .735, .400, 0);
    K.a(loft([[.046, .003], [.045, .024], [.041, .031], [.032, .034]].map(([r, h]) => ring('z', [.806, .382, z1 + h], r, r * .98, 2.4, 40)), { crease: .6 }), vm);
  } else if (s6) (t.pr === '02S' ? viko02S : viko6)(K, G, V, z1);
  else { K.a(loft([R(z1 + .004, -.010), R(z1 + .018, -.013), R(z1 + .023, -.018), R(z1 + .025, -.028)], { crease: .6 }), vm); for (const [x, y, r, ze] of G.vika) K.a(lat([[0, z1 + .010], [r + .006, z1 + .010], [r + .004, z1 + .024], [r, ze - .008], [r - .003, ze - .002], [r - .010, ze], [0, ze]], 'z', 44), vm, x, y, 0); }
  // kontrolní šroub oleje na přední stěně, u 0AH a 0AJ nad ním spínač zpětného světla
  const px = (y, z) => C[0] - stena(smer(.60, y), z) * Math.cos(Math.atan2(y - C[1], .156)); K.a(cyl(.0165, .010, 'x', .0165, 24), m, px(.352, .290) - .002, .352, .290); K.a(cyl(.0115, .006, 'x', .0115, 20), 'zinc', px(.352, .290) - .009, .352, .290); K.a(cyl(.0060, .001, 'x', .0060, 6), 'pit', px(.352, .290) - .0125, .352, .290);
  if (t.pr === '0AH' || t.pr === '0AJ') { const [sy, sz] = [.424, .302], sx = px(sy, sz); K.a(cyl(.0135, .010, 'x', .0135, 20), m, sx - .002, sy, sz); K.p('snimac-couvani'); K.a(cyl(.0105, .012, 'x', .0105, 6), 'zinc', sx - .012, sy, sz); K.a(cyl(.0075, .012, 'x', .0075, 18), 'steel', sx - .022, sy, sz); K.a(box(.024, .018, .016, .003), 'black', sx - .036, sy, sz); K.a(box(.008, .014, .012, .002), 'grey', sx - .050, sy, sz); K.p('prevodovka'); }
  if (t.pr === '0AH' || t.pr === '0AJ') { const i = smer(.640, .462), a = i / N * PI2, z = .318, q = stena(i, z); K.fr([C[0] + q * Math.cos(a), C[1] + q * Math.sin(a), z], [Math.cos(a), Math.sin(a), 0], [0, 0, 1], () => { K.a(cyl(.0150, .012, 'x', .0140, 22), m, .002, 0, 0); K.p('snimac-neutralu'); K.a(cyl(.0105, .016, 'x', .0100, 20), 'black', .015, 0, 0); K.a(box(.016, .018, .034, .003), 'black', .020, 0, .012); K.a(box(.012, .013, .010, .002), 'grey', .020, 0, .033); K.a(box(.005, .034, .014, .001), 'black', .0105, 0, 0); K.bolt(.0130, .013, 0, 'x', .0040, 'zinc', .004); K.p('prevodovka'); }); } // snímač neutrální polohy pro start-stop (N34-11273)
}
// 0AJ: hluboké hliníkové víko pátého a šestého stupně, dvě kulatá lůžka ložisek, mezi nimi žebro a u hrany tři svislé výztuhy (N34-1559)
function viko6(K, G, V, z1) { const m = 'aluL', ze = G.zk, R = (z, d) => rez(z, i => V(i) + d), [[ax, ay, ar, az], [bx, by, br, bz]] = G.vika;
  K.a(loft([R(z1 + .0040, .0005), R(z1 + .0085, .0005), R(z1 + .0095, -.0060), R(z1 + .0420, -.0085), R(ze - .0260, -.0110), R(ze - .0190, -.0140), R(ze - .0150, -.0210), R(ze - .0140, -.0320)], { crease: .6 }), m);
  for (const [x, y, r, z] of [[ax, ay, ar, az], [bx, by, br, bz]]) K.a(lat([[0, ze - .0300], [r + .0060, ze - .0300], [r + .0045, ze - .0160], [r + .0020, ze - .0130], [r, z - .0050], [r - .0030, z - .0010], [r - .0070, z], [r - .0120, z], [r - .0140, z - .0030], [.0100, z - .0030], [.0085, z - .0015], [0, z - .0015]], 'z', 44), m, x, y, 0);
  { const l = Math.hypot(bx - ax, by - ay), w = Math.atan2(by - ay, bx - ax); K.in((ax + bx) / 2, (ay + by) / 2, 0, 0, 0, w, () => { K.a(box(l * .7, .0045, .0140, .001), m, 0, 0, ze - .0110); for (const s of [-1, 1]) K.a(box(.0040, .0420, .0100, .001), m, s * l * .02, s * .0300, ze - .0140); }); }
  for (const i of [6, 20, 42, 57, 70, 84]) { const a = i / N * PI2, r = V(i); K.a(loft([[z1 + .0060, .0030], [ze - .0300, -.0050], [ze - .0180, -.0110]].map(([z, d]) => { const c = Math.cos(a), s = Math.sin(a), q = r + d; return [[q - .010, -.0030], [q, -.0022], [q, .0022], [q - .010, .0030]].map(([e, f]) => [C[0] + c * e - s * f, C[1] + s * e + c * f, z]); }), { crease: .4 }), m); }
  for (let k = 0; k < 6; k++) { const i = Math.round((k + .55) / 6 * N) % N, a = i / N * PI2, r = V(i) - .004; K.a(cyl(.0100, .0240, 'z', .0088, 20), m, C[0] + r * Math.cos(a), C[1] + r * Math.sin(a), z1 + .0170); K.bolt(C[0] + r * Math.cos(a), C[1] + r * Math.sin(a), z1 + .0290, 'z', .0056, 'zinc', .0055); } }
// 02S: velké hliníkové víko pátého a šestého stupně s žebrovaným kruhem nad hnacím hřídelem a menším nad hnaným (S00-0267, N34-11722)
function viko02S(K, G, V, z1) {
  const m = 'aluL', ze = G.zk, zm = ze - .013, W = VIKO02S, c = [X0 + .012, Y0 - .020], R = (z, d) => Array.from({ length: 72 }, (_, i) => { const a = i / 72 * PI2, q = Math.min(dosah(W, c, a), dosah(W, c, a + .07) + .0035, dosah(W, c, a - .07) + .0035) + d; return [c[0] + q * Math.cos(a), c[1] + q * Math.sin(a), z]; });
  K.a(loft([R(z1 + .0010, .0070), R(z1 + .0095, .0070), R(z1 + .0105, .0010), R(z1 + .0500, -.0010), R(zm - .0120, -.0035), R(zm - .0040, -.0080), R(zm, -.0170)], { crease: .6 }), m);
  const kruhy = [[X0, Y0, .0205, .0385, 9, .2], [X0 + .066, Y0 - .018, .0230, .0330, 7, .5]];
  for (const [x, y, r, R1, n, a0] of kruhy) { K.a(lat([[0, zm - .006], [R1 + .0012, zm - .006], [R1, zm + .0030], [R1 - .0020, zm + .0045], [r + .0080, zm + .0050], [r + .0030, ze - .0020], [r, ze], [r - .0025, ze], [r - .0035, ze - .0015], [0, ze - .0015]], 'z', 44), m, x, y, 0);
    for (let i = 0; i < n; i++) K.in(x, y, 0, 0, 0, a0 + i / n * PI2, () => K.a(ext('xz', [[r + .002, zm - .002], [r + .002, zm + .0095], [R1, zm + .0070], [R1 + .010, zm + .0010], [R1 + .012, zm - .004]], -.0018, .0018, { r: 0, b: 0 }), m)); }
  for (const [x, y] of [[.036, .043], [-.036, .042], [-.073, -.022], [-.060, -.081], [.036, -.084], [.104, -.046], [.088, .011]]) { K.a(cyl(.0098, .0300, 'z', .0088, 18), m, X0 + x, Y0 + y + .004, z1 + .0170); K.bolt(X0 + x, Y0 + y + .004, z1 + .0320, 'z', .0056, 'zinc', .006); }
}
// skříň 02Q: lůžka tří hřídelů s víčky, zpátečka a výztužná žebra (S34-0853, N34-10038)
function skrin6(K, G, t, stena, zeb) {
  const z0 = G.sp, z1 = G.zs, Rz = (z, d = 0) => rez(z, i => stena(i, z) + d), H = G.hridele; K.a(loft([Rz(z0 + .002, .003), Rz(z0 + .024), Rz((z0 + z1) / 2), Rz(z1 - .020), Rz(z1 - .006, -.005), Rz(z1, -.014)], { crease: .6 }), 'alu');
  for (const [x, y, r, rv, ze] of H) K.a(lat([[0, z1 - .060], [r - .001, z1 - .060], [r - .002, Math.min(z1 + .010, ze - .024)], [rv + .003, Math.min(z1 + .016, ze - .018)], [rv + .002, ze - .014], [rv - .001, ze - .007], [rv - .008, ze - .0018], [rv - .018, ze], [.013, ze], [.011, ze - .0018], [0, ze - .0018]], 'z', 44), 'alu', x, y, 0);
  K.a(lat([[0, .4010], [.0330, .4010], [.0345, .4025], [.0345, .4040], [.0325, .4055], [.0080, .4055], [.0060, .4040], [0, .4040]], 'z', 44), 'steelDark', X0, Y0, 0); // uzavírací víčko hnacího hřídele
  for (const [a, b] of [[0, 1], [1, 2], [2, 0], [1, 3], [0, 3]]) { const [x0, y0] = H[a], [x1, y1] = H[b], l = Math.hypot(x1 - x0, y1 - y0), q = Math.min(H[a][4], H[b][4]) - .010; K.in((x0 + x1) / 2, (y0 + y1) / 2, 0, 0, 0, Math.atan2(y1 - y0, x1 - x0), () => K.a(ext('xz', [[-l / 2, z1 - .014], [l / 2, z1 - .014], [l / 2, q], [l * .2, z1 + .012], [-l * .2, z1 + .012], [-l / 2, q]], -.0030, .0030, { r: 0, b: 0 }), 'alu')); }
  for (const a of [.4, 1.9, 3.4, 4.9]) for (const h of [1, 2]) K.in(H[h][0], H[h][1], 0, 0, 0, a, () => K.a(ext('xz', [[H[h][3] - .012, z1 - .010], [H[h][2] - .001, z1 - .010], [H[h][3] + .003, H[h][4] - .012], [H[h][3] - .012, H[h][4] - .012]], -.0020, .0020, { r: 0, b: 0 }), 'alu'));
  for (const i of [4, 14, 24, 33, 42, 51, 60, 67, 74, 81, 88]) zeb.podel(i, z0 + .010, z1 - .016, .006); for (const z of [z0 + .052, z0 + .108]) { zeb.pricne(56, 90, z, .006); zeb.pricne(6, 40, z, .005); }
  for (const [x, z] of [[.700, .250], [.790, .300]]) { const i = smer(x, .30), y = C[1] - stena(i, z) * Math.abs(Math.sin(i / N * PI2)); K.a(cyl(.0165, .012, 'y', .0165, 24), 'alu', x, y + .001, z); K.a(cyl(.0115, .006, 'y', .0115, 20), 'zinc', x, y - .008, z); K.a(cyl(.0060, .001, 'y', .0060, 6), 'pit', x, y - .0115, z); } // plnicí a vypouštěcí šroub
  const sx = Array.from({ length: 40 }, (_, k) => { const i = k + 28, a = i / N * PI2, q = stena(i, .300); return [Math.abs(C[1] + q * Math.sin(a) - .440), C[0] + q * Math.cos(a)]; }).sort((a, b) => a[0] - b[0])[0][1] + .004; // místo na stěně ve výšce .440
  K.fr([sx - .004, .438, .296], [-.44, .15, .885], [.9, 0, .45], () => { K.a(cyl(.0140, .026, 'x', .0125, 20), 'alu', -.006, 0, 0); K.p('snimac-couvani'); K.a(cyl(.0110, .010, 'x', .0110, 6), 'zinc', .012, 0, 0); K.a(cyl(.0078, .012, 'x', .0078, 18), 'steel', .022, 0, 0); K.a(box(.028, .018, .017, .003), 'black', .040, 0, 0); K.a(box(.008, .014, .013, .002), 'grey', .055, 0, 0); K.p('prevodovka'); }); // spínač zpětného světla (N34-11099)
}
// patky na skříni v souřadnicích auta: dole dvě pro kyvnou vzpěru, nahoře pro konzolu uložení (šrouby konzoly viz KONZOLA)
function patky(K, t) {
  K.p('prevodovka'); const m = 'alu', [xd, yd] = DIF, [[xa, ya, za], [xb, yb]] = VZPERA_SROUBY, dno = yd - Math.sqrt(.046 ** 2 - (xa - xd) ** 2) + .003;
  K.a(cyl(.0165, dno - ya, 'y', .0215, 26), m, xa, (dno + ya) / 2, za); K.a(ext('zy', [[za + .006, ya + .006], [za + .016, ya + .006], [.190, .246], [.190, .300], [za + .006, .300]], xa - .0035, xa + .0035, { r: .004, b: .0008 }), m); K.a(ext('xy', [[xa - .050, ya + .012], [xa - .012, ya + .006], [xa + .012, ya + .006], [xa + .050, .262], [xd + .040, yd - .020], [xd - .040, yd - .020], [xa - .062, .262]], ZS + .0115, za + .003, { r: .006, b: .0012 }), m);
  K.a(cyl(.0165, .030, 'y', .0200, 26), m, xb, yb + .0150, za); K.a(ext('zy', [[za + .008, yb + .003], [za + .018, yb + .003], [.150, .205], [.150, .225], [za + .008, .225]], xb - .0035, xb + .0035, { r: .003, b: .0008 }), m);
  const L = KONZOLA[t.pr]; if (L.vodorovne) for (const [x, y, z] of L.srouby) { K.a(cyl(.0160, .040, 'z', .0145, 24), m, x, y, z - .0204); K.a(ext('zy', [[z - .036, y + .004], [z - .003, y + .004], [z - .003, y - .052], [z - .034, y - .056], [z - .066, y - .034]], x - .0105, x + .0105, { r: .003, b: .001 }), m); }
  else for (const [x, y, z] of L.srouby) { K.a(cyl(.0195, y - .405, 'y', .0165, 24), m, x, (y + .405) / 2 - .0002, z); K.a(ext('xy', [[x - .034, .418], [x - .012, y - .012], [x + .012, y - .012], [x + .034, .418]], z - .0030, z + .0030, { r: .003, b: .0008 }), m); }
}
// sedlo startéru na zvonu: otevřené hrdlo kolem pastorku a dva nálitky pro dlouhé šrouby
function hrdlo(K, t) {
  const F = PRIRUBY[t.f], [x, y] = auto(t, ...F.st), m = 'alu'; K.a(lat([[.0355, Z + .0112], [.0440, Z + .0112], [.0455, Z + .0140], [.0455, Z + .0360], [.0440, Z + .0385], [.0355, Z + .0385], [.0355, Z + .0112]], 'z', 40), m, x, y, 0);
  for (const i of F.S) { const [a, b] = auto(t, F.B[i][0], F.B[i][1]); K.a(cyl(.0145, .0275, 'z', .0135, 22), m, a, b, Z + .0247); spoj(K, m, [x, y], [a, b], .0110, Z + .0112, Z + .0380); }
}
const spoj = (K, mat, a, b, w, z0, z1) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * w, (b[0] - a[0]) / l * w], u = .75, c = a.map((v, i) => v + (b[i] - v) * (1 - u)); K.a(ext('xy', [[c[0] - n[0] * 1.6, c[1] - n[1] * 1.6], [b[0] - n[0], b[1] - n[1]], [b[0] + n[0], b[1] + n[1]], [c[0] + n[0] * 1.6, c[1] + n[1] * 1.6]], z0, z1, { r: 0, b: .0008 }), mat); }; // litý můstek mezi osami a, b
// startér s tažným relé vpředu; přední víko má dvě ucha pro dlouhé šrouby M12 × 165 do motoru
function starter(K, t) {
  const F = PRIRUBY[t.f], [x, y] = auto(t, ...F.st), E = F.S.map(i => auto(t, F.B[i][0], F.B[i][1])).sort((a, b) => b[1] - a[1]); K.p('starter');
  K.a(lat([[0, Z + .0392], [.0400, Z + .0392], [.0412, Z + .0410], [.0412, Z + .0720], [.0385, Z + .0820], [0, Z + .0820]], 'z', 36), 'alu', x, y, 0); K.a(lat([[0, Z + .004], [.0120, Z + .004], [.0125, Z + .006], [.0125, Z + .022], [.0190, Z + .026], [.0190, Z + .0392], [0, Z + .0392]], 'z', 22), 'steel', x, y, 0); for (let i = 0; i < 10; i++) { const a = i / 10 * PI2; K.a(box(.0045, .0040, .016, 0), 'steel', x + Math.cos(a) * .0130, y + Math.sin(a) * .0130, Z + .014, 0, 0, a); } // víko a pastorek
  for (const [i, [a, b]] of E.entries()) { const h = i ? .0420 : .0900; K.a(cyl(.0135, h, 'z', .0120, 20), 'alu', a, b, Z + .0390 + h / 2); spoj(K, 'alu', [x, y], [a, b], .0085, Z + .0400, Z + .0760); K.bolt(a, b, Z + .0400 + h, 'z', .0090, 'zinc', .009); if (!i) { K.a(cyl(.0052, .010, 'z', .0052, 6), 'zinc', a, b, Z + .1435); K.a(cyl(.0040, .014, 'z', .0040, 12), 'zinc', a, b, Z + .1540); } } // horní šroub má závitový kolík M8 pro kostru
  K.a(cyl(.0365, .088, 'z', .0365, 36), 'steelDark', x, y, Z + .1260); for (const q of [.0830, .1680]) K.a(cyl(.0375, .0030, 'z', .0375, 36), 'steel', x, y, Z + q); K.a(lat([[0, Z + .1695], [.0370, Z + .1695], [.0370, Z + .1760], [.0340, Z + .1810], [.0150, Z + .1830], [.0140, Z + .1860], [0, Z + .1860]], 'z', 34), 'black', x, y, 0); for (const s of [-1, 1]) K.bolt(x + s * .0240, y + s * .0120, Z + .1808, 'z', .0040, 'zinc', .005);
  const [u, v] = [x - .0480, y + .0270]; K.a(cyl(.0225, .072, 'z', .0225, 28), 'steelDark', u, v, Z + .1050); K.a(lat([[0, Z + .0600], [.0190, Z + .0600], [.0215, Z + .0640], [.0215, Z + .0700], [0, Z + .0700]], 'z', 26), 'alu', u, v, 0); spoj(K, 'alu', [x, y], [u, v], .0150, Z + .0440, Z + .0700); // relé
  K.a(lat([[0, Z + .1412], [.0215, Z + .1412], [.0215, Z + .1500], [.0190, Z + .1560], [0, Z + .1560]], 'z', 26), 'black', u, v, 0); for (const [a, b] of [[-.0090, .0060], [.0085, -.0085]]) { K.a(cyl(.0040, .018, 'z', .0040, 12), 'copper', u + a, v + b, Z + .1640); K.a(cyl(.0072, .0055, 'z', .0072, 6), 'zinc', u + a, v + b, Z + .1595); } K.a(tube([[u + .0085, v - .0085, Z + .1640], [u + .0180, v - .0140, Z + .1670], [x - .0280, y + .0060, Z + .1640], [x - .0300, y + .0040, Z + .1500]], .0042, { m: 8, n: 12 }), 'copper'); K.a(box(.0140, .0100, .0180, .002), 'black', u + .0060, v + .0115, Z + .1640);
}
// část mezikruží v rovině xz (kulisa páky řazení) a oko bovdenu se svislým nebo ležatým čepem
const oblouk = (r0, r1, a0, a1) => { const n = Math.round((a1 - a0) / (PI2 / 28)), q = i => a0 + (a1 - a0) * i / n; return [...Array.from({ length: n + 1 }, (_, i) => [Math.cos(q(i)) * r1, Math.sin(q(i)) * r1]), ...Array.from({ length: n + 1 }, (_, i) => [Math.cos(q(n - i)) * r0, Math.sin(q(n - i)) * r0])]; };
const oko = (K, x, y, z, osa, ry = 0) => K.in(x, y, z, 0, ry, 0, () => { K.a(osa === 'y' ? box(.033, .016, .033, .006) : box(.033, .033, .016, .006), 'black2'); K.a(cyl(.0066, .0186, osa, .0066, 18), 'steelDark'); });
// řadicí jednotka pětistupňových převodovek: víko s nálitky, trubka volicí páky, páka řazení se závažím (0A4: S34-0887, S34-0985, S34-0989, S30-0133; 0AF: S30-0140, N34-1820, N34-1856, S34-0802)
function razeni5(K, t) {
  const a4 = t.pr === '0A4' || t.pr === '02S', [x, z] = T[t.pr].vez, R = a4 ? .0355 : .0305, zt = a4 ? -.052 : -.048, zl = zt - .0045; let cepy; K.p('razeni');
  K.in(x, .470, z, 0, 0, 0, () => {
    K.a(loft([[-.066, .036, .018], [-.034, .016, .034], [-.006, 0, .0405], [.0045, 0, .0405]].map(([h, d, r]) => ring('y', [d, h, 0], r, r, 2, 36)), { crease: .6 }), 'alu'); K.a(ext('xz', [[-.016, -.057], [.016, -.057], [.040, -.020], [.040, .020], [.016, .057], [-.016, .057], [-.040, .020], [-.040, -.020]], .004, .013, { r: .014, b: .0015 }), 'alu'); for (const q of [-1, 1]) K.bolt(0, .0135, q * .044, 'y', .0064, 'zinc', .008);
    K.a(lat([[0, .010], [R, .010], [R, .039], [R - .0025, .0425], [.0165, .0425], [.0150, .0405], [0, .0405]], 'y', 40), 'alu'); K.a(lat([[.0076, .0400], [.0152, .0400], [.0150, .0420], [.0110, .0425], [.0076, .0412]], 'y', 32), 'rubber'); K.a(cyl(.0076, .030, 'y', .0076, 20), 'steel', 0, .050, 0);
    const nalit = ([dx, dz], r, l, fn) => K.in(0, .024, 0, 0, Math.atan2(-dz, dx), 0, () => { K.a(cyl(r, l + .010, 'x', r * .95, 22), 'alu', R - .010 + (l + .010) / 2, 0, 0); fn(R + l); }), zatka = q => K.a(cyl(.0080, .005, 'x', .0072, 6), 'zinc', q + .0022, 0, 0);
    const neutral = q => { K.p('snimac-neutralu'); K.a(cyl(.0098, .012, 'x', .0098, 18), 'black', q + .006, 0, 0); K.a(box(.024, .016, .019, .003), 'black', q + .023, 0, 0); K.a(box(.010, .012, .015, .002), 'grey', q + .037, 0, 0); K.p('razeni'); }; // snímač neutrální polohy pro start-stop (N34-11273)
    const kolik = q => { K.a(cyl(.0062, .008, 'x', .0062, 16), 'steelDark', q + .0035, 0, 0); K.a(tube([[q + .006, 0, 0], [q + .015, 0, 0], [q + .019, .004, .005], [q + .020, .007, .022]], .0026, { m: 8, n: 12 }), 'steel'); }; // aretační čep s ohnutou páčkou
    if (a4) { nalit([-.50, -.86], .0105, .012, kolik); nalit([-.95, -.28], .0100, .008, zatka); nalit([.64, .77], .0105, .010, neutral); nalit([1, -.10], .0085, .006, zatka); nalit([-.71, .71], .0135, .008, q => { K.p('snimac-couvani'); K.a(cyl(.0112, .010, 'x', .0112, 6), 'zinc', q + .005, 0, 0); K.a(cyl(.0078, .010, 'x', .0078, 18), 'steel', q + .014, 0, 0); K.a(box(.028, .018, .016, .003), 'black', q + .031, 0, 0); K.p('razeni'); }); } // u 0A4 je ve víku i spínač zpětného světla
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
    K.p('razeni-lanka'); oko(K, .070, .121, zl + .013, 'z'); cepy.push(K.pt(.070, .121, zl + .013)); }); });
  return cepy;
}
// řadicí jednotka šestistupňové převodovky: víko na dvou šroubech, aretační šroub, páka s oknem a závažím, lomená volicí páka (S34-0858, N34-10054, N34-10061, N34-11099)
function razeni6(K) { let cepy; K.p('razeni'); const T = [.65, .76], F = [.76, -.65], b = (p, q, y) => y === undefined ? [T[0] * p + F[0] * q, T[1] * p + F[1] * q] : [T[0] * p + F[0] * q, y, T[1] * p + F[1] * q]; // T = osa trubky volicí páky, F = kolmo k ní dozadu
  K.a(cyl(.0145, .040, 'z', .0145, 24), 'alu', .690, .466, .2520); K.a(cyl(.0125, .004, 'z', .0125, 22), 'zinc', .690, .466, .2738); K.a(cyl(.0108, .011, 'z', .0108, 6), 'zinc', .690, .466, .2810);
  K.fr([.712, .461, .214], [.95, .22, 0], [0, 0, 1], () => {
    K.a(lat([[0, -.034], [.041, -.034], [.036, .012], [0, .012]], 'y', 36), 'alu'); K.a(ext('xz', [b(-.053, -.010), b(-.022, -.036), b(.022, -.036), b(.053, -.010), b(.053, .010), b(.022, .040), b(-.022, .036), b(-.053, .010)], .012, .021, { r: .013, b: .0015 }), 'alu'); for (const q of [-1, 1]) K.bolt(...b(q * .040, 0, .021), 'y', .0066, 'zinc', .007);
    K.a(lat([[0, .020], [.026, .020], [.024, .034], [.018, .040], [.0135, .042], [.0125, .044], [0, .044]], 'y', 32), 'alu'); K.a(lat([[.0080, .043], [.0130, .043], [.0110, .046], [.0080, .046]], 'y', 28), 'rubber'); K.a(cyl(.0083, .034, 'y', .0083, 20), 'steel', 0, .058, 0); K.a(cyl(.0105, .014, 'y', .0100, 22), 'steelDark', -.036, .024, .012);
    // trubka volicí páky na rameni víka
    K.in(...b(.024, .036, .068), 0, Math.atan2(-T[1], T[0]), 0, () => { K.a(cyl(.0112, .050, 'x', .0112, 26), 'alu'); K.a(cyl(.0056, .004, 'x', .0056, 16), 'steelDark', -.0265, 0, 0); K.a(ext('xy', [[-.016, 0], [-.030, -.047], [-.006, -.050], [.018, -.047], [.018, 0]], -.0060, .0060, { r: .005, b: .0015 }), 'alu'); });
    K.a(loft([[.049, -.001, .062], [.049, .018, .060], [.052, .036, .068], [.050, .046, .088], [.041, .056, .115], [.037, .064, .140], [.037, .067, .151]].map(([p, q, y], i, L) => { const [, q0, y0] = L[Math.max(0, i - 1)], [, q1, y1] = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(q1 - q0, y1 - y0), w = i % 6 ? .0095 : .0065, nq = -(y1 - y0) / l * w, ny = (q1 - q0) / l * w; return [b(p - .002, q - nq, y - ny), b(p - .002, q + nq, y + ny), b(p + .002, q + nq, y + ny), b(p + .002, q - nq, y - ny)]; }), { crease: .7 }), 'steelDark');
    const ab = Math.atan2(-T[1], T[0]), [px, py, pz] = b(.024, .064, .141); K.in(...b(.024, .064, .141), 0, ab, 0, () => { K.a(cyl(.0042, .027, 'x', .0042, 16), 'steel', .0025, 0, 0); K.p('razeni-lanka'); K.a(box(.016, .033, .033, .006), 'black2'); K.a(cyl(.0066, .0186, 'x', .0066, 18), 'steelDark'); K.p('razeni'); }); K.in(...b(.045, .002, .064), 0, ab, 0, () => K.a(box(.0132, .0095, .0125, .001), 'black'));
    // páka řazení: náboj, rameno s trojúhelníkovým oknem k čepu bovdenu, kulisa a závaží
    for (const [h0, h1, r0] of [[.0545, .0580, .030], [.0700, .0735, .012], [.0545, .0735, .030]]) K.a(ext('xz', oblouk(r0, h1 - h0 > .01 ? .034 : .0525, .864 - .5, .864 + .5), h0, h1, { r: 0, b: 0 }), 'steelDark');
    K.a(lat([[.0083, .060], [.0160, .060], [.0160, .0800], [.0145, .0815], [.0083, .0815]], 'y', 28), 'steelDark'); K.bolt(0, .0820, 0, 'y', .0066, 'zinc', .007); K.a(cyl(.0042, .009, 'y', .0038, 12), 'steel', 0, .0925, 0);
    K.a(ext('xz', [[.013, .012], [-.013, .011], [-.026, -.062], [-.021, -.080], [-.003, -.081], [.006, -.069], [.030, -.047], [.028, -.032], [.017, -.006]], .0680, .0780, { r: .008, b: .002, holes: [[[[-.010, -.056], [.015, -.041], [.003, -.018]], .004]] }), 'steelDark');
    K.a(loft([[.022, -.040, .010, .070, .0775], [.036, -.046, .010, .071, .088], [.056, -.043, .010, .069, .092], [.076, -.034, .012, .066, .092]].map(([x, z, w, y0, y1]) => [[x, y0, z - w], [x, y1, z - w], [x, y1, z + w], [x, y0, z + w]]), { crease: .5 }), 'steelDark'); K.a(box(.036, .040, .044, .006), 'steelDark', .094, .080, -.030);
    K.a(cyl(.0052, .024, 'y', .0052, 16), 'steel', -.012, .088, -.066); cepy = [K.pt(-.012, .0885, -.066), K.pt(px, py, pz)]; });
  return cepy;
}
// trubka od válečku spojky v soustavě převodovky: od přípojky ke spojce s hadicí, která vede k pedálu
const TRUBKA = Object.fromEntries(Object.entries(T).map(([k, { val: [x, y] = [] }]) => [k, k === '02Q' ? [[.598, .534, .124], [.584, .554, .138], [.586, .578, .166], [.600, .592, .200], [.618, .596, .226]]
  : k === '0A4' || k === '02S' ? [[x + .002, y + .030, .282], [x + .006, y + .052, .290], [x + .018, y + .080, .296], [x + .040, y + .098, .290], [x + .066, y + .104, .280]] : [[x + .002, y + .030, .282], [x + .004, y + .047, .276], [x + .013, y + .061, .260], [x + .032, y + .070, .249], [x + .058, y + .073, .245]]]));
// váleček spojky na patce zvonu za řadicí jednotkou, s odvzdušňovacím šroubem a přípojkou (A30-10228, N30-10360); u 02Q je souosý uvnitř zvonu a ven vede jen přípojka
function valecek(K, t, G) {
  const P = TRUBKA[t.pr]; if (G.sest) { K.p('valecek-spojky'); K.a(cyl(.0090, .044, 'x', .0100, 18), 'black', .617, .534, .124); } else {
    const [x, y] = G.val, z = .200; K.p('prevodovka'); K.a(ext('xy', [[x - .039, .462], [x + .039, .462], [x + .039, y + .012], [x + .024, y + .025], [x - .024, y + .025], [x - .039, y + .012]], .146, z, { r: .008, b: .002 }), 'alu'); K.p('valecek-spojky');
    K.a(ext('xy', [[x - .049, y], [x - .046, y - .009], [x - .022, y - .0165], [x + .022, y - .0165], [x + .046, y - .009], [x + .049, y], [x + .046, y + .009], [x + .022, y + .0165], [x - .022, y + .0165], [x - .046, y + .009]], z + .0006, z + .0100, { r: .005, b: .0012 }), 'black'); for (const q of [-1, 1]) K.bolt(x + q * .036, y, z + .0112, 'z', .0062, 'zinc', .007);
    K.a(lat([[0, z + .009], [.0195, z + .009], [.0195, z + .017], [.0168, z + .020], [.0168, z + .062], [.0148, z + .066], [.0148, z + .092], [.0128, z + .096], [0, z + .096]], 'z', 32), 'black', x, y, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * PI2 + .5; K.a(box(.0040, .0022, .040, 0), 'black', x + Math.cos(a) * .0176, y + Math.sin(a) * .0176, z + .040, 0, 0, a); }
    K.a(cyl(.0076, .026, 'y', .0066, 18), 'black', x - .003, y + .022, z + .052); K.a(cyl(.0056, .005, 'y', .0056, 6), 'zinc', x - .003, y + .0370, z + .052); K.a(cyl(.0046, .012, 'y', .0040, 14), 'rubber', x - .003, y + .0445, z + .052);
    K.a(cyl(.0088, .0230, 'y', .0088, 20), 'black', x + .002, y + .0215, z + .082); K.a(cyl(.0102, .004, 'y', .0102, 20), 'steel', x + .002, y + .0300, z + .082); }
  K.a(tube(P, .0044, { m: 8, n: 26 }), 'black'); konec(K, P.at(-2), P.at(-1), .0062, 'steel');
}
// opěrka bovdenů na pryžových pouzdrech (N34-11950), u 02Q odlitek (S34-1219); zo = střed obou bovdenů napříč autem
const stredB = (A, B) => (A[2] + B[2]) / 2 - .004;
function operka(K, t, [A, B]) {
  const q = t.pr === '02Q', m = q ? 'alu' : 'steel', zo = stredB(A, B), yt = .618, y0 = q ? .522 : .486; K.p('razeni-lanka');
  K.a(ext('zy', [[zo - .040, y0 - .004], [zo + .046, y0 - .004], [zo + .044, yt], [zo - .038, yt - .004]], .872, .877, { r: .012, b: .0008 }), m); K.a(ext('zy', [[zo - .038, yt - .006], [zo + .044, yt - .003], [zo + .044, yt], [zo - .038, yt - .002]], .862, .8715, { r: 0, b: 0 }), m); K.a(box(.050, .004, .070, .001), m, .847, y0, zo); for (const s of [-1, 1]) K.a(ext('xy', [[.826, y0 + .001], [.873, y0 + .001], [.873, y0 + .042]], zo + s * .0385 - .0012, zo + s * .0385 + .0012, { r: 0, b: 0 }), m);
  for (const s of [-.022, .022]) { K.a(cyl(.0105, .010, 'y', .0105, 20), 'rubber', .843, y0 - .007, zo + s); K.bolt(.843, y0 + .0025, zo + s, 'y', .0066, 'zinc', .007); K.p('prevodovka'); K.a(cyl(.0125, y0 - .012 - .445, 'y', .0100, 18), 'alu', .843, (y0 - .012 + .445) / 2, zo + s); K.p('razeni-lanka'); }
}
// bovdeny řazení a volby v souřadnicích auta: oka na čepech pák, pružiny, prachovky a lanka k otvoru tunelu (S34-1133, N34-11950)
function lanka(K, t, [A, B]) {
  const zn = t.pr === '0A4' || t.pr === '02S' ? 1 : -1, zo = stredB(A, B); K.p('razeni-lanka');
  [[A, .556, zn * .022], [B, .592, -zn * .022]].forEach(([p, y, d], i) => {
    const o = naAuto(t, [.8745, y, zo + d]), j = zn > 0 ? i : 1 - i, q = u => p.map((v, k) => v + (o[k] - v) * u); K.a(cyl(.0150, .020, 'x', .0150, 26), 'black', ...o); if (!i) oko(K, ...p, 'y', Math.atan2(p[2] - o[2], o[0] - p[0]));
    K.a(vlna([q(.08), q(.21), q(.34)], .0074, { rib: .0052, dep: .45, m: 10 }), 'steel'); valec(K, q(.33), q(.39), .0094, 'black'); valec(K, q(.38), q(.50), .0042, 'steel'); valec(K, q(.452), q(.475), .0108, 'rubber'); K.a(vlna([q(.46), q(.70), q(.94)], .0098, { rib: .0066, dep: .30, m: 12 }), 'rubber');
    const L = [[o[0] + .0095, o[1], o[2]], [o[0] + .055, o[1] - .003, o[2] - .003], [.940, .502 - j * .009, .198 - j * .027], [1.020, .456 - j * .008, .164 - j * .028], [1.095, .420 - j * .005, .128 - j * .030], [1.170, .409 - j * .004, .090 - j * .030], [1.300, .420 - j * .005, .035 - j * .030]];
    K.a(tube(L, .0066, { m: 8, n: 40 }), 'black'); valec(K, L[0].map((v, k) => v - (k ? 0 : .002)), [o[0] + .034, o[1] - .001, o[2] - .001], .0092, 'rubber'); });
}
// setrvačník s ozubeným věncem, lamela a přítlačný kotouč (S30-0145, N34-10144); motory 1.2 a 1.6 MPI mají obyčejný setrvačník, ostatní dvouhmotový
function spojka(K, t, m, G) {
  const dvou = !m.ben || m.id === '14-103' || m.id === '18-132', d = t.pr === '0A4' || t.pr === '02S' ? .0045 : 0, L = (P, mat, n = 48) => K.a(lat(P.map(([r, z]) => [r, ZS + d * (z > .004) + z]), 'z', n), mat, KX, KY, 0), R = t.f === '02Q' ? .1440 : .1360; K.p('spojka');
  L([[R - .0035, .0035], [R + .0015, .0035], [R + .0015, .0125], [R - .0035, .0125], [R - .0035, .0035]], 'steel', 72); for (let i = 0; i < 96; i++) { const a = i / 96 * PI2; K.a(box(.0046, .0042, .0088, 0), 'steel', KX + Math.cos(a) * (R + .0030), KY + Math.sin(a) * (R + .0030), ZS + .0079 + d * .9, 0, 0, a); }
  L(dvou ? [[.022, .0015], [R - .0040, .0015], [R - .0034, .0030], [R - .0034, .0180], [R - .0060, .0200], [R - .0200, .0200], [R - .0215, .0175], [.080, .0135], [.078, .0100], [.022, .0100], [.022, .0015]] : [[.022, .0015], [R - .0040, .0015], [R - .0034, .0025], [R - .0034, .0160], [R - .0060, .0175], [R - .0130, .0175], [R - .0150, .0130], [.080, .0130], [.078, .0100], [.022, .0100], [.022, .0015]], 'iron');
  if (dvou) L([[R - .0230, .0172], [R - .0170, .0172], [R - .0170, .0212], [R - .0230, .0212], [R - .0230, .0172]], 'steelDark'); for (let i = 0; i < 6; i++) { const a = i / 6 * PI2 + .4; K.bolt(KX + Math.cos(a) * .034, KY + Math.sin(a) * .034, ZS + .0112 + d, 'z', .0064, 'zinc', .005); }
  L([[.0720, .0140], [.1080, .0140], [.1080, .0198], [.0720, .0198], [.0720, .0140]], 'felt', 40); L([[.0125, .0120], [.0190, .0120], [.0190, .0170], [.0720, .0165], [.0720, .0178], [.0200, .0182], [.0190, .0240], [.0125, .0240], [.0125, .0120]], 'steel', 36);
  L([[.0740, .0202], [.1075, .0202], [.1075, .0275], [.0740, .0275], [.0740, .0202]], 'iron', 44); L([[.1130, .0182], [.1200, .0182], [.1200, .0204], [.1145, .0212], [.1120, .0300], [.1060, .0332], [.0790, .0344], [.0780, .0328], [.1040, .0314], [.1095, .0290], [.1130, .0182]], 'steelDark', 56);
  for (let i = 0; i < 18; i++) { const z = ZS + d; K.in(KX, KY, 0, 0, 0, i / 18 * PI2, () => K.a(loft([[.0290, .0030, .0318], [.0360, .0042, .0322], [.0600, .0088, .0300], [.0840, .0125, .0292]].map(([r, w, h]) => [[r, -w, z + h], [r, w, z + h], [r, w, z + h + .0016], [r, -w, z + h + .0016]]), { crease: .4 }), 'steel')); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI2; K.bolt(KX + Math.cos(a) * .1168, KY + Math.sin(a) * .1168, ZS + d + .0218, 'z', .0050, 'zinc', .005); }
}
// konzola na převodovce: šrouby do skříně v souřadnicích auta [x, y dosedací plochy, z]; vodorovne = přišroubovaná zleva
const PATKA_X = .044, PATKA_Z = ULOZENI_L[2] - .080, PATKA_Y = ULOZENI_L[1] - .007; // dva svislé šrouby nosného ramene uložení
const KONZOLA = { '0AH': { srouby: [[.645, .478, .318], [.777, .478, .322], [.687, .478, .262]] }, '02Q': { srouby: [[.628, .480, .345], [.700, .480, .278], [.792, .480, .316]] }, '0A4': { vodorovne: 1, srouby: [[.578, .452, .3695], [.671, .456, .3695]] } };
KONZOLA['0AJ'] = KONZOLA['0AH']; KONZOLA['02S'] = KONZOLA['0A4'];
const naRadu = (P, r, n = 48) => { const Q = obal(P.flatMap(p => kruh(p, r, 16))), c = P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length], [0, 0]); return Array.from({ length: n }, (_, i) => { const a = i / n * PI2, q = dosah(Q, c, a); return [c[0] + q * Math.cos(a), c[1] + q * Math.sin(a)]; }); }; // obal kolem bodů jako řada n bodů
function ulozeni(K, t) {
  const [ux, uy, uz] = ULOZENI_L, L = KONZOLA[t.pr], m = 'alu', zp = PATKA_Z, yp = PATKA_Y, paty = [[ux - PATKA_X, zp], [ux + PATKA_X, zp]]; K.p('drzak-prevodovky');
  // uložení na podélníku: klenuté těleso s pryžovým jádrem, čtyři šrouby do karoserie
  for (const s of [-1, 1]) { const X = v => ux + s * v; K.a(ext('xz', [[X(.056), uz - .034], [X(.110), uz - .034], [X(.114), uz + .032], [X(.056), uz + .036]], uy + .0008, uy + .0068, { r: .008, b: .001 }), m); for (const z of [uz - .017, uz + .015]) K.bolt(X(.093), uy + .0080, z, 'y', .0084, 'zinc', .009);
    K.a(ext('xz', [[X(.058), uz - .030], [X(.100), uz - .031], [X(.136), uz - .046], [X(.138), uz - .060], [X(.118), uz - .068], [X(.058), uz - .050]], uy + .0100, uy + .0160, { r: .008, b: .001, holes: [[X(.124), uz - .056, .0042]] }), m); }
  const klenba = (d, h) => [[ux - .068 - d, uy + .0010], [ux - .068 - d, uy + .020 + h, .014], [ux - .056 - d, uy + .0375 + h, .012], [ux + .056 + d, uy + .0375 + h, .012], [ux + .068 + d, uy + .020 + h, .014], [ux + .068 + d, uy + .0010]];
  for (const [a, b, d, h] of [[-.030, .026, 0, 0], [-.033, -.025, .003, .0010], [-.012, .004, .002, .0022], [.018, .029, .003, .0010]]) K.a(ext('xy', klenba(d, h), uz + a, uz + b, { r: .004, b: .0015 }), m); // stupňovitý hřbet tělesa
  K.a(ext('xy', [[ux - .054, uy + .0010], [ux - .054, uy + .029, .009], [ux + .054, uy + .029, .009], [ux + .054, uy + .0010]], uz - .039, uz + .034, { r: .004, b: .0025 }), 'rubber'); K.a(box(.060, .015, .008, .002), 'aluDark', ux, uy + .015, uz + .0335);
  const stenaU = [[.134, .009], [.134, .017], [.112, .0185], [.090, .026], [.070, .0405], [.052, .0425]]; // vnitřní stěna tělesa sbíhá do obou uší
  K.a(ohni(ext('xy', [...stenaU.map(([a, b]) => [ux - a, uy + b]), ...stenaU.toReversed().map(([a, b]) => [ux + a, uy + b]), [ux + .066, uy + .0012], [ux + .0555, uy + .0012], [ux + .0555, uy + .0305], [ux - .0555, uy + .0305], [ux - .0555, uy + .0012], [ux - .066, uy + .0012]], uz - .0350, uz - .0295, { r: .005, b: .0012 }), ([x, y, z]) => [x, y, z - Math.max(0, Math.abs(x - ux) - .066) * .30]), m);
  // nosné rameno se dvěma šrouby do konzoly, přední má závitový kolík pro držák kabelů
  K.a(loft([[uz - .036, .046, .003, .024], [uz - .050, .050, -.002, .018], [zp + .014, .060, -.0065, .012], [zp - .006, .060, -.0065, .011], [zp - .018, .052, -.0065, .008]].map(([z, w, a, b]) => [[ux - w, uy + a, z], [ux - w, uy + b - .003, z], [ux - w + .004, uy + b, z], [ux + w - .004, uy + b, z], [ux + w, uy + b - .003, z], [ux + w, uy + a, z]]), { crease: .5 }), 'aluL');
  for (const [i, [x, z]] of paty.entries()) { K.a(cyl(.0165, .0215, 'y', .0155, 24), 'aluL', x, yp + .0110, z); K.bolt(x, yp + .0230, z, 'y', .0098, 'zinc', .011); if (!i) K.a(cyl(.0042, .014, 'y', .0042, 12), 'zinc', x, yp + .0400, z); } K.a(cyl(.0060, .0012, 'y', .0060, 18), 'pit', ux, uy + .0116, zp + .004);
  for (const [x, z] of paty) K.a(ext('xz', [[x - .0175, z - .0165], [x + .0175, z - .0165], [x + .0165, z + .0170], [x - .0165, z + .0170]], yp + .0060, yp + .0195, { r: .008, b: .0015 }), 'aluL');
  // litá konzola: hlava pod nosným ramenem a nohy ke šroubům na skříni
  const H = naRadu(paty, .0165), Y = (P, y) => P.map(([x, z]) => [x, y, z]), mix = (P, Q, w) => P.map((p, i) => p.map((v, k) => v + (Q[i][k] - v) * w));
  if (L.vodorovne) { const [[xa, ya, zk], [xb, yb]] = L.srouby, [pa, pb] = [ux - PATKA_X, ux + PATKA_X]; // deska z boku převodovky (A10-11521)
    const z1 = zk + .0305, ob = [pb - .010, yp - .043]; K.a(ext('xy', [[xa - .017, ya, .010], [xa - .010, ya - .016, .010], [xa + .012, ya - .016, .010], [xa + .026, ya - .004], [xb - .026, yb - .004], [xb - .012, yb - .016, .010], [xb + .012, yb - .016, .010], [xb + .020, yb, .010], [pb - .006, yp - .066, .02], [pb + .018, yp - .040], [pb + .018, yp - .0002], [pb - .016, yp - .0002], [pb - .018, yp - .016], [pa + .018, yp - .016], [pa + .016, yp - .0002], [pa - .018, yp - .0002], [pa - .018, yp - .040], [xa + .002, ya + .050, .02]], zk + .0008, z1, { r: .006, b: .0022, holes: [[kruh(ob, .0115, 20), 0]] }), m);
    K.a(lat([[.0114, zk - .0040], [.0165, zk - .0040], [.0175, zk - .0025], [.0175, zk + .0030], [.0114, zk + .0030], [.0114, zk - .0040]], 'z', 28), m, ...ob, 0);
    for (const [x, y] of L.srouby) { K.a(cyl(.0155, .0040, 'z', .0145, 22), m, x, y, z1 + .0014); K.bolt(x, y, z1 + .0046, 'z', .0092, 'zinc', .010); }
    for (const [x0, y0, x1, y1] of [[xa + .010, ya + .020, pa - .004, yp - .030], [xb + .002, yb + .016, pb - .004, yp - .062], [xa + .036, ya + .008, pa + .030, yp - .024]]) { const l = Math.hypot(x1 - x0, y1 - y0); K.in((x0 + x1) / 2, (y0 + y1) / 2, zk - .0040, 0, 0, Math.atan2(y1 - y0, x1 - x0), () => K.a(box(l, .0050, .0110, .001), m)); }
    K.a(ext('zy', [[zk - .100, ya - .004], [zk - .100, ya + .010], [zk - .030, ya + .034], [zk - .001, ya + .034], [zk - .001, ya + .018], [zk - .040, ya + .012]], xa - .003, xa + .017, { r: .005, b: .0015 }), m); K.bolt(xa + .007, ya + .012, zk - .088, 'y', .0070, 'zinc', .007); K.p('prevodovka'); K.a(cyl(.0120, .050, 'y', .0100, 18), 'alu', xa + .007, ya - .0302, zk - .088); return; } // vzpěra na vršek skříně
  const S = L.srouby.map(([x, , z]) => [x, z]), y0 = L.srouby[0][1], P = naRadu(S, .0040), W = w => mix(P, H, w); K.a(loft([Y(P, y0 + .0004), Y(P, y0 + .010), Y(W(.38), y0 + .040), Y(W(.86), yp - .034), Y(H, yp - .020), Y(H, yp - .0002)], { crease: .6 }), m);
  for (const [x, z] of S) { K.a(cyl(.0180, .0200, 'y', .0165, 24), m, x, y0 + .0104, z); K.bolt(x, y0 + .0216, z, 'y', .0092, 'zinc', .010); const c = [ux, zp], l = Math.hypot(c[0] - x, c[1] - z); K.in(x, 0, z, 0, Math.atan2(z - c[1], c[0] - x), 0, () => K.a(ext('xy', [[.010, y0 + .004], [.018, y0 + .024], [l * .62, yp - .022], [l * .80, yp - .012], [l * .80, y0 + .040], [l * .40, y0 + .004]], -.0035, .0035, { r: .003, b: .0008 }), m)); }
}
// kyvná vzpěra (N40-10692, A10-11615): hliníkové rameno z pouzdra v nápravnici a ocelový držák na dvou šroubech pod převodovkou
const VZPERA_SROUBY = [[.829, .2010, .085], [.738, .1690, .085]]; // šrouby do převodovky [x, y dosedací plochy, z]
function kyvnaVzpera(K) {
  const [xo, yo, zo] = VZPERA, m = 'alu', [[xa, ya, za], [xb, yb]] = VZPERA_SROUBY, Y = .1935, O = [[.843, .0635, .004], [.945, .0575, .02], [.980, .0690, .02], [1.004, .0660, .014], [1.036, .0760, .014], [1.036, .1020, .014], [1.004, .1120, .014], [.975, .1050, .02], [.945, .0995, .02], [.843, .1030, .004]]; K.p('kyvna-vzpera');
  K.a(ohni(ext('xz', O, Y - .0095, Y + .0070, { r: .010, b: .0022, holes: [[[[.905, .0700], [.955, .0740], [.955, .0920], [.905, .0930]], .005]] }), ([x, y, z]) => [x, y + Math.max(0, x - .90) * .085, z]), m); for (const [z0, z1] of [[.0640, .0675], [.0945, .0985]]) K.a(loft([[.846, 0], [.900, 0], [.950, .0042], [.985, .0072]].map(([x, d]) => [[x, Y - .0145 + d, z0], [x, Y - .0145 + d, z1], [x, Y - .0085 + d, z1], [x, Y - .0085 + d, z0]]), { crease: .5 }), m);
  K.a(loft([[xb - .0210, .0050, yb - .0036, .0033], [xb - .0170, .0145, yb - .0036, .0033], [xb - .0070, .0195, yb - .0036, .0033], [xb + .0070, .0195, yb - .0036, .0033], [xb + .0165, .0135, yb - .0036, .0033], [xb + .0210, .0085, yb - .0034, .0033], [xa - .0340, .0082, yb + .0040, .0045], [xa - .0270, .0115, ya - .0195, .0125], [xa - .0220, .0115, ya - .0165, .0162], [xa + .0600, .0115, ya - .0165, .0120]].map(([x, w, y, h]) => [[x, y - h, za - w], [x, y + h, za - w], [x, y + h, za + w], [x, y - h, za + w]]), { crease: .5 }), 'steelDark');
  K.bolt(xb, yb - .0082, za, '-y', .0092, 'zinc', .009); K.bolt(xa, ya - .0340, za, '-y', .0092, 'zinc', .009); K.a(cyl(.0145, .040, 'y', .0145, 24), 'steel', xo, yo - .004, zo); K.bolt(xo, yo - .0255, zo, '-y', .0112, 'zinc', .011);
}
// ---- poloosy ----
const manzeta = (r0, r1, L, k, dep = .006) => { const p = [[0, 0], [r0 * .96, 0]]; for (let i = 0; i <= k; i++) { const t = i / k, r = r0 + (r1 - r0) * t; p.push([r, L * (t * .94 + .02)]); if (i < k) p.push([r - dep, L * ((i + .5) / k * .94 + .02)]); } p.push([r1 * .9, L], [0, L]); return p; }; // vlnitá prachovka
function poloosy(K, t, G) {
  const [x, y] = DIF, [X1, Y1, Z1] = KP, R = t.Rp - .0005, q0 = R / .0535, zk = Z1 - .0795; K.p('poloosy');
  for (const [s, zf, r] of [[-1, -naAuto(t, [0, 0, G.pp])[2] + .0006, .0245], [1, naAuto(t, [0, 0, G.pl])[2] + .0006, .0150]]) K.in(0, 0, 0, 0, 0, 0, () => { // zf = čelo příruby převodovky, míry kloubu a manžety podle N40-10692
    const zd = zf + .037; K.a(lat([[0, zf], [R - .002, zf], [R, zf + .002], [R, zf + .008], [R - .0014, zf + .009], [R - .0014, zf + .012], [R, zf + .013], [R, zd - .004], [R - .002, zd], [0, zd]], 'z', 44), 'steelDark', x, y, 0);
    for (let i = 0; i < 6; i++) { const a = i * PI2 / 6 + .3, c = .043 * t.Rp / .0505; if (i % 2) K.in(x, y, zd + .0062, 0, 0, a + PI / 6, () => K.a(ext('xy', [...Array.from({ length: 7 }, (_, j) => { const b = -.64 + j * .2133; return [Math.cos(b) * (c + .006), Math.sin(b) * (c + .006)]; }), ...Array.from({ length: 7 }, (_, j) => { const b = .64 - j * .2133; return [Math.cos(b) * (c - .006), Math.sin(b) * (c - .006)]; })], -.0011, .0011, { r: 0, b: 0 }), 'steel')); K.bolt(x + Math.cos(a) * c, y + Math.sin(a) * c, zd + .0084, 'z', .0044, 'steel', .007); } // šrouby po dvou na společné podložce
    const A = [x, y, zd - .010], d = [X1 - x, Y1 - y, zk - A[2]], L = Math.hypot(...d), e = d.map(v => v / L); // hřídel míří od vnitřního kloubu ke středu vnějšího
    K.fr(A, [1 - e[0] * e[0], -e[0] * e[1], -e[0] * e[2]], e, () => {
      K.a(lat([[0, .0104], [R - .0010, .0104], [R - .0010, .0148], [.0400 * q0, .0162], [.0375 * q0, .0220], [0, .0220]], 'z', 40), 'steel'); K.a(lat([[0, .0215], [.0372 * q0, .0215], [.0372 * q0, .0440], [.0350 * q0, .0460], ...manzeta(.0365 * q0, .0255 * q0, .064, 7, .0062 * q0).slice(1, -2).map(([a, b]) => [a, b + .0460]), [.0200 * q0, .1110], [.0190 * q0, .1140], [.0190 * q0, .1250], [0, .1250]], 'z', 32), 'rubber'); K.a(cyl(.0386 * q0, .007, 'z', .0386 * q0, 32), 'steel', 0, 0, .0330); K.a(cyl(.0206 * q0, .006, 'z', .0206 * q0, 26), 'steel', 0, 0, .1190);
      const b = L - .092, g = .0135; K.a(lat(r > .02 ? [[0, .120], [g, .120], [g, .1335], [.0165, .1350], [.0165, .1380], [r - .003, .1420], [r, .1470], [r, b - .058], [r - .003, b - .052], [.0165, b - .046], [.0165, b - .036], [g, b - .032], [g, b], [0, b]] : [[0, .120], [g, .120], [g, .136], [r, .140], [r, b - .036], [g, b - .032], [g, b], [0, b]], 'z', 28), 'cernyKov'); // pravý hřídel je silná trubka, levý plný
      K.a(lat(manzeta(.0225, .0415, .082, 7, .0075), 'z', 30), 'rubber', 0, 0, L - .110); K.a(cyl(.0238, .006, 'z', .0238, 26), 'steel', 0, 0, L - .105); K.a(cyl(.0428, .006, 'z', .0428, 30), 'steel', 0, 0, L - .034);
    });
    K.a(lat([[0, zk - .038], [.0420, zk - .038], [.0440, zk - .034], [.0440, zk - .012], [.0400, zk + .000], [.0300, zk + .007], [.0205, zk + .010], [.0205, zk + .014], [.0132, zk + .015], [.0132, zk + .110], [0, zk + .110]], 'z', 40), 'steelDark', X1, Y1, 0); // vnější kloub s drážkovaným čepem v náboji
  }, [1, 1, s]);
  // plechový kryt nad pravým vnitřním kloubem, přišroubovaný k bloku motoru (N34-11369)
  const ob = (r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + r * Math.cos(a), y + r * Math.sin(a)]; }), F = [...ob(.0660, .45, 3.05, 16), [x - .0655, y - .026], [x - .0790, y - .030]], F2 = [[x - .0790, y - .0288], [x - .0643, y - .0250], ...ob(.0648, 3.05, .45, 16)]; K.a(ext('xy', [...F, ...F2], -.128, -.004, { r: 0, b: 0 }), 'shield');
  for (const z of [-.045, -.105]) K.bolt(x - .0722, y - .0296, z, '-y', .0062, 'zinc', .007);
}
// ---- přípojky pro hadice a kabely, které vedou přes motorový prostor ----
const vodic = (t, P, r) => { const a = naAuto(t, P.at(-2)), p = naAuto(t, P.at(-1)), l = Math.hypot(...p.map((v, i) => v - a[i])); return { p, d: p.map((v, i) => (v - a[i]) / l), r }; };
export const PORTY = Object.fromEntries(Object.values(MOTORY).flat().map(m => { const t = typ(m), F = PRIRUBY[t.f], [x, y] = auto(t, ...F.st), h = F.S.map(i => auto(t, F.B[i][0], F.B[i][1])).sort((a, b) => b[1] - a[1])[0];
  return [m.id, { spojkaTrubka: vodic(t, TRUBKA[t.pr], .0062), startPlus: { p: naAuto(t, [x - .0570, y + .0330, Z + .1730]), d: [0, 0, 1], r: .004 }, kostra: { p: naAuto(t, [...h, Z + .1610]), d: [0, 0, 1], r: .004 } }]; }));

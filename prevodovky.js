// Převodovky 002 (1.2 a 1.4 8V), 02T (1.4 16V a 1.9 SDI), 02R (1.4 TDI a 1.9 TDI 74 kW) a šestistupňová 0A8 (1.9 TDI 96 kW; příruba N34-1057, tvar S34-0692, S34-0695 a S34-0697).
// Obrysy přírub, šrouby, střed diferenciálu a patky jsou odečtené z výkresů S34-0407, S26-0089 a S34-0497 (pohled od motoru), poloha poloos je ověřená výkresem S34-0337.
import { box, cyl, lat, sph, tube, ext, loft, ring, starter } from './stavba.js';

const X0 = .645, Y0 = .375, Z = .072, SP = .190, PI2 = Math.PI * 2; // osa klikového hřídele, dělicí rovina motor/převodovka, dělicí rovina skříní
// c = klikový hřídel ve výkresu, s = metry na bod výkresu, P = obrys příruby [u, v, zaoblení], B = šrouby [u, v, poloměr nálitku], k = vnitřní kružnice [u, v, r]
const T = {
  '002': { c: [588.7, 384], s: .5244e-3, k: [590, 385, 262], D: [.834, .291], rd: .074, vystup: [.6995, .334],
    P: [[318, 176], [334, 157], [356, 168], [400, 142], [452, 104], [500, 89], [555, 77], [606, 71], [632, 60], [652, 56], [668, 68], [672, 90], [745, 126], [800, 168], [846, 212], [872, 227], [889, 236], [889, 262], [887, 300], [894, 370], [891, 440], [884, 498], [896, 524], [880, 547], [862, 556], [858, 588], [836, 606], [800, 632], [752, 652], [700, 671], [644, 692], [622, 700], [596, 692], [560, 692], [500, 678], [440, 656], [418, 646], [400, 612], [360, 574], [334, 545], [318, 480], [306, 420], [262, 412], [254, 392], [262, 366], [262, 330], [290, 300], [300, 262], [312, 235], [330, 210]],
    B: [[343, 184, 18, 1], [275, 392, 20, 1], [648, 78, 18], [869, 247, 18], [871, 523, 23], [430, 635, 15], [623, 680, 17]], otvory: [[282, 342, 20], [836, 572, 20], [256, 316, 14], [377, 103, 14]] },
  '02T': { c: [516.6, 358.2], s: .530e-3, k: [520, 362, 250], D: [.840, .385], rd: .070, vystup: [.706, .371],
    P: [[296, 128, 10], [300, 101, 10], [316, 93, 10], [548, 36, 10], [568, 44, 10], [590, 94, 8], [636, 108, 6], [640, 80, 8], [664, 76, 8], [668, 112, 6], [678, 126, 6], [752, 150, 8], [778, 178, 10], [812, 226, 12], [830, 272, 14], [832, 368, 6], [806, 380, 6], [782, 398, 10], [764, 474, 10], [780, 500, 12], [766, 524, 10], [742, 548, 10], [706, 580, 12], [676, 590, 8], [672, 622, 8], [650, 630, 8], [636, 612, 8], [634, 640, 10], [612, 654, 10], [590, 640, 10], [574, 622, 10], [520, 629, 12], [440, 614, 10], [428, 646, 4], [372, 648, 8], [350, 652, 10], [330, 636, 10], [326, 606, 10], [292, 576, 10], [282, 524, 10], [254, 510, 10], [254, 482, 10], [276, 452, 10], [266, 350, 14], [280, 280, 14], [298, 200, 10]],
    B: [[320, 118, 17], [548, 61, 19], [737, 177, 17], [798, 365, 15], [758, 503, 18], [352, 626, 19], [610, 630, 17], [275, 498, 20]], otvory: [[277, 583, 17]] },
  '02R': { c: [673, 735], s: 1.4e-3, k: [673, 735, 102], D: [.830, .351], rd: .114, vystup: [.708, .362],
    P: [[576, 628, 5], [582, 618, 5], [600, 611, 5], [684, 592, 5], [698, 600, 5], [708, 624, 5], [760, 645, 5], [776, 652, 5], [784, 690, 6], [786, 718, 5], [802, 736, 5], [808, 762, 4], [806, 786, 4], [784, 806, 5], [752, 826, 5], [730, 850, 5], [708, 862, 5], [692, 860, 4], [640, 864, 4], [604, 858, 5], [598, 836, 5], [598, 816, 5], [574, 812, 5], [558, 800, 5], [562, 786, 5], [572, 752, 6], [576, 700, 6]],
    B: [[586, 634, 7], [687, 607, 7], [763, 658, 7], [790, 736, 7], [772, 797, 7], [707, 849, 7], [611, 843, 7], [570, 798, 7]], otvory: [[786, 759, 6]] }
};
T['0A8'] = { ...T['02R'], rd: .117 }; // stejný blok motoru, tedy stejná příruba
export const DIF = { '002': T['002'].D, '02T': T['02T'].D, '02R': T['02R'].D, '0A8': T['0A8'].D };

const auto = (t, u, v) => [X0 - (u - T[t].c[0]) * T[t].s, Y0 - (v - T[t].c[1]) * T[t].s];
// vzdálenost obrysu od středu ve směru úhlu a
const dosah = (P, c, a) => { const dx = Math.cos(a), dy = Math.sin(a); let m = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length], x1 = p[0] - c[0], y1 = p[1] - c[1], ex = q[0] - p[0], ey = q[1] - p[1], d = dx * ey - dy * ex; if (Math.abs(d) < 1e-9) return; const t = (x1 * ey - y1 * ex) / d, w = (x1 * dy - y1 * dx) / d; if (t > 0 && w >= -1e-6 && w <= 1.000001) m = Math.max(m, t); }); return m; };
const obal = Q => { const p = Q.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), pul = L => { const h = []; for (const q of L) { while (h.length > 1 && cr(h.at(-2), h.at(-1), q) <= 0) h.pop(); h.push(q); } h.pop(); return h; }; return [...pul(p), ...pul(p.reverse())]; };
const kruh = (c, r, n = 24) => Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos(i / n * PI2), c[1] + r * Math.sin(i / n * PI2)]);

export function gearbox(K, t) {
  const G = T[t], sest = t === '0A8', big = t === '02R' || sest ? 1.07 : 1, D = G.D, s = G.s, P = G.P.map(([u, v, r]) => [...auto(t, u, v), (r ?? 12) * s]), kr = [...auto(t, G.k[0], G.k[1]), G.k[2] * s]; K.p('prevodovka');
  // příruba k motoru s nálitky pro šrouby
  K.a(ext('xy', P, Z, Z + .011, { r: .006, b: .0012, holes: [kr] }), 'alu');
  for (const [u, v, r, zavrt] of G.B) { const [x, y] = auto(t, u, v), q = Math.max(.0088, r * s); K.a(cyl(q, .026, 'z', q * .92, 22), 'alu', x, y, Z + .0145); if (zavrt) { K.a(cyl(.0055, .030, 'z', .0055, 12), 'zinc', x, y, Z - .006); K.a(cyl(.0096, .009, 'z', .0096, 6), 'zinc', x, y, Z + .033); } else K.bolt(x, y, Z + .0278, 'z', t !== '002' && r * s > .0088 ? .0092 : .0082, 'zinc', .009); }
  for (const [u, v, r] of G.otvory) { const [x, y] = auto(t, u, v); K.a(cyl(r * s, .020, 'z', r * s * .95, 20), 'alu', x, y, Z + .012); K.a(cyl(r * s * .48, .0012, 'z', r * s * .48, 16), 'pit', x, y, Z + .0222); }
  // zvon spojky: od obrysu příruby se stahuje ke skříni s převody
  const C = [.690, .385], N = 72, R0 = Array.from({ length: N }, (_, i) => dosah(P, C, i / N * PI2)), R = R0.map((_, i) => { let q = 0; for (let k = -3; k <= 3; k++) q += R0[(i + k + N) % N]; return Math.min(q / 7, R0[i] + .004); });
  const S1 = i => { const a = i / N * PI2; return Math.hypot(.124 * big * Math.cos(a), .106 * big * Math.sin(a)); }, rada = (z, k, m) => R.map((r, i) => { const a = i / N * PI2, q = (r * k) * (1 - m) + S1(i) * m; return [C[0] + .006 * m + q * Math.cos(a), C[1] + .008 * m + q * Math.sin(a), z]; });
  K.a(loft([rada(Z + .006, .955, 0), rada(Z + .030, .935, 0), rada(Z + .062, .885, .10), rada(Z + .088, .82, .42), rada(Z + .106, .80, .86), rada(SP - .008, .80, 1)], { crease: .75 }), 'alu');
  // paprskovitá žebra zvonu
  for (let i = 0; i < 18; i++) { const j = Math.round(i / 18 * N) % N, a = j / N * PI2, r = R[j], q = S1(j); if (r - q < .012) continue; K.in(C[0], C[1], 0, 0, 0, a, () => K.a(ext('xz', [[q * .80, Z + .008], [r * .972, Z + .008], [r * .955, Z + .034], [r * .905, Z + .070], [q + (r - q) * .30, SP - .014], [q * .80, SP - .008]], -.0021, .0021, { r: .004, b: .0008 }), 'alu')); }
  // společný lem obou skříní: skříň s převody a rozvodovka
  const lem = d => obal([...ring('z', [.700, .395, 0], .124 * big + d, .106 * big + d, 3.4, 40).map(p => [p[0], p[1]]), ...kruh(D, G.rd + d, 40)]), L = lem(.004);
  K.a(ext('xy', L, SP - .012, SP - .0004, { r: .004, b: .001 }), 'alu'); K.a(ext('xy', L, SP + .0004, SP + .009, { r: .004, b: .001 }), 'alu');
  const E = lem(-.003), dl = E.map((a, i) => { const b = E[(i + 1) % E.length]; return Math.hypot(b[0] - a[0], b[1] - a[1]); }), O = dl.reduce((a, b) => a + b, 0), kus = Math.round(O / (big > 1 ? .044 : .054)); // šrouby v dlouhých nálitcích
  for (let k = 0; k < kus; k++) { let d = (k + .3) / kus * O, i = 0; while (d > dl[i]) d -= dl[i++]; const a = E[i], b = E[(i + 1) % E.length], w = d / dl[i], x = a[0] + (b[0] - a[0]) * w, y = a[1] + (b[1] - a[1]) * w; K.a(cyl(.0098, .036, 'z', .0108, 18), 'alu', x, y, SP - .020); K.a(cyl(.0118, .016, 'z', .0100, 18), 'alu', x, y, SP + .010); K.a(cyl(.0052, .007, 'z', .0052, 12), 'zinc', x, y, SP - .0410); K.bolt(x, y, SP + .0182, 'z', .0062, 'zinc', .006); }
  // rozvodovka na straně spojky i převodů
  const rd = G.rd, kd = (z, r, e = 2) => ring('z', [...D, z], r, r, e, 48);
  K.a(loft([kd(.044, .046), kd(.050, .052), kd(Z + .004, .056), kd(Z + .030, rd * .80), kd(Z + .060, rd * .95), kd(SP - .008, rd)], { crease: .6 }), 'alu'); K.a(loft([kd(SP + .006, rd * .985), kd(SP + .020, rd * .93), kd(SP + .034, rd * .72), kd(SP + .046, .052), kd(.247, .048)], { crease: .6 }), 'alu');
  const zeb = big > 1 ? 22 : 14; for (let i = 0; i < zeb; i++) { const a = (i + .5) / zeb * PI2; K.in(...D, 0, 0, 0, a, () => { K.a(ext('xz', [[.040, .058], [.057, .062], [rd * .97, Z + .060], [rd + .003, SP - .010], [rd * .7, SP - .010]], -.0018, .0018, { r: .002, b: .0006 }), 'alu'); K.a(ext('xz', [[.040, .244], [.050, .240], [rd * .80, SP + .036], [rd + .002, SP + .008], [rd * .6, SP + .008]], -.0018, .0018, { r: .002, b: .0006 }), 'alu'); }); }
  if (big > 1) { K.a(lat([[rd * .80, 0], [rd * .84, 0], [rd * .84, .006], [rd * .80, .006]], 'z', 48), 'alu', ...D, Z + .048); }
  // skříň s převody, podélná žebra a zadní víko
  const LL = t === '02R' ? .30 : .27; // délka skříně
  if (sest) skrin6(K); else {
  K.a(loft([ring('z', [.700, .395, SP + .002], .122 * big, .104 * big, 3.4, 40), ring('z', [.698, .396, Z + .20], .118 * big, .100 * big, 3.4, 40), ring('z', [.690, .398, Z + LL], .104 * big, .092 * big, 3.6, 40)]), 'alu'); K.a(loft([ring('z', [.690, .398, Z + LL], .110 * big, .098 * big, 3.6, 40), ring('z', [.690, .398, Z + LL + .010], .110 * big, .098 * big, 3.6, 40)]), 'alu');
  K.a(loft([ring('z', [.686, .398, Z + LL + .010], .096 * big, .084 * big, 3.2, 40), ring('z', [.684, .398, Z + LL + .040], .088 * big, .076 * big, 3.2, 40), ring('z', [.684, .398, Z + LL + .048], .072 * big, .062 * big, 3, 40)]), t === '002' ? 'steelDark' : 'alu');
  for (let i = 0; i < 12; i++) { const a = i / 12 * PI2; K.bolt(.690 + Math.cos(a) * .104 * big, .398 + Math.sin(a) * .092 * big, Z + LL + .012, 'z', .005); }
  const sirka = (y, z) => { const w = (z - SP) / (Z + LL - SP), a = (.122 + (.104 - .122) * w) * big, b = (.104 + (.092 - .104) * w) * big, c = .395 + .003 * w; return a * Math.max(0, 1 - Math.abs((y - c) / b) ** 3.5) ** (1 / 3.5); }, dno = (x, z) => { const w = (z - SP) / (Z + LL - SP), a = (.122 + (.104 - .122) * w) * big, b = (.104 + (.092 - .104) * w) * big, c = .700 - .010 * w; return .395 + .003 * w - b * Math.max(0, 1 - Math.abs((x - c) / a) ** 3.5) ** (1 / 3.5); };
  for (let i = 0; i < 7; i++) { const x = .612 + i * .027; K.a(loft([SP + .006, .235, .290, Z + LL - .002].map(z => { const y = dno(x, z); return [[x - .0020, y + .006, z], [x + .0020, y + .006, z], [x + .0015, y - .0055, z], [x - .0015, y - .0055, z]]; }), { crease: .4 }), 'alu'); } // žebra na dně
  for (const z of [.232, .272]) K.a(loft([ring('z', [.697, .3965, z - .002], (.1195 - (z - SP) * .11) * big, (.1015 - (z - SP) * .075) * big, 3.4, 40), ring('z', [.697, .3965, z + .002], (.1195 - (z - SP) * .11) * big, (.1015 - (z - SP) * .075) * big, 3.4, 40)], { crease: .5 }), 'alu'); // obvodová žebra
  for (const y of [.335, .372, .410]) for (const q of [-1, 1]) K.a(loft([SP + .006, .240, Z + LL - .002].map(z => { const w = .700 - .010 * (z - SP) / (Z + LL - SP) + q * sirka(y, z); return [[w - q * .005, y - .002, z], [w - q * .005, y + .002, z], [w + q * .0050, y + .0015, z], [w + q * .0050, y - .0015, z]]; }), { crease: .4 }), 'alu');
  }
  // plnicí a vypouštěcí šroub, patky pro kyvnou vzpěru
  const xs = sest ? .580 : .700 - .010 - .119 * big; K.a(cyl(.0145, .008, 'x', .0145, 22), 'alu', xs, .352, .222); K.a(cyl(.0105, .006, 'x', .0105, 20), 'zinc', xs - .005 * big, .352, .222); K.a(cyl(.0055, .001, 'x', .0055, 6), 'pit', xs - .0085 * big, .352, .222);
  if (t === '02T') for (const [x, h] of [[.652, .236], [.735, .236]]) K.a(cyl(.0135, h + .012 - .2260, 'y', .0150, 22), 'alu', x, (h + .012 + .2260) / 2, .082); else for (const [x, h] of [[.540, .240], [.734, .222]]) K.a(cyl(.0135, h - .1970, 'y', .0150, 22), 'alu', x, (h + .1970) / 2, .072);
  // příruby pro poloosy
  K.a(cyl(.030, .024, 'z', .030, 28), 'steelDark', ...D, .042); K.a(cyl(.030, .012, 'z', .030, 28), 'steelDark', ...D, .247);
  // řazení a spojka
  if (t === '002') { K.a(box(.10, .034, .075, .010), 'alu', .735, .505, Z + .175); K.a(cyl(.016, .055, 'y'), 'steel', .745, .545, Z + .175); K.a(box(.030, .008, .085, .003), 'steel', .745, .572, Z + .200, 0, .5); K.a(sph(.009), 'steel', .765, .582, Z + .235); K.a(sph(.009), 'steel', .722, .560, Z + .14); }
  else if (sest) razeni6(K);
  else { K.a(lat([[0, 0], [.034, 0], [.034, .030], [.022, .040], [.022, .072], [0, .074]], 'y', 28), 'alu', .742, .488, Z + .165); K.a(box(.020, .010, .100, .004), 'steel', .742, .566, Z + .185, 0, .4); K.a(cyl(.013, .026, 'z', .013, 20), 'steelDark', .725, .566, Z + .232); K.a(sph(.009), 'steel', .768, .578, Z + .150); K.a(box(.060, .008, .022, .003), 'steel', .775, .552, Z + .165); }
  if (sest) { K.a(tube([[.706, .565, .292], [.77, .565, .300], [.88, .48, .230], [.985, .42, .055]], .0065), 'black'); K.a(tube([[.592, .572, .222], [.68, .585, .215], [.85, .50, .165], [.985, .41, .025]], .0065), 'black'); K.a(cyl(.0085, .030, 'x', .0085, 16), 'black', .560, .478, Z + .052); K.a(tube([[.546, .478, Z + .052], [.528, .50, Z + .08], [.560, .60, Z + .16], [.74, .66, Z + .16]], .0042), 'black'); K.a(cyl(.0105, .034, 'y', .0090, 16), 'black', .705, .512, .345); starter(K, .520, .405, Z - .012, .2); return; }
  K.a(tube([[.745, .582, Z + .235], [.80, .560, Z + .235], [.90, .470, Z + .16], [.985, .42, .055]], .0065), 'black'); K.a(tube([[.765, .575, Z + .14], [.83, .545, Z + .14], [.91, .46, Z + .09], [.985, .41, .025]], .0065), 'black');
  K.a(cyl(.017, .075, 'x', .017, 20), 'black', .575, .515, Z + .105, 0, 0, -.25); K.a(cyl(.006, .04, 'x'), 'steel', .628, .502, Z + .105, 0, 0, -.25); K.a(box(.05, .03, .04, .006), 'alu', .600, .488, Z + .105); K.a(tube([[.538, .523, Z + .105], [.52, .56, Z + .13], [.60, .60, Z + .20], [.74, .66, Z + .16]], .0042), 'black');
  K.a(box(.022, .022, .022, .003), 'black', .60, .492, Z + .24); // spínač couvacích světel
  starter(K, .520, .405, Z - .012, .2);
}

// skříň šestistupňové převodovky: tři válcová lůžka hřídelů vedle sebe, u hnacího hřídele kulaté víko
function skrin6(K) {
  const H = [[X0, Y0, .056, .050], [.716, .322, .061, .052], [.728, .450, .058, .049]], C = [.694, .384], N = 72, P = obal(H.flatMap(([x, y, r]) => kruh([x, y], r, 40))), rada = (d, z) => Array.from({ length: N }, (_, i) => { const a = i / N * PI2, r = dosah(P, C, a) + d; return [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a), z]; });
  K.a(loft([rada(.012, SP + .002), rada(.006, .225), rada(.002, .300), rada(-.003, .338), rada(-.010, .345)], { crease: .6 }), 'alu'); for (const z of [.228, .262, .298]) K.a(loft([rada(.013 - (z - SP) * .05, z - .002), rada(.013 - (z - SP) * .05, z + .002)], { crease: .4 }), 'alu');
  for (const [x, y, , r] of H) K.a(lat([[r + .002, .336], [r, .352], [r - .002, .386], [r - .007, .394], [r - .013, .396], [0, .396]], 'z', 44), 'alu', x, y, 0);
  K.a(lat([[.0360, .3955], [.0360, .3990], [.0340, .4005], [.0080, .4005], [.0060, .3990], [0, .3990]], 'z', 44), 'steelDark', X0, Y0, 0); for (let i = 0; i < 12; i++) { const a = i / 12 * PI2; K.a(cyl(.0028, .0016, 'z', .0020, 8), 'steelDark', X0 + Math.cos(a) * .026, Y0 + Math.sin(a) * .026, .4008); }
  for (const [[x0, y0], [x1, y1]] of [[H[0], H[1]], [H[1], H[2]], [H[2], H[0]]]) { const l = Math.hypot(x1 - x0, y1 - y0); K.in((x0 + x1) / 2, (y0 + y1) / 2, .360, 0, 0, Math.atan2(y1 - y0, x1 - x0), () => K.a(box(l, .0060, .036, .001), 'alu')); }
  for (let i = 0; i < 14; i++) { const a = (i + .5) / 14 * PI2, r = dosah(P, C, a); K.in(C[0], C[1], 0, 0, 0, a, () => K.a(ext('xz', [[r - .02, SP + .010], [r + .014, SP + .010], [r + .006, .300], [r - .004, .336], [r - .02, .336]], -.0018, .0018, { r: .002, b: .0006 }), 'alu')); }
}
// řazení šestistupňové převodovky: trojúhelníkové víko se třemi šrouby, drážkovaný hřídel, páka se závažím a volicí páka
function razeni6(K) {
  K.fr([.640, .452, .262], [.95, .20, 0], [0, 0, 1], () => {
    K.a(lat([[.040, -.030], [.036, .012], [0, .012]], 'y', 32), 'alu'); K.a(ext('xz', [[-.052, -.020], [-.036, -.040], [.046, -.030], [.052, -.014], [.016, .052], [-.004, .054]], .012, .021, { r: .014, b: .0015 }), 'alu'); for (const [x, z] of [[-.040, -.027], [.040, -.018], [.006, .042]]) K.bolt(x, .021, z, 'y', .0062, 'zinc', .007);
    K.a(lat([[.024, .020], [.022, .034], [.016, .040], [.0125, .042], [.0125, .056], [0, .056]], 'y', 32), 'alu'); K.a(cyl(.0085, .048, 'y', .0085, 20), 'steel', 0, .078, 0); K.a(box(.030, .010, .100, .004), 'steel', .010, .092, .018, 0, .42); K.a(cyl(.016, .022, 'z', .016, 22), 'steelDark', -.026, .092, -.038); K.a(sph(.0085), 'steel', .050, .100, .034); K.a(box(.070, .007, .020, .003), 'steel', -.030, .068, -.024, 0, .35); K.a(sph(.0085), 'steel', -.062, .076, -.040); });
}

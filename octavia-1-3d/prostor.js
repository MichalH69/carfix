// Motorový prostor Octavie I kolem motoru: plechy, vodní kanál, přední stěna, chlazení, elektrika, vzduchový filtr, brzdy, klimatizace, lůžka agregátu.
// Rozmístění podle dílenských příruček (montážní práce S50-0117, S50-0118, S66-0070, elektrika A27-0002, klimatizace S87-0078, podvozek S45-0026, motor S24-0609, N20-0343), míry z miry.js, zbytek odhad.
// o.v: 'b' = benzin, 'd' = diesel; o.tur = mezichladič vpravo vpředu; o.filtr = skříň filtru vlevo; o.id = motor; o.ac = klimatizace
import { cyl, lat, sph, tor, ext as profil, loft, ring, THREE } from './stavba.js';
import { zaKolem } from './podvozek.js';
import { tube, vlna, box, rovne, draty } from './pomucky.js';
import { VEZ, PODELNIK, PRICKA, KP, HRDLA, ULOZENI, kapota, lerp } from './miry.js';
import { PRIPOJKY as P14 } from './motory-14.js';
import { PRIPOJKY as PB } from './motory-benzin.js';
import { PRIPOJKY as PT } from './motory-18t.js';
import { PRIPOJKY as PD } from './diesel.js';
const ext = (p, P, a, b, o) => rovne(profil(p, P, a, b, o), p, a, b);

// ---- společné tvary ----
const L3 = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const cesta = (P, R = .030, d = .012) => { const V = [P[0]]; // trubka s ohyby o poloměru R: body po délce d
  for (let i = 1; i < P.length - 1; i++) { const [a, b, c] = [P[i - 1], P[i], P[i + 1]], la = L3(a, b), lc = L3(b, c), k = Math.min(R, la * .49, lc * .49), p = mix(b, a, k / la), q = mix(b, c, k / lc); for (let j = 0; j <= 6; j++) V.push(mix(mix(p, b, j / 6), mix(b, q, j / 6), j / 6)); } V.push(P.at(-1));
  let S = 0; for (let i = 1; i < V.length; i++) S += L3(V[i], V[i - 1]); const n = Math.max(2, Math.round(S / d)), o = [V[0]]; let i = 1, z = 0; for (let j = 1; j < n; j++) { const s = S * j / n; while (i < V.length - 1 && z + L3(V[i], V[i - 1]) < s) { z += L3(V[i], V[i - 1]); i++; } o.push(mix(V[i - 1], V[i], Math.min(1, (s - z) / (L3(V[i], V[i - 1]) || 1)))); } o.push(V.at(-1)); return o; };
const trub = (K, P, r, mat, o = {}) => { const c = cesta(P, o.R, o.d); K.a(tube(c, r, { m: o.m || 8, n: c.length - 1 }), mat); };
const spona = (K, p, q, r) => { const L = L3(p, q); K.a(tube([mix(p, q, .012 / L), mix(p, q, .020 / L)], r + .0018, { n: 2 }), 'steel'); };
const hose = (K, pts, r, o = {}) => { const c = cesta(pts, o.R || .040, o.d || .014); K.a(tube(c, r, { n: c.length - 1, m: o.m || (r > .009 ? 12 : 8) }), o.mat || 'rubber'); if (o.c !== 0) { spona(K, pts[0], pts[1], r); spona(K, pts.at(-1), pts.at(-2), r); } };
const rib = (K, p, r = .0095) => K.a(vlna(cesta(p, .045, .020), r, { rib: .0145, dep: .20, m: 7 }), 'black'); // svazek ve vlnité trubce
// plášť s dutým nebo tenkostěnným řezem: konce uzavírají správně rozdělené trojúhelníky
const plny = (K, mat, R, crease) => { K.a(loft(R, { cap: false, crease }), mat);
  for (const [r, q] of [[R[0], R[1]], [R[R.length - 1], R[R.length - 2]]]) { const d = [0, 1, 2].map(i => r.reduce((s, p, j) => s + p[i] - q[j][i], 0)), D = d.map(Math.abs), o = D.indexOf(Math.max(...D)), u = (o + 1) % 3, v = (o + 2) % 3, P = [];
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(r.map(p => new THREE.Vector2(p[u], p[v])), [])) { const [a, b, c] = [r[i], r[j], r[k]], S = (b[u] - a[u]) * (c[v] - a[v]) - (b[v] - a[v]) * (c[u] - a[u]); P.push(...a, ...((S > 0) === (d[o] > 0) ? [...b, ...c] : [...c, ...b])); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); K.a(g, mat); } };

// ---- plechy: podélníky, vnitřní blatníky, věže, příčná stěna s vodním kanálem ----
const SKLON = (() => { const d = [VEZ[0] - .926, VEZ[1] - .366, VEZ[2] - .624], L = Math.hypot(...d); return d.map(v => v / L); })(); // osa tlumiče (dolní konec podle podvozek.js)
const VP = { x: VEZ[0] - .0128, z: VEZ[2] + .0140, r: .0935 }; // půdorys pláště věže ve výšce plechu nad kolem
const nadKolem = x => KP[1] + Math.sqrt(Math.max(0, lerp([.66, .80], [.3745, .385], x) ** 2 - (x - KP[0]) ** 2)); // plech nad kolem, těsně nad plastovou vložkou
const LEM = [[.38, .40, .50, .60, .70, .80, .90, 1.0, 1.1, 1.2], [.652, .656, .663, .670, .675, .680, .684, .687, .689, .700], [.668, .672, .703, .725, .745, .763, .779, .794, .808, .823]], lemZ = x => lerp(LEM[0], LEM[1], x), lemY = x => lerp(LEM[0], LEM[2], x); // spodní hrana lemu blatníku v plechách (díl apron)
const HRZ = [0, .10, .20, .30, .35, .45, .55, .60, .65, .70], HRX = [1.038, 1.039, 1.044, 1.051, 1.057, 1.079, 1.111, 1.129, 1.169, 1.208], HRY = [.911, .911, .911, .910, .909, .908, .905, .903, .898, .893], hrana = z => [lerp(HRZ, HRX, Math.abs(z)), lerp(HRZ, HRY, Math.abs(z))]; // přední hrana krytu pod sklem (díl podokno)
const SY = [.30, .50, .60, .68, .735, .765, .790, .815, .850, .885], SX = [PRICKA.x, PRICKA.x, 1.187, 1.182, 1.168, 1.140, 1.108, 1.092, 1.087, PRICKA.xNahore];
export const stena = (y, z = 0) => Math.max(lerp(SY, SX, y) + .062 * lerp([.155, .200, .465, .500], [0, 1, 1, 0], z) * lerp([.720, .770, .835, .868], [0, 1, 1, 0], y), y > .79 && Math.abs(z) > .36 ? hrana(z)[0] + .012 : 0); // příčná stěna; vlevo ustupuje posilovači brzd
export const OBRYS = [...[0, .10, .20, .30, .35, .45, .55, .60].map(z => [hrana(z)[0], hrana(z)[1], z])]; // hrana, na které leží těsnění kapoty
export const noszlom = z => .150 + .010 * (Math.abs(z) / .5) ** 2; // líc výztuhy nárazníku: těsně za pěnou v plechách
function plechy(K, o) {
  K.p('skelet'); const { z0, z1, y0, y1, x0 } = PODELNIK, zc = (z0 + z1) / 2, T = VP, hv = x => Math.sqrt(Math.max(0, T.r ** 2 - (x - T.x) ** 2));
  K.both(() => {
    // podélník: uzavřený nosník s přírubou, vzadu navazuje na podélník podlahy
    K.a(loft([x0, .42, .60, .80, 1.00, 1.062].map(x => { const a = z0, b = z1, c = .007; return [[a + c, y0], [b - c, y0], [b, y0 + c], [b, y1 - c], [b - c, y1], [a + c, y1], [a, y1 - c], [a, y0 + c]].map(([z, y]) => [x, y, z]); }), { crease: .5 }), 'paintDark');
    K.a(box(1.062 - x0 - .02, .0030, .012, 0), 'paintDark', (x0 + 1.062) / 2, y0 - .001, z0 + .010); K.a(box(.60, .0030, .012, 0), 'paintDark', .752, y1 - .001, z1 + .005); // svarové lemy
    K.a(ext('zy', [[z0 - .010, y0 - .001], [z1 + .004, y0 - .001], [z1 + .004, y1 + .003], [z0 - .010, y1 + .003]], x0 - .004, x0 + .003, { r: .010, b: .001 }), 'paintDark'); for (const [z, y] of [[.418, .478], [.418, .572], [.472, .478], [.472, .572]]) K.a(cyl(.0060, .001, 'x', .0060, 12), 'pit', x0 - .0044, y, z);
    for (const x of [.52, .62, .88]) K.a(cyl(.009, .001, 'z', .009, 16), 'pit', x, .528, z0 - .0003);
    // vnitřní blatník: od podélníku přes plech nad kolem k lemu blatníku; kolem věže se dělí na vnitřní a vnější pás
    const w = x => lerp([.53, .60, .70, .84, .90, 1.05, 1.10, 1.19], [.500, .498, .494, .490, .487, .487, .496, .500], x);
    const uvnitr = x => { const s = nadKolem(x), zz = w(x), e = Math.min(.586, s - .004), v = Math.abs(x - T.x) < T.r + 1e-6, zi = v ? T.z - hv(x) : .580; const zu = zz + lerp([.66, .70, .83, .88], [0, .0395, .0395, 0], x); return [[.470, Math.min(.5865, e)], [zz - .004, e], [zz + (zu - zz) * .3, e + .003], [zu, Math.max(e + .004, Math.min(.602, s - .018))], [zu, Math.max(e + .005, s - .014)], [zu + .004, Math.max(e + .006, s - .004)], [Math.max(zu + .014, .53), s + .001], [.565, s + .001]].map(([z, y]) => [x, y, v ? Math.min(z, zi) : z]); };
    const venku = x => { const s = nadKolem(x), a = lemZ(x), h = lemY(x), v = Math.abs(x - T.x) < T.r + 1e-6, zi = v ? T.z + hv(x) : .568; return [[.568, s + .001], [.610, s + .001], [.634, s + .004], [.646, s + .014], [Math.min(a - .010, .655), s + (h - s) * .45], [a - .006, h - .022], [a + .0015, h + .004], [a + .002, h + .014]].map(([z, y], i) => [x, Math.min(y, i > 3 ? 9 : h - .03 + i * .004), v ? Math.max(z, zi + i * .0008) : z]); };
    const oko = Array.from({ length: 15 }, (_, i) => T.x - T.r * Math.cos(i * Math.PI / 14)), celek = X => K.a(loft(X.map(x => [...uvnitr(x), ...venku(x)]), { open: 1, crease: .55 }), 'paintDark');
    celek([.548, .56, .58, .60, .63, .66, .69, .72, .76, .80, .84, oko[0]]); celek([oko[14], 1.085, 1.105, 1.13, 1.155, 1.176]); K.a(loft(oko.map(uvnitr), { open: 1, crease: .55 }), 'paintDark'); K.a(loft(oko.map(venku), { open: 1, crease: .55 }), 'paintDark');
    // přední stěna podběhu a horní podélník nad ním až ke světlometu
    K.a(loft([[.548, .425], [.543, .455], [.541, .500], [.541, .560], [.543, .580]].map(([x, y]) => [[x, y, .500], [x, y, .580], [x, y, .652]]), { open: 1 }), 'paintDark'); K.a(loft([[.541, .570], [.541, .640], [.545, .700]].map(([x, y]) => [[x, y, .618], [x, y, .655]]), { open: 1 }), 'paintDark');
    K.a(loft([.405, .44, .48, .52, .556].map(x => { const a = lemZ(x) + .004, h = lemY(x); return [[x, h + .014, a], [x, h + .004, a - .001], [x, h - .004, a - .010], [x, h - .040, a - .012], [x, h - .046, a - .004], [x, h - .046, a + .040]]; }), { open: 1, crease: .5 }), 'paintDark');
    // spodní části podběhu za kolem a boky prostoru pro nohy
    K.a(loft([.42, .46, .50, .55, .60, .628].map(y => { const p = 1.190, r = Math.max(p + .001, zaKolem(y) + .012); return [[p, y, .505], [r, y, .505], [r, y, .600]]; }), { open: 1, crease: .5 }), 'black2');
    // věž tlumiče: otvor s uložením, límec, plášť dolů pod plech nad kolem
    { const [a, b, c] = SKLON; K.fr(VEZ, [b, -a, 0], [-c * a, -c * b, 1 - c * c], () => { K.a(lat([[.0455, .0046], [.0475, .0056], [.0510, .0046], [.0560, .0002], [.0760, -.0018], [.0835, -.0060], [.0870, -.0150], [.0885, -.0400], [.0905, -.0900], [.0935, -.1400]], 'y', 48), 'paintDark'); for (let i = 0; i < 3; i++) K.a(cyl(.0045, .001, 'y', .0045, 12), 'pit', Math.cos(i * 2.094 + .5) * .068, -.0006, Math.sin(i * 2.094 + .5) * .068); }); }
    // kuželový přechod věže do plechu nad kolem, u podélníku a u lemu blatníku se zužuje
    { const RL = [.0935, .105, .112, .116, .120, .130, .142], YL = [.744, .731, .719, .711, .7025, .691, .679], S = [0, .24, .40, .48, .56, .76, 1], th = Array.from({ length: 49 }, (_, i) => i / 48 * 2 * Math.PI), ke = th.map(t => { const q = Math.sin(t); return Math.min(.142, Math.max(.0890, q < -.01 ? (T.z - .4975) / -q : q > .01 ? (.6680 - T.z) / q : .142)); }), vy = (t, r) => lerp(RL, YL, r) + .008 * lerp([.10, .45], [0, 1], Math.sin(t)) * lerp([.118, .142], [1, 0], r), bod = (t, r, y) => [T.x + Math.cos(t) * r, y, T.z + Math.sin(t) * r];
      K.a(loft([th.map(t => [T.x + .0068 + Math.cos(t) * .0875, .752, T.z - .0078 + Math.sin(t) * .0875]), ...S.map(q => th.map((t, i) => { const a = Math.min(.0935, ke[i] - .0005), r = a + (ke[i] - a) * q; return bod(t, r, vy(t, r)); })), th.map((t, i) => { const y = vy(t, ke[i]), p = bod(t, ke[i] + .0004, 0); return [p[0], Math.min(y - .002, nadKolem(p[0]) - .0005 - (Math.sin(t) < -.3 ? .014 : 0)), p[2]]; })], { open: 1, crease: .6 }), 'paintDark'); }
  });
  // příčná stěna pod vodním kanálem
  const zz = [-1, -.86, -.74, -.62, -.5, -.38, -.26, -.14, 0, .14, .22, .29, .36, .44, .52, .60, .68, .76, .86, 1], Y = [.498, .55, .60, .625, .630, .70, .735, .765], W = [.505, .505, .505, .505, .690, .690, .692, .694];
  K.a(loft(Y.map((y, i) => zz.map(q => [stena(y, q * W[i]), y, q * W[i]])), { open: 1, crease: .4 }), 'black2');
  { const p = [[.505, .500], [.505, .300], [.212, .300], [.186, .319], [.149, .444], [.134, .469], [.100, .4805]]; K.a(ext('zy', [...p, ...p.map(([z, y]) => [-z, y]).reverse()], PRICKA.x - .0015, PRICKA.x + .0010, { r: .004, b: 0 }), 'black2'); } // spodek stěny nad ústím tunelu
  K.a(lat([[.0410, -.016], [.0450, -.016], [.0470, -.010], [.0455, -.005], [.0540, -.003], [.0580, .001], [.0410, .001]], 'x', 32), 'rubber', PRICKA.x - .0015, .3925, .2455); // manžeta hřídele řízení
  // pohltivá deska na stěně za motorem
  K.a(loft([.470, .505, .60, .69].map(y => [-.300, -.20, -.10, 0, .10, .165].map(z => [stena(y, z) - .009, y, z])), { open: 1, crease: .5 }), 'felt'); for (const [y, z] of [[.505, -.25], [.505, .13], [.67, -.25], [.67, .13], [.60, 0]]) K.a(cyl(.011, .003, 'x', .009, 16), 'black', stena(y, z) - .011, y, z);
  // vodní kanál za stěnou: dno a zadní stěna pod sklem, odtoky na krajích
  K.a(loft([-.69, -.5, -.3, -.1, .1, .3, .5, .69].map(z => { const a = Math.max(stena(.79, z), hrana(z)[0]) + .006; return [[a, .790, z], [a + .02, .782, z], [1.245, .782, z], [1.262, .800, z], [1.272, .880, z]]; }).reduce((R, r) => (r.forEach((p, i) => (R[i] ||= []).push(p)), R), []), { open: 1, crease: .5 }), 'paintDark');
  K.both(() => K.a(tor(.018, .003, 'y', 22), 'rubber', 1.200, .784, .600));
  // přední stěna vodního kanálu; nahoře se ohýbá dopředu pod hranu krytu pod sklem
  K.p('mezistena'); const zm = [...Array.from({ length: 25 }, (_, i) => -.640 + i * .032), .155, .170, .185, .200, .230, .270, .310, .350, .390, .430, .465, .477, .489, .500, .520, .545, .570, .600, .620, .640], Ym = [.765, .770, .780, .7905, .805, .820, .835, .846, .857, .868], hz = z => Math.max(0, Math.abs(z) - .56) * .05;
  K.a(loft([...Ym.map(y => zm.map(z => [stena(y, z), y, z])), zm.map(z => [stena(.885, z), PRICKA.y - .001 - hz(z), z]), zm.map(z => [stena(.885, z) + .012, PRICKA.y - hz(z), z])], { open: 1, crease: .5 }), 'paintDark');
  K.both(s => K.a(loft([.752, .775, .7905, .81, .84, .866, .879].map(y => [[0, .634], [.004, .650], [.016, .666], [.036, .678], [.070, .686]].map(([a, q]) => [stena(y, s * .634) + a, y, q])), { open: 1, crease: .7 }), 'paintDark')); // zaoblené rohy k blatníkům
  for (const z of [-.50, -.12, .13]) { const y = .838; K.a(box(.004, .034, .070, .001), 'paintDark', stena(y, z) - .001, y, z); } // prolisy
  for (const z of [-.42, -.02, .10]) K.bolt(stena(.850, z) - .001, .850, z, '-x', .0050, 'zinc', .005);
  // těsnění kapoty na přední hraně krytu pod sklem, na koncích se stáčí dozadu (S66-0070 pozice 4)
  K.p('tesneni-kapoty'); const te = Array.from({ length: 63 }, (_, i) => -.62 + i * .02), smer = z => { const [a] = hrana(z - .004), [b] = hrana(z + .004), d = (b - a) / .008, L = Math.hypot(d, 1); return [d / L, 1 / L]; };
  plny(K, 'rubber', te.map(z => { const [x, y] = hrana(z), [d, c] = smer(z), h = Math.min(.0135, kapota(x, z) - .012 - y); return [[.0050, -.034], [.0080, -.030], [.0080, -.008], [.0125, .001], [.0115, h * .62], [.0070, h * .94], [.0020, h], [-.0030, h * .80], [-.0050, h * .45], [-.0110, .0036], [-.0110, .0016], [.0014, .0016], [.0014, -.034]].map(([e, q]) => [x - e * c, y + q, z + e * d]); }), .55);
}

// ---- přední stěna, zámek kapoty, výztuha nárazníku, houkačky (montážní práce S50-0117, S50-0118) ----
const lampaX = z => lerp([.335, .40, .45, .48, .52, .56, .60, .64, .68, .72], [.300, .303, .321, .331, .345, .359, .374, .389, .405, .420], Math.abs(z)); // zadní stěna světlometu v plechách
const KRP = z => lerp([0, .20, .30, .34, .38, .45, .52, .60, .650], [.208, .211, .222, .238, .252, .276, .302, .334, .356], Math.abs(z)), KRZ = z => lerp([0, .20, .30, .34, .38, .45, .52, .60, .650], [.338, .338, .341, .346, .352, .368, .390, .416, .436], Math.abs(z)); // přední a zadní hrana horní příčky
const vrchP = (x, z) => Math.min(.707, kapota(x, z) - .040 - .010 * Math.max(0, (.24 - x) / .04)); // horní plocha příčky pod kapotou
function predek(K, o) {
  K.p('predni-stena');
  // horní příčka: žlab otevřený dolů, nad světlomety se ztenčuje
  const rez = z => { const a = KRP(z), b = KRZ(z), n = Math.abs(z) > .335, h = n ? .012 : .040, t = .0026, y = x => Math.max(n ? .6815 : 0, vrchP(x, z)), m = (a + b) / 2; return [[a, y(a) - h], [a, y(a) - .006], [a + .006, y(a + .006)], [a + .030, y(a + .030)], [m, y(m) + .0025], [b - .030, y(b - .030) + .0025], [b - .006, y(b - .006)], [b, y(b) - .006], [b, y(b) - h * 1.05], [b - t, y(b) - h * 1.05], [b - t, y(b) - .008], [b - .010, y(b) - t - .003], [m, y(m) - t], [a + .032, y(a + .030) - t], [a + t + .005, y(a) - .008], [a + t, y(a) - h]].map(([x, q]) => [x, q, z]); };
  const Z = [0, .04, .08, .12, .16, .20, .24, .28, .315, .334, .336, .36, .40, .44, .48, .52, .56, .60, .630, .650]; plny(K, 'plastic', [...Z.slice(1).reverse().map(z => -z), ...Z].map(rez), .5);
  // dva oválné prolisy vedle zámku a šrouby do blatníků
  for (const [z, w] of [[.135, .070], [-.135, .070], [.245, .050], [-.245, .050]]) { const x = .276, y = vrchP(x, z) + .0016; K.a(ext('xz', [[x - .016, z - w / 2], [x + .016, z - w / 2], [x + .016, z + w / 2], [x - .016, z + w / 2]], y - .001, y + .0014, { r: .0155, b: .0004 }), 'pit'); }
  K.both(() => { for (const z of [.300, .600]) { const x = (KRP(z) + KRZ(z)) / 2; K.bolt(x, Math.max(z > .335 ? .6815 : 0, vrchP(x, z)) + .0005, z, 'y', .0060, 'zinc', .0035); } });
  for (const [x, z, a, b, m] of [[.300, .040, .034, .052, 'yellow'], [.300, -.040, .034, .066, 'grey'], [.300, -.330, .030, .050, 'grey']]) { const y = vrchP(x, z) + .0030; K.a(box(a, .0006, b, 0), m, x, y, z, 0, 0, .06); for (let i = 0; i < 4; i++) K.a(box(.0012, .0002, b * (.70 - .12 * (i % 2)), 0), 'black', x - a * .30 + i * a * .19, y + .0005, z, 0, 0, .06); }
  // svislé sloupky vedle chladiče s přírubou na čele podélníku a držáky chladiče
  K.both(s => { K.a(loft([[.2135, .262, .352], [.440, .262, .352], [.470, .308, .354], [.680, .308, .354], [.688, .262, .346]].map(([y, a, b]) => { const t = .004; return [[a, y, .368], [a, y, .410], [b, y, .410], [b, y, .410 - t], [a + t, y, .410 - t], [a + t, y, .368 + t], [b, y, .368 + t], [b, y, .368]]; }), { cap: false, crease: .4 }), 'plastic');
    K.a(ext('zy', [[.404, .4705], [.492, .4705], [.492, .600], [.404, .600]], .3462, .3545, { r: .010, b: .001, holes: [[[[.428, .500], [.462, .500], [.462, .555], [.428, .555]], .008]] }), 'plastic'); for (const [z, y] of [[.418, .478], [.418, .572], [.472, .478], [.472, .572]]) K.bolt(.3460, y, z, '-x', .0070, 'zinc', .007);
    for (const y of [.26, .33, .40]) K.a(box(.084, .004, .034, .001), 'plastic', .306, y, .389);
    for (const y of [.290, .575]) { K.a(box(.030, .046, .026, .003), 'plastic', .318, y, .356); K.a(cyl(.0095, .018, 'z', .0095, 16), 'rubber', .318, y, .345); K.bolt(.3335, y, .358, 'x', .0050, 'zinc', .004); } }); // držáky chladiče s pryží
  // spodní příčka s pryžovým uložením
  K.a(ext('xy', [[.236, .2135], [.352, .2135], [.352, .2300], [.344, .2300], [.344, .2175], [.244, .2175], [.244, .2340], [.236, .2340]], -.412, .412, { r: .002, b: 0 }), 'plastic'); for (let i = 0; i < 14; i++) K.a(box(.100, .005, .004, .001), 'plastic', .294, .2190, -.390 + i * .06); // pod ní prochází spodní kryt motoru
  // vedení vzduchu od masky k chladiči
  K.both(() => { K.a(loft([[.176, .300, .530, .660], [.205, .318, .530, .676], [.258, .333, .530, .682]].map(([x, z, a, b]) => [[x, a, z], [x, b, z]]), { open: 1 }), 'black2'); K.a(loft([[.215, .235], [.262, .235]].map(([x, y]) => [[x, y, 0], [x, y, .335]]), { open: 1 }), 'black2'); });

  // zámek kapoty uprostřed na zadní straně příčky, lanko k levému blatníku a do kabiny
  K.p('zamek-kapoty'); K.in(.340, .638, 0, 0, 0, 0, () => {
    K.a(ext('zy', [[-.050, .000], [.050, .000], [.050, .052], [.030, .066], [.012, .066], [.0085, .048], [-.0085, .048], [-.012, .066], [-.030, .066], [-.050, .052]], .001, .005, { r: .004, b: .0004 }), 'zinc');
    K.a(ext('zy', [[-.012, .052], [.012, .058], [.016, .050], [.004, .042], [.006, .026], [-.014, .022], [-.026, .034]], .0060, .0120, { r: .004, b: .0006 }), 'steel'); K.a(ext('zy', [[.020, .056], [.032, .052], [.030, .022], [.014, .020], [.014, .032], [.022, .038]], .0060, .0120, { r: .004, b: .0006 }), 'steelDark');
    for (const z of [-.012, .022]) K.a(cyl(.0055, .016, 'x', .0055, 16), 'steel', .008, .030, z); K.a(tube(Array.from({ length: 41 }, (_, i) => [.0125 + Math.cos(i * 1.05) * .0045, .040 + Math.sin(i * 1.05) * .0045, -.040 + i * .0016]), .0010, { m: 5, n: 110 }), 'steel'); K.a(box(.016, .014, .030, .002), 'black', .010, .016, -.058); for (const z of [-.040, .040]) K.bolt(.005, .012, z, 'x', .0062, 'zinc', .005); });
  K.a(box(.0060, .060, .118, .001), 'plastic', .3375, .670, 0); // deska zámku na příčce
  const lz = z => [KRZ(z) + .004, vrchP(KRZ(z), z) - .020, z]; K.a(tube([[.350, .662, .030], [.352, .664, .060], ...[.12, .19, .26, .32, .38, .44, .50, .56].map(lz), [.426, .688, .630], [.470, .692, .640], [.56, .714, .650], [.68, .738, .655], [.80, .757, .660], [.92, .776, .662], [1.02, .792, .660], [1.09, .796, .640], [1.150, .770, .600], [1.180, .730, .560]], .0034, { m: 6, n: 78 }), 'black');

  // výztuha nárazníku za pěnou, deformační členy na čela podélníků
  K.p('pricnik-narazniku'); const rada = (n, m) => Array.from({ length: n }, (_, i) => -m + i * 2 * m / (n - 1)), q = [[.046, -.050], [.006, -.050], [0, -.044], [0, -.030], [.007, -.024], [.007, -.018], [0, -.012], [0, .012], [.007, .018], [.007, .024], [0, .030], [0, .044], [.006, .050], [.046, .050], [.046, .044], [.010, .040], [.010, -.040], [.046, -.044]];
  plny(K, 'cernyKov', rada(29, .580).map(z => q.map(([a, b]) => [noszlom(z) + a * (1 - .35 * Math.max(0, Math.abs(z) - .50) / .08), .474 + b * lerp([.30, .345, .50, .58], [.92, .74, .74, .62], Math.abs(z)), z])), .5);
  K.both(() => { K.a(loft([[.196, .031, .034, .474], [.212, .034, .038, .474], [.262, .032, .036, .475], [.300, .033, .037, .477], [.330, .032, .038, .480], [.343, .046, .040, .524]].map(([x, a, b, y]) => ring('x', [x, y, .445], a, b, 8, 24)), { cap: false }), 'cernyKov'); K.a(ext('zy', [[.402, .4705], [.490, .4705], [.490, .596], [.402, .596]], .3405, .3460, { r: .012, b: .001 }), 'cernyKov'); for (const [z, y] of [[.418, .478], [.472, .478], [.418, .572], [.472, .572]]) K.bolt(.3405, y, z, '-x', .0080, 'zinc', .008); });
  // dvě houkačky na společném držáku za nárazníkem vlevo (elektrika s. PDF 287, S96-0062, rozteč a místo odhad): vysoký tón a větší hluboký tón
  K.p('houkacka'); K.a(box(.0025, .020, .150, .001), 'zinc', .3040, .4060, .5080); for (const [z, k] of [[.450, 1], [.562, 1.16]]) K.in(.268, .332, z, 0, 0, 0, () => { K.a(lat([[0, 0], [.020, 0], [.024, .006], [.040, .009], [.0435, .013], [.0435, .021], [.040, .025], [.030, .028], [.026, .044], [0, .046]], 'x', 40), 'black', -.020, 0, 0); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; K.a(box(.004, .004, .010, 0), 'black', -.0125, Math.cos(a) * .032, Math.sin(a) * .032, -a); } K.a(cyl(.0070, .0094, 'x', .0070, 14), 'zinc', .0302, 0, 0); K.a(box(.0025, .080, .018, .001), 'zinc', .0350, .036, 0); K.bolt(.0363, 0, 0, 'x', .006, 'zinc'); K.a(box(.024, .018, .030, .003), 'black', .012, -.026, .020); }, [k, k, k]);
}

// ---- chlazení: chladič 650 × 415 mm s bočními komorami, hrdla vlevo, kondenzátor před ním, ventilátory za ním (S19-0094) ----
const CH = { X: .317, z: .294, zk: .340, y0: .226, y1: .640, S: .3440, C: .266 };
const SPL = { x: .782, y: .724, z: -.572, r: .0745 }; // kulová nádobka chladicí kapaliny
function chlazeni(K, o) {
  const { X, z: zj, zk, y0, y1, S, C } = CH, yc = (y0 + y1) / 2, dva = o.ac || o.v === 'd', n = 42; K.p('chladic');
  K.a(box(.022, y1 - y0 - .008, 2 * zj, 0), 'pit', X, yc, 0); for (let i = 0; i < n; i++) K.a(box(.030, .0024, 2 * zj, 0), 'aluDark', X, y0 + .008 + i * (y1 - y0 - .016) / (n - 1), 0); for (const y of [y0, y1]) K.a(box(.034, .005, 2 * zj + .012, .001), 'alu', X, y, 0);
  for (const s of [1, -1]) { K.a(box(.036, y1 - y0 + .004, .008, .002), 'alu', X, yc, s * (zj + .002)); const d = zk - zj - .004; K.a(ext('xz', [[-.018, 0], [.018, 0], [.021, d * .75], [.014, d], [-.014, d], [-.021, d * .75]].map(([a, b]) => [X + a, s * (zj + .004 + b)]), y0 - .004, y1 + .004, { r: .006 }), 'black'); for (let i = 0; i < 9; i++) K.a(box(.044, .004, d - .006, .001), 'black', X, y0 + .026 + i * (y1 - y0 - .054) / 8, s * (zj + .004 + d / 2 - .002)); K.a(cyl(.016, .0055, 'y', .016, 20), 'rubber', X, .2195, s * .270); }
  // hrdla vlevo: rychlospojka s pojistnou sponou, do ní hadice motoru
  for (const p of [HRDLA.chladicHorni, HRDLA.chladicDolni]) { const [x, y, z] = p, r = HRDLA.rHadice; K.a(lat([[0, -.012], [r * 1.10, -.012], [r * 1.10, .004], [r * 1.42, .006], [r * 1.42, .020], [r * 1.12, .024], [r * .92, .024], [r * .92, x - X - .015 + .010], [0, x - X - .015 + .010]], 'x', 28), 'black', X + .015, y, z); K.a(tor(r * 1.40, .0017, 'x', 30, 4.2), 'steel', X + .030, y, z); }
  K.p('snimace'); K.a(cyl(.0120, .022, 'x', .0120, 6), 'zinc', X + .028, .380, .318); K.a(cyl(.0100, .020, 'x', .0095, 18), 'black', X + .044, .380, .318); // termospínač ventilátoru v levé komoře
  if (o.ac) { K.p('kondenzator'); K.a(box(.012, .360, .610, 0), 'pit', C, .430, 0); for (let i = 0; i < 35; i++) K.a(box(.018, .0050, .610, 0), 'alu', C, .255 + i * .0103, 0); for (const z of [-.314, .314]) K.a(cyl(.0105, .384, 'y', .0105, 18), 'alu', C, .430, z); for (const y of [.335, .500]) K.a(box(.024, .024, .026, .003), 'alu', C + .002, y, -.326); for (const z of [-.300, .300]) for (const y of [.262, .612]) K.a(box(.034, .010, .016, .002), 'plastic', C + .022, y, z); }
  // lapač vzduchu s ventilátory: s klimatizací a u dieselů velký vlevo a přídavný vpravo, jinak jeden
  K.p('ventilator'); const F = dva ? [[.108, .438, .166], [-.188, .424, .112]] : [[.060, .438, .182]], z1 = .312, a0 = y0 + .006, a1 = y1 - .006, hb = .024, sm = S + .008 + hb;
  K.a(ext('zy', [[-z1, a0], [z1, a0], [z1, a1], [-z1, a1]], S, S + .004, { r: .014, b: .0006, holes: [...F, ...[[.300, .600], [.300, .300]].map(([z, y]) => [z, y, .0300])], cs: 28 }), 'plastic');
  for (const y of [a0 + .002, a1 - .002]) K.a(box(.018, .004, 2 * z1 - .03, .001), 'plastic', S + .009, y, 0); K.a(box(.018, a1 - a0 - .03, .004, .001), 'plastic', S + .009, yc, -z1 + .001);
  const volno = (z, y) => F.every(([c, h, r]) => Math.hypot(z - c, y - h) > r + .020) && Math.abs(z) < .26, nz = 14, dz = 2 * z1 / nz; // žebra mimo ventilátory
  for (let i = 1; i < nz; i++) for (let j = 1; j * .0412 < a1 - a0 - .01; j++) { const z = -z1 + i * dz, y = a0 + j * .0412; if (volno(z, y - .020) && volno(z, y + .020) && y < a1 - .02) K.a(box(.006, .041, .0025, 0), 'plastic', S + .006, y, z); if (volno(z - .021, y) && volno(z + .021, y)) K.a(box(.006, .0025, dz, 0), 'plastic', S + .006, y, z); }
  F.forEach(([z, y, r], q) => { K.a(lat([[r, 0], [r + .004, 0], [r + .004, .026], [r + .008, .028], [r + .008, .031], [r, .031], [r, 0]], 'x', 48), 'plastic', S, y, z); const nl = q ? 9 : 7, h = r * .34, xk = S + .008;
    K.a(lat([[0, 0], [h * .92, 0], [h, .005], [h, hb], [0, hb]], 'x', 36), 'black', xk, y, z);
    for (let i = 0; i < nl; i++) K.in(xk + hb * .47, y, z, i / nl * 6.2832, 0, 0, () => { const R = []; for (let j = 0; j <= 5; j++) { const t = j / 5, q = h * .95 + (r - .006 - h * .95) * t, c = r * (.32 + .12 * t), sw = .55 * t * t, pt = .50 - .26 * t; R.push([[-1, 0], [-.3, .004], [.4, .004], [1, 0], [.4, -.0008], [-.3, -.0008]].map(([u, v]) => { const a = sw + u * c / q * Math.cos(pt) * .5; return [u * c * Math.sin(pt) * .5 + v, q * Math.cos(a), q * Math.sin(a)]; })); } K.a(loft(R, { crease: .5 }), 'black'); });
    K.a(tor(r - .005, .0028, 'x', 48), 'black', xk + hb * .47, y, z); K.a(cyl(h * .78, .018, 'x', h * .72, 32), 'steelDark', sm + .009, y, z); K.a(cyl(h * .26, .003, 'x', h * .24, 20), 'black', sm + .0195, y, z);
    for (let i = 0; i < 3; i++) K.in(sm + .002, y, z, .52 + i * 2.0944, 0, 0, () => K.a(ext('xz', [[-.003, h * .70], [.003, h * .70], [.001, r + .008], [-.005, r + .008]], -.0085, .0085, { r: .001, b: .0006 }), 'plastic')); K.a(tor(h * .84, .0045, 'x', 36), 'plastic', sm + .002, y, z); }); // tříramenný držák motoru
  K.p('kabely'); { const [fz, fy, fr] = F[0]; rib(K, [[sm + .010, fy - .058, fz - .006], [S + .030, fy - fr * .70, fz + fr * .20], [S + .028, .262, fz + .02], [S + .030, .246, .180], [S + .030, .250, .300], [.372, .290, .352], [.380, .420, .372], [.392, .540, .390], [.410, .600, .402], [.440, .612, .430]], .0050); if (dva) rib(K, [[sm + .010, .388, F[1][0]], [S + .030, .300, F[1][0] + .02], [S + .026, .250, -.060], [S + .028, .246, .120]], .0044); K.a(box(.022, .030, .042, .003), 'black', S + .020, .262, .215); }

  // kulová vyrovnávací nádobka vpravo před věží tlumiče (údržba S02-0326): hrdlo s modrým víčkem, pás se švem, snímač hladiny, dvě hadicová hrdla
  K.p('chladici-kapalina'); const N = SPL, r = N.r, v = .72; K.in(N.x, N.y, N.z, 0, .5, 0, () => { const k = Array.from({ length: 11 }, (_, i) => i / 10 * Math.PI / 2);
    K.a(lat([...k.map(a => [Math.sin(a) * r, -Math.cos(a) * r * v]).slice(0, 10), [r, -.004]], 'y', 44), 'tankP'); K.a(lat([[r, -.004], [r + .004, -.003], [r + .004, .002], [r, .003]], 'y', 44), 'tank'); K.a(lat([[r, .003], ...k.slice(1, 8).map(a => [Math.cos(a) * r, .003 + Math.sin(a) * r * .86]), [.030, .066], [.030, .074]], 'y', 44), 'tank');
    K.a(lat([[.0335, .066], [.0355, .068], [.0355, .078], [.0320, .0815], [0, .0825]], 'y', 40), 'blue'); K.a(box(.062, .012, .014, .004), 'blue', 0, .0845, 0, 0, .5); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.2832; K.a(box(.003, .010, .003, .001), 'blue', Math.cos(a) * .0355, .073, Math.sin(a) * .0355); }
    for (const [h, w] of [[.022, .030], [-.012, .030]]) K.a(box(.0016, .0022, w, .0004), 'black', -Math.sqrt(r * r - h * h * 1.4) - .0002, h, .020);
    K.a(box(.022, .018, .026, .003), 'black', -.036, .058, .030, 0, -.6); K.a(box(.016, .012, .016, .002), 'grey', -.046, .062, .042, 0, -.6); // snímač hladiny
    for (const [x, z] of [[.076, -.036], [-.052, -.066]]) { K.a(box(.028, .006, .024, .002), 'tank', x, 0, z); K.bolt(x, .003, z, 'y', .0055, 'zinc', .005); } });
  { const [a, b] = [HRDLA.nadobkaHorni, HRDLA.nadobkaSpodni]; K.a(tube([[N.x + .014, a[1] - .006, N.z + .030], [a[0] - .003, a[1], a[2] - .022], [a[0], a[1], a[2] + .008]], .0060, { m: 12, n: 8 }), 'tank'); K.a(tube([[N.x - .004, N.y - .036, N.z + .034], [b[0] + .002, b[1] + .030, b[2] - .004], [b[0], b[1] - .006, b[2]]], .0105, { m: 14, n: 8 }), 'tank'); }
}

// ---- klimatizace: vysoušeč vpravo vedle chladiče, trubky podél pravého podélníku a věže k expanznímu ventilu na příčné stěně (S87-0078) ----
const EXP = [1.148, .702, -.262], VYS = [.392, .372, -.380];
const D19 = [[[.446, .430, -.325], [.437, .500, -.363], [.437, .575, -.386]], [[.420, .382, -.296], [.378, .455, -.330]]], HAD = { // hadice od kompresoru: body sání a výtlaku mezi hrdlem a pevnou trubkou, volná cesta kolem každého motoru
  '14-55': [[[.452, .394, -.306], [.432, .428, -.350], [.434, .560, -.385]], [[.430, .385, -.286], [.380, .455, -.330]]],
  '16-75': [[[.450, .546, -.236], [.434, .585, -.370]], [[.420, .540, -.286], [.384, .552, -.336]]],
  'd19-50': D19, 'd19-66': D19, 'd19-81': D19, 'd19-74': [[[.456, .578, -.325], [.436, .592, -.380]], [[.420, .552, -.306], [.386, .558, -.342]]] };
function klima(K, o, P) {
  if (!o.ac) return; K.p('vedeni-klimatizace'); const C = CH.C, [A, B] = P.klima, kap = (p, q, r) => K.a(tube([p, q], r, { n: 2, m: 14 }), 'alu'), [vx, vy, vz] = VYS;
  // vysoušeč s držákem
  K.a(lat([[0, 0], [.020, 0], [.0265, .006], [.0275, .010], [.0275, .186], [.0250, .194], [.0140, .200], [0, .200]], 'y', 32), 'alu', vx, vy, vz); K.a(cyl(.019, .018, 'y', .019, 24), 'alu', vx, vy + .206, vz); K.a(lat([[.0278, 0], [.0292, 0], [.0292, .018], [.0278, .018]], 'y', 32), 'steelDark', vx, vy + .110, vz); K.a(box(.040, .016, .004, .001), 'steelDark', vx - .024, vy + .119, vz - .002);
  // vysoký tlak: kondenzátor dole → vysoušeč → expanzní ventil; sání zpět vede souběžně, trasa je ověřená proti všem motorům
  const zad = d => [[.505, .608, -.4390], [.585, .615, -.4720], [.700, .652, -.5130], [.732, .664, -.5270], [.755, .670, -.5130], [.790, .664, -.4940], [.935, .622, -.4580], [1.040, .651, -.4150], [1.095, .678, -.3870], [1.132, .706, -.3500]].map(([x, y, z]) => [x, y + d * .9, z + d * .42]);
  trub(K, [[C + .002, .335, -.334], [.292, .335, -.352], [.345, .337, -.353], [.362, .362, -.352], [.368, .560, -.352], [.378, .584, -.366], [vx - .008, .584, vz + .004]], .0052, 'alu', { R: .018 });
  trub(K, [[vx + .010, .586, vz - .004], [.420, .6100, -.402], ...zad(.0120), [1.140, .7060, -.300], [EXP[0] - .012, .7120, EXP[2] - .008]], .0050, 'alu', { R: .030 });
  const konec = [.424, .5960, -.4050]; trub(K, [[EXP[0] - .012, .6920, EXP[2] - .008], [1.140, .6920, -.300], ...zad(-.0045).reverse(), konec], .0086, 'alu', { R: .030, m: 11 });
  // hadice sání ke kompresoru a výtlaku ke kondenzátoru
  const [HS, HV] = HAD[o.id] || HAD['16-75'], G = [.366, .560, -.356];
  K.a(tube(cesta([B, ...HS, konec], .045), .0112, { m: 14 }), 'rubber'); kap(konec, mix(konec, HS.at(-1), .016 / L3(konec, HS.at(-1))), .0130); kap(B, mix(B, HS[0], .018 / L3(B, HS[0])), .0130);
  K.a(tube(cesta([A, ...HV, G], .040), .0088, { m: 12 }), 'rubber'); kap(G, mix(G, HV.at(-1), .016 / L3(G, HV.at(-1))), .0106); kap(A, mix(A, HV[0], .016 / L3(A, HV[0])), .0106); trub(K, [G, [.360, .532, -.356], [.336, .500, -.354], [.292, .500, -.352], [C + .002, .500, -.334]], .0060, 'alu', { R: .018 });
  for (const [x, y, z, q] of [[.985, .6420, -.4390, .0085], [.900, .6390, -.4640, .0072]]) { K.a(cyl(q * .7, .020, 'y', q * .7, 14), 'alu', x, y + .012, z); K.a(cyl(q, .018, 'y', q, 18), 'black', x, y + .028, z); } // plnicí přípojky s krytkami
  K.a(cyl(.0070, .016, 'y', .0070, 6), 'alu', 1.040, .672, -.4100); K.a(cyl(.0115, .028, 'y', .0110, 20), 'black', 1.040, .692, -.4100); // snímač tlaku
  K.a(box(.034, .062, .034, .004), 'alu', EXP[0] + .012, .705, EXP[2]); K.a(box(.050, .110, .080, .010), 'felt', EXP[0] + .034, .705, EXP[2] + .004); K.bolt(EXP[0] - .005, .705, EXP[2], '-x', .0050, 'zinc', .005); for (const [x, y, z] of [[.630, .632, -.4865], [.870, .643, -.4740]]) K.a(box(.016, .040, .018, .003), 'black', x, y, z);
}

// ---- akumulátor vlevo vpředu, dlouhou stranou napříč, póly vzadu; na nich držák hlavních pojistek (elektrika A27-0002, S27-0018) ----
const AK = { x0: .456, x1: .631, z0: .362, z1: .604, y0: .592, y1: .748 };
function akumulator(K, o) {
  const { x0, x1, z0, z1, y0, y1 } = AK, x = (x0 + x1) / 2, z = (z0 + z1) / 2, lx = x1 - x0, lz = z1 - z0;
  K.p('drzak-baterie'); K.a(ext('xz', [[x0 - .010, z0 - .006], [x1 + .012, z0 - .006], [x1 + .012, z1 + .006], [x0 - .010, z1 + .006]], y0 - .008, y0 - .001, { r: .010, b: .001 }), 'plastic');
  K.a(ext('zy', [[z0 - .005, y0 - .006], [z1 + .005, y0 - .006], [z1 + .005, y0 + .020], [z0 - .005, y0 + .020]], x0 - .010, x0 - .0065, { r: .004, b: .0005 }), 'plastic'); for (const s of [z0 - .0055, z1 + .0025]) K.a(ext('xy', [[x0 - .008, y0 - .006], [x1 + .010, y0 - .006], [x1 + .010, y0 + .014], [x0 - .008, y0 + .028]], s, s + .003, { r: .004, b: .0004 }), 'plastic');
  K.a(box(.016, .018, .070, .003), 'steelDark', x1 + .004, y0 + .008, z); K.bolt(x1 + .006, y0 + .017, z, 'y', .0066, 'zinc', .006); // upínací lišta u paty
  for (const [px, pz] of [[.480, .450], [.612, .450]]) K.a(box(.036, .010, .060, .002), 'steelDark', px, y0 - .0085, pz); K.a(loft([[.486, .612], [.600, .612]].map(([a, b]) => [[a, y0 - .006, b - .030], [a, y0 - .006, b], [a, y0 - .060, b + .034], [a, y0 - .064, b + .034], [a, y0 - .012, b - .030]])), 'plastic');
  K.p('baterie'); K.a(box(lx, y1 - y0 - .026, lz, .006), 'batt', x, (y0 + y1 - .026) / 2, z); K.a(box(lx + .002, .027, lz + .002, .005), 'battL', x, y1 - .0145, z); for (let i = 0; i < 11; i++) K.a(box(.002, .090, .004, 0), 'batt', x0 - .0006, y0 + .066, z0 + .020 + i * (lz - .040) / 10);
  K.a(box(.060, .0010, .150, .0004), 'grey', x0 + .050, y1 - .0005, z + .006); K.a(box(.050, .0006, .040, 0), 'yellow', x0 + .050, y1 + .0002, z - .040); K.a(box(.0010, .070, .150, .0004), 'grey', x0 - .0012, y0 + .072, z);
  const zp = z0 + .026, zm = z1 - .028, xp = x1 - .030, py = y1 - .012; for (const [pz, m] of [[zp, 'steel'], [zm, 'steel']]) { K.a(cyl(.0092, .020, 'y', .0085, 18), m, xp, py + .006, pz); K.a(lat([[.0095, -.006], [.0150, -.006], [.0150, .005], [.0095, .005]], 'y', 20), 'zinc', xp, py + .007, pz); K.a(box(.022, .011, .013, .002), 'zinc', xp - .018, py + .0065, pz); K.bolt(xp - .024, py + .0065, pz + .006, 'z', .0045, 'steelDark', .005); }
  // držák hlavních pojistek na akumulátoru: černá krabička s víkem otevíraným dopředu
  K.p('pojistky-baterie'); const a0 = x1 - .098, a1 = x1 + .020, b0 = z0 + .044, b1 = z1 - .062, h0 = y1 + .001; K.a(ext('xz', [[a0, b0], [a1, b0], [a1, b1], [a0, b1]], h0, h0 + .010, { r: .006, b: .001 }), 'black');
  for (let i = 0; i < 4; i++) { const q = b0 + .016 + i * .0225; for (const s of [-.018, .026]) { K.a(cyl(.0052, .006, 'y', .0052, 6), 'zinc', x1 - .036 + s, h0 + .013, q); } K.a(box(.034, .0050, .011, .001), i < 1 ? 'grey' : 'amber', x1 - .032, h0 + .0115, q); K.p('kabely'); K.a(tube([[x1 - .008, h0 + .0135, q], [x1 + .014, h0 + .0135, q], [x1 + .030, h0 + .002, q], [x1 + .036, h0 - .026, q - .004], [x1 + .036, h0 - .060, q - .010]], i < 2 ? .0042 : .0034, { m: 7, n: 12 }), i < 1 ? 'redWire' : 'black'); K.p('pojistky-baterie'); }
  for (let i = 0; i < 3; i++) K.a(box(.030, .009, .0055, .001), ['poj30', 'orange', 'poj30'][i], x1 - .034, h0 + .0140, b1 - .013 - i * .0115);
  K.p('kryt-pojistek'); K.a(loft([[a0 - .002, .000, 0], [a0 - .002, .012, 0], [a0 + .004, .0165, .003], [a1 - .012, .0265, .003], [a1 + .001, .0225, 0], [a1 + .001, .004, 0]].map(([q, h, d]) => [[q, h0 + h, b0 - .002 + d], [q, h0 + h, b1 + .002 - d]]).reduce((R, r) => { R.push(r); return R; }, []), { open: 1, crease: .4 }), 'plasticD');
  for (const [q, s] of [[b0 - .002, 1], [b1 + .002, -1]]) K.a(ext('xy', [[a0 - .002, h0], [a1 + .001, h0 + .004], [a1 + .001, h0 + .0220], [a1 - .012, h0 + .0260], [a0 + .004, h0 + .0160], [a0 - .002, h0 + .012]], q, q + s * .002, { r: .002, b: 0 }), 'plastic');
  { const m = Math.atan2(.010, a1 - .012 - a0 - .004); K.in((a0 + a1) / 2 - .004, h0 + .0222, (b0 + b1) / 2, 0, 0, m, () => { for (const q of [-.036, -.012, .012, .036]) K.a(box(a1 - a0 - .030, .0018, .0030, 0), 'plastic', 0, .0004, q); K.a(box(.022, .0008, .034, 0), 'popis', .010, .0010, .024); }); } for (const q of [b0 + .022, b1 - .022]) K.a(box(.010, .008, .018, .001), 'plastic', a0 - .004, h0 + .004, q); // závěsy víka vpředu
  // kabely: červený ke startéru a do kabiny, ukostření na podélník
  K.p('kabely'); K.a(tube([[xp + .002, py + .010, zm + .006], [xp + .014, py + .016, zm + .016], [x1 + .010, py + .004, z1 + .004], [x1 + .017, .690, z1 + .002], [x1 + .021, .640, z1 - .020], [x1 + .022, .606, .520], [x1 + .021, .597, .464]], .0066, { m: 8, n: 26 }), 'black'); K.bolt(x1 + .021, .592, .458, 'y', .0065, 'zinc');
  K.a(tube([[xp + .002, py + .010, zp - .006], [xp + .012, py + .016, zp - .016], [x1 + .004, py + .006, z0 - .012], [x1 + .004, .690, z0 - .016], [.620, .620, .3340], ...(o.id === '14-55' ? [[.622, .530, .2860], [.626, .462, .2620], [.6288, .4372, .2480]] 
    : o.id === '16-75' || o.id === 'd19-50' ? [[.636, .540, .2950], [.616, .472, .2580], [.6135, .4484, .2480]] : [[.617, .528, .2980], [.614, .468, .2620], [.6135, .4484, .2480]])], .0070, { m: 8, n: 28 }), 'redWire');
}

// ---- skříň vzduchového filtru vlevo před věží tlumiče, hrdlo k měřiči vzduchu míří k motoru (S24-0609) ----
const FI = { x0: .694, x1: .864, z0: .330, z1: .612 }, xZad = z => lerp([.470, .500, .524], [FI.x1, FI.x1 - .010, FI.x1 - .027], z); // zadní vnější roh ustupuje věži tlumiče
function filtr(K, o) {
  const { x0, x1, z0, z1 } = FI, xs = (x0 + x1) / 2, [fx, fy, fz] = HRDLA.filtr, R = HRDLA.filtrR, dl = (x1 - x0) / 2, del = .7180; K.p('vzduchovy-filtr');
  const r = (z, y0, y1, d = 0) => { const a = x0 + d, b = xZad(z) - d, c = .010; return [[a + c, y0], [b - c, y0], [b, y0 + c], [b, y1 - c], [b - c, y1], [a + c, y1], [a, y1 - c], [a, y0 + c]].map(([x, y]) => [x, y, z]); };
  // spodní díl: u podélníku hluboký, nad kolem mělký
  K.a(loft([[z0, .668], [z0 + .004, .664], [.470, .664], [.500, .680], [.524, .7075], [z1 - .004, .7095], [z1, .711]].map(([z, y]) => r(z, y, del - .002, z === z0 || z === z1 ? .003 : 0)), { crease: .5 }), 'plastic');
  // příruba se sponami a horní díl: u hrdla vyšší, k blatníku se svažuje
  K.a(ext('xz', [[x0 - .006, z0 - .006], [x1 + .006, z0 - .006], [x1 + .006, .474], [x1 - .021, .527], [x1 - .021, z1 + .006], [x0 - .006, z1 + .006]], del - .004, del + .004, { r: .012, b: .001 }), 'plastic');
  const vr = z => lerp([z0, .400, .470, z1], [.8080, .8080, .7940, .7780], z); K.a(loft([[z0, .010], [z0 + .008, .002], [.400, .002], [.470, .002], [.500, .002], [.524, .002], [.560, .003], [z1 - .008, .004], [z1, .012]].map(([z, d]) => { const a = x0 + d, b = xZad(z) - d, h = vr(z) - (d > .009 ? .010 : 0), s = .016; return [[a, del], [b, del], [b, h - s], [b - s * .6, h - .004], [b - s * 1.4, h], [a + s * 2.2, h], [a + s, h - .006], [a, h - s * 1.8]].map(([x, y]) => [x, y, z]); }), { crease: .45 }), 'plastic');
  for (let i = 0; i < 6; i++) { const z = z0 + .045 + i * .040, h = vr(z); const q = xZad(z); K.a(box(q - x0 - .070, .0026, .0030, 0), 'plastic', (x0 + q) / 2 + .006, h + .0008, z); }
  for (const [x, z, t] of [[x0 - .0065, .390, 0], [x0 - .0065, .550, 0], [x1 + .0065, .390, 0], [xZad(.560) + .0065, .560, 0]]) { K.a(box(.0050, .034, .020, .001), 'steel', x, del + .002, z); K.a(box(.0070, .006, .022, .001), 'steel', x, del + .018, z); }
  K.a(box(.050, .0008, .070, 0), 'popis', xs + .010, vr(.440) + .0024, .440, .10);
  // hrdlo s přírubou měřiče vzduchu
  K.a(lat([[R - .003, 0], [R + .010, 0], [R + .010, .006], [R + .004, .008], [R + .004, .040], [R - .003, .040], [R - .003, 0]], 'z', 34), 'plastic', fx, fy, fz); K.a(box(.088, .070, .012, .006), 'plastic', fx, fy, z0 - .002);
  for (const a of [.78, 2.36, 3.93, 5.50]) K.a(cyl(.0062, .014, 'z', .0062, 12), 'plastic', fx + Math.cos(a) * (R + .009), fy + Math.sin(a) * (R + .009), fz + .008);
  if (o.id === '16-75' || o.id === '20-85') { const [a, b, c] = [.716, .692, .311]; K.a(lat([[.0085, 0], [.0125, 0], [.0125, .024], [.0085, .024]], 'z', 20), 'plastic', a, b, c - .002); } // sání čerpadla sekundárního vzduchu
  // sací rypák: z boku spodního dílu podél blatníku dopředu za světlomet
  const N = [[.735, .7095, .6120, .030, .0075], [.715, .7095, .6300, .026, .0085], [.690, .7080, .6390, .014, .0100], [.640, .7000, .6370, .013, .0160], [.580, .6860, .6320, .014, .0220], [.520, .6680, .6300, .014, .0230], [.462, .6460, .6290, .016, .0225], [.440, .6370, .6285, .018, .0270], [.430, .6345, .6280, .019, .0310]];
  K.a(loft(N.map(([x, y, z, a, b]) => ring('x', [x, y, z], b, a, 5, 24)), { cap: false, crease: .6 }), 'plasticD'); K.a(box(.030, .003, .024, .001), 'plastic', .600, .7180, .630); K.bolt(.600, .7196, .632, 'y', .0055, 'zinc', .004);
  // uložení skříně na podélníku a na blatníku
  for (const [x, z, y] of [[.856, .432, .586]]) { K.a(cyl(.0100, .664 - y, 'y', .0130, 16), 'plastic', x, (.664 + y) / 2, z); K.a(cyl(.0150, .010, 'y', .0150, 18), 'rubber', x, y + .005, z); }
}

const DV = [[.5400, .5870, .2620], [.5150, .5590, .2060], [.5130, .5380, .0310], [.5130, .5260, -.1440]], TRASY = { // volné cesty kabelu B+ a svazku kolem každého motoru (první svazek vede od řídicí jednotky, další jsou odbočky)
  '14-55': { svazek: [[[1.020, .736, .164], [.942, .700, .186]]] },
  '16-75': { b: [[.480, .636, .213], [.452, .603, .045], [.478, .608, -.130], [.510, .608, -.172]], svazek: [[[1.020, .736, .160], [.942, .700, .180], [.900, .675, .190]], [[.948, .702, .180], [.880, .698, .208], [.739, .685, .220], [.650, .635, .230]]] },
  '20-85': { b: [[.480, .636, .213], [.452, .603, .045], [.478, .608, -.130], [.510, .608, -.172]], svazek: [[[1.064, .728, .151], [.985, .702, .170], [.907, .678, .185]], [[.940, .690, .180], [.851, .634, .220], [.690, .608, .227]]] },
  '18-110': { b: [[.480, .636, .213], [.450, .606, .045], [.462, .604, -.130], [.500, .604, -.180]], svazek: [[[1.040, .772, .190], [.980, .738, .206], [.900, .700, .212], [.830, .684, .216]], [[.7200, .6500, .2180], [.6700, .6000, .2220]]] },
  'd19-50': { b: DV, svazek: [[[1.010, .771, .160], [.921, .769, .170], [.746, .741, .150], [.676, .708, .143]], [[.7460, .7410, .1500], [.7110, .7340, -.0040], [.7110, .7200, -.0880]]] },
  'd19-66': { b: DV, svazek: [[[1.010, .750, .144], [.921, .727, .143], [.746, .713, .143], [.672, .720, .143]], [[.7460, .7130, .1430], [.7180, .7480, .0240], [.7110, .7200, -.0880]]] },
  'd19-74': { b: DV, svazek: [[[1.010, .722, .156], [.956, .699, .164], [.781, .699, .164], [.704, .732, .164]], [[.788, .696, .150], [.725, .687, .122], [.692, .718, .038], [.690, .738, -.080]]] } };
TRASY['d19-81'] = TRASY['d19-66'];

function elektrika(K, o, P) {
  akumulator(K, o); if (o.filtr) filtr(K, o);
  // řídicí jednotka motoru ve vodním kanálu uprostřed pod krytem
  K.p('ridici-jednotka'); K.in(1.190, .812, .060, 0, 0, .05, () => { K.a(box(.110, .022, .180, .004), 'ecu', 0, 0, 0); for (let i = 0; i < 8; i++) K.a(box(.080, .004, .003, .0008), 'ecu', 0, .0125, -.060 + i * .0155); K.a(box(.040, .0012, .060, .0003), 'plate', .010, .0118, .010); K.a(box(.104, .024, .036, .004), 'black', 0, -.001, .106); K.a(box(.126, .003, .070, .001), 'zinc', 0, -.0135, -.020); for (const [x, z] of [[-.050, -.070], [.050, -.070], [.050, .060]]) K.a(cyl(.006, .014, 'y', .008, 12), 'black', x, -.0200, z); });
  // svazek od řídicí jednotky průchodkou ve stěně k motoru
  K.p('kabely'); const gz = .140, gy = .7720, gx = stena(gy, gz); K.a(lat([[.0100, -.010], [.0200, -.010], [.0230, -.004], [.0230, .002], [.0100, .006]], 'x', 24), 'rubber', gx - .004, gy, gz);
  const TR = TRASY[o.id] || TRASY['16-75'], zd = [[gx + .020, gy, gz], [gx - .030, gy, gz + .002]], cil = o.v === 'b' && TR.svazek.length > 1 ? [P.kabely[1], P.kabely[0]] : P.kabely; TR.svazek.forEach((t, i) => rib(K, [...(i ? [] : zd), ...t, cil[i]], i ? .0080 : .0100));
  // hlavní svazek v liště na levém podélníku: od pojistek dopředu ke světlometům a dozadu do kabiny
  const Y = PODELNIK.y1 + .011, ZS = .4735; rib(K, [[AK.x1 + .034, .690, .452], [AK.x1 + .034, .640, .462], [.690, Y, ZS], [.780, Y, ZS], [.862, Y, ZS - .002], [.905, Y, .450], [.960, Y - .001, .426], [1.030, Y, .418], [1.110, .602, .410], [stena(.612) - .004, .612, .405]], .0095); for (const x of [.700, .775, .850]) K.a(box(.016, .026, .024, .002), 'black', x, Y - .001, ZS); K.a(cyl(.0190, .010, 'x', .0170, 20), 'rubber', stena(.612) - .006, .612, .405); K.a(cyl(.0120, .008, 'x', .0110, 18), 'rubber', stena(.638) - .004, .638, .395);
  // ke světlometům po zadní hraně příčky na pravou stranu
  const X = z => KRZ(z) - .0145, H = z => vrchP(KRZ(z), z) - .032; rib(K, [[.700, Y, ZS], [.668, Y - .001, .462], [.664, Y - .003, .424], [.654, .5695, .400], [.560, .5690, .398], [.452, .5690, .397], [.424, .596, .394], [.402, .650, .384], [X(.36) + .012, H(.36), .350], ...[.30, .22, .14, .06, -.02, -.10, -.18, -.26, -.32].map(z => [X(z), H(z), z]), [X(.36) + .010, .662, -.352], [.366, .652, -.390], [.356, .648, -.426]], .0058);
  rib(K, [[.402, .650, .384], [.386, .652, .412], [.356, .648, .426]], .0050); for (const s of [1, -1]) { K.a(box(.030, .022, .030, .003), 'black', .342, .646, s * .4310); K.a(box(.014, .028, .036, .003), 'grey', .3232, .646, s * .4310); } // konektory světlometů
  for (const z of [.26, .10, -.10, -.26]) K.a(box(.014, .015, .012, .002), 'black', X(z) + .002, H(z) + .002, z);
  // kabel B+ k alternátoru kolem přední strany bloku
  if (TR.b) K.a(tube(cesta([[.622, .690, .3480], [.606, .640, .338], ...TR.b, P.alternator], .05), .0050, { m: 8, n: 48 }), 'redWire');
  if (o.v === 'b') { // nádobka s aktivním uhlím pod ventilem N80, drží na plechu nad kolem (N20-0343)
    K.p('nadobka-uhli'); const [cx, cz, yv] = [.644, -.556, .740]; K.a(loft([[-.106, -.026], [-.090, -.012], [-.060, -.002], [-.006, 0], [-.004, .004], [.002, .004], [.004, -.002], [0, -.012]].map(([h, d], i) => ring('y', [cx, yv + h + (i > 5 ? .004 : 0), cz], .0455 + d, .0455 + d, 5, 32)), { crease: .5 }), 'black');
    K.a(cyl(.010, .012, 'y', .010, 16), 'black', cx + .036, yv + .006, cz + .034); K.a(cyl(.0060, .020, 'y', .0060, 14), 'black', cx - .024, yv + .012, cz - .018); K.a(lat([[0, 0], [.0140, 0], [.0140, .008], [.0180, .010], [.0180, .016], [0, .018]], 'y', 24), 'black', cx - .004, yv + .004, cz + .006); K.a(box(.036, .004, .026, .001), 'steelDark', cx - .052, yv - .040, cz + .010); K.bolt(cx - .062, yv - .038, cz + .010, 'y', .0055, 'zinc', .005);
    K.p('odvetrani-nadrze'); hose(K, [[cx - .024, yv + .020, cz - .018], [cx - .024, yv + .034, cz - .020], [cx + .018, yv + .026, cz - .064], [.722, .752, -.6560], [.800, .757, -.6620], [.880, .772, -.6665], [.985, .7905, -.6725], [1.062, .792, -.6480], [1.109, .735, -.5650], [1.109, .650, -.480], [1.102, .602, -.400], [1.060, .566, -.380], [1.036, .559, -.352], [1.042, .560, -.331], [HRDLA.palivo[1][0], .560, HRDLA.palivo[1][2]]], .0045, { R: .035, d: .020, mat: 'black' }); // odvzdušnění od nádrže
  }
}

// ---- nádobka oleje řízení, ostřikovače, lůžka agregátu ----
function ostatni(K, o) {
  // vývody výměníku topení příčnou stěnou, na nich končí hadice motoru
  K.p('hadice'); for (const [x, y, z] of HRDLA.topeni) K.a(tube([[x - .016, y, z], [stena(y, z) - .004, y, z]], .0088, { n: 2, m: 16 }), 'alu'); { const [[, y, a], [, , b]] = HRDLA.topeni; K.a(ext('zy', [[b - .026, y - .024], [a + .026, y - .024], [a + .026, y + .024], [b - .026, y + .024]], stena(y, a) - .019, stena(y, a) - .008, { r: .020, b: .002 }), 'rubber'); }
  if (o.id === '20-85') { const [x, y, z] = HRDLA.lanoPlynu, w = stena(y, z); K.p('kabely'); K.a(tube([[x - .002, y, z], [w - .004, y, z]], .0038, { n: 2, m: 8 }), 'black'); K.a(lat([[.0036, -.014], [.0080, -.014], [.0120, -.002], [.0120, .004], [.0036, .006]], 'x', 20), 'rubber', w - .006, y, z); } // lanko plynu do kabiny
  { const [sx, sy, sz] = HRDLA.servo, [cx, cz] = o.id === '14-55' ? [.757, -.4600] : [.702, -.4660], y0 = .6930; K.p('nadobka-servo'); K.a(lat([[0, 0], [.024, 0], [.031, .006], [.0325, .012], [.0325, .044], [.0345, .045], [.0345, .049], [.0320, .050], [.0300, .058], [.0215, .064], [.0215, .070]], 'y', 36), 'tank', cx, y0, cz); K.a(lat([[.0245, .062], [.0255, .064], [.0255, .076], [.0230, .079], [0, .0800]], 'y', 32), 'black', cx, y0, cz); K.a(box(.044, .008, .010, .003), 'black', cx, y0 + .0815, cz, 0, .6); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832; K.a(box(.0024, .009, .0024, 0), 'black', cx + Math.cos(a) * .0255, y0 + .070, cz + Math.sin(a) * .0255); }
    K.a(cyl(.0060, .0010, 'y', .0060, 18), 'yellow', cx + .0001, y0 + .0862, cz); for (const h of [.020, .034]) K.a(box(.0010, .0016, .016, 0), 'black', cx - .0326, y0 + h, cz + .004);
    K.a(tube([[sx + .002, sy, sz], [cx + .002, sy + .002, sz - .010], [cx, y0 + .010, cz]], .0082, { m: 12, n: 5 }), 'tank'); K.a(lat([[.0330, .022], [.0350, .022], [.0350, .034], [.0330, .034]], 'y', 32), 'steelDark', cx, y0, cz); K.a(box(.030, .012, .003, .001), 'steelDark', cx - .044, y0 + .028, cz - .010, 0, -.2); // objímka
    // zpátečka od převodky řízení kolem pravé věže k nádobce
    K.p('hadice'); const Z = [[1.050, .352, -.200], [1.000, .390, -.242], [.942, .440, -.290], [.920, .478, -.318], [.914, .610, -.350], [.879, .676, -.420], [.780, .7060, -.4560], [cx + .046, y0 + .008, cz + .002], [cx + .020, y0 + .008, cz]]; K.a(tube(cesta(Z.slice(0, 4), .04), .0058, { m: 9, n: 24 }), 'steelDark'); hose(K, Z.slice(3), .0080, { R: .040 }); }
  // nádrž ostřikovačů v pravém předním rohu před podběhem, hrdlo s modrým víčkem nahoře (S02-0271)
  K.p('ostrikovace'); const b = o.tur ? -.012 : 0; K.a(loft([[.300, .034, .046, .488, -.600], [.312, .046, .056, .488, -.600], [.420, .046, .060, .487, -.598], [.560, .046 + b * .4, .058, .489 - b * .4, -.594], [.625, .048 + b * .8, .0535, .490 - b * .8, -.5905], [.660, .048 + b, .0535, .490 - b, -.5905], [.690, .046 + b, .050, .491 - b, -.5905], [.703, .034 + b, .039, .492 - b, -.5905]].map(([y, a, c, x, z]) => ring('y', [x, y, z], a, c, 6, 36)), { crease: .55 }), 'tank');
  K.a(lat([[.0215, -.010], [.0215, .012], [.0250, .013], [.0250, .020], [.0200, .021]], 'y', 28), 'tank', .506, .700, -.590); K.in(.506, .7215, -.590, 0, .5, 0, () => { K.a(lat([[.0262, -.004], [.0285, -.002], [.0290, .004], [.0270, .009], [.0150, .0125], [0, .0135]], 'y', 36), 'blue'); K.a(ext('xz', [[-.044, -.013], [-.022, -.018], [-.022, .018], [-.044, .013]], .000, .006, { r: .005, b: .001 }), 'blue'); K.a(box(.004, .0008, .024, 0), 'popis', 0, .0136, 0); });
  K.a(cyl(.0140, .056, 'y', .0140, 24), 'black', .428, .366, -.580); K.a(cyl(.009, .018, 'x', .009, 18), 'black', .440, .334, -.580); K.a(box(.020, .020, .016, .002), 'grey', .428, .404, -.580); K.a(cyl(.012, .012, 'x', .012, 22), 'black', .438, .330, -.622); K.bolt(.452, .690, -.560, 'y', .006, 'zinc', .005); K.a(box(.030, .004, .036, .001), 'tank', .452, .686, -.560); // čerpadlo a snímač hladiny
  K.a(tube([[.414, .346, -.580], [.408, .400, -.600], [.420, .560, -.640], [.440, .668, -.650], [.520, .706, -.655], [.62, .732, -.662], [.76, .762, -.668], [.90, .786, -.676], [1.02, .806, -.680], [1.09, .824, -.676], [1.130, .842, -.660], [1.160, .858, -.640]], .0030, { m: 6, n: 70 }), 'black');

  // lůžka: pryžový blok v hliníkovém třmenu na podélnících, rameno nahoře staví motor a převodovka (S10-0239, S10-0240)
  const luzko = (id, [x, y, zs], s, z = zs - s, u0 = 0, k = 1, kz = 1) => { const h = y - PODELNIK.y1, d = .023, yb = PODELNIK.y1 + .001; K.p(id);
    K.a(ext('xz', [[x - .078, z - d - .004], [x + .078, z - d - .004], [x + .078, z + d + .004], [x - .078, z + d + .004]], yb, yb + .008, { r: .012, b: .001 }), 'alu');
    if (h > .05) { for (const q of [-1, 1]) K.a(loft([[yb + .004, .062 * k, .025 * kz], [yb + h * .45, .058 * k, .024 * kz], [y - .014, .046 * k, .022 * kz]].map(([v, u, w]) => [[x + u0 + q * u, v, z - w], [x + u0 + q * (u + .010), v, z - w], [x + u0 + q * (u + .010), v, z + w], [x + u0 + q * u, v, z + w]]), { crease: .5 }), 'alu'); K.a(loft([ring('y', [x + u0, yb + .006, z], .050 * k, .023, 5, 28), ring('y', [x + u0, yb + h * .4, z], .046 * k, .025, 5, 28), ring('y', [x + u0, y - .012, z], .040 * k, .023, 5, 28)], { crease: .6 }), 'rubber'); }
    else K.a(loft([ring('y', [x, yb + .006, z], .056, .028, 5, 28), ring('y', [x, y - .010, z], .044, .027, 5, 28)], { crease: .6 }), 'rubber');
    K.a(ext('xz', [[x - .048, z - .026], [x + .048, z - .026], [x + .048, z + .026], [x - .048, z + .026]], y - .012, y, { r: .010, b: .0015 }), 'alu'); for (const q of [-1, 1]) for (const e of [-.013, .013]) K.bolt(x + q * .066, yb + .009, z + e, 'y', .0072, 'zinc', .009); };
  luzko('drzak-motoru', ULOZENI.motor, .010, undefined, ...(o.v === 'd' ? [.034, .50, .70] : [])); luzko('drzak-prevodovky', ULOZENI.prevodovka, 0);
  // vzpěra od lůžka motoru k plechu nad kolem
  K.p('drzak-motoru'); { const [x, y, z] = ULOZENI.motor; K.a(ext('xz', [[x - .070, z - .030], [x - .040, z - .030], [x - .046, z - .062], [x - .066, z - .062]], PODELNIK.y1 + .009, PODELNIK.y1 + .013, { r: .006, b: .0006 }), 'steelDark'); }
}

// ---- brzdy: posilovač 10", hlavní válec s nádobkou, jednotka ABS vedle něj u věže (podvozek S45-0026) ----
const BR = { x: 1.040, y: .7000, z: .3300, R: .1270 };
function brzdy(K, o) {
  const { x, y, z, R } = BR; K.p('posilovac'); K.a(lat([[0, 0], [.036, 0], [.046, .003], [.056, .012], [.086, .018], [.106, .027], [.118, .037], [R - .002, .040], [R, .043], [R, .050], [.121, .053], [.115, .072], [.080, .092], [.040, .100], [0, .100]], 'x', 60), 'black', x, y, z); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; K.a(box(.004, .010, .020, .001), 'black', x + .046, y + Math.cos(a) * R * .985, z + Math.sin(a) * R * .985, a); }
  K.a(cyl(.030, stena(y, z) - x - .092, 'x', .034, 28), 'steelDark', (x + .092 + stena(y, z)) / 2, y, z); for (const [a, c] of [[.040, .040], [-.040, .040], [.040, -.040], [-.040, -.040]]) K.a(cyl(.0045, .020, 'x', .0045, 10), 'steel', stena(y + a, z) - .008, y + a, z + c);
  { const [a, b, c] = HRDLA.posilovac; K.a(cyl(.0130, .016, 'x', .0110, 18), 'rubber', x + .014, b - .002, c + .012); K.a(tube([[x + .012, b - .002, c + .012], [a + .006, b, c + .012], [a, b, c + .004], [a, b, c - .010]], .0072, { m: 12, n: 10 }), 'black'); }
  // hlavní válec
  K.p('hlavni-valec'); const xv = .886; K.a(lat([[0, 0], [.012, 0], [.0165, .004], [.0165, .112], [.0215, .114], [.0215, x - xv], [0, x - xv]], 'x', 28), 'aluDark', xv, y, z); K.a(ext('zy', [[z - .052, y - .015], [z + .052, y - .015], [z + .052, y + .015], [z - .052, y + .015]], x - .012, x + .001, { r: .014 }), 'aluDark'); for (const s of [-1, 1]) K.bolt(x - .012, y, z + s * .040, '-x', .0070, 'zinc'); const vx = [.912, .964]; for (const q of vx) { K.a(cyl(.011, .022, 'y', .011, 16), 'aluDark', q, y + .022, z); K.a(cyl(.0095, .016, 'z', .0095, 14), 'aluDark', q + .008, y - .002, z + .020); }
  // nádobka brzdové kapaliny s víčkem a snímačem hladiny
  K.p('brzdova-kapalina'); const NA = d => [[.986 - d, z - .038 + d], [.986 - d, z + .040 - d], [.890 + d, z + .040 - d], [.883 + d, z + .022 - d], [.883 + d, z - .022 + d], [.890 + d, z - .038 + d]]; K.a(ext('xz', NA(.005), y + .036, y + .070, { r: .012, b: .004, cs: 4 }), 'tank'); K.a(ext('xz', NA(-.001), y + .0695, y + .0745, { r: .014, b: .001, cs: 4 }), 'tank'); K.a(ext('xz', NA(.003), y + .074, y + .106, { r: .014, b: .007, cs: 4 }), 'tank'); for (const q of vx) K.a(cyl(.0100, .014, 'y', .0100, 16), 'tank', q, y + .032, z);
  K.a(cyl(.0230, .010, 'y', .0230, 28), 'tank', .922, y + .109, z); K.in(.922, y + .112, z, 0, -.5, 0, () => { K.a(lat([[0, .0190], [.0215, .0190], [.0252, .0160], [.0258, 0], [0, 0]].reverse(), 'y', 36), 'black'); for (let i = 0; i < 20; i++) { const a = i / 20 * 6.2832; K.a(box(.0024, .0135, .0030, 0), 'black', Math.cos(a) * .0258, .0076, Math.sin(a) * .0258); } K.a(cyl(.0095, .016, 'y', .0090, 20), 'black', 0, .0250, 0); K.a(box(.036, .0100, .0140, .002), 'black', .0240, .0240, 0); K.a(box(.020, .0170, .0180, .002), 'black', .0480, .0225, 0); });
  for (const h of [.050, .062, .082]) K.a(box(.0008, .0014, .022, 0), 'black', .8828, y + h, z); K.p('kabely'); rib(K, [[.970, y + .134, z + .028], [.992, y + .126, z + .052], [1.012, y + .090, z + .100], [1.024, .720, .462], [1.028, .640, .440], [1.030, .612, .424]], .0042);
  // ABS: hliníkový blok s ventily, nahoře motor čerpadla, vpředu a dole řídicí jednotka
  const A = [.967, .6580, .4330]; K.p('abs'); K.a(box(.096, .078, .074, .003), 'alu', ...A); K.a(cyl(.0380, .060, 'y', .0380, 34), 'steelDark', A[0] - .002, A[1] + .068, A[2] + .001); K.a(lat([[.0385, 0], [.0385, .006], [.0300, .011], [.0130, .012], [.0110, .018], [0, .018]], 'y', 30), 'steel', A[0] - .002, A[1] + .096, A[2] + .001); K.a(lat([[.0385, 0], [.0415, 0], [.0415, .004], [.0385, .004]], 'y', 30), 'steelDark', A[0] - .002, A[1] + .040, A[2] + .001);
  K.a(box(.040, .070, .078, .004), 'black', A[0] - .066, A[1] - .012, A[2]); K.a(box(.030, .036, .056, .003), 'black', A[0] - .082, A[1] + .034, A[2] + .004); K.a(box(.150, .006, .080, .001), 'steelDark', A[0] - .012, A[1] - .046, A[2] + .002); K.a(box(.004, .070, .040, .001), 'steelDark', A[0] + .052, A[1] - .010, A[2] + .012); for (const [a, c] of [[.040, .030], [.040, -.030], [-.070, .030]]) { K.a(cyl(.0110, .010, 'y', .0110, 18), 'rubber', A[0] + a, A[1] - .040, A[2] + c); }
  // trubky: dvě od hlavního válce, čtyři ke kolům; stoupají z přední a boční strany bloku
  K.p('brzdove-trubky'); const T = (r, ...p) => trub(K, p, r, 'zinc', { m: 6, R: .020, d: .010 }), sr = (a, b, c, ax) => K.a(cyl(.0062, .011, ax, .0062, 6), 'zinc', a, b, c); const zi = A[2] - .037;
  vx.forEach((q, i) => { const e = [q + .008, y - .002, z + .026], c = [A[0] - .020 + i * .034, A[1] + .018, zi]; sr(e[0], e[1], e[2] + .004, 'z'); sr(c[0], c[1], c[2] - .004, 'z'); T(.0032, e, [e[0], e[1], e[2] + .016], [e[0] + (i ? .012 : -.012), y + .040, e[2] + .020], [c[0], y + .046, zi - .020], [c[0], A[1] + .022, zi - .016], [c[0], c[1], c[2] - .002]); });
  const VY = i => [A[0] - .034 + i * .023, A[1] - .012, zi]; for (let i = 0; i < 4; i++) { const c = VY(i); sr(c[0], c[1], c[2] - .004, 'z'); }
  const W = (yy, zz) => [stena(yy, zz) - .013, yy, zz];
  T(.0026, VY(0), [VY(0)[0], VY(0)[1], zi - .016], [VY(0)[0] - .010, .604, zi - .016], [.900, .5895, .404], [.888, .5885, .418], [.888, .5885, .472], [.888, .600, .488]); // levé přední kolo: přes podélník a plechem k hadici
  T(.0026, VY(1), [VY(1)[0], VY(1)[1], zi - .014], [.976, .574, .386], [1.090, .576, .384], [1.124, .590, .377], W(.592, .361), W(.592, 0), W(.592, -.330), [1.150, .592, -.396], [1.075, .589, -.4240], [.980, .589, -.4300], [.900, .5885, -.4300], [.888, .5885, -.472], [.888, .600, -.488]); // pravé přední kolo po příčné stěně
  for (const [i, d, zk] of [[2, 0, .3340], [3, .010, .3250]]) T(.0026, VY(i), [VY(i)[0], VY(i)[1], zi - .012], [VY(i)[0] + .010, .570 - d, .390 - d], [1.090, .556 - d, .386 - d], [1.150, .5605, zk + .010], [1.167, .5625, zk], [1.174, .560, zk]); // zadní kola: u příčné stěny navazuje vedení pod podlahou (vyfuk.js)
  K.both(() => { K.a(cyl(.0080, .009, 'z', .0080, 16), 'black', .888, .600, .491); });
  for (const zz of [.150, -.100, -.250]) K.a(box(.008, .016, .012, .002), 'black', stena(.592, zz) - .011, .592, zz);
  // plastová nádobka spojkového válce: hadice od brzdové nádobky k pedálu
  K.p('hadice'); hose(K, [[.945, y + .046, z - .034], [.946, y + .038, z - .040], [.962, y - .010, z - .036], [1.010, y - .030, z - .062], [1.070, y - .012, z - .142], [stena(.700, .176) - .010, .700, .176]], .0058, { R: .030 }); K.a(lat([[.0055, -.008], [.0120, -.008], [.0120, 0], [.0055, .006]], 'x', 20), 'rubber', stena(.700, .176) - .004, .700, .176);
}

const PRIPOJKY = { ...P14, ...PB, ...PT, ...PD };
const NAHRADA = { klima: [[.463, .523, -.228], [.463, .523, -.201]], alternator: [.515, .594, -.206], kabely: [[.592, .587, .235], [.886, .668, .183]] }; // motor, který ještě přípojky nemá
export function prostor(K, o) { const P = PRIPOJKY[o.id] || NAHRADA; plechy(K, o); predek(K, o); chlazeni(K, o); klima(K, o, P); elektrika(K, o, P); brzdy(K, o); ostatni(K, o); }
export const VARIANTA = { '14-55': { v: 'b' }, '16-75': { v: 'b', filtr: 1 }, '20-85': { v: 'b', filtr: 1 }, '18-110': { v: 'b', filtr: 1, tur: 1 }, 'd19-50': { v: 'd', filtr: 1 }, 'd19-66': { v: 'd', filtr: 1, tur: 1 }, 'd19-81': { v: 'd', filtr: 1, tur: 1 }, 'd19-74': { v: 'd', filtr: 1, tur: 1 } };
export const P = Object.fromEntries(Object.entries(VARIANTA).map(([k, v]) => [k, (K, o = {}) => prostor(K, { ...o, ...v, id: k })]));

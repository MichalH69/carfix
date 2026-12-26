// Společné míry Octavie I (liftback po faceliftu 08/2000). Metry, x = od předního nárazníku dozadu, y = nahoru od země, +z = levá strana auta.
// Vnější míry: katalog Octavia Tour. Míry skeletu: dílenská příručka, klempířské práce, skupina 00.
const lerp = (X, Y, x) => { if (x <= X[0]) return Y[0]; for (let i = 1; i < X.length; i++) if (x <= X[i]) return Y[i - 1] + (Y[i] - Y[i - 1]) * (x - X[i - 1]) / (X[i] - X[i - 1]); return Y.at(-1); };
export { lerp };
export const DELKA = 4.507, SIRKA = 1.731, VYSKA = 1.431, ROZVOR = 2.512;
export const KP = [.916, .312, .7565], KZ = [3.428, .312, .747], R_PNEU = .317; // středy kol, pneumatika 195/65 R15 na ráfku 6J x 15
// ---- skelet ----
export const VEZ = [.985, .790, .5595];      // horní plocha věže předního tlumiče (matice smí nejvýš do y .825)
export const PODELNIK = { z0: .410, z1: .480, y0: .470, y1: .585, x0: .360, x1: 1.10 }; // přední podélník, zrcadlově na obou stranách
export const NAPR_P = [.985, .345, .3765], NAPR_Z = [1.358, .235, .305]; // přední a zadní šrouby nápravnice do karoserie
export const PRICKA = { x: 1.190, xNahore: 1.085, y: .885 }; // příčná stěna u nohou, stěna vodního kanálu před ní a její horní hrana
export const ZADNI_UCHYT = [2.750, .300, .635]; // kontrolní otvor těsně před úchytem zadní nápravy
export const PODLAHA = { spodek: .235, vnitrek: .262, prah0: .190, prahHorni: .358, z: .680, xPrah: [1.330, 3.020], sedak: [2.560, .550], kufr: .470 }; // sedak = horní přední hrana plechu pod zadním sedadlem
export const tunel = x => lerp([1.19, 1.30, 1.45, 1.70, 2.00, 2.35, 2.58, 2.70], [.480, .462, .440, .415, .395, .378, .372, .460], x); // strop tunelu zespodu
// ---- motorový prostor ----
export const X0 = .735, Y0 = .385, ZP = .075;  // osa klikového hřídele, dělicí rovina motor / převodovka (motor je v z < ZP)
// horní plocha kapoty; všechno pod ní musí být aspoň .035 níž
export const kapota = (x, z = 0) => { const c = lerp([.15, .20, .25, .30, .40, .50, .60, .70, .80, .90, 1.0, 1.1, 1.2], [.692, .729, .747, .764, .795, .822, .847, .870, .892, .912, .931, .947, .955], x), e = lerp([.20, .30, .40, .50, .70, .90, 1.1, 1.25], [.640, .704, .752, .786, .831, .867, .905, .918], x); return c - (c - e) * Math.min(1.3, Math.abs(z) / .68) ** 2.4; }; // skutečný plech, změřeno na hotovém modelu
export const PREVODOVKA = { '14-55': '02K', '16-75': '02K', '20-85': '02J', '18-110': '02J', 'd19-50': '02K', 'd19-66': '02J', 'd19-81': '02J', 'd19-74': '02J' };
// střed diferenciálu (osa poloos) a čela přírub poloos. ŘÁDEK VLASTNÍ: převodovky
export const DIF = { '02K': [.918, .359], '02J': [.918, .359] }, DIF_Z = { R: .040, L: .258 }; // z výkresů přírub A37-0214 (02K) a S37-0041 (02J): proti klikovému hřídeli o .183 dozadu a o .026 níž
// kyvná vzpěra: dva šrouby do převodovky [x, y], podélná rovina Z a oko v nápravnici. ŘÁDEK VLASTNÍ: převodovky
export const VZPERA = { k: [[.787, .198], [.872, .212]], Z: .095, oko: [.985, .215] }; // z pohledu zespodu A40-0141; y = spodní dosedací plocha patky na převodovce, zadní patka je výš o oko vzpěry
// příruba, kde výfuk motoru předává přední výfukové trubce: p = střed, n = směr trubky ven, r = poloměr trubky. ŘÁDKY VLASTNÍ: motoráři, každý jen svoje
export const VYF = {
  '14-55': { p: [.512, .362, -.027], n: [0, -1, 0], r: .024 }, // svody s předkatalyzátorem vpředu, trubka vede pod motorem dozadu
  '16-75': { p: [.975, .475, -.120], n: [.20, -.98, 0], r: .024 }, // příruba dvoutrubková (dvě trubky vedle sebe v ose z, rozteč .054), těsně za kloubem pravé poloosy
  '20-85': { p: [.975, .475, -.120], n: [.20, -.98, 0], r: .024 },
  '18-110': { p: [.985, .478, -.040], n: [.72, -.694, 0], r: .030 }, // příruba turbíny míří šikmo dozadu dolů, je kousek vpravo od středu auta (S21-0037)
  'd19-50': { p: [.958, .520, -.075], n: [.45, -.89, 0], r: .024 },
  'd19-66': { p: [.985, .420, .000], n: [.45, -.89, 0], r: .027 },
  'd19-81': { p: [.985, .420, .000], n: [.45, -.89, 0], r: .027 },
  'd19-74': { p: [.985, .420, .000], n: [.45, -.89, 0], r: .027 }
};
// hrdla, na která se motor napojuje; hrdla samotná staví motorový prostor (prostor.js)
export const HRDLA = {
  chladicHorni: [.385, .600, .300], chladicDolni: [.385, .300, .300], rHadice: .0165,
  nadobka: [.800, .700, -.565], nadobkaR: .083, nadobkaSpodni: [.775, .625, -.520], nadobkaHorni: [.820, .770, -.510], // kulová nádobka chlazení vpravo před věží tlumiče
  topeni: [[1.080, .640, -.030], [1.080, .640, -.085]],  // dvě hrdla výměníku topení na příčné stěně
  filtr: [.800, .745, .300], filtrR: .036,             // výstup vzduchového filtru (skříň vlevo mezi baterií a věží tlumiče), míří k motoru (-z); hned za ním je měřič vzduchu
  palivo: [[1.060, .600, -.330], [1.060, .580, -.330]], // přívod a zpátečka paliva u příčné stěny vpravo
  posilovac: [1.020, .760, .300],                      // podtlaková přípojka posilovače brzd (posilovač vlevo na příčné stěně)
  servo: [.700, .690, -.455], servoTlak: [1.050, .330, -.200], // nádobka oleje řízení vpravo, tlaková hadice k převodce řízení
  lanoPlynu: [1.085, .800, .180]
};
// místa, která patří motorovému prostoru: tam motorář nestaví nic kromě hadic a kabelů
export const ZONY = { baterie: { x: [.400, .660], z: [.360, .620], y: [.480, .800] }, filtr: { x: [.690, .900], z: [.310, .620], y: [.480, .840] }, chladic: { x: [.300, .450], z: [-.340, .340], y: [.200, .650] }, leve: { x: [.86, 1.09], z: [.25, .50], y: [.50, .84] } };
export const ULOZENI = { motor: [.735, .660, -.430], prevodovka: [.760, .620, .430] }; // střed horní plochy lůžek na podélnících (lůžka staví prostor.js, rameno na motoru motorář, rameno na převodovce převodovkář)
export const MEZICHLADIC = { x: [.180, .360], z: [-.720, -.500], y: [.250, .560] }; // vpravo vpředu za rohem nárazníku (přeplňované motory)
export const OLEJ = [.62, .20]; // orientačně nejnižší místo vany: motor nesmí být níž než y .165, spodní kryt je v y .150

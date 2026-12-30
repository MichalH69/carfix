// Popis dílů v modelu. Každý díl: [název, k čemu je, skupina, zdroj, co při výběru schovat, co otevřít, odkud se dívat]
// Text může být i funkce podle zvoleného motoru. Údaje jsou z dílenských příruček Octavia I, vlastními slovy.
export const ZDROJ = {
  v: 'Tvar i poloha podle výkresů v dílenských příručkách.',
  f: 'Poloha podle výkresů v dílenských příručkách, tvar doladěný podle fotek.',
  b: 'Tvar změřený z fotek skutečné Octavie, obvykle sedí na centimetr. Hlavní rozměry jsou úřední.',
  k: 'Podle fotek skutečné Octavie, příručka tenhle díl podrobně nekreslí.',
  i: 'Odměřeno z fotek skutečného interiéru, přesnost asi 2 cm.',
  r: 'Podle fotek interiéru a výkresů v příručkách.'
};
export const SKUPINY = ['Pod kapotou', 'Podvozek', 'Zvenku', 'Uvnitř'];
const PK = 'Pod kapotou', PV = 'Podvozek', ZV = 'Zvenku', UV = 'Uvnitř';
const d = m => !m.ben, m14 = m => m.id === '14-55', m16 = m => m.id === '16-75' || m.id === '20-85', t18 = m => m.id === '18-110', sdi = m => m.id === 'd19-50', pd = m => m.id === 'd19-74', d20 = () => false;
const kotZ = m => ['20-85', '18-110', 'd19-81', 'd19-74'].includes(m.id); // motory s kotouči vzadu
const bez = (m, co) => t18(m) ? ` Kód motoru AGU ${co} nemá.` : m.id === '20-85' ? ` Kód motoru APK ${co} nemá.` : '';
const KRYT = m => m14(m) ? ['kryt-motoru', 'vzduchovy-filtr'] : ['kryt-motoru'];
const VPREDU = ['chladic', 'kondenzator', 'mezichladic', 'vedeni-klimatizace', 'ventilator', 'predni-stena', 'pricnik-narazniku', 'zamek-kapoty', 'tesneni-kapoty'], SPODEK = ['spodni-kryt'], PLATO = ['plato'], VODA = ['kryt-pod-sklem', 'sterace'], ZADEK = ['kryt-pod-sklem', 'mezistena'];
const ROZV = m => ['kapota', ...KRYT(m), 'plnici-potrubi', 'drzak-motoru', ...(d(m) ? ['vedeni-klimatizace'] : ['hadice', 'palivove-trubky', 'odvetrani-nadrze', ...(m16(m) ? [] : ['hadice-sani', 'odvetrani'])])]; // co zakrývá rozvody
const PREDEK = ['kapota', 'maska', 'naraznik-predni', ...VPREDU];
const zepredu = [[-1.75, 1.0, 1.1], [.26, .48, 0]];
const LP = s => s === 'L' ? 'Levý' : 'Pravý', LA = s => s === 'L' ? 'Levá' : 'Pravá', LE = s => s === 'L' ? 'Levé' : 'Pravé', strany = f => ['L', 'R'].flatMap(s => f(s, s === 'L' ? 1 : -1));
const zr = (p, z) => [p[0], p[1], p[2] * z];
const PREV = m => m.id === '14-55' || m.id === '16-75' || sdi(m) ? 'Pětistupňová 02K.' : 'Pětistupňová 02J.';
const MOTOR = { '14-55': 'Čtyřválec 1.4 16V, kód AXP nebo BCA.', '16-75': 'Čtyřválec 1.6 8V, kód AVU nebo BFQ.', '20-85': 'Čtyřválec 2.0 8V, kód AQY, APK, AZH nebo AZJ.', '18-110': 'Čtyřválec 1.8 20V s turbem, kód AGU, ARX, ARZ nebo AUM.', 'd19-50': 'Čtyřválec 1.9 SDI bez turba, kód AGP nebo AQM.', 'd19-66': 'Čtyřválec 1.9 TDI s rotačním čerpadlem, kód AGR nebo ALH.', 'd19-81': 'Čtyřválec 1.9 TDI s rotačním čerpadlem, kód AHF nebo ASV.', 'd19-74': 'Čtyřválec 1.9 TDI s čerpadly v hlavě (PD), kód ATD.' };
export const DILY = {
  // ---- pod kapotou ----
  'kryt-motoru': ['Kryt motoru', m => 'Plastový kryt nahoře na motoru.' + (m14(m) ? ' Vedle něj je skříň vzduchového filtru.' : ''), PK, 'f'],
  'viko-oleje': ['Víčko oleje', 'Tudy se dolévá motorový olej.', PK, 'f', 0, 0, [-20, 66]],
  'merka-oleje': ['Měrka oleje', 'Ukazuje hladinu motorového oleje. Měř ji na rovině, pár minut po vypnutí motoru.', PK, 'f', m => [...(m14(m) ? [] : ['kryt-motoru']), 'sekundarni-vzduch', 'vedeni-klimatizace'], 0, m => m14(m) ? [-90, 55] : [10, 55]],
  'olejovy-filtr': ['Olejový filtr', m => m.f === 'sroub' ? 'Zachytává nečistoty z oleje. Je celý šroubovací, nový se dotahuje rukou.' : 'Zachytává nečistoty z oleje. Pod víčkem je vyměnitelná vložka.', PK, 'f', m => m16(m) ? ['kryt-motoru', 'sekundarni-vzduch'] : m14(m) ? SPODEK : [...KRYT(m), 'hadice-sani', 'hadice', ...(d20(m) ? ['sani', 'egr'] : [])], 0, m => m14(m) ? [-30, -72] : [20, 55]],
  'vzduchovy-filtr': ['Vzduchový filtr', m => 'Čistí vzduch, který motor nasává. ' + (m14(m) ? 'Je ve skříni nahoře na motoru.' : 'Je v černé skříni vlevo za baterií.'), PK, 'f'],
  'zapalovani': ['Svíčky a cívky', m => 'Zapalují směs ve válcích. ' + (m14(m) ? 'Kód BCA má cívku na každé svíčce, kód AXP jednu společnou a k ní kabely.' : m.ign === 'coil' ? 'Každá svíčka má vlastní cívku.' : 'Proud ke svíčkám vedou zapalovací kabely.'), PK, 'f', m => m16(m) ? ['kryt-motoru', 'sekundarni-vzduch'] : ['kapota', ...KRYT(m)], 0, m => m16(m) ? [-5, 34] : [-90, 68]],
  'baterie': ['Baterie', 'Dodává proud pro start a elektriku. Při odpojování jde vždy první minus.', PK, 'v', 0],
  'drzak-baterie': ['Držák baterie', 'Drží baterii na místě.', PK, 'v', ['pojistky-baterie', 'baterie']],
  'pojistky-baterie': ['Hlavní pojistky na baterii', m => `Držák na víku baterie s pojistkami pro velké proudy: alternátor, kabina, ventilátor chladiče, ABS${d(m) ? ', řízení motoru a žhavení' : ' a řízení motoru'}.`, PK, 'v', ['kryt-pojistek'], 0, [-20, 60]],
  'kryt-pojistek': ['Kryt pojistek pod kapotou', 'Víčko hlavních pojistek na baterii.', PK, 'v'],
  'ridici-jednotka': ['Řídicí jednotka motoru', 'Počítač, který řídí motor. Je pod krytem u čelního skla.', PK, 'f', [...VODA, 'mezistena', 'tesneni-kapoty'], 0, [-12, 36]],
  'kabely': ['Kabely', 'Hlavní svazky od baterie k motoru a pojistkám.', PK, 'v', ['kapota', 'kryt-pod-sklem', 'vzduchovy-filtr', 'kryt-motoru', 'predni-stena', 'zamek-kapoty', 'kryt-pojistek'], 0, [40, 60]],
  'motor': ['Motor', m => MOTOR[m.id], PK, 'f', m => [...KRYT(m), ...PREDEK, 'hadice', 'hadice-sani', 'plnici-potrubi', ...(m14(m) ? ['vyfuk-svody', 'lambda-sonda-1'] : m16(m) ? ['sani', 'sekundarni-vzduch'] : d20(m) ? ['sani', 'egr', 'klapka'] : [])], 0, [18, 14]],
  'viko-hlavy': ['Víko hlavy válců', m => pd(m) ? 'Pod ním jsou vačky a vstřikovací jednotky.' : m14(m) || t18(m) ? 'Pod ním jsou dvě vačkové hřídele.' : 'Pod ním je vačková hřídel.', PK, 'f', m => m16(m) ? ['kapota', 'kryt-motoru', 'sani'] : KRYT(m), 0, m => m16(m) ? [-60, 70] : [-20, 58]],
  'kryt-rozvodu': ['Kryt rozvodů', m => m14(m) ? 'Chrání ozubené řemeny, které ženou vačky motoru.' : 'Chrání ozubený řemen, který žene vačky motoru.', PK, 'f', m => ROZV(m), 0, m => d(m) ? [-120, 68] : [-108, 60]],
  'ozubeny-remen': [m => m14(m) ? 'Ozubené řemeny' : 'Ozubený řemen', m => (m14(m) ? 'Velký žene jednu vačkovou hřídel, malý přenáší pohon na druhou. Když prasknou' : (d(m) && !pd(m) ? 'Žene vačku motoru a vstřikovací čerpadlo.' : 'Žene vačky motoru.') + ' Když praskne') + ', může se motor vážně poškodit.', PK, 'v', m => [...ROZV(m), 'kryt-rozvodu'], 0, m => d(m) ? [-120, 68] : [-108, 60]],
  'remen': ['Drážkový řemen', 'Pohání alternátor, čerpadlo řízení a kompresor klimatizace, když ji auto má.', PK, 'v', ['kolo-predni-R', 'podbehy', 'spodni-kryt'], 0, [-88, -25]],
  'alternator': ['Alternátor', 'Za jízdy dobíjí baterii.', PK, 'f', m => [...KRYT(m), 'plnici-potrubi', 'hadice', ...(d20(m) ? ['sani', 'podtlak-zasobnik'] : [])], 0, [-30, 62]],
  'kompresor': ['Kompresor klimatizace', 'Stlačuje chladivo. Okruh je pod tlakem, nech ho na servisu.', PK, 'f', m => d(m) ? ['alternator', 'plnici-potrubi', 'hadice', 'vedeni-klimatizace'] : m16(m) ? ['alternator', 'vedeni-klimatizace'] : ['naraznik-predni', 'ostrikovace'], 0, m => m14(m) ? [-60, 10] : [40, 58]],
  'vedeni-klimatizace': ['Trubky klimatizace', 'Vedou chladivo. Okruh je pod tlakem, nerozpojuj je.', PK, 'v', ['kapota', ...ZADEK, 'plnici-potrubi', 'hadice-sani', 'predni-stena'], 0, [10, 60]],
  'starter': ['Startér', 'Roztáčí motor při startu.', PK, 'f', m => d(m) ? ['hadice-sani', 'hadice', 'kabely'] : ['lambda-sonda-1', 'sekundarni-vzduch', 'hadice-sani', 'kabely', 'hadice'], 0, m => d(m) ? [-30, 55] : [-5, 55]],
  'sani': ['Sací potrubí', 'Rozvádí vzduch do válců.', PK, 'f', m => [...KRYT(m), ...(d20(m) ? ['hadice'] : d(m) ? ['viko-hlavy', 'odvetrani'] : m14(m) ? ['kapota', 'vstrikovani'] : [])], 0, m => d20(m) ? [15, 42] : m16(m) ? [-10, 42] : [-30, 58]],
  'klapka': [m => d(m) ? 'Klapka v sání' : 'Škrticí klapka', m => sdi(m) ? 'Přivírá sání, aby se do motoru vracela část spalin.' : d(m) ? 'Při vypnutí na chvíli zavře sání, aby se motor zastavil bez škubnutí.' : 'Pouští do motoru vzduch podle plynového pedálu.', PK, 'f', m => [...KRYT(m), ...(d20(m) ? ['egr'] : d(m) ? [] : ['sani'])], 0, m => d20(m) ? [-30, 55] : d(m) ? [0, 60] : [-60, 58]],
  'vstrikovani': [m => d(m) ? 'Vstřikovače' : 'Vstřikovače a palivová lišta', m => d(m) ? pd(m) ? 'Vstřikují naftu do válců. Každý má vlastní čerpadlo, které žene vačka.' : 'Vstřikují do válců naftu, kterou jim posílá vstřikovací čerpadlo.' : 'Vstřikují benzin do sání.', PK, 'f', m => [...KRYT(m), ...(d20(m) ? ['kapota', 'viko-hlavy', 'tandemove-cerpadlo'] : d(m) ? ['viko-hlavy', 'palivove-trubky'] : m16(m) ? ['sani'] : ['kapota'])], 0, m => d20(m) ? [-30, 68] : d(m) ? [30, 55] : m16(m) ? [-10, 28] : [-60, 70]],
  'palivove-trubky': ['Palivové trubky', 'Vedou naftu k motoru a zpět.', PK, 'f', KRYT, 0, [20, 58]],
  'vstrikovaci-cerpadlo': ['Vstřikovací čerpadlo', 'Tlačí naftu trubkami ke vstřikovačům. Pohání ho ozubený řemen.', PK, 'v', KRYT, 0, [20, 58]],
  'podtlakove-cerpadlo': ['Podtlakové čerpadlo', 'Vytváří podtlak pro posilovač brzd.', PK, 'v', KRYT, 0, [30, 55]],
  'servo-cerpadlo': ['Čerpadlo posilovače řízení', 'Tlačí olej do řízení. Pohání ho drážkový řemen.', PK, 'v', m => ['kapota', ...KRYT(m), 'hadice', 'plnici-potrubi', 'alternator'], 0, [-10, 58]],
  'nadobka-servo': ['Nádobka oleje řízení', 'Zásobní nádobka hydraulického posilovače řízení.', PK, 'v', 0, 0, [-30, 60]],
  'valecek-spojky': ['Pracovní váleček spojky', 'Vypíná spojku, když sešlápneš pedál.', PK, 'v', ['kapota', 'vzduchovy-filtr', 'baterie', 'drzak-baterie', 'pojistky-baterie', 'kabely', 'hadice'], 0, [20, 62]],
  'razeni-lanka': [m => PREV(m).includes('02K') ? 'Táhla řazení' : 'Lanka řazení', 'Přenášejí pohyb řadicí páky na převodovku.', PK, 'v', ['kapota', 'vzduchovy-filtr', 'baterie', 'drzak-baterie', 'pojistky-baterie', 'kabely', 'hadice'], 0, [40, 60]],
  'tandemove-cerpadlo': ['Tandemové čerpadlo', 'Čerpá naftu a zároveň vytváří podtlak pro posilovač brzd.', PK, 'f', KRYT, 0, [30, 55]],
  'vyfuk-svody': ['Výfukové svody', m => 'Sbírají spaliny z válců.' + (m14(m) ? ' Je v nich i první, menší katalyzátor.' : ''), PK, 'f', m => m14(m) ? [] : ['kapota', ...KRYT(m), ...ZADEK, ...(d20(m) ? ['hadice-sani', 'egr', 'odvetrani'] : d(m) ? ['sani', 'viko-hlavy', 'hadice-sani', 'odvetrani', 'egr'] : ['sani', 'hadice'])], 0, m => m14(m) ? [-30, 55] : d20(m) ? [120, 68] : d(m) ? [90, 68] : [-90, 58]],
  'turbo': ['Turbodmychadlo', 'Stlačuje vzduch pro motor. Žene ho proud spalin.', PK, 'f', m => ['kapota', ...KRYT(m), 'vyfuk-svody', ...ZADEK, 'egr', 'hadice-sani', ...(d20(m) ? [] : ['sani'])], 0, m => d20(m) ? [-90, 58] : [90, 68]],
  'egr': ['Ventil recirkulace spalin', 'Vrací část spalin do sání (EGR).', PK, 'f', m => d(m) ? ['kapota', ...KRYT(m), 'viko-hlavy', 'odvetrani', ...(d20(m) ? [] : ['sani', 'hadice-sani', ...ZADEK])] : ['hadice', 'termostat', 'kryt-motoru'], 0, m => d20(m) ? [-50, 58] : d(m) ? [-30, 55] : [30, 42]],
  'sekundarni-vzduch': ['Čerpadlo sekundárního vzduchu', m => 'Po studeném startu fouká vzduch do výfuku, aby se katalyzátor rychleji zahřál.' + bez(m, 'ho'), PK, 'v', KRYT, 0, [0, 42]],
  'meric-vzduchu': ['Měřič hmotnosti vzduchu', 'Hlídá, kolik vzduchu motor nasává.', PK, 'f', ['vzduchovy-filtr'], 0, [30, 42]],
  'hadice-sani': ['Hadice sání', 'Vede vzduch z filtru k motoru.', PK, 'f', m => d(m) ? ['kapota', ...ZADEK] : m16(m) ? ['kapota', 'kryt-motoru', 'vzduchovy-filtr'] : [], 0, m => d(m) ? [-90, 68] : m16(m) ? [60, 68] : [-50, 58]],
  'mezichladic': ['Mezichladič', 'Ochlazuje stlačený vzduch z turba.', PK, 'f', ['naraznik-predni'], 0, [-30, -5]],
  'plnici-potrubi': ['Plnicí potrubí', 'Vede stlačený vzduch z turba přes mezichladič do motoru.', PK, 'f', [...PREDEK, 'spodni-kryt'], 0, [12, 8]],
  'podtlak-zasobnik': ['Zásobník podtlaku', 'Drží podtlak pro ovládací ventily.', PK, 'f', m => d20(m) ? KRYT(m) : ['kapota', 'kryt-motoru', 'plnici-potrubi'], 0, m => d20(m) ? [0, 26] : [-20, 58]],
  'ventily-podtlaku': [m => t18(m) ? 'Ventil plnicího tlaku' : sdi(m) ? 'Ventil podtlaku' : 'Ventily podtlaku', m => t18(m) ? 'Řídí, jak moc turbo stlačí vzduch.' : sdi(m) ? 'Podtlakem otevírá ventil recirkulace spalin.' : 'Řídí turbo, recirkulaci spalin a klapku v sání.', PK, 'f', m => ['kapota', 'kryt-pod-sklem', ...(d(m) ? ['kryt-motoru', 'hadice-sani'] : ['kabely'])], 0, m => d20(m) ? [30, 68] : [0, 55]],
  'odvetrani': ['Odvětrání klikové skříně', 'Vrací olejové páry do sání.', PK, 'f', m => ['kapota', ...KRYT(m), 'kryt-pod-sklem', ...(d(m) ? [] : m16(m) ? ['hadice-sani'] : ['sani', 'termostat', 'vstrikovani'])], 0, m => d20(m) ? [60, 42] : m16(m) ? [60, 55] : [-80, 62]],
  'snimace': ['Snímače a konektory', 'Hlídají teplotu, tlak a otáčky motoru.', PK, 'f', m => ['kapota', ...KRYT(m), ...(m16(m) ? ['sani', 'kryt-pod-sklem'] : d20(m) ? ['sani', 'olejovy-filtr', 'hadice'] : [])], 0, m => m14(m) ? [[.50, 1.62, .30], [.76, .70, -.06]] : m16(m) ? [[.70, 1.65, -.65], [.84, .72, -.08]] : d20(m) ? [-60, 68] : [90, 68]],
  'termostat': ['Termostat a hrdla chlazení', 'Pouští kapalinu do chladiče, až když je motor zahřátý.', PK, 'f', m => m14(m) ? ['hadice-sani'] : ['kapota', ...KRYT(m), ...(d(m) ? ['tandemove-cerpadlo', 'plnici-potrubi', 'podtlak-zasobnik', ...(d20(m) ? ['sani', 'hadice', 'ventily-podtlaku'] : [])] : ['sani', 'sekundarni-vzduch'])], 0, m => m14(m) ? [60, 26] : [60, 68]],
  'cerpadlo': ['Čerpadlo chladicí kapaliny', 'Žene kapalinu motorem a chladičem. Pohání ho ozubený řemen.', PK, 'f', m => [...KRYT(m), 'kryt-rozvodu', 'ozubeny-remen', ...(d20(m) ? ['drzak-motoru'] : d(m) ? ['hadice', 'alternator', 'remen'] : m16(m) ? ['hadice', 'alternator'] : ['drzak-motoru'])], 0, m => d20(m) ? [-120, 68] : d(m) ? [30, 68] : [-10, 68]],
  'hadice': ['Hadice', 'Hlavně okruh chladicí kapaliny a topení.', PK, 'f', m => ['kapota', ...KRYT(m), ...ZADEK, 'hadice-sani', 'plnici-potrubi', 'vzduchovy-filtr'], 0, [30, 68]],
  'chladici-kapalina': ['Nádobka chladicí kapaliny', 'Za horka ji neotvírej, kapalina je pod tlakem.', PK, 'v'],
  'chladic': ['Chladič', 'Ochlazuje chladicí kapalinu.', PK, 'f', ['naraznik-predni', 'maska', 'pricnik-narazniku', 'kondenzator', 'mezichladic'], 0, zepredu],
  'kondenzator': ['Chladič klimatizace', 'Ochlazuje chladivo klimatizace. Okruh je pod tlakem, nech ho na servisu.', PK, 'f', ['naraznik-predni', 'maska', 'pricnik-narazniku'], 0, zepredu],
  'ventilator': ['Ventilátor chladiče', 'Žene vzduch přes chladič. Může se roztočit i po vypnutí motoru.', PK, 'f', ['kapota', 'hadice-sani'], 0, [-120, 68]],
  'brzdova-kapalina': ['Nádobka brzdové kapaliny', 'Kapalina DOT 4 se mění každé dva roky.', PK, 'v', ['hadice-sani'], 0, [-30, 62]],
  'hlavni-valec': ['Hlavní brzdový válec', 'Tlačí brzdovou kapalinu ke kolům.', PK, 'v', ['kryt-pod-sklem', 'kabely', 'ventily-podtlaku'], 0, [30, 68]],
  'posilovac': ['Posilovač brzd', 'Díky podtlaku stačí na pedál menší síla.', PK, 'v', ['kryt-pod-sklem', 'ventily-podtlaku', 'kabely', 'mezistena', 'baterie'], 0, [20, 40]],
  'abs': ['Jednotka ABS', 'Brání zablokování kol při brzdění.', PK, 'v', m => ['kryt-pod-sklem', 'kabely', 'vedeni-klimatizace', 'vzduchovy-filtr', ...(m16(m) ? ['hadice'] : d(m) && !d20(m) ? ['plnici-potrubi', 'hadice-sani'] : [])], 0, [0, 42]],
  'brzdove-trubky': ['Brzdové trubky', 'Vedou brzdovou kapalinu ke kolům.', PV, 'v', ['spodni-kryt'], 0, [[1.45, -1.35, 1.05], [1.98, .22, .35]]],
  'ostrikovace': ['Nádrž ostřikovačů', 'Nalévá se hrdlem s modrým víčkem vpravo vpředu.', PK, 'v', ['kapota', 'naraznik-predni', 'svetlomet-R', 'pricnik-narazniku', 'mezichladic', 'plnici-potrubi'], 0, [-20, 15]],
  'houkacka': ['Houkačky', 'Vlevo vpředu za nárazníkem, jedna nebo dvě podle výbavy.', PK, 'v', ['naraznik-predni', 'pricnik-narazniku'], 0, [35, 25, 1]],
  'odvetrani-nadrze': ['Ventil odvětrání nádrže', 'Pouští benzinové páry z nádrže do motoru, kde shoří.', PK, 'v', KRYT, 0, [-30, 60]],
  'nadobka-uhli': ['Nádobka s aktivním uhlím', 'Zachytává benzinové páry z nádrže.', PK, 'v', ['vedeni-klimatizace'], 0, [60, 42]],
  'drzak-motoru': ['Uložení motoru', 'Drží motor na karoserii vpravo.', PK, 'v', ['plnici-potrubi', 'hadice', 'palivovy-filtr', 'odvetrani-nadrze', 'vedeni-klimatizace', 'chladici-kapalina', 'ostrikovace', 'nadobka-servo', 'palivove-trubky'], 0, [-25, 60]],
  'drzak-prevodovky': ['Uložení převodovky', 'Drží motor s převodovkou na karoserii vlevo.', PK, 'v', ['baterie', 'drzak-baterie', 'vzduchovy-filtr'], 0, [-30, 55]],
  'prevodovka': ['Převodovka', PREV, PK, 'v', ['spodni-kryt'], 0, [[-.05, -1.15, 1.75], [.78, .42, .24]]],
  'predni-stena': ['Přední stěna', 'Drží chladič, světlomety a zámek kapoty.', PK, 'v'],
  'pricnik-narazniku': ['Výztuha předního nárazníku', 'Při nárazu pohltí část energie.', PK, 'v', ['naraznik-predni', 'maska'], 0, zepredu],
  'zamek-kapoty': ['Zámek kapoty', 'Drží zavřenou kapotu, lankem ho ovládá páčka u nohou řidiče.', PK, 'v', ['predni-stena', 'tesneni-kapoty'], 0, [[-.50, 1.20, .42], [.27, .77, .04], 24]],
  'skelet': ['Karoserie v motorovém prostoru', 'Podélníky, věže tlumičů a přepážka.', PK, 'v', ['kapota', 'kryt-pod-sklem'], 0, [-35, 62]],
  'mezistena': ['Příčka u čelního skla', 'Odděluje motor od prostoru, kam stéká voda ze skla.', PK, 'v', ['kapota', ...VODA, 'tesneni-kapoty'], 0, [-15, 50]],
  'tesneni-kapoty': ['Těsnění kapoty', 'Těsní kapotu u čelního skla.', PK, 'v', ['kryt-pod-sklem'], 0, [0, 38]],
  // ---- podvozek ----
  'spodni-kryt': ['Spodní kryt motoru', 'Tlumí hluk a chrání motor zespodu. Při výměně oleje musí dolů.', PV, 'v'],
  'olejova-vana': ['Olejová vana', 'Dole je vypouštěcí šroub.', PV, 'f', SPODEK, 0, [-60, -34]],
  'snimac-oleje': ['Snímač hladiny oleje', m => 'Hlídá hladinu a teplotu motorového oleje.' + ((d(m) && !pd(m)) || t18(m) ? ' Mají ho jen auta s prodlouženým servisním intervalem.' : ''), PV, 'v', SPODEK, 0, [-60, -60]],
  'napravnice': ['Přední nápravnice', 'Nosný rám pod motorem, drží řízení, ramena a stabilizátor.', PV, 'v'],
  'kyvna-vzpera': ['Kyvná vzpěra', 'Zachytává kývání motoru.', PV, 'v', SPODEK],
  'stabilizator': ['Přední stabilizátor', 'Brání naklánění auta v zatáčkách.', PV, 'v', ['spodni-kryt', 'napravnice', 'rizeni'], 0, [30, -60]],
  'rizeni': ['Řízení', 'Hřebenové řízení s hydraulickým posilovačem a tyčemi ke kolům.', PV, 'v', ['spodni-kryt', 'napravnice'], 0, [30, -78]],
  'poloosy': ['Poloosy', 'Přenášejí sílu z převodovky na kola.', PV, 'v', ['spodni-kryt', 'olejova-vana', 'kolo-predni-L'], 0, [30, -42]],
  ...Object.fromEntries(strany((s, z) => [
    ['rameno-' + s, [LE(s) + ' přední rameno', 'Vede přední kolo, na konci má kulový čep.', PV, 'v']],
    ['tlumic-' + s, [LP(s) + ' přední tlumič', 'Tlumič s pružinou, nahoře je přišroubovaný k věži v motorovém prostoru.', PV, 'v', ['kolo-predni-', 'predni-brzda-', 'hlava-loziska-'].map(k => k + s).concat('podbehy'), 0, [55 * z, -32]]],
    ['hlava-loziska-' + s, [LA(s) + ' přední hlava ložiska', 'Drží ložisko kola, tlumič, rameno i brzdu.', PV, 'v', ['kolo-predni-' + s, 'predni-brzda-' + s], 0, [50 * z, -10]]],
    ['predni-brzda-' + s, [LA(s) + ' přední brzda', 'Kotouč a třmen.', PV, 'v', ['kolo-predni-' + s], 0, [[.35, .66, 1.95 * z], [.92, .35, .70 * z]]]],
    ['zadni-brzda-' + s, [LA(s) + ' zadní brzda', m => (kotZ(m) ? 'Kotouč se třmenem. Ruční brzda je ve třmenu, lanko táhne za páčku na něm.' : 'Buben s čelistmi, ruční brzda je v něm.' + (m.id === '16-75' || m.id === 'd19-66' ? ' Některá auta s tímhle motorem mají vzadu kotouče.' : '')) + ' Zvenku ji zakrývá plechové kolo s krytem.', PV, 'v', ['kolo-zadni-' + s], 0, [[4.05, .62, 1.90 * z], [3.49, .31, .70 * z]]]]
  ])),
  'zadni-naprava': ['Zadní náprava', 'Vlečená příčka: dvě podélná ramena spojená ohebným nosníkem.', PV, 'v', 0, 0, [30, -58]],
  'zadni-pruziny': ['Zadní pružiny', 'Nesou zadní část auta.', PV, 'v', ['kolo-zadni-L', 'zadni-brzda-L', 'zadni-tlumic'], 0, [180, -10, 1]],
  'zadni-tlumice': ['Zadní tlumiče', 'Tlumí kmitání zadních kol.', PV, 'v', ['kolo-zadni-L', 'zadni-brzda-L', 'podbehy'], 0, [90, 4, 1]],
  'nadrz': ['Palivová nádrž', 'Je pod zadními sedadly.', PV, 'f'],
  'palivove-cerpadlo': [m => pd(m) ? 'Snímač a čerpadlo paliva' : d(m) ? 'Snímač paliva' : 'Palivové čerpadlo', m => (d(m) && !pd(m) ? 'Hlídá hladinu paliva v nádrži. Čerpadlo v ní není, naftu si nasává vstřikovací čerpadlo u motoru.' : 'Je v nádrži i se snímačem hladiny.') + ' Přístup je zevnitř pod zadním sedákem.', PV, 'v', ['sedadla-zadni', 'koberec', 'podlaha', 'nadrz'], 0, [[2.72, 1.16, -.06], [2.90, .38, -.27], 33]],
  'palivovy-filtr': ['Palivový filtr', m => d(m) ? 'Zachytává z nafty nečistoty a vodu.' : 'Je pod autem u nádrže.', m => d(m) ? PK : PV, 'v'],
  'palivove-vedeni': ['Palivové vedení', 'Vede palivo z nádrže k motoru.', PV, 'v', ['nadrz'], 0, [[1.45, -1.35, -1.05], [1.98, .22, -.35]]],
  'plnici-hrdlo': ['Plnicí hrdlo', 'Spojuje tankovací otvor s nádrží.', PV, 'v', ['kolo-zadni-R', 'podbehy', 'zadni-brzda-R', 'zadni-naprava', 'podlaha'], 0, [-60, -68]],
  'chladic-paliva': ['Chladič paliva', 'Ochlazuje naftu, která se vrací do nádrže.', PV, 'v', 0],
  'vyfuk-predni': ['Přední výfuková trubka', 'Vede spaliny od motoru dozadu.', PV, 'f', ['spodni-kryt', 'napravnice', 'rizeni', 'kyvna-vzpera'], 0, [60, -60]],
  'katalyzator': ['Katalyzátor', m => 'Čistí výfukové plyny. Za jízdy je velmi horký.' + (m14(m) ? ' Menší první katalyzátor je už ve svodech u motoru.' : ''), PV, 'f', m => d(m) ? ['spodni-kryt', 'poloosy', 'napravnice'] : m14(m) || t18(m) ? ['tepelne-kryty'] : [], 0, m => d(m) ? [-60, -60] : [30, -58]],
  'lambda-sonda-1': ['První lambda sonda', 'Měří spaliny z motoru, podle ní se dávkuje palivo.', m => m16(m) || t18(m) ? PV : PK, 'f', m => m16(m) ? ['kapota', 'vyfuk-svody', ...ZADEK] : ['kapota'], 0, m => m16(m) ? [-90, 55] : [-10, 58]],
  'lambda-sonda-2': ['Druhá lambda sonda', m => 'Hlídá, jestli katalyzátor správně čistí.' + bez(m, 'ji'), PV, 'f', 0, 0, [30, -76]],
  'spona-vyfuku': ['Spona výfuku', 'Spojuje přední a zadní část výfuku.', PV, 'v', 0, 0, [30, -65]],
  'predni-tlumic': ['Přední tlumič výfuku', 'Tlumí hluk výfuku.', PV, 'f', 0, 0, [[1.25, -1.50, .56], [2.22, .285, 0], 24]],
  'zadni-tlumic': ['Zadní tlumič výfuku', 'Tlumí hluk výfuku a spaliny z něj jdou ven.', PV, 'f'],
  'zavesy-vyfuku': ['Závěsy výfuku', 'Gumy, na kterých výfuk visí.', PV, 'v', 0, 0, m => m14(m) || m.id === '16-75' ? [[4.70, -.20, -.45], [4.12, .34, .42], 24] : [[4.90, -.30, 1.50], [4.03, .34, .49], 24]],
  'pricka-tunelu': ['Příčka tunelu', 'Vyztužuje podlahu pod výfukem.', PV, 'v'],
  'tepelne-kryty': ['Tepelné kryty', 'Chrání podlahu a nádrž před horkem z výfuku.', PV, 'f'],
  'lanka-rucni-brzdy': ['Lanka ruční brzdy', 'Vedou od páky k zadním brzdám.', PV, 'v', ['pricka-tunelu', 'predni-tlumic', 'tepelne-kryty'], 0, [[2.20, -1.30, .85], [2.75, .24, .25]]],
  'mechanismus-rucni-brzdy': ['Mechanismus ruční brzdy', 'Držák páky a matice, kterou se lanka seřizují.', PV, 'v', ['stredovy-panel', 'rucni-brzda', 'popelnik', 'koberec'], 0, [[2.72, 1.12, .0], [2.27, .44, .01], 44]],
  'mechanismus-razeni': ['Mechanismus řazení', 'Pod řadicí pákou, přenáší její pohyb k převodovce.', PV, 'v', ['stredovy-panel', 'radici-paka', 'popelnik', 'koberec', 'rucni-brzda', 'mechanismus-rucni-brzdy'], 0, [[2.36, 1.06, .10], [1.82, .44, 0], 34]],
  'podlaha': ['Podlaha', 'Nosné profily, tunel pro výfuk a prohlubeň pro rezervu.', PV, 'v', 0],
  'podbehy': ['Plastové podběhy', 'Chrání blatníky před kamínky.', PV, 'k', ['kolo-predni-L'], 0, [[.1, .5, 2.3], [.92, .48, .6]]],
  'tazne-oko': ['Zadní tažné oko', 'Vpravo pod zadním nárazníkem.', PV, 'v', 0, 0, [-150, -62]],
  'predni-tazne-oko': ['Přední tažné oko', 'Vpravo v předním nárazníku, za krycí mřížkou.', PV, 'v', ['naraznik-predni', 'mezichladic'], 0, [-35, -5]],
  'rezerva': ['Rezervní kolo', 'Leží v prohlubni pod kobercem v kufru.', PV, 'v', ['plato', 'vylozeni-kufru'], ['hatch'], [[5.6, 2.0, .25], [4.02, .40, -.03]]],
  ...Object.fromEntries([['predni', 'přední'], ['zadni', 'zadní']].flatMap(([k, n]) => strany(s => [['kolo-' + k + '-' + s, [LE(s) + ' ' + n + ' kolo', 'Pneumatika 195/65 R15.', PV, 'v', 0, 0, 'bok']]]))),
  // ---- zvenku ----
  'karoserie': ['Karoserie', '', ZV, 'b'],
  'kapota': ['Kapota', 'Maska chladiče se zvedá s ní.', ZV, 'b'],
  'maska': ['Maska chladiče', 'Drží na kapotě a zvedá se s ní.', ZV, 'b'],
  'naraznik-predni': ['Přední nárazník', '', ZV, 'b'],
  'naraznik-zadni': ['Zadní nárazník', '', ZV, 'b'],
  'kufr': ['Víko kufru', 'Zvedá se i se zadním sklem.', ZV, 'b'],
  'celni-sklo': ['Čelní sklo', 'Je vlepené.', ZV, 'b'],
  'zadni-sklo': ['Zadní sklo', 'Má vyhřívání.', ZV, 'b'],
  ...Object.fromEntries(strany((s, z) => [
    ['svetlomet-' + s, [LP(s) + ' světlomet', 'Strana je z pohledu řidiče.', ZV, 'f']],
    ['zadni-svetlo-' + s, [LE(s) + ' zadní světlo', 'Vyndává se zevnitř kufru.', ZV, 'f']],
    ['smerovka-' + s, [LA(s) + ' boční směrovka', 'Je na předním blatníku.', ZV, 'k', 0, 0, [55 * z, 8]]],
    ['dvere-predni-' + s, [LE(s) + ' přední dveře', '', ZV, 'b']], ['dvere-zadni-' + s, [LE(s) + ' zadní dveře', '', ZV, 'b']],
    ['zrcatko-' + s, [LE(s) + ' zrcátko', '', ZV, 'k']]
  ])),
  'dvirka-paliva': ['Dvířka nádrže', 'Tankuje se vpravo vzadu.', ZV, 'b'],
  'sterace': ['Stěrače', 'Přední i zadní.', ZV, 'f', 0, 0, [15, 56]],
  'trysky-ostrikovacu': ['Trysky ostřikovačů', 'Dvě trysky v krytu pod čelním sklem, těsně za hranou kapoty. Vytlačují se z krytu nahoru.', ZV, 'v', ['kapota'], 0, [[.52, 1.36, .34], [1.08, .905, 0], 30]],
  'kryt-pod-sklem': ['Kryt pod čelním sklem', 'Zakrývá mechanismus stěračů a přívod vzduchu do topení.', ZV, 'f', ['kapota', 'tesneni-kapoty'], 0, [20, 28]],
  'treti-brzdove-svetlo': ['Třetí brzdové světlo', 'Je nahoře na zadním skle.', ZV, 'f'],
  'osvetleni-znacky': ['Osvětlení značky', 'Dvě svítilny nad zadní značkou.', ZV, 'f', 0, 0, [160, -28]],
  'antena': ['Anténa', '', ZV, 'k', 0, 0, [135, 14]],
  'vzpera-kapoty': ['Vzpěra kapoty', 'Drží otevřenou kapotu.', ZV, 'k', 0, ['bonnet'], [-5, 30]],
  'vzpery-kufru': ['Vzpěry kufru', 'Dvě plynové vzpěry, které drží otevřené víko.', ZV, 'f', 0, ['hatch'], [150, 14]],
  'zamek-kufru': ['Zámek kufru', 'Je na víku a zaklapne do oka na zadní stěně.', ZV, 'f', 0, ['hatch'], [165, 6]],
  // ---- uvnitř ----
  'palubni-deska': ['Palubní deska', '', UV, 'i', 0, 0, [[2.45, 1.20, 0], [1.60, .80, 0], 66]],
  'pristroje': ['Přístroje', m => `Rychloměr, otáčkoměr a kontrolky. Červené pole otáčkoměru je ${d(m) ? 'u nafty níž než u benzinu' : 'u benzinu výš než u nafty'}.`, UV, 'i', 0, 0, [[2.05, 1.135, .371], [1.546, .905, .371], 40]],
  'volant': ['Volant', 'S airbagem nemanipuluj, patří na servis.', UV, 'r', 0, 0, [[2.10, 1.18, .37], [1.80, .91, .37], 62]],
  'sloupek-rizeni': ['Sloupek řízení a páčky', '', UV, 'i', ['volant'], ['dvere-predni-L'], [[2.10, 1.05, 1.25], [1.62, .82, .37], 36]],
  'spinac-svetel': ['Spínač světel', '', UV, 'i', 0, 0, [[2.05, 1.02, .72], [1.58, .79, .61], 30]],
  'spinace-stred': ['Spínače uprostřed', 'Výstražná světla mezi výdechy a řada tlačítek nad rádiem.', UV, 'i', 0, 0, [[2.15, 1.08, 0], [1.59, .84, 0], 34]],
  'radio': ['Autorádio', 'Než odpojíš baterii, zjisti si jeho kód.', UV, 'i', 0, 0, [[2.12, 1.02, 0], [1.62, .735, 0], 32]],
  'ovladani-topeni': ['Ovládání topení', 'Tři otočné ovladače: teplota, ventilátor a směr vzduchu.', UV, 'i', 0, 0, [[2.10, .98, 0], [1.65, .65, 0], 30]],
  'topeni': ['Topení', 'Skříň topení je schovaná za palubní deskou.', UV, 'v', ['palubni-deska', 'stredovy-panel', 'radio', 'ovladani-topeni', 'spinace-stred', 'odkladaci-schranka'], 0, [[2.05, .95, -.40], [1.42, .64, -.05], 46]],
  'ventilator-topeni': ['Ventilátor topení', 'Je za odkládací schránkou, motor se vyndává dolů u nohou spolujezdce.', UV, 'v', ['palubni-deska', 'odkladaci-schranka'], 0, [[1.95, .85, -.55], [1.38, .72, -.42], 40]],
  'kabinovy-filtr': ['Kabinový filtr', 'Čistí vzduch do kabiny. Je vpravo pod krytem u čelního skla.', UV, 'v', ['kapota', 'tesneni-kapoty', 'sterace', 'kryt-pod-sklem'], 0, [20, 40]],
  'odkladaci-schranka': ['Odkládací schránka', '', UV, 'i', 0, 0, [[2.25, 1.05, -.42], [1.63, .76, -.42], 50]],
  'pojistky': ['Pojistky v kabině', 'Skříňka je za krytem na levém boku palubní desky.', UV, 'v', ['viko-pojistek'], ['dvere-predni-L'], [[2.05, .95, 1.25], [1.485, .765, .655], 26]],
  'viko-pojistek': ['Kryt pojistek', 'Na levém boku palubní desky, je vidět po otevření dveří řidiče.', UV, 'v', 0, ['dvere-predni-L'], [[2.05, 1.02, 1.45], [1.50, .81, .685], 28]],
  'komfortni-jednotka': ['Řídicí jednotka zamykání', 'Řídí centrální zamykání. Je pod palubní deskou u řidiče, vpravo vedle relé.', UV, 'v', ['palubni-deska', 'volant', 'sloupek-rizeni', 'pristroje'], ['dvere-predni-L'], [[2.05, .98, .40], [1.46, .70, .31], 30]],
  'rele': ['Relé', 'Spínače pro větší proudy. Jsou v reléovém boxu pod palubní deskou u řidiče.', UV, 'v', ['palubni-deska', 'volant', 'sloupek-rizeni', 'pristroje'], ['dvere-predni-L'], [[2.05, .98, .55], [1.46, .73, .50], 32]],
  'pedaly': ['Pedály', 'Zleva opěrka nohy, spojka, brzda a plyn.', UV, 'i', 0, ['dvere-predni-L'], [[2.05, .78, 1.05], [1.33, .45, .36], 36]],
  'stredovy-panel': ['Středová konzola', '', UV, 'i', 0, 0, [[2.60, 1.22, .05], [1.95, .52, 0], 52]],
  'radici-paka': ['Řadicí páka', '', UV, 'i', 0, 0, [[2.28, 1.02, .06], [1.85, .64, 0], 38]],
  'rucni-brzda': ['Ruční brzda', '', UV, 'i', 0, 0, [[2.52, 1.02, .05], [2.10, .53, .05], 42]],
  'popelnik': ['Popelníky', 'Vpředu pod ovládáním topení, vzadu na konci konzoly.', UV, 'i', 0, 0, [[3.05, 1.12, .0], [2.15, .52, 0], 46]],
  'paka-kapoty': ['Páčka kapoty', 'Vlevo u nohou řidiče, za ni se táhne při otevírání kapoty.', UV, 'k', 0, 0, [[1.85, .72, .30], [1.36, .55, .67], 34]],
  'oblozeni-sloupku': ['Obložení sloupků a prahů', '', UV, 'v', 0, 0, [[2.72, 1.12, -.36], [1.95, .85, .75], 70]],
  'koberec': ['Koberec', '', UV, 'i', 0, ['dvere-predni-L'], [[2.20, 1.30, 1.75], [1.62, .30, .37], 36]],
  ...Object.fromEntries(strany((s, z) => [
    ['sedadlo-predni-' + s, [LE(s) + ' přední sedadlo', '', UV, 'r', 0, ['dvere-predni-' + s], [zr([2.02, 1.28, 2.60], z), zr([2.06, .74, .36], z)]]],
    ['pas-predni-' + s, [LP(s) + ' přední pás', 'Má předepínač s výbušnou náloží, proto patří do servisu.', UV, 'v', 0, 0, [zr([2.80, 1.10, -.35], z), zr([2.34, .78, .62], z), 52]]],
    ['vypln-predni-' + s, ['Výplň ' + (s === 'L' ? 'levých' : 'pravých') + ' předních dveří', '', UV, 'r', 0, ['dvere-predni-' + s], [zr([3.25, 1.25, 2.05], z), zr([1.68, .70, 1.34], z)]]],
    ['vypln-zadni-' + s, ['Výplň ' + (s === 'L' ? 'levých' : 'pravých') + ' zadních dveří', '', UV, 'r', 0, ['dvere-zadni-' + s], [zr([4.30, 1.25, 2.05], z), zr([2.72, .70, 1.30], z)]]]
  ])),
  'sedadla-zadni': ['Zadní sedadla', 'Opěradlo je dělené, dá se sklopit.', UV, 'r', 0, ['dvere-zadni-L'], [[3.20, 1.40, 2.55], [3.02, .74, 0]]],
  'pasy-zadni': ['Zadní pásy', '', UV, 'v', 0, 0, [[2.35, 1.16, 0], [3.15, .78, 0], 66]],
  'vnitrni-zrcatko': ['Vnitřní zrcátko', '', UV, 'i', 0, 0, [[2.35, 1.18, 0], [1.75, 1.27, 0], 44]],
  'slunecni-clony': ['Sluneční clony', '', UV, 'k', 0, 0, [[2.55, 1.10, 0], [1.99, 1.355, 0], 62]],
  'madla': ['Madla', '', UV, 'k', 0, 0, [[2.50, 1.06, -.22], [2.04, 1.35, .55], 34]],
  'vnitrni-svetlo': ['Vnitřní světla', 'Vpředu a vzadu na stropě.', UV, 'k', 0, 0, [[2.45, 1.08, 0], [2.03, 1.40, 0], 40]],
  'plato': ['Plato', 'Kryt zavazadlového prostoru. Visí na dvou šňůrkách a zvedá se s víkem kufru.', UV, 'r', 0, ['hatch'], [[5.7, 1.95, .6], [3.82, 1.22, 0]]],
  'vylozeni-kufru': ['Koberec a boky kufru', 'Pod kobercem je rezerva.', UV, 'k', PLATO, ['hatch'], [[5.7, 1.75, .3], [3.9, .62, 0]]]
};
// Jiné schovávání a pohled u jednotlivých motorů: motor: { díl: [co při výběru schovat, odkud se dívat] }; null = platí řádek dílu nahoře
const NAD = ['kapota', 'kryt-motoru'], VLEVO = ['kapota', 'vzduchovy-filtr', 'baterie', 'drzak-baterie', 'pojistky-baterie', 'kabely', 'hadice', 'sekundarni-vzduch', 'hadice-sani', 'meric-vzduchu'];
const B8 = { // 1.6 a 2.0
  'motor': [[...NAD, ...PREDEK, 'hadice', 'hadice-sani', 'sani', 'sekundarni-vzduch', 'kabely', 'vstrikovani', 'zapalovani'], [15, 15]],
  'olejovy-filtr': [['kryt-motoru', 'sekundarni-vzduch', 'kabely', 'sani', 'zapalovani', 'hadice'], [20, 45]],
  'servo-cerpadlo': [[...NAD, 'hadice', 'sani', 'alternator', 'kompresor', 'vedeni-klimatizace'], [10, 58]],
  'cerpadlo': [[...NAD, 'hadice', 'sani', 'alternator', 'kryt-rozvodu', 'ozubeny-remen', 'remen'], [-30, 48]],
  'lambda-sonda-1': [['spodni-kryt', 'napravnice', 'rizeni', 'kyvna-vzpera', 'poloosy', 'stabilizator'], [[1.42, 0, .32], [1.06, .485, -.06], 24]],
  'snimace': [[...NAD, 'sani', 'sekundarni-vzduch', 'kabely', 'hadice', 'zapalovani'], [[.10, 1.30, .28], [.66, .54, .02], 22]]
};
const J02 = { 'valecek-spojky': [VLEVO, [30, 55]], 'razeni-lanka': [VLEVO, [10, 48]] }; // převodovka 02J
const NAFTA = { // čtyři naftové motory
  'motor': [[...NAD, ...PREDEK, 'hadice', 'hadice-sani', 'plnici-potrubi', 'kabely', 'podtlak-zasobnik', 'palivove-trubky'], [15, 15]],
  'alternator': [[...NAD, 'plnici-potrubi', 'hadice', 'servo-cerpadlo', 'vedeni-klimatizace', 'kryt-rozvodu', 'remen', 'palivovy-filtr'], [20, 60]],
  'kompresor': [[...PREDEK, 'spodni-kryt', 'plnici-potrubi', 'svetlomet-R'], [25, -10]],
  'klapka': [[...NAD, 'egr', 'hadice-sani', 'plnici-potrubi'], [-60, 45]],
  'turbo': [[...NAD, 'vyfuk-svody', ...ZADEK, 'hadice-sani', 'plnici-potrubi', 'odvetrani', 'ventily-podtlaku', 'egr', 'sani', 'hadice', 'viko-oleje'], [120, 70]],
  'hadice-sani': [[...NAD, ...ZADEK, 'hadice', 'plnici-potrubi', 'ventily-podtlaku'], [90, 55]],
  'plnici-potrubi': [['kryt-motoru', ...PREDEK, 'spodni-kryt', 'svetlomet-R', 'houkacka', 'ostrikovace', 'palivovy-filtr'], [-20, 40]],
  'termostat': [[...NAD, 'podtlakove-cerpadlo', 'tandemove-cerpadlo', 'ventily-podtlaku', 'kabely', 'hadice-sani', 'palivove-trubky', 'hadice', 'podtlak-zasobnik', 'plnici-potrubi', 'meric-vzduchu', 'vzduchovy-filtr'], [60, 50]],
  'cerpadlo': [[...NAD, 'kryt-rozvodu', 'ozubeny-remen', 'remen', 'alternator', 'hadice', 'servo-cerpadlo', 'plnici-potrubi', 'palivovy-filtr', 'kompresor'], [-30, 45]],
  'snimace': [[...NAD, 'kabely', 'palivove-trubky', 'hadice-sani', 'hadice', 'odvetrani'], [[.08, 1.42, .22], [.70, .66, .03], 22]],
  'nadobka-servo': [['palivovy-filtr'], null]
};
const ZT = { 'zadni-tlumic': [null, [[4.95, -.60, 1.55], [4, .32, .46], 26]] }; // díl s dlouhou trubkou až od spony, pohled míří na tlumič
const PRO = {
  'd19-66': { ...NAFTA, ...J02, ...ZT }, 'd19-81': { ...NAFTA, ...J02, ...ZT },
  'd19-74': { ...NAFTA, ...J02,
    'motor': [[...NAFTA.motor[0], 'olejovy-filtr'], [15, 15]], 'palivove-trubky': [NAD, [20, 58]],
    'servo-cerpadlo': [['kryt-motoru', ...PREDEK, 'svetlomet-R', 'plnici-potrubi', 'alternator'], [30, 15]]
  },
  'd19-50': { ...NAFTA,
    'viko-hlavy': [[...NAD, 'sani', 'klapka', 'odvetrani', 'hadice-sani'], [0, 64]], 'vstrikovani': [[...NAD, 'sani', 'klapka', 'hadice-sani'], [40, 52]],
    'palivove-trubky': [[...NAD, 'sani', 'klapka', 'hadice-sani'], [20, 58]], 'podtlakove-cerpadlo': [[...NAD, 'odvetrani', 'hadice'], [60, 58]],
    'klapka': [[...NAD, 'hadice-sani'], [70, 40]], 'sani': [NAD, [-60, 64]],
    'snimace': [[...NAFTA.snimace[0], 'sani', 'klapka'], NAFTA.snimace[1]], 'zavesy-vyfuku': [null, [[4.70, -.20, -.45], [4.12, .34, .42], 24]]
  },
  '14-55': {
    'vzduchovy-filtr': [['kapota'], [-20, 55]], 'merka-oleje': [['kapota', 'hadice-sani', 'odvetrani', 'odvetrani-nadrze'], [-90, 55]],
    'alternator': [[...NAD, 'vzduchovy-filtr', 'servo-cerpadlo', 'hadice-sani', 'vedeni-klimatizace', 'kabely'], [-10, 66]],
    'termostat': [[...NAD, 'vzduchovy-filtr', 'hadice', 'zapalovani', 'hadice-sani'], [60, 38]],
    'drzak-motoru': [['plnici-potrubi', 'hadice', 'odvetrani-nadrze', 'vedeni-klimatizace', 'chladici-kapalina', 'ostrikovace', 'nadobka-servo', 'palivove-trubky', 'hadice-sani', 'servo-cerpadlo'], [-30, 55]],
    'cerpadlo': [[...NAD, 'vzduchovy-filtr', 'drzak-motoru', 'kryt-rozvodu', 'ozubeny-remen', 'servo-cerpadlo', 'hadice-sani', 'remen'], [-30, 48]],
    'snimace': [[...NAD, 'vzduchovy-filtr', 'hadice-sani', 'hadice', 'kabely'], [[.42, 1.55, .58], [.785, .67, .03], 21]]
  },
  '16-75': { ...B8, 'egr': [[...NAD, 'hadice', 'hadice-sani', 'odvetrani'], [90, 60]] },
  '20-85': { ...B8, ...J02 },
  '18-110': {
    'motor': [[...NAD, ...PREDEK, 'hadice', 'hadice-sani', 'plnici-potrubi', 'sani', 'klapka', 'vstrikovani', 'sekundarni-vzduch', 'kabely'], [15, 15]],
    'alternator': [[...NAD, 'plnici-potrubi', 'hadice', 'klapka'], [-30, 68]],
    'kompresor': [[...NAD, 'plnici-potrubi', 'hadice', 'klapka', 'alternator', 'vedeni-klimatizace', 'servo-cerpadlo'], [0, 60]],
    'servo-cerpadlo': [[...NAD, 'plnici-potrubi', 'hadice', 'klapka', 'alternator', 'kompresor', 'vedeni-klimatizace'], [20, 58]],
    'cerpadlo': [[...NAD, 'plnici-potrubi', 'hadice', 'klapka', 'alternator', 'kryt-rozvodu', 'ozubeny-remen', 'remen'], [-30, 55]],
    'klapka': [[...NAD, 'plnici-potrubi', 'odvetrani-nadrze'], [-30, 45]],
    'turbo': [[...NAD, 'vyfuk-svody', ...ZADEK, 'hadice-sani', 'plnici-potrubi', 'odvetrani', 'ventily-podtlaku'], [90, 62]],
    'plnici-potrubi': [['kryt-motoru', ...PREDEK, 'spodni-kryt', 'svetlomet-R', 'houkacka', 'sekundarni-vzduch', 'ostrikovace'], [-20, 32]],
    'hadice-sani': [['kryt-motoru'], [60, 60]], 'ventily-podtlaku': [['kryt-motoru', 'hadice-sani'], [60, 45]],
    'lambda-sonda-1': [SPODEK, [-150, -50]],
    'sekundarni-vzduch': [['kryt-motoru', ...PREDEK, 'kabely', 'hadice'], [15, 20]],
    'snimace': [['kryt-motoru', 'plnici-potrubi', 'sekundarni-vzduch', 'kabely', 'hadice'], [[.10, 1.35, .30], [.64, .60, -.06], 22]],
    'olejovy-filtr': [['kryt-motoru', 'sekundarni-vzduch', 'kabely', 'sani'], [20, 45]],
    'vyfuk-svody': [[...NAD, ...ZADEK, 'hadice', 'plnici-potrubi', 'odvetrani'], [-90, 58]],
    ...J02
  }
};
for (const id of new Set(Object.values(PRO).flatMap(Object.keys))) { const d = DILY[id], [h, , p] = d.slice(4), v = (x, m) => typeof x === 'function' ? x(m) : x; d[4] = m => PRO[m.id]?.[id]?.[0] ?? v(h, m); d[5] ??= 0; d[6] = m => PRO[m.id]?.[id]?.[1] ?? v(p, m); }
// pojistky v kabině (schéma zapojení 1, strany PDF 698 a 699): [číslo, co jistí, ampéry]
export const OBDOBI_POJISTEK = 'Skříňka je v levém boku palubní desky pod krytem. Hodnoty platí pro zvolený motor a vozy od května 1999 do října 2001. Od listopadu 2001 patří číslo 10 k signálu klíčku v zapalování (10 A) a číslo 37 k řízení motoru (benzin 20 A, nafta 5 A). Od května 2002 je číslo 17 vyhřívání trysek ostřikovačů (5 A) a číslo 40 jistí i světla Coming Home. Do dubna 1999 mělo číslo 10 u benzinu jen 10 A a číslo 32 u nafty 15 A. Do července 1998 měla čísla 20, 21 a 27 jen 10 A a číslo 14 mělo 15 A. Čísla, která v tabulce chybějí, jsou prázdná. Dej vždy stejnou hodnotu, jaká tam byla.';
export const POPIS_POJISTEK = m => [[1, 'elektrické sedadlo s pamětí, od srpna 2000', 10], [2, 'směrovky, xenonové světlomety', 10], [3, 'osvětlení', 5], [4, 'osvětlení značky', 5], [5, 'komfortní elektrika, spínač brzdového pedálu, tempomat', 7.5], [6, 'centrální zamykání', 5], [7, 'couvací světla, pomoc při parkování', 10], [8, 'telefon', 5], [9, 'ABS, ESP, pohon všech kol', 5], [10, 'řízení motoru', d(m) ? 5 : 15], [11, 'přístroje, automatická převodovka', 5], [12, 'zásuvka diagnostiky', 7.5], [13, 'brzdová světla', 10], [14, 'vnitřní osvětlení, zamykání', 10], [15, 'přístroje, automatická převodovka, snímač natočení volantu', 5], [16, 'spojka klimatizace', 10], [18, 'dálkové světlo vpravo', 10], [19, 'dálkové světlo vlevo', 10], [20, 'tlumené světlo vpravo, sklon světlometů', 15], [21, 'tlumené světlo vlevo', 15], [22, 'parkovací světla vpravo', 5], [23, 'parkovací světla vlevo', 5], [24, 'stěrače a ostřikovač', 20], [25, 'ventilátor topení, klimatizace', 25], [26, 'vyhřívání zadního skla', 25], [27, 'zadní stěrač', 15], [28, 'palivové čerpadlo' + (d(m) && !pd(m) ? ', jen pohon všech kol' : ''), 15], [29, 'řízení motoru', d(m) ? 10 : 15], [30, 'střešní okno', 20], [31, 'automatická převodovka (u pohonu všech kol 5 A)', 20], [32, d(m) ? 'řízení motoru' : 'vstřikovače', d(m) ? 30 : 10], [33, 'ostřikovače světlometů', 20], [34, 'řízení motoru', 10], [35, 'tažné zařízení, zásuvka v kufru', 30], [36, 'mlhová světla', 15], [37, 'signál klíčku v zapalování', 10], [38, 'osvětlení kufru, zamykání', 15], [39, 'výstražná světla', 15], [40, 'houkačka', 20], [41, 'zapalovač', 15], [42, 'rádio, telefon, navigace, multifunkční volant', 15], [43, 'řízení motoru', 10], [44, 'vyhřívání sedadel', 15]];
// hlavní pojistky na víku baterie (schéma zapojení 1, strany PDF 700 a 701; které z nich motor má, je na začátku schématu každého motoru): [označení, co jistí, ampéry]
export const OBDOBI_POJISTEK_MOTOR = 'Držák je na víku baterie, pojistky jsou vedle sebe v tomhle pořadí. Hodnoty platí pro zvolený motor. Číslo 3 mělo do září 1997 jen 30 A. Pojistka alternátoru se liší i podle výbavy (110 nebo 150 A), dej vždy stejnou, jaká tam byla. Než ji povolíš, odpoj minusový kabel baterie.';
export const POPIS_POJISTEK_MOTOR = m => [['1a', 'čerpadlo ABS', 30], ['2a', 'ventily ABS', 30], ['3a', 'ventilátor chladiče, první stupeň', 30], ...(m14(m) ? [] : [['1', d(m) ? 'přídavné vyhřívání chladicí kapaliny, jen některá auta' : 'čerpadlo sekundárního vzduchu' + (m.id === '20-85' ? ' (kód APK ho nemá)' : t18(m) ? ' (kód AGU ho nemá)' : ''), 50]]), ['2', d(m) ? 'řízení motoru a žhavicí svíčky' : 'řízení motoru', 50], ['3', 'ventilátor chladiče, druhý stupeň' + (m.id === '16-75' ? '' : ', jen s klimatizací'), 40], ['4', 'všechno v kabině', 110], ['5', 'alternátor', d(m) ? 150 : 110]];

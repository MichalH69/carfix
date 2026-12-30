// Katalog dílů motorového prostoru: název, popis, skupina, zdroj, co se při výběru schová, co se otevře, pohled kamery.
const PK = 'Pod kapotou', ZV = 'Zvenku', KAPOTA = ['bonnet'];
const voda = m => m.turbo && m.id !== '18-132', vzduch = m => m.id === '18-132';
const CELO = ['naraznik-predni', 'maska', 'pricnik-narazniku'], NAD = ['kryt-pod-sklem', 'sterace', 'tesneni-kapoty'], BAT = ['kryt-baterie', 'baterie', 'drzak-baterie', 'kabely'], VZADU = ['kryt-motoru', 'plnici-potrubi', 'hadice-sani', 'hadice', 'kabely'];
const zepredu = [[-1.75, 1.0, 1.1], [.28, .48, 0]], odMotoru = [[1.25, 1.35, .55], [.36, .47, 0], 32];
export const DILY = {
  // chlazení
  'chladic': ['Chladič', m => 'Ochlazuje chladicí kapalinu motoru. ' + (voda(m) ? 'Stojí jako poslední v řadě za kondenzátorem a chladičem okruhu mezichladiče.' : vzduch(m) ? 'Stojí za kondenzátorem a mezichladičem.' : 'Stojí hned za kondenzátorem.'), PK, 'v', [...CELO, 'kondenzator', 'chladic-mezichladice', 'mezichladic', 'houkacka', 'zamek-kapoty'], 0, zepredu],
  'chladic-mezichladice': ['Chladič okruhu mezichladiče', 'Má vlastní okruh kapaliny s elektrickým čerpadlem. Kapalina v něm ochlazuje stlačený vzduch z turba.', PK, 'v', [...CELO, 'kondenzator', 'houkacka', 'zamek-kapoty'], 0, zepredu],
  'mezichladic': ['Mezichladič', 'Ochlazuje stlačený vzduch z turba proudem vzduchu zepředu.', PK, 'v', [...CELO, 'kondenzator', 'houkacka', 'zamek-kapoty'], 0, zepredu],
  'kondenzator': ['Chladič klimatizace', 'Ochlazuje chladivo, vlevo na něm je vysoušeč. Náplň je 500 g chladiva R134a. Okruh je pod tlakem, nech ho na servisu.', PK, 'v', [...CELO, 'houkacka', 'zamek-kapoty'], 0, zepredu],
  'ventilator': ['Ventilátor chladiče', m => (/^(18|d20)/.test(m.id) ? 'Dva ventilátory ženou' : 'Žene') + ' vzduch přes chladiče. Může se roztočit i po vypnutí motoru. Rám držet za šrouby 5 Nm.', PK, 'v', ['motor', 'kryt-motoru', 'vzduchovy-filtr', 'sani', 'hadice', 'kabely'], KAPOTA, odMotoru],
  'ridici-ventilator': ['Řízení ventilátoru', 'Elektronika v motoru ventilátoru, otáčky řídí podle teploty.', PK, 'v', ['ventilator', 'motor', 'kryt-motoru', 'vzduchovy-filtr', 'sani', 'hadice'], KAPOTA, odMotoru],
  'chladici-kapalina': ['Nádobka chladicí kapaliny', 'Dolévá se G13, hladina má být za studena mezi ryskami. Za horka ji neotvírej, kapalina je pod tlakem.', PK, 'v', 0, KAPOTA, [[.05, 1.55, -1.05], [.75, .76, -.53], 30]],
  'topeni-pripojky': ['Přípojky topení', 'Dvě trubky, kterými teče horká kapalina od motoru do topení v kabině a zpátky.', PK, 'v', [...VZADU, 'motor', ...NAD], KAPOTA, [[.15, 1.15, .25], [1.07, .62, .01], 24]],
  // klimatizace
  'vedeni-klimatizace': ['Trubky klimatizace', 'Vedou chladivo mezi kompresorem, kondenzátorem a výparníkem v kabině. Dvě krytky zakrývají plnicí ventily. Okruh je pod tlakem, nerozpojuj ho.', PK, 'v', ['kryt-motoru', 'stena-vodniho-kanalu', ...NAD], KAPOTA, [[-.10, 1.75, -.55], [.74, .66, -.25], 34]],
  // čelo a karoserie
  'predni-stena': ['Přední stěna', 'Plastový rám, který drží chladiče, světlomety a zámek kapoty. Pro práci vpředu na motoru se dá na dvou dlouhých šroubech vysunout dopředu.', PK, 'v', ['naraznik-predni', 'maska'], 0, zepredu],
  'pricnik-narazniku': ['Výztuha předního nárazníku', 'Hliníkový nosník, při nárazu pohltí část energie. Na podélnících drží osmi šrouby, 55 Nm.', PK, 'v', ['naraznik-predni', 'maska'], 0, zepredu],
  'zamek-kapoty': ['Zámek kapoty', 'Drží zavřenou kapotu, lankem ho ovládá páčka u nohou řidiče. Šrouby mají 12 Nm.', PK, 'v', ['maska'], KAPOTA, [[-.62, 1.22, .42], [.24, .68, .05], 24]],
  'tesneni-kapoty': ['Těsnění kapoty', 'Pryžový lem u čelního skla a vpředu za příčkou. Brání výparům z motoru do sání topení.', PK, 'v', 0, KAPOTA, [[-.45, 1.75, 0], [.68, .84, 0], 44]],
  'skelet': ['Karoserie v motorovém prostoru', 'Podélníky, vnitřní blatníky, věže tlumičů a příčná stěna.', PK, 'v', ['kryt-pod-sklem', 'sterace'], KAPOTA, [[-.85, 1.95, 1.0], [.85, .60, 0], 40]],
  'stena-vodniho-kanalu': ['Přední stěna vodního kanálu', 'Plechový díl mezi věžemi tlumičů. Drží na dvou maticích, 8 Nm, a dá se vyndat, třeba kvůli stěračům.', PK, 'v', NAD, KAPOTA, [[-.15, 1.65, .35], [.96, .85, 0], 36]],
  'tlumeni': ['Odhlučnění příčné stěny', 'Tlumí hluk a teplo od motoru. Na stěně drží na kulatých svorkách.', PK, 'v', ['kryt-motoru', ...NAD, 'stena-vodniho-kanalu', 'motor', 'turbo', 'katalyzator', 'kryt-turba', ...VZADU], KAPOTA, [[-.10, 1.45, -.15], [1.03, .68, -.05], 34]],
  'kryt-pod-sklem': ['Kryt pod čelním sklem', 'Dva plastové díly, pod kterými je mechanismus stěračů a sání topení. Lem u skla se nesmí páčit nářadím, sklo by mohlo prasknout.', ZV, 'v', ['kapota', 'sterace'], 0, [[-.35, 2.1, .5], [1.08, .93, 0], 36]],
  'mrizka-sani': ['Mřížka sání topení', 'Tudy jde čerstvý vzduch do topení a přes kabinový filtr do kabiny.', PK, 'f', ['kapota', ...NAD, 'stena-vodniho-kanalu'], 0, [[.20, 1.75, -.30], [1.08, .86, -.30], 26]],
  'sterace-mechanismus': ['Motor a táhla stěračů', 'Motor otáčí přes táhla oběma hřídeli stěračů. Rám drží třemi šrouby 8 Nm, matice ramének mají 21 Nm.', PK, 'v', ['kapota', ...NAD, 'stena-vodniho-kanalu'], 0, [[.20, 1.80, .75], [1.08, .88, .38], 28]],
  // baterie a elektrika
  'baterie': ['Baterie', 'Dodává proud pro start a elektriku. Při odpojování jde vždy první minus, při připojení první plus. Svorky mají 6 Nm.', PK, 'v', ['kryt-baterie'], KAPOTA, [[-.10, 1.60, 1.0], [.79, .76, .37], 26]],
  'kryt-baterie': ['Obal baterie', 'Chrání baterii před teplem od motoru, nahoře se odklápí.', PK, 'v', 0, KAPOTA, [[-.10, 1.60, 1.0], [.79, .76, .37], 26]],
  'drzak-baterie': ['Držák baterie', 'Vana se třmenem, který drží patku baterie. Šroub třmenu má 15 Nm, šrouby držáku 9 Nm.', PK, 'v', ['kryt-baterie', 'baterie', 'vzduchovy-filtr', 'hadice-sani'], KAPOTA, [[-.10, 1.45, .95], [.78, .64, .37], 26]],
  'ridici-jednotka': ['Řídicí jednotka motoru', 'Počítač, který řídí motor. Je mezi baterií a pojistkovou skříňkou.', PK, 'v', ['kryt-baterie', 'baterie', 'drzak-baterie'], KAPOTA, [[-.05, 1.45, .10], [.74, .73, .49], 24]],
  'pojistky-motor': ['Pojistky a relé pod kapotou', 'Jistí hlavně motor, ABS, ventilátor, stěrače a houkačky.', PK, 'v', ['kryt-pojistek'], KAPOTA, [[.05, 1.60, .85], [.73, .76, .59], 20]],
  'kryt-pojistek': ['Kryt pojistek pod kapotou', 'Víko skříňky vedle baterie, drží na dvou západkách.', PK, 'v', 0, KAPOTA, [[.05, 1.60, .85], [.73, .78, .59], 20]],
  'pojistky-baterie': ['Hlavní pojistky', 'Šest šroubovaných pojistek na přední hraně skříňky jistí silné kabely od baterie. Před prací odpoj minus baterie.', PK, 'v', ['kryt-pojistek'], KAPOTA, [[.02, 1.35, .75], [.66, .76, .58], 16]],
  // brzdy
  'posilovac': ['Posilovač brzd', 'Díky podtlaku stačí na pedál menší síla. K pedálům drží maticemi 25 Nm.', PK, 'v', [...BAT, ...VZADU, 'motor', 'vzduchovy-filtr', 'ridici-jednotka', ...NAD], KAPOTA, [[.05, 1.25, .75], [1.03, .64, .23], 24]],
  'hlavni-valec': ['Hlavní brzdový válec', 'Tlačí brzdovou kapalinu ke kolům. Na posilovači drží dvěma maticemi 23 Nm, vždy novými.', PK, 'v', [...BAT, ...VZADU, 'vzduchovy-filtr', 'ridici-jednotka', ...NAD], KAPOTA, [[.15, 1.15, .85], [.92, .65, .23], 22]],
  'brzdova-kapalina': ['Nádobka brzdové kapaliny', 'Kapalina DOT 4 se mění poprvé po 3 letech, pak každé 2 roky.', PK, 'v', ['hadice-sani', 'kryt-pod-sklem'], KAPOTA, [[.15, 1.60, .10], [.92, .75, .22], 22]],
  'abs': ['Jednotka ABS a ESP', 'Brání zablokování kol a smyku. Je vpravo vzadu vedle věže tlumiče. Brzdové trubky mají 14 Nm.', PK, 'v', ['kryt-motoru', 'vedeni-klimatizace', ...VZADU, 'motor', 'turbo', 'kryt-turba', ...NAD], KAPOTA, [[.10, 1.35, .10], [1.01, .63, -.34], 22]],
  'brzdove-trubky': ['Brzdové trubky', 'Vedou brzdovou kapalinu od hlavního válce přes jednotku ABS ke kolům. Převlečné matice mají 14 Nm.', PK, 'f', [...BAT, ...VZADU, 'motor', 'turbo', 'kryt-turba', 'tlumeni', ...NAD], KAPOTA, [[-.10, 1.45, .10], [1.04, .62, -.05], 34]],
  // ostřikovače a houkačky
  'ostrikovace': ['Nádržka ostřikovačů', 'Nalévá se hrdlem s modrým víčkem vlevo vpředu. Sama nádržka je schovaná za nárazníkem v levém rohu, matice mají 8 Nm.', PK, 'v', ['naraznik-predni', 'maska', 'svetlomet-L', 'mlhovka-L', 'podbehy', 'kolo-predni-L', 'predni-stena'], KAPOTA, [[-.95, 1.05, 1.75], [.37, .45, .56], 28]],
  'houkacka': ['Houkačky', 'Dvě houkačky vedle zámku kapoty, před chladičem. Šrouby mají 16 Nm.', PK, 'v', ['naraznik-predni', 'maska'], 0, [[-1.15, .95, .45], [.22, .62, 0], 24]]
};

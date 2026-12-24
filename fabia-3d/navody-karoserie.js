// Návody: karoserie, dveře, interiér, světla a elektrika. Údaje z dílenské příručky Fabia (stav do 02/2004), postupy vlastními slovy.
// Význam polí popisuje navody.js.
const K = 'Karoserie a stěrače', D = 'Dveře a okna', I = 'Interiér a topení', S = 'Světla', L = 'Elektrika v kabině';
const LR = a => [a + '-L', a + '-R'];
const STOJAN = 'Auto zvedej jen na vyznačených místech a vždy ho podepři stojany.';
const minus = ['Zjisti si kód autorádia, vypni zapalování a odpoj minusový kabel baterie.', 'baterie'];
const plus = ['Připoj baterii a vyzkoušej, že vše funguje.', 'baterie'];
const LAK = 'Lak v okolí si oblep páskou, ať ho nepoškrábeš.';
const LISTA = 'Plastové díly páčidlem spíš povytahuj, než láme. Prasklé příchytky vyměň za nové.';
const AIR = 'Když má auto airbag v místě, kde pracuješ, na jeho díly a žluté konektory nesahej, patří do servisu.';
const b = (fakta, pozor, kroky) => () => ({ fakta, pozor, kroky });
const KA = 'Karoserie, montážní práce, ', EL = 'Elektrická zařízení, ', TO = 'Topení a klimatizace, ';

export const KAROSERIE = {
  naraznikP: { n: 'Přední nárazník', sk: K, tez: 2, dily: ['naraznik-predni'], dalsi: ['pricnik-narazniku'], src: KA + '63-1', build: b(
    [['Šrouby v podbězích', '1,5 Nm'], ['Ostatní šrouby', '5 Nm'], ['Výztuha nárazníku', '30 Nm']], LAK + ' Nárazník je velký, ve dvou jde sundat bez škrábnutí.',
    [['Otevři kapotu.', 'kapota'], ['Když má auto mlhovky nebo ostřikovače světlometů, sundej je a odpoj.', 'naraznik-predni'], ['Vyndej příchytky nahoře a vyšroubuj šrouby nahoře, dole a v podbězích.', 'naraznik-predni'], ['Vysuň oba rohy z vodicích lišt u blatníků a nárazník stáhni dopředu.', 'naraznik-predni'], ['Výztuhu pod ním drží šrouby na 30 Nm.', 'pricnik-narazniku'], ['Zpátky nejdřív zasuň rohy do lišt, srovnej spáry a pak teprve utahuj šrouby.', 'naraznik-predni']]) },

  naraznikZ: { n: 'Zadní nárazník', sk: K, tez: 2, dily: ['naraznik-zadni'], dalsi: [], src: KA + '63-2', build: b(
    [['Šrouby v podbězích', '1,5 Nm'], ['Ostatní šrouby', '5 Nm'], ['Výztuha nárazníku', '30 Nm']], LAK,
    [['Sundej obě zadní světla.', 'zadni-svetlo-L'], ['Vyšroubuj šrouby pod světly, zespodu a v podbězích.', 'naraznik-zadni'], ['Vycvakni rohy z úchytů a střed z připevňovací lišty.', 'naraznik-zadni'], ['Stáhni nárazník dozadu, lapače nečistot jdou dolů s ním.', 'naraznik-zadni'], ['Zpátky nejdřív zacvakni lištu a rohy, srovnej spáry a utáhni šrouby.', 'naraznik-zadni'], ['Vrať světla.', 'zadni-svetlo-L']]) },

  blatnik: { n: 'Přední blatník', sk: K, tez: 2, dily: [], dalsi: ['karoserie', 'podbehy'], src: KA + '50-2', build: b(
    [['Šrouby blatníku', '8 Nm']], LAK + ' ' + STOJAN,
    [['Sundej přední nárazník.', 'naraznik-predni'], ['Sundej kolo a vložku podběhu.', 'podbehy'], ['Vyndej boční směrovku.', 'smerovka-L'], ['Vyšroubuj šrouby podél kapoty, u předního sloupku a u prahu a blatník sundej.', 'karoserie'], ['Pod šrouby u předního sloupku a u podběhu dej zinkové podložky, chrání před rzí.', 'karoserie'], ['Nasaď blatník, srovnej spáry ke kapotě a dveřím a utáhni ho na 8 Nm.', 'karoserie']]) },

  podbehy: { n: 'Plastové podběhy', sk: K, tez: 1, dily: ['podbehy'], dalsi: [], src: KA + '66-1', build: b(
    [['Šrouby kol', '120 Nm']], STOJAN, [['Povol šrouby kola, zvedni auto, podepři ho a kolo sundej.', 'kolo-predni-L'], ['Vyšroubuj šrouby po obvodu vložky.', 'podbehy'], ['Vložku stlač k sobě a vytáhni ji z podběhu.', 'podbehy'], ['U dieselu může být za vložkou odhlučnění, vrať ho na místo.', 'podbehy'], ['Vlož vložku, zašroubuj ji a kolo utáhni do kříže na 120 Nm.', 'kolo-predni-L']]) },

  kapota: { n: 'Kapota a její seřízení', sk: K, tez: 2, dily: ['kapota'], dalsi: ['vzpera-kapoty', 'zamek-kapoty'], src: KA + '55-1', build: b(
    [['Šrouby závěsů', '22 Nm'], ['Výška', 'gumové dorazy vpředu']], 'Kapotu sundávejte ve dvou. ' + LAK,
    [['Otevři kapotu a podepři ji.', 'vzpera-kapoty'], ['Obkresli si polohu závěsů, ušetříš si seřizování.', 'kapota'], ['Druhý člověk kapotu drží, ty vyšroubuj šrouby závěsů. Kapotu odložte na měkké.', 'kapota'], ['Nasaď ji podle značek a šrouby lehce přitáhni.', 'kapota'], ['Zavři ji a zkontroluj spáry. Do stran a dopředu ji posuneš v oválných otvorech závěsů.', 'kapota'], ['Výšku srovnej s blatníky otáčením gumových dorazů.', 'predni-stena'], ['Utáhni šrouby na 22 Nm a natři je i závěsy ochranou proti rzi.', 'kapota']]) },

  maska: { n: 'Maska chladiče', sk: K, tez: 1, dily: ['maska'], dalsi: [], src: KA + '55-1', build: b(
    [['Šrouby', '3 Nm'], ['Nýty krycího plechu', '4 × 10 mm']], 'Úchyty lišty a mřížky se snadno ulomí, uvolňuj je po jednom.',
    [['Otevři kapotu.', 'kapota'], ['Zevnitř kapoty vyšroubuj šrouby masky.', 'maska'], ['Odpoj táhlo, kterým se kapota odjišťuje.', 'maska'], ['Masku sundej dopředu.', 'maska'], ['Chceš-li vyměnit jen mřížku nebo lištu: odvrtej nýty plechu na zadní straně a šroubovákem uvolni úchyty.', 'maska'], ['Vrať masku, zkontroluj, že lícuje s kapotou, a vyzkoušej otvírání.', 'maska']]) },

  zamekKapoty: { n: 'Přední stěna se zámkem kapoty', sk: K, tez: 3, dily: ['predni-stena'], dalsi: ['zamek-kapoty', 'pricnik-narazniku', 'paka-kapoty'], src: KA + '50-1', build: b(
    [['Přední stěna', '30 Nm'], ['Výztuha nárazníku', '35 Nm'], ['Podélníky', '50 Nm'], ['Chladič', '5 Nm']], 'Kondenzátor klimatizace nenech viset za trubky a okruh neotvírej.',
    [['Vyvěs lanko otvírání u zámku kapoty.', 'zamek-kapoty'], ['Odpoj konektory světlometů a sundej přední nárazník.', 'naraznik-predni'], ['Odšroubuj výztuhu nárazníku.', 'pricnik-narazniku'], ['Odšroubuj chladič i kondenzátor od stěny a podvaž je k autu.', 'chladic'], ['Vyšroubuj šrouby a stěnu stáhni dopředu.', 'predni-stena'], ['Zpátky ji vystřeď mezi blatníky a na podélníky, pak utahuj.', 'predni-stena'], ['Vyzkoušej zámek při otevřené kapotě šroubovákem, teprve potom ji zavři. Světlomety nech seřídit.', 'zamek-kapoty']]) },

  vikoKufru: { n: 'Vzpěry a zámek kufru', sk: K, tez: 2, dily: ['kufr'], dalsi: [], src: KA + '55-2', build: b(
    [['Kulový čep vzpěry', '15 Nm'], ['Zámek a oko zámku', '22 Nm'], ['Madlo', '10 Nm']], 'Víko kufru během práce musí někdo držet nebo ho pevně podepři, bez vzpěr spadne. Starou vzpěru neřež, je v ní plyn pod tlakem.',
    [['Otevři kufr a víko podepři.', 'kufr'], ['Vzpěra: šroubovákem nadzvedni pojistku na kulovém čepu a vzpěru stáhni. Pojistku nevytahuj celou, když vzpěru vracíš.', 'kufr'], ['Novou vzpěru natlač na oba čepy, až zaskočí.', 'kufr'], ['Zámek: sundej výplň víka, odpoj konektor a vyšroubuj šrouby zámku.', 'kufr'], ['Nový zámek utáhni na 22 Nm.', 'kufr'], ['Když víko nedoléhá nebo jde ztuha, posuň oko zámku v oválných otvorech.', 'kufr']]) },

  dvirkaNadrze: { n: 'Dvířka nádrže', sk: K, tez: 1, dily: ['dvirka-paliva'], dalsi: ['plnici-hrdlo'], src: KA + '55-3', build: b(
    [['Šroub', '1,5 Nm']], 'Nekuř a větrej. Otevřené hrdlo zakryj, ať do něj nic nespadne.',
    [['Nejdou otevřít? Zatáhni kleštěmi za lanko ovládání za pravou výplní kufru.', 'dvirka-paliva'], ['Otevři dvířka a vyšroubuj víčko nádrže.', 'dvirka-paliva'], ['Vytáhni lanko z držáku a vyšroubuj šroub.', 'dvirka-paliva'], ['Stáhni gumu z hrdla a dvířka i s gumou vyndej.', 'plnici-hrdlo'], ['Nová nasaď do karoserie, gumu přetáhni přes hrdlo, zašroubuj a vyzkoušej odjištění.', 'dvirka-paliva']]) },

  stirace: { n: 'Přední stěrače', sk: K, tez: 1, dily: ['sterace'], dalsi: [], src: EL + '92-2', build: b(
    [['Matice ramen', '20 Nm'], ['Šrouby celého pohonu', '5 Nm'], ['Klika na motorku', '20 Nm']], 'Neskládej rameno naprázdno na sklo, může ho rozbít. Podlož ho hadrem.',
    [['Gumička nebo lišta: odklop rameno, lištu vycvakni a nasaď novou.', 'sterace'], ['Rameno: zapni a vypni stěrače, ať dojedou do klidové polohy.', 'sterace'], ['Vypáč krytku a matici povol, ale nech ji na závitu.', 'sterace'], ['Kývej ramenem, dokud se neuvolní, pak matici vyšroubuj a rameno sundej.', 'sterace'], ['Nasaď ho tak, aby lišta ležela na značce na skle (nejvýš 5 mm vedle), a utáhni na 20 Nm.', 'sterace'], ['Motorek: sundej ramena a kryt pod sklem, odpoj konektor, vyšroubuj dva šrouby a pohon vyndej i s táhly.', 'kryt-pod-sklem'], ['Nový motorek před montáží zapoj a nech doběhnout do klidové polohy. Klika pak musí stát rovnoběžně s táhlem.', 'sterace']]) },

  stiracZ: { n: 'Zadní stěrač a jeho motorek', sk: K, tez: 2, dily: ['zadni-sterac'], dalsi: ['zadni-sklo'], src: EL + '92-3', build: b(
    [['Matice ramene', '12 Nm'], ['Matice motorku', '7 až 8 Nm'], ['Matice na hřídeli', '15 Nm']], 'Rameno nesundávej páčením o sklo.',
    [['Odklop krytku a povol matici ramene.', 'zadni-sterac'], ['Zvedni rameno, kýváním ho uvolni a sundej.', 'zadni-sterac'], ['Tryska: vytáhni ji kleštěmi z osy stěrače. Novou nasuň na doraz otvorem nahoru.', 'zadni-sterac'], ['Motorek: sundej spodní výplň víka kufru.', 'kufr'], ['Odpoj konektor a hadičku, vyšroubuj matice a motorek vyndej.', 'zadni-sterac'], ['Zkontroluj, že těsnění ve víku sedí, a vše vrať.', 'zadni-sterac'], ['Rameno nasaď rovnoběžně s nejspodnějším drátkem vyhřívání.', 'zadni-sklo']]) },

  krytPodSklem: { n: 'Kryt pod čelním sklem', sk: K, tez: 2, dily: ['kryt-pod-sklem'], dalsi: [], src: KA + '66-3', build: b(
    [['Zátky', 'vždy nové']], LAK + ' Kryt je tenký a stářím křehne, pracuj v teple.',
    [['Sundej ramena stěračů.', 'sterace'], ['Povytáhni zátky, okolí oblep páskou a zátky odštípni kleštěmi.', 'kryt-pod-sklem'], ['Vycvakni kryt z lišty na spodním okraji skla. Dej pozor na těsnění.', 'kryt-pod-sklem'], ['Odpoj hadičky ostřikovačů, případně konektor vyhřívání.', 'trysky-ostrikovacu'], ['Vyčisti prostor pod krytem a hlavně odtoky vody, ucpané pouští vodu do kabiny.', 'kryt-pod-sklem'], ['Zacvakni kryt po celé délce skla a dej nové zátky.', 'kryt-pod-sklem']]) },

  ostrikovace: { n: 'Ostřikovače: nádržka, čerpadlo, trysky', sk: K, tez: 2, dily: ['ostrikovace', 'trysky-ostrikovacu'], dalsi: [], src: EL + '92-1', build: b(
    [['Přední trysky', 'nejdou seřídit, vadná se mění'], ['Zadní tryska', 'seřídí se jehlou']], 'Když se nevyjímá jen tryska, nádržku nejdřív vyprázdni.',
    [['Nestříká? Zkontroluj kapalinu a pojistku.', 'pojistky'], ['Zapni ostřikovač a poslouchej čerpadlo. Když běží a nestříká, je ucpaná tryska nebo spadlá hadička.', 'ostrikovace'], ['Tryska: sundej kryt pod sklem, stáhni hadičku a trysku vytlač nahoru.', 'trysky-ostrikovacu'], ['Nádržka a čerpadlo: sundej přední nárazník.', 'naraznik-predni'], ['Odpoj konektor a hadičky čerpadla.', 'ostrikovace'], ['Vyšroubuj obě matice a nádržku vyndej dopředu.', 'ostrikovace'], ['Vrať ji, naplň a vyzkoušej. V zimě patří dovnitř nemrznoucí směs.', 'ostrikovace']]) },

  houkacka: { n: 'Houkačka', sk: K, tez: 1, dily: ['houkacka'], dalsi: [], src: EL + '96-4', build: b(
    [], 'Se zapnutým zapalováním u houkačky nepracuj, zblízka může poškodit sluch.',
    [minus, ['Vypáč oba kryty vlevo v předním nárazníku.', 'naraznik-predni'], ['Vyšroubuj obě matice a houkačku vyndej dopředu.', 'houkacka'], ['Odpoj konektor, připoj novou houkačku a vrať ji.', 'houkacka'], ['Vrať kryty.', 'naraznik-predni'], plus]) },

  antena: { n: 'Střešní anténa', sk: K, tez: 2, dily: ['antena'], dalsi: [], src: EL + '91-1', build: b(
    [['Matice', '3 Nm'], ['Zesilovač', 'je v patici antény']], 'Strop se snadno zlomí, spouštěj ho jen tak, aby ses dostal k matici.',
    [['Prut antény se do modelového roku 2002 dá vyšroubovat samostatně. Od roku 2003 je sklopný a mění se s paticí.', 'antena'], ['Patice: uvolni madla a obložení vzadu a spusť zadní část stropu.', 'madla'], ['Odpoj kabel antény.', 'antena'], ['Vyšroubuj matici a patici sundej ze střechy.', 'antena'], ['Očisti střechu, nasaď novou s těsněním a utáhni na 3 Nm. Zkontroluj, že dovnitř neteče.', 'antena']]) },

  zrcatko: { n: 'Vnější zrcátko a jeho sklo', sk: D, tez: 1, dily: LR('zrcatko'), dalsi: [], src: KA + '66-2', build: b(
    [['Šrouby zrcátka', '10 Nm']], 'Na sklo si vezmi rukavice a brýle. Při nasazování tlač jen doprostřed skla.',
    [['Sklo: odtlač ho plochou lištou nejdřív dole, potom nahoře.', 'zrcatko-L'], ['Odpoj vodiče vyhřívání, pokud je má.', 'zrcatko-L'], ['Nové sklo přilož a zatlač na střed, až zacvakne.', 'zrcatko-L'], ['Celé zrcátko: zevnitř sundej trojúhelníkový kryt. U reproduktoru v krytu odpoj konektor.', 'vypln-predni-L'], ['Odpoj konektor zrcátka, u ručního uvolni ovládání.', 'zrcatko-L'], ['Zrcátko drž, vyšroubuj šrouby a sundej ho.', 'zrcatko-L'], ['Nové nasaď s těsněním a utáhni na 10 Nm.', 'zrcatko-L']]) },

  vyplnP: { n: 'Výplň předních dveří', sk: D, tez: 1, dily: LR('vypln-predni'), dalsi: LR('dvere-predni'), src: KA + '70-2', build: b(
    [['Šrouby', '4 Nm']], LISTA,
    [minus, ['Zespodu odjisti kryt madla a posunutím nahoru ho sundej. U elektrických oken odpoj konektor spínačů.', 'vypln-predni-L'], ['Ruční okna: vytáhni pojistný kroužek a stáhni kliku.', 'vypln-predni-L'], ['Vypáč krytku a vyšroubuj všechny šrouby.', 'vypln-predni-L'], ['Odcvakni výplň na bocích z příchytek a zvedni ji.', 'vypln-predni-L'], ['Odpoj táhlo vnitřní kliky a konektor světla.', 'vypln-predni-L'], ['Zpátky nejdřív táhlo a konektory, pak zacvakni příchytky a šrouby utáhni na 4 Nm.', 'vypln-predni-L'], plus]) },

  vyplnZ: { n: 'Výplň zadních dveří', sk: D, tez: 1, dily: LR('vypln-zadni'), dalsi: LR('dvere-zadni'), src: KA + '70-2', build: b(
    [['Šrouby', '4 Nm']], LISTA,
    [minus, ['Zespodu odjisti kryt madla a sundej ho nahoru.', 'vypln-zadni-L'], ['Ruční okna: vytáhni pojistný kroužek a stáhni kliku.', 'vypln-zadni-L'], ['Vypáč krytku a vyšroubuj šrouby.', 'vypln-zadni-L'], ['Odcvakni výplň na bocích, odpoj táhlo kliky a konektory.', 'vypln-zadni-L'], ['Vrať vše opačně, šrouby utáhni na 4 Nm.', 'vypln-zadni-L'], plus]) },

  okno: { n: 'Motorek okna a stahování', sk: D, tez: 2, dily: [], dalsi: [...LR('dvere-predni'), ...LR('vypln-predni'), ...LR('dvere-zadni'), ...LR('vypln-zadni')], src: KA + '57-1 a 58-1', build: b(
    [['Šrouby motorku', '3 Nm'], ['Nosný plech', '8 Nm'], ['Sklo v předních dveřích', '10 Nm']], 'Než vyšroubuješ motorek, zajisti sklo páskou k rámu, jinak spadne. Hrany plechu ve dveřích jsou ostré, vezmi si rukavice.',
    [['Okno se jen nedovírá samo? Stačí ho naučit polohu, viz poslední krok.', 'dvere-predni-L'], ['Sundej výplň dveří.', 'vypln-predni-L'], ['Odpoj konektor, vyšroubuj šrouby motorku a vyměň ho. Utáhni ho na 3 Nm.', 'dvere-predni-L'], ['Mechanismus nebo sklo: spusť sklo tak, aby byly jeho šrouby vidět v otvorech, povol je, sklo vytáhni nahoru a zajisti páskou.', 'dvere-predni-L'], ['Uvolni kabely, vyšroubuj nosný plech a vyndej ho i se zámkem.', 'dvere-predni-L'], ['Zpátky dej všechny šrouby plechu, utáhni nejdřív dva označené a pak ostatní na 8 Nm. Sklo zatlač do vedení a utáhni na 10 Nm.', 'dvere-predni-L'], ['Naučení polohy: vypni a zapni zapalování, vytáhni okno až nahoru a spínač drž ještě asi 3 sekundy.', 'vypln-predni-L']]) },

  klika: { n: 'Klika a zámek dveří', sk: D, tez: 2, dily: [], dalsi: [...LR('dvere-predni'), ...LR('dvere-zadni')], src: KA + '57-1 a 58-1', build: b(
    [['Šrouby zámku', '20 Nm'], ['Třmen kliky', '5 Nm']], 'Šroub vložky povol jen asi o 3 otáčky. Když ho vyšroubuješ víc, pojistka spadne do dveří. Dveře nezavírej, dokud kliku nevyzkoušíš.',
    [['Otevři dveře a u boku kliky vypáč krytku.', 'dvere-predni-L'], ['Zatáhni za kliku a drž ji. Povol šroub asi o 3 otáčky a vytáhni vložku zámku rovně ven. U starších aut (do září 2000) nejdřív vyndej i pojistný šroub.', 'dvere-predni-L'], ['Uvolni svorku lanka z kliky a kliku vysuň.', 'dvere-predni-L'], ['Zámek: sundej výplň a nosný plech se zámkem, pak vyšroubuj zámek.', 'vypln-predni-L'], ['Nasaď kliku, zacvakni svorku a vrať vložku. Na napnutí pružiny zámku se používá přípravek T10118.', 'dvere-predni-L'], ['Při otevřených dveřích zacvakni západku šroubovákem a vyzkoušej kliku zvenku i zevnitř. Teprve potom dveře zavři.', 'dvere-predni-L']]) },

  dvereSeriz: { n: 'Sundání a seřízení dveří', sk: D, tez: 2, dily: [...LR('dvere-predni'), ...LR('dvere-zadni')], dalsi: [], src: KA + '57-1 a 58-1', build: b(
    [['Matice závěsů', '30 Nm'], ['Omezovač dveří', '30 Nm'], ['Závěsy na sloupku', '72 Nm'], ['Oko zámku', '20 Nm']], 'Dveře jsou těžké, sundávejte je ve dvou.',
    [['Stáhni gumovou průchodku ze sloupku a odpoj konektor.', 'dvere-predni-L'], ['Vyšroubuj šroub omezovače dveří.', 'dvere-predni-L'], ['Vyšroubuj matice obou závěsů a dveře zvedni nahoru ze závěsů.', 'dvere-predni-L'], ['Seřízení: povol závěsy jen tak, aby šly dveře posunout.', 'dvere-predni-L'], ['Srovnej je tak, aby byla spára po celém obvodu stejná, a šrouby utáhni.', 'dvere-predni-L'], ['Dveře nikdy neohýbej nahoru, za chvíli zase klesnou.', 'dvere-predni-L']]) },

  zarovkyZ: { n: 'Zadní světla a jejich žárovky', sk: S, tez: 1, dily: LR('zadni-svetlo'), dalsi: [], src: EL + '94-3', build: b(
    [['Brzdové', '21 W'], ['Směrové', '21 W'], ['Couvací', '21 W'], ['Koncové s mlhovkou', '21/4 W'], ['Matice světla', '3 Nm']], 'Než žárovku vyměníš, vypni světla. Zadní mlhovka je jen vlevo.',
    [['Otevři kufr a odklop boční výplň.', 'vylozeni-kufru'], ['Stlač pojistky a vyndej držák žárovek.', 'zadni-svetlo-L'], ['Žárovku lehce zatlač, otoč a vytáhni. Dej stejný typ.', 'zadni-svetlo-L'], ['Celé světlo: odpoj konektor, vyšroubuj matice a vyndej ho dozadu.', 'zadni-svetlo-L'], ['Zkontroluj těsnění, srovnej spáry a matice utáhni na 3 Nm.', 'zadni-svetlo-L'], ['Vyzkoušej všechna světla, na brzdová si někoho pozvi.', 'zadni-svetlo-L']]) },

  svetlomet: { n: 'Výměna světlometu', sk: S, tez: 2, dily: [], dalsi: LR('svetlomet'), src: EL + '94-1', build: b(
    [['Dva šrouby', '3,5 Nm'], ['Dva hlavní šrouby', '5 Nm']], 'Po výměně nech světla seřídit, jinak oslňuješ protijedoucí. Ulomené patky jdou opravit náhradní sadou.',
    [['Sundej přední nárazník.', 'naraznik-predni'], minus, ['Vyšroubuj oba menší šrouby a odpoj konektor.', 'svetlomet-L'], ['Vyšroubuj oba hlavní šrouby a světlomet vyndej dopředu.', 'svetlomet-L'], ['Nový nasaď a srovnej ho plastovými prvky s kapotou a nárazníkem.', 'svetlomet-L'], ['Utáhni šrouby, připoj konektor a vyzkoušej světla.', 'svetlomet-L'], ['Hrubé seřízení: kolečka na zadní straně světlometu. Přesně ho nastaví v servisu nebo na STK.', 'svetlomet-L']]) },

  smerovka: { n: 'Boční směrovka', sk: S, tez: 1, dily: LR('smerovka'), dalsi: [], src: EL + '94-2', build: b(
    [['Šrouby krytu podběhu', '1,5 Nm']], LAK, [['Povol dva šrouby vložky podběhu a dostaň se rukou za blatník.', 'podbehy'], ['Směrovku vytlač zevnitř ven. Západka je na straně blíž k přídi.', 'smerovka-L'], ['Sundej krytku z gumové objímky a vytáhni žárovku.', 'smerovka-L'], ['Vlož novou, krytku nasaď tak, aby zapadly výstupky.', 'smerovka-L'], ['Zasuň směrovku do blatníku, až zacvakne, a vrať šrouby podběhu.', 'smerovka-L']]) },

  spz: { n: 'Osvětlení značky', sk: S, tez: 1, dily: [], dalsi: ['kufr'], src: EL + '94-4', build: b(
    [['Žárovka', '12 V, 5 W'], ['Šrouby', '1 Nm']], 'Sklíčko drží malé šrouby, utahuj je jen zlehka.',
    [['Vypni světla.'], ['Vyšroubuj dva křížové šrouby u sklíčka nad značkou.', 'kufr'], ['Sundej svítilnu a žárovku vytáhni z objímky.', 'kufr'], ['Vlož novou, vrať svítilnu a šrouby lehce utáhni.', 'kufr'], ['Zapni světla a zkontroluj obě strany.', 'kufr']]) },

  tretiBrzdove: { n: 'Třetí brzdové světlo', sk: S, tez: 1, dily: ['treti-brzdove-svetlo'], dalsi: [], src: EL + '94-5', build: b(
    [['Šrouby', '1,5 Nm'], ['Zdroj světla', 'diody, mění se celé']], LISTA, [['Otevři kufr a sundej střední horní výplň víka tahem.', 'kufr'], ['Odpoj konektor.', 'treti-brzdove-svetlo'], ['Vyšroubuj šrouby a světlo vyndej.', 'treti-brzdove-svetlo'], ['Nové utáhni na 1,5 Nm, připoj konektor a vyzkoušej brzdu.', 'treti-brzdove-svetlo'], ['Zacvakni výplň.', 'kufr']]) },

  vnitrniSvetlo: { n: 'Vnitřní osvětlení', sk: S, tez: 1, dily: ['vnitrni-svetlo'], dalsi: [], src: EL + '96-2', build: b(
    [['Hlavní světlo', 'sufitka 10 W'], ['Čtecí světlo', '5 W bez patice'], ['Schránka, dveře a kufr', '5 W'], ['Šrouby světla', '1,5 Nm']], 'Žárovka může být horká. Páč jen plochým šroubovákem přes hadr.',
    [['Vpředu opatrně vytáhni průhledný kryt dolů.', 'vnitrni-svetlo'], ['Vyměň žárovku, celé světlo kvůli tomu sundávat nemusíš.', 'vnitrni-svetlo'], ['Celé světlo: vyšroubuj dva křížové šrouby, stáhni ho dolů a odpoj konektor.', 'vnitrni-svetlo'], ['Kryt nasaď nejdřív západkami a pak ho zatlač, až zacvakne.', 'vnitrni-svetlo'], ['Světlo v odkládací schránce, dveřích a kufru: vypáč krytku, vyměň žárovku a zacvakni zpět.', 'odkladaci-schranka']]) },

  pojistky: { n: 'Pojistky a pojistková skříňka', sk: L, tez: 1, dily: [], dalsi: ['pojistky', 'viko-pojistek'], src: EL + '97-1', build: b(
    [['Šrouby skříňky', '2 Nm']], 'Pojistku nahraď jen stejnou hodnotou. Když shoří znovu, je někde zkrat a silnější pojistka by mohla zapálit kabely.',
    [['Vypni zapalování a otevři dveře řidiče.', 'dvere-predni-L'], ['Sundej kryt na levém boku palubní desky.', 'viko-pojistek'], ['Najdi pojistku podle seznamu u dílu Pojistková skříňka a vytáhni ji kleštičkami.', 'pojistky'], ['Přepálená má přerušený drátek. Dej novou se stejným číslem a barvou.', 'pojistky'], ['Celá skříňka: odpoj baterii, sundej odkládací prostor u řidiče a vyšroubuj dva šrouby.', 'pojistky']]) },

  radio: { n: 'Autorádio', sk: L, tez: 1, dily: ['radio'], dalsi: [], src: EL + '91-1', build: b(
    [['Vytahováky', 'T30005']], 'Bez kódu nemusí rádio po odpojení baterie hrát, zjisti si ho předem.',
    [minus, ['Do otvorů v čele rádia zasuň vytahováky, až zaskočí.', 'radio'], ['Táhni za ně rovně k sobě, netlač do stran.', 'radio'], ['Odpoj anténu a konektory.', 'radio'], ['Vytahováky uvolníš stisknutím jazýčků na bocích rádia.', 'radio'], ['Zapoj nové rádio a zasuň ho do rámečku, až zaskočí.', 'radio'], ['Připoj baterii a zadej kód.', 'baterie']]) },

  repro: { n: 'Reproduktory', sk: L, tez: 2, dily: [], dalsi: ['radio', ...LR('vypln-predni')], src: EL + '91-1', build: b(
    [['Odpor', '4 ohmy']], 'Reproduktory v předních dveřích drží nýty. Při vrtání chraň kabely a piliny vysaj.',
    [['Výškový vpředu: sundej kryt vnějšího zrcátka zevnitř, reproduktor je v něm.', 'vypln-predni-L'], ['Hlubokotónový vpředu: sundej výplň dveří a odpoj konektor.', 'vypln-predni-L'], ['Odvrtej čtyři nýty a reproduktor vyndej. Nový přinýtuj.', 'dvere-predni-L'], ['Výškový vzadu je vedle madla zadních dveří, vycvakne se z výplně.', 'vypln-zadni-L'], ['Hlubokotónový vzadu: v kufru odklop boční výplň, odpoj konektor a vyšroubuj šrouby.', 'vylozeni-kufru']]) },

  pristroje: { n: 'Přístrojový panel', sk: L, tez: 2, dily: ['pristroje'], dalsi: [], src: EL + '90-1', build: b(
    [['Šrouby', '1,4 Nm']], 'Panel nerozebírej. Nový se musí v servisu nakódovat, je v něm imobilizér, bez toho auto nenastartuje.',
    [minus, ['Vysuň volant co nejvíc k sobě a dolů a zajisti ho. Sundávat ho nemusíš.', 'volant'], ['Odcvakni kryt pod přístroji a odlož ho.', 'pristroje'], ['Vyšroubuj oba šrouby.', 'pristroje'], ['Panel povytáhni, odpoj oba konektory a vyndej ho.', 'pristroje'], ['Vrať vše opačně.', 'pristroje'], plus]) },

  spinace: { n: 'Spínače na palubní desce', sk: L, tez: 1, dily: ['spinac-svetel', 'spinace-stred'], dalsi: [], src: EL + '96-3', build: b(
    [], 'Pod nástroj dej kousek látky, ať nepoškrábeš desku. Vypni zapalování.',
    [['Spínač světel: zatlač ho dovnitř, pootoč doprava a v té poloze ho vytáhni.', 'spinac-svetel'], ['Odpoj konektor. Nový zatlač, až slyšitelně zaskočí.', 'spinac-svetel'], ['Kolečko sklonu světel: sundej spínač světel, kolečko uvolni z úchytu a vytlač dozadu. Je v jednom kuse s regulací jasu přístrojů.', 'spinac-svetel'], ['Spínače uprostřed: z levé strany je vypáč malým šroubovákem a odpoj.', 'spinace-stred'], ['Výstražná světla: vycvakni střední větrací mřížky, spínač je v nich.', 'spinace-stred'], ['Spínač zrcátek a oken: vypáč kryt v madle dveří a odpoj konektor. Okenní spínače drží šroubky.', 'vypln-predni-L']]) },

  zamekRizeni: { n: 'Vložka spínací skříňky', sk: L, tez: 2, dily: ['sloupek-rizeni'], dalsi: [], src: EL + '94-6', build: b(
    [['Drát', 'průměr asi 1,5 mm']], 'Sloupek má uvnitř díly airbagu, volant a páčky nech být. S novou vložkou musí servis přizpůsobit imobilizér, jinak auto nenastartuje.',
    [minus, ['Posuň volant dolů a sundej horní a spodní kryt sloupku.', 'sloupek-rizeni'], ['Odpoj konektor čtecí cívky u zámku.', 'sloupek-rizeni'], ['Zasuň klíček a otoč ho do polohy zapnuto. Vedle klíčku se objeví malý otvor.', 'sloupek-rizeni'], ['Zasuň do otvoru drát až na doraz a vložku vytáhni i s klíčkem.', 'sloupek-rizeni'], ['Novou vlož s klíčkem v poloze zapnuto a zasuň ji úplně.', 'sloupek-rizeni'], ['Připoj konektor a vrať kryty.', 'sloupek-rizeni'], plus]) },

  jednotka: { n: 'Centrální řídicí jednotka', sk: L, tez: 2, dily: [], dalsi: ['pojistky', 'palubni-deska'], src: EL + '97-2', build: b(
    [['Kde je', 'nad odkládacím prostorem u řidiče']], 'Nová jednotka se musí v servisu nakódovat. Kontaktů se nedotýkej.',
    [minus, ['Sundej odkládací prostor na straně řidiče.', 'palubni-deska'], ['Odpoj všechny konektory jednotky.', 'pojistky'], ['Zatlač úchyt nahoru a jednotku vytáhni dolů.', 'pojistky'], ['Vrať vše opačně a připoj baterii.', 'baterie']]) },

  kabinaTopeni: { n: 'Ventilátor topení a jeho odpor', sk: I, tez: 2, dily: ['topeni'], dalsi: [], src: TO + '80-2', build: b(
    [['Šroub ventilátoru', '1 Nm']], AIR, [['Topení fouká jen na nejvyšší stupeň? Vadný bývá předřadný odpor. Nefouká vůbec? Zkontroluj pojistku a ventilátor.', 'pojistky'], minus, ['Sundej odkládací schránku spolujezdce.', 'odkladaci-schranka'], ['Odpor: odpoj konektor, otoč odporem o 45° doleva a vyndej ho.', 'topeni'], ['Ventilátor: odpoj konektory, uvolni kabely, vyšroubuj šroub a vyndej ho i s držákem.', 'topeni'], ['Zatlač západky a motorek vytáhni z držáku.', 'topeni'], ['Nový kup podle čísla na starém. Než vrátíš schránku, vyzkoušej všechny stupně.', 'ovladani-topeni']]) },

  ovladaniTopeni: { n: 'Ovládání topení a jeho lanka', sk: I, tez: 2, dily: ['ovladani-topeni'], dalsi: [], src: TO + '80-2, ' + KA + '70-1', build: b(
    [['Šrouby ovládání', '1 Nm']], LISTA,
    [minus, ['Vytáhni autorádio.', 'radio'], ['Odcvakni kryt ovládání topení.', 'ovladani-topeni'], ['Vyšroubuj šrouby a ovládání povytáhni.', 'ovladani-topeni'], ['Odpoj konektor. Lanka uvolníš zatlačením na plastovou koncovku.', 'ovladani-topeni'], ['Lanko teploty nasaď s knoflíkem na studené a klapkou na dorazu.', 'ovladani-topeni'], ['Lanko směru vzduchu nasaď s knoflíkem na čelní sklo.', 'ovladani-topeni'], ['Vyzkoušej: na poloze čelní sklo musí foukat jen na sklo a knoflík teploty musí jít volně z kraje na kraj.', 'ovladani-topeni']]) },

  schranka: { n: 'Odkládací schránka spolujezdce', sk: I, tez: 1, dily: ['odkladaci-schranka'], dalsi: [], src: KA + '70-1', build: b(
    [], AIR + ' Od modelového roku 2003 může být ve schránce vypínač airbagu, takovou nech na servisu.',
    [minus, ['Stáhni kryt na pravém boku palubní desky.', 'palubni-deska'], ['Otevři schránku a vyšroubuj šrouby.', 'odkladaci-schranka'], ['Povytáhni ji a odpoj konektor světla.', 'odkladaci-schranka'], ['Vyndej schránku.', 'odkladaci-schranka'], ['Vrať ji opačně.', 'odkladaci-schranka'], plus]) },

  stredovyPanel: { n: 'Středový panel', sk: I, tez: 2, dily: ['stredovy-panel'], dalsi: ['rucni-brzda'], src: KA + '68-2', build: b(
    [['Šrouby', '2 Nm']], LISTA + ' Auto zajisti klínem, ruční brzdou budeš hýbat.',
    [['Vytáhni zadní popelník a vyšroubuj šrouby pod ním.', 'stredovy-panel'], ['Sundej kryt u ruční brzdy.', 'rucni-brzda'], ['Vycvakni manžetu řadicí páky a sundej hlavici.', 'radici-paka'], ['Vyndej vložku předního popelníku, vyšroubuj šrouby a popelník i s krytem řazení sundej.', 'stredovy-panel'], ['Vyšroubuj zbylé šrouby a vyndej příchytky.', 'stredovy-panel'], ['Panel zvedni vzadu a vyndej ho šikmo nahoru i s přední částí.', 'stredovy-panel'], ['Vrať vše opačně, šrouby utáhni na 2 Nm.', 'stredovy-panel']]) },

  sedadloP: { n: 'Přední sedadlo', sk: I, tez: 2, dily: LR('sedadlo-predni'), dalsi: [], src: KA + '72-1', build: b(
    [['Šrouby sedadla', '24 Nm'], ['Opěradlo', '18 Nm']], 'Jestli má sedadlo boční airbag (štítek AIRBAG na boku opěradla), nesundávej ho, patří do servisu. Sedadlo je těžké a kolejnice mají ostré hrany.',
    [minus, ['Posuň sedadlo dozadu a vyšroubuj oba přední šrouby.', 'sedadlo-predni-L'], ['Posuň ho dopředu a vyšroubuj zadní šrouby.', 'sedadlo-predni-L'], ['Nakloň ho a zespodu odpoj konektory zámku pásu a vyhřívání.', 'sedadlo-predni-L'], ['Sedadlo vyndej dveřmi, chraň lak i prahy.', 'sedadlo-predni-L'], ['Zpátky nejdřív připoj konektory, pak všechny šrouby zašroubuj rukou a utáhni na 24 Nm.', 'sedadlo-predni-L'], ['Připoj baterii a zkontroluj, že nesvítí kontrolka airbagu.', 'pristroje']]) },

  sedadlaZ: { n: 'Zadní sedadla', sk: I, tez: 1, dily: ['sedadla-zadni'], dalsi: [], src: KA + '72-2', build: b(
    [], 'Po vrácení zkus za opěradlo silně zatáhnout, musí být zajištěné. Zámky pásů nech nahoře nad sedákem.',
    [['Sedák vytáhni vpředu nahoru a odklop ho dopředu.', 'sedadla-zadni'], ['Vytlač háčky z ok a sedák vyndej.', 'sedadla-zadni'], ['Odjisti opěradla a sklop je.', 'sedadla-zadni'], ['Šroubovákem zatlač západku na vnějším kraji opěradla a vytáhni ho nahoru z úchytu.', 'sedadla-zadni'], ['Vnitřní konce vyndej ze středního držáku pod krytkou.', 'sedadla-zadni'], ['Zpátky zasuň nejdřív střed, potom kraje, až zaskočí.', 'sedadla-zadni']]) },

  oblozeni: { n: 'Obložení sloupků a prahů', sk: I, tez: 1, dily: ['oblozeni-sloupku'], dalsi: ['paka-kapoty', 'koberec'], src: KA + '70-3', build: b(
    [], LISTA + ' Obložení středního sloupku je spojené s pásem a předepínačem, to nech na servisu.',
    [['Horní díl předního sloupku: odtáhni těsnění dveří a díl stáhni.', 'oblozeni-sloupku'], ['Spodní díl vlevo: nejdřív sundej páčku kapoty.', 'paka-kapoty'], ['Spodní díl vytáhni ze sloupku.', 'oblozeni-sloupku'], ['Lišta prahu: až jsou dole spodní díly sloupků, vytáhni ji nahoru i s příchytkami.', 'oblozeni-sloupku'], ['Při vracení srovnej příchytky, díl přitlač a těsnění dveří nasaď přes okraj.', 'oblozeni-sloupku']]) },

  vyplnKufru: { n: 'Výplně kufru', sk: I, tez: 1, dily: ['vylozeni-kufru'], dalsi: ['kufr', 'plato'], src: KA + '70-4', build: b(
    [['Ukončovací lišta', '1,5 Nm']], LISTA,
    [['Koberec zvedni vzadu a vytáhni. Pod ním je rezerva.', 'vylozeni-kufru'], ['Bok: sklop zadní opěradlo a výplň vytáhni i se svorkami.', 'vylozeni-kufru'], ['Práh kufru: vyšroubuj šrouby a matice a panel zvedni.', 'vylozeni-kufru'], ['Víko: nejdřív stáhni horní střední díl, potom boční díly.', 'kufr'], ['Spodní výplň víka odcvakni tahem a vyvlékni přitahovací poutko.', 'kufr'], ['Zpátky nejdřív protáhni poutko a úchytná oka, pak zacvakni příchytky.', 'vylozeni-kufru']]) },

  zrcatkoVnitrni: { n: 'Vnitřní zrcátko', sk: I, tez: 1, dily: ['vnitrni-zrcatko'], dalsi: [], src: KA + '68-1', build: b(
    [['Přitlačit', '15 sekund'], ['Nasadit zrcátko', 'po 15 minutách'], ['Lepicí sada', 'D 000 703 A1']], 'Škrabkou nepoškoď černou vrstvu skla, škrábance zůstanou vidět. Na lepidlo si vezmi rukavice.',
    [['Sundání: zatlač zrcátko šikmo dolů, až vyskočí z držáku.', 'vnitrni-zrcatko'], ['Nasazení: přilož ho pootočené o 60 až 90 stupňů a otoč, až pružina zaskočí.', 'vnitrni-zrcatko'], ['Odlepený držák: očisti ho drátěným kartáčem a lepenou plochu obruš papírem 360 až 400.', 'vnitrni-zrcatko'], ['Ze skla seškrábni staré lepidlo a místo odmasti.', 'celni-sklo'], ['Na držák dej lepidlo, tkaninu ze sady a další vrstvu lepidla.', 'vnitrni-zrcatko'], ['Do 30 sekund ho přitlač na sklo a 15 sekund drž. Přebytek setři.', 'vnitrni-zrcatko']]) },

  clonyMadla: { n: 'Sluneční clony a madla', sk: I, tez: 1, dily: ['slunecni-clony', 'madla'], dalsi: [], src: KA + '68-2 a 68-3', build: b(
    [], 'Záslepky páč tenkým šroubovákem, strop se snadno promáčkne.',
    [['Clona: vycvakni ji z vnitřního úchytu.', 'slunecni-clony'], ['Vypáč záslepku na druhém konci, vyšroubuj šroub a clonu sundej.', 'slunecni-clony'], ['Úchyt: sundej krytku a vyšroubuj šrouby.', 'slunecni-clony'], ['Madlo: sklop ho dolů, vypáč obě záslepky a vyšroubuj šrouby.', 'madla'], ['Vrať vše opačně.', 'madla']]) }
};

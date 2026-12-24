// Údaje jsou z dílenské příručky Fabia (stav do 02/2004), postupy vlastními slovy. src = kapitola a strana příručky.
import { MOTOR } from './navody-motor.js';
import { PODVOZEK } from './navody-podvozek.js';
import { KAROSERIE } from './navody-karoserie.js';
export const MOTORY = {
  '1.2': [
    { id: '12-40', n: '40 kW', oil: 2.4, f: 'vlozka12', sp: 'NGK PZFR5J-11, mezera 1,0 mm', ign: 'coil', ben: 1, cov: 1 },
    { id: '12-47', n: '47 kW', oil: 2.8, f: 'vlozka12', sp: 'Bosch F7HER2 (mezera 0,9 mm) nebo NGK ZFR5P-G (0,8 mm)', ign: 'coil', ben: 1, cov: 1 }],
  '1.4': [
    { id: '14-55', n: '55 kW (16V)', oil: 3.2, f: 'sroub', sp: 'NGK BKUR 6ET-10, mezera 1,0 mm', ign: 'var', ben: 1, cov: 1, hose: 1 },
    { id: '14-74', n: '74 kW (16V)', oil: 3.2, f: 'sroub', sp: 'NGK BKUR 6ET-10, mezera 1,0 mm', ign: 'var', ben: 1, cov: 1, hose: 1 },
    { id: '14-44', n: '44 kW (8V)', oil: 4.0, f: 'sroub', sp: 'Brisk DR 15 TC, mezera 0,8 mm', ign: 'lead', ben: 1 },
    { id: '14-50', n: '50 kW (8V)', oil: 4.0, f: 'sroub', sp: 'Brisk DR 15 TC nebo Champion RC-89 PYC, mezera 0,8 mm', ign: 'lead', ben: 1 }],
  'Diesel': [
    { id: 'd19-74', n: '1.9 TDI 74 kW', oil: 4.3, f: 'vlozkaD', pd: 1 },
    { id: 'd19-96', n: '1.9 TDI 96 kW', oil: 4.3, f: 'vlozkaD', pd: 1, pozn: 'Verze RS má jiné nárazníky a kola, model ukazuje běžnou karoserii.' },
    { id: 'd19-47', n: '1.9 SDI 47 kW', oil: 4.3, f: 'vlozkaD' }, { id: 'd14-55', n: '1.4 TDI 55 kW', oil: 4.2, f: 'vlozkaD', pd: 1 }]
};
const l = x => x.toFixed(1).replace('.', ',') + ' l';
const cover = m => m.cov ? [[m.hose ? 'Sundej kryt motoru tahem nahoru. U motorů od dubna 2002 z něj nejdřív odpoj hadici. Vzduchový filtr je v krytu.' : 'Sundej kryt motoru, vzduchový filtr je jeho součástí.', 'kryt-motoru']] : [];
// dily = díly, které po kliknutí rovnou otevřou návod; dalsi = díly, u kterých se návod jen nabídne
// krok: [text, id dílu v modelu]
// sk = skupina v přehledu, tez = obtížnost 1 až 3 (odhad autora stránky, příručka ji neuvádí), pro = u kterých motorů návod platí
export const OBTIZNOST = ['', 'Zvládneš doma', 'Chce zkušenost a nářadí', 'Radši do servisu'];
export const SKUPINY_NAVODU = ['Běžná údržba', 'Brzdy', 'Kola, řízení a podvozek', 'Motor', 'Chlazení', 'Palivo, sání a žhavení', 'Výfuk a emise', 'Převodovka a spojka', 'Startér a dobíjení', 'Světla', 'Elektrika v kabině', 'Karoserie a stěrače', 'Dveře a okna', 'Interiér a topení'];
const ZAKLAD = {
  olej: { n: 'Výměna oleje a olejového filtru', sk: 'Běžná údržba', tez: 1, dily: ['viko-oleje', 'merka-oleje', 'olejovy-filtr'], dalsi: ['olejova-vana', 'spodni-kryt'], src: 'Servisní prohlídky a údržba, 02-3, strany 7 až 10', build: m => ({
    fakta: [['Množství s filtrem', 'asi ' + l(m.oil)], ['Norma oleje', m.ben ? 'VW 502 00, 501 01 nebo 500 00' : m.pd ? 'VW 505 01 (ne 505 00)' : 'VW 505 01 nebo 505 00'], ['Vypouštěcí šroub', '30 Nm, nový těsnicí kroužek'], ['Olejový filtr', m.f === 'sroub' ? 'dotáhnout rukou' : 'víčko 25 Nm, nové O-kroužky'], ['Interval', '15 000 km nebo 1 rok']],
    pozor: 'Pod autem pracuj jen tehdy, když stojí na stojanech, nikdy jen na heveru. Olej může být horký. Starý olej a filtr odevzdej ve sběrném dvoře.' + (m.ben ? ' Motor s prodlouženým intervalem potřebuje VW 503 00.' : ' Motor s prodlouženým intervalem potřebuje jiný olej: ' + (m.pd ? 'VW 506 01.' : 'VW 506 00 nebo 506 01.')),
    kroky: [['Zahřej motor, teplý olej vyteče líp. Pak ho vypni a postav auto vodorovně.'], ['Povol víčko oleje.', 'viko-oleje'], ['Zespodu sundej kryt pod motorem.', 'spodni-kryt'], ['Podlož nádobu, vyšroubuj z olejové vany vypouštěcí šroub a nech olej vytéct.', 'olejova-vana'], ['Očisti šroub, dej na něj nový těsnicí kroužek a utáhni ho na 30 Nm.', 'olejova-vana'],
      ...(m.f === 'sroub' ? [['Povol starý filtr klíčem na filtry a sundej ho.', 'olejovy-filtr'], ['Očisti dosedací plochu na motoru, gumu nového filtru lehce potři olejem a dotáhni ho rukou.', 'olejovy-filtr']]
        : m.f === 'vlozka12' ? [['Povol víčko filtru jen částečně a nejméně minutu počkej, až olej steče. Jinak nateče do alternátoru.', 'olejovy-filtr'], ['Vyndej vložku, vyměň ji i O-kroužek a víčko utáhni na 25 Nm.', 'olejovy-filtr']]
          : [['Povol víčko filtru klíčem 36.', 'olejovy-filtr'], ['Vyměň vložku a oba O-kroužky a víčko utáhni na 25 Nm.', 'olejovy-filtr']]),
      [`Nalij nový olej. Začni s o něco menším množstvím než ${l(m.oil)} a zbytek dolij podle měrky.`, 'viko-oleje'], ['Zavři víčko, nastartuj a zkontroluj, že nikde nic neteče.', 'viko-oleje'], ['Vypni motor, počkej aspoň 3 minuty a zkontroluj měrku. Hladina nesmí být nad maximem, mohl by se poškodit katalyzátor.', 'merka-oleje'], ['Vrať kryt pod motor.', 'spodni-kryt']] }) },
  filtry: { n: 'Vzduchový a kabinový filtr', sk: 'Běžná údržba', tez: 1, dily: ['vzduchovy-filtr', 'kabinovy-filtr'], dalsi: ['kryt-motoru'], src: 'Servisní prohlídky a údržba, 02-3 strana 18 a 02-7 strana 5, a kapitoly o vstřikování', build: m => ({
    fakta: [['Vzduchový filtr', 'každé 4 roky'], ['Kabinový filtr', 'každých 30 000 km'], ...(m.cov ? [['Šrouby krytu filtru', '3 Nm']] : m.ben ? [] : [['Šrouby víka filtru', '2 Nm']])], pozor: 'Vypni motor a nech ho vychladnout. Do sání nesmí nic spadnout. Šrouby filtru jdou do plastu, utahuj je jen lehce.',
    kroky: [...(m.cov ? [...cover(m), ['Kryt otoč. Jeho poloviny drží pohromadě šrouby, vyšroubuj je a vyndej starou vložku.', 'vzduchovy-filtr'], ['Vyčisti kryt, vlož novou vložku a šrouby utáhni na 3 Nm.', 'vzduchovy-filtr'], ['Nasaď kryt zpátky na motor' + (m.hose ? ' a připoj hadici, pokud ji má.' : '.'), 'kryt-motoru']]
      : [['Vzduchový filtr je v černé krabici vlevo vzadu. Vyšroubuj šrouby víka a víko nadzvedni.', 'vzduchovy-filtr'], ['Vyndej starou vložku, vyčisti krabici a vlož novou.', 'vzduchovy-filtr'], ['Zkontroluj, že vložka i víko dobře sedí, a ' + (m.ben ? 'šrouby zase utáhni.' : 'šrouby utáhni na 2 Nm.'), 'vzduchovy-filtr']]),
      ['Kabinový filtr: dřepni si k nohám spolujezdce. Pod palubní deskou, hned vedle středového panelu, je úzké víčko.', 'kabinovy-filtr'], ['Stiskni obě západky víčka k sobě a vytáhni filtr rovně dolů.', 'kabinovy-filtr'], ['Vyndej vložku z rámečku, dej novou a vrať vše opačným postupem.', 'kabinovy-filtr']] }) },
  svicky: { n: 'Zapalovací svíčky', sk: 'Běžná údržba', tez: 1, pro: m => !!m.ben, dily: ['zapalovani'], dalsi: [], src: 'Servisní prohlídky a údržba, 02-3, strana 18', build: m => ({
    fakta: [['Svíčky', m.sp], ['Utahovací moment', '30 Nm'], ['Interval', '60 000 km']], pozor: 'Vypni zapalování a nech motor vychladnout.' + (m.ign === 'lead' ? '' : ' Na vytažení cívek příručka používá přípravek T10094.'),
    kroky: [...(m.cov ? cover(m) : [['Sundej kryt motoru.', 'kryt-motoru']]), ...(m.ign === 'coil' ? [['Odpoj konektory a vytáhni zapalovací cívky rovně nahoru.', 'zapalovani']] : m.ign === 'var' ? [['Kódy motoru BBY a BBZ: odpoj konektory a vytáhni cívky rovně nahoru. Kódy AUA a AUB: stáhni zapalovací kabely.', 'zapalovani']] : [['Stáhni zapalovací kabely. Tahej za koncovku, ne za kabel.', 'zapalovani']]), ['Vyfoukej nečistoty kolem svíček, ať nespadnou do motoru.'], ['Vyšroubuj svíčky klíčem na svíčky.', 'zapalovani'], ['Nové svíčky zašroubuj nejdřív rukou a pak je utáhni na 30 Nm.', 'zapalovani'], [m.ign === 'coil' ? 'Vrať cívky na stejná místa, připoj konektory a nasaď kryt.' : m.ign === 'lead' ? 'Nasaď kabely na stejná místa a vrať kryt.' : 'Vrať cívky nebo kabely na stejná místa, připoj konektory a nasaď kryt.', 'zapalovani']] }) },
  baterie: { n: 'Výměna baterie', sk: 'Běžná údržba', tez: 1, dily: ['baterie'], dalsi: ['kryt-baterie', 'pojistky-baterie', 'drzak-baterie'], src: 'Elektrická zařízení, 27-1, strany 1 až 8', build: () => ({
    fakta: [['Šroub upevňovací lišty', '22 Nm'], ['Odpojit jako první', 'minus (kostra)'], ['Oko na baterii', 'zelené nabito, černé vybito']], pozor: 'Zjisti si předem kód autorádia, bez něj nemusí po odpojení hrát. Nedotkni se klíčem obou pólů najednou a baterii nenaklápěj, může z ní vytéct kyselina.',
    kroky: [['Vypni zapalování a všechny spotřebiče.'], ['Uvolni držák pojistek i s krytem. Do června 2001 zatlač obě jeho pojistky ven a odklop ho dopředu. Od července 2001 ho nadzvedni, vysuň a odlož stranou.', 'pojistky-baterie'], ['Odpoj nejdřív minusový kabel, potom plusový.', 'baterie'], ['Vyšroubuj šroub upevňovací lišty a lištu sundej.', 'drzak-baterie'], ['Vyndej baterii. Je těžká, drž ji rovně.', 'baterie'], ['Vlož novou, přidělej lištu a šroub utáhni na 22 Nm.', 'drzak-baterie'], ['Připoj nejdřív plus, potom minus. Svorky nasazuj rukou, ne násilím.', 'baterie'], ['Vrať držák pojistek a kryt.', 'kryt-baterie'], ['Zadej kód rádia, nastav hodiny a znovu nastav elektrická okna, pokud je máš.', 'radio']] }) },
  zarovky: { n: 'Žárovky předních světel', sk: 'Světla', tez: 1, dily: ['svetlomet-L', 'svetlomet-R'], dalsi: [], src: 'Elektrická zařízení, 94-1, strany 1 až 4', build: () => ({
    fakta: [['Potkávací', 'H7, 55 W'], ['Dálkové', 'H3, 55 W'], ['Směrové', '21 W'], ['Obrysové', '5 W']], pozor: 'Údaje platí pro halogenové světlomety podle příručky z roku 2003. Po faceliftu (od roku 2004) může být typ jiný, porovnej ho s popisem na staré žárovce. Skla se nedotýkej prsty a vezmi si rukavice a brýle.',
    kroky: [['Vypni světla a odpoj minusový pól baterie. Předtím si zjisti kód autorádia.', 'baterie'], ['Zezadu na světlometu stlač úchyty krytu dolů a kryt vyndej dozadu.', 'svetlomet-L'], ['Potkávací a dálkové: odpoj konektor, uvolni drátěnou sponu a žárovku vyndej.', 'svetlomet-L'], ['Směrové: otoč objímkou doleva a vytáhni ji. Obrysové: vytáhni žárovku i s objímkou.', 'svetlomet-L'], ['Vlož novou žárovku, zajisti ji, vrať kryt a připoj baterii.', 'svetlomet-L'], ['Vyzkoušej všechna světla.']] }) }
};
export const NAVODY = { ...ZAKLAD, ...PODVOZEK, ...MOTOR, ...KAROSERIE };

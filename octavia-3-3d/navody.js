// Seznam motorů a návody na opravy. Údaje jsou z dílenských příruček Octavia III, postupy vlastními slovy.
import { MOTORY as UDAJE } from './motory-udaje.js';
// Co návody potřebují vědět o motoru navíc. Čísla v závorce jsou strany PDF v příručce udrzba_2014-08.
// filtr: sroub = celý šroubovací, 20 Nm (57), vlozka = vložka pod víčkem, u nafty 25 Nm (58); chlad = litry chladicí kapaliny (65)
// svicky: [typ, objednací číslo, mezera v mm, svíčka Nm, šroub cívky Nm, kilometry, roky] (68, 69)
const TSI12 = ['NGK PZKER7A8EGS', '04E 905 601', '0,7 až 0,8', 22, 8, '60 000', 4], TSI14 = ['Bosch Y5KPP332GA', '04E 905 612', '0,65 až 0,75', 22, 8, '60 000', 4];
const NAVIC = {
  '12-63': { filtr: 'sroub', chlad: 8.9, svicky: TSI12 }, '12-77': { filtr: 'sroub', chlad: 8.9, svicky: TSI12 }, '14-103': { filtr: 'sroub', chlad: 10.2, svicky: TSI14 },
  '16-81': { filtr: 'sroub', chlad: 8.9, svicky: ['Bosch Y6LER02', '04C 905 616', '0,7 až 0,8', 22, 8, '60 000', 4] },
  '18-132': { filtr: 'vlozka', chlad: 7.8, svicky: ['Bosch F5NPP332SBP nebo NGK PLFER7A8EG', '06K 905 611 C nebo 06K 905 601 B', '0,7 až 0,8', 28, 10, '90 000', 6] },
  'd16-66': { filtr: 'vlozka', chlad: 8.4 }, 'd16-77': { filtr: 'vlozka', chlad: 8.4 }, 'd20-105': { filtr: 'vlozka', chlad: 11.6 }, 'd20-110': { filtr: 'vlozka', chlad: 11.6 }
};
export const MOTORY = Object.fromEntries(Object.entries(UDAJE).map(([k, v]) => [k, v.map(m => ({ ...m, ...NAVIC[m.id] }))]));
// Návod: klíč: { n: název, sk: skupina, tez: obtížnost 1 až 3 (odhad autora stránky), pro: m => pro které motory platí (bez pole = všechny), dily: [díly, které po kliknutí návod rovnou otevřou], dalsi: [díly, u kterých se návod jen nabídne], zdroj: { příručka: [strany PDF] } nebo m => ({…}), build: m => ({ fakta: [[název, hodnota], …], pozor: 'varování', kroky: [[text, id dílu], …] }) }
export const OBTIZNOST = ['', 'Zvládneš doma', 'Chce zkušenost a nářadí', 'Radši do servisu'];
export const SKUPINY_NAVODU = ['Běžná údržba', 'Brzdy', 'Kola, řízení a podvozek', 'Motor', 'Chlazení', 'Palivo, sání a žhavení', 'Výfuk a emise', 'Převodovka a spojka', 'Startér a dobíjení', 'Světla', 'Elektrika v kabině', 'Karoserie a stěrače', 'Dveře a okna', 'Interiér a topení'];
export const PRIRUCKY = {
  'motor-1-2-63kw-77kw-tsi_2014-11': 'Motor 1.2 TSI 63 a 77 kW (11/2014)', 'motor-1-4-81kw-110kw-tsi_2014-04': 'Motor 1.4 TSI 81 až 110 kW (04/2014)', 'motor-1-6-81kw-mpi_2014-06': 'Motor 1.6 MPI 81 kW (06/2014)',
  'motor-1-8-132kw-tsi-2-0-162kw-tsi_2014-06': 'Motor 1.8 TSI 132 kW a 2.0 TSI 162 kW (06/2014)', 'motory-1-8-a-2-0-tfsi-rada-ea888': 'Motory 1.8 a 2.0 TFSI řady EA888', 'motor-1-6-66kw-77kw-81kw-2-0-105kw-110kw-135kw-tdi-cr_2014-07': 'Motor 1.6 a 2.0 TDI (07/2014)',
  'prevodovka-0ah_2013-10': 'Převodovka 0AH (10/2013)', 'prevodovka-0aj_2014-05': 'Převodovka 0AJ (05/2014)', 'prevodovka-02s_2013-08': 'Převodovka 02S (08/2013)', 'prevodovka-0a4_2014-07': 'Převodovka 0A4 (07/2014)', 'prevodovka-02q-a-0fb_2014-06': 'Převodovka 02Q (06/2014)',
  'napravy-a-rizeni_2014-05': 'Nápravy a řízení (05/2014)', 'brzdove-systemy_2014-02': 'Brzdové systémy (02/2014)', 'kola-a-pneumatiky_2014-11': 'Kola a pneumatiky (11/2014)',
  'karoserie-montazni-prace_2014-06': 'Karoserie, montážní práce (06/2014)', 'opravy-karoserie_2014-06': 'Opravy karoserie (06/2014)', 'vseobecna-upozorneni_2014-07': 'Karoserie, všeobecná upozornění (07/2014)',
  'elektricka-zarizeni_2014-08': 'Elektrická zařízení (08/2014)', 'elektricka-zarizeni-vseobecne-informace_2013-07': 'Elektrická zařízení, všeobecné informace (07/2013)', 'elektronicke-systemy-vybava': 'Elektronické systémy a výbava',
  'topeni-a-klimatizace_2013-07': 'Topení a klimatizace (07/2013)', 'klimatizace-s-chladicim-prostredkem-r134a_2014-10': 'Klimatizace s chladivem R134a (10/2014)', 'udrzba_2014-08': 'Údržba (08/2014)',
  'elektricka-schemata-od-11-2012': 'Elektrická schémata (od 11/2012)', 'piny-konektory-oznaceni': 'Zapojení konektorů'
};
// Každý soubor návodů vyváží NAVODY; soubor, který ještě není, se přeskočí.
const casti = await Promise.all(['motor', 'nafta', 'podvozek', 'karoserie', 'kabina'].map(async s => { try { return (await import(`./navody-${s}.js`)).NAVODY || {}; } catch (e) { console.warn(`Návody navody-${s}.js chybí nebo nejdou načíst: ${e.message}`); return {}; } }));
export const NAVODY = Object.assign({}, ...casti);
const spoj = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' a ' + a.at(-1) : a[0], zdroj = z => Object.entries(z).map(([k, s]) => `${PRIRUCKY[k]}, ${s.length > 1 ? 'strany' : 'strana'} PDF ${spoj(s)}`).join('; ');
for (const g of Object.values(NAVODY)) g.src = m => zdroj(typeof g.zdroj === 'function' ? g.zdroj(m) : g.zdroj);

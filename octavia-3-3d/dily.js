// Popis dílů v modelu. Spojí popisy z jednotlivých souborů: každý soubor s tvarem má vedle sebe svůj dily-<soubor>.js s DILY.
// Každý díl: [název, k čemu je, skupina, zdroj, co při výběru schovat, co otevřít, odkud se dívat]; všechno může být i funkce podle zvoleného motoru.
import { MOTORY_PODLE_ID } from './motory-udaje.js';
export const ZDROJ = {
  v: 'Tvar i poloha podle výkresů v dílenských příručkách.',
  f: 'Poloha podle výkresů v dílenských příručkách, tvar doladěný podle fotek.',
  b: 'Tvar změřený z fotek skutečné Octavie, obvykle sedí na centimetr. Hlavní rozměry jsou úřední.',
  k: 'Podle fotek skutečné Octavie, příručka tenhle díl podrobně nekreslí.',
  i: 'Odměřeno z fotek skutečného interiéru, přesnost asi 2 cm.',
  r: 'Podle fotek interiéru a výkresů v příručkách.'
};
export const SKUPINY = ['Pod kapotou', 'Podvozek', 'Zvenku', 'Uvnitř'];
const MOTORY = Object.values(MOTORY_PODLE_ID), popisy = s => 'dily-' + s.replace(/\.js$/, '') + '.js';
export const SPOLECNE = ['karoserie.js', 'prostor.js', 'prevodovky.js', 'podvozek.js', 'podlaha.js', 'vyfuk.js', 'interier.js', 'sedadla.js', 'hadice.js'].map(popisy); // když má díl popis ve dvou souborech, platí ten dřívější
const seznam = {}; // soubor popisů → jeho DILY (prázdné, když soubor zatím není)
await Promise.all([...new Set([...SPOLECNE, ...MOTORY.map(m => popisy(m.soubor))])].map(async f => { try { seznam[f] = (await import('./' + f)).DILY || {}; } catch (e) { seznam[f] = {}; console.warn(`Popisy ${f} chybí nebo nejdou načíst: ${e.message}`); } }));
export const zdrojePopisu = (id, m) => [popisy(m.soubor), ...SPOLECNE].filter(f => seznam[f][id]); // soubory, které díl popisují; první platí
export const maPopis = (id, m) => !!id && zdrojePopisu(id, m).length > 0;
const hodnota = (id, m, i) => { const v = seznam[zdrojePopisu(id, m)[0]]?.[id][i]; return typeof v === 'function' ? v(m) : v; };
// motory mají vlastní popisy, proto je každé pole funkce: nejdřív platí popis u zvoleného motoru, pak společný
export const DILY = Object.fromEntries([...new Set(Object.values(seznam).flatMap(Object.keys))].map(id => [id, [0, 1, 2, 3, 4, 5, 6].map(i => m => hodnota(id, m, i))]));
// rozpis pojistek: [číslo, co jistí, ampéry]; doplní se se schématy zapojení
export const POPIS_POJISTEK = null, OBDOBI_POJISTEK = '', POPIS_POJISTEK_MOTOR = null, OBDOBI_POJISTEK_MOTOR = '';

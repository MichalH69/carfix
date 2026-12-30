// Popis dílů ze souboru sedadla.js: [název, k čemu je, skupina, zdroj, co při výběru schovat, co otevřít, odkud se dívat].
// Utahovací momenty a postup: karoserie, montážní práce, strany PDF 318 až 333 (pásy), 391 až 396 (výplně), 413 až 423 (kufr), 433 až 448 (sedadla).
const UV = 'Uvnitř', z = (p, k) => [p[0], p[1], p[2] * k];
export const DILY = {
  ...Object.fromEntries([['L', 1], ['R', -1]].flatMap(([s, k]) => {
    const ty = s === 'L' ? 'levé' : 'pravé', ych = s === 'L' ? 'levých' : 'pravých', kdo = s === 'L' ? 'řidiče' : 'spolujezdce';
    return [
      ['sedadlo-predni-' + s, [`Sedadlo ${kdo}`, 'Drží ho čtyři šrouby kolejnic, 40 Nm. K předním se dostaneš, když je sedadlo úplně vzadu, k zadním, když je úplně vpředu. Pod sedadlem je konektor airbagu, před rozpojením vypni zapalování a odpoj baterii.', UV, 'r', 0, ['dvere-predni-' + s], [z([2.10, 1.35, 2.55], k), z([2.24, .72, .37], k), 40]]],
      ['pas-predni-' + s, [`Pás ${kdo}`, 'Navíječ s předpínačem je dole ve sloupku mezi dveřmi, za obložením. Horní úchyt jde posunout podle výšky postavy. Úchyty i navíječ mají šrouby na 40 Nm. Předpínač je výbušný: před prací odpoj baterii.', UV, 'v', ['sedadlo-predni-' + s], ['dvere-predni-' + s], [z([1.45, 1.20, -.55], k), z([2.47, .80, .64], k), 46]]],
      ['vypln-predni-' + s, [`Výplň ${ych} předních dveří`, `${s === 'L' ? 'Nejdřív vyndej panel ovládání oken. ' : ''}Vycvakni kryt madla, pod ním jsou dva šrouby na 4 Nm. U spodní hrany pootoč maticí o čtvrt otáčky (klíč 10). Pak plastovým klínem uvolni příchytky po obvodu a výplň zvedni nahoru z okenní štěrbiny.`, UV, 'r', 0, ['dvere-predni-' + s], [z([3.25, 1.25, 2.05], k), z([1.68, .70, 1.34], k)]]],
      ['vypln-zadni-' + s, [`Výplň ${ych} zadních dveří`, 'Vycvakni kryt madla, pod ním jsou dva šrouby na 4 Nm. U spodní hrany pootoč maticí o čtvrt otáčky (klíč 10), uvolni příchytky po obvodu a výplň zvedni nahoru. Auto s kličkou: nejdřív stáhni kličku okna.', UV, 'v', 0, ['dvere-zadni-' + s], [z([4.25, 1.25, 1.95], k), z([2.78, .70, 1.32], k)]]]
    ];
  })),
  'ovladani-oken-L': ['Ovládání oken a zrcátek', 'Čtyři spínače oken, pojistka zadních oken a otočný knoflík zrcátek. Panel je do výplně jen zacvaknutý, zespodu má dva konektory.', UV, 'r', 0, 0, [[2.45, 1.12, .12], [1.94, .69, .68], 30]],
  'sedadla-zadni': ['Zadní sedadla', 'Sedák drží vpředu na dvou příchytkách, zatáhni za něj nahoru. Opěradlo je dělené 60 : 40, širší díl je vpravo a je v něm průchod na lyže. V mezeře mezi sedákem a opěradlem jsou oka ISOFIX.', UV, 'r', 0, ['dvere-zadni-L'], [[3.05, 1.40, 2.45], [3.08, .72, 0]]],
  'pasy-zadni': ['Zadní pásy', 'Krajní navíječe jsou nahoře za obložením u zadního okna, prostřední je v širším dílu opěradla. Úchyty a zámky mají šrouby na 40 Nm.', UV, 'v', ['sedadlo-predni-L', 'sedadlo-predni-R'], 0, [[2.20, 1.18, 0], [3.25, .78, 0], 62]],
  'plato': ['Plato', 'Kryt zavazadlového prostoru. Vpředu sedí v bočních držácích, vzadu visí na dvou šňůrkách od víka. Vyhákni šňůrky a vytáhni ho dozadu.', UV, 'k', 0, ['hatch'], [[5.7, 1.95, .6], [3.95, .96, 0]]],
  'vylozeni-kufru': ['Koberec a boky kufru', 'Pod kobercem je rezerva a nářadí. Obložení prahu drží jeden šroub uprostřed a příchytky: povol ho, uvolni v tom místě těsnění víka a panel zvedni nahoru.', UV, 'k', ['plato'], ['hatch'], [[5.7, 1.75, .3], [3.95, .62, 0]]],
  'rezerva': ['Rezervní kolo', 'Leží v prohlubni pod kobercem a drží ho plastová matice uprostřed. Tady je úzké dojezdové kolo 125/70 R18, s ním se smí jet nejvýš 80 km/h. Některá auta mají plnohodnotné kolo, jiná jen sadu na lepení.', UV, 'k', ['plato', 'vylozeni-kufru', 'naradi'], ['hatch'], [[5.45, 1.75, .25], [4.13, .36, -.06], 38]],
  'naradi': ['Zvedák a nářadí', 'V pěnové vložce uvnitř rezervy je zvedák, klíč na kola, tažné oko a šroubovák. Šrouby kol se utahují na 120 Nm.', UV, 'k', ['plato', 'vylozeni-kufru'], ['hatch'], [[5.10, 1.45, .15], [4.13, .42, -.06], 34]]
};

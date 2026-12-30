// Popis podlahy, spodních krytů a vložek podběhů. Údaje jsou z dílenských příruček Octavia III, vlastními slovy.
const PV = 'Podvozek';
export const DILY = {
  'podlaha': ['Podlaha', 'Nosné profily, tunel pro výfuk a prohlubeň pro rezervu. Zvedák patří jen pod zesílená místa na prahu u kol.', PV, 'v', ['kryty-podlahy']],
  'spodni-kryt': ['Spodní kryt motoru', 'Chrání motor zespodu a tlumí hluk. Při výměně oleje musí dolů: povolí se šrouby a kryt se vysune dozadu. Šrouby se utahují jen na 1,5 Nm.', PV, 'v'],
  'kryty-podlahy': ['Kryty podlahy', 'Plastové desky, které zakrývají podlahu a trubky a zlepšují proudění vzduchu pod autem. Matice se utahují na 2 Nm, šrouby na 1,5 Nm.', PV, 'v'],
  'podbehy': ['Plastové podběhy', 'Vložky blatníků, chrání plech před vodou a kamínky. Šrouby se utahují na 2 Nm.', PV, 'v', ['kolo-predni-L', 'kolo-predni-R', 'kolo-zadni-L', 'kolo-zadni-R'], 0, [[-.15, .5, 2.4], [.92, .48, .6]]],
  'tazne-oko': ['Zadní tažné oko', 'Vpravo v zadním nárazníku pod krytkou je závit, do kterého se zašroubuje oko z nářadí u rezervy.', PV, 'v', ['kryty-podlahy', 'naraznik-zadni'], 0, [-150, -30]]
};

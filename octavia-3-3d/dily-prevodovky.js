// Katalog dílů převodovky: název, popis, skupina, zdroj, co se při výběru schová, co se otevře, pohled kamery.
const PK = 'Pod kapotou', PV = 'Podvozek', NAD = ['kryt-motoru', 'vzduchovy-filtr', 'kryt-baterie', 'baterie', 'drzak-baterie', 'kabely'], SPODEK = ['spodni-kryt'];
const PREV = {
  '0AH': 'Pětistupňová 0AH. Olej 2,0 l, náplň je na celou dobu životnosti, hladina sahá ke spodnímu okraji plnicího otvoru.',
  '0AJ': 'Šestistupňová 0AJ. Olej 2,2 l, náplň je na celou dobu životnosti.',
  '02S': 'Šestistupňová 02S. Olej 2,1 l, náplň je na celou dobu životnosti.',
  '0A4': 'Pětistupňová 0A4. Olej 1,9 l, při výměně se vejde 1,7 l.',
  '02Q': 'Šestistupňová 02Q. Olej 2,3 l, náplň je na celou dobu životnosti.'
};
const dvou = m => !m.ben || m.id === '14-103' || m.id === '18-132';
export const DILY = {
  'prevodovka': ['Převodovka', m => PREV[m.pr] + ' Šrouby k motoru M12 mají 80 Nm, M10 mají 40 Nm.', PK, 'v', SPODEK, 0, [[-.05, -1.15, 1.75], [.70, .37, .24]]],
  'spojka': ['Spojka', m => (dvou(m) ? 'Dvouhmotový setrvačník' : 'Setrvačník') + ', lamela a přítlačný kotouč. Je vidět až po sundání převodovky.', PK, 'v', ['prevodovka', 'starter', 'valecek-spojky', 'razeni', 'razeni-lanka', 'snimac-couvani', 'snimac-neutralu', 'drzak-prevodovky', 'spodni-kryt', ...NAD], 0, [[-.35, .95, 1.75], [.66, .35, .08]]],
  'valecek-spojky': ['Váleček spojky', m => m.pr === '02Q' ? 'Je uvnitř převodovky kolem hřídele spolu s vypínacím ložiskem. Ven vede jen přípojka.' : 'Tlačí na páku spojky, když sešlápneš pedál. Pracuje s brzdovou kapalinou.', PK, 'v', NAD, 0, [-35, 55]],
  'razeni': ['Řazení na převodovce', 'Páka řazení se závažím a volicí páka. Přes ně bovdeny přepínají stupně.', PK, 'v', NAD, 0, [-35, 50]],
  'razeni-lanka': ['Bovdeny řazení', 'Dvě lanka od řadicí páky k převodovce, jedno řadí a druhé volí dráhu.', PK, 'v', NAD, 0, [-35, 55]],
  'starter': ['Startér', 'Roztáčí motor při startu. Dva dlouhé šrouby M12 drží startér i převodovku, 80 Nm.', PK, 'v', [...NAD, 'hadice-sani'], 0, [-30, 40]],
  'poloosy': ['Poloosy', 'Přenášejí sílu z převodovky na kola. Pravá je delší. Šroub v náboji se po povolení mění za nový.', PV, 'v', ['spodni-kryt', 'olejova-vana', 'kolo-predni-L'], 0, [30, -42]],
  'drzak-prevodovky': ['Uložení převodovky', 'Drží levou stranu motoru s převodovkou. Šrouby k převodovce 60 Nm + 90°, ke karoserii 50 Nm + 90°, vždy nové.', PK, 'v', NAD, 0, [-30, 50]],
  'kyvna-vzpera': ['Kyvná vzpěra', 'Zachytává kývání motoru. Dva šrouby do převodovky 50 Nm + 90°, šroub do nápravnice 130 Nm + 90°, vždy nové.', PV, 'v', SPODEK, 0, [30, -65]],
  'snimac-couvani': ['Spínač zpětného světla', 'Rozsvítí couvací světlo, když zařadíš zpátečku.', PK, 'v', NAD, 0, [-35, 40]],
  'snimac-neutralu': ['Snímač neutrálu', 'Pozná, že je vyřazeno. Potřebuje ho systém start-stop.', PK, 'v', NAD, 0, [-35, 50]]
};

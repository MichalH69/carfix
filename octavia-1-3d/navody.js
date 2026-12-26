// Seznam motorů a návody na opravy. Údaje jsou z dílenských příruček Octavia I, postupy vlastními slovy.
import { BENZIN } from './navody-benzin.js';
import { NAFTA } from './navody-nafta.js';
import { PODVOZEK } from './navody-podvozek.js';
import { KAROSERIE } from './navody-karoserie.js';
import { KABINA } from './navody-kabina.js';
// f = olejový filtr (sroub = celý šroubovací, vlozkaD = vložka pod víčkem), ign = zapalování (coil = cívky na svíčkách, lead = kabely), ben = benzin, pd = čerpadla-trysky, t = turbo
export const MOTORY = {
  '1.4': [{ id: '14-55', n: '1.4 16V 55 kW', f: 'sroub', ign: 'coil', ben: 1, '16v': 1, pozn: 'Kódy motoru AXP a BCA.' }],
  '1.6': [{ id: '16-75', n: '1.6 8V 75 kW', f: 'sroub', ign: 'lead', ben: 1, pozn: 'Kódy motoru AVU a BFQ.' }],
  '1.8 T': [{ id: '18-110', n: '1.8 T 20V 110 kW', f: 'sroub', ign: 'coil', ben: 1, pozn: 'Kódy motoru AGU, ARX, ARZ a AUM.' }],
  '2.0': [{ id: '20-85', n: '2.0 8V 85 kW', f: 'sroub', ign: 'lead', ben: 1, pozn: 'Kódy motoru AQY, APK, AZH a AZJ.' }],
  'Diesel': [
    { id: 'd19-50', n: '1.9 SDI 50 kW', f: 'vlozkaD', pozn: 'Kódy motoru AGP a AQM.' },
    { id: 'd19-66', n: '1.9 TDI 66 kW', f: 'vlozkaD', pozn: 'Kódy motoru AGR a ALH.' },
    { id: 'd19-74', n: '1.9 TDI PD 74 kW', f: 'vlozkaD', pd: 1, pozn: 'Kód motoru ATD.' },
    { id: 'd19-81', n: '1.9 TDI 81 kW', f: 'vlozkaD', pozn: 'Kódy motoru AHF a ASV.' }]
};
// Návod: klíč: { n: název, sk: skupina, tez: obtížnost 1 až 3 (odhad autora stránky), pro: m => pro které motory platí (bez pole = všechny), dily: [díly, které po kliknutí návod rovnou otevřou], dalsi: [díly, u kterých se návod jen nabídne], zdroj: { příručka: [strany PDF] } nebo m => ({…}), build: m => ({ fakta: [[název, hodnota], …], pozor: 'varování', kroky: [[text, id dílu], …] }) }
export const OBTIZNOST = ['', 'Zvládneš doma', 'Chce zkušenost a nářadí', 'Radši do servisu'];
export const SKUPINY_NAVODU = ['Běžná údržba', 'Brzdy', 'Kola, řízení a podvozek', 'Motor', 'Chlazení', 'Palivo, sání a žhavení', 'Výfuk a emise', 'Převodovka a spojka', 'Startér a dobíjení', 'Světla', 'Elektrika v kabině', 'Karoserie a stěrače', 'Dveře a okna', 'Interiér a topení'];
const PRIRUCKY = {
  'motor-1-4-55kw-mechanika_2001-02': 'Motor 1.4 55 kW, mechanika (02/2001)', 'motor-1-4-55kw_2001-03': 'Motor 1.4 55 kW, vstřikování a zapalování (03/2001)',
  'motor-1-6-75kw-mechanika_2001-01': 'Motor 1.6 75 kW, mechanika (01/2001)', 'motor-1-6-75kw_2001-06': 'Motor 1.6 75 kW, vstřikování a zapalování (06/2001)',
  'motor-1-6-74kw-mechanika_1996-08': 'Motor 1.6 74 kW, mechanika (08/1996)', 'motor-1-6-74kw_1996-08': 'Motor 1.6 74 kW, vstřikování a zapalování (08/1996)',
  'motor-2-0-85kw-mechanika_1999-08': 'Motor 2.0 85 kW, mechanika (08/1999)', 'motor-2-0-85kw_2000-02': 'Motor 2.0 85 kW, vstřikování a zapalování (02/2000)',
  'motor-1-8-110kw-mechanika_1998-08': 'Motor 1.8 T 110 kW, mechanika (08/1998)', 'motor-1-8-110kw_1998-07': 'Motor 1.8 T 110 kW, vstřikování a zapalování (07/1998)', 'motor-1-8-92kw-mechanika_1996-08': 'Motor 1.8 92 kW, mechanika (08/1996)', 'motor-1-8_1996-08': 'Motor 1.8, vstřikování a zapalování (08/1996)', 'motor-1-8-132kw-mechanika_2001-03': 'Motor 1.8 T 132 kW, mechanika (03/2001)', 'motor-1-8-132kw_2001-06': 'Motor 1.8 T 132 kW, vstřikování a zapalování (06/2001)',
  'motor-1-9-50kw-mechanika_1996-08': 'Motor 1.9 SDI 50 kW, mechanika (08/1996)', 'motor-1-9-sdi-50kw_1996-08': 'Motor 1.9 SDI 50 kW, vstřikování a žhavení (08/1996)',
  'motor-1-9-tdi-66kw-mechanika_1998-03': 'Motor 1.9 TDI 66 kW, mechanika (03/1998)', 'motor-1-9-tdi-66kw_1996-08': 'Motor 1.9 TDI 66 kW, vstřikování a žhavení (08/1996)', 'motor-1-9-tdi-81kw-mechanika_1998-05': 'Motor 1.9 TDI 81 kW, mechanika (05/1998)', 'motor-1-9-tdi-81kw_1998-03': 'Motor 1.9 TDI 81 kW, vstřikování a žhavení (03/1998)',
  'motor-1-9-tdi-74kw-mechanika_2001-02': 'Motor 1.9 TDI 74 kW, mechanika (02/2001)', 'motor-1-9-tdi-74kw_2001-03': 'Motor 1.9 TDI 74 kW, vstřikování a žhavení (03/2001)',
  'prevodovka-5st-02k_1996-08': 'Převodovka 02K (08/1996)', 'prevodovka-5st-02j_1996-08': 'Převodovka 02J (08/1996)', 'prevodovka-6st-02m_2000-09': 'Převodovka 02M (09/2000)', 'automaticka-prevodovka_1996-08': 'Automatická převodovka (08/1996)', 'podvozek_1996-08': 'Podvozek (08/1996)', 'montazni-prace_1996-08': 'Karoserie, montážní práce (08/1996)', 'klempirske-prace_1996-08': 'Karoserie, klempířské práce (08/1996)',
  'elektricke-zarizeni_1996-08': 'Elektrická zařízení (08/1996)', 'klimatizace-a-topeni_1996-08': 'Klimatizace a topení (08/1996)', 'servisni-prohlidky-a-udrzba_1996-08': 'Servisní prohlídky a údržba (08/1996)', 'schema-zapojeni-1': 'Schémata zapojení 1', 'schema-zapojeni-2': 'Schémata zapojení 2', 'schema-zapojeni-3': 'Schémata zapojení 3', 'obsah': 'Schémata zapojení, obsah'
};
const spoj = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' a ' + a.at(-1) : a[0], hodnota = (v, m) => typeof v === 'function' ? v(m) : v;
const zdroj = z => Object.entries(z).map(([k, s]) => `${PRIRUCKY[k]}, ${s.length > 1 ? 'strany' : 'strana'} PDF ${spoj(s)}`).join('; ');
export const NAVODY = { ...BENZIN, ...NAFTA, ...PODVOZEK, ...KAROSERIE, ...KABINA };
// věta o zvedání auta má vlastní stranu v příručce údržby, přidá se ke každému návodu, který ji používá
const UDRZBA = 'servisni-prohlidky-a-udrzba_1996-08';
const sZvedanim = (g, m) => { const z = hodnota(g.zdroj, m); return (g.build(m).pozor || '').includes('pod podélnými nosníky') ? { ...z, [UDRZBA]: [...new Set([...(z[UDRZBA] || []), 114])].sort((a, b) => a - b) } : z; };
for (const g of Object.values(NAVODY)) g.src = m => zdroj(sZvedanim(g, m));

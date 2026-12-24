// Motory Octavie III v modelu. Údaje jsou z dílenské příručky (stav 08/2014).
// soubor = modul s tvarem motoru, pr = převodovka, na kterou je motor v modelu napojený, vyduch = kudy se chladí stlačený vzduch
export const MOTORY = {
  'Benzín': [
    { id: '12-63', n: '1.2 TSI 63 kW', kod: 'CJZB', rada: 'EA211', soubor: 'motor-ea211.js', ben: 1, turbo: 1, pr: '0AH', st: 5, oil: 4.0, naprava: 'vlecena' },
    { id: '12-77', n: '1.2 TSI 77 kW', kod: 'CJZA', rada: 'EA211', soubor: 'motor-ea211.js', ben: 1, turbo: 1, pr: '0AJ', st: 6, oil: 4.0, naprava: 'vlecena' },
    { id: '14-103', n: '1.4 TSI 103 kW', kod: 'CHPA', rada: 'EA211', soubor: 'motor-ea211.js', ben: 1, turbo: 1, pr: '02S', st: 6, oil: 4.0, naprava: 'vlecena' },
    { id: '16-81', n: '1.6 MPI 81 kW', kod: 'CWVA', rada: 'EA211', soubor: 'motor-mpi.js', ben: 1, pr: '0AH', st: 5, oil: 4.0, naprava: 'vlecena' },
    { id: '18-132', n: '1.8 TSI 132 kW', kod: 'CJSA', rada: 'EA888', soubor: 'motor-ea888.js', ben: 1, turbo: 1, pr: '02S', st: 6, oil: 5.2, naprava: 'viceprvkova', klima: 1 }],
  'Diesel': [
    { id: 'd16-66', n: '1.6 TDI 66 kW', kod: 'CLHB', rada: 'EA288', soubor: 'motor-ea288.js', turbo: 1, pr: '0A4', st: 5, oil: 4.6, naprava: 'vlecena', klima: 1 },
    { id: 'd16-77', n: '1.6 TDI 77 kW', kod: 'CLHA', rada: 'EA288', soubor: 'motor-ea288.js', turbo: 1, pr: '0A4', st: 5, oil: 4.6, naprava: 'vlecena', klima: 1 },
    { id: 'd20-105', n: '2.0 TDI 105 kW', kod: 'CKFB', rada: 'EA288', soubor: 'motor-ea288.js', turbo: 1, pr: '02Q', st: 6, oil: 4.6, naprava: 'vlecena', klima: 1 },
    { id: 'd20-110', n: '2.0 TDI 110 kW', kod: 'CKFC', rada: 'EA288', soubor: 'motor-ea288.js', turbo: 1, pr: '02Q', st: 6, oil: 4.6, naprava: 'vlecena', klima: 1 }]
};
// klima: 1 = příručka uvádí motor jen s klimatizací, volba „bez klimatizace“ se u něj nenabízí
export const MOTORY_PODLE_ID = Object.fromEntries(Object.values(MOTORY).flat().map(m => [m.id, m]));

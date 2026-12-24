// Pevné body auta, na kterých se potkávají jednotlivé moduly. Metry, x = od předního nárazníku dozadu, y = nahoru, +z = levá strana auta.
// Vnější rozměry: délka 4,659, šířka 1,814, výška 1,461, rozvor 2,686, přední převis 0,886, zadní převis 1,087.
export const KP = [.886, .309, .7715]; // střed předního kola (pneumatika 205/55 R16)
export const KZ = [3.572, .309, .757]; // střed zadního kola
export const RK = .316; // poloměr nezatížené pneumatiky
export const X0 = .660, Y0 = .350; // osa klikového hřídele
export const ZS = .070; // dělicí rovina motor / převodovka
export const SKLON = 12 * Math.PI / 180; // motor je nakloněný dozadu (vršek k přepážce)
export const DIF = [.853, .335]; // osa diferenciálu a vnitřních kloubů poloos [x, y]
export const PRIRUBA_P = .032, PRIRUBA_L = .235; // z roviny, kde se příruba převodovky potkává s vnitřním kloubem pravé a levé poloosy
export const VYFUK0 = { p: [1.060, .335, -.050], d: [.80, -.60, 0], r: .030 }; // konec katalyzátoru / filtru částic u motoru, tady navazuje přední výfuková trubka
export const VZPERA = [1.012, .205, .089]; // střed pouzdra kyvné vzpěry v nápravnici
export const RIZENI_PREPAZKA = [1.270, .500, .340]; // kde sloupek řízení prochází přepážkou
export const NAPRAVNICE = { predni: [.945, .235, .4375], konzoly: [1.214, .195, .200] }; // šrouby nápravnice ke karoserii (levá strana)
export const TLUMIC = [.950, .800, .548]; // střed horního uložení předního tlumiče
export const PODELNIK = { zVnitrni: .413, zVnejsi: .505, xKonec: .290, yHorni: .585, ySpodni: .487 }; // přední podélníky
export const ULOZENI_P = [.680, .590, -.470], ULOZENI_L = [.720, .590, .465]; // střed uložení motoru (pravý podélník) a převodovky (levý podélník), y = horní plocha podélníku
export const FILTR = [.450, .690, .330]; // střed skříně vzduchového filtru, asi .24 (x) × .20 (y) × .33 (z)

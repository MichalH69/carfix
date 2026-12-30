// Sestaví Octavii III (liftback před faceliftem, 2013 až 2016) z oddílů, které kreslí jednotlivé soubory.
// Osy: x = od předního nárazníku dozadu, y = nahoru, +z = levá strana vozu. Jednotky: metry.
import * as THREE from 'three';
import { kit, naraz } from './stavba.js';
import { materials } from './latky.js';
import { KP, KZ } from './rozmery.js';
import { MOTORY_PODLE_ID } from './motory-udaje.js';
export { studio } from './latky.js';
// Oddíly auta v pořadí, v jakém se skládají: [soubor, funkce (K, m, o), hláška]. Má-li soubor i funkci s příponou Kroky (function*), skládá se po krocích. Motor má soubor podle údajů o motoru a funkci MOTOR[id], hadice dostanou navíc místa napojení (PORTY) ze všech oddílů.
const ODDILY = {
  podvozek: ['podvozek.js', 'podvozek', 'Skládám podvozek…'], kola: ['podvozek.js', 'kolo', 'Skládám kola…'], podlaha: ['podlaha.js', 'podlaha', 'Skládám podlahu…'],
  interier: ['interier.js', 'interier', 'Skládám palubní desku…'], sedadla: ['sedadla.js', 'sedadla', 'Skládám sedadla…'],
  motor: [m => m.soubor, 'MOTOR', 'Skládám motor…'], prevodovka: ['prevodovky.js', 'prevodovka', 'Skládám převodovku…'], prostor: ['prostor.js', 'prostor', 'Skládám motorový prostor…'], vyfuk: ['vyfuk.js', 'vyfuk', 'Skládám výfuk…'],
  hadice: ['hadice.js', 'hadice', 'Skládám hadice a kabely…']
};
const MOTORY = Object.values(MOTORY_PODLE_ID), soubor = (jm, m) => { const f = ODDILY[jm][0]; return typeof f === 'function' ? f(m) : f; };
// Chybějící nebo rozbitý soubor stránku nezastaví: ohlásí se v konzoli a auto se složí bez něj.
const moduly = new Map();
await Promise.all([...new Set(['karoserie.js', ...Object.keys(ODDILY).flatMap(jm => MOTORY.map(m => soubor(jm, m)))])].map(async f => { try { moduly.set(f, await import('./' + f)); } catch (e) { moduly.set(f, {}); console.warn(`Soubor ${f} chybí nebo nejde načíst: ${e.message}`); } }));
export const UMI = MOTORY.filter(m => moduly.get(m.soubor).MOTOR?.[m.id]).map(m => m.id); // motory, které už jdou postavit; stránka nabízí jen je
export const CHYBI = [...moduly].filter(([, x]) => !Object.keys(x).length).map(([f]) => f);
// pustí prohlížeč ke slovu, aby stránka při skládání nezamrzla a stihla překreslit hlášku; na skryté kartě nečeká na snímek
const oddech = () => new Promise(r => { const t = setTimeout(r, 50); globalThis.requestAnimationFrame?.(() => { clearTimeout(t); setTimeout(r, 0); }); });
// složí díl po krocích a prohlížeč pustí ke slovu, jen když už skládání trvá moc dlouho
async function poKrocich(g) { if (typeof g?.next !== 'function') return g; let k, t = performance.now(); while (!(k = g.next()).done) if (performance.now() - t > 40) { await oddech(); t = performance.now(); } return k.value; }
// Údaje o motoru, které si pamatují, na co se stavba ptala. Hotový oddíl pak poslouží každému motoru, který se v tom shoduje (stejná náprava, brzdy, počet rychlostí…).
function sleduj(m, o) {
  const cteno = new Map(), hlidej = (t, z) => new Proxy(t, { get: (t, k) => { if (typeof k === 'string') cteno.set(z + k, t[k]); return t[k]; }, has: (t, k) => { cteno.set(z + String(k), t[k]); return k in t; }, ownKeys: t => { for (const k in t) cteno.set(z + k, t[k]); return Reflect.ownKeys(t); } });
  return { m: hlidej(m, 'm.'), o: hlidej(o, 'o.'), cteno };
}
const sedi = (v, m, o) => [...v.cteno].every(([k, x]) => (k[0] === 'm' ? m : o)[k.slice(2)] === x);

// Plato je vpředu na čepech a vzadu visí na dvou šňůrkách na víku kufru, které ho zvedá: osa čepů, úchyt na platu, úchyt na zavřeném víku, délka šňůrky.
const PLATO = { O: [3.572, .945], U: [4.075, .963, .470], V: [4.030, 1.105, .505], L: .30 };
function zavesPlata(plato, latka) {
  const { O, U, V, L } = PLATO, g = new THREE.Group(), smer = new THREE.Vector3(), svisle = new THREE.Vector3(0, 1, 0), snurky = [1, -1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.0018, .0018, 1, 6), latka); g.add(m); return m; }); let posl; g.userData.id = 'plato'; plato.parent.add(g); plato.userData.kusy = [g];
  const oto = ([ox, oy], [x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c, z]; }, dal = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  return viko => {
    const u = viko.rotation.z; if (u === posl) return; posl = u; const o = viko.getWorldPosition(new THREE.Vector3()), W = oto([o.x, o.y], V, u); let a = 0;
    if (dal(oto(O, U, 0), W) > L) for (let b = 1.25, i = 0; i < 24; i++) { const m = (a + b) / 2; if (dal(oto(O, U, m), W) > L) a = m; else b = m; }
    const C = oto(O, U, a), p = oto(O, [0, 0, 0], a); plato.rotation.z = a; plato.position.set(p[0], p[1], 0);
    snurky.forEach((m, i) => { const s = i ? -1 : 1; smer.set(W[0] - C[0], W[1] - C[1], s * (W[2] - C[2])); m.scale.y = smer.length(); m.position.set((W[0] + C[0]) / 2, (W[1] + C[1]) / 2, s * (W[2] + C[2]) / 2); m.quaternion.setFromUnitVectors(svisle, smer.normalize()); });
  };
}
async function stahni(url, stav) { // model je GLB uložené jako base64 v JSON poli, aby se načetlo i přes veřejný odkaz
  const res = await fetch(url); if (!res.ok) throw new Error('model ' + res.status);
  const rd = res.body.getReader(), kusy = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; kusy.push(value); n += value.length; stav?.({ mb: n / 1e6 }); }
  const s = atob(JSON.parse(await new Blob(kusy).text())[0]), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  return b.buffer;
}
export async function buildCar(url, kw, o = {}, stav) {
  const M = materials(), car = new THREE.Group(), parts = {}, telo = { root: new THREE.Group(), groups: {} }, pivots = {}, nyni = {}, sklad = Object.fromEntries(Object.keys(ODDILY).map(jm => [jm, []])); let prop = null, zadani = 0, plato = null;
  const krok = async t => { stav?.({ krok: t }); await oddech(); };
  const dokresli = (K, root, groups) => { for (const id in K.parts) for (const mt in K.parts[id]) if (!M[mt]) { console.warn(`Neznámý materiál ${mt} v dílu ${id}`); M[mt] = M.grey; } return K.finish(root, groups); };
  // jeden oddíl auta; když se v něm něco pokazí, ohlásí to a nechá, co se stihlo nakreslit
  function* postav(jm, m, o) {
    const x = moduly.get(soubor(jm, m)), n = ODDILY[jm][1], e = x[n + 'Kroky'] || x[n], f = jm === 'motor' ? e?.[m.id] : e, K = kit(M), s = sleduj(m, o), root = new THREE.Group(), groups = {};
    if (jm === 'motor') s.cteno.set('m.id', m.id);
    try { const g = f?.(K, s.m, s.o, jm === 'hadice' ? Object.fromEntries(Object.keys(ODDILY).map(q => [q, moduly.get(soubor(q, m)).PORTY])) : undefined); if (typeof g?.next === 'function') yield* g; } catch (q) { console.warn(`Oddíl ${jm} se u motoru ${m.id} nepostavil celý:`, q.stack || q); }
    yield;
    if (jm !== 'kola' || !f) dokresli(K, root, groups);
    else { const vzor = new THREE.Group(); dokresli(K, vzor, {}); // jedno kolo na čtyřech místech
      for (const [n, S] of [['predni', KP], ['zadni', KZ]]) for (const z of [1, -1]) { const id = `kolo-${n}-${z > 0 ? 'L' : 'R'}`, g = groups[id] = new THREE.Group(); g.position.set(S[0], S[1], z * S[2]); if (z < 0) g.rotation.y = Math.PI; g.name = g.userData.id = id; vzor.traverse(q => { if (q.isMesh) { const c = new THREE.Mesh(q.geometry, q.material); c.castShadow = q.castShadow; c.receiveShadow = true; g.add(c); } }); root.add(g); } }
    return { root, groups, cteno: s.cteno, soubor: soubor(jm, m) };
  }
  // poslední tři podoby každého oddílu zůstávají v paměti
  const najdi = (jm, m, o) => { const a = sklad[jm], i = a.findIndex(v => sedi(v, m, o)); return i < 0 ? null : (a.push(...a.splice(i, 1)), a.at(-1)); };
  const uloz = (jm, v) => { const a = sklad[jm]; a.push(v); while (a.length > 3) a.splice(a.findIndex(q => q !== nyni[jm]), 1)[0].root.traverse(q => q.geometry?.dispose()); return v; };
  const zadej = (kw, o) => { const m = MOTORY_PODLE_ID[kw]; return [m, { ...o, ac: !!(o.ac || m.klima) }]; };
  async function priprav(kw, volba = {}, hlas) { // sestaví auto pro daný motor po kouskách do paměti, aby se stránka nezasekla; false = mezitím přišlo jiné zadání
    const [m, o] = zadej(kw, volba), n = ++zadani;
    for (const jm in ODDILY) { if (najdi(jm, m, o)) continue; if (hlas) await krok(ODDILY[jm][2]); else await oddech(); if (n !== zadani) return false; uloz(jm, await poKrocich(postav(jm, m, o))); }
    return n === zadani;
  }
  function motor(kw, volba = {}) { // ukáže auto s daným motorem; co není připravené, sestaví najednou
    const [m, o] = zadej(kw, volba);
    for (const jm in ODDILY) { const v = najdi(jm, m, o) || uloz(jm, naraz(postav(jm, m, o))); if (nyni[jm] === v) continue; if (nyni[jm]) car.remove(nyni[jm].root); car.add(v.root); nyni[jm] = v; }
    const sed = nyni.sedadla; if (pivots.hatch && sed.groups.plato) (sed.zaves ||= zavesPlata(sed.groups.plato, M.black))(pivots.hatch.g); plato = sed.zaves || null;
    for (const id in parts) delete parts[id]; // díl složený z víc souborů se vybírá a schovává celý: první kus drží seznam ostatních
    for (const { groups } of [telo, ...Object.values(nyni)]) for (const id in groups) { const g = groups[id], k = g.userData.kusy || []; if (parts[id]) parts[id].userData.dalsi.push(g, ...k); else { parts[id] = g; g.userData.dalsi = [...k]; } }
    return api;
  }
  const api = {
    car, parts, pivots, M, motor, priprav, oddily: () => ({ karoserie: { soubor: 'karoserie.js', groups: telo.groups }, ...Object.fromEntries(Object.entries(nyni).map(([jm, v]) => [jm, { soubor: v.soubor, groups: v.groups }])) }), // oddily: co který soubor nakreslil, pro zkoušky
    setOpen(name, on) { if (pivots[name]) pivots[name].to = on ? 1 : 0; },
    vCili(fn) { const z = Object.values(pivots).map(p => [p.g, p.axis, p.g.rotation[p.axis], p.angle * p.to]); for (const [g, o, , a] of z) { g.rotation[o] = a; g.updateWorldMatrix(true, true); } try { return fn(); } finally { for (const [g, o, a] of z) { g.rotation[o] = a; g.updateWorldMatrix(true, true); } } }, // zavolá fn, jako by dveře, kapota a kufr už dojely tam, kam teprve jedou
    step(dt) {
      let busy = false; for (const k in pivots) { const p = pivots[k], d = p.to - p.t; if (Math.abs(d) > 1e-3) { p.t += Math.sign(d) * Math.min(Math.abs(d), dt * 1.6); busy = true; } else p.t = p.to; const e = p.t * p.t * (3 - 2 * p.t); p.g.rotation[p.axis] = p.angle * e; if (p.spara) p.spara.visible = p.t < .002 && parts[{ bonnet: 'kapota', hatch: 'kufr' }[k] || k]?.visible !== false; }
      plato?.(pivots.hatch.g); if (prop && parts['vzpera-kapoty']) { const stoji = pivots.bonnet.t > .985, je = parts['vzpera-kapoty'].visible; prop.stoji.visible = je && stoji; prop.slozena.visible = je && !stoji; } return busy;
    }
  };
  await krok('Skládám karoserii…');
  const { nactiPlechy, karoserie } = moduly.get('karoserie.js'); let bin = null; if (karoserie) try { bin = await stahni(url, stav); } catch (e) { console.warn('Karoserie se nestáhla:', e.message); }
  if (bin) try { const K = kit(M), r = await poKrocich(karoserie(K, await nactiPlechy(bin), telo.root)), G = r.groups; Object.assign(pivots, r.pivots); for (const k in pivots) { pivots[k].t ??= 0; pivots[k].to ??= 0; } prop = G.__vzpera || null; delete G.__vzpera; telo.groups = dokresli(K, telo.root, G); if (prop) { (telo.groups['vzpera-kapoty'] ||= new THREE.Group()).userData.kusy = [prop.slozena, prop.stoji]; for (const q of [prop.slozena, prop.stoji]) q.userData.sam = 1; } } catch (e) { console.warn('Karoserie se nesložila celá:', e.stack || e); } // sam = o viditelnost kusu se stará step()
  car.add(telo.root);
  await priprav(kw, o, true); return motor(kw, o);
}

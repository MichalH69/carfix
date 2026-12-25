// Sestaví Octavii II po faceliftu (liftback, 11/2008 až 2013): karoserie, interiér, společný podvozek, kola a motorový prostor podle zvoleného motoru.
// Osy: x = od předního nárazníku dozadu, y = nahoru, +z = levá strana vozu. Jednotky: metry.
import * as THREE from 'three';
import { kit } from './stavba.js';
import { materials } from './latky.js';
import { nactiPlechy, karoserie } from './karoserie.js';
import { interier } from './interier.js';
import { podvozek, kolo, KP, KZ } from './podvozek.js';
import { P as PROSTOR, pridejProstor } from './prostor.js';
import { PODVOZEK, pridejVyfuk } from './vyfuk.js';
import { STAVBA as BENZIN } from './motory.js';
import { STAVBA as DIESEL } from './diesel.js';
import tsi12 from './tsi12.js';
import tsi14 from './tsi14.js';
import cr16 from './cr16.js';
import cr20 from './cr20.js';
export { studio } from './latky.js';
// Do faceliftu nepatří 1.4 55 kW ani staré 2.0 TDI PD.
const bez = (S, ...ven) => Object.fromEntries(Object.entries(S).filter(([k]) => !ven.includes(k)));
const MOTOR = { ...bez(BENZIN, '14-55'), ...bez(DIESEL, 'd20-103') };
// motory ze samostatných souborů: { id, stavba(K, o), prostor: údaje pro pridejProstor, vyfuk: údaje pro pridejVyfuk }
for (const m of [tsi12, tsi14, cr16, cr20]) if (m) { MOTOR[m.id] = m.stavba; pridejProstor(m.id, m.prostor); pridejVyfuk(m.id, m.vyfuk); }
export const UMI = Object.keys(MOTOR).filter(k => PROSTOR[k] && PODVOZEK[k]); // motory, které jdou postavit celé; stránka nabízí jen je
// pustí prohlížeč ke slovu, aby stránka při skládání nezamrzla a stihla překreslit hlášku; na skryté kartě nečeká na snímek
const oddech = () => new Promise(r => { const t = setTimeout(r, 50); globalThis.requestAnimationFrame?.(() => { clearTimeout(t); setTimeout(r, 0); }); });

async function stahni(url, stav) { // model je GLB uložené jako base64 v JSON poli, aby se načetlo i přes veřejný odkaz
  const res = await fetch(url); if (!res.ok) throw new Error('model ' + res.status);
  const rd = res.body.getReader(), kusy = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; kusy.push(value); n += value.length; stav?.({ mb: n / 1e6 }); }
  const s = atob(JSON.parse(await new Blob(kusy).text())[0]), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  return b.buffer;
}
export async function buildCar(url, kw, o = {}, stav) {
  const bin = await stahni(url, stav), M = materials(), car = new THREE.Group(), stale = {}, parts = {}, motory = new Map(); let pivots, prop, nyni = null, zadani = 0;
  const krok = async t => { stav?.({ krok: t }); await oddech(); };
  await krok('Skládám karoserii…'); { const K = kit(M), root = new THREE.Group(), r = karoserie(K, await nactiPlechy(bin), root); pivots = r.pivots; prop = r.groups.__vzpera; delete r.groups.__vzpera; Object.assign(stale, K.finish(root, r.groups)); stale['vzpera-kapoty'].userData.dalsi = [prop.slozena, prop.stoji]; car.add(root); }
  await krok('Skládám interiér…'); { const K = kit(M); interier(K); Object.assign(stale, K.finish(car)); }
  await krok('Skládám podvozek…'); { const K = kit(M); podvozek(K); Object.assign(stale, K.finish(car)); }
  { const K = kit(M), vzor = new THREE.Group(), site = []; kolo(K); K.finish(vzor); vzor.traverse(m => { if (m.isMesh) site.push(m); }); // kola 15" mají všechny motory stejná
    for (const [jm, S] of [['predni', KP], ['zadni', KZ]]) for (const s of [1, -1]) { const id = `kolo-${jm}-${s > 0 ? 'L' : 'R'}`, g = new THREE.Group(); g.position.set(S[0], S[1], s * S[2]); if (s < 0) g.rotation.y = Math.PI; g.name = g.userData.id = id; for (const m of site) { const c = new THREE.Mesh(m.geometry, m.material); c.castShadow = c.receiveShadow = true; g.add(c); } car.add(g); stale[id] = g; } }
  // motor s příslušenstvím a částí podvozku, která na něm závisí; poslední tři sestavené zůstávají v paměti
  const klic = (kw, o) => kw + (o.ac ? '+ac' : ''), cast = (S, kw, o, m) => { const K = kit(M); S[kw](K, o); K.finish(m.root, m.groups); }, CASTI = [MOTOR, PROSTOR, PODVOZEK], zahod = m => m.root.traverse(q => q.geometry?.dispose());
  const uloz = (k, m) => { motory.set(k, m); if (motory.size > 3) { const [j, v] = motory.entries().next().value; motory.delete(j); zahod(v); } };
  async function priprav(kw, o = {}) { // sestaví motor po kouskách do paměti, aby se stránka nezasekla; false = mezitím přišlo jiné zadání
    const k = klic(kw, o), n = ++zadani; if (motory.has(k)) return true; const m = { root: new THREE.Group(), groups: {} };
    for (const S of CASTI) { await oddech(); if (n !== zadani) { zahod(m); return false; } cast(S, kw, o, m); }
    uloz(k, m); return true;
  }
  function motor(kw, o = {}) { // ukáže motor; není-li připravený, sestaví ho najednou
    const k = klic(kw, o); let m = motory.get(k); if (m) motory.delete(k); else { m = { root: new THREE.Group(), groups: {} }; for (const S of CASTI) cast(S, kw, o, m); }
    uloz(k, m); if (nyni) car.remove(nyni.root); car.add(m.root); nyni = m; M.popisB.visible = M.popisBC.visible = kw[0] !== 'd'; M.popisD.visible = M.popisDC.visible = kw[0] === 'd'; /* nafta má otáčkoměr do 60 */ for (const id in parts) delete parts[id]; Object.assign(parts, stale, m.groups); return api;
  }
  const api = {
    car, parts, pivots, M, motor, priprav, setOpen(name, on) { pivots[name].to = on ? 1 : 0; },
    vCili(fn) { const z = Object.values(pivots).map(p => [p.g, p.axis, p.g.rotation[p.axis], p.angle * p.to]); for (const [g, o, , a] of z) { g.rotation[o] = a; g.updateWorldMatrix(true, true); } try { return fn(); } finally { for (const [g, o, a] of z) { g.rotation[o] = a; g.updateWorldMatrix(true, true); } } }, // zavolá fn, jako by dveře, kapota a kufr už dojely tam, kam teprve jedou
    step(dt) { let busy = false; for (const k in pivots) { const p = pivots[k], d = p.to - p.t; if (Math.abs(d) > 1e-3) { p.t += Math.sign(d) * Math.min(Math.abs(d), dt * 1.6); busy = true; } else p.t = p.to; const e = p.t * p.t * (3 - 2 * p.t); p.g.rotation[p.axis] = p.angle * e; if (p.spara) p.spara.visible = p.t < .002 && parts[{ bonnet: 'kapota', hatch: 'kufr' }[k] || k]?.visible !== false; } const stoji = pivots.bonnet.t > .985, je = stale['vzpera-kapoty'].visible; prop.stoji.visible = je && stoji; prop.slozena.visible = je && !stoji; return busy; }
  };
  await krok('Skládám motor…'); await priprav(kw, o); return motor(kw, o);
}

// Sestaví Octavii I (liftback po faceliftu 08/2000): karoserie, interiér, společný podvozek, kola a motorový prostor podle zvoleného motoru.
// Osy: x = od předního nárazníku dozadu, y = nahoru, +z = levá strana vozu. Jednotky: metry.
import * as THREE from 'three';
import { kit } from './stavba.js';
import { materials } from './latky.js';
import { nactiPlechy, karoserie } from './karoserie.js';
import { interier, PRISTROJE } from './interier.js';
import { zavesPlata } from './interier-kabina.js';
import { podvozek, kolo, KP, KZ } from './podvozek.js';
import { P as PROSTOR } from './prostor.js';
import { PODVOZEK } from './vyfuk.js';
import { STAVBA as M14 } from './motory-14.js';
import { STAVBA as BENZIN } from './motory-benzin.js';
import { STAVBA as T18 } from './motory-18t.js';
import { STAVBA as DIESEL } from './diesel.js';
export { studio } from './latky.js';
const MOTOR = { ...BENZIN, ...T18, ...DIESEL, ...M14 };
export const UMI = Object.keys(MOTOR).filter(k => PROSTOR[k] && PODVOZEK[k]); // motory, které jdou postavit celé; stránka nabízí jen je
// pustí prohlížeč ke slovu, aby stránka při skládání nezamrzla a stihla překreslit hlášku; na skryté kartě nečeká na snímek
const oddech = () => new Promise(r => { const t = setTimeout(r, 50); globalThis.requestAnimationFrame?.(() => { clearTimeout(t); setTimeout(r, 0); }); });
// složí díl po krocích a prohlížeč pustí ke slovu, jen když už skládání trvá moc dlouho
async function poKrocich(g) { let k, t = performance.now(); while (!(k = g.next()).done) if (performance.now() - t > 40) { await oddech(); t = performance.now(); } return k.value; }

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
  const pridej = G => { for (const id in G) if (stale[id]) (stale[id].userData.dalsi ||= []).push(G[id]); else stale[id] = G[id]; }; // díl složený ze dvou souborů (rezerva s nářadím) se vybírá a schovává celý
  await krok('Skládám karoserii…'); { const K = kit(M), root = new THREE.Group(), r = await poKrocich(karoserie(K, await nactiPlechy(bin), root)); pivots = r.pivots; prop = r.groups.__vzpera; delete r.groups.__vzpera; Object.assign(stale, K.finish(root, r.groups)); stale['vzpera-kapoty'].userData.dalsi = [prop.slozena, prop.stoji]; car.add(root); }
  await krok('Skládám interiér…'); { const K = kit(M); await poKrocich(interier(K, true)); pridej(K.finish(car)); } const plato = zavesPlata(stale.plato, M.knof);
  await krok('Skládám podvozek…'); { const K = kit(M); await poKrocich(podvozek(K)); pridej(K.finish(car)); }
  { const K = kit(M), vzor = new THREE.Group(), site = []; kolo(K); K.finish(vzor); vzor.traverse(m => { if (m.isMesh) site.push(m); }); // kola 15" mají všechny motory stejná
    for (const [jm, S] of [['predni', KP], ['zadni', KZ]]) for (const s of [1, -1]) { const id = `kolo-${jm}-${s > 0 ? 'L' : 'R'}`, g = new THREE.Group(); g.position.set(S[0], S[1], s * S[2]); if (s < 0) g.rotation.y = Math.PI; g.name = g.userData.id = id; for (const m of site) { const c = new THREE.Mesh(m.geometry, m.material); c.castShadow = c.receiveShadow = true; g.add(c); } car.add(g); stale[id] = g; } }
  // motor s příslušenstvím a částí podvozku, která na něm závisí; poslední tři sestavené zůstávají v paměti
  const klic = (kw, o) => kw + (o.ac ? '+ac' : ''), cast = (S, kw, o, m) => { const K = kit(M); S[kw](K, o); K.finish(m.root, m.groups); }, CASTI = [MOTOR, PROSTOR, PODVOZEK, PRISTROJE], zahod = m => m.root.traverse(q => q.geometry?.dispose());
  const uloz = (k, m) => { motory.set(k, m); if (motory.size > 3) { const [j, v] = motory.entries().next().value; motory.delete(j); zahod(v); } };
  async function priprav(kw, o = {}) { // sestaví motor po kouskách do paměti, aby se stránka nezasekla; false = mezitím přišlo jiné zadání
    const k = klic(kw, o), n = ++zadani; if (motory.has(k)) return true; const m = { root: new THREE.Group(), groups: {} };
    for (const S of CASTI) { await oddech(); if (n !== zadani) { zahod(m); return false; } cast(S, kw, o, m); }
    uloz(k, m); return true;
  }
  function motor(kw, o = {}) { // ukáže motor; není-li připravený, sestaví ho najednou
    const k = klic(kw, o); let m = motory.get(k); if (m) motory.delete(k); else { m = { root: new THREE.Group(), groups: {} }; for (const S of CASTI) cast(S, kw, o, m); }
    uloz(k, m); if (nyni) car.remove(nyni.root); car.add(m.root); nyni = m; for (const id in parts) delete parts[id]; Object.assign(parts, stale, m.groups); return api;
  }
  const api = {
    car, parts, pivots, M, motor, priprav, setOpen(name, on) { pivots[name].to = on ? 1 : 0; },
    vCili(fn) { const z = Object.values(pivots).map(p => [p.g, p.axis, p.g.rotation[p.axis], p.angle * p.to]); for (const [g, o, , a] of z) { g.rotation[o] = a; g.updateWorldMatrix(true, true); } try { return fn(); } finally { for (const [g, o, a] of z) { g.rotation[o] = a; g.updateWorldMatrix(true, true); } } }, // zavolá fn, jako by dveře, kapota a kufr už dojely tam, kam teprve jedou
    step(dt) { let busy = false; for (const k in pivots) { const p = pivots[k], d = p.to - p.t; if (Math.abs(d) > 1e-3) { p.t += Math.sign(d) * Math.min(Math.abs(d), dt * 1.6); busy = true; } else p.t = p.to; const e = p.t * p.t * (3 - 2 * p.t); p.g.rotation[p.axis] = p.angle * e; if (p.spara) p.spara.visible = p.t < .002 && parts[{ bonnet: 'kapota', hatch: 'kufr' }[k] || k]?.visible !== false; } plato(pivots.hatch.g); const stoji = pivots.bonnet.t > .985, je = stale['vzpera-kapoty'].visible; prop.stoji.visible = je && stoji; prop.slozena.visible = je && !stoji; return busy; }
  };
  await krok('Skládám motor…'); await priprav(kw, o); return motor(kw, o);
}

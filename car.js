// Sestaví Fabii I: karoserie, interiér, společný podvozek, kola a motorový prostor podle zvoleného motoru.
// Osy: x = od předního nárazníku dozadu, y = nahoru, +z = levá strana vozu. Jednotky: metry.
import * as THREE from 'three';
import { kit } from './stavba.js';
import { materials } from './latky.js';
import { nactiPlechy, karoserie } from './karoserie.js';
import { interier } from './interier.js';
import { podvozek, kolo, KP, KZ } from './podvozek.js';
import { P as PROSTOR } from './prostor.js';
import { PODVOZEK } from './vyfuk.js';
import { STAVBA as M16 } from './motory.js';
import { STAVBA as M12 } from './motory12.js';
import { STAVBA as M8 } from './motory14.js';
import { STAVBA as MD } from './diesel.js';
export { studio } from './latky.js';
const MOTOR = { ...M16, ...M12, ...M8, ...MD }, oddech = () => new Promise(r => setTimeout(r, 0));

async function stahni(url, stav) { // model je GLB uložené jako base64 v JSON poli, aby se načetlo i přes veřejný odkaz
  const res = await fetch(url); if (!res.ok) throw new Error('model ' + res.status);
  const rd = res.body.getReader(), kusy = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; kusy.push(value); n += value.length; stav?.({ mb: n / 1e6 }); }
  return Uint8Array.from(atob(JSON.parse(await new Blob(kusy).text())[0]), c => c.charCodeAt(0)).buffer;
}
export async function buildCar(url, kw, o = {}, stav) {
  const bin = await stahni(url, stav), M = materials(), car = new THREE.Group(), stale = {}, parts = {}, motory = new Map(), kola = {}; let pivots, prop, nyni = null, velka = false;
  stav?.({ krok: 'Skládám auto…' }); await oddech();
  { const K = kit(M), root = new THREE.Group(), r = karoserie(K, await nactiPlechy(bin), root); pivots = r.pivots; prop = r.groups.__vzpera; delete r.groups.__vzpera; Object.assign(stale, K.finish(root, r.groups)); stale['vzpera-kapoty'].userData.dalsi = [prop.slozena, prop.stoji]; car.add(root); }
  await oddech(); { const K = kit(M); interier(K); Object.assign(stale, K.finish(car)); }
  await oddech(); { const K = kit(M); podvozek(K); Object.assign(stale, K.finish(car)); }
  for (const [jm, S] of [['predni', KP], ['zadni', KZ]]) for (const s of [1, -1]) { const id = `kolo-${jm}-${s > 0 ? 'L' : 'R'}`, g = new THREE.Group(); g.position.set(S[0], S[1], s * S[2]); if (s < 0) g.rotation.y = Math.PI; g.name = g.userData.id = id; for (const m of sadaKol(false)) { const c = new THREE.Mesh(m.geometry, m.material); c.castShadow = c.receiveShadow = true; g.add(c); } car.add(g); stale[id] = g; }
  // kola 14", motor 96 kW má větší brzdy a potřebuje 15": tvar ráfku i krytu se roztáhne od středu, vnější průměr pneumatiky zůstává
  function sadaKol(velka) {
    if (!kola[velka]) { const K = kit(M), vzor = new THREE.Group(); if (velka) K.posun = (x, y) => { const r = Math.hypot(x, y), d = .0127 * Math.max(0, Math.min(1, (r - .100) / .055, (.260 - r) / .0515)); return r ? [x * d / r, y * d / r, 0] : [0, 0, 0]; }; kolo(K); K.finish(vzor); kola[velka] = []; vzor.traverse(m => { if (m.isMesh) kola[velka].push(m); }); }
    return kola[velka];
  }
  // motor s příslušenstvím a částí podvozku, která na něm závisí; poslední tři sestavené zůstávají v paměti
  function motor(kw, o = {}) {
    const klic = kw + (o.ac ? '+ac' : ''); let m = motory.get(klic);
    if (!m) { const K = kit(M), root = new THREE.Group(); MOTOR[kw](K, o); PROSTOR[kw](K, o); PODVOZEK[kw](K, o); m = { root, groups: K.finish(root) }; } else motory.delete(klic);
    motory.set(klic, m); if (motory.size > 3) { const [k, v] = motory.entries().next().value; motory.delete(k); v.root.traverse(q => q.geometry?.dispose()); }
    if (nyni) car.remove(nyni.root); car.add(m.root); nyni = m; for (const k in parts) delete parts[k]; Object.assign(parts, stale, m.groups);
    if (velka !== (kw === 'd19-96')) { velka = !velka; const n = sadaKol(velka); for (const k in stale) if (k.startsWith('kolo-')) stale[k].children.forEach((c, i) => { c.geometry = n[i].geometry; }); }
    return api;
  }
  const api = {
    car, parts, pivots, M, motor, setOpen(name, on) { pivots[name].to = on ? 1 : 0; },
    step(dt) { let busy = false; for (const k in pivots) { const p = pivots[k], d = p.to - p.t; if (Math.abs(d) > 1e-3) { p.t += Math.sign(d) * Math.min(Math.abs(d), dt * 1.6); busy = true; } else p.t = p.to; const e = p.t * p.t * (3 - 2 * p.t); p.g.rotation[p.axis] = p.angle * e; if (p.spara) p.spara.visible = p.t < .002; } const stoji = pivots.bonnet.t > .985, je = stale['vzpera-kapoty'].visible; prop.stoji.visible = je && stoji; prop.slozena.visible = je && !stoji; return busy; }
  };
  await oddech(); return motor(kw, o);
}

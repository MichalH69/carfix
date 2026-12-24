// Vyrenderuje obrázky auta pro dlaždice výběru: nahled-zepredu.webp (značka), nahled-zboku.webp (model) a nahled-zezadu.webp (typ).
// Spuštění z kořene webu:  node zdroj/nahledy.cjs fabia-3d [složka balíčku three@0.170.0]
// Auto otevře na jeho vlastní stránce a vyfotí ho s průhledným pozadím. Stránka auta k tomu musí mít window.__t = { THREE, car, ... } a car.js vyvážet studio.
// Druhý parametr je potřeba jen tam, kde není přístup na cdn.jsdelivr.net (npm pack three@0.170.0 a rozbalit).
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const web = path.resolve(__dirname, '..'), [slozka, three] = process.argv.slice(2);
if (!slozka || !fs.existsSync(path.join(web, slozka, 'index.html'))) { console.error('Použití: node zdroj/nahledy.cjs <složka auta> [složka balíčku three]'); process.exit(1); }
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp' };
// směr, ze kterého se auto fotí (x = od předku dozadu, y = nahoru, z = doleva), počítaný od středu auta
const POHLEDY = { zepredu: [-1, .22, .95], zboku: [-.10, .10, 1], zezadu: [1, .27, .95] };

(async () => {
  const server = http.createServer((q, s) => {
    const f = path.join(web, decodeURIComponent(new URL(q.url, 'http://x').pathname));
    if (!f.startsWith(web + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); }
    s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const p = await b.newPage({ viewport: { width: 400, height: 300 } });
    p.on('pageerror', e => console.error('Chyba na stránce:', e.message));
    if (three) await p.route('https://cdn.jsdelivr.net/npm/three@*/**', r => r.fulfill({ path: path.join(three, new URL(r.request().url()).pathname.replace(/^\/npm\/three@[^/]+\//, '')), contentType: 'text/javascript', headers: { 'Access-Control-Allow-Origin': '*' } }));
    await p.route('https://fonts.googleapis.com/**', r => r.abort());
    await p.goto(`http://127.0.0.1:${server.address().port}/${slozka}/index.html`);
    await p.waitForFunction('window.__ready', null, { timeout: 180000 });
    const obr = await p.evaluate(async pohledy => {
      const { THREE: T, car } = window.__t, { studio } = await import(new URL('./car.js', document.baseURI).href);
      const W = 1280, H = 720, S = 2; // kreslí se dvakrát větší a pak zmenší, aby byly hrany hladké
      const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(W * S, H * S, false); r.setClearColor(0, 0);
      r.shadowMap.enabled = true; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = .95;
      const scena = new T.Scene(); studio(r, scena); scena.add(car.car); car.step(9); car.car.updateMatrixWorld(true);
      const zem = new T.Mesh(new T.CircleGeometry(30, 64), new T.ShadowMaterial({ opacity: .22 })); zem.rotation.x = -Math.PI / 2; zem.receiveShadow = true; scena.add(zem);
      const body = [], v = new T.Vector3(); // vrcholy auta, podle nich se záběr přesně ořízne
      car.car.traverseVisible(o => { if (!o.isMesh) return; const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i += 7) body.push(v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).clone()); });
      const box = new T.Box3().setFromPoints(body), stred = box.getCenter(new T.Vector3()), roz = box.getSize(new T.Vector3()), delka = roz.x, out = {};
      scena.traverse(o => { if (o.isDirectionalLight && o.castShadow) o.position.x = o.target.position.x - .4; }); // stín padá za auto, ne ven ze záběru
      { // měkký stín přímo pod autem, bez něj auto vypadá, že se vznáší
        const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), kx = 1024 / (delka * 1.3), kz = 512 / (roz.z * 1.5);
        g.fillStyle = '#000'; for (const [mez, b, a] of [[.02, 34, .55], [.12, 14, .5]]) { const w = (delka - 2 * mez) * kx, h = (roz.z * .9 - 2 * mez) * kz; g.filter = `blur(${b}px)`; g.globalAlpha = a; g.beginPath(); g.roundRect(512 - w / 2, 256 - h / 2, w, h, 60); g.fill(); }
        const m = new T.Mesh(new T.PlaneGeometry(delka * 1.3, roz.z * 1.5), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.set(stred.x, .002, stred.z); scena.add(m);
      }
      for (const [jm, d] of Object.entries(pohledy)) {
        const cam = new T.PerspectiveCamera(30, W / H, .1, 60); cam.position.set(...d).normalize().multiplyScalar(delka * 2.1).add(stred); cam.lookAt(stred); cam.updateMatrixWorld(true);
        const e = new T.Box2(); for (const q of body) { v.copy(q).project(cam); e.expandByPoint(new T.Vector2((v.x + 1) / 2 * W, (1 - v.y) / 2 * H)); }
        const s = e.getSize(new T.Vector2()), k = Math.max(s.x / (W * .90), s.y / (H * .84)), w = W * k, h = H * k; // auto vyplní 90 % šířky a stojí kousek nad spodním okrajem
        cam.setViewOffset(W, H, e.min.x + s.x / 2 - w / 2, e.max.y + h * .10 - h, w, h);
        r.shadowMap.needsUpdate = true; r.render(scena, cam);
        const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(r.domElement, 0, 0, W, H);
        g.globalCompositeOperation = 'destination-in'; for (const [x, y, o] of [[W, 0, .045], [0, H, .08]]) { const m = g.createLinearGradient(0, 0, x, y); m.addColorStop(0, y ? '#000' : '#0000'); m.addColorStop(o, '#000'); m.addColorStop(1 - o, '#000'); m.addColorStop(1, '#0000'); g.fillStyle = m; g.fillRect(0, 0, W, H); } // stín se u okrajů ztratí, neusekne se
        out[jm] = c.toDataURL('image/webp', .86);
      }
      return out;
    }, POHLEDY);
    for (const [jm, d] of Object.entries(obr)) { const f = path.join(web, slozka, `nahled-${jm}.webp`); fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); console.log(path.relative(web, f), (fs.statSync(f).size / 1024).toFixed(0) + ' kB'); }
  } finally { await b.close(); server.close(); }
})().catch(e => { console.error(e); process.exit(1); });

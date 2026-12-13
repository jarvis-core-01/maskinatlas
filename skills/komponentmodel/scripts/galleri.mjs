// Galleri: tegner alle komponentmodeller (eller dem, du vælger) fra faste vinkler, med labels som på siden, og gemmer
// billederne som PNG. Bruges til at se hele samlingen ens igennem og til at tjekke en ny model, før den committes.
//
//   node galleri.mjs <repo> <udmappe> [--port 4331] [id ...]
//
// Scriptet starter en lille server. Åbn http://localhost:<port>/ i browseren (i Claude-appen: preview_start med url,
// eller navigate). Siden tegner hver model, sender billederne tilbage, og scriptet gemmer dem og stopper, når alt er
// gemt. Den kører også i en skjult fane, men hurtigst, når fanen er fremme.
//
// For hver model gemmes:
//   <id>-start.png   startkameraet med de labels, siden viser først (laget dele, første gruppe)
//   <id>-lag.png     startkameraet med lagene tryk og effekt slået til (kun hvis modellen har dem)
//   <id>-forfra.png  lige forfra mod snittet uden labels, ortografisk i kendt målestok (pxPrMm i galleri.json):
//                    læg producentens snittegning ovenpå med overlay.py og se, om proportionerne passer
//   <id>-bag.png     skråt bagfra og oppefra uden labels: ydersiden, som ikke er skåret væk
// og kontaktark med seks modeller pr. ark (ark-start-NN.png, ark-lag-NN.png), som kan læses med Read.
// galleri.json har målingerne pr. model:
//   beskaaret   hvilke kanter af startbilledet modellen rører (tom liste: intet er skåret af)
//   fylder      hvor stor en del af billedets bredde eller højde den tegnede model fylder (under cirka 0,5 er den lille)
//   skjulte     labels, hvis ankerpunkt ligger bag en anden del set fra startkameraet (sidens labels vises alligevel)
//   udenfor     labels, hvis ankerpunkt ligger uden for billedet
//   loeftet     labels, der måtte løftes mere end tre labelhøjder for ikke at dække andre (trængsel)
//   dele, trekanter, materialer: hvor detaljeret modellen er
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';

const args = process.argv.slice(2);
const portArg = args.indexOf('--port');
const port = portArg >= 0 ? Number(args.splice(portArg, 2)[1]) : 4331;
const [repo, ud, ...valgte] = args;
if (!repo || !ud) {
  console.error('Brug: node galleri.mjs <repo> <udmappe> [--port 4331] [id ...]');
  process.exit(1);
}
mkdirSync(ud, { recursive: true });
const sti = (p) => resolve(repo, p).replaceAll('\\', '/');
const { build } = createRequire(resolve(repo, 'package.json'))('esbuild');

const indgang = `
import * as THREE from 'three';
import { komponenter } from '${sti('src/komponenter/index.ts')}';
import { lukSnitflader } from '${sti('src/komponenter/snitflader.ts')}';
import begrebsdata from '${sti('src/data/studie/begreber.json')}';
const VALGTE = ${JSON.stringify(valgte)};
const W = 960, H = 720;
const begreber = new Map(begrebsdata.begreber.map((b) => [b.id, b]));
const status = document.querySelector('#status');
const lærred = document.createElement('canvas');
lærred.width = W; lærred.height = H;
const renderer = new THREE.WebGLRenderer({ canvas: lærred, antialias: true, stencil: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.localClippingEnabled = true;
renderer.setClearColor(0x0d1117);
const ark = document.createElement('canvas');
ark.width = W; ark.height = H;
const tegn = ark.getContext('2d');

async function send(navn, canvas) {
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'));
  await fetch('/gem?navn=' + encodeURIComponent(navn), { method: 'POST', body: blob });
}

function navnPå(l) {
  const b = l.begreb ? begreber.get(l.begreb) : null;
  const navn = l.navn ?? b?.t ?? l.id;
  const sym = l.symbol ?? b?.s ?? null;
  return sym ? sym.replace(/_/g, '') + ' ' + navn : navn;
}

// Labels tegnes som på siden: en prik ved ankeret, en streg op og en boks; overlapper en boks en anden, løftes den.
function tegnLabels(model, labels, kam) {
  const p = new THREE.Vector3();
  const synlige = [];
  for (const l of labels) {
    p.copy(model.ankre[l.id]).project(kam);
    if (p.z > 1) continue;
    synlige.push({ l, x: ((p.x + 1) / 2) * W, y: ((1 - p.y) / 2) * H });
  }
  synlige.sort((a, c) => c.y - a.y);
  tegn.font = '600 15px system-ui, sans-serif';
  const placeret = [];
  let løftet = 0;
  for (const s of synlige) {
    const tekst = navnPå(s.l);
    const bredde = tegn.measureText(tekst).width + 16, højde = 24;
    const v = s.x - bredde / 2, hø = s.x + bredde / 2;
    let bund = s.y - 12;
    for (let i = 0; i < 20; i++) {
      const ramt = placeret.find((r) => v < r.h + 4 && hø > r.v - 4 && bund > r.o - 4 && bund - højde < r.n + 4);
      if (!ramt) break;
      bund = ramt.o - 4;
    }
    if (s.y - 12 - bund > 3 * højde) løftet++;
    placeret.push({ v, h: hø, o: bund - højde, n: bund });
    tegn.strokeStyle = '#6ea8fe'; tegn.lineWidth = 1.5;
    tegn.beginPath(); tegn.moveTo(s.x, s.y); tegn.lineTo(s.x, bund); tegn.stroke();
    tegn.fillStyle = '#6ea8fe'; tegn.beginPath(); tegn.arc(s.x, s.y, 4, 0, 7); tegn.fill();
    tegn.fillStyle = 'rgba(13,17,23,0.92)'; tegn.strokeStyle = '#3a4250';
    tegn.beginPath(); tegn.roundRect(v, bund - højde, bredde, højde, 6); tegn.fill(); tegn.stroke();
    tegn.fillStyle = '#e6edf3'; tegn.fillText(tekst, v + 8, bund - 7);
  }
  return løftet;
}

// Er ankeret skjult bag en anden del? Stråle fra kameraet; træf i den bortskårne del tæller ikke.
function skjult(model, punkt, kam) {
  const ret = punkt.clone().sub(kam.position);
  const afstand = ret.length();
  const ray = new THREE.Raycaster(kam.position, ret.normalize(), 0.01, afstand);
  for (const hit of ray.intersectObject(model.gruppe, true)) {
    if (!hit.object.isMesh) continue; // linjer og punkter: three.js rammer dem på en hel enheds afstand
    let synlig = true;
    for (let o = hit.object; o; o = o.parent) if (!o.visible) synlig = false;
    if (!synlig) continue;
    const mat = Array.isArray(hit.object.material) ? hit.object.material[0] : hit.object.material;
    const planer = mat?.clippingPlanes ?? [];
    const ude = planer.map((pl) => pl.distanceToPoint(hit.point) < 0);
    const klippet = planer.length && (mat.clipIntersection ? ude.every(Boolean) : ude.some(Boolean));
    if (klippet || mat?.transparent) continue;
    // Et anker midt inde i sin egen del (en fjeder, et hjul) har delens overflade lige foran sig; det tæller ikke.
    return afstand - hit.distance > Math.max(0.3, afstand * 0.05);
  }
  return false;
}

// Hvor modellen faktisk er tegnet i startbilledet (før labels): de pixels, der ikke er baggrund. Rører de billedets
// kant, er modellen beskåret; fylder er den største af bredde- og højdeandelen.
function tegnetKasse() {
  const d = tegn.getImageData(0, 0, W, H).data;
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = 4 * (y * W + x);
    if (Math.abs(d[i] - 13) + Math.abs(d[i + 1] - 17) + Math.abs(d[i + 2] - 23) > 24) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
  }
  if (x1 < 0) return { kanter: ['tom'], fylder: 0 };
  const kanter = [];
  if (x0 <= 1) kanter.push('venstre'); if (x1 >= W - 2) kanter.push('højre');
  if (y0 <= 1) kanter.push('top'); if (y1 >= H - 2) kanter.push('bund');
  return { kanter, fylder: Math.round(100 * Math.max((x1 - x0) / W, (y1 - y0) / H)) / 100 };
}

function frigiv(o) {
  o.traverse((x) => {
    x.geometry?.dispose?.();
    const m = x.material;
    for (const mm of Array.isArray(m) ? m : m ? [m] : []) mm.dispose?.();
  });
}

async function kør() {
  const ukendte = VALGTE.filter((id) => !komponenter.some((k) => k.id === id));
  if (ukendte.length) throw new Error('Ukendte id: ' + ukendte.join(', '));
  const liste = VALGTE.length ? komponenter.filter((k) => VALGTE.includes(k.id)) : komponenter;
  const mål = [];
  for (const [i, k] of liste.entries()) {
    status.textContent = (i + 1) + '/' + liste.length + ' ' + k.id;
    // Giv siden et øjeblik til at vise status. Ikke setTimeout: den bremses ned til én gang i minuttet i en skjult fane.
    await new Promise((r) => { const k = new MessageChannel(); k.port1.onmessage = r; k.port2.postMessage(0); });
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f99, 1.6));
    const sol = new THREE.DirectionalLight(0xffffff, 1.8); sol.position.set(4, 6, 5); scene.add(sol);
    const modlys = new THREE.DirectionalLight(0xffffff, 0.6); modlys.position.set(-5, 2, -4); scene.add(modlys);
    let model;
    try {
      model = k.byg(THREE);
    } catch (e) {
      mål.push({ id: k.id, fejl: String(e) });
      continue;
    }
    scene.add(model.gruppe);
    const flader = lukSnitflader(model.gruppe);
    scene.add(flader);
    // Fejler noget for én model, noteres det, og galleriet går videre med de andre.
    try {
    model.opdater(1.7);
    model.gruppe.updateMatrixWorld(true);
    const kam = new THREE.PerspectiveCamera(35, W / H, 0.05, 100);
    const lagObj = model.lagObjekter ?? {};
    const visLag = (lag) => { for (const [n, os] of Object.entries(lagObj)) for (const o of os ?? []) o.visible = lag.includes(n); };
    const grupper = [...new Set(k.labels.filter((l) => l.lag === 'dele' && l.gruppe).map((l) => l.gruppe))];
    const deleLabels = k.labels.filter((l) => l.lag === 'dele' && (!grupper.length || l.gruppe === grupper[0]));
    const lagLabels = k.labels.filter((l) => l.lag !== 'dele');

    let pixel = null;
    const billede = async (navn, labels, lag, kamera = kam) => {
      visLag(lag);
      renderer.render(scene, kamera);
      tegn.clearRect(0, 0, W, H);
      tegn.drawImage(lærred, 0, 0);
      if (navn === 'start') pixel = tegnetKasse();
      const løftet = labels ? tegnLabels(model, labels, kam) : 0;
      await send(k.id + '-' + navn + '.png', ark);
      return løftet;
    };

    // Startkameraet
    kam.position.set(...model.kamera.position);
    kam.lookAt(new THREE.Vector3(...model.kamera.mål));
    kam.updateMatrixWorld(true);
    const løftet = await billede('start', deleLabels, []);
    if (lagLabels.length || Object.keys(lagObj).length) await billede('lag', lagLabels, Object.keys(lagObj));
    // Målinger i startkameraet (lagene slået fra, som når siden åbner)
    visLag([]);
    // Kun synlige dele: setFromObject tager også de skjulte lag (strømbånd uden for huset) med.
    const kasse = new THREE.Box3();
    model.gruppe.traverse((o) => {
      if (!o.isMesh || !o.geometry) return;
      for (let x = o; x; x = x.parent) if (!x.visible) return;
      o.geometry.computeBoundingBox();
      kasse.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));
    });
    const skjulte = [], udenfor = [];
    for (const l of k.labels) {
      const a = model.ankre[l.id];
      if (!a) continue;
      const pr = a.clone().project(kam);
      if (Math.abs(pr.x) > 1 || Math.abs(pr.y) > 1) udenfor.push(l.id);
      else if (skjult(model, a, kam)) skjulte.push(l.id);
    }
    let dele = 0, trekanter = 0;
    const materialer = new Set();
    model.gruppe.traverse((o) => {
      if (!o.isMesh) return;
      dele++;
      const g = o.geometry;
      trekanter += (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1);
      materialer.add(o.material);
    });

    // Lige forfra mod snittet (fra +z), ortografisk og i kendt målestok, uden labels: til at lægge producentens
    // tegning ovenpå med overlay.py. Billedets midte er kassens midte (forfraMidtMm i galleri.json).
    const midt = kasse.getCenter(new THREE.Vector3());
    const str = kasse.getSize(new THREE.Vector3());
    const r = 0.5 * Math.max(str.x, str.y, str.z);
    const enhPrPx = Math.max(str.x / (W * 0.9), str.y / (H * 0.9));
    const orto = new THREE.OrthographicCamera(-W / 2 * enhPrPx, W / 2 * enhPrPx, H / 2 * enhPrPx, -H / 2 * enhPrPx, 0.01, 4 * r + 20);
    orto.position.set(midt.x, midt.y, midt.z + 2 * r + 5); orto.lookAt(midt); orto.updateMatrixWorld(true);
    await billede('forfra', null, [], orto);
    const pxPrMm = model.enhedPrMm ? Math.round((1000 * model.enhedPrMm) / enhPrPx) / 1000 : null;
    const forfraMidtMm = model.enhedPrMm ? [midt.x, midt.y, midt.z].map((v) => Math.round((10 * v) / model.enhedPrMm) / 10) : null;
    kam.fov = 35; kam.updateProjectionMatrix();
    const afst2 = (r / Math.tan((17.5 * Math.PI) / 180)) * 1.2;
    kam.position.copy(midt).add(new THREE.Vector3(-0.55, 0.55, -0.63).normalize().multiplyScalar(afst2)); kam.lookAt(midt); kam.updateMatrixWorld(true);
    await billede('bag', null, []);

    mål.push({ id: k.id, titel: k.titel, fag: k.fag, beskaaret: pixel.kanter, fylder: pixel.fylder, skjulte, udenfor, loeftet: løftet, labels: k.labels.length, pxPrMm, forfraMidtMm, dele, trekanter: Math.round(trekanter), materialer: materialer.size, lag: Object.keys(lagObj), harLag: Boolean(lagLabels.length || Object.keys(lagObj).length) });
    } catch (e) {
      mål.push({ id: k.id, fejl: String(e) });
    } finally {
      scene.remove(model.gruppe); scene.remove(flader);
      frigiv(model.gruppe); frigiv(flader);
    }
  }

  // Kontaktark: seks modeller pr. ark (3 × 2), hver nedskaleret og med id under
  const tw = 640, th = 480, kol = 3, rk = 2, tekstH = 30;
  for (const slags of ['start', 'lag']) {
    const brug = mål.filter((m) => !m.fejl && (slags === 'start' || m.harLag)).map((m) => m.id);
    for (let n = 0; n * kol * rk < brug.length; n++) {
      const c = document.createElement('canvas');
      c.width = tw * kol; c.height = (th + tekstH) * rk;
      const g = c.getContext('2d');
      g.fillStyle = '#05070a'; g.fillRect(0, 0, c.width, c.height);
      g.font = '600 20px system-ui, sans-serif';
      for (const [j, id] of brug.slice(n * kol * rk, (n + 1) * kol * rk).entries()) {
        const img = new Image();
        img.src = '/fil/' + id + '-' + slags + '.png';
        const ok = await new Promise((r) => { img.onload = () => r(true); img.onerror = () => r(false); });
        const x = (j % kol) * tw, y = Math.floor(j / kol) * (th + tekstH);
        if (ok) g.drawImage(img, x, y + tekstH, tw, th);
        g.fillStyle = '#e6edf3'; g.fillText(id, x + 8, y + 22);
      }
      await send('ark-' + slags + '-' + String(n + 1).padStart(2, '0') + '.png', c);
    }
  }
  await fetch('/faerdig', { method: 'POST', body: JSON.stringify(mål, null, 1) });
  status.textContent = 'Færdig: ' + mål.length + ' modeller';
}
kør().catch((e) => { status.textContent = 'Fejl: ' + e; fetch('/faerdig', { method: 'POST', body: JSON.stringify({ fejl: String(e) }) }); });
`;

const res = await build({
  stdin: { contents: indgang, resolveDir: resolve(repo), loader: 'js' },
  bundle: true,
  format: 'esm',
  write: false,
  loader: { '.json': 'json' },
  logLevel: 'error',
});
const js = res.outputFiles[0].text;
const html = `<!doctype html><meta charset="utf-8"><title>Galleri</title><body style="background:#0d1117;color:#e6edf3;font:16px system-ui"><p id="status">Starter …</p><script type="module" src="/app.js?v=${Date.now()}"></script></body>`;

const server = createServer((req, svar) => {
  const url = new URL(req.url, 'http://x');
  svar.setHeader('Cache-Control', 'no-store'); // ellers genbruger browseren en gammel app.js
  if (req.method === 'GET' && url.pathname === '/') return svar.end(html);
  if (req.method === 'GET' && url.pathname === '/app.js') {
    svar.setHeader('Content-Type', 'text/javascript');
    return svar.end(js);
  }
  if (req.method === 'GET' && url.pathname.startsWith('/fil/')) {
    try {
      svar.setHeader('Content-Type', 'image/png');
      return svar.end(readFileSync(join(ud, url.pathname.slice(5).replace(/[^\w.-]/g, ''))));
    } catch {
      svar.statusCode = 404;
      return svar.end();
    }
  }
  if (req.method === 'POST') {
    const dele = [];
    req.on('data', (d) => dele.push(d));
    req.on('end', () => {
      const data = Buffer.concat(dele);
      if (url.pathname === '/gem') {
        if (!url.searchParams.get('navn')) {
          svar.statusCode = 400;
          return svar.end('navn mangler');
        }
        writeFileSync(join(ud, url.searchParams.get('navn').replace(/[^\w.-]/g, '')), data);
        svar.end('ok');
      } else if (url.pathname === '/faerdig') {
        writeFileSync(join(ud, 'galleri.json'), data);
        svar.end('ok');
        console.log('Færdig. Billeder og galleri.json i', ud);
        setTimeout(() => process.exit(0), 300);
      }
    });
    return;
  }
  svar.statusCode = 404;
  svar.end();
});
server.listen(port, '127.0.0.1', () => console.log(`Galleri klar: åbn http://localhost:${port}/`)); // kun denne computer

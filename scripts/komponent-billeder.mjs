// Komponentbilleder: et lille billede af hver komponentmodel til kortene på /modeller/.
// Scriptet bygger en side med alle modellerne og starter en server på 127.0.0.1. Åbn siden i en almindelig browser
// (med grafikkort, så det går hurtigt). Den tegner hver model fra dens startvinkel uden labels, skærer billedet til
// om modellen og sender det tilbage, og scriptet gemmer det i public/img/komponenter/<id>.webp.
//
//   node scripts/komponent-billeder.mjs           kun de komponenter, der mangler et billede
//   node scripts/komponent-billeder.mjs --alle    tegn alle igen
//
// Åbn derefter http://127.0.0.1:4330/ i Chrome eller Edge (Safari kan ikke gemme WebP fra et canvas).
// Scriptet stopper selv, når siden er færdig; går noget galt, står fejlen på siden, og scriptet stoppes med Ctrl+C.
import { build } from 'esbuild';
import { createServer } from 'node:http';
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const PORT = 4330;
const rod = resolve(import.meta.dirname, '..');
const mappe = resolve(rod, 'public/img/komponenter');
const alle = process.argv.includes('--alle');
mkdirSync(mappe, { recursive: true });

const indgang = `
import * as THREE from 'three';
import { komponenter } from './src/komponenter/index.ts';
import { lukSnitflader } from './src/komponenter/snitflader.ts';

const TEGN = 1024; // modellen tegnes stort og skæres derefter til
const UD = 256; // billedets side i px (vises som 96 px, så der er nok til skærme med høj opløsning)
const MARGEN = 0.06;
const status = document.querySelector('#status');
const fejl = (tekst) => {
  status.textContent = 'Fejl: ' + tekst;
  throw new Error(tekst);
};

const findes = new Set(await (await fetch('/findes')).json());
const liste = komponenter.filter((k) => !findes.has(k.id));
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, stencil: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(TEGN, TEGN, false);
renderer.localClippingEnabled = true;
renderer.setClearColor(0x000000, 0);
const læs = Object.assign(document.createElement('canvas'), { width: TEGN, height: TEGN }).getContext('2d', { willReadFrequently: true });
const ud = Object.assign(document.createElement('canvas'), { width: UD, height: UD });
document.body.append(ud);

for (const [i, k] of liste.entries()) {
  status.textContent = \`\${i + 1} af \${liste.length}: \${k.id}\`;
  // Samme lys som på komponentsiden (src/komponenter/viser.ts)
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f99, 1.6));
  const sol = new THREE.DirectionalLight(0xffffff, 1.8);
  sol.position.set(4, 6, 5);
  scene.add(sol);
  const modlys = new THREE.DirectionalLight(0xffffff, 0.6);
  modlys.position.set(-5, 2, -4);
  scene.add(modlys);
  const model = k.byg(THREE);
  scene.add(model.gruppe);
  scene.add(lukSnitflader(model.gruppe));
  // Som når siden åbner: kun laget "dele" er slået til.
  for (const [lag, objekter] of Object.entries(model.lagObjekter ?? {})) for (const o of objekter ?? []) o.visible = lag === 'dele';
  model.opdater(0);
  scene.updateMatrixWorld(true);

  // Startkameraets retning; afstanden sættes, så hele modellen er med, og billedet skæres til bagefter.
  const kugle = new THREE.Box3().setFromObject(model.gruppe).getBoundingSphere(new THREE.Sphere());
  const mål = new THREE.Vector3(...model.kamera.mål);
  const retning = new THREE.Vector3(...model.kamera.position).sub(mål).normalize();
  const kam = new THREE.PerspectiveCamera(30, 1, 0.01, 100);
  const afstand = (kugle.radius / Math.sin(THREE.MathUtils.degToRad(kam.fov / 2))) * 1.05;
  kam.position.copy(kugle.center).addScaledVector(retning, afstand);
  kam.lookAt(kugle.center);
  kam.near = afstand / 100;
  kam.far = afstand * 4;
  kam.updateProjectionMatrix();
  renderer.render(scene, kam);

  // Skær til om de pixels, modellen dækker, og læg det midt i et kvadrat med lidt luft.
  læs.clearRect(0, 0, TEGN, TEGN);
  læs.drawImage(renderer.domElement, 0, 0);
  const px = læs.getImageData(0, 0, TEGN, TEGN).data;
  let x0 = TEGN, y0 = TEGN, x1 = -1, y1 = -1;
  for (let y = 0; y < TEGN; y++) for (let x = 0; x < TEGN; x++) {
    if (px[(y * TEGN + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  if (x1 < 0) fejl(k.id + ': modellen blev ikke tegnet');
  const side = Math.max(x1 - x0, y1 - y0) * (1 + 2 * MARGEN);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const g = ud.getContext('2d');
  g.clearRect(0, 0, UD, UD);
  g.imageSmoothingQuality = 'high';
  g.drawImage(renderer.domElement, cx - side / 2, cy - side / 2, side, side, 0, 0, UD, UD);
  const blob = await new Promise((r) => ud.toBlob(r, 'image/webp', 0.85));
  if (blob?.type !== 'image/webp') fejl('browseren kan ikke gemme WebP; brug Chrome eller Edge');
  const svar = await fetch('/gem/' + k.id, { method: 'POST', body: blob });
  if (!svar.ok) fejl(k.id + ': ' + (await svar.text()));

  scene.traverse((o) => { o.geometry?.dispose(); for (const m of [o.material].flat()) m?.dispose(); });
  renderer.renderLists.dispose();
}
await fetch('/faerdig', { method: 'POST' });
status.textContent = \`Færdig: \${liste.length} billeder gemt.\`;
`;

const js = (
  await build({
    stdin: { contents: indgang, resolveDir: rod, loader: 'js' },
    bundle: true,
    format: 'esm',
    target: 'es2022',
    write: false,
    logLevel: 'warning',
  })
).outputFiles[0].text;
const html = `<!doctype html><meta charset="utf-8"><title>Komponentbilleder</title>
<body style="font:16px system-ui;background:#f4f3ef"><p id="status">Starter …</p>
<script type="module" src="/side.js"></script>`;

const findes = () => (alle ? [] : readdirSync(mappe).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5)));
let gemt = 0;
const server = createServer((req, res) => {
  const svar = (kode, type, krop) => { res.writeHead(kode, { 'content-type': type }); res.end(krop); };
  if (req.method === 'GET' && req.url === '/') return svar(200, 'text/html; charset=utf-8', html);
  if (req.method === 'GET' && req.url === '/side.js') return svar(200, 'text/javascript; charset=utf-8', js);
  if (req.method === 'GET' && req.url === '/findes') return svar(200, 'application/json', JSON.stringify(findes()));
  const m = req.method === 'POST' && /^\/gem\/([a-z0-9-]+)$/.exec(req.url ?? '');
  if (m) {
    // Kræver image/webp, så en anden side i browseren ikke kan sende filer hertil uden en CORS-forespørgsel først.
    if (req.headers['content-type'] !== 'image/webp') return svar(415, 'text/plain', 'kun image/webp');
    const dele = [];
    let str = 0;
    req.on('data', (d) => { str += d.length; if (str <= 2e6) dele.push(d); });
    req.on('end', () => {
      const data = Buffer.concat(dele);
      // Kun et WebP-billede på højst 2 MB (RIFF....WEBP i starten)
      if (str > 2e6 || data.toString('latin1', 0, 4) !== 'RIFF' || data.toString('latin1', 8, 12) !== 'WEBP') return svar(400, 'text/plain', 'ikke et webp-billede');
      writeFileSync(resolve(mappe, `${m[1]}.webp`), data);
      gemt++;
      console.log(`gemt ${m[1]}.webp (${(data.length / 1024).toFixed(1)} kB)`);
      svar(200, 'text/plain', 'ok');
    });
    return;
  }
  if (req.method === 'POST' && req.url === '/faerdig') {
    res.on('finish', () => {
      console.log(`Færdig: ${gemt} billeder i public/img/komponenter/`);
      process.exit(0);
    });
    svar(200, 'text/plain', 'ok');
    return;
  }
  svar(404, 'text/plain', 'findes ikke');
});
server.listen(PORT, '127.0.0.1', () => console.log(`Åbn http://127.0.0.1:${PORT}/ i en browser`));

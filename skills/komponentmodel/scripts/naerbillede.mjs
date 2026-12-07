// Nærbillede: bygger en lille side, der viser én komponentmodel stort og uden kameraets afstandsgrænse,
// så man kan zoome helt ind på fx akseltætningen og sammenligne med snittegningen.
// Siden røres ikke af sitet; den skrives til en mappe, du selv vælger (brug scratchpad).
//
//   node naerbillede.mjs <repo> <komponentfil.ts> <udmappe>
//
// Browserværktøjerne kan ikke styre en file://-side, så kopiér siden ind i sitets dist og åbn den via preview-serveren:
//   mkdir -p dist/_naer && cp <udmappe>/* dist/_naer/   →   http://localhost:4321/_naer/index.html
// (dist slettes ved hvert astro build, så kopiér igen bagefter). Kameraet styres med URL-hashen:
//   #pos=x,y,z&maal=x,y,z&fov=20&lag=dele,tryk
// pos og maal er i modellens (verdens) koordinater. Uden hash bruges modellens eget startkamera.
// Musen virker som på sitet (træk = drej, rul = zoom, højreklik-træk = flyt).
// I konsollen: vis([x,y,z],[x,y,z],fov) flytter kameraet; kamera() skriver det nuværende ud; scene er scenen, så man
// kan skjule dele (o.visible = false) og se, hvor en fejl kommer fra.
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const [repo, fil, ud] = process.argv.slice(2);
if (!repo || !fil || !ud) {
  console.error('Brug: node naerbillede.mjs <repo> <komponentfil.ts> <udmappe>');
  process.exit(1);
}
const komponentSti = resolve(repo, fil).replaceAll('\\', '/');
const snitSti = resolve(repo, 'src/komponenter/snitflader.ts').replaceAll('\\', '/');
// esbuild hentes fra repoets egne pakker, så skillet ikke skal have sin egen kopi.
const { build } = createRequire(resolve(repo, 'package.json'))('esbuild');

const indgang = `
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import * as modul from '${komponentSti}';
import { lukSnitflader } from '${snitSti}';
const komponent = Object.values(modul).find((v) => v && typeof v === 'object' && typeof v.byg === 'function');
if (!komponent) throw new Error('Fandt ingen komponent (et objekt med byg) i filen');

const lærred = document.querySelector('canvas');
const renderer = new THREE.WebGLRenderer({ canvas: lærred, antialias: true, stencil: true });
renderer.setPixelRatio(1);
renderer.setSize(innerWidth, innerHeight, false);
renderer.localClippingEnabled = true;
renderer.setClearColor(0x0f1115);
const scene = new THREE.Scene();
scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f99, 1.6));
const sol = new THREE.DirectionalLight(0xffffff, 1.8); sol.position.set(4, 6, 5); scene.add(sol);
const modlys = new THREE.DirectionalLight(0xffffff, 0.6); modlys.position.set(-5, 2, -4); scene.add(modlys);

const model = komponent.byg(THREE);
scene.add(model.gruppe);
scene.add(lukSnitflader(model.gruppe));
const kam = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, 0.005, 100);
const styring = new OrbitControls(kam, lærred);

const tal = (s) => s.split(',').map(Number);
function fraHash() {
  const p = new URLSearchParams(location.hash.slice(1));
  kam.position.set(...(p.get('pos') ? tal(p.get('pos')) : model.kamera.position));
  styring.target.set(...(p.get('maal') ? tal(p.get('maal')) : model.kamera.mål));
  kam.fov = p.get('fov') ? Number(p.get('fov')) : 35;
  kam.updateProjectionMatrix();
  const lag = new Set((p.get('lag') ?? '').split(',').filter(Boolean));
  for (const [navn, objekter] of Object.entries(model.lagObjekter ?? {})) for (const o of objekter ?? []) o.visible = lag.has(navn);
  styring.update();
}
fraHash();
addEventListener('hashchange', fraHash);
window.vis = (pos, maal, fov = kam.fov) => {
  location.hash = 'pos=' + pos.join(',') + '&maal=' + maal.join(',') + '&fov=' + fov;
};
let tid = 0;
window.tid = (t) => { tid = t; }; // sæt modellens tid (opdater) for at se en bestemt stilling
window.scene = scene; // til fejlfinding: fx skjule dele (scene.traverse) og se, hvad der bliver væk
window.kamera = () => ({ pos: kam.position.toArray().map((v) => +v.toFixed(3)), maal: styring.target.toArray().map((v) => +v.toFixed(3)), fov: kam.fov });
renderer.setAnimationLoop(() => { model.opdater?.(tid); styring.update(); renderer.render(scene, kam); });
`;

mkdirSync(ud, { recursive: true });
await build({
  stdin: { contents: indgang, resolveDir: resolve(repo), loader: 'js' },
  bundle: true,
  format: 'iife',
  outfile: resolve(ud, 'model.js'),
  logLevel: 'warning',
});
writeFileSync(
  resolve(ud, 'index.html'),
  '<!doctype html><meta charset="utf-8"><title>Nærbillede</title>' +
    '<style>html,body{margin:0;height:100%;background:#0f1115}canvas{width:100vw;height:100vh;display:block}</style>' +
    '<canvas></canvas><script src="model.js"></script>',
);
console.log('Skrev ' + resolve(ud, 'index.html'));

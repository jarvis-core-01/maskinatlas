// Bygger webappen: appens udgave af sitet under maskinatlas.dk/webapp/, til iPhone, iPad og Mac (Safari: Del → Føj til
// hjemmeskærm) og alle andre browsere. Kører sidst i npm run build, efter at sitet er bygget til dist/, og lægger
// webappen i dist/webapp/, så Cloudflare serverer den sammen med sitet.
//
//  1. Sitet bygges med MASKINATLAS_APP=1 og MASKINATLAS_WEB=1 (base /webapp, se astro.config.mjs) til dist-web/.
//  2. Afsnit, der ikke er med i appen, og sitets egne filer fra public/ fjernes; de sidste hentes fra roden af sitet.
//  3. Pagefind laver søgeindekset over webappens sider.
//  4. Manifest, service worker og filer.json (alle filer med en kontrolsum, til hentning til brug uden internet).
//  5. dist-web/ kopieres til dist/webapp/.
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { UDENFOR_AFSNIT } from '../src/data/udenfor.mjs';

// Som scripts/sitemap.mjs (import.meta.dirname findes ikke i ældre Node, som Cloudflares bygning kan bruge)
const rod = fileURLToPath(new URL('..', import.meta.url));
const web = path.join(rod, 'dist-web');
const pub = path.join(rod, 'public');
const BASE = '/webapp';

let commit = 'ukendt';
try { commit = execSync('git rev-parse --short HEAD', { cwd: rod }).toString().trim(); } catch { /* uden git */ }
const version = `${new Date().toISOString().slice(0, 10)}-${commit}`;

// 1. Sitet i webappens udgave
console.log('\n== Bygger webappen');
fs.rmSync(web, { recursive: true, force: true });
execSync('npx astro build', {
  stdio: 'inherit', cwd: rod,
  env: { ...process.env, MASKINATLAS_APP: '1', MASKINATLAS_WEB: '1', MASKINATLAS_VERSION: `web ${version}` },
});

// Den engelske 404-side skal hedde en/404.html, for Cloudflare sender den nærmeste 404.html (som scripts/sitemap.mjs)
const en404 = path.join(web, 'en', '404', 'index.html');
if (fs.existsSync(en404)) {
  fs.renameSync(en404, path.join(web, 'en', '404.html'));
  fs.rmSync(path.join(web, 'en', '404'), { recursive: true, force: true });
}

// 2. Det, der ikke hører til webappen: afsnittene uden for appen og alt fra public/ (det ligger allerede på sitet)
for (const u of [...UDENFOR_AFSNIT, ...fs.readdirSync(pub)]) fs.rmSync(path.join(web, u), { recursive: true, force: true });

// 3. Søgeindekset over webappens egne sider
execSync(`npx pagefind --site "${web}"`, { stdio: 'inherit', cwd: rod });

// 4. Service worker, manifest og listen over filer
fs.copyFileSync(path.join(rod, 'src', 'webapp', 'sw.js'), path.join(web, 'sw.js'));
const manifest = {
  name: 'Maskinatlas',
  short_name: 'Maskinatlas',
  description: 'Formler med regner, begreber, stoftabeller og 3D-modeller fra maskinmesterstudiet – også uden internet.',
  lang: 'da',
  start_url: `${BASE}/`,
  scope: `${BASE}/`,
  display: 'standalone',
  background_color: '#0d1117',
  theme_color: '#0d1117',
  icons: [
    { src: '/ikoner/atlas-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/ikoner/atlas-512.png', sizes: '512x512', type: 'image/png' },
    { src: '/ikoner/atlas-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
};
fs.writeFileSync(path.join(web, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2));

// filer.json: adresse → kontrolsum. Sider under /en/ hører til det engelske sprog, andre sider til dansk, og resten
// (scripts, skrift, søgeindeks) til begge. Fra sitets rod kommer CoolProp, billederne af komponenterne og ikonerne.
const kontrol = (fil) => createHash('sha1').update(fs.readFileSync(fil)).digest('hex').slice(0, 12);
const filer = { version, faelles: {}, da: {}, en: {} };
function gaa(mappe, adresseFoer, rodMappe, kunFaelles) {
  for (const e of fs.readdirSync(mappe, { withFileTypes: true })) {
    const fil = path.join(mappe, e.name);
    if (e.isDirectory()) { gaa(fil, adresseFoer, rodMappe, kunFaelles); continue; }
    const rel = path.relative(rodMappe, fil).split(path.sep).join('/');
    if (!kunFaelles && (rel === 'sw.js' || rel === 'filer.json')) continue;
    const side = rel.endsWith('.html');
    const adresse = `${adresseFoer}/${rel.endsWith('index.html') ? rel.slice(0, -'index.html'.length) : rel}`;
    const gruppe = kunFaelles || !side ? 'faelles' : rel.startsWith('en/') ? 'en' : 'da';
    filer[gruppe][adresse] = kontrol(fil);
  }
}
gaa(web, BASE, web, false);
for (const m of ['coolprop', path.join('img', 'komponenter'), 'ikoner']) gaa(path.join(pub, m), '/' + m.split(path.sep).join('/'), path.join(pub, m), true);
for (const f of ['favicon.svg', 'apple-touch-icon.png']) filer.faelles[`/${f}`] = kontrol(path.join(pub, f));
fs.writeFileSync(path.join(web, 'filer.json'), JSON.stringify(filer));
const antal = (g) => Object.keys(filer[g]).length;
console.log(`Webappen ${version}: ${antal('da')} danske og ${antal('en')} engelske sider, ${antal('faelles')} fælles filer`);

// 5. Ind i sitet
const ud = path.join(rod, 'dist', 'webapp');
fs.rmSync(ud, { recursive: true, force: true });
fs.cpSync(web, ud, { recursive: true });
console.log('Webappen ligger i dist/webapp/');

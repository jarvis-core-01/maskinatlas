// Skriver dist/sitemap.xml ud fra de byggede sider (kører efter astro build i npm run build).
// Alle dist/**/index.html kommer med, undtagen Pagefinds filer og søgesiderne, som er tomme uden en søgning.
// 404-siderne hedder 404.html og kommer derfor ikke med.
import { readdir, rename, stat, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = 'https://maskinatlas.dk';
const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const UDEN = ['pagefind', '_astro', 'soeg', 'en/search'];
// Sider, der kun sender videre (public/_redirects); siderne under dem skal med.
const SENDER_VIDERE = ['komponenter', 'en/components'];

// Astro laver kun 404.html af src/pages/404.astro; den engelske (src/pages/en/404.astro) bliver til en/404/index.html.
// Cloudflare sender den nærmeste 404.html (not_found_handling i wrangler.jsonc), så den skal ligge som en/404.html.
const en404 = join(DIST, 'en', '404', 'index.html');
if (await stat(en404).catch(() => null)) await rename(en404, join(DIST, 'en', '404.html'));

async function sider(mappe) {
  const ud = [];
  for (const e of await readdir(mappe, { withFileTypes: true })) {
    const sti = join(mappe, e.name);
    if (e.isDirectory()) {
      if (UDEN.includes(relative(DIST, sti).split(sep).join('/'))) continue;
      ud.push(...(await sider(sti)));
    } else if (e.name === 'index.html') {
      const rel = relative(DIST, mappe).split(sep).join('/');
      if (!SENDER_VIDERE.includes(rel)) ud.push(rel ? `/${rel}/` : '/');
    }
  }
  return ud;
}

const adresser = (await sider(DIST)).sort();
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${adresser.map((a) => `  <url><loc>${esc(SITE + encodeURI(a))}</loc></url>`).join('\n')}
</urlset>
`;
await writeFile(join(DIST, 'sitemap.xml'), xml);
console.log(`dist/sitemap.xml: ${adresser.length} sider`);

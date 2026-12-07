// Skriver dist/sitemap.xml ud fra de byggede sider (kører efter astro build i npm run build).
// Alle dist/**/index.html kommer med, undtagen de fuldskærms-3D-modeller i /3d/ (de vises på /modeller/<navn>/),
// Pagefinds filer og søgesiden, som er tom uden en søgning. 404-siden hedder 404.html og kommer derfor ikke med.
import { readdir, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = 'https://maskinjournalen.dk';
const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const UDEN = ['3d', 'pagefind', '_astro', 'soeg'];

async function sider(mappe) {
  const ud = [];
  for (const e of await readdir(mappe, { withFileTypes: true })) {
    const sti = join(mappe, e.name);
    if (e.isDirectory()) {
      if (mappe === DIST && UDEN.includes(e.name)) continue;
      ud.push(...(await sider(sti)));
    } else if (e.name === 'index.html') {
      const rel = relative(DIST, mappe).split(sep).join('/');
      ud.push(rel ? `/${rel}/` : '/');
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

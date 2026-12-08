// Lægger et nyt begreb ind i src/data/studie/begreber.json i en klon af repoet maskinatlas, eller erstatter et,
// der findes. Kontrollerer felterne, kategorien og "se også"-henvisningerne, leder efter dubletter og skriver
// filen med samme formatering som før. Har begrebet en formel ("f"), skal LaTeX'en med i feltet "tex"; den
// skrives i src/data/begreb-tex.ts, som siden bruger til at vise formlen.
//
//   node <skill>/scripts/indsaet.mjs <begreb.json> [--repo <sti til repoet>] [--erstat]
//
// Bagefter: kør `npm run build` i repoet (begrebssiden stopper bygget ved fejl i formlerne).
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const stop = (besked) => {
  console.error(besked);
  process.exit(2);
};
const vaerdi = (n) => {
  if (!args.includes(n)) return undefined;
  const v = args[args.indexOf(n) + 1];
  if (v === undefined || v.startsWith('--')) stop(`${n} skal have en værdi`);
  return v;
};
const filnavn = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--repo');
if (!filnavn) stop('Brug: node indsaet.mjs <begreb.json> [--repo <sti>] [--erstat]');
const repo = resolve(vaerdi('--repo') ?? '.');
const sti = join(repo, 'src', 'data', 'studie', 'begreber.json');
const texSti = join(repo, 'src', 'data', 'begreb-tex.ts');

// Læser JSON og tåler en BOM (som fx PowerShell skriver), så fejlen bliver en besked og ikke et stacktrace.
const laesJson = async (fil, hvis) => {
  const t = await readFile(fil, 'utf8').catch(() => stop(hvis));
  try {
    return JSON.parse(t.replace(/^\uFEFF/, ''));
  } catch (e) {
    return stop(`${fil} er ikke gyldig JSON: ${e.message}`);
  }
};
const raa = await readFile(sti, 'utf8').catch(() => stop(`Fandt ikke ${sti}. Kør fra roden af repoet, eller giv --repo.`));
const crlf = raa.includes('\r\n');
const data = JSON.parse(raa);
const indhold = await laesJson(filnavn, `Kan ikke læse ${filnavn}.`);
if (typeof indhold !== 'object' || indhold === null || Array.isArray(indhold)) stop(`${filnavn} skal indeholde ét JSON-objekt.`);
const { tex, ...ny } = indhold;
const texRaa = await readFile(texSti, 'utf8');

const fejl = [], advarsler = [];
const norm = (s) => String(s).toLowerCase().replace(/\s*\([^)]*\)/g, '').replace(/[\s_–-]+/g, ' ').trim();

for (const k of ['id', 'kat', 't', 'kort', 'd', 'se']) if (ny[k] === undefined) fejl.push(`mangler feltet "${k}"`);
const kendte = new Set(['id', 'kat', 't', 's', 'kort', 'd', 'f', 'u', 'se']);
for (const k of Object.keys(ny)) if (!kendte.has(k)) fejl.push(`ukendt felt "${k}"`);
if (ny.id && !/^[A-Za-z0-9_-]+$/.test(ny.id)) fejl.push(`id "${ny.id}" må kun have a-z, A-Z, 0-9, - og _ (skriv æ, ø, å som ae, oe, aa)`);

const alleKat = data.fag.flatMap((f) => f.kat.map((k) => [k, f.navn]));
if (ny.kat && !alleKat.some(([k]) => k === ny.kat))
  fejl.push(`kategorien "${ny.kat}" findes ikke, så begrebet ville ikke blive vist. Kategorierne er:\n  ` +
    data.fag.map((f) => `${f.navn}: ${f.kat.join(', ')}`).join('\n  '));
// Samme regler som src/lib/studie.ts: begreberne står på en side pr. fag, og #id må ikke ligne en kategoris anker.
const slug = (s) => s.toLowerCase().replace(/æ/g, 'ae').replace(/ø/g, 'oe').replace(/å/g, 'aa').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
if (ny.id && alleKat.some(([k]) => 'kat-' + slug(k) === ny.id)) fejl.push(`id "${ny.id}" er det samme som en kategoris anker; vælg et andet`);

const ids = new Set(data.begreber.map((b) => b.id));
if (!Array.isArray(ny.se)) fejl.push('"se" skal være en liste med id\'er (gerne tom)');
else {
  for (const id of ny.se) if (!ids.has(id) || id === ny.id) fejl.push(`"se" peger på "${id}", som ikke findes`);
  if (ny.se.length === 0) advarsler.push('"se" er tom: et eller flere beslægtede begreber hjælper læseren videre');
}
if (ny.kort && ny.kort.length > 60) advarsler.push(`"kort" er ${ny.kort.length} tegn; de andre er højst ca. 60`);
if (ny.d && ny.d.length > 550) advarsler.push(`"d" er ${ny.d.length} tegn; de længste er ca. 500, så overvej at korte den ned`);

// Formel og LaTeX
const harTex = /^[A-Za-z0-9_-]+$/.test(ny.id ?? '') && new RegExp(`^\\s*"${ny.id}": \\{`, 'm').test(texRaa);
if (ny.f && !tex && !harTex) fejl.push('begrebet har en formel ("f"), så LaTeX\'en skal med i feltet "tex"');
if (!ny.f && tex) fejl.push('feltet "tex" uden en formel i "f"');
// tex skrives i en String.raw`…`-skabelon i en .ts-fil: backtick, ${ og en afsluttende \ ville ødelægge eller udføre kode.
if (tex !== undefined && typeof tex !== 'string') fejl.push('"tex" skal være tekst');
else if (tex) {
  if (tex.includes('`')) fejl.push('"tex" må ikke indeholde backticks');
  if (tex.includes('${')) fejl.push('"tex" må ikke indeholde ${');
  if (/\\$/.test(tex)) fejl.push('"tex" må ikke slutte med \\');
}

// Dubletter
const findes = data.begreber.findIndex((b) => b.id === ny.id);
if (findes >= 0 && !flag('--erstat')) fejl.push(`id "${ny.id}" findes allerede ("${data.begreber[findes].t}"). Brug --erstat for at rette det, eller vælg et andet id`);
if (findes < 0 && flag('--erstat')) fejl.push(`--erstat: id "${ny.id}" findes ikke`);
for (const b of data.begreber) {
  if (b.id === ny.id) continue;
  if (norm(b.t) === norm(ny.t ?? '') || (ny.s && b.s && b.s === ny.s && b.kat === ny.kat))
    advarsler.push(`mulig dublet: ${b.id} "${b.t}" (${b.kat})`);
}

for (const a of advarsler) console.log(`ADVARSEL: ${a}`);
if (fejl.length) {
  for (const f of fejl) console.error(`FEJL: ${f}`);
  console.error('Intet er skrevet.');
  process.exit(1);
}

// begreber.json: erstat på stedet, ellers efter det sidste begreb i samme kategori.
if (findes >= 0) data.begreber[findes] = ny;
else {
  let sidst = -1;
  data.begreber.forEach((b, i) => { if (b.kat === ny.kat) sidst = i; });
  data.begreber.splice(sidst >= 0 ? sidst + 1 : data.begreber.length, 0, ny);
}
let tekst = JSON.stringify(data, null, 1) + '\n';
if (crlf) tekst = tekst.replace(/\n/g, '\r\n');

// begreb-tex.ts: ny eller rettet post, eller fjern en, hvis formlen er væk. Erstatningerne er funktioner, så $ i
// LaTeX'en ikke bliver læst som et mønster af replace.
let nyTex = texRaa;
const nl = texRaa.includes('\r\n') ? '\r\n' : '\n';
const postRe = new RegExp(`  "${ny.id}": \\{\\r?\\n    f: .*\\r?\\n    tex: .*\\r?\\n  \\},\\r?\\n`);
const post = tex ? `  "${ny.id}": {${nl}    f: ${JSON.stringify(ny.f)},${nl}    tex: String.raw\`${tex}\`,${nl}  },${nl}` : '';
if (postRe.test(nyTex)) nyTex = nyTex.replace(postRe, ny.f && tex ? () => post : ny.f ? (m) => m.replace(/f: .*/, () => `f: ${JSON.stringify(ny.f)},`) : () => '');
else if (tex) nyTex = nyTex.replace(/\};\s*$/, () => `${post}};${nl}`);

// Begge filer er regnet færdige, før nogen af dem skrives.
await writeFile(sti, tekst, 'utf8');
if (nyTex !== texRaa) await writeFile(texSti, nyTex, 'utf8');

console.log(`${findes >= 0 ? 'Erstattede' : 'Lagde'} ${ny.id} "${ny.t}" i ${sti} (kategori ${ny.kat}, faget ${alleKat.find(([k]) => k === ny.kat)[1]}).`);
if (nyTex !== texRaa) console.log(`Skrev formlens LaTeX i ${texSti}.`);
const tilbage = data.begreber.filter((b) => (ny.se ?? []).includes(b.id) && !b.se.includes(ny.id));
if (tilbage.length) console.log(`Overvej at lade ${tilbage.map((b) => b.id).join(', ')} pege tilbage på ${ny.id} under "se" (kun hvis det hjælper læseren).`);
const fagNavn = alleKat.find(([k]) => k === ny.kat)[1];
console.log(`Linket bliver: https://maskinatlas.dk/begreber/${slug(fagNavn.replace(/\s*\(.*\)$/, ''))}/#${ny.id}. Kør nu: npm run build`);

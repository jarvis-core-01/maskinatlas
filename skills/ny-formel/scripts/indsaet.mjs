// Lægger en ny formel ind i src/data/studie/formler.json i en klon af repoet maskinatlas, eller erstatter en,
// der findes. Kontrollerer felterne, leder efter dubletter og skriver filen med samme formatering som før.
//
//   node <skill>/scripts/indsaet.mjs <formel.json> [--repo <sti til repoet>] [--erstat]
//
// <formel.json> er én formel (et objekt) med felterne fra SKILL.md. Uden --repo bruges den mappe, du står i.
// Bagefter: kør `npm run tjek` i repoet.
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
if (!filnavn) stop('Brug: node indsaet.mjs <formel.json> [--repo <sti>] [--erstat]');
const repo = resolve(vaerdi('--repo') ?? '.');
const sti = join(repo, 'src', 'data', 'studie', 'formler.json');

const raa = await readFile(sti, 'utf8').catch(() => stop(`Fandt ikke ${sti}. Kør fra roden af repoet, eller giv --repo.`));
const crlf = raa.includes('\r\n');
const data = JSON.parse(raa);
// Formlen læses, så en BOM (som fx PowerShell skriver) og ugyldig JSON giver en besked og ikke et stacktrace.
const nyRaa = await readFile(filnavn, 'utf8').catch(() => stop(`Kan ikke læse ${filnavn}.`));
let ny;
try {
  ny = JSON.parse(nyRaa.replace(/^\uFEFF/, ''));
} catch (e) {
  stop(`${filnavn} er ikke gyldig JSON: ${e.message}`);
}
if (typeof ny !== 'object' || ny === null || Array.isArray(ny)) stop(`${filnavn} skal indeholde ét JSON-objekt.`);

const fejl = [], advarsler = [];
const norm = (s) => String(s).toLowerCase().replace(/[\s_()–-]+/g, ' ').trim();

// Felter
for (const k of ['id', 'o', 'n', 'eq', 'v', 'k', 'brug', 't']) if (ny[k] === undefined) fejl.push(`mangler feltet "${k}"`);
const kendte = new Set(['id', 'o', 'n', 'eq', 'v', 'k', 'brug', 't', 'top', 'c', 'find', 'neg', 'chk', 'kilde']);
for (const k of Object.keys(ny)) if (!kendte.has(k)) fejl.push(`ukendt felt "${k}"`);
if (ny.id && !/^[a-z][a-z0-9]*-[A-Za-z0-9]+$/.test(ny.id)) fejl.push(`id "${ny.id}" skal være "<områdeforkortelse>-<kort navn>", fx st-darcy`);
const omr = data.omraader.find((o) => o.id === ny.o);
if (ny.o && !omr) fejl.push(`ukendt område "${ny.o}". Områderne er: ${data.omraader.map((o) => o.id).join(', ')}`);
if (ny.brug && (!Array.isArray(ny.brug) || ny.brug.length < 1)) fejl.push('"brug" skal være en liste med eksempler');
if (ny.t && !Array.isArray(ny.t)) fejl.push('"t" skal være en liste med søgeord');
if (ny.eq && (ny.eq.match(/=/g) ?? []).length !== 1) fejl.push('"eq" skal have præcis ét lighedstegn');

// Symboler
const v = ny.v ?? {};
const venstre = (ny.eq ?? '').split('=')[0].trim();
const maal = ny.find && v[ny.find] ? ny.find : v[venstre] ? venstre : null;
if (!maal) advarsler.push('ingen standardstørrelse: skriv den søgte størrelse alene til venstre, eller sæt "find"');
for (const [s, def] of Object.entries(v)) {
  if (!Array.isArray(def) || typeof def[0] !== 'string') { fejl.push(`symbolet ${s} skal være [betydning, enhed, eksempeltal]`); continue; }
  const enhed = def[1] ?? '';
  if (s !== maal && (def[2] === undefined || def[2] === '')) fejl.push(`symbolet ${s} mangler et eksempeltal (kun den søgte størrelse må mangle det)`);
  if (/^delta|^Delta|^d_?T/.test(s) && /degC|degF/.test(enhed)) fejl.push(`${s} ser ud til at være en temperaturforskel: enheden skal være K, ikke ${enhed}`);
  if (/forskel|stigning|fald/i.test(def[0]) && /degC|degF/.test(enhed)) fejl.push(`${s} (${def[0]}) er en forskel: enheden skal være K, ikke ${enhed}`);
  if (enhed === '%' && typeof def[2] === 'number' && def[2] > 0 && def[2] <= 1) advarsler.push(`${s} har enheden % og eksempeltallet ${def[2]}: skriv procent (fx 70), ikke en brøk`);
}
for (const c of ny.c ?? []) if (!v[c]) fejl.push(`konstanten ${c} står ikke i "v"`);
if (/[0-9]{3,}/.test((ny.eq ?? '').replace(/[a-zA-Z_]+[0-9]+/g, ''))) advarsler.push('ligningen indeholder et tal med tre eller flere cifre: er det en skjult enhedskonstant (fx 367, 3600, 1000)? Skriv den med enheder i "v" i stedet');

// Dubletter
const andre = data.formler.filter((f) => f.id !== ny.id);
const samme = andre.filter((f) => norm(f.eq) === norm(ny.eq ?? '') || norm(f.n) === norm(ny.n ?? ''));
for (const f of samme) advarsler.push(`mulig dublet: ${f.id} "${f.n}" (${f.eq})`);
const findes = data.formler.findIndex((f) => f.id === ny.id);
if (findes >= 0 && !flag('--erstat')) fejl.push(`id "${ny.id}" findes allerede ("${data.formler[findes].n}"). Brug --erstat for at rette den, eller vælg et andet id`);
if (findes < 0 && flag('--erstat')) fejl.push(`--erstat: id "${ny.id}" findes ikke`);
if (omr) {
  const pref = new Set(data.formler.filter((f) => f.o === ny.o).map((f) => f.id.split('-')[0]));
  if (ny.id && pref.size && !pref.has(ny.id.split('-')[0])) advarsler.push(`id'erne i området ${ny.o} begynder med ${[...pref].join('/')}-, ikke ${ny.id.split('-')[0]}-`);
}

for (const a of advarsler) console.log(`ADVARSEL: ${a}`);
if (fejl.length) {
  for (const f of fejl) console.error(`FEJL: ${f}`);
  console.error('Intet er skrevet.');
  process.exit(1);
}

// Skriv: erstat på stedet, eller læg den efter den sidste formel i samme område, så områderne holdes samlet.
if (findes >= 0) data.formler[findes] = ny;
else {
  let sidst = -1;
  data.formler.forEach((f, i) => { if (f.o === ny.o) sidst = i; });
  data.formler.splice(sidst + 1, 0, ny);
}
let tekst = JSON.stringify(data, null, 1) + '\n';
if (crlf) tekst = tekst.replace(/\n/g, '\r\n');
await writeFile(sti, tekst, 'utf8');
console.log(`${findes >= 0 ? 'Erstattede' : 'Lagde'} ${ny.id} "${ny.n}" i ${sti} (område ${ny.o}). Kør nu: npm run tjek`);
console.log(`Linket bliver: https://maskinatlas.dk/formler/${ny.o}/#${ny.id}`);

// Pakker hver skill i skills/<navn>/ som public/skills/<navn>.zip, så /skills/ kan tilbyde dem til download.
// Kun SKILL.md (og evt. references/, scripts/, assets/) kommer med; testcases i evals/ bliver hjemme. Nogle skills
// får desuden filer, der laves her (se EKSTRA).
// Zip-filen skrives uden komprimering (metode "stored"), så der ikke skal bruges en ekstra pakke.
import { readdir, readFile, mkdir, writeFile, stat } from 'node:fs/promises';
import { crc32 } from 'node:zlib';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { engelskeData } from './en-data.mjs';

const ROD = new URL('../skills/', import.meta.url);
const UD = new URL('../public/skills/', import.meta.url);
const MED = ['SKILL.md', 'references', 'scripts', 'assets'];

async function filer(mappe) {
  const ud = [];
  const poster = (await readdir(mappe, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name, 'en'));
  for (const e of poster) {
    if (e.name.startsWith('.') || e.name === '__pycache__') continue; // skjulte filer og mapper, fx installerede biblioteker i scripts/.pylib
    const sti = join(mappe, e.name);
    if (e.isDirectory()) ud.push(...(await filer(sti)));
    else ud.push(sti);
  }
  return ud;
}

function zip(poster) {
  const dele = [], central = [];
  let pos = 0;
  // Fast tidsstempel (1. jan. 2026), så zip-filen kun ændrer sig, når indholdet gør.
  const tid = 0, dato = ((2026 - 1980) << 9) | (1 << 5) | 1;
  for (const { navn, data } of poster) {
    const n = Buffer.from(navn, 'utf8');
    const crc = crc32(data) >>> 0;
    const lokal = Buffer.alloc(30);
    lokal.writeUInt32LE(0x04034b50, 0); lokal.writeUInt16LE(20, 4); lokal.writeUInt16LE(0x0800, 6); // UTF-8-navne
    lokal.writeUInt16LE(0, 8); lokal.writeUInt16LE(tid, 10); lokal.writeUInt16LE(dato, 12);
    lokal.writeUInt32LE(crc, 14); lokal.writeUInt32LE(data.length, 18); lokal.writeUInt32LE(data.length, 22);
    lokal.writeUInt16LE(n.length, 26); lokal.writeUInt16LE(0, 28);
    const c = Buffer.alloc(46);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x0800, 8);
    c.writeUInt16LE(0, 10); c.writeUInt16LE(tid, 12); c.writeUInt16LE(dato, 14);
    c.writeUInt32LE(crc, 16); c.writeUInt32LE(data.length, 20); c.writeUInt32LE(data.length, 24);
    c.writeUInt16LE(n.length, 28); c.writeUInt32LE(pos, 42);
    dele.push(lokal, n, data);
    central.push(c, n);
    pos += 30 + n.length + data.length;
  }
  const cd = Buffer.concat(central);
  const slut = Buffer.alloc(22);
  slut.writeUInt32LE(0x06054b50, 0); slut.writeUInt16LE(poster.length, 8); slut.writeUInt16LE(poster.length, 10);
  slut.writeUInt32LE(cd.length, 12); slut.writeUInt32LE(pos, 16);
  return Buffer.concat([...dele, cd, slut]);
}

// Filer, der laves ved pakningen i stedet for at ligge i skills/. Maskinatlas' tal får sidens egne data med, så
// den virker uden en klon af repoet. Én post pr. linje, så man også kan søge i filerne uden et script.
const STUDIE = new URL('../src/data/studie/', import.meta.url);
const linjer = (liste) => '[\n' + liste.map((x) => JSON.stringify(x)).join(',\n') + '\n]';
// De engelske skills (skills/en/) får de samme filer med de engelske tekster (scripts/en-data.mjs).
const dataFiler = async ({ formler: { omraader, formler }, begreber: { fag, begreber }, stof: { stoffer, luft } }) => {
  // Diagrammet (log p,h-kurverne) bruges kun til tegningen på siden og fylder det meste af filen.
  const stof = stoffer.map(({ diagram, tabeller, ...s }) =>
    JSON.stringify({ ...s, tabeller: [] }).replace(
      '"tabeller":[]',
      () => '"tabeller":[' + tabeller.map(({ rows, ...t }) => JSON.stringify({ ...t, rows: [] }).replace('"rows":[]', () => '"rows":' + linjer(rows))).join(',\n') + ']',
    ),
  );
  const filer = {
    'references/data/formler.json': `{"omraader":${JSON.stringify(omraader)},\n"formler":${linjer(formler)}}\n`,
    'references/data/begreber.json': `{"fag":${JSON.stringify(fag)},\n"begreber":${linjer(begreber)}}\n`,
    'references/data/stof.json': `{"luft":${JSON.stringify(luft)},\n"stoffer":[\n${stof.join(',\n')}\n]}\n`,
  };
  for (const tekst of Object.values(filer)) JSON.parse(tekst); // stopper bygget, hvis en fil ikke er gyldig JSON
  return Object.entries(filer).map(([navn, tekst]) => ({ navn, data: Buffer.from(tekst, 'utf8') }));
};
const laesStudie = async (navn) => JSON.parse(await readFile(new URL(navn, STUDIE), 'utf8'));
const EKSTRA = {
  'maskinatlas-tal': async () =>
    dataFiler({ formler: await laesStudie('formler.json'), begreber: await laesStudie('begreber.json'), stof: await laesStudie('stof.json') }),
  'machine-atlas-numbers': async () => dataFiler(await engelskeData()),
  // Regnemotoren er den samme på begge sprog, så den ligger kun ét sted.
  'electrical-installations': async () => {
    const mappe = new URL('el-installationer/', ROD);
    const liste = await filer(fileURLToPath(new URL('scripts/', mappe)));
    return Promise.all(liste.map(async (f) => ({ navn: relative(fileURLToPath(mappe), f).split('\\').join('/'), data: await readFile(f) })));
  },
};

// skills/en/ er de engelske udgaver (/en/ai/); de pakkes som public/skills/en/<navn>.zip.
async function pak(rod, ud) {
  await mkdir(ud, { recursive: true });
  for (const skill of (await readdir(rod)).sort()) {
    const mappe = new URL(`${skill}/`, rod);
    if (!(await stat(mappe)).isDirectory() || (rod === ROD && skill === 'en')) continue;
    const poster = [];
    for (const del of MED) {
      const sti = new URL(del, mappe);
      try { await stat(sti); } catch { continue; }
      const liste = (await stat(sti)).isDirectory() ? await filer(fileURLToPath(sti)) : [fileURLToPath(sti)];
      for (const f of liste) {
        const rel = relative(fileURLToPath(mappe), f).split('\\').join('/');
        poster.push({ navn: `${skill}/${rel}`, data: await readFile(f) });
      }
    }
    for (const { navn, data } of (await EKSTRA[skill]?.()) ?? []) poster.push({ navn: `${skill}/${navn}`, data });
    const hvor = rod === ROD ? '' : 'en/';
    if (!poster.some((p) => p.navn === `${skill}/SKILL.md`)) throw new Error(`skills/${hvor}${skill} mangler SKILL.md`);
    await writeFile(new URL(`${skill}.zip`, ud), zip(poster));
    console.log(`skills/${hvor}${skill} → public/skills/${hvor}${skill}.zip (${poster.length} fil${poster.length === 1 ? '' : 'er'})`);
  }
}
await pak(ROD, UD);
await pak(new URL('en/', ROD), new URL('en/', UD));

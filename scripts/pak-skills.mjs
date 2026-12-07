// Pakker hver skill i skills/<navn>/ som public/skills/<navn>.zip, så /skills/ kan tilbyde dem til download.
// Kun SKILL.md (og evt. references/, scripts/, assets/) kommer med; testcases i evals/ bliver hjemme.
// Zip-filen skrives uden komprimering (metode "stored"), så der ikke skal bruges en ekstra pakke.
import { readdir, readFile, mkdir, writeFile, stat } from 'node:fs/promises';
import { crc32 } from 'node:zlib';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROD = new URL('../skills/', import.meta.url);
const UD = new URL('../public/skills/', import.meta.url);
const MED = ['SKILL.md', 'references', 'scripts', 'assets'];

async function filer(mappe) {
  const ud = [];
  const poster = (await readdir(mappe, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name, 'en'));
  for (const e of poster) {
    if (e.name.startsWith('.')) continue; // skjulte filer og mapper, fx installerede biblioteker i scripts/.pylib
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

await mkdir(UD, { recursive: true });
for (const skill of (await readdir(ROD)).sort()) {
  const mappe = new URL(`${skill}/`, ROD);
  if (!(await stat(mappe)).isDirectory()) continue;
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
  if (!poster.some((p) => p.navn === `${skill}/SKILL.md`)) throw new Error(`skills/${skill} mangler SKILL.md`);
  await writeFile(new URL(`${skill}.zip`, UD), zip(poster));
  console.log(`skills/${skill} → public/skills/${skill}.zip (${poster.length} fil${poster.length === 1 ? '' : 'er'})`);
}

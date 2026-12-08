// Fælles adgang til studiedataene (øjebliksbilledet fra Formelsamlingen) og fagene. Kontrollerer ved build,
// at alle id'er i src/data/fag.ts findes, så et link aldrig peger ud i ingenting.
import formelData from '../data/studie/formler.json';
import begrebData from '../data/studie/begreber.json';
import { fag } from '../data/fag';
import type { Formel } from './formel';

export interface Begreb { id: string; kat: string; t: string; s?: string; kort?: string; d: string; f?: string; u?: string; se: string[] }
/** Et fag i begrebsordbogen: navn, semester (fx "BM4–BM5") og kategorierne i den rækkefølge, de vises i. */
export interface BegrebFag { navn: string; sem: string; kat: string[] }

export const omraader = [...formelData.omraader].sort((a, b) => a.sort - b.sort);
export const formler = formelData.formler as unknown as Formel[];
export const formelById = new Map(formler.map((f) => [f.id, f]));
export const omraadeById = new Map(omraader.map((o) => [o.id, o]));
export const begrebFag = begrebData.fag as BegrebFag[];
export const begreber = begrebData.begreber as Begreb[];
export const begrebById = new Map(begreber.map((b) => [b.id, b]));

const slug = (s: string) => s.toLowerCase().replace(/æ/g, 'ae').replace(/ø/g, 'oe').replace(/å/g, 'aa').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
/** Fagets side under /begreber/: navnet uden parentesen, fx "Ledelse (miljø, energi og økonomi)" → ledelse. */
export const begrebFagSlug = (f: BegrebFag) => slug(f.navn.replace(/\s*\(.*\)$/, ''));
/** Ankeret for en kategori på fagets side. */
export const begrebKatId = (kat: string) => 'kat-' + slug(kat);
// Et begreb hører til et fag gennem sin kategori, så en kategori må kun stå i ét fag.
const fagForKat = new Map(begrebFag.flatMap((f) => f.kat.map((k) => [k, f] as const)));
export const begrebFagFor = (b: Begreb) => fagForKat.get(b.kat)!;

export const STOF_NAVNE: Record<string, string> = {
  vand: 'Vand og vanddamp', r717: 'R717 (ammoniak)', r744: 'R744 (CO₂)', r134a: 'R134a', r290: 'R290 (propan)',
  r1234yf: 'R1234yf', r32: 'R32', r600a: 'R600a (isobutan)', 'fugtig-luft': 'Fugtig luft (Mollier h,x)',
};
const STOF_SLUGS = Object.keys(STOF_NAVNE);

export const formelHref = (id: string) => `/formler/${formelById.get(id)!.o}/#${id}`;
export const begrebHref = (id: string) => `/begreber/${begrebFagSlug(begrebFagFor(begrebById.get(id)!))}/#${id}`;
export const stofHref = (slug: string) => `/stoftabeller/${slug}/`;

/** Fagene, hvor et formelområde indgår. */
export const fagForOmraade = (o: string) => fag.filter((f) => f.formelOmraader.includes(o));

const fejl: string[] = [];
for (const f of fag) {
  for (const o of f.formelOmraader) if (!omraadeById.has(o)) fejl.push(`${f.slug}: ukendt formelområde ${o}`);
  for (const e of f.omraader) {
    for (const id of e.formler ?? []) if (!formelById.has(id)) fejl.push(`${f.slug} / ${e.titel}: ukendt formel ${id}`);
    for (const id of e.begreber ?? []) if (!begrebById.has(id)) fejl.push(`${f.slug} / ${e.titel}: ukendt begreb ${id}`);
    for (const s of e.stof ?? []) if (!STOF_SLUGS.includes(s)) fejl.push(`${f.slug} / ${e.titel}: ukendt stof ${s}`);
  }
}
if (fejl.length) throw new Error('Fejl i src/data/fag.ts:\n' + fejl.join('\n'));

// Begrebsordbogen: hvert begreb skal stå i et fag, hver kategori i ét fag, og "Se også" må kun pege på begreber,
// der findes. Ellers ender et begreb uden side eller et link i ingenting.
const begrebFejl: string[] = [];
const katTal = new Map<string, number>();
for (const f of begrebFag) for (const k of f.kat) katTal.set(k, (katTal.get(k) ?? 0) + 1);
for (const [k, n] of katTal) if (n > 1) begrebFejl.push(`kategorien "${k}" står i ${n} fag`);
// Ankrene (#id og #kat-…) skal være entydige på tværs af fagene, for /begreber/#anker sender videre ud fra dem alene.
const ankre = new Map<string, string>();
for (const k of katTal.keys()) {
  const a = begrebKatId(k);
  if (ankre.has(a)) begrebFejl.push(`kategorierne "${ankre.get(a)}" og "${k}" får begge ankeret #${a}`);
  ankre.set(a, k);
}
for (const b of begreber) if (ankre.has(b.id)) begrebFejl.push(`begrebet ${b.id} har samme anker som kategorien "${ankre.get(b.id)}"`);
if (begrebById.size !== begreber.length) begrebFejl.push(`${begreber.length - begrebById.size} begreb-id'er står mere end én gang`);
const slugs = begrebFag.map(begrebFagSlug);
for (const s of new Set(slugs)) if (slugs.filter((x) => x === s).length > 1) begrebFejl.push(`to fag får adressen /begreber/${s}/`);
for (const b of begreber) {
  if (!fagForKat.has(b.kat)) begrebFejl.push(`${b.id}: kategorien "${b.kat}" står ikke i noget fag`);
  for (const id of b.se) if (!begrebById.has(id)) begrebFejl.push(`${b.id}: "Se også" peger på ukendt begreb ${id}`);
}
if (begrebFejl.length) throw new Error('Fejl i src/data/studie/begreber.json:\n' + begrebFejl.join('\n'));

// Fælles adgang til studiedataene (øjebliksbilledet fra Formelsamlingen) og fagene. Kontrollerer ved build,
// at alle id'er i src/data/fag.ts findes, så et link aldrig peger ud i ingenting.
import formelData from '../data/studie/formler.json';
import begrebData from '../data/studie/begreber.json';
import { fag } from '../data/fag';
import type { Formel } from './formel';

export interface Begreb { id: string; kat: string; t: string; s?: string; kort?: string; d: string; f?: string; u?: string; se: string[] }

export const omraader = [...formelData.omraader].sort((a, b) => a.sort - b.sort);
export const formler = formelData.formler as unknown as Formel[];
export const formelById = new Map(formler.map((f) => [f.id, f]));
export const omraadeById = new Map(omraader.map((o) => [o.id, o]));
export const begrebFag = begrebData.fag;
export const begreber = begrebData.begreber as Begreb[];
export const begrebById = new Map(begreber.map((b) => [b.id, b]));

export const STOF_NAVNE: Record<string, string> = {
  vand: 'Vand og vanddamp', r717: 'R717 (ammoniak)', r744: 'R744 (CO₂)', r134a: 'R134a', r290: 'R290 (propan)',
  r1234yf: 'R1234yf', r32: 'R32', r600a: 'R600a (isobutan)', 'fugtig-luft': 'Fugtig luft (Mollier h,x)',
};
const STOF_SLUGS = Object.keys(STOF_NAVNE);

export const formelHref = (id: string) => `/formler/${formelById.get(id)!.o}/#${id}`;
export const begrebHref = (id: string) => `/begreber/#${id}`;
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

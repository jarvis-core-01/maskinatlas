// Et fasediagram som tekst: i browserens lager og i et link. Et link kan komme fra hvem som helst, så alt bliver
// tjekket og skåret til, før det bruges.
import { DELE, FOELERE } from './anlaeg.ts';
import type { Diagram, Fase, Overgang } from './model.ts';

const tekst = (x: unknown, maks: number) => (typeof x === 'string' ? x.slice(0, maks) : '');
const liste = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);

/** Gør noget ukendt til et rigtigt diagram, eller null, hvis det ikke ligner et. */
export function rens(x: unknown): Diagram | null {
  if (!x || typeof x !== 'object' || !Array.isArray((x as Diagram).faser)) return null;
  const raa = x as Record<string, unknown>;
  const ny = new Map<string, string>();
  const faser = liste(raa.faser).slice(0, 60).filter((f): f is Record<string, unknown> => !!f && typeof f === 'object');
  faser.forEach((f, i) => { const id = tekst(f.id, 20); if (id && !ny.has(id)) ny.set(id, `f${i + 1}`); });
  const til = (y: unknown) => liste(y).slice(0, 12).map((t) => (t === '>' ? '>' : ny.get(tekst(t, 20)))).filter((t): t is string => !!t);
  const overgang = (y: unknown): Overgang[] => liste(y).slice(0, 12).filter((o): o is Record<string, unknown> => !!o && typeof o === 'object').map((o) => {
    const med = til(o.med).filter((m) => m !== '>');
    return { naar: tekst(o.naar, 300), til: til(o.til), ...(med.length ? { med } : {}) };
  });
  const io: NonNullable<Diagram['io']> = {};
  if (raa.io && typeof raa.io === 'object') for (const [n, v] of Object.entries(raa.io).slice(0, 200)) {
    if (!/^[a-z0-9_]{1,80}$/.test(n) || !v || typeof v !== 'object') continue;
    const y = v as Record<string, unknown>;
    io[n] = { ...(y.tekst ? { tekst: tekst(y.tekst, 200) } : {}), ...(y.adresse ? { adresse: tekst(y.adresse, 60) } : {}), ...(y.nc === true ? { nc: true } : {}) };
  }
  const d: Diagram = {
    navn: tekst(raa.navn, 80),
    faser: faser.map((f, i): Fase => ({ id: `f${i + 1}`, navn: tekst(f.navn, 60), ud: tekst(f.ud, 400), videre: overgang(f.videre) })),
    alle: overgang(raa.alle),
  };
  if (Object.keys(io).length) d.io = io;
  if (raa.sikker === true) d.sikker = true;
  if (raa.tank === true) d.tank = true;
  if (raa.anlaeg && typeof raa.anlaeg === 'object') {
    const a: Record<string, string> = {};
    for (const p of [...DELE, ...FOELERE]) { const v = (raa.anlaeg as Record<string, unknown>)[p]; if (typeof v === 'string' && /^[A-Za-z0-9_]{0,80}$/.test(v)) a[p] = v; }
    if (Object.keys(a).length) d.anlaeg = a;
  }
  return d.faser.length ? d : null;
}

export function tilLink(d: Diagram): string {
  const b = new TextEncoder().encode(JSON.stringify(d));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function fraLink(s: string): Diagram | null {
  try {
    const b = Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
    return rens(JSON.parse(new TextDecoder().decode(b)));
  } catch { return null; }
}

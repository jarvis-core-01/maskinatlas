// Sprogene på sitet: dansk på roden (maskinatlas.dk/) og engelsk under /en/ (Machine Atlas).
// Afsnittene har deres egne navne i adressen på hvert sprog, fx /formler/ og /en/formulas/. Indholdet under dem
// (formelområder, fag, komponenter osv.) har engelske slugs fra de oversatte data (src/i18n/data.ts).
import { fmtNum } from '../lib/tal.ts';

export type Sprog = 'da' | 'en';
export const SPROG: Sprog[] = ['da', 'en'];

/**
 * Hvor sitet ligger: '' på maskinatlas.dk og i Android-appen, '/webapp' i webappen (base i astro.config.mjs).
 * Alle adresser til sider laves med sti() og forside() herunder, så de får det med. (Uden for Vite, fx i et script,
 * der kører filen direkte i Node, er import.meta.env der ikke.)
 */
export const BASE = (import.meta.env?.BASE_URL ?? '/').replace(/\/$/, '');

/** Sproget for en adresse: alt under /en/ er engelsk. */
export const sprogFor = (sti: string): Sprog => {
  const s = BASE && sti.startsWith(BASE) ? sti.slice(BASE.length) : sti;
  return s === '/en' || s.startsWith('/en/') ? 'en' : 'da';
};

export const SITENAVN: Record<Sprog, string> = { da: 'Maskinatlas', en: 'Machine Atlas' };

/** Afsnittenes navne i adressen. */
export const AFSNIT = {
  maalinger: { da: 'maalinger', en: 'benchmarks' },
  fag: { da: 'fag', en: 'subjects' },
  formler: { da: 'formler', en: 'formulas' },
  begreber: { da: 'begreber', en: 'concepts' },
  stoftabeller: { da: 'stoftabeller', en: 'property-tables' },
  modeller: { da: 'modeller', en: 'models' },
  komponenter: { da: 'komponenter', en: 'components' },
  skills: { da: 'skills', en: 'ai' },
  blog: { da: 'blog', en: 'blog' },
  om: { da: 'om', en: 'about' },
  soeg: { da: 'soeg', en: 'search' },
  kontakt: { da: 'kontakt', en: 'contact' },
  vaerkstedet: { da: 'vaerkstedet', en: 'workshop' },
  projekter: { da: 'projekter', en: 'projects' },
  vektordiagram: { da: 'vektordiagram', en: 'phasor-diagram' },
  fasediagram: { da: 'fasediagram', en: 'sequence-chart' },
  pidsimulator: { da: 'pid-simulator', en: 'pid-simulator' },
  app: { da: 'app', en: 'app' },
  // Kun i Android-appen (src/pages/[...app].astro): én side pr. formel, værktøjerne og siden om appen.
  formel: { da: 'formel', en: 'formula' },
  vaerktoejer: { da: 'vaerktoejer', en: 'tools' },
  omappen: { da: 'om-appen', en: 'about-the-app' },
} as const;
export type Afsnit = keyof typeof AFSNIT;

/** Forsiden på sproget. */
export const forside = (s: Sprog) => `${BASE}${s === 'en' ? '/en/' : '/'}`;

/** Adressen på et afsnit, evt. med en side under det: sti('en', 'formler', 'pumps') → /en/formulas/pumps/. */
export function sti(s: Sprog, afsnit: Afsnit, ...dele: string[]): string {
  return `${BASE}${s === 'en' ? '/en' : ''}/${AFSNIT[afsnit][s]}/${dele.map((d) => `${d}/`).join('')}`;
}

/** Et afsnits danske adresse (/ eller /formler/ osv.) på sproget. Andre adresser stopper bygget. */
export function afsnitPaa(s: Sprog, daSti: string): string {
  if (daSti === '/') return forside(s);
  const afsnit = (Object.keys(AFSNIT) as Afsnit[]).find((a) => daSti === `/${AFSNIT[a].da}/`);
  if (!afsnit) throw new Error(`${daSti} er ikke et afsnit på sitet (se AFSNIT i src/i18n/sprog.ts)`);
  return sti(s, afsnit);
}

/** Tal med decimalkomma på dansk og decimalpunktum på engelsk. */
export const fmtTal = (s: Sprog, x: number, sig = 4) => (s === 'en' ? fmtNum(x, sig) : fmtNum(x, sig).replace('.', ','));
/** Et tal, som det står i data (eksempeltal, ECTS): punktum bliver til komma på dansk. */
export const visTal = (s: Sprog, x: unknown) =>
  x === undefined || x === null ? '' : s === 'en' ? String(x) : String(x).replace('.', ',');

export const locale = (s: Sprog) => (s === 'en' ? 'en-GB' : 'da-DK');
export const datoLang = (s: Sprog) => new Intl.DateTimeFormat(locale(s), { dateStyle: 'long' });
export const heltal = (s: Sprog) => new Intl.NumberFormat(locale(s));

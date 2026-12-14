// Søgningen i appen (forsiden og Begreber-fanen). Kører i telefonen over data, der står i siden.

const TEGN: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => TEGN[c]);

/** Små bogstaver, uden accenter og med _ som mellemrum, så "delta t" finder Delta_T. */
export const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/_/g, ' ');

const ordStart = (tekst: string, ord: string) => tekst.startsWith(ord) || tekst.includes(` ${ord}`) || tekst.includes(`(${ord}`);

/**
 * Point for et hit (0 = intet hit). Hele søgningen først i navnet giver mest, så ord, der starter et ord i navnet,
 * så ord et sted i navnet, så resten. Alle ord skal findes et sted. navn, resten og q skal være norm()'et.
 */
export function point(navn: string, resten: string, q: string): number {
  const ord = q.split(/\s+/).filter(Boolean);
  if (!ord.length) return 0;
  let p = 0;
  if (navn === q) p += 200;
  else if (navn.startsWith(q)) p += 120;
  else if (navn.includes(q)) p += 60;
  for (const o of ord) {
    if (ordStart(navn, o)) p += 20;
    else if (navn.includes(o)) p += 10;
    else if (ordStart(resten, o)) p += 4;
    else if (resten.includes(o)) p += 2;
    else return 0;
  }
  return p;
}

/** De bedste hits, højst max, sorteret efter point og så korteste navn. */
export function bedste<T extends { navn: string; resten: string }>(liste: T[], q: string, max: number): T[] {
  return liste.map((x) => ({ x, p: point(x.navn, x.resten, q) })).filter((x) => x.p > 0)
    .sort((a, b) => b.p - a.p || a.x.navn.length - b.x.navn.length).slice(0, max).map((x) => x.x);
}

export const PIL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>';
/** En række i en liste: titel, undertekst og evt. mere (fx en formel) under. */
export const raekke = (href: string, titel: string, under: string, ekstra = '') =>
  `<li><a class="app-raekke" href="${esc(href)}"><span>${esc(titel)}<small>${esc(under)}</small>${ekstra}</span>${PIL}</a></li>`;

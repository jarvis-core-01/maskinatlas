// Data, siderne henter i browseren eller giver videre til en AI, på hvert sprog:
// - begrebSoeg: søgefeltet på begrebssiden (og at sende gamle links /begreber/#id videre)
// - formlerJson / begreberJson: de engelske formler og begreber samlet i én fil til "For your AI" (/en/data/)
import { begrebKatId, data } from './data';
import type { Sprog } from './sprog';

const json = (x: unknown) => new Response(JSON.stringify(x), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });

/** Titel, symbol og kort forklaring for hvert begreb og nummeret på det fag, det står i. */
export function begrebSoeg(s: Sprog) {
  const d = data(s);
  const nr = new Map(d.begrebFag.map((f, i) => [f, i]));
  return json({
    fag: d.begrebFag.map((f) => ({ navn: f.navn, slug: f.slug })),
    kat: Object.fromEntries(d.begrebFag.flatMap((f, i) => f.kat.map((k) => [begrebKatId(k), i]))),
    begreber: d.begreber.map((b) => [b.id, b.t, b.s ?? '', b.kort ?? '', nr.get(d.begrebFagFor(b))]),
  });
}

const OM = {
  site: 'https://maskinatlas.dk/en/',
  license: 'CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/)',
  author: 'Claus Holgersen',
};

/** Alle formler på engelsk med samme felter som src/data/studie/formler.json. */
export function formlerJson() {
  const d = data('en');
  return json({
    ...OM,
    note: 'Formulas from Machine Atlas. v: symbol → [meaning, unit (math.js), example value]. Equations use math.js syntax.',
    areas: d.omraader.map(({ id, navn, gruppe }) => ({ id, name: navn, group: gruppe })),
    formulas: d.formler.map((f) => ({
      id: f.id, area: f.o, name: f.n, equation: f.eq, explanation: f.k, v: f.v, uses: f.brug, tags: f.t,
      ...(f.chk && { checks: f.chk }), ...(f.kilde && { note: f.kilde }),
    })),
  });
}

/** Alle begreber på engelsk. */
export function begreberJson() {
  const d = data('en');
  return json({
    ...OM,
    note: 'Concepts from Machine Atlas. s: symbol, u: unit, f: formula, see: ids of related concepts.',
    subjects: d.begrebFag.map((f) => ({ name: f.navn, semester: f.sem, categories: f.kat })),
    concepts: d.begreber.map((b) => ({
      id: b.id, category: b.kat, title: b.t, ...(b.s && { s: b.s }), ...(b.kort && { short: b.kort }), definition: b.d,
      ...(b.u && { u: b.u }), ...(b.f && { f: b.f }), see: b.se,
    })),
  });
}

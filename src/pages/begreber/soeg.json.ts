// Data til søgefeltet på /begreber/ og til at sende gamle links (/begreber/#id) videre: titel, symbol og kort
// forklaring for hvert begreb og nummeret på det fag, det står i. Hentes først, når den skal bruges.
import { begreber, begrebFag, begrebFagFor, begrebFagSlug, begrebKatId } from '../../lib/studie';

export function GET() {
  const nr = new Map(begrebFag.map((f, i) => [f, i]));
  const data = {
    fag: begrebFag.map((f) => ({ navn: f.navn, slug: begrebFagSlug(f) })),
    kat: Object.fromEntries(begrebFag.flatMap((f, i) => f.kat.map((k) => [begrebKatId(k), i]))),
    begreber: begreber.map((b) => [b.id, b.t, b.s ?? '', b.kort ?? '', nr.get(begrebFagFor(b))]),
  };
  return new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}

// De engelske formler, begreber og stoftabeller som hele filer med samme opbygning som src/data/studie/*.json, til
// den engelske udgave af skill'en Maskinatlas' tal (skills/en/machine-atlas-numbers, se scripts/pak-skills.mjs).
// Teksterne kommer fra src/data/en/; tal, ligninger, symboler og id'er fra src/data/studie/. Formelområder, fag og
// stoffer får desuden deres engelske slug, så skill'en kan skrive links til /en/.
// Siderne selv bruger src/i18n/data.ts, som også stopper bygget, hvis en tekst mangler; det gør denne fil ikke.
import { readFile } from 'node:fs/promises';

const laes = async (sti) => JSON.parse(await readFile(new URL(`../src/data/${sti}`, import.meta.url), 'utf8'));
const slugAf = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export async function engelskeData() {
  const [formler, begreber, stof, enFormler, enBegreber, enStof] = await Promise.all([
    laes('studie/formler.json'), laes('studie/begreber.json'), laes('studie/stof.json'),
    laes('en/formler.json'), laes('en/begreber.json'), laes('en/stof.json'),
  ]);
  const omraader = formler.omraader.map((o) => ({ ...o, ...enFormler.omraader[o.id] }));
  const f = formler.formler.map((x) => {
    const e = enFormler.formler[x.id];
    return {
      ...x,
      n: e.n,
      k: e.k,
      v: Object.fromEntries(Object.entries(x.v).map(([s, [, ...resten]]) => [s, [e.v[s], ...resten]])),
      brug: e.brug,
      t: e.t,
      ...(x.chk && { chk: x.chk.map(([b], i) => [b, e.chk[i]]) }),
      ...(x.kilde && { kilde: e.kilde }),
    };
  });
  const katEn = new Map();
  const fag = begreber.fag.map((x) => {
    const e = enBegreber.fag[x.navn];
    for (const k of x.kat) katEn.set(k, e.kat[k]);
    return { navn: e.navn, sem: x.sem, kat: x.kat.map((k) => e.kat[k]), slug: slugAf(e.navn.replace(/\s*\(.*\)$/, '')) };
  });
  const b = begreber.begreber.map((x) => {
    const e = enBegreber.begreber[x.id];
    return { ...x, kat: katEn.get(x.kat), t: e.t, ...(x.kort && { kort: e.kort }), d: e.d, ...(x.u && { u: e.u ?? x.u }), ...(x.s && e.s && { s: e.s }) };
  });
  const stoffer = stof.stoffer.map((x) => {
    const e = enStof[x.slug];
    return { ...x, slug: e.slug, navn: e.navn, reference: e.reference, tabeller: x.tabeller.map((t, i) => ({ ...t, titel: e.tabeller[i] })) };
  });
  return {
    formler: { omraader, formler: f },
    begreber: { fag, begreber: b },
    stof: { stoffer, luft: { ...stof.luft, kilde: enStof['fugtig-luft'].kilde } },
  };
}

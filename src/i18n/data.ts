// Studiedata, fag, stoftabeller og komponenter på hvert sprog. Dansk er originalen (src/data/studie/, src/data/fag.ts,
// src/komponenter/); den engelske tekst ligger for sig i src/data/en/ og src/komponenter/en/, slået op efter id.
// Id'erne er de samme på begge sprog; kun teksterne og slugsene i adresserne er oversat.
//
// Mangler en engelsk tekst, stopper bygget med en liste over alt, der mangler (Claus' valg 2026-12-09: den engelske
// side må aldrig være halvt dansk). Ret det ved at skrive den engelske tekst samme sted som de andre.
import {
  omraader as daOmraader, formler as daFormler, begrebFag as daBegrebFag, begreber as daBegreber, STOF_NAVNE,
  begrebFagFor as daBegrebFagFor, type Begreb, type BegrebFag,
} from '../lib/studie';
import { fag as daFag, moduler as daModuler, type Fag, type Modul, type Link } from '../data/fag';
import { komponenter as daKomponenter } from '../komponenter';
import type { Komponent } from '../komponenter/typer';
import type { Formel } from '../lib/formel';
import stof from '../data/studie/stof.json';
import enFormler from '../data/en/formler.json';
import enBegreber from '../data/en/begreber.json';
import enFag from '../data/en/fag.json';
import enStof from '../data/en/stof.json';
import { BASE, sti, type Afsnit, type Sprog } from './sprog';
import { APP } from '../data/app';

/** Den engelske tekst til én komponent (src/komponenter/en/<id>.json). */
export interface EnKomponent {
  slug: string;
  titel: string;
  beskrivelse: string;
  kilde: {
    /** Kun hvis dokumentets titel eller udgiverfeltet er på dansk; ellers bruges det danske felt, som det står. */
    titel?: string;
    udgiver?: string;
    model: string;
    udgave: string;
    maal: string[];
    antaget: string[];
    stykliste: string;
    bilag?: { titel?: string; udgiver?: string; udgave: string; brugtTil: string }[];
  };
  grupper?: Record<string, string>;
  dele: string[];
  labels?: Record<string, { navn?: string; def?: string; enhed?: string }>;
}
const enKomponenter = import.meta.glob<EnKomponent>('../komponenter/en/*.json', { eager: true, import: 'default' });

export interface Omraade { id: string; navn: string; gruppe: string; sort: number; slug: string }
export type LokBegrebFag = BegrebFag & { slug: string; da: string };
export type LokKomponent = Komponent & { slug: string };
export interface LokStof { id: string; slug: string; daSlug: string; navn: string; reference: string; tabelTitler: string[] }
export type LokModul = { navn: string; omraadeNavn: string; fodnote: string };

export interface Lok {
  sprog: Sprog;
  omraader: Omraade[];
  omraadeById: Map<string, Omraade>;
  formler: Formel[];
  formelById: Map<string, Formel>;
  begrebFag: LokBegrebFag[];
  begreber: Begreb[];
  begrebById: Map<string, Begreb>;
  begrebFagFor: (b: Begreb) => LokBegrebFag;
  fag: Fag[];
  moduler: Record<Modul, LokModul>;
  komponenter: LokKomponent[];
  komponentById: Map<string, LokKomponent>;
  stoffer: LokStof[];
  /** Stoffets navn ud fra den danske slug (som fag.ts bruger), inkl. "fugtig-luft". */
  stofNavn: (daSlug: string) => string;
  /** Faget ud fra dets navn på et af sprogene (komponenter og noter skriver det danske navn). */
  fagFor: (navn: string) => Fag;
  /** Hvor en formel står: på sitet ankeret på områdets side, i appen formlens egen side. */
  formelHref: (id: string) => string;
  /** Formlens egen side i appen (src/pages/[...app].astro) og dens navn i adressen. */
  formelSide: (id: string) => string;
  formelSlug: (id: string) => string;
  begrebHref: (id: string) => string;
  stofHref: (daSlug: string) => string;
  omraadeHref: (id: string) => string;
  begrebFagHref: (f: LokBegrebFag) => string;
  fagHref: (navn: string) => string;
  komponentHref: (id: string) => string;
}

const slugAf = (s: string) =>
  s.toLowerCase().replace(/æ/g, 'ae').replace(/ø/g, 'oe').replace(/å/g, 'aa').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
/** Ankeret for en kategori på fagets side. */
export const begrebKatId = (kat: string) => 'kat-' + slugAf(kat);
const fagSlugAf = (navn: string) => slugAf(navn.replace(/\s*\(.*\)$/, ''));

// Tekster, der vises på en 3D-model, må ikke have tal (se src/komponenter/tjek.ts); kildeteksterne ikke mål med enhed.
const CIFFER = /[0-9]/;
const MAAL = /[0-9]\s*(mm|cm|m|µm|kW|W|bar|kPa|MPa|Pa|°|rpm|min|l\/min|L\/min|m³|cm³|Nm|Hz|%|kg)(?![a-z])/i;
// Danske ord, der afslører en dansk titel eller udgiver (producenternes egne navne er tyske, engelske osv.).
const DANSK = /\b(kopi|hos|hentet|forhandler|forhandleren|egne?|datablad|katalog|bladet|og|ikke|fra)\b|[æøå]/i;
// Danske ord i en enhed eller et symbol ("V eller %", "K·døgn", "o/min", "ØD, ND"). Enheder og symboler bruges
// uændret på engelsk, medmindre de har sådan et ord; så skal den engelske udgave stå i filen.
const DANSK_ENHED = /[æøåÆØÅ]|\b(eller|og|tid|timer?|år|kr|o\/min|omdr)\b/;

function byg(s: Sprog): Lok {
  const en = s === 'en';
  const mangler: string[] = [];
  const tekst = (hvor: string, v: unknown): string => {
    if (typeof v === 'string' && v.trim()) return v;
    mangler.push(hvor);
    return '';
  };
  // En dansk enhed eller et dansk symbol, der bruges uændret på engelsk, må ikke have danske ord.
  const udenDansk = (hvor: string, v: string) => {
    if (DANSK_ENHED.test(v)) mangler.push(`${hvor}: "${v}" har et dansk ord; skriv den engelske udgave`);
    return v;
  };
  const liste = (hvor: string, v: unknown, n: number): string[] => {
    if (Array.isArray(v) && v.length === n && v.every((x) => typeof x === 'string' && x.trim())) return v;
    mangler.push(`${hvor} (skal have ${n} punkter)`);
    return Array(n).fill('');
  };

  // Formelområder og formler
  const eo = enFormler.omraader as Record<string, { navn: string; gruppe: string; slug: string }>;
  const omraader: Omraade[] = daOmraader.map((o) =>
    en
      ? { ...o, navn: tekst(`formler.omraader.${o.id}.navn`, eo[o.id]?.navn), gruppe: tekst(`formler.omraader.${o.id}.gruppe`, eo[o.id]?.gruppe), slug: tekst(`formler.omraader.${o.id}.slug`, eo[o.id]?.slug) }
      : { ...o, slug: o.id },
  );
  type EnFormel = { n: string; k: string; v: Record<string, string>; brug: string[]; t: string[]; chk?: string[]; kilde?: string };
  const ef = enFormler.formler as Record<string, EnFormel>;
  const formler: Formel[] = !en ? daFormler : daFormler.map((f) => {
    const e = ef[f.id];
    const h = `formler.formler.${f.id}`;
    if (!e) {
      mangler.push(h);
      return f;
    }
    return {
      ...f,
      n: tekst(`${h}.n`, e.n),
      k: tekst(`${h}.k`, e.k),
      v: Object.fromEntries(Object.entries(f.v).map(([sym, [navn, ...resten]]) => [sym, [tekst(`${h}.v.${sym}`, e.v?.[sym]), ...resten]])) as Formel['v'],
      brug: liste(`${h}.brug`, e.brug, f.brug.length),
      t: liste(`${h}.t`, e.t, f.t.length),
      ...(f.chk && (() => {
        const beskeder = liste(`${h}.chk`, e.chk, f.chk!.length);
        return { chk: f.chk!.map(([b], i) => [b, beskeder[i]] as [string, string]) };
      })()),
      ...(f.kilde && { kilde: tekst(`${h}.kilde`, e.kilde) }),
    };
  });

  // Begreber: fag, kategorier og begreberne selv
  type EnBegrebFag = { navn: string; kat: Record<string, string> };
  const ebf = enBegreber.fag as Record<string, EnBegrebFag>;
  const katEn = new Map<string, string>();
  const begrebFag: LokBegrebFag[] = daBegrebFag.map((f) => {
    if (!en) return { ...f, slug: fagSlugAf(f.navn), da: f.navn };
    const e = ebf[f.navn];
    const navn = tekst(`begreber.fag["${f.navn}"].navn`, e?.navn);
    const kat = f.kat.map((k) => {
      const ek = tekst(`begreber.fag["${f.navn}"].kat["${k}"]`, e?.kat?.[k]);
      katEn.set(k, ek);
      return ek;
    });
    return { ...f, navn, kat, slug: fagSlugAf(navn), da: f.navn };
  });
  // s kun, hvor symbolet er en dansk forkortelse (fx ØD, ND → TDC, BDC); matematiske symboler skrives aldrig om.
  type EnBegreb = { t: string; kort?: string; d: string; u?: string; s?: string };
  const eb = enBegreber.begreber as Record<string, EnBegreb>;
  const begreber: Begreb[] = !en ? daBegreber : daBegreber.map((b) => {
    const e = eb[b.id];
    const h = `begreber.begreber.${b.id}`;
    if (!e) {
      mangler.push(h);
      return b;
    }
    return {
      ...b,
      kat: katEn.get(b.kat) ?? b.kat,
      t: tekst(`${h}.t`, e.t),
      ...(b.kort && { kort: tekst(`${h}.kort`, e.kort) }),
      d: tekst(`${h}.d`, e.d),
      ...(b.u && { u: e.u ?? udenDansk(`${h}.u`, b.u) }),
      // Et symbol med fodtegn (H_ø, η_ø) er matematik og står også i formlen, så det bliver; en forkortelse (ØD, ND) skal oversættes.
      ...(b.s && { s: e.s ?? (b.s.split(', ').some((x) => !x.includes('_') && DANSK_ENHED.test(x)) ? udenDansk(`${h}.s`, b.s) : b.s) }),
    };
  });
  const daFagIndex = new Map(daBegrebFag.map((f, i) => [f, i]));
  const begrebById = new Map(begreber.map((b) => [b.id, b]));
  const daBegrebById = new Map(daBegreber.map((b) => [b.id, b]));
  const begrebFagFor = (b: Begreb) => begrebFag[daFagIndex.get(daBegrebFagFor(daBegrebById.get(b.id)!))!];

  // Fag
  type EnFagData = { slug: string; navn: string; del?: Record<string, string>; omraader: string[] };
  const efag = enFag.fag as Record<string, EnFagData>;
  const emod = enFag.moduler as Record<Modul, LokModul>;
  const moduler = (en
    ? Object.fromEntries((Object.keys(daModuler) as Modul[]).map((m) => [m, {
      navn: tekst(`fag.moduler.${m}.navn`, emod[m]?.navn),
      omraadeNavn: tekst(`fag.moduler.${m}.omraadeNavn`, emod[m]?.omraadeNavn),
      fodnote: tekst(`fag.moduler.${m}.fodnote`, emod[m]?.fodnote),
    }]))
    : daModuler) as Record<Modul, LokModul>;

  // Komponenter (før fagene, så linkene til dem kan få den engelske titel)
  const komponenter: LokKomponent[] = daKomponenter.map((k) => (en ? lokKomponent(k) : { ...k, slug: k.id }));
  function lokKomponent(k: Komponent): LokKomponent {
    const e = enKomponenter[`../komponenter/en/${k.id}.json`];
    const h = `src/komponenter/en/${k.id}.json`;
    if (!e) {
      mangler.push(`${h} (filen findes ikke)`);
      return { ...k, slug: k.id };
    }
    const kk = k.kilde;
    const ebilag = e.kilde?.bilag ?? [];
    if ((kk.bilag?.length ?? 0) !== ebilag.length) mangler.push(`${h}: kilde.bilag (skal have ${kk.bilag?.length ?? 0} punkter)`);
    const uden = (hvor: string, v: string) => {
      if (CIFFER.test(v)) mangler.push(`${h}: ${hvor} indeholder et tal ("${v}"); skriv det med bogstaver`);
      return v;
    };
    const udenMaal = (hvor: string, v: string) => {
      if (MAAL.test(v)) mangler.push(`${h}: ${hvor} indeholder et mål ("${v}"); beskriv målet uden tallet`);
      return v;
    };
    const lbl = (id: string) => e.labels?.[id];
    // Titel og udgiver står, som producenten skriver dem, men et dansk ord (fx "kopi hos forhandleren …") kræver en
    // engelsk udgave i filen.
    const original = (hvor: string, da: string, engelsk: string | undefined) => {
      if (engelsk) return engelsk;
      if (DANSK.test(da)) mangler.push(`${h}: ${hvor} er på dansk ("${da}"); skriv den engelske`);
      return da;
    };
    return {
      ...k,
      slug: tekst(`${h}: slug`, e.slug),
      titel: uden('titel', tekst(`${h}: titel`, e.titel)),
      beskrivelse: uden('beskrivelse', tekst(`${h}: beskrivelse`, e.beskrivelse)),
      kilde: {
        ...kk,
        titel: original('kilde.titel', kk.titel, e.kilde?.titel),
        udgiver: original('kilde.udgiver', kk.udgiver, e.kilde?.udgiver),
        model: tekst(`${h}: kilde.model`, e.kilde?.model),
        udgave: tekst(`${h}: kilde.udgave`, e.kilde?.udgave),
        maal: liste(`${h}: kilde.maal`, e.kilde?.maal, kk.maal.length).map((x) => udenMaal('kilde.maal', x)),
        antaget: liste(`${h}: kilde.antaget`, e.kilde?.antaget, kk.antaget.length).map((x) => udenMaal('kilde.antaget', x)),
        stykliste: udenMaal('kilde.stykliste', tekst(`${h}: kilde.stykliste`, e.kilde?.stykliste)),
        ...(kk.bilag && {
          bilag: kk.bilag.map((b, i) => ({
            ...b,
            titel: original(`kilde.bilag[${i}].titel`, b.titel, ebilag[i]?.titel),
            udgiver: original(`kilde.bilag[${i}].udgiver`, b.udgiver, ebilag[i]?.udgiver),
            udgave: tekst(`${h}: kilde.bilag[${i}].udgave`, ebilag[i]?.udgave),
            brugtTil: udenMaal(`kilde.bilag[${i}].brugtTil`, tekst(`${h}: kilde.bilag[${i}].brugtTil`, ebilag[i]?.brugtTil)),
          })),
        }),
      },
      dele: (() => {
        const navne = liste(`${h}: dele`, e.dele, k.dele.length);
        return k.dele.map((d, i) => ({ ...d, navn: uden(`dele[${i}]`, navne[i]) }));
      })(),
      labels: k.labels.map((l) => ({
        ...l,
        ...(l.gruppe && { gruppe: uden(`grupper["${l.gruppe}"]`, tekst(`${h}: grupper["${l.gruppe}"]`, e.grupper?.[l.gruppe])) }),
        ...(l.navn && { navn: uden(`labels.${l.id}.navn`, tekst(`${h}: labels.${l.id}.navn`, lbl(l.id)?.navn)) }),
        ...(l.def && { def: uden(`labels.${l.id}.def`, tekst(`${h}: labels.${l.id}.def`, lbl(l.id)?.def)) }),
        ...(l.enhed && { enhed: uden(`labels.${l.id}.enhed`, lbl(l.id)?.enhed ?? udenDansk(`${h}: labels.${l.id}.enhed`, l.enhed)) }),
      })),
    };
  }
  const komponentById = new Map(komponenter.map((k) => [k.id, k]));
  const komponentHref = (id: string) => sti(s, 'komponenter', komponentById.get(id)!.slug);

  // Værktøjer på sitet, som fagene linker til (src/data/fag.ts): afsnittet og den engelske titel.
  const VAERKTOEJ: Record<string, { afsnit: Afsnit; titel: string }> = {
    '/vektordiagram/': { afsnit: 'vektordiagram', titel: 'Phasor diagram for three-phase loads' },
    '/fasediagram/': { afsnit: 'fasediagram', titel: 'Sequence chart: draw it, run it and get the ladder' },
    '/pid-simulator/': { afsnit: 'pidsimulator', titel: 'PID simulator: step response, tuning and running it yourself' },
  };
  // Noter under formlerne (content collections): engelsk titel ud fra den danske slug.
  const noteTitler = enFag.noter as Record<string, { slug: string; titel: string }>;
  const lokLink = (l: Link): Link => {
    // På dansk står adressen fra fag.ts, som den er (i webappen med /webapp foran).
    if (!en) return BASE ? { ...l, href: BASE + l.href } : l;
    const v = VAERKTOEJ[l.href];
    if (v) return { href: sti(s, v.afsnit), titel: v.titel, type: 'Tool' };
    const komp = l.href.match(/^\/komponenter\/([^/]+)\/$/);
    if (komp) return { href: komponentHref(komp[1]), titel: komponentById.get(komp[1])!.titel, type: '3D component' };
    const note = l.href.match(/^\/formler\/([^/]+)\/$/);
    if (note) {
      const n = noteTitler[note[1]];
      return { href: sti(s, 'formler', tekst(`fag.noter.${note[1]}.slug`, n?.slug)), titel: tekst(`fag.noter.${note[1]}.titel`, n?.titel), type: 'Notes' };
    }
    mangler.push(`fag: link uden engelsk udgave (${l.href})`);
    return l;
  };
  const fag: Fag[] = daFag.map((f) => {
    // På dansk er fagene, som de står i fag.ts; i webappen får deres links /webapp foran (lokLink).
    if (!en) return BASE ? { ...f, omraader: f.omraader.map((o) => (o.links ? { ...o, links: o.links.map(lokLink) } : o)) } : f;
    const e = efag[f.slug];
    const h = `fag.fag.${f.slug}`;
    const titler = liste(`${h}.omraader`, e?.omraader, f.omraader.length);
    return {
      ...f,
      slug: tekst(`${h}.slug`, e?.slug),
      navn: tekst(`${h}.navn`, e?.navn),
      ...(f.del && { del: tekst(`${h}.del`, e?.del) }),
      omraader: f.omraader.map((o, i) => ({ ...o, titel: titler[i], ...(o.links && { links: o.links.map(lokLink) }) })),
    };
  });
  const fagNavn = new Map<string, Fag>();
  daFag.forEach((f, i) => {
    fagNavn.set(f.navn, fag[i]);
    fagNavn.set(fag[i].navn, fag[i]);
  });
  const fagFor = (navn: string) => {
    const f = fagNavn.get(navn);
    if (!f) throw new Error(`Ukendt fag "${navn}": brug et navn fra src/data/fag.ts`);
    return f;
  };

  // Stoftabeller
  type EnStof = { slug: string; navn: string; reference?: string; tabeller?: string[] };
  const est = enStof as Record<string, EnStof>;
  const stoffer: LokStof[] = stof.stoffer.map((x) => {
    const e = est[x.slug];
    const h = `stof.${x.slug}`;
    return en
      ? { id: x.id, daSlug: x.slug, slug: tekst(`${h}.slug`, e?.slug), navn: tekst(`${h}.navn`, e?.navn), reference: tekst(`${h}.reference`, e?.reference), tabelTitler: liste(`${h}.tabeller`, e?.tabeller, x.tabeller.length) }
      : { id: x.id, daSlug: x.slug, slug: x.slug, navn: x.navn, reference: x.reference, tabelTitler: x.tabeller.map((t) => t.titel) };
  });
  const stofSlug = (daSlug: string) => (en ? tekst(`stof.${daSlug}.slug`, est[daSlug]?.slug) : daSlug);
  const stofNavn = (daSlug: string) => (en ? tekst(`stof.${daSlug}.kortNavn`, (est[daSlug] as EnStof & { kortNavn?: string })?.kortNavn) : STOF_NAVNE[daSlug]);
  for (const k of Object.keys(STOF_NAVNE)) {
    stofSlug(k);
    stofNavn(k);
  }

  // Slugs og ankre skal være entydige, ellers peger to sider på samme adresse.
  const dubletter = (hvad: string, xs: string[]) => {
    const set = new Set<string>();
    for (const x of xs) {
      if (set.has(x)) mangler.push(`${hvad} "${x}" står to gange`);
      set.add(x);
    }
  };
  if (en) {
    dubletter('formelområde-slug', omraader.map((o) => o.slug));
    dubletter('begrebsfag-slug', begrebFag.map((f) => f.slug));
    dubletter('kategori-anker', [...begrebFag.flatMap((f) => f.kat.map(begrebKatId)), ...begreber.map((b) => b.id)]);
    dubletter('fag-slug', fag.map((f) => f.slug));
    dubletter('komponent-slug', komponenter.map((k) => k.slug));
    dubletter('stof-slug', [...stoffer.map((x) => x.slug), stofSlug('fugtig-luft')]);
  }

  if (mangler.length) {
    throw new Error(
      `Den engelske udgave mangler ${mangler.length} tekster. Skriv dem i src/data/en/ eller src/komponenter/en/:\n  - ` +
        mangler.slice(0, 200).join('\n  - ') + (mangler.length > 200 ? `\n  … og ${mangler.length - 200} mere` : ''),
    );
  }

  const omraadeById = new Map(omraader.map((o) => [o.id, o]));
  const formelById = new Map(formler.map((f) => [f.id, f]));
  // Formlens side i appen hedder id'et med små bogstaver, for Windows skelner ikke mellem store og små bogstaver i
  // filnavne. Skiller to id'er sig kun ved det (kl-Q0 og kl-q0), får den sidste -2 (og en tredje -3).
  const formelSlugs = new Map<string, string>();
  const brugte = new Set<string>();
  for (const f of formler) {
    const grund = f.id.toLowerCase();
    let slug = grund;
    for (let n = 2; brugte.has(slug); n++) slug = `${grund}-${n}`;
    brugte.add(slug);
    formelSlugs.set(f.id, slug);
  }
  const formelSide = (id: string) => sti(s, 'formel', formelSlugs.get(id)!);
  const omraadeHref = (id: string) => sti(s, 'formler', omraadeById.get(id)!.slug);
  const begrebFagHref = (f: LokBegrebFag) => sti(s, 'begreber', f.slug);
  return {
    sprog: s,
    omraader,
    omraadeById,
    formler,
    formelById,
    begrebFag,
    begreber,
    begrebById,
    begrebFagFor,
    fag,
    moduler,
    komponenter,
    komponentById,
    stoffer,
    stofNavn,
    fagFor,
    formelHref: (id) => (APP ? formelSide(id) : `${omraadeHref(formelById.get(id)!.o)}#${id}`),
    formelSide,
    formelSlug: (id) => formelSlugs.get(id)!,
    begrebHref: (id) => `${begrebFagHref(begrebFagFor(begrebById.get(id)!))}#${id}`,
    stofHref: (daSlug) => sti(s, 'stoftabeller', stofSlug(daSlug)),
    omraadeHref,
    begrebFagHref,
    fagHref: (navn) => sti(s, 'fag', fagFor(navn).slug),
    komponentHref,
  };
}

const cache = new Map<Sprog, Lok>();
/** Alt indhold på sproget. Bygges én gang pr. sprog og stopper bygget, hvis en engelsk tekst mangler. */
export function data(s: Sprog): Lok {
  let d = cache.get(s);
  if (!d) {
    d = byg(s);
    cache.set(s, d);
  }
  return d;
}

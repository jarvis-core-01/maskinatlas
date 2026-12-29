// Fasediagrammet som data, og hvad navnene i det er: indgange, udgange, timere og tællere. Man skal ikke erklære noget:
// det, der tændes i en fase, er en udgang, og det, en betingelse venter på, er en indgang.
import { atomer, iecTid, laes, NAVN, Skrivefejl, type Udtryk } from './betingelse.ts';

export interface Overgang {
  naar: string;
  /** Id'er på de faser, der begynder. '>' er den næste fase i listen. Flere id'er er samtidige faser. */
  til: string[];
  /** Andre faser, der også skal være aktive (samling af samtidige faser). */
  med?: string[];
}
export interface Fase {
  id: string;
  navn: string;
  /** Det, der er tændt i fasen, med komma imellem: "Pumpe, V1, T1 = 10 s, C1 + 1". */
  ud: string;
  videre: Overgang[];
}
export interface Diagram {
  navn: string;
  faser: Fase[];
  /** Gælder fra alle faser, fx nødstop. */
  alle: Overgang[];
  /**
   * Til I/O-listen; nøglen er navnet i programmet med små bogstaver. nc er en brydekontakt: signalet er til, når
   * den ikke er påvirket (fx Stop), så kontakten i ladder vendes om. I diagrammet betyder navnet altid "påvirket".
   */
  io?: Record<string, { tekst?: string; adresse?: string; nc?: boolean }>;
  /** Regn alle betingelser ud, før der skiftes fase (se Valg i ladder.ts). */
  sikker?: boolean;
  /** Kører diagrammet på 3D-tanken, så den styrer følerne? */
  tank?: boolean;
  /** Tankens dele, hvor man selv har valgt navnet (se kobl i anlaeg.ts). Tom tekst betyder, at intet sidder på delen. */
  anlaeg?: Record<string, string>;
}

export type Handling =
  | { k: 'ud'; navn: string }
  | { k: 'slukket'; navn: string }
  | { k: 'timer'; navn: string; ms: number | null }
  | { k: 'taelOp'; navn: string }
  | { k: 'nulstil'; navn: string };

export type Slags = 'ind' | 'analog' | 'ud' | 'timer' | 'taeller' | 'fase';
export interface Symbol { navn: string; ident: string; slags: Slags; ms?: number }

export interface Fejl {
  art: 'fejl' | 'advarsel' | 'tip';
  da: string;
  en: string;
  /** Hvor: fasens id ('*' er "fra alle faser"), feltet, og hvilken vej videre. */
  fase?: string;
  felt?: 'navn' | 'ud' | 'naar' | 'til';
  nr?: number;
}

/** En overgang med læst betingelse og rigtige id'er. fra er tom, når den gælder fra alle faser. */
export interface LaestOvergang { fra: string[]; til: string[]; naar: Udtryk; ejer: string; nr: number; alle: boolean }
export interface Laest {
  d: Diagram;
  overgange: LaestOvergang[];
  handlinger: Map<string, Handling[]>;
  symboler: Map<string, Symbol>;
  /** Fasernes navne i programmet. */
  faseIdent: Map<string, string>;
  fejl: Fejl[];
}

/** Ord, som PLC'en selv bruger, og som derfor ikke kan være navne. */
const OPTAGET = new Set(
  ('abs add and andn any array at bool by byte cal case constant ct ctd ctu ctud date dint div do dt dword else elsif end_case end_for end_if exit exp ' +
   'f_trig false for function ge gt if int interval jmp ld le limit ln log lreal lt lword max min mod move mul mux n ne not of or orn program r r_trig real ' +
   'repeat return rol ror rs s sel shl shr sint sqrt sr st stn string struct sub tan then time to tod tof ton tp true type udint uint ulint until usint var ' +
   'while with word xor eq ret jmpc retc calc resource task on super this').split(' '),
);

/** Et navn, PLC'en kan bruge: kun a–z, tal og _, og aldrig et optaget ord. */
export function ident(navn: string): string {
  let s = navn.trim().replace(/æ/g, 'ae').replace(/ø/g, 'oe').replace(/å/g, 'aa').replace(/Æ/g, 'Ae').replace(/Ø/g, 'Oe').replace(/Å/g, 'Aa')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9_]+/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '');
  if (!s) s = 'X';
  if (/^\d/.test(s)) s = `N${s}`;
  return OPTAGET.has(s.toLowerCase()) ? `${s}_1` : s;
}
const faseNavn = (f: Fase, i: number) => {
  const s = ident(f.navn || String(i));
  return /^(fase|phase)/i.test(s) || /^init$/i.test(s) ? s : `Fase_${s.replace(/^N(?=\d)/, '')}`;
};
const noegle = (navn: string) => ident(navn).toLowerCase();

/** Læser feltet med det, der er tændt i en fase. */
export function laesHandlinger(tekst: string): Handling[] {
  const ud: Handling[] = [];
  // Komma skiller, men ikke decimalkommaet i "2,5 s"
  let pos = 0;
  for (const raa of tekst.split(/[;\n]|,(?!\d)/)) {
    const start = pos + (raa.length - raa.trimStart().length);
    pos += raa.length + 1;
    const s = raa.trim();
    if (!s) continue;
    let m: RegExpMatchArray | null;
    if ((m = s.match(/^(.+?)\s*(?:\+\s*1|\+\+)$/)) || (m = s.match(/^(?:tæl|count)\s+(.+)$/i))) { ud.push({ k: 'taelOp', navn: gyldig(m[1], start) }); continue; }
    if ((m = s.match(/^(.+?)\s*:=\s*\1\s*\+\s*1$/i))) { ud.push({ k: 'taelOp', navn: gyldig(m[1], start) }); continue; }
    if ((m = s.match(/^(?:nulstil|reset)\s+(.+)$/i))) { ud.push({ k: 'nulstil', navn: gyldig(m[1], start) }); continue; }
    if ((m = s.match(/^(.+?)\s*(?::=|=|:)\s*(.+)$/)) || (m = s.match(/^(T\w*)\s+(\d.*)$/i))) {
      const navn = gyldig(m[1], start);
      const v = m[2].trim();
      if (/^(1|true|sand|on|til)$/i.test(v)) { ud.push({ k: 'ud', navn }); continue; }
      if (/^(0|false|falsk|off|fra)$/i.test(v)) { ud.push({ k: 'slukket', navn }); continue; }
      const iec = v.match(/^T(?:IME)?#(.+)$/i);
      if (iec) { ud.push({ k: 'timer', navn, ms: iecTid(iec[1]) }); continue; }
      let t: Udtryk | null = null;
      try { t = laes(v); } catch { /* forklares nedenfor */ }
      if (t?.k === 'tid') { ud.push({ k: 'timer', navn, ms: t.ms }); continue; }
      throw new Skrivefejl(start, `"${s}" kan ikke bruges i en fase. Skriv en udgang (Pumpe), en timer (T1 = 10 s) eller en tæller (C1 + 1)`, `"${s}" cannot be used in a phase. Write an output (Pump), a timer (T1 = 10 s) or a counter (C1 + 1)`);
    }
    ud.push({ k: 'ud', navn: gyldig(s, start) });
  }
  return ud;
}
function gyldig(s: string, pos: number): string {
  const n = s.trim();
  // Udgange må gerne have mellemrum og bindestreg ("Ventil 1"); de bliver til _ i programmet
  if (!NAVN.test(n) || !/^[A-Za-zÆØÅæøåÄÖÜäöü0-9_ .-]+$/.test(n)) throw new Skrivefejl(pos, `"${n}" kan ikke være et navn: brug bogstaver, tal og _`, `"${n}" cannot be a name: use letters, digits and _`);
  return n;
}

/** Læser hele diagrammet: betingelser, handlinger, og hvad hvert navn er. */
export function laesDiagram(d: Diagram): Laest {
  const fejl: Fejl[] = [];
  const handlinger = new Map<string, Handling[]>();
  const overgange: LaestOvergang[] = [];
  const ids = new Set(d.faser.map((f) => f.id));
  const skriv = (e: unknown, sted: Pick<Fejl, 'fase' | 'felt' | 'nr'>) => {
    if (!(e instanceof Skrivefejl)) throw e;
    fejl.push({ art: 'fejl', da: e.da, en: e.en, ...sted });
  };

  const faseIdent = new Map<string, string>();
  const brugt = new Set<string>();
  d.faser.forEach((f, i) => {
    if (!f.navn.trim()) fejl.push({ art: 'fejl', da: 'Fasen mangler et navn', en: 'The phase needs a name', fase: f.id, felt: 'navn' });
    const grund = faseNavn(f, i);
    let s = grund;
    if (brugt.has(s.toLowerCase())) {
      fejl.push({ art: 'fejl', da: `Der er to faser, der hedder "${f.navn}"`, en: `Two phases are called "${f.navn}"`, fase: f.id, felt: 'navn' });
      for (let n = 2; brugt.has(s.toLowerCase()); n++) s = `${grund}_${n}`;
    }
    brugt.add(s.toLowerCase());
    faseIdent.set(f.id, s);
  });

  for (const [i, f] of d.faser.entries()) {
    try { handlinger.set(f.id, laesHandlinger(f.ud)); } catch (e) { handlinger.set(f.id, []); skriv(e, { fase: f.id, felt: 'ud' }); }
    f.videre.forEach((o, nr) => overgang(o, nr, f.id, i));
  }
  d.alle.forEach((o, nr) => overgang(o, nr, '*', -1));

  function overgang(o: Overgang, nr: number, ejer: string, i: number) {
    const alle = ejer === '*';
    const til: string[] = [];
    for (const t of o.til) {
      const id = t === '>' ? d.faser[i + 1]?.id : t;
      if (t === '>' && (alle || !id)) { fejl.push({ art: 'fejl', da: 'Der er ingen næste fase. Vælg, hvor den skal gå hen', en: 'There is no next phase. Choose where it should go', fase: ejer, felt: 'til', nr }); continue; }
      if (!ids.has(id)) { fejl.push({ art: 'fejl', da: 'Fasen, den skal gå til, findes ikke længere', en: 'The phase it should go to no longer exists', fase: ejer, felt: 'til', nr }); continue; }
      if (!til.includes(id)) til.push(id);
    }
    if (!o.til.length) fejl.push({ art: 'fejl', da: 'Vælg, hvilken fase der kommer bagefter', en: 'Choose which phase comes next', fase: ejer, felt: 'til', nr });
    if (!alle && til.includes(ejer)) fejl.push({ art: 'fejl', da: 'Fasen går til sig selv', en: 'The phase goes to itself', fase: ejer, felt: 'til', nr });
    try {
      const naar = laes(o.naar);
      if (alle && atomer(naar).some((x) => x.k === 'tid')) fejl.push({ art: 'fejl', da: 'En tid hører til én fase. Start en timer i en fase, fx T1 = 10 s, og skriv T1 her', en: 'A time belongs to one phase. Start a timer in a phase, e.g. T1 = 10 s, and write T1 here', fase: ejer, felt: 'naar', nr });
      const fra = alle ? [] : [ejer, ...(o.med ?? []).filter((m) => ids.has(m) && m !== ejer)];
      if (til.length) overgange.push({ fra, til, naar, ejer, nr, alle });
    } catch (e) { skriv(e, { fase: ejer, felt: 'naar', nr }); }
  }

  // Hvad er hvert navn? Først det, faserne gør, så det, betingelserne venter på.
  const symboler = new Map<string, Symbol>();
  const nyt = (navn: string, slags: Slags, ekstra: Partial<Symbol> = {}) => {
    const n = noegle(navn);
    const s = symboler.get(n);
    if (s) return s;
    const ny: Symbol = { navn, ident: ident(navn), slags, ...ekstra };
    symboler.set(n, ny);
    return ny;
  };
  for (const [id, s] of faseIdent) symboler.set(s.toLowerCase(), { navn: d.faser.find((f) => f.id === id)!.navn, ident: s, slags: 'fase' });
  // En fase kan også nævnes med sit eget navn, fx "Fyld", hvis navnet ikke bruges til andet
  const alleHandlinger = [...handlinger].flatMap(([fase, h]) => h.map((x) => ({ fase, ...x })));
  for (const h of alleHandlinger) if (h.k === 'taelOp') nyt(h.navn, 'taeller');
  for (const h of alleHandlinger) if (h.k === 'timer') {
    const s = nyt(h.navn, 'timer', { ms: h.ms ?? undefined });
    if (s.slags === 'timer' && h.ms !== null && s.ms !== h.ms) fejl.push({ art: 'fejl', da: `${h.navn} har to forskellige tider. Brug en timer til hver tid`, en: `${h.navn} has two different times. Use one timer for each time`, fase: h.fase, felt: 'ud' });
  }
  const alleAtomer = overgange.flatMap((o) => atomer(o.naar).map((a) => ({ o, a })));
  for (const { o, a } of alleAtomer) if (a.k === 'timer') {
    const s = nyt(a.navn, 'timer', { ms: a.ms });
    if (s.slags === 'timer' && s.ms === undefined) s.ms = a.ms;
    if (s.slags === 'timer' && s.ms !== a.ms) fejl.push({ art: 'fejl', da: `${a.navn} har to forskellige tider. Brug en timer til hver tid`, en: `${a.navn} has two different times. Use one timer for each time`, fase: o.ejer, felt: 'naar', nr: o.nr });
  }
  for (const h of alleHandlinger) if (h.k === 'ud') nyt(h.navn, 'ud');
  for (const h of alleHandlinger) if (h.k === 'nulstil') nyt(h.navn, 'taeller');
  // Et navn, der sammenlignes med andet end 0 og 1, er et tal (fx et niveau); ellers er det til eller fra
  for (const { a } of alleAtomer) if (a.k === 'sml' && a.mod) { nyt(a.navn, 'analog'); nyt(a.mod, 'analog'); }
  for (const { a } of alleAtomer) if (a.k === 'sml' && !a.mod && !(['=', '<>'].includes(a.op) && (a.tal === 0 || a.tal === 1))) nyt(a.navn, 'analog');
  for (const { a } of alleAtomer) if (a.k !== 'tid') {
    if (symboler.has(noegle(a.navn))) continue;
    const f = d.faser.find((x) => noegle(x.navn) === noegle(a.navn));
    if (f) symboler.set(noegle(a.navn), { navn: f.navn, ident: faseIdent.get(f.id)!, slags: 'fase' });
    else nyt(a.navn, 'ind');
  }

  // Passer brugen med det, navnet er?
  const navnPaa: Record<Slags, [string, string]> = {
    ind: ['en indgang', 'an input'], analog: ['en måling', 'a measured value'], ud: ['en udgang', 'an output'],
    timer: ['en timer', 'a timer'], taeller: ['en tæller', 'a counter'], fase: ['en fase', 'a phase'],
  };
  const bland = (navn: string, er: Slags, som: Slags, sted: Pick<Fejl, 'fase' | 'felt' | 'nr'>) =>
    fejl.push({ art: 'fejl', da: `${navn} bruges både som ${navnPaa[er][0]} og som ${navnPaa[som][0]}`, en: `${navn} is used both as ${navnPaa[er][1]} and as ${navnPaa[som][1]}`, ...sted });
  for (const h of alleHandlinger) {
    const er = symboler.get(noegle(h.navn))!;
    const sted = { fase: h.fase, felt: 'ud' as const };
    if (h.k === 'ud' && er.slags !== 'ud' && er.slags !== 'timer') bland(h.navn, er.slags, 'ud', sted);
    if (h.k === 'timer' && er.slags !== 'timer') bland(h.navn, er.slags, 'timer', sted);
    if (h.k === 'taelOp' && er.slags !== 'taeller') bland(h.navn, er.slags, 'taeller', sted);
  }
  for (const { o, a } of alleAtomer) {
    if (a.k === 'tid') continue;
    const er = symboler.get(noegle(a.navn))!;
    const sted = { fase: o.ejer, felt: 'naar' as const, nr: o.nr };
    if (a.k === 'timer' && er.slags !== 'timer') bland(a.navn, er.slags, 'timer', sted);
    if ((a.k === 'navn' || a.k === 'flanke') && (er.slags === 'analog' || er.slags === 'taeller'))
      fejl.push({ art: 'fejl', da: `Skriv, hvad ${a.navn} skal sammenlignes med, fx ${a.navn} ${er.slags === 'taeller' ? '= 2' : '> 80'}`, en: `Write what ${a.navn} is compared with, e.g. ${a.navn} ${er.slags === 'taeller' ? '= 2' : '> 80'}`, ...sted });
    if (a.k === 'flanke' && er.slags === 'timer') bland(a.navn, er.slags, 'ind', sted);
    if (a.k === 'sml' && a.mod) for (const n of [a.navn, a.mod]) {
      const s = symboler.get(noegle(n))!;
      if (s.slags !== 'analog' && s.slags !== 'taeller') bland(n, s.slags, 'analog', sted);
    }
  }
  for (const s of symboler.values()) if (s.slags === 'timer' && s.ms === undefined) {
    const h = alleHandlinger.find((x) => noegle(x.navn) === s.ident.toLowerCase());
    fejl.push({ art: 'fejl', da: `Skriv, hvor lang tid ${s.navn} skal løbe, fx ${s.navn} = 10 s`, en: `Write how long ${s.navn} runs, e.g. ${s.navn} = 10 s`, fase: h?.fase, felt: 'ud' });
  }
  return { d, overgange, handlinger, symboler, faseIdent, fejl };
}

export const slaaOp = (l: Laest, navn: string): Symbol => l.symboler.get(noegle(navn))!;

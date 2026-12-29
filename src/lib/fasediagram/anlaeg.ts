// Tanken, som fasediagrammet kan køre på: en pumpe og en ventil fylder, en ventil tømmer, og der er omrører, varme og
// følere. Her er kun fysikken og koblingen til diagrammets navne; det, man ser, laves i tank3d.ts.
// Tallene er mine egne og valgt, så man kan nå at følge med. Niveauet regnes i % af tanken.
import { ident, type Laest, type Symbol } from './model.ts';

export type Del = 'pumpe' | 'v1' | 'v2' | 'omroerer' | 'varme';
export type Foeler = 'ls_lav' | 'ls_hoej' | 'niveau' | 'temp';
export type Punkt = Del | Foeler;
export const DELE: Del[] = ['pumpe', 'v1', 'v2', 'omroerer', 'varme'];
export const FOELERE: Foeler[] = ['ls_lav', 'ls_hoej', 'niveau', 'temp'];

/** Så højt sidder niveauvagterne, i % af tanken. */
export const LAV = 10, HOEJ = 90;
const OMGIVELSER = 20;
/** Fyldning og tømning i % af tanken pr. sekund. */
const FYLD = { pumpe: 6, v1: 3 };

export interface Tank {
  niveau: number;
  temp: number;
  /** Ventilernes stilling fra 0 (lukket) til 1 (åben), og pumpens og omrørerens fart fra 0 til 1. De skal bruge tid. */
  v1: number;
  v2: number;
  pumpe: number;
  omroerer: number;
  /** Strømmene lige nu i %/s. */
  ind1: number;
  ind2: number;
  ud: number;
  /** Løbet over, i % af tanken. */
  spild: number;
  varme: boolean;
}
export const nyTank = (): Tank => ({ niveau: 0, temp: OMGIVELSER, v1: 0, v2: 0, pumpe: 0, omroerer: 0, ind1: 0, ind2: 0, ud: 0, spild: 0, varme: false });

const mod = (x: number, maal: number, fart: number, dt: number) => (x < maal ? Math.min(maal, x + fart * dt) : Math.max(maal, x - fart * dt));

/** Et skridt på dt sekunder. ud er det, styringen tænder. */
export function koerTank(t: Tank, ud: Record<Del, boolean>, dt: number): void {
  t.v1 = mod(t.v1, ud.v1 ? 1 : 0, 1.5, dt);
  t.v2 = mod(t.v2, ud.v2 ? 1 : 0, 1.5, dt);
  t.pumpe = mod(t.pumpe, ud.pumpe ? 1 : 0, 2, dt);
  t.omroerer = mod(t.omroerer, ud.omroerer ? 1 : 0, 1, dt);
  t.varme = ud.varme;
  t.ind1 = FYLD.pumpe * t.pumpe;
  t.ind2 = FYLD.v1 * t.v1;
  // Afløbet løber af sig selv: hurtigst, når der står meget vand i tanken. Røret under tanken giver lidt ekstra fald.
  t.ud = t.niveau > 0 ? 7 * t.v2 * Math.sqrt((t.niveau + 12) / 112) : 0;
  const ind = (t.ind1 + t.ind2) * dt;
  const ude = Math.min(t.niveau, t.ud * dt);
  if (t.niveau - ude + ind > 0) t.temp = ((t.niveau - ude) * t.temp + ind * 15) / (t.niveau - ude + ind);
  t.niveau += ind - ude;
  if (t.niveau > 100) { t.spild += t.niveau - 100; t.niveau = 100; }
  if (t.niveau > 1) {
    // Lidt vand bliver hurtigt varmt; varmen virker kun, når elementet er dækket
    if (t.varme && t.niveau > LAV) t.temp = Math.min(100, t.temp + (160 / t.niveau) * dt);
    t.temp += (OMGIVELSER - t.temp) * 0.004 * dt;
  } else if (t.niveau <= 0) t.temp = OMGIVELSER;
}

export interface Advarsel { id: 'overloeb' | 'toerkog' | 'luft' | 'koger'; da: string; en: string }
/** Det, der ville være gået galt på et rigtigt anlæg. */
export function advarsler(t: Tank): Advarsel[] {
  const ud: Advarsel[] = [];
  if (t.niveau >= 100 && t.ind1 + t.ind2 > t.ud) ud.push({ id: 'overloeb', da: 'Tanken løber over', en: 'The tank overflows' });
  if (t.varme && t.niveau <= LAV) ud.push({ id: 'toerkog', da: 'Varmen er tændt uden vand om elementet', en: 'The heater is on without water around it' });
  if (t.omroerer > 0.2 && t.niveau <= LAV + 5) ud.push({ id: 'luft', da: 'Omrøreren kører i luften', en: 'The mixer runs in air' });
  if (t.temp >= 99.9 && t.niveau > 1) ud.push({ id: 'koger', da: 'Vandet koger', en: 'The water is boiling' });
  return ud;
}
/** Er niveauvagterne påvirket? De er til, når vandet når op til dem. */
export const vagt = (t: Tank, f: 'ls_lav' | 'ls_hoej') => t.niveau >= (f === 'ls_lav' ? LAV : HOEJ);

/** Navne, man tit bruger om hver del. Det første, der passer, vinder. */
const GAET: Record<Punkt, RegExp[]> = {
  pumpe: [/^(fylde)?_?pumpe?_?(1|ind|in|fyld)?$/i, /^p_?0?1$/i, /^(motor_)?pumpe?/i],
  v1: [/^(mv|v|ventil|valve|magnetventil)_?0?1$/i, /^(ventil|valve|v)_?(ind|in|inlet|tilloeb|fyld|dosering|dosing|tilsaetning)/i, /(tilloeb|dosering|tilsaetning|inlet|dosing)/i],
  v2: [/^(ventil|valve|v)_?(ud|out|outlet|afloeb|toem|bund|drain)/i, /(afloeb|udloeb|toemme|bundventil|outlet|drain)/i, /^(mv|v|ventil|valve|magnetventil)_?0?2$/i, /^(mv|v|ventil|valve)_?0?3$/i],
  omroerer: [/omroer|mixer|agitator|stirrer|ror(e|v)/i, /^(motor|m)_?0?1?$/i],
  varme: [/varme|heat|elpatron|opvarm/i],
  ls_lav: [/^(ll|ls?l|lsl|l_?lav|lav(t)?(_?niveau)?|niveau_?lav|low(_?level)?|lt_?l|tom)$/i, /(niveau|level).*(lav|low|min)/i],
  ls_hoej: [/^(lh|ls?h|lsh|l_?hoej|hoej(t)?(_?niveau)?|niveau_?hoej|high(_?level)?|lt_?h|fuld|full)$/i, /(niveau|level).*(hoej|high|max|maks)/i],
  niveau: [/^(niveau|level|lt_?0?1?|lit?)(_?maaling)?$/i, /niveau|level/i],
  temp: [/^(temp(eratur|erature)?|tt_?0?1?|ti)$/i, /temp/i],
};

export type Kobling = Partial<Record<Punkt, string>>;
/** Hvilke navne i diagrammet kan sidde på delen: udgange på delene, indgange på vagterne og målinger på transmitterne. */
export const muligheder = (l: Laest, p: Punkt): Symbol[] =>
  [...l.symboler.values()].filter((s) => s.slags === (DELE.includes(p as Del) ? 'ud' : p === 'niveau' || p === 'temp' ? 'analog' : 'ind'));

/**
 * Kobler tankens dele til diagrammets navne. valgt er det, brugeren selv har valgt (tom tekst betyder "ingen"); resten
 * gættes ud fra navnet, og det samme navn bruges ikke to gange.
 */
export function kobl(l: Laest, valgt: Record<string, string> = {}): Kobling {
  const ud: Kobling = {};
  const brugt = new Set<string>();
  const punkter: Punkt[] = [...DELE, ...FOELERE];
  for (const p of punkter) {
    const v = valgt[p];
    if (v === undefined) continue;
    const s = muligheder(l, p).find((x) => x.ident.toLowerCase() === v.toLowerCase());
    if (s) { ud[p] = s.ident; brugt.add(s.ident); }
  }
  // De mest sikre gæt først: alle deles første mønster, så andet osv.
  for (let n = 0; n < 4; n++) for (const p of punkter) {
    if (ud[p] || valgt[p] !== undefined || !GAET[p][n]) continue;
    const s = muligheder(l, p).find((x) => !brugt.has(x.ident) && GAET[p][n].test(ident(x.navn)));
    if (s) { ud[p] = s.ident; brugt.add(s.ident); }
  }
  return ud;
}

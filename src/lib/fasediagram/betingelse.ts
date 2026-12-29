// Betingelser i et fasediagram: det, der skal være opfyldt, før styringen går videre til næste fase.
// Man skriver dem, som man gør i hånden: "LH · /LL", "LH=1, LL=0", "Start OG IKKE Stop", "10 s", "T1 = 10 s",
// "C1 = 2" eller "Niveau > 80". Danske og engelske ord virker begge steder.

export type Sml = '=' | '<>' | '<' | '>' | '<=' | '>=';

export type Udtryk =
  | { k: 'navn'; navn: string }
  /** Navnet er lige gået til (op) eller fra (ned). */
  | { k: 'flanke'; navn: string; vej: 'op' | 'ned' }
  /** Et tal eller en anden måling: Niveau > 80 eller LT1 > LT2 (så står den anden i mod). */
  | { k: 'sml'; navn: string; op: Sml; tal: number; mod?: string }
  /** Tid på en navngiven timer, fx T1 = 10 s. */
  | { k: 'timer'; navn: string; ms: number }
  /** Tid i fasen selv, fx 10 s. */
  | { k: 'tid'; ms: number }
  | { k: 'ikke'; a: Udtryk }
  | { k: 'og' | 'eller'; led: Udtryk[] };

/** En fejl i det, der er skrevet: hvor den er (tegn nr.), og hvad der er galt, på begge sprog. */
export class Skrivefejl extends Error {
  pos: number;
  da: string;
  en: string;
  constructor(pos: number, da: string, en: string) {
    super(da);
    this.pos = pos;
    this.da = da;
    this.en = en;
  }
}

type Tegn =
  | { t: 'navn'; v: string; pos: number }
  | { t: 'tal'; v: number; pos: number }
  | { t: 'ms'; v: number; pos: number }
  | { t: 'sml'; v: Sml; pos: number }
  | { t: 'og' | 'eller' | 'ikke' | 'op' | 'ned' | '(' | ')' | 'slut'; pos: number };

const BOGSTAV = 'A-Za-zÆØÅæøåÄÖÜäöü';
export const NAVN = new RegExp(`^[${BOGSTAV}_][${BOGSTAV}0-9_]*(?:\\.[${BOGSTAV}0-9_]+)*`);
const ENHED: Record<string, number> = {
  ms: 1, s: 1000, sek: 1000, sekund: 1000, sekunder: 1000, sec: 1000, second: 1000, seconds: 1000,
  min: 60000, minut: 60000, minutter: 60000, minute: 60000, minutes: 60000, m: 60000,
  h: 3600000, t: 3600000, time: 3600000, timer: 3600000, hour: 3600000, hours: 3600000,
};
const TID = new RegExp(`^(\\d+(?:[.,]\\d+)?)\\s*(${Object.keys(ENHED).sort((a, b) => b.length - a.length).join('|')})(?![${BOGSTAV}0-9_])\\.?`, 'i');
/** PLC'ens egen skrivemåde: T#1m30s */
const TID_IEC = /^(?:T|TIME)#((?:\d+(?:\.\d+)?(?:ms|h|m|s)_?)+)/i;
const ORD: Record<string, 'og' | 'eller' | 'ikke'> = { og: 'og', and: 'og', eller: 'eller', or: 'eller', ikke: 'ikke', not: 'ikke' };

export function iecTid(s: string): number {
  let ms = 0;
  for (const m of s.toLowerCase().matchAll(/(\d+(?:\.\d+)?)(ms|h|m|s)/g)) ms += Number(m[1]) * { ms: 1, s: 1000, m: 60000, h: 3600000 }[m[2] as 'ms' | 's' | 'm' | 'h'];
  return Math.round(ms);
}

function del(s: string): Tegn[] {
  const ud: Tegn[] = [];
  let i = 0;
  while (i < s.length) {
    const rest = s.slice(i);
    const pos = i;
    const c = rest[0];
    if (/\s/.test(c)) { i++; continue; }
    let m: RegExpMatchArray | null;
    if ((m = rest.match(TID_IEC))) { ud.push({ t: 'ms', v: iecTid(m[1]), pos }); i += m[0].length; continue; }
    if ((m = rest.match(TID))) { ud.push({ t: 'ms', v: Math.round(Number(m[1].replace(',', '.')) * ENHED[m[2].toLowerCase()]), pos }); i += m[0].length; continue; }
    if ((m = rest.match(/^-?\d+(?:[.,]\d+)?/))) {
      ud.push({ t: 'tal', v: Number(m[0].replace(',', '.')), pos });
      i += m[0].length;
      // En enhed efter tallet (fx 80 %) er kun til læseren
      const e = s.slice(i).match(/^\s*(%|°C|bar|l\b|L\b|mA\b|V\b)/);
      if (e) i += e[0].length;
      continue;
    }
    if ((m = rest.match(NAVN))) {
      const o = ORD[m[0].toLowerCase()];
      ud.push(o ? { t: o, pos } : { t: 'navn', v: m[0], pos });
      i += m[0].length;
      continue;
    }
    if ((m = rest.match(/^(<=|>=|<>|!=|==|=|<|>|≤|≥|≠)/))) {
      const v = ({ '≤': '<=', '≥': '>=', '≠': '<>', '!=': '<>', '==': '=' } as Record<string, Sml>)[m[0]] ?? (m[0] as Sml);
      ud.push({ t: 'sml', v, pos });
      i += m[0].length;
      continue;
    }
    if ('·*&∧×,'.includes(c)) { ud.push({ t: 'og', pos }); i += rest.startsWith('&&') ? 2 : 1; continue; }
    if ('+|∨'.includes(c)) { ud.push({ t: 'eller', pos }); i += rest.startsWith('||') ? 2 : 1; continue; }
    if ('/!¬'.includes(c)) { ud.push({ t: 'ikke', pos }); i++; continue; }
    if (c === '↑' || c === '↓') { ud.push({ t: c === '↑' ? 'op' : 'ned', pos }); i++; continue; }
    if (c === '(' || c === ')') { ud.push({ t: c, pos }); i++; continue; }
    throw new Skrivefejl(pos, `Tegnet "${c}" kan ikke bruges her`, `The character "${c}" cannot be used here`);
  }
  ud.push({ t: 'slut', pos: s.length });
  return ud;
}

/** Læser en betingelse. Kaster Skrivefejl med en forklaring, hvis den ikke giver mening. */
export function laes(tekst: string): Udtryk {
  const tegn = del(tekst);
  let n = 0;
  const kig = () => tegn[n];
  const tag = () => tegn[n++];

  function eller(): Udtryk {
    const led = [og()];
    while (kig().t === 'eller') { tag(); led.push(og()); }
    return led.length === 1 ? led[0] : { k: 'eller', led };
  }
  function og(): Udtryk {
    const led = [faktor()];
    while (kig().t === 'og') { tag(); led.push(faktor()); }
    return led.length === 1 ? led[0] : { k: 'og', led };
  }
  function faktor(): Udtryk {
    const x = tag();
    switch (x.t) {
      case 'ikke': return { k: 'ikke', a: faktor() };
      case '(': {
        const u = eller();
        if (kig().t !== ')') throw new Skrivefejl(kig().pos, 'Der mangler en slutparentes', 'A closing bracket is missing');
        tag();
        return u;
      }
      case 'op': case 'ned': {
        const nv = tag();
        if (nv.t !== 'navn') throw new Skrivefejl(nv.pos, 'Efter pilen skal der stå et signal, fx ↑Start', 'A signal must follow the arrow, e.g. ↑Start');
        return { k: 'flanke', navn: nv.v, vej: x.t };
      }
      case 'ms': return { k: 'tid', ms: x.v };
      case 'navn': return efterNavn(x.v);
      case 'slut': throw new Skrivefejl(x.pos, n === 1 ? 'Skriv, hvad der skal ske, før fasen er slut' : 'Der mangler noget til sidst', n === 1 ? 'Write what must happen before the phase ends' : 'Something is missing at the end');
      default: throw new Skrivefejl(x.pos, 'Her skal der stå et signal eller en tid', 'A signal or a time is expected here');
    }
  }
  function efterNavn(navn: string): Udtryk {
    const nu = kig();
    if (nu.t === 'navn') throw new Skrivefejl(nu.pos, `Skriv OG eller ELLER mellem "${navn}" og "${nu.v}", eller saml dem til ét navn: ${navn}_${nu.v}`, `Write AND or OR between "${navn}" and "${nu.v}", or join them into one name: ${navn}_${nu.v}`);
    if (nu.t !== 'sml') return { k: 'navn', navn };
    tag();
    const h = tag();
    if (h.t === 'ms') {
      if (nu.v !== '=' && nu.v !== '>=' && nu.v !== '>') throw new Skrivefejl(nu.pos, 'En timer kan kun være udløbet: skriv fx T1 = 10 s', 'A timer can only have elapsed: write e.g. T1 = 10 s');
      return { k: 'timer', navn, ms: h.v };
    }
    if (h.t === 'tal') return { k: 'sml', navn, op: nu.v, tal: h.v };
    if (h.t === 'navn' && /^(true|sand)$/i.test(h.v)) return { k: 'sml', navn, op: nu.v, tal: 1 };
    if (h.t === 'navn' && /^(false|falsk)$/i.test(h.v)) return { k: 'sml', navn, op: nu.v, tal: 0 };
    if (h.t === 'navn') return { k: 'sml', navn, op: nu.v, tal: NaN, mod: h.v };
    throw new Skrivefejl(h.pos, `Efter "${navn} ${nu.v}" skal der stå et tal eller en tid`, `"${navn} ${nu.v}" must be followed by a number or a time`);
  }

  const u = eller();
  const x = kig();
  if (x.t === ')') throw new Skrivefejl(x.pos, 'Der er en slutparentes for meget', 'There is one closing bracket too many');
  if (x.t !== 'slut') throw new Skrivefejl(x.pos, 'Skriv OG eller ELLER imellem', 'Write AND or OR in between');
  return u;
}

export type Atom = Extract<Udtryk, { k: 'navn' | 'flanke' | 'sml' | 'timer' | 'tid' }>;
/** Alle atomer (navne, sammenligninger, tider) i et udtryk. */
export function atomer(u: Udtryk): Atom[] {
  if (u.k === 'ikke') return atomer(u.a);
  if ('led' in u) return u.led.flatMap(atomer);
  return [u];
}

const komma = (n: number, en: boolean) => (en ? String(n) : String(n).replace('.', ','));
export function tidstekst(ms: number, en = false): string {
  if (ms >= 3600000 && ms % 360000 === 0) return `${komma(ms / 3600000, en)} h`;
  if (ms >= 60000 && ms % 6000 === 0) return `${komma(ms / 60000, en)} min`;
  return ms < 1000 ? `${ms} ms` : `${komma(ms / 1000, en)} s`;
}

/** Et stykke af betingelsen, som den tegnes: streg betyder en streg over (IKKE). */
export interface Stykke { tekst: string; streg?: boolean }

/** Betingelsen, som den står i tegningen: · for OG, + for ELLER, en streg over det, der ikke må være der. */
export function stykker(u: Udtryk, en = false): Stykke[] {
  const atom = (a: Udtryk): string => {
    switch (a.k) {
      case 'navn': return a.navn;
      case 'flanke': return (a.vej === 'op' ? '↑' : '↓') + a.navn;
      case 'sml': return `${a.navn} ${{ '=': '=', '<>': '≠', '<': '<', '>': '>', '<=': '≤', '>=': '≥' }[a.op]} ${a.mod ?? komma(a.tal, en)}`;
      case 'timer': return `${a.navn} = ${tidstekst(a.ms, en)}`;
      case 'tid': return tidstekst(a.ms, en);
      default: return '';
    }
  };
  const gaa = (x: Udtryk, inde: 'og' | 'ikke' | ''): Stykke[] => {
    if (x.k === 'ikke') return x.a.k === 'og' || x.a.k === 'eller' ? gaa(x.a, '').map((s) => ({ ...s, streg: true })) : x.a.k === 'ikke' ? gaa(x.a.a, inde) : [{ tekst: atom(x.a), streg: true }];
    if (x.k === 'og' || x.k === 'eller') {
      const ud: Stykke[] = [];
      const par = x.k === 'eller' && inde === 'og';
      if (par) ud.push({ tekst: '(' });
      x.led.forEach((l, i) => {
        if (i) ud.push({ tekst: x.k === 'og' ? ' · ' : ' + ' });
        ud.push(...gaa(l, x.k === 'og' ? 'og' : ''));
      });
      if (par) ud.push({ tekst: ')' });
      return ud;
    }
    return [{ tekst: atom(x) }];
  };
  return gaa(u, '');
}

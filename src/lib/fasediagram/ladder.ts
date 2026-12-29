// Fra fasediagram til ladder. Rækkefølgen er den samme, som man bruger i hånden: først skiftes der fase (S på den nye,
// R på den gamle), så timere og tællere, og til sidst udgangene, hver kun ét sted. Netværkene er data: simuleringen
// (simuler.ts) kører præcis dem, der vises (tegnladder.ts) og gemmes til PLC'en (plcopen.ts).
import type { Sml, Udtryk } from './betingelse.ts';
import { ident, slaaOp, type Laest, type Slags, type Symbol } from './model.ts';

export type Kontakt =
  | { k: 'kontakt'; navn: string; neg: boolean }
  | { k: 'og' | 'eller'; led: Kontakt[] };
export interface Spole { slags: 'ud' | 'S' | 'R'; navn: string }
export type Netvaerk = { titel: string } & (
  /** kilde: den overgang i diagrammet, netværket kommer fra, og dens betingelse uden faserne. */
  | { k: 'logik'; ind: Kontakt; spoler: Spole[]; kilde?: { ejer: string; nr: number; naar: Kontakt } }
  /** ind er null, når blokken sidder direkte på skinnen (opstart). Så følger spolen med i samme netværk. */
  | { k: 'flanke'; blok: 'R_TRIG' | 'F_TRIG'; navn: string; ind: Kontakt | null; spoler: Spole[] }
  | { k: 'sml'; op: Sml; a: string; b: string; ud: string }
  | { k: 'timer'; navn: string; ms: number; ind: Kontakt }
  | { k: 'taeller'; navn: string; graense: number; ind: Kontakt; nulstil: string | null }
);
export type VarType = 'BOOL' | 'REAL' | 'TON' | 'CTU' | 'R_TRIG' | 'F_TRIG';
export interface Variabel { navn: string; type: VarType; slags: Slags | 'hjaelp'; /** Signalet i hvile er til (NC). */ nc?: boolean; tekst: string }
export interface Program { navn: string; variabler: Variabel[]; netvaerk: Netvaerk[] }

export interface Valg {
  /**
   * Regn alle betingelser ud, før der skiftes fase. Så er hver fase aktiv i mindst ét gennemløb, også når dens egen
   * betingelse allerede er opfyldt. Uden den skiftes der fase i samme netværk, som man normalt tegner det.
   */
  sikker?: boolean;
  en?: boolean;
}

const og = (led: Kontakt[]): Kontakt => (led.length === 1 ? led[0] : { k: 'og', led });
const eller = (led: Kontakt[]): Kontakt => (led.length === 1 ? led[0] : { k: 'eller', led });
export const kontakt = (navn: string, neg = false): Kontakt => ({ k: 'kontakt', navn, neg });
const MODSAT: Record<Sml, Sml> = { '=': '<>', '<>': '=', '<': '>=', '>=': '<', '>': '<=', '<=': '>' };
const SMLNAVN: Record<Sml, [string, string]> = { '=': ['er', 'is'], '<>': ['ikke', 'not'], '<': ['under', 'below'], '>': ['over', 'above'], '<=': ['hoejst', 'max'], '>=': ['mindst', 'min'] };

/** Bygger programmet. Diagrammet skal være læst uden fejl. */
export function tilLadder(l: Laest, valg: Valg = {}): Program {
  const t = (da: string, en: string) => (valg.en ? en : da);
  const F = (id: string) => l.faseIdent.get(id)!;
  const nc = (id: string) => !!l.d.io?.[id.toLowerCase()]?.nc;
  const faseTekst = (id: string) => l.d.faser.find((f) => f.id === id)!.navn;
  const flanker = new Map<string, Netvaerk>();
  const sammenligninger = new Map<string, Netvaerk>();
  const variabler: Variabel[] = [];
  // Hvad der får en timer til at løbe: en af grupperne, og i en gruppe skal alle faserne være aktive. Venter en samling
  // af samtidige faser i 3 s, løber tiden altså først, når de alle er nået frem.
  const iTid = new Map<string, { ms: number; grupper: Map<string, string[]> }>();
  const startTimer = (navn: string, ms: number, faser: string[]) => {
    const x = iTid.get(navn) ?? { ms, grupper: new Map<string, string[]>() };
    x.grupper.set(faser.join(' '), faser);
    iTid.set(navn, x);
  };

  /** Betingelsen som kontakter. IKKE skubbes ud til de enkelte kontakter, for ladder kan kun vende en kontakt. */
  function net(u: Udtryk, neg: boolean, fra: string[]): Kontakt {
    switch (u.k) {
      case 'ikke': return net(u.a, !neg, fra);
      case 'og': case 'eller': {
        const led = u.led.map((x) => net(x, neg, fra));
        // Fladt, så A · (B · C) bliver til én række
        const k = (u.k === 'og') !== neg ? 'og' : 'eller';
        return { k, led: led.flatMap((x) => (x.k === k ? x.led : [x])) };
      }
      case 'navn': {
        const s = slaaOp(l, u.navn);
        return kontakt(s.slags === 'timer' ? `${s.ident}.Q` : s.ident, neg !== nc(s.ident));
      }
      case 'flanke': {
        const s = slaaOp(l, u.navn);
        const navn = `${s.ident}_${u.vej === 'op' ? t('op', 'rise') : t('ned', 'fall')}`;
        flanker.set(navn, { k: 'flanke', blok: u.vej === 'op' ? 'R_TRIG' : 'F_TRIG', navn, ind: kontakt(s.ident, nc(s.ident)), spoler: [], titel: u.vej === 'op' ? t(`${s.navn} går til`, `${s.navn} turns on`) : t(`${s.navn} går fra`, `${s.navn} turns off`) });
        return kontakt(`${navn}.Q`, neg);
      }
      case 'sml': {
        const s = slaaOp(l, u.navn);
        if (s.slags !== 'analog' && s.slags !== 'taeller') return kontakt(s.slags === 'timer' ? `${s.ident}.Q` : s.ident, (neg !== (u.op === '=' ? u.tal === 0 : u.tal === 1)) !== nc(s.ident));
        // En kontakt kan vendes, så "ikke lig" og "lig" deler det samme netværk
        const vend = u.op === '<>';
        const op = vend ? '=' : u.op;
        const m = u.mod ? slaaOp(l, u.mod) : null;
        const vaerdi = (x: Symbol) => (x.slags === 'taeller' ? `${x.ident}.CV` : x.ident);
        const navn = `${s.ident}_${t(...SMLNAVN[op])}_${m ? m.ident : String(u.tal).replace('-', 'minus_').replace('.', '_')}`;
        sammenligninger.set(navn, { k: 'sml', op, a: vaerdi(s), b: m ? vaerdi(m) : String(u.tal), ud: navn, titel: `${s.navn} ${op} ${m ? m.navn : valg.en ? u.tal : String(u.tal).replace('.', ',')}` });
        return kontakt(navn, neg !== vend);
      }
      case 'timer': {
        const s = slaaOp(l, u.navn);
        // Er timeren ikke startet i en fase, begynder den sammen med den fase, der venter på den
        if (![...l.handlinger.values()].some((h) => h.some((x) => (x.k === 'timer' || x.k === 'ud') && slaaOp(l, x.navn) === s))) startTimer(s.ident, u.ms, fra);
        return kontakt(`${s.ident}.Q`, neg);
      }
      case 'tid': {
        const navn = `T_${F(fra[0] ?? l.d.faser[0].id).replace(/^(Fase|Phase)_/i, '')}${[...iTid].some(([n, x]) => x.ms !== u.ms && n === `T_${F(fra[0]).replace(/^(Fase|Phase)_/i, '')}`) ? `_${u.ms}ms` : ''}`;
        startTimer(navn, u.ms, fra);
        return kontakt(`${navn}.Q`, neg);
      }
    }
  }

  // 1. Skift af fase
  const skift: Netvaerk[] = [];
  const bits: Netvaerk[] = [];
  const almindelige = l.overgange.filter((o) => !o.alle);
  almindelige.forEach((o, i) => {
    const naar = net(o.naar, false, o.fra);
    const betingelse: Kontakt = { k: 'og', led: [...o.fra.map((f) => kontakt(F(f))), ...(naar.k === 'og' ? naar.led : [naar])] };
    const spoler: Spole[] = [...o.til.map((x) => ({ slags: 'S' as const, navn: F(x) })), ...o.fra.filter((x) => !o.til.includes(x)).map((x) => ({ slags: 'R' as const, navn: F(x) }))];
    const titel = `${o.fra.map(faseTekst).join(' + ')} → ${o.til.map(faseTekst).join(' + ')}`;
    if (valg.sikker) {
      const navn = `${t('Skift', 'Step')}_${i + 1}`;
      bits.push({ k: 'logik', titel, ind: betingelse, spoler: [{ slags: 'ud', navn }], kilde: { ejer: o.ejer, nr: o.nr, naar } });
      skift.push({ k: 'logik', titel, ind: kontakt(navn), spoler });
      variabler.push({ navn, type: 'BOOL', slags: 'hjaelp', tekst: titel });
    } else skift.push({ k: 'logik', titel, ind: betingelse, spoler, kilde: { ejer: o.ejer, nr: o.nr, naar } });
  });
  // To veje ud af samme fase: den øverste vinder også, når betingelserne er regnet ud på forhånd
  if (valg.sikker) almindelige.forEach((o, i) => {
    const foer = almindelige.slice(0, i).map((x, j) => ({ x, j })).filter(({ x }) => x.fra.some((f) => o.fra.includes(f)));
    const n = bits[i];
    if (foer.length && n.k === 'logik') n.ind = { k: 'og', led: [...(n.ind.k === 'og' ? n.ind.led : [n.ind]), ...foer.map(({ j }) => kontakt(`${t('Skift', 'Step')}_${j + 1}`, true))] };
  });
  // 2. Det, der gælder fra alle faser, kommer sidst, så det vinder
  for (const o of l.overgange.filter((x) => x.alle)) {
    const naar = net(o.naar, false, [l.d.faser[0].id]);
    skift.push({
      k: 'logik', kilde: { ejer: '*', nr: o.nr, naar }, titel: t(`Fra alle faser → ${o.til.map(faseTekst).join(' + ')}`, `From all phases → ${o.til.map(faseTekst).join(' + ')}`), ind: naar,
      spoler: [...o.til.map((x) => ({ slags: 'S' as const, navn: F(x) })), ...l.d.faser.filter((f) => !o.til.includes(f.id)).map((f) => ({ slags: 'R' as const, navn: F(f.id) }))],
    });
  }

  // 3. Timere, tællere og udgange, samlet pr. navn. Rækkefølgen er den, man møder dem i.
  const faserMed = (k: string, sym: string) => l.d.faser.filter((f) => l.handlinger.get(f.id)!.some((h) => h.k === k && slaaOp(l, h.navn).ident === sym)).map((f) => f.id);
  const iFaser = (ids: string[]) => eller(l.d.faser.filter((f) => ids.includes(f.id)).map((f) => kontakt(F(f.id))));
  for (const f of l.d.faser) for (const h of l.handlinger.get(f.id)!) {
    const s = slaaOp(l, h.navn);
    if (s.slags === 'timer' && (h.k === 'timer' || h.k === 'ud')) startTimer(s.ident, s.ms!, [f.id]);
  }
  const timere: Netvaerk[] = [...iTid].map(([navn, x]) => ({ k: 'timer', navn, ms: x.ms, ind: eller([...x.grupper.values()].map((g) => og(g.map((f) => kontakt(F(f)))))), titel: `${t('Timer', 'Timer')} ${navn}` }));
  const taellere: Netvaerk[] = [];
  const udgange: Netvaerk[] = [];
  for (const s of l.symboler.values()) {
    if (s.slags === 'taeller') {
      const op = faserMed('taelOp', s.ident);
      const nul = [...new Set([...faserMed('nulstil', s.ident), ...faserMed('slukket', s.ident)])];
      if (!op.length) continue;
      const graenser = l.overgange.flatMap((o) => talFor(o.naar, s.ident));
      // RESET skal have én variabel. Nulstilles den i flere faser, samles de først i et netværk for sig.
      let nulstil: string | null = nul.length ? F(nul[0]) : null;
      if (nul.length > 1) {
        nulstil = `${s.ident}_${t('nulstil', 'reset')}`;
        variabler.push({ navn: nulstil, type: 'BOOL', slags: 'hjaelp', tekst: t(`Nulstil ${s.navn}`, `Reset ${s.navn}`) });
        taellere.push({ k: 'logik', ind: iFaser(nul), spoler: [{ slags: 'ud', navn: nulstil }], titel: t(`Nulstil ${s.navn}`, `Reset ${s.navn}`) });
      }
      taellere.push({ k: 'taeller', navn: s.ident, graense: Math.max(1, ...graenser), ind: iFaser(op), nulstil, titel: `${t('Tæller', 'Counter')} ${s.navn}` });
    }
    if (s.slags === 'ud') {
      const i = faserMed('ud', s.ident);
      if (i.length) udgange.push({ k: 'logik', ind: iFaser(i), spoler: [{ slags: 'ud', navn: s.ident }], titel: `${t('Udgang', 'Output')} ${s.navn}` });
    }
  }
  function talFor(u: Udtryk, id: string): number[] {
    if (u.k === 'ikke') return talFor(u.a, id);
    if (u.k === 'og' || u.k === 'eller') return u.led.flatMap((x) => talFor(x, id));
    return u.k === 'sml' && !u.mod && ident(u.navn).toLowerCase() === id.toLowerCase() ? [u.tal] : [];
  }

  // Variablerne i den rækkefølge, man vil lede efter dem
  const v: Variabel[] = [];
  const io = (navn: string) => l.d.io?.[navn.toLowerCase()]?.tekst ?? '';
  for (const s of l.symboler.values()) if (s.slags === 'ind' || s.slags === 'analog') v.push({ navn: s.ident, type: s.slags === 'ind' ? 'BOOL' : 'REAL', slags: s.slags, nc: s.slags === 'ind' && nc(s.ident), tekst: io(s.ident) || (s.navn !== s.ident ? s.navn : '') });
  for (const s of l.symboler.values()) if (s.slags === 'ud') v.push({ navn: s.ident, type: 'BOOL', slags: 'ud', tekst: io(s.ident) || (s.navn !== s.ident ? s.navn : '') });
  l.d.faser.forEach((f) => v.push({ navn: F(f.id), type: 'BOOL', slags: 'fase', tekst: f.navn }));
  // Første gennemløb: en flanke direkte på skinnen sætter den første fase
  const opstart: Netvaerk = { k: 'flanke', blok: 'R_TRIG', navn: t('Opstart', 'Startup'), ind: null, spoler: [{ slags: 'S', navn: F(l.d.faser[0].id) }], titel: t(`Opstart → ${l.d.faser[0].navn}`, `Start-up → ${l.d.faser[0].navn}`) };
  v.push({ navn: opstart.navn, type: 'R_TRIG', slags: 'hjaelp', tekst: opstart.titel });
  for (const [navn] of iTid) v.push({ navn, type: 'TON', slags: 'timer', tekst: '' });
  for (const s of taellere) if (s.k === 'taeller') v.push({ navn: s.navn, type: 'CTU', slags: 'taeller', tekst: '' });
  for (const n of flanker.values()) if (n.k === 'flanke') v.push({ navn: n.navn, type: n.blok, slags: 'hjaelp', tekst: n.titel });
  for (const n of sammenligninger.values()) if (n.k === 'sml') v.push({ navn: n.ud, type: 'BOOL', slags: 'hjaelp', tekst: n.titel });
  v.push(...variabler);

  return { navn: ident(l.d.navn || t('Fasediagram', 'Sequence')), variabler: v, netvaerk: [opstart, ...flanker.values(), ...sammenligninger.values(), ...bits, ...skift, ...timere, ...taellere, ...udgange] };
}

/** T#10s, som PLC'en skriver en tid. */
export const iecTekst = (ms: number) => (ms % 1000 ? `T#${ms}ms` : `T#${ms / 1000}s`);

export function kontaktTekst(k: Kontakt, inde = false): string {
  if (k.k === 'kontakt') return (k.neg ? 'NOT ' : '') + k.navn;
  const s = k.led.map((x) => kontaktTekst(x, k.k === 'og')).join(k.k === 'og' ? ' AND ' : ' OR ');
  return inde && k.k === 'eller' ? `(${s})` : s;
}

/** Det samme program som struktureret tekst (ST), delt i erklæringer og program. */
export function tilST(p: Program): { erklaering: string; program: string } {
  const linjer = (vs: Variabel[]) => vs.map((v) => `    ${v.navn} : ${v.type};${v.tekst ? ` // ${v.tekst}` : ''}`);
  const program: string[] = [];
  for (const n of p.netvaerk) {
    program.push(`// ${n.titel}`);
    switch (n.k) {
      case 'logik':
        if (n.spoler.every((s) => s.slags === 'ud')) for (const s of n.spoler) program.push(`${s.navn} := ${kontaktTekst(n.ind)};`);
        else program.push(`IF ${kontaktTekst(n.ind)} THEN`, ...n.spoler.map((s) => `    ${s.navn} := ${s.slags === 'R' ? 'FALSE' : 'TRUE'};`), 'END_IF');
        break;
      case 'flanke':
        program.push(`${n.navn}(CLK := ${n.ind ? kontaktTekst(n.ind) : 'TRUE'});`);
        if (n.spoler.length) program.push(`IF ${n.navn}.Q THEN`, ...n.spoler.map((s) => `    ${s.navn} := ${s.slags === 'R' ? 'FALSE' : 'TRUE'};`), 'END_IF');
        break;
      case 'sml': program.push(`${n.ud} := ${n.a} ${n.op} ${n.b};`); break;
      case 'timer': program.push(`${n.navn}(IN := ${kontaktTekst(n.ind)}, PT := ${iecTekst(n.ms)});`); break;
      case 'taeller': program.push(`${n.navn}(CU := ${kontaktTekst(n.ind)}, RESET := ${n.nulstil ?? 'FALSE'}, PV := ${n.graense});`); break;
    }
    program.push('');
  }
  return { erklaering: ['VAR', ...linjer(p.variabler), 'END_VAR'].join('\n'), program: program.join('\n').trimEnd() };
}

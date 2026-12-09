// Formelkernen fra Formelsamlingen (fs/kerne.js), skåret ned til det hjemmesiden bruger: math.js med appens
// ekstra enheder, omregning til SI, LaTeX ud fra ligningen og løseren. Bruges både ved build (LaTeX, kontrol)
// og i browseren (regneren på formelsiderne), så tallene regnes præcis som i appen.
import { create, all, type MathNode, type EvalFunction } from 'mathjs';
import { fmtNum, fmtDa, fmtSprog, type TalSprog } from './tal.ts'; // med .ts, fordi scripts/tjek-formler.mjs kører filen direkte i Node

export interface Formel {
  id: string;
  o: string;
  n: string;
  eq: string;
  v: Record<string, [string, string?, (number | string)?]>;
  k: string;
  brug: string[];
  t: string[];
  top?: boolean;
  c?: string[];
  find?: string;
  neg?: boolean;
  chk?: [string, string][];
  kilde?: string;
}

export const FM = create(all, { number: 'number', predictable: true }); // sqrt(-1) giver NaN, ikke komplekse tal
FM.import({ ln: (x: number) => Math.log(x) }, { override: true });
for (const [n, d] of [
  ['rpm', '0.016666666666666666 Hz'], ['var', '1 VA'], ['kvar', '1000 VA'], ['Mvar', '1e6 VA'], ['mVS', '9806.65 Pa'],
  ['mmVS', '9.80665 Pa'], ['cP', '0.001 Pa s'], ['Ah', '3600 C'], ['mAh', '3.6 C'], ['cSt', '1e-6 m^2/s'],
  ['knot', '0.5144444444444445 m/s'], ['kr', null], ['tkr', '1000 kr'], ['mkr', '1e6 kr'], ['pers', null],
] as const) {
  try {
    if (d) FM.createUnit(n, d);
    else FM.createUnit(n);
  } catch {
    /* findes allerede */
  }
}

// ------------------------------------------------------------------ tal
// fmtNum og fmtDa ligger i tal.ts, så stoftabellernes beregner kan bruge dem uden mathjs.
export { fmtNum, fmtDa, fmtSprog };

export function parseNum(txt: unknown, sprog: TalSprog = 'da'): number {
  if (typeof txt === 'number') return txt;
  let s = String(txt ?? '').trim().replace(/\s+/g, '');
  // På engelsk er komma tusindtal, når det er entydigt: 1,000 eller 12,500.5 (men ikke 0,075, som er et decimaltal).
  if (sprog === 'en' && /^-?[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
  // punktum er kun tusindtal, når det er entydigt: 1.000.000 eller 12.500,5. Ét punktum alene (0.075) er et decimaltegn.
  if (/^-?\d{1,3}(\.\d{3}){2,}$/.test(s) || /^-?\d{1,3}(\.\d{3})+,\d+$/.test(s)) s = s.replace(/\./g, '');
  s = s.replace(/(\d),(\d)/g, '$1.$2').replace(/[·×]10\^/g, 'e');
  if (s === '') return NaN;
  const n = Number(s);
  if (isFinite(n)) return n;
  try {
    const v = FM.evaluate(s);
    return typeof v === 'number' ? v : NaN;
  } catch {
    return NaN;
  }
}

// ------------------------------------------------------------------ enheder
const ULBL: Record<string, string> = {
  'm^3/h': 'm³/h', 'm^3/s': 'm³/s', 'm^3/day': 'm³/døgn', 'm^2': 'm²', 'mm^2': 'mm²', 'cm^2': 'cm²', 'm^3': 'm³',
  'cm^3': 'cm³', 'mm^3': 'mm³', degC: '°C', degF: '°F', deg: '°', ohm: 'Ω', kohm: 'kΩ', mohm: 'mΩ', Mohm: 'MΩ',
  uF: 'µF', day: 'døgn', year: 'år', 'h^-1': '1/h', 'year^-1': '1/år', 'K^-1': '1/K', 'kWh/year': 'kWh/år',
  'MWh/year': 'MWh/år', 'kr/year': 'kr/år', '': '–', '%': '%', pers: 'personer', knot: 'sm/h',
};
// På engelsk: de danske ord i enhederne oversat, og kr som DKK.
const ULBL_EN: Record<string, string> = {
  'm^3/day': 'm³/day', day: 'day', year: 'year', 'year^-1': '1/year', 'kWh/year': 'kWh/year', 'MWh/year': 'MWh/year',
  'kr/year': 'DKK/year', pers: 'persons', knot: 'kn',
};
export const ulbl = (u = '', sprog: TalSprog = 'da'): string =>
  sprog === 'en'
    ? ULBL_EN[u] ?? ulbl(u).replace(/år/g, 'year').replace(/døgn/g, 'day').replace(/\bmkr\b/g, 'mDKK').replace(/\btkr\b/g, 'kDKK').replace(/\bkr\b/g, 'DKK')
    :
  ULBL[u] ??
  String(u)
    .replace(/\^2/g, '²').replace(/\^3/g, '³').replace(/\^4/g, '⁴')
    .replace(/\b([kmM]?)ohm\b/g, '$1Ω').replace(/\bdegC\b/g, '°C').replace(/\byear\b/g, 'år');

const UCACHE = new Map<string, [number, number]>();
/** SI = v·k + o */
export function ufac(u = ''): [number, number] {
  if (u === '%') return [0.01, 0];
  if (!u || u === '-') return [1, 0];
  const c = UCACHE.get(u);
  if (c) return c;
  // toSI() tager højde for offset (°C, °F) – unit.value gør ikke
  const si = (x: number) => {
    const q = FM.unit(x, u);
    try {
      return q.toSI().toNumber();
    } catch {
      return q.value as number;
    }
  };
  const o = si(0);
  const k = si(1) - o;
  UCACHE.set(u, [k, o]);
  return [k, o];
}
export const toSI = (v: number, u = '') => { const [k, o] = ufac(u); return v * k + o; };
export const fromSI = (v: number, u = '') => { const [k, o] = ufac(u); return (v - o) / k; };

// ------------------------------------------------------------------ LaTeX
const GREEK: Record<string, string> = {
  alpha: '\\alpha', beta: '\\beta', gamma: '\\gamma', Gamma: '\\Gamma', delta: '\\delta', Delta: '\\Delta',
  epsilon: '\\varepsilon', zeta: '\\zeta', eta: '\\eta', theta: '\\theta', Theta: '\\Theta', kappa: '\\kappa',
  lambda: '\\lambda', Lambda: '\\Lambda', mu: '\\mu', nu: '\\nu', xi: '\\xi', rho: '\\rho', sigma: '\\sigma',
  Sigma: '\\Sigma', tau: '\\tau', phi: '\\varphi', Phi: '\\Phi', psi: '\\psi', Psi: '\\Psi', omega: '\\omega',
  Omega: '\\Omega', pi: '\\pi',
};
export function nameTex(n: string): string {
  const p = n.split('_');
  if (p[0] === 'Delta' && p.length > 1) return `\\Delta ${nameTex(p.slice(1).join('_'))}`;
  const base = GREEK[p[0]] || (p[0].length > 1 ? `\\mathrm{${p[0]}}` : p[0]);
  return p.length > 1 ? `${base}_{${p.slice(1).map((x) => GREEK[x] || `\\mathrm{${x}}`).join(',')}}` : base;
}
export function splitEq(eq: string): [string, string] {
  let depth = 0;
  for (let i = 0; i < eq.length; i++) {
    const c = eq[i];
    if (c === '(' || c === '[') depth++;
    else if (c === ')' || c === ']') depth--;
    else if (c === '=' && depth === 0 && !'<>=!'.includes(eq[i - 1] || '') && eq[i + 1] !== '=')
      return [eq.slice(0, i).trim(), eq.slice(i + 1).trim()];
  }
  return [eq, '0'];
}
function texOf(src: string): string {
  return FM.parse(src).toTex({
    parenthesis: 'auto',
    implicit: 'hide',
    handler: (n: any, o: any) => {
      if (n.type === 'SymbolNode') return n.name === 'pi' ? '\\pi ' : ` ${nameTex(n.name)} `;
      if (n.type === 'FunctionNode') {
        const fn = n.fn.name || n.name;
        const a = n.args.map((x: MathNode) => x.toTex(o));
        if (fn === 'log10') return `\\log\\left(${a[0]}\\right)`;
        if ((fn === 'log' && a.length === 1) || fn === 'ln') return `\\ln\\left(${a[0]}\\right)`;
        if (fn === 'sqrt') return `\\sqrt{${a[0]}}`;
        if (fn === 'exp') return ` e^{${a[0]}}`;
        if (fn === 'abs') return `\\left|${a[0]}\\right|`;
      }
      return undefined;
    },
  });
}
export function formelTex(eq: string): string {
  const [l, r] = splitEq(eq);
  return texOf(l) + ' = ' + texOf(r);
}

// ------------------------------------------------------------------ løser
interface Kompileret { l: EvalFunction; r: EvalFunction; ls: Set<string>; rs: Set<string>; lsrc: string; rsrc: string }
const KCACHE = new Map<string, Kompileret>();
export function kompiler(eq: string): Kompileret {
  let c = KCACHE.get(eq);
  if (!c) {
    const [l, r] = splitEq(eq);
    const ln = FM.parse(l), rn = FM.parse(r);
    const syms = (n: MathNode) => new Set(n.filter((x: any) => x.type === 'SymbolNode').map((x: any) => x.name as string));
    c = { l: ln.compile(), r: rn.compile(), ls: syms(ln), rs: syms(rn), lsrc: l, rsrc: r };
    KCACHE.set(eq, c);
  }
  return c;
}
function evalSides(c: Kompileret, scope: Record<string, number>): [number, number] {
  try {
    const l = c.l.evaluate(scope), r = c.r.evaluate(scope);
    return typeof l === 'number' && typeof r === 'number' ? [l, r] : [NaN, NaN];
  } catch {
    return [NaN, NaN];
  }
}
export interface Loesning { x: number; direct: 'l' | 'r' | null; alts: number[] }
export function solve(eq: string, target: string, si: Record<string, number>, guess: number): Loesning | null {
  const c = kompiler(eq);
  const scope = { ...si };
  // står den ukendte alene på den ene side, regnes den direkte
  if (c.lsrc === target && !c.rs.has(target)) {
    const v = evalSides(c, { ...scope, [target]: 0 })[1];
    return isFinite(v) ? { x: v, direct: 'r', alts: [] } : null;
  }
  if (c.rsrc === target && !c.ls.has(target)) {
    const v = evalSides(c, { ...scope, [target]: 0 })[0];
    return isFinite(v) ? { x: v, direct: 'l', alts: [] } : null;
  }
  const g = (x: number) => { scope[target] = x; const [l, r] = evalSides(c, scope); return l - r; };
  // en rod er ægte, når funktionen er langt tættere på nul end lige ved siden af (afviser poler)
  const okRoot = (x: number) => {
    const gx = Math.abs(g(x));
    if (!isFinite(gx)) return false;
    if (gx === 0) return true;
    const d = x === 0 ? 1e-9 : Math.abs(x) * 1e-5;
    const a = Math.abs(g(x - d)), b = Math.abs(g(x + d));
    const gn = Math.min(isFinite(a) ? a : Infinity, isFinite(b) ? b : Infinity);
    return isFinite(gn) && gx <= 1e-3 * gn;
  };
  const bisect = (a: number, b: number, fa: number) => {
    for (let i = 0; i < 200; i++) {
      const m = (a + b) / 2, fm = g(m);
      if (!isFinite(fm)) return null;
      if (fm === 0) return m;
      if (Math.sign(fm) === Math.sign(fa)) { a = m; fa = fm; } else b = m;
      if (Math.abs(b - a) <= 1e-14 * Math.max(1e-300, Math.abs(m))) break;
    }
    return (a + b) / 2;
  };
  let first: number | null = null;
  if (isFinite(guess) && guess !== 0) { // sekantmetoden fra gættet
    let x0 = guess, x1 = guess * 1.01, f0 = g(x0), f1 = g(x1);
    for (let i = 0; i < 60 && isFinite(f0) && isFinite(f1) && f1 !== f0; i++) {
      const x2 = x1 - (f1 * (x1 - x0)) / (f1 - f0);
      x0 = x1; f0 = f1; x1 = x2; f1 = g(x1);
      if (Math.abs(x1 - x0) <= 1e-13 * Math.max(1e-300, Math.abs(x1))) break;
    }
    if (isFinite(x1) && (guess > 0 ? x1 > 0 : true) && okRoot(x1)) return { x: x1, direct: null, alts: [] };
  }
  const xs: number[] = []; // fortegnsskift over mange dekader
  for (let i = -500; i <= 550; i++) xs.push(10 ** (i / 50));
  const grid = [...xs.map((x) => -x).reverse(), 0, ...xs];
  const roots: number[] = [];
  let px: number | null = null, pv = 0;
  for (const x of grid) {
    const v = g(x);
    if (!isFinite(v)) continue;
    if (v === 0) roots.push(x);
    else if (px !== null && Math.sign(v) !== Math.sign(pv)) {
      const r = bisect(px, x, pv);
      if (r !== null && okRoot(r)) roots.push(r);
    }
    px = x; pv = v;
  }
  const uniq: number[] = [];
  roots.forEach((r) => { if (!uniq.some((u) => Math.abs(u - r) <= 1e-6 * Math.max(1e-12, Math.abs(r)))) uniq.push(r); });
  if (!uniq.length) return null;
  const ref = isFinite(guess) && guess !== 0 ? guess : 1;
  const pos = uniq.filter((r) => (ref > 0 ? r > 0 : r < 0));
  const pool = pos.length ? pos : uniq;
  pool.sort((a, b) => Math.abs(Math.log(Math.abs(a / ref))) - Math.abs(Math.log(Math.abs(b / ref))));
  return { x: pool[0], direct: null, alts: uniq.filter((r) => r !== pool[0]) };
}

/** Den variabel, regneren finder som udgangspunkt: formlens "find", ellers den der står alene til venstre. */
export function standardMaal(f: Formel): string {
  const syms = Object.keys(f.v);
  if (f.find && f.v[f.find]) return f.find;
  const c = kompiler(f.eq);
  return syms.includes(c.lsrc) ? c.lsrc : syms[0];
}

export interface Resultat {
  ok: boolean;
  x?: number;
  tekst?: string;
  alts?: string[];
  advarsler: string[];
  noter: string[];
  mangler?: string[];
}
/** Regn én formel som appens regnebord: værdier i formlens egne enheder, svaret i målets enhed. */
export function regn(f: Formel, maal: string, vaerdier: Record<string, string | number>, sprog: TalSprog = 'da'): Resultat {
  const en = sprog === 'en';
  const si: Record<string, number> = {};
  const mangler: string[] = [];
  for (const s of Object.keys(f.v)) {
    if (s === maal) continue;
    const n = parseNum(vaerdier[s], sprog);
    if (!isFinite(n)) mangler.push(s);
    else si[s] = toSI(n, f.v[s][1] ?? '');
  }
  if (mangler.length) return { ok: false, mangler, advarsler: [], noter: [] };
  const enhed = f.v[maal][1] ?? '';
  const def = f.v[maal][2];
  const guess = def !== undefined && isFinite(parseNum(def)) ? toSI(parseNum(def), enhed) : NaN;
  const r = solve(f.eq, maal, si, guess);
  if (!r) return { ok: false, advarsler: [en ? 'No solution with those numbers' : 'Ingen løsning med de tal'], noter: [] };
  const alle = { ...si, [maal]: r.x };
  const advarsler: string[] = [];
  for (const s of Object.keys(f.v)) if (/^eta/.test(s) && alle[s] > 1.0001) advarsler.push(en ? `${f.v[s][0]} above 100 % is physically impossible` : `${f.v[s][0]} over 100 % er fysisk umuligt`);
  const allPos = Object.values(f.v).every((v) => v[2] === undefined || v[2] === null || parseNum(v[2]) >= 0);
  if (allPos && r.x < 0 && !f.neg) advarsler.push(en ? 'The result is negative – check signs and units' : 'Resultatet er negativt – tjek fortegn og enheder');
  const noter: string[] = [];
  for (const [cond, txt] of f.chk ?? []) {
    try { if (FM.evaluate(cond, { ...alle })) noter.push(txt); } catch { /* */ }
  }
  const vis = (x: number) => `${fmtSprog(sprog, fromSI(x, enhed), 4)} ${enhed ? ulbl(enhed, sprog) : ''}`.trim();
  return { ok: true, x: r.x, tekst: vis(r.x), alts: r.alts.map(vis), advarsler, noter };
}

// ------------------------------------------------------------------ enhedstjek
// Basisdimensionerne for en enhed: [masse, længde, tid, strøm, temperatur, lys, stofmængde, vinkel, bit, kr, pers]
const dimensioner = (u?: string): number[] => (!u || u === '-' || u === '%' ? [] : (FM.unit(1, u) as any).dimensions);
// To andre "enhedssystemer". Vinkel og bit skaleres ikke (rad er dimensionsløs).
const SKALAER = [
  [1.7, 2.3, 3.1, 1.3, 1.9, 1.1, 2.9, 1, 1, 1.45, 1.55],
  [0.6, 0.45, 2.2, 0.8, 0.7, 1.4, 0.55, 1, 1, 0.65, 2.05],
];
/** Passer ligningen også i et andet enhedssystem? Kun hvis den er dimensionsmæssigt korrekt, dvs. ingen
 *  konstant har en skjult enhed (fx /367 for m³/h og kW). Mathcad regner med enheder og ville melde fejl. */
export function enhederGaarOp(f: Formel): boolean {
  const maal = standardMaal(f);
  const ex = Object.fromEntries(Object.entries(f.v).map(([s, v]) => [s, v[2] as string | number]));
  const r = regn(f, maal, ex);
  if (!r.ok) return false;
  const si: Record<string, number> = {};
  for (const [s, [, u]] of Object.entries(f.v)) si[s] = s === maal ? r.x! : toSI(parseNum(ex[s]), u ?? '');
  const c = kompiler(f.eq);
  return SKALAER.every((k) => {
    const scope: Record<string, number> = {};
    for (const [s, v] of Object.entries(si)) scope[s] = v * dimensioner(f.v[s][1]).reduce((p, e, i) => p * k[i] ** e, 1);
    const [l, h] = evalSides(c, scope);
    return Math.abs(l - h) / Math.max(1e-300, Math.abs(l), Math.abs(h)) < 1e-9;
  });
}

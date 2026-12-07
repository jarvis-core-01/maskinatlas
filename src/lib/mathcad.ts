// "Kopiér til Mathcad": laver en formel om til Mathcad Primes eget XML-format, som Prime laver om til
// matematikfelter, når teksten sættes ind med Ctrl+V. Det er samme format, som PTC's egen online-hjælp
// lægger på udklipsholderen med "Copy Expressions".
// Resultatet er eksempeltallene som definitioner med enheder, og så formlen som definition med "= ?",
// så Mathcad regner den med det samme. Står den ukendte ikke alene til venstre, bruges root().
import type { MathNode } from 'mathjs';
import { FM, splitEq, standardMaal, regn, fromSI, type Formel } from './formel';

type F = Pick<Formel, 'eq' | 'v' | 'find' | 'neg' | 'chk' | 'c'>;

const GRAESK: Record<string, string> = {
  alpha: 'α', beta: 'β', gamma: 'γ', Gamma: 'Γ', delta: 'δ', Delta: 'Δ', epsilon: 'ε', zeta: 'ζ', eta: 'η',
  theta: 'θ', Theta: 'Θ', kappa: 'κ', lambda: 'λ', Lambda: 'Λ', mu: 'μ', nu: 'ν', xi: 'ξ', rho: 'ρ', sigma: 'σ',
  Sigma: 'Σ', tau: 'τ', phi: 'φ', Phi: 'Φ', psi: 'ψ', Psi: 'Ψ', omega: 'ω', Omega: 'Ω', pi: 'π',
};

// Enheder, der hedder noget andet i Mathcad. null: findes ikke i Mathcad og udelades (kroner).
// rpm er 1/min: Mathcads egen rpm er 2π/min (rad/s), sidens er omdrejninger pr. minut.
const ENHED: Record<string, string | string[] | null> = {
  g: 'gm', h: 'hr', degC: '°C', year: 'yr', ohm: 'Ω', kohm: 'kΩ', Mohm: 'MΩ', mohm: 'mΩ', uF: 'μF', us: 'μs',
  kWh: ['kW', 'hr'], MWh: ['MW', 'hr'], Ah: ['A', 'hr'], kr: null,
};
// Enheder, som Mathcad Prime ikke har (testet i et tomt ark). De defineres øverst i det indsatte.
// Prime har ikke VA/var, så de defineres ud fra W.
const MANGLER: Record<string, [string, number]> = {
  kJ: ['J', 3], MJ: ['J', 6], mPa: ['Pa', -3], mbar: ['bar', -3], 'mΩ': ['Ω', -3],
  kVA: ['W', 3], MVA: ['W', 6], kvar: ['W', 3],
};
// Dem af dem, som Fredericia Maskinmesterskoles skabelon selv definerer (ikke mPa).
const I_SKOLESKABELON = new Set(['kJ', 'MJ', 'mbar', 'mΩ', 'kVA', 'MVA', 'kvar']);

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const id = (label: string, tekst: string) => `<id labels="${label}" xml:space="preserve">${tekst}</id>`;
const apply = (op: string, ...args: string[]) => `<apply><${op} />${args.join('')}</apply>`;
const fn = (navn: string, args: string[], label = 'FUNCTION') =>
  `<apply>${id(label, navn)}${args.length > 1 ? `<sequence>${args.join('')}</sequence>` : args[0]}</apply>`;

/** T_1 → T med sænket 1, eta_is → η med sænket "is", Delta_T → ΔT. */
export function navn(n: string): string {
  const p = n.split('_').map((x) => GRAESK[x] ?? x);
  if (n.startsWith('Delta_') && p.length > 1) p.splice(0, 2, 'Δ' + p[1]);
  const tekst = p.length > 1
    ? `<Span xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation">${esc(p[0])}<Subscript xmlns="clr-namespace:Ptc.Wpf;assembly=Ptc.Core">${esc(p.slice(1).join(','))}</Subscript></Span>`
    : esc(p[0]);
  return id('VARIABLE', tekst);
}

function tal(x: number): string {
  if (x < 0) return apply('neg', tal(-x));
  const [m, e] = x.toExponential().split('e').map(Number);
  if (x !== 0 && (e >= 6 || e <= -4)) return apply('mult', `<real>${m}</real>`, apply('pow', '<real>10</real>', tal(e)));
  return `<real>${x}</real>`;
}

/** En enhed som "J/(mol K)" eller "m^3/h". Giver null for en enhed uden noget i Mathcad (tom, "-", "kr"). */
export function enhed(u = ''): string | null {
  if (!u || u === '-') return null;
  const gaa = (n: any): string | null => {
    if (n.type === 'ParenthesisNode') return gaa(n.content);
    if (n.type === 'SymbolNode') {
      if (n.name === 'rpm') return apply('div', '<real>1</real>', id('UNIT', 'min'));
      const m = Object.hasOwn(ENHED, n.name) ? ENHED[n.name] : n.name;
      if (m === null) return null;
      return Array.isArray(m) ? apply('mult', ...m.map((x) => id('UNIT', x))) : id('UNIT', esc(m));
    }
    if (n.type === 'ConstantNode') return tal(n.value);
    if (n.type === 'OperatorNode') {
      if (n.fn === 'unaryMinus') return apply('neg', gaa(n.args[0])!);
      const [a, b] = n.args.map(gaa);
      if (n.fn === 'pow') return a && apply('pow', a, b!);
      if (n.fn === 'multiply') return a && b ? apply('mult', a, b) : a ?? b;
      if (n.fn === 'divide') return a && b ? apply('div', a, b) : a ?? (b && apply('div', '<real>1</real>', b));
    }
    throw new Error(`Enheden "${u}" kan ikke laves om til Mathcad`);
  };
  return gaa(FM.parse(u));
}

/** Et tal med enhed, fx 20 °C. Procent bliver Mathcads %-operator.
 *  "scale" er Mathcads tal-med-enhed; med et almindeligt gangetegn ville 20 °C blive en forskel på 20 K. */
function maengde(x: number, u = ''): string {
  if (u === '%') return apply('percent', tal(x));
  // °C betyder noget forskelligt i Mathcad: absolut temperatur i et almindeligt ark, men en temperaturforskel
  // (°C := Δ°C) i Fredericia Maskinmesterskoles skabelon. Kelvin regner ens begge steder, så temperaturen
  // gives i K med eksempeltallet synligt.
  if (u === 'degC') return apply('scale', `<parens>${apply('plus', tal(x), tal(273.15))}</parens>`, id('UNIT', 'K'));
  const e = enhed(u);
  return e ? apply('scale', tal(x), e) : tal(x);
}

function udtryk(n: any, f: F, forælder?: string): string {
  const u = (x: any, p?: string) => udtryk(x, f, p);
  switch (n.type) {
    case 'ConstantNode':
      return tal(n.value);
    case 'SymbolNode':
      if (f.v[n.name]) return navn(n.name);
      if (n.name === 'pi') return id('CONSTANT', 'π');
      if (n.name === 'e') return id('CONSTANT', 'e');
      return navn(n.name);
    case 'ParenthesisNode':
      // Brøkstreg, eksponent og funktionsparentes viser selv grupperingen i Mathcad.
      return forælder === 'div' || forælder === 'eksponent' || forælder === 'fn' ? u(n.content) : `<parens>${u(n.content)}</parens>`;
    case 'OperatorNode': {
      const ops: Record<string, string> = { add: 'plus', subtract: 'minus', multiply: 'mult', divide: 'div', pow: 'pow' };
      if (n.fn === 'unaryMinus') return apply('neg', u(n.args[0]));
      if (n.fn === 'unaryPlus') return u(n.args[0]);
      const op = ops[n.fn];
      if (!op) throw new Error(`Operatoren ${n.op} kan ikke laves om til Mathcad`);
      if (op === 'pow') return apply('pow', u(n.args[0]), u(n.args[1], 'eksponent'));
      return apply(op, ...n.args.map((a: any) => u(a, op)));
    }
    case 'FunctionNode': {
      const navnFn = n.fn.name as string;
      const args = n.args.map((a: any) => u(a, 'fn'));
      if (navnFn === 'sqrt') return apply('nthRoot', '<placeholder />', args[0]);
      if (navnFn === 'abs') return apply('absval', args[0]);
      if (navnFn === 'log10') return fn('log', args);
      if ((navnFn === 'log' && args.length === 1) || navnFn === 'ln') return fn('ln', args);
      return fn(navnFn, args);
    }
  }
  throw new Error(`Ligningsdelen ${n.type} kan ikke laves om til Mathcad`);
}

const region = (i: number, top: number, indhold: string) =>
  `<region id="mj${i}" top="${top}" left="0" xmlns="http://schemas.mathsoft.com/worksheet50"><math><define xmlns="http://schemas.mathsoft.com/math50">${indhold}</define></math></region>\n`;

/** Hele teksten til udklipsholderen for én formel. Med skole udelades de enheder, skoleskabelonen har. */
export function mathcadXml(f: F, { skole = false } = {}): string {
  const maal = standardMaal(f as Formel);
  const [l, r] = splitEq(f.eq);
  const ln: MathNode = FM.parse(l), rn: MathNode = FM.parse(r);
  const iHoejre = rn.filter((x: any) => x.type === 'SymbolNode' && x.name === maal).length > 0;
  const direkte = ln.type === 'SymbolNode' && (ln as any).name === maal && !iHoejre;
  const [, maalEnhed] = f.v[maal];
  // Svar i °C vises i K (se maengde); procent vises som brøk.
  const visEnhed = maalEnhed === 'degC' ? id('UNIT', 'K') : (maalEnhed && maalEnhed !== '%' && enhed(maalEnhed)) || '<placeholder />';

  const regioner: string[] = [];
  let top = 0;
  for (const [s, [, u, ex]] of Object.entries(f.v)) {
    if (s === maal || ex === undefined || ex === '') continue;
    regioner.push(region(regioner.length, top, navn(s) + maengde(Number(ex), u)));
    top += 36;
  }
  top += 18;
  let regning: string;
  if (direkte) regning = udtryk(rn, f);
  else {
    // root() bruger den ukendtes nuværende værdi som startgæt: sidens eget resultat med ét ciffer.
    const ex = Object.fromEntries(Object.entries(f.v).map(([s, v]) => [s, v[2] as string | number]));
    const r = regn(f as Formel, maal, ex);
    const gaet = r.ok && Number.isFinite(r.x) ? Number(fromSI(r.x!, maalEnhed ?? '').toPrecision(1)) : 1;
    regioner.push(region(regioner.length, top, navn(maal) + maengde(gaet || 1, maalEnhed)));
    top += 36;
    regning = fn('root', [apply('minus', udtryk(ln, f), udtryk(rn, f)), navn(maal)], 'KEYWORD');
  }
  regioner.push(region(regioner.length, top, `${navn(maal)}<eval>${regning}<unitOverride>${visEnhed}</unitOverride></eval>`));
  // Enheder, Mathcad mangler, defineres før alt andet (rykker resten ned).
  const brugte = Object.keys(MANGLER)
    .filter((u) => !(skole && I_SKOLESKABELON.has(u)) && regioner.some((r) => r.includes(`>${u}</id>`)));
  if (brugte.length) {
    const ryk = brugte.length * 30 + 18;
    const defs = brugte.map((u, i) => {
      const [grund, eks] = MANGLER[u];
      return region(100 + i, i * 30, id('UNIT', esc(u)) + apply('mult', id('UNIT', esc(grund)), apply('pow', '<real>10</real>', tal(eks))));
    });
    return wrap([...defs, ...regioner.map((r) => r.replace(/top="(\d+)"/, (_, t) => `top="${Number(t) + ryk}"`))]);
  }
  return wrap(regioner);
}

function wrap(regioner: string[]): string {
  return `<worksheet xmlns="http://schemas.mathsoft.com/worksheet50">\n<regions>\n${regioner.join('')}</regions>\n</worksheet>\n`;
}

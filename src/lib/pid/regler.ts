// Reglerne til at indstille en regulator, og aflæsningen af et trinsvar. Formlerne er de samme som i formelsamlingen
// (scripts/tjek-pid.mjs holder dem op mod den). Alle gælder den almindelige form, hvor Kp ganges på alle led.
import type { Kurve, Proces } from './motor.ts';

/** Processen, som man aflæser den på et trinsvar: K, T og L (eller hældning pr. % og L for en integrerende proces). */
export interface Aflaest { K: number; T: number; L: number; integrerende: boolean }
export interface Tal { Kp: number; Ti: number | null; Td: number | null }
export type Regelnavn = 'znTrin' | 'cohen' | 'simc' | 'lambda';

/** Tiden, hvor kurven første gang når en andel af hele ændringen, regnet fra trinnet. */
export function tidTil(k: Kurve, andel: number, y0: number, dy: number, tTrin: number): number | null {
  const maal = y0 + andel * dy;
  for (let i = 1; i < k.t.length; i++) if ((k.pv[i] - maal) * Math.sign(dy) >= 0) {
    const a = k.pv[i - 1], b = k.pv[i];
    return k.t[i - 1] + ((maal - a) / (b - a || 1)) * (k.t[i] - k.t[i - 1]) - tTrin;
  }
  return null;
}

export interface Aflaesning extends Aflaest { dy: number; t28: number; t63: number; thalv: number }
/** Aflæser et trinsvar med 28,3 %- og 63,2 %-punkterne (Smiths metode), eller med hældningen for en integrerende proces. */
export function aflaes(p: Proces, k: Kurve, du: number, tTrin: number): Aflaesning {
  const n = k.t.length - 1;
  if (p.integrerende) {
    // Hældningen på det lige stykke til sidst; dødtiden er der, hvor linjen skærer startværdien
    const m = Math.floor(n * 0.7);
    const r = (k.pv[n] - k.pv[m]) / (k.t[n] - k.t[m]);
    const L = k.t[n] - (k.pv[n] - p.y0) / r - tTrin;
    return { integrerende: true, K: r / du, T: 0, L, dy: k.pv[n] - p.y0, t28: 0, t63: 0, thalv: 0 };
  }
  const dy = p.K * du;
  const t28 = tidTil(k, 0.283, p.y0, dy, tTrin) ?? 0, t63 = tidTil(k, 0.632, p.y0, dy, tTrin) ?? 0;
  const T = 1.5 * (t63 - t28);
  return { integrerende: false, K: dy / du, T, L: Math.max(0, t63 - T), dy, t28, t63, thalv: tidTil(k, 0.5, p.y0, dy, tTrin) ?? 0 };
}

/** Regulatorens tal ud fra K, T og L. null, hvis reglen ikke kan bruges på processen. lambda er den ønskede tidskonstant. */
export function regel(navn: Regelnavn, type: 'P' | 'PI' | 'PID', a: Aflaest, lambda: number): Tal | null {
  const K = Math.abs(a.K), { T, L } = a;
  if (!(K > 0) || !(L > 0)) return null;
  if (a.integrerende) {
    switch (navn) {
      // For en integrerende proces er hældningen K det samme som K/T i de almindelige formler
      case 'znTrin': return type === 'P' ? { Kp: 1 / (K * L), Ti: null, Td: null } : type === 'PI' ? { Kp: 0.9 / (K * L), Ti: 3.33 * L, Td: null } : { Kp: 1.2 / (K * L), Ti: 2 * L, Td: 0.5 * L };
      case 'simc': return type === 'PI' ? { Kp: 1 / (K * 2 * L), Ti: 8 * L, Td: null } : null;
      default: return null;
    }
  }
  if (!(T > 0)) return null;
  const x = T / (K * L), r = L / T;
  switch (navn) {
    case 'znTrin': return type === 'P' ? { Kp: x, Ti: null, Td: null } : type === 'PI' ? { Kp: 0.9 * x, Ti: 3.33 * L, Td: null } : { Kp: 1.2 * x, Ti: 2 * L, Td: 0.5 * L };
    case 'cohen': return type === 'P' ? { Kp: x * (1 + r / 3), Ti: null, Td: null }
      : type === 'PI' ? { Kp: x * (0.9 + r / 12), Ti: (L * (30 + 3 * r)) / (9 + 20 * r), Td: null }
      : { Kp: x * (4 / 3 + r / 4), Ti: (L * (32 + 6 * r)) / (13 + 8 * r), Td: (4 * L) / (11 + 2 * r) };
    case 'simc': return type === 'PI' ? { Kp: T / (K * 2 * L), Ti: Math.min(T, 8 * L), Td: null } : null;
    case 'lambda': return type === 'PI' ? { Kp: T / (K * (lambda + L)), Ti: T, Td: null } : null;
  }
}
/** Ziegler-Nichols' svingningsmetode: fra den kritiske forstærkning Kk og svingningstiden Tk. */
export function svingning(type: 'P' | 'PI' | 'PID', Kk: number, Tk: number): Tal {
  return type === 'P' ? { Kp: 0.5 * Kk, Ti: null, Td: null } : type === 'PI' ? { Kp: 0.45 * Kk, Ti: Tk / 1.2, Td: null } : { Kp: 0.6 * Kk, Ti: 0.5 * Tk, Td: 0.125 * Tk };
}

export interface Vurdering {
  /** Oversving i % af den ændring, målingen ender med. */
  oversving: number;
  /** Tiden fra springet, til målingen er inde i ±2 % af springet og bliver der. null, hvis den ikke når det. */
  indsvingning: number | null;
  /** Afvigelsen fra sætpunktet, når målingen er faldet til ro, i % af måleområdet. null, hvis den ikke er i ro. */
  blivende: number | null;
  /** Største afvigelse efter forstyrrelsen, i % af måleområdet. */
  stoerst: number;
  /** Andet udsving delt med første (dæmpningsforhold). null, hvis der ikke er to udsving. */
  daempning: number | null;
  art: 'ustabil' | 'svinger' | 'haard' | 'god' | 'langsom' | 'blivende';
}
export function vurder(k: Kurve, f: { tSp: number; tD: number; varighed: number; dSp: number }): Vurdering {
  const s = Math.sign(f.dSp) || 1, sp = k.sp[k.t.findIndex((t) => t >= f.tSp)];
  const a = k.t.findIndex((t) => t >= f.tSp), b = k.t.findIndex((t) => t >= f.tD);
  const slutI = b > 0 ? b - 1 : k.t.length - 1;
  const spring = Math.abs(f.dSp) || 1;
  const e = (i: number) => (k.pv[i] - sp) * s;
  let top = -Infinity;
  for (let i = a; i <= slutI; i++) top = Math.max(top, e(i));
  let ro = a;
  for (let i = a; i <= slutI; i++) if (Math.abs(e(i)) > 0.02 * spring) ro = i + 1;
  // Udsvingene over sætpunktet, et for hver gang kurven krydser det
  const toppe: number[] = [];
  let nu = 0;
  for (let i = a; i <= slutI; i++) { if (e(i) > 0) nu = Math.max(nu, e(i)); else if (nu > 0) { toppe.push(nu); nu = 0; } }
  if (nu > 0) toppe.push(nu);
  const stor = toppe.filter((x) => x > 0.01 * spring);
  const daempning = stor.length > 1 ? stor[1] / stor[0] : null;
  let stoerst = 0;
  if (b > 0) { const y = k.pv[slutI]; for (let i = b; i < k.t.length; i++) stoerst = Math.max(stoerst, Math.abs(k.pv[i] - y)); }
  // Svinger den stadig mod slutningen? Se på den sidste fjerdedel før forstyrrelsen.
  const c = Math.floor(a + 0.75 * (slutI - a)), m = Math.floor(a + 0.5 * (slutI - a));
  const bredde = (x: number, y: number) => { let lo = Infinity, hi = -Infinity; for (let i = x; i <= y; i++) { lo = Math.min(lo, k.pv[i]); hi = Math.max(hi, k.pv[i]); } return hi - lo; };
  const sidst = bredde(c, slutI), foer = bredde(m, c);
  const indsvingning = ro <= slutI ? k.t[ro] - f.tSp : null;
  const iRo = sidst < 0.03 * spring && Math.abs(sidst - foer) < 0.03 * spring;
  const afvigelse = Math.abs(k.pv[slutI] - sp);
  const blivende = iRo ? afvigelse : null;
  // Ligger den stille ved siden af sætpunktet (P-regulator), måles oversvinget fra den værdi, den ender på
  const ende = iRo ? e(slutI) : 0;
  const oversving = Math.max(0, (100 * (top - ende)) / (spring + ende || 1));
  let art: Vurdering['art'] = 'god';
  if (sidst > 0.1 * spring && sidst > 0.85 * foer) art = 'ustabil';
  else if ((daempning ?? 0) > 0.4 || sidst > 0.1 * spring) art = 'svinger';
  else if (oversving > 35) art = 'haard';
  else if (blivende !== null && blivende > 0.02 * spring) art = 'blivende';
  else if (indsvingning === null || indsvingning > 0.6 * (f.tD - f.tSp)) art = 'langsom';
  return { oversving, indsvingning, blivende, stoerst, daempning, art };
}

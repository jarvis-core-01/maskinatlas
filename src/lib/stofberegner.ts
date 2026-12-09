// Tilstande i browseren med CoolProp (WebAssembly). Regnet som i Formelsamlingens stoftabel (stof.py): HEOS-
// tilstandsligningerne, IAPWS-referencen for vand og IIR-referencen for kølemidler (h = 200 kJ/kg og
// s = 1 kJ/(kg·K) for mættet væske ved 0 °C). Alt ind og ud er i SI-enheder (K, Pa, J/kg, J/(kg·K), kg/m³).
//
// CoolProp ligger i public/coolprop/<version>/ (coolprop.js og coolprop.wasm fra CoolProps egen udgivelse) og
// hentes først, når nogen bruger beregneren.

import { fmtSprog, type TalSprog } from './tal.ts'; // med .ts, så modulet også kan køres direkte i Node

export const COOLPROP_URL = '/coolprop/8.1.0/coolprop.js';

export type Stoerrelse = 'T' | 'p' | 'x' | 'h' | 's' | 'rho';
export type Fase =
  | 'liquid' | 'gas' | 'twophase' | 'supercritical' | 'supercritical_gas' | 'supercritical_liquid'
  | 'critical_point' | 'unknown';

export const FASE_DA: Record<Fase, string> = {
  liquid: 'væske (underkølet)',
  gas: 'damp / gas (overhedet)',
  twophase: 'mættet område (væske + damp)',
  supercritical: 'superkritisk',
  supercritical_gas: 'superkritisk gas',
  supercritical_liquid: 'superkritisk væske',
  critical_point: 'kritisk punkt',
  unknown: 'ukendt',
};
export const FASE_EN: Record<Fase, string> = {
  liquid: 'liquid (subcooled)',
  gas: 'vapour / gas (superheated)',
  twophase: 'saturated region (liquid + vapour)',
  supercritical: 'supercritical',
  supercritical_gas: 'supercritical gas',
  supercritical_liquid: 'supercritical liquid',
  critical_point: 'critical point',
  unknown: 'unknown',
};

export interface Tilstand {
  fase: Fase;
  T: number; p: number; h: number; s: number; rho: number; v: number;
  u: number | null; x: number | null;
  cp: number | null; cv: number | null; mu: number | null; lambda: number | null; Pr: number | null; c: number | null;
  /** Mætningstemperaturen ved trykket p (kun under det kritiske tryk). */
  Ts: number | null;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
type CoolProp = any;

let indlaest: Promise<CoolProp> | null = null;
/** Henter og starter CoolProp (én gang pr. side). */
export function hentCoolProp(url = COOLPROP_URL): Promise<CoolProp> {
  indlaest ??= import(/* @vite-ignore */ url).then((m) => m.default()).catch((e) => {
    indlaest = null; // et nyt forsøg må gerne prøve igen
    throw e;
  });
  return indlaest;
}

// CoolProps input-par: [navn, første størrelse, anden størrelse]. Rækkefølgen af tallene følger navnet.
const PAR: [string, Stoerrelse, Stoerrelse][] = [
  ['PT_INPUTS', 'p', 'T'], ['QT_INPUTS', 'x', 'T'], ['PQ_INPUTS', 'p', 'x'], ['HmassP_INPUTS', 'h', 'p'],
  ['PSmass_INPUTS', 'p', 's'], ['HmassSmass_INPUTS', 'h', 's'], ['HmassT_INPUTS', 'h', 'T'], ['SmassT_INPUTS', 's', 'T'],
  ['DmassT_INPUTS', 'rho', 'T'], ['DmassP_INPUTS', 'rho', 'p'], ['DmassHmass_INPUTS', 'rho', 'h'],
  ['DmassSmass_INPUTS', 'rho', 's'], ['HmassQ_INPUTS', 'h', 'x'], ['QSmass_INPUTS', 'x', 's'], ['DmassQ_INPUTS', 'rho', 'x'],
];

const FASER: [string, Fase][] = [
  ['iphase_liquid', 'liquid'], ['iphase_gas', 'gas'], ['iphase_twophase', 'twophase'],
  ['iphase_supercritical', 'supercritical'], ['iphase_supercritical_gas', 'supercritical_gas'],
  ['iphase_supercritical_liquid', 'supercritical_liquid'], ['iphase_critical_point', 'critical_point'],
];

/** Teksten i en fejl fra CoolProp (C++-undtagelser kommer som WebAssembly-undtagelser). */
function fejltekst(CP: CoolProp, e: unknown): string {
  if (e instanceof Error) return e.message;
  try {
    const [, besked] = CP.getExceptionMessage(e);
    CP.decrementExceptionRefcount?.(e);
    return String(besked);
  } catch {
    return String(e);
  }
}

export class StofFejl extends Error {}

export interface Stof {
  id: string;
  Tc: number;
  pc: number;
  /** Tilstanden ud fra to kendte størrelser i SI. Kaster StofFejl med en dansk tekst. */
  tilstand(k1: Stoerrelse, v1: number, k2: Stoerrelse, v2: number): Tilstand;
  /** Temperaturen ved tryk og entalpi, eller null (til aflæsningen i diagrammet). */
  TvedPh(p: number, h: number): number | null;
  /** Mætningstrykket ved temperaturen T, eller null over det kritiske punkt. */
  psat(T: number): number | null;
  /** Tryk og entalpi ved temperatur og entropi, eller null (til aflæsningen i T-s-diagrammet). */
  vedTs(T: number, s: number): { p: number; h: number } | null;
  /** Punkter (T, s) langs isobaren p fra entalpien ha til hb, med knækkene på mætningskurven (til T-s-diagrammet). */
  isobar(p: number, ha: number, hb: number, n?: number): { T: number; s: number }[];
}

export function lavStof(CP: CoolProp, id: string, sprog: TalSprog = 'da'): Stof {
  // Fejlbeskederne på sidens sprog: [dansk, engelsk]
  const t = (da: string, en: string) => (sprog === 'en' ? en : da);
  const fmt = (x: number, sig: number) => fmtSprog(sprog, x, sig);
  const st = CP.factory('HEOS', id);
  const hjaelp = CP.factory('HEOS', id); // til mætningstemperaturen, så st ikke ændres undervejs
  const par = (navn: string) => CP.input_pairs[navn]; // embind vil have selve enum-objektet, ikke tallet
  // Referencetilstand: CoolProp bruger IAPWS for vand og fluidfilens egen reference for kølemidlerne (for de fleste
  // allerede IIR). Forskydningen her giver IIR for alle kølemidler, som Formelsamlingen (set_reference_state).
  let dh = 0, ds = 0;
  if (id !== 'Water') {
    st.update(par('QT_INPUTS'), 0, 273.15);
    dh = 200e3 - st.hmass();
    ds = 1e3 - st.smass();
  }
  const Tc: number = st.T_critical(), pc: number = st.p_critical();
  // Tilstandsligningens gyldighedsområde. CoolProp regner videre uden for det uden at sige til.
  const Tmin: number = Math.max(st.Ttriple(), st.Tmin()), Tmax: number = st.Tmax(), pmax: number = st.pmax();
  const faseNr = new Map<number, Fase>(FASER.map(([k, f]) => [CP.phases[k].value, f]));
  const iPhase = CP.parameters.iPhase;
  const tal = (fn: () => number): number | null => {
    try {
      const v = fn();
      return Number.isFinite(v) ? v : null;
    } catch (e) {
      fejltekst(CP, e); // frigiver undtagelsen
      return null;
    }
  };
  const tilSI: Record<Stoerrelse, (v: number) => number> = {
    T: (v) => v, p: (v) => v, x: (v) => v, rho: (v) => v, h: (v) => v - dh, s: (v) => v - ds,
  };

  const udenfor = () => new StofFejl(t(
    `Tilstanden ligger uden for tilstandsligningens gyldighedsområde: t fra ${fmt(Tmin - 273.15, 4)} til ` +
    `${fmt(Tmax - 273.15, 4)} °C og p op til ${fmt(pmax / 1e5, 4)} bar.`,
    `The state is outside the validity range of the equation of state: t from ${fmt(Tmin - 273.15, 4)} to ` +
    `${fmt(Tmax - 273.15, 4)} °C and p up to ${fmt(pmax / 1e5, 4)} bar.`,
  ));

  function Ts(p: number): number | null {
    if (!(p > 0 && p < pc)) return null;
    return tal(() => {
      hjaelp.update(par('PQ_INPUTS'), p, 0);
      return hjaelp.T();
    });
  }

  function tilstand(k1: Stoerrelse, v1: number, k2: Stoerrelse, v2: number): Tilstand {
    if (k1 === k2) throw new StofFejl(t('De to størrelser skal være forskellige.', 'The two properties must be different.'));
    if (!Number.isFinite(v1) || !Number.isFinite(v2)) throw new StofFejl(t('Skriv to tal.', 'Enter two numbers.'));
    for (const [k, v] of [[k1, v1], [k2, v2]] as const) {
      if (k === 'x' && (v < 0 || v > 1)) throw new StofFejl(t('Dampkvaliteten x skal ligge mellem 0 og 1.', 'The vapour quality x must be between 0 and 1.'));
      if ((k === 'T' || k === 'p' || k === 'rho') && v <= 0) throw new StofFejl(t('Temperatur, tryk og densitet skal være større end 0 (T i kelvin).', 'Temperature, pressure and density must be greater than 0 (T in kelvin).'));
    }
    const fundet = PAR.find(([, a, b]) => (a === k1 && b === k2) || (a === k2 && b === k1));
    if (!fundet || !(fundet[0] in CP.input_pairs)) throw new StofFejl(t('Den kombination kan CoolProp ikke regne med. Vælg en anden af de to størrelser.', 'CoolProp cannot calculate with that combination. Choose another of the two properties.'));
    const [navn, a] = fundet;
    const [va, vb] = a === k1 ? [tilSI[k1](v1), tilSI[k2](v2)] : [tilSI[k2](v2), tilSI[k1](v1)];
    try {
      st.update(par(navn), va, vb);
    } catch (e) {
      const tekst = fejltekst(CP, e);
      if (/not yet supported|not supported|unknown input pair/i.test(tekst)) {
        throw new StofFejl(t('Den kombination af to størrelser kan CoolProp ikke regne med. Vælg en anden.', 'CoolProp cannot calculate with that combination of two properties. Choose another.'));
      }
      if (/T-roots/i.test(tekst)) {
        throw new StofFejl(t('To tilstande på mætningskurven har den entalpi. Brug T eller p i stedet for h.', 'Two states on the saturation curve have that enthalpy. Use T or p instead of h.'));
      }
      if (/out of range|temperature|pressure|range/i.test(tekst)) throw udenfor();
      throw new StofFejl(t(`Kunne ikke beregne tilstanden med de to størrelser. Prøv fx p og T eller p og x. (CoolProp: ${tekst.slice(0, 140)})`, `Could not calculate the state from the two properties. Try e.g. p and T or p and x. (CoolProp: ${tekst.slice(0, 140)})`));
    }
    if (st.T() < Tmin - 1e-6 || st.T() > Tmax + 1e-6 || st.p() > pmax) throw udenfor();
    const fase = faseNr.get(tal(() => st.keyed_output(iPhase)) ?? -1) ?? 'unknown';
    let x = tal(() => st.Q());
    if (x !== null && !(x >= 0 && x <= 1)) x = null;
    const rho = st.rhomass();
    const enfase = fase !== 'twophase'; // cp, viskositet m.m. er ikke defineret for blandingen i det mættede område
    const kun = (fn: () => number) => (enfase ? tal(fn) : null);
    const p = st.p();
    return {
      fase, T: st.T(), p, h: st.hmass() + dh, s: st.smass() + ds, rho, v: 1 / rho, x,
      u: tal(() => st.umass() + dh),
      cp: kun(() => st.cpmass()), cv: kun(() => st.cvmass()), mu: kun(() => st.viscosity()),
      lambda: kun(() => st.conductivity()), Pr: kun(() => st.Prandtl()), c: kun(() => st.speed_sound()),
      Ts: Ts(p),
    };
  }

  function TvedPh(p: number, h: number): number | null {
    return tal(() => {
      hjaelp.update(par('HmassP_INPUTS'), h - dh, p);
      return hjaelp.T();
    });
  }

  function psat(T: number): number | null {
    if (!(T < Tc)) return null;
    return tal(() => {
      hjaelp.update(par('QT_INPUTS'), 0, T);
      return hjaelp.p();
    });
  }

  function vedTs(T: number, s: number): { p: number; h: number } | null {
    try {
      hjaelp.update(par('SmassT_INPUTS'), s - ds, T);
      const p: number = hjaelp.p(), h: number = hjaelp.hmass() + dh;
      return Number.isFinite(p) && Number.isFinite(h) && p <= pmax ? { p, h } : null;
    } catch (e) {
      fejltekst(CP, e);
      return null;
    }
  }

  function isobar(p: number, ha: number, hb: number, n = 40): { T: number; s: number }[] {
    const hs = Array.from({ length: n + 1 }, (_, i) => ha + ((hb - ha) * i) / n);
    if (p < pc) {
      for (const q of [0, 1]) { // mættet væske og damp, så knækkene ikke skæres af
        const hq = tal(() => {
          hjaelp.update(par('PQ_INPUTS'), p, q);
          return hjaelp.hmass() + dh;
        });
        if (hq !== null && (hq - ha) * (hq - hb) < 0) hs.push(hq);
      }
    }
    hs.sort((a, b) => (hb >= ha ? a - b : b - a));
    const ud: { T: number; s: number }[] = [];
    for (const h of hs) {
      try {
        hjaelp.update(par('HmassP_INPUTS'), h - dh, p);
        ud.push({ T: hjaelp.T(), s: hjaelp.smass() + ds });
      } catch (e) {
        fejltekst(CP, e);
      }
    }
    return ud;
  }

  return { id, Tc, pc, tilstand, TvedPh, psat, vedTs, isobar };
}

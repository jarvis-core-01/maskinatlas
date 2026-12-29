// Regnemotoren bag PID-simulatoren: en proces med dødtid og en regulator, regnet i små skridt.
// Alt regnes i procent: styresignalet u i % af fuldt udslag og måleværdien i % af måleområdet. Så er både procesforstærkningen
// K og regulatorens Kp uden enhed, ligesom i formelsamlingen. Regulatoren har den almindelige form, hvor Kp ganges på alle led:
//   u = u0 + Kp · (e + 1/Ti · ∫e dt + Td · de/dt),   e = sætpunkt − måleværdi

export interface Proces {
  /** Procesforstærkning: % ændring i målingen pr. % ændring i styresignalet. Negativ, når mere signal giver lavere måling. */
  K: number;
  /** Tidskonstanterne i s. T2 er en mindre træghed, fx i føleren, og kan være 0. */
  T: number;
  T2: number;
  /** Dødtid i s. */
  L: number;
  /** En integrerende proces (fx et niveau) finder ikke selv ro. Så er K den ændring i % pr. s, som 1 % giver. */
  integrerende: boolean;
  /** Arbejdspunktet: ved styresignalet u0 ligger målingen stille på y0. */
  u0: number;
  y0: number;
  /** Støj på målingen (spredning i % af måleområdet). */
  stoej: number;
}
export type Type = 'P' | 'PI' | 'PID' | 'onoff';
export interface Regulator {
  type: Type;
  Kp: number;
  Ti: number;
  Td: number;
  /** Direkte: højere måling giver højere signal (fx køling). Invers: højere måling giver lavere signal (fx varme). */
  direkte: boolean;
  /** Stop I-leddet, når signalet er i bund eller top. */
  antiwindup: boolean;
  /** On-off: afstanden mellem til og fra i % af måleområdet. */
  hysterese: number;
}

/** Tidsskridtet: lille nok til, at hverken dødtid, tidskonstanter eller regulatorens egne tider bliver hakkede. */
export function skridt(p: Proces, r?: Regulator): number {
  const tider = [p.integrerende ? Infinity : p.T / 80, p.T2 > 0 ? p.T2 / 15 : Infinity, p.L > 0 ? p.L / 60 : Infinity];
  if (r && r.type !== 'P' && r.type !== 'onoff') tider.push(r.Ti / 60);
  if (r?.type === 'PID' && r.Td > 0) tider.push(r.Td / 30);
  const dt = Math.min(...tider);
  if (!Number.isFinite(dt) || dt <= 0) return 0.1;
  // Dødtiden skal gå op i hele skridt
  return p.L > 0 ? p.L / Math.ceil(p.L / dt - 1e-9) : dt;
}

/** Tilfældige tal med samme rækkefølge hver gang, så en kurve ikke hopper, når man ændrer noget andet. */
export function tilfaeldig(fro = 1): () => number {
  let s = fro >>> 0;
  const u = () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
}

/** Processen med sin hukommelse. Forstyrrelsen d lægges til styresignalet, som når belastningen ændrer sig. */
export class ProcesSim {
  private readonly p: Proces;
  readonly dt: number;
  private a: number;
  private b: number;
  /** Styresignalerne, der er på vej gennem dødtiden. */
  private koe: number[];
  private i = 0;
  private stoej: () => number;
  constructor(p: Proces, dt: number, start: { u?: number; y?: number; fro?: number } = {}) {
    this.p = p;
    this.dt = dt;
    const u = (start.u ?? p.u0) - p.u0;
    this.koe = new Array(Math.max(0, Math.round(p.L / dt))).fill(u);
    this.a = start.y !== undefined ? start.y - p.y0 : p.integrerende ? 0 : p.K * u;
    this.b = this.a;
    this.stoej = tilfaeldig(start.fro ?? 1);
  }
  /** Den rigtige værdi, uden støj, i % af måleområdet. */
  get y() { return this.p.y0 + (this.p.T2 > 0 ? this.b : this.a); }
  /** Det, føleren viser. */
  maal() { return this.p.stoej > 0 ? this.y + this.p.stoej * this.stoej() : this.y; }
  trin(u: number, d = 0) {
    const { p, dt } = this;
    const ind = u - p.u0 + d;
    let v = ind;
    if (this.koe.length) { v = this.koe[this.i]; this.koe[this.i] = ind; this.i = (this.i + 1) % this.koe.length; }
    if (p.integrerende) this.a += p.K * v * dt;
    else this.a += (p.K * v - this.a) * (1 - Math.exp(-dt / p.T));
    if (p.T2 > 0) this.b += (this.a - this.b) * (1 - Math.exp(-dt / p.T2));
  }
}

export interface Bidrag { u: number; P: number; I: number; D: number }
/** Regulatoren med sin hukommelse. */
export class RegulatorSim {
  r: Regulator;
  readonly dt: number;
  private i = 0;
  private f: number | null = null;
  private til = false;
  /** u0: det faste bidrag (bias). For P-regulatoren er det signalet, når der ikke er nogen afvigelse. */
  u0: number;
  constructor(r: Regulator, dt: number, u0: number) { this.r = r; this.dt = dt; this.u0 = u0; }
  /** Ét skridt. haand er signalet i manuel; så følger I-leddet med, så der ikke kommer et spring ved skift til automatik. */
  trin(sp: number, pv: number, haand: number | null = null): Bidrag {
    const { r, dt } = this;
    const e = r.direkte ? pv - sp : sp - pv;
    // D-leddet ser kun på målingen, så et nyt sætpunkt ikke giver et stød, og det er dæmpet, så støj ikke fylder alt
    const mål = r.direkte ? pv : -pv;
    const Tf = r.type === 'PID' && r.Td > 0 ? r.Td / 8 : 0;
    const før = this.f ?? mål;
    this.f = Tf > 0 ? før + (mål - før) * (1 - Math.exp(-dt / Tf)) : mål;
    if (r.type === 'onoff') {
      if (haand !== null) { this.til = haand >= 50; return { u: haand, P: 0, I: 0, D: 0 }; }
      if (e > r.hysterese / 2) this.til = true;
      if (e < -r.hysterese / 2) this.til = false;
      return { u: this.til ? 100 : 0, P: 0, I: 0, D: 0 };
    }
    const P = r.Kp * e;
    const D = r.type === 'PID' ? (r.Kp * r.Td * (this.f - før)) / dt : 0;
    const harI = r.type !== 'P' && r.Ti > 0;
    if (haand !== null) {
      if (harI) this.i = haand - this.u0 - P - D;
      return { u: haand, P, I: harI ? this.i : 0, D };
    }
    if (harI) {
      const ny = this.i + (r.Kp / r.Ti) * e * dt;
      const fri = this.u0 + P + ny + D;
      // Anti-windup: læg kun til, når signalet ikke er i bund eller top, eller når det er på vej tilbage
      if (!r.antiwindup || (fri <= 100 && fri >= 0) || (fri > 100 && e < 0) || (fri < 0 && e > 0)) this.i = ny;
    } else this.i = 0;
    const u = Math.min(100, Math.max(0, this.u0 + P + this.i + D));
    return { u, P, I: this.i, D };
  }
}

export interface Kurve { t: number[]; pv: number[]; maalt: number[]; sp: number[]; u: number[]; P: number[]; I: number[]; D: number[] }
const tomKurve = (): Kurve => ({ t: [], pv: [], maalt: [], sp: [], u: [], P: [], I: [], D: [] });

/** Trinsvar: regulatoren er i manuel, og styresignalet springer fra u0 til u0 + du til tiden tTrin. */
export function trinsvar(p: Proces, du: number, varighed: number, tTrin: number): Kurve {
  const dt = skridt(p);
  const s = new ProcesSim(p, dt);
  const k = tomKurve();
  // Tiden tælles fra trinnet, så det falder præcis på tTrin
  const n = Math.round(varighed / dt), i0 = Math.round(tTrin / dt), hver = Math.max(1, Math.floor(n / 1200));
  for (let i = 0; i <= n; i++) {
    const t = tTrin + (i - i0) * dt, u = p.u0 + (i >= i0 ? du : 0);
    if (i % hver === 0) { k.t.push(t); k.pv.push(s.y); k.maalt.push(s.maal()); k.sp.push(NaN); k.u.push(u); k.P.push(0); k.I.push(0); k.D.push(0); }
    s.trin(u);
  }
  return k;
}

export interface Forloeb { varighed: number; tSp: number; dSp: number; tD: number; d: number }
/** Lukket sløjfe: sætpunktet springer dSp til tiden tSp, og belastningen ændrer sig d til tiden tD. */
export function lukket(p: Proces, r: Regulator, f: Forloeb): Kurve {
  let dt = skridt(p, r);
  // En meget lille Ti giver mange skridt; højst 60.000, så siden ikke går i stå
  if (f.varighed / dt > 60000) dt = p.L > 0 ? p.L / Math.max(1, Math.floor((p.L * 60000) / f.varighed)) : f.varighed / 60000;
  const s = new ProcesSim(p, dt), g = new RegulatorSim(r, dt, p.u0);
  const k = tomKurve();
  const n = Math.round(f.varighed / dt), i0 = Math.round(f.tSp / dt), hver = Math.max(1, Math.floor(n / 1500));
  for (let i = 0; i <= n; i++) {
    const t = f.tSp + (i - i0) * dt, sp = p.y0 + (i >= i0 ? f.dSp : 0), m = s.maal();
    const b = g.trin(sp, m);
    if (i % hver === 0) { k.t.push(t); k.pv.push(s.y); k.maalt.push(m); k.sp.push(sp); k.u.push(b.u); k.P.push(b.P); k.I.push(b.I); k.D.push(b.D); }
    s.trin(b.u, t >= f.tD ? f.d : 0);
    // En ustabil sløjfe må gerne svinge, men tallene skal ikke løbe løbsk (kun en integrerende proces kan det)
    if (!Number.isFinite(s.y)) break;
  }
  return k;
}

/** Hvor længe det giver mening at se på processen: til den er faldet til ro efter et trin. */
export const roTid = (p: Proces) => (p.integrerende ? 30 * p.L + 12 * p.T2 : p.L + 5 * (p.T + p.T2));

/** Den kritiske forstærkning Kk og svingningstid Tk, regnet ud fra processens tal: der, hvor fasen er −180°. */
export function kritisk(p: Proces): { Kk: number; Tk: number } | null {
  const fase = (w: number) => w * p.L + Math.atan(w * p.T2) + (p.integrerende ? Math.PI / 2 : Math.atan(w * p.T));
  let lav = 1e-9, hoej = 1;
  while (fase(hoej) < Math.PI && hoej < 1e9) hoej *= 2;
  if (hoej >= 1e9) return null; // Uden dødtid og med højst to træghedsled kommer fasen aldrig så langt ned
  for (let i = 0; i < 200; i++) { const m = (lav + hoej) / 2; if (fase(m) < Math.PI) lav = m; else hoej = m; }
  const w = (lav + hoej) / 2;
  const G = Math.abs(p.K) / ((p.integrerende ? w : Math.hypot(1, w * p.T)) * Math.hypot(1, w * p.T2));
  return { Kk: 1 / G, Tk: (2 * Math.PI) / w };
}

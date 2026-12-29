// Tegner kurverne: målingen og sætpunktet øverst, styresignalet nederst, hver med sin egen akse. P, I og D kan vises i et
// tredje felt. Farverne står i site.css under "PID-simulator".
import type { Kurve } from './motor.ts';

export interface Maerke { t: number; y: number; tekst: string }
export interface TegnValg {
  bredde: number;
  t0: number;
  t1: number;
  enhed: string;
  omraade: [number, number];
  tekst: { pv: string; sp: string; u: string; pid: string; foer: string };
  loc: string;
  /** Den gemte kurve, man sammenligner med. */
  foer?: Kurve;
  maerker?: Maerke[];
  /** Lodrette mærker med tekst, fx "forstyrrelse". */
  haendelser?: { t: number; tekst: string }[];
  /** Vis P, I og D. */
  bidrag?: boolean;
  /** Vandret linje, fx slutværdien i et trinsvar (i %). */
  linjer?: { y: number; tekst: string }[];
}
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Runde tal til en akse. */
export function inddel(lav: number, hoej: number, antal: number): number[] {
  const raa = (hoej - lav) / antal, e = 10 ** Math.floor(Math.log10(raa));
  const s = [1, 2, 2.5, 5, 10].map((x) => x * e).find((x) => x >= raa * 0.999) ?? 10 * e;
  const ud: number[] = [];
  for (let x = Math.ceil(lav / s - 1e-9) * s; x <= hoej + s * 1e-9; x += s) ud.push(Math.abs(x) < s * 1e-9 ? 0 : x);
  return ud;
}
export interface Felter { svg: string; hoejde: number; x0: number; x1: number; felter: { navn: string; top: number; hoejde: number; lav: number; hoej: number }[] }

export function tegnKurver(k: Kurve, v: TegnValg): Felter {
  const W = v.bredde, x0 = 52, x1 = W - 12;
  const [a, b] = v.omraade;
  const enh = (y: number) => a + (y / 100) * (b - a);
  /** Så mange decimaler, som aksens trin kræver: 2,5 giver én, 0,25 giver to. */
  const fmt = (n: number, trin: number) => {
    let dec = 0;
    while (dec < 4 && Math.abs(trin * 10 ** dec - Math.round(trin * 10 ** dec)) > 1e-6) dec++;
    return n.toLocaleString(v.loc, { maximumFractionDigits: dec });
  };
  const X = (t: number) => x0 + ((t - v.t0) / (v.t1 - v.t0 || 1)) * (x1 - x0);
  const inde = (t: number) => t >= v.t0 - 1e-9 && t <= v.t1 + 1e-9;
  const ud: string[] = [];
  const felter: Felter['felter'] = [];

  // Målingens akse passer til det, der er på skærmen, men aldrig så tæt på, at støj ligner store udsving
  let lo = Infinity, hi = -Infinity;
  const med = (ys: number[], ts: number[]) => ys.forEach((y, i) => { if (Number.isFinite(y) && inde(ts[i])) { lo = Math.min(lo, y); hi = Math.max(hi, y); } });
  med(k.maalt, k.t); med(k.sp, k.t);
  if (v.foer) med(v.foer.pv, v.foer.t);
  if (!Number.isFinite(lo)) { lo = 40; hi = 60; }
  const midt = (lo + hi) / 2, halv = Math.max(4, ((hi - lo) / 2) * 1.15);
  lo = midt - halv; hi = midt + halv;

  const sti = (ts: number[], ys: number[], Y: (y: number) => number, top: number, bund: number) => {
    let d = '', på = false;
    ts.forEach((t, i) => {
      if (!inde(t) || !Number.isFinite(ys[i])) { på = false; return; }
      d += `${på ? 'L' : 'M'}${X(t).toFixed(1)} ${Math.min(bund, Math.max(top, Y(ys[i]))).toFixed(1)}`;
      på = true;
    });
    return d;
  };
  const felt = (navn: string, titel: string, top: number, h: number, lav: number, hoej: number, trin: number[], vis: (n: number) => string) => {
    const Y = (y: number) => top + h - ((y - lav) / (hoej - lav)) * h;
    felter.push({ navn, top, hoejde: h, lav, hoej });
    for (const n of trin) ud.push(`<line class="ps-gitter" x1="${x0}" y1="${Y(n).toFixed(1)}" x2="${x1}" y2="${Y(n).toFixed(1)}"/><text class="ps-akse" x="${x0 - 7}" y="${(Y(n) + 4).toFixed(1)}" text-anchor="end">${vis(n)}</text>`);
    ud.push(`<text class="ps-titel" x="${x0}" y="${top - 9}">${titel}</text>`);
    return Y;
  };

  // Måling og sætpunkt
  const h1 = W < 520 ? 210 : 270;
  let y = 28;
  const enhTrin = inddel(enh(lo), enh(hi), 5);
  const tr = enhTrin.length > 1 ? enhTrin[1] - enhTrin[0] : 1;
  const tilPct = (e: number) => ((e - a) / (b - a)) * 100;
  const Y1 = felt('pv', `<tspan class="ps-n-pv">━ ${esc(v.tekst.pv)}</tspan>${k.sp.some(Number.isFinite) ? `<tspan class="ps-n-sp" dx="12">╍ ${esc(v.tekst.sp)}</tspan>` : ''}${v.foer ? `<tspan class="ps-n-foer" dx="12">━ ${esc(v.tekst.foer)}</tspan>` : ''}<tspan class="ps-n-enhed" dx="12">(${esc(v.enhed)})</tspan>`, y, h1, lo, hi, enhTrin.map(tilPct), (p) => fmt(enh(p), tr));
  for (const l of v.linjer ?? []) ud.push(`<line class="ps-hjaelp" x1="${x0}" y1="${Y1(l.y)}" x2="${x1}" y2="${Y1(l.y)}"/><text class="ps-maerke" x="${x1}" y="${Y1(l.y) - 5}" text-anchor="end">${esc(l.tekst)}</text>`);
  if (v.foer) ud.push(`<path class="ps-foer" d="${sti(v.foer.t, v.foer.pv, Y1, y, y + h1)}"/>`);
  ud.push(`<path class="ps-sp" d="${sti(k.t, k.sp, Y1, y, y + h1)}"/><path class="ps-pv" d="${sti(k.t, k.maalt, Y1, y, y + h1)}"/>`);
  for (const m of v.maerker ?? []) if (inde(m.t)) ud.push(`<path class="ps-hjaelp" d="M${x0} ${Y1(m.y)}H${X(m.t)}V${y + h1}"/><circle class="ps-punkt" cx="${X(m.t)}" cy="${Y1(m.y)}" r="4.5"/><text class="ps-maerke" x="${X(m.t) + 8}" y="${Y1(m.y) + 14}">${esc(m.tekst)}</text>`);
  y += h1 + 38;

  // Styresignalet
  const h2 = W < 520 ? 80 : 100;
  const Y2 = felt('u', `<tspan class="ps-n-u">━ ${esc(v.tekst.u)}</tspan><tspan class="ps-n-enhed" dx="12">(%)</tspan>`, y, h2, 0, 100, [0, 50, 100], (n) => String(n));
  if (v.foer) ud.push(`<path class="ps-foer" d="${sti(v.foer.t, v.foer.u, Y2, y, y + h2)}"/>`);
  ud.push(`<path class="ps-u" d="${sti(k.t, k.u, Y2, y, y + h2)}"/>`);
  y += h2;
  if (v.bidrag) {
    y += 38;
    const h3 = 110;
    let m = 5;
    for (const r of [k.P, k.I, k.D]) r.forEach((q, i) => { if (inde(k.t[i]) && Number.isFinite(q)) m = Math.max(m, Math.abs(q)); });
    m = Math.min(m * 1.1, 200);
    const trin = inddel(-m, m, 4);
    const Y3 = felt('pid', `<tspan class="ps-n-P">━ P</tspan><tspan class="ps-n-I" dx="12">━ I</tspan><tspan class="ps-n-D" dx="12">━ D</tspan><tspan class="ps-n-enhed" dx="12">${esc(v.tekst.pid)} (%)</tspan>`, y, h3, -m, m, trin, (n) => fmt(n, trin.length > 1 ? trin[1] - trin[0] : 1));
    for (const [n, r] of [['P', k.P], ['I', k.I], ['D', k.D]] as const) ud.push(`<path class="ps-${n}" d="${sti(k.t, r, Y3, y, y + h3)}"/>`);
    y += h3;
  }

  // Hændelser og tid
  const optaget = [-Infinity, -Infinity, -Infinity];
  for (const e of v.haendelser ?? []) if (inde(e.t)) {
    // Teksterne rykker en linje ned, hvis den forrige fylder der, og over på venstre side ved højre kant
    const b = e.tekst.length * 7 + 10, vend = X(e.t) + b > x1, fra = vend ? X(e.t) - b : X(e.t);
    const nr = Math.max(0, optaget.findIndex((q) => q <= fra));
    optaget[nr] = fra + b;
    ud.push(`<line class="ps-haendelse" x1="${X(e.t)}" y1="28" x2="${X(e.t)}" y2="${y}"/><text class="ps-maerke" x="${X(e.t) + (vend ? -5 : 5)}" y="${28 + 11 + nr * 15}"${vend ? ' text-anchor="end"' : ''}>${esc(e.tekst)}</text>`);
  }
  const tt = inddel(v.t0, v.t1, W < 520 ? 4 : 7);
  const trinT = tt.length > 1 ? tt[1] - tt[0] : 1;
  for (const t of tt) ud.push(`<text class="ps-akse" x="${X(t).toFixed(1)}" y="${y + 18}" text-anchor="middle">${fmt(t, trinT)}</text>`);
  ud.push(`<text class="ps-akse" x="${x1}" y="${y + 34}" text-anchor="end">s</text><line class="ps-markoer" data-markoer x1="-10" y1="28" x2="-10" y2="${y}"/>`);
  return { svg: ud.join(''), hoejde: y + 40, x0, x1, felter };
}

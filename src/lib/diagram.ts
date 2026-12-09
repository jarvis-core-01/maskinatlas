// Diagrammer til stoftabellerne, tegnet som SVG ved build.
//  - log p-h: samme tegning som Formelsamlingens stoftabel (mætningskurve og isotermer fra CoolProp).
//  - T-s: mætningskurve, isobarer og konstant dampkvalitet fra src/data/ts.json (scripts/ts-diagram.mjs).
//  - Mollier h,x for fugtig luft ved 1013,25 hPa, regnet med de samme formler som formelsamlingen bruger
//    (ve-x og ve-h): x = 0,622·φ·p_s/(p − φ·p_s) og h = 1,006·t + x·(2501 + 1,86·t).
import { fmtSprog, type TalSprog } from './tal.ts';

type Pkt = [number | null, number];
export interface LogPhData { dome: Pkt[]; isotherms: { T: number; pts: Pkt[]; sat?: [number, number, number] }[]; pcrit: number; pmin: number; pmax: number }

const f1 = (x: number) => x.toFixed(1);

export function logPh(d: LogPhData, navn: string, sprog: TalSprog = 'da'): string {
  const fmtDa = (x: number, sig = 4) => fmtSprog(sprog, x, sig);
  const W = 760, H = 470;
  const m = { l: 62, r: 18, t: 14, b: 42 };
  const dome = d.dome.filter((q): q is [number, number] => q[0] !== null);
  const ci = dome.reduce((bi, q, i) => (q[1] > dome[bi][1] ? i : bi), 0); // kritisk punkt = højeste tryk
  const hs = dome.map((q) => q[0]);
  const hmin0 = Math.min(...hs), hmax0 = Math.max(...hs), span = hmax0 - hmin0;
  const h0 = hmin0 - 0.08 * span, h1 = hmax0 + 0.55 * span;
  const lp0 = Math.log10(d.pmin), lp1 = Math.log10(d.pmax);
  const X = (h: number) => m.l + ((h - h0) / (h1 - h0)) * (W - m.l - m.r);
  const Y = (p: number) => m.t + (1 - (Math.log10(p) - lp0) / (lp1 - lp0)) * (H - m.t - m.b);
  const path = (pts: Pkt[]) => {
    let s = '', pen = false;
    for (const q of pts) {
      if (q[0] === null) { pen = false; continue; }
      s += `${pen ? 'L' : 'M'}${f1(X(q[0]))},${f1(Y(q[1]))}`;
      pen = true;
    }
    return s;
  };
  const yt: number[] = [];
  for (let e = Math.floor(lp0) - 5; e <= Math.ceil(lp1); e++) for (const k of [1, 2, 5]) { const p = k * 10 ** e; if (p >= d.pmin && p <= d.pmax) yt.push(p); }
  const raw = (h1 - h0) / 1e3 / 7, e10 = 10 ** Math.floor(Math.log10(raw));
  const xstep = [1, 2, 2.5, 5, 10].map((k) => k * e10).find((s) => s >= raw)! * 1e3;
  const xt: number[] = [];
  for (let h = Math.ceil(h0 / xstep) * xstep; h <= h1; h += xstep) xt.push(h);
  const isoLabels = d.isotherms.map((iso) => {
    const lbl = `${fmtDa(iso.T - 273.15, 3)} °C`;
    if (iso.sat) { // på det vandrette stykke i tofaseområdet
      const [hl, hv, ps] = iso.sat;
      if (ps < d.pmin || ps > d.pmax) return '';
      return `<text x="${f1(X((hl + hv) / 2))}" y="${f1(Y(ps) - 5)}" class="iso-l" text-anchor="middle">${lbl}</text>`;
    }
    const target = d.pcrit * 1.6; // superkritisk: ved et tryk lidt over det kritiske
    const inside = iso.pts.filter((q): q is [number, number] => q[0] !== null && q[0] >= h0 && q[0] <= h1 && q[1] >= d.pmin && q[1] <= d.pmax);
    if (!inside.length) return '';
    const q = inside.reduce((a, b) => (Math.abs(Math.log(b[1] / target)) < Math.abs(Math.log(a[1] / target)) ? b : a));
    return `<text x="${f1(X(q[0]) + 5)}" y="${f1(Y(q[1]) + 4)}" class="iso-l" text-anchor="start">${lbl}</text>`;
  }).join('');
  const id = 'clip-' + navn.replace(/\W/g, '');
  // Aksernes mål, så beregneren på siden kan sætte prikker og aflæse h og p (src/components/Stofberegner.astro)
  const akse = JSON.stringify({ type: 'ph', W, H, ...m, h0, h1, lp0, lp1 });
  return `<svg class="diagram" viewBox="0 0 ${W} ${H}" role="img" aria-label="${sprog === 'en' ? 'log p-h chart' : 'log p-h-diagram'} for ${navn}" data-akse='${akse}'>
  <defs><clipPath id="${id}"><rect x="${m.l}" y="${m.t}" width="${W - m.l - m.r}" height="${H - m.t - m.b}"/></clipPath></defs>
  <g class="akse">${yt.map((p) => `<line x1="${m.l}" x2="${W - m.r}" y1="${f1(Y(p))}" y2="${f1(Y(p))}" class="gitter"/><text x="${m.l - 6}" y="${f1(Y(p) + 4)}" text-anchor="end">${fmtDa(p / 1e5, 3)}</text>`).join('')}
    ${xt.map((h) => `<line y1="${m.t}" y2="${H - m.b}" x1="${f1(X(h))}" x2="${f1(X(h))}" class="gitter"/><text x="${f1(X(h))}" y="${H - m.b + 16}" text-anchor="middle">${fmtDa(h / 1e3, 4)}</text>`).join('')}
    <text x="4" y="11" class="enhed">p [bar]</text><text x="${W - m.r}" y="${H - 4}" class="enhed" text-anchor="end">h [kJ/kg]</text></g>
  <g clip-path="url(#${id})">
    ${d.isotherms.map((iso) => `<path d="${path(iso.pts)}" class="iso"/>`).join('')}
    <path d="${path(d.dome)}" class="kurve"/>
    <circle cx="${f1(X(dome[ci][0]))}" cy="${f1(Y(dome[ci][1]))}" r="3.5" class="kritisk"/>
    ${isoLabels}
    <g class="proces"></g><g class="punkter"></g>
  </g>
  <line class="sigte" x1="0" x2="0" y1="${m.t}" y2="${H - m.b}" visibility="hidden"/><line class="sigte" x1="${m.l}" x2="${W - m.r}" y1="0" y2="0" visibility="hidden"/>
</svg>`;
}

// ------------------------------------------------------------------ T-s
type Ts = [number, number]; // [s i kJ/(kg·K), t i °C]
export interface TsData {
  akse: { s0: number; s1: number; t0: number; t1: number };
  kritisk: Ts;
  kurve: Ts[];
  isobarer: { p: number; Ts?: number; pts: Ts[] }[];
  x: { x: number; pts: Ts[] }[];
}

// 1, 2, 2,5 eller 5 gange en tierpotens, mindst raa
const pentTrin = (raa: number) => {
  const e = 10 ** Math.floor(Math.log10(raa));
  return [1, 2, 2.5, 5, 10].map((k) => k * e).find((k) => k >= raa - 1e-12)!;
};
const delpunkter = (a: number, b: number, trin: number) => {
  const ud: number[] = [];
  for (let k = Math.ceil(a / trin - 1e-9); k * trin <= b + 1e-9; k++) ud.push(Number((k * trin).toFixed(6)));
  return ud;
};

export function tsDiagram(d: TsData, navn: string, sprog: TalSprog = 'da'): string {
  const fmtDa = (x: number, sig = 4) => fmtSprog(sprog, x, sig);
  const W = 760, H = 470;
  const m = { l: 52, r: 18, t: 14, b: 42 };
  const { s0, s1, t0, t1 } = d.akse;
  const X = (s: number) => m.l + ((s - s0) / (s1 - s0)) * (W - m.l - m.r);
  const Y = (t: number) => m.t + (1 - (t - t0) / (t1 - t0)) * (H - m.t - m.b);
  const linje = (pts: Ts[]) => pts.map(([s, t], i) => `${i ? 'L' : 'M'}${f1(X(s))},${f1(Y(t))}`).join('');
  const inde = ([s, t]: Ts) => s >= s0 && s <= s1 && t >= t0 && t <= t1;
  // Gitter: tal ved ca. 7 temperaturer og 10 værdier af s, ekstra linje midt imellem på temperaturaksen
  const tTrin = pentTrin((t1 - t0) / 7), sTrin = pentTrin((s1 - s0) / 10);
  const gitter: string[] = [];
  for (const t of delpunkter(t0, t1, tTrin / 2)) {
    gitter.push(`<line x1="${m.l}" x2="${W - m.r}" y1="${f1(Y(t))}" y2="${f1(Y(t))}" class="gitter"/>`);
    if (Math.abs(t / tTrin - Math.round(t / tTrin)) < 1e-9) gitter.push(`<text x="${m.l - 6}" y="${f1(Y(t) + 4)}" text-anchor="end">${fmtDa(t, 4)}</text>`);
  }
  for (const s of delpunkter(s0, s1, sTrin)) {
    gitter.push(`<line y1="${m.t}" y2="${H - m.b}" x1="${f1(X(s))}" x2="${f1(X(s))}" class="gitter"/><text x="${f1(X(s))}" y="${H - m.b + 16}" text-anchor="middle">${fmtDa(s, 4)}</text>`);
  }
  // Isobarernes navne: under det kritiske tryk midt på det vandrette stykke, ellers ved linjen højt oppe i diagrammet,
  // trappevis lavere for hvert højere tryk, så navnene ikke står oven i hinanden
  let k = 0;
  const pNavne = d.isobarer.map(({ p, Ts: ts, pts }) => {
    const tekst = `${fmtDa(p, 3)} bar`;
    if (ts !== undefined) {
      if (ts < t0 || ts > t1) return '';
      const vandret = pts.filter(([, t]) => Math.abs(t - ts) < 1e-6);
      const [sa, sb] = vandret.length ? [vandret[0][0], vandret[vandret.length - 1][0]] : [0, 0];
      // Tæt på det kritiske punkt er der ikke plads til navnet under kuplens top; så står det oppe ved linjen
      if (vandret.length && X(sb) - X(sa) > 6.5 * tekst.length && Y(ts) - Y(d.kritisk[1]) > 16) return `<text x="${f1(X((sa + sb) / 2))}" y="${f1(Y(ts) - 4)}" class="ts-l" text-anchor="middle">${tekst}</text>`;
    }
    const synlige = pts.filter(inde);
    if (!synlige.length) return '';
    const tNavn = t1 - (0.14 + 0.07 * k++) * (t1 - t0);
    const q = synlige.reduce((a, b) => (Math.abs(b[1] - tNavn) < Math.abs(a[1] - tNavn) ? b : a));
    return `<text x="${f1(X(q[0]) - 5)}" y="${f1(Y(q[1]))}" class="ts-l" text-anchor="end">${tekst}</text>`;
  }).join('');
  // Dampkvaliteten skrives mellem to isobarer i den nederste fjerdedel af kuplen: i båndet mellem den øverste linje og
  // navnet på den nederste (navnet står 4-13 px over sin linje), så den hverken ligger på et navn eller på en linje
  const tBund = Math.max(t0, d.kurve[0][1]);
  const maal = tBund + 0.25 * (d.kritisk[1] - tBund);
  const navneT = d.isobarer.map((i) => i.Ts).filter((t): t is number => t !== undefined && t >= t0).sort((a, b) => a - b);
  const baand = ([ned, op]: number[]) => Y(ned) - 14 - (Y(op) + 1); // fri højde i px
  const alle = navneT.slice(1).map((t, i) => [navneT[i], t]);
  const plads = alle.filter((p) => baand(p) >= 11);
  const kandidater = plads.length ? plads : alle.length ? [alle.reduce((a, b) => (baand(b) > baand(a) ? b : a))] : [];
  const [tNed, tOp] = kandidater.length ? kandidater.reduce((a, b) => (Math.abs((b[0] + b[1]) / 2 - maal) < Math.abs((a[0] + a[1]) / 2 - maal) ? b : a)) : [maal - 1, maal + 1];
  const yX = (Y(tOp) + 1 + Y(tNed) - 14) / 2 + 4; // grundlinjen for teksten, der er ca. 9 px høj
  const tX = t0 + (1 - (yX - 4 - m.t) / (H - m.t - m.b)) * (t1 - t0); // tekstens midte som temperatur
  const xNavne = d.x.map(({ x, pts }, i) => {
    const q = pts.reduce((a, b) => (Math.abs(b[1] - tX) < Math.abs(a[1] - tX) ? b : a));
    return `<text x="${f1(X(q[0]))}" y="${f1(yX)}" class="ts-l x-l" text-anchor="middle">${i ? '' : 'x = '}${fmtDa(x, 2)}</text>`;
  }).join('');
  const id = 'clip-ts-' + navn.replace(/\W/g, '');
  // Aksernes mål, så beregneren på siden kan sætte prikker og aflæse s og t (src/components/Stofberegner.astro)
  const akse = JSON.stringify({ type: 'Ts', W, H, ...m, s0, s1, t0, t1 });
  return `<svg class="diagram" viewBox="0 0 ${W} ${H}" role="img" aria-label="${sprog === 'en' ? 'T-s chart' : 'T-s-diagram'} for ${navn}" data-akse='${akse}'>
  <defs><clipPath id="${id}"><rect x="${m.l}" y="${m.t}" width="${W - m.l - m.r}" height="${H - m.t - m.b}"/></clipPath></defs>
  <g class="akse">${gitter.join('')}
    <text x="4" y="11" class="enhed">t [°C]</text><text x="${W - m.r}" y="${H - 4}" class="enhed" text-anchor="end">s [kJ/(kg·K)]</text></g>
  <g clip-path="url(#${id})">
    ${d.x.map(({ pts }) => `<path d="${linje(pts)}" class="xlinje"/>`).join('')}
    ${d.isobarer.map(({ pts }) => `<path d="${linje(pts)}" class="iso"/>`).join('')}
    <path d="${linje(d.kurve)}" class="kurve"/>
    <circle cx="${f1(X(d.kritisk[0]))}" cy="${f1(Y(d.kritisk[1]))}" r="3.5" class="kritisk"/>
    ${xNavne}${pNavne}
    <g class="proces"></g><g class="punkter"></g>
  </g>
  <line class="sigte" x1="0" x2="0" y1="${m.t}" y2="${H - m.b}" visibility="hidden"/><line class="sigte" x1="${m.l}" x2="${W - m.r}" y1="0" y2="0" visibility="hidden"/>
</svg>`;
}

// ------------------------------------------------------------------ fugtig luft
export const P_ATM = 101325; // Pa
/** Mætningstryk [Pa] ved t [°C] ud fra tabellen med hele grader (lineær interpolation i ln p). */
export function psatFra(tabel: [number, number][]) {
  const m = new Map(tabel);
  return (t: number) => {
    const a = Math.floor(t), b = a + 1, pa = m.get(a), pb = m.get(b);
    if (pa === undefined) throw new Error(`Intet mætningstryk ved ${a} °C`);
    if (t === a || pb === undefined) return pa;
    return Math.exp(Math.log(pa) + (t - a) * (Math.log(pb) - Math.log(pa)));
  };
}
export const xAf = (phi: number, ps: number, p = P_ATM) => (0.622 * phi * ps) / (p - phi * ps); // kg/kg
export const hAf = (t: number, x: number) => 1.006 * t + x * (2501 + 1.86 * t); // kJ/kg tør luft

export function mollier(psat: (t: number) => number, sprog: TalSprog = 'da'): string {
  const en = sprog === 'en';
  const W = 760, H = 560;
  const m = { l: 52, r: 44, t: 34, b: 44 };
  const tmin = -20, tmax = 50, xmax = 0.03;
  // Mollier-koordinater: x vandret, lodret y = h − 2501·x, så 0 °C-isotermen er vandret og isenthalperne skrå.
  const yOf = (t: number, x: number) => hAf(t, x) - 2501 * x;
  const ymin = yOf(tmin, 0) - 1, ymax = yOf(tmax, xmax) + 1;
  const X = (x: number) => m.l + (x / xmax) * (W - m.l - m.r);
  const Y = (y: number) => m.t + ((ymax - y) / (ymax - ymin)) * (H - m.t - m.b);
  const linje = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f1(X(x))},${f1(Y(y))}`).join('');
  const ts: number[] = [];
  for (let t = tmin; t <= tmax; t += 0.5) ts.push(t);
  const xs = (t: number) => xAf(1, psat(t));
  const kurve = (phi: number) => ts.map((t) => [xAf(phi, psat(t)), yOf(t, xAf(phi, psat(t)))] as [number, number]).filter(([x]) => x <= xmax * 1.02);
  const maet = kurve(1);
  // Det umættede område (venstre for/over mætningskurven) bruges som klip, så linjerne stopper ved φ = 100 %.
  const tKant = ts.find((t) => xs(t) > xmax) ?? tmax;
  const umaettet = `M${f1(X(0))},${f1(Y(ymin))}L${f1(X(0))},${f1(Y(ymax))}L${f1(X(xmax))},${f1(Y(ymax))}L${f1(X(xmax))},${f1(Y(yOf(tKant, xmax)))}` +
    [...maet].reverse().map(([x, y]) => `L${f1(X(Math.min(x, xmax)))},${f1(Y(y))}`).join('') + `L${f1(X(xs(tmin)))},${f1(Y(ymin))}Z`;
  const iso: string[] = [], isoTxt: string[] = [];
  for (let t = tmin; t <= tmax; t += 5) {
    const x2 = Math.min(xs(t), xmax);
    iso.push(`<path d="${linje([[0, yOf(t, 0)], [x2, yOf(t, x2)]])}" class="${t === 0 ? 'iso kraftig' : 'iso'}"/>`);
    isoTxt.push(`<text x="${m.l - 6}" y="${f1(Y(yOf(t, 0)) + 4)}" text-anchor="end">${t}</text>`);
  }
  const phiL: string[] = [], phiTxt: string[] = [];
  for (let k = 1; k <= 9; k++) {
    const phi = k / 10, pts = kurve(phi);
    phiL.push(`<path d="${linje(pts)}" class="phi"/>`);
    const tl = 22 + k * 1.6; // etiket et stykke oppe ad kurven
    const xl = xAf(phi, psat(tl));
    if (xl < xmax * 0.97) phiTxt.push(`<text x="${f1(X(xl) + 3)}" y="${f1(Y(yOf(tl, xl)) - 3)}" class="phi-l">${k * 10} %</text>`);
  }
  const hL: string[] = [], hTxt: string[] = [], hTop: string[] = [];
  for (let h = -20; h <= 130; h += 10) {
    // isenthalp: y = h − 2501·x
    hL.push(`<path d="${linje([[0, h], [xmax, h - 2501 * xmax]])}" class="hlinje"/>`);
    const xTop = (h - ymax) / 2501; // hvor linjen rammer toppen
    if (h >= 0 && h <= ymax - 3) hTxt.push(`<text x="${f1(X(0) + 3)}" y="${f1(Y(h) - 3)}" class="h-l">${h}</text>`);
    else if (xTop > 0 && xTop < xmax * 0.97) hTop.push(`<text x="${f1(X(xTop))}" y="${m.t - 6}" class="h-l" text-anchor="middle">${h}</text>`);
  }
  const xt: string[] = [];
  for (let g = 0; g <= 30; g += 2) xt.push(`<line x1="${f1(X(g / 1000))}" x2="${f1(X(g / 1000))}" y1="${m.t}" y2="${H - m.b}" class="gitter"/><text x="${f1(X(g / 1000))}" y="${H - m.b + 16}" text-anchor="middle">${g}</text>`);
  return `<svg class="diagram" viewBox="0 0 ${W} ${H}" role="img" aria-label="${en ? 'Mollier h,x chart for moist air at 1013.25 hPa' : 'Mollier h,x-diagram for fugtig luft ved 1013,25 hPa'}">
  <defs><clipPath id="mollier-umaettet"><path d="${umaettet}"/></clipPath><clipPath id="mollier-ramme"><rect x="${m.l}" y="${m.t}" width="${W - m.l - m.r}" height="${H - m.t - m.b}"/></clipPath></defs>
  <g class="akse">${xt.join('')}${isoTxt.join('')}
    <text x="4" y="${m.t - 6}" class="enhed">t [°C]</text><text x="${W - m.r}" y="${H - 4}" class="enhed" text-anchor="end">${en ? 'x [g/kg dry air]' : 'x [g/kg tør luft]'}</text>
    ${hTop.join('')}<text x="${W - 4}" y="${m.t - 6}" class="h-l" text-anchor="end">h [kJ/kg]</text></g>
  <g clip-path="url(#mollier-ramme)">
    <g clip-path="url(#mollier-umaettet)">${hL.join('')}${iso.join('')}${phiL.join('')}</g>
    <path d="${linje(maet)}" class="kurve"/>
    ${phiTxt.join('')}
    <text x="${f1(X(xs(24)) + 4)}" y="${f1(Y(yOf(24, xs(24))) + 12)}" class="phi-l">φ = 100 %</text>
    ${hTxt.join('')}
  </g>
</svg>`;
}

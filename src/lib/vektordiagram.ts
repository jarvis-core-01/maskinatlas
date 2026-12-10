// Vektordiagram for 3-faset belastning: spændingstrekanten med strømmene tegnet i hjørnerne, som det gøres på
// maskinmesteruddannelsen. Her er kun beregningen og SVG-teksten; siden er src/views/Vektordiagram.astro.
//
// Retning: + er mod uret. U10 peger op, U20 30° under vandret mod højre og U30 30° under vandret mod venstre.
// Spændingen U_xy = V_x − V_y peger fra hjørne y mod hjørne x. Strømmen I_xy (fra Lx gennem belastningen til Ly) ligger
// φ efter U_xy, når belastningen er induktiv, og φ før, når den er kapacitiv. Den tegnes i hjørne x, og −I_xy i hjørne y.
// En belastning mellem fase og N giver I_x0 i hjørne x og −I_x0 i midten. Summen i et hjørne er linjestrømmen, og
// summen i midten er nulstrømmen I_N.

export type Kobling = 'L1N' | 'L2N' | 'L3N' | 'L12' | 'L23' | 'L31' | '3f';

export interface Belastning {
  kobling: Kobling;
  /** Strømmen i lederen [A]: fasestrømmen for L–N og L–L, linjestrømmen for en 3-faset belastning */
  I: number;
  cos: number;
  kap: boolean;
  /** Kun for 3-faset: hvordan belastningen selv er koblet. Ændrer ikke diagrammet, kun Z pr. fase. */
  indre: 'Y' | 'D';
}

export type Vek = [number, number];
type Fase = 1 | 2 | 3;
/** 0 er midten (N), 1–3 er hjørnerne L1–L3. */
type Punkt = 0 | Fase;
const FASER: Fase[] = [1, 2, 3];
const PUNKTER: Punkt[] = [0, 1, 2, 3];

const D = Math.PI / 180;
/** Fasespændingernes vinkel [°]. */
export const FASE_VINKEL: Record<Fase, number> = { 1: 90, 2: -30, 3: 210 };
/** Linjespændingernes vinkel [°]: U12 ligger 30° før U10. */
export const LINJE_VINKEL = { '12': 120, '23': 0, '31': 240 } as const;

export const pol = (m: number, a: number): Vek => [m * Math.cos(a * D), m * Math.sin(a * D)];
const plus = (a: Vek, b: Vek): Vek => [a[0] + b[0], a[1] + b[1]];
export const laengde = (a: Vek) => Math.hypot(a[0], a[1]);
export const vinkel = (a: Vek) => Math.atan2(a[1], a[0]) / D;
/** Vinklen lagt i (−180°, 180°]. */
export const normer = (a: number) => {
  const v = ((a % 360) + 360) % 360;
  return v > 180 ? v - 360 : v;
};
/** φ i grader med fortegn: + induktiv (strømmen efter spændingen), − kapacitiv. */
export const phiAf = (b: Belastning) => (Math.acos(b.cos) / D) * (b.kap ? -1 : 1);

export interface Bidrag {
  v: Vek;
  /** Belastningens nummer i listen (0 = I) */
  nr: number;
  /** Indeks på strømmen: 12, 10, M (motor) eller C (kondensator) */
  navn: string;
  minus: boolean;
  kap: boolean;
}
export interface BelastningsResultat {
  P: number;
  Q: number;
  /** Impedansen, for en 3-faset belastning pr. fase */
  Z: number;
  R: number;
  X: number;
  /** Induktans [H], når belastningen er induktiv */
  L?: number;
  /** Kapacitet [F], når belastningen er kapacitiv */
  C?: number;
}
export interface Resultat {
  bidrag: Record<Punkt, Bidrag[]>;
  /** Linjestrømmene (1–3) og nulstrømmen (0) */
  sum: Record<Punkt, Vek>;
  /** Linjestrømmens φ mod fasespændingen, + induktiv; null uden strøm */
  phi: Record<Fase, number | null>;
  belastninger: BelastningsResultat[];
  P: number;
  Q: number;
  S: number;
}

export function beregn(liste: Belastning[], UL: number, f: number): Resultat {
  const Uf = UL / Math.sqrt(3);
  const bidrag: Record<Punkt, Bidrag[]> = { 0: [], 1: [], 2: [], 3: [] };
  const belastninger: BelastningsResultat[] = [];
  let P = 0;
  let Q = 0;
  liste.forEach((b, nr) => {
    const phi = phiAf(b);
    const kap = b.kap && b.cos < 1;
    // S og impedansen: spændingen over og strømmen gennem én fase af belastningen
    let S: number, Uz: number, Iz: number;
    if (b.kobling === '3f') {
      S = Math.sqrt(3) * UL * b.I;
      [Uz, Iz] = b.indre === 'Y' ? [Uf, b.I] : [UL, b.I / Math.sqrt(3)];
    } else if (b.kobling.endsWith('N')) {
      [S, Uz, Iz] = [Uf * b.I, Uf, b.I];
    } else {
      [S, Uz, Iz] = [UL * b.I, UL, b.I];
    }
    const p = S * b.cos;
    const q = S * Math.sin(phi * D);
    P += p;
    Q += q;
    const Z = Uz / Iz;
    const X = Z * Math.abs(Math.sin(phi * D));
    const r: BelastningsResultat = { P: p, Q: q, Z, R: Z * b.cos, X };
    if (X > 1e-9 * Z) {
      if (phi > 0) r.L = X / (2 * Math.PI * f);
      else r.C = 1 / (2 * Math.PI * f * X);
    }
    belastninger.push(r);

    if (b.kobling === '3f') {
      const navn = kap && b.cos === 0 ? 'C' : 'M';
      for (const x of FASER) bidrag[x].push({ v: pol(b.I, FASE_VINKEL[x] - phi), nr, navn, minus: false, kap });
    } else if (b.kobling.endsWith('N')) {
      const x = Number(b.kobling[1]) as Fase;
      const v = pol(b.I, FASE_VINKEL[x] - phi);
      bidrag[x].push({ v, nr, navn: `${x}0`, minus: false, kap });
      bidrag[0].push({ v: [-v[0], -v[1]], nr, navn: `${x}0`, minus: true, kap });
    } else {
      const xy = b.kobling.slice(1) as keyof typeof LINJE_VINKEL;
      const v = pol(b.I, LINJE_VINKEL[xy] - phi);
      bidrag[Number(xy[0]) as Fase].push({ v, nr, navn: xy, minus: false, kap });
      bidrag[Number(xy[1]) as Fase].push({ v: [-v[0], -v[1]], nr, navn: xy, minus: true, kap });
    }
  });
  const sum = {} as Record<Punkt, Vek>;
  for (const x of PUNKTER) sum[x] = bidrag[x].reduce<Vek>((s, b) => plus(s, b.v), [0, 0]);
  const phi = {} as Record<Fase, number | null>;
  for (const x of FASER) phi[x] = laengde(sum[x]) > 1e-9 ? normer(FASE_VINKEL[x] - vinkel(sum[x])) : null;
  return { bidrag, sum, phi, belastninger, P, Q, S: Math.hypot(P, Q) };
}

// ---------- Tegningen ----------

const ROMERTAL = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI'];
export const romertal = (nr: number) => ROMERTAL[nr] ?? String(nr + 1);

/** Tegningens mål i SVG-enheder (viewBox 0 0 680 450). */
const CX = 340, CY = 235, R = 100, STROEM = 100;
export const VIEWBOX = '0 0 680 450';

/** Pilespidser til hver farve; sæt dem i <defs>. Farverne står i site.css (.vd-…). */
export const PILE = (['u', 'i', 'c', 'l', 'n'] as const)
  .map((k) => `<marker id="vd-p${k}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="${k === 'l' || k === 'n' ? 11 : 9}" markerHeight="${k === 'l' || k === 'n' ? 11 : 9}" markerUnits="userSpaceOnUse" orient="auto"><path class="vd-pil vd-pil-${k}" d="M1.5 1.5L8.5 5L1.5 8.5"/></marker>`)
  .join('');

const HJOERNE: Record<Fase, Vek> = {
  1: [CX + R * Math.cos(90 * D), CY - R * Math.sin(90 * D)],
  2: [CX + R * Math.cos(-30 * D), CY - R * Math.sin(-30 * D)],
  3: [CX + R * Math.cos(210 * D), CY - R * Math.sin(210 * D)],
};
const t1 = (n: number) => n.toFixed(1);
/** Et punkt på skærmen ud fra et punkt og en vektor (y vender nedad på skærmen). */
const flyt = (p: Vek, v: Vek, k = 1): Vek => [p[0] + v[0] * k, p[1] - v[1] * k];
const retning = (p: Vek, a: number, l: number): Vek => flyt(p, pol(l, a));

function linje(p: Vek, q: Vek, klasse: string, pil?: string): string {
  return `<line x1="${t1(p[0])}" y1="${t1(p[1])}" x2="${t1(q[0])}" y2="${t1(q[1])}" class="${klasse}"${pil ? ` marker-end="url(#vd-p${pil})"` : ''}/>`;
}
/** Tekst ved et punkt; forankres efter retningen væk fra det, den hører til. */
function tekst(p: Vek, a: number, indhold: string, klasse: string): string {
  const c = Math.cos(a * D);
  const anker = c > 0.35 ? 'start' : c < -0.35 ? 'end' : 'middle';
  return `<text x="${t1(p[0])}" y="${t1(p[1])}" text-anchor="${anker}" dominant-baseline="central" class="${klasse}">${indhold}</text>`;
}
/** Et bogstav med sænket indeks, fx I₁₂. Firefox kender ikke baseline-shift, så indekset flyttes med dy. */
export const indeks = (navn: string, sub: string, efter = '') =>
  `${navn}<tspan dy="0.3em" class="vd-sub">${sub}</tspan>${efter ? `<tspan dy="-0.3em">${efter}</tspan>` : ''}`;

/** Navnet på en strøm, fx −I₁₂. Samme indeks på flere belastninger (fx to mellem L2 og L3) får belastningens romertal bag på. */
function stroemNavn(r: Resultat) {
  const antal = new Map<string, Set<number>>();
  for (const x of PUNKTER) for (const b of r.bidrag[x]) antal.set(b.navn, (antal.get(b.navn) ?? new Set()).add(b.nr));
  return (b: Bidrag) => (b.minus ? '−' : '') + indeks('I', b.navn, antal.get(b.navn)!.size > 1 ? ` (${romertal(b.nr)})` : '');
}

export function tegn(r: Resultat, tekster: { drejer: string }): string {
  // Strømmene skaleres, så den længste (også undervejs i en sum) bliver STROEM enheder lang
  const laengder: number[] = [];
  for (const x of PUNKTER) {
    let s: Vek = [0, 0];
    for (const b of r.bidrag[x]) {
      s = plus(s, b.v);
      laengder.push(laengde(b.v), laengde(s));
    }
  }
  const maks = Math.max(0, ...laengder);
  const k = maks > 0 ? STROEM / maks : 1;
  const navn = stroemNavn(r);

  let g = '';
  // Hjælpelinjer: forlængelsen af fasespændingen og af trekantens sider gennem hvert hjørne
  for (const x of FASER) {
    const p = HJOERNE[x];
    g += linje(p, retning(p, FASE_VINKEL[x], 112), 'vd-hj vd-hj-fase');
    for (const y of FASER.filter((y) => y !== x)) {
      const d: Vek = [HJOERNE[x][0] - HJOERNE[y][0], HJOERNE[x][1] - HJOERNE[y][1]];
      const l = Math.hypot(d[0], d[1]);
      g += linje(p, [p[0] + (d[0] / l) * 95, p[1] + (d[1] / l) * 95], 'vd-hj');
    }
  }
  // Spændingerne
  for (const [fra, til, n] of [[2, 1, '12'], [3, 2, '23'], [1, 3, '31']] as [Fase, Fase, string][]) {
    g += linje(HJOERNE[fra], HJOERNE[til], 'vd-u', 'u');
    const m: Vek = [(HJOERNE[fra][0] + HJOERNE[til][0]) / 2, (HJOERNE[fra][1] + HJOERNE[til][1]) / 2];
    const a = Math.atan2(CY - m[1], m[0] - CX) / D;
    g += tekst(retning(m, a, 16), a, indeks('U', n), 'vd-t-u');
  }
  for (const x of FASER) {
    g += linje([CX, CY], HJOERNE[x], 'vd-u', 'u');
    const a = FASE_VINKEL[x];
    g += tekst(retning(retning([CX, CY], a, R * 0.5), a - 90, 11), a - 90, indeks('U', `${x}0`), 'vd-t-u');
  }
  g += `<circle cx="${CX}" cy="${CY}" r="2.5" class="vd-midte"/>`;
  for (const [x, dx, dy, anker] of [[1, -14, 4, 'end'], [2, 12, -12, 'start'], [3, -12, -12, 'end']] as [Fase, number, number, string][]) {
    g += `<text x="${t1(HJOERNE[x][0] + dx)}" y="${t1(HJOERNE[x][1] + dy)}" text-anchor="${anker}" dominant-baseline="central" class="vd-t-hj">L${x}</text>`;
  }
  // Strømmene i hvert hjørne og i midten
  for (const x of PUNKTER) {
    const p: Vek = x === 0 ? [CX, CY] : HJOERNE[x];
    const liste = r.bidrag[x];
    if (!liste.length) continue;
    if (liste.length > 1) {
      // Konstruktionen: hver strøm sat i spidsen af summen af de foregående
      let s: Vek = [0, 0];
      liste.forEach((b, j) => {
        const n = plus(s, b.v);
        if (j > 0) g += linje(flyt(p, s, k), flyt(p, n, k), 'vd-k');
        s = n;
      });
    }
    for (const b of liste) {
      const spids = flyt(p, b.v, k);
      const farve = b.kap ? 'c' : 'i';
      g += `<g data-nr="${b.nr}">` + linje(p, spids, 'vd-traef') + linje(p, spids, `vd-${farve}`, farve);
      if (liste.length > 1) {
        const a = vinkel(b.v);
        g += tekst(retning(spids, a, 11), a, navn(b), `vd-t-${farve}`);
      }
      g += '</g>';
    }
    const sum = r.sum[x];
    if (laengde(sum) <= maks * 1e-3) continue;
    const spids = flyt(p, sum, k);
    const a = vinkel(sum);
    const farve = x === 0 ? 'n' : 'l';
    g += linje(p, spids, `vd-${farve}`, farve);
    const sumNavn = x === 0 ? indeks('I', 'N') : indeks('I', `L${x}`);
    const etiket = liste.length > 1 ? sumNavn : `${x === 0 ? indeks('I', 'N', ' = ') : indeks('I', `L${x}`, ' = ')}${navn(liste[0])}`;
    g += tekst(retning(spids, a, 12), a, etiket, `vd-t-${farve} vd-t-sum`);
    // φ for linjestrømmen, målt fra forlængelsen af fasespændingen
    if (x === 0) continue;
    const fl = r.phi[x]!;
    if (Math.abs(fl) < 3) continue;
    const b0 = retning(p, FASE_VINKEL[x], 30);
    const b1 = retning(p, a, 30);
    g += `<path d="M${t1(b0[0])} ${t1(b0[1])} A30 30 0 0 ${fl > 0 ? 1 : 0} ${t1(b1[0])} ${t1(b1[1])}" class="vd-bue"/>`;
    if (Math.abs(fl) >= 14) {
      const mid = FASE_VINKEL[x] - fl / 2;
      g += tekst(retning(p, mid, 44), mid, indeks('φ', `L${x}`), 'vd-t-m');
    }
  }
  g += `<text x="640" y="30" text-anchor="end" class="vd-t-m">${tekster.drejer}</text>`;
  return g;
}

// ---------- Kredsløbet ----------
// Skinnerne L1, L2, L3 og N med belastningerne hængende under, som på en tavle. Tegningen viser kun rækkerne;
// strømmene er regnet i beregn(). Hver belastning ligger i <g data-nr>, ligesom dens strømme i vektordiagrammet.

/** En belastning i kredsløbet; nr er rækkens nummer (0 = I), samme nr som i Bidrag. */
export interface Last {
  kobling: Kobling;
  cos: number;
  kap: boolean;
  indre: 'Y' | 'D';
  nr: number;
}

const SKINNE_Y: Record<Punkt, number> = { 1: 40, 2: 76, 3: 112, 0: 148 };
const SKINNE_X = 34;
/** Første belastnings x og afstanden mellem belastningerne */
const GREN_X = 230, GREN_DX = 100;
/** Strømpilen på tilledningen (fra og til) og toppen af komponenten og dens højde */
const PIL_Y = 158, PIL_Y2 = 178, KOMP_Y = 188, KOMP_H = 40;
const KREDS_H = 275;

const prik = (x: number, y: number) => `<circle cx="${t1(x)}" cy="${y}" r="3" class="vd-prik"/>`;
const ledning = (punkter: Vek[]) => `<polyline points="${punkter.map((q) => `${t1(q[0])},${t1(q[1])}`).join(' ')}" class="vd-ledning"/>`;

/** Symbolet for en 1-faset belastning mellem y og y + KOMP_H: kondensator, spole eller impedans (kasse). */
function symbol(x: number, l: Last): string {
  const y = KOMP_Y;
  if (l.kap && l.cos === 0) {
    return ledning([[x, y], [x, y + 17]]) + ledning([[x, y + 23], [x, y + KOMP_H]]) +
      `<line x1="${x - 11}" y1="${y + 17}" x2="${x + 11}" y2="${y + 17}" class="vd-plade"/><line x1="${x - 11}" y1="${y + 23}" x2="${x + 11}" y2="${y + 23}" class="vd-plade"/>`;
  }
  if (!l.kap && l.cos === 0) {
    return `<path d="M${x} ${y} a5 5 0 0 1 0 10 a5 5 0 0 1 0 10 a5 5 0 0 1 0 10 a5 5 0 0 1 0 10" class="vd-ledning"/>`;
  }
  return `<rect x="${x - 9}" y="${y}" width="18" height="${KOMP_H}" class="vd-komp"/>`;
}

/** Tegner kredsløbet. tal formaterer strømmene på sidens sprog. */
export function tegnKredsloeb(laster: Last[], r: Resultat, tal: (n: number) => string): { svg: string; viewBox: string } {
  const bredde = Math.max(680, GREN_X + laster.length * GREN_DX);
  const navn = stroemNavn(r);
  let g = '';
  for (const x of [1, 2, 3, 0] as Punkt[]) {
    const y = SKINNE_Y[x];
    const farve = x === 0 ? 'n' : 'l';
    const sub = x === 0 ? 'N' : `L${x}`;
    g += `<line x1="${SKINNE_X}" y1="${y}" x2="${bredde - 12}" y2="${y}" class="vd-skinne"/>`;
    g += `<text x="${SKINNE_X - 8}" y="${y}" text-anchor="end" dominant-baseline="central" class="vd-t-hj">${x === 0 ? 'N' : `L${x}`}</text>`;
    g += linje([SKINNE_X + 6, y], [SKINNE_X + 34, y], `vd-${farve}`, farve);
    g += `<text x="${SKINNE_X + 6}" y="${y - 9}" class="vd-t-${farve}">${indeks('I', sub, ` = ${tal(laengde(r.sum[x]))} A`)}</text>`;
  }
  laster.forEach((l, i) => {
    const x = GREN_X + i * GREN_DX;
    const bidrag = PUNKTER.flatMap((p) => r.bidrag[p]).find((b) => b.nr === l.nr && !b.minus);
    if (!bidrag) return;
    const farve = bidrag.kap ? 'c' : 'i';
    const pil = (xp: number) => linje([xp, PIL_Y], [xp, PIL_Y2], `vd-${farve}`, farve);
    let gren = '';
    let under = romertal(l.nr);
    if (l.kobling === '3f') {
      // Tre tilledninger til et symbol: M for en motor, C for et kondensatorbatteri
      const cy = KOMP_Y + 24, rad = 24;
      ([1, 2, 3] as Fase[]).forEach((f, j) => {
        const xf = x + (j - 1) * 18;
        gren += prik(xf, SKINNE_Y[f]) + ledning([[xf, SKINNE_Y[f]], [xf, cy - Math.sqrt(rad * rad - (xf - x) ** 2)]]) + pil(xf);
      });
      gren += `<circle cx="${x}" cy="${cy}" r="${rad}" class="vd-komp"/>`;
      gren += `<text x="${x}" y="${cy - 5}" text-anchor="middle" dominant-baseline="central" class="vd-t-hj">${bidrag.navn === 'C' ? 'C' : 'M'}</text>`;
      gren += `<text x="${x}" y="${cy + 10}" text-anchor="middle" dominant-baseline="central" class="vd-t-m">3~</text>`;
      gren += `<text x="${x - 24}" y="${(PIL_Y + PIL_Y2) / 2}" text-anchor="end" dominant-baseline="central" class="vd-t-${farve}">${navn(bidrag)}</text>`;
      under += ` · ${l.indre === 'Y' ? 'Y' : 'Δ'}`;
    } else {
      // Fra skinnen ned gennem komponenten og tilbage op til den anden skinne (N eller en fase)
      const fra = Number(l.kobling[1]) as Fase;
      const til: Punkt = l.kobling.endsWith('N') ? 0 : (Number(l.kobling[2]) as Fase);
      const bund = KOMP_Y + KOMP_H;
      gren += prik(x, SKINNE_Y[fra]) + ledning([[x, SKINNE_Y[fra]], [x, KOMP_Y]]) + pil(x) + symbol(x, l);
      gren += ledning([[x, bund], [x, bund + 12], [x + 30, bund + 12], [x + 30, SKINNE_Y[til]]]) + prik(x + 30, SKINNE_Y[til]);
      gren += `<text x="${x - 6}" y="${(PIL_Y + PIL_Y2) / 2}" text-anchor="end" dominant-baseline="central" class="vd-t-${farve}">${navn(bidrag)}</text>`;
    }
    const traef = `<rect x="${x - 42}" y="${SKINNE_Y[1] - 6}" width="${l.kobling === '3f' ? 84 : 90}" height="${KREDS_H - SKINNE_Y[1]}" class="vd-traef"/>`;
    g += `<g data-nr="${l.nr}" class="vd-gren">${traef}${gren}<text x="${x + (l.kobling === '3f' ? 0 : 15)}" y="${KREDS_H - 12}" text-anchor="middle" class="vd-t-m">${under}</text></g>`;
  });
  return { svg: g, viewBox: `0 0 ${bredde} ${KREDS_H}` };
}

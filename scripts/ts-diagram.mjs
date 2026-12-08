// Regner data til T-s-diagrammerne med CoolProp (samme filer som beregneren i browseren, public/coolprop/)
// og skriver src/data/ts.json. Kør igen, hvis CoolProp eller listen herunder skiftes:  npm run ts-diagram
//
// For hvert stof: aksernes område, mætningskurven, det kritiske punkt, isobarer og linjer med konstant dampkvalitet x.
// Enheder: s i kJ/(kg·K), t i °C, p i bar. Samme referencetilstand som beregneren (src/lib/stofberegner.ts):
// IAPWS for vand (u = 0 og s = 0 for mættet væske i trippelpunktet), IIR for kølemidlerne (s = 1 kJ/(kg·K) for
// mættet væske ved 0 °C).
import { writeFile } from 'node:fs/promises';

const COOLPROP = new URL('../public/coolprop/8.1.0/coolprop.js', import.meta.url);
const CP = await (await import(COOLPROP.href)).default();
const par = (navn) => CP.input_pairs[navn];

// Temperaturområde (°C) og isobarer (bar). For kølemidlerne fra -70 °C (R744: trippelpunktet), så fordampning ned
// til ca. -60 °C kommer med, og op til trykgastemperaturen i et kølekredsløb (for R744 også transkritisk).
// Toppen må ikke ligge over tilstandsligningens Tmax (R1234yf: 136,9 °C), for CoolProp regner videre uden at sige til.
// s-aksen for vand er fast, ellers regnes den.
const STOFFER = {
  Water: { t: [0, 650], s: [0, 10], p: [0.01, 0.1, 1, 5, 10, 20, 50, 100, 200, 300] },
  R717: { t: [-70, 200], p: [0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200] },
  R744: { t: [-60, 150], p: [7, 10, 20, 30, 40, 50, 60, 80, 100, 120, 150] },
  R134a: { t: [-70, 150], p: [0.2, 0.5, 1, 2, 5, 10, 20, 50] },
  R290: { t: [-70, 150], p: [0.5, 1, 2, 5, 10, 20, 50] },
  R1234yf: { t: [-70, 130], p: [0.2, 0.5, 1, 2, 5, 10, 20, 50] },
  R32: { t: [-70, 150], p: [0.5, 1, 2, 5, 10, 20, 50, 100] },
  R600a: { t: [-70, 200], p: [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50] },
};
const KVALITETER = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];
const rund = (v, d) => Number(v.toFixed(d));
const pent = (raa) => { // 1, 2, 2,5 eller 5 gange en tierpotens
  const e = 10 ** Math.floor(Math.log10(raa));
  return [1, 2, 2.5, 5, 10].map((k) => k * e).find((k) => k >= raa);
};

function regn(id, { t: [t0, t1], s: sFast, p: ISOBARER }) {
  const st = CP.factory('HEOS', id);
  let ds = 0;
  if (id !== 'Water') {
    st.update(par('QT_INPUTS'), 0, 273.15);
    ds = 1e3 - st.smass();
  }
  const pkt = () => [rund((st.smass() + ds) / 1e3, 4), rund(st.T() - 273.15, 3)];
  const ved = (navn, a, b) => {
    st.update(par(navn), a, b);
    return pkt();
  };
  const Tc = st.T_critical(), pc = st.p_critical();
  if (t1 + 273.15 > st.Tmax()) throw new Error(`${id}: ${t1} °C er over tilstandsligningens Tmax ${(st.Tmax() - 273.15).toFixed(1)} °C`);
  const Tlo = Math.max(st.Ttriple(), st.Tmin(), t0 + 273.15 - 2); // lidt under aksen, så kurverne når kanten
  const TMAX = t1 + 273.15;

  // Mætningskurven fra bunden til lige under det kritiske punkt, tættere ved det kritiske punkt
  const N = 90;
  const Tmaet = Array.from({ length: N + 1 }, (_, i) => Tlo + (Tc - 0.02 - Tlo) * (1 - (1 - i / N) ** 1.7));
  const vaeske = Tmaet.map((T) => ved('QT_INPUTS', 0, T));
  const damp = Tmaet.map((T) => ved('QT_INPUTS', 1, T));
  st.update(par('DmassT_INPUTS'), st.rhomass_critical(), Tc);
  const kritisk = pkt();
  const kurve = [...vaeske, kritisk, ...[...damp].reverse()];

  // Aksen for s: fra mættet væske i bunden til lidt mere end den største s på mættet damp
  let akseS = sFast;
  if (!akseS) {
    const a = Math.min(...vaeske.map((q) => q[0])), b = Math.max(...damp.map((q) => q[0])), span = b - a;
    const trin = pent((1.35 * span) / 20);
    akseS = [Math.floor((a - 0.03 * span) / trin) * trin, Math.ceil((b + 0.3 * span) / trin) * trin].map((v) => rund(v, 4));
  }

  // Isobarer: væske op til mætningstemperaturen, vandret gennem det mættede område, derefter overhedet damp.
  // Over det kritiske tryk én kurve hele vejen. Stykker, hvor s springer meget, deles, så knækket nær det
  // kritiske punkt bliver rundt.
  const maxSpring = (akseS[1] - akseS[0]) / 150;
  let tabt = 0;
  const linje = (p, T0, T1, n, taet = 1) => {
    const Ts = Array.from({ length: n }, (_, i) => T0 + (T1 - T0) * (i / (n - 1)) ** taet);
    const forsoeg = (T) => { // under smeltekurven (fx R744 ved højt tryk) findes der ingen væske
      try {
        return { T, q: ved('PT_INPUTS', p, T) };
      } catch {
        tabt++;
        return null;
      }
    };
    const ud = Ts.map(forsoeg).filter(Boolean);
    for (let i = 1, runder = 0; i < ud.length && runder < 2000; i++) {
      const a = ud[i - 1], b = ud[i];
      if (Math.abs(b.q[0] - a.q[0]) > maxSpring && b.T - a.T > 0.01) {
        const m = forsoeg((a.T + b.T) / 2);
        if (!m) continue;
        ud.splice(i, 0, m);
        i--;
        runder++;
      }
    }
    return ud.map((u) => u.q);
  };
  const isobarer = ISOBARER.map((bar) => {
    const p = bar * 1e5;
    if (p >= pc) return { p: bar, pts: linje(p, Tlo + 0.01, TMAX, 120) };
    st.update(par('PQ_INPUTS'), p, 0);
    const Ts = st.T();
    const pts = [];
    if (Ts - Tlo > 0.5) pts.push(...linje(p, Tlo + 0.01, Ts - 0.01, 30));
    pts.push(ved('PQ_INPUTS', p, 0), ved('PQ_INPUTS', p, 1));
    pts.push(...linje(p, Ts + 0.01, TMAX, 60, 1.8)); // tættere lige over mætningstemperaturen
    return { p: bar, Ts: rund(Ts - 273.15, 3), pts };
  });

  // Konstant dampkvalitet i det mættede område
  const x = KVALITETER.map((q) => ({
    x: q,
    pts: Tmaet.map((_, i) => [rund(vaeske[i][0] + q * (damp[i][0] - vaeske[i][0]), 4), vaeske[i][1]]),
  }));
  console.log(`${id}: s ${akseS.join(' til ')}, t ${t0} til ${t1} °C, ${kurve.length} punkter på mætningskurven, ${isobarer.length} isobarer` +
    (tabt ? `, ${tabt} punkter under smeltekurven sprunget over` : ''));
  return { akse: { s0: akseS[0], s1: akseS[1], t0, t1 }, kritisk, kurve, isobarer, x };
}

const data = {
  kilde: 'Regnet med CoolProp 8.1.0 af scripts/ts-diagram.mjs',
  enheder: { s: 'kJ/(kg·K)', t: '°C', p: 'bar' },
  stoffer: Object.fromEntries(Object.entries(STOFFER).map(([id, opsaet]) => [id, regn(id, opsaet)])),
};
await writeFile(new URL('../src/data/ts.json', import.meta.url), JSON.stringify(data) + '\n');

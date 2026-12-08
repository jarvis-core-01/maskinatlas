// Regner data til T-s-diagrammet for vand med CoolProp (samme filer som beregneren i browseren, public/coolprop/)
// og skriver src/data/ts-vand.json. Kør igen, hvis CoolProp skiftes:  npm run ts-diagram
//
// Indhold: mætningskurven, det kritiske punkt, isobarer og linjer med konstant dampkvalitet x.
// Enheder: s i kJ/(kg·K), t i °C, p i bar. IAPWS-reference (u = 0 og s = 0 for mættet væske i trippelpunktet).
import { writeFile } from 'node:fs/promises';

const COOLPROP = new URL('../public/coolprop/8.1.0/coolprop.js', import.meta.url);
const CP = await (await import(COOLPROP.href)).default();
const st = CP.factory('HEOS', 'Water');
const par = (navn) => CP.input_pairs[navn];

const Tt = st.Ttriple(), Tc = st.T_critical(), pc = st.p_critical();
const TMAX = 650 + 273.15; // diagrammets øverste temperatur
const ISOBARER = [0.01, 0.1, 1, 5, 10, 20, 50, 100, 200, 300]; // bar
const KVALITETER = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];

const rund = (v, d) => Number(v.toFixed(d));
const pkt = () => [rund(st.smass() / 1e3, 4), rund(st.T() - 273.15, 3)];
const ved = (navn, a, b) => {
  st.update(par(navn), a, b);
  return pkt();
};

// Temperaturer fra trippelpunktet til lige under det kritiske punkt, tættere ved det kritiske punkt
const N = 90;
const Tmaet = Array.from({ length: N + 1 }, (_, i) => Tt + (Tc - 0.02 - Tt) * (1 - (1 - i / N) ** 1.7));
const vaeske = Tmaet.map((T) => ved('QT_INPUTS', 0, T));
const damp = Tmaet.map((T) => ved('QT_INPUTS', 1, T));
st.update(par('DmassT_INPUTS'), st.rhomass_critical(), Tc);
const kritisk = pkt();
const kurve = [...vaeske, kritisk, ...[...damp].reverse()];

// Isobarer: væske op til mætningstemperaturen, vandret gennem det mættede område, derefter overhedet damp.
// Over det kritiske tryk én kurve hele vejen.
const isobarer = ISOBARER.map((bar) => {
  const p = bar * 1e5;
  const linje = (T0, T1, n, taet = 1) => Array.from({ length: n }, (_, i) => ved('PT_INPUTS', p, T0 + (T1 - T0) * (i / (n - 1)) ** taet));
  if (p >= pc) return { p: bar, pts: linje(Tt + 0.01, TMAX, 120, 1) };
  st.update(par('PQ_INPUTS'), p, 0);
  const Ts = st.T();
  const pts = [];
  if (Ts - Tt > 0.5) pts.push(...linje(Tt + 0.01, Ts - 0.01, 30));
  pts.push(ved('PQ_INPUTS', p, 0), ved('PQ_INPUTS', p, 1));
  pts.push(...linje(Ts + 0.01, TMAX, 60, 1.8)); // tættere lige over mætningstemperaturen
  return { p: bar, Ts: rund(Ts - 273.15, 3), pts };
});

// Konstant dampkvalitet i det mættede område
const x = KVALITETER.map((q) => ({
  x: q,
  pts: Tmaet.map((_, i) => [rund(vaeske[i][0] + q * (damp[i][0] - vaeske[i][0]), 4), vaeske[i][1]]),
}));

const data = {
  kilde: 'Regnet med CoolProp 8.1.0 (IAPWS-95) af scripts/ts-diagram.mjs',
  enheder: { s: 'kJ/(kg·K)', t: '°C', p: 'bar' },
  kritisk,
  kurve,
  isobarer,
  x,
};
await writeFile(new URL('../src/data/ts-vand.json', import.meta.url), JSON.stringify(data) + '\n');
console.log(`src/data/ts-vand.json: ${kurve.length} punkter på mætningskurven, ${isobarer.length} isobarer, ${x.length} x-linjer`);

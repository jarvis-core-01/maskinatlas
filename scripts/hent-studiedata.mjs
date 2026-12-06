// Henter TM-formler, TM-begreber og stoftabeller fra Formelsamlingen (Claus' egen studieapp, som ikke er
// offentlig) og gemmer et øjebliksbillede i src/data/studie/. Siden bygges kun ud fra de gemte filer, så
// Cloudflare behøver ikke kunne nå appen. Kør det med appens adresse i FORMELSAMLINGEN:
//
//   FORMELSAMLINGEN=http://ADRESSE:PORT node scripts/hent-studiedata.mjs
//
// Kun TM-områder og TM-begreber kommer med. Tabeller med DS/HD 60364-værdier og alt fra El, ledelse osv. bliver
// i appen. Kontrollér ændringerne med `git diff src/data/studie` og `npm run tjek` før de udgives.
import { mkdir, writeFile } from 'node:fs/promises';

if (!process.env.FORMELSAMLINGEN) throw new Error('Sæt FORMELSAMLINGEN til Formelsamlingens adresse');
const BASE = process.env.FORMELSAMLINGEN.replace(/\/$/, '');
const UD = new URL('../src/data/studie/', import.meta.url);

// Formelområder, der hører til TM-fagene (se semesterkortet i appen). "skib" er BM5/BM8 og ikke TM.
const TM_OMR = ['termo', 'varme', 'strom', 'pumpe', 'komp', 'hyd', 'motor', 'damp', 'koel', 'vent', 'rens', 'styrke', 'mask', 'dyn', 'vedl', 'kem'];
const TM_BEGREB_FAG = ['Centrifugalpumper', 'Hydraulik og pneumatik', 'Styrke og materialelære', 'Vedligeholdsteknik', 'Miljøteknik og renseanlæg'];

// Stoftabeller: kølemidler i mætningstabel fra -50 °C op til lige under kritisk punkt, vand for sig.
const KOELEMIDLER = ['R717', 'R744', 'R134a', 'R290', 'R1234yf', 'R32', 'R600a'];

async function hent(sti) {
  const r = await fetch(BASE + sti, { signal: AbortSignal.timeout(60_000) });
  if (!r.ok) throw new Error(`${sti}: ${r.status} ${await r.text()}`);
  return r.json();
}
const sat = async (f, by, start, stop, step) =>
  (await hent(`/api/stof/sat?f=${encodeURIComponent(f)}&by=${by}&start=${start}&stop=${stop}&step=${step}`)).rows;
const rund = (x) => (typeof x === 'number' ? Number(x.toPrecision(10)) : x);
const rundRaekke = (r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, rund(v)]));

// Rettelser til appens data, fundet af scripts/tjek-formler.mjs. Hver rettelse skal også laves i appen; når den
// er det, gør rettelsen her ingenting og kan fjernes.
const RETTELSER = {
  // Kv var uden enhed, så regneren gav q_V i m³/s ganget med 3600 (Kv = 10, 1 bar → 36 000 m³/h i stedet for 10).
  'st-kv': (f) => { f.v.K_v[1] = 'm^3/h'; },
  // qL²/12 er 2/3 af qL²/8, ikke "næsten halvdelen"
  'sm-Mind': (f) => {
    f.k = 'Indspændingsmomentet qL²/12 er 2/3 af det største moment ved simpel understøtning (qL²/8). Midt på bjælken er momentet qL²/24.';
  },
};

// Begreber, hvor appens tekst ligger for tæt på kilden. Skal også rettes i appen, ligesom RETTELSER.
const BEGREB_RETTELSER = {
  // Appens tekst var næsten ordret DS/EN 13306's definition
  vedligehold: (b) => {
    b.d = 'Alt det tekniske og administrative arbejde, der holder et anlæg i stand til at gøre sit arbejde, eller som sætter det i stand igen efter en fejl. Målet er høj tilgængelighed og pålidelighed til de lavest mulige samlede omkostninger.';
  },
};

async function formler(data) {
  const omraader = data.areas
    .filter((a) => TM_OMR.includes(a.id))
    .map((a) => ({ id: a.id, navn: a.navn, gruppe: a.gruppe, sort: a.sort }));
  const liste = data.formulas
    .filter((f) => TM_OMR.includes(f.o))
    .map((f) => ({
      id: f.id,
      o: f.o,
      n: f.n,
      eq: f.eq,
      // [betydning, enhed, eksempeltal]; appens interne kobling til stoftabellen (4. felt) udelades
      v: Object.fromEntries(Object.entries(f.v).map(([s, x]) => [s, x.slice(0, 3)])),
      k: f.k,
      brug: f.brug ?? [],
      t: f.t ?? [],
      ...(f.top ? { top: true } : {}),
      ...(f.c ? { c: f.c } : {}),
      ...(f.find ? { find: f.find } : {}),
      ...(f.neg ? { neg: true } : {}),
      ...(f.chk ? { chk: f.chk } : {}),
      ...(f.kilde ? { kilde: f.kilde } : {}),
    }));
  for (const f of liste) RETTELSER[f.id]?.(f);
  const ds = liste.filter((f) => /DS\/HD|DS-håndbog/.test(f.kilde ?? ''));
  if (ds.length) throw new Error(`DS-tabeller må ikke med: ${ds.map((f) => f.id).join(', ')}`);
  return { omraader, formler: liste };
}

function begreber(data) {
  const b = data.begreber;
  const fag = b.fag.filter((f) => TM_BEGREB_FAG.includes(f.navn));
  const kat = new Set(fag.flatMap((f) => f.kat));
  const liste = b.begreber
    .filter((x) => kat.has(x.kat))
    // kilden (k) er appens egne noter om, hvor teksten kommer fra, og kommer ikke med
    .map(({ id, kat, t, s, kort, d, f, u, se }) => ({ id, kat, t, s, kort, d, f, u, se }));
  for (const x of liste) BEGREB_RETTELSER[x.id]?.(x);
  const ids = new Set(liste.map((x) => x.id));
  for (const x of liste) x.se = (x.se ?? []).filter((id) => ids.has(id));
  return { fag: fag.map((f) => ({ navn: f.navn, kat: f.kat })), begreber: liste };
}

// Mætningstryk for vanddamp til Mollier-diagrammet: over 0,01 °C fra CoolProp (IAPWS-95), under fra
// IAPWS R14-08 (sublimationstryk over is).
function sublimation(T) {
  const th = T / 273.16;
  const a = [-21.2144006, 27.3203819, -6.1059813];
  const b = [0.333333333e-2, 1.20666667, 1.70333333];
  return 611.657 * Math.exp(a.reduce((s, ai, i) => s + ai * th ** b[i], 0) / th);
}

async function stof() {
  const fluids = await hent('/api/stof/fluids');
  const info = (id) => {
    const f = fluids.find((x) => x.id === id);
    if (!f) throw new Error(`Ukendt stof ${id}`);
    return f;
  };
  const ud = [];

  // Vand: efter temperatur (0,01 °C og 5–370 °C) og efter tryk (0,01–220 bar)
  const vand = info('Water');
  const vandT = [...(await sat('Water', 'T', 273.16, 273.16, 1)), ...(await sat('Water', 'T', 278.15, 643.15, 5))];
  const vandP = [];
  for (const [a, b, s] of [[1e3, 9e3, 1e3], [1e4, 9e4, 1e4], [1e5, 9e5, 1e5], [1e6, 9e6, 1e6], [1e7, 2.2e7, 1e6]]) {
    vandP.push(...(await sat('Water', 'p', a, b, s)));
  }
  ud.push({
    id: 'Water', slug: 'vand', navn: vand.label, M: vand.M, Tcrit: vand.Tcrit, pcrit: vand.pcrit,
    reference: 'IAPWS-95: u = 0 og s = 0 for mættet væske i trippelpunktet (0,01 °C)',
    tabeller: [
      { by: 'T', titel: 'Mætningstabel efter temperatur', rows: vandT.map(rundRaekke) },
      { by: 'p', titel: 'Mætningstabel efter tryk', rows: vandP.map(rundRaekke) },
    ],
    diagram: await hent('/api/stof/diagram?f=Water'),
  });

  for (const id of KOELEMIDLER) {
    const f = info(id);
    const start = Math.max(223.15, Math.ceil((f.Tmin - 273.15) / 5) * 5 + 273.15);
    const stop = Math.floor((f.Tcrit - 273.15 - 0.5) / 5) * 5 + 273.15;
    const rows = await sat(id, 'T', start, stop, 5);
    ud.push({
      id, slug: id.toLowerCase(), navn: f.label, M: f.M, Tcrit: f.Tcrit, pcrit: f.pcrit,
      reference: 'IIR: h = 200 kJ/kg og s = 1 kJ/(kg·K) for mættet væske ved 0 °C',
      tabeller: [{ by: 'T', titel: 'Mætningstabel efter temperatur', rows: rows.map(rundRaekke) }],
      diagram: await hent(`/api/stof/diagram?f=${encodeURIComponent(id)}`),
    });
  }

  // Fugtig luft: mætningstryk pr. grad fra -20 til 60 °C
  const over = await sat('Water', 'T', 274.15, 333.15, 1);
  const psat = [];
  for (let t = -20; t <= 0; t++) psat.push([t, rund(sublimation(t + 273.15))]);
  for (const r of over) psat.push([Math.round(r.T - 273.15), rund(r.p)]);
  const luft = {
    kilde: 'Over 0 °C: CoolProp (IAPWS-95). Under 0 °C: sublimationstryk over is, IAPWS R14-08.',
    psat,
  };
  return { stoffer: ud, luft };
}

const data = await hent('/api/data');
await mkdir(UD, { recursive: true });
const skriv = (navn, obj) => writeFile(new URL(navn, UD), JSON.stringify(obj, null, 1) + '\n');
const f = await formler(data);
const b = begreber(data);
const s = await stof();
await skriv('formler.json', f);
await skriv('begreber.json', b);
await skriv('stof.json', s);
console.log(`${f.formler.length} formler i ${f.omraader.length} områder, ${b.begreber.length} begreber, ${s.stoffer.length} stoffer`);

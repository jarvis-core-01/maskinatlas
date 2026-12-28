// Henter formler, begreber og stoftabeller fra Formelsamlingen (Claus' egen studieapp, som ikke er
// offentlig) og gemmer et øjebliksbillede i src/data/studie/. Siden bygges kun ud fra de gemte filer, så
// Cloudflare behøver ikke kunne nå appen. Kør det med appens adresse i FORMELSAMLINGEN:
//
//   FORMELSAMLINGEN=http://ADRESSE:PORT node scripts/hent-studiedata.mjs
//
// Formlerne kommer med fra områderne i TM, Elektroteknik og automation, og begreberne fra fagene i BEGREB_FAG.
// Formler og begreber, der bygger på DS/HD 60364 (DS-håndbog 183), bliver i appen. Kontrollér ændringerne med
// `git diff src/data/studie` og `npm run tjek`, før de udgives.
import { mkdir, writeFile } from 'node:fs/promises';

if (!process.env.FORMELSAMLINGEN) throw new Error('Sæt FORMELSAMLINGEN til Formelsamlingens adresse');
const BASE = process.env.FORMELSAMLINGEN.replace(/\/$/, '');
const UD = new URL('../src/data/studie/', import.meta.url);

// Formelområder på siden. "skib" hører ikke til fagene her.
const TM_OMR = ['termo', 'varme', 'strom', 'pumpe', 'komp', 'hyd', 'motor', 'damp', 'koel', 'vent', 'rens', 'styrke', 'mask', 'dyn', 'vedl', 'kem'];
const EL_OMR = ['elg', 'ac', 'elmas', 'inst']; // Elektroteknik (UV-vejl 140)
const AUT_OMR = ['elek', 'reg']; // Procesanalyse og automation (UV-vejl 150)
const OMR = [...TM_OMR, ...EL_OMR, ...AUT_OMR];
// Begrebsfagene i appen, i den rækkefølge de vises. Semestre kommer ikke med: de er forskellige fra skole til skole. Et nyt fag i appen kommer først med, når det står her.
const BEGREB_FAG = [
  'Matematik', 'Fysik og mekanik', 'Kemi', 'Metrologi',
  'Termodynamik og varmetransmission', 'Anlæg til energiforsyning', 'Forbrændingsmotorer',
  'Elektriske beregninger', 'Elektriske maskiner', 'Effektelektronik og EMC', 'Skibshovedfordeling og elforsyning',
  'Procesanalyse og automation',
  'Centrifugalpumper', 'Hydraulik og pneumatik', 'Miljøteknik og renseanlæg', 'Styrke og materialelære', 'Vedligeholdsteknik',
  'El-installation', 'Ledelse (miljø, energi og økonomi)', 'Metode', 'Engelsk (bæredygtighed og cirkularitet)',
  'Køleteknik', 'Klimateknik',
];

// DS/HD 60364 må ikke udgives (DS-håndbog 183 er ophavsretligt beskyttet): en formel, hvis kilde er standarden, bliver i appen.
const fraDS = (f) => /DS\/HD|DS-håndbog/.test(f.kilde ?? '');
// Formler, der ikke består scripts/tjek-formler.mjs, bliver i appen, til de er rettet dér. Id → hvad der er galt.
const UDELADT = {};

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
  // Grænserne (15 og 33 %) og faktoren 0,86 er fra tabel E.52.1 i DS/HD 60364-5-52
  'in-3h': (f) => {
    f.k = '3. harmoniske fra de tre faser lægges sammen i nullederen. Er der mange af dem, kan nullederen blive den mest belastede leder, og så skal kablet dimensioneres efter nulstrømmen (DS/HD 60364-5-52, anneks E).';
    delete f.chk;
  },
  // "Typisk maks 4 %" står ikke i DS/HD 60364-5-52; tabel G.52.1 har andre grænser, og dem gengiver vi ikke
  'in-ufald1': (f) => {
    f.k = 'Faktor 2, fordi strømmen løber ud og hjem. DS/HD 60364-5-52 (anneks G) anbefaler en grænse for spændingsfaldet, og den er lavere for belysning end for anden brug.';
  },
  // Henviste til en tabel, der kun findes i appen
  'in-Ia': (f) => { f.kilde = 'EN 60898-1 (B, C, D)'; },
  // Samme vending som et automationsprojekt i undervisningsmaterialet
  'rg-Dled': (f) => { f.k = 'D-leddet reagerer på fejlens ændringshastighed – dæmper oversving, men forstærker målestøj.'; },
  // Næsten samme sætning som i "Mekanisk Fysik og Varmelære"
  'te-1hs': (f) => { f.k = 'Den tilførte varme Q dækker stigningen i den indre energi ΔU plus det arbejde W, systemet afgiver. Energi forsvinder ikke.'; },
  // Næsten samme sætning som i "Elektroteknik 1"
  'ac-trekant': (f) => { f.k = 'P og Q står vinkelret på hinanden som kateter, og S er hypotenusen.'; },
};

// Begreber, der gengiver en tabel fra DS/HD 60364, bliver i appen.
const BEGREB_UDELADT = { tabel411: 'gengiver tabel 41.1 i DS/HD 60364-4-41' };
// Begreber, hvor appens tekst ligger for tæt på kilden. Skal også rettes i appen, ligesom RETTELSER.
const BEGREB_RETTELSER = {
  // El-begreber, hvor appens tekst lå for tæt på IEC 60050/IEC 60269's definitioner
  In: (b) => {
    b.d = 'Den strøm, sikringen eller afbryderen er bygget til at føre hele tiden. Under de forhold, producenten angiver, bliver den ikke ødelagt af det. For en indstillelig afbryder er det den strøm, den er indstillet til.';
  },
  Ip: (b) => {
    b.d = 'Den kortslutningsstrøm, kredsen selv ville drive, hvis sikringen ikke var der til at begrænse den. Den angives som effektivværdi, og det er den, man går ind med på x-aksen i sikringens kurver.';
  },
  udsat: (b) => {
    b.d = 'Metal på materiellet, som man kan røre ved, og som er uden spænding i normal drift, fx et motorhus eller et tavleskab. Svigter isolationen, kan det komme under spænding, og derfor forbindes det til PE.';
  },
  fremmed: (b) => {
    b.d = 'Metal, der ikke hører til el-installationen, men som kan føre et andet potential ind i bygningen, som regel jordens. Fx vand- og varmerør, ventilationskanaler og bygningsstål.';
  },
  // El-begreber med tabelværdier fra DS/HD 60364 (tabel 41.1, 43A og G.52.1)
  udkoblingstid: (b) => {
    b.d = 'Tiden fra fejlen opstår, til beskyttelsesudstyret har afbrudt forsyningen. Ved fejlbeskyttelse sætter DS/HD 60364-4-41 en grænse for den længste tid, og den er kortere for grupper end for forsyningskredse.';
  },
  Ia: (b) => {
    b.d = 'Den strøm, der får beskyttelsesudstyret til at koble ud inden for den krævede udkoblingstid. For en sikring aflæses den i smeltekurven; for en RCD er den I_Δn.';
  },
  kfaktor: (b) => {
    b.d = 'Konstant for lederen og isolationen, der angiver, hvor meget kortslutningsvarme lederen tåler fra driftstemperaturen op til den højeste temperatur, isolationen tåler. Den er større for kobber end for aluminium og større for XLPE end for PVC. Værdien slås op i standarden eller i kabelproducentens katalog.';
  },
  spfald: (b) => {
    b.d = 'Spændingen, der går tabt i kablet ved belastning. DS/HD 60364-5-52 anbefaler en grænse for spændingsfaldet fra forsyningspunktet, og den er lavere for belysning end for anden brug.';
  },
  // El-begreber, hvor appens tekst lå tæt på DS/HD 60364-4-41's forklaring af R_A og Z_s
  RA: (b) => {
    b.d = 'Den samlede modstand i TT-systemets jordforbindelse: beskyttelseslederen fra de udsatte dele og jordelektroden ned i jorden. Den skal være så lav, at spændingen på de udsatte dele højst bliver 50 V, når fejlstrømmen er I_Δn.';
  },
  Zs: (b) => {
    b.d = 'Impedansen i den vej, strømmen løber ved en fejl mellem fase og PE: fra transformeren eller generatoren ud gennem fasen til fejlstedet og hjem igen gennem PE. Den bestemmer fejlstrømmen, og i TN-systemer skal Z_s · I_a ≤ U_0.';
  },
  // Korte vendinger, der stod ordret i kompendier og bøger
  TN: (b) => {
    b.d = 'Systemjording, hvor transformerens nulpunkt er jordet, og de udsatte ledende dele har forbindelse til nulpunktet via PE (TN-S), PEN (TN-C) eller først PEN og så PE + N (TN-C-S). En fejl giver en stor fejlstrøm, så overstrømsudstyr kan klare fejlbeskyttelsen.';
  },
  PE: (b) => {
    b.d = 'Leder, der forbinder udsatte ledende dele med hovedjordklemmen, så fejlstrømmen har en vej tilbage. Tværsnittet tages fra tabel 54.2 eller regnes ud efter 543.1.2.';
  },
  kappa: (b) => {
    b.d = 'Forholdet mellem stødstrømmen og √2·I_k. Det bestemmes af forholdet R/X i kredsen frem til fejlen: 1,02 ved ren modstand, op mod 2 ved ren reaktans.';
  },
  isolering: (b) => {
    b.d = 'Isolationen bestemmer, hvor varm lederen må blive: PVC (termoplast) 70 °C i drift og XLPE/EPR (termohærdende) 90 °C. XLPE tåler også mere ved kortslutning, og derfor har et XLPE-kabel højere strømværdi og højere k.';
  },
  // Appens tekst var næsten ordret DS/EN 13306's definition
  vedligehold: (b) => {
    b.d = 'Alt det tekniske og administrative arbejde, der holder et anlæg i stand til at gøre sit arbejde, eller som sætter det i stand igen efter en fejl. Målet er høj tilgængelighed og pålidelighed til de lavest mulige samlede omkostninger.';
  },
};

async function formler(data) {
  const omraader = data.areas
    .filter((a) => OMR.includes(a.id))
    .map((a) => ({ id: a.id, navn: a.navn, gruppe: a.gruppe, sort: a.sort }));
  const udeladt = data.formulas.filter((f) => OMR.includes(f.o) && (fraDS(f) || UDELADT[f.id]));
  if (udeladt.length) console.log(`Bliver i appen: ${udeladt.map((f) => f.id).join(', ')}`);
  const liste = data.formulas
    .filter((f) => OMR.includes(f.o) && !fraDS(f) && !UDELADT[f.id])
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
  // I rækkefølgen fra BEGREB_FAG
  const fag = BEGREB_FAG.map((navn) => {
    const f = b.fag.find((x) => x.navn === navn);
    if (!f) throw new Error(`Begrebsfaget "${navn}" findes ikke i appen`);
    return f;
  });
  const kat = new Set(fag.flatMap((f) => f.kat));
  const liste = b.begreber
    .filter((x) => kat.has(x.kat) && !BEGREB_UDELADT[x.id])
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

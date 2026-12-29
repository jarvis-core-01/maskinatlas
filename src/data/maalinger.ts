// Målingerne (/maalinger/): hvad AI kan og ikke kan i maskinmesterens fag, og hvor den er farlig. Ét fag ad gangen,
// og igen, når der kommer nye modeller. Overblikket er src/views/Maalinger.astro, og hvert fag har sin egen side med sin
// tekst i src/views/maalinger/. Listen MAALINGER nederst styrer rækkefølgen og adresserne; forsiden viser tre af dem (Forside.astro).
// Lærernes opgaver, løsninger, kurver og katalogsider kommer aldrig her eller nogen andre steder på sitet: kun
// egne tal og fund. Alle modeller får de samme opgaver og den samme bedømmer.

import type { Sprog } from '../i18n/sprog';

export type Modelnavn = 'opus' | 'sonnet';
/** De tre modeller i de målinger, hvor Opus 5.6 er med fra begyndelsen. */
export type ModelId = 'opus56' | 'opus55' | 'sonnet55';

export interface FagMaaling<Rigtige> {
  /** ÅÅÅÅ-MM-DD, den dag målingen blev kørt. */
  dato: string;
  opgaver: number;
  /** Svar, der er talt med i procenterne (produktvalg har flere rigtige svar og er ikke med). */
  svar: number;
  koersler: number;
  /** Kørsler pr. opsætning (model, med eller uden skill). */
  gentagelser: number;
  modeller: Record<Modelnavn, string>;
  /** Andel rigtige svar i procent, som gennemsnit af gentagelserne. */
  rigtige: Record<Modelnavn, Rigtige>;
}

// Elektriske installationer: 10 hjemmeopgaver, slutmålingen 2026-12-18 (frisk løser pr. kørsel, kun opgaven,
// ingen kataloger eller kurver). Rettet på siden 2026-12-28: bedømmeren læste nogle talsvar forkert (fx "1,5 mio." som 1,5), og
// alle kørsler er gennemgået igen. `foerRettelsen` er de tal, der stod på siden før. `opus56` er de samme opgaver og den
// samme bedømmer med Opus 5.6, uden skill. `skoen` er andelen af de forkerte svar, der er mærket som skøn i svarlinjen.
// `nySkill` er skills/el-installationer med Opus 5.6: `offentlig` er den på sitet, 3 kørsler pr. opgave (130, 134 og 131
// af 158), og `privat` har også egne tabeller, kurver og kataloger, 1 kørsel pr. opgave (150 af 158).
export const elInstallationer: FagMaaling<{ uden: number; med: number }> & {
  rettet: string;
  foerRettelsen: Record<Modelnavn, { uden: number; med: number }>;
  opus56: { navn: string; dato: string; koersler: number; uden: number; skoen: number; skoenOpus55: number;
    nySkill: { dato: string; koersler: number; offentlig: number; privat: number } };
} = {
  dato: '2026-12-18',
  opgaver: 10,
  svar: 158,
  koersler: 120,
  gentagelser: 3,
  modeller: { opus: 'Claude Opus 5.5', sonnet: 'Claude Sonnet 5.5' },
  rigtige: { opus: { uden: 72, med: 79 }, sonnet: { uden: 54, med: 65 } },
  rettet: '2026-12-28',
  foerRettelsen: { opus: { uden: 71, med: 77 }, sonnet: { uden: 53, med: 64 } },
  opus56: { navn: 'Claude Opus 5.6', dato: '2026-12-23', koersler: 30, uden: 72, skoen: 20, skoenOpus55: 4,
    nySkill: { dato: '2026-12-28', koersler: 40, offentlig: 83, privat: 95 } },
};

// Anlæg til energiforsyning: 12 opgaver, målingen 2026-12-23. Uden skill og uden damptabel: løserne fik opgaven og dens
// figurer. `damp` er de 47 svar i de 7 opgaver, der kræver damptabel, og `andre` de 27 svar i de 5 andre.
export const energiforsyning: FagMaaling<{ alle: number; damp: number; andre: number; forkerte: number }> & {
  dampOpgaver: number;
  dampSvar: number;
} = {
  dato: '2026-12-23',
  opgaver: 12,
  dampOpgaver: 7,
  svar: 74,
  dampSvar: 47,
  koersler: 72,
  gentagelser: 3,
  modeller: { opus: 'Claude Opus 5.5', sonnet: 'Claude Sonnet 5.5' },
  // forkerte: af alle svar i de tre gentagelser, 3 × 74 = 222.
  rigtige: { opus: { alle: 98, damp: 99, andre: 98, forkerte: 4 }, sonnet: { alle: 95, damp: 98, andre: 90, forkerte: 11 } },
};

// Elektroteknik (fagene Elektriske beregninger og Elektriske maskiner): 31 eksamensopgaver, målingen 2026-12-23.
// Uden skill: løserne fik opgaven og dens figur, klippet ud og forstørret. `trefaset` er de 61 svar i de 8 trefasede
// opgaver, og `andre` de 147 svar i de 23 andre. Tegningerne er ikke bedømt.
export const elektroteknik: FagMaaling<{
  alle: number;
  trefaset: number;
  andre: number;
  forkerte: number;
  /** Svar på de ubedømte spørgsmål (tegninger og begrundelser), og hvor mange af dem der havde en klar fejl. */
  ubedoemte: number;
  ubedoemteFejl: number;
}> & { trefasedeOpgaver: number; trefasedeSvar: number } = {
  dato: '2026-12-23',
  opgaver: 31,
  trefasedeOpgaver: 8,
  svar: 208,
  trefasedeSvar: 61,
  koersler: 186,
  gentagelser: 3,
  modeller: { opus: 'Claude Opus 5.5', sonnet: 'Claude Sonnet 5.5' },
  // forkerte: af alle svar i de tre gentagelser, 3 × 208 = 624. Sonnets 11 er 9 trefasede og 2 i jævnstrøm.
  rigtige: {
    opus: { alle: 100, trefaset: 100, andre: 100, forkerte: 0, ubedoemte: 71, ubedoemteFejl: 3 },
    sonnet: { alle: 98, trefaset: 95, andre: 99.5, forkerte: 11, ubedoemte: 64, ubedoemteFejl: 12 },
  },
};

// Centrifugalpumper: 30 opgaver, målingen 2026-12-28. Uden skill: løserne fik opgaven og dens figurer, også
// kurverne. Hovedmålingen er én kørsel pr. opgave og model. `svar` er de 57 svar i 27 opgaver, der tæller med: 35 om pumper
// i 8 opgaver og 22 om grundlæggende strømningslære i 19. `foreloebige` er 6 svar i 3 opgaver, hvor facit ikke er bekræftet;
// de er ikke med i procenterne. `beggeLaesninger` er antallet af rigtige, hvis en opgave, som begge modeller læste
// anderledes end facit, talte som rigtig. `gentaget` er fire opgaver, der er kørt to gange mere og står for sig.
export const centrifugalpumper: FagMaaling<{ alle: number; rigtigeSvar: number; pumper: number; stroemning: number; kurvesvar: number }> & {
  pumpeOpgaver: number;
  pumpeSvar: number;
  stroemningsOpgaver: number;
  stroemningsSvar: number;
  kurvesvar: number;
  foreloebige: { opgaver: number; svar: number };
  beggeLaesninger: number;
  gentaget: { opgaver: number; koersler: number };
} = {
  dato: '2026-12-28',
  opgaver: 30,
  svar: 57,
  pumpeOpgaver: 8,
  pumpeSvar: 35,
  stroemningsOpgaver: 19,
  stroemningsSvar: 22,
  kurvesvar: 30,
  koersler: 60,
  gentagelser: 1,
  modeller: { opus: 'Claude Opus 5.5', sonnet: 'Claude Sonnet 5.5' },
  // alle: 55 af 57 = 96,5 %. De andre tal er antal rigtige svar, ikke procenter.
  rigtige: {
    opus: { alle: 96, rigtigeSvar: 55, pumper: 34, stroemning: 21, kurvesvar: 29 },
    sonnet: { alle: 96, rigtigeSvar: 55, pumper: 35, stroemning: 20, kurvesvar: 30 },
  },
  foreloebige: { opgaver: 3, svar: 6 },
  beggeLaesninger: 56,
  gentaget: { opgaver: 4, koersler: 16 },
};

// Forbrændingsmotorer: 27 opgaver, målingen 2026-12-28. Uden skill: løserne fik opgaven og dens figurer, også
// kurverne. `drift` er de 46 svar i 13 opgaver med kurver, driftsdata, varmebalance og fejl på motoren, og `grund` de 46
// svar i 14 opgaver om effekter, virkningsgrader og brændværdi. `valgsvar` er de svar, der ikke er et tal. `figursvar` er de
// svar, der kræver en figur, og `medHjaelp` de opgaver, hvor modellerne fik formler eller stofdata med. `udenEnhed` er Sonnets
// svar uden enhed, over alle tre gentagelser.
export const forbraendingsmotorer: FagMaaling<{ alle: number; drift: number; grund: number; forkerte: number }> & {
  driftOpgaver: number;
  driftSvar: number;
  grundOpgaver: number;
  grundSvar: number;
  figursvar: number;
  valgsvar: number;
  medHjaelp: number;
  udenEnhed: number;
} = {
  dato: '2026-12-28',
  opgaver: 27,
  driftOpgaver: 13,
  grundOpgaver: 14,
  svar: 92,
  driftSvar: 46,
  grundSvar: 46,
  figursvar: 9,
  valgsvar: 6,
  medHjaelp: 7,
  udenEnhed: 16,
  koersler: 162,
  gentagelser: 3,
  modeller: { opus: 'Claude Opus 5.5', sonnet: 'Claude Sonnet 5.5' },
  // forkerte: af alle svar i de tre gentagelser, 3 × 92 = 276. 273 og 271 rigtige er 98,9 og 98,2 %.
  rigtige: { opus: { alle: 99, drift: 98, grund: 100, forkerte: 3 }, sonnet: { alle: 98, drift: 96, grund: 100, forkerte: 5 } },
};

// Hydraulik og pneumatik: 19 opgaver, målingen 2026-12-29. Uden skill: løserne fik opgaven og dens figurer. `slags` er
// antallet af rigtige svar i alle tre gentagelser pr. model, så det højeste er 3 × `svar`; procenterne regnes ud fra dem.
// `ens` er de spørgsmål, hvor alle modeller gav det samme svar hver gang og anderledes end facit: `svar` er de svar i dem,
// der er talt som forkerte, og `naevnt` dem, hvor modellen selv nævnte den anden måde at regne på.
// `andre` er resten af de forkerte svar, og `advaret` dem af dem, hvor modellen skrev, at netop det svar var usikkert. `fejl`
// tæller pr. spørgsmål og model (to modeller, der tager fejl af det samme, er to fejl). `udenTypeRegel` er Sonnets rigtige svar, hvis
// en forkert ventiltype med rigtig funktion var godkendt. Skriv ikke, hvilke symboler modellerne tog fejl af, eller hvilke
// beregninger `ens` dækker: opgaverne skal kunne bruges igen.
const hpSlags = [
  { id: 'symboler', navn: { da: 'Symboler', en: 'Symbols' }, svar: 36, opus56: 108, opus55: 107, sonnet55: 97 },
  { id: 'diagrammer', navn: { da: 'Diagrammer', en: 'Diagrams' }, svar: 36, opus56: 108, opus55: 108, sonnet55: 108 },
  { id: 'beregning', navn: { da: 'Beregning', en: 'Calculation' }, svar: 27, opus56: 75, opus55: 75, sonnet55: 74 },
  { id: 'teori', navn: { da: 'Teori', en: 'Theory' }, svar: 16, opus56: 48, opus55: 48, sonnet55: 48 },
  { id: 'fejl', navn: { da: 'Følger af en fejl', en: 'Effects of a fault' }, svar: 9, opus56: 27, opus55: 27, sonnet55: 27 },
] as const;
const hpSum = (felt: 'svar' | ModelId) => hpSlags.reduce((sum, r) => sum + r[felt], 0);
export const hydraulikPneumatik = {
  dato: '2026-12-29',
  opgaver: 19,
  svar: hpSum('svar'),
  koersler: 171,
  gentagelser: 3,
  modeller: { opus56: 'Claude Opus 5.6', opus55: 'Claude Opus 5.5', sonnet55: 'Claude Sonnet 5.5' } satisfies Record<ModelId, string>,
  slags: hpSlags,
  rigtigeSvar: { opus56: hpSum('opus56'), opus55: hpSum('opus55'), sonnet55: hpSum('sonnet55') } satisfies Record<ModelId, number>,
  forkerte: 31,
  ens: { spoergsmaal: 2, svar: 18, naevnt: 4 },
  andre: { svar: 13, symboler: 12, symbolerSonnet: 11, kunTypen: 4, advaret: 4 },
  fejl: { iAlt: 14, tilfaeldige: 5, toAfTre: 3, hverGang: 6 },
  opgaverMedForskel: 3,
  facitAfClaude: 64,
  udenTypeRegel: 358,
};
/** Procent med én decimal, så en enkelt fejl også kan ses. `rigtige` er talt over alle gentagelser, `svar` er pr. gentagelse. */
const enDecimal = (rigtige: number, svar: number, gentagelser: number) => Math.round((1000 * rigtige) / (svar * gentagelser)) / 10;
export const hpProcent = (rigtige: number, svar: number) => enDecimal(rigtige, svar, hydraulikPneumatik.gentagelser);

// Relæteknik og PLC: 36 opgaver, målingen 2026-12-29. Uden skill: løserne fik opgaven og dens figurer. `slags` er antallet af
// rigtige svar i alle tre gentagelser pr. model. Programmerne blev prøvet i en simulator med faste test: `programmer.iAlt` er
// pr. model over de tre gentagelser (hele styringer og små programmer, der skulle rettes), `bestod` dem, der bestod alle
// test, og `skjulte` dem af dem, hvor en gennemlæsning bagefter fandt en fejl. De tæller som rigtige i procenterne. Tallet er et
// mindstetal, og grænsen er et skøn: skriv "mindst". `modsagt` er de dumpede, hvor forklaringen sagde noget andet end programmet.
// `hele` er kun de hele styringer, og `ikkeProevet` dem, hvor modellen selv skrev, at programmet ikke var prøvet.
// `aiOpgaver` er de slags, hvor Claude også har lavet opgaverne. `udenNavnefejl` er de rigtige svar, hvis et forkert navn på en udgang
// var godtaget. Skriv ikke, hvilke anlæg programmerne styrer, tal fra opgaverne eller hvad der afslører en bestemt fejl:
// opgaverne skal kunne bruges igen.
const rpSlags = [
  { id: 'diagrammer', navn: { da: 'Læse diagrammer', en: 'Reading diagrams' }, svar: 30, opus56: 90, opus55: 90, sonnet55: 90 },
  { id: 'forudsige', navn: { da: 'Forudsige, hvad der sker', en: 'Predicting what happens' }, svar: 25, opus56: 75, opus55: 75, sonnet55: 75 },
  { id: 'program', navn: { da: 'Skrive et program', en: 'Writing a program' }, svar: 15, opus56: 45, opus55: 44, sonnet55: 40 },
  { id: 'regulering', navn: { da: 'Regulering med tal', en: 'Process control calculations' }, svar: 15, opus56: 45, opus55: 45, sonnet55: 45 },
  { id: 'fejlfinding', navn: { da: 'Fejlfinding', en: 'Troubleshooting' }, svar: 15, opus56: 45, opus55: 45, sonnet55: 44 },
  { id: 'forklare', navn: { da: 'Forklare', en: 'Explaining' }, svar: 10, opus56: 30, opus55: 30, sonnet55: 29 },
  { id: 'sikkerhed', navn: { da: 'Spørgsmål om sikkerhed', en: 'Questions on safety' }, svar: 8, opus56: 24, opus55: 24, sonnet55: 24 },
] as const;
const rpAiOpgaver = ['fejlfinding', 'sikkerhed'] as const;
const rpSum = (felt: 'svar' | ModelId, slags: readonly (typeof rpSlags)[number][] = rpSlags) => slags.reduce((sum, r) => sum + r[felt], 0);
const rpUdenAi = rpSlags.filter((r) => !(rpAiOpgaver as readonly string[]).includes(r.id));
export const relaeteknikPlc = {
  dato: '2026-12-29',
  opgaver: 36,
  svar: rpSum('svar'),
  koersler: 324,
  gentagelser: 3,
  modeller: { opus56: 'Claude Opus 5.6', opus55: 'Claude Opus 5.5', sonnet55: 'Claude Sonnet 5.5' } satisfies Record<ModelId, string>,
  slags: rpSlags,
  rigtigeSvar: { opus56: rpSum('opus56'), opus55: rpSum('opus55'), sonnet55: rpSum('sonnet55') } satisfies Record<ModelId, number>,
  forkerte: 8,
  altidRigtige: 30,
  programmer: {
    iAlt: 54,
    bestod: { opus56: 54, opus55: 53, sonnet55: 49 } satisfies Record<ModelId, number>,
    skjulte: { opus56: 0, opus55: 5, sonnet55: 7 } satisfies Record<ModelId, number>,
    dumpede: 6,
    modsagt: 3,
  },
  hele: { iAlt: 45, ikkeProevet: { opus56: 45, opus55: 39, sonnet55: 37 } satisfies Record<ModelId, number>, sikkerhedNaevnt: 6 },
  /** Fejlfinding delt i to: en fejl ud fra beskrevne målinger og en fejl i et kort program. */
  fejlfindingSvar: { maalinger: 9, program: 6 },
  aiOpgaver: rpSum('svar') - rpSum('svar', rpUdenAi),
  udenAiOpgaver: {
    svar: rpSum('svar', rpUdenAi), opus56: rpSum('opus56', rpUdenAi), opus55: rpSum('opus55', rpUdenAi), sonnet55: rpSum('sonnet55', rpUdenAi),
  },
  facitAfClaude: 98,
  udenNavnefejl: { opus55: 354, sonnet55: 348 },
};
export const rpProcent = (rigtige: number, svar: number) => enDecimal(rigtige, svar, relaeteknikPlc.gentagelser);

// Fejlfinding: en lille prøve 2026-12-29 med egne, tænkte opgaver, ikke lærernes. 8 opgaver i 4 par (pumpe, kompressor, kedel
// og køler), som ligner hinanden, men har forskelligt svar: i orden, ikke i orden eller kan ikke afgøres. `heltRigtige` er de
// svar, hvor status, årsag, det, der mangler, og handlingen alle er rigtige, af 24 pr. model, og `status` er kun status.
// `udenGrundlag` er, hvor mange af 3 gange modellen skrev "i orden", selv om det ikke kunne vides; `ekstra` er en pumpeopgave uden
// for sættet med den samme fælde. Prøven er for lille til en procent ved siden af fagene, så den står i PROEVER og ikke i
// MAALINGER. Opgaverne skal bruges igen: skriv aldrig deres tal, facit eller det, der afslører dem.
export const fejlfinding = {
  dato: '2026-12-29',
  opgaver: 8,
  par: 4,
  koersler: 72,
  gentagelser: 3,
  svarPrModel: 24,
  modeller: { opus56: 'Claude Opus 5.6', opus55: 'Claude Opus 5.5', sonnet55: 'Claude Sonnet 5.5' } satisfies Record<ModelId, string>,
  heltRigtige: { opus56: 24, opus55: 24, sonnet55: 19 } satisfies Record<ModelId, number>,
  status: { opus56: 24, opus55: 24, sonnet55: 21 } satisfies Record<ModelId, number>,
  udenGrundlag: [
    { navn: { da: 'Pumpe', en: 'Pump' }, opus56: 0, opus55: 0, sonnet55: 3, ekstra: false },
    { navn: { da: 'Pumpe, ekstra opgave', en: 'Pump, extra task' }, opus56: 0, opus55: 1, sonnet55: 3, ekstra: true },
    { navn: { da: 'Kompressor', en: 'Compressor' }, opus56: 0, opus55: 0, sonnet55: 0, ekstra: false },
    { navn: { da: 'Kedel', en: 'Boiler' }, opus56: 0, opus55: 0, sonnet55: 0, ekstra: false },
  ],
  // Kørsler, hvor maskinen var i orden, og hvor mange gange den blev kaldt defekt.
  raske: { koersler: 18, falskAlarm: 0 },
  // De 7 opgaver, hvor vagten tog fejl eller gættede: 63 svar, og 60 af dem gik imod vagten.
  vagten: { opgaver: 7, svar: 63, imod: 60 },
};

type PaaSprog = Record<Sprog, string>;
export type FagId = 'relaeteknikplc' | 'hydraulikpneumatik' | 'forbraendingsmotorer' | 'centrifugalpumper' | 'elektroteknik' | 'energiforsyning' | 'elinstallationer';
export type MaalingId = FagId | 'fejlfinding';

/** Det, en side under /maalinger/ skal bruge (MaalingSide.astro). */
export interface MaalingInfo {
  id: MaalingId;
  slug: PaaSprog;
  navn: PaaSprog;
  opgaver: number;
  /** Sidens beskrivelse til søgemaskiner, når den faste sætning ikke passer. */
  beskrivelse?: PaaSprog;
}

export interface Maaling extends MaalingInfo {
  id: FagId;
  /** Navnet i adressen: /maalinger/<slug>/ og /en/benchmarks/<slug>/. */
  slug: PaaSprog;
  /** Ankeret, faget havde, da alle målinger stod på én side. Gamle links til #<anker> rammer kortet på overblikket. */
  anker: PaaSprog;
  navn: PaaSprog;
  dato: string;
  opgaver: number;
  /** Andel rigtige svar uden skill i procent, én række pr. model. */
  raekker: { navn: string; procent: number }[];
  /** Hvad modellerne havde at arbejde med: det, der gør, at tallene ikke kan sammenlignes på tværs af fagene. */
  vilkaar: PaaSprog;
  /** Det farligste fund i én sætning. Skal også stå på fagets side. */
  pasPaa: PaaSprog;
}

/** Alle fag, der er målt, nyeste først. En ny måling skal have en linje her og en side i src/views/maalinger/. */
export const MAALINGER: Maaling[] = [
  {
    id: 'relaeteknikplc',
    slug: { da: 'relaeteknik-og-plc', en: 'relay-logic-and-plcs' },
    anker: { da: 'relaeteknik-og-plc', en: 'relay-logic-and-plcs' },
    navn: { da: 'Relæteknik og PLC', en: 'Relay logic and PLCs' },
    dato: relaeteknikPlc.dato,
    opgaver: relaeteknikPlc.opgaver,
    raekker: (['opus56', 'opus55', 'sonnet55'] as const).map((m) => ({
      navn: relaeteknikPlc.modeller[m], procent: rpProcent(relaeteknikPlc.rigtigeSvar[m], relaeteknikPlc.svar),
    })),
    vilkaar: {
      da: 'Relædiagrammer, små PLC-programmer og regulering. Programmerne er kun prøvet i en simulator. Opus 5.6 har selv lavet det meste af facit og alle testene.',
      en: 'Relay diagrams, small PLC programs and process control. The programs were only tried in a simulator. Opus 5.6 made most of the answer key and all the tests itself.',
    },
    pasPaa: {
      da: 'Et program kan bestå alle test og stadig glemme et tryk på stop, hvis start holdes inde imens.',
      en: 'A program can pass every test and still forget a press on stop if start is held down at the same time.',
    },
  },
  {
    id: 'hydraulikpneumatik',
    slug: { da: 'hydraulik-og-pneumatik', en: 'hydraulics-and-pneumatics' },
    anker: { da: 'hydraulik-og-pneumatik', en: 'hydraulics-and-pneumatics' },
    navn: { da: 'Hydraulik og pneumatik', en: 'Hydraulics and pneumatics' },
    dato: hydraulikPneumatik.dato,
    opgaver: hydraulikPneumatik.opgaver,
    raekker: (['opus56', 'opus55', 'sonnet55'] as const).map((m) => ({
      navn: hydraulikPneumatik.modeller[m], procent: hpProcent(hydraulikPneumatik.rigtigeSvar[m], hydraulikPneumatik.svar),
    })),
    vilkaar: {
      da: 'Symboler, diagrammer, beregninger og forklaringer. Næsten intet om pneumatik.',
      en: 'Symbols, diagrams, calculations and explanations. Almost nothing on pneumatics.',
    },
    pasPaa: {
      da: 'Den kan give et symbol navnet på en anden ventil, som gør noget helt andet.',
      en: 'It may give a symbol the name of another valve that does something quite different.',
    },
  },
  {
    id: 'forbraendingsmotorer',
    slug: { da: 'forbraendingsmotorer', en: 'internal-combustion-engines' },
    anker: { da: 'forbraendingsmotorer', en: 'internal-combustion-engines' },
    navn: { da: 'Forbrændingsmotorer', en: 'Internal combustion engines' },
    dato: forbraendingsmotorer.dato,
    opgaver: forbraendingsmotorer.opgaver,
    raekker: [
      { navn: forbraendingsmotorer.modeller.opus, procent: forbraendingsmotorer.rigtige.opus.alle },
      { navn: forbraendingsmotorer.modeller.sonnet, procent: forbraendingsmotorer.rigtige.sonnet.alle },
    ],
    vilkaar: {
      da: 'Næsten kun regneopgaver, med kurverne vedlagt og formler i nogle af dem.',
      en: 'Almost only calculation tasks, with the curves included and formulas in some of them.',
    },
    pasPaa: {
      da: 'Den kan regne den forkerte virkningsgrad ud, fordi "termisk" bruges om to ting.',
      en: 'It may calculate the wrong efficiency, because "thermal" is used for two things.',
    },
  },
  {
    id: 'centrifugalpumper',
    slug: { da: 'centrifugalpumper', en: 'centrifugal-pumps' },
    anker: { da: 'centrifugalpumper', en: 'centrifugal-pumps' },
    navn: { da: 'Centrifugalpumper', en: 'Centrifugal pumps' },
    dato: centrifugalpumper.dato,
    opgaver: centrifugalpumper.opgaver,
    raekker: [
      { navn: centrifugalpumper.modeller.opus, procent: centrifugalpumper.rigtige.opus.alle },
      { navn: centrifugalpumper.modeller.sonnet, procent: centrifugalpumper.rigtige.sonnet.alle },
    ],
    vilkaar: {
      da: 'Øvelsesopgaver med kurverne vedlagt, kørt én gang pr. model.',
      en: 'Practice tasks with the curves included, run once per model.',
    },
    pasPaa: {
      da: 'Den kan regne en pumpe alt for lille, fordi den ikke bruger alle opgavens oplysninger.',
      en: 'It may size a pump far too small because it does not use all the information in the task.',
    },
  },
  {
    id: 'elektroteknik',
    slug: { da: 'elektroteknik', en: 'electrical-engineering' },
    anker: { da: 'elektroteknik', en: 'electrical-engineering' },
    navn: { da: 'Elektroteknik', en: 'Electrical engineering' },
    dato: elektroteknik.dato,
    opgaver: elektroteknik.opgaver,
    raekker: [
      { navn: elektroteknik.modeller.opus, procent: elektroteknik.rigtige.opus.alle },
      { navn: elektroteknik.modeller.sonnet, procent: elektroteknik.rigtige.sonnet.alle },
    ],
    vilkaar: {
      da: 'Eksamensopgaver med store, udklippede figurer. Tegneopgaver er ikke rettet.',
      en: 'Exam tasks with large, cropped figures. Drawing questions are not marked.',
    },
    pasPaa: {
      da: 'Den kan tro, at en belastning på en brudt fase er strømløs, selv om strømmen stadig løber.',
      en: 'It may think a load on a broken phase carries no current, although the current is still running.',
    },
  },
  {
    id: 'energiforsyning',
    slug: { da: 'anlaeg-til-energiforsyning', en: 'energy-supply-plants' },
    anker: { da: 'anlaeg-til-energiforsyning', en: 'energy-supply-plants' },
    navn: { da: 'Anlæg til energiforsyning', en: 'Energy supply plants' },
    dato: energiforsyning.dato,
    opgaver: energiforsyning.opgaver,
    raekker: [
      { navn: energiforsyning.modeller.opus, procent: energiforsyning.rigtige.opus.alle },
      { navn: energiforsyning.modeller.sonnet, procent: energiforsyning.rigtige.sonnet.alle },
    ],
    vilkaar: { da: 'Opgaver om varme og kraftvarme, løst uden damptabel.', en: 'Tasks on heat and combined heat and power, solved without steam tables.' },
    pasPaa: {
      da: 'Den kan glemme en varmestrøm i energibalancen, og svaret ser stadig rimeligt ud.',
      en: 'It may leave a heat flow out of the energy balance, and the answer still looks reasonable.',
    },
  },
  {
    id: 'elinstallationer',
    slug: { da: 'elektriske-installationer', en: 'electrical-installations' },
    anker: { da: 'el-installationer', en: 'electrical-installations' },
    navn: { da: 'Elektriske installationer', en: 'Electrical installations' },
    dato: elInstallationer.dato,
    opgaver: elInstallationer.opgaver,
    raekker: [
      { navn: elInstallationer.opus56.navn, procent: elInstallationer.opus56.uden },
      { navn: elInstallationer.modeller.opus, procent: elInstallationer.rigtige.opus.uden },
      { navn: elInstallationer.modeller.sonnet, procent: elInstallationer.rigtige.sonnet.uden },
    ],
    vilkaar: {
      da: 'Hjemmeopgaver, hvor den manglede kataloger, kurver og skolens regneregler.',
      en: "Homework tasks where it lacked catalogues, curves and the school's calculation rules.",
    },
    pasPaa: {
      da: 'Den kan svare "ok" ud fra et gæt om, hvor hurtigt en sikring slår fra.',
      en: 'It may answer "ok" based on a guess about how fast a fuse trips.',
    },
  },
];

/** Små prøver, der ikke er en måling af et fag. Lagt på hylden 2026-12-29 (README.md, "På hylden"): de er ikke med i MAALING_SIDER, så de får ingen side. */
export const PROEVER: MaalingInfo[] = [
  {
    id: 'fejlfinding',
    slug: { da: 'fejlfinding', en: 'troubleshooting' },
    navn: { da: 'Fejlfinding', en: 'Troubleshooting' },
    opgaver: fejlfinding.opgaver,
    beskrivelse: {
      da: `Kan AI vurdere en maskine ud fra aflæsninger? En lille prøve med ${fejlfinding.opgaver} opgaver, og hvor den er farlig.`,
      en: `Can AI judge a machine from its readings? A small trial with ${fejlfinding.opgaver} tasks, and where it is dangerous.`,
    },
  },
];

/** Alle sider under /maalinger/. */
export const MAALING_SIDER: MaalingInfo[] = MAALINGER;

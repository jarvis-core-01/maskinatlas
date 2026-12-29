// Værkstedet (/vaerkstedet/): det, der er planlagt, det, der bliver bygget på, og det, der senest er gået live.
// Opdatér filen i samme commit som arbejdet: flyt et punkt til `vaerksted`, når det går i gang, og til `iDrift`, når
// det er live. Ingen datoer på det, der ikke er færdigt: siden lover ikke, hvornår noget kommer.
// Skriv kun det, der må udgives: intet fra Maskinrummet og ingen tabelværdier fra DS/HD 60364, heller ikke som plan.
// Hvert punkt har også en engelsk tekst (en) til /en/workshop/; mangler den, stopper bygget.

export interface Projekt {
  titel: string;
  tekst: string;
  /** Hvilken slags materiale det er, vist som et lille mærke på kortet. */
  slags: string;
  en: { titel: string; tekst: string; slags: string };
}

export interface Leveret {
  /** ÅÅÅÅ-MM-DD, den dag det gik live. */
  dato: string;
  titel: string;
  /** En dansk adresse på sitet; den engelske side bruger samme afsnit under /en/. */
  href?: string;
  en: { titel: string };
}

export const tegnebraet: Projekt[] = [
  {
    titel: "Samme målinger med andre AI'er",
    tekst: "De samme opgaver med fx ChatGPT og Gemini, og igen, når der kommer nye modeller. Alle får de samme opgaver og den samme bedømmer.",
    slags: 'Måling',
    en: {
      titel: 'The same benchmarks with other AIs',
      tekst: 'The same tasks with, for example, ChatGPT and Gemini, and again when new models arrive. All get the same tasks and the same grader.',
      slags: 'Benchmark',
    },
  },
  {
    titel: 'Flere formler', tekst: 'Matematik, fysik, økonomi, energi og skib.', slags: 'Formler',
    en: { titel: 'More formulas', tekst: 'Mathematics, physics, economics, energy and ships.', slags: 'Formulas' },
  },
  {
    titel: 'Flere begreber', tekst: 'Ledelse, lovgivning, økonomi og metode.', slags: 'Begreber',
    en: { titel: 'More concepts', tekst: 'Management, legislation, economics and methodology.', slags: 'Concepts' },
  },
  {
    titel: 'Opslagstabeller',
    tekst: 'Materialer, friktion, ruhed, tabskoefficienter (ζ), brændsler og bolte, med kilde.',
    slags: 'Tabeller',
    en: { titel: 'Reference tables', tekst: 'Materials, friction, roughness, loss coefficients (ζ), fuels and bolts, with sources.', slags: 'Tables' },
  },
  {
    titel: 'Flere anlæg', tekst: 'Tanken under Fasediagram er det første anlæg af komponenterne. Det næste kan være et hydraulik- eller køleanlæg.', slags: 'Modeller',
    en: { titel: 'More plants', tekst: 'The tank under Sequence chart is the first plant made of the components. The next could be a hydraulic or refrigeration system.', slags: 'Models' },
  },
];

/** `{antal}` erstattes med antallet af komponentmodeller på sitet. */
export const vaerksted: Projekt[] = [
  {
    titel: 'En skill, der tegner P&ID',
    tekst:
      "Scott Duncans open source P&ID-generator, testet på tre opgaver fra faget, med og uden skill. Den kommer på siden, når den tegner bedre end AI'en alene. I dag trækker de amerikanske enheder og symboler ned.",
    slags: 'Skill',
    en: {
      titel: 'A skill that draws P&IDs',
      tekst: "Scott Duncan's open source P&ID generator, tested on three tasks from the field, with and without the skill. It comes on the site when it draws better than the AI on its own. Today the American units and symbols pull it down.",
      slags: 'Skill',
    },
  },
  {
    titel: 'Flere vektordiagrammer',
    tekst:
      '1-faset R, L og C, fasekompensering, spændingsfald, transformer, synkrongenerator og asynkronmotor, og kortslutninger og afbrudte faser i 3-faset.',
    slags: 'Værktøj',
    en: {
      titel: 'More phasor diagrams',
      tekst: 'Single-phase R, L and C, power factor correction, voltage drop, transformer, synchronous generator and induction motor, and short circuits and open phases in three-phase systems.',
      slags: 'Tool',
    },
  },
  {
    titel: 'ELAU-værktøjer',
    tekst:
      'Regnere til el-opgaver trin for trin: kabel og sikring, kortslutning og fejlbeskyttelse. Tabelværdierne fra DS/HD 60364 må ikke ligge her, så dem slår du selv op.',
    slags: 'Regner',
    en: {
      titel: 'Electrical installation tools (ELAU)',
      tekst: 'Step-by-step calculators for electrical tasks: cable and fuse, short circuit and fault protection. The table values from DS/HD 60364 may not be published here, so you look them up yourself.',
      slags: 'Calculator',
    },
  },
  {
    titel: 'Flere komponentmodeller',
    tekst: '{antal} skitser i 3D indtil nu. De er ikke færdige, og der kan være fejl i dem.',
    slags: 'Modeller',
    en: { titel: 'More component models', tekst: '{antal} sketches in 3D so far. They are not finished and may contain errors.', slags: 'Models' },
  },
];

/** Nyeste først. Siden viser de 8 nyeste; resten står i historikken på GitHub. */
export const iDrift: Leveret[] = [
  { dato: '2026-12-29', titel: 'En tank i 3D, der kører efter det fasediagram, man tegner', href: '/fasediagram/', en: { titel: 'A tank in 3D that runs on the sequence chart you draw' } },
  { dato: '2026-12-29', titel: 'Målinger: Hydraulik og pneumatik, 19 opgaver med symboler, diagrammer og beregninger', href: '/maalinger/', en: { titel: 'Benchmarks: Hydraulics and pneumatics, 19 tasks with symbols, diagrams and calculations' } },
  { dato: '2026-12-29', titel: 'PID-simulator: aflæs et trinsvar, indstil regulatoren, og kør sløjfen selv', href: '/pid-simulator/', en: { titel: 'PID simulator: read a step response, tune the controller and run the loop yourself' } },
  { dato: '2026-12-29', titel: 'Fasediagram: skriv faserne, kør sekvensen, og få ladderprogrammet', href: '/fasediagram/', en: { titel: 'Sequence chart: write the phases, run the sequence and get the ladder program' } },
  { dato: '2026-12-29', titel: "Målinger: en lille prøve i fejlfinding, hvor AI'en skal vurdere en maskine ud fra aflæsninger", href: '/maalinger/', en: { titel: 'Benchmarks: a small trial in troubleshooting, where the AI has to judge a machine from its readings' } },
  { dato: '2026-12-28', titel: 'Målinger: Forbrændingsmotorer, 27 opgaver løst tre gange af hver model', href: '/maalinger/', en: { titel: 'Benchmarks: Internal combustion engines, 27 tasks solved three times by each model' } },
  { dato: '2026-12-28', titel: 'Målinger: Centrifugalpumper, 30 opgaver med kurverne vedlagt', href: '/maalinger/', en: { titel: 'Benchmarks: Centrifugal pumps, 30 tasks with the curves included' } },
  { dato: '2026-12-28', titel: 'AI-skill til elektriske installationer: et regneprogram med de danske regneregler, prøvet på 89 tal fra løste opgaver og autorisationsprøver', href: '/skills/', en: { titel: 'AI skill for electrical installations: a calculation program with the Danish rules, checked against 89 numbers from solved problems and authorisation exams' } },
  { dato: '2026-12-28', titel: 'Mine projekter: det, jeg har bygget til hverdagen, faget og studiet', href: '/projekter/', en: { titel: 'My projects: what I have built for everyday life, the field and my studies' } },
  { dato: '2026-12-28', titel: 'Kortere menu med opslagsværket samlet ét sted, og en side til hvert fag under Målinger', href: '/maalinger/', en: { titel: 'A shorter menu with the reference section in one place, and a page for each subject under Benchmarks' } },
  { dato: '2026-12-28', titel: 'Alle 3D-modeller på én side, delt efter fag og med et felt at søge i', href: '/modeller/', en: { titel: 'All 3D models on one page, by subject and with a search field' } },
  { dato: '2026-12-28', titel: 'Målinger: Opus 5.6 i Elektriske installationer, og rettede tal for faget', href: '/maalinger/', en: { titel: 'Benchmarks: Opus 5.6 in Electrical installations, and corrected numbers for the subject' } },
  { dato: '2026-12-23', titel: 'Målinger: Elektroteknik, 31 eksamensopgaver', href: '/maalinger/', en: { titel: 'Benchmarks: Electrical engineering, 31 exam tasks' } },
  { dato: '2026-12-23', titel: 'Målinger: Anlæg til energiforsyning, 12 opgaver løst uden damptabel', href: '/maalinger/', en: { titel: 'Benchmarks: Energy supply plants, 12 tasks solved without steam tables' } },
  { dato: '2026-12-22', titel: "Målinger: hvad AI kan og ikke kan i maskinmesterens fag, og hvor den er farlig, først i Elektriske installationer", href: '/maalinger/', en: { titel: 'Benchmarks: what AI can and cannot do in the marine engineering subjects, and where it is dangerous, starting with Electrical installations' } },
  { dato: '2026-12-16', titel: 'Den første skill, som andre har lavet: stofdata med CoolProp, testet i 48 kørsler med og uden skill og vist som grafer', href: '/skills/', en: { titel: 'The first skill made by someone else: fluid properties with CoolProp, tested in 48 runs with and without the skill and shown as graphs' } },
  { dato: '2026-12-16', titel: 'Den første vagt: regnevagten sender Claudes svar tilbage, når et resultat ikke kan regnes efter', href: '/skills/', en: { titel: "The first guard: the calculation guard sends Claude's answer back when a result cannot be checked" } },
  { dato: '2026-12-15', titel: "Tjeklisten for, hvornår en skill kommer med, også skills lavet af andre", href: '/skills/', en: { titel: 'The checklist for when a skill gets in, including skills made by others' } },
  { dato: '2026-12-15', titel: 'AI-skills ordnet efter arbejdsopgave, med en side til hver skill og de opgaver, den er testet på', href: '/skills/', en: { titel: 'AI skills sorted by task, with a page for each skill and the tasks it is tested on' } },
  { dato: '2026-12-11', titel: 'Maskinatlas som app til Android, der også virker uden internet', href: '/app/', en: { titel: 'Machine Atlas as an Android app that also works without internet' } },
  { dato: '2026-12-10', titel: 'Vektordiagram for 3-faset belastning: strømmene tegnet i spændingstrekanten', href: '/vektordiagram/', en: { titel: 'Phasor diagram for three-phase loads: the currents drawn in the voltage triangle' } },
  { dato: '2026-12-09', titel: 'Maskinatlas på engelsk: hele sitet som Machine Atlas under /en/', href: '/', en: { titel: 'Machine Atlas in English: the whole site under /en/' } },
  { dato: '2026-12-08', titel: '23 nye komponentmodeller, bl.a. regulator, CP-propel og ottomotor', href: '/modeller/', en: { titel: '23 new component models, including a governor, a CP propeller and a spark-ignition engine' } },
  { dato: '2026-12-08', titel: 'Stoftabeller: T-s-diagram for kølemidlerne, ikke kun for vand', href: '/stoftabeller/', en: { titel: 'Property tables: T-s chart for the refrigerants, not only for water' } },
  { dato: '2026-12-08', titel: '11 nye komponentmodeller, bl.a. separator, styremaskine og udstødskedel', href: '/modeller/', en: { titel: '11 new component models, including a separator, steering gear and an exhaust gas boiler' } },
  { dato: '2026-12-08', titel: 'Forsiden: rækker med modeller, man kan swipe i', href: '/', en: { titel: 'Front page: rows of models you can swipe through' } },
  { dato: '2026-12-07', titel: 'Stoftabeller: slå en tilstand op og se den som en prik i log p-h-diagrammet', href: '/stoftabeller/', en: { titel: 'Property tables: look up a state and see it as a dot in the log p-h chart' } },
  { dato: '2026-12-07', titel: 'Formler: knap, der kopierer en formel til Mathcad Prime', href: '/formler/', en: { titel: 'Formulas: a button that copies a formula to Mathcad Prime' } },
  { dato: '2026-12-07', titel: 'El og automation: formler, begreber og el-fagene', href: '/fag/', en: { titel: 'Electrical and automation: formulas, concepts and the electrical subjects' } },
  { dato: '2026-12-07', titel: 'Søgning uden LaTeX-kode i resultaterne', href: '/soeg/', en: { titel: 'Search without LaTeX code in the results' } },
  { dato: '2026-12-07', titel: 'Skitser i 3D af komponenter', href: '/modeller/', en: { titel: 'Sketches of components in 3D' } },
  { dato: '2026-12-07', titel: 'Repoet er offentligt: alt materialet kan hentes på GitHub', en: { titel: 'The repository is public: all the material can be downloaded on GitHub' } },
];

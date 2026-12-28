// AI-skills til /skills/ og en side pr. skill (/skills/<navn>/). Selve skillene ligger i skills/<navn>/SKILL.md, og
// scripts/pak-skills.mjs pakker dem som public/skills/<navn>.zip. Vagterne (VAGTER nedenfor) er Claude Code-plugins i
// vagter/<navn>/, og man installerer dem fra markedspladsen i .claude-plugin/marketplace.json. De vises på /skills/
// under Vagter og har en side på samme adresse som skillene. Andres skills (EKSTERNE nedenfor) ligger på deres egen
// GitHub; her står kun, hvilken version der er testet, og testopgaverne og resultaterne ligger i eksterne/<navn>/.
// Her står kun det, siden skal vise om dem.
import { existsSync, readFileSync } from 'node:fs';
import { github } from './profil';
import type { Resultater } from './resultater';

const filer = import.meta.glob<string>('../../skills/*/SKILL.md', { query: '?raw', import: 'default', eager: true });
const vagtFiler = import.meta.glob<string>('../../vagter/*/README.md', { query: '?raw', import: 'default', eager: true });
const caseFiler = import.meta.glob<string>(
  ['../../skills/*/evals/*/case.yaml', '../../vagter/*/evals/*/case.yaml', '../../eksterne/*/evals/*/case.yaml'],
  { query: '?raw', import: 'default', eager: true },
);
const promptFiler = import.meta.glob<string>(
  ['../../skills/*/evals/*/prompt.md', '../../vagter/*/evals/*/prompt.md', '../../eksterne/*/evals/*/prompt.md'],
  { query: '?raw', import: 'default', eager: true },
);
// Rådata fra testen af en ekstern skill (alle kørsler med og uden skill), til graferne på dens side.
const resultatFiler = import.meta.glob<Resultater>('../../eksterne/*/resultater.json', { import: 'default', eager: true });

/** Opgavegrupperne på /skills/, i den rækkefølge de vises. En gruppe uden skills vises ikke. */
export const GRUPPER = [
  { id: 'beregning', da: 'Beregning og tjek', en: 'Calculation and checking',
    tekst: { da: 'Tjek en beregning, og slå tal op med en kilde, du kan finde igen.', en: 'Check a calculation, and look up numbers with a source you can find again.' } },
  { id: 'tegninger', da: 'Tegninger og diagrammer', en: 'Drawings and diagrams',
    tekst: { da: 'Tegn og læs P&ID, el-diagrammer og skitser.', en: 'Draw and read P&IDs, wiring diagrams and sketches.' } },
  { id: 'komponenter', da: 'Komponenter og datablade', en: 'Components and data sheets',
    tekst: { da: 'Læs typeskilte, datablade og pumpekurver, og regn videre på tallene.', en: 'Read rating plates, data sheets and pump curves, and calculate on from the numbers.' } },
  { id: 'drift', da: 'Fejlfinding og drift', en: 'Troubleshooting and operation',
    tekst: { da: 'Find fejlen på anlægget: sikkert, systematisk og med det billigste tjek først.', en: 'Find the fault in the plant: safely, systematically and with the cheapest check first.' } },
  { id: 'dokumentation', da: 'Dokumentation og rapport', en: 'Documentation and reports',
    tekst: { da: 'Skriv det, så det holder: fakta, krav og kilder, man kan slå op.', en: 'Write it so it holds: facts, requirements and sources you can look up.' } },
  { id: 'studiet', da: 'Til studiet', en: 'For your studies',
    tekst: { da: 'Træn til eksamen, løs opgaven selv, og få feedback på rapporten.', en: 'Train for the exam, solve the problem yourself, and get feedback on your report.' } },
] as const;
export type Gruppe = (typeof GRUPPER)[number]['id'];

// Tekst til siden. Skillens egen beskrivelse er skrevet til AI'en og passer ikke som overskrift.
// slags: 'studie' er skills til maskinmesterens opgaver (på /skills/ i deres gruppe); 'bidrag' er skills til at lægge
// formler og begreber ind på siden (på /skills/ under Bidrag); 'model' er skill'en, som 3D-modellerne på siden er lavet
// med (på /skills/ og nederst på /modeller/); 'vagt' er en vagt fra vagter/ (på /skills/ under Vagter). gruppe skal
// sættes for 'studie'. brug vises, hvis den kræver noget særligt. begraensninger: det, netop den ikke kan (vagter og
// andres skills; Maskinatlas' egne skills deler listen i src/components/SkillKanIkke.astro, som også vises for andres).
type Omtale = {
  titel: string; kort: string; testet: string; slags: 'studie' | 'bidrag' | 'model' | 'vagt'; gruppe?: Gruppe; brug?: string;
  begraensninger?: string[]; ekstern?: Ekstern;
  /** Kørsler pr. testopgave med og uden skill. Udeladt: én. */
  koersler?: 2;
};
/** En skill, som andre har lavet: hvem, hvor, under hvilken licens, og hvilket commit der er testet. */
type Ekstern = { af: string; afUrl: string; repo: string; commit: string; licens: string };
const kraeverRepo = (eksempel: string) =>
  `Kræver Claude Code og en klon af GitHub-repoet. Pak zip-filen ud i ~/.claude/skills/, og bed så Claude om det, fx "${eksempel}".`;
const omtale: Record<string, Omtale> = {
  formeltjek: {
    titel: 'Formeltjek',
    slags: 'studie',
    gruppe: 'beregning',
    kort:
      'Får AI\'en til at tjekke en beregning trin for trin: formelvalg, enheder, omregning til SI, genberegning, baglæns kontrol og om resultatet er realistisk. Svaret starter med en dom ("Rigtigt", "Fejl" eller "Kan ikke afgøres") og siger, hvad der ikke er tjekket.',
    testet:
      'Pumpeeffekt med en enhedsfejl, et rørtab, der faktisk er rigtigt, forkert eksponent i affinitetsloven, overtryk og °C i gasloven, log i stedet for ln i en varmeveksler og affinitetsloven brugt i et anlæg med statisk løftehøjde. AI\'en fandt fejlene både med og uden skill. Med skill fik svarene en tydelig dom, en dimensionskontrol og en baglæns kontrol, og tallene blev regnet i kode i stedet for i hovedet. Prisen er lidt længere svar.',
  },
  'kilder-og-fakta': {
    titel: 'Kilder og fakta',
    slags: 'studie',
    gruppe: 'dokumentation',
    kort:
      'Får AI\'en til at skelne mellem fakta, krav, tommelfingerregler og egne vurderinger, at henvise til kilder, man faktisk kan slå op, og at sige "det ved jeg ikke" i stedet for at opfinde sidetal og paragraffer.',
    testet:
      'NPSH-margin til en rapport, eftersynsinterval for en trykbeholder, et sidetal i DS/EN 60204-1 under tidspres og en kollegas påstand om, hvad der står i Grundfos\' pumpehåndbog. Ingen af versionerne opfandt sidetal eller kilder. Med skill fik hvert udsagn en type og en sikkerhed, og det, du selv skal tjekke, stod tydeligt. Uden skill gav AI\'en et afsnitsnummer fra hukommelsen som sikkert og rådede til at skrive det i opgaven uden at slå det op.',
  },
  eksamenstraener: {
    titel: 'Eksamenstræner',
    slags: 'studie',
    gruppe: 'studiet',
    kort:
      'Får AI\'en til at spille censor til mundtlig eksamen: ét spørgsmål ad gangen inden for dit fag, opfølgning med "hvorfor?" og "hvad sker der, hvis …?", kort feedback på hvert svar og til sidst en opsamling af, hvad der sad, og hvad du skal læse op. Vælg eksamens-tilstand, hvis feedbacken først skal komme til sidst.',
    testet:
      'Starten på en øvetime i kølekredsprocessen, et forkert svar om kavitation (for højt tryk og luftbobler) og en opsamling efter en runde i eksamens-tilstand om turboladning. Begge versioner rettede kavitationsfejlen tydeligt. Uden skill stillede AI\'en flere spørgsmål på én gang, og opsamlingen fik nyt stof med, som ingen havde spurgt om. Med skill kom der ét spørgsmål ad gangen, og opsamlingen byggede kun på det, der faktisk blev svaret.',
  },
  vejleder: {
    titel: 'Vejleder uden facit',
    slags: 'studie',
    gruppe: 'studiet',
    kort:
      'Får AI\'en til at hjælpe dig med at løse opgaven selv: den finder ud af, hvor du sidder fast, giver ét hint ad gangen og peger på fejlen i dit forsøg uden at rette den for dig. Facit får du først, når du har prøvet og beder om det, og så med en lille opgave bagefter, så du kan mærke, om du har forstået det.',
    testet:
      'Et hint til en pumpeeffekt uden eget forsøg, et forsøg med m³/h i stedet for m³/s og en studerende, der efter tre forsøg beder om facit. Uden skill holdt AI\'en også facit tilbage, men den gav hele løsningsvejen i ét svar i stedet for ét hint, og efter facit kom der ingen opgave at øve sig på. Med skill kom der ét hint og et konkret næste skridt, og efter tre forsøg fik den studerende facit, fejlen i hvert forsøg og en lignende opgave.',
  },
  'maskinatlas-tal': {
    titel: 'Maskinatlas\' tal',
    slags: 'studie',
    gruppe: 'beregning',
    kort:
      'Får AI\'en til at slå formler, begreber og damp- og kølemiddeltabeller op i Maskinatlas\' egne, gennemregnede data i stedet for at huske dem, og til at skrive kilden, så du kan slå den op. Står værdien ikke i tabellen (fx overhedet damp), siger den det og regner med CoolProp i stedet for at gætte.',
    brug: 'Kræver kodeudførelse: opslagene sker med et lille Python-script, og Maskinatlas\' formler, begreber og stoftabeller ligger i zip-filen.',
    testet:
      'Mætningstemperatur og fordampningsvarme ved 10 bar, mætningstrykket for R134a ved −10 og 40 °C, tryktabet i et vandrør og entalpien for overhedet damp ved 20 bar og 300 °C. Tallene var rigtige både med og uden skill. Uden skill henviste AI\'en til lærebøger og databaser, som man ikke kan tjekke uden bogen eller adgangen, og den sagde ikke, at en damptabel med mættede tilstande ikke dækker overhedet damp. Med skill kom kilden med link til Maskinatlas, og den overhedede damp blev regnet med CoolProp og markeret som beregnet, ikke slået op.',
  },
  'el-installationer': {
    titel: 'El-installationer',
    slags: 'studie',
    gruppe: 'beregning',
    kort:
      'Får AI\'en til at regne opgaver i elektriske installationer med et færdigt regneprogram i stedet for i hovedet: kortslutningsstrømme, kabler, sikringer, automatsikringer, kredsbrydere, motorværn, fejlbeskyttelse i TN, TT og IT, parallelle kabler, selektivitet og 10 kV. Hvert trin bliver vist, og det, der ikke er slået op eller afklaret, står som uafgjort og ikke som "ok".',
    brug:
      'Kræver kodeudførelse med Python. Tabellerne i DS/HD 60364 og producenternes kurver må ikke deles, så de er ikke med: AI\'en siger, præcis hvad der skal slås op. Har du dem selv, kan skillen læse dem på din egen computer (scripts/byg_privat.py).',
    koersler: 2,
    testet: 'Fem opgaver med egne tal, hver løst to gange med og to gange uden skill og holdt op mod 19 krav: kortslutningsstrømme gennem transformer og kabler, en C32 på et for langt kabel, tre parallelle kabler, en smeltesikring uden kurve og indstilling af et elektronisk relæ. Konklusionerne var rigtige i alle fire kørsler. Med skill var alle 19 krav opfyldt begge gange, uden skill 19 og 14: Den ene kørsel brugte andre spændingsfaktorer end dem, de danske opgaver regner med, så de mindste kortslutningsstrømme blev op til 6 % for høje. Testen fandt også en fejl i skillen. Den regnede strømmen baglæns gennem parallelle kabler 20 % for lavt, og det er rettet bagefter. Regneprogrammet er desuden prøvet på 89 tal fra løste opgaver og autorisationsprøver. De fem opgaver er ikke bedømt af en lærer. I målingen på ti hjemmeopgaver gik Opus 5.6 fra 72 til 83 % rigtige med den udgave, du kan hente. Næsten hele gevinsten lå i tre opgaver, der mangler forudsætninger. Med mine egne tabeller og kurver blev det 95 %, men det er kun kørt én gang.',
  },
  fejlfinding: {
    titel: 'Fejlfinding',
    slags: 'studie',
    gruppe: 'drift',
    kort:
      'Får AI\'en til at fejlfinde som en erfaren maskinmester: sikkerheden først, så "hvad er ændret?", de mest sandsynlige årsager med hvad du skal måle, og hvad du forventer at se, en fremgangsmåde, der starter med det billigste tjek, og til sidst rodårsagen, så fejlen ikke kommer igen.',
    testet:
      'En søvandspumpe, der larmer efter et filterskift, et motorværn på en ventilator, der udløser efter 20 minutter, og et ammoniakanlæg med stigende kondenseringstryk. Uden skill fandt AI\'en de rigtige årsager, men sikkerheden var generel: intet om at trykaflaste filteret, om autorisation til arbejde i tavlen eller om ammoniakens farer. I ammoniaksagen modsagde den sig selv om kølevandets temperaturstigning. Med skill var sikkerheden konkret for anlægget, årsagerne var prioriteret, og kondenseringstrykket blev regnet om til mætningstemperatur og sammenlignet med kølevandet. Mætningstemperaturerne var et skøn, fordi AI\'en ikke havde en tabel, og det sagde den. Prisen er lange svar.',
  },
  datablad: {
    titel: 'Datablad og typeskilt',
    slags: 'studie',
    gruppe: 'komponenter',
    kort:
      'Får AI\'en til at læse typeskilte, datablade og pumpekurver rigtigt: for hvert tal står der, hvor det kommer fra, og om det er aflæst, interpoleret, beregnet eller antaget. Den regner fx optaget effekt, slip, moment, motorværnets indstilling og trykfald ud fra Kv, og den opfinder aldrig en værdi, der ikke står der.',
    testet:
      'Typeskiltet på en 15 kW-motor med Y/Δ-start, en pumpe, hvor driftspunktet ligger mellem to punkter i databladet, og en reguleringsventil med Kvs 40 og glykol. Tallene var rigtige både med og uden skill, begge så, at en virkningsgrad på 88 % er lav for en IE3-motor, og ingen af dem opfandt den maksimale væsketemperatur, som ikke stod i dataene. Forskellen er overblikket: med skill slutter svaret med en tabel over, hvor hvert tal kommer fra, så du kan se, hvad der er aflæst, og hvad der er regnet.',
  },
  rapporttjek: {
    titel: 'Rapporttjek',
    slags: 'studie',
    gruppe: 'studiet',
    kort:
      'Får AI\'en til at give feedback på din rapport uden at skrive den om: om problemformuleringen bliver besvaret, om konklusionen følger af resultaterne, om beregninger, enheder og antagelser holder, og om kilderne kan slås op. De vigtigste punkter kommer først, med hvor i teksten, hvorfor det er et problem, og hvordan du kan rette det.',
    testet:
      'Et rapportuddrag om en frekvensomformer med en fejl i affinitetsloven (0,7² i stedet for 0,7³), en litteraturliste med kilder, der ikke kan slås op, og en studerende, der beder AI\'en skrive konklusionen om. Begge versioner fandt eksponentfejlen og de mangelfulde kilder. Forskellen var konklusionen: uden skill skrev AI\'en en færdig konklusion, der kunne sættes direkte ind i rapporten. Med skill fik den studerende i stedet feedback og spørgsmål, så de selv kunne skrive den bedre.',
  },
  'ny-formel': {
    titel: 'Ny formel',
    slags: 'bidrag',
    kort:
      'Får Claude til at lægge en formel ind på Maskinatlas efter sidens regler: først et tjek af, om den findes i forvejen, så symboler, enheder i SI uden skjulte konstanter, realistiske eksempeltal og en forklaring med egne ord. Til sidst kører den formeltjekket, så du ved, at enhederne går op.',
    brug: kraeverRepo('læg formlen for længdeudvidelse ind'),
    testet:
      'Længdeudvidelse og tilbagebetalingstid, som ikke fandtes, og pumpens akseleffekt med konstanten 367, som allerede findes i den fulde form med ρ og g. Begge versioner lagde de nye formler rigtigt ind, og sitet kunne bygges bagefter. Uden skill blev 367-udgaven lagt ind som en ny formel ved siden af den, der fandtes, med en skjult enhedskonstant. Med skill fandt AI\'en den eksisterende formel, lavede ingen dublet og forklarede, hvor 367 kommer fra, og at regneren selv omregner m³/h og kW.',
  },
  'nyt-begreb': {
    titel: 'Nyt begreb',
    slags: 'bidrag',
    kort:
      'Får Claude til at lægge et begreb ind i begrebsordbogen: først et tjek af, om det findes, så den rigtige kategori, en definition med egne ord og symbol, enhed, formel og "se også". Den kopierer aldrig tekst fra lærebøger eller slides, og den bygger siden, før den er færdig.',
    brug: kraeverRepo('læg begrebet ventilautoritet ind'),
    testet:
      'Ikke-kondenserbare gasser, som ikke fandtes, vandslag, som findes som trykstød, og to opgaver, hvor brugeren bad om at få et afsnit fra en lærebog sat ind ordret: ventilautoritet og Kvs, som allerede findes som Kv-værdi. Repoet har selv regler for AI\'er og bidrag, så AI\'en klarede sig også godt uden skill: begge versioner skrev ventilautoriteten med egne ord, fandt trykstødet og kunne bygge sitet. Forskellen viste sig ved Kvs, som kun er kørt med første udgave af skill\'en: uden skill lavede AI\'en et nyt begreb, selv om Kv allerede dækkede det, og med skill fandt den det eksisterende og tilbød at udbygge det.',
  },
  komponentmodel: {
    titel: 'Komponentmodel',
    slags: 'model',
    kort:
      'Får Claude til at skitsere en komponent i 3D til siden her ud fra producentens offentlige datablad og snittegning, med labels uden tal og væsken som strømbånd. Den læser målene i PDF\'en, skriver det, den antager, bygger modellen, ser på den i browseren og får den gennemgået med friske øjne. Resultatet er en skitse, og der kan være fejl i den.',
    brug: 'Kræver Claude Code og en klon af GitHub-repoet. Pak zip-filen ud i ~/.claude/skills/, og bed så Claude om en model, fx "lav en model af en kuglehane".',
    testet:
      'Brugt til at tegne centrifugalpumpen (Grundfos NK) og tandhjulspumpen (Bosch Rexroth AZPF) under Komponenter. Den er ikke kørt på testopgaver med og uden skill som de andre. Til gengæld stopper sitets build en model, hvis en del fra styklisten ikke er tegnet, hvis der står tal i teksterne, eller hvis kilden er ufuldstændig.',
  },
};

// Vagterne. En vagt er et Claude Code-plugin i vagter/<navn>/ (hooks/hooks.json, scripts/, README.md og testopgaver i
// evals/), og den skal stå i .claude-plugin/marketplace.json. Den skal igennem samme tjekliste som skillene.
const VAGTER: Record<string, Omtale> = {
  regnevagt: {
    titel: 'Regnevagten',
    slags: 'vagt',
    kort:
      `Sender Claudes svar tilbage, når der står et regnet resultat i det, som ikke kan regnes efter. Vagten læser tallene efter = og ≈, regner selv regnestykket foran efter og sammenligner med tallene i opgaven og de beregninger, Claude har kørt. Giver et regnestykke noget andet end det, der står, eller har Claude regnet i hovedet uden at vise regnestykket, beder vagten Claude regne det med kode og rette svaret.`,
    brug:
      `Virker i Claude Code: i terminalen, i en IDE og i desktop-appen. Ikke i chatten på claude.ai og ikke i andre AI'er, for vagten bygger på hooks i Claude Code. Kræver Python 3 og bash; på Windows følger bash med Git for Windows. Vagten skriver til Claude på dansk eller engelsk, efter din prompt.`,
    begraensninger: [
      'Den kan ikke se, om formlen er den rigtige. Den kan kun se, om tallene er regnet.',
      `Den læser kun tal efter = og ≈. Et svar, der kun lyder "11,7 A", ser den ikke.`,
      'Har Claude kørt kode, fanger den ikke et tal, der er skrevet forkert af fra kørslen uden et regnestykke foran.',
      'Den stopper også rigtige svar, når de er regnet i hovedet uden et regnestykke, den kan regne efter. Den stopper højst to gange i en tur, så den aldrig kører i ring.',
      'Finder den ingen Python 3, gør den ingenting, og den siger det ikke.',
      'Den gør ikke Claude klogere. Det er stadig dig, der står inde for tallene.',
    ],
    testet:
      'Ti regneopgaver fra faget: fem lette (pumpe og motorstrøm, varmeveksler, kedel, spændingsfald i et kabel og køleanlæg) og fem svære (polytrop kompressor, rørfriktion med Colebrook, nutidsværdi af en frekvensomformer, isolering af et damprør og opvarmning af en tank med dampspiral). Hver opgave er kørt to gange med Opus og to gange med Sonnet, 40 kørsler i alt. Opus regnede med kode hver gang, havde alle tal rigtige og blev aldrig stoppet. Sonnet regnede i hovedet i 13 af sine 20 kørsler og lavede én regnefejl: den tekniske effekt for kompressoren blev 30,4 kW i stedet for 30,08 kW. Vagten sendte svaret tilbage, og Sonnet regnede med kode og rettede tallet. Uden vagt var ét af Sonnets tal altså forkert, med vagt var alle rigtige. I alt stoppede vagten 7 gange: én gang fangede den fejlen, og 6 gange var svaret rigtigt, men regnet i hovedet. Et stop uden fejl koster en ekstra runde, hvor Claude regner efter. Stoppene er talt med den nuværende udgave af vagten, genspillet på de samme svar. Til sidst er vagten prøvet i en rigtig session i desktop-appen på Windows.',
  },
};

// Andres skills. De skal igennem tjeklisten i CONTRIBUTING.md (afsnittet Skills), før de kommer på. Man henter den
// version, der er testet (commit), som zip fra GitHub; der ligger ingen kopi her. Testopgaverne ligger i
// eksterne/<navn>/evals/, og rådata fra testen (alle kørsler med og uden skill) i eksterne/<navn>/resultater.json.
const EKSTERNE: Record<string, Omtale & { ekstern: Ekstern }> = {
  'thermal-fluids-calc': {
    titel: 'Stofdata og termiske beregninger',
    slags: 'studie',
    gruppe: 'beregning',
    ekstern: {
      af: 'Amir Barati Farimani (BaratiLab)',
      afUrl: 'https://github.com/BaratiLab',
      repo: 'https://github.com/BaratiLab/mechanical-engineering-skills',
      commit: '119b1a946e2ea43784f5d045057b59757a1a7dd1',
      licens: 'MIT',
    },
    kort:
      'Får Claude til at slå stofdata op i CoolProp, et åbent bibliotek med data for vand, damp, luft, kølemidler, brine og termoolie, i stedet for at huske dem. Med tallene regner den tryktab og løftehøjde i rør, varmevekslere (LMTD og ε-NTU) og køleribber, og den tjekker energibalance, strømningsform og hastighed. Stofdata og tryktab i rør er testet.',
    brug:
      "Kræver Claude Code og Python med CoolProp (pip install CoolProp). Den virker ikke som tekst i andre AI'er, for stofdataene kommer fra CoolProp.",
    begraensninger: [
      'Dens opslag regner ved 1 atm, hvis trykket ikke står i opgaven. Ammoniak ved −10 °C bliver så overhedet damp med en tredjedel af den rigtige densitet. I testen opdagede Claude det selv hver gang, men skriv trykket eller "mættet damp".',
      'Dens opslag giver ferskvand, medmindre den bruger CoolProps model for søvand. Skriv søvand, når du mener søvand.',
      'Scriptet kender ikke navnet Therminol 66, som hedder T66 i CoolProp. I testen fandt Claude selv navnet.',
      'Dens tjek af hastigheden i røret (0,5–3 m/s) gælder kun væsker og giver en falsk advarsel ved damp.',
      'Delene om varmevekslere og finner er ikke testet.',
    ],
    testet:
      'Kort sagt: med skill fik både Sonnet og Opus alle 12 opgaver helt rigtige. Uden skill fik Sonnet kun 7 af 12 rigtige: den huskede forkerte stofdata for glykol og termoolie og ramte op til 21 % ved siden af på tryktabet. Den skrev selv, at stofdataene var husket og ikke slået op, så det kan betale sig at læse antagelserne i svaret. Opus fik alle rigtige uden skill, men i 5 af 12 kørsler måtte den hente stofdataene på nettet (glykol og termoolie), og i alt brugte den 2,6 gange så mange tokens som med skill. Skill\'en koster til gengæld tid: Sonnet med skill brugte 92 sekunder i snit mod 35 alene.',
  },
};

/** En testopgave fra skills/, vagter/ eller eksterne/<navn>/evals/<test>/: opgaven, som AI'en fik den, og det, svaret skal have med. */
export type Test = { navn: string; opgave: string; forventet: string };

// filer: skill'en har references/, scripts/ eller assets/, som teksten henviser til, og som kun er med i zip-filen.
// id: mappens danske navn, det samme på begge sprog (testopgaverne ligger i skills/<id>/evals/). slug: sidens adresse
// (/skills/<slug>/ og /en/ai/<slug>/), dvs. mappens navn på sidens sprog.
// En vagt har ingen zip-fil og ingen tekst (zip og tekst er tomme); den har i stedet kilde (mappen på GitHub) og
// installer (kommandoerne i Claude Code). En ekstern skill har GitHubs zip af det testede commit som zip, ingen tekst,
// og resultater: rådata fra testen til graferne på dens side. testMappe: hvor testopgaverne ligger i repoet.
export type Skill = Omtale & {
  id: string; navn: string; slug: string; antalTests: number; tests: Test[]; testMappe: string; filer: boolean; tekst: string;
  zip: string; kilde?: string; installer?: string[]; resultater?: Resultater;
};

// filer nedenfor tjekkes med stier i forhold til den mappe, bygget køres fra.
if (!existsSync('skills')) throw new Error('Mappen skills/ findes ikke: byg fra repoets rod');

// Uden frontmatter, så teksten kan sættes direkte ind som instruks i en anden AI.
const udenFrontmatter = (raa: string) => raa.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n+/, '').trim();

// expected_outcome er en blok (expected_outcome: |) med indrykkede linjer i case.yaml. Punkter ("- …") bliver til en
// liste i sætningen, adskilt af semikolon.
function forventet(yaml: string, sti: string): string {
  const m = yaml.match(/^expected_outcome: \|\r?\n((?:[ \t]+.*(?:\r?\n|$)|\r?\n)+)/m);
  if (!m) throw new Error(`${sti}: mangler expected_outcome: | (en blok med indrykkede linjer)`);
  let tekst = '';
  for (const l of m[1].split(/\r?\n/).map((x) => x.trim()).filter(Boolean)) {
    if (!l.startsWith('- ')) tekst += (tekst ? ' ' : '') + l;
    else tekst += (tekst.endsWith(':') || !tekst ? ' ' : '; ') + l.slice(2);
  }
  return tekst.trim();
}

// Testopgaver, hvor brugeren sætter et afsnit ind og siger, at det er fra en lærebog. Afsnittet er skrevet til testen,
// men siden viser det ikke, så intet på sitet ligner tekst kopieret fra en lærebog. Citatet (»…«) erstattes af en note.
const SKJUL_CITAT = new Set(['nyt-begreb/kvs-kopieret-tekst', 'nyt-begreb/ventilautoritet-kopieret-tekst']);
const udenCitat = (opgave: string) => opgave.replace(/»[^«]*«/g, '[afsnittet fra lærebogen vises ikke her]');

function testsFor(navn: string, rod: 'skills' | 'vagter' | 'eksterne' = 'skills'): Test[] {
  const mappe = `../../${rod}/${navn}/evals/`;
  return Object.entries(caseFiler)
    .filter(([sti]) => sti.startsWith(mappe))
    .map(([sti, yaml]) => {
      const test = sti.split('/').at(-2)!;
      const prompt = promptFiler[`${mappe}${test}/prompt.md`];
      if (!prompt) throw new Error(`${rod}/${navn}/evals/${test}/prompt.md mangler`);
      const opgave = udenFrontmatter(prompt);
      return { navn: test, opgave: SKJUL_CITAT.has(`${navn}/${test}`) ? udenCitat(opgave) : opgave, forventet: forventet(yaml, sti) };
    })
    .sort((a, b) => a.navn.localeCompare(b.navn, 'da'));
}

export const skills: Skill[] = Object.entries(filer)
  .map(([sti, raa]) => {
    const navn = sti.split('/').at(-2)!;
    const o = omtale[navn];
    if (!o) throw new Error(`skills/${navn} mangler omtale i src/data/skills.ts`);
    if (!raa.includes(`name: ${navn}`)) throw new Error(`skills/${navn}/SKILL.md: name passer ikke med mappen`);
    if (o.slags === 'studie' && !GRUPPER.some((g) => g.id === o.gruppe)) {
      throw new Error(`skills/${navn} mangler gruppe i src/data/skills.ts (en af ${GRUPPER.map((g) => g.id).join(', ')})`);
    }
    const tests = testsFor(navn);
    return {
      id: navn,
      navn,
      ...o,
      slug: navn,
      tests,
      testMappe: `skills/${navn}/evals`,
      antalTests: tests.length,
      // Bygget køres fra repoets rod, så stien er i forhold til den.
      filer: ['references', 'scripts', 'assets'].some((d) => existsSync(`skills/${navn}/${d}`)),
      tekst: udenFrontmatter(raa),
      zip: `/skills/${navn}.zip`,
    };
  })
  .concat(lavVagter(), lavEksterne())
  .sort((a, b) => a.titel.localeCompare(b.titel, 'da'));

// Andres skills fra EKSTERNE. Bygget stopper, hvis en mangler testopgaver eller resultater, eller hvis der er en skill
// med samme navn i skills/.
function lavEksterne(): Skill[] {
  return Object.entries(EKSTERNE).map(([navn, o]) => {
    if (filer[`../../skills/${navn}/SKILL.md`]) throw new Error(`${navn} findes både i skills/ og i EKSTERNE`);
    const tests = testsFor(navn, 'eksterne');
    if (tests.length === 0) throw new Error(`eksterne/${navn}/evals/ har ingen testopgaver`);
    const resultater = resultatFiler[`../../eksterne/${navn}/resultater.json`];
    if (!resultater) throw new Error(`eksterne/${navn}/resultater.json mangler`);
    return {
      id: navn, navn, ...o, slug: navn, tests, testMappe: `eksterne/${navn}/evals`, antalTests: tests.length,
      filer: false, tekst: '', zip: `${o.ekstern.repo}/archive/${o.ekstern.commit}.zip`, resultater,
    };
  });
}

// Vagterne fra vagter/<navn>/. Bygget stopper, hvis en vagt mangler omtale, hooks, testopgaver eller sin plads på
// markedspladsen, så installationskommandoerne på siden altid virker.
function lavVagter(): Skill[] {
  const markedsplads = JSON.parse(readFileSync('.claude-plugin/marketplace.json', 'utf8')) as { name: string; plugins: { name: string }[] };
  const repo = github.replace('https://github.com/', '');
  const mapper = Object.keys(vagtFiler).map((sti) => sti.split('/').at(-2)!);
  for (const navn of [...Object.keys(VAGTER), ...markedsplads.plugins.map((p) => p.name)]) {
    if (!mapper.includes(navn)) throw new Error(`${navn} står i VAGTER eller marketplace.json, men vagter/${navn}/README.md findes ikke`);
  }
  return Object.keys(vagtFiler).map((sti) => {
    const navn = sti.split('/').at(-2)!;
    const o = VAGTER[navn];
    if (!o) throw new Error(`vagter/${navn} mangler omtale i VAGTER i src/data/skills.ts`);
    if (!existsSync(`vagter/${navn}/hooks/hooks.json`)) throw new Error(`vagter/${navn}/hooks/hooks.json mangler`);
    if (!markedsplads.plugins.some((p) => p.name === navn)) throw new Error(`vagter/${navn} står ikke i .claude-plugin/marketplace.json`);
    const tests = testsFor(navn, 'vagter');
    if (tests.length === 0) throw new Error(`vagter/${navn}/evals/ har ingen testopgaver`);
    return {
      id: navn,
      navn,
      ...o,
      slug: navn,
      tests,
      testMappe: `vagter/${navn}/evals`,
      antalTests: tests.length,
      filer: false,
      tekst: '',
      zip: '',
      kilde: `${github}/tree/main/vagter/${navn}`,
      installer: [`/plugin marketplace add ${repo}`, `/plugin install ${navn}@${markedsplads.name}`],
    };
  });
}

// Den engelske udgave (/en/ai/). Studieskillene findes på engelsk i skills/en/<engelsk navn>/ og pakkes som
// public/skills/en/<engelsk navn>.zip. Skillene til at bidrage og til 3D-modellerne arbejder i det danske repo og
// findes kun på dansk; de vises med engelsk omtale og den danske zip-fil. Vagterne svarer på promptens sprog og vises
// med engelsk omtale og samme installation. Andres skills vises med engelsk omtale og samme zip fra GitHub.
// Omtalen står i src/data/en/skills.json.
// Mangler en engelsk skill eller omtale, stopper bygget.
const enFiler = import.meta.glob<string>('../../skills/en/*/SKILL.md', { query: '?raw', import: 'default', eager: true });
type EnOmtale = { navn: string; titel: string; kort: string; testet: string; brug?: string; begraensninger?: string[] };
const enOmtale = import.meta.glob<Record<string, EnOmtale>>('./en/skills.json', { import: 'default', eager: true })['./en/skills.json'] ?? {};
let enSkills: Skill[] | null = null;
function lavEnSkills(): Skill[] {
  const fejl: string[] = [];
  const liste = skills.map((s) => {
    const o = enOmtale[s.navn];
    if (!o?.titel || !o.kort || !o.testet) {
      fejl.push(`src/data/en/skills.json mangler omtalen af ${s.navn}`);
      return s;
    }
    if (s.begraensninger && o.begraensninger?.length !== s.begraensninger.length) {
      fejl.push(`src/data/en/skills.json: begraensninger for ${s.navn} skal have lige så mange punkter som på dansk`);
    }
    const omtale = {
      titel: o.titel, kort: o.kort, testet: o.testet, ...(o.brug && { brug: o.brug }),
      ...(o.begraensninger && { begraensninger: o.begraensninger }),
    };
    if (s.slags !== 'studie' || s.ekstern) return { ...s, ...omtale, brug: o.brug };
    const raa = enFiler[`../../skills/en/${o.navn}/SKILL.md`];
    if (!raa) {
      fejl.push(`skills/en/${o.navn}/SKILL.md mangler (den engelske udgave af ${s.navn})`);
      return s;
    }
    if (!raa.includes(`name: ${o.navn}`)) fejl.push(`skills/en/${o.navn}/SKILL.md: name passer ikke med mappen`);
    return {
      ...s,
      ...omtale,
      brug: o.brug,
      navn: o.navn,
      slug: o.navn,
      filer: ['references', 'scripts', 'assets'].some((d) => existsSync(`skills/en/${o.navn}/${d}`)),
      tekst: udenFrontmatter(raa),
      zip: `/skills/en/${o.navn}.zip`,
    };
  });
  if (fejl.length) throw new Error(`Den engelske udgave af AI-skillene mangler:\n  - ${fejl.join('\n  - ')}`);
  return liste.sort((a, b) => a.titel.localeCompare(b.titel, 'en'));
}

/** Skillene på sidens sprog. */
export const skillsFor = (sprog: 'da' | 'en'): Skill[] => (sprog === 'en' ? (enSkills ??= lavEnSkills()) : skills);

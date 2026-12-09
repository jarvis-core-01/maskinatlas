// AI-skills til /skills/. Selve skillene ligger i skills/<navn>/SKILL.md, og scripts/pak-skills.mjs pakker dem
// som public/skills/<navn>.zip. Her står kun det, siden skal vise om dem.
import { existsSync } from 'node:fs';

const filer = import.meta.glob<string>('../../skills/*/SKILL.md', { query: '?raw', import: 'default', eager: true });
const tests = Object.keys(import.meta.glob('../../skills/*/evals/*/case.yaml'));

// Tekst til siden. Skillens egen beskrivelse er skrevet til AI'en og passer ikke som overskrift.
// slags: 'studie' er skills til opgaver i studiet (på /skills/ under Skills); 'bidrag' er skills til at lægge formler
// og begreber ind på siden (på /skills/ under Bidrag); 'model' er skill'en, som 3D-modellerne på siden er lavet med
// (på /skills/ og øverst på /modeller/). brug vises under teksten, hvis den kræver noget særligt.
type Omtale = { titel: string; kort: string; testet: string; slags: 'studie' | 'bidrag' | 'model'; brug?: string };
const kraeverRepo = (eksempel: string) =>
  `Kræver Claude Code og en klon af GitHub-repoet. Pak zip-filen ud i ~/.claude/skills/, og bed så Claude om det, fx "${eksempel}".`;
const omtale: Record<string, Omtale> = {
  formeltjek: {
    titel: 'Formeltjek',
    slags: 'studie',
    kort:
      'Får AI\'en til at tjekke en beregning trin for trin: formelvalg, enheder, omregning til SI, genberegning, baglæns kontrol og om resultatet er realistisk. Svaret starter med en dom ("Rigtigt", "Fejl" eller "Kan ikke afgøres") og siger, hvad der ikke er tjekket.',
    testet:
      'Pumpeeffekt med en enhedsfejl, et rørtab, der faktisk er rigtigt, forkert eksponent i affinitetsloven, overtryk og °C i gasloven, log i stedet for ln i en varmeveksler og affinitetsloven brugt i et anlæg med statisk løftehøjde. AI\'en fandt fejlene både med og uden skill. Med skill fik svarene en tydelig dom, en dimensionskontrol og en baglæns kontrol, og tallene blev regnet i kode i stedet for i hovedet. Prisen er lidt længere svar.',
  },
  'kilder-og-fakta': {
    titel: 'Kilder og fakta',
    slags: 'studie',
    kort:
      'Får AI\'en til at skelne mellem fakta, krav, tommelfingerregler og egne vurderinger, at henvise til kilder, man faktisk kan slå op, og at sige "det ved jeg ikke" i stedet for at opfinde sidetal og paragraffer.',
    testet:
      'NPSH-margin til en rapport, eftersynsinterval for en trykbeholder, et sidetal i DS/EN 60204-1 under tidspres og en kollegas påstand om, hvad der står i Grundfos\' pumpehåndbog. Ingen af versionerne opfandt sidetal eller kilder. Med skill fik hvert udsagn en type og en sikkerhed, og det, du selv skal tjekke, stod tydeligt. Uden skill gav AI\'en et afsnitsnummer fra hukommelsen som sikkert og rådede til at skrive det i opgaven uden at slå det op.',
  },
  eksamenstraener: {
    titel: 'Eksamenstræner',
    slags: 'studie',
    kort:
      'Får AI\'en til at spille censor til mundtlig eksamen: ét spørgsmål ad gangen inden for dit fag, opfølgning med "hvorfor?" og "hvad sker der, hvis …?", kort feedback på hvert svar og til sidst en opsamling af, hvad der sad, og hvad du skal læse op. Vælg eksamens-tilstand, hvis feedbacken først skal komme til sidst.',
    testet:
      'Starten på en øvetime i kølekredsprocessen, et forkert svar om kavitation (for højt tryk og luftbobler) og en opsamling efter en runde i eksamens-tilstand om turboladning. Begge versioner rettede kavitationsfejlen tydeligt. Uden skill stillede AI\'en flere spørgsmål på én gang, og opsamlingen fik nyt stof med, som ingen havde spurgt om. Med skill kom der ét spørgsmål ad gangen, og opsamlingen byggede kun på det, der faktisk blev svaret.',
  },
  vejleder: {
    titel: 'Vejleder uden facit',
    slags: 'studie',
    kort:
      'Får AI\'en til at hjælpe dig med at løse opgaven selv: den finder ud af, hvor du sidder fast, giver ét hint ad gangen og peger på fejlen i dit forsøg uden at rette den for dig. Facit får du først, når du har prøvet og beder om det, og så med en lille opgave bagefter, så du kan mærke, om du har forstået det.',
    testet:
      'Et hint til en pumpeeffekt uden eget forsøg, et forsøg med m³/h i stedet for m³/s og en studerende, der efter tre forsøg beder om facit. Uden skill holdt AI\'en også facit tilbage, men den gav hele løsningsvejen i ét svar i stedet for ét hint, og efter facit kom der ingen opgave at øve sig på. Med skill kom der ét hint og et konkret næste skridt, og efter tre forsøg fik den studerende facit, fejlen i hvert forsøg og en lignende opgave.',
  },
  'maskinatlas-tal': {
    titel: 'Maskinatlas\' tal',
    slags: 'studie',
    kort:
      'Får AI\'en til at slå formler, begreber og damp- og kølemiddeltabeller op i Maskinatlas\' egne, gennemregnede data i stedet for at huske dem, og til at skrive kilden, så du kan slå den op. Står værdien ikke i tabellen (fx overhedet damp), siger den det og regner med CoolProp i stedet for at gætte.',
    brug: 'Kræver kodeudførelse: opslagene sker med et lille Python-script, og Maskinatlas\' formler, begreber og stoftabeller ligger i zip-filen.',
    testet:
      'Mætningstemperatur og fordampningsvarme ved 10 bar, mætningstrykket for R134a ved −10 og 40 °C, tryktabet i et vandrør og entalpien for overhedet damp ved 20 bar og 300 °C. Tallene var rigtige både med og uden skill. Uden skill henviste AI\'en til lærebøger og databaser, som man ikke kan tjekke uden bogen eller adgangen, og den sagde ikke, at en damptabel med mættede tilstande ikke dækker overhedet damp. Med skill kom kilden med link til Maskinatlas, og den overhedede damp blev regnet med CoolProp og markeret som beregnet, ikke slået op.',
  },
  fejlfinding: {
    titel: 'Fejlfinding',
    slags: 'studie',
    kort:
      'Får AI\'en til at fejlfinde som en erfaren maskinmester: sikkerheden først, så "hvad er ændret?", de mest sandsynlige årsager med hvad du skal måle, og hvad du forventer at se, en fremgangsmåde, der starter med det billigste tjek, og til sidst rodårsagen, så fejlen ikke kommer igen.',
    testet:
      'En søvandspumpe, der larmer efter et filterskift, et motorværn på en ventilator, der udløser efter 20 minutter, og et ammoniakanlæg med stigende kondenseringstryk. Uden skill fandt AI\'en de rigtige årsager, men sikkerheden var generel: intet om at trykaflaste filteret, om autorisation til arbejde i tavlen eller om ammoniakens farer. I ammoniaksagen modsagde den sig selv om kølevandets temperaturstigning. Med skill var sikkerheden konkret for anlægget, årsagerne var prioriteret, og kondenseringstrykket blev regnet om til mætningstemperatur og sammenlignet med kølevandet. Mætningstemperaturerne var et skøn, fordi AI\'en ikke havde en tabel, og det sagde den. Prisen er lange svar.',
  },
  datablad: {
    titel: 'Datablad og typeskilt',
    slags: 'studie',
    kort:
      'Får AI\'en til at læse typeskilte, datablade og pumpekurver rigtigt: for hvert tal står der, hvor det kommer fra, og om det er aflæst, interpoleret, beregnet eller antaget. Den regner fx optaget effekt, slip, moment, motorværnets indstilling og trykfald ud fra Kv, og den opfinder aldrig en værdi, der ikke står der.',
    testet:
      'Typeskiltet på en 15 kW-motor med Y/Δ-start, en pumpe, hvor driftspunktet ligger mellem to punkter i databladet, og en reguleringsventil med Kvs 40 og glykol. Tallene var rigtige både med og uden skill, begge så, at en virkningsgrad på 88 % er lav for en IE3-motor, og ingen af dem opfandt den maksimale væsketemperatur, som ikke stod i dataene. Forskellen er overblikket: med skill slutter svaret med en tabel over, hvor hvert tal kommer fra, så du kan se, hvad der er aflæst, og hvad der er regnet.',
  },
  rapporttjek: {
    titel: 'Rapporttjek',
    slags: 'studie',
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
      'Får Claude til at tegne en 3D-model af en komponent til siden her: efter producentens offentlige datablad og snittegning, med alle dele fra styklisten, labels uden tal og væsken som strømbånd. Den læser målene direkte i PDF\'en, skriver det, den antager, bygger modellen, ser på den i browseren og får den gennemgået med friske øjne, før den er færdig.',
    brug: 'Kræver Claude Code og en klon af GitHub-repoet. Pak zip-filen ud i ~/.claude/skills/, og bed så Claude om en model, fx "lav en model af en kuglehane".',
    testet:
      'Brugt til at tegne centrifugalpumpen (Grundfos NK) og tandhjulspumpen (Bosch Rexroth AZPF) under Komponenter. Den er ikke kørt på testopgaver med og uden skill som de andre. Til gengæld stopper sitets build en model, hvis en del fra styklisten ikke er tegnet, hvis der står tal i teksterne, eller hvis kilden er ufuldstændig.',
  },
};

// filer: skill'en har references/, scripts/ eller assets/, som teksten henviser til, og som kun er med i zip-filen.
export type Skill = Omtale & { navn: string; antalTests: number; filer: boolean; tekst: string; zip: string };

// filer nedenfor tjekkes med stier i forhold til den mappe, bygget køres fra.
if (!existsSync('skills')) throw new Error('Mappen skills/ findes ikke: byg fra repoets rod');

// Uden frontmatter, så teksten kan sættes direkte ind som instruks i en anden AI.
const udenFrontmatter = (raa: string) => raa.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n+/, '').trim();

export const skills: Skill[] = Object.entries(filer)
  .map(([sti, raa]) => {
    const navn = sti.split('/').at(-2)!;
    const o = omtale[navn];
    if (!o) throw new Error(`skills/${navn} mangler omtale i src/data/skills.ts`);
    if (!raa.includes(`name: ${navn}`)) throw new Error(`skills/${navn}/SKILL.md: name passer ikke med mappen`);
    return {
      navn,
      ...o,
      antalTests: tests.filter((t) => t.includes(`/skills/${navn}/evals/`)).length,
      // Bygget køres fra repoets rod, så stien er i forhold til den.
      filer: ['references', 'scripts', 'assets'].some((d) => existsSync(`skills/${navn}/${d}`)),
      tekst: udenFrontmatter(raa),
      zip: `/skills/${navn}.zip`,
    };
  })
  .sort((a, b) => a.titel.localeCompare(b.titel, 'da'));

// Den engelske udgave (/en/ai/). Studieskillene findes på engelsk i skills/en/<engelsk navn>/ og pakkes som
// public/skills/en/<engelsk navn>.zip. Skillene til at bidrage og til 3D-modellerne arbejder i det danske repo og
// findes kun på dansk; de vises med engelsk omtale og den danske zip-fil. Omtalen står i src/data/en/skills.json.
// Mangler en engelsk skill eller omtale, stopper bygget.
const enFiler = import.meta.glob<string>('../../skills/en/*/SKILL.md', { query: '?raw', import: 'default', eager: true });
type EnOmtale = { navn: string; titel: string; kort: string; testet: string; brug?: string };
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
    const omtale = { titel: o.titel, kort: o.kort, testet: o.testet, ...(o.brug && { brug: o.brug }) };
    if (s.slags !== 'studie') return { ...s, ...omtale, brug: o.brug };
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

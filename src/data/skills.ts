// AI-skills til /skills/. Selve skillene ligger i skills/<navn>/SKILL.md, og scripts/pak-skills.mjs pakker dem
// som public/skills/<navn>.zip. Her står kun det, siden skal vise om dem.
const filer = import.meta.glob<string>('../../skills/*/SKILL.md', { query: '?raw', import: 'default', eager: true });
const tests = Object.keys(import.meta.glob('../../skills/*/evals/*/case.yaml'));

// Tekst til siden. Skillens egen beskrivelse er skrevet til AI'en og passer ikke som overskrift.
// slags: 'studie' er skills til opgaver i studiet (på /skills/ under Skills); 'model' er skill'en, som 3D-modellerne
// på siden er lavet med (på /skills/ og øverst på /modeller/). brug vises under teksten, hvis den kræver noget særligt.
type Omtale = { titel: string; kort: string; testet: string; slags: 'studie' | 'model'; brug?: string };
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

export type Skill = Omtale & { navn: string; antalTests: number; tekst: string };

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
      // Uden frontmatter, så teksten kan sættes direkte ind som instruks i en anden AI.
      tekst: raa.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n+/, '').trim(),
    };
  })
  .sort((a, b) => a.titel.localeCompare(b.titel, 'da'));

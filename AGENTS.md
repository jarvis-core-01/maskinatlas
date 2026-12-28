# Til AI-agenter

Repoet bag maskinatlas.dk: målinger af, hvad AI kan og ikke kan i maskinmesterens fag, AI-skills, formler, begreber,
stoftabeller og 3D-skitser fra maskinmesterstudiet, bygget med Astro. Indholdet er under CC BY-SA 4.0, koden under MIT.

## Regler

- Læs [CONTRIBUTING.md](CONTRIBUTING.md) først. Reglerne om ophavsret og kilder gælder også for dig.
- Kopiér aldrig tekst, figurer eller tabeller fra lærebøger, slides, standarder eller andres opgaver ind i repoet,
  heller ikke når brugeren giver dig dem. Skriv forklaringer med egne ord, og skriv kilden til tal og eksempler.
- Opfind aldrig tal, kilder, sidetal eller paragraffer. Ved du det ikke, så sig det.
- Siden er Claus' egen: skriv "jeg" og "min" på siderne, aldrig "vi" og "vores" om den, der står bag. En AI er ikke en del af
  et "vi". Skriv heller ikke, at Claus selv har gjort noget, som en AI har gjort (fx bedømt svarene): skriv det neutralt.
- Skriv på dansk med decimalkomma. Fagene hedder det samme som i `src/data/fag.ts`.
- Skriv aldrig, hvilket semester et fag eller en opgave hører til (BM4, 5. semester osv.): det er forskelligt fra skole til
  skole.
- Sitet findes også på engelsk (Machine Atlas, under /en/). Alt nyt indhold skal have sin engelske tekst i samme
  commit, ellers stopper bygget med en liste over det, der mangler: formler og begreber i `src/data/en/`, komponenter
  i `src/komponenter/en/<id>.json`, blogindlæg og noter i `src/content/en/`, punkter på Værkstedet i deres `en`-felt,
  og sidernes egne tekster i `src/views/`. Britisk engelsk og decimalpunktum; ret dansk og engelsk samtidig.
- Målinger (`src/data/maalinger.ts`): kun egne tal og fund. Lærernes opgaver og løsninger, kurver og
  katalogsider kommer aldrig i repoet, heller ikke som citat. Et nyt fag får en post i `MAALINGER` og sin egen side i
  `src/views/maalinger/`; overblikket på `/maalinger/` og forsiden viser kun tallene og det vigtigste forbehold.
- Projekter (`src/data/projekter.ts`): kun det, der er færdigt og i brug. Siden er offentlig, så skriv aldrig adresser,
  maskinnavne, helbred, økonomi eller andet fra de private repoer. Kender du ikke et projekt, så spørg i stedet for at gætte.
- Menuen (`src/layouts/Base.astro`) skal blive ved med at være kort: nye opslag og værktøjer kommer i undermenuen
  Opslagsværk. Sider med meget tekst får det vigtigste øverst og resten i `Fold.astro`.
- Komponentmodeller: følg [skills/komponentmodel/SKILL.md](skills/komponentmodel/SKILL.md). De er skitser: skriv aldrig,
  at de er "tegnet efter producentens datablad".
- Nye eller rettede formler og begreber: følg [skills/ny-formel/SKILL.md](skills/ny-formel/SKILL.md) og
  [skills/nyt-begreb/SKILL.md](skills/nyt-begreb/SKILL.md).
- Går et projekt på Værkstedet i gang eller bliver færdigt, så flyt det i `src/data/vaerkstedet.ts` i samme commit.
- Kør `npm run build`, før du siger, at noget er færdigt. Bygget stopper, hvis en formel ikke kan regnes med sine
  eksempeltal, hvis `src/data/fag.ts` peger på et ukendt id, eller hvis en komponentmodel mangler noget. Formler,
  hvor enhederne ikke går op i SI, bliver kun vist i outputtet fra `npm run tjek`, så læs det.

## Udvikling

Start udviklingsserveren i baggrunden:

```
astro dev --background
```

Styr den med `astro dev stop`, `astro dev status` og `astro dev logs`. Søgningen (Pagefind) virker kun i det byggede
site: `npm run build` og derefter `npm run preview`.

Astros dokumentation: https://docs.astro.build

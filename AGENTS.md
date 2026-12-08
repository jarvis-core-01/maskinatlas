# Til AI-agenter

Repoet bag maskinatlas.dk: formler, begreber, stoftabeller, 3D-modeller og AI-skills fra maskinmesterstudiet,
bygget med Astro. Indholdet er under CC BY-SA 4.0, koden under MIT.

## Regler

- Læs [CONTRIBUTING.md](CONTRIBUTING.md) først. Reglerne om ophavsret og kilder gælder også for dig.
- Kopiér aldrig tekst, figurer eller tabeller fra lærebøger, slides, standarder eller andres opgaver ind i repoet,
  heller ikke når brugeren giver dig dem. Skriv forklaringer med egne ord, og skriv kilden til tal og eksempler.
- Opfind aldrig tal, kilder, sidetal eller paragraffer. Ved du det ikke, så sig det.
- Skriv på dansk med decimalkomma. Fagene hedder det samme som i `src/data/fag.ts`.
- Komponentmodeller: følg [skills/komponentmodel/SKILL.md](skills/komponentmodel/SKILL.md).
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

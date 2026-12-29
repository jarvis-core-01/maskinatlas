# Maskinatlas som Android-app

Appen er sitet pakket ind i en app: fag, formler med regner, begreber, stoftabeller med stofberegneren, vektordiagrammet,
fasediagrammet, PID-simulatoren, 3D-modellerne og søgningen ligger alle i appen og virker uden internet. Telefoner på dansk åbner Maskinatlas, alle
andre Machine Atlas. Blog, AI-skills, Om, Kontakt og Værkstedet er ikke med; et link til dem åbner maskinatlas.dk i
telefonens browser, ligesom alle links til producenternes datablade.

Appen beder ikke om nogen tilladelser og sender intet nogen steder hen. I app-udgaven af sitet er statistikken og
token-tælleren slået fra (`src/data/app.ts`).

## Byg

Kræver Android SDK'et (`ANDROID_HOME` med `build-tools/35.0.0` og `platforms/android-35`), en JDK 17 eller nyere og
`npm ci`. Der bruges ikke Gradle.

```
npm run app
```

Giver `android/build/Maskinatlas-test.apk`, signeret med Androids fælles debug-nøgle. Sitet bygges først med
`MASKINATLAS_APP=1` til `dist-app/` (aldrig `dist/`, som Cloudflare serverer). Afsnit, der ikke skal med, står i
`UDENFOR` i `scripts/byg-app.mjs`.

## Læg den på en telefon

- Med kabel eller trådløs fejlfinding: `adb install -r android/build/Maskinatlas-test.apk`
- Uden: kopiér APK-filen til telefonen, åbn den i Filer, og tillad installation fra den app, når telefonen spørger.

Testudgaven kan undersøges fra Chrome på pc'en (`chrome://inspect`), mens telefonen er forbundet.

## Udgivelse

```
npm run app -- --udgivelse
```

Giver `android/build/Maskinatlas.apk`, signeret med Maskinatlas' egen nøgle. Den ligger aldrig i repoet, men i mappen
`maskinatlas-signering` ved siden af det (eller der, hvor `MASKINATLAS_SIGNERING` peger): `maskinatlas.keystore` og
`kode.txt`. **Tag backup af mappen.** Alle versioner skal signeres med samme nøgle, ellers kan telefonerne ikke
opdatere appen, og folk må afinstallere den gamle først. Første gang lavede `--ny-noegle` nøglen.

Testudgaven og udgivelsen har forskellige nøgler, så afinstallér den ene, før den anden lægges på samme telefon.

Udgivelsen lægges på GitHub, og /app/ på sitet henter altid den nyeste (`src/data/app.ts`):

```
gh release create app-ÅÅÅÅ.M.D android/build/Maskinatlas.apk --target main --title "Maskinatlas til Android ÅÅÅÅ.M.D"
```

Filen skal hedde `Maskinatlas.apk`, ellers virker linket ikke. Udgivelser til andet end appen skal oprettes med
`--latest=false`, så "latest" bliver ved med at være appen.

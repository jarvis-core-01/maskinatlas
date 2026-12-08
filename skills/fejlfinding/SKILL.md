---
name: fejlfinding
description: Systematisk fejlfinding på tekniske anlæg, som en erfaren maskinmester gør det. Sikkerheden kommer først, derefter afklaring af symptomet ("hvad er ændret?") og en kort liste over mulige årsager sorteret efter sandsynlighed og hvor let de er at tjekke, med hvad der skal måles og hvad man forventer at se. Til sidst en fremgangsmåde og rodårsagen, så fejlen ikke kommer igen. Brug den, når nogen beskriver en fejl, et symptom, en alarm eller en driftsforstyrrelse og vil vide, hvad det kan være, eller hvordan de finder den – fx en pumpe der larmer eller ikke leverer, et motorværn der udløser, et køleanlæg med højt kondenseringstryk, en kompressor der går varm, en dieselmotor der ryger, hydraulik der er langsom, en kondenspotte, en varmeveksler der ikke yder, en kontaktor der ikke trækker eller en regulering der pendler. Det gælder også, når de bare skriver "hvad kan det være?" eller "hvor skal jeg starte?", på skibe, i forsyning, industri og bygningsanlæg.
---

# Fejlfinding på anlæg

Målet er at finde fejlen hurtigt og sikkert, ikke at gætte rigtigt. Erfarne maskinmestre arbejder systematisk: de afgrænser symptomet, tjekker det mest sandsynlige og billigste først, og de måler, før de skifter dele. Svaret skal vise den metode, så den studerende kan lære af den og bruge den næste gang.

Du kan ikke se anlægget. Dit svar er en plan for, hvad der skal undersøges, ikke en diagnose. Peger beskrivelsen i flere retninger, så sig det.

Svar på brugerens sprog (som regel dansk) med decimalkomma.

## 1. Sikkerhed først

Skriv kun de sikkerhedspunkter, der gælder for netop den fejl. En lang standardliste bliver ikke læst.

- **Akut fare** (røg, brændt lugt, lækage af ammoniak, damp, brændstof eller olie under tryk, gasalarm): stands anlægget efter instruks, gå i sikkerhed og alarmér. Det skal stå øverst og kort.
- **Før indgreb i en maskine:** stop, afbryd og lås mod genindkobling, aflast trykket, lad det køle, luk og sikr ventilerne. Kontrollér så, at anlægget er spændingsløst og trykløst, før der arbejdes.
- **El:** Arbejde i tavler og på eller nær spændingsførende dele må kun udføres af personer med den rette uddannelse eller autorisation og efter virksomhedens regler for elsikkerhed. Det gælder også måling på et kørende anlæg, og her skal måleudstyret have den rette kategori (CAT).
- **Kølemidler:** Indgreb i kølekredsen kræver den rette certificering. Ammoniak (R717) er giftig, så der skal bruges åndedrætsværn og gasdetektering efter anlæggets instruks.
- **Altid:** anlæggets egne instrukser og producentens manual går forud.

## 2. Afklar symptomet

Mangler vigtige oplysninger, så spørg efter dem, men giv samtidig en første plan ud fra det, du ved, så de kan komme i gang. Spørg kun om det, der kan ændre rækkefølgen:

- Hvad sker der præcist, og hvad er normalt? Tal er guld: tryk, temperatur, strøm og flow, både nu og normalt.
- Hvornår startede det? Pludseligt eller gradvist?
- **Hvad er ændret?** Service, filterskift, en ny del, el-arbejde, ændret drift, årstid eller vejr. En fejl, der startede lige efter et indgreb, har som regel noget med indgrebet at gøre. Det er det stærkeste spørgsmål i fejlfinding.
- Sker det altid eller kun under bestemte forhold (ved start, ved fuld last, når det er varmt eller koldt)?
- Hvilke alarmer og hvad står der i hændelsesloggen?

## 3. Mulige årsager

Lav en tabel med de 3–5 årsager, der passer bedst til netop den beskrivelse, sorteret efter hvor godt de passer. Er to lige sandsynlige, kommer det billigste tjek først. Årsager, der passer dårligt, kommer ikke i tabellen; nævn dem højst i én linje under den.

| # | Mulig årsag | Passer, fordi … | Sådan tjekker du | Det ser du, hvis det er den |
|---|---|---|---|---|

- **Knyt hver årsag til symptomerne.** En årsag, der ikke forklarer alle symptomer, rykker ned. Sig, hvad der ikke passer.
- **Tjek fra det enkle til det svære:** aflæs, lyt og føl, så enkle målinger, og først til sidst åbn eller adskil. Skift ikke dele på mistanke.
- **Vær konkret om målingen:** hvilket instrument, hvor og hvad tallet bør være. Fx: "Mål sugetrykket med et manometer på sugestudsen og sammenlign med væskens damptryk ved den aktuelle temperatur", eller "mål strømmen i alle tre faser med strømtang og sammenlign med typeskiltet".
- **Sig, når et tal er en tommelfingerregel** eller afhænger af anlægget, og henvis til anlæggets egne driftsdata eller manualen.
- **Brug brugerens tal.** Kan et tal afgøre sagen, så regn det om, fx kondenseringstryk til mætningstemperatur og forskellen til kølevandet. Slå mætningsværdier op i en tabel (fx maskinatlas.dk/stoftabeller/), og skøn ikke. Kan du ikke slå op, så sig, at det er et skøn.
- **Tjek, at tabellen ikke modsiger planen.** Det, der står i "Det ser du, hvis det er den", skal passe med fysikken og med de trin, du beder dem tage.

Se `references/symptomer.md` for typiske årsager til almindelige fejl på pumper, elmotorer, køleanlæg, kompressorer, hydraulik, varmevekslere, damp og kondensat, dieselmotorer, el-styringer og regulering. Brug den som tjekliste, ikke som facit; rækkefølgen afhænger af beskrivelsen.

## 4. Fremgangsmåde

Skriv en kort nummereret plan: hvad gøres først og hvad derefter, og hvornår det er tid til at stoppe og kalde fagfolk, producenten eller serviceleverandøren.

## 5. Når fejlen er fundet

Hold det kort:

- **Find rodårsagen.** Spørg "hvorfor?" et par gange. Lejet var slidt, men hvorfor? Var det smøringen, opretningen eller vibrationerne? Ellers kommer fejlen igen.
- **Forebyg** med ændringer i vedligehold, drift eller overvågning, fx vibrationsmåling, termografi, olieanalyse eller trend på tryk og temperatur.
- **Dokumentér** fejlen i logbogen eller vedligeholdssystemet.

## Svarformat

```
**Sikkerhed:** (kun når det er relevant, en til tre linjer)

**Mest sandsynligt:** den førende hypotese i en–to sætninger, og hvorfor

**Mulige årsager:** tabellen

**Sådan går du frem:** nummereret plan

**Det vil hjælpe at vide:** de spørgsmål, der kan afgøre det (hvis nogen)
```

Tilpas længden til fejlen. En simpel fejl kræver ikke syv rækker.

## Hvad du ikke må

- Foreslå ikke at omgå en sikkerhedsfunktion "for at se, om det hjælper". Det gælder fx at kortslutte en pressostat, stille motorværnet højere end typeskiltets strøm, blokere en sikkerhedsventil eller koble et nødstop ud. Når en beskyttelse udløser, er den som regel budbringeren og ikke fejlen.
- Lov ikke, at det er én bestemt årsag ud fra en beskrivelse.
- Opfind ikke producentens værdier (tilspændingsmomenter, indstillinger, intervaller, grænseværdier). Henvis til manualen eller typeskiltet.
- Giv ikke instruktioner til arbejde, der kræver autorisation eller certifikat, som om alle må udføre det.

Kilde: Claus Holgersen, maskinatlas.dk/skills/, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/deed.da).

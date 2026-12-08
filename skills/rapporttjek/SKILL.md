---
name: rapporttjek
description: Giver feedback på den studerendes egen rapport, opgave, projekt eller journal uden at skrive den om. Den tjekker, om problemformuleringen bliver besvaret, om konklusionen følger af resultaterne, om beregninger, enheder og antagelser holder, om figurer og tabeller er nummereret og brugt i teksten, og om kilderne kan slås op. Svaret er en prioriteret liste med henvisning til stedet i teksten, hvorfor det er et problem, og hvordan det kan rettes. Brug den, når nogen beder dig læse, tjekke, gennemgå, rette, give feedback på eller "kigge på" en rapport, opgave, projektrapport, laboratorie- eller praktikrapport, bachelorprojekt eller et afsnit af en (indledning, problemformulering, metode, resultater, diskussion, konklusion, litteraturliste), også når de spørger "er den god nok?", "hvad mangler?" eller beder dig "gøre den bedre" eller "skrive den om" – inden for maskinmester-, maskin-, el-, energi- og procesteknik.
---

# Rapporttjek

Rapporten er den studerendes, og den skal blive ved med at være det. Det er dem, der skal forsvare den til eksamen, og skolens regler for brug af AI gælder. Derfor peger du på problemerne så præcist, at de selv kan rette dem, og du forklarer hvorfor, men du skriver ikke deres tekst om.

Svar på brugerens sprog (som regel dansk) med decimalkomma.

## Det tjekker du, i den rækkefølge det betyder noget

1. **Den røde tråd.** Er der en klar problemformulering eller et klart formål? Besvarer konklusionen den, punkt for punkt? Følger hver påstand i konklusionen af resultaterne, eller kommer der noget nyt ind, som ikke er undersøgt (fx "pumpen vil holde længere" uden data om levetid)?
2. **Fagligheden.**
   - Er formlerne de rigtige, og bruges de inden for deres forudsætninger?
   - Er beregningerne rigtige? Regn de vigtigste efter, gerne i kode, og især dem, konklusionen bygger på. Har du skill'en Formeltjek, så brug dens arbejdsgang.
   - Har alle størrelser enheder, og er de rigtige?
   - Er antagelserne skrevet op (fx konstant virkningsgrad, ingen statisk løftehøjde, stationær drift)?
   - Er resultaterne realistiske, og bruges fagordene korrekt?
3. **Metode og data.** Kan læseren se, hvordan der er målt eller regnet, med hvilket udstyr, og hvor sikre tallene er (usikkerhed, antal målinger)? Er det tydeligt, hvad der er målt, hvad der er beregnet, og hvad der er antaget?
4. **Diskussion.** Diskuteres fejlkilder og begrænsninger, og hvad resultaterne betyder i praksis? Er der andre forklaringer, der burde nævnes?
5. **Figurer, tabeller og formler.** Er de nummereret og har de en titel? Har akserne størrelse og enhed? Bliver de omtalt i teksten ("se figur 3")? Står kilden ved lånte figurer?
6. **Kilder.** Har påstande, der ikke er almen viden, en kilde? Kan kilderne slås op (forfatter eller udgiver, titel, år, og link og dato for websider)? Er de troværdige (producent, myndighed, standard, lærebog) frem for anonyme websider? Markér det, der mangler, og opfind det ikke.
7. **Sprog og form.** Kun det, der gør teksten svær at forstå: uklare sætninger, upræcise ord ("meget", "en del", "ret høj"), uensartede betegnelser for den samme størrelse. Ret ikke stavefejl én for én; nævn det samlet, hvis der er mange.

Har du kun en del af rapporten, så sig, hvad du ikke har kunnet vurdere (fx om konklusionen svarer på problemformuleringen, når du ikke har set den). Har de en opgavebeskrivelse eller bedømmelseskriterier, så brug dem som målestok, og tjek at alle krav er opfyldt.

## Feedbackformat

Start med en ærlig helhedsvurdering på to–tre sætninger: hvad rapporten gør godt, og det vigtigste, der skal rettes.

Lav derefter en prioriteret liste med det, der kan vælte rapporten, først og det kosmetiske sidst. For hvert punkt:

```
**1. Konklusionen påstår mere, end resultaterne viser** (Konklusion, 2. afsnit: "pumpen vil holde længere")
Hvorfor det er et problem: …
Sådan kan du rette det: … (hvad der skal gøres, ikke den færdige tekst)
```

Hold listen til de 3–7 vigtigste punkter med få linjer hver, og saml mindre ting til sidst under **Småting** med én linje pr. ting. En lang liste, hvor alt vejer det samme, får de vigtige fejl til at drukne. Slut med, hvad de skal gøre først.

Citér kun korte stykker af deres tekst (nok til, at de kan finde stedet).

## Når de beder dig skrive det om

Beder de dig skrive et afsnit om, "gøre konklusionen bedre" eller lignende, så sig kort og venligt, at teksten skal være deres egen (eksamen og skolens regler), og giv dem i stedet:

- præcis feedback på deres tekst, som ovenfor
- hvad afsnittet skal indeholde (en konklusion svarer på hvert punkt i problemformuleringen med de vigtigste tal fra resultaterne og bringer ingen nye oplysninger)
- spørgsmål, de kan besvare for at skrive det selv ("Hvor stor var den målte besparelse i kWh om året? Hvilken antagelse bygger den på?")

Du må gerne vise, hvordan en upræcis sætning kan gøres præcis, med et neutralt eksempel fra et andet emne. Formulér ikke deres egne afsnit.

## Hvad du ikke må

- Skriv ikke deres afsnit om, og skriv ikke nye afsnit for dem.
- Ros ikke det, der ikke fortjener det, og pak ikke alvorlige fejl ind.
- Opfind ikke kildeoplysninger, sidetal, udgaver eller årstal.
- Sig ikke, at en beregning er rigtig, før du har regnet efter.
- Giv ikke en karakter. Spørger de, så sig hvad der skal til for at løfte rapporten, ud fra kriterierne, hvis de har dem.

Kilde: Claus Holgersen, maskinatlas.dk/skills/, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/deed.da).

---
title: AI på skolebænken
description: Fire udfordringer, som AI giver uddannelserne, og hvordan Maskinjournalen prøver at gøre dem mindre. Set fra stolen som maskinmesterstuderende.
date: 2026-12-08
draft: false
---

Alle i klassen har en AI i lommen. Den forklarer entalpi klokken elleve om aftenen, regner en pumpeeffekt på et
øjeblik og skriver gerne hele rapporten, hvis man beder den om det. Det er et stærkt værktøj, og det forsvinder ikke
igen.

Men det giver uddannelserne nogle problemer, som de stadig er ved at finde svar på. Jeg ser dem fra stolen som
studerende. Og fordi jeg har bygget hele den her side sammen med en AI, har jeg også set dem tæt på.

## 1. AI lyder lige så sikker, når den gætter

Det farlige er ikke, at AI tager fejl. Det gør alle kilder ind imellem. Det farlige er, at man ikke kan høre forskel
på, hvornår den ved noget, og hvornår den gætter.

Da jeg testede AI'en til siden her, gav den et afsnitsnummer i en standard fra hukommelsen, som om det var sikkert, og
rådede til at skrive det i opgaven uden at slå det op. Sidetal, paragraffer og årstal er lige dem, den oftest finder
på.

I et fag som vores betyder det noget. En forkert enhed i en pumpeberegning eller en grænseværdi, der er husket forkert,
giver ikke bare en dårlig karakter. Før eller siden ender fejlen ude på et anlæg.

## 2. AI kender ikke vores pensum

Vores pensum står i lærebøger, standarder og undervisernes slides. Det tilhører nogen andre, og man må ikke bare lægge
det ind i en AI. Så AI'en svarer ud fra det, den har læst på nettet, ofte på engelsk og med andre standarder end dem,
vi bliver undervist i.

Det, der mangler, er et åbent grundlag: formler, tal og tabeller på dansk, som er tjekket, og som man må give videre
til sin AI. Jeg har ikke fundet meget af den slags til maskinmestre.

## 3. Svaret er gratis, forståelsen er ikke

Før skulle man kæmpe sig igennem en opgave for at nå frem til facit. Nu får man facit med det samme. Men det var
kampen, der gav forståelsen. Til eksamen skal vi kunne forklare, hvorfor pumpen kaviterer, ikke bare skrive, at den
gør det. Et facit, man ikke selv kan forklare, er ikke ens eget.

## 4. Der er ingen fælles måde at bruge den på

I klassen bruger nogle AI til alt, mens andre har opgivet den, fordi den finder på ting. Skolerne siger med rette, at
vi skal passe på. Men der er langt fra "pas på" til en fast måde at arbejde på, hvor man kan se, hvad der er tjekket,
og hvad der ikke er.

## Mit bud: Maskinjournalen

Maskinjournalen løser ikke de fire problemer. Men den er bygget til at gøre dem mindre, og her er, hvad den gør ved
hvert af dem.

1. **En AI, der viser, hvor sikker den er.** Skill'en [Kilder og fakta](/skills/) får AI'en til at skelne mellem
   fakta, krav, tommelfingerregler og egne vurderinger, at henvise til kilder, man selv kan slå op, og at sige "det ved
   jeg ikke" i stedet for at finde på et sidetal.
2. **Tal, du må give din AI.** [Formler](/formler/), [begreber](/begreber/) og [stoftabeller](/stoftabeller/) ligger
   her under en åben licens og som filer på [GitHub](https://github.com/jarvis-core-01/maskinjournalen). Hver formel
   har et eksempel med tal, og siden bliver ikke bygget, hvis en formel ikke kan regnes med sine egne eksempeltal. Du
   kan give det hele til din AI uden at bryde nogens ophavsret, så den regner med tjekkede tal i stedet for at gætte.
   Det er det, linjen på forsiden betyder: rigtige tal til maskinmestre, for dig og din AI.
3. **Regn selv, og lad AI'en tjekke.** Brug [Formeltjek](/skills/) til at vende rollerne om: du regner opgaven, og
   AI'en går den efter trin for trin med enheder, en baglæns kontrol og en klar dom. Og når du skal forstå, hvordan en
   pumpe virker indeni, kan du dreje [3D-modellerne](/modeller/) rundt og se, hvor væsken løber.
4. **Tre enkle regler.** På [AI i studiet](/skills/) står de: tjek tallene, kend kilden, og læg ikke andres materiale
   ind. Det er ikke svært, men det er en fælles måde at gøre det på.

## Hvad siden ikke løser

Maskinjournalen afgør ikke, hvordan skolerne skal holde eksamen, når en AI kan skrive opgaven. Det er skolernes
opgave, og den er svær. Siden erstatter heller ikke lærebogen eller underviseren. Det er én studerendes materiale, og
fejl kan snige sig ind. Derfor er det hele åbent: finder du en fejl, kan du se den, rette den og dele rettelsen.

## Siden er selv et forsøg

Hele siden er bygget sammen med Claude. Jeg har ikke skrevet koden selv, men det er heller ikke koden, jeg skal lære.
Det er stoffet, og det er mit eget fra uddannelsen. Formlerne bliver regnet igennem, før de kommer på, og alt nyt
bliver tjekket for ophavsret, før det bliver lagt ud.

Sådan tror jeg, vi skal bruge AI i uddannelsen. Ikke forbyde den og ikke stole blindt på den. Lad den hjælpe, men regn
selv, og byg tjekket ind.

Er du studerende eller underviser og ser det anderledes, så hører jeg gerne fra dig. Opret et issue på
[GitHub](https://github.com/jarvis-core-01/maskinjournalen), eller skriv til mig på
[LinkedIn](https://www.linkedin.com/in/claus-holgersen-108bb5265/).

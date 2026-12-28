# Bidrag til Maskinatlas

Tak, fordi du vil hjælpe. En fejl i en formel, et bedre eksempel, en ny komponent eller en ny skill er alt sammen
velkomment.

## Sådan bidrager du

- **Fejl eller idé:** opret et issue. Skriv, hvad der er forkert, og hvor (gerne et link til siden), og giv en kilde,
  hvis du har en.
- **Rettelse eller nyt indhold:** send en pull request. Kør `npm run build` først, så du ser fejlene, før du sender.
  Bygget stopper, hvis en formel ikke kan regnes, hvis et fag peger på noget, der ikke findes, eller hvis en
  komponentmodel mangler noget.
- **Engelsk:** sitet findes også på engelsk (Machine Atlas, maskinatlas.dk/en/). Nyt indhold skal have sin engelske
  tekst med: formler og begreber i `src/data/en/`, komponenter i `src/komponenter/en/<id>.json`. Bygget siger præcis,
  hvad der mangler. Kan du ikke skrive den engelske tekst, så sig det i pull requesten, så skriver jeg den.

## Formler, begreber og stoftabeller

Filerne i `src/data/studie/` er et øjebliksbillede fra Formelsamlingen, min egen studieapp. Du må gerne rette direkte
i dem. Jeg fører rettelsen ind i appen, så den ikke forsvinder, næste gang data hentes.

- Hvert symbol i ligningen står i `v` med betydning, enhed og eksempeltal.
- Formlen skal kunne regnes med eksempeltallene, frem og baglæns, og enhederne skal gå op i SI. `npm run tjek`
  kontrollerer regningen og stopper ved fejl. Formler, hvor enhederne ikke går op, bliver kun vist, så læs outputtet.
- Enheder i SI og decimalkomma i teksten.

## Ophavsret: alt skal kunne deles

Indholdet er under CC BY-SA 4.0, så alle frit kan bruge og dele det. Derfor skal alt nyt være noget, der må deles.

**Må gerne komme med**

- Formler, fysiske konstanter, definitioner og andre fakta.
- Forklaringer, du selv har skrevet med dine egne ord.
- Dine egne opgavebesvarelser.
- Enkelte tal og eksempler fra bøger, datablade og undervisning, med kilden skrevet ved siden af.
- Rene data, du selv stiller op, fx stofdata eller mål fra et datablad, med kilden.
- Et enkelt tal fra en standard, fx en grænseværdi, med kilden.

**Må ikke komme med**

- Tekst, figurer eller tabeller kopieret, som de står i lærebøger, undervisernes slides, standarder eller andres
  opgaver.
- Sætninger, der er næsten ordrette fra sådan en kilde, også når nogle få ord er byttet om.
- Rækker af tabelværdier fra en standard (fx DS/HD 60364).

Grænsen går her: et tal er et faktum, men en tabel, som en forfatter har valgt ud og stillet op, er forfatterens
arbejde.
- Navne på skibe, virksomheder eller personer fra undervisningsmateriale og deres interne dokumenter. Skriv fx
  "et skib fra undervisningen".

Er du i tvivl, så spørg i et issue, før du sender det.

## Kilder

- Brug kun troværdige kilder: producenter, myndigheder, standardiseringsorganer og anerkendte opslagsværker.
- Skriv kilden så præcist, som du faktisk kender den. Gæt aldrig et sidetal, en paragraf eller en udgave.
- Krav og regler ændrer sig. Skriv, hvor den gældende regel kan slås op.

## Komponentmodeller

Følg skill'en i [skills/komponentmodel/SKILL.md](skills/komponentmodel/SKILL.md). Kort fortalt: modellen tegnes efter
producentens offentlige datablad og snittegning, alle dele fra styklisten kommer med, der står ingen talværdier på
modellen, og det, der er antaget, står i `kilde.antaget`. Bygget stopper, hvis noget af det mangler.

## Skills

En ny skill ligger i `skills/<navn>/SKILL.md` med et par testopgaver i `skills/<navn>/evals/` og en kort omtale i
`src/data/skills.ts`.

### Tjeklisten

Skillene til maskinmesterens opgaver skal igennem den samme tjekliste, uanset om de er lavet til Maskinatlas eller af
andre. De seks første punkter står kort på [maskinatlas.dk/skills/](https://maskinatlas.dk/skills/#tjekliste).

1. **Opgaven.** Den løser en opgave fra maskinmesterens arbejde: drift, vedligehold, projektering eller dokumentation.
   En studerende skal kunne bruge den samme skill til en opgave på studiet.
2. **Testet med og uden.** Den er kørt på mindst to opgaver fra faget, både med og uden skill og med samme prompt. Svaret
   bedømmes mod det, opgaven forventer, og resultatet står på skill'ens side, også det, der gik galt.
3. **Bedre end AI'en alene.** Med skill er svaret bedre på mindst ét punkt, der betyder noget (fx sikkerhed,
   kontrol af tallene eller kilder), og dårligere på intet, der betyder noget. Er AI'en lige så god eller bedre uden,
   kommer skill'en ikke med.
4. **Begrænsninger.** Omtalen siger, hvad den kræver, og hvad den ikke kan.
5. **Åben licens.** Den må bruges, ændres og deles (fx MIT, Apache 2.0 eller CC BY).
6. **Enheder og standarder.** Danske eller europæiske enheder og standarder, eller en tydelig note om, at den ikke
   bruger dem.
7. **Ophavsret.** Intet i testopgaver, billeder eller omtale er kopieret fra lærebøger, standarder eller
   undervisningsmateriale. Skaberens logo bruges kun med skriftlig tilladelse.

### Andres skills

En skill, som andre har lavet, skal også igennem det her:

8. **Fast version.** Der bliver linket til ét bestemt commit, ikke til main, så det, man henter, er det, der er testet. Det
   ligger i skaberens repo eller i Maskinatlas' egen fork på GitHub, hvis der er rettet fejl i den. Der lægges ingen kopi i
   dette repo. Kommer der en ny version, testes den igen, før linket flyttes.
9. **Kodegennemgang før kørsel.** Læs skill'en og dens scripts igennem, før de køres første gang: hvad de kører, om de
   går på nettet, og hvilke filer de skriver. En skill, der sender data ud, installerer noget uden at sige det eller
   skriver uden for sin egen mappe, kommer ikke med.
10. **Sandkasse.** Hver testkørsel sker i en frisk kopi i en midlertidig mappe, aldrig i dette repo.
11. **Kreditering.** Skaberens navn, et link og licensen står på kortet og på skill'ens side.
12. **Godkendelse.** Til sidst ser jeg den igennem og siger ja eller nej.

Omtalen, krediteringen og det testede commit står i `EKSTERNE` i `src/data/skills.ts`. Testopgaverne ligger i
`eksterne/<navn>/evals/`, og rådata fra testen (ét svar pr. kørsel, med og uden skill) i
`eksterne/<navn>/resultater.json`. Skill'ens side viser dem som grafer.

Har du fundet en god skill, som andre har lavet, så opret et issue med et link til den. Så tester jeg den efter
listen her.

Bruger du Claude Code, kan skill'ene [ny-formel](skills/ny-formel/SKILL.md) og [nyt-begreb](skills/nyt-begreb/SKILL.md)
lægge en formel eller et begreb ind efter reglerne her og bygge siden bagefter.

### Vagter

En vagt er et Claude Code-plugin i `vagter/<navn>/`: hooks i `hooks/hooks.json`, scripts i `scripts/`, en README og
testopgaver i `vagter/<navn>/evals/`. Den skal stå i `.claude-plugin/marketplace.json` og have en omtale i `VAGTER` i
`src/data/skills.ts`; ellers stopper bygget. Den skal igennem tjeklisten ovenfor (læs "skill" som "vagt"), og desuden:

- **Prøvet i en rigtig session.** Ud over testopgaverne skal den være kørt i en rigtig Claude Code-session, så det er
  vist, at hooks kører, og at den læser de rigtige felter.
- **Stopper ikke arbejdet ved egne fejl.** Fejler vagten selv, lukker den svaret igennem, og den stopper højst et fast
  antal gange i en tur, så den aldrig kører i ring.
- **Intet over nettet.** Den sender intet over nettet og bruger helst kun sprogets standardbibliotek.

## Sprog

Dansk, korte sætninger og decimalkomma. Fagene skrives med samme navn som i `src/data/fag.ts`.

## AI må gerne hjælpe

Du må gerne bruge AI til dit bidrag, men du står selv inde for det, du sender: tjek tallene, kend kilden, og læg ikke
andres materiale ind i AI'en. Se de tre regler på [maskinatlas.dk/skills/](https://maskinatlas.dk/skills/).

## Licens på dit bidrag

Når du sender en pull request, siger du ja til, at dit bidrag udgives under de samme licenser som resten: CC BY-SA 4.0
for indhold og MIT for kode. Se [LICENSE-INDHOLD.md](LICENSE-INDHOLD.md) og [LICENSE](LICENSE).

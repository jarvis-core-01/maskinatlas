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

Indholdet er under CC BY-SA 4.0, så alle frit kan bruge og dele det. Derfor skal alt nyt være noget, vi må dele.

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

Bruger du Claude Code, kan skill'ene [ny-formel](skills/ny-formel/SKILL.md) og [nyt-begreb](skills/nyt-begreb/SKILL.md)
lægge en formel eller et begreb ind efter reglerne her og bygge siden bagefter.

## Sprog

Dansk, korte sætninger og decimalkomma. Fagene skrives med samme navn som i `src/data/fag.ts`.

## AI må gerne hjælpe

Du må gerne bruge AI til dit bidrag, men du står selv inde for det, du sender: tjek tallene, kend kilden, og læg ikke
andres materiale ind i AI'en. Se de tre regler på [maskinatlas.dk/skills/](https://maskinatlas.dk/skills/).

## Licens på dit bidrag

Når du sender en pull request, siger du ja til, at dit bidrag udgives under de samme licenser som resten: CC BY-SA 4.0
for indhold og MIT for kode. Se [LICENSE-INDHOLD.md](LICENSE-INDHOLD.md) og [LICENSE](LICENSE).

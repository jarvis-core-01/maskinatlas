---
name: nyt-begreb
description: Lægger et nyt begreb ind i Maskinatlas' begrebsordbog (maskinatlas.dk/begreber/, en side pr. fag, GitHub-repoet maskinatlas) eller retter et, der findes. Den tjekker først, om begrebet allerede er der, vælger den rigtige kategori, skriver definitionen med egne ord (aldrig kopieret fra lærebog, slides eller standard), tilføjer symbol, enhed, formel og "se også", og bygger siden, før den er færdig. Brug den, når nogen vil tilføje, oprette, lægge ind, forklare til ordbogen eller rette et begreb, en definition eller et fagord på Maskinatlas eller i repoet maskinatlas (tidligere maskinjournalen) – også når de bare skriver "læg begrebet X ind", "vi mangler en forklaring af Y i ordbogen", "definitionen af Z er forkert" eller indsætter en tekst og beder dig lægge den ind.
---

# Nyt begreb til Maskinatlas

Begrebsordbogen på maskinatlas.dk bruges af studerende, der skal kunne forklare et begreb til eksamen, og af AI'er, der får filen som grundlag. En definition skal derfor være rigtig, kort og skrevet med egne ord, og begrebet skal ligge i en kategori, hvor det bliver vist. Ordbogen er under CC BY-SA 4.0, så intet må være kopieret fra en lærebog, undervisernes slides eller en standard.

Skriv på dansk med decimalkomma.

## Før du skriver

1. **Find repoet.** Du skal arbejde i en klon af github.com/jarvis-core-01/maskinatlas. Har brugeren ikke sagt hvor, så spørg. Læs `CONTRIBUTING.md`, hvis du ikke kender reglerne.
2. **Findes begrebet allerede?** Søg i `src/data/studie/begreber.json` på titlen, synonymer, symbolet og ord i definitionerne ("vandslag" og "trykstød", "MMS" og "motorværn"). Findes det, så sig det med id og link (maskinatlas.dk/begreber/<fag>/#<id>, fx /begreber/centrifugalpumper/#kavitation), og tilbyd at rette eller udbygge det i stedet for at lave en dublet.
3. **Vælg kategorien.** `fag` øverst i filen har fagene og deres kategorier (`kat`). Begrebet skal have en af dem; kategorien bestemmer, hvilket fags side det står på. Læs to–tre begreber i samme kategori, så det nye skrives i samme stil. Passer ingen kategori, så spørg brugeren, før du laver en ny.

## Ophavsret: egne ord

- Skriv definitionen selv ud fra din faglige viden. Tjek den gerne mod flere kilder, men gengiv ingen af dem.
- **Indsætter brugeren en tekst** fra en bog, slides, en standard eller en hjemmeside, så læg den ikke ind, som den er. Det gælder også med få ord byttet. Sig kort hvorfor, og skriv en ny definition fra bunden med egne ord, sætningsbygning og rækkefølge. Sammenlign bagefter med teksten: går en ordfølge på mere end fire–fem ord igen, så skriv den sætning om. Spørg, hvor teksten kommer fra, hvis det er uklart.
- Én talværdi fra en standard er et faktum. Rækker af tabelværdier fra en standard (fx DS/HD 60364) kommer ikke med.
- Navne på skibe, virksomheder og personer fra undervisningen kommer ikke med; skriv fx "et skib fra undervisningen".

## Felterne

Et rigtigt eksempel fra filen:

```json
{"id":"NPSHr","kat":"Pumpe og anlæg","t":"Krævet NPSH","s":"NPSH_r","kort":"pumpens krav – fra producenten",
 "d":"Net Positive Suction Head required: den NPSH, pumpen mindst skal have. Producenten bestemmer den som det punkt, hvor løftehøjden er faldet 3 % på grund af kavitation, så der skal altid være margin.",
 "f":"M = NPSH_a − NPSH_r > 0 (med margin)","u":"m","se":["NPSHa","kavitation"]}
```

| Felt | Indhold |
|---|---|
| `id` | Kort og unikt, kun a–z, A–Z, 0–9, - og _. Skriv æ, ø og å som ae, oe og aa (`trykstoed`). Forkortelser må beholde store bogstaver (`NPSHr`). |
| `kat` | En kategori fra `fag`. |
| `t` | Titlen, som den står på siden. Et synonym kan stå i parentes: "Trykstød (vandslag)". |
| `s` | Symbolet, hvis der er et. Fodtegn med `_` (`q_V`, `NPSH_r`); græske bogstaver som tegn (η, λ). |
| `kort` | Et stikord på få ord (højst ca. 60 tegn), med lille begyndelsesbogstav. Det vises i søgningen. |
| `d` | Definitionen: to–fire sætninger, typisk 150–350 tegn. Hvad det er, hvordan det virker eller måles, og hvorfor det betyder noget på et anlæg. |
| `f` | Formel eller regel som tekst med Unicode (`Δp = ρ · c · Δv`). Kun hvis der er en. |
| `u` | Enheden, hvis der er en (`m`, `bar`, `kJ/kg`). |
| `se` | Id'er på et til fire beslægtede begreber, der findes. |

**En god definition** svarer på det, en censor ville spørge om: hvad det er, hvad der sker fysisk, og hvad det betyder i praksis. Den bruger de samme ord og symboler som formlerne på siden. Den er præcis uden at være en lærebogsside.

## Formler i begreber

Har begrebet en formel i `f`, skal siden også have dens LaTeX. Giv den i feltet `tex` i den fil, du lægger ind; scriptet skriver den i `src/data/begreb-tex.ts`. Fodtegn skrives opret: `\Delta p = \rho \cdot c \cdot \Delta v`, `NPSH_{\mathrm{a}}`, `q_{\mathrm{V}}`. Se de andre poster i `begreb-tex.ts`. Teksten i `f` og `tex` skal vise den samme formel.

## Læg det ind

Skriv begrebet som et JSON-objekt (med `tex`, hvis der er en formel) i en midlertidig fil, opkaldt efter id'et, i systemets midlertidige mappe (fx `/tmp/<id>.json`, eller `%TEMP%` på Windows), ikke i repoet, så den ikke kommer med i et commit. Læg det ind med scriptet:

```
node <skill-mappe>/scripts/indsaet.mjs nyt-begreb.json --repo <repoet>
node <skill-mappe>/scripts/indsaet.mjs rettet-begreb.json --repo <repoet> --erstat
```

Scriptet kontrollerer felterne, at kategorien findes, at alle id'er under `se` findes, og at en formel har sin LaTeX. Det advarer om mulige dubletter, lægger begrebet efter de andre i samme kategori og bevarer filens formatering. Det foreslår også, hvilke begreber der kunne pege tilbage på det nye. Tilføj kun den henvisning, hvis den hjælper læseren.

Byg derefter siden i repoet:

```
npm run build
```

Skriv også den engelske tekst, for sitet findes på engelsk (Machine Atlas, /en/), og bygget stopper, hvis et begreb mangler sin. Den står i `src/data/en/begreber.json` under `begreber` med begrebets id: `t`, `kort` (hvis den danske har en), `d` og `u`, hvis enheden har et dansk ord. Britisk engelsk og decimalpunktum; symbol og formel skrives ikke om. En ny kategori skal også have sit engelske navn under `fag` i samme fil. Har formlens LaTeX ord i `\text{…}`, skal ordene også stå i `src/data/en/tex.json` (dansk → engelsk).

Bygget skal gå igennem uden fejl. Det stopper også, hvis en kategori eller et "se også"-id ikke findes, eller hvis en formel mangler sin LaTeX. Mangler `node_modules`, så kør `npm install` først.

## Til sidst

- Vis brugeren det nye begreb, og sig, at bygget gik igennem.
- Filerne i `src/data/studie/` er et øjebliksbillede fra Formelsamlingen, vedligeholderens studieapp. Skriv i beskeden eller pull requesten, at begrebet er nyt eller rettet, så det kommer ind i appen og ikke forsvinder ved næste hentning.
- Commit og push kun, hvis brugeren beder om det. Bidrag udefra sendes som en pull request.

## Hvad du ikke må

- Lav ikke en dublet af et begreb, der findes.
- Læg ikke kopieret eller næsten kopieret tekst ind.
- Opfind ikke en ny kategori uden at spørge.
- Ret ikke andre begreber eller filer, end opgaven kræver.

Kilde: Claus Holgersen, maskinatlas.dk/skills/, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/deed.da).

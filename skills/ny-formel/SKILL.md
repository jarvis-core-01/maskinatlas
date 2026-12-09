---
name: ny-formel
description: Lægger en ny formel ind på Maskinatlas (maskinatlas.dk, GitHub-repoet maskinatlas) eller retter en, der findes. Den tjekker først, om formlen allerede er der, og skriver den så i src/data/studie/formler.json med symboler, enheder, realistiske eksempeltal, forklaring med egne ord og eksempler på brug. Den sørger for, at enhederne går op i SI uden skjulte konstanter, og kører formeltjekket, før den er færdig. Brug den, når nogen vil tilføje, oprette, lægge ind eller rette en formel, ligning eller regneregel på Maskinatlas eller i repoet maskinatlas (tidligere maskinjournalen) – også når de bare skriver "læg formlen for X ind", "vi mangler Torricelli", "kan du lave en formel til siden for Y" eller "formlen for Z er forkert på siden".
---

# Ny formel til Maskinatlas

Formlerne på maskinatlas.dk har en regner, der regner præcis med det, der står i `formler.json`. En forkert enhed eller en skjult konstant (fx /367 for m³/h og kW) giver forkerte tal til alle, der bruger siden. Formeltjekket stopper bygget ved fejl, men kun hvis formlen er skrevet, så tjekket kan se dem. Derfor er de tre vigtigste ting: ingen dubletter, enheder der går op i SI, og eksempeltal, der kan regnes frem og tilbage.

Skriv på dansk med decimalkomma i teksterne.

## Før du skriver

1. **Find repoet.** Du skal arbejde i en klon af github.com/jarvis-core-01/maskinatlas. Har brugeren ikke sagt hvor, så spørg. Læs `CONTRIBUTING.md`, hvis du ikke kender reglerne.
2. **Findes formlen allerede?** Søg i `src/data/studie/formler.json` på navnet, symbolerne, ligningen og søgeordene, og prøv synonymer og andre skrivemåder ("udstrømning" og "Torricelli", "akseleffekt" og "motoreffekt"). En variant med andre enheder er ikke en ny formel, for regneren omregner selv. Findes den, så sig det med id og link (maskinatlas.dk/formler/<område>/#<id>), og ret den eksisterende i stedet for at lave en dublet, hvis brugeren vil det.
3. **Må den lægges ud?** Formler og fysiske love er fakta. Forklaringen og eksemplerne skal være skrevet med dine egne ord og ikke kopieret fra en lærebog, undervisernes slides eller en standard. Rækker af tabelværdier fra en standard (fx DS/HD 60364) kommer ikke med.
4. **Vælg området.** Find det rigtige område (`o`) i `omraader` øverst i filen, og læs to–tre formler fra samme område, så den nye skrives i samme stil.

## Felterne

Et rigtigt eksempel fra filen:

```json
{"id":"te-varmestroem","o":"termo","n":"Varmestrøm (massestrøm)","eq":"Phi = m_dot * c_p * Delta_T",
 "v":{"Phi":["Varmestrøm","kW"],"m_dot":["Massestrøm","kg/s",2],"c_p":["Specifik varmekapacitet","kJ/(kg K)",4.18],"Delta_T":["Temperaturforskel","K",20]},
 "k":"Den mest brugte formel i varme- og køleanlæg: massestrøm × cp × ΔT.",
 "brug":["Beregn varmeeffekten fra en luftkøler ud fra luftens massestrøm.","Dimensionér varmebatteriet i et AHU-anlæg ud fra ønsket ΔT."],
 "t":["varme","effekt","varmeveksler","fjernvarme","køling"],"top":true}
```

| Felt | Indhold |
|---|---|
| `id` | `<områdeforkortelse>-<kort navn>`, fx `st-darcy`. Brug samme forkortelse som de andre i området. Det skal være unikt. |
| `o` | Områdets id fra `omraader`. |
| `n` | Navnet, som det står på siden, på dansk. Lovens navn kan stå i parentes. |
| `eq` | Ligningen i math.js-skrivemåde: `*` og `/`, `^` for potens, `sqrt()`, `log()` er den naturlige logaritme og `log10()` titalslogaritmen, `pi`. Fodtegn skrives `q_V`, græske bogstaver med navn (`eta`, `rho`, `Delta_p`). Den størrelse, regneren som standard skal finde, står alene til venstre (ellers sæt `find`). |
| `v` | Hvert symbol: `[betydning, enhed, eksempeltal]`. Den størrelse, der søges, har intet eksempeltal. Enheder skrives som math.js-enheder: `m^3/h`, `kJ/(kg K)`, `kg/m^3`, `degC`, `%`, `rpm`, `bar`, `kW`. Dimensionsløse størrelser har enheden `""`. |
| `k` | Forklaringen med egne ord, én–to sætninger: hvad formlen siger, og hvornår den gælder. |
| `brug` | To korte eksempler fra en maskinmesters hverdag (skib, forsyning, industri, bygningsanlæg). |
| `t` | Søgeord med små bogstaver. |
| `c` | Konstanter (fx `g`, `R`), som regneren ikke skal løse for. |
| `kilde` | Kun hvis formlen er en tilnærmelse, en tommelfingerregel eller kun gælder i et snævert område. Den vises på siden som "Bemærk: …". |
| `top`, `neg`, `chk`, `find` | Valgfrie. `top`: bruges ofte. `neg`: et negativt resultat er normalt. `chk`: advarsler, fx `[["pH < 7","Surt"]]`. `find`: den størrelse, regneren finder som standard. |

## Enhederne skal gå op

Regneren omregner alt til SI, før den regner. Derfor skal ligningen være dimensionsmæssigt rigtig:

- **Ingen skjulte konstanter.** `P = q_V * H / 367` (kW, m³/h og m) er pumpens hydrauliske effekt med enhederne gemt i 367. Skriv i stedet `P = rho * g * q_V * H` med enhederne i `v`; regneren klarer selv m³/h og kW. Det samme gælder 3600, 1000, 9550, 60 og lignende.
- **Temperaturforskelle har enheden `K`**, ikke `degC`. Med `degC` lægger regneren 273,15 til og regner forkert. Absolutte temperaturer i gaslove og forhold må gerne være `degC`; de bliver omregnet til kelvin.
- **Procent:** enheden `%` og eksempeltallet i procent (70), ikke 0,7.
- **Empiriske formler**, der kun gælder i bestemte enheder: giv konstanterne enheder, hvis det kan lade sig gøre. Ellers melder tjekket formlen under "enheder at tjekke i hånden"; forklar det så i `kilde`.

## Eksempeltallene

- Brug realistiske tal fra et rigtigt anlæg (en kølevandspumpe, en kedel, en elmotor). De er det første, den studerende ser på siden.
- Formlen skal kunne regnes frem og baglæns med dem: tjekket løser for hver variabel og forventer eksempeltallet tilbage.
- Regn selv resultatet (gerne i kode), og vurdér, om det er realistisk.

## Læg den ind

Skriv formlen som et JSON-objekt i en midlertidig fil, opkaldt efter id'et, i systemets midlertidige mappe (fx `/tmp/<id>.json`, eller `%TEMP%` på Windows), ikke i repoet, så den ikke kommer med i et commit. Læg den ind med scriptet:

```
node <skill-mappe>/scripts/indsaet.mjs ny-formel.json --repo <repoet>
node <skill-mappe>/scripts/indsaet.mjs rettet-formel.json --repo <repoet> --erstat
```

Scriptet kontrollerer felterne og enhederne for de typiske fejl, advarer om mulige dubletter og skjulte konstanter, lægger formlen efter de andre i samme område og bevarer filens formatering. Læs advarslerne, og ret dem, der er rigtige.

Kør derefter i repoet:

```
npm run tjek
```

Det skal give "0 fejl", og den nye formel må ikke stå under "Enhederne går ikke op", medmindre det er forklaret i `kilde`. Mangler `node_modules`, så kør `npm install` først. Kan du, så kør også `npm run build`, så siden bliver bygget med formlen.

**Den engelske tekst.** Sitet findes også på engelsk (Machine Atlas, /en/), og bygget stopper, hvis en formel mangler sin engelske tekst. Skriv den i `src/data/en/formler.json` under `formler` med formlens id: `n`, `k`, `v` (symbol → betydning, uden enhed), `brug` og `t` med lige så mange punkter som på dansk, og `chk` og `kilde`, hvis den danske har dem. Britisk engelsk og decimalpunktum; symboler og ligning skrives ikke om. Læs et par formler fra samme område, så fagordene bliver de samme.

Hører formlen til et eksamensområde i et fag, så kan dens id stå under området i `src/data/fag.ts` (bygget tjekker, at id'et findes). Foreslå det, men gør det kun, hvis brugeren vil.

## Til sidst

- Vis brugeren den nye post og resultatet af tjekket.
- Filerne i `src/data/studie/` er et øjebliksbillede fra Formelsamlingen, vedligeholderens studieapp. Skriv i beskeden eller pull requesten, at formlen er ny eller rettet, så den kommer ind i appen og ikke forsvinder ved næste hentning.
- Commit og push kun, hvis brugeren beder om det. Bidrag udefra sendes som en pull request.

## Hvad du ikke må

- Lav ikke en dublet af en formel, der findes.
- Skriv ikke en formel med en skjult enhedskonstant.
- Kopiér ikke forklaringer eller eksempler fra lærebøger, slides eller standarder.
- Ret ikke andre formler eller filer, end opgaven kræver.

Kilde: Claus Holgersen, maskinatlas.dk/skills/, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/deed.da).

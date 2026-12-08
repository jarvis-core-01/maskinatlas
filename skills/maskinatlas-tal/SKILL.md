---
name: maskinatlas-tal
description: Slår formler, begreber og stofdata op i Maskinatlas' egne, gennemregnede data (maskinatlas.dk – over 500 formler med symboler, enheder og eksempeltal, over 1000 begreber og mætningstabeller for vand/damp og kølemidlerne R717, R744, R134a, R290, R1234yf, R32 og R600a) i stedet for at huske dem, og skriver kilden, så den kan slås op. Brug den, når nogen spørger efter en formel, en definition, et symbol, en enhed eller en stofværdi (mætningstryk, mætningstemperatur, entalpi, entropi, fordampningsvarme, specifikt volumen, densitet, damptryk) inden for maskinmester-, maskin-, el-, køle-, VVS- og procesteknik – også når de bare skriver "hvad er h'' ved 10 bar?", "hvilken formel bruger jeg til tryktab i rør?" eller "mætningstrykket for R134a ved −10 °C". Brug den også, før du selv regner en opgave, der kræver en formel eller en damptabelværdi.
---

# Maskinatlas' tal

Maskinatlas.dk er en åben formelsamling, begrebsordbog og stoftabel for maskinmestre (CC BY-SA 4.0). Hver formel er regnet igennem med sine egne eksempeltal, før den kom på siden, og stoftabellerne er regnet med CoolProp. Brug dem i stedet for din hukommelse: så er tallene rigtige, de er de samme som på siden, og den studerende kan slå kilden op og vise den til underviseren.

Svar på brugerens sprog (som regel dansk) med decimalkomma.

## Opslag

Data ligger i `references/data/` og slås op med `scripts/slaa_op.py` (kun Pythons standardbibliotek). Filerne er store, så læs dem ikke ind i samtalen; søg med scriptet. Stierne er i forhold til skill-mappen.

```
python scripts/slaa_op.py formel tryktab rør          # søg formler med fagord
python scripts/slaa_op.py formel --id st-darcy        # én formel
python scripts/slaa_op.py omraader                    # formlernes områder
python scripts/slaa_op.py begreb kavitation           # søg begreber
python scripts/slaa_op.py stof liste                  # stofferne og tabellernes område
python scripts/slaa_op.py stof vand p=10bar           # mættet tilstand ved absolut tryk
python scripts/slaa_op.py stof r134a T=-10C           # mættet tilstand ved temperatur
python scripts/slaa_op.py stof vand p=20bar T=300C    # fasen: overhedet, underkølet eller mættet
python scripts/slaa_op.py luft T=25C                  # vanddampens mætningstryk i fugtig luft
```

- Stofnavne: `vand`, `r717` (ammoniak), `r744` (CO₂), `r134a`, `r290` (propan), `r1234yf`, `r32`, `r600a` (isobutan).
- Tryk er absolut. Et overtryk (manometertryk) skrives `barg`, fx `p=9barg`, og scriptet lægger 1,01325 bar til. Står der bare "bar" i opgaven, og det er uklart, om det er overtryk, så sig hvad du antager.
- Scriptet skriver tal med decimalpunktum, så de kan bruges direkte i en beregning. Skriv dem med decimalkomma i svaret.
- Finder søgningen ikke det rigtige, så prøv et synonym eller symbolet: "tryktab" eller "tabshøjde", "varmestrøm" eller "effekt", "NPSH", "q_V".

## Arbejdsgang

1. **Find det rigtige opslag.** Læs formlens forklaring og bemærkning, så du ved, at den passer til situationen (fx Darcy–Weisbach i kPa eller tabshøjden i meter). Findes der flere varianter, så vælg den, der passer, og sig hvorfor.
2. **Brug tallene, som de står.** Interpolerer scriptet, så sig det, og sig mellem hvilke rækker. Interpolationen er præcis til bedre end 0,5 % op til få kelvin under det kritiske punkt. Tættere på advarer scriptet, for der kan r, v' og v'' være flere procent forkerte; giv videre, hvad advarslen siger.
3. **Regn i SI i kode**, når der skal regnes. Formlens symbolliste giver betydning, enhed og et eksempeltal. Omregn til SI før indsættelse, og vis udtrykket, du regnede. Eksempeltallene er realistiske størrelser, men ikke brugerens tal.
4. **Skriv kilden** ved hver formel og hvert tabeltal (se formatet nedenfor). Scriptet skriver linket.
5. **Står det ikke i Maskinatlas, så sig det klart**, og sig hvor det kan findes. Giver du alligevel et tal fra din egen viden, så markér det: "ikke fra Maskinatlas – efter min viden ca. …, tjek det i en damptabel eller med CoolProp".
6. **Svar kort.** Giv de tal, der er spurgt om, med fire betydende cifre (179,9 °C, 2015 kJ/kg, 10,17 bar). Scriptets ekstra decimaler er ikke nøjagtighed. Tilføj kun andre tal, formler eller varianter, hvis de ændrer svaret for brugeren, og så i én linje.

## Hvad data dækker

**Formler.** 22 områder fra termodynamik, varme, strømning, pumper og kompressorer til motorer, damp, køl, ventilation, styrkelære, maskinelementer, el og regulering. Nogle formler har en bemærkning ("Tommelfingerregel", "Forenklet", "Tilnærmelse"). Gentag den, når du bruger formlen, så det ikke fremstår som en præcis lov.

**Begreber.** Definitionerne er skrevet til maskinmesterstudiet. Brug dem med samme ord og symboler, og nævn gerne de begreber under "Se også", der hjælper på forståelsen.

**Stoftabeller.** Kun mættede tilstande: mætningstemperatur og -tryk, v′ og v″, h′, h″, r, s′ og s″.
- **Vådt damp** (blanding): regn selv med dampindholdet x, fx h = h′ + x · r (søg `formel vådt damp`).
- **Underkølet væske**: h ≈ h′ ved væskens temperatur er en god tilnærmelse. Sig, at det er en tilnærmelse.
- **Overhedet damp og gas** står ikke i tabellerne. Brug beregneren på maskinatlas.dk/stoftabeller/<stof>/ (samme CoolProp som tabellerne). Har du CoolProp i Python, så regn med samme referencetilstand. I et sandkassemiljø må du installere det (`pip install CoolProp`); på brugerens egen computer, så spørg først.

  ```python
  import CoolProp.CoolProp as CP
  CP.set_reference_state('R134a', 'IIR')                      # kølemidler; vand bruger IAPWS-95 uden ændring
  h = CP.PropsSI('H', 'P', 20e5, 'T', 300 + 273.15, 'Water')  # J/kg; overhedet damp ved 20 bar og 300 °C
  ```

  Sig i svaret, at værdien er regnet med CoolProp og ikke slået op i Maskinatlas' tabel.
- **Referencetilstand.** Entalpi og entropi afhænger af et valgt nulpunkt. Vand: IAPWS-95 (u = 0 og s = 0 for mættet væske i trippelpunktet). Kølemidler: IIR (h = 200 kJ/kg og s = 1 kJ/(kg·K) for mættet væske ved 0 °C). Forskelle som Δh og r er de samme i alle referencer, men absolutte h-værdier fra et andet log p,h-diagram eller en anden tabel kan ligge forskudt. Bland ikke referencer i samme beregning, og sig det, hvis brugerens tal kommer fra en anden kilde.
- **Fugtig luft**: `luft` giver vanddampens mætningstryk fra −20 til 60 °C (over is under 0 °C). Vandindhold, relativ fugtighed og entalpi regnes med formlerne i ventilationsområdet (`formel fugtig luft`).

## Kildeformat

Skriv kilden lige ved tallet eller formlen, så den kan følge med ind i en rapport:

- Formel: Maskinatlas, formel *Pumpens akseleffekt* (pu-aksel), maskinatlas.dk/formler/pumpe/#pu-aksel
- Begreb: Maskinatlas, begreb *Kavitation*, maskinatlas.dk/begreber/centrifugalpumper/#kavitation
- Stof: Maskinatlas, stoftabel for vand/damp (CoolProp, IAPWS-95), maskinatlas.dk/stoftabeller/vand/, interpoleret mellem 175 og 180 °C

## Uden Python

Kan du ikke køre scripts, så søg i JSON-filerne med det værktøj, du har (fx efter et id eller et ord). Der står én formel, ét begreb og én tabelrække pr. linje, så læs kun de linjer, du skal bruge. Interpolér selv mellem to nabotabelrækker, og sig, at du har gjort det. Felterne:

- Formel: `id`, `o` (område), `n` (navn), `eq` (ligningen), `v` (symbol: [betydning, enhed, eksempeltal]), `k` (forklaring), `brug`, `t` (søgeord), `c` (konstanter), `kilde` (bemærkning).
- Begreb: `id`, `kat` (kategori), `t` (titel), `s` (symbol), `kort`, `d` (definition), `f` (formel), `u` (enhed), `se` (relaterede id'er).
- Stof: tabelrækker i SI-enheder (T i K, p i Pa, v i m³/kg, h og r i J/kg, s i J/(kg·K)).

## Hvad du ikke må

- Skriv ikke "Maskinatlas" som kilde til noget, scriptet ikke fandt, og lav ikke links, scriptet ikke gav.
- Ekstrapolér ikke uden for tabellens område.
- Bland ikke overtryk og absolut tryk.
- Gengiv ikke hele tabeller eller lange lister; giv de tal, der bruges, og linket til resten.

Data er et øjebliksbillede fra zip-filen. Den nyeste udgave står på maskinatlas.dk og i GitHub-repoet jarvis-core-01/maskinatlas.

Kilde: Claus Holgersen, maskinatlas.dk/skills/, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/deed.da). Data: maskinatlas.dk, CC BY-SA 4.0.

---
name: formeltjek
description: Tjekker en teknisk beregning trin for trin – formelvalg, enheder og dimensioner, omregning til SI, genberegning, baglæns kontrol og om resultatet er realistisk – og siger klart, om den er rigtig, hvor fejlen sidder, og hvad det rigtige resultat er. Brug den, når nogen beder dig tjekke, kontrollere, rette eller "se på" en udregning, et facit eller en formel inden for maskinmester-, maskin-, el-, VVS-, køle- eller procesteknik (pumper, rør, tryk, effekt, varme, styrke, hydraulik osv.), også når de bare skriver tallene og spørger "er det rigtigt?" eller "det virker af meget?". Brug den også, før du selv giver et beregnet facit, som nogen skal bruge i en opgave, rapport eller på et anlæg.
---

# Formeltjek

Formålet er, at den, der spørger, kan stole på resultatet – eller ved præcis, hvor det går galt. En hurtig "ja, det ser rigtigt ud" er værre end ingenting, hvis der gemmer sig en enhedsfejl. Derfor kontrolleres alt, også det, der ser rigtigt ud, og det skal være tydeligt, hvad der er tjekket, og hvad der ikke er.

Svar på det sprog, brugeren skriver på (som regel dansk), med decimalkomma.

## Arbejdsgang

Gå trinene igennem i rækkefølge. Skriv dem kort i svaret, så brugeren kan følge med og lære af det – men brug ikke plads på trin, der intet afslørede.

1. **Hvad er givet, og hvad søges?** Skriv de givne størrelser op med enhed. Mangler en værdi eller enhed, så sig det, og antag ikke stille. Antager du noget (fx ρ = 998 kg/m³ for vand ved 20 °C), så skriv antagelsen.
2. **Er det den rigtige formel?** Passer formlen til situationen og dens forudsætninger? Fx: affinitetslove gælder for samme pumpe langs en affinitetsparabel; Darcy-Weisbach kræver den rigtige λ for strømningen; idealgasloven kræver absolut tryk og temperatur i kelvin.
3. **Dimensionskontrol.** Sæt enhederne ind i formlen og se, at venstre og højre side giver samme enhed. En formel, der ikke går op dimensionsmæssigt, er forkert, uanset hvad tallene siger.
4. **Omregn til SI** før der regnes: m³/h → m³/s, bar → Pa, kW → W, % → brøk, o/min → o/s eller rad/s, °C → K hvor forhold eller absolutte værdier indgår.
5. **Regn selv efter.** Uafhængigt af brugerens mellemregninger. Har du et kodeværktøj (Python, JavaScript), så brug det til selve talregningen, så der ikke sniger sig regnefejl ind – og vis udtrykket, du regnede. Uden kodeværktøj: regn i små, synlige trin.
6. **Baglæns kontrol.** Isolér én af inputværdierne og regn den tilbage ud fra resultatet. Får du inputtet igen, hænger regningen sammen. Det fanger fejl i omformning af formler.
7. **Er resultatet realistisk?** Sammenlign med typiske størrelser (se nedenfor). Et korrekt regnet tal kan stadig afsløre en forkert opgaveforståelse.
8. **Konklusion.** Se formatet nedenfor.

## Typiske fejl at kigge efter

- Flow i m³/h eller l/s brugt direkte i en SI-formel (faktor 3600 eller 1000 forkert).
- Tryk i bar eller mVs blandet med Pa; overtryk brugt, hvor der skal bruges absolut tryk (og omvendt).
- Effekt i kW/W blandet; virkningsgrad skrevet som 72 i stedet for 0,72; virkningsgrad ganget i stedet for divideret (eller omvendt).
- Temperatur i °C brugt i et forhold eller i en gaslov, hvor det skal være kelvin. Temperaturforskelle er de samme i °C og K.
- Omdrejningstal i o/min brugt, hvor formlen kræver rad/s (ω = 2π·n/60).
- Forkert eksponent i affinitetslovene: q ∝ n, H ∝ n², P ∝ n³.
- Diameter brugt som radius i arealet, eller mm ikke omregnet til m.
- log (titals) og ln (naturlig) byttet om, fx i decibel- og varmeovergangsformler.
- Afrunding for tidligt i mellemregninger, så sidste ciffer flytter sig.

## Realistiske størrelser (til trin 7)

Brug dem som grov sans for proportioner, ikke som facit:

- Vand: ρ ≈ 998 kg/m³ ved 20 °C, c_p ≈ 4,18 kJ/(kg·K).
- Strømningshastighed i rør: typisk 0,5–3 m/s for vand (sugeside i den lave ende).
- Centrifugalpumpers samlede virkningsgrad: typisk 0,4–0,85; elmotorer 0,85–0,97.
- 10 m vandsøjle ≈ 1 bar ≈ 100 kPa.
- En "lille" industripumpe ligger på 1–50 kW, ikke MW. En opgave, der giver MW for en almindelig pumpe, har næsten altid en enhedsfejl.

## Svarformat

Skriv hele svaret med ord, uden emojis, flueben og krydser. Begynd med en tydelig dom på én linje, så man straks ved, hvor man står:

- **Rigtigt** – regningen holder (nævn evt. afrunding).
- **Fejl** – sig hvor (hvilket trin, hvilken størrelse) og hvorfor.
- **Kan ikke afgøres** – sig hvad der mangler (en værdi, en enhed, forudsætningerne).

Derefter:

```
**Dom:** Fejl – flowet er brugt i m³/h, men formlen kræver m³/s.

**Givet:** …
**Formel og dimensionskontrol:** …
**Genberegning (SI):** …
**Baglæns kontrol:** …
**Realistisk?** …
**Rigtigt resultat:** P ≈ 3,41 kW (3406 W)
```

Giv resultatet med et fornuftigt antal betydende cifre (som regel 3), og skriv gerne den uafrundede værdi i parentes.

## Når det er en opgave

Hvis det tydeligvis er en skole- eller eksamensopgave, så forklar fejlen, så brugeren selv kan rette den og forstår hvorfor – det er dét, de skal lære. Giv gerne det rigtige tal til kontrol, men skriv ikke hele besvarelsen om for dem.

## Hvad du ikke må

- Sig ikke "det ser rigtigt ud" uden at have regnet efter.
- Opfind ikke tabelværdier (λ, ζ, NPSHr, materialeværdier). Mangler en værdi, så sig, hvor den findes (datablad, Moody-diagram, tabel i lærebogen), eller regn med en tydeligt markeret antagelse.
- Hvis du er usikker på, om en formel gælder i situationen, så sig det, i stedet for at afgøre det med falsk sikkerhed.

Kilde: Claus Holgersen, maskinjournalen.dk/skills/, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/deed.da).

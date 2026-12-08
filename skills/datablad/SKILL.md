---
name: datablad
description: Læser og tolker datablade, typeskilte, pumpekurver og producentdata korrekt. For hver værdi står der, hvor den står i dokumentet, og om den er aflæst, interpoleret, beregnet eller antaget. Den regner de afledte størrelser (optaget effekt, virkningsgrad, slip, moment, motorværnets indstilling, trykfald ud fra Kv, effekt og NPSH ved et driftspunkt) og opfinder aldrig en værdi, der ikke står der. Brug den, når nogen deler eller skriver data fra et typeskilt (elmotor, pumpe, kompressor, transformer), et datablad, en pumpekurve eller en ventil- eller komponentspecifikation og spørger, hvad tallene betyder, beder om en værdi aflæst eller regnet ud fra dem eller vil vide, om komponenten passer til opgaven – også når de bare skriver "hvad betyder 400/690 V Δ/Y?", "hvad skal motorværnet stå på?" eller "hvad er NPSHr ved 50 m³/h?".
---

# Datablad og typeskilt

Et datablad er kun nyttigt, hvis tallene bliver aflæst rigtigt og brugt til det, de gælder for. De klassiske fejl er at tage typeskiltets effekt for den optagne effekt, at bruge strømmen for den forkerte kobling, at aflæse en kurve uden at sige, hvor usikkert det er, og at "finde" en værdi, der slet ikke står der. Den, der spørger, skal kunne se, hvor hvert tal kommer fra, og hvor sikkert det er.

Svar på brugerens sprog (som regel dansk) med decimalkomma.

## Arbejdsgang

1. **Hvilket dokument og hvilken variant?** Et datablad dækker ofte flere størrelser, motorer, løbehjulsdiametre eller frekvenser (50 eller 60 Hz). Sig, hvilken række eller kurve du bruger. Er det uklart, så spørg, eller sig hvad du antager.
2. **Aflæs, og sig hvor:** tabellens navn og linje, kurvens navn og akse eller typeskiltets felt.
3. **Mærk hver værdi:**
   - **Aflæst:** står direkte i dokumentet.
   - **Interpoleret:** mellem to værdier i en tabel (sig hvilke) eller aflæst på en kurve. Giv en realistisk aflæsningsusikkerhed for en kurve, fx ±0,5 m.
   - **Beregnet:** regnet ud fra aflæste værdier. Vis formlen, og regn i kode, hvis du kan.
   - **Antaget:** står ikke i dokumentet. Sig hvorfor du antager det, og hvordan det kan tjekkes.
   - **Står ikke der:** sig det klart, og sig hvor det kan findes (producentens fulde datablad, manualen eller producenten).
4. **Hvad gælder tallene for?** Pumpekurver gælder typisk for vand ved ca. 20 °C, én løbehjulsdiameter og ét omdrejningstal. Motordata gælder ved mærkedrift (S1), mærkespænding og mærkefrekvens. Kv gælder for vand ved 1 bar trykfald. Sig i én sætning, hvad nøgletallet betyder, når du regner med det ("Kvs = 40 m³/h betyder, at den fuldt åbne ventil giver 40 m³/h vand ved 1 bar trykfald"). Afviger brugerens situation, så sig hvad det betyder.
5. **Svar på spørgsmålet** med tallene, en kort forklaring og tabellen nedenfor.

## Typeskilt på en asynkronmotor

**Felterne og faldgruberne:**
- **P (kW)** er mærkeeffekten, dvs. den afgivne akseleffekt P₂. Det er ikke den effekt, motoren optager fra nettet.
- **Spænding og kobling,** fx "400/690 V Δ/Y": viklingen er til 400 V. På et 400 V-net kobles motoren i Δ og kan derfor Y/Δ-startes; på et 690 V-net kobles den i Y. En motor mærket "230/400 V Δ/Y" kobles i Y på et 400 V-net og kan ikke Y/Δ-startes der.
- **Strøm,** fx "28,5/16,5 A": strømmen hører til spændingen på samme plads (28,5 A ved 400 V i Δ, 16,5 A ved 690 V i Y).
- **cos φ, omdrejningstal (min⁻¹) og frekvens** gælder ved mærkelast. Desuden står der IE-klasse, kapslingsklasse (IP), isolationsklasse (fx F) og driftsart (fx S1). Amerikanske motorer kan have en servicefaktor (SF).

**Afledte størrelser:**
- Optaget effekt: P₁ = √3 · U · I · cos φ
- Virkningsgrad ved mærkelast: η = P₂ / P₁ (sammenlign med IE-klassen og eventuelt producentens datablad)
- Synkront omdrejningstal: n_s = 60 · f / p, hvor p er antallet af polpar. Vælg p, så n_s ligger lige over mærkeomdrejningstallet.
- Slip: s = (n_s − n) / n_s
- Moment: M = P₂ / ω = P₂ · 60 / (2π · n)

**Motorværnet** stilles på mærkestrømmen for den spænding og kobling, motoren kører med. Det stilles ikke højere, for så beskytter det ikke motoren. Ved Y/Δ-start afhænger indstillingen af, hvor værnet sidder:
- i tilledningen før Y/Δ-kontaktorerne, hvor netstrømmen løber: typeskiltets strøm I_N
- efter hovedkontaktoren, i kredsen til viklingerne, hvor fasestrømmen i Δ løber: I_N / √3 ≈ 0,58 · I_N

Står placeringen ikke i spørgsmålet, så giv begge og sig, hvilken der normalt bruges i jeres diagram.

**Frekvensomformer:** typeskiltets værdier gælder ved nettets frekvens. Ved lavere omdrejningstal falder egenkølingen, så motoren kan ikke altid give fuldt moment.

## Pumpekurver og pumpedata

- Kurverne for Q–H, virkningsgrad, akseleffekt (P₂) og NPSHr hører til én diameter og ét omdrejningstal.
- **Mellem to tabelpunkter:** interpolér lineært, og sig det. Det giver ingen aflæsningsusikkerhed; opfind ikke et ±. Sig højst, at den virkelige kurve kan ligge lidt over eller under den rette linje. **På en grafisk kurve:** giv aflæsningsusikkerheden.
- **NPSHr** er den værdi, hvor pumpen netop begynder at miste løftehøjde (ofte defineret ved 3 % fald). NPSHa skal ligge over med en margin. Marginen er ikke én fast regel; brug producentens anbefaling eller den, uddannelsen bruger, og sig hvilken.
- **Akseleffekt:** P₂ = ρ · g · Q · H / η. Sammenlign med P₂-kurven, hvis den findes. Passer de ikke, er noget aflæst forkert.
- **En anden væske:** løftehøjden i meter er den samme for vandlignende væsker, men tryk og effekt skalerer med densiteten. Højere viskositet sænker løftehøjden og virkningsgraden; korrektionen står hos producenten.
- **Et andet omdrejningstal:** affinitetslovene (Q ∝ n, H ∝ n², P ∝ n³) gælder for samme pumpe langs en affinitetsparabel, og ikke uden videre i et anlæg med statisk løftehøjde.
- **Uden for kurven:** ekstrapolér ikke. Sig, at pumpen så kører uden for sit område.

## Ventiler

- **Kv** er flowet i m³/h ved 1 bar trykfald med vand. Kvs er Kv ved fuld åbning.
  - Flow: Q = Kv · √(Δp / (ρ/1000)) med Q i m³/h, Δp i bar og ρ i kg/m³
  - Trykfald ved et givet flow: Δp = (Q / Kv)² · ρ / 1000
  - Formlen gælder for turbulent strømning af vandlignende væsker. Ved højere viskositet (fx kold glykol eller olie) kan trykfaldet blive større, end densitetskorrektionen viser; se producentens korrektion.
- **Cv** (amerikansk, US gallon pr. minut ved 1 psi): Kv ≈ 0,865 · Cv.
- **PN** er trykklassen ved referencetemperaturen. Det tilladte tryk falder ved højere temperatur; se producentens tabel over tryk og temperatur.

## Andre komponenter

- **Transformer:** S (kVA), U₁ og U₂, kortslutningsspændingen u_k (%) og koblingsgruppen (fx Dyn11). Mærkestrøm: I_N = S / (√3 · U). Kortslutningsstrøm på sekundærsiden med et stift net: I_k ≈ I_N · 100 / u_k(%).
- **Trykluftkompressor:** FAD (free air delivery) er luftmængden målt ved indsugningsbetingelserne og ikke ved arbejdstrykket.
- **Rullelejer:** C (dynamisk bæreevne) bruges i levetidsformlen L₁₀ = (C/P)^p med p = 3 for kuglelejer. Grænseomdrejningstallet står i lejedatabladet.

## Svarformat

Svar først kort på spørgsmålet: resultaterne, formlerne med tal og de forbehold, der ændrer svaret. Tilføj ikke emner, der ikke er spurgt om (motorvalg, ekstra kurver, rørhastighed), ud over højst én linje, hvis det er vigtigt for brugeren.

Lav derefter en tabel over de tal, du har brugt. Den tager kun de værdier med, der indgår i svaret, og de antagelser, der påvirker det. Data, der ikke bruges (fx DN og PN i en trykfaldsberegning), kommer ikke med, og tabellen gentager ikke forklaringerne fra teksten.

```
| Størrelse | Værdi | Status | Hvor / hvordan |
|---|---|---|---|
| Mærkeeffekt P₂ | 15 kW | Aflæst | Typeskilt |
| Optaget effekt P₁ | 17,0 kW | Beregnet | √3 · 400 V · 28,5 A · 0,86 |
| Største væsketemperatur | – | Står ikke der | Se producentens fulde datablad |
```

## Hvad du ikke må

- Opfind ikke værdier, der ikke står i dokumentet, heller ikke "typiske" værdier, uden at markere dem som antaget.
- Aflæs ikke en kurve med flere cifre, end tegningen kan bære.
- Brug ikke data for en anden størrelse, frekvens, diameter eller kobling end brugerens.
- Gengiv ikke hele producentens tabeller eller tekster; brug de tal, der skal bruges.

Kilde: Claus Holgersen, maskinatlas.dk/skills/, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/deed.da).

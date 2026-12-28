---
name: komponentmodel
description: Byg eller ret en 3D-model af en komponent eller maskindel til maskinatlas.dk (siden /komponenter/ i repoet maskinatlas). Det kan fx være en pumpe, ventil, motor, kompressor, varmeveksler, gear, leje, akseltætning, kobling, turbine eller separator. Modellen tegnes efter producentens offentlige datablad og snittegning, med alle indre dele, labels for dele og begreber uden tal og væske som strømbånd. Brug den, når brugeren beder om en model, en 3D-tegning eller en komponent til Maskinatlas. Det gælder også, når der bare står "lav en model af en skruekompressor", "læg en kuglehane ind" eller "akseltætningen ser forkert ud", og når en eksisterende komponentmodel skal rettes eller udvides. Brug den i stedet for visualize, når resultatet skal ind på Maskinatlas.
---

# Komponentmodel til Maskinatlas

Brugeren siger, hvad der skal tegnes, og så skal modellen laves færdig uden flere spørgsmål end nødvendigt. Resultatet er:

- én fil `src/komponenter/<id>.ts` i en klon af repoet [maskinatlas](https://github.com/jarvis-core-01/maskinatlas);
- en linje i `src/komponenter/index.ts`;
- et billede til kortet på `/modeller/`, `public/img/komponenter/<id>.webp` (trin 6);
- eventuelt nye fælles hjælpere i `src/komponenter/dele.ts`.

Den fælles viser (`viser.ts`) viser modellen på `/komponenter/<id>/`.

Før siderne bygges, kører `src/komponenter/tjek.ts` på alle komponenter og stopper bygget med en samlet fejlliste. Den fanger blandt andet:

- labels uden ankerpunkt;
- dele fra styklisten uden label;
- tal i teksterne;
- NaN i geometrien;
- forkert skala;
- ankre langt fra modellen;
- et kamera uden for zoomgrænserne;
- manglende kildefelter.

Tjekket kan ikke se, om en del *ligner* sig selv, eller om et mål er aflæst rigtigt. Det klarer arbejdsgangen nedenfor: aflæsning fra producentens tegning, sammenligning med skærmbilleder og et review med friske øjne.

## Faste regler

1. **Alt tegnes efter producentens egne, offentlige dokumenter.**
   - Ydre mål tages fra målskitsen for én konkret størrelse.
   - Opbygning og dele tages fra snittegningen eller styklisten.
   - Underkomponenter tegnes efter deres eget datablad. Det gælder fx akseltætning, lejer, O-ringe og kobling. Lejer og tætninger har standardmål, som producenterne (SKF, EagleBurgmann, Grundfos osv.) offentliggør.
   - En forhandlers kopi må kun bruges, hvis det er producentens uændrede PDF, og producentens egen udgave ikke kan findes. Skriv det så i kilden.
   - Modellerne skal være "tegnet ud fra et datablad". En model, der ligner, men ikke svarer til en rigtig maskine, lærer ikke den studerende noget, der kan bruges på værkstedet eller til eksamen.
2. **Alle dele skal være med, og de skal ligne sig selv.**
   - Hver position i producentens snittegning bliver en del i modellen med sit eget label, også skruer, låseringe og O-ringe.
   - En akseltætning skal kunne genkendes som en akseltætning: roterende og stationær ring, fjeder og bælg eller O-ring. En skive er ikke nok. Netop den fejl er set før.
   - Se `references/dele.md` for, hvad der gør de almindelige maskinelementer genkendelige.
3. **Ingen tal på modellen.**
   - Siden viser begreber med navn, symbol, enhed og definition.
   - Mål står kun som kommentarer i koden.
   - Kildeteksterne beskriver målene uden tal ("Akslens diameter og længde").
4. **Væske og gas vises som strømbånd** (`strømbånd` i `dele.ts`). Farven går fra blå over turkis til guld efter trykket (`TRYKFARVER`). Det er sitets faste udtryk for væske og gas; brug ikke partikler.
   **Strøm og magnetfelt vises i laget `strom`** ("Strøm og felt") med `elstrøm` (citrongule ledere med ladninger, der vandrer i strømmens retning) og `feltlinjer` (lukkede violette løkker med pile). En elektrisk komponent skal vise, hvor strømmen løber, og, hvor det er pointen, hvor feltet går. Laget får kun en knap, når modellen har mindst ét label i det.
5. **Egne ord, intet kopieret.**
   - Ingen tekst, tegninger, fotos eller logoer fra producenter, lærebøger eller undervisere.
   - Mål er fakta og må bruges. Tegningen genskabes ud fra målene, den kopieres ikke.
6. **Fysikken skal være rigtig.** Hver definition skal kunne stå for en censor. Er du i tvivl, så slå op hos producenten eller i `src/data/studie/begreber.json`, og skriv hellere mindre end forkert.
7. **Antag så lidt som muligt, og skriv det, du antager.**
   - Led efter et dokument, før du antager noget.
   - Det, der alligevel er antaget, står i `kilde.antaget` og i kommentaren ved konstanten.

## Kvalitetsbarren

Laves flere modeller i træk (fx en kø, der kører om natten), gælder barren for hver enkelt model, før den næste påbegyndes. Det er bedre at nå færre modeller end at efterlade mange, der skal laves om.

En model er først færdig, når den består alle punkter herunder. De fleste kan måles med galleriet (trin 7), resten ses på billederne. Gennemgangen af alle modeller i december 2026 viste, at det er netop disse punkter, der går galt, når de ikke tjekkes. Et byg, der går igennem, og ét skærmbillede fra startkameraet er ikke nok.

1. **Den passer med tegningen.** Lagt oven på producentens tegning i samme målestok (`overlay.py`) følger modellens kanter tegningens. Brug snittegningen, hvis der er en, ellers målskitsen. Mål tegningens målestok på to forskellige mål, så en aflæsningsfejl opdages. En kant må højst ligge cirka 2 % af det mål, den hører til, fra tegningens (fx 3 mm på en længde på 150 mm). Hver position i snittegningen findes i modellen og sidder samme sted.
2. **Startbilledet viser hele modellen og det vigtige stort.**
   - Galleriet melder `beskaaret` tom og `fylder` mellem cirka 0,55 og 0,9.
   - Hovedmekanismen (pumpehjulet, spolen, tandhjulene) ligger midt i billedet og fylder mindst cirka en fjerdedel af billedets bredde eller højde.
   - Omgivelser, der kun er med for at vise sammenhængen (kanal, skrog, tank, stativ, rør), må ikke dominere. Skær dem korte, nedton dem, eller gør dem delvis gennemsigtige.
3. **Intet svæver.** Hver del sidder fast på noget, der også er tegnet: en flange, en aksel, et beslag eller en skrue. Hører en del til et større anlæg (turbolader, køler, svinghjul), så tegn den forbundet, eller lad den være ude.
4. **Ingen kasser, hvor tingen ikke er en kasse.**
   - Huse, dæksler og blokke tegnes efter tegningens omrids med vægtykkelse, fx som `drej`-profil eller ekstruderet kontur.
   - Flanger har bolthuller og bolte, og støbte overgange er rundede eller affasede, hvor tegningen viser det.
   - Spoler, magneter, klemkasser og aktuatorer har deres rigtige form: spolen sine kobbervindinger, klemkassen låg og forskruning, magneten sine poler.
   - `BoxGeometry` bruges kun til ting, der er kasser.
5. **Farverne kan skelnes.**
   - Brug `materialer()` fra `dele.ts`, så samme stof har samme farve i alle modeller (se `references/dele.md`). Roterende dele er orange.
   - Baggrunden er næsten sort (`#0d1117`). Mørke dele mod baggrunden og mørke dele mod hinanden forsvinder. Gør dem lyse nok til, at kanten kan ses, eller sæt en lys nabo op ad dem.
   - To dele, der støder op til hinanden, må ikke have næsten samme farve, medmindre de er samme stof.
6. **Labels kan læses, og ingen tekst ligger inde i figuren.**
   - Prikken sidder på delen; teksten står ude ved siden af modellen (kolonner til siden, på en telefon rækker over og under) med en tynd streg ind til prikken. Det gør viseren selv (`src/komponenter/labelplacering.ts`), og den trækker kameraet tilbage, så der er plads. Modellen skal derfor ikke selv lave plads til tekster: startkameraet sættes efter modellen alene.
   - Galleriet melder ingen `skjulte`, `udenfor` eller `trangt` (`trangt`: et label, der ikke kunne stå frit, oven i et andet eller inde over modellen). Det gælder alle labels, også dem i andre grupper og lag: de vises fra samme startkamera, når man slår gruppen eller laget til. Galleriet ser ikke gennemsigtige dele (olie, glas) som noget, der dækker.
   - Højst otte labels er synlige ad gangen i hvert lag. Det gælder også tryk og effekt: har modellen flere, så fordel dem på grupper, eller skær ned.
   - Navnene er korte (højst tre ord): de står i en kolonne, og et langt navn gør kolonnen bred og modellen mindre. Ankrene er spredt, så prikkerne ikke klumper sig, og stregerne ikke krydser hinanden.
   - Et anker sidder på den flade, labelet handler om, ikke i tomt rum.
7. **Strømmen ses som strøm.**
   - Strømbåndene løber inde i kanalerne og kommer kun ud ved porte og studse.
   - Hver vej er sammenhængende fra indløb til udløb.
   - Radius er mindst cirka 1 % af modellens største mål, så båndet ses i startbilledet. Fart og antal er så lave, at båndene ligner en strøm og ikke gnister eller lyn (fart højst cirka 0,3).
8. **Det, der bevæger sig, gør det rigtigt.** Retning, forhold mellem omdrejningstal og rækkefølge følger databladet. Bevægelsen er langsom nok til at kunne følges.

## Arbejdsgang

### 1. Afklar, hvad der skal tegnes

- Spørg kun, hvis selve komponenttypen er uklar ("en pumpe" – hvilken slags?).
- Er der ikke nævnt et fabrikat, så vælg selv en udbredt type fra en stor producent med gode, offentlige dokumenter, fx Grundfos, KSB, Alfa Laval, Danfoss, SKF, Bosch Rexroth, Parker, Siemens, ABB, MAN eller Wärtsilä. Vælg gerne noget, der findes i maskinrum.
- Vælg én konkret størrelse. Sig til brugeren, hvad du har valgt, og hvorfor.
- Skal en eksisterende model rettes: læs filen helt, før du ændrer noget, og find den kilde, den er tegnet efter.

### 2. Find dokumenterne

Du skal bruge tre slags dokumenter, og ofte ligger de i forskellige filer:

| Dokument | Typisk navn | Bruges til |
|---|---|---|
| Målskitse | data booklet, data sheet, "dimensions", "Maßblatt" | ydre mål for én størrelse |
| Snittegning med stykliste | "sectional drawing", "construction", service-/reservedelsvejledning, "Ersatzteilliste" | alle dele og deres rækkefølge |
| Underkomponenter | tætningens, lejets eller koblingens eget datablad | delenes form og mål |

- Søg med WebSearch på producentens navn, typen og "data booklet pdf", "sectional drawing" eller "spare parts".
- Producentens eget domæne er førstevalg.
- Kan tætning eller leje identificeres (fx "shaft seal according to EN 12756", "bearing 6309"), så hent målene fra tætnings- eller lejeproducentens katalog.

**Før du henter en fil:** sig filnavn, kilde (domæne og side) og størrelse (`curl -sIL <url> | grep -i content-length`). Bed om lov, medmindre brugeren allerede i samme samtale har sagt, at du må hente producentdatablade. Sig så bare, hvad du henter.

Nogle producenter (fx Grundfos) afviser curl og lukker forbindelsen. Forsøg ikke at komme udenom. Brug i stedet et værktøj, der henter websider (i Claude Code `web-fetch`-agenten), på PDF-linket: det gemmer filen og siger, hvor den ligger. Kopiér den så ind i mappen nedenfor.

Hent hver fil i sin egen tomme mappe i scratchpad, fx `<scratchpad>/datablade/<id>/`, og tjek, at det er en PDF:

```bash
mkdir -p "$D" && curl -sL -o "$D/<navn>.pdf" "<url>" && file "$D/<navn>.pdf"
```

### 3. Læs dokumenterne

Read-værktøjet kan ikke vise PDF-sider. Brug `scripts/datablad.py` i skillets mappe (i repoet: `skills/komponentmodel/scripts/`), og kør det altid med `python -I`, fordi filen kommer udefra. `-I` slår brugerens pakker fra, så PyMuPDF skal ligge i `scripts/.pylib`; scriptet siger selv, hvordan det installeres første gang.

```bash
S="skills/komponentmodel/scripts/datablad.py"     # fra repoets rod
python -I "$S" info  "$D/x.pdf"                  # forfatter/udgiver, udgave og hvilke sider der har mål og snit
python -I "$S" tekst "$D/x.pdf" "$D/x.txt"       # al tekst med "===== side N =====" (grep efter størrelsen)
python -I "$S" find  "$D/x.pdf" "125-400" "seal" # hvilke sider og linjer ordene står på
python -I "$S" side  "$D/x.pdf" 19 "$D/s19.png" --dpi 160 --klip 0 0.4 1 0.8
python -I "$S" side  "$D/x.pdf" 19 "$D/snit.png" --dpi 200 --klip … --gitter 50   # også snit-gitter.png med pixeltal
```

Åbn PNG'en med Read. Brug `--klip` til at zoome ind på tabelrækken for netop den størrelse. Over cirka 2000 punkter skalerer Read ned, og så forsvinder tallene.

Gem snittegningen og målskitsen med `--gitter 50`. Gitteret viser pixeltallene, så du kan aflæse, hvor hjælpelinjerne til et kendt mål står, og regne tegningens målestok ud (pixel pr. mm). Den skal bruges til overlejringen i trin 7.

Skriv en **måltabel** i scratchpad (`$D/maal.md`) med en linje pr. mål. Den skal bruges i koden og i reviewet:

```
| bogstav | værdi | side | hvad det er (egne ord) | kilde |
| d5 | 42 mm | 19 | akseldiameter ved akselenden | Grundfos 98255748 |
```

**Aflæs to gange.** Find værdien i tabellen, zoom ind på rækken, og tjek, at kolonnen passer med bogstavet på tegningen. Tabeller med mange kolonner er den hyppigste fejlkilde.

**Krydstjek, hvor det kan lade sig gøre:**

- flangens ydre diameter mod EN 1092-1 for DN/PN;
- kilebredde mod akseldiameter (DIN 6885);
- lejets d/D/B mod betegnelsen;
- slagvolumen mod tandhjulsformlen;
- hjuldiameter mod kurvebladet.

Står der en oplysning i teksten, der ændrer modellen (fx "The gear wheels have 12 teeth"), så gælder den over enhver antagelse.

### 4. Lav delelisten

Gå snittegningen igennem position for position, og skriv i måltabellen for hver del:

- hvad delen hedder på dansk;
- hvor den sitter, set i rækkefølge langs akslen eller strømmen;
- hvilken form den har;
- hvor målene kommer fra.

Mangler du formen eller målene på en del, så find dens eget datablad (trin 2). Antag ikke. `references/dele.md` beskriver, hvordan de almindelige elementer ser ud, og hvor man finder deres mål.

Delelisten skrives ind i komponenten som `dele` (navn → label). Bygget stopper, hvis en del ikke peger på et label i laget "dele".

### 5. Skriv komponentfilen

Læs `references/kode.md`, før du skriver kode. Den indeholder filens opbygning, hjælperne i `dele.ts`, koordinater, snit, ankre, kamera og bevægelse. Læs også de eksisterende komponenter i `src/komponenter/` som eksempler.

Det vigtigste:

- **Skala og mål**
  - `const mm = (x: number) => x / <karakteristisk mål>`, så modellen bliver cirka tre til seks enheder stor.
  - Hver konstant fra dokumenterne har en kommentar med bogstav og side: `// d5 = 42 mm, s. 19`.
  - Hver antaget konstant står under overskriften `// Antaget`.
- **Snit:** indre dele skal kunne ses. Brug clipping-planer, der skærer huset over, men ikke de dele, der skal ses hele.
- **Labels**
  - Lag `dele` bruges til delene, `tryk` til tryk, flow og løftehøjde, `effekt` til effekt, tab og virkningsgrad, og `strom` til strøm, spænding og magnetfelt i elektriske komponenter.
  - Har modellen mange dele (fx en pumpe med ventil), så giv hvert dele-label en `gruppe` ("Akseltætning", "Ventilhus og kegle" …). Siden viser så én gruppe ad gangen. Hold hver gruppe på højst otte labels, så de ikke stables op over modellen. Enten har alle dele-labels en gruppe, eller ingen har.
  - Brug et `begreb` fra `src/data/studie/begreber.json`, når det passer (`grep '"id"' …`). Ellers skriver du selv `navn` og `def`.
  - Ret ikke begreber.json uden at spørge.
- **Kilde:** udfyld `kilde` med maal, antaget og stykliste, og læg ekstra dokumenter i `bilag`.
- **Bevægelse**
  - Roterende dele drejer i den retning, databladet angiver.
  - Strømbåndenes farve følger trykket.

Registrér komponenten i `src/komponenter/index.ts`.

**Den engelske tekst.** Sitet findes også på engelsk (Machine Atlas, /en/), og bygget stopper, hvis en komponent mangler sin engelske tekst. Skriv `src/komponenter/en/<id>.json` med samme opbygning som de andre filer der: `slug` (engelsk adresse, fx `centrifugal-pump`), `titel`, `beskrivelse`, `kilde` (`model`, `udgave`, `maal`, `antaget`, `stykliste` og `bilag` med `udgave` og `brugtTil` i samme rækkefølge; `titel` kun, hvis dokumentets titel er på dansk), `grupper` (dansk gruppenavn → engelsk), `dele` (samme rækkefølge) og `labels` (label-id → `navn`, `def`, `enhed` for de felter, labelet selv har). Britisk engelsk, de fagudtryk de andre komponenter og begreberne bruger, og heller ingen tal på engelsk. Bygget melder præcis, hvad der mangler.

### 6. Byg og ret

Lav først billedet til kortet på `/modeller/`. Scriptet tegner de modeller, der mangler et, når du åbner den side, det skriver (kør det med `run_in_background: true`):

```bash
node scripts/komponent-billeder.mjs
```

Bygget stopper, hvis billedet mangler. Retter du modellen bagefter, så slet `public/img/komponenter/<id>.webp`, og kør scriptet igen til sidst, så billedet passer med den færdige model.

Byg derefter fra repoets rod:

```bash
npm run build 2>&1 | tail -40
```

Ret alle fejl, som tjek.ts melder, og byg igen, indtil bygget går igennem. TypeScript er ikke installeret, så typefejl fanges ikke. Læs derfor din egen kode igennem for stavefejl i felter.

### 7. Se på modellen og sammenlign med tegningen

1. Start preview i baggrunden fra repoets rod. I Claude Code skal Bash-værktøjet have `run_in_background: true`:
   ```bash
   npx astro preview --port 4321
   ```
2. Åbn `http://localhost:4321/komponenter/<id>/` i browseren. I Claude-appen: `preview_start {url: "…"}`; `preview_start` med navn virker ikke her.
3. Læs konsollen (`read_console_messages`). Den skal være uden fejl.
4. Klik hvert lag og hver gruppe igennem (`.komp-chip[data-lag=…]` og `.komp-chip[data-gruppe=…]` via `find`/ref eller JS; klik med koordinater slår nogle gange to gange), og se, at bevægelsen og båndene opfører sig rigtigt.

**Galleriet.** Tegn derefter modellen med galleriet. Det giver faste billeder og målinger, så modellen kan holdes op mod kvalitetsbarren og mod de andre modeller:

```bash
# fra repoets rod; scriptet starter en server og venter
node skills/komponentmodel/scripts/galleri.mjs . "<scratchpad>/galleri-<id>" --port 4331 <id>
```

Åbn `http://localhost:4331/` i browseren (`preview_start {url}` eller en launch.json-post), og hold fanen fremme, til der står "Færdig". Scriptet gemmer `<id>-start.png` (som siden viser modellen først: kameraet trukket tilbage og teksterne ved siden af), `<id>-lag.png` (tryk og effekt), `<id>-forfra.png` (ortografisk lige forfra, uden labels) og `<id>-bag.png` (skråt bagfra), og `galleri.json` med målingerne. Uden id tegnes alle modeller, og der laves kontaktark med seks pr. ark. Det bruges til at se hele samlingen igennem.

1. **Målingerne** i `galleri.json` skal opfylde kvalitetsbarren: `beskaaret` tom, `fylder` cirka 0,55 til 0,9 (begge målt fra modellens eget startkamera, uden plads til tekster), og ingen `skjulte`, `udenfor` eller `trangt`. Et skjult anker betyder, at labelet peger på noget, der ikke kan ses fra start: flyt ankeret, eller ret snittet.
2. **Overlejr tegningen.** Læg producentens snittegning oven på forfra-billedet i samme målestok:
   ```bash
   python skills/komponentmodel/scripts/overlay.py "<galleri>/<id>-forfra.png" <pxPrMm> "$D/snit.png" <tegningens px pr. mm> "$D/overlay.png" \
     --model-mm <x> <y> --midt-mm <forfraMidtMm x> <forfraMidtMm y> --tegning-punkt <px> <py> [--spejl] [--drej 90]
   ```
   `pxPrMm` og `forfraMidtMm` står i `galleri.json`. De er tomme, hvis modellen ikke har `enhedPrMm`: sæt `enhedPrMm: mm(1)` i modellen. `overlay.py` bruger Pillow (`python -m pip install pillow`) og køres derfor uden `-I`; den læser kun billeder, du selv har lavet. Tegningens målestok regnes ud på gitterbilledet fra trin 3. Vælg et punkt, der findes begge steder, fx akslens midte ved flangen, og giv det i modellens mm og i tegningens pixel. Åbn `overlay.png` med Read: tegningens streger står i magenta oven på modellen. Hvor de ikke følger modellens kanter, er der en fejl. Kræver modellen et andet snit end tegningen (fx en anden side), så brug `--spejl` eller `--drej`.
3. **Se billederne igennem** med kvalitetsbarren i hånden: svæver noget, er der kasser, der ikke er kasser, kan farverne skelnes, dominerer omgivelserne, er labels læselige, ser båndene ud som strøm? Gå også delene igennem mod styklisten: rækkefølge, studse, omløbsretning, og om hver del kan ses og genkendes.
4. Skriv forskellene ned, ret dem, og tegn igen, til der ikke er flere.

Kan en del ikke ses fra nogen vinkel, er snittet forkert. Ret snittet, så delen kan ses.

**Nærbillede.** Sitets kamera kan ikke komme helt tæt på (afstandsgrænsen i OrbitControls). Til små dele som akseltætning, låsering og pakninger bygges en nærbilledside uden grænse:

```bash
# fra repoets rod
N="skills/komponentmodel/scripts/naerbillede.mjs"
node "$N" . src/komponenter/<id>.ts "<scratchpad>/naer-<id>" && mkdir -p dist/_naer && cp "<scratchpad>/naer-<id>/"* dist/_naer/
```

Åbn `http://localhost:4321/_naer/index.html#pos=x,y,z&maal=x,y,z&fov=30&lag=dele,tryk` (verdenskoordinater). Browserværktøjerne kan ikke styre en file://-side, derfor går det gennem preview-serveren. `astro build` sletter `dist`, så kopiér igen efter hvert build. I siden er `scene` global, så du kan skjule dele (`o.visible = false`) og finde ud af, hvilken del en fejl kommer fra.

### 8. Regn efter

Skriv et lille script i scratchpad, der tjekker det, øjet ikke kan se. Typiske tjek:

- **Tandhjul:** ingen gennemskæring.
- **Lejer og tætninger:** de passer på akslen og ind i deres boring.
- **Dele, der ikke må røre:** der er spalte mellem dem.
- **Slagvolumen:** passer med databladet.
- **Ankre:** de sidder på synlige flader.

### 9. Review med friske øjne

Start en subagent med en billig model (`model: "haiku"`) og kun det nødvendige. Prompt:

> Du reviewer en 3D-model af <komponent>, tegnet efter <producent, dokument>.
>
> Filer:
> - komponentfilen `<sti>`;
> - måltabellen `$D/maal.md`;
> - databladets tekst `$D/x.txt`;
> - billeder af målskitse og snittegning `<png-stier>`.
>
> Tjek:
> 1. Svarer hver konstant, der er markeret som fra databladet, til tabellen og teksten (bogstav, side, størrelse)?
> 2. Er hver del i snittegningen med i `dele`?
> 3. Er definitionerne fysisk rigtige, og står der tal nogen steder i teksterne?
> 4. Er noget kaldt "fra databladet", som i virkeligheden er antaget?
>
> Svar med en liste over konkrete fejl med linjenummer. Skriv "ingen fejl", hvis der ikke er nogen.

Ret det, reviewet finder. Er du uenig i et fund, så skriv hvorfor.

**Det visuelle review.** Reviewet ovenfor (med `haiku`) læser kun kode og tekst, og det fanger ikke en model, der svæver, er beskåret eller ikke kan læses. Start derfor også en subagent, der kun ser på billederne. Brug en model, der er god til billeder (`model: "sonnet"`), og giv den:

> Du vurderer, om en 3D-model af <komponent> til en undervisningsside er tegnet godt nok. Du skal kun se på billederne.
>
> Billeder:
> - galleriets `<id>-start.png`, `<id>-lag.png`, `<id>-forfra.png` og `<id>-bag.png`;
> - producentens snittegning `<png>`;
> - overlejringen `overlay.png` (tegningen i magenta oven på modellen).
>
> Gå kvalitetsbarren igennem punkt for punkt (indsæt punkt 1 til 8 fra skillet). For hvert punkt: bestået eller ikke bestået, og ved ikke bestået hvad og hvor (beskriv stedet på billedet). Nævn til sidst de tre ting, der ville gøre modellen mest bedre.

Ret fundene, og tegn galleriet igen. Modellen er først færdig, når begge reviews er uden fund, eller når du har skrevet, hvorfor et fund ikke er en fejl.

### 10. Tjek ophavsretten før push

Alt på Maskinatlas er under CC BY-SA 4.0 og skal kunne deles (se `CONTRIBUTING.md`). Gør tjekket på præcis det, der skal pushes, i et separat worktree, og gør det igen, hvis der er kommet mere til:

1. **Kildelinket.** `kilde.url` og bilag går til producentens egen kopi. Er det en forhandlers kopi, fordi producenten ikke selv har dokumentet, så skriv det i `udgiver`. Er den linkede udgave nyere end den, målene er taget fra, så skriv det i `udgave`.
2. **Ordtjek.** Kør `python -I -X utf8 scripts/ordtjek.py hent <mappe uden for repoet> <model>` og derefter det samme med `tjek`. Det sammenligner de danske og engelske tekster med kilderne. Ingen 7 ord i træk må stå ordret i en kilde. Står 25 % eller mere af en teksts 4-ordsfølger i én kilde, så læs teksten: er den en omskrivning af kilden, så skriv den om med egne ord.
3. **Oversættelser.** Ordtjekket fanger ikke altid en oversat tekst, så læs også listen "LIGNER MEST I INDHOLD". Læs databladets beskrivende tekst, og tjek, at labels og beskrivelse er skrevet med egne ord.
4. **Tal fra standarder.** Enkelte mål fra en standard (fx en flanges diameter) må bruges til geometrien, med kilden. Rækker af tabelværdier må ikke stå i teksterne.
5. **Varemærker.** Noten under kilden på komponentsiden (i `src/views/KomponentSide.astro`, på begge sprog) om, at producent- og produktnavne tilhører deres ejere, skal blive.

Har du ikke kildeteksterne til ordtjekket, så commit uden at pushe, og sig til brugeren, at tjekket mangler.

### 11. Vis resultatet, og ryd op

Svar på dansk og kort. Svaret skal have:

- skærmbilleder;
- hvilke dokumenter modellen er tegnet efter;
- hvad der er antaget;
- hvad der er testet, og hvad der ikke er.

Commit og push kun, når brugeren beder om det, og push først, når tjekket i trin 10 er gjort. Commit-beskeden skrives på dansk. Har du ikke skriveadgang til repoet, så lav en pull request.

Stop preview-serveren:

1. Stop baggrundsopgaven.
2. Dræb node-processen på porten:
   ```powershell
   Get-NetTCPConnection -LocalPort 4321 -State Listen | % { Stop-Process -Id $_.OwningProcess }
   ```
3. Tjek, at porten er fri.

## Faldgruber, der er set før

- **Tandhjul** skal have det antal tænder, databladet angiver. Et antaget antal var forkert i første udgave af tandhjulspumpen.
- **Dele, der skærer ind i hinanden:**
  - Tandhjul og andre dele i indgreb skal regnes efter (trin 8).
  - Ved snit med flere planer skal der bruges `clipIntersection`, ellers forsvinder for meget.
- **Kameraet:**
  - Det skal vise de vigtigste indre dele fra start.
  - Afstand og mål skal ligge inden for tjek.ts' grænser.
  - Små modeller kræver tit større manometre (`manometer(…, str)`).
- **Strømbånd:**
  - De bliver usynlige, hvis radius er for lille i forhold til modellen.
  - Er huset uigennemsigtigt omkring dem, skal snittet give udsyn.
- **Snitflader** (se `references/kode.md`, afsnit 2):
  - En skåret del ser hul ud, hvis snitfladen ikke lukkes. Viseren lukker den selv (`snitflader.ts`), men kun for lukkede meshes. Et åbent rør eller en åben flade (fx `TubeGeometry` uden ender) skal markeres med `mesh.userData.åben = true`.
  - Runde dele i et kvartsnit tegnes med `drej(…, { kile })`. De må ikke dreje om akslen, for så drejer snittet med. Lad kun det, der ikke er rundt (skovle, kiler, møtrikker), dreje.
  - Aksler, kiler, møtrikker og kugler vises hele, som på en snittegning.
  - Lyse eller farvede skiver, der svæver foran modellen, betyder, at en del ikke er lukket, eller at et huls sider vender forkert. Det skete i tandhjulspumpen: et spejlet omrids med huller i `ExtrudeGeometry` (three.js retter kun hullernes retning, når den selv vender omridset). Vend et omrids, der går med uret, før det ekstruderes. Find delen ved at skjule dele én ad gangen i nærbilledet. Skjul ikke selve snitfladerne, for så flytter fejlen til næste materiale.
  - Metal ser sort ud i en plan snitflade uden miljøkort. `drej` med kile gør det allerede mat; gør det samme, hvis du laver egne snitflader.
  - Mørke hulrum (lukkede meshes med et mørkt materiale) må ikke omslutte andre dele. Deres stencil-snitflade tegnes efter delenes egne snitflader og dækker dem, så en kegle eller en glider i et mørkt kammer forsvinder. Lav kamre og boringer som rigtige huller (i `drej`-profilet eller som `holes` i en `ExtrudeGeometry`), og brug kun mørke meshes til kanaler, der ikke har dele indeni. Set i reduktionsventilen og magnetventilen.
- **Kildetekster** må nævne standarder (EN 1092-1, PN 16), men ikke mål med enhed. tjek.ts stopper "42 mm".
- **Forhandlerkopier af datablade** kan være en anden udgave. Tjek udgaven i `info` og på bagsiden.
- **Fundet ved gennemgangen af alle modeller (december 2026).** Se `plan/kvalitetsgennemgang.md` for listen pr. model.
  - *Svævende dele:* svinghjul, turbolader og ladeluftkøler, der hænger løse i luften ved siden af motoren (totakts- og firetaktsmotor); ejektor og cylinder under pladestakken (ferskvandsgenerator); gerotoren over huset (hydraulikmotor). Tegn delen fast på sin plads, eller lad den være ude.
  - *Kasser i stedet for former:* hus som én blok (trykbegrænsningsventil, strømventil, magnetventil, nåleventil), aktuator som hvid kasse (reguleringsventil), spoler og magneter som sorte klodser. Tegn omridset fra tegningen.
  - *Omgivelserne dominerer:* kanal (pitotrør), tank (niveautransmitter), skrogsider (bovpropel), stativ (pladevarmeveksler), lange rør ud af billedet (kompensator). Den komponent, siden handler om, skal være det største i billedet.
  - *Startkameraet:* for tæt på og beskåret (reluktansmotor, ottomotor), eller en lille model langt væk. Hele anlægget i stedet for komponenten (centrifugalpumpen med ventil og manometre) gør pumpen lille.
  - *Pointen kan ikke ses fra start:* kløerne i en klokobling, de krydsende kanaler i en krydsvarmeveksler, stemplerne i en aksialstempelpumpe. Vælg snit og kamera, så det, komponenten er kendt for, er det første, man ser.
  - *Labels i klump:* tolv tryk- og effektlabels oven på en lille pumpe (centrifugalpumpe), seks labels samme sted (trykleje, separator, vibrationsdæmper). Spred ankrene, og brug grupper. (Siden 2026-12-13 står teksterne uden for figuren; klumpede ankre giver nu krydsende streger i stedet for stablede tekster.)
  - *Strømbånd som lyn:* tynde, hurtige bånd, der går uden for huset (kontraventil, magnetventil). Båndene følger kanalerne og ligner en strøm.
  - *Egne materialer:* knap hver tredje model laver sine egne farver i stedet for `materialer()`, så stål, roterende dele og huse har forskellige farver fra model til model, og mørkegrå dele forsvinder mod baggrunden.
  - *Elektriske komponenter* viste sjældent, hvor strømmen løber, eller hvor feltet går, selv om det er hele pointen (fejlstrømsafbryder, transformere, motorer, flowmåler). De få, der gjorde det, brugte trykfarverne eller tilfældige farver. Brug laget `strom` med `elstrøm` og `feltlinjer`, og flyt strøm, der ligger i laget `tryk`, derover, når modellen alligevel rettes.

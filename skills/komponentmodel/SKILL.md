---
name: komponentmodel
description: Byg eller ret en 3D-model af en komponent eller maskindel til maskinatlas.dk (siden /komponenter/ i repoet maskinatlas). Det kan fx være en pumpe, ventil, motor, kompressor, varmeveksler, gear, leje, akseltætning, kobling, turbine eller separator. Modellen tegnes efter producentens offentlige datablad og snittegning, med alle indre dele, labels for dele og begreber uden tal og væske som strømbånd. Brug den, når brugeren beder om en model, en 3D-tegning eller en komponent til Maskinatlas. Det gælder også, når der bare står "lav en model af en skruekompressor", "læg en kuglehane ind" eller "akseltætningen ser forkert ud", og når en eksisterende komponentmodel skal rettes eller udvides. Brug den i stedet for visualize, når resultatet skal ind på Maskinatlas.
---

# Komponentmodel til Maskinatlas

Brugeren siger, hvad der skal tegnes, og så skal modellen laves færdig uden flere spørgsmål end nødvendigt. Resultatet er:

- én fil `src/komponenter/<id>.ts` i en klon af repoet [maskinatlas](https://github.com/jarvis-core-01/maskinatlas);
- en linje i `src/komponenter/index.ts`;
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
5. **Egne ord, intet kopieret.**
   - Ingen tekst, tegninger, fotos eller logoer fra producenter, lærebøger eller undervisere.
   - Mål er fakta og må bruges. Tegningen genskabes ud fra målene, den kopieres ikke.
6. **Fysikken skal være rigtig.** Hver definition skal kunne stå for en censor. Er du i tvivl, så slå op hos producenten eller i `src/data/studie/begreber.json`, og skriv hellere mindre end forkert.
7. **Antag så lidt som muligt, og skriv det, du antager.**
   - Led efter et dokument, før du antager noget.
   - Det, der alligevel er antaget, står i `kilde.antaget` og i kommentaren ved konstanten.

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

Read-værktøjet kan ikke vise PDF-sider. Brug `scripts/datablad.py`, og kør det altid med `python -I`, fordi filen kommer udefra:

```bash
S="$HOME/.claude/skills/komponentmodel/scripts/datablad.py"
python -I "$S" info  "$D/x.pdf"                  # forfatter/udgiver, udgave og hvilke sider der har mål og snit
python -I "$S" tekst "$D/x.pdf" "$D/x.txt"       # al tekst med "===== side N =====" (grep efter størrelsen)
python -I "$S" find  "$D/x.pdf" "125-400" "seal" # hvilke sider og linjer ordene står på
python -I "$S" side  "$D/x.pdf" 19 "$D/s19.png" --dpi 160 --klip 0 0.4 1 0.8
```

Åbn PNG'en med Read. Brug `--klip` til at zoome ind på tabelrækken for netop den størrelse. Over cirka 2000 punkter skalerer Read ned, og så forsvinder tallene.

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
  - Lag `dele` bruges til delene, `tryk` til tryk, flow og løftehøjde, `effekt` til effekt, tab og virkningsgrad.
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

Fra repoets rod:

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
4. Tag skærmbilleder fra startkameraet og fra mindst to andre vinkler. Drej med musen, eller sæt kameraet via JS til fejlsøgning.
5. Slå hvert lag til ved at klikke `.komp-chip[data-lag=…]` via `find`/ref eller JS. Klik med koordinater slår nogle gange to gange. Har delene grupper, så klik også hver `.komp-chip[data-gruppe=…]`.
6. Tjek, at hvert label peger på den rigtige del, og at labels ikke dækker hinanden.
7. **Læg skærmbilledet ved siden af producentens tegning** (Read begge billeder), og gå dem igennem:
   - delenes rækkefølge;
   - proportioner;
   - studsenes placering;
   - omløbsretning;
   - om hver del fra styklisten kan ses og genkendes.

   Skriv forskellene ned og ret dem. Gentag til der ikke er flere.

Kan en del ikke ses fra nogen vinkel, er snittet forkert. Ret snittet, så delen kan ses.

**Nærbillede.** Sitets kamera kan ikke komme helt tæt på (afstandsgrænsen i OrbitControls). Til små dele som akseltætning, låsering og pakninger bygges en nærbilledside uden grænse:

```bash
# fra repoets rod
N="$HOME/.claude/skills/komponentmodel/scripts/naerbillede.mjs"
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

### 10. Tjek ophavsretten før push

Alt på Maskinatlas er under CC BY-SA 4.0 og skal kunne deles (se `CONTRIBUTING.md`). Gør tjekket på præcis det, der skal pushes, i et separat worktree, og gør det igen, hvis der er kommet mere til:

1. **Kildelinket.** `kilde.url` og bilag går til producentens egen kopi. Er det en forhandlers kopi, fordi producenten ikke selv har dokumentet, så skriv det i `udgiver`. Er den linkede udgave nyere end den, målene er taget fra, så skriv det i `udgave`.
2. **Ordtjek.** Kør ordtjekket på diffen mod kildeteksterne og databladenes tekst. Ingen 7 ord i træk må stå ordret i en kilde. Står 25 % eller mere af en teksts 4-ordsfølger i én kilde, så læs teksten: er den en omskrivning af kilden, så skriv den om med egne ord.
3. **Oversættelser.** Ordtjekket fanger ikke en oversat tekst. Læs databladets beskrivende tekst, og tjek, at labels og beskrivelse er skrevet med egne ord.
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

# Maskinelementer: hvad gør dem genkendelige, og hvor findes målene

Brug denne liste til at tjekke, at hver del i modellen ligner sig selv. Den erstatter ikke producentens dokument:
form og mål for den konkrete del skal stadig komme fra et datablad. Rækkefølge og antal ringe, fjedre osv. varierer
fra type til type.

## Indhold

- Tætninger: mekanisk akseltætning, pakdåse, læbetætning, O-ring
- Lejer: kugleleje, rulleleje, glideleje/bøsning
- Aksel og forbindelser: kile, låsering, møtrik, kobling, skruer og styrestifter
- Pumpedele: pumpehjul, slidring, spiralhus, tandhjul, lejebuk
- Farver og materialer

## Tætninger

### Mekanisk akseltætning (glideringstætning)
Den almindelige akseltætning i centrifugalpumper. Den tætner mellem en roterende aksel og et stillestående hus.

Det, der skal kunne ses:

- **Roterende glidering** (fx kul/grafit eller siliciumkarbid). Den drejer med akslen og har en plan, slebet flade
  vinkelret på akslen.
- **Stationær ring, også kaldet sædet** (fx siliciumkarbid eller keramik). Den sidder fast i tætningshuset eller
  pumpedækslet med en O-ring eller gummimanchet udenom. Den ligger an mod den roterende ring.
- **Tætningsfladerne** mellem de to ringe. Der er en meget tynd væskefilm her, og det er den, der tætner og smører.
  Løber tætningen tør, bliver fladerne ødelagt.
- **Fjeder.** Den trykker de to ringe sammen. Typer:
  - én stor spiralfjeder om akslen (bælgtætninger som EagleBurgmann MG1 eller Grundfos type B);
  - flere små fjedre i en ring;
  - en bølgefjeder;
  - en metalbælg.
- **Sekundære tætninger.** De tætner mellem de faste og roterende dele:
  - En **gummibælg** eller **O-ring** mellem den roterende ring og akslen. Bælgen kan bevæge sig lidt på langs, så
    fladerne kan følge med, når de slides.
  - En O-ring eller manchet om sædet.
- **Medbringer eller holder.** Den får den roterende del til at dreje med akslen, fx bælgen selv, en ring med en
  skrue eller en fjederholder.

Placering i en centrifugalpumpe med lejebuk:

- Tætningen sidder i pumpedækslet (bagpladen) bag pumpehjulet. Den roterende del sidder på pumpesiden, i væsken.
- Sædet sidder i dækslets boring ud mod lejebukken og atmosfæren.
- En **kassettetætning (cartridge)** er samlet på en bøsning med en flange og skrues på dækslet som én enhed.

Mål:

- Producentens katalog for netop den tætning, fx EagleBurgmann, John Crane, Flowserve eller pumpeproducentens eget
  tætningsdatablad.
- Står der "EN 12756", har tætningen standardiserede indbygningsmål for akseldiameteren. Brug så katalogets tabel
  for den diameter, typisk d1, d3, d7 og l1k.
- Pumpens datablad angiver ofte "shaft seal diameter".

### Pakdåse (blødpakning)
Den ældre løsning, der stadig findes på fx skibspumper og ventiler.

- Flere **flettede pakningsringe** med kvadratisk tværsnit, stablet i en boring om akslen.
- En **pakdåsebrille** (gland) med to bolte og møtrikker. Den presser ringene sammen.
- Eventuelt en **spærrering** (lanterne) midt i stablen, hvor der kan tilføres spærrevæske.
- Pakdåsen skal dryppe lidt for at blive kølet og smurt. Det er en vigtig pointe i definitionen.

### Læbetætning (simmerring)
Bruges i lejebukke, gear og som akseltætning i hydraulikpumper.

- En ring med **metalkappe** eller en L-formet **stålkerne** støbt ind i gummiet. Den sidder fast i boringen.
- En **gummilæbe** ind mod akslen, med en **krampefjeder** (spiralfjeder i ring), der ligger i en rille på læbens yderside og holder læben mod akslen. Tegn fjederen som en tynd torus (`oring` i `m.fjeder`).
- Læben vender mod det medie, der skal holdes inde. Mange typer har en lille **støvlæbe** på luftsiden.
- Tegn profilet som én `drej` i gummi med en udsparing, hvor stålkernen sidder som sin egen `drej`. Så ses kernen, læben og fjederen tydeligt i snittet.
- Holdes den på plads af en **sikringsring** i boringen, så tegn den også (se nedenfor).

Mål: d × D × b fra betegnelsen (fx 25×40×7) og producentens katalog (fx SKF, Freudenberg/Simrit).

### O-ring
Et ringformet gummiemne (torus) i en not. Tegnes som `TorusGeometry`. Snorens tværsnit er lille i forhold til
diameteren.

## Lejer

### Kugleleje (sporkugleleje, vinkelkontaktkugleleje)
Det, der skal kunne ses:

- **Inderring** på akslen.
- **Yderring** i huset.
- En krans af **kugler** imellem ringene.
- Et **bur**, der holder kuglerne på afstand.
- Eventuelt **dækskiver eller tætninger** på siderne (betegnelser som -2Z og -2RS).
- Et **vinkelkontaktleje** har en skrå kontaktlinje. Det monteres ofte parvis eller som dobbeltrækket i pumper med
  aksialkraft.

Mål:

- d (boring), D (udvendig) og B (bredde) fra betegnelsen og producentens katalog (SKF, Schaeffler/FAG, NSK).
- Eksempel: 6309 har d 45, D 100 og B 25.
- Kuglernes diameter kan antages til cirka 0,3 × (D − d), hvis den ikke er oplyst.

### Rulleleje (cylinderrulle-, kegle- og tøndeleje)
Som kuglelejet, men med ruller i stedet for kugler.

- Rullernes form afslører typen: cylinder, kegle eller tønde.
- Et keglerulleleje har skrå ringe og bruges parvis.

### Glideleje og bøsning
Et tyndvægget rør, fx stål med en bronze- eller PTFE-belægning, presset ind i en boring. Akslen løber på en
smørefilm.

I tandhjulspumper er **lejebøsningerne** ofte formet som et liggende ottetal: to boringer i ét stykke, én til hver
aksel. Deres flade side ligger tæt mod tandhjulenes sider og tætner aksialt.

## Aksel og forbindelser

- **Kile (pasfeder).**
  - Et rektangulært stykke i en not i akslen og navet, med afrundede ender.
  - Bredde og højde følger akseldiameteren efter DIN 6885 / ISO 773. Tjek dem mod tabellen.
- **Låsering (seegerring, sikringsring).**
  - En flad, åben ring med to øjer til tangen. Den sidder i en not på akslen eller i en boring.
  - Den holder et leje eller en tætning på plads på langs.
- **Pumpehjulsmøtrik.** Den holder pumpehjulet på akselenden og har ofte en spændskive under sig.
- **Kobling.** Den hører til mellem motor og pumpe og er normalt ikke en del af pumpens stykliste.
- **Skruer, gennemgående bolte og styrestifter.**
  - Skal tegnes, når de er i styklisten.
  - Skruehoveder med indvendig fatning (unbrako eller torx) ses som små cylindre med en fordybning.
  - Styrestifter er korte cylindre i boringer på delingsfladen.

## Pumpedele

- **Pumpehjul (impeller).**
  - **Lukket hjul:** to dækskiver med skovle imellem, et nav om akslen og et **øje** (indløb) i den forreste
    dækskive.
  - **Åbent hjul:** kun den bageste skive.
  - Skovlene krummer bagud i forhold til omløbsretningen.
  - Antallet af skovle står sjældent i databladet, så det er antaget. Fem til syv er almindeligt.
- **Slidring (tætningsring, "wear ring", "neck ring", "split ring").**
  - En udskiftelig ring i huset ved hjulets øje, nogle gange også en på hjulet.
  - Der er en lille radial spalte mellem ringen og hjulet. Den begrænser, hvor meget væske der løber tilbage fra
    tryksiden til sugesiden.
  - Bliver spalten slidt større, falder virkningsgraden.
- **Spiralhus (volute).**
  - Tværsnittet vokser hele vejen rundt fra **tungen** til **trykstudsen**.
  - Sugestuds og trykstuds har flanger med boltehuller.
- **Pumpedæksel (bagplade).** Det lukker spiralhuset mod lejebukken og bærer akseltætningen.
- **Lejebuk.**
  - Den bærer akslen i to lejer: et frit (radialt) leje mod pumpen og et fast leje mod koblingen, der også tager
    aksialkraften.
  - Der sidder tætninger (læbetætninger eller labyrinter) i begge ender og et smørested eller oliekammer.
- **Tandhjul (tandhjulspumpe).**
  - To hjul med samme antal tænder. Antallet står ofte i databladets tekst, så det skal ikke antages.
  - Drivhjulet sidder på drivakslen, og medløberen på sin egen korte aksel. Begge bæres af lejebøsninger.
  - Den øvrige opbygning (fx Bosch Rexroth AZPF): et hus med en ottetalsformet boring og en kanal op til hver port;
    **lejebøsninger** (ofte aluminium) på begge sider af hjulene med **glidelejer** til tappene; en **aksial
    feltpakning** med et **støtteelement** på bøsningens yderside, der afgrænser trykfeltet, så bøsningen presses mod
    hjulene; **O-ringe** i riller i husets endeflader; **styrestifter** mellem hus og dæksel; gennemgående **skruer**
    fra det bageste dæksel ind i det forreste; og **akseltætning** og **sikringsring** i det forreste dæksel.

## Farver og materialer

Brug de samme farver til de samme stoffer i alle modeller, så de kan genkendes fra model til model. Tilføj dem i `materialer()`.

| Stof | Farve og overflade |
|---|---|
| Støbejern og stål (huse) | Lysegrå. Snitfladen kan være lidt mørkere. |
| Roterende dele | Orange. Det er sitets markering af, hvad der drejer. |
| Gummi (bælg, O-ring, læbe) | Næsten sort og mat. |
| Gummiforing og andre store gummiflader | Mørkegrå og mat (`foring`), så en boring ikke bliver et sort hul. |
| Kul/grafit | Mørkegrå og mat. |
| Siliciumkarbid/keramik | Næsten hvid og let blank. |
| Fjederstål og lejestål | Mellemgrå og blank. |
| Bronze (bøsninger) | Gyldenbrun. |
| Aluminium (fx lejebøsninger i tandhjulspumper) | Blågrå. |
| Plast (støtteelementer, bur) | Hvid. |
| Kobber (viklinger, ledere, skinner) | Kobberbrun, let blank (`kobber`). |
| Elektroblik og blødt jern (kerner, polsko, åg) | Mørk blågrå, let blank (`jern`). |
| PUR-skum og anden skumisolering | Okkergul og mat (`skum`). |
| Kapperør af PE-HD og andre sorte plastkapper | Mørkegrå, lys nok til at ses mod baggrunden (`kappe`). |
| Mineraluld og glasuld | Lys gul og mat (`uld`), lysere end PUR-skum. |
| Glas (dæk, skueglas) | Næsten klart og gennemsigtigt (`glas`). |
| Selektiv absorberflade (solfangere) | Mørkeblå og mat (`absorber`). |
| Permanentmagneter (neodym, ferrit) | Mørk blågrå, mørkere end stål og jern (`magnet`). |

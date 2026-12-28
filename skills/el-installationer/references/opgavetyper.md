# Opgavetyper: fremgangsmåde og faldgruber

Find din type, og følg trinene. `el.py eksempel <kommando>` giver en fil at rette i, og `el.py felter <kommando>` viser alle felter.

**Svar på det, der bliver spurgt om, før det, du selv opdager.** Bliver du bedt om at dimensionere et kabel efter strømværdien, så giv det tværsnit som svaret. Kræver fejlbeskyttelsen eller spændingsfaldet et større, så skriv det bagefter som en anbefaling med tal, og nævn RCD som udvej.

## Belastning

Kommando `last`. Læg strømme sammen med vinkel, ikke som tal. Husk virkningsgraden, når der står akseleffekt (P2), men ikke når der står optagen effekt (P1). Samtidighedsfaktoren ganges på den enkelte last eller på summen, som opgaven siger. Enfasede laster fordeles på faserne (`"fase": "L2"` eller `"fordelt": true`), og den hårdest belastede fase bestemmer. Tilslutning mellem to faser regnes med 400 V (`"mellem": "L1-L2"`); to faser og nul er to enfasede laster.

Er skemaet faldet sammen til linjer, så tjek, hvilket tal der er cos φ, og hvilket der er samtidighedsfaktor. Regn med den mest rimelige læsning, og skriv den.

## Kortslutning gennem et net

Kommando `net`. Skriv delene i rækkefølge: net, transformer, tavle, kabel, tavle.

- Nettet på højspændingssiden regnes direkte om til lavspænding ved at sætte U_n = 400 V i Z = c·U_n²/S_k. Omsætningen er regnet med.
- Er transformerens sekundære mærkespænding 410, 415 eller 420 V, så brug den i Z_T (`U2`), men regn strømmene ved 400 V, når opgaven siger nominel spænding.
- Ældre opgaver skriver e_k og e_r for u_kr og u_Rr.
- Er der givet strømme i stedet for effekter, så brug dem med hver sin vinkel.
- Kabelskab uden oplysninger: `"net": {"kabelskab": 50}` med stikledningssikringens mærkestrøm.
- "Mindste kortslutningsstrøm" er den mindste af en-, to- og fase-PE. Scriptet skriver selv hvilken. Bliver der spurgt til en-, to- og trefaset uden min eller maks, så giv den værdi, der bruges i dimensioneringen, og skriv den anden ved siden af.
- Er impedanserne givet direkte, så skriv dem som en del: `{"impedans": "T1", "Z_mohm": 14, "vinkel": 78}`.
- Gruppeledningen i en bolig regnes videre fra tavlen med 2·l·1,5·r.

## Kabel med smeltesikring

Kommando `kabel` med `"type": "gG"`.

1. I_B, så det mindste I_n ≥ I_B i standardrækken. Tag kun et større, hvis starten eller opgaven kræver det ("højst 80 % belastet" skrives som `mindst`). Er der en motor, så skriv `I_start` og `t_start`; så går scriptet selv op, til sikringen holder.
   Sikring, kontaktor og termorelæ sammen: skriv termorelæets indstilling som `I_termo`. Så følger kablet termorelæet, og sikringen giver kun KB og FB.
2. En strækning for hvert sted på ruten. Husk strækninger, der kun nævnes i en bisætning: gennem fundament, ned ad væggen, det andet rum.
3. Fælles strækninger tæller alle kredse; efter en forgrening tæller kablet alene.
4. Kortslutning: smeltetid ved I_k,min ved kabelenden mod t = (k·S/I)². Er PE et andet tværsnit eller metal, så kontrollér både fase og PE.
5. Fejlbeskyttelse: samme smeltetid mod 5 s eller 0,4 s.

**Når kun sikring og kabel er givet** ("er kablet kortslutningsbeskyttet?"), så brug `beskyttet`. Er strømmen oplyst ved kablets ende, skrives den som `Ik_ende_kA`; er den oplyst i tavlen, skrives den i `fra` sammen med længden. Kontrollér både fase og PE. Er kablet overbelastningsbeskyttet, og er brydeevnen i orden, er det normalt også kortslutningsbeskyttet. Vis det alligevel. Er kablet ikke overbelastningsbeskyttet (sikringen er større end I_z), er det afgørende, at mindste kortslutningsstrøm kobler ud i tide.

**Flere strømme, "hvilken er værst?"** Sammenlign I²t ved hver strøm. Ved små strømme er I²·t_smelte stor, fordi tiden er lang. Ved store strømme er I²t næsten konstant. Den mindste strøm er derfor oftest værst for kablet, og den største for spidsstrømmen.

## Kabel med MCB

Kommando `mcb` til valget alene og `kabel` med `"type": "MCB"`, når kablet skal med. Valget har fire krav på én gang: I_n ≥ I_B, karakteristik efter indkoblingsstrømmen, brydeevne (I_cn for lægmand, I_cu for industri) og udkobling ved I_k,min.

- "Hvor stor skal I_k,min være?" er den øvre udløsegrænse gange I_n.
- Passer karakteristikken ikke med I_k,min, så prøv B i stedet for C, et større tværsnit eller RCD. `kabel` skriver selv de mindste løsninger under "Udveje".
- Skriv, hvorfor karakteristikken passer: indkoblingsstrømmen skal ligge under den nedre udløsegrænse, og startstrømmen under den korteste udkoblingstid.
- Kogeplade på to faser og nul: 16 A 3- eller 4-polet, hvor hver fase bærer sin plade.
- Største og mindste udkoblingstid ved en strøm aflæses på begge sider af båndet: `kurve mcb In=16 kar=C I=50`.
- Varme omgivelser og flere afbrydere side om side sænker den strøm, en MCB kan bære: felterne `temp` og `antal_ved_siden_af` i `mcb`. Fabrikantens tabel er mere præcis (`soeg derating temperature S200`).
- Kortslutning: I²t ved I_k3,maks mod (k·S)².

## Kredsbryder (MCCB)

Kommando `kabel` med `"type": "MCCB"`, eller `udloeser`, når kablet er givet.

1. Ramme og relæ: I_n ≥ I_B og I_cu ≥ I_k3,maks ved 415 V.
2. L = I_B/I_n rundet op. I_1 = L·I_n. L må sættes op til kablets strømværdi for at udnytte det.
3. Kablet dimensioneres efter I_1.
4. I_k,min ved kabelenden giver den øvre grænse for S eller I, startstrømmen den nedre.
5. Brug S med en kort tid, når der er en beskyttelse efter, der skal nå at koble ud først. Brug I, når den er den sidste.
6. Kortslutning: I²t ved I_k3,maks. For en S-udløser med forsinkelse t: I_k3²·t (skriv `t2`).

Der er næsten altid flere rigtige indstillinger. Skriv vinduet, og vælg et trin i det.

## Motor med motorværn

`"type": "MMS"`. Indstil på mærkestrømmen, og kontrollér brydeevnen, startstrømmen (≤ 0,8·I_i) og I_k,min (≥ 1,2·I_i). Kablet følger indstillingen. I_i er høj, så det er ofte I_k,min, der kræver et større kabel, end strømværdien gør; ellers skal en RCD give fejlbeskyttelsen.

En hel motorinstallation består af:

1. Motorværn: område, der dækker mærkestrømmen, I_cs ≥ I_k3,maks og en udløseklasse, der holder til starttiden (klasse 10 til almindelig start).
2. Kontaktor efter AC-3 ved 400 V, valgt efter fabrikantens tabel til netop det motorværn (koordination type 2, hvis den skal kunne bruges igen efter en kortslutning).
3. Fast kabel fra tavlen, én strækning pr. sted. Ligger motorkablerne sammen, så skriv de andres tværsnit i `andre_S`.
4. Sikkerhedsafbryder ved motoren: AC-23 eller AC-3 ≥ mærkestrømmen, og låsbar.
5. Bøjelig tilledning (H07RN-F): `"isolering": "GUMMI"`. Den har sin egen strømværditabel og k_t fra 60 °C, så den bliver ofte et trin tykkere end det faste kabel.

Enstregsskemaet viser i rækkefølge: samleskinne, motorværn, kontaktor, kabel med type, længde og tværsnit, sikkerhedsafbryder, tilledning og motor, hver med betegnelse og data. For en hel installation: forsyningen øverst med I_k,maks og I_k,min, så hver tavle med I_B og kortslutningsstrømme, og ud for hver afgang beskyttelsens type og indstilling, kablet og lasten. Skriv også systemjordingen.

## Parallelle kabler

Kommando `parallel`.

- Ens kabler med hver sin sikring: strømmen deles ligeligt, og I_n for hver sikring skal være mindre end I_z for hvert kabel. Husk samlet fremføring af kablerne indbyrdes.
- Uens kabler (længde, tværsnit eller metal): strømmen deler sig omvendt efter impedansen. Kontrollér hvert kabel for sig.
- Fejl ved enden: strømmen deler sig mellem alle sikringer, så hver sikring ser en brøkdel og er langsommere.
- Fejl midt på ét kabel: det fødes også baglæns gennem de andre. Når den første sikring er smeltet, løber resten af strømmen den lange vej. Det værste sted er lige efter sikringen: fasevejen er Z_W/(n − 1) + Z_W, men returvejen er kort, for kablets egen nul og PE er hele. Hver af de andre sikringer får kun 1/(n − 1) af strømmen, og det er den, smeltetiden skal kontrolleres ved.
- To kabler: beskyttelse i forsyningsenden kan være nok, hvis den mindste strøm kobler ud. Tre eller flere: normalt beskyttelse i begge ender.
- Er alle under én kredsbryder, regnes de som ét kabel med n·I_z og Z/n (`kabel` med `"n"`). Der er ingen fødning baglæns, for alle bliver koblet ud samtidig. `parallel` med `"faelles": true` finder den mindste strøm gennem afbryderen, også ved fejl midt på et kabel.
- Nævn ulempen: smelter én sikring uopdaget, bliver de andre overbelastet.

## Fejlbeskyttelse

- **TN** (`tn`): regn I_ef,min i den yderste udsatte del, og sammenlign med den strøm, der kobler ud i den krævede tid. Overvej først, om det er en gruppe eller en forsyningskreds.
- Med RCD er kravet næsten altid opfyldt i TN. Skriv 5·I_ΔN mod I_ef,min.
- **TT** (`tt`): R_A,maks = 50 V/I_ΔN. En sikring kan normalt ikke bruges.
- **IT** (`it`): første fejl giver R_A og kapacitiv strøm: nullen tæller med i kapaciteten, når den er ført frem. Anden fejl regnes pr. kreds med det dobbelte af kredsens egen sløjfe.
- **RCBO** er en automatsikring og en RCD i ét. Vælg den med `mcb` (I_n, karakteristik, brydeevne ved den største fase-nul-strøm) og `tt` eller `tn` (30 mA). Uden for industri skal den have I_cn og afbryde nullen.
- **Lystbådehavn (del 7-709):** hver stikkontakt til en båd har sin egen overstrømsbeskyttelse og sin egen RCD på højst 30 mA, der afbryder alle poler, og der er højst fire stikkontakter i en stander. Slå de øvrige særlige områder op i del 7.
- "Hvordan kan den fejlbeskyttes?" Giv mere end ét svar: overstrømsbeskyttelse, RCD, klasse II, separat strømkreds.
- **Første tavle i et TT-system** kan ikke fejlbeskyttes af sikringen i kabelskabet, for fejlstrømmen gennem jorden er for lille. Den udføres enten som klasse II, eller også får den en RCD (type S, hvis der er RCD'er efter den) i et indgangsfelt, der selv er dobbelt isoleret frem til RCD'en.
- **"Beskriv, hvordan tavlen er fejlbeskyttet":** metoden er automatisk afbrydelse af forsyningen (411). Skriv systemjordingen, at tavlens udsatte dele er forbundet til PE og hovedudligningen, hvilken beskyttelse der kobler ud, I_ef,min mod dens udløsestrøm, tiden og kravet (5 s for en forsyningskreds i TN). Er tavlen klasse II, er det i stedet dobbelt isolering.

## Sikringskurver og kataloger

- `kurve sikring In=100 fabrikat=Siemens str=2 I=1000 t=0.4 Ik_kA=10` giver smeltetid, strøm for en tid, spidsstrøm og I²t.
- Smelteenergi ved en bestemt strøm er I²·t_smelte fra kurven. Under ca. 10 ms bruges bjælkediagrammets værdi.
- Uden strømbegrænsning er spidsstrømmen κ·√2·I_k (`stoedstroem`).
- Effekttab, temperaturstigning, størrelser, bestillingsnumre: `soeg` med det engelske ord (`power loss`, `rated power dissipation`).
- Opgiver opgaven et fabrikat, så brug det. Ellers skriv, hvilket du har brugt. D01 og D02 findes kun som Siemens i kurverne.
- Motorværns I²t findes sjældent i det trykte katalog. Brug fabrikantens kurveprogram, eller skriv den som aflæsning, der mangler, og begrund med 435.1.

## Selektivitet

Kommando `selektivitet`. Kurverne må ikke krydse: en stor sikring under en kredsbryder med næsten samme indstilling er aldrig selektiv. gG over gG: 1,6:1. gG over MCB eller MCCB: smelteenergi·0,8 mod afbryderens I²t ved I_k3,maks, eller fabrikantens tabel. MCB over MCB: kun sikkert op til den øverstes nedre udløsegrænse (3·I_n for B, 5·I_n for C), så ved kortslutning er svaret næsten altid "delvist"; fabrikantens tabel kan give mere. MCCB over MCCB: forskel i I_1, mindst 0,1 s mellem S-tiderne og I slået fra øverst. Konkluder med total, delvis (op til hvilken strøm) eller ingen.

## Hovedafbryder for transformer og tavle

Afbryderen sidder efter transformeren og beskytter den og hovedkablet mod overbelastning ("bagudrettet"). Kortslutning på selve hovedkablet tages af beskyttelsen på 10 kV-siden.

1. I_rT = S/(√3·U). Er der plads til fremtiden, så regn med belastningsstrømmen i stedet, som opgaven siger.
2. I_cu ≥ I_k3,maks ved transformerens klemmer. Over 1600 A bruges en åben effektafbryder.
3. L sættes, så I_1 er højst I_rT og højst kablets strømværdi. Her rundes altså **ned**.
4. S med forsinkelse og I slået fra, så afgangene når at koble ud først. Så skal afbryderens I_cw være større end I_k3,maks.

## Transformer og kompensering

- `kompensering` med `batteri_kvar` finder antallet af batterier og strømmen bagefter.
- Mindste transformer: S = √3·U·I_B/(største belastningsgrad) (`trafo` med `I_A` og `belastning_maks`).
- Mærkestrøm I = S/(√3·U). Overbelastning og tab vokser med strømmen i anden.
- Kompensering (`kompensering`) sænker strømmen i kablet *før* kondensatoren. Indstillinger og måske tværsnit kan sættes ned. Husk resonans ved harmoniske.

## 10 kV

Kommando `hsp`. Tegn vejen fra samleskinne til transformer. Regn først kortslutningsstrømmene i stationen, så relæerne udefra og ind, så transformeren og til sidst jordfejl og jording. Skriv ved hver strøm, om den er set fra primær- eller sekundærsiden.

**Ring med åbent skillepunkt:**

- Normalt ligger skillepunktet, så de to radialer er belastet nogenlunde ens. Men det kan flyttes, så hvert kabel og hvert relæ skal kunne klare hele ringen fra én side: I_B = ΣS/(√3·U).
- Største kortslutningsstrøm er den korte vej, eller begge veje parallelt, mens ringen er lukket under en omkobling (`ring_sluttet`). Mindste er hele ringen rundt.
- De to linjerelæer indstilles ens. I> ligger mellem I_B og kablets strømværdi, t> er kortere end relæet foran, I>> ≤ 0,75·I_k2,min for hele ringen, og t>> er 0,2 s kortere end foran og kort nok til kablets skærm.

**Kabel på 10 kV:** strømværdien er fra kabelfabrikantens datablad ved dets forudsætninger (ofte 15 °C jord, 0,7 m dybde og 1 K·m/W). Den rettes med fabrikantens faktorer for temperatur, dybde, jordens termiske modstand og flere kabler sammen (`soeg korrektionsfaktor jord` i kabelkataloget). Tabellerne B.52.x gælder kun lavspænding. Mangler faktorerne, så regn temperaturen med √((90 − Θ)/(90 − Θ_ref)), og mærk resten som skøn.

**Flere stationer på samme kabel:** spændingsfald og strøm regnes med hver stations afstand fra hovedstationen (`hspfald`). cos φ står ofte i teksten.

## Teorispørgsmål

Svar kort, konkret og med begrundelse. Brug fagordet fra spørgsmålet i svaret. Er der "hvorfor", "fordele og ulemper" eller "hvilke", så tæl, at du har svaret på alle dele. Henvis til punktet i standarden, når du har slået det op.

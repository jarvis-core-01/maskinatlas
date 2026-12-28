# Opgavetyper: fremgangsmåde og faldgruber

Find din type, og følg trinene. `el.py eksempel <kommando>` viser felterne.

## Belastning

Kommando `last`. Læg strømme sammen med vinkel, ikke som tal. Husk virkningsgraden, når der står akseleffekt (P2), men ikke når der står optagen effekt (P1). Samtidighedsfaktoren ganges på den enkelte last eller på summen, som opgaven siger. Enfasede laster fordeles på faserne, og den hårdest belastede fase bestemmer. Tilslutning mellem to faser regnes med 400 V.

## Kortslutning gennem et net

Kommando `net`. Skriv delene i rækkefølge: net, transformer, tavle, kabel, tavle.

- Nettet på højspændingssiden regnes direkte om til lavspænding ved at sætte U_n = 400 V i Z = c·U_n²/S_k. Omsætningen er regnet med.
- Er transformerens sekundære mærkespænding 410, 415 eller 420 V, så brug den i Z_T (`U2`), men regn strømmene ved 400 V, når opgaven siger nominel spænding.
- Ældre opgaver skriver e_k og e_r for u_kr og u_Rr.
- Er der givet strømme i stedet for effekter, så brug dem med hver sin vinkel.
- Kabelskab uden oplysninger: `"net": {"kabelskab": 50}` med stikledningssikringens mærkestrøm.
- "Mindste kortslutningsstrøm" uden flere ord er den enfasede. Bliver der spurgt til en-, to- og trefaset, så giv alle tre.
- Gruppeledningen i en bolig regnes videre fra tavlen med 2·l·1,5·r.

## Kabel med smeltesikring

Kommando `kabel` med `"type": "gG"`.

1. I_B, så I_n ≥ I_B i standardrækken. Kontrollér startstrømmen i kurven, hvis der er motorer.
2. En strækning for hvert sted på ruten. Husk strækninger, der kun nævnes i en bisætning: gennem fundament, ned ad væggen, det andet rum.
3. Fælles strækninger tæller alle kredse; efter en forgrening tæller kablet alene.
4. Kortslutning: smeltetid ved I_k,min ved kabelenden mod t = (k·S/I)². Er PE et andet tværsnit eller metal, så kontrollér både fase og PE.
5. Fejlbeskyttelse: samme smeltetid mod 5 s eller 0,4 s.

**Når kun sikring og kabel er givet** ("er kablet kortslutningsbeskyttet?"): er kablet overbelastningsbeskyttet, og er brydeevnen i orden, er det normalt også kortslutningsbeskyttet. Vis det alligevel med `adiabatisk`. Er kablet ikke overbelastningsbeskyttet (sikringen er større end I_z), er det afgørende, at mindste kortslutningsstrøm kobler ud i tide.

**Flere strømme, "hvilken er værst?"** Sammenlign I²t ved hver strøm. Ved små strømme er I²·t_smelte stor, fordi tiden er lang. Ved store strømme er I²t næsten konstant. Den mindste strøm er derfor oftest værst for kablet, og den største for spidsstrømmen.

## Kabel med MCB

Kommando `kabel` med `"type": "MCB"`. Valget har fire krav på én gang: I_n ≥ I_B, karakteristik efter indkoblingsstrømmen, brydeevne (I_cn for lægmand, I_cu for industri) og udkobling ved I_k,min.

- "Hvor stor skal I_k,min være?" er den øvre udløsegrænse gange I_n.
- Passer karakteristikken ikke med I_k,min, så prøv B i stedet for C, et større tværsnit eller RCD.
- Største og mindste udkoblingstid ved en strøm aflæses på begge sider af båndet: `kurve mcb In=16 kar=C I=50`.
- Varme omgivelser og flere afbrydere side om side sænker den strøm, en MCB kan bære. Faktorerne står i kataloget (`soeg derating temperature S200`).
- Kortslutning: I²t ved I_k3,maks mod (k·S)².

## Kredsbryder (MCCB)

Kommando `kabel` med `"type": "MCCB"`, eller `udloeser`, når kablet er givet.

1. Ramme og relæ: I_n ≥ I_B og I_cu ≥ I_k3,maks ved 415 V.
2. L = I_B/I_n rundet op. I_1 = L·I_n. L må sættes op til kablets strømværdi for at udnytte det.
3. Kablet dimensioneres efter I_1.
4. I_k,min ved kabelenden giver den øvre grænse for S eller I, startstrømmen den nedre.
5. Brug S med en kort tid, når der er en beskyttelse efter, der skal nå at koble ud først. Brug I, når den er den sidste.
6. Kortslutning: I²t ved I_k3,maks. For en S-udløser med forsinkelse t: I_k3²·t.

Der er næsten altid flere rigtige indstillinger. Skriv vinduet, og vælg et trin i det.

## Motor med motorværn

`"type": "MMS"`. Indstil på mærkestrømmen, og kontrollér brydeevnen, startstrømmen (≤ 0,8·I_i) og I_k,min (≥ 1,2·I_i). Kablet følger indstillingen. Bøjelig gummiledning til motoren har sin egen strømværditabel (60 °C).

## Parallelle kabler

Kommando `parallel`.

- Ens kabler med hver sin sikring: strømmen deles ligeligt, og I_n for hver sikring skal være mindre end I_z for hvert kabel. Husk samlet fremføring af kablerne indbyrdes.
- Uens kabler (længde, tværsnit eller metal): strømmen deler sig omvendt efter impedansen. Kontrollér hvert kabel for sig.
- Fejl ved enden: strømmen deler sig mellem alle sikringer, så hver sikring ser en brøkdel og er langsommere.
- Fejl midt på ét kabel: det fødes også baglæns gennem de andre. Når den første sikring er smeltet, løber resten af strømmen den lange vej. Kontrollér den mindste strøm, efter at de andre er faldet.
- To kabler: beskyttelse i forsyningsenden kan være nok, hvis den mindste strøm kobler ud. Tre eller flere: normalt beskyttelse i begge ender.
- Er alle under én kredsbryder, regnes de som ét kabel med n·I_z og Z/n.
- Nævn ulempen: smelter én sikring uopdaget, bliver de andre overbelastet.

## Fejlbeskyttelse

- **TN** (`tn`): regn I_ef,min i den yderste udsatte del, og sammenlign med den strøm, der kobler ud i den krævede tid. Overvej først, om det er en gruppe eller en forsyningskreds.
- Med RCD er kravet næsten altid opfyldt i TN. Skriv 5·I_ΔN mod I_ef,min.
- **TT** (`tt`): R_A,maks = 50 V/I_ΔN. En sikring kan normalt ikke bruges.
- **IT** (`it`): første fejl giver R_A og kapacitiv strøm: nullen tæller med i kapaciteten, når den er ført frem. Anden fejl regnes pr. kreds med det dobbelte af kredsens egen sløjfe.
- "Hvordan kan den fejlbeskyttes?" Giv mere end ét svar: overstrømsbeskyttelse, RCD, klasse II, separat strømkreds.

## Sikringskurver og kataloger

- `kurve sikring In=100 fabrikat=Siemens str=2 I=1000 t=0.4 Ik_kA=10` giver smeltetid, strøm for en tid, spidsstrøm og I²t.
- Smelteenergi ved en bestemt strøm er I²·t_smelte fra kurven. Under ca. 10 ms bruges bjælkediagrammets værdi.
- Uden strømbegrænsning er spidsstrømmen κ·√2·I_k (`stoedstroem`).
- Effekttab, temperaturstigning, størrelser, bestillingsnumre: `soeg` med det engelske ord (`power loss`, `rated power dissipation`).
- Opgiver opgaven et fabrikat, så brug det. Ellers skriv, hvilket du har brugt.

## Selektivitet

Kommando `selektivitet`. gG over gG: 1,6:1. gG over MCB eller MCCB: smelteenergi·0,8 mod afbryderens I²t ved I_k3,maks, eller fabrikantens tabel. MCCB over MCCB: forskel i I_1, mindst 0,1 s mellem S-tiderne og I slået fra øverst. Konkluder med total, delvis (op til hvilken strøm) eller ingen.

## Transformer og kompensering

- Mærkestrøm I = S/(√3·U). Overbelastning og tab vokser med strømmen i anden.
- Kompensering (`kompensering`) sænker strømmen i kablet *før* kondensatoren. Indstillinger og måske tværsnit kan sættes ned. Husk resonans ved harmoniske.

## 10 kV

Kommando `hsp`. Tegn vejen fra samleskinne til transformer. Regn først kortslutningsstrømmene i stationen, så relæerne udefra og ind, så transformeren og til sidst jordfejl og jording. Skriv ved hver strøm, om den er set fra primær- eller sekundærsiden.

## Teorispørgsmål

Svar kort, konkret og med begrundelse. Brug fagordet fra spørgsmålet i svaret. Er der "hvorfor", "fordele og ulemper" eller "hvilke", så tæl, at du har svaret på alle dele. Henvis til punktet i standarden, når du har slået det op.

# Teori og regler med egne ord

Opslag til spørgsmål, hvor der ikke skal regnes. Henvisningerne er til DS/HD 60364-serien, medmindre der står andet. Teksten er en huskeliste, ikke standarden: skal der citeres, så slå punktet op i den gældende udgave (`soeg`, hvis der ligger kataloger på maskinen), og skriv udgaven. Er du ikke sikker på et punktnummer, så skriv reglen uden nummer.

Svar altid på *hvorfor*, når der spørges til en regel. Nævn begge halvdele, når svaret har to: krav og undtagelse, fordel og ulempe.

## Beskyttelse mod elektrisk stød (del 4-41)

- **Princip:** farlige spændingsførende dele må ikke kunne berøres, og dele, der kan berøres, må ikke være farlige, hverken i normal drift eller ved én fejl. Det kræver grundbeskyttelse (normal drift) og fejlbeskyttelse (ved fejl), eller én skærpet foranstaltning, der giver begge.
- **Grundbeskyttelse:** isolation, der kun kan fjernes ved at ødelægge den, eller kapsling og barrierer på mindst IP2X/IPXXB. Vandrette oversider, man kan nå: mindst IP4X/IPXXD.
- **Fire tilladte foranstaltninger:** automatisk afbrydelse (411), dobbelt eller forstærket isolation (412), separat strømkreds til ét brugsgenstand (413) og ekstra lav spænding SELV/PELV (414).
- **Automatisk afbrydelse** består af beskyttelsesjording, potentialudligning og udkobling i tide. Betingelsen i TN er Z_s·I_a ≤ U_0.
- **Tider ved 230 V til jord:** TN 0,4 s og TT 0,2 s for grupper op til 63 A med stikkontakter eller op til 32 A med fast tilsluttet udstyr. Ellers 5 s i TN og 1 s i TT.
- **Berøringsspænding:** grænsen er 50 V AC og 120 V DC. I særlige områder (fx bad og husdyr) er den lavere.
- **Supplerende beskyttelse (415):** RCD på højst 30 mA eller supplerende potentialudligning. RCD må ikke være den eneste beskyttelse.
- **30 mA-krav:** stikkontakter op til 32 A til almindelig brug og flytbart udstyr udendørs op til 32 A. Installationsbekendtgørelsens § 35 har det danske krav.
- **SELV** er adskilt fra alt andet og ikke forbundet til jord. **PELV** er det samme, men med en jordet leder. **FELV** er lav spænding af driftsgrunde og uden sikker adskillelse; den tæller ikke som beskyttelse. Kilden er typisk en sikkerhedstransformer efter EN 61558-2-6.
- **Klasse I** har beskyttelsesleder, **klasse II** dobbelt eller forstærket isolation (firkant i firkant), **klasse III** forsynes med SELV.

## Systemjording

| System | Første bogstav: kildens forbindelse til jord | Andet bogstav: de udsatte deles forbindelse | Fejlbeskyttelse |
|---|---|---|---|
| TN-S | jordet direkte | til kildens jordede punkt, egen PE hele vejen | overstrømsbeskyttelse eller RCD |
| TN-C | jordet direkte | fælles PEN | kun overstrømsbeskyttelse; RCD kan ikke bruges |
| TN-C-S | jordet direkte | PEN deles i PE og N, og de må ikke samles igen | RCD kun efter delingen |
| TT | jordet direkte | egen jordelektrode | normalt RCD: R_A·I_ΔN ≤ 50 V |
| IT | isoleret eller over stor impedans | jordet | første fejl kobler ikke ud, men skal meldes |

- **PEN** må ikke afbrydes og skal være mindst 10 mm² Cu eller 16 mm² Al. I nye bygninger deles den normalt i PE og N i den første tavle.
- **TT** er almindelig, hvor netselskabet ikke stiller sin jord til rådighed. Fejlstrømmen går gennem jorden og er for lille til en sikring.
- **IT** bruges, hvor driften skal fortsætte ved første fejl (fx hospital, skib, proces). Første fejl: R_A·I_d ≤ 50 V, og I_d kommer fra kablernes kapacitet. Isolationsovervågning (IMD) er et krav. Anden fejl på en anden fase er en kortslutning og kobler ud: 2·I_a·Z_s ≤ U uden nul og ≤ U_0 med nul. Er nullen ført frem, skal den også være overstrømsbeskyttet, og alle ledere afbrydes samtidig.

## RCD

- Måler summen af strømmene i alle aktive ledere. PE må ikke gå gennem den, og nullen må ikke være forbundet til PE efter den.
- Udløser et sted mellem 0,5 og 1 gange I_ΔN (type A lidt bredere ved pulserende strøm).
- **Tider, almindelig type:** højst 0,3 s ved I_ΔN, 0,15 s ved 2·I_ΔN og 0,04 s ved 5·I_ΔN. **Type S** er forsinket, så den er selektiv.
- **Typer:** AC ren vekselstrøm (må ikke bruges i Danmark); A også pulserende jævnstrøm; F også blandede frekvenser fra enfasede omformere; B også glat jævnstrøm fra fx trefasede frekvensomformere, solceller og ladere.
- Beskytter ikke mod overstrøm eller mod stød mellem fase og nul. En RCCB skal have overstrømsbeskyttelse foran. En RCBO har begge dele.
- **Selektivitet mellem to RCD'er:** den øverste skal være type S eller tidsforsinket og have mindst tre gange så stor I_ΔN.
- **Uønsket udkobling:** lækstrøm fra filtre og lange kabler. Fordel på flere RCD'er.

## Beskyttelsesledere og udligning (del 5-54)

- PE efter tværsnit: S op til 16 mm², 16 op til 35 mm², derefter S/2, eller beregnet: S = √(I²t)/k.
- En enkelt PE uden for kablet: mindst 2,5 mm² Cu med mekanisk beskyttelse og 4 mm² uden.
- **Hovedudligning** forbinder fremmede ledende dele, der kommer ind i bygningen (vand, gas, varme, konstruktion, armering), til hovedjordklemmen. Tværsnit: halvdelen af anlæggets største PE, mindst 6 og højst 25 mm² Cu.
- **Supplerende udligning** mellem dele, der kan berøres samtidig: mellem to udsatte dele mindst den mindste af de to PE; mellem en udsat og en fremmed del mindst det halve af den udsatte dels PE.
- **Udsat ledende del:** en del af udstyret, der kan blive spændingsførende ved fejl (fx et motorhus). **Fremmed ledende del:** hører ikke til installationen, men kan føre et potential ind (fx et vandrør).
- PE er grøn/gul, nul er blå. PE må ikke afbrydes af en kontakt.

## Kabler

- **PVC** tåler 70 °C i drift og 160 °C ved kortslutning, **PEX/XLPE** 90 og 250 °C, gummi typisk 60 °C.
- **Betegnelser efter CENELEC** (fx H07V-U): H = harmoniseret; 03, 05, 07 = 300/300, 300/500, 450/750 V; V = PVC, R = gummi, N = neopren; U = én tråd, R = flertrådet, K = fintrådet fast, F = fintrådet flytbar; G = med grøn/gul leder, X = uden.
- **Danske betegnelser:** NOIKX og NOIKLX er halogenfri installationskabler med PEX, PVIK er PVC, og AL i navnet betyder aluminiumsledere. Slå typen op i kataloget, før du svarer på anvendelse og opbygning.
- Klasse 1 og 2 er stive ledere, klasse 5 og 6 bøjelige.
- Aluminium har ca. 1,6 gange kobbers modstand, kræver egnede klemmer og bruges normalt fra 16 mm².
- **Referencemetoder:** A i isoleret væg, B i rør eller kanal på væg, C direkte på væg, D i jord, E flerlederkabel i fri luft, F og G enledere i fri luft. Bedre køling giver større strømværdi.
- **Installationen dimensioneres for det dårligste stykke** af ruten.

## Smeltesikringer

- **gG** beskytter mod både overbelastning og kortslutning (første bogstav g = hele området, a = kun kortslutning; andet bogstav G = generel, M = motor, R = halvledere). **aM** skal have et motorværn ved siden af.
- En gG smelter ikke ved 1,25·I_n og smelter ved 1,6·I_n inden for prøvetiden (1 time op til 63 A, 2 timer op til 160 A, 3 timer op til 400 A, derefter 4 timer).
- **I²t:** smelteenergien varmer tråden, til den smelter. Samlet energi er smelte- plus lysbueenergi, og den stiger med spændingen. Den samlede energi er det, kablet og afbryderen efter sikringen udsættes for.
- **Strømbegrænsning:** ved stor kortslutningsstrøm smelter sikringen, før strømmen når toppen. Den gennemslupne spidsstrøm (cut-off) aflæses i kurven. Er den prospektive strøm lille, begrænser den ikke.
- **Selektivitet mellem gG:** forhold 1,6:1 i mærkestrøm. Fordele ved sikringer: stor brydeevne, stærk strømbegrænsning, billig selektivitet. Ulemper: skal skiftes, kan give enfaset fejl, kan ikke indstilles.
- NH-størrelser: 000 op til ca. 100 A, 00 op til 160, 1 op til 250, 2 op til 400, 3 op til 630 og 4a op til 1250 A. D01 op til 16 A, D02 op til 63 A og D03 op til 100 A.

## Afbrydere og koblingsudstyr

- **MCB** til husholdning følger EN 60898-1 (brydeevne I_cn, lægmand). Til industri EN 60947-2 (I_cu, I_cs).
- **I_cu** er den største strøm, den kan bryde, og derefter måske ikke bruges igen. **I_cs** er den, den kan bryde og stadig bruges bagefter. **I_cw** er korttidsstrømmen, den kan føre i fx 1 s, og bruges ved tidsselektivitet. **I_cm** er den spidsstrøm, den kan slutte på.
- **Prøvestrømme for overbelastning:** MCB 1,13 og 1,45·I_n; kredsbrydere 1,05 og 1,30·I_n.
- **Udløsere i en kredsbryder:** L lang tid (overbelastning), S kort forsinket (kortslutning med selektivitet), I øjeblikkelig, G jordfejl.
- **Adskiller** giver sikker adskillelse, men må ikke bryde belastning. **Lastadskiller** kan bryde belastningsstrøm og adskille, men ikke bryde en kortslutning. **Kredsbryder** kan bryde kortslutning. **Kontaktor** er til hyppig kobling og skal kortslutningsbeskyttes. **Sikringslastadskiller** er en lastadskiller med sikringer.
- **Driftskategorier:** AC-1 ohmsk last, AC-3 kortslutningsmotor startes og stoppes i fart, AC-4 krybekørsel og reversering. For afbrydere AC-21 ohmsk, AC-22 blandet, AC-23 motorlast. A er hyppig og B sjælden kobling.
- **Koordinering af motorstarter:** type 1 må skades ved kortslutning, men uden fare; type 2 skal kunne bruges igen (let sammensvejsning af kontakter er tilladt).
- **Termorelæets klasse** er tiden ved 7,2 gange indstillingen: klasse 10 højst 10 s, 20 højst 20 s og 30 højst 30 s til tunge starter.

## Selektivitet og backup

- **Selektiv:** kun beskyttelsen nærmest fejlen kobler ud. Det er et driftskrav, ikke et sikkerhedskrav. Total: op til I_k,maks. Delvis: op til grænsestrømmen I_s.
- **Midler:** strøm (forskel i udløsegrænser), tid (forsinket S-udløser, mindst 0,1 s mellem trin), energi (I²t-forskel) og logik (zone).
- **Backup:** en stærk beskyttelse foran hjælper en svagere, der ikke selv har brydeevne nok. Kun kombinationer, som fabrikanten har prøvet. Man mister normalt selektiviteten.

## Overspænding, brand, eftersyn

- **SPD:** type 1 ved lynbeskyttelse på bygningen, type 2 i forsyningspunktet, type 3 tæt på følsomt udstyr. U_p højst 2,5 kV ved 230 V, helst under 80 % af det. U_C mindst 1,1·U_0. Samlet ledningslængde helst højst 0,5 m, for hver meter lægger ca. 1 kV til. Rækkevidden er ca. 10 m.
- **AFDD** opdager lysbuer i serie og parallel, som hverken sikring eller RCD ser. Anbefales bl.a. i soverum og brandfarlige bygninger.
- **Eftersyn (del 6):** først se, så prøve, og i rækkefølge: gennemgående forbindelse, isolationsmodstand, polaritet, automatisk afbrydelse (Z_s og RCD), fasefølge, funktion, spændingsfald. Isolationsmodstand ved 500 V DC: mindst 1 MΩ for anlæg op til 500 V. SELV/PELV: 250 V og 0,5 MΩ.
- **Boliger:** RCD på højst 30 mA, mindst type A. Tallene for grupper, stikkontakter og placering af tavle står i installationsbekendtgørelsens bestemmelser om boliger.

## Spørgsmål til bekendtgørelser og standarder

Find først det rigtige dokument, og slå så op. `soeg` finder sider med alle ordene; er der ingen, så prøv færre ord, et synonym eller det engelske ord (DS/EN IEC 61936-1 og de fleste kataloger er på engelsk). Læs hele siden med `soeg side fil=… nr=…`, før du svarer.

| Emne | Søg i |
|---|---|
| Stikkontakter, RCD-krav, boliger, tavler, kabler i jord på lavspænding | installationsbekendtgørelsen (nr. 1082) |
| Betjeningsgange, nødudgange, døre, skilte, nedgravning af højspænding | bekendtgørelsen om udførelse af anlæg (nr. 1114 med ændring 811) og DS/EN IEC 61936-1 |
| Driftsansvarlig, instruktion, spændingsløst arbejde | driftsbekendtgørelsen (nr. 1608) og DS/EN 50110-1 |
| Målere, stikledning, strømtransformere, cos φ, startstrømme | Fællesregulativet og vejledningen om nettilslutning |
| Stød, termisk virkning, overstrøm, overspænding | DS/HD 60364-4-41, -42, -43 og -443 |
| Kabler, adskillelse og kobling, jording | DS/HD 60364-5-52, -53 og -54 |
| Eftersyn og afprøvning | DS/HD 60364-6 |
| Særlige områder | DS/HD 60364-7: 701 bad, 702 bassin, 704 byggeplads, 705 landbrug, 708 camping, 709 lystbådehavn, 710 medicinske områder, 711 udstilling, 712 solceller, 714 udebelysning, 717 mobile enheder, 722 elbiler |

Svar med kravet, tallet og henvisningen (dokument, punkt eller paragraf). **Tjek altid, om en dansk bekendtgørelse er strengere end standarden.** Det gælder fx nødudgange i betjeningsgange, og så er det bekendtgørelsens tal, der tæller. Er spørgsmålet et ja eller nej, så begynd med det.

## Love og standarder

- **Elsikkerhedsloven** er rammen. Under den ligger bekendtgørelserne om udførelse af installationer (nr. 1082), udførelse af anlæg (nr. 1114 med ændringer) og drift (nr. 1608). Standarderne viser, hvordan kravene kan opfyldes. En bekendtgørelse går forud for en standard.
- **Fællesregulativet** er netselskabernes krav til tilslutning: stikledning, måler og største startstrømme.
- **Tavler:** DS/EN 61439. **Maskiner:** DS/EN 60204-1. **Drift af elektriske anlæg:** DS/EN 50110-1. **Jording over 1 kV:** DS/EN 50522. **Anlæg over 1 kV:** DS/EN IEC 61936-1.
- **Spændingsløst arbejde, fem trin:** afbryd, sikr mod genindkobling, kontrollér at der er spændingsløst, jord og kortslut, afskærm mod andre spændingsførende dele.
- Numre og udgaver ændrer sig. Skriv den udgave, du har slået op i.

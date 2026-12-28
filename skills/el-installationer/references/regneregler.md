# Regneregler, som opgaverne regner med

Forkortelser i opgaverne: OB = overbelastningsbeskyttelse, KB = kortslutningsbeskyttelse, FB eller BIB = fejlbeskyttelse (før: beskyttelse mod indirekte berøring). P_k, P_kr og P_Cu er transformerens kortslutningstab, og e_k og e_r er u_kr og u_Rr. "NA" efter en automatsikring betyder, at nullen også bliver brudt.

De danske opgaver bygger på IEC 60909-0 og DS/HD 60364, men med nogle faste valg, der sjældent står i teksten. Står der noget andet i opgaven, gælder opgaven.

## Kortslutning på lavspænding

| Hvad | Regn med | Hvorfor |
|---|---|---|
| Spændingsfaktor ved I_k,maks | c_maks = 1,1 | Nettet kan ligge højt, og spændingen før fejlen kendes ikke |
| Spændingsfaktor ved I_k,min | c_min = 0,9 | Den mindste strøm skal stadig kunne koble ud |
| Ledermodstand ved I_k,maks | R20 (kold) | Giver den største strøm |
| Ledermodstand ved I_k,min | 1,5·R20 | Kablet bliver varmt under kortslutningen (gennemsnit 115-170 °C) |
| Reaktans | den samme i begge tilfælde | X afhænger ikke af temperaturen |
| Transformere i parallel | alle ved I_k,maks, én ved I_k,min | Den anden kan være ude til eftersyn |
| Separat PE tæt på faserne | x_PE = 0,3 Ω/km | Større sløjfe end i kablet. Ældre løsninger bruger 0,2 |

**Nettets impedans** regnes baglæns fra det, netselskabet oplyser, og c skal med begge steder:

- Fra strømme: Z_Q,min = U_n·c_maks/(√3·I_k,maks) og Z_Q,maks = U_n·c_min/(√3·I_k,min).
- Fra effekter: Z_Q,min = c_maks·U_n²/S_k,maks og Z_Q,maks = c_min·U_n²/S_k,min.
- Vinklen er arctan(1/(R/X)) eller arccos(cos φ_k). Den mindste og den største impedans kan have hver sin vinkel.
- Er der kun givet én kortslutningseffekt, udelades c normalt på nettet. Skriv det som antagelse.
- "Min" og "maks" bytter: Z_min hører til I_k,maks.

**Kabelskab** (stikledning fra det offentlige net), når intet er oplyst: I_k3,maks = 16 kA ved cos φ = 0,3, og I_k1,min = 5·I_n for stikledningssikringen, regnet som ren modstand (cos φ = 1).

**Formler i en tavle** (Z_net er net plus transformer):

- I_k3,maks = U_n·c_maks/(√3·|Z_net,min + ΣZ_W,min|)
- I_k2,maks = √3/2·I_k3,maks
- I_k2,min = U_n·c_min/(2·|Z_net,maks + ΣZ_W,maks|)
- I_k1,min fase-nul = U_n·c_min/(√3·|Z_net,maks + 2·ΣZ_W,maks|)
- I_ef,min fase-PE = U_n·c_min/(√3·|Z_net,maks + ΣZ_W,maks + ΣZ_PE,maks|)

Er PE en leder i kablet med samme tværsnit, er I_ef,min den samme som I_k1,min. Er tavlens I_k,min opgivet, må du regne videre fra den uden at kende nettet foran: Z_net,maks = U_0·c_min/I_k,min. Det gør opgaverne også, når den hedder I_k3,min; så er returvejen foran tavlen ikke med, og er resultatet tæt på grænsen, skal det nævnes.

**Mangler cos φ** for en kortslutningsstrøm, så brug en typisk værdi: cos φ ≈ 1,3/√I_k (I_k i kA), højst 0,95 og mindst 0,2. Det giver 0,95 ved 1,5 kA, ca. 0,5 ved 7 kA og ca. 0,25 ved 25 kA. Står strømmen som "14 kA∠−48°", er det strømmens vinkel, og impedansens er +48°.

- **Mindste strøm** er den mindste af de tre. Langt ude er det den enfasede (eller fase-PE), men lige ved transformeren er det den tofasede.
- c står altid i tælleren. På nettets impedans bruges den kun, når både største og mindste værdi er opgivet.
- Nul- og PE-sløjfen regnes med den samme Z_T og Z_Q som i den trefasede fejl. Det passer for en Dyn-transformer.

**Transformer:** Z_T = U²·u_k/S med vinklen arccos(P_k/(S·u_k)). Brug den spænding, strømmen regnes på.

**Stødstrøm:** i_p = κ·√2·I_k3 med κ = 1,02 + 0,98·e^(−3·R/X).

## Hvilken strøm bruges til hvad?

| Kontrol | Strøm |
|---|---|
| Brydeevne: I_cu eller I_cn ≥ | I_k3,maks der, hvor udstyret sidder |
| I²t for MCB, MCCB og motorværn mod k²S² | I_k3,maks ved afbryderen (afbryderen slipper mest igennem ved stor strøm) |
| Smeltetid for sikring mod k²S² | I_k,min ved kabelenden (sikringen er langsomst ved lille strøm) |
| Fejlbeskyttelse | I_ef,min ved kabelenden |
| Indstilling af S- og I-udløser | I_k,min ved kabelenden |
| Selektivitet | I_k3,maks ved den nederste beskyttelse |
| Tavlens holdbarhed (I_pk, I_cw) | i_p og I_k3,maks i tavlen |

## Kabel

1. I_B ≤ I_n ≤ I_z, hvor I_z er rettet for forholdene. For en kredsbryder er I_n = I_1 = L·I_n,relæ.
2. I_2 ≤ 1,45·I_z er opfyldt for gG, MCB og MCCB, når punkt 1 er opfyldt. Skriv det.
3. Hver strækning har sin egen metode og sine egne faktorer. Den værste bestemmer tværsnittet.
4. I_z,min = I_n/(k_t·k_s·…). Faktorerne ganges i nævneren.

- **Oplægning:** stige, perforeret bakke og fri luft er metode E. Direkte på væg, loft, uperforeret bakke eller i murværk er C. Rør i mur, beton eller fundament er B2. Isoleret væg er A2 i rør og A1 for et kabel lagt direkte. Rør i jord er D1, og direkte i jord D2. `opslag metode` viser resten.
- **Temperatur:** luft regnes fra 30 °C og jord fra 20 °C: k_t = √((Θ_maks − Θ)/(Θ_maks − Θ_ref)). Θ_maks er 70 °C for PVC, 90 °C for PEX/XLPE og 60 °C for gummikabel (H07RN-F). Formlen gælder også mellem tabellens trin, fx 37 °C.
- **Samlet fremføring:** kabler i ét lag på bakke eller stige har deres egne faktorer (B.52.20). "Bundtet", i rør eller i kanal er den strengeste række (B.52.17, række 1). Man tæller alle belastede kredse, også dit eget kabel, og hvert parallelt kabel tæller som en kreds. Kabler, der højst er 30 % belastet, tæller ikke med (523.5). Faktorerne gælder for kabler af nogenlunde samme størrelse, dvs. inden for tre nabotværsnit. Spænder de over mere, bruges F = 1/√n i stedet (B.52.5.1); skriv de andres tværsnit i `andre_S`, så gør scriptet det selv.
- **God afstand:** er der mere end to kabeldiametre mellem kabler eller rør, er k_s = 1. Det gælder fx rør gennem et fundament med 25 cm imellem (skriv `"ks": 1`).
- **Korte væggennemføringer** under ca. 35 cm må man normalt se bort fra (523.8), men ikke når væggen eller fundamentet er termisk isoleret.
- **Dækskinne:** et kabel under en U-profil på en væg regnes normalt som metode C. Skriv det som antagelse, for B2 giver et trin mere.
- **PEX i jord** dimensioneres for 70 °C, dvs. med PVC-tabellen og k_t for 70 °C, så jorden ikke tørrer ud (note 2 til B.52.6.1 d). Ældre løsninger bruger 90 °C-tabellen. Scriptet regner 70 °C og viser også 90 °C; skriv begge i svaret, hvis de giver forskelligt tværsnit.
- **Gennem isolering:** over 0,5 m halveres strømværdien for metode C (`"k_iso": 0.5`). Kortere stykker giver en mindre reduktion (tabel 52.2), men tabellen gælder små tværsnit. Store kabler regnes derfor ofte med 0,5 hele vejen.
- **Enfaset:** to belastede ledere. **Trefaset med nul:** tre, medmindre der er 3. harmoniske over 15 %.
- **3. harmoniske:** 15-33 % giver faktor 0,86 på fasestrømmen. Over 33 % vælges efter nullederstrømmen I_N = 3·p·I_B (faktor 0,86 op til 45 %, derefter 1).
- **PE:** S op til 16 mm², 16 op til 35 mm², derefter S/2. Er PE i et andet metal, ganges med k1/k2 (Al til Cu: 94/143 for PEX og 76/115 for PVC).
- **k:** Cu 115 (PVC) og 143 (PEX), Al 76 og 94. En PE-leder, der ligger for sig selv og er kold ved fejlens start, har en højere værdi (Cu-PEX 176); den bruges i nogle løsninger for separat PE.
- **Fasekompensering:** Fællesregulativet kræver cos φ på mindst 0,9 (og ikke kapacitiv). Antal batterier rundes op, og strømmen regnes igen bagefter.
- **Spændingsfald:** driftsvarm modstand 1,25·R20. ΔU = √3·Re(I·Z) trefaset og 2·Re(I·Z) enfaset. Grænsen er vejledende 3 % til lys og 5 % til andet fra det offentlige net, og 6 og 8 % fra egen transformer (G.52.1). Den gælder hele vejen fra forsyningspunktet, så faldet i stikledning og hovedledning skal lægges til.

## Beskyttelse

- **gG:** I_n ≥ I_B. Kabel: t_smelte ≤ (k·S/I_k,min)². Brydeevnen er sjældent et problem: typisk 120 kA for NH og 50 kA for D0.
- **MCB:** I_n ≥ I_B, nedre udløsegrænse over indkoblingsstrømmen, øvre grænse under I_k,min. Lægmandsbetjent tavle: I_cn (EN 60898). Industritavle: I_cu (EN 60947-2). Varme og naboer sænker den strøm, den kan bære: ca. 3 % pr. 10 °C over 30 °C og ca. 0,8 ved seks side om side.
- **MCCB:** L rundes **op** til næste trin (ABB Ekip: 0,04). Kablet dimensioneres efter I_1, ikke efter afbryderens størrelse. Er startstrømmen ukendt, så sæt den til 2·I_B, og skriv det.
- **Motorværn:** indstilles på fuldlaststrømmen, og kablet følger indstillingen. I_i er fast (typisk 12-15 gange øverste mærkestrøm): startstrøm ≤ 0,8·I_i og I_k,min ≥ 1,2·I_i.
- **Overbelastning og kortslutning hænger sammen:** er kablet overbelastningsbeskyttet, og kan beskyttelsen bryde I_k3,maks, er det normalt også kortslutningsbeskyttet (435.1). Vis det alligevel med I²t, når kurven findes, for reglen gælder ikke alle strømbegrænsende afbrydere.
- **Motor ved direkte start** uden data: ca. 6·I_n i nogle sekunder og en indkoblingsspids på ca. det dobbelte.
- **RCD:** 5·I_ΔN giver udkobling i tide. Samlet lækstrøm højst 0,3·I_ΔN.

## Udkoblingstider ved 230 V til jord

| System | Grupper: op til 63 A med stikkontakter, op til 32 A fast tilsluttet | Forsyningskredse og resten |
|---|---|---|
| TN | 0,4 s | 5 s |
| TT | 0,2 s | 1 s |

## 10 kV

- c er 1,1 ved største og 1,0 ved mindste strøm. De gælder også for en fejl på transformerens lavspændingsside, når den regnes fra 10 kV-nettet.
- Kablerne regnes med R20 i begge tilfælde. Faktoren 1,5 hører til lavspænding.
- Ring: den mindste strøm regnes den lange vej rundt. Sluttet ring giver den største.
- Linjerelæ: I> mellem den største belastning (hele ringen fra én side) og kablets strømværdi. I>> ≤ 0,75·I_k2,min. Kablets korttidsstrøm giver tiden: t ≤ (I_k1s/I_k)²·1 s − t_e (leder med I_k3, skærm med I_k2). Tidsselektivitet: 0,2 s mellem to relæer.
- Transformerrelæ: I> = 1,2·I_rT, fejl på sekundærsiden ude inden 2 s. I>> ligger over indkoblingen (15·I_rT) og over sekundærfejlen set fra primærsiden.
- Fejl på sekundærsiden ses på primærsiden divideret med omsætningen. En enfaset fejl i en Dyn-transformer ses som I'_k3/√3.
- Jordfejl i isoleret net: I_E = 3·I_C0, 90° foran. Slukkespolen trækkes fra.
- Jording: S = I/226·√(t/ln((300 + 234,5)/(Θ_i + 234,5))), mindst 16 mm² Cu.

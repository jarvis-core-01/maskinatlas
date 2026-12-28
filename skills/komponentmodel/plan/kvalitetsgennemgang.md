# Kvalitetsgennemgang af komponentmodellerne

Alle modeller er tegnet med `scripts/galleri.mjs` (startkamera med labels, tryk og effekt, ortografisk forfra og skråt bagfra) og gennemgået på kontaktark mod kvalitetsbarren i `SKILL.md`. Målingerne (beskåret, skjulte ankre, trængsel) kommer fra galleriet, karakteren fra gennemgangen af billederne.

- **A**: holder kvalitetsbarren, højst småting.
- **B**: rigtig opbygning, men fejl, der skal rettes: kamera, labels, farver, beskæring eller enkelte grove dele.
- **C**: skal laves om: dele svæver, huse er kasser, eller man kan ikke se, hvad komponenten er.

Gennemgangen ser på, hvordan modellen ser ud. Om målene passer med databladet, er ikke tjekket her; det gøres model for model med overlejringen (`overlay.py`), når modellen rettes.

Fordeling: C: 16, C/B: 5, B/C: 4, B: 69, A/B: 23, A: 11 (i alt 128).

## Fælles fejl

- 46 modeller laver deres egne materialer i stedet for `materialer()`.
- 27 er beskåret i startbilledet (4:3).
- 45 har labels, hvis anker ifølge galleriet ikke kan ses fra startkameraet. Enkelte kan være falske fund: se efter på billedet, før ankeret flyttes.
- 10 har ankre uden for billedet.
- 29 er elektriske komponenter; kun en håndfuld viser, hvor strømmen løber, og ingen har en fast måde at vise strøm og felt på.

## Rettelsesplan

1. **Grundlaget, én gang for alle modeller**
   - *Strøm og felt.* Et eget lag på siden ("Strøm og felt") ved siden af "Tryk og flow", med to hjælpere i `dele.ts`: en strømvej langs lederne i en fast farve med retning, og feltlinjer som lukkede løkker med retning. Det ændrer sitet (`typer.ts`, `KomponentSide.astro` og den engelske tekst), så det laves først, når Claus har sagt ja. Bagefter får de elektriske modeller deres strømvej og felt, når de alligevel rettes.
   - *Kuglelejet.* Hjælperen `kugleleje` i `dele.ts` lægger buret inde i kuglerne. Rettes én gang, så alle modeller med lejer bliver rigtige.
   - *Forslag til tjek.ts:* advarsler, der kan køre i bygget uden browser: egne materialer i stedet for `materialer()`, meget mørke farver, og dele, der ikke rører nogen anden del (svæver).
2. **C-modellerne laves om** efter skillets arbejdsgang: databladet hentes igen, snittegningen lægges oven på modellen med `overlay.py`, og modellen skal bestå hele kvalitetsbarren og begge reviews. Rækkefølge: prioritet A først (BM6-portfolien), så B og C.
3. **B-modellerne rettes i bølger efter fejltype**, model for model med galleriet som tjek:
   1. kamera og beskæring;
   2. ankre og labels (skjulte, uden for billedet, klumper, for mange i tryk og effekt);
   3. materialer og farver (`materialer()`, mørke dele);
   4. grove dele (kasser, svævende dele, omgivelser, der fylder for meget).
4. **Præcision.** Hver model, der rettes, lægges oven på sin snittegning. Afvigelser over cirka to procent af modellens største mål rettes, og det, der ikke kan tjekkes mod et dokument, står i `kilde.antaget`.

Galleriet køres igen efter hver bølge, og denne fil bygges igen af dets målinger, så det kan ses, hvad der er tilbage.

## Status 2026-12-13

- Grundlaget: laget "Strøm og felt" (838bfe3) og labels uden for figuren (f8ded54) er på plads; galleriet melder nu `trangt` i stedet for `loeftet`. Kuglelejets bur og forslagene til tjek.ts er ikke lavet endnu.
- De syv C-modeller med prioritet A er lavet om efter kvalitetsbarren og har bestået galleriet og begge reviews: flowmåler (11b2758), centrifugalpumpe (1c67f82), kontraventil (f1db01d), trykbegrænsningsventil (fbe7e78), aksialstempelpumpe (4c6e25d), strømventil (f9772b9) og spjældventil (a588190). Tabellen herunder viser stadig deres gamle karakter.
- Ny hjælper `halvblok` i `dele.ts` til huse med kanaler på tværs, skrå boringer og støbte kanaler (bruges af aksialstempelpumpen og strømventilen). Den kan nu også have en buet bagside (`bag`), så runde huse kan laves med den.
- Nye modeller fra C-køen efter samme barre: svømmerventil (7194319), præisoleret fjernvarmerør (cdb69db), solfanger (86d44c2), membranventil (40f68a7), slangebrudsventil (91c314d), akselkobling (75c48d2), planetgear (0241bb2), lineærmotor (de5e08c), litium-ion-celle (425a3da), patronventil (d41821b), lobepumpe (8a5cb93), kardanaksel (e7bcfa3), aksialpumpe (62ca467), UV-anlæg (9f2c820, berson InLine 4250 efter EPA-verifikationsrapporten med berson-tegninger), væskekobling (Frontiers 2023, kobling med to kamre) og tværstrømsturbine (4c50988, planens vandturbine; Francis, Pelton og Kaplan har ingen kilder med indre mål, så den er tegnet efter forskningsturbinen i arXiv 1702.07043 med artiklens formler for skovle og dyse). Nye stoffer i `materialer()`: `skum` (PUR), `kappe` (PE-HD), `uld` (mineraluld), `glas` og `absorber`.
- Solfangeren er tegnet efter en prøvningsrapport (IGTE/TZS, EN ISO 9806) i stedet for et datablad: rapportens beskrivelse af solfangeren har alle de indre mål (absorberrørenes antal, mål og deling, samlerørene, glas og isolering). Prøvningsrapporter er en god kilde, når producenten kun giver ydermål.
- Sprunget over i C-køen: sodblæser (Diamond Powers G9B-blad giver 404; den eneste snittegning er en kopi uden målestok, hvor to mål på 283 og 250 er tegnet lige lange) , kulmølle (et anlæg i sig selv; ingen målblade for rulle eller bord) båndfilter (en hel maskine; bladene fra Alfa Laval og Andritz har kun de samlede mål) universalmotor (ingen målblade for anker, kommutator og felt; en afhandling hos University of Illinois gav 403) og stirlingmotor (ingen producentkilde; et tegningssæt gav 404), monopumpe (Moynos servicemanual har stykliste, men ingen mål for rotor, stator eller excentricitet) og afgasser (et helt anlæg; Bryans manual henviser til en separat måltegning).
- Aksialpumpen (KSB Amacan P) er lavet alligevel: snittet passer i proportion med størrelse 800-540/100 6 (motor, klokke, l1, h3 og h4 inden for et par procent ved 1,64 mm pr. pixel), så de indre mål er målt op på det og tjekket med overlay. Et snit uden mål kan altså godt bruges, når flere tabelmål bekræfter målestokken.
- Kildesøgning nummer to (2026-12-13) for resten af C-køen fandt kun indre mål i forskningsartikler: tværstrømsturbine (Michell-Banki, arXiv 1702.07043: løber, skovle, dyse) og væskekobling (Frontiers in Energy Research 2023: profilets diametre og skovltal). UV-anlæg (EPA-verifikationsrapporter: lamper og kvartsrør), hvirvelstrømsbremse, vingekompressor, aksialventilator, turbinemåler, rotameter, coriolis, vortex og NiCd-celle har kun dele af målene; kondensatormotor, clamp-on ultralyd, ovalhjulsmåler, skyggepolmotor, hysteresemotor og membrankompressor har ingen. Filerne ligger i scratchpad/kildesoegning2. Voiths egne blade har kun ydermål (profildiameteren står ikke), og PDC's membrankompressor-manual har ingen mål.
- C-køen er gennemgået 2026-12-13. Lavet efter søgning nummer to: tværstrømsturbine, UV-anlæg (EPA-rapporten viste sig at have berson-tegninger med mål) og væskekobling. Udsat, til Claus beslutter, om modeller med mange antagelser er bedre end ingen: hvirvelstrømsbremse, vingekompressor (NTU-afhandlingen handler om en anden type), aksialventilator, turbinemåler, rotameter, coriolis, vortex og NiCd-celle (kun dele af målene eller kun forhold) samt kondensatormotor, clamp-on ultralyd, ovalhjulsmåler, skyggepolmotor, hysteresemotor, membrankompressor og lamelkompressor (ingen indre mål). En EPA/NSF-verifikationsrapport (ETV) er værd at søge efter for de udsatte: den for UV-anlægget havde producentens måltegninger.
- Uafklaret i `snitflader.ts`: i planetgearets kvartsnit (to planer, `kryds`) blev snitfladen ikke tegnet for solhjulet, motorakslen og tappene, mens planethjulene og huset fik deres. Omgået ved at vise de drejende dele hele. Bør undersøges, før flere modeller med kvartsnit og drejende dele i flere grupper laves.

## Pr. model (dårligste først, inden for karakter efter komponentplanens prioritet)

| Model | Karakter | Prio | Fag | Set på billederne | Målt af galleriet |
|---|---|---|---|---|---|
| aksialstempelpumpe | C | A | Hydraulik og pneumatik | uforståelig: stor halvskal, få kasser; stempler/tromle/skråskive kan ikke genkendes | 2 skjulte ankre (pp_svingplade, pp_slag) |
| centrifugalpumpe | C | A | Centrifugalpumper | startbilledet viser hele anlægget (ventil + pumpe), pumpen lille; labels stablet over hinanden (lang label "Pumpehjulskile, spændskive og låsemøtrik"); 3 skjulte ankre; Lag: tolv labels stablet oven på en lille pumpe, kan ikke læses; båndene små | 1 skjulte ankre (npsh) |
| flowmaaler | C | A | Centrifugalpumper | klemkasse er en hvid kasse, sort foring, små brune klodser som spoler; elektrisk: mangler felt/strøm (magnetisk induktion er hele pointen); Lag: fint flow, men intet magnetfelt eller induceret spænding (selve måleprincippet) |  |
| kontraventil | C | A | Centrifugalpumper | grov: kasseagtigt hus, flad kegle, ingen flanger/bolte, ser ufærdig ud; Lag: båndene ligner orange lyn og går uden for huset |  |
| spjaeldventil | C | A | Centrifugalpumper | beskåret top, set fra kanten, svær at læse | beskåret top; ankre uden for billedet (sp_haandtag) |
| stroemventil | C | A | Hydraulik og pneumatik | kassehus med sorte rør som kanaler, drejeknap en sort klods |  |
| trykbegraensningsventil | C | A | Hydraulik og pneumatik | beskåret venstre (label udenfor), hus er én flad kasse uden detaljer | beskåret venstre |
| firetaktsmotor | C | B | Forbrændingsmotorer | svinghjul svæver; grøn ramme; stempel/ventiler utydelige |  |
| hydraulikmotor | C | B | Hydraulik og pneumatik | gerotoren svæver adskilt over huset, uforståelig sammenhæng |  |
| magnetventil | C | B | Hydraulik og pneumatik | kasser med sorte klodser, label udenfor højre, svær at læse; Lag: båndene skyder lodret langt ud af huset | beskåret højre; ankre uden for billedet (mv_noed) |
| totaktsmotor | C | B | Forbrændingsmotorer | svinghjul, turbolader og køler svæver løsrevet i luften; ser i stykker ud | beskåret top+bund; ankre uden for billedet (tm_oliebund, tm_udstoed) |
| vibrationsdaemper | C | B | Forbrændingsmotorer | mærkelig vinkel, alle labels i én klump, svær at forstå | beskåret bund |
| kompensator | C | C | Anlæg til energiforsyning | rørene går ud af billedet i begge sider, bælgen lille og bølgerne ser forkert placeret ud | beskåret venstre+højre; ankre uden for billedet (ko_roer, ko_fiks, ko_gas, ko_dl); egne materialer |
| ottomotor | C | C | Forbrændingsmotorer | stor rød tank og sort kasse beskåret foroven og dominerer; motoren svær at læse | beskåret top; 8 skjulte ankre (ot_krumtap, ot_svinghjul, ot_knast, ot_spole …); egne materialer |
| reluktansmotor | C | C | Elektriske maskiner | startkameraet for tæt på, beskåret og forvirrende | beskåret højre+top+bund; 5 skjulte ankre (rm_hus, rm_aksel, rm_lejer, rm_fod …); egne materialer; elektrisk: strøm/felt bør vises |
| membranpumpe | C | ? | Miljøteknik og renseanlæg | stor mørk skrå kasse dominerer, uklart hvad der er hvad |  |
| elastiskkobling | C/B | C | Vedligeholdsteknik | snittet viser kun kasser; kløerne, som er hele pointen, kan ikke ses fra start | egne materialer |
| krydsvarmeveksler | C/B | C | Klimateknik | en stor grå terning; krydsende kanaler kan ikke ses i startbilledet | beskåret bund; 3 skjulte ankre (kv_profil, kv_fraluft, kv_udeluft); egne materialer |
| naaleventil | C/B | C | Hydraulik og pneumatik | kassehus, grove flader |  |
| vakuumventil | C/B | C | Anlæg til energiforsyning | flade snitstykker, ser ud som en 2D-tegning med kasser | egne materialer |
| reguleringsventil | C/B | ? | Anlæg til energiforsyning | aktuator er en hvid afrundet kasse uden indhold |  |
| effektafbryder | B/C | B | Elektriske installationer | mørk, svær at læse | 1 skjulte ankre (ac_stel); elektrisk: strøm/felt bør vises |
| ferskvandsgenerator | B/C | B | Anlæg til energiforsyning | ejektor og en blå/gul cylinder svæver løse under pladestakken | 1 skjulte ankre (fg_bolte) |
| separator | B/C | B | Forbrændingsmotorer | tromlen lille, otte labels i klump omkring den |  |
| skilletransformer | B/C | C | Elektriske maskiner | kasser, beskåret venstre; elektrisk: felt i kernen og to adskilte kredse mangler | beskåret bund; 2 skjulte ankre (tf_kerne, tf_pe); ankre uden for billedet (tf_fod); egne materialer; elektrisk: strøm/felt bør vises |
| dekanter | B | A | Miljøteknik og renseanlæg | beskåret venstre, ramme som kasser | beskåret venstre+højre |
| hydraulikcylinder | B | A | Hydraulik og pneumatik | tynd og lang, labels klumper |  |
| kapselblaeser | B | A | Miljøteknik og renseanlæg | ok, huset underligt skåret | 2 skjulte ankre (rb_fod, rb_gear) |
| kugleleje | B | A | Vedligeholdsteknik | buret ligger inde i kuglerne (kendt fejl i dele.ts) |  |
| pneumatikcylinder | B | A | Hydraulik og pneumatik | beskåret højre, labels udenfor |  |
| retningsventil | B | A | Hydraulik og pneumatik | ok, magnethuse rå kasser |  |
| saedeventil | B | A | Centrifugalpumper | lille i billedet |  |
| skruekompressor | B | A | Hydraulik og pneumatik | beskåret venstre, kasse-hus | beskåret venstre; 1 skjulte ankre (trykforhold); ankre uden for billedet (sk_aksel) |
| tandhjulspumpe | B | A | Hydraulik og pneumatik | god detalje, men 10+ labels stablet i midten (trængsel); Lag: båndene små klatter | 3 skjulte ankre (sugeside, aksel, p1); 3 labels løftet langt (trængsel) |
| asynkronmotor | B | B | Elektriske maskiner | kasse-klemkasse; elektrisk: intet felt/strøm | elektrisk: strøm/felt bør vises |
| automatsikring | B | B | Elektriske installationer | god; elektrisk: strømvejen gennem bimetal/spole/kontakt vises ikke | beskåret top; elektrisk: strøm/felt bør vises |
| dobbeltfilter | B | B | Forbrændingsmotorer | mørk | 1 skjulte ankre (df_aftap) |
| ejektor | B | B | Hydraulik og pneumatik | lille |  |
| ekspansionsbeholder | B | B | Anlæg til energiforsyning | enkel |  |
| ekspansionsventil | B | B | Køleteknik | ok |  |
| fejlstroemsafbryder | B | B | Elektriske installationer | DIN-skinne-label svæver i tomt rum; elektrisk: strøm i ringkernen (summen nul) er hele pointen | beskåret top; elektrisk: strøm/felt bør vises |
| kontaktor | B | B | Elektriske installationer | god; elektrisk: spolestrøm/hovedstrøm vises ikke | beskåret bund; 1 skjulte ankre (ko_skinne); elektrisk: strøm/felt bør vises |
| kugleventil | B | B | Anlæg til energiforsyning | ok |  |
| lufttoerrer | B | B | Hydraulik og pneumatik | varmeveksleren er en sort kasse | 1 skjulte ankre (lt_ud) |
| maksimalafbryder | B | B | Elektriske installationer | mørk | elektrisk: strøm/felt bør vises |
| motorvaern | B | B | Elektriske installationer | mørk | 2 skjulte ankre (mv_skinne, strombegr); elektrisk: strøm/felt bør vises |
| oliebraender | B | B | Anlæg til energiforsyning |  | 3 skjulte ankre (ob_kond, ob_pumpe, ob_spole) |
| pladevarmeveksler | B | B | Anlæg til energiforsyning | stativ dominerer, pladepakke lille | 1 skjulte ankre (pv_bolte) |
| reduktionsgear | B | B | Forbrændingsmotorer | beskåret top/bund, kassehus | beskåret top+bund; 1 skjulte ankre (rg_bak) |
| roervarmeveksler | B | B | Anlæg til energiforsyning | rør som brune lister, lille |  |
| rulleleje | B | B | Vedligeholdsteknik | ok |  |
| scr | B | B | Miljøteknik og renseanlæg |  |  |
| stempelkompressor | B | B | Hydraulik og pneumatik | lidt beskåret top; Lag: næsten ingen synlige bånd |  |
| stroemtransformer | B | B | Elektriske installationer | mørke klodser; elektrisk: primær-/sekundærstrøm og felt i kernen mangler | 2 skjulte ankre (st_klemme, st_aaben); elektrisk: strøm/felt bør vises |
| temperaturfoeler | B | B | Anlæg til energiforsyning | beskåret højre, lang og tynd, labels klumper | beskåret højre |
| termostatventil | B | B | Anlæg til energiforsyning |  | beskåret top; ankre uden for billedet (tv_manuel) |
| tryktransmitter | B | B | Anlæg til energiforsyning |  |  |
| vaadloeberpumpe | B | B | Centrifugalpumper | ok, motor er en sort dåse | ankre uden for billedet (loftehojde) |
| vandstandsglas | B | B | Anlæg til energiforsyning | labels i klump foroven | 1 labels løftet langt (trængsel) |
| vingepumpe | B | B | Hydraulik og pneumatik | underligt skåret, svært at se vingerne | 1 skjulte ankre (vp_aksel); ankre uden for billedet (hyd-tryk) |
| autotransformer | B | C | Elektriske maskiner | elektrisk: strøm via kulbørsten og vindingerne vises ikke | 4 skjulte ankre (vt_U1, vt_U2, vt_I2, vt_flux); egne materialer; elektrisk: strøm/felt bør vises |
| azimutpropel | B | C | Elektriske maskiner | lille propel og pod i forhold til toppen | 2 skjulte ankre (az_panel, az_taetning); egne materialer; elektrisk: strøm/felt bør vises |
| bovpropel | B | C | Elektriske maskiner | store røde skrogflader og kasse-motor dominerer | egne materialer; elektrisk: strøm/felt bør vises |
| bundblaesningsventil | B | C | Anlæg til energiforsyning | lang håndstang dominerer, ventilen lille, labels i klump |  |
| elektrofilter | B | C | Miljøteknik og renseanlæg | groft | egne materialer |
| elkedel | B | C | Anlæg til energiforsyning | lille i billedet | egne materialer |
| gasbraender | B | C | Anlæg til energiforsyning |  | 2 skjulte ankre (gb_spjaeld, gb_styring) |
| gearmotor | B | C | Elektriske maskiner | lille, labels i klump til venstre | egne materialer; elektrisk: strøm/felt bør vises |
| hydrofor | B | C | Centrifugalpumper | pumpen lille under tanken | 1 skjulte ankre (hf_vand); egne materialer |
| ionbytter | B | C | Anlæg til energiforsyning |  | 1 skjulte ankre (io_haardhed); egne materialer |
| kaedetraek | B | C | Styrke- og materialelære | tynd, lille i billedet | egne materialer |
| lamelseparator | B | C | Miljøteknik og renseanlæg |  | 3 skjulte ankre (ls_tank, ls_rende, ls_slam); egne materialer |
| niveauafbryder | B | C | Anlæg til energiforsyning |  | egne materialer |
| niveautransmitter | B | C | Anlæg til energiforsyning | tankvægge fylder, sonden lille | beskåret højre+top+bund; ankre uden for billedet (nt_kabel, nt_klemme, nt_kasse, nt_patm, nt_I); egne materialer |
| overspaendingsafleder | B | C | Elektriske installationer | røde kasser; elektrisk: strømvej ved overspænding vises ikke | egne materialer; elektrisk: strøm/felt bør vises |
| patronfilter | B | C | Miljøteknik og renseanlæg | beskåret forneden | beskåret bund; 1 skjulte ankre (pf_udloeb); egne materialer |
| pitotroer | B | C | Centrifugalpumper | kanalen fylder, røret tyndt og lille | egne materialer |
| proportionalventil | B | C | Hydraulik og pneumatik | magneter som sorte klodser | egne materialer |
| roanlaeg | B | C | Anlæg til energiforsyning | lille | egne materialer |
| servoventil | B | C | Hydraulik og pneumatik | momentmotor-delen lille og mørk | egne materialer |
| skivebremse | B | C | Forbrændingsmotorer | skiven beskåret foroven | beskåret top+bund; egne materialer |
| slaeberingsmotor | B | C | Elektriske maskiner | lille; elektrisk: rotorstrøm via slæberinge til modstand er pointen | egne materialer; elektrisk: strøm/felt bør vises |
| startmodstand | B | C | Elektriske maskiner |  | egne materialer; elektrisk: strøm/felt bør vises |
| stempelpumpe | B | C | Hydraulik og pneumatik |  | 3 skjulte ankre (sp_aksel, sp_sug, sp_tryk); egne materialer |
| stepmotor | B | C | Elektriske maskiner | elektrisk: fasestrøm og magnetfelt (trinvis drejning) er hele pointen | beskåret bund; elektrisk: strøm/felt bør vises |
| svejsetransformer | B | C | Elektriske maskiner | håndtag beskåret foroven; elektrisk: felt/strøm mangler | beskåret top; 3 skjulte ankre (st_sekundaer, st_kabinet, st_flux); egne materialer; elektrisk: strøm/felt bør vises |
| tachogenerator | B | C | Elektriske maskiner | overlejring med Baumers tegning: huset er tegnet Ø105 hele vejen, men tegningen viser Ø105 kun på ringen bag klemkassen og cirka Ø89 på selve huset; bagdækslets form afviger; flange, centreringskant og aksel passer | egne materialer; elektrisk: strøm/felt bør vises |
| trykleje | B | C | Forbrændingsmotorer | seks labels i klump foroven | beskåret bund; 1 skjulte ankre (tl_klods); 1 labels løftet langt (trængsel); egne materialer |
| venturiroer | B | C | Centrifugalpumper |  | egne materialer |
| akkumulator | B | ? | Hydraulik og pneumatik | ok |  |
| dcmotor | B | ? | Elektriske maskiner | kassehus; elektrisk: feltvikling/anker/kommutering vises ikke | 5 skjulte ankre (dc_hovedpol, dc_bro, dc_luft, dc_fod …); elektrisk: strøm/felt bør vises |
| regulator | B | ? | Forbrændingsmotorer |  | beskåret top; 5 skjulte ankre (ug_pilot, ug_boesning, ug_pumpe, ug_klille …) |
| returfilter | B | ? | Hydraulik og pneumatik | enkel |  |
| smeltesikring | B | ? | Elektriske installationer | lille | elektrisk: strøm/felt bør vises |
| dykpumpe | A/B | A | Centrifugalpumper | ok |  |
| smudsfanger | A/B | A | Centrifugalpumper | ok | 1 skjulte ankre (s_prop) |
| cppropel | A/B | B | Forbrændingsmotorer |  |  |
| flertrinspumpe | A/B | B | Centrifugalpumper |  |  |
| kondenspotte | A/B | B | Anlæg til energiforsyning |  | 1 skjulte ankre (kp_flange) |
| laensevandsseparator | A/B | B | Miljøteknik og renseanlæg |  | 2 skjulte ankre (ls_adsorber, ls_rent) |
| maaleblaende | A/B | B | Centrifugalpumper |  |  |
| pressostat | A/B | B | Hydraulik og pneumatik |  |  |
| roegroerskedel | A/B | B | Anlæg til energiforsyning |  |  |
| sikkerhedsventil | A/B | B | Hydraulik og pneumatik |  |  |
| skruepumpe | A/B | B | Hydraulik og pneumatik |  |  |
| trykluftbeholder | A/B | B | Hydraulik og pneumatik |  |  |
| udstoedskedel | A/B | B | Anlæg til energiforsyning |  |  |
| endestopkontakt | A/B | C | Relæteknik |  | 1 skjulte ankre (es_hoved); egne materialer; elektrisk: strøm/felt bør vises |
| pmmotor | A/B | C | Elektriske maskiner |  | 1 skjulte ankre (pm_ramme); elektrisk: strøm/felt bør vises |
| remtraek | A/B | C | Elektriske maskiner |  | 1 skjulte ankre (re_leje); egne materialer; elektrisk: strøm/felt bør vises |
| sandfilter | A/B | C | Miljøteknik og renseanlæg |  | egne materialer |
| servomotor | A/B | C | Elektriske maskiner |  | elektrisk: strøm/felt bør vises |
| spjaeld | A/B | C | Klimateknik |  | beskåret bund; egne materialer |
| udluftningsventil | A/B | C | Anlæg til energiforsyning |  | egne materialer |
| styremaskine | A/B | ? | Hydraulik og pneumatik |  | 2 skjulte ankre (sm_stamme, sm_baerer) |
| termometer | A/B | ? | Anlæg til energiforsyning |  | egne materialer |
| vakuumpumpe | A/B | ? | Anlæg til energiforsyning |  | 2 skjulte ankre (vp_vaeske, vp_p) |
| aktuator | A | B | Anlæg til energiforsyning |  |  |
| centrifugalblaeser | A | B | Klimateknik |  |  |
| propel | A | B | Forbrændingsmotorer |  | 1 skjulte ankre (pr_aksel) |
| reduktionsventil | A | B | Hydraulik og pneumatik |  |  |
| blyakkumulator | A | C | Elektriske installationer |  | beskåret top; egne materialer; elektrisk: strøm/felt bør vises |
| koeletaarn | A | C | Anlæg til energiforsyning |  | 3 skjulte ankre (kt_bassin, kt_luftindtag, kt_overloeb); egne materialer |
| lamelkobling | A | C | Forbrændingsmotorer |  | egne materialer |
| skydeventil | A | C | Hydraulik og pneumatik |  | 1 skjulte ankre (sv_sko); egne materialer |
| snekkegear | A | C | Elektriske maskiner |  | egne materialer; elektrisk: strøm/felt bør vises |
| varmtvandsbeholder | A | C | Anlæg til energiforsyning |  | 2 skjulte ankre (vv_koldt, vv_bv); egne materialer |
| installationskabel | A | ? | Elektriske installationer |  | 2 skjulte ankre (kb_iso, kb_nul); egne materialer; elektrisk: strøm/felt bør vises |

## Eksempel på overlejring

Tachogeneratoren lagt oven på Baumers målskitse med `overlay.py` (2026-12-13): flange, centreringskant og aksel passer, men huset er tegnet med samme diameter hele vejen, mens tegningen kun har den store diameter på ringen bag klemkassen og en mindre på resten af huset. Det er den slags afvigelse, som et review af koden ikke kan se.
- 2026-12-14 besluttede Claus, at de udsatte modeller skal laves med antagelser: ydermål fra én producent, indre mål fra forskningsartikler, eller antaget, og alt antaget står i `kilde.antaget`. Han bad også om dampturbine, gasturbine, en fordelingstransformer på 10/0,4 kV og et elektrolyseanlæg til brint (tegnet som elektrolysestak). Lavet: rotameter (dbfbd25, ABB FAG1190-98 efter håndbogens målskitse, der er i målestok for størrelsen; målerør med tre føringsribber og svævelegeme med halestyr efter ABB D184B003U46; boring og svævelegeme fra Widyariset 2017), dampturbine (Elliott YR, ramme DYR: Elliotts snittegning i Cerce og Patel 2003 skaleret efter delediameteren i YR-brochuren; overlejret, passer; huset under akslen og dampkassen tegnet som deres snit trukket bagud), gasturbine (GE LM2500 efter Claus' valg 2026-12-14: flådens længdesnit, figur 1-33 i NAVEDTRA 14114 via CED-kurset M04-041, skaleret efter GE's motorlængde; trin, omdrejningstal og omløbsretning fra GE's datablad; indre mål aflæst på snittet, overlejret; kollektoren som gennemsigtig kasse), fordelingstransformer (400 kVA 10/0,4 kV hermetisk: producentens datablad i et moldovisk udbud for ydermål, data og tilbehør, Ellevios specifikation som bilag; kerne og viklinger regnet med konstruktionsformlerne; strøm i tre faser og flux i laget Strøm og felt; Schneider/LK og se.com giver 403), elektrolysestak (PEM, efter DLR-artiklen Kimmel m.fl. 2025: kommerciel kort stak med seks celler, rundt cellefelt på 250 cm², glatte titaniumplader, titaniumnet og ubelagte titanium-PTL på begge sider, membran på cirka 300 µm; endeplader, trækstænger og porte antaget; NREL's rapporter kan ikke nås)), coriolis (Micro Motion F100 med DN 25 PN 40: to målerør med indvendig diameter og længde fra Emersons datablad PS-001864 rev. G og længden mellem flangerne; buens dybde regnet, så rørlængden passer; hus, fordelere, driver og pickoffs antaget), vortex (Yokogawa VY050, højtrykstype med reduceret boring: flanger, længde, højde, boringer og forstærkerhus fra tegningsbladet SD 01F07G01-01EN; hvirvelgeneratorens bredde og længde efter designreglerne i NIST Technical Note 1501; kroppens form, generatorens trapezform og halsen antaget), turbinemåler (Daniel Series 1500 DN 50: længde og højde fra produktguidens måltabel, delene fra sprængbilledet, vingevinkel og svævende rotor fra den tekniske guide; flanger efter ASME B16.5; rotorens, keglernes og ophængets mål antaget; elektronikhuset halvgennemsigtigt, fordi det er højt efter Daniels mål), NiCd-celle (GAZ KL 100 P: beholderens mål, polhøjde og poler fra GAZ-katalogets måltabel, delene fra snittegningen af enkeltcellen; aktive masser, elektrolyt og gas efter Saft Sunica-håndbogen (andet fabrikat); antal plader, tykkelse og lommehøjde antaget; pladeblokken skåret i hjørnet lige foran den midterste plade, så lommerne ses), hvirvelstrømsbremse (Telma AC 61-60: rotordiameter, længde mellem polskoene, samlet længde, statorens ydermål, luftspalte og ophængshuller fra måltegningen i Telmas tekniske specifikation OC442079/a, delene fra snittet, poler, spoler og fire trin fra de elektriske data; snittet er ikke målfast, så kerner, spoler og rotorring er antaget efter dets proportioner), aksialventilator (Systemair AXC 630: rør, flanger, fod og klemkasse fra produktkortet; løbehjul 630/250/7 fra van der Spuy (Stellenbosch 1997) med seriens fælles vinge afskåret til størrelsen (blade cropping), korde og vinkler fra tabel 4.3, vingerne som loftede profiler langs radius; motor og ophæng antaget), lamelkompressor (geometri, portvinkler, olievinkel og tryk fra Ye, Bianchi m.fl., Machines 2025, tabel 1 og 4; ingen producenttegning af et element i den størrelse fundet (Hydrovane-tegningen er mærket fortrolig, Purdue bag Cloudflare, Brunel svarer ikke), så huset er antaget; kamrene farvet efter et polytropt tryk, som viser underkompression ved udløbet), membrankompressor (PPI Series 2000 hos Sundyne: slag, krumtapaksel, krumtap, lejer; hoved, membrangruppe, ventiler, injektionspumpe og trykbegrænser efter Bloch kap. 6 (skrevet af PPI); membranens diameter og hulrummets dybde antaget, dybden vist tre gange større; membranerne bøjer med stemplet), ovalhjulsmåler (FLOMEC OM025S: længde mellem flangerne, dækslets diameter og højderne fra databladet; princippet fra Kobolds DON-datablad; tandhjulene (ovale med seksten tænder), kammeret og huset antaget; dæksel og elektronikhus halvgennemsigtige, så hjulene ses ovenfra). Ultralydsflowmåler (clamp-on): Flexim FSM-transducere (1 MHz, 64 × 32 × 40,5 mm efter specifikationen TS_CxxxxxxV6-2EN; review fangede, at målene først var kaldt FSP) i V-montage på DN 100; vinklen i stålet og afstanden regnet med Snells lov; Fujis afstandsvejledning som bilag; skinne med slidser til kablerne, sadelben, koblingslag der fylder spalten mod det runde rør, spændebånd med lås uden for benene. Kondensatormotor: ABB M3VE 80 B, 4-polet PSC (katalog General purpose motors Single phase GB 09-2003: måltegning IM B3, PSC-tabellen, lejetabellen 6204/6203); huset skåret foran, stator- og rotorpakken hel men skåret på tværs ved x = 0; hoved- og hjælpevikling i hver sin farve; strømlaget viser spolebuerne med strømme en kvart periode forskudt og det samlede firepolede felt som fire feltlinjer, der drejer synkront, mens rotoren drejer med katalogets slip (1360/1500). Tekstreviewet påstod, at feltets poler og viklingsgrupperne var byttet; det holdt ikke (polmidterne ligger mellem spolesiderne).

# Komponentplan for maskinjournalen

Komponentlisten fra undervisningsmaterialet (650 konkrete komponenter) sorteret i fire slags. Bygget med `tjek_sortering.py` ud fra `sortering.txt`; hvert navn fra listen står præcis ét sted.

- **Egen 3D-model:** 198 modeller. 149 andre navne er samme model (anvendelse eller variant).
- **Del af en model:** 184 (label i modellen, et anlæg eller en byggeklods).
- **Anlæg:** 21 anlæg, hvor modellerne sættes sammen (18 navne fra listen er anlæg).
- **Ikke 3D:** 101 (2D-figur, kredsløb eller begreb).

Prioritet: **A** først (komponenter til BM6-portfolien: pumpeanlæg, hydraulik og pneumatik, renseanlæg og vedligehold), **B** derefter, **C** senere. *Findes* er allerede tegnet: centrifugalpumpen og tandhjulspumpen som egne komponenter, manometeret og den mekaniske tætning inde i centrifugalpumpen (de skal skilles ud som egne komponenter). Drøvleventilen i pumpen er en sædeventil og står under A.

## Modeller, der findes

| Model | Anlæg | Andre navne | Dele i listen | Fag | Filer |
|---|---|---|---|---|---|
| Centrifugalpumpe | Pumpeanlæg (eksamen: installation og drift), Kølevandssystem, Lænse-, ballast- og brandsystem, Fjernvarme, Kedel- og dampanlæg | Blokpumpe / in-line-pumpe, Tørløberpumpe, Selvansugende pumpe / spædepumpe, Cirkulationspumpe, Kølevandspumpe, Søvandspumpe, Ferskvandspumpe, Brandpumpe, Lænsepumpe, Ballastpumpe, Drænpumpe, Fjernvarmepumpe | Løbehjul / pumpehjul (impeller), Spiralhus / pumpehus, Slidring / spaltering, Pumpeaksel, Lejeskål / lejehus / lejebuk, Pakdåse (blødpakning), Spaltetætning / bøsningstætning | Termiske maskiner og energianlæg, Centrifugalpumper og hydrodynamik | 88 |
| Tandhjulspumpe | Smøreoliesystem, Hydraulikanlæg og styremaskine, Brændstofsystem | Hydraulikpumpe, Konstantpumpe, Smøreoliepumpe, Kedeloliepumpe |  | Centrifugalpumper og hydrodynamik, Hydraulik og pneumatik | 60 |
| Manometer | Pumpeanlæg (eksamen: installation og drift), Kølevandssystem, Kedel- og dampanlæg, Hydraulikanlæg og styremaskine |  | Manometerventil, Bourdonrør | Termiske maskiner og energianlæg, Centrifugalpumper og hydrodynamik | 60 |
| Mekanisk tætning |  | Mekanisk tætning (glideringstætning) |  | Centrifugalpumper og hydrodynamik, Vedligeholdsteknik | 4 |

## Modeller, prioritet A

| Model | Anlæg | Andre navne | Dele i listen | Fag | Filer |
|---|---|---|---|---|---|
| Sædeventil | Pumpeanlæg (eksamen: installation og drift), Kølevandssystem, Kedel- og dampanlæg, Brændstofsystem | Sædeventil / kegleventil, Drøvleventil, Motorventil, Hurtiglukkeventil, Afspærringsventil / stopventil, Hovedstopventil, Dampventil | Ventilkegle / ventilsæde / spindel, Pakdåse (blødpakning) | Termiske maskiner og energianlæg, Hydraulik og pneumatik | 57 |
| Skruekompressor | Start- og trykluftsystem, Køleanlæg og varmepumpe | Luftkompressor / startluftkompressor, Kølekompressor |  | Elektroteknik og el-beregninger, Motorlære | 53 |
| Kontraventil | Pumpeanlæg (eksamen: installation og drift), Kølevandssystem, Lænse-, ballast- og brandsystem, Kedel- og dampanlæg |  |  | Termiske maskiner og energianlæg, Centrifugalpumper og hydrodynamik | 39 |
| Hydraulikcylinder | Hydraulikanlæg og styremaskine |  |  | Hydraulik og pneumatik, Centrifugalpumper og hydrodynamik | 29 |
| Aksialstempelpumpe | Hydraulikanlæg og styremaskine | Hydraulikpumpe, Variabel pumpe (regulerbar fortrængning) |  | Hydraulik og pneumatik, Elektroteknik og el-beregninger | 27 |
| Trykbegrænsningsventil | Hydraulikanlæg og styremaskine | Trykreguleringsventil / trykholdeventil, Sekvensventil / følgeventil, Modbalanceventil / bremseventil, Aflastningsventil |  | Hydraulik og pneumatik, Elektroteknik og el-beregninger | 26 |
| Retningsventil | Hydraulikanlæg og styremaskine | Pilotventil (forstyret ventil) |  | Hydraulik og pneumatik, Centrifugalpumper og hydrodynamik | 23 |
| Kugleleje | Pumpeanlæg (eksamen: installation og drift) | Radialleje |  | Termiske maskiner og energianlæg, Elektroteknik og el-beregninger | 20 |
| Dykpumpe | Renseanlæg | Kværnpumpe (grinder), Lastpumpe (cargo), Spildevands-/kloakpumpe, Grundvandspumpe |  | Termiske maskiner og energianlæg, Centrifugalpumper og hydrodynamik | 19 |
| Hydraulikfilter | Hydraulikanlæg og styremaskine | Hydraulikfilter (retur-/tryk-/sugefilter) |  | Hydraulik og pneumatik, Termiske maskiner og energianlæg | 15 |
| Spjældventil | Pumpeanlæg (eksamen: installation og drift), Kølevandssystem, Lænse-, ballast- og brandsystem | Spjældventil / butterflyventil |  | Termiske maskiner og energianlæg, Automation og procesanalyse | 13 |
| Smudsfanger (Y-si) | Pumpeanlæg (eksamen: installation og drift), Kølevandssystem, Lænse-, ballast- og brandsystem, Kedel- og dampanlæg | Si / strainer / smudsfanger |  | Termiske maskiner og energianlæg, Motorlære | 12 |
| Strømventil | Hydraulikanlæg og styremaskine | Strømventil / flowkontrolventil, Strømdelerventil |  | Hydraulik og pneumatik, Elektroteknik og el-beregninger | 10 |
| Hydraulisk akkumulator | Hydraulikanlæg og styremaskine |  |  | Hydraulik og pneumatik, Centrifugalpumper og hydrodynamik | 10 |
| Pneumatisk cylinder | Start- og trykluftsystem | Pneumatisk cylinder (luftcylinder) |  | Termiske maskiner og energianlæg, Hydraulik og pneumatik | 8 |
| Dekanter | Renseanlæg | Slamafvander / dekanter |  | Miljøteknik og renseanlæg, Termiske maskiner og energianlæg | 6 |
| Magnetisk-induktiv flowmåler | Pumpeanlæg (eksamen: installation og drift) |  |  | Elektroteknik og el-beregninger, Automation og procesanalyse | 6 |
| Kapselblæser | Renseanlæg | Kapselblæser (roots), Beluftningsblæser |  | Termiske maskiner og energianlæg, Motorlære | 4 |

## Modeller, prioritet B

| Model | Anlæg | Andre navne | Dele i listen | Fag | Filer |
|---|---|---|---|---|---|
| Smeltesikring | Elinstallation |  |  | Elektriske installationer, Elektroteknik og el-beregninger | 272 |
| Maksimalafbryder (MCCB) | Elforsyning om bord, Elinstallation | Maksimalafbryder / kredsbryder (MCCB) | Udløser (termisk / magnetisk) | Elektriske installationer, Elektroteknik og el-beregninger | 157 |
| Totakts krydshovedmotor | Fremdrift og styring, Kølevandssystem, Smøreoliesystem, Brændstofsystem, Start- og trykluftsystem, Ladeluft og udstødning | Krydshovedmotor, Dieselmotor, Totaktsmotor, Hovedmotor, Langsomtgående motor | Bundstykke, A-ramme / stativ, Cylinderforing, Cylinderdæksel / topstykke, Stagbolt / ankerbolt, Stempel, Stempelring, Stempelstang, Stempelstangspakdåse, Krydshoved, Krydshovedleje, Plejlstang, Plejlstangsleje / krumtapleje, Krumtapaksel, Hovedleje / rammeleje, Knastaksel / kamaksel, Knast, Rulle på knast (rullevejledning), Svinghjul, Krumtaphus, Eksplosionslem / krumtaphusventil, Cylindersmøreapparat, Svingningsdæmper / torsionsdæmper, Aksialdæmper, Momentkompensator, Tørnegear, Udstødsventil, Startluftventil, Indikatorventil, Common rail, Skylleluftreceiver / ladeluftreceiver, Udstødsreceiver, Hjælpeblæser, Skylleluftporte, Startluftfordeler | Motorlære, Termiske maskiner og energianlæg | 149 |
| Fejlstrømsafbryder (RCD) | Elinstallation | Fejlstrømsafbryder (HPFI/RCD) |  | Elektriske installationer, Elektroteknik og el-beregninger | 149 |
| Automatsikring (MCB) | Elinstallation | Automatsikring / minikredsbryder (MCB) | Udløser (termisk / magnetisk) | Elektriske installationer, Elektroteknik og el-beregninger | 134 |
| Effektafbryder (ACB) | Elforsyning om bord | Hovedafbryder, Sektionsafbryder (bus-tie) |  | Elektriske installationer, Elektroteknik og el-beregninger | 129 |
| Synkrongenerator | Elforsyning om bord | Synkrongenerator (generator med polhjul), Synkronmotor, Fremdrivningsmotor (el), Akselgenerator, Turbogenerator | Magnetiseringsgenerator (exciter), Rotor, Stator, Polhjul, Slæberinge, Vikling (stator-/rotor-/feltvikling) | Elektroteknik og el-beregninger, Termiske maskiner og energianlæg | 126 |
| Firetakts trunkmotor | Elforsyning om bord, Kølevandssystem, Smøreoliesystem, Brændstofsystem, Start- og trykluftsystem, Ladeluft og udstødning | Trunkmotor (trunkstempelmotor), Dieselmotor, Firetaktsmotor, Hjælpemotor, Mellemhurtigtgående motor | Cylinderblok, Cylinderforing, Cylinderdæksel / topstykke, Stempel, Stempelring, Stempelpind / stempelbolt, Plejlstang, Plejlstangsleje / krumtapleje, Krumtapaksel, Hovedleje / rammeleje, Knastaksel / kamaksel, Knast, Rulle på knast (rullevejledning), Vippearm, Stødstang, Svinghjul, Krumtaphus, Eksplosionslem / krumtaphusventil, Udstødsventil, Indsugningsventil, Startluftventil, Indikatorventil, Common rail | Motorlære, Termiske maskiner og energianlæg | 123 |
| Motorværn | Motorstyring og frekvensomformerdrev | Motorværn (motorbeskyttelse) | Udløser (termisk / magnetisk) | Elektriske installationer, Elektroteknik og el-beregninger | 106 |
| Asynkronmotor | Pumpeanlæg (eksamen: installation og drift), Motorstyring og frekvensomformerdrev, Elforsyning om bord | Asynkronmotor (induktionsmotor), Kortslutningsmotor (kortslutningsrotor), Dahlandermotor (polomkobling), Energisparemotor (IE-klasse), Fremdrivningsmotor (el), Asynkrongenerator | Rotor, Stator, Vikling (stator-/rotor-/feltvikling), Jernkerne / blikpakke, Klemkasse / klemrække, Køleventilator / fremmedventilator | Elektroteknik og el-beregninger, Elektriske maskiner | 102 |
| Rørvarmeveksler | Dampkraftværk, Kedel- og dampanlæg, Brændstofsystem, Start- og trykluftsystem | Rørvarmeveksler (rørkedel/shell-and-tube), Mellemkøler / efterkøler (kompressor), Prøveudtagskøler, Underkøler, Fødevandsforvarmer, Olieforvarmer / brændselsolieforvarmer, Kondensator (damp/køl) | Kondensatorrør | Termiske maskiner og energianlæg, Elektroteknik og el-beregninger | 90 |
| Strømtransformer | Elforsyning om bord, Elinstallation | Strømtransformer (måletransformer) |  | Elektriske installationer, Elektroteknik og el-beregninger | 90 |
| Pladevarmeveksler | Kølevandssystem, Smøreoliesystem, Fjernvarme, Køleanlæg og varmepumpe | Fjernvarmeveksler, Smøreoliekøler, Centralkøler, Ferskvandskøler / kølevandskøler, Søvandskøler / havvandskøler, Fordamper |  | Termiske maskiner og energianlæg, Centrifugalpumper og hydrodynamik | 86 |
| Luftkøler (ribberør) | Ladeluft og udstødning, Køleanlæg og varmepumpe | Luftkøler, Ladeluftkøler / skylleluftkøler, Generatorkøler (brint/stator), Fordamper | Vandudskiller (ladeluft), Ribberør / finnerør | Motorlære, Termiske maskiner og energianlæg | 85 |
| Kontaktor | Motorstyring og frekvensomformerdrev | Hjælperelæ | Hjælpekontakt (slutte/bryde) | Elektriske installationer, Elektroteknik og el-beregninger | 75 |
| Reguleringsventil | Kedel- og dampanlæg, Dampkraftværk, Fjernvarme | Trevejsventil, Tovejsventil, Trykreguleringsventil / trykholdeventil, Bypassventil / omløbsventil, Recirkulationsventil, Fødevandsventil |  | Automation og procesanalyse, Centrifugalpumper og hydrodynamik | 67 |
| Separator | Brændstofsystem, Smøreoliesystem | Separator (centrifugal), Purifier / clarifier |  | Termiske maskiner og energianlæg, Motorlære | 66 |
| Temperaturføler med følerlomme |  | Modstandstermometer (Pt100), Termoelement, Temperaturføler / temperaturtransmitter |  | Automation og procesanalyse, Elektriske installationer | 65 |
| Turbolader | Ladeluft og udstødning | Power turbine, Radial- og aksialturbine | Kompressorhjul (turbolader), Turbinehjul, Luftfilter / indsugningsfilter | Motorlære, Termiske maskiner og energianlæg | 64 |
| Skruepumpe | Brændstofsystem, Smøreoliesystem | Brændstofpumpe (forsyning), Smøreoliepumpe, Transferpumpe, Booster-/forsyningspumpe |  | Termiske maskiner og energianlæg, Hydraulik og pneumatik | 58 |
| Dampturbine | Dampkraftværk | Aktionsturbine (ligetryks-/impulsturbine), Reaktionsturbine (overtryksturbine), Kondensationsturbine, Modtryksturbine, Udtagsturbine, Højtryks-, mellemtryks- og lavtryksturbine, Kammerturbine / tromleturbine | Dyseventil / dysegruppeventil (turbine), Turbineventil / tilgangsventil, Turbineskovl / løbeskovl, Ledeskovl / statorskovl (turbine), Dampdyse (turbine), Turbinerotor, Turbineleje / trykleje, Labyrinttætning / labyrintpakdåse, Overhastighedsudløser | Termiske maskiner og energianlæg, Automation og procesanalyse | 58 |
| Stempelkompressor | Start- og trykluftsystem, Køleanlæg og varmepumpe | Totrinskompressor, Luftkompressor / startluftkompressor, Kølekompressor |  | Elektroteknik og el-beregninger, Termiske maskiner og energianlæg | 56 |
| Propel (fast) | Fremdrift og styring | Propel (skibsskrue), Fast propel (FP-propel) |  | Motorlære, Elektroteknik og el-beregninger | 56 |
| Aktuator | Kedel- og dampanlæg, Dampkraftværk, Fjernvarme | Aktuator / ventildrev, Motorventil, Ventilmotor / ventilservomotor | Positioner (ventilstillingsregulator), I/P-omformer, Membran (diafragma) | Termiske maskiner og energianlæg, Automation og procesanalyse | 55 |
| Gasturbine | Gasturbineanlæg | Radial- og aksialturbine | Aksialkompressor, Turbineskovl / løbeskovl, Ledeskovl / statorskovl (turbine), Turbinerotor, Turbineleje / trykleje, Gasturbinens forbrændingskammer | Termiske maskiner og energianlæg, Motorlære | 55 |
| Sikkerhedsventil | Kedel- og dampanlæg, Start- og trykluftsystem | Overtryksventil |  | Termiske maskiner og energianlæg, Motorlære | 52 |
| Styremaskine | Hydraulikanlæg og styremaskine, Fremdrift og styring | Drejevinge-styremaskine (rotary vane) | Telemotor | Hydraulik og pneumatik, Centrifugalpumper og hydrodynamik | 39 |
| Trykluftbeholder | Start- og trykluftsystem | Startluftbeholder / trykluftbeholder, Trykbeholder |  | Motorlære, Termiske maskiner og energianlæg | 38 |
| Magnetventil | Køleanlæg og varmepumpe, Start- og trykluftsystem |  |  | Termiske maskiner og energianlæg, Automation og procesanalyse | 38 |
| Kugleventil | Kølevandssystem, Fjernvarme | Kugleventil / kuglehane, Drænventil / aftapningshane |  | Termiske maskiner og energianlæg, Hydraulik og pneumatik | 37 |
| Pressostat | Start- og trykluftsystem, Køleanlæg og varmepumpe | Pressostat (trykafbryder) |  | Termiske maskiner og energianlæg, Automation og procesanalyse | 37 |
| Flertrinspumpe | Kedel- og dampanlæg, Dampkraftværk, Ferskvandsproduktion | Fødevandspumpe, Kondensatpumpe, Spædevandspumpe | Ledeskovle / diffusor, Aksialaflastning / udligningsstempel | Automation og procesanalyse, Termiske maskiner og energianlæg | 36 |
| Vådløberpumpe | Fjernvarme | Cirkulationspumpe |  | Centrifugalpumper og hydrodynamik, Termiske maskiner og energianlæg | 36 |
| Tryktransmitter |  | Tryktransmitter / trykføler |  | Automation og procesanalyse, Termiske maskiner og energianlæg | 36 |
| Dobbeltfilter | Smøreoliesystem, Brændstofsystem | Dobbeltfilter (duplex), Oliefilter / smøreoliefilter, Brændstoffilter, Finfilter / grovfilter / forfilter |  | Termiske maskiner og energianlæg, Motorlære | 35 |
| DC-motor |  | Jævnstrømsmotor (DC-motor), Seriemotor, Shuntmotor, Kompoundmotor, Jævnstrømsgenerator (dynamo) | Rotor, Anker (jævnstrømsmaskine), Kommutator, Kulbørster, Vikling (stator-/rotor-/feltvikling), Vendepoler | Elektroteknik og el-beregninger, Elektriske maskiner | 35 |
| Brændselsventil | Brændstofsystem | Brændselsventil / indsprøjtningsventil, Injektor | Brændstofdyse / forstøverdyse | Termiske maskiner og energianlæg, Motorlære | 34 |
| Reduktionsventil | Kedel- og dampanlæg, Start- og trykluftsystem | Reduktionsventil / trykreduktionsventil, Trykregulator |  | Termiske maskiner og energianlæg, Hydraulik og pneumatik | 34 |
| SCR-katalysator | Røggasrensning, Ladeluft og udstødning | SCR-katalysator (DeNOx) |  | Termiske maskiner og energianlæg, Motorlære | 34 |
| Transformer | Elinstallation, Elforsyning om bord | Distributionstransformer, Bloktransformer / hovedtransformer | Vikling (stator-/rotor-/feltvikling), Jernkerne / blikpakke, Buchholz-relæ (gasrelæ) | Elektroteknik og el-beregninger, Elektriske installationer | 34 |
| Udstødskedel | Ladeluft og udstødning, Kedel- og dampanlæg | Udstødskedel (spildvarmekedel) | Economiser | Termiske maskiner og energianlæg, Motorlære | 33 |
| Automatfilter | Smøreoliesystem, Brændstofsystem | Automatfilter (selvrensende filter), Oliefilter / smøreoliefilter, Brændstoffilter |  | Termiske maskiner og energianlæg, Motorlære | 33 |
| Termostatventil | Kølevandssystem, Smøreoliesystem | Blandeventil, Termostat |  | Centrifugalpumper og hydrodynamik, Termiske maskiner og energianlæg | 32 |
| Vandrørskedel | Kedel- og dampanlæg, Dampkraftværk | Beholderkedel (tromlekedel) | Overbeholder (damptromle), Underbeholder (vandtromle), Overheder, Kedelrør / vandrør / røgrør, Faldrør / stigrør, Brændkammer / fyrrum, Mandehul / håndhul, Samlekasse / manifold, Dampseparator / vandudskiller (kedel) | Termiske maskiner og energianlæg, Motorlære | 32 |
| Røgrørskedel | Kedel- og dampanlæg, Fjernvarme | Røgrørskedel / fyrrørskedel, Hjælpekedel, Kompositkedel, Varmtvandskedel / fjernvarmekedel, Spildeoliekedel / affaldskedel, Kedelbeholder / trykbeholder | Kedelrør / vandrør / røgrør, Brændkammer / fyrrum, Mandehul / håndhul | Termiske maskiner og energianlæg, Motorlære | 30 |
| Glideleje | Fremdrift og styring | Radialleje, Bæreleje | Lejeskål / lejehus / lejebuk | Termiske maskiner og energianlæg, Elektroteknik og el-beregninger | 28 |
| Vingepumpe | Hydraulikanlæg og styremaskine | Vingepumpe / lamelpumpe, Hydraulikpumpe |  | Hydraulik og pneumatik, Centrifugalpumper og hydrodynamik | 27 |
| Vandstandsglas | Kedel- og dampanlæg | Vandstandsglas / niveauglas |  | Termiske maskiner og energianlæg, Motorlære | 25 |
| Måleblænde |  | Måleblænde / differenstryksflowmåler |  | Termiske maskiner og energianlæg, Centrifugalpumper og hydrodynamik | 25 |
| Centrifugalblæser | Ventilation, Kedel- og dampanlæg | Centrifugalblæser / radialblæser, Forbrændingsluftblæser (trykblæser), Sugetræksblæser / røggasblæser, Røggasrecirkulationsblæser, Inertgasblæser |  | Termiske maskiner og energianlæg, Automation og procesanalyse | 24 |
| Skrubber | Røggasrensning | Skrubber / røggasvasker, Afsvovlingsanlæg / absorbertårn | Dråbefanger | Termiske maskiner og energianlæg | 23 |
| Ekspansionsbeholder | Kølevandssystem, Fjernvarme |  |  | Termiske maskiner og energianlæg, Hydraulik og pneumatik | 22 |
| Ferskvandsgenerator | Ferskvandsproduktion |  |  | Termiske maskiner og energianlæg, Motorlære | 19 |
| Indsprøjtningspumpe | Brændstofsystem | Indsprøjtningspumpe / højtrykspumpe | Brændstofstang / reguleringsstang, Tandstang / brændstofstang (fuel rack) | Motorlære, Termiske maskiner og energianlæg | 17 |
| Vibrationsdæmper |  | Vibrationsisolator / svingningsdæmper (fundament) |  | Termiske maskiner og energianlæg, Motorlære | 17 |
| Oliebrænder | Kedel- og dampanlæg | Rotationsbrænder (rotationsforstøver), Dampforstøvningsbrænder | Tændbrænder / tændelektrode, Forstøver, Flammeovervågning / flammeføler | Termiske maskiner og energianlæg, Automation og procesanalyse | 15 |
| Hydraulikmotor | Hydraulikanlæg og styremaskine |  |  | Hydraulik og pneumatik, Centrifugalpumper og hydrodynamik | 15 |
| Reduktionsgear | Fremdrift og styring | Vendegear | Tandhjul | Motorlære, Termiske maskiner og energianlæg | 14 |
| Rulleleje |  |  |  | Elektroteknik og el-beregninger, Termiske maskiner og energianlæg | 13 |
| CP-propel | Fremdrift og styring | Vridbar propel (CP-propel) |  | Motorlære, Termiske maskiner og energianlæg | 13 |
| Lænsevandsseparator | Lænse-, ballast- og brandsystem | Lænsevandsseparator (15 ppm) |  | Termiske maskiner og energianlæg, Elektroteknik og el-beregninger | 12 |
| Ejektor | Ferskvandsproduktion, Lænse-, ballast- og brandsystem | Ejektor / strålepumpe |  | Termiske maskiner og energianlæg, Hydraulik og pneumatik | 10 |
| Kondenspotte | Kedel- og dampanlæg | Kondenspotte (damplås) |  | Termiske maskiner og energianlæg, Hydraulik og pneumatik | 7 |
| Lufttørrer | Start- og trykluftsystem |  |  | Hydraulik og pneumatik, Motorlære | 7 |
| Membranpumpe | Renseanlæg | Doseringspumpe | Membran (diafragma) | Automation og procesanalyse, Centrifugalpumper og hydrodynamik | 6 |
| Ekspansionsventil | Køleanlæg og varmepumpe |  |  | Termiske maskiner og energianlæg, Hydraulik og pneumatik | 4 |

## Modeller, prioritet C

| Model | Anlæg | Andre navne | Dele i listen | Fag | Filer |
|---|---|---|---|---|---|
| Kabel (snit) | Elinstallation | Installationskabel (PVIKJ, NOIKLX m.fl.), Højspændings- / mellemspændingskabel, Skibskabel (halogenfrit), Flerleder- / enlederkabel, Kobber- og aluminiumskabel, Skærmet kabel / signalkabel / motorkabel |  | Elektriske installationer, Elektroteknik og el-beregninger | 173 |
| Stikkontakt | Elinstallation | Stikkontakt og stikprop |  | Elektriske installationer, Elektroteknik og el-beregninger | 135 |
| Lastadskiller | Elinstallation | Lastadskiller / adskiller, Hovedafbryder |  | Elektriske installationer, Elektroteknik og el-beregninger | 81 |
| Trykknap | Motorstyring og frekvensomformerdrev | Nødstop |  | Elektriske installationer, Elektroteknik og el-beregninger | 63 |
| Kran |  |  |  | Elektroteknik og el-beregninger, Motorlære | 57 |
| Regulator (governor) | Elforsyning om bord |  |  | Motorlære, Termiske maskiner og energianlæg | 43 |
| Vindmølle | Elforsyning om bord | Vindmølle / vindturbine | Vindmøllegenerator | Elektroteknik og el-beregninger, Elektriske installationer | 42 |
| Gasmotor (gnisttændt) | Fjernvarme, Elforsyning om bord | Gasmotor | Bankeføler (knock sensor), Tændrør / glødestift | Motorlære, Termiske maskiner og energianlæg | 41 |
| Termometer |  |  |  | Termiske maskiner og energianlæg, Automation og procesanalyse | 40 |
| Blyakkumulator | Elforsyning om bord | Akkumulatorbatteri (nødstrøm/start) |  | Elektroteknik og el-beregninger, Elektriske installationer | 39 |
| Overspændingsafleder | Elinstallation |  |  | Elektriske installationer, Elektroteknik og el-beregninger | 38 |
| Bremse (skivebremse) |  | Bremse |  | Termiske maskiner og energianlæg, Motorlære | 33 |
| Spændingstransformer | Elforsyning om bord, Elinstallation | Spændingstransformer (måletransformer) |  | Elektriske installationer, Elektroteknik og el-beregninger | 33 |
| Trykleje (Michell) | Fremdrift og styring | Trykleje / aksialleje |  | Termiske maskiner og energianlæg, Motorlære | 32 |
| Ror | Fremdrift og styring |  |  | Elektroteknik og el-beregninger, Hydraulik og pneumatik | 32 |
| Skilletransformer | Elinstallation | Skilletransformer / sikkerhedstransformer, Styrespændingstransformer, Ringkerne- / kernetransformer |  | Elektriske installationer, Elektroteknik og el-beregninger | 31 |
| Stempelpumpe |  | Håndpumpe |  | Termiske maskiner og energianlæg, Motorlære | 30 |
| Dual fuel-motor | Elforsyning om bord, Brændstofsystem, Ladeluft og udstødning |  |  | Motorlære, Termiske maskiner og energianlæg | 28 |
| Spjæld | Ventilation, Kedel- og dampanlæg | Spjæld / reguleringsspjæld, Røggasspjæld / skorstensspjæld, Brandspjæld |  | Termiske maskiner og energianlæg, Automation og procesanalyse | 28 |
| Niveauafbryder (svømmer) |  | Niveauafbryder / svømmer |  | Termiske maskiner og energianlæg, Hydraulik og pneumatik | 24 |
| Lamelseparator | Renseanlæg | Lamelseparator / afbøjningsseparator, Vandseparator / vandudskiller |  | Termiske maskiner og energianlæg, Miljøteknik og renseanlæg | 23 |
| Ankerspil |  | Ankerspil / fortøjningsspil |  | Elektroteknik og el-beregninger, Hydraulik og pneumatik | 23 |
| Ottomotor |  | Ottomotor (benzinmotor) | Bankeføler (knock sensor), Tændrør / glødestift | Motorlære, Termiske maskiner og energianlæg | 22 |
| Udluftningsventil |  |  |  | Termiske maskiner og energianlæg, Motorlære | 21 |
| Remtræk |  | Remtræk / kilerem / tandrem |  | Motorlære, Termiske maskiner og energianlæg | 20 |
| Niveautransmitter |  | Niveaumåler / niveautransmitter |  | Termiske maskiner og energianlæg, Automation og procesanalyse | 20 |
| Hydrofor | Ferskvandsproduktion | Hydrofor (trykvandsanlæg) |  | Termiske maskiner og energianlæg, Centrifugalpumper og hydrodynamik | 19 |
| Kompensator | Kedel- og dampanlæg, Fjernvarme, Ladeluft og udstødning | Kompensator / ekspansionsbælg |  | Termiske maskiner og energianlæg, Motorlære | 19 |
| Bovpropel | Fremdrift og styring | Bovpropel / thruster |  | Motorlære, Elektroteknik og el-beregninger | 19 |
| Skydeventil | Renseanlæg, Lænse-, ballast- og brandsystem | Skydeventil / skydespjæld |  | Termiske maskiner og energianlæg, Hydraulik og pneumatik | 17 |
| Kraftværkskedel | Dampkraftværk | Kraftværkskedel / tårnkedel, Tvangsgennemløbskedel (Benson) | Economiser, Overheder, Mellemoverheder / genoverheder, Dampkøler / indsprøjtningskøler, Membranvæg, Samlekasse / manifold, Kulstøvsbrænder | Termiske maskiner og energianlæg, Automation og procesanalyse | 17 |
| Autotransformer |  | Autotransformer / variotransformer, Starttransformer |  | Elektroteknik og el-beregninger, Elektriske maskiner | 17 |
| Endestopkontakt |  | Endestopkontakt / grænsekontakt |  | Hydraulik og pneumatik, Automation og procesanalyse | 17 |
| Varmtvandsbeholder | Fjernvarme | Varmtvandsbeholder / varmtvandsveksler |  | Centrifugalpumper og hydrodynamik, Motorlære | 15 |
| Dampmaskine |  | Dampmaskine (stempeldampmaskine) |  | Termiske maskiner og energianlæg, Motorlære | 15 |
| Lamelkobling | Fremdrift og styring | Friktionskobling / lamelkobling |  | Motorlære, Termiske maskiner og energianlæg | 15 |
| Startmodstand |  | Igangsætter / startmodstand |  | Elektroteknik og el-beregninger, Elektriske maskiner | 15 |
| Vakuumventil |  | Vakuumventil / atmosfæreventil |  | Termiske maskiner og energianlæg, Motorlære | 14 |
| Forbrændingsanlæg | Røggasrensning | Forbrændingsanlæg (incinerator) | Forbrændingsrist | Motorlære, Energi, miljø og miljøledelse | 14 |
| PM-motor | Motorstyring og frekvensomformerdrev | Permanentmagnetmotor (PM-motor), Permanentmagnetgenerator |  | Elektriske maskiner, Elektroteknik og el-beregninger | 14 |
| Servomotor |  |  |  | Termiske maskiner og energianlæg, Elektroteknik og el-beregninger | 14 |
| Svejsetransformer |  |  |  | Elektroteknik og el-beregninger, Elektriske maskiner | 14 |
| Cyklon | Røggasrensning | Cyklon (støvudskiller) |  | Termiske maskiner og energianlæg, Elektroteknik og el-beregninger | 13 |
| Startmotor |  |  |  | Motorlære, Termiske maskiner og energianlæg | 12 |
| Turbokompressor | Køleanlæg og varmepumpe | Centrifugal- / turbokompressor, Gaskompressor |  | Motorlære, Termiske maskiner og energianlæg | 12 |
| Luftforvarmer (roterende) | Kedel- og dampanlæg, Dampkraftværk | Luftforvarmer |  | Termiske maskiner og energianlæg, Automation og procesanalyse | 12 |
| Gasbrænder | Kedel- og dampanlæg, Fjernvarme | Lav-NOx-brænder | Tændbrænder / tændelektrode, Flammeovervågning / flammeføler | Termiske maskiner og energianlæg, Elektroteknik og el-beregninger | 12 |
| Stævnrør | Fremdrift og styring | Stævnrør / stævnrørsleje |  | Motorlære, Termiske maskiner og energianlæg | 12 |
| Kædetræk |  | Kæde / kædetræk |  | Motorlære, Termiske maskiner og energianlæg | 12 |
| Elektrofilter | Røggasrensning |  |  | Termiske maskiner og energianlæg, Motorlære | 12 |
| RO-anlæg | Ferskvandsproduktion | Omvendt osmose (RO-anlæg) |  | Termiske maskiner og energianlæg, Energi, miljø og miljøledelse | 12 |
| Vakuumpumpe (vandring) | Dampkraftværk | Vakuumpumpe |  | Termiske maskiner og energianlæg, Vedligeholdsteknik | 11 |
| Bundblæsningsventil | Kedel- og dampanlæg | Skumblæsningsventil |  | Termiske maskiner og energianlæg, Motorlære | 11 |
| Ionbytter | Kedel- og dampanlæg | Ionbytter (blødgøring/afsaltning) |  | Termiske maskiner og energianlæg | 11 |
| Stepmotor |  | Stepmotor (skridtmotor) |  | Automation og procesanalyse, Elektriske maskiner | 11 |
| Venturirør |  |  |  | Termiske maskiner og energianlæg, Motorlære | 11 |
| Nåleventil |  | Doseringsventil |  | Termiske maskiner og energianlæg, Motorlære | 10 |
| Krydsvarmeveksler | Ventilation | Genvindingsvarmeveksler (rekuperator) |  | Termiske maskiner og energianlæg, Automation og procesanalyse | 10 |
| Køletårn | Dampkraftværk |  |  | Termiske maskiner og energianlæg, Automation og procesanalyse | 10 |
| Patronfilter |  | Patronfilter / posefilter |  | Termiske maskiner og energianlæg, Energi, miljø og miljøledelse | 10 |
| Azimutpropel | Fremdrift og styring | Azimut- / rorpropel (pod) |  | Elektroteknik og el-beregninger, Termiske maskiner og energianlæg | 10 |
| Proportionalventil | Hydraulikanlæg og styremaskine |  |  | Hydraulik og pneumatik, Centrifugalpumper og hydrodynamik | 9 |
| Snekkegear |  | Snekke / snekkehjul |  | Automation og procesanalyse, Elektroteknik og el-beregninger | 9 |
| Elkedel | Fjernvarme |  |  | Termiske maskiner og energianlæg | 8 |
| Sandfilter | Ferskvandsproduktion, Renseanlæg |  |  | Termiske maskiner og energianlæg, Energi, miljø og miljøledelse | 8 |
| Slæberingsmotor |  | Slæberingsmotor (kontaktringsmotor) | Kulbørster, Slæberinge | Elektroteknik og el-beregninger, Elektriske maskiner | 8 |
| Reluktansmotor |  |  |  | Elektriske maskiner, Elektroteknik og el-beregninger | 8 |
| Gearmotor |  | Bremsemotor / gearmotor |  | Elektriske maskiner, Elektriske installationer | 8 |
| Pitotrør |  |  |  | Matematik, fysik og metrologi, Centrifugalpumper og hydrodynamik | 8 |
| Servoventil | Hydraulikanlæg og styremaskine |  |  | Termiske maskiner og energianlæg, Hydraulik og pneumatik | 7 |
| Elastisk kobling | Fremdrift og styring | Elastisk / fleksibel kobling |  | Termiske maskiner og energianlæg, Hydraulik og pneumatik | 7 |
| Tachogenerator |  |  |  | Elektroteknik og el-beregninger, Elektriske maskiner | 7 |
| Svømmerventil |  |  |  | Termiske maskiner og energianlæg, Hydraulik og pneumatik | 6 |
| Sodblæser | Kedel- og dampanlæg |  |  | Termiske maskiner og energianlæg, Hydraulik og pneumatik | 6 |
| Kulmølle | Dampkraftværk |  |  | Termiske maskiner og energianlæg, Elektroteknik og el-beregninger | 6 |
| Solfanger | Fjernvarme | Solfanger (solvarme) |  | Termiske maskiner og energianlæg, Motorlære | 6 |
| Præisoleret fjernvarmerør | Fjernvarme | Fjernvarmerør |  | Termiske maskiner og energianlæg, Elektriske installationer | 6 |
| Membranventil | Renseanlæg |  | Membran (diafragma) | Automation og procesanalyse, Elektroteknik og el-beregninger | 5 |
| Slangebrudsventil | Hydraulikanlæg og styremaskine | Slangebrudsventil / rørbrudsventil |  | Hydraulik og pneumatik, Centrifugalpumper og hydrodynamik | 5 |
| Akselkobling |  | Akselkobling (stiv/flange) |  | Termiske maskiner og energianlæg, Motorlære | 5 |
| Planetgear |  |  | Tandhjul | Hydraulik og pneumatik, Termiske maskiner og energianlæg | 5 |
| Båndfilter | Renseanlæg | Båndfilter / vakuumbåndfilter |  | Termiske maskiner og energianlæg, Miljøteknik og renseanlæg | 5 |
| Universalmotor |  | Universalmotor / kommutatormotor |  | Elektriske maskiner, Elektroteknik og el-beregninger | 5 |
| Lineærmotor |  |  |  | Elektriske maskiner, Automation og procesanalyse | 5 |
| Litium-ion-celle |  | Litium-ion-batteri |  | Elektroteknik og el-beregninger | 5 |
| Stirlingmotor |  |  |  | Elektroteknik og el-beregninger, Termiske maskiner og energianlæg | 4 |
| Aksial- og halvaksialpumpe |  | Aksialpumpe / propelpumpe, Halvaksial pumpe (mixed flow) |  | Centrifugalpumper og hydrodynamik, Termiske maskiner og energianlæg | 4 |
| Monopumpe | Renseanlæg | Monopumpe (excentersnekkepumpe) |  | Centrifugalpumper og hydrodynamik, Automation og procesanalyse | 4 |
| Lamelkompressor |  | Rotationskompressor / lamelkompressor |  | Elektroteknik og el-beregninger, Vedligeholdsteknik | 4 |
| Afgasser | Dampkraftværk, Kedel- og dampanlæg |  |  | Termiske maskiner og energianlæg, Elektroteknik og el-beregninger | 4 |
| Kardanaksel |  | Kardanaksel / kardanled |  | Hydraulik og pneumatik, Miljøteknik og renseanlæg | 4 |
| Kondensatormotor |  | Kondensatormotor (enfaset motor) |  | Elektriske maskiner, Elektroteknik og el-beregninger | 4 |
| NiCd-celle |  | NiCd- og NiMH-batteri |  | Elektroteknik og el-beregninger, Elektriske maskiner | 4 |
| Ultralydsflowmåler |  |  |  | Automation og procesanalyse, Elektroteknik og el-beregninger | 4 |
| Turbinemåler |  | Turbinemåler / vingehjulsmåler |  | Automation og procesanalyse, Elektroteknik og el-beregninger | 4 |
| Ovalhjulsmåler |  | Fortrængningsmåler (ovalhjul/ringstempel) |  | Hydraulik og pneumatik, Automation og procesanalyse | 4 |
| Radialstempelpumpe | Hydraulikanlæg og styremaskine |  |  | Hydraulik og pneumatik, Elektroteknik og el-beregninger | 3 |
| Patronventil | Hydraulikanlæg og styremaskine | Patronventil (cartridge) |  | Hydraulik og pneumatik, Elektroteknik og el-beregninger | 3 |
| Aksialventilator | Ventilation |  |  | Termiske maskiner og energianlæg, Automation og procesanalyse | 3 |
| Vandturbine |  | Vandturbine (Francis, Pelton, Kaplan) |  | Termiske maskiner og energianlæg, Vedligeholdsteknik | 3 |
| UV-anlæg | Renseanlæg, Ferskvandsproduktion |  |  | Energi, miljø og miljøledelse, Elektroteknik og el-beregninger | 3 |
| Skyggepolmotor |  | Skyggepolmotor / spaltepolmotor |  | Elektriske maskiner, Elektroteknik og el-beregninger | 3 |
| Vortex-flowmåler |  |  |  | Automation og procesanalyse, Elektroteknik og el-beregninger | 3 |
| Coriolis-flowmåler |  | Coriolis-masseflowmåler |  | Automation og procesanalyse, Elektroteknik og el-beregninger | 3 |
| Rotameter |  | Rotameter (svævelegememåler) |  | Automation og procesanalyse, Elektroteknik og el-beregninger | 3 |
| Hysteresemotor |  |  |  | Elektriske maskiner | 2 |
| Lobe- og ovalhjulspumpe |  | Ovalhjulspumpe / lobepumpe |  | Automation og procesanalyse | 1 |
| Membrankompressor |  |  |  | Elektroteknik og el-beregninger | 1 |
| Væskekobling |  | Hydraulisk kobling / væskekobling |  | Automation og procesanalyse | 1 |
| Hvirvelstrømsbremse |  | Hvirvelstrømskobling / -bremse |  | Elektriske maskiner | 1 |

## Anlæg

| Anlæg | Modeller i anlægget | Navne fra listen | Simple dele, der tegnes i anlægget |
|---|---|---|---|
| Pumpeanlæg (eksamen: installation og drift) | Asynkronmotor, Centrifugalpumpe, Kontraventil, Kugleleje, Magnetisk-induktiv flowmåler, Manometer, Smudsfanger (Y-si), Spjældventil, Sædeventil |  |  |
| Kølevandssystem | Centrifugalpumpe, Ekspansionsbeholder, Firetakts trunkmotor, Kontraventil, Kugleventil, Manometer, Pladevarmeveksler, Smudsfanger (Y-si), Spjældventil, Sædeventil, Termostatventil, Totakts krydshovedmotor |  |  |
| Smøreoliesystem | Automatfilter, Dobbeltfilter, Firetakts trunkmotor, Pladevarmeveksler, Separator, Skruepumpe, Tandhjulspumpe, Termostatventil, Totakts krydshovedmotor |  | Smøreolietank / sumptank, Dræntank |
| Brændstofsystem | Automatfilter, Brændselsventil, Dobbeltfilter, Dual fuel-motor, Firetakts trunkmotor, Indsprøjtningspumpe, Rørvarmeveksler, Separator, Skruepumpe, Sædeventil, Tandhjulspumpe, Totakts krydshovedmotor |  | Brændstoftank / lagertank, Settlingtank, Servicetank / dagtank, Spildolie- / sludgetank |
| Start- og trykluftsystem | Firetakts trunkmotor, Lufttørrer, Magnetventil, Pneumatisk cylinder, Pressostat, Reduktionsventil, Rørvarmeveksler, Sikkerhedsventil, Skruekompressor, Stempelkompressor, Totakts krydshovedmotor, Trykluftbeholder |  | Manøvreventil |
| Ladeluft og udstødning | Dual fuel-motor, Firetakts trunkmotor, Kompensator, Luftkøler (ribberør), SCR-katalysator, Totakts krydshovedmotor, Turbolader, Udstødskedel |  | Udstødsrør, Udstødsgasrecirkulation (EGR), Lyddæmper (udstødning) |
| Kedel- og dampanlæg | Afgasser, Aktuator, Bundblæsningsventil, Centrifugalblæser, Centrifugalpumpe, Flertrinspumpe, Gasbrænder, Ionbytter, Kompensator, Kondenspotte, Kontraventil, Luftforvarmer (roterende), Manometer, Oliebrænder, Reduktionsventil, Reguleringsventil, Røgrørskedel, Rørvarmeveksler, Sikkerhedsventil, Smudsfanger (Y-si), Sodblæser, Spjæld, Sædeventil, Udstødskedel, Vandrørskedel, Vandstandsglas |  | Prøvehane / saltmålehane, Skorsten, Røggaskanal, Fødevandstank / fødevandsbeholder, Kondensatbeholder, Observationstank, Damprør / hoveddamprør |
| Dampkraftværk | Afgasser, Aktuator, Dampturbine, Flertrinspumpe, Kraftværkskedel, Kulmølle, Køletårn, Luftforvarmer (roterende), Reguleringsventil, Rørvarmeveksler, Vakuumpumpe (vandring), Vandrørskedel |  | Kulsilo / silo |
| Gasturbineanlæg | Gasturbine |  |  |
| Køleanlæg og varmepumpe | Ekspansionsventil, Luftkøler (ribberør), Magnetventil, Pladevarmeveksler, Pressostat, Skruekompressor, Stempelkompressor, Turbokompressor | Varmepumpe, Køleanlæg / kølemaskine, Absorptionskøleanlæg | Receiver (kølemiddelbeholder), Tørrefilter (køl) |
| Hydraulikanlæg og styremaskine | Aksialstempelpumpe, Hydraulikcylinder, Hydraulikfilter, Hydraulikmotor, Hydraulisk akkumulator, Manometer, Patronventil, Proportionalventil, Radialstempelpumpe, Retningsventil, Servoventil, Slangebrudsventil, Strømventil, Styremaskine, Tandhjulspumpe, Trykbegrænsningsventil, Vingepumpe | Hydraulikaggregat | Hydrauliktank (reservoir), Hydraulikslange, Hydraulik-/olietank |
| Ferskvandsproduktion | Ejektor, Ferskvandsgenerator, Flertrinspumpe, Hydrofor, RO-anlæg, Sandfilter, UV-anlæg |  | Ferskvandstank |
| Lænse-, ballast- og brandsystem | Centrifugalpumpe, Ejektor, Kontraventil, Lænsevandsseparator, Skydeventil, Smudsfanger (Y-si), Spjældventil | Ballastvandsbehandlingsanlæg | Sugekurv / fodventil, Ballasttank, Bundtank (dobbeltbund) |
| Fjernvarme | Aktuator, Centrifugalpumpe, Ekspansionsbeholder, Elkedel, Gasbrænder, Gasmotor (gnisttændt), Kompensator, Kugleventil, Pladevarmeveksler, Præisoleret fjernvarmerør, Reguleringsventil, Røgrørskedel, Solfanger, Varmtvandsbeholder, Vådløberpumpe |  | Akkumuleringstank (varmelager), Buffertank / opsamlingstank |
| Renseanlæg | Båndfilter, Dekanter, Dykpumpe, Kapselblæser, Lamelseparator, Membranpumpe, Membranventil, Monopumpe, Sandfilter, Skydeventil, UV-anlæg | Biogasanlæg, Renseanlæg / spildevandsanlæg | Rist / ristegods, Sandfang, Forklaringstank / efterklaringstank, Beluftningstank, Sedimentations- / bundfældningstank, Rådnetank (biogasreaktor), Flokkulerings- / fældningstank, Neutralisationstank, Reaktionstank / oxidationstank, Kemikalietank / doseringstank |
| Røggasrensning | Cyklon, Elektrofilter, Forbrændingsanlæg, SCR-katalysator, Skrubber |  | Røggasrecirkulation |
| Elforsyning om bord | Asynkronmotor, Blyakkumulator, Dual fuel-motor, Effektafbryder (ACB), Firetakts trunkmotor, Gasmotor (gnisttændt), Maksimalafbryder (MCCB), Regulator (governor), Spændingstransformer, Strømtransformer, Synkrongenerator, Transformer, Vindmølle | Dieselgenerator (hjælpegenerator), Nødgenerator, Hovedtavle (hovedfordelingstavle), Nødtavle, Nødstrømsanlæg / UPS | Samleskinne, Landstrømsforbindelse |
| Elinstallation | Automatsikring (MCB), Fejlstrømsafbryder (RCD), Kabel (snit), Lastadskiller, Maksimalafbryder (MCCB), Overspændingsafleder, Skilletransformer, Smeltesikring, Spændingstransformer, Stikkontakt, Strømtransformer, Transformer | Eltavle / fordelingstavle / gruppetavle, Fasekompenseringsanlæg (kondensatorbatteri) | Samleskinne, Kabelbakke / kabelstige, Installationsrør / beskyttelsesrør, Samledåse / klemme / kabelsko, Jordelektrode / jordspyd, Potentialudligningsskinne / hovedjordklemme, Beskyttelsesleder (PE) / jordleder |
| Motorstyring og frekvensomformerdrev | Asynkronmotor, Kontaktor, Motorværn, PM-motor, Trykknap | Stjerne-trekantstarter, Direkte start / motorstarter, Styretavle / kontroltavle |  |
| Fremdrift og styring | Azimutpropel, Bovpropel, CP-propel, Elastisk kobling, Glideleje, Lamelkobling, Propel (fast), Reduktionsgear, Ror, Styremaskine, Stævnrør, Totakts krydshovedmotor, Trykleje (Michell) |  | Propelaksel / mellemaksel |
| Ventilation | Aksialventilator, Centrifugalblæser, Krydsvarmeveksler, Spjæld | Ventilationsanlæg / maskinrumsventilation |  |

## Byggeklodser (tegnes med hjælperne i dele.ts)

Kile og kilenot / splines, Pakning (flangepakning), O-ring, Læbetætning / simmerring, Bolt / skrue (skruesamling), Møtrik, Skive / låseskive, Nitte / nittesamling, Svejsesamling / svejsesøm, Fjeder, Bøsning, Flange, Stift / split / låsering, Stålrør / kobberrør / plastrør, Rørbøjning / T-stykke / reduktion, Slange, Rørophæng / rørbærer, Overløbsrør / udluftningsrør, DIN-skinne, Pejling / pejlerør

## Ikke 3D

| Navn | Bedre som |
|---|---|
| Forbrændingsmotor (stempelmotor) generelt | begreb |
| Fortrængningspumpe | begreb (overbegreb for stempel-, tandhjuls-, skrue- og vingepumper) |
| Reservepumpe / standby-pumpe | rolle i et anlæg (samme pumpe, der står klar) |
| Kedelarmatur | overbegreb for kedlens ventiler og vandstandsglas |
| Elektrolyseanlæg (elektrolysør) | 2D-princip (celle, membran, gasser) |
| Drivaksel / udgangsaksel | begreb (den aksel, der trækker noget) |
| Bjælke / drager | styrkelære: 2D-figur med kræfter og spændinger |
| Søjle / stang (trykstang, trækstang) | styrkelære: 2D-figur med kræfter og spændinger |
| Plade / bundplade | styrkelære: 2D-figur med kræfter og spændinger |
| Lyddæmper / lydabsorbent | begreb (materiale og princip) |
| Støjskærm / lydkapsling | begreb (materiale og princip) |
| Lasttank / LNG-tank | skibets lastrum, ikke en maskinkomponent |
| Kofferdam / tankrum | skibets indretning, ikke en maskinkomponent |
| Overstrømsrelæ | 2D: funktion og udløsekurve |
| Retureffektrelæ | 2D: funktion og indstilling |
| Magnetiseringstabsrelæ | 2D: funktion og indstilling |
| Differentialrelæ | 2D: funktion og indstilling |
| Spændings- og frekvensrelæ | 2D: funktion og indstilling |
| Isolationsovervågning / jordfejlsindikering | 2D: funktion i IT-net |
| Lastfordelingsrelæ / effektstyring | 2D: funktion (power management) |
| Tidsrelæ | 2D: funktion og tidsdiagram |
| Reed-relæ | 2D: princip |
| Halvlederrelæ (SSR) | 2D: kredsløb |
| Softstarter | 2D: kredsløb og startkurve |
| Omskifter / vælger | 2D: diagramsymbol |
| Afbryder til lys / installationsafbryder | 2D: diagramsymbol og kobling |
| Synkroniseringsudstyr | 2D: funktion (synkronisering af generatorer) |
| Lampe / belysningsarmatur | 2D: belysning og diagramsymbol |
| Varmelegeme / varmekabel | 2D: princip |
| Diode | 2D: kredsløb og kurver |
| Zenerdiode | 2D: kredsløb og kurver |
| Lysdiode (LED) | 2D: kredsløb og kurver |
| Fotodiode / fototransistor | 2D: kredsløb og kurver |
| Thyristor | 2D: kredsløb og kurver |
| Triac / diac | 2D: kredsløb og kurver |
| Transistor (bipolar) | 2D: kredsløb og kurver |
| MOSFET | 2D: kredsløb og kurver |
| IGBT | 2D: kredsløb og kurver |
| Optokobler | 2D: kredsløb og kurver |
| Operationsforstærker | 2D: kredsløb og kurver |
| Ensretter | 2D: kredsløb og kurver (del af frekvensomformeren) |
| Vekselretter / inverter | 2D: kredsløb og kurver (del af frekvensomformeren) |
| Frekvensomformer | 2D: kredsløb og kurver (i anlægget MS) |
| Boost-konverter | 2D: kredsløb og kurver |
| Buck-konverter | 2D: kredsløb og kurver |
| PFC (effektfaktorkorrektion) | 2D: kredsløb og kurver |
| DC/DC-omformer / chopper | 2D: kredsløb og kurver |
| Mellemkreds (DC-link) | 2D: kredsløb og kurver (del af frekvensomformeren) |
| Sinusfilter / du/dt-filter | 2D: kredsløb og kurver |
| Harmonisk filter / aktivt filter | 2D: kredsløb og kurver |
| Modstand (resistor) | 2D: kredsløb og kurver |
| Termistor (NTC/PTC) | 2D: kredsløb og kurver |
| Spole / drosselspole (induktans) | 2D: kredsløb og kurver |
| Kondensator (el, kapacitet) | 2D: kredsløb og kurver |
| Solcelle / solpanel | 2D: princip og kurver |
| Brændselscelle | 2D: princip |
| Svejsegenerator / svejseomformer | 2D: princip |
| Ledningsevnemåler (salinometer) | 2D: måleprincip |
| pH-måler | 2D: måleprincip |
| Iltmåler / lambdasonde | 2D: måleprincip |
| Røggasanalysator (CO, CO2, NOx, SO2) | 2D: måleprincip |
| Opacitets- / røgtæthedsmåler | 2D: måleprincip |
| Viskosimeter | 2D: måleprincip |
| Densitetsmåler | 2D: måleprincip |
| Olietågedetektor | 2D: måleprincip |
| Dugpunktsmåler / fugtmåler | 2D: måleprincip |
| Turbiditets- / klarhedsmåler | 2D: måleprincip |
| Gasdetektor / brandalarm | 2D: måleprincip |
| Multimeter | 2D: måleinstrument og målemetode |
| Voltmeter og amperemeter | 2D: måleinstrument og målemetode |
| Wattmeter / energimåler (kWh-måler) | 2D: måleinstrument og målemetode |
| Isolationsmåler (megger) | 2D: måleinstrument og målemetode |
| Oscilloskop | 2D: måleinstrument og målemetode |
| Frekvensmåler / cos φ-måler | 2D: måleinstrument og målemetode |
| Jordmodstandsmåler / sløjfeimpedansmåler | 2D: måleinstrument og målemetode |
| Tachometer / omdrejningstæller | 2D: måleprincip |
| Encoder / resolver | 2D: måleprincip |
| Accelerometer / vibrationsføler | 2D: måleprincip |
| Nærhedsføler (induktiv/kapacitiv) | 2D: måleprincip |
| Positions- og vinkelgiver | 2D: måleprincip |
| Hall-sensor | 2D: måleprincip |
| Strain gauge (trådstrækningsmåler) | 2D: måleprincip |
| Vejecelle | 2D: måleprincip |
| Fotocelle / lysføler | 2D: måleprincip |
| Termografikamera | 2D: målemetode (vedligehold) |
| Ultralydsudstyr (lækage/tykkelse) | 2D: målemetode (vedligehold) |
| Endoskop / boroskop | 2D: målemetode (vedligehold) |
| PLC (programmerbar styring) | 2D: styring og program |
| PID-regulator (P, PI, PID) | 2D: regulering og kurver |
| On/off-regulator (2-punkt) | 2D: regulering og kurver |
| Temperaturregulator | 2D: regulering og kurver |
| Niveau- / vandstandsregulator | 2D: regulering og kurver |
| Flow- og mængderegulator | 2D: regulering og kurver |
| Spændingsregulator (AVR) | 2D: regulering og kurver |
| Frekvens- / effektregulator (generator) | 2D: regulering og kurver |
| Operatørpanel / HMI | 2D: styring |
| SCADA / styresystem | 2D: styring |
| Elektronisk motorstyring (ECU) | 2D: styring |
| Lugedæksel / hydrauliske luger | skibets indretning, ikke en maskinkomponent |
| Stabilisator / slingrekøl | skibets indretning, ikke en maskinkomponent |
| Livbåd / davit | redningsudstyr, ikke en maskinkomponent |

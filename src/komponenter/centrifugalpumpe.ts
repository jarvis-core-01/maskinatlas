// Centrifugalpumpe med aksialt indløb, spiralhus og lejebuk (end-suction, EN 733), tegnet efter Grundfos' dokumenter
// for NK 125-400: de ydre mål fra databladet, alle dele og deres rækkefølge fra snittegningen i NK-databogen (model A)
// og akseltætningen efter EagleBurgmanns datablad for en gummibælgtætning efter EN 12756 til samme akseldiameter
// (se kilde nedenfor). På trykstudsen sidder en drøvleventil, tegnet efter KSB's type series booklet for BOA-H.
// Alle mål er i mm og skaleres med mm(); det, dokumenterne ikke viser, er antaget og står i kilde.antaget.
// Modellen bygges med akslen langs lokal z (sugeflangen mod +z); hele pumpen drejes, så akslen ligger langs verdens x.
// Den øverste kvart mod beskueren er skåret væk (lokal x < 0 og y > 0), ligesom på en snittegning, så alle indre dele
// kan ses. De runde dele får massive snitflader. Som på en snittegning er akslen, kiler, spændskive, møtrik,
// lejekuglerne, manometrene og strømbåndene ikke skåret.
import type * as THREE from 'three';
import type { Komponent, Model } from './typer';
import { BOA_H_ANTAGET, BOA_H_BOOKLET, BOA_H_DELE, boaHLabels, bygBoaH } from './saedeventil';
import { cylZ, drej, fjeder, type Kile, kugleleje, manometer, materialer, oring, sekskant, strømbånd, TRYKFARVER } from './dele';

const mm = (x: number) => x / 438; // 1 enhed = pumpehjulets diameter Ø438 (største hjul i kurvebladet)

// Fra databladet (NK 125-400, s. 19 og kurvebladene)
const R_HJUL = mm(438 / 2);
const R_SUG = mm(150 / 2); // DN_s 150
const R_TRYK = mm(125 / 2); // DN_t 125
const A_SUG = mm(140); // a: sugeflangens plan → udløbets centerlinje
const H2 = mm(400); // h_2: akslens centerlinje → trykflangens plan
const H1 = mm(315); // h_1: akslens centerlinje → fodens underside
const F = mm(530); // f: udløbets centerlinje → akselende
const L_ENDE = mm(110); // l: frit akselende
const R_AKSEL = mm(42 / 2); // d_5
const KILE_B = mm(12); // n: kilens bredde
const KILE_TOP = mm(45 - 42 / 2); // t: fra akslens underside til kilens top
const FOD_X = mm(400 / 2); // n_2: boltafstand på tværs
const FOD_B = mm(100); // b: fodens bredde
const FOD_L = mm(200); // m_1: fodens længde langs akslen
const FOD_C = mm(38); // c: fodens tykkelse
const BAGFOD_Z = mm(370); // w: udløbets centerlinje → bagerste fod
const BAGFOD_B = mm(110); // n_3
const R_TÆT = mm(48 / 2); // akseltætningens diameter (tabellen over varianter, s. 17: d_5 42, tætning 48)
// Flangernes ydre diameter efter EN 1092-2 (NK-databogen: støbejernsflanger efter EN 1092-2, PN 10 eller PN 16 –
// samme ydre diameter i disse størrelser)
const R_FL_SUG = mm(285 / 2);
const R_FL_TRYK = mm(250 / 2);

// Akseltætningen: EagleBurgmann eMG12 til akseldiameter d_1 = 48 (databladets måltabel, s. 6; sædet G6, s. 3)
const T_L1 = mm(36); // l_1: bælgens ende → tætningsfladerne
const T_L1K = mm(45); // l_1k: hele tætningen med sæde
const T_R3 = mm(56.8 / 2); // d_3: glideringens yderdiameter
const T_RA = mm(70.5 / 2); // d_a: største yderdiameter (fjederen)
const T_RB = mm(53 / 2); // d_b: bælgens hale
const T_RST = mm(74 / 2); // d_ST: mindste boring i tætningskammeret
const T_R6 = mm(59 / 2); // d_6: boringen til sædet
const T_R7 = mm(66 / 2); // d_7: boringen til sædets O-ring
const T_L10 = mm(10); // l_10: sædets indbygningslængde

// Drøvleventilen på trykstudsen er en KSB BOA-H i vinkelform (DN 125), tegnet i saedeventil.ts. Dens flange passer
// til pumpens trykflange (EN 1092-2, PN 16), og dens midte ligger l_2 = 200 mm over trykflangen.
const V_L2 = mm(200);

// Antaget (ikke i dokumenterne). Placeringen af delene langs akslen er skaleret efter NK-databogens snittegning.
const VAEG = 0.04;
const B = 0.16; // halv bredde af spiralhuset
const FL_T = mm(22); // flangetykkelse
const RØR_V = mm(10); // rørvæg
const R0 = 0.56; // spiralhusets inderside ved tungen
const K = 0.2; // så meget spiralen vokser hele vejen rundt
const Y_RØR = 0.8; // hvor den runde trykstuds begynder
const HJUL_FOR = 0.13; // pumpehjulets forside (forskiven)
const HJUL_BAG = -0.13; // pumpehjulets bagside (bagskiven)
const R_HUL_BAG = 0.5; // spiralhusets bagåbning, som pumpehjulet trækkes ud gennem
const R_HUL_FOR = 0.53; // forvæggens drejede del om pumpehjulet går hertil; udenfor er væggen flad
// Pumpehjulets profil (meridiansnittet), skaleret efter snittegningen. Udløbet ligger midt i spiralhuset (z = 0).
const B2 = 0.058; // udløbets bredde mellem skiverne
const T_SKIVE = 0.015; // skivernes tykkelse
const R_ØJE = R_SUG + 0.01; // øjet: indersiden af den forreste hals
const R_NAV = 0.075; // navets forende, som stikker frem i øjet
const R_BORING = mm(19); // navets boring (akslen under pumpehjulet)
const SPALTE = 0.018; // fra skiverne til husets vægge
const R_HALS_BAG = 0.19; // den bageste hals' inderside; slidringen sidder uden om den
// Forskiven bøjer fra aksial ved øjet til radial: en kvart ellipse med centrum i (FOR_R, HJUL_FOR)
const FOR_R = 0.33;
const FOR_A = FOR_R - R_ØJE;
const FOR_B = HJUL_FOR - B2 / 2;
// Navet går over i bagskiven: en kvart ellipse fra navets forende ud til BAG_R og derfra en svag kegle ud til kanten
const BAG_R = 0.25;
const BAG_Z0 = 0.025;
const BAG_Z1 = -0.035;
const zFor = (r: number) => (r >= FOR_R ? B2 / 2 : HJUL_FOR - FOR_B * Math.sqrt(1 - ((FOR_R - r) / FOR_A) ** 2));
const zBag = (r: number) =>
  r >= BAG_R
    ? BAG_Z1 + ((-B2 / 2 - BAG_Z1) * (r - BAG_R)) / (R_HJUL - BAG_R)
    : BAG_Z0 - (BAG_Z0 - BAG_Z1) * Math.sqrt(1 - ((BAG_R - r) / (BAG_R - R_NAV)) ** 2);
/** Kvart ellipse i profilet fra vinklen fra (0 = punktet (cr − a, cz), hvor kurven er aksial) til (cr, cz − b), hvor den er radial. */
const kvartEllipse = (cr: number, cz: number, a: number, b: number, fra = 0, n = 12): [number, number][] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const f = fra + ((Math.PI / 2 - fra) * i) / n;
    return [cr - a * Math.cos(f), cz - b * Math.sin(f)] as [number, number];
  });
const Z_HALE = HJUL_BAG - mm(18); // afstandsringens længde → hvor tætningens bælg begynder
const Z_FLADE = Z_HALE - T_L1; // tætningsfladerne
const Z_HUS_SLUT = Z_FLADE + mm(2); // tætningshusets bagkant (pakningen ligger mellem den og dækslet)
const LEJE = { d: mm(50), D: mm(110), B: mm(27) }; // sporkuglelejer, skaleret efter snittegningen
const Z_LEJE_PUMPE = -mm(222);
const Z_LEJE_KOBLING = -mm(392);
const Z_BUK_FRONT = -0.434; // lejehusets forvæg
const R_BUK = 0.16; // lejehusets yderradius
const Z_BUK_SLUT = -F + L_ENDE; // lejebukkens bagkant (her begynder det frie akselende)
const P2_NIPPEL = mm(40); // nippel fra trykflangens måletilslutning ud til vinklen under p₂
// Spiralen starter ved tungen under udløbets venstre væg og slutter under den højre, efter en hel omgang mod uret
const TH0 = Math.PI / 2 + Math.asin(R_TRYK / R0);
const TH1 = 2.5 * Math.PI - Math.asin(R_TRYK / (R0 + K));
const rUd = (th: number) => R0 + (K * (th - TH0)) / (TH1 - TH0);

// Grupper i laget "dele": siden viser én gruppe ad gangen, så labels ikke dækker modellen
const PUMPE = 'Pumpehus og hjul';
const TAETNING = 'Akseltætning';
const AKSEL = 'Aksel og lejer';
const VENTIL = 'Ventilhus og kegle';
const OVERSTYKKE = 'Overstykke og håndhjul';

export const centrifugalpumpe: Komponent = {
  id: 'centrifugalpumpe',
  titel: 'Centrifugalpumpe',
  beskrivelse: 'Enkelttrins centrifugalpumpe med aksialt indløb og lejebuk, skåret op som på en snittegning: pumpehjul, slidringe, akseltætning, lejer og alle de andre dele, med en drøvleventil på trykstudsen – og hvor tryk, flow og effekt hører til.',
  fag: 'Centrifugalpumper',
  formler: '/formler/pumpe/',
  // Hvor formlernes størrelser sidder på pumpen. Det, der hører til væsken (ρ), naturen (g) eller anlægget og
  // databladet (fx NPSH_r), er ikke med. Eulers pumpeligning er udeladt: u_2 og c_2u hører til hjulets udløbskant,
  // og labelet "hjul" sidder midt på hjulet.
  formelLabels: {
    'pu-hyd': { P_h: 'Ph', q_V: 'flow', H: 'H' },
    'pu-aksel': { P: 'Paksel', q_V: 'flow', H: 'H', eta: 'eta' },
    'pu-etatot': { eta: 'eta', eta_h: ['hjul', 'spiralhus'], eta_v: 'slidringe', eta_m: ['leje', 'glidering'] },
    'pu-H': { H: 'H', p_2: 'p2', p_1: 'p1', v_2: 'trykstuds', v_1: 'sugestuds', Delta_z: ['p1', 'p2'] },
    'pu-npshmaal': { NPSH_a: 'npsh', p_s: 'p1', v_s: 'sugestuds' },
    'pu-aff1': { q_1: 'flow', q_2: 'flow', n_1: 'n', n_2: 'n' },
    'pu-aff2': { H_1: 'H', H_2: 'H', n_1: 'n', n_2: 'n' },
    'pu-aff3': { P_1: 'Paksel', P_2: 'Paksel', n_1: 'n', n_2: 'n' },
    'pu-hjul': { H_1: 'H', H_2: 'H', D_1: 'hjul', D_2: 'hjul' },
    'pu-nq': { n: 'n', q_V: 'flow', H: 'H' },
    'pu-droevl': { q_V: 'flow', Delta_H: 'droevling', eta: 'eta' },
  },
  kilde: {
    titel: 'Data booklet NB, NBG, NK, NKG – according to EN 733 or ISO 2858, 60 Hz',
    udgiver: 'Grundfos',
    udgave: '98255748 0812',
    url: 'https://api.grundfos.com/literature/Grundfosliterature-4112587.pdf',
    model: 'NK 125-400 (pumpe med frit akselende, udløb på centerlinjen)',
    maal: [
      'Suge- og trykstudsens nominelle størrelse (DN)',
      'Afstand fra sugeflangen til udløbets centerlinje og fra udløbets centerlinje til akselenden',
      'Akselhøjde over foden og afstand fra akslen til trykflangen',
      'Akselendens diameter og længde og kilens størrelse',
      'Akseltætningens diameter',
      'Føddernes placering, bredde, længde og tykkelse',
      'Pumpehjulets diameter (største hjul i kurvebladet)',
    ],
    antaget: [
      'Flangernes ydre diameter er taget fra EN 1092-2 (støbejernsflanger), som NK-databogen henviser til',
      'Spiralhusets form og bredde, tungens placering og vægtykkelser',
      'Pumpehjulets profil (skiver, nav og halse) og antal og form af skovle: profilet er skaleret efter snittegningen',
      'Delenes placering langs akslen og formen af tætningshus, tætningsdæksel og lejebuk: skaleret efter snittegningen, som gælder for flere størrelser',
      'Lejernes størrelse: Grundfos oplyser kun, at det er kuglelejer efter DIN 625, så boring, udvendig diameter og bredde er skaleret efter snittegningen',
      'Akseltætningens form: tegnet efter EagleBurgmanns gummibælgtætning til samme akseldiameter (EN 12756); Grundfos oplyser kun typen, og at tætningen er fra Burgmann',
      'Akslens diametre ved pumpehjulet og mellem lejerne',
      'Propperne er tegnet som almindelige skruepropper',
      'Omløbsretningen (med uret set fra akselenden)',
      'Manometrenes måletilslutninger: i toppen af sugeflangen og på siden af trykflangen (med nippel og vinkel), så de sidder uden for snittet; propperne på trykflangen sidder i en anden tilslutning',
      'Drøvleventilen er valgt som eksempel: en KSB BOA-H i vinkelform med V-port-kegle (KSB’s variant til drøvling), med udløbet mod lejebukken og keglen vist delvist åben',
      BOA_H_ANTAGET[0],
      'Bolte mellem pumpens og ventilens flanger er ikke tegnet',
    ],
    stykliste: 'Snittegningen af NK model A i Grundfos’ NK-databog (se bilag), som gælder for denne størrelse; slyngringen er nævnt i bogens tekst',
    bilag: [
      {
        titel: 'Grundfos data booklet NK, NKE – single stage end-suction pumps according to EN 733, 50 Hz',
        udgiver: 'Grundfos (kopi hos forhandleren Motralec; udgaven kunne ikke findes på Grundfos’ egen server)',
        udgave: 'kopien har intet udgavenummer',
        url: 'https://www.motralec.com/public/fichiers/docs/Grundfos_NKE_NK_English.pdf',
        brugtTil: 'Snittegningen med styklisten (model A), materialerne, akseltætningens type og lejernes type',
      },
      {
        titel: 'EagleBurgmann eMG12 – elastomer bellows seal',
        udgiver: 'EagleBurgmann',
        udgave: 'datablad af 17.10.2026',
        url: 'https://www.eagleburgmann.com/en/products/mechanical-seals/mechanical-seals-for-pumps/elastomer-bellows-seals/emg12/download_pdf/',
        brugtTil: 'Akseltætningens dele og indbygningsmål for akseldiameteren i Grundfos-databladet',
      },
      {
        ...BOA_H_BOOKLET,
        brugtTil: 'Drøvleventilen på trykstudsen (vinkelventil, PN 16, DN 125): snittegningen og styklisten, flangen og de ydre mål – centermål til flangerne, højde til håndhjulet, håndhjulets og overstykkets diameter og flangens diameter og tykkelse',
      },
    ],
  },
  dele: [
    { navn: 'Spiralhus', label: 'spiralhus' },
    { navn: 'Tætningshus', label: 'taetningshus' },
    { navn: 'Slidring i spiralhuset', label: 'slidringe' },
    { navn: 'Slidring i tætningshuset', label: 'slidringe' },
    { navn: 'Afstandsring', label: 'afstandsring' },
    { navn: 'Aksel', label: 'aksel' },
    { navn: 'Pumpehjul', label: 'hjul' },
    { navn: 'Spændskive', label: 'fastgoerelse' },
    { navn: 'Låsemøtrik', label: 'fastgoerelse' },
    { navn: 'Pumpehjulskile', label: 'fastgoerelse' },
    { navn: 'Lejehus (lejebuk)', label: 'lejebuk' },
    { navn: 'Kugleleje ved koblingen', label: 'leje' },
    { navn: 'Kugleleje ved pumpen', label: 'leje' },
    { navn: 'Roterende tætningsring', label: 'glidering' },
    { navn: 'Stationært sæde', label: 'saede' },
    { navn: 'Tætningsdæksel', label: 'taetningsdaeksel' },
    { navn: 'Pakning til tætningsdækslet', label: 'pakninger' },
    { navn: 'Pakning til pumpehuset', label: 'pakninger' },
    { navn: 'Udluftningsprop', label: 'propper' },
    { navn: 'Aftapningsprop', label: 'propper' },
    { navn: 'Manometerprop', label: 'propper' },
    { navn: 'Slyngring', label: 'slyngring' },
    // Drøvleventilen: KSB BOA-H, styklisten i bilaget (tabel 6), variant EN-GJL-250 med V-port-kegle
    ...BOA_H_DELE,
  ],
  labels: [
    { id: 'hjul', lag: 'dele', gruppe: PUMPE, navn: 'Pumpehjul', def: 'Den roterende del med skovle mellem en for- og en bagskive. Væsken kommer ind i midten (øjet) og slynges ud mod kanten, så den får fart og tryk. Skovlene er bagudbøjede i forhold til omløbsretningen.' },
    { id: 'spiralhus', lag: 'dele', gruppe: PUMPE, navn: 'Spiralhus', def: 'Huset omkring pumpehjulet. Kanalen bliver bredere hele vejen rundt mod udløbet, så væskens fart bliver omsat til tryk.' },
    { id: 'sugestuds', lag: 'dele', gruppe: PUMPE, navn: 'Sugestuds', def: 'Indløbet. Væsken løber ind langs akslen og rammer pumpehjulets øje.' },
    { id: 'trykstuds', lag: 'dele', gruppe: PUMPE, navn: 'Trykstuds', def: 'Udløbet. Her forlader væsken spiralhuset med højere tryk. På denne pumpe sidder udløbet lodret over akslens centerlinje.' },
    { id: 'slidringe', lag: 'dele', gruppe: PUMPE, navn: 'Slidringe', def: 'Udskiftelige ringe i spiralhuset og i tætningshuset ud for pumpehjulets for- og bagkant. Spalten mellem ring og hjul er lille, så kun lidt væske løber tilbage fra tryksiden til sugesiden. Bliver ringene slidt, vokser spalten, den indre lækage stiger, og virkningsgraden falder.' },
    { id: 'fastgoerelse', lag: 'dele', gruppe: PUMPE, navn: 'Hjulets fastgørelse', def: 'Pumpehjulskilen, spændskiven og låsemøtrikken. ' +'Kilen overfører drejningsmomentet fra akslen til pumpehjulet. Spændskiven og låsemøtrikken på akselenden holder hjulet fast på akslen.' },
    { id: 'afstandsring', lag: 'dele', gruppe: TAETNING, navn: 'Afstandsring', def: 'Ring på akslen mellem pumpehjulet og akseltætningen. Den giver tætningen den rigtige plads på akslen, så fjederen trykker glideringen mod sædet med den rigtige kraft.' },
    { id: 'taetningshus', lag: 'dele', gruppe: TAETNING, navn: 'Tætningshus', def: 'Lukker spiralhuset bagud og danner kammeret, akseltætningen sidder i. En boring fører væske fra pumpen ind til tætningsfladerne, så de bliver kølet og skyllet. Tætningshuset trækkes ud bagud sammen med lejebuk, aksel, pumpehjul og tætning, uden at spiralhuset skal af rørene.' },
    {
      id: 'glidering', lag: 'dele', gruppe: TAETNING, begreb: 'taetning', navn: 'Akseltætning: den roterende del',
      def: 'Den mekaniske akseltætning drejer med akslen og består af en gummibælg, en fjeder og en glidering af kul. Bælgen tætner mod akslen. Fjederen trykker glideringen mod det stationære sæde. Mellem de to planslebne flader ligger en meget tynd væskefilm, der både tætner og smører. Løber pumpen tør, bliver fladerne ødelagt.',
    },
    { id: 'saede', lag: 'dele', gruppe: TAETNING, navn: 'Akseltætning: det stationære sæde', def: 'Den faste ring i akseltætningen, af siliciumkarbid. Den sidder i tætningsdækslet med en O-ring udenom, der tætner mod dækslet. Glideringen løber mod sædets planslebne flade.' },
    { id: 'taetningsdaeksel', lag: 'dele', gruppe: TAETNING, navn: 'Tætningsdæksel', def: 'Dækslet, der holder akseltætningens stationære sæde. Det er boltet på tætningshuset med en pakning imellem.' },
    { id: 'pakninger', lag: 'dele', gruppe: TAETNING, navn: 'Pakninger', def: 'Flade pakninger mellem spiralhus og tætningshus og mellem tætningshus og tætningsdæksel. De tætner de faste samlinger, der er boltet sammen.' },
    { id: 'aksel', lag: 'dele', gruppe: AKSEL, navn: 'Aksel', def: 'Overfører drejningsmomentet fra motoren til pumpehjulet. Den er tykkest mellem lejerne og har afsatser, som pumpehjul, tætning og lejer sidder op ad.' },
    { id: 'slyngring', lag: 'dele', gruppe: AKSEL, navn: 'Slyngring', def: 'Ring på akslen mellem akseltætningen og lejebukken. Siver der væske langs akslen fra tætningen, slynger ringen den væk, så den ikke kommer ind i lejerne.' },
    { id: 'leje', lag: 'dele', gruppe: AKSEL, navn: 'Kuglelejer', def: 'To kuglelejer i lejebukken bærer akslen og optager de radiale og aksiale kræfter fra pumpehjulet. De er smurt for livstid. Kræfterne er mindst, når pumpen kører tæt på bedste virkningsgrad.' },
    { id: 'lejebuk', lag: 'dele', gruppe: AKSEL, navn: 'Lejebuk', def: 'Huset med lejerne bag spiralhuset. Den kan trækkes bagud sammen med aksel og pumpehjul, uden at spiralhuset skal af rørene – så kan pumpehjul og tætning efterses.' },
    { id: 'akselende', lag: 'dele', gruppe: AKSEL, navn: 'Akselende med kile', def: 'Her sidder koblingen til motoren. Kilen overfører drejningsmomentet. Pumpen og motoren skal være oprettet, så koblingen ikke giver vibrationer og lejeslid.' },
    { id: 'fod', lag: 'dele', gruppe: PUMPE, navn: 'Fødder', def: 'Pumpen står på fødder under spiralhuset og under lejebukken og boltes fast til et fundament eller en bundramme sammen med motoren.' },
    ...boaHLabels(VENTIL, OVERSTYKKE),
    { id: 'propper', lag: 'dele', gruppe: PUMPE, navn: 'Propper', def: 'Proppen i toppen af spiralhuset bruges til at fylde pumpen og lukke luft ud, proppen i bunden til at tømme den. Proppen på trykflangen kan skiftes ud med et manometer.' },
    {
      id: 'p1', lag: 'tryk', navn: 'Sugetryk', symbol: 'p_1', enhed: 'bar (Pa)',
      def: 'Trykket ved pumpens indløb, målt med et manometer eller vakuummeter i sugeflangens måletilslutning. Instrumentet viser overtryk eller undertryk; skal trykket bruges som absolut tryk (fx til NPSH), lægges atmosfærens tryk til. Falder det for langt, kommer man ned mod damptrykket, og pumpen kan kavitere.',
    },
    {
      id: 'p2', lag: 'tryk', navn: 'Afgangstryk', symbol: 'p_2', enhed: 'bar (Pa)',
      def: 'Trykket ved pumpens udløb, målt i trykflangens måletilslutning, før drøvleventilen. Sammen med sugetrykket giver det løftehøjden. Ser man bort fra forskellen i hastighed mellem sugestuds og trykstuds, er H ≈ (p₂ − p₁)/(ρ·g) + Δz, hvor Δz er højdeforskellen mellem målepunkterne.',
    },
    {
      id: 'droevling', lag: 'tryk', begreb: 'driftspunkt', navn: 'Drøvling og driftspunkt',
      def: 'Drøvleventilen giver et ekstra tryktab i anlægget, der vokser med flowet. Lukkes den mere, bliver anlægskurven stejlere, og driftspunktet flytter op ad pumpekurven mod mindre flow og større løftehøjde. Trykket falder over ventilen, og energien i det tryktab går tabt. Drøvling er en enkel måde at regulere flowet på, men den spilder mere energi end at sænke omdrejningstallet.',
    },
    { id: 'flow', lag: 'tryk', begreb: 'flow' },
    { id: 'H', lag: 'tryk', begreb: 'loftehojde' },
    { id: 'npsh', lag: 'tryk', begreb: 'NPSHa' },
    { id: 'kavitation', lag: 'tryk', begreb: 'kavitation', def: 'Lavest tryk er der i pumpehjulets øje, lige hvor væsken løber ind på skovlene. Falder trykket her under væskens damptryk, koger væsken og danner dampbobler, som imploderer længere ude, hvor trykket er højere, og slår materiale løs fra skovlene.' },
    {
      id: 'n', lag: 'effekt', begreb: 'affinitet', navn: 'Omdrejningstal', symbol: 'n', enhed: 'o/min (min⁻¹)',
      def: 'Hvor mange omdrejninger akslen drejer pr. minut. Ændres n, følger flow, løftehøjde og effekt affinitetslovene: q ~ n, H ~ n², P ~ n³.',
    },
    {
      id: 'Paksel', lag: 'effekt', begreb: 'pumpeeffekt', navn: 'Akseleffekt', symbol: 'P', enhed: 'W (kW)',
      def: 'Den effekt, motoren leverer til pumpens aksel. Den er større end den hydrauliske effekt, fordi en del går tabt i pumpen som friktion, lækage og hvirvler: P = P_h / η.',
    },
    { id: 'Ph', lag: 'effekt', begreb: 'pumpeeffekt', navn: 'Hydraulisk effekt', symbol: 'P_h', enhed: 'W (kW)' },
    { id: 'eta', lag: 'effekt', begreb: 'virkningsgrad', enhed: 'ingen (ofte i %)' },
  ],

  byg(T) {
    return bygPumpe(T, { medVentil: true });
  },
};

/**
 * Bygger pumpen. Med medVentil sidder drøvleventilen på trykflangen (som på komponentens side); uden den slutter
 * pumpen ved trykflangen.
 */
export function bygPumpe(T: typeof THREE, o: { medVentil: boolean }): Model {
  // Kvartsnit: fjerner det, der ligger både ved verdens z > 0 (lokal x < 0) og y > 0
  const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0), new T.Plane(new T.Vector3(0, -1, 0), 0)];
  const m = materialer(T, { x: snit, z: snit, kryds: true });
  // De runde dele skæres med samme kvart (vinklerne π/2 til π om akslen) og får massive snitflader
  const KILE: Kile = [Math.PI / 2, Math.PI];
  const dr = (profil: [number, number][], mat: THREE.Material) => drej(T, profil, mat, { kile: KILE });
  const gruppe = new T.Group();
  const lokal = new T.Group();
  lokal.rotation.y = Math.PI / 2; // lokal z → verdens x
  gruppe.add(lokal);
  const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material) => {
    const g = new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
    g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    return new T.Mesh(g, mat);
  };

  // ---- Spiralhus (med studse, flanger, slidring og propper) ----
  const N = 120;
  const indre: THREE.Vector2[] = [];
  const ydre: THREE.Vector2[] = [];
  for (let i = 0; i <= N; i++) {
    const th = TH0 + ((TH1 - TH0) * i) / N;
    indre.push(new T.Vector2(rUd(th) * Math.cos(th), rUd(th) * Math.sin(th)));
    ydre.push(new T.Vector2((rUd(th) + VAEG) * Math.cos(th), (rUd(th) + VAEG) * Math.sin(th)));
  }
  const vaeg = new T.ExtrudeGeometry(new T.Shape([...indre, ...[...ydre].reverse()]), { depth: 2 * B, bevelEnabled: false });
  vaeg.translate(0, 0, -B);
  lokal.add(new T.Mesh(vaeg, m.hus));

  // Halsen op til trykstudsen: lodrette vægge over tungen og over spiralens ende
  const yTunge = Math.sqrt(R0 ** 2 - R_TRYK ** 2);
  const yEnde = Math.sqrt((R0 + K) ** 2 - R_TRYK ** 2);
  lokal.add(kasse(-R_TRYK - VAEG, -R_TRYK, yTunge, Y_RØR, -B, B, m.hus), kasse(R_TRYK, R_TRYK + VAEG, yEnde, Y_RØR, -B, B, m.hus));

  // For- og bagvæg: spiralhusets omrids med et rundt hul i midten
  const væg = (hul: number, z0: number, z1: number) => {
    const omrids = new T.Shape();
    omrids.moveTo(-R_TRYK - VAEG, Y_RØR);
    omrids.lineTo(-R_TRYK - VAEG, yTunge);
    for (const p of ydre) omrids.lineTo(p.x, p.y);
    omrids.lineTo(R_TRYK + VAEG, Y_RØR);
    omrids.holes.push(new T.Path().absarc(0, 0, hul, 0, Math.PI * 2, true));
    const geo = new T.ExtrudeGeometry(omrids, { depth: z1 - z0, bevelEnabled: false, curveSegments: 48 });
    geo.translate(0, 0, z0);
    return new T.Mesh(geo, m.hus);
  };
  lokal.add(væg(R_HUL_FOR, B, B + 0.03)); // forvæg mod sugestudsen
  lokal.add(væg(R_HUL_BAG, -B - 0.03, -B)); // bagvæg med åbning til pumpehjulet
  // Forvæggens drejede del om pumpehjulet: boring til den forreste slidring, en kant foran den og en væg, der følger
  // forskiven i en lille afstand
  const R_SLID_FOR = 0.235; // boringen til den forreste slidring
  const fA = FOR_A - T_SKIVE - SPALTE;
  const fB = FOR_B - T_SKIVE - SPALTE;
  lokal.add(dr([
    [R_SUG, B + 0.03], [R_SUG, 0.175], [R_SLID_FOR, 0.175], [R_SLID_FOR, HJUL_FOR],
    ...kvartEllipse(FOR_R, HJUL_FOR, fA, fB, Math.acos((FOR_R - R_SLID_FOR) / fA)),
    [R_HUL_FOR, B2 / 2 + T_SKIVE + SPALTE], [R_HUL_FOR, B + 0.03],
  ], m.hus));
  // Forreste slidring (bronze) om pumpehjulets hals
  lokal.add(dr([[0.199, HJUL_FOR], [R_SLID_FOR, HJUL_FOR], [R_SLID_FOR, 0.175], [0.199, 0.175]], m.bronze));

  // Trykstuds og -flange, lodret over akslen
  const trykrør = cylZ(T, R_TRYK + RØR_V, 0, H2 - FL_T - Y_RØR, m.hus, R_TRYK);
  trykrør.rotation.x = -Math.PI / 2;
  trykrør.position.y = Y_RØR;
  const trykflange = cylZ(T, R_FL_TRYK, 0, FL_T, m.hus, R_TRYK);
  trykflange.rotation.x = -Math.PI / 2;
  trykflange.position.y = H2 - FL_T;
  lokal.add(trykrør, trykflange);

  // Sugestuds og -flange langs akslen
  lokal.add(
    dr([[R_SUG, B + 0.03], [R_SUG + RØR_V, B + 0.03], [R_SUG + RØR_V, A_SUG - FL_T], [R_SUG, A_SUG - FL_T]], m.hus),
    dr([[R_SUG, A_SUG - FL_T], [R_FL_SUG, A_SUG - FL_T], [R_FL_SUG, A_SUG], [R_SUG, A_SUG]], m.hus),
  );

  // Fødder under spiralhuset (to puder med ben op til huset)
  for (const s of [-1, 1]) {
    lokal.add(kasse(s * FOD_X - FOD_B / 2, s * FOD_X + FOD_B / 2, -H1, -H1 + FOD_C, -FOD_L / 2, FOD_L / 2, m.fod));
    lokal.add(kasse(s * FOD_X - FOD_B / 4, s * FOD_X + FOD_B / 4, -H1 + FOD_C, -0.45, -B, B, m.fod));
  }

  // Skruepropper: sekskanthoved og gevind ind i godset, langs retningen ud fra huset
  const prop = (punkt: THREE.Vector3, ud: THREE.Vector3) => {
    const g = new T.Group();
    g.add(cylZ(T, mm(9), -mm(14), 0, m.staal), sekskant(T, mm(14), 0, mm(10), m.staal));
    g.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), ud.clone().normalize());
    g.position.copy(punkt);
    return g;
  };
  const vPrim = 2.5 * Math.PI - 0.55; // lidt til højre for udløbet, på den side, der ikke er skåret væk
  const rPrim = rUd(vPrim) + VAEG;
  const primPunkt = new T.Vector3(rPrim * Math.cos(vPrim), rPrim * Math.sin(vPrim), -0.05);
  const vAft = 1.5 * Math.PI - 0.45; // nederst, på siden mod beskueren
  const rAft = rUd(vAft) + VAEG;
  lokal.add(
    prop(primPunkt, new T.Vector3(Math.cos(vPrim), Math.sin(vPrim), 0)),
    prop(new T.Vector3(rAft * Math.cos(vAft), rAft * Math.sin(vAft), 0), new T.Vector3(Math.cos(vAft), Math.sin(vAft), 0)),
    prop(new T.Vector3(R_FL_TRYK, H2 - FL_T / 2, 0), new T.Vector3(1, 0, 0)),
  );

  // ---- Pumpehjul: lukket hjul med forskive og bagskive med nav, en hals på hver side og seks bagudbøjede skovle ----
  // Skiverne og navet er runde og står stille med snittet i; kun skovlene drejer.
  const ts = T_SKIVE;
  lokal.add(dr([
    [R_ØJE, 0.175], ...kvartEllipse(FOR_R, HJUL_FOR, FOR_A, FOR_B), [R_HJUL, B2 / 2], [R_HJUL, B2 / 2 + ts],
    ...kvartEllipse(FOR_R, HJUL_FOR, FOR_A - ts, FOR_B - ts).reverse(), [R_ØJE + ts, 0.175],
  ], m.roterende)); // forskive med øje og forreste hals
  lokal.add(dr([
    [R_BORING, 0.03], [R_NAV, 0.03], ...kvartEllipse(BAG_R, BAG_Z0, BAG_R - R_NAV, BAG_Z0 - BAG_Z1), [R_HJUL, -B2 / 2],
    [R_HJUL, -B2 / 2 - ts], [R_HALS_BAG + mm(6.5), -0.06], [R_HALS_BAG + mm(6.5), -0.135], [R_HALS_BAG, -0.135],
    [R_HALS_BAG, -0.075], [0.095, -0.075], [0.095, HJUL_BAG], [R_BORING, HJUL_BAG],
  ], m.roterende)); // nav og bagskive med bageste hals
  // Skovlene fylder kanalen mellem skiverne og går lidt ind i dem, så der ikke er sprækker
  const hjul = new T.Group();
  for (let k = 0; k < 6; k++) {
    const n = 16;
    const R1 = 0.2; // skovlenes forkant ude ved øjet
    const t = 0.014;
    const h: THREE.Vector3[][] = [];
    for (let i = 0; i <= n; i++) {
      const r = R1 + ((R_HJUL - R1) * i) / n;
      const v = (k * Math.PI) / 3 - (1.3 * (r - R1)) / (R_HJUL - R1); // bagudbøjet: drejer modsat omløbet
      const [c, sn] = [Math.cos(v), Math.sin(v)];
      const [z0, z1] = [zBag(r) - 0.003, zFor(r) + 0.003];
      const a = [r * c - t * sn, r * sn + t * c];
      const b = [r * c + t * sn, r * sn - t * c];
      h.push([new T.Vector3(a[0], a[1], z0), new T.Vector3(b[0], b[1], z0), new T.Vector3(b[0], b[1], z1), new T.Vector3(a[0], a[1], z1)]);
    }
    const pos: number[] = [];
    const firkant = (p: THREE.Vector3, q: THREE.Vector3, r: THREE.Vector3, u: THREE.Vector3) => {
      for (const w of [p, q, r, p, r, u]) pos.push(w.x, w.y, w.z);
    };
    for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) firkant(h[i][j], h[i][(j + 1) % 4], h[i + 1][(j + 1) % 4], h[i + 1][j]);
    firkant(h[0][3], h[0][2], h[0][1], h[0][0]);
    firkant(h[n][0], h[n][1], h[n][2], h[n][3]);
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.computeVertexNormals();
    hjul.add(new T.Mesh(geo, m.roterende));
  }
  lokal.add(hjul);

  // ---- Aksel og det, der drejer med den og ikke er rundt (kiler, møtrik). Akslen er ikke skåret. ----
  const aksel = new T.Group();
  const afsatser: [number, number, number][] = [
    [R_AKSEL, -F, -0.932], // frit akselende (d_5)
    [LEJE.d / 2, -0.932, -0.858], // lejesæde ved koblingen
    [mm(28), -0.858, -0.544], // mellem lejerne
    [LEJE.d / 2, -0.544, -0.47], // lejesæde ved pumpen
    [R_TÆT, -0.47, HJUL_BAG], // under tætningen
    [R_BORING, HJUL_BAG, 0.03], // under pumpehjulet
    [mm(15), 0.03, 0.1], // gevind til møtrikken
  ];
  for (const [r, z0, z1] of afsatser) aksel.add(cylZ(T, r, z0, z1, m.staal));
  aksel.add(kasse(-KILE_B / 2, KILE_B / 2, 0, KILE_TOP, -F + mm(10), -F + mm(100), m.staal)); // kile i akselenden
  // Pumpehjulskile, spændskive og låsemøtrik
  aksel.add(kasse(-mm(5), mm(5), R_BORING - mm(4), R_BORING + mm(4), HJUL_BAG + 0.005, 0.025, m.staal));
  aksel.add(cylZ(T, mm(30), 0.03, 0.0414, m.staal, mm(15)));
  aksel.add(sekskant(T, mm(26.5), 0.0414, 0.0964, m.staal, mm(15)));
  lokal.add(aksel);
  // Afstandsring mellem pumpehjulet og tætningen, og slyngring foran lejebukken (runde: står stille med snittet i)
  lokal.add(dr([[R_TÆT, Z_HALE], [mm(31), Z_HALE], [mm(31), HJUL_BAG], [R_TÆT, HJUL_BAG]], m.staalSnit));
  lokal.add(dr([[R_TÆT, -0.382], [mm(42), -0.386], [mm(42), -0.396], [R_TÆT, -0.4]], m.staalSnit));

  // ---- Akseltætningen (glideringstætning med gummibælg), roterende del ----
  // s er afstanden i mm fra bælgens hale mod tætningsfladerne; r er radius i mm.
  const zs = (s: number) => Z_HALE - mm(s);
  const p = (r: number, s: number): [number, number] => [mm(r), zs(s)];
  const bølge = (s: number) => 26 + 1.1 * Math.sin((2 * Math.PI * (s - 9.5)) / 11.5); // bælgens fold
  const yderFold: [number, number][] = [];
  const inderFold: [number, number][] = [];
  for (let i = 0; i <= 16; i++) {
    const s = 9.5 + (11.5 * i) / 16;
    yderFold.push(p(bølge(s) + 0.8, s));
    inderFold.unshift(p(bølge(s) - 0.8, s));
  }
  const fjederRing = (s0: number, s1: number, r0: number) =>
    dr([[mm(r0), zs(s0)], [T_RA - mm(0.2), zs(s0)], [T_RA - mm(0.2), zs(s1)], [mm(r0), zs(s1)]], m.staalSnit);
  lokal.add(
    dr([
      p(24, 0), [T_RB, zs(0)], [T_RB, zs(5)], p(29.5, 5), p(29.5, 9.5), ...yderFold,
      p(31, 21), p(31, 30), p(28.6, 30), p(28.6, 27), p(25.2, 27), ...inderFold, p(24, 9.5),
    ], m.gummi), // bælgen
    dr([[mm(25.4), zs(28)], [T_R3, zs(28)], [T_R3, zs(35.4)], [T_R3 - mm(0.6), zs(36)], [mm(25.4), zs(36)]], m.kul), // glideringen
    fjederRing(9.5, 10.5, 27), // fjederskål ved halen
    fjederRing(19.5, 21, 31), // fjederskål ved hovedet
    fjeder(T, T_RA - mm(1.9), mm(1.8), zs(10.6), zs(19.4), 2.5, m.fjeder, KILE),
  );

  // ---- Akseltætningen, stationær del: sæde af siliciumkarbid med O-ring ----
  lokal.add(dr([[mm(25.5), Z_FLADE], [T_R6, Z_FLADE], [T_R6, Z_HALE - T_L1K], [mm(25.5), Z_HALE - T_L1K]], m.keramik)); // l_1k = l_1 + sædets længde
  lokal.add(oring(T, (T_R6 + T_R7) / 2, (T_R7 - T_R6) / 2 - mm(0.1), Z_FLADE - mm(4), m.gummi, KILE));

  // ---- Tætningshus: prop i bagåbningen med en væg, der følger bagskiven, et sæde til den bageste slidring,
  // flange mod spiralhuset og kammer om tætningen ----
  const bagVæg = (r: number) => -0.06 + ((-B2 / 2 - ts + 0.06) * (r - R_HALS_BAG - mm(6.5))) / (R_HJUL - R_HALS_BAG - mm(6.5)) - SPALTE;
  lokal.add(dr([
    [T_RST, -B], [0.207, -B], [0.207, -0.135], [0.235, -0.135], [0.235, bagVæg(0.235)], [R_HUL_BAG, bagVæg(R_HUL_BAG)],
    [R_HUL_BAG, -B - 0.034], [0.56, -B - 0.034], [0.56, -B - 0.05], [0.13, -B - 0.05],
    [0.13, Z_HUS_SLUT + 0.015], [0.16, Z_HUS_SLUT + 0.015], [0.16, Z_HUS_SLUT], [T_RST, Z_HUS_SLUT],
  ], m.hus));
  lokal.add(dr([[0.207, -0.135], [0.235, -0.135], [0.235, -0.1], [0.207, -0.1]], m.bronze)); // bageste slidring
  lokal.add(dr([[R_HUL_BAG, -B - 0.03], [0.56, -B - 0.03], [0.56, -B - 0.034], [R_HUL_BAG, -B - 0.034]], m.pakning)); // pakning mod spiralhuset

  // ---- Tætningsdæksel med pakning; boringen holder sædet og dets O-ring ----
  lokal.add(dr([[T_R7 + mm(1), Z_FLADE + mm(2)], [0.16, Z_FLADE + mm(2)], [0.16, Z_FLADE], [T_R7 + mm(1), Z_FLADE]], m.pakning));
  lokal.add(dr([
    [T_R7, Z_FLADE], [0.16, Z_FLADE], [0.16, Z_FLADE - mm(16)], [mm(44), Z_FLADE - mm(16)], [mm(44), Z_FLADE - mm(25)],
    [mm(27), Z_FLADE - mm(25)], [mm(27), Z_FLADE - T_L10 - mm(1)], [T_R6 + mm(0.1), Z_FLADE - T_L10 - mm(1)],
    [T_R6 + mm(0.1), Z_FLADE - mm(7)], [T_R7, Z_FLADE - mm(7)],
  ], m.hus));
  for (let i = 0; i < 4; i++) {
    // Fire møtrikker på tætningsdækslet
    const v = Math.PI / 4 + (i * Math.PI) / 2;
    const møtrik = sekskant(T, mm(10), Z_FLADE - mm(26), Z_FLADE - mm(16), m.staalSnit);
    møtrik.position.set(mm(58) * Math.cos(v), mm(58) * Math.sin(v), 0);
    lokal.add(møtrik);
  }

  // ---- Lejebuk: flange mod tætningshuset, kegleformet mellemstykke og lejehus med endedæksel ----
  lokal.add(dr([[0.4, -B - 0.05], [0.56, -B - 0.05], [0.56, -B - 0.075], [0.47, -B - 0.075], [R_BUK + 0.005, Z_BUK_FRONT - 0.006], [R_BUK - 0.025, Z_BUK_FRONT - 0.006], [0.44, -B - 0.075], [0.4, -B - 0.075]], m.hus));
  lokal.add(dr([[mm(27), Z_BUK_FRONT], [R_BUK, Z_BUK_FRONT], [R_BUK, -0.932], [LEJE.D / 2, -0.932], [LEJE.D / 2, Z_BUK_FRONT - 0.023], [mm(27), Z_BUK_FRONT - 0.023]], m.hus));
  lokal.add(dr([[R_AKSEL + mm(2), -0.932], [R_BUK, -0.932], [R_BUK, Z_BUK_SLUT], [R_AKSEL + mm(2), Z_BUK_SLUT]], m.hus));
  lokal.add(kasse(-BAGFOD_B / 2, BAGFOD_B / 2, -H1, -R_BUK + 0.02, -BAGFOD_Z - 0.07, -BAGFOD_Z + 0.07, m.fod));
  const lejePumpe = kugleleje(T, m, { ...LEJE, zMidt: Z_LEJE_PUMPE, kile: KILE });
  const lejeKobling = kugleleje(T, m, { ...LEJE, zMidt: Z_LEJE_KOBLING, kile: KILE });
  lokal.add(lejePumpe.gruppe, lejeKobling.gruppe);

  // ---- Manometre i flangernes måletilslutninger, som de monteres i drift: lodret stud, skiven mod beskueren
  // (lokal −x = verdens +z). Snittet fjerner forsiden af begge studse over akslen, så tilslutningerne sidder ved
  // snitkanten: p₁ i toppen af sugeflangen, p₂ på siden af trykflangen (mod sugesiden) med en kort nippel og en
  // vinkel, så manometeret går fri af drøvleventilens hus. ----
  // Tilslutningerne sidder et lille stykke inde på den bevarede side (lokal x > 0), så studsens fod står på godset
  const P1_V = 0.12; // vinkel fra toppen af sugeflangen
  const p1 = manometer(
    T, m,
    new T.Vector3(R_FL_SUG * Math.sin(P1_V), R_FL_SUG * Math.cos(P1_V), A_SUG - FL_T / 2),
    new T.Vector3(0, 1, 0), new T.Vector3(-1, 0, 0),
  );
  const Y_P2 = H2 - FL_T / 2; // midt i trykflangens kant
  const nippel = cylZ(T, mm(8), R_FL_TRYK - mm(4), R_FL_TRYK + P2_NIPPEL, m.staal);
  const P2_X = mm(15); // tilslutningens afstand ind på den bevarede side
  nippel.position.set(P2_X, Y_P2, 0);
  const vinkel = new T.Mesh(new T.SphereGeometry(mm(12), 16, 12), m.staal);
  vinkel.position.set(P2_X, Y_P2, R_FL_TRYK + P2_NIPPEL);
  const p2 = manometer(T, m, new T.Vector3(P2_X, Y_P2, R_FL_TRYK + P2_NIPPEL), new T.Vector3(0, 1, 0), new T.Vector3(-1, 0, 0));
  lokal.add(p1.gruppe, nippel, vinkel, p2.gruppe);

  // ---- Drøvleventil (KSB BOA-H i vinkelform, DN 125, se saedeventil.ts) på trykflangen: indløbet står på
  // trykflangen, udløbet vender mod lejebukken. Ventilen bruger pumpens materialer: den ligger helt over akslen,
  // så kvartsnittet skærer forsiden af den væk ligesom på pumpen. ----
  const V_MIDT = H2 + V_L2; // ventilens midte (udløbets centerlinje) over akslen
  const ventil = o.medVentil ? bygBoaH(T, m, mm) : null;
  if (ventil) {
    const op = new T.Vector3(0, V_MIDT, 0);
    ventil.gruppe.position.copy(op);
    gruppe.add(ventil.gruppe);
    for (const a of Object.values(ventil.ankre)) a.add(op);
    for (const t of Object.values(ventil.tilslutninger)) t.punkt.add(op);
  }

  // ---- Væsken som strømbånd: ind langs akslen og ud gennem pumpehjulet, derefter rundt i spiralhuset og op i
  // trykstudsen. Farven viser trykket: blå ved indløbet, turkis efter pumpehjulet, guld i trykstudsen. ----
  const sugeKurver: [number, number, number][][] = [];
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3;
    const rr = 0.09;
    const q = (r: number, v: number, z: number): [number, number, number] => [r * Math.cos(v), r * Math.sin(v), z];
    sugeKurver.push([q(rr, a, A_SUG + 0.12), q(rr, a, 0.12), q(0.2, a + 0.35, 0), q(0.42, a + 0.9, 0), q(R_HJUL + 0.02, a + 1.3, 0)]);
  }
  const sug = strømbånd(T, sugeKurver, { start: TRYKFARVER.lav, slut: TRYKFARVER.midt, midtVed: 0.7, radius: 0.035, fart: 0.5, antal: 50, opacitet: 0.85 });
  const spiralKurver: [number, number, number][][] = [0.35, 0.6, 0.85].map((andel, nr) => {
    const z = (nr - 1) * 0.06;
    const pk: [number, number, number][] = [];
    for (let i = 0; i <= 24; i++) {
      const th = TH0 + 0.3 + ((TH1 - TH0 - 0.3) * i) / 24;
      const r = R_HJUL + 0.03 + andel * (rUd(th) - R_HJUL - 0.03);
      pk.push([r * Math.cos(th), r * Math.sin(th), z]);
    }
    const x = (andel - 0.6) * 0.15;
    pk.push([x, Y_RØR, z], [x, H2, z]);
    return pk;
  });
  const spiral = strømbånd(T, spiralKurver, { start: TRYKFARVER.midt, slut: TRYKFARVER.høj, midtVed: 0.5, radius: 0.04, fart: 0.25, antal: 70, opacitet: 0.9 });
  lokal.add(sug.gruppe, spiral.gruppe);
  const OMEGA = 2.2; // rad/s – langsomt, så man kan følge med
  lokal.updateMatrixWorld(true);
  // Ankre for indre dele ligger i snitfladen (lokal x = 0, øverste halvdel), så de kan ses
  const v = (x: number, y: number, z: number) => lokal.localToWorld(new T.Vector3(x, y, z));
  const ankre: Record<string, THREE.Vector3> = {
    hjul: v(0, 0.4, -B2 / 2 - T_SKIVE / 2),
    spiralhus: v(-rUd(Math.PI) - VAEG, -0.05, -0.08),
    sugestuds: v(0, R_FL_SUG - 0.03, A_SUG - 0.02),
    trykstuds: v(0, (Y_RØR + H2) / 2, R_TRYK + RØR_V / 2),
    slidringe: v(0, 0.217, 0.155),
    fastgoerelse: v(0, mm(22), 0.07),
    afstandsring: v(0, mm(28), (Z_HALE + HJUL_BAG) / 2),
    taetningshus: v(0, 0.11, -0.22),
    glidering: v(0, mm(27), zs(32)),
    saede: v(0, mm(27.5), Z_FLADE - mm(4.5)),
    taetningsdaeksel: v(0, mm(55), Z_FLADE - mm(10)),
    pakninger: v(0, 0.53, -B - 0.032),
    aksel: v(0, mm(28), -0.7),
    slyngring: v(0, mm(38), -0.391),
    leje: v(0, 0.115, Z_LEJE_PUMPE),
    lejebuk: v(0, R_BUK - 0.015, -0.7),
    akselende: v(0, KILE_TOP, -F + mm(55)),
    fod: v(-FOD_X, -H1 + FOD_C, 0),
    // Udluftningsproppens inderste ende i spiralhusets væg: den ses indefra gennem snittet (ydersiden vender bort)
    propper: lokal.localToWorld(primPunkt.clone().add(new T.Vector3(Math.cos(vPrim), Math.sin(vPrim), 0).multiplyScalar(-VAEG * 0.95))),
    p1: lokal.localToWorld(p1.midt.clone()),
    p2: lokal.localToWorld(p2.midt.clone()),
    ...ventil?.ankre,
    // Tryk og effekt spredt ud til de steder, de handler om: flow og NPSH ved sugestudsen, løftehøjden på spiralhuset,
    // den hydrauliske effekt ved trykflangen og akseleffekt og omdrejningstal ved akselenden
    flow: v(0, R_SUG * 0.35, A_SUG - 0.03),
    H: v(0, 0.6, -B + 0.02),
    npsh: v(0, -R_SUG * 0.35, A_SUG - 0.12),
    kavitation: v(0, 0.2, 0.03),
    n: v(0, -R_AKSEL, -F + mm(30)),
    Paksel: v(0, -R_AKSEL, -F + mm(90)),
    Ph: v(0.05, H2, 0),
    eta: v(0, 0.47, 0),
  };

  return {
    gruppe,
    ankre,
    lagObjekter: { tryk: [sug.gruppe, spiral.gruppe, ...(ventil ? [ventil.strøm.gruppe] : [])] },
    // Lidt oppefra og fra sugesiden: så ses ind i kvartsnittet, og ventilen ovenpå fylder mindre i højden
    kamera: { position: [-0.2, 3.2, 4.4], mål: [-0.45, 0.55, 0] },
    opdater(t) {
      const vinkel = (OMEGA * t) % (2 * Math.PI);
      hjul.rotation.z = vinkel;
      aksel.rotation.z = vinkel;
      // Kuglerne løber med cirka 40 % af akslens fart
      lejePumpe.drejBur(0.4 * OMEGA * t);
      lejeKobling.drejBur(0.4 * OMEGA * t);
      sug.opdater(t);
      spiral.opdater(t);
      ventil?.strøm.opdater(t);
    },
    enhedPrMm: mm(1),
    tilslutninger: {
      // Sugeflangen (lokal z = a → verdens x) og trykflangen, eller ventilens udløb, når ventilen sidder på
      sug: { punkt: new T.Vector3(A_SUG, 0, 0), retning: new T.Vector3(1, 0, 0), dn: 150 },
      tryk: ventil ? ventil.tilslutninger.ud : { punkt: new T.Vector3(0, H2, 0), retning: new T.Vector3(0, 1, 0), dn: 125 },
    },
  };
}

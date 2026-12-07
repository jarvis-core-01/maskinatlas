// Udvendig tandhjulspumpe tegnet efter Bosch Rexroths datablad for AZPF, størrelse 11, med cylindrisk aksel og
// rektangulær flange (se kilde nedenfor): de ydre mål fra målskitsen, alle fjorten dele fra sprængtegningen med
// styklisten og deres placering fra principtegningen af pumpens opbygning. Mål i mm skaleres med mm(); det, databladet
// ikke viser, er antaget og står i kilde.antaget.
// Tandhjulene ligger i xy-planet med drivhjulet til venstre; akslen peger mod +z. Sugeside forneden, trykside foroven.
// Den øverste kvart foran (y > 0 og z > 0) er skåret væk som på en snittegning: snittet går gennem begge aksler og
// gennem tandhjulenes midte. Snitfladerne lukkes af viseren (snitflader.ts). Aksler, kile, kugler i manometrene og
// strømbåndene er ikke skåret.
import type * as THREE from 'three';
import type { Komponent } from './typer';
import { cylZ, drej, manometer, materialer, oring, strømbånd, TRYKFARVER } from './dele';

const mm = (x: number) => x / 31; // 1 enhed = akselafstanden (antaget 31 mm, se nedenfor)

// Fra databladet (AZPF-11-…AB01MB: målskitsen s. 34; tandtallet s. 2)
const HUS_X = mm(100 / 2); // husets højde 100 mm (langs linjen gennem akslerne)
const HUS_Y = mm(84 / 2); // husets bredde 84 mm
const FL_X = mm(120 / 2); // flange 120 × 90 mm, hjørneradius 9 mm
const FL_Y = mm(90 / 2);
const FL_R = mm(9);
const FL_T = mm(12.5); // flangens tykkelse
const KRAVE_R = mm(80 / 2); // centreringskrave Ø80
const KRAVE_T = mm(7.2);
const AKSEL_R = mm(18 / 2); // cylindrisk aksel Ø18
const AKSEL_UD = mm(36); // akslens længde foran flangen
const KILE_B = mm(6);
const KILE_L = mm(22);
const KILE_ENDE = mm(3); // fra akselenden til kilen
const DRIV_FRA_KANT = mm(44.5); // flangens kant → drivakslen
const MÅL_A = mm(45.6); // A: flangens anlægsflade → portenes midte
const MÅL_B = mm(94.3); // B: flangens anlægsflade → pumpens bagende (skruehovederne)
const PORT_R = mm(26.441 / 2); // G 3/4 (ISO 228-1), 16 mm dyb
const PORT_DYBDE = mm(16);
const BOLT_X = mm(100 / 2); // bolthuller Ø9 i 100 × 72 mm
const BOLT_Y = mm(72 / 2);
const BOLT_R = mm(9 / 2);
const Z = 12; // tandhjulene har tolv tænder

// Antaget. Huset antages at sidde midt på flangen; så ligger drivakslen 15,5 mm fra midten, og akselafstanden bliver
// 31 mm. Modulet følger af akselafstand og tandtal, og tandbredden vælges, så slagvolumenet bliver 11 cm³ efter
// tilnærmelsen V_g ≈ 2π · m² · z · b.
const A = FL_X - DRIV_FRA_KANT; // = 0,5: fra midten til hvert tandhjuls centrum
const P = (2 * Math.PI) / Z;
const MODUL = (2 * A) / Z;
const RA = A + MODUL; // tandspids
const RF = A - 1.25 * MODUL; // tandfod
const B = mm(11000 / (2 * Math.PI * (31 / Z) ** 2 * Z) / 2); // halv tandbredde
const R_HUL = RA + mm(0.3); // husets boring
const Z_FRONT = MÅL_A; // flangens anlægsflade (tandhjulenes midtplan er z = 0)
// Delingen langs akslen, skaleret efter målskitsens sidebillede: dækslet har en krop på 4 mm bag flangen, bageste
// dæksel er 13,9 mm tykt og skruehovederne 5,7 mm høje. Så ligger huset symmetrisk om tandhjulene (±H), og bagenden
// rammer målet B.
const H = Z_FRONT - FL_T - mm(4); // husets endeflader
const Z_BAG_FLADE = -H - mm(13.9); // bageste dæksels bagside
const Z_HOVED = Z_FRONT - MÅL_B; // skruehovedernes ende = Z_BAG_FLADE − 5,7 mm
const HJØRNE = mm(20); // husets og dækslernes hjørneradius, så der er plads til flangeboltene
const K = PORT_R + mm(1.5); // halv bredde af kanalen fra porten ind til tandhjulene
const Y_PORT = HUS_Y - PORT_DYBDE; // hvor portens gevind begynder
const SK_X = mm(29.2); // Torx-skruernes placering (de nederste ses som gevindhuller forfra)
const SK_Y = mm(30);
const SK_R = mm(5); // skaft
const STIFT_X = mm(44.5); // styrestifterne på linjen gennem akslerne
const R_OR = R_HUL + mm(4); // husets O-ring: midterlinjen
const R_GLID = AKSEL_R + mm(1.6); // glidelejets yderside = bøsningens boring
const BØS_UD = H - mm(1.2); // lejebøsningens yderside (feltpakningen ligger mellem den og dækslet)
const Z_TÆT = Z_FRONT - mm(4.6); // akseltætningens inderside (oliesiden); tætningen er 18 × 30 × 7
const Z_SIKR = Z_TÆT + mm(7.2); // sikringsringen foran tætningen
const OMEGA = 1.3; // rad/s

/** Polarpunkt omkring (cx, 0). */
const pol = (T: typeof THREE, cx: number, r: number, v: number) => new T.Vector2(cx + r * Math.cos(v), r * Math.sin(v));

function tandhjulForm(T: typeof THREE) {
  const pkt: THREE.Vector2[] = [];
  for (let k = 0; k < Z; k++) {
    const c = k * P;
    // Rette flanker (ikke evolvent): tanden er så smal, at hjulene ikke går ind i hinanden i indgrebet
    for (let i = 0; i <= 4; i++) pkt.push(pol(T, 0, RF, c - 0.5 * P + (0.22 * P * i) / 4));
    pkt.push(pol(T, 0, RA, c - 0.11 * P), pol(T, 0, RA, c), pol(T, 0, RA, c + 0.11 * P));
    for (let i = 0; i < 4; i++) pkt.push(pol(T, 0, RF, c + 0.28 * P + (0.22 * P * i) / 4));
  }
  const form = new T.Shape(pkt);
  form.holes.push(new T.Path().absarc(0, 0, AKSEL_R, 0, Math.PI * 2, true));
  return form;
}

function lommeForm(T: typeof THREE) {
  const pkt: THREE.Vector2[] = [];
  for (let i = 0; i <= 6; i++) pkt.push(pol(T, 0, RF + 0.005, -0.21 * P + (0.42 * P * i) / 6));
  for (let i = 0; i <= 8; i++) pkt.push(pol(T, 0, R_HUL - 0.008, 0.38 * P - (0.76 * P * i) / 8));
  return new T.Shape(pkt);
}

/** Vinkel i [0, 2π). */
const mod2pi = (v: number) => ((v % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
/** Vinkel i [-π, π). */
const norm = (v: number) => mod2pi(v + Math.PI) - Math.PI;
// Vinklen (om højre hjuls centrum), hvor boringen møder kanalen til porten; lommen er lukket af husets væg for |v| < V_MØDE
const V_MØDE = Math.PI - Math.acos((A - K) / R_HUL);

export const tandhjulspumpe: Komponent = {
  id: 'tandhjulspumpe',
  titel: 'Tandhjulspumpe',
  beskrivelse: 'Udvendig tandhjulspumpe til hydraulik, skåret op som på en snittegning: tandhjul, lejebøsninger, glidelejer, akseltætning og alle de andre dele – og hvordan olien bæres rundt i tandlommerne, og hvor tryk, flow og tab hører til.',
  fag: 'Hydraulik og pneumatik',
  formler: '/formler/hyd/',
  kilde: {
    titel: 'External gear pump High Performance AZPF, data sheet RE 10089',
    udgiver: 'Bosch Rexroth (kopi hos en forhandler)',
    udgave: 'RE 10089/2021-11-24',
    url: 'https://cdn.dzwigi.net.pl/b/v2/0510225006/Document/AZPF.pdf',
    model: 'AZPF størrelse 11, højreløbende, cylindrisk aksel med kile og rektangulær flange',
    maal: [
      'Husets højde og bredde',
      'Flangens størrelse, tykkelse og hjørneradius, bolthullernes diameter og afstand og centreringskraven',
      'Akslens diameter og længde og kilens bredde og længde',
      'Akselafstanden fra flangens kant og afstanden fra flangen til portene og til pumpens bagende',
      'Portenes gevind og dybde (fra målskitsen for netop denne variant)',
      'Tandhjulenes antal tænder',
      'Slagvolumen og omløbsretning set mod drivakslen',
    ],
    antaget: [
      'Huset sidder midt på flangen; deraf akselafstanden og modulet',
      'Tandbredden (valgt så slagvolumenet passer) og tandformen, som er forenklet',
      'Dækslernes tykkelse og skruehovedernes højde: skaleret efter målskitsens sidebillede; huset ligger så symmetrisk om tandhjulene',
      'Husets og dækslernes hjørner, Torx-skruernes, styrestifternes og O-ringenes placering og størrelse: skaleret efter principtegningen og forfra-billedet',
      'Lejebøsningernes, glidelejernes og kanalens form og mål',
      'Den aksiale feltpakning og støtteelementet: formen er forenklet efter principtegningen',
      'Akseltætningen og sikringsringen: standardstørrelser til en aksel med samme diameter',
      'Rørene og manometrene på portene (databladet viser kun gevindhullerne)',
      'Kilens højde',
    ],
    stykliste: 'Sprængtegningen med styklisten i databladet og principtegningen af pumpens opbygning',
  },
  dele: [
    { navn: 'Sikringsring', label: 'sikringsring' },
    { navn: 'Akseltætning', label: 'akseltaetning' },
    { navn: 'Forreste dæksel', label: 'daeksel' },
    { navn: 'Glidelejer', label: 'glideleje' },
    { navn: 'Styrestift', label: 'styrestift' },
    { navn: 'Tandhjul', label: 'medlober' },
    { navn: 'Drivaksel', label: 'aksel' },
    { navn: 'Husets tætningsring', label: 'husringe' },
    { navn: 'Pumpehus', label: 'hus' },
    { navn: 'Lejebøsning', label: 'bosning' },
    { navn: 'Aksial feltpakning', label: 'feltpakning' },
    { navn: 'Støtteelement', label: 'stotte' },
    { navn: 'Bageste dæksel', label: 'bagdaeksel' },
    { navn: 'Torx-skruer', label: 'skruer' },
  ],
  labels: [
    { id: 'drivhjul', lag: 'dele', navn: 'Drivhjul', def: 'Det tandhjul, motoren driver. Det er ét stykke med drivakslen og trækker medløberhjulet gennem tænderne.' },
    { id: 'medlober', lag: 'dele', navn: 'Medløberhjul', def: 'Drives af drivhjulet gennem indgrebet og drejer den modsatte vej. Tappene på hver side er en del af hjulet og drejer i glidelejerne.' },
    { id: 'hus', lag: 'dele', navn: 'Pumpehus', def: 'Huset med den ottetalsformede boring til tandhjulene og lejebøsningerne og portene til suge- og trykside. Det slutter tæt om tandspidserne, så olien kun kan komme fra sugeside til trykside inde i tandlommerne. I modellen er den øverste kvart foran skåret væk.' },
    { id: 'daeksel', lag: 'dele', navn: 'Forreste dæksel med flange', def: 'Dækslet, pumpen spændes fast med. Den runde centreringskrave sikrer, at drivakslen flugter med motorens eller gearets aksel. I boringen sidder akseltætningen og sikringsringen.' },
    { id: 'bagdaeksel', lag: 'dele', navn: 'Bageste dæksel', def: 'Lukker huset bagtil og holder de bageste lejebøsninger på plads.' },
    { id: 'sugeside', lag: 'dele', navn: 'Sugeside', def: 'Indløbet. Her går tænderne ud af indgreb, rummet mellem dem bliver større, og olien strømmer ind og fylder tandlommerne. Drejer pumpen den anden vej, bytter suge- og trykside plads – derfor findes pumpen i en højre- og en venstreløbende udgave.' },
    { id: 'trykside', lag: 'dele', navn: 'Trykside', def: 'Udløbet. Her går tænderne i indgreb igen og fylder tandlommerne ud, så olien bliver presset ud i trykledningen.' },
    { id: 'aksel', lag: 'dele', navn: 'Drivaksel', def: 'Akslen fra motoren, i ét stykke med drivhjulet. Kun den går ud gennem det forreste dæksel; her sidder akseltætningen.' },
    { id: 'akseltaetning', lag: 'dele', begreb: 'taetning', navn: 'Akseltætning (læbetætning)', def: 'En gummiring med en stålkerne og en tætningslæbe, som en ringfjeder trykker ind mod akslen. Læben vender mod olien og holder den inde, hvor drivakslen går ud gennem dækslet.' },
    { id: 'sikringsring', lag: 'dele', navn: 'Sikringsring', def: 'En fjedrende låsering i en rille i dækslets boring. Den holder akseltætningen på plads.' },
    { id: 'glideleje', lag: 'dele', navn: 'Glidelejer', def: 'Tynde bøsninger i lejebøsningerne, som tandhjulenes tappe drejer i. De bærer de store radiale kræfter fra olietrykket og har gode nødløbsegenskaber, så de klarer sig et stykke tid med dårlig smøring.' },
    { id: 'bosning', lag: 'dele', navn: 'Lejebøsninger', def: 'Ottetalsformede blokke på hver side af tandhjulene med glidelejerne til tappene. Olietryk fra tryksiden føres ud bag bøsningerne og presser dem ind mod tandhjulenes sider, så spalten dér holdes lille: jo højere tryk, jo hårdere presses de.' },
    { id: 'feltpakning', lag: 'dele', navn: 'Aksial feltpakning', def: 'En formpakning på bøsningens yderside. Den afgrænser trykfeltet, hvor trykket fra tryksiden virker på bøsningen, så bøsningen presses mod tandhjulene med en kraft, der passer til trykket.' },
    { id: 'stotte', lag: 'dele', navn: 'Støtteelement', def: 'En plastring langs feltpakningen, som støtter den, så den ikke presses ud i spalten mellem bøsning og dæksel, når trykket er højt.' },
    { id: 'husringe', lag: 'dele', navn: 'Husets tætningsringe', def: 'O-ringe i riller i husets endeflader. De tætner mellem huset og dækslerne.' },
    { id: 'styrestift', lag: 'dele', navn: 'Styrestifter', def: 'Stifter mellem huset og det forreste dæksel. De holder dæksel og hus præcist over for hinanden, så akslerne flugter med boringerne.' },
    { id: 'skruer', lag: 'dele', navn: 'Torx-skruer', def: 'Fire lange skruer, der går fra det bageste dæksel gennem huset og ind i det forreste dæksel og holder hele pumpen sammen.' },
    {
      id: 'p1', lag: 'tryk', navn: 'Sugetryk', symbol: 'p_1', enhed: 'bar (Pa)',
      def: 'Trykket i sugeledningen lige før pumpen. Bliver det for lavt – fx ved et tilstoppet sugefilter eller for tyk, kold olie – når olien ikke at fylde tandlommerne, og pumpen kaviterer og støjer.',
    },
    {
      id: 'p2', lag: 'tryk', begreb: 'hyd-tryk', navn: 'Afgangstryk', symbol: 'p_2', enhed: 'bar (Pa)',
      def: 'Trykket i trykledningen. Pumpen laver ikke selv trykket: den leverer flow, og trykket opstår, fordi belastningen gør modstand. Trykbegrænsningsventilen sætter grænsen for, hvor højt det kan blive.',
    },
    {
      id: 'qV', lag: 'tryk', begreb: 'hydpumpe', navn: 'Volumenstrøm', symbol: 'q_V', enhed: 'l/min (m³/s)',
      def: 'Den oliemængde, pumpen leverer pr. tidsenhed. For en fortrængningspumpe er den givet af slagvolumen og omdrejningstal, minus den interne lækage: q_V = V_g · n · η_v.',
    },
    { id: 'lommer', lag: 'tryk', navn: 'Tandlommer', def: 'Rummet mellem to tænder og husets væg. Hver lomme tager olie med fra sugesiden rundt langs ydersiden til tryksiden. Olien går udenom – ikke gennem midten.' },
    { id: 'indgreb', lag: 'tryk', navn: 'Indgreb', def: 'Hvor tænderne griber ind i hinanden. Her er der ikke plads til olien, så den kan ikke løbe tilbage fra tryksiden til sugesiden gennem midten.' },
    {
      id: 'lakage', lag: 'tryk', begreb: 'lakage',
      def: 'I tandhjulspumpen smutter lidt olie tilbage fra tryksiden til sugesiden gennem spalterne mellem tandspidserne og huset og mellem tandhjulenes sider og lejebøsningerne. Lækagen vokser med trykket og med slid og sænker den volumetriske virkningsgrad.',
    },
    {
      id: 'n', lag: 'effekt', navn: 'Omdrejningstal', symbol: 'n', enhed: 'o/min (min⁻¹)',
      def: 'Hvor mange omdrejninger drivakslen drejer pr. minut. Flowet følger omdrejningstallet næsten proportionalt; trykket afhænger af belastningen, ikke af omdrejningstallet.',
    },
    {
      id: 'Vg', lag: 'effekt', begreb: 'hydpumpe', navn: 'Slagvolumen', symbol: 'V_g', enhed: 'cm³/omdr.',
      def: 'Den oliemængde, pumpen fortrænger pr. omdrejning. Den er bestemt af tandhjulenes størrelse og bredde, så en tandhjulspumpe har et fast slagvolumen. Størrelsesbetegnelsen på pumpen er netop slagvolumenet.',
    },
    { id: 'eta', lag: 'effekt', begreb: 'hydvirk', enhed: 'ingen (ofte i %)' },
  ],

  byg(T) {
    // Snittet fjerner den øverste kvart foran: y > 0 og z > 0 (kun hvor begge dele gælder)
    const snit = [new T.Plane(new T.Vector3(0, -1, 0), 0), new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit, kryds: true });
    m.olie.opacity = 0.35; // så strømbåndene kan ses gennem olien i lommerne
    m.olie.clippingPlanes = snit;
    m.olie.clipIntersection = true;
    const gruppe = new T.Group();

    // ---- Former i xy-planet ----
    const cirkel = (x: number, y: number, r: number) => new T.Path().absarc(x, y, r, 0, Math.PI * 2, true);
    /** Afrundet rektangel om midten: husets, dækslernes og flangens omrids. */
    const afrundet = (hx: number, hy: number, r: number) => {
      const f = new T.Shape();
      f.moveTo(-hx + r, -hy);
      f.lineTo(hx - r, -hy);
      f.absarc(hx - r, -hy + r, r, -Math.PI / 2, 0, false);
      f.lineTo(hx, hy - r);
      f.absarc(hx - r, hy - r, r, 0, Math.PI / 2, false);
      f.lineTo(-hx + r, hy);
      f.absarc(-hx + r, hy - r, r, Math.PI / 2, Math.PI, false);
      f.lineTo(-hx, -hy + r);
      f.absarc(-hx + r, -hy + r, r, Math.PI, 1.5 * Math.PI, false);
      return f;
    };
    /** Den ottetalsformede boring: to cirkler om tandhjulenes centre, der skærer hinanden i midten. */
    const ottetal = (r: number, somHul = true) => {
      const v = Math.atan2(Math.sqrt(r * r - A * A), A); // skæringspunktet set fra venstre centrum
      const pkt: THREE.Vector2[] = [];
      const n = 48;
      for (let i = 0; i <= n; i++) pkt.push(pol(T, A, r, -(Math.PI - v) + (2 * (Math.PI - v) * i) / n)); // højre cirkel, ydersiden
      for (let i = 1; i < n; i++) pkt.push(pol(T, -A, r, v + (2 * (Math.PI - v) * i) / n)); // venstre cirkel, ydersiden
      return somHul ? new T.Path(pkt) : new T.Shape(pkt);
    };
    /** Stadion (to halvcirkler om tandhjulenes centre og to rette stykker): O-ringens rille. */
    const stadionPkt = (r: number, n = 32) => {
      const pkt: THREE.Vector2[] = [];
      for (let i = 0; i <= n; i++) pkt.push(pol(T, A, r, -Math.PI / 2 + (Math.PI * i) / n));
      for (let i = 0; i <= n; i++) pkt.push(pol(T, -A, r, Math.PI / 2 + (Math.PI * i) / n));
      return pkt;
    };
    const skruehuller = (r: number) => [-1, 1].flatMap((sx) => [-1, 1].map((sy) => cirkel(sx * SK_X, sy * SK_Y, r)));
    const stifthuller = () => [cirkel(-STIFT_X, 0, mm(2)), cirkel(STIFT_X, 0, mm(2))];
    /** Prisme langs z fra z0 til z1. */
    const prisme = (form: THREE.Shape, huller: THREE.Path[], z0: number, z1: number, mat: THREE.Material) => {
      // ExtrudeGeometry retter kun hullernes omløbsretning, når den selv vender omridset. Et spejlet omrids går med
      // uret, og så vender hullernes sider forkert, og snitfladerne bliver tegnet, hvor de ikke skal: vend det først.
      const f = T.ShapeUtils.isClockWise(form.getPoints()) ? new T.Shape(form.getPoints(24).reverse()) : form;
      f.holes.push(...huller);
      const geo = new T.ExtrudeGeometry(f, { depth: z1 - z0, bevelEnabled: false, curveSegments: 24 });
      geo.translate(0, 0, z0);
      return new T.Mesh(geo, mat);
    };

    // ---- Tandhjul med tappe. Drivhjulet er ét stykke med drivakslen (som på sprængtegningen), som går ud gennem
    // dækslet med en kile. ----
    const hjulGeo = new T.ExtrudeGeometry(tandhjulForm(T), { depth: 2 * B, bevelEnabled: false });
    hjulGeo.translate(0, 0, -B);
    const lavHjul = (x: number, akselTil: number) => {
      const g = new T.Group();
      g.position.x = x;
      g.add(new T.Mesh(hjulGeo, m.roterende));
      g.add(cylZ(T, AKSEL_R, -BØS_UD, akselTil, m.staal)); // tappene (ikke skåret)
      gruppe.add(g);
      return g;
    };
    const akselEnde = Z_FRONT + AKSEL_UD;
    const driv = lavHjul(-A, akselEnde);
    const med = lavHjul(A, BØS_UD);
    const kile = new T.BoxGeometry(KILE_B, mm(2.5), KILE_L);
    kile.translate(0, AKSEL_R + mm(1), akselEnde - KILE_ENDE - KILE_L / 2);
    driv.add(new T.Mesh(kile, m.staal));

    // ---- Pumpehus: endestykker med boring, skruehuller og O-ringsrille, og i midten to C-formede halvdele med en
    // kanal mellem dem op til portene, som har gevind i husets sider ----
    const fladeR = HJØRNE;
    const omrids = () => afrundet(HUS_X, HUS_Y, fladeR);
    const RILLE = mm(2.3);
    const R_RILLE_UD = R_OR + mm(1.4);
    const R_RILLE_IND = R_OR - mm(1.4);
    for (const s of [1, -1]) {
      // s = 1 foran (mod flangen), s = −1 bagved; z0 < z1 i hvert stykke
      const zz = (a: number, b: number): [number, number] => (s === 1 ? [a, b] : [-b, -a]);
      const forreste = s === 1;
      gruppe.add(prisme(omrids(), [ottetal(R_HUL) as THREE.Path, ...skruehuller(SK_R + mm(0.1))], ...zz(K, forreste ? H - mm(5) : H - RILLE), m.hus));
      if (forreste) gruppe.add(prisme(omrids(), [ottetal(R_HUL) as THREE.Path, ...skruehuller(SK_R + mm(0.1)), ...stifthuller()], ...zz(H - mm(5), H - RILLE), m.hus));
      // Rillen til O-ringen: huset er delt i et stykke uden for rillen og et inden for
      gruppe.add(prisme(omrids(), [new T.Path(stadionPkt(R_RILLE_UD)), ...skruehuller(SK_R + mm(0.1)), ...(forreste ? stifthuller() : [])], ...zz(H - RILLE, H), m.hus));
      gruppe.add(prisme(new T.Shape(stadionPkt(R_RILLE_IND)), [ottetal(R_HUL) as THREE.Path], ...zz(H - RILLE, H), m.hus));
    }
    // Midterstykket: venstre og højre halvdel (spejlet), hver med to skruehuller
    for (const sx of [-1, 1]) {
      const yc = Math.sqrt(R_HUL ** 2 - (A - K) ** 2); // hvor kanalens side møder boringen
      const vc = Math.atan2(yc, A - K);
      const f = new T.Shape();
      const p = (x: number, y: number) => new T.Vector2(sx * x, y);
      const pkt: THREE.Vector2[] = [p(K, -HUS_Y), p(HUS_X - fladeR, -HUS_Y)];
      for (let i = 1; i <= 8; i++) pkt.push(p(HUS_X - fladeR + fladeR * Math.sin((i * Math.PI) / 16), -HUS_Y + fladeR - fladeR * Math.cos((i * Math.PI) / 16)));
      for (let i = 0; i <= 8; i++) pkt.push(p(HUS_X - fladeR + fladeR * Math.cos((i * Math.PI) / 16), HUS_Y - fladeR + fladeR * Math.sin((i * Math.PI) / 16)));
      pkt.push(p(K, HUS_Y), p(K, yc));
      for (let i = 1; i < 40; i++) {
        // boringens yderside: fra kanalen foroven, ud om tandhjulet og tilbage til kanalen forneden
        const u = Math.PI - vc - (2 * (Math.PI - vc) * i) / 40;
        pkt.push(p(A + R_HUL * Math.cos(u), R_HUL * Math.sin(u)));
      }
      pkt.push(p(K, -yc));
      f.setFromPoints(pkt);
      gruppe.add(prisme(f, [cirkel(sx * SK_X, SK_Y, SK_R + mm(0.1)), cirkel(sx * SK_X, -SK_Y, SK_R + mm(0.1))], -K, K, m.hus));
    }
    // Portblokkene med gevindhullerne (udtrukket langs y)
    for (const s of [1, -1]) {
      const f = new T.Shape([new T.Vector2(-K, -K), new T.Vector2(K, -K), new T.Vector2(K, K), new T.Vector2(-K, K)]);
      f.holes.push(cirkel(0, 0, PORT_R));
      const g = new T.ExtrudeGeometry(f, { depth: PORT_DYBDE, bevelEnabled: false, curveSegments: 40 });
      g.rotateX(s === 1 ? -Math.PI / 2 : Math.PI / 2); // udtrækningen peger ud mod ±y
      g.translate(0, s * Y_PORT, 0);
      gruppe.add(new T.Mesh(g, m.hus));
    }

    // ---- Husets O-ringe i rillerne ----
    for (const s of [1, -1]) {
      const sti = new T.CatmullRomCurve3(stadionPkt(R_OR, 24).map((q) => new T.Vector3(q.x, q.y, s * (H - RILLE / 2))), true);
      gruppe.add(new T.Mesh(new T.TubeGeometry(sti, 160, RILLE / 2, 10, true), m.gummi));
    }

    // ---- Lejebøsninger med glidelejer, og den aksiale feltpakning med støtteelement på ydersiden ----
    for (const s of [1, -1]) {
      const z0 = s === 1 ? B + mm(0.02) : -BØS_UD;
      const z1 = s === 1 ? BØS_UD : -B - mm(0.02);
      gruppe.add(prisme(ottetal(R_HUL - mm(0.02), false) as THREE.Shape, [cirkel(-A, 0, R_GLID), cirkel(A, 0, R_GLID)], z0, z1, m.alu));
      for (const x of [-A, A]) {
        const glid = drej(T, [[AKSEL_R, z0 + mm(0.5)], [R_GLID, z0 + mm(0.5)], [R_GLID, z1 - mm(0.5)], [AKSEL_R, z1 - mm(0.5)]], m.bronze);
        glid.position.x = x;
        gruppe.add(glid);
      }
    }
    // Feltpakningen afgrænser trykfeltet på tryksiden (+y): et bånd om hver tap, som går rundt om den yderste ende og
    // mødes i midten, hvor en tunge går ned mod indgrebet. Støtteelementet følger den på ydersiden af feltet.
    const feltSti = (rUd: number, rInd: number, tunge: number, uX: number, uY: number, tY: number, slut: number) => {
      const pkt: [number, number][] = [];
      const bue = (cx: number, r: number, fra: number, til: number, n = 16) => {
        for (let i = 0; i <= n; i++) {
          const v = fra + ((til - fra) * i) / n;
          pkt.push([cx + r * Math.cos(v), r * Math.sin(v)]);
        }
      };
      const vT = Math.acos((A - tunge) / rUd); // hvor ydre bue møder tungen
      bue(-A, rUd, Math.PI + slut, vT); // drivsiden, ydre bue: fra sugesiden rundt om enden og over toppen
      pkt.push([-tunge, tY], [tunge, tY]); // tungen ned mod indgrebet
      bue(A, rUd, Math.PI - vT, -slut); // medløbersiden, ydre bue
      bue(A, rInd, -slut, Math.PI); // indre bue tilbage om tappen
      pkt.push([uX, uY], [-uX, uY]); // under tungen
      bue(-A, rInd, 0, Math.PI + slut); // drivsiden, indre bue
      return pkt;
    };
    const ring = (pkt: [number, number][], z: number, r: number, mat: THREE.Material) => {
      const sti = new T.CatmullRomCurve3(pkt.map(([x, y]) => new T.Vector3(x, y, z)), true, 'centripetal');
      return new T.Mesh(new T.TubeGeometry(sti, 240, r, 8, true), mat);
    };
    for (const s of [1, -1]) {
      const z = s * (H - mm(0.6));
      gruppe.add(ring(feltSti(mm(15.9), mm(12.5), mm(1.5), mm(3), -mm(4.5), -mm(3), 0.95), z, mm(0.55), m.gummi));
      gruppe.add(ring(feltSti(mm(17.1), mm(11.3), mm(0.4), mm(4.2), -mm(5.7), -mm(1.9), 1.02), z, mm(0.45), m.plast));
    }

    // ---- Forreste dæksel: krop bag flangen, flange med bolthuller, boring til tætningen og centreringskrave ----
    const flange = () => afrundet(FL_X, FL_Y, FL_R);
    const bolthuller = () => [-1, 1].flatMap((bx) => [-1, 1].map((by) => cirkel(bx * BOLT_X, by * BOLT_Y, BOLT_R)));
    const R_GENNEM = AKSEL_R + mm(0.6);
    const R_TÆT_BOR = mm(15); // boringen til akseltætningen (Ø30)
    const gevind = () => skruehuller(SK_R + mm(0.05)); // skruerne går i gevind i dækslet
    gruppe.add(prisme(omrids(), [cirkel(-A, 0, R_GENNEM), ...gevind(), ...stifthuller()], H, H + mm(4), m.hus));
    gruppe.add(prisme(flange(), [cirkel(-A, 0, R_GENNEM), ...bolthuller(), ...gevind(), ...stifthuller()], H + mm(4), Z_TÆT, m.hus));
    gruppe.add(prisme(flange(), [cirkel(-A, 0, R_TÆT_BOR), ...bolthuller(), ...gevind()], Z_TÆT, Z_FRONT, m.hus));
    const krave = drej(T, [
      [R_TÆT_BOR, Z_FRONT], [KRAVE_R, Z_FRONT], [KRAVE_R, Z_FRONT + KRAVE_T], [R_TÆT_BOR, Z_FRONT + KRAVE_T],
      [R_TÆT_BOR, Z_SIKR + mm(1.25)], [R_TÆT_BOR + mm(0.7), Z_SIKR + mm(1.25)], [R_TÆT_BOR + mm(0.7), Z_SIKR - mm(0.05)], [R_TÆT_BOR, Z_SIKR - mm(0.05)],
    ], m.hus);
    krave.position.x = -A;
    gruppe.add(krave);

    // ---- Akseltætning (læbetætning 18 × 30 × 7): gummi med stålkerne, tætningslæbe mod olien, ringfjeder og
    // støvlæbe mod luften. Profilet er i mm fra tætningens inderside (z = 0) ----
    const tp = (r: number, z: number): [number, number] => [mm(r), Z_TÆT + mm(z)];
    const tætning = new T.Group();
    tætning.position.x = -A;
    tætning.add(drej(T, [
      tp(15, 7), tp(15, 0.5), tp(14.5, 0), tp(14.4, 0), tp(14.4, 6.4), tp(12.5, 6.4), tp(12.5, 5.9), tp(13.9, 5.9), tp(13.9, 0),
      tp(13.5, 0), tp(13.5, 4.5), tp(12.2, 4.5), tp(11, 1.3), tp(10.3, 0.6), tp(9, 1.4), tp(9.6, 2.6), tp(10, 5), tp(9.2, 6.2), tp(9.6, 7),
    ], m.gummi));
    tætning.add(drej(T, [tp(13.9, 0), tp(14.4, 0), tp(14.4, 6.4), tp(12.5, 6.4), tp(12.5, 5.9), tp(13.9, 5.9)], m.staalSnit)); // stålkernen
    tætning.add(oring(T, mm(12.1), mm(0.55), Z_TÆT + mm(2.6), m.fjeder)); // ringfjederen
    gruppe.add(tætning);

    // ---- Sikringsring i rillen foran tætningen: åben ring med to øjne (formen antaget efter DIN 472) ----
    const sikr = new T.Shape();
    const [rU, rI, rØ, gab, øje] = [mm(15.6), mm(13.3), mm(10.8), 0.12, 0.32];
    const vG = -Math.PI / 2; // åbningen vender nedad
    sikr.absarc(0, 0, rU, vG + gab, vG + 2 * Math.PI - gab, false);
    sikr.absarc(0, 0, rØ, vG + 2 * Math.PI - gab, vG + 2 * Math.PI - gab - øje, true);
    sikr.absarc(0, 0, rI, vG + 2 * Math.PI - gab - øje, vG + gab + øje, true);
    sikr.absarc(0, 0, rØ, vG + gab + øje, vG + gab, true);
    for (const v of [vG + gab + øje / 2, vG + 2 * Math.PI - gab - øje / 2]) sikr.holes.push(cirkel(mm(12) * Math.cos(v), mm(12) * Math.sin(v), mm(0.7)));
    const sikrGeo = new T.ExtrudeGeometry(sikr, { depth: mm(1.2), bevelEnabled: false, curveSegments: 48 });
    sikrGeo.translate(-A, 0, Z_SIKR);
    gruppe.add(new T.Mesh(sikrGeo, m.fjeder));

    // ---- Styrestifter mellem huset og det forreste dæksel ----
    for (const x of [-STIFT_X, STIFT_X]) {
      const stift = cylZ(T, mm(2), H - mm(5), H + mm(5), m.staalSnit);
      stift.position.x = x;
      gruppe.add(stift);
    }

    // ---- Bageste dæksel og de fire Torx-skruer (antallet fra sprængtegningen) ----
    gruppe.add(prisme(omrids(), skruehuller(SK_R + mm(0.1)), Z_BAG_FLADE, -H, m.hus));
    const torx = new T.Path();
    for (let i = 0; i <= 48; i++) {
      const v = (i * 2 * Math.PI) / 48;
      const r = mm(2.4) + mm(0.45) * Math.cos(6 * v);
      if (i === 0) torx.moveTo(r * Math.cos(v), r * Math.sin(v));
      else torx.lineTo(r * Math.cos(v), r * Math.sin(v));
    }
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        const skrue = new T.Group();
        skrue.position.set(sx * SK_X, sy * SK_Y, 0);
        skrue.add(cylZ(T, SK_R, Z_BAG_FLADE, H + mm(11), m.staalSnit)); // skaftet går ind i det forreste dæksels gevind
        skrue.add(cylZ(T, mm(8), Z_HOVED + mm(2.5), Z_BAG_FLADE, m.staalSnit));
        const hoved = new T.Shape().absarc(0, 0, mm(8), 0, Math.PI * 2, false);
        hoved.holes.push(torx);
        const hovedGeo = new T.ExtrudeGeometry(hoved, { depth: mm(2.5), bevelEnabled: false, curveSegments: 32 });
        hovedGeo.translate(0, 0, Z_HOVED);
        skrue.add(new T.Mesh(hovedGeo, m.staalSnit));
        gruppe.add(skrue);
      }
    }

    // Rør på portene (ikke i databladet)
    const rør = (op: boolean) => {
      const r = cylZ(T, PORT_R, HUS_Y, HUS_Y + 1.1, m.hus, PORT_R - mm(2.5));
      r.rotation.x = op ? -Math.PI / 2 : Math.PI / 2;
      gruppe.add(r);
    };
    rør(false);
    rør(true);

    const p1 = manometer(T, m, new T.Vector3(-PORT_R, -HUS_Y - 0.7, 0), new T.Vector3(-1, 0, 0), new T.Vector3(0, 0, 1), 3);
    const p2 = manometer(T, m, new T.Vector3(-PORT_R, HUS_Y + 0.7, 0), new T.Vector3(-1, 0, 0), new T.Vector3(0, 0, 1), 3);
    gruppe.add(p1.gruppe, p2.gruppe);

    // Olie i tandlommerne: én skive pr. tandmellemrum, vist kun mens lommen er lukket af husets væg
    const olie = new T.Group();
    const lommeGeo = new T.ExtrudeGeometry(lommeForm(T), { depth: 2 * B - 0.04, bevelEnabled: false });
    lommeGeo.translate(0, 0, -B + 0.02);
    const lommer: { mesh: THREE.Mesh; venstre: boolean; v0: number }[] = [];
    for (const venstre of [true, false]) {
      for (let k = 0; k < Z; k++) {
        const mesh = new T.Mesh(lommeGeo, m.olie);
        mesh.position.x = venstre ? -A : A;
        olie.add(mesh);
        // Lommeformen ligger midt i et tandmellemrum i hjulets eget koordinatsystem (tænder ved k·P)
        lommer.push({ mesh, venstre, v0: (k + 0.5) * P });
      }
    }
    gruppe.add(olie);

    // Olien som strømbånd: ind forneden, rundt langs ydersiden af hvert tandhjul og ud foroven. Blå, så længe
    // olien er på sugesiden og i lommerne; guld, når lommen åbner mod tryksiden.
    const Y_RØR = HUS_Y + 1.1;
    const kurver: [number, number, number][][] = [];
    for (const venstre of [true, false]) {
      for (const [r, z] of [[RF + 0.07, -B * 0.4], [RA - 0.06, B * 0.4]] as const) {
        const cx = venstre ? -A : A;
        const x0 = (venstre ? -1 : 1) * PORT_R * 0.45;
        const pk: [number, number, number][] = [[x0, -Y_RØR, z], [x0, -HUS_Y, z]];
        for (let i = 0; i <= 20; i++) {
          const s = i / 20;
          const v = venstre ? -(Math.PI - V_MØDE) - s * 2 * V_MØDE : -V_MØDE + s * 2 * V_MØDE;
          pk.push([cx + r * Math.cos(v), r * Math.sin(v), z]);
        }
        pk.push([x0, HUS_Y, z], [x0, Y_RØR, z]);
        kurver.push(pk);
      }
    }
    const strøm = strømbånd(T, kurver, { start: TRYKFARVER.lav, midt: TRYKFARVER.lav, slut: TRYKFARVER.høj, midtVed: 0.78, radius: 0.11, fart: 0.11, antal: 80, opacitet: 1 });
    gruppe.add(strøm.gruppe);

    // Ankre for de indre dele ligger i snitfladerne (y = 0 foran, eller z = 0 foroven), så de kan ses
    const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
    const ankre = {
      drivhjul: v(-A, (AKSEL_R + RF) / 2, 0),
      medlober: v(A, (AKSEL_R + RF) / 2, 0),
      hus: v(HUS_X, -0.6, -0.5),
      daeksel: v(-FL_X + 0.3, 0, Z_FRONT - FL_T / 2),
      bagdaeksel: v(HUS_X, -0.5, (Z_BAG_FLADE - H) / 2),
      sugeside: v(0, -HUS_Y - 0.25, 0),
      trykside: v(0, HUS_Y + 0.25, 0),
      aksel: v(-A - AKSEL_R, 0, akselEnde - 0.5), // på siden, væk fra kilen
      akseltaetning: v(-A + mm(12.5), 0, Z_TÆT + mm(5)),
      sikringsring: v(-A + mm(14.4), 0, Z_SIKR + mm(0.6)),
      glideleje: v(A + (AKSEL_R + R_GLID) / 2, 0, (B + BØS_UD) / 2),
      bosning: v(A + mm(14.5), 0, (B + BØS_UD) / 2),
      feltpakning: v(A + mm(15.9), 0, H - mm(0.6)),
      stotte: v(A + mm(17.1), 0, H - mm(0.6)),
      husringe: v(A + R_OR, 0, H - RILLE / 2),
      styrestift: v(STIFT_X, 0, H),
      skruer: v(SK_X, SK_Y, 0),
      p1: p1.midt,
      p2: p2.midt,
      qV: v(0, HUS_Y + 0.9, 0),
      lommer: v(A + ((RF + RA) / 2) * Math.cos(0.6), ((RF + RA) / 2) * Math.sin(0.6), 0),
      indgreb: v(0, 0.05, 0),
      lakage: v(A + R_HUL * Math.cos(1), R_HUL * Math.sin(1), 0),
      n: v(-A, -AKSEL_R, akselEnde - 0.1),
      Vg: v(A + 0.3, 0.3, 0),
      eta: v(HUS_X, 0.5, -0.5),
    };

    return {
      gruppe,
      ankre,
      lagObjekter: { tryk: [strøm.gruppe, olie] },
      kamera: { position: [4.2, 5.4, 7.6], mål: [0, -0.1, 0.4] },
      opdater(t) {
        const th = OMEGA * t;
        driv.rotation.z = -th; // drivhjulet drejer med uret set mod akslen
        med.rotation.z = th + P / 2; // medløberen mod uret, forskudt en halv deling
        for (const l of lommer) {
          const vl = l.venstre ? -th + l.v0 : th + P / 2 + l.v0;
          l.mesh.rotation.z = vl;
          const fraYderside = l.venstre ? norm(vl - Math.PI) : norm(vl);
          l.mesh.visible = Math.abs(fraYderside) < V_MØDE - 0.05;
        }
        strøm.opdater(t);
      },
    };
  },
};

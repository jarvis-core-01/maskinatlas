// Sædeventil (bælgventil) KSB BOA-H i vinkelform, PN 16, EN-GJL-250, DN 125, med V-port-kegle til drøvling, tegnet
// efter KSB's type series booklet 7150.1/23-EN: de ydre mål fra tabel 7 (s. 10, fig. 3.2), delene og deres rækkefølge
// fra snittegningen og styklisten (fig. 1 og tabel 6, s. 6–7). Snittegningen gælder for alle størrelser, så det indre
// er skaleret efter den; det står i kilde.antaget.
// bygBoaH bygger ventilen; den bruges både her og af centrifugalpumpen, der har ventilen på trykflangen. Ventilens
// midte (skæringen mellem ind- og udløbets akser) ligger i origo: indløbet vender ned (−y), udløbet mod −x og spindlen
// op (+y). Forsiden (z > 0) er skåret væk, så snittet går gennem både ind- og udløb som på KSB's snittegning. Runde
// dele drejes om spindlen med kile; spindel, bolte og stift vises hele.
import type * as THREE from 'three';
import { cylZ, drej, materialer, sekskant, strømbånd, TRYKFARVER, type Kile, type Materialer } from './dele';
import type { Bilag, Del, Komponent, Label, Model } from './typer';

// Fra bookletten (tabel 7, s. 10, PN 16, EN-GJL-250, række DN 125; fig. 3.2 = vinkelventil). Mål i mm.
const L2 = 200; // l_2: ventilens midte → hver flanges anlægsflade (ind- og udløb)
const H2 = 316; // h_2: udløbets centerlinje → toppen af håndhjul og hætte
const D1 = 250; // d_1: håndhjulets diameter
const D2 = 86; // d_2: overstykkets hals
const D = 250; // D: flangens ydre diameter
const C = 26; // C: flangens tykkelse
// k = 210 og 8 × Ø19 (boltcirkel og huller) er ikke tegnet: flangerne vises uden bolte, som pumpens egne flanger.
const DN = 125;

// Antaget (ikke i bookletten). Det indre er skaleret efter snittegningen (fig. 1, s. 6). Mål i mm fra ventilens midte
// (v opad langs spindlen).
const R_DN = DN / 2; // ind- og udløbets boring: antaget lig DN (bookletten oplyser kun DN)
const LØFT = 25; // keglens løft over sædet: ventilen er vist delvist åben, så den drøvler
const GAB = 0.8; // halv vinkel (rad) af hullet i husets væg, hvor udløbet går ud

/**
 * Lukket skalstykke om z (en "finger" på V-port-keglens skørt): bredest foroven, smallest forneden, så hullerne
 * mellem fingrene bliver V-formede. Lukket mesh, så snitfladen kan lukkes, når planerne skærer det.
 */
function skalstykke(T: typeof THREE, rInd: number, rUd: number, z0: number, z1: number, midt: number, halvTop: number, halvBund: number, mat: THREE.Material) {
  const n = 8;
  const pos: number[] = [];
  const p = (ude: boolean, i: number, j: number) => {
    const z = z0 + ((z1 - z0) * i) / n;
    const h = halvBund + ((halvTop - halvBund) * i) / n;
    const a = midt - h + (2 * h * j) / n;
    const r = ude ? rUd : rInd;
    return [r * Math.cos(a), r * Math.sin(a), z];
  };
  const firkant = (a: number[], b: number[], c: number[], d: number[]) => {
    for (const w of [a, b, c, a, c, d]) pos.push(w[0], w[1], w[2]);
  };
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      firkant(p(true, i, j), p(true, i, j + 1), p(true, i + 1, j + 1), p(true, i + 1, j)); // yderside
      firkant(p(false, i, j), p(false, i + 1, j), p(false, i + 1, j + 1), p(false, i, j + 1)); // inderside
    }
    firkant(p(false, i, 0), p(true, i, 0), p(true, i + 1, 0), p(false, i + 1, 0)); // den ene side
    firkant(p(false, i, n), p(false, i + 1, n), p(true, i + 1, n), p(true, i, n)); // den anden side
  }
  for (let j = 0; j < n; j++) {
    firkant(p(false, 0, j), p(false, 0, j + 1), p(true, 0, j + 1), p(true, 0, j)); // bund
    firkant(p(false, n, j), p(true, n, j), p(true, n, j + 1), p(false, n, j + 1)); // top
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  return new T.Mesh(geo, mat);
}

/**
 * Bygger ventilen med materialerne m i skalaen mm (mm → enheder). Midten ligger i origo (se øverst). Returnerer
 * gruppen, ankrene til ventilens labels (ventil_* og droevling), strømbåndet gennem ventilen og tilslutningerne.
 */
export function bygBoaH(T: typeof THREE, m: Materialer, mm: (x: number) => number) {
  const gruppe = new T.Group();
  // vz: spindlen langs lokal z (verdens y); lokal y = verdens −z, så kilen [π, 2π] fjerner forsiden
  const vz = new T.Group();
  vz.rotation.x = -Math.PI / 2;
  // vx: udløbet langs lokal z (verdens −x); lokal x = verdens +z, så kilen [−π/2, π/2] fjerner forsiden
  const vx = new T.Group();
  vx.rotation.y = -Math.PI / 2;
  gruppe.add(vz, vx);
  const FOR: Kile = [Math.PI, 2 * Math.PI];
  const vp = (pkt: [number, number][]) => pkt.map(([r, v]) => [mm(r), mm(v)] as [number, number]);
  const vdr = (pkt: [number, number][], mat: THREE.Material, kile: Kile = FOR) => drej(T, vp(pkt), mat, { kile });
  const FL = D / 2; // flangens radius
  // Ventilhus (100): indløbsflange og hals, sæde og kammer under udløbet …
  const vHus = new T.Group();
  vHus.add(vdr([
    [R_DN, -L2], [FL, -L2], [FL, -L2 + C], [75, -L2 + C], [75, -112], [97, -84], [97, -63], [85, -63],
    [85, -70], [72, -70], [72, -84], [R_DN, -84],
  ], m.hus));
  // … væggen ud for udløbet med et hul, hvor udløbet går ud (vinklen π er verdens −x) …
  vHus.add(vdr([[85, -63], [97, -63], [97, 63], [85, 63]], m.hus, [Math.PI - GAB, 2 * Math.PI]));
  // … kammerets top med flangen til overstykket …
  vHus.add(vdr([[85, 63], [97, 63], [110, 76], [128, 76], [128, 92], [85, 92]], m.hus));
  // … og udløbsgrenen med flange (i vx, langs udløbet)
  vx.add(drej(T, vp([[R_DN, 80], [95, 80], [75, 112], [75, L2 - C], [FL, L2 - C], [FL, L2], [R_DN, L2]]), m.hus, { kile: [-Math.PI / 2, Math.PI / 2] }));
  // Sædering (515)
  const vSaede = vdr([[60, -84], [72, -84], [72, -70], [60, -70]], m.staalSnit);
  // V-port-kegle (350): skive med nav og et skørt med tre fingre ned i sædet; kærvstift (561) gennem nav og spindel
  const kegleBund = -70 + LØFT;
  const vKegle = new T.Group();
  vKegle.add(vdr([
    [11.5, kegleBund], [70, kegleBund], [70, kegleBund + 10], [40, kegleBund + 18], [28, kegleBund + 25],
    [28, kegleBund + 35], [11.5, kegleBund + 35],
  ], m.staalSnit));
  vKegle.add(vdr([[49, kegleBund - 7], [58, kegleBund - 7], [58, kegleBund], [49, kegleBund]], m.staalSnit));
  for (const midt of [Math.PI / 6, (5 * Math.PI) / 6, (3 * Math.PI) / 2]) {
    vKegle.add(skalstykke(T, mm(49), mm(58), mm(kegleBund - 45), mm(kegleBund - 7), midt, Math.PI / 3, Math.PI / 9, m.staalSnit));
  }
  const stift = cylZ(T, mm(3), -mm(26), mm(26), m.staal);
  stift.rotation.y = Math.PI / 2; // tværs gennem navet langs lokal x
  stift.position.z = mm(kegleBund + 25);
  vKegle.add(stift);
  // Spindel (200): fra keglens nav op gennem bælg, pakdåse og spindelmøtrik
  const vSpindel = cylZ(T, mm(11), mm(kegleBund + 5), mm(300), m.staal);
  // Bælg (442) mellem keglens nav og svejseringen (401), som ligger i samlingen mellem hus og overstykke (antaget)
  const bælgFra = kegleBund + 35;
  const bælgTil = 92;
  const bYdre: [number, number][] = [];
  const bIndre: [number, number][] = [];
  for (let i = 0; i <= 56; i++) {
    const hv = bælgFra + ((bælgTil - bælgFra) * i) / 56;
    const r = 26 + 5 * Math.sin((2 * Math.PI * 14 * i) / 56);
    bYdre.push([r + 0.8, hv]);
    bIndre.unshift([r - 0.8, hv]);
  }
  const vBælg = new T.Group();
  vBælg.add(vdr([...bYdre, ...bIndre], m.fjeder));
  vBælg.add(vdr([[16, 92], [86, 92], [86, 94], [16, 94]], m.staalSnit)); // svejsering, klemt i samlingen inden for pakningsringen
  // Pakningsring (411) mellem hus og overstykke
  const vPakning = vdr([[88, 92], [120, 92], [120, 94], [88, 94]], m.pakning);
  // Overstykke (161): flange, rummet til bælgen og halsen (d_2) med pakdåsen i toppen
  const halsR = D2 / 2;
  const vOverstykke = vdr([
    [38, 94], [128, 94], [128, 112], [60, 112], [halsR, 130], [halsR, 225], [28, 225], [28, 175], [38, 175],
  ], m.hus);
  // Sekskantbolte (901.1) mellem overstykke og hus: dem på bagsiden og i snitplanet (forsidens er skåret væk)
  const vBolte = new T.Group();
  for (const a of [0, Math.PI / 2, Math.PI]) {
    const b = new T.Group();
    b.add(cylZ(T, mm(8), mm(78), mm(112), m.staal), sekskant(T, mm(12), mm(112), mm(122), m.staal));
    b.position.set(mm(112) * Math.cos(a), mm(112) * Math.sin(a), 0);
    vBolte.add(b);
  }
  // Pakdåse: trykring (474), pakningsringe (461), pakdåsering (454) og pakdåseskrue (45-6)
  const vPakdåse = new T.Group();
  vPakdåse.add(vdr([[11.5, 175], [28, 175], [28, 180], [11.5, 180]], m.staalSnit));
  for (const v0 of [180, 187, 194]) vPakdåse.add(vdr([[11.5, v0], [28, v0], [28, v0 + 6.6], [11.5, v0 + 6.6]], m.kul));
  vPakdåse.add(vdr([[11.5, 201], [28, 201], [28, 208], [11.5, 208]], m.staalSnit));
  vPakdåse.add(vdr([[11.5, 208], [28, 208], [28, 226], [11.5, 226]], m.staalSnit));
  // Spindelmøtrik (925) med trykleje (314), ring (500.1) og låsering (932)
  const vMøtrik = new T.Group();
  vMøtrik.add(vdr([[11.5, 226], [24, 226], [24, 266], [11.5, 266]], m.staalSnit));
  vMøtrik.add(vdr([[24, 226], [36, 226], [36, 232], [24, 232]], m.lejeSnit));
  vMøtrik.add(vdr([[24, 232], [34, 232], [34, 235], [24, 235]], m.staalSnit));
  vMøtrik.add(vdr([[24, 262], [27, 262], [27, 265], [24, 265]], m.fjeder));
  // Håndhjul (961, aluminium): nav på spindelmøtrikken, eger og krans (d_1). Ikke-stigende: det står i samme højde.
  const hjulR = D1 / 2;
  const vHåndhjul = new T.Group();
  vHåndhjul.add(vdr([[24, 252], [36, 252], [36, 292], [24, 292]], m.alu));
  vHåndhjul.add(vdr([[hjulR - 20, 270], [hjulR, 272], [hjulR, 286], [hjulR - 20, 288]], m.alu));
  for (const a of [0, Math.PI / 2, Math.PI]) {
    const eger = new T.Mesh(new T.BoxGeometry(mm(hjulR - 20 - 36), mm(14), mm(10)), m.alu);
    eger.position.set(mm((hjulR - 20 + 36) / 2) * Math.cos(a), mm((hjulR - 20 + 36) / 2) * Math.sin(a), mm(279));
    eger.rotation.z = a;
    vHåndhjul.add(eger);
  }
  // Hætte med vandringsstop (580.1, plast) med skrueprop (903) og prop (916) på navet; toppen er h_2
  const vHætte = new T.Group();
  vHætte.add(vdr([[0.01, 266], [22, 266], [22, H2 - 4], [18, H2], [0.01, H2]], m.plast));
  vHætte.add(vdr([[0.01, H2], [8, H2], [8, H2 + 2], [0.01, H2 + 2]], m.staalSnit));
  vHætte.add(vdr([[8, H2 - 6], [14, H2 - 6], [14, H2], [8, H2]], m.gummi));
  // Låseanordning (914.1 unbrakoskrue og 920.2 møtrik) på overstykkets hals, på siden mod indløbets side (+x)
  const vLås = new T.Group();
  const skrue = cylZ(T, mm(4), mm(halsR - 8), mm(halsR + 14), m.staal);
  skrue.rotation.y = Math.PI / 2;
  const skruehoved = cylZ(T, mm(7), mm(halsR + 14), mm(halsR + 22), m.staal);
  skruehoved.rotation.y = Math.PI / 2;
  const låsemøtrik = sekskant(T, mm(8), mm(halsR + 2), mm(halsR + 8), m.staal);
  låsemøtrik.rotation.y = Math.PI / 2;
  vLås.add(skrue, skruehoved, låsemøtrik);
  vLås.position.z = mm(150);
  vz.add(vHus, vSaede, vKegle, vSpindel, vBælg, vPakning, vOverstykke, vBolte, vPakdåse, vMøtrik, vHåndhjul, vHætte, vLås);

  // Væsken: op gennem sædet, ud mellem keglens fingre og ud af udløbet. Trykket falder over ventilen, så farven går
  // fra guld mod turkis. Tre baner side om side (k = −1, 0, 1), som fortsætter pumpens baner i trykstudsen.
  const kurver: [number, number, number][][] = [-1, 0, 1].map((k) => {
    const z = -k * mm(16.4);
    const y = k * mm(30);
    return [
      [k * mm(26.3), -mm(L2), z], [k * mm(13.1), -mm(120), z], [k * mm(6.6), -mm(85), z],
      [-mm(66), -mm(52), z], [-mm(100), y - mm(10), z], [-mm(L2), y, z], [-mm(L2) - mm(52.6), y, z],
    ];
  });
  const strøm = strømbånd(T, kurver, { start: TRYKFARVER.høj, slut: TRYKFARVER.midt, midtVed: 0.5, radius: mm(15.3), fart: 0.25, antal: 50, opacitet: 0.9 });
  gruppe.add(strøm.gruppe);

  gruppe.updateMatrixWorld(true);
  /** Punkt i ventilens snitflade: x i mm langs udløbets akse (mod indløbets side positiv), h i mm over midten. */
  const vv = (x: number, h: number) => vz.localToWorld(new T.Vector3(mm(x), 0, mm(h)));
  const ankre: Record<string, THREE.Vector3> = {
    ventil_hus: vv(97, -20),
    ventil_saede: vv(66, -77),
    ventil_kegle: vv(55, -70 + LØFT + 5),
    ventil_spindel: vv(11, 150),
    ventil_baelg: vv(-27, 45),
    ventil_pakning: vv(-104, 93),
    ventil_overstykke: vv(-40, 160),
    ventil_bolte: vv(112, 122),
    ventil_pakdaase: vv(-20, 190),
    ventil_moetrik: vv(-18, 246),
    ventil_haandhjul: vv(hjulR - 10, 288),
    ventil_haette: vv(-11, H2),
    ventil_laas: vv(halsR + 22, 150),
    droevling: vv(-40, -70 + LØFT - 10),
  };
  const tilslutninger = {
    ind: { punkt: new T.Vector3(0, -mm(L2), 0), retning: new T.Vector3(0, -1, 0), dn: DN },
    ud: { punkt: new T.Vector3(-mm(L2), 0, 0), retning: new T.Vector3(-1, 0, 0), dn: DN },
  };
  return { gruppe, ankre, strøm, tilslutninger };
}

/** KSB's booklet: kilden til ventilen her og bilag til centrifugalpumpen. */
export const BOA_H_BOOKLET: Omit<Bilag, 'brugtTil'> = {
  titel: 'Globe Valve BOA-H – Type Series Booklet (bellows-type globe valves to DIN/EN)',
  udgiver: 'KSB',
  udgave: '7150.1/23-EN',
  url: 'https://live-commerce-proxy-e2e-sales.ksb.com/rest/v2/ksb/users/anonymous/odata/disfile?application=PDF&documentType=YTO&documentNumber=7150.1&documentPart=EN&documentVersion=23&checksum=c4de732a334370ed387ac04370acf61a4caa1fbe19e5ff96e44a53eb3be22380&salesOrg=5052&extension=PDF&mimetype=application%2Fpdf',
};

/** Ventilens dele efter styklisten (tabel 6), variant EN-GJL-250 med V-port-kegle. */
export const BOA_H_DELE: Del[] = [
  { navn: 'Ventilhus', label: 'ventil_hus' },
  { navn: 'Sædering', label: 'ventil_saede' },
  { navn: 'V-port-kegle', label: 'ventil_kegle' },
  { navn: 'Kærvstift', label: 'ventil_kegle' },
  { navn: 'Spindel', label: 'ventil_spindel' },
  { navn: 'Bælg', label: 'ventil_baelg' },
  { navn: 'Svejsering', label: 'ventil_baelg' },
  { navn: 'Pakningsring', label: 'ventil_pakning' },
  { navn: 'Overstykke', label: 'ventil_overstykke' },
  { navn: 'Sekskantbolte', label: 'ventil_bolte' },
  { navn: 'Trykring', label: 'ventil_pakdaase' },
  { navn: 'Pakdåsepakning', label: 'ventil_pakdaase' },
  { navn: 'Pakdåsering', label: 'ventil_pakdaase' },
  { navn: 'Pakdåseskrue', label: 'ventil_pakdaase' },
  { navn: 'Spindelmøtrik', label: 'ventil_moetrik' },
  { navn: 'Trykleje', label: 'ventil_moetrik' },
  { navn: 'Ring', label: 'ventil_moetrik' },
  { navn: 'Låsering', label: 'ventil_moetrik' },
  { navn: 'Håndhjul', label: 'ventil_haandhjul' },
  { navn: 'Hætte med vandringsstop', label: 'ventil_haette' },
  { navn: 'Skrueprop', label: 'ventil_haette' },
  { navn: 'Prop', label: 'ventil_haette' },
  { navn: 'Unbrakoskrue (låseanordning)', label: 'ventil_laas' },
  { navn: 'Møtrik (låseanordning)', label: 'ventil_laas' },
];

/** Ventilens labels i laget "dele", fordelt på to grupper (højst otte labels i hver). */
export function boaHLabels(husOgKegle: string, overstykke: string): Label[] {
  return [
    { id: 'ventil_hus', lag: 'dele', gruppe: husOgKegle, navn: 'Ventilhus', def: 'Ventilens støbte hus i vinkelform: væsken kommer ind fra neden, løber op gennem sædet og ud til siden. Vinkelformen sparer en rørbøjning, og med V-port-keglen kan ventilen bruges til at drøvle flowet.' },
    { id: 'ventil_saede', lag: 'dele', gruppe: husOgKegle, navn: 'Ventilsæde', def: 'Den udskiftelige sædering af rustfrit stål i ventilhuset. Keglen lukker mod den, når ventilen er lukket. Bliver sædet ridset eller eroderet af væske med høj fart, kan ventilen ikke længere lukke tæt.' },
    { id: 'ventil_kegle', lag: 'dele', gruppe: husOgKegle, navn: 'V-port-kegle', def: 'Keglen har et skørt med V-formede åbninger, der stikker ned i sædet. Jo mere ventilen åbnes, jo større bliver åbningen, så flowet kan reguleres fint også ved lille åbning. En kærvstift holder keglen fast på spindlen.' },
    { id: 'ventil_spindel', lag: 'dele', gruppe: husOgKegle, navn: 'Ventilspindel', def: 'Spindlen forbinder håndhjulet med keglen. Håndhjulet drejer spindelmøtrikken, og gevindet skruer spindlen og keglen op eller ned.' },
    { id: 'ventil_baelg', lag: 'dele', gruppe: husOgKegle, navn: 'Bælg', def: 'En foldet bælg af rustfrit stål mellem keglen og overstykket. Den tætner spindlen helt, så væsken ikke kan sive ud langs den, og den følger med op og ned som en harmonika.' },
    { id: 'ventil_pakning', lag: 'dele', gruppe: husOgKegle, navn: 'Pakningsring', def: 'Den flade pakning mellem ventilhuset og overstykket, der tætner samlingen, når boltene er spændt.' },
    { id: 'ventil_overstykke', lag: 'dele', gruppe: overstykke, navn: 'Overstykke', def: 'Låget på ventilhuset. Det holder bælgen, pakdåsen og spindelmøtrikken og kan tages af, så kegle og sæde kan efterses.' },
    { id: 'ventil_bolte', lag: 'dele', gruppe: overstykke, navn: 'Overstykkets bolte', def: 'Sekskantbolte, der spænder overstykket fast på ventilhuset med pakningsringen imellem.' },
    { id: 'ventil_pakdaase', lag: 'dele', gruppe: overstykke, navn: 'Pakdåse', def: 'Pakningsringe om spindlen i toppen af overstykket med en trykring under og en pakdåsering og en pakdåseskrue over. Skruen trykker ringene sammen. Pakdåsen er en ekstra sikkerhed, hvis bælgen bliver utæt.' },
    { id: 'ventil_moetrik', lag: 'dele', gruppe: overstykke, navn: 'Spindelmøtrik', def: 'Møtrikken i toppen af overstykket, som håndhjulet sidder på. Den drejer i et trykleje og holdes på plads af en låsering, så håndhjulet bliver i samme højde, mens spindlen skruer sig op og ned.' },
    { id: 'ventil_haandhjul', lag: 'dele', gruppe: overstykke, navn: 'Håndhjul', def: 'Med håndhjulet åbnes og lukkes ventilen. Det er ikke-stigende: det bliver i samme højde, mens spindlen og keglen skruer sig op og ned indeni.' },
    { id: 'ventil_haette', lag: 'dele', gruppe: overstykke, navn: 'Hætte med vandringsstop', def: 'Hætten på håndhjulets nav med et vandringsstop, der begrænser, hvor langt ventilen kan åbnes. Under hætten sidder en skrueprop og en prop.' },
    { id: 'ventil_laas', lag: 'dele', gruppe: overstykke, navn: 'Låseanordning', def: 'En unbrakoskrue med møtrik på overstykkets hals. KSB kalder den en låseanordning: med den kan ventilen låses i en stilling, så drøvlingen ikke ændres ved et uheld.' },
  ];
}

/** Det antagne ved ventilen (står også i centrifugalpumpens kilde, hvor ventilen sidder på trykflangen). */
export const BOA_H_ANTAGET = [
  'Ventilens indre (sæde, kegle, bælg, svejsering, pakdåse, spindelmøtrik og overstykkets indre) er skaleret efter KSB’s snittegning, som gælder for alle størrelser; ind- og udløbets boring er sat lig DN; antallet af bolte mellem hus og overstykke og låseanordningens placering på halsen er antaget',
  'Keglen er vist delvist åben, så ventilen drøvler',
];

const VENTIL = 'Ventilhus og kegle';
const OVERSTYKKE = 'Overstykke og håndhjul';

export const saedeventil: Komponent = {
  id: 'saedeventil',
  titel: 'Sædeventil',
  beskrivelse: 'Sædeventil med bælg i vinkelform, skåret op som på en snittegning: hus, sæde, kegle, spindel, bælg, pakdåse, overstykke og håndhjul – og hvor trykket falder, når ventilen drøvler.',
  fag: 'Centrifugalpumper',
  kilde: {
    ...BOA_H_BOOKLET,
    model: 'BOA-H, vinkelform, PN 16, EN-GJL-250, DN 125, med V-port-kegle',
    maal: [
      'Centermålet fra ventilens midte til ind- og udløbsflangen',
      'Højden fra udløbets centerlinje til toppen af håndhjulet',
      'Håndhjulets diameter og overstykkets halsdiameter',
      'Flangens ydre diameter og tykkelse',
    ],
    antaget: BOA_H_ANTAGET,
    stykliste: 'Snittegningen og styklisten i bookletten (variant EN-GJL-250 med V-port-kegle)',
  },
  dele: BOA_H_DELE,
  labels: [
    ...boaHLabels(VENTIL, OVERSTYKKE),
    {
      id: 'droevling', lag: 'tryk', begreb: 'tryktab', navn: 'Tryktab over ventilen',
      def: 'Væsken presses gennem den smalle åbning mellem keglens fingre og sædet. Farten stiger, og efter åbningen bliver strømmen hvirvlende, så en del af trykket går tabt som varme. Jo mindre ventilen er åben, jo større er tryktabet ved samme flow. Det er det, man udnytter, når man drøvler flowet fra en pumpe.',
    },
  ],
  byg(T): Model {
    // Halvsnit: forsiden (z > 0) er væk
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 400; // 1 enhed = 400 mm, så ventilen bliver cirka halvanden enhed høj
    const v = bygBoaH(T, m, mm);
    return {
      gruppe: v.gruppe,
      ankre: v.ankre,
      lagObjekter: { tryk: [v.strøm.gruppe] },
      kamera: { position: [0.9, 0.7, 3.6], mål: [-0.12, 0.12, 0] },
      opdater(t) {
        v.strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: v.tilslutninger,
    };
  },
};

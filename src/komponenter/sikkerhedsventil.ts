// Sikkerhedsventil (fjederbelastet, vinkelform med gevind) Goetze serie 851 DN20, tegnet efter Goetze's datablad
// "Safety valves made of gunmetal, angle-type with threaded connections, series 851" (version 2025/10): målene for
// DN20 med G 3/4" ind og ud (s. 3) og snittegningen. Delene inde i ventilen er ikke vist med mål og er tegnet efter
// snittegningen; det står i kilde.antaget.
// Ventilens akse er lodret (y). y = 0 er indløbsstudsens skulder; udløbet vender mod +x. Forsiden (z > 0) er skåret
// væk. Keglen er vist løftet, som når ventilen blæser af.
import type * as THREE from 'three';
import { drej, fjeder, materialer, sekskant, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (DN20, G 3/4" / G 3/4"). Mål i mm.
const G = 26.44; // indløbets gevind G 3/4" (udvendig diameter)
const G1 = 26.44; // udløbets gevind G 3/4"
const L = 42; // aksen → udløbets endeflade
const H = 137; // udløbets akse → hættens top
const h = 31; // indløbets skulder → udløbets akse
const h1 = 16; // indløbets gevindlængde
const SW1 = 36; // nøglevidde ved indløbet
const SW2 = 32; // nøglevidde ved udløbet
const DO = 15.8; // sædets boring

// Antaget (efter snittegningen)
const Y_SÆDE = h - 2;
const LØFT = 4; // keglen er løftet en fjerdedel af boringen
const Y_HUS1 = 52; // husets top
const R_FJ = 12; // fjederens middelradius
const Y_FJ0 = Y_HUS1 + 4;
const Y_FJ1 = 112;
const Y_TOP = h + H;

export const sikkerhedsventil: Komponent = {
  id: 'sikkerhedsventil',
  titel: 'Sikkerhedsventil',
  beskrivelse: 'Fjederbelastet sikkerhedsventil i vinkelform skåret op: sæde og kegle, fjeder og stilleskrue under en plomberet hætte – vist åben, så trykluften blæser af gennem sideudløbet.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'Safety valves made of gunmetal, angle-type with threaded connections, series 851 (data sheet)',
    udgiver: 'Goetze',
    udgave: 'version 2025/10',
    url: 'https://www.goetze-group.com/Series/851/goetze-851-datasheet-en.pdf',
    model: '851 DN20, indløb og udløb G 3/4", til luft og gasser',
    maal: [
      'Indløbets og udløbets gevind og udløbets afstand fra aksen',
      'Højden fra indløbet til udløbet og fra udløbet til hættens top',
      'Gevindlængden ved indløbet, nøglevidderne og sædets boring',
    ],
    antaget: [
      'Huset, keglen, føringen, fjederen, fjedertallerkenerne, stilleskruen og hætten er tegnet efter snittegningen uden mål',
      'Keglen er vist løftet en fjerdedel af sædets boring',
    ],
    stykliste: 'Snittegningen og materialelisten i databladet (hus, kegle, fjeder, stilleskrue og hætte)',
  },
  dele: [
    { navn: 'Hus', label: 'si_hus' },
    { navn: 'Sæde (dyse)', label: 'si_saede' },
    { navn: 'Kegle med føring', label: 'si_kegle' },
    { navn: 'Fjeder', label: 'si_fjeder' },
    { navn: 'Stilleskrue og låsemøtrik', label: 'si_stil' },
    { navn: 'Hætte', label: 'si_haette' },
  ],
  labels: [
    { id: 'si_hus', lag: 'dele', gruppe: 'Sikkerhedsventil', navn: 'Hus', def: 'Huset af rødgods har indløbet forneden og udløbet i siden. Udløbet skal føres et sikkert sted hen, så ingen bliver ramt, når ventilen blæser af.' },
    { id: 'si_saede', lag: 'dele', gruppe: 'Sikkerhedsventil', navn: 'Sæde', def: 'Dysen fører trykket op til keglen. Sædets boring bestemmer, hvor meget luft ventilen kan blæse af, og dermed hvor stor en kompressor den kan sikre.' },
    { id: 'si_kegle', lag: 'dele', gruppe: 'Sikkerhedsventil', navn: 'Kegle', def: 'Keglen holdes ned på sædet af fjederen. Når trykket under den bliver større end fjederkraften, løfter den sig. Formen over sædet gør, at strømmen løfter den helt op, så ventilen åbner fuldt.' },
    { id: 'si_fjeder', lag: 'dele', gruppe: 'Sikkerhedsventil', navn: 'Fjeder', def: 'Fjederens kraft bestemmer åbningstrykket. Der findes fjedre til forskellige trykområder; et tryk uden for fjederens område kræver en anden fjeder.' },
    { id: 'si_stil', lag: 'dele', gruppe: 'Sikkerhedsventil', navn: 'Stilleskrue', def: 'Med skruen spændes fjederen til det rigtige åbningstryk. Den indstilles og låses på fabrikken og må ikke ændres bagefter.' },
    { id: 'si_haette', lag: 'dele', gruppe: 'Sikkerhedsventil', navn: 'Hætte med plombe', def: 'Hætten dækker stilleskruen og er plomberet. Er plomben brudt, er ventilens indstilling ikke længere sikker, og den skal kontrolleres.' },
    { id: 'si_ind', lag: 'dele', gruppe: 'Sikkerhedsventil', navn: 'Indløb', def: 'Ventilen skrues direkte i beholderen eller tæt ved den uden en ventil imellem, så den altid kan mærke trykket.' },
    { id: 'si_ud', lag: 'dele', gruppe: 'Sikkerhedsventil', navn: 'Udløb', def: 'Udløbet er større end eller lige så stort som indløbet, så luften kan komme væk uden at bygge modtryk op.' },
    { id: 'si_aabning', lag: 'tryk', navn: 'Åbningstryk', def: 'Det tryk, ventilen begynder at åbne ved. Det skal være højst beholderens tilladte tryk. Ventilen lukker igen ved et lidt lavere tryk, når trykket er faldet.' },
    { id: 'si_kapacitet', lag: 'tryk', navn: 'Afblæsningskapacitet', def: 'Den mængde luft, ventilen kan blæse af ved et lille overtryk over åbningstrykket. Den skal mindst være lige så stor som det, kompressoren kan levere, så trykket ikke stiger videre.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 120; // 1 enhed = 120 mm
    const FOR: Kile = [Math.PI, 2 * Math.PI]; // med lodret akse: fjerner z > 0
    const gruppe = new T.Group();
    const lod = new T.Group();
    lod.rotation.x = -Math.PI / 2; // lokal z → verdens y
    gruppe.add(lod);
    const dr = (pkt: [number, number][], mat: THREE.Material) => lod.add(drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: FOR }));
    const rG = G / 2;
    const rD = DO / 2;

    // Huset: indløbsstuds med gevind, sekskant, dysen op til sædet, kammeret og toppen mod fjederhuset
    // Kilen er lidt større på udløbssiden (+x), så huset er åbent ind til udløbet
    const åbning = Math.asin((G1 / 2 - 1.5) / 15.5);
    // Indløbsstudsen og dysen skæres som resten; kun kammerets væg har den større kile ud mod udløbet
    dr([[rD, -h1], [rG, -h1], [rG, 0], [17, 0], [17, 14], [rD + 3, 14], [rD + 2, Y_SÆDE], [rD, Y_SÆDE]], m.bronze);
    const væg: [number, number][] = [[14, 14], [17, 14], [17, Y_HUS1], [21, Y_HUS1], [21, Y_HUS1 + 5], [13, Y_HUS1 + 5], [13, Y_HUS1 - 4], [14, Y_HUS1 - 4]];
    lod.add(drej(T, væg.map(([r, y]) => [mm(r), mm(y)] as [number, number]), m.bronze, { kile: [Math.PI, 2 * Math.PI + åbning] }));
    const sw1 = sekskant(T, mm(SW1 / 2 / Math.cos(Math.PI / 6)), mm(0), mm(10), m.bronze, mm(rG));
    lod.add(sw1);
    // Udløbet i siden: en studs med indvendigt gevind og en sekskant
    const ud = new T.Group();
    ud.rotation.y = Math.PI / 2; // lokal z → verdens x
    ud.position.y = mm(h);
    ud.add(drej(T, ([[G1 / 2 - 1.5, 10], [SW2 / 2 - 0.5, 10], [SW2 / 2 - 0.5, L], [G1 / 2 - 1.5, L]] as [number, number][]).map(([r, x]) => [mm(r), mm(x)] as [number, number]), m.bronze, { kile: [Math.PI / 2, (3 * Math.PI) / 2] }));
    const sw2 = sekskant(T, mm(SW2 / 2 / Math.cos(Math.PI / 6)), mm(L - 12), mm(L), m.bronze, mm(G1 / 2 - 1.5));
    sw2.rotation.y = Math.PI / 2;
    sw2.position.y = mm(h);
    gruppe.add(ud);
    // Keglen med føring over sædet, løftet; spindlen op gennem fjederhuset
    const yK = Y_SÆDE + LØFT;
    dr([[0.01, yK], [rD + 2.5, yK], [rD + 2.5, yK + 3], [rD + 4, yK + 5], [9, yK + 6], [9, yK + 14], [0.01, yK + 14]], m.staalSnit);
    dr([[0.01, yK + 14], [3, yK + 14], [3, Y_TOP - 14], [0.01, Y_TOP - 14]], m.staal);
    // Nederste fjedertallerken på spindlen, fjederen og den øverste tallerken under stilleskruen
    dr([[3, Y_FJ0 - 3], [R_FJ + 3, Y_FJ0 - 3], [R_FJ + 3, Y_FJ0], [3, Y_FJ0]], m.staalSnit);
    lod.add(fjeder(T, mm(R_FJ), mm(1.8), mm(Y_FJ0 + 1.8), mm(Y_FJ1 - 1.8), 8, m.fjeder, FOR));
    dr([[3.2, Y_FJ1], [R_FJ + 3, Y_FJ1], [R_FJ + 3, Y_FJ1 + 3], [3.2, Y_FJ1 + 3]], m.staalSnit);
    // Fjederhuset, stilleskruen med låsemøtrik og hætten
    dr([[17, Y_HUS1 + 5], [19.5, Y_HUS1 + 5], [19.5, 133], [8, 133], [8, 130], [17, 130]], m.bronze);
    dr([[3.2, Y_FJ1 + 3], [7.8, Y_FJ1 + 3], [7.8, 140], [3.2, 140]], m.staalSnit);
    lod.add(sekskant(T, mm(10), mm(133), mm(139), m.staal, mm(7.8)));
    dr([[11, 133], [14, 133], [14, Y_TOP], [0.01, Y_TOP], [0.01, Y_TOP - 3], [11, Y_TOP - 3]], m.bronze);
    gruppe.add(sw2);

    // Luften: op gennem dysen, ud under den løftede kegle og ud gennem sideudløbet
    const P = (pkt: number[][]) => pkt.map(([x, y]) => [mm(x), mm(y), 0] as [number, number, number]);
    const luft = strømbånd(T, [P([[0, -40], [0, -10], [0, Y_SÆDE - 4], [rD + 4, Y_SÆDE + 1], [14, h], [26, h], [L + 30, h]])], { start: TRYKFARVER.høj, midt: TRYKFARVER.midt, slut: TRYKFARVER.lav, radius: mm(3), fart: 0.4, antal: 16, opacitet: 0.9 });
    gruppe.add(luft.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        si_hus: p(-15.5, 40),
        si_saede: p(-rD - 1, Y_SÆDE - 4),
        si_kegle: p(-8, yK + 8),
        si_fjeder: p(-R_FJ, Y_FJ0 + 1.8 + ((Y_FJ1 - Y_FJ0 - 3.6) * 4.5) / 8), // hvor en vinding går gennem snittet
        si_stil: p(-7.8, 125),
        si_haette: p(-14, Y_TOP - 10),
        si_ind: p(-rG, -h1 / 2),
        si_ud: p(L, h + 12),
        si_aabning: p(0, Y_SÆDE + 2),
        si_kapacitet: p(L + 20, h),
      },
      lagObjekter: { tryk: [luft.gruppe] },
      kamera: { position: [0.5, 1.0, 3.3], mål: [0.1, 0.62, 0] },
      opdater(t) {
        luft.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(0, -h1), retning: new T.Vector3(0, -1, 0), dn: 20 },
        ud: { punkt: p(L, h), retning: new T.Vector3(1, 0, 0), dn: 20 },
      },
    };
  },
};

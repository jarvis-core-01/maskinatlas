// Strømventil (2-vejs strømreguleringsventil med trykvægt) Bosch Rexroth 2FRM 6 B…-3X, tegnet efter Rexroth's datablad
// RE 28163 (udgave 2025-05): målene for pladeopspænding (s. 9–10) og snittegningen med funktionsbeskrivelsen (s. 4).
// Boringen, kanalerne og delene inde i huset er ikke vist med mål; de er målt op på snittegningen, der passer med
// husets mål (se kilde.antaget).
// Ventilens akse er lodret (y). y = 0 er husets underside (pladefladen); porte A og B og kanalerne ligger i snitplanet
// z = 0, og forsiden (z > 0) er skåret væk. Huset er bygget som den bageste halvdel med kanalerne skåret ned i en
// højdeflade (halvblok), så de buede, støbte kanaler ses som på snittegningen.
import type * as THREE from 'three';
import { drej, fjeder, halvblok, materialer, oring, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (RE 28163, 2FRM 6 B, indstilling 7). Mål i mm.
const BRED = 60; // husets bredde
const DYB = 45; // husets dybde
const HUS_H = 67; // husets højde
const LOMME_H = 22; // bunden af lommerne til boltene
const KNAP_H = 111; // pladefladen → drejeknappens top
const KNAP_D = 40; // drejeknappens største diameter (skalaringen)
const GREB_D = 38; // drejeknappens greb
const KANT = 9.75; // husets kant → første bolthul
const PORT_D = 8; // portene A, B, P og T
const PORT_SÆDE = 12.3; // tætningernes plads i portene
// Portmønster ISO 4401-03, målt fra det første bolthul
const F1_X = -BRED / 2 + KANT;
const A_X = F1_X + 12.7;
const B_X = F1_X + 30.2;
const DN = 6;

// Antaget: målt op på snittegningen (s. 4), der passer med husets bredde og højde
const LOMME_X = 15.5; // lommerne til boltene i hjørnerne
const LOMME_Z = 13;
const FOR_TYK = DYB / 2 - LOMME_Z; // husets forreste skive, uden lommer
const Y_BUND = 15.3; // boringens bund
const Y_STRUBE = 49.5; // strubestedet ud for kanal A
const Y_KANT = 31.5; // trykvægtens styrekant ud for ringkanalen til B
const R_TRYKVÆGT = 8.3; // boringen til trykvægten
const R_BØSNING = 9.2; // boringen til strubebøsningen
const R_GEVIND = 10.7; // bøsningens gevind foroven
const KANAL_A: [number, number][] = [[A_X, 0], [A_X, 5.9], [-13.7, 11], [-18.8, 17.8], [-18.8, 41.6], [-16.3, 48.4], [-11.2, 50.1], [-8.6, Y_STRUBE]];
const KANAL_B: [number, number][] = [[B_X, 0], [B_X, 5.9], [14.4, 11], [19.4, 17.8], [19.4, 28.9], [16.9, 33.1], [11, Y_KANT + 0.6], [7.6, Y_KANT + 0.3]];
const DYSE: [number, number][] = [[-12.5, 10], [-3, 14.6]];
const LØFT = 0; // trykvægten er vist i reguleringsstilling, med styrekanten midt for ringkanalen

/** Afstand fra (x, y) til en polylinje. */
function afstand(pkt: [number, number][], x: number, y: number) {
  let d = Infinity;
  for (let i = 0; i + 1 < pkt.length; i++) {
    const [ax, ay] = pkt[i];
    const [bx, by] = pkt[i + 1];
    const vx = bx - ax;
    const vy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy)));
    d = Math.min(d, Math.hypot(x - ax - t * vx, y - ay - t * vy));
  }
  return d;
}
const rund = (r: number, a: number) => (Math.abs(a) < r ? Math.sqrt(r * r - a * a) : 0);

/** Hvor dybt der er boret fra snitfladen ved (x, y): boringen, kanalerne, dysen og portenes tætningsplads. */
function dybde(x: number, y: number) {
  let d = 0;
  if (y > Y_BUND) d = rund(y < 29 ? R_TRYKVÆGT : y > 54 ? R_GEVIND : R_BØSNING, x);
  if (y > 29 && y < 35) d = Math.max(d, rund(12.5, x)); // ringkanalen om trykvægtens styrekant
  d = Math.max(d, rund(3, afstand(KANAL_A, x, y)), rund(3.4, afstand(KANAL_B, x, y)), rund(1, afstand(DYSE, x, y)));
  if (y > 44.4 && y < 51.6 && x > 0 && x < 25.8) d = Math.max(d, rund(3.6, y - Y_STRUBE + 1.5)); // blind kanal mod højre
  for (const px of [A_X, B_X]) if (y < 2.2) d = Math.max(d, rund(PORT_SÆDE / 2, x - px));
  return d;
}

export const stroemventil: Komponent = {
  id: 'stroemventil',
  titel: 'Strømventil',
  beskrivelse: 'Strømreguleringsventil med trykvægt, skåret op: en indstillelig strube, der bestemmer flowet, og en trykvægt bagefter, der holder trykfaldet over struben konstant, så flowet ikke ændrer sig, når trykket i anlægget gør.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: '2-way flow control valve, type 2FRM (data sheet)',
    udgiver: 'Bosch Rexroth',
    udgave: 'RE 28163, 2025-05',
    url: 'https://www.boschrexroth.com/media/207e3965-8721-4689-aab8-da8b9dbfd323',
    model: '2FRM 6 B…-3X med drejeknap og skala, til pladeopspænding',
    maal: [
      'Husets bredde, dybde og højde og højden til lommerne for boltene',
      'Drejeknappens diameter og højde over pladefladen',
      'Portmønsteret, portenes og tætningernes diameter, bolthullerne og afstanden fra kanten til det første bolthul',
    ],
    antaget: [
      'Boringen, kanalerne, strubebøsningen, trykvægten, fjederen, dysen og drejeknappens form er målt op på snittegningen, som passer med husets bredde og højde',
      'Lommernes størrelse er taget fra måltegningen uden mål; bolthullerne gennem bunden og portene P og T, der ikke ligger i snitplanet, er ikke tegnet',
      'Trykvægten er vist i reguleringsstilling, hvor styrekanten står midt for ringkanalen til B',
    ],
    stykliste: 'Snittegningen og funktionsbeskrivelsen i databladet (s. 4)',
  },
  dele: [
    { navn: 'Hus', label: 'sv_hus' },
    { navn: 'Drejeknap', label: 'sv_knap' },
    { navn: 'Strubebøsning', label: 'sv_boesning' },
    { navn: 'Trykvægt', label: 'sv_trykvaegt' },
    { navn: 'Strubested', label: 'sv_strube' },
    { navn: 'Trykfjeder', label: 'sv_fjeder' },
    { navn: 'Dyse', label: 'sv_dyse' },
    { navn: 'O-ringe i portene', label: 'sv_porte' },
  ],
  labels: [
    { id: 'sv_hus', lag: 'dele', gruppe: 'Ventil', navn: 'Hus', def: 'Huset boltes på en plade med standardiseret portmønster. Kun porte A og B bruges; olien løber fra A til B gennem støbte kanaler. Skal der reguleres begge veje, sættes en plade med kontraventiler ind under ventilen.' },
    { id: 'sv_knap', lag: 'dele', gruppe: 'Ventil', navn: 'Drejeknap', def: 'Med knappen drejes strubebøsningen, så åbningen bliver større eller mindre. Skalaen viser indstillingen, og en version med lås forhindrer, at den bliver ændret.' },
    { id: 'sv_boesning', lag: 'dele', gruppe: 'Ventil', navn: 'Strubebøsning', def: 'Bøsningen har en åbning, der lægger sig mere eller mindre for kanalen fra port A, når den drejes. Det er strubens tværsnit.' },
    { id: 'sv_strube', lag: 'dele', gruppe: 'Ventil', navn: 'Strubested', def: 'Her strubes olien. Flowet afhænger af tværsnittet og af trykfaldet over struben; derfor er trykvægten nødvendig for at få et fast flow.' },
    { id: 'sv_trykvaegt', lag: 'dele', gruppe: 'Ventil', navn: 'Trykvægt', def: 'Et stempel efter struben. Trykket fra port A virker nedefra gennem dysen, og fjederen og trykket efter struben virker ovenfra. Stiger trykket i A, lukker stemplet lidt mere for kanalen til B, så trykfaldet over struben, og dermed flowet, bliver det samme.' },
    { id: 'sv_fjeder', lag: 'dele', gruppe: 'Ventil', navn: 'Trykfjeder', def: 'Fjederen holder trykvægten åben, når der ikke løber olie. Dens kraft bestemmer det trykfald, trykvægten holder over struben.' },
    { id: 'sv_dyse', lag: 'dele', gruppe: 'Ventil', navn: 'Dyse', def: 'En lille boring fra kanal A ind under trykvægten. Den dæmper stemplets bevægelser, så flowet ikke svinger.' },
    { id: 'sv_porte', lag: 'dele', gruppe: 'Ventil', navn: 'Porte og tætninger', def: 'Portene i undersiden tætnes mod pladen med O-ringe. Lækker ventilen ved pladen, er det oftest O-ringene eller boltenes tilspænding.' },
    { id: 'hyd-tryk', lag: 'tryk', begreb: 'hyd-tryk' },
    { id: 'sv_dp', lag: 'tryk', navn: 'Trykfald over struben', symbol: 'Δp', def: 'Flowet gennem en strube vokser med kvadratroden af trykfaldet over den. Uden trykvægt ændrer flowet sig, når lasten ændrer trykket; med trykvægt holdes trykfaldet fast, og flowet er næsten uafhængigt af lasten.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 80; // 1 enhed = 80 mm
    const FOR: Kile = [Math.PI, 2 * Math.PI]; // med lodret akse: fjerner z > 0
    const gruppe = new T.Group();
    const lod = new T.Group();
    lod.rotation.x = -Math.PI / 2; // lokal z → verdens y; lokal y → verdens −z
    gruppe.add(lod);
    const dr = (pkt: [number, number][], mat: THREE.Material, kile: Kile = FOR) => drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile, segmenter: 64 });

    // Huset: den forreste skive gennem snitplanet med boringen og kanalerne, og bag den resten med lommerne til boltene
    const husMat = m.hus.clone();
    husMat.clippingPlanes = [];
    const hb = (tyk: number, trin: number, dyb: (x: number, y: number) => number, omrids?: (x: number) => [number, number]) =>
      halvblok(T, {
        x: [mm(-BRED / 2), mm(BRED / 2)], y: [0, mm(HUS_H)], tykkelse: mm(tyk), trin: mm(trin),
        dybde: (u, v) => mm(dyb(u / mm(1), v / mm(1))),
        omrids: omrids && ((u) => omrids(u / mm(1)).map(mm) as [number, number]),
      }, husMat);
    gruppe.add(hb(FOR_TYK, 0.35, dybde));
    const bag = hb(LOMME_Z, 0.7, (x, y) => Math.max(0, dybde(x, y) - FOR_TYK), (x) => [0, Math.abs(x) > BRED / 2 - LOMME_X ? LOMME_H : HUS_H]);
    bag.position.z = -mm(FOR_TYK);
    gruppe.add(bag);

    // Strubebøsning (3): sidder i boringen fra trykvægtens fjederrum og op i drejeknappen. Strubeåbningen ud for
    // kanal A er et vindue i bøsningens væg på venstre side.
    const vindue: Kile = [Math.PI - 0.42, 2 * Math.PI];
    // Trykfjederen sidder inde i bøsningen og ligger foroven an mod en skulder lige over strubevinduet
    lod.add(dr([[5.6, 37.5], [R_BØSNING - 0.1, 37.5], [R_BØSNING - 0.1, 47.6], [5.6, 47.6]], m.lejeSnit)); // bøsningen er mørkere stål, trykvægten lyst
    lod.add(dr([[5.6, 47.6], [R_BØSNING - 0.1, 47.6], [R_BØSNING - 0.1, 51.4], [5.6, 51.4]], m.lejeSnit, vindue));
    lod.add(dr([[4, 51.4], [R_BØSNING - 0.1, 51.4], [R_BØSNING - 0.1, 54], [R_GEVIND - 0.1, 54], [R_GEVIND - 0.1, 70], [3.6, 70], [3.6, 60], [4, 60]], m.lejeSnit));
    // O-ringe på bøsningen mod boringen
    for (const y of [41, 57]) lod.add(oring(T, mm(y > 54 ? R_GEVIND - 0.9 : R_BØSNING - 0.9), mm(0.8), mm(y), m.gummi, FOR));
    // Trykvægt (4): stempel med kegle mod dysen forneden og styrekant foroven, og en stang med fjedertallerken op i
    // bøsningen, som fjederen trykker ned på
    const kx = LØFT;
    lod.add(dr([
      [0.01, Y_BUND + 0.6 + kx], [2.8, Y_BUND + 2.8 + kx], [R_TRYKVÆGT - 0.15, Y_BUND + 2.8 + kx], [R_TRYKVÆGT - 0.15, Y_KANT + kx],
      [2.8, Y_KANT + kx], [2.8, 36.4 + kx], [4.6, 36.4 + kx], [4.6, 37.6 + kx], [0.01, 37.6 + kx],
    ], m.staalSnit));
    // Trykfjeder (6) fra tallerkenen op til skulderen i bøsningen
    const fjBund = 37.6 + kx + 0.85;
    const fjTop = 51.4 - 0.85;
    lod.add(fjeder(T, mm(4.4), mm(0.85), mm(fjBund), mm(fjTop), 8, m.fjeder, FOR));
    // O-ringe i portene A og B mod pladen
    for (const px of [A_X, B_X]) {
      const r = oring(T, mm((PORT_SÆDE + PORT_D) / 4), mm(1), mm(1.1), m.gummi, FOR);
      const g = new T.Group();
      g.position.x = mm(px);
      g.rotation.x = -Math.PI / 2;
      g.add(r);
      gruppe.add(g);
    }

    // Drejeknap (2) med skalaring forneden og et greb med riller; hul indeni med stilleakslen ned til bøsningen
    lod.add(dr([[R_GEVIND + 0.3, HUS_H], [KNAP_D / 2, HUS_H], [KNAP_D / 2, 73], [R_GEVIND + 0.3, 73]], m.alu));
    lod.add(dr([
      [12, 73], [14.5, 74.5], [15.4, 79], [17.5, 86], [17.5, 108.5], [15, 110], [3.5, 110], [3.5, 107], [13.6, 107],
      [13.6, 86], [12.6, 80], [10, 76], [10, 73],
    ], m.foring));
    const greb = new T.Shape();
    const RIFLER = 10;
    for (let i = 0; i <= 120; i++) {
      const v = (2 * Math.PI * i) / 120;
      const r = mm(GREB_D / 2 - 1.6 * Math.pow(Math.abs(Math.cos((RIFLER * v) / 2)), 6));
      if (i === 0) greb.moveTo(r * Math.cos(v), r * Math.sin(v));
      else greb.lineTo(r * Math.cos(v), r * Math.sin(v));
    }
    greb.holes.push(new T.Path().absarc(0, 0, mm(17.4), 0, 2 * Math.PI, true));
    const grebGeo = new T.ExtrudeGeometry(greb, { depth: mm(108.5 - 86), bevelEnabled: false });
    grebGeo.translate(0, 0, mm(86));
    const grebMat = m.foring.clone(); // grebet er ikke drejet, så det skal skæres af snitplanet som de andre dele
    grebMat.clippingPlanes = snit;
    const grebMesh = new T.Mesh(grebGeo, grebMat);
    lod.add(grebMesh);
    lod.add(dr([[0.01, 110], [15, 110], [GREB_D / 2 - 0.6, 110.4], [GREB_D / 2 - 1.2, KNAP_H], [0.01, KNAP_H]], m.foring));
    lod.add(dr([[0.01, 60], [3.4, 60], [3.4, 107], [0.01, 107]], m.staalSnit)); // stilleakslen fra knappen til bøsningen

    // Olien: fra port A op gennem kanal A, ind gennem strubevinduet, ned gennem bøsningen og forbi trykvægtens styrekant
    // ud i ringkanalen og kanal B til port B. Båndene ligger lige under snitfladen, inde i kanalerne; inde i bøsningen
    // ligger de lidt foran snitplanet, så fjederen og stangen ikke skjuler dem.
    const ind: [number, number, number?][] = [[A_X, -14], ...KANAL_A, [-5, 48.5, -2], [-2.6, 44, -2.5], [-2.6, 40, -2.5], [-5.1, 37.2, -2], [-5.4, 34.5, -1]];
    const ud: [number, number, number?][] = [[4.2, 34.5, -1], [6.5, 33.2], [8.8, Y_KANT + 0.4], ...KANAL_B.slice().reverse(), [B_X, -14]];
    const vej = (pkt: [number, number, number?][], z: number) => pkt.map(([x, y, zz]) => [mm(x), mm(y), -mm(zz ?? z)] as [number, number, number]);
    const strube = strømbånd(T, [vej(ind, 1.2)], { start: TRYKFARVER.høj, slut: TRYKFARVER.midt, midtVed: 0.8, radius: mm(1.3), fart: 0.22, antal: 24, opacitet: 0.85 });
    const efter = strømbånd(T, [vej(ud, 1.2)], { start: TRYKFARVER.midt, slut: TRYKFARVER.lav, midtVed: 0.25, radius: mm(1.4), fart: 0.22, antal: 24, opacitet: 0.85 });
    gruppe.add(strube.gruppe, efter.gruppe);

    gruppe.updateMatrixWorld(true);
    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        sv_hus: p(-26, 45),
        sv_knap: p(-GREB_D / 2 + 0.8, 97, -1),
        sv_boesning: p(R_BØSNING - 1.5, 44),
        sv_strube: p(-R_BØSNING + 0.5, Y_STRUBE),
        sv_trykvaegt: p(-6, Y_BUND + 7),
        sv_fjeder: p(4.4, fjBund + (fjTop - fjBund) / 2),
        sv_dyse: p(-7.8, 12.3, -0.3),
        sv_porte: p(B_X + 4.5, 1.1),
        'hyd-tryk': p(-18.8, 30, -1.5),
        sv_dp: p(-6.5, Y_STRUBE + 2, -1),
      },
      lagObjekter: { tryk: [strube.gruppe, efter.gruppe] },
      kamera: { position: [0.66, 1.5, 2.6], mål: [0, 0.68, -0.05] },
      opdater(t) {
        strube.opdater(t);
        efter.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        A: { punkt: p(A_X, 0), retning: new T.Vector3(0, -1, 0), dn: DN },
        B: { punkt: p(B_X, 0), retning: new T.Vector3(0, -1, 0), dn: DN },
      },
    };
  },
};

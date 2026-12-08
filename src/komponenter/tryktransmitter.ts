// Tryktransmitter til industrien, WIKA A-10 med rundt stik M12 x 1 og procestilslutning G ¼ A. Tegnet efter WIKA's
// datablad PE 81.60 (10/2022): målskitsen med rundt stik (s. 11), procestilslutningerne (s. 12), trykkanalens
// diameter (s. 5) og materialerne (s. 8). Databladet har ikke et snit, så målecellen, elektronikken og stikkets ben
// er tegnet efter den almindelige opbygning; det står i kilde.antaget.
// y er højden fra gevindets ende, og aksen er y-aksen. Forsiden (z > 0) er skåret væk.
import type * as THREE from 'three';
import { drej, materialer, sekskant, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet. Mål i mm.
const D_HUS = 29; // toppens diameter
const SW = 27; // sekskantens nøglevidde
const H_TOP = 33; // fra tætningsfladen til toppen (cirka)
const L_GEVIND = 14; // fra gevindets ende til tætningsfladen
const L_GEVIND_FRI = 12; // gevindets længde inklusive frigang
const D_GEVIND = 13.157; // G ¼ A
const D_KANAL = 3.5; // trykkanalen (standard)
// Målt på målskitsen (skaleret efter toppens diameter)
const Y_SEKSKANT = L_GEVIND + 7.1; // sekskantens top
const D_KROP = 26.7; // huset under toppen
const Y_TOP = L_GEVIND + H_TOP - 13.2; // hvor plasttoppen begynder
const D_STIK = 12; // M12
const Y_STIK = [L_GEVIND + H_TOP, L_GEVIND + H_TOP + 3.6, L_GEVIND + H_TOP + 11.7, L_GEVIND + H_TOP + 12.8];
const L_FRI = 8.8; // gevindets gænger (resten er frigang)

// Antaget: målecelle og elektronik
const Y_MEMBRAN = 25; // membranens underside
const R_CELLE = 6;
const T_MEMBRAN = 0.5;
const Y_PRINT = 28;
const VÆG = 1;

export const tryktransmitter: Komponent = {
  id: 'tryktransmitter',
  titel: 'Tryktransmitter',
  beskrivelse: 'Tryktransmitter skåret op: trykket når en tynd stålmembran gennem en smal kanal i gevindet. En målebro af tyndfilm på membranens bagside giver et lille signal, som elektronikken gør til et standardsignal i stikket.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'Pressure transmitter for industrial applications, model A-10 (data sheet)',
    udgiver: 'WIKA',
    udgave: 'PE 81.60, 10/2022; linket går til WIKA’s udgave 02/2026, målene er fra 10/2022',
    url: 'https://www.wika.com/media/Data-sheets/Pressure/Pressure-sensors/ds_pe8160_en_co.pdf',
    model: 'A-10 med rundt stik M12 x 1 og G ¼ A, måleområde med tør målecelle',
    maal: [
      'Toppens diameter, sekskantens nøglevidde og højden fra tætningsfladen til toppen (målskitsen med rundt stik)',
      'Procestilslutningen: gevindets længde og længden til tætningsfladen',
      'Trykkanalens diameter (standard)',
      'Materialer: rustfrit stål i de medieberørte dele, tør målecelle ved de højere måleområder, tætning og top af plast',
    ],
    antaget: [
      'Databladet har ikke et snit: målecellen med membran og tyndfilm, elektronikken, stikkets ben og husets vægtykkelse er tegnet efter den almindelige opbygning af en tryktransmitter',
      'Huset under toppen, sekskantens højde og stikkets dele er målt på målskitsen',
      'Membranens bøjning er så lille, at den ikke er vist',
    ],
    stykliste: 'Databladets materialer og målskitse; delene efter den almindelige opbygning',
  },
  dele: [
    { navn: 'Procestilslutning med gevind og trykkanal', label: 'tt_tilslutning' },
    { navn: 'Profiltætning', label: 'tt_taetning' },
    { navn: 'Sekskant', label: 'tt_sekskant' },
    { navn: 'Målecelle med membran', label: 'tt_celle' },
    { navn: 'Tyndfilm-målebro', label: 'tt_film' },
    { navn: 'Elektronik', label: 'tt_elektronik' },
    { navn: 'Rundt stik med ben', label: 'tt_stik' },
    { navn: 'Hus af rustfrit stål og top af plast', label: 'tt_hus' },
  ],
  labels: [
    { id: 'tt_tilslutning', lag: 'dele', gruppe: 'Tryktransmitter', navn: 'Procestilslutning', def: 'Gevindet skrues i en boring i røret eller beholderen. Mediet når målecellen gennem en smal trykkanal, som dæmper trykstød.' },
    { id: 'tt_taetning', lag: 'dele', gruppe: 'Tryktransmitter', navn: 'Tætning', def: 'Tætningen under sekskanten tætner mod en plan flade om boringen, så gevindet ikke skal tætne.' },
    { id: 'tt_sekskant', lag: 'dele', gruppe: 'Tryktransmitter', navn: 'Sekskant', def: 'Transmitteren spændes med en nøgle på sekskanten og aldrig på huset, så målecellen ikke belastes.' },
    { id: 'tt_celle', lag: 'dele', gruppe: 'Tryktransmitter', navn: 'Målecelle', def: 'Mediet trykker på en tynd stålmembran. Ved de højere måleområder er cellen tør, så der ikke er olie, der kan lække ud i mediet.' },
    { id: 'tt_film', lag: 'dele', gruppe: 'Tryktransmitter', navn: 'Tyndfilm-målebro', def: 'På membranens bagside er der lagt tynde modstande i en målebro. Når membranen bøjer, ændrer modstandene sig, og broen giver en lille spænding, der følger trykket.' },
    { id: 'tt_elektronik', lag: 'dele', gruppe: 'Tryktransmitter', navn: 'Elektronik', def: 'Elektronikken forstærker signalet, retter det for temperaturens indflydelse og gør det til et standardsignal.' },
    { id: 'tt_stik', lag: 'dele', gruppe: 'Tryktransmitter', navn: 'Stik', def: 'Et rundt stik med fire ben. Ved et strømsignal i to ledere går forsyningen og signalet i de samme to ledninger.' },
    { id: 'tt_hus', lag: 'dele', gruppe: 'Tryktransmitter', navn: 'Hus', def: 'Huset af rustfrit stål med en top af plast beskytter elektronikken mod fugt og stød.' },
    { id: 'tt_tryk', lag: 'tryk', navn: 'Tryk', def: 'Trykket i kanalen bøjer membranen en lille smule. Transmitteren tåler et højere tryk end måleområdet, men trykstød over grænsen kan ødelægge membranen.' },
    { id: 'tt_signal', lag: 'tryk', navn: 'Udgangssignal', def: 'Strømmen i sløjfen følger trykket lineært mellem den laveste og den højeste værdi. Den er aldrig nul ved nul tryk, så en brudt ledning kan skelnes fra et nul tryk.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 25; // 1 enhed = 25 mm
    const FOR: Kile = [Math.PI, 2 * Math.PI]; // med lodret akse: fjerner z > 0
    const gruppe = new T.Group();
    const lod = new T.Group();
    lod.rotation.x = -Math.PI / 2; // lokal z → verdens y
    gruppe.add(lod);
    const dr = (pkt: [number, number][], mat: THREE.Material) => lod.add(drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: FOR }));

    const stål = m.staalSnit;
    const plast = m.plast.clone();
    plast.color.setHex(0x30353c); // toppen og stikket er mørke
    const print = m.plast.clone();
    print.color.setHex(0x2e7d4f);
    const guld = m.bronze.clone();
    guld.color.setHex(0xd4af37);
    const sort = m.gummi;
    const rK = D_KANAL / 2;
    const rG = D_GEVIND / 2;
    const rKrop = D_KROP / 2;
    const rTop = D_HUS / 2;

    // Procestilslutningen: gevind, frigang, kernen under sekskanten med trykkanalen og sekskanten
    dr([[rK, 0], [rG - 0.6, 0], [rG, 0.6], [rG, L_FRI], [5.6, L_FRI + 0.6], [5.6, L_GEVIND], [8, L_GEVIND], [8, Y_SEKSKANT], [3, Y_SEKSKANT], [3, Y_SEKSKANT - 1], [rK, Y_SEKSKANT - 1]], stål);
    const hex = new T.Group();
    hex.rotation.x = -Math.PI / 2;
    hex.add(sekskant(T, mm(SW / Math.sqrt(3)), mm(L_GEVIND), mm(Y_SEKSKANT), stål, mm(8)));
    gruppe.add(hex);
    // Profiltætningen i frigangen under sekskanten med en holdering
    dr([[5.6, L_GEVIND_FRI], [8.2, L_GEVIND_FRI], [8.2, L_GEVIND], [5.6, L_GEVIND]], sort);
    dr([[8.2, L_GEVIND_FRI], [9.4, L_GEVIND_FRI], [9.4, L_GEVIND], [8.2, L_GEVIND]], stål);
    // Målecellen: rør svejst på kernen og membranen med tyndfilmen på bagsiden
    dr([[3, Y_SEKSKANT], [R_CELLE, Y_SEKSKANT], [R_CELLE, Y_MEMBRAN], [3, Y_MEMBRAN]], stål);
    const membran = m.staalSnit.clone();
    membran.color.setHex(0xb8c0c9);
    dr([[0.01, Y_MEMBRAN], [R_CELLE, Y_MEMBRAN], [R_CELLE, Y_MEMBRAN + T_MEMBRAN], [0.01, Y_MEMBRAN + T_MEMBRAN]], membran);
    dr([[0.01, Y_MEMBRAN + T_MEMBRAN], [4.5, Y_MEMBRAN + T_MEMBRAN], [4.5, Y_MEMBRAN + T_MEMBRAN + 0.15], [0.01, Y_MEMBRAN + T_MEMBRAN + 0.15]], guld);
    // Huset: rør af rustfrit stål på sekskanten og en top af plast med stikket
    dr([[rKrop - VÆG, Y_SEKSKANT], [rKrop, Y_SEKSKANT], [rKrop, Y_TOP], [rKrop - VÆG, Y_TOP]], stål);
    const yT = Y_STIK[0];
    dr([
      [rKrop - VÆG, Y_TOP], [rTop, Y_TOP], [rTop, yT - 1.2], [rTop - 1.2, yT], [3.6, yT], [3.6, yT - 3.5], [rKrop - VÆG - 0.5, yT - 3.5], [rKrop - VÆG - 0.5, Y_TOP + 1],
      [rKrop - VÆG, Y_TOP + 1],
    ], plast);
    dr([[3.6, Y_STIK[0]], [5.1, Y_STIK[0]], [5.1, Y_STIK[1]], [D_STIK / 2, Y_STIK[1]], [D_STIK / 2, Y_STIK[2]], [5.1, Y_STIK[2]], [5.1, Y_STIK[3]], [3.6, Y_STIK[3]]], plast);
    // Elektronikken: et afstandsrør på sekskanten, printet med komponenter og to tråde fra tyndfilmen
    dr([[9.5, Y_SEKSKANT], [rKrop - VÆG, Y_SEKSKANT], [rKrop - VÆG, Y_PRINT], [9.5, Y_PRINT]], plast);
    dr([[0.01, Y_PRINT], [rKrop - VÆG - 0.2, Y_PRINT], [rKrop - VÆG - 0.2, Y_PRINT + 1.6], [0.01, Y_PRINT + 1.6]], print);
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material) => {
      const g = new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0));
      g.translate(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      gruppe.add(new T.Mesh(g, mat));
    };
    kasse(-3, 3, Y_PRINT + 1.6, Y_PRINT + 2.6, -7, -3.2, sort); // forstærkeren (ved siden af stikkets ben)
    kasse(5, 8, Y_PRINT + 1.6, Y_PRINT + 3, -2, 1, sort);
    kasse(-8, -5.5, Y_PRINT + 1.6, Y_PRINT + 4, -1.5, 1, m.alu);
    for (const x of [-2.5, 2.5]) kasse(x - 0.15, x + 0.15, Y_MEMBRAN + T_MEMBRAN + 0.15, Y_PRINT, -0.15, 0.15, guld); // trådene til målebroen
    // Stikkets fire ben fra printet op i stikket
    for (let i = 0; i < 4; i++) {
      const v = Math.PI / 4 + (i * Math.PI) / 2;
      const ben = new T.Mesh(new T.CylinderGeometry(mm(0.5), mm(0.5), mm(Y_STIK[3] - 1 - (Y_PRINT + 1.6)), 12), guld);
      ben.position.set(mm(2.5 * Math.cos(v)), mm((Y_STIK[3] - 1 + Y_PRINT + 1.6) / 2), mm(2.5 * Math.sin(v)));
      gruppe.add(ben);
    }

    // Trykket op gennem kanalen til membranen og signalet fra målebroen over printet til stikket
    const P = (pkt: number[][]) => pkt.map(([x, y]) => [mm(x), mm(y), mm(0.4)] as [number, number, number]);
    const tryk = strømbånd(T, [P([[0, -10], [0, -3], [0, 8], [0, 18], [0, Y_MEMBRAN - 0.3]])], { start: TRYKFARVER.høj, radius: mm(0.6), fart: 0.25, antal: 10, opacitet: 0.9 });
    const signal = strømbånd(T, [P([[3.2, Y_MEMBRAN + 0.8], [3.2, Y_PRINT - 0.5], [1.5, Y_PRINT + 3], [-2, Y_PRINT + 6], [-2.5, Y_STIK[1]], [-2.5, Y_STIK[3] + 3]])], { start: TRYKFARVER.midt, radius: mm(0.45), fart: 0.4, antal: 10, opacitet: 0.9 });
    gruppe.add(tryk.gruppe, signal.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        tt_tilslutning: p(-rG + 0.5, 5, 0),
        tt_taetning: p(-7, (L_GEVIND_FRI + L_GEVIND) / 2, 0),
        tt_sekskant: p(-SW / 2 + 0.5, (L_GEVIND + Y_SEKSKANT) / 2, 0),
        tt_celle: p(-R_CELLE + 1, Y_MEMBRAN - 1.5, 0),
        tt_film: p(-3, Y_MEMBRAN + T_MEMBRAN + 0.1, 0),
        tt_elektronik: p(-9, Y_PRINT + 0.8, 0),
        tt_stik: p(-D_STIK / 2 + 0.5, (Y_STIK[1] + Y_STIK[2]) / 2, 0),
        tt_hus: p(rKrop - 0.5, (Y_SEKSKANT + Y_TOP) / 2, 0),
        tt_tryk: p(0, 4, 0.4),
        tt_signal: p(-2.4, Y_STIK[1] + 3, 0.4),
      },
      lagObjekter: { tryk: [tryk.gruppe, signal.gruppe] },
      kamera: { position: [2.4, 2.4, 3.3], mål: [0, 1.2, 0] },
      opdater(t) {
        tryk.opdater(t);
        signal.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        proces: { punkt: p(0, 0, 0), retning: new T.Vector3(0, -1, 0), dn: 8 },
      },
    };
  },
};

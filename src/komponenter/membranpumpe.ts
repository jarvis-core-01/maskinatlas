// Membranpumpe (doseringspumpe) Grundfos SMART Digital S DDA 7.5-16, tegnet efter Grundfos' datablad "SMART Digital S,
// DDA, DDC, DDE" (05.2024): målene for DDA 7.5-16 (s. 34), snittegningen og opbygningen (s. 30) og materialelisten
// med positionerne 1–29 (s. 31). Delenes indre mål er tegnet efter snittegningens forhold.
// x mod højre (doseringshovedet til venstre), y op (y = 0 er monteringspladens underside), z mod beskueren. Membranens
// akse er vandret i y = Y_AKSE. Forsiden (z > 0) er skåret væk.
import type * as THREE from 'three';
import { drej, fjeder, materialer, sekskant, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (DDA 7.5-16). Mål i mm.
const A1 = 251; // udluftningsventilens knap → husets bagende
const B = 196; // pladens underside → trykventilens top
const C = 46.5; // pladens underside → sugeventilens bund
const D = 24; // ventilernes akse → monteringspladens forkant
const PLADE_L = 161; // monteringspladen
const HUS_BAG = 17; // huset rager ud bag pladen
const H_TOP = 200.8; // samlet højde med styreenheden
const BREDDE = 110; // husets bredde
const PLADE_B = 120; // pladens bredde

// Antaget (efter snittegningen)
const X_V = 0; // ventilernes akse
const Y_AKSE = 119; // membranens akse
const R_HOVED = 44;
const X_HUS1 = D + PLADE_L + HUS_BAG; // husets bagende
const X_HOVED0 = X_HUS1 - A1 + 12; // hovedets forside (udluftningsknappen rager 12 ud foran)
const X_MEMBRAN = 10;
const X_HUS0 = 63;
const Y_HUS1 = 161;
const PLADE_T = 14;

export const membranpumpe: Komponent = {
  id: 'membranpumpe',
  titel: 'Doseringspumpe',
  beskrivelse: 'Membranpumpe til dosering af kemikalier skåret op: en stepmotor trækker en membran frem og tilbage, og to kugleventiler sørger for, at væsken kun kan gå én vej. Pumpen doserer fx fældningskemikalie i et renseanlæg.',
  fag: 'Miljøteknik og renseanlæg',
  kilde: {
    titel: 'SMART Digital S – DDA, DDC, DDE (data booklet)',
    udgiver: 'Grundfos',
    udgave: '2024-05',
    url: 'https://api.grundfos.com/literature/Grundfosliterature-3153315.pdf',
    model: 'DDA 7.5-16',
    maal: [
      'Længden fra udluftningsventilen til husets bagende, ventilernes højder og deres afstand til monteringspladen (A1, B, C og D)',
      'Monteringspladens længde og bredde, husets udhæng og bredde og den samlede højde',
      'Tilslutningernes gevind',
      'Opbygningen og materialerne fra snittegningen og materialelisten',
    ],
    antaget: [
      'Doseringshovedets, membranens, flangens, gearets og motorens mål er tegnet efter snittegningens forhold',
      'Kanalerne i doseringshovedet er vist med flad bagvæg',
      'Membranens slag og ventilkuglernes løft er gjort større i animationen, så de kan ses',
      'Trykføleren, el-tilslutningerne og køleelementet er ikke tegnet',
    ],
    stykliste: 'Snittegningen og materialelisten for DDA (positionerne i afsnittet Construction)',
  },
  dele: [
    { navn: 'Stepmotor', label: 'dd_motor' },
    { navn: 'Sugeventil med kugle', label: 'dd_sug' },
    { navn: 'Doseringshoved', label: 'dd_hoved' },
    { navn: 'Sikkerhedsmembran', label: 'dd_sikker' },
    { navn: 'Membran', label: 'dd_membran' },
    { navn: 'Udluftningsventil', label: 'dd_udluft' },
    { navn: 'Trykventil med kugle, sæde og kugleholder', label: 'dd_tryk' },
    { navn: 'Flange', label: 'dd_flange' },
    { navn: 'Energifjeder', label: 'dd_fjeder' },
    { navn: 'Plejlstang', label: 'dd_plejl' },
    { navn: 'Gearkasse', label: 'dd_gear' },
    { navn: 'Hus', label: 'dd_hus' },
    { navn: 'Styreenhed med display', label: 'dd_styring' },
    { navn: 'Monteringsplade', label: 'dd_plade' },
  ],
  labels: [
    { id: 'dd_hoved', lag: 'dele', gruppe: 'Doseringshoved', navn: 'Doseringshoved', def: 'Hovedet af plast eller rustfrit stål, valgt efter kemikaliet. Kammeret foran membranen er gjort så lille som muligt, så gasbobler fra fx klor ikke samler sig og stopper doseringen.' },
    { id: 'dd_sug', lag: 'dele', gruppe: 'Doseringshoved', navn: 'Sugeventil', def: 'En kugleventil i bunden. Når membranen trækkes tilbage, løftes kuglen, og væsken suges ind; når membranen trykker, presses kuglen ned i sædet.' },
    { id: 'dd_tryk', lag: 'dele', gruppe: 'Doseringshoved', navn: 'Trykventil', def: 'En kugleventil i toppen. Den åbner, når membranen trykker, og lukker, når membranen suger, så væsken kun kan gå opad og ud.' },
    { id: 'dd_membran', lag: 'dele', gruppe: 'Doseringshoved', navn: 'Membran', def: 'Membranen af PTFE skiller kemikaliet fra mekanikken. Den bevæges frem og tilbage og fortrænger det samme volumen i hvert slag, så doseringen bliver nøjagtig.' },
    { id: 'dd_sikker', lag: 'dele', gruppe: 'Doseringshoved', navn: 'Sikkerhedsmembran', def: 'En ekstra membran bag den første. Revner hovedmembranen, holder den kemikaliet væk fra drevet, og væsken løber ud gennem et drænhul i flangen.' },
    { id: 'dd_udluft', lag: 'dele', gruppe: 'Doseringshoved', navn: 'Udluftningsventil', def: 'Med ventilen lukkes luft ud af hovedet ved opstart, så pumpen kan suge.' },
    { id: 'dd_flange', lag: 'dele', gruppe: 'Doseringshoved', navn: 'Flange', def: 'Flangen holder membranerne og har et adskillelseskammer med drænhul mellem doseringshovedet og drevet.' },
    { id: 'dd_motor', lag: 'dele', gruppe: 'Drev', navn: 'Stepmotor', def: 'En stepmotor driver pumpen. Den kan køre trykslaget langsomt og sugeslaget hurtigt, så doseringen bliver jævn, og omdrejningstallet styrer, hvor meget der doseres.' },
    { id: 'dd_gear', lag: 'dele', gruppe: 'Drev', navn: 'Gearkasse', def: 'Et støjsvagt tandhjulsgear sætter omdrejningstallet ned og driver krumtappen.' },
    { id: 'dd_plejl', lag: 'dele', gruppe: 'Drev', navn: 'Plejlstang', def: 'Plejlstangen fra krumtappen trækker og skubber membranen. Krumtappen fører membranen hele vejen tilbage hvert slag, så slagvolumenet er det samme hver gang.' },
    { id: 'dd_fjeder', lag: 'dele', gruppe: 'Drev', navn: 'Energifjeder', def: 'Fjederen gemmer energi i sugeslaget og giver den tilbage i trykslaget, så motoren belastes jævnere.' },
    { id: 'dd_hus', lag: 'dele', gruppe: 'Drev', navn: 'Hus', def: 'Huset af glasfiberforstærket plast rummer drevet og elektronikken. Det klikkes fast på monteringspladen.' },
    { id: 'dd_styring', lag: 'dele', gruppe: 'Drev', navn: 'Styreenhed', def: 'Display, taster og et klikhjul til at indstille doseringen. Pumpen kan også styres med et analogt signal eller pulser fra fx en flowmåler.' },
    { id: 'dd_plade', lag: 'dele', gruppe: 'Drev', navn: 'Monteringsplade', def: 'Pladen skrues fast på væggen eller en konsol, og pumpen klikkes på.' },
    { id: 'flow', lag: 'tryk', begreb: 'flow' },
    { id: 'fosforfaeld', lag: 'tryk', begreb: 'fosforfaeld' },
    { id: 'dd_dosering', lag: 'tryk', navn: 'Dosering', def: 'Flowet er slagvolumenet gange antallet af slag. Pumpen ændrer doseringen ved at ændre, hvor hurtigt slagene kommer, og trykket kan være højt, selvom flowet er lille.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 160; // 1 enhed = 160 mm
    const FOR: Kile = [Math.PI, 2 * Math.PI]; // med lodret akse: fjerner z > 0
    const FOR_X: Kile = [Math.PI / 2, (3 * Math.PI) / 2]; // med vandret akse langs x: fjerner z > 0
    const gruppe = new T.Group();
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material) => {
      const g = new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0));
      g.translate(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      return new T.Mesh(g, mat);
    };
    // Vandrette drejede dele om membranens akse og lodrette om ventilernes akse
    const vandret = new T.Group();
    vandret.rotation.y = Math.PI / 2; // lokal z → verdens x
    vandret.position.y = mm(Y_AKSE);
    gruppe.add(vandret);
    const drX = (pkt: [number, number][], mat: THREE.Material, kile: Kile | null = FOR_X) =>
      drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, kile ? { kile } : {});
    const lodret = (x: number, pkt: [number, number][], mat: THREE.Material) => {
      const g = new T.Group();
      g.position.x = mm(x);
      const l = new T.Group();
      l.rotation.x = -Math.PI / 2;
      l.add(drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: FOR }));
      g.add(l);
      return g;
    };
    const form = (pkt: [number, number][]) => {
      const s = new T.Shape();
      pkt.forEach(([a, b], i) => (i ? s.lineTo(mm(a), mm(b)) : s.moveTo(mm(a), mm(b))));
      s.closePath();
      return s;
    };
    const side = (f: THREE.Shape, z0: number, z1: number, mat: THREE.Material) => {
      const g = new T.ExtrudeGeometry(f, { depth: mm(z1 - z0), bevelEnabled: false });
      g.translate(0, 0, mm(z0));
      return new T.Mesh(g, mat);
    };

    // Monteringspladen og huset (en skal med væg, åben i snittet)
    const x0P = X_V + D;
    gruppe.add(kasse(x0P, x0P + PLADE_L, 0, PLADE_T, -PLADE_B / 2, PLADE_B / 2, m.plast));
    const husPlast = m.hus.clone();
    husPlast.color.setHex(0x3c4048);
    const husForm = new T.Shape();
    husForm.moveTo(mm(X_HUS0), mm(PLADE_T));
    husForm.lineTo(mm(X_HUS1), mm(PLADE_T));
    husForm.lineTo(mm(X_HUS1), mm(Y_HUS1));
    husForm.lineTo(mm(X_HUS0), mm(Y_HUS1));
    husForm.closePath();
    husForm.holes.push(new T.Path().moveTo(mm(X_HUS0 + 3), mm(PLADE_T + 3)).lineTo(mm(X_HUS0 + 3), mm(Y_HUS1 - 3)).lineTo(mm(X_HUS1 - 3), mm(Y_HUS1 - 3)).lineTo(mm(X_HUS1 - 3), mm(PLADE_T + 3)).closePath() as THREE.Path);
    gruppe.add(side(husForm, -BREDDE / 2 + 3, BREDDE / 2, husPlast));
    gruppe.add(kasse(X_HUS0, X_HUS1, PLADE_T, Y_HUS1, -BREDDE / 2, -BREDDE / 2 + 3, husPlast));
    // Styreenheden: en kile oven på huset bagtil med displayet på den skrå flade
    gruppe.add(side(form([[92, Y_HUS1], [X_HUS1, Y_HUS1], [X_HUS1, 95], [X_HUS1 + 17, 95], [X_HUS1 + 29, 190], [X_HUS1 + 24, H_TOP], [X_HUS1 + 8, H_TOP - 1], [92, Y_HUS1 + 9]]), -48, 48, husPlast));
    gruppe.add(side(form([[110, Y_HUS1 + 13], [X_HUS1 + 3, H_TOP - 3], [X_HUS1 + 3, H_TOP - 1], [110, Y_HUS1 + 15]]), -38, 38, m.plast)); // displayets dæksel

    // Doseringshovedet: set forfra et snit med kammer foran membranen og boringer op og ned til ventilerne;
    // bagved er hovedet rundt
    const yK0 = Y_AKSE - 30;
    const yK1 = Y_AKSE + 30;
    const yH0 = Y_AKSE - R_HOVED;
    const yH1 = Y_AKSE + R_HOVED;
    const hovedMat = m.plast.clone();
    hovedMat.color.setHex(0xd9dde3);
    const mørk = hovedMat.clone();
    mørk.color.setHex(0x8c939c);
    const hovedBag = hovedMat.clone();
    hovedBag.clippingPlanes = [new T.Plane(new T.Vector3(0, 0, -1), mm(-22))];
    const hoved = new T.Group();
    hoved.add(side(form([[X_HOVED0 + 8, yH0], [X_V - 4, yH0], [X_V - 4, yK0], [X_V - 1, yK0], [X_V - 1, yK1], [X_V - 4, yK1], [X_V - 4, yH1], [X_HOVED0 + 8, yH1], [X_HOVED0, yH1 - 8], [X_HOVED0, yH0 + 8]]), -20, 6, hovedMat));
    hoved.add(side(form([[X_V + 4, yH0], [X_MEMBRAN, yH0], [X_MEMBRAN, yK0], [X_V + 4, yK0]]), -20, 6, hovedMat));
    hoved.add(side(form([[X_V + 4, yK1], [X_MEMBRAN, yK1], [X_MEMBRAN, yH1], [X_V + 4, yH1]]), -20, 6, hovedMat));
    hoved.add(side(form([[X_HOVED0 + 1, yH0 + 1], [X_MEMBRAN - 0.5, yH0 + 1], [X_MEMBRAN - 0.5, yH1 - 1], [X_HOVED0 + 1, yH1 - 1]]), -22, -20, mørk));
    hoved.add(side(form([[X_HOVED0, yH0 + 8], [X_HOVED0 + 8, yH0], [X_MEMBRAN, yH0], [X_MEMBRAN, yH1], [X_HOVED0 + 8, yH1], [X_HOVED0, yH1 - 8]]), -24, -22, hovedMat));
    vandret.add(drX([[0.01, X_HOVED0], [R_HOVED - 8, X_HOVED0], [R_HOVED, X_HOVED0 + 8], [R_HOVED, X_MEMBRAN], [0.01, X_MEMBRAN]], hovedBag, null));
    gruppe.add(hoved);
    // Hovedskruer (de bageste) og udluftningsventilen på forsiden
    for (const v of [(5 * Math.PI) / 4, (7 * Math.PI) / 4]) {
      const skrue = new T.Mesh(new T.CylinderGeometry(mm(2.5), mm(2.5), mm(X_MEMBRAN - X_HOVED0 + 22), 12), m.staalSnit);
      skrue.rotation.z = Math.PI / 2;
      skrue.position.set(mm((X_HOVED0 + X_MEMBRAN + 22) / 2), mm(Y_AKSE + 38 * Math.sin(v)), mm(38 * Math.cos(v)));
      gruppe.add(skrue);
    }
    const yUdluft = Y_AKSE + 26;
    const udluft = new T.Group();
    udluft.position.y = mm(yUdluft - Y_AKSE);
    udluft.add(drX([[0.01, X_HOVED0 - 12], [8, X_HOVED0 - 12], [8, X_HOVED0 - 4], [5, X_HOVED0 - 4], [5, X_HOVED0 + 1], [0.01, X_HOVED0 + 1]], m.plast));
    vandret.add(udluft);

    // Membranen (bevæger sig) og sikkerhedsmembranen, flangen med plade og adskillelseskammer
    const membran = new T.Group();
    membran.add(drX([[0.01, X_MEMBRAN], [32, X_MEMBRAN], [32, X_MEMBRAN + 2], [9, X_MEMBRAN + 2], [9, X_MEMBRAN + 6], [0.01, X_MEMBRAN + 6]], m.keramik));
    membran.add(drX([[0.01, X_MEMBRAN + 8], [30, X_MEMBRAN + 8], [30, X_MEMBRAN + 9.2], [0.01, X_MEMBRAN + 9.2]], m.gummi));
    membran.add(drX([[0.01, X_MEMBRAN + 6], [3.5, X_MEMBRAN + 6], [3.5, 102], [0.01, 102]], m.staalSnit)); // plejlstangen
    membran.add(drX([[3.6, 44], [9, 44], [9, 48], [3.6, 48]], m.staalSnit)); // fjederskål på stangen
    vandret.add(membran);
    vandret.add(drX([[32.2, X_MEMBRAN], [40, X_MEMBRAN], [40, X_HUS0], [34, X_HUS0], [34, X_MEMBRAN + 18], [10, X_MEMBRAN + 18], [10, X_MEMBRAN + 14], [32.2, X_MEMBRAN + 14]], m.plast)); // flange med plade
    const energiFjeder = new T.Group();
    energiFjeder.position.x = mm(X_MEMBRAN + 18);
    energiFjeder.add(fjeder(T, mm(7), mm(1), 0, mm(44 - X_MEMBRAN - 18), 5, m.fjeder, FOR_X));
    vandret.add(energiFjeder);

    // Drevet: krumtap på gearets aksel, gearkasse, stepmotor med tandhjul
    const X_KRUMTAP = 108;
    const SLAG = 5; // membranens slag i animationen (krumtappens radius er det halve)
    const krumtap = new T.Group();
    krumtap.position.set(mm(X_KRUMTAP), mm(Y_AKSE), 0);
    const krumHjul = new T.Mesh(new T.CylinderGeometry(mm(30), mm(30), mm(8), 48), m.roterende);
    krumHjul.rotation.x = Math.PI / 2;
    krumHjul.position.z = mm(-14);
    const tap = new T.Mesh(new T.CylinderGeometry(mm(4), mm(4), mm(14), 24), m.staalSnit);
    tap.rotation.x = Math.PI / 2;
    tap.position.set(mm(-SLAG / 2), 0, mm(-6));
    krumtap.add(krumHjul, tap);
    gruppe.add(krumtap);
    const plejlHoved = new T.Group(); // plejlstangens store ende om tappen
    plejlHoved.add(kasse(-6, 6, -7, 7, -9, 3, m.staalSnit));
    gruppe.add(plejlHoved);
    gruppe.add(kasse(X_HUS0 + 20, X_HUS1 - 8, 80, 152, -BREDDE / 2 + 3, -20, m.plast)); // gearkassens bagdel
    const motor = kasse(X_KRUMTAP - 21, X_KRUMTAP + 21, 22, 64, -40, 12, m.kul);
    gruppe.add(motor, kasse(X_KRUMTAP - 4, X_KRUMTAP + 4, 64, Y_AKSE - 44, -24, -12, m.staalSnit)); // motorens aksel op til tandhjulet
    const motorHjul = new T.Mesh(new T.CylinderGeometry(mm(10), mm(10), mm(8), 24), m.roterende);
    motorHjul.rotation.x = Math.PI / 2;
    motorHjul.position.set(mm(X_KRUMTAP), mm(Y_AKSE - 40), mm(-14)); // griber i krumtaphjulet
    gruppe.add(motorHjul);

    // Ventilerne: sugeventil forneden og trykventil foroven, med kugler, sæder og møtrikker
    gruppe.add(lodret(X_V, [[4.5, C + 8], [9, C + 8], [9, yH0 + 2], [4.5, yH0 + 2]], hovedMat));
    gruppe.add(lodret(X_V, [[2.3, C + 22], [4.5, C + 22], [4.5, C + 24], [2.3, C + 24]], m.gummi)); // sæde
    gruppe.add(lodret(X_V, [[4.5, yH1 - 2], [10, yH1 - 2], [10, B - 8], [4.5, B - 8]], hovedMat));
    gruppe.add(lodret(X_V, [[2.6, yH1 + 5], [4.5, yH1 + 5], [4.5, yH1 + 7], [2.6, yH1 + 7]], m.gummi)); // sæde
    for (const [y0, y1] of [[C, C + 8], [B - 8, B]]) {
      const møtrik = sekskant(T, mm(12), mm(y0), mm(y1), hovedMat, mm(4.5));
      møtrik.rotation.x = -Math.PI / 2;
      møtrik.position.x = mm(X_V);
      gruppe.add(møtrik);
    }
    const sugekugle = new T.Mesh(new T.SphereGeometry(mm(2.2), 24, 16), m.keramik);
    const trykkugle = new T.Mesh(new T.SphereGeometry(mm(3.6), 24, 16), m.keramik);
    gruppe.add(sugekugle, trykkugle);

    // Kemikaliet: op gennem sugeventilen, ind i kammeret og op gennem trykventilen
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const væske = strømbånd(T, [P([[X_V, -40, -1], [X_V, C, -1], [X_V, yH0, -1], [X_V + 3, yK0 + 10, -1.5], [X_V + 4, Y_AKSE, -1.5], [X_V + 3, yK1 - 10, -1.5], [X_V, yH1, -1], [X_V, B, -1], [X_V, B + 60, -1]])], { start: TRYKFARVER.lav, slut: TRYKFARVER.høj, midtVed: 0.5, radius: mm(1.8), fart: 0.2, antal: 10, opacitet: 0.9 });
    gruppe.add(væske.gruppe);

    // Stillingen: krumtappens vinkel φ. Membranen følger tappens vandrette stilling (vist med større slag)
    const stil = (φ: number) => {
      krumtap.rotation.z = φ;
      const tx = X_KRUMTAP - (SLAG / 2) * Math.cos(φ);
      const ty = Y_AKSE - (SLAG / 2) * Math.sin(φ);
      plejlHoved.position.set(mm(tx), mm(ty), 0);
      const dx = (SLAG / 2) * -Math.cos(φ); // −: membranen fremme (trykslag)
      membran.position.z = mm(dx); // vandret: lokal z er verdens x
      energiFjeder.scale.z = (44 + dx - X_MEMBRAN - 18) / (44 - X_MEMBRAN - 18);
      const suger = Math.sin(φ) > 0; // membranen går tilbage: sugeslag
      sugekugle.position.set(mm(X_V), mm(C + 24 + 2.2 + (suger ? 3 : 0)), 0);
      trykkugle.position.set(mm(X_V), mm(yH1 + 7 + 3.6 + (suger ? 0 : 3)), 0);
    };
    stil(0);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        dd_hoved: p(X_HOVED0 + 6, Y_AKSE - 20),
        dd_sug: p(X_V + 7, C + 14),
        dd_tryk: p(X_V + 7.5, B - 14),
        dd_membran: p(X_MEMBRAN + 1, Y_AKSE + 22),
        dd_sikker: p(X_MEMBRAN + 8.6, Y_AKSE - 22),
        dd_udluft: p(X_HOVED0 - 12, yUdluft + 6),
        dd_flange: p(40, Y_AKSE + 37),
        dd_motor: p(X_KRUMTAP, 40),
        dd_gear: p(140, 140, -20),
        dd_plejl: p(70, Y_AKSE + 3.5),
        dd_fjeder: p(X_MEMBRAN + 26, Y_AKSE + 7, -1),
        dd_hus: p(X_HUS1 - 1.5, 60),
        dd_styring: p(180, 180, 48),
        dd_plade: p(x0P + 100, PLADE_T / 2),
        flow: p(X_V, B + 30, -1),
        fosforfaeld: p(X_V, -20, -1),
        dd_dosering: p(X_V + 4, Y_AKSE, -1.5),
      },
      lagObjekter: { tryk: [væske.gruppe] },
      kamera: { position: [1.15, 1.05, 2.75], mål: [0.5, 0.62, 0] },
      opdater(t) {
        stil(t * 2);
        væske.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        sug: { punkt: p(X_V, C), retning: new T.Vector3(0, -1, 0), dn: 10 },
        tryk: { punkt: p(X_V, B), retning: new T.Vector3(0, 1, 0), dn: 10 },
      },
    };
  },
};

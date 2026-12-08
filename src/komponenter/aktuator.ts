// Pneumatisk membranaktuator (ventildrev) til reguleringsventiler, Spirax Sarco PN9220E (fjeder skubber spindlen ud).
// Tegnet efter Spirax Sarco's tekniske information TI-P357-30: snittegningen med de nummererede dele (s. 3),
// målene F og G (s. 5) og membranarealet, fjederområdet og vandringen (s. 2). Snittegningen viser størrelsen med
// flere fjedre og er skaleret efter højden F; det, der er målt på den, står i kommentarerne.
// y er højden fra ågets fod, og spindlens akse er y-aksen. Forsiden (z > 0) er skåret væk. Uden luft skubber
// fjedrene spindlen ned (ud); styreluft under membranen løfter pladen og trykker fjedrene sammen.
import type * as THREE from 'three';
import { drej, fjeder, materialer, sekskant, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet. Mål i mm.
const F = 300; // fra ågets fod til membranhusets top
const G = 300; // flangens diameter
const FJEDER: [number, number] = [0.2, 1.0]; // fjederområdet i bar
const VANDRING = 20;
// Målt på snittegningen (skaleret efter F)
const R_HUS = 124.5; // membranhusets radius udvendig
const Y_FL = [238, 246]; // flangerne med membranen imellem
const Y_HUS_BUND = 177.2; // underhusets bund = ågets top
const R_KNOP = 49; // ågets top
const Y_KNOP = 145; // ågets top forneden (bøsningens bund)
const R_BEN = [49, 69.7]; // ågets ben
const Y_FOD = 9; // ågets fodring
const R_FOD = 18.5; // fodringens boring
const R_PLADE = 108; // membranpladen
const Y_PLADE = 201; // membranpladens bund i hvile
const Y_PLADE_KANT = 244.6; // pladens kant
const R_FJ = 72; // fjederkransen
const D_FJ = 50; // de ydre fjedres diameter
const T_FJ = 9; // trådtykkelsen
const R_SPINDEL = 7.2;
const Y_SPINDEL_TOP = 268;
const Y_KOBLING = [63, 82.5]; // klemmen, der samler spindlen med ventilspindlen
const Y_SKALA = [67, 102];

// Antaget
const VÆG = 3;
const R_HJ = 14; // hjørneradius på husene
const N_FJ = 6; // antal ydre fjedre
const BEN_D = 12; // benenes halve dybde
const Y_STUDS = 205; // luftstudsens højde på underhuset

export const aktuator: Komponent = {
  id: 'aktuator',
  titel: 'Aktuator',
  beskrivelse: 'Pneumatisk membranaktuator til en reguleringsventil skåret op: styreluft under membranen løfter membranpladen og spindlen mod fjedrene. Uden luft skubber fjedrene spindlen ud, så ventilen går i sin sikre stilling. Vandringen aflæses på skalaen i åget.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'PN9000 Series Pneumatic Actuators for use with Spira-trol Control Valves (technical information)',
    udgiver: 'Spirax Sarco',
    udgave: 'TI-P357-30 CTLS Issue 13; linket går til Spirax Sarcos egen, nyere udgave, og mål, fjederområde og vandring er de samme i Issue 18',
    url: 'https://content.spiraxsarco.com/-/media/spiraxsarco/international/documents/en/ti/pn9000-ti-p357-30-en.ashx?rev=7fe2afd4f2664dacab0b27280692bd2d',
    model: 'PN9220E: membranareal i den mellemste størrelse, laveste fjederområde, fjederen skubber spindlen ud',
    maal: [
      'Højden fra ågets fod til membranhusets top og flangens diameter (målskitsen)',
      'Membranarealet, fjederområdet og vandringen (tabellerne)',
      'Husets, pladens, fjedrenes, spindlens, ågets, koblingens og skalaens form og placering, skaleret efter højden på snittegningen',
      'Stykliste og materialer: åg, membranhuse, membranplade, membran, fjedre, spindel, skive, afstandsrør, O-ring, kobling, adapter, krave, klemme, skala og udluftningsprop',
    ],
    antaget: [
      'Snittegningen viser en størrelse med flere fjedre; antallet af fjedre i kransen og midterfjederen er antaget',
      'Rullemembranen er tegnet som en skørt langs pladens kant, der bliver kortere, når pladen løftes',
      'Ågets ben er tegnet som to lige ben med en antaget dybde; luftstudsen, løfteøjerne og flangeboltene er placeret efter fotoet og tegningerne uden mål',
      'Ventilspindlen under koblingen er kun vist et kort stykke',
    ],
    stykliste: 'Den nummererede snittegning med materialeliste (s. 3)',
  },
  dele: [
    { navn: 'Åg', label: 'ak_aag' },
    { navn: 'Øvre og nedre membranhus', label: 'ak_hus' },
    { navn: 'Membran (rullemembran)', label: 'ak_membran' },
    { navn: 'Membranplade', label: 'ak_plade' },
    { navn: 'Fjedre', label: 'ak_fjeder' },
    { navn: 'Spindel med skive, afstandsrør og O-ring', label: 'ak_spindel' },
    { navn: 'Kobling: konnektor, adapter, krave og klemme', label: 'ak_kobling' },
    { navn: 'Skala', label: 'ak_skala' },
    { navn: 'Udluftningsprop', label: 'ak_ude' },
    { navn: 'Lufttilslutning', label: 'ak_luft' },
    { navn: 'Løfteøjer og flangebolte', label: 'ak_flange' },
  ],
  labels: [
    { id: 'ak_aag', lag: 'dele', gruppe: 'Aktuator', navn: 'Åg', def: 'Åget af støbejern bærer membranhuset og spændes fast på ventilens dæksel. Gennem vinduerne kan man se koblingen og aflæse vandringen.' },
    { id: 'ak_hus', lag: 'dele', gruppe: 'Aktuator', navn: 'Membranhus', def: 'De to halvdele er boltet sammen om membranens kant. Under membranen er luftkammeret; over den sidder fjedrene, og rummet er udluftet til det fri.' },
    { id: 'ak_membran', lag: 'dele', gruppe: 'Aktuator', navn: 'Membran', def: 'En rullemembran af armeret gummi. Den ruller langs pladens kant, så det virksomme areal er næsten det samme over hele vandringen, og kraften bliver lineær.' },
    { id: 'ak_plade', lag: 'dele', gruppe: 'Aktuator', navn: 'Membranplade', def: 'Pladen af aluminium overfører luftens kraft på membranen til spindlen. Fjedrene står på pladens overside.' },
    { id: 'ak_fjeder', lag: 'dele', gruppe: 'Aktuator', navn: 'Fjedre', def: 'Fjedrene skubber spindlen ud, når der ikke er luft. Fjederområdet er de tryk, hvor spindlen begynder og slutter sin vandring.' },
    { id: 'ak_spindel', lag: 'dele', gruppe: 'Aktuator', navn: 'Spindel', def: 'Spindlen går fra membranpladen gennem en bøsning med tætninger i ågets top. Tætningerne holder luften i kammeret under membranen.' },
    { id: 'ak_kobling', lag: 'dele', gruppe: 'Aktuator', navn: 'Kobling', def: 'Klemmen samler aktuatorens spindel med ventilens spindel. Med konnektoren indstilles, hvor ventilen lukker.' },
    { id: 'ak_skala', lag: 'dele', gruppe: 'Aktuator', navn: 'Skala', def: 'En viser på koblingen følger spindlen langs skalaen, så ventilens stilling kan aflæses på stedet.' },
    { id: 'ak_ude', lag: 'dele', gruppe: 'Hus og tilslutning', navn: 'Udluftningsprop', def: 'Rummet over membranen står i forbindelse med det fri gennem proppen, så fjedrene ikke arbejder mod et indespærret tryk.' },
    { id: 'ak_luft', lag: 'dele', gruppe: 'Hus og tilslutning', navn: 'Lufttilslutning', def: 'Styreluften kommer fra positioneren eller en I/P-omformer og føres ind i kammeret under membranen.' },
    { id: 'ak_flange', lag: 'dele', gruppe: 'Hus og tilslutning', navn: 'Flange og løfteøjer', def: 'Boltene i flangen holder membranen klemt mellem husene. Fjedrene står i spænd, så husene skilles først, når fjedrene er aflastet.' },
    { id: 'ak_tryk', lag: 'tryk', navn: 'Styreluft', def: 'Luftens tryk gange membranens areal giver kraften, der løfter pladen. Spindlen står stille, til kraften er større end fjedrenes forspænding.' },
    { id: 'ak_sikker', lag: 'tryk', navn: 'Sikker stilling', def: 'Svigter luften, skubber fjedrene spindlen ud. Ventilen er derfor valgt, så den går i den stilling, der er sikker for anlægget.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 110; // 1 enhed = 110 mm
    const FOR: Kile = [Math.PI, 2 * Math.PI]; // med lodret akse: fjerner z > 0
    const gruppe = new T.Group();
    // Drejede dele om den lodrette akse; mål angiver gruppen, de skal i (de bevægelige dele flyttes som gruppe)
    const lodGruppe = (mål: THREE.Object3D) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2; // lokal z → verdens y
      mål.add(g);
      return g;
    };
    const lod = lodGruppe(gruppe);
    const dr = (pkt: [number, number][], mat: THREE.Material, g: THREE.Object3D = lod) => g.add(drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: FOR }));
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material, mål: THREE.Object3D = gruppe) => {
      const g = new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0));
      g.translate(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      const me = new T.Mesh(g, mat);
      mål.add(me);
      return me;
    };
    // Bue fra vinkel a0 til a1 om (r, y) med radius ρ
    const bue = (rc: number, yc: number, ρ: number, a0: number, a1: number, n = 6): [number, number][] =>
      Array.from({ length: n + 1 }, (_, i) => {
        const a = a0 + ((a1 - a0) * i) / n;
        return [rc + ρ * Math.cos(a), yc + ρ * Math.sin(a)] as [number, number];
      });

    const blå = m.plast.clone();
    blå.color.setHex(0x5b7fa8); // husene er pulverlakerede
    const åg = m.staalSnit.clone();
    åg.color.setHex(0x5f6670);
    const sølv = m.staalSnit.clone();
    sølv.color.setHex(0xd4d8de);

    // Åget: fodring, to ben og toppen med boringen til bøsningen
    dr([[R_FOD, 0], [R_BEN[1], 0], [R_BEN[1], Y_FOD], [R_FOD, Y_FOD]], åg);
    dr([[21.7, Y_KNOP], [R_KNOP, Y_KNOP], [R_KNOP, Y_HUS_BUND], [21.7, Y_HUS_BUND]], åg);
    for (const s of [1, -1]) {
      const f = new T.Shape();
      // Benets øverste del går ind i toppen, så de hænger sammen
      const pkt: [number, number][] = [[R_BEN[0], Y_FOD], [R_BEN[1], Y_FOD], [R_BEN[1], 160], [R_KNOP, Y_HUS_BUND], [42, Y_HUS_BUND], [42, Y_KNOP], [R_BEN[0], Y_KNOP]];
      const ordnet = s > 0 ? pkt : pkt.map(([x, y]) => [-x, y] as [number, number]).reverse();
      ordnet.forEach(([x, y], i) => (i ? f.lineTo(mm(x), mm(y)) : f.moveTo(mm(x), mm(y))));
      f.closePath();
      const g = new T.ExtrudeGeometry(f, { depth: mm(2 * BEN_D), bevelEnabled: false });
      g.translate(0, 0, -mm(BEN_D));
      gruppe.add(new T.Mesh(g, åg));
    }
    // Bøsningen i ågets top med to tætninger
    dr([[R_SPINDEL + 0.3, Y_KNOP], [21.7, Y_KNOP], [21.7, Y_HUS_BUND + VÆG], [R_SPINDEL + 0.3, Y_HUS_BUND + VÆG], [R_SPINDEL + 0.3, 166], [12, 166], [12, 158], [R_SPINDEL + 0.3, 158]], m.bronze);
    dr([[R_SPINDEL, 158], [12, 158], [12, 166], [R_SPINDEL, 166]], m.gummi); // tætningen ligger an mod spindlen

    // Membranhusene: nedre med flange, øvre med flange og prop i toppen
    const yIndB = Y_HUS_BUND + VÆG;
    // Det nedre hus i tre dele; ud for luftstudsen er væggen skåret lidt længere tilbage, så hullet ses
    const yStuds: [number, number] = [Y_STUDS - 7, Y_STUDS + 7];
    dr([
      [21.7, Y_HUS_BUND], ...bue(R_HUS - R_HJ, Y_HUS_BUND + R_HJ, R_HJ, -Math.PI / 2, 0), [R_HUS, yStuds[0]],
      [R_HUS - VÆG, yStuds[0]], ...bue(R_HUS - R_HJ, Y_HUS_BUND + R_HJ, R_HJ - VÆG, 0, -Math.PI / 2), [21.7, yIndB],
    ], blå);
    lod.add(drej(T, ([[R_HUS - VÆG, yStuds[0]], [R_HUS, yStuds[0]], [R_HUS, yStuds[1]], [R_HUS - VÆG, yStuds[1]]] as [number, number][]).map(([r, y]) => [mm(r), mm(y)] as [number, number]), blå, { kile: [Math.PI - 0.06, 2 * Math.PI] }));
    dr([[R_HUS - VÆG, yStuds[1]], [R_HUS, yStuds[1]], [R_HUS, Y_FL[0]], [G / 2, Y_FL[0]], [G / 2, Y_FL[0] + 3.5], [R_HUS - VÆG, Y_FL[0] + 3.5]], blå);
    const yTop = F;
    dr([
      [6, yTop], ...bue(R_HUS - R_HJ, yTop - R_HJ, R_HJ, Math.PI / 2, 0), [R_HUS, Y_FL[1]], [G / 2, Y_FL[1]], [G / 2, Y_FL[1] - 3.5],
      [R_HUS - VÆG, Y_FL[1] - 3.5], ...bue(R_HUS - R_HJ, yTop - R_HJ, R_HJ - VÆG, 0, Math.PI / 2), [6, yTop - VÆG],
    ], blå);
    dr([[3, yTop - VÆG], [6, yTop - VÆG], [6, yTop + 10], [8, yTop + 10], [8, yTop + 14], [3, yTop + 14]], m.bronze); // udluftningsproppen i hullet i toppen
    // Membranens klemte kant mellem flangerne
    dr([[R_PLADE, Y_FL[0] + 3.5], [G / 2 - 12, Y_FL[0] + 3.5], [G / 2 - 12, Y_FL[1] - 3.5], [R_PLADE, Y_FL[1] - 3.5]], m.gummi);
    // Flangeboltene og løfteøjerne
    for (let i = 0; i < 12; i++) {
      const v = (i * Math.PI) / 6 + Math.PI / 12;
      const b = new T.Group();
      b.position.set(mm(137 * Math.cos(v)), 0, mm(137 * Math.sin(v)));
      b.rotation.x = -Math.PI / 2;
      b.add(sekskant(T, mm(7), mm(Y_FL[1]), mm(Y_FL[1] + 6), m.staalSnit));
      b.add(sekskant(T, mm(7), mm(Y_FL[0] - 6), mm(Y_FL[0]), m.staalSnit));
      gruppe.add(b);
    }
    for (const s of [1, -1]) {
      const øje = new T.Mesh(new T.TorusGeometry(mm(12), mm(4), 12, 32), m.staalSnit);
      øje.position.set(mm(s * 143), mm(Y_FL[1] + 23), 0);
      gruppe.add(øje);
      kasse(s * 143 - 6, s * 143 + 6, Y_FL[1], Y_FL[1] + 7, -6, 6, m.staalSnit);
    }
    // Luftstudsen på underhuset (mod −x)
    const studs = new T.Group();
    studs.rotation.y = Math.PI / 2;
    studs.position.set(mm(-R_HUS - 16), mm(Y_STUDS), 0);
    studs.add(drej(T, ([[3.5, 0], [7, 0], [7, 16], [3.5, 16]] as [number, number][]).map(([r, s]) => [mm(r), mm(s)] as [number, number]), m.staalSnit, { kile: [Math.PI / 2, (3 * Math.PI) / 2] }));
    gruppe.add(studs);

    // Det, der bevæger sig med spindlen: membranplade, membranens bund, spindel, skive, afstandsrør, møtrik,
    // konnektor, klemme med viser og ventilspindlen
    const stamme = new T.Group();
    gruppe.add(stamme);
    const lodS = lodGruppe(stamme);
    const yP = Y_PLADE;
    dr([[R_SPINDEL, yP - 3], [20, yP - 3], [25, yP], [R_PLADE, yP], [R_PLADE, Y_PLADE_KANT], [R_PLADE - VÆG, Y_PLADE_KANT], [R_PLADE - VÆG, yP + VÆG], [27, yP + VÆG], [22, yP + 6], [R_SPINDEL, yP + 6]], m.alu, lodS);
    dr([[25, yP - 1.5], [R_PLADE, yP - 1.5], [R_PLADE, yP], [25, yP]], m.gummi, lodS);
    dr([[0.01, 92], [R_SPINDEL, 92], [R_SPINDEL, Y_SPINDEL_TOP], [0.01, Y_SPINDEL_TOP]], m.staalSnit, lodS);
    dr([[R_SPINDEL, yP - 6], [20, yP - 6], [20, yP - 3], [R_SPINDEL, yP - 3]], m.staalSnit, lodS); // skiven under pladen
    dr([[R_SPINDEL, yP + 6], [12, yP + 6], [12, 259], [R_SPINDEL, 259]], m.staalSnit, lodS); // afstandsrøret
    const møtrik = sekskant(T, mm(12.7), mm(259), mm(Y_SPINDEL_TOP - 1), m.staalSnit, mm(R_SPINDEL));
    lodS.add(møtrik);
    lodS.add(sekskant(T, mm(12.7), mm(97), mm(105), m.staalSnit, mm(R_SPINDEL))); // konnektoren
    kasse(-27, 27, Y_KOBLING[0], Y_KOBLING[1], -10, 10, sølv, stamme); // klemmen
    dr([[0.01, Y_KOBLING[1]], [6, Y_KOBLING[1]], [6, 92], [0.01, 92]], m.staalSnit, lodS); // adapteren mellem konnektor og klemme
    dr([[6, 86], [10, 86], [10, 89], [6, 89]], m.staalSnit, lodS); // kraven
    kasse(-46, -27, 76, 78, -2, 2, m.staalSnit, stamme); // viseren
    dr([[0.01, 40], [6, 40], [6, Y_KOBLING[0]], [0.01, Y_KOBLING[0]]], m.staalSnit, lodS); // ventilspindlen
    // Skalaen på venstre bens inderside
    kasse(-R_BEN[0], -R_BEN[0] + 3, Y_SKALA[0], Y_SKALA[1], -6, 6, sølv);

    // Membranens skørt langs pladens kant: fra flangen ned til pladens bund; bliver kortere, når pladen løftes
    const skørt = lodGruppe(gruppe);
    const yKlem = Y_FL[0] + 3.5;
    const lSkørt = yKlem - (yP - 1.5);
    skørt.position.y = mm(yKlem);
    dr([[R_PLADE, -lSkørt], [R_PLADE + 1.5, -lSkørt], [R_PLADE + 1.5, 0], [R_PLADE, 0]], m.gummi, skørt);

    // Fjedrene: en krans og en midterfjeder fra pladens overside til husets loft
    // Trådens midte ligger en halv trådtykkelse over sædet og under loftet, så tråden hviler på fladerne
    const yLoft = yTop - VÆG;
    const fjedre: { g: THREE.Group; bund: number; l: number }[] = [];
    const nyFjeder = (x: number, z: number, r: number, t: number, n: number, sæde: number) => {
      const bund = sæde + t / 2;
      const l = yLoft - t / 2 - bund;
      const g = new T.Group();
      g.position.set(mm(x), mm(bund), mm(z));
      g.rotation.x = -Math.PI / 2;
      g.add(fjeder(T, mm(r), mm(t / 2), 0, mm(l), n, m.fjeder));
      gruppe.add(g);
      fjedre.push({ g, bund, l });
    };
    for (let i = 0; i < N_FJ; i++) {
      const v = (i * 2 * Math.PI) / N_FJ;
      nyFjeder(R_FJ * Math.cos(v), R_FJ * Math.sin(v), D_FJ / 2, T_FJ, 8, yP + VÆG);
    }
    nyFjeder(0, 0, 22, 7, 7, yP + 6);

    // Styreluften ind under membranen
    const P = (pkt: number[][]) => pkt.map(([x, y]) => [mm(x), mm(y), mm(1.5)] as [number, number, number]);
    const luft = strømbånd(T, [P([[-R_HUS - 20, Y_STUDS], [-R_HUS + 2, Y_STUDS], [-112, 195], [-90, yIndB + 6], [-55, yIndB + 6], [-30, yIndB + 6]])], {
      start: TRYKFARVER.høj, radius: mm(2.2), fart: 0.4, antal: 12, opacitet: 0.9,
    });
    gruppe.add(luft.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    const ankre = {
      ak_aag: p(R_BEN[1] - 2, 60, 0),
      ak_hus: p(-R_HUS + 1.5, 270, 0),
      ak_membran: p(R_PLADE + 0.8, 225, 0),
      ak_plade: p(60, yP + 1.5, 0),
      ak_fjeder: p(-R_FJ - D_FJ / 2, yLoft - T_FJ / 2, 0),
      ak_spindel: p(0, 130, 0),
      ak_kobling: p(15, (Y_KOBLING[0] + Y_KOBLING[1]) / 2, 0),
      ak_skala: p(-R_BEN[0] + 3, 85, 0),
      ak_ude: p(5, yTop + 12, 0),
      ak_luft: p(-R_HUS - 10, Y_STUDS + 6, 0),
      ak_flange: p(143 + 12, Y_FL[1] + 23, 0),
      ak_tryk: p(-70, yIndB + 6, 1.5),
      ak_sikker: p(R_FJ + D_FJ / 2, yLoft - T_FJ / 2, 0),
    };
    const flyt = ['ak_plade', 'ak_kobling', 'ak_spindel'] as const;
    const start = Object.fromEntries(flyt.map((n) => [n, ankre[n].y]));

    // s = spindlens løft i mm (nul uden luft); trykket i bar
    const stil = (s: number, tryk: number) => {
      stamme.position.y = mm(s);
      skørt.scale.z = (lSkørt - s) / lSkørt;
      for (const f of fjedre) {
        f.g.position.y = mm(f.bund + s);
        f.g.scale.z = (f.l - s) / f.l;
      }
      for (const n of flyt) ankre[n].y = start[n] + mm(s);
      luft.gruppe.scale.setScalar(tryk > 0.02 ? 1 : 1e-4);
    };
    stil(0, 0);

    return {
      gruppe,
      ankre,
      lagObjekter: { tryk: [luft.gruppe] },
      kamera: { position: [3.2, 3.4, 4.6], mål: [0, 1.55, 0] },
      opdater(t) {
        // Trykket stiger, holdes, luftes ud og holdes; spindlen følger inden for fjederområdet
        const f = (t % 8) / 8;
        const tryk = 1.2 * (f < 0.1 ? 0 : f < 0.4 ? (f - 0.1) / 0.3 : f < 0.55 ? 1 : f < 0.85 ? 1 - (f - 0.55) / 0.3 : 0);
        const s = VANDRING * Math.min(1, Math.max(0, (tryk - FJEDER[0]) / (FJEDER[1] - FJEDER[0])));
        stil(s, tryk);
        luft.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        luft: { punkt: p(-R_HUS - 16, Y_STUDS, 0), retning: new T.Vector3(-1, 0, 0), dn: 8 },
        ventil: { punkt: p(0, 0, 0), retning: new T.Vector3(0, -1, 0), dn: 2 * R_FOD },
      },
    };
  },
};

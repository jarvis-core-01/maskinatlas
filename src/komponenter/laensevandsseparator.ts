// Lænsevandsseparator (separator til olieholdigt lænsevand, femten ppm) RWO Veolia OWS-COM til en halv kubikmeter i
// timen, tegnet efter RWO's brochure "OWS-COM Oily Water Separator" (9.2016): måltabellen (højde A, bredde B og dybde
// C), tegningen i tre visninger med positionslisten og teksten om virkemåden. Tegningen er "kun til information" og
// passer bedst til typen til en halv kubikmeter i timen; delene er placeret efter den og skaleret efter A, B og C.
// Rækkefølgen ved olieudløb og skylning og omløbet om adsorberen er fra RWO's manual til den beslægtede SKIT/S-DEB.
// Beholderens akse er y, gulvet y = 0. Beholderen står til venstre (−x), adsorberen bagest til højre, pumpen og
// oliemåleren foran til højre og styreskabet foran. Kvarten af beholderen mod venstre og frem (x < 0 og z > 0) er
// skåret væk; rammen, styreskabet og rørene uden for beholderen er hele.
import type * as THREE from 'three';
import { drej, materialer, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra måltabellen (typen til en halv kubikmeter i timen). Mål i mm.
const A = 1050; // højde
const B = 970; // bredde
const C = 750; // dybde
// Målt på tegningen og skaleret efter A, B og C (beholderens akse er nulpunktet)
const X_VENSTRE = -346; // bredden går fra olieudløbets flange ...
const X_HØJRE = X_VENSTRE + B; // ... til adsorberens dæksel
const Z_BAG = -313; // dybden går fra trevejsventilens flange ...
const Z_FOR = Z_BAG + C; // ... til styreskabets front
const R_SKAL = 255; // beholderens kappe
const R_FL = 285; // flangen
const Y_FL = 800; // flangen mellem kappe og dæksel
const Y_TOP = 995; // dækslets top
const ADS = { x: 500, z: -94, r: 105, rDæksel: 124 }; // adsorberen
const PUMPE = { x: 314, z: 192 }; // pumpens akse
const VENTIL3 = { x: 314, y: 910, z: -250 }; // trevejsventilen
// Antaget
const Y_COAL0 = 300; // coalescerens underside
const Y_COAL1 = 560; // coalescerens overside
const Y_OLIE = 905; // olielagets underside i kuplen
const Y_INDLØB = 680;

export const laensevandsseparator: Komponent = {
  id: 'laensevandsseparator',
  titel: 'Lænsevandsseparator',
  beskrivelse: 'Lænsevandsseparator i to trin, skåret op i separatorbeholderen: pumpen suger lænsevandet gennem beholderen, hvor de små oliedråber samles i en coalescer og stiger op i oliekuplen. Andet trin er en adsorber, som tager resten af olien. En oliemåler styrer, om vandet går over bord eller tilbage til lænsevandstanken.',
  fag: 'Miljøteknik og renseanlæg',
  kilde: {
    titel: 'OWS-COM Oily Water Separator',
    udgiver: "RWO Veolia (Veolia Water Technologies), hentet fra RWO's egen side på ShipServ",
    udgave: '9.2016',
    url: 'https://www.shipserv.com/ShipServ/pages/profiles/58480/documents/RWO-Veolia-OWS_COM_8_2016_WEB.pdf',
    model: 'OWS-COM type 0.5 til en halv kubikmeter i timen',
    maal: [
      'Højde, bredde og dybde for typen til en halv kubikmeter i timen (måltabellen)',
      'Delene og deres placering efter tegningen og positionslisten: beholder med boltet dæksel, niveauelektrode, elvarmer, olieudløb, skylleudløb, skyllevand ind, pumpe, adsorber, oliemåler, styreskab, indløb og trevejsventil til over bord og til lænsevandstanken',
      'Coalescer med automatisk skylning, sugende pumpe, andet trin med adsorber og automatisk omløb, og alarm ved femten ppm (brochurens tekst)',
    ],
    antaget: [
      'Tegningen er kun til information og passer bedst til typen til en halv kubikmeter i timen; delene er placeret efter den og skaleret efter højden, bredden og dybden',
      'Beholderens indre (coalescerens form og højde, hvor indløbet munder ud, varmeren og udløbet forneden) og rørføringen mellem delene er antaget',
      "Rækkefølgen ved olieudløb og skylning og elektroden med tre stave er fra RWO's manual til den beslægtede SKIT/S-DEB",
      'Omløbsventilen ved adsorberen og prøveledningen til oliemåleren er ikke tegnet',
    ],
    stykliste: 'Tegningens positionsliste',
  },
  dele: [
    { navn: 'Separatorbeholder med boltet dæksel', label: 'ls_beholder' },
    { navn: 'Indløb for lænsevand', label: 'ls_indloeb' },
    { navn: 'Elvarmer', label: 'ls_varmer' },
    { navn: 'Coalescer', label: 'ls_coalescer' },
    { navn: 'Oliekuppel', label: 'ls_kuppel' },
    { navn: 'Niveauelektrode', label: 'ls_elektrode' },
    { navn: 'Olieudløb med ventil', label: 'ls_olieud' },
    { navn: 'Skyllevand ind og skylleudløb', label: 'ls_skyl' },
    { navn: 'Excenterskruepumpe med motor', label: 'ls_pumpe' },
    { navn: 'Adsorber', label: 'ls_adsorber' },
    { navn: 'Oliemåler', label: 'ls_omd' },
    { navn: 'Trevejsventil', label: 'ls_treveje' },
    { navn: 'Styreskab', label: 'ls_styring' },
  ],
  labels: [
    { id: 'ls_beholder', lag: 'dele', gruppe: 'Første trin', navn: 'Separatorbeholder', def: 'Første trin. Beholderen er fuld af vand under drift. Dækslet er boltet på og tages af, når coalesceren skal skiftes.' },
    { id: 'ls_indloeb', lag: 'dele', gruppe: 'Første trin', navn: 'Indløb', def: 'Lænsevandet kommer ind over coalesceren, hvor den frie olie straks kan stige op.' },
    { id: 'ls_varmer', lag: 'dele', gruppe: 'Første trin', navn: 'Elvarmer', def: 'Varmen gør olien tyndere, så dråberne lettere stiger op. Varmeren slukker, mens der skylles.' },
    { id: 'ls_coalescer', lag: 'dele', gruppe: 'Første trin', navn: 'Coalescer', def: 'Et meget åbent, porøst lag. De små oliedråber hænger fast, løber sammen til store dråber og stiger op, mens vandet fortsætter ned.' },
    { id: 'ls_kuppel', lag: 'dele', gruppe: 'Første trin', navn: 'Oliekuppel', def: 'Øverst under dækslet er vandet roligt, og olien samles som et lag.' },
    { id: 'ls_elektrode', lag: 'dele', gruppe: 'Første trin', navn: 'Niveauelektrode', def: 'Elektroden har tre stave og mærker, hvor langt olielaget når ned. Når der er olie nok, åbner styringen for olieudløbet.' },
    { id: 'ls_olieud', lag: 'dele', gruppe: 'Første trin', navn: 'Olieudløb', def: 'Pumpen og varmeren stopper, ventilen åbner, og skyllevandets tryk presser olien ud til spildolietanken.' },
    { id: 'ls_skyl', lag: 'dele', gruppe: 'Første trin', navn: 'Skyllevand', def: 'Efter olieudløbet skylles coalesceren baglæns med rent vand, som går ud gennem skylleudløbet på dækslet.' },
    { id: 'ls_pumpe', lag: 'dele', gruppe: 'Pumpe og andet trin', navn: 'Excenterskruepumpe', def: 'Pumpen står efter første trin og suger vandet igennem. Så knuser pumpen ikke olien til små dråber, før den er skilt fra.' },
    { id: 'ls_adsorber', lag: 'dele', gruppe: 'Pumpe og andet trin', navn: 'Adsorber', def: 'Andet trin. Elementerne binder resten af olien og andre kulbrinter. Er vandet fra første trin rent nok, går det uden om, så elementerne holder længere.' },
    { id: 'ls_omd', lag: 'dele', gruppe: 'Pumpe og andet trin', navn: 'Oliemåler', def: 'Måleren tager prøver af vandet og måler olien i ppm (milliontedele). Over femten ppm giver den alarm, og trevejsventilen sender vandet tilbage.' },
    { id: 'ls_treveje', lag: 'dele', gruppe: 'Pumpe og andet trin', navn: 'Trevejsventil', def: 'Ventilen sender vandet over bord, når det er rent nok, og ellers tilbage til lænsevandstanken.' },
    { id: 'ls_styring', lag: 'dele', gruppe: 'Pumpe og andet trin', navn: 'Styreskab', def: 'Styringen kører pumpen, varmeren og ventilerne efter elektroden og oliemåleren.' },
    { id: 'ls_laensevand', lag: 'tryk', navn: 'Lænsevand', def: 'Pumpen suger lænsevandet ind foroven og ned gennem coalesceren. Trykket i beholderen er lidt under trykket i lænsen.' },
    { id: 'ls_olie', lag: 'tryk', navn: 'Olie', def: 'De store dråber stiger op i kuplen. Ved olieudløbet presser skyllevandet olien ud gennem ventilen på dækslet.' },
    { id: 'ls_rent', lag: 'tryk', navn: 'Renset vand', def: 'Vandet går fra bunden af beholderen gennem pumpen og adsorberen til trevejsventilen.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 200; // 1 enhed = 200 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(1, 0, 0), 0), new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit, kryds: true });
    const lakSnit = m.hus.clone();
    lakSnit.color.setHex(0x6f8fa6);
    const lak = new T.MeshStandardMaterial({ color: 0x6f8fa6, roughness: 0.55, metalness: 0.1, side: T.DoubleSide });
    const motorLak = new T.MeshStandardMaterial({ color: 0x3d5a80, roughness: 0.5, metalness: 0.2, side: T.DoubleSide });
    const skab = new T.MeshStandardMaterial({ color: 0xd9dcd2, roughness: 0.6, metalness: 0.1, side: T.DoubleSide });
    const skærm = new T.MeshStandardMaterial({ color: 0x1d2833, roughness: 0.3, side: T.DoubleSide });
    const ventilMat = m.leje;
    const coalMat = m.plast.clone();
    coalMat.color.setHex(0xc9b27c);
    const olieMat = new T.MeshStandardMaterial({ color: 0x6b4410, roughness: 0.3, transparent: true, opacity: 0.8, depthWrite: false, side: T.DoubleSide, clippingPlanes: snit, clipIntersection: true });
    const gruppe = new T.Group();

    const V = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    // Rør (lukket cylinder) mellem to punkter
    const rør = (a: [number, number, number], b: [number, number, number], r: number, mat: THREE.Material) => {
      const pa = V(...a);
      const pb = V(...b);
      const me = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), pa.distanceTo(pb), 24), mat);
      me.position.copy(pa).add(pb).multiplyScalar(0.5);
      me.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), pb.clone().sub(pa).normalize());
      gruppe.add(me);
    };
    const kugle = (p: [number, number, number], r: number, mat: THREE.Material) => {
      const me = new T.Mesh(new T.SphereGeometry(mm(r), 24, 16), mat);
      me.position.copy(V(...p));
      gruppe.add(me);
    };
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), mat);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      gruppe.add(me);
    };
    // Drejet del om en lodret akse gennem (x, z): profil [r, y]
    const lodret = (profil: [number, number][], mat: THREE.Material, x = 0, z = 0, segmenter = 64) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.position.set(mm(x), 0, mm(z));
      g.add(drej(T, mmP(profil), mat, { segmenter }));
      gruppe.add(g);
    };

    // Rammen (hel) og beholderens skørt
    kasse(-230, 614, 0, 35, -252, 243, m.ramme);
    lodret([[175, 35], [185, 35], [185, 60], [175, 60]], lakSnit);
    // Beholderen: kappe med kuplet bund og flange, og dækslet med flange (pladetykkelse seks)
    lodret([[0, 45], [140, 50], [215, 65], [250, 90], [R_SKAL, 110], [R_SKAL, Y_FL], [R_FL, Y_FL], [R_FL, Y_FL + 15], [249, Y_FL + 15], [249, 112], [244, 95], [211, 71], [138, 56], [0, 51]], lakSnit);
    lodret([[249, Y_FL + 15], [R_FL, Y_FL + 15], [R_FL, Y_FL + 30], [R_SKAL, Y_FL + 30], [R_SKAL, 840], [240, 880], [200, 925], [140, 965], [70, 988], [0, Y_TOP], [0, Y_TOP - 6], [68, 982], [137, 959], [196, 919], [234, 876], [249, 838]], lakSnit);
    // Boltene i flangen: hoved over dækslets flange og møtrik under kappens flange
    const boltGeo = new T.CylinderGeometry(mm(9), mm(9), mm(12), 6);
    for (let i = 0; i < 24; i++) {
      const v = (i * 2 * Math.PI) / 24 + Math.PI / 24;
      for (const y of [Y_FL + 36, Y_FL - 6]) {
        const b = new T.Mesh(boltGeo, m.staalSnit);
        b.position.set(mm(270 * Math.cos(v)), mm(y), mm(270 * Math.sin(v)));
        gruppe.add(b);
      }
    }
    // Indmaden: rist under og over coalesceren, coalesceren, olielaget i kuplen
    lodret([[0, Y_COAL0 - 12], [250, Y_COAL0 - 12], [250, Y_COAL0], [0, Y_COAL0]], m.staalSnit);
    lodret([[0, Y_COAL0], [249, Y_COAL0], [249, Y_COAL1], [0, Y_COAL1]], coalMat);
    lodret([[0, Y_COAL1], [250, Y_COAL1], [250, Y_COAL1 + 10], [0, Y_COAL1 + 10]], m.staalSnit);
    lodret([[0, Y_OLIE], [206, Y_OLIE], [194, 919], [135, 957], [67, 980], [0, Y_TOP - 8]], olieMat);
    // Elvarmeren hænger fra dækslet ned over coalesceren; elektroden med tre stave hænger i kuplen
    lodret([[0, 600], [12, 600], [12, 990], [0, 990]], m.staal, 84, 0, 24);
    lodret([[0, 974], [35, 974], [35, 1035], [0, 1035]], skab, 84, 0, 24);
    for (const [dx, y0] of [[-15, 900], [0, 870], [15, 840]]) lodret([[0, y0], [4, y0], [4, 995], [0, 995]], m.staal, 10 + dx, -35, 12);
    lodret([[0, 992], [25, 992], [25, 1025], [0, 1025]], ventilMat, 10, -35, 24);

    // Indløbet (22): flange til venstre forneden, stigrør uden på beholderen og ind over coalesceren
    const xStig = -300;
    const zInd = -110;
    const indEnde: [number, number, number] = [(-300 * 120) / 320, Y_INDLØB, (-110 * 120) / 320];
    rør([X_VENSTRE, 93, zInd], [X_VENSTRE + 16, 93, zInd], 50, m.staal);
    rør([X_VENSTRE + 16, 93, zInd], [xStig, 93, zInd], 22, m.staal);
    kugle([xStig, 93, zInd], 22, m.staal);
    rør([xStig, 93, zInd], [xStig, Y_INDLØB, zInd], 22, m.staal);
    kugle([xStig, Y_INDLØB, zInd], 22, m.staal);
    rør([xStig, Y_INDLØB, zInd], indEnde, 22, m.staal);

    // Olieudløbet (4) og skylleudløbet (5) fra toppen af dækslet til ventiler i venstre side
    const udløb = (z: number, yStuds: number) => {
      rør([-40, yStuds, z], [-40, 1010, z], 15, m.staal);
      kugle([-40, 1010, z], 15, m.staal);
      rør([-40, 1010, z], [-300, 1010, z], 15, m.staal);
      kasse(-330, -270, 985, 1035, z - 28, z + 28, ventilMat);
      lodret([[0, 1035], [14, 1035], [14, 1048], [0, 1048]], m.viser, -300, z, 16);
      rør([-330, 1010, z], [X_VENSTRE, 1010, z], 40, m.staal);
    };
    udløb(-40, 988);
    udløb(-110, 970);

    // Udløbet forneden mod pumpen, og skyllevand ind (15) fra højre
    const u = new T.Vector2(PUMPE.x, PUMPE.z).normalize();
    const Q: [number, number] = [PUMPE.x - 76 * u.x, PUMPE.z - 76 * u.y];
    rør([230 * u.x, 140, 230 * u.y], [Q[0], 140, Q[1]], 20, m.staal);
    kugle([Q[0], 140, Q[1]], 20, m.staal);
    rør([Q[0], 140, Q[1]], [Q[0], 415, Q[1]], 20, m.staal);
    kugle([Q[0], 415, Q[1]], 20, m.staal);
    rør([Q[0], 415, Q[1]], [PUMPE.x - 40 * u.x, 415, PUMPE.z - 40 * u.y], 20, m.staal);
    const zSkyl = 40;
    const ySkyl = 72; // under trykrøret fra pumpen; går ind i den kuplede bund
    rør([212, ySkyl, zSkyl], [590, ySkyl, zSkyl], 18, m.staal);
    kasse(415, 465, ySkyl - 25, ySkyl + 25, zSkyl - 25, zSkyl + 25, ventilMat);
    lodret([[0, ySkyl + 25], [12, ySkyl + 25], [12, ySkyl + 45], [0, ySkyl + 45]], m.viser, 440, zSkyl, 16);
    rør([590, ySkyl, zSkyl], [608, ySkyl, zSkyl], 45, m.staal);

    // Excenterskruepumpen (14), lodret: motor øverst, lanterne, sugehus, stator og trykhus forneden
    lodret([[0, 35], [30, 35], [30, 120], [0, 120]], m.ramme, PUMPE.x, PUMPE.z, 24);
    lodret([[0, 120], [40, 120], [40, 160], [48, 160], [48, 175], [34, 175], [34, 370], [48, 370], [48, 380], [45, 380], [45, 455], [32, 455], [32, 500], [58, 500], [58, 700], [52, 700], [52, 730], [0, 730]], m.staal, PUMPE.x, PUMPE.z, 32);
    lodret([[0, 500], [58.5, 500], [58.5, 700], [0, 700]], motorLak, PUMPE.x, PUMPE.z, 32);
    // Fra pumpens trykhus til adsorberen forneden
    const w = new T.Vector2(ADS.x - PUMPE.x, ADS.z - PUMPE.z).normalize();
    rør([PUMPE.x + 40 * w.x, 140, PUMPE.z + 40 * w.y], [ADS.x - ADS.r * w.x, 140, ADS.z - ADS.r * w.y], 20, m.staal);

    // Adsorberen (47) med boltet dæksel
    lodret([[90, 35], [100, 35], [100, 50], [90, 50]], lak, ADS.x, ADS.z, 32);
    lodret([[0, 50], [ADS.r, 50], [ADS.r, 790], [ADS.rDæksel, 790], [ADS.rDæksel, 830], [0, 830]], lak, ADS.x, ADS.z, 48);
    for (let i = 0; i < 12; i++) {
      const v = (i * 2 * Math.PI) / 12;
      const b = new T.Mesh(boltGeo, m.staal);
      b.position.set(mm(ADS.x + 114 * Math.cos(v)), mm(836), mm(ADS.z + 114 * Math.sin(v)));
      gruppe.add(b);
    }
    for (const dz of [-40, 40]) kasse(ADS.x - 60, ADS.x + 60, 830, 848, ADS.z + dz - 6, ADS.z + dz + 6, m.staal);
    // Fra adsorberens top til trevejsventilen (55A over bord, 55B og 23B til lænsevandstanken)
    const wv = new T.Vector2(VENTIL3.x - ADS.x, VENTIL3.z - ADS.z).normalize();
    rør([ADS.x + ADS.r * wv.x, 760, ADS.z + ADS.r * wv.y], [VENTIL3.x, 760, VENTIL3.z], 20, m.staal);
    kugle([VENTIL3.x, 760, VENTIL3.z], 20, m.staal);
    rør([VENTIL3.x, 760, VENTIL3.z], [VENTIL3.x, VENTIL3.y, VENTIL3.z], 20, m.staal);
    kugle([VENTIL3.x, VENTIL3.y, VENTIL3.z], 45, ventilMat);
    rør([VENTIL3.x, VENTIL3.y, VENTIL3.z], [VENTIL3.x, A - 20, VENTIL3.z], 20, m.staal);
    rør([VENTIL3.x, A - 20, VENTIL3.z], [VENTIL3.x, A, VENTIL3.z], 55, m.staal);
    rør([VENTIL3.x, VENTIL3.y, VENTIL3.z], [VENTIL3.x, VENTIL3.y, Z_BAG + 18], 20, m.staal);
    rør([VENTIL3.x, VENTIL3.y, Z_BAG + 18], [VENTIL3.x, VENTIL3.y, Z_BAG], 55, m.staal);
    rør([VENTIL3.x + 40, VENTIL3.y, VENTIL3.z], [VENTIL3.x + 110, VENTIL3.y, VENTIL3.z], 30, m.viser);

    // Oliemåleren (17) på en stander, og styreskabet (3) hængt på beholderen
    kasse(150, 174, 35, 610, 220, 270, m.ramme);
    kasse(114, 210, 604, 739, 242, 312, skab);
    kasse(132, 192, 680, 725, 312, 314, skærm);
    for (const y of [450, 690]) kasse(30, 50, y - 10, y + 10, 248, 300, m.ramme);
    kasse(-146, 74, 395, 732, 294, Z_FOR - 4, skab);
    kasse(-120, -20, 640, 700, Z_FOR - 4, Z_FOR, skærm);
    kasse(40, 52, 520, 600, Z_FOR - 4, Z_FOR, m.ramme);

    // Strømmene. Uden for beholderen ligger de på rørets side mod beskueren.
    const mod = new T.Vector3(-0.46, 0.55, 0.69).normalize();
    const P = (pkt: [number, number, number, number?][]) =>
      pkt.map(([x, y, z, ud = 0]) => [mm(x + mod.x * ud), mm(y + mod.y * ud), mm(z + mod.z * ud)] as [number, number, number]);
    const lænse = strømbånd(T, [P([[X_VENSTRE - 60, 93, zInd, 30], [xStig, 93, zInd, 30], [xStig, Y_INDLØB, zInd, 30], [-200, Y_INDLØB, -73, 30], [indEnde[0], Y_INDLØB, indEnde[2]], [-95, 630, 6], [-90, Y_COAL1, 6], [-90, 430, 6], [-90, Y_COAL0, 6], [-80, 220, 6]])], {
      start: 0x8a7444, slut: TRYKFARVER.lav, midtVed: 0.6, radius: mm(9), fart: 0.25, antal: 10, opacitet: 0.9,
    });
    const olie = strømbånd(T, [P([[-130, Y_COAL1 + 15, 6], [-120, 700, 6], [-100, 860, 6], [-60, 950, 6], [-40, 985, -30], [-40, 1010, -40, 23], [-300, 1010, -40, 23], [X_VENSTRE - 60, 1010, -40, 23]])], {
      start: 0xc0852a, slut: 0x7a4a10, radius: mm(9), fart: 0.2, antal: 8, opacitet: 0.9,
    });
    const rent = strømbånd(T, [P([[-80, 220, 6], [60, 170, 60], [230 * u.x, 140, 230 * u.y, 28], [Q[0], 140, Q[1], 28], [Q[0], 415, Q[1], 28], [PUMPE.x - 40 * u.x, 415, PUMPE.z - 40 * u.y, 28], [PUMPE.x, 430, PUMPE.z, 52], [PUMPE.x, 150, PUMPE.z, 50], [ADS.x - ADS.r * w.x, 140, ADS.z - ADS.r * w.y, 28], [ADS.x, 220, ADS.z, 115], [ADS.x, 740, ADS.z, 115], [ADS.x + ADS.r * wv.x, 760, ADS.z + ADS.r * wv.y, 28], [VENTIL3.x, 760, VENTIL3.z, 28], [VENTIL3.x, VENTIL3.y, VENTIL3.z, 50], [VENTIL3.x, A + 60, VENTIL3.z, 28]])], {
      start: TRYKFARVER.lav, midt: TRYKFARVER.midt, midtVed: 0.4, slut: TRYKFARVER.midt, radius: mm(9), fart: 0.3, antal: 12, opacitet: 0.9,
    });
    gruppe.add(lænse.gruppe, olie.gruppe, rent.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        ls_beholder: p(150, 770, 206),
        ls_indloeb: p(indEnde[0] - 20, Y_INDLØB + 22, indEnde[2] - 8),
        ls_varmer: p(84, 700, 0),
        ls_coalescer: p(-170, 430, 0),
        ls_kuppel: p(-100, 935, 0),
        ls_elektrode: p(10, 875, -35),
        ls_olieud: p(-300, 1035, -40),
        ls_skyl: p(560, ySkyl + 18, zSkyl),
        ls_pumpe: p(PUMPE.x, 290, PUMPE.z + 34),
        ls_adsorber: p(ADS.x - 50, 500, ADS.z + 92),
        ls_omd: p(162, 700, 312),
        ls_treveje: p(VENTIL3.x, VENTIL3.y + 45, VENTIL3.z),
        ls_styring: p(-36, 620, Z_FOR),
        ls_laensevand: p(-90, 430, 6),
        ls_olie: p(-120, 780, 6),
        ls_rent: p(Q[0] + mod.x * 28, 300, Q[1] + mod.z * 28),
      },
      lagObjekter: { tryk: [lænse.gruppe, olie.gruppe, rent.gruppe] },
      kamera: { position: [-5.1, 8.9, 8.2], mål: [0.2, 2.6, 0.3] },
      opdater(t) {
        lænse.opdater(t);
        olie.opdater(t);
        rent.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        indloeb: { punkt: p(X_VENSTRE, 93, zInd), retning: new T.Vector3(-1, 0, 0), dn: 40 },
        overBord: { punkt: p(VENTIL3.x, A, VENTIL3.z), retning: new T.Vector3(0, 1, 0), dn: 40 },
        tilTank: { punkt: p(VENTIL3.x, VENTIL3.y, Z_BAG), retning: new T.Vector3(0, 0, -1), dn: 40 },
        olie: { punkt: p(X_VENSTRE, 1010, -40), retning: new T.Vector3(-1, 0, 0), dn: 25 },
        skylleUd: { punkt: p(X_VENSTRE, 1010, -110), retning: new T.Vector3(-1, 0, 0), dn: 25 },
        skyllevand: { punkt: p(608, ySkyl, zSkyl), retning: new T.Vector3(1, 0, 0), dn: 25 },
      },
    };
  },
};

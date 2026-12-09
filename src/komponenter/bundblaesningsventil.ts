// Bundblæsningsventil Spirax Sarco BBV43 DN25 PN40 med luftaktuator og håndtag (PN/M), tegnet efter Spirax Sarco's
// tekniske information TI-P405-51 (EMM Issue 6): målskitsen og tabellen (byggelængde A, højden B til åget, højden C med
// aktuator, aktuatorens diameter D, håndtagets højde E og rækkevidde F), sædets diameter og Kvs-værdien, styklisten
// med snittegningen (dele et til fyrre), mindste lufttryk ved differenstrykket og tryk- og temperaturgrænserne.
// Husets kanaler, skillevæggen, dækslets, ågets og aktuatorens indre mål og keglens løft er tegnet efter snittegningens
// forhold eller antaget; flangerne følger standarden for PN40. Det står i kilde.antaget.
// Rørets akse er x (kedelvandet løber fra −x mod +x), spindlen er lodret (y), y = 0 er rørets akse. Forsiden (z > 0)
// er skåret væk på ventilen og dækslet; åget, aktuatoren og håndtaget er vist hele.
import type * as THREE from 'three';
import { drej, fjeder, materialer, sekskant, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra Spirax Sarco's tabel (DN25, PN40). Mål i mm.
const A = 160; // byggelængde
const B = 103; // rørets akse → åget
const C = 330; // rørets akse → toppen af aktuatoren
const D_AKT = 170;
const E_HÅND = 246; // håndtagets top over åget
const F_HÅND = 388; // håndtagets spids fra spindlen
const R_SÆDE = 22 / 2;
// Standarden for flanger DN25 PN40
const FL = { D: 115, k: 85, n: 4, d2: 14, t: 18 };
// Antaget (efter snittegningens forhold)
const R_PORT = 12.5;
const LØFT = 6;
const Y_SÆDE = -10; // sædets overkant
const Y_ÅG = B;
const Y_FJ0 = 212; // fjederstyrets overside
const Y_LUK = 236; // lukkepladen i bunden af luftkammeret
const Y_MEM = 254; // membranen
const R_BORING = 18; // skillevæggens boring med sædet

export const bundblaesningsventil: Komponent = {
  id: 'bundblaesningsventil',
  titel: 'Bundblæsningsventil',
  beskrivelse: 'Bundblæsningsventil til bunden af en dampkedel, skåret op. Den åbner med luft på membranen i korte stød, så slam og bundfald skylles ud med kedelvandet, og en fjeder lukker den igen. Kedelvandet kommer ind over keglen, så trykket hjælper med at holde den lukket. Med håndtaget kan den også åbnes i hånden.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'BBV Automatic or Manually Actuated Boiler Blowdown Valves DN15 to DN50',
    udgiver: 'Spirax Sarco',
    udgave: 'TI-P405-51 EMM Issue 6',
    url: 'https://content.spiraxsarco.com/-/media/spiraxsarco/international/documents/en/ti/bbv-ti-p405-51-en.ashx?rev=610160095a3e49cdbb593d4e81eb8033',
    model: 'BBV43 PWSUSS DN25 PN40 PN/M',
    maal: [
      'Byggelængden, højden til åget, højden med aktuator, aktuatorens diameter og håndtagets højde og rækkevidde (målskitsen og tabellen)',
      'Sædets diameter og Kvs-værdien (tabellen)',
      'Delene et til fyrre: hus, kegle, sæde, sædepakning, sædeholder, dæksel, pakning, dækselpakning, tappe og møtrikker, klemmemøtrik, pakdåsemøtrik, afstrygerring, åg, lukkeplade, øvre hus, membran, membranplade, spindel, håndtag, fjeder, fjederstyr, kobling, aksel og rulle (styklisten og snittegningen)',
      'Mindste lufttryk ved differenstrykket, tryk- og temperaturgrænserne, og at fjederen lukker ventilen, og trykket hjælper med (tabellerne og beskrivelsen)',
    ],
    antaget: [
      'Husets kanaler, skillevæggen og godstykkelserne er tegnet efter snittegningens forhold',
      'Flangerne er tegnet efter standarden for trykklassen; dækslets, ågets og aktuatorens indre mål og keglens løft er antaget',
      'Styreluften er vist i et kammer under membranen, og membranen er vist flad; håndtaget står stille i afspilningen, og ventilen åbnes med luft i korte stød',
    ],
    stykliste: 'Styklisten og snittegningen i den tekniske information',
  },
  dele: [
    { navn: 'Hus med flanger', label: 'bb_hus' },
    { navn: 'Kegle med spindel', label: 'bb_kegle' },
    { navn: 'Sæde med sædepakning og sædeholder', label: 'bb_saede' },
    { navn: 'Dæksel med dækselpakning, tappe og møtrikker', label: 'bb_daeksel' },
    { navn: 'Pakning med pakdåsemøtrik og afstrygerring', label: 'bb_pakdaase' },
    { navn: 'Åg med klemmemøtrik', label: 'bb_aag' },
    { navn: 'Membran med membranplade, lukkeplade og øvre hus', label: 'bb_membran' },
    { navn: 'Fjeder med fjederstyr', label: 'bb_fjeder' },
    { navn: 'Spindel med kobling', label: 'bb_spindel' },
    { navn: 'Håndtag med aksel og rulle', label: 'bb_haandtag' },
  ],
  labels: [
    { id: 'bb_hus', lag: 'dele', gruppe: 'Ventil', navn: 'Ventilhus', def: 'Huset har en skillevæg med sædet. Kedelvandet løber fra indløbet ind over sædet, ned gennem det og ud under skillevæggen til udløbet.' },
    { id: 'bb_kegle', lag: 'dele', gruppe: 'Ventil', navn: 'Kegle', def: 'Keglen af rustfrit stål med stellit lukker mod sædet. Trykket over keglen hjælper med at holde ventilen lukket.' },
    { id: 'bb_saede', lag: 'dele', gruppe: 'Ventil', navn: 'Sæde', def: 'Sædet med stellit er holdt på plads af sædeholderen og tætnet med en grafitpakning, så det kan skiftes.' },
    { id: 'bb_daeksel', lag: 'dele', gruppe: 'Ventil', navn: 'Dæksel', def: 'Dækslet er boltet på huset med en grafitpakning og bærer pakdåsen og åget.' },
    { id: 'bb_pakdaase', lag: 'dele', gruppe: 'Ventil', navn: 'Pakdåse', def: 'Pakningen om spindlen er selvjusterende og holder sig selv ren. Afstrygerringen skraber slam af spindlen.' },
    { id: 'bb_aag', lag: 'dele', gruppe: 'Aktuator', navn: 'Åg', def: 'Åget holder aktuatoren over ventilen og er spændt fast med klemmemøtrikken.' },
    { id: 'bb_membran', lag: 'dele', gruppe: 'Aktuator', navn: 'Membran', def: 'Når styreluften kommer ind under membranen, løfter den membranpladen og spindlen, og ventilen åbner.' },
    { id: 'bb_fjeder', lag: 'dele', gruppe: 'Aktuator', navn: 'Fjeder', def: 'Fjederen lukker ventilen, når luften slippes ud, også ved strømsvigt.' },
    { id: 'bb_spindel', lag: 'dele', gruppe: 'Aktuator', navn: 'Spindel og kobling', def: 'Aktuatorens spindel er koblet til ventilspindlen, så keglen følger membranen.' },
    { id: 'bb_haandtag', lag: 'dele', gruppe: 'Aktuator', navn: 'Håndtag', def: 'Med håndtaget løfter en rulle koblingen, så ventilen kan åbnes i hånden. Den manuelle udgave har kun håndtaget og kan senere få en aktuator.' },
    { id: 'bb_vand', lag: 'tryk', navn: 'Kedelvand med slam', def: 'Ved bundblæsning skyller kedelvandet slam og bundfald ud fra bunden af kedlen. En styring kan åbne ventilen i korte, faste stød, så der ikke blæses mere ud end nødvendigt.' },
    { id: 'bb_kvs', lag: 'effekt', navn: 'Kvs-værdi', symbol: 'K_vs', enhed: 'm³/h', def: 'Vandmængden gennem den helt åbne ventil ved et tryktab på én bar. Kapaciteten stiger med kvadratroden af trykket over ventilen.' },
    { id: 'bb_dp', lag: 'effekt', navn: 'Differenstryk', symbol: 'Δp', enhed: 'bar', def: 'Trykket over ventilen. Jo større differenstryk, jo højere lufttryk skal membranen have for at åbne mod fjederen og trykket.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 70; // 1 enhed = 70 mm
    const FOR: Kile = [Math.PI, 2 * Math.PI]; // med lodret akse: fjerner z > 0
    const FOR_X: Kile = [Math.PI / 2, (3 * Math.PI) / 2]; // med vandret akse langs x: fjerner z > 0
    const gruppe = new T.Group();
    const lod = new T.Group();
    lod.rotation.x = -Math.PI / 2; // lokal z → verdens y
    const vandret = new T.Group();
    vandret.rotation.y = Math.PI / 2; // lokal z → verdens x
    gruppe.add(lod, vandret);
    const drL = (pkt: [number, number][], mat: THREE.Material, kile: Kile | null = FOR, far: THREE.Object3D = lod) => {
      const me = drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, kile ? { kile } : {});
      far.add(me);
      return me;
    };
    const form = (pkt: [number, number][]) => {
      const s = new T.Shape();
      pkt.forEach(([a, b], i) => (i ? s.lineTo(mm(a), mm(b)) : s.moveTo(mm(a), mm(b))));
      s.closePath();
      return s;
    };
    const hul = (x: number, y: number, r: number) => new T.Path().absarc(mm(x), mm(y), mm(r), 0, 2 * Math.PI, true);
    const sidePlade = (f: THREE.Shape, z0: number, z1: number, mat: THREE.Material) => {
      const g = new T.ExtrudeGeometry(f, { depth: mm(z1 - z0), bevelEnabled: false, curveSegments: 16 });
      g.translate(0, 0, mm(z0));
      return new T.Mesh(g, mat);
    };
    const std = (farve: number, metal = 0.3, ru = 0.6) => new T.MeshStandardMaterial({ color: farve, metalness: metal, roughness: ru, side: T.DoubleSide });
    const blå = std(0x2f5b8a, 0.3, 0.5);
    const blåSnit = m.hus.clone();
    blåSnit.color.setHex(0x2f5b8a);
    const grå = std(0x8a929c, 0.6, 0.4);
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), mat);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      far.add(me);
      return me;
    };

    // Ventilhuset set forfra: tre stykker gods om indløbet, sædet med skillevæggen og udløbet; bag kanalerne en mørk
    // bagvæg, en bagplade og et rundt bagstykke
    const øvreVenstre = form([[-56, R_PORT], [-56, 40], [-22, 40], [-22, 32], [-48, 32], [-48, R_PORT]]);
    const øvreHøjre = form([[22, 40], [56, 40], [56, R_PORT], [48, R_PORT], [48, 20], [22, -16], [R_BORING, -16], [R_BORING, Y_SÆDE], [22, Y_SÆDE], [48, 28], [48, 32], [22, 32]]);
    const nedre = form([
      [-56, -R_PORT], [-48, -R_PORT], [-48, -22], [-22, Y_SÆDE], [-R_BORING, Y_SÆDE], [-R_BORING, -16], [-22, -16], [-48, -30], [-48, -32],
      [48, -32], [48, -R_PORT], [56, -R_PORT], [56, -40], [-56, -40],
    ]);
    const omrids = form([[-56, -32], [-48, -40], [48, -40], [56, -32], [56, 32], [48, 40], [-48, 40], [-56, 32]]);
    const inde = form([[-54, -31], [-47, -38], [47, -38], [54, -31], [54, 31], [47, 38], [-47, 38], [-54, 31]]);
    const mørk = m.hus.clone();
    mørk.color.setHex(0x7d838c);
    const husBag = m.hus.clone();
    husBag.clippingPlanes = [new T.Plane(new T.Vector3(0, 0, -1), mm(-38))];
    for (const f of [øvreVenstre, øvreHøjre, nedre]) gruppe.add(sidePlade(f, -22, 6, m.hus));
    gruppe.add(sidePlade(inde, -24, -22, mørk));
    gruppe.add(sidePlade(omrids, -40, -24, m.hus));
    drL([[0.01, -40], [40, -38], [50, -20], [50, 20], [42, 38], [0.01, 40]], husBag, null);
    // Studse og flanger
    for (const s of [-1, 1]) {
      vandret.add(drej(T, ([[R_PORT, s * 56], [20, s * 56], [20, s * (A / 2 - FL.t + 1)], [R_PORT, s * (A / 2 - FL.t + 1)]] as [number, number][]).map(([r, x]) => [mm(r), mm(x)] as [number, number]), m.hus, { kile: FOR_X }));
      const fl = new T.Shape().absarc(0, 0, mm(FL.D / 2), 0, 2 * Math.PI, false);
      fl.holes.push(hul(0, 0, R_PORT));
      for (let i = 0; i < FL.n; i++) {
        const v = Math.PI / 4 + (i * Math.PI) / 2;
        fl.holes.push(hul((FL.k / 2) * Math.cos(v), (FL.k / 2) * Math.sin(v), FL.d2 / 2));
      }
      const flange = new T.Mesh(new T.ExtrudeGeometry(fl, { depth: mm(FL.t), bevelEnabled: false, curveSegments: 32 }), m.hus);
      flange.rotation.y = Math.PI / 2;
      flange.position.x = mm(s < 0 ? -A / 2 : A / 2 - FL.t);
      gruppe.add(flange);
    }
    // Sædet i skillevæggens boring med pakning under og sædeholderen
    drL([[R_SÆDE, -16], [R_BORING, -16], [R_BORING, Y_SÆDE], [R_SÆDE, Y_SÆDE]], m.staalSnit);
    drL([[R_SÆDE + 2, Y_SÆDE], [R_BORING, Y_SÆDE], [R_BORING, Y_SÆDE + 1], [R_SÆDE + 2, Y_SÆDE + 1]], m.pakning);
    drL([[R_SÆDE + 4, Y_SÆDE + 1], [21, Y_SÆDE + 1], [21, Y_SÆDE + 6], [R_SÆDE + 4, Y_SÆDE + 6]], m.staalSnit);
    // Dækslet med dækselpakning, tappe og møtrikker, pakningen, pakdåsemøtrikken og afstrygerringen; klemmemøtrikken
    drL([[22, 40], [34, 40], [34, 42], [22, 42]], m.pakning);
    drL([[5.5, 32], [22, 32], [22, 42], [50, 42], [50, 54], [16, 54], [16, 95], [18, 95], [18, Y_ÅG], [12, Y_ÅG], [12, 88], [9, 88], [9, 60], [5.5, 60]], m.hus);
    drL([[5, 62], [9, 62], [9, 86], [5, 86]], m.pakning);
    drL([[5, 88], [12, 88], [12, Y_ÅG + 5], [5, Y_ÅG + 5]], m.staalSnit);
    drL([[5, Y_ÅG + 5], [8, Y_ÅG + 5], [8, Y_ÅG + 8], [5, Y_ÅG + 8]], m.plast);
    drL([[18, 95], [26, 95], [26, Y_ÅG], [18, Y_ÅG]], m.staalSnit);
    for (const x of [-28, 28]) {
      kasse(x - 4, x + 4, 40, 66, -32, -24, grå); // de bageste tappe
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.position.set(mm(x), 0, mm(-28));
      g.add(sekskant(T, mm(8), mm(54), mm(62), grå));
      gruppe.add(g);
    }

    // Det bevægelige: kegle, ventilspindel, kobling, aktuatorens spindel, fjederstyr, membranplade og møtrik
    const bevægelig = new T.Group();
    gruppe.add(bevægelig);
    const lodB = new T.Group();
    lodB.rotation.x = -Math.PI / 2;
    bevægelig.add(lodB);
    drL([[0.01, Y_SÆDE - 2], [R_SÆDE - 1, Y_SÆDE - 2], [R_SÆDE + 3, Y_SÆDE + 2], [R_SÆDE + 3, Y_SÆDE + 6], [6, Y_SÆDE + 12], [0.01, Y_SÆDE + 12]], m.staalSnit, FOR, lodB);
    drL([[0.01, Y_SÆDE + 12], [5, Y_SÆDE + 12], [5, 176], [0.01, 176]], m.staalSnit, FOR, lodB);
    drL([[0.01, 176], [10, 176], [10, 194], [0.01, 194]], grå, null, lodB); // koblingen
    drL([[0.01, 194], [6, 194], [6, Y_MEM + 14], [0.01, Y_MEM + 14]], grå, null, lodB); // aktuatorens spindel
    drL([[6, 206], [24, 206], [24, Y_FJ0], [6, Y_FJ0]], grå, null, lodB); // fjederstyret
    drL([[8, Y_MEM], [76, Y_MEM], [76, Y_MEM + 2], [8, Y_MEM + 2]], m.gummi, FOR, lodB); // membranens midte følger pladen
    drL([[6, Y_MEM + 2], [60, Y_MEM + 2], [60, Y_MEM + 6], [6, Y_MEM + 6]], grå, null, lodB); // membranpladen
    const møtrik = new T.Group();
    møtrik.rotation.x = -Math.PI / 2;
    møtrik.add(sekskant(T, mm(9), mm(Y_MEM + 6), mm(Y_MEM + 14), grå));
    bevægelig.add(møtrik);

    // Åget med to arme, fjederhuset med fjederen, lukkepladen, membranen og det øvre hus med udluftning
    drL([[26, Y_ÅG], [42, Y_ÅG], [42, Y_ÅG + 10], [26, Y_ÅG + 10]], blå, null);
    for (const s of [-1, 1]) kasse(s * 30 - 4, s * 30 + 4, Y_ÅG + 10, 200, -10, 10, blå);
    drL([[8, 200], [45, 200], [45, 206], [34, 206], [34, Y_LUK], [30, Y_LUK], [30, 206], [8, 206]], blåSnit, FOR);
    drL([[8, Y_LUK], [D_AKT / 2, Y_LUK], [D_AKT / 2, Y_MEM - 2], [D_AKT / 2 - 4, Y_MEM - 2], [D_AKT / 2 - 4, Y_LUK + 4], [8, Y_LUK + 4]], blåSnit, FOR); // lukkepladen med luftkammeret
    drL([[D_AKT / 2, Y_MEM - 4], [D_AKT / 2 + 10, Y_MEM - 4], [D_AKT / 2 + 10, Y_MEM - 2], [D_AKT / 2, Y_MEM - 2]], blåSnit, FOR);
    drL([[78, Y_MEM - 2], [D_AKT / 2 + 10, Y_MEM - 2], [D_AKT / 2 + 10, Y_MEM], [78, Y_MEM]], m.gummi, FOR); // membranens kant
    drL([[0.01, C - 4], [60, C - 8], [D_AKT / 2, Y_MEM + 40], [D_AKT / 2, Y_MEM + 2], [D_AKT / 2 + 10, Y_MEM + 2], [D_AKT / 2 + 10, Y_MEM], [D_AKT / 2 - 4, Y_MEM], [D_AKT / 2 - 4, Y_MEM + 38], [58, C - 12], [0.01, C - 8]], blåSnit, FOR);
    drL([[0.01, C - 4], [5, C - 4], [5, C], [0.01, C]], grå, null); // udluftningsproppen
    for (let i = 0; i < 8; i++) {
      const v = (i * Math.PI) / 4 + Math.PI / 8;
      const bolt = new T.Mesh(new T.CylinderGeometry(mm(4), mm(4), mm(14), 6), grå);
      bolt.position.set(mm((D_AKT / 2 + 5) * Math.cos(v)), mm(Y_MEM - 1), mm((D_AKT / 2 + 5) * Math.sin(v)));
      if (Math.sin(v) < 0) gruppe.add(bolt);
    }
    kasse(D_AKT / 2 - 2, D_AKT / 2 + 12, Y_LUK + 6, Y_LUK + 13, -20, -10, grå); // luftstudsen ind i luftkammeret under membranen
    const fjederGruppe = new T.Group();
    fjederGruppe.rotation.x = -Math.PI / 2;
    fjederGruppe.add(fjeder(T, mm(20), mm(2.5), 0, mm(Y_LUK - Y_FJ0), 6, m.fjeder));
    gruppe.add(fjederGruppe);

    // Håndtaget: aksel på ågets venstre arm, korte arm med rulle under koblingen og den lange stang op mod venstre
    const xAks = -30;
    const yAks = 160;
    const aksel = new T.Mesh(new T.CylinderGeometry(mm(5), mm(5), mm(34), 16), grå);
    aksel.rotation.x = Math.PI / 2;
    aksel.position.set(mm(xAks), mm(yAks), 0);
    gruppe.add(aksel);
    const stang = (a: number[], b: number[], r: number, mat: THREE.Material) => {
      const [p0, p1] = [new T.Vector3(...a.map(mm)), new T.Vector3(...b.map(mm))];
      const c = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), p0.distanceTo(p1), 16), mat);
      c.position.copy(p0).add(p1).multiplyScalar(0.5);
      c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), p1.clone().sub(p0).normalize());
      gruppe.add(c);
    };
    stang([xAks, yAks, 14], [0, 170, 14], 5, grå);
    const rulle = new T.Mesh(new T.CylinderGeometry(mm(6), mm(6), mm(10), 16), grå);
    rulle.rotation.x = Math.PI / 2;
    rulle.position.set(0, mm(170), mm(10)); // under koblingens kant ved siden af spindlen
    gruppe.add(rulle);
    stang([xAks, yAks, 14], [-F_HÅND, Y_ÅG + E_HÅND, 14], 10, grå);

    // Kedelvandet (laget "tryk"): ind fra venstre over sædet, ned gennem det og ud til højre, mens ventilen er åben
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const strøm = strømbånd(T, [P([[-140, 2, 3], [-60, 2, 3], [-35, 6, 3], [-14, 0, 3], [-4, -8, 3], [-2, -22, 3], [20, -28, 3], [44, -8, 3], [60, -2, 3], [140, -2, 3]])], {
      start: TRYKFARVER.høj, slut: TRYKFARVER.lav, radius: mm(2.5), fart: 0.45, antal: 12, opacitet: 0.9,
    });
    const strømLag = new T.Group();
    strømLag.add(strøm.gruppe);
    gruppe.add(strømLag);

    // Afspilningen: luften åbner ventilen i et kort stød hvert tiende sekund, fjederen lukker den igen
    const stil = (t: number) => {
      const f = ((t % 10) + 10) % 10;
      const op = Math.min(1, Math.max(0, Math.min(f - 1, 4 - f) / 0.4));
      const løft = LØFT * op;
      bevægelig.position.y = mm(løft);
      fjederGruppe.position.y = mm(Y_FJ0 + løft);
      fjederGruppe.scale.z = (Y_LUK - Y_FJ0 - løft) / (Y_LUK - Y_FJ0);
      strøm.gruppe.visible = op > 0.3;
    };
    stil(0);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        bb_hus: p(-52, -30),
        bb_kegle: p(R_SÆDE + 1, Y_SÆDE + 4),
        bb_saede: p(-(R_SÆDE + R_BORING) / 2, -13),
        bb_daeksel: p(-40, 48),
        bb_pakdaase: p(-7, 74),
        bb_aag: p(-30, 150, 10),
        bb_membran: p(-D_AKT / 2 + 12, Y_MEM + 1),
        bb_fjeder: p(-20, 224),
        bb_spindel: p(-10, 185),
        bb_haandtag: p((xAks - F_HÅND) / 2, (yAks + Y_ÅG + E_HÅND) / 2, 14),
        bb_vand: p(-100, 2, 3),
        bb_kvs: p(100, -2, 3),
        bb_dp: p(0, -28, 3),
      },
      lagObjekter: { tryk: [strømLag] },
      kamera: { position: [1.4, 4.2, 10.2], mål: [-2.0, 2.1, 0] },
      opdater(t) {
        stil(t);
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(-A / 2, 0), retning: new T.Vector3(-1, 0, 0), dn: 25 },
        ud: { punkt: p(A / 2, 0), retning: new T.Vector3(1, 0, 0), dn: 25 },
      },
    };
  },
};

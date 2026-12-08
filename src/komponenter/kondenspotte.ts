// Kondenspotte (kuglesvømmer med termostatisk udlufter) Spirax Sarco FT14 DN15 med flanger, tegnet efter Spirax Sarcos
// datablad "FT14 Ball Float Steam Trap (Flanged)" (TI-S02-26, CMGT Issue 13): målene for DN15 og DN20 (s. 5), snittet og
// materialelisten med delene 1–28 (s. 3) og trykgrænserne (s. 2). Svømmerens, armens og ventilens størrelser er tegnet
// efter snittegningens forhold.
// Svømmerkammerets akse er x: huset til venstre og dækslet med ventil og udlufter til højre. Rørets akse går langs z
// gennem x = 0, y = 0 (indløbet bagest, udløbet forrest). Forsiden (z > 0) er skåret væk, ligesom databladets snit.
import type * as THREE from 'three';
import { drej, materialer, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (DN15, flanger PN 16). Mål i mm.
const A = 150; // flange til flange
const B = 107; // husets højde
const C = 101; // rørets akse → dækslets yderside
const D = 51; // rørets akse → husets bagside
const E = 47; // rørets akse → samlingen mellem hus og dæksel
// Flange EN 1092 PN 16, DN15
const FL_R = 95 / 2;
const FL_K = 65;
const FL_HUL = 14;
const FL_T = 14;
const DN = 15;

// Antaget (efter snittegningen)
const R_HUS = B / 2;
const R_KAMMER = 46.5;
const R_KUGLE = 36;
const DREJ = { x: 76, y: -30 }; // drejetappen
const SÆDE = { x: 66, y: -40 }; // hovedventilens sæde (lodret boring)
const Y_VAND = -14; // kondensatets niveau i middelstilling
const Z_DÆK = 50; // dækslets halve bredde
const E_D = E + 1.5; // dækslet begynder efter pakningen
const X_UDL = 66; // udlufterens akse

export const kondenspotte: Komponent = {
  id: 'kondenspotte',
  titel: 'Kondenspotte',
  beskrivelse: 'Kondenspotte med kuglesvømmer skåret op: kondensatet løfter svømmeren, og armen åbner hovedventilen, så vandet løber ud, mens dampen holdes tilbage. En termostatisk udlufter lukker luft ud ved opstart.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'FT14 Ball Float Steam Trap (Flanged) (technical information)',
    udgiver: 'Spirax Sarco',
    udgave: 'TI-S02-26 CMGT Issue 13',
    url: 'https://content.spiraxsarco.com/-/media/spiraxsarco/international/documents/en/ti/ft14-ti-s02-26-en.ashx?rev=af551e9edee24412955d4a829265e37a',
    model: 'FT14 DN15 med flanger PN 16, uden si og uden dampspærre-udløser',
    maal: [
      'Afstanden mellem flangerne og husets højde (A og B)',
      'Afstandene fra rørets akse til husets bagside, til samlingen og til dækslets yderside (D, E og C)',
      'Flangernes mål efter EN 1092 PN 16 for DN 15',
      'Delene og materialerne fra snittegningen og materialelisten',
    ],
    antaget: [
      'Svømmerens, armens, drejerammens, ventilsædets og udlufterens størrelser og placering er tegnet efter snittegningens forhold',
      'Dækslet er vist kasseformet med flad bagvæg i hulrummet, og kanalen fra ventilsædet til udløbet er kun vist et stykke ned i dækslet; resten ligger skjult',
      'Kondensatet står i en fast højde; svømmeren bevæger sig lidt op og ned i animationen',
      'Flangerne sidder for og bag snittet; den forreste (udløbet) er skåret væk',
    ],
    stykliste: 'Snittegningen og materialelisten (Materials, delene 1–28)',
  },
  dele: [
    { navn: 'Hus', label: 'kp_hus' },
    { navn: 'Dækselbolte', label: 'kp_daeksel' },
    { navn: 'Dækselpakning', label: 'kp_daeksel' },
    { navn: 'Dæksel', label: 'kp_daeksel' },
    { navn: 'Ventilsæde', label: 'kp_saede' },
    { navn: 'Kuglesvømmer med arm', label: 'kp_svoemmer' },
    { navn: 'Drejeramme', label: 'kp_ramme' },
    { navn: 'Drejetap', label: 'kp_ramme' },
    { navn: 'Udlufter', label: 'kp_udlufter' },
  ],
  labels: [
    { id: 'kp_hus', lag: 'dele', gruppe: 'Kondenspotte', navn: 'Hus', def: 'Huset af støbejern med kuglegrafit rummer svømmeren. Indløb og udløb sidder på linje, så potten sættes direkte ind i røret.' },
    { id: 'kp_daeksel', lag: 'dele', gruppe: 'Kondenspotte', navn: 'Dæksel', def: 'Dækslet bærer hele mekanismen og er boltet på huset med en grafitpakning. Når boltene løsnes, kan dækslet tages af uden at skille rørene ad.' },
    { id: 'kp_svoemmer', lag: 'dele', gruppe: 'Kondenspotte', navn: 'Kuglesvømmer', def: 'En hul kugle af rustfrit stål på en arm. Når kondensatet stiger, løfter det kuglen, og armen åbner ventilen; falder niveauet, lukker ventilen igen. Udløbet følger altså mængden af kondensat.' },
    { id: 'kp_saede', lag: 'dele', gruppe: 'Kondenspotte', navn: 'Hovedventil', def: 'Ventilen sidder under vandspejlet, så den altid er dækket af kondensat. Damp kan derfor ikke slippe ud, kun vand.' },
    { id: 'kp_ramme', lag: 'dele', gruppe: 'Kondenspotte', navn: 'Drejeramme og tap', def: 'Armen drejer om en tap i rammen tæt ved ventilen. Svømmerens løftekraft bliver derfor forstærket, så den kan åbne ventilen mod trykket.' },
    { id: 'kp_udlufter', lag: 'dele', gruppe: 'Kondenspotte', navn: 'Termostatisk udlufter', def: 'En kapsel med væske, der fordamper og udvider sig tæt ved dampens temperatur. Ved opstart er der kold luft i anlægget, kapslen er trukket sammen, og luften slipper ud; når dampen kommer, lukker kapslen.' },
    { id: 'kp_flange', lag: 'dele', gruppe: 'Kondenspotte', navn: 'Flanger', def: 'Flangerne følger den europæiske flangestandard, så potten boltes direkte ind i rørledningen. Potten skal vende, så strømmen går den vej, der er markeret på huset, og svømmerarmen ligger vandret.' },
    { id: 'kp_kondensat', lag: 'tryk', navn: 'Kondensat ud', def: 'Kondensat er damp, der har afgivet sin fordampningsvarme. Det skal ud af damprørene med det samme, ellers falder varmeoverførslen, og der kan komme vandslag.' },
    { id: 'kp_damp', lag: 'tryk', navn: 'Damp holdes tilbage', def: 'Dampen fylder rummet over vandet. Den kan ikke komme ud, fordi ventilen sidder under vandspejlet, og udlufteren lukker, når den bliver varm.' },
    { id: 'kp_luft', lag: 'tryk', navn: 'Luft ved opstart', def: 'Luft isolerer og sænker temperaturen i varmeflader. Den termostatiske udlufter lukker den ud ved opstart, så anlægget hurtigt bliver varmt.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 120; // 1 enhed = 120 mm
    const FOR_X: Kile = [Math.PI / 2, (3 * Math.PI) / 2]; // vandret akse langs x: fjerner z > 0
    const FOR: Kile = [Math.PI, 2 * Math.PI]; // lodret akse: fjerner z > 0
    const gruppe = new T.Group();
    const akse = new T.Group();
    akse.rotation.y = Math.PI / 2; // lokal z → verdens x
    gruppe.add(akse);
    const drX = (pkt: [number, number][], mat: THREE.Material) => drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, { kile: FOR_X });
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
    const hul = (a: number, b: number, r: number) => new T.Path().absarc(mm(a), mm(b), mm(r), 0, 2 * Math.PI, true);

    // Huset: en gryde om x med rundet bund og en samleflange mod dækslet
    // Væggen er delt ved rørets akse, hvor indløbet går igennem bagtil
    const hH = DN / 2; // åbningens halve bredde
    akse.add(drX([
      [0.01, -D], [28, -D + 3], [44, -D + 11], [R_HUS, -D + 25], [R_HUS, -hH], [R_KAMMER, -hH], [R_KAMMER, -D + 25], [40, -D + 15], [26, -D + 8], [0.01, -D + 6],
    ], m.hus));
    akse.add(drX([[R_KAMMER, hH], [R_HUS, hH], [R_HUS, E - 7], [R_HUS + 5, E - 7], [R_HUS + 5, E], [R_KAMMER, E]], m.hus));
    // Ringen mellem de to stykker, i (−z, y) trukket ud langs x: hel foran, med en åbning bagtil (lokal x > 0)
    const ring = new T.Shape();
    const aU = Math.asin(hH / R_HUS);
    const aI = Math.asin(hH / R_KAMMER);
    ring.absarc(0, 0, mm(R_HUS), aU, 2 * Math.PI - aU, false);
    ring.lineTo(mm(Math.sqrt(R_KAMMER ** 2 - hH ** 2)), mm(-hH));
    ring.absarc(0, 0, mm(R_KAMMER), 2 * Math.PI - aI, aI, true);
    ring.closePath();
    const ringGeo = new T.ExtrudeGeometry(ring, { depth: mm(2 * hH), bevelEnabled: false, curveSegments: 48 });
    ringGeo.translate(0, 0, mm(-hH));
    akse.add(new T.Mesh(ringGeo, m.hus));
    // Studse og flanger langs z: indløbet bagest (helt), udløbet forrest (skåret væk)
    for (const s of [-1, 1]) {
      const zInd = s < 0 ? R_KAMMER : R_HUS - 3; // indløbet bagest går ind til kammeret
      const pkt = ([[DN / 2, s * (A / 2 - FL_T + 1)], [13, s * (A / 2 - FL_T + 1)], [13, s * zInd], [DN / 2, s * zInd]] as [number, number][]).map(([r, z]) => [mm(r), mm(z)] as [number, number]);
      const studs = drej(T, s < 0 ? pkt.reverse() : pkt, m.hus);
      gruppe.add(studs);
      const fl = new T.Shape().absarc(0, 0, mm(FL_R), 0, 2 * Math.PI, false);
      fl.holes.push(hul(0, 0, DN / 2));
      for (let i = 0; i < 4; i++) {
        const v = Math.PI / 4 + (i * Math.PI) / 2;
        fl.holes.push(hul((FL_K / 2) * Math.cos(v), (FL_K / 2) * Math.sin(v), FL_HUL / 2));
      }
      const flange = new T.Mesh(new T.ExtrudeGeometry(fl, { depth: mm(FL_T), bevelEnabled: false, curveSegments: 32 }), m.hus);
      flange.position.z = mm(s < 0 ? -A / 2 : A / 2 - FL_T);
      gruppe.add(flange);
    }

    // Dækslet: set forfra et snit med hulrum til mekanismen, boringen fra ventilsædet ned i bunden og en lomme til
    // udlufteren foroven; bag hulrummet en mørk bagvæg og en bagplade
    const xB = C - 13; // dækslets bagvæg indvendig
    const dækMat = m.hus;
    const mørk = m.hus.clone();
    mørk.color.setHex(0x7d838c);
    const dæksel = new T.Group();
    dæksel.add(side(form([[E_D, -R_HUS], [C - 9, -R_HUS], [C, -R_HUS + 9], [C, R_HUS - 9], [C - 9, R_HUS], [E_D, R_HUS], [E_D, 44], [xB, 44], [xB, -44], [SÆDE.x + 5, -44], [SÆDE.x + 5, -50], [SÆDE.x - 5, -50], [SÆDE.x - 5, -44], [E_D, -44]]), -24, 6, dækMat));
    dæksel.add(side(form([[E_D + 1, -R_HUS + 1], [C - 1, -R_HUS + 1], [C - 1, R_HUS - 1], [E_D + 1, R_HUS - 1]]), -26, -24, mørk));
    dæksel.add(side(form([[E_D, -R_HUS], [C - 9, -R_HUS], [C, -R_HUS + 9], [C, R_HUS - 9], [C - 9, R_HUS], [E_D, R_HUS]]), -Z_DÆK, -26, dækMat));
    gruppe.add(dæksel);
    // Pakning i samlingen og to af boltene (de bageste): skaftet gennem dækslet ind i husets flange, hovedet udenpå
    akse.add(drX([[R_KAMMER + 0.5, E], [R_HUS + 5, E], [R_HUS + 5, E_D], [R_KAMMER + 0.5, E_D]], m.kul));
    for (const v of [(3 * Math.PI) / 4, (5 * Math.PI) / 4]) {
      const bolt = new T.Mesh(new T.CylinderGeometry(mm(4), mm(4), mm(C - E + 6), 12), m.staal);
      bolt.rotation.z = Math.PI / 2;
      bolt.position.set(mm((C + E - 6) / 2), mm(52 * Math.sin(v)), mm(52 * Math.cos(v)));
      const hoved = new T.Mesh(new T.CylinderGeometry(mm(7), mm(7), mm(6), 6), m.staal);
      hoved.rotation.z = Math.PI / 2;
      hoved.position.set(mm(C + 3), mm(52 * Math.sin(v)), mm(52 * Math.cos(v)));
      gruppe.add(bolt, hoved);
    }

    // Kondensatet i bunden af kammeret og dækslets hulrum (fast niveau)
    const vandMat = new T.MeshStandardMaterial({ color: 0x3d8fe0, transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide, clippingPlanes: snit });
    const segment = new T.Shape();
    const vv = Math.acos(Math.max(-1, Math.min(1, Y_VAND / (R_KAMMER - 0.5))));
    segment.absarc(0, 0, mm(R_KAMMER - 0.5), -Math.PI / 2 - (Math.PI - vv), -Math.PI / 2 + (Math.PI - vv), false);
    segment.closePath();
    const vandHus = new T.Mesh(new T.ExtrudeGeometry(segment, { depth: mm(D - 7 + E), bevelEnabled: false, curveSegments: 32 }), vandMat);
    vandHus.rotation.y = -Math.PI / 2; // formens (a, b) → verdens (z, y); ekstruderingen går mod −x fra samlingen
    vandHus.position.x = mm(E);
    gruppe.add(vandHus);
    const vandDæk = new T.Mesh(new T.BoxGeometry(mm(xB - E_D - 1), mm(Y_VAND + 44 - 0.5), mm(Z_DÆK - 26)), vandMat);
    vandDæk.position.set(mm((xB + E_D + 1) / 2), mm((Y_VAND - 44 + 0.5) / 2), mm(-(Z_DÆK - 26) / 2));
    gruppe.add(vandDæk);

    // Mekanismen: drejerammen på dækslets bagvæg, ventilsædet, udlufteren foroven
    gruppe.add(side(form([[DREJ.x - 4, DREJ.y - 6], [xB, DREJ.y - 6], [xB, DREJ.y + 6], [DREJ.x - 4, DREJ.y + 6]]), -14, -6, m.staalSnit)); // ramme
    const tap = new T.Mesh(new T.CylinderGeometry(mm(2.5), mm(2.5), mm(14), 16), m.staalSnit);
    tap.rotation.x = Math.PI / 2;
    tap.position.set(mm(DREJ.x), mm(DREJ.y), mm(-7));
    gruppe.add(tap);
    const sæde = new T.Group();
    sæde.position.x = mm(SÆDE.x);
    const sædeLod = new T.Group();
    sædeLod.rotation.x = -Math.PI / 2;
    sædeLod.add(drej(T, ([[2, -48], [5, -48], [5, SÆDE.y], [3.5, SÆDE.y], [2, SÆDE.y - 1.5]] as [number, number][]).map(([r, y]) => [mm(r), mm(y)] as [number, number]), m.staalSnit, { kile: FOR }));
    sæde.add(sædeLod);
    gruppe.add(sæde);
    // Udlufteren: kapsel i et lille bur under dækslets top, med sæde og boring op i toppen
    const udl = new T.Group();
    udl.position.x = mm(X_UDL);
    const udlLod = new T.Group();
    udlLod.rotation.x = -Math.PI / 2;
    const dr = (pkt: [number, number][], mat: THREE.Material) => udlLod.add(drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: FOR }));
    dr([[1.5, 38], [4, 38], [4, 44], [1.5, 44]], m.staalSnit); // sæde
    dr([[0.01, 26], [11, 26], [12, 28], [11, 30], [12, 32], [11, 34], [0.01, 34]], m.fjeder); // kapsel (bølget)
    dr([[0.01, 34], [1.4, 34], [1.4, 38], [0.01, 38]], m.staalSnit); // kapslens ventilkegle
    dr([[12.5, 22], [14, 22], [14, 44], [12.5, 44]], m.staalSnit); // bur
    udl.add(udlLod);
    gruppe.add(udl);

    // Svømmeren og armen drejer om tappen; ventilkeglen på armen lukker sædet nedefra ovenfra
    const arm = new T.Group();
    arm.position.set(mm(DREJ.x), mm(DREJ.y), 0);
    const kuglePos = new T.Vector3(mm(-6 - DREJ.x), mm(Y_VAND + 6 - DREJ.y), 0);
    const kugle = new T.Group();
    kugle.position.copy(kuglePos);
    const kugleAkse = new T.Group();
    kugleAkse.rotation.y = Math.PI / 2;
    const kugleProfil: [number, number][] = [];
    for (let i = 0; i <= 24; i++) {
      const v = -Math.PI / 2 + (i / 24) * Math.PI;
      kugleProfil.push([Math.max(0.01, R_KUGLE * Math.cos(v)), R_KUGLE * Math.sin(v)]);
    }
    for (let i = 24; i >= 0; i--) {
      const v = -Math.PI / 2 + (i / 24) * Math.PI;
      kugleProfil.push([Math.max(0.01, (R_KUGLE - 1.5) * Math.cos(v)), (R_KUGLE - 1.5) * Math.sin(v)]);
    }
    kugleAkse.add(drej(T, kugleProfil.map(([r, x]) => [mm(r), mm(x)] as [number, number]), m.staalSnit, { kile: FOR_X }));
    kugle.add(kugleAkse);
    arm.add(kugle);
    const armLængde = kuglePos.length();
    const armStang = new T.Mesh(new T.BoxGeometry(armLængde - mm(R_KUGLE - 4), mm(4), mm(8)), m.staalSnit);
    armStang.position.copy(kuglePos.clone().multiplyScalar(0.5 - (R_KUGLE - 4) / 2 / (armLængde / mm(1))));
    armStang.rotation.z = Math.atan2(kuglePos.y, kuglePos.x);
    arm.add(armStang);
    const keglePos = new T.Vector3(mm(SÆDE.x - DREJ.x), mm(SÆDE.y + 5 - DREJ.y), 0);
    // Keglen har sædets vinkel: lukket ligger den an mod fasen (fra radius tre en halv til to), spidsen i boringen
    const kegleStift = new T.Mesh(new T.CylinderGeometry(mm(1.5), mm(1.5), mm(10.5), 12), m.staalSnit); // op til armen
    kegleStift.position.set(keglePos.x, keglePos.y + mm(2.75), 0);
    const kegle = new T.Mesh(new T.ConeGeometry(mm(6), mm(6), 24), m.staalSnit);
    kegle.rotation.z = Math.PI;
    kegle.position.set(keglePos.x, keglePos.y - mm(5.5), 0);
    arm.add(kegleStift, kegle);
    gruppe.add(arm);

    // Kondensat og damp ind bagfra, kondensatet ned gennem sædet og ud mod udløbet forrest
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const kondensat = strømbånd(T, [
      P([[0, 0, -130], [0, 0, -60], [0, -2, -44], [12, -20, -40], [30, -36, -26], [50, -40, -12], [SÆDE.x - 6, -39, -3], [SÆDE.x, -39, -0.8], [SÆDE.x, -49.5, -0.8]]),
      P([[0, 0, R_HUS], [0, 0, 130]]),
    ], { start: TRYKFARVER.midt, slut: TRYKFARVER.lav, radius: mm(1.2), fart: 0.18, antal: 10, opacitet: 0.9 });
    gruppe.add(kondensat.gruppe);

    const stil = (løft: number) => {
      arm.rotation.z = -løft; // svømmeren op (armen drejer mod uret set forfra, da kuglen ligger til venstre)
    };
    stil(0);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        kp_hus: p(-20, -R_HUS + 3),
        kp_daeksel: p(C - 6, 10),
        kp_svoemmer: p(-6 - R_KUGLE + 0.7, Y_VAND + 6),
        kp_saede: p(SÆDE.x + 4, -44),
        kp_ramme: p(DREJ.x + 6, DREJ.y, -6),
        kp_udlufter: p(X_UDL + 13.2, 30),
        kp_flange: p(0, FL_R - 1, -A / 2 + FL_T / 2),
        kp_kondensat: p(SÆDE.x, -46, -0.8),
        kp_damp: p(10, 30, -Math.sqrt(R_KAMMER ** 2 - 30 ** 2) + 0.5), // på kammerets inderside bagtil
        kp_luft: p(X_UDL + 3, 41),
      },
      lagObjekter: { tryk: [kondensat.gruppe] },
      kamera: { position: [0.6, 0.6, 2.5], mål: [0.2, 0, -0.15] },
      opdater(t) {
        stil(0.06 * (0.5 + 0.5 * Math.sin(t * 0.7)));
        kondensat.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(0, 0, -A / 2), retning: new T.Vector3(0, 0, -1), dn: DN },
        ud: { punkt: p(0, 0, A / 2), retning: new T.Vector3(0, 0, 1), dn: DN },
      },
    };
  },
};

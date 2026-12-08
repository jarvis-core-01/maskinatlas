// Firetakts trunkmotor MAN L23/30H (GenSet), en cylinder set på tværs. Tegnet efter projektguiden for L23/30H
// (Everllence/MAN Energy Solutions): hoveddata (boring og slaglængde), mål og vægt (motorlængden for fem til otte
// cylindre, grundrammens bredde), beskrivelsen af motoren og tværsnittet (B 10 01 1). Tværsnittet er en farvelagt
// skitse uden mål; delenes placering er målt på det med boringen som målestok. Det står i kilde.antaget.
// x går langs krumtapakslen (cylinderens midte i x = 0), y op fra krumtapakslens midte og z på tværs: udstødssiden med
// turboladeren og ladeluftreceiveren mod +z (til venstre set fra +x som på tegningen), knastakslen mod −z. Halvdelen
// x > 0 er skåret væk gennem cylinderens midte og de to udstødsventiler.
import type * as THREE from 'three';
import { drej, fjeder, materialer, modUret, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra projektguiden (L23/30H). Mål i mm.
const BORING = 225;
const SLAG = 300;
const A_CYL = 370; // cylinderafstand: motoren bliver så meget længere pr. cylinder
const GRUND_B = 1270; // grundrammens bredde
// Målt på tværsnittet (målestok sat efter boringen)
const Y_DÆK = 800; // topstykkets underside
const Y_TOP = 1093; // topstykkets overside
const Y_DÆKSEL = 1254; // ventildækslets top
const Y_FORING_BUND = 330; // foringen slutter over plejlstangens sving (tegningen viser den lidt lavere)
const Y_RAMME_BUND = -325;
const Y_GRUND_BUND = -806;
const Z_RAMME = [-433, 419]; // motorrammens sider
const Z_KRUMTAPHUS = 370;
const LADELUFT = { z0: 210, z1: 394, y0: 442, y1: 748 }; // ladeluftreceiveren i rammen
const KNAST = { z: -250, y: 442 }; // knastakslen
const TURBO = { z: 540, y: 1060, r: 227 };
const VENTIL_Z = 49; // de to udstødsventiler
const VIPPE = { z: -100, y: 1185 }; // vippearmens tap

// Antaget
const R_K = SLAG / 2;
const L_PLEJL = 520; // plejlstangens længde
const KOMP_H = 120; // stempelbolt → stempelkrone
const SKØRT = 135; // stempelbolt → skørtets underkant
const RB = BORING / 2;
const OMDR_PR_S = 0.3; // vist i langsom gengivelse

export const firetaktsmotor: Komponent = {
  id: 'firetaktsmotor',
  titel: 'Firetakts trunkmotor',
  beskrivelse: 'Firetakts trunkmotor skåret op på tværs gennem en cylinder: stempel med stempelbolt, plejlstang og krumtapaksel med kontravægte, topstykke med ventiler, vippearm og stødstang fra knastakslen, og udstødningen til turboladeren.',
  fag: 'Forbrændingsmotorer',
  kilde: {
    titel: 'Project Guide L23/30H GenSet (IMO Tier II)',
    udgiver: 'Everllence (MAN Energy Solutions)',
    udgave: 'PG_G-IMO_L2330H',
    url: 'https://man-es.com/applications/projectguides/4stroke/GenSet/PG_G-IMO_L2330H.pdf',
    model: 'L23/30H, en cylinder',
    maal: [
      'Boringen og slaglængden',
      'Cylinderafstanden (hvor meget motoren bliver længere pr. cylinder)',
      'Grundrammens bredde',
    ],
    antaget: [
      'Tværsnittet i projektguiden er en farvelagt skitse uden mål: delenes placering er målt på den med boringen som målestok',
      'Plejlstangens længde og stemplets højde er valgt, så stemplet går fri af topstykket i top',
      'Snittet går gennem de to udstødsventiler som på tegningen; indsugningsventilerne og brændselsventilen ligger bag snittet og er ikke tegnet',
      'Ventiltiderne er typiske værdier, og motoren drejer langsomt',
    ],
    stykliste: 'Projektguidens beskrivelse af motoren (General description) og tværsnittet',
  },
  dele: [
    { navn: 'Motorramme (et støbt stykke med ladeluftreceiver og knastakselhus)', label: 'ft_ramme' },
    { navn: 'Grundramme med oliesump', label: 'ft_grundramme' },
    { navn: 'Krumtapaksel med kontravægte og underhængte hovedlejer', label: 'ft_krumtap' },
    { navn: 'Plejlstang', label: 'ft_plejl' },
    { navn: 'Stempel med ringe og stempelbolt', label: 'ft_stempel' },
    { navn: 'Cylinderforing', label: 'ft_foring' },
    { navn: 'Topstykke', label: 'ft_topstykke' },
    { navn: 'Udstødsventiler', label: 'ft_ventil' },
    { navn: 'Vippearm og ventilbro', label: 'ft_vippearm' },
    { navn: 'Stødstang og rullestyr', label: 'ft_stoedstang' },
    { navn: 'Knastaksel', label: 'ft_knast' },
    { navn: 'Brændstofpumpe', label: 'ft_braendstof' },
    { navn: 'Turbolader', label: 'ft_turbo' },
  ],
  labels: [
    { id: 'ft_ramme', lag: 'dele', gruppe: 'Ramme og drivværk', navn: 'Motorramme', def: 'Rammen er støbt i ét stykke: cylinderblok, krumtaphus, ladeluftreceiver, kølevandskapper og huset til knastakslen.' },
    { id: 'ft_grundramme', lag: 'dele', gruppe: 'Ramme og drivværk', navn: 'Grundramme', def: 'Motor og generator står på en fælles grundramme. Under motoren er grundrammen smøreoliebeholder.' },
    { id: 'ft_krumtap', lag: 'dele', gruppe: 'Ramme og drivværk', navn: 'Krumtapaksel', def: 'Krumtapakslen er smedet i ét stykke og hænger i underhængte hovedlejer. Kontravægte modvirker kræfterne fra stempel og plejlstang.' },
    { id: 'ft_plejl', lag: 'dele', gruppe: 'Ramme og drivværk', navn: 'Plejlstang', def: 'Plejlstangen er sænksmedet. Storenden er delt skråt, så stempel og plejlstang kan trækkes op gennem foringen.' },
    { id: 'ft_stempel', lag: 'dele', gruppe: 'Ramme og drivværk', navn: 'Stempel', def: 'Stemplet er af kuglegrafitjern med tre kompressionsringe og en olieskraberring. Det køles af olie, der rystes rundt i et rum under kronen.' },
    { id: 'ft_foring', lag: 'dele', gruppe: 'Ramme og drivværk', navn: 'Cylinderforing', def: 'Foringen spændes fast af topstykket og kan udvide sig nedad, når den bliver varm. Kølevandet løber mellem foringen og rammen.' },
    { id: 'ft_topstykke', lag: 'dele', gruppe: 'Topstykke og ventiler', navn: 'Topstykke', def: 'Topstykket af støbejern har boringer til brændselsventilen, to udstødsventiler, to indsugningsventiler, indikatorventilen og kølevand.' },
    { id: 'ft_ventil', lag: 'dele', gruppe: 'Topstykke og ventiler', navn: 'Udstødsventiler', def: 'Ventilerne åbnes af vippearmen og lukkes af fjedrene. En ventildrejer drejer spindlen lidt, hver gang ventilen åbner, så sædet slides jævnt.' },
    { id: 'ft_vippearm', lag: 'dele', gruppe: 'Topstykke og ventiler', navn: 'Vippearm og ventilbro', def: 'Vippearmen trykker på en ventilbro, så begge ventiler åbner samtidig. Ventilspillerummet indstilles med skruer i broen.' },
    { id: 'ft_stoedstang', lag: 'dele', gruppe: 'Topstykke og ventiler', navn: 'Stødstang', def: 'Knasten løfter rullestyret, og stødstangen fører bevægelsen op til vippearmen.' },
    { id: 'ft_knast', lag: 'dele', gruppe: 'Topstykke og ventiler', navn: 'Knastaksel', def: 'Knastakslen drives af et tandhjul på krumtapakslen og drejer med halvt så mange omdrejninger. Den har knaster til brændstofpumpen og til ventilerne.' },
    { id: 'ft_braendstof', lag: 'dele', gruppe: 'Topstykke og ventiler', navn: 'Brændstofpumpe', def: 'Hver cylinder har sin egen pumpe, som drives af knastakslen. Mængden reguleres ved at dreje pumpestemplet.' },
    { id: 'ft_turbo', lag: 'dele', gruppe: 'Topstykke og ventiler', navn: 'Turbolader', def: 'Udstødsgassen driver turbinen. Kompressoren på samme aksel trykker luften gennem ladeluftkøleren til receiveren i rammen.' },
    { id: 'ft_firetakt', lag: 'tryk', navn: 'Firetaktsprocessen', def: 'Motoren har en arbejdstakt for hver anden omdrejning: indsugning, kompression, forbrænding og udstødning. Derfor drejer knastakslen halvt så hurtigt som krumtapakslen.' },
    { id: 'ft_trunk', lag: 'tryk', navn: 'Stemplet tager sidekraften', def: 'Der er intet krydshoved: plejlstangen sidder direkte i stemplet, så sidekraften fra den skrå plejlstang går gennem stemplets skørt til foringen.' },
    { id: 'ft_overlap', lag: 'tryk', navn: 'Ventiloverlap', def: 'Omkring top efter udstødningen står både indsugnings- og udstødsventilerne åbne et øjeblik. Ladeluften skyller de sidste udstødsgasser ud og køler ventilerne.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(-1, 0, 0), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 1200; // 1 enhed = 1,2 m
    const gruppe = new T.Group();
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.6, metalness: 0.1, side: T.DoubleSide, clippingPlanes: snit, ...ekstra });
    const rammeM = mat(0x8fa39a);
    const grundM = mat(0x7f8f88);
    const topM = mat(0xa7b6ae);
    const udstødM = mat(0x9b8a7a);
    const drivM = m.roterende;
    const hX = A_CYL / 2;

    // Form i (z, y) trukket langs x: formens x er verdens −z, formens y er verdens y
    const langsX = (f: THREE.Shape | THREE.Shape[], x0: number, x1: number, mt: THREE.Material, mål: THREE.Object3D = gruppe) => {
      const g = new T.ExtrudeGeometry([f].flat().map((s) => modUret(T, s, 40)), { depth: mm(x1 - x0), bevelEnabled: false, curveSegments: 40 });
      const me = new T.Mesh(g, mt);
      me.rotation.y = Math.PI / 2;
      me.position.x = mm(x0);
      mål.add(me);
      return me;
    };
    const poly = (pkt: [number, number][]) => {
      const f = new T.Shape();
      pkt.forEach(([z, y], i) => (i ? f.lineTo(mm(-z), mm(y)) : f.moveTo(mm(-z), mm(y))));
      f.closePath();
      return f;
    };
    const polyHul = (pkt: [number, number][]) => {
      const h = new T.Path();
      pkt.forEach(([z, y], i) => (i ? h.lineTo(mm(-z), mm(y)) : h.moveTo(mm(-z), mm(y))));
      return h;
    };
    const ring = (z: number, y: number, ri: number, ry: number, udenFra = 0, udenTil = 0) => {
      const f = new T.Shape();
      if (udenFra === udenTil) {
        f.absarc(mm(-z), mm(y), mm(ry), 0, 2 * Math.PI, false);
        if (ri > 0.1) f.holes.push(new T.Path().absarc(mm(-z), mm(y), mm(ri), 0, 2 * Math.PI, true));
        return f;
      }
      const a0 = (udenTil * Math.PI) / 180;
      const a1 = (udenFra * Math.PI) / 180 + 2 * Math.PI;
      f.absarc(mm(-z), mm(y), mm(ry), a0, a1, false);
      f.absarc(mm(-z), mm(y), mm(ri), a1, a0, true);
      f.closePath();
      return f;
    };
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mt: THREE.Material, mål: THREE.Object3D = gruppe) => {
      const g = new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0));
      g.translate(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      const me = new T.Mesh(g, mt);
      mål.add(me);
      return me;
    };
    const lodret = new T.Group();
    lodret.rotation.x = -Math.PI / 2; // lokal z → verdens y
    gruppe.add(lodret);
    const drejY = (pkt: [number, number][], mt: THREE.Material, mål: THREE.Object3D = lodret) => {
      const d = drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mt, { segmenter: 64 });
      mål.add(d);
      return d;
    };

    // Motorrammen i to halvdele om krumtaphuset og cylinderboringen (med kølevandsrummet om foringen)
    const [zV, zH] = Z_RAMME;
    // Med knastakselhuset og kanalen til rullestyret og stødstangen som en udskæring oppefra
    const venstre = poly([
      [zV, Y_RAMME_BUND], [-Z_KRUMTAPHUS, Y_RAMME_BUND], [-Z_KRUMTAPHUS, Y_FORING_BUND], [-145, Y_FORING_BUND], [-145, 380], [-190, 380],
      [-190, 760], [-145, 760], [-145, 780], [-162, 780], [-162, Y_DÆK], [-232, Y_DÆK], [-232, 520], [-200, 520], [-200, 360], [-330, 360],
      [-330, 520], [-268, 520], [-268, Y_DÆK], [zV, Y_DÆK],
    ]);
    langsX(venstre, -hX, hX, rammeM);
    const højre = poly([
      [162, Y_DÆK], [162, 780], [145, 780], [145, 760], [190, 760], [190, 380], [145, 380], [145, Y_FORING_BUND], [Z_KRUMTAPHUS, Y_FORING_BUND], [Z_KRUMTAPHUS, Y_RAMME_BUND],
      [zH, Y_RAMME_BUND], [zH, Y_DÆK],
    ]);
    højre.holes.push(polyHul([[LADELUFT.z0, LADELUFT.y0], [LADELUFT.z1, LADELUFT.y0], [LADELUFT.z1, LADELUFT.y1], [LADELUFT.z0, LADELUFT.y1]]));
    langsX(højre, -hX, hX, rammeM);
    // Tværvæggen med det underhængte hovedleje (mellem cylindrene) og lejeskålene
    const tvær = poly([[-Z_KRUMTAPHUS, Y_RAMME_BUND], [Z_KRUMTAPHUS, Y_RAMME_BUND], [Z_KRUMTAPHUS, Y_FORING_BUND], [-Z_KRUMTAPHUS, Y_FORING_BUND]]);
    tvær.holes.push(new T.Path().absarc(0, 0, mm(102), 0, 2 * Math.PI, true));
    langsX(tvær, -hX, -140, rammeM);
    langsX(ring(0, 0, 96, 101), -hX, -142, m.bronze);

    // Grundrammen: topflanger, oliesumpens vægge og bund, ben og gummidæmpere; olien i sumpen
    const gB = GRUND_B / 2;
    for (const s of [1, -1]) {
      const z = (a: number, b: number): [number, number] => (s > 0 ? [a, b] : [-b, -a]);
      const plade = (z0: number, z1: number, y0: number, y1: number) => langsX(poly([[z0, y0], [z1, y0], [z1, y1], [z0, y1]]), -hX, hX, grundM);
      plade(...z(381, gB), -364, Y_RAMME_BUND);
      plade(...z(373, 381), Y_GRUND_BUND, Y_RAMME_BUND);
      plade(...z(gB - 20, gB), -580, -364);
      plade(...z(381, gB), -600, -580);
      const dæmper = new T.Mesh(new T.CylinderGeometry(mm(70), mm(85), mm(160), 32), m.gummi);
      dæmper.position.set(mm(-120), mm(-680), mm(s * 520));
      gruppe.add(dæmper);
    }
    langsX(poly([[-381, Y_GRUND_BUND], [381, Y_GRUND_BUND], [381, Y_GRUND_BUND + 12], [-381, Y_GRUND_BUND + 12]]), -hX, hX, grundM);
    const olieM = new T.MeshStandardMaterial({ color: 0xe8c547, roughness: 0.4, transparent: true, opacity: 0.55, side: T.DoubleSide, clippingPlanes: snit });
    kasse(-hX, hX, Y_GRUND_BUND + 12, -560, -373, 373, olieM);

    // Foringen med kraven foroven
    drejY([[RB, Y_FORING_BUND], [140, Y_FORING_BUND], [140, Y_DÆK - 20], [160, Y_DÆK - 20], [160, Y_DÆK], [RB, Y_DÆK]], m.lejeSnit);

    // Topstykket: top med huller til ventilspindlerne, blokke om udstødskanalen og kølevandsrum; ventildækslet ovenpå
    const top = poly([[-185, 990], [300, 990], [300, Y_TOP], [-185, Y_TOP]]);
    for (const s of [1, -1]) top.holes.push(new T.Path().absarc(mm(-s * VENTIL_Z), mm(1041), mm(9), 0, 2 * Math.PI, true));
    langsX(top, -hX, hX, topM);
    const bag = poly([[-185, Y_DÆK], [-VENTIL_Z - 30, Y_DÆK], [-VENTIL_Z - 30, 990], [-185, 990]]);
    bag.holes.push(polyHul([[-170, 820], [-170, 970], [-100, 970], [-100, 820]]));
    langsX(bag, -hX, hX, topM);
    langsX(poly([[-VENTIL_Z + 30, Y_DÆK], [VENTIL_Z - 30, Y_DÆK], [VENTIL_Z - 30, 860], [-VENTIL_Z + 30, 860]]), -hX, hX, topM);
    langsX(poly([[VENTIL_Z + 30, Y_DÆK], [300, Y_DÆK], [300, 860], [VENTIL_Z + 30, 860]]), -hX, hX, topM);
    for (const z of [[-285, -265], [107, 127]]) langsX(poly([[z[0], Y_TOP], [z[1], Y_TOP], [z[1], Y_DÆKSEL - 20], [z[0], Y_DÆKSEL - 20]]), -hX, hX, topM);
    langsX(poly([[-285, Y_DÆKSEL - 20], [127, Y_DÆKSEL - 20], [127, Y_DÆKSEL], [-285, Y_DÆKSEL]]), -hX, hX, topM);
    // Udstødskanalen fra topstykket ind i turbinehuset
    kasse(-hX, hX, 860, 872, 300, 415, udstødM);
    for (const xs of [-hX, hX - 10]) kasse(xs, xs + 10, 872, 990, 300, 415, udstødM);
    langsX(ring(TURBO.z, TURBO.y, TURBO.r - 70, TURBO.r, 304, 342), -hX, hX, udstødM);
    const rotor = new T.Group();
    rotor.position.set(0, mm(TURBO.y), mm(TURBO.z));
    gruppe.add(rotor);
    const nav = new T.Mesh(new T.CylinderGeometry(mm(40), mm(40), mm(200), 24), m.staalSnit);
    nav.rotation.z = Math.PI / 2;
    rotor.add(nav);
    for (let k = 0; k < 12; k++) {
      const g = new T.Group();
      g.rotation.x = (k * 2 * Math.PI) / 12;
      kasse(-80, 80, 36, 145, -5, 5, m.staalSnit, g);
      rotor.add(g);
    }

    // Udstødsventilerne med fjedre, ventilbroen og vippearmen; stødstangen, rullestyret og knastakslen
    const fjedre: THREE.Group[] = [];
    const ventiler = new T.Group();
    gruppe.add(ventiler);
    const vLodret = new T.Group();
    vLodret.rotation.x = -Math.PI / 2;
    ventiler.add(vLodret);
    for (const s of [1, -1]) {
      const g = new T.Group();
      vLodret.add(g);
      // Spindlen drejes om en lodret akse; i den lodrette gruppe er lokal y verdens −z, så den forskydes med −z
      g.position.set(0, mm(-s * VENTIL_Z), 0);
      drejY([[0.01, Y_DÆK], [29, Y_DÆK], [29, Y_DÆK + 8], [12, Y_DÆK + 30], [7, Y_DÆK + 60], [7, 1150], [0.01, 1150]], m.staalSnit, g);
      // Fjederen står på topstykket og trykkes sammen, når ventilen åbner
      const fg = new T.Group();
      fg.position.set(0, mm(-s * VENTIL_Z), mm(Y_TOP));
      lodret.add(fg);
      fg.add(fjeder(T, mm(17), mm(3), 0, mm(1140 - Y_TOP), 6, m.fjeder));
      fjedre.push(fg);
    }
    kasse(-30, 30, 1150, 1170, -VENTIL_Z - 20, VENTIL_Z + 20, m.staalSnit, ventiler); // ventilbroen
    const vippe = new T.Group();
    vippe.position.set(0, mm(VIPPE.y), mm(VIPPE.z));
    gruppe.add(vippe);
    kasse(-28, 28, -14, 14, 20, -VIPPE.z + 10, drivM, vippe); // armen mod broen (lokal z: verdens z − VIPPE.z)
    kasse(-28, 28, -14, 14, KNAST.z - VIPPE.z - 10, -20, drivM, vippe); // armen mod stødstangen
    const vTap = new T.Mesh(new T.CylinderGeometry(mm(18), mm(18), mm(80), 24), m.staalSnit);
    vTap.rotation.z = Math.PI / 2;
    vTap.position.set(0, mm(VIPPE.y), mm(VIPPE.z));
    gruppe.add(vTap);
    kasse(-40, 40, Y_TOP, VIPPE.y - 18, VIPPE.z - 25, VIPPE.z + 25, topM); // vippearmens bukke
    const stød = new T.Group();
    gruppe.add(stød);
    const stang = new T.Mesh(new T.CylinderGeometry(mm(8), mm(8), mm(VIPPE.y - 14 - 563), 16), m.staalSnit);
    stang.position.set(mm(-20), mm((VIPPE.y - 14 + 563) / 2), mm(KNAST.z));
    stød.add(stang);
    const styr = new T.Mesh(new T.CylinderGeometry(mm(16), mm(16), mm(60), 20), m.staalSnit);
    styr.position.set(mm(-20), mm(533), mm(KNAST.z));
    stød.add(styr);
    const knast = new T.Group();
    knast.position.set(0, mm(KNAST.y), mm(KNAST.z));
    gruppe.add(knast);
    const knastForm = new T.Shape(); // grundcirkel med en knast (æg-form)
    knastForm.absellipse(0, mm(8), mm(45), mm(53), 0, 2 * Math.PI, false, 0);
    langsX([knastForm], -35, -5, m.staalSnit, knast);
    const kAksel = new T.Mesh(new T.CylinderGeometry(mm(32), mm(32), mm(2 * hX), 24), m.staalSnit);
    kAksel.rotation.z = Math.PI / 2;
    knast.add(kAksel);
    // Brændstofpumpen (bag snittet) på ventilmekanismens hus
    const pumpe = new T.Mesh(new T.CylinderGeometry(mm(35), mm(35), mm(320), 24), mat(0x50555c, { metalness: 0.3 }));
    kasse(-160, -60, Y_DÆK, Y_DÆK + 20, -380, -280, rammeM); // pumpens fod på rammen
    pumpe.position.set(mm(-110), mm(Y_DÆK + 180), mm(-330));
    gruppe.add(pumpe);

    // Drivværket: krumtapaksel med kontravægte, plejlstang, stempel med bolt og ringe
    const krumtap = new T.Group();
    gruppe.add(krumtap);
    const sving = () => {
      const R1 = 130;
      const R2 = 115;
      const θ = Math.asin((R1 - R2) / R_K);
      const f = new T.Shape();
      f.moveTo(mm(R1 * Math.cos(θ)), mm(R1 * Math.sin(θ)));
      f.absarc(0, 0, mm(R1), θ, Math.PI - θ, true);
      f.lineTo(mm(-R2 * Math.cos(θ)), mm(R_K + R2 * Math.sin(θ)));
      f.absarc(0, mm(R_K), mm(R2), Math.PI - θ, θ, true);
      f.closePath();
      return f;
    };
    const kontravægt = () => {
      const f = new T.Shape();
      f.absarc(0, 0, mm(230), -Math.PI / 2 - 0.9, -Math.PI / 2 + 0.9, false);
      f.absarc(0, 0, mm(110), -Math.PI / 2 + 0.9, -Math.PI / 2 - 0.9, true);
      f.closePath();
      return f;
    };
    for (const s of [1, -1]) {
      langsX([sving(), kontravægt()], s > 0 ? 60 : -130, s > 0 ? 130 : -60, drivM, krumtap);
      langsX(ring(0, 0, 0.01, 95), s > 0 ? 130 : -hX, s > 0 ? hX : -130, drivM, krumtap);
    }
    langsX(ring(0, R_K, 0.01, 85), -60, 60, drivM, krumtap); // krumtappen
    const plejl = new T.Group();
    gruppe.add(plejl);
    langsX(ring(0, 0, 86, 122), -55, 55, drivM, plejl);
    langsX(poly([[-40, 110], [40, 110], [30, L_PLEJL - 60], [-30, L_PLEJL - 60]]), -40, 40, drivM, plejl);
    langsX(ring(0, L_PLEJL, 47, 72), -40, 40, drivM, plejl);
    const stempel = new T.Group();
    gruppe.add(stempel);
    langsX(ring(0, 0, 0.01, 45), -95, 95, m.staalSnit, stempel); // stempelbolten
    const sLodret = new T.Group();
    sLodret.rotation.x = -Math.PI / 2;
    stempel.add(sLodret);
    const k = KOMP_H;
    drejY([
      [0.01, k - 40], [90, k - 40], [90, -SKØRT], [RB - 1, -SKØRT], [RB - 1, k - 110], [RB - 8, k - 110], [RB - 8, k - 100], [RB - 1, k - 100],
      [RB - 1, k - 80], [RB - 8, k - 80], [RB - 8, k - 70], [RB - 1, k - 70], [RB - 1, k - 55], [RB - 8, k - 55], [RB - 8, k - 45], [RB - 1, k - 45],
      [RB - 1, k - 30], [RB - 8, k - 30], [RB - 8, k - 20], [RB - 1, k - 20], [RB - 1, k], [0.01, k],
    ], m.staalSnit, sLodret);
    for (const y of [k - 110, k - 80, k - 55, k - 30]) drejY([[RB - 7.5, y + 0.5], [RB - 0.6, y + 0.5], [RB - 0.6, y + 9.5], [RB - 7.5, y + 9.5]], m.leje, sLodret);

    // Forbrændingen: en glød over stemplet lige efter top
    const glødM = new T.MeshBasicMaterial({ color: 0xff8a3d, transparent: true, opacity: 0.6, depthWrite: false, clippingPlanes: snit });
    const glød = new T.Mesh(new T.CylinderGeometry(mm(RB - 4), mm(RB - 4), 1, 40), glødM);
    gruppe.add(glød);

    // Strømmene: ladeluft fra turboladeren ned til receiveren og op til indsugningen; udstødsgas fra cylinderen til
    // turbinen (vises, mens ventilerne er åbne)
    const P = (pkt: number[][]) => pkt.map(([z, y]) => [mm(1), mm(y), mm(z)] as [number, number, number]);
    const luft = strømbånd(T, [P([[TURBO.z + 60, TURBO.y + 260], [TURBO.z + 140, TURBO.y], [520, 820], [430, 640], [(LADELUFT.z0 + LADELUFT.z1) / 2, 600], [250, 760], [180, 880], [60, 900], [0, 820]])], {
      start: TRYKFARVER.lav, slut: TRYKFARVER.midt, radius: mm(14), fart: 0.35, antal: 18, opacitet: 0.85,
    });
    const gas = strømbånd(T, [P([[0, 760], [VENTIL_Z, 830], [120, 925], [280, 925], [360, 930], [TURBO.z - 60, TURBO.y - 40], [TURBO.z, TURBO.y + 120]])], {
      start: TRYKFARVER.høj, slut: 0xd2453b, radius: mm(14), fart: 0.4, antal: 16, opacitet: 0.85,
    });
    gruppe.add(luft.gruppe, gas.gruppe);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    const ankre: Record<string, THREE.Vector3> = {
      ft_ramme: p(0, 0, zH - 25),
      ft_grundramme: p(0, -470, 377),
      ft_krumtap: p(-60, 0, 0),
      ft_plejl: p(0, 0, 0),
      ft_stempel: p(0, 0, 0),
      ft_foring: p(0, 500, -126),
      ft_topstykke: p(0, 1040, 200),
      ft_ventil: p(0, 0, 0),
      ft_vippearm: p(0, VIPPE.y, -40),
      ft_stoedstang: p(-20, 900, KNAST.z),
      ft_knast: p(0, KNAST.y, KNAST.z),
      ft_braendstof: p(-110, Y_DÆK + 340, -330),
      ft_turbo: p(0, TURBO.y - TURBO.r + 20, TURBO.z),
      ft_firetakt: p(0, 700, 60),
      ft_trunk: p(0, 400, -100),
      ft_overlap: p(0, 1000, 0),
    };

    // Ventilløft over en hel arbejdscyklus (to omdrejninger); 0 = top ved forbrænding
    const løft = (grad: number, a: number, b: number, h: number) => (grad > a && grad < b ? h * Math.sin((Math.PI * (grad - a)) / (b - a)) ** 2 : 0);
    const stil = (α: number) => {
      krumtap.rotation.x = α;
      const zp = R_K * Math.sin(α);
      const yp = R_K * Math.cos(α);
      const ys = yp + Math.sqrt(L_PLEJL * L_PLEJL - zp * zp);
      plejl.position.set(0, mm(yp), mm(zp));
      plejl.rotation.x = Math.atan2(-zp, ys - yp);
      stempel.position.y = mm(ys);
      const grad = ((((α * 180) / Math.PI) % 720) + 720) % 720;
      const ud = løft(grad, 130, 380, 20); // udstødsventilerne
      const ind = løft(grad, 340, 590, 20); // indsugningsventilerne (bag snittet)
      ventiler.position.y = mm(-ud);
      vippe.rotation.x = ud / 100;
      for (const f of fjedre) f.scale.z = (1140 - ud - Y_TOP) / (1140 - Y_TOP);
      stød.position.y = mm(ud * 1.5);
      knast.rotation.x = -(α - (255 * Math.PI) / 180) / 2; // knasten peger op, når udstødsventilerne er mest åbne
      rotor.rotation.x += 0.2;
      // Glød over stemplet de første grader efter top ved forbrænding
      const kraft = grad < 50 ? Math.sin((Math.PI * grad) / 50) : 0;
      const krone = ys + KOMP_H;
      glød.scale.set(1, Math.max(1e-4, mm(Y_DÆK - krone)), 1);
      glød.position.set(0, mm((Y_DÆK + krone) / 2), 0);
      glød.visible = true;
      glødM.opacity = 0.6 * kraft;
      gas.gruppe.scale.setScalar(ud > 0.5 ? 1 : 1e-4);
      luft.gruppe.scale.setScalar(ind > 0.5 ? 1 : 1e-4);
      ankre.ft_plejl.set(0, mm((yp + ys) / 2), mm(zp / 2));
      ankre.ft_stempel.set(0, mm(ys + KOMP_H - 20), mm(-60));
      ankre.ft_ventil.set(0, mm(Y_DÆK + 4 - ud), mm(VENTIL_Z));
    };
    stil(0.6);

    return {
      gruppe,
      ankre,
      lagObjekter: { tryk: [luft.gruppe, gas.gruppe] },
      kamera: { position: [2.9, 1.1, 1.35], mål: [0, 0.25, 0.12] },
      opdater(t) {
        stil(2 * Math.PI * OMDR_PR_S * t + 0.6);
        luft.opdater(t);
        gas.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

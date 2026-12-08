// Ottomotor (luftkølet firetakts benzinmotor med topventiler) Honda GX160, tegnet efter Hondas specifikationsark
// (装備図 GX160): målskitserne set fra udgangsakslen, fra starteren og fra topstykket (ydre mål, krumtapakslens højde
// over foden, cylinderens hældning, tank, luftfilter, lyddæmper med udstødsåbning, udgangsaksel og fod) og tabellen
// (slagvolumen, cylinderforing af støbejern). Boring, slaglængde, kompressionsforhold, effekt, moment, omdrejningsretning,
// tænding, karburator og smøring er fra Hondas GX-brochure. Det indre (plejlstang, forbrændingsrum, ventiler, vippearme,
// stødstænger, ventilløftere og knastaksel) er ikke tegnet i kilderne og er antaget; ventilerne sidder på linje langs
// krumtapakslen, så indsugningen går mod starteren og udstødningen mod udgangsakslen, som tank, luftfilter og
// lyddæmper sidder på tegningerne.
// x er langs krumtapakslen (udgangsakslen i +x), y er op, z er på tværs (tanken i +z). Cylinderen hælder mod −z.
// Motoren er skåret i halve gennem cylinderens akse (x > 0 er væk); de bevægelige dele på den side er vist hele.
import type * as THREE from 'three';
import { drej, fjeder, strømbånd } from './dele';
import type { Komponent, Model } from './typer';

// Fra kilderne. Mål i mm.
const BORING = 68;
const SLAG = 45;
const Y_AKSEL = 106; // krumtapakslen over foden
const HÆLDNING = (25 * Math.PI) / 180; // cylinderens akse over vandret
const X_PTO = 128.4; // udgangsakslens ende fra cylinderens midtplan
const X_START = 304 - 128.4; // starterens bagside
// Antaget
const R_KRUMTAP = SLAG / 2;
const L_PLEJL = 82.5;
const H_KOMPR = 20; // fra stempelbolten til stempeltoppen
const Y_DÆK = 126; // cylinderens top (topstykkets underside) langs cylinderaksen
// Kompressionsrummet: spalten over stemplet, forbrændingsrummet og resten af tændrørshullet minus ventilhovederne giver
// et kompressionsforhold omkring det, Honda opgiver.
const Y_TAG = 133; // forbrændingsrummets loft
const X_VENTIL = 15; // ventilerne sidder på linje langs krumtapakslen
const LØFT = 5;
const Z_STØD = -58; // stødstængerne under cylinderen
const Y_KNAST = 15.4; // knastakslen ligger tre tandhjulsradier fra krumtapakslen
const Y_VIPPE = 199;

export const ottomotor: Komponent = {
  id: 'ottomotor',
  titel: 'Ottomotor',
  beskrivelse: 'Luftkølet firetakts benzinmotor med topventiler, skåret i halve gennem cylinderen. Karburatoren blander benzin i luften, stemplet suger blandingen ind, trykker den sammen, og tændrøret tænder den. Ventilerne styres af en knastaksel, der drejer en gang for hver anden omgang af krumtapakslen.',
  fag: 'Forbrændingsmotorer',
  kilde: {
    titel: 'GX160 装備図 (Dimensions, Specifications)',
    udgiver: 'Honda',
    udgave: 'Juni 2022',
    url: 'https://www.honda.co.jp/engines/pdf/GX160.pdf',
    model: 'GX160',
    maal: [
      'Ydre mål, krumtapakslens højde over foden, cylinderens hældning og placeringen af tank, luftfilter, lyddæmper med udstødsåbning, starter og udgangsaksel (målskitserne)',
      'Slagvolumen og cylinderforing af støbejern (tabellen)',
      'Boring og slaglængde, kompressionsforhold, effekt og drejningsmoment, omdrejningsretning, transistortænding, karburator med spjæld, stænksmøring og rekylstarter (brochuren)',
    ],
    antaget: [
      'Det indre er antaget: plejlstangens længde, forbrændingsrummet, ventilernes plads, størrelse og løft, vippearme, stødstænger, ventilløftere og knastaksel',
      'Ventilernes styretider og tændingstidspunktet er typiske værdier',
      'Karburatoren, tændspolen og formen på hus, tank, luftfilter og lyddæmper er forenklet',
      'Udstødsventilen, dens vippearm og stødstang, tandhjulene og udgangsakslen er vist hele foran snittet',
    ],
    stykliste: 'Specifikationerne og målskitsernes betegnelser',
    bilag: [
      {
        titel: 'GX Series Engines brochure',
        udgiver: 'Honda',
        udgave: '2021',
        url: 'https://cdn.powerequipment.honda.com/engines/pdf/Brochures/GX-Series-Brochure-2021.pdf',
        brugtTil: 'Specifikationerne for GX160: boring og slaglængde, slagvolumen, kompressionsforhold, effekt, moment, omdrejningsretning, tænding, karburator, smøring, regulator og olie- og tankindhold',
      },
    ],
  },
  dele: [
    { navn: 'Krumtaphus', label: 'ot_hus' },
    { navn: 'Cylinder med foring af støbejern', label: 'ot_cylinder' },
    { navn: 'Stempel med ringe', label: 'ot_stempel' },
    { navn: 'Plejlstang', label: 'ot_plejl' },
    { navn: 'Krumtapaksel med modvægte', label: 'ot_krumtap' },
    { navn: 'Svinghjul med blæser', label: 'ot_svinghjul' },
    { navn: 'Udgangsaksel', label: 'ot_pto' },
    { navn: 'Topstykke', label: 'ot_top' },
    { navn: 'Indsugningsventil', label: 'ot_vind' },
    { navn: 'Udstødsventil', label: 'ot_vud' },
    { navn: 'Vippearme', label: 'ot_vippe' },
    { navn: 'Stødstænger og ventilløftere', label: 'ot_stoed' },
    { navn: 'Knastaksel med tandhjul', label: 'ot_knast' },
    { navn: 'Tændrør', label: 'ot_taend' },
    { navn: 'Tændspole', label: 'ot_spole' },
    { navn: 'Karburator', label: 'ot_karb' },
    { navn: 'Luftfilter', label: 'ot_filter' },
    { navn: 'Benzintank', label: 'ot_tank' },
    { navn: 'Lyddæmper', label: 'ot_lyd' },
    { navn: 'Rekylstarter', label: 'ot_starter' },
  ],
  labels: [
    { id: 'ot_hus', lag: 'dele', gruppe: 'Krumtapdrev', navn: 'Krumtaphus', def: 'Huset bærer krumtapakslens lejer og rummer olien, som plejlstangen slynger rundt på lejer og cylindervæg.' },
    { id: 'ot_cylinder', lag: 'dele', gruppe: 'Krumtapdrev', navn: 'Cylinder', def: 'Cylinderen af aluminium har en foring af støbejern, som stemplet glider i, og køleribber udenpå. Blæseren på svinghjulet blæser luft hen over ribberne.' },
    { id: 'ot_stempel', lag: 'dele', gruppe: 'Krumtapdrev', navn: 'Stempel', def: 'Stemplet med ringe tætner mod cylinderen. Det suger, trykker sammen, bliver presset ned af forbrændingen og skubber udstødsgassen ud.' },
    { id: 'ot_plejl', lag: 'dele', gruppe: 'Krumtapdrev', navn: 'Plejlstang', def: 'Plejlstangen omsætter stemplets frem- og tilbagegående bevægelse til krumtapakslens drejning.' },
    { id: 'ot_krumtap', lag: 'dele', gruppe: 'Krumtapdrev', navn: 'Krumtapaksel', def: 'Akslen har en krumtap og modvægte, der udligner en del af kræfterne fra stempel og plejlstang.' },
    { id: 'ot_svinghjul', lag: 'dele', gruppe: 'Krumtapdrev', navn: 'Svinghjul', def: 'Svinghjulet holder motoren i gang mellem arbejdstakterne. Det har blæservinger til køleluften og magneter til tændingen.' },
    { id: 'ot_pto', lag: 'dele', gruppe: 'Krumtapdrev', navn: 'Udgangsaksel', def: 'Krumtapakslens ende med kilenot, hvor det, motoren skal trække, sættes på.' },
    { id: 'ot_top', lag: 'dele', gruppe: 'Ventiler og tænding', navn: 'Topstykke', def: 'Topstykket lukker cylinderen foroven og har forbrændingsrummet, kanalerne til ind- og udstødning, ventilerne og tændrøret.' },
    { id: 'ot_vind', lag: 'dele', gruppe: 'Ventiler og tænding', navn: 'Indsugningsventil', def: 'Ventilen åbner, mens stemplet går ned i indsugningstakten, så blandingen af benzin og luft kan strømme ind.' },
    { id: 'ot_vud', lag: 'dele', gruppe: 'Ventiler og tænding', navn: 'Udstødsventil', def: 'Ventilen åbner lidt før bunden af arbejdstakten og står åben, mens stemplet skubber udstødsgassen ud.' },
    { id: 'ot_vippe', lag: 'dele', gruppe: 'Ventiler og tænding', navn: 'Vippearm', def: 'Vippearmen vender bevægelsen: når stødstangen skubber op i den ene ende, trykker den anden ende ventilen ned mod fjederen.' },
    { id: 'ot_stoed', lag: 'dele', gruppe: 'Ventiler og tænding', navn: 'Stødstang', def: 'En ventilløfter følger knasten, og stødstangen fører bevægelsen op til vippearmen i topstykket.' },
    { id: 'ot_knast', lag: 'dele', gruppe: 'Ventiler og tænding', navn: 'Knastaksel', def: 'Knastakslen drives af krumtapakslen via tandhjul og drejer halvt så hurtigt, så hver ventil åbner én gang pr. arbejdscyklus.' },
    { id: 'ot_taend', lag: 'dele', gruppe: 'Ventiler og tænding', navn: 'Tændrør', def: 'Tændrøret giver en gnist lige før stemplet når toppen i kompressionstakten.' },
    { id: 'ot_spole', lag: 'dele', gruppe: 'Ventiler og tænding', navn: 'Tændspole', def: 'Magneterne i svinghjulet laver en spænding i spolen, når de passerer. Transistoren afbryder strømmen i spolens primærvikling, og så giver spolen den høje spænding til tændrøret.' },
    { id: 'ot_karb', lag: 'dele', gruppe: 'Brændstof og luft', navn: 'Karburator', def: 'Luften suges gennem en indsnævring, hvor undertrykket trækker benzin med. Et spjæld styrer, hvor meget blanding motoren får, og dermed effekten.' },
    { id: 'ot_filter', lag: 'dele', gruppe: 'Brændstof og luft', navn: 'Luftfilter', def: 'Filteret renser luften, før den når karburatoren, så støv ikke slider cylinder og stempel.' },
    { id: 'ot_tank', lag: 'dele', gruppe: 'Brændstof og luft', navn: 'Benzintank', def: 'Tanken sidder over motoren, så benzinen løber ned til karburatoren af sig selv.' },
    { id: 'ot_lyd', lag: 'dele', gruppe: 'Brændstof og luft', navn: 'Lyddæmper', def: 'Udstødsgassen fra topstykket går gennem lyddæmperen, der tager trykstødene og dermed støjen.' },
    { id: 'ot_starter', lag: 'dele', gruppe: 'Brændstof og luft', navn: 'Rekylstarter', def: 'Når man trækker i snoren, drejer starteren svinghjulet rundt, til motoren tænder; en fjeder trækker snoren ind igen.' },
    { id: 'ot_takt', lag: 'tryk', navn: 'Firetaktsprocessen', def: 'Indsugning, kompression, arbejde og udstødning tager tilsammen to omgange af krumtapakslen. Farven i cylinderen viser, hvilken takt motoren er i.' },
    { id: 'ot_blanding', lag: 'tryk', navn: 'Benzin og luft', def: 'Blandingen strømmer gennem karburatoren og indsugningskanalen ind i cylinderen, mens indsugningsventilen er åben.' },
    { id: 'ot_udstoed', lag: 'tryk', navn: 'Udstødsgas', def: 'Den brændte gas skubbes ud gennem udstødsventilen og kanalen til lyddæmperen.' },
    { id: 'ot_gnist', lag: 'effekt', navn: 'Tændgnist', def: 'Gnisten springer lidt før toppunktet, så trykket fra forbrændingen topper lige efter toppunktet, hvor det giver mest arbejde.' },
    { id: 'ot_eps', lag: 'effekt', navn: 'Kompressionsforhold', symbol: 'ε', def: 'Cylinderens rumfang med stemplet i bund delt med rumfanget i top. Et højere forhold giver en bedre virkningsgrad, men kræver benzin, der ikke selvantænder.' },
    { id: 'ot_P', lag: 'effekt', navn: 'Akseleffekt', symbol: 'P', enhed: 'kW', def: 'Effekten på udgangsakslen er drejningsmomentet gange vinkelhastigheden.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 45; // 1 enhed = 45 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(-1, 0, 0), 0)];
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}, klip = true) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.5, metalness: 0.35, side: T.DoubleSide, clippingPlanes: klip ? snit : [], ...ekstra });
    const alu = mat(0xb9bec4, { metalness: 0.45 });
    const støbejern = mat(0x6d7178, { metalness: 0.5 });
    const stål = mat(0x9aa3ad, { metalness: 0.65, roughness: 0.3 });
    const stålHel = mat(0x9aa3ad, { metalness: 0.65, roughness: 0.3 }, false);
    const rød = mat(0xc0282d, { metalness: 0.2 });
    const sort = mat(0x2a2c30, { roughness: 0.75 });
    const hvid = mat(0xeeeeea, { roughness: 0.5, metalness: 0.1 });
    const keramik = mat(0xf3f1ea, { metalness: 0.05 });
    const messing = mat(0xc9a64a, { metalness: 0.6 }, false);
    const gruppe = new T.Group();

    // Cylinderens koordinater: Y langs aksen fra krumtapakslen, Z vinkelret ud mod tankens side
    const cf = new T.Group();
    cf.position.set(0, mm(Y_AKSEL), 0);
    cf.rotation.x = -(Math.PI / 2 - HÆLDNING);
    gruppe.add(cf);
    const u = { y: Math.sin(HÆLDNING), z: -Math.cos(HÆLDNING) };
    const n = { y: Math.cos(HÆLDNING), z: Math.sin(HÆLDNING) };
    const iCyl = (X: number, Y: number, Z: number): [number, number, number] => [X, Y_AKSEL + Y * u.y + Z * n.y, Y * u.z + Z * n.z];
    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    const pc = (X: number, Y: number, Z: number) => p(...iCyl(X, Y, Z));

    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), m);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      far.add(me);
      return me;
    };
    // Drejet om en akse langs Y (i far) gennem (X, Z): profil [r, Y]
    const omY = (profil: [number, number][], m: THREE.Material, far: THREE.Object3D, X = 0, Z = 0, seg = 40) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.position.set(mm(X), 0, mm(Z));
      g.add(drej(T, mmP(profil), m, { segmenter: seg }));
      far.add(g);
      return g;
    };
    // Drejet om en akse langs x (i far) gennem (y, z): profil [r, x]
    const omX = (profil: [number, number][], m: THREE.Material, far: THREE.Object3D, y = 0, z = 0, seg = 40) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.position.set(0, mm(y), mm(z));
      g.add(drej(T, mmP(profil), m, { segmenter: seg }));
      far.add(g);
      return g;
    };
    const form = (pkt: [number, number][], huller: THREE.Path[] = []) => {
      const v = pkt.map(([a, b]) => new T.Vector2(mm(a), mm(b)));
      if (T.ShapeUtils.isClockWise(v)) v.reverse();
      const s = new T.Shape(v);
      s.holes.push(...huller);
      return s;
    };
    const cirkel = (a: number, b: number, r: number) => new T.Path().absarc(mm(a), mm(b), mm(r), 0, Math.PI * 2, true);
    const bue = (ca: number, cb: number, r: number, t0: number, t1: number, trin = 12): [number, number][] =>
      Array.from({ length: trin + 1 }, (_, i) => {
        const t = t0 + ((t1 - t0) * i) / trin;
        return [ca + r * Math.cos(t), cb + r * Math.sin(t)] as [number, number];
      });
    const træk = (s: THREE.Shape | THREE.Shape[], dybde: number, m: THREE.Material, far: THREE.Object3D) => {
      const me = new T.Mesh(new T.ExtrudeGeometry(s, { depth: mm(dybde), bevelEnabled: false, curveSegments: 32 }), m);
      far.add(me);
      return me;
    };
    // Plade langs x i (far): formens (a, b) = (z, y)
    const pladeX = (s: THREE.Shape | THREE.Shape[], x0: number, x1: number, m: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = træk(s, x1 - x0, m, far);
      me.rotation.y = -Math.PI / 2;
      me.position.x = mm(x1);
      return me;
    };
    // Plade langs Y i cylinderens koordinater: formen gives som (X, Z)
    const pladeY = (pkt: [number, number][], huller: [number, number, number][], y0: number, y1: number, m: THREE.Material) => {
      const s = form(pkt.map(([X, Z]) => [X, -Z] as [number, number]), huller.map(([X, Z, r]) => cirkel(X, -Z, r)));
      const me = træk(s, y1 - y0, m, cf);
      me.rotation.x = -Math.PI / 2;
      me.position.y = mm(y0);
      return me;
    };

    // Krumtaphuset: en skal med åbning for cylinderen, endevægge med lejer og en fod
    const tilV = (Y: number, N: number): [number, number] => [Y * u.z + N * n.z, Y * u.y + N * n.y]; // (z, y) om akslen
    const A = tilV(45, -45);
    const Ai = tilV(45, -34);
    const B = tilV(45, 45);
    const Bi = tilV(45, 34);
    const yd: [number, number][] = [B, [40, 82], [78, 50], [85, -20], [78, -96], [-50, -96], [-80, -60], [-82, -30], A];
    const ind: [number, number][] = [[-76, -21.4], [-74, -57], [-47.5, -90], [72, -90], [79, -20], [72.5, 46], [38, 75.5]];
    const flyt = (pkt: [number, number][]) => pkt.map(([z, y]) => [z, y + Y_AKSEL] as [number, number]);
    const skal = form(flyt([...yd, Ai, ...ind, Bi]));
    pladeX(skal, -55, 55, alu);
    const endevæg = form(flyt(yd), [cirkel(0, Y_AKSEL, 13)]);
    pladeX(endevæg, -63, -55, alu);
    pladeX(endevæg, 55, 63, alu);
    kasse(-45, 45, 0, 12, -100, 70, alu); // foden
    for (const [x, z] of [[-35, -88], [35, -88], [-35, 58], [35, 58]]) {
      const hul = new T.Mesh(new T.CylinderGeometry(mm(4.5), mm(4.5), mm(12.4), 16), sort);
      hul.position.set(mm(x), mm(6), mm(z));
      gruppe.add(hul);
    }

    // Cylinderen: foring af støbejern i en aluminiumscylinder med køleribber
    omY([[BORING / 2, 45], [37, 45], [37, Y_DÆK], [BORING / 2, Y_DÆK]], støbejern, cf, 0, 0, 48);
    const ribber: [number, number][] = [[37, 45], [46, 45]];
    for (let y = 52; y <= 118; y += 7) ribber.push([46, y], [50, y], [50, y + 2.5], [46, y + 2.5]);
    ribber.push([46, Y_DÆK], [37, Y_DÆK]);
    omY(ribber, alu, cf, 0, 0, 48);

    // Topstykket af plader: dæk med forbrændingsrum og tændrørshul, ventilåbninger, kanaler mod starter og
    // udgangsaksel, ventilstyr, vippearmshus med låg og stødstangsrør
    const hx = 40;
    const hz = 46;
    const rT = 28; // forbrændingsrummets radius
    const zc = Math.sqrt(rT ** 2 - 6 ** 2);
    pladeY([[-hx, -hz], [hx, -hz], [hx, hz], [6, hz], [6, zc], ...bue(0, 0, rT, Math.atan2(zc, 6), Math.atan2(zc, -6) - 2 * Math.PI, 24).slice(1, -1), [-6, zc], [-6, hz], [-hx, hz]], [], Y_DÆK, Y_TAG, alu);
    pladeY([[-hx, -hz], [hx, -hz], [hx, hz], [6, hz], [6, 22], [-6, 22], [-6, hz], [-hx, hz]], [[-X_VENTIL, 0, 11], [X_VENTIL, 0, 11]], Y_TAG, 143, alu);
    pladeY([[-hx, -hz], [hx, -hz], [hx, -11], [X_VENTIL, -11], ...bue(X_VENTIL, 0, 11, -Math.PI / 2, -Math.PI * 1.5, 12).slice(1, -1), [X_VENTIL, 11], [hx, 11], [hx, hz], [-hx, hz], [-hx, 11], [-X_VENTIL, 11], ...bue(-X_VENTIL, 0, 11, Math.PI / 2, -Math.PI / 2, 12).slice(1, -1), [-X_VENTIL, -11], [-hx, -11]], [], 143, 160, alu);
    pladeY([[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]], [[-X_VENTIL, 0, 3.2], [X_VENTIL, 0, 3.2]], 160, 176, alu);
    pladeY([[-hx, -68], [hx, -68], [hx, -hz], [-hx, -hz]], [[-X_VENTIL, Z_STØD, 4.5], [X_VENTIL, Z_STØD, 4.5]], 172, 176, alu);
    kasse(-hx, -hx + 4, 176, 208, -68, hz, alu, cf);
    kasse(hx - 4, hx, 176, 208, -68, hz, alu, cf);
    kasse(-hx + 4, hx - 4, 176, 208, -68, -64, alu, cf);
    kasse(-hx + 4, hx - 4, 176, 208, hz - 4, hz, alu, cf);
    kasse(-hx, hx, 208, 212, -68, hz, sort, cf); // vippearmsdækslet
    for (const [x0, x1, z0, z1] of [[-25, -22, -65, -51], [22, 25, -65, -51], [-22, 22, -65, -62], [-22, 22, -54, -51]]) kasse(x0, x1, 50, 172, z0, z1, alu, cf); // stødstangsrøret

    // Tændrøret i siden af forbrændingsrummet
    const tænd = new T.Group();
    tænd.position.set(0, mm(132), 0);
    cf.add(tænd);
    tænd.add(drej(T, mmP([[0, 20], [1, 20], [1, 24], [6, 24], [6, 46], [10, 46], [10, 52], [6, 52], [6, 64], [3.5, 64], [3.5, 70], [0, 70]]), keramik, { segmenter: 24 }));
    const tændGevind = drej(T, mmP([[1.5, 24], [6.05, 24], [6.05, 46], [1.5, 46]]), stål, { segmenter: 24 });
    tænd.add(tændGevind);

    // Stemplet med bolt og ringe
    const stempel = new T.Group();
    cf.add(stempel);
    omY([[30, -16], [33.8, -16], [33.8, H_KOMPR], [0, H_KOMPR], [0, H_KOMPR - 6], [30, H_KOMPR - 6]], alu, stempel, 0, 0, 48); // kort skørt, så det går fri af modvægtene
    for (const y of [16, 12.5, 9]) omY([[33.8, y - 1.5], [34, y - 1.5], [34, y], [33.8, y]], sort, stempel, 0, 0, 48);
    omX([[0, -29], [9, -29], [9, 29], [0, 29]], stål, stempel);

    // Plejlstangen
    const plejl = new T.Group();
    cf.add(plejl);
    omX([[13.5, -9], [20, -9], [20, 9], [13.5, 9]], alu, plejl);
    kasse(-6, 6, 17, L_PLEJL - 11, -6, 6, alu, plejl);
    omX([[9.2, -8], [14, -8], [14, 8], [9.2, 8]], alu, plejl, L_PLEJL, 0);

    // Krumtapakslen med krumtap, modvægte, tandhjul, lejetappe, udgangsaksel og svinghjul med blæser
    const krumtap = new T.Group();
    krumtap.position.set(0, mm(Y_AKSEL), 0);
    gruppe.add(krumtap);
    const vægtForm = form([...bue(0, 0, 42, (200 * Math.PI) / 180, (340 * Math.PI) / 180, 14), ...bue(0, R_KRUMTAP, 18, 0, Math.PI, 12)].map(([a, b]) => [a, b] as [number, number]));
    for (const x0 of [-20, 10]) pladeX(vægtForm, x0, x0 + 10, stål, krumtap);
    omX([[0, -10], [13, -10], [13, 10], [0, 10]], stål, krumtap, R_KRUMTAP, 0);
    omX([[0, -95], [12.5, -95], [12.5, -20], [0, -20]], stål, krumtap);
    omX([[0, 20], [12.5, 20], [12.5, 63], [9.5, 63], [9.5, X_PTO], [0, X_PTO]], stålHel, krumtap);
    kasse(X_PTO - 50, X_PTO - 2, 7.5, 10.5, -2.4, 2.4, stålHel, krumtap); // kilen
    omX([[12.5, 24], [20, 24], [20, 32], [12.5, 32]], messing, krumtap); // krumtapakslens tandhjul
    omX([[12.5, -95], [80, -95], [80, -88], [12.5, -88]], alu, krumtap, 0, 0, 60); // svinghjulet
    for (let i = 0; i < 12; i++) {
      const vinge = new T.Mesh(new T.BoxGeometry(mm(14), mm(30), mm(2.5)), alu);
      const a = (i * Math.PI) / 6;
      vinge.position.set(mm(-81), mm(62 * Math.cos(a)), mm(62 * Math.sin(a)));
      vinge.rotation.x = a;
      krumtap.add(vinge);
    }
    for (const a of [0.3, Math.PI + 0.3]) kasse(-95, -88, 80, 86, -12, 12, sort, krumtap).position.applyAxisAngle(new T.Vector3(1, 0, 0), a); // magneterne

    // Knastakslen med to knaste og tandhjulet; ventilløftere, stødstænger, vippearme og ventiler med fjedre
    const knast = new T.Group();
    knast.position.set(0, mm(Y_KNAST), mm(Z_STØD));
    cf.add(knast);
    omX([[0, -30], [6, -30], [6, 32], [0, 32]], stålHel, knast);
    omX([[6, 24], [40, 24], [40, 32], [6, 32]], messing, knast); // knastakslens tandhjul
    const knastForm = (næse: number) => {
      const pkt: [number, number][] = [];
      for (let i = 0; i < 72; i++) {
        const t = (i * Math.PI) / 36;
        const d = Math.atan2(Math.sin(t - næse), Math.cos(t - næse));
        const r = 13 + 5 * Math.max(0, Math.cos(Math.min(Math.abs(d) * 1.6, Math.PI / 2))) ** 2;
        pkt.push([-r * Math.sin(t), r * Math.cos(t)]);
      }
      return form(pkt);
    };
    const NÆSE_IND = (50 * Math.PI) / 180;
    const NÆSE_UD = (308.75 * Math.PI) / 180;
    for (const [X, næse] of [[-X_VENTIL, NÆSE_IND], [X_VENTIL, NÆSE_UD]] as const) {
      const me = træk(knastForm(næse), 8, stålHel, knast);
      me.rotation.y = Math.PI / 2;
      me.position.x = mm(X - 4);
    }
    const ventilTræk = (X: number, rHoved: number, m: THREE.Material, fjMat: THREE.Material) => {
      const løfter = new T.Group();
      cf.add(løfter);
      omY([[0, 0], [6, 0], [6, 22], [0, 22]], m, løfter, X, Z_STØD);
      omY([[0, 22], [2.8, 22], [2.8, Y_VIPPE - 3 - Y_KNAST - 13], [0, Y_VIPPE - 3 - Y_KNAST - 13]], m, løfter, X, Z_STØD, 16);
      const vippe = new T.Group();
      vippe.position.set(mm(X), mm(Y_VIPPE), mm((Z_STØD + 0) / 2));
      cf.add(vippe);
      kasse(-4, 4, -2, 3, Z_STØD / 2 - 4, -Z_STØD / 2 + 4, m, vippe);
      omX([[0, -6], [4, -6], [4, 6], [0, 6]], m, vippe);
      omY([[0, 176], [3, 176], [3, Y_VIPPE - 4], [0, Y_VIPPE - 4]], m, cf, X, Z_STØD / 2, 16); // vippearmens bolt
      const ventil = new T.Group();
      cf.add(ventil);
      omY([[0, Y_TAG - 2.5], [rHoved, Y_TAG - 2.5], [rHoved, Y_TAG - 1], [2.75, Y_TAG + 6], [2.75, Y_VIPPE - 3], [0, Y_VIPPE - 3]], m, ventil, X, 0, 32);
      omY([[2.75, 190], [10, 190], [10, 192], [2.75, 192]], m, ventil, X, 0, 24);
      const fj = new T.Group();
      fj.position.set(mm(X), mm(176), 0);
      fj.rotation.x = -Math.PI / 2;
      fj.add(fjeder(T, mm(8), mm(1.2), 0, mm(14), 5, fjMat));
      cf.add(fj);
      return { løfter, vippe, ventil, fj };
    };
    const vInd = ventilTræk(-X_VENTIL, 12.5, stål, mat(0x8c96a3, { metalness: 0.7 }));
    const vUd = ventilTræk(X_VENTIL, 12, stålHel, mat(0x8c96a3, { metalness: 0.7 }, false));

    // Karburator og luftfilter mod starteren, lyddæmper mod udgangsakslen, tank, tændspole og starter
    const [, yInd, zInd] = iCyl(-hx, 151.5, 0);
    omX([[0, -95], [14, -95], [14, -hx], [0, -hx]], sort, gruppe, yInd, zInd); // karburatoren
    kasse(-75, -62, yInd - 30, yInd - 12, zInd - 9, zInd + 9, sort); // svømmerhuset
    kasse(-160, -55, 200, 335, -240, -100, sort); // luftfilteret
    kasse(-15, 93, 245, 327, -239, -101, mat(0x5c6066, { metalness: 0.6 })); // lyddæmperen
    const [, yUd, zUd] = iCyl(hx, 151.5, 0);
    omX([[0, hx], [12, hx], [12, 60], [0, 60]], støbejern, gruppe, yUd, zUd);
    const tankForm = form([[123, 205], [123, 300], [100, 323], [-62, 323], [-85, 300], [-85, 205]]);
    pladeX(tankForm, -120, 80, rød);
    omY([[0, 323], [22, 323], [22, 340], [0, 340]], sort, gruppe, -20, 0);
    kasse(-98, -74, 155, 185, -95, -55, sort); // tændspolen
    omX([[0, X_START * -1], [92, -X_START], [92, -98], [0, -98]], rød, gruppe, Y_AKSEL, 0, 60); // starterens dæksel
    kasse(-140, -115, Y_AKSEL + 70, Y_AKSEL + 88, 80, 110, sort); // starterhåndtaget

    // Gassen i cylinderen (laget "tryk") og strømmene ind og ud
    const gasMat = new T.MeshStandardMaterial({ color: 0x7ccfb6, transparent: true, opacity: 0.55, depthWrite: false, side: T.DoubleSide, clippingPlanes: snit });
    const gas = new T.Mesh(new T.CylinderGeometry(mm(33), mm(33), 1, 40), gasMat);
    cf.add(gas);
    const kammer = new T.Mesh(new T.CylinderGeometry(mm(rT - 0.5), mm(rT - 0.5), mm(Y_TAG - Y_DÆK), 40), gasMat);
    kammer.position.y = mm((Y_TAG + Y_DÆK) / 2);
    cf.add(kammer);
    const P = (pkt: [number, number, number][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const indStrøm = strømbånd(T, [P([[-130, 300, -170], [-110, 220, -160], [-95, yInd, zInd], [-hx, yInd, zInd], iCyl(-25, 151.5, -3), iCyl(-X_VENTIL - 2, 140, -3), iCyl(-X_VENTIL - 8, Y_TAG - 4, -3), iCyl(-12, 105, -3)])], {
      start: 0x9fd8ff, slut: 0x7ccfb6, radius: mm(3), fart: 0.6, antal: 6, opacitet: 0.9,
    });
    const udStrøm = strømbånd(T, [P([iCyl(12, 105, -3), iCyl(X_VENTIL + 8, Y_TAG - 4, -3), iCyl(X_VENTIL + 2, 140, -3), iCyl(25, 151.5, -3), [hx, yUd, zUd], [60, yUd + 20, zUd - 10], [52, 260, -170], [52, 278, -250]])], {
      start: 0xb56a3a, slut: 0x8d8f94, radius: mm(3), fart: 0.6, antal: 6, opacitet: 0.9,
    });
    const indLag = new T.Group();
    indLag.add(indStrøm.gruppe);
    const udLag = new T.Group();
    udLag.add(udStrøm.gruppe);
    gruppe.add(indLag, udLag);
    // Gnisten (laget "effekt")
    const gnist = new T.Mesh(new T.SphereGeometry(mm(4), 16, 12), new T.MeshBasicMaterial({ color: 0xfff27a }));
    gnist.position.set(0, mm(132), mm(19));
    const gnistLag = new T.Group();
    gnistLag.add(gnist);
    cf.add(gnistLag);

    // Takterne: krumtapvinklen φ og arbejdscyklussen ψ over to omgange (nul i toppunktet før indsugning)
    const GRAD = Math.PI / 180;
    const vindue = (ψ: number, a: number, b: number) => {
      const t = ((((ψ - a) % 720) + 720) % 720) / (b - a);
      return t <= 1 ? Math.sin(Math.PI * t) ** 2 : 0;
    };
    const farve = new T.Color();
    const ankerStempel = p(0, 0, 0);
    const ankerPlejl = p(0, 0, 0);
    const ankerVInd = p(0, 0, 0);
    const ankerVUd = p(0, 0, 0);
    const ankerVippe = p(0, 0, 0);
    const ankerStød = p(0, 0, 0);
    const ankerGas = p(0, 0, 0);
    const stil = (t: number) => {
      const φ = t * 2.2;
      const ψ = (φ / GRAD) % 720;
      krumtap.rotation.x = -(Math.PI / 2 - HÆLDNING) + φ;
      const Yp = R_KRUMTAP * Math.cos(φ);
      const Zp = R_KRUMTAP * Math.sin(φ);
      const Yb = Yp + Math.sqrt(L_PLEJL ** 2 - Zp ** 2);
      plejl.position.set(0, mm(Yp), mm(Zp));
      plejl.rotation.x = -Math.asin(Zp / L_PLEJL);
      stempel.position.y = mm(Yb);
      const top = Yb + H_KOMPR;
      gas.scale.y = mm(Y_DÆK - top);
      gas.position.y = mm((Y_DÆK + top) / 2);
      knast.rotation.x = -φ / 2;
      const løftInd = LØFT * vindue(ψ, -15, 215);
      const løftUd = LØFT * vindue(ψ, 500, 735);
      for (const [v, løft] of [[vInd, løftInd], [vUd, løftUd]] as const) {
        v.løfter.position.y = mm(Y_KNAST + 13 + løft);
        v.vippe.rotation.x = Math.asin(løft / -Z_STØD * 2);
        v.ventil.position.y = mm(-løft);
        v.fj.scale.z = (14 - løft) / 14;
      }
      // Gassens farve efter takten: frisk blanding, sammentrykt, brændende, udstødsgas
      if (ψ < 180) farve.setHex(0x7ccfb6);
      else if (ψ < 345) farve.setHex(0xd9d36a);
      else if (ψ < 540) farve.setHex(0xff8a3a).lerp(new T.Color(0xb5503a), Math.max(0, (ψ - 345) / 195));
      else farve.setHex(0x8d8f94);
      gasMat.color.copy(farve);
      indLag.visible = løftInd > 0.3;
      udLag.visible = løftUd > 0.3;
      gnist.visible = ψ > 345 && ψ < 368;
      ankerStempel.copy(pc(0, Yb + 6, 33.8));
      ankerPlejl.copy(pc(0, Yp + (Yb - Yp) / 2, Zp / 2 + 6));
      ankerVInd.copy(pc(-X_VENTIL, Y_TAG - 2 - løftInd, 12));
      ankerVUd.copy(pc(X_VENTIL, Y_TAG - 2 - løftUd, 12));
      ankerVippe.copy(pc(-X_VENTIL, Y_VIPPE + 3, -10));
      ankerStød.copy(pc(-X_VENTIL, 110 + løftInd, Z_STØD + 3));
      ankerGas.copy(pc(0, (Y_DÆK + top) / 2, 20));
    };
    stil(0);
    return {
      gruppe,
      ankre: {
        ot_hus: p(0, 30, 77),
        ot_cylinder: pc(0, 100, 50),
        ot_stempel: ankerStempel,
        ot_plejl: ankerPlejl,
        ot_krumtap: p(-20, Y_AKSEL - 45, 0),
        ot_svinghjul: p(-91, Y_AKSEL + 80, 0),
        ot_pto: p(X_PTO, Y_AKSEL + 9.5, 0),
        ot_top: pc(0, 170, 46),
        ot_vind: ankerVInd,
        ot_vud: ankerVUd,
        ot_vippe: ankerVippe,
        ot_stoed: ankerStød,
        ot_knast: pc(0, Y_KNAST, Z_STØD - 6),
        ot_taend: pc(0, 132 + 6, 60),
        ot_spole: p(-74, 185, -75),
        ot_karb: p(-70, yInd + 14, zInd),
        ot_filter: p(-55, 300, -170),
        ot_tank: p(0, 323, 60),
        ot_lyd: p(-15, 300, -170),
        ot_starter: p(-140, Y_AKSEL + 92, 0),
        ot_takt: ankerGas,
        ot_blanding: p(-hx - 20, yInd + 14, zInd),
        ot_udstoed: p(52, 278, -250),
        ot_gnist: pc(0, 132, 19),
        ot_eps: pc(0, Y_DÆK + 3, -20),
        ot_P: p(X_PTO, Y_AKSEL, 0),
      },
      lagObjekter: { tryk: [gas, kammer, indLag, udLag], effekt: [gnistLag] },
      kamera: { position: [10.4, 6.8, -6.4], mål: [-0.8, 3.6, -1.4] },
      opdater(t) {
        stil(t);
        indStrøm.opdater(t);
        udStrøm.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

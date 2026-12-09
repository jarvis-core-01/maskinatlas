// Vakuumpumpe med væskering (et trin) Sterling SIHI LPH 10054, tegnet efter Sterling SIHI's produktblad
// (133.71145.53.01 E, 05/2015): målskitsen (samlet længde, akselende, aksens højde, højde til sugeflangen og
// trykflangen, sugerørets og trykrørets plads, fodens bredde og hulafstand, flangerne DN300 PN10 og tilslutningerne)
// og snittegningen med delelisten (hus, styreskiver, skovlhjul, mellemstykke, aksel, akselbøsning, pakdåse).
// Skovlhjulets, mellemstykkets og styreskivernes mål og hjulets excentricitet er målt på snittegningen med akslens
// diameter som skala; endehusenes indre, lejehusene, rørenes forløb og slidsernes form er antaget.
// x går langs akslen med skovlhjulets midte ved x = 0 og akselenden mod +x; y er op fra foden; z på tværs med
// sugerøret mod −z og trykrøret mod +z. Snittet fjerner den forreste højre kvart (x > 0 og z > 0), så man ser
// skovlhjulet og væskeringen på tværs og pumpen på langs.
import type * as THREE from 'three';
import { drej, materialer, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra målskitsen. Mål i mm.
const Y_A = 670; // aksens højde over foden
const X_ENDE = 1098; // akselenden fra pumpens midte
const X_VENSTRE = 2071 - X_ENDE; // til lejedækslet i den anden ende
const L_AKSELENDE = 210;
const R_AKSELENDE = 60; // aksel Ø120 m6
const KILE_OP = 126.9 - 120; // kilen over akslen
const Y_N1 = 1743; // sugeflangens top
const Y_N2 = 1543; // trykflangens akse
const Z_N2 = 625; // trykflangens anlægsflade fra aksen
const FOD = { z: 1000, huller: 810, t: 45, b: 190, hul: 35 };
const FLANGE = { D: 445, k: 400, n: 12, d2: 22, t: 24 };
const R_RØR = 323.9 / 2; // DN300
// Målt på snittegningen (aksel Ø120 som skala)
const R_HJUL = 358;
const B_HJUL = 740;
const NAV = { ende: 146, midt: 196, boring: 72.5 };
const R_HUS = 428; // mellemstykkets boring
const T_HUS = 20;
const EKS = 56; // mellemstykkets midte under akslen
const SKOVLE = 16;
// Antaget
const X_SKIVE = B_HJUL / 2; // styreskivernes inderside
const T_SKIVE = 15;
const X_HUS1 = X_SKIVE + T_SKIVE + 200; // endehusets yderste del ved lejehuset
const R_VÆSKE = 300; // væskeringens inderside fra mellemstykkets midte
const Z_RØR = 860 / 2; // sugerøret og trykrøret står så langt fra hinanden på målskitsen

export const vakuumpumpe: Komponent = {
  id: 'vakuumpumpe',
  titel: 'Vakuumpumpe med væskering',
  beskrivelse: 'Vakuumpumpe med væskering, skåret op. Skovlhjulet sidder excentrisk i huset og slynger driftsvæsken ud i en ring langs væggen. Hvor ringen trækker sig væk fra navet, bliver cellerne mellem skovlene større og suger gas ind gennem styreskivens sugeslids; hvor ringen går ind mod navet, bliver cellerne mindre og presser gassen ud gennem trykslidsen.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'Liquid ring vacuum pumps, single-stage, LPH 10054',
    udgiver: 'Sterling SIHI (bladet hos forhandleren Armatec)',
    udgave: '133.71145.53.01 E, 05/2015',
    url: 'https://armatec.com/globalassets/armatec-en/webbase/product-documents/lph-10054/lph-10054-leaflet-lph-10054-315356.pdf',
    model: 'LPH 10054, et trin',
    maal: [
      'Samlet længde, akselende med kile, aksens højde, højden til sugeflangen og trykflangen og trykflangens udstik (målskitsen)',
      'Fodens bredde, tykkelse og hulafstand og flangernes mål (målskitsen og flangetabellen)',
      'Delene: hus, styreskiver, skovlhjul, mellemstykke, aksel, akselbøsning og pakdåse (snittegningen og materialetabellen)',
      'Skovlhjulets diameter, bredde og nav, mellemstykkets boring og hjulets excentricitet (målt på snittegningen)',
      'Arbejdsområdet for sugetryk og sugevolumenstrøm og virkemåden (bladets forside og databladet)',
    ],
    antaget: [
      'Endehusenes indre med sugekammer og trykkammer, lejehusene og lejerne er forenklet; sugerørets og trykrørets forløb er tegnet efter målskitsen med antagne bøjninger',
      'Rørenes ben er sat ned på de forenklede endehuse lidt inden for målskitsens benafstand; flangernes tykkelse er antaget',
      'Styreskivernes slidser, antallet af skovle og væskeringens tykkelse er antaget',
      'Tilslutningerne for driftsvæske, aftapning og manometer er ikke tegnet; driftsvæsken er vist som en strøm ind i bunden af endehusene',
    ],
    stykliste: 'Snittegningen og materialetabellen i bladet; lejer, rør og fødder er taget fra snittegningen og målskitsen',
  },
  dele: [
    { navn: 'Skovlhjul', label: 'vp_hjul' },
    { navn: 'Mellemstykke', label: 'vp_hus' },
    { navn: 'Styreskiver', label: 'vp_skive' },
    { navn: 'Endehuse med sugekammer og trykkammer', label: 'vp_endehus' },
    { navn: 'Aksel med kile', label: 'vp_aksel' },
    { navn: 'Akselbøsninger og pakdåser', label: 'vp_pakning' },
    { navn: 'Lejer i lejehuse', label: 'vp_leje' },
    { navn: 'Sugerør med sugeflange', label: 'vp_sugeroer' },
    { navn: 'Trykrør med trykflange', label: 'vp_trykroer' },
    { navn: 'Fødder', label: 'vp_fod' },
  ],
  labels: [
    { id: 'vp_hjul', lag: 'dele', gruppe: 'Pumpe', navn: 'Skovlhjul', def: 'Hjulet med lige skovle sidder excentrisk i huset. Det rører ikke huset, så der er ingen metal mod metal i arbejdsrummet og ingen smøring.' },
    { id: 'vp_hus', lag: 'dele', gruppe: 'Pumpe', navn: 'Mellemstykke', def: 'Det runde hus om skovlhjulet. Hjulet sidder højt i det, så afstanden mellem nav og væg skifter rundt om hjulet.' },
    { id: 'vp_ring', lag: 'tryk', navn: 'Væskering', def: 'Driftsvæsken slynges ud i en ring, der følger husets væg. Ringen tætner cellerne og tager varmen fra kompressionen, så den sker næsten ved samme temperatur.' },
    { id: 'vp_skive', lag: 'dele', gruppe: 'Pumpe', navn: 'Styreskive', def: 'Skiverne på hver side af hjulet har en sugeslids, hvor cellerne vokser, og en trykslids, hvor de skrumper. De styrer, hvornår hver celle suger og trykker.' },
    { id: 'vp_endehus', lag: 'dele', gruppe: 'Pumpe', navn: 'Endehus', def: 'Endehusene har et sugekammer og et trykkammer, der fører gassen fra sugerøret til sugeslidsen og fra trykslidsen til trykrøret. Gassen kommer ind fra begge sider af hjulet.' },
    { id: 'vp_aksel', lag: 'dele', gruppe: 'Pumpe', navn: 'Aksel', def: 'Akslen går gennem hele pumpen og har en fri ende med kile, så den kan kobles til en motor.' },
    { id: 'vp_pakning', lag: 'dele', gruppe: 'Pumpe', navn: 'Pakdåse', def: 'Pakningen tætner om akselbøsningen, hvor akslen går ud gennem endehuset.' },
    { id: 'vp_leje', lag: 'dele', gruppe: 'Pumpe', navn: 'Lejer', def: 'Akslen bæres af et leje i hver ende uden for endehusene, så lejerne ikke står i væsken.' },
    { id: 'vp_sugeroer', lag: 'dele', gruppe: 'Rør og fod', navn: 'Sugerør', def: 'Røret fører gassen fra sugeflangen ned til begge endehuse.' },
    { id: 'vp_trykroer', lag: 'dele', gruppe: 'Rør og fod', navn: 'Trykrør', def: 'Røret samler gassen og den medrevne driftsvæske fra begge endehuse og fører den til trykflangen. Efter pumpen kan væsken skilles fra gassen i en væskeudskiller.' },
    { id: 'vp_fod', lag: 'dele', gruppe: 'Rør og fod', navn: 'Fod', def: 'Pumpen står på fødder under endehusene og boltes fast i fundamentet.' },
    { id: 'vp_gas_ind', lag: 'tryk', navn: 'Sugende gas', def: 'Gassen suges ind gennem sugeflangen og deles til begge sider af hjulet.' },
    { id: 'vp_gas_ud', lag: 'tryk', navn: 'Komprimeret gas', def: 'Gassen trykkes ud til trykrøret sammen med lidt driftsvæske.' },
    { id: 'vp_vaeske', lag: 'tryk', navn: 'Driftsvæske', def: 'Frisk driftsvæske løber ind i endehusene og erstatter den væske, der følger med gassen ud.' },
    { id: 'vp_p', lag: 'effekt', navn: 'Sugetryk', symbol: 'p_1', enhed: 'mbar', def: 'Trykket ved sugeflangen. Pumpen arbejder fra lidt over et tiendedel bar op til atmosfærisk tryk.' },
    { id: 'vp_V', lag: 'effekt', navn: 'Sugevolumenstrøm', symbol: 'V̇', enhed: 'm³/h', def: 'Den gasmængde, pumpen suger, målt ved sugetrykket. Den afhænger af omdrejningstallet og sugetrykket.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 300; // 1 enhed = 300 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0), new T.Plane(new T.Vector3(-1, 0, 0), 0)];
    const m = materialer(T, { x: snit, z: snit, kryds: true });
    const std = (farve: number, metal = 0.3, ru = 0.6) => new T.MeshStandardMaterial({ color: farve, metalness: metal, roughness: ru, side: T.DoubleSide, clippingPlanes: snit, clipIntersection: true });
    const hus = m.hus;
    const støbt = std(0x6d8a6a, 0.2, 0.6);
    const rør = std(0x6d8a6a, 0.2, 0.6);
    const sort = std(0x2b2f34, 0.2, 0.6);
    const pakning = m.pakning;
    const væske = new T.MeshStandardMaterial({ color: 0x2f7fe0, transparent: true, opacity: 0.4, depthWrite: false, side: T.DoubleSide, clippingPlanes: snit, clipIntersection: true });
    const gruppe = new T.Group();

    // Drejet om en akse langs x gennem (y, z): profil [r, x]
    const omX = (profil: [number, number][], mat: THREE.Material, far: THREE.Object3D = gruppe, y = Y_A) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.position.set(0, mm(y), 0);
      g.add(drej(T, mmP(profil), mat, { segmenter: 72 }));
      far.add(g);
      return g;
    };
    const spejl = (pkt: [number, number][]) => pkt.map(([r, x]) => [r, -x] as [number, number]);
    const begge = (profil: [number, number][], mat: THREE.Material) => {
      omX(profil, mat);
      omX(spejl(profil), mat);
    };
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), mat);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      far.add(me);
      return me;
    };
    const tube = (pkt: number[][], r: number, mat: THREE.Material) => {
      const kurve = new T.CatmullRomCurve3(pkt.map(([x, y, z]) => new T.Vector3(mm(x), mm(y), mm(z))), false, 'catmullrom', 0.1);
      const me = new T.Mesh(new T.TubeGeometry(kurve, 64, mm(r), 32, false), mat);
      me.userData.åben = true;
      gruppe.add(me);
    };

    // Skovlhjulet: kegleformet nav og lige skovle; drejer om x
    const rotor = new T.Group();
    rotor.position.y = mm(Y_A);
    gruppe.add(rotor);
    const xh = B_HJUL / 2 - 3;
    omX([[NAV.boring, -xh], [NAV.ende, -xh], [NAV.midt, 0], [NAV.ende, xh], [NAV.boring, xh]], m.roterende, rotor, 0);
    const skovlForm = new T.Shape([new T.Vector2(mm(-xh), mm(NAV.ende)), new T.Vector2(0, mm(NAV.midt)), new T.Vector2(mm(xh), mm(NAV.ende)), new T.Vector2(mm(xh), mm(R_HJUL)), new T.Vector2(mm(-xh), mm(R_HJUL))]);
    const skovlGeo = new T.ExtrudeGeometry(skovlForm, { depth: mm(12), bevelEnabled: false });
    skovlGeo.translate(0, 0, -mm(6));
    for (let k = 0; k < SKOVLE; k++) {
      const g = new T.Group();
      g.rotation.x = (2 * Math.PI * k) / SKOVLE;
      g.add(new T.Mesh(skovlGeo, m.roterende));
      rotor.add(g);
    }
    // Mellemstykket og væskeringen, begge om mellemstykkets midte under akslen
    omX([[R_HUS, -X_SKIVE], [R_HUS + T_HUS, -X_SKIVE], [R_HUS + T_HUS, X_SKIVE], [R_HUS, X_SKIVE]], støbt, gruppe, Y_A - EKS);
    const ring = omX([[R_VÆSKE, -X_SKIVE], [R_HUS - 1, -X_SKIVE], [R_HUS - 1, X_SKIVE], [R_VÆSKE, X_SKIVE]], væske, gruppe, Y_A - EKS);
    ring.traverse((o) => (o.userData.åben = true));
    // Styreskiverne med sugeslids (mod −z) og trykslids (mod +z); formens (u, v) = (−z, y)
    const slids = (φ0: number, φ1: number, r0: number, r1: number) => {
      const p = new T.Path();
      const n = 24;
      for (let i = 0; i <= n; i++) {
        const φ = φ0 + ((φ1 - φ0) * i) / n;
        const P = new T.Vector2(mm(r1 * Math.sin(φ)), mm(Y_A + r1 * Math.cos(φ)));
        if (i === 0) p.moveTo(P.x, P.y);
        else p.lineTo(P.x, P.y);
      }
      for (let i = n; i >= 0; i--) {
        const φ = φ0 + ((φ1 - φ0) * i) / n;
        p.lineTo(mm(r0 * Math.sin(φ)), mm(Y_A + r0 * Math.cos(φ)));
      }
      return p;
    };
    for (const s of [-1, 1]) {
      const f = new T.Shape().absarc(0, mm(Y_A - EKS), mm(R_HUS + T_HUS + 22), 0, 2 * Math.PI, false);
      f.holes.push(new T.Path().absarc(0, mm(Y_A), mm(115), 0, 2 * Math.PI, true));
      f.holes.push(slids(0.45, 2.6, 210, 330)); // sugeslidsen, hvor cellerne vokser
      f.holes.push(slids(-2.55, -1.1, 210, 300)); // trykslidsen, hvor cellerne skrumper
      const me = new T.Mesh(new T.ExtrudeGeometry(f, { depth: mm(T_SKIVE), bevelEnabled: false, curveSegments: 48 }), støbt);
      me.rotation.y = Math.PI / 2;
      me.position.x = mm(s > 0 ? X_SKIVE : -X_SKIVE - T_SKIVE);
      gruppe.add(me);
    }
    // Endehusene: kegleformet skal mod lejehuset, nav om pakdåsen og en skillevæg mellem sugekammer og trykkammer
    const x0 = X_SKIVE + T_SKIVE;
    const rU = R_HUS + T_HUS + 22;
    const endehus: [number, number][] = [
      [rU - 15, x0], [rU, x0], [rU, x0 + 45], [262, x0 + 177], [180, X_HUS1], [100, X_HUS1], [100, x0], [115, x0],
      [115, X_HUS1 - 15], [175, X_HUS1 - 15], [252, x0 + 163], [rU - 15, x0 + 38],
    ];
    begge(endehus, hus);
    for (const s of [-1, 1]) {
      for (const op of [-1, 1]) {
        const f = new T.Shape([
          [x0, 115], [x0, rU - 15], [x0 + 38, rU - 15], [x0 + 163, 252], [X_HUS1 - 15, 175], [X_HUS1 - 15, 115],
        ].map(([x, r]) => new T.Vector2(mm(s * x), mm(Y_A + op * r))));
        const me = new T.Mesh(new T.ExtrudeGeometry(f, { depth: mm(10), bevelEnabled: false }), hus);
        me.position.z = -mm(5);
        gruppe.add(me);
      }
    }
    // Akslen med kile, akselbøsninger, pakdåser og lejehuse med lejer
    const x2 = X_HUS1;
    omX([[0, -X_VENSTRE + 40], [R_AKSELENDE, -X_VENSTRE + 40], [R_AKSELENDE, -x2], [NAV.boring, -x2], [NAV.boring, x2], [R_AKSELENDE, x2], [R_AKSELENDE, X_ENDE], [0, X_ENDE]], m.staalSnit, rotor, 0);
    kasse(X_ENDE - L_AKSELENDE + 15, X_ENDE - 15, R_AKSELENDE - 4, R_AKSELENDE + KILE_OP, -16, 16, m.staalSnit, rotor); // kilen
    for (const s of [-1, 1]) {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.add(drej(T, mmP([[NAV.boring, s * x0], [80, s * x0], [80, s * (x2 - 20)], [NAV.boring, s * (x2 - 20)]]), m.staalSnit));
      rotor.add(g);
    }
    begge([[80, x0 + 15], [100, x0 + 15], [100, x2 - 20], [80, x2 - 20]], pakning);
    // Lejehusene med et rum om lejet
    omX([[R_AKSELENDE, x2], [190, x2], [190, x2 + 20], [150, x2 + 40], [150, x2 + 150], [R_AKSELENDE, x2 + 150], [R_AKSELENDE, x2 + 120], [135, x2 + 120], [135, x2 + 20], [R_AKSELENDE, x2 + 20]], hus);
    omX([[R_AKSELENDE, -x2], [190, -x2], [190, -x2 - 20], [150, -x2 - 40], [150, -X_VENSTRE + 40], [R_AKSELENDE, -X_VENSTRE + 40], [R_AKSELENDE, -x2 - 120], [135, -x2 - 120], [135, -x2 - 20], [R_AKSELENDE, -x2 - 20]], hus);
    omX([[0, -X_VENSTRE], [150, -X_VENSTRE], [150, -X_VENSTRE + 40], [0, -X_VENSTRE + 40]], hus); // lejedækslet
    for (const x of [x2 + 70, -x2 - 70]) omX([[R_AKSELENDE, x - 25], [135, x - 25], [135, x + 25], [R_AKSELENDE, x + 25]], sort);

    // Fødderne under endehusene
    for (const s of [-1, 1]) {
      const xm = s * (x0 + 60);
      kasse(xm - FOD.b / 2, xm + FOD.b / 2, 0, FOD.t, -FOD.z / 2, FOD.z / 2, støbt);
      const [a, b] = s > 0 ? [x0 + 10, x0 + 45] : [-(x0 + 45), -(x0 + 10)];
      // Soklen som en sadel, der følger endehusets fulde radius
      const zs = 300;
      const ye = Y_A - Math.sqrt(rU ** 2 - zs ** 2);
      const sadel = new T.Shape();
      sadel.moveTo(mm(-zs), mm(FOD.t));
      sadel.lineTo(mm(zs), mm(FOD.t));
      sadel.lineTo(mm(zs), mm(ye));
      sadel.absarc(0, mm(Y_A), mm(rU), Math.atan2(ye - Y_A, zs), Math.atan2(ye - Y_A, -zs), true);
      sadel.lineTo(mm(-zs), mm(FOD.t));
      const sokkel = new T.Mesh(new T.ExtrudeGeometry(sadel, { depth: mm(b - a), bevelEnabled: false, curveSegments: 32 }), støbt);
      sokkel.rotation.y = Math.PI / 2;
      sokkel.position.x = mm(a);
      gruppe.add(sokkel);
      for (const z of [-FOD.huller / 2, FOD.huller / 2]) {
        const hul = new T.Mesh(new T.CylinderGeometry(mm(FOD.hul / 2), mm(FOD.hul / 2), mm(FOD.t + 1), 16), sort);
        hul.position.set(mm(xm), mm(FOD.t / 2), mm(z));
        gruppe.add(hul);
      }
    }

    // Sugerøret (mod −z) fra sugeflangen ned til begge endehuse og trykrøret (mod +z) fra begge endehuse til trykflangen
    const xBen = x0 + 60;
    const rBen = rU - Math.max(0, xBen - x0 - 45) * (208 / 132); // endehusets radius ved rørbenet
    const yBund = Y_A + Math.sqrt(Math.max(0, rBen ** 2 - Z_RØR ** 2)) - 5;
    const ySug = Y_N1 - FLANGE.t - 300;
    tube([[-xBen, yBund, -Z_RØR], [-xBen, ySug - 200, -Z_RØR], [-xBen + 120, ySug - 20, -Z_RØR], [0, ySug, -Z_RØR], [xBen - 120, ySug - 20, -Z_RØR], [xBen, ySug - 200, -Z_RØR], [xBen, yBund, -Z_RØR]], R_RØR, rør);
    tube([[0, ySug, -Z_RØR], [0, Y_N1 - FLANGE.t, -Z_RØR]], R_RØR, rør);
    const flange = (x: number, y: number, z: number, akse: 'y' | 'z') => {
      const g = new T.Group();
      g.position.set(mm(x), mm(y), mm(z));
      if (akse === 'z') g.rotation.x = Math.PI / 2;
      const f = new T.Shape().absarc(0, 0, mm(FLANGE.D / 2), 0, 2 * Math.PI, false);
      f.holes.push(new T.Path().absarc(0, 0, mm(R_RØR), 0, 2 * Math.PI, true));
      for (let i = 0; i < FLANGE.n; i++) {
        const v = ((i + 0.5) * 2 * Math.PI) / FLANGE.n;
        f.holes.push(new T.Path().absarc(mm((FLANGE.k / 2) * Math.cos(v)), mm((FLANGE.k / 2) * Math.sin(v)), mm(FLANGE.d2 / 2), 0, 2 * Math.PI, true));
      }
      const me = new T.Mesh(new T.ExtrudeGeometry(f, { depth: mm(FLANGE.t), bevelEnabled: false, curveSegments: 32 }), rør);
      me.rotation.x = -Math.PI / 2;
      g.add(me);
      gruppe.add(g);
    };
    flange(0, Y_N1 - FLANGE.t, -Z_RØR, 'y');
    const yTryk = Y_N2;
    tube([[-xBen, yBund, Z_RØR], [-xBen, yTryk - 200, Z_RØR], [-xBen + 120, yTryk - 20, Z_RØR], [0, yTryk, Z_RØR], [xBen - 120, yTryk - 20, Z_RØR], [xBen, yTryk - 200, Z_RØR], [xBen, yBund, Z_RØR]], R_RØR, rør);
    tube([[0, yTryk, Z_RØR], [0, yTryk, Z_N2 - FLANGE.t]], R_RØR, rør);
    flange(0, yTryk, Z_N2 - FLANGE.t, 'z');

    // Strømmene (laget "tryk"): gas ind gennem sugerøret, ud gennem trykrøret; driftsvæske ind i bunden af endehusene
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const ind = strømbånd(T, [-1, 1].map((s) => P([[0, Y_N1 + 120, -Z_RØR], [0, ySug, -Z_RØR], [s * (xBen - 120), ySug - 20, -Z_RØR], [s * xBen, yBund + 20, -Z_RØR], [s * (x0 + 60), Y_A + 200, -240], [s * (X_SKIVE - 40), Y_A + 120, -250], [s * 120, Y_A - 60, -260]])), {
      start: TRYKFARVER.lav, slut: TRYKFARVER.lav, radius: mm(14), fart: 0.25, antal: 8, opacitet: 0.85,
    });
    const ud = strømbånd(T, [-1, 1].map((s) => P([[s * 120, Y_A + 60, 230], [s * (X_SKIVE - 40), Y_A + 150, 250], [s * (x0 + 60), Y_A + 220, 240], [s * xBen, yBund + 20, Z_RØR], [s * xBen, yTryk - 200, Z_RØR], [s * (xBen - 120), yTryk - 20, Z_RØR], [0, yTryk, Z_RØR], [0, yTryk, Z_N2 + 150]])), {
      start: TRYKFARVER.midt, slut: TRYKFARVER.høj, radius: mm(14), fart: 0.25, antal: 8, opacitet: 0.85,
    });
    const driftsvæske = strømbånd(T, [-1, 1].map((s) => P([[s * (x0 + 60), Y_A - 520, -120], [s * (x0 + 60), Y_A - 380, -120], [s * (X_SKIVE + 5), Y_A - 300, -120], [s * 150, Y_A - EKS - 360, -120]])), {
      start: 0x2f7fe0, slut: 0x2f7fe0, radius: mm(9), fart: 0.2, antal: 4, opacitet: 0.85,
    });
    gruppe.add(ind.gruppe, ud.gruppe, driftsvæske.gruppe);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    const xKegle = x0 + 105;
    const rKegle = (262 + rU) / 2 - 10;
    return {
      gruppe,
      ankre: {
        vp_hjul: p(200, Y_A + 160, 0),
        vp_hus: p(200, Y_A - EKS + R_HUS + T_HUS / 2, 0),
        vp_ring: p(200, Y_A - EKS - (R_VÆSKE + R_HUS) / 2, 0),
        vp_skive: p(X_SKIVE + T_SKIVE / 2, Y_A - 380, 0),
        vp_endehus: p(xKegle, Y_A + rKegle, 0),
        vp_aksel: p(X_ENDE - 60, Y_A + R_AKSELENDE, 0),
        vp_pakning: p(x0 + 60, Y_A + 90, 0),
        vp_leje: p(x2 + 70, Y_A + 110, 0),
        vp_sugeroer: p(-250, ySug + R_RØR - 20, -Z_RØR),
        vp_trykroer: p(0, yTryk + R_RØR, Z_RØR + 150),
        vp_fod: p(-(x0 + 60), FOD.t, FOD.z / 2),
        vp_gas_ind: p(0, Y_N1 - 150, -Z_RØR),
        vp_gas_ud: p(0, yTryk, Z_N2 + 100),
        vp_vaeske: p(-(x0 + 60), Y_A - 450, -120),
        vp_p: p(0, Y_N1 - 30, -Z_RØR - R_RØR),
        vp_V: p(-xBen, Y_N1 - 600, -Z_RØR),
      },
      lagObjekter: { tryk: [ind.gruppe, ud.gruppe, driftsvæske.gruppe] },
      kamera: { position: [6.8, 7.0, 9.0], mål: [0.1, 2.6, 0] },
      opdater(t) {
        rotor.rotation.x = -0.9 * t; // toppen af hjulet går mod −z, hvor sugeslidsen er
        ind.opdater(t);
        ud.opdater(t);
        driftsvæske.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        sug: { punkt: p(0, Y_N1, -Z_RØR), retning: new T.Vector3(0, 1, 0), dn: 300 },
        tryk: { punkt: p(0, yTryk, Z_N2), retning: new T.Vector3(0, 0, 1), dn: 300 },
      },
    };
  },
};

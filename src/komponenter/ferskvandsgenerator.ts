// Ferskvandsgenerator (ferskvandsfordamper med pladepakke) Alfa Laval AQUA Blue Mini E1 med den mindste pladepakke,
// tegnet efter Alfa Laval's produktblad (200012044-2-EN-GB): måltabellen (længde, bredde og højde), materialelisten
// (dele et til otte), principtegningen af pladerne (fordampning, separation og kondensation og portenes rækkefølge) og
// billedet ved målene, hvor søjlen, skinnerne, pladerne, boltene, rørene, pumpen og ejektoren er målt i forhold til
// længden og højden. Billedet er et perspektivbillede, så de mål er omtrentlige; det står i kilde.antaget.
// Pladerne står lodret med normalen langs x: støttesøjlen ved x = 0, trykpladen, pladepakken og stativpladen med
// tilslutningerne mod +x. Gulvet er y = 0. Forsiden (z > 0) er skåret væk, så kanalerne mellem pladerne kan ses.
import type * as THREE from 'three';
import { drej, materialer, modUret, sekskant, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra måltabellen (34 til 54 plader). Mål i mm.
const L = 1069;
const B = 570;
const H = 1306;
// Målt på billedet ved målene (skaleret efter længden og højden)
const X_SØJLE = 20; // søjlens forkant
const B_SØJLE = 37;
const Y_BÆRE = 1225; // bæreskinnens akse
const Y_FØRING = 389; // føringsskinnens akse
const R_SKINNE = 17;
const X_TRYK = 434; // trykpladens yderside
const T_RAMME = 35; // tryk- og stativpladens tykkelse
const Y_TOP_RAMME = H - 15; // rammens top; manometeret står lidt højere
const PLADE_Y0 = 360; // pladerne går uden om skinnerne (de hænger på den øverste)
const PLADE_Y1 = 1250;
const X_BOLT0 = 247; // spændeboltenes frie ende
const Y_BOLTE = [1271, 1092, 966, 863, 616, 341];
const Y_EJEKTOR = 85;
const Y_BEN = 160; // stativpladens ben går op hertil; ejektoren går ind mellem dem
const X_EJEKTOR0 = 462; // ejektorens udløbsflange
// Antaget
const N_PLADER = 40;
const DELING = 5.6;
const T_PLADE = 0.6;
const B_PLADE = 380;
const B_RAMME = 480;
const Z_BOLT = 218;
const Z_PORT = -150;
const R_PORT = 25;
// Portene på pladerne (højde): 5 kølevand ud, 4 kølevand ind, 7 ferskvand ud, 2 varmt vand ind, 3 varmt vand ud,
// 1 fødevand, 8 saltlage ud (principtegningens rækkefølge oppefra)
const PORTE = { kuldeUd: 1160, kuldeInd: 1085, fersk: 990, varmeInd: 670, varmeUd: 600, føde: 520, lage: 450 };
const Y_SEPAR0 = 740; // separatordelen mellem fordamperen og kondensatoren
const Y_SEPAR1 = 900;

export const ferskvandsgenerator: Komponent = {
  id: 'ferskvandsgenerator',
  titel: 'Ferskvandsgenerator',
  beskrivelse: 'Ferskvandsgenerator med pladepakke, skåret op gennem pladerne: varmt kølevand fra motoren får havvand til at koge i vakuum i pladernes nederste del, dampen renses for dråber i midten og fortættes til ferskvand øverst, hvor havvand køler. En ejektor holder vakuummet og suger saltlagen ud.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'Alfa Laval AQUA Blue Mini E1 (product leaflet)',
    udgiver: 'Alfa Laval',
    udgave: '200012044-2-EN-GB',
    url: 'https://assets.alfalaval.com/documents/p4945cf5/alfa-laval-product-leaflet-aqua-blue-mini-e1-product-leaflet-en-gb.pdf',
    model: 'AQUA Blue Mini E1 med den mindste pladepakke (34 til 54 plader)',
    maal: [
      'Længde, bredde og højde for den mindste pladepakke (måltabellen)',
      'Delene og materialerne efter materialelisten: stativ- og trykplade, plader af titan, spændebolte, bæreskinner, støttesøjle, beskyttelsesrør, ejektor og ferskvandspumpe',
      'Pladernes tre dele (fordampning, separation og kondensation) og portenes rækkefølge efter principtegningen',
      'Søjlen, skinnerne, trykpladen, pladepakken, stativpladen, boltene, pumpen og ejektoren efter billedet ved målene, skaleret efter længden og højden',
    ],
    antaget: [
      'Billedet ved målene er et perspektivbillede, så målene derfra er omtrentlige',
      'Pladernes antal, deling og tykkelse, portenes præcise placering og størrelse og boltenes antal er antaget',
      'Rørføringen mellem portene, pumpen og ejektoren er ikke vist; strømmene viser vejen',
      'Zonerne er vist med principtegningens farver: rød for fordampning, grå for separation og grøn for kondensation',
    ],
    stykliste: 'Materialelisten (dele et til otte) og principtegningen',
  },
  dele: [
    { navn: 'Stativplade', label: 'fg_stativ' },
    { navn: 'Trykplade', label: 'fg_tryk' },
    { navn: 'Plader af titan', label: 'fg_plader' },
    { navn: 'Fordamperdel', label: 'fg_fordamp' },
    { navn: 'Separatordel', label: 'fg_separ' },
    { navn: 'Kondensatordel', label: 'fg_kond' },
    { navn: 'Bæreskinner', label: 'fg_skinne' },
    { navn: 'Spændebolte med beskyttelsesrør', label: 'fg_bolte' },
    { navn: 'Støttesøjle', label: 'fg_soejle' },
    { navn: 'Ejektor', label: 'fg_ejektor' },
    { navn: 'Ferskvandspumpe med motor', label: 'fg_pumpe' },
    { navn: 'Tilslutninger', label: 'fg_tilslut' },
  ],
  labels: [
    { id: 'fg_stativ', lag: 'dele', gruppe: 'Pladeveksler', navn: 'Stativplade', def: 'Stativpladen står fast og bærer tilslutningerne. Pladerne spændes op mod den.' },
    { id: 'fg_tryk', lag: 'dele', gruppe: 'Pladeveksler', navn: 'Trykplade', def: 'Trykpladen hænger på bæreskinnen og trækkes ind mod pladerne af spændeboltene.' },
    { id: 'fg_plader', lag: 'dele', gruppe: 'Pladeveksler', navn: 'Plader', def: 'Pladerne er af titan, som tåler havvand. Hver anden kanal fører havvand og damp, hver anden varmt kølevand eller kølende havvand. Pakningerne er ikke limet.' },
    { id: 'fg_fordamp', lag: 'dele', gruppe: 'Pladeveksler', navn: 'Fordamperdel', def: 'Nederst varmer motorens kølevand havvandet, så en del af det koger. Det sker ved lav temperatur, fordi der er vakuum.' },
    { id: 'fg_separ', lag: 'dele', gruppe: 'Pladeveksler', navn: 'Separatordel', def: 'Pladepakkens midterste del er dråbefang: dampen skal skifte retning mellem rillerne, og de saltholdige dråber, den river med sig, bliver hængende og løber tilbage.' },
    { id: 'fg_kond', lag: 'dele', gruppe: 'Pladeveksler', navn: 'Kondensatordel', def: 'Øverst køler havvand dampen, så den fortættes til ferskvand.' },
    { id: 'fg_skinne', lag: 'dele', gruppe: 'Pladeveksler', navn: 'Bæreskinner', def: 'Pladerne og trykpladen hænger i den øverste skinne og styres af den nederste.' },
    { id: 'fg_bolte', lag: 'dele', gruppe: 'Pladeveksler', navn: 'Spændebolte', def: 'Spændeboltene holder pakken samlet. Plastrørene beskytter gevindet.' },
    { id: 'fg_soejle', lag: 'dele', gruppe: 'Udstyr', navn: 'Støttesøjle', def: 'Søjlen bærer skinnerne i den ende, hvor trykpladen sidder.' },
    { id: 'fg_ejektor', lag: 'dele', gruppe: 'Udstyr', navn: 'Ejektor', def: 'Drivvand fra ejektorpumpen går gennem dysen med stor fart. Det suger saltlage og luft ud af fordamperen og holder vakuummet.' },
    { id: 'fg_pumpe', lag: 'dele', gruppe: 'Udstyr', navn: 'Ferskvandspumpe', def: 'Pumpen trækker ferskvandet ud af kondensatoren og sender det til tanken, når saltindholdet er lavt nok.' },
    { id: 'fg_tilslut', lag: 'dele', gruppe: 'Udstyr', navn: 'Tilslutninger', def: 'Havvand ind og ud, varmt kølevand ind og ud, og ferskvand ud sidder som flanger på stativpladen.' },
    { id: 'fg_foede', lag: 'tryk', navn: 'Havvand, damp og ferskvand', def: 'Havvandet koger i fordamperen, dampen stiger op gennem separatoren og fortættes til ferskvand i kondensatoren.' },
    { id: 'fg_varme', lag: 'tryk', navn: 'Varmt kølevand', def: 'Motorens varme kølevand afgiver varme i fordamperen og går lidt koldere tilbage til motoren.' },
    { id: 'fg_kulde', lag: 'tryk', navn: 'Kølende havvand', def: 'Havvandet optager varmen fra dampen i kondensatoren og er derefter forvarmet; en del driver ejektoren, og en del bliver fødevand til fordampningen.' },
    { id: 'fg_lage', lag: 'tryk', navn: 'Saltlage og luft', def: 'Det, der ikke koger, samles som saltlage og suges ud af ejektoren sammen med luft.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 200; // 1 enhed = 200 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const lak = new T.MeshStandardMaterial({ color: 0x2a3e8f, roughness: 0.55, metalness: 0.1, side: T.DoubleSide, clippingPlanes: snit }); // malet stål
    const titan = m.staalSnit.clone();
    titan.color.setHex(0xb8bec6);
    const rødtRør = m.plast.clone();
    rødtRør.color.setHex(0xc0392b);
    const gruppe = new T.Group();

    const V2 = (a: number, b: number) => new T.Vector2(mm(a), mm(b));
    const ekstruder = (f: THREE.Shape, dybde: number, mat: THREE.Material) => new T.Mesh(new T.ExtrudeGeometry(modUret(T, f, 32), { depth: mm(dybde), bevelEnabled: false, curveSegments: 32 }), mat);
    // Form i (z, y) trukket langs x: formens (u, v) = (−z, y)
    const opX = (pkt: [number, number][], x0: number, x1: number, mat: THREE.Material, huller: [number, number, number][] = []) => {
      const f = new T.Shape(pkt.map(([z, y]) => V2(-z, y)));
      for (const [z, y, r] of huller) f.holes.push(new T.Path().absarc(mm(-z), mm(y), mm(r), 0, 2 * Math.PI, true));
      const me = ekstruder(f, x1 - x0, mat);
      me.rotation.y = Math.PI / 2;
      me.position.x = mm(x0);
      gruppe.add(me);
    };
    const firkant = (a0: number, a1: number, b0: number, b1: number): [number, number][] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
    // Drejet del om en akse langs x gennem (y, z): profil [r, x]
    const langsX = (profil: [number, number][], mat: THREE.Material, y: number, z = 0) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.position.set(0, mm(y), mm(z));
      g.add(drej(T, mmP(profil), mat, { segmenter: 40 }));
      gruppe.add(g);
    };
    // Drejet del om en akse langs z gennem (x, y): profil [r, z]
    const langsZ = (profil: [number, number][], mat: THREE.Material, x: number, y: number) => {
      const g = new T.Group();
      g.position.set(mm(x), mm(y), 0);
      g.add(drej(T, mmP(profil), mat, { segmenter: 40 }));
      gruppe.add(g);
    };

    // Støttesøjlen med fod og de to skinner fra søjlen til stativpladen
    const xStativ = X_TRYK + T_RAMME + 3 + N_PLADER * DELING + 3;
    opX(firkant(-50, 50, 0, 10), 0, 76, m.alu);
    opX(firkant(-30, 30, 10, Y_BÆRE + 15), X_SØJLE, X_SØJLE + B_SØJLE, m.alu);
    for (const y of [Y_BÆRE, Y_FØRING]) langsX([[0, X_SØJLE + B_SØJLE], [R_SKINNE, X_SØJLE + B_SØJLE], [R_SKINNE, xStativ], [0, xStativ]], m.staalSnit, y);
    // Trykpladen og stativpladen med huller til skinnerne, boltene og portene
    const boltHuller: [number, number, number][] = Y_BOLTE.flatMap((y) => [[-Z_BOLT, y, 11], [Z_BOLT, y, 11]] as [number, number, number][]);
    const skinneHuller: [number, number, number][] = [[0, Y_BÆRE, R_SKINNE + 1], [0, Y_FØRING, R_SKINNE + 1]];
    opX(firkant(-B_RAMME / 2, B_RAMME / 2, 300, Y_TOP_RAMME), X_TRYK, X_TRYK + T_RAMME, lak, [...boltHuller, ...skinneHuller]);
    const portHuller: [number, number, number][] = Object.values(PORTE).map((y) => [Z_PORT, y, R_PORT]);
    // Stativpladen står på to ben, så ejektoren kan gå ind under den
    opX(firkant(-B_RAMME / 2, B_RAMME / 2, Y_BEN, Y_TOP_RAMME), xStativ, xStativ + T_RAMME, lak, [...boltHuller, ...portHuller]);
    for (const s of [-1, 1]) opX(firkant(s > 0 ? B_RAMME / 2 - 60 : -B_RAMME / 2, s > 0 ? B_RAMME / 2 : -B_RAMME / 2 + 60, 0, Y_BEN), xStativ, xStativ + T_RAMME, lak);
    // Pladerne (titan) med porthuller
    const xP0 = X_TRYK + T_RAMME + 3;
    for (let i = 0; i < N_PLADER; i++) opX(firkant(-B_PLADE / 2, B_PLADE / 2, PLADE_Y0, PLADE_Y1), xP0 + i * DELING, xP0 + i * DELING + T_PLADE, titan, [...portHuller, ...skinneHuller]);
    // Spændeboltene med møtrikker og røde beskyttelsesrør
    const xStativUd = xStativ + T_RAMME;
    for (const y of Y_BOLTE) {
      for (const z of [-Z_BOLT, Z_BOLT]) {
        langsX([[0, X_BOLT0], [10, X_BOLT0], [10, xStativUd + 16], [0, xStativUd + 16]], m.staalSnit, y, z);
        langsX([[10, X_BOLT0 + 8], [14, X_BOLT0 + 8], [14, X_TRYK - 12], [10, X_TRYK - 12]], rødtRør, y, z);
        langsX([[10, X_TRYK + T_RAMME], [14, X_TRYK + T_RAMME], [14, xStativ], [10, xStativ]], rødtRør, y, z);
        for (const [x0, x1] of [[X_TRYK - 12, X_TRYK], [xStativUd, xStativUd + 12]]) {
          const g = new T.Group();
          g.rotation.y = Math.PI / 2;
          g.position.set(0, mm(y), mm(z));
          g.add(sekskant(T, mm(17), mm(x0), mm(x1), m.staalSnit, mm(10)));
          gruppe.add(g);
        }
      }
    }
    // Tilslutningerne på stativpladen: rørstuds og flange ved havvand ind og ud, varmt vand ind og ud og ferskvand ud.
    // Portene sidder tæt, så hver anden studs er længere, og flangerne ikke rører hinanden.
    const studsL = (y: number) => (y === PORTE.kuldeInd || y === PORTE.varmeUd ? 125 : 55);
    for (const y of [PORTE.kuldeInd, PORTE.kuldeUd, PORTE.varmeInd, PORTE.varmeUd, PORTE.fersk]) {
      const l = studsL(y);
      langsX([[R_PORT, xStativUd], [30, xStativUd], [30, xStativUd + l], [82, xStativUd + l], [82, xStativUd + l + 18], [R_PORT, xStativUd + l + 18]], m.staalSnit, y, Z_PORT);
    }
    // Ejektoren under pakken (bronze): udløbsflange, diffusor, hals og sugekammer med drivvandsdysen
    const xHals = 700;
    const xKammer1 = 790;
    langsX([[38, X_EJEKTOR0], [65, X_EJEKTOR0], [65, X_EJEKTOR0 + 18], [45, X_EJEKTOR0 + 18], [28, xHals], [50, xHals + 2], [50, xKammer1], [12, xKammer1], [12, xKammer1 - 8], [42, xKammer1 - 8], [42, xHals + 8], [14, xHals]].map(([r, x]) => [r === 12 ? 13 : r, x] as [number, number]), m.bronze, Y_EJEKTOR); // hullet til dysen har en millimeter luft
    langsX([[4, xHals + 12], [7, xHals + 12], [12, xKammer1 - 8], [12, xKammer1 + 10], [25, xKammer1 + 10], [25, xKammer1 + 50], [4, xKammer1 + 50]], m.bronze, Y_EJEKTOR);
    // Ferskvandspumpen (bronze) med motor (malet) bag pumpen
    const xPumpe = L - 170; // pumpen yderst; rørene går ud til længden
    const yPumpe = 300;
    langsZ([[0, -60], [55, -60], [55, 10], [0, 10]], m.bronze, xPumpe, yPumpe);
    langsZ([[0, -(B / 2 - 20)], [48, -(B / 2 - 20)], [48, -60], [0, -60]], lak, xPumpe, yPumpe); // motoren går ud til bredden

    // Zonerne vist foran snittet (strømlaget)
    const zoner = new T.Group();
    for (const [y0, y1, farve] of [[PLADE_Y0, Y_SEPAR0, 0xd9534f], [Y_SEPAR0, Y_SEPAR1, 0x9aa3ad], [Y_SEPAR1, PLADE_Y1, 0x4caf50]] as [number, number, number][]) {
      const zone = new T.Mesh(new T.BoxGeometry(mm(N_PLADER * DELING), mm(y1 - y0), mm(1)), new T.MeshBasicMaterial({ color: farve, transparent: true, opacity: 0.22, depthWrite: false }));
      zone.position.set(mm(xP0 + (N_PLADER * DELING) / 2), mm((y0 + y1) / 2), mm(1.5));
      zoner.add(zone);
    }
    gruppe.add(zoner);

    // Strømmene foran snittet: havvand ind ved porten forneden, koger, damp op, ferskvand ud; varmt kølevand gennem
    // fordamperen; kølende havvand gennem kondensatoren; saltlage og luft ud gennem ejektoren
    const P = (pkt: number[][]) => pkt.map(([x, y]) => [mm(x), mm(y), mm(6)] as [number, number, number]);
    const xProces = xP0 + 20 * DELING + T_PLADE + 2.5;
    const xVarme = xP0 + 21 * DELING + T_PLADE + 2.5;
    const xUd = xStativUd + 140;
    const føde = strømbånd(T, [P([[xUd, PORTE.føde], [xStativ - 10, PORTE.føde], [xProces, PORTE.føde], [xProces, 640], [xProces, 820], [xProces, 1040], [xProces - 2, PORTE.fersk + 10], [xProces + 40, PORTE.fersk], [xStativ - 10, PORTE.fersk], [xUd, PORTE.fersk]])], {
      start: TRYKFARVER.lav, midt: 0xe8eef4, slut: 0x7fd3f0, midtVed: 0.55, radius: mm(5), fart: 0.25, antal: 12, opacitet: 0.9,
    });
    const varme = strømbånd(T, [P([[xUd, PORTE.varmeInd], [xStativ - 10, PORTE.varmeInd], [xVarme, PORTE.varmeInd], [xVarme, PORTE.varmeUd], [xStativ - 10, PORTE.varmeUd], [xUd, PORTE.varmeUd]])], {
      start: TRYKFARVER.høj, slut: 0xd08c40, radius: mm(5), fart: 0.25, antal: 8, opacitet: 0.9,
    });
    const kulde = strømbånd(T, [P([[xUd, PORTE.kuldeInd], [xStativ - 10, PORTE.kuldeInd], [xVarme, PORTE.kuldeInd], [xVarme, PORTE.kuldeUd], [xStativ - 10, PORTE.kuldeUd], [xUd, PORTE.kuldeUd]])], {
      start: TRYKFARVER.lav, slut: TRYKFARVER.midt, radius: mm(5), fart: 0.25, antal: 8, opacitet: 0.9,
    });
    const lage = strømbånd(T, [P([[xProces, PORTE.lage + 10], [xProces + 30, PORTE.lage], [xStativ - 10, PORTE.lage], [xStativUd + 30, PORTE.lage - 20], [xStativUd + 40, 220], [xKammer1 - 20, Y_EJEKTOR + 30], [xHals + 20, Y_EJEKTOR], [600, Y_EJEKTOR], [X_EJEKTOR0, Y_EJEKTOR], [X_EJEKTOR0 - 120, Y_EJEKTOR]])], {
      start: 0x3a7d6b, slut: 0x9aa3ad, radius: mm(5), fart: 0.25, antal: 10, opacitet: 0.9,
    });
    gruppe.add(føde.gruppe, varme.gruppe, kulde.gruppe, lage.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    const xMidtPlade = xP0 + 20 * DELING + T_PLADE / 2;
    return {
      gruppe,
      ankre: {
        fg_stativ: p(xStativ + T_RAMME / 2, 1250),
        fg_tryk: p(X_TRYK + T_RAMME / 2, 1250),
        fg_plader: p(xMidtPlade, 1180),
        fg_fordamp: p(xMidtPlade, 560),
        fg_separ: p(xMidtPlade, (Y_SEPAR0 + Y_SEPAR1) / 2),
        fg_kond: p(xMidtPlade, 1100),
        fg_skinne: p(300, Y_BÆRE),
        fg_bolte: p(350, Y_BOLTE[1], -Z_BOLT + 14),
        fg_soejle: p(X_SØJLE + B_SØJLE / 2, 700),
        fg_ejektor: p(600, Y_EJEKTOR + 34),
        fg_pumpe: p(xPumpe, yPumpe + 40),
        fg_tilslut: p(xStativUd + 143, PORTE.kuldeInd + 50, Z_PORT),
        fg_foede: p(xProces, 820, 6),
        fg_varme: p(xVarme, 635, 6),
        fg_kulde: p(xVarme, 1120, 6),
        fg_lage: p(600, Y_EJEKTOR, 6),
      },
      lagObjekter: { tryk: [føde.gruppe, varme.gruppe, kulde.gruppe, lage.gruppe, zoner] },
      kamera: { position: [8.6, 6.4, 10.6], mål: [2.7, 3.0, -0.2] },
      opdater(t) {
        føde.opdater(t);
        varme.opdater(t);
        kulde.opdater(t);
        lage.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        havvandInd: { punkt: p(xStativUd + 143, PORTE.kuldeInd, Z_PORT), retning: new T.Vector3(1, 0, 0), dn: 50 },
        havvandUd: { punkt: p(xStativUd + 73, PORTE.kuldeUd, Z_PORT), retning: new T.Vector3(1, 0, 0), dn: 50 },
        varmtInd: { punkt: p(xStativUd + 73, PORTE.varmeInd, Z_PORT), retning: new T.Vector3(1, 0, 0), dn: 50 },
        varmtUd: { punkt: p(xStativUd + 143, PORTE.varmeUd, Z_PORT), retning: new T.Vector3(1, 0, 0), dn: 50 },
        ferskvand: { punkt: p(xStativUd + 73, PORTE.fersk, Z_PORT), retning: new T.Vector3(1, 0, 0), dn: 50 },
      },
    };
  },
};


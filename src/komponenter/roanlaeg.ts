// RO-anlæg (omvendt osmose til havvand): trykrøret Pentair Codeline 40E100-1 med ét membranelement DuPont FilmTec
// SW30-4040, tegnet efter Pentair's tegning af 40E100 (tabellen med længde, skallængde og understøtninger, tegningen
// med boring, kroppens og klokkens diameter, portenes udstik, placering og gevind, aksens højde over sadlen, sadlens
// mål og styklisten med snittet gennem endelukket), Pentair's brugervejledning (montering, brinetætningens retning,
// spiralringen) og DuPont's datablad for SW30-elementerne (elementets længde og diameter, permeatrørets diameter og
// udstik, brinetætning, glasfiberkappe, endekapper, prøvetryk, saltafvisning og største trykfald).
// Pladetykkelserne i endelukket, rillerne, klokkens længde, adapteren og viklingens indre er antaget.
// x går langs røret fra portenes ende til venstre, y er op fra sadlernes fod, z på tværs. Røret, endelukkerne og
// elementet er skåret op, hvor z > 0.
import type * as THREE from 'three';
import { drej, oring, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra Pentair's tegning (40E100-1). Mål i mm.
const L = 1438; // samlet længde
const F_SKAL = 1374; // skallens længde
const S = 711; // mellem understøtningerne
const R_BORING = 101.7 / 2;
const R_KROP = 116 / 2;
const R_KLOKKE = 133 / 2;
const Y = 64; // aksen over sadlens fod
const FC_OP = 27; // porten for fødevand og koncentrat over aksen
const R_FC = 26.67 / 2; // tre kvart tomme NPT
const R_PERM = 21.34 / 2; // en halv tomme NPT
const SADEL = { x: 46, z: 152 };
// Fra DuPont's datablad (SW30-4040). Mål i mm.
const A_EL = 1016;
const R_EL = 99 / 2;
const R_PT = 19 / 2; // permeatrøret
const D_PT = 26.7; // permeatrørets udstik
// Antaget
const X_SKAL0 = (L - F_SKAL) / 2;
const X_RING = X_SKAL0 + 6; // spiralringens rille
const X_BÆR = X_RING + 6; // bærepladens yderside
const X_TÆT = X_BÆR + 14; // tætningspladen
const X_IND = X_TÆT + 22; // endelukkets inderside
const E0 = (L - A_EL) / 2;
const E1 = E0 + A_EL;
const X_KLOKKE = X_SKAL0 + 60;

export const roanlaeg: Komponent = {
  id: 'roanlaeg',
  titel: 'RO-anlæg',
  beskrivelse: 'Hjertet i et RO-anlæg til havvand: et trykrør med et spiralviklet membranelement, skåret op. Højtrykspumpen presser havvandet ind i den ene ende, vandet presses gennem membranen ind i lommer, der fører det rene vand til permeatrøret i midten, og saltet går ud med koncentratet i den anden ende.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'Model 40E100 Membrane Housing',
    udgiver: 'Pentair (Codeline)',
    udgave: 'Drawing 518015, rev. W, 29MAY24',
    url: 'https://pentair.com/assets/co-ds-drawing-40e100-11018-en.pdf',
    model: '40E100-1 til ét element',
    maal: [
      'Rørets samlede længde, skallens længde og afstanden mellem understøtningerne for længden til ét element (tabellen)',
      'Boringen, kroppens og klokkens diameter, portenes udstik og aksens højde over sadlen (tegningen)',
      'Portenes placering og gevind og sadlens bredde (tegningen og endebilledet)',
      'Delene: skal, bæreplade, tætningsplade, O-ringe, permeatport, porte for fødevand og koncentrat, spiralring, sadel, spændebånd med skruer, adapter og tætninger (styklisten og snittet gennem endelukket)',
      'Elementets længde og diameter, permeatrørets diameter og udstik, brinetætning, glasfiberkappe og endekapper (databladet fra DuPont)',
    ],
    antaget: [
      'Endelukkets pladetykkelser, rillerne og spiralringens mål, klokkens længde, adapterens længde og portholderne er forenklet eller antaget ud fra snittet',
      'Permeatporten er tegnet i rørets akse; på endebilledet sidder den en anelse under aksen',
      'Viklingen er tegnet som én spiral med en lomme og et net; et rigtigt element har flere lommer',
      'Endekappernes eger og brinetætningens form er antaget; hullerne i permeatrøret er ikke tegnet',
      'Højtrykspumpen, forfiltrene og trykholdeventilen er ikke tegnet',
    ],
    stykliste: 'Styklisten og snittet gennem endelukket på Pentair-tegningen og elementtegningen i DuPont-databladet',
    bilag: [
      {
        titel: 'FilmTec Seawater Elements, Product Data Sheet',
        udgiver: 'DuPont',
        udgave: 'Form No. 45-D01519-en, Rev. 10, October 2024',
        url: 'https://www.dupont.com/content/dam/water/amer/us/en/water/public/documents/en/RO-FilmTec-SW30-Seawater-PDS-45-D01519-en.pdf',
        brugtTil: 'Elementet SW30-4040: længde, diameter, permeatrør, brinetætning, kappe og endekapper, prøvetryk, saltafvisning og største trykfald',
      },
      {
        titel: 'User’s Guide, CodeLine End Ported Membrane Housings, Model 40E100',
        udgiver: 'Pentair (Codeline)',
        udgave: 'Product Bulletin 526005 Rev. B, 09/06/2023',
        url: 'https://pentair.com/assets/co-oim-user-guide-40e100-11002-en.pdf',
        brugtTil: 'Montering på sadler, brinetætningens retning og spiralringen i endelukket',
      },
    ],
  },
  dele: [
    { navn: 'Spiralviklet membran', label: 'ro_membran' },
    { navn: 'Permeatrør', label: 'ro_permeatroer' },
    { navn: 'Brinetætning', label: 'ro_brine' },
    { navn: 'Endekapper', label: 'ro_endekappe' },
    { navn: 'Glasfiberkappe', label: 'ro_kappe' },
    { navn: 'Trykrør', label: 'ro_skal' },
    { navn: 'Endelukker med bæreplade, tætningsplade og O-ring', label: 'ro_endeplade' },
    { navn: 'Spiralringe', label: 'ro_spiralring' },
    { navn: 'Porte for fødevand og koncentrat', label: 'ro_fcport' },
    { navn: 'Permeatporte', label: 'ro_permport' },
    { navn: 'Adaptere med tætninger', label: 'ro_adapter' },
    { navn: 'Sadler med spændebånd', label: 'ro_sadel' },
  ],
  labels: [
    { id: 'ro_membran', lag: 'dele', gruppe: 'Membranelement', navn: 'Spiralviklet membran', def: 'Membranlommer er viklet op om permeatrøret med et net imellem, som fødevandet løber igennem. Vandet presses gennem den tynde membran ind i lommerne, mens saltet bliver tilbage.' },
    { id: 'ro_permeatroer', lag: 'dele', gruppe: 'Membranelement', navn: 'Permeatrør', def: 'Det rene vand løber i lommerne ind mod midten og gennem hullerne i røret ud til endelukkerne.' },
    { id: 'ro_brine', lag: 'dele', gruppe: 'Membranelement', navn: 'Brinetætning', def: 'Læbetætningen på elementets forreste ende lukker spalten mellem elementet og røret, så fødevandet ikke løber uden om. Læben vender mod strømmen.' },
    { id: 'ro_endekappe', lag: 'dele', gruppe: 'Membranelement', navn: 'Endekappe', def: 'Endekapperne afslutter elementet i begge ender og holder viklingen på plads.' },
    { id: 'ro_kappe', lag: 'dele', gruppe: 'Membranelement', navn: 'Glasfiberkappe', def: 'Kappen af glasfiber holder viklingen samlet udenpå.' },
    { id: 'ro_skal', lag: 'dele', gruppe: 'Trykrør', navn: 'Trykrør', def: 'Røret er viklet af glasfiber og epoxy og tåler det høje tryk fra højtrykspumpen. Rillerne til spiralringene er viklet med ind i væggen.' },
    { id: 'ro_endeplade', lag: 'dele', gruppe: 'Trykrør', navn: 'Endelukke', def: 'Endelukket består af en bæreplade og en tætningsplade med en O-ring mod røret. Portene går igennem det.' },
    { id: 'ro_spiralring', lag: 'dele', gruppe: 'Trykrør', navn: 'Spiralring', def: 'Ringen ligger i en rille i rørets ende og holder endelukket mod trykket. Den må kun tages ud, når røret er uden tryk.' },
    { id: 'ro_fcport', lag: 'dele', gruppe: 'Trykrør', navn: 'Port for fødevand og koncentrat', def: 'Fødevandet kommer ind gennem porten i den ene ende, og koncentratet med saltet går ud gennem den tilsvarende port i den anden.' },
    { id: 'ro_permport', lag: 'dele', gruppe: 'Trykrør', navn: 'Permeatport', def: 'Det rensede vand går ud gennem porten midt i endelukket. Porten tåler kun et lavt tryk indefra.' },
    { id: 'ro_adapter', lag: 'dele', gruppe: 'Trykrør', navn: 'Adapter', def: 'Adapteren forbinder permeatporten med elementets permeatrør, og O-ringe tætner mellem dem.' },
    { id: 'ro_sadel', lag: 'dele', gruppe: 'Trykrør', navn: 'Sadel', def: 'Røret ligger på sadler og holdes af spændebånd. Det må ikke spændes stift fast, for det skal kunne udvide sig under tryk.' },
    { id: 'ro_foede', lag: 'tryk', navn: 'Fødevand', def: 'Højtrykspumpen trykker havvandet ind i røret. Det strømmer langs elementet gennem nettet mellem membranlommerne.' },
    { id: 'ro_koncentrat', lag: 'tryk', navn: 'Koncentrat', def: 'Det vand, der ikke går gennem membranen, tager saltet med ud i den anden ende.' },
    { id: 'ro_permeat', lag: 'tryk', navn: 'Permeat', def: 'Det rensede vand løber med lavt tryk ud gennem permeatrøret og permeatportene.' },
    { id: 'ro_p', lag: 'effekt', navn: 'Påført tryk', symbol: 'p', enhed: 'bar', def: 'Trykket fra højtrykspumpen. Det skal være større end det osmotiske tryk, før vand presses gennem membranen. Databladets ydelse for elementet er målt ved femoghalvtreds bar.' },
    { id: 'ro_pi', lag: 'effekt', navn: 'Osmotisk tryk', symbol: 'π', enhed: 'bar', def: 'Det tryk, saltvandet trækker rent vand tilbage gennem membranen med. Jo mere salt, jo større osmotisk tryk.' },
    { id: 'ro_afvisning', lag: 'effekt', navn: 'Saltafvisning', enhed: '%', def: 'Den del af saltet, som membranen holder tilbage. For dette element er det næsten alt saltet.' },
    { id: 'ro_dp', lag: 'effekt', navn: 'Trykfald', symbol: 'Δp', enhed: 'bar', def: 'Fødevandet mister lidt tryk gennem elementet. Trykfaldet over et element og over hele røret har en største grænse.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 140; // 1 enhed = 140 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const std = (farve: number, metal = 0.3, ru = 0.6, klip = true) =>
      new T.MeshStandardMaterial({ color: farve, metalness: metal, roughness: ru, side: T.DoubleSide, clippingPlanes: klip ? snit : [] });
    const glasfiber = std(0xf1efe6, 0.05, 0.35);
    const alu = std(0xaab3bd, 0.6, 0.35);
    const pvc = std(0x7f868d, 0.1, 0.55);
    const rustfri = std(0xc3c9cf, 0.7, 0.3);
    const gummi = std(0x232528, 0.05, 0.85);
    const membran = std(0xe9e4d2, 0.0, 0.7);
    const kappe = std(0xb9a77a, 0.1, 0.5);
    const endekappe = std(0x3a4049, 0.1, 0.6);
    const sadelMat = std(0x4f5862, 0.1, 0.6, false);
    const båndMat = std(0xc3c9cf, 0.7, 0.3, false);
    const gruppe = new T.Group();

    const spejl = (pkt: [number, number][]) => pkt.map(([r, x]) => [r, L - x] as [number, number]);
    // Drejet om en akse langs x gennem (y, z): profil [r, x]
    const omX = (profil: [number, number][], m: THREE.Material, y = Y, kile?: [number, number]) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.position.set(0, mm(y), 0);
      g.add(drej(T, mmP(profil), m, { segmenter: 64, kile }));
      gruppe.add(g);
      return g;
    };
    const beggeEnder = (profil: [number, number][], m: THREE.Material, y = Y) => {
      omX(profil, m, y);
      omX(spejl(profil), m, y);
    };
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), m);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      far.add(me);
      return me;
    };
    // Plade i (z, y) trukket langs x: formens (u, v) = (−z, y)
    const opX = (f: THREE.Shape, x0: number, x1: number, m: THREE.Material) => {
      const me = new T.Mesh(new T.ExtrudeGeometry(f, { depth: mm(x1 - x0), bevelEnabled: false, curveSegments: 40 }), m);
      me.rotation.y = Math.PI / 2;
      me.position.x = mm(x0);
      gruppe.add(me);
    };
    const skive = (r: number) => {
      const f = new T.Shape().absarc(0, mm(Y), mm(r), 0, 2 * Math.PI, false);
      f.holes.push(new T.Path().absarc(0, mm(Y), mm(R_PERM), 0, 2 * Math.PI, true));
      f.holes.push(new T.Path().absarc(0, mm(Y + FC_OP), mm(R_FC), 0, 2 * Math.PI, true));
      return f;
    };

    // Trykrøret: skal med klokker i enderne og riller til spiralringene
    omX([
      [R_BORING, X_SKAL0], [R_KLOKKE, X_SKAL0], [R_KLOKKE, X_KLOKKE], [R_KROP, X_KLOKKE + 40], [R_KROP, L - X_KLOKKE - 40],
      [R_KLOKKE, L - X_KLOKKE], [R_KLOKKE, L - X_SKAL0], [R_BORING, L - X_SKAL0],
      [R_BORING, L - X_RING], [R_BORING + 3, L - X_RING], [R_BORING + 3, L - X_BÆR], [R_BORING, L - X_BÆR],
      [R_BORING, X_BÆR], [R_BORING + 3, X_BÆR], [R_BORING + 3, X_RING], [R_BORING, X_RING],
    ], glasfiber);
    // Endelukkerne: spiralring, bæreplade, tætningsplade med O-ring, porte og adapter med tætninger
    beggeEnder([[R_BORING, X_RING], [R_BORING + 3, X_RING], [R_BORING + 3, X_BÆR], [R_BORING, X_BÆR]], rustfri);
    for (const spejlet of [false, true]) {
      const x = (a: number, b: number) => (spejlet ? [L - b, L - a] : [a, b]);
      const [b0, b1] = x(X_BÆR, X_TÆT);
      opX(skive(R_BORING), b0, b1, alu);
      const [t0, t1] = x(X_TÆT, X_TÆT + 8);
      opX(skive(R_BORING), t0, t1, pvc);
      const [g0, g1] = x(X_TÆT + 8, X_TÆT + 14);
      opX(skive(R_BORING - 2.3), g0, g1, pvc);
      const [u0, u1] = x(X_TÆT + 14, X_IND);
      opX(skive(R_BORING), u0, u1, pvc);
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.position.y = mm(Y);
      g.add(oring(T, mm(R_BORING - 1.15), mm(1.15), mm(spejlet ? L - X_TÆT - 11 : X_TÆT + 11), gummi));
      gruppe.add(g);
    }
    beggeEnder([[R_FC - 3.3, 0], [R_FC, 0], [R_FC, X_IND], [R_FC - 3.3, X_IND]], rustfri, Y + FC_OP);
    beggeEnder([[7, 0], [R_PERM, 0], [R_PERM, X_IND + 16], [7, X_IND + 16]], pvc);
    for (let x = 2; x < 20; x += 2.5) {
      beggeEnder([[R_FC, x], [R_FC + 0.5, x + 0.6], [R_FC, x + 1.2]], rustfri, Y + FC_OP);
      if (x < 16) beggeEnder([[R_PERM, x], [R_PERM + 0.5, x + 0.6], [R_PERM, x + 1.2]], pvc);
    }
    const xSok = E0 - D_PT - 0.3;
    beggeEnder([[7, X_IND + 16], [13, X_IND + 16], [13, E0 - 5], [R_PT + 1.2, E0 - 5], [R_PT + 1.2, xSok], [7, xSok]], pvc);
    for (const x of [E0 - 14, E0 - 8]) {
      for (const xx of [x, L - x]) {
        const g = new T.Group();
        g.rotation.y = Math.PI / 2;
        g.position.y = mm(Y);
        g.add(oring(T, mm(R_PT + 0.6), mm(0.6), mm(xx), gummi));
        gruppe.add(g);
      }
    }

    // Membranelementet: permeatrør, endekapper med eger, brinetætning forrest, glasfiberkappe og viklingen
    omX([[R_PT - 2, E0 - D_PT], [R_PT, E0 - D_PT], [R_PT, E1 + D_PT], [R_PT - 2, E1 + D_PT]], pvc);
    omX([[44, E0], [R_EL, E0], [R_EL, E0 + 4], [46, E0 + 4], [46, E0 + 16], [R_EL, E0 + 16], [R_EL, E0 + 20], [44, E0 + 20]], endekappe);
    omX([[44, E1 - 20], [R_EL, E1 - 20], [R_EL, E1], [44, E1]], endekappe);
    for (const [x0, x1] of [[E0, E0 + 20], [E1 - 20, E1]]) {
      omX([[R_PT, x0], [14, x0], [14, x1], [R_PT, x1]], endekappe);
      for (let k = 0; k < 6; k++) {
        const g = new T.Group();
        g.position.y = mm(Y);
        g.rotation.x = Math.PI / 6 + (k * Math.PI) / 3;
        kasse(x0, x1, 14, 44, -2, 2, endekappe, g);
        gruppe.add(g);
      }
    }
    omX([[46, E0 + 4], [R_BORING, E0 + 4], [R_BORING, E0 + 6], [R_EL + 0.3, E0 + 10], [R_EL + 0.8, E0 + 16], [46, E0 + 16]], gummi);
    omX([[R_EL - 2, E0 + 20], [R_EL, E0 + 20], [R_EL, E1 - 20], [R_EL - 2, E1 - 20]], kappe);
    {
      const stig = 3;
      const bånd = 1.5;
      const r0 = 11.5;
      const slut = (2 * Math.PI * (R_EL - 3 - bånd - r0)) / stig;
      const ud: THREE.Vector2[] = [];
      const ind: THREE.Vector2[] = [];
      for (let θ = 0; θ <= slut; θ += 0.04) {
        const r = r0 + (stig * θ) / (2 * Math.PI);
        ud.push(new T.Vector2(mm((r + bånd) * Math.cos(θ)), mm(Y + (r + bånd) * Math.sin(θ))));
        ind.push(new T.Vector2(mm(r * Math.cos(θ)), mm(Y + r * Math.sin(θ))));
      }
      opX(new T.Shape([...ud, ...ind.reverse()]), E0 + 20, E1 - 20, membran);
    }

    // Sadler og spændebånd ved understøtningerne
    const sadelForm = () => {
      const f = new T.Shape();
      const zk = Math.sqrt(R_KROP ** 2 - (Y - 45) ** 2);
      f.moveTo(mm(-SADEL.z / 2), 0);
      f.lineTo(mm(SADEL.z / 2), 0);
      f.lineTo(mm(SADEL.z / 2), mm(45));
      f.lineTo(mm(zk), mm(45));
      const a0 = Math.atan2(45 - Y, zk);
      f.absarc(0, mm(Y), mm(R_KROP), a0, -Math.PI - a0, true);
      f.lineTo(mm(-SADEL.z / 2), mm(45));
      return f;
    };
    const kileBånd: [number, number] = [Math.PI + 0.33, 2 * Math.PI - 0.33];
    const xs = [L / 2 - S / 2, L / 2 + S / 2];
    for (const x of xs) {
      opX(sadelForm(), x - SADEL.x / 2, x + SADEL.x / 2, sadelMat);
      omX([[R_KROP, x - 15], [R_KROP + 2, x - 15], [R_KROP + 2, x + 15], [R_KROP, x + 15]], båndMat, Y, kileBånd);
      for (const s of [-1, 1]) {
        const skrue = new T.Mesh(new T.CylinderGeometry(mm(4), mm(4), mm(38), 12), båndMat); // halvanden tomme
        skrue.position.set(mm(x), mm(40), mm(s * 56));
        gruppe.add(skrue);
      }
    }

    // Strømmene (laget "tryk"): fødevand ind i venstre ende og koncentrat ud i højre; permeat ud i begge ender
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const føde = strømbånd(T, [P([[-60, Y + FC_OP, 3], [X_IND + 2, Y + FC_OP, 3], [X_IND + 50, Y + 38, 3], [E0 - 10, Y + 36, 3], [E0 + 40, Y + 30, 3], [E1 - 40, Y + 30, 3], [E1 + 10, Y + 36, 3], [L - X_IND - 50, Y + 38, 3], [L - X_IND - 2, Y + FC_OP, 3], [L + 60, Y + FC_OP, 3]])], {
      start: TRYKFARVER.høj, slut: TRYKFARVER.midt, radius: mm(4), fart: 0.25, antal: 18, opacitet: 0.9,
    });
    const midt = L / 2;
    const permeat = strømbånd(T, [
      P([[midt, Y + 32, 3], [midt - 15, Y + 18, 3], [midt - 40, Y, 3], [midt - 300, Y, 3], [E0, Y, 3], [X_IND, Y, 3], [-60, Y, 3]]),
      P([[midt, Y + 32, 3], [midt + 15, Y + 18, 3], [midt + 40, Y, 3], [midt + 300, Y, 3], [E1, Y, 3], [L - X_IND, Y, 3], [L + 60, Y, 3]]),
    ], { start: 0x7fd6ff, slut: TRYKFARVER.lav, radius: mm(3), fart: 0.3, antal: 8, opacitet: 0.9 });
    gruppe.add(føde.gruppe, permeat.gruppe);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        ro_membran: p(650, Y + 28, 0),
        ro_permeatroer: p(650, Y + R_PT - 1, 0),
        ro_brine: p(E0 + 10, Y + 48, 0),
        ro_endekappe: p(E1 - 10, Y + 46.5, 0),
        ro_kappe: p(900, Y + R_EL - 1, 0),
        ro_skal: p(700, Y + (R_BORING + R_KROP) / 2, 0),
        ro_endeplade: p(X_TÆT + 4, Y - 35, 0),
        ro_spiralring: p(X_RING + 3, Y + R_BORING + 1.5, 0),
        ro_fcport: p(40, Y + FC_OP + R_FC - 1.6, 0),
        ro_permport: p(40, Y + (7 + R_PERM) / 2, 0),
        ro_adapter: p(140, Y + 10, 0),
        ro_sadel: p(xs[0], 20, SADEL.z / 2),
        ro_foede: p(-30, Y + FC_OP, 3),
        ro_koncentrat: p(L + 30, Y + FC_OP, 3),
        ro_permeat: p(L - 60, Y, 3),
        ro_p: p(X_IND + 50, Y + 38, 3),
        ro_pi: p(midt - 150, Y + 20, 0),
        ro_afvisning: p(midt + 200, Y + 30, 0),
        ro_dp: p(E1 + 10, Y + 36, 3),
      },
      lagObjekter: { tryk: [føde.gruppe, permeat.gruppe] },
      kamera: { position: [-4.5, 3.4, 6.5], mål: [3.5, 0.45, 0] },
      opdater(t) {
        føde.opdater(t);
        permeat.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        foedevand: { punkt: p(0, Y + FC_OP, 0), retning: new T.Vector3(-1, 0, 0), dn: 20 },
        koncentrat: { punkt: p(L, Y + FC_OP, 0), retning: new T.Vector3(1, 0, 0), dn: 20 },
        permeatVenstre: { punkt: p(0, Y, 0), retning: new T.Vector3(-1, 0, 0), dn: 15 },
        permeatHoejre: { punkt: p(L, Y, 0), retning: new T.Vector3(1, 0, 0), dn: 15 },
      },
    };
  },
};

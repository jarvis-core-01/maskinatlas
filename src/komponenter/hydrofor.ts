// Hydrofor (trykvandsanlæg) Grundfos CMB PT 3-37 med lodret trykbeholder, tegnet efter Grundfos' datahæfte »CMB, CMBE,
// CMBE TWIN« (98484486, 12.2025): målskitsen og tabellen for CMB PT (samlet længde, fodafstande, fodbredde, akselhøjde,
// afgangens højde, samlet højde, bolthuller, indløb og afgang), beskrivelsen (vandret flertrins centrifugalpumpe,
// trykbeholder og pressostat samlet på én enhed, indkoblingstryk, trykbånd, starter pr. time) og listen over de våde
// dele (rustfri pumpekappe, løbehjul og aksel, ledeskovle af plast, akseltætning af kul og keramik, membran af butyl).
// Pumpens indre, motoren, femvejsstykket, pressostaten og beholderens indre er tegnet efter princippet.
// x er langs pumpeakslen (indløbet i x = 0), y er op fra fodens underside, z på tværs (afgang og pressostat i +z).
// Anlægget er skåret i halve gennem pumpeakslen og beholderen (z < 0 er væk).
import type * as THREE from 'three';
import { drej, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra datahæftet. Mål i mm.
const L1 = 324;
const L2 = 125;
const W1 = 289; // samlet bredde = beholderens diameter
const W2 = 137;
const W3 = 100;
const H1 = 75; // akselhøjde
const H2 = 195; // afgangens højde
const H3 = 585; // samlet højde
const D_BOLT = 10;
const D_IND = 33.25; // Rp 1
const P_IND = 1.5; // indkoblingstryk, bar
const BÅND = 1.0; // trykbånd, bar
const V_TANK = 18; // liter
// Antaget
const X_UD = 150; // pumpens afgang og femvejsstykket
const R_TANK = W1 / 2;
const Y_TANK0 = 257; // beholderens bundtilslutning
const Y_CYL0 = 300; // cylinderdelen begynder
const Y_CYL1 = 500;
const TRIN = 4;
const P0 = P_IND - 0.2; // forladetryk i luftpuden

export const hydrofor: Komponent = {
  id: 'hydrofor',
  titel: 'Hydrofor',
  beskrivelse: 'Hydroforanlæg med en vandret flertrins centrifugalpumpe, en trykbeholder med membran og en pressostat, skåret i halve. Når der tappes vand, falder trykket, til pressostaten starter pumpen; pumpen fylder beholderen og trykker luftpuden sammen, til pressostaten stopper den igen. Beholderen giver vand mellem starterne, så pumpen ikke starter for tit.',
  fag: 'Centrifugalpumper',
  kilde: {
    titel: 'CMB, CMBE, CMBE TWIN, Horizontal multistage centrifugal boosters, data booklet',
    udgiver: 'Grundfos',
    udgave: '98484486, december 2025',
    url: 'https://api.grundfos.com/literature/Grundfosliterature-5235745.pdf',
    model: 'CMB PT 3-37 med lodret beholder',
    maal: [
      'Samlet længde, fodafstande, fodbredde, akselhøjde, afgangens højde, samlet højde, bolthuller, indløb og afgang (målskitsen og tabellen)',
      'Pumpe, trykbeholder og pressostat samlet på én enhed, indkoblingstryk, trykbånd, beholderens størrelse og højeste antal starter pr. time, enfasemotor med indbygget motorbeskyttelse (beskrivelsen, motoren og driftsdata)',
      'Rustfri pumpekappe, løbehjul og aksel, ledeskovle af plast, akseltætning af kul og keramik og membran af butyl (listen over våde dele)',
    ],
    antaget: [
      'Pumpens trin, motoren, femvejsstykket, pressostaten og manometeret er tegnet efter princippet',
      'Beholderens diameter er taget fra den samlede bredde og dens højde, så den rummer sin størrelse; membranen er tegnet som en flade, der følger vandmængden, og forladetrykket er sat lidt under indkoblingstrykket',
      'Femvejsstykkets og afgangshovedets afgreninger er tegnet uden boringer gennem væggen, og cyklussen i animationen går langt hurtigere end i virkeligheden',
    ],
    stykliste: 'Beskrivelsen, listen over våde dele og målskitsen',
  },
  dele: [
    { navn: 'Pumpehus med rustfri kappe', label: 'hf_pumpe' },
    { navn: 'Løbehjul', label: 'hf_hjul' },
    { navn: 'Ledeskovle', label: 'hf_lede' },
    { navn: 'Akseltætning', label: 'hf_taet' },
    { navn: 'Motor', label: 'hf_motor' },
    { navn: 'Trykbeholder', label: 'hf_tank' },
    { navn: 'Membran', label: 'hf_membran' },
    { navn: 'Pressostat', label: 'hf_pressostat' },
    { navn: 'Manometer', label: 'hf_mano' },
    { navn: 'Femvejsstykke', label: 'hf_fem' },
  ],
  labels: [
    { id: 'hf_pumpe', lag: 'dele', gruppe: 'Pumpe', navn: 'Pumpehus', def: 'Pumpen er en vandret flertrins centrifugalpumpe. Vandet kommer ind for enden og går gennem trinene, der hver løfter trykket lidt.' },
    { id: 'hf_hjul', lag: 'dele', gruppe: 'Pumpe', navn: 'Løbehjul', def: 'Hvert løbehjul af rustfrit stål slynger vandet udad og giver det fart og tryk.' },
    { id: 'hf_lede', lag: 'dele', gruppe: 'Pumpe', navn: 'Ledeskovle', def: 'Ledeskovlene af plast leder vandet fra et løbehjul ind til midten af det næste og omsætter farten til tryk.' },
    { id: 'hf_taet', lag: 'dele', gruppe: 'Pumpe', navn: 'Akseltætning', def: 'En glideringstætning af kul mod keramik tætner, hvor akslen går ud til motoren.' },
    { id: 'hf_motor', lag: 'dele', gruppe: 'Pumpe', navn: 'Motor', def: 'Enfasemotoren har indbygget motorbeskyttelse og drejer pumpens aksel.' },
    { id: 'hf_tank', lag: 'dele', gruppe: 'Hydrofor', navn: 'Trykbeholder', def: 'Beholderen gemmer vand under tryk, så der kan tappes lidt uden at pumpen starter. Det giver færre starter og længere levetid for pumpe og motor.' },
    { id: 'hf_membran', lag: 'dele', gruppe: 'Hydrofor', navn: 'Membran', def: 'En membran af butyl skiller vandet fra luftpuden, så luften ikke opløses i vandet og forsvinder.' },
    { id: 'hf_pressostat', lag: 'dele', gruppe: 'Hydrofor', navn: 'Pressostat', def: 'Pressostaten starter pumpen ved indkoblingstrykket og stopper den, når trykket er steget et trykbånd højere.' },
    { id: 'hf_mano', lag: 'dele', gruppe: 'Hydrofor', navn: 'Manometer', def: 'Manometeret viser trykket i anlægget og dermed, hvor tæt det er på at starte eller stoppe.' },
    { id: 'hf_fem', lag: 'dele', gruppe: 'Hydrofor', navn: 'Femvejsstykke', def: 'Stykket samler pumpens afgang, beholderen, pressostaten, manometeret og afgangen til forbrugerne.' },
    { id: 'hf_vand', lag: 'tryk', navn: 'Vandets vej', def: 'Mens pumpen kører, går vandet gennem trinene, op i beholderen og ud til forbrugerne. Når den står, kommer vandet fra beholderen.' },
    { id: 'hf_luft', lag: 'tryk', navn: 'Luftpude', def: 'Luften over membranen trykkes sammen, når beholderen fyldes. Trykket i luften er trykket i hele anlægget.' },
    { id: 'hf_pind', lag: 'effekt', navn: 'Indkoblingstryk', symbol: 'p_ind', enhed: 'bar', def: 'Trykket, hvor pressostaten starter pumpen.' },
    { id: 'hf_pud', lag: 'effekt', navn: 'Udkoblingstryk', symbol: 'p_ud', enhed: 'bar', def: 'Trykket, hvor pressostaten stopper pumpen igen; forskellen til indkoblingstrykket er trykbåndet.' },
    { id: 'hf_p0', lag: 'effekt', navn: 'Forladetryk', symbol: 'p_0', enhed: 'bar', def: 'Lufttrykket i den tomme beholder. Det skal ligge lidt under indkoblingstrykket, ellers bliver der ikke vand i beholderen, når pumpen starter.' },
    { id: 'hf_start', lag: 'effekt', navn: 'Starter pr. time', symbol: 'n_st', enhed: 'pr. time', def: 'Jo større beholder og trykbånd, jo mere vand kan tappes mellem starterne, og jo færre starter. Pumpen må højst starte et bestemt antal gange i timen.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 78; // 1 enhed = 78 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(0, 0, 1), 0)];
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.45, metalness: 0.45, side: T.DoubleSide, clippingPlanes: snit, ...ekstra });
    const rustfri = mat(0xc9cfd6, { metalness: 0.75, roughness: 0.25 });
    const plast = mat(0x3c4248, { metalness: 0.1, roughness: 0.6 });
    const motorMat = mat(0x2d3238, { metalness: 0.3, roughness: 0.55 });
    const kobber = mat(0xc07a3d, { metalness: 0.6 });
    const blik = mat(0x5f6870, { metalness: 0.6, roughness: 0.4 });
    const tankMat = mat(0x8e959c, { metalness: 0.4, roughness: 0.45 });
    const butyl = mat(0x1c1d20, { roughness: 0.85, metalness: 0.02 });
    const messing = mat(0xc9a64a, { metalness: 0.6 });
    const kul = mat(0x2a2a2a, { roughness: 0.7 });
    const keramik = mat(0xf0eee6, { metalness: 0.05 });
    const hvid = mat(0xf4f4f0, { metalness: 0.05 });
    const gruppe = new T.Group();

    // Drejet om akslen (x) i højden H1: profil [r, x]
    const omX = (profil: [number, number][], m: THREE.Material, far: THREE.Object3D = gruppe, seg = 48) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.add(drej(T, mmP(profil), m, { segmenter: seg }));
      far.add(g);
      return g;
    };
    // Drejet om en lodret akse gennem (x, z): profil [r, y]
    const lodret = (profil: [number, number][], m: THREE.Material, x: number, z = 0, far: THREE.Object3D = gruppe, seg = 48) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.position.set(mm(x), 0, mm(z));
      g.add(drej(T, mmP(profil), m, { segmenter: seg }));
      far.add(g);
      return g;
    };
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), m);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      far.add(me);
      return me;
    };

    // Pumpe og motor ligger i en gruppe i akselhøjden
    const aksel = new T.Group();
    aksel.position.y = mm(H1);
    gruppe.add(aksel);
    // Fødderne med bolthuller
    for (const xc of [X_UD - 40, X_UD - 40 + L2]) {
      kasse(xc - 18, xc + 18, 0, xc < X_UD ? 8 : 4, -W2 / 2, W2 / 2, blik);
      if (xc < X_UD) kasse(xc - 10, xc + 10, 8, H1 - 57, -20, 20, blik); // under pumpedelen
      for (const zb of [-W3 / 2, W3 / 2]) {
        const hul = new T.Mesh(new T.CylinderGeometry(mm(D_BOLT / 2), mm(D_BOLT / 2), mm(8.4), 16), butyl);
        hul.position.set(mm(xc), mm(4), mm(zb));
        gruppe.add(hul);
      }
    }
    // Indløbsstuds, endedæksel, rustfri kappe og afgangshoved
    omX([[D_IND / 2, -8], [26, -8], [26, 2], [D_IND / 2, 2]], rustfri, aksel); // indløbets gevindboss (Rp, indvendigt gevind)
    omX([[D_IND / 2 - 3, 0], [58, 0], [58, 18], [D_IND / 2 - 3, 18]], rustfri, aksel);
    omX([[55, 18], [57, 18], [57, 138], [55, 138]], rustfri, aksel);
    omX([[56, 138], [62, 138], [62, 164], [56, 164]], rustfri, aksel); // afgangshovedets kappe
    omX([[14, 164], [62, 164], [62, 168], [14, 168]], rustfri, aksel); // og bagvæg
    // Trinene: løbehjul (drejer) og ledeskovle (står stille)
    const rotor = new T.Group();
    aksel.add(rotor);
    omX([[0, 10], [6, 10], [6, L1 - 20], [0, L1 - 20]], rustfri, rotor, 24); // akslen
    const trinL = 28;
    for (let i = 0; i < TRIN; i++) {
      const x0 = 22 + i * trinL;
      omX([[8, x0], [36, x0], [36, x0 + 1.5], [8, x0 + 1.5]], rustfri, rotor); // forskive
      omX([[6, x0 + 9], [36, x0 + 9], [36, x0 + 10.5], [6, x0 + 10.5]], rustfri, rotor); // bagskive
      for (let k = 0; k < 5; k++) {
        const g = new T.Group();
        g.rotation.x = (k * 2 * Math.PI) / 5;
        const skovl = new T.Mesh(new T.BoxGeometry(mm(7.5), mm(24), mm(1.5)), rustfri);
        skovl.position.set(mm(x0 + 5.25), mm(22), 0);
        skovl.rotation.x = 0.5;
        g.add(skovl);
        rotor.add(g);
      }
      omX([[38, x0 - 2], [54, x0 - 2], [54, x0 + 14], [52, x0 + 14], [52, x0], [38, x0]], plast, aksel); // ledeskovlens yderring
      omX([[12, x0 + 14], [54, x0 + 14], [54, x0 + 16], [12, x0 + 16]], plast, aksel); // ledeskovlens returvæg
    }
    // Akseltætningen
    omX([[6, 156], [13, 156], [13, 160], [6, 160]], kul, aksel);
    omX([[6.2, 160], [14, 160], [14, 164], [6.2, 164]], keramik, aksel); // sædet i bagvæggen
    // Motoren: hus med køleribber, stator med viklinger, rotor, blæser og kappe, klemkasse
    omX([[62, 168], [68, 168], [68, 292], [62, 292]], motorMat, aksel);
    for (let x = 178; x < 286; x += 9) omX([[68, x], [71, x], [71, x + 3], [68, x + 3]], motorMat, aksel);
    omX([[40, 185], [61, 185], [61, 270], [40, 270]], blik, aksel);
    omX([[30, 178], [61, 178], [61, 185], [30, 185]], kobber, aksel);
    omX([[30, 270], [61, 270], [61, 277], [30, 277]], kobber, aksel);
    omX([[6, 187], [38, 187], [38, 268], [6, 268]], blik, rotor);
    omX([[6, 296], [40, 296], [40, 300], [6, 300]], plast, rotor);
    omX([[62, 292], [66, 292], [66, L1], [0, L1], [0, L1 - 4], [62, L1 - 4]], motorMat, aksel); // blæserkappen
    kasse(200, 260, 68, 100, -30, 30, motorMat, aksel);

    // Femvejsstykket over pumpens afgang med beholderen ovenpå, afgang til forbrugerne, pressostat og manometer
    lodret([[12, H1 + 60], [22, H1 + 60], [22, Y_TANK0 - 2], [12, Y_TANK0 - 2]], messing, X_UD);
    const afgang = new T.Group();
    afgang.position.set(mm(X_UD), mm(H2), 0);
    gruppe.add(afgang);
    const afgangRør = drej(T, mmP([[12, 18], [D_IND / 2, 18], [D_IND / 2, 80], [12, 80]]), messing, { segmenter: 32 });
    afgang.add(afgangRør); // langs +z
    // Pressostaten på siden af femvejsstykket: et hus med en trykdåse og to kontakter, der slutter, når trykket er lavt
    const pr = mat(0x4b4f55, { metalness: 0.2 });
    const PX0 = X_UD + 26;
    const PX1 = X_UD + 76;
    for (const [x0, x1, y0, y1] of [[PX0, PX1, 202, 205], [PX0, PX1, 247, 250], [PX0, PX0 + 3, 205, 247], [PX1 - 3, PX1, 205, 247]] as const) kasse(x0, x1, y0, y1, -22, 22, pr);
    kasse(PX0, PX1, 202, 250, 19, 22, pr); // bagvæggen
    kasse(X_UD + 18, PX0, 210, 216, -5, 5, messing); // trykledningen
    lodret([[0, 206], [12, 206], [12, 214], [0, 214]], messing, PX0 + 16); // trykdåsen
    const kontakt0 = kasse(PX0 + 8, PX0 + 22, 236, 240, -6, 6, kobber);
    const kontakt1 = kasse(PX0 + 28, PX0 + 42, 236, 240, -6, 6, kobber);
    // Manometeret mod indløbssiden
    const mano = new T.Group();
    mano.position.set(mm(X_UD - 60), mm(225), mm(12));
    gruppe.add(mano);
    kasse(X_UD - 60, X_UD - 12, 221, 229, 6, 18, messing);
    const skive = new T.Mesh(new T.CylinderGeometry(mm(30), mm(30), mm(14), 40), mat(0x30343a));
    skive.rotation.z = Math.PI / 2;
    mano.add(skive);
    const tavle = new T.Mesh(new T.CircleGeometry(mm(27), 40), new T.MeshStandardMaterial({ color: 0xf6f4ee, side: T.DoubleSide, clippingPlanes: snit }));
    tavle.rotation.y = -Math.PI / 2;
    tavle.position.x = mm(-7.2);
    mano.add(tavle);
    const viser = new T.Mesh(new T.BoxGeometry(mm(0.8), mm(22), mm(2)), new T.MeshStandardMaterial({ color: 0xc0282d, clippingPlanes: snit }));
    viser.geometry.translate(0, mm(9), 0);
    const viserG = new T.Group();
    viserG.position.x = mm(-7.6);
    viserG.add(viser);
    mano.add(viserG);

    // Trykbeholderen med bundtilslutning, luftventil og membran
    lodret([[9, Y_TANK0 - 12], [12, Y_TANK0 - 12], [12, Y_TANK0 + 6], [9, Y_TANK0 + 6]], rustfri, X_UD);
    const skal: [number, number][] = [];
    for (let i = 0; i <= 12; i++) {
      const a = (i / 12) * (Math.PI / 2);
      skal.push([12 + (R_TANK - 12) * Math.sin(a), Y_CYL0 - (Y_CYL0 - Y_TANK0) * Math.cos(a)]);
    }
    const yTop = H3 - 10;
    for (let i = 0; i <= 12; i++) {
      const a = (i / 12) * (Math.PI / 2);
      skal.push([R_TANK - (R_TANK - 9) * (1 - Math.cos(a)), Y_CYL1 + (yTop - Y_CYL1) * Math.sin(a)]);
    }
    const inde = skal.map(([r, y]) => [Math.max(r - 2, 0), y + (y < (Y_CYL0 + Y_CYL1) / 2 ? 2 : -2)] as [number, number]).reverse();
    lodret([...skal, ...inde], tankMat, X_UD, 0, gruppe, 64);
    lodret([[0, yTop - 2], [8, yTop - 2], [8, H3], [0, H3]], sort(), X_UD);
    const membran = new T.Group();
    gruppe.add(membran);
    lodret([[0, 0], [R_TANK - 3, -6], [R_TANK - 3, -3], [0, 3]], butyl, X_UD, 0, membran, 64);
    function sort() {
      return mat(0x1c1d20, { roughness: 0.7 });
    }

    // Vand i beholderen og strømmene (laget "tryk")
    const vandMat = new T.MeshStandardMaterial({ color: 0x3f8fd8, transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide, clippingPlanes: snit });
    // Vandet i bunddomen skaleres i højden omkring bunden, når der er mindre vand end domen rummer
    const vandBund = new T.Group();
    vandBund.position.y = mm(Y_TANK0);
    gruppe.add(vandBund);
    lodret([[0, 2] as [number, number]].concat(skal.slice(0, 13).map(([r, y]) => [Math.max(r - 2.5, 0), y - Y_TANK0 + 2] as [number, number])).concat([[0, Y_CYL0 - Y_TANK0]]), vandMat, X_UD, 0, vandBund, 48);
    const vandCyl = new T.Mesh(new T.CylinderGeometry(mm(R_TANK - 2.5), mm(R_TANK - 2.5), 1, 48), vandMat);
    vandCyl.position.x = mm(X_UD);
    gruppe.add(vandCyl);
    const luftMat = new T.MeshStandardMaterial({ color: 0xdfe7ee, transparent: true, opacity: 0.12, depthWrite: false, side: T.DoubleSide, clippingPlanes: snit });
    const luft = new T.Mesh(new T.CylinderGeometry(mm(R_TANK - 2.5), mm(R_TANK - 2.5), 1, 48), luftMat);
    luft.position.x = mm(X_UD);
    gruppe.add(luft);
    const P = (pkt: [number, number, number][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const pumpeStrøm = strømbånd(T, [P([[-60, H1, 4], [-5, H1, 4], [24, H1 + 10, 4], [32, H1 + 30, 4], [46, H1 + 45, 4], [52, H1 + 12, 4], [60, H1 + 30, 4], [74, H1 + 45, 4], [80, H1 + 12, 4], [88, H1 + 30, 4], [102, H1 + 45, 4], [108, H1 + 12, 4], [116, H1 + 30, 4], [130, H1 + 48, 4], [X_UD, H1 + 62, 4], [X_UD, 200, 4], [X_UD, 240, 4], [X_UD, 275, 4]])], {
      start: TRYKFARVER.lav, slut: TRYKFARVER.høj, radius: mm(3), fart: 0.5, antal: 8, opacitet: 0.9,
    });
    const udStrøm = strømbånd(T, [P([[X_UD - 3, 270, 3], [X_UD - 3, 215, 3], [X_UD, H2, 10], [X_UD, H2, 50], [X_UD, H2, 80]])], {
      start: TRYKFARVER.høj, slut: TRYKFARVER.midt, radius: mm(3), fart: 0.4, antal: 5, opacitet: 0.9,
    });
    const pumpeLag = new T.Group();
    pumpeLag.add(pumpeStrøm.gruppe);
    gruppe.add(pumpeLag, udStrøm.gruppe);

    // Arbejdscyklussen: forbruget tapper beholderen ned til indkoblingstrykket, så kører pumpen op til udkoblingstrykket
    const tryk = (t: number) => {
      const T_TAP = 7;
      const T_PUMPE = 5;
      const s = t % (T_TAP + T_PUMPE);
      if (s < T_TAP) return { p: P_IND + BÅND - (BÅND * s) / T_TAP, kører: false };
      return { p: P_IND + (BÅND * (s - T_TAP)) / T_PUMPE, kører: true };
    };
    const A = Math.PI * (R_TANK - 2.5) ** 2; // mm²
    const VBUND = (2 / 3) * Math.PI * (R_TANK - 2.5) ** 2 * (Y_CYL0 - Y_TANK0); // mm³
    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    const ankerMembran = p(X_UD + 60, 0, 0);
    const ankerLuft = p(X_UD - 60, 0, 0);
    let vinkel = 0;
    let sidst = 0;
    const stil = (t: number) => {
      const { p: pr, kører } = tryk(t);
      // Boyles lov for luftpuden: Vluft = Vtank · (p0 + 1) / (p + 1)
      const vLuft = V_TANK * (P0 + 1) / (pr + 1);
      const vVand = (V_TANK - vLuft) * 1e6; // mm³
      const iDomen = vVand < VBUND;
      const andel = iDomen ? Math.sqrt(vVand / VBUND) : 1; // i en kuppel vokser rumfanget omtrent med højden i anden
      const yVand = iDomen ? Y_TANK0 + andel * (Y_CYL0 - Y_TANK0) : Y_CYL0 + (vVand - VBUND) / A;
      vandBund.scale.y = andel;
      vandCyl.visible = !iDomen;
      vandCyl.scale.y = mm(Math.max(yVand - Y_CYL0, 0.5));
      vandCyl.position.y = mm((Y_CYL0 + yVand) / 2);
      luft.scale.y = mm(Y_CYL1 - yVand);
      luft.position.y = mm((Y_CYL1 + yVand) / 2);
      membran.position.y = mm(yVand);
      const rDome = iDomen ? Math.sqrt(Math.max(0, 1 - (1 - andel) ** 2)) : 1; // membranen er smallere nede i domen
      membran.scale.set(rDome, 1, rDome);
      membran.position.x = mm(X_UD) * (1 - rDome);
      // Pumpen drejer kun, når den kører
      const dt = Math.max(0, Math.min(0.1, t - sidst));
      sidst = t;
      if (kører) vinkel += dt * 12;
      rotor.rotation.x = vinkel;
      pumpeLag.visible = kører;
      // Pressostatens kontakter er sluttede, mens pumpen kører; manometerets viser følger trykket (op til seks bar)
      kontakt0.position.x = mm(PX0 + 15 + (kører ? 3 : 0));
      kontakt1.position.x = mm(PX0 + 35 + (kører ? -3 : 0));
      viserG.rotation.x = -(-0.75 * Math.PI + (pr / 6) * 1.5 * Math.PI);
      ankerMembran.y = mm(yVand + 2);
      ankerLuft.y = mm((yVand + Y_CYL1) / 2);
    };
    stil(0);
    return {
      gruppe,
      ankre: {
        hf_pumpe: p(80, H1 + 57, 0),
        hf_hjul: p(22 + trinL + 5, H1 + 34, 0),
        hf_lede: p(22 + 2 * trinL + 14, H1 + 54, 0),
        hf_taet: p(152, H1 + 13, 0),
        hf_motor: p(180, H1 + 68, 0),
        hf_tank: p(X_UD + R_TANK, 420, 0),
        hf_membran: ankerMembran,
        hf_pressostat: p(PX1, 240, 0),
        hf_mano: p(X_UD - 67, 245, 12),
        hf_fem: p(X_UD + 22, 160, 0),
        hf_vand: p(X_UD, H2 + 16, 60),
        hf_luft: ankerLuft,
        hf_pind: p(PX0 + 15, 236, 0),
        hf_pud: p(PX0 + 35, 240, 0),
        hf_p0: p(X_UD, H3, 0),
        hf_start: p(PX1, 210, 0),
      },
      lagObjekter: { tryk: [vandBund, vandCyl, luft, pumpeLag, udStrøm.gruppe] },
      kamera: { position: [-3.8, 5.6, -12.2], mål: [2.1, 3.8, 0] },
      opdater(t) {
        stil(t);
        pumpeStrøm.opdater(t);
        udStrøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        indløb: { punkt: p(-8, H1, 0), retning: new T.Vector3(-1, 0, 0), dn: 25 },
        afgang: { punkt: p(X_UD, H2, 80), retning: new T.Vector3(0, 0, 1), dn: 25 },
      },
    };
  },
};

// Totakts krydshovedmotor MAN B&W S50ME-C9.7, en cylinder set på tværs. Målene (cylinderafstand, slaglængde,
// bundrammens bredde og højden fra krumtapakslen til fundamentet) er fra MAN's "Marine Engine Programme 2021" (s. 70
// og 73); boringen er tallet i typebetegnelsen. Delene og deres placering er målt på tværsnittet i projektguiden
// (afsnit 1.07, S50ME-C9.6-LGIM, 2024) med slaglængden som målestok, og styklisten er projektguidens beskrivelse af
// motoren (afsnit 1.06). Det står i kilde.antaget, hvad der er forenklet.
// x går langs krumtapakslen (cylinderens midte i x = 0), y op fra krumtapakslens midte og z på tværs: udstødssiden
// med receiverne og turboladeren mod −z, manøvresiden mod +z (modellen spejles til sidst, så udstødssiden vender som
// på tegningen). Halvdelen x > 0 er skåret væk gennem cylinderens midte.
// Krumtapakslen drejer langsomt; udstødsventilen åbner, og stemplet afdækker skylleportene omkring bunden af slaget.
import type * as THREE from 'three';
import { drej, materialer, modUret, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra motorprogrammet (S50ME-C9.7). Mål i mm.
const A_CYL = 875; // cylinderafstand
const BORING = 500;
const SLAG = 2214;
const C_FUND = 1190; // krumtapakslens midte → bundrammens underside
const B1 = 3350; // bundrammens bredde ved fødderne
const B2 = 3290; // bundrammens bredde
// Målt på tværsnittet (målestok sat efter slaglængden)
const Y_KH_TOP = 3320; // krydshovedets midte i øverste stilling
const L_PLEJL = Y_KH_TOP - SLAG / 2; // plejlstangens længde mellem lejerne
const KRONE_OVER_KH = 6667 - Y_KH_TOP; // krydshovedets midte → stempelkronens top (kronen i top ved 6667)
const Y_BUND_TOP = 584; // bundrammens overkant
const Y_RAMME_TOP = 3720; // rammeboksens top (cylinderrammens bund)
const Z_RAMME_TOP = 664;
const Y_CYL_TOP = 5250; // cylinderrammens top
const Z_CYL = 683;
const Y_DÆKSEL = 6690; // dækslets underside
const Y_DÆKSEL_TOP = 7090;
const R_DÆKSEL = 508;
const PORT_H = 172; // skylleportenes højde
const SKYLLE = { z: -1347, y: 4402, r: 600 }; // skylleluftreceiveren
const UDSTØD = { z: -1390, y: 7018, r: 556 }; // udstødsreceiveren
const TURBO = { z: -3183, y: 6134, r: 860 };
const KØLER = { z0: -3475, z1: -2245, y0: 2865, y1: 3680 };

// Antaget (typiske proportioner og ventiltider)
const R_K = SLAG / 2;
const RB = BORING / 2;
// Portene ligger, så stemplet netop afdækker dem i bunden af slaget (tegningen viser dem lidt lavere)
const Y_PORT = [Y_KH_TOP + KRONE_OVER_KH - SLAG - 13, Y_KH_TOP + KRONE_OVER_KH - SLAG - 13 + PORT_H];
const UDSTØD_ÅBEN = [108, 252]; // udstødsventilen åben (grader efter top)
const OMDR_PR_S = 0.15; // vist i langsom gengivelse

export const totaktsmotor: Komponent = {
  id: 'totaktsmotor',
  titel: 'Totakts krydshovedmotor',
  beskrivelse: 'Totakts krydshovedmotor skåret op på tværs gennem en cylinder: stempel, stempelstang, krydshoved, plejlstang og krumtapaksel, skylleluften ind gennem portene forneden og udstødsgassen ud gennem ventilen i dækslet til turboladeren.',
  fag: 'Forbrændingsmotorer',
  kilde: {
    titel: 'Marine Engine Programme 2021 (MAN B&W two-stroke propulsion engines)',
    udgiver: 'MAN Energy Solutions',
    udgave: '2021',
    url: 'https://man-es.com/docs/default-source/document-sync-archive/marine-engine-programme-eng.pdf',
    model: 'MAN B&W S50ME-C9.7, en cylinder (tværsnittet i projektguiden er tegnet til S50ME-C9.6)',
    maal: [
      'Cylinderafstanden og slaglængden',
      'Bundrammens bredde og afstanden fra krumtapakslens midte til bundrammens underside',
      'Boringen (tallet i typebetegnelsen)',
    ],
    antaget: [
      'Tværsnittet i projektguiden har ingen mål: delenes placering og størrelse er målt på tegningen med slaglængden som målestok, som også passer med bundrammens bredde og højden til fundamentet',
      'Foringen og stemplet er tegnet med den rigtige boring; tegningen viser dem lidt bredere',
      'Udstyret på manøvresiden (hydraulikenheden, trykforstærkeren, rør og galleriet), tryklejet, hjælpeblæserne og rørene mellem turboladeren, køleren og receiverne er ikke tegnet',
      'Turboladeren og ladeluftkøleren er tegnet forenklet ud for cylinderen',
      'Ventiltiderne for udstødsventilen og skylleportene er typiske værdier, og motoren drejer langsomt',
    ],
    stykliste: 'Projektguidens beskrivelse af motorens dele (ME Engine description) og tværsnittet',
    bilag: [
      {
        titel: 'Engine cross section – TII (project guide, section 1.07)',
        udgiver: 'Everllence (MAN Energy Solutions)',
        udgave: '199 15 64-7.0, S50ME-C9.6-LGIM, 2024',
        url: 'https://man-es.com/applications/projectguides/2stroke/content/199156470.pdf',
        brugtTil: 'Delenes placering og størrelse i tværsnittet',
      },
      {
        titel: 'ME Engine description (project guide, section 1.06)',
        udgiver: 'Everllence (MAN Energy Solutions)',
        udgave: '199 07 85-8.4, 2025',
        url: 'https://man-es.com/applications/projectguides/2stroke/content/199078584.pdf',
        brugtTil: 'Delene og hvordan de er bygget og virker',
      },
    ],
  },
  dele: [
    { navn: 'Bundramme med hovedlejer', label: 'tm_bundramme' },
    { navn: 'Oliebund', label: 'tm_oliebund' },
    { navn: 'Rammeboks', label: 'tm_rammeboks' },
    { navn: 'Krydshovedføringer', label: 'tm_foering' },
    { navn: 'Krumtapaksel', label: 'tm_krumtap' },
    { navn: 'Plejlstang', label: 'tm_plejl' },
    { navn: 'Krydshoved med glidesko', label: 'tm_krydshoved' },
    { navn: 'Cylinderramme med skylleluftrum', label: 'tm_cylramme' },
    { navn: 'Pakdåse til stempelstangen', label: 'tm_pakdaase' },
    { navn: 'Cylinderforing med skylleporte og kølekappe', label: 'tm_foring' },
    { navn: 'Stempel med stempelringe', label: 'tm_stempel' },
    { navn: 'Stempelstang', label: 'tm_stang' },
    { navn: 'Cylinderdæksel', label: 'tm_daeksel' },
    { navn: 'Udstødsventil', label: 'tm_udstoed' },
    { navn: 'Brændselsventiler', label: 'tm_braendsel' },
    { navn: 'Skylleluftreceiver', label: 'tm_skyllerec' },
    { navn: 'Ladeluftkøler', label: 'tm_koeler' },
    { navn: 'Udstødsreceiver', label: 'tm_udstoedsrec' },
    { navn: 'Turbolader', label: 'tm_turbo' },
  ],
  labels: [
    { id: 'tm_bundramme', lag: 'dele', gruppe: 'Ramme og drivværk', navn: 'Bundramme', def: 'Bundrammen bærer motoren. Langsgående dragere og tværdragere er svejset sammen, og hovedlejerne sidder i tværdragerne mellem cylindrene med tynde lejeskåle foret med hvidmetal.' },
    { id: 'tm_oliebund', lag: 'dele', gruppe: 'Ramme og drivværk', navn: 'Oliebund', def: 'Oliebunden under bundrammen samler smøreolien, der løber tilbage fra lejerne og krydshovedet, og fører den videre til tanken.' },
    { id: 'tm_rammeboks', lag: 'dele', gruppe: 'Ramme og drivværk', navn: 'Rammeboks', def: 'Den trekantede rammeboks står på bundrammen. Lange stagbolte spænder bundramme, rammeboks og cylinderramme sammen, så kræfterne fra forbrændingen går gennem boltene.' },
    { id: 'tm_foering', lag: 'dele', gruppe: 'Ramme og drivværk', navn: 'Krydshovedføringer', def: 'Krydshovedets glidesko løber på føringerne, der er svejset på rammeboksen. De tager sidekraften fra plejlstangen.' },
    { id: 'tm_krumtap', lag: 'dele', gruppe: 'Ramme og drivværk', navn: 'Krumtapaksel', def: 'Krumtapakslen er halvbygget: krumtapsvingene er krympet på akseltappene. Den gør stemplets bevægelse op og ned til rotation.' },
    { id: 'tm_plejl', lag: 'dele', gruppe: 'Ramme og drivværk', navn: 'Plejlstang', def: 'Plejlstangen forbinder krydshovedet med krumtappen. Den svinger fra side til side, mens den øverste ende går lige op og ned.' },
    { id: 'tm_krydshoved', lag: 'dele', gruppe: 'Ramme og drivværk', navn: 'Krydshoved', def: 'Krydshovedet sidder mellem stempelstangen og plejlstangen. Det løber lige op og ned i føringerne, så stemplet ikke får sidekraft, og foringen slides mindre.' },
    { id: 'tm_cylramme', lag: 'dele', gruppe: 'Cylinder', navn: 'Cylinderramme', def: 'Cylinderrammen og foringen danner skylleluftrummet, hvor ladeluften står klar ved skylleportene. I bunden sidder pakdåsen.' },
    { id: 'tm_pakdaase', lag: 'dele', gruppe: 'Cylinder', navn: 'Pakdåse', def: 'Pakdåsen tætner om stempelstangen: ringe foroven holder skylleluften inde, og ringe forneden skraber olien af, så olien fra krumtaphuset ikke kommer op i skylleluftrummet.' },
    { id: 'tm_foring', lag: 'dele', gruppe: 'Cylinder', navn: 'Cylinderforing', def: 'Foringen af legeret støbejern hænger i cylinderrammen. Forneden har den skylleporte, som stemplet afdækker i bunden af slaget; foroven sidder kølekappen.' },
    { id: 'tm_stempel', lag: 'dele', gruppe: 'Cylinder', navn: 'Stempel', def: 'Stemplet har en krone af varmebestandigt stål med stempelringe og et skørt af støbejern. Det køles med olie, der løber gennem stempelstangen.' },
    { id: 'tm_stang', lag: 'dele', gruppe: 'Cylinder', navn: 'Stempelstang', def: 'Stempelstangen forbinder stemplet med krydshovedet. Den er boret, så køleolien kan løbe op til stemplet og tilbage.' },
    { id: 'tm_daeksel', lag: 'dele', gruppe: 'Cylinder', navn: 'Cylinderdæksel', def: 'Dækslet af smedet stål har en boring til udstødsventilen i midten og boringer til brændselsventilerne, startventilen og indikatorhanen.' },
    { id: 'tm_udstoed', lag: 'dele', gruppe: 'Cylinder', navn: 'Udstødsventil', def: 'Udstødsventilen åbnes hydraulisk af det elektroniske styresystem og lukkes af en luftfjeder. Spindlen drejer langsomt rundt, drevet af udstødsgassen.' },
    { id: 'tm_braendsel', lag: 'dele', gruppe: 'Cylinder', navn: 'Brændselsventiler', def: 'To eller tre brændselsventiler sprøjter brændstoffet ind i cylinderen. De åbner for det høje tryk fra trykforstærkeren og lukkes af en fjeder.' },
    { id: 'tm_skyllerec', lag: 'dele', gruppe: 'Luft og udstødning', navn: 'Skylleluftreceiver', def: 'Ladeluften fra køleren samles i receiveren langs motoren og fordeles til cylindrene. Kontraventiler lukker, når hjælpeblæserne kører ved start og lav last.' },
    { id: 'tm_koeler', lag: 'dele', gruppe: 'Luft og udstødning', navn: 'Ladeluftkøler', def: 'Køleren køler luften efter turboladerens kompressor. Køligere luft er tættere, så der kommer mere luft i cylinderen.' },
    { id: 'tm_udstoedsrec', lag: 'dele', gruppe: 'Luft og udstødning', navn: 'Udstødsreceiver', def: 'Udstødsgassen fra alle cylindrene samles i receiveren, hvor trykstødene udjævnes, før gassen går til turboladeren.' },
    { id: 'tm_turbo', lag: 'dele', gruppe: 'Luft og udstødning', navn: 'Turbolader', def: 'Udstødsgassen driver en turbine på samme aksel som en kompressor. Kompressoren suger luft fra maskinrummet og trykker den gennem køleren til skylleluftreceiveren.' },
    { id: 'tm_skylning', lag: 'tryk', navn: 'Ensstrømsskylning', def: 'Når stemplet afdækker skylleportene, strømmer ladeluft ind forneden og skubber udstødsgassen op og ud gennem ventilen i dækslet. Luften løber kun én vej gennem cylinderen.' },
    { id: 'tm_totakt', lag: 'tryk', navn: 'Totaktsprocessen', def: 'Motoren har en arbejdstakt for hver omdrejning: forbrænding og ekspansion på vej ned, udstødning og skylning omkring bunden og kompression på vej op.' },
    { id: 'tm_sidekraft', lag: 'tryk', navn: 'Sidekraften går i føringerne', def: 'Fordi plejlstangen står skråt, giver trykket på stemplet en sidekraft. I en krydshovedmotor optages den af krydshovedet og føringerne, ikke af stemplet og foringen.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(-1, 0, 0), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 4000; // 1 enhed = 4 m
    // Spejlet på tværs, så udstødssiden vender til venstre som på tegningen, når snittet ses fra +x
    const rod = new T.Group();
    const gruppe = new T.Group();
    gruppe.scale.z = -1;
    rod.add(gruppe);
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.6, metalness: 0.1, side: T.DoubleSide, clippingPlanes: snit, ...ekstra });
    const rammeM = mat(0x8f98a3);
    const dækselM = mat(0xb7bec7);
    const udstødM = mat(0x9b8a7a);
    const foringM = m.lejeSnit;
    const drivM = m.roterende;
    const hX = A_CYL / 2;

    // Form i (z, y) trukket langs x: formens x er verdens −z, formens y er verdens y
    const langsX = (f: THREE.Shape | THREE.Shape[], x0: number, x1: number, mt: THREE.Material, mål: THREE.Object3D = gruppe, seg = 48) => {
      const g = new T.ExtrudeGeometry([f].flat().map((s) => modUret(T, s, seg)), { depth: mm(x1 - x0), bevelEnabled: false, curveSegments: seg });
      const me = new T.Mesh(g, mt);
      me.rotation.y = Math.PI / 2;
      me.position.x = mm(x0);
      mål.add(me);
      return me;
    };
    // Form i (x, −z) løftet langs y
    const opY = (f: THREE.Shape, y0: number, y1: number, mt: THREE.Material, mål: THREE.Object3D = gruppe) => {
      const g = new T.ExtrudeGeometry(f, { depth: mm(y1 - y0), bevelEnabled: false, curveSegments: 48 });
      const me = new T.Mesh(g, mt);
      me.rotation.x = -Math.PI / 2;
      me.position.y = mm(y0);
      mål.add(me);
      return me;
    };
    const poly = (pkt: [number, number][]) => {
      // Punkter i (z, y)
      const f = new T.Shape();
      pkt.forEach(([z, y], i) => (i ? f.lineTo(mm(-z), mm(y)) : f.moveTo(mm(-z), mm(y))));
      f.closePath();
      return f;
    };
    const rektHul = (z0: number, z1: number, y0: number, y1: number) => {
      const h = new T.Path();
      h.moveTo(mm(-z0), mm(y0));
      h.lineTo(mm(-z0), mm(y1));
      h.lineTo(mm(-z1), mm(y1));
      h.lineTo(mm(-z1), mm(y0));
      return h;
    };
    const ring = (z: number, y: number, ri: number, ry: number, udenFra = 0, udenTil = 0) => {
      // Ring i (z, y) om (z, y); med udenFra/udenTil (grader i formens plan) mangler et stykke til en åbning
      const f = new T.Shape();
      if (udenFra === udenTil) {
        f.absarc(mm(-z), mm(y), mm(ry), 0, 2 * Math.PI, false);
        f.holes.push(new T.Path().absarc(mm(-z), mm(y), mm(ri), 0, 2 * Math.PI, true));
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
    // Drejede dele om den lodrette cylinderakse: profil i (r, y)
    const lodret = new T.Group();
    lodret.rotation.x = -Math.PI / 2; // lokal z → verdens y
    gruppe.add(lodret);
    const drejY = (pkt: [number, number][], mt: THREE.Material, mål: THREE.Object3D = lodret) => {
      const d = drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mt, { segmenter: 72 });
      mål.add(d);
      return d;
    };

    // Bundrammen: sideplader med flanger foroven og forneden (krumtappen og storenden drejer helt ud til
    // sidepladerne), tværdrageren med hovedlejet og oliebunden under
    for (const s of [1, -1]) {
      const z = (a: number, b: number): [number, number] => (s > 0 ? [a, b] : [-b, -a]);
      const plade = (z0: number, z1: number, y0: number, y1: number) => langsX(poly([[z0, y0], [z1, y0], [z1, y1], [z0, y1]]), -hX, hX, rammeM);
      plade(...z(1615, B2 / 2), -C_FUND, Y_BUND_TOP); // sidepladen
      plade(...z(1480, 1615), Y_BUND_TOP - 30, Y_BUND_TOP); // flangen mod rammeboksen (uden for storendens bane)
      plade(...z(1005, 1615), -C_FUND, -C_FUND + 30); // bundflangen
      plade(...z(B2 / 2, B1 / 2), -C_FUND, -C_FUND + 40); // foden
    }
    const tvær = poly([[-1615, -C_FUND], [1615, -C_FUND], [1615, Y_BUND_TOP], [-1615, Y_BUND_TOP]]);
    tvær.holes.push(new T.Path().absarc(0, 0, mm(345), 0, 2 * Math.PI, true));
    langsX(tvær, -hX, -340, rammeM);
    langsX(ring(0, 0, 326, 344), -hX, -345, m.bronze); // lejeskålene
    const oliebund = poly([
      [-1005, -C_FUND], [-830, -1688], [830, -1688], [1005, -C_FUND], [990, -C_FUND], [817, -1673], [-817, -1673], [-990, -C_FUND],
    ]);
    langsX(oliebund, -hX, hX, rammeM);

    // Rammeboksen: skrå sider, topplade med hul til pakdåsen og føringerne for krydshovedet
    for (const s of [1, -1]) {
      langsX(poly([[s * B2 / 2, Y_BUND_TOP], [s * (B2 / 2 - 30), Y_BUND_TOP], [s * (Z_RAMME_TOP - 30), Y_RAMME_TOP - 40], [s * Z_RAMME_TOP, Y_RAMME_TOP - 40]]), -hX, hX, rammeM);
      kasse(-hX, -300, Y_BUND_TOP, Y_RAMME_TOP - 40, s > 0 ? 455 : -508, s > 0 ? 508 : -455, m.staalSnit); // føringen
    }
    const top = new T.Shape();
    top.moveTo(mm(-hX), mm(-Z_RAMME_TOP));
    top.lineTo(mm(hX), mm(-Z_RAMME_TOP));
    top.lineTo(mm(hX), mm(Z_RAMME_TOP));
    top.lineTo(mm(-hX), mm(Z_RAMME_TOP));
    top.holes.push(new T.Path().absarc(0, 0, mm(301), 0, 2 * Math.PI, true));
    opY(top, Y_RAMME_TOP - 40, Y_RAMME_TOP, rammeM);
    // Pakdåsen om stempelstangen
    drejY([[112, 3640], [300, 3640], [300, 3890], [112, 3890]], m.staalSnit);
    for (const y of [3670, 3710, 3820, 3855]) drejY([[110.2, y], [125, y], [125, y + 20], [110.2, y + 20]], m.bronze);

    // Cylinderrammen (skylleluftrummet) med åbning mod skylleluftreceiveren og topdækket om foringen
    kasse(-hX, hX, Y_RAMME_TOP, Y_CYL_TOP - 40, Z_CYL - 30, Z_CYL, rammeM);
    kasse(-hX, hX, Y_RAMME_TOP, SKYLLE.y - 200, -Z_CYL, -Z_CYL + 30, rammeM);
    kasse(-hX, hX, SKYLLE.y + 200, Y_CYL_TOP - 40, -Z_CYL, -Z_CYL + 30, rammeM);
    const dæk = new T.Shape();
    dæk.moveTo(mm(-hX), mm(-Z_CYL));
    dæk.lineTo(mm(hX), mm(-Z_CYL));
    dæk.lineTo(mm(hX), mm(Z_CYL));
    dæk.lineTo(mm(-hX), mm(Z_CYL));
    dæk.holes.push(new T.Path().absarc(0, 0, mm(351), 0, 2 * Math.PI, true));
    opY(dæk, Y_CYL_TOP - 40, Y_CYL_TOP, rammeM);
    // Skylleluftreceiveren med stykket over til cylinderrammen
    langsX(ring(SKYLLE.z, SKYLLE.y, SKYLLE.r - 15, SKYLLE.r, 158, 202), -hX, hX, rammeM);
    kasse(-hX, hX, SKYLLE.y - 220, SKYLLE.y - 200, -810, -Z_CYL, rammeM);
    kasse(-hX, hX, SKYLLE.y + 200, SKYLLE.y + 220, -810, -Z_CYL, rammeM);

    // Foringen med skylleporte og kølekappen, dækslet og udstødsventilen
    drejY([[RB, 4050], [300, 4050], [300, Y_PORT[0]], [RB, Y_PORT[0]]], foringM);
    drejY([[RB, Y_PORT[1]], [300, Y_PORT[1]], [300, Y_CYL_TOP - 40], [350, Y_CYL_TOP - 40], [350, Y_DÆKSEL], [RB, Y_DÆKSEL]], foringM);
    for (let k = 0; k < 12; k++) {
      // Stængerne mellem portene (ingen i snittet)
      const v = ((15 + 30 * k) * Math.PI) / 180;
      const bar = kasse(-12, 12, Y_PORT[0], Y_PORT[1], RB + 1, 299, foringM, new T.Group());
      const g = new T.Group();
      g.rotation.y = -v + Math.PI / 2;
      g.add(bar);
      gruppe.add(g);
    }
    drejY([[360, Y_CYL_TOP], [R_DÆKSEL, Y_CYL_TOP], [R_DÆKSEL, Y_DÆKSEL], [360, Y_DÆKSEL]], dækselM); // kølekappen
    drejY([[180, Y_DÆKSEL], [R_DÆKSEL, Y_DÆKSEL], [R_DÆKSEL, Y_DÆKSEL_TOP], [180, Y_DÆKSEL_TOP]], dækselM); // dækslet
    drejY([[165.5, 6785], [180, 6785], [180, 6845], [165.5, 6845]], m.staalSnit); // ventilsædet (spindlens kant ligger an forneden)
    // Ventilhuset: ring med åbning mod udstødsrøret, massiv top med spindelføringen og luftfjederen
    drejY([[170, Y_DÆKSEL_TOP], [230, Y_DÆKSEL_TOP], [230, 7130], [170, 7130]], udstødM);
    const husRing = new T.Shape();
    husRing.absarc(0, 0, mm(230), (131 * Math.PI) / 180, ((360 + 49) * Math.PI) / 180, false);
    husRing.absarc(0, 0, mm(170), ((360 + 49) * Math.PI) / 180, (131 * Math.PI) / 180, true);
    husRing.closePath();
    opY(husRing, 7130, 7360, udstødM);
    drejY([[170, 7360], [230, 7360], [230, 7600], [170, 7600]], udstødM);
    drejY([[32, 7600], [230, 7600], [230, 7900], [32, 7900]], udstødM);
    drejY([[32, 7900], [150, 7900], [150, 8200], [32, 8200]], m.staalSnit); // luftfjeder og aktuator
    // Røret fra ventilhuset til udstødsreceiveren og receiveren med åbning
    kasse(-140, 140, 7130, 7150, -855, -175, udstødM);
    kasse(-140, 140, 7340, 7360, -965, -175, udstødM);
    for (const xs of [-140, 120]) kasse(xs, xs + 20, 7150, 7340, -910, -215, udstødM);
    langsX(ring(UDSTØD.z, UDSTØD.y, UDSTØD.r - 15, UDSTØD.r, 140, 170), -hX, hX, udstødM);
    // Brændselsventilerne (to, uden for snittet) stikker op over dækslet
    for (const s of [1, -1]) {
      const v = new T.Mesh(new T.CylinderGeometry(mm(35), mm(35), mm(450), 20), m.staal);
      v.position.set(mm(-160), mm(7200), mm(s * 300));
      gruppe.add(v);
    }

    // Turboladeren (hus og rotor med skovle) og ladeluftkøleren
    langsX(ring(TURBO.z, TURBO.y, TURBO.r - 120, TURBO.r), -hX, hX, udstødM);
    const rotor = new T.Group();
    rotor.position.set(0, mm(TURBO.y), mm(TURBO.z));
    gruppe.add(rotor);
    const nav = new T.Mesh(new T.CylinderGeometry(mm(140), mm(140), mm(600), 32), m.staalSnit);
    nav.rotation.z = Math.PI / 2;
    rotor.add(nav);
    for (let k = 0; k < 14; k++) {
      const g = new T.Group();
      g.rotation.x = (k * 2 * Math.PI) / 14;
      kasse(-250, 250, 130, 700, -12, 12, m.staalSnit, g);
      rotor.add(g);
    }
    const køler = poly([[KØLER.z0, KØLER.y0], [KØLER.z1, KØLER.y0], [KØLER.z1, KØLER.y1], [KØLER.z0, KØLER.y1]]);
    køler.holes.push(rektHul(KØLER.z0 + 20, KØLER.z1 - 20, KØLER.y0 + 20, KØLER.y1 - 20));
    langsX(køler, -hX, hX, rammeM);
    for (let i = 0; i < 7; i++) {
      for (let j = 0; j < 4; j++) {
        const z = KØLER.z0 + 140 + i * 165;
        const y = KØLER.y0 + 150 + j * 170;
        kasse(-hX + 20, hX - 20, y - 22, y + 22, z - 22, z + 22, m.bronze);
      }
    }

    // Drivværket: krumtapaksel, plejlstang og krydshoved med stempelstang og stempel
    const krumtap = new T.Group();
    gruppe.add(krumtap);
    const svingForm = () => {
      const R1 = 550;
      const R2 = 450;
      const θ = Math.asin((R1 - R2) / R_K);
      const f = new T.Shape();
      f.moveTo(mm(R1 * Math.cos(θ)), mm(R1 * Math.sin(θ)));
      f.absarc(0, 0, mm(R1), θ, Math.PI - θ, true);
      f.lineTo(mm(-R2 * Math.cos(θ)), mm(R_K + R2 * Math.sin(θ)));
      f.absarc(0, mm(R_K), mm(R2), Math.PI - θ, θ, true);
      f.closePath();
      return f;
    };
    for (const s of [1, -1]) {
      langsX(svingForm(), s > 0 ? 175 : -330, s > 0 ? 330 : -175, drivM, krumtap);
      langsX(ring(0, 0, 0.01, 325), s > 0 ? 330 : -hX, s > 0 ? hX : -330, drivM, krumtap);
    }
    langsX(ring(0, R_K, 0.01, 335), -175, 175, drivM, krumtap); // krumtappen
    const plejl = new T.Group();
    gruppe.add(plejl);
    langsX(ring(0, 0, 336, 430), -165, 165, drivM, plejl);
    langsX(poly([[-200, 440], [200, 440], [140, L_PLEJL - 330], [-140, L_PLEJL - 330]]), -110, 110, drivM, plejl);
    // Krydshovedlejet: åbent foroven, hvor stempelstangens fod står på tappen
    langsX(ring(0, L_PLEJL, 232, 360, 45, 135), -330, 330, drivM, plejl);
    const kh = new T.Group();
    gruppe.add(kh);
    langsX(ring(0, 0, 0.01, 230), -420, 420, drivM, kh);
    for (const s of [1, -1]) kasse(s > 0 ? 340 : -420, s > 0 ? 420 : -340, -300, 300, -455, 455, drivM, kh); // glideskoene
    const khLodret = new T.Group();
    khLodret.rotation.x = -Math.PI / 2;
    kh.add(khLodret);
    drejY([[0.01, 230], [180, 230], [180, 290], [0.01, 290]], drivM, khLodret); // stangens fod
    drejY([[0.01, 290], [110, 290], [110, KRONE_OVER_KH - 500], [0.01, KRONE_OVER_KH - 500]], drivM, khLodret);
    const kt = KRONE_OVER_KH;
    drejY([
      [0.01, kt - 500], [245, kt - 500], [245, kt - 300], [RB - 1, kt - 300], [RB - 1, kt - 200], [237, kt - 200], [237, kt - 180], [RB - 1, kt - 180],
      [RB - 1, kt - 160], [237, kt - 160], [237, kt - 140], [RB - 1, kt - 140], [RB - 1, kt - 120], [237, kt - 120], [237, kt - 100], [RB - 1, kt - 100],
      [RB - 1, kt - 80], [237, kt - 80], [237, kt - 60], [RB - 1, kt - 60], [RB - 1, kt - 20], [150, kt], [0.01, kt - 30],
    ], drivM, khLodret);
    for (const y of [kt - 200, kt - 160, kt - 120, kt - 80]) drejY([[237.5, y + 1], [RB - 0.5, y + 1], [RB - 0.5, y + 19], [237.5, y + 19]], m.staalSnit, khLodret);

    // Udstødsventilens spindel
    const ventil = new T.Group();
    gruppe.add(ventil);
    const vLodret = new T.Group();
    vLodret.rotation.x = -Math.PI / 2;
    ventil.add(vLodret);
    drejY([[0.01, 6760], [165, 6760], [165, 6785], [60, 6800], [30, 6830], [30, 8100], [0.01, 8100]], m.staalSnit, vLodret);

    // Strømmene: ladeluft fra kompressoren gennem køleren til receiveren og skylleluftrummet; skylning op gennem
    // cylinderen (kun mens portene er åbne); udstødsgas fra receiveren til turbinen
    const P = (pkt: number[][]) => pkt.map(([z, y]) => [mm(1), mm(y), mm(z)] as [number, number, number]);
    const luft = strømbånd(T, [P([
      [TURBO.z + 200, TURBO.y - 300], [-3000, 4900], [-2860, 3800], [-2860, 3250], [-2450, 3080], [-1950, 3420], [-1620, 4000], [SKYLLE.z, SKYLLE.y],
      [-880, SKYLLE.y], [-600, SKYLLE.y - 30], [-400, Y_PORT[0] - 60], [-330, Y_PORT[0] + PORT_H / 2],
    ])], { start: TRYKFARVER.lav, slut: TRYKFARVER.midt, radius: mm(45), fart: 0.25, antal: 24, opacitet: 0.85 });
    const skyl = strømbånd(T, [P([
      [-330, Y_PORT[0] + PORT_H / 2], [-200, Y_PORT[1] + 150], [-120, 5400], [-60, 6300], [0, 6700], [0, 6880], [-60, 7160], [-400, 7245], [-800, 7245], [-1200, 7080],
    ])], { start: TRYKFARVER.midt, slut: TRYKFARVER.høj, radius: mm(45), fart: 0.35, antal: 20, opacitet: 0.85 });
    const gas = strømbånd(T, [P([
      [UDSTØD.z, UDSTØD.y], [-1850, 6880], [-2300, 6560], [TURBO.z + 300, TURBO.y + 300], [TURBO.z, TURBO.y + 600], [TURBO.z - 200, 7300],
    ])], { start: TRYKFARVER.høj, slut: 0xd2453b, radius: mm(45), fart: 0.3, antal: 18, opacitet: 0.85 });
    gruppe.add(luft.gruppe, skyl.gruppe, gas.gruppe);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(-z));
    const ankre: Record<string, THREE.Vector3> = {
      tm_bundramme: p(0, -300, -1630),
      tm_oliebund: p(0, -1680, 0),
      tm_rammeboks: p(0, 2200, -(B2 / 2 - (2200 - Y_BUND_TOP) / (Y_RAMME_TOP - 40 - Y_BUND_TOP) * (B2 / 2 - Z_RAMME_TOP)) + 15),
      tm_foering: p(-300, 2000, -487),
      tm_krumtap: p(-175, 0, 0),
      tm_plejl: p(0, 0, 0),
      tm_krydshoved: p(0, 0, 0),
      tm_cylramme: p(0, 4600, Z_CYL - 15),
      tm_pakdaase: p(0, 3780, -200),
      tm_foring: p(0, 5000, -275),
      tm_stempel: p(0, 0, 0),
      tm_stang: p(0, 0, 0),
      tm_daeksel: p(0, 6900, -400),
      tm_udstoed: p(0, 7750, 200),
      tm_braendsel: p(-160, 7425, 300),
      tm_skyllerec: p(0, SKYLLE.y - SKYLLE.r + 7, SKYLLE.z),
      tm_koeler: p(0, KØLER.y0 + 10, -2860),
      tm_udstoedsrec: p(0, UDSTØD.y - UDSTØD.r + 7, UDSTØD.z),
      tm_turbo: p(0, TURBO.y - TURBO.r + 60, TURBO.z),
      tm_skylning: p(0, Y_PORT[0] + PORT_H / 2, -275),
      tm_totakt: p(0, 6100, 150),
      tm_sidekraft: p(-300, 2600, 487),
    };

    // Stillingen ved krumtapvinklen α (0 = stemplet i top)
    const stil = (α: number) => {
      krumtap.rotation.x = α;
      const zp = R_K * Math.sin(α);
      const yp = R_K * Math.cos(α);
      const yk = yp + Math.sqrt(L_PLEJL * L_PLEJL - zp * zp);
      plejl.position.set(0, mm(yp), mm(zp));
      plejl.rotation.x = Math.atan2(-zp, yk - yp);
      kh.position.y = mm(yk);
      const grad = ((((α * 180) / Math.PI) % 360) + 360) % 360;
      const [v0, v1] = UDSTØD_ÅBEN;
      const løft = grad > v0 && grad < v1 ? 110 * Math.sin((Math.PI * (grad - v0)) / (v1 - v0)) ** 2 : 0;
      ventil.position.y = mm(-løft);
      // Skylleluften gennem cylinderen kun, mens portene er afdækket
      const åbne = yk + KRONE_OVER_KH < Y_PORT[1];
      skyl.gruppe.scale.setScalar(åbne ? 1 : 1e-4);
      ankre.tm_plejl.set(0, mm((yp + yk) / 2), mm(-zp / 2));
      ankre.tm_krydshoved.set(0, mm(yk), 0);
      ankre.tm_stang.set(0, mm(yk + 1500), 0);
      ankre.tm_stempel.set(0, mm(yk + KRONE_OVER_KH - 250), mm(150));
    };
    stil(0);

    return {
      gruppe: rod,
      ankre,
      lagObjekter: { tryk: [luft.gruppe, skyl.gruppe, gas.gruppe] },
      kamera: { position: [3.4, 1.3, 1.3], mål: [0, 0.82, 0.28] },
      opdater(t) {
        stil(2 * Math.PI * OMDR_PR_S * t);
        rotor.rotation.x = 9 * t;
        luft.opdater(t);
        skyl.opdater(t);
        gas.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

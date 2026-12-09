// Ionbytter (blødgøringsanlæg) Pentair 5600SXT VT-17-01 med harpikstank 10 x 54 tommer og saltbeholder, tegnet efter
// Pentair's manual 4005293 Rev B: målskitsen og tabellen (højden A til styringens top, højden B, den samlede bredde,
// styringens bredde, saltbeholderens side og højde), styklisterne (styreventil med stempel, tætninger, injektor,
// flowbegrænsere for afløb og saltlage, saltventil, afløbsstuds, harpikstank, harpiks, stigrør, bypass, vandmåler,
// styring med motor, saltbeholder med saltbrønd), strømningsdiagrammerne (drift, returskyl, saltlage og langsom skyl,
// hurtig skyl, påfyldning af saltbeholderen) og ydelsesdatabladet (harpiksmængde, kapacitet, saltforbrug, grænser).
// Ventilens og styringens form, fordeleren, saltbrønden og saltbunken er antaget; det står i kilde.antaget.
// y er op fra gulvet, harpikstanken står ved x = z = 0 og saltbeholderen til højre; tankene er skåret op, hvor z > 0.
import type * as THREE from 'three';
import { drej, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

const TOMME = 25.4;
// Fra manualen (VT-17-01). Mål i mm.
const A_TOP = 1410; // til styringens top
const B_TANK = 1250; // tanken med ventilens anlæg
const BREDDE = 26 * TOMME; // harpikstank og saltbeholder side om side
const B_STYRING = 7.76 * TOMME;
const R_TANK = (10 * TOMME) / 2;
const SALT = { s: 14 * TOMME, h: 34 * TOMME };
const HARPIKS_L = 1.5 * 28.317; // liter
// Antaget
const GODS = 5;
const R_STIG = (1.05 * TOMME) / 2; // stigrørets ydre radius
const Y_HARPIKS = 10 + (HARPIKS_L / 1000 / (Math.PI * ((R_TANK - GODS) / 1000) ** 2)) * 1000;
const X_SALT = BREDDE - R_TANK - SALT.s / 2; // saltbeholderens midte
const BRØND = { x: X_SALT + SALT.s / 2 - 60, z: -SALT.s / 2 + 60, r: 45 };
const Y_LAGE = 230;

export const ionbytter: Komponent = {
  id: 'ionbytter',
  titel: 'Ionbytter',
  beskrivelse: 'Blødgøringsanlæg med ionbytter til kedelfødevand og brugsvand, skåret op. Det hårde vand løber ned gennem harpiksen, der bytter calcium og magnesium ud med natrium, og det bløde vand går op gennem stigrøret. Når harpiksen er brugt op, skyller styreventilen den baglæns, trækker saltlage igennem, skyller den ren og fylder saltbeholderen igen. Afspilningen viser trinene efter hinanden.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: '5600SXT Softener System, Operation Manual (VT-11-01, VT-17-01, VT-23-01)',
    udgiver: 'Pentair',
    udgave: '4005293 Rev B AP22',
    url: 'https://www.pentair.com/content/dam/extranet/web/nam/pentair/manuals/4005293-5600sxt-softener-system-iom.pdf',
    model: 'VT-17-01 med harpikstank 10 x 54 og saltbeholder 14 x 34',
    maal: [
      'Højden til styringens top og højden til ventilens anlæg, den samlede bredde og styringens bredde (målskitsen og tabellen)',
      'Harpikstankens diameter, harpiksmængden og saltbeholderens side og højde (tabellen, styklisten og ydelsesdatabladet)',
      'Delene: harpikstank, harpiks, stigrør, bypass, vandmåler, styreventil med stempel og tætninger, injektor, flowbegrænsere for afløb og saltlage, saltventil, afløbsstuds, styring med motor, saltbeholder og saltbrønd (styklisterne)',
      'Regenereringens trin med strømningsvejene og kapacitet, saltforbrug, driftstryk og temperatur (strømningsdiagrammerne og ydelsesdatabladet)',
    ],
    antaget: [
      'Tankens højde er sat til højden til ventilens anlæg i tabellen, ikke til tankens navn; harpikslagets højde er regnet ud fra harpiksmængden og tankens diameter, og lejets løft under returskyllet er antaget',
      'Styreventilens og styringens form er tegnet efter tegningerne uden indvendige mål; stemplet, tætningerne og injektoren er ikke tegnet indeni',
      'Godstykkelserne, bypassens og portenes mål, fordeleren, saltbrønden, saltbunken, lagens niveau og gulvafløbet er antaget; slangerne er tegnet gennemsigtige, så strømmen kan ses, og trinene er forkortet i afspilningen',
    ],
    stykliste: 'Styklisterne for styreventilen, anlægget og saltbeholderen i manualen',
  },
  dele: [
    { navn: 'Harpikstank', label: 'io_tank' },
    { navn: 'Ionbytterharpiks', label: 'io_harpiks' },
    { navn: 'Stigrør med fordeler', label: 'io_stigroer' },
    { navn: 'Styreventil med stempel, injektor og flowbegrænsere', label: 'io_ventil' },
    { navn: 'Styring med motor', label: 'io_styring' },
    { navn: 'Bypass med vandmåler', label: 'io_bypass' },
    { navn: 'Saltbeholder med saltbrønd og saltventil', label: 'io_saltbeholder' },
    { navn: 'Saltslange og afløbsslange', label: 'io_slanger' },
  ],
  labels: [
    { id: 'io_tank', lag: 'dele', gruppe: 'Anlæg', navn: 'Harpikstank', def: 'Tanken rummer harpiksen. Den må ikke vendes eller lægges ned, for så kan kuglerne komme op i ventilen.' },
    { id: 'io_harpiks', lag: 'dele', gruppe: 'Anlæg', navn: 'Ionbytterharpiks', def: 'Små plastkugler, der bærer natriumioner. Calcium og magnesium i det hårde vand bytter plads med natrium og bliver siddende, så vandet bliver blødt.' },
    { id: 'io_stigroer', lag: 'dele', gruppe: 'Anlæg', navn: 'Stigrør', def: 'Røret går fra ventilen ned til fordeleren i bunden. Under drift løber det bløde vand op gennem det; ved returskyllet går vandet den anden vej.' },
    { id: 'io_ventil', lag: 'dele', gruppe: 'Anlæg', navn: 'Styreventil', def: 'Et stempel i ventilen styrer, hvor vandet løber i hvert trin. Injektoren suger saltlage, og flowbegrænserne holder mængden til afløbet og saltbeholderen fast.' },
    { id: 'io_styring', lag: 'dele', gruppe: 'Anlæg', navn: 'Styring', def: 'Styringen med motor flytter stemplet. Den måler vandforbruget og regenererer, når den beregnede kapacitet er brugt.' },
    { id: 'io_bypass', lag: 'dele', gruppe: 'Anlæg', navn: 'Bypass', def: 'Med bypassen kan anlægget kobles fra, så vandet løber uden om. Vandmåleren i udløbet tæller forbruget.' },
    { id: 'io_saltbeholder', lag: 'dele', gruppe: 'Anlæg', navn: 'Saltbeholder', def: 'Beholderen med salt og vand laver saltlagen. Saltbrønden med saltventilen og luftstoppet styrer, hvor meget lage der suges og fyldes.' },
    { id: 'io_slanger', lag: 'dele', gruppe: 'Anlæg', navn: 'Slanger', def: 'Saltslangen forbinder ventilen med saltbrønden, og afløbsslangen fører skyllevandet til afløbet.' },
    { id: 'io_drift', lag: 'tryk', navn: 'Drift', def: 'Det hårde vand løber ned gennem harpiksen, og det bløde vand går op gennem stigrøret og ud.' },
    { id: 'io_returskyl', lag: 'tryk', navn: 'Returskyl', def: 'Vandet går ned gennem stigrøret og op gennem harpiksen, der løftes og løsnes, og snavset skylles til afløbet.' },
    { id: 'io_lage', lag: 'tryk', navn: 'Saltlage og langsom skyl', def: 'Injektoren suger saltlage fra saltbrønden ned gennem harpiksen. Natrium skubber calcium og magnesium af kuglerne, og de skylles langsomt til afløbet.' },
    { id: 'io_skyl', lag: 'tryk', navn: 'Hurtig skyl', def: 'Vandet skyller hurtigt ned gennem harpiksen og pakker lejet, så den sidste lage kommer ud til afløbet.' },
    { id: 'io_paafyld', lag: 'tryk', navn: 'Påfyldning', def: 'Til sidst fylder ventilen vand i saltbeholderen, så der er lage til næste regenerering.' },
    { id: 'io_kapacitet', lag: 'effekt', navn: 'Kapacitet', def: 'Hvor meget hårdhed harpiksen kan fjerne mellem to regenereringer. Mere salt pr. regenerering giver større kapacitet, men mindre hårdhed pr. kilo salt.' },
    { id: 'io_haardhed', lag: 'effekt', navn: 'Hårdhed', symbol: '°dH', def: 'Indholdet af calcium og magnesium i vandet. Fødevand til en kedel skal være blødt, så der ikke sætter sig kedelsten.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 190; // 1 enhed = 190 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const std = (farve: number, metal = 0.2, ru = 0.6, klip = true, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, metalness: metal, roughness: ru, side: T.DoubleSide, clippingPlanes: klip ? snit : [], ...ekstra });
    const komposit = std(0x2a2d31, 0.1, 0.5);
    const harpiks = std(0xb7792f, 0.0, 0.7);
    const pvc = std(0xd9d6cf, 0.0, 0.5);
    const grå = std(0x5d636b, 0.2, 0.5, false);
    const mørk = std(0x2b2f34, 0.1, 0.6, false);
    const saltBeh = std(0x3a3d42, 0.05, 0.6);
    const saltMat = std(0xf3f1ea, 0.0, 0.9);
    const lageMat = std(0x8fc8f0, 0.0, 0.2, true, { transparent: true, opacity: 0.45, depthWrite: false });
    const slangeMat = std(0xe8f4ff, 0.0, 0.2, false, { transparent: true, opacity: 0.35, depthWrite: false });
    const gruppe = new T.Group();

    const omY = (profil: [number, number][], mat: THREE.Material, far: THREE.Object3D = gruppe, x = 0, z = 0) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.position.set(mm(x), 0, mm(z));
      g.add(drej(T, mmP(profil), mat, { segmenter: 64 }));
      far.add(g);
      return g;
    };
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), mat);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      far.add(me);
      return me;
    };
    const slange = (pkt: number[][], r: number) => {
      const kurve = new T.CatmullRomCurve3(pkt.map(([x, y, z]) => new T.Vector3(mm(x), mm(y), mm(z))));
      const me = new T.Mesh(new T.TubeGeometry(kurve, 64, mm(r), 12, false), slangeMat);
      me.userData.åben = true;
      gruppe.add(me);
    };

    // Harpikstanken med hvælvet bund og top og halsen til ventilen
    const H_CYL0 = 60;
    const H_CYL1 = B_TANK - 75;
    const ri = R_TANK - GODS;
    const tank: [number, number][] = [];
    for (let i = 0; i <= 10; i++) {
      const θ = (i / 10) * (Math.PI / 2);
      tank.push([Math.max(0.01, R_TANK * Math.sin(θ)), H_CYL0 * (1 - Math.cos(θ))]);
    }
    const φMax = Math.acos(45 / R_TANK);
    for (let i = 0; i <= 10; i++) {
      const φ = (i / 10) * φMax;
      tank.push([R_TANK * Math.cos(φ), H_CYL1 + 60 * Math.sin(φ)]);
    }
    tank.push([45, B_TANK], [40, B_TANK]);
    const φMaxI = Math.acos(40 / ri);
    for (let i = 10; i >= 0; i--) {
      const φ = (i / 10) * φMaxI;
      tank.push([ri * Math.cos(φ), H_CYL1 + (60 - GODS) * Math.sin(φ)]);
    }
    for (let i = 10; i >= 0; i--) {
      const θ = (i / 10) * (Math.PI / 2);
      tank.push([Math.max(0.01, ri * Math.sin(θ)), GODS + (H_CYL0 - GODS) * (1 - Math.cos(θ))]);
    }
    omY(tank, komposit);
    // Harpikslaget med kugler på snittet; det løftes under returskyllet
    const leje = new T.Group();
    gruppe.add(leje);
    const lejeProfil: [number, number][] = [];
    for (let i = 0; i <= 10; i++) {
      const θ = (i / 10) * (Math.PI / 2);
      lejeProfil.push([Math.max(0.01, (ri - 1) * Math.sin(θ)), GODS + 1 + (H_CYL0 - GODS) * (1 - Math.cos(θ))]);
    }
    lejeProfil.push([ri - 1, Y_HARPIKS], [R_STIG + 1, Y_HARPIKS], [R_STIG + 1, 71], [33, 71], [33, 14], [0.01, 14]); // uden om stigrøret og fordeleren
    omY(lejeProfil, harpiks, leje);
    const ANTAL = 700;
    const kugler = new T.InstancedMesh(new T.SphereGeometry(mm(4), 8, 6), std(0xd99a45, 0.0, 0.5, false), ANTAL);
    const dummy = new T.Object3D();
    let frø = 7;
    const tilf = () => {
      frø = (frø * 16807) % 2147483647;
      return frø / 2147483647;
    };
    for (let i = 0; i < ANTAL; i++) {
      let x = 0;
      do x = (tilf() * 2 - 1) * (ri - 6);
      while (Math.abs(x) < R_STIG + 4);
      const y = 80 + tilf() * (Y_HARPIKS - 90);
      dummy.position.set(mm(x), mm(y), mm(1));
      dummy.updateMatrix();
      kugler.setMatrixAt(i, dummy.matrix);
    }
    leje.add(kugler);
    // Stigrøret med fordeleren i bunden og den øverste si i ventilens fod
    omY([[R_STIG - 2.5, 30], [R_STIG, 30], [R_STIG, B_TANK + 20], [R_STIG - 2.5, B_TANK + 20]], pvc);
    omY([[R_STIG, 15], [32, 15], [32, 70], [R_STIG, 70]], pvc);
    omY([[R_STIG, B_TANK - 30], [34, B_TANK - 30], [38, B_TANK], [R_STIG, B_TANK]], pvc);

    // Styreventilen, styringen med motor, bypass med vandmåler og afløbsstudsen
    const Y_V = B_TANK;
    kasse(-70, 70, Y_V, Y_V + 70, -45, 45, grå);
    const styring = new T.Shape();
    const [sx0, sx1, sy0, sy1] = [-B_STYRING / 2, B_STYRING / 2, Y_V + 60, A_TOP];
    styring.moveTo(mm(sx0 + 20), mm(sy0));
    styring.lineTo(mm(sx1 - 20), mm(sy0));
    styring.quadraticCurveTo(mm(sx1), mm(sy0), mm(sx1), mm(sy0 + 20));
    styring.lineTo(mm(sx1), mm(sy1 - 20));
    styring.quadraticCurveTo(mm(sx1), mm(sy1), mm(sx1 - 20), mm(sy1));
    styring.lineTo(mm(sx0 + 20), mm(sy1));
    styring.quadraticCurveTo(mm(sx0), mm(sy1), mm(sx0), mm(sy1 - 20));
    styring.lineTo(mm(sx0), mm(sy0 + 20));
    styring.quadraticCurveTo(mm(sx0), mm(sy0), mm(sx0 + 20), mm(sy0));
    const styringMe = new T.Mesh(new T.ExtrudeGeometry(styring, { depth: mm(110), bevelEnabled: false, curveSegments: 8 }), mørk);
    styringMe.position.z = mm(-45);
    gruppe.add(styringMe);
    kasse(-40, 40, Y_V + 95, Y_V + 130, 65, 66, std(0x8fb3c8, 0.1, 0.2, false, { emissive: 0x1d3a4a })); // displayet
    kasse(-60, 60, Y_V + 10, Y_V + 55, -110, -45, grå); // bypassen bag på ventilen
    for (const x of [-35, 35]) {
      const port = new T.Mesh(new T.CylinderGeometry(mm(17), mm(17), mm(x > 0 ? 30 : 60), 20), grå);
      port.rotation.x = Math.PI / 2;
      port.position.set(mm(x), mm(Y_V + 32), mm(x > 0 ? -155 : -140)); // udløbet går gennem vandmåleren
      gruppe.add(port);
    }
    const måler = new T.Mesh(new T.CylinderGeometry(mm(20), mm(20), mm(30), 20), mørk);
    måler.rotation.x = Math.PI / 2;
    måler.position.set(mm(35), mm(Y_V + 32), mm(-125));
    gruppe.add(måler);
    const afløb = new T.Mesh(new T.CylinderGeometry(mm(8), mm(8), mm(30), 12), grå);
    afløb.rotation.z = Math.PI / 2;
    afløb.position.set(mm(-85), mm(Y_V + 40), 0);
    gruppe.add(afløb);
    const saltStuds = new T.Mesh(new T.CylinderGeometry(mm(6), mm(6), mm(30), 12), grå);
    saltStuds.rotation.z = Math.PI / 2;
    saltStuds.position.set(mm(85), mm(Y_V + 30), 0);
    gruppe.add(saltStuds);

    // Saltbeholderen med låg, saltbrønden med saltventil og luftstop, saltet og lagen
    const [bx0, bx1, bz0, bz1] = [X_SALT - SALT.s / 2, X_SALT + SALT.s / 2, -SALT.s / 2, SALT.s / 2];
    kasse(bx0, bx1, 0, GODS, bz0, bz1, saltBeh);
    kasse(bx0, bx0 + GODS, GODS, SALT.h, bz0, bz1, saltBeh);
    kasse(bx1 - GODS, bx1, GODS, SALT.h, bz0, bz1, saltBeh);
    kasse(bx0 + GODS, bx1 - GODS, GODS, SALT.h, bz0, bz0 + GODS, saltBeh);
    kasse(bx0 + GODS, bx1 - GODS, GODS, SALT.h, bz1 - GODS, bz1, saltBeh);
    kasse(bx0, bx1, SALT.h, SALT.h + 15, bz0, bz1, saltBeh); // låget
    omY([[BRØND.r - 3, GODS], [BRØND.r, GODS], [BRØND.r, SALT.h - 5], [BRØND.r - 3, SALT.h - 5]], pvc, gruppe, BRØND.x, BRØND.z);
    omY([[0.01, GODS], [14, GODS], [14, 65], [0.01, 65]], std(0x6d737b, 0.3, 0.5), gruppe, BRØND.x, BRØND.z); // saltventilen med luftstoppet i bunden af brønden
    const saltForm = new T.Shape();
    saltForm.moveTo(mm(bx0 + GODS), mm(GODS));
    saltForm.lineTo(mm(BRØND.x - BRØND.r - 10), mm(GODS));
    saltForm.lineTo(mm(BRØND.x - BRØND.r - 10), mm(380));
    saltForm.quadraticCurveTo(mm(X_SALT - 40), mm(500), mm(bx0 + GODS), mm(470));
    const salt = new T.Mesh(new T.ExtrudeGeometry(saltForm, { depth: mm(SALT.s - 2 * GODS), bevelEnabled: false }), saltMat);
    salt.position.z = mm(bz0 + GODS);
    gruppe.add(salt);
    const lage = kasse(BRØND.x - BRØND.r - 10, bx1 - GODS, GODS, Y_LAGE, bz0 + GODS, bz1 - GODS, lageMat);
    lage.userData.åben = true;

    // Slangerne (gennemsigtige): afløbsslangen fra ventilen til gulvafløbet og saltslangen til saltbrønden
    const afløbsSlange = [[-100, Y_V + 40, 0], [-170, Y_V + 30, 0], [-250, Y_V - 150, 0], [-260, 400, 0], [-260, 40, 0]];
    slange(afløbsSlange, 8);
    omY([[18, 0], [25, 0], [25, 90], [18, 90]], grå, gruppe, -260, 0); // gulvafløbets standrør
    const saltSlange = [[100, Y_V + 30, 0], [170, Y_V + 20, 0], [BRØND.x - 60, SALT.h + 160, BRØND.z / 2], [BRØND.x, SALT.h + 40, BRØND.z], [BRØND.x, SALT.h - 10, BRØND.z]];
    slange(saltSlange, 6);

    // Strømmene for hvert trin (laget "tryk"); afspilningen går gennem drift, returskyl, saltlage, hurtig skyl og påfyldning
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const ind = [[-35, Y_V + 32, -260], [-35, Y_V + 32, -120]];
    const ud = [[35, Y_V + 32, -120], [35, Y_V + 32, -260]];
    const nedHarpiks = [[-60, B_TANK - 40, 3], [-75, 1000, 3], [-70, 500, 3], [-35, 120, 3], [0, 45, 3]];
    const opStig = [[0, 300, 3], [0, 900, 3], [0, B_TANK - 10, 3]];
    const tilAfløb = [[-100, Y_V + 40, 0], [-170, Y_V + 30, 0], [-250, Y_V - 150, 0], [-260, 400, 0], [-260, 40, 0]];
    const opBrønd = [[BRØND.x, 60, BRØND.z], [BRØND.x, SALT.h - 10, BRØND.z], [BRØND.x, SALT.h + 40, BRØND.z], [BRØND.x - 60, SALT.h + 160, BRØND.z / 2], [170, Y_V + 20, 0], [100, Y_V + 30, 0]];
    const bånd = (kurver: number[][][], start: number, slut: number) => {
      const b = strømbånd(T, kurver.map(P), { start, slut, radius: mm(6), fart: 0.35, antal: 10, opacitet: 0.9 });
      return b;
    };
    const drift = bånd([[...ind, ...nedHarpiks, ...opStig, ...ud]], TRYKFARVER.midt, 0x7fd6ff);
    const returskyl = bånd([[...ind, [0, B_TANK - 10, 3], [0, 600, 3], [0, 50, 3], [-45, 130, 3], [-75, 600, 3], [-60, B_TANK - 40, 3], ...tilAfløb]], TRYKFARVER.midt, 0x9b7b5a);
    const lageBånd = bånd([opBrønd, [...ind, ...nedHarpiks, ...opStig, ...tilAfløb]], 0x8fc8f0, 0x9b7b5a); // injektoren drives af indløbsvandet
    const skyl = bånd([[...ind, ...nedHarpiks, ...opStig, ...tilAfløb]], TRYKFARVER.midt, 0x7fd6ff);
    const påfyld = bånd([[...ind, [100, Y_V + 30, 0], [170, Y_V + 20, 0], [BRØND.x - 60, SALT.h + 160, BRØND.z / 2], [BRØND.x, SALT.h + 40, BRØND.z], [BRØND.x, 80, BRØND.z], [BRØND.x - 80, 60, BRØND.z + 40]]], TRYKFARVER.midt, 0x8fc8f0);
    const trin = [
      { b: drift, t: 7 },
      { b: returskyl, t: 5 },
      { b: lageBånd, t: 6 },
      { b: skyl, t: 4 },
      { b: påfyld, t: 4 },
    ];
    const PERIODE = trin.reduce((s, x) => s + x.t, 0);
    const strømLag = new T.Group();
    for (const { b } of trin) strømLag.add(b.gruppe);
    gruppe.add(strømLag);
    const stil = (t: number) => {
      let f = ((t % PERIODE) + PERIODE) % PERIODE;
      for (const x of trin) {
        x.b.gruppe.visible = f >= 0 && f < x.t;
        f -= x.t;
      }
      const iReturskyl = returskyl.gruppe.visible;
      leje.scale.y = iReturskyl ? 1.12 : 1;
    };
    stil(0);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        io_tank: p(-R_TANK + GODS / 2, 700, 0),
        io_harpiks: p(-60, 500, 1),
        io_stigroer: p(R_STIG - 1.25, 1050, 0),
        io_ventil: p(-70, Y_V + 35, 30),
        io_styring: p(B_STYRING / 2, A_TOP - 50, 20),
        io_bypass: p(-60, Y_V + 32, -80),
        io_saltbeholder: p(bx0 + GODS / 2, 650, 0),
        io_slanger: p(-250, Y_V - 150, 0),
        io_drift: p(-70, 800, 3),
        io_returskyl: p(0, 700, 3),
        io_lage: p(BRØND.x, 120, BRØND.z),
        io_skyl: p(-260, 300, 0),
        io_paafyld: p(BRØND.x - 60, SALT.h + 160, BRØND.z / 2),
        io_kapacitet: p(40, Y_HARPIKS, 1),
        io_haardhed: p(-35, Y_V + 49, -170),
      },
      lagObjekter: { tryk: [strømLag] },
      kamera: { position: [3.8, 7.6, 12.8], mål: [0.9, 4.0, 0] },
      opdater(t) {
        stil(t);
        for (const { b } of trin) b.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(-35, Y_V + 32, -170), retning: new T.Vector3(0, 0, -1), dn: 25 },
        ud: { punkt: p(35, Y_V + 32, -170), retning: new T.Vector3(0, 0, -1), dn: 25 },
      },
    };
  },
};

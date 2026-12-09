// Gearmotor med bremse Bonfiglioli C 22 2 med motor M1 og jævnstrømsbremse FD, tegnet efter Bonfigliolis katalog
// "Industrial gearmotors and gearboxes, series C, A, F, S" (BR_CAT_CAFS_STD_ENG R11): målskemaet for C 22 med motor
// (udgangsaksel, akselhøjde, gearhusets bredde og højde, fødder, motorens diameter, længde med og uden bremse, højde til
// klemkassen og udløserarmen), beskrivelsen af serien (hus af aluminium, tandhjul af hærdet stål) og afsnittet om
// bremsemotorer (bremseskive, nav, trykplade, spole, endeskjold, fjedre, fejlsikker funktion, manuel udløser,
// ensretter i klemkassen, bremsemoment). Gearets dele er fra reservedelslisten for C-serien (bilaget). Tandhjulenes
// størrelser, akseafstanden og motorens og bremsens indre mål er antaget efter tegningerne.
// x er akslen med udgangsakslen mod −x (x = 0 ved gearhusets forside), y er op med y = 0 under fødderne, og forsiden
// (z > 0) er skåret væk.
import type * as THREE from 'three';
import { drej } from './dele';
import type { Komponent, Model } from './typer';

// Fra målskemaet (C 22 2 ... M1, fodversion). Mål i mm.
const D_UD = 25; // udgangsakslens diameter
const E_UD = 50; // udgangsakslens længde
const H = 100; // akselhøjde
const B_HUS = 110; // gearhusets bredde
const H_HUS = 166; // gearhusets højde
const L_FOD = 137;
const B_FOD = 155;
const T_FOD = 17;
const AC = 138; // motorens diameter
const L_UDEN = 428; // længde uden bremse
const LF = 489; // længde med bremse
const AD = 135; // fra aksen til klemkassens top (med bremse)
const R_ARM = 103; // fra aksen til udløserarmens top
// Antaget: to trin med samme akseafstand, så motor- og udgangsakslen ligger på linje
const A_MELLEM = 42;
const Y_MELLEM = H - A_MELLEM;
const TRIN1: [number, number, number] = [12, 44, 1.5]; // pinion, hjul, modul
const TRIN2: [number, number, number] = [12, 30, 2];
const MIDT = 220;
const SYKLUS = 12;
const KØRSEL = 8;

export const gearmotor: Komponent = {
  id: 'gearmotor',
  titel: 'Gearmotor',
  beskrivelse: 'Gearmotor med bremse, skåret op på langs. Motoren driver et gear med to trin skråtandede hjul, så udgangsakslen drejer langsomt med stort moment. Bag motoren sidder en fjederbremse: når spolen får strøm, trækker den ankerpladen til sig, og bremseskiven kan dreje frit. Forsvinder strømmen, presser fjedrene pladen mod skiven, og motoren bremses.',
  fag: 'Elektriske maskiner',
  kilde: {
    titel: 'Industrial gearmotors and gearboxes, series C, A, F, S',
    udgiver: 'Bonfiglioli',
    udgave: 'BR_CAT_CAFS_STD_ENG R11',
    url: 'https://www.bonfiglioli.com/_default_upload_bucket/BR_CAT_CAFS_STD_ENG_R11_1_1.pdf',
    model: 'C 22 2 med motor M1 og FD-bremse, fodversion',
    maal: [
      'Udgangsakslens diameter og længde, akselhøjden, gearhusets bredde og højde, fødderne og deres huller, motorens diameter, længden med og uden bremse og højden til klemkassen og udløserarmen (målskemaet for gearet med motor)',
      'Bremsens opbygning med bremseskive, nav, trykplade, spole, endeskjold og fjedre, at den holder, når strømmen forsvinder, den manuelle udløser, ensretteren i klemkassen og bremsemomentet (afsnittet om bremsemotorer)',
      'Hus af aluminium i denne størrelse og tandhjul af hærdet stål (beskrivelsen af serien)',
      'Gearets dele og lejernes og tætningernes størrelser (bilaget)',
    ],
    antaget: [
      'Tandhjulenes diametre og antal tænder, akseafstanden og dermed udvekslingen er antaget, og tænderne er tegnet lige',
      'Motorens indre, bremsens mål og placeringen af klemkasse, fjedre og udløserarm er antaget efter tegningerne',
      'Bremsens luftspalte er vist større, end den er',
    ],
    stykliste: 'Målskemaet og beskrivelsen i kataloget og reservedelslisten',
    bilag: [
      {
        titel: 'C Series spare parts list',
        udgiver: 'Bonfiglioli',
        udgave: 'BR_SPR_C_STD R03',
        url: 'https://www.bonfiglioli.com/_default_upload_bucket/BR_SPR_C_STD_I-UK-F-DE-E_R03_0.pdf',
        brugtTil: 'Gearets dele: hus, aksler, tandhjul, pinioner, lejer og tætninger',
      },
    ],
  },
  dele: [
    { navn: 'Gearhus', label: 'gm_gearhus' },
    { navn: 'Udgangsaksel', label: 'gm_udgangsaksel' },
    { navn: 'Tandhjul og pinioner', label: 'gm_tandhjul' },
    { navn: 'Mellemaksel', label: 'gm_mellemaksel' },
    { navn: 'Lejer', label: 'gm_lejer' },
    { navn: 'Akseltætning', label: 'gm_taetning' },
    { navn: 'Fødder', label: 'gm_fod' },
    { navn: 'Motor', label: 'gm_motor' },
    { navn: 'Bremseskive', label: 'gm_bremseskive' },
    { navn: 'Trykplade', label: 'gm_trykplade' },
    { navn: 'Bremsespole', label: 'gm_spole' },
    { navn: 'Bremsefjedre', label: 'gm_fjedre' },
    { navn: 'Manuel udløser', label: 'gm_udloeser' },
    { navn: 'Klemkasse med ensretter', label: 'gm_klemkasse' },
    { navn: 'Ventilator', label: 'gm_ventilator' },
  ],
  labels: [
    { id: 'gm_gearhus', lag: 'dele', gruppe: 'Gear', navn: 'Gearhus', def: 'Huset er af aluminium i denne størrelse. Motoren er bygget direkte på huset.' },
    { id: 'gm_udgangsaksel', lag: 'dele', gruppe: 'Gear', navn: 'Udgangsaksel', def: 'Udgangsakslen ligger på linje med motorakslen. Den er af stål og har en kile.' },
    { id: 'gm_tandhjul', lag: 'dele', gruppe: 'Gear', navn: 'Tandhjul', def: 'To trin med skråtandede hjul af hærdet stål. Hvert trin sænker omdrejningstallet og øger momentet.' },
    { id: 'gm_mellemaksel', lag: 'dele', gruppe: 'Gear', navn: 'Mellemaksel', def: 'Mellemakslen bærer det store hjul fra første trin og pinionen til andet trin.' },
    { id: 'gm_lejer', lag: 'dele', gruppe: 'Gear', navn: 'Lejer', def: 'Kuglelejer og et rullelejer bærer akslerne i huset.' },
    { id: 'gm_taetning', lag: 'dele', gruppe: 'Gear', navn: 'Akseltætning', def: 'En læbetætning ved udgangsakslen holder olien inde i gearet.' },
    { id: 'gm_fod', lag: 'dele', gruppe: 'Gear', navn: 'Fod', def: 'Gearmotoren står på fødder under gearhuset.' },
    { id: 'gm_motor', lag: 'dele', gruppe: 'Bremsemotor', navn: 'Motor', def: 'En asynkronmotor bygget sammen med gearet. Motorakslen bærer den første pinion direkte.' },
    { id: 'gm_bremseskive', lag: 'dele', gruppe: 'Bremsemotor', navn: 'Bremseskive', def: 'Stålskiven med friktionsbelægning på begge sider glider på et nav på motorakslen og drejer med akslen.' },
    { id: 'gm_trykplade', lag: 'dele', gruppe: 'Bremsemotor', navn: 'Trykplade', def: 'Pladen presser bremseskiven mod motorens endeskjold, når spolen er uden strøm.' },
    { id: 'gm_spole', lag: 'dele', gruppe: 'Bremsemotor', navn: 'Bremsespole', def: 'Når spolen får jævnstrøm, trækker den trykpladen til sig, og bremsen slipper.' },
    { id: 'gm_fjedre', lag: 'dele', gruppe: 'Bremsemotor', navn: 'Bremsefjedre', def: 'Fjedrene bremser motoren, når strømmen forsvinder, så bremsen også holder ved strømsvigt.' },
    { id: 'gm_udloeser', lag: 'dele', gruppe: 'Bremsemotor', navn: 'Udløser', def: 'Med armen kan bremsen løsnes med hånden, fx før eftersyn. En fjeder fører armen tilbage.' },
    { id: 'gm_klemkasse', lag: 'dele', gruppe: 'Bremsemotor', navn: 'Klemkasse', def: 'Ensretteren i klemkassen giver bremsespolen jævnstrøm fra nettet.' },
    { id: 'gm_ventilator', lag: 'dele', gruppe: 'Bremsemotor', navn: 'Ventilator', def: 'Ventilatoren bag bremsen køler motoren under skærmen.' },
    { id: 'gm_udveksling', lag: 'effekt', navn: 'Udveksling', symbol: 'i', def: 'Forholdet mellem motorens og udgangsakslens omdrejningstal. Det er produktet af de to trins udvekslinger.' },
    { id: 'gm_moment', lag: 'effekt', navn: 'Udgangsmoment', symbol: 'M₂', enhed: 'Nm', def: 'Momentet på udgangsakslen er motorens moment gange udvekslingen og virkningsgraden.' },
    { id: 'gm_bremsemoment', lag: 'effekt', navn: 'Bremsemoment', symbol: 'M_b', enhed: 'Nm', def: 'Kataloget sætter normalt bremsemomentet til omkring det dobbelte af motorens mærkemoment. Det kan ændres med fjedrene.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 78; // 1 enhed = 78 mm
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const std = (farve: number, metal = 0.4, ru = 0.5, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, metalness: metal, roughness: ru, side: T.DoubleSide, clippingPlanes: snit, ...ekstra });
    const alu = std(0xb9c3cc, 0.5, 0.4);
    const motorHus = std(0x4f6f8f, 0.4, 0.5);
    const stål = std(0xc3c9d0, 0.6, 0.3);
    const tand = std(0x9aa3ad, 0.6, 0.35);
    const lejeMat = std(0x7d8792, 0.5, 0.4);
    const kugler = std(0x30343a, 0.5, 0.4);
    const gummi = std(0x5a2f2a, 0.1, 0.8);
    const kobber = std(0xb8733e, 0.6, 0.4);
    const blik = std(0x50565e, 0.5, 0.45);
    const aluRing = std(0xd0d6dc, 0.5, 0.4);
    const belægning = std(0x6b4a2e, 0.1, 0.9);
    const spoleMat = std(0xb8733e, 0.6, 0.4, { emissive: 0xff7a1a, emissiveIntensity: 0 });
    const plast = std(0x23272c, 0.1, 0.6);
    const gruppe = new T.Group();
    const g = new T.Group();
    g.position.x = mm(-MIDT);
    gruppe.add(g);
    // Drejede dele om en akse langs x i højden y
    const akse = (y: number, far: THREE.Object3D = g) => {
      const a = new T.Group();
      a.rotation.y = Math.PI / 2;
      a.position.y = mm(y);
      far.add(a);
      return a;
    };
    const dr = (far: THREE.Object3D, pkt: [number, number][], mat: THREE.Material) =>
      far.add(drej(T, pkt.map(([a, r]) => [mm(r), mm(a)] as [number, number]), mat, { segmenter: 48 }));
    const ring = (far: THREE.Object3D, a0: number, a1: number, r0: number, r1: number, mat: THREE.Material) => dr(far, [[a0, r0], [a0, r1], [a1, r1], [a1, r0]], mat);
    const leje = (far: THREE.Object3D, a0: number, a1: number, d: number, Dy: number) => {
      const t = (Dy - d) / 2;
      ring(far, a0, a1, d / 2, d / 2 + t * 0.3, lejeMat);
      ring(far, a0, a1, Dy / 2 - t * 0.3, Dy / 2, lejeMat);
      ring(far, a0 + 1, a1 - 1, d / 2 + t * 0.3, Dy / 2 - t * 0.3, kugler);
    };
    // Plade langs x: formen i tværsnittet (u, v) = (−z, y)
    const v2 = (pkt: [number, number][]) => pkt.map(([u, w]) => new T.Vector2(mm(u), mm(w)));
    const cirkel = (cu: number, cv: number, r: number, n = 48) =>
      Array.from({ length: n }, (_, i) => [cu + r * Math.cos((-2 * Math.PI * i) / n), cv + r * Math.sin((-2 * Math.PI * i) / n)] as [number, number]);
    const plade = (ydre: [number, number][], huller: [number, number][][], x0: number, x1: number, mat: THREE.Material, far: THREE.Object3D = g) => {
      const f = new T.Shape(v2(ydre));
      for (const h of huller) f.holes.push(new T.Path(v2(h)));
      const me = new T.Mesh(new T.ExtrudeGeometry(f, { depth: mm(x1 - x0), bevelEnabled: false, curveSegments: 32 }), mat);
      me.rotation.y = Math.PI / 2;
      me.position.x = mm(x0);
      far.add(me);
      return me;
    };
    const rekt = (u0: number, u1: number, v0: number, v1: number): [number, number][] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), mat);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      g.add(me);
      return me;
    };
    // Tandhjul langs x om aksens centrum (lige tænder), med boring
    const tandhjul = (far: THREE.Object3D, z: number, m: number, x0: number, x1: number, rBoring: number) => {
      const r = (m * z) / 2;
      const ra = r + m;
      const rf = r - 1.25 * m;
      const pkt: [number, number][] = [];
      for (let k = 0; k < z; k++) {
        const φ = (2 * Math.PI * k) / z;
        const d = Math.PI / z;
        pkt.push([rf * Math.cos(φ - 0.55 * d), rf * Math.sin(φ - 0.55 * d)], [ra * Math.cos(φ - 0.25 * d), ra * Math.sin(φ - 0.25 * d)], [ra * Math.cos(φ + 0.25 * d), ra * Math.sin(φ + 0.25 * d)], [rf * Math.cos(φ + 0.55 * d), rf * Math.sin(φ + 0.55 * d)]);
      }
      return plade(pkt, rBoring > 0 ? [cirkel(0, 0, rBoring)] : [], x0, x1, tand, far);
    };

    // Gearhuset: forvæg med lejesæder, sidevæg, top, bund, mellemvæg og bagvæg; fødderne under
    const hb = B_HUS / 2;
    plade(rekt(-hb, hb, T_FOD, H_HUS), [cirkel(0, H, 31), cirkel(0, Y_MELLEM, 21)], 0, 30, alu);
    kasse(30, 140, T_FOD, H_HUS, -hb, -hb + 6, alu);
    kasse(30, 140, H_HUS - 6, H_HUS, -hb, hb, alu);
    kasse(30, 140, T_FOD, T_FOD + 4, -hb, hb, alu);
    plade(rekt(-hb + 6, hb, 75, H_HUS - 6), [cirkel(0, H, 17.5)], 84, 96, alu); // mellemvæg med sæde for udgangsakslens bageste leje
    plade(rekt(-hb, hb, T_FOD, H_HUS), [cirkel(0, H, 20), cirkel(0, Y_MELLEM, 18.5)], 140, 152, alu);
    kasse(0, L_FOD, 0, T_FOD, -B_FOD / 2, B_FOD / 2, alu);
    // Udgangsakslen med kile, hjul fra andet trin, lejer og tætning
    const udAkse = akse(H);
    const udDrej = new T.Group();
    udAkse.add(udDrej);
    dr(udDrej, [[-E_UD, 0], [-E_UD, D_UD / 2], [0, D_UD / 2], [0, 17.5], [7, 17.5], [7, 15], [80, 15], [80, 7.5], [95, 7.5], [95, 0]], stål); // løbeflade for tætningen yderst
    const kile = new T.Mesh(new T.BoxGeometry(mm(8), mm(5), mm(40)), stål);
    kile.position.set(0, mm(D_UD / 2 + 1.5), mm(-E_UD + 5 + 20));
    udDrej.add(kile);
    const udHjul = new T.Group();
    udHjul.rotation.y = -Math.PI / 2; // tilbage til g's akser, så tandhjulet kan trækkes ud langs x
    udDrej.add(udHjul);
    tandhjul(udHjul, TRIN2[1], TRIN2[2], 58, 78, 15);
    ring(udAkse, 0, 7, 17.5, 31, gummi);
    leje(udAkse, 8, 24, 30, 62);
    leje(udAkse, 85, 95, 15, 35);
    // Mellemakslen med pinion til andet trin og hjul fra første trin
    const mAkse = akse(Y_MELLEM);
    const mDrej = new T.Group();
    mAkse.add(mDrej);
    dr(mDrej, [[16, 0], [16, 7.5], [141, 7.5], [141, 6], [152, 6], [152, 0]], stål);
    const mHjul = new T.Group();
    mHjul.rotation.y = -Math.PI / 2;
    mDrej.add(mHjul);
    tandhjul(mHjul, TRIN2[0], TRIN2[2], 57, 80, 7.5);
    const hjul1 = new T.Group();
    hjul1.rotation.x = Math.PI / TRIN1[1]; // en halv deling, så hjulets tandmellemrum står ud for pinionens tand
    mHjul.add(hjul1);
    tandhjul(hjul1, TRIN1[1], TRIN1[2], 100, 116, 7.5);
    leje(mAkse, 16, 29, 15, 42);
    leje(mAkse, 141, 151, 12, 37);
    // Motoren: hus, endeskjolde, lejer, stator med viklingsender og rotor med kortslutningsringe
    const motorAkse = akse(H);
    const R_M = AC / 2;
    ring(motorAkse, 165, 405, R_M - 7, R_M, motorHus);
    dr(motorAkse, [[152, 20], [152, R_M], [165, R_M], [165, 20]], motorHus);
    dr(motorAkse, [[405, 20], [405, R_M], [428, R_M], [428, 20]], motorHus);
    leje(motorAkse, 152, 164, 17, 40);
    leje(motorAkse, 412, 423, 17, 40);
    ring(motorAkse, 200, 330, 41, R_M - 7, blik);
    for (const [a0, a1] of [[180, 200], [330, 350]]) ring(motorAkse, a0, a1, 44, 58, kobber);
    // Det drejende: motorakslen med pinion, rotoren, bremsens nav og skive og ventilatoren
    const mDrej2 = new T.Group();
    motorAkse.add(mDrej2);
    dr(mDrej2, [[118, 0], [118, 8.5], [482, 8.5], [482, 0]], stål); // pinionen er selve akselenden
    ring(mDrej2, 200, 330, 8.5, 40, blik);
    for (const [a0, a1] of [[195, 200], [330, 335]]) ring(mDrej2, a0, a1, 25, 40, aluRing);
    const mPinion = new T.Group();
    mPinion.rotation.y = -Math.PI / 2;
    mDrej2.add(mPinion);
    tandhjul(mPinion, TRIN1[0], TRIN1[2], 100, 118, 0);
    ring(mDrej2, 428, 440, 8.5, 18, stål); // navet
    ring(mDrej2, 430, 438, 18, 56, stål); // bremseskiven
    ring(mDrej2, 428, 430, 24, 56, belægning);
    ring(mDrej2, 438, 440, 24, 56, belægning);
    ring(mDrej2, 474, 482, 8.5, 12, plast); // ventilatorens nav
    for (let i = 0; i < 8; i++) {
      const blad = new T.Mesh(new T.BoxGeometry(mm(10), mm(44), mm(3)), plast);
      blad.position.set(0, mm(10 + 22), mm(478 - 0));
      const hld = new T.Group();
      hld.rotation.z = (2 * Math.PI * i) / 8;
      hld.add(blad);
      mDrej2.add(hld);
    }
    // Bremsen: trykpladen (flytter sig), magnetkroppen med spolen og fjedrene, udløserarmen og ventilatorskærmen
    const tryk = new T.Group();
    motorAkse.add(tryk);
    ring(tryk, 440, 446, 20, 58, stål);
    dr(motorAkse, [[450, 20], [472, 20], [472, 62], [450, 62], [450, 54], [466, 54], [466, 30], [450, 30]], blik); // magnetkroppen med en rille til spolen
    ring(motorAkse, 451, 465, 31, 53, spoleMat);
    for (const θ of [Math.PI * 1.25, Math.PI * 1.75]) {
      const bolt = new T.Mesh(new T.CylinderGeometry(mm(3), mm(3), mm(22), 10), stål);
      bolt.rotation.z = Math.PI / 2;
      bolt.position.set(mm(439), mm(H + 60 * Math.cos(θ)), mm(60 * Math.sin(θ))); // bolte fra magnetkroppen til endeskjoldet
      g.add(bolt);
    }
    for (const θ of [Math.PI * 1.2, Math.PI * 1.5, Math.PI * 1.8]) {
      const fj = new T.Mesh(new T.CylinderGeometry(mm(3), mm(3), mm(8), 10), stål);
      fj.rotation.z = Math.PI / 2;
      fj.position.set(mm(450), mm(H + 42 * Math.cos(θ)), mm(42 * Math.sin(θ))); // i lommer i magnetkroppen
      g.add(fj);
    }
    const armA = new T.Vector3(mm(462), mm(H + 54), mm(-25));
    const armB = new T.Vector3(mm(480), mm(H + Math.sqrt(R_ARM ** 2 - 25 ** 2)), mm(-25));
    const arm = new T.Mesh(new T.CylinderGeometry(mm(4), mm(4), armA.distanceTo(armB), 10), stål);
    arm.position.copy(armA.clone().add(armB).multiplyScalar(0.5));
    arm.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), armB.clone().sub(armA).normalize());
    g.add(arm);
    const knop = new T.Mesh(new T.SphereGeometry(mm(7), 16, 12), std(0xc0392b, 0.2, 0.5));
    knop.position.copy(armB);
    g.add(knop);
    ring(motorAkse, 428, LF - 3, R_M - 4, R_M, motorHus); // skærmen over bremsen og ventilatoren
    ring(motorAkse, LF - 3, LF, 15, R_M, motorHus);
    // Klemkassen med ensretteren
    kasse(240, 330, H + 45, H + AD, -50, 50, motorHus);
    void L_UDEN;

    const stil = (t: number) => {
      const n = Math.floor(t / SYKLUS);
      const τ = t - n * SYKLUS;
      const kører = τ < KØRSEL;
      const ω = 6;
      const ψ = (n * KØRSEL + Math.min(τ, KØRSEL)) * ω;
      const ψm = -(ψ * TRIN1[0]) / TRIN1[1];
      const ψu = -(ψm * TRIN2[0]) / TRIN2[1];
      mDrej2.rotation.z = ψ;
      mDrej.rotation.z = ψm;
      udDrej.rotation.z = ψu;
      tryk.position.z = mm(kører ? 3 : 0); // trukket ind mod spolen, når den har strøm; ellers presset mod skiven
      (spoleMat as THREE.MeshStandardMaterial).emissiveIntensity = kører ? 0.55 : 0;
    };
    stil(0);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x - MIDT), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        gm_gearhus: p(80, H_HUS),
        gm_udgangsaksel: p(-25, H + D_UD / 2),
        gm_tandhjul: p(68, H - 30),
        gm_mellemaksel: p(130, Y_MELLEM + 7.5),
        gm_lejer: p(16, H + 24),
        gm_taetning: p(3, H + 24),
        gm_fod: p(L_FOD / 2, T_FOD, -B_FOD / 2 + 10),
        gm_motor: p(265, H + 50),
        gm_bremseskive: p(434, H + 50),
        gm_trykplade: p(443, H + 45),
        gm_spole: p(458, H + 42),
        gm_fjedre: p(450, H + 42 * Math.cos(Math.PI * 1.2), 42 * Math.sin(Math.PI * 1.2)),
        gm_udloeser: p(480, H + Math.sqrt(R_ARM ** 2 - 25 ** 2), -25),
        gm_klemkasse: p(285, H + AD, -30),
        gm_ventilator: p(478, H + 32),
        gm_udveksling: p(108, H - 9),
        gm_moment: p(-E_UD, H, 0),
        gm_bremsemoment: p(434, H - 50),
      },
      kamera: { position: [2.2, 3.2, 11.2], mål: [0.1, 1.4, 0] },
      opdater(t) {
        stil(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

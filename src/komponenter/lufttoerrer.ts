// Lufttørrer (køletørrer til trykluft) SMC IDFA6E, tegnet efter SMC's katalogsider for IDFA-E (7-8-2-p0127-0142):
// måltabellen (bredde A, længde B, højde C, portenes placering D, E, F, G og Q og fødderne K, L, M og N), principtegningen
// af luft- og kølekredsen og specifikationerne (luftkølet kondensator, automatisk dræn med svømmer). Delenes placering
// og størrelse inde i kabinettet er antaget; kataloget viser kun kredsen som principtegning.
// Forsiden med termometeret vender mod +z, højre side (set forfra) mod +x, gulvet er y = 0. Højre sideplade er taget af,
// og forsiden og toppen er skåret væk i højre halvdel (x > 0), så delene indeni kan ses. Delene indeni er hele.
import type * as THREE from 'three';
import { drej, materialer, modUret, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra måltabellen (IDFA6E). Mål i mm.
const A = 270; // bredde
const B = 455; // længde
const C = 498; // højde
const D_PORT = 31; // fra siden til den nederste port
const E_PORT = 42; // mellem portene på tværs
const F_PORT = 283; // den nederste port over gulvet
const G_PORT = 80; // mellem portene i højden
const Q_PORT = 15; // portene stikker ud
const K_FOD = 15; // fodhullet fra siden
const M_FOD = 80; // det bageste fodhul fra bagenden
const N_FOD = 275; // mellem fodhullerne på langs
const L_FOD = 240; // mellem fodhullerne på tværs
// Antaget
const Y_BUND = 25; // bundpladen
const VEKSLER = { x0: -130, x1: 0, y0: 270, y1: 450, z0: -150, z1: 20 }; // rørene fra portene bagpå kan ses
const EV_IND = -110; // fordamperens tilslutninger på vekslerens side
const EV_UD = -20;
const SEP = { x: -60, z: -90 };
const KOMP = { x: -60, z: 60 };
const AKK = { x: 30, z: 60 };
const VENT = { x: 55, y: 135, z: 145, r: 70 };
const KOND = { x0: -5, x1: 125, y0: 40, y1: 230, z0: 185, z1: 215 };
const KAP = { x: 110, z: 110 };

export const lufttoerrer: Komponent = {
  id: 'lufttoerrer',
  titel: 'Lufttørrer',
  beskrivelse: 'Køletørrer til trykluft, åbnet i højre side: trykluften køles så langt ned, at det meste af vandet i den fortættes og kan drænes af. Kulden kommer fra et lille køleanlæg, og en varmeveksler genbruger den kolde, tørre luft til at forkøle den luft, der kommer ind, så luften til nettet samtidig bliver lun igen.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'Refrigerated Air Dryer IDFA-E Series',
    udgiver: 'SMC',
    udgave: '7-8-2-p0127-0142-IDFAE_en',
    url: 'https://ca01.smcworld.com/catalog/en/airpreparation/IDFA_E-F-E/7-8-2-p0127-0142-IDFAE_en/data/7-8-2-p0127-0142-IDFAE_en.pdf',
    model: 'IDFA6E',
    maal: [
      'Bredde, længde og højde, portenes placering og afstand og fødderne for IDFA6E (måltabellen)',
      'Luft- og kølekredsen efter principtegningen: varmeveksler, vandudskiller med automatisk dræn, kølekompressor, kondensator med ventilator, kapillarrør, mængdereguleringsventil, trykafbryder og fordampningstermometer',
      'Luftkølet kondensator og automatisk dræn med svømmer (specifikationerne), og at den tørre luft varmes op igen (katalogets tekst)',
    ],
    antaget: [
      'Delenes placering og størrelse inde i kabinettet er antaget; kataloget viser kun kredsen som principtegning',
      'At indløbet er den øverste port, er taget fra principtegningen; hvilken side portene og drænet sidder i, er tolket ud fra måltegningen',
      'Varmevekslerens indre er ikke tegnet; strømmene på dens side viser kun rækkefølgen',
    ],
    stykliste: 'Principtegningens navne',
  },
  dele: [
    { navn: 'Indløb', label: 'lt_ind' },
    { navn: 'Udløb', label: 'lt_ud' },
    { navn: 'Varmeveksler med forkøler, genopvarmer og fordamper', label: 'lt_veksler' },
    { navn: 'Vandudskiller', label: 'lt_separator' },
    { navn: 'Automatisk dræn', label: 'lt_draen' },
    { navn: 'Fordampningstermometer', label: 'lt_termometer' },
    { navn: 'Kølekompressor', label: 'lt_kompressor' },
    { navn: 'Kondensator', label: 'lt_kondensator' },
    { navn: 'Ventilator', label: 'lt_ventilator' },
    { navn: 'Kapillarrør', label: 'lt_kapillar' },
    { navn: 'Mængdereguleringsventil', label: 'lt_bypass' },
    { navn: 'Trykafbryder', label: 'lt_pressostat' },
  ],
  labels: [
    { id: 'lt_ind', lag: 'dele', gruppe: 'Luft', navn: 'Indløb', def: 'Varm, fugtig trykluft fra kompressoren og beholderen kommer ind gennem den øverste port bagpå.' },
    { id: 'lt_ud', lag: 'dele', gruppe: 'Luft', navn: 'Udløb', def: 'Den tørre luft går ud gennem den nederste port bagpå til trykluftnettet.' },
    { id: 'lt_veksler', lag: 'dele', gruppe: 'Luft', navn: 'Varmeveksler', def: 'Øverst køler den udgående kolde luft den indkommende varme luft (forkøleren og genopvarmeren). Nederst køler kølemidlet luften ned til trykdugpunktet, så vandet fortættes (fordamperen).' },
    { id: 'lt_separator', lag: 'dele', gruppe: 'Luft', navn: 'Vandudskiller', def: 'Den kolde luft skifter retning, og vanddråberne slynges ud og samles forneden.' },
    { id: 'lt_draen', lag: 'dele', gruppe: 'Luft', navn: 'Automatisk dræn', def: 'En svømmer løfter sig og åbner for afløbet, når der står vand i koppen. Drænet er normalt åbent: uden tryk står det åbent, så koppen tømmes, når trykket tages af.' },
    { id: 'lt_termometer', lag: 'dele', gruppe: 'Luft', navn: 'Fordampningstermometer', def: 'Viser temperaturen, hvor kølemidlet fordamper, og dermed om tørreren køler nok.' },
    { id: 'lt_kompressor', lag: 'dele', gruppe: 'Kølekreds', navn: 'Kølekompressor', def: 'Suger kølemiddeldampen fra fordamperen og trykker den op, så den kan fortættes i kondensatoren.' },
    { id: 'lt_kondensator', lag: 'dele', gruppe: 'Kølekreds', navn: 'Kondensator', def: 'Her afgiver det varme kølemiddel varme til den luft, ventilatoren trækker igennem, og fortættes til væske.' },
    { id: 'lt_ventilator', lag: 'dele', gruppe: 'Kølekreds', navn: 'Ventilator', def: 'Ventilatoren trækker rumluft gennem kondensatoren. Trykafbryderen starter og stopper den.' },
    { id: 'lt_kapillar', lag: 'dele', gruppe: 'Kølekreds', navn: 'Kapillarrør', def: 'Det lange, tynde rør drøvler kølemidlet, så trykket og temperaturen falder, før det går ind i fordamperen.' },
    { id: 'lt_bypass', lag: 'dele', gruppe: 'Kølekreds', navn: 'Mængdereguleringsventil', def: 'Ved lille luftmængde leder ventilen varm gas fra kompressoren uden om kondensatoren til fordamperen, så fordamperen ikke fryser til.' },
    { id: 'lt_pressostat', lag: 'dele', gruppe: 'Kølekreds', navn: 'Trykafbryder', def: 'Måler trykket efter kondensatoren og starter ventilatoren, når trykket stiger, og stopper den igen, når det falder.' },
    { id: 'lt_fugtig', lag: 'tryk', navn: 'Fugtig luft', def: 'Luften fra kompressoren er varm og fugtig. Den afgiver først varme til den tørre luft på vej ud og bliver så kølet ned af kølemidlet, inden vandet skilles fra.' },
    { id: 'lt_toer', lag: 'tryk', navn: 'Tør luft', def: 'Den tørre luft er kold efter vandudskilleren og tager varme fra luften på vej ind, inden den forlader tørreren. Så dugger rørene i nettet ikke.' },
    { id: 'lt_kondens', lag: 'tryk', navn: 'Kondensvand', def: 'Vandet fra udskilleren løber gennem drænet og ud forneden bagpå.' },
    { id: 'lt_koelemiddel', lag: 'tryk', navn: 'Kølemiddel', def: 'Varm gas under højt tryk fra kompressoren fortættes i kondensatoren, drøvles i kapillarrøret og fordamper ved lavt tryk i varmeveksleren.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 100; // 1 enhed = 100 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(-1, 0, 0), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const hel = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.55, metalness: 0.1, side: T.DoubleSide, ...ekstra });
    const kabSnit = m.hus.clone();
    kabSnit.color.setHex(0xe4e6e0);
    const kab = hel(0xe4e6e0);
    const isolering = hel(0x26282c, { roughness: 0.9 });
    const alu = hel(0xaebac8, { metalness: 0.3, roughness: 0.4 });
    const kobber = hel(0xb87333, { metalness: 0.6, roughness: 0.35 });
    const kompMat = hel(0x2a2d33, { metalness: 0.3, roughness: 0.5 });
    const messing = hel(0xc9a24a, { metalness: 0.6, roughness: 0.35 });
    const kop = hel(0xd8e2ea, { transparent: true, opacity: 0.55, depthWrite: false, roughness: 0.2 });
    const vinge = hel(0x3a3f46, { roughness: 0.6 });
    const slange = hel(0x2f3338, { roughness: 0.8 });
    const gruppe = new T.Group();

    const V = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    type P3 = [number, number, number];
    const rør = (a: P3, b: P3, r: number, mat: THREE.Material, seg = 16) => {
      const pa = V(...a);
      const pb = V(...b);
      const me = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), pa.distanceTo(pb), seg), mat);
      me.position.copy(pa).add(pb).multiplyScalar(0.5);
      me.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), pb.clone().sub(pa).normalize());
      gruppe.add(me);
    };
    const kugle = (p: P3, r: number, mat: THREE.Material) => {
      const me = new T.Mesh(new T.SphereGeometry(mm(r), 16, 12), mat);
      me.position.copy(V(...p));
      gruppe.add(me);
    };
    // Rørstræk gennem en række punkter med kugler i knækkene
    const kæde = (pkt: P3[], r: number, mat: THREE.Material) => {
      for (let i = 1; i < pkt.length; i++) rør(pkt[i - 1], pkt[i], r, mat);
      for (let i = 1; i < pkt.length - 1; i++) kugle(pkt[i], r, mat);
    };
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), mat);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      gruppe.add(me);
      return me;
    };
    // Drejet del om en lodret akse gennem (x, z): profil [r, y]
    const lodret = (profil: [number, number][], mat: THREE.Material, x: number, z: number, seg = 32) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.position.set(mm(x), 0, mm(z));
      g.add(drej(T, mmP(profil), mat, { segmenter: seg }));
      gruppe.add(g);
    };
    // Form i (z, y) trukket langs x fra x0 til x1: formens (u, v) = (−z, y)
    const langsX = (pkt: [number, number][], x0: number, x1: number, mat: THREE.Material) => {
      const f = modUret(T, new T.Shape(pkt.map(([z, y]) => new T.Vector2(mm(-z), mm(y)))), 8);
      const me = new T.Mesh(new T.ExtrudeGeometry(f, { depth: mm(x1 - x0), bevelEnabled: false }), mat);
      me.rotation.y = Math.PI / 2;
      me.position.x = mm(x0);
      gruppe.add(me);
    };

    // Kabinettet: fødder, bundplade, venstre side og bagpladen hele; forside, top og skråkanter skåret i højre halvdel
    const zB = -B / 2;
    const zF = B / 2;
    const side: [number, number][] = [[zB, Y_BUND], [zF, Y_BUND], [zF, 455], [190, C], [-205, C], [zB, 475]];
    // Fire fødder ved fodhullerne (hullet sidder K fra siden, så L er bredden minus to gange K)
    for (const s of [-1, 1]) for (const z of [zB + M_FOD, zB + M_FOD + N_FOD]) kasse(s > 0 ? L_FOD / 2 - K_FOD : -A / 2, s > 0 ? A / 2 : -L_FOD / 2 + K_FOD, 0, 20, z - 25, z + 25, m.ramme);
    kasse(-A / 2, A / 2, 20, Y_BUND, zB, zF, kab);
    langsX(side, -A / 2, -A / 2 + 2, kab);
    kasse(-A / 2 + 2, A / 2, Y_BUND, 475, zB, zB + 2, kab);
    langsX([[zB, 475], [-205, C], [190, C], [zF, 455], [zF, Y_BUND], [zF - 2, Y_BUND], [zF - 2, 454], [189, C - 2], [-204, C - 2], [zB + 2, 474]], -A / 2 + 2, A / 2, kabSnit);
    // Termometeret og afbryderen på forsiden
    const xTerm = -30;
    kasse(xTerm - 32, xTerm + 28, 330, 450, zF, zF + 3, hel(0x3b4048));
    const term = drej(T, mmP([[0, 0], [28, 0], [28, 8], [0, 8]]), m.staal, { segmenter: 32 }); // aksen langs z
    term.position.set(mm(xTerm), mm(385), mm(zF + 3));
    gruppe.add(term);
    const skive = new T.Mesh(new T.CircleGeometry(mm(24), 32), m.skive);
    skive.position.set(mm(xTerm), mm(385), mm(zF + 11.5));
    const viser = new T.Mesh(new T.BoxGeometry(mm(2.5), mm(20), mm(1)), m.viser);
    viser.position.set(mm(xTerm + 5), mm(392), mm(zF + 12));
    viser.rotation.z = -0.5;
    gruppe.add(skive, viser);
    kasse(xTerm - 12, xTerm + 12, 428, 442, zF + 3, zF + 8, hel(0x2a7a3a));

    // Portene bagpå (sekskantnipler): indløbet øverst, udløbet nederst
    const xUd = -A / 2 + D_PORT;
    const xInd = xUd + E_PORT;
    const yUd = F_PORT;
    const yInd = F_PORT + G_PORT;
    for (const [x, y] of [[xInd, yInd], [xUd, yUd]]) {
      rør([x, y, zB - Q_PORT], [x, y, zB - Q_PORT + 10], 17, m.staal, 6);
      rør([x, y, zB - Q_PORT + 10], [x, y, VEKSLER.z0], 12, m.staal);
    }

    // Varmeveksleren (isoleret) øverst bagtil, vandudskilleren og drænkoppen under den
    kasse(VEKSLER.x0, VEKSLER.x1, VEKSLER.y0, VEKSLER.y1, VEKSLER.z0, VEKSLER.z1, isolering);
    kasse(-A / 2 + 2, VEKSLER.x0 + 4, 300, 320, -100, -20, m.ramme); // konsol til venstre side
    for (const dz of [12, -12]) rør([SEP.x, VEKSLER.y0, SEP.z + dz], [SEP.x, 252, SEP.z + dz], 8, m.staal); // ind foran, ud bagved
    lodret([[0, 175], [30, 175], [32, 185], [32, 245], [26, 255], [0, 255]], alu, SEP.x, SEP.z);
    lodret([[0, 95], [12, 95], [26, 120], [28, 172], [0, 172]], kop, SEP.x, SEP.z);
    lodret([[0, 165], [28, 165], [28, 177], [0, 177]], alu, SEP.x, SEP.z);
    lodret([[0, 112], [14, 112], [14, 140], [0, 140]], hel(0xe8e8e0), SEP.x, SEP.z); // svømmeren
    const xDræn = 100;
    kæde([[SEP.x, 95, SEP.z], [SEP.x, 50, SEP.z], [SEP.x, 50, -200], [xDræn, 50, -200], [xDræn, 50, zB - 12]], 4, slange);
    rør([xDræn, 50, zB], [xDræn, 50, zB - 12], 8, m.staal, 6);

    // Kølekompressoren på gummifødder, og væskeudskilleren ved siden af
    for (const v of [0, 2.1, 4.2]) lodret([[0, Y_BUND], [8, Y_BUND], [8, 35], [0, 35]], slange, KOMP.x + 40 * Math.cos(v), KOMP.z + 40 * Math.sin(v), 12);
    lodret([[0, 35], [45, 35], [55, 50], [55, 180], [45, 198], [0, 203]], kompMat, KOMP.x, KOMP.z, 40);
    lodret([[0, 80], [22, 80], [22, 190], [0, 190]], kompMat, AKK.x, AKK.z, 24);
    rør([AKK.x - 22, 100, AKK.z], [KOMP.x + 55, 100, KOMP.z], 5, kobber);
    kasse(KOMP.x + 50, AKK.x - 18, 145, 158, AKK.z - 10, AKK.z + 10, m.ramme); // spændebånd til kompressoren

    // Kondensatoren bag forsiden: lameller af aluminium, kobberrør og samlekasser i enderne
    for (let x = KOND.x0 + 2; x < KOND.x1; x += 4) kasse(x, x + 0.6, KOND.y0, KOND.y1, KOND.z0, KOND.z1, alu);
    for (let y = KOND.y0 + 15; y < KOND.y1; y += 32) rør([KOND.x0 - 6, y, 200], [KOND.x1 + 6, y, 200], 4, kobber);
    kasse(KOND.x0 - 11, KOND.x0 - 5, KOND.y0, KOND.y1, 192, 208, kobber);
    kasse(KOND.x1 + 1, KOND.x1 + 7, KOND.y0, KOND.y1, 192, 208, kobber);
    for (const x of [KOND.x0, KOND.x1 - 10]) kasse(x, x + 10, Y_BUND, KOND.y0, KOND.z0, KOND.z1, m.ramme); // konsoller
    // Ventilatoren bag kondensatoren: skærm, motor på en konsol, og vingerne, der drejer
    const skærm = new T.Mesh(new T.TorusGeometry(mm(VENT.r + 4), mm(3), 8, 48), hel(0x50565e));
    skærm.position.set(mm(VENT.x), mm(VENT.y), mm(VENT.z));
    gruppe.add(skærm);
    const motor = new T.Group();
    motor.position.set(mm(VENT.x), mm(VENT.y), 0);
    motor.add(drej(T, mmP([[0, 100], [28, 100], [28, 138], [0, 138]]), hel(0x50565e), { segmenter: 24 }));
    gruppe.add(motor);
    kasse(VENT.x - 8, VENT.x + 8, Y_BUND, VENT.y - 27, 110, 130, m.ramme);
    const rotor = new T.Group();
    rotor.position.set(mm(VENT.x), mm(VENT.y), mm(VENT.z));
    gruppe.add(rotor);
    for (let i = 0; i < 4; i++) {
      const blad = new T.Mesh(new T.BoxGeometry(mm(VENT.r - 14), mm(26), mm(2)), vinge);
      blad.position.set(mm((VENT.r + 14) / 2) * Math.cos((i * Math.PI) / 2), mm((VENT.r + 14) / 2) * Math.sin((i * Math.PI) / 2), 0);
      blad.rotation.set(0, 0, (i * Math.PI) / 2);
      blad.rotateX(0.35); // vingerne står skråt
      rotor.add(blad);
    }
    const nav = new T.Mesh(new T.CylinderGeometry(mm(14), mm(14), mm(10), 20), vinge);
    nav.rotation.x = Math.PI / 2;
    rotor.add(nav);

    // Kølerørene (kobber): trykrør fra kompressoren til kondensatoren, væskerør til kapillarrøret, kapillarrøret,
    // stigrøret til fordamperen, sugerøret tilbage til væskeudskilleren og omløbet med mængdereguleringsventilen
    kæde([[KOMP.x, 203, KOMP.z], [KOMP.x, 245, KOMP.z], [KOMP.x, 245, 200], [KOND.x0 - 8, 245, 200], [KOND.x0 - 8, KOND.y1, 200]], 4, kobber);
    kæde([[KOND.x1 + 4, KOND.y0, 200], [KOND.x1 + 4, 45, 200], [KOND.x1 + 4, 45, KAP.z], [KAP.x + 12, 45, KAP.z], [KAP.x + 12, 55, KAP.z]], 3.5, kobber);
    const spiral: THREE.Vector3[] = [];
    for (let i = 0; i <= 160; i++) {
      const v = (i / 160) * 8 * 2 * Math.PI;
      spiral.push(V(KAP.x + 12 * Math.cos(v), 55 + (50 * i) / 160, KAP.z + 12 * Math.sin(v)));
    }
    gruppe.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(spiral), 320, mm(1.6), 6), kobber));
    kæde([[KAP.x + 12, 105, KAP.z], [KAP.x, 112, KAP.z], [KAP.x, 300, KAP.z], [KAP.x, 300, EV_IND], [VEKSLER.x1, 300, EV_IND]], 3.5, kobber);
    kæde([[VEKSLER.x1, 345, EV_UD], [40, 345, EV_UD], [40, 230, EV_UD], [40, 230, AKK.z], [AKK.x, 230, AKK.z], [AKK.x, 190, AKK.z]], 5, kobber);
    kæde([[KOMP.x, 245, KAP.z], [KOMP.x, 280, KAP.z], [KAP.x, 280, KAP.z]], 3.5, kobber);
    kasse(10, 40, 265, 295, KAP.z - 15, KAP.z + 15, messing);
    lodret([[0, 295], [9, 295], [9, 318], [0, 318]], messing, 25, KAP.z, 16);
    // Trykafbryderen på væskerøret
    kasse(KOND.x1 - 3, KOND.x1 + 9, 50, 72, 160, 182, hel(0x3b4048));
    rør([KOND.x1 + 4, 45, 171], [KOND.x1 + 4, 50, 171], 3, messing);

    // Strømmene. På rørene ligger de på siden mod beskueren.
    const mod = new T.Vector3(0.75, 0.45, 0.48).normalize();
    const P = (pkt: [number, number, number, number?][]) =>
      pkt.map(([x, y, z, ud = 0]) => [mm(x + mod.x * ud), mm(y + mod.y * ud), mm(z + mod.z * ud)] as [number, number, number]);
    const xF = VEKSLER.x1 + 6; // vekslerens side mod beskueren
    const fugtig = strømbånd(T, [P([[xInd, yInd, zB - 60], [xInd, yInd, VEKSLER.z0 - 5], [xF, 430, VEKSLER.z0 + 15], [xF, 430, VEKSLER.z1 - 25], [xF, 375, VEKSLER.z1 - 15], [xF, 315, VEKSLER.z1 - 35], [xF, 300, VEKSLER.z0 + 25], [SEP.x, 262, SEP.z + 12, 14], [SEP.x + 38, 235, SEP.z + 12], [SEP.x + 38, 190, SEP.z + 10]])], {
      start: 0xe07a5f, slut: 0x7fb8e0, midtVed: 0.6, radius: mm(5), fart: 0.25, antal: 10, opacitet: 0.9,
    });
    const tør = strømbånd(T, [P([[SEP.x + 38, 195, SEP.z - 10], [SEP.x + 38, 240, SEP.z - 12], [SEP.x, 262, SEP.z - 12, 14], [xF, 300, -60], [xF, 400, -40], [xF, 400, VEKSLER.z0 + 10], [xUd, yUd, VEKSLER.z0 - 5], [xUd, yUd, zB - 60]])], {
      start: 0x7fb8e0, slut: 0xc9b98f, radius: mm(5), fart: 0.25, antal: 8, opacitet: 0.9,
    });
    const kondens = strømbånd(T, [P([[SEP.x, 120, SEP.z], [SEP.x, 95, SEP.z], [SEP.x, 50, SEP.z, 6], [SEP.x, 50, -200, 6], [xDræn, 50, -200, 6], [xDræn, 50, zB - 50, 6]])], {
      start: 0x7fd3f0, radius: mm(4), fart: 0.2, antal: 6, opacitet: 0.9,
    });
    const køl = strømbånd(T, [P([[KOMP.x, 200, KOMP.z, 9], [KOMP.x, 245, KOMP.z, 9], [KOMP.x, 245, 200, 9], [KOND.x0 - 8, 240, 200, 9], [KOND.x0 + 40, KOND.y1 - 10, KOND.z1 + 6], [KOND.x1 - 10, 170, KOND.z1 + 6], [KOND.x0 + 20, 110, KOND.z1 + 6], [KOND.x1 - 10, KOND.y0 + 10, KOND.z1 + 6], [KOND.x1 + 4, 45, 200, 8], [KOND.x1 + 4, 45, KAP.z, 8], [KAP.x, 55, KAP.z, 18], [KAP.x, 110, KAP.z, 18], [KAP.x, 300, KAP.z, 8], [KAP.x, 300, EV_IND, 8], [xF, 300, EV_IND], [xF, 330, (EV_IND + EV_UD) / 2], [xF, 345, EV_UD, 4], [40, 345, EV_UD, 9], [40, 230, EV_UD, 9], [40, 230, AKK.z, 9], [AKK.x, 230, AKK.z, 9], [AKK.x, 190, AKK.z, 26], [AKK.x, 110, AKK.z, 26], [AKK.x - 22, 100, AKK.z, 7], [KOMP.x + 55, 100, KOMP.z, 7]])], {
      start: TRYKFARVER.høj, slut: TRYKFARVER.lav, midtVed: 0.5, radius: mm(4), fart: 0.3, antal: 14, opacitet: 0.9,
    });
    gruppe.add(fugtig.gruppe, tør.gruppe, kondens.gruppe, køl.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        lt_ind: p(xInd, yInd + 12, -212),
        lt_ud: p(xUd, yUd + 12, -218),
        lt_veksler: p(VEKSLER.x1, 440, -40),
        lt_separator: p(SEP.x + 32, 225, SEP.z),
        lt_draen: p(SEP.x + 27, 140, SEP.z),
        lt_termometer: p(xTerm, 410, zF + 12),
        lt_kompressor: p(KOMP.x + 55, 140, KOMP.z),
        lt_kondensator: p(60, 200, KOND.z1),
        lt_ventilator: p(VENT.x + VENT.r + 4, VENT.y, VENT.z),
        lt_kapillar: p(KAP.x + 12, 85, KAP.z),
        lt_bypass: p(25, 318, KAP.z),
        lt_pressostat: p(KOND.x1 + 9, 61, 171),
        lt_fugtig: p(xF, 430, -60),
        lt_toer: p(xF, 400, -100),
        lt_kondens: p(xDræn, 50, -200),
        lt_koelemiddel: p(KAP.x + mod.x * 8, 200, KAP.z + mod.z * 8),
      },
      lagObjekter: { tryk: [fugtig.gruppe, tør.gruppe, kondens.gruppe, køl.gruppe] },
      kamera: { position: [8.6, 7.6, 5.5], mål: [0, 2.4, -0.1] },
      opdater(t) {
        rotor.rotation.z = -t * 9;
        fugtig.opdater(t);
        tør.opdater(t);
        kondens.opdater(t);
        køl.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        luftInd: { punkt: p(xInd, yInd, zB - Q_PORT), retning: new T.Vector3(0, 0, -1), dn: 20 },
        luftUd: { punkt: p(xUd, yUd, zB - Q_PORT), retning: new T.Vector3(0, 0, -1), dn: 20 },
        draen: { punkt: p(xDræn, 50, zB - 12), retning: new T.Vector3(0, 0, -1), dn: 8 },
      },
    };
  },
};

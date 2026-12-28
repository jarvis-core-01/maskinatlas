// Turbineflowmåler for væske, Daniel Series 1500 i størrelse DN 50 (to tommer) med ASME-flanger klasse 150, tegnet efter
// Daniels produktguide (DAN-1500-LIQ-TM-PG-0122): længden mellem flangerne (A) og højden fra rørets akse op til toppen af
// elektronikhuset (C) fra måltabellen og delene fra sprængbilledet af måleren med vingerotor. Daniels tekniske guide
// (bilag) giver snittegningen, vingevinklen (mellem tyve og fyrre grader mod strømmen) og den svævende rotor. Flangerne
// følger ASME B16.5; boringen, rotorens og keglernes mål, ophænget og elektronikhusets form er antaget.
// Rørledningen ligger langs x (strømmen mod +x), y er op, og forsiden (z > 0) af huset er skåret væk.
import type * as THREE from 'three';
import { drej, elstrøm, feltlinjer, materialer, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra Daniels måltabel (DN 50)
const A = 229; // længden mellem flangerne
const C = 269; // fra rørets akse op til toppen af elektronikhuset
// ASME B16.5, klasse 150, to tommer (antaget efter standarden)
const FL = { D: 152.4, t: 19.1, k: 120.7, huller: 4, d: 19.1, rf: 92.1, rfH: 1.6 };
// Antaget
const R_BOR = 26.25; // boringen som et rør med tommetal to, schedule 40
const R_HUS = 36.5;
const R_NAV = 15; // rotornavet; den forreste kegle er en anelse mindre, så lidt af strømmen rammer navet (teksten)
const R_VINGE = R_BOR - 0.6;
const VINGER = 12;
const VINKEL = (30 * Math.PI) / 180; // vingernes vinkel mod strømmen, midt i guidens interval
const KORDE = 16;
const HANG = { fra: 22, til: 54, r: 5 }; // ophængets nav (på begge sider af rotoren)
const PICK_X = 6; // de to pickoffs over vingespidserne
const OMEGA = 3.2; // rad/s i afspilningen

export const turbinemaaler: Komponent = {
  id: 'turbinemaaler',
  titel: 'Turbineflowmåler',
  beskrivelse: 'Flowmåler for væske, hvor strømmen driver en rotor med skrå vinger, skåret op. Rotorens omdrejningstal er proportionalt med strømningshastigheden. Pickoffs over vingespidserne giver en puls for hver vinge, der passerer, og hver puls svarer til et lille fast volumen.',
  fag: 'Centrifugalpumper',
  kilde: {
    titel: 'Liquid Turbine Meter Product Guide, Series 1500',
    udgiver: 'Daniel Measurement and Control (Emerson)',
    udgave: 'DAN-1500-LIQ-TM-PG-0122 Rev1, October 2025',
    url: 'https://daniel.com/wp-content/uploads/2026/05/Liquid-Turbine-Meter-Product-Guide-Series-1500-2.pdf',
    model: 'Series 1500 med vingerotor, DN 50, ASME-flanger klasse 150 med hævet tætningsflade',
    maal: [
      'Længden mellem flangerne (A) og højden fra rørets akse op til toppen af elektronikhuset (C) i måltabellen for DN 50',
      'Delene i indmaden, set i strømmens retning: ophæng, opstrøms kegle, trykskive, rotor, trykskive, nedstrøms kegle og ophæng på en gennemgående aksel, og to pickoffs (sprængbilledet af måleren med vingerotor)',
      'At vingevinklen ligger mellem tyve og fyrre grader mod strømmen (den tekniske guide)',
    ],
    antaget: [
      'Flangerne efter ASME B16.5 klasse 150 for to tommer',
      'Boringen som et rør med schedule 40, husets ydre diameter',
      'Rotorens navdiameter, vingernes antal og korde efter sprængbilledets proportioner; vingevinklen sat til tredive grader, midt i intervallet',
      'Ophængenes, keglernes og akslens mål og pickoffernes plads',
      'Elektronikhusets form efter fotoet af måleren',
    ],
    stykliste: 'Snittegningen og sprængbilledet af måleren med vingerotor: målerhus, ophæng med ophængsvinger, opstrøms og nedstrøms kegle, trykskiver, vingerotor, aksel, to pickoffs, montageplade og elektronikhus',
    bilag: [
      {
        titel: 'Liquid Turbine Meter Technical Guide',
        udgiver: 'Daniel Measurement and Control (Emerson)',
        udgave: 'DAN-LIQ-TM-TG-0122, October 2025',
        url: 'https://daniel.com/wp-content/uploads/2025/11/Liquid-Turbine-Meter-Technical-Guide-Series-1500.pdf',
        brugtTil: 'Snittegningen af målerens indmad, vingevinklen, den svævende rotor mellem keglerne, pickoffs, forforstærkeren og kravet om modtryk',
      },
    ],
  },
  dele: [
    { navn: 'Rotor', label: 'tm_rotor' },
    { navn: 'Ophæng', label: 'tm_ophaeng' },
    { navn: 'Opstrøms kegle', label: 'tm_kegle_op' },
    { navn: 'Nedstrøms kegle', label: 'tm_kegle_ned' },
    { navn: 'Pickoffs', label: 'tm_pickoff' },
    { navn: 'Målerhus', label: 'tm_hus' },
    { navn: 'Flanger', label: 'tm_flange' },
    { navn: 'Elektronikhus', label: 'tm_lme' },
  ],
  labels: [
    { id: 'tm_rotor', lag: 'dele', gruppe: 'Indmad', navn: 'Rotor', def: 'En rotor med skrå vinger, der drejer på glidelejer af hårdmetal. En stejlere vinkel giver flere omdrejninger, men et større aksialt tryk.' },
    { id: 'tm_ophaeng', lag: 'dele', gruppe: 'Indmad', navn: 'Ophæng', def: 'Ophængsvingerne holder akslen midt i røret og retter strømmen ud, så den løber parallelt med aksen ind på rotoren.' },
    { id: 'tm_kegle_op', lag: 'dele', gruppe: 'Indmad', navn: 'Opstrøms kegle', def: 'Keglen leder væsken ud mod vingerne. Her løber væsken hurtigere, så trykket er lidt lavere end bag rotoren, og det trækker rotoren frem. Keglen er en anelse mindre end rotorens nav, så lidt af strømmen rammer navet og holder igen.' },
    { id: 'tm_kegle_ned', lag: 'dele', gruppe: 'Indmad', navn: 'Nedstrøms kegle', def: 'Keglen efter rotoren. Den lader strømmen samle sig roligt igen bag navet, så der er mindre hvirvel og tryktab.' },
    { id: 'tm_pickoff', lag: 'dele', gruppe: 'Hus og elektronik', navn: 'Pickoffs', def: 'To pickoff-spoler i montagepladen over vingespidserne. Hver vinge, der passerer, ændrer magnetfeltet og giver en spændingspuls.' },
    { id: 'tm_hus', lag: 'dele', gruppe: 'Hus og elektronik', navn: 'Målerhus', def: 'Huset er et rør med flanger. Indmaden sidder i det som en samlet enhed, der bæres af ophængene i begge ender.' },
    { id: 'tm_flange', lag: 'dele', gruppe: 'Hus og elektronik', navn: 'Flanger', def: 'Flanger efter den amerikanske flangenorm med hævet tætningsflade. Måleren boltes ind mellem flangerne i rørledningen.' },
    { id: 'tm_lme', lag: 'dele', gruppe: 'Hus og elektronik', navn: 'Elektronikhus', def: 'Huset på toppen rummer forforstærkeren, der forstærker pulserne fra pickoffs og sender dem videre til en flowcomputer.' },
    { id: 'tm_q', lag: 'tryk', navn: 'Volumenstrøm', symbol: 'q_v', enhed: 'm³/h', def: 'Væsken løber gennem ringen mellem navet og huset og driver vingerne rundt.' },
    { id: 'tm_modtryk', lag: 'tryk', navn: 'Modtryk', symbol: 'p', enhed: 'bar', def: 'Trykket efter måleren skal være højt nok, ellers kan væsken fordampe eller kavitere i måleren, så den viser for meget og tager skade.' },
    { id: 'tm_n', lag: 'effekt', navn: 'Omdrejningstal', symbol: 'n', enhed: 'o/min', def: 'Rotorens omdrejningstal er proportionalt med væskens hastighed gennem måleren.' },
    { id: 'tm_k', lag: 'effekt', navn: 'K-faktor', symbol: 'K', enhed: 'pulser/m³', def: 'Antal pulser pr. volumen. Den findes ved kalibrering og er næsten konstant over målerens område.' },
    { id: 'tm_svaev', lag: 'effekt', navn: 'Svævende rotor', def: 'To aksiale kræfter holder hinanden i balance: Et lavere tryk foran rotoren trækker den mod strømmen, og væsken, der rammer navet, trykker den den anden vej. Derfor ligger rotoren frit mellem keglerne, og trykskiverne bliver næsten ikke slidt.' },
    { id: 'tm_puls', lag: 'strom', navn: 'Pulssignal', def: 'Spolen i pickoffen giver en vekselspænding med en periode for hver vinge, der passerer. Frekvensen er proportional med flowet.' },
    { id: 'tm_felt', lag: 'strom', navn: 'Magnetfelt', def: 'Magneten i pickoffen sender sit felt gennem vingespidserne. Hver vinge, der passerer, bøjer feltet, og det giver en spændingspuls i spolen.' },
  ],
  byg(T): Model {
    const m = materialer(T);
    const mm = (x: number) => x / 50; // 1 enhed = 50 mm
    const gruppe = new T.Group();
    gruppe.position.y = -mm((C - FL.D / 2) / 2);
    const L2 = A / 2;
    const LOD: Kile = [Math.PI / 2, (3 * Math.PI) / 2];
    const SNIT_Y: Kile = [Math.PI, 2 * Math.PI]; // fjerner verdens z > 0 for dele, der er drejet om y
    const omX = (pkt: [number, number][], mat: THREE.Material, kile: Kile | null = LOD, far: THREE.Object3D = gruppe) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.add(drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, { kile: kile ?? undefined, segmenter: 72 }));
      far.add(g);
      return g;
    };
    const omY = (pkt: [number, number][], mat: THREE.Material, kile: Kile | null, x = 0, segmenter = 64) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.position.x = mm(x);
      g.add(drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: kile ?? undefined, segmenter }));
      gruppe.add(g);
      return g;
    };

    // ---- Målerhuset med flanger (skåret) ----
    const T1 = FL.t;
    omX([
      [R_BOR, -L2], [FL.rf / 2, -L2], [FL.rf / 2, -L2 + FL.rfH], [FL.D / 2, -L2 + FL.rfH], [FL.D / 2, -L2 + T1], [R_HUS + 3, -L2 + T1], [R_HUS, -L2 + T1 + 8],
      [R_HUS, L2 - T1 - 8], [R_HUS + 3, L2 - T1], [FL.D / 2, L2 - T1], [FL.D / 2, L2 - FL.rfH], [FL.rf / 2, L2 - FL.rfH], [FL.rf / 2, L2], [R_BOR, L2],
    ], m.hus);
    for (const s of [-1, 1]) {
      for (let k = 0; k < FL.huller; k++) {
        const a = ((k + 0.5) * 2 * Math.PI) / FL.huller;
        if (Math.sin(a) > 0) continue;
        const hul = new T.Mesh(new T.CylinderGeometry(mm(FL.d / 2), mm(FL.d / 2), mm(T1 - FL.rfH + 0.4), 20), m.kappe);
        hul.rotation.z = Math.PI / 2;
        hul.position.set(mm(s * (L2 - FL.rfH - (T1 - FL.rfH) / 2)), mm((FL.k / 2) * Math.cos(a)), mm((FL.k / 2) * Math.sin(a)));
        gruppe.add(hul);
      }
    }
    // Montagepladen på toppen (skåret) med de to pickoffs, som også er skåret, så spolen ses
    omY([[0, R_BOR + 4], [24, R_BOR + 4], [24, 54], [21, 57], [0, 57]], m.hus, SNIT_Y);
    const mp = materialer(T, { z: [new T.Plane(new T.Vector3(0, 0, -1), mm(0.2))] });
    const mc = materialer(T, { z: [new T.Plane(new T.Vector3(0, 0, -1), mm(0.4))] });
    for (const s of [-1, 1]) {
      const krop = new T.Mesh(new T.CylinderGeometry(mm(3.6), mm(3.6), mm(70 - R_BOR), 24), mp.staalSnit);
      krop.position.set(mm(s * PICK_X), mm((R_BOR + 70) / 2), 0);
      gruppe.add(krop);
      const spole = new T.Mesh(new T.CylinderGeometry(mm(2.6), mm(2.6), mm(18), 24), mc.kobber);
      spole.position.set(mm(s * PICK_X), mm(R_BOR + 18), 0);
      gruppe.add(spole);
      const magnet = new T.Mesh(new T.CylinderGeometry(mm(2.2), mm(2.2), mm(6), 24), mc.magnet);
      magnet.position.set(mm(s * PICK_X), mm(R_BOR + 5), 0);
      gruppe.add(magnet);
    }

    // ---- Elektronikhuset, blåt malet aluminium som på fotoet; halvgennemsigtigt med kanter, så blikket går til rotoren ----
    const blå = (m.alu as THREE.MeshStandardMaterial).clone();
    blå.color.set(0x3f7fb5);
    blå.transparent = true;
    blå.opacity = 0.32;
    blå.depthWrite = false;
    const lme = omY([[0, 57], [30, 57], [30, 66], [50, 76], [50, C - 34], [55, C - 30], [55, C - 12], [46, C], [0, C]], blå, null, 0, 40);
    const kantMat = new T.LineBasicMaterial({ color: 0x8fc0ea, transparent: true, opacity: 0.55 });
    lme.traverse((o) => {
      const me = o as THREE.Mesh;
      if (me.isMesh) {
        me.userData.åben = true;
        me.add(new T.LineSegments(new T.EdgesGeometry(me.geometry, 20), kantMat));
      }
    });
    // Forforstærkerens printkort inde i huset
    const printMat = (m.plast as THREE.MeshStandardMaterial).clone();
    printMat.color.set(0x2f7a4a);
    const print = new T.Mesh(new T.BoxGeometry(mm(70), mm(90), mm(2)), printMat);
    print.position.set(0, mm(C - 120), -mm(8));
    gruppe.add(print);
    for (const [x, y, b, h] of [[-15, 20, 22, 14], [14, 22, 16, 16], [-12, -18, 12, 10], [12, -20, 20, 8]]) {
      const komp = new T.Mesh(new T.BoxGeometry(mm(b), mm(h), mm(3)), m.kul);
      komp.position.set(mm(x), mm(C - 120 + y), -mm(5.5));
      gruppe.add(komp);
    }
    // Ledningerne fra pickoffs op til printkortet
    for (const s of [-1, 1]) {
      const ledning = new T.Mesh(new T.CylinderGeometry(mm(1), mm(1), mm(C - 165 - 70), 8), m.kobber);
      ledning.position.set(mm(s * PICK_X), mm((70 + C - 165) / 2), -mm(2));
      gruppe.add(ledning);
    }
    const indføring = new T.Mesh(new T.CylinderGeometry(mm(10), mm(10), mm(22), 20), m.ramme);
    indføring.rotation.z = Math.PI / 2;
    indføring.position.set(mm(58), mm(C - 90), 0);
    gruppe.add(indføring);

    // ---- Indmaden (hel): ophæng, kegler, trykskiver og aksel ----
    const hangMat = (m.staal as THREE.MeshStandardMaterial).clone();
    hangMat.color.set(0xaab6c2);
    const ophæng = (s: number) => {
      const a = s * HANG.fra;
      const b = s * HANG.til;
      const [x0, x1] = a < b ? [a, b] : [b, a];
      omX([[0, x0], [3, x0 + 1], [HANG.r, x0 + 4], [HANG.r, x1 - 4], [3, x1 - 1], [0, x1]], m.staal, null);
      // Fire tynde ophængsvinger: fulde ved navet og skråt afskåret ud mod huset
      const h = R_BOR - HANG.r - 0.4;
      const vingeForm = new T.Shape([
        new T.Vector2(mm(x0 + 4), 0), new T.Vector2(mm(x1 - 5), 0), new T.Vector2(mm(x1 - 9), mm(h)), new T.Vector2(mm(x0 + 10), mm(h)),
      ]);
      const vingeGeo = new T.ExtrudeGeometry(vingeForm, { depth: mm(1.4), bevelEnabled: false });
      vingeGeo.translate(0, mm(HANG.r), -mm(0.7));
      for (let k = 0; k < 4; k++) {
        const plade = new T.Mesh(vingeGeo, hangMat);
        plade.rotation.x = (k * Math.PI) / 2;
        gruppe.add(plade);
      }
      // Møtrikken på akslens ende
      const møtrik = new T.Mesh(new T.CylinderGeometry(mm(4.2), mm(4.2), mm(3.5), 6), m.staal);
      møtrik.rotation.z = Math.PI / 2;
      møtrik.position.x = mm(s * (HANG.til + 1.7));
      gruppe.add(møtrik);
    };
    ophæng(-1);
    ophæng(1);
    // Opstrøms kegle med skarp kant; nedstrøms kegle som en kuppel
    omX([[0, -HANG.fra], [HANG.r, -HANG.fra], [HANG.r, -19], [R_NAV - 1, -9.5], [R_NAV - 1, -8.6], [0, -8.6]], m.staal, null);
    const kuppel: [number, number][] = [[0, 8.6]];
    for (let i = 0; i <= 12; i++) {
      const v = (i / 12) * (Math.PI / 2);
      kuppel.push([Math.max(HANG.r, (R_NAV - 0.5) * Math.cos(v)), 8.6 + (HANG.fra - 8.6) * Math.sin(v)]);
    }
    kuppel.push([0, HANG.fra]);
    omX(kuppel, m.staal, null);
    for (const s of [-1, 1]) omX([[2.6, s * 8.6], [5.5, s * 8.6], [5.5, s * 7.6], [2.6, s * 7.6]], m.bronze, null);

    // ---- Rotoren (hel): nav med tolv flade, skrå vinger; den drejer om x ----
    const rotor = new T.Group();
    gruppe.add(rotor);
    omX([[2.6, -7.6], [R_NAV - 1.5, -7.6], [R_NAV, -6], [R_NAV, 6], [R_NAV - 1.5, 7.6], [2.6, 7.6]], m.roterendeHel, null, rotor);
    for (let i = 0; i < VINGER; i++) {
      const φ = (i / VINGER) * 2 * Math.PI;
      const geo = new T.BoxGeometry(mm(KORDE), mm(R_VINGE - R_NAV + 1), mm(1.2));
      const vinge = new T.Mesh(geo, m.roterendeHel);
      // vingens korde drejes VINKEL om sin egen radiale akse, og vingen sættes ud på navet ved vinklen φ
      const midt = new T.Object3D();
      midt.rotation.x = φ;
      vinge.position.y = mm((R_VINGE + R_NAV - 1) / 2);
      vinge.rotation.y = VINKEL;
      midt.add(vinge);
      rotor.add(midt);
    }

    // ---- Strømmen (laget tryk): gennem ringen mellem navet og huset, ud om keglen og tilbage ----
    const P = (x: number, y: number, z: number) => [mm(x), mm(y), mm(z)] as [number, number, number];
    const baner: [number, number, number][][] = [];
    for (let k = 0; k < 8; k++) {
      const φ = ((k + 0.5) * 2 * Math.PI) / 8;
      const ring = (x: number, r: number) => P(x, r * Math.cos(φ), r * Math.sin(φ));
      baner.push([ring(-L2 - 70, 16), ring(-60, 16), ring(-HANG.fra, 17), ring(-10, 20.5), ring(0, 20.5), ring(10, 20.5), ring(HANG.fra + 4, 18), ring(60, 16), ring(L2 + 70, 16)]);
    }
    const strøm = strømbånd(T, baner, { start: TRYKFARVER.høj, midt: TRYKFARVER.midt, slut: TRYKFARVER.lav, radius: mm(2.1), fart: 0.25, antal: 30, opacitet: 0.92 });
    gruppe.add(strøm.gruppe);
    // Pulssignalet (laget strom) i spolerne og magnetfeltet fra pickoffens magnet gennem vingespidserne
    const spoleBaner = [-1, 1].map((s) => [P(s * PICK_X - 1.4, R_BOR + 10, 1), P(s * PICK_X - 1.4, R_BOR + 27, 1), P(s * PICK_X + 1.4, R_BOR + 27, 1), P(s * PICK_X + 1.4, R_BOR + 10, 1)]);
    const puls = elstrøm(T, spoleBaner, { radius: mm(0.6), fart: 0.3, afstand: mm(5) });
    gruppe.add(puls.gruppe);
    const løkker: [number, number, number][][] = [];
    for (const s of [-1, 1]) {
      for (const side of [-1, 1]) {
        const l: [number, number, number][] = [];
        for (let i = 0; i <= 16; i++) {
          const v = (i / 16) * 2 * Math.PI;
          l.push(P(s * PICK_X + side * (2.5 + 2.5 * (1 - Math.cos(v))), R_BOR + 4 - 6 * Math.sin(v), 1.5));
        }
        løkker.push(l);
      }
    }
    const felt = feltlinjer(T, løkker, { radius: mm(0.4), afstand: mm(4) });
    gruppe.add(felt.gruppe);

    const v = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z)).add(gruppe.position);
    let θ = 0;
    let tForrige = 0;
    return {
      gruppe,
      ankre: {
        tm_rotor: v(0, -(R_NAV + 6), 4),
        tm_ophaeng: v(-(HANG.fra + HANG.til) / 2, -(R_BOR - 6), 0),
        tm_kegle_op: v(-12, 11.6 * Math.cos(0.9), 11.6 * Math.sin(0.9)),
        tm_kegle_ned: v(14, 13.3 * Math.cos(0.9), 13.3 * Math.sin(0.9)),
        tm_pickoff: v(-PICK_X, R_BOR + 14, 0.5),
        tm_hus: v(40, R_HUS - 3, 0),
        tm_flange: v(L2 - T1 / 2, -FL.D / 2 + 12, 0),
        tm_lme: v(38, C - 70, 34),
        tm_q: v(-L2 - 30, 16 * Math.cos(Math.PI / 8), 16 * Math.sin(Math.PI / 8)),
        tm_modtryk: v(L2 + 30, 16 * Math.cos(Math.PI / 8), 16 * Math.sin(Math.PI / 8)),
        tm_n: v(0, R_NAV + 4, 6),
        tm_k: v(18, C - 120, -6.8),
        tm_svaev: v(7.6, -6, 12),
        tm_puls: v(PICK_X + 1.4, R_BOR + 20, 1),
        tm_felt: v(-PICK_X - 5, R_BOR + 1, 1.5),
      },
      lagObjekter: { tryk: [strøm.gruppe], strom: [puls.gruppe, felt.gruppe] },
      kamera: { position: [5.0, 3.6, 10.8], mål: [0, 0, -0.2] },
      opdater(t) {
        θ += OMEGA * Math.max(0, Math.min(0.1, t - tForrige));
        tForrige = t;
        rotor.rotation.x = -θ;
        strøm.opdater(t);
        const styrke = Math.cos(VINGER * θ);
        puls.opdater(t, styrke);
        felt.opdater(t, 0.6 + 0.4 * styrke);
      },
      enhedPrMm: mm(1),
    };
  },
};

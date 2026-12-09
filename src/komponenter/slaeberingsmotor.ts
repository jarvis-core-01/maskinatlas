// Slæberingsmotor (asynkronmotor med viklet rotor) VEM SPER 160 M4, tegnet efter VEM's hovedkatalog, kapitel seks
// "Slip-ring motors": valgdata (effekt, omdrejningstal, virkningsgrad, effektfaktor, strøm, rotorspænding og -strøm,
// kippemoment, inertimoment, masse), måltabellen for fodmotoren (akselhøjde, længde, husets diameter, højde til
// klemkassen, fødder, akselende, klemkasse og slæberingsrum), lejetabellen og tabellen over slæberingssystemet (lejer
// i begge ender, slæberingslegemets mål, børsteholdere og kulbørster) og snittegningen med de nummererede dele (hus,
// endeskjolde, fødder, rotor, lejer, klemkasse, ventilator, ventilatorskærm, slæberingssystem og servicedæksel).
// Pakkernes og viklingernes mål og ringenes bredde er antaget efter snittegningen.
// x er akslen med drivenden mod −x (x = 0 ved akselskulderen), y er op med y = 0 ved fødderne, og forsiden (z > 0)
// er skåret væk.
import type * as THREE from 'three';
import { drej, strømbånd, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra måltabellen (SPER 160 M, IM B3). Mål i mm.
const H = 160; // akselhøjde
const AC = 313; // husets diameter
const L = 762; // længde fra akselskulderen
const HD = 402; // højde til klemkassens top
const D = 42; // akselendens diameter
const E = 110; // akselendens længde
const AB = 296; // fødernes bredde
const C = 108; // fra skulderen til første fodhul
const B = 210; // mellem fodhullerne på langs
const HA = 18; // fodens tykkelse
const LL = 167; // klemkassens længde
const AG = 193; // klemkassens bredde
const LL2 = 140; // slæberingsrummets dæksel, længde
const AG2 = 272; // slæberingsrummets dæksel, bredde
// Fra tabellen over slæberingssystemet: slæberingslegemet E 120 x 65
const R_RING = 120 / 2;
const R_NAV = 65 / 2;
// Antaget efter snittegningen
const R_HUS = AC / 2;
const X_STATOR: [number, number] = [200, 420];
const MIDT = 330;

export const slaeberingsmotor: Komponent = {
  id: 'slaeberingsmotor',
  titel: 'Slæberingsmotor',
  beskrivelse: 'Asynkronmotor med viklet rotor, skåret op på langs. Rotoren har en trefaset vikling i stedet for et kortslutningsbur, og viklingens ender er ført ud til tre slæberinge på akslen. Kulbørster glider på ringene, så rotorkredsen kan forbindes til en startmodstand uden for motoren. Det giver stort startmoment ved lille startstrøm.',
  fag: 'Elektriske maskiner',
  kilde: {
    titel: 'Low voltage electrical machines, chapter 6: Slip-ring motors',
    udgiver: 'VEM',
    udgave: 'Hauptkatalog KAP6 (en)',
    url: 'https://vem-group.com/files/downloads/kataloge/niederspannung/VEM-Hauptkatalog_KAP6_en.pdf',
    model: 'SPER 160 M4, IM B3',
    maal: [
      'Akselhøjden, længden, husets diameter, højden til klemkassen, fødernes bredde, hulafstande og tykkelse, akselenden og klemkassens og slæberingsrummets mål (måltabellen for fodmotoren)',
      'Effekt, omdrejningstal, virkningsgrad, effektfaktor, strøm, rotorspænding og rotorstrøm, kippemoment, inertimoment og masse (valgtabellen)',
      'Lejerne i begge ender, slæberingslegemets diameter og boring, børsteholderne og kulbørsterne (lejetabellen og tabellen over slæberingssystemet)',
      'Hus, endeskjolde, fødder, rotor, lejer, klemkasse, ventilator, ventilatorskærm, slæberingssystem i huset i drivenden og servicedæksel, og ringe og børster af bronze og metalgrafit (snittegningen og beskrivelsen)',
    ],
    antaget: [
      'Stator- og rotorpakkens længde og diametre, viklingernes form og ringenes bredde er antaget efter snittegningen',
      'Børsteholderne og ledningerne fra rotorviklingen er forenklede, køleribberne er vist som en glat kappe, og ventilatorens og klemkassens form og fødderne er antaget',
      'Startmodstanden uden for motoren er ikke tegnet',
    ],
    stykliste: 'Snittegningen og tabellerne i kataloget',
  },
  dele: [
    { navn: 'Hus', label: 'sr_hus' },
    { navn: 'Stator med vikling', label: 'sr_stator' },
    { navn: 'Rotor med trefaset vikling', label: 'sr_rotor' },
    { navn: 'Aksel', label: 'sr_aksel' },
    { navn: 'Lejer', label: 'sr_lejer' },
    { navn: 'Ventilator og ventilatorskærm', label: 'sr_ventilator' },
    { navn: 'Klemkasse', label: 'sr_klemkasse' },
    { navn: 'Fødder', label: 'sr_fod' },
    { navn: 'Slæberinge', label: 'sr_ringe' },
    { navn: 'Kulbørster i holdere', label: 'sr_boerster' },
    { navn: 'Servicedæksel', label: 'sr_daeksel' },
  ],
  labels: [
    { id: 'sr_hus', lag: 'dele', gruppe: 'Motor', navn: 'Hus', def: 'Huset bærer statoren og leder varmen ud til køleluften fra ventilatoren.' },
    { id: 'sr_stator', lag: 'dele', gruppe: 'Motor', navn: 'Stator', def: 'Statorviklingen sluttes til nettet og laver et drejefelt, ligesom i en kortslutningsmotor.' },
    { id: 'sr_rotor', lag: 'dele', gruppe: 'Motor', navn: 'Rotor', def: 'Rotoren har en trefaset vikling i stedet for et kortslutningsbur. Viklingens ender føres ud til slæberingene.' },
    { id: 'sr_aksel', lag: 'dele', gruppe: 'Motor', navn: 'Aksel', def: 'Akslen overfører momentet fra motoren til den drevne maskine gennem akselenden med kile.' },
    { id: 'sr_lejer', lag: 'dele', gruppe: 'Motor', navn: 'Lejer', def: 'Kuglelejer i begge endeskjolde bærer rotoren. I denne størrelse er de smurt for livstid.' },
    { id: 'sr_ventilator', lag: 'dele', gruppe: 'Motor', navn: 'Ventilator', def: 'Ventilatoren på akslen blæser luft hen over huset og køler lige godt i begge omløbsretninger.' },
    { id: 'sr_klemkasse', lag: 'dele', gruppe: 'Motor', navn: 'Klemkasse', def: 'I klemkassen tilsluttes statoren til nettet og ledningerne fra børsterne til startmodstanden.' },
    { id: 'sr_fod', lag: 'dele', gruppe: 'Motor', navn: 'Fod', def: 'Motoren står på fødder, som boltes fast til underlaget.' },
    { id: 'sr_ringe', lag: 'dele', gruppe: 'Slæberinge', navn: 'Slæberinge', def: 'Tre ringe af bronze på et isoleret nav, én for hver fase i rotorviklingen. De sidder i huset i drivenden og drejer med rotoren.' },
    { id: 'sr_boerster', lag: 'dele', gruppe: 'Slæberinge', navn: 'Kulbørster', def: 'Børster af metalgrafit i dobbelte holdere glider på ringene og fører rotorstrømmen ud. De slides og skal ses efter.' },
    { id: 'sr_daeksel', lag: 'dele', gruppe: 'Slæberinge', navn: 'Servicedæksel', def: 'Gennem servicedækslet kommer man til slæberingene og børsterne.' },
    { id: 'sr_rotorstroem', lag: 'effekt', navn: 'Rotorstrøm', symbol: 'I₂', enhed: 'A', def: 'Strømmen i rotorviklingen går gennem slæberingene og børsterne ud til startmodstanden. Katalogets tal gælder med kortsluttede ringe.' },
    { id: 'sr_startmodstand', lag: 'effekt', navn: 'Startmodstand', symbol: 'R_s', enhed: 'Ω', def: 'Med en modstand i rotorkredsen kan startmomentet øges og startstrømmen sænkes. Når motoren er oppe i fart, kobles modstanden ud, og ringene kortsluttes.' },
    { id: 'sr_kippemoment', lag: 'effekt', navn: 'Kippemoment', symbol: 'M_k', enhed: 'Nm', def: 'Det største moment, motoren kan give. Kataloget angiver det i forhold til mærkemomentet.' },
    { id: 'sr_effekt', lag: 'effekt', navn: 'Mærkeeffekt', symbol: 'P', enhed: 'kW', def: 'Den mekaniske effekt på akslen ved mærkedrift.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 115; // 1 enhed = 115 mm
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const std = (farve: number, metal = 0.4, ru = 0.5, klip = true) =>
      new T.MeshStandardMaterial({ color: farve, metalness: metal, roughness: ru, side: T.DoubleSide, clippingPlanes: klip ? snit : [] });
    const hus = std(0x3f6c9a, 0.35, 0.5); // VEM-blå
    const blik = std(0x7a8794, 0.5, 0.45);
    const kobber = std(0xb8733e, 0.6, 0.4);
    const pakke = std(0x4a4f56, 0.5, 0.45);
    const stål = std(0xb9c0c8, 0.6, 0.35);
    const bronze = std(0xc59a52, 0.6, 0.35);
    const isolering = std(0x5a3b26, 0.1, 0.7);
    const kul = std(0x2b2d30, 0.1, 0.8);
    const lejeMat = std(0x8a929b, 0.5, 0.4);
    const kugler = std(0x30343a, 0.5, 0.4);
    const gruppe = new T.Group();
    const g = new T.Group();
    g.position.x = mm(-MIDT);
    gruppe.add(g);
    const KILE: Kile = [Math.PI / 2, (3 * Math.PI) / 2];
    const akse = new T.Group();
    akse.rotation.y = Math.PI / 2;
    akse.position.y = mm(H);
    g.add(akse);
    const dr = (pkt: [number, number][], mat: THREE.Material, far: THREE.Object3D = akse, kile: Kile | null = KILE) =>
      far.add(drej(T, pkt.map(([a, r]) => [mm(r), mm(a)] as [number, number]), mat, kile ? { kile, segmenter: 64 } : { segmenter: 48 }));
    const ring = (a0: number, a1: number, r0: number, r1: number, mat: THREE.Material, far: THREE.Object3D = akse, kile: Kile | null = KILE) =>
      dr([[a0, r0], [a0, r1], [a1, r1], [a1, r0]], mat, far, kile);
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material, far: THREE.Object3D = g) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), mat);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      far.add(me);
      return me;
    };

    // Huset, endeskjoldene og ventilatorskærmen
    ring(40, 570, R_HUS - 12, R_HUS, hus);
    dr([[0, 55], [0, 70], [8, 70], [8, R_HUS], [40, R_HUS], [40, 55]], hus); // endeskjoldet i drivenden
    dr([[560, 50], [560, R_HUS], [600, R_HUS], [600, 50]], hus); // endeskjoldet i den anden ende
    ring(600, L - 6, R_HUS - 7, R_HUS, blik); // ventilatorskærmen
    ring(L - 6, L, 30, R_HUS, blik);
    // Lejerne: 6310 i drivenden og 6309 i den anden ende
    for (const [a0, a1, d, Dy] of [[10, 37, 50, 110], [565, 590, 45, 100]]) {
      ring(a0, a1, d / 2, d / 2 + 7, lejeMat);
      ring(a0, a1, Dy / 2 - 7, Dy / 2, lejeMat);
      ring(a0 + 2, a1 - 2, d / 2 + 7, Dy / 2 - 7, kugler);
    }
    // Statoren med viklingsender og rotoren med trefaset vikling
    const [xs0, xs1] = X_STATOR;
    ring(xs0, xs1, 90, R_HUS - 12, pakke);
    for (const [a0, a1] of [[xs0 - 42, xs0], [xs1, xs1 + 42]]) ring(a0, a1, 96, 130, kobber);
    ring(xs0, xs1, 30, 88, pakke);
    for (const [a0, a1] of [[xs0 - 30, xs0], [xs1, xs1 + 30]]) ring(a0, a1, 48, 84, kobber);
    // Akslen med slæberingene på et isoleret nav og ledningerne fra rotorviklingen
    dr([[0, 0], [0, 25], [45, 25], [45, R_NAV], [175, R_NAV], [175, 30], [560, 30], [560, 22.5], [620, 22.5], [620, 20], [690, 20], [690, 0]], stål);
    ring(60, 165, R_NAV, 45, isolering);
    const ringeX = [70, 100, 130];
    for (const x of ringeX) ring(x, x + 16, 45, R_RING, bronze);
    for (const x of ringeX) ring(x + 8, xs0 - 30, 40, 47, kobber); // ledningerne fra rotorviklingen gennem navet til hver ring
    // Akselenden med kile (drejer)
    const ende = new T.Group();
    akse.add(ende);
    ring(-E, 0, 0, D / 2, stål, ende, null);
    const kilestykke = new T.Mesh(new T.BoxGeometry(mm(12), mm(8), mm(80)), stål);
    kilestykke.position.set(0, mm(D / 2 + 2), mm(-E / 2));
    ende.add(kilestykke);
    // Ventilatoren (drejer)
    const vent = new T.Group();
    vent.position.set(mm(650), mm(H), 0);
    g.add(vent);
    vent.add(new T.Mesh(new T.CylinderGeometry(mm(30), mm(30), mm(40), 24), blik).rotateZ(Math.PI / 2));
    for (let i = 0; i < 8; i++) {
      const blad = new T.Mesh(new T.BoxGeometry(mm(36), mm(110), mm(4)), blik);
      blad.position.y = mm(30 + 55);
      const h = new T.Group();
      h.rotation.x = (2 * Math.PI * i) / 8;
      h.add(blad);
      vent.add(h);
    }
    // Børsterne i dobbelte holdere over ringene, holderbolten og beslaget til huset
    for (const x of ringeX) {
      for (const z0 of [-9, 1]) kasse(x + 3, x + 13, H + R_RING, H + R_RING + 25, z0, z0 + 8, kul); // to børster i den dobbelte holder
      kasse(x + 1, x + 15, H + R_RING + 12, H + R_RING + 32, -11, 11, blik);
    }
    kasse(60, 150, H + R_RING + 32, H + R_RING + 40, -6, 6, isolering);
    kasse(55, 63, H + R_RING + 32, H + R_HUS - 12, -10, 10, blik);
    // Servicedækslet over slæberingsrummet og klemkassen
    kasse(55, 55 + LL2, H + R_HUS - 14, H + R_HUS + 18, -AG2 / 2, AG2 / 2, hus);
    kasse(300, 300 + LL, H + R_HUS - 14, HD, -AG / 2, AG / 2, hus);
    // Fødderne
    const yFod = H - Math.sqrt(R_HUS ** 2 - (AB / 2 - 40) ** 2) + 5; // op til husets underside
    for (const s of [-1, 1]) kasse(C - 40, C + B + 40, 0, yFod, s > 0 ? AB / 2 - 40 : -AB / 2, s > 0 ? AB / 2 : -AB / 2 + 40, hus);

    // Rotorstrømmen (laget "effekt"): fra rotorviklingen ad ledningen til ringen, op gennem børsten til klemkassen
    const P = (pkt: number[][]) => pkt.map(([x, y]) => [mm(x), mm(y), mm(3)] as [number, number, number]);
    const strøm = strømbånd(T, [P([[xs0 - 15, H + 66], [150, H + 40], [ringeX[0] + 8, H + 40], [ringeX[0] + 8, H + R_RING], [ringeX[0] + 8, H + R_RING + 30], [200, H + R_HUS - 30], [330, H + R_HUS + 20], [380, HD - 30]])], {
      start: 0xf2c94c, slut: 0xf29d38, radius: mm(4), fart: 0.35, antal: 7, opacitet: 0.9,
    });
    g.add(strøm.gruppe);

    const stil = (t: number) => {
      const ψ = t * 5;
      ende.rotation.z = ψ;
      vent.rotation.x = ψ;
    };
    stil(0);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x - MIDT), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        sr_hus: p(480, H + R_HUS - 6),
        sr_stator: p(300, H + 115),
        sr_rotor: p(300, H + 60),
        sr_aksel: p(-60, H + D / 2),
        sr_lejer: p(23, H + 40),
        sr_ventilator: p(650, H + 30, 0),
        sr_klemkasse: p(380, HD, -AG / 2 + 20),
        sr_fod: p(C, 50, -AB / 2 + 20),
        sr_ringe: p(108, H + R_RING),
        sr_boerster: p(78, H + R_RING + 20),
        sr_daeksel: p(120, H + R_HUS + 18, -40),
        sr_rotorstroem: p(150, H + 40, 3),
        sr_startmodstand: p(380, HD - 30, 3),
        sr_kippemoment: p(-E / 2, H - D / 2),
        sr_effekt: p(-E / 2, H + D / 2 + 6),
      },
      lagObjekter: { effekt: [strøm.gruppe] },
      kamera: { position: [2.4, 3.6, 11.8], mål: [0.2, 1.5, 0] },
      opdater(t) {
        stil(t);
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

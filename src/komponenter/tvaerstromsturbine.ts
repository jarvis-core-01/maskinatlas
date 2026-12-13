// Tværstrømsturbine (Michell-Banki), tegnet efter Mehr, Durali, Khakrand og Hoghooghi: "A Novel Design and Performance
// Optimization Methodology for Hydraulic Cross-Flow Turbines using Successive Numerical Simulations" (arXiv 1702.07043):
// løberens diameter og længde (tabel 3), det optimerede diameterforhold, antal skovle, indløbsbue og angrebsvinkel (tabel
// 4), skovlenes indløbs- og udløbsvinkel og formlerne for skovlradius, centervinkel og dysehøjde (bilag A), opbygningen
// (fig. 1) og den færdige dyse med reguleringsskovl (fig. 10).
// Løberens akse er z; tegningens plan er xy med y opad. Vandet kommer fra venstre gennem dysen, rammer løberen foroven
// og løber ud forneden. Løberen drejer med uret set forfra. Den forreste sideplade er tegnet som glas.
import type * as THREE from 'three';
import { cylZ, materialer, modUret, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra artiklen (tabel 3 og 4, bilag A). Mål i mm og grader.
const D1 = 300; // løberens ydre diameter
const B = 165; // løberens længde (bredde)
const FORHOLD = 0.68; // indre til ydre diameter (optimeret)
const SKOVLE = 35; // antal skovle (optimeret)
const BETA1 = 30; // skovlens indløbsvinkel mod omkredsen
const ALFA1 = 16; // dysens angrebsvinkel
const INDLOB = 110; // indløbsbuen i den endelige turbine (optimum i trin to var firs grader; afsnit 4.2.4)
// Afledt med artiklens formler (A.5, A.8 og A.9)
const R1 = D1 / 2;
const R2 = FORHOLD * R1;
const RHO = (R1 * R1 - R2 * R2) / (2 * R1 * Math.cos((BETA1 * Math.PI) / 180)); // skovlens radius
const SN = Math.sin((ALFA1 * Math.PI) / 180) * R1 * ((INDLOB * Math.PI) / 180); // dysens højde (strålens tykkelse)
// Antaget: skovlens og endeskivernes tykkelse, husets og dysens form (efter fig. 10), akselstumper og lejer
const T_SKOVL = 4;
const SKIVE = { r: R1 + 3, t: 10 };
const R_AKSEL = 30; // akslen gennem løberen
const SIDE = { z: B / 2 + 12, t: 10 }; // sidepladernes inderside og tykkelse
const HUS = { x: [-230, 200], top: 245, bund: -300 };
const BUE = { fra: 90 - INDLOB / 2, til: 90 + INDLOB / 2 }; // indløbsbuen midt foroven (grader fra +x)

export const tvaerstromsturbine: Komponent = {
  id: 'tvaerstromsturbine',
  titel: 'Tværstrømsturbine',
  beskrivelse: 'Vandturbine, hvor vandet løber to gange gennem den samme løber: en flad stråle fra dysen rammer skovlene foroven, løber ind gennem dem, krydser det tomme rum i midten og løber ud gennem skovlene forneden. Den er enkel at bygge og har en flad virkningsgradskurve, så den bruges i små vandkraftværker.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'A Novel Design and Performance Optimization Methodology for Hydraulic Cross-Flow Turbines using Successive Numerical Simulations',
    udgiver: 'G. Mehr, M. Durali, M. H. Khakrand og H. Hoghooghi (arXiv)',
    udgave: 'arXiv:1702.07043v4 (preprint, 2021)',
    url: 'https://arxiv.org/pdf/1702.07043',
    model: 'Den endelige turbine med D1 300 mm og 35 skovle',
    maal: [
      'Løberens diameter og længde, diameterforholdet og antallet af skovle',
      'Skovlenes indløbsvinkel og udløbsvinkel; skovlenes radius og centervinkel er regnet med artiklens formler',
      'Dysens angrebsvinkel og indløbsbuen i den endelige turbine; dysens højde er regnet med artiklens formel',
      'Opbygningen: dyse med én drejelig reguleringsskovl, der kan lukke helt, løber med aksel gennem midten og hus',
    ],
    antaget: [
      'Skovlenes og endeskivernes tykkelse og skivernes diameter; skovlene er cirkelbuer som i artiklens udgangspunkt, mens den optimerede løber har et vingeprofil',
      'Dysens og reguleringsskovlens form er skitseret efter artiklens figur uden mål, og dysen er lige så bred som løberen; huset, akslens diameter og lejerne er antaget',
      'Indløbsbuen er lagt foroven, og den forreste sideplade og endeskive er tegnet gennemsigtige, så løberen ses',
    ],
    stykliste: 'Delene i artiklens figur af en tværstrømsturbine: dyse, reguleringsskovl, løber og hus; overgangen fra det runde rør til dysen er ikke tegnet',
  },
  dele: [
    { navn: 'Løber med endeskiver', label: 'tt_lober' },
    { navn: 'Skovle', label: 'tt_skovl' },
    { navn: 'Dyse', label: 'tt_dyse' },
    { navn: 'Reguleringsskovl', label: 'tt_reg' },
    { navn: 'Hus med sideplader', label: 'tt_hus' },
    { navn: 'Aksel og lejer', label: 'tt_aksel' },
  ],
  labels: [
    { id: 'tt_lober', lag: 'dele', gruppe: 'Løber', navn: 'Løber', def: 'To endeskiver med skovlene imellem som et tromlehjul. Akslen går gennem midten af rummet, som vandet krydser.' },
    { id: 'tt_skovl', lag: 'dele', gruppe: 'Løber', navn: 'Skovle', def: 'Krumme skovle, her tegnet som cirkelbuer som i artiklens udgangspunkt; den optimerede løber har et vingeprofil. Ved yderkanten står de skråt, så vandet glider ind langs dem; ved inderkanten står de lige ud fra centrum. Vinklerne er regnet, så vandet ved nominel drift rammer skovlen uden stød.' },
    { id: 'tt_aksel', lag: 'dele', gruppe: 'Løber', navn: 'Aksel og lejer', def: 'Akslen går gennem løberen og løber i lejer uden for husets sideplader.' },
    { id: 'tt_dyse', lag: 'dele', gruppe: 'Hus og dyse', navn: 'Dyse', def: 'Dysen har et firkantet tværsnit og gør vandet til en flad stråle, der rammer løberen over en del af omkredsen med en lille vinkel til omkredsen.' },
    { id: 'tt_reg', lag: 'dele', gruppe: 'Hus og dyse', navn: 'Reguleringsskovl', def: 'En drejelig skovl i dysen. Den regulerer vandmængden og kan lukke dysen helt, så turbinen kan standses.' },
    { id: 'tt_hus', lag: 'dele', gruppe: 'Hus og dyse', navn: 'Hus', def: 'Huset holder dysen og fører vandet ned i afløbet under løberen.' },
    { id: 'tt_trin1', lag: 'tryk', navn: 'Første gennemløb', def: 'Strålen rammer skovlene ved yderkanten og løber indad mellem dem. Her afgiver vandet en stor del af sin energi.' },
    { id: 'tt_midte', lag: 'tryk', navn: 'Rummet i midten', def: 'Vandet krydser rummet i løberen som en fri stråle. Ved store indløbsbuer rammer en del af det akslen, og det koster virkningsgrad.' },
    { id: 'tt_trin2', lag: 'tryk', navn: 'Andet gennemløb', def: 'Forneden løber vandet ud gennem skovlene igen, nu indefra og ud, og giver resten af sin energi til løberen, før det falder ned i afløbet.' },
    { id: 'tt_dellast', lag: 'effekt', navn: 'Delvis last', def: 'Virkningsgraden er næsten flad over et stort område af vandmængden. Med en løber delt i to celler, en tredjedel og to tredjedele af bredden, kan turbinen holde en god virkningsgrad fra omkring en sjettedel til designvandmængden.' },
  ],
  byg(T): Model {
    const m = materialer(T);
    const mm = (x: number) => x / 120; // 1 enhed = 120 mm
    const gruppe = new T.Group();
    gruppe.position.set(mm(110), mm(70), 0);
    const v2 = (x: number, y: number) => new T.Vector2(mm(x), mm(y));
    const rad = (g: number) => (g * Math.PI) / 180;
    const glas = m.glas.clone();
    glas.clippingPlanes = [];
    glas.side = T.FrontSide;

    // Flad form (mm) trukket langs z fra z0 til z1
    const langsZ = (form: THREE.Shape, z0: number, z1: number, mat: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.ExtrudeGeometry(modUret(T, form, 32), { depth: mm(z1 - z0), bevelEnabled: false, curveSegments: 32 }), mat);
      me.position.z = mm(z0);
      far.add(me);
      return me;
    };
    // En væg langs en polylinje med tykkelsen t: forskudt t/2 til hver side
    const væg = (pkt: [number, number][], t: number) => {
      const n = pkt.length;
      const normal = (i: number) => {
        const [x0, y0] = pkt[Math.max(0, i - 1)];
        const [x1, y1] = pkt[Math.min(n - 1, i + 1)];
        const l = Math.hypot(x1 - x0, y1 - y0);
        return [-(y1 - y0) / l, (x1 - x0) / l];
      };
      const venstre = pkt.map(([x, y], i) => v2(x + (normal(i)[0] * t) / 2, y + (normal(i)[1] * t) / 2));
      const højre = pkt.map(([x, y], i) => v2(x - (normal(i)[0] * t) / 2, y - (normal(i)[1] * t) / 2));
      return new T.Shape([...venstre, ...højre.reverse()]);
    };

    // Løberen: skovlene som cirkelbuer. Buen går fra yderkanten (vinklen β1 mod omkredsen, indad og fremad) til
    // inderkanten, hvor den står radialt. Regnet for omløb mod uret og spejlet, så løberen drejer med uret.
    const løber = new T.Group();
    gruppe.add(løber);
    // Den bageste endeskive i en mørkere tone, så skovlene og det tomme rum i midten skiller sig ud
    const bagSkive = m.roterendeHel.clone() as THREE.MeshStandardMaterial;
    bagSkive.color.setHex(0x8e4f33);
    const skovlForm = (() => {
      const b1 = rad(BETA1);
      const d1 = [-Math.sin(b1), Math.cos(b1)];
      const C = [R1 - RHO * d1[1], RHO * d1[0]];
      const dC = Math.hypot(C[0], C[1]);
      const a = (R2 * R2 - RHO * RHO + dC * dC) / (2 * dC);
      const h = Math.sqrt(R2 * R2 - a * a);
      const e = [C[0] / dC, C[1] / dC];
      const P2 = [a * e[0] - h * e[1], a * e[1] + h * e[0]];
      const φ0 = Math.atan2(-C[1], R1 - C[0]);
      const φ1 = Math.atan2(P2[1] - C[1], P2[0] - C[0]);
      const ud: THREE.Vector2[] = [];
      const ind: THREE.Vector2[] = [];
      for (let i = 0; i <= 24; i++) {
        const φ = φ0 + ((φ1 - φ0) * i) / 24;
        // spejlet i x, så løberen drejer med uret
        ud.push(v2(-(C[0] + (RHO + T_SKOVL / 2) * Math.cos(φ)), C[1] + (RHO + T_SKOVL / 2) * Math.sin(φ)));
        ind.push(v2(-(C[0] + (RHO - T_SKOVL / 2) * Math.cos(φ)), C[1] + (RHO - T_SKOVL / 2) * Math.sin(φ)));
      }
      return new T.Shape([...ud, ...ind.reverse()]);
    })();
    for (let k = 0; k < SKOVLE; k++) {
      const s = langsZ(skovlForm, -B / 2, B / 2, m.roterendeHel, løber);
      s.rotation.z = (k * 2 * Math.PI) / SKOVLE;
    }
    for (const sz of [-1, 1]) {
      // Den forreste endeskive er gennemsigtig, så skovlene og rummet i midten ses
      const skive = cylZ(T, mm(SKIVE.r), mm(sz > 0 ? B / 2 : -B / 2 - SKIVE.t), mm(sz > 0 ? B / 2 + SKIVE.t : -B / 2), sz > 0 ? glas : bagSkive, 0, 64);
      if (sz > 0) skive.add(new T.LineSegments(new T.EdgesGeometry((skive as THREE.Mesh).geometry, 30), new T.LineBasicMaterial({ color: 0xe58a5c })));
      løber.add(skive);
      // Akselstump med nav
      løber.add(cylZ(T, mm(40), mm(sz > 0 ? B / 2 + SKIVE.t : -B / 2 - SKIVE.t - 20), mm(sz > 0 ? B / 2 + SKIVE.t + 20 : -B / 2 - SKIVE.t), m.roterendeHel, 0, 40));
    }
    løber.add(cylZ(T, mm(R_AKSEL), mm(-SIDE.z - SIDE.t - 60), mm(SIDE.z + SIDE.t + 60), m.staal, 0, 32)); // akslen går gennem løberen

    // Huset: sideplader (bagest massiv, forrest glas), top og sider, afløbet forneden er åbent
    const omrids = () => new T.Shape([
      v2(-470, 282), v2(-80, 282), v2(HUS.x[1] + 8, HUS.top + 8), v2(HUS.x[1] + 8, HUS.bund), v2(HUS.x[0] - 8, HUS.bund), v2(HUS.x[0] - 8, 40), v2(-470, 40),
    ]);
    const bag = omrids();
    bag.holes.push(new T.Path().absarc(0, 0, mm(27), 0, 2 * Math.PI, true));
    langsZ(bag, -SIDE.z - SIDE.t, -SIDE.z, m.fod);
    const forPlade = langsZ(omrids(), SIDE.z, SIDE.z + SIDE.t, glas);
    forPlade.add(new T.LineSegments(new T.EdgesGeometry(forPlade.geometry, 30), new T.LineBasicMaterial({ color: 0xaab2b9 })));
    const vægge: [number, number][][] = [
      // dysens overside: fra indløbet ned til buens forreste ende
      [[-470, 262], [-250, 257], [-80, 242], [40, 205], [105, 150], [R1 * 1.02 * Math.cos(rad(BUE.fra)), R1 * 1.02 * Math.sin(rad(BUE.fra))]],
      // dysens underside: fra indløbet op til buens bageste ende
      [[-470, 60], [-300, 64], [-210, 72], [R1 * 1.02 * Math.cos(rad(BUE.til)), R1 * 1.02 * Math.sin(rad(BUE.til))]],
      // husets top og sider
      [[-80, HUS.top], [HUS.x[1], HUS.top], [HUS.x[1], HUS.bund]],
      [[HUS.x[0], 70], [HUS.x[0], HUS.bund]],
    ];
    for (const pkt of vægge) langsZ(væg(pkt, 8), -SIDE.z, SIDE.z, m.hus);
    // Indløbsflangen
    {
      // En rektangulær ramme om dysens indløb (formen i (−z, y), trukket langs x)
      const zY = SIDE.z + SIDE.t + 30;
      const f = new T.Shape([v2(-zY, 20), v2(zY, 20), v2(zY, 302), v2(-zY, 302)]);
      f.holes.push(new T.Path([v2(-SIDE.z, 64), v2(-SIDE.z, 258), v2(SIDE.z, 258), v2(SIDE.z, 64)]));
      const geo = new T.ExtrudeGeometry(modUret(T, f, 8), { depth: mm(14), bevelEnabled: false });
      geo.rotateY(Math.PI / 2);
      const flange = new T.Mesh(geo, m.hus);
      flange.position.x = mm(-484);
      gruppe.add(flange);
    }
    // Afløbsflangen forneden
    {
      const zY = SIDE.z + SIDE.t + 30;
      const f = new T.Shape([v2(HUS.x[0] - 38, -zY), v2(HUS.x[1] + 38, -zY), v2(HUS.x[1] + 38, zY), v2(HUS.x[0] - 38, zY)]);
      f.holes.push(new T.Path([v2(HUS.x[0], -SIDE.z), v2(HUS.x[0], SIDE.z), v2(HUS.x[1], SIDE.z), v2(HUS.x[1], -SIDE.z)]));
      const geo = new T.ExtrudeGeometry(modUret(T, f, 8), { depth: mm(14), bevelEnabled: false });
      geo.rotateX(Math.PI / 2); // formens y bliver z, og ekstruderingen går nedad
      const flange = new T.Mesh(geo, m.hus);
      flange.position.y = mm(HUS.bund + 14);
      gruppe.add(flange);
    }
    // Reguleringsskovlen med sin drejetap
    const reg = new T.Group();
    reg.position.set(mm(-160), mm(176), 0);
    gruppe.add(reg);
    {
      const top: [number, number][] = [[-150, 0], [-144, 12], [-125, 20], [-90, 23], [-40, 19], [20, 10], [80, -4], [125, -20]];
      const bund: [number, number][] = [[125, -23], [80, -10], [20, -6], [-40, -12], [-90, -19], [-125, -18], [-144, -11]];
      const form = new T.Shape([...top, ...bund].map(([x, y]) => v2(x, y)));
      langsZ(form, -SIDE.z + 1, SIDE.z - 1, m.leje, reg);
      reg.add(cylZ(T, mm(12), mm(-SIDE.z - SIDE.t - 30), mm(SIDE.z + SIDE.t + 30), m.staal, 0, 24));
    }
    // Lejer uden for sidepladerne
    for (const sz of [-1, 1]) {
      const z0 = sz > 0 ? SIDE.z + SIDE.t : -SIDE.z - SIDE.t - 40;
      gruppe.add(cylZ(T, mm(45), mm(z0), mm(z0 + 40), m.leje, mm(25.5), 40));
    }

    // Vandet (laget tryk): fra indløbet gennem dysen, ind gennem skovlene foroven, over rummet i midten og ud gennem
    // skovlene forneden til afløbet. Farven går fra højt tryk og fart i dysen til lavt i afløbet.
    const P = (pk: [number, number][]) => pk.map(([x, y]) => [mm(x), mm(y), 0] as [number, number, number]);
    const strøm = strømbånd(T, [
      P([[-560, 228], [-300, 224], [-130, 212], [10, 170], [72, 128], [80, 40], [70, -60], [85, -150], [110, -260], [120, -440]]),
      P([[-560, 150], [-300, 135], [-170, 118], [-90, 112], [-45, 60], [0, -40], [20, -130], [40, -250], [45, -440]]),
      P([[-560, 95], [-300, 95], [-180, 100], [-115, 118], [-120, 60], [-80, -40], [-50, -140], [-30, -260], [-25, -440]]),
    ], { start: TRYKFARVER.høj, midt: TRYKFARVER.midt, slut: TRYKFARVER.lav, midtVed: 0.45, radius: mm(9), fart: 0.3, antal: 18, opacitet: 0.95 });
    gruppe.add(strøm.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z)).add(gruppe.position);
    return {
      gruppe,
      ankre: {
        tt_lober: p(0, -R1 - 3, B / 2 + SKIVE.t),
        tt_skovl: p(-R2 * Math.cos(rad(200)), R2 * Math.sin(rad(200)), B / 2 - 2),
        tt_aksel: p(0, 45, SIDE.z + SIDE.t + 20),
        tt_dyse: p(-330, 165, SIDE.z - 1),
        tt_reg: p(-200, 178, SIDE.z - 2),
        tt_hus: p(150, -300, -SIDE.z + 1),
        tt_trin1: p(-20, 150, 0),
        tt_midte: p(-70, 30, 0),
        tt_trin2: p(60, -120, 0),
        tt_dellast: p(-110, -100, 0),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [2.6, 1.8, 11.6], mål: [0, 0.05, 0] },
      opdater(t) {
        løber.rotation.z = -0.8 * t;
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

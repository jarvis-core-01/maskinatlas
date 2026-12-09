// Proportionalventil (forstyret proportional retningsventil) Bosch Rexroth 4WRZ 10, tegnet efter Rexroths datablad
// RE 29115 (udgave 2024-11): måltegningen for størrelse ti (hovedventilens længde og højde, spoleaksens højde,
// forstyreventilens længde, bredde og højde, den samlede højde og tilslutningsfladen med portene), snittegningen med de
// nummererede dele (styrespole, proportionalmagneter, forstyreventil, hovedventil, hovedspole, trykfjeder, trykkammer,
// nødbetjening) og funktionsbeskrivelsen. Boringen, kamrene, kanalerne og spolernes styrekanter er antaget efter
// snittegningen; huset er vist med flade snitflader, så boringen og kanalerne står som spor i snittet.
// x er spolernes akse, y er op med y = 0 ved tilslutningsfladen, og forsiden (z > 0) er skåret væk.
import type * as THREE from 'three';
import { drej, fjeder, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra måltegningen (størrelse ti, uden indbygget elektronik og uden trykreduktionsventil). Mål i mm.
const L_HOVED = 246; // hovedventilens længde over dækslerne
const H_HOVED = 86; // hovedventilens højde
const Y_AKSE = 35; // hovedspolens akse over tilslutningsfladen
const L_FOR = 227; // forstyreventilens længde over magneterne
const B_FOR = 48; // forstyreventilens bredde
const H_ALT = 180; // samlet højde
// Antaget efter snittegningen
const X_HUS: [number, number] = [81, 186]; // dækslets længde og husets længde fra måltegningen
const R_BOR = 11;
const KAMRE = { T: 95, A: 115, P: 133.5, B: 152, T1: 172 };
const Y_FOR = 113; // styrespolens akse
const SLAG = 5; // hovedspolens slag til hver side
const MIDT = 123; // midten i x

export const proportionalventil: Komponent = {
  id: 'proportionalventil',
  titel: 'Proportionalventil',
  beskrivelse: 'Forstyret proportional retningsventil, skåret op langs spolerne. Et elektrisk signal til en af de to proportionalmagneter flytter den lille styrespole, så styreolie trykker hovedspolen til den ene side, og en fjeder fører den tilbage. Jo større signal, jo længere flytter hovedspolen sig, og jo mere olie går fra P til A og fra B til T eller omvendt.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'Proportional directional valve, pilot-operated, without electrical position feedback, with or without on-board electronics (OBE), types 4WRZ and 4WRZE',
    udgiver: 'Bosch Rexroth AG',
    udgave: 'RE 29115, edition 2024-11',
    url: 'https://www.boschrexroth.com/media/e6d8ba4c-9901-48fa-a57a-f72d3baa5663',
    model: '4WRZ 10 uden indbygget elektronik og uden trykreduktionsventil',
    maal: [
      'Hovedventilens længde og højde, spoleaksens højde, forstyreventilens længde, bredde og højde og den samlede højde (måltegningen for størrelse ti)',
      'Tilslutningsfladen med portene P, A, B, de to tankporte og styreportene efter ISO-mønsteret (måltegningen)',
      'Forstyreventil med styrespole og to proportionalmagneter, hovedventil med hovedspole, trykfjeder og trykkammer og nødbetjening (snittegningen)',
      'Fjederen centrerer hovedspolen, og styreolien i trykkammeret flytter den i forhold til signalet: P til A og B til T eller P til B og A til T (funktionsbeskrivelsen)',
    ],
    antaget: [
      'Boringens, kamrenes og kanalernes mål og placering, forstyreventilens akse, spolernes styrekanter og fjederpakken med skiver og skuldre er antaget efter snittegningen',
      'Forstyreventilen og magneterne er forenklede: magneterne er tegnet runde, styrespolens kanter og styreoliens tilførsel er ikke tegnet, og styrekanternes progressive noter mangler',
      'Huset er vist med flade snitflader, så boringen og kanalerne står som spor i snittet',
    ],
    stykliste: 'Snittegningen og måltegningen i databladet',
  },
  dele: [
    { navn: 'Ventilhus', label: 'pr_hus' },
    { navn: 'Hovedspole', label: 'pr_hovedspole' },
    { navn: 'Trykfjeder', label: 'pr_fjeder' },
    { navn: 'Trykkammer', label: 'pr_trykkammer' },
    { navn: 'Porte', label: 'pr_porte' },
    { navn: 'Forstyreventil', label: 'pr_forstyreventil' },
    { navn: 'Styrespole', label: 'pr_styrespole' },
    { navn: 'Proportionalmagneter', label: 'pr_magnet' },
    { navn: 'Nødbetjening', label: 'pr_noedbetjening' },
    { navn: 'Stik', label: 'pr_stik' },
  ],
  labels: [
    { id: 'pr_hus', lag: 'dele', gruppe: 'Hovedventil', navn: 'Ventilhus', def: 'Huset har boringen til hovedspolen med et kammer for hver port og kanaler, der fører styreolien fra forstyreventilen ud til spolens ender.' },
    { id: 'pr_hovedspole', lag: 'dele', gruppe: 'Hovedventil', navn: 'Hovedspole', def: 'Spolens kolber dækker kamrene for A og B i midterstillingen. Flyttes spolen, åbner styrekanterne fra P til den ene port og fra den anden port til tanken, og åbningen vokser med slaget.' },
    { id: 'pr_fjeder', lag: 'dele', gruppe: 'Hovedventil', navn: 'Trykfjeder', def: 'Fjederen holder hovedspolen i midten, når magneterne er uden strøm, og fører den tilbage, når styretrykket falder.' },
    { id: 'pr_trykkammer', lag: 'dele', gruppe: 'Hovedventil', navn: 'Trykkammer', def: 'Styreolien i kammeret ved spolens ende skubber hovedspolen mod fjederen.' },
    { id: 'pr_porte', lag: 'dele', gruppe: 'Hovedventil', navn: 'Porte', def: 'P er tryk fra pumpen, A og B går til cylinderen eller motoren, og T går til tanken. Fladen har et standardiseret hulmønster.' },
    { id: 'pr_forstyreventil', lag: 'dele', gruppe: 'Forstyring', navn: 'Forstyreventil', def: 'En lille proportionalventil oven på hovedventilen. Den styrer styreolien til hovedspolens ender.' },
    { id: 'pr_styrespole', lag: 'dele', gruppe: 'Forstyring', navn: 'Styrespole', def: 'Den lille spole i forstyreventilen. Magneten flytter den, så den lukker styreolie ind til det ene kammer, mens det andet får forbindelse til tanken.' },
    { id: 'pr_magnet', lag: 'dele', gruppe: 'Forstyring', navn: 'Proportionalmagnet', def: 'Magnetens kraft vokser med strømmen, så styrespolen og dermed hovedspolen står i en stilling, der svarer til signalet.' },
    { id: 'pr_noedbetjening', lag: 'dele', gruppe: 'Forstyring', navn: 'Nødbetjening', def: 'Med nødbetjeningen kan styrespolen skubbes uden strøm, fx ved fejlfinding. Bruges den ved et uheld, kan maskinen bevæge sig uventet.' },
    { id: 'pr_stik', lag: 'dele', gruppe: 'Forstyring', navn: 'Stik', def: 'Magneterne får strøm gennem stikket fra en forstærker uden for ventilen.' },
    { id: 'pr_trykolie', lag: 'tryk', navn: 'Trykolie', def: 'Olien fra pumpen kommer ind i P og går ud i A eller B alt efter, hvilken vej hovedspolen er flyttet.' },
    { id: 'pr_returolie', lag: 'tryk', navn: 'Returolie', def: 'Olien fra den anden side af cylinderen kommer tilbage i B eller A og går til tanken.' },
    { id: 'pr_styreolie', lag: 'tryk', navn: 'Styreolie', def: 'En lille strøm af olie, som forstyreventilen sender til trykkammeret eller fjederkammeret, så hovedspolen flytter sig.' },
    { id: 'pr_signal', lag: 'effekt', navn: 'Styresignal', symbol: 'I', enhed: 'mA', def: 'Strømmen til magneten bestemmer, hvor langt spolerne flytter sig.' },
    { id: 'pr_flow', lag: 'effekt', navn: 'Volumenstrøm', symbol: 'q_V', enhed: 'l/min', def: 'Strømmen gennem ventilen vokser med åbningen og med trykfaldet over styrekanterne.' },
    { id: 'pr_hysterese', lag: 'effekt', navn: 'Hysterese', enhed: '%', def: 'Forskellen i strømmen ved samme signal, alt efter om signalet stiger eller falder. Databladet giver en største værdi.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 34; // 1 enhed = 34 mm
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const std = (farve: number, metal = 0.5, ru = 0.45, snitPlan = true) =>
      new T.MeshStandardMaterial({ color: farve, metalness: metal, roughness: ru, side: T.DoubleSide, clippingPlanes: snitPlan ? snit : [] });
    const hus = std(0x9aa5b0, 0.4, 0.5);
    const husMørk = std(0x6c757f, 0.4, 0.55);
    const forHus = std(0xa9b2bb, 0.4, 0.5);
    const stål = std(0xc9cfd6, 0.6, 0.3);
    const magnetHus = std(0x2f3338, 0.3, 0.55);
    const kobberA = std(0xb8733e, 0.6, 0.4);
    const kobberB = std(0xb8733e, 0.6, 0.4);
    const stikMat = std(0x1e2024, 0.1, 0.7);
    const gruppe = new T.Group();
    const g = new T.Group();
    g.position.x = mm(-MIDT);
    gruppe.add(g);
    const form = (pkt: [number, number][]) => new T.Shape(pkt.map(([x, y]) => new T.Vector2(mm(x), mm(y))));
    const plade = (pkt: [number, number][], z0: number, z1: number, mat: THREE.Material) => {
      const geo = new T.ExtrudeGeometry(form(pkt), { depth: mm(z1 - z0), bevelEnabled: false });
      geo.translate(0, 0, mm(z0));
      const me = new T.Mesh(geo, mat);
      g.add(me);
      return me;
    };
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), mat);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      g.add(me);
      return me;
    };
    // Drejede dele om x i højden y; den halvdel, der vender mod +z, er skåret væk
    const SNIT: Kile = [Math.PI / 2, (3 * Math.PI) / 2];
    const xAkse = (y: number) => {
      const a = new T.Group();
      a.rotation.y = Math.PI / 2;
      a.position.y = mm(y);
      g.add(a);
      return a;
    };
    const dr = (far: THREE.Object3D, pkt: [number, number][], mat: THREE.Material) => {
      const me = drej(T, pkt.map(([a, r]) => [mm(r), mm(a)] as [number, number]), mat, { kile: SNIT, segmenter: 48 });
      far.add(me);
      return me;
    };

    // Hovedventilens hus: snitpladerne foran boringens midte og en hel bagdel bag dem
    const [xa, xb] = X_HUS;
    const yb0 = Y_AKSE - R_BOR;
    const yb1 = Y_AKSE + R_BOR;
    const kamre = Object.values(KAMRE).map((c) => [c - 5, c + 5] as [number, number]);
    const hak: [number, number][] = [[xa, yb1]];
    for (const [k0, k1] of kamre) hak.push([k0, yb1], [k0, yb1 + 6], [k1, yb1 + 6], [k1, yb1]);
    hak.push([xb, yb1]);
    // Kanalerne fra forstyreventilen til spolens ender: to skrå boringer
    const kV = { top: [110.5, 115.5], ende: [49, 55] };
    const kH = { top: [130.5, 135.5], ende: [49, 55] };
    plade([...hak, [xb, kH.ende[0]], [kH.top[0], H_HOVED], [kV.top[1], H_HOVED], [xa, kV.ende[0]]], -R_BOR, 0, hus);
    plade([[xa, kV.ende[1]], [kV.top[0], H_HOVED], [xa, H_HOVED]], -R_BOR, 0, hus);
    plade([[xb, kH.ende[1]], [xb, H_HOVED], [kH.top[1], H_HOVED]], -R_BOR, 0, hus);
    const kanter = [xa, ...kamre.flat(), xb];
    for (let i = 0; i < kanter.length; i += 2) plade([[kanter[i], 0], [kanter[i + 1], 0], [kanter[i + 1], yb0], [kanter[i], yb0]], -R_BOR, 0, hus);
    kasse(xa, xb, 0, H_HOVED, -35, -R_BOR, husMørk); // bagdelen
    // Dækslerne: fjederkammeret til venstre og trykkammeret til højre
    const hovedAkse = xAkse(Y_AKSE);
    dr(hovedAkse, [[6, 4], [6, 30], [xa, 30], [xa, 18], [10, 18], [10, 4]], hus);
    dr(hovedAkse, [[18, 14], [18, 18], [20, 18], [20, 14]], hus); // skulderen for venstre skive
    dr(hovedAkse, [[76, 14], [76, 18], [78, 18], [78, 14]], hus); // skulderen for højre skive
    dr(hovedAkse, [[0, 0], [0, 12], [6, 12], [6, 0]], husMørk);
    dr(hovedAkse, [[xb, 20], [xb, 30], [240, 30], [240, 0], [226, 0], [226, 12], [200, 12], [200, 20]], hus);
    dr(hovedAkse, [[240, 0], [240, 14], [L_HOVED, 14], [L_HOVED, 0]], husMørk);
    // Hovedspolen (flytter sig langs x) og centreringsfjederen med skiver
    const spole = new T.Group();
    hovedAkse.add(spole);
    dr(spole, [[76, 0], [76, 5], [84, 5], [84, 10.8], [92, 10.8], [92, 6], [109, 6], [109, 10.8], [121, 10.8], [121, 6], [146, 6], [146, 10.8], [158, 10.8], [158, 6], [178, 6], [178, 10.8], [190, 10.8], [190, 5], [196, 5], [196, 0]], stål);
    dr(spole, [[16, 0], [16, 3], [76, 3], [76, 0]], stål); // fjederstangen
    dr(spole, [[16, 0], [16, 6], [19.5, 6], [19.5, 0]], stål); // møtrikken, der trækker venstre skive med
    const skiveV = new T.Group();
    const skiveH = new T.Group();
    hovedAkse.add(skiveV, skiveH);
    dr(skiveV, [[20, 4], [20, 16], [24, 16], [24, 4]], stål);
    dr(skiveH, [[72, 4], [72, 16], [76, 16], [76, 4]], stål);
    const fjederG = new T.Group();
    fjederG.add(fjeder(T, mm(12), mm(1.8), 0, mm(48), 7, stål, SNIT));
    hovedAkse.add(fjederG);

    // Forstyreventilen ovenpå: snitplader om styrespolens boring og en bagdel
    const [fa, fb] = [103, 2 * MIDT - 103];
    plade([[fa, Y_FOR + 4], [fb, Y_FOR + 4], [fb, 140], [fa, 140]], -4, 0, forHus);
    plade([[fa, H_HOVED], [kV.top[0], H_HOVED], [kV.top[0], Y_FOR - 4], [fa, Y_FOR - 4]], -4, 0, forHus);
    plade([[kV.top[1], H_HOVED], [kH.top[0], H_HOVED], [kH.top[0], Y_FOR - 4], [kV.top[1], Y_FOR - 4]], -4, 0, forHus);
    plade([[kH.top[1], H_HOVED], [fb, H_HOVED], [fb, Y_FOR - 4], [kH.top[1], Y_FOR - 4]], -4, 0, forHus);
    kasse(fa, fb, H_HOVED, 140, -B_FOR / 2, -4, husMørk);
    const forAkse = xAkse(Y_FOR);
    const styrespole = new T.Group();
    forAkse.add(styrespole);
    dr(styrespole, [[106, 0], [106, 3.9], [112, 3.9], [112, 2.5], [118, 2.5], [118, 3.9], [128, 3.9], [128, 2.5], [134, 2.5], [134, 3.9], [140, 3.9], [140, 0]], stål);
    // Magneterne: "b" til venstre og "a" til højre, hver med hus, spole, anker, trykstift og nødbetjening
    const xV = MIDT - L_FOR / 2;
    const ankre_: THREE.Group[] = [];
    for (const [side, kobber] of [[-1, kobberB], [1, kobberA]] as [number, THREE.Material][]) {
      const x = (a: number) => (side < 0 ? a : 2 * MIDT - a);
      const ring = (a0: number, a1: number, r0: number, r1: number, mat: THREE.Material, far: THREE.Object3D = forAkse) => {
        const [lo, hi] = [Math.min(x(a0), x(a1)), Math.max(x(a0), x(a1))];
        return dr(far, [[lo, r0], [lo, r1], [hi, r1], [hi, r0]], mat);
      };
      ring(30, fa, 16, 21, magnetHus);
      ring(30, 36, 0, 16, magnetHus);
      ring(40, 95, 9.5, 15.5, kobber);
      ring(36, fa, 7.5, 9, husMørk);
      const anker = new T.Group();
      forAkse.add(anker);
      ring(45, 96, 0, 7, stål, anker);
      ring(96, 106, 0, 2, stål, anker);
      ankre_.push(anker);
      ring(xV, 30, 0, 10, husMørk);
      const yStik = Y_FOR + 21;
      const stik = new T.Mesh(new T.BoxGeometry(mm(30), mm(H_ALT - yStik), mm(30)), stikMat);
      stik.position.set(mm(x(62)), mm((yStik + H_ALT) / 2), 0);
      g.add(stik);
    }

    // Strømmene (laget "tryk") foran snittet
    const P = (pkt: number[][]) => pkt.map(([x, y]) => [mm(x), mm(y), mm(3)] as [number, number, number]);
    const yS = Y_AKSE - 8;
    const { T: kT, A: kA, P: kP, B: kB, T1: kT1 } = KAMRE;
    const bånd = (pkt: number[][], start: number, slut: number) => {
      const b = strømbånd(T, [P(pkt)], { start, slut, radius: mm(2.2), fart: 0.3, antal: 6, opacitet: 0.9 });
      g.add(b.gruppe);
      return b;
    };
    const pa = bånd([[kP, -45], [kP, 10], [kP, yS], [(kP + kA) / 2, yS], [kA, yS], [kA, 10], [kA, -45]], TRYKFARVER.høj, TRYKFARVER.midt);
    const bt = bånd([[kB, -45], [kB, 10], [kB, yS], [(kB + kT1) / 2, yS], [kT1, yS], [kT1, 10], [kT1, -45]], TRYKFARVER.midt, TRYKFARVER.lav);
    const pb = bånd([[kP, -45], [kP, 10], [kP, yS], [(kP + kB) / 2, yS], [kB, yS], [kB, 10], [kB, -45]], TRYKFARVER.høj, TRYKFARVER.midt);
    const at = bånd([[kA, -45], [kA, 10], [kA, yS], [(kA + kT) / 2, yS], [kT, yS], [kT, 10], [kT, -45]], TRYKFARVER.midt, TRYKFARVER.lav);
    const styreH = bånd([[133, Y_FOR], [133, 95], [133, H_HOVED], [160, 70], [xb, 52], [195, 45], [210, Y_AKSE]], TRYKFARVER.høj, TRYKFARVER.midt);
    const styreV = bånd([[113, Y_FOR], [113, 95], [113, H_HOVED], [95, 70], [xa, 52], [70, 45], [50, Y_AKSE]], TRYKFARVER.høj, TRYKFARVER.midt);
    const strømLag = new T.Group();
    for (const b of [pa, bt, pb, at, styreH, styreV]) strømLag.add(b.gruppe);
    g.add(strømLag);

    const stil = (t: number) => {
      // Signalet til magnet "b" (positivt) eller "a" (negativt); hovedspolen følger lidt efter
      const u = Math.sin(0.5 * t);
      const uh = Math.sin(0.5 * t - 0.35);
      const s = -SLAG * uh; // "b" giver P til A og B til T (spolen mod venstre)
      spole.position.z = mm(s);
      skiveH.position.z = mm(Math.min(s, 0));
      skiveV.position.z = mm(Math.max(s, 0));
      const l0 = 24 + Math.max(s, 0);
      const l1 = 72 + Math.min(s, 0);
      fjederG.position.z = mm(l0);
      fjederG.scale.z = (l1 - l0) / 48;
      const sp = 1.2 * u;
      styrespole.position.z = mm(sp);
      ankre_[0].position.z = mm(Math.max(sp, 0));
      ankre_[1].position.z = mm(Math.min(sp, 0));
      (kobberB as THREE.MeshStandardMaterial).emissive.setHex(0xff7a1a).multiplyScalar(Math.max(u, 0) * 0.6);
      (kobberA as THREE.MeshStandardMaterial).emissive.setHex(0xff7a1a).multiplyScalar(Math.max(-u, 0) * 0.6);
      pa.gruppe.visible = bt.gruppe.visible = s < -0.6;
      pb.gruppe.visible = at.gruppe.visible = s > 0.6;
      styreH.gruppe.visible = u > 0.15;
      styreV.gruppe.visible = u < -0.15;
    };
    stil(0);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x - MIDT), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        pr_hus: p(88, 78),
        pr_hovedspole: p(kA, Y_AKSE + 10),
        pr_fjeder: p(48, Y_AKSE + 12),
        pr_trykkammer: p(213, Y_AKSE + 12),
        pr_porte: p(kP, 4),
        pr_forstyreventil: p(110, 132),
        pr_styrespole: p(MIDT, Y_FOR + 3),
        pr_magnet: p(60, Y_FOR + 16),
        pr_noedbetjening: p(xV + 5, Y_FOR + 10),
        pr_stik: p(62, Y_FOR + 50),
        pr_trykolie: p(kP, -40, 3),
        pr_returolie: p(kT1, -40, 3),
        pr_styreolie: p(160, 70, 3),
        pr_signal: p(2 * MIDT - 62, Y_FOR + 58),
        pr_flow: p(kA, -28, 3),
        pr_hysterese: p(MIDT, 140),
      },
      lagObjekter: { tryk: [strømLag] },
      kamera: { position: [3.0, 3.8, 10.8], mål: [0, 2.1, 0] },
      opdater(t) {
        stil(t);
        for (const b of [pa, bt, pb, at, styreH, styreV]) b.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        P: { punkt: p(kP, 0), retning: new T.Vector3(0, -1, 0), dn: 10 },
        A: { punkt: p(kA, 0), retning: new T.Vector3(0, -1, 0), dn: 10 },
        B: { punkt: p(kB, 0), retning: new T.Vector3(0, -1, 0), dn: 10 },
        T: { punkt: p(kT, 0), retning: new T.Vector3(0, -1, 0), dn: 10 },
      },
    };
  },
};

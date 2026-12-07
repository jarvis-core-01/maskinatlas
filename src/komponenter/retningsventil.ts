// Retningsventil (4/3 glidersventil med magneter) Bosch Rexroth 4WE 6 E6X/EG24N9K4, størrelse 6, tegnet efter Rexroth's
// datablad RE 23178 (udgave 2019-01): de ydre mål fra målskitsen for jævnspænding (s. 18), delene fra snittet (s. 10).
// Snittet er ikke målfast, så kamrene, glideren og fjedrene er skaleret efter det; portene i bunden følger
// hulbilledet ISO 4401-03, som databladet henviser til. Det står i kilde.antaget.
// Glideren ligger langs x midt i huset, magneterne sidder i hver ende, og bunden (y = 0) er monteringsfladen med
// portene P, T, A og B. Forsiden (z > 0) er skåret væk gennem glideren. Glideren er vist skubbet mod magnet b af magnet a (magnet a sidder mod −x).
import type * as THREE from 'three';
import { drej, fjeder, materialer, sekskant, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (RE 23178, s. 18). Mål i mm.
const HUS_L = 64; // husets længde mellem magneterne
const HUS_H = 51; // husets højde over monteringsfladen
const AKSE_Y = 23; // glidernes akse over monteringsfladen
const MAG_L = 88; // fra husets ende til magnetens ende med nødbetjening (241 i alt − 64) / 2, aflæst
const SPOLE_TOP = 92; // monteringsfladen → toppen af spolens stik
const DN = 6;
// Hulbilledet ISO 4401-03 (monteringsfladen): portene P og T midt på, A og B til hver side; mål fra mønstrets midte
const PORT_R = 7.5 / 2;
const PORT_A_X = -8.75;
const PORT_B_X = 8.75;
const PORT_PT_Z = 10.4;
const HUS_B = 45; // husets bredde (antaget ud fra hulbilledet)

// Antaget (skaleret efter snittet)
const BORING_R = 5;
const KAMRE: [number, number, string][] = [[-25, -19, 'T'], [-14, -8, 'A'], [-3, 3, 'P'], [8, 14, 'B'], [19, 25, 'T']];
const SKUB = 5; // glideren er skubbet mod +x (magnet b) af magnet a

export const retningsventil: Komponent = {
  id: 'retningsventil',
  titel: 'Retningsventil',
  beskrivelse: 'Magnetstyret retningsventil med fire porte og tre stillinger, skåret op gennem glideren: hus med kamre, glider, returfjedre og magneter – og hvordan glideren bestemmer, hvor olien løber.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'Directional spool valves, direct operated, with solenoid actuation, Type WE (data sheet)',
    udgiver: 'Bosch Rexroth',
    udgave: 'RE 23178, 2019-01',
    url: 'https://www.boschrexroth.com/media/2ef9f5e4-8434-4aac-9ffc-ca7c8617844a',
    model: '4WE 6 E6X/EG24N9K4, størrelse 6, jævnspænding, symbol E (lukket midterstilling)',
    maal: [
      'Husets længde og højde og glidernes højde over monteringsfladen',
      'Magneternes længde og spolens højde med stik',
      'Hulbilledet i monteringsfladen efter ISO 4401-03',
    ],
    antaget: [
      'Snittet i databladet er ikke målfast: kamrenes placering, boringen, glidernes kanter og fjedrene er skaleret efter det',
      'Husets bredde er sat ud fra hulbilledet; kanalen, der forbinder de to T-kamre, og portenes skrå boringer er ikke tegnet',
      'Magneterne er tegnet som en spole om et rør med anker; stikket er tegnet som en enkel kasse',
      'Glideren er vist skubbet af magnet a, så man kan se olien løbe gennem to kamre',
    ],
    stykliste: 'Snittet i databladet (hus, magneter, glider, returfjedre og nødbetjening) og forklaringen til målskitsen (tætningsringe og møtrikker)',
  },
  dele: [
    { navn: 'Hus', label: 'we_hus' },
    { navn: 'Magnet a', label: 'we_magnet' },
    { navn: 'Magnet b', label: 'we_magnet' },
    { navn: 'Glider', label: 'we_glider' },
    { navn: 'Returfjedre', label: 'we_fjedre' },
    { navn: 'Nødbetjening', label: 'we_noed' },
    { navn: 'Tætningsringe til portene', label: 'we_porte' },
    { navn: 'Møtrikker til spolerne', label: 'we_magnet' },
  ],
  labels: [
    { id: 'we_hus', lag: 'dele', navn: 'Ventilhus', def: 'Huset har en boring til glideren med fem ringkamre. Hvert kammer er forbundet med en port i bunden: P fra pumpen, T til tank og A og B til cylinderen. Ventilen boltes på en underplade eller en blok med samme hulbillede.' },
    { id: 'we_glider', lag: 'dele', navn: 'Glider', def: 'En slebet stang med krave og riller, der glider i husets boring. Kraverne lukker kamrene af, og rillerne forbinder dem. Når glideren flyttes, ændrer den, hvilke porte der er forbundet. Spalten mellem glider og boring er meget lille, men der er altid en lille indre lækage.' },
    { id: 'we_fjedre', lag: 'dele', navn: 'Returfjedre', def: 'En fjeder i hver ende holder glideren i midten, når ingen af magneterne er tændt. I denne udgave er alle porte lukket i midterstillingen, så cylinderen står stille.' },
    { id: 'we_magnet', lag: 'dele', navn: 'Magneter', def: 'Når spolen får strøm, trækker den ankeret, der skubber glideren til den anden side via en stift. Ankeret løber i olie i et tæt rør, så spolen kan skiftes uden at åbne oliesystemet.' },
    { id: 'we_noed', lag: 'dele', navn: 'Nødbetjening', def: 'En stift i enden af magneten, så glideren kan skubbes med hånden, fx når man fejlsøger, eller når strømmen er væk.' },
    { id: 'we_porte', lag: 'dele', navn: 'Porte P, T, A og B', def: 'Portene i bunden efter et standardhulbillede, så ventiler fra forskellige producenter passer på samme plade. Hver port har en O-ring, der tætner mod pladen.' },
    { id: 'retningsventil', lag: 'tryk', begreb: 'retningsventil', def: 'Ventilen bestemmer, hvor olien løber. Den har fire porte (P, T, A og B) og tre stillinger: i midten er alle porte lukket, og når en magnet trækker glideren til den ene side, løber olien fra P til den ene arbejdsport og fra den anden til T. Cylinderen kører så ud eller ind.' },
    { id: 'hyd-tryk', lag: 'tryk', begreb: 'hyd-tryk' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 150; // 1 enhed = 150 mm, så ventilen bliver cirka halvanden enhed lang
    const gruppe = new T.Group();
    // a: glidernes akse langs lokal z (verdens x) i højden AKSE_Y; lokal x = verdens −z, så kilen fjerner forsiden
    const a = new T.Group();
    a.rotation.y = Math.PI / 2;
    a.position.y = mm(AKSE_Y);
    gruppe.add(a);
    const FOR: Kile = [Math.PI / 2, (3 * Math.PI) / 2];
    const dr = (pkt: [number, number][], mat: THREE.Material) => drej(T, pkt.map(([r, z]) => [mm(r), mm(z)] as [number, number]), mat, { kile: FOR });

    // Hus (1): skiver langs x med boringen og ringkamrene
    const hus = new T.Group();
    const grænser = [-HUS_L / 2, ...KAMRE.flatMap(([x0, x1]) => [x0, x1]), HUS_L / 2];
    for (let i = 0; i < grænser.length - 1; i++) {
      const [x0, x1] = [grænser[i], grænser[i + 1]];
      const kammer = i % 2 === 1;
      const form = new T.Shape();
      form.moveTo(mm(-HUS_B / 2), mm(-AKSE_Y));
      form.lineTo(mm(HUS_B / 2), mm(-AKSE_Y));
      form.lineTo(mm(HUS_B / 2), mm(HUS_H - AKSE_Y));
      form.lineTo(mm(-HUS_B / 2), mm(HUS_H - AKSE_Y));
      form.holes.push(new T.Path().absarc(0, 0, mm(kammer ? 9 : BORING_R), 0, 2 * Math.PI, true));
      const g = new T.ExtrudeGeometry(form, { depth: mm(x1 - x0), bevelEnabled: false, curveSegments: 40 });
      const skive = new T.Mesh(g, m.hus);
      skive.rotation.y = Math.PI / 2;
      skive.position.set(mm(x0), mm(AKSE_Y), 0);
      hus.add(skive);
    }
    // Portene i bunden som mørke boringer op til kamrene, med O-ringe i monteringsfladen
    const mørk = new T.MeshStandardMaterial({ color: 0x1b1f26, roughness: 0.9, clippingPlanes: snit });
    const porte = new T.Group();
    for (const [x, z] of [[PORT_A_X, 0], [PORT_B_X, 0], [0, PORT_PT_Z], [0, -PORT_PT_Z]] as const) {
      const c = new T.Mesh(new T.CylinderGeometry(mm(PORT_R), mm(PORT_R), mm(AKSE_Y - 6), 24), mørk);
      c.position.set(mm(x), mm((AKSE_Y - 6) / 2 - 0.3), mm(z));
      const o = new T.Mesh(new T.TorusGeometry(mm(PORT_R + 1.5), mm(0.9), 8, 24), m.gummi);
      o.rotation.x = Math.PI / 2;
      o.position.set(mm(x), mm(0.6), mm(z));
      porte.add(c, o);
    }
    // Glider (3): krave og endekrave, skubbet SKUB mod magnet b
    const s = SKUB;
    const glider = dr([
      [0.01, -30 + s], [4.95, -30 + s], [4.95, -26 + s], [3, -26 + s], [3, -15 + s], [4.95, -15 + s], [4.95, -7 + s],
      [3, -7 + s], [3, 7 + s], [4.95, 7 + s], [4.95, 15 + s], [3, 15 + s], [3, 26 + s], [4.95, 26 + s], [4.95, 30 + s],
      [0.01, 30 + s],
    ], m.staal);
    // Returfjedre (4) med fjedertallerkener i endedækslerne og magneterne (2): spole om røret med anker og nødbetjening (5)
    const magneter = new T.Group();
    for (const side of [-1, 1]) {
      const z0 = side * HUS_L / 2;
      const ud = (v: number) => z0 + side * v;
      // Endedæksel med fjederkammer
      magneter.add(dr([[6, ud(0)], [13, ud(0)], [13, ud(14)], [6, ud(14)]], m.hus));
      // Returfjeder
      magneter.add(fjeder(T, mm(4), mm(0.8), mm(Math.min(ud(1), ud(13))), mm(Math.max(ud(1), ud(13))), 5, m.fjeder, FOR));
      // Rør (anker i olie), spole, møtrik og nødbetjening
      magneter.add(dr([[6, ud(14)], [9, ud(14)], [9, ud(MAG_L - 12)], [6, ud(MAG_L - 12)]], m.staalSnit));
      magneter.add(dr([[0.01, ud(16)], [5.5, ud(16)], [5.5, ud(50)], [0.01, ud(50)]], m.leje));
      magneter.add(dr([[9.5, ud(16)], [22, ud(16)], [22, ud(62)], [9.5, ud(62)]], m.bronze));
      const møtrik = sekskant(T, mm(13), mm(Math.min(ud(62), ud(74))), mm(Math.max(ud(62), ud(74))), m.staal, mm(9));
      magneter.add(møtrik);
      magneter.add(dr([[0.01, ud(MAG_L - 12)], [3, ud(MAG_L - 12)], [3, ud(MAG_L)], [0.01, ud(MAG_L)]], m.staalSnit));
    }
    a.add(glider, magneter);
    // Spolernes stik (kasser over spolerne)
    for (const side of [-1, 1]) {
      const kx = side * (HUS_L / 2 + 39);
      const st = new T.Mesh(new T.BoxGeometry(mm(26), mm(SPOLE_TOP - AKSE_Y - 22), mm(30)), m.ramme);
      st.position.set(mm(kx), mm(AKSE_Y + 22 + (SPOLE_TOP - AKSE_Y - 22) / 2), 0);
      gruppe.add(st);
    }
    gruppe.add(hus, porte);

    // Olien: fra P op i midterkammeret, gennem glidernes rille til B og ned; fra A gennem rillen til T
    const kurver: [number, number, number][][] = [
      [[0, -30, PORT_PT_Z], [0, 8, PORT_PT_Z], [2, AKSE_Y - 4, 3], [6, AKSE_Y - 4, 0], [PORT_B_X + 1, AKSE_Y - 7, 0], [PORT_B_X, 6, 0], [PORT_B_X, -30, 0]],
      [[PORT_A_X, -30, 0], [PORT_A_X, 8, 0], [PORT_A_X - 3, AKSE_Y - 6, 0], [-22, AKSE_Y - 6, 0], [-22, 8, -6], [0, 4, -PORT_PT_Z], [0, -30, -PORT_PT_Z]],
    ].map((k) => k.map(([px, py, pz]) => [mm(px), mm(py), mm(pz)] as [number, number, number]));
    const pb = strømbånd(T, [kurver[0]], { start: TRYKFARVER.høj, radius: mm(2.5), fart: 0.35, antal: 14, opacitet: 0.9 });
    const at = strømbånd(T, [kurver[1]], { start: TRYKFARVER.lav, radius: mm(2.5), fart: 0.35, antal: 14, opacitet: 0.9 });
    gruppe.add(pb.gruppe, at.gruppe);

    const p = (x: number, yy: number, z = 0) => new T.Vector3(mm(x), mm(yy), mm(z));
    return {
      gruppe,
      ankre: {
        we_hus: p(-20, HUS_H),
        we_glider: p(-11 + s, AKSE_Y + 3),
        we_fjedre: p(-HUS_L / 2 - 8, AKSE_Y + 4),
        we_magnet: p(HUS_L / 2 + 40, AKSE_Y + 22),
        we_noed: p(-HUS_L / 2 - MAG_L + 4, AKSE_Y),
        we_porte: p(PORT_A_X, 2),
        retningsventil: p(0, AKSE_Y - 4),
        'hyd-tryk': p(PORT_B_X, 8),
      },
      lagObjekter: { tryk: [pb.gruppe, at.gruppe] },
      kamera: { position: [0.25, 0.45, 2.2], mål: [0, 0.15, 0] },
      opdater(t) {
        pb.opdater(t);
        at.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        P: { punkt: p(0, 0, PORT_PT_Z), retning: new T.Vector3(0, -1, 0), dn: DN },
        T: { punkt: p(0, 0, -PORT_PT_Z), retning: new T.Vector3(0, -1, 0), dn: DN },
        A: { punkt: p(PORT_A_X, 0), retning: new T.Vector3(0, -1, 0), dn: DN },
        B: { punkt: p(PORT_B_X, 0), retning: new T.Vector3(0, -1, 0), dn: DN },
      },
    };
  },
};

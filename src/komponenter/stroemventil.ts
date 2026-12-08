// Strømventil (2-vejs strømreguleringsventil med trykvægt) Bosch Rexroth 2FRM 6 B…-3X, tegnet efter Rexroth's datablad
// RE 28163 (udgave 2025-05): målene for pladeopspænding (s. 9–10) og snittegningen med funktionsbeskrivelsen (s. 4).
// Boringen, kanalerne og delene inde i huset er ikke vist med mål og er tegnet efter snittegningen; det står i
// kilde.antaget.
// Ventilens akse er lodret (y). y = 0 er husets underside (pladefladen); porte A og B ligger i snitplanet. Forsiden
// (z > 0) er skåret væk.
import type * as THREE from 'three';
import { drej, fjeder, materialer, oring, sekskant, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (RE 28163, 2FRM 6 B, indstilling 7). Mål i mm.
const BRED = 60; // husets bredde
const DYB = 45; // husets dybde
const HUS_H = 67; // husets højde
const LOMME_H = 22; // bunden af lommerne til boltene
const KNAP_H = 111; // pladefladen → drejeknappens top
const KNAP_D = 40; // drejeknappens største diameter
const KANT = 9.75; // husets kant → første bolthul
const PORT_D = 8; // portene A, B, P og T
const PORT_SÆDE = 12.3; // tætningernes plads i portene
const HUL_D = 5.5; // bolthuller (4 × Ø5,5)
// Portmønster ISO 4401-03, målt fra det første bolthul
const F1_X = -BRED / 2 + KANT;
const A_X = F1_X + 12.7;
const B_X = F1_X + 30.2;
const PT_X = F1_X + 21.5;
const PT_Z = 10.4;
const HUL_X = 40.5;
const DN = 6;

// Antaget (efter snittegningen)
const R_BOR = 10; // ventilboringen
const Y_BUND = 15; // boringens bund
const LOMME_X = 15.5;
const LOMME_Z = 13;
const Y_STRUBE = 49.5; // strubestedet ud for kanal A
const Y_KANT = 31; // trykvægtens styrekant ud for kanal B

export const stroemventil: Komponent = {
  id: 'stroemventil',
  titel: 'Strømventil',
  beskrivelse: 'Strømreguleringsventil med trykvægt, skåret op: en indstillelig strube, der bestemmer flowet, og en trykvægt bagefter, der holder trykfaldet over struben konstant, så flowet ikke ændrer sig, når trykket i anlægget gør.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: '2-way flow control valve, type 2FRM (data sheet)',
    udgiver: 'Bosch Rexroth',
    udgave: 'RE 28163, 2025-05',
    url: 'https://www.boschrexroth.com/media/207e3965-8721-4689-aab8-da8b9dbfd323',
    model: '2FRM 6 B…-3X med drejeknap og skala, til pladeopspænding',
    maal: [
      'Husets bredde, dybde og højde og højden til lommerne for boltene',
      'Drejeknappens diameter og højde over pladefladen',
      'Portmønsteret, portenes og tætningernes diameter, bolthullerne og afstanden fra kanten til det første bolthul',
    ],
    antaget: [
      'Boringen, kanalerne, strubebøsningen, trykvægten, fjederen og dysen er tegnet efter snittegningen uden mål',
      'Lommernes størrelse og drejeknappens form er tegnet efter måltegningen uden mål',
    ],
    stykliste: 'Snittegningen og funktionsbeskrivelsen i databladet (s. 4)',
  },
  dele: [
    { navn: 'Hus', label: 'sv_hus' },
    { navn: 'Drejeknap', label: 'sv_knap' },
    { navn: 'Strubebøsning', label: 'sv_boesning' },
    { navn: 'Trykvægt', label: 'sv_trykvaegt' },
    { navn: 'Strubested', label: 'sv_strube' },
    { navn: 'Trykfjeder', label: 'sv_fjeder' },
    { navn: 'Dyse', label: 'sv_dyse' },
  ],
  labels: [
    { id: 'sv_hus', lag: 'dele', gruppe: 'Ventil', navn: 'Hus', def: 'Huset boltes på en plade med standardiseret portmønster. Kun porte A og B bruges; olien løber fra A til B. Skal der reguleres begge veje, sættes en plade med kontraventiler ind under ventilen.' },
    { id: 'sv_knap', lag: 'dele', gruppe: 'Ventil', navn: 'Drejeknap', def: 'Med knappen drejes strubebøsningen, så åbningen bliver større eller mindre. Skalaen viser indstillingen, og en version med lås forhindrer, at den bliver ændret.' },
    { id: 'sv_boesning', lag: 'dele', gruppe: 'Ventil', navn: 'Strubebøsning', def: 'Bøsningen har en åbning, der lægger sig mere eller mindre for kanalen fra port A, når den drejes. Det er strubens tværsnit.' },
    { id: 'sv_strube', lag: 'dele', gruppe: 'Ventil', navn: 'Strubested', def: 'Her strubes olien. Flowet afhænger af tværsnittet og af trykfaldet over struben; derfor er trykvægten nødvendig for at få et fast flow.' },
    { id: 'sv_trykvaegt', lag: 'dele', gruppe: 'Ventil', navn: 'Trykvægt', def: 'Et stempel efter struben. Trykket fra port A virker nedefra gennem dysen, og fjederen og trykket efter struben virker ovenfra. Stiger trykket i A, lukker stemplet lidt mere for kanalen til B, så trykfaldet over struben, og dermed flowet, bliver det samme.' },
    { id: 'sv_fjeder', lag: 'dele', gruppe: 'Ventil', navn: 'Trykfjeder', def: 'Fjederen holder trykvægten åben, når der ikke løber olie. Dens kraft bestemmer det trykfald, trykvægten holder over struben.' },
    { id: 'sv_dyse', lag: 'dele', gruppe: 'Ventil', navn: 'Dyse', def: 'En lille boring fra kanal A ind under trykvægten. Den dæmper stemplets bevægelser, så flowet ikke svinger.' },
    { id: 'sv_porte', lag: 'dele', gruppe: 'Ventil', navn: 'Porte og tætninger', def: 'Portene i undersiden tætnes mod pladen med O-ringe. Lækker ventilen ved pladen, er det oftest O-ringene eller boltenes tilspænding.' },
    { id: 'hyd-tryk', lag: 'tryk', begreb: 'hyd-tryk' },
    { id: 'sv_dp', lag: 'tryk', navn: 'Trykfald over struben', symbol: 'Δp', def: 'Flowet gennem en strube vokser med kvadratroden af trykfaldet over den. Uden trykvægt ændrer flowet sig, når lasten ændrer trykket; med trykvægt holdes trykfaldet fast, og flowet er næsten uafhængigt af lasten.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 80; // 1 enhed = 80 mm
    const FOR: Kile = [Math.PI, 2 * Math.PI]; // med lodret akse: fjerner z > 0
    const gruppe = new T.Group();
    const lod = new T.Group();
    lod.rotation.x = -Math.PI / 2; // lokal z → verdens y
    gruppe.add(lod);
    const dr = (pkt: [number, number][], mat: THREE.Material) => drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: FOR });
    const mørk = new T.MeshStandardMaterial({ color: 0x1b1f26, roughness: 0.9, clippingPlanes: snit, side: T.DoubleSide });

    // Huset: lag langs y (formens x er verdens x, formens y er verdens −z). Bunden er hel med bolthuller; foroven er der
    // lommer i hjørnerne til boltene og boringen til ventilen.
    const rektangel = (lommer: boolean) => {
      const f = new T.Shape();
      const bx = BRED / 2;
      const bz = DYB / 2;
      if (!lommer) {
        f.moveTo(mm(-bx), mm(-bz));
        f.lineTo(mm(bx), mm(-bz));
        f.lineTo(mm(bx), mm(bz));
        f.lineTo(mm(-bx), mm(bz));
      } else {
        const lx = bx - LOMME_X;
        const lz = bz - LOMME_Z;
        const pkt: [number, number][] = [[-lx, -bz], [lx, -bz], [lx, -lz], [bx, -lz], [bx, lz], [lx, lz], [lx, bz], [-lx, bz], [-lx, lz], [-bx, lz], [-bx, -lz], [-lx, -lz]];
        pkt.forEach(([x, z], i) => (i === 0 ? f.moveTo(mm(x), mm(z)) : f.lineTo(mm(x), mm(z))));
      }
      f.closePath();
      return f;
    };
    const lag = (f: THREE.Shape, y0: number, y1: number, huller: [number, number, number][]) => {
      for (const [x, z, r] of huller) f.holes.push(new T.Path().absarc(mm(x), mm(-z), mm(r), 0, 2 * Math.PI, true));
      const s = new T.Mesh(new T.ExtrudeGeometry(f, { depth: mm(y1 - y0), bevelEnabled: false, curveSegments: 32 }), m.hus);
      s.rotation.x = -Math.PI / 2; // formens y → verdens −z, ekstrudering → verdens y
      s.position.y = mm(y0);
      return s;
    };
    const bolte: [number, number, number][] = [[F1_X, -15.5, HUL_D / 2], [F1_X + HUL_X, -16.25, HUL_D / 2], [F1_X + HUL_X, 16.25, HUL_D / 2], [F1_X, 15.5, HUL_D / 2]];
    const hus = new T.Group();
    hus.add(lag(rektangel(false), 0, Y_BUND, bolte));
    hus.add(lag(rektangel(false), Y_BUND, LOMME_H, [...bolte, [0, 0, R_BOR]]));
    hus.add(lag(rektangel(true), LOMME_H, HUS_H, [[0, 0, R_BOR]]));

    // Kanalerne i snitplanet: A op langs venstre side ind til struben, B fra trykvægtens styrekant ned til port B,
    // dysen fra kanal A ind under trykvægten, og P og T som korte boringer (P bruges kun i version A)
    // Lukkede stykker (cylindre og kugler i leddene), så kanalerne får deres egen mørke snitflade oven på husets
    const kanal = (pkt: [number, number][], r: number) => {
      const c = new T.CatmullRomCurve3(pkt.map(([x, y]) => new T.Vector3(mm(x), mm(y), 0)), false, 'catmullrom', 0.3);
      const punkter = c.getSpacedPoints(32);
      const g = new T.Group();
      const kugle = new T.SphereGeometry(mm(r), 16, 12);
      punkter.forEach((v, i) => {
        const k = new T.Mesh(kugle, mørk);
        k.position.copy(v);
        g.add(k);
        if (i === 0) return;
        const u = punkter[i - 1];
        const cyl = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), u.distanceTo(v), 16), mørk);
        cyl.position.copy(u).add(v).multiplyScalar(0.5);
        cyl.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().sub(u).normalize());
        g.add(cyl);
      });
      return g;
    };
    const kanalA: [number, number][] = [[A_X, 3], [A_X, 5], [-14, 11], [-19, 20], [-19.5, 40], [-16.5, Y_STRUBE - 1], [-R_BOR, Y_STRUBE]];
    const kanalB: [number, number][] = [[R_BOR, Y_KANT], [16, Y_KANT], [19, 25], [17.5, 13], [B_X + 1, 5], [B_X, 3]];
    const kanaler = new T.Group();
    // Kanalerne er smallere end portene, så de passer ind ved strubestedet og styrekanten
    kanaler.add(kanal(kanalA, 2.5), kanal(kanalB, 2.5), kanal([[-15.5, 12], [-9, 14.5], [-3, Y_BUND + 0.5]], 0.8));
    for (const z of [PT_Z, -PT_Z]) {
      const b = new T.Mesh(new T.CylinderGeometry(mm(PORT_D / 2), mm(PORT_D / 2), mm(6), 20), mørk);
      b.position.set(mm(PT_X), mm(2.9), mm(z));
      kanaler.add(b);
    }
    // O-ringe i portene
    const ringe = new T.Group();
    for (const [x, z] of [[A_X, 0], [B_X, 0], [PT_X, PT_Z], [PT_X, -PT_Z]] as const) {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.position.set(mm(x), 0, mm(z));
      g.add(oring(T, mm(PORT_SÆDE / 2 - 1.2), mm(1), mm(1), m.gummi, z === 0 ? FOR : undefined)); // P og T ligger uden for snittet
      ringe.add(g);
    }

    // Trykvægten (4) i bunden af boringen, fjederen (6) over den og strubebøsningen (3) med strubestedet (5)
    const trykvægt = dr([[0.01, Y_BUND + 1], [R_BOR - 0.1, Y_BUND + 1], [R_BOR - 0.1, Y_KANT - 3], [7, Y_KANT - 3], [7, Y_BUND + 9], [0.01, Y_BUND + 9]], m.staalSnit);
    const fj = fjeder(T, mm(5.5), mm(0.9), mm(Y_BUND + 9.9), mm(37), 5, m.fjeder, FOR);
    const tallerken = dr([[3, 37], [8.5, 37], [8.5, 38], [3, 38]], m.staalSnit);
    const bøsning = new T.Group();
    bøsning.add(dr([[7, 38], [R_BOR - 0.1, 38], [R_BOR - 0.1, Y_STRUBE - 2.5], [7, Y_STRUBE - 2.5]], m.staalSnit));
    bøsning.add(dr([[7, Y_STRUBE + 2.5], [R_BOR - 0.1, Y_STRUBE + 2.5], [R_BOR - 0.1, HUS_H], [13, HUS_H], [13, HUS_H + 3], [7, HUS_H + 3]], m.staalSnit));
    const stamme = dr([[0.01, Y_STRUBE + 3], [3, Y_STRUBE + 3], [3, HUS_H + 14], [0.01, HUS_H + 14]], m.staal);
    const møtrik = sekskant(T, mm(5.5), mm(56), mm(62), m.staalSnit, mm(3));
    // Drejeknappen (2) på en holder over huset
    const knap = new T.Group();
    knap.add(dr([[3, HUS_H], [23, HUS_H], [23, HUS_H + 8], [3, HUS_H + 8]], m.hus));
    knap.add(dr([[3, HUS_H + 8], [17, HUS_H + 8], [16, HUS_H + 13], [KNAP_D / 2, HUS_H + 18], [KNAP_D / 2, KNAP_H - 3], [KNAP_D / 2 - 3, KNAP_H], [3, KNAP_H]], m.kul));
    lod.add(trykvægt, fj, tallerken, bøsning, stamme, møtrik, knap);
    gruppe.add(hus, kanaler, ringe);

    // Olien: ind i A, op til struben, ned gennem bøsningen og fjederrummet, ud ved trykvægtens styrekant og ned til B
    const P = (pkt: number[][]) => pkt.map(([x, y]) => [mm(x), mm(y), 0] as [number, number, number]);
    const olie = strømbånd(T, [P([[A_X, -30], ...kanalA, [-3, Y_STRUBE - 1], [-2, 40], [-2, Y_KANT + 2], [R_BOR - 2, Y_KANT], ...kanalB.slice(1), [B_X, -30]])], { start: TRYKFARVER.høj, midt: TRYKFARVER.midt, slut: TRYKFARVER.lav, radius: mm(2.2), fart: 0.3, antal: 18, opacitet: 0.9 });
    gruppe.add(olie.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        sv_hus: p(-26, 45),
        sv_knap: p(-KNAP_D / 2 + 2, 95),
        sv_boesning: p(-8.5, 60),
        sv_strube: p(-R_BOR, Y_STRUBE),
        sv_trykvaegt: p(-8, Y_BUND + 5),
        sv_fjeder: p(-5, 31),
        sv_dyse: p(-9, 14.5),
        sv_porte: p(B_X, 1),
        'hyd-tryk': p(-19.5, 30),
        sv_dp: p(-6, Y_STRUBE),
      },
      lagObjekter: { tryk: [olie.gruppe] },
      kamera: { position: [0.5, 1.3, 2.7], mål: [0, 0.6, 0] },
      opdater(t) {
        olie.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        A: { punkt: p(A_X, 0), retning: new T.Vector3(0, -1, 0), dn: DN },
        B: { punkt: p(B_X, 0), retning: new T.Vector3(0, -1, 0), dn: DN },
      },
    };
  },
};

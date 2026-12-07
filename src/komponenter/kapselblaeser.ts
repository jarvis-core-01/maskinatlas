// Kapselblæser (roots-blæser) Roots Universal RAI 47U i vandret opstilling, tegnet efter Roots' specifikationsark
// "ROOTS Universal RAI Rotary Positive Blowers, Frames 22 thru 718" (RT-BL-URAI-22-718, 10-23): måltabellen og
// omridstegningen (akseafstand, højder, bredde, længde, fødder, aksel og porte) og beskrivelsen af konstruktionen.
// Løbernes profil og længde, endepladerne, gearkassen og lejerne er ikke vist med mål og er antaget; det står i
// kilde.antaget.
// Akslerne ligger langs z i samme vandrette plan, y = 0 er foden. Selve huset og løberne er skåret forfra (z > 0 er
// væk), så løbernes profil ses; endestykkerne (gearkassen bagest, drivenden forrest) er skåret vandret gennem akslerne,
// så tandhjulene og lejerne kan ses.
import type * as THREE from 'three';
import { drej, kugleleje, materialer, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

const TOMME = 25.4;
// Fra specifikationsarket (ramme 47U). Mål i mm.
const AX = 2.0 * TOMME; // halv akseafstand (vandret opstilling)
const D2 = 6.25 * TOMME; // foden → akslerne (vandret opstilling)
const P_BRED = 13.63 * TOMME; // husets bredde (P')
const O_HØJ = 10.5 * TOMME; // foden → husets top (O')
const C_LÆNGDE = 17.63 * TOMME; // samlet længde uden drivakslens ende (C)
const B_FOD = 11.75 * TOMME; // føddernes afstand (B)
const A_FOD = 8.0 * TOMME; // føddernes bredde (A)
const U = 0.875 * TOMME; // drivakslens diameter
const PORT = 77.9; // indløb og afgang 3" NPT (rørets lysning)

// Antaget
const R_P = AX; // delecirklen: halvdelen af akseafstanden
const R_RUL = R_P / 4; // rullecirklen for en cykloideprofil med to lapper
const R_BOR = R_P + 2 * R_RUL + 0.3; // boringen
// Løbernes længde: fire lommer pr. omdrejning × lommens areal (ca. 4600 mm² med denne profil) × L ≈ 4,2 l pr. omdrejning,
// når L = 228. Tabellen giver 407 cfm ved 2950 o/min og 4 psi, ca. 3,9 l pr. omdrejning plus lækagen gennem spalterne.
const L = 228;
const ENDE = 25; // endepladernes tykkelse
const Z_G1 = -L / 2 - ENDE; // gearkassens forkant
const Z_G0 = Z_G1 - 95; // gearkassens bagkant
const Z_D1 = Z_G0 + C_LÆNGDE; // drivendens dæksel, yderst
const PORT_H = PORT / 2;

/** Løberens profil: to lapper (epicykloider) og to taljer (hypocykloider) om delecirklen. */
function løberProfil(drejning: number, n = 64): [number, number][] {
  const pkt: [number, number][] = [];
  for (let k = 0; k < 4; k++) {
    for (let i = 0; i < n; i++) {
      const t = (i / n) * (Math.PI / 2);
      let x: number;
      let y: number;
      if (k % 2 === 0) {
        x = (R_P + R_RUL) * Math.cos(t) - R_RUL * Math.cos(((R_P + R_RUL) / R_RUL) * t);
        y = (R_P + R_RUL) * Math.sin(t) - R_RUL * Math.sin(((R_P + R_RUL) / R_RUL) * t);
      } else {
        x = (R_P - R_RUL) * Math.cos(t) + R_RUL * Math.cos(((R_P - R_RUL) / R_RUL) * t);
        y = (R_P - R_RUL) * Math.sin(t) - R_RUL * Math.sin(((R_P - R_RUL) / R_RUL) * t);
      }
      const v = (k * Math.PI) / 2 + drejning;
      const krymp = 0.996; // en lille spalte mellem løberne
      pkt.push([krymp * (x * Math.cos(v) - y * Math.sin(v)), krymp * (x * Math.sin(v) + y * Math.cos(v))]);
    }
  }
  return pkt;
}

export const kapselblaeser: Komponent = {
  id: 'kapselblaeser',
  titel: 'Kapselblæser',
  beskrivelse: 'Kapselblæser (roots-blæser) til beluftning, skåret op: to løbere formet som et ottetal, der drejer hver sin vej uden at røre hinanden, holdt i takt af to tandhjul, og luften, der bæres rundt langs husets vægge fra indløbet til afgangen.',
  fag: 'Miljøteknik og renseanlæg',
  kilde: {
    titel: 'ROOTS Universal RAI Rotary Positive Blowers, Frames 22 thru 718 (specification sheet)',
    udgiver: 'Roots',
    udgave: 'RT-BL-URAI-22-718, 10-23',
    url: 'https://azure-na-assets.contentstack.com/v3/assets/blte24dcab1b381e772/blt34403dd81367ff16/67d1ac676089ec5cf7e3fdbc/rt-bl-urai-22-718_10-23.pdf',
    model: 'Universal RAI ramme 47U, vandret opstilling med indløb foroven og afgang forneden',
    maal: [
      'Akseafstanden og akslernes højde over foden',
      'Husets bredde og højde i vandret opstilling',
      'Den samlede længde og føddernes afstand og bredde',
      'Drivakslens diameter og portenes gevindstørrelse',
    ],
    antaget: [
      'Løberne er tegnet med en klassisk cykloideprofil, der passer til akseafstanden, og længden er regnet ud fra ydelsen i tabellen',
      'Portene er tegnet firkantede med rørets lysning som side',
      'Endepladerne, gearkassen med olien, tandhjulene, lejerne og drivendens dæksel er tegnet uden mål, og rullelejet i drivenden er tegnet som et kugleleje',
      'Huset er skåret forfra gennem løberne, men endestykkerne er skåret vandret gennem akslerne, så tandhjulene og lejerne kan ses',
    ],
    stykliste: 'Beskrivelsen af konstruktionen i specifikationsarket (hus, løbere, aksler, tandhjul, lejer og fødder)',
  },
  dele: [
    { navn: 'Hus', label: 'rb_hus' },
    { navn: 'Løbere', label: 'rb_lober' },
    { navn: 'Tandhjul (synkrongear)', label: 'rb_gear' },
    { navn: 'Lejer', label: 'rb_leje' },
    { navn: 'Aksler', label: 'rb_aksel' },
    { navn: 'Fødder', label: 'rb_fod' },
  ],
  labels: [
    { id: 'rb_hus', lag: 'dele', gruppe: 'Hus og løbere', navn: 'Hus', def: 'Huset af støbejern har to boringer, der går ind i hinanden. Spalten mellem løberne og boringen er lille, men løberne må aldrig røre huset.' },
    { id: 'rb_lober', lag: 'dele', gruppe: 'Hus og løbere', navn: 'Løbere', def: 'To løbere formet som et ottetal drejer hver sin vej. Hver gang en lap passerer indløbet, lukker den et fast rumfang luft inde mod husets væg og bærer det rundt til afgangen. Løberne rører ikke hinanden, så der skal ingen olie ind i luften.' },
    { id: 'rb_ind', lag: 'dele', gruppe: 'Hus og løbere', navn: 'Indløb', def: 'Luften suges ind foroven gennem et filter og en lyddæmper. Et tilstoppet filter giver undertryk ved indløbet og mere strømforbrug.' },
    { id: 'rb_ud', lag: 'dele', gruppe: 'Hus og løbere', navn: 'Afgang', def: 'Luften skubbes ud forneden mod modtrykket i rørene og vandet i beluftningstanken. Efter afgangen sidder normalt lyddæmper, kontraventil og en sikkerhedsventil.' },
    { id: 'rb_fod', lag: 'dele', gruppe: 'Hus og løbere', navn: 'Fødder', def: 'Fødderne af stål kan skrues af og sættes på en anden side, så blæseren kan stå med akslerne ved siden af hinanden eller over hinanden.' },
    { id: 'rb_gear', lag: 'dele', gruppe: 'Tandhjul og lejer', navn: 'Tandhjul', def: 'To lige store tandhjul på akslerne holder løberne i takt, så de drejer lige hurtigt hver sin vej og aldrig rører hinanden. Tandhjulene dykker ned i olien i gearkassen og slynger den rundt til lejerne.' },
    { id: 'rb_kasse', lag: 'dele', gruppe: 'Tandhjul og lejer', navn: 'Gearkasse med olie', def: 'Gearkassen er fyldt med olie op til et bestemt niveau. For lidt olie slider tandhjulene, og for meget giver varme og lækage. Olien skiftes efter driftstimer.' },
    { id: 'rb_leje', lag: 'dele', gruppe: 'Tandhjul og lejer', navn: 'Lejer', def: 'Hver aksel bæres af et leje i hver endeplade. I drivenden sidder et rulleleje, der kan tage trækket fra kileremmen; lejerne i drivenden smøres med fedt.' },
    { id: 'rb_aksel', lag: 'dele', gruppe: 'Tandhjul og lejer', navn: 'Drivaksel', def: 'Blæseren trækkes af en motor med kilerem eller kobling på den ene aksel. Den anden løber drives af tandhjulene.' },
    { id: 'normalliter', lag: 'tryk', begreb: 'normalliter' },
    { id: 'rb_fortr', lag: 'tryk', navn: 'Fortrængning', def: 'Blæseren flytter næsten det samme rumfang luft pr. omdrejning uanset modtrykket; kun en lille del løber tilbage gennem spalterne. Trykket bestemmes af modstanden i rørene og vanddybden i tanken. Ydelsen reguleres med omdrejningstallet, ikke med en ventil.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 250; // 1 enhed = 250 mm
    const snitZ = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const snitY = [new T.Plane(new T.Vector3(0, -1, 0), mm(D2))];
    const m = materialer(T, { x: snitZ, z: snitZ }); // huset og løberne: skåret forfra
    const m2 = materialer(T, { x: snitY, z: snitY }); // endestykkerne: skåret vandret gennem akslerne
    const OP: Kile = [0, Math.PI]; // drejede dele om akslerne: fjerner den øverste halvdel
    const gruppe = new T.Group();

    const form = (pkt: [number, number][], huller: [number, number][][] = []) => {
      const f = new T.Shape(pkt.map(([x, y]) => new T.Vector2(mm(x), mm(y))));
      for (const h of huller) f.holes.push(new T.Path(h.map(([x, y]) => new T.Vector2(mm(x), mm(y)))));
      return f;
    };
    const skive = (f: THREE.Shape, z0: number, z1: number, mat: THREE.Material) => {
      const s = new T.Mesh(new T.ExtrudeGeometry(f, { depth: mm(z1 - z0), bevelEnabled: false, curveSegments: 32 }), mat);
      s.position.z = mm(z0);
      return s;
    };
    // Husets ydre: en oval med bredden P' og toppen i O'
    const aH = P_BRED / 2;
    const bH = O_HØJ - D2;
    const oval = (fra: number, til: number, n = 64, ind = 0): [number, number][] =>
      Array.from({ length: n + 1 }, (_, i) => {
        const v = fra + ((til - fra) * i) / n;
        return [(aH - ind) * Math.cos(v), D2 + (bH - ind) * Math.sin(v)] as [number, number];
      });
    const bue = (cx: number, r: number, fra: number, til: number, n = 48): [number, number][] =>
      Array.from({ length: n + 1 }, (_, i) => {
        const v = fra + ((til - fra) * i) / n;
        return [cx + r * Math.cos(v), D2 + r * Math.sin(v)] as [number, number];
      });
    // Boringerne (et ottetal) og de to halvdele af huset ved portene
    const hc = Math.sqrt(R_BOR ** 2 - AX ** 2);
    const spids = Math.atan2(hc, AX);
    const boring = [...bue(-AX, R_BOR, spids, 2 * Math.PI - spids), ...bue(AX, R_BOR, Math.PI + spids, 3 * Math.PI - spids)];
    const helRing = form(oval(0, 2 * Math.PI, 128).slice(0, -1), [boring]);
    const φP = Math.acos(-PORT_H / aH);
    const vB = Math.sqrt(R_BOR ** 2 - (AX - PORT_H) ** 2);
    const vB0 = Math.atan2(-vB, AX - PORT_H);
    // Venstre halvdel: ovalen fra porten foroven ud over venstre side ned til porten forneden, op langs porten til
    // boringen, rundt i boringen og tilbage til porten foroven
    const venstre: [number, number][] = [...oval(φP, 2 * Math.PI - φP), ...bue(-AX, R_BOR, vB0, -2 * Math.PI - vB0)];
    const højre = venstre.map(([x, y]) => [-x, y] as [number, number]).reverse();
    const hus = new T.Group();
    hus.add(skive(helRing, -L / 2, -PORT_H, m.hus), skive(helRing, PORT_H, L / 2, m.hus));
    hus.add(skive(form(venstre), -PORT_H, PORT_H, m.hus), skive(form(højre), -PORT_H, PORT_H, m.hus));

    // Løberne og akslerne (drejer). Løberne skæres forfra, akslerne er hele.
    const løber = (cx: number, drejning: number, akselPkt: [number, number][]) => {
      const g = new T.Group();
      g.position.set(mm(cx), mm(D2), 0);
      g.add(skive(form(løberProfil(drejning)), -L / 2 + 0.5, L / 2 - 0.5, m.roterende));
      g.add(drej(T, akselPkt.map(([r, z]) => [mm(r), mm(z)] as [number, number]), m.staal));
      return g;
    };
    const zA = L / 2 + ENDE + 10; // den ene aksel ender lige efter lejet i drivenden
    const løberA = løber(-AX, -Math.PI / 4, [[0.01, Z_G0 + 30], [15, Z_G0 + 30], [15, zA], [0.01, zA]]);
    const løberB = løber(AX, Math.PI / 4, [[0.01, Z_G0 + 30], [15, Z_G0 + 30], [15, Z_D1 - 30], [U / 2, Z_D1 - 30], [U / 2, Z_D1 + 55], [0.01, Z_D1 + 55]]);
    // Tandhjulene (synkrongear) drejer med løberne og skæres vandret
    const tænder = 36;
    const modul = (2 * R_P) / tænder;
    const tandhjul = (forskudt: number) => {
      const pkt: [number, number][] = [];
      for (let i = 0; i < tænder; i++) {
        const v0 = ((i + forskudt) * 2 * Math.PI) / tænder;
        const d = (2 * Math.PI) / tænder;
        for (const [f, r] of [[-0.3, R_P - 1.25 * modul], [-0.12, R_P + modul], [0.12, R_P + modul], [0.3, R_P - 1.25 * modul]] as const) {
          pkt.push([r * Math.cos(v0 + f * d), r * Math.sin(v0 + f * d)]);
        }
      }
      return skive(form(pkt, [Array.from({ length: 24 }, (_, i) => [15 * Math.cos((-i / 24) * 2 * Math.PI), 15 * Math.sin((-i / 24) * 2 * Math.PI)] as [number, number])]), Z_G0 + 30, Z_G0 + 55, m2.staalSnit);
    };
    const gearA = tandhjul(0);
    const gearB = tandhjul(0.5);
    løberA.add(gearA);
    løberB.add(gearB);

    // Endestykkerne: endeplader med lejer, gearkassen med olie bagest og drivendens dæksel forrest (skåret vandret)
    const ender = new T.Group();
    const lejeHul = (cx: number, r: number) => Array.from({ length: 32 }, (_, i) => [cx + r * Math.cos((-i / 32) * 2 * Math.PI), D2 + r * Math.sin((-i / 32) * 2 * Math.PI)] as [number, number]);
    const helOval = oval(0, 2 * Math.PI, 128).slice(0, -1);
    const indreOval = oval(0, 2 * Math.PI, 128, 12).slice(0, -1).reverse();
    ender.add(skive(form(helOval, [lejeHul(-AX, 36), lejeHul(AX, 36)]), Z_G1, -L / 2, m2.hus));
    ender.add(skive(form(helOval, [lejeHul(-AX, 36), lejeHul(AX, 40)]), L / 2, L / 2 + ENDE, m2.hus));
    ender.add(skive(form(helOval, [indreOval]), Z_G0 + 10, Z_G1, m2.hus));
    ender.add(skive(form(helOval), Z_G0, Z_G0 + 10, m2.hus));
    ender.add(skive(form(helOval, [indreOval]), L / 2 + ENDE, Z_D1 - 10, m2.hus));
    ender.add(skive(form(helOval, [lejeHul(AX, U / 2 + 1)]), Z_D1 - 10, Z_D1, m2.hus));
    // Olien i bunden af gearkassen
    const olieNiv = D2 - 35;
    const olieForm = oval(Math.PI + Math.asin((D2 - olieNiv) / (bH - 12)), 2 * Math.PI - Math.asin((D2 - olieNiv) / (bH - 12)), 48, 12);
    ender.add(skive(form(olieForm), Z_G0 + 10, Z_G1 - 2, m2.olie));
    // Lejerne: kuglelejer i gearenden og i drivenden, rullelejet på drivakslen tegnet som et kugleleje
    for (const [cx, z] of [[-AX, -L / 2 - ENDE / 2], [AX, -L / 2 - ENDE / 2], [-AX, L / 2 + ENDE / 2], [AX, L / 2 + ENDE / 2]] as const) {
      const lg = new T.Group();
      lg.position.set(mm(cx), mm(D2), 0);
      lg.add(kugleleje(T, m2, { d: mm(30), D: mm(cx > 0 && z > 0 ? 80 : 72), B: mm(19), zMidt: mm(z), kile: OP }).gruppe);
      ender.add(lg);
    }
    // Fødder: to vinkler af stål, en ved hver ende
    for (const s of [-1, 1]) {
      const z = (s * B_FOD) / 2;
      const lodret = new T.Mesh(new T.BoxGeometry(mm(A_FOD), mm(D2 - bH + 20), mm(10)), m2.fod);
      lodret.position.set(0, mm((D2 - bH + 20) / 2), mm(z));
      const vandret = new T.Mesh(new T.BoxGeometry(mm(A_FOD), mm(10), mm(60)), m2.fod);
      vandret.position.set(0, mm(5), mm(z + s * 25));
      ender.add(lodret, vandret);
    }
    gruppe.add(hus, løberA, løberB, ender);

    // Luften: ind foroven, rundt langs væggene i lommerne mellem løberne og huset, ud forneden
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const luft = [-1, 1].map((s) =>
      P([[0, O_HØJ + 90, -20], [0, O_HØJ - 10, -20], [s * 35, D2 + 66, -25], [s * 92, D2 + 48, -25], [s * 116, D2, -25], [s * 92, D2 - 48, -25], [s * 35, D2 - 66, -25], [0, D2 - bH + 10, -20], [0, -70, -20]]));
    const strøm = strømbånd(T, luft, { start: TRYKFARVER.lav, midt: TRYKFARVER.midt, slut: TRYKFARVER.høj, radius: mm(9), fart: 0.35, antal: 18, opacitet: 0.9 });
    gruppe.add(strøm.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        rb_hus: p(-aH + 20, D2),
        rb_lober: p(AX + 18, D2),
        rb_ind: p(0, O_HØJ - 6, -PORT_H),
        rb_ud: p(0, D2 - bH + 6, -PORT_H),
        rb_fod: p(A_FOD / 2, 40, B_FOD / 2 + 5),
        rb_gear: p(-AX + 45, D2, Z_G0 + 42),
        rb_kasse: p(-aH + 6, D2, Z_G0 + 40),
        rb_leje: p(AX + 28, D2, L / 2 + ENDE / 2),
        rb_aksel: p(AX, D2 + U / 2, Z_D1 + 40),
        normalliter: p(0, O_HØJ + 60, -20),
        rb_fortr: p(-116, D2, -25),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [-0.7, 2.9, 3.0], mål: [0, 0.55, -0.1] },
      opdater(t) {
        const θ = t * 2;
        løberA.rotation.z = θ;
        løberB.rotation.z = -θ;
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(0, O_HØJ), retning: new T.Vector3(0, 1, 0), dn: 80 },
        ud: { punkt: p(0, D2 - bH), retning: new T.Vector3(0, -1, 0), dn: 80 },
      },
    };
  },
};

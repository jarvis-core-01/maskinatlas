// Vandstandsglas (refleksglas) KLINGER R 100-D, glasstørrelse V, PN 100, tegnet efter KLINGER Denmarks datablad
// (Rev. 02 – 07-2018): måltabellen (husets længde, synslængden og afstanden mellem hanerne), snittet med delene
// 1–7 (hus, dæksel, tætning, mellemlæg, refleksglas, U-bolte, møtrikker) og tegningen af model D med haner,
// udluftning og aftapning. Snittet og hanerne er ikke målfaste; målene på tværs er målt på tegningerne og afrundet.
// y er lodret med glassets midte i y = 0, og glassets akse er y-aksen. Kedlen ligger mod −x (flangerne), og glasset
// vender mod +x (den, der aflæser). Snittet går gennem aksen: z > 0 er skåret væk.
import type * as THREE from 'three';
import { drej, materialer, modUret, sekskant, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra måltabellen (størrelse V). Mål i mm.
const A = 233; // husets længde
const V = A - 35; // synslængden (åbningen i dækslet)
const I = A + 102; // mellem hanernes akser (model D)
// Glasset: standardmålene for refleksglas; længden er husets længde minus tretten for alle størrelser i tabellen
const L_GLAS = A - 13;
const B_GLAS = 34;
const T_GLAS = 17;
// Målt på tegningerne (afrundet)
const X_FLANGE = -123; // flangens forside fra aksen (tegningens ~150 er fra hanehusets bagside)
const R_BORING = 11; // husets boring (væskekammeret)
const X_HUS_BAG = -22; // husets bagside
const X_SÆDE = 14.5; // bunden af fordybningen, som tætningen ligger i
const X_HUS_TOP = 24; // husets sider; glasset rager op over dem
const B_HUS = 46;
const B_SPALTE = 14; // spalten fra boringen op til glasset
const T_TÆT = 1.5;
const T_MELLEM = 1.5;
const T_DÆK = 20;
const B_DÆK = 84; // bredt nok til, at boltehullerne har en kant uden om
const B_SYN = 17; // åbningen i dækslet
const R_BOLT = 6; // U-bolte M12
const Z_BOLT = 31;
const X_BUE = -28; // U-boltens bund ligger an mod husets bagside
const Y_BOLTE = [-91.5, -30.5, 30.5, 91.5];
// Hanerne (antaget efter tegningen)
const Y_HANE = I / 2;
const HB = 21; // hanehusets halve bredde
const HH = 26; // og halve højde
const R_KANAL = 6;
const X_KUKKE = -67; // kükens akse
const R_KUKKE = 20;
const R_RØR = 15;
const R_FLANGE = 65;
const T_FLANGE = 20;
const Y_VAND = 0; // vandstanden i glasset

export const vandstandsglas: Komponent = {
  id: 'vandstandsglas',
  titel: 'Vandstandsglas',
  beskrivelse: 'Vandstandsglas til en dampkedel, skåret op gennem aksen: glasset sidder i et hus, der er forbundet med kedlens dampside foroven og vandside forneden, så vandet står i samme højde som i kedlen. Refleksglasset ser mørkt ud, hvor der er vand, og sølvblankt, hvor der er damp.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'KLINGER R 100 Reflex Level Gauge (datablad)',
    udgiver: 'KLINGER Denmark',
    udgave: 'Rev. 02 – 07-2018',
    url: 'https://www.klinger.dk/media/6063/r100-level-gauges_rev-2-07_18.pdf',
    model: 'R 100-D med glasstørrelse V, PN 100',
    maal: [
      'Husets længde, synslængden og afstanden mellem hanerne for glasstørrelse fem (måltabellen)',
      'Delene og deres materialer efter styklisten: hus, dæksel, tætning, mellemlæg, refleksglas, U-bolte og møtrikker',
      'Opbygningen på tværs efter snittet: hus med boring og spalte, glasset i en fordybning på en tætning, mellemlæg og dæksel spændt med U-bolte',
      'Hanernes opbygning (hanehus, kükhane med greb, flange, udluftning foroven og aftapning forneden) og den omtrentlige afstand til flangen efter tegningen af model D',
    ],
    antaget: [
      'Glassets bredde og tykkelse er standardmålene for refleksglas efter DIN 7081, og længden passer med husets længde for alle størrelser i tabellen',
      'Snittet og tegningen af hanerne er ikke målfaste: husets, dækslets, boltenes og hanernes mål er målt på tegningerne og afrundet, og antallet af U-bolte er antaget',
      'Hanerne er tegnet åbne med grebet langs kanalen, og aftapningen lukket; kanalerne i hanehusene er firkantede, hvor de ikke ses',
      'Prismerne i glasset er tegnet som riller med en ret vinkel; vandstanden er vist midt i glasset',
    ],
    stykliste: 'Databladets stykliste (dele et til syv) og tegningen af model D',
  },
  dele: [
    { navn: 'Hus', label: 'vg_hus' },
    { navn: 'Dæksel', label: 'vg_daeksel' },
    { navn: 'Tætning', label: 'vg_taet' },
    { navn: 'Mellemlæg', label: 'vg_mellem' },
    { navn: 'Refleksglas', label: 'vg_glas' },
    { navn: 'U-bolte', label: 'vg_bolt' },
    { navn: 'Møtrikker', label: 'vg_moetrik' },
    { navn: 'Damphane', label: 'vg_damphane' },
    { navn: 'Vandhane', label: 'vg_vandhane' },
    { navn: 'Flanger til kedlen', label: 'vg_flange' },
    { navn: 'Omløbermøtrik', label: 'vg_omloeber' },
    { navn: 'Greb', label: 'vg_greb' },
    { navn: 'Udluftning', label: 'vg_udluft' },
    { navn: 'Aftapningshane', label: 'vg_aftap' },
  ],
  labels: [
    { id: 'vg_hus', lag: 'dele', gruppe: 'Vandstandsglas', navn: 'Hus', def: 'Huset er af stål og har en boring på langs, som vandet og dampen står i. En spalte fører op til glasset.' },
    { id: 'vg_daeksel', lag: 'dele', gruppe: 'Vandstandsglas', navn: 'Dæksel', def: 'Dækslet spænder glasset fast mod huset. Gennem åbningen ser man glasset.' },
    { id: 'vg_taet', lag: 'dele', gruppe: 'Vandstandsglas', navn: 'Tætning', def: 'Grafittætningen under glasset holder kedeltrykket inde.' },
    { id: 'vg_mellem', lag: 'dele', gruppe: 'Vandstandsglas', navn: 'Mellemlæg', def: 'Mellemlægget mellem glasset og dækslet fordeler trykket, så glasset ikke knækker, når boltene spændes.' },
    { id: 'vg_glas', lag: 'dele', gruppe: 'Vandstandsglas', navn: 'Refleksglas', def: 'Glasset har riller med prismer på væskesiden. Hvor der er damp, kastes lyset tilbage, og glasset ser sølvblankt ud. Hvor der er vand, går lyset ind i vandet, og glasset ser mørkt ud.' },
    { id: 'vg_bolt', lag: 'dele', gruppe: 'Vandstandsglas', navn: 'U-bolte', def: 'Boltene går rundt om huset og trækker dækslet ned mod glasset.' },
    { id: 'vg_moetrik', lag: 'dele', gruppe: 'Vandstandsglas', navn: 'Møtrikker', def: 'Møtrikkerne spændes jævnt og i rækkefølge, så glasset belastes ens.' },
    { id: 'vg_damphane', lag: 'dele', gruppe: 'Haner', navn: 'Damphane', def: 'Den øverste hane forbinder glasset med kedlens damprum. Den lukkes, hvis glasset skal skiftes eller springer.' },
    { id: 'vg_vandhane', lag: 'dele', gruppe: 'Haner', navn: 'Vandhane', def: 'Den nederste hane forbinder glasset med kedlens vandside under vandstanden.' },
    { id: 'vg_flange', lag: 'dele', gruppe: 'Haner', navn: 'Flanger', def: 'Hanerne boltes til studse på kedlen, én over og én under vandstanden.' },
    { id: 'vg_omloeber', lag: 'dele', gruppe: 'Haner', navn: 'Omløbermøtrik', def: 'Omløbermøtrikken samler hanen og glassets hus, så glasset kan tages af uden at dreje hanerne.' },
    { id: 'vg_greb', lag: 'dele', gruppe: 'Haner', navn: 'Greb', def: 'Hanen er åben, når grebet står langs kanalen, og lukket, når det står på tværs.' },
    { id: 'vg_udluft', lag: 'dele', gruppe: 'Haner', navn: 'Udluftning', def: 'Proppen foroven lukker kanalen, som kan bruges til at udlufte og rense glasset.' },
    { id: 'vg_aftap', lag: 'dele', gruppe: 'Haner', navn: 'Aftapning', def: 'Ved udblæsning lukkes skiftevis damp- og vandhanen, mens aftapningen er åben. Så skylles kanalerne, og man ser, at vandstanden kommer tilbage.' },
    { id: 'vg_vand', lag: 'tryk', navn: 'Vandstand', def: 'Glasset og kedlen er forbundne kar: vandet står lige højt i begge, når begge haner er åbne.' },
    { id: 'vg_damp', lag: 'tryk', navn: 'Damp', def: 'Dampen fra kedlens damprum fylder glasset over vandet og har samme tryk som kedlen.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 100; // 1 enhed = 100 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const stål = m.staalSnit;
    const boltStål = m.staalSnit.clone();
    boltStål.color.setHex(0x6b7178);
    const grafit = m.kul;
    const mellemlæg = m.plast.clone();
    mellemlæg.color.setHex(0x9db59a);
    const glasMørk = m.plast.clone();
    glasMørk.color.setHex(0x1e2733);
    const glasLys = m.plast.clone();
    glasLys.color.setHex(0xdde7f0);
    glasLys.roughness = 0.15;
    const gruppe = new T.Group();

    // Drejede dele: om en lodret akse gennem (x, z), om en akse langs x gennem (y, z) og om en akse langs z gennem (x, y)
    const langsY = (profil: [number, number][], mat: THREE.Material, x = 0, z = 0) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2; // lokal z → y
      g.position.set(mm(x), 0, mm(z));
      g.add(drej(T, mmP(profil), mat, { segmenter: 48 }));
      gruppe.add(g);
    };
    const langsX = (profil: [number, number][], mat: THREE.Material, y = 0, z = 0) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2; // lokal z → x
      g.position.set(0, mm(y), mm(z));
      g.add(drej(T, mmP(profil), mat, { segmenter: 48 }));
      gruppe.add(g);
    };
    const ekstruder = (f: THREE.Shape, dybde: number, mat: THREE.Material) => new T.Mesh(new T.ExtrudeGeometry(modUret(T, f, 32), { depth: mm(dybde), bevelEnabled: false, curveSegments: 32 }), mat);
    const V2 = (a: number, b: number) => new T.Vector2(mm(a), mm(b));
    // Form i (x, z) trukket op langs y: formens (s, t) = (x, −z)
    const opY = (pkt: [number, number][], y0: number, y1: number, mat: THREE.Material, huller: [number, number][][] = []) => {
      const f = new T.Shape(pkt.map(([x, z]) => V2(x, -z)));
      for (const h of huller) f.holes.push(new T.Path(h.map(([x, z]) => V2(x, -z))));
      const me = ekstruder(f, y1 - y0, mat);
      me.rotation.x = -Math.PI / 2; // dybden → y
      me.position.y = mm(y0);
      gruppe.add(me);
    };
    // Form i (z, y) trukket langs x: formens (u, v) = (−z, y)
    const opX = (pkt: [number, number][], x0: number, x1: number, mat: THREE.Material, huller: [number, number][][] = []) => {
      const f = new T.Shape(pkt.map(([z, y]) => V2(-z, y)));
      for (const h of huller) f.holes.push(new T.Path(h.map(([z, y]) => V2(-z, y))));
      const me = ekstruder(f, x1 - x0, mat);
      me.rotation.y = Math.PI / 2; // dybden → x
      me.position.x = mm(x0);
      gruppe.add(me);
    };
    // Form i (x, y) trukket langs z
    const opZ = (pkt: [number, number][], z0: number, z1: number, mat: THREE.Material) => {
      const me = ekstruder(new T.Shape(pkt.map(([x, y]) => V2(x, y))), z1 - z0, mat);
      me.position.z = mm(z0);
      gruppe.add(me);
    };
    const firkant = (a0: number, a1: number, b0: number, b1: number): [number, number][] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
    const cirkel = (a: number, b: number, r: number, n = 32): [number, number][] =>
      Array.from({ length: n }, (_, i) => [a + r * Math.cos((2 * Math.PI * i) / n), b + r * Math.sin((2 * Math.PI * i) / n)] as [number, number]);
    // Aflang åbning (stadion) på tværs b, på langs l (i (z, y))
    const stadion = (b: number, l: number): [number, number][] => {
      const r = b / 2;
      const top = Array.from({ length: 13 }, (_, i) => [r * Math.cos((Math.PI * i) / 12), l / 2 - r + r * Math.sin((Math.PI * i) / 12)] as [number, number]);
      const bund = Array.from({ length: 13 }, (_, i) => [-r * Math.cos((Math.PI * i) / 12), -l / 2 + r - r * Math.sin((Math.PI * i) / 12)] as [number, number]);
      return [...top, ...bund];
    };

    // Huset (1): på tværs et U med boring, spalte og fordybning til glasset; lukket i enderne med en boring til hanerne
    const a = Math.asin(B_SPALTE / 2 / R_BORING);
    const bue = Array.from({ length: 25 }, (_, i) => {
      const v = -a - ((2 * Math.PI - 2 * a) * i) / 24;
      return [R_BORING * Math.cos(v), R_BORING * Math.sin(v)] as [number, number];
    });
    const hb = B_HUS / 2;
    const bf = B_GLAS / 2 + 0.5; // fordybningen
    const husSnit: [number, number][] = [
      [X_HUS_BAG, -hb], [X_HUS_TOP, -hb], [X_HUS_TOP, -bf], [X_SÆDE, -bf], [X_SÆDE, -B_SPALTE / 2],
      ...bue, // begynder, hvor spalten møder boringen, og går bagom boringen

      [X_SÆDE, B_SPALTE / 2], [X_SÆDE, bf], [X_HUS_TOP, bf], [X_HUS_TOP, hb], [X_HUS_BAG, hb],
    ];
    opY(husSnit, -L_GLAS / 2, L_GLAS / 2, stål);
    for (const [y0, y1] of [[-A / 2, -L_GLAS / 2], [L_GLAS / 2, A / 2]]) opY(firkant(X_HUS_BAG, X_HUS_TOP, -hb, hb), y0, y1, stål, [cirkel(0, 0, R_KANAL)]);

    // Tætningen (3), glasset (5) med prismer, mellemlægget (4) og dækslet (2)
    const bg = B_GLAS / 2;
    // Tætningen er en ramme om spalten; prismerne findes kun inden for rammens åbning
    const yTæt = L_GLAS / 2 - 6;
    opX(firkant(-bg, bg, -L_GLAS / 2, L_GLAS / 2), X_SÆDE, X_SÆDE + T_TÆT, grafit, [firkant(-B_SPALTE / 2, B_SPALTE / 2, -yTæt, yTæt)]);
    const xG0 = X_SÆDE + T_TÆT;
    const xG1 = xG0 + T_GLAS;
    const prismer: [number, number][] = [];
    for (let i = 0; i <= 4; i++) {
      const z = 6 - 3 * i;
      prismer.push([xG0, z]);
      if (i < 4) prismer.push([xG0 - 1.5, z - 1.5]);
    }
    const glasSnit: [number, number][] = [[xG1, -bg], [xG1, bg], [xG0, bg], ...prismer, [xG0, -bg]];
    const glasEnde: [number, number][] = [[xG1, -bg], [xG1, bg], [xG0, bg], [xG0, -bg]]; // flad bund over tætningen
    opY(glasEnde, -L_GLAS / 2, -yTæt, glasMørk);
    opY(glasSnit, -yTæt, Y_VAND, glasMørk);
    opY(glasSnit, Y_VAND, yTæt, glasLys);
    opY(glasEnde, yTæt, L_GLAS / 2, glasLys);
    const xM1 = xG1 + T_MELLEM;
    opX(firkant(-bg, bg, -L_GLAS / 2, L_GLAS / 2), xG1, xM1, mellemlæg, [stadion(B_SYN, V)]);
    const xD1 = xM1 + T_DÆK;
    opX(firkant(-B_DÆK / 2, B_DÆK / 2, -A / 2, A / 2), xM1, xD1, stål, [stadion(B_SYN, V), ...Y_BOLTE.flatMap((y) => [cirkel(-Z_BOLT, y, R_BOLT + 0.5, 20), cirkel(Z_BOLT, y, R_BOLT + 0.5, 20)])]);

    // U-boltene (6) rundt om huset og møtrikkerne (7) oven på dækslet
    const xBen1 = xD1 + 12;
    for (const y of Y_BOLTE) {
      for (const z of [-Z_BOLT, Z_BOLT]) {
        langsX([[0, X_BUE], [R_BOLT, X_BUE], [R_BOLT, xBen1], [0, xBen1]], boltStål, y, z);
        const hj = new T.Mesh(new T.SphereGeometry(mm(R_BOLT), 16, 12), boltStål);
        hj.position.set(mm(X_BUE), mm(y), mm(z));
        gruppe.add(hj);
        const g = new T.Group();
        g.rotation.y = Math.PI / 2;
        g.position.set(0, mm(y), mm(z));
        g.add(sekskant(T, mm(11), mm(xD1), mm(xD1 + 10), boltStål, mm(R_BOLT)));
        gruppe.add(g);
      }
      const bund = new T.Group(); // bunden af U'et på tværs
      bund.position.set(mm(X_BUE), mm(y), 0);
      bund.add(drej(T, mmP([[0, -Z_BOLT], [R_BOLT, -Z_BOLT], [R_BOLT, Z_BOLT], [0, Z_BOLT]]), boltStål, { segmenter: 24 }));
      gruppe.add(bund);
    }

    // Hanerne: nippel og omløbermøtrik ved husets ende, hanehus med kanal, kükhane med greb, rør og flange.
    // s = +1 er damphanen foroven (udluftning øverst), s = −1 vandhanen forneden (aftapning nederst).
    for (const s of [1, -1]) {
      const yH = s * Y_HANE;
      const yEnde = s * (A / 2);
      const yHus = yH - s * HH; // hanehusets side mod glasset
      // Nippel og omløbermøtrik
      langsY([[R_KANAL, yEnde], [10, yEnde], [10, yHus], [R_KANAL, yHus]], stål);
      const møt = new T.Group();
      møt.rotation.x = -Math.PI / 2;
      const yM0 = yHus - s * 13;
      møt.add(sekskant(T, mm(24), mm(Math.min(yM0, yHus)), mm(Math.max(yM0, yHus)), stål, mm(10)));
      gruppe.add(møt);
      // Hanehuset: massivt bag kanalen, og i midten tre stykker uden om en lodret og en vandret kanal
      const yLav = yH - HH;
      const yHøj = yH + HH;
      opZ(firkant(-HB, HB, yLav, yHøj), -HB, -R_KANAL, stål);
      opZ(firkant(R_KANAL, HB, yLav, yHøj), -R_KANAL, R_KANAL, stål);
      opZ(firkant(-HB, -R_KANAL, yH + R_KANAL, yHøj), -R_KANAL, R_KANAL, stål);
      opZ(firkant(-HB, -R_KANAL, yLav, yH - R_KANAL), -R_KANAL, R_KANAL, stål);
      // Rør til kükhanen og fra kükhanen til flangen
      const dk = Math.sqrt(R_KUKKE ** 2 - R_RØR ** 2);
      langsX([[R_KANAL, X_KUKKE + dk], [R_RØR, X_KUKKE + dk], [R_RØR, -HB], [R_KANAL, -HB]], stål, yH);
      langsX([[R_KANAL, X_FLANGE + T_FLANGE], [R_RØR, X_FLANGE + T_FLANGE], [R_RØR, X_KUKKE - dk], [R_KANAL, X_KUKKE - dk]], stål, yH);
      // Kükhanen: huset om en akse langs z, gennemboret langs x
      const kük = (r: number, z0: number, z1: number) => {
        const g = new T.Group();
        g.position.set(mm(X_KUKKE), mm(yH), 0);
        g.add(drej(T, mmP([[0, z0], [r, z0], [r, z1], [0, z1]]), stål, { segmenter: 40 }));
        gruppe.add(g);
      };
      kük(R_KUKKE, -25, -R_KANAL);
      const segment = (op: boolean): [number, number][] => {
        const v = Math.asin(R_KANAL / R_KUKKE);
        return Array.from({ length: 17 }, (_, i) => {
          const w = op ? v + ((Math.PI - 2 * v) * i) / 16 : -v - ((Math.PI - 2 * v) * i) / 16;
          return [X_KUKKE + R_KUKKE * Math.cos(w), yH + R_KUKKE * Math.sin(w)] as [number, number];
        });
      };
      opZ(segment(true), -R_KANAL, R_KANAL, stål);
      opZ(segment(false), -R_KANAL, R_KANAL, stål);
      // Spindel og greb bagpå, langs kanalen (åben)
      const sp = new T.Group();
      sp.position.set(mm(X_KUKKE), mm(yH), 0);
      sp.add(drej(T, mmP([[0, -31], [8, -31], [8, -25], [0, -25]]), m.staal, { segmenter: 24 }));
      gruppe.add(sp);
      const greb = new T.Mesh(new T.BoxGeometry(mm(110), mm(18), mm(6)), m.viser);
      greb.position.set(mm(X_KUKKE + 55), mm(yH), mm(-34));
      gruppe.add(greb);
      // Flangen mod kedlen med fire boltehuller
      opX(cirkel(0, yH, R_FLANGE, 48), X_FLANGE, X_FLANGE + T_FLANGE, stål, [cirkel(0, yH, R_KANAL, 20), ...[45, 135, 225, 315].map((g) => cirkel(45 * Math.cos((g * Math.PI) / 180), yH + 45 * Math.sin((g * Math.PI) / 180), 7, 16))]);
    }
    // Udluftningen: en prop med sekskanthoved oven på den øverste kanal
    langsY([[0, Y_HANE + HH], [9, Y_HANE + HH], [9, Y_HANE + HH + 10], [0, Y_HANE + HH + 10]], stål);
    const hoved = new T.Group();
    hoved.rotation.x = -Math.PI / 2;
    hoved.add(sekskant(T, mm(12), mm(Y_HANE + HH + 10), mm(Y_HANE + HH + 18), stål));
    gruppe.add(hoved);
    // Aftapningen under den nederste kanal: rør, en lille kükhane (lukket: grebet på tværs) og afløb
    const yA = -Y_HANE - HH - 28;
    // Røret går ind i kükhusets rundning (hvor rundingen er i rørets yderkant)
    const yRør = yA + Math.sqrt(14 * 14 - 10 * 10);
    langsY([[4, yRør], [10, yRør], [10, -Y_HANE - HH], [4, -Y_HANE - HH]], stål);
    const aftap = (z0: number, z1: number) => {
      const g = new T.Group();
      g.position.set(0, mm(yA), 0);
      g.add(drej(T, mmP([[0, z0], [14, z0], [14, z1], [0, z1]]), stål, { segmenter: 32 }));
      gruppe.add(g);
    };
    aftap(-18, 4); // lukket: kükkens boring står på tværs, så snittet er massivt
    const yAfløb = yA - Math.sqrt(14 * 14 - 8 * 8);
    langsY([[4, yA - 40], [8, yA - 40], [8, yAfløb], [4, yAfløb]], stål);
    const aGreb = new T.Mesh(new T.BoxGeometry(mm(70), mm(14), mm(5)), m.viser);
    aGreb.position.set(mm(35), mm(yA), mm(-20.5)); // mod kükhusets bagside
    gruppe.add(aGreb);

    // Vandet i husets boring og spalte op til vandstanden
    const vandMat = new T.MeshStandardMaterial({ color: TRYKFARVER.lav, transparent: true, opacity: 0.4, depthWrite: false, side: T.DoubleSide, clippingPlanes: snit });
    const vandSnit: [number, number][] = [...Array.from({ length: 25 }, (_, i) => {
      const v = -a - ((2 * Math.PI - 2 * a) * i) / 24;
      return [(R_BORING - 0.3) * Math.cos(v), (R_BORING - 0.3) * Math.sin(v)] as [number, number];
    }), [X_SÆDE - 0.1, B_SPALTE / 2 - 0.3], [X_SÆDE - 0.1, -B_SPALTE / 2 + 0.3]];
    const vandForm = new T.Shape(vandSnit.map(([x, z]) => V2(x, -z)));
    const vandMesh = new T.Mesh(new T.ExtrudeGeometry(vandForm, { depth: mm(Y_VAND + L_GLAS / 2), bevelEnabled: false }), vandMat);
    vandMesh.rotation.x = -Math.PI / 2;
    vandMesh.position.y = mm(-L_GLAS / 2);
    gruppe.add(vandMesh);

    // Vand fra kedlens vandside gennem den nederste hane, damp fra damprummet gennem den øverste
    const P = (pkt: number[][]) => pkt.map(([x, y]) => [mm(x), mm(y), mm(6)] as [number, number, number]);
    const vand = strømbånd(T, [P([[-260, -Y_HANE], [X_FLANGE, -Y_HANE], [X_KUKKE, -Y_HANE], [-HB, -Y_HANE], [-3, -Y_HANE + 3], [0, -Y_HANE + 20], [0, -A / 2], [0, -60], [0, Y_VAND - 6]])], {
      start: TRYKFARVER.lav, radius: mm(3.5), fart: 0.15, antal: 8, opacitet: 0.9,
    });
    const damp = strømbånd(T, [P([[-260, Y_HANE], [X_FLANGE, Y_HANE], [X_KUKKE, Y_HANE], [-HB, Y_HANE], [-3, Y_HANE - 3], [0, Y_HANE - 20], [0, A / 2], [0, 60], [0, Y_VAND + 6]])], {
      start: 0xe8eef4, radius: mm(3.5), fart: 0.15, antal: 8, opacitet: 0.9,
    });
    gruppe.add(vand.gruppe, damp.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        vg_hus: p((X_HUS_BAG - R_BORING) / 2, 50),
        vg_daeksel: p((xM1 + xD1) / 2, (V / 2 + A / 2) / 2),
        vg_taet: p(X_SÆDE + T_TÆT / 2, L_GLAS / 2 - 3),
        vg_mellem: p((xG1 + xM1) / 2, (V / 2 + L_GLAS / 2) / 2),
        vg_glas: p((xG0 + xG1) / 2, 60),
        vg_bolt: p(X_BUE, Y_BOLTE[2]),
        vg_moetrik: p(xD1 + 5, Y_BOLTE[3], -Z_BOLT + 9.5),
        vg_damphane: p(X_KUKKE, Y_HANE + (R_KANAL + R_KUKKE) / 2),
        vg_vandhane: p(X_KUKKE, -Y_HANE - (R_KANAL + R_KUKKE) / 2),
        vg_flange: p(X_FLANGE + T_FLANGE / 2, Y_HANE + 35),
        vg_omloeber: p(-17, Y_HANE - HH - 6.5),
        vg_greb: p(X_KUKKE + 102, Y_HANE, -31),
        vg_udluft: p(0, Y_HANE + HH + 5),
        vg_aftap: p(-9, yA),
        vg_vand: p(5, Y_VAND, -3),
        vg_damp: p(0, 60, 6),
      },
      lagObjekter: { tryk: [vand.gruppe, damp.gruppe, vandMesh] },
      kamera: { position: [5.0, 0.9, 8.0], mål: [-0.3, -0.15, 0] },
      opdater(t) {
        vand.opdater(t);
        damp.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        damp: { punkt: p(X_FLANGE, Y_HANE), retning: new T.Vector3(-1, 0, 0), dn: 20 },
        vand: { punkt: p(X_FLANGE, -Y_HANE), retning: new T.Vector3(-1, 0, 0), dn: 20 },
      },
    };
  },
};

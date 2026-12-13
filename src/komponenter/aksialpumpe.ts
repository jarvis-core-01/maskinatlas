// Aksialpumpe (dykket propelpumpe i rør) KSB Amacan PA4 800-540/100 6, tegnet efter KSB's typeblad for Amacan P (kopi hos
// Motralec): måltabellen for pumpen og røret (s. 30–31, tegning 0W 380 856-00), snittet med styklisten (s. 7, tegning
// 0W 380 600-00) og beskrivelsen (s. 1: propel med fire blade, to mekaniske tætninger i tandem med oliekammer, rullelejer
// smurt for livstid, asynkronmotor, materialer).
// Pumpen står lodret i et stålrør på en kegle med 45 graders hældning; aksen er y, og klokkens underkant er y = 0. Alle
// drejede dele er tegnet som halvsnit (forsiden z > 0 skåret væk). Propelbladene og ledeskovlene er hele; af ledeskovlene
// vises kun dem i den bageste halvdel. Delenes indre mål er målt op på snittet, som her passer med størrelse 800-540/100
// 6: motorens diameter, klokken, l1, h3 og h4 rammer tabellen inden for et par procent med 1,64 mm pr. pixel.
import type * as THREE from 'three';
import { drej, kugleleje, materialer, sekskant, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra måltabellen (Amacan P 800-540/100 6, s. 30–31) og typebetegnelsen (s. 1). Mål i mm.
const H1 = 2355; // til toppen af kablerne
const H2 = 2308; // til toppen af bøjlen
const H3 = 550; // fra bunden til O-ringen, der ligger på rørets kegle
const H4 = 1870; // til toppen af motorens dæksel
const L1 = 945; // fra bunden til toppen af diffusorhuset
const L2 = 70; // kablernes afstand fra aksen øverst
const D1 = 770; // diffusorhusets største diameter
const D3 = 660; // klokkens diameter
const D4 = 390; // motorhuset
const D5 = 35; // kablerne
const D_ROR = 813; // stålrøret
const S1 = 8; // rørets godstykkelse
const D7 = 680; // det nederste rør, som klokken står i
const H7 = 525; // fra rørets bund til keglen
const D_PROPEL = 540; // propellens diameter (betegnelsen 800-540)
const Z_BLADE = 4; // antal blade (betegnelsen PA4)
// Antaget: målt op på snittet (s. 7) ved 1,64 mm pr. pixel; antal ledeskovle og bladenes vinkler
const R_TIP = D_PROPEL / 2 - 0.5;
const R_NAV = 136; // navets radius ud for bladene
const R_ROD = 122; // bladroden går ind i navet
const LEDESKOVLE = 6;

export const aksialpumpe: Komponent = {
  id: 'aksialpumpe',
  titel: 'Aksialpumpe',
  beskrivelse: 'Dykket propelpumpe, der hænger i et lodret stålrør. En propel med fire blade skubber vandet op langs akslen; ledeskovle over propellen retter hvirvlen ud, og vandet stiger videre op uden om motoren og køler den. Pumpen giver meget vand ved lav løftehøjde og bruges til afvanding og vanding, regnvand, råvand og rent vand i vandværker, kølevand i kraftværker, vandindtag til industri og mod oversvømmelser.',
  fag: 'Centrifugalpumper',
  kilde: {
    titel: 'Amacan P, pompes submersibles à hélice axiale (typeblad)',
    udgiver: 'KSB (kopi hos Motralec)',
    udgave: 'Snit 0W 380 600-00 og måltabel 0W 380 856-00',
    url: 'https://www.motralec.com/public/fichiers/docs/ksb_amacan-p.pdf',
    model: 'Amacan PA4 800-540/100 6 i stålrør',
    maal: [
      'Fra måltabellen: højderne til sædet, til diffusorhusets top, til motorens dæksel, til bøjlen og til kablerne og kablernes afstand fra aksen',
      'Diameteren af diffusorhuset, klokken, motoren og kablerne og propellens diameter',
      'Stålrøret: diameter, godstykkelse, det nederste rørs diameter og højde og keglen med hældningen',
      'Fra beskrivelsen: fire blade, to mekaniske tætninger i tandem med oliekammer, lejer smurt for livstid og materialerne',
      'Delene i snittet med styklisten: klokke, propel med møtrik, slidring, diffusorhus, O-ring, lejehus, lejer, tætninger, motor med rotor, aksel, dæksel, kabelindføringer og bøjle',
    ],
    antaget: [
      'Delenes indre mål er målt op på snittet, som ikke er målsat; det passer med denne størrelse inden for et par procent',
      'Antallet af ledeskovle og deres form, bladenes vinkler og tykkelse',
      'Lejernes størrelse, tætningernes form og placeringen af kabelindføringerne og bøjlen bag snitplanet',
      'Motorens viklinger er kun vist som viklingshoveder; noterne i blikket er ikke tegnet',
    ],
    stykliste: 'Styklisten ved snittet i typebladet',
  },
  dele: [
    { navn: 'Indløbsklokke', label: 'ap_klokke' },
    { navn: 'Propel', label: 'ap_propel' },
    { navn: 'Propelmøtrik', label: 'ap_propel' },
    { navn: 'Slidring', label: 'ap_slidring' },
    { navn: 'Diffusorhus med ledeskovle', label: 'ap_ledehus' },
    { navn: 'O-ring mod røret', label: 'ap_oring' },
    { navn: 'Lejehus', label: 'ap_leje' },
    { navn: 'Kuglelejer forneden', label: 'ap_leje' },
    { navn: 'Rulleleje foroven', label: 'ap_leje' },
    { navn: 'Mekaniske tætninger', label: 'ap_taetning' },
    { navn: 'Motorhus med stator og viklinger', label: 'ap_motor' },
    { navn: 'Rotor', label: 'ap_rotor' },
    { navn: 'Aksel', label: 'ap_aksel' },
    { navn: 'Tilslutningskammer med dæksel', label: 'ap_kammer' },
    { navn: 'Kabelindføringer og kabler', label: 'ap_kabel' },
    { navn: 'Bøjle', label: 'ap_bojle' },
  ],
  labels: [
    { id: 'ap_klokke', lag: 'dele', gruppe: 'Pumpe', navn: 'Indløbsklokke', def: 'Klokken fører vandet jævnt ind til propellen nedefra, så strømningen ikke slipper kanten og giver hvirvler.' },
    { id: 'ap_propel', lag: 'dele', gruppe: 'Pumpe', navn: 'Propel', def: 'Propellen har fire blade af aluminiumsbronze (som standard) på et nav, der sidder på akslen med en kile og holdes af en møtrik. Bladene står skråt som en skrue og skubber vandet op langs akslen.' },
    { id: 'ap_slidring', lag: 'dele', gruppe: 'Pumpe', navn: 'Slidring', def: 'En ring af rustfrit stål om propellen. Spalten mellem bladenes spidser og ringen skal være lille, ellers løber vandet tilbage, og ydelsen falder. Ringen kan skiftes, når den er slidt.' },
    { id: 'ap_ledehus', lag: 'dele', gruppe: 'Pumpe', navn: 'Diffusorhus med ledeskovle', def: 'Over propellen sidder ledeskovle, der retter vandets hvirvel ud, så den bliver til tryk i stedet for at gå tabt. Huset holder også motoren.' },
    { id: 'ap_oring', lag: 'dele', gruppe: 'Pumpe', navn: 'O-ring mod røret', def: 'Pumpen står af sin egen vægt på keglen i røret og centrerer sig selv; den er ikke boltet fast. O-ringen tætner, så vandet over pumpen ikke løber ned igen.' },
    { id: 'ap_ror', lag: 'dele', gruppe: 'Pumpe', navn: 'Stålrør', def: 'Røret hører til installationen. Pumpen sænkes ned i det i bøjlen og kan løftes op igen til eftersyn.' },
    { id: 'ap_taetning', lag: 'dele', gruppe: 'Motor', navn: 'Mekaniske tætninger', def: 'To mekaniske tætninger sidder efter hinanden på akslen. Imellem dem er et oliekammer, der smører og køler tætningerne. En svømmerafbryder i et lækagekammer melder, hvis der trænger væske ind.' },
    { id: 'ap_leje', lag: 'dele', gruppe: 'Motor', navn: 'Lejer', def: 'Forneden tager kuglelejer propellens tryk langs akslen og kræfterne på tværs; foroven styrer et rulleleje akslen. Lejerne er smurt for livstid, og temperaturfølere overvåger dem.' },
    { id: 'ap_motor', lag: 'dele', gruppe: 'Motor', navn: 'Motor', def: 'En trefaset asynkronmotor i et tæt hus. Statoren med viklingerne sidder i huset, og vandet, der strømmer op uden om, køler den. En fugtføler i motorrummet melder, hvis der trænger vand ind.' },
    { id: 'ap_rotor', lag: 'dele', gruppe: 'Motor', navn: 'Rotor', def: 'Rotoren sidder på samme aksel som propellen (monoblok), så motoren driver propellen direkte uden kobling eller gear.' },
    { id: 'ap_aksel', lag: 'dele', gruppe: 'Motor', navn: 'Aksel', def: 'Akslen af rustfrit stål går fra propellen gennem tætningerne og lejerne op gennem rotoren.' },
    { id: 'ap_kammer', lag: 'dele', gruppe: 'Motor', navn: 'Tilslutningskammer', def: 'Øverst sidder klemmerne, hvor kablerne forbindes til viklingerne, under et tæt dæksel.' },
    { id: 'ap_kabel', lag: 'dele', gruppe: 'Motor', navn: 'Kabelindføringer', def: 'Kablerne går tæt ind gennem dækslet. De hænger op gennem røret til toppen, hvor de føres ud.' },
    { id: 'ap_bojle', lag: 'dele', gruppe: 'Motor', navn: 'Bøjle', def: 'Pumpen hænger i bøjlen, når den sænkes ned i røret eller løftes op.' },
    { id: 'ap_sug', lag: 'tryk', navn: 'Sugeside', def: 'Under pumpen står vandet i sumpen. Det skal dække klokken med en vis højde, ellers suger propellen luft og hvirvler med ned.' },
    { id: 'ap_tryk', lag: 'tryk', navn: 'Trykside', def: 'Over pumpen står vandet i røret. Trykforskellen mellem tryksiden og sugesiden er pumpens løftehøjde.' },
    { id: 'ap_strom', lag: 'tryk', navn: 'Strømning', def: 'Vandet kommer ind nedefra gennem klokken. Propellen giver det tryk og en hvirvel, som ledeskovlene retter ud. Over pumpen stiger vandet op gennem røret uden om motoren til udløbet.' },
  ],
  byg(T): Model {
    const m = materialer(T);
    const mm = (x: number) => x / 400; // 1 enhed = 400 mm
    const gruppe = new T.Group();
    gruppe.position.y = -mm(1150);
    // Drejede dele om aksen (y): lokal z → y, lokal y → −z, så kilen [π, 2π] er forsiden. Profilet er [r, y] i mm.
    const LOD: Kile = [Math.PI, 2 * Math.PI];
    const omY = (pkt: [number, number][], mat: THREE.Material, kile: Kile | null = LOD, far: THREE.Object3D = gruppe) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.add(drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: kile ?? undefined, segmenter: 72 }));
      far.add(g);
      return g;
    };
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    // Indløbsklokken med vulst forneden og flange foroven, og slidringen i den
    omY([
      [300, 8], [288, 50], [276, 150], [276, 232], [285, 232], [285, 286], [276, 286], [276, 357], [D3 / 2, 357], [D3 / 2, 324], [292, 324], [292, 200], [300, 110], [312, 50], [322, 24],
      [D3 / 2 + 2, 15], [D3 / 2, 6], [322, 1], [312, 0], [303, 3],
    ], m.hus);
    omY([[R_TIP + 1.1, 236], [285, 236], [285, 282], [R_TIP + 1.1, 282]], m.lejeSnit); // slidringen af rustfrit stål i en udsparing i klokken
    // Diffusorhuset: flange mod klokken, kegle op til sædet, ring med fasen mod rørets kegle og den øverste ring (d1)
    const rCas = (y: number) => (y < 400 ? lerp(276, 290, (y - 357) / 43) : y < 491 ? lerp(290, 305, (y - 400) / 91) : y < 735 ? lerp(305, 338, (y - 491) / 244) : lerp(338, 362, (y - 735) / 200));
    omY([
      [276, 357], [330, 357], [330, 392], [320, 400], [320, 480], [338, 520], [338, 556], [D1 / 2, 603], [D1 / 2, 614], [356, 626],
      [354, 735], [362, 818], [D1 / 2, 930], [D1 / 2, L1], [362, L1], [338, 735], [305, 491], [290, 400], [276, 370],
    ], m.hus);
    // O-ringen ligger mellem husets fase og rørets kegle
    const oringGr = new T.Group();
    oringGr.rotation.x = -Math.PI / 2;
    {
      const snor: [number, number][] = [];
      for (let i = 0; i < 20; i++) snor.push([mm(349 + 12 * Math.cos((i * Math.PI) / 10)), mm(H3 + 12 * Math.sin((i * Math.PI) / 10))]);
      oringGr.add(drej(T, snor, m.gummi, { kile: LOD, segmenter: 72 }));
    }
    gruppe.add(oringGr);
    // Stålrøret: det nederste rør om klokken, keglen med 45 graders hældning og det øverste rør
    // Keglen ligger an mod O-ringen (radius 349 som i snittet): keglens smalle ende er da 26 mm under O-ringen, og røret
    // begynder h7 længere nede, i højde med klokkens underkant som på samlingstegningen
    const yKegle = H3 - 26;
    const yRor = yKegle - H7;
    const rInd = D7 / 2;
    const rOp = D_ROR / 2 - S1;
    omY([
      [rInd, yRor], [rInd + S1, yRor], [rInd + S1, yKegle - S1 * 0.41], [D_ROR / 2, yKegle + (rOp - rInd) + S1 * 0.41], [D_ROR / 2, 1320],
      [rOp, 1320], [rOp, yKegle + (rOp - rInd)], [rInd, yKegle],
    ], m.ramme); // røret mørkt, så pumpen står frem

    // Navkeglen med lejehuset og oliekammeret, motorhuset, statoren, viklingshovederne, rotoren og endeskjoldet foroven
    const rNavKegle = (y: number) => (y < 380 ? 140 : y < 491 ? lerp(140, 145, (y - 380) / 111) : lerp(145, 185, (y - 491) / 244));
    omY([[50, 357], [140, 357], [140, 380], [145, 491], [185, 735], [D4 / 2, 754], [84, 754], [84, 640], [100, 640], [100, 450], [50, 450]], m.fod);
    omY([[171, 754], [D4 / 2, 754], [D4 / 2, 1551], [222, 1551], [222, 1575], [171, 1575]], m.fod);
    omY([[121, 895], [171, 895], [171, 1330], [121, 1330]], m.jern);
    omY([[128, 895], [128, 840], [148, 812], [168, 840], [168, 895]], m.kobber);
    omY([[128, 1330], [128, 1385], [148, 1412], [168, 1385], [168, 1330]], m.kobber);
    omY([[52, 895], [118, 895], [118, 1330], [52, 1330]], m.jern);
    omY([[70, 875], [118, 875], [118, 895], [70, 895]], m.alu);
    omY([[70, 1330], [118, 1330], [118, 1350], [70, 1350]], m.alu);
    omY([[60, 1500], [171, 1500], [171, 1520], [82, 1520], [82, 1580], [60, 1580]], m.fod);
    // Tilslutningskammeret med dæksel og skruer
    omY([
      [171, 1575], [222, 1575], [222, 1600], [205, 1612], [162, 1665], [158, 1705], [174, 1790], [198, 1826], [198, 1850], [178, 1850],
      [154, 1790], [138, 1705], [142, 1665], [180, 1612], [171, 1600],
    ], m.fod);
    omY([[0, 1850], [198, 1850], [198, H4], [0, H4]], m.fod);
    for (const v of [(5 * Math.PI) / 4, (3 * Math.PI) / 2, (7 * Math.PI) / 4]) {
      const skrue = sekskant(T, mm(11), 0, mm(12), m.staal);
      skrue.rotation.x = -Math.PI / 2;
      skrue.position.set(mm(186 * Math.cos(v)), mm(H4), mm(186 * Math.sin(v)));
      gruppe.add(skrue);
    }
    // Bolte mellem klokke og diffusorhus
    for (const v of [(5 * Math.PI) / 4, (3 * Math.PI) / 2, (7 * Math.PI) / 4]) {
      const bolt = new T.Mesh(new T.CylinderGeometry(mm(8), mm(8), mm(70), 12), m.staal);
      bolt.position.set(mm(310 * Math.cos(v)), mm(352), mm(310 * Math.sin(v)));
      gruppe.add(bolt);
      for (const y of [317, 395]) {
        const møtrik = sekskant(T, mm(14), 0, mm(12), m.staal);
        møtrik.rotation.x = -Math.PI / 2;
        møtrik.position.set(mm(310 * Math.cos(v)), mm(y - 6), mm(310 * Math.sin(v)));
        gruppe.add(møtrik);
      }
    }

    // Akslen (hel), propelnavet og møtrikken (halvsnit)
    omY([
      [0, 234], [27, 234], [27, 352], [33, 352], [33, 640], [43, 640], [43, 895], [51, 895], [51, 1330], [43, 1330], [43, 1500], [40, 1500],
      [40, 1600], [0, 1600],
    ], m.staal); // akslen skåret som resten af snittet
    omY([[27.5, 234], [62, 234], [100, 238], [122, 250], [133, 272], [R_NAV + 2, 300], [R_NAV + 2, 352], [27.5, 352]], m.bronze);
    omY([[0, 176], [24, 180], [42, 192], [56, 212], [62, 234], [0, 234]], m.staal); // propelmøtrikken som en afrundet hætte under navet
    // Lejerne: to kuglelejer med vinkelkontakt og et rillekugleleje forneden (halvsnit), et rulleleje foroven
    const lejer: ((v: number) => void)[] = [];
    for (const [zm, B] of [[735, 26], [709, 26], [681, 26]] as const) {
      const l = kugleleje(T, m, { d: mm(86), D: mm(168), B: mm(B), zMidt: mm(zm), kile: LOD });
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.add(l.gruppe);
      gruppe.add(g);
      lejer.push(l.drejBur);
    }
    omY([[40, 1525], [46, 1525], [46, 1570], [40, 1570]], m.lejeSnit);
    omY([[54, 1525], [60, 1525], [60, 1570], [54, 1570]], m.lejeSnit);
    for (let k = 0; k < 24; k++) {
      const v = Math.PI + ((k + 0.5) * Math.PI) / 24;
      const rulle = new T.Mesh(new T.CylinderGeometry(mm(3.9), mm(3.9), mm(40), 10), m.staal);
      rulle.position.set(mm(50 * Math.cos(v)), mm(1547.5), mm(50 * Math.sin(v)));
      gruppe.add(rulle);
    }
    // De mekaniske tætninger: en fast ring af keramik og en drejende ring af kul, den nederste i boringen, den øverste
    // øverst i oliekammeret
    omY([[49.5, 450], [99.5, 450], [99.5, 597], [49.5, 597]], m.olie); // olien i oliekammeret mellem tætningerne
    for (const y0 of [410, 598]) {
      omY([[35, y0], [49, y0], [49, y0 + 14], [35, y0 + 14]], m.kul);
      omY([[35, y0 + 14], [49, y0 + 14], [49, y0 + 32], [35, y0 + 32]], m.keramik);
    }

    // Propelbladene (hele, drejer): en tynd skrueflade fra navet til spidsen. Forkanten ligger lavest; bladet står
    // stejlere ved navet end ved spidsen.
    const propel = new T.Group();
    gruppe.add(propel);
    const bladGeo = (() => {
      const NR = 10;
      const NC = 16;
      const pos: number[] = [];
      const idx: number[] = [];
      const punkt = (i: number, j: number, side: number) => {
        const t = i / NR;
        const s = (2 * j) / NC - 1;
        const r = lerp(R_ROD, R_TIP, t);
        const dθ = lerp(0.56, 0.42, t);
        const dy = lerp(48, 44, t);
        const yc = lerp(300, 259, t);
        const h = (lerp(9, 4, t) * Math.sqrt(Math.max(0, 1 - s * s)) + 0.8) * side;
        const θ = s * dθ;
        return [mm(r * Math.cos(θ)), mm(yc + s * dy + h), mm(r * Math.sin(θ))];
      };
      for (const side of [1, -1]) for (let i = 0; i <= NR; i++) for (let j = 0; j <= NC; j++) pos.push(...punkt(i, j, side));
      const n = (NR + 1) * (NC + 1);
      const id = (side: number, i: number, j: number) => side * n + i * (NC + 1) + j;
      for (let i = 0; i < NR; i++) {
        for (let j = 0; j < NC; j++) {
          idx.push(id(0, i, j), id(0, i + 1, j), id(0, i, j + 1), id(0, i + 1, j), id(0, i + 1, j + 1), id(0, i, j + 1));
          idx.push(id(1, i, j), id(1, i, j + 1), id(1, i + 1, j), id(1, i + 1, j), id(1, i, j + 1), id(1, i + 1, j + 1));
        }
      }
      // Kanterne: for- og bagkant og spidsen
      for (let i = 0; i < NR; i++) {
        for (const j of [0, NC]) idx.push(id(0, i, j), id(1, i, j), id(0, i + 1, j), id(1, i, j), id(1, i + 1, j), id(0, i + 1, j));
      }
      for (let j = 0; j < NC; j++) idx.push(id(0, NR, j), id(0, NR, j + 1), id(1, NR, j), id(1, NR, j), id(0, NR, j + 1), id(1, NR, j + 1));
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    })();
    for (let k = 0; k < Z_BLADE; k++) {
      const blad = new T.Mesh(bladGeo, m.bronze);
      blad.rotation.y = (k * 2 * Math.PI) / Z_BLADE;
      propel.add(blad);
    }

    // Ledeskovlene i diffusorhuset (kun dem i den bageste halvdel): krumme ved indløbet, lige ved udløbet
    const skovlGeo = (θk: number) => {
      const NU = 14;
      const NV = 6;
      const pos: number[] = [];
      const idx: number[] = [];
      const t = 6; // halv tykkelse
      for (const side of [1, -1]) {
        for (let i = 0; i <= NU; i++) {
          const u = i / NU;
          const y = lerp(445, 700, u);
          const r0 = rNavKegle(y) - 2;
          const r1 = rCas(y) + 2;
          for (let j = 0; j <= NV; j++) {
            const r = lerp(r0, r1, j / NV);
            const θ = θk + 0.38 * (1 - u) ** 2 + (side * t) / r;
            pos.push(mm(r * Math.cos(θ)), mm(y), mm(r * Math.sin(θ)));
          }
        }
      }
      const n = (NU + 1) * (NV + 1);
      const id = (s: number, i: number, j: number) => s * n + i * (NV + 1) + j;
      for (let i = 0; i < NU; i++) {
        for (let j = 0; j < NV; j++) {
          idx.push(id(0, i, j), id(0, i + 1, j), id(0, i, j + 1), id(0, i + 1, j), id(0, i + 1, j + 1), id(0, i, j + 1));
          idx.push(id(1, i, j), id(1, i, j + 1), id(1, i + 1, j), id(1, i + 1, j), id(1, i, j + 1), id(1, i + 1, j + 1));
        }
      }
      for (const i of [0, NU]) for (let j = 0; j < NV; j++) idx.push(id(0, i, j), id(1, i, j), id(0, i, j + 1), id(1, i, j), id(1, i, j + 1), id(0, i, j + 1));
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    };
    for (let k = 0; k < LEDESKOVLE; k++) {
      const θk = Math.PI / 6 + (k * 2 * Math.PI) / LEDESKOVLE;
      if (Math.sin(θk) > 0) continue; // forsiden er skåret væk
      gruppe.add(new T.Mesh(skovlGeo(θk), m.alu)); // ledeskovlene i en lidt blåligere tone, så de skiller sig ud
    }

    // Kabelindføringer, kabler og bøjlen bag snitplanet
    const glands = [[-62, -55], [62, -55]];
    for (const [x, z] of glands) {
      const g6 = sekskant(T, mm(22), 0, mm(18), m.staal);
      g6.rotation.x = -Math.PI / 2;
      g6.position.set(mm(x), mm(H4), mm(z));
      gruppe.add(g6);
      const hætte = new T.Mesh(new T.CylinderGeometry(mm(16), mm(19), mm(40), 20), m.staal);
      hætte.position.set(mm(x), mm(H4 + 38), mm(z));
      gruppe.add(hætte);
    }
    const kabel = (punkter: [number, number, number][]) => {
      const kurve = new T.CatmullRomCurve3(punkter.map(([x, y, z]) => new T.Vector3(mm(x), mm(y), mm(z))));
      gruppe.add(new T.Mesh(new T.TubeGeometry(kurve, 48, mm(D5 / 2), 14, false), m.gummi));
    };
    kabel([[-62, H4 + 55, -55], [-64, 2000, -50], [-70, 2150, -35], [-L2, 2280, -25], [-L2, H1, -25]]);
    kabel([[62, H4 + 55, -55], [50, 2000, -52], [-10, 2120, -40], [-L2 + 36, 2250, -25], [-L2 + 36, H1 - 20, -25]]);
    for (const sx of [-1, 1]) {
      const ben = new T.Mesh(new T.BoxGeometry(mm(20), mm(H2 - 18 - H4), mm(30)), m.staal);
      ben.position.set(mm(sx * 110), mm((H4 + H2 - 18) / 2), mm(-25));
      gruppe.add(ben);
    }
    const top = new T.Mesh(new T.BoxGeometry(mm(240), mm(18), mm(30)), m.staal);
    top.position.set(0, mm(H2 - 9), mm(-25));
    gruppe.add(top);

    // Strømningen (laget tryk): nedefra ind gennem klokken, op gennem propellen og ledeskovlene og op uden om motoren
    const vej = (s: number, d: number) =>
      ([[150 + d, -250], [195 + d, 30], [205 + d, 180], [205 + d, 300], [235 + d, 450], [262 + d, 610], [275 + d, 800], [285 + d, L1], [300 + d, 1100], [305 + d, 1300]] as [number, number][]).map(
        ([r, y]) => [mm(s * r), mm(y), mm(-6)] as [number, number, number],
      );
    const strøm = strømbånd(T, [vej(-1, 0), vej(-1, 30), vej(1, 0), vej(1, 30)], {
      start: TRYKFARVER.lav, midt: TRYKFARVER.midt, slut: TRYKFARVER.høj, midtVed: 0.3, radius: mm(11), fart: 0.25, antal: 18, opacitet: 0.95,
    });
    gruppe.add(strøm.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z)).add(gruppe.position);
    return {
      gruppe,
      ankre: {
        ap_klokke: p(-310, 60),
        ap_slidring: p(-280, 259),
        ap_propel: p(-R_NAV - 1, 325),
        ap_ledehus: p(-358, 860),
        ap_oring: p(-349, H3 - 12),
        ap_ror: p(D_ROR / 2 - 4, 1100),
        ap_taetning: p(-42, 420),
        ap_leje: p(-80, 722),
        ap_motor: p(-146, 1100),
        ap_rotor: p(-85, 1100),
        ap_aksel: p(0, 1450, 43),
        ap_kammer: p(-150, 1700),
        ap_kabel: p(-62, H4 + 50, -55),
        ap_bojle: p(110, 2150, -10),
        ap_strom: p(-250, 520, -6),
        ap_sug: p(-288, 40, -6),
        ap_tryk: p(-300, 1200, -6),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [3.2, 1.3, 10.8], mål: [0, -0.1, 0] },
      opdater(t) {
        propel.rotation.y = 1.2 * t;
        for (const d of lejer) d(0.5 * t);
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

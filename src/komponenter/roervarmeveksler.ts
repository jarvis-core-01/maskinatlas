// Rørvarmeveksler (oliekøler med rørbundt, tre træk på vandsiden) Bowman FG 120, tegnet efter Bowman's katalog
// "Hydraulic Oil Coolers": måltegningen for FG-serien (s. 9), som er tegnet i målestok for FG 120, og
// reservedelslisten (s. 16). Rørenes antal og deling, ledepladerne, skillevæggene i dækslerne og O-ringenes placering
// er ikke vist og er antaget; det står i kilde.antaget.
// Aksen ligger langs x med midten i x = 0 og aksen i y = 0. Vandet kommer ind i dækslet ved −x, olien ved +x.
// Forsiden (z > 0) er skåret væk, så rørene, ledepladerne og skillevæggene i dækslerne kan ses.
import type * as THREE from 'three';
import { drej, materialer, oring, sekskant, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra kataloget (FG 120, tre træk, normal flow). Mål i mm.
const A = 600; // samlet længde
const B = 422; // mellem olietilslutningerne
const C = 318; // mellem fødderne på langs
const KAPPE_D = 128; // kappens diameter
const KAPPE_L = 492; // kappens længde (reservedelslisten: kappe FG12-1650-3AL; måltegningen)
const OLIE_H = 80; // aksen → olietilslutningernes overside
const FOD_H = 70; // aksen → føddernes underside
const FOD_Z = 76; // mellem fødderne på tværs
const VAND_Y = 32; // vandtilslutningerne under (ind) og over (ud) aksen
const DÆKSEL_B = 132; // dækslernes bredde (endebilledet)
const DÆKSEL_H = 132; // og højde (endebilledet viser omtrent det samme som kappens diameter; tegnet kvadratisk)
const DN = 32; // tilslutningerne er 1¼" BSP
// Målt på måltegningen (i målestok): dækslets tykkelse og tilslutningens studs, oliestudsens størrelse,
// fødderne, skruerne i endebilledet og aftapningsproppernes placering
const STUDS_L = 16; // vandstudsens længde uden for dækslet
const DÆKSEL_L = (A - KAPPE_L) / 2 - STUDS_L; // 38
const OLIESTUDS_X = 32; // oliestudsens halve længde langs aksen
const OLIESTUDS_Z = 32; // og på tværs
const FOD_R = 9;
const SKRUE_Y = 47;
const SKRUE_Z = 48;
const PROP_OLIE_X = 194;
const PROP_VAND_Y = -45;

// Antaget
const VÆG = 6; // kappens vægtykkelse
const RØR_R = 3.175; // rørenes yderradius (¼")
const RØR_RI = 2.6;
const DELING = 8.5; // trekantdeling (passer med rørene, der ses gennem vandtilslutningen)
const BUNDT_R = 50; // rørene ligger inden for denne radius
const PLADE_T = 10; // rørpladernes tykkelse
const KAMMER_R = 54; // kammeret i dækslet
const KAMMER_L = 22; // kammerets dybde
const SKILLE_Y = 15; // skillevæggene: under aksen i dækslet ved vandindløbet, over aksen i det andet
const SKILLE_T = 5;
const LEDE_X = [150, 90, 30, -30, -90, -150]; // ledepladerne; den første (ved olieindløbet) har vinduet forneden
const LEDE_KANT = 25.75; // ledepladernes kant (midt mellem to rørrækker)
const LEDE_T = 2;
const LØB_R = 13; // løbet fra vandstudsen ind i kammeret

export const roervarmeveksler: Komponent = {
  id: 'roervarmeveksler',
  titel: 'Rørvarmeveksler',
  beskrivelse: 'Rørvarmeveksler (oliekøler) skåret op: kølevandet løber tre gange gennem et bundt tynde rør, mens olien løber uden om rørene inde i kappen og styres frem og tilbage af ledeplader.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'Hydraulic Oil Coolers (catalogue)',
    udgiver: 'Bowman (EJ Bowman (Birmingham) Ltd)',
    udgave: 'Bowmans egen udgave uden udgavenummer; FG-tabellerne er de samme som i Issue S21',
    url: 'https://ej-bowman.com/wp-content/uploads/2018/12/Hydraulic-Oil-Coolers-English.pdf',
    model: 'FG 120, tre træk, normal flow, olietilslutninger og vandtilslutninger 1¼" BSP',
    maal: [
      'Den samlede længde og kappens længde og diameter',
      'Olietilslutningernes afstand, størrelse og højde over aksen',
      'Vandtilslutningernes størrelse og forskydning over og under aksen',
      'Føddernes afstand på langs og på tværs og højden fra aksen til fødderne',
      'Dækslernes bredde og tykkelse, skruernes placering og aftapningsproppernes størrelse',
    ],
    antaget: [
      'Rørenes antal, diameter og deling er anslået ud fra de rør, der ses gennem vandtilslutningen på tegningen',
      'Ledepladernes antal, placering og udskæring, rørpladernes tykkelse og vægtykkelserne er antaget',
      'Skillevæggene i dækslerne er lagt, så hver gruppe har omtrent en tredjedel af rørene',
      'O-ringen er tegnet i en fas mellem rørpladen, kappen og dækslet',
      'Aftapningsproppen for olie er flyttet fra siden til bunden af kappen, og proppen for vand er lagt midt i dækslet, så begge ses i snittet',
      'Dækslerne og kappens flanger er tegnet kvadratiske',
      'Materialerne (aluminium i kappen, støbejern i dækslerne) er udledt af endelserne i reservedelsnumrene',
    ],
    stykliste: 'Reservedelslisten i kataloget (endedæksler, skruer, rørbundt, kappe og O-ringe) og måltegningen (aftapningspropperne)',
  },
  dele: [
    { navn: 'Endedæksler', label: 'rv_daeksel' },
    { navn: 'Dækselskruer', label: 'rv_skruer' },
    { navn: 'Rørbundt', label: 'rv_roer' },
    { navn: 'Kappe', label: 'rv_kappe' },
    { navn: 'O-ringe', label: 'rv_oring' },
    { navn: 'Aftapningsprop, olie', label: 'rv_propper' },
    { navn: 'Aftapningsprop, vand', label: 'rv_propper' },
  ],
  labels: [
    { id: 'rv_kappe', lag: 'dele', gruppe: 'Kappe og tilslutninger', navn: 'Kappe', def: 'Det ydre rør af støbt aluminium. Olien løber inde i kappen uden om rørene, og kappen bærer olietilslutningerne og fødderne.' },
    { id: 'rv_olieport', lag: 'dele', gruppe: 'Kappe og tilslutninger', navn: 'Olietilslutninger', def: 'Den varme olie kommer ind foroven i den ene ende og går ud foroven i den anden. Tilslutningerne har rørgevind.' },
    { id: 'rv_vandport', lag: 'dele', gruppe: 'Kappe og tilslutninger', navn: 'Vandtilslutninger', def: 'Kølevandet kommer ind i den nederste tilslutning i det ene dæksel og går ud gennem den øverste i det andet dæksel.' },
    { id: 'rv_propper', lag: 'dele', gruppe: 'Kappe og tilslutninger', navn: 'Aftapningspropper', def: 'En prop i kappen tømmer oliesiden, og en prop i dækslet tømmer vandsiden, fx når der er risiko for frost.' },
    { id: 'rv_fod', lag: 'dele', gruppe: 'Kappe og tilslutninger', navn: 'Fødder', def: 'Fire fødder med gevindhuller under kappen. Køleren skrues fast her og må ikke hænge i rørene.' },
    { id: 'rv_daeksel', lag: 'dele', gruppe: 'Dæksler', navn: 'Endedæksler', def: 'Dækslerne af støbejern lukker enderne og fordeler kølevandet til rørene. De kan skrues af, så rørbundtet kan trækkes ud og renses.' },
    { id: 'rv_skillevaeg', lag: 'dele', gruppe: 'Dæksler', navn: 'Skillevæg', def: 'En væg i hvert dæksel deler rørene i grupper. Vandet vender i dækslerne og løber tre gange gennem veksleren, så det når at optage mere varme.' },
    { id: 'rv_oring', lag: 'dele', gruppe: 'Dæksler', navn: 'O-ringe', def: 'En O-ring i hver ende tætner mellem kappen, rørpladen og dækslet. Den holder olien og vandet adskilt og tætner udadtil. Brug nye O-ringe, når køleren samles igen.' },
    { id: 'rv_skruer', lag: 'dele', gruppe: 'Dæksler', navn: 'Dækselskruer', def: 'Fire skruer i hvert dæksel spænder dækslet mod kappen og trykker O-ringen sammen. De spændes med det moment, producenten angiver.' },
    { id: 'rv_roer', lag: 'dele', gruppe: 'Rørbundt', navn: 'Rør', def: 'Tynde rør af kobbernikkel, som kølevandet løber igennem. Kobbernikkel tåler også søvand. Varmen går fra olien uden på rørene gennem rørvæggen til vandet.' },
    { id: 'rv_roerplade', lag: 'dele', gruppe: 'Rørbundt', navn: 'Rørplader', def: 'Rørene sidder fast i en plade i hver ende. Rørbundtet ligger frit i kappen, så rørene kan udvide sig, når de bliver varme, uden at der opstår spændinger.' },
    { id: 'rv_baffel', lag: 'dele', gruppe: 'Rørbundt', navn: 'Ledeplader', def: 'Halvmåneformede plader på rørene tvinger olien til at løbe frem og tilbage på tværs af rørene. Det giver bedre varmeovergang, men også et større tryktab på oliesiden.' },
    { id: 'rv_modstroem', lag: 'tryk', navn: 'Modstrøm', def: 'Vandet går ind i den ende, hvor olien går ud. Så møder den koldeste olie det koldeste vand, og olien kan køles længere ned end med medstrøm.' },
    { id: 'rv_tretraek', lag: 'tryk', navn: 'Tre træk på vandsiden', def: 'Vandet løber først gennem den nederste tredjedel af rørene, vender i dækslet, løber tilbage gennem midten og vender igen, før det løber gennem den øverste tredjedel og ud.' },
    { id: 'rv_kappeside', lag: 'tryk', navn: 'Olie i kappen, vand i rørene', def: 'Olien er sej og har det laveste varmeovergangstal. På kappesiden kan ledepladerne give den fart og hvirvler. Vandet kan snavse til, og rørene er lette at rense indvendigt.' },
    { id: 'rv_olietryk', lag: 'tryk', navn: 'Højest tryk på oliesiden', def: 'Oliesiden tåler et højere tryk end vandsiden. Bliver et rør utæt, er det bedre, at olie presses ud i vandet, end at vand kommer ind i hydraulikolien.' },
    { id: 'rv_belaegning', lag: 'effekt', navn: 'Belægninger', def: 'Kalk, slam og begroning i rørene isolerer, så køleren køler dårligere. Stiger olietemperaturen, mens vandmængden er den samme, skal rørene renses.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const kobber = new T.MeshStandardMaterial({ color: 0xc98b6b, roughness: 0.45, metalness: 0.3, side: T.DoubleSide, clippingPlanes: snit });
    const mm = (x: number) => x / 300; // 1 enhed = 300 mm
    const gruppe = new T.Group();
    // Drejede dele (rørpladernes kant, kappens ender, O-ringene) langs x
    const akse = new T.Group();
    akse.rotation.y = Math.PI / 2; // lokal z → verdens x; lokal x = verdens −z
    gruppe.add(akse);
    const dr = (pkt: [number, number][], mat: THREE.Material) => drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat);

    // Former i tværsnittet (y, z): formens x er verdens −z, formens y er verdens y
    const rundFirkant = (hb: number, hh: number, r: number) => {
      const f = new T.Shape();
      f.moveTo(mm(-hb + r), mm(-hh));
      f.lineTo(mm(hb - r), mm(-hh));
      f.absarc(mm(hb - r), mm(-hh + r), mm(r), -Math.PI / 2, 0, false);
      f.lineTo(mm(hb), mm(hh - r));
      f.absarc(mm(hb - r), mm(hh - r), mm(r), 0, Math.PI / 2, false);
      f.lineTo(mm(-hb + r), mm(hh));
      f.absarc(mm(-hb + r), mm(hh - r), mm(r), Math.PI / 2, Math.PI, false);
      f.lineTo(mm(-hb), mm(-hh + r));
      f.absarc(mm(-hb + r), mm(-hh + r), mm(r), Math.PI, (3 * Math.PI) / 2, false);
      return f;
    };
    // Hul i en form; med n hjørner som en mangekant, så små huller ikke får lige så mange hjørner som de store buer
    const hul = (r: number, y = 0, z = 0, n = 0) => {
      if (!n) return new T.Path().absarc(mm(-z), mm(y), mm(r), 0, 2 * Math.PI, true);
      return new T.Path(Array.from({ length: n }, (_, i) => {
        const v = (-i * 2 * Math.PI) / n;
        return new T.Vector2(mm(-z + r * Math.cos(v)), mm(y + r * Math.sin(v)));
      }));
    };
    const langsX = (form: THREE.Shape | THREE.Shape[], x0: number, x1: number, mat: THREE.Material, seg = 32) => {
      const g = new T.ExtrudeGeometry(form, { depth: mm(x1 - x0), bevelEnabled: false, curveSegments: seg });
      const me = new T.Mesh(g, mat);
      me.rotation.y = Math.PI / 2;
      me.position.x = mm(x0);
      return me;
    };
    // Form i planet (x, z) løftet langs y: formens x er verdens x, formens y er verdens −z
    const opY = (form: THREE.Shape, y0: number, y1: number, mat: THREE.Material) => {
      const g = new T.ExtrudeGeometry(form, { depth: mm(y1 - y0), bevelEnabled: false, curveSegments: 32 });
      const me = new T.Mesh(g, mat);
      me.rotation.x = -Math.PI / 2;
      me.position.y = mm(y0);
      return me;
    };

    // Rørene: trekantdeling med vandrette rækker; rækkerne ved skillevæggene er udeladt (gyder til skillevæggene)
    const hR = (DELING * Math.sqrt(3)) / 2;
    const rør: { y: number; z: number }[] = [];
    for (let k = -7; k <= 7; k++) {
      const y = k * hR;
      if (Math.abs(Math.abs(y) - SKILLE_Y) < RØR_R + SKILLE_T / 2 + 0.5) continue;
      for (let j = -8; j <= 8; j++) {
        const z = (j + (Math.abs(k) % 2) * 0.5) * DELING;
        if (Math.hypot(y, z) <= BUNDT_R) rør.push({ y, z });
      }
    }

    // Kappe: rør med slidser til olietilslutningerne foroven og aftapningsproppen forneden
    const RY = KAPPE_D / 2;
    const RI = RY - VÆG;
    const xEnde = KAPPE_L / 2;
    const xPlade = xEnde - PLADE_T;
    const GEVIND_R = 20; // boringen til tilslutningernes rørgevind (olie og vand)
    const PROP_R = 6.6; // ¼" BSP
    const kappeStk = (top: number, bund: number) => {
      // Ring med en slids foroven (halv bredde top) og/eller forneden (bund); slidsen er lige bred inde og ude.
      // Vinklerne regnes fra formens +x mod uret; formens x er verdens −z.
      const kant = (r: number, halv: number) => Math.acos(halv / r);
      if (!top && !bund) {
        const f = new T.Shape().absarc(0, 0, mm(RY), 0, 2 * Math.PI, false);
        f.holes.push(hul(RI));
        return [f];
      }
      const stykke = (aY0: number, aY1: number, aI1: number, aI0: number) => {
        const f = new T.Shape();
        f.absarc(0, 0, mm(RY), aY0, aY1, false);
        f.absarc(0, 0, mm(RI), aI1, aI0, true);
        f.closePath();
        return f;
      };
      if (top && bund) {
        return [
          stykke(-kant(RY, bund), kant(RY, top), kant(RI, top), -kant(RI, bund)),
          stykke(Math.PI - kant(RY, top), Math.PI + kant(RY, bund), Math.PI + kant(RI, bund), Math.PI - kant(RI, top)),
        ];
      }
      if (top) return [stykke(Math.PI - kant(RY, top), 2 * Math.PI + kant(RY, top), 2 * Math.PI + kant(RI, top), Math.PI - kant(RI, top))];
      return [stykke(-kant(RY, bund), Math.PI + kant(RY, bund), Math.PI + kant(RI, bund), -kant(RI, bund))];
    };
    const xO = B / 2;
    const snitX = [-xPlade, -xO - GEVIND_R, -xO + GEVIND_R, PROP_OLIE_X - PROP_R, xO - GEVIND_R, PROP_OLIE_X + PROP_R, xO + GEVIND_R, xPlade];
    const kappe = new T.Group();
    for (let i = 0; i < snitX.length - 1; i++) {
      const x0 = snitX[i];
      const x1 = snitX[i + 1];
      const xm = (x0 + x1) / 2;
      const top = Math.abs(Math.abs(xm) - xO) < GEVIND_R ? GEVIND_R : 0;
      const bund = Math.abs(xm - PROP_OLIE_X) < PROP_R ? PROP_R : 0;
      kappe.add(langsX(kappeStk(top, bund), x0, x1, m.alu, 48));
    }
    // Enderne med udboringen til rørpladen
    for (const s of [1, -1]) {
      const ende = dr(s > 0 ? [[RI + 2, xPlade], [RY, xPlade], [RY, xEnde], [RI + 2, xEnde]] : [[RI + 2, -xEnde], [RY, -xEnde], [RY, -xPlade], [RI + 2, -xPlade]], m.alu);
      akse.add(ende);
      // Flangen med skruehullerne til dækslet
      const fl = rundFirkant(DÆKSEL_B / 2, DÆKSEL_H / 2, 24);
      fl.holes.push(hul(RY));
      kappe.add(langsX(fl, s > 0 ? xEnde - 30 : -xEnde, s > 0 ? xEnde : -xEnde + 30, m.alu));
    }
    // Oliestudse foroven med boring
    for (const s of [1, -1]) {
      const f = new T.Shape();
      const x0 = s * xO - OLIESTUDS_X;
      const x1 = s * xO + OLIESTUDS_X;
      const r = 10;
      f.moveTo(mm(x0 + r), mm(-OLIESTUDS_Z));
      f.lineTo(mm(x1 - r), mm(-OLIESTUDS_Z));
      f.absarc(mm(x1 - r), mm(-OLIESTUDS_Z + r), mm(r), -Math.PI / 2, 0, false);
      f.lineTo(mm(x1), mm(OLIESTUDS_Z - r));
      f.absarc(mm(x1 - r), mm(OLIESTUDS_Z - r), mm(r), 0, Math.PI / 2, false);
      f.lineTo(mm(x0 + r), mm(OLIESTUDS_Z));
      f.absarc(mm(x0 + r), mm(OLIESTUDS_Z - r), mm(r), Math.PI / 2, Math.PI, false);
      f.lineTo(mm(x0), mm(-OLIESTUDS_Z + r));
      f.absarc(mm(x0 + r), mm(-OLIESTUDS_Z + r), mm(r), Math.PI, (3 * Math.PI) / 2, false);
      f.holes.push(new T.Path().absarc(mm(s * xO), 0, mm(GEVIND_R), 0, 2 * Math.PI, true));
      kappe.add(opY(f, RY - 4, OLIE_H, m.alu));
    }
    // Fødder (de bageste; de forreste er skåret væk)
    for (const x of [-C / 2, C / 2]) {
      const fod = new T.Mesh(new T.CylinderGeometry(mm(FOD_R), mm(FOD_R), mm(FOD_H - 50), 24), m.alu);
      fod.position.set(mm(x), mm(-(FOD_H + 50) / 2), mm(-FOD_Z / 2));
      kappe.add(fod);
    }
    gruppe.add(kappe);

    // Rørbundt: rør, rørplader og ledeplader
    const bundt = new T.Group();
    const RØR_HUL = RØR_R + 0.12;
    for (const s of [1, -1]) {
      const f = new T.Shape().absarc(0, 0, mm(KAMMER_R), 0, 2 * Math.PI, false);
      for (const r of rør) f.holes.push(hul(RØR_HUL, r.y, r.z, 12));
      bundt.add(langsX(f, s > 0 ? xPlade : -xEnde, s > 0 ? xEnde : -xPlade, m.bronze, 64));
      // Kanten med fasen, som O-ringen ligger i
      const rk = RI + 1.9; // lige inden for udboringen i kappen
      akse.add(dr(s > 0 ? [[KAMMER_R, xPlade], [rk, xPlade], [rk, xEnde - 6], [KAMMER_R, xEnde]] : [[KAMMER_R, -xEnde], [rk, -xEnde + 6], [rk, -xPlade], [KAMMER_R, -xPlade]], m.bronze));
      // O-ringen i fasen mellem rørpladen, kappen og dækslet
      const rIn = 6 * (2 - Math.SQRT2) / 2; // indskrevne cirkels radius i fasen
      akse.add(oring(T, mm(RI + 2 - rIn), mm(rIn - 0.08), mm(s * (xEnde - rIn)), m.gummi));
    }
    for (const r of rør) {
      if (r.z > RØR_R) continue; // helt skåret væk
      const f = new T.Shape().absarc(0, 0, mm(RØR_R), 0, 2 * Math.PI, false);
      f.holes.push(hul(RØR_RI, 0, 0, 12));
      const me = langsX(f, -xEnde, xEnde, kobber, 12);
      me.position.y = mm(r.y);
      me.position.z = mm(r.z);
      bundt.add(me);
    }
    LEDE_X.forEach((x, i) => {
      const nedeVindue = i % 2 === 0; // pladen dækker foroven, vinduet er forneden
      const kant = nedeVindue ? -LEDE_KANT : LEDE_KANT;
      const R = RI - 1;
      const zk = Math.sqrt(R * R - kant * kant);
      const f = new T.Shape();
      const a = Math.atan2(kant, zk);
      if (nedeVindue) {
        f.moveTo(mm(-zk), mm(kant));
        f.lineTo(mm(zk), mm(kant));
        f.absarc(0, 0, mm(R), a, Math.PI - a, false);
      } else {
        f.moveTo(mm(zk), mm(kant));
        f.lineTo(mm(-zk), mm(kant));
        f.absarc(0, 0, mm(R), Math.PI - a, 2 * Math.PI + a, false);
      }
      f.closePath();
      for (const r of rør) if (nedeVindue ? r.y > kant : r.y < kant) f.holes.push(hul(RØR_HUL, r.y, r.z, 12));
      bundt.add(langsX(f, x - LEDE_T / 2, x + LEDE_T / 2, m.bronze, 48));
    });
    gruppe.add(bundt);

    // Endedæksler: kammer, skillevæg, endevæg med løb og studs; aftapningsprop i dækslet ved udløbet
    const dæksler = new T.Group();
    const skruer = new T.Group();
    const propper = new T.Group();
    const xD0 = xEnde;
    const xD1 = xEnde + KAMMER_L;
    const xD2 = xEnde + DÆKSEL_L;
    for (const s of [1, -1]) {
      const vy = s * VAND_Y; // ind forneden ved −x, ud foroven ved +x
      const sy = s * SKILLE_Y;
      const fra = (a: number, b: number) => (s > 0 ? [a, b] : [-b, -a]) as [number, number];
      const ring = rundFirkant(DÆKSEL_B / 2, DÆKSEL_H / 2, 24);
      ring.holes.push(hul(KAMMER_R));
      dæksler.add(langsX(ring, ...fra(xD0, xD1), m.hus));
      const væg = rundFirkant(DÆKSEL_B / 2, DÆKSEL_H / 2, 24);
      væg.holes.push(hul(LØB_R, vy));
      if (s > 0) væg.holes.push(hul(PROP_R + 0.1, PROP_VAND_Y));
      dæksler.add(langsX(væg, ...fra(xD1, xD2), m.hus));
      const zs = Math.sqrt(KAMMER_R * KAMMER_R - (Math.abs(sy) - SKILLE_T / 2) ** 2) + 0.5;
      const skille = new T.Mesh(new T.BoxGeometry(mm(KAMMER_L), mm(SKILLE_T), mm(2 * zs)), m.hus);
      skille.position.set(mm(s * (xD0 + xD1) / 2), mm(sy), 0);
      dæksler.add(skille);
      const studs = new T.Shape().absarc(mm(0), mm(vy), mm(29), 0, 2 * Math.PI, false);
      studs.holes.push(hul(GEVIND_R, vy));
      dæksler.add(langsX(studs, ...fra(xD2, A / 2), m.hus));
      // Skruerne (cylinderhoveder; de forreste er skåret væk)
      for (const y of [SKRUE_Y, -SKRUE_Y]) {
        const h = new T.Mesh(new T.CylinderGeometry(mm(6.5), mm(6.5), mm(8), 20), m.staal);
        h.rotation.z = Math.PI / 2;
        h.position.set(mm(s * (xD2 + 4)), mm(y), mm(-SKRUE_Z));
        skruer.add(h);
      }
    }
    // Aftapningsprop for vand i dækslet ved udløbet og for olie i bunden af kappen
    const propV = new T.Group();
    const skaftV = new T.Mesh(new T.CylinderGeometry(mm(PROP_R), mm(PROP_R), mm(DÆKSEL_L - KAMMER_L), 24), m.staalSnit);
    skaftV.rotation.z = Math.PI / 2;
    skaftV.position.set(mm((xD1 + xD2) / 2), mm(PROP_VAND_Y), 0);
    const hovedV = sekskant(T, mm(8.5), 0, mm(6), m.staalSnit);
    hovedV.rotation.y = Math.PI / 2;
    hovedV.position.set(mm(xD2), mm(PROP_VAND_Y), 0);
    propV.add(skaftV, hovedV);
    const propO = new T.Group();
    const skaftO = new T.Mesh(new T.CylinderGeometry(mm(PROP_R), mm(PROP_R), mm(VÆG), 24), m.staalSnit);
    skaftO.position.set(mm(PROP_OLIE_X), mm(-RY + VÆG / 2), 0);
    const hovedO = sekskant(T, mm(8.5), 0, mm(6), m.staalSnit);
    hovedO.rotation.x = Math.PI / 2;
    hovedO.position.set(mm(PROP_OLIE_X), mm(-RY), 0);
    propO.add(skaftO, hovedO);
    propper.add(propV, propO);
    gruppe.add(dæksler, skruer, propper);

    // Strømmene: vandet i tre træk gennem rørrækkerne i snittet, olien frem og tilbage om ledepladerne
    const z0 = 0.8;
    const yR = 4 * hR; // rørrækken i snittet i første og tredje træk
    const P = (pkt: number[][]) => pkt.map(([x, y]) => [mm(x), mm(y), mm(z0)] as [number, number, number]);
    const vand = P([
      [-A / 2 - 40, -VAND_Y], [-A / 2, -VAND_Y], [-xD1 + 4, -VAND_Y], [-xEnde - 10, -yR - 1], [-xEnde + 20, -yR], [xEnde - 20, -yR], [xEnde + 12, -yR + 4],
      [xEnde + 14, -4], [xEnde - 20, 0], [-xEnde + 20, 0], [-xEnde - 14, 4], [-xEnde - 12, yR - 4], [-xEnde + 20, yR], [xEnde - 20, yR],
      [xEnde + 10, yR + 1], [xD1 - 4, VAND_Y], [A / 2, VAND_Y], [A / 2 + 40, VAND_Y],
    ]);
    const olie = P([
      [xO, OLIE_H + 45], [xO, RY], [xO - 10, 30], [175, -35], [150, -40], [125, -30], [105, 25], [90, 40], [75, 25], [55, -25], [30, -40], [5, -25],
      [-15, 25], [-30, 40], [-45, 25], [-65, -25], [-90, -40], [-115, -25], [-135, 25], [-150, 40], [-178, 35], [-xO + 10, 30], [-xO, RY], [-xO, OLIE_H + 45],
    ]);
    const sV = strømbånd(T, [vand], { start: TRYKFARVER.lav, slut: TRYKFARVER.midt, radius: mm(1.8), fart: 0.18, antal: 40, opacitet: 0.9 });
    const sO = strømbånd(T, [olie], { start: 0xd2453b, slut: TRYKFARVER.høj, radius: mm(3), fart: 0.18, antal: 40, opacitet: 0.9 });
    gruppe.add(sV.gruppe, sO.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        rv_kappe: p(-90, RY),
        rv_olieport: p(-xO, OLIE_H, -26),
        rv_vandport: p(-A / 2 + 6, -VAND_Y - 25),
        rv_propper: p(PROP_OLIE_X, -RY - 6),
        rv_fod: p(C / 2, -FOD_H, -FOD_Z / 2),
        rv_daeksel: p(-xD1 - 8, 50),
        rv_skillevaeg: p(-xEnde - 11, -SKILLE_Y),
        rv_oring: p(-xEnde + 1.8, RI + 0.2),
        rv_skruer: p(-xD2 - 8, -SKRUE_Y, -SKRUE_Z),
        rv_roer: p(-60, RØR_R),
        rv_roerplade: p(-xEnde + PLADE_T / 2, -38.5),
        rv_baffel: p(-30, -38),
        rv_modstroem: p(60, -40),
        rv_tretraek: p(-xEnde - 13, 8),
        rv_kappeside: p(120, 5),
        rv_olietryk: p(xO, OLIE_H + 25),
        rv_belaegning: p(-120, -yR),
      },
      lagObjekter: { tryk: [sV.gruppe, sO.gruppe] },
      kamera: { position: [-1.2, 0.72, 2.45], mål: [-0.16, -0.05, 0] },
      opdater(t) {
        sV.opdater(t);
        sO.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        olie_ind: { punkt: p(xO, OLIE_H), retning: new T.Vector3(0, 1, 0), dn: DN },
        olie_ud: { punkt: p(-xO, OLIE_H), retning: new T.Vector3(0, 1, 0), dn: DN },
        vand_ind: { punkt: p(-A / 2, -VAND_Y), retning: new T.Vector3(-1, 0, 0), dn: DN },
        vand_ud: { punkt: p(A / 2, VAND_Y), retning: new T.Vector3(1, 0, 0), dn: DN },
      },
    };
  },
};

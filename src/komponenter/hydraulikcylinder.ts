// Hydraulikcylinder (differentialcylinder med trækstænger) Bosch Rexroth CDT3 MS2/63/36/300, tegnet efter Rexroth's
// datablad RE 17051 (udgave 2022-10): de ydre mål for fodmontage "MS2" (s. 14–15) og delene fra oversigten over
// T3-serien i Rexroth's betjeningsvejledning RE 07100-B (udgave 2024-01, fig. 4). Stemplet, styrebøsningen og
// pakningerne er ikke vist i dokumenterne og er tegnet, som de typisk er bygget; det står i kilde.antaget.
// Aksen ligger langs x. x = 0 er stangens skulder, når cylinderen er kørt helt ind; topstykket vender mod −x og
// bundstykket mod +x. Stemplet er vist halvvejs ude. Forsiden (z > 0) er skåret væk.
import type * as THREE from 'three';
import { drej, materialer, sekskant, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (RE 17051, MS2, ØAL 63, ØMM 36, DIN/ISO op til 160 bar). Mål i mm.
const AL = 63; // stemplets diameter
const MM = 36; // stangens diameter
const E = 90; // top- og bundstykkets side
const WH = 32; // stangens skulder → topstykkets forside
const GA = 57.5; // topstykkets længde
const Y = 71; // stangens skulder → port A
const PJ = 80; // port A → port B (+ slaglængden)
const J = 35.5; // bundstykkets længde
const ZJ = 168; // stangens skulder → bundstykkets bagside (+ slaglængden)
const B = 50; // styrebøsningens tap (ØB)
const A = 28; // gevindets længde på stangen (KK M20 × 1,5)
const LH = 44; // aksen → føddernes underside
const ST = 26; // føddernes tykkelse
const US = 161; // føddernes bredde
const TS = 124; // hulafstand på tværs
const XS = 65; // stangens skulder → første fodhul
const SS = 85; // mellem fodhullerne (+ slaglængden)
const SB = 18; // fodhullernes diameter
const AO = 33; // fodhul → forreste kant af foden
const AU = 24.5; // fodhul → bageste kant af foden
const AR = 17.5; // bageste fodhul → bundstykkets bagside
const DN = 15; // portene G 1/2

// Antaget
const SLAG = 300; // slaglængde
const UDE = 150; // stemplet er vist halvvejs ude
const RØR_Y = 76 / 2; // cylinderrørets yderradius
const STEMPEL_L = 40;
const TRÆK_C = 32; // trækstængernes afstand fra aksen (i y og z)
const TRÆK_R = 6;

export const hydraulikcylinder: Komponent = {
  id: 'hydraulikcylinder',
  titel: 'Hydraulikcylinder',
  beskrivelse: 'Dobbeltvirkende hydraulikcylinder med trækstænger, skåret op: stempel, stang, styrebøsning, top- og bundstykke og portene – og hvordan trykket på stemplet bliver til kraft.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'Hydraulic cylinder, tie rod design, Series CDT3…Z (data sheet)',
    udgiver: 'Bosch Rexroth',
    udgave: 'RE 17051, 2022-10',
    url: 'https://www.boschrexroth.com/media/bfba4841-51ea-4275-8ba9-39f162032c8b',
    model: 'CDT3 MS2/63/36, fodmontage, med en slaglængde, der er valgt som eksempel',
    maal: [
      'Stemplets og stangens diameter og gevindet på stangen',
      'Top- og bundstykkets størrelse og længde og styrebøsningens tap',
      'Portenes placering og størrelse',
      'Føddernes højde, tykkelse, bredde, huller og placering',
    ],
    antaget: [
      'Slaglængden er valgt som eksempel, og stemplet er vist halvvejs ude',
      'Stemplet, styrebøsningen, pakningerne og styrebåndene er ikke vist i dokumenterne og er tegnet, som de typisk er bygget',
      'Cylinderrørets yderdiameter, trækstængernes tykkelse og placering og kanalerne fra portene ind i cylinderen er antaget',
    ],
    stykliste: 'Oversigten over T3-serien i Rexroth’s betjeningsvejledning RE 07100-B (fig. 4)',
    bilag: [
      {
        titel: 'Hydraulic cylinders, mill type / tie rod design (operating instructions)',
        udgiver: 'Bosch Rexroth',
        udgave: 'RE 07100-B, 2024-01',
        url: 'https://www.boschrexroth.com/media/b4b58399-c4c9-421e-b664-99698ebec35c',
        brugtTil: 'Delene i en trækstangscylinder (fig. 4)',
      },
    ],
  },
  dele: [
    { navn: 'Stempelstang', label: 'cyl_stang' },
    { navn: 'Topstykke', label: 'cyl_top' },
    { navn: 'Tilslutninger', label: 'cyl_porte' },
    { navn: 'Udluftning', label: 'cyl_udluft' },
    { navn: 'Trækstænger', label: 'cyl_traek' },
    { navn: 'Cylinderrør', label: 'cyl_roer' },
    { navn: 'Bundstykke', label: 'cyl_bund' },
    { navn: 'Fastgørelse (fødder)', label: 'cyl_fod' },
  ],
  labels: [
    { id: 'cyl_top', lag: 'dele', gruppe: 'Hus og montage', navn: 'Topstykke', def: 'Lukker cylinderen i den ende, hvor stangen kommer ud. Her sidder styrebøsningen med pakningen, der holder olien inde, og en afstryger, der holder snavs ude.' },
    { id: 'cyl_roer', lag: 'dele', gruppe: 'Hus og montage', navn: 'Cylinderrør', def: 'Røret, stemplet glider i. Indersiden er slebet glat, så stemplets pakning tætner og ikke bliver slidt.' },
    { id: 'cyl_bund', lag: 'dele', gruppe: 'Hus og montage', navn: 'Bundstykke', def: 'Lukker cylinderen i den anden ende. Her sidder porten til stempelsiden.' },
    { id: 'cyl_traek', lag: 'dele', gruppe: 'Hus og montage', navn: 'Trækstænger', def: 'Fire stænger med møtrikker spænder top- og bundstykket mod røret. Kraften fra trykket i cylinderen går gennem dem.' },
    { id: 'cyl_porte', lag: 'dele', gruppe: 'Hus og montage', navn: 'Porte A og B', def: 'Olien kommer ind og ud gennem portene. Får port B (bunden) tryk, kører stangen ud, og olien fra ringsiden løber ud gennem port A. Omvendt kører den ind.' },
    { id: 'cyl_udluft', lag: 'dele', gruppe: 'Hus og montage', navn: 'Udluftning', def: 'En skrue ved hver port, så luften kan lukkes ud, når cylinderen fyldes. Luft i cylinderen gør bevægelsen ujævn.' },
    { id: 'cyl_fod', lag: 'dele', gruppe: 'Hus og montage', navn: 'Fødder', def: 'Cylinderen boltes fast med fødderne under top- og bundstykket. Belastningen skal virke langs stangen, så stangen ikke bliver bøjet og slider på bøsningen.' },
    { id: 'cyl_stang', lag: 'dele', gruppe: 'Stempel og stang', navn: 'Stempelstang', def: 'Stangen af hårdforkromet stål overfører kraften til maskinen. Den skal være glat og uden ridser, ellers bliver pakningen i topstykket ødelagt, og cylinderen lækker.' },
    { id: 'cyl_stempel', lag: 'dele', gruppe: 'Stempel og stang', navn: 'Stempel', def: 'Stemplet deler cylinderen i to kamre. En pakning tætner mod røret, og styrebånd holder stemplet midt i røret. Er pakningen slidt, løber olien forbi, og cylinderen siver, når den står under last.' },
    { id: 'cyl_boesning', lag: 'dele', gruppe: 'Stempel og stang', navn: 'Styrebøsning', def: 'Bøsningen i topstykket fører stangen. Den har en stangpakning, der holder olien inde, og en afstryger yderst, der skraber snavs af stangen, når den kører ind.' },
    { id: 'cylinder', lag: 'tryk', begreb: 'cylinder' },
    { id: 'hyd-tryk', lag: 'tryk', begreb: 'hyd-tryk' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 400; // 1 enhed = 400 mm
    const gruppe = new T.Group();
    const a = new T.Group();
    a.rotation.y = Math.PI / 2; // lokal z → verdens x; lokal x = verdens −z
    gruppe.add(a);
    const FOR: Kile = [Math.PI / 2, (3 * Math.PI) / 2];
    const dr = (pkt: [number, number][], mat: THREE.Material) => drej(T, pkt.map(([r, z]) => [mm(r), mm(z)] as [number, number]), mat, { kile: FOR });
    const R = AL / 2;
    const xTop0 = WH;
    const xTop1 = WH + GA;
    const xBund1 = ZJ + SLAG;
    const xBund0 = xBund1 - J;
    const xA = Y;
    const xB = Y + PJ + SLAG;

    // Top- og bundstykke: kvadratiske blokke (skiver med hul) med plads til styrebøsningen og kammeret
    const blok = (x0: number, x1: number, hulR: number, y0 = -E / 2) => {
      const form = new T.Shape();
      form.moveTo(mm(-E / 2), mm(y0));
      form.lineTo(mm(E / 2), mm(y0));
      form.lineTo(mm(E / 2), mm(E / 2));
      form.lineTo(mm(-E / 2), mm(E / 2));
      if (hulR > 0) form.holes.push(new T.Path().absarc(0, 0, mm(hulR), 0, 2 * Math.PI, true));
      const g = new T.ExtrudeGeometry(form, { depth: mm(x1 - x0), bevelEnabled: false, curveSegments: 40 });
      const b = new T.Mesh(g, m.hus);
      b.rotation.y = Math.PI / 2;
      b.position.x = mm(x0);
      return b;
    };
    const top = new T.Group();
    top.add(blok(xTop0, 60, B / 2, -LH), blok(60, xTop1, R, -LH));
    const bund = blok(xBund0, xBund1, 0, -LH);
    // Cylinderrør
    const rør = dr([[R, xTop1], [RØR_Y, xTop1], [RØR_Y, xBund0], [R, xBund0]], m.hus);
    // Trækstænger med møtrikker bag bundstykket (de forreste er skåret væk)
    const træk = new T.Group();
    for (const [yy, zz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const st = new T.Mesh(new T.CylinderGeometry(mm(TRÆK_R), mm(TRÆK_R), mm(xBund1 + 12 - (xTop0 + 8)), 16), m.staalSnit);
      st.rotation.z = Math.PI / 2;
      st.position.set(mm((xBund1 + 12 + xTop0 + 8) / 2), mm(yy * TRÆK_C), mm(zz * TRÆK_C));
      const møtrik = sekskant(T, mm(11), 0, mm(10), m.staalSnit, mm(4));
      møtrik.rotation.y = Math.PI / 2;
      møtrik.position.set(mm(xBund1), mm(yy * TRÆK_C), mm(zz * TRÆK_C));
      træk.add(st, møtrik);
    }
    // Fødder under top- og bundstykket med fodhuller
    const mørk = new T.MeshStandardMaterial({ color: 0x1b1f26, roughness: 0.9, clippingPlanes: snit });
    const fødder = new T.Group();
    for (const [hul, x0, x1] of [[XS, XS - AO, XS + AU], [XS + SS + SLAG, XS + SS + SLAG - AU, xBund1]] as const) {
      const fod = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(ST), mm(US)), m.hus);
      fod.position.set(mm((x0 + x1) / 2), mm(-LH + ST / 2), 0);
      fødder.add(fod);
      for (const s of [1, -1]) {
        const h = new T.Mesh(new T.CylinderGeometry(mm(SB / 2), mm(SB / 2), mm(ST + 1), 20), mørk);
        h.position.set(mm(hul), mm(-LH + ST / 2), mm((s * TS) / 2));
        fødder.add(h);
      }
    }
    // Porte (mørke boringer fra toppen ind i kamrene), plane flader og udluftningsskruer
    const porte = new T.Group();
    const boring = (x: number, y0: number, y1: number, r = 7) => {
      const c = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), mm(y1 - y0), 20), mørk);
      c.position.set(mm(x), mm((y0 + y1) / 2), 0);
      return c;
    };
    porte.add(boring(xA, R - 2, E / 2 + 0.5), boring(xB, 0, E / 2 + 0.5));
    const bagkanal = new T.Mesh(new T.CylinderGeometry(mm(7), mm(7), mm(xB - xBund0 + 7), 20), mørk);
    bagkanal.rotation.z = Math.PI / 2;
    bagkanal.position.set(mm((xBund0 + xB) / 2), 0, 0);
    porte.add(bagkanal);
    const udluft = new T.Group();
    for (const x of [xA - 22, xB - 12]) {
      const sk = sekskant(T, mm(7), 0, mm(6), m.staal);
      sk.rotation.x = -Math.PI / 2;
      sk.position.set(mm(x), mm(E / 2), mm(-22));
      udluft.add(sk);
    }
    gruppe.add(top, bund, træk, fødder, porte, udluft);

    // Styrebøsning med stangpakning og afstryger (i topstykket og tappen foran)
    const bøsning = new T.Group();
    bøsning.add(dr([[MM / 2 + 0.3, 20], [B / 2, 20], [B / 2, 60], [MM / 2 + 0.3, 60]], m.bronze));
    bøsning.add(dr([[MM / 2, 46], [MM / 2 + 5, 46], [MM / 2 + 5, 54], [MM / 2, 54]], m.gummi));
    bøsning.add(dr([[MM / 2, 21], [MM / 2 + 3.5, 21], [MM / 2 + 3.5, 26], [MM / 2, 26]], m.gummi));
    // Stempel med pakning og to styrebånd, og stangen gennem stemplet med en møtrik bagpå
    const xS0 = xBund0 - STEMPEL_L - UDE;
    const xS1 = xBund0 - UDE;
    const stempel = new T.Group();
    stempel.add(dr([[MM / 2 - 6, xS0], [R - 0.3, xS0], [R - 0.3, xS1], [MM / 2 - 6, xS1]], m.staalSnit));
    stempel.add(dr([[R - 4, xS0 + 15], [R, xS0 + 15], [R, xS0 + 25], [R - 4, xS0 + 25]], m.gummi));
    for (const x of [xS0 + 4, xS1 - 10]) stempel.add(dr([[R - 2, x], [R, x], [R, x + 6], [R - 2, x + 6]], m.bronze));
    const stang = dr([
      [0.01, -UDE - A], [10, -UDE - A], [10, -UDE], [MM / 2, -UDE], [MM / 2, xS0], [MM / 2 - 6, xS0], [MM / 2 - 6, xS1 + 10], [0.01, xS1 + 10],
    ], m.staal);
    const møtrik = sekskant(T, mm(16), mm(xS1), mm(xS1 + 10), m.staal, mm(MM / 2 - 6));
    a.add(rør, bøsning, stempel, stang, møtrik);

    // Olien: ind i port B, gennem bundstykket og ind bag stemplet (højt tryk); ud fra ringsiden gennem port A (lavt tryk)
    const ind: [number, number, number][][] = [-1, 1].map((s) =>
      [[xB, E / 2 + 50, 0], [xB, 10, 0], [xBund0 + 4, s * 4, 0], [xBund0 - 30, s * 18, 0], [xS1 + 20, s * 20, 0]].map(([x, yy, z]) => [mm(x), mm(yy), mm(z)] as [number, number, number]));
    const ud: [number, number, number][][] = [-1, 1].map((s) =>
      [[xS0 - 15, s * 25, 0], [xTop1 + 10, s * 25, 0], [xA + 6, s > 0 ? R - 3 : -R + 3, 0], [xA, R + 6, 0], [xA, E / 2 + 50, 0]].map(([x, yy, z]) => [mm(x), mm(yy), mm(z)] as [number, number, number]));
    const sIn = strømbånd(T, ind, { start: TRYKFARVER.høj, radius: mm(5), fart: 0.25, antal: 20, opacitet: 0.9 });
    const sUd = strømbånd(T, ud, { start: TRYKFARVER.lav, radius: mm(5), fart: 0.25, antal: 20, opacitet: 0.9 });
    gruppe.add(sIn.gruppe, sUd.gruppe);

    const p = (x: number, yy: number, z = 0) => new T.Vector3(mm(x), mm(yy), mm(z));
    return {
      gruppe,
      ankre: {
        cyl_top: p(xTop0 + 12, E / 2),
        cyl_roer: p(180, RØR_Y),
        cyl_bund: p(xBund1 - 8, E / 2 - 10),
        cyl_traek: p(330, TRÆK_C + TRÆK_R, -TRÆK_C),
        cyl_porte: p(xB, E / 2),
        cyl_udluft: p(xA - 22, E / 2 + 6, -22),
        cyl_fod: p(XS, -LH + ST),
        cyl_stang: p(-60, MM / 2),
        cyl_stempel: p((xS0 + xS1) / 2, R),
        cyl_boesning: p(28, B / 2),
        cylinder: p(xS1 + 25, -10),
        'hyd-tryk': p(xBund0 - 15, 14),
      },
      lagObjekter: { tryk: [sIn.gruppe, sUd.gruppe] },
      kamera: { position: [0.5, 0.3, 2.35], mål: [0.45, -0.02, 0] },
      opdater(t) {
        sIn.opdater(t);
        sUd.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        A: { punkt: p(xA, E / 2), retning: new T.Vector3(0, 1, 0), dn: DN },
        B: { punkt: p(xB, E / 2), retning: new T.Vector3(0, 1, 0), dn: DN },
      },
    };
  },
};

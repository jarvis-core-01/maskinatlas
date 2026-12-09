// Pitotrør (prandtlrør) Dwyer serie 160, model 160-12, tegnet efter Dwyers katalogside for serie 160 og bulletin H-11
// "Series 160 Stainless Steel Pitot Tubes, Specifications - Installation and Operating Instructions" (rev. 8): tegningen
// (rørets diameter, spidsbenets længde, de otte statiske huller, deres diameter og afstand fra spidsen, totaltrykhullet,
// tilslutningernes diameter og længde, blokken og indstikslængdens udgangspunkt), modeltabellen (indstikslængde) og bulletinens tekst (kanalens mindste
// diameter, lige stykker før og efter, traversering, omregning til hastighed med rettelse for densitet, koefficient på
// en). Inderrøret, godstykkelserne, bøjningen, boringen i blokken og spidsens form er antaget; kanalen og differenstrykmåleren er tegnet for at vise målingen.
// x er kanalens akse med strømmen mod +x, y er op med y = 0 i kanalens akse, og forsiden (z > 0) er skåret væk.
import type * as THREE from 'three';
import { drej, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

const TOMME = 25.4;
// Fra tegningen og modeltabellen (160-12). Mål i mm.
const D_RØR = (5 / 16) * TOMME; // rørets diameter
const L_BEN = 5 * TOMME; // spidsbenet fra skaftets akse til spidsen
const X_STATISK = (2 + 41 / 64) * TOMME; // de statiske huller fra spidsen
const D_STATISK = 0.04 * TOMME;
const N_STATISK = 8;
const D_TOTAL = (1 / 8) * TOMME; // totaltrykhullet i spidsen
const D_TILSLUTNING = (1 / 4) * TOMME;
const L_STATISK = (2 + 5 / 8) * TOMME; // den statiske tilslutning, parallel med spidsen, regnet fra skaftets akse
const L_STUDS = 0.5 * TOMME; // totaltrykstudsen i enden
const A_BLOK = (13 / 16) * TOMME; // fra studsens ende til blokkens forside, hvor indstikslængden regnes fra
const B_BLOK = 0.5 * TOMME; // blokkens tværsnit
const L_INDSTIK = (12 + 5 / 8) * TOMME; // fra blokken til spidsbenets yderside
// Fra bulletinen: kanalens diameter mindst tredive gange rørets
const R_KANAL = 150;
// Antaget
const R_BØJ = 20;
const R_YD = D_RØR / 2;
const T_VÆG = 0.5; // yderrørets godstykkelse
const R_TOT = D_TOTAL / 2; // inderrørets boring er lig hullet i spidsen
const T_IND = 0.4; // inderrørets godstykkelse
const R_HUL = 1.2; // boringen fra ringrummet ud til den statiske tilslutning
const X_SPIDS = -L_BEN;
// Afledt: blokken, skaftets ende og studsen
const Y_BLOK = L_INDSTIK - R_YD;
const Y_STUDS = Y_BLOK + A_BLOK;
const Y_ENDE = Y_STUDS - L_STUDS;
const Y_S = (Y_BLOK + Y_ENDE) / 2; // den statiske tilslutnings akse

export const pitotroer: Komponent = {
  id: 'pitotroer',
  titel: 'Pitotrør',
  beskrivelse: 'Pitotrør stukket ind i en luftkanal med spidsen mod strømmen, skåret op på langs. Hullet i spidsen måler totaltrykket, hvor luften bremses helt op, og en ring af små huller på siden måler det statiske tryk. De to tryk føres op gennem hvert sit rør i det dobbelte rør til en differenstrykmåler, der viser det dynamiske tryk. Af det findes lufthastigheden.',
  fag: 'Centrifugalpumper',
  kilde: {
    titel: 'Series 160 Stainless Steel Pitot Tube (katalogside) og Specifications - Installation and Operating Instructions (Bulletin H-11)',
    udgiver: 'Dwyer Instruments (kopi hos Tecnológico de Costa Rica)',
    udgave: 'Katalogside 204 og Bulletin H-11, Rev. 8',
    url: 'https://www.tec.ac.cr/sites/default/files/media/doc/pitot_dwyer_160.pdf',
    model: '160-12',
    maal: [
      'Rørets diameter, spidsbenets længde, de statiske hullers antal, diameter og afstand fra spidsen, totaltrykhullets diameter, tilslutningernes diameter og længde og blokken ved enden (katalogsidens tegning)',
      'Indstikslængden for modellen, regnet fra blokken til spidsbenets yderside (modeltabellen og tegningen)',
      'Kanalens mindste diameter i forhold til rørets, de lige stykker før og efter røret, traversering og omregning til hastighed med rettelse for densitet (bulletinen)',
      'Rustfrit stål, dybdemærker for hver tomme, koefficient på en og den statiske tilslutning parallelt med spidsen, så røret kan rettes ind efter strømmen (katalogsiden)',
    ],
    antaget: [
      'Inderrørets mål, rørenes godstykkelse, bøjningens radius, boringen i blokken og spidsens form er antaget efter tegningen',
      'Tegningen er ikke helt entydig: den statiske tilslutnings længde er regnet fra skaftets akse og blokkens forside fra studsens ende',
      'Kanalen og differenstrykmåleren er tegnet for at vise målingen; kanalens størrelse følger bulletinens krav, resten er antaget',
      'Strømmen er vist forenklet',
    ],
    stykliste: 'Katalogsidens tegning og bulletinen',
    bilag: [
      {
        titel: 'Series 160 Stainless Steel Pitot Tubes, Specifications - Installation and Operating Instructions',
        udgiver: 'Dwyer Instruments',
        udgave: 'Bulletin H-11, Rev. 8',
        url: 'https://assets.dwyeromega.com/manuals-do/160_Instruction_Manual.pdf',
        brugtTil: 'Bulletinens tekst fra producentens egen kopi',
      },
    ],
  },
  dele: [
    { navn: 'Spids med totaltrykhul', label: 'pt_spids' },
    { navn: 'Statiske trykhuller', label: 'pt_huller' },
    { navn: 'Inderrør til totaltryk', label: 'pt_inderroer' },
    { navn: 'Yderrør til statisk tryk', label: 'pt_yderroer' },
    { navn: 'Tilslutninger', label: 'pt_tilslutning' },
    { navn: 'Dybdemærker', label: 'pt_maerker' },
    { navn: 'Luftkanal', label: 'pt_kanal' },
    { navn: 'Differenstrykmåler', label: 'pt_maaler' },
  ],
  labels: [
    { id: 'pt_spids', lag: 'dele', gruppe: 'Pitotrør', navn: 'Spids', def: 'Spidsen peger mod strømmen. Luften bremses helt op ved hullet i spidsen, så her måles totaltrykket.' },
    { id: 'pt_huller', lag: 'dele', gruppe: 'Pitotrør', navn: 'Statiske huller', def: 'Otte små huller rundt om røret et stykke bag spidsen. Luften strømmer forbi dem, så de måler det statiske tryk.' },
    { id: 'pt_inderroer', lag: 'dele', gruppe: 'Pitotrør', navn: 'Inderrør', def: 'Det inderste rør fører totaltrykket fra spidsen op til tilslutningen i skaftets ende.' },
    { id: 'pt_yderroer', lag: 'dele', gruppe: 'Pitotrør', navn: 'Yderrør', def: 'Rummet mellem inder- og yderrøret fører det statiske tryk op til blokken ved enden. Røret er af rustfrit stål.' },
    { id: 'pt_tilslutning', lag: 'dele', gruppe: 'Pitotrør', navn: 'Tilslutninger', def: 'Totaltrykket tages ud i skaftets ende. Den statiske tilslutning sidder i en blok og peger samme vej som spidsen, så man udefra kan se, at spidsen vender mod strømmen.' },
    { id: 'pt_maerker', lag: 'dele', gruppe: 'Pitotrør', navn: 'Dybdemærker', def: 'Mærkerne på skaftet viser, hvor langt røret er stukket ind, når kanalen måles igennem punkt for punkt.' },
    { id: 'pt_kanal', lag: 'dele', gruppe: 'Pitotrør', navn: 'Kanal', def: 'Røret stikkes ind gennem kanalens side med spidsen mod strømmen. Til præcise målinger skal kanalen være mindst tredive gange rørets diameter, lige mindst otte en halv kanaldiameter før og halvanden efter, og have en strømningsretter før røret.' },
    { id: 'pt_maaler', lag: 'dele', gruppe: 'Pitotrør', navn: 'Differenstrykmåler', def: 'Måleren viser forskellen mellem totaltryk og statisk tryk, altså det dynamiske tryk. Her er det vist som en U-rørsmanometer.' },
    { id: 'pt_totaltryk', lag: 'tryk', navn: 'Totaltryk', symbol: 'p_t', enhed: 'Pa', def: 'Summen af det statiske og det dynamiske tryk. Det måles, hvor luften bremses helt op.' },
    { id: 'pt_statisk', lag: 'tryk', navn: 'Statisk tryk', symbol: 'p_s', enhed: 'Pa', def: 'Trykket i luften, som virker lige meget i alle retninger, også på kanalens vægge.' },
    { id: 'pt_dynamisk', lag: 'tryk', navn: 'Dynamisk tryk', symbol: 'p_d', enhed: 'Pa', def: 'Forskellen mellem totaltryk og statisk tryk. Det vokser med kvadratet på hastigheden.' },
    { id: 'pt_hastighed', lag: 'effekt', navn: 'Lufthastighed', symbol: 'v', enhed: 'm/s', def: 'Hastigheden findes af det dynamiske tryk og luftens densitet. Røret har koefficienten en, så der skal ikke rettes for det.' },
    { id: 'pt_densitet', lag: 'effekt', navn: 'Densitet', symbol: 'ρ', enhed: 'kg/m³', def: 'Luftens densitet afhænger af temperaturen og barometerstanden, og den skal rettes for dem.' },
    { id: 'pt_traversering', lag: 'effekt', navn: 'Traversering', def: 'For at finde middelhastigheden måles i flere punkter hen over kanalen, og hastighederne midles.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 84; // 1 enhed = 84 mm
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const std = (farve: number, metal = 0.5, ru = 0.4, klip = true, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, metalness: metal, roughness: ru, side: T.DoubleSide, clippingPlanes: klip ? snit : [], ...ekstra });
    const rustfri = std(0xc8ced6, 0.7, 0.3);
    const inder = std(0xa9b1ba, 0.6, 0.35);
    const mørk = std(0x30343a, 0.3, 0.6);
    const kanalMat = std(0x9aa6b2, 0.3, 0.6);
    const glas = std(0xd9ecf7, 0.1, 0.1, false, { transparent: true, opacity: 0.4 });
    const væske = std(0x2f6fe0, 0.1, 0.3, false);
    const slange = std(0x3a3f45, 0.1, 0.7, false);
    const blokMat = std(0xc8ced6, 0.7, 0.3, false);
    const gruppe = new T.Group();
    const XKILE: Kile = [Math.PI / 2, (3 * Math.PI) / 2];
    const YKILE: Kile = [Math.PI, 2 * Math.PI];
    const xAkse = (y: number) => {
      const a = new T.Group();
      a.rotation.y = Math.PI / 2;
      a.position.y = mm(y);
      gruppe.add(a);
      return a;
    };
    const yAkse = (x: number) => {
      const a = new T.Group();
      a.rotation.x = -Math.PI / 2;
      a.position.x = mm(x);
      gruppe.add(a);
      return a;
    };
    const dr = (far: THREE.Object3D, pkt: [number, number][], mat: THREE.Material, kile: Kile) =>
      far.add(drej(T, pkt.map(([a, r]) => [mm(r), mm(a)] as [number, number]), mat, { kile, segmenter: 48 }));
    const ring = (far: THREE.Object3D, a0: number, a1: number, r0: number, r1: number, mat: THREE.Material, kile: Kile) =>
      dr(far, [[a0, r0], [a0, r1], [a1, r1], [a1, r0]], mat, kile);

    // Kanalen (halvdelen bagved)
    const kanal = xAkse(0);
    ring(kanal, -300, 250, R_KANAL, R_KANAL + 6, kanalMat, XKILE);
    // Spidsbenet: yderrøret, den afrundede spids med totaltrykhullet og inderrøret
    const ben = xAkse(0);
    const xn = X_SPIDS + 12; // hvor spidsen begynder at runde af
    dr(ben, [[xn, R_YD - T_VÆG], [xn, R_YD], [-R_BØJ, R_YD], [-R_BØJ, R_YD - T_VÆG]], rustfri, XKILE);
    const næse: [number, number][] = [];
    for (let i = 0; i <= 10; i++) {
      const f = i / 10;
      næse.push([xn - 12 * Math.sin((f * Math.PI) / 2), R_TOT + (R_YD - R_TOT) * Math.cos((f * Math.PI) / 2)]);
    }
    dr(ben, [...næse, [xn, R_TOT], [xn, R_YD - T_VÆG]], rustfri, XKILE);
    ring(ben, xn, -R_BØJ, R_TOT, R_TOT + T_IND, inder, XKILE);
    // De otte statiske huller som mørke prikker i yderrøret
    const xh = X_SPIDS + X_STATISK;
    for (let k = 0; k < N_STATISK; k++) {
      const φ = (2 * Math.PI * k) / N_STATISK;
      const z = R_YD * Math.sin(φ);
      if (z > 0.01) continue; // de forreste er skåret væk
      const hul = new T.Mesh(new T.CylinderGeometry(mm(D_STATISK / 2), mm(D_STATISK / 2), mm(T_VÆG + 0.2), 8), mørk);
      hul.position.set(mm(xh), mm(R_YD * Math.cos(φ)), mm(z));
      hul.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(0, Math.cos(φ), Math.sin(φ)));
      gruppe.add(hul);
    }
    // Bøjningen (yder- og inderrør) fra spidsbenet ved (-R_BØJ, 0) til skaftet ved (0, R_BØJ)
    for (const [r, mat] of [[R_YD, rustfri], [R_TOT + T_IND, inder]] as [number, THREE.Material][]) {
      const bøj = new T.Mesh(new T.TorusGeometry(mm(R_BØJ), mm(r), 10, 16, Math.PI / 2), mat);
      bøj.rotation.z = -Math.PI / 2;
      bøj.position.set(mm(-R_BØJ), mm(R_BØJ), 0);
      bøj.userData.åben = true;
      gruppe.add(bøj);
    }
    // Skaftet: yderrøret med hul ud mod den statiske tilslutning, inderrøret, endeproppen og totaltrykstudsen
    const skaft = yAkse(0);
    const δ = Math.asin(R_HUL / (R_YD - T_VÆG));
    ring(skaft, R_BØJ, Y_S - R_HUL, R_YD - T_VÆG, R_YD, rustfri, YKILE);
    ring(skaft, Y_S - R_HUL, Y_S + R_HUL, R_YD - T_VÆG, R_YD, rustfri, [Math.PI - δ, 2 * Math.PI]); // hullet mod -x
    ring(skaft, Y_S + R_HUL, Y_ENDE, R_YD - T_VÆG, R_YD, rustfri, YKILE);
    ring(skaft, R_BØJ, Y_STUDS, R_TOT, R_TOT + T_IND, inder, YKILE);
    ring(skaft, Y_ENDE - 1, Y_ENDE, R_TOT + T_IND, R_YD, rustfri, YKILE); // endeprop om inderrøret
    ring(skaft, Y_ENDE, Y_STUDS, R_TOT + T_IND, D_TILSLUTNING / 2, rustfri, YKILE); // totaltrykstudsen
    for (let y = R_KANAL + 20; y < Y_BLOK - 10; y += TOMME) ring(skaft, y, y + 1.2, R_YD, R_YD + 0.15, mørk, YKILE);
    // Blokken med boringen ud til den statiske tilslutning (bageste halvdel, snitfladen er dens forside)
    const blok = (x0: number, x1: number, y0: number, y1: number, z0: number) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(-z0)), blokMat);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm(z0 / 2));
      gruppe.add(me);
    };
    const hb = B_BLOK / 2;
    blok(R_YD, hb, Y_BLOK, Y_ENDE, -hb);
    blok(-hb, -R_YD, Y_S + R_HUL, Y_ENDE, -hb);
    blok(-hb, -R_YD, Y_BLOK, Y_S - R_HUL, -hb);
    blok(-hb, -R_YD, Y_S - R_HUL, Y_S + R_HUL, -hb + (hb - R_HUL)); // bunden bag boringen
    blok(-R_YD, R_YD, Y_BLOK, Y_ENDE, -hb + (hb - R_YD)); // bag røret
    // Den statiske tilslutning: et rør parallelt med spidsen
    const sideTilsl = xAkse(Y_S);
    ring(sideTilsl, -L_STATISK, -hb, D_TILSLUTNING / 2 - T_VÆG, D_TILSLUTNING / 2, rustfri, XKILE);

    // Differenstrykmåleren: U-rør med væske, forbundet med slanger. Totaltrykket går til det yderste ben.
    const xT = -165;
    const xS = -120;
    const yBund = 210;
    const yGlas = 400;
    const Δh = 40;
    const yNiveau = 300;
    const zM = -40;
    for (const x of [xT, xS]) {
      const rør = new T.Mesh(new T.CylinderGeometry(mm(6), mm(6), mm(yGlas - yBund), 16, 1, true), glas);
      rør.position.set(mm(x), mm((yGlas + yBund) / 2), mm(zM));
      gruppe.add(rør);
    }
    const bue = new T.Mesh(new T.TorusGeometry(mm((xS - xT) / 2), mm(6), 10, 20, Math.PI), glas);
    bue.rotation.z = Math.PI;
    bue.position.set(mm((xT + xS) / 2), mm(yBund), mm(zM));
    gruppe.add(bue);
    const søjle = (x: number, yTop: number) => {
      const me = new T.Mesh(new T.CylinderGeometry(mm(5), mm(5), mm(yTop - yBund), 14), væske);
      me.position.set(mm(x), mm((yTop + yBund) / 2), mm(zM));
      gruppe.add(me);
    };
    søjle(xT, yNiveau - Δh / 2); // totaltrykket presser væsken ned i sit ben
    søjle(xS, yNiveau + Δh / 2);
    const bundVæske = new T.Mesh(new T.TorusGeometry(mm((xS - xT) / 2), mm(5), 10, 20, Math.PI), væske);
    bundVæske.rotation.z = Math.PI;
    bundVæske.position.copy(bue.position);
    gruppe.add(bundVæske);
    const P3 = (pkt: number[][]) => pkt.map(([x, y, z]) => new T.Vector3(mm(x), mm(y), mm(z)));
    for (const vej of [
      [[0, Y_STUDS, 0], [0, Y_STUDS + 40, -6], [-50, Y_STUDS + 100, -22], [-130, yGlas + 70, zM], [xT, yGlas + 40, zM], [xT, yGlas, zM]],
      [[-L_STATISK, Y_S, 0], [-L_STATISK - 20, Y_S + 3, -12], [-108, Y_S + 40, -32], [xS, yGlas + 18, zM], [xS, yGlas, zM]],
    ]) {
      gruppe.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P3(vej)), 40, mm(3.5), 8, false), slange));
    }

    // Strømmene (laget "tryk"): luften i kanalen, opbremsningen ved spidsen og trykkene op gennem rørene
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const luft = strømbånd(
      T,
      [
        P([[-300, 0, 6], [-200, 0, 6], [X_SPIDS - 25, 0, 6], [X_SPIDS - 2, 0, 6]]),
        ...[14, -14, 30, -30].map((y) => P([[-300, y, 6], [X_SPIDS - 30, y, 6], [X_SPIDS + 5, y * 1.15 + Math.sign(y) * 3, 6], [X_SPIDS + 60, y * 1.05, 6], [0, y, 6], [240, y, 6]])),
        ...[70, -70, 115, -115].map((y) => P([[-300, y, 6], [240, y, 6]])),
      ],
      { start: TRYKFARVER.lav, midt: TRYKFARVER.midt, slut: TRYKFARVER.lav, radius: mm(2.5), fart: 0.3, antal: 9, opacitet: 0.75 },
    );
    const s45 = Math.SQRT1_2;
    const total = strømbånd(T, [P([[X_SPIDS + 1, 0, 1], [-R_BØJ - 5, 0, 1], [-R_BØJ + R_BØJ * s45, R_BØJ - R_BØJ * s45, 1], [0, R_BØJ + 5, 1], [0, Y_STUDS, 1]])], {
      start: TRYKFARVER.høj, slut: TRYKFARVER.høj, radius: mm(0.9), fart: 0.2, antal: 6, opacitet: 0.95,
    });
    const rA = (R_YD - T_VÆG + R_TOT + T_IND) / 2; // midt i ringrummet
    const ri = R_BØJ - rA;
    const statisk = strømbånd(T, [P([[xh, R_YD, 1], [xh + 4, rA, 1], [-R_BØJ - 3, rA, 1], [-R_BØJ + ri * s45, R_BØJ - ri * s45, 1], [-rA, R_BØJ + 3, 1], [-rA, Y_S - 3, 1], [-R_YD - 1, Y_S, 1], [-hb, Y_S, 1], [-L_STATISK, Y_S, 1]])], {
      start: TRYKFARVER.midt, slut: TRYKFARVER.lav, radius: mm(0.9), fart: 0.2, antal: 6, opacitet: 0.95,
    });
    const strømLag = new T.Group();
    strømLag.add(luft.gruppe, total.gruppe, statisk.gruppe);
    gruppe.add(strømLag);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        pt_spids: p(X_SPIDS, 0),
        pt_huller: p(xh, R_YD, -1),
        pt_inderroer: p(R_TOT + T_IND / 2, 230, 0),
        pt_yderroer: p(-60, -R_YD),
        pt_tilslutning: p(-L_STATISK + 8, Y_S + D_TILSLUTNING / 2),
        pt_maerker: p(0, R_KANAL + 20 + 3 * TOMME, -R_YD),
        pt_kanal: p(-200, R_KANAL + 6, 0),
        pt_maaler: p(xS, yGlas - 30, zM + 6),
        pt_totaltryk: p(0, Y_STUDS, 1),
        pt_statisk: p(-35, Y_S, 1),
        pt_dynamisk: p((xT + xS) / 2, yNiveau, zM),
        pt_hastighed: p(-200, 70, 6),
        pt_densitet: p(-200, -115, 6),
        pt_traversering: p(0, R_KANAL + 20, -R_YD),
      },
      lagObjekter: { tryk: [strømLag] },
      kamera: { position: [0.8, 2.8, 12.6], mål: [-0.5, 1.9, 0] },
      opdater(t) {
        luft.opdater(t);
        total.opdater(t);
        statisk.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

// Pneumatisk cylinder (ISO-cylinder med profilrør) Festo DSBC-63-100-PPVA-N3, tegnet efter Festo's katalog
// "Standard cylinders DSBC, to ISO 15552" (udgave 2013/12): de ydre mål for stempeldiameter 63 (s. 18–19) og delene og
// materialerne fra snittegningen (s. 17). Stemplets, dæmpningens og lejets indre mål står ikke i kataloget og er
// tegnet, som snittegningen viser dem; det står i kilde.antaget.
// Aksen ligger langs x. x = 0 er stangens skulder, når cylinderen er kørt helt ind; forstykket vender mod −x og
// bagstykket mod +x. Portene vender op (+y). Stemplet er vist halvvejs ude. Forsiden (z > 0) er skåret væk.
import type * as THREE from 'three';
import { drej, materialer, sekskant, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra kataloget (DSBC, ∅ 63). Mål i mm.
const AL = 63; // stemplets diameter
const MM = 20; // stangens diameter
const KK_R = 8; // gevindet på stangen, M16 × 1,5
const A = 32; // gevindets længde
const WH = 35.9; // stangens skulder → forstykkets forside
const L8 = 121; // forstykkets forside → bagstykkets bagside (+ slaglængden)
const G = 40.5; // for- og bagstykkets længde
const E = 75; // for- og bagstykkets side
const B = 45; // tappen foran og bagpå (∅B)
const L2 = 27; // tappen foran, i alt
const VD = 15; // den del af tappen foran, der har ∅B
const VA = 4; // tappen bagpå
const PL = 27.5; // forside/bagside → port
const L7 = 9; // dæmpningsskruen → port
const U1 = 6.25; // portens afstand fra aksen
const U2 = 12.75; // dæmpningsskruens afstand fra aksen
const TG = 56.5; // skruernes indbyrdes afstand
const L3 = 5; // skruerne sidder så dybt i for- og bagstykket
const RT_R = 4; // indvendigt gevind i skruerne, M8
const B2 = 24; // nøglevidde på kontramøtrikken
const DN = 10; // portene G 3/8

// Antaget
const SLAG = 100; // slaglængde
const UDE = 50; // stemplet er vist halvvejs ude
const STEMPEL_L = 30;
const BOS_L = 16; // dæmpningsbøsningerne
const BOS_R = 12.5;
const LOMME_R = 14.5; // lommen i for- og bagstykket, som dæmpningsbøsningen kører ind i
const LOMME_L = 20;
const HJØRNE = 8; // afrunding af for- og bagstykket
const PROFIL = 75; // profilrørets side
const SPOR_Z = 22; // følersporenes afstand fra midten af fladen
const FRONT_R = 20.5; // den forreste del af tappen foran

export const pneumatikcylinder: Komponent = {
  id: 'pneumatikcylinder',
  titel: 'Pneumatisk cylinder',
  beskrivelse: 'Dobbeltvirkende trykluftcylinder efter ISO-standarden, skåret op: stempel med magnet, stang, profilrør, for- og bagstykke, den justerbare endestopdæmpning og portene – og hvordan trykluften bliver til kraft.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'Standard cylinders DSBC, to ISO 15552 (catalogue)',
    udgiver: 'Festo',
    udgave: '2013/12',
    url: 'https://ftp.festo.com/Public/PNEUMATIC/SOFTWARE_SERVICE/Documentation/2014/EN/DSBC_EN.PDF',
    model: 'DSBC-63-…-PPVA-N3, stempeldiameter 63, med en slaglængde, der er valgt som eksempel',
    maal: [
      'Stemplets og stangens diameter, gevindet på stangen og kontramøtrikkens nøglevidde',
      'For- og bagstykkets side og længde, cylinderens længde og tappene foran og bagpå',
      'Portenes størrelse og placering og dæmpningsskruernes placering',
      'Skruerne i hjørnerne: afstand, gevind og hvor dybt de sidder',
    ],
    antaget: [
      'Slaglængden er valgt som eksempel, og stemplet er vist halvvejs ude',
      'Stemplets længde, pakninger, magnet og styrebånd, dæmpningsbøsningerne og lommerne de kører ind i, og stanglejet er tegnet efter snittegningen uden mål',
      'Profilrørets side og følersporenes placering, afrundingen af for- og bagstykket og kanalerne fra dæmpningsskruen er antaget',
      'Den forreste, smalle del af tappen foran og den side af porten, dæmpningsskruen sidder på, er antaget',
      'Føleren i sporet hører ikke til cylinderen, men er vist for at forklare magneten',
    ],
    stykliste: 'Snittegningen og materialelisten i kataloget (s. 17)',
  },
  dele: [
    { navn: 'Stempelstang', label: 'pn_stang' },
    { navn: 'Dæksel (for- og bagstykke)', label: 'pn_forstykke' },
    { navn: 'Profilrør', label: 'pn_profil' },
    { navn: 'Skrue med indvendigt gevind til påbygning', label: 'pn_skrue' },
    { navn: 'Dæmpningsskrue', label: 'pn_daemp' },
    { navn: 'Stempel', label: 'pn_stempel' },
    { navn: 'Stangpakning', label: 'pn_leje' },
    { navn: 'Dæmpningspakning og dæmpningsbøsning', label: 'pn_daempbos' },
  ],
  labels: [
    { id: 'pn_forstykke', lag: 'dele', gruppe: 'Hus og tilslutninger', navn: 'Forstykke', def: 'Lukker cylinderen, hvor stangen kommer ud. Her sidder stanglejet med pakningen, porten til stangsiden og en tap foran, der centrerer cylinderen i beslaget. Det er støbt i aluminium.' },
    { id: 'pn_bagstykke', lag: 'dele', gruppe: 'Hus og tilslutninger', navn: 'Bagstykke', def: 'Lukker cylinderen i den anden ende. Her sidder porten til stempelsiden og den anden dæmpningsskrue, som er skåret væk her.' },
    { id: 'pn_profil', lag: 'dele', gruppe: 'Hus og tilslutninger', navn: 'Profilrør', def: 'Røret er et strengpresset aluminiumsprofil. Indersiden er glat og hård (anodiseret), så stemplets pakninger tætner og ikke bliver slidt. Sporene udvendigt er til følere, der melder, hvor stemplet er.' },
    { id: 'pn_porte', lag: 'dele', gruppe: 'Hus og tilslutninger', navn: 'Luftporte', def: 'Trykluften kommer ind og ud gennem portene. Får porten i bagstykket tryk, kører stangen ud, og luften foran stemplet blæser ud gennem porten i forstykket. Omvendt kører den ind. Hastigheden indstilles normalt med en drøvle i udblæsningen.' },
    { id: 'pn_daemp', lag: 'dele', gruppe: 'Hus og tilslutninger', navn: 'Dæmpningsskrue', def: 'Med skruen indstilles, hvor blødt stemplet bremser i endestillingen. Jo længere den er skruet ind, jo mindre luft slipper ud gennem kanalen, og jo hårdere bremser luftpuden stemplet.' },
    { id: 'pn_skrue', lag: 'dele', gruppe: 'Hus og tilslutninger', navn: 'Skruer i hjørnerne', def: 'Fire skruer i hver ende holder dækslet fast i profilrøret. Skruerne har indvendigt gevind, så fod, flange eller andre beslag kan skrues direkte på cylinderen.' },
    { id: 'pn_stang', lag: 'dele', gruppe: 'Stempel og stang', navn: 'Stempelstang', def: 'Stangen af højtlegeret stål overfører kraften. Yderst sidder gevindet med en kontramøtrik, som det, cylinderen skal flytte, skrues på. Stangen må ikke bøjes eller ridses, ellers bliver stangpakningen ødelagt.' },
    { id: 'pn_stempel', lag: 'dele', gruppe: 'Stempel og stang', navn: 'Stempel', def: 'Stemplet af aluminium deler cylinderen i to kamre. En læbepakning i hver side tætner mod røret, så trykket virker begge veje, og et styrebånd holder stemplet midt i røret.' },
    { id: 'pn_magnet', lag: 'dele', gruppe: 'Stempel og stang', navn: 'Magnet og føler', def: 'I stemplet sidder en magnetring. En føler i sporet på profilrøret mærker magneten og melder til styringen, når stemplet er nået frem eller tilbage.' },
    { id: 'pn_daempbos', lag: 'dele', gruppe: 'Stempel og stang', navn: 'Endestopdæmpning', def: 'Lige før endestillingen kører bøsningen på stangen ind i lommen i dækslet og tætner mod dæmpningspakningen. Så kan luften ikke slippe direkte ud til porten, men kun gennem kanalen forbi dæmpningsskruen. Luftpuden bremser stemplet, så det ikke slår hårdt mod dækslet.' },
    { id: 'pn_leje', lag: 'dele', gruppe: 'Stempel og stang', navn: 'Stangleje og pakning', def: 'En bøsning i forstykket fører stangen. Bag den holder stangpakningen luften inde, og yderst skraber en afstryger snavs af stangen, når den kører ind.' },
    { id: 'cylinder', lag: 'tryk', begreb: 'cylinder', navn: 'Cylinderens kraft', def: 'Trykket virker på stemplets areal. Kører stangen ud, virker det på hele stemplet; kører den ind, kun på ringen uden om stangen, så kraften er mindre. Med trykluft er trykket lavt, så en pneumatisk cylinder giver langt mindre kraft end en hydraulisk med samme diameter, men den er hurtig og enkel.' },
    { id: 'normalliter', lag: 'tryk', begreb: 'normalliter' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 180; // 1 enhed = 180 mm
    const gruppe = new T.Group();
    const a = new T.Group();
    a.rotation.y = Math.PI / 2; // lokal z → verdens x; lokal x = verdens −z
    gruppe.add(a);
    const FOR: Kile = [Math.PI / 2, (3 * Math.PI) / 2];
    const dr = (pkt: [number, number][], mat: THREE.Material) => drej(T, pkt.map(([r, z]) => [mm(r), mm(z)] as [number, number]), mat, { kile: FOR });
    const R = AL / 2;
    const xF0 = WH; // forstykkets forside
    const xF1 = WH + G;
    const xB1 = WH + L8 + SLAG; // bagstykkets bagside
    const xB0 = xB1 - G;
    const xPF = xF0 + PL; // portene
    const xPB = xB1 - PL;
    const xDF = xPF - L7; // dæmpningsskruen i forstykket
    const h = E / 2;
    const mørk = new T.MeshStandardMaterial({ color: 0x1b1f26, roughness: 0.9, clippingPlanes: snit, side: T.DoubleSide });

    // Afrundet kvadrat (y, z) med eventuelle huller; skiven går langs x fra x0 til x1. Formens x er verdens −z.
    const skive = (form: THREE.Shape, x0: number, x1: number, mat: THREE.Material) => {
      const g = new T.ExtrudeGeometry(form, { depth: mm(x1 - x0), bevelEnabled: false, curveSegments: 32 });
      const b = new T.Mesh(g, mat);
      b.rotation.y = Math.PI / 2;
      b.position.x = mm(x0);
      return b;
    };
    const kvadrat = (side: number, rk: number, spor = false) => {
      const s = side / 2;
      const f = new T.Shape();
      const pkt: [number, number][] = [];
      for (let k = 0; k < 4; k++) {
        const v = (k * Math.PI) / 2;
        const rot = ([x, y]: [number, number]): [number, number] => [x * Math.cos(v) - y * Math.sin(v), x * Math.sin(v) + y * Math.cos(v)];
        const side1: [number, number][] = [[-s + rk, -s]];
        if (spor) for (const c of [-SPOR_Z, SPOR_Z]) side1.push([c - 2.75, -s], [c - 2.75, -s + 3.5], [c + 2.75, -s + 3.5], [c + 2.75, -s]);
        side1.push([s - rk, -s]);
        for (let i = 1; i < 8; i++) {
          const w = -Math.PI / 2 + (i * Math.PI) / 16;
          side1.push([s - rk + rk * Math.cos(w), -s + rk + rk * Math.sin(w)]);
        }
        pkt.push(...side1.map(rot));
      }
      pkt.forEach(([x, y], i) => (i === 0 ? f.moveTo(mm(x), mm(y)) : f.lineTo(mm(x), mm(y))));
      f.closePath();
      return f;
    };
    const hul = (f: THREE.Shape, r: number, y = 0, z = 0) => {
      f.holes.push(new T.Path().absarc(mm(-z), mm(y), mm(r), 0, 2 * Math.PI, true));
      return f;
    };
    const hjørner = (f: THREE.Shape, r: number) => {
      for (const [yy, zz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) hul(f, r, (yy * TG) / 2, (zz * TG) / 2);
      return f;
    };
    const dæksel = (huller: [number, number, number, number][]) =>
      huller.map(([x0, x1, rMidt, rHjørne]) => {
        const f = kvadrat(E, HJØRNE);
        if (rMidt > 0) hul(f, rMidt);
        if (rHjørne > 0) hjørner(f, rHjørne);
        return skive(f, x0, x1, m.hus);
      });

    // Forstykke: forsænkning til skruerne, plads til lejet og lommen til dæmpningsbøsningen; tappen foran er drejet
    const forstykke = new T.Group();
    forstykke.add(...dæksel([
      [xF0, xF0 + L3, 15, 7],
      [xF0 + L3, xF0 + L3 + 5, 15, 6.5],
      [xF0 + L3 + 5, xF1 - LOMME_L, 15, 0],
      [xF1 - LOMME_L, xF1, LOMME_R, 0],
    ]));
    a.add(dr([[15, xF0 - L2], [FRONT_R, xF0 - L2], [FRONT_R, xF0 - VD], [B / 2, xF0 - VD], [B / 2, xF0], [15, xF0]], m.hus));
    // Bagstykke med lommen og tappen bagpå
    const bagstykke = new T.Group();
    bagstykke.add(...dæksel([
      [xB0, xB0 + LOMME_L, LOMME_R, 0],
      [xB0 + LOMME_L, xB1 - L3 - 5, 0, 0],
      [xB1 - L3 - 5, xB1 - L3, 0, 6.5],
      [xB1 - L3, xB1, 0, 7],
    ]));
    a.add(dr([[0.01, xB1], [B / 2, xB1], [B / 2, xB1 + VA], [0.01, xB1 + VA]], m.hus));
    // Profilrøret med følerspor
    const profil = skive(hul(kvadrat(PROFIL, 4, true), R), xF1, xB0, m.hus);
    // Skruerne i hjørnerne: toppen med det indvendige gevind ses i forsænkningen
    const skruer = new T.Group();
    for (const [x0, x1] of [[xF0 + L3, xF0 + L3 + 5], [xB1 - L3 - 5, xB1 - L3]]) {
      for (const [yy, zz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const f = new T.Shape().absarc(0, 0, mm(6.5), 0, 2 * Math.PI, false);
        f.holes.push(new T.Path().absarc(0, 0, mm(RT_R), 0, 2 * Math.PI, true));
        const s = skive(f, x0, x1, m.staalSnit);
        s.position.y = mm((yy * TG) / 2);
        s.position.z = mm((zz * TG) / 2);
        skruer.add(s);
      }
    }
    // Porte: gevind (G 3/8) og en boring ned i lommen
    const lodret = (x: number, z: number, y0: number, y1: number, r: number, mat: THREE.Material = mørk) => {
      const c = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), mm(y1 - y0), 24), mat);
      c.position.set(mm(x), mm((y0 + y1) / 2), mm(z));
      return c;
    };
    const kanal = (p0: [number, number, number], p1: [number, number, number], r: number) => {
      const v0 = new T.Vector3(...p0.map(mm) as [number, number, number]);
      const v1 = new T.Vector3(...p1.map(mm) as [number, number, number]);
      const c = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), v0.distanceTo(v1), 16), mørk);
      c.position.copy(v0).add(v1).multiplyScalar(0.5);
      c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v1.clone().sub(v0).normalize());
      return c;
    };
    const porte = new T.Group();
    porte.add(lodret(xPF, U1, h - 12, h + 0.3, 7.5), lodret(xPF, U1, 12, h - 12, 4));
    porte.add(lodret(xPB, -U1, h - 12, h + 0.3, 7.5), lodret(xPB, -U1, 12, h - 12, 4));
    // Dæmpningsskruen i forstykket med kanalen fra cylinderen og videre til lommen ved porten
    const dæmp = new T.Group();
    dæmp.add(lodret(xDF, -U2, 22, h + 0.3, 3.2));
    dæmp.add(lodret(xDF, -U2, 24, h - 0.6, 2.6, m.staalSnit));
    const kærv = new T.Mesh(new T.BoxGeometry(mm(1), mm(1.2), mm(5)), mørk);
    kærv.position.set(mm(xDF), mm(h - 1.2), mm(-U2));
    dæmp.add(kærv, kanal([xDF, 23, -U2], [xF1 + 0.3, 23, -U2], 1.5), kanal([xDF, 23, -U2], [xF1 - LOMME_L + 4, 9, -9], 1.5));
    gruppe.add(forstykke, bagstykke, profil, skruer, porte, dæmp);

    // Stangleje: afstryger, bøsning og stangpakning i tappen og forstykket; dæmpningspakningerne ved lommerne
    const leje = new T.Group();
    leje.add(dr([[MM / 2, xF0 - L2], [15, xF0 - L2], [15, xF0 - L2 + 5], [MM / 2 + 1.5, xF0 - L2 + 5], [MM / 2, xF0 - L2 + 2]], m.gummi));
    leje.add(dr([[MM / 2 + 0.2, xF0 - L2 + 5], [15, xF0 - L2 + 5], [15, xF0 + 8], [MM / 2 + 0.2, xF0 + 8]], m.plast));
    leje.add(dr([[MM / 2, xF0 + 8], [15, xF0 + 8], [15, xF0 + 14], [MM / 2 + 2, xF0 + 14], [MM / 2, xF0 + 11]], m.gummi));
    const pakninger = new T.Group();
    pakninger.add(dr([[BOS_R, xF1 - 6], [LOMME_R, xF1 - 6], [LOMME_R, xF1 - 1], [BOS_R, xF1 - 1]], m.gummi));
    pakninger.add(dr([[BOS_R, xB0 + 1], [LOMME_R, xB0 + 1], [LOMME_R, xB0 + 6], [BOS_R, xB0 + 6]], m.gummi));

    // Stempel (aluminium) med læbepakninger, magnetring og styrebånd; dæmpningsbøsninger foran og bagpå
    const xP1 = xB0 - 2 - UDE;
    const xP0 = xP1 - STEMPEL_L;
    const xM = (xP0 + xP1) / 2;
    const rI = 8; // stangen er drejet ned gennem stemplet
    const stempel = new T.Group();
    stempel.add(dr([
      [rI, xP0], [24, xP0], [24, xP0 + 6], [R - 1, xP0 + 6], [R - 1, xM - 5], [22, xM - 5], [22, xM + 5], [R - 1, xM + 5], [R - 1, xP1 - 6], [24, xP1 - 6], [24, xP1], [rI, xP1],
    ], m.alu));
    stempel.add(dr([[24, xP0 + 6], [24, xP0], [27, xP0], [R, xP0 + 2.5], [R, xP0 + 6]], m.gummi));
    stempel.add(dr([[24, xP1 - 6], [R, xP1 - 6], [R, xP1 - 2.5], [27, xP1], [24, xP1]], m.gummi));
    stempel.add(dr([[28, xM - 5], [R, xM - 5], [R, xM + 5], [28, xM + 5]], m.plast));
    const magnetMat = new T.MeshStandardMaterial({ color: 0x3d4450, roughness: 0.5, metalness: 0.4, clippingPlanes: snit, side: T.DoubleSide });
    const magnet = dr([[22, xM - 4], [28, xM - 4], [28, xM + 4], [22, xM + 4]], magnetMat);
    const bøsninger = new T.Group();
    bøsninger.add(dr([[rI, xP0 - BOS_L], [BOS_R - 1, xP0 - BOS_L], [BOS_R, xP0 - BOS_L + 2], [BOS_R, xP0], [rI, xP0]], m.plast));
    bøsninger.add(dr([[rI, xP1], [BOS_R, xP1], [BOS_R, xP1 + BOS_L - 2], [BOS_R - 1, xP1 + BOS_L], [0.01, xP1 + BOS_L], [0.01, xP1 + 6], [rI, xP1 + 6]], m.plast));
    // Stangen: gevind yderst, fuld diameter gennem lejet, drejet ned gennem bøsningen og stemplet
    const xS = -UDE; // skulderen
    const stang = dr([
      [0.01, xS - A], [KK_R, xS - A], [KK_R, xS], [MM / 2, xS], [MM / 2, xP0 - BOS_L], [rI, xP0 - BOS_L], [rI, xP1 + 6], [0.01, xP1 + 6],
    ], m.staal);
    const møtrik = sekskant(T, mm(B2 / 2 / Math.cos(Math.PI / 6)), mm(xS - A + 14), mm(xS - A + 22), m.staal, mm(KK_R));
    a.add(leje, pakninger, stempel, magnet, bøsninger, stang, møtrik);

    // Føler i sporet på oversiden (bag snittet), ud for stemplet, når cylinderen er kørt helt ind
    const føler = new T.Mesh(new T.BoxGeometry(mm(26), mm(4), mm(5)), new T.MeshStandardMaterial({ color: 0x2b5fa8, roughness: 0.6 }));
    føler.position.set(mm(xB0 - 2 - STEMPEL_L / 2), mm(PROFIL / 2 - 1.8), mm(-SPOR_Z));
    gruppe.add(føler);

    // Luften: ind gennem porten i bagstykket og ind bag stemplet (tryk); ud fra stangsiden gennem porten i forstykket
    const P = (pkt: number[][]) => pkt.map(([x, yy, z]) => [mm(x), mm(yy), mm(z)] as [number, number, number]);
    const ind = [-1, 1].map((s) => P([[xPB, h + 40, -U1], [xPB, 14, -U1], [xB0 + 6, s * 5, 0], [xB0 - 8, s * 14, 0], [xP1 + BOS_L + 6, s * 20, 0]]));
    const ud = [
      P([[xP0 - 6, 24, 0], [xF1 + 18, 22, 0], [xF1 + 2, 13, 2], [xPF + 3, 12, 4], [xPF, 16, U1], [xPF, h + 40, U1]]),
      P([[xP0 - 6, -24, 0], [xF1 + 18, -22, -4], [xF1 + 2, -12.5, -6], [xPF + 5, -4, -13], [xPF + 1, 8, -11], [xPF, 16, U1], [xPF, h + 40, U1]]),
    ];
    const sIn = strømbånd(T, ind, { start: TRYKFARVER.høj, radius: mm(3.5), fart: 0.3, antal: 18, opacitet: 0.9 });
    const sUd = strømbånd(T, ud, { start: TRYKFARVER.lav, radius: mm(3.5), fart: 0.3, antal: 18, opacitet: 0.9 });
    gruppe.add(sIn.gruppe, sUd.gruppe);

    const p = (x: number, yy: number, z = 0) => new T.Vector3(mm(x), mm(yy), mm(z));
    return {
      gruppe,
      ankre: {
        pn_forstykke: p(xF0 + 6, h, -24),
        pn_bagstykke: p(xB1 - 8, h, -24),
        pn_profil: p((xF1 + xB0) / 2 + 20, PROFIL / 2, -10),
        pn_porte: p(xPB, h, -U1),
        pn_daemp: p(xDF, h, -U2),
        pn_skrue: p(xB1, TG / 2, -TG / 2),
        pn_stang: p(xS - 20, KK_R),
        pn_stempel: p(xP0 + 3, R - 1),
        pn_magnet: p(xM, 25),
        pn_daempbos: p(xP0 - 8, BOS_R),
        pn_leje: p(xF0 - 6, 15),
        cylinder: p(xP1 + 1, -18),
        normalliter: p(xPF, h + 22, U1),
      },
      lagObjekter: { tryk: [sIn.gruppe, sUd.gruppe] },
      kamera: { position: [0.6, 0.42, 2.3], mål: [0.5, 0, 0] },
      opdater(t) {
        sIn.opdater(t);
        sUd.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        A: { punkt: p(xPF, h, U1), retning: new T.Vector3(0, 1, 0), dn: DN },
        B: { punkt: p(xPB, h, -U1), retning: new T.Vector3(0, 1, 0), dn: DN },
      },
    };
  },
};

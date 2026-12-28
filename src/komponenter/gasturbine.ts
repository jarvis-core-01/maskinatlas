// Gasturbine til skibsfremdrift: GE LM2500, tegnet efter den amerikanske flådes længdesnit af motoren (figur 1-33 i
// NAVEDTRA 14114, gengivet i kurset "Fundamentals of Gas Turbine Engines", M04-041) og GE's egne data: trinantal,
// effekt, luftmængde, arbejdsturbinens omdrejningstal og omløbsretning (GE's datablad) og motorens længde og højde
// (GE's tabel over de marine gasturbiner). Snittet har ingen målestok; det er skaleret, så figurens klammer for
// kompressor, brændkammer, turbine og udstød tilsammen er GE's længde (kollektoren rager længere bagud), og alle radier og længder er aflæst på snittet i pixel (gengivet ved 320 dpi og drejet,
// så motoren ligger vandret) og ganget med samme faktor K. Det, snittet ikke viser, er antaget og står i kilde.antaget.
// Akslen ligger langs x (indløbet til venstre, udstødet til højre), y er op, og forsiden (z > 0) er skåret væk.
import type * as THREE from 'three';
import { drej, materialer, modUret, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra GE: motorens længde 6,52 m og højde 2,04 m (tabellen over de marine gasturbiner); højtrykskompressoren har seksten
// trin, højtryksturbinen to og den frie arbejdsturbine seks (databladet); arbejdsturbinen 3600 o/min med uret set
// bagfra (databladet).
const L_MOTOR = 6520;
// Aflæst på snittet: klammerne fra indløbet til udstødet er 2110 pixel; akslens midte ved y = 1330. Indløbstragtens
// diameter bliver så cirka 2,1 m, tæt på GE's højde (kontrol).
const K = L_MOTOR / 2110; // mm pr. pixel
const X0 = 1330; // pixel: modellens x = 0 (ved brændkammeret)
const X = (px: number) => (px - X0) * K;
const R = (rpx: number) => rpx * K; // radius i pixel fra aksen → mm
const TRIN_K = 16; // kompressortrin
const TRIN_HP = 2;
const TRIN_AT = 6;
// Antaget
const OMEGA_GG = 1.9; // rad/s i afspilningen (gasgeneratoren); arbejdsturbinen drejer langsommere
const OMEGA_AT = OMEGA_GG / 2.6; // cirka forholdet mellem gasgeneratorens og arbejdsturbinens omdrejningstal
const DYSER = 30; // brændselsdyser rundt om brændkammeret

// Strømningskanalen (pixel): [x, nav, spids] gennem kompressoren og turbinerne
const KOMP: [number, number, number][] = [[590, 85, 170], [700, 98, 165], [800, 110, 158], [900, 125, 152], [985, 135, 150]];
const HPT: [number, number, number][] = [[1385, 125, 172], [1450, 128, 180]];
const MELLEM: [number, number, number][] = [[1450, 128, 182], [1520, 160, 230], [1600, 205, 280]];
const AT: [number, number, number][] = [[1600, 205, 282], [1850, 158, 290]];
const BAG: [number, number, number][] = [[1850, 156, 292], [1990, 152, 294]];
const lerp = (t: [number, number, number][], x: number, i: 1 | 2) => {
  if (x <= t[0][0]) return t[0][i];
  for (let k = 1; k < t.length; k++) {
    if (x <= t[k][0]) {
      const f = (x - t[k - 1][0]) / (t[k][0] - t[k - 1][0]);
      return t[k - 1][i] + f * (t[k][i] - t[k - 1][i]);
    }
  }
  return t[t.length - 1][i];
};

export const gasturbine: Komponent = {
  id: 'gasturbine',
  titel: 'Gasturbine',
  beskrivelse: 'Skibsgasturbine med to aksler, skåret op. Gasgeneratoren er en kompressor med mange trin og en højtryksturbine på samme aksel med et ringformet brændkammer imellem. Gassen fra gasgeneratoren driver en fri arbejdsturbine på sin egen aksel, som trækker skibets gear eller en generator.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'Fundamentals of Gas Turbine Engines (efter NAVEDTRA 14114, Gas Turbine Systems Technician), figur 1-33',
    udgiver: 'US Navy (offentligt domæne), kurset hos CED Engineering',
    udgave: 'M04-041',
    url: 'https://www.cedengineering.com/userfiles/M04-041%20-%20Fundamentals%20of%20Gas%20Turbine%20Engines%20-%20US.pdf',
    model: 'GE LM2500, marin udgave',
    maal: [
      'Motorens længde og, som kontrol, dens højde (GE\'s tabel over de marine gasturbiner)',
      'Trinantallet i kompressoren, højtryksturbinen og arbejdsturbinen og arbejdsturbinens omdrejningstal og omløbsretning (GE\'s datablad)',
      'Strømningskanalens radier, kompressorens, brændkammerets, turbinernes og rammernes plads og længde, indløbstragten og udstødet, aflæst på flådens længdesnit og skaleret efter motorens længde',
      'Delene og deres rækkefølge (flådens længdesnit og beskrivelse)',
    ],
    antaget: [
      'Snittet har ingen målestok; at figurens klammer svarer til GE\'s motorlængde, og at hele motoren kan skaleres efter den, er antaget',
      'Ringene og armene, der drejer de variable ledeskovle, og antallet af variable rækker',
      'Antallet af skovle i hver række, skovlenes profil og vinkler, antallet af stivere i rammerne og formen af rotorens skiver',
      'Brændselsdysernes antal og placering, lejerne og deres huse',
      'Hjælpegearkassens form, motorens ophæng og bundrammen; udstødskollektoren er tegnet som en kasse med afgang opad',
      'Gasgeneratorens omdrejningstal i afspilningen er sat til cirka to en halv gange arbejdsturbinens; begge drejer samme vej',
    ],
    stykliste: 'Flådens længdesnit og beskrivelse af LM2500: indløb, kompressor med ledeskovle, kompressorens bagramme, brændkammer, højtryksturbine, turbinens mellemramme, arbejdsturbine, turbinens bagramme, udstød, lejer og hjælpegearkasse',
    bilag: [
      {
        titel: 'LM2500 Marine Gas Turbine, data sheet',
        udgiver: 'GE Aerospace',
        udgave: '2021',
        url: 'https://www.geaerospace.com/sites/default/files/2023-11/LM2500-Datasheet.pdf',
        brugtTil: 'Trinantallet, arbejdsturbinens omdrejningstal og omløbsretning og det delte kompressorhus',
      },
      {
        titel: 'GE Marine experience (tabellen over de marine gasturbiner)',
        udgiver: 'GE Aerospace',
        udgave: 'brochure',
        url: 'https://www.geaerospace.com/sites/default/files/ge-experience.pdf',
        brugtTil: 'Motorens længde, højde og vægt, som snittet er skaleret efter',
      },
    ],
  },
  dele: [
    { navn: 'Indløbstragt med centerlegeme', label: 'gt_indlob' },
    { navn: 'Forreste ramme', label: 'gt_forramme' },
    { navn: 'Kompressorrotor', label: 'gt_komp' },
    { navn: 'Indløbsledeskovle og variable ledeskovle', label: 'gt_vsv' },
    { navn: 'Kompressorhus', label: 'gt_komphus' },
    { navn: 'Kompressorens bagramme', label: 'gt_crf' },
    { navn: 'Brændkammer', label: 'gt_braend' },
    { navn: 'Brændselsdyser', label: 'gt_dyse' },
    { navn: 'Højtryksturbine', label: 'gt_hpt' },
    { navn: 'Turbinens mellemramme', label: 'gt_tmf' },
    { navn: 'Arbejdsturbine', label: 'gt_at' },
    { navn: 'Turbinens bagramme', label: 'gt_trf' },
    { navn: 'Udstød', label: 'gt_udstod' },
    { navn: 'Gasgeneratorens aksel', label: 'gt_ggaksel' },
    { navn: 'Arbejdsturbinens aksel og kobling', label: 'gt_ataksel' },
    { navn: 'Lejer', label: 'gt_leje' },
    { navn: 'Hjælpegearkasse', label: 'gt_gear' },
    { navn: 'Ophæng og bundramme', label: 'gt_ophaeng' },
  ],
  labels: [
    { id: 'gt_indlob', lag: 'dele', gruppe: 'Indløb og kompressor', navn: 'Indløbstragt', def: 'Tragten og centerlegemet fører luften jævnt ind i kompressoren uden hvirvler, som kunne give pumpning.' },
    { id: 'gt_forramme', lag: 'dele', gruppe: 'Indløb og kompressor', navn: 'Forreste ramme', def: 'Rammen med stivere bærer det forreste leje og driver hjælpegearkassen gennem en radial aksel.' },
    { id: 'gt_komp', lag: 'dele', gruppe: 'Indløb og kompressor', navn: 'Kompressor', def: 'Seksten trin løbeskovle på gasgeneratorens rotor presser luften sammen. Skovlene bliver kortere bagud, fordi luften fylder mindre, når trykket stiger. Snavs på skovlene giver lavere tryk og højere brændselsforbrug, derfor vaskes kompressoren.' },
    { id: 'gt_vsv', lag: 'dele', gruppe: 'Indløb og kompressor', navn: 'Ledeskovle', def: 'Faste skovle mellem løbeskovlene leder luften videre til næste trin. Ledeskovlene i de forreste trin kan drejes af ringe uden på huset, så kompressoren ikke pumper ved lav fart.' },
    { id: 'gt_komphus', lag: 'dele', gruppe: 'Indløb og kompressor', navn: 'Kompressorhus', def: 'Huset er delt på langs, så den øverste halvdel kan løftes af, og skovle kan skiftes om bord uden at tage motoren ud.' },
    { id: 'gt_crf', lag: 'dele', gruppe: 'Indløb og kompressor', navn: 'Kompressorens bagramme', def: 'Rammen bærer et af gasgeneratorens lejer. En diffusor bremser luften fra kompressoren, før den går ind i brændkammeret.' },
    { id: 'gt_braend', lag: 'dele', gruppe: 'Brændkammer og turbiner', navn: 'Brændkammer', def: 'Et ringformet kammer om akslen. En del af luften går ind ved dyserne og brænder brændslet; resten kommer ind gennem huller i kammerets vægge, køler dem og blander sig med gassen, så den ikke er for varm, når den rammer turbinen.' },
    { id: 'gt_dyse', lag: 'dele', gruppe: 'Brændkammer og turbiner', navn: 'Brændselsdyser', def: 'Dyserne sidder i en krans rundt om kammeret og forstøver brændslet. En tilstoppet dyse giver en kold stribe i gassen og ujævn varme på turbinen.' },
    { id: 'gt_hpt', lag: 'dele', gruppe: 'Brændkammer og turbiner', navn: 'Højtryksturbine', def: 'To trin turbine på samme aksel som kompressoren. Den tager så meget energi fra den varme gas, som kompressoren skal bruge. Skovlene køles med luft fra kompressoren.' },
    { id: 'gt_tmf', lag: 'dele', gruppe: 'Brændkammer og turbiner', navn: 'Mellemramme', def: 'Rammen mellem de to turbiner bærer lejer for begge rotorer og fører gassen udad til arbejdsturbinens større diameter.' },
    { id: 'gt_at', lag: 'dele', gruppe: 'Brændkammer og turbiner', navn: 'Arbejdsturbine', def: 'Seks trin på en fri rotor, der ikke er koblet mekanisk til gasgeneratoren. Den omsætter resten af gassens energi til akseleffekt til skibets gear eller en generator.' },
    { id: 'gt_trf', lag: 'dele', gruppe: 'Brændkammer og turbiner', navn: 'Bagramme', def: 'Den bageste ramme bærer arbejdsturbinens bageste leje og retter gassen ud, før den går til udstødet.' },
    { id: 'gt_udstod', lag: 'dele', gruppe: 'Aksler og udstød', navn: 'Udstød', def: 'En diffusor og en kollektor vender gassen op i skibets skorsten. Akslen til gearet går ud gennem en tunnel midt i udstødet.' },
    { id: 'gt_ggaksel', lag: 'dele', gruppe: 'Aksler og udstød', navn: 'Gasgeneratorens rotor', def: 'Kompressoren og højtryksturbinen sidder på samme rotor. Startmotoren drejer den op gennem hjælpegearkassen.' },
    { id: 'gt_ataksel', lag: 'dele', gruppe: 'Aksler og udstød', navn: 'Arbejdsturbinens aksel', def: 'En særskilt aksel bagud fra arbejdsturbinen til en fleksibel kobling og videre til gearet.' },
    { id: 'gt_leje', lag: 'dele', gruppe: 'Aksler og udstød', navn: 'Lejer', def: 'Kugle- og rullelejer i lejekamre, der smøres og køles med olie og tætnes med luft fra kompressoren. Olie i lejekammeret, der ikke kommer tilbage, kan brænde i den varme del.' },
    { id: 'gt_gear', lag: 'dele', gruppe: 'Aksler og udstød', navn: 'Hjælpegearkasse', def: 'Under kompressoren. Den drives af gasgeneratoren og driver brændstofpumpen, smøreoliepumperne og startmotoren.' },
    { id: 'gt_ophaeng', lag: 'dele', gruppe: 'Aksler og udstød', navn: 'Ophæng', def: 'Motoren hænger i et for- og et bagophæng på en bundramme, der står på dæmpere, så stød og støj ikke går til skibet.' },
    { id: 'gt_luft', lag: 'tryk', navn: 'Luft', def: 'Luften suges ind og presses sammen trin for trin. Farven viser trykket: blåt ved indløbet, guld efter kompressoren og i brændkammeret og blåt igen efter turbinerne.' },
    { id: 'gt_forbr', lag: 'tryk', navn: 'Forbrændingsgas', symbol: 'T_4', enhed: '°C', def: 'I brændkammeret stiger temperaturen kraftigt ved næsten samme tryk. Gassen udvider sig og får mere energi, end kompressoren brugte.' },
    { id: 'gt_ud', lag: 'tryk', navn: 'Udstødsgas', symbol: 'T_ud', enhed: '°C', def: 'Gassen forlader arbejdsturbinen med næsten omgivelsernes tryk, men stadig meget varm. Varmen kan genvindes i en udstødskedel.' },
    { id: 'gt_gg', lag: 'effekt', navn: 'Gasgenerator', def: 'Kompressor, brændkammer og højtryksturbine tilsammen. Højtryksturbinen bruger kun det, kompressoren skal have; resten af energien er tilbage i gassen.' },
    { id: 'gt_fri', lag: 'effekt', navn: 'Fri arbejdsturbine', symbol: 'n', enhed: 'o/min', def: 'Arbejdsturbinen kan køre med et andet omdrejningstal end gasgeneratoren. Det gør motoren god til fremdrift, hvor propellens omdrejningstal skal kunne ændres.' },
    { id: 'gt_effekt', lag: 'effekt', navn: 'Akseleffekt', symbol: 'P', enhed: 'kW', def: 'Effekten styres med brændselsmængden. Ved høj lufttemperatur falder effekten, fordi luften er lettere, så kompressoren leverer en mindre massestrøm.' },
  ],
  byg(T): Model {
    const m = materialer(T);
    const planZ = new T.Plane(new T.Vector3(0, 0, -1), 0);
    const mr = materialer(T, { x: [planZ], z: [planZ] }); // rotorerne: skåret af verdensplanet, så snittet står stille, mens de drejer
    const mm = (x: number) => x / 1800; // 1 enhed = 1800 mm
    const gruppe = new T.Group();
    gruppe.position.x = -mm((X(260) + X(2740)) / 2);
    const LOD: Kile = [Math.PI / 2, (3 * Math.PI) / 2];
    const omX = (pkt: [number, number][], mat: THREE.Material, kile: Kile | null = LOD, far: THREE.Object3D = gruppe) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.add(drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, { kile: kile ?? undefined, segmenter: 96 }));
      far.add(g);
      return g;
    };
    // Profil i pixel [x, r] → [r, x] i mm
    const P = (pkt: [number, number][]) => pkt.map(([px, r]) => [R(r), X(px)] as [number, number]);

    // ---- Skovlerækker: alle skovle i én geometri pr. række ----
    const række = (xpx: number, rNav: number, rSpids: number, bredde: number, antal: number, vinkel: number, krum: number, tyk: number, mat: THREE.Material, far: THREE.Object3D) => {
      const b = bredde * K;
      const f = new T.Shape();
      for (let i = 0; i <= 10; i++) {
        const s = -1 + (i / 10) * 2;
        const y = krum * (1 - s * s) + (tyk / 2) * (1 - s * s) + 0.4;
        if (i === 0) f.moveTo(mm((s * b) / 2), mm(y));
        else f.lineTo(mm((s * b) / 2), mm(y));
      }
      for (let i = 10; i >= 0; i--) {
        const s = -1 + (i / 10) * 2;
        f.lineTo(mm((s * b) / 2), mm(krum * (1 - s * s) - (tyk / 2) * (1 - s * s) - 0.4));
      }
      const geo = new T.ExtrudeGeometry(modUret(T, f, 10), { depth: mm(R(rSpids - rNav)), bevelEnabled: false });
      geo.translate(0, 0, mm(R(rNav)));
      const base = geo.toNonIndexed();
      const bp = base.attributes.position;
      const bn = base.attributes.normal;
      const pos: number[] = [];
      const nor: number[] = [];
      const M = new T.Matrix4();
      const Rv = new T.Matrix4().makeRotationZ(vinkel); // skovlens vinkel mod aksen
      const N = new T.Matrix3();
      const p = new T.Vector3();
      const n = new T.Vector3();
      for (let k = 0; k < antal; k++) {
        const a = (k * 2 * Math.PI) / antal;
        const er = new T.Vector3(0, Math.cos(a), Math.sin(a));
        const et = new T.Vector3(0, -Math.sin(a), Math.cos(a));
        M.makeBasis(new T.Vector3(1, 0, 0), et, er).setPosition(mm(X(xpx)), 0, 0).multiply(Rv);
        N.getNormalMatrix(M);
        for (let i = 0; i < bp.count; i++) {
          p.fromBufferAttribute(bp, i).applyMatrix4(M);
          n.fromBufferAttribute(bn, i).applyMatrix3(N).normalize();
          pos.push(p.x, p.y, p.z);
          nor.push(n.x, n.y, n.z);
        }
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
      far.add(new T.Mesh(g, mat));
    };
    const statorMat = mr.staalSnit;
    const rotorBlad = mr.roterende.clone() as THREE.MeshStandardMaterial;
    rotorBlad.color.setHex(0xf2b48f);
    const varmBlad = mr.roterende.clone() as THREE.MeshStandardMaterial;
    varmBlad.color.setHex(0xe0c090); // turbinernes skovle
    // Arbejdsturbinens rotor i en mørkere orange end gasgeneratorens, så de to aksler kan skelnes
    const atRot = mr.roterende.clone() as THREE.MeshStandardMaterial;
    atRot.color.setHex(0xb8683a);
    const atHel = m.roterendeHel.clone() as THREE.MeshStandardMaterial;
    atHel.color.setHex(0xb8683a);

    // ---- Gasgeneratorens rotor (drejer) og arbejdsturbinens rotor (drejer langsommere) ----
    const gg = new T.Group();
    const at = new T.Group();
    gruppe.add(gg, at);
    // Kompressorens tromle: en skal under skovlene og en skive for hvert trin
    const xK0 = 600;
    const xK1 = 980;
    const dK = (xK1 - xK0) / TRIN_K; // en løbeskovl og en ledeskovl pr. trin
    const nav: [number, number][] = [];
    for (let x = xK0 - 10; x <= xK1 + 5; x += 10) nav.push([x, lerp(KOMP, x, 1)]);
    omX(P([...nav.map(([x, r]) => [x, r] as [number, number]), ...[...nav].reverse().map(([x, r]) => [x, r - 7] as [number, number])]), mr.roterende, null, gg);
    for (let i = 0; i < TRIN_K; i++) {
      const x = xK0 + (i + 0.3) * dK;
      const rn = lerp(KOMP, x, 1);
      omX(P([[x - 3, 32], [x + 3, 32], [x + 3, rn - 6], [x - 3, rn - 6]]), mr.roterende, null, gg);
      const rs = lerp(KOMP, x, 2);
      række(x, rn, rs - 2, dK * 0.38, 38 + 2 * i, -0.75, 1.2, 1.4, rotorBlad, gg);
    }
    // Akslen fra det forreste leje til højtryksturbinen, keglen fra kompressoren og højtryksturbinens skiver
    omX(P([[560, 0], [560, 30], [1100, 30], [1100, 0]]), m.roterendeHel, null, gg);
    omX(P([[xK1, 128], [xK1 + 6, 128], [1110, 46], [1104, 40]]), mr.roterende, null, gg);
    omX(P([[1100, 40], [1110, 40], [1110, 58], [1100, 58]]), mr.roterende, null, gg);
    omX(P([[1104, 52], [1390, 52], [1390, 60], [1104, 60]]), mr.roterende, null, gg);
    const hptX = [1402, 1434];
    for (const x of hptX) {
      omX(P([[x - 8, 40], [x + 8, 40], [x + 5, 70], [x + 4, 118], [x + 7, 123], [x - 7, 123], [x - 4, 118], [x - 5, 70]]), mr.roterende, null, gg);
      række(x, 123, lerp(HPT, x, 2) - 2, 13, 70, 0.9, 3, 4, varmBlad, gg);
    }
    omX(P([[1395, 30], [1460, 30], [1460, 40], [1395, 40]]), m.roterendeHel, null, gg);
    // Arbejdsturbinen: seks skiver på en kegle og akslen bagud gennem udstødet til koblingen
    const atX0 = 1620;
    const atX1 = 1840;
    const dA = (atX1 - atX0) / (TRIN_AT - 0.5);
    for (let i = 0; i < TRIN_AT; i++) {
      const x = atX0 + (i + 0.5) * dA;
      const rn = lerp(AT, x, 1);
      omX(P([[x - 5, 70], [x + 5, 70], [x + 3, rn - 18], [x + 6, rn], [x - 6, rn], [x - 3, rn - 18]]), atRot, null, at);
      række(x, rn, lerp(AT, x, 2) - 3, 16, 90 - 4 * i, 0.8, 2.6, 3, varmBlad, at);
    }
    omX(P([[atX0 + 0.5 * dA, 150], [atX0 + 0.5 * dA + 8, 150], [atX1 - 0.5 * dA + 8, 95], [atX1 - 0.5 * dA, 95]]), atRot, null, at); // keglen, der binder skiverne sammen
    omX(P([[1600, 0], [1600, 34], [2860, 34], [2860, 0]]), atHel, null, at); // akslen
    omX(P([[2770, 34], [2770, 70], [2800, 70], [2800, 34]]), atHel, null, at); // koblingens flange

    // ---- Faste dele: ledeskovle, huse, rammer, brændkammer, lejer ----
    for (let i = 0; i <= TRIN_K; i++) {
      const x = xK0 + (i - 0.2) * dK;
      const rn = lerp(KOMP, x, 1);
      række(x, rn + 1, lerp(KOMP, x, 2), dK * 0.35, 44 + 2 * i, 0.6, 1.0, 1.2, statorMat, gruppe);
    }
    // Kompressorhuset: indersiden følger skovlespidserne; flanger ved forreste ramme og bagrammen
    const hus: [number, number][] = [];
    for (let x = 585; x <= 990; x += 15) hus.push([x, lerp(KOMP, x, 2) + 1]);
    omX(P([...hus, [990, lerp(KOMP, 990, 2) + 16], ...[...hus].reverse().map(([x, r]) => [x, r + 13] as [number, number])]), m.hus);
    // Ringe og arme til de variable ledeskovle (de forreste syv rækker)
    for (let i = 0; i < 7; i++) {
      const x = xK0 + (i - 0.2) * dK;
      const r = lerp(KOMP, x, 2) + 22;
      omX(P([[x - 2, r - 2], [x + 2, r - 2], [x + 2, r + 2], [x - 2, r + 2]]), m.staal);
    }
    // Indløbstragten og centerlegemet
    const tragt: [number, number][] = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      tragt.push([280 + 300 * t + 10 * Math.sin(Math.PI * t), 340 - 168 * Math.sin((Math.PI / 2) * Math.pow(t, 0.55))]);
    }
    omX(P([[262, 352], [270, 362], ...tragt, [585, 184], ...[...tragt].reverse().map(([x, r]) => [x + 4, r + 10] as [number, number]), [264, 340]]), m.hus);
    const næse: [number, number][] = [];
    for (let i = 0; i <= 16; i++) {
      const v = (i / 16) * (Math.PI / 2);
      næse.push([440 - 160 * Math.cos(v), 84 * Math.sin(v)]);
    }
    omX(P([...næse, [585, 84], [585, 0]]), m.hus);
    // Forreste ramme med stivere mellem centerlegemet og huset
    const stivere = (x0: number, x1: number, rInd: number, rUd: number, antal: number, tyk: number, mat: THREE.Material) => {
      for (let k = 0; k < antal; k++) {
        const a = -Math.PI / 2 + ((k + 0.5) * 2 * Math.PI) / antal; // verdensvinkel fra +y; kun dem i den bageste halvdel ses
        if (Math.sin(a) > 0.05) continue;
        const me = new T.Mesh(new T.BoxGeometry(mm(R(x1 - x0) * 1), mm(tyk), mm(R(rUd - rInd))), mat);
        const rm = R((rInd + rUd) / 2);
        me.position.set(mm(X((x0 + x1) / 2)), mm(rm * Math.cos(a)), mm(rm * Math.sin(a)));
        me.rotation.set(a - Math.PI / 2, 0, 0);
        gruppe.add(me);
      }
    };
    stivere(540, 580, 84, 172, 8, 30, m.hus);
    // Kompressorens bagramme med diffusor og stivere, brændkammerets hus
    omX(P([[990, 166], [1080, 166], [1100, 215], [1390, 222], [1390, 236], [1095, 230], [1070, 180], [990, 180]]), m.hus);
    omX(P([[990, 135], [1060, 140], [1150, 112], [1390, 112], [1390, 104], [1150, 104], [1055, 130], [990, 126]]), m.hus); // indre væg
    stivere(1000, 1050, 140, 162, 10, 22, m.hus);
    // Brændkammeret: indre og ydre foring med kuppel forrest og huller (mørke prikker er ikke tegnet)
    omX(P([[1180, 190], [1385, 176], [1385, 172], [1180, 186]]), m.alu);
    omX(P([[1180, 118], [1385, 124], [1385, 128], [1180, 122]]), m.alu);
    omX(P([[1170, 120], [1180, 118], [1180, 190], [1170, 186], [1165, 160]]), m.alu); // kuplen
    // Brændselsdyserne: rør gennem huset til kuplen (dem i den bageste halvdel)
    for (let k = 0; k < DYSER; k++) {
      const a = ((k + 0.5) * 2 * Math.PI) / DYSER;
      if (Math.sin(a) > -0.02) continue;
      const g = new T.Group();
      g.rotation.x = a - Math.PI / 2;
      const rør = new T.Mesh(new T.CylinderGeometry(mm(14), mm(14), mm(R(240 - 165)), 10), m.staal);
      rør.position.set(mm(X(1172)), 0, mm(R((240 + 165) / 2)));
      rør.rotation.x = Math.PI / 2;
      const spids = new T.Mesh(new T.CylinderGeometry(mm(22), mm(10), mm(40), 12), m.bronze);
      spids.position.set(mm(X(1172) + 20), 0, mm(R(155)));
      spids.rotation.z = Math.PI / 2;
      g.add(rør, spids);
      gruppe.add(g);
    }
    // Højtryksturbinens ledeskovle og hus
    for (const x of [1388, 1420]) række(x, 125, lerp(HPT, x, 2), 12, 46, -0.9, 3, 5, statorMat, gruppe);
    omX(P([[1385, 176], [1455, 184], [1455, 198], [1385, 190]]), m.hus);
    // Mellemrammen: kanalen udad til arbejdsturbinen, stivere og huset
    const mYd: [number, number][] = [];
    const mInd: [number, number][] = [];
    for (let x = 1450; x <= 1600; x += 10) {
      mYd.push([x, lerp(MELLEM, x, 2)]);
      mInd.push([x, lerp(MELLEM, x, 1)]);
    }
    omX(P([...mYd, ...[...mYd].reverse().map(([x, r]) => [x, r + 12] as [number, number])]), m.hus);
    omX(P([...mInd, ...[...mInd].reverse().map(([x, r]) => [x, r - 10] as [number, number])]), m.hus);
    stivere(1490, 1560, 150, 220, 8, 40, m.hus);
    // Arbejdsturbinens ledeskovle og hus
    for (let i = 0; i < TRIN_AT; i++) {
      const x = atX0 + i * dA;
      række(x, lerp(AT, x, 1) + 2, lerp(AT, x, 2), 15, 70 + 4 * i, -0.8, 2.6, 3.5, statorMat, gruppe);
    }
    omX(P([[1600, 282], [1850, 290], [1850, 304], [1600, 296]]), m.hus);
    // Bagrammen og udstødsdiffusoren
    omX(P([[1850, 292], [1990, 294], [2200, 330], [2200, 344], [1990, 308], [1850, 306]]), m.hus);
    omX(P([[1850, 156], [1990, 152], [2200, 130], [2200, 120], [1990, 142], [1850, 146]]), m.hus);
    stivere(1900, 1980, 152, 293, 8, 60, m.hus);
    // Udstødskollektoren: en kasse med afgang opad og en tunnel til akslen (bageste halvdel)
    // Kollektoren er delvis gennemsigtig, så den ikke skjuler akslen og gassen
    const kolMat = m.hus.clone() as THREE.MeshStandardMaterial;
    kolMat.transparent = true;
    kolMat.opacity = 0.2;
    kolMat.depthWrite = false;
    const kantMat = new T.LineBasicMaterial({ color: 0xc9ced6, transparent: true, opacity: 0.7 });
    const kas = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material) => {
      const geo = new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0));
      const me = new T.Mesh(geo, mat);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      if (mat === kolMat) me.add(new T.LineSegments(new T.EdgesGeometry(geo), kantMat)); // kollektorens kanter
      gruppe.add(me);
    };
    const kx0 = X(2200);
    const kx1 = X(2740);
    const ky0 = -R(440);
    const ky1 = R(460);
    const kz = R(420);
    kas(kx0, kx1, ky0, ky0 + 20, -kz, 0, kolMat); // bund
    kas(kx0, kx1, ky0, ky1, -kz - 20, -kz, kolMat); // bagvæg
    // forvæggen med hul til diffusoren og bagvæggen med hul til akseltunnelen
    const plade = (x: number, rHul: number) => {
      const f = new T.Shape([new T.Vector2(0, mm(ky0)), new T.Vector2(mm(-kz), mm(ky0)), new T.Vector2(mm(-kz), mm(ky1)), new T.Vector2(0, mm(ky1)), new T.Vector2(0, mm(rHul))]);
      f.absarc(0, 0, mm(rHul), Math.PI / 2, -Math.PI / 2, false);
      const geo = new T.ExtrudeGeometry(modUret(T, f, 32), { depth: mm(20), bevelEnabled: false, curveSegments: 32 });
      const me = new T.Mesh(geo, kolMat);
      me.add(new T.LineSegments(new T.EdgesGeometry(geo, 30), kantMat));
      me.userData.åben = true; // gennemsigtig: ingen snitflade
      me.rotation.y = -Math.PI / 2; // formens x → verdens −z (bagud), ekstruderingen → verdens −x
      me.position.x = mm(x);
      gruppe.add(me);
    };
    plade(kx0, R(344));
    plade(kx1 + 20, R(80));
    omX(P([[2200, 80], [2760, 80], [2760, 92], [2200, 92]]), m.fod); // akseltunnelen
    // Lejer: ét i forreste ramme, ét i bagrammen til kompressoren, ét i mellemrammen og ét i bagrammen
    for (const [x, r] of [[575, 30], [1080, 30], [1465, 30], [1610, 34], [1960, 34]] as [number, number][]) {
      omX(P([[x - 10, r], [x + 10, r], [x + 10, r + 16], [x - 10, r + 16]]), m.leje);
      omX(P([[x - 14, r + 16], [x + 14, r + 16], [x + 14, r + 26], [x - 14, r + 26]]), m.staal);
    }
    // Lejehusenes forbindelse til rammerne
    omX(P([[560, 56], [590, 56], [590, 84], [560, 84]]), m.hus);
    omX(P([[1070, 56], [1095, 56], [1095, 104], [1070, 104]]), m.hus);
    omX(P([[1455, 56], [1620, 64], [1620, 72], [1455, 64]]), m.hus);
    omX(P([[1950, 60], [1970, 60], [1970, 146], [1950, 146]]), m.hus);
    // Hjælpegearkassen under kompressoren med den radiale drivaksel
    const gear = new T.Mesh(new T.BoxGeometry(mm(R(220)), mm(R(70)), mm(R(90))), m.alu);
    gear.position.set(mm(X(570)), -mm(R(250)), -mm(R(45)));
    gruppe.add(gear);
    const drivR = new T.Mesh(new T.CylinderGeometry(mm(30), mm(30), mm(R(215 - 90)), 16), m.hus);
    drivR.position.set(mm(X(560)), -mm(R((215 + 90) / 2)), -mm(R(20)));
    gruppe.add(drivR);
    // Ophæng og bundramme
    kas(X(240), X(2740), ky0 - 60, ky0, -240, 0, m.fod); // bundrammen under ophængene
    kas(X(560), X(600), ky0, -R(190), -220, -20, m.fod);
    kas(X(1920), X(1960), ky0, -R(300), -220, -20, m.fod);

    // ---- Strømmen (laget tryk): ind gennem tragten, kompressoren, brændkammeret, turbinerne og op i kollektoren ----
    const ved = (px: number, r: number, a: number) => [mm(X(px)), mm(R(r) * Math.cos(a)), mm(R(r) * Math.sin(a))] as [number, number, number];
    const midt = (t: [number, number, number][], x: number) => (lerp(t, x, 1) + lerp(t, x, 2)) / 2;
    const bane = (a: number): [number, number, number][] => {
      const b: [number, number, number][] = [ved(150, 300, a), ved(300, 250, a), ved(480, 140, a)];
      for (let x = 600; x <= 980; x += 40) b.push(ved(x, midt(KOMP, x), a));
      b.push(ved(1060, 150, a), ved(1200, 155, a), ved(1300, 150, a), ved(1380, 150, a));
      for (let x = 1400; x <= 1600; x += 40) b.push(ved(x, x < 1450 ? midt(HPT, x) : midt(MELLEM, x), a));
      for (let x = 1640; x <= 1840; x += 50) b.push(ved(x, midt(AT, x), a));
      b.push(ved(1950, 225, a), ved(2150, 260, a), ved(2350, 320, a));
      // i kollektoren op til afgangen; gassen fra den nederste halvdel går op bag akseltunnelen
      if (Math.cos(a) < 0) b.push([mm(X(2450)), mm(-R(200)), mm(-R(330))], [mm(X(2470)), 0, mm(-R(370))]);
      b.push([mm(X(2470)), mm(R(380)), mm(-R(300))], [mm(X(2470)), mm(R(470)), mm(-R(300))]);
      return b;
    };
    const baner = [bane(0.05), bane(Math.PI - 0.05)]; // lige foran snittet, så skovlerækkerne ikke skjuler strømmen
    const strøm = strømbånd(T, baner, { start: TRYKFARVER.lav, midt: TRYKFARVER.høj, slut: TRYKFARVER.lav, midtVed: 0.42, radius: mm(65), fart: 0.25, antal: 36, opacitet: 0.95 });
    gruppe.add(strøm.gruppe);

    const v = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z)).add(gruppe.position);
    const vP = (px: number, r: number, a = 0) => v(X(px), R(r) * Math.cos(a), R(r) * Math.sin(a));
    return {
      gruppe,
      ankre: {
        gt_indlob: vP(300, 330),
        gt_forramme: vP(560, 130, Math.PI + 0.2),
        gt_komp: vP(760, 125, Math.PI + 0.1),
        gt_vsv: vP(640, 185),
        gt_komphus: vP(880, 160),
        gt_crf: vP(1030, 172, Math.PI),
        gt_braend: vP(1280, 182),
        gt_dyse: vP(1172, 200, -0.314),
        gt_hpt: vP(1418, 150, -0.1),
        gt_tmf: vP(1520, 236),
        gt_at: vP(1740, 230, -0.1),
        gt_trf: vP(1920, 300),
        gt_udstod: v(X(2600), R(300), -R(420)),
        gt_ggaksel: vP(1250, 56),
        gt_ataksel: vP(2350, 34),
        gt_leje: vP(1080, 46),
        gt_gear: v(X(570), -R(250), 0),
        gt_ophaeng: v(X(1940), -R(380), -20),
        gt_luft: vP(480, 140, Math.PI + 0.12),
        gt_forbr: vP(1300, 150, -0.1),
        gt_ud: vP(2150, 260, -0.1),
        gt_gg: vP(900, 140, Math.PI),
        gt_fri: vP(1680, 240, -0.2),
        gt_effekt: vP(2700, 34),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [1.75, 1.35, 5.9], mål: [0.05, -0.05, -0.25] },
      opdater(t) {
        // Arbejdsturbinen med uret set bagfra (GE): om x med faldende vinkel; gasgeneratoren samme vej
        gg.rotation.x = -((OMEGA_GG * t) % (2 * Math.PI));
        at.rotation.x = -((OMEGA_AT * t) % (2 * Math.PI));
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

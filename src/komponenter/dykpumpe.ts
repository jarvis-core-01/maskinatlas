// Dykpumpe til spildevand Grundfos SL1.50.65.22.2 (S-tube-løbehjul, frit kuglegennemløb, motor over pumpen), tegnet
// efter Grundfos' datablad "SL1, SLV pumps, 1.1 to 11 kW, 50 Hz": målene for fritstående opstilling (s. 92), typenøglen
// (s. 8) og snittegningen med positionslisten (s. 18 og 24). Løbehjulets, motorens og oliekammerets mål står ikke i
// databladet og er tegnet efter snittegningen; det står i kilde.antaget.
// Pumpens akse er lodret (y). y = 0 er indløbets underside; trykstudsen vender mod −x. Forsiden (z > 0) er skåret væk.
import type * as THREE from 'three';
import { drej, kugleleje, materialer, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (SL1.50.65.22.2, fritstående uden ringfod). Mål i mm.
const A = 641; // samlet højde (A)
const C = 366; // trykflangen → husets bagkant (C)
const E = 216; // trykflangen → pumpens akse (E)
const H = 69; // gulvet → trykstudsens akse (H)
const FRI = 50; // frit kuglegennemløb (typenøglen)
const DN = 65; // ind- og udløb (DN 65)
const HULKREDS = 145; // flangernes hulkreds (Dc10, Dc02)
const HUL = 18; // trykflangens huller (4 × Ø18)

// Antaget (efter snittegningen)
const R_HUS = C - E; // volutten, regnet ud fra C og E (rund, ikke spiral)
const R_HJUL = 85;
const R_ØJE = DN / 2;
const R_AKSEL = 15;
const FLANGE = 136; // trykflangens side (kvadratisk, så den kan stå over gulvet)
const Y_DÆK = 140; // pumpehusets top / oliekammerets bund
const Y_MOTOR = 230; // statorhusets bund
const Y_TOP = 515; // statorhusets top
const Y_K0 = 47; // løbehjulets kanal: bund
const Y_K1 = Y_K0 + FRI + 7; // og top (kanalen skal være større end det frie gennemløb)

export const dykpumpe: Komponent = {
  id: 'dykpumpe',
  titel: 'Dykpumpe',
  beskrivelse: 'Dykpumpe til spildevand skåret op: et løbehjul med én lang kanal, så klude og faste stoffer kan komme igennem, et oliekammer med akseltætning mellem pumpen og motoren og en tør motor, der er tæt mod vandet.',
  fag: 'Centrifugalpumper',
  kilde: {
    titel: 'SL1, SLV pumps, 1.1 to 11 kW, 50 Hz (data booklet)',
    udgiver: 'Grundfos',
    udgave: '2017-11',
    url: 'https://api.grundfos.com/literature/Grundfosliterature-1584702.pdf',
    model: 'SL1.50.65.22.2, fritstående opstilling uden ringfod',
    maal: [
      'Pumpens samlede højde og trykstudsens afstand fra aksen og fra gulvet',
      'Husets udstrækning bagud fra aksen',
      'Ind- og udløbets størrelse og flangernes hulkreds og huller',
      'Det frie kuglegennemløb, som det står i typenøglen',
    ],
    antaget: [
      'Volutten er tegnet rund med husets mål bagud; i pumpen er den en spiral, der vokser hen mod trykstudsen',
      'Løbehjulet er vist med to skiver og én krum skovl; det rigtige S-tube-hjul er et lukket, krumt rør',
      'Motorens, oliekammerets, lejernes og akseltætningens størrelse og højder er tegnet efter snittegningens forhold',
      'Trykflangens ydre form (kvadratisk med fire huller) er antaget',
    ],
    stykliste: 'Snittegningen og positionslisten i databladet (fig. 6 og materialelisten)',
  },
  dele: [
    { navn: 'Pumpehus', label: 'dp_hus' },
    { navn: 'Løbehjul (S-tube)', label: 'dp_hjul' },
    { navn: 'Slidring', label: 'dp_slid' },
    { navn: 'Akseltætning', label: 'dp_taet' },
    { navn: 'Oliekammer', label: 'dp_olie' },
    { navn: 'Spændebånd', label: 'dp_spaend' },
    { navn: 'Stator', label: 'dp_stator' },
    { navn: 'Aksel med rotor', label: 'dp_rotor' },
  ],
  labels: [
    { id: 'dp_hus', lag: 'dele', gruppe: 'Pumpe', navn: 'Pumpehus', def: 'Huset af støbejern samler vandet fra løbehjulet i volutten og leder det ud til trykstudsen. Pumpen står på indløbet i bunden og suger direkte fra bunden af brønden.' },
    { id: 'dp_hjul', lag: 'dele', gruppe: 'Pumpe', navn: 'Løbehjul', def: 'Løbehjulet har én lang, krum kanal i stedet for mange skovle. Så kan klude, fibre og faste stoffer komme igennem uden at sætte sig fast, og pumpen stopper sjældnere.' },
    { id: 'dp_slid', lag: 'dele', gruppe: 'Pumpe', navn: 'Slidring', def: 'En ring af rustfrit stål ved løbehjulets indløb. Spalten mellem ringen og hjulet skal være lille, ellers løber vandet rundt fra tryksiden til sugesiden, og ydelsen falder. Ringen kan skiftes, når den er slidt.' },
    { id: 'dp_tryk', lag: 'dele', gruppe: 'Pumpe', navn: 'Trykstuds', def: 'Her tilsluttes trykrøret. I en pumpebrønd sidder pumpen normalt på en koblingsfod, så den kan hejses op langs styrerør og sættes ned igen uden at løsne røret.' },
    { id: 'dp_taet', lag: 'dele', gruppe: 'Pumpe', navn: 'Akseltætning', def: 'To glideringstætninger på akslen: den nederste mod vandet har ringe af siliciumkarbid, den øverste i olien har en ring af kul mod en af keramik. Lækker den nederste, kommer der vand i olien; det opdages ved olieskift eller med en fugtføler, før vandet når motoren.' },
    { id: 'dp_olie', lag: 'dele', gruppe: 'Pumpe', navn: 'Oliekammer', def: 'Kammeret mellem pumpen og motoren er fyldt med olie. Olien smører og køler akseltætningen og er en ekstra barriere, så vandet ikke kan løbe direkte ind i motoren.' },
    { id: 'dp_spaend', lag: 'dele', gruppe: 'Motor', navn: 'Spændebånd', def: 'Et bånd af rustfrit stål holder motordelen fast på pumpehuset. Løsnes det, kan motoren med løbehjulet løftes af, uden at pumpehuset tages fra røret.' },
    { id: 'dp_stator', lag: 'dele', gruppe: 'Motor', navn: 'Stator', def: 'Statoren med viklingerne laver det roterende magnetfelt. Motoren er tør indvendigt og køles af det vand, der står omkring huset, så den skal være dækket af vand, når den kører længe.' },
    { id: 'dp_rotor', lag: 'dele', gruppe: 'Motor', navn: 'Aksel med rotor', def: 'Rotoren sidder på akslen, der går gennem oliekammeret ned til løbehjulet. Akslen er af rustfrit stål, hvor den er i kontakt med vand og olie.' },
    { id: 'dp_leje', lag: 'dele', gruppe: 'Motor', navn: 'Lejer', def: 'Et kugleleje i hver ende af motoren bærer akslen. Det nederste tager også den aksiale kraft fra løbehjulet. Lejerne er smurt for livstid.' },
    { id: 'dp_kabel', lag: 'dele', gruppe: 'Motor', navn: 'Kabel og indføring', def: 'Kablet føres ind gennem en tæt indføring med stik. Kablet må aldrig bruges til at løfte pumpen.' },
    { id: 'dp_boejle', lag: 'dele', gruppe: 'Motor', navn: 'Løftebøjle', def: 'Pumpen hejses op og ned i brønden med en kæde i bøjlen, langs styrerørene til koblingsfoden.' },
    { id: 'flow', lag: 'tryk', begreb: 'flow' },
    { id: 'loftehojde', lag: 'tryk', begreb: 'loftehojde' },
    { id: 'dp_fri', lag: 'tryk', navn: 'Frit kuglegennemløb', def: 'Den største kugle, der kan komme gennem pumpen fra indløbet til trykstudsen. Til spildevand vælges et stort gennemløb, så faste stoffer ikke sætter sig fast. Tallet står i pumpens typebetegnelse.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 350; // 1 enhed = 350 mm
    const FOR: Kile = [Math.PI, 2 * Math.PI]; // med lodret akse: fjerner z > 0
    const gruppe = new T.Group();
    // Drejede dele om pumpens lodrette akse
    const lod = new T.Group();
    lod.rotation.x = -Math.PI / 2; // lokal z → verdens y; lokal y → verdens −z
    gruppe.add(lod);
    const dr = (pkt: [number, number][], mat: THREE.Material, kile: Kile | undefined = FOR) =>
      drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, kile ? { kile } : {});

    // Pumpehuset med indløb, volut og flange til motordelen. Kilen er lidt større end snittet på trykstudsens side,
    // så huset er åbent ind til studsen.
    const åbning = Math.asin(42 / (R_HUS - 8));
    const hus = dr([
      [R_ØJE, 0], [85, 0], [85, 14], [62, 14], [62, 20], [R_HUS - 20, 20], [R_HUS - 2, 40], [R_HUS, H], [R_HUS - 2, 100], [R_HUS - 20, 122],
      [R_HUS - 20, Y_DÆK], [105, Y_DÆK], [105, 124], [R_HUS - 28, 112], [R_HUS - 12, 98], [R_HUS - 10, H], [R_HUS - 12, 45], [R_HUS - 28, 30], [R_ØJE + 6, 30], [R_ØJE, 26],
    ], m.hus, [Math.PI - åbning, 2 * Math.PI]);
    // Slidring ved indløbet
    const slid = dr([[R_ØJE, 26], [R_ØJE + 6, 26], [R_ØJE + 6, 36], [R_ØJE, 36]], m.staalSnit);
    // Løbehjulet: forreste skive med øjet, bageste skive med navet (drejet, står stille) og den krumme skovl (drejer)
    const skiver = new T.Group();
    skiver.add(dr([[R_ØJE + 1, 36], [R_ØJE + 6, 36], [R_HJUL, 44], [R_HJUL, 50], [R_ØJE + 6, 44], [R_ØJE + 1, 44]], m.roterende));
    skiver.add(dr([[R_AKSEL, Y_K1 - 4], [R_HJUL, Y_K1], [R_HJUL, Y_K1 + 6], [30, Y_K1 + 8], [30, 128], [R_AKSEL, 128]], m.roterende));
    const skovlForm = new T.Shape();
    const nS = 40;
    const midt = (i: number) => {
      const φ = (i / nS) * 1.5 * Math.PI;
      return { φ, r: R_ØJE + 4 + (R_HJUL - R_ØJE - 9) * (i / nS) };
    };
    for (let i = 0; i <= nS; i++) {
      const { φ, r } = midt(i);
      const p = [mm((r + 4.5) * Math.cos(φ)), -mm((r + 4.5) * Math.sin(φ))];
      if (i === 0) skovlForm.moveTo(p[0], p[1]);
      else skovlForm.lineTo(p[0], p[1]);
    }
    for (let i = nS; i >= 0; i--) {
      const { φ, r } = midt(i);
      skovlForm.lineTo(mm((r - 4.5) * Math.cos(φ)), -mm((r - 4.5) * Math.sin(φ)));
    }
    const skovl = new T.Mesh(new T.ExtrudeGeometry(skovlForm, { depth: mm(Y_K1 - Y_K0), bevelEnabled: false, curveSegments: 8 }), m.roterende);
    skovl.rotation.x = -Math.PI / 2; // formens y → verdens −z, ekstrudering → verdens y
    skovl.position.y = mm(Y_K0);
    const hjul = new T.Group();
    hjul.add(skovl);

    // Trykstudsen: et rør ud til en kvadratisk flange med fire huller
    const vandret = new T.Group();
    vandret.rotation.y = Math.PI / 2; // lokal z → verdens x
    vandret.position.y = mm(H);
    vandret.add(drej(T, ([[R_ØJE, -E + 16], [42, -E + 16], [42, -R_HUS + 12], [R_ØJE, -R_HUS + 12]] as [number, number][]).map(([r, x]) => [mm(r), mm(x)] as [number, number]), m.hus, { kile: [Math.PI / 2, (3 * Math.PI) / 2] }));
    const fl = new T.Shape();
    const s = FLANGE / 2;
    const rk = 14;
    fl.moveTo(mm(-s + rk), mm(-s));
    fl.lineTo(mm(s - rk), mm(-s));
    fl.absarc(mm(s - rk), mm(-s + rk), mm(rk), -Math.PI / 2, 0, false);
    fl.lineTo(mm(s), mm(s - rk));
    fl.absarc(mm(s - rk), mm(s - rk), mm(rk), 0, Math.PI / 2, false);
    fl.lineTo(mm(-s + rk), mm(s));
    fl.absarc(mm(-s + rk), mm(s - rk), mm(rk), Math.PI / 2, Math.PI, false);
    fl.lineTo(mm(-s), mm(-s + rk));
    fl.absarc(mm(-s + rk), mm(-s + rk), mm(rk), Math.PI, 1.5 * Math.PI, false);
    fl.holes.push(new T.Path().absarc(0, 0, mm(R_ØJE), 0, 2 * Math.PI, true));
    const hk = HULKREDS / 2 / Math.SQRT2;
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) fl.holes.push(new T.Path().absarc(mm(a * hk), mm(b * hk), mm(HUL / 2), 0, 2 * Math.PI, true));
    const flange = new T.Mesh(new T.ExtrudeGeometry(fl, { depth: mm(16), bevelEnabled: false, curveSegments: 24 }), m.hus);
    flange.rotation.y = Math.PI / 2; // formens x → verdens −z, ekstrudering → verdens x
    flange.position.set(mm(-E), mm(H), 0);

    // Dæksel over pumpen (bund i oliekammeret), oliekammer med olie og akseltætning, spændebånd
    const dæksel = dr([[R_AKSEL + 3, Y_DÆK], [R_HUS - 20, Y_DÆK], [R_HUS - 20, Y_DÆK + 16], [R_AKSEL + 3, Y_DÆK + 16]], m.hus);
    const kammer = dr([[R_HUS - 32, Y_DÆK + 16], [R_HUS - 20, Y_DÆK + 16], [R_HUS - 20, Y_MOTOR], [R_HUS - 32, Y_MOTOR]], m.hus);
    const loft = dr([[R_AKSEL + 3, Y_MOTOR - 10], [R_HUS - 32, Y_MOTOR - 10], [R_HUS - 32, Y_MOTOR], [R_AKSEL + 3, Y_MOTOR]], m.hus);
    const olie = dr([[R_AKSEL + 16, Y_DÆK + 16], [R_HUS - 32, Y_DÆK + 16], [R_HUS - 32, Y_MOTOR - 10], [R_AKSEL + 16, Y_MOTOR - 10]], m.olie);
    const tæt = new T.Group();
    tæt.add(dr([[R_AKSEL + 2, Y_DÆK + 16], [30, Y_DÆK + 16], [30, Y_DÆK + 24], [R_AKSEL + 2, Y_DÆK + 24]], m.keramik));
    tæt.add(dr([[R_AKSEL + 0.5, Y_DÆK + 24], [28, Y_DÆK + 24], [28, Y_DÆK + 32], [R_AKSEL + 0.5, Y_DÆK + 32]], m.keramik));
    tæt.add(dr([[R_AKSEL + 3, Y_DÆK + 32], [26, Y_DÆK + 32], [26, Y_DÆK + 52], [R_AKSEL + 3, Y_DÆK + 52]], m.fjeder));
    const bånd = dr([[R_HUS - 20, Y_DÆK - 12], [R_HUS - 12, Y_DÆK - 12], [R_HUS - 12, Y_DÆK + 12], [R_HUS - 20, Y_DÆK + 12]], m.staalSnit);

    // Motor: statorhus, stator, rotor på akslen, to kuglelejer og et toplåg med lejehus
    const statorhus = dr([
      [R_HUS - 32, Y_MOTOR], [R_HUS - 22, Y_MOTOR], [R_HUS - 22, 320], [112, 480], [96, Y_TOP - 10], [96, Y_TOP], [40, Y_TOP], [40, Y_TOP - 10], [86, Y_TOP - 12], [102, 478], [R_HUS - 32, 320],
    ], m.hus);
    const toplåg = dr([[26, Y_TOP - 45], [40, Y_TOP - 45], [40, Y_TOP], [26, Y_TOP]], m.hus);
    const stator = dr([[60, 290], [R_HUS - 32, 290], [R_HUS - 32, 330], [104, 430], [60, 430]], m.kul);
    const rotor = dr([[R_AKSEL, 295], [56, 295], [56, 425], [R_AKSEL, 425]], m.lejeSnit);
    const aksel = dr([[0.01, Y_K1 - 4], [R_AKSEL, Y_K1 - 4], [R_AKSEL, Y_TOP - 20], [0.01, Y_TOP - 20]], m.staal);
    const lejer = new T.Group();
    lejer.add(kugleleje(T, m, { d: mm(2 * R_AKSEL), D: mm(72), B: mm(19), zMidt: mm(Y_MOTOR + 12), kile: FOR }).gruppe);
    lejer.add(kugleleje(T, m, { d: mm(2 * R_AKSEL), D: mm(52), B: mm(15), zMidt: mm(Y_TOP - 30), kile: FOR }).gruppe);
    const lejehus = dr([[36, Y_MOTOR], [46, Y_MOTOR], [46, Y_MOTOR + 26], [36, Y_MOTOR + 26]], m.hus);
    lod.add(hus, slid, skiver, dæksel, kammer, loft, olie, tæt, bånd, statorhus, toplåg, stator, rotor, aksel, lejer, lejehus);
    gruppe.add(hjul, vandret, flange);

    // Kabelindføring på siden og løftebøjlen på toppen (begge skåret midt igennem)
    const kabel = new T.Group();
    kabel.position.x = mm(-118);
    const kabelLod = new T.Group();
    kabelLod.rotation.x = -Math.PI / 2;
    kabelLod.add(drej(T, ([[0.01, 400], [20, 400], [20, 470], [0.01, 470]] as [number, number][]).map(([r, y]) => [mm(r), mm(y)] as [number, number]), m.hus, { kile: FOR }));
    kabelLod.add(drej(T, ([[0.01, 470], [8, 470], [8, 570], [0.01, 570]] as [number, number][]).map(([r, y]) => [mm(r), mm(y)] as [number, number]), m.gummi, { kile: FOR }));
    kabel.add(kabelLod);
    const bue = new T.Shape();
    const n = 32;
    for (let i = 0; i <= n; i++) {
      const v = (i / n) * Math.PI;
      const p = [mm(-70 * Math.cos(v)), mm(Y_TOP - 5 + (A - Y_TOP + 5) * Math.sin(v))];
      if (i === 0) bue.moveTo(p[0], p[1]);
      else bue.lineTo(p[0], p[1]);
    }
    for (let i = n; i >= 0; i--) {
      const v = (i / n) * Math.PI;
      bue.lineTo(mm(-52 * Math.cos(v)), mm(Y_TOP - 5 + (A - Y_TOP - 13) * Math.sin(v)));
    }
    const bøjle = new T.Mesh(new T.ExtrudeGeometry(bue, { depth: mm(22), bevelEnabled: false }), m.hus);
    bøjle.position.z = mm(-11);
    gruppe.add(kabel, bøjle);

    // Vandet: op gennem indløbet, ud gennem løbehjulets kanal, rundt i volutten bagved og ud gennem trykstudsen
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const vand = [-12, 12].map((dy) =>
      P([[0, -90, 0], [0, 10, -4], [8, 45 + dy * 0.5, -14], [55, 72 + dy, -50], [R_HUS - 25, H + dy, -40], [95, H + dy, -95], [10, H + dy, -(R_HUS - 22)], [-95, H + dy, -95], [-(R_HUS - 15), H + dy, -20], [-E + 20, H + dy * 0.6, -4], [-E - 90, H + dy * 0.6, 0]]));
    const strøm = strømbånd(T, vand, { start: TRYKFARVER.lav, midt: TRYKFARVER.midt, slut: TRYKFARVER.høj, radius: mm(9), fart: 0.3, antal: 18, opacitet: 0.9 });
    gruppe.add(strøm.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        dp_hus: p(R_HUS - 5, H),
        dp_hjul: p(60, 107),
        dp_slid: p(R_ØJE + 3, 31),
        dp_tryk: p(-E + 8, H + FLANGE / 2 - 8),
        dp_taet: p(24, Y_DÆK + 28),
        dp_olie: p(90, Y_DÆK + 50),
        dp_spaend: p(R_HUS - 16, Y_DÆK),
        dp_stator: p(85, 370),
        dp_rotor: p(36, 360),
        dp_leje: p(23, Y_TOP - 30),
        dp_kabel: p(-118, 455),
        dp_boejle: p(0, A - 9),
        flow: p(-E - 50, H),
        loftehojde: p(-E + 30, H + 20),
        dp_fri: p(8, 45, -14),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [0.6, 1.25, 3.4], mål: [-0.1, 0.9, 0] },
      opdater(t) {
        hjul.rotation.y = t * 3; // samme vej som vandet i volutten; skovlen er krummet bagud
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ud: { punkt: p(-E, H), retning: new T.Vector3(-1, 0, 0), dn: DN },
        ind: { punkt: p(0, 0), retning: new T.Vector3(0, -1, 0), dn: DN },
      },
    };
  },
};

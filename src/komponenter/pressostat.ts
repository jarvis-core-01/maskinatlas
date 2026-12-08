// Pressostat (trykafbryder) Danfoss KP 36, tegnet efter Danfoss' datablad "Pressure switches and thermostats, Type KP"
// (AI209986438809en-000602, 2021.02): målene for KP 35, KP 36 og KP 37 (s. 7) og nøgleskitsen med delene 1–15 (s. 2).
// Delenes størrelse inde i huset er tegnet efter skitsens forhold.
// Huset står lodret med trykstudsen nedad. x mod højre, y op; y = 0 er husets underkant. Forsiden (z > 0) er skåret
// væk, så mekanismen kan ses. Animationen viser trykket i en trykluftbeholder, der stiger, mens kompressoren kører,
// og falder, når luften bruges: kontakten springer om ved udkoblings- og indkoblingstrykket.
import type * as THREE from 'three';
import { drej, fjeder, materialer, sekskant, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (KP 35/36/37). Mål i mm (databladet har tommer: 3,30 × 2,40 × 1,73 og 1,18).
const B = 3.3 * 25.4; // husets bredde
const H = 2.4 * 25.4; // husets højde
const D = 1.73 * 25.4; // husets dybde
const STUDS = 1.18 * 25.4; // trykstudsen under huset
const SEKSKANT = 0.75 * 25.4; // nøglevidde på studsen
const NPT = 13.7 / 2; // 1/4 in NPT, udvendig radius

// Antaget (efter nøgleskitsen)
const X_BÆLG = -20; // bælgens og områdespindlens akse
const X_DIFF = 6; // differensspindlens akse
const X_DREJ = -36; // hovedarmens drejepunkt
const Y_ARM = 27; // hovedarmens underkant
const VÆG = 2;

export const pressostat: Komponent = {
  id: 'pressostat',
  titel: 'Pressostat',
  beskrivelse: 'Trykafbryder skåret op: trykket presser en bælg mod en fjeder, og når trykket når udkoblingstrykket, springer kontakten om og stopper fx en kompressor. Den starter igen, når trykket er faldet med differensen.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'Pressure switches and thermostats, Type KP (data sheet)',
    udgiver: 'Danfoss',
    udgave: 'AI209986438809en-000602 (2021-02)',
    url: 'https://assets.danfoss.com/documents/latest/162335/AI209986438809en-000602.pdf',
    model: 'KP 36 med automatisk tilbagestilling',
    maal: [
      'Husets bredde, højde og dybde for KP 35, KP 36 og KP 37',
      'Trykstudsens længde under huset, nøglevidden og gevindet',
      'Delene og deres placering fra nøgleskitsen (områdespindel, differensspindel, hovedarm, hovedfjeder, differensfjeder, bælg, trykstuds, kontaktsystem, klemmer, kabelindføring og vippe)',
      'At kontakten springer om, og at bælgen kun bevæger sig ved ind- og udkobling',
    ],
    antaget: [
      'Delenes størrelser og hovedarmens drejepunkt er tegnet efter nøgleskitsens forhold',
      'Kontaktsystemet er forenklet til en vippe, en bevægelig kontakt og to faste kontakter',
      'Låget og skalaen på forsiden er skåret væk',
      'Trykket i animationen er et eksempel og ikke et indstillet tryk',
    ],
    stykliste: 'Nøgleskitsen og dellisten (Design and function)',
  },
  dele: [
    { navn: 'Områdespindel', label: 'ps_omraade' },
    { navn: 'Differensspindel', label: 'ps_diff' },
    { navn: 'Hovedarm', label: 'ps_arm' },
    { navn: 'Hovedfjeder', label: 'ps_fjeder' },
    { navn: 'Differensfjeder', label: 'ps_diff' },
    { navn: 'Bælg', label: 'ps_baelg' },
    { navn: 'Trykstuds', label: 'ps_studs' },
    { navn: 'Kontaktsystem', label: 'ps_kontakt' },
    { navn: 'Klemmer', label: 'ps_kontakt' },
    { navn: 'Kabelindføring', label: 'ps_kabel' },
    { navn: 'Vippe', label: 'ps_vippe' },
  ],
  labels: [
    { id: 'ps_studs', lag: 'dele', gruppe: 'Måling', navn: 'Trykstuds', def: 'Pressostaten skrues på trykluftbeholderen eller røret. Trykket går op gennem studsen til bælgen.' },
    { id: 'ps_baelg', lag: 'dele', gruppe: 'Måling', navn: 'Bælg', def: 'En foldet bælg af rustfrit stål. Trykket indeni presser den op mod hovedarmen; jo højere tryk, jo større kraft.' },
    { id: 'ps_arm', lag: 'dele', gruppe: 'Måling', navn: 'Hovedarm', def: 'Armen er klemt mellem bælgen nedefra og hovedfjederen ovenfra. Når bælgens kraft bliver større end fjederens, løfter den armen, og armen slår kontakten om.' },
    { id: 'ps_fjeder', lag: 'dele', gruppe: 'Måling', navn: 'Hovedfjeder', def: 'Fjederen bestemmer, ved hvilket tryk armen løftes. Den spændes med områdespindlen.' },
    { id: 'ps_omraade', lag: 'dele', gruppe: 'Måling', navn: 'Områdespindel', def: 'Med spindlen indstilles trykket, hvor kontakten slår om. Drejer man den i, spændes hovedfjederen, og trykket skal være højere.' },
    { id: 'ps_diff', lag: 'dele', gruppe: 'Måling', navn: 'Differensspindel og -fjeder', def: 'Differensfjederen holder igen, når armen skal tilbage. Med spindlen indstilles, hvor meget trykket skal falde, før kontakten slår tilbage.' },
    { id: 'ps_kontakt', lag: 'dele', gruppe: 'Kontakt', navn: 'Kontaktsystem', def: 'En skiftekontakt med klemmer til kablet. Den bruges til at starte og stoppe en kompressor eller pumpe direkte eller gennem en kontaktor.' },
    { id: 'ps_vippe', lag: 'dele', gruppe: 'Kontakt', navn: 'Vippe', def: 'Vippen giver en springfunktion: kontakten skifter helt og hurtigt i ét spring, så den ikke brænder ved at stå halvt åben.' },
    { id: 'ps_kabel', lag: 'dele', gruppe: 'Kontakt', navn: 'Kabelindføring', def: 'Kablet føres ind i bunden af huset gennem et gevindhul, som en kabelforskruning skrues i.' },
    { id: 'ps_hus', lag: 'dele', gruppe: 'Kontakt', navn: 'Hus', def: 'Huset er lille og kan monteres tæt sammen med andre. Låget med skala er taget af her.' },
    { id: 'ps_ud', lag: 'tryk', navn: 'Udkoblingstryk', def: 'Trykket, hvor kontakten åbner, og kompressoren stopper. Det indstilles med områdespindlen.' },
    { id: 'ps_ind', lag: 'tryk', navn: 'Indkoblingstryk', def: 'Trykket, hvor kontakten lukker igen, og kompressoren starter. Det ligger differensen under udkoblingstrykket.' },
    { id: 'ps_differens', lag: 'tryk', navn: 'Differens', def: 'Forskellen mellem ud- og indkoblingstrykket. En passende stor differens giver færre starter af kompressoren.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 80; // 1 enhed = 80 mm
    const FOR: Kile = [Math.PI, 2 * Math.PI]; // med lodret akse: fjerner z > 0
    const gruppe = new T.Group();
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material) => {
      const g = new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0));
      g.translate(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      return new T.Mesh(g, mat);
    };
    // Lodrette drejede dele om en akse i x
    const lodret = (x: number, pkt: [number, number][], mat: THREE.Material) => {
      const g = new T.Group();
      g.position.x = mm(x);
      const l = new T.Group();
      l.rotation.x = -Math.PI / 2;
      l.add(drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: FOR }));
      g.add(l);
      return g;
    };

    // Huset: et rør med rektangulært tværsnit og bagvæg (låget foran er taget af)
    // Sider og top set forfra (med bundens hjørner); bunden for sig med huller til studsen og kabelindføringen
    const ydre = new T.Shape();
    const rk = 4;
    const x0 = -B / 2;
    const x1 = B / 2;
    const xb = 8; // bundens hjørnestykker
    ydre.moveTo(mm(x0 + xb), 0);
    ydre.lineTo(mm(x0 + rk), 0);
    ydre.quadraticCurveTo(mm(x0), 0, mm(x0), mm(rk));
    ydre.lineTo(mm(x0), mm(H - rk));
    ydre.quadraticCurveTo(mm(x0), mm(H), mm(x0 + rk), mm(H));
    ydre.lineTo(mm(x1 - rk), mm(H));
    ydre.quadraticCurveTo(mm(x1), mm(H), mm(x1), mm(H - rk));
    ydre.lineTo(mm(x1), mm(rk));
    ydre.quadraticCurveTo(mm(x1), 0, mm(x1 - rk), 0);
    ydre.lineTo(mm(x1 - xb), 0);
    ydre.lineTo(mm(x1 - xb), mm(VÆG));
    ydre.lineTo(mm(x1 - VÆG), mm(VÆG));
    ydre.lineTo(mm(x1 - VÆG), mm(H - VÆG));
    ydre.lineTo(mm(x0 + VÆG), mm(H - VÆG));
    ydre.lineTo(mm(x0 + VÆG), mm(VÆG));
    ydre.lineTo(mm(x0 + xb), mm(VÆG));
    ydre.closePath();
    const husGeo = new T.ExtrudeGeometry(ydre, { depth: mm(D - VÆG), bevelEnabled: false, curveSegments: 6 });
    husGeo.translate(0, 0, mm(-D / 2 + VÆG));
    gruppe.add(new T.Mesh(husGeo, m.hus));
    gruppe.add(kasse(x0 + 1, x1 - 1, 1, H - 1, -D / 2, -D / 2 + VÆG, m.hus));
    // Vandret plade i (x, −z) med huller, trukket op langs y fra y0 til y1
    const plade = (xa: number, xc: number, za: number, zc: number, y0: number, y1: number, huller: [number, number][], mat: THREE.Material) => {
      const f = new T.Shape();
      f.moveTo(mm(xa), mm(-zc));
      f.lineTo(mm(xc), mm(-zc));
      f.lineTo(mm(xc), mm(-za));
      f.lineTo(mm(xa), mm(-za));
      f.closePath();
      for (const [x, r] of huller) f.holes.push(new T.Path().absarc(mm(x), 0, mm(r), 0, 2 * Math.PI, true));
      const g = new T.ExtrudeGeometry(f, { depth: mm(y1 - y0), bevelEnabled: false, curveSegments: 24 });
      g.translate(0, 0, mm(y0));
      const gr = new T.Group();
      gr.rotation.x = -Math.PI / 2; // lokal y → verdens −z, lokal z → verdens y
      gr.add(new T.Mesh(g, mat));
      return gr;
    };
    gruppe.add(plade(x0 + xb, x1 - xb, -D / 2 + VÆG, D / 2, 0, VÆG, [[X_BÆLG, 2.5], [24, 5]], m.hus));

    // Trykstuds med sekskant og boring op til bælgen
    gruppe.add(lodret(X_BÆLG, [[2.5, -STUDS], [NPT, -STUDS], [NPT, -STUDS + 16], [2.5, -STUDS + 16]], m.staalSnit));
    const sek = sekskant(T, mm(SEKSKANT / Math.sqrt(3)), mm(-STUDS + 16), 0, m.staalSnit, mm(2.5));
    sek.rotation.x = -Math.PI / 2;
    sek.position.x = mm(X_BÆLG);
    gruppe.add(sek);
    gruppe.add(lodret(X_BÆLG, [[2.5, VÆG], [6, VÆG], [6, 11], [2.5, 11]], m.staalSnit)); // gennemføring over bunden
    // Rammen, bælgen står på
    gruppe.add(plade(x0 + VÆG, -4, -14, 8, 9, 11, [[X_BÆLG, 2.5]], m.staalSnit));

    // Bælgen: foldet rør; dens top følger armen
    const bælg = new T.Group();
    bælg.position.y = mm(11);
    // Hul bælg: ydre folder, låg foroven og indre folder en vægtykkelse inde; åben forneden mod trykket
    const bH = Y_ARM - 4 - 11;
    const folder = 6;
    const q = bH / folder;
    const ydreFold: [number, number][] = [[12, 0]];
    for (let i = 0; i < folder; i++) ydreFold.push([12, i * q + q / 4], [9, i * q + q / 2], [12, i * q + (3 * q) / 4]);
    ydreFold.push([12, bH]);
    const indreFold = ydreFold.filter(([, y]) => y < bH - 1.5).map(([r, y]) => [r - 1.2, y] as [number, number]);
    bælg.add(lodret(X_BÆLG, [...ydreFold, [0.01, bH], [0.01, bH - 1.5], [10.8, bH - 1.5], ...indreFold.reverse()], m.staalSnit));
    gruppe.add(bælg);
    const stød = lodret(X_BÆLG, [[0.01, Y_ARM - 4], [3, Y_ARM - 4], [3, Y_ARM], [0.01, Y_ARM]], m.staalSnit); // trykstift op til armen
    gruppe.add(stød);

    // Hovedarmen drejer om et stift i venstre side
    const arm = new T.Group();
    arm.position.set(mm(X_DREJ), mm(Y_ARM + 1.5), 0);
    const armKrop = kasse(0, 50, -1.5, 1.5, -6, 6, m.staalSnit);
    // Armens opbukkede kant (U-profil), skåret ud om hovedfjederen
    arm.add(armKrop, kasse(0, 6, -1.5, 4, -6, -4.5, m.staalSnit), kasse(26, 50, -1.5, 4, -6, -4.5, m.staalSnit));
    gruppe.add(arm);
    const stift = new T.Mesh(new T.CylinderGeometry(mm(2), mm(2), mm(D / 2 - VÆG + 2), 16), m.staalSnit); // drejestift fra bagvæggen
    stift.rotation.x = Math.PI / 2;
    stift.position.set(mm(X_DREJ), mm(Y_ARM + 1.5), mm((-D / 2 + VÆG + 2) / 2));
    gruppe.add(stift);
    // Hovedfjederen og områdespindlen over bælgen
    const hovedfjeder = new T.Group();
    hovedfjeder.position.y = mm(Y_ARM + 3);
    const hfLod = new T.Group();
    hfLod.rotation.x = -Math.PI / 2;
    hfLod.position.x = mm(X_BÆLG);
    const L_HF = 46 - (Y_ARM + 3);
    hfLod.add(fjeder(T, mm(7.5), mm(1.1), 0, mm(L_HF), 6, m.fjeder, FOR));
    hovedfjeder.add(hfLod);
    gruppe.add(hovedfjeder);
    gruppe.add(lodret(X_BÆLG, [[0.01, 30], [2.6, 30], [2.6, H - VÆG], [0.01, H - VÆG]], m.staalSnit)); // områdespindel
    gruppe.add(lodret(X_BÆLG, [[2.8, 46], [9.5, 46], [9.5, 49], [2.8, 49]], m.bronze)); // fjederskål (møtrik)
    gruppe.add(lodret(X_BÆLG, [[0.01, H], [5, H], [5, H + 4], [0.01, H + 4]], m.bronze)); // spindlens hoved
    // Differensspindel og -fjeder
    gruppe.add(lodret(X_DIFF, [[0.01, 34], [1.6, 34], [1.6, H - VÆG], [0.01, H - VÆG]], m.staalSnit));
    const Y_DF0 = Y_ARM + 3.3; // differensfjederen hviler på armen
    const L_DF = 50 - Y_DF0;
    const diffFjeder = new T.Group();
    diffFjeder.position.set(mm(X_DIFF), mm(Y_DF0), 0);
    const dfLod = new T.Group();
    dfLod.rotation.x = -Math.PI / 2;
    dfLod.add(fjeder(T, mm(3.6), mm(0.6), 0, mm(L_DF), 8, m.fjeder, FOR));
    diffFjeder.add(dfLod);
    gruppe.add(diffFjeder);
    gruppe.add(lodret(X_DIFF, [[1.8, 50], [4.5, 50], [4.5, 52], [1.8, 52]], m.bronze));
    gruppe.add(lodret(X_DIFF, [[0.01, H], [3.5, H], [3.5, H + 3], [0.01, H + 3]], m.bronze));

    // Kontaktsystemet til højre: blok af plast med faste kontakter, en bevægelig kontaktfjeder og vippen
    // Blokken er åben foran, så kontakterne står frit i kammeret
    gruppe.add(kasse(18, 40, 10, 42, -12, -7, m.plast), kasse(18, 40, 10, 13, -7, 10, m.plast), kasse(18, 40, 39, 42, -7, 10, m.plast), kasse(37, 40, 13, 39, -7, 10, m.plast));
    gruppe.add(kasse(20, 22, 21.5, 24, -7, 5, m.bronze), kasse(20, 22, 32.4, 35, -7, 5, m.bronze)); // faste kontakter (skiftekontakt)
    const kontakt = new T.Group(); // bevægelig kontakt, drejer om sit fæste ved højre væg
    kontakt.position.set(mm(36), mm(27.5), 0);
    kontakt.add(kasse(-16, 0, -0.6, 0.6, -5, 5, m.fjeder));
    kontakt.add(kasse(-16, -14, -2, 2, -4, 4, m.bronze));
    gruppe.add(kasse(35, 37, 25, 30, -7, 5, m.staalSnit)); // kontaktens fæste
    gruppe.add(kontakt);
    const vippe = new T.Group(); // springvippen over kontakten
    vippe.position.set(mm(19), mm(42), 0);
    vippe.add(kasse(-1, 1, 0, 10, -4, 4, m.staalSnit));
    gruppe.add(vippe);
    const klemmer: THREE.Vector3[] = [];
    for (const x of [24, 30, 36]) {
      const skrue = new T.Mesh(new T.CylinderGeometry(mm(2.6), mm(2.6), mm(4), 6), m.staalSnit);
      skrue.position.set(mm(x), mm(44), mm(-2));
      gruppe.add(skrue);
      klemmer.push(new T.Vector3(mm(x), mm(46), mm(-2)));
    }
    // Kabelindføring i bunden til højre
    const kabel = sekskant(T, mm(12), mm(-9), 0, m.plast, mm(5));
    kabel.rotation.x = -Math.PI / 2;
    kabel.position.x = mm(24);
    gruppe.add(kabel);

    // Luften i studsen og bælgen
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const luft = strømbånd(T, [P([[X_BÆLG, -STUDS - 25, -0.8], [X_BÆLG, -STUDS, -0.8], [X_BÆLG, 0, -0.8], [X_BÆLG, 12, -0.8], [X_BÆLG, 18, -3]])], { start: TRYKFARVER.midt, slut: TRYKFARVER.høj, radius: mm(1.4), fart: 0.15, antal: 6, opacitet: 0.9 });
    gruppe.add(luft.gruppe);

    // Trykket stiger og falder; kontakten springer ved udkobling (åbner) og indkobling (lukker)
    let lukket = true;
    const stil = (p: number) => {
      // p fra 0 (lavt) til 1 (højt). Bælgen og armen står stille og flytter sig kun, når kontakten springer
      if (lukket && p >= 0.85) lukket = false;
      if (!lukket && p <= 0.15) lukket = true;
      const løft = lukket ? 0 : 1.6;
      const vinkel = Math.atan2(løft, X_BÆLG - X_DREJ) * 0.9;
      arm.rotation.z = vinkel;
      const yDF = Y_DF0 + (X_DIFF - X_DREJ) * Math.tan(vinkel);
      diffFjeder.position.y = mm(yDF);
      diffFjeder.scale.y = (50 - yDF) / L_DF;
      const yTop = Y_ARM - 4 + løft;
      bælg.scale.y = (yTop - 11) / bH;
      stød.position.y = mm(løft);
      hovedfjeder.scale.y = (L_HF - løft) / L_HF;
      hovedfjeder.position.y = mm(Y_ARM + 3 + løft);
      kontakt.rotation.z = lukket ? -0.22 : 0.18;
      vippe.rotation.z = lukket ? 0.4 : -0.4;
    };
    stil(0.5);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        ps_studs: p(X_BÆLG + NPT - 1, -STUDS + 6),
        ps_baelg: p(X_BÆLG - 12, 15.5),
        ps_arm: p(X_DREJ + 30, Y_ARM + 1.5),
        ps_fjeder: p(X_BÆLG + 7.5, 38, -1.1),
        ps_omraade: p(X_BÆLG, H + 4),
        ps_diff: p(X_DIFF, H + 3),
        ps_kontakt: p(38.5, 15),
        ps_vippe: p(19, 44),
        ps_kabel: p(24 + 9, -4),
        ps_hus: p(x0 + 1, H / 2),
        ps_ud: klemmer[1],
        ps_ind: klemmer[0],
        ps_differens: p(X_DIFF, 40, -3.6),
      },
      lagObjekter: { tryk: [luft.gruppe] },
      kamera: { position: [0.55, 0.7, 2.15], mål: [0.02, 0.25, 0] },
      opdater(t) {
        // Kompressoren fylder hurtigt op, forbruget tømmer langsomt: savtakket tryk mellem lavt og højt
        const fase = (t * 0.12) % 1;
        const tryk = fase < 0.35 ? fase / 0.35 : 1 - (fase - 0.35) / 0.65;
        stil(tryk);
        luft.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        tryk: { punkt: p(X_BÆLG, -STUDS), retning: new T.Vector3(0, -1, 0), dn: 8 },
      },
    };
  },
};

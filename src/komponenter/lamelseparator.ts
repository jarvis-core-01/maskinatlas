// Lamelseparator GAP LC60 Lamella Clarifier, tegnet efter GAP Groups tekniske datablad (EPSS001): de to måltegninger
// (længde, bredde, højde, den bredere top med renderne, tanken, udløbskammeret med skrå bund, den runde slamtragt,
// stellet, indløb med bøjning, udløb, slamudtag og prøveudtag) og tabellerne (driftsvandstand, bundfældningsareal,
// slamkapacitet, porte, dobbelt overløbsrende med justerbart savtakket overløb, løftepunkter). Princippet (vandet stiger
// mellem skrå plader, slammet glider ned i tragten, det klarede vand løber over i render) er fra Sulzers brochure.
// Pladerne, indløbskammeret og målene inde i tanken er antaget; pladerne er tegnet færre og med større afstand end i
// virkeligheden. Tragtens keglevolumen er af samme størrelse som slamkapaciteten.
// x er langs anlægget (indløbet i −x), y er op, z er på tværs. Anlægget er skåret i halve langs midten (z > 0 er væk).
import type * as THREE from 'three';
import { drej, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet. Mål i mm.
const L = 2920;
const B = 2200;
const H = 2460;
const Y_VAND = 2325; // driftsvandstand
const D_IND = 168; // indløb og udløb seks tommer
const D_SLAM = 114; // slamudtag fire tommer
// Aflæst på måltegningerne
const B_TANK = 1868; // tanken under den brede top
const Y_RENDE = 2064; // rendernes bund, hvor toppen bliver bredere
const X_TANK = 2100; // tankens længde; resten er udløbskammeret
const Y_TANK0 = 1500; // tankens bund og tragtens top
const D_TRAGT = 1860;
const Y_SPIDS = 300; // tragtens spids
const Y_UDLØB = 1743; // udløbskammerets bund
const Y_IND = 2273; // indløbets midte
// Antaget
const N_PLADER = 16; // tegnet
const L_PLADE = 800;
const VINKEL = (55 * Math.PI) / 180;
const DELING = 85; // vandret afstand mellem pladerne, som tegnet
const X_PLADE0 = 330; // den første plades underkant
const Y_PLADE1 = 2200; // pladernes overkant
const X_SKOT = 300; // skottet mellem indløbskammeret og pladerne
const Y_KAM = 2340; // det savtakkede overløbs top
const X_MIDT = 1330; // anlægget centreres om denne x

export const lamelseparator: Komponent = {
  id: 'lamelseparator',
  titel: 'Lamelseparator',
  beskrivelse: 'Lamelseparator (lamelklaringsanlæg), skåret i halve langs midten: det urensede vand ledes ned under en pakke skrå plader og stiger op mellem dem. Partiklerne synker ned på pladerne og glider ned i slamtragten, mens det klarede vand løber over et savtakket overløb til renderne og ud.',
  fag: 'Miljøteknik og renseanlæg',
  kilde: {
    titel: 'Technical Datasheet, LC60 Lamella Clarifier',
    udgiver: 'GAP Group',
    udgave: 'EPSS001',
    url: 'https://gap-group.co.uk/media/r31d30a4/gap-epss001-lc60.pdf',
    model: 'LC60',
    maal: [
      'Længde, bredde og højde, den bredere top, tanken, udløbskammeret med skrå bund, slamtragten og stellet (de to måltegninger)',
      'Driftsvandstand, bundfældningsareal, slamkapacitet og portene for indløb, udløb og slam (tabellerne)',
      'Dobbelt overløbsrende med justerbart savtakket overløb, prøveudtag og løftepunkter (beskrivelsen og tegningerne)',
    ],
    antaget: [
      'Pladernes antal, længde, hældning og afstand, indløbskammeret og målene inde i tanken er antaget; pladerne er tegnet færre og med større afstand end i virkeligheden',
      'Renderne er tegnet langs begge langsider og udløbet under den flade del af udløbskammeret',
    ],
    stykliste: 'Databladets tegninger og beskrivelse',
    bilag: [
      {
        titel: 'Sedimentation solutions, Lamella settler',
        udgiver: 'Sulzer',
        udgave: 'E10800 en 6.2026',
        url: 'https://www.sulzer.com/-/media/files/products/screening_sedimentation_and_filtration_solutions/brochures/lamella_settler_e10800.pdf',
        brugtTil: 'Princippet: vandet stiger mellem de skrå plader, slammet glider ned i tragten og fortykkes, og det klarede vand løber fra pladernes top til render og udløb',
      },
    ],
  },
  dele: [
    { navn: 'Tank', label: 'ls_tank' },
    { navn: 'Indløb', label: 'ls_indloeb' },
    { navn: 'Lamelplader', label: 'ls_plader' },
    { navn: 'Dobbelt overløbsrende med savtakket overløb', label: 'ls_rende' },
    { navn: 'Udløb', label: 'ls_udloeb' },
    { navn: 'Slamtragt', label: 'ls_tragt' },
    { navn: 'Slamudtag', label: 'ls_slam' },
    { navn: 'Prøveudtag', label: 'ls_proeve' },
    { navn: 'Stel med løftepunkter', label: 'ls_stel' },
  ],
  labels: [
    { id: 'ls_tank', lag: 'dele', gruppe: 'Vand', navn: 'Tank', def: 'Tanken bærer pladepakken. Et skot ved indløbet leder vandet ned under pladerne, så det ikke løber direkte til overløbet.' },
    { id: 'ls_indloeb', lag: 'dele', gruppe: 'Vand', navn: 'Indløb', def: 'Det urensede vand kommer ind i indløbskammeret i tankens ende, ofte efter at der er tilsat fældningsmiddel.' },
    { id: 'ls_plader', lag: 'dele', gruppe: 'Vand', navn: 'Lamelplader', def: 'De skrå plader giver et stort bundfældningsareal på lidt plads: en partikel skal kun synke et kort stykke, før den rammer en plade, og så glider den ned.' },
    { id: 'ls_rende', lag: 'dele', gruppe: 'Vand', navn: 'Overløbsrender', def: 'Det klarede vand løber over de savtakkede kanter til en rende i hver side. Kanten kan justeres, så små forskelle i niveau udlignes, og vandet løber jævnt over hele længden.' },
    { id: 'ls_udloeb', lag: 'dele', gruppe: 'Vand', navn: 'Udløb', def: 'Renderne løber til udløbskammeret i enden, og derfra går det klarede vand ud.' },
    { id: 'ls_tragt', lag: 'dele', gruppe: 'Slam og stel', navn: 'Slamtragt', def: 'Slammet glider ned i den kegleformede tragt og bliver tykkere, før det tømmes.' },
    { id: 'ls_slam', lag: 'dele', gruppe: 'Slam og stel', navn: 'Slamudtag', def: 'I bunden af tragten tages slammet ud, fx med en slampumpe.' },
    { id: 'ls_proeve', lag: 'dele', gruppe: 'Slam og stel', navn: 'Prøveudtag', def: 'Prøvehaner i forskellige højder, så man kan se, hvor højt slammet står, og hvor tykt det er.' },
    { id: 'ls_stel', lag: 'dele', gruppe: 'Slam og stel', navn: 'Stel', def: 'Stellet bærer tank og tragt og har løftepunkter, så anlægget kan flyttes som én enhed.' },
    { id: 'ls_vand', lag: 'tryk', navn: 'Vandets vej', def: 'Vandet går ned under pladerne og op mellem dem. Jo langsommere det stiger, jo flere partikler når at synke ned på pladerne.' },
    { id: 'ls_slamvej', lag: 'tryk', navn: 'Slammets vej', def: 'Slammet glider ned ad pladerne mod vandstrømmen og samles i tragten.' },
    { id: 'ls_A', lag: 'effekt', navn: 'Bundfældningsareal', symbol: 'A', enhed: 'm²', def: 'Pladernes areal set lige oppefra, lagt sammen. Det er det, der tæller for bundfældningen, ikke tankens grundflade.' },
    { id: 'ls_qA', lag: 'effekt', navn: 'Overfladebelastning', symbol: 'q_A', enhed: 'm/h', def: 'Flowet delt med bundfældningsarealet. Partikler, der synker hurtigere end denne hastighed, bliver fanget på pladerne.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 420; // 1 enhed = 420 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.55, metalness: 0.25, side: T.DoubleSide, clippingPlanes: snit, ...ekstra });
    const hvid = mat(0xe6e8ea);
    const stel = mat(0xd8dbde, { metalness: 0.35 });
    const pladeMat = mat(0x8fa3b4, { metalness: 0.2 });
    const rør = mat(0x9aa3ad, { metalness: 0.5, roughness: 0.4 });
    const rød = mat(0xb8322c);
    const gruppe = new T.Group();
    const a = new T.Group(); // anlægget i tankens koordinater
    a.position.x = mm(-X_MIDT);
    gruppe.add(a);
    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x - X_MIDT), mm(y), mm(z));

    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), m);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      a.add(me);
      return me;
    };
    const form = (pkt: [number, number][], huller: THREE.Path[] = []) => {
      const v = pkt.map(([p, q]) => new T.Vector2(mm(p), mm(q)));
      if (T.ShapeUtils.isClockWise(v)) v.reverse();
      const s = new T.Shape(v);
      s.holes.push(...huller);
      return s;
    };
    const cirkel = (p: number, q: number, r: number) => new T.Path().absarc(mm(p), mm(q), mm(r), 0, Math.PI * 2, true);
    const træk = (s: THREE.Shape, dybde: number, m: THREE.Material) => {
      const me = new T.Mesh(new T.ExtrudeGeometry(s, { depth: mm(dybde), bevelEnabled: false, curveSegments: 32 }), m);
      a.add(me);
      return me;
    };
    const pladeZ = (s: THREE.Shape, z0: number, z1: number, m: THREE.Material) => (træk(s, z1 - z0, m).position.z = mm(z0)); // formens (p, q) = (x, y)
    const pladeX = (s: THREE.Shape, x0: number, x1: number, m: THREE.Material) => {
      const me = træk(s, x1 - x0, m); // formens (p, q) = (z, y)
      me.rotation.y = -Math.PI / 2;
      me.position.x = mm(x1);
    };
    const pladeY = (s: THREE.Shape, y0: number, y1: number, m: THREE.Material) => {
      const me = træk(s, y1 - y0, m); // formens (p, q) = (x, −z)
      me.rotation.x = -Math.PI / 2;
      me.position.y = mm(y0);
    };
    // Drejet del om en lodret akse gennem (x, z): profil [r, y]
    const lodret = (profil: [number, number][], m: THREE.Material, x: number, z: number, seg = 48) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.position.set(mm(x), 0, mm(z));
      g.add(drej(T, mmP(profil), m, { segmenter: seg }));
      a.add(g);
      return g;
    };
    // Drejet del om en vandret akse langs z gennem (x, y): profil [r, z]
    const langsZ = (profil: [number, number][], m: THREE.Material, x: number, y: number) => {
      const me = drej(T, mmP(profil), m, { segmenter: 32 });
      me.position.set(mm(x), mm(y), 0);
      a.add(me);
      return me;
    };
    const langsX = (profil: [number, number][], m: THREE.Material, y: number, z: number) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.position.set(0, mm(y), mm(z));
      g.add(drej(T, mmP(profil), m, { segmenter: 32 }));
      a.add(g);
      return g;
    };

    const v = 6; // pladetykkelse
    const bt = B_TANK / 2;
    const bb = B / 2;
    // Tanken: endevæggen med indløbshullet, sidevæggene med det savtakkede overløb, bunden med hullet til tragten
    // og væggen mod udløbskammeret
    pladeX(form([[-bt, Y_TANK0], [bt, Y_TANK0], [bt, Y_RENDE], [bb, Y_RENDE], [bb, H], [-bb, H], [-bb, Y_RENDE], [-bt, Y_RENDE]], [cirkel(0, Y_IND, D_IND / 2 + 0.5)]), 0, v, hvid);
    const tak: [number, number][] = [[0, Y_TANK0], [X_TANK, Y_TANK0]];
    for (let x = X_TANK; x > 0; x -= 100) tak.push([x, Y_KAM], [x - 50, Y_KAM - 40]);
    tak.push([0, Y_KAM]);
    const sidevæg = form(tak);
    pladeZ(sidevæg, -bt - v, -bt, hvid);
    pladeZ(sidevæg, bt, bt + v, hvid);
    pladeY(form([[0, -bt], [X_TANK, -bt], [X_TANK, bt], [0, bt]], [cirkel(X_TANK / 2, 0, D_TRAGT / 2 - 3)]), Y_TANK0 - v, Y_TANK0, hvid);
    pladeX(form([[-bt, Y_TANK0], [bt, Y_TANK0], [bt, H], [-bt, H]]), X_TANK, X_TANK + v, hvid);
    // Skottet ved indløbet
    kasse(X_SKOT, X_SKOT + v, 1560, H, -bt, bt, hvid);

    // Renderne langs begge sider og udløbskammeret i enden med skrå bund og udløb
    const yderside = form([[0, Y_RENDE], [X_TANK, Y_RENDE], [X_TANK, Y_UDLØB], [2400, Y_UDLØB], [L, Y_RENDE], [L, H], [0, H]]);
    pladeZ(yderside, -bb, -bb + v, hvid);
    pladeZ(yderside, bb - v, bb, hvid);
    for (const s of [-1, 1]) kasse(v, X_TANK, Y_RENDE - v, Y_RENDE, s > 0 ? bt + v : -bb + v, s > 0 ? bb - v : -bt - v, hvid);
    kasse(L - v, L, Y_RENDE, H, -bb, bb, hvid);
    pladeY(form([[X_TANK, -bb], [2400, -bb], [2400, bb], [X_TANK, bb]], [cirkel(2250, 0, D_IND / 2 + 0.5)]), Y_UDLØB - v, Y_UDLØB, hvid);
    const skrå = new T.Mesh(new T.BoxGeometry(mm(Math.hypot(L - 2400, Y_RENDE - Y_UDLØB)), mm(v), mm(B)), hvid);
    skrå.rotation.z = Math.atan2(Y_RENDE - Y_UDLØB, L - 2400);
    skrå.position.set(mm((L + 2400) / 2), mm((Y_RENDE + Y_UDLØB) / 2), 0);
    a.add(skrå);
    lodret([[D_IND / 2 - 5, 1640], [D_IND / 2, 1640], [D_IND / 2, Y_UDLØB], [D_IND / 2 - 5, Y_UDLØB]], rør, 2250, 0);
    lodret([[D_IND / 2 - 5, 1620], [140, 1620], [140, 1640], [D_IND / 2 - 5, 1640]], rør, 2250, 0);

    // Indløbet: et rør ud af endevæggen med en bøjning ned og en flange
    langsX([[D_IND / 2 - 5, -130], [D_IND / 2, -130], [D_IND / 2, v], [D_IND / 2 - 5, v]], rør, Y_IND, 0);
    const bøj = new T.Mesh(new T.SphereGeometry(mm(D_IND / 2), 32, 16), rør);
    bøj.position.set(mm(-130), mm(Y_IND), 0);
    a.add(bøj);
    lodret([[D_IND / 2 - 5, 2130], [D_IND / 2, 2130], [D_IND / 2, Y_IND], [D_IND / 2 - 5, Y_IND]], rør, -130, 0);
    lodret([[D_IND / 2 - 5, 2110], [140, 2110], [140, 2130], [D_IND / 2 - 5, 2130]], rør, -130, 0);

    // Pladepakken: skrå plader på tværs af tanken
    const lx = L_PLADE * Math.cos(VINKEL);
    const ly = L_PLADE * Math.sin(VINKEL);
    const xBund = (i: number) => X_PLADE0 + i * DELING;
    for (let i = 0; i < N_PLADER; i++) {
      const me = new T.Mesh(new T.BoxGeometry(mm(L_PLADE), mm(10), mm(B_TANK - 8)), pladeMat);
      me.rotation.z = VINKEL;
      me.position.set(mm(xBund(i) + lx / 2), mm(Y_PLADE1 - ly / 2), 0);
      a.add(me);
    }

    // Slamtragten (kegle) med udtag i spidsen, et rør ud til siden og prøvehaner
    const xT = X_TANK / 2;
    const rT = D_TRAGT / 2;
    const rS = D_SLAM / 2;
    lodret([[rS - 5, Y_SPIDS], [rS, Y_SPIDS], [rT, Y_TANK0 - v], [rT - 6, Y_TANK0 - v]], hvid, xT, 0, 64);
    lodret([[rS - 5, 230], [rS, 230], [rS, Y_SPIDS], [rS - 5, Y_SPIDS]], rør, xT, 0);
    const knæ = new T.Mesh(new T.SphereGeometry(mm(rS), 24, 12), rør);
    knæ.position.set(mm(xT), mm(230), 0);
    a.add(knæ);
    langsZ([[rS - 5, -560], [rS, -560], [rS, 0], [rS - 5, 0]], rør, xT, 230);
    langsZ([[rS - 5, -580], [110, -580], [110, -560], [rS - 5, -560]], rør, xT, 230);
    const rKegle = (y: number) => rS + (rT - rS) * (y - Y_SPIDS) / (Y_TANK0 - Y_SPIDS);
    const prøver = [900, 570].map((y) => {
      const z = -Math.sqrt(rKegle(y) ** 2 - 200 ** 2); // keglens flade ud for hanen
      langsZ([[0, z - 90], [12, z - 90], [12, z + 10], [0, z + 10]], rør, xT - 200, y);
      kasse(xT - 230, xT - 170, y - 20, y + 20, z - 80, z - 50, rød); // hanen
      return p(xT - 200, y + 20, z - 65);
    });

    // Stellet: ben, en ramme under tanken, bundskinner og løfteører i hjørnerne
    const zs = [-bt - 80, -bt - 10];
    for (const x0 of [0, X_TANK - 70]) {
      for (const s of [-1, 1]) {
        const [z0, z1] = s < 0 ? zs : [-zs[1], -zs[0]];
        kasse(x0, x0 + 70, 106, Y_TANK0 - 60, z0, z1, stel); // ben
        const øre = new T.Mesh(new T.ExtrudeGeometry(form([[-60, 0], [60, 0], [60, 90], [0, 130], [-60, 90]], [cirkel(0, 80, 22)]), { depth: mm(15), bevelEnabled: false }), stel);
        øre.position.set(mm(x0 + 35), mm(Y_TANK0 - 60 + 120), mm(s < 0 ? zs[0] - 15 : -zs[0]));
        a.add(øre);
      }
      kasse(x0, x0 + 70, Y_TANK0 - 120, Y_TANK0 - v, zs[0], -zs[0], stel);
      kasse(x0, x0 + 70, 0, 106, zs[0], -zs[0], stel);
    }
    for (const s of [-1, 1]) {
      const [z0, z1] = s < 0 ? zs : [-zs[1], -zs[0]];
      kasse(0, X_TANK, Y_TANK0 - 60, Y_TANK0 + 60, z0, z1, stel);
      kasse(-50, 2520, 0, 106, z0, z1, stel);
    }

    // Vandets vej (tre spalter) og slammets vej
    const P = (pkt: [number, number, number][]) => pkt.map(([x, y, z]) => [mm(x - X_MIDT), mm(y), mm(z)] as [number, number, number]);
    const ind: [number, number, number][] = [[-130, 2140, -30], [-130, Y_IND, -30], [0, Y_IND, -30], [150, 2150, -40], [150, 1620, -40], [230, 1515, -50], [X_SKOT + 60, 1505, -60]];
    const vej = (i: number) => {
      const x0 = xBund(i) + DELING / 2;
      const x1 = x0 + lx;
      return P([...ind, [x0, 1525, -60], [x0 + lx * 0.5, Y_PLADE1 - ly * 0.5, -60], [x1, Y_PLADE1 + 20, -60], [x1 + 40, 2290, -600], [x1 + 80, Y_KAM + 5, -bt - 3], [x1 + 120, 2200, -bt - 80], [X_TANK, 2150, -bt - 80], [2250, 1950, -500], [2250, Y_UDLØB + 20, -30], [2250, 1500, -30]]);
    };
    const vand = strømbånd(T, [vej(3), vej(8), vej(13)], {
      start: 0x9c8a5a, midt: 0x4f8fb8, slut: TRYKFARVER.lav, midtVed: 0.45, radius: mm(18), fart: 0.25, antal: 8, opacitet: 0.9,
    });
    const nS = 6;
    const xS = xBund(nS);
    const nx = -Math.sin(VINKEL) * 26;
    const ny = Math.cos(VINKEL) * 26;
    const påPlade = (f: number): [number, number, number] => [xS + lx * f + nx, Y_PLADE1 - ly + ly * f + ny, -300];
    const slam = strømbånd(T, [P([påPlade(0.95), påPlade(0.5), påPlade(0.05), [xT - 300, 1250, -200], [xT - 100, 700, -60], [xT, 330, -30], [xT, 230, -120], [xT, 230, -620]])], {
      start: 0x7a5a32, slut: 0x5a3d1e, radius: mm(16), fart: 0.12, antal: 5, opacitet: 0.95,
    });
    gruppe.add(vand.gruppe, slam.gruppe);
    // Vandspejlet i tanken og slammet i bunden af tragten
    const vandMat = new T.MeshStandardMaterial({ color: 0x3f8fd8, transparent: true, opacity: 0.22, depthWrite: false, side: T.DoubleSide, clippingPlanes: snit });
    const spejl = new T.Mesh(new T.BoxGeometry(mm(X_TANK - X_SKOT - v), mm(4), mm(B_TANK)), vandMat);
    spejl.position.set(mm((X_TANK + X_SKOT + v) / 2), mm(Y_VAND - 2), 0);
    a.add(spejl);
    const slamMat = new T.MeshStandardMaterial({ color: 0x6b4a26, transparent: true, opacity: 0.6, depthWrite: false, side: T.DoubleSide, clippingPlanes: snit });
    const slamG = new T.Group();
    slamG.rotation.x = -Math.PI / 2;
    slamG.position.set(mm(xT), 0, 0);
    slamG.add(drej(T, mmP([[0, Y_SPIDS + 5], [rS - 8, Y_SPIDS + 5], [rKegle(680) - 10, 680], [0, 680]]), slamMat, { segmenter: 48 }));
    a.add(slamG);

    const iP = 9;
    return {
      gruppe,
      ankre: {
        ls_tank: p(1700, 1800, -bt),
        ls_indloeb: p(-130, Y_IND + D_IND / 2, 0),
        ls_plader: p(xBund(iP) + lx / 2, Y_PLADE1 - ly / 2, 0),
        ls_rende: p(1200, 2200, -(bt + bb) / 2),
        ls_udloeb: p(2250, 1620, -110),
        ls_tragt: p(xT - rKegle(1000), 1000, 0),
        ls_slam: p(xT, 230 + 110, -580),
        ls_proeve: prøver[0],
        ls_stel: p(X_TANK - 35, 800, zs[0]),
        ls_vand: p(xBund(3) + DELING / 2 + lx * 0.5, Y_PLADE1 - ly * 0.5, -60),
        ls_slamvej: p(xT, 600, 0),
        ls_A: p(xBund(12) + lx, Y_PLADE1, 0),
        ls_qA: p(1600, Y_VAND, -bt / 2),
      },
      lagObjekter: { tryk: [vand.gruppe, slam.gruppe, spejl, slamG] },
      kamera: { position: [3.2, 3.9, 11.8], mål: [0, 2.9, -0.8] },
      opdater(t) {
        vand.opdater(t);
        slam.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        indløb: { punkt: p(-130, 2110, 0), retning: new T.Vector3(0, -1, 0), dn: 150 },
        udløb: { punkt: p(2250, 1620, 0), retning: new T.Vector3(0, -1, 0), dn: 150 },
        slam: { punkt: p(xT, 230, -580), retning: new T.Vector3(0, 0, -1), dn: 100 },
      },
    };
  },
};

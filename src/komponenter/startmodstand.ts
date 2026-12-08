// Startmodstand: Post Glover BR-300-460 (trebenet, justerbar formodstand til blød start af små kortslutningsmotorer),
// tegnet efter Post Glovers bulletin MC112-05 over motorstyringsmodstande: måltegningen (kassens længde, bredde og dybde,
// fødderne og deres hulafstande, udslagene i endepladerne; mål i tommer regnet om), billedet (tre rør med et bånd hver,
// endeplader med udslag, perforeret dæksel, der kan tages af) og teksten og tabellen (tre glatviklede, justerbare
// modstande i en ventileret kasse til væggen, stillet fra fabrikken til omtrent syv tiendedele spænding og halvt
// startmoment, modstand og strøm for typen).
// Rørene ligger langs x; y er op fra bunden, som kassen ligger på billedet (på væggen vender bunden ind mod væggen).
// Dækslet er gennemsigtigt, så rørene ses; intet er skåret.
import type * as THREE from 'three';
import { drej, fjeder, sekskant, strømbånd } from './dele';
import type { Komponent, Model } from './typer';

const TOMME = 25.4;
// Fra måltegningen. Mål i mm.
const L = 12.875 * TOMME; // kassens længde langs rørene
const B = 11.5 * TOMME; // kassens bredde
const H = 5 * TOMME; // dybden fra væggen
const FOD_X0 = 2.375 * TOMME; // første fods hul fra venstre ende
const FOD_X = 9 * TOMME; // hulafstanden langs kassen
const FOD_Z = 12.625 * TOMME; // hulafstanden på tværs
const FOD_UD = 13.125 * TOMME; // over fødderne på tværs
const D_UDSLAG = 0.875 * TOMME;
// Antaget efter billedet og tegningen
const R_RØR = 19;
const R_HUL = 8;
const R_BOLT = 7.5;
const L_RØR = 260;
const Z_RØR = [-76, 0, 76];
const Y_RØR = 60;
const X_BÅND = 40; // båndenes indstilling
const T_PLADE = 1.5;

export const startmodstand: Komponent = {
  id: 'startmodstand',
  titel: 'Startmodstand',
  beskrivelse: 'Startmodstand til blød start af en lille kortslutningsmotor: tre justerbare modstande i en ventileret kasse, én i hver fase i serie med motoren. Under start tager modstandene en del af spændingen, så startstrømmen og startmomentet bliver mindre. Et bånd på hvert rør bestemmer, hvor meget af modstandstråden der er med.',
  fag: 'Elektriske maskiner',
  kilde: {
    titel: 'Motor control, crane control, dynamic braking and ballast resistors',
    udgiver: 'Post Glover Resistors',
    udgave: 'MC112-05',
    url: 'https://postglover.com/wp-content/uploads/2021/05/MC112-05_PG_MC_CC_DB_and_BR_Tech_Blltin-2.pdf',
    model: 'BR-300-460',
    maal: [
      'Kassens længde, bredde og dybde, fødderne og deres hulafstande og udslagene i endepladerne (måltegningen)',
      'Tre glatviklede, justerbare modstande i en ventileret kasse til væggen med udslag i begge ender og et aftageligt dæksel (teksten og billedet)',
      'Stillet fra fabrikken til omtrent syv tiendedele spænding og halvt startmoment; motorens effekt, modstand og strøm for typen (teksten og tabellen)',
    ],
    antaget: [
      'Rørenes diameter og længde, trådens vindinger, båndenes placering og boltene er antaget efter billedet og tegningen',
      'Dækslet er tegnet gennemsigtigt, så rørene ses',
      'Målene er regnet om fra tommer',
      'Rørenes placering, pladetykkelsen, fødderne, udslagenes placering, keramikken, afstandsbøsningerne, boltene, møtrikkerne og båndenes ører og skruer er antaget',
    ],
    stykliste: 'Måltegningen, billedet og teksten',
  },
  dele: [
    { navn: 'Modstandsrør af keramik', label: 'sm_roer' },
    { navn: 'Modstandstråd', label: 'sm_traad' },
    { navn: 'Justerbart bånd', label: 'sm_baand' },
    { navn: 'Endebånd med fane', label: 'sm_ende' },
    { navn: 'Gennemgående bolt', label: 'sm_bolt' },
    { navn: 'Kasse med endeplader og fødder', label: 'sm_kasse' },
    { navn: 'Perforeret dæksel', label: 'sm_daeksel' },
  ],
  labels: [
    { id: 'sm_roer', lag: 'dele', gruppe: 'Startmodstand', navn: 'Modstandsrør', def: 'Et rør af keramik bærer modstandstråden. Det tåler varmen, der udvikles, mens startstrømmen går igennem.' },
    { id: 'sm_traad', lag: 'dele', gruppe: 'Startmodstand', navn: 'Modstandstråd', def: 'Tråden af en modstandslegering er viklet tæt i ét lag rundt om røret, så strømmen kan tages fra et hvilket som helst sted på den.' },
    { id: 'sm_baand', lag: 'dele', gruppe: 'Startmodstand', navn: 'Justerbart bånd', def: 'Båndet kan flyttes langs røret. Det bestemmer, hvor meget af tråden der er med i kredsen, og dermed modstanden og startmomentet.' },
    { id: 'sm_ende', lag: 'dele', gruppe: 'Startmodstand', navn: 'Endebånd', def: 'Ved rørets ender er tråden ført til et bånd med en fane, hvor ledningen skrues fast.' },
    { id: 'sm_bolt', lag: 'dele', gruppe: 'Startmodstand', navn: 'Bolt', def: 'En bolt gennem røret holder det fast mellem de to endeplader.' },
    { id: 'sm_kasse', lag: 'dele', gruppe: 'Startmodstand', navn: 'Kasse', def: 'Kassen skrues på væggen med fødderne. Endepladerne har udslag til kabler i begge ender.' },
    { id: 'sm_daeksel', lag: 'dele', gruppe: 'Startmodstand', navn: 'Dæksel', def: 'Det perforerede dæksel beskytter mod berøring og lader luften køle rørene. Det tages af, når båndene skal stilles.' },
    { id: 'sm_I', lag: 'effekt', navn: 'Strøm', symbol: 'I', enhed: 'A', def: 'Den strøm, modstanden kan bære uafbrudt. Under start går strømmen gennem tråden fra endebåndet hen til båndet.' },
    { id: 'sm_R', lag: 'effekt', navn: 'Modstand', symbol: 'R', enhed: 'Ω', def: 'Modstanden i hver fase. Den ligger i serie med motoren under start og tager en del af netspændingen.' },
    { id: 'sm_U', lag: 'effekt', navn: 'Motorspænding', symbol: 'U', enhed: 'V', def: 'Fra fabrikken er modstanden stillet, så motoren får omtrent syv tiendedele af netspændingen ved start.' },
    { id: 'sm_M', lag: 'effekt', navn: 'Startmoment', symbol: 'M', enhed: 'Nm', def: 'Momentet er proportionalt med kvadratet på spændingen, så syv tiendedele af spændingen giver omtrent halvdelen af det fulde startmoment.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 60; // 1 enhed = 60 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.5, metalness: 0.3, side: T.DoubleSide, ...ekstra });
    const galv = mat(0xb4bcc3, { metalness: 0.55, roughness: 0.4 });
    const keramik = mat(0xece7dc, { metalness: 0.02, roughness: 0.75 });
    const tråd = mat(0x8a6a4a, { metalness: 0.6, roughness: 0.4 });
    const messing = mat(0xc9a64a, { metalness: 0.6 });
    const stål = mat(0x8e959c, { metalness: 0.65, roughness: 0.35 });
    const perforeret = new T.MeshStandardMaterial({ color: 0x9aa3ab, metalness: 0.5, roughness: 0.5, transparent: true, opacity: 0.28, depthWrite: false, side: T.DoubleSide });
    const gruppe = new T.Group();

    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), m);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      far.add(me);
      return me;
    };
    // Profil i (r, x) drejet om en akse langs x gennem (y, z)
    const langsX = (profil: [number, number][], m: THREE.Material, y: number, z: number, seg = 48) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.position.set(0, mm(y), mm(z));
      g.add(drej(T, mmP(profil), m, { segmenter: seg })); // drejeaksen z peger langs x
      gruppe.add(g);
      return g;
    };

    // Kassen: bund med fire fødder og to endeplader med udslag
    const xV = -L / 2;
    kasse(-L / 2, L / 2, 0, T_PLADE, -B / 2, B / 2, galv);
    for (const x of [xV + FOD_X0, xV + FOD_X0 + FOD_X]) for (const s of [-1, 1]) {
      const fod = new T.Shape([new T.Vector2(mm(-10), 0), new T.Vector2(mm(10), 0), new T.Vector2(mm(10), mm(FOD_UD / 2 - B / 2)), new T.Vector2(mm(-10), mm(FOD_UD / 2 - B / 2))]);
      fod.holes.push(new T.Path().absarc(0, mm(FOD_Z / 2 - B / 2), mm(4.5), 0, Math.PI * 2, true));
      const me = new T.Mesh(new T.ExtrudeGeometry(fod, { depth: mm(T_PLADE), bevelEnabled: false, curveSegments: 16 }), galv);
      // Formen i (x, ud fra kassen); den lægges ned i bundens plan og vendes ud til hver side
      me.rotation.set(s > 0 ? Math.PI / 2 : -Math.PI / 2, 0, 0);
      me.position.set(mm(x), s > 0 ? mm(T_PLADE) : 0, mm((s * B) / 2));
      gruppe.add(me);
    }
    for (const s of [-1, 1]) {
      const plade = new T.Shape([new T.Vector2(mm(-B / 2), 0), new T.Vector2(mm(B / 2), 0), new T.Vector2(mm(B / 2), mm(H)), new T.Vector2(mm(-B / 2), mm(H))]);
      for (const z of Z_RØR) {
        plade.holes.push(new T.Path().absarc(mm(-z), mm(H - 26), mm(D_UDSLAG / 2), 0, Math.PI * 2, true)); // udslagene
        plade.holes.push(new T.Path().absarc(mm(-z), mm(Y_RØR), mm(R_BOLT + 0.3), 0, Math.PI * 2, true)); // boltene
      }
      const me = new T.Mesh(new T.ExtrudeGeometry(plade, { depth: mm(T_PLADE), bevelEnabled: false, curveSegments: 24 }), galv);
      me.rotation.y = Math.PI / 2;
      me.position.x = mm(s > 0 ? L / 2 - T_PLADE : -L / 2);
      gruppe.add(me);
    }

    // De tre modstande: keramikrør med tråd, endebånd med faner, bolt med møtrikker og det justerbare bånd
    const xR0 = -L_RØR / 2;
    const xR1 = L_RØR / 2;
    for (const z of Z_RØR) {
      langsX([[R_HUL, xR0], [R_RØR, xR0], [R_RØR, xR1], [R_HUL, xR1]], keramik, Y_RØR, z);
      const vikling = new T.Group();
      vikling.rotation.y = Math.PI / 2;
      vikling.position.set(0, mm(Y_RØR), mm(z));
      vikling.add(fjeder(T, mm(R_RØR + 0.35), mm(0.35), mm(-(xR1 - 9)), mm(xR1 - 9), 160, tråd));
      gruppe.add(vikling);
      for (const xe of [xR0 + 3, xR1 - 9]) {
        langsX([[R_RØR, xe], [R_RØR + 1.6, xe], [R_RØR + 1.6, xe + 6], [R_RØR, xe + 6]], messing, Y_RØR, z, 32);
        kasse(xe, xe + 6, Y_RØR + R_RØR + 1, Y_RØR + R_RØR + 12, z - 4, z + 4, messing); // fanen
      }
      langsX([[0, -L / 2 - 7], [R_BOLT, -L / 2 - 7], [R_BOLT, L / 2 + 7], [0, L / 2 + 7]], stål, Y_RØR, z, 16); // bolten gennem røret og endepladerne
      for (const s of [-1, 1]) langsX(s > 0 ? [[R_HUL, xR1], [12, xR1], [12, L / 2 - T_PLADE], [R_HUL, L / 2 - T_PLADE]] : [[R_HUL, -L / 2 + T_PLADE], [12, -L / 2 + T_PLADE], [12, xR0], [R_HUL, xR0]], stål, Y_RØR, z, 24); // afstandsbøsningerne
      for (const s of [-1, 1]) {
        const møtrik = new T.Group();
        møtrik.rotation.y = Math.PI / 2;
        møtrik.position.set(mm(s > 0 ? L / 2 : -L / 2 - 6), mm(Y_RØR), mm(z));
        møtrik.add(sekskant(T, mm(13), 0, mm(6), stål, mm(R_BOLT)));
        gruppe.add(møtrik);
      }
      langsX([[R_RØR + 0.7, X_BÅND - 4], [R_RØR + 2.6, X_BÅND - 4], [R_RØR + 2.6, X_BÅND + 4], [R_RØR + 0.7, X_BÅND + 4]], messing, Y_RØR, z, 32);
      kasse(X_BÅND - 4, X_BÅND + 4, Y_RØR + R_RØR + 2, Y_RØR + R_RØR + 10, z - 6, z + 6, messing); // båndets øre
      const skrue = new T.Mesh(new T.CylinderGeometry(mm(2.5), mm(2.5), mm(12), 12), stål);
      skrue.rotation.x = Math.PI / 2;
      skrue.position.set(mm(X_BÅND), mm(Y_RØR + R_RØR + 6), mm(z));
      gruppe.add(skrue);
    }
    // Det perforerede dæksel: top og to sider, gennemsigtigt
    kasse(-L / 2, L / 2, H - T_PLADE, H, -B / 2, B / 2, perforeret);
    for (const s of [-1, 1]) kasse(-L / 2, L / 2, T_PLADE, H - T_PLADE, s > 0 ? B / 2 - T_PLADE : -B / 2, s > 0 ? B / 2 : -B / 2 + T_PLADE, perforeret);

    // Strømmen (laget "effekt"): fra endebåndet langs tråden hen til båndet
    const strøm = strømbånd(T, Z_RØR.map((z) => [[mm(xR0 + 6), mm(Y_RØR + R_RØR + 2), mm(z)], [mm(X_BÅND), mm(Y_RØR + R_RØR + 2), mm(z)]] as [number, number, number][]), {
      start: 0xe0a52b, radius: mm(2), fart: 0.5, antal: 6, opacitet: 0.9,
    });
    gruppe.add(strøm.gruppe);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        sm_roer: p(-60, Y_RØR - R_RØR * 0.7, Z_RØR[2] + R_RØR * 0.7),
        sm_traad: p(-20, Y_RØR + R_RØR, Z_RØR[2]),
        sm_baand: p(X_BÅND, Y_RØR + R_RØR + 10, Z_RØR[2]),
        sm_ende: p(xR1 - 6, Y_RØR + R_RØR + 12, Z_RØR[2]),
        sm_bolt: p(L / 2 + 6, Y_RØR, Z_RØR[2]),
        sm_kasse: p(xV + FOD_X0, 0, FOD_Z / 2),
        sm_daeksel: p(0, H, B / 2),
        sm_I: p(-40, Y_RØR + R_RØR + 2, Z_RØR[1]),
        sm_R: p(-90, Y_RØR + R_RØR, Z_RØR[0]),
        sm_U: p(X_BÅND, Y_RØR + R_RØR + 10, Z_RØR[1]),
        sm_M: p(X_BÅND, Y_RØR + R_RØR + 10, Z_RØR[0]),
      },
      lagObjekter: { effekt: [strøm.gruppe] },
      kamera: { position: [6.0, 7.6, 9.6], mål: [0, 0.6, 0] },
      opdater(t) {
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

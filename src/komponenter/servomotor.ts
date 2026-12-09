// Servomotor: Beckhoff AM8031 med holdebremse, en børsteløs synkron servomotor med permanente magneter, tegnet efter
// Beckhoffs driftsvejledning for AM8000 og AM8500 (version 4.9.1): målskitsen (akslen, centreringen, flangens tykkelse,
// firkanten og hullerne på boltkredsen, længden med bremse og stikkets placering og størrelse), de mekaniske og
// elektriske data (otte poler, holdebremse, inertimoment, momenter) og produktbeskrivelsen (børsteløs, magneter af
// neodym, trefaset statorvikling med elektronisk kommutering, termokontakt, permanentmagnetisk holdebremse efter
// hvilestrømsprincippet, resolver som standardfeedback, farve).
// Statorens, rotorens, magneternes, lejernes, bremsens og resolverens indre mål er antaget.
// Akslen ligger langs x; flangens forside er x = 0, og akslen stikker ud mod +x. Den øverste kvart mod beskueren
// (z > 0 og y > 0) er skåret væk med snitplaner, så snittet står stille, mens rotoren drejer.
import type * as THREE from 'three';
import { drej, kugleleje, materialer } from './dele';
import type { Komponent, Model } from './typer';

// Fra målskitsen og dataene for AM8031 med bremse. Mål i mm.
const D_AKSEL = 14;
const L_AKSEL = 30;
const D_CENTRERING = 60;
const L_CENTRERING = 2.5;
const T_FLANGE = 7;
const FIRKANT = 72;
const D_BOLTKREDS = 75;
const D_HUL = 6;
const L_MOTOR = 168; // med bremse, fra flangens forside
const STIK = { fraEnde: 23.5, højde: 25, bredde: 19 };
const N_POL = 8;
// Antaget
const R_HJØRNE = 8;
const R_HUS = 31.5; // husets boring
const X_DELING = -84; // mellem statorhuset og bagdelen med bremse og resolver
const STATOR = { r0: 16.5, r1: 31.4, x0: -70, x1: -14 }; // luftspalten til magneterne er en millimeter
const R_ROTOR = 15.5;
const T_MAGNET = 4;

export const servomotor: Komponent = {
  id: 'servomotor',
  titel: 'Servomotor',
  beskrivelse: 'Børsteløs synkron servomotor med permanente magneter, skåret op i den øverste kvart. Statoren har en trefaset vikling, som servoforstærkeren skifter strømmen i elektronisk. Rotoren har magneter af neodym. Bag motoren sidder en holdebremse, der holder akslen, når strømmen er væk, og en resolver, der måler rotorens vinkel.',
  fag: 'Elektriske maskiner',
  kilde: {
    titel: 'AM8000 and AM8500 synchronous servomotors, operating instructions',
    udgiver: 'Beckhoff',
    udgave: 'Version 4.9.1',
    url: 'https://download.beckhoff.com/download/document/motion/am8000_am8500_ba_en.pdf',
    model: 'AM8031 med holdebremse',
    maal: [
      'Akslens diameter og længde, centreringen, flangens tykkelse og firkant, boltkredsen og hullerne, længden med bremse og stikkets placering og størrelse (målskitsen)',
      'Antal poler, holdemoment, inertimoment, momenter, momentkonstant og vægt (de tekniske data)',
      'Børsteløs motor med magneter af neodym, trefaset statorvikling, elektronisk kommutering, termokontakt, holdebremse efter hvilestrømsprincippet, resolver og farve (produktbeskrivelsen og typenøglen)',
    ],
    antaget: [
      'Statorens, rotorens og magneternes mål, luftspalten og viklingshovederne er antaget',
      'Lejerne, bremsens magnetlegeme og ankerskive, resolveren og delingen mellem statorhuset og bagdelen er antaget',
      'Husets hjørneradius og boring, flangens midterhul og endedækslet er antaget; pasfederen, som er tilvalg, er ikke tegnet',
    ],
    stykliste: 'Produktbeskrivelsen og målskitsen',
  },
  dele: [
    { navn: 'Stator med trefaset vikling', label: 'se_stator' },
    { navn: 'Rotor med magneter', label: 'se_rotor' },
    { navn: 'Holdebremse', label: 'se_bremse' },
    { navn: 'Resolver', label: 'se_resolver' },
    { navn: 'Lejer', label: 'se_lejer' },
    { navn: 'Flange med centrering', label: 'se_flange' },
    { navn: 'Aksel', label: 'se_aksel' },
    { navn: 'Stik', label: 'se_stik' },
  ],
  labels: [
    { id: 'se_stator', lag: 'dele', gruppe: 'Servomotor', navn: 'Stator', def: 'Statoren har en trefaset vikling, hvor faserne er forskudt en tredjedel omgang. Servoforstærkeren skifter strømmen mellem faserne elektronisk, så der er ingen børster eller kommutator.' },
    { id: 'se_rotor', lag: 'dele', gruppe: 'Servomotor', navn: 'Rotor', def: 'Rotoren har permanente magneter af neodym med skiftevis nord- og sydpol. Neodym er et hårdt magnetisk materiale, der giver et kraftigt felt, så motoren kan positionere præcist og dynamisk.' },
    { id: 'se_bremse', lag: 'dele', gruppe: 'Servomotor', navn: 'Holdebremse', def: 'Uden spænding trækker en permanent magnet ankerskiven ind, og akslen holdes fast. Med spænding på slipper bremsen. Den er beregnet til at holde, ikke til at bremse ned under drift.' },
    { id: 'se_resolver', lag: 'dele', gruppe: 'Servomotor', navn: 'Resolver', def: 'Resolveren måler rotorens vinkel. Servoforstærkeren bruger den til at sende strøm i de rigtige faser og til at styre position og hastighed præcist.' },
    { id: 'se_lejer', lag: 'dele', gruppe: 'Servomotor', navn: 'Lejer', def: 'Et kugleleje i hver ende af statoren bærer rotoren.' },
    { id: 'se_flange', lag: 'dele', gruppe: 'Servomotor', navn: 'Flange', def: 'Firkantflangen har fire huller og en centrering, så motoren sidder præcist mod gearet eller maskinen.' },
    { id: 'se_aksel', lag: 'dele', gruppe: 'Servomotor', navn: 'Aksel', def: 'Akslen overfører momentet til gearet eller maskinen; en pasfeder fås som tilvalg.' },
    { id: 'se_stik', lag: 'dele', gruppe: 'Servomotor', navn: 'Stik', def: 'Motoren tilsluttes gennem et stik bagest på toppen.' },
    { id: 'se_M0', lag: 'effekt', navn: 'Stilstandsmoment', symbol: 'M_0', enhed: 'Nm', def: 'Det moment, motoren kan give ved stilstand hele tiden uden at blive for varm.' },
    { id: 'se_Mmax', lag: 'effekt', navn: 'Spidsmoment', symbol: 'M_max', enhed: 'Nm', def: 'Kortvarigt kan motoren give flere gange stilstandsmomentet, fx når en last skal accelereres.' },
    { id: 'se_KT', lag: 'effekt', navn: 'Momentkonstant', symbol: 'K_T', enhed: 'Nm/A', def: 'Momentet pr. ampere. I en motor med permanente magneter er momentet proportionalt med strømmen.' },
    { id: 'se_temp', lag: 'effekt', navn: 'Termokontakt', def: 'En termokontakt i viklingen giver en advarsel, når den bliver varm, og slår motoren fra, hvis den bliver for varm.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0), new T.Plane(new T.Vector3(0, -1, 0), 0)];
    const m = materialer(T, { x: snit, z: snit, kryds: true });
    const mm = (x: number) => x / 42; // 1 enhed = 42 mm
    const skåret = { side: T.DoubleSide, clippingPlanes: snit, clipIntersection: true };
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({ color: farve, metalness: 0.4, roughness: 0.5, ...skåret, ...ekstra });
    const hus = mat(0x3a3f44, { metalness: 0.3, roughness: 0.55 }); // antracitgrå
    const alu = mat(0xb7bdc4, { metalness: 0.55 });
    const blik = mat(0x5f6672, { metalness: 0.3, roughness: 0.6 });
    const kobber = mat(0xb87333, { metalness: 0.5, roughness: 0.45 });
    const nord = mat(0xc0392b);
    const syd = mat(0x2e6fd8);
    const stål = mat(0xa7afb7, { metalness: 0.7, roughness: 0.3 });
    const belægning = mat(0x8a6a4a, { metalness: 0.2, roughness: 0.8 });
    const plast = mat(0x24272b, { metalness: 0.1, roughness: 0.7 });
    const gruppe = new T.Group();

    // Profil i (r, x) drejet om x-aksen
    const omX = (profil: [number, number][], m0: THREE.Material, far: THREE.Object3D = gruppe, seg = 64) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.add(drej(T, profil.map(([r, x]) => [mm(r), mm(x)] as [number, number]), m0, { segmenter: seg }));
      far.add(g);
      return g;
    };
    // Form i (−z, y) trukket langs x fra x0 til x1
    const langsX = (form: THREE.Shape, x0: number, x1: number, m0: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.ExtrudeGeometry(form, { depth: mm(x1 - x0), bevelEnabled: false, curveSegments: 24 }), m0);
      me.rotation.y = Math.PI / 2;
      me.position.x = mm(x0);
      far.add(me);
      return me;
    };
    const rundFirkant = (s: number, r: number) => {
      const f = new T.Shape();
      const h = s / 2;
      f.moveTo(mm(-h + r), mm(-h));
      f.lineTo(mm(h - r), mm(-h));
      f.absarc(mm(h - r), mm(-h + r), mm(r), -Math.PI / 2, 0, false);
      f.lineTo(mm(h), mm(h - r));
      f.absarc(mm(h - r), mm(h - r), mm(r), 0, Math.PI / 2, false);
      f.lineTo(mm(-h + r), mm(h));
      f.absarc(mm(-h + r), mm(h - r), mm(r), Math.PI / 2, Math.PI, false);
      f.lineTo(mm(-h), mm(-h + r));
      f.absarc(mm(-h + r), mm(-h + r), mm(r), Math.PI, 1.5 * Math.PI, false);
      return f;
    };
    const cirkel = (x: number, y: number, r: number) => new T.Path().absarc(mm(x), mm(y), mm(r), 0, Math.PI * 2, true);

    // Flangen med centrering og fire huller, statorhuset og bagdelen med endedækslet
    const flange = rundFirkant(FIRKANT, R_HJØRNE);
    flange.holes.push(cirkel(0, 0, 17.5));
    const b = D_BOLTKREDS / 2 / Math.SQRT2;
    for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) flange.holes.push(cirkel(sx * b, sy * b, D_HUL / 2));
    langsX(flange, -T_FLANGE, 0, alu);
    omX([[17.5, 0], [D_CENTRERING / 2, 0], [D_CENTRERING / 2, L_CENTRERING], [17.5, L_CENTRERING]], alu);
    for (const [x0, x1] of [[X_DELING, -T_FLANGE], [-L_MOTOR + 4, X_DELING]]) {
      const rør = rundFirkant(FIRKANT, R_HJØRNE);
      rør.holes.push(cirkel(0, 0, R_HUS));
      langsX(rør, x0, x1, hus);
    }
    langsX(rundFirkant(FIRKANT, R_HJØRNE), -L_MOTOR, -L_MOTOR + 4, hus); // endedækslet
    omX([[14, X_DELING - 4], [R_HUS, X_DELING - 4], [R_HUS, X_DELING], [14, X_DELING]], alu); // lejeskjoldet bag statoren

    // Statoren: blikpakke og viklingshoveder
    omX([[STATOR.r0, STATOR.x0], [STATOR.r1, STATOR.x0], [STATOR.r1, STATOR.x1], [STATOR.r0, STATOR.x1]], blik);
    for (const [x0, x1] of [[STATOR.x0 - 9, STATOR.x0], [STATOR.x1, STATOR.x1 + 6]]) omX([[STATOR.r0 + 1, x0], [STATOR.r1 - 2, x0], [STATOR.r1 - 2, x1], [STATOR.r0 + 1, x1]], kobber);

    // Bremsens magnetlegeme og resolverens stator står stille
    const X_BREMSE = -118; // magnetlegemets forreste ende; fladen mod ankerskiven er X_BREMSE − 20
    omX([[12, X_BREMSE - 20], [16, X_BREMSE - 20], [16, X_BREMSE - 2], [24, X_BREMSE - 2], [24, X_BREMSE - 20], [28, X_BREMSE - 20], [28, X_BREMSE], [12, X_BREMSE]], stål); // rille til spolen
    omX([[16, X_BREMSE - 18], [24, X_BREMSE - 18], [24, X_BREMSE - 2], [16, X_BREMSE - 2]], kobber); // spolen i rillen
    const X_RES = -156;
    omX([[13.5, X_RES], [26, X_RES], [26, X_RES + 10], [13.5, X_RES + 10]], blik);

    // Rotoren (drejer): aksel, blikpakke med magneter, bremsens ankerskive med belægning og resolverens rotor
    const rotor = new T.Group();
    gruppe.add(rotor);
    omX([[0.01, -L_MOTOR + 10], [6, -L_MOTOR + 10], [6, X_DELING + 2], [D_AKSEL / 2, X_DELING + 2], [D_AKSEL / 2, L_AKSEL], [0.01, L_AKSEL]], stål, rotor, 32);
    omX([[D_AKSEL / 2, STATOR.x0], [R_ROTOR - T_MAGNET, STATOR.x0], [R_ROTOR - T_MAGNET, STATOR.x1], [D_AKSEL / 2, STATOR.x1]], blik, rotor);
    for (let i = 0; i < N_POL; i++) {
      const a0 = (i * 2 * Math.PI) / N_POL + 0.04;
      const a1 = ((i + 1) * 2 * Math.PI) / N_POL - 0.04;
      const pkt: THREE.Vector2[] = [];
      for (let j = 0; j <= 12; j++) {
        const v = a0 + ((a1 - a0) * j) / 12;
        pkt.push(new T.Vector2(mm(R_ROTOR * Math.cos(v)), mm(R_ROTOR * Math.sin(v))));
      }
      for (let j = 12; j >= 0; j--) {
        const v = a0 + ((a1 - a0) * j) / 12;
        pkt.push(new T.Vector2(mm((R_ROTOR - T_MAGNET) * Math.cos(v)), mm((R_ROTOR - T_MAGNET) * Math.sin(v))));
      }
      if (T.ShapeUtils.isClockWise(pkt)) pkt.reverse();
      langsX(new T.Shape(pkt), STATOR.x0, STATOR.x1, i % 2 === 0 ? nord : syd, rotor);
    }
    const anker = new T.Group();
    rotor.add(anker);
    omX([[6, X_BREMSE - 26], [27, X_BREMSE - 26], [27, X_BREMSE - 23], [6, X_BREMSE - 23]], stål, anker); // ankerskiven
    omX([[14, X_BREMSE - 23], [26, X_BREMSE - 23], [26, X_BREMSE - 21.5], [14, X_BREMSE - 21.5]], belægning, anker);
    // Bremsen sidder bagest; skiven ligger bag magnetlegemet (mod −x) og trækkes frem mod det
    omX([[6, X_RES + 1], [12.5, X_RES + 1], [12.5, X_RES + 9], [6, X_RES + 9]], blik, rotor); // resolverens rotor

    // Lejerne
    gruppe.add(kugleleje(T, m, { d: mm(D_AKSEL), D: mm(35), B: mm(11), zMidt: 0 }).gruppe);
    gruppe.add(kugleleje(T, m, { d: mm(12), D: mm(28), B: mm(8), zMidt: 0 }).gruppe);
    const lejer = gruppe.children.slice(-2);
    for (const [g, x] of [[lejer[0], -4], [lejer[1], X_DELING - 2]] as const) {
      g.rotation.y = Math.PI / 2;
      g.position.x = mm(x);
    }

    // Stikket på toppen bagest
    const xStik = -L_MOTOR + STIK.fraEnde;
    const stikG = new T.Mesh(new T.BoxGeometry(mm(26), mm(STIK.højde - 6), mm(STIK.bredde)), plast);
    stikG.position.set(mm(xStik), mm(FIRKANT / 2 + (STIK.højde - 6) / 2), 0);
    gruppe.add(stikG);
    const stikTop = new T.Mesh(new T.CylinderGeometry(mm(STIK.bredde / 2), mm(STIK.bredde / 2), mm(24), 24), plast);
    stikTop.rotation.z = Math.PI / 2;
    stikTop.position.set(mm(xStik + 4), mm(FIRKANT / 2 + STIK.højde - STIK.bredde / 2), 0);
    gruppe.add(stikTop);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    let vinkel = 0;
    let fart = 0;
    let sidst = 0;
    const stil = (t: number) => {
      // Kører i fem sekunder (bremsen løftet), står stille i tre med bremsen sat
      const f = t % 8;
      const kør = f < 5;
      const dt = Math.max(0, Math.min(0.1, t - sidst));
      sidst = t;
      const mål = kør ? 6 * Math.min(1, f / 0.6, (5 - f) / 0.6) : 0;
      fart += (mål - fart) * Math.min(1, dt * 8);
      vinkel += fart * dt;
      rotor.rotation.x = vinkel;
      // Bremsen: ankerskiven trækkes frem til magnetlegemet (spillerum væk), når den holder
      anker.position.x = mm(kør || fart > 0.05 ? 0 : 1.5); // bremsen sættes først, når akslen står
    };
    stil(0);
    return {
      gruppe,
      ankre: {
        se_stator: p((STATOR.x0 + STATOR.x1) / 2, (STATOR.r0 + STATOR.r1) / 2),
        se_rotor: p((STATOR.x0 + STATOR.x1) / 2 - 8, R_ROTOR - T_MAGNET / 2),
        se_bremse: p(X_BREMSE - 10, 28),
        se_resolver: p(X_RES + 5, 26),
        se_lejer: p(-4, 17.5),
        se_flange: p(-T_FLANGE / 2, FIRKANT / 2, -FIRKANT / 4),
        se_aksel: p(L_AKSEL - 8, D_AKSEL / 2),
        se_stik: p(xStik, FIRKANT / 2 + 12, -STIK.bredde / 2),
        se_M0: p(L_AKSEL, 0),
        se_Mmax: p(L_AKSEL - 15, -D_AKSEL / 2),
        se_KT: p(STATOR.x1 + 6, STATOR.r1 - 2),
        se_temp: p(STATOR.x0 - 5, STATOR.r1 - 2),
      },
      kamera: { position: [2.6, 3.0, 5.6], mål: [-1.4, 0.1, 0] },
      opdater(t) {
        stil(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

// Stepmotor (hybrid, to faser) Nanotec ST5918L3008-A, tegnet efter Nanotec's tegning og specifikation 20001505 Rev 06:
// måltegningen (flangens firkant med hjørneradius, hulafstand og huller, centreringen, akslens diameter og udstik,
// motorens længde, kablet med otte ledere og stikket), specifikationen (trinvinkel, holdemoment, strøm, modstand,
// induktans og rotorens inertimoment for unipolar, serie og parallel kobling) og lejetegningen med forspændingsfjederen.
// Det indre er tegnet efter den almindelige opbygning af en hybrid stepmotor: to tandkranse på rotoren med en magnet
// imellem, forskudt en halv tand, og otte statorpoler med tænder; rotorens tandtal er regnet ud fra trinvinklen.
// Akslen ligger langs x; flangens forside er x = 0, og akslen stikker ud mod +x. Halvdelen mod beskueren (z > 0) er
// skåret væk foran X_SNIT, så tværsnittet går gennem den bageste tandkrans og statorens poler, og langsnittet viser
// magneten og den forreste krans. Snittet står stille, mens rotoren drejer.
import type * as THREE from 'three';
import { drej, kugleleje, materialer } from './dele';
import type { Komponent, Model } from './typer';

// Fra tegningen. Mål i mm.
const FIRKANT = 56.4;
const R_HJØRNE = 3;
const HULAFSTAND = 47.14;
const D_HUL = 5;
const D_CENTRERING = 38.1;
const H_CENTRERING = 1.6;
const D_AKSEL = 6.35;
const L_AKSEL = 20.6;
const L_MOTOR = 76;
const TRIN = 1.8; // grader
// Regnet ud fra trinvinklen: to faser giver fire trin pr. tanddeling
const Z_ROTOR = Math.round(360 / (4 * TRIN));
// Antaget
const X_FOR = -9; // forreste lejedæksel
const X_BAG = -65; // bageste lejedæksel
const R_ROTOR = 16.5;
const R_STATOR = 16.6; // statortændernes inderside
const N_POL = 8;
const TÆNDER_POL = 5;
const DELING_STATOR = 360 / Z_ROTOR; // grader, samme deling som rotoren
const B_POL = 7;
const R_SKO = 19.5;
const R_RYG = 24;
const ROTOR = { a0: -62, a1: -40, m1: -34, b1: -12 };
const X_SNIT = -45; // tværsnittet gennem den bageste tandkrans

export const stepmotor: Komponent = {
  id: 'stepmotor',
  titel: 'Stepmotor',
  beskrivelse: 'Hybrid stepmotor med to faser, skåret op. Rotoren har to tandkranse med en magnet imellem, og statoren har otte poler med tænder. Hver gang driveren skifter strømmen til den næste fase, trækkes rotorens tænder en kvart tand videre, så motoren drejer i små, faste trin og kan holde sin stilling uden føler.',
  fag: 'Elektriske maskiner',
  kilde: {
    titel: 'ST5918L3008-A, stepper motor drawing and specification',
    udgiver: 'Nanotec',
    udgave: 'Drawing 20001505 Rev 06, 02.06.2022',
    url: 'https://www.nanotec.com/fileadmin/files/Datenblaetter/Schrittmotoren/ST5918/L/ST5918L3008-A.pdf',
    model: 'ST5918L3008-A (NEMA 23)',
    maal: [
      'Flangens firkant og hjørneradius, hulafstanden og hullerne, centreringen, akslens diameter og udstik og motorens længde (måltegningen)',
      'Trinvinkel, holdemoment, strøm, modstand, induktans og rotorens inertimoment for de tre koblinger (specifikationen)',
      'Kablet med otte ledere og stikket, tilslutningerne og forspændingsfjederen ved lejet (tegningen og tilslutningstabellen)',
    ],
    antaget: [
      'Lejedækslernes og blikpakkens længder, statorens poler og tænder, rotorens tandkranse, magneten og viklingerne er tegnet efter den almindelige opbygning af en hybrid stepmotor; rotorens tandtal er regnet ud fra trinvinklen',
      'Lejernes størrelse er antaget, og kablet er afkortet; viklingernes ender og de gennemgående bolte er ikke tegnet',
      'Afspilningen viser helt trin med én fase ad gangen',
    ],
    stykliste: 'Måltegningen, lejetegningen og tilslutningstabellen på tegningen',
  },
  dele: [
    { navn: 'Rotor med to tandkranse', label: 'sm_rotor' },
    { navn: 'Permanentmagnet', label: 'sm_magnet' },
    { navn: 'Stator med otte poler', label: 'sm_stator' },
    { navn: 'Viklinger for fase A og B', label: 'sm_vikling' },
    { navn: 'Aksel', label: 'sm_aksel' },
    { navn: 'Kuglelejer med forspændingsfjeder', label: 'sm_leje' },
    { navn: 'Lejedæksler med flange og centrering', label: 'sm_flange' },
    { navn: 'Kabel med stik', label: 'sm_kabel' },
  ],
  labels: [
    { id: 'sm_rotor', lag: 'dele', gruppe: 'Motor', navn: 'Rotor', def: 'Rotoren har to tandkranse med mange små tænder. Den ene krans er forskudt en halv tand for den anden.' },
    { id: 'sm_magnet', lag: 'dele', gruppe: 'Motor', navn: 'Permanentmagnet', def: 'Magneten mellem tandkransene er magnetiseret på langs, så den ene krans bliver nordpol og den anden sydpol.' },
    { id: 'sm_stator', lag: 'dele', gruppe: 'Motor', navn: 'Stator', def: 'Statoren af blik har otte poler med tænder. Hver anden pol hører til fase A, de andre til fase B.' },
    { id: 'sm_vikling', lag: 'dele', gruppe: 'Motor', navn: 'Viklinger', def: 'Hver fase har to viklinger med hver sit ledningspar, så motoren kan kobles unipolært, i serie eller parallelt. De viklinger, der har strøm, lyser.' },
    { id: 'sm_aksel', lag: 'dele', gruppe: 'Motor', navn: 'Aksel', def: 'Akslen overfører momentet og har en grænse for den aksiale og radiale kraft.' },
    { id: 'sm_leje', lag: 'dele', gruppe: 'Motor', navn: 'Kuglelejer', def: 'To kuglelejer bærer rotoren. En forspændingsfjeder ved det ene leje tager det aksiale spillerum.' },
    { id: 'sm_flange', lag: 'dele', gruppe: 'Motor', navn: 'Flange', def: 'Det forreste lejedæksel er flangen med fire huller og en centrering, der passer i maskinens hul.' },
    { id: 'sm_kabel', lag: 'dele', gruppe: 'Motor', navn: 'Kabel', def: 'Kablet har otte ledere, to for hver vikling, og ender i et stik.' },
    { id: 'sm_trin', lag: 'effekt', navn: 'Trinvinkel', symbol: 'α', enhed: '°', def: 'For hvert skift af strømmen drejer rotoren en fast vinkel. Med to faser og den tandkrans giver det to hundrede trin pr. omgang.' },
    { id: 'sm_moment', lag: 'effekt', navn: 'Holdemoment', symbol: 'M_H', enhed: 'Nm', def: 'Det største moment, motoren kan holde stille imod med strøm på viklingerne. Ved serie og parallel kobling er det større end ved unipolar.' },
    { id: 'sm_strom', lag: 'effekt', navn: 'Strøm pr. vikling', symbol: 'I', enhed: 'A', def: 'Strømmen, som driveren sender i takt med trinene. Den tilladte strøm afhænger af, hvordan viklingerne er koblet.' },
    { id: 'sm_tand', lag: 'effekt', navn: 'Tandforskydning', def: 'Afstanden mellem to poler går ikke op i rotorens tanddeling: den er seks og en kvart tand. Når én fases tænder flugter med rotorens, står den næste fases tænder en kvart tand forskudt, og når strømmen skifter fase, trækkes rotoren en kvart tand videre.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 30; // 1 enhed = 30 mm
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0), new T.Plane(new T.Vector3(-1, 0, 0), mm(X_SNIT))];
    const m = materialer(T, { x: snit, z: snit, kryds: true });
    const skåret = { side: T.DoubleSide, clippingPlanes: snit, clipIntersection: true };
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({ color: farve, metalness: 0.4, roughness: 0.5, ...skåret, ...ekstra });
    const sortAlu = mat(0x2a2d31, { metalness: 0.35, roughness: 0.55 });
    const blik = mat(0x6b737d, { metalness: 0.35, roughness: 0.6 });
    const rotorBlik = mat(0x8a929c, { metalness: 0.5, roughness: 0.45 });
    const nord = mat(0xc0392b);
    const syd = mat(0x2e6fd8);
    const stål = mat(0xa7afb7, { metalness: 0.7, roughness: 0.3 });
    const fjederMat = mat(0x8c96a3, { metalness: 0.7, roughness: 0.3 });
    const viklingA = mat(0xb87333, { metalness: 0.5, roughness: 0.45, emissive: 0x000000 });
    const viklingB = mat(0xa86a3a, { metalness: 0.5, roughness: 0.45, emissive: 0x000000 });
    const plast = new T.MeshStandardMaterial({ color: 0xf1efe6, roughness: 0.6 });
    const gruppe = new T.Group();

    const omX = (profil: [number, number][], m0: THREE.Material, far: THREE.Object3D = gruppe, seg = 64) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.add(drej(T, profil.map(([r, x]) => [mm(r), mm(x)] as [number, number]), m0, { segmenter: seg }));
      far.add(g);
      return g;
    };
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
    const V = (r: number, a: number) => new T.Vector2(mm(r * Math.cos(a)), mm(r * Math.sin(a)));
    const rad = (g: number) => (g * Math.PI) / 180;

    // Lejedækslerne: flangen med fire huller og centrering forrest, dækslet bagest; begge med leje i en boring
    const flange = rundFirkant(FIRKANT, R_HJØRNE);
    flange.holes.push(cirkel(0, 0, 9.5));
    for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) flange.holes.push(cirkel((sx * HULAFSTAND) / 2, (sy * HULAFSTAND) / 2, D_HUL / 2));
    langsX(flange, X_FOR, -1, sortAlu);
    omX([[4, -1], [9.5, -1], [9.5, 0], [4, 0]], sortAlu);
    omX([[4, 0], [D_CENTRERING / 2, 0], [D_CENTRERING / 2, H_CENTRERING], [4, H_CENTRERING]], sortAlu);
    const bag = rundFirkant(FIRKANT, R_HJØRNE);
    bag.holes.push(cirkel(0, 0, 9.5));
    langsX(bag, -L_MOTOR + 1, X_BAG, sortAlu);
    langsX(rundFirkant(FIRKANT, R_HJØRNE), -L_MOTOR, -L_MOTOR + 1, sortAlu); // bagpladen over lejet

    // Statoren: blikpakken med otte poler og tænder; formens (u, v) = (−z, y)
    const indre: THREE.Vector2[] = [];
    const halvPol = rad((TÆNDER_POL * DELING_STATOR) / 2);
    for (let k = 0; k < N_POL; k++) {
      const φ = (2 * Math.PI * k) / N_POL;
      const kant = (r: number, s: number) => {
        const d = Math.sqrt(r * r - (B_POL / 2) ** 2);
        return new T.Vector2(mm(d * Math.cos(φ) - s * (B_POL / 2) * Math.sin(φ)), mm(d * Math.sin(φ) + s * (B_POL / 2) * Math.cos(φ)));
      };
      // Ryggen fra midten af noten til polkroppen (punktet i notens midte deles med forrige pol)
      for (let i = 0; i < 3; i++) indre.push(V(R_RYG, φ - Math.PI / N_POL + (i / 3) * (Math.PI / N_POL - Math.asin(B_POL / 2 / R_RYG))));
      indre.push(kant(R_RYG, -1), kant(R_SKO, -1));
      const aSko = Math.asin(B_POL / 2 / R_SKO);
      for (let i = 1; i <= 3; i++) indre.push(V(R_SKO, φ - aSko - (i / 3) * (halvPol - aSko)));
      indre.push(V(R_STATOR + 0.8, φ - halvPol));
      for (let j = 0; j < TÆNDER_POL; j++) {
        const a = φ - halvPol + rad(j * DELING_STATOR);
        indre.push(V(R_STATOR, a), V(R_STATOR, a + rad(DELING_STATOR / 2)), V(R_STATOR + 0.8, a + rad(DELING_STATOR / 2)), V(R_STATOR + 0.8, a + rad(DELING_STATOR)));
      }
      for (let i = 0; i < 3; i++) indre.push(V(R_SKO, φ + halvPol - (i / 3) * (halvPol - aSko)));
      indre.push(kant(R_SKO, 1), kant(R_RYG, 1));
      for (let i = 1; i < 3; i++) indre.push(V(R_RYG, φ + Math.asin(B_POL / 2 / R_RYG) + (i / 3) * (Math.PI / N_POL - Math.asin(B_POL / 2 / R_RYG))));
    }
    const stator = rundFirkant(FIRKANT, R_HJØRNE);
    stator.holes.push(new T.Path(T.ShapeUtils.isClockWise(indre) ? indre : [...indre].reverse()));
    langsX(stator, X_BAG, X_FOR, blik);
    // Viklingerne om polerne: to striber ved siden af hver polkrop; fase A på hver anden pol
    const viklingGrupper: { g: THREE.Group; fase: number }[] = [];
    for (let k = 0; k < N_POL; k++) {
      const g = new T.Group();
      g.rotation.x = (2 * Math.PI * k) / N_POL - Math.PI / 2; // samme vinkel som polen
      for (const s of [-1, 1]) {
        const me = new T.Mesh(new T.BoxGeometry(mm(X_FOR - X_BAG - 1), mm(3.2), mm(2.8)), k % 2 === 0 ? viklingA : viklingB);
        me.position.set(mm((X_FOR + X_BAG) / 2), mm(R_SKO + 0.1 + 1.6), mm(s * (B_POL / 2 + 1.5)));
        g.add(me);
      }
      gruppe.add(g);
      viklingGrupper.push({ g, fase: k % 2 });
    }

    // Rotoren (drejer): aksel, to tandkranse forskudt en halv tand og magneten imellem
    const rotor = new T.Group();
    gruppe.add(rotor);
    omX([[0.01, -L_MOTOR + 2], [D_AKSEL / 2, -L_MOTOR + 2], [D_AKSEL / 2, L_AKSEL], [0.01, L_AKSEL]], stål, rotor, 32);
    const tandkrans = (forskudt: number) => {
      const pkt: THREE.Vector2[] = [];
      const deling = (2 * Math.PI) / Z_ROTOR;
      for (let j = 0; j < Z_ROTOR; j++) {
        const a = j * deling + forskudt - deling / 4;
        pkt.push(V(R_ROTOR, a), V(R_ROTOR, a + deling / 2), V(R_ROTOR - 0.8, a + deling / 2), V(R_ROTOR - 0.8, a + deling));
      }
      const f = new T.Shape(pkt);
      f.holes.push(cirkel(0, 0, D_AKSEL / 2));
      return f;
    };
    langsX(tandkrans(0), ROTOR.a0, ROTOR.a1, rotorBlik, rotor);
    langsX(tandkrans(Math.PI / Z_ROTOR), ROTOR.m1, ROTOR.b1, rotorBlik, rotor);
    omX([[D_AKSEL / 2, ROTOR.a1], [13, ROTOR.a1], [13, (ROTOR.a1 + ROTOR.m1) / 2], [D_AKSEL / 2, (ROTOR.a1 + ROTOR.m1) / 2]], syd, rotor);
    omX([[D_AKSEL / 2, (ROTOR.a1 + ROTOR.m1) / 2], [13, (ROTOR.a1 + ROTOR.m1) / 2], [13, ROTOR.m1], [D_AKSEL / 2, ROTOR.m1]], nord, rotor);

    // Lejerne og forspændingsfjederen ved det bageste leje
    gruppe.add(kugleleje(T, m, { d: mm(D_AKSEL), D: mm(19), B: mm(6), zMidt: 0 }).gruppe);
    gruppe.add(kugleleje(T, m, { d: mm(D_AKSEL), D: mm(19), B: mm(6), zMidt: 0 }).gruppe);
    const lejer = gruppe.children.slice(-2);
    for (const [g, x] of [[lejer[0], -5], [lejer[1], -L_MOTOR + 5]] as const) {
      g.rotation.y = Math.PI / 2;
      g.position.x = mm(x);
    }
    omX([[4.2, -L_MOTOR + 8], [9.3, -L_MOTOR + 8], [9.3, -L_MOTOR + 9], [4.2, -L_MOTOR + 9]], fjederMat);

    // Kablet med otte ledere ned fra bunden bagerst og stikket (afkortet)
    const farver = [0x111111, 0xdddddd, 0x2e9e4f, 0xa8d8b0, 0xd0342c, 0xe8a0a0, 0x2e6fd8, 0xa0b8e8];
    const ledere = new T.Group();
    for (let i = 0; i < 8; i++) {
      const z = -3.5 + i;
      const kurve = new T.CatmullRomCurve3([[-60, -FIRKANT / 2, z], [-60, -FIRKANT / 2 - 15, z], [-56, -FIRKANT / 2 - 35, z * 1.4], [-50, -FIRKANT / 2 - 55, z]].map(([x, y, zz]) => new T.Vector3(mm(x), mm(y), mm(zz))));
      ledere.add(new T.Mesh(new T.TubeGeometry(kurve, 24, mm(0.55), 6, false), new T.MeshStandardMaterial({ color: farver[i], roughness: 0.6 })));
    }
    gruppe.add(ledere);
    const stik = new T.Mesh(new T.BoxGeometry(mm(12), mm(8), mm(22)), plast);
    stik.position.set(mm(-50), mm(-FIRKANT / 2 - 59), 0);
    gruppe.add(stik);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    const glødA = new T.Color(0xff8a2a);
    const ingen = new T.Color(0x000000);
    const stil = (t: number) => {
      // Helt trin med én fase ad gangen, skiftevis A og B (polariteten er ikke vist); to trin i sekundet
      const n = Math.floor(t * 2);
      const frac = t * 2 - n;
      const ease = Math.min(1, frac / 0.25);
      rotor.rotation.x = -rad(TRIN) * (n + ease * ease * (3 - 2 * ease));
      const fase = ((n % 2) + 2) % 2;
      viklingA.emissive.copy(fase === 0 ? glødA : ingen);
      viklingB.emissive.copy(fase === 1 ? glødA : ingen);
      viklingA.emissiveIntensity = 0.5;
      viklingB.emissiveIntensity = 0.5;
    };
    stil(0);
    return {
      gruppe,
      ankre: {
        sm_rotor: p(X_SNIT, 0, 14),
        sm_magnet: p((ROTOR.a1 + ROTOR.m1) / 2, 10, 0),
        sm_stator: p(X_SNIT, (R_RYG + FIRKANT / 2) / 2, (R_RYG + FIRKANT / 2) / 2),
        sm_vikling: p(X_SNIT, -(B_POL / 2 + 1.5) * Math.SQRT1_2 + (R_SKO + 1.6) * Math.SQRT1_2, (R_SKO + 1.6) * Math.SQRT1_2 + (B_POL / 2 + 1.5) * Math.SQRT1_2),
        sm_aksel: p(L_AKSEL - 6, D_AKSEL / 2),
        sm_leje: p(-5, 9),
        sm_flange: p(X_FOR / 2, FIRKANT / 2, -FIRKANT / 4),
        sm_kabel: p(-56, -FIRKANT / 2 - 35, 0.7),
        sm_trin: p((ROTOR.m1 + ROTOR.b1) / 2, 14, 0),
        sm_moment: p(L_AKSEL, 0),
        sm_strom: p(-60, -FIRKANT / 2 - 15, 0),
        sm_tand: p(X_SNIT, 0, R_STATOR + 1.2),
      },
      kamera: { position: [1.9, 1.8, 4.6], mål: [-1.3, -0.5, 0] },
      opdater(t) {
        stil(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

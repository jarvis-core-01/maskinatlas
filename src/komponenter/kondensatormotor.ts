// Kondensatormotor (énfaset asynkronmotor med driftskondensator, PSC), ABB M3VE 80 B, 4-polet, tegnet efter ABB's
// katalog over énfasede motorer (General purpose motors, Single phase, GB 09-2003): akshøjde, husets diameter, længden,
// fødderne, akslen, højden over klemkassen og data for motoren (effekt, omdrejningstal, kondensator, startmoment). Kataloget
// beskriver driftskondensatoren, der sidder på motoren, og varianten med startkondensator og elektronisk startrelæ.
// Statorens og rotorens blikke, viklingerne, lejerne og blæseren er antaget og står i kilde.antaget.
// Akslen ligger langs x (drivenden mod +x), y er op. Huset og klemkassen er skåret væk foran (z > 0). Stator- og rotorpakken
// vises hele, men skåret på tværs midt i pakken (x > 0 fjernet), så tværsnittet med rillerne og feltet ses.
import type * as THREE from 'three';
import { drej, elstrøm, feltlinjer, kugleleje, materialer, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra ABB's katalog (M3VE 80 B, IM B3)
const H = 80; // akshøjde
const AC = 150; // husets diameter
const L = 265; // længden
const A = 125; // afstand mellem fodhullerne på tværs
const B = 100; // og på langs
const C = 50; // fra akselskulderen til det nærmeste fodhul
const D = 19; // akslens diameter
const E = 40; // akselendens længde
const HD = 190; // fra foden til toppen af klemkassen
const HA = 10; // fodens tykkelse
const K = 10; // fodhullerne
// Antaget
const R_HUS = 63; // husets krop under køleribberne
const R_STATOR = 58;
const R_BORING = 38;
const R_ROTOR = 37.6;
const L_PAKKE = 70;
const RILLER = 24;
const STAENGER = 28;
const OMEGA_FELT = 1.3; // feltets vinkelhastighed i afspilningen (rad/s)
const SLIP_FORHOLD = 1360 / 1500; // katalogets omdrejningstal over det synkrone for fire poler ved 50 Hz
// Fra kataloget (lejetabellen, størrelse 80): sporkuglelejer
const LEJE_D = { d: 20, D: 47, B: 14 }; // 6204-2Z/C3 i drivenden
const LEJE_N = { d: 17, D: 40, B: 12 }; // 6203-2Z/C3 i blæserenden

export const kondensatormotor: Komponent = {
  id: 'kondensatormotor',
  titel: 'Kondensatormotor',
  beskrivelse: 'Énfaset asynkronmotor med en driftskondensator, skåret op. Statoren har en hovedvikling og en hjælpevikling, der er forskudt i forhold til hinanden. Kondensatoren forskyder strømmen i hjælpeviklingen i tid, så de to viklinger tilsammen giver et drejende felt, der trækker kortslutningsrotoren rundt.',
  fag: 'Elektriske maskiner',
  kilde: {
    titel: 'General purpose motors, Single phase',
    udgiver: 'ABB LV Motors',
    udgave: 'GB 09-2003',
    url: 'https://library.e.abb.com/public/e30e9b929a6ae3fac1257b130056f12b/General%20Purpose%20Motors%20Single%20Phase%20GB%20092003.pdf',
    model: 'M3VE 80 B, 4-polet, 0,65 kW, 230 V 50 Hz, fodmonteret IM B3',
    maal: [
      'Akshøjden, husets diameter, længden, fødderne og deres huller, akslens diameter og længde og højden over klemkassen (måltegningen)',
      'Effekten, omdrejningstallet, driftskondensatorens kapacitet, startmomentet og vægten (tabellen for PSC-motorer)',
      'At driftskondensatoren sidder på motoren, og at varianten med startkondensator og elektronisk startrelæ har et større startmoment (beskrivelsen)',
      'Lejetyperne i drivenden og blæserenden (lejetabellen)',
    ],
    antaget: [
      'Stator- og rotorblikkets mål, antallet af riller og stænger og blikpakkens længde',
      'Lejehusene, blæseren, blæserkappen, køleribberne, klemkassens form, kondensatorens ydre mål og klemrækken',
      'Hoved- og hjælpeviklingen ligger forenklet i hver sin gruppe af tre riller; spolernes ender er vist som buer foran tværsnittet',
      'Det samlede felt er vist som fire feltlinjer, der drejer jævnt rundt; i virkeligheden er det kun jævnt ved den last, kondensatoren er valgt til'
    ],
    stykliste: 'Katalogets dele: hus med fødder, aksel, lejer, blæser og klemkasse med driftskondensator; hoved- og hjælpevikling og kortslutningsrotor som i alle énfasede asynkronmotorer',
    bilag: [],
  },
  dele: [
    { navn: 'Driftskondensator', label: 'km_kond' },
    { navn: 'Hovedvikling', label: 'km_hoved' },
    { navn: 'Hjælpevikling', label: 'km_hjaelp' },
    { navn: 'Statorblik', label: 'km_stator' },
    { navn: 'Kortslutningsrotor', label: 'km_rotor' },
    { navn: 'Aksel og lejer', label: 'km_aksel' },
    { navn: 'Blæser', label: 'km_blaeser' },
    { navn: 'Hus med fødder', label: 'km_hus' },
  ],
  labels: [
    { id: 'km_kond', lag: 'dele', gruppe: 'Elektrisk', navn: 'Driftskondensator', def: 'Kondensatoren sidder i serie med hjælpeviklingen og er altid koblet ind. Den forskyder strømmen i tid, så motoren kan starte og køre selv.' },
    { id: 'km_hoved', lag: 'dele', gruppe: 'Elektrisk', navn: 'Hovedvikling', def: 'Hovedviklingen sidder direkte på nettet.' },
    { id: 'km_hjaelp', lag: 'dele', gruppe: 'Elektrisk', navn: 'Hjælpevikling', def: 'Hjælpeviklingen ligger forskudt i rillerne i forhold til hovedviklingen og får sin strøm gennem kondensatoren.' },
    { id: 'km_stator', lag: 'dele', gruppe: 'Elektrisk', navn: 'Statorblik', def: 'En pakke af tynde jernblikke med riller til viklingerne. Blikkene er isoleret fra hinanden, så der kun løber små hvirvelstrømme.' },
    { id: 'km_rotor', lag: 'dele', gruppe: 'Mekanisk', navn: 'Kortslutningsrotor', def: 'Stænger af aluminium i rotorens blik, kortsluttet af en ring i hver ende. Feltet inducerer strømme i stængerne, og de trækker rotoren med.' },
    { id: 'km_aksel', lag: 'dele', gruppe: 'Mekanisk', navn: 'Aksel og lejer', def: 'Akslen løber i et kugleleje i hvert endeskjold.' },
    { id: 'km_blaeser', lag: 'dele', gruppe: 'Mekanisk', navn: 'Blæser', def: 'Blæseren på den bageste akselende blæser luft hen over køleribberne under kappen.' },
    { id: 'km_hus', lag: 'dele', gruppe: 'Mekanisk', navn: 'Hus med fødder', def: 'Lukket hus med køleribber og fødder, beskyttet mod støv og vandstråler.' },
    { id: 'km_felt', lag: 'strom', navn: 'Drejende felt', def: 'Hoved- og hjælpeviklingen giver hver et felt i sin akse. Fordi strømmene er forskudt i tid, skiftes felterne til, og summen drejer rundt. Ved den last, kondensatoren er valgt til, drejer feltet jævnt; ellers svinger det lidt i styrke undervejs.' },
    { id: 'km_i', lag: 'strom', navn: 'Strøm i viklingerne', symbol: 'I', enhed: 'A', def: 'Kondensatoren får strømmen i hjælpeviklingen til at ligge foran strømmen i hovedviklingen; ved den last, den er valgt til, omtrent en kvart periode.' },
    { id: 'km_ms', lag: 'effekt', navn: 'Startmoment', symbol: 'M_s', enhed: 'Nm', def: 'Med kun en driftskondensator er startmomentet lavt, under mærkemomentet. Motoren passer til ventilatorer og pumper; har den brug for mere, bruges en ekstra startkondensator.' },
    { id: 'km_n', lag: 'effekt', navn: 'Omdrejningstal', symbol: 'n', enhed: 'o/min', def: 'Rotoren drejer lidt langsommere end feltet. Forskellen, slippet, er nødvendig for at inducere strøm i rotoren.' },
  ],
  byg(T): Model {
    const pz = new T.Plane(new T.Vector3(0, 0, -1), 0);
    const m = materialer(T, { x: [pz], z: [pz] });
    const hel = materialer(T);
    const mm = (x: number) => x / 45; // 1 enhed = 45 mm
    const gruppe = new T.Group();
    gruppe.position.y = -mm(HD / 2);
    const LOD: Kile = [Math.PI / 2, (3 * Math.PI) / 2]; // fjerner verdens z > 0 om en akse langs x
    // materiale uden metalglans, så plane snitflader ikke bliver sorte
    const mat = (base: THREE.Material, farve?: number) => {
      const k = (base as THREE.MeshStandardMaterial).clone();
      if (farve !== undefined) k.color.set(farve);
      k.metalness = Math.min(k.metalness, 0.2);
      return k;
    };
    const HOVED = 0xe0904f; // hovedviklingen lys kobber
    const HJÆLP = 0x6e2c1c; // hjælpeviklingen mørk rødbrun, så de to kan skelnes
    const jern = mat(hel.jern);
    const hovedCu = mat(hel.kobber, HOVED);
    const hjælpCu = mat(hel.kobber, HJÆLP);

    // Stillestående dele drejet om x (lokal z → verdens x), skåret foran med lukkede snitflader
    const akse = new T.Group();
    akse.rotation.y = Math.PI / 2;
    akse.position.y = mm(H);
    gruppe.add(akse);
    const omX = (pkt: [number, number][], m0: THREE.Material) =>
      akse.add(drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), m0, { kile: LOD, segmenter: 72 }));
    // en form i planet (y, z) trukket ud langs x: formens x → y, formens y → z, ekstruderingen → x
    const langsX = (form: THREE.Shape, x0: number, l: number, m0: THREE.Material, far: THREE.Object3D) => {
      const geo = new T.ExtrudeGeometry(form, { depth: mm(l), bevelEnabled: false, curveSegments: 48 });
      geo.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0)));
      const me = new T.Mesh(geo, m0);
      me.position.x = mm(x0);
      far.add(me);
      return me;
    };
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m0: THREE.Material) => {
      const g = new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0));
      g.translate(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      const me = new T.Mesh(g, m0);
      gruppe.add(me);
      return me;
    };
    const XD = L / 2; // akselende
    const X_SKULDER = XD - E;
    const X_HUS_D = X_SKULDER - 4; // husets ende ved drivenden
    const X_HUS_N = X_HUS_D - 190; // husets ende ved blæseren
    const XB = -XD; // blæserkappens bagside
    const L2P = L_PAKKE / 2;

    // ---- Huset: krop, køleribber bagtil, endeskjolde med lejehuse, fødder og blæserkappe ----
    omX([[R_HUS - 5, X_HUS_N], [R_HUS, X_HUS_N], [R_HUS, X_HUS_D], [R_HUS - 5, X_HUS_D]], m.hus);
    for (let k = 0; k < 24; k++) {
      const a = ((k + 0.5) / 24) * 2 * Math.PI;
      if (Math.sin(a) > -0.12 || Math.cos(a) < -0.6) continue; // kun bagtil og ikke mellem fødderne
      const rib = new T.Mesh(new T.BoxGeometry(mm(X_HUS_D - X_HUS_N - 24), mm(AC / 2 - R_HUS + 1), mm(3)), hel.hus);
      rib.position.set(mm((X_HUS_D + X_HUS_N) / 2 - 8), mm(H + ((R_HUS - 1 + AC / 2) / 2) * Math.cos(a)), mm(((R_HUS - 1 + AC / 2) / 2) * Math.sin(a)));
      rib.rotation.x = a;
      gruppe.add(rib);
    }
    // endeskjold med lejehus og leje i hver ende: drivenden og blæserenden har hver sin lejestørrelse
    for (const [x0, x1, l] of [[X_HUS_D - 14, X_HUS_D, LEJE_D], [X_HUS_N, X_HUS_N + 14, LEJE_N]] as const) {
      const ry = l.D / 2;
      omX([[ry, x0 - 5], [ry + 7, x0 - 5], [ry + 7, x0], [R_HUS - 5, x0], [R_HUS - 5, x1], [ry + 7, x1], [ry + 7, x1 + 5], [ry, x1 + 5]], m.hus);
      akse.add(kugleleje(T, m, { d: mm(l.d), D: mm(l.D), B: mm(l.B), zMidt: mm((x0 + x1) / 2), kile: LOD }).gruppe);
    }
    // fødderne (bageste halvdel): fodplade, ben op til huset og en ribbe ind under huset
    const zBen = A / 2 - 14;
    const yHusVedBen = H - Math.sqrt(R_HUS * R_HUS - zBen * zBen);
    for (const xf of [X_SKULDER - C, X_SKULDER - C - B]) {
      kasse(xf - 15, xf + 15, 0, HA, -(A / 2 + 15), 0, hel.hus);
      kasse(xf - 13, xf + 13, HA, yHusVedBen + 4, -zBen - 5, -zBen + 3, hel.hus); // toppen ender inde i husets væg
      kasse(xf - 4, xf + 4, HA, H - R_HUS + 2, -zBen, 0, hel.hus);
      const hul = new T.Mesh(new T.CylinderGeometry(mm(K / 2), mm(K / 2), mm(HA + 0.4), 16), hel.kappe);
      hul.position.set(mm(xf), mm(HA / 2), -mm(A / 2));
      gruppe.add(hul);
    }
    omX([[R_HUS + 13, XB + 3], [AC / 2 - 2, XB + 3], [AC / 2 - 2, X_HUS_N + 12], [AC / 2 - 4, X_HUS_N + 12], [AC / 2 - 4, XB + 6], [R_HUS + 13, XB + 6]], m.hus);
    omX([[0, XB], [AC / 2 - 2, XB], [AC / 2 - 2, XB + 3], [0, XB + 3]], m.hus);

    // ---- Klemkassen (bageste halvdel) med driftskondensatoren, klemrækken og kabelindføringen ----
    const yTopHus = H + R_HUS;
    kasse(-70, 30, yTopHus - 3, HD, -55, -52, hel.hus);
    kasse(-70, -67, yTopHus - 3, HD, -55, 0, hel.hus);
    kasse(27, 30, yTopHus - 3, HD, -55, 0, hel.hus);
    kasse(-70, 30, HD - 3, HD, -55, 0, hel.hus);
    const kondMat = (hel.plast as THREE.MeshStandardMaterial).clone();
    kondMat.color.set(0x4a6fa5);
    kondMat.clippingPlanes = null;
    const yKond = yTopHus + 20;
    const kond = new T.Mesh(new T.CylinderGeometry(mm(17), mm(17), mm(64), 32), kondMat);
    kond.rotation.z = Math.PI / 2;
    kond.position.set(-mm(32), mm(yKond), -mm(26));
    gruppe.add(kond);
    const klemMat = (hel.plast as THREE.MeshStandardMaterial).clone();
    klemMat.clippingPlanes = null;
    kasse(4, 22, yTopHus, yTopHus + 12, -40, -14, klemMat);
    for (const xs of [0, 18]) {
      const led = new T.CatmullRomCurve3([
        new T.Vector3(mm(xs === 0 ? -64 : 0), mm(yKond), -mm(26)),
        new T.Vector3(mm(xs === 0 ? -70 + 6 : 6), mm(yKond + 14), -mm(30)),
        new T.Vector3(mm(8 + xs * 0.4), mm(yTopHus + 18), -mm(30)),
        new T.Vector3(mm(9 + xs * 0.4), mm(yTopHus + 12), -mm(28)),
      ]);
      gruppe.add(new T.Mesh(new T.TubeGeometry(led, 24, mm(1.2), 8, false), xs === 0 ? hjælpCu : hel.gummi));
    }
    const forskr = new T.Mesh(new T.CylinderGeometry(mm(10), mm(10), mm(14), 6), hel.staal);
    forskr.rotation.z = Math.PI / 2;
    forskr.position.set(mm(37), mm(yKond), -mm(30));
    gruppe.add(forskr);

    // ---- Statoren: blikpakken op til tværsnittet x = 0, med riller og viklinger ----
    const stator = new T.Group();
    stator.position.y = mm(H);
    gruppe.add(stator);
    const polar = (r: number, a: number) => new T.Vector2(mm(r * Math.cos(a)), mm(r * Math.sin(a))); // (y, z)
    const R1 = 46; // rillebunden
    const RILLE: [number, number][] = [[R_BORING, -0.035], [R_BORING + 1.2, -0.035], [R_BORING + 2.6, -0.08], [R1, -0.1], [R1 + 2.2, -0.06], [R1 + 2.8, 0], [R1 + 2.2, 0.06], [R1, 0.1], [R_BORING + 2.6, 0.08], [R_BORING + 1.2, 0.035], [R_BORING, 0.035]];
    const LEDER: [number, number][] = [[R_BORING + 3, -0.065], [R1 - 0.3, -0.088], [R1 + 2, -0.05], [R1 + 2.4, 0], [R1 + 2, 0.05], [R1 - 0.3, 0.088], [R_BORING + 3, 0.065]];
    const rilleA = (i: number) => ((i + 0.5) / RILLER) * 2 * Math.PI;
    const alleRiller = [...Array(RILLER).keys()];
    const inder: THREE.Vector2[] = [polar(R_BORING, 0)];
    const bue = (r: number, a0: number, a1: number, n: number) => {
      for (let k = 1; k <= n; k++) inder.push(polar(r, a0 + ((a1 - a0) * k) / n));
    };
    let aFør = 0;
    for (const i of alleRiller) {
      bue(R_BORING, aFør, rilleA(i) - 0.035, 4);
      for (const [r, da] of RILLE.slice(1)) inder.push(polar(r, rilleA(i) + da));
      aFør = rilleA(i) + 0.035;
    }
    bue(R_BORING, aFør, 2 * Math.PI - 0.02, 4);
    const statorForm = new T.Shape();
    statorForm.absarc(0, 0, mm(R_STATOR), 0, 2 * Math.PI, false);
    statorForm.holes.push(new T.Path(inder.slice().reverse())); // hullet med uret
    langsX(statorForm, -L2P, L2P, jern, stator);
    // hovedviklingen i tre riller, hjælpeviklingen i de næste tre (en polbredde er seks riller ved fire poler)
    const erHoved = (i: number) => Math.floor(i / 3) % 2 === 0;
    for (const i of alleRiller) {
      langsX(new T.Shape(LEDER.map(([r, da]) => polar(r, rilleA(i) + da))), -L2P - 0.5, L2P + 0.5, erHoved(i) ? hovedCu : hjælpCu, stator);
    }
    // viklingshovedet bag pakken (hovedvikling inderst, hjælpevikling yderst), skåret foran som huset, så blæseren ses
    for (const [r, tyk, sx, m0] of [[43, 4.5, 1.8, mat(m.kobber, HOVED)], [51, 3.5, 1.5, mat(m.kobber, HJÆLP)]] as const) {
      const torus = new T.Mesh(new T.TorusGeometry(mm(r), mm(tyk), 12, 72), m0);
      torus.rotation.y = Math.PI / 2;
      torus.scale.set(1, 1, sx);
      torus.position.x = mm(-L2P - tyk * sx - (r > 45 ? 3 : 0));
      stator.add(torus);
    }

    // ---- Rotoren (drejer om x og vises hel): blik med stænger op til tværsnittet, kortslutningsring, aksel og blæser ----
    const rotor = new T.Group();
    rotor.position.y = mm(H);
    gruppe.add(rotor);
    const stangForm = (a: number) => {
      const s = new T.Shape();
      const r0 = R_ROTOR - 9;
      const r1 = R_ROTOR - 2.6;
      s.absarc(mm(r1 * Math.cos(a)), mm(r1 * Math.sin(a)), mm(2.2), a - Math.PI / 2, a + Math.PI / 2, false);
      s.absarc(mm(r0 * Math.cos(a)), mm(r0 * Math.sin(a)), mm(1.4), a + Math.PI / 2, a + (3 * Math.PI) / 2, false);
      return s;
    };
    const rotorForm = new T.Shape();
    rotorForm.absarc(0, 0, mm(R_ROTOR), 0, 2 * Math.PI, false);
    rotorForm.holes.push(new T.Path().absarc(0, 0, mm(D / 2), 0, 2 * Math.PI, true));
    for (let i = 0; i < STAENGER; i++) rotorForm.holes.push(new T.Path(stangForm((i / STAENGER) * 2 * Math.PI).getPoints(12).reverse()));
    langsX(rotorForm, -L2P, L2P, jern, rotor);
    const alu = mat(hel.alu);
    alu.clippingPlanes = null;
    for (let i = 0; i < STAENGER; i++) langsX(stangForm((i / STAENGER) * 2 * Math.PI), -L2P - 4, L2P + 4, alu, rotor);
    const rotorDrej = (pkt: [number, number][], m0: THREE.Material) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.add(drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), m0, { segmenter: 64 }));
      rotor.add(g);
    };
    rotorDrej([[D / 2 + 6, -L2P - 0.1], [R_ROTOR - 1, -L2P - 0.1], [R_ROTOR - 1, -L2P - 9], [D / 2 + 6, -L2P - 9]], alu); // kortslutningsringen
    // akslen: tappen i blæserenden passer til det mindre leje
    rotorDrej([[0, XB + 8], [LEJE_N.d / 2, XB + 8], [LEJE_N.d / 2, X_HUS_N + 16], [D / 2, X_HUS_N + 16], [D / 2, XD], [0, XD]], hel.staal);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * 2 * Math.PI;
      const rIn = 16;
      const rUd = AC / 2 - 8;
      const vinge = new T.Mesh(new T.BoxGeometry(mm(14), mm(rUd - rIn), mm(2.5)), m.roterende);
      vinge.position.set(mm(XB + 20), mm(((rIn + rUd) / 2) * Math.cos(a)), mm(((rIn + rUd) / 2) * Math.sin(a)));
      vinge.rotation.x = a;
      rotor.add(vinge);
    }
    rotorDrej([[LEJE_N.d / 2, XB + 12], [16, XB + 12], [16, XB + 28], [LEJE_N.d / 2, XB + 28]], m.roterende);
    // blæserens skive mod kappen, som vingerne sidder på
    rotorDrej([[16, XB + 12], [AC / 2 - 8, XB + 12], [AC / 2 - 8, XB + 14.5], [16, XB + 14.5]], m.roterende);

    // ---- Lagene på tværsnittet: feltlinjer for hver vikling og strømmen i spolerne ----
    const XF = 1; // lige foran tværsnittet
    const pkt = (r: number, a: number, x = XF) => [mm(x), mm(H + r * Math.cos(a)), mm(r * Math.sin(a))] as [number, number, number];
    const grader = (g: number) => (g * Math.PI) / 180;
    const R_ÅG = (R1 + 2.8 + R_STATOR) / 2; // midt i statorens ryg
    const R_RÅG = 21; // i rotorens blik inden for stængerne
    // en feltlinje fra en sydpol til en nordpol i statoren: ud af rotoren og ind i statoren ved sydpolen, rundt i statorens
    // ryg, ud af statoren og ind i rotoren ved nordpolen og tilbage gennem rotoren; benene er trukket lidt ind mod midten,
    // så nabosløjferne ikke ligger oven i hinanden
    const løkke = (aS: number, aN: number) => {
      const a1 = aS + (aN - aS) * 0.1;
      const a2 = aN - (aN - aS) * 0.1;
      const p: [number, number, number][] = [];
      for (let k = 0; k <= 4; k++) p.push(pkt(R_RÅG + ((R_ÅG - R_RÅG) * k) / 4, a1));
      for (let k = 1; k <= 12; k++) p.push(pkt(R_ÅG, a1 + ((a2 - a1) * k) / 12));
      for (let k = 1; k <= 4; k++) p.push(pkt(R_ÅG - ((R_ÅG - R_RÅG) * k) / 4, a2));
      for (let k = 1; k < 12; k++) p.push(pkt(R_RÅG, a2 - ((a2 - a1) * k) / 12));
      return p;
    };
    // Det samlede felt fra de to viklinger har fire poler og drejer rundt. Ved tiden nul er strømmen størst i
    // hjælpeviklingen, hvis nordpol ligger ved 112,5°; en kvart periode senere er den størst i hovedviklingen med nordpol ved
    // 67,5°, så feltet drejer mod faldende vinkel. Sløjferne lægges i en gruppe, der drejer om akslen.
    const N0 = grader(112.5);
    const ret = Math.PI / 2;
    const felt = feltlinjer(T, [løkke(N0 + ret, N0), løkke(N0 - ret, N0), løkke(N0 + ret, N0 + 2 * ret), løkke(N0 + 3 * ret, N0 + 2 * ret)], { radius: mm(1.3), afstand: mm(18) });
    const feltG = new T.Group();
    feltG.position.y = mm(H);
    felt.gruppe.position.y = -mm(H);
    feltG.add(felt.gruppe);
    // spolens ender som en bue foran tværsnittet fra den ene spoleside til den anden
    const spole = (a1: number, a2: number, r: number) => {
      const p: [number, number, number][] = [];
      for (let k = 0; k <= 16; k++) p.push(pkt(r, a1 + ((a2 - a1) * k) / 16, 2.5));
      return p;
    };
    const strømHoved = elstrøm(T, [spole(grader(22.5), grader(112.5), 43)], { radius: mm(1.4), fart: 0.35, afstand: mm(9) });
    const strømHjælp = elstrøm(T, [spole(grader(67.5), grader(157.5), 46.5)], { radius: mm(1.4), fart: 0.35, afstand: mm(9) });
    gruppe.add(feltG, strømHoved.gruppe, strømHjælp.gruppe);

    const v = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z)).add(gruppe.position);
    const vp = (r: number, g: number, x = 0.3) => v(x, H + r * Math.cos(grader(g)), r * Math.sin(grader(g)));
    const ΩE = 2 * OMEGA_FELT; // strømmenes vinkelfrekvens i afspilningen: fire poler, så feltet drejer med det halve
    let θ = 0;
    let tForrige = 0;
    return {
      gruppe,
      ankre: {
        km_kond: v(-40, yKond, -26 + 17),
        km_hoved: vp(43, 7.5),
        km_hjaelp: vp(43, 172.5),
        km_stator: vp(R_ÅG, 125),
        km_rotor: vp(24, 280),
        km_aksel: v(X_SKULDER + E / 2, H + D / 2, 0),
        km_blaeser: v(XB + 20, H + 16, -2),
        km_hus: v(X_HUS_N + 40, H + R_HUS - 2, 0.3),
        km_felt: vp(R_RÅG, 112.5, XF),
        km_i: vp(43, 40, 2.5),
        km_ms: v(XD, H, 0),
        km_n: v(14, H + D / 2, 0),
      },
      lagObjekter: { strom: [feltG, strømHoved.gruppe, strømHjælp.gruppe] },
      kamera: { position: [6.4, 3.4, 4.8], mål: [0.3, 0, -0.5] },
      opdater(t) {
        // rotoren drejer med feltet, men med katalogets slip (mærkeomdrejningstal over synkront omdrejningstal)
        θ += OMEGA_FELT * SLIP_FORHOLD * Math.max(0, Math.min(0.1, t - tForrige));
        tForrige = t;
        rotor.rotation.x = -θ;
        feltG.rotation.x = -OMEGA_FELT * t;
        felt.opdater(t, 1);
        // strømmen i hjælpeviklingen ligger en kvart periode foran strømmen i hovedviklingen
        strømHoved.opdater(t, Math.sin(ΩE * t));
        strømHjælp.opdater(t, Math.sin(ΩE * t + Math.PI / 2));
      },
      enhedPrMm: mm(1),
    };
  },
};

// Gasbrænder (blæsebrænder til naturgas) Riello BS2 med standardhoved, tegnet efter Riello's installationsvejledning
// (20136130, 04/2026): målene A til M (husets bredde og højde, den samlede højde og længde, flangens plads på røret,
// husets dybde, rørets diameter og aksens højde), hullerne i kedlens dør, elektrodens afstand til luftfordeleren og
// gnistgabet, delelisten (brænderbeskrivelsen, et til tretten) med snittet gennem brænderen, gastilslutningen på toppen
// og tidstabellen (forskylning og sikkerhedstid). Godstykkelser, skillevæggen i huset, motorens og ventilatorhjulets
// størrelse, luftfordelerens vinger og gashovedets huller er antaget; det står i kilde.antaget.
// x går langs brænderen med pakningens forside (kedlens dør) ved x = 0 og flammen mod +x; y er højden fra husets bund;
// z på tværs. Snittet fjerner den del, hvor z > 0 og y er over Y_SNIT, så røret med gashovedet, ventilatorhjulet og
// motoren ses skåret gennem deres akse.
import type * as THREE from 'three';
import { drej, materialer, modUret, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra vejledningen (BS2, standardhoved). Mål i mm.
const D_SIDE = 125.5; // rørets akse → husets sider (målene D og E)
const B_HUS = 280; // husets højde
const C_TOP = 325; // højden til toppen af gastilslutningen
const G = 245; // husets bagside → flangen (område til, her midt i)
const H = 107; // flangen → rørets ende (G + H = F)
const I_HUS = 174; // husets dybde
const D_RØR = 106; // rørets diameter (L)
const Y_RØR = 230; // rørets akse over husets bund (M)
const BOLT_R0 = 70; // flangens bolte mellem de to kredse i kedelpladen (D og E)
const BOLT_R1 = 85;
const EL_A = 30; // luftfordelerens bagside → elektrodens spids
const GNIST = 3.5; // elektrodens spids → gashovedet
// Antaget
const X_HUS0 = -G;
const X_HUS1 = -G + I_HUS;
const VÆG = 4;
const Y_SNIT = 40;
const Y_VENT = 95; // motorens og ventilatorhjulets akse (langs x)
const R_VENT = 60;
const Y_SKILLE = 180; // skillevæggens overside
const X_GAS = -88; // det lodrette gasrør fra tilslutningen
const X_FORD = 28; // luftfordelerens bagside
const X_GASHOVED = 40;
const R_EL = 24; // elektroden over og sonden under aksen

export const gasbraender: Komponent = {
  id: 'gasbraender',
  titel: 'Gasbrænder',
  beskrivelse: 'Gasbrænder med blæser til en kedel, skåret op. Ventilatoren blæser luft gennem brænderrøret, gasrampen på toppen giver gas til gashovedet, og luftfordeleren hvirvler luften om gassen. Styreboksen skyller først kedlen med luft, så tænder elektroden gassen, og sonden overvåger flammen. Afspilningen viser en start: forskylning, tænding og drift.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'Installation, use and maintenance instructions, forced draught gas burners BS1, BS2, BS3, BS4',
    udgiver: 'Riello',
    udgave: '20136130 (11), 04/2026',
    url: 'https://www.riello.com/international/products/burners?action=download&id=3761158-e879eba29a200b69eab7306aef725b17',
    model: 'BS2 med standardhoved (et trin, naturgas)',
    maal: [
      'Husets bredde og højde, den samlede højde og længde, flangens plads på røret, husets dybde, rørets diameter og aksens højde over bunden (målene A til M)',
      'Hullet i kedlens dør til røret og kredsene til flangens bolte (tabellen over kedelpladen)',
      'Afstanden fra luftfordeleren til tændelektrodens spids og gnistgabet (tabellen over elektroden og sonden)',
      'Delene efter brænderbeskrivelsen (lufttrykvagt, styreboks med resetknap, flange med pakning, luftspjæld, hovedholder, målestuds, brænderrør, motor, kondensator, reguleringsstang og gashoved) og snittet gennem brænderen',
      'Gastilslutningen på toppen (tegningen af gasforsyningen) og tiderne for forskylning og sikkerhedstid (tidstabellen)',
    ],
    antaget: [
      'Godstykkelserne, skillevæggen i huset, motorens og ventilatorhjulets størrelse og plads samt styreboksens og trykvagtens plads er antaget; spiralhuset om ventilatorhjulet er ikke tegnet',
      'Luftfordelerens vinger, gashovedets huller, sondens længde og reguleringsstangens føring er antaget ud fra tegningerne',
      'Flangens ydre form, luftindtaget med spjældet på husets side og gastilslutningens størrelse er antaget; gasrampen leveres for sig og er ikke tegnet',
      'Flammen er vist som en gennemsigtig form om gashovedet; i afspilningen er forskylningen forkortet, mens sikkerhedstiden med gnist har sin rigtige længde',
    ],
    stykliste: 'Brænderbeskrivelsen i vejledningen (dele et til tretten) og tegningerne af brænderhovedet, elektroden og gashovedet',
  },
  dele: [
    { navn: 'Brænderrør', label: 'gb_roer' },
    { navn: 'Luftfordeler', label: 'gb_fordeler' },
    { navn: 'Gashoved', label: 'gb_gashoved' },
    { navn: 'Tændelektrode', label: 'gb_elektrode' },
    { navn: 'Ioniseringssonde', label: 'gb_sonde' },
    { navn: 'Gasrør med gastilslutning og målestuds', label: 'gb_gasroer' },
    { navn: 'Reguleringsstang', label: 'gb_stang' },
    { navn: 'Flange med pakning', label: 'gb_flange' },
    { navn: 'Hus med skillevæg', label: 'gb_hus' },
    { navn: 'Ventilatorhjul', label: 'gb_hjul' },
    { navn: 'Motor', label: 'gb_motor' },
    { navn: 'Kondensator', label: 'gb_kond' },
    { navn: 'Luftspjæld', label: 'gb_spjaeld' },
    { navn: 'Lufttrykvagt', label: 'gb_trykvagt' },
    { navn: 'Styreboks med resetknap', label: 'gb_styring' },
  ],
  labels: [
    { id: 'gb_roer', lag: 'dele', gruppe: 'Brænderhoved', navn: 'Brænderrør', def: 'Røret fører luften fra ventilatoren frem til gashovedet og sidder gennem kedlens dør. Den koniske ende samler luften om flammen.' },
    { id: 'gb_fordeler', lag: 'dele', gruppe: 'Brænderhoved', navn: 'Luftfordeler', def: 'Skiven med skrå vinger sætter luften i hvirvel om gashovedet, så luft og gas blandes godt, og flammen brænder stabilt og rent.' },
    { id: 'gb_gashoved', lag: 'dele', gruppe: 'Brænderhoved', navn: 'Gashoved', def: 'Gassen strømmer ud gennem en krans af små huller og blandes med luften. Hullerne skal holdes rene, ellers brænder flammen dårligt.' },
    { id: 'gb_elektrode', lag: 'dele', gruppe: 'Brænderhoved', navn: 'Tændelektrode', def: 'Tændanordningen i styreboksen giver højspænding, og gnisten springer fra elektrodens spids til gashovedet. Spidsens afstand til luftfordeleren og gashovedet skal holdes nøjagtigt.' },
    { id: 'gb_sonde', lag: 'dele', gruppe: 'Brænderhoved', navn: 'Ioniseringssonde', def: 'Sonden står i flammen. Flammen leder en lille strøm fra sonden til stel, og så længe strømmen går, ved styreboksen, at der er flamme.' },
    { id: 'gb_gasroer', lag: 'dele', gruppe: 'Brænderhoved', navn: 'Gasrør og gastilslutning', def: 'Gasrampen med filter, trykvagt og magnetventiler sættes på tilslutningen på toppen. Gassen går ned gennem hovedholderen og frem gennem gasrøret. Ved målestudsen måles gastrykket ved hovedet.' },
    { id: 'gb_stang', lag: 'dele', gruppe: 'Brænderhoved', navn: 'Reguleringsstang', def: 'Med indstillingsskruen flyttes stangen og dermed gashovedet med luftfordeleren frem eller tilbage i røret, så luftspalten passer til effekten. Hakkerne på stangen viser indstillingen.' },
    { id: 'gb_flange', lag: 'dele', gruppe: 'Brænderhoved', navn: 'Flange med pakning', def: 'Flangen spændes på røret og boltes på kedlens dør med den isolerende pakning imellem. Den kan flyttes på røret, så røret når gennem hele døren.' },
    { id: 'gb_hus', lag: 'dele', gruppe: 'Hus og drift', navn: 'Hus', def: 'Huset rummer ventilatoren, motoren, styreboksen og trykvagten og bærer brænderrøret. Ventilatoren blæser luften op over skillevæggen og ind i røret.' },
    { id: 'gb_hjul', lag: 'dele', gruppe: 'Hus og drift', navn: 'Ventilatorhjul', def: 'Tromlehjulet med mange smalle skovle blæser forbrændingsluften gennem brænderen. Støv på skovlene giver mindre luft og dårlig forbrænding.' },
    { id: 'gb_motor', lag: 'dele', gruppe: 'Hus og drift', navn: 'Motor', def: 'Den enfasede motor driver ventilatorhjulet.' },
    { id: 'gb_kond', lag: 'dele', gruppe: 'Hus og drift', navn: 'Kondensator', def: 'Kondensatoren giver den enfasede motor et drejefelt, så den kan starte.' },
    { id: 'gb_spjaeld', lag: 'dele', gruppe: 'Hus og drift', navn: 'Luftspjæld', def: 'Med spjældet stilles luftmængden, så den passer til gasmængden. Det indstilles ved idriftsættelsen efter en måling af røggassen.' },
    { id: 'gb_trykvagt', lag: 'dele', gruppe: 'Hus og drift', navn: 'Lufttrykvagt', def: 'Vagten mærker trykket fra ventilatoren. Kommer trykket ikke under forskylningen, eller falder det under drift, stopper styreboksen brænderen.' },
    { id: 'gb_styring', lag: 'dele', gruppe: 'Hus og drift', navn: 'Styreboks', def: 'Styreboksen styrer forskylning, tænding og sikkerhedstid og overvåger flammen gennem sonden. Går brænderen i blokering, viser lampen i resetknappen fejlen med farve og blink.' },
    { id: 'gb_luft', lag: 'tryk', navn: 'Forbrændingsluft', def: 'Ventilatoren blæser luften op gennem huset og frem gennem røret, hvor luftfordeleren hvirvler den om gassen. Før tændingen skyller luften kedlen ren for gas.' },
    { id: 'gb_gas', lag: 'tryk', navn: 'Gas', def: 'Når forskylningen er færdig, åbner magnetventilerne i gasrampen, og gassen strømmer gennem gasrøret og ud af gashovedet.' },
    { id: 'gb_gnist', lag: 'tryk', navn: 'Tændgnist', def: 'Gnisten springer i hele sikkerhedstiden. Er der ikke flamme, når den er gået, lukker gassen, og brænderen går i blokering.' },
    { id: 'gb_flamme', lag: 'tryk', navn: 'Flamme', def: 'Flammen brænder i kedlens fyrrum foran gashovedet. Sonden i flammen melder til styreboksen, at den brænder.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 66; // 1 enhed = 66 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0), new T.Plane(new T.Vector3(0, -1, 0), mm(Y_SNIT))];
    const m = materialer(T, { x: snit, z: snit, kryds: true });
    const std = (farve: number, metal = 0.3, ru = 0.6) => new T.MeshStandardMaterial({ color: farve, metalness: metal, roughness: ru, side: T.DoubleSide, clippingPlanes: snit, clipIntersection: true });
    const hus = m.hus;
    const motorHus = std(0x7d8792, 0.4, 0.5);
    const blik = std(0x5f6672);
    const kobber = std(0xb87333, 0.5, 0.45);
    const messing = std(0xc9a227, 0.6, 0.35);
    const sort = std(0x2b2f34, 0.1, 0.6);
    const mørk = std(0x15171a, 0.1, 0.8);
    const gruppe = new T.Group();

    const V2 = (a: number, b: number) => new T.Vector2(mm(a), mm(b));
    const ekstruder = (f: THREE.Shape, dybde: number, mat: THREE.Material) => new T.Mesh(new T.ExtrudeGeometry(modUret(T, f, 32), { depth: mm(dybde), bevelEnabled: false, curveSegments: 32 }), mat);
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), mat);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      far.add(me);
      return me;
    };
    const firkant = (a0: number, a1: number, b0: number, b1: number): [number, number][] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
    const rund = (a: number, b: number, r: number) => new T.Path().absarc(mm(a), mm(b), mm(r), 0, 2 * Math.PI, true);
    const rektangel = (a0: number, a1: number, b0: number, b1: number) => new T.Path([V2(a0, b0), V2(a0, b1), V2(a1, b1), V2(a1, b0)]);
    // Form i (x, y) trukket langs z
    const opZ = (pkt: [number, number][], z0: number, z1: number, mat: THREE.Material, huller: THREE.Path[] = []) => {
      const f = new T.Shape(pkt.map(([x, y]) => V2(x, y)));
      f.holes.push(...huller);
      const me = ekstruder(f, z1 - z0, mat);
      me.position.z = mm(z0);
      gruppe.add(me);
    };
    // Form i (z, y) trukket langs x: formens (u, v) = (−z, y); huller gives i (u, v)
    const opX = (pkt: [number, number][], x0: number, x1: number, mat: THREE.Material, huller: THREE.Path[] = []) => {
      const f = new T.Shape(pkt.map(([z, y]) => V2(-z, y)));
      f.holes.push(...huller);
      const me = ekstruder(f, x1 - x0, mat);
      me.rotation.y = Math.PI / 2;
      me.position.x = mm(x0);
      gruppe.add(me);
    };
    // Form i (x, z) trukket op langs y: formens (u, v) = (x, −z); huller gives i (u, v)
    const opY = (pkt: [number, number][], y0: number, y1: number, mat: THREE.Material, huller: THREE.Path[] = []) => {
      const f = new T.Shape(pkt.map(([x, z]) => V2(x, -z)));
      f.holes.push(...huller);
      const me = ekstruder(f, y1 - y0, mat);
      me.rotation.x = -Math.PI / 2;
      me.position.y = mm(y0);
      gruppe.add(me);
    };
    // Drejet del om en akse langs x: profil [r, x]
    const drejX = (profil: [number, number][], mat: THREE.Material, far: THREE.Object3D = gruppe, y = Y_RØR, z = 0) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.position.set(0, mm(y), mm(z));
      g.add(drej(T, mmP(profil), mat, { segmenter: 48 }));
      far.add(g);
      return g;
    };
    // Drejet del om en lodret akse: profil [r, y]
    const drejY = (profil: [number, number][], mat: THREE.Material, x: number, z = 0) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.position.set(mm(x), 0, mm(z));
      g.add(drej(T, mmP(profil), mat, { segmenter: 40 }));
      gruppe.add(g);
    };
    const stang = (a: number[], b: number[], r: number, mat: THREE.Material, far: THREE.Object3D = gruppe) => {
      const [p0, p1] = [new T.Vector3(...a.map(mm)), new T.Vector3(...b.map(mm))];
      const c = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), p0.distanceTo(p1), 12), mat);
      c.position.copy(p0).add(p1).multiplyScalar(0.5);
      c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), p1.clone().sub(p0).normalize());
      far.add(c);
      return c;
    };
    const kabel = (pkt: number[][], r: number, mat: THREE.Material) => {
      const kurve = new T.CatmullRomCurve3(pkt.map(([x, y, z]) => new T.Vector3(mm(x), mm(y), mm(z))));
      const me = new T.Mesh(new T.TubeGeometry(kurve, 48, mm(r), 8, false), mat);
      me.userData.åben = true;
      gruppe.add(me);
    };

    // Huset: bagside, forside med åbning til røret, top med hul til gasrøret, bund og sider; luftindtaget i venstre side
    const xi0 = X_HUS0 + VÆG;
    const xi1 = X_HUS1 - VÆG;
    kasse(X_HUS0, xi0, 0, B_HUS, -D_SIDE, D_SIDE, hus);
    opX(firkant(-D_SIDE, D_SIDE, 0, B_HUS), xi1, X_HUS1, hus, [rund(0, Y_RØR, 45)]);
    opY(firkant(xi0, xi1, -D_SIDE, D_SIDE), B_HUS - VÆG, B_HUS, hus, [rund(X_GAS, 0, 11)]);
    kasse(xi0, xi1, 0, VÆG, -D_SIDE, D_SIDE, hus);
    kasse(xi0, xi1, VÆG, B_HUS - VÆG, D_SIDE - VÆG, D_SIDE, hus);
    const [xI0, xI1, yI0, yI1] = [-215, -150, 50, 90];
    opZ(firkant(xi0, xi1, VÆG, B_HUS - VÆG), -D_SIDE, -D_SIDE + VÆG, hus, [rektangel(xI0, xI1, yI0, yI1)]);
    // Skillevæggen: ventilatoren forneden, luften stiger op foran den og går ind i røret
    kasse(xi0, -140, Y_SKILLE - VÆG, Y_SKILLE, -D_SIDE + VÆG, D_SIDE - VÆG, hus);

    // Motoren bagtil på ventilatorens aksel: hus med endeskjolde, stator med viklingshoveder, rotor
    drejX([[42, -228], [46, -228], [46, -148], [42, -148]], motorHus, gruppe, Y_VENT);
    for (const [x0, x1] of [[-232, -228], [-148, -144]]) drejX([[6, x0], [46, x0], [46, x1], [6, x1]], motorHus, gruppe, Y_VENT);
    drejX([[32, -215], [42, -215], [42, -161], [32, -161]], blik, gruppe, Y_VENT);
    for (const [x0, x1] of [[-222, -215], [-161, -154]]) drejX([[33, x0], [41, x0], [41, x1], [33, x1]], kobber, gruppe, Y_VENT);
    kasse(-215, -160, VÆG, Y_VENT - 46, -20, 20, motorHus); // motorfoden
    const rotor = new T.Group(); // akslen, rotoren og ventilatorhjulet drejer om x gennem (Y_VENT, 0)
    rotor.position.y = mm(Y_VENT);
    gruppe.add(rotor);
    drejX([[0, -236], [5, -236], [5, -92], [0, -92]], m.staalSnit, rotor, 0);
    drejX([[5, -213], [30, -213], [30, -163], [5, -163]], m.roterende, rotor, 0);
    // Tromlehjulet: bagring (indløbet), forskive med nav og smalle, foroverbøjede skovle
    drejX([[46, -132], [R_VENT, -132], [R_VENT, -130], [46, -130]], m.roterende, rotor, 0);
    drejX([[5, -94], [R_VENT, -94], [R_VENT, -92], [5, -92]], m.roterende, rotor, 0);
    drejX([[5, -100], [12, -100], [12, -94], [5, -94]], m.roterende, rotor, 0);
    for (let k = 0; k < 32; k++) {
      const g = new T.Group();
      g.rotation.x = (2 * Math.PI * k) / 32;
      const sk = kasse(-130, -94, R_VENT - 13, R_VENT - 1, -0.75, 0.75, m.roterende, g);
      sk.rotation.x = 0.45;
      rotor.add(g);
    }
    // Kondensatoren over motoren
    const kond = new T.Mesh(new T.CylinderGeometry(mm(15), mm(15), mm(50), 24), sort);
    kond.rotation.z = Math.PI / 2;
    kond.position.set(mm(-205), mm(Y_SKILLE - VÆG - 15), mm(-70)); // under skillevæggen
    gruppe.add(kond);
    // Luftspjældet: en klap over indtaget, hængslet foroven og åbnet ind i huset
    const spjæld = new T.Group();
    spjæld.position.set(mm((xI0 + xI1) / 2), mm(yI1), mm(-D_SIDE + VÆG));
    spjæld.rotation.x = -0.7;
    kasse(xI0 - (xI0 + xI1) / 2, xI1 - (xI0 + xI1) / 2, -(yI1 - yI0), 0, 0, 2, std(0x6c737c, 0.4, 0.5), spjæld);
    gruppe.add(spjæld);
    const spjældVinkel = -0.7;
    // Styreboksen og lufttrykvagten oven på skillevæggen; resetknappen bag på huset
    kasse(-238, -180, Y_SKILLE, 262, -118, -60, sort);
    const reset = new T.Mesh(new T.CylinderGeometry(mm(9), mm(9), mm(6), 24), std(0xc0392b, 0.1, 0.4));
    reset.rotation.z = Math.PI / 2;
    reset.position.set(mm(X_HUS0 - 3), mm(245), mm(-89));
    gruppe.add(reset);
    kasse(-175, -140, Y_SKILLE, 222, -118, -88, std(0x3d4248, 0.1, 0.6));
    kabel([[-140, 200, -100], [-137, 185, -100], [-137, 165, -100], [-128, 140, -96]], 2, std(0x9aa0a6, 0.1, 0.6)); // trykslangen ned foran skillevæggen til ventilatoren

    // Brænderrøret med konisk ende, flangen med krave og spændeskrue, pakningen
    drejX([[D_RØR / 2 - 3, X_HUS1], [D_RØR / 2, X_HUS1], [D_RØR / 2, 70], [45.5, H], [42.5, H], [D_RØR / 2 - 3, 70]], m.staalSnit);
    drejX([[D_RØR / 2 + 0.5, -30], [62, -30], [62, -11], [D_RØR / 2 + 0.5, -11]], hus);
    stang([-20, Y_RØR + 62, 0], [-20, Y_RØR + 72, 0], 4, m.staalSnit);
    stang([-20, Y_RØR + 72, 0], [-20, Y_RØR + 77, 0], 7, m.staalSnit);
    const flangeHuller = () => {
      const huller = [rund(0, Y_RØR, D_RØR / 2 + 0.5)];
      for (let i = 0; i < 4; i++) {
        const v = Math.PI / 4 + (i * Math.PI) / 2;
        const [u0, v0] = [BOLT_R0 * Math.cos(v), Y_RØR + BOLT_R0 * Math.sin(v)];
        const [u1, v1] = [BOLT_R1 * Math.cos(v), Y_RØR + BOLT_R1 * Math.sin(v)];
        const sl = new T.Path();
        sl.absarc(mm(u1), mm(v1), mm(4.5), v - Math.PI / 2, v + Math.PI / 2, false);
        sl.absarc(mm(u0), mm(v0), mm(4.5), v + Math.PI / 2, v + (3 * Math.PI) / 2, false);
        huller.push(sl);
      }
      return huller;
    };
    const flangeForm = Array.from({ length: 48 }, (_, i) => [94 * Math.cos((2 * Math.PI * i) / 48), Y_RØR + 94 * Math.sin((2 * Math.PI * i) / 48)] as [number, number]);
    opX(flangeForm, -11, -3, hus, flangeHuller());
    opX(flangeForm, -3, 0, m.pakning, flangeHuller());

    // Gasvejen: tilslutningen på toppen, hovedholderen med målestuds, det lodrette rør og gasrøret frem til gashovedet
    opY(firkant(-104, X_HUS1 - 1, -32, 32), B_HUS, 300, hus, [rund(X_GAS, 0, 11)]);
    drejY([[8, Y_RØR + 11], [11, Y_RØR + 11], [11, 313], [8, 313]], messing, X_GAS);
    // Rørbøjningen fra det lodrette rør til gasrøret (åbne flader, så boringen ses gennem knækket)
    for (const r of [8, 11]) {
      const bøjning = new T.Mesh(new T.TorusGeometry(mm(11), mm(r), 16, 24, Math.PI / 2), messing);
      bøjning.userData.åben = true;
      bøjning.rotation.z = Math.PI;
      bøjning.position.set(mm(X_GAS + 11), mm(Y_RØR + 11), 0);
      gruppe.add(bøjning);
    }
    drejY([[8, 313], [24, 313], [24, C_TOP], [8, C_TOP]], messing, X_GAS);
    stang([X_GAS, 290, -32], [X_GAS, 290, -44], 4, messing); // målestudsen
    drejX([[8, X_GAS + 11], [11, X_GAS + 11], [11, X_GASHOVED], [8, X_GASHOVED]], messing);
    // Gashovedet med en krans af huller og huller i forsiden
    drejX([[8, X_GASHOVED], [16, X_GASHOVED], [16, 64], [13, 70], [0, 70], [0, 64], [8, 64]], messing);
    for (let i = 0; i < 10; i++) {
      const v = (2 * Math.PI * (i + 0.5)) / 10;
      stang([56, Y_RØR + 15.6 * Math.sin(v), 15.6 * Math.cos(v)], [56, Y_RØR + 16.4 * Math.sin(v), 16.4 * Math.cos(v)], 1.8, mørk);
    }
    for (let i = 0; i < 6; i++) {
      const v = (2 * Math.PI * i) / 6;
      stang([69.6, Y_RØR + 7 * Math.sin(v), 7 * Math.cos(v)], [70.4, Y_RØR + 7 * Math.sin(v), 7 * Math.cos(v)], 1.5, mørk);
    }
    // Luftfordeleren: nav på gasrøret, skrå vinger og en ring
    drejX([[11, X_FORD], [18, X_FORD], [18, X_FORD + 6], [11, X_FORD + 6]], m.staalSnit);
    drejX([[40, X_FORD], [42.5, X_FORD], [42.5, X_FORD + 16], [40, X_FORD + 16]], m.staalSnit);
    for (let i = 0; i < 8; i++) {
      const g = new T.Group();
      g.position.y = mm(Y_RØR);
      g.rotation.x = Math.PI / 8 + (i * Math.PI) / 4;
      const vinge = kasse(X_FORD, X_FORD + 16, 18, 40, -1, 1, m.staalSnit, g);
      vinge.rotation.y = 0.6;
      gruppe.add(g);
    }
    // Reguleringsstangen bag gasrøret med sin føring på skillevæggen
    drejX([[0, -232], [4, -232], [4, -91], [0, -91]], m.staalSnit);
    drejX([[4, -232], [10, -232], [10, -222], [4, -222]], hus);
    kasse(-232, -222, Y_SKILLE, Y_RØR - 10, -5, 5, hus);
    // Tændelektroden over og ioniseringssonden under gasrøret, med keramiske isolatorer og holderen på gasrøret
    const yEl = Y_RØR + R_EL;
    const ySo = Y_RØR - R_EL;
    const xSpids = X_FORD + EL_A;
    const ySpids = Y_RØR + 16 + GNIST;
    drejX([[0, -40], [1.2, -40], [1.2, xSpids - 4], [0, xSpids - 4]], m.staalSnit, gruppe, yEl);
    stang([xSpids - 4, yEl, 0], [xSpids, ySpids, 0], 1.2, m.staalSnit);
    drejX([[1.2, -12], [4.5, -12], [4.5, 20], [1.2, 20]], m.keramik, gruppe, yEl);
    drejX([[0, -40], [1.5, -40], [1.5, 98], [0, 98]], m.staalSnit, gruppe, ySo);
    drejX([[1.5, -12], [4.5, -12], [4.5, X_FORD], [1.5, X_FORD]], m.keramik, gruppe, ySo);
    kasse(-6, 2, Y_RØR + 11, yEl - 4.5, -3, 3, messing);
    kasse(-6, 2, ySo + 4.5, Y_RØR - 11, -3, 3, messing);
    // Tændkablet og sondekablet fra styreboksen gennem åbningen i husets forside
    kabel([[-180, 245, -80], [-130, 250, -50], [X_GAS, 256, -24], [-73, yEl, -14], [-50, yEl, -3], [-41, yEl, 0]], 2.5, std(0xe8e6df, 0.05, 0.7));
    kabel([[-180, 205, -80], [-130, 202, -50], [X_GAS, 204, -24], [-73, ySo, -14], [-50, ySo, -3], [-41, ySo, 0]], 2, std(0xb3202a, 0.05, 0.7));

    // Gnisten, flammen og strømmene; afspilningen viser en start
    const gnistLag = new T.Group();
    const gnist = stang([xSpids, ySpids, 0], [xSpids, Y_RØR + 16, 0], 0.8, new T.MeshBasicMaterial({ color: 0xcfe9ff }), gnistLag);
    gruppe.add(gnistLag);
    const flammeLag = new T.Group();
    const flamme = new T.Group();
    flamme.position.set(mm(56), mm(Y_RØR), 0);
    // Flammen hænger om gashovedet og luftfordeleren, bredest lidt foran hovedet, så sonden står i den
    const profil = [[18, 0], [34, 20], [42, 55], [52, 110], [42, 160], [0, 200]].map(([r, x]) => new T.Vector2(mm(r), mm(x)));
    const kegle = new T.Mesh(new T.LatheGeometry(profil, 32), new T.MeshBasicMaterial({ color: 0x5aa0ff, transparent: true, opacity: 0.35, depthWrite: false, side: T.DoubleSide }));
    kegle.userData.åben = true;
    kegle.rotation.z = -Math.PI / 2; // drejeaksen langs x
    flamme.add(kegle);
    flammeLag.add(flamme);
    gruppe.add(flammeLag);
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const luft = strømbånd(T, [P([[(xI0 + xI1) / 2, 70, -D_SIDE - 40], [(xI0 + xI1) / 2, 70, -90], [-150, 80, -40], [-128, Y_VENT + 20, 0], [-112, 160, 6], [-110, 200, 15], [-92, 228, 20], [X_HUS1, 262, 20], [0, 272, 15], [X_FORD + 8, 266, 10], [75, 255, 8], [140, 245, 6]])], {
      start: TRYKFARVER.lav, slut: TRYKFARVER.midt, radius: mm(5), fart: 0.5, antal: 14, opacitet: 0.9,
    });
    const gas = strømbånd(T, [P([[X_GAS, C_TOP + 30, 4], [X_GAS, 300, 4], [X_GAS, 246, 4], [-84, 236, 4], [-74, 232, 4], [-40, 232, 4], [X_FORD, 232, 4], [52, 233, 4], [56, 244, 4], [62, 254, 4], [95, 262, 4]])], {
      start: 0xf2c14e, slut: 0xe8a23a, radius: mm(3), fart: 0.45, antal: 10, opacitet: 0.9,
    });
    const gasLag = new T.Group();
    gasLag.add(gas.gruppe);
    gruppe.add(luft.gruppe, gasLag);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    const PERIODE = 15; // forskylning, sikkerhedstid med gnist, drift og stop
    const stil = (t: number) => {
      const f = ((t % PERIODE) + PERIODE) % PERIODE;
      const gasPå = f >= 5 && f < 13;
      gas.gruppe.visible = gasPå;
      gnist.visible = f >= 5 && f < 8 && Math.floor(f * 14) % 2 === 0; // sikkerhedstiden
      const s = gasPå ? Math.min(1, (f - 5) / 0.6) : 0;
      flamme.visible = s > 0.02;
      flamme.scale.setScalar(Math.max(s, 0.02));
    };
    stil(0);
    return {
      gruppe,
      ankre: {
        gb_roer: p(20, Y_RØR + D_RØR / 2 - 1.5),
        gb_fordeler: p(X_FORD + 8, Y_RØR + 41.25),
        gb_gashoved: p(66, Y_RØR + 10),
        gb_elektrode: p(4, yEl + 4.5),
        gb_sonde: p(70, ySo),
        gb_gasroer: p(X_GAS - 16, 319),
        gb_stang: p(-165, Y_RØR + 4),
        gb_flange: p(-7, Y_RØR + 86),
        gb_hus: p(X_HUS0 + VÆG / 2, 150),
        gb_hjul: p(-93, Y_VENT + R_VENT),
        gb_motor: p(-188, Y_VENT + 46),
        gb_kond: p(-205, 175, -70),
        gb_spjaeld: p((xI0 + xI1) / 2, yI1 - ((yI1 - yI0) / 2) * Math.cos(spjældVinkel), -D_SIDE + VÆG - ((yI1 - yI0) / 2) * Math.sin(spjældVinkel)),
        gb_trykvagt: p(-152, 222, -103),
        gb_styring: p(-209, 262, -89),
        gb_luft: p(0, 272, 15),
        gb_gas: p(X_GAS, 290, 4),
        gb_gnist: p(xSpids, Y_RØR + 18),
        gb_flamme: p(170, Y_RØR + 30),
      },
      lagObjekter: { tryk: [luft.gruppe, gasLag, gnistLag, flammeLag] },
      kamera: { position: [3.6, 6.4, 12.2], mål: [0.1, 2.7, 0] },
      opdater(t) {
        rotor.rotation.x = t * 12;
        luft.opdater(t);
        gas.opdater(t);
        stil(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        gasInd: { punkt: p(X_GAS, C_TOP), retning: new T.Vector3(0, 1, 0), dn: 15 },
      },
    };
  },
};

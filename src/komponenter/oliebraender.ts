// Oliebrænder (trykforstøvningsbrænder) Riello 40 F10, tegnet efter Riello's installationsvejledning (2902451, 12/2020):
// målene A til F (husets højde og bredde, lufttubens diameter og længde, husets dybde og lufttubens højde), flangens
// mål, delelisten et til tyve og tegningerne af skuffen med dyse, tændelektroder og turbulator (elektrodernes afstand
// til dysen står på tegningen). Husets indre (ventilatorhjulet), motorens og pumpens placering på hver sin side af
// huset og godstykkelserne er antaget; det står i kilde.antaget.
// x går langs brænderen med flangen ved x = 0 og flammen mod +x; y er højden fra husets bund; z på tværs med motoren
// mod +z og pumpen mod −z. Snittet fjerner den øverste forreste kvart (z > 0 og y over akslen), så lufttuben med
// skuffen, ventilatorhjulet og motoren ses skåret gennem deres akse.
import type * as THREE from 'three';
import { drej, materialer, modUret, sekskant, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra vejledningen (F10). Mål i mm.
const A = 262; // husets højde
const B = 305; // husets bredde
const C = 204; // husets bund → lufttubens top
const D = 100; // lufttubens diameter
const E = 127; // flangen → lufttubens ende
const F = 265; // flangen → husets bagkant
const FL_B = 215; // flangens bredde
const FL_H = 180; // og højde
const EL_AFST = 4; // mellem elektrodernes spidser
const EL_OVER = 5; // elektroderne over dysens akse
const EL_FOR = 4.5; // elektrodernes spidser foran dysen (4 til 5)
// Antaget
const Y_TUBE = C - D / 2; // lufttubens akse
const X_HUS1 = -35; // husets forside (lufttuben går ind her)
const X_HUS0 = -F; // husets bagkant
const VÆG = 5;
const X_AKSEL = -150; // ventilatorens, motorens og pumpens fælles aksel (langs z)
const Y_AKSEL = 100;
const R_HJUL = 62;
const T_FLANGE = 8;

export const oliebraender: Komponent = {
  id: 'oliebraender',
  titel: 'Oliebrænder',
  beskrivelse: 'Oliebrænder til en kedel, skåret op: motoren driver ventilatoren og oliepumpen på samme aksel. Pumpen trykker olien gennem dysen, som forstøver den, ventilatoren blæser luft gennem lufttuben, turbulatoren hvirvler luften om oliestrålen, og tændelektroderne tænder blandingen. Styreboksen overvåger flammen.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'Riello 40 F10 Installation Manual',
    udgiver: 'Riello',
    udgave: '2902451 (9), 12/2020',
    url: 'https://www.riello.com/north-america/products/burners?action=download&id=3726312-0450504de9809d536e6f6532d953f8e0',
    model: '40 F10 (et trin, let fyringsolie)',
    maal: [
      'Husets højde og bredde, lufttubens diameter og længde, husets dybde og lufttubens højde (målene A til F)',
      'Monteringsflangens bredde og højde',
      'Delene efter delelisten (et til tyve) og skuffen med dyseholder, dyse, tændelektroder og turbulator',
      'Elektrodernes afstand til hinanden og til dysen (tegningen af elektrodeindstillingen)',
    ],
    antaget: [
      'Husets indre med ventilatorhjulet, motorens og pumpens placering på hver sin side af huset og akslens højde er antaget',
      'Godstykkelserne, turbulatorens og dysens størrelse, styreboksens og pumpens form og portenes placering er antaget',
      'Røret fra pumpen til oliestrengen inde i huset er ikke vist; olien er vist fra oliestrengen',
      'Flammen er vist som en kegle foran brænderen',
    ],
    stykliste: 'Delelisten i vejledningen (burner components, et til tyve) og tegningerne af skuffen',
  },
  dele: [
    { navn: 'Lufttube', label: 'ob_tube' },
    { navn: 'Endekegle', label: 'ob_kegle' },
    { navn: 'Turbulator', label: 'ob_turb' },
    { navn: 'Dyse med dyseholder', label: 'ob_dyse' },
    { navn: 'Tændelektroder', label: 'ob_elek' },
    { navn: 'Oliestreng', label: 'ob_streng' },
    { navn: 'Flange med pakning', label: 'ob_flange' },
    { navn: 'Justerbar krave', label: 'ob_krave' },
    { navn: 'Hus', label: 'ob_hus' },
    { navn: 'Ventilatorhjul', label: 'ob_hjul' },
    { navn: 'Motor', label: 'ob_motor' },
    { navn: 'Kondensator', label: 'ob_kond' },
    { navn: 'Oliepumpe med trykregulering', label: 'ob_pumpe' },
    { navn: 'Magnetventil', label: 'ob_spole' },
    { navn: 'Luftspjæld med hydraulisk stempel', label: 'ob_spjaeld' },
    { navn: 'Styreboks med resetknap', label: 'ob_styring' },
  ],
  labels: [
    { id: 'ob_tube', lag: 'dele', gruppe: 'Brænderhoved', navn: 'Lufttube', def: 'Tuben fører luften fra ventilatoren ind i fyrrummet. Den sidder i kedlens front.' },
    { id: 'ob_kegle', lag: 'dele', gruppe: 'Brænderhoved', navn: 'Endekegle', def: 'Keglen forrest på tuben samler luften om flammen, så den brænder stabilt.' },
    { id: 'ob_turb', lag: 'dele', gruppe: 'Brænderhoved', navn: 'Turbulator', def: 'Skiven med slidser giver luften hvirvel, så den blandes godt med oliestrålen. Den kan flyttes for at indstille luften efter dysen.' },
    { id: 'ob_dyse', lag: 'dele', gruppe: 'Brænderhoved', navn: 'Dyse', def: 'Dysen forstøver olien til en kegle af fine dråber. Dysens størrelse og pumpetrykket bestemmer, hvor meget olie der brændes.' },
    { id: 'ob_elek', lag: 'dele', gruppe: 'Brænderhoved', navn: 'Tændelektroder', def: 'Højspænding fra tændtransformeren giver en gnist mellem spidserne lige over og foran dysen.' },
    { id: 'ob_streng', lag: 'dele', gruppe: 'Brænderhoved', navn: 'Oliestreng', def: 'Røret fører olien fra pumpen frem til dyseholderen.' },
    { id: 'ob_flange', lag: 'dele', gruppe: 'Brænderhoved', navn: 'Flange', def: 'Brænderen boltes på kedlens front med flangen, og pakningen tætner mod fyrrummet.' },
    { id: 'ob_krave', lag: 'dele', gruppe: 'Brænderhoved', navn: 'Justerbar krave', def: 'Med kraven indstilles, hvor langt tuben går ind i fyrrummet.' },
    { id: 'ob_hus', lag: 'dele', gruppe: 'Hus og drift', navn: 'Hus', def: 'Huset rummer ventilatoren og bærer motoren, pumpen, styreboksen og lufttuben.' },
    { id: 'ob_hjul', lag: 'dele', gruppe: 'Hus og drift', navn: 'Ventilatorhjul', def: 'Hjulet suger luft ind gennem spjældet og blæser den ud i lufttuben.' },
    { id: 'ob_motor', lag: 'dele', gruppe: 'Hus og drift', navn: 'Motor', def: 'Motoren driver både ventilatoren og oliepumpen på samme aksel.' },
    { id: 'ob_kond', lag: 'dele', gruppe: 'Hus og drift', navn: 'Kondensator', def: 'Kondensatoren giver den enfasede motor et drejefelt, så den kan starte.' },
    { id: 'ob_pumpe', lag: 'dele', gruppe: 'Hus og drift', navn: 'Oliepumpe', def: 'Tandhjulspumpen suger olien fra tanken og holder et fast tryk til dysen. Overskydende olie går retur.' },
    { id: 'ob_spole', lag: 'dele', gruppe: 'Hus og drift', navn: 'Magnetventil', def: 'Spolen åbner for olien til dysen, når forskylningen er færdig, og lukker straks, hvis flammen går ud.' },
    { id: 'ob_spjaeld', lag: 'dele', gruppe: 'Hus og drift', navn: 'Luftspjæld', def: 'Spjældet lukker for luften, når brænderen står stille, så kedlen ikke køles af træk. Olietrykket åbner det gennem et lille stempel.' },
    { id: 'ob_styring', lag: 'dele', gruppe: 'Hus og drift', navn: 'Styreboks', def: 'Styreboksen styrer start, tænding og forskylning og overvåger flammen med en fotocelle. Går flammen ud, stopper den brænderen, og lampen i resetknappen lyser.' },
    { id: 'ob_luft', lag: 'tryk', navn: 'Forbrændingsluft', def: 'Luften suges ind gennem spjældet, blæses gennem tuben og hvirvles om oliestrålen af turbulatoren.' },
    { id: 'ob_olie', lag: 'tryk', navn: 'Olie', def: 'Pumpen trykker olien gennem oliestrengen til dysen, der forstøver den.' },
    { id: 'ob_flamme', lag: 'tryk', navn: 'Flamme', def: 'Flammen brænder i kedlens fyrrum foran brænderhovedet.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 80; // 1 enhed = 80 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0), new T.Plane(new T.Vector3(0, -1, 0), mm(Y_AKSEL))];
    const m = materialer(T, { x: snit, z: snit, kryds: true });
    const std = (farve: number, metal = 0.3, ru = 0.6) => new T.MeshStandardMaterial({ color: farve, metalness: metal, roughness: ru, side: T.DoubleSide, clippingPlanes: snit, clipIntersection: true });
    const hus = m.hus;
    const blik = std(0x5f6672);
    const kobber = std(0xb87333, 0.5, 0.45);
    const messing = std(0xc9a227, 0.6, 0.35);
    const rød = std(0xc0392b, 0.1, 0.5);
    const gruppe = new T.Group();
    const rotor = new T.Group(); // ventilatorhjul, motorens rotor og akslen drejer om z gennem (X_AKSEL, Y_AKSEL)
    rotor.position.set(mm(X_AKSEL), mm(Y_AKSEL), 0);
    gruppe.add(rotor);

    const V2 = (a: number, b: number) => new T.Vector2(mm(a), mm(b));
    const ekstruder = (f: THREE.Shape, dybde: number, mat: THREE.Material) => new T.Mesh(new T.ExtrudeGeometry(modUret(T, f, 32), { depth: mm(dybde), bevelEnabled: false, curveSegments: 32 }), mat);
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), mat);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      gruppe.add(me);
    };
    // Form i (x, y) trukket langs z, evt. med runde huller [x, y, r]
    const opZ = (pkt: [number, number][], z0: number, z1: number, mat: THREE.Material, huller: [number, number, number][] = []) => {
      const f = new T.Shape(pkt.map(([x, y]) => V2(x, y)));
      for (const [x, y, r] of huller) f.holes.push(new T.Path().absarc(mm(x), mm(y), mm(r), 0, 2 * Math.PI, true));
      const me = ekstruder(f, z1 - z0, mat);
      me.position.z = mm(z0);
      gruppe.add(me);
    };
    // Form i (z, y) trukket langs x: formens (u, v) = (−z, y)
    const opX = (pkt: [number, number][], x0: number, x1: number, mat: THREE.Material, huller: [number, number, number][] = []) => {
      const f = new T.Shape(pkt.map(([z, y]) => V2(-z, y)));
      for (const [z, y, r] of huller) f.holes.push(new T.Path().absarc(mm(-z), mm(y), mm(r), 0, 2 * Math.PI, true));
      const me = ekstruder(f, x1 - x0, mat);
      me.rotation.y = Math.PI / 2;
      me.position.x = mm(x0);
      gruppe.add(me);
    };
    const firkant = (a0: number, a1: number, b0: number, b1: number): [number, number][] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
    // Drejet del om lufttubens akse (langs x): profil [r, x]
    const tube = (profil: [number, number][], mat: THREE.Material, y = Y_TUBE, z = 0) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.position.set(0, mm(y), mm(z));
      g.add(drej(T, mmP(profil), mat, { segmenter: 48 }));
      gruppe.add(g);
      return g;
    };
    // Drejet del om akslen (langs z): profil [r, z]
    const aksel = (profil: [number, number][], mat: THREE.Material, mål: THREE.Object3D = gruppe, x = X_AKSEL, y = Y_AKSEL) => {
      const g = new T.Group();
      if (mål === gruppe) g.position.set(mm(x), mm(y), 0);
      g.add(drej(T, mmP(profil), mat, { segmenter: 48 }));
      mål.add(g);
    };

    // Huset: en skal med bagvæg, forvæg (med hul til lufttuben), sider (med hul til akslen), top og bund
    const zH = B / 2;
    // Bagvæggen med luftindtaget (åbningen, som spjældet lukker)
    const [zI0, zI1, yI0, yI1] = [-100, 20, 110, 180];
    kasse(X_HUS0, X_HUS0 + VÆG, 0, yI0, -zH, zH, hus);
    kasse(X_HUS0, X_HUS0 + VÆG, yI1, A, -zH, zH, hus);
    kasse(X_HUS0, X_HUS0 + VÆG, yI0, yI1, -zH, zI0, hus);
    kasse(X_HUS0, X_HUS0 + VÆG, yI0, yI1, zI1, zH, hus);
    opX(firkant(-zH, zH, 0, A), X_HUS1 - VÆG, X_HUS1, hus, [[0, Y_TUBE, D / 2 + 1]]);
    for (const [z0, z1] of [[-zH, -zH + VÆG], [zH - VÆG, zH]]) opZ(firkant(X_HUS0 + VÆG, X_HUS1 - VÆG, 0, A), z0, z1, hus, [[X_AKSEL, Y_AKSEL, 9]]);
    kasse(X_HUS0 + VÆG, X_HUS1 - VÆG, A - VÆG, A, -zH + VÆG, zH - VÆG, hus);
    kasse(X_HUS0 + VÆG, X_HUS1 - VÆG, 0, VÆG, -zH + VÆG, zH - VÆG, hus);
    // Ventilatorhjulet: nav, bagskive, forring og lige skovle, på akslen
    aksel([[8, -30], [20, -30], [20, 30], [8, 30]], m.roterende, rotor);
    aksel([[20, 26], [R_HJUL, 26], [R_HJUL, 30], [20, 30]], m.roterende, rotor);
    aksel([[R_HJUL - 14, -30], [R_HJUL, -30], [R_HJUL, -26], [R_HJUL - 14, -26]], m.roterende, rotor);
    for (let k = 0; k < 24; k++) {
      const v = (2 * Math.PI * k) / 24;
      const g = new T.Group();
      g.rotation.z = v;
      const sk = new T.Mesh(new T.BoxGeometry(mm(14), mm(1.5), mm(52)), m.roterende);
      sk.position.set(mm(R_HJUL - 7), 0, 0);
      g.add(sk);
      rotor.add(g);
    }
    // Akslen gennem huset fra pumpen til motoren
    aksel([[0, -zH - 40], [8, -zH - 40], [8, zH + 105], [0, zH + 105]], m.staalSnit, rotor);
    // Motoren på +z-siden: hus med køleribber, stator med viklingshoveder og rotor
    const zM0 = zH;
    const zM1 = zH + 110;
    aksel([[44, zM0], [52, zM0], [52, zM1], [9, zM1], [9, zM1 - 6], [44, zM1 - 6]], hus);
    aksel([[30, zM0 + 20], [44, zM0 + 20], [44, zM1 - 25], [30, zM1 - 25]], blik);
    for (const [z0, z1] of [[zM0 + 10, zM0 + 20], [zM1 - 25, zM1 - 15]]) aksel([[32, z0], [42, z0], [42, z1], [32, z1]], kobber);
    aksel([[8, zM0 + 22], [29, zM0 + 22], [29, zM1 - 27], [8, zM1 - 27]], blik, rotor);
    // Kondensatoren på husets side under motoren (lavt, uden for snittet)
    const kond = new T.Mesh(new T.CylinderGeometry(mm(16), mm(16), mm(55), 24), std(0x2b2f34, 0.1, 0.6));
    kond.rotation.z = Math.PI / 2;
    kond.position.set(mm(-212), mm(30), mm(zH + 16));
    gruppe.add(kond);
    // Oliepumpen på −z-siden med trykregulering, porte og magnetventilens spole
    const zP0 = -zH - 85;
    kasse(X_AKSEL - 40, X_AKSEL + 40, Y_AKSEL - 38, Y_AKSEL + 38, zP0, -zH, std(0x8a8f96, 0.5, 0.4));
    const port = (x: number, y: number, z: number, akse: 'x' | 'y' | 'z', l: number, r: number, mat: THREE.Material) => {
      const c = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), mm(l), 16), mat);
      if (akse === 'x') c.rotation.z = Math.PI / 2;
      if (akse === 'z') c.rotation.x = Math.PI / 2;
      c.position.set(mm(x), mm(y), mm(z));
      gruppe.add(c);
    };
    port(X_AKSEL, Y_AKSEL, zP0 - 8, 'z', 16, 7, messing); // trykregulering
    port(X_AKSEL - 20, Y_AKSEL - 46, zP0 + 30, 'y', 16, 6, messing); // olie ind
    port(X_AKSEL + 20, Y_AKSEL - 46, zP0 + 30, 'y', 16, 6, messing); // retur
    port(X_AKSEL + 48, Y_AKSEL, zP0 + 30, 'x', 16, 5, messing); // manometer
    port(X_AKSEL - 48, Y_AKSEL, zP0 + 30, 'x', 16, 5, messing); // vakuummeter
    port(X_AKSEL, Y_AKSEL + 58, zP0 + 40, 'y', 40, 17, std(0x2b2f34, 0.1, 0.6)); // spolen
    // Luftspjældet og det hydrauliske stempel bag på huset
    const spjæld = new T.Group(); // hængslet i indtagets overkant, åbnet ind i huset
    spjæld.position.set(mm(X_HUS0 + VÆG), mm(yI1), mm((zI0 + zI1) / 2));
    spjæld.rotation.z = (50 * Math.PI) / 180;
    const flap = new T.Mesh(new T.BoxGeometry(mm(2), mm(yI1 - yI0), mm(zI1 - zI0)), std(0x6c737c, 0.4, 0.5));
    flap.position.set(mm(1), mm(-(yI1 - yI0) / 2), 0);
    spjæld.add(flap);
    gruppe.add(spjæld);
    port(X_HUS0 - 7.5, (yI0 + yI1) / 2, zI0 - 18, 'x', 15, 9, messing); // det hydrauliske stempel på bagvæggen
    // Styreboksen med sokkel og resetknap på toppen
    kasse(-220, -90, A, A + 8, -62, 62, std(0x2b2f34, 0.1, 0.6));
    kasse(-215, -95, A + 8, A + 62, -55, 55, std(0x3d4248, 0.1, 0.6));
    port(-120, A + 68, -30, 'y', 12, 7, rød);

    // Lufttuben med endekegle, den justerbare krave og flangen med pakning
    tube([[D / 2 - 1.5, X_HUS1], [D / 2, X_HUS1], [D / 2, E - 22], [D / 2 - 1.5, E - 22]], m.staalSnit);
    tube([[D / 2 - 1.5, E - 22], [D / 2, E - 22], [D / 2 - 6, E], [D / 2 - 7.5, E]], m.staalSnit);
    tube([[D / 2, -T_FLANGE - 12], [D / 2 + 7, -T_FLANGE - 12], [D / 2 + 7, -T_FLANGE], [D / 2, -T_FLANGE]], m.staalSnit); // kraven ligger an mod flangen
    opX(firkant(-FL_B / 2, FL_B / 2, Y_TUBE - FL_H / 2, Y_TUBE + FL_H / 2), -T_FLANGE, 0, hus, [[0, Y_TUBE, D / 2 + 1]]);
    opX(firkant(-FL_B / 2 + 10, FL_B / 2 - 10, Y_TUBE - FL_H / 2 + 10, Y_TUBE + FL_H / 2 - 10), 0, 2, m.pakning, [[0, Y_TUBE, D / 2 + 1]]);
    // Skuffen: oliestreng, dyseholder, dyse, turbulator og to tændelektroder med keramiske isolatorer
    const xDyse = E - 15; // dysens spids
    const yStreng = Y_TUBE - 14;
    tube([[0, -96], [3, -96], [3, xDyse - 30], [0, xDyse - 30]], m.staalSnit, yStreng); // begynder uden for ventilatorhjulet
    tube([[3, xDyse - 30], [9, xDyse - 30], [9, xDyse - 12], [3, xDyse - 12]], messing);
    const hex = new T.Group();
    hex.rotation.y = Math.PI / 2;
    hex.position.set(0, mm(Y_TUBE), 0);
    hex.add(sekskant(T, mm(8), mm(xDyse - 12), mm(xDyse - 3), messing));
    gruppe.add(hex);
    tube([[0, xDyse - 3], [5, xDyse - 3], [2, xDyse], [0, xDyse]], messing);
    // Turbulatoren: en skive med et nøglehul, så elektroderne går igennem foroven, på en bøsning om dyseholderen
    tube([[9, xDyse - 17], [11, xDyse - 17], [11, xDyse - 5], [9, xDyse - 5]], m.staalSnit);
    {
      const f = new T.Shape().absarc(0, mm(Y_TUBE), mm(D / 2 - 6), 0, 2 * Math.PI, false);
      const a = Math.asin(6 / 9);
      const hul = Array.from({ length: 25 }, (_, i) => {
        const v = Math.PI / 2 + a + ((2 * Math.PI - 2 * a) * i) / 24;
        return V2(9 * Math.cos(v), Y_TUBE + 9 * Math.sin(v));
      });
      f.holes.push(new T.Path([...hul, V2(6, Y_TUBE + 30), V2(-6, Y_TUBE + 30)]));
      const me = ekstruder(f, 4, m.staalSnit);
      me.rotation.y = Math.PI / 2;
      me.position.x = mm(xDyse - 5);
      gruppe.add(me);
    }
    // Dyseholderen bæres af en plade fra oliestrengen
    kasse(xDyse - 28, xDyse - 14, yStreng, Y_TUBE - 5, -2, 2, messing);
    // Elektroderne løber over dyseholderen og bøjer ned, så spidserne står over og foran dysen
    const yEl = Y_TUBE + 18;
    const stang = (a: number[], b: number[], r: number, mat: THREE.Material) => {
      const [p0, p1] = [new T.Vector3(...a.map(mm)), new T.Vector3(...b.map(mm))];
      const c = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), p0.distanceTo(p1), 12), mat);
      c.position.copy(p0).add(p1).multiplyScalar(0.5);
      c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), p1.clone().sub(p0).normalize());
      gruppe.add(c);
    };
    for (const s of [-1, 1]) {
      const z = (s * EL_AFST) / 2;
      tube([[0, 20], [1.2, 20], [1.2, xDyse - 2], [0, xDyse - 2]], m.staalSnit, yEl, z);
      stang([xDyse - 2, yEl, z], [xDyse + EL_FOR, Y_TUBE + EL_OVER, z], 1.2, m.staalSnit);
      tube([[0, 25], [4, 25], [4, 80], [0, 80]], m.keramik, yEl, z);
    }
    kasse(60, 66, yStreng, yEl, -4, 4, messing); // holderen fra oliestrengen op til elektroderne

    // Flammen foran brænderen og strømmene: luft ind ved spjældet, gennem hjulet og tuben; olie fra pumpen til dysen
    const flamme = new T.Mesh(new T.ConeGeometry(mm(85), mm(330), 32, 1, true), new T.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: 0.35, depthWrite: false, side: T.DoubleSide }));
    flamme.userData.åben = true;
    flamme.rotation.z = Math.PI / 2; // spidsen mod dysen
    flamme.position.set(mm(xDyse + 170), mm(Y_TUBE), 0);
    gruppe.add(flamme);
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const luft = strømbånd(T, [P([[X_HUS0 - 90, 145, 6], [X_HUS0, 145, 6], [X_HUS0 + 40, 140, 6], [X_AKSEL, Y_AKSEL + 45, 6], [X_AKSEL + 55, 150, 6], [X_HUS1 - 15, Y_TUBE + 28, 6], [10, Y_TUBE + 32, 6], [xDyse - 8, Y_TUBE + 30, 6], [E, Y_TUBE + 20, 6], [E + 80, Y_TUBE + 14, 6]])], {
      start: TRYKFARVER.lav, slut: TRYKFARVER.midt, radius: mm(5), fart: 0.5, antal: 12, opacitet: 0.9,
    });
    const olie = strømbånd(T, [P([[-96, yStreng, 6], [-60, yStreng, 6], [xDyse - 32, yStreng, 6], [xDyse - 20, Y_TUBE - 4, 6], [xDyse, Y_TUBE, 6]])], {
      start: TRYKFARVER.midt, slut: TRYKFARVER.høj, radius: mm(3), fart: 0.4, antal: 8, opacitet: 0.9,
    });
    gruppe.add(luft.gruppe, olie.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    const hjulAnker = p(X_AKSEL, Y_AKSEL + R_HJUL - 7, 0);
    return {
      gruppe,
      ankre: {
        ob_tube: p(40, Y_TUBE + D / 2 - 0.75),
        ob_kegle: p(E - 11, Y_TUBE + D / 2 - 3.5),
        ob_turb: p(xDyse - 3, Y_TUBE + 28),
        ob_dyse: p(xDyse - 7, Y_TUBE + 4),
        ob_elek: p(50, yEl),
        ob_streng: p(-40, yStreng),
        ob_flange: p(-T_FLANGE / 2, Y_TUBE + 75),
        ob_krave: p(-T_FLANGE - 8, Y_TUBE + D / 2 + 3.5),
        ob_hus: p(X_HUS0 + VÆG / 2, 200),
        ob_hjul: hjulAnker,
        ob_motor: p(X_AKSEL + 48, Y_AKSEL, zM0 + 55),
        ob_kond: p(-212, 30, zH + 32),
        ob_pumpe: p(X_AKSEL + 40, Y_AKSEL, zP0 + 40),
        ob_spole: p(X_AKSEL, Y_AKSEL + 78, zP0 + 40),
        ob_spjaeld: p(X_HUS0 + VÆG + 1 + 35 * Math.sin((50 * Math.PI) / 180), 180 - 35 * Math.cos((50 * Math.PI) / 180), -60),
        ob_styring: p(-150, A + 35, 0),
        ob_luft: p(10, Y_TUBE + 32, 6),
        ob_olie: p(-60, yStreng, 6),
        ob_flamme: p(xDyse + 170, Y_TUBE, 0),
      },
      lagObjekter: { tryk: [luft.gruppe, olie.gruppe, flamme] },
      kamera: { position: [4.4, 7.0, 9.6], mål: [-1.0, 1.8, -0.3] },
      opdater(t) {
        const v = t * 3;
        rotor.rotation.z = v;
        luft.opdater(t);
        olie.opdater(t);
        // Hjulets label følger den skovl, der står nærmest toppen (der er en fireogtyvendedel omgang mellem skovlene)
        const trin = (2 * Math.PI) / 24;
        const k = Math.round((Math.PI / 2 - v) / trin);
        const a = v + k * trin;
        hjulAnker.set(mm(X_AKSEL + (R_HJUL - 7) * Math.cos(a)), mm(Y_AKSEL + (R_HJUL - 7) * Math.sin(a)), 0);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        olieInd: { punkt: p(X_AKSEL - 20, Y_AKSEL - 54, zP0 + 30), retning: new T.Vector3(0, -1, 0), dn: 10 },
        olieRetur: { punkt: p(X_AKSEL + 20, Y_AKSEL - 54, zP0 + 30), retning: new T.Vector3(0, -1, 0), dn: 10 },
      },
    };
  },
};

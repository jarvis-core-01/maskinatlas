// Stempelpumpe (tre-cylindret plungerpumpe) Cat Pumps 3CP1120, tegnet efter Cat Pumps' datablad (3CP PLUNGER PUMPS,
// marts 2026): specifikationerne (stempeldiameter, slaglængde, omdrejningstal, flow, tryk, akseldiameter, porte og de
// ydre mål) og sprængtegningen (krumtaphus med bagdæksel og oliepåfyldning, krumtapaksel med to akseltappe, plejlstænger,
// stempelstænger med olietætning, keramiske stempler, lav- og højtrykstætning i tætningshuset, suge- og trykventiler
// med sæde, ventil, fjeder og holder, propper og pumpehoved). Delenes indre mål er antaget efter sprængtegningen.
// Krumtapakslen ligger langs x, stemplerne langs z med pumpehovedet foran (+z), y er op. Pumpen er skåret i halve
// gennem det midterste stempel (x > 0 er væk), så de bevægelige dele og ventilerne ses.
// Pumpehovedet er bygget af plader: kammeret og ventilboringerne er kantede hulrum mellem mellemvæggene, og
// ventilerne sidder i dæk, der skiller sugekanalen forneden og trykkanalen foroven fra kamrene.
import type * as THREE from 'three';
import { drej, fjeder, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet. Mål i mm.
const D_STEMPEL = 18; // boring
const SLAG = 12.7;
const L_STEMPEL = 43; // stemplet M18 x 43
const D_AKSEL = 16.5;
const BREDDE = 231 - 8; // langs krumtapakslen med begge akseltappe (målene 231 x 223 x 145)
const LÆNGDE = 231; // fra bagdækslet til pumpehovedets forside
const HØJDE = 145;
// Antaget
const E = SLAG / 2; // excentricitet
const DELING = 40; // mellem stemplerne
const Z_AKSEL = -30; // krumtapakslens akse
const L_PLEJL = 50;
const Z_HUS0 = -80;
const Z_HUS1 = 50; // krumtaphusets forside
const Z_HOVED0 = 80; // pumpehovedets bagside
const Z_HOVED1 = Z_HUS0 - 6 + LÆNGDE; // pumpehovedets forside
const Z_VENTIL = 128; // ventilernes akse
const X_HUS = 70;
const Y_HUS = 58;
const Y_HOVED = 42;
const Y_INDE = 36; // hovedets top og bund er plader herfra og ud
const Z_HALS = 14; // stempelstangens hals begynder (fra stiften)
const Z_STEMPEL = 37; // stemplet begynder
const L_FJ = 7; // ventilfjedrenes længde
const Y_SUG = -30; // sugekanalen
const Y_TRYK = 31; // trykkanalen

export const stempelpumpe: Komponent = {
  id: 'stempelpumpe',
  titel: 'Stempelpumpe',
  beskrivelse: 'Tre-cylindret stempelpumpe (plungerpumpe), skåret i halve gennem det midterste stempel: en excenteraksel driver tre plejlstænger og stempelstænger med keramiske stempler. Når et stempel trækkes tilbage, suger det væske ind gennem sugeventilen; når det skubbes frem, trykker det væsken ud gennem trykventilen.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'Data sheet, 3CP Plunger Pumps',
    udgiver: 'Cat Pumps',
    udgave: 'Marts 2026',
    url: 'https://www.catpumps.com/sites/default/files/2026-03/3CP1120_P.pdf',
    model: '3CP1120',
    maal: [
      'Stempeldiameter, slaglængde og stemplets længde, akseldiameter og de ydre mål (specifikationerne og stykliste)',
      'Omdrejningstal, flow og trykområde, to sugeporte og to trykporte (specifikationerne)',
      'Delene efter sprængtegningen: krumtaphus med bagdæksel og oliepåfyldning, krumtapaksel med to akseltappe, plejlstænger, stempelstænger med olietætning, keramiske stempler, lav- og højtrykstætning, suge- og trykventiler og pumpehoved',
    ],
    antaget: [
      'Delenes indre mål, afstanden mellem stemplerne, plejlstængernes længde og kanalerne i pumpehovedet er antaget efter sprængtegningen',
      'Krumtapakslen er tegnet med excentre, som sprængtegningen viser',
      'Kammeret og ventilboringerne er tegnet som kantede hulrum, og ventilernes holdere som broer over boringen',
      'Ventilernes løft er tegnet større end i virkeligheden, så det kan ses',
    ],
    stykliste: 'Sprængtegningens stykliste',
  },
  dele: [
    { navn: 'Krumtaphus', label: 'sp_hus' },
    { navn: 'Krumtapaksel', label: 'sp_aksel' },
    { navn: 'Plejlstang', label: 'sp_plejl' },
    { navn: 'Stempelstang med olietætning', label: 'sp_stang' },
    { navn: 'Keramisk stempel', label: 'sp_stempel' },
    { navn: 'Lav- og højtrykstætning', label: 'sp_taet' },
    { navn: 'Sugeventil', label: 'sp_sugev' },
    { navn: 'Trykventil', label: 'sp_trykv' },
    { navn: 'Pumpehoved', label: 'sp_hoved' },
  ],
  labels: [
    { id: 'sp_hus', lag: 'dele', gruppe: 'Drivende del', navn: 'Krumtaphus', def: 'Huset rummer krumtapakslen og plejlstængerne i et oliebad. Olien fyldes på foroven.' },
    { id: 'sp_aksel', lag: 'dele', gruppe: 'Drivende del', navn: 'Krumtapaksel', def: 'Akslen har tre excentre, forskudt en tredjedel omgang, så de tre stempler skiftes til at trykke, og strømmen bliver jævn.' },
    { id: 'sp_plejl', lag: 'dele', gruppe: 'Drivende del', navn: 'Plejlstang', def: 'Plejlstangen omsætter excentrets drejning til stempelstangens frem- og tilbagegående bevægelse.' },
    { id: 'sp_stang', lag: 'dele', gruppe: 'Drivende del', navn: 'Stempelstang', def: 'Stempelstangen glider i en boring i husets forvæg. Olietætningen holder olien i huset og væsken ude.' },
    { id: 'sp_stempel', lag: 'dele', gruppe: 'Drivende del', navn: 'Keramisk stempel', def: 'Det keramiske stempel sidder som et rør på stempelstangen. Det er hårdt og glat, så tætningerne slides mindst muligt, og det fortrænger væsken i pumpehovedet.' },
    { id: 'sp_taet', lag: 'dele', gruppe: 'Væskedel', navn: 'Tætninger', def: 'En lavtrykstætning og en højtrykstætning sidder i spor om stemplet. Væsken smører og køler dem.' },
    { id: 'sp_sugev', lag: 'dele', gruppe: 'Væskedel', navn: 'Sugeventil', def: 'Når stemplet trækkes tilbage, falder trykket i kammeret, og sugeventilen løfter sig mod fjederen, så væsken strømmer ind nedefra.' },
    { id: 'sp_trykv', lag: 'dele', gruppe: 'Væskedel', navn: 'Trykventil', def: 'Når stemplet skubbes frem, stiger trykket i kammeret, og sugeventilen lukker. Når trykket er højere end i trykkanalen, åbner trykventilen.' },
    { id: 'sp_hoved', lag: 'dele', gruppe: 'Væskedel', navn: 'Pumpehoved', def: 'Hovedet har et kammer til hvert stempel, en sugekanal forneden og en trykkanal foroven, med porte i begge sider.' },
    { id: 'sp_sug', lag: 'tryk', navn: 'Sugeside', def: 'Væsken løber ind ved lavt tryk gennem sugekanalen og op gennem sugeventilerne.' },
    { id: 'sp_tryk', lag: 'tryk', navn: 'Trykside', def: 'Væsken presses ud gennem trykventilerne til trykkanalen. Trykket bestemmes af modstanden efter pumpen, for eksempel en dyse.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 30; // 1 enhed = 30 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(-1, 0, 0), 0)];
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.45, metalness: 0.4, side: T.DoubleSide, clippingPlanes: snit, ...ekstra });
    const alu = mat(0xc4c8ce, { metalness: 0.3, roughness: 0.55 });
    const messing = mat(0xd2b25c, { metalness: 0.6, roughness: 0.3 });
    const stål = mat(0xa3abb4, { metalness: 0.6, roughness: 0.3 });
    const keramik = mat(0xf2f1ea, { metalness: 0.05, roughness: 0.2 });
    const gummi = mat(0x232528, { roughness: 0.9 });
    const sort = mat(0x2a2d32, { roughness: 0.7 });
    const fjMat = mat(0x8c96a3, { metalness: 0.7, roughness: 0.3 }); // skæres med resten
    const gruppe = new T.Group();
    const xcs = [-DELING, 0, DELING];

    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), m);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      far.add(me);
      return me;
    };
    // Drejet del om en akse langs z gennem (x, y): profil [r, z]
    const langsZ = (profil: [number, number][], m: THREE.Material, x: number, y: number, far: THREE.Object3D = gruppe, seg = 32) => {
      const me = drej(T, mmP(profil), m, { segmenter: seg });
      me.position.set(mm(x), mm(y), 0);
      far.add(me);
      return me;
    };
    // Drejet del om en akse langs x gennem (y, z): profil [r, x]
    const langsX = (profil: [number, number][], m: THREE.Material, y: number, z: number, far: THREE.Object3D = gruppe, seg = 32) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.position.set(0, mm(y), mm(z));
      g.add(drej(T, mmP(profil), m, { segmenter: seg }));
      far.add(g);
      return g;
    };
    // Drejet del om en lodret akse gennem (x, z): profil [r, y]
    const lodret = (profil: [number, number][], m: THREE.Material, x: number, z: number, far: THREE.Object3D = gruppe, seg = 32) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.position.set(mm(x), 0, mm(z));
      g.add(drej(T, mmP(profil), m, { segmenter: seg }));
      far.add(g);
      return g;
    };
    // Plader med huller: en form i to akser, trukket ud langs den tredje
    const form = (pkt: [number, number][], huller: THREE.Path[] = []) => {
      const v = pkt.map(([a, b]) => new T.Vector2(mm(a), mm(b)));
      if (T.ShapeUtils.isClockWise(v)) v.reverse();
      const s = new T.Shape(v);
      s.holes.push(...huller);
      return s;
    };
    const rekt = (a0: number, a1: number, b0: number, b1: number): [number, number][] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
    const cirkel = (a: number, b: number, r: number) => {
      const h = new T.Path();
      h.absarc(mm(a), mm(b), mm(r), 0, Math.PI * 2, false);
      return h;
    };
    const træk = (s: THREE.Shape | THREE.Shape[], dybde: number, m: THREE.Material) => {
      const me = new T.Mesh(new T.ExtrudeGeometry(s, { depth: mm(dybde), bevelEnabled: false, curveSegments: 24 }), m);
      gruppe.add(me);
      return me;
    };
    const pladeX = (s: THREE.Shape | THREE.Shape[], x0: number, x1: number, m: THREE.Material) => {
      const me = træk(s, x1 - x0, m); // formens (a, b) = (z, y)
      me.rotation.y = -Math.PI / 2;
      me.position.x = mm(x1);
    };
    const pladeY = (s: THREE.Shape | THREE.Shape[], y0: number, y1: number, m: THREE.Material) => {
      const me = træk(s, y1 - y0, m); // formens (a, b) = (x, −z)
      me.rotation.x = -Math.PI / 2;
      me.position.y = mm(y0);
    };
    const pladeZ = (s: THREE.Shape | THREE.Shape[], z0: number, z1: number, m: THREE.Material) => {
      const me = træk(s, z1 - z0, m); // formens (a, b) = (x, y)
      me.position.z = mm(z0);
    };

    // Krumtaphuset: sidevægge med lejehuller, top og bund, bagdæksel, forvæg med boringer til stempelstængerne,
    // lejedæksler, oliepåfyldning og fødder
    const v = 6;
    const side = form(rekt(Z_HUS0, Z_HUS1, -Y_HUS, Y_HUS), [cirkel(Z_AKSEL, 0, 14)]);
    pladeX(side, -X_HUS, -X_HUS + v, alu);
    pladeX(side, X_HUS - v, X_HUS, alu);
    kasse(-X_HUS + v, X_HUS - v, -Y_HUS, -Y_HUS + v, Z_HUS0, Z_HUS1, alu);
    kasse(-X_HUS + v, X_HUS - v, Y_HUS - v, Y_HUS, Z_HUS0, Z_HUS1, alu);
    kasse(-X_HUS, X_HUS, -Y_HUS, Y_HUS, Z_HUS0 - 6, Z_HUS0, sort); // bagdækslet
    pladeZ(form(rekt(-X_HUS + v, X_HUS - v, -Y_HUS + v, Y_HUS - v), xcs.map((xc) => cirkel(xc, 0, 12))), Z_HUS1 - 8, Z_HUS1, alu); // forvæggen
    lodret([[0, Y_HUS], [10, Y_HUS], [10, Y_HUS + 10], [8, Y_HUS + 14], [0, Y_HUS + 14]], sort, 0, -10); // oliepåfyldning
    for (const s of [-1, 1]) {
      langsX(s > 0 ? [[8.5, X_HUS], [26, X_HUS], [26, X_HUS + 8], [8.5, X_HUS + 8]] : [[8.5, -X_HUS - 8], [26, -X_HUS - 8], [26, -X_HUS], [8.5, -X_HUS]], alu, 0, Z_AKSEL);
      kasse(s > 0 ? X_HUS - 30 : -X_HUS, s > 0 ? X_HUS : -X_HUS + 30, -HØJDE / 2, -Y_HUS, Z_HUS0 + 10, Z_HUS0 + 50, alu); // fod
    }

    // Krumtapakslen med tre excentre (en tredjedel omgang imellem) og akseltappe i begge ender; den drejer.
    // Kernen er tyndere ud for excentrene, så plejlstængernes storender går fri af den.
    const aksel = new T.Group();
    aksel.position.set(0, 0, mm(Z_AKSEL));
    gruppe.add(aksel);
    const kerne: [number, number][] = [[0, -BREDDE / 2], [D_AKSEL / 2, -BREDDE / 2], [D_AKSEL / 2, -X_HUS], [14, -X_HUS]];
    for (const xc of xcs) kerne.push([14, xc - 8], [10, xc - 8], [10, xc + 8], [14, xc + 8]);
    kerne.push([14, X_HUS], [D_AKSEL / 2, X_HUS], [D_AKSEL / 2, BREDDE / 2], [0, BREDDE / 2]);
    langsX(kerne, stål, 0, 0, aksel);
    xcs.forEach((xc, i) => {
      const ex = new T.Group();
      ex.rotation.x = (i * 2 * Math.PI) / 3;
      aksel.add(ex);
      langsX([[0, xc - 8], [17, xc - 8], [17, xc + 8], [0, xc + 8]], stål, E, 0, ex);
    });

    // Pr. cylinder: plejlstang, stempelstang med stempel, tætningshus med tætninger, og i hovedet ventilerne
    const plejl: THREE.Group[] = [];
    const stang: THREE.Group[] = [];
    const sugeDisk: THREE.Group[] = [];
    const trykDisk: THREE.Group[] = [];
    const sugeFj: THREE.Group[] = [];
    const trykFj: THREE.Group[] = [];
    for (const xc of xcs) {
      // Plejlstangen: storende om excentret, lille ende om tappen i stempelstangens krydshoved
      const pl = new T.Group();
      gruppe.add(pl);
      plejl.push(pl);
      langsX([[17.5, xc - 7.5], [23, xc - 7.5], [23, xc + 7.5], [17.5, xc + 7.5]], messing, 0, 0, pl);
      kasse(xc - 5, xc + 5, -5, 5, 20, L_PLEJL - 6, messing, pl);
      langsX([[5, xc - 6], [9, xc - 6], [9, xc + 6], [5, xc + 6]], messing, 0, L_PLEJL, pl);
      // Stempelstangen: et hult krydshoved om plejlstangens lille ende, tappen, halsen gennem forvæggen,
      // og det keramiske stempel på en stift med holder foran
      const st = new T.Group();
      gruppe.add(st);
      stang.push(st);
      langsZ([[10, -12], [12, -12], [12, Z_HALS], [6, Z_HALS], [6, Z_STEMPEL], [0, Z_STEMPEL], [0, 10], [10, 10]], stål, xc, 0, st);
      langsX([[0, xc - 11], [5, xc - 11], [5, xc + 11], [0, xc + 11]], stål, 0, 0, st);
      langsZ([[3.2, Z_STEMPEL], [D_STEMPEL / 2, Z_STEMPEL], [D_STEMPEL / 2, Z_STEMPEL + L_STEMPEL], [3.2, Z_STEMPEL + L_STEMPEL]], keramik, xc, 0, st);
      langsZ([[0, Z_STEMPEL], [3, Z_STEMPEL], [3, Z_STEMPEL + L_STEMPEL + 4], [0, Z_STEMPEL + L_STEMPEL + 4]], stål, xc, 0, st);
      langsZ([[3, Z_STEMPEL + L_STEMPEL], [8, Z_STEMPEL + L_STEMPEL], [8, Z_STEMPEL + L_STEMPEL + 4], [3, Z_STEMPEL + L_STEMPEL + 4]], stål, xc, 0, st);
      // Olietætningen i forvæggen; tætningshuset mellem huset og hovedet med spor til lav- og højtrykstætningen
      langsZ([[6, Z_HUS1 - 8], [12, Z_HUS1 - 8], [12, Z_HUS1], [6, Z_HUS1]], gummi, xc, 0);
      langsZ([[9.3, Z_HUS1], [17, Z_HUS1], [17, Z_HOVED0], [13, Z_HOVED0], [13, Z_HOVED0 - 6], [9.3, Z_HOVED0 - 6], [9.3, Z_HOVED0 - 9], [13, Z_HOVED0 - 9], [13, Z_HOVED0 - 14], [9.3, Z_HOVED0 - 14]], messing, xc, 0);
      langsZ([[D_STEMPEL / 2, Z_HOVED0 - 14], [13, Z_HOVED0 - 14], [13, Z_HOVED0 - 9], [D_STEMPEL / 2, Z_HOVED0 - 9]], gummi, xc, 0);
      langsZ([[D_STEMPEL / 2, Z_HOVED0 - 6], [13, Z_HOVED0 - 6], [13, Z_HOVED0], [D_STEMPEL / 2, Z_HOVED0]], gummi, xc, 0);
      // Ventilerne: sæde, ventil og fjeder; sugeventilen under kammeret, trykventilen over. Fjedrene trykkes sammen,
      // når ventilen løfter sig; deres anden ende hviler mod holderen.
      for (const op of [-1, 1]) {
        const yS = op < 0 ? -22 : 14; // sædets underside
        lodret([[5, yS], [8, yS], [8, yS + 4], [5, yS + 4]], stål, xc, Z_VENTIL); // sædet
        const disk = new T.Group();
        gruppe.add(disk);
        (op < 0 ? sugeDisk : trykDisk).push(disk);
        lodret([[0, yS + 4], [7, yS + 4], [7, yS + 6], [0, yS + 6]], stål, xc, Z_VENTIL, disk);
        const fj = new T.Group();
        fj.position.set(mm(xc), mm(yS + 6), mm(Z_VENTIL));
        fj.rotation.x = -Math.PI / 2; // langs y
        fj.add(fjeder(T, mm(4.5), mm(0.7), 0, mm(L_FJ), 4, fjMat));
        gruppe.add(fj);
        (op < 0 ? sugeFj : trykFj).push(fj);
        // Proppen i hovedets top eller bund over ventilboringen
        lodret(op < 0 ? [[0, -Y_HOVED - 5], [11, -Y_HOVED - 5], [11, -Y_HOVED], [9, -Y_HOVED], [9, -Y_INDE], [0, -Y_INDE]] : [[0, Y_INDE], [9, Y_INDE], [9, Y_HOVED], [11, Y_HOVED], [11, Y_HOVED + 5], [0, Y_HOVED + 5]], messing, xc, Z_VENTIL);
      }
      // Sugeventilens holder: en bro over boringen mellem mellemvæggene
      kasse(xc - DELING / 2 + 1, xc + DELING / 2 - 1, -22 + 6 + L_FJ, -22 + 8 + L_FJ, Z_VENTIL - 3, Z_VENTIL + 3, stål);
    }

    // Pumpehovedet af plader: bagplade med kamrenes boringer, blokken over og under kamrene og forvæggen,
    // mellemvægge mellem kamrene, ender med kanalerne, top og bund med propperne, og dækkene med ventilsæderne
    const hx = 62; // hovedets halve bredde
    const hi = 59; // til enderne
    const zK = Z_HOVED0 + 4; // kamrene begynder bag bagpladen
    const zB0 = Z_VENTIL - 9;
    const zB1 = Z_VENTIL + 9;
    pladeZ(form(rekt(-hx, hx, -Y_HOVED, Y_HOVED), xcs.map((xc) => cirkel(xc, 0, 10.5))), Z_HOVED0, zK, messing);
    pladeX([form(rekt(zK, zB0, 10.5, Y_INDE)), form(rekt(zK, zB0, -Y_INDE, -10.5)), form(rekt(zB1, Z_HOVED1, -Y_INDE, Y_INDE))], -hi, hi, messing);
    const mellem = form([[zK, -10.5], [zB0, -10.5], [zB0, -18], [zB1, -18], [zB1, 14], [zB0, 14], [zB0, 10.5], [zK, 10.5]]);
    for (const s of [-1, 1]) pladeX(mellem, s * DELING / 2 - 1, s * DELING / 2 + 1, messing);
    const ende = form(rekt(zK, Z_HOVED1, -Y_INDE, Y_INDE), [cirkel(Z_VENTIL, Y_SUG, 5.5), cirkel(Z_VENTIL, Y_TRYK, 4.5)]);
    pladeX(ende, -hx, -hi, messing);
    pladeX(ende, hi, hx, messing);
    const topBund = form(rekt(-hx, hx, -Z_HOVED1, -zK), xcs.map((xc) => cirkel(xc, -Z_VENTIL, 9)));
    pladeY(topBund, Y_INDE, Y_HOVED, messing);
    pladeY(topBund, -Y_HOVED, -Y_INDE, messing);
    const dæk = form(rekt(-hi, hi, -zB1, -zB0), xcs.map((xc) => cirkel(xc, -Z_VENTIL, 8)));
    pladeY(dæk, -22, -18, messing);
    pladeY(dæk, 14, 18, messing);
    kasse(-hi, hi, 14 + 6 + L_FJ, 14 + 8 + L_FJ, Z_VENTIL - 3, Z_VENTIL + 3, stål); // trykventilernes holder
    // Portene i begge ender
    for (const [y, r] of [[Y_SUG, 5.5], [Y_TRYK, 4.5]] as const) {
      for (const s of [-1, 1]) langsX(s > 0 ? [[r, hx], [r + 6, hx], [r + 6, hx + 10], [r, hx + 10]] : [[r, -hx - 10], [r + 6, -hx - 10], [r + 6, -hx], [r, -hx]], messing, y, Z_VENTIL);
    }

    // Strømmene for det midterste stempel: ind ad sugekanalen og op gennem sugeventilen; videre op gennem
    // trykventilen og ud ad trykkanalen
    const P = (pkt: [number, number, number][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const zv = Z_VENTIL;
    const sug = strømbånd(T, [P([[-hx - 30, Y_SUG, zv], [-hx, Y_SUG, zv], [-20, Y_SUG, zv], [-4, Y_SUG, zv], [1, -27, zv], [1, -20, zv], [1, -15, zv - 7.8], [1, -10, zv - 7], [1, -4, zv - 5], [1, 0, zv - 3]])], {
      start: TRYKFARVER.lav, radius: mm(1.5), fart: 0.5, antal: 6, opacitet: 0.9,
    });
    const tryk = strømbånd(T, [P([[1, 0, zv - 3], [1, 7, zv - 1], [1, 13, zv], [1, 17, zv], [1, 21, zv - 7.8], [1, 26, zv - 7], [1, 31, zv - 4], [-4, 32, zv], [-20, Y_TRYK, zv], [-hx, Y_TRYK, zv], [-hx - 30, Y_TRYK, zv]])], {
      start: TRYKFARVER.midt, slut: TRYKFARVER.høj, radius: mm(1.5), fart: 0.5, antal: 6, opacitet: 0.9,
    });
    gruppe.add(sug.gruppe, tryk.gruppe);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    const ankerStempel = p(0, D_STEMPEL / 2, 0);
    const ankerPlejl = p(0, 0, 0);
    const ankerStang = p(0, 6, 0);
    const ankerSugev = p(0, -17, Z_VENTIL + 6);
    const ankerTrykv = p(0, 19, Z_VENTIL + 6);
    const stil = (t: number) => {
      const vinkel = t * 2.5;
      aksel.rotation.x = -vinkel;
      for (let i = 0; i < 3; i++) {
        // Excentrets midte i yz-planet og stemplets stilling (krumtapmekanisme)
        const θ = (i * 2 * Math.PI) / 3 - vinkel;
        const ye = E * Math.cos(θ);
        const ze = E * Math.sin(θ);
        const zStift = ze + Math.sqrt(L_PLEJL ** 2 - ye ** 2);
        plejl[i].position.set(0, mm(ye), mm(Z_AKSEL + ze));
        plejl[i].rotation.x = Math.asin(ye / L_PLEJL);
        stang[i].position.z = mm(Z_AKSEL + zStift);
        // Ventilerne: sugeventilen løfter, når stemplet trækkes tilbage; trykventilen, når det skubbes frem
        const tilbage = Math.cos(θ); // > 0, når stemplet går mod akslen
        const løftS = 3 * Math.max(0, tilbage);
        const løftT = 3 * Math.max(0, -tilbage);
        sugeDisk[i].position.y = mm(løftS);
        trykDisk[i].position.y = mm(løftT);
        sugeFj[i].position.y = mm(-22 + 6 + løftS);
        sugeFj[i].scale.z = (L_FJ - løftS) / L_FJ;
        trykFj[i].position.y = mm(14 + 6 + løftT);
        trykFj[i].scale.z = (L_FJ - løftT) / L_FJ;
        if (i === 1) {
          ankerPlejl.set(0, mm(ye / 2), mm(Z_AKSEL + (ze + zStift) / 2));
          ankerSugev.y = mm(-17 + løftS);
          ankerTrykv.y = mm(19 + løftT);
        }
      }
      ankerStempel.z = stang[1].position.z + mm(Z_STEMPEL + L_STEMPEL / 2);
      ankerStang.z = stang[1].position.z + mm(25);
    };
    stil(0);
    return {
      gruppe,
      ankre: {
        sp_hus: p(0, Y_HUS - 3, -40),
        sp_aksel: p(-BREDDE / 2 + 12, D_AKSEL / 2, Z_AKSEL),
        sp_plejl: ankerPlejl,
        sp_stang: ankerStang,
        sp_stempel: ankerStempel,
        sp_taet: p(0, 11, Z_HOVED0 - 11.5),
        sp_sugev: ankerSugev,
        sp_trykv: ankerTrykv,
        sp_hoved: p(0, 20, Z_HOVED1 - 4),
        sp_sug: p(-hx - 10, Y_SUG - 8, Z_VENTIL),
        sp_tryk: p(-hx - 10, Y_TRYK + 7, Z_VENTIL),
      },
      lagObjekter: { tryk: [sug.gruppe, tryk.gruppe] },
      kamera: { position: [10.6, 4.2, 6.2], mål: [-0.4, 0, 1.4] },
      opdater(t) {
        stil(t);
        sug.opdater(t);
        tryk.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        sugeport: { punkt: p(-hx - 10, Y_SUG, Z_VENTIL), retning: new T.Vector3(-1, 0, 0), dn: 15 },
        trykport: { punkt: p(-hx - 10, Y_TRYK, Z_VENTIL), retning: new T.Vector3(-1, 0, 0), dn: 10 },
      },
    };
  },
};

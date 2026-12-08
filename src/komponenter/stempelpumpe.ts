// Stempelpumpe (tre-cylindret plungerpumpe) Cat Pumps 3CP1120, tegnet efter Cat Pumps' datablad (3CP PLUNGER PUMPS,
// marts 2026): specifikationerne (stempeldiameter, slaglængde, omdrejningstal, flow, tryk, akseldiameter, porte og de
// ydre mål) og sprængtegningen (krumtaphus med bagdæksel og oliepåfyldning, krumtapaksel med to akseltappe, plejlstænger,
// stempelstænger med olietætning, keramiske stempler, lav- og højtrykstætning i tætningshuset, suge- og trykventiler
// med sæde, ventil, fjeder og holder, propper og pumpehoved). Delenes indre mål er antaget efter sprængtegningen.
// Krumtapakslen ligger langs x, stemplerne langs z med pumpehovedet foran (+z), y er op. Pumpen er skåret i halve
// gennem det midterste stempel (x > 0 er væk), så de bevægelige dele og ventilerne ses.
import type * as THREE from 'three';
import { drej, fjeder, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet. Mål i mm.
const D_STEMPEL = 18; // boring
const SLAG = 12.7;
const L_STEMPEL = 43; // stemplet M18 x 43
const D_AKSEL = 16.5;
const BREDDE = 231 - 8; // langs krumtapakslen med begge akseltappe (målene 231 x 223 x 145)
const LÆNGDE = 231;
const HØJDE = 145;
// Antaget
const E = SLAG / 2; // excentricitet
const DELING = 40; // mellem stemplerne
const Z_AKSEL = -20; // krumtapakslens akse
const L_PLEJL = 50;
const Z_HUS0 = -80;
const Z_HUS1 = 50; // krumtaphusets forside
const Z_HOVED0 = 66; // pumpehovedets bagside
const Z_HOVED1 = 140;
const Z_VENTIL = 118; // ventilernes akse
const X_HUS = 70;
const Y_HUS = 58;
const Y_HOVED = 42;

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
      'Delene efter sprængtegningen: krumtaphus, krumtapaksel med to akseltappe, plejlstænger, stempelstænger med olietætning, keramiske stempler, lav- og højtrykstætning, suge- og trykventiler og pumpehoved',
    ],
    antaget: [
      'Delenes indre mål, afstanden mellem stemplerne, plejlstængernes længde og kanalerne i pumpehovedet er antaget efter sprængtegningen',
      'Krumtapakslen er tegnet med excentre, som sprængtegningen viser',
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
    { id: 'sp_stang', lag: 'dele', gruppe: 'Drivende del', navn: 'Stempelstang', def: 'Stempelstangen glider i en boring i huset. Olietætningen holder olien i huset og væsken ude.' },
    { id: 'sp_stempel', lag: 'dele', gruppe: 'Drivende del', navn: 'Keramisk stempel', def: 'Det massive keramiske stempel er hårdt og glat, så tætningerne slides mindst muligt. Det fortrænger væsken i pumpehovedet.' },
    { id: 'sp_taet', lag: 'dele', gruppe: 'Væskedel', navn: 'Tætninger', def: 'En lavtrykstætning og en højtrykstætning sidder om stemplet. Væsken smører og køler dem.' },
    { id: 'sp_sugev', lag: 'dele', gruppe: 'Væskedel', navn: 'Sugeventil', def: 'Når stemplet trækkes tilbage, falder trykket i kammeret, og sugeventilen løfter sig mod fjederen og lukker væske ind nedefra.' },
    { id: 'sp_trykv', lag: 'dele', gruppe: 'Væskedel', navn: 'Trykventil', def: 'Når stemplet skubbes frem, stiger trykket, sugeventilen lukker, og trykventilen åbner op mod trykkanalen.' },
    { id: 'sp_hoved', lag: 'dele', gruppe: 'Væskedel', navn: 'Pumpehoved', def: 'Hovedet har et kammer til hvert stempel, en sugekanal forneden og en trykkanal foroven, med porte i begge sider.' },
    { id: 'sp_sug', lag: 'tryk', navn: 'Sugeside', def: 'Væsken løber ind ved lavt tryk gennem sugekanalen og op gennem sugeventilerne.' },
    { id: 'sp_tryk', lag: 'tryk', navn: 'Trykside', def: 'Væsken presses ud gennem trykventilerne til trykkanalen. Trykket bestemmes af det, pumpen leverer til.' },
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

    // Krumtaphuset: vægge, bagdæksel, forvæg med boringer til stempelstængerne, lejedæksler, oliepåfyldning og fødder
    const v = 6;
    kasse(-X_HUS, -X_HUS + v, -Y_HUS, Y_HUS, Z_HUS0, Z_HUS1, alu);
    kasse(X_HUS - v, X_HUS, -Y_HUS, Y_HUS, Z_HUS0, Z_HUS1, alu);
    kasse(-X_HUS + v, X_HUS - v, -Y_HUS, -Y_HUS + v, Z_HUS0, Z_HUS1, alu);
    kasse(-X_HUS + v, X_HUS - v, Y_HUS - v, Y_HUS, Z_HUS0, Z_HUS1, alu);
    kasse(-X_HUS, X_HUS, -Y_HUS, Y_HUS, Z_HUS0 - 6, Z_HUS0, sort); // bagdækslet
    kasse(-X_HUS + v, X_HUS - v, -Y_HUS + v, Y_HUS - v, Z_HUS1 - 8, Z_HUS1, alu); // forvæggen
    lodret([[0, Y_HUS], [10, Y_HUS], [10, Y_HUS + 10], [8, Y_HUS + 14], [0, Y_HUS + 14]], sort, 0, -10); // oliepåfyldning
    for (const s of [-1, 1]) {
      langsX(s > 0 ? [[0, X_HUS], [26, X_HUS], [26, X_HUS + 8], [0, X_HUS + 8]] : [[0, -X_HUS - 8], [26, -X_HUS - 8], [26, -X_HUS], [0, -X_HUS]], alu, 0, Z_AKSEL);
      kasse(s > 0 ? X_HUS - 30 : -X_HUS, s > 0 ? X_HUS : -X_HUS + 30, -HØJDE / 2, -Y_HUS, Z_HUS0 + 10, Z_HUS0 + 50, alu); // fod
    }

    // Krumtapakslen med tre excentre (en tredjedel omgang imellem) og akseltappe i begge ender; den drejer
    const aksel = new T.Group();
    aksel.position.set(0, 0, mm(Z_AKSEL));
    gruppe.add(aksel);
    langsX([[0, -BREDDE / 2], [D_AKSEL / 2, -BREDDE / 2], [D_AKSEL / 2, -X_HUS], [14, -X_HUS], [14, X_HUS], [D_AKSEL / 2, X_HUS], [D_AKSEL / 2, BREDDE / 2], [0, BREDDE / 2]], stål, 0, 0, aksel);
    for (let i = 0; i < 3; i++) {
      const xc = (i - 1) * DELING;
      const ex = new T.Group();
      ex.rotation.x = (i * 2 * Math.PI) / 3;
      aksel.add(ex);
      langsX([[0, xc - 8], [17, xc - 8], [17, xc + 8], [0, xc + 8]], stål, E, 0, ex);
    }

    // Pr. cylinder: plejlstang, stempelstang med stempel, tætningshus med tætninger, og i hovedet kammer og ventiler
    const plejl: THREE.Group[] = [];
    const stang: THREE.Group[] = [];
    const sugeDisk: THREE.Group[] = [];
    const trykDisk: THREE.Group[] = [];
    for (let i = 0; i < 3; i++) {
      const xc = (i - 1) * DELING;
      // Plejlstangen: storende om excentret, lille ende om stiften i stempelstangen
      const pl = new T.Group();
      gruppe.add(pl);
      plejl.push(pl);
      langsX([[17.5, xc - 7.5], [23, xc - 7.5], [23, xc + 7.5], [17.5, xc + 7.5]], messing, 0, 0, pl);
      kasse(xc - 5, xc + 5, -5, 5, 20, L_PLEJL - 6, messing, pl);
      langsX([[5, xc - 6], [9, xc - 6], [9, xc + 6], [5, xc + 6]], messing, 0, L_PLEJL, pl);
      // Stempelstangen (glider i forvæggen) med stift, og det keramiske stempel med holder foran
      const st = new T.Group();
      gruppe.add(st);
      stang.push(st);
      langsZ([[0, -14], [12, -14], [12, 14], [6, 14], [6, 36], [0, 36]], stål, xc, 0, st);
      langsX([[0, xc - 7], [5, xc - 7], [5, xc + 7], [0, xc + 7]], stål, 0, 0, st);
      langsZ([[3.2, 36], [D_STEMPEL / 2, 36], [D_STEMPEL / 2, 36 + L_STEMPEL], [3.2, 36 + L_STEMPEL]], keramik, xc, 0, st);
      langsZ([[0, 30], [3, 30], [3, 36 + L_STEMPEL + 4], [0, 36 + L_STEMPEL + 4]], stål, xc, 0, st);
      langsZ([[0, 36 + L_STEMPEL], [8, 36 + L_STEMPEL], [8, 36 + L_STEMPEL + 4], [0, 36 + L_STEMPEL + 4]], stål, xc, 0, st);
      // Olietætningen i forvæggen, tætningshuset mellem huset og hovedet med lav- og højtrykstætning
      langsZ([[6, Z_HUS1 - 8], [12, Z_HUS1 - 8], [12, Z_HUS1 - 2], [6, Z_HUS1 - 2]], gummi, xc, 0);
      langsZ([[D_STEMPEL / 2 + 0.3, Z_HUS1], [17, Z_HUS1], [17, Z_HOVED0], [D_STEMPEL / 2 + 0.3, Z_HOVED0]], messing, xc, 0);
      langsZ([[D_STEMPEL / 2, Z_HUS1 + 2], [D_STEMPEL / 2 + 4, Z_HUS1 + 2], [D_STEMPEL / 2 + 4, Z_HUS1 + 7], [D_STEMPEL / 2, Z_HUS1 + 7]], gummi, xc, 0);
      langsZ([[D_STEMPEL / 2, Z_HOVED0 - 6], [D_STEMPEL / 2 + 4, Z_HOVED0 - 6], [D_STEMPEL / 2 + 4, Z_HOVED0], [D_STEMPEL / 2, Z_HOVED0]], gummi, xc, 0);
      // Ventilerne i hovedet: sæde, ventil og fjeder; sugeventilen under kammeret, trykventilen over
      for (const op of [-1, 1]) {
        lodret(op < 0 ? [[5, -22], [9, -22], [9, -18], [5, -18]] : [[5, 14], [9, 14], [9, 18], [5, 18]], stål, xc, Z_VENTIL);
        const disk = new T.Group();
        gruppe.add(disk);
        (op < 0 ? sugeDisk : trykDisk).push(disk);
        lodret(op < 0 ? [[0, -18], [8, -18], [8, -16], [0, -16]] : [[0, 18], [8, 18], [8, 20], [0, 20]], stål, xc, Z_VENTIL, disk);
        const fj = new T.Group();
        fj.position.set(mm(xc), mm(op < 0 ? -16 : 20), mm(Z_VENTIL));
        fj.rotation.x = -Math.PI / 2; // langs y
        fj.add(fjeder(T, mm(5), mm(0.7), 0, mm(op < 0 ? 6 : 8), 4, fjMat));
        disk.add(fj);
        lodret(op < 0 ? [[0, -10], [7, -10], [7, -8], [0, -8]] : [[0, 28], [7, 28], [7, 30], [0, 30]], messing, xc, Z_VENTIL); // fjederholder
        lodret(op < 0 ? [[0, -Y_HOVED - 10], [9, -Y_HOVED - 10], [9, -Y_HOVED], [0, -Y_HOVED]] : [[0, Y_HOVED], [9, Y_HOVED], [9, Y_HOVED + 10], [0, Y_HOVED + 10]], messing, xc, Z_VENTIL); // prop
      }
    }

    // Pumpehovedet: en blok med kammer, ventilboringer og kanaler; her som skal, så snittet viser hulrummene
    const hb = 62;
    const hovedForm = new T.Shape([new T.Vector2(mm(Z_HOVED0), mm(-Y_HOVED)), new T.Vector2(mm(Z_HOVED1), mm(-Y_HOVED)), new T.Vector2(mm(Z_HOVED1), mm(Y_HOVED)), new T.Vector2(mm(Z_HOVED0), mm(Y_HOVED))]);
    const huller: [number, number, number, number][] = [
      [Z_HOVED0, Z_VENTIL + 8, -D_STEMPEL / 2 - 1.5, D_STEMPEL / 2 + 1.5], // kammeret
      [Z_VENTIL - 9, Z_VENTIL + 9, -Y_HOVED + 0.01, -10], // sugeventilens boring
      [Z_VENTIL - 9, Z_VENTIL + 9, 10, Y_HOVED - 0.01], // trykventilens boring
    ];
    for (const [z0, z1, y0, y1] of huller) hovedForm.holes.push(new T.Path([new T.Vector2(mm(z0), mm(y0)), new T.Vector2(mm(z0), mm(y1)), new T.Vector2(mm(z1), mm(y1)), new T.Vector2(mm(z1), mm(y0))]));
    // Hullerne er sat sammen til ét hul i midten: kammer og ventilboringer
    hovedForm.holes.length = 0;
    hovedForm.holes.push(new T.Path([
      new T.Vector2(mm(Z_HOVED0), mm(-D_STEMPEL / 2 - 1.5)), new T.Vector2(mm(Z_VENTIL - 9), mm(-D_STEMPEL / 2 - 1.5)), new T.Vector2(mm(Z_VENTIL - 9), mm(-Y_HOVED + 8)),
      new T.Vector2(mm(Z_VENTIL + 9), mm(-Y_HOVED + 8)), new T.Vector2(mm(Z_VENTIL + 9), mm(Y_HOVED - 8)), new T.Vector2(mm(Z_VENTIL - 9), mm(Y_HOVED - 8)),
      new T.Vector2(mm(Z_VENTIL - 9), mm(D_STEMPEL / 2 + 1.5)), new T.Vector2(mm(Z_HOVED0), mm(D_STEMPEL / 2 + 1.5)),
    ].reverse()));
    for (let i = 0; i < 3; i++) {
      const xc = (i - 1) * DELING;
      const me = new T.Mesh(new T.ExtrudeGeometry(hovedForm, { depth: mm(DELING - 2), bevelEnabled: false }), messing);
      me.rotation.y = -Math.PI / 2; // formens (u, v) = (z, y); dybden mod −x
      me.position.x = mm(xc + DELING / 2 - 1);
      gruppe.add(me);
    }
    // Ender og propperne i ventilboringernes ender, og kanalerne langs x med porte i siderne
    for (const s of [-1, 1]) kasse(s > 0 ? hb - 3 : -hb, s > 0 ? hb : -hb + 3, -Y_HOVED, Y_HOVED, Z_HOVED0, Z_HOVED1, messing);
    for (const [y, r] of [[-Y_HOVED + 4, 7], [Y_HOVED - 4, 6]] as const) {
      for (const s of [-1, 1]) langsX(s > 0 ? [[r, hb], [r + 6, hb], [r + 6, hb + 10], [r, hb + 10]] : [[r, -hb - 10], [r + 6, -hb - 10], [r + 6, -hb], [r, -hb]], messing, y, Z_VENTIL);
    }

    // Strømmene: ind ad sugekanalen og op gennem sugeventilen; ud gennem trykventilen og trykkanalen (midterste cylinder)
    const P = (pkt: [number, number, number][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const sug = strømbånd(T, [P([[-hb - 30, -Y_HOVED + 4, Z_VENTIL], [-hb, -Y_HOVED + 4, Z_VENTIL], [1, -Y_HOVED + 8, Z_VENTIL], [1, -20, Z_VENTIL], [1, -8, Z_VENTIL - 4], [1, 0, Z_VENTIL - 14]])], {
      start: TRYKFARVER.lav, radius: mm(2), fart: 0.5, antal: 6, opacitet: 0.9,
    });
    const tryk = strømbånd(T, [P([[1, 0, Z_VENTIL - 14], [1, 8, Z_VENTIL - 4], [1, 22, Z_VENTIL], [1, Y_HOVED - 8, Z_VENTIL], [-hb, Y_HOVED - 4, Z_VENTIL], [-hb - 30, Y_HOVED - 4, Z_VENTIL]])], {
      start: TRYKFARVER.midt, slut: TRYKFARVER.høj, radius: mm(2), fart: 0.5, antal: 6, opacitet: 0.9,
    });
    gruppe.add(sug.gruppe, tryk.gruppe);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    const ankerStempel = p(0, D_STEMPEL / 2, 60);
    const ankerPlejl = p(0, 5, Z_AKSEL + 30);
    const ankerStang = p(0, 12, Z_AKSEL + L_PLEJL);
    return {
      gruppe,
      ankre: {
        sp_hus: p(-X_HUS, Y_HUS - 10, -40),
        sp_aksel: p(-BREDDE / 2 + 12, D_AKSEL / 2, Z_AKSEL),
        sp_plejl: ankerPlejl,
        sp_stang: ankerStang,
        sp_stempel: ankerStempel,
        sp_taet: p(0, D_STEMPEL / 2 + 4, Z_HOVED0 - 3),
        sp_sugev: p(0, -17, Z_VENTIL + 8),
        sp_trykv: p(0, 19, Z_VENTIL + 8),
        sp_hoved: p(-hb, 20, Z_HOVED1 - 10),
        sp_sug: p(-hb - 20, -Y_HOVED + 4, Z_VENTIL),
        sp_tryk: p(-hb - 20, Y_HOVED - 4, Z_VENTIL),
      },
      lagObjekter: { tryk: [sug.gruppe, tryk.gruppe] },
      kamera: { position: [8.4, 4.8, 9.4], mål: [-0.4, 0, 1.8] },
      opdater(t) {
        const vinkel = t * 2.5;
        aksel.rotation.x = -vinkel;
        for (let i = 0; i < 3; i++) {
          // Excentrets midte i yz-planet og stemplets stilling (krumtapmekanisme)
          const φ = vinkel + (i * 2 * Math.PI) / 3;
          const ye = -E * Math.sin(-φ);
          const ze = E * Math.cos(-φ);
          const zStift = ze + Math.sqrt(L_PLEJL ** 2 - ye ** 2);
          const hældning = Math.asin(ye / L_PLEJL);
          plejl[i].position.set(0, mm(ye), mm(Z_AKSEL + ze));
          plejl[i].rotation.x = hældning;
          stang[i].position.z = mm(Z_AKSEL + zStift);
          // Ventilerne: sugeventilen løfter, når stemplet går tilbage; trykventilen, når det går frem
          const fart = -Math.sin(-φ); // stemplets fart frem (fortegn)
          sugeDisk[i].position.y = mm(fart < 0 ? 3 * -fart : 0);
          trykDisk[i].position.y = mm(fart > 0 ? 3 * fart : 0);
        }
        ankerStempel.z = stang[1].position.z + mm(36 + L_STEMPEL / 2);
        ankerPlejl.set(0, plejl[1].position.y + mm(5), plejl[1].position.z + mm(L_PLEJL / 2));
        ankerStang.z = stang[1].position.z + mm(20);
        sug.opdater(t);
        tryk.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        sugeport: { punkt: p(-hb - 10, -Y_HOVED + 4, Z_VENTIL), retning: new T.Vector3(-1, 0, 0), dn: 15 },
        trykport: { punkt: p(-hb - 10, Y_HOVED - 4, Z_VENTIL), retning: new T.Vector3(-1, 0, 0), dn: 10 },
      },
    };
  },
};

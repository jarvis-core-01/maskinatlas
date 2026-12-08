// Separator (tallerkenseparator) til mineralsk olie, Alfa Laval MIB 303 som renser (purifier), fritstående. De ydre
// mål er fra Alfa Laval's produktfolder (EMD00056EN): målskitsen af den fritstående udgave (højden til tragtens top
// og til tilslutningerne, rammens bredde og dybde) og principsnittet af renseren (tilløb gennem midten, pladestak,
// slamrum, ren olie op til udløbet, vandudløb under skålen). Principsnittet har ingen mål, så skålen og delene i den
// er skaleret efter hættens diameter og tilslutningernes højde; det står i kilde.antaget.
// y er højden fra gulvet, og skålens akse er y-aksen. Forsiden (z > 0) er skåret væk. Tilløbet sidder mod −x og
// udløbet mod +x som på principsnittet. Skålen er rund og står stille på tegningen; vingerne og ribberne drejer.
import type * as THREE from 'three';
import { drej, kugleleje, materialer, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra målskitsen (fritstående udgave). Mål i mm.
const H_TRAGT = 718; // til tragtens top
const H_TILSLUTNING = 453; // til toppen af tilslutningerne under tragten
const RAMME = 280; // rammens bredde og dybde
// Målt på målskitsen
const Y_FLANGE = 163; // rammens topflange
const Y_PLADE = 188; // pladen under hætten
const Y_HÆTTE = 210; // hættens fod
const R_HÆTTE = 113; // hættens radius
const Y_HÆTTE_TOP = 360; // hættens top under tilslutningshuset
const Y_HUS = 432; // tilslutningshusets top
const Y_TILSLUTNING = 392; // tilløb og udløb
const R_TRAGT = [33, 48]; // tragtens rør og top
const Y_TRAGT = 674; // hvor tragten begynder at udvide sig
const Y_TRAGT_RØR = 499; // tragtrørets bund over adapteren

// Antaget: skålen, pladestakken og drevet (skaleret efter principsnittet)
const Y_SKÅL = 211; // skålens bund
const R_SKÅL = 87; // skålens største radius
const R_VÆG = 79; // slamrummets væg indvendig
const R_PLADE = [30, 68]; // pladernes inder- og yderkant
const R_HUL = [55, 60]; // fordelingshullerne i pladerne
const R_VAND = [30, 36]; // vandudløbet i skålens bund
const Y_PLADER = 264; // toppladens top ved yderkanten
const STIGNING = 4.2; // pladernes afstand lodret
const PLADER = 6;
const X_AFLØB = -66; // vandafløbet fra renden
const Y_AFLØB = 40; // vandudløbets højde
const Y_UD = 371; // udløbet for den rensede olie (lidt under tilløbet)

export const separator: Komponent = {
  id: 'separator',
  titel: 'Separator',
  beskrivelse: 'Separator til mineralsk olie skåret op: olien slynges rundt i en skål, der drejer meget hurtigt. Vand og partikler slynges ud mod væggen, mens den rensede olie strømmer indad mellem pladerne og pumpes ud af skrællerskiven. Vandet løber ud under skålen, og slammet samles på væggen.',
  fag: 'Forbrændingsmotorer',
  kilde: {
    titel: 'MIB 303 Solids-retaining centrifugal separator (product leaflet)',
    udgiver: 'Alfa Laval',
    udgave: 'EMD00056EN 1305',
    url: 'https://www.alfalaval.com/globalassets/documents/products/separation/centrifugal-separators/disc-stack-separators/mib300-emd00056en_lowres.pdf',
    model: 'MIB 303 som renser (purifier), fritstående udgave',
    maal: [
      'Højden til tragtens top og til tilslutningerne, rammens bredde og dybde (målskitsen af den fritstående udgave)',
      'Hættens diameter og højde, rammens trekantede grundform og pladerne under hætten (målt på målskitsen)',
      'Principsnittet af renseren: tilløb gennem midten, pladestak, slamrum, ren olie op til udløbet og vandudløb under skålen',
      'Folderens beskrivelse: skål uden låsering, direkte træk med frekvensomformer, skrællerskive, tragt til vand og vandlås ved start',
    ],
    antaget: [
      'Principsnittet har ingen mål: skålen, pladestakken, fordeleren, niveauringen og skrællerskiven er skaleret efter hættens diameter og tilslutningernes højde',
      'Olien føres op i stakken gennem fordelingshuller inden for grænsen mellem olie og vand, så vandudløbet kan ligge i bunden som på principsnittet',
      'Pladestakken er tegnet med færre og tykkere plader end i virkeligheden, så de kan ses',
      'Tilslutningerne vender til siderne som på principsnittet, ikke fremad som på målskitsen; udløbet sidder lidt under tilløbet, så kanalerne i huset ikke krydser',
      'Motoren, lejerne, frekvensomformeren, vandrenden og vandudløbets rør er tegnet efter den almindelige opbygning',
      'Vingerne under fordeleren og ribberne om dens hals og over vandudløbet er antaget; de holder delene sammen og viser, at skålen drejer',
    ],
    stykliste: 'Principsnittet og beskrivelsen i folderen; motoren og rammen efter den almindelige opbygning',
  },
  dele: [
    { navn: 'Skål med slamrum', label: 'se_skaal' },
    { navn: 'Pladestak', label: 'se_plader' },
    { navn: 'Fordeler med vinger', label: 'se_fordeler' },
    { navn: 'Slamrum', label: 'se_slamrum' },
    { navn: 'Niveauring og vandudløb', label: 'se_niveau' },
    { navn: 'Skrællerskive', label: 'se_skraeller' },
    { navn: 'Indløbsrør og udløbsrør', label: 'se_indloeb' },
    { navn: 'Hætte', label: 'se_haette' },
    { navn: 'Ramme med vandrende og vandudløb', label: 'se_ramme' },
    { navn: 'Motor med lejer (direkte træk)', label: 'se_motor' },
    { navn: 'Frekvensomformer', label: 'se_omformer' },
    { navn: 'Tragt til vand', label: 'se_tragt' },
    { navn: 'Tilslutningshus', label: 'se_tilslutning' },
  ],
  labels: [
    { id: 'se_skaal', lag: 'dele', gruppe: 'Skål', navn: 'Skål', def: 'Skålen har faste vægge og drejer meget hurtigt. Den åbnes uden en låsering, og væggen kan tages af og renses, mens pladestakken bliver siddende.' },
    { id: 'se_plader', lag: 'dele', gruppe: 'Skål', navn: 'Pladestak', def: 'De koniske plader deler væsken i tynde lag. Partikler og vand skal kun et kort stykke, før de rammer en plade og glider udad, mens den lettere olie strømmer indad.' },
    { id: 'se_fordeler', lag: 'dele', gruppe: 'Skål', navn: 'Fordeler', def: 'Olien kommer ind gennem midten. Fordelerens vinger sætter den i rotation og leder den ud under stakken og op gennem fordelingshullerne i pladerne.' },
    { id: 'se_slamrum', lag: 'dele', gruppe: 'Skål', navn: 'Slamrum', def: 'Partiklerne samles på skålens væg. Rummet tømmes med hånden med mellemrum, når separatoren er stoppet og skålen åbnet.' },
    { id: 'se_niveau', lag: 'dele', gruppe: 'Skål', navn: 'Niveauring og vandudløb', def: 'Vandet løber fra skålens yderste del ind under ringen og ud gennem bunden. Udløbets radius bestemmer, hvor langt inde grænsen mellem olie og vand ligger. Ved start fyldes skålen med vand, så der dannes en vandlås.' },
    { id: 'se_skraeller', lag: 'dele', gruppe: 'Skål', navn: 'Skrællerskive', def: 'Skiven står stille i den roterende olie og virker som en pumpe: olien løber ind ved kanten og ud gennem midten, så den forlader separatoren under tryk.' },
    { id: 'se_indloeb', lag: 'dele', gruppe: 'Skål', navn: 'Indløbsrør', def: 'Røret står stille og fører olien ned i skålens midte. Uden om det stiger den rensede olie fra skrællerskiven op til udløbet.' },
    { id: 'se_haette', lag: 'dele', gruppe: 'Hus og drev', navn: 'Hætte', def: 'Hætten lukker om den roterende skål og bærer tilslutningshuset med tragten.' },
    { id: 'se_ramme', lag: 'dele', gruppe: 'Hus og drev', navn: 'Ramme og vandrende', def: 'Rammen bærer motoren. Under skålen samles vandet i en rende og løber ud gennem et rør i siden.' },
    { id: 'se_motor', lag: 'dele', gruppe: 'Hus og drev', navn: 'Motor', def: 'Skålen sidder direkte på motorens aksel. Der er hverken gear eller rem, og intet skal smøres.' },
    { id: 'se_omformer', lag: 'dele', gruppe: 'Hus og drev', navn: 'Frekvensomformer', def: 'Omformeren styrer motorens omdrejningstal og beskytter separatoren mod udsving i forsyningsspændingen.' },
    { id: 'se_tragt', lag: 'dele', gruppe: 'Hus og drev', navn: 'Tragt', def: 'Gennem tragten hældes vand i skålen ved start, så vandlåsen er dannet, før olien lukkes ind.' },
    { id: 'se_tilslutning', lag: 'dele', gruppe: 'Hus og drev', navn: 'Tilslutninger', def: 'Den urensede olie kommer ind i den ene side af huset, og den rensede olie går ud i den anden.' },
    { id: 'se_raa', lag: 'tryk', navn: 'Urenset olie', def: 'Fødepumpen trykker olien ned gennem midten. Fordeleren leder den ud under stakken og op gennem fordelingshullerne.' },
    { id: 'se_ren', lag: 'tryk', navn: 'Renset olie', def: 'Den rensede olie strømmer indad mellem pladerne, stiger op langs fordelerens hals og pumpes ud af skrællerskiven.' },
    { id: 'se_vand', lag: 'tryk', navn: 'Vand', def: 'Vandet er tungere end olien og slynges ud mod væggen. Det løber ned langs væggen, ind under niveauringen og drypper ud i renden under skålen.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 175; // 1 enhed = 175 mm, så man kan zoome helt ind på skålen
    const FOR: Kile = [Math.PI, 2 * Math.PI]; // med lodret akse: fjerner z > 0
    const FOR_X: Kile = [Math.PI / 2, (3 * Math.PI) / 2]; // med vandret akse langs x: fjerner z > 0
    const gruppe = new T.Group();
    // Drejede dele om den lodrette akse
    const lod = new T.Group();
    lod.rotation.x = -Math.PI / 2; // lokal z → verdens y; lokal y → verdens −z
    gruppe.add(lod);
    const dr = (pkt: [number, number][], mat: THREE.Material) => lod.add(drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: FOR }));
    // Rør langs x i højden y fra x0 til x1
    const rørX = (ri: number, ro: number, x0: number, x1: number, y: number, mat: THREE.Material, kile: Kile = FOR_X) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2; // lokal z → verdens x
      g.position.set(mm(x0), mm(y), 0);
      g.add(drej(T, ([[ri, 0], [ro, 0], [ro, x1 - x0], [ri, x1 - x0]] as [number, number][]).map(([r, s]) => [mm(r), mm(s)] as [number, number]), mat, { kile }));
      gruppe.add(g);
    };
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material) => {
      const g = new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0));
      g.translate(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      const me = new T.Mesh(g, mat);
      gruppe.add(me);
      return me;
    };

    const ramme = m.hus.clone();
    ramme.color.setHex(0x8d96a3);
    const hætte = m.plast.clone();
    hætte.color.setHex(0xe6e8ec);
    const skål = m.alu;
    const plade = m.alu.clone();
    plade.color.setHex(0xd3dbe5);
    const jern = m.staalSnit.clone();
    jern.color.setHex(0x6f7782);
    const kobber = m.bronze.clone();
    kobber.color.setHex(0xc9874f);
    const slam = m.kul.clone();
    slam.color.setHex(0x5b3f24);

    // Rammen: trekantet grundform med runde hjørner (som på målskitsen set ovenfra), bundplade, vægge, topflange og
    // pladen under hætten. Skålen står i hullet i midten.
    const trekant = (r: number) => {
      // Trekanten forskudt udad med radius r (mod uret i (x, z))
      const V: [number, number][] = [[-95, -120], [145, 0], [-95, 120]];
      const pkt: [number, number][] = [];
      for (let i = 0; i < 3; i++) {
        const [px, pz] = V[(i + 2) % 3];
        const [x, z] = V[i];
        const [nx, nz] = V[(i + 1) % 3];
        let a0 = Math.atan2(-(x - px), z - pz); // udadgående normal på kanten ind til hjørnet
        const a1 = Math.atan2(-(nx - x), nz - z);
        if (a0 > a1) a0 -= 2 * Math.PI;
        for (let k = 0; k <= 8; k++) {
          const a = a0 + ((a1 - a0) * k) / 8;
          pkt.push([x + r * Math.cos(a), z + r * Math.sin(a)]);
        }
      }
      return pkt;
    };
    const form = (pkt: [number, number][], hul?: [number, number][] | number) => {
      // ExtrudeGeometry vender kun hullerne rigtigt, når den ydre kontur går mod uret; ellers lukkes hullet ikke
      const ydre = pkt.map(([x, z]) => new T.Vector2(mm(x), mm(-z)));
      if (T.ShapeUtils.isClockWise(ydre)) ydre.reverse();
      const f = new T.Shape(ydre);
      if (typeof hul === 'number') f.holes.push(new T.Path().absarc(0, 0, mm(hul), 0, 2 * Math.PI, true));
      else if (hul) {
        const h = new T.Path();
        hul.forEach(([x, z], i) => (i ? h.lineTo(mm(x), mm(-z)) : h.moveTo(mm(x), mm(-z))));
        h.closePath();
        f.holes.push(h);
      }
      return f;
    };
    const opY = (f: THREE.Shape, y0: number, y1: number, mat: THREE.Material) => {
      // Formen i (x, −z) trukket op langs y
      const g = new T.ExtrudeGeometry(f, { depth: mm(y1 - y0), bevelEnabled: false, curveSegments: 48 });
      g.translate(0, 0, mm(y0));
      const me = new T.Mesh(g, mat);
      me.rotation.x = -Math.PI / 2;
      gruppe.add(me);
      return me;
    };
    opY(form(trekant(20)), 0, 10, ramme);
    // Væggen har et hak, hvor afløbsrøret går ud gennem rammens flade side
    const hak: [number, number][] = [[-115, -8], ...trekant(20), [-115, 8], [-110, 8], ...trekant(15).reverse(), [-110, -8]];
    opY(form(trekant(20), trekant(15)), 10, Y_AFLØB - 8, ramme);
    opY(form(hak), Y_AFLØB - 8, Y_AFLØB + 8, ramme);
    opY(form(trekant(20), trekant(15)), Y_AFLØB + 8, Y_FLANGE, ramme);
    opY(form(trekant(20), 75), Y_FLANGE, Y_PLADE, ramme);
    opY(form(trekant(18), 75), Y_PLADE, Y_HÆTTE, ramme);
    // Vandrenden under skålen med motorens dæksel; vandet løber ned gennem et rør og ud i rammens flade side
    dr([[14, 196], [14, 200], [48, 164], [48, 160], [44, 160]], ramme);
    lod.add(drej(T, ([[48, 160], [71, 160], [71, 164], [48, 164]] as [number, number][]).map(([r, y]) => [mm(r), mm(y)] as [number, number]), ramme, { kile: [Math.PI - 0.15, 2 * Math.PI] }));
    dr([[71, 160], [75, 160], [75, Y_HÆTTE], [71, Y_HÆTTE]], ramme);
    const afløb = new T.Group();
    afløb.rotation.x = -Math.PI / 2;
    afløb.position.x = mm(X_AFLØB);
    afløb.add(drej(T, ([[6, Y_AFLØB + 8], [8, Y_AFLØB + 8], [8, 164], [6, 164]] as [number, number][]).map(([r, y]) => [mm(r), mm(y)] as [number, number]), ramme, { kile: FOR }));
    gruppe.add(afløb);
    // Det vandrette rør; under det lodrette rør er kun den nederste kvart med, så de to boringer mødes
    rørX(6, 8, -140, X_AFLØB - 8, Y_AFLØB, ramme);
    rørX(6, 8, X_AFLØB - 8, X_AFLØB + 8, Y_AFLØB, ramme, [0, (3 * Math.PI) / 2]);
    rørX(0.01, 8, X_AFLØB + 8, X_AFLØB + 10, Y_AFLØB, ramme);

    // Motoren: lejeskjolde, hus, stator med viklinger, rotor og aksel med to kuglelejer
    dr([[21, 10], [56, 10], [56, 16], [26, 16], [26, 28], [21, 28]], m.lejeSnit);
    dr([[48, 16], [56, 16], [56, 150], [48, 150]], m.lejeSnit);
    dr([[21, 136], [26, 136], [26, 150], [56, 150], [56, 156], [21, 156]], m.lejeSnit);
    dr([[32, 50], [48, 50], [48, 120], [32, 120]], jern);
    dr([[33, 40], [43, 40], [43, 50], [33, 50]], kobber);
    dr([[33, 120], [43, 120], [43, 130], [33, 130]], kobber);
    dr([[10, 52], [30, 52], [30, 118], [10, 118]], jern);
    dr([[0.01, 14], [10, 14], [10, 221], [0.01, 221]], m.staalSnit);
    const lejer = [22, 144].map((y) => {
      const l = kugleleje(T, m, { d: mm(20), D: mm(42), B: mm(12), zMidt: mm(y), kile: FOR });
      lod.add(l.gruppe);
      return l;
    });
    // Frekvensomformeren i rammens spids
    kasse(70, 100, 10, 120, -25, 25, m.kul);
    const print = m.plast.clone();
    print.color.setHex(0x2e7d4f);
    kasse(68.5, 70, 30, 100, -20, 20, print);

    // Hætten: en cylinder forneden og en kuppel op til tilslutningshuset
    const kuppel = (a: number, yTop: number, rTop: number, op: boolean) => {
      const θ = Math.acos(rTop / a);
      const b = (yTop - 255) / Math.sin(θ); // så kuplen når yTop ved rTop
      const pkt: [number, number][] = [];
      for (let i = 0; i <= 16; i++) {
        const v = op ? (θ * i) / 16 : θ * (1 - i / 16);
        pkt.push([a * Math.cos(v), 255 + b * Math.sin(v)]);
      }
      return pkt;
    };
    dr([[R_HÆTTE - 4, Y_HÆTTE], [R_HÆTTE, Y_HÆTTE], ...kuppel(R_HÆTTE, Y_HÆTTE_TOP, 36, true), ...kuppel(R_HÆTTE - 4, Y_HÆTTE_TOP - 4, 36, false)], hætte);
    // Tilslutningshuset med tilløb (−x) og udløb (+x), adapteren og tragten til vand
    const hus = m.hus.clone();
    hus.color.setHex(0x9aa2ad);
    // Huset har kanaler: tilløbet ind fra siden og ned i indløbsrøret (vandet fra tragten samme vej), og et
    // kammer, hvor den rensede olie fra ringrummet om indløbsrøret samles og går ud i den anden side
    const h0 = Y_HÆTTE_TOP;
    const yA: [number, number] = [Y_TILSLUTNING - 6, Y_TILSLUTNING + 6];
    const yD: [number, number] = [Y_UD - 6, Y_UD + 6];
    for (const [x0, x1, ya, yb] of [
      [-34, -13, h0, yA[0]], [-13, -8, yD[1], yA[0]], [8, 34, yD[1], yA[0]], [13, 34, h0, yD[0]],
      [6, 34, yA[0], yA[1]], [-34, -9, yA[1], Y_HUS], [9, 34, yA[1], Y_HUS],
    ]) kasse(x0, x1, ya, yb, -18, 18, hus);
    for (const z of [-1, 1]) kasse(-34, 34, h0, Y_HUS, z < 0 ? -22 : 18, z < 0 ? -18 : 22, hus);
    rørX(6, 9, -52, -34, Y_TILSLUTNING, m.staalSnit);
    rørX(6, 9, 34, 52, Y_UD, m.staalSnit);
    const yT = Y_TRAGT_RØR;
    dr([[9, Y_HUS], [12, Y_HUS], [12, yT], [9, yT]], m.staalSnit);
    dr([[12, Y_HUS], [17, Y_HUS], [17, H_TILSLUTNING], [12, H_TILSLUTNING]], m.staalSnit); // forskruningen under tragten
    dr([[9, yT], [12, yT], [R_TRAGT[0], yT + 13], [R_TRAGT[0], Y_TRAGT], [R_TRAGT[1], H_TRAGT], [R_TRAGT[1] - 3, H_TRAGT], [R_TRAGT[0] - 3, Y_TRAGT + 2], [R_TRAGT[0] - 3, yT + 15], [9, yT + 3]], m.plast);

    // De stillestående rør i midten: indløbsrøret, udløbsrøret uden om det og skrællerskiven (to skiver med en kanal)
    dr([[6, 240], [8, 240], [8, yA[0]], [6, yA[0]]], m.staalSnit);
    dr([[10, 316], [13, 316], [13, yD[0]], [10, yD[0]]], m.staalSnit);
    dr([[8, 311], [24, 311], [27, 313], [27, 314], [8, 314]], m.staalSnit);
    dr([[13, 316], [27, 316], [27, 317], [24, 319], [13, 319]], m.staalSnit);

    // Skålen (rund, står stille på tegningen): nav, bund med vandudløb, væg, top med hals og låg
    const y0 = Y_SKÅL;
    dr([[10, y0 - 6], [16, y0 - 6], [16, y0], [R_VAND[0], y0], [R_VAND[0], y0 + 6], [16, y0 + 6], [16, y0 + 10], [10, y0 + 10]], skål);
    dr([[R_VAND[1], y0], [66, y0], [R_SKÅL, y0 + 25], [R_SKÅL, 256], [R_VÆG, 256], [R_VÆG, y0 + 27], [62, y0 + 6], [R_VAND[1], y0 + 6]], skål);
    const yTop = (r: number) => 256 + (R_VÆG - r); // skålens top indvendig (konus)
    dr([[R_VÆG, 256], [R_SKÅL, 256], [R_SKÅL, 259.3], [38, 259.3 + R_SKÅL - 38], [38, 330], [15, 330], [15, 324], [R_PLADE[0], 324], [R_PLADE[0], yTop(R_PLADE[0])]], skål);
    // Slammet på væggen
    dr([[75.5, y0 + 28], [R_VÆG, y0 + 28], [R_VÆG, 256], [77, yTop(77)], [75.5, yTop(77)]], slam);
    // Niveauringen: skiven over vandkanalen i bunden (vandet løber ind ved yderkanten)
    const yRing = y0 + 10;
    dr([[0.01, yRing], [63, yRing], [63, yRing + 2], [0.01, yRing + 2]], skål);
    // Fordeleren: hals, konus med fordelingshuller og en ring, der lukker halsen foroven
    const yKonus = (r: number) => Y_PLADER - 2.5 - 3 - (PLADER - 1) * STIGNING - 1.2 - 3 + (R_PLADE[1] - r); // konussens top
    dr([[22, yRing + 7], [26, yRing + 7], [26, 302], [22, 302]], skål);
    dr([[9, 302], [26, 302], [26, 305], [9, 305]], skål);
    dr([[26, yKonus(26) - 4], [R_HUL[0], yKonus(R_HUL[0]) - 4], [R_HUL[0], yKonus(R_HUL[0])], [26, yKonus(26)]], skål);
    dr([[R_HUL[1], yKonus(R_HUL[1]) - 4], [70, yKonus(70) - 4], [70, yKonus(70)], [R_HUL[1], yKonus(R_HUL[1])]], skål);
    // Pladestakken: topplade uden huller og plader med fordelingshuller
    const yP = (Y: number, r: number) => Y + (R_PLADE[1] - r);
    dr([[R_PLADE[0], yP(Y_PLADER, R_PLADE[0]) - 2.5], [R_PLADE[1], Y_PLADER - 2.5], [R_PLADE[1], Y_PLADER], [R_PLADE[0], yP(Y_PLADER, R_PLADE[0])]], plade);
    for (let k = 1; k <= PLADER; k++) {
      const Y = Y_PLADER - 2.5 - 3 - (k - 1) * STIGNING;
      for (const [a, b] of [[R_PLADE[0], R_HUL[0]], [R_HUL[1], R_PLADE[1]]]) dr([[a, yP(Y, a) - 1.2], [b, yP(Y, b) - 1.2], [b, yP(Y, b)], [a, yP(Y, a)]], plade);
    }

    // Det, der ikke er rundt, drejer: vingerne under fordeleren, ribberne om halsen og ribberne over vandudløbet
    const rot = new T.Group();
    gruppe.add(rot);
    const vinge = new T.Shape();
    const vPkt: [number, number][] = [
      [12, yRing + 2], [64, yRing + 2], [64, yKonus(64) - 4], [27, yKonus(27) - 4], [27, yRing + 6.5], [12, yRing + 6.5],
    ];
    vPkt.forEach(([r, y], i) => (i ? vinge.lineTo(mm(r), mm(y)) : vinge.moveTo(mm(r), mm(y))));
    vinge.closePath();
    const vingeGeo = new T.ExtrudeGeometry(vinge, { depth: mm(2), bevelEnabled: false });
    vingeGeo.translate(0, 0, -mm(1));
    const ribbe = (r0: number, r1: number, ya: number, yb: number, t: number) => {
      const g = new T.BoxGeometry(mm(r1 - r0), mm(yb - ya), mm(t));
      g.translate(mm((r0 + r1) / 2), mm((ya + yb) / 2), 0);
      return g;
    };
    const halsGeo = ribbe(26, R_PLADE[0], yKonus(26) + 0.2, yP(Y_PLADER, R_PLADE[0]), 1.5);
    const bundGeo = ribbe(R_VAND[0], R_VAND[1], y0, y0 + 6, 3);
    for (let i = 0; i < 6; i++) {
      const v = (i * Math.PI) / 3 + 0.3;
      for (const geo of [vingeGeo, halsGeo]) {
        const me = new T.Mesh(geo, skål);
        me.rotation.y = v;
        rot.add(me);
      }
      if (i % 2 === 0) {
        const me = new T.Mesh(bundGeo, skål);
        me.rotation.y = v + 0.5;
        rot.add(me);
      }
    }

    // Strømmene foran snittet: olien ind gennem midten, op i stakken og ud; vandet ud til væggen og ned i renden
    const zf = 1.5;
    const P = (pkt: number[][]) => pkt.map(([x, y]) => [mm(x), mm(y), mm(zf)] as [number, number, number]);
    const rM = (R_HUL[0] + R_HUL[1]) / 2;
    const gab = (k: number, r: number) => yP(Y_PLADER - 2.5 - 3 - (k - 1) * STIGNING, r) + 1.5; // midt i gabet over plade k
    const olie = strømbånd(T, [P([
      [-52, Y_TILSLUTNING], [-30, Y_TILSLUTNING], [-12, Y_TILSLUTNING], [-3, Y_TILSLUTNING - 4], [-3, 375], [-3, 330], [-3, 260], [-3, 244], [2, 232],
      [12, yRing + 4], [24, yRing + 4.5], [40, yRing + 4.5], [52, yRing + 6], [rM, yKonus(rM) - 6], [rM, gab(3, rM)],
      [50, gab(3, 50)], [40, gab(3, 40)], [31, gab(3, 31)], [28, gab(3, 28) + 4], [28, 300], [27.5, 308], [25, 315],
      [18, 315], [11, 315], [9, 320], [9, 350], [9, yD[0] - 2], [14, Y_UD], [25, Y_UD], [52, Y_UD],
    ])], { start: 0x7a5a30, midt: 0xa07c3e, slut: TRYKFARVER.høj, radius: mm(2), fart: 0.3, antal: 18, opacitet: 0.9 });
    const vand = strømbånd(T, [P([
      [-rM, gab(4, rM)], [-62, gab(4, 62)], [-R_PLADE[1], gab(4, R_PLADE[1])], [-74, gab(4, R_PLADE[1]) - 2],
      [-76, y0 + 26], [-70, y0 + 17], [-65, yRing + 1.5], [-63, y0 + 9], [-55, y0 + 8], [-40, y0 + 8], [-34, y0 + 7],
      [-33, y0 + 4], [-33, y0 - 10],
      [-33, 183], [-45, 170], [-60, 167], [X_AFLØB, 160], [X_AFLØB, 100], [X_AFLØB, Y_AFLØB + 8], [X_AFLØB - 10, Y_AFLØB],
      [-100, Y_AFLØB], [-140, Y_AFLØB],
    ])], { start: TRYKFARVER.lav, radius: mm(2), fart: 0.3, antal: 14, opacitet: 0.9 });
    gruppe.add(olie.gruppe, vand.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        se_skaal: p(-60, yTop(60) + 6, 0),
        se_plader: p(45, yP(Y_PLADER - 5.5 - STIGNING, 45) - 0.6, 0),
        se_fordeler: p(-40, yKonus(40) - 2, 0),
        se_slamrum: p(-77.5, 245, 0),
        se_niveau: p(-50, yRing + 1, 0),
        se_skraeller: p(20, 312.5, 0),
        se_indloeb: p(-7, 280, 0),
        se_haette: p(-101, 300, 0),
        se_ramme: p(-112, 90, 0),
        se_motor: p(-52, 90, 0),
        se_omformer: p(85, 80, 0),
        se_tragt: p(-40, 696, 0),
        se_tilslutning: p(-45, Y_TILSLUTNING + 9, 0),
        se_raa: p(-3, 300, zf),
        se_ren: p(40, gab(3, 40), zf),
        se_vand: p(-40, y0 + 8, zf),
      },
      lagObjekter: { tryk: [olie.gruppe, vand.gruppe] },
      kamera: { position: [1.6, 2.6, 6.8], mål: [0, 2.05, 0] },
      opdater(t) {
        rot.rotation.y = t * 6;
        for (const l of lejer) l.drejBur(t * 6 * 0.4);
        olie.opdater(t);
        vand.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(-52, Y_TILSLUTNING, 0), retning: new T.Vector3(-1, 0, 0), dn: 15 },
        ud: { punkt: p(52, Y_UD, 0), retning: new T.Vector3(1, 0, 0), dn: 15 },
        vand: { punkt: p(-140, Y_AFLØB, 0), retning: new T.Vector3(-1, 0, 0), dn: 15 },
      },
    };
  },
};

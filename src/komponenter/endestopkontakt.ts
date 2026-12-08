// Endestopkontakt ABB LS43M41B11: metalhus efter EN 50041 med drejehoved, rullearm og rulle og en kontaktblok med en
// slutte- og en brydekontakt med springfunktion, tegnet efter ABB's katalog over endestopkontakter (2023): måltegningen
// (husets bredde, højde og dybde, monteringshullerne, kabelindføringen, hovedets aksel, armens længde og rullens
// diameter, bredde og placering), billedet, funktionsdiagrammet (skiftevinkler ud og tilbage, tvangsbrydning, største
// udsving) og de tekniske data (hus af zinklegering, elektrisk adskilte kontakter med springfunktion, skrueklemmer).
// Knasten, stødstangen, returfjederen og kontaktblokkens indre er tegnet efter den almindelige opbygning.
// y er op, x er bredden, z er dybden fra monteringsfladen (bagsiden) frem mod låget og armen. Hjørnet foran til højre
// (x > 0 og z > 15) er skåret væk, og låget er taget af; armen og rullen er hele.
import type * as THREE from 'three';
import { drej, fjeder, sekskant } from './dele';
import type { Komponent, Model } from './typer';

// Fra måltegningen. Mål i mm.
const B = 40; // husets bredde
const H_HUS = 76.5;
const D_HUS = 30; // husets dybde med låget
const T_LÅG = 5.5; // låget (dybden minus afstanden til lågets bagkant)
const HUL = { x: 30 / 2, y0: 10, y1: 10 + 60, d: 5.3 }; // monteringshullerne
const Z_KABEL = 15; // kabelindføringen fra bagsiden
const Y_AKSEL = HUL.y1 + 22;
const L_ARM = 133 - 22 / 2 - Y_AKSEL; // fra akslen til rullens midte
const D_RULLE = 22;
const Z_RULLE = [61.5 - 6, 61.5] as const;
const Z_NAV1 = 60; // akselenden med møtrikken
// Funktionsdiagrammet
const GRADER = Math.PI / 180;
const SKIFT_UD = 33 * GRADER;
const SKIFT_IND = 20 * GRADER;
const TVANG = 49 * GRADER;
const MAKS = 78 * GRADER;
// Antaget
const HOVED = { b: 31, y1: 102, d: 31, t: 3 };
const T_VÆG = 3;
const SNAP = 1.8; // kontaktbroernes spring, lig stødstangens vandring ved tvangsbrydningen
const S_MAKS = (SNAP * MAKS) / TVANG; // stødstangens vandring ved største udsving
const R_KNAST = 4.6; // knastens mindste radius; den største er under hovedets top i alle armens stillinger

export const endestopkontakt: Komponent = {
  id: 'endestopkontakt',
  titel: 'Endestopkontakt',
  beskrivelse: 'Endestopkontakt med metalhus, rullearm og en kontaktblok med en sluttekontakt og en brydekontakt. Låget er taget af, og det forreste hjørne er skåret væk. Når noget skubber til rullen, drejer armen en knast i hovedet, og knasten trykker en stødstang ned i kontaktblokken. Ved en bestemt vinkel springer kontaktbroerne om, så brydekontakten åbner og sluttekontakten lukker; en returfjeder drejer armen tilbage.',
  fag: 'Relæteknik',
  kilde: {
    titel: 'Limit switches, main catalog 2023',
    udgiver: 'ABB',
    udgave: '1SBC141160C0201',
    url: 'https://library.e.abb.com/public/194038b5da6f40908fe5a7f9101eb864/1SBC141160C0201_Catalog%20Limit%20switches_09_2023_VIDEO.pdf',
    model: 'LS43M41B11',
    maal: [
      'Husets bredde, højde og dybde, monteringshullernes placering og størrelse, kabelindføringen og hovedets aksel, armens længde og rullens diameter, bredde og placering (måltegningen)',
      'Hus af zinklegering med fire monteringshuller, låg og kabelindføring i bunden, rullearm med rulle, kontaktblok med en slutte- og en brydekontakt med springfunktion og elektrisk adskilte kontakter, tvangsbrydning, skrueklemmer, tæthedsgrad og brydestrøm ved veksel- og jævnstrøm (beskrivelsen, billedet og de tekniske data)',
      'Armens vinkler, hvor kontakterne skifter på vej ud og på vej tilbage, hvor tvangsbrydningen sker, og største udsving (funktionsdiagrammet); mindste moment og moment til tvangsbrydning (tabellen over diagrammet)',
    ],
    antaget: [
      'Hovedets knast, stødstangen, returfjederen og kontaktblokkens indre (kontaktbroer, springfjedre og faste kontakter) er tegnet efter den almindelige opbygning; kataloget viser dem ikke',
      'Stødstangens vandring er valgt, så den når kontaktbroen netop ved tvangsbrydningen',
      'Husets og hovedets vægtykkelse og indre mål, armens bredde og navet er antaget efter billedet',
    ],
    stykliste: 'Måltegningen, billedet og de tekniske data',
  },
  dele: [
    { navn: 'Rulle', label: 'es_rulle' },
    { navn: 'Rullearm', label: 'es_arm' },
    { navn: 'Hoved med knast og returfjeder', label: 'es_hoved' },
    { navn: 'Stødstang', label: 'es_stang' },
    { navn: 'Kontaktblok med springfjedre', label: 'es_blok' },
    { navn: 'Kontaktbroer', label: 'es_bro' },
    { navn: 'Klemmer', label: 'es_klemmer' },
    { navn: 'Hus af zinklegering', label: 'es_hus' },
  ],
  labels: [
    { id: 'es_rulle', lag: 'dele', gruppe: 'Endestopkontakt', navn: 'Rulle', def: 'Rullen løber mod den del, der skal registreres, fx en knast på en vogn, så armen drejes med mindst muligt slid.' },
    { id: 'es_arm', lag: 'dele', gruppe: 'Endestopkontakt', navn: 'Rullearm', def: 'Armen omsætter den bevægelse, der skubber til rullen, til en drejning af akslen i hovedet.' },
    { id: 'es_hoved', lag: 'dele', gruppe: 'Endestopkontakt', navn: 'Hoved', def: 'I hovedet sidder en knast på akslen. Den trykker stødstangen ned, når armen drejes, og en returfjeder om akslen drejer armen tilbage.' },
    { id: 'es_stang', lag: 'dele', gruppe: 'Endestopkontakt', navn: 'Stødstang', def: 'Stangen fører knastens bevægelse ned i kontaktblokken. Ved tvangsbrydning skubber den selv kontaktbroen væk, så brydekontakten åbner, også hvis kontakterne er svejset sammen.' },
    { id: 'es_blok', lag: 'dele', gruppe: 'Endestopkontakt', navn: 'Kontaktblok', def: 'To springfjedre holder broerne i den ene eller den anden stilling. Ved skiftevinklen springer broerne om på én gang, uanset hvor langsomt armen drejes. Det kaldes springfunktion, og det giver en hurtig brydning med kort lysbue.' },
    { id: 'es_bro', lag: 'dele', gruppe: 'Endestopkontakt', navn: 'Kontaktbroer', def: 'Den øverste bro er brydekontakten og den nederste sluttekontakten. Hver bro bryder strømmen to steder (dobbeltbrydning), og de to kontakter er elektrisk adskilt fra hinanden.' },
    { id: 'es_klemmer', lag: 'dele', gruppe: 'Endestopkontakt', navn: 'Klemmer', def: 'Ledningerne skrues fast under skiver på kontaktblokkens forside. Kablet kommer ind gennem en forskruning i bunden af huset.' },
    { id: 'es_hus', lag: 'dele', gruppe: 'Endestopkontakt', navn: 'Hus', def: 'Huset af zinklegering skrues fast med fire skruer gennem hjørnerne. Det lukkes med et låg, som er taget af her, og er så tæt mod støv og kraftige vandstråler.' },
    { id: 'es_vinkel', lag: 'effekt', navn: 'Armens vinkel', symbol: 'φ', enhed: '°', def: 'Kontakterne skifter ved en bestemt vinkel på vej ud og ved en mindre vinkel på vej tilbage. Forskellen kaldes hysterese; den gør, at kontakten ikke klaprer, når armen står og ryster ved skiftepunktet.' },
    { id: 'es_M', lag: 'effekt', navn: 'Moment på armen', symbol: 'M', enhed: 'N·m', def: 'Det mindste moment, der skal til for at dreje armen til skiftepunktet, og et større moment for at nå tvangsbrydningen.' },
    { id: 'es_I', lag: 'effekt', navn: 'Brydestrøm', symbol: 'I', enhed: 'A', def: 'Den strøm, kontakterne må bryde i en styrestrømskreds. Den falder, jo højere spændingen er, og er meget mindre ved jævnstrøm, fordi lysbuen ikke slukker af sig selv.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 20; // 1 enhed = 20 mm
    const snit = [new T.Plane(new T.Vector3(-1, 0, 0), 0), new T.Plane(new T.Vector3(0, 0, -1), mm(15))];
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}, skåret = true) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.5, metalness: 0.3, side: T.DoubleSide, ...(skåret ? { clippingPlanes: snit, clipIntersection: true } : {}), ...ekstra });
    const zamak = mat(0x8c939b, { metalness: 0.55, roughness: 0.45 });
    const pa = mat(0xe4e0d6, { metalness: 0.02, roughness: 0.7 });
    const bærer = mat(0x5a6068, { metalness: 0.05, roughness: 0.6 });
    const kobber = mat(0xc06a2c, { metalness: 0.65, roughness: 0.35 });
    const sølv = mat(0xd6dbe0, { metalness: 0.8, roughness: 0.25 });
    const messing = mat(0xc9a64a, { metalness: 0.6 });
    const stål = mat(0xb9c0c7, { metalness: 0.7, roughness: 0.3 });
    const gummi = mat(0x24262a, { metalness: 0.02, roughness: 0.85 });
    // Armen, rullen og navet skæres ikke
    const armMat = mat(0xb0b6bc, { metalness: 0.6, roughness: 0.35 }, false);
    const rulleMat = mat(0x1e2023, { metalness: 0.05, roughness: 0.6 }, false);
    const stålHel = mat(0xb9c0c7, { metalness: 0.7, roughness: 0.3 }, false);
    const gruppe = new T.Group();

    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), m);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      far.add(me);
      return me;
    };
    const cirkel = (a: number, b: number, r: number) => new T.Path().absarc(mm(a), mm(b), mm(r), 0, Math.PI * 2, true);
    const form = (pkt: [number, number][], huller: THREE.Path[] = []) => {
      const v = pkt.map(([a, b]) => new T.Vector2(mm(a), mm(b)));
      if (T.ShapeUtils.isClockWise(v)) v.reverse();
      const s = new T.Shape(v);
      s.holes.push(...huller);
      return s;
    };
    // Plade med formen i (x, y), tykkelse langs z
    const pladeZ = (s: THREE.Shape, z0: number, z1: number, m: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.ExtrudeGeometry(s, { depth: mm(z1 - z0), bevelEnabled: false, curveSegments: 24 }), m);
      me.position.z = mm(z0);
      far.add(me);
      return me;
    };
    // Plade med formen i (x, −z), tykkelse langs y
    const pladeY = (s: THREE.Shape, y0: number, y1: number, m: THREE.Material) => {
      const me = new T.Mesh(new T.ExtrudeGeometry(s, { depth: mm(y1 - y0), bevelEnabled: false, curveSegments: 24 }), m);
      me.rotation.x = -Math.PI / 2;
      me.position.y = mm(y0);
      gruppe.add(me);
      return me;
    };
    const rekt = (x0: number, x1: number, y0: number, y1: number): [number, number][] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    const monteringshuller = () => [-1, 1].flatMap((s) => [cirkel(s * HUL.x, HUL.y0, HUL.d / 2), cirkel(s * HUL.x, HUL.y1, HUL.d / 2)]);

    // Huset: bagplade, sider med hjørneklodser til monteringshullerne og bund med kabelindføring
    pladeZ(form(rekt(-B / 2, B / 2, 4, H_HUS), monteringshuller()), 0, T_VÆG, zamak);
    for (const s of [-1, 1]) {
      const halv: [number, number][] = [[3.5, 72.5], [10, 72.5], [10, 64], [16, 64], [16, 16], [10, 16], [10, 4], [B / 2, 4], [B / 2, H_HUS], [3.5, H_HUS]];
      pladeZ(form(halv.map(([x, y]) => [s * x, y] as [number, number]), [cirkel(s * HUL.x, HUL.y0, HUL.d / 2), cirkel(s * HUL.x, HUL.y1, HUL.d / 2)]), T_VÆG, D_HUS - T_LÅG, zamak);
    }
    pladeY(form(rekt(-B / 2, B / 2, -D_HUS, 0), [cirkel(0, -Z_KABEL, 10)]), 0, 4, zamak);
    // Låget foran (fra D_HUS − T_LÅG til D_HUS) er taget af, så klemmerne ses
    // Kabelforskruningen i bunden
    const forskruning = new T.Group();
    forskruning.rotation.x = Math.PI / 2;
    forskruning.position.set(0, 0, mm(Z_KABEL));
    forskruning.add(drej(T, [[mm(7), 0], [mm(10), 0], [mm(10), mm(4)], [mm(11.5), mm(4)], [mm(11.5), mm(10)], [mm(8), mm(14)], [mm(5), mm(14)], [mm(5), mm(10)], [mm(7), mm(10)]], gummi, { segmenter: 32 }));
    gruppe.add(forskruning);

    // Hovedet: hul kasse på husets top med huller til akslen og stødstangen
    const hx = HOVED.b / 2;
    const ht = HOVED.t;
    kasse(-hx, -hx + ht, H_HUS, HOVED.y1, 0, HOVED.d, zamak);
    kasse(hx - ht, hx, H_HUS, HOVED.y1, 0, HOVED.d, zamak);
    kasse(-hx + ht, hx - ht, HOVED.y1 - ht, HOVED.y1, 0, HOVED.d, zamak);
    kasse(-hx + ht, hx - ht, H_HUS, HOVED.y1 - ht, 0, ht, zamak);
    pladeZ(form(rekt(-hx + ht, hx - ht, H_HUS, HOVED.y1 - ht), [cirkel(0, Y_AKSEL, 4.2)]), HOVED.d - ht, HOVED.d, zamak);
    pladeY(form(rekt(-hx + ht, hx - ht, -(HOVED.d - ht), -ht), [cirkel(0, -Z_KABEL, 3.3)]), H_HUS, H_HUS + ht, zamak);

    // Akslen med knasten og returfjederen; armen med navet og rullen sidder på akslen og drejer med
    const drejer = new T.Group();
    drejer.position.y = mm(Y_AKSEL);
    gruppe.add(drejer);
    drejer.add(drej(T, [[0, mm(6)], [mm(4), mm(6)], [mm(4), mm(Z_NAV1)], [0, mm(Z_NAV1)]], stål, { segmenter: 24 }));
    // Knasten: radius vokser jævnt med vinklen fra den laveste stilling (nedad), så stangen følger armens vinkel
    const knastPkt: [number, number][] = [];
    for (let i = 0; i < 72; i++) {
      const a = -Math.PI + (i / 72) * 2 * Math.PI;
      // Over armens største udsving falder knasten igen, så den kan være i hovedet
      const r = Math.abs(a) <= MAKS ? R_KNAST + (S_MAKS * Math.abs(a)) / MAKS : R_KNAST + (S_MAKS * (Math.PI - Math.abs(a))) / (Math.PI - MAKS);
      knastPkt.push([r * Math.sin(a), -r * Math.cos(a)]);
    }
    pladeZ(form(knastPkt), 10, 20, stål, drejer);
    const retur = fjeder(T, mm(6), mm(0.7), mm(21), mm(27), 4, stål);
    drejer.add(retur);
    drejer.add(drej(T, [[mm(4), mm(HOVED.d)], [mm(9), mm(HOVED.d)], [mm(9), mm(54)], [mm(4), mm(54)]], armMat, { segmenter: 32 })); // armens nav
    drejer.add(sekskant(T, mm(4.6), mm(54), mm(Z_NAV1), stålHel, mm(4)));
    kasse(-6, 6, 0, L_ARM, 46, 54, armMat, drejer); // armen
    const aksel = new T.Mesh(new T.CylinderGeometry(mm(2.5), mm(2.5), mm(Z_RULLE[1] + 1 - 54), 12), stålHel);
    aksel.rotation.x = Math.PI / 2;
    aksel.position.set(0, mm(L_ARM), mm((54 + Z_RULLE[1] + 1) / 2));
    drejer.add(aksel);
    const rulle = new T.Group();
    rulle.position.y = mm(L_ARM);
    rulle.add(drej(T, [[mm(2.5), mm(Z_RULLE[0])], [mm(D_RULLE / 2), mm(Z_RULLE[0])], [mm(D_RULLE / 2), mm(Z_RULLE[1])], [mm(2.5), mm(Z_RULLE[1])]], rulleMat, { segmenter: 32 }));
    drejer.add(rulle);

    // Stødstangen fra knasten ned i kontaktblokken, med en lille fjeder mod bæreren
    const stang = new T.Group();
    gruppe.add(stang);
    const yStangTop = Y_AKSEL - R_KNAST;
    const yStangBund = 56 + SNAP; // stangen når bæreren netop ved tvangsbrydningen
    const stangG = new T.Group();
    stangG.rotation.x = -Math.PI / 2;
    stangG.position.z = mm(Z_KABEL);
    stangG.add(drej(T, [[0, mm(yStangBund)], [mm(3), mm(yStangBund)], [mm(3), mm(yStangTop - 1)], [mm(2), mm(yStangTop)], [0, mm(yStangTop)]], stål, { segmenter: 24 }));
    stang.add(stangG);

    // Kontaktblokken: hus af plast med hul til stangen, bærer med to kontaktbroer, springfjedre og faste kontakter
    const BL = { x: 14, y0: 16, y1: 62, z0: 4, z1: 22, t: 2 };
    kasse(-BL.x, BL.x, BL.y0, BL.y1, BL.z0, BL.z0 + BL.t, pa);
    kasse(-BL.x, BL.x, BL.y0, BL.y1, BL.z1 - BL.t, BL.z1, pa);
    for (const s of [-1, 1]) kasse(s > 0 ? BL.x - BL.t : -BL.x, s > 0 ? BL.x : -BL.x + BL.t, BL.y0, BL.y1, BL.z0 + BL.t, BL.z1 - BL.t, pa);
    kasse(-BL.x + BL.t, BL.x - BL.t, BL.y0, BL.y0 + BL.t, BL.z0 + BL.t, BL.z1 - BL.t, pa);
    pladeY(form(rekt(-BL.x + BL.t, BL.x - BL.t, -(BL.z1 - BL.t), -(BL.z0 + BL.t)), [cirkel(0, -Z_KABEL, 3.3)]), BL.y1 - BL.t, BL.y1, pa);
    const bro = new T.Group();
    gruppe.add(bro);
    const yBroØ = 50;
    const yBroN = 30;
    kasse(-3, 3, 22, 56, 9, 18, bærer, bro);
    for (const y of [yBroØ, yBroN]) {
      for (const s of [-1, 1]) kasse(s > 0 ? 3 : -11, s > 0 ? 11 : -3, y - 0.75, y + 0.75, 10, 17, kobber, bro); // broen sidder i bæreren
      for (const s of [-1, 1]) kasse(s > 0 ? 8.5 : -11, s > 0 ? 11 : -8.5, y + (y === yBroØ ? 0.75 : -1.25), y + (y === yBroØ ? 1.25 : -0.75), 11, 16, sølv, bro);
    }
    // Faste kontakter: over den øverste bro (brydekontakten) og under den nederste (sluttekontakten), ført frem til klemmerne
    for (const s of [-1, 1]) {
      const x0 = s > 0 ? 8 : -12;
      const x1 = s > 0 ? 12 : -8;
      kasse(x0, x1, yBroØ + 1.25, yBroØ + 2.75, 10, BL.z1 - BL.t, messing);
      kasse(x0, x1, yBroN - 1.25 - SNAP - 1.5, yBroN - 1.25 - SNAP, 10, BL.z1 - BL.t, messing);
      // Benene ned eller op til klemmerne og gennem forvæggen
      kasse(x0, x1, yBroØ + 1.25, 58, BL.z1 - BL.t - 1.5, BL.z1 - BL.t, messing);
      kasse(x0, x1, 54, 58, BL.z1 - BL.t, BL.z1, messing);
      kasse(x0, x1, 20, yBroN - 1.25 - SNAP, BL.z1 - BL.t - 1.5, BL.z1 - BL.t, messing);
      kasse(x0, x1, 20, 24, BL.z1 - BL.t, BL.z1, messing);
    }
    // Klemmerne på blokkens forside
    for (const s of [-1, 1]) for (const y of [56, 22]) {
      const skive = new T.Mesh(new T.CylinderGeometry(mm(3.6), mm(3.6), mm(0.6), 20), messing);
      skive.rotation.x = Math.PI / 2;
      skive.position.set(mm(s * 9), mm(y), mm(BL.z1 + 0.3));
      gruppe.add(skive);
      const hoved = new T.Mesh(new T.CylinderGeometry(mm(3.2), mm(3.2), mm(1.6), 20), stål);
      hoved.rotation.x = Math.PI / 2;
      hoved.position.set(mm(s * 9), mm(y), mm(BL.z1 + 1.4));
      gruppe.add(hoved);
    }
    // Springfjedrene: blade fra blokkens sider til bæreren; de vipper over midten, når broerne springer
    const blade = [-1, 1].map((s) => {
      const blad = new T.Mesh(new T.BoxGeometry(1, mm(0.4), mm(6)), stål);
      gruppe.add(blad);
      return { s, blad };
    });
    const yBladVæg = 39.75;
    const lilleFjeder = new T.Group();
    lilleFjeder.rotation.x = -Math.PI / 2;
    lilleFjeder.position.z = mm(Z_KABEL);
    const lille = fjeder(T, mm(2.2), mm(0.35), 0, 1, 3, stål);
    lilleFjeder.add(lille);
    gruppe.add(lilleFjeder);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    const ankerRulle = p(0, Y_AKSEL + L_ARM, Z_RULLE[1]);
    const ankerArm = p(0, Y_AKSEL + L_ARM / 2, 54);
    const ankerStang = p(3, 68, Z_KABEL);
    const ankerBro = p(8, yBroØ, 15);
    let skiftet = false;
    const stil = (t: number) => {
      // Armen drejes ud og tilbage; broerne springer ved SKIFT_UD på vej ud og ved SKIFT_IND på vej tilbage
      const v = MAKS * (0.5 - 0.5 * Math.cos(0.6 * t));
      drejer.rotation.z = v;
      const s = (S_MAKS * Math.min(v, MAKS)) / MAKS;
      stang.position.y = -mm(s);
      if (!skiftet && v >= SKIFT_UD) skiftet = true;
      if (skiftet && v <= SKIFT_IND) skiftet = false;
      // Uden spring (fx svejsede kontakter) rører stangen bæreren ved tvangsbrydningen og skubber den selv
      const dyBro = skiftet ? -SNAP : -Math.max(0, s - SNAP);
      bro.position.y = mm(dyBro);
      const yBærer = 56 + dyBro;
      const yStang = yStangBund - s;
      lilleFjeder.position.y = mm(yBærer);
      lille.scale.z = Math.max(0.05, mm(yStang - yBærer));
      for (const { s: side, blad } of blade) {
        const xV = side * (BL.x - BL.t);
        const xB = side * 3;
        const yB = 41 + dyBro;
        const dx = mm(xB - xV);
        const dy = mm(yB - yBladVæg);
        blad.position.set((mm(xV) + mm(xB)) / 2, (mm(yBladVæg) + mm(yB)) / 2, mm(13.5));
        blad.scale.x = Math.hypot(dx, dy);
        blad.rotation.z = Math.atan2(dy, dx);
      }
      ankerRulle.set(-mm(L_ARM) * Math.sin(v), mm(Y_AKSEL) + mm(L_ARM) * Math.cos(v), mm(Z_RULLE[1]));
      ankerArm.set(-mm(L_ARM / 2) * Math.sin(v), mm(Y_AKSEL) + mm(L_ARM / 2) * Math.cos(v), mm(54));
      ankerStang.y = mm(68 - s);
      ankerBro.y = mm(yBroØ) + bro.position.y;
    };
    stil(0);
    return {
      gruppe,
      ankre: {
        es_rulle: ankerRulle,
        es_arm: ankerArm,
        es_hoved: p(-hx, HOVED.y1 - 6, 10),
        es_stang: ankerStang,
        es_blok: p(BL.x, 34, 15),
        es_bro: ankerBro,
        es_klemmer: p(-9, 56, BL.z1 + 2),
        es_hus: p(B / 2, 30, 8),
        es_vinkel: p(0, Y_AKSEL + 10, Z_NAV1),
        es_M: p(-9, Y_AKSEL, 54),
        es_I: p(10, 25, 15),
      },
      kamera: { position: [5.0, 7.4, 11.6], mål: [0, 3.3, 1.2] },
      opdater(t) {
        stil(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

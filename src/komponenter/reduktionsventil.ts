// Reduktionsventil (direkte virkende trykreduktionsventil med membran og fjeder) Goetze serie 681 DN20, tegnet efter
// Goetze's datablad "Pressure reducing valves made of gunmetal with threaded connections, series 681" (version
// 2026/05): målene for DN20 (s. 3) og snittegningen. Kamrene, sædet, membranen og fjederen er ikke vist med mål og er
// tegnet efter snittegningen; det står i kilde.antaget.
// Rørets akse ligger langs x i y = 0 (indløb mod −x, udløb mod +x); ventilens akse er lodret i x = 0. Forsiden (z > 0)
// er skåret væk.
import type * as THREE from 'three';
import { drej, fjeder, materialer, sekskant, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (DN20, standardudgave SP). Mål i mm.
const L = 158; // længde med forskruninger
const LH = 90; // husets længde (l)
const H = 102; // aksen → hættens top
const h = 33; // aksen → husets bund
const SW1 = 37; // omløberne på forskruningerne
const SW2 = 35; // husets sekskanter ved tilslutningerne
const G = 26.44; // G 3/4"

// Antaget (efter snittegningen)
const R_KROP = 24;
const Y_FLANGE = 16; // husets top, hvor membranen spændes fast
const Y_SÆDE = -8;
const Y_MEMBRAN = Y_FLANGE + 4;

export const reduktionsventil: Komponent = {
  id: 'reduktionsventil',
  titel: 'Reduktionsventil',
  beskrivelse: 'Trykreduktionsventil skåret op: en fjeder og en membran styrer en kegle under sædet, så trykket efter ventilen holdes nede på det indstillede, selv om trykket før ventilen svinger.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'Pressure reducing valves made of gunmetal with threaded connections, series 681 (data sheet)',
    udgiver: 'Goetze',
    udgave: 'version 2026/05',
    url: 'https://www.goetze-group.com/Series/681/goetze-681-datasheet-en.pdf',
    model: '681 DN20 med forskruninger, standardudgave, til trykluft',
    maal: [
      'Længden med forskruninger og husets længde',
      'Højden over og under aksen',
      'Nøglevidderne ved tilslutningerne og gevindene',
    ],
    antaget: [
      'Kamrene, sædet, keglen, sien, membranen, fjederen og stilleskruen er tegnet efter snittegningen uden mål',
      'Kanalerne fra indløbet ned under sædet og fra kammeret over sædet til udløbet er forenklet',
      'Manometerstudsen sidder fortil og er ikke tegnet, fordi forsiden er skåret væk',
    ],
    stykliste: 'Snittegningen og materialelisten i databladet (hus, indre dele, fjeder, si)',
  },
  dele: [
    { navn: 'Hus', label: 'rv_hus' },
    { navn: 'Sæde og kegle', label: 'rv_kegle' },
    { navn: 'Membran', label: 'rv_membran' },
    { navn: 'Fjeder', label: 'rv_fjeder' },
    { navn: 'Stilleskrue og hætte', label: 'rv_stil' },
    { navn: 'Si', label: 'rv_si' },
    { navn: 'Forskruninger', label: 'rv_forsk' },
  ],
  labels: [
    { id: 'rv_hus', lag: 'dele', gruppe: 'Reduktionsventil', navn: 'Hus', def: 'Huset af rødgods har et kammer under sædet, hvor indløbstrykket står, og et kammer over sædet, der er forbundet med udløbet. En pil på huset viser strømretningen.' },
    { id: 'rv_kegle', lag: 'dele', gruppe: 'Reduktionsventil', navn: 'Sæde og kegle', def: 'Keglen sidder under sædet og hænger i membranen. Jo længere membranen trykkes ned, jo mere åbner keglen, og jo mere luft strømmer igennem.' },
    { id: 'rv_membran', lag: 'dele', gruppe: 'Reduktionsventil', navn: 'Membran', def: 'Under membranen står trykket fra udløbssiden, over den trykker fjederen. Stiger udgangstrykket, løftes membranen og lukker keglen; falder det, åbner fjederen den igen.' },
    { id: 'rv_fjeder', lag: 'dele', gruppe: 'Reduktionsventil', navn: 'Fjeder', def: 'Fjederens kraft bestemmer udgangstrykket. Fjedre til forskellige trykområder giver lavt, normalt eller højt udgangstryk.' },
    { id: 'rv_stil', lag: 'dele', gruppe: 'Reduktionsventil', navn: 'Stilleskrue', def: 'Med skruen under hætten spændes fjederen, så udgangstrykket bliver det ønskede. Trykket indstilles med et manometer på udgangssiden, mens der tages luft.' },
    { id: 'rv_si', lag: 'dele', gruppe: 'Reduktionsventil', navn: 'Si', def: 'En si af rustfrit stål fanger snavs, før det når sædet. Snavs på sædet giver lækage, så trykket kryber op, når der ikke tages luft.' },
    { id: 'rv_forsk', lag: 'dele', gruppe: 'Reduktionsventil', navn: 'Forskruninger', def: 'Ventilen sidder i røret med en forskruning i hver ende, så den kan tages ud uden at dreje rørene.' },
    { id: 'rv_udgang', lag: 'tryk', navn: 'Udgangstryk', def: 'Trykket efter ventilen. Det holdes næsten konstant, fordi membranen hele tiden afvejer fjederkraften mod trykket nedefra. Ved stort forbrug falder det lidt, fordi fjederen skal give efter for at åbne keglen mere.' },
    { id: 'rv_tab', lag: 'tryk', navn: 'Lavere tryk sparer luft', def: 'Værktøj og cylindre skal kun have det tryk, de har brug for. Et lavere tryk i nettet giver mindre lækage og mindre arbejde for kompressoren.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 110; // 1 enhed = 110 mm
    const FOR: Kile = [Math.PI, 2 * Math.PI]; // med lodret akse: fjerner z > 0
    const VANDRET: Kile = [Math.PI / 2, (3 * Math.PI) / 2]; // med vandret akse langs x: fjerner z > 0
    const gruppe = new T.Group();
    const lod = new T.Group();
    lod.rotation.x = -Math.PI / 2; // lokal z → verdens y
    gruppe.add(lod);
    const dr = (pkt: [number, number][], mat: THREE.Material) => lod.add(drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: FOR }));
    const vandret = new T.Group();
    vandret.rotation.y = Math.PI / 2; // lokal z → verdens x
    gruppe.add(vandret);
    const drV = (pkt: [number, number][], mat: THREE.Material) => vandret.add(drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, { kile: VANDRET }));
    const mørk = new T.MeshStandardMaterial({ color: 0x1b1f26, roughness: 0.9, clippingPlanes: snit, side: T.DoubleSide });

    // Huset: en krop om den lodrette akse og to studse langs røret (massive; kamrene er mørke hulrum)
    // Kamrene er en del af husets profil: kammeret under sædet, sædets boring og kammeret over sædet
    dr([
      [0.01, -h], [R_KROP - 4, -h], [R_KROP, -h + 4], [R_KROP, Y_FLANGE - 4], [30, Y_FLANGE - 2], [30, Y_FLANGE], [18, Y_FLANGE],
      [18, Y_SÆDE + 1.5], [6.5, Y_SÆDE + 1.5], [6.5, Y_SÆDE - 3.5], [14, Y_SÆDE - 3.5], [14, -h + 5], [0.01, -h + 5],
    ], m.bronze);
    for (const s of [-1, 1]) drV([[0.01, s < 0 ? -LH / 2 : R_KROP - 4], [16, s < 0 ? -LH / 2 : R_KROP - 4], [16, s < 0 ? -(R_KROP - 4) : LH / 2], [0.01, s < 0 ? -(R_KROP - 4) : LH / 2]], m.bronze);
    for (const s of [-1, 1]) {
      const sk = sekskant(T, mm(SW2 / 2 / Math.cos(Math.PI / 6)), mm(s < 0 ? -LH / 2 : LH / 2 - 10), mm(s < 0 ? -LH / 2 + 10 : LH / 2), m.bronze);
      vandret.add(sk);
    }
    // Hulrum: kammeret under sædet, sædets boring, kammeret over sædet og kanalerne til ind- og udløb
    const hulrum = new T.Group();
    const kanal = (pkt: [number, number][], r: number) => {
      const c = new T.CatmullRomCurve3(pkt.map(([x, y]) => new T.Vector3(mm(x), mm(y), 0)), false, 'catmullrom', 0.3);
      const p = c.getSpacedPoints(24);
      const kugle = new T.SphereGeometry(mm(r), 16, 12);
      p.forEach((v, i) => {
        const k = new T.Mesh(kugle, mørk);
        k.position.copy(v);
        hulrum.add(k);
        if (i === 0) return;
        const u = p[i - 1];
        const cyl = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), u.distanceTo(v), 16), mørk);
        cyl.position.copy(u).add(v).multiplyScalar(0.5);
        cyl.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().sub(u).normalize());
        hulrum.add(cyl);
      });
    };
    // Kanalerne slutter ved kammerets væg, så de ikke dækker delene i kamrene
    kanal([[-LH / 2 + 1, 0], [-22, 0], [-17, -9], [-14.5, -15]], 8);
    kanal([[18.5, 4], [24, 1], [LH / 2 - 1, 0]], 8);
    gruppe.add(hulrum);
    // De indre dele lægges efter hulrummene, så deres snitflader tegnes oven på de mørke hulrum
    const indre = new T.Group();
    indre.rotation.x = -Math.PI / 2;
    gruppe.add(indre);
    const drI = (pkt: [number, number][], mat: THREE.Material) => indre.add(drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: FOR }));
    const stålI = m.staalSnit.clone(); // eget materiale, så snitfladerne kommer efter hulrummenes
    // Sien i kammeret under sædet
    drI([[11, -h + 6], [12, -h + 6], [12, Y_SÆDE - 4], [11, Y_SÆDE - 4]], stålI);
    // Keglen under sædet med pakning, spindlen op til membranen
    drI([[0.01, Y_SÆDE - 9], [9, Y_SÆDE - 9], [9, Y_SÆDE - 5], [0.01, Y_SÆDE - 5]], stålI);
    drI([[0.01, Y_SÆDE - 5], [8.5, Y_SÆDE - 5], [8.5, Y_SÆDE - 4], [0.01, Y_SÆDE - 4]], m.gummi);
    drI([[0.01, Y_SÆDE - 4], [2.5, Y_SÆDE - 4], [2.5, Y_MEMBRAN], [0.01, Y_MEMBRAN]], m.staal);
    // Membranen spændt mellem huset og fjederhuset, med membrantallerken
    drI([[0.01, Y_MEMBRAN - 1], [30, Y_MEMBRAN - 1], [30, Y_MEMBRAN + 1], [0.01, Y_MEMBRAN + 1]], m.gummi);
    drI([[0.01, Y_MEMBRAN + 1], [18, Y_MEMBRAN + 1], [18, Y_MEMBRAN + 4], [0.01, Y_MEMBRAN + 4]], stålI);
    // Fjederhuset, fjederen, den øverste tallerken, stilleskruen og hætten
    dr([[27, Y_FLANGE], [30, Y_FLANGE], [30, Y_FLANGE + 10], [19, Y_FLANGE + 20], [19, H - 22], [11, H - 18], [6, H - 18], [6, H - 21], [10, H - 21], [16, H - 24], [16, Y_FLANGE + 20], [27, Y_FLANGE + 9]], m.bronze);
    indre.add(fjeder(T, mm(11), mm(2), mm(Y_MEMBRAN + 6), mm(H - 32), 6, m.fjeder, FOR));
    drI([[0.01, H - 32], [14, H - 32], [14, H - 29], [0.01, H - 29]], stålI);
    drI([[0.01, H - 29], [5.5, H - 29], [5.5, H - 8], [0.01, H - 8]], m.staal);
    drI([[8, H - 18], [11, H - 18], [11, H - 3], [8, H], [0.01, H], [0.01, H - 3], [8, H - 6]], m.plast);
    // Forskruninger: omløber og halestykke i hver ende
    for (const s of [-1, 1]) {
      const x0 = s * (LH / 2);
      const x1 = s * (L / 2);
      const om = sekskant(T, mm(SW1 / 2 / Math.cos(Math.PI / 6)), mm(Math.min(x0, x0 + s * 14)), mm(Math.max(x0, x0 + s * 14)), m.staal, mm(G / 2 - 2));
      vandret.add(om);
      drV([[G / 2 - 5, Math.min(x0 + s * 10, x1)], [G / 2, Math.min(x0 + s * 10, x1)], [G / 2, Math.max(x0 + s * 10, x1)], [G / 2 - 5, Math.max(x0 + s * 10, x1)]], m.staalSnit);
    }

    // Luften: ind fra venstre, ned under sædet, op gennem sædet og ud til højre ved det lavere tryk
    const P = (pkt: number[][]) => pkt.map(([x, y]) => [mm(x), mm(y), 0] as [number, number, number]);
    const luft = strømbånd(T, [P([[-L / 2 - 40, 0], [-30, 0], [-16, -10], [-6, -20], [-3, Y_SÆDE - 4], [-4, Y_SÆDE + 3], [6, 6], [24, 1], [L / 2 + 40, 0]])], { start: TRYKFARVER.høj, midt: TRYKFARVER.midt, slut: TRYKFARVER.lav, midtVed: 0.45, radius: mm(3.5), fart: 0.35, antal: 16, opacitet: 0.9 });
    gruppe.add(luft.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        rv_hus: p(-R_KROP + 2, -h + 8),
        rv_kegle: p(-7, Y_SÆDE - 7),
        rv_membran: p(-28, Y_MEMBRAN),
        rv_fjeder: p(-11, 50),
        rv_stil: p(-5.5, H - 12),
        rv_si: p(-11.5, -20),
        rv_forsk: p(-LH / 2 - 7, SW1 / 2),
        rv_udgang: p(30, 1),
        rv_tab: p(L / 2 + 20, 0),
      },
      lagObjekter: { tryk: [luft.gruppe] },
      kamera: { position: [0.3, 0.75, 2.7], mål: [0, 0.25, 0] },
      opdater(t) {
        luft.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(-L / 2, 0), retning: new T.Vector3(-1, 0, 0), dn: 20 },
        ud: { punkt: p(L / 2, 0), retning: new T.Vector3(1, 0, 0), dn: 20 },
      },
    };
  },
};

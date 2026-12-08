// Temperaturføler med følerlomme: modstandstermometer WIKA TR10-C med lige følerlomme med gevind (form 2G efter
// DIN 43772), tegnet efter WIKA's datablad TE 60.03 (05/2025): delene (s. 2), målepatronen (s. 21), følerlommen (s. 12,
// 14 og 22) og tilslutningshovedet BSZ (s. 4).
// Føleren tegnes lodret med lommen nedad (y = 0 er procestilslutningens anlægsflade, sekskantens underside) og lægges
// til sidst ned med lommen til venstre, som når den sidder i siden af et rør. Forsiden (z > 0) er skåret væk.
import type * as THREE from 'three';
import { drej, fjeder, materialer, sekskant, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet. Mål i mm.
const U1 = 160; // indstikslængde (standardlængde; mindst ti gange lommens diameter)
const N_HALS = 130; // halslængde (standard for form 2G)
const F1 = 11; // lommens diameter
const F1_VÆG = 2; // og vægtykkelse
const D_PATRON = 6; // målepatronens diameter
const D_PLADE = 42; // patronens klemplade
const D_SKRUER = 33; // hulkredsen for de fjedrende skruer
const G_HALV = 20.955; // G ½ B, gevindets ydre diameter
const M24 = 24; // hovedets tilslutning M24 × 1,5
const M20 = 20; // kabelindføringen M20 × 1,5
const L_FØLSOM = 40; // patronens følsomme længde i spidsen (35–60, ikke bøjelig)

// Antaget (ikke i databladet)
const L_GEVIND = 14;
const SW = 27; // sekskantens nøglevidde
const H_SEKS = 10;
const R_HOVED = 36; // hovedets underdel
const H_HOVED = 34;
const Y_HOVED = N_HALS + 6; // hovedhusets underkant: halslængden måles til hovedets studs

export const temperaturfoeler: Komponent = {
  id: 'temperaturfoeler',
  titel: 'Temperaturføler med følerlomme',
  beskrivelse: 'Modstandstermometer skåret op: et platinelement i spidsen af en udskiftelig målepatron sidder i en lukket følerlomme, der er skruet ind i røret. Elementets modstand stiger med temperaturen, og ledningerne forbinder elementet med klemmerne i hovedet.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'Resistance thermometer, threaded, model TR10-C (data sheet TE 60.03)',
    udgiver: 'WIKA Alexander Wiegand',
    udgave: 'TE 60.03, 05/2025',
    url: 'https://www.wika.com/media/Data-sheets/Temperature/Resistance-thermometers/ds_te6003_en_co.pdf',
    model: 'TR10-C med lige følerlomme med gevind form 2G (DIN 43772), G ½ B, tilslutningshoved BSZ, målepatron TR10-A',
    maal: [
      'Indstikslængden og halslængden (standardlængder for form 2G)',
      'Lommens diameter og vægtykkelse og målepatronens diameter',
      'Procestilslutningens gevind, hovedets tilslutning og kabelindføringen',
      'Målepatronens klemplade, hulkredsen for de fjedrende skruer og den følsomme længde i spidsen',
      'Delene fra tegningen af komponenterne og målebladet for patronen',
    ],
    antaget: [
      'Sekskantens størrelse, gevindets længde, halsrørets diameter og væg, klempladens tykkelse og hovedets mål og væg er ikke i databladet og er tegnet efter tegningernes forhold',
      'Den følsomme længde er sat midt i databladets interval',
      'Hullet til kablet og forskruningen er forenklet',
      'Patronens indre (isolering, ledninger og elementet) er forenklet',
      'Mediet, der strømmer forbi lommen, er vist uden rør',
    ],
    stykliste: 'Tegningen af komponenterne (tilslutningshoved, klemplade, målepatron, halsrør, lomme) og målebladet for patronen',
  },
  dele: [
    { navn: 'Følerlomme', label: 'tf_lomme' },
    { navn: 'Procestilslutning med sekskant', label: 'tf_gevind' },
    { navn: 'Halsrør', label: 'tf_hals' },
    { navn: 'Tilslutningshoved med låg', label: 'tf_hoved' },
    { navn: 'Målepatron', label: 'tf_patron' },
    { navn: 'Platinelement', label: 'tf_element' },
    { navn: 'Klemplade med klemmer og fjedrende skruer', label: 'tf_klemme' },
    { navn: 'Kabelforskruning', label: 'tf_kabel' },
  ],
  labels: [
    { id: 'tf_lomme', lag: 'dele', gruppe: 'Temperaturføler', navn: 'Følerlomme', def: 'Et lukket rør af rustfrit stål, der stikker ind i mediet. Føleren kan skiftes uden at tømme anlægget, og lommen tager trykket og strømningens kraft.' },
    { id: 'tf_gevind', lag: 'dele', gruppe: 'Temperaturføler', navn: 'Procestilslutning', def: 'Lommen skrues med sekskanten ind i en muffe med indvendigt gevind på røret eller beholderen.' },
    { id: 'tf_hals', lag: 'dele', gruppe: 'Temperaturføler', navn: 'Halsrør', def: 'Halsen holder hovedet væk fra det varme rør og isoleringen, så elektronikken ikke bliver for varm.' },
    { id: 'tf_hoved', lag: 'dele', gruppe: 'Temperaturføler', navn: 'Tilslutningshoved', def: 'Hovedet af aluminium med hængslet låg beskytter klemrækken eller en transmitter mod vand og støv.' },
    { id: 'tf_patron', lag: 'dele', gruppe: 'Temperaturføler', navn: 'Målepatron', def: 'Et tyndt rør med isolering og ledninger og elementet i spidsen. Fjedrene på de to skruer trykker klempladen og dermed spidsen ned mod lommens bund, så varmen ledes godt.' },
    { id: 'tf_element', lag: 'dele', gruppe: 'Temperaturføler', navn: 'Platinelement', def: 'Et lille modstandselement af platin i patronens spids. Det mærker temperaturen over den følsomme længde i bunden af lommen.' },
    { id: 'tf_klemme', lag: 'dele', gruppe: 'Temperaturføler', navn: 'Klemplade', def: 'Ledningerne fra elementet ender i klemmer på en keramisk plade. Kablet til styringen skrues fast her, eller der sidder en transmitter, der laver et strømsignal.' },
    { id: 'tf_kabel', lag: 'dele', gruppe: 'Temperaturføler', navn: 'Kabelforskruning', def: 'Forskruningen tætner om kablet, så hovedet forbliver tæt.' },
    { id: 'tf_modstand', lag: 'tryk', navn: 'Modstandstermometer', def: 'Platinens modstand stiger næsten lineært med temperaturen: et Pt-hundrede har hundrede ohm ved frysepunktet. Med tre eller fire ledninger kan ledningernes egen modstand trækkes fra.' },
    { id: 'tf_respons', lag: 'tryk', navn: 'Responstid', def: 'Varmen skal gennem lommens væg og luften mellem lomme og patron, så føleren reagerer langsommere end uden lomme. En tynd lomme og god kontakt i bunden giver kortere responstid.' },
    { id: 'tf_medie', lag: 'tryk', navn: 'Mediet', def: 'Lommen skal stikke mindst ti gange sin diameter ind i mediet, så hele den følsomme længde ligger i strømmen; ellers måler den for lavt eller for højt på grund af varmeledning gennem lommen.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 150; // 1 enhed = 150 mm
    const FOR: Kile = [Math.PI, 2 * Math.PI]; // lodret akse: fjerner z > 0
    const FOR_X: Kile = [Math.PI / 2, (3 * Math.PI) / 2]; // akse langs x: fjerner z > 0
    const yderst = new T.Group();
    const gruppe = new T.Group();
    gruppe.rotation.z = -Math.PI / 2; // lodret → vandret: +y bliver +x, +x bliver −y
    yderst.add(gruppe);
    const lod = new T.Group();
    lod.rotation.x = -Math.PI / 2; // lokal z → verdens y
    gruppe.add(lod);
    const dr = (pkt: [number, number][], mat: THREE.Material) => lod.add(drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: FOR }));
    const blå = m.hus.clone();
    blå.color.setHex(0x2e5f9e); // hovedet er blåmalet aluminium
    const rF = F1 / 2;
    const rI = rF - F1_VÆG;

    // Følerlommen: lukket rør med svejset bund, gevind og sekskant, halsrør og tilslutningen til hovedet
    dr([
      [0.01, -U1], [rF - 1, -U1], [rF, -U1 + 1], [rF, -L_GEVIND], [9.4, -L_GEVIND], [9.4, 0], [rF, 0], [rF, Y_HOVED - 14], [M24 / 2, Y_HOVED - 14], [M24 / 2, Y_HOVED + 4], [rI, Y_HOVED + 4],
      [rI, -U1 + 3], [0.01, -U1 + 3],
    ], m.staalSnit);
    // Sekskanten om halsen og gevindgangene som ringe
    const seks = sekskant(T, mm(SW / Math.sqrt(3)), 0, mm(H_SEKS), m.staalSnit, mm(rF));
    seks.rotation.x = -Math.PI / 2;
    gruppe.add(seks);
    for (let y = -L_GEVIND + 1; y < -0.5; y += 1.8) dr([[9.3, y], [G_HALV / 2, y + 0.45], [G_HALV / 2, y + 0.9], [9.3, y + 1.35]], m.staalSnit);

    // Tilslutningshovedet: underdel med bund og tilslutning, låg med kuppel og kabelforskruning til siden
    const yH0 = Y_HOVED;
    const yH1 = Y_HOVED + H_HOVED;
    const yK = yH0 + 17; // kabelindføringens akse
    const hK = 5.5; // hullet i væggen
    dr([[M24 / 2 + 0.1, yH0 - 6], [17, yH0 - 6], [17, yH0], [R_HOVED - 4, yH0], [R_HOVED, yH0 + 4], [R_HOVED, yK - hK], [R_HOVED - 3, yK - hK], [R_HOVED - 3, yH0 + 5], [M24 / 2 + 0.1, yH0 + 5]], blå);
    dr([[R_HOVED - 3, yK + hK], [R_HOVED, yK + hK], [R_HOVED, yH1], [R_HOVED - 3, yH1]], blå);
    // Væggen ud for kabelindføringen: en ring med et hul mod +x, trukket op langs y
    const ring = new T.Shape();
    const aU = Math.asin(hK / R_HOVED);
    const aI = Math.asin(hK / (R_HOVED - 3));
    ring.absarc(0, 0, mm(R_HOVED), aU, 2 * Math.PI - aU, false);
    ring.lineTo(mm(Math.sqrt((R_HOVED - 3) ** 2 - hK ** 2)), mm(-hK));
    ring.absarc(0, 0, mm(R_HOVED - 3), 2 * Math.PI - aI, aI, true);
    ring.closePath();
    const ringGeo = new T.ExtrudeGeometry(ring, { depth: mm(2 * hK), bevelEnabled: false, curveSegments: 48 });
    ringGeo.translate(0, 0, mm(yK - hK));
    const ringGr = new T.Group();
    ringGr.rotation.x = -Math.PI / 2; // lokal y → verdens −z, lokal z → verdens y
    ringGr.add(new T.Mesh(ringGeo, blå));
    gruppe.add(ringGr);
    dr([[R_HOVED - 3, yH1 + 0.5], [R_HOVED, yH1 + 0.5], [R_HOVED, yH1 + 6], [28, yH1 + 14], [14, yH1 + 19], [0.01, yH1 + 20], [0.01, yH1 + 17], [13, yH1 + 16], [26, yH1 + 11], [R_HOVED - 3, yH1 + 4.5]], blå);
    dr([[R_HOVED - 3, yH1], [R_HOVED, yH1], [R_HOVED, yH1 + 0.5], [R_HOVED - 3, yH1 + 0.5]], m.gummi); // pakning under låget
    // Kabelforskruningen: studs i hovedet og omløber til siden (langs x)
    const kab = new T.Group();
    kab.position.y = mm(yK);
    const kabAkse = new T.Group();
    kabAkse.rotation.y = Math.PI / 2;
    kab.add(kabAkse);
    const drK = (pkt: [number, number][], mat: THREE.Material, kile: Kile | null = FOR_X) =>
      kabAkse.add(drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, kile ? { kile } : {}));
    drK([[hK, R_HOVED - 3], [11, R_HOVED - 3], [11, R_HOVED + 1], [hK, R_HOVED + 1]], blå, null); // bossen på hovedets væg
    drK([[hK, R_HOVED + 1], [M20 / 2, R_HOVED + 1], [M20 / 2, R_HOVED + 7], [hK, R_HOVED + 7]], m.plast); // studsen
    const møtrik = sekskant(T, mm(13), mm(R_HOVED + 7), mm(R_HOVED + 19), m.plast, mm(4.1));
    drK([[0.01, R_HOVED - 8], [4, R_HOVED - 8], [4, R_HOVED + 45], [0.01, R_HOVED + 45]], m.gummi); // kablet
    kabAkse.add(møtrik);
    gruppe.add(kab);

    // Målepatronen: klemplade med klemmer og fjedrende skruer, røret ned til lommens bund og elementet i spidsen
    const yPlade = yH0 + 8; // klempladen hviler på isoleringsskiven, der står på hovedets bund
    // Klempladen: vandret plade i (x, −z) med hul i midten og huller til de to skruer, trukket op langs y
    const plade = new T.Shape().absarc(0, 0, mm(D_PLADE / 2), 0, 2 * Math.PI, false);
    const hul = (x: number, r: number) => new T.Path().absarc(mm(x), 0, mm(r), 0, 2 * Math.PI, true);
    plade.holes.push(hul(0, D_PATRON / 2), hul(-D_SKRUER / 2, 1.9), hul(D_SKRUER / 2, 1.9));
    const pladeGeo = new T.ExtrudeGeometry(plade, { depth: mm(5), bevelEnabled: false, curveSegments: 32 });
    pladeGeo.translate(0, 0, mm(yPlade));
    const pladeGr = new T.Group();
    pladeGr.rotation.x = -Math.PI / 2;
    pladeGr.add(new T.Mesh(pladeGeo, m.keramik));
    gruppe.add(pladeGr);
    dr([[D_PATRON / 2, yH0 + 5], [13, yH0 + 5], [13, yPlade], [D_PATRON / 2, yPlade]], m.plast); // isoleringsskive
    for (const s of [-1, 1]) {
      // To fjedrende skruer i hovedets bund (i snittet) og tre klemmer på pladen
      const skrue = new T.Group();
      skrue.position.x = mm((s * D_SKRUER) / 2);
      const sLod = new T.Group();
      sLod.rotation.x = -Math.PI / 2;
      skrue.add(sLod);
      sLod.add(drej(T, ([[0.01, yH0 + 5], [1.7, yH0 + 5], [1.7, yPlade + 9], [3.2, yPlade + 9], [3.2, yPlade + 11], [0.01, yPlade + 11]] as [number, number][]).map(([r, y]) => [mm(r), mm(y)] as [number, number]), m.staalSnit, { kile: FOR }));
      sLod.add(fjeder(T, mm(2.5), mm(0.35), mm(yPlade + 5.35), mm(yPlade + 8.65), 2, m.fjeder, FOR)); // fjederen under skruehovedet
      gruppe.add(skrue);
    }
    for (const x of [-9, 0, 9]) {
      const klemme = new T.Mesh(new T.BoxGeometry(mm(6), mm(6), mm(6.5)), m.bronze);
      klemme.position.set(mm(x), mm(yPlade + 8), mm(-3.75)); // bag snittet
      gruppe.add(klemme);
    }
    dr([[D_PATRON / 2 - 0.6, -U1 + 3.5], [D_PATRON / 2, -U1 + 3.5], [D_PATRON / 2, yPlade + 5], [D_PATRON / 2 - 0.6, yPlade + 5]], m.staalSnit); // patronens rør op gennem pladen
    const yEl0 = -U1 + 3.6; // elementet fylder den følsomme længde fra spidsen
    const yEl1 = yEl0 + L_FØLSOM;
    dr([[1.35, -U1 + 3.5], [D_PATRON / 2 - 0.6, -U1 + 3.5], [D_PATRON / 2 - 0.6, yPlade + 5], [0.01, yPlade + 5], [0.01, yEl1 + 0.05], [1.35, yEl1 + 0.05]], m.plast); // isolering om elementet
    dr([[0.01, -U1 + 3], [D_PATRON / 2, -U1 + 3], [D_PATRON / 2, -U1 + 3.5], [0.01, -U1 + 3.5]], m.staalSnit); // bunden
    const platin = m.bronze.clone();
    platin.color.setHex(0xd8d8d0);
    dr([[0.01, yEl0], [1.3, yEl0], [1.3, yEl1], [0.01, yEl1]], platin); // elementet

    // Mediet strømmer forbi lommen (bag den)
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const medie = strømbånd(T, [0, 1, 2].map((k) => P([[-90, yEl0 + 6 + k * 14, -9], [-20, yEl0 + 6 + k * 14, -9], [0, yEl0 + 6 + k * 14, -10], [20, yEl0 + 6 + k * 14, -9], [90, yEl0 + 6 + k * 14, -9]])), {
      start: TRYKFARVER.høj, radius: mm(1.6), fart: 0.25, antal: 10, opacitet: 0.85,
    });
    gruppe.add(medie.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(y), mm(-x), mm(z)); // samme drejning som gruppen
    return {
      gruppe: yderst,
      ankre: {
        tf_lomme: p(rF - 1, -U1 + 40),
        tf_gevind: p(9, -L_GEVIND / 2),
        tf_hals: p(4.5, 70),
        tf_hoved: p(-(R_HOVED - 1.5), yH0 + 20),
        tf_patron: p(D_PATRON / 2 - 0.3, 40),
        tf_element: p(0.6, yEl0 + L_FØLSOM / 2),
        tf_klemme: p(-14, yPlade + 2.5),
        tf_kabel: p(R_HOVED + 13, yK + 8),
        tf_modstand: p(-0.6, yEl0 + L_FØLSOM * 0.75),
        tf_respons: p(-rF + 0.4, yEl0 + 10),
        tf_medie: p(-60, yEl0 + 20, -9),
      },
      lagObjekter: { tryk: [medie.gruppe] },
      kamera: { position: [0.22, 0.55, 2.6], mål: [0.06, -0.03, 0] },
      opdater(t) {
        medie.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        proces: { punkt: p(0, 0), retning: new T.Vector3(-1, 0, 0), dn: 15 },
      },
    };
  },
};

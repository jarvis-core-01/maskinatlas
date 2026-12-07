// Kontraventil (løftekontraventil til montage mellem flanger) KSB BOA-RVK, DN 125, PN 16, EN-GJL-250, tegnet efter
// KSB's type series booklet 7119.1/17-EN: de ydre mål fra tabel 9 (s. 8), delene og deres placering fra snittegningen
// og styklisten (fig. 1 og tabel 8, s. 6). Det indre er skaleret efter snittegningen; det står i kilde.antaget.
// Ventilens akse er lodret (y): indløbet nedad, udløbet opad, som når den sidder i en lodret trykledning med strømning
// opad. Forsiden (z > 0) er skåret væk, så kegle, fjeder og styrebøsning kan ses. Spindlen vises hel.
import type * as THREE from 'three';
import { drej, fjeder, materialer, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra bookletten (tabel 9, s. 8, PN 6/10/16, DN 125). Mål i mm.
const L = 90; // indbygningslængde mellem flangerne
const D3 = 210; // husets største diameter
const D2 = 192; // centreringsdiameter ved PN 16: her ligger huset an mod flangeboltene (boltene er ikke tegnet)
const DO = 118; // d_o: indløbets diameter (sædet)
const D1 = 148; // d_1: udløbets diameter
const DN = 125;

// Antaget: skaleret efter snittegningen (fig. 1), se maal.md. z er langs aksen fra husets midte (udløbet +).
const Z_SAEDE = -L / 2 + 17; // sædets flade
const LØFT = 18; // keglens løft: ventilen er vist åben, mens der løber væske
const KRANS_R = 66; // keglens krans
const SPINDEL_R = 8.5;
const BØSNING_R = 16; // styrebøsningen (støbt i huset), holdt af tre ribber
const BØSNING_BUND = -2;
const LÆBE = 11; // udløbslæbens tykkelse

export const kontraventil: Komponent = {
  id: 'kontraventil',
  titel: 'Kontraventil',
  beskrivelse: 'Fjederbelastet løftekontraventil til montage mellem to flanger, skåret op: hus med styrebøsning, kegle og fjeder – og hvordan den lukker, når strømmen vender.',
  fag: 'Centrifugalpumper',
  kilde: {
    titel: 'BOA-RVK – Type Series Booklet (lift check valves to DIN/EN)',
    udgiver: 'KSB',
    udgave: '7119.1/17-EN',
    url: 'https://live-commerce-proxy-e2e-sales.ksb.com/rest/v2/ksb/users/anonymous/odata/disfile?application=PDF&checksum=808a1057f767a24d7bfbd5f0f0af86dbad6609e390211e7d71569e43263e18b1&documentNumber=7119.1&documentPart=EN&documentType=YTO&documentVersion=17&extension=PDF&mimetype=application%2Fpdf&salesOrg=5088',
    model: 'BOA-RVK, PN 16, EN-GJL-250, DN 125 (mellem flanger)',
    maal: [
      'Indbygningslængden mellem flangerne',
      'Husets største diameter og centreringsdiameteren for PN 16, hvor huset ligger an mod flangeboltene',
      'Indløbets og udløbets diameter',
    ],
    antaget: [
      'Husets vægtykkelse, kammeret, sædet, keglens form, spindlen, styrebøsningen og fjederen er skaleret efter snittegningen, som gælder for flere størrelser',
      'Styrebøsningen er tegnet holdt af tre ribber; snittegningen viser ikke, hvor mange der er',
      'Husets ydre kontur er forenklet til en rund bue; centreringen mod boltene er vist som husets yderdiameter',
      'Keglen er vist løftet, mens der løber væske; fjederens tråd og antal vindinger er antaget',
    ],
    stykliste: 'Snittegningen og styklisten i bookletten (DN 125–200, PN 6/10/16)',
  },
  dele: [
    { navn: 'Hus', label: 'rvk_hus' },
    { navn: 'Ventilkegle', label: 'rvk_kegle' },
    { navn: 'Fjeder', label: 'rvk_fjeder' },
  ],
  labels: [
    { id: 'rvk_hus', lag: 'dele', navn: 'Ventilhus', def: 'Huset er støbt i ét med sædet og styrebøsningen. Det spændes ind mellem to rørflanger, og flangeboltene holder det i midten, så ventilen fylder meget lidt i rørledningen.' },
    { id: 'rvk_saede', lag: 'dele', navn: 'Sæde', def: 'Ringen i bunden af huset, som keglen lukker mod. Her tætner metal mod metal. Snavs eller slid på sædet giver en ventil, der ikke lukker tæt, så væsken kan løbe tilbage gennem pumpen.' },
    { id: 'rvk_kegle', lag: 'dele', navn: 'Ventilkegle', def: 'Keglen løftes af væsken, når den strømmer den rigtige vej. Den keglede underside leder væsken ud til siden. Spindlen glider i styrebøsningen, så keglen holdes midt over sædet.' },
    { id: 'rvk_boesning', lag: 'dele', navn: 'Styrebøsning', def: 'Bøsningen midt i huset, som keglens spindel glider i. Den er støbt i ét med huset og holdt af ribber, så væsken kan løbe forbi.' },
    { id: 'rvk_fjeder', lag: 'dele', navn: 'Fjeder', def: 'Fjederen af rustfrit stål trykker keglen mod sædet. Derfor lukker ventilen, allerede før strømmen vender, så der ikke kommer et trykslag. Den gør også, at ventilen kan sidde i alle stillinger.' },
    { id: 'rvk_aabning', lag: 'tryk', navn: 'Åbningstryk', def: 'Det overtryk under keglen, der skal til for at løfte den mod fjederen. Er trykket lavere, bliver ventilen lukket. Når pumpen stopper, falder trykket, og fjederen lukker ventilen, så væsken ikke løber baglæns gennem pumpen.' },
    { id: 'tryktab', lag: 'tryk', begreb: 'tryktab' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 160; // 1 enhed = 160 mm, så ventilen bliver lidt over en enhed bred
    const gruppe = new T.Group();
    // a: aksen langs lokal z (verdens y); lokal y = verdens −z, så kilen [π, 2π] fjerner forsiden
    const a = new T.Group();
    a.rotation.x = -Math.PI / 2;
    gruppe.add(a);
    const FOR: Kile = [Math.PI, 2 * Math.PI];
    const dr = (pkt: [number, number][], mat: THREE.Material) => drej(T, pkt.map(([r, z]) => [mm(r), mm(z)] as [number, number]), mat, { kile: FOR });

    // Hus (100): indløb med sæde forneden, kammer og udløbslæbe foroven; yderst den runde bue (D_3)
    const h = L / 2;
    const ydreR = D2 / 2 - 8; // husets kant ved flangefladerne (antaget). Den runde bue ud til D_3 forenkler de støbte
  // centreringsknaster, der i virkeligheden sidder mellem boltene
    const hus = dr([
      [DO / 2, -h], [ydreR, -h], [D3 / 2 - 5, -30], [D3 / 2, -10], [D3 / 2, 10], [D3 / 2 - 5, 30], [ydreR, h],
      [D1 / 2, h], [D1 / 2, h - LÆBE], [90, 30], [96, 20], [96, -20], [90, Z_SAEDE + 2], [KRANS_R, Z_SAEDE],
      [DO / 2, Z_SAEDE - 3],
    ], m.hus);
    // Styrebøsningen og tre ribber ud til udløbslæben (antaget antal)
    const bøsning = dr([[SPINDEL_R + 0.5, BØSNING_BUND], [BØSNING_R, BØSNING_BUND], [BØSNING_R + 4, h], [SPINDEL_R + 0.5, h]], m.hus);
    const ribber = new T.Group();
    for (const v of [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3]) {
      const ri = BØSNING_R + 2;
      const ru = D1 / 2 + 6;
      const g = new T.BoxGeometry(mm(ru - ri), mm(10), mm(LÆBE));
      g.translate(mm((ri + ru) / 2), 0, mm(h - LÆBE / 2));
      const rib = new T.Mesh(g, m.hus);
      rib.rotation.z = v;
      ribber.add(rib);
    }
    // Ventilkegle (350): kegle med krans og spindel, løftet LØFT over sædet
    const zr = Z_SAEDE + LØFT; // kransens underside
    const stangTop = zr + (h - Z_SAEDE); // spindlens top: flugter med udløbsfladen, når ventilen er lukket
    const kegle = dr([
      [0.01, zr - 15], [45, zr - 2], [50, zr], [KRANS_R, zr], [KRANS_R, zr + 9], [40, zr + 9], [12, zr + 3],
      [SPINDEL_R, zr + 5], [SPINDEL_R, stangTop], [0.01, stangTop],
    ], m.staalSnit);
    // Fjeder (950) fra keglens overside op under ribberne, uden om styrebøsningen
    const fj = fjeder(T, mm(21), mm(1.6), mm(zr + 5), mm(h - LÆBE), 6, m.fjeder, FOR);
    a.add(hus, bøsning, ribber, kegle, fj);

    // Væsken: op gennem sædet, ud om keglens krans og op forbi ribberne
    const kurver: [number, number, number][][] = [];
    for (const s of [-1, 1]) {
      for (const k of [0, 1]) {
        const x = (v: number) => s * (v + k * 8);
        kurver.push([
          [x(30), -h - 30, 0], [x(34), -h + 4, 0], [x(46), Z_SAEDE, 0], [x(72), zr + 4, 0],
          [x(80), 8, 0], [x(58), h - 6, 0], [x(36), h + 30, 0],
        ].map(([px, py, pz]) => [mm(px), mm(py), pz] as [number, number, number]));
      }
    }
    const strøm = strømbånd(T, kurver, { start: TRYKFARVER.høj, radius: mm(6), fart: 0.3, antal: 28, opacitet: 0.9 });
    gruppe.add(strøm.gruppe);

    gruppe.updateMatrixWorld(true);
    /** Punkt i snitfladen: x i mm vandret fra aksen (mod højre positiv), y i mm langs aksen fra midten. */
    const p = (x: number, y: number) => new T.Vector3(mm(x), mm(y), 0);
    return {
      gruppe,
      ankre: {
        rvk_hus: p(D3 / 2 - 2, 0),
        rvk_saede: p(-(DO / 2 + 4), Z_SAEDE - 2),
        rvk_kegle: p(KRANS_R - 8, zr + 5),
        rvk_boesning: p(-BØSNING_R, 20),
        rvk_fjeder: p(21, zr + 18),
        rvk_aabning: p(0, zr - 20),
        tryktab: p(-60, h + 20),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [0.45, 0.35, 2.3], mål: [0, 0, 0] },
      opdater(t) {
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: new T.Vector3(0, -mm(h), 0), retning: new T.Vector3(0, -1, 0), dn: DN },
        ud: { punkt: new T.Vector3(0, mm(h), 0), retning: new T.Vector3(0, 1, 0), dn: DN },
      },
    };
  },
};

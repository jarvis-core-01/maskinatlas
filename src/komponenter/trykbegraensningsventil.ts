// Trykbegrænsningsventil Bosch Rexroth DBDS 10 G1X (direkte styret sædeventil med kegle, gevindtilslutning G 1/2),
// tegnet efter Rexroth's datablad RE 25402 (udgave 2026-10): husets og patronens ydre mål fra målskitserne (s. 9–11),
// delene fra snittet af patronen (s. 4). Snittet er ikke målfast, så patronens indre er skaleret efter det; det står
// i kilde.antaget.
// Patronens akse ligger langs x: husets endeflade i x = 0, patronen skrues ind mod +x, og stilleanordningen med
// hætten stikker ud mod −x. T-porten sidder på forsiden (z > 0) og P-porten på bagsiden. Forsiden er skåret væk, så
// keglen, sædet, fjederen og boringen kan ses.
import type * as THREE from 'three';
import { drej, fjeder, materialer, oring, sekskant, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (RE 25402, NG 10). Mål i mm.
const L1 = 100; // husets længde langs patronen
const H2 = 60; // husets højde
const B2 = 80; // husets dybde
const X_T = 20 + 21; // L3 + L6: T-portens akse fra endefladen
const X_P = 20 + 48; // L3 + L5: P-portens akse fra endefladen
const D1 = 34; // plan flade om portene
const D11 = 38; // beskyttelseshættens diameter
const L17 = 68; // endefladen → hættens top
const L24 = 77; // patronens længde inde i huset
const SW1 = 36; // bøsningens sekskant
const SW2 = 19; // låsemøtrikken
const DN = 15; // portene G 1/2

// Antaget: skaleret efter snittet (s. 4), se maal.md. x i mm fra husets endeflade.
const R_PORT = 18.6 / 2; // portens boring: kernediameteren i gevind G 1/2 (ISO 228-1)
const SÆDE_X = 62; // keglens sæde
const LØFT = 1.5; // keglen er vist lidt åben: ventilen begrænser trykket

export const trykbegraensningsventil: Komponent = {
  id: 'trykbegraensningsventil',
  titel: 'Trykbegrænsningsventil',
  beskrivelse: 'Direkte styret trykbegrænsningsventil skåret op: kegle, sæde, fjeder og stilleskrue i en patron, der er skruet ind i et hus med P- og T-port – og hvordan den holder trykket i anlægget nede.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'Pressure relief valve, direct operated, Type DBD (data sheet)',
    udgiver: 'Bosch Rexroth',
    udgave: 'RE 25402, 2026-10',
    url: 'https://www.boschrexroth.com/media/01a0f08c-5de8-7bfb-89af-287fd7fdc68f',
    model: 'DBDS 10 G1X, gevindtilslutning, stilleanordning med sekskantskrue og beskyttelseshætte',
    maal: [
      'Husets længde, højde og dybde og portenes placering, størrelse og plane flader',
      'Patronens længde inde i huset og ude af huset, hættens diameter og nøglevidderne',
    ],
    antaget: [
      'Snittet i databladet er ikke målfast: boringen i huset, bøsningens indre, fjederen, keglen med dæmpestempel, sædet og stilleskruen er skaleret efter det',
      'Kanalerne fra portene ind til patronen er tegnet som lige boringer; befæstelseshullerne og typeskiltet er ikke tegnet',
      'Keglen er vist lidt åben, så man kan se, hvor olien løber, når ventilen begrænser trykket',
    ],
    stykliste: 'Snittet af patronen i databladet (bøsning, fjeder, kegle med dæmpestempel, stilleanordning og prægning) og målskitsen af huset',
  },
  dele: [
    { navn: 'Hus til gevindtilslutning', label: 'dbd_hus' },
    { navn: 'Bøsning', label: 'dbd_boesning' },
    { navn: 'Fjeder', label: 'dbd_fjeder' },
    { navn: 'Kegle med dæmpestempel', label: 'dbd_kegle' },
    { navn: 'Stilleanordning (stilleskrue, låsemøtrik og beskyttelseshætte)', label: 'dbd_stil' },
    { navn: 'Prægning (slagbegrænsning)', label: 'dbd_saede' },
  ],
  labels: [
    { id: 'dbd_hus', lag: 'dele', navn: 'Ventilhus', def: 'Huset med P-port og T-port, som rørene skrues i. Patronen med alle de bevægelige dele er skruet ind fra enden, så den kan skiftes uden at tage rørene af.' },
    { id: 'dbd_boesning', lag: 'dele', navn: 'Bøsning', def: 'Patronens hus. Den holder sædet, keglen og fjederen og tætner mod ventilhuset med O-ringe. Gennem huller i den løber olien ud til T-porten, når ventilen åbner.' },
    { id: 'dbd_saede', lag: 'dele', navn: 'Sæde', def: 'Keglen lukker mod sædet. Trykket i P virker på keglens areal i sædet og skubber den mod fjederen. En prægning begrænser, hvor langt keglen kan løfte sig.' },
    { id: 'dbd_kegle', lag: 'dele', navn: 'Kegle med dæmpestempel', def: 'Keglen åbner, når trykket i P gange arealet i sædet bliver større end fjederkraften. Dæmpestemplet glider i en snæver boring og dæmper bevægelsen, så ventilen ikke klaprer og giver trykstød.' },
    { id: 'dbd_fjeder', lag: 'dele', navn: 'Fjeder', def: 'Fjederen trykker keglen mod sædet. Hvor hårdt den er spændt, bestemmer det tryk, ventilen åbner ved. Der findes en fjeder til hvert trykområde.' },
    { id: 'dbd_stil', lag: 'dele', navn: 'Stilleskrue og hætte', def: 'Med stilleskruen spændes fjederen, og dermed stilles åbningstrykket. Låsemøtrikken holder indstillingen, og hætten beskytter mod, at nogen ændrer den ved et uheld.' },
    { id: 'trykbegr', lag: 'tryk', begreb: 'trykbegr' },
    { id: 'dbd_varme', lag: 'tryk', navn: 'Tryktab bliver til varme', def: 'Når ventilen åbner, løber olien fra det høje tryk i P til tank gennem den smalle spalte ved keglen. Hele trykfaldet bliver til varme i olien. Står ventilen og blæser af i lang tid, bliver olien varm, og det er spildt energi.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 110; // 1 enhed = 110 mm, så ventilen bliver cirka halvanden enhed lang
    const gruppe = new T.Group();
    // a: patronens akse langs lokal z (verdens x); lokal x = verdens −z, så kilen [π/2, 3π/2] fjerner forsiden
    const a = new T.Group();
    a.rotation.y = Math.PI / 2;
    gruppe.add(a);
    const FOR: Kile = [Math.PI / 2, (3 * Math.PI) / 2];
    const dr = (pkt: [number, number][], mat: THREE.Material) => drej(T, pkt.map(([r, z]) => [mm(r), mm(z)] as [number, number]), mat, { kile: FOR });

    // Hus: en blok med en trinboring langs aksen, bygget af skiver (rektangel med hul), og portboringerne
    const hus = new T.Group();
    const boring: [number, number, number][] = [
      [0, 18, 12.5], // gevind til bøsningen
      [18, 40, 11.5],
      [40, 46, 15], // ringkanal ud for bøsningens huller til T
      [46, 60, 11.5],
      [60, L24, 8.5], // sædets boring
    ];
    for (const [x0, x1, r] of boring) {
      const form = new T.Shape();
      form.moveTo(mm(-B2 / 2), mm(-H2 / 2));
      form.lineTo(mm(B2 / 2), mm(-H2 / 2));
      form.lineTo(mm(B2 / 2), mm(H2 / 2));
      form.lineTo(mm(-B2 / 2), mm(H2 / 2));
      form.holes.push(new T.Path().absarc(0, 0, mm(r), 0, 2 * Math.PI, true));
      const g = new T.ExtrudeGeometry(form, { depth: mm(x1 - x0), bevelEnabled: false, curveSegments: 40 });
      const skive = new T.Mesh(g, m.hus);
      // formens x → verdens z, y → y, ekstrudering (z) → verdens x
      skive.rotation.y = Math.PI / 2;
      skive.position.x = mm(x0);
      hus.add(skive);
    }
    const bund = new T.Mesh(new T.BoxGeometry(mm(L1 - L24), mm(H2), mm(B2)), m.hus);
    bund.position.x = mm((L24 + L1) / 2);
    hus.add(bund);
    // Portene som mørke boringer: T fra forsiden ind til ringkanalen, P fra bagsiden ind til sædet
    const mørk = new T.MeshStandardMaterial({ color: 0x1b1f26, roughness: 0.9, clippingPlanes: snit });
    const port = (x: number, z0: number, z1: number) => {
      const c = new T.Mesh(new T.CylinderGeometry(mm(R_PORT), mm(R_PORT), mm(Math.abs(z1 - z0)), 32), mørk);
      c.rotation.x = Math.PI / 2;
      c.position.set(mm(x), 0, mm((z0 + z1) / 2));
      return c;
    };
    hus.add(port(X_T, 10, B2 / 2 + 0.5), port(X_P, -B2 / 2 - 0.5, -5));
    // Plane flader om portene (ØD1)
    for (const [x, z] of [[X_T, B2 / 2], [X_P, -B2 / 2]] as const) {
      const f = new T.Mesh(new T.RingGeometry(mm(R_PORT), mm(D1 / 2), 40), new T.MeshStandardMaterial({ color: 0xb4bac3, roughness: 0.4, side: T.DoubleSide, clippingPlanes: snit }));
      f.position.set(mm(x), 0, mm(z + Math.sign(z) * 0.3));
      hus.add(f);
    }
    // Bøsning (1): gevind og krop i huset, sekskant (SW1) og hals ude af huset. Hullerne ud til ringkanalen og T er
    // vist som en åben ring mellem de to stykker.
    const bøsning = new T.Group();
    bøsning.add(dr([
      [5.5, 40], [11.5, 40], [11.5, 18], [12.5, 18], [12.5, 0], [SW1 / 2, 0], [SW1 / 2, -14], [14, -14], [14, -26],
      [3.6, -26], [3.6, 12], [5.5, 12],
    ], m.staalSnit));
    bøsning.add(dr([[5.5, 46], [11.5, 46], [11.5, 60], [5.5, 60]], m.staalSnit));
    // Sæde med prægning (6), presset ind i bøsningens ende; boringen bag sædet fører til P
    const sæde = dr([[8.5, 60], [8.5, L24], [3.5, L24], [3.5, SÆDE_X + 4], [2.5, SÆDE_X + 2], [2.5, SÆDE_X], [5.5, 60]], m.staalSnit);
    // Kegle med dæmpestempel (3): keglehoved mod sædet, dæmpestempel ind i sædets boring, fjedertallerken bagved
    const kx = SÆDE_X - LØFT;
    const kegle = dr([
      [0.01, kx - 12], [5, kx - 12], [5, kx - 9], [3, kx - 9], [3, kx - 4], [4.2, kx - 1], [2.2, kx + 1.5],
      [2.2, kx + 10], [0.01, kx + 10],
    ], m.staal);
    // Fjeder (2) mellem fjedertallerkenen og stilleskruens tallerken
    const fj = fjeder(T, mm(3.8), mm(1.1), mm(16), mm(kx - 12), 7, m.fjeder, FOR);
    // Stilleanordning (5): stilleskrue med tallerken og sekskanthul, låsemøtrik (SW2) og beskyttelseshætte (ØD11)
    const stil = new T.Group();
    stil.add(dr([[0.01, 14], [5.5, 14], [5.5, 16], [3.5, 16], [3.5, -40], [0.01, -40]], m.staalSnit));
    const møtrik = sekskant(T, mm(SW2 / 2 / Math.cos(Math.PI / 6)), mm(-34), mm(-28), m.staal, mm(3.6));
    stil.add(møtrik);
    stil.add(dr([[D11 / 2 - 1.5, -14], [D11 / 2, -14], [D11 / 2, -L17 + 12], [12, -L17 + 3], [0.01, -L17], [0.01, -L17 + 1.5], [11, -L17 + 4.5], [D11 / 2 - 1.5, -L17 + 12.5]], m.plast));
    // O-ringe og støtteringe på bøsningen
    const ringe = new T.Group();
    for (const z of [3, 52]) ringe.add(oring(T, mm(11.5), mm(1.3), mm(z), m.gummi, FOR));
    a.add(bøsning, sæde, kegle, fj, stil, ringe);
    gruppe.add(hus);

    // Olien: ind fra P på bagsiden, op i sædet, forbi keglen og ud gennem bøsningens huller til T på forsiden
    const kurver: [number, number, number][][] = [-1, 1].map((s) =>
      [
        [X_P, 0, -B2 / 2 - 40], [X_P, 0, -14], [72, s * 1.5, -2], [SÆDE_X + 2, s * 1.5, 0], [SÆDE_X - 4, s * 6, 0],
        [50, s * 8, 0], [X_T + 2, s * 12, 0], [X_T, s * 4, 14], [X_T, 0, B2 / 2 + 40],
      ].map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]),
    );
    const strøm = strømbånd(T, kurver, { start: TRYKFARVER.høj, slut: TRYKFARVER.lav, midtVed: 0.45, radius: mm(3), fart: 0.35, antal: 24, opacitet: 0.9 });
    gruppe.add(strøm.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        dbd_hus: p(85, H2 / 2),
        dbd_boesning: p(-8, SW1 / 2),
        dbd_saede: p(SÆDE_X + 4, -9),
        dbd_kegle: p(kx - 6, 4),
        dbd_fjeder: p(30, -4.5),
        dbd_stil: p(-L17 + 8, 10),
        trykbegr: p(SÆDE_X, 0),
        dbd_varme: p(X_T, -14),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [0.3, 0.3, 1.75], mål: [0.2, 0, 0] },
      opdater(t) {
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        P: { punkt: p(X_P, 0, -B2 / 2), retning: new T.Vector3(0, 0, -1), dn: DN },
        T: { punkt: p(X_T, 0, B2 / 2), retning: new T.Vector3(0, 0, 1), dn: DN },
      },
    };
  },
};

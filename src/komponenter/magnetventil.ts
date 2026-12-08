// Magnetventil (5/2-vejs, enkeltspole, forstyret glider) Festo VUVG-L14-M52-…-G18, tegnet efter Festo's katalog
// "Solenoid valves VUVG" (2010/02): målene for in-line-ventilen med G1/8-porte (s. 23) og de tekniske data (s. 22).
// Glideren, boringen, pilotventilen og returfjederen er ikke vist med mål og er antaget; det står i kilde.antaget.
// Ventilens længdeakse ligger langs x, bunden er y = 0, og forsiden (z > 0) er skåret væk. Porte 2 og 4 sidder i
// toppen, porte 1, 3 og 5 i bunden. Spolen er vist strømført: glideren er skubbet, så 1 er forbundet med 4 og 2 med 3.
import type * as THREE from 'three';
import { drej, fjeder, materialer, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra kataloget (VUVG-L14-…-G18). Mål i mm.
const B1 = 14.4; // bredde
const H1 = 34.8; // højde
const L1 = 107; // samlet længde
const L15 = 86.95; // husets længde
const L9 = 14.9; // afstand mellem portene i bunden
const L10 = 18; // afstand mellem portene i toppen
const D1 = 9.73; // portenes gevind G1/8
const D2 = 3.2; // gennemgående huller til montering
const L4 = 37; // afstand mellem monteringshullerne
const H2 = 5.8; // monteringshullerne under toppen

// Antaget
const Y_A = H1 / 2; // glidernes akse
const R_BOR = 4;
const SKUB = 3.5; // glideren er skubbet mod venstre af pilottrykket

export const magnetventil: Komponent = {
  id: 'magnetventil',
  titel: 'Magnetventil',
  beskrivelse: 'Forstyret magnetventil med fem porte og to stillinger skåret op: en glider i en boring forbinder portene, en lille magnetventil styrer luften, der skubber glideren, og en fjeder fører den tilbage – vist strømført, så cylinderen kører ud.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'Solenoid valves VUVG (catalogue)',
    udgiver: 'Festo',
    udgave: '2010/02',
    url: 'https://ftp.festo.com/Public/PNEUMATIC/SOFTWARE_SERVICE/Documentation/2020/EN/VUVG_EN.PDF',
    model: 'VUVG-L14-M52-…-G18, in-line-ventil med G1/8-porte, intern pilotluft',
    maal: [
      'Ventilens bredde, højde og længde og husets længde',
      'Portenes gevind og indbyrdes afstande i top og bund',
      'Monteringshullernes diameter, afstand og placering',
    ],
    antaget: [
      'Glideren, boringen, rillerne, pilotventilen, spolen, returfjederen og nødbetjeningen er tegnet uden mål',
      'Glideren er vist i den skubbede stilling; kanalerne fra portene til boringen er tegnet lige',
    ],
    stykliste: 'De tekniske data i kataloget (forstyret glider, blød tætning, elektrisk betjening, nødbetjening, intern pilotluft)',
  },
  dele: [
    { navn: 'Hus', label: 'mv_hus' },
    { navn: 'Glider', label: 'mv_glider' },
    { navn: 'Pilotventil med spole', label: 'mv_pilot' },
    { navn: 'Returfjeder', label: 'mv_fjeder' },
    { navn: 'Nødbetjening', label: 'mv_noed' },
    { navn: 'Porte', label: 'mv_porte' },
  ],
  labels: [
    { id: 'mv_hus', lag: 'dele', gruppe: 'Magnetventil', navn: 'Hus', def: 'Huset af aluminium har en boring til glideren og fem porte: forsyning, to arbejdsporte og to udblæsninger. Ventilerne kan sidde enkeltvis eller mange ved siden af hinanden på en skinne.' },
    { id: 'mv_glider', lag: 'dele', gruppe: 'Magnetventil', navn: 'Glider', def: 'Glideren har tætninger, der lukker mellem rillerne i boringen. Skubbes den, skifter den, hvilken arbejdsport der får tryk, og hvilken der blæser ud, så cylinderen skifter retning.' },
    { id: 'mv_pilot', lag: 'dele', gruppe: 'Magnetventil', navn: 'Pilotventil med spole', def: 'Spolen er for lille til at flytte glideren selv. Den åbner en lille pilotventil, så trykluften fra forsyningen skubber glideren. Derfor skal der være et vist mindste tryk, før ventilen skifter.' },
    { id: 'mv_fjeder', lag: 'dele', gruppe: 'Magnetventil', navn: 'Returfjeder', def: 'Når spolen slipper, skubber fjederen glideren tilbage. Ventilen har derfor en hvilestilling, som den går til, hvis strømmen forsvinder.' },
    { id: 'mv_noed', lag: 'dele', gruppe: 'Magnetventil', navn: 'Nødbetjening', def: 'En knap på pilotventilen, så ventilen kan skiftes med hånden ved indkøring og fejlfinding, uden at styringen giver signal.' },
    { id: 'mv_porte', lag: 'dele', gruppe: 'Magnetventil', navn: 'Porte', def: 'Forsyningen sidder i port et, arbejdsportene to og fire går til cylinderen, og tre og fem er udblæsninger, ofte med lyddæmpere eller drøvler, der styrer cylinderens fart.' },
    { id: 'mv_funktion', lag: 'tryk', navn: 'Fem porte og to stillinger', def: 'Ventilen har fem porte og to stillinger. I den ene får arbejdsport to tryk, og fire blæser ud; i den anden er det omvendt. Det er den almindelige ventil til en dobbeltvirkende cylinder.' },
    { id: 'mv_udbl', lag: 'tryk', navn: 'Udblæsning og fart', def: 'Luften fra cylinderen blæser ud gennem port tre eller fem. En drøvle i udblæsningen bremser cylinderen jævnt, fordi luften på den side holdes under tryk.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 75; // 1 enhed = 75 mm
    const FOR: Kile = [Math.PI / 2, (3 * Math.PI) / 2]; // med akse langs x: fjerner z > 0
    const gruppe = new T.Group();
    const a = new T.Group();
    a.rotation.y = Math.PI / 2;
    a.position.y = mm(Y_A);
    gruppe.add(a);
    const mørk = new T.MeshStandardMaterial({ color: 0x1b1f26, roughness: 0.9, clippingPlanes: snit, side: T.DoubleSide });
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material) => {
      const g = new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0));
      g.translate(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      return new T.Mesh(g, mat);
    };
    const z = B1 / 2;
    const xH = L15 / 2;

    // Huset med boringen som et rigtigt hul (formens x er verdens −z); rillerne og kanalerne er mørke hulrum
    const husForm = new T.Shape();
    husForm.moveTo(mm(-z), 0);
    husForm.lineTo(mm(z), 0);
    husForm.lineTo(mm(z), mm(H1));
    husForm.lineTo(mm(-z), mm(H1));
    husForm.closePath();
    husForm.holes.push(new T.Path().absarc(0, mm(Y_A), mm(R_BOR), 0, 2 * Math.PI, true));
    const husMesh = new T.Mesh(new T.ExtrudeGeometry(husForm, { depth: mm(2 * xH), bevelEnabled: false, curveSegments: 32 }), m.hus);
    husMesh.rotation.y = Math.PI / 2;
    husMesh.position.x = mm(-xH);
    gruppe.add(husMesh);
    const hul = new T.Group();
    const cylY = (r: number, x: number, y0: number, y1: number) => {
      const c = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), mm(y1 - y0), 24), mørk);
      c.position.set(mm(x), mm((y0 + y1) / 2), 0);
      return c;
    };
    const rille = (x: number) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.position.y = mm(Y_A);
      g.add(drej(T, ([[R_BOR, x - 1.5], [R_BOR + 1.6, x - 1.5], [R_BOR + 1.6, x + 1.5], [R_BOR, x + 1.5]] as [number, number][]).map(([r, xx]) => [mm(r), mm(xx)] as [number, number]), mørk));
      return g;
    };
    const porte: [string, number, boolean][] = [['3', -L9, false], ['2', -L10 / 2, true], ['1', 0, false], ['4', L10 / 2, true], ['5', L9, false]];
    for (const [, x, top] of porte) {
      hul.add(rille(x));
      hul.add(top ? cylY(D1 / 2, x, Y_A + R_BOR + 1, H1 + 0.2) : cylY(D1 / 2, x, -0.2, Y_A - R_BOR - 1));
    }
    // Monteringshuller på tværs
    for (const x of [-L4 / 2, L4 / 2]) {
      const c = new T.Mesh(new T.CylinderGeometry(mm(D2 / 2), mm(D2 / 2), mm(B1 + 0.4), 16), mørk);
      c.rotation.x = Math.PI / 2;
      c.position.set(mm(x), mm(H1 - H2), 0);
      hul.add(c);
    }
    gruppe.add(hul);

    // Glideren: en stang med tætte lande (skubbet mod venstre); land ved hver ende og mellem portene
    const indre = new T.Group();
    indre.rotation.y = Math.PI / 2;
    indre.position.y = mm(Y_A);
    gruppe.add(indre);
    const drI = (pkt: [number, number][], mat: THREE.Material) => indre.add(drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, { kile: FOR }));
    const stål = m.staalSnit.clone();
    const xG0 = -xH + 10 - SKUB;
    const xG1 = xH - 6 - SKUB;
    drI([[0.01, xG0], [2.2, xG0], [2.2, xG1], [0.01, xG1]], stål);
    // Landene sidder mellem rillerne: yderst ved 3 og 5, mellem 2 og 1 og mellem 4 og 5 (1 til 4 og 2 til 3 er åbne)
    for (const x of [-L9 - 4.5, -L10 / 4, (L10 / 2 + L9) / 2, L9 + 4.5]) {
      drI([[2.2, x - 1.3], [R_BOR - 0.15, x - 1.3], [R_BOR - 0.15, x + 1.3], [2.2, x + 1.3]], stål);
      drI([[R_BOR - 1.2, x - 0.6], [R_BOR, x - 0.6], [R_BOR, x + 0.6], [R_BOR - 1.2, x + 0.6]], m.gummi);
    }
    // Pilotstemplet i højre ende og returfjederen i venstre ende
    drI([[0.01, xG1], [R_BOR - 0.2, xG1], [R_BOR - 0.2, xG1 + 3], [0.01, xG1 + 3]], m.alu);
    indre.add(fjeder(T, mm(2.6), mm(0.5), mm(-xH + 1), mm(xG0), 6, m.fjeder, FOR));

    // Pilotventilen med spole og stik i højre ende, endedækslet med nødbetjening i venstre ende
    const pilot = new T.Group();
    pilot.add(kasse(xH, L1 / 2 - 4, 2, H1 - 2, -z + 0.5, z - 0.5, m.plast));
    pilot.add(kasse(xH + 3, L1 / 2 - 6, 8, H1 - 6, -z + 2, z - 2, m.kul));
    pilot.add(kasse(L1 / 2 - 10, L1 / 2, H1 - 8, H1 + 4, -z + 1, z - 1, m.plast));
    const knap = new T.Mesh(new T.CylinderGeometry(mm(2.5), mm(2.5), mm(3), 16), m.viser);
    knap.position.set(mm(xH + 5), mm(H1 + 1.2), 0);
    pilot.add(knap);
    gruppe.add(pilot, kasse(-L1 / 2 + 6, -xH, 3, H1 - 3, -z + 0.5, z - 0.5, m.plast));

    // Luften: fra 1 op i boringen og ud til 4 (højt tryk); fra 2 ned gennem boringen til udblæsningen 3 (lavt tryk)
    const P = (pkt: number[][]) => pkt.map(([x, y]) => [mm(x), mm(y), 0] as [number, number, number]);
    const ind = strømbånd(T, [P([[0, -25], [0, Y_A - 2], [3, Y_A], [L10 / 2 - 2, Y_A], [L10 / 2, Y_A + 2], [L10 / 2, H1 + 25]])], { start: TRYKFARVER.høj, radius: mm(1.6), fart: 0.4, antal: 14, opacitet: 0.9 });
    const ud = strømbånd(T, [P([[-L10 / 2, H1 + 25], [-L10 / 2, Y_A + 2], [-L10 / 2 - 2, Y_A], [-L9 + 2, Y_A], [-L9, Y_A - 2], [-L9, -25]])], { start: TRYKFARVER.lav, radius: mm(1.6), fart: 0.4, antal: 14, opacitet: 0.9 });
    gruppe.add(ind.gruppe, ud.gruppe);

    const p = (x: number, y: number, zz = 0) => new T.Vector3(mm(x), mm(y), mm(zz));
    return {
      gruppe,
      ankre: {
        mv_hus: p(-28, H1 - 4),
        mv_glider: p(-L9 - 4.5, Y_A + R_BOR - 0.2),
        mv_pilot: p(L1 / 2 - 8, H1 - 12),
        mv_fjeder: p(-xH + 3, Y_A + 2.6),
        mv_noed: p(xH + 5, H1 + 2.7),
        mv_porte: p(0, 0),
        mv_funktion: p(L10 / 2, H1 + 12),
        mv_udbl: p(-L9, -12),
      },
      lagObjekter: { tryk: [ind.gruppe, ud.gruppe] },
      kamera: { position: [0.35, 0.55, 1.8], mål: [0, 0.2, 0] },
      opdater(t) {
        ind.opdater(t);
        ud.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        '1': { punkt: p(0, 0), retning: new T.Vector3(0, -1, 0), dn: 6 },
        '2': { punkt: p(-L10 / 2, H1), retning: new T.Vector3(0, 1, 0), dn: 6 },
        '4': { punkt: p(L10 / 2, H1), retning: new T.Vector3(0, 1, 0), dn: 6 },
      },
    };
  },
};

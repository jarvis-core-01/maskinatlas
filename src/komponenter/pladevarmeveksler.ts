// Pladevarmeveksler (pakningsforsynet plade- og rammeveksler) Alfa Laval T6, tegnet efter Alfa Laval's produktblad
// "Alfa Laval T6" (2026): måltegningen (rammepladens bredde, højden, portafstandene, fodhøjden og længden) og
// materialelisten. Pladernes antal, tykkelse og prægning, pakningerne og boltenes placering er antaget; det står i
// kilde.antaget.
// Pladerne står lodret med normalen langs x; rammepladen med portene er ved x = 0 og trykpladen mod +x. Gulvet er
// y = 0. Forsiden (z > 0) er skåret væk, så kanalerne mellem pladerne kan ses.
import type * as THREE from 'three';
import { materialer, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra produktbladet (T6). Mål i mm.
const BREDDE = 325; // rammepladens bredde (320–330)
const HØJDE = 890; // samlet højde
const PORT_Y = 640; // afstand mellem portene lodret
const PORT_Z = 140; // afstand mellem portene vandret
const FOD = 135; // gulvet → rammepladen (130–140)
const LÆNGDE = 640; // samlet længde (476–1376, afhænger af pladepakken)
const DN = 50;

// Antaget
const N_PLADER = 46;
const DELING = 4; // afstand mellem pladerne
const RAMME_T = 40;
const Y_MIDT = FOD + (HØJDE - FOD - 40) / 2;
const PLADE_B = 290;
const PLADE_H = HØJDE - FOD - 100;

export const pladevarmeveksler: Komponent = {
  id: 'pladevarmeveksler',
  titel: 'Pladevarmeveksler',
  beskrivelse: 'Pladevarmeveksler skåret op: en pakke tynde plader spændt sammen mellem en rammeplade og en trykplade, hvor det varme og det kolde medie løber i hver anden kanal, hver sin vej.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'Alfa Laval T6, gasketed plate heat exchanger (product leaflet)',
    udgiver: 'Alfa Laval',
    udgave: '2026',
    url: 'https://assets.alfalaval.com/documents/pa5036ad0/alfa-laval-t6-product-leaflet-en.pdf',
    model: 'T6 med pladepakke, studsede porte DN50 PN16',
    maal: [
      'Rammepladens bredde, den samlede højde og fodhøjden',
      'Afstanden mellem portene og portenes størrelse',
      'Længden, der afhænger af pladepakken',
    ],
    antaget: [
      'Pladernes antal, afstand og tykkelse er antaget, og pladerne er tegnet glatte uden prægning',
      'Pakningerne, boltenes antal og placering, bærestangen, styrestangen og endestolpen er tegnet efter måltegningen uden mål',
    ],
    stykliste: 'Måltegningen og materialelisten i produktbladet (plader, pakninger, rammeplade og trykplade)',
  },
  dele: [
    { navn: 'Rammeplade', label: 'pv_ramme' },
    { navn: 'Trykplade', label: 'pv_tryk' },
    { navn: 'Varmeoverførende plader', label: 'pv_plader' },
    { navn: 'Pakninger', label: 'pv_pakning' },
    { navn: 'Spændebolte', label: 'pv_bolte' },
    { navn: 'Bærestang og styrestang', label: 'pv_staenger' },
  ],
  labels: [
    { id: 'pv_ramme', lag: 'dele', gruppe: 'Pladevarmeveksler', navn: 'Rammeplade', def: 'Den faste plade med de fire porte. Rørene sidder kun på den, så veksleren kan åbnes uden at røre rørene.' },
    { id: 'pv_tryk', lag: 'dele', gruppe: 'Pladevarmeveksler', navn: 'Trykplade', def: 'Den løse plade i den anden ende. Den kan skubbes tilbage langs bærestangen, når pladerne skal ud og renses.' },
    { id: 'pv_plader', lag: 'dele', gruppe: 'Pladevarmeveksler', navn: 'Plader', def: 'Tynde plader af rustfrit stål eller titan med et præget mønster. Mønstret giver hvirvler og et stort areal, så varmen går godt igennem, og holder pladerne fra hinanden.' },
    { id: 'pv_pakning', lag: 'dele', gruppe: 'Pladevarmeveksler', navn: 'Pakninger', def: 'Pakningerne af gummi sidder rundt om hver plade og om to af hullerne. Derfor forbindes hver kanal kun med to af portene, og de to medier løber i hver anden kanal. En utæt pakning ses som dryp ved pladekanterne.' },
    { id: 'pv_bolte', lag: 'dele', gruppe: 'Pladevarmeveksler', navn: 'Spændebolte', def: 'Boltene trykker pladepakken sammen, så pakningerne tætner. Pakken spændes til et bestemt mål; spændes den for hårdt, bliver pladerne ødelagt.' },
    { id: 'pv_staenger', lag: 'dele', gruppe: 'Pladevarmeveksler', navn: 'Bærestang og styrestang', def: 'Pladerne hænger i bærestangen foroven og styres af stangen forneden. Endestolpen bærer stængerne i den anden ende.' },
    { id: 'pv_porte', lag: 'dele', gruppe: 'Pladevarmeveksler', navn: 'Porte', def: 'Det ene medie kommer ind i den ene øverste port og ud i den nederste på samme side; det andet medie går den anden vej på den anden side.' },
    { id: 'pv_modstroem', lag: 'tryk', navn: 'Modstrøm', def: 'De to medier løber hver sin vej. Så kan det kolde medie blive varmet op til næsten det varme medies indløbstemperatur, og veksleren kan være mindre end med medstrøm.' },
    { id: 'pv_areal', lag: 'tryk', navn: 'Flere plader giver mere areal', def: 'Varmeoverførslen afhænger af arealet. Er veksleren for lille, kan der sættes flere plader i, så længe stængerne er lange nok.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 600; // 1 enhed = 600 mm
    const gruppe = new T.Group();
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material) => {
      const g = new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0));
      g.translate(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      return new T.Mesh(g, mat);
    };
    // Plader og rammeplade som flader i (z, y) med portehuller; formens x er verdens −z
    const pz = PORT_Z / 2;
    const py = PORT_Y / 2;
    const porte: [number, number][] = [[-pz, Y_MIDT + py], [pz, Y_MIDT + py], [-pz, Y_MIDT - py], [pz, Y_MIDT - py]];
    const plade = (b: number, h: number, yMidt: number, huller: boolean, x0: number, tyk: number, mat: THREE.Material) => {
      const f = new T.Shape();
      const r = 30;
      const z0 = -b / 2;
      const z1 = b / 2;
      const y0 = yMidt - h / 2;
      const y1 = yMidt + h / 2;
      f.moveTo(mm(z0 + r), mm(y0));
      f.lineTo(mm(z1 - r), mm(y0));
      f.quadraticCurveTo(mm(z1), mm(y0), mm(z1), mm(y0 + r));
      f.lineTo(mm(z1), mm(y1 - r));
      f.quadraticCurveTo(mm(z1), mm(y1), mm(z1 - r), mm(y1));
      f.lineTo(mm(z0 + r), mm(y1));
      f.quadraticCurveTo(mm(z0), mm(y1), mm(z0), mm(y1 - r));
      f.lineTo(mm(z0), mm(y0 + r));
      f.quadraticCurveTo(mm(z0), mm(y0), mm(z0 + r), mm(y0));
      if (huller) for (const [z, y] of porte) f.holes.push(new T.Path().absarc(mm(-z), mm(y), mm(DN / 2 + 3), 0, 2 * Math.PI, true));
      const s = new T.Mesh(new T.ExtrudeGeometry(f, { depth: mm(tyk), bevelEnabled: false, curveSegments: 24 }), mat);
      s.rotation.y = Math.PI / 2;
      s.position.x = mm(x0);
      return s;
    };
    // Rammeplade med fødder, pladepakken, trykpladen
    gruppe.add(plade(BREDDE, HØJDE - FOD - 40, Y_MIDT, true, 0, RAMME_T, m.hus));
    gruppe.add(kasse(0, RAMME_T, 0, FOD, -BREDDE / 2, -BREDDE / 2 + 50, m.hus), kasse(0, RAMME_T, 0, FOD, BREDDE / 2 - 50, BREDDE / 2, m.hus));
    const pakke = new T.Group();
    const pladeStål = m.staalSnit;
    const x0P = RAMME_T + 2;
    for (let i = 0; i < N_PLADER; i++) pakke.add(plade(PLADE_B, PLADE_H, Y_MIDT, i > 0 && i < N_PLADER - 1, x0P + i * DELING, 0.8, pladeStål));
    // Pakningerne: tynde mørke rammer mellem pladerne (kanten rundt om pladen)
    for (let i = 0; i < N_PLADER - 1; i++) {
      const x = x0P + i * DELING + 0.8;
      pakke.add(kasse(x, x + DELING - 0.8, Y_MIDT - PLADE_H / 2 + 4, Y_MIDT - PLADE_H / 2 + 10, -PLADE_B / 2 + 4, PLADE_B / 2 - 4, m.gummi));
      pakke.add(kasse(x, x + DELING - 0.8, Y_MIDT + PLADE_H / 2 - 10, Y_MIDT + PLADE_H / 2 - 4, -PLADE_B / 2 + 4, PLADE_B / 2 - 4, m.gummi));
    }
    gruppe.add(pakke);
    const xTryk = x0P + N_PLADER * DELING + 2;
    gruppe.add(plade(BREDDE - 10, HØJDE - FOD - 60, Y_MIDT, false, xTryk, RAMME_T, m.hus));
    // Bærestang foroven, styrestang forneden og endestolpen
    gruppe.add(kasse(0, LÆNGDE, HØJDE - 40, HØJDE, -25, 25, m.staalSnit));
    gruppe.add(kasse(0, LÆNGDE, FOD + 10, FOD + 40, -18, 18, m.staalSnit));
    gruppe.add(kasse(LÆNGDE - 40, LÆNGDE, 0, HØJDE, -40, 40, m.hus));
    // Spændebolte (de forreste er skåret væk) med møtrikker
    const bolte = new T.Group();
    for (const y of [Y_MIDT - 250, Y_MIDT, Y_MIDT + 250]) {
      for (const z of [-BREDDE / 2 - 18, BREDDE / 2 + 18]) {
        const b = new T.Mesh(new T.CylinderGeometry(mm(12), mm(12), mm(xTryk + RAMME_T + 80), 16), m.staalSnit);
        b.rotation.z = Math.PI / 2;
        b.position.set(mm((xTryk + RAMME_T + 80) / 2 - 40), mm(y), mm(z));
        bolte.add(b);
        for (const x of [-12, xTryk + RAMME_T]) bolte.add(kasse(x, x + 12, y - 20, y + 20, z - 20, z + 20, m.staalSnit));
      }
    }
    gruppe.add(bolte);
    // Studse på rammepladen (DN50)
    const studse = new T.Group();
    for (const [z, y] of porte) {
      const r = new T.Mesh(new T.CylinderGeometry(mm(DN / 2 + 6), mm(DN / 2 + 6), mm(60), 24, 1, true), m.staalSnit);
      r.userData.åben = true;
      r.rotation.z = Math.PI / 2;
      r.position.set(mm(-30), mm(y), mm(z));
      const fl = new T.Mesh(new T.CylinderGeometry(mm(82), mm(82), mm(16), 32), m.staalSnit);
      fl.rotation.z = Math.PI / 2;
      fl.position.set(mm(-60), mm(y), mm(z));
      studse.add(r, fl);
    }
    gruppe.add(studse);

    // Medierne: det varme ind foroven og ned gennem hver anden kanal i den ene side; det kolde op i den anden side
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const xs = (k: number) => x0P + (k + 0.5) * DELING;
    const varm = [3, 13, 23, 33].map((k) => P([[-120, Y_MIDT + py, -pz], [xs(k), Y_MIDT + py, -pz], [xs(k), Y_MIDT + py - 70, 10], [xs(k), Y_MIDT, 50], [xs(k), Y_MIDT - py + 70, 10], [xs(k), Y_MIDT - py, -pz], [-120, Y_MIDT - py, -pz]]));
    const kold = [8, 18, 28, 38].map((k) => P([[-120, Y_MIDT - py, pz], [xs(k), Y_MIDT - py, pz], [xs(k), Y_MIDT - py + 60, pz - 20], [xs(k), Y_MIDT, pz + 30], [xs(k), Y_MIDT + py - 60, pz - 20], [xs(k), Y_MIDT + py, pz], [-120, Y_MIDT + py, pz]]));
    const sV = strømbånd(T, varm, { start: TRYKFARVER.høj, slut: 0xd2453b, radius: mm(6), fart: 0.3, antal: 12, opacitet: 0.85 });
    const sK = strømbånd(T, kold, { start: TRYKFARVER.lav, slut: TRYKFARVER.midt, radius: mm(6), fart: 0.3, antal: 12, opacitet: 0.85 });
    gruppe.add(sV.gruppe, sK.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        pv_ramme: p(RAMME_T / 2, Y_MIDT + 200),
        pv_tryk: p(xTryk + RAMME_T / 2, Y_MIDT + 200),
        pv_plader: p(x0P + 60, Y_MIDT + 100),
        pv_pakning: p(x0P + 100, Y_MIDT + PLADE_H / 2 - 7),
        pv_bolte: p(xTryk / 2, Y_MIDT + 250 + 12, -BREDDE / 2 - 18),
        pv_staenger: p(LÆNGDE - 120, HØJDE),
        pv_porte: p(-60, Y_MIDT + py + 82, -pz),
        pv_modstroem: p(xs(23), Y_MIDT, 50),
        pv_areal: p(xTryk - 40, Y_MIDT - 150),
      },
      lagObjekter: { tryk: [sV.gruppe, sK.gruppe] },
      kamera: { position: [1.7, 1.45, 2.8], mål: [0.45, 0.72, 0] },
      opdater(t) {
        sV.opdater(t);
        sK.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        S1: { punkt: p(-68, Y_MIDT + py, -pz), retning: new T.Vector3(-1, 0, 0), dn: DN },
        S2: { punkt: p(-68, Y_MIDT - py, -pz), retning: new T.Vector3(-1, 0, 0), dn: DN },
        S3: { punkt: p(-68, Y_MIDT - py, pz), retning: new T.Vector3(-1, 0, 0), dn: DN },
        S4: { punkt: p(-68, Y_MIDT + py, pz), retning: new T.Vector3(-1, 0, 0), dn: DN },
      },
    };
  },
};

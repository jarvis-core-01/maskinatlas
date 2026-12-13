// Kontraventil (løftekontraventil til montage mellem flanger) KSB BOA-RVK, DN 125, PN 16, EN-GJL-250, tegnet efter
// KSB's type series booklet 7119.1/17-EN: de ydre mål fra tabel 9 (s. 8), delene og deres form fra snittegningen og
// styklisten (fig. 1 og tabel 8, s. 6). Husets profil, sædet, keglen, styrebøsningen og fjederen er målt op på
// snittegningen for DN 125–200, PN 6/10/16 og skaleret med indbygningslængden (se kilde.antaget).
// Ventilens akse er lodret (y): indløbet nedad, udløbet opad, som når den sidder i en lodret trykledning med strømning
// opad. Den sidder mellem to rørflanger med tapbolte, som den gør i et anlæg.
// Snittet er som på KSB's tegning: venstre side er skåret gennem en af husets knaster, højre side gennem en af rillerne,
// som boltene ligger i. Derfor er den bortskårne kile 157,5° og ikke 180°.
import type * as THREE from 'three';
import { cylZ, drej, fjeder, materialer, sekskant, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra bookletten (tabel 9, s. 8, PN 6/10/16, DN 125). Mål i mm.
const L = 90; // indbygningslængde mellem flangerne
const D3 = 210; // husets største diameter (over knasterne)
const D2 = 192; // centreringsdiameteren for PN 16: her ligger pakningerne og knasternes flanker an mod boltene
const DO = 118; // d_o: indløbets diameter (sædet)
const D1 = 148; // d_1: udløbets diameter
const DN = 125;

// Rørflangerne: EN 1092-1, PN 16, DN 125 (yderdiameter, boltcirkel, 8 huller til M16). Tykkelse, rør og pakninger antaget.
const FL_D = 250;
const FL_K = 210;
const FL_HUL = 18;
const FL_T = 22;
const RØR_D = 139.7;
const RØR_T = 4;
const RØR_L = 18; // rørstumpen ud over flangen
const PAK_T = 2;
const BOLT_R = 8; // M16
const MØTRIK_S = 24; // nøglevidde M16
const MØTRIK_H = 14.8;

// Antaget: målt op på snittegningen (fig. 1) og skaleret med indbygningslængden. z er langs aksen fra husets midte.
const Z_SAEDE = -27.6; // sædets flade
const LØFT = 18; // keglens løft: ventilen er vist åben, mens der løber væske
const KRANS_R = 66; // keglens krans
const SPINDEL_R = 8.8;
const BØSNING_R = 15.4; // styrebøsningen (støbt i huset), holdt af tre ribber
const BØSNING_TOP_R = 20.8; // den brede top, som ribberne sidder på, og som fjederen trykker imod
const BØSNING_BUND = -2.3;
const LÆBE_BUND = 32.7; // undersiden af udløbslæben og ribberne
const RILLE_R = 88; // husets yderside i bunden af en rille
const RILLE_INDE = 79.5; // kammerets væg ud for en rille
const FJ_R = 18.8; // fjederens middelradius
const FJ_TRÅD = 1.1;

// Husets profil [r, z, slags] gennem en knast, rundt fra indløbets kant. slags 'y' er ydersiden og 'i' kammeret: ud for
// en rille trækkes de ind til RILLE_R og RILLE_INDE. Det øvrige (flangefladerne, læben og sædet) er ens hele vejen rundt.
const HUS: [number, number, '' | 'y' | 'i'][] = [
  [DO / 2, -L / 2, ''], [RILLE_R, -L / 2, ''], [RILLE_R, -38.8, 'y'], [91, -38.4, 'y'], [96, -35.6, 'y'], [100.5, -30, 'y'],
  [103.5, -22.5, 'y'], [D3 / 2, -12, 'y'], [D3 / 2, 10, 'y'], [103.8, 17.8, 'y'], [100, 27, 'y'], [93, 34.2, 'y'],
  [RILLE_R, 34.2, ''], [RILLE_R, L / 2, ''], [D1 / 2, L / 2, ''], [D1 / 2, 33, ''], [73, 30.5, ''], [73, 26.8, ''],
  [85, 25.6, 'i'], [92.5, 21.5, 'i'], [96.5, 15.5, 'i'], [98, 10, 'i'], [98, -6, 'i'], [96.5, -13.5, 'i'], [94, -18.7, 'i'],
  [90, -22.4, 'i'], [82.5, -25.4, 'i'], [77, -26.1, ''], [74.3, -28.6, ''], [67.5, -28.6, ''], [65.3, Z_SAEDE, ''],
  [DO / 2, Z_SAEDE, ''],
];

/** Vinkler (i ventilens eget plan) for de otte bolte og rillerne til dem. Knasterne sidder midt imellem. */
const BOLTVINKLER = Array.from({ length: 8 }, (_, k) => Math.PI / 8 + (k * Math.PI) / 4);

/** 1 midt på en knast, 0 i bunden af en rille. Rillen er lige bred nok til bolten og går jævnt over i knasten. */
function knast(v: number) {
  const deling = Math.PI / 4;
  const u = ((((v - Math.PI / 8) % deling) + deling) % deling);
  const δ = Math.min(u, deling - u);
  const t = Math.min(1, Math.max(0, (δ - 0.085) / (0.2 - 0.085)));
  return t * t * (3 - 2 * t);
}

/**
 * Huset som én lukket flade: profilet drejes rundt om aksen, men radius skifter mellem knast-profilet og rille-profilet
 * efter knast(v). Skarpe hjørner i profilet får dobbelte punkter, så kanterne ikke bliver bløde.
 */
function husGeometri(T: typeof THREE, mm: (x: number) => number, segmenter = 256) {
  const n0 = HUS.length;
  const ix: number[] = [];
  for (let j = 0; j < n0; j++) {
    const [a, b, c] = [HUS[(j - 1 + n0) % n0], HUS[j], HUS[(j + 1) % n0]];
    const u = [b[0] - a[0], b[1] - a[1]];
    const w = [c[0] - b[0], c[1] - b[1]];
    const cos = (u[0] * w[0] + u[1] * w[1]) / (Math.hypot(u[0], u[1]) * Math.hypot(w[0], w[1]));
    ix.push(j);
    if (cos < 0.82) ix.push(j);
  }
  const rille = (j: number) => {
    const [r, , slags] = HUS[j];
    if (slags === 'y') return RILLE_R + 0.05 * (r - RILLE_R);
    if (slags === 'i') return RILLE_INDE + 0.05 * (r - RILLE_INDE);
    return r;
  };
  const n = ix.length;
  const pos: number[] = [];
  for (let i = 0; i <= segmenter; i++) {
    const v = (i / segmenter) * 2 * Math.PI;
    const k = knast(v);
    for (const j of ix) {
      const r = rille(j) + k * (HUS[j][0] - rille(j));
      pos.push(mm(r * Math.cos(v)), mm(r * Math.sin(v)), mm(HUS[j][1]));
    }
  }
  const idx: number[] = [];
  for (let i = 0; i < segmenter; i++) {
    for (let j = 0; j < n; j++) {
      const j2 = (j + 1) % n;
      const a = i * n + j;
      const b = (i + 1) * n + j;
      const c = (i + 1) * n + j2;
      const d = i * n + j2;
      idx.push(a, b, d, b, c, d);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

export const kontraventil: Komponent = {
  id: 'kontraventil',
  titel: 'Kontraventil',
  beskrivelse: 'Fjederbelastet løftekontraventil spændt ind mellem to rørflanger, skåret op: hus med styrebøsning, kegle og fjeder – og hvordan den lukker, når strømmen vender.',
  fag: 'Centrifugalpumper',
  kilde: {
    titel: 'BOA-RVK – Type Series Booklet (lift check valves to DIN/EN)',
    udgiver: 'KSB',
    udgave: '7119.1/17-EN',
    url: 'https://live-commerce-proxy-e2e-sales.ksb.com/rest/v2/ksb/users/anonymous/odata/disfile?application=PDF&checksum=808a1057f767a24d7bfbd5f0f0af86dbad6609e390211e7d71569e43263e18b1&documentNumber=7119.1&documentPart=EN&documentType=YTO&documentVersion=17&extension=PDF&mimetype=application%2Fpdf&salesOrg=5088',
    model: 'BOA-RVK DN 125 PN 16 i EN-GJL-250 (mellem flanger)',
    maal: [
      'Indbygningslængden mellem flangerne',
      'Husets største diameter over knasterne og centreringsdiameteren for PN 16',
      'Indløbets og udløbets diameter',
      'Rørflangernes yderdiameter, boltcirkel og boltehuller efter EN 1092-1 for PN 16',
    ],
    antaget: [
      'Husets profil, kammeret, sædet, keglen, spindlen, styrebøsningen og fjederen er målt op på snittegningen, som gælder for flere størrelser, og skaleret med indbygningslængden',
      'Snittegningen viser huset skåret gennem en knast på den ene side og gennem en rille på den anden. Modellen har otte knaster med en rille til hver bolt; antallet og rillernes form er antaget',
      'At sædet og styrebøsningen er støbt i ét med huset, er udledt af styklisten, som for disse størrelser kun har hus, kegle og fjeder',
      'Styrebøsningen er tegnet holdt af tre ribber; snittegningen viser ikke, hvor mange der er',
      'Keglen er vist løftet, mens der løber væske; løftet og fjederens tråd og vindinger er antaget',
      'Rørflangerne er tegnet som pladeflanger; deres tykkelse, rørene, pakningerne og tapboltenes længde er antaget',
    ],
    stykliste: 'Snittegningen og styklisten i bookletten (DN 125–200, PN 6/10/16)',
  },
  dele: [
    { navn: 'Hus', label: 'rvk_hus' },
    { navn: 'Ventilkegle', label: 'rvk_kegle' },
    { navn: 'Fjeder', label: 'rvk_fjeder' },
    { navn: 'Rørflanger', label: 'rvk_flanger' },
    { navn: 'Pakninger', label: 'rvk_flanger' },
    { navn: 'Tapbolte og møtrikker', label: 'rvk_flanger' },
  ],
  labels: [
    { id: 'rvk_hus', lag: 'dele', navn: 'Ventilhus', def: 'Huset er støbt i ét med sædet og styrebøsningen. Det har ingen flanger selv, men spændes ind mellem rørets flanger. Uden på huset sidder knaster med riller imellem, og boltene ligger i rillerne og holder huset midt i røret. Derfor fylder ventilen meget lidt i rørledningen.' },
    { id: 'rvk_saede', lag: 'dele', navn: 'Sæde', def: 'Ringen i bunden af huset, som keglen lukker mod. Her tætner metal mod metal. Snavs eller slid på sædet giver en ventil, der ikke lukker tæt, så væsken kan løbe tilbage gennem pumpen.' },
    { id: 'rvk_kegle', lag: 'dele', navn: 'Ventilkegle', def: 'Keglen løftes af væsken, når den strømmer den rigtige vej. Den keglede underside leder væsken ud til siden. Spindlen glider i styrebøsningen, så keglen holdes midt over sædet.' },
    { id: 'rvk_boesning', lag: 'dele', navn: 'Styrebøsning', def: 'Bøsningen midt i huset, som keglens spindel glider i. Den er støbt i ét med huset og holdt af ribber, så væsken kan løbe forbi.' },
    { id: 'rvk_fjeder', lag: 'dele', navn: 'Fjeder', def: 'Fjederen af rustfrit stål trykker keglen mod sædet. Derfor lukker ventilen, allerede før strømmen vender, så der ikke kommer et trykslag. Den gør også, at ventilen kan sidde i alle stillinger.' },
    { id: 'rvk_flanger', lag: 'dele', navn: 'Rørflanger og bolte', def: 'Ventilen spændes ind mellem rørets to flanger med lange tapbolte, og der sidder en flad pakning på hver side. Boltene går uden om huset og ligger i rillerne mellem knasterne.' },
    { id: 'rvk_aabning', lag: 'tryk', navn: 'Åbningstryk', def: 'Det overtryk under keglen, der skal til for at løfte den mod fjederen. Er trykket lavere, bliver ventilen lukket. Når pumpen stopper, falder trykket, og fjederen lukker ventilen, så væsken ikke løber baglæns gennem pumpen.' },
    { id: 'tryktab', lag: 'tryk', begreb: 'tryktab' },
  ],
  byg(T): Model {
    // a: aksen langs lokal z (verdens y); lokal y = verdens −z. Kilen [π, 15π/8] i det lokale xy-plan skæres væk:
    // venstre snitflade (π) går gennem en knast, højre (15π/8) gennem rillen ved en bolt.
    const α = (15 * Math.PI) / 8;
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0), new T.Plane(new T.Vector3(-Math.sin(α), 0, -Math.cos(α)), 0)];
    const m = materialer(T, { x: snit, z: snit, kryds: true });
    const FOR: Kile = [Math.PI, α];
    const mm = (x: number) => x / 160; // 1 enhed = 160 mm
    const gruppe = new T.Group();
    const a = new T.Group();
    a.rotation.x = -Math.PI / 2;
    gruppe.add(a);
    const dr = (pkt: [number, number][], mat: THREE.Material) => drej(T, pkt.map(([r, z]) => [mm(r), mm(z)] as [number, number]), mat, { segmenter: 96 });
    const h = L / 2;

    // Hus (100) med knaster og riller, styrebøsning og tre ribber op til udløbslæben
    const hus = new T.Mesh(husGeometri(T, mm), m.hus);
    const bøsning = dr([
      [SPINDEL_R + 0.5, BØSNING_BUND], [BØSNING_R, BØSNING_BUND], [BØSNING_R, LÆBE_BUND], [BØSNING_TOP_R, LÆBE_BUND],
      [BØSNING_TOP_R, h], [SPINDEL_R + 0.5, h],
    ], m.hus);
    const ribber = new T.Group();
    for (const v of [Math.PI / 6, (5 * Math.PI) / 6, (3 * Math.PI) / 2]) {
      const ri = BØSNING_TOP_R - 2;
      const ru = D1 / 2 + 3;
      const g = new T.BoxGeometry(mm(ru - ri), mm(9), mm(h - LÆBE_BUND));
      g.translate(mm((ri + ru) / 2), 0, mm((h + LÆBE_BUND) / 2));
      const rib = new T.Mesh(g, m.hus);
      rib.rotation.z = v;
      ribber.add(rib);
    }

    // Ventilkegle (350) med krans, kegleformet underside, ansats til fjederen og spindel, løftet LØFT over sædet
    const kegle = dr([
      [0.01, -43], [5, -42.5], [53, -30.5], [58, Z_SAEDE], [KRANS_R, Z_SAEDE], [KRANS_R, -18], [49, -18], [14, -28.4],
      [13.4, -25.5], [SPINDEL_R, -25.5], [SPINDEL_R, h], [0.01, h],
    ].map(([r, z]) => [r, z + LØFT] as [number, number]), m.staalSnit);

    // Fjeder (950) fra keglens overside op under styrebøsningens top, uden om bøsningen
    const fjBund = -26.8 + FJ_TRÅD + LØFT;
    const fj = fjeder(T, mm(FJ_R), mm(FJ_TRÅD), mm(fjBund), mm(LÆBE_BUND - FJ_TRÅD), 6, m.fjeder, FOR);
    a.add(hus, bøsning, ribber, kegle, fj);

    // Rørflangerne med rørstumper, pakningerne og tapboltene. Boltene i den bortskårne kile er ikke tegnet, og heller
    // ikke den, der ligger i højre snitflade, så rillen kan ses.
    const flangeForm = new T.Shape().absarc(0, 0, mm(FL_D / 2), 0, Math.PI * 2, false);
    flangeForm.holes.push(new T.Path().absarc(0, 0, mm(RØR_D / 2 + 0.05), 0, Math.PI * 2, true));
    for (const b of BOLTVINKLER) {
      flangeForm.holes.push(new T.Path().absarc(mm((FL_K / 2) * Math.cos(b)), mm((FL_K / 2) * Math.sin(b)), mm(FL_HUL / 2), 0, Math.PI * 2, true));
    }
    const flangeGeo = new T.ExtrudeGeometry(flangeForm, { depth: mm(FL_T), bevelEnabled: false, curveSegments: 48 });
    const synligeBolte = BOLTVINKLER.filter((b) => b < Math.PI);
    for (const s of [-1, 1]) {
      const z0 = h + PAK_T; // flangens anlægsflade
      const flange = new T.Mesh(flangeGeo, m.lejeSnit);
      flange.position.z = s > 0 ? mm(z0) : mm(-z0 - FL_T);
      const rør = dr([[RØR_D / 2 - RØR_T, z0], [RØR_D / 2, z0], [RØR_D / 2, z0 + FL_T + RØR_L], [RØR_D / 2 - RØR_T, z0 + FL_T + RØR_L]].map(([r, z]) => [r, s * z] as [number, number]), m.lejeSnit);
      const pakning = dr([[RØR_D / 2 + 1, h], [D2 / 2, h], [D2 / 2, z0], [RØR_D / 2 + 1, z0]].map(([r, z]) => [r, s * z] as [number, number]), m.pakning);
      a.add(flange, rør, pakning);
      for (const b of synligeBolte) {
        const møtrik = sekskant(T, mm(MØTRIK_S / Math.sqrt(3)), mm(z0 + FL_T), mm(z0 + FL_T + MØTRIK_H), m.staal);
        if (s < 0) møtrik.position.z = -mm(2 * (z0 + FL_T) + MØTRIK_H);
        møtrik.position.x += mm((FL_K / 2) * Math.cos(b));
        møtrik.position.y += mm((FL_K / 2) * Math.sin(b));
        a.add(møtrik);
      }
    }
    const boltEnde = h + PAK_T + FL_T + MØTRIK_H + 3;
    for (const b of synligeBolte) {
      const bolt = cylZ(T, mm(BOLT_R), -mm(boltEnde), mm(boltEnde), m.staal, 0, 24);
      bolt.position.set(mm((FL_K / 2) * Math.cos(b)), mm((FL_K / 2) * Math.sin(b)), 0);
      a.add(bolt);
    }

    /** Punkt i ventilens eget koordinatsystem (r og z i mm, v som vinkel om aksen) i verdens koordinater. */
    const pv = (v: number, r: number, z: number) => new T.Vector3(mm(r * Math.cos(v)), mm(z), -mm(r * Math.sin(v)));

    // Væsken: op gennem sædet, ud under keglen og om kransen, op i kammeret og ind over læben til udløbet. Båndene går
    // midt i den bortskårne kile ud for knasterne, så de ses hele vejen.
    const vej: [number, number][] = [[25, -95], [30, -60], [42, -32], [56, -21], [64, -17], [78, -8], [84, 8], [78, 22], [66, 32], [58, 50], [52, 95]];
    const kurver: [number, number, number][][] = [];
    for (const v of [(5 * Math.PI) / 4, (3 * Math.PI) / 2, (7 * Math.PI) / 4]) {
      for (const d of [0, 6]) {
        kurver.push(vej.map(([r, z], i) => pv(v, i > 0 && i < vej.length - 1 ? r - d : r - d / 2, z).toArray() as [number, number, number]));
      }
    }
    const strøm = strømbånd(T, kurver, { start: TRYKFARVER.høj, slut: TRYKFARVER.midt, midtVed: 0.75, radius: mm(4), fart: 0.22, antal: 40, opacitet: 0.8 });
    gruppe.add(strøm.gruppe);

    gruppe.updateMatrixWorld(true);
    const zr = Z_SAEDE + LØFT; // kransens underside
    const t2 = (Math.PI + 4 * Math.PI) / (2 * Math.PI * 6); // hvor fjedertråden krydser venstre snitflade for tredje gang
    return {
      gruppe,
      ankre: {
        rvk_hus: pv(Math.PI, 101.5, 2),
        rvk_saede: pv(Math.PI, 62, Z_SAEDE),
        rvk_kegle: pv(Math.PI, 60, zr + 4),
        rvk_boesning: pv(Math.PI, 12.5, 15),
        rvk_fjeder: pv(Math.PI, FJ_R, fjBund + (LÆBE_BUND - FJ_TRÅD - fjBund) * t2),
        rvk_flanger: pv(Math.PI, 110, h + PAK_T + FL_T / 2),
        rvk_aabning: pv(Math.PI, 0, Z_SAEDE - 10),
        tryktab: pv(Math.PI, 40, h + 30),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [-0.3, 0.8, 2.3], mål: [0, -0.02, 0] },
      opdater(t) {
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: new T.Vector3(0, -mm(h + PAK_T + FL_T + RØR_L), 0), retning: new T.Vector3(0, -1, 0), dn: DN },
        ud: { punkt: new T.Vector3(0, mm(h + PAK_T + FL_T + RØR_L), 0), retning: new T.Vector3(0, 1, 0), dn: DN },
      },
    };
  },
};

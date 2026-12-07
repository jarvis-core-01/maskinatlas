// Magnetisk-induktiv flowmåler Siemens SITRANS F M MAG 5100 W (7ME6520), DN 125, PN 16, med EPDM-foring og
// fjernmonteret transmitter (kun klemkassen på måleren), tegnet efter Siemens' katalog FI 01 · 2023: de ydre mål fra
// måltegningen (s. 14), materialerne fra "Design". Siemens viser ikke en snittegning, så det indre (konisk målerør,
// foring, spoler og elektroder) er tegnet efter måleprincippet og står i kilde.antaget.
// Røret går langs x (strømning mod +x), klemkassen sidder ovenpå. Magnetfeltet går lodret (y) mellem spolerne, og
// elektroderne sidder vandret (z) på hver side af røret. Forsiden (z > 0) er skåret væk, så foring, spoler og den
// bageste elektrode kan ses.
import type * as THREE from 'three';
import { materialer, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (måltegningen s. 14, 7ME6520 NBR- eller EPDM-foring, DN 125). Mål i mm.
const L = 250; // indbygningslængde mellem flangerne
const A = 217; // rørets akse → toppen af klemkassen
const D1 = 140; // husets diameter mellem flangerne
const KASSE_B = 155; // klemkassens bredde
const DN = 125;

// Antaget (ikke i databladet)
const FL_D = 250; // flangens ydre diameter efter EN 1092-1, PN 16 (databladet nævner flanger efter EN 1092-1)
const FL_T = 22; // flangens tykkelse
const R_DN = DN / 2;
const R_SMAL = 47; // målerørets indre radius i den koniske midte
const FORING = 3; // foringens tykkelse
const KASSE_H = 80; // klemkassens højde (skaleret efter tegningen)
const KASSE_D = 120; // klemkassens dybde

export const flowmaaler: Komponent = {
  id: 'flowmaaler',
  titel: 'Magnetisk-induktiv flowmåler',
  beskrivelse: 'Magnetisk-induktiv flowmåler skåret op: målerøret med foring, magnetspolerne og elektroderne – og hvordan væsken selv laver den spænding, der viser flowet.',
  fag: 'Centrifugalpumper',
  kilde: {
    titel: 'SITRANS F M MAG 5100 W – Catalog FI 01 · 2023, flow sensors',
    udgiver: 'Siemens',
    udgave: 'FI 01 · 2023',
    url: 'https://cache.industry.siemens.com/dl/files/956/109764956/att_1159125/v1/sitransf_fmmag5100w_fi01_en.pdf',
    model: 'MAG 5100 W, 7ME6520, DN 125, PN 16, EPDM-foring, fjernmonteret transmitter',
    maal: [
      'Indbygningslængden mellem flangerne',
      'Husets diameter mellem flangerne',
      'Højden fra rørets akse til toppen af klemkassen og klemkassens bredde',
    ],
    antaget: [
      'Siemens viser ikke en snittegning: målerørets koniske form, foringen, spolerne, kernerne og elektroderne er tegnet efter måleprincippet og databladets oplysninger om en konisk foring, og deres mål er antaget',
      'Flangernes diameter og tykkelse er taget fra EN 1092-1, PN 16, som databladet henviser til',
      'Klemkassens højde og dybde og halsen under den er skaleret efter tegningen; løfteøjerne på flangerne er ikke tegnet',
      'Transmitteren sidder et andet sted (fjernmonteret) og er ikke tegnet',
    ],
    stykliste: 'Materialelisten i databladet (hus og flanger, målerør, foring, måle- og jordelektrode og klemkasse)',
  },
  dele: [
    { navn: 'Hus og flanger', label: 'f_hus' },
    { navn: 'Målerør', label: 'f_maaleroer' },
    { navn: 'Foring', label: 'f_foring' },
    { navn: 'Måleelektroder', label: 'f_elektroder' },
    { navn: 'Jordelektrode', label: 'f_jord' },
    { navn: 'Klemkasse', label: 'f_klemkasse' },
  ],
  labels: [
    { id: 'f_hus', lag: 'dele', navn: 'Hus og flanger', def: 'Huset af kulstofstål lukker spolerne inde og holder fugt ude. Flangerne boltes ind i rørledningen som et almindeligt rørstykke.' },
    { id: 'f_maaleroer', lag: 'dele', navn: 'Målerør', def: 'Røret af rustfrit stål, som væsken løber igennem. Det er umagnetisk, så magnetfeltet fra spolerne kan gå igennem det. På denne måler er røret smallere på midten, så væsken løber hurtigere forbi elektroderne, og målingen bliver mere nøjagtig ved små flow.' },
    { id: 'f_foring', lag: 'dele', navn: 'Foring', def: 'Et lag gummi på indersiden af målerøret. Det isolerer elektroderne fra metallet, så spændingen ikke bliver kortsluttet gennem røret, og det beskytter røret mod væsken.' },
    { id: 'f_spoler', lag: 'dele', navn: 'Magnetspoler', def: 'To spoler over og under røret laver et magnetfelt på tværs af røret. Strømmen i spolerne vendes hele tiden, så forstyrrelser fra elektrokemiske spændinger ved elektroderne kan trækkes fra.' },
    { id: 'f_elektroder', lag: 'dele', navn: 'Måleelektroder', def: 'To elektroder af Hastelloy sidder i rørets væg på hver side, vinkelret på magnetfeltet. De har kontakt med væsken og måler den spænding, der opstår på tværs af røret.' },
    { id: 'f_jord', lag: 'dele', navn: 'Jordelektrode', def: 'En ekstra elektrode, der forbinder væsken med jord, så målingen har et fast referencepunkt.' },
    { id: 'f_klemkasse', lag: 'dele', navn: 'Klemkasse', def: 'Her tilsluttes kablerne til spolerne og elektroderne. Transmitteren, der regner spændingen om til flow, sidder et andet sted og er forbundet med kabler.' },
    { id: 'flow', lag: 'tryk', begreb: 'flow' },
    { id: 'f_princip', lag: 'tryk', navn: 'Måleprincippet', def: 'Væsken er en elektrisk leder, der bevæger sig gennem magnetfeltet. Så opstår der en spænding på tværs af røret, der er proportional med væskens middelhastighed: U = k · B · v · d, hvor B er magnetfeltet, v hastigheden og d afstanden mellem elektroderne. Med rørets tværsnit giver hastigheden flowet. Væsken skal kunne lede strøm, men måleren har ingen dele, der stikker ind i strømmen, så den giver næsten intet tryktab.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 250; // 1 enhed = 250 mm, så måleren bliver cirka en enhed lang
    const gruppe = new T.Group();
    const h = L / 2;
    /** Drejet del om x-aksen ud fra et profil [r, x] i mm. */
    const omX = (profil: [number, number][], mat: THREE.Material) => {
      const pkt = profil.map(([r, x]) => new T.Vector2(mm(r), mm(x)));
      pkt.push(pkt[0].clone());
      const g = new T.LatheGeometry(pkt, 64);
      g.rotateZ(-Math.PI / 2); // drejeaksen y → x
      return new T.Mesh(g, mat);
    };
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material) => {
      const g = new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0));
      g.translate(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      return new T.Mesh(g, mat);
    };

    // Hus og flanger: to flanger og en kappe (D1) imellem, med en hals op til klemkassen
    const xF = h - FORING; // flangens anlægsflade under foringen
    const R_RØR = R_DN + 1.5; // målerørets yderside ved enderne
    const hus = new T.Group();
    hus.add(omX([[R_RØR, -xF], [FL_D / 2, -xF], [FL_D / 2, -xF + FL_T], [R_RØR, -xF + FL_T]], m.hus));
    hus.add(omX([[R_RØR, xF - FL_T], [FL_D / 2, xF - FL_T], [FL_D / 2, xF], [R_RØR, xF]], m.hus));
    hus.add(omX([[D1 / 2 - 4, -xF + FL_T], [D1 / 2, -xF + FL_T], [D1 / 2, xF - FL_T], [D1 / 2 - 4, xF - FL_T]], m.hus));
    const hals = new T.Mesh(new T.CylinderGeometry(mm(22), mm(22), mm(A - KASSE_H - D1 / 2 + 4), 32), m.hus);
    hals.position.y = mm((D1 / 2 - 4 + A - KASSE_H) / 2);
    hus.add(hals);
    // Målerør (rustfrit stål): fuld boring ved flangerne, smallere (konisk) på midten
    const målerør = omX([
      [R_DN, -xF], [R_RØR, -xF], [R_RØR, -70], [R_SMAL + 2, -30], [R_SMAL + 2, 30], [R_RØR, 70], [R_RØR, xF],
      [R_DN, xF], [R_DN, 70], [R_SMAL, 30], [R_SMAL, -30], [R_DN, -70],
    ], m.staalSnit);
    // Foring (EPDM) inden i målerøret og ud over flangernes anlægsflader
    const fi = (r: number) => r - FORING;
    const foring = omX([
      [fi(R_DN), -h], [90, -h], [90, -xF], [R_DN, -xF], [R_DN, -70], [R_SMAL, -30], [R_SMAL, 30], [R_DN, 70], [R_DN, xF],
      [90, xF], [90, h], [fi(R_DN), h], [fi(R_DN), 70], [fi(R_SMAL), 30], [fi(R_SMAL), -30], [fi(R_DN), -70],
    ], m.gummi);
    // Magnetspoler over og under den smalle midte: en vikling (ramme) af kobber om en kerne af blødt jern
    const spoler = new T.Group();
    for (const s of [1, -1]) {
      const y0 = s > 0 ? R_SMAL + 4 : -(R_SMAL + 4) - 12;
      const y1 = y0 + 12;
      spoler.add(
        kasse(-32, 32, y0, y1, -40, -28, m.bronze), kasse(-32, 32, y0, y1, 28, 40, m.bronze),
        kasse(-32, -22, y0, y1, -28, 28, m.bronze), kasse(22, 32, y0, y1, -28, 28, m.bronze),
        kasse(-18, 18, s > 0 ? R_SMAL + 2 : -(R_SMAL + 2) - 14, s > 0 ? R_SMAL + 16 : -(R_SMAL + 2), -22, 22, m.staalSnit),
      );
    }
    // Måleelektroder på hver side (z) og jordelektroden i bunden
    const elektroder = new T.Group();
    for (const s of [1, -1]) {
      const e = new T.Mesh(new T.CylinderGeometry(mm(4), mm(4), mm(18), 16), m.staalSnit);
      e.rotation.x = Math.PI / 2;
      e.position.z = s * mm(fi(R_SMAL) + 9);
      const hoved = new T.Mesh(new T.CylinderGeometry(mm(7), mm(7), mm(2), 20), m.staalSnit);
      hoved.rotation.x = Math.PI / 2;
      hoved.position.z = s * mm(fi(R_SMAL) + 1);
      elektroder.add(e, hoved);
    }
    const jord = new T.Mesh(new T.CylinderGeometry(mm(4), mm(4), mm(18), 16), m.staalSnit);
    jord.position.set(mm(45), -mm(fi(R_SMAL) + 9), 0);
    // Klemkasse (polyamid) med låg
    const klemkasse = new T.Group();
    klemkasse.add(kasse(-KASSE_B / 2, KASSE_B / 2, A - KASSE_H, A - 12, -KASSE_D / 2, KASSE_D / 2, m.plast));
    klemkasse.add(kasse(-KASSE_B / 2 + 4, KASSE_B / 2 - 4, A - 12, A, -KASSE_D / 2 + 4, KASSE_D / 2 - 4, m.plast));
    gruppe.add(hus, målerør, foring, spoler, elektroder, jord, klemkasse);

    // Væsken: lige igennem, lidt hurtigere og samlet i den smalle midte
    const kurver: [number, number, number][][] = [-1, 0, 1].map((k) =>
      [[-h - 60, 32], [-h, 32], [-70, 32], [0, 24], [70, 32], [h, 32], [h + 60, 32]].map(([x, r]) => [mm(x), mm(k * r), 0] as [number, number, number]),
    );
    const strøm = strømbånd(T, kurver, { start: TRYKFARVER.midt, radius: mm(10), fart: 0.3, antal: 30, opacitet: 0.85 });
    gruppe.add(strøm.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        f_hus: p(-80, D1 / 2),
        f_maaleroer: p(-55, R_SMAL + 14),
        f_foring: p(-95, -(R_DN - 1)),
        f_spoler: p(0, R_SMAL + 10),
        f_elektroder: p(0, 0, -(fi(R_SMAL) + 1)),
        f_jord: p(45, -(fi(R_SMAL) + 2)),
        f_klemkasse: p(0, A),
        flow: p(-100, 0),
        f_princip: p(30, -20),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [0.6, 0.6, 2.9], mål: [0, 0.2, 0] },
      opdater(t) {
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: new T.Vector3(-mm(h), 0, 0), retning: new T.Vector3(-1, 0, 0), dn: DN },
        ud: { punkt: new T.Vector3(mm(h), 0, 0), retning: new T.Vector3(1, 0, 0), dn: DN },
      },
    };
  },
};

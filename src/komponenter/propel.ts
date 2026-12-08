// Fast propel (FP-propel) med fire blade, VETUS P4E 22" × 20", højregående, manganbronze. Diameteren, stigningen,
// antallet af blade, arealforholdet og akslen (diameter og konus) er fra VETUS' produktside. Siden har ingen
// tegning, så bladets omrids, tykkelse og profil og navet er tegnet efter den almindelige opbygning; det står i
// kilde.antaget.
// Akslen ligger langs x; skibet (fremad) er mod −x, og propellen sidder agterude. Bladenes trykside vender agterud.
// Set agterfra drejer propellen med uret ved fremadgang (højregående). Navet, akslen og møtrikken er skåret op i en
// kvart (y > 0 og z > 0), så den koniske boring ses; bladene vises hele.
import type * as THREE from 'three';
import { drej, materialer, sekskant, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra produktsiden. Mål i mm.
const D = 22 * 25.4; // diameter
const P = 20 * 25.4; // stigning
const Z = 4; // antal blade
const AREAL = 0.69; // arealforhold (bladareal mod diskareal)
const D_AKSEL = 40;
const KONUS = 1 / 10; // konussens hældning på diameteren

// Antaget: navet, gevindet og bladets form
const R = D / 2;
const L_NAV = 135; // navets længde
const R_NAV = [52, 42]; // navets radius for og agter
const R_ROD = 40; // bladets rod (inde i navet)
const X_ROD = L_NAV / 2; // bladets midte ved roden
const RAKE = (10 * Math.PI) / 180; // bladene hælder bagud
const SKÆV = (20 * Math.PI) / 180; // bladspidsen er skævet bagud mod omløbsretningen
const D_GEVIND = 24;
const L_AKSEL = 220; // den viste del af akslen foran navet
// Typisk bladform: kordens længde i forhold til den største ved r/R, og tykkelsen ved roden og spidsen i forhold til D
const KORDE: [number, number][] = [[0.14, 0.76], [0.18, 0.76], [0.3, 0.86], [0.4, 0.94], [0.5, 0.98], [0.6, 1], [0.7, 0.98], [0.8, 0.9], [0.9, 0.72], [0.95, 0.52], [1, 0.05]];
const T_ROD = 0.037;
const T_SPIDS = 0.003;

export const propel: Komponent = {
  id: 'propel',
  titel: 'Propel (fast)',
  beskrivelse: 'Fast propel med fire blade: bladene er skrueflader, der skubber vandet agterud, når propellen drejer. Navet sidder på akslens konus og holdes af en møtrik; det er skåret op, så boringen ses.',
  fag: 'Forbrændingsmotorer',
  kilde: {
    titel: 'VETUS 4-bladed propeller P4E, 22" x 20", right-handed (product page)',
    udgiver: 'VETUS',
    udgave: 'P4E22X20R',
    url: 'https://webshop.vetus.com/en/product/p4e22x20r-propeller-type',
    model: 'P4E, fire blade, højregående, manganbronze, til aksel med konus',
    maal: [
      'Diameteren og stigningen',
      'Antal blade og omløbsretningen (højregående)',
      'Arealforholdet mellem bladene og propeldisken',
      'Akslens diameter og konussens hældning',
    ],
    antaget: [
      'Produktsiden har ingen tegning: bladets omrids, tykkelse, profil, skævhed og hældning bagud er tegnet efter en typisk bladform for en propel med fire blade, så arealforholdet passer',
      'Arealforholdet er tolket som det udfoldede bladareal i forhold til diskens areal',
      'Navets længde og diameter, gevindet og møtrikken er antaget, så bladenes rod har plads på navet',
      'Kilen, der overfører momentet fra akslen til navet, er ikke tegnet',
    ],
    stykliste: 'Produktsidens data; navet, møtrikken og akslen efter den almindelige opbygning',
  },
  dele: [
    { navn: 'Blade (trykside og sugeside)', label: 'pr_blad' },
    { navn: 'Forkant og bagkant', label: 'pr_kant' },
    { navn: 'Nav', label: 'pr_nav' },
    { navn: 'Konisk boring på akslens konus', label: 'pr_konus' },
    { navn: 'Møtrik', label: 'pr_moetrik' },
    { navn: 'Propelaksel', label: 'pr_aksel' },
  ],
  labels: [
    { id: 'pr_blad', lag: 'dele', gruppe: 'Propel', navn: 'Blad', def: 'Bladets agterside er tryksiden og næsten plan; forsiden er sugesiden og buet. Bladet er tykkest ved roden, hvor bøjningen er størst, og tyndt ude ved spidsen.' },
    { id: 'pr_kant', lag: 'dele', gruppe: 'Propel', navn: 'Forkant og bagkant', def: 'Forkanten går først gennem vandet, når propellen drejer. Hakker og bøjede kanter giver kavitation og tab, så kanterne efterses ved hver dokning.' },
    { id: 'pr_nav', lag: 'dele', gruppe: 'Propel', navn: 'Nav', def: 'Bladene er støbt sammen med navet. Navet overfører motorens moment fra akslen til bladene og bladenes tryk tilbage til akslen.' },
    { id: 'pr_konus', lag: 'dele', gruppe: 'Propel', navn: 'Konisk boring', def: 'Navet presses op på akslens konus. Konussen centrerer propellen og holder den fast ved friktion, og en kile tager momentet.' },
    { id: 'pr_moetrik', lag: 'dele', gruppe: 'Propel', navn: 'Møtrik', def: 'Møtrikken på akslens gevind holder navet presset op på konussen. Den skal sikres, så den ikke kan løsne sig.' },
    { id: 'pr_aksel', lag: 'dele', gruppe: 'Propel', navn: 'Propelaksel', def: 'Akslen går fra motoren eller gearet gennem stævnrøret ud til propellen. Trykket fra propellen går gennem akslen til et trykleje.' },
    { id: 'pr_stigning', lag: 'tryk', navn: 'Stigning', def: 'Stigningen er den afstand, propellen ville skrue sig frem på én omgang, hvis vandet var fast. I vand kommer den kortere frem; forskellen kaldes slip.' },
    { id: 'pr_slip', lag: 'tryk', navn: 'Slipstrøm', def: 'Propellen suger vand ind forfra og kaster det agterud med større fart. Strålen trækker sig sammen og roterer med propellen; det er reaktionen på den fart, der giver trykket fremad.' },
    { id: 'kavitation', lag: 'tryk', begreb: 'kavitation', def: 'Ved bladets sugeside falder trykket. Bliver det lavere end vandets damptryk, dannes dampbobler, som falder sammen på bladet og tærer det.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, -1, 0), 0), new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit, kryds: true });
    const mm = (x: number) => x / 200; // 1 enhed = 200 mm
    const gruppe = new T.Group();
    const prop = new T.Group(); // alt, der drejer
    gruppe.add(prop);
    // Drejede dele om akslen: profil i [r, x]
    const akse = new T.Group();
    akse.rotation.y = Math.PI / 2; // lokal z → verdens x
    prop.add(akse);
    const dr = (pkt: [number, number][], mat: THREE.Material) => akse.add(drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat));

    const bronze = m.bronze.clone();
    bronze.color.setHex(0xc9a24f);
    const bladMat = new T.MeshStandardMaterial({ color: 0xc9a24f, metalness: 0.5, roughness: 0.38, side: T.DoubleSide });

    // Navet med den koniske boring og akslen med konus og gevind
    const rBor = (x: number) => D_AKSEL / 2 - (x * KONUS) / 2; // boringens radius x mm agter for navets forkant
    dr([[rBor(0), 0], [R_NAV[0] - 2, 0], [R_NAV[0], 4], [R_NAV[1], L_NAV - 4], [R_NAV[1] - 2, L_NAV], [rBor(L_NAV), L_NAV]], bronze);
    dr([[0.01, -L_AKSEL], [D_AKSEL / 2, -L_AKSEL], [D_AKSEL / 2, 0], [rBor(L_NAV), L_NAV], [D_GEVIND / 2, L_NAV], [D_GEVIND / 2, L_NAV + 40], [0.01, L_NAV + 40]], m.staalSnit);
    const møtrik = sekskant(T, mm(36 / Math.sqrt(3)), mm(L_NAV), mm(L_NAV + 22), m.staalSnit, mm(D_GEVIND / 2));
    akse.add(møtrik);

    // Bladene: skrueflader med stigningen P. På radius r ligger korden langs skruelinjen; trykside på fladen,
    // sugeside forskudt fremad med profilets tykkelse.
    const k = P / (2 * Math.PI);
    const korde = (x: number) => {
      for (let i = 1; i < KORDE.length; i++) {
        const [x0, f0] = KORDE[i - 1];
        const [x1, f1] = KORDE[i];
        if (x <= x1) return f0 + ((f1 - f0) * (x - x0)) / (x1 - x0);
      }
      return KORDE[KORDE.length - 1][1];
    };
    // Største korde, så det udfoldede bladareal giver arealforholdet (fra navets radius ved bladet til spidsen)
    let integral = 0;
    const xNav = 0.18;
    for (let i = 0; i < 200; i++) {
      const xa = xNav + ((1 - xNav) * i) / 200;
      const xb = xNav + ((1 - xNav) * (i + 1)) / 200;
      integral += ((korde(xa) + korde(xb)) / 2) * (xb - xa) * R;
    }
    const cMax = (AREAL * Math.PI * R * R) / Z / integral;
    const NR = 26;
    const NS = 22;
    const bladGeo = (() => {
      const pos: number[] = [];
      const idx: number[] = [];
      const xRod = R_ROD / R;
      for (const side of [0, 1]) {
        for (let i = 0; i <= NR; i++) {
          const r = R_ROD + ((R - R_ROD) * i) / NR;
          const x = r / R;
          const c = Math.max(10, cMax * korde(x));
          const t = D * (T_ROD - ((Math.max(x, xNav) - xNav) * (T_ROD - T_SPIDS)) / (1 - xNav)) + (x < xNav ? D * 0.04 * (xNav - x) : 0);
          const ℓ = Math.hypot(r, k);
          const u0 = (x - xRod) / (1 - xRod);
          const θm = SKÆV * u0 * u0; // bagud = mod større vinkel
          const xm = X_ROD + (r - R_ROD) * Math.tan(RAKE);
          for (let j = 0; j <= NS; j++) {
            const u = -Math.cos((Math.PI * j) / NS); // −1 ved forkanten, +1 ved bagkanten
            const s = (u * c) / 2;
            const θ = θm + s / ℓ;
            const τ = side ? Math.max(0.6, t * (1 - u * u)) : 0;
            const px = xm + (k * s) / ℓ - (τ * r) / ℓ;
            const py = r * Math.cos(θ) - (τ * k * Math.sin(θ)) / ℓ;
            const pz = r * Math.sin(θ) + (τ * k * Math.cos(θ)) / ℓ;
            pos.push(mm(px), mm(py), mm(pz));
          }
        }
      }
      const v = (side: number, i: number, j: number) => side * (NR + 1) * (NS + 1) + i * (NS + 1) + j;
      const firkant = (a: number, b: number, c: number, d: number) => idx.push(a, b, c, a, c, d);
      for (let i = 0; i < NR; i++) {
        for (let j = 0; j < NS; j++) {
          firkant(v(0, i, j), v(0, i + 1, j), v(0, i + 1, j + 1), v(0, i, j + 1));
          firkant(v(1, i, j), v(1, i, j + 1), v(1, i + 1, j + 1), v(1, i + 1, j));
        }
        firkant(v(0, i, 0), v(1, i, 0), v(1, i + 1, 0), v(0, i + 1, 0)); // forkanten
        firkant(v(0, i, NS), v(0, i + 1, NS), v(1, i + 1, NS), v(1, i, NS)); // bagkanten
      }
      for (let j = 0; j < NS; j++) {
        firkant(v(0, 0, j), v(0, 0, j + 1), v(1, 0, j + 1), v(1, 0, j)); // roden
        firkant(v(0, NR, j), v(1, NR, j), v(1, NR, j + 1), v(0, NR, j + 1)); // spidsen
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    })();
    for (let b = 0; b < Z; b++) {
      const blad = new T.Mesh(bladGeo, bladMat);
      blad.rotation.x = (b * 2 * Math.PI) / Z;
      prop.add(blad);
    }

    // Slipstrømmen: vandet suges ind forfra, trækker sig sammen og roterer med propellen agter for den
    const strøm = strømbånd(T, [0, 1, 2, 3].map((n) => {
      const pkt: [number, number, number][] = [];
      for (let i = 0; i <= 24; i++) {
        const x = -420 + (1000 * i) / 24;
        const efter = Math.max(0, x - 60);
        const r = 0.72 * R * (1 - 0.14 * Math.min(1, Math.max(0, x + 120) / 520));
        const θ = (n * Math.PI) / 2 + 0.6 - 0.0011 * efter;
        pkt.push([mm(x), mm(r * Math.cos(θ)), mm(r * Math.sin(θ))]);
      }
      return pkt;
    }), { start: TRYKFARVER.lav, radius: mm(3.5), fart: 0.35, antal: 16, opacitet: 0.85 });
    gruppe.add(strøm.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    // Et punkt på blad nummer b (nul står opad ved start) i radius r og kordeposition u
    const påBlad = (r: number, u: number, sugeside: boolean, b = 0) => {
      const x = r / R;
      const c = cMax * korde(x);
      const ℓ = Math.hypot(r, k);
      const u0 = (x - R_ROD / R) / (1 - R_ROD / R);
      const θ = SKÆV * u0 * u0 + (u * c) / 2 / ℓ;
      const xm = X_ROD + (r - R_ROD) * Math.tan(RAKE) + (k * (u * c)) / 2 / ℓ;
      return p(xm + (sugeside ? -2 : 1), r * Math.cos(θ), r * Math.sin(θ)).applyAxisAngle(new T.Vector3(1, 0, 0), (b * 2 * Math.PI) / Z);
    };
    const ankre = {
      pr_blad: påBlad(0.62 * R, 0.1, false),
      pr_kant: påBlad(0.8 * R, -0.98, false, 1),
      pr_nav: p(L_NAV - 20, -R_NAV[1] - 1, 15),
      pr_konus: p(L_NAV / 2, rBor(L_NAV / 2) + 1, 0),
      pr_moetrik: p(L_NAV + 22, 0, 18),
      pr_aksel: p(-150, D_AKSEL / 2, 8),
      pr_stigning: påBlad(0.85 * R, 0.5, false, 2),
      pr_slip: p(380, -0.62 * R, 0),
      kavitation: påBlad(0.7 * R, -0.3, true, 3),
    };
    const startAnkre = Object.fromEntries(Object.entries(ankre).map(([n, v]) => [n, v.clone()]));
    const drejAnkre = new Set(['pr_blad', 'pr_kant', 'pr_stigning', 'kavitation']);

    return {
      gruppe,
      ankre,
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [3.3, 1.7, 3.1], mål: [0.3, 0, 0] },
      opdater(t) {
        // Højregående: med uret set agterfra, dvs. negativ drejning om +x
        const v = -t * 1.2;
        prop.rotation.x = v;
        for (const n of drejAnkre) ankre[n as keyof typeof ankre].copy(startAnkre[n]).applyAxisAngle(new T.Vector3(1, 0, 0), v);
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        aksel: { punkt: p(-L_AKSEL, 0, 0), retning: new T.Vector3(-1, 0, 0), dn: D_AKSEL },
      },
    };
  },
};

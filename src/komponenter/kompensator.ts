// Kompensator (aksial ekspansionsbælg med svejseender) Belman AX1SU DN 200, PN 2,5, tegnet efter Belmans datablad
// »Axial expansion joints with welding ends, AX1SU / ID no. 43«: tabellen for DN 200 med kortest byggelængde
// (aksial, lateral og vinkelbevægelse, byggelængde, svejseendernes ydre diameter og godstykkelse, bælgens ydre diameter,
// effektivt tværsnit, fjederstivheder, vægt) og noterne (designkode, mindste antal cyklusser, indvendigt ledeør og andre
// tilvalg). Bælgens bølger, lag og længde og ledeøret er antaget; rørstrækningen med fikspunkter og styr er tegnet for at
// vise kompensatoren i brug.
// Røret ligger langs x med kompensatoren i midten; strømmen går i +x. Det er skåret i halve (z > 0 er væk).
import type * as THREE from 'three';
import { drej, strømbånd } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet. Mål i mm.
const L0 = 190; // byggelængde
const D_RØR = 219.1;
const S_RØR = 6.3;
const D_BÆLG = 257;
const AX = 57; // aksial bevægelse i alt
// Antaget
const L_BÆLG = 110;
const N_BØLGER = 8;
const LAG = 2;
const T_LAG = 0.6;
const X_STYR = 300;
const X_FIKS = 700;

export const kompensator: Komponent = {
  id: 'kompensator',
  titel: 'Kompensator',
  beskrivelse: 'Aksial kompensator med en bælg af rustfrit stål, svejset ind i en rørledning mellem to fikspunkter, for eksempel en udstødsledning, vist skåret i halve. Når røret bliver varmt, vokser det, og bælgen trykkes sammen i stedet for at røret bøjer eller skubber til fikspunkterne. Styrene sørger for, at røret kun bevæger sig på langs.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'Axial expansion joints with welding ends, AX1SU',
    udgiver: 'Belman',
    udgave: 'B022016-1',
    url: 'https://belman.com/wp-content/uploads/2017/01/AX1SU.pdf',
    model: 'AX1SU, DN 200, kortest byggelængde',
    maal: [
      'Aksial, lateral og vinkelbevægelse, byggelængde, svejseendernes ydre diameter og godstykkelse og bælgens ydre diameter (tabellen)',
      'Effektivt tværsnit, fjederstivheder og vægt (tabellen)',
      'Designkode, mindste antal cyklusser, og at bevægelserne er alternativer, der ikke må lægges sammen; indvendigt ledeør som tilvalg (noterne)',
    ],
    antaget: [
      'Bælgens antal bølger, lag og længde og ledeørets mål er antaget',
      'Rørstrækningen, styrene og fikspunkterne er tegnet for at vise kompensatoren i brug; afstandene er forkortet',
    ],
    stykliste: 'Databladets tabel, tegning og noter',
  },
  dele: [
    { navn: 'Bælg af rustfrit stål i flere lag', label: 'ko_baelg' },
    { navn: 'Svejseender', label: 'ko_ende' },
    { navn: 'Indvendigt ledeør', label: 'ko_ledeoer' },
    { navn: 'Rør', label: 'ko_roer' },
    { navn: 'Styr', label: 'ko_styr' },
    { navn: 'Fikspunkter', label: 'ko_fiks' },
  ],
  labels: [
    { id: 'ko_baelg', lag: 'dele', gruppe: 'Kompensator', navn: 'Bælg', def: 'Bælgen er bølget, så den kan trykkes sammen og trækkes ud som en fjeder. Den er lavet af flere tynde lag rustfrit stål, der bøjer let, men tilsammen holder trykket.' },
    { id: 'ko_ende', lag: 'dele', gruppe: 'Kompensator', navn: 'Svejseender', def: 'Rørstykkerne i hver ende har rørets diameter og godstykkelse, så kompensatoren kan svejses direkte ind i ledningen.' },
    { id: 'ko_ledeoer', lag: 'dele', gruppe: 'Kompensator', navn: 'Ledeør', def: 'Et indvendigt rør, svejst fast i den ende, strømmen kommer fra, skærmer bælgen for strømmen, så den ikke slides eller kommer i svingninger.' },
    { id: 'ko_roer', lag: 'dele', gruppe: 'Installation', navn: 'Rør', def: 'Røret bliver længere, når det bliver varmt. Uden kompensator ville udvidelsen give store kræfter eller bøje røret.' },
    { id: 'ko_styr', lag: 'dele', gruppe: 'Installation', navn: 'Styr', def: 'Styrene holder røret på linje tæt ved kompensatoren, så bælgen kun trykkes sammen og ikke bøjes ud til siden.' },
    { id: 'ko_fiks', lag: 'dele', gruppe: 'Installation', navn: 'Fikspunkter', def: 'Fikspunkterne holder røret fast i hver ende. De skal tage både fjederkraften fra bælgen og kraften fra trykket på bælgens tværsnit.' },
    { id: 'ko_gas', lag: 'tryk', navn: 'Varm gas', def: 'Den varme gas varmer røret op, så det udvider sig. Farven viser, hvor varmt røret er.' },
    { id: 'ko_dl', lag: 'tryk', navn: 'Termisk udvidelse', symbol: 'ΔL', enhed: 'mm', def: 'Rørets længde gange udvidelseskoefficienten gange temperaturstigningen. Begge rørstykker vokser ind mod kompensatoren.' },
    { id: 'ko_ax', lag: 'effekt', navn: 'Aksial bevægelse', symbol: 'δ', enhed: 'mm', def: 'Den samlede sammentrykning og udtrækning, bælgen kan tage; modellen viser sammentrykningen, når røret bliver varmt. Lateral og vinkelbevægelse er alternativer, der ikke må lægges oven i.' },
    { id: 'ko_c', lag: 'effekt', navn: 'Fjederstivhed', symbol: 'C_δ', enhed: 'N/mm', def: 'Kraften pr. millimeter, bælgen trykkes sammen. Den kraft skal fikspunkterne tage.' },
    { id: 'ko_A', lag: 'effekt', navn: 'Effektivt tværsnit', symbol: 'A', enhed: 'cm²', def: 'Trykket i røret gange bælgens effektive tværsnit giver en kraft, der vil trække kompensatoren ud. Den skal også tages af fikspunkterne.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 160; // 1 enhed = 160 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.4, metalness: 0.5, side: T.DoubleSide, clippingPlanes: snit, ...ekstra });
    const rustfri = mat(0xd3d8de, { metalness: 0.8, roughness: 0.22 });
    const rustfri2 = mat(0xb9c0c8, { metalness: 0.8, roughness: 0.28 });
    const sortStål = mat(0x4a4f55, { metalness: 0.55, roughness: 0.45 });
    const rørMat = mat(0x4a4f55, { metalness: 0.55, roughness: 0.45 }); // skifter farve med temperaturen
    const svejs = mat(0x6e5a3e, { metalness: 0.5, roughness: 0.6 });
    const bjælke = mat(0x3d6f9e, { metalness: 0.3, roughness: 0.55 });
    const gruppe = new T.Group();

    // Drejet om rørets akse (x): profil [r, x]
    const omX = (profil: [number, number][], m: THREE.Material, far: THREE.Object3D = gruppe, seg = 72) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.add(drej(T, mmP(profil), m, { segmenter: seg }));
      far.add(g);
      return g;
    };
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), m);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      far.add(me);
      return me;
    };

    const ry = D_RØR / 2;
    const ri = ry - S_RØR;
    const rBund = ry + 1.2; // bælgens bund ligger lige uden på svejseenderne
    const rTop = D_BÆLG / 2 - LAG * T_LAG; // yderste lag når bælgens ydre diameter
    // Bælgen: lag på lag af bølget plade, med en manchet i hver ende; den trykkes sammen langs x
    const bælg = new T.Group();
    gruppe.add(bælg);
    for (let lag = 0; lag < LAG; lag++) {
      const off = lag * T_LAG;
      const yder: [number, number][] = [];
      const n = N_BØLGER * 24;
      for (let i = 0; i <= n; i++) {
        const x = -L_BÆLG / 2 + (L_BÆLG * i) / n;
        const fase = (i / n) * N_BØLGER * 2 * Math.PI;
        const r = rBund + off + ((rTop - rBund) / 2) * (1 - Math.cos(fase));
        yder.push([r + T_LAG, x]);
      }
      const inder = yder.map(([r, x]) => [r - T_LAG, x] as [number, number]).reverse();
      omX([[rBund + off, -L_BÆLG / 2 - 14], [rBund + off + T_LAG, -L_BÆLG / 2 - 14], ...yder, [rBund + off + T_LAG, L_BÆLG / 2 + 14], [rBund + off, L_BÆLG / 2 + 14], ...inder], lag === 0 ? rustfri : rustfri2, bælg);
    }

    // Svejseenderne, rørene, svejsesømmene og ledeøret; de to halvdele flyttes ind mod midten, når røret vokser
    const venstre = new T.Group();
    const højre = new T.Group();
    gruppe.add(venstre, højre);
    for (const [g, s] of [[venstre, -1], [højre, 1]] as const) {
      const x0 = s * (L_BÆLG / 2 - 10);
      const x1 = s * (L0 / 2);
      omX([[ri, Math.min(x0, x1)], [ry, Math.min(x0, x1)], [ry, Math.max(x0, x1)], [ri, Math.max(x0, x1)]], rørMat, g); // svejseende
      const xm = s * (L_BÆLG / 2 + 14);
      omX([[ry, Math.min(xm - 3 * s, xm + 3 * s)], [rBund + LAG * T_LAG + 2, Math.min(xm - 3 * s, xm + 3 * s)], [rBund + LAG * T_LAG + 2, Math.max(xm - 3 * s, xm + 3 * s)], [ry, Math.max(xm - 3 * s, xm + 3 * s)]], svejs, g); // sømmen mellem manchet og ende
      omX([[ry, x1 - 3], [ry + 2.5, x1 - 3], [ry + 2.5, x1 + 3], [ry, x1 + 3]], svejs, g); // rundsømmen
    }
    omX([[ri - 6, -L0 / 2 + 8], [ri - 2, -L0 / 2 + 8], [ri - 2, L_BÆLG / 2 + 25], [ri - 6, L_BÆLG / 2 + 25]], rustfri, venstre); // ledeøret, fast i indløbsenden og frit forbi bælgen
    // Rørene fra fikspunkterne ind til svejseenderne; de står fast ved fikspunktet og vokser ind mod kompensatoren
    const lRør = X_FIKS - L0 / 2;
    const rør: THREE.Group[] = [];
    for (const s of [-1, 1]) {
      const g = new T.Group();
      g.position.x = mm(s * X_FIKS);
      gruppe.add(g);
      omX(s < 0 ? [[ri, 0], [ry, 0], [ry, lRør], [ri, lRør]] : [[ri, -lRør], [ry, -lRør], [ry, 0], [ri, 0]], rørMat, g);
      rør.push(g);
    }
    omX([[ri - 6, -L0 / 2], [ri, -L0 / 2], [ri, -L0 / 2 + 8], [ri - 6, -L0 / 2 + 8]], svejs, venstre);

    // Underlag, styr og fikspunkter
    const yBund = -ry - 60;
    kasse(-X_FIKS - 80, X_FIKS + 80, yBund - 40, yBund, -120, 120, bjælke);
    for (const s of [-1, 1]) {
      // Styr: en bøjle omkring røret med glideflader, så røret kan glide på langs
      const xs = s * X_STYR;
      kasse(xs - 40, xs + 40, yBund, -ry - 1, -90, 90, sortStål);
      const bøjle = omX([[ry + 1, xs - 30], [ry + 13, xs - 30], [ry + 13, xs + 30], [ry + 1, xs + 30]], mat(0x8d949b, { metalness: 0.5 })); // med en lille glidespalte
      void bøjle;
      // Fikspunkt: en kraftig konsol svejst fast til røret
      const xf = s * X_FIKS;
      kasse(xf - 30, xf + 30, yBund, ry + 40, -150, -ry - 2, sortStål);
      kasse(xf - 30, xf + 30, yBund, -ry, -ry, ry, sortStål);
      omX([[ry, xf - 30], [ry + 14, xf - 30], [ry + 14, xf + 30], [ry, xf + 30]], sortStål);
    }

    // Den varme gas (laget "tryk"), og rørets farve, der følger temperaturen
    const P = (pkt: [number, number, number][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const gas = strømbånd(T, [-60, 0, 60].map((y) => P([[-X_FIKS, y, -30], [0, y, -30], [X_FIKS, y, -30]])), {
      start: 0xffa040, slut: 0xd8532c, radius: mm(5), fart: 0.8, antal: 6, opacitet: 0.85,
    });
    gruppe.add(gas.gruppe);
    const kold = new T.Color(0x4a4f55);
    const varm = new T.Color(0x9a4b2c);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    const ankerVenstre = p(0, 0, 0);
    const ankerLedeør = p(0, 0, 0);
    const ankerRør = p(0, 0, 0);
    const ankerDL = p(0, 0, 0);
    const xToppe = [-48.125, 6.875, 48.125]; // bølgetoppe
    const toppe = xToppe.map((x) => p(x, rTop + LAG * T_LAG, 0));
    const stil = (t: number) => {
      // Røret varmes op og køles af; hver halvdel vokser ind mod kompensatoren, og bælgen trykkes sammen
      const varme = 0.5 - 0.5 * Math.cos(0.45 * t);
      const tryk = (AX / 2) * varme;
      venstre.position.x = mm(tryk / 2);
      højre.position.x = mm(-tryk / 2);
      bælg.scale.x = (L_BÆLG + 28 - tryk) / (L_BÆLG + 28);
      for (const g of rør) g.scale.x = (lRør + tryk / 2) / lRør;
      rørMat.color.copy(kold).lerp(varm, varme * 0.6);
      ankerVenstre.set(mm(-L0 / 2 + tryk / 2), mm(ry), 0);
      xToppe.forEach((x, i) => (toppe[i].x = mm(x * bælg.scale.x)));
      ankerLedeør.set(mm(-20 + tryk / 2), mm(ri - 4), 0);
      ankerRør.set(mm(-X_FIKS + (lRør + tryk / 2) / 2), mm(ry), 0);
      ankerDL.set(mm(X_FIKS - (lRør + tryk / 2) / 2), mm(ry), 0);
    };
    stil(0);
    return {
      gruppe,
      ankre: {
        ko_baelg: toppe[1],
        ko_ende: ankerVenstre,
        ko_ledeoer: ankerLedeør,
        ko_roer: ankerRør,
        ko_styr: p(X_STYR, ry + 13, 0),
        ko_fiks: p(X_FIKS, ry + 40, -130),
        ko_gas: p(-450, 0, -30),
        ko_dl: ankerDL,
        ko_ax: toppe[2],
        ko_c: toppe[0],
        ko_A: p(0, 0, -rBund),
      },
      lagObjekter: { tryk: [gas.gruppe] },
      kamera: { position: [1.5, 1.5, 4.8], mål: [0, -0.05, -0.3] },
      opdater(t) {
        stil(t);
        gas.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(-X_FIKS - 30, 0, 0), retning: new T.Vector3(-1, 0, 0), dn: 200 },
        ud: { punkt: p(X_FIKS + 30, 0, 0), retning: new T.Vector3(1, 0, 0), dn: 200 },
      },
    };
  },
};

// Patronfilter til støv (Donaldson Downflo Evolution DFE 2-4 med påhængt støvspand), tegnet efter Donaldsons tekniske
// datablad DOC-AM04642-01 rev 06: målskemaet for DFE 2-4 (bredde, samlet højde, husets højde, tragtens højde, frihøjden
// under tragten og dybden), skemaerne for indløbskammeret (indløb NW200), renluftkammerets udløbsflange og tragten,
// modeloversigten (antal patroner og ventiler, filterareal, vægt), rensningen (pulsinterval, trykluftforbrug og
// trykluftbeholderens tryk) og tegningerne af opbygningen. Patronernes trekantede form, mål og åbne ender er fra
// Donaldsons reservedelsblad F119568-AU. Patronernes placering, renluftkammerets højde, trykluftbeholderen, ventilerne
// og blæserørene er antaget efter tegningerne.
// x er bredden, y er op (y = 0 er gulvet), z er dybden med forsiden mod +z. Alt til højre for aksen gennem den højre
// søjle patroner (x > X_SNIT) er skåret væk.
import type * as THREE from 'three';
import { drej, modUret, strømbånd } from './dele';
import type { Komponent, Model } from './typer';

// Fra målskemaet og skemaerne (DFE 2-4, påhængt støvspand). Mål i mm.
const A = 1225; // samlet bredde over benene
const E = 400; // frihøjde under tragten
const D_TRAGT = 623; // tragtens højde
const C_HUS = 1143; // husets højde
const B_HUS = 965; // husets og indløbskammerets bredde
const DYBDE = 1073; // husets og tragtens dybde
const H_IND = 343; // indløbskammerets højde
const DYBDE_IND = 419; // indløbskammerets dybde
const X_IND = 182; // indløbets midte over indløbskammerets bund
const R_IND = 100; // indløb NW200
const TRAGT_BUND = 360; // tragtens flange
const DYBDE_REN = 616; // udløbsflangens dybde = renluftkammerets dybde
const BREDDE_REN = 1010; // udløbsflangens længde
const ÅBNING_UD: [number, number] = [528, 914]; // udløbsåbningen
const L_PATRON = 660;
const PATRON = 349; // patronens trekantede tværsnit
// Antaget efter tegningerne
const X_SNIT = 241; // aksen i den højre søjle
const RÆKKER = [1353, 1813]; // patronernes akser
const SØJLER = [-241, 241];
const PULS = 3; // sekunder mellem stødene i modellen (databladet angiver et længere interval)

export const patronfilter: Komponent = {
  id: 'patronfilter',
  titel: 'Patronfilter',
  beskrivelse: 'Patronfilter til støv, skåret op gennem den højre søjle af patroner. Den støvholdige luft kommer ind foroven, strømmer ned forbi de liggende patroner og går gennem det foldede medie ind i dem. Den rene luft løber ud gennem patronernes åbne ende til renluftkammeret. Et kort stød af trykluft baglæns ind i én patron ad gangen blæser støvet af, så det falder ned i tragten og støvspanden.',
  fag: 'Miljøteknik og renseanlæg',
  kilde: {
    titel: 'Technical Datasheet, Downflo Evolution Dust Collectors',
    udgiver: 'Donaldson',
    udgave: 'DOC-AM04642-01 rev 06, 1220',
    url: 'https://www.donaldson.com/content/dam/donaldson/dust-fume-mist/literature/emea/equipment/dust-collectors/cartridge/downflo-evolution/data-sheet/eng/Downflo-Evolution-Technical-Datasheet.pdf',
    model: 'DFE 2-4 med påhængt støvspand',
    maal: [
      'Samlet bredde, højden til husets top, husets højde, tragtens højde, frihøjden under tragten og dybden (målskemaet)',
      'Indløbskammerets mål og indløbets placering, renluftkammerets udløbsflange og åbning og tragtens mål og flange (skemaerne for indløb, udløb og tragt)',
      'Antal patroner og ventiler, filterarealet, vægten, pulsintervallet, trykluftforbruget og trykluftbeholderens tryk (modeloversigten og rensningen)',
      'Patronens trekantede form, mål og åbne ender (bilaget)',
    ],
    antaget: [
      'Patronernes placering i huset, renluftkammerets højde, trykluftbeholderen, ventilernes type, blæserørene, dækslerne, ågene og støvspanden er antaget efter tegningerne; patronens forreste åbne ende er lukket af en endeplade på åget',
      'Folderne er tegnet færre og grovere, end de er, og tværsnittet som en trekant med afrundede hjørner',
      'Udløbets runde flange er et af databladets tilvalg',
      'Stødene kommer oftere end med databladets pulsinterval',
    ],
    stykliste: 'Tegningerne og skemaerne i databladet',
    bilag: [
      {
        titel: 'Replacement Cartridge Filters and Spare Parts for Downflo DFO & DFE Cartridge Dust Collectors',
        udgiver: 'Donaldson',
        udgave: 'F119568-AU',
        url: 'https://www.donaldson.com/content/dam/donaldson/dust-fume-mist/literature/australasia/filters-parts/cartridge/f119568-au/Replacement-Cartridge-Filters-and-Spare-Parts-for-Downflo-DFO-DFE-Cartridge-Dust-Collectors.pdf',
        brugtTil: 'Patronens trekantede form, mål og åbne ender',
      },
    ],
  },
  dele: [
    { navn: 'Indløbskammer med indløb', label: 'pf_indloeb' },
    { navn: 'Hus', label: 'pf_hus' },
    { navn: 'Filterpatroner', label: 'pf_patron' },
    { navn: 'Adgangsdæksler', label: 'pf_daeksel' },
    { navn: 'Skillevæg', label: 'pf_skillevaeg' },
    { navn: 'Renluftkammer', label: 'pf_renluft' },
    { navn: 'Udløb', label: 'pf_udloeb' },
    { navn: 'Trykluftbeholder', label: 'pf_beholder' },
    { navn: 'Membranventiler', label: 'pf_ventil' },
    { navn: 'Blæserør', label: 'pf_blaeseroer' },
    { navn: 'Tragt', label: 'pf_tragt' },
    { navn: 'Støvspand', label: 'pf_spand' },
    { navn: 'Stel', label: 'pf_stel' },
  ],
  labels: [
    { id: 'pf_indloeb', lag: 'dele', gruppe: 'Hus og patroner', navn: 'Indløb', def: 'Den støvholdige luft kommer ind i kammeret foroven og strømmer nedad forbi patronerne, samme vej som støvet falder.' },
    { id: 'pf_hus', lag: 'dele', gruppe: 'Hus og patroner', navn: 'Hus', def: 'Huset er den snavsede side. Luften fordeles om patronerne, og støvet sætter sig på deres yderside.' },
    { id: 'pf_patron', lag: 'dele', gruppe: 'Hus og patroner', navn: 'Filterpatron', def: 'Patronen er et foldet filtermedie om en perforeret kerne. Luften går udefra og ind gennem mediet, og den rene luft løber ud gennem den åbne ende.' },
    { id: 'pf_daeksel', lag: 'dele', gruppe: 'Hus og patroner', navn: 'Adgangsdæksel', def: 'Patronerne skiftes udefra gennem dækslerne på forsiden. Et åg fra dækslet holder patronen tæt mod skillevæggen.' },
    { id: 'pf_skillevaeg', lag: 'dele', gruppe: 'Hus og patroner', navn: 'Skillevæg', def: 'Skillevæggen adskiller den snavsede og den rene side. Patronernes åbne ender slutter tæt om hullerne i den.' },
    { id: 'pf_renluft', lag: 'dele', gruppe: 'Hus og patroner', navn: 'Renluftkammer', def: 'Den rene luft fra patronerne samles i kammeret bag skillevæggen.' },
    { id: 'pf_udloeb', lag: 'dele', gruppe: 'Hus og patroner', navn: 'Udløb', def: 'Den rene luft forlader filteret gennem udløbet i bunden af renluftkammeret og går videre til ventilatoren.' },
    { id: 'pf_beholder', lag: 'dele', gruppe: 'Rensning og støv', navn: 'Trykluftbeholder', def: 'Beholderen bag renluftkammeret holder trykluft klar til rensningen.' },
    { id: 'pf_ventil', lag: 'dele', gruppe: 'Rensning og støv', navn: 'Membranventil', def: 'Hver patron har sin egen ventil. Styringen åbner én ventil ad gangen i et kort øjeblik.' },
    { id: 'pf_blaeseroer', lag: 'dele', gruppe: 'Rensning og støv', navn: 'Blæserør', def: 'Røret sender trykluftstødet ind i patronens åbne ende, så luften går den modsatte vej gennem mediet og slår støvlaget af.' },
    { id: 'pf_tragt', lag: 'dele', gruppe: 'Rensning og støv', navn: 'Tragt', def: 'Støvet, der slås af patronerne, falder ned i tragten og videre til støvspanden.' },
    { id: 'pf_spand', lag: 'dele', gruppe: 'Rensning og støv', navn: 'Støvspand', def: 'Spanden hænger under tragten og tømmes, når den er fuld.' },
    { id: 'pf_stel', lag: 'dele', gruppe: 'Rensning og støv', navn: 'Stel', def: 'Benene med krydsafstivning bærer filteret, så der er plads til spanden under tragten.' },
    { id: 'pf_snavset', lag: 'tryk', navn: 'Snavset luft', def: 'Luften med støv fra processen kommer ind foroven.' },
    { id: 'pf_ren', lag: 'tryk', navn: 'Ren luft', def: 'Luften er renset for støv, når den har passeret mediet, og går ud forneden bagtil.' },
    { id: 'pf_puls', lag: 'tryk', navn: 'Trykluftstød', def: 'Et kort stød af trykluft blæses baglæns ind i én patron ad gangen, mens filteret er i drift.' },
    { id: 'pf_areal', lag: 'effekt', navn: 'Filterareal', symbol: 'A', enhed: 'm²', def: 'Det samlede areal af det foldede medie. Jo større areal, jo langsommere går luften gennem mediet, og jo mindre er trykfaldet.' },
    { id: 'pf_dp', lag: 'effekt', navn: 'Trykfald', symbol: 'Δp', enhed: 'Pa', def: 'Trykfaldet over patronerne stiger, når støvlaget vokser, og falder en del igen, når patronerne er renset.' },
    { id: 'pf_interval', lag: 'effekt', navn: 'Pulsinterval', symbol: 't', enhed: 's', def: 'Tiden mellem to stød. Databladet angiver den indstilling, styringen leveres med.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 400; // 1 enhed = 400 mm
    const snit = [new T.Plane(new T.Vector3(-1, 0, 0), mm(X_SNIT))];
    const std = (farve: number, metal = 0.3, ru = 0.5, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, metalness: metal, roughness: ru, side: T.DoubleSide, clippingPlanes: snit, ...ekstra });
    const hel = (farve: number, metal = 0.3, ru = 0.5) => new T.MeshStandardMaterial({ color: farve, metalness: metal, roughness: ru, side: T.DoubleSide });
    const plade = std(0xb9c0c8, 0.35, 0.5);
    const lys = std(0xd6dbe0, 0.3, 0.5);
    const medie = std(0xe9e2cf, 0, 0.85);
    const endeMetal = std(0x7d8792, 0.5, 0.4);
    const sort = std(0x2c3036, 0.2, 0.6);
    const blå = std(0x2f5f9e, 0.3, 0.45);
    const stålHel = hel(0x8e98a3, 0.5, 0.45);
    const gruppe = new T.Group();
    const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), mat);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      gruppe.add(me);
      return me;
    };
    const cyl = (r: number, a: THREE.Vector3, b: THREE.Vector3, mat: THREE.Material, seg = 16) => {
      const me = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), mm(a.distanceTo(b)), seg), mat);
      me.position.copy(a.clone().add(b).multiplyScalar(mm(0.5)));
      me.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      gruppe.add(me);
      return me;
    };
    // Plade i xy-planet med huller, lagt fra z0 til z1
    const pladeZ = (ydre: [number, number][], huller: [number, number][][], z0: number, z1: number, mat: THREE.Material) => {
      const f = new T.Shape(ydre.map(([x, y]) => new T.Vector2(mm(x), mm(y))));
      for (const h of huller) f.holes.push(new T.Path(h.map(([x, y]) => new T.Vector2(mm(x), mm(y)))));
      const g = new T.ExtrudeGeometry(modUret(T, f, 12), { depth: mm(z1 - z0), bevelEnabled: false });
      g.translate(0, 0, mm(z0));
      const me = new T.Mesh(g, mat);
      gruppe.add(me);
      return me;
    };
    const rekt = (x0: number, x1: number, y0: number, y1: number): [number, number][] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    const cirkel = (cx: number, cy: number, r: number, n = 40): [number, number][] =>
      Array.from({ length: n }, (_, i) => [cx + r * Math.cos((-2 * Math.PI * i) / n), cy + r * Math.sin((-2 * Math.PI * i) / n)] as [number, number]);

    // Patronens trekantede tværsnit: en trekant med afrundede hjørner, jævnt fordelte punkter mod uret med normaler
    const RC = 100;
    const RT = (PATRON - 2 * RC) / Math.sqrt(3);
    const trekant = (rc: number, n: number, cx = 0, cy = 0) => {
      const tæt: [number, number][] = [];
      for (let k = 0; k < 3; k++) {
        const a = Math.PI / 2 + (2 * Math.PI * k) / 3;
        const [hx, hy] = [RT * Math.cos(a), RT * Math.sin(a)];
        for (let i = 0; i <= 30; i++) {
          const b = a - Math.PI / 3 + ((2 * Math.PI) / 3) * (i / 30);
          tæt.push([hx + rc * Math.cos(b), hy + rc * Math.sin(b)]);
        }
      }
      const længder = [0];
      for (let i = 1; i <= tæt.length; i++) {
        const [a, b] = [tæt[i - 1], tæt[i % tæt.length]];
        længder.push(længder[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
      }
      const L = længder[længder.length - 1];
      const pkt: [number, number][] = [];
      let j = 0;
      for (let i = 0; i < n; i++) {
        const s = (L * i) / n;
        while (længder[j + 1] < s) j++;
        const [a, b] = [tæt[j], tæt[(j + 1) % tæt.length]];
        const f = (s - længder[j]) / (længder[j + 1] - længder[j] || 1);
        pkt.push([a[0] + f * (b[0] - a[0]), a[1] + f * (b[1] - a[1])]);
      }
      const normaler = pkt.map((_, i) => {
        const [a, b] = [pkt[(i - 1 + n) % n], pkt[(i + 1) % n]];
        const [tx, ty] = [b[0] - a[0], b[1] - a[1]];
        const l = Math.hypot(tx, ty) || 1;
        return [ty / l, -tx / l] as [number, number];
      });
      return { pkt: pkt.map(([x, y]) => [x + cx, y + cy] as [number, number]), normaler };
    };
    const N_FOLD = 84;
    const FOLD = 34;
    const KERNE = 48; // fra yderkanten ind til kernen
    const patronGeo = (() => {
      const { pkt, normaler } = trekant(RC, N_FOLD * 8);
      const fold = pkt.map(([x, y], i) => {
        const fase = ((i * N_FOLD) / pkt.length) % 1;
        const tri = 1 - 4 * Math.abs(fase - 0.5);
        const ind = (FOLD * (1 + tri)) / 2;
        return [x - normaler[i][0] * ind, y - normaler[i][1] * ind] as [number, number];
      });
      const kerne = trekant(RC - KERNE, 96).pkt.reverse();
      const f = new T.Shape(fold.map(([x, y]) => new T.Vector2(mm(x), mm(y))));
      f.holes.push(new T.Path(kerne.map(([x, y]) => new T.Vector2(mm(x), mm(y)))));
      return new T.ExtrudeGeometry(f, { depth: mm(L_PATRON - 24), bevelEnabled: false });
    })();
    const endeGeo = (() => {
      const f = new T.Shape(trekant(RC + 3, 120).pkt.map(([x, y]) => new T.Vector2(mm(x), mm(y))));
      f.holes.push(new T.Path(trekant(RC - KERNE, 96).pkt.reverse().map(([x, y]) => new T.Vector2(mm(x), mm(y)))));
      return new T.ExtrudeGeometry(f, { depth: mm(12), bevelEnabled: false });
    })();
    const frontGeo = new T.ExtrudeGeometry(new T.Shape(trekant(RC + 3, 120).pkt.map(([x, y]) => new T.Vector2(mm(x), mm(y)))), { depth: mm(12), bevelEnabled: false });

    // Huset: venstre side, top bag indløbskammeret, forside og skillevæggen med hullerne til patronerne
    const Y_HUS0 = E + D_TRAGT;
    const Y_HUS1 = Y_HUS0 + C_HUS;
    const hx = B_HUS / 2;
    const hz = DYBDE / 2;
    const Z_IND0 = hz - DYBDE_IND;
    kasse(-hx, -hx + 6, Y_HUS0, Y_HUS1, -hz, hz, plade);
    kasse(-hx, hx, Y_HUS1 - 6, Y_HUS1, -hz, Z_IND0, plade);
    kasse(-hx, hx, Y_HUS0, Y_HUS1, hz - 6, hz, plade);
    const Z_PLADE = -hz; // skillevæggens forside
    pladeZ(rekt(-BREDDE_REN / 2, BREDDE_REN / 2, Y_HUS0, Y_HUS1), SØJLER.flatMap((x) => RÆKKER.map((y) => trekant(RC - KERNE, 96, x, y).pkt.reverse())), Z_PLADE - 6, Z_PLADE, lys);
    // Indløbskammeret med indløbet på forsiden
    const Y_IND0 = Y_HUS1;
    const Y_IND1 = Y_HUS1 + H_IND;
    const Y_INDLØB = Y_IND0 + X_IND;
    pladeZ(rekt(-hx, hx, Y_IND0, Y_IND1), [cirkel(0, Y_INDLØB, R_IND)], hz - 6, hz, plade);
    kasse(-hx, hx, Y_IND1 - 6, Y_IND1, Z_IND0, hz, plade);
    kasse(-hx, -hx + 6, Y_IND0, Y_IND1, Z_IND0, hz, plade);
    kasse(-hx, hx, Y_IND0, Y_IND1, Z_IND0, Z_IND0 + 6, plade);
    const studs = drej(T, [[R_IND, hz], [R_IND + 6, hz], [R_IND + 6, hz + 54], [R_IND + 50, hz + 54], [R_IND + 50, hz + 66], [R_IND, hz + 66]].map(([r, z]) => [mm(r), mm(z)] as [number, number]), plade);
    studs.position.y = mm(Y_INDLØB);
    gruppe.add(studs);
    // Renluftkammeret bag skillevæggen med udløbet i bunden
    const Z_REN1 = Z_PLADE - 6;
    const Z_REN0 = Z_REN1 - DYBDE_REN;
    const hb = BREDDE_REN / 2;
    kasse(-hb, hb, Y_HUS0, Y_HUS1, Z_REN0, Z_REN0 + 6, plade);
    kasse(-hb, hb, Y_HUS1 - 6, Y_HUS1, Z_REN0, Z_REN1, plade);
    kasse(-hb, -hb + 6, Y_HUS0, Y_HUS1, Z_REN0, Z_REN1, plade);
    const zUd = (Z_REN0 + Z_REN1) / 2;
    const bund = new T.Shape(rekt(-hb, hb, Z_REN0, Z_REN1).map(([x, z]) => new T.Vector2(mm(x), mm(-z))));
    bund.holes.push(new T.Path(rekt(-ÅBNING_UD[1] / 2, ÅBNING_UD[1] / 2, zUd - ÅBNING_UD[0] / 2, zUd + ÅBNING_UD[0] / 2).reverse().map(([x, z]) => new T.Vector2(mm(x), mm(-z)))));
    const bundGeo = new T.ExtrudeGeometry(modUret(T, bund, 12), { depth: mm(6), bevelEnabled: false });
    bundGeo.rotateX(-Math.PI / 2);
    const bundMesh = new T.Mesh(bundGeo, plade);
    bundMesh.position.y = mm(Y_HUS0);
    gruppe.add(bundMesh);
    // Kanalen ud fra udløbet (kort stykke)
    const [ux, uz] = [ÅBNING_UD[1] / 2, ÅBNING_UD[0] / 2];
    kasse(-ux, ux, Y_HUS0 - 180, Y_HUS0, zUd - uz - 6, zUd - uz, plade);
    kasse(-ux, ux, Y_HUS0 - 180, Y_HUS0, zUd + uz, zUd + uz + 6, plade);
    kasse(-ux - 6, -ux, Y_HUS0 - 180, Y_HUS0, zUd - uz - 6, zUd + uz + 6, plade);

    // Patronerne med endestykker, åg og dæksler på forsiden
    const zP0 = Z_PLADE;
    const zP1 = Z_PLADE + L_PATRON;
    for (const x of SØJLER) {
      for (const y of RÆKKER) {
        const ende0 = new T.Mesh(endeGeo, endeMetal);
        ende0.position.set(mm(x), mm(y), mm(zP0));
        const p = new T.Mesh(patronGeo, medie);
        p.position.set(mm(x), mm(y), mm(zP0 + 12));
        const ende1 = new T.Mesh(frontGeo, endeMetal);
        ende1.position.set(mm(x), mm(y), mm(zP1 - 12));
        gruppe.add(ende0, p, ende1);
        cyl(22, v(x, y, zP1), v(x, y, hz - 6), endeMetal, 16);
        cyl(190, v(x, y, hz), v(x, y, hz + 24), blå, 40);
        cyl(32, v(x, y, hz + 24), v(x, y, hz + 70), sort, 20);
      }
    }

    // Tragten (fire skrå plader) med flange, støvspanden under den og stellet
    const tragtGeo = new T.BufferGeometry();
    const tb = TRAGT_BUND / 2;
    const hjørner = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ];
    const pos: number[] = [];
    for (let i = 0; i < 4; i++) {
      const [a, b] = [hjørner[i], hjørner[(i + 1) % 4]];
      const q = [
        [a[0] * tb, E, a[1] * tb],
        [b[0] * tb, E, b[1] * tb],
        [b[0] * hx, Y_HUS0, b[1] * hz],
        [a[0] * hx, Y_HUS0, a[1] * hz],
      ].map(([x, y, z]) => [mm(x), mm(y), mm(z)]);
      pos.push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]);
    }
    tragtGeo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    tragtGeo.computeVertexNormals();
    const tragt = new T.Mesh(tragtGeo, plade);
    tragt.userData.åben = true;
    gruppe.add(tragt);
    const flange = new T.Shape(rekt(-tb - 40, tb + 40, -tb - 40, tb + 40).map(([x, z]) => new T.Vector2(mm(x), mm(z))));
    flange.holes.push(new T.Path(rekt(-tb, tb, -tb, tb).reverse().map(([x, z]) => new T.Vector2(mm(x), mm(z)))));
    const flangeGeo = new T.ExtrudeGeometry(modUret(T, flange, 4), { depth: mm(12), bevelEnabled: false });
    flangeGeo.rotateX(Math.PI / 2);
    const flangeMesh = new T.Mesh(flangeGeo, plade);
    flangeMesh.position.y = mm(E + 12);
    gruppe.add(flangeMesh);
    cyl(150, v(0, E - 22, 0), v(0, E, 0), sort, 32);
    cyl(175, v(0, 90, 0), v(0, E - 22, 0), std(0x5d6a78, 0.4, 0.5), 40);
    const ben = (sx: number, sz: number, y: number) => v(sx * (A / 2 - 30 - ((A / 2 - 30 - hx) * y) / Y_HUS0), y, sz * hz);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        cyl(30, ben(sx, sz, 0), ben(sx, sz, Y_HUS0), stålHel, 10);
        const fod = new T.Mesh(new T.BoxGeometry(mm(160), mm(10), mm(160)), stålHel);
        fod.position.copy(ben(sx, sz, 5).multiplyScalar(mm(1)));
        gruppe.add(fod);
      }
    }
    for (const sz of [-1, 1]) {
      cyl(14, ben(-1, sz, 120), ben(1, sz, 880), stålHel, 8);
      cyl(14, ben(-1, sz, 880), ben(1, sz, 120), stålHel, 8);
    }
    cyl(14, ben(-1, -1, 120), ben(-1, 1, 880), stålHel, 8);
    cyl(14, ben(-1, -1, 880), ben(-1, 1, 120), stålHel, 8);

    // Rensningen: en trykluftbeholder bag hver søjle, en membranventil og et blæserør til hver patron
    const Z_BEH = Z_REN0 - 110;
    for (const x of SØJLER) {
      const lod = new T.Group();
      lod.rotation.x = -Math.PI / 2;
      lod.position.set(mm(x), 0, mm(Z_BEH));
      lod.add(drej(T, [[0, 1150], [70, 1150], [70, 2050], [0, 2050], [0, 2044], [64, 2044], [64, 1156], [0, 1156]].map(([r, y]) => [mm(r), mm(y)] as [number, number]), blå, x === X_SNIT ? { kile: [-Math.PI / 2, Math.PI / 2] } : {}));
      gruppe.add(lod);
      for (const y of RÆKKER) {
        kasse(x - 55, x + 55, y - 55, y + 55, Z_REN0 - 40, Z_REN0, sort);
        cyl(55, v(x, y + 55, Z_REN0 - 20), v(x, y + 85, Z_REN0 - 20), sort, 24);
        cyl(24, v(x, y, Z_BEH + 60), v(x, y, Z_REN0 - 40), sort, 16);
        const rør = drej(T, [[18, Z_REN0 - 6], [24, Z_REN0 - 6], [24, Z_PLADE - 70], [18, Z_PLADE - 70]].map(([r, z]) => [mm(r), mm(z)] as [number, number]), endeMetal, x === X_SNIT ? { kile: [-Math.PI / 2, Math.PI / 2] } : {});
        rør.position.set(mm(x), mm(y), 0);
        gruppe.add(rør);
      }
    }

    // Strømmene (laget "tryk"): den snavsede luft ind og ned, gennem mediet ind i patronen og ud bagtil
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const xF = X_SNIT + 12;
    const [yR1, yR2] = RÆKKER;
    const luft = strømbånd(
      T,
      [
        P([[xF, Y_INDLØB, 820], [xF, Y_INDLØB, 560], [xF, 2300, 360], [xF, 2110, 230], [xF, 2010, 40], [xF, 1975, -150], [xF, 1870, -230], [xF, yR2, -300], [xF, yR2, -480], [xF, yR2, -640], [xF, 1700, -800], [xF, 1300, zUd], [xF, Y_HUS0, zUd], [xF, Y_HUS0 - 260, zUd]]),
        P([[xF, Y_INDLØB, 820], [xF, Y_INDLØB, 560], [xF, 2280, 420], [xF, 2050, 300], [xF, 1700, 250], [xF, 1540, 160], [xF, 1500, -60], [xF, 1430, -170], [xF, yR1, -260], [xF, yR1, -480], [xF, yR1, -640], [xF, 1250, -780], [xF, 1100, zUd + 60], [xF, Y_HUS0 - 260, zUd + 60]]),
      ],
      { start: 0x9a7048, midt: 0xb4a58e, slut: 0x6fbaf0, midtVed: 0.45, radius: mm(16), fart: 0.25, antal: 9, opacitet: 0.85 },
    );
    // Trykluftstødet: en lys kegle fra blæserøret ind i patronen, og støv, der falder ned i tragten
    const stødMat = new T.MeshBasicMaterial({ color: 0xd6f4ff, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide });
    const stødGeo = new T.CylinderGeometry(mm(120), mm(20), mm(Z_PLADE + 560 - (Z_PLADE - 70)), 24, 1, true);
    stødGeo.rotateX(Math.PI / 2);
    const stød = new T.Mesh(stødGeo, stødMat);
    const N_STØV = 90;
    const støv = new T.InstancedMesh(new T.IcosahedronGeometry(mm(9), 0), new T.MeshStandardMaterial({ color: 0x7a5c3c, roughness: 0.9, clippingPlanes: snit }), N_STØV);
    støv.userData.åben = true;
    let frø = 11;
    const tilfældig = () => ((frø = (frø * 16807) % 2147483647) - 1) / 2147483646;
    const korn = Array.from({ length: N_STØV }, () => ({ vinkel: tilfældig() * 2 * Math.PI, z: zP0 + 40 + tilfældig() * (L_PATRON - 80), fart: 150 + tilfældig() * 250, forsink: tilfældig() * 0.25 }));
    const d = new T.Object3D();
    const halvTragt = (y: number) => [tb + ((hx - tb) * (y - E)) / D_TRAGT, tb + ((hz - tb) * (y - E)) / D_TRAGT];
    const strømLag = new T.Group();
    strømLag.add(luft.gruppe, stød, støv);
    gruppe.add(strømLag);
    const ankerPuls = v(0, 0, 0);

    const stil = (t: number) => {
      const n = Math.floor(t / PULS);
      const τ = t - n * PULS;
      const k = ((n % 4) + 4) % 4;
      const [x, y] = [SØJLER[k % 2 === 0 ? 1 : 0], RÆKKER[k < 2 ? 1 : 0]];
      stød.position.set(mm(x), mm(y), mm((Z_PLADE - 70 + Z_PLADE + 560) / 2));
      stødMat.opacity = τ < 0.5 ? 0.75 * (1 - τ / 0.5) : 0;
      ankerPuls.set(mm(x), mm(y), mm(Z_PLADE + 150));
      const g = 1900;
      korn.forEach((c, i) => {
        const s = τ - c.forsink;
        if (s < 0 || s > 1.8) {
          d.scale.setScalar(0);
        } else {
          d.scale.setScalar(1);
          const [cx, cy] = [Math.cos(c.vinkel), Math.sin(c.vinkel)];
          let px = x + cx * (PATRON / 2 + c.fart * s * Math.exp(-2 * s));
          let py = y + cy * (PATRON / 2) - 0.5 * g * s * s;
          let pz = c.z;
          if (py < Y_HUS0) {
            const [ax, az] = halvTragt(Math.max(py, E));
            px = Math.max(-ax + 10, Math.min(ax - 10, (px / hx) * ax));
            pz = Math.max(-az + 10, Math.min(az - 10, (pz / hz) * az));
            py = Math.max(py, E + 15);
          }
          d.position.set(mm(px), mm(py), mm(pz));
        }
        d.updateMatrix();
        støv.setMatrixAt(i, d.matrix);
      });
      støv.instanceMatrix.needsUpdate = true;
    };
    stil(0);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        pf_indloeb: p(-60, Y_INDLØB + R_IND + 40, hz + 60),
        pf_hus: p(-hx + 6, 1600, 300),
        pf_patron: p(X_SNIT, yR2 + 160, -200),
        pf_daeksel: p(-241 - 120, yR1, hz + 24),
        pf_skillevaeg: p(0, 1590, Z_PLADE),
        pf_renluft: p(X_SNIT - 10, 2050, zUd),
        pf_udloeb: p(-ux, Y_HUS0 - 120, zUd),
        pf_beholder: p(X_SNIT, 1700, Z_BEH),
        pf_ventil: p(X_SNIT, yR2 + 85, Z_REN0 - 20),
        pf_blaeseroer: p(X_SNIT, yR1 + 24, Z_REN0 + 200),
        pf_tragt: p(-halvTragt(700)[0], 700, 0),
        pf_spand: p(0, 240, 175),
        pf_stel: ben(-1, 1, 500).multiplyScalar(mm(1)),
        pf_snavset: p(xF, Y_INDLØB, 760),
        pf_ren: p(xF, Y_HUS0 - 200, zUd),
        pf_puls: ankerPuls,
        pf_areal: p(X_SNIT, yR1 - 120, 0),
        pf_dp: p(xF, 1700, 250),
        pf_interval: p(X_SNIT, 1250, Z_BEH),
      },
      lagObjekter: { tryk: [strømLag] },
      kamera: { position: [9.4, 6.0, 3.6], mål: [0, 3.35, -0.8] },
      opdater(t) {
        stil(t);
        luft.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(0, Y_INDLØB, hz + 66), retning: new T.Vector3(0, 0, 1), dn: 200 },
        ud: { punkt: p(0, Y_HUS0 - 180, zUd), retning: new T.Vector3(0, -1, 0), dn: 355 },
      },
    };
  },
};

// Coriolis-masseflowmåler, Micro Motion F100 med DN 25 PN 40-flanger, tegnet efter Emersons tekniske datablad for
// F-serien (PS-001864 rev. G): to målerør med indvendig diameter og rørlængde fra tabellen over målerørene, og længden
// mellem flangerne fra tabellen over procestilslutningerne. Rørenes bue, huset, fordelerne, driveren, pickoffs og
// klemkassen er antaget: databladet viser dem ikke med mål. Det antagne står i kilde.antaget.
// Rørledningen ligger langs x (strømmen mod +x), y er op, og forsiden af huset (z > 0) er skåret væk.
import type * as THREE from 'three';
import { drej, elstrøm, materialer, modUret, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (F100)
const ID_ROER = 16; // målerørenes indvendige diameter
const L_ROER = 598; // målerørenes længde
const A = 544; // længden mellem flangerne, DN 25 PN 40 EN 1092-1 type B1 (kode 179)
// Flangen efter EN 1092-1, DN 25 PN 40
const FL = { D: 115, k: 85, huller: 4, d: 14, t: 18, rf: 68 };
// Antaget
const OD_ROER = 19; // ydre diameter (godstykkelse halvanden mm)
const Z_ROER = 22; // rørenes afstand fra midten (de ligger side om side)
const X_FORDEL = 195; // fordelerne, hvor rørene går ned
const R_KROP = 30; // kroppen mellem flangerne
// Rørets bane: skråt ben fra fordeleren ned til (±a, y) og en halvellipse med halvakserne a og b under ledningen.
// b findes ved halvering, så rørlængden (midterlinjen) bliver databladets L_ROER.
const rørLængde = (a: number, b: number, y: number) => {
  let l = 2 * Math.hypot(X_FORDEL - a, y + R_KROP - 4);
  let [px, py] = [-a, y];
  for (let i = 1; i <= 400; i++) {
    const v = Math.PI + (i / 400) * Math.PI;
    const [qx, qy] = [a * Math.cos(v), y + b * Math.sin(v)];
    l += Math.hypot(qx - px, qy - py);
    [px, py] = [qx, qy];
  }
  return l;
};
const BUE = (() => {
  const a = 170;
  const y = -80;
  let [lo, hi] = [50, 250];
  for (let k = 0; k < 40; k++) {
    const b = (lo + hi) / 2;
    if (rørLængde(a, b, y) < L_ROER) lo = b;
    else hi = b;
  }
  return { a, b: (lo + hi) / 2, y };
})();
const OMEGA = 2.4; // rad/s i afspilningen

export const coriolis: Komponent = {
  id: 'coriolis',
  titel: 'Coriolis-flowmåler',
  beskrivelse: 'Masseflowmåler med to buede målerør, skåret op. En driver får rørene til at svinge mod hinanden. Når der strømmer noget gennem rørene, vrider corioliskraften dem, så indløbs- og udløbsbenet svinger lidt forskudt i tid. Forskydningen er proportional med massestrømmen, og svingningsfrekvensen giver densiteten.',
  fag: 'Centrifugalpumper',
  kilde: {
    titel: 'F-Series Coriolis Flow and Density Meters, Technical Data Sheet',
    udgiver: 'Emerson (Micro Motion)',
    udgave: 'PS-001864, Rev G, June 2020',
    url: 'https://www.emerson.com/documents/automation/technical-data-sheet-micro-motion-f-series-coriolis-flow-density-meters-en-64822.pdf',
    model: 'F100 med svejseflanger DN 25 PN 40 (EN 1092-1, type B1)',
    maal: [
      'Antallet af målerør, deres indvendige diameter og længde (tabellen over målerørene)',
      'Længden mellem flangerne og vægten for størrelsen med flanger (tabellen over procestilslutningerne)',
      'Flangerne efter EN 1092-1 for DN og PN',
    ],
    antaget: [
      'Rørenes form som en bue under ledningen; dens dybde er regnet, så rørlængden passer med databladet',
      'Rørenes godstykkelse og afstand, fordelerne, knudepladerne, huset og klemkassen',
      'Driverens og pickoffs plads og form og temperaturføleren',
      'Svingningen og vridningen er overdrevet og langsom i afspilningen',
    ],
    stykliste: 'Databladets beskrivelse af sensoren med to målerør, procestilslutninger, hus og klemkasse; driver, pickoffs og temperaturføler som i alle coriolis-målere med to rør',
    bilag: [],
  },
  dele: [
    { navn: 'Målerør', label: 'cm_roer' },
    { navn: 'Fordelere', label: 'cm_fordeler' },
    { navn: 'Knudeplader', label: 'cm_knude' },
    { navn: 'Driver', label: 'cm_driver' },
    { navn: 'Pickoffs', label: 'cm_pickoff' },
    { navn: 'Temperaturføler', label: 'cm_rtd' },
    { navn: 'Hus', label: 'cm_hus' },
    { navn: 'Klemkasse', label: 'cm_klem' },
    { navn: 'Flanger', label: 'cm_flange' },
  ],
  labels: [
    { id: 'cm_roer', lag: 'dele', gruppe: 'Målerør', navn: 'Målerør', def: 'To ens rør, som væsken deler sig i. De svinger mod hinanden som en stemmegaffel, så ydre rystelser ophæver hinanden. Belægninger eller luftbobler i rørene giver fejl.' },
    { id: 'cm_fordeler', lag: 'dele', gruppe: 'Målerør', navn: 'Fordeler', def: 'Den ene fordeler deler strømmen ligeligt mellem de to rør, og den anden samler den igen.' },
    { id: 'cm_knude', lag: 'dele', gruppe: 'Målerør', navn: 'Knudeplader', def: 'Plader mellem rørene tæt ved fordelerne holder rørene sammen, så kun delen mellem pladerne svinger, og rørledningen ikke påvirker målingen.' },
    { id: 'cm_driver', lag: 'dele', gruppe: 'Målerør', navn: 'Driver', def: 'En spole på det ene rør og en magnet på det andet holder rørene svingende ved deres egenfrekvens.' },
    { id: 'cm_pickoff', lag: 'dele', gruppe: 'Målerør', navn: 'Pickoffs', def: 'En spole og en magnet på hvert ben måler rørenes bevægelse. Tidsforskydningen mellem de to signaler er målet for massestrømmen.' },
    { id: 'cm_rtd', lag: 'dele', gruppe: 'Hus og tilslutning', navn: 'Temperaturføler', def: 'Måler rørets temperatur, fordi rørenes stivhed ændrer sig med temperaturen og skal kompenseres.' },
    { id: 'cm_hus', lag: 'dele', gruppe: 'Hus og tilslutning', navn: 'Hus', def: 'Huset lukker om rørene og beskytter dem mod stød og snavs udefra.' },
    { id: 'cm_klem', lag: 'dele', gruppe: 'Hus og tilslutning', navn: 'Klemkasse', def: 'Her tilsluttes kablet til transmitteren, som driver rørene og regner signalerne om til massestrøm og densitet.' },
    { id: 'cm_flange', lag: 'dele', gruppe: 'Hus og tilslutning', navn: 'Flanger', def: 'Svejseflanger efter den europæiske flangenorm med hævet tætningsflade. Måleren boltes direkte ind mellem flangerne i rørledningen.' },
    { id: 'cm_qm', lag: 'tryk', navn: 'Massestrøm', symbol: 'q_m', enhed: 'kg/h', def: 'Strømmen deler sig i de to rør og samles igen. Måleren måler massen direkte, ikke volumenet.' },
    { id: 'cm_dp', lag: 'tryk', navn: 'Tryktab', symbol: 'Δp', enhed: 'bar', def: 'De smalle, lange rør giver et tryktab, som vokser med strømmen og viskositeten.' },
    { id: 'cm_coriolis', lag: 'effekt', navn: 'Corioliskraft', symbol: 'F_c', enhed: 'N', def: 'Væsken, der strømmer i et svingende rør, får en kraft på tværs, der er modsat rettet i indløbs- og udløbsbenet. Det vrider rørene en lille smule.' },
    { id: 'cm_dt', lag: 'effekt', navn: 'Tidsforskydning', symbol: 'Δt', enhed: 'µs', def: 'Vridningen gør, at de to pickoffs passerer midten forskudt i tid. Tidsforskydningen er proportional med massestrømmen.' },
    { id: 'cm_rho', lag: 'effekt', navn: 'Densitet', symbol: 'ρ', enhed: 'kg/m³', def: 'Rørenes egenfrekvens falder, når væsken i dem er tungere. Derfor måler måleren også densiteten.' },
    { id: 'cm_idrv', lag: 'strom', navn: 'Driverstrøm', symbol: 'I', enhed: 'mA', def: 'Transmitteren sender en vekselstrøm i driverens spole i takt med rørenes svingning.' },
  ],
  byg(T): Model {
    const m = materialer(T);
    const planZ = new T.Plane(new T.Vector3(0, 0, -1), 0);
    const mz = materialer(T, { z: [planZ] });
    const mm = (x: number) => x / 120; // 1 enhed = 120 mm
    const gruppe = new T.Group();
    gruppe.position.y = mm(80);
    const LOD: Kile = [Math.PI / 2, (3 * Math.PI) / 2];
    const omX = (pkt: [number, number][], mat: THREE.Material, kile: Kile | null = LOD, far: THREE.Object3D = gruppe) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.add(drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, { kile: kile ?? undefined, segmenter: 64 }));
      far.add(g);
      return g;
    };

    // ---- Rørenes bane (x, y) i mm: skråt ned fra fordeleren og en halvellipse under ledningen ----
    const bane: [number, number][] = [[-X_FORDEL, -R_KROP + 4], [-BUE.a, BUE.y]];
    for (let i = 1; i < 40; i++) {
      const v = Math.PI + (i / 40) * Math.PI;
      bane.push([BUE.a * Math.cos(v), BUE.y + BUE.b * Math.sin(v)]);
    }
    bane.push([BUE.a, BUE.y], [X_FORDEL, -R_KROP + 4]);
    const kurve = (z: number) => new T.CatmullRomCurve3(bane.map(([x, y]) => new T.Vector3(mm(x), mm(y), mm(z))), false, 'catmullrom', 0.1);
    // Rørene svinger om ledningens akse (y = 0) og vrides om lodret: hver i sin gruppe
    const rørGrupper = [-1, 1].map((s) => {
      const g = new T.Group();
      gruppe.add(g);
      const ydre = new T.Mesh(new T.TubeGeometry(kurve(s * Z_ROER), 160, mm(OD_ROER / 2), 20, false), s > 0 ? mz.staalSnit : m.staal);
      const indre = new T.Mesh(new T.TubeGeometry(kurve(s * Z_ROER), 160, mm(ID_ROER / 2), 20, false), s > 0 ? mz.staalSnit : m.staal);
      ydre.userData.åben = true;
      indre.userData.åben = true;
      g.add(ydre, indre);
      return { g, s };
    });
    // Begge rør er skåret på langs gennem deres midte, så strømmen ses inde i dem
    for (const { g, s } of rørGrupper) {
      const plan = new T.Plane(new T.Vector3(0, 0, -1), mm(s * Z_ROER));
      for (const me of g.children as THREE.Mesh[]) {
        const k = (me.material as THREE.Material).clone();
        k.clippingPlanes = [plan];
        k.side = T.DoubleSide;
        me.material = k;
      }
    }
    // Driver forneden og pickoffs på benene: spole på det ene rør, magnet på det andet
    const punkt = (v: number): [number, number] => [BUE.a * Math.cos(v), BUE.y + BUE.b * Math.sin(v)];
    const [xd, yd] = punkt(1.5 * Math.PI);
    const vP = 1.5 * Math.PI - 0.62; // pickoffs: lidt oppe ad hvert ben
    const pick = [punkt(vP), punkt(3 * Math.PI - vP)];
    const parSpoleMagnet = (x: number, y: number, ryk: number) => {
      for (const { g, s } of rørGrupper) {
        const del = new T.Mesh(new T.CylinderGeometry(mm(s < 0 ? 9 : 6), mm(s < 0 ? 9 : 6), mm(12), 20), s < 0 ? m.kobber : m.magnet);
        del.rotation.x = Math.PI / 2;
        del.position.set(mm(x), mm(y - ryk), mm(s * (Z_ROER - 14)));
        g.add(del);
        const holder = new T.Mesh(new T.BoxGeometry(mm(10), mm(ryk + 6), mm(4)), m.staal);
        holder.position.set(mm(x), mm(y - ryk / 2), mm(s * Z_ROER));
        g.add(holder);
      }
    };
    parSpoleMagnet(xd, yd, 16);
    for (const [x, y] of pick) parSpoleMagnet(x, y, 14);
    // Temperaturføleren på det bageste rør nær indløbet
    const rtd = new T.Mesh(new T.CylinderGeometry(mm(4), mm(4), mm(16), 12), m.bronze);
    const [xr, yr] = punkt(Math.PI + 0.25);
    rtd.position.set(mm(xr), mm(yr - 12), mm(-Z_ROER));
    rørGrupper[0].g.add(rtd);
    // Knudepladerne mellem rørene tæt ved fordelerne (faste)
    for (const sx of [-1, 1]) {
      const plade = new T.Mesh(new T.BoxGeometry(mm(6), mm(26), mm(2 * Z_ROER + OD_ROER)), mz.staalSnit);
      plade.position.set(mm(sx * (BUE.a - 2)), mm(BUE.y + 6), 0);
      gruppe.add(plade);
    }

    // ---- Kroppen mellem flangerne med fordelerne (skåret), halsene og flangerne ----
    omX([[12.5, -A / 2], [16.5, -A / 2], [16.5, -A / 2 + 30], [R_KROP, -X_FORDEL - 40], [R_KROP, X_FORDEL + 40], [16.5, A / 2 - 30], [16.5, A / 2], [12.5, A / 2], [12.5, X_FORDEL + 8], [0, X_FORDEL - 8], [0, -X_FORDEL + 8], [12.5, -X_FORDEL - 8]], m.hus);
    // Flangerne (bageste halvdel) med bolthuller og hævet tætningsflade
    for (const s of [-1, 1]) {
      const f = new T.Shape();
      f.absarc(0, 0, mm(FL.D / 2), Math.PI, 2 * Math.PI, false);
      f.lineTo(mm(16.5), 0);
      f.absarc(0, 0, mm(16.5), 2 * Math.PI, Math.PI, true);
      f.lineTo(-mm(FL.D / 2), 0);
      for (const v of [1.25 * Math.PI, 1.75 * Math.PI]) f.holes.push(new T.Path().absarc(mm((FL.k / 2) * Math.cos(v)), mm((FL.k / 2) * Math.sin(v)), mm(FL.d / 2), 0, 2 * Math.PI, true));
      const geo = new T.ExtrudeGeometry(modUret(T, f, 32), { depth: mm(FL.t), bevelEnabled: false, curveSegments: 32 });
      // formens x → verdens y, formens y (den negative halvdel) → verdens z (bagud), ekstruderingen → verdens +x
      geo.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0)));
      const me = new T.Mesh(geo, m.hus);
      me.position.x = mm(s < 0 ? -A / 2 + 2 : A / 2 - 2 - FL.t);
      gruppe.add(me);
      omX([[16.5, s < 0 ? -A / 2 : A / 2 - 2], [FL.rf / 2, s < 0 ? -A / 2 : A / 2 - 2], [FL.rf / 2, s < 0 ? -A / 2 + 2 : A / 2], [16.5, s < 0 ? -A / 2 + 2 : A / 2]], m.hus);
    }

    // ---- Huset: en støvle om rørene, trukket ud bagud (forsiden er skåret væk) ----
    const husYd: [number, number][] = [[-X_FORDEL - 30, -R_KROP + 2]];
    for (let i = 0; i <= 40; i++) {
      const v = Math.PI + (i / 40) * Math.PI;
      husYd.push([(BUE.a + 34) * Math.cos(v), BUE.y + (BUE.b + 34) * Math.sin(v)]);
    }
    husYd.push([X_FORDEL + 30, -R_KROP + 2]);
    const husForm = new T.Shape(husYd.map(([x, y]) => new T.Vector2(mm(x), mm(y))));
    // Væggen som et bånd: yderkonturen minus en lidt mindre indre kontur
    const husInd: [number, number][] = [[-X_FORDEL - 27, -R_KROP + 2]];
    for (let i = 0; i <= 40; i++) {
      const v = Math.PI + (i / 40) * Math.PI;
      husInd.push([(BUE.a + 31) * Math.cos(v), BUE.y + (BUE.b + 31) * Math.sin(v)]);
    }
    husInd.push([X_FORDEL + 27, -R_KROP + 2]);
    husForm.holes.push(new T.Path(husInd.map(([x, y]) => new T.Vector2(mm(x), mm(y))).reverse()));
    const Z_HUS = 50;
    const væg = new T.Mesh(new T.ExtrudeGeometry(modUret(T, husForm, 8), { depth: mm(Z_HUS), bevelEnabled: false }), m.hus);
    væg.position.z = -mm(Z_HUS);
    gruppe.add(væg);
    // Bagpladen halvgennemsigtig, så rørene står frem
    const bagMat = m.hus.clone() as THREE.MeshStandardMaterial;
    bagMat.transparent = true;
    bagMat.opacity = 0.3;
    bagMat.depthWrite = false;
    const bag = new T.Mesh(new T.ExtrudeGeometry(new T.Shape(husYd.map(([x, y]) => new T.Vector2(mm(x), mm(y)))), { depth: mm(3), bevelEnabled: false }), bagMat);
    bag.userData.åben = true;
    bag.position.z = -mm(Z_HUS + 3);
    gruppe.add(bag);

    // ---- Klemkassen på toppen af kroppen ----
    const klem = new T.Group();
    klem.position.set(0, mm(R_KROP - 4), -mm(10));
    gruppe.add(klem);
    const lodret = (pkt: [number, number][], mat: THREE.Material) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.add(drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { segmenter: 40 }));
      klem.add(g);
    };
    lodret([[0, 0], [22, 0], [22, 30], [48, 34], [48, 84], [52, 88], [52, 96], [0, 96]], m.alu);
    const forskruning = new T.Mesh(new T.CylinderGeometry(mm(9), mm(9), mm(26), 16), m.ramme);
    forskruning.rotation.z = Math.PI / 2;
    forskruning.position.set(mm(58), mm(60), 0);
    klem.add(forskruning);

    // ---- Strømmen (laget tryk): ind gennem kroppen, delt i de to rør og samlet igen ----
    const P = (x: number, y: number, z: number) => [mm(x), mm(y), mm(z)] as [number, number, number];
    const strømBaner = [-1, 1].map((s) => [P(-A / 2 - 80, 0, 0), P(-A / 2 + 40, 0, 0), P(-X_FORDEL - 10, -4, 0), ...bane.filter((_, i) => i % 3 === 0).map(([x, y]) => P(x, y, s * Z_ROER)), P(X_FORDEL + 10, -4, 0), P(A / 2 - 40, 0, 0), P(A / 2 + 80, 0, 0)]);
    const strøm = strømbånd(T, strømBaner, { start: TRYKFARVER.høj, midt: TRYKFARVER.midt, slut: TRYKFARVER.lav, radius: mm(6.5), fart: 0.22, antal: 30, opacitet: 0.95 });
    gruppe.add(strøm.gruppe);
    // Driverstrømmen (laget strom): en vekselstrøm i driverens spole
    const spole: [number, number, number][] = [];
    for (let i = 0; i <= 24; i++) {
      const v = (i / 24) * 2 * Math.PI;
      spole.push(P(xd + 11 * Math.cos(v), yd - 16 + 11 * Math.sin(v), -(Z_ROER - 14) + 8));
    }
    const driverStrøm = elstrøm(T, [spole], { radius: mm(1.4), fart: 0.3, afstand: mm(8) });
    rørGrupper[0].g.add(driverStrøm.gruppe);

    const v = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z)).add(gruppe.position);
    const [xp, yp] = pick[0];
    return {
      gruppe,
      ankre: {
        cm_roer: v(-BUE.a * Math.cos(0.5), BUE.y - BUE.b * Math.sin(0.5), Z_ROER + OD_ROER / 2 - 3),
        cm_fordeler: v(-X_FORDEL, -4, 0),
        cm_knude: v(BUE.a - 2, BUE.y + 18, 0),
        cm_driver: v(xd, yd - 16, -(Z_ROER - 14) + 6),
        cm_pickoff: v(xp, yp - 14, -(Z_ROER - 14) + 6),
        cm_rtd: v(xr, yr - 12, -Z_ROER + 4),
        cm_hus: v(0, BUE.y - BUE.b - 32, 0),
        cm_klem: v(0, R_KROP + 60, 38),
        cm_flange: v(-A / 2 + 10, -40, 0),
        cm_qm: v(-A / 2 - 40, 0, 0),
        cm_dp: v(A / 2 + 40, 0, 0),
        cm_coriolis: v(pick[1][0], pick[1][1], Z_ROER),
        cm_dt: v(xp, yp, Z_ROER),
        cm_rho: v(0, BUE.y - BUE.b, Z_ROER),
        cm_idrv: v(xd + 11, yd - 16, -(Z_ROER - 14) + 8),
      },
      lagObjekter: { tryk: [strøm.gruppe], strom: [driverStrøm.gruppe] },
      kamera: { position: [2.4, 1.6, 6.2], mål: [0, -0.4, -0.2] },
      opdater(t) {
        // Stemmegaffel: rørene svinger modsat om ledningens akse; corioliskraften vrider dem forskudt en kvart periode
        for (const { g, s } of rørGrupper) {
          g.rotation.x = s * 0.03 * Math.sin(OMEGA * t);
          g.rotation.y = s * 0.012 * Math.cos(OMEGA * t);
        }
        strøm.opdater(t);
        driverStrøm.opdater(t, Math.sin(OMEGA * t));
      },
      enhedPrMm: mm(1),
    };
  },
};

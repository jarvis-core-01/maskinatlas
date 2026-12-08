// CP-propel (vingerne kan drejes) Everllence (tidligere MAN Energy Solutions) Alpha CP-propel til en 6L49/60DF,
// tegnet efter Everllence's blad "Alpha CP propellers for 49/60DF" (EVR 000259EN-250600): propeldiameteren, navets
// størrelse (VBS1100), omdrejningstallet og målene Q og R på skitsen, fire vinger som standard og hydraulisk
// servostyring af stigningen. Navets indre (servocylinder, stempel, krydshoved, vingeleje med krumtap), vingernes form
// og stigning og akslen og stævnrøret er antaget efter den almindelige opbygning af en CP-propel.
// Akslen ligger langs x med agterenden (navkappen) mod −x og skibet mod +x; vingernes midterplan er x = 0. Propellen
// står stille, og stigningen skifter, så mekanismen kan ses. Hjørnesnittet fjerner den øverste kvart mod beskueren
// (y > 0 og z > 0) i navet, akslen og stævnrøret; vingerne er hele.
import type * as THREE from 'three';
import { drej, materialer, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra bladet (6L49/60DF, den mindste propel i tabellen). Mål i mm.
const D = 4350; // propeldiameter
const NAV = 1100; // navets størrelse (VBS1100)
const Q = 851; // vingernes midterplan → navets agterende (tolket)
const R = 962; // vingernes midterplan → navets flange mod akslen (tolket)
const N_VINGER = 4;
// Antaget
const P_D = 1.0; // stigning over diameter ved fuld fremad
const E_KRUMTAP = 150; // krumtappens afstand fra vingens akse
const R_VINGEFOD = 560; // vingen begynder på vingelejet
const X_AKSEL_ENDE = 2300;

export const cppropel: Komponent = {
  id: 'cppropel',
  titel: 'CP-propel',
  beskrivelse: 'Propel med drejelige vinger (CP-propel), skåret op i navet: olietryk flytter et servostempel i navet, krydshovedet på stemplets stang griber i en krumtap på hvert vingeleje, og vingerne drejer. Stigningen kan ændres fra fuld fremad gennem nul til bak, mens motor og aksel kører samme vej med samme omdrejningstal.',
  fag: 'Forbrændingsmotorer',
  kilde: {
    titel: 'Alpha CP propellers for 49/60DF',
    udgiver: 'Everllence (tidligere MAN Energy Solutions)',
    udgave: 'EVR 000259EN-250600',
    url: 'https://www.everllence.com/docs/default-source/marine-documents/propeller-after-ship/5_evr_cp_propellers_49-60df_2506_preview.pdf?sfvrsn=64daf353_7',
    model: 'Alpha CP-propel med nav VBS1100 og fire vinger til 6L49/60DF',
    maal: [
      'Propellens diameter og navets størrelse for den mindste propel til den mindste motor i tabellen',
      'Målene Q og R ved navet på skitsen',
      'Fire vinger som standard og hydraulisk servostyring af stigningen (bladets tekst)',
    ],
    antaget: [
      'Navets indre (servocylinder, stempel, krydshoved, vingeleje og krumtap), vingernes form og stigning og propelakslens og stævnrørets mål er antaget efter den almindelige opbygning af en CP-propel',
      'Q og R er tolket som afstanden fra vingernes midterplan til navets agterende og til navets flange mod akslen',
      'Propellen står stille, og kun stigningen skifter, så mekanismen kan ses',
    ],
    stykliste: 'Bladets tekst og skitse; navets dele efter den almindelige opbygning',
  },
  dele: [
    { navn: 'Nav med navkappe', label: 'cp_nav' },
    { navn: 'Vinger', label: 'cp_vinge' },
    { navn: 'Vingeleje', label: 'cp_leje' },
    { navn: 'Krumtap', label: 'cp_krumtap' },
    { navn: 'Krydshoved', label: 'cp_kryds' },
    { navn: 'Servostempel', label: 'cp_stempel' },
    { navn: 'Olierør', label: 'cp_roer' },
    { navn: 'Propelaksel', label: 'cp_aksel' },
    { navn: 'Stævnrørstætning', label: 'cp_taet' },
    { navn: 'Stævnrørsleje', label: 'cp_bosning' },
  ],
  labels: [
    { id: 'cp_nav', lag: 'dele', gruppe: 'Propel', navn: 'Nav', def: 'Navet bærer vingerne og rummer servocylinderen og mekanismen, der drejer vingerne. Navkappen agter leder vandet glat af.' },
    { id: 'cp_vinge', lag: 'dele', gruppe: 'Propel', navn: 'Vinge', def: 'Vingen er boltet på vingelejet. Stigningen er den vej, propellen i teorien flytter sig pr. omdrejning, og den bestemmes af vingens hældning. Når vingen drejes, ændres stigningen.' },
    { id: 'cp_leje', lag: 'dele', gruppe: 'Propel', navn: 'Vingeleje', def: 'Den runde fod drejer i navet og tager vingens kræfter. Når foden drejer, ændres vingens stigning.' },
    { id: 'cp_krumtap', lag: 'dele', gruppe: 'Propel', navn: 'Krumtap', def: 'Tappen sidder uden for vingelejets midte. Når krydshovedet flytter den på langs, drejer vingelejet.' },
    { id: 'cp_kryds', lag: 'dele', gruppe: 'Propel', navn: 'Krydshoved', def: 'Krydshovedet sidder på stempelstangen og griber om alle vingernes krumtappe, så vingerne drejer lige meget.' },
    { id: 'cp_stempel', lag: 'dele', gruppe: 'Propel', navn: 'Servostempel', def: 'Olietryk på den ene eller den anden side af stemplet flytter det frem eller tilbage og ændrer stigningen.' },
    { id: 'cp_roer', lag: 'dele', gruppe: 'Propel', navn: 'Olierør', def: 'Røret fører styreolien gennem den hule aksel fra oliefordeleren ved gearet ud til servocylinderen. Det følger stemplet og melder stigningen tilbage.' },
    { id: 'cp_aksel', lag: 'dele', gruppe: 'Aksel', navn: 'Propelaksel', def: 'Den hule aksel overfører momentet og bærer navet. Olierøret ligger i boringen.' },
    { id: 'cp_taet', lag: 'dele', gruppe: 'Aksel', navn: 'Stævnrørstætning', def: 'Tætningen holder havvandet ude og smøreolien i stævnrøret inde.' },
    { id: 'cp_bosning', lag: 'dele', gruppe: 'Aksel', navn: 'Stævnrørsleje', def: 'Lejet i stævnrøret bærer akslen og propellens vægt. Propellens tryk går gennem akslen til tryklejet.' },
    { id: 'cp_olie', lag: 'tryk', navn: 'Styreolie', def: 'Olien under tryk løber gennem røret til den ene side af servostemplet. Olien fra den anden side løber retur uden om røret.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 600; // 1 enhed = 600 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0), new T.Plane(new T.Vector3(0, -1, 0), 0)];
    const m = materialer(T, { x: snit, z: snit, kryds: true });
    const stål = m.staalSnit;
    const navMat = m.bronze;
    const vingeMat = new T.MeshStandardMaterial({ color: 0xc9a227, metalness: 0.55, roughness: 0.35, side: T.DoubleSide });
    const gruppe = new T.Group();
    const RT = D / 2;
    const RH = NAV / 2;

    // Drejet del om akslen (langs x): profil [r, x]
    const omX = (g: THREE.Object3D, profil: [number, number][], mat: THREE.Material) => {
      const d = new T.Group();
      d.rotation.y = Math.PI / 2;
      d.add(drej(T, mmP(profil), mat, { segmenter: 72 }));
      g.add(d);
    };
    // Drejet del om vingens akse (lokal y): profil [r, y]
    const omY = (g: THREE.Object3D, profil: [number, number][], mat: THREE.Material) => {
      const d = new T.Group();
      d.rotation.x = -Math.PI / 2;
      d.add(drej(T, mmP(profil), mat, { segmenter: 48 }));
      g.add(d);
    };

    // Navet med navkappe, servocylinder og hulrum til krydshovedet, og boringen mod akslen
    omX(gruppe, [[0, -Q], [120, -Q], [520, -400], [RH, -380], [RH, 350], [420, 800], [420, R], [140, R], [140, 420], [470, 380], [470, -160], [380, -160], [380, -420], [0, -420]], navMat);
    // Propelakslen med flange, og stævnrøret med tætning og leje (står stille)
    omX(gruppe, [[70, R], [420, R], [420, R + 70], [260, R + 70], [260, X_AKSEL_ENDE], [70, X_AKSEL_ENDE]], stål);
    omX(gruppe, [[262, R + 120], [380, R + 120], [380, R + 220], [262, R + 220]], m.gummi);
    omX(gruppe, [[261, R + 220], [300, R + 220], [300, X_AKSEL_ENDE], [261, X_AKSEL_ENDE]], m.lejeSnit);
    omX(gruppe, [[300, R + 220], [360, R + 220], [360, X_AKSEL_ENDE], [300, X_AKSEL_ENDE]], stål);

    // Servostemplet, stangen og krydshovedet flytter sig på langs; olierøret følger med
    const servo = new T.Group();
    gruppe.add(servo);
    omX(servo, [[40, -330], [380, -330], [380, -250], [120, -250], [120, -50], [400, -50], [400, 50], [40, 50]], stål);
    omX(servo, [[30, -330], [40, -330], [40, X_AKSEL_ENDE + 200], [30, X_AKSEL_ENDE + 200]], stål);

    // Vingerne: hver på et vingeleje med en krumtap, der drejer om vingens akse (radial)
    const vinge = (fase: number) => {
      // Vingen opbygges med vingens akse som lokal y, akslens retning som x og omløbsretningen som z
      const NS = 16;
      const NC = 14;
      const pos: number[] = [];
      const korde = (t: number) => (600 + 650 * Math.sin(Math.PI * t)) * (1 - 0.7 * t ** 6);
      const tyk = (t: number) => 90 * (1 - t) + 14;
      const vinkel = (r: number) => Math.atan((P_D * D) / (2 * Math.PI * r));
      for (const side of [1, -1]) {
        for (let i = 0; i <= NS; i++) {
          const t = i / NS;
          const r = R_VINGEFOD + (RT - R_VINGEFOD) * t;
          const c = korde(t);
          const th = vinkel(r) + fase;
          const skæv = -0.15 * 1300 * t * t; // vingen er skæv bagud mod omløbsretningen
          for (let j = 0; j <= NC; j++) {
            const u = -1 + (2 * j) / NC;
            const d = side * (tyk(t) / 2) * (1 - u * u);
            const lc = (u * c) / 2;
            pos.push(mm(lc * Math.sin(th) + d * Math.cos(th)), mm(r), mm(skæv + lc * Math.cos(th) - d * Math.sin(th)));
          }
        }
      }
      const idx: number[] = [];
      const række = NC + 1;
      const flade = (NS + 1) * række;
      for (let s = 0; s < 2; s++) {
        for (let i = 0; i < NS; i++) {
          for (let j = 0; j < NC; j++) {
            const a = s * flade + i * række + j;
            idx.push(a, a + række, a + 1, a + 1, a + række, a + række + 1);
          }
        }
      }
      // Fod og spids lukkes mellem de to sider
      for (const i of [0, NS]) for (let j = 0; j < NC; j++) idx.push(i * række + j, flade + i * række + j, i * række + j + 1, i * række + j + 1, flade + i * række + j, flade + i * række + j + 1);
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      return new T.Mesh(geo, vingeMat);
    };
    const spindler: THREE.Group[] = [];
    for (let k = 0; k < N_VINGER; k++) {
      const holder = new T.Group();
      holder.rotation.x = (k * 2 * Math.PI) / N_VINGER; // vinge nul peger op
      gruppe.add(holder);
      const spindel = new T.Group();
      holder.add(spindel);
      spindler.push(spindel);
      // Vingelejet: en rund fod gennem navets væg ind i hulrummet; krumtappen sidder på undersiden
      omY(spindel, [[0, 430], [300, 430], [300, RH + 10], [0, RH + 10]], navMat);
      const tap = new T.Group();
      tap.position.set(0, 0, mm(E_KRUMTAP));
      omY(tap, [[0, 350], [55, 350], [55, 432], [0, 432]], m.staal); // hel, så krumtappen ses i snittet
      spindel.add(tap);
      spindel.add(vinge(0));
    }

    // Styreolien gennem røret ud til servocylinderen agten for stemplet
    const P = (pkt: number[][]) => pkt.map(([x, y]) => [mm(x), mm(y), mm(6)] as [number, number, number]);
    const olie = strømbånd(T, [P([[X_AKSEL_ENDE + 300, 20], [1500, 20], [0, 20], [-300, 20], [-400, 30], [-414, 250]])], {
      start: TRYKFARVER.høj, slut: TRYKFARVER.midt, radius: mm(10), fart: 0.4, antal: 10, opacitet: 0.9,
    });
    gruppe.add(olie.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    const ankerKryds = p(0, 300);
    const ankerStempel = p(-290, 250);
    const ankerTap = p(0, 390, E_KRUMTAP);
    const ankerVinge = p(0, 1500, -60);
    return {
      gruppe,
      ankre: {
        cp_nav: p(500, 300),
        cp_vinge: ankerVinge,
        cp_leje: p(100, 500),
        cp_krumtap: ankerTap,
        cp_kryds: ankerKryds,
        cp_stempel: ankerStempel,
        cp_roer: p(1500, 35),
        cp_aksel: p(1600, 160),
        cp_taet: p(R + 170, 320),
        cp_bosning: p(1800, 280),
        cp_olie: p(1500, 20, 6),
      },
      lagObjekter: { tryk: [olie.gruppe] },
      kamera: { position: [-4.5, 7.5, 8.5], mål: [0.5, 0.2, 0] },
      opdater(t) {
        // Stigningen svinger fra fremad mod bak og tilbage; stemplet flytter krumtappen tilsvarende
        const dv = 0.55 * Math.sin(0.4 * t);
        const s = E_KRUMTAP * Math.sin(dv);
        for (const sp of spindler) sp.rotation.y = dv;
        servo.position.x = mm(s);
        ankerKryds.x = mm(s);
        ankerStempel.x = mm(-290 + s);
        // Krumtappen på den øverste vinge ligger i (x, z) = (e·sin, e·cos)
        ankerTap.set(mm(E_KRUMTAP * Math.sin(dv)), mm(390), mm(E_KRUMTAP * Math.cos(dv)));
        ankerVinge.set(mm(-60 * Math.sin(dv)), mm(1500), mm(-60 * Math.cos(dv)));
        olie.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        aksel: { punkt: p(X_AKSEL_ENDE, 0), retning: new T.Vector3(1, 0, 0), dn: 520 },
      },
    };
  },
};

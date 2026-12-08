// Installationskabel (kabel i snit) NKT NOIKLX 90 Dca 300/500 V 5G2,5, tegnet efter NKT's datablad (CTLP00027 rev. 8):
// tabellen (lederdiameter, isolationstykkelse, kappetykkelse og diameter for fem ledere à to og en halv kvadratmillimeter),
// konstruktionen (kobberleder, PEX-isolation, fyldkappe, HFFR-kappe), lederfarverne efter HD 308 S2 og den lysegrå kappe.
// Kablet ligger langs x. Ved x = 0 er det skåret over, så snittet ses; mod +x er kappen, fyldkappen og isolationen
// taget af trin for trin, som når kablet afisoleres. Lederne er tegnet lige; i kablet er de snoet om hinanden.
import type * as THREE from 'three';
import { drej, modUret } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (5x2,5). Mål i mm.
const D_LEDER = 1.7; // lederdiameter (massiv, rund)
const T_ISO = 0.5; // nominel isolationstykkelse
const T_KAPPE = 1.2; // nominel kappetykkelse
const D_KABEL = 10.6; // diameter (ca.)
// Afledt og antaget
const R_LEDER = D_LEDER / 2;
const R_KERNE = R_LEDER + T_ISO; // en isoleret leder
const R_KREDS = R_KERNE / Math.sin(Math.PI / 5) + 0.05; // fem kerner rundt om midten, med en tynd bro af fyld imellem
const R_YDER = D_KABEL / 2;
const R_INDER = R_YDER - T_KAPPE; // kappens inderside = fyldkappens yderside
const X_KAPPE = 14; // afisoleringen: kappen, fyldkappen, isolationen og lederne slutter her
const X_FYLD = 17;
const X_ISO = 28;
const X_LEDER = 34;
// Lederne rundt i kablet (vinkel fra +y mod +z): grøn-gul øverst, så brun, sort, grå og blå
const KERNER = [
  { navn: 'pe', v: 0 },
  { navn: 'brun', v: (2 * Math.PI) / 5 },
  { navn: 'sort', v: (4 * Math.PI) / 5 },
  { navn: 'graa', v: (6 * Math.PI) / 5 },
  { navn: 'blaa', v: (8 * Math.PI) / 5 },
] as const;

export const installationskabel: Komponent = {
  id: 'installationskabel',
  titel: 'Installationskabel',
  beskrivelse: 'Halogenfrit installationskabel med fem ledere, skåret over og afisoleret trin for trin: massive kobberledere med PEX-isolation, en fyldkappe og en lysegrå, halogenfri kappe. Lederne har faste farver, så faserne, nul og beskyttelseslederen kan kendes fra hinanden.',
  fag: 'Elektriske installationer',
  kilde: {
    titel: 'NOIKLX 90 Dca 300/500 V, Halogenfri installationskabler',
    udgiver: 'NKT',
    udgave: 'CTLP00027 rev. 8',
    url: 'https://nkt.widen.net/content/y5ohjdcbmp/pdf/Datasheet_NOIKLX_90_Dca_300_500_V_DA_72572_EL_nr.pdf?u=gj0n1y',
    model: 'NOIKLX 90 Dca 5G2.5',
    maal: [
      'Lederdiameter, isolationstykkelse, kappetykkelse og diameter for fem ledere (tabellen)',
      'Konstruktionen: kobberleder, PEX-isolation, fyldkappe og HFFR-kappe',
      'Lederfarverne efter HD 308 S2 og den lysegrå kappe (egenskaberne)',
    ],
    antaget: [
      'Lederne er tegnet lige; i kablet er de snoet om hinanden',
      'Ledernes rækkefølge rundt i kablet, fyldkappens farve og afisoleringen i enden er antaget',
      'Fyldkappen er tegnet, så den slutter tæt om lederne og ind mod kappen',
    ],
    stykliste: 'Konstruktionen i databladet',
  },
  dele: [
    { navn: 'Kobberleder', label: 'kb_leder' },
    { navn: 'PEX-isolation', label: 'kb_iso' },
    { navn: 'Fyldkappe', label: 'kb_fyld' },
    { navn: 'HFFR-kappe', label: 'kb_kappe' },
    { navn: 'Faseledere', label: 'kb_fase' },
    { navn: 'Nulleder', label: 'kb_nul' },
    { navn: 'Beskyttelsesleder', label: 'kb_pe' },
  ],
  labels: [
    { id: 'kb_leder', lag: 'dele', gruppe: 'Opbygning', navn: 'Kobberleder', def: 'Massiv, rund kobberleder. Tværsnittet bestemmer, hvor meget strøm lederen må føre, og hvor stort spændingsfaldet bliver.' },
    { id: 'kb_iso', lag: 'dele', gruppe: 'Opbygning', navn: 'PEX-isolation', def: 'Tværbundet polyethylen isolerer hver leder for sig og tåler en højere ledertemperatur end almindelig PVC-isolation.' },
    { id: 'kb_fyld', lag: 'dele', gruppe: 'Opbygning', navn: 'Fyldkappe', def: 'Fyldkappen holder lederne på plads og gør kablet rundt, så det kan tætne i en forskruning.' },
    { id: 'kb_kappe', lag: 'dele', gruppe: 'Opbygning', navn: 'Kappe', def: 'Den yderste kappe er halogenfri og brandhæmmende (HFFR). Den indeholder ikke klor, så der dannes ikke ætsende saltsyre, når den brænder.' },
    { id: 'kb_fase', lag: 'dele', gruppe: 'Ledere', navn: 'Faseledere', def: 'Brun, sort og grå er de tre faser i et trefaset anlæg.' },
    { id: 'kb_nul', lag: 'dele', gruppe: 'Ledere', navn: 'Nulleder', def: 'Den blå leder er nul (N). Den fører strømmen tilbage fra enfasede forbrugere og den strøm, der bliver til overs, når faserne er ulige belastet.' },
    { id: 'kb_pe', lag: 'dele', gruppe: 'Ledere', navn: 'Beskyttelsesleder', def: 'Den grøn-gule leder er beskyttelsesleder (PE). Ved en fejl leder den strømmen fra et metalhus tilbage, så sikringen eller fejlstrømsafbryderen slår fra.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 5; // 1 enhed = 5 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.55, metalness: 0.05, side: T.DoubleSide, ...ekstra });
    const kobber = mat(0xc87533, { metalness: 0.7, roughness: 0.3 });
    const kappeMat = mat(0xd9dad6, { roughness: 0.7 });
    const fyldMat = mat(0xefefea, { roughness: 0.85 });
    // Grøn-gul: langsgående striber
    const striber = new T.DataTexture(new Uint8Array([46, 139, 58, 255, 232, 200, 26, 255]), 2, 1, T.RGBAFormat);
    striber.colorSpace = T.SRGBColorSpace;
    striber.wrapS = T.RepeatWrapping;
    striber.magFilter = T.NearestFilter;
    striber.repeat.set(3, 1);
    striber.needsUpdate = true;
    const isoMat: Record<string, THREE.Material> = {
      pe: mat(0xffffff, { map: striber }),
      brun: mat(0x7a4a2a),
      sort: mat(0x26272a),
      graa: mat(0x8d9196),
      blaa: mat(0x2b5fbf),
    };
    const gruppe = new T.Group();

    // Kernernes midte i (y, z)
    const yz = (v: number, r = R_KREDS) => [r * Math.cos(v), r * Math.sin(v)] as const;
    // Drejet del langs x gennem (y, z): profil [r, x]
    const langsX = (profil: [number, number][], materiale: THREE.Material, y = 0, z = 0) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.position.set(0, mm(y), mm(z));
      g.add(drej(T, mmP(profil), materiale, { segmenter: 48 }));
      gruppe.add(g);
    };
    // Form i (z, y) trukket langs x: formens (u, v) = (−z, y)
    const trukket = (r: number, huller: [number, number, number][], x0: number, x1: number, materiale: THREE.Material) => {
      const f = new T.Shape().absarc(0, 0, mm(r), 0, 2 * Math.PI, false);
      for (const [y, z, rh] of huller) f.holes.push(new T.Path().absarc(mm(-z), mm(y), mm(rh), 0, 2 * Math.PI, true));
      const me = new T.Mesh(new T.ExtrudeGeometry(modUret(T, f, 64), { depth: mm(x1 - x0), bevelEnabled: false, curveSegments: 64 }), materiale);
      me.rotation.y = Math.PI / 2;
      me.position.x = mm(x0);
      gruppe.add(me);
    };

    // Kappen og fyldkappen med huller til de fem kerner
    trukket(R_YDER, [[0, 0, R_INDER]], 0, X_KAPPE, kappeMat);
    trukket(R_INDER, KERNER.map(({ v }) => [...yz(v), R_KERNE] as [number, number, number]), 0, X_FYLD, fyldMat);
    // De fem kerner: isolation og leder
    for (const { navn, v } of KERNER) {
      const [y, z] = yz(v);
      langsX([[R_LEDER, 0], [R_KERNE, 0], [R_KERNE, X_ISO], [R_LEDER, X_ISO]], isoMat[navn], y, z);
      langsX([[0, 0], [R_LEDER, 0], [R_LEDER, X_LEDER], [0, X_LEDER]], kobber, y, z);
    }

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    // Et punkt på kernens yderside, ud fra kablets midte
    const kerne = (navn: string, x: number, ud = R_KERNE) => {
      const v = KERNER.find((e) => e.navn === navn)!.v;
      const [y, z] = yz(v, R_KREDS + ud);
      return p(x, y, z);
    };
    const [ySnit, zSnit] = yz(Math.PI / 4, (R_INDER + R_YDER) / 2);
    return {
      gruppe,
      ankre: {
        kb_leder: kerne('brun', X_LEDER - 2, R_LEDER),
        kb_iso: kerne('graa', X_ISO - 4),
        kb_fyld: p(0, 0, 0),
        kb_kappe: p(0, ySnit, zSnit),
        kb_fase: kerne('sort', X_FYLD + 4),
        kb_nul: kerne('blaa', X_FYLD + 6),
        kb_pe: kerne('pe', X_FYLD + 5),
      },
      kamera: { position: [-4.4, 3.4, 8.8], mål: [3.0, 0, 0] },
      opdater() {
        // Kablet står stille
      },
    };
  },
};

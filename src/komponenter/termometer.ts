// Bimetaltermometer WIKA A52.100, størrelse hundrede, bagmonteret med G ½ B og følerrør, tegnet efter WIKA's
// datablad TM 52.01 (hentet fra forhandleren Flowtech, tech data sheet 10527): tabellen for størrelse hundrede
// (skivens diameter, b1 fra fronten til tætningsfladen og b5 fra husets bagside til tætningsfladen), tabellen for
// tilslutningen G ½ B (gevindlængde, nøglevidde og tætningskrave), følerrørets diameter og standardlængde, og
// materialerne. Bimetalspiralens længde og stigning og viserakslen er antaget; databladet nævner kun en bimetalspiral.
// Aksen ligger langs z: ruden vender mod +z, og følerrøret peger mod −z. Termometeret er skåret i halve gennem aksen
// (x > 0 er væk), så akslen kan følges fra spiralen i følerrøret op gennem huset til viseren.
import type * as THREE from 'three';
import { drej, sekskant } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet. Mål i mm.
const D = 100; // skivens og husets diameter (størrelse hundrede)
const B1 = 35; // fronten til tætningsfladen
const B5 = 13; // husets bagside til tætningsfladen
const GEVIND_L = 14; // G ½ B
const SW = 27;
const D_KRAVE = 26;
const D_ROER = 8;
const L1 = 63; // indstikslængde fra tætningsfladen (den korteste standardlængde)
// Antaget
const R_GEVIND = 20.955 / 2; // G ½ B, udvendig diameter
const T_ROER = 0.6;
const L_SPIRAL = 40; // den aktive længde
const SKALA_FRA = (3 * Math.PI) / 4 + Math.PI / 2; // nul nede til venstre ...
const SKALA_SPÆND = (3 * Math.PI) / 2; // ... og fuldt udslag nede til højre
const T_MAKS = 120;

export const termometer: Komponent = {
  id: 'termometer',
  titel: 'Bimetaltermometer',
  beskrivelse: 'Bimetaltermometer med følerrør, skåret i halve gennem aksen: en spiral af to sammenvalsede metaller drejer sig, når temperaturen ændrer sig, og en tynd aksel fører drejningen op til viseren foran skiven.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'Bimetal thermometer, model 52 (data sheet TM 52.01)',
    udgiver: 'WIKA',
    udgave: 'Målene er taget fra udgave 09/2013 (forhandleren Flowtechs kopi); linket går til WIKAs nyere udgave',
    url: 'https://www.wika.com/media/Data-sheets/Temperature/Dial-thermometers/ds_tm5201_en_co.pdf',
    model: 'A52.100 bagmonteret med G ½ B',
    maal: [
      'Skivens diameter, afstanden fra fronten til tætningsfladen og fra husets bagside til tætningsfladen (tabellen for A52.100, bagmonteret)',
      'Gevindlængden, nøglevidden og tætningskravens diameter for G ½ B (tabellen for standardtilslutningen)',
      'Følerrørets diameter og en af standardindstikslængderne',
      'Materialerne: hus, bezelring og følerrør af rustfrit stål, skive af aluminium med sort skala, instrumentglas, justerbar viser og bimetalspiral som måleelement',
    ],
    antaget: [
      'Bimetalspiralens længde og stigning, viserakslen og husets indre er antaget; databladet nævner kun en bimetalspiral',
      'Skalaen er tegnet uden tal, med de to trekanter nær skalaens ender',
      'Spiralen er tegnet, så den drejer som helhed; i virkeligheden sidder den nederste ende fast i følerrøret, og kun den øverste drejer akslen',
    ],
    stykliste: 'Databladets materialeliste',
  },
  dele: [
    { navn: 'Skive med skala', label: 'tm_skive' },
    { navn: 'Viser', label: 'tm_viser' },
    { navn: 'Rude og bezelring', label: 'tm_rude' },
    { navn: 'Hus', label: 'tm_hus' },
    { navn: 'Bimetalspiral', label: 'tm_spiral' },
    { navn: 'Viseraksel', label: 'tm_aksel' },
    { navn: 'Følerrør', label: 'tm_roer' },
    { navn: 'Gevind og sekskant', label: 'tm_gevind' },
  ],
  labels: [
    { id: 'tm_skive', lag: 'dele', gruppe: 'Termometer', navn: 'Skala', def: 'Skiven af aluminium har sort skala. Mellem de to trekanter overholder visningen termometerets nøjagtighedsklasse; uden for dem gælder klassen ikke.' },
    { id: 'tm_viser', lag: 'dele', gruppe: 'Termometer', navn: 'Viser', def: 'Viseren sidder på akslen fra bimetalspiralen. Den kan justeres, så termometeret kan efterstilles.' },
    { id: 'tm_rude', lag: 'dele', gruppe: 'Termometer', navn: 'Rude', def: 'Instrumentglas foran skiven. Bezelringen holder ruden og lukker huset.' },
    { id: 'tm_hus', lag: 'dele', gruppe: 'Termometer', navn: 'Hus', def: 'Huset og bezelringen er af rustfrit stål. Termometeret er bagmonteret, så følerrøret går lige ud bag skiven.' },
    { id: 'tm_spiral', lag: 'dele', gruppe: 'Termometer', navn: 'Bimetalspiral', def: 'To metaller, der udvider sig forskelligt, er valset sammen og viklet til en spiral. Når temperaturen stiger, udvider det ene sig mest, og spiralen drejer sig.' },
    { id: 'tm_aksel', lag: 'dele', gruppe: 'Termometer', navn: 'Viseraksel', def: 'Den tynde aksel fører spiralens drejning op gennem følerrøret til viseren.' },
    { id: 'tm_roer', lag: 'dele', gruppe: 'Termometer', navn: 'Følerrør', def: 'Røret stikkes ned i mediet, gerne i en termolomme. Kun den nederste del, hvor spiralen sidder, måler temperaturen.' },
    { id: 'tm_gevind', lag: 'dele', gruppe: 'Termometer', navn: 'Tilslutning', def: 'Gevindet skrues i med en nøgle på sekskanten, og kraven tætner mod procesrøret eller lommen.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 16; // 1 enhed = 16 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(-1, 0, 0), 0)];
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.35, metalness: 0.6, side: T.DoubleSide, ...ekstra });
    const rustfri = mat(0xb9bec6);
    const rustfriSnit = mat(0xb9bec6, { clippingPlanes: snit });
    const skiveMat = mat(0xe9eaea, { metalness: 0.2, roughness: 0.7, clippingPlanes: snit });
    const sort = mat(0x1d1f22, { metalness: 0.1, roughness: 0.6, clippingPlanes: snit });
    const glas = mat(0xdde9f0, { metalness: 0, roughness: 0.05, transparent: true, opacity: 0.25, depthWrite: false, clippingPlanes: snit });
    const bimetal = mat(0xb87333, { metalness: 0.6 });
    const gruppe = new T.Group();

    // Drejet del om z-aksen: profil [r, z]
    const omZ = (profil: [number, number][], materiale: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = drej(T, mmP(profil), materiale, { segmenter: 64 });
      far.add(me);
      return me;
    };
    const R = D / 2;
    const zBag = -(B1 - B5); // husets bagside
    const zTæt = -B1; // tætningsfladen
    const zSpids = zTæt - L1;

    // Huset (en flad kop), bezelringen med ruden, skiven med skala og den justerbare viser
    omZ([[0, zBag], [R - 3.5, zBag], [R - 0.5, zBag + 3], [R - 0.5, -5], [R - 2, -5], [R - 2, zBag + 1.5], [0, zBag + 1.5]], rustfriSnit);
    omZ([[R - 4, -5.5], [R, -5.5], [R, 0], [R - 4, 0], [R - 4, -1.5], [R - 0.8, -1.5], [R - 0.8, -4], [R - 4, -4]], rustfriSnit);
    omZ([[0, -3], [R - 1, -3], [R - 1, -1.5], [0, -1.5]], glas);
    omZ([[0, -9], [R - 2, -9], [R - 2, -8], [0, -8]], skiveMat);
    for (let i = 0; i <= 24; i++) {
      const v = SKALA_FRA - (i / 24) * SKALA_SPÆND;
      const lang = i % 4 === 0;
      const streg = new T.Mesh(new T.BoxGeometry(mm(lang ? 1.2 : 0.7), mm(lang ? 7 : 4), mm(0.4)), sort);
      const r = R - 6 - (lang ? 3.5 : 2);
      streg.position.set(mm(r * Math.cos(v)), mm(r * Math.sin(v)), mm(-7.8));
      streg.rotation.z = v - Math.PI / 2;
      gruppe.add(streg);
    }
    for (const v of [SKALA_FRA - SKALA_SPÆND * (10 / T_MAKS), SKALA_FRA - SKALA_SPÆND * (110 / T_MAKS)]) {
      const tri = new T.Mesh(new T.ConeGeometry(mm(1.6), mm(3), 3), sort);
      const r = R - 14;
      tri.position.set(mm(r * Math.cos(v)), mm(r * Math.sin(v)), mm(-7.8));
      tri.rotation.z = v - Math.PI / 2; // spidsen peger ud mod skalaen
      gruppe.add(tri);
    }
    const viser = new T.Group();
    viser.position.z = mm(-6);
    gruppe.add(viser);
    const nål = new T.Mesh(new T.BoxGeometry(mm(1.6), mm(R - 6), mm(0.6)), sort);
    nål.position.y = mm((R - 6) / 2 - 6);
    viser.add(nål);
    omZ([[0, -1], [4, -1], [4, 1], [0, 1]], sort, viser);

    // Halsen, sekskanten, kraven, gevindet og følerrøret; skåret op i højre side
    omZ([[0, zBag - 4], [6, zBag - 4], [6, zBag + 0.5], [0, zBag + 0.5]], rustfriSnit);
    const sek = sekskant(T, mm(SW / Math.sqrt(3)), mm(zTæt + 2), mm(zBag - 4), rustfriSnit, mm(1.2));
    gruppe.add(sek);
    omZ([[1.2, zTæt], [D_KRAVE / 2, zTæt], [D_KRAVE / 2, zTæt + 2], [1.2, zTæt + 2]], rustfriSnit);
    const gev: [number, number][] = [[D_ROER / 2 - 0.05, zTæt - GEVIND_L], [R_GEVIND - 0.9, zTæt - GEVIND_L]];
    for (let z = zTæt - GEVIND_L + 0.9; z < zTæt - 0.9; z += 1.81) gev.push([R_GEVIND, z], [R_GEVIND - 0.9, z + 0.9]);
    gev.push([R_GEVIND - 0.9, zTæt], [D_ROER / 2 - 0.05, zTæt]);
    omZ(gev, rustfriSnit);
    omZ([[D_ROER / 2 - T_ROER, zTæt + 1], [D_ROER / 2, zTæt + 1], [D_ROER / 2, zSpids + 2], [D_ROER / 2 - 1.2, zSpids], [0, zSpids], [0, zSpids + T_ROER], [D_ROER / 2 - T_ROER, zSpids + 2]], rustfriSnit);

    // Bimetalspiralen nederst i røret og viserakslen op til viseren; de drejer med temperaturen
    const spiral = new T.Group();
    gruppe.add(spiral);
    const pkt: THREE.Vector3[] = [];
    const vindinger = 14;
    for (let i = 0; i <= vindinger * 24; i++) {
      const t = i / (vindinger * 24);
      const v = t * vindinger * 2 * Math.PI;
      pkt.push(new T.Vector3(mm(2.4 * Math.cos(v)), mm(2.4 * Math.sin(v)), mm(zSpids + 3 + t * L_SPIRAL)));
    }
    spiral.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pkt), vindinger * 24, mm(0.45), 6), bimetal));
    omZ([[0, zSpids + 1], [3.3, zSpids + 1], [3.3, zSpids + 3.5], [0, zSpids + 3.5]], rustfri); // spiralens faste ende i spidsen
    const aksel = new T.Group();
    gruppe.add(aksel);
    omZ([[0, zSpids + 3 + L_SPIRAL - 2], [0.6, zSpids + 3 + L_SPIRAL - 2], [0.6, -6], [0, -6]], rustfri, aksel);
    omZ([[0, zSpids + 3 + L_SPIRAL - 2], [2.4, zSpids + 3 + L_SPIRAL - 2], [2.4, zSpids + 3 + L_SPIRAL], [0, zSpids + 3 + L_SPIRAL]], rustfri, aksel);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        tm_skive: p(-26, -22, -8),
        tm_viser: p(0, 0, -5),
        tm_rude: p(-30, 30, -1.5),
        tm_hus: p(0, -R + 0.5, zBag + 8),
        tm_spiral: p(0, 0, zSpids + 3 + L_SPIRAL / 2),
        tm_aksel: p(0.6, 0, zBag + 6),
        tm_roer: p(0, -D_ROER / 2, zSpids + 12),
        tm_gevind: p(0, -R_GEVIND, zTæt - GEVIND_L / 2),
      },
      kamera: { position: [9.0, 4.0, 5.2], mål: [0, 0, -2.5] },
      opdater(t) {
        // Temperaturen svinger, og spiralen drejer viseren hen over skalaen
        const temp = 60 + 40 * Math.sin(0.4 * t);
        const v = SKALA_FRA - Math.PI / 2 - (temp / T_MAKS) * SKALA_SPÆND;
        viser.rotation.z = v;
        aksel.rotation.z = v;
        spiral.rotation.z = v / 2;
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        proces: { punkt: p(0, 0, zTæt), retning: new T.Vector3(0, 0, -1), dn: 15 },
      },
    };
  },
};

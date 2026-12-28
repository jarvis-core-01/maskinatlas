// Vortex-flowmåler, Yokogawa digitalYEWFLO VY050 (højtrykstype med reduceret boring, ASME-flanger klasse 1500), tegnet
// efter Yokogawas tegningsblad SD 01F07G01-01EN: længde mellem flangerne, flangernes diameter, tykkelse, hulkreds og
// huller, højden op til forstærkerhuset, den indvendige diameter ved flangen og ved målestedet og forstærkerhusets mål.
// Hvirvelgeneratorens bredde og form følger designreglerne i NIST Technical Note 1501 (bredden cirka tre tiendedele af
// boringen); kroppen, halsen og sensoren er antaget og står i kilde.antaget.
// Rørledningen ligger langs x (strømmen mod +x), y er op, og forsiden (z > 0) er skåret væk.
import type * as THREE from 'three';
import { drej, elstrøm, materialer, modUret, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra Yokogawas tegningsblad (VY050, BBA6: CF8M, hævet tætningsflade, klasse 1500)
const L = 230; // længde mellem flangerne
const D_FL = 215.9; // flangens diameter
const T_FL = 45.1; // flangens tykkelse med den hævede tætningsflade
const RF = { d: 92.1, h: 6.4 }; // hævet tætningsflade efter ASME B16.5 (antaget)
const J = 165.1; // hulkreds
const HULLER = 8;
const G = 25.4; // huldiameter
const H = 171; // højden fra rørets akse op til forstærkerhuset
const C = 51.1; // indvendig diameter (Inner Diameter C) ved flangen
const CS = 39.7; // sensorens diameter (Sensor Diameter CS): boringen ved generatoren, fra størrelsen under (tolket)
const HUS = { d: 94, bredde: 125, dybde: 132 }; // forstærkerhuset
// Fra NIST TN 1501: bredden cirka tre tiendedele af boringen, og længden i strømretningen to tredjedele af bredden
// (forholdet, som Cousins m.fl. anbefaler, brugt i NIST's måler til samme boring)
const W = 0.3 * CS;
const DYBDE = 0.67 * W;
// Antaget
const R_KROP = 58; // kroppen mellem flangerne
const X_GEN = -12; // hvirvelgeneratorens forkant
const R_HALS = 20;

export const vortex: Komponent = {
  id: 'vortex',
  titel: 'Vortex-flowmåler',
  beskrivelse: 'Flowmåler, hvor en hvirvelgenerator på tværs af røret får strømmen til at kaste hvirvler skiftevis fra de to sider, skåret op. Antallet af hvirvler pr. sekund er proportionalt med hastigheden. En sensor i generatoren mærker de vekslende kræfter, og forstærkeren regner frekvensen om til flow.',
  fag: 'Centrifugalpumper',
  kilde: {
    titel: 'Vortex Flowmeter VY Series, VY025, VY040, VY050, High Pressure Reduced Bore Type (1 Size Reduction), Drawings',
    udgiver: 'Yokogawa Electric Corporation',
    udgave: 'SD 01F07G01-01EN, 2nd Edition, Aug. 2022',
    url: 'https://web-material3.yokogawa.com/1/32419/files/SD01F07G01-01EN.pdf',
    model: 'VY050, højtrykstype med reduceret boring, ASME-flanger klasse 1500 med hævet tætningsflade',
    maal: [
      'Længden mellem flangerne, flangernes diameter og tykkelse, hulkredsen, antallet af huller og deres diameter',
      'Højden op til forstærkerhuset, den indvendige diameter ved flangen, sensorens diameter og forstærkerhusets mål',
      'Hvirvelgeneratorens bredde i forhold til boringen og dens længde i forhold til bredden (NIST Technical Note 1501)',
    ],
    antaget: [
      'Kroppens ydre form mellem flangerne og overgangen fra flangens boring til målestedets',
      'Den hævede tætningsflades diameter og højde efter ASME B16.5',
      'At sensorens diameter er boringen ved generatoren (den reducerede type har sensoren fra størrelsen under)',
      'Hvirvelgeneratorens trapezform, halsen og sensorens plads i generatoren',
      'Hvirvlerne er vist som strømbånd, der bølger skiftevis efter generatoren',
    ],
    stykliste: 'Tegningsbladets dele: krop med flanger, hvirvelgenerator, hals og forstærkerhus med display og kabelindføring',
    bilag: [
      {
        titel: 'Metering of Fluids at High Velocities with Vortex Shedding Flowmeters (NIST Technical Note 1501)',
        udgiver: 'NIST',
        udgave: '1998',
        url: 'https://nvlpubs.nist.gov/nistpubs/Legacy/TN/nbstechnicalnote1501.pdf',
        brugtTil: 'Princippet og designreglerne for hvirvelgeneratoren: bredden i forhold til rørets diameter og forholdet mellem længde og bredde',
      },
    ],
  },
  dele: [
    { navn: 'Hvirvelgenerator med sensor', label: 'vx_gen' },
    { navn: 'Krop med flanger', label: 'vx_krop' },
    { navn: 'Hals', label: 'vx_hals' },
    { navn: 'Forstærkerhus', label: 'vx_hus' },
    { navn: 'Display', label: 'vx_display' },
    { navn: 'Kabelindføring', label: 'vx_kabel' },
  ],
  labels: [
    { id: 'vx_gen', lag: 'dele', navn: 'Hvirvelgenerator', def: 'En stang på tværs af røret med skarpe kanter, så hvirvlerne løsner sig samme sted ved alle hastigheder. Belægninger eller skader på kanterne ændrer målerens faktor.' },
    { id: 'vx_krop', lag: 'dele', navn: 'Krop', def: 'Kroppen med flanger monteres i rørledningen. Boringen ved generatoren er et trin mindre end ledningen, så hastigheden der bliver højere, og også små strømme giver tydelige hvirvler.' },
    { id: 'vx_hals', lag: 'dele', navn: 'Hals', def: 'Halsen bærer forstærkerhuset og fører sensorens ledninger op til forstærkeren.' },
    { id: 'vx_hus', lag: 'dele', navn: 'Forstærkerhus', def: 'Huset rummer forstærkeren, der omsætter sensorens signal til et udgangssignal for flowet.' },
    { id: 'vx_display', lag: 'dele', navn: 'Display', def: 'Viser flowet ved måleren.' },
    { id: 'vx_kabel', lag: 'dele', navn: 'Kabelindføring', def: 'Her føres kablet ind til forsyning og udgangssignaler.' },
    { id: 'vx_gade', lag: 'tryk', navn: 'Hvirvelgade', def: 'Bag generatoren løsner hvirvler sig skiftevis fra den ene og den anden side og danner en gade af hvirvler, der føres med strømmen.' },
    { id: 'vx_v', lag: 'tryk', navn: 'Strømningshastighed', symbol: 'v', enhed: 'm/s', def: 'Hastigheden i boringen ved generatoren. Den skal være over en mindste værdi, ellers bliver hvirvlerne for svage til at måle.' },
    { id: 'vx_f', lag: 'effekt', navn: 'Hvirvelfrekvens', symbol: 'f', enhed: 'Hz', def: 'Frekvensen af de vekslende kræfter på generatoren: én periode for hver hvirvel fra den ene side og én fra den anden. Den er proportional med hastigheden og omvendt proportional med generatorens bredde.' },
    { id: 'vx_st', lag: 'effekt', navn: 'Strouhal-tal', symbol: 'St', def: 'Forholdet mellem frekvensen gange bredden og hastigheden. For en velformet generator er det næsten konstant over et stort område af Reynoldstal, og derfor er måleren næsten lineær der.' },
    { id: 'vx_signal', lag: 'strom', navn: 'Sensorsignal', def: 'Sensoren i generatoren giver et vekslende signal i takt med hvirvlerne; ledningerne fører det op gennem halsen til forstærkeren.' },
  ],
  byg(T): Model {
    const m = materialer(T);
    const mm = (x: number) => x / 60; // 1 enhed = 60 mm
    const gruppe = new T.Group();
    gruppe.position.y = -mm(H / 2);
    const LOD: Kile = [Math.PI / 2, (3 * Math.PI) / 2];
    const omX = (pkt: [number, number][], mat: THREE.Material, kile: Kile | null = LOD) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.add(drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, { kile: kile ?? undefined, segmenter: 72 }));
      gruppe.add(g);
      return g;
    };
    const L2 = L / 2;
    // Kroppen med flanger: flangens boring C, en kegle ned til målestedets CS og tilbage
    omX([
      [C / 2, -L2], [RF.d / 2, -L2], [RF.d / 2, -L2 + RF.h], [D_FL / 2, -L2 + RF.h], [D_FL / 2, -L2 + T_FL], [R_KROP + 6, -L2 + T_FL], [R_KROP, -L2 + T_FL + 6],
      [R_KROP, L2 - T_FL - 6], [R_KROP + 6, L2 - T_FL], [D_FL / 2, L2 - T_FL], [D_FL / 2, L2 - RF.h], [RF.d / 2, L2 - RF.h], [RF.d / 2, L2],
      [C / 2, L2], [C / 2, L2 - 20], [CS / 2, 30], [CS / 2, -30], [C / 2, -L2 + 20],
    ], m.hus);
    // Bolthullerne i flangerne (dem i den bageste halvdel) som mørke huller
    for (const s of [-1, 1]) {
      for (let k = 0; k < HULLER; k++) {
        const a = ((k + 0.5) * 2 * Math.PI) / HULLER;
        if (Math.sin(a) > 0) continue;
        const hul = new T.Mesh(new T.CylinderGeometry(mm(G / 2), mm(G / 2), mm(T_FL - RF.h + 0.4), 20), m.kappe);
        hul.rotation.z = Math.PI / 2;
        hul.position.set(mm(s * (L2 - RF.h - (T_FL - RF.h) / 2)), mm((J / 2) * Math.cos(a)), mm((J / 2) * Math.sin(a)));
        gruppe.add(hul);
      }
    }
    // Hvirvelgeneratoren: trapez på tværs af boringen, med forkant mod strømmen; den går op i halsen med sensoren
    const trapez = new T.Shape();
    trapez.moveTo(mm(X_GEN), mm(-W / 2));
    trapez.lineTo(mm(X_GEN), mm(W / 2));
    trapez.lineTo(mm(X_GEN + DYBDE), mm(W / 4));
    trapez.lineTo(mm(X_GEN + DYBDE), mm(-W / 4));
    const stang = (fra: number, til: number, mat: THREE.Material) => {
      const geo = new T.ExtrudeGeometry(modUret(T, trapez, 4), { depth: mm(til - fra), bevelEnabled: false });
      // formens x → verdens x, formens y → verdens −z (formen er symmetrisk), ekstruderingen → verdens y; ingen spejling
      geo.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(1, 0, 0), new T.Vector3(0, 0, -1), new T.Vector3(0, 1, 0)));
      const me = new T.Mesh(geo, mat);
      me.position.y = mm(fra);
      gruppe.add(me);
      return me;
    };
    // Stykket på tværs af boringen er helt (det er den vigtige del), i sin egen stålfarve; stykket oppe i
    // kroppens væg er skåret en anelse foran kroppens snitflade, så de to flader ikke flimrer
    const genMat = (m.staal as THREE.MeshStandardMaterial).clone();
    genMat.color.set(0x7f95ad);
    stang(-CS / 2 - 1, CS / 2 + 1, genMat);
    const mg = materialer(T, { z: [new T.Plane(new T.Vector3(0, 0, -1), mm(0.4))] });
    stang(CS / 2 + 1, CS / 2 + 30, mg.staalSnit);
    // Sensoren i generatorens øverste del (piezoelementer)
    const sensor = new T.Mesh(new T.CylinderGeometry(mm(W * 0.28), mm(W * 0.28), mm(16), 20), mg.keramik);
    sensor.position.set(mm(X_GEN + DYBDE * 0.45), mm(CS / 2 + 12), 0);
    gruppe.add(sensor);
    // Halsen op til forstærkerhuset
    const lodret = (pkt: [number, number][], mat: THREE.Material, x: number, kile: Kile | null) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.position.x = mm(x);
      g.add(drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: kile ?? undefined, segmenter: 48 }));
      gruppe.add(g);
    };
    const SNIT_Y: Kile = [Math.PI, 2 * Math.PI]; // fjerner verdens z > 0 for dele, der er drejet om y
    lodret([[11, R_KROP - 6], [R_HALS, R_KROP - 6], [R_HALS, H - 30], [R_HALS + 8, H - 24], [R_HALS + 8, H], [11, H]], m.hus, X_GEN + DYBDE / 2, SNIT_Y);
    // Forstærkerhuset: en cylinder på tværs (med låg for og bag), displayet foran og kabelindføringen i siden
    const hus = new T.Group();
    hus.position.set(mm(X_GEN + DYBDE / 2), mm(H + HUS.d / 2), 0);
    gruppe.add(hus);
    const cyl = new T.Mesh(new T.CylinderGeometry(mm(HUS.d / 2), mm(HUS.d / 2), mm(HUS.dybde - 20), 48), m.alu);
    cyl.rotation.x = Math.PI / 2;
    hus.add(cyl);
    for (const s of [-1, 1]) {
      const laag = new T.Mesh(new T.CylinderGeometry(mm(HUS.d / 2 + 3), mm(HUS.d / 2 + 3), mm(10), 48), m.alu);
      laag.rotation.x = Math.PI / 2;
      laag.position.z = mm(s * (HUS.dybde / 2 - 5));
      hus.add(laag);
    }
    const glas = new T.Mesh(new T.CylinderGeometry(mm(32), mm(32), mm(2), 40), m.skive);
    glas.rotation.x = Math.PI / 2;
    glas.position.z = mm(HUS.dybde / 2 + 0.5);
    hus.add(glas);
    // kabelindføringen sidder lidt inde i huset og ender ved husets samlede bredde
    const kabel = new T.Mesh(new T.CylinderGeometry(mm(11), mm(11), mm(HUS.bredde / 2 - HUS.d / 2 + 12), 20), m.ramme);
    kabel.rotation.z = Math.PI / 2;
    kabel.position.x = mm((HUS.d / 2 - 12 + HUS.bredde / 2) / 2);
    hus.add(kabel);

    // ---- Strømmen (laget tryk): ind gennem boringen, rundt om generatoren og bølgende skiftevis bag den ----
    const P = (x: number, y: number, z: number) => [mm(x), mm(y), mm(z)] as [number, number, number];
    const baner: [number, number, number][][] = [];
    for (const [side, fase] of [[1, 0], [-1, Math.PI]] as const) {
      for (const y of [-10, 8]) {
        const b: [number, number, number][] = [P(-L2 - 80, y, side * 9), P(-40, y, side * 9), P(X_GEN, y, side * (W / 2 + 4)), P(X_GEN + DYBDE, y, side * (W / 2 + 2))];
        for (let x = X_GEN + DYBDE + 10; x <= L2 + 80; x += 10) {
          const amp = Math.min(1, (x - X_GEN - DYBDE) / 20) * 7;
          b.push(P(x, y, side * 4 + amp * Math.sin((x - X_GEN) / 14 + fase)));
        }
        baner.push(b);
      }
    }
    const strøm = strømbånd(T, baner, { start: TRYKFARVER.høj, midt: TRYKFARVER.midt, slut: TRYKFARVER.midt, midtVed: 0.4, radius: mm(3), fart: 0.3, antal: 34, opacitet: 0.95 });
    gruppe.add(strøm.gruppe);
    // Sensorsignalet (laget strom): op gennem halsen til forstærkeren
    const signal = elstrøm(T, [[P(X_GEN + DYBDE * 0.45, CS / 2 + 12, 4), P(X_GEN + DYBDE * 0.45, H - 10, 4), P(X_GEN + DYBDE / 2, H + 20, 4)]], { radius: mm(1.2), fart: 0.3, afstand: mm(10) });
    gruppe.add(signal.gruppe);

    const v = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z)).add(gruppe.position);
    return {
      gruppe,
      ankre: {
        vx_gen: v(X_GEN + DYBDE / 2, -8, 0),
        vx_krop: v(45, -R_KROP + 8, 0),
        vx_hals: v(X_GEN + DYBDE / 2 - R_HALS, H - 60, 0),
        vx_hus: v(X_GEN + DYBDE / 2 + 0.7 * (HUS.d / 2), H + HUS.d / 2 + 0.7 * (HUS.d / 2), 30),
        vx_display: v(X_GEN + DYBDE / 2, H + HUS.d / 2, HUS.dybde / 2 + 1.5),
        vx_kabel: v(X_GEN + DYBDE / 2 + HUS.bredde / 2, H + HUS.d / 2, 0),
        vx_gade: v(75, 8, 4),
        vx_v: v(-75, 8, 9),
        vx_f: v(X_GEN + DYBDE + 30, -10, 4),
        vx_st: v(X_GEN, -14, W / 2),
        vx_signal: v(X_GEN + DYBDE * 0.45, H - 60, 4),
      },
      lagObjekter: { tryk: [strøm.gruppe], strom: [signal.gruppe] },
      kamera: { position: [4.8, 3.6, 10.6], mål: [0, -0.1, -0.2] },
      opdater(t) {
        strøm.opdater(t);
        signal.opdater(t, Math.sin(6 * t));
      },
      enhedPrMm: mm(1),
    };
  },
};

// Ultralydsflowmåler til montage uden på røret (clamp-on), med to Flexim-transducere af typen FSM (1 MHz) i
// V-montage på et stålrør DN 100. Transducernes længde, bredde og højde, frekvens, materialer og rørområde er fra Flexims
// tekniske specifikation for clamp-on-transducere til væsker. Fujis vejledning i at regne transducernes afstand (bilag)
// giver, hvad afstanden afhænger af: rørets mål og materiale, væskens lydhastighed og V- eller Z-montage.
// Lydvinklerne er regnet med Snells lov ud fra lydhastighederne i stål og vand; skinnen, spændebåndene og røret er
// antaget og står i kilde.antaget.
// Røret ligger langs x (strømmen mod +x), y er op, og rørets forside (z > 0) er skåret væk, så lydvejen ses.
import type * as THREE from 'three';
import { drej, elstrøm, materialer, strømbånd, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra Flexims specifikation (FSM-LNNN, teknisk type CDM2LZ1, 1 MHz; anbefalet indvendig rørdiameter 100–1000 mm)
const T_L = 64; // transducerens længde
const T_B = 32; // bredde
const T_H = 40.5; // højde
// Antaget: røret (DN 100, schedule 40) og lyden i vand og stål
const D_YD = 114.3;
const VÆG = 6.0;
const R_IND = D_YD / 2 - VÆG;
const C_VAND = 1480; // m/s, vand ved ca. 20 °C
const C_STÅL_T = 3230; // tværbølger i stål
const θ_VAND = (22 * Math.PI) / 180; // vinklen i væsken fra rørets normal (antaget for transduceren)
const θ_STÅL = Math.asin((Math.sin(θ_VAND) * C_STÅL_T) / C_VAND); // Snells lov
const X_VÆG = VÆG * Math.tan(θ_STÅL); // vandret forskydning gennem væggen
const X_V = 2 * R_IND * Math.tan(θ_VAND); // vandret fra væggen øverst ned til refleksionen forneden (halvdelen af V'et)
const AFSTAND = 2 * (X_V + X_VÆG); // mellem lydens indgangspunkter på rørets yderside
const L_RØR = 380;
const OMEGA = 1;

export const ultralydsflowmaaler: Komponent = {
  id: 'ultralydsflowmaaler',
  titel: 'Ultralydsflowmåler (clamp-on)',
  beskrivelse: 'Flowmåler, der spændes uden på røret, skåret op. To transducere sender skiftevis ultralyd skråt gennem rørvæggen og væsken. Lyden går hurtigere med strømmen end mod den, og forskellen i løbetid er et mål for strømningshastigheden. Røret skal ikke åbnes, og intet stikker ind i væsken.',
  fag: 'Centrifugalpumper',
  kilde: {
    titel: 'Flexim Clamp-on Ultrasonic Transducers for Measurement of Liquids, Technical Specification',
    udgiver: 'Flexim (Emerson)',
    udgave: 'TS_CxxxxxxV6-2EN, 2026-01-01',
    url: 'https://www.emerson.com/documents/automation/product-data-sheet-flexim-clamp-on-ultrasonic-transducers-for-measurement-of-liquids-en-11549940.pdf',
    model: 'Transducerpar FSM-LNNN (teknisk type CDM2LZ1, 1 MHz) i V-montage på et stålrør DN 100',
    maal: [
      'Transducernes længde, bredde og højde, frekvens og rørområde (tabellen for forskydningsbølge-transducere)',
      'Huset af PEEK med dæksel af rustfrit stål og kontaktfladen af PEEK (tabellen)',
      'At transducerne monteres med en holder af typen Variofix (fodnoterne)',
      'At afstanden mellem transducerne afhænger af rørets mål og materiale, væskens lydhastighed og montagen (bilaget)',
    ],
    antaget: [
      'Røret: stål DN 100 med schedule 40',
      'Vinklen i væsken og lydhastighederne i stål og vand; vinklen i stålet og afstanden er regnet med Snells lov',
      'Holderens form som en skinne, spændebåndene og deres materiale og koblingslaget',
      'Lydimpulserne og strømmen er vist langsomt i afspilningen',
    ],
    stykliste: 'Specifikationens dele: to transducere med kabel og en holder (Variofix); spændebånd og koblingslag er antaget',
    bilag: [
      {
        titel: 'Ultrasonic Flowmeter Calculation Sensor Spacing Manual',
        udgiver: 'Fuji Electric',
        udgave: 'Manual for website',
        url: 'https://www.fujielectric.com/products/instruments/flow_ultra/box/pdf/TN1FSVG-TOOLb-E.pdf',
        brugtTil: 'Hvad transducernes afstand i Fujis beregning afhænger af: rørets ydre diameter, materiale og godstykkelse, foring, væskens lydhastighed og V- eller Z-montage',
      },
    ],
  },
  dele: [
    { navn: 'Transducere', label: 'ul_trans' },
    { navn: 'Monteringsskinne', label: 'ul_skinne' },
    { navn: 'Spændebånd', label: 'ul_baand' },
    { navn: 'Koblingslag', label: 'ul_kobling' },
    { navn: 'Rør', label: 'ul_roer' },
  ],
  labels: [
    { id: 'ul_trans', lag: 'dele', navn: 'Transducere', def: 'To lydhoveder, der skiftevis sender og modtager ultralyd. De sidder skråt, så lyden går på skrå ind i røret.' },
    { id: 'ul_skinne', lag: 'dele', navn: 'Monteringsskinne', def: 'Skinnen holder transducerne i den afstand, der regnes ud fra rørets mål, materialet og væskens lydhastighed.' },
    { id: 'ul_baand', lag: 'dele', navn: 'Spændebånd', def: 'Båndene spænder skinnen fast om røret, så transducerne ligger tæt an.' },
    { id: 'ul_kobling', lag: 'dele', navn: 'Koblingslag', def: 'Et tyndt lag, for eksempel en folie eller pasta, mellem transducer og rør fjerner luften, så lyden kommer ind i rørvæggen.' },
    { id: 'ul_roer', lag: 'dele', navn: 'Rør', def: 'Lyden brydes, når den går fra transduceren ind i stålet og videre ind i væsken. Belægninger og luftbobler i røret svækker signalet.' },
    { id: 'ul_v', lag: 'tryk', navn: 'Strømningshastighed', symbol: 'v', enhed: 'm/s', def: 'Væsken strømmer hurtigst midt i røret. Måleren måler middelhastigheden langs lydvejen og regner den om til middelhastigheden over hele tværsnittet med en profilfaktor, der afhænger af Reynolds tal.' },
    { id: 'ul_lyd', lag: 'strom', navn: 'Lydimpulser', def: 'Lyden går skråt ned gennem væsken, reflekteres i bunden af røret og op til den anden transducer, skiftevis med og mod strømmen.' },
    { id: 'ul_dt', lag: 'effekt', navn: 'Løbetidsforskel', symbol: 'Δt', enhed: 'ns', def: 'Lyden er en anelse hurtigere med strømmen end mod den. Forskellen i løbetid er proportional med strømningshastigheden.' },
    { id: 'ul_c', lag: 'effekt', navn: 'Lydhastighed', symbol: 'c', enhed: 'm/s', def: 'Lydhastigheden i væsken bestemmer vinklen i væsken og dermed afstanden mellem transducerne. Den afhænger af væsken og dens temperatur.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const hel = materialer(T);
    const mm = (x: number) => x / 60; // 1 enhed = 60 mm
    const gruppe = new T.Group();
    gruppe.position.y = -mm(10);
    const LOD: Kile = [Math.PI / 2, (3 * Math.PI) / 2];
    const L2 = L_RØR / 2;
    const RY = D_YD / 2;

    // ---- Røret (skåret) ----
    const rørG = new T.Group();
    rørG.rotation.y = Math.PI / 2;
    rørG.add(drej(T, [[R_IND, -L2], [RY, -L2], [RY, L2], [R_IND, L2]].map(([r, x]) => [mm(r), mm(x)] as [number, number]), m.staalSnit, { kile: LOD, segmenter: 96 }));
    gruppe.add(rørG);

    // ---- Transducerne: skrå hus af PEEK med dæksel af rustfrit stål, kabel ud foroven ----
    const xA = -AFSTAND / 2; // lydens indgangspunkt under transducer A (opstrøms)
    const xB = AFSTAND / 2;
    const peek = (hel.plast as THREE.MeshStandardMaterial).clone();
    peek.color.set(0xc9b48a);
    const dæk = (hel.staal as THREE.MeshStandardMaterial).clone();
    dæk.color.set(0xe8ecf0);
    (dæk as THREE.MeshStandardMaterial).metalness = 0.35;
    (dæk as THREE.MeshStandardMaterial).roughness = 0.3;
    const skinneMat = (hel.alu as THREE.MeshStandardMaterial).clone();
    skinneMat.color.set(0xd7dde4);
    const båndMat = (m.staalSnit as THREE.MeshStandardMaterial).clone();
    båndMat.color.set(0x4e5763);
    const kabelMat = (hel.gummi as THREE.MeshStandardMaterial).clone();
    kabelMat.color.set(0x3a3f46);
    const transducer = (x: number, retning: number) => {
      const g = new T.Group();
      g.position.set(mm(x), mm(RY + 0.6), 0);
      gruppe.add(g);
      // profil i (længde, højde): skrå forkant ind mod den anden transducer
      const s = new T.Shape();
      s.moveTo(mm(-T_L / 2), 0);
      s.lineTo(mm(T_L / 2), 0);
      s.lineTo(mm(T_L / 2), mm(T_H * 0.55));
      s.lineTo(mm(T_L / 2 - 14), mm(T_H));
      s.lineTo(mm(-T_L / 2), mm(T_H));
      const geo = new T.ExtrudeGeometry(s, { depth: mm(T_B), bevelEnabled: false });
      geo.translate(0, 0, -mm(T_B / 2));
      if (retning < 0) geo.scale(-1, 1, 1);
      const krop = new T.Mesh(geo, peek);
      krop.material.side = T.DoubleSide;
      g.add(krop);
      // dækslet af rustfrit stål: en bøjet plade over toppen og ned ad siderne
      const låg = new T.Mesh(new T.BoxGeometry(mm(T_L - 18), mm(2.5), mm(T_B + 2)), dæk);
      låg.position.set(-retning * mm(7), mm(T_H + 1.25), 0);
      g.add(låg);
      for (const sz of [-1, 1]) {
        const flap = new T.Mesh(new T.BoxGeometry(mm(T_L - 18), mm(9), mm(1.2)), dæk);
        flap.position.set(-retning * mm(7), mm(T_H - 4), sz * mm(T_B / 2 + 0.6));
        g.add(flap);
      }
      // kablet ud fra den skrå kant, op gennem en slids i skinnen
      const kabelKurve = new T.CatmullRomCurve3([
        new T.Vector3(retning * mm(T_L / 2 - 8), mm(T_H - 4), 0),
        new T.Vector3(retning * mm(T_L / 2 + 6), mm(T_H + 16), 0),
        new T.Vector3(retning * mm(T_L / 2 + 30), mm(T_H + 40), -mm(10)),
        new T.Vector3(retning * mm(T_L / 2 + 70), mm(T_H + 52), -mm(30)),
      ]);
      g.add(new T.Mesh(new T.TubeGeometry(kabelKurve, 30, mm(3), 10, false), kabelMat));
      const forskr = new T.Mesh(new T.CylinderGeometry(mm(5), mm(5), mm(12), 16), hel.staal);
      forskr.position.set(retning * mm(T_L / 2 - 6), mm(T_H - 2), 0);
      forskr.rotation.z = -retning * Math.PI / 4;
      g.add(forskr);
      return g;
    };
    // en form i planet (y, z) trukket ud langs x: formens x → y, formens y → z, ekstruderingen → x
    const langsX = (form: THREE.Shape, x0: number, l: number, mat: THREE.Material) => {
      const geo = new T.ExtrudeGeometry(form, { depth: mm(l), bevelEnabled: false, curveSegments: 24 });
      geo.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0)));
      const me = new T.Mesh(geo, mat);
      me.position.x = mm(x0);
      gruppe.add(me);
      return me;
    };
    // sadel: flad top i højden yTop, bund der følger rørets yderside, bredde ±w på tværs
    const sadel = (w: number, yTop: number) => {
      const f = new T.Shape();
      f.moveTo(mm(yTop), mm(-w));
      f.lineTo(mm(yTop), mm(w));
      for (let i = 0; i <= 16; i++) {
        const z = w - (i / 16) * 2 * w;
        f.lineTo(mm(Math.sqrt(RY * RY - z * z)), mm(z));
      }
      return f;
    };
    // lydens indgangspunkt ligger ved transducernes inderste ende (krystallet sidder på den skrå kant og sender skråt indad)
    const cA = xA - T_L / 2 + 10;
    const cB = xB + T_L / 2 - 10;
    transducer(cA, -1); // skrå kant og kabel udad, væk fra den anden transducer
    transducer(cB, 1);
    // koblingslaget fylder spalten mellem den flade transducer og det runde rør
    const koblingMat = new T.MeshStandardMaterial({ color: 0x3fb6e0, roughness: 0.35 });
    for (const c of [cA, cB]) langsX(sadel(T_B / 2 + 1, RY + 0.6), c - (T_L - 4) / 2, T_L - 4, koblingMat);
    // Monteringsskinnen over transducerne med slidser til kablerne, ben med sadel og spændebånd uden for benene
    const skinneL = AFSTAND + 2 * T_L + 40;
    const SB = T_B / 2 + 8;
    const top = new T.Shape();
    top.moveTo(mm(-skinneL / 2), mm(-SB));
    top.lineTo(mm(skinneL / 2), mm(-SB));
    top.lineTo(mm(skinneL / 2), mm(SB));
    top.lineTo(mm(-skinneL / 2), mm(SB));
    for (const [c, r] of [[cA, -1], [cB, 1]] as const) {
      const xa = c + r * (T_L / 2 - 10);
      const xb = c + r * (T_L / 2 + 10);
      const x0 = Math.min(xa, xb);
      const x1 = Math.max(xa, xb);
      top.holes.push(new T.Path([new T.Vector2(mm(x0), mm(-9)), new T.Vector2(mm(x0), mm(8)), new T.Vector2(mm(x1), mm(8)), new T.Vector2(mm(x1), mm(-9))]));
    }
    const topGeo = new T.ExtrudeGeometry(top, { depth: mm(6), bevelEnabled: false });
    const skinne = new T.Mesh(topGeo, skinneMat);
    skinne.rotation.x = Math.PI / 2; // formens y → z, ekstruderingen nedad
    skinne.position.y = mm(RY + T_H + 9.1);
    gruppe.add(skinne);
    for (const s of [-1, 1]) {
      langsX(sadel(SB, RY + T_H + 4.5), s > 0 ? skinneL / 2 - 10 : -skinneL / 2, 10, skinneMat);
      const bånd = new T.Mesh(new T.TorusGeometry(mm(RY + 1.2), mm(1.2), 8, 96), båndMat);
      bånd.rotation.y = Math.PI / 2;
      bånd.scale.set(1, 1, 6);
      bånd.position.x = mm(s * (skinneL / 2 + 8));
      gruppe.add(bånd);
      const lås = new T.Mesh(new T.BoxGeometry(mm(18), mm(8), mm(12)), båndMat);
      lås.position.set(mm(s * (skinneL / 2 + 8)), mm(RY + 4), -mm(14));
      gruppe.add(lås);
    }

    // ---- Strømmen (laget tryk): hurtigst i midten ----
    const P = (x: number, y: number, z: number) => [mm(x), mm(y), mm(z)] as [number, number, number];
    const baner: [number, number, number][][] = [];
    for (const [y, z] of [[0, 4], [24, 8], [-24, 8], [40, 6], [-40, 6], [0, 30]] as const) baner.push([P(-L2 + 5, y, z), P(L2 - 5, y, z)]);
    const strøm = strømbånd(T, baner, { start: 0x5aa7d6, midt: 0x4f97c8, slut: 0x3f85b8, radius: mm(3), fart: 0.3, antal: 16, opacitet: 0.75 });
    gruppe.add(strøm.gruppe);

    // ---- Lydvejen (laget strom): fra A skråt ned, refleksion i bunden og op til B, og tilbage igen ----
    const yTop = R_IND;
    const vej = (dz: number) => [
      P(xA, RY, dz), P(-X_V, yTop, dz), P(0, -R_IND, dz), P(X_V, yTop, dz), P(xB, RY, dz),
    ];
    const med = elstrøm(T, [vej(2)], { radius: mm(2.2), fart: 0.35, afstand: mm(26) });
    const mod = elstrøm(T, [vej(-2).reverse()], { radius: mm(2.2), fart: 0.3, afstand: mm(26) });
    gruppe.add(med.gruppe, mod.gruppe);

    const v = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z)).add(gruppe.position);
    return {
      gruppe,
      ankre: {
        ul_trans: v(cA, RY + T_H * 0.45, T_B / 2),
        ul_skinne: v(-skinneL / 2 + 30, RY + T_H + 10, SB),
        ul_baand: v(skinneL / 2 + 8, (RY + 2.4) * Math.cos(0.14), -(RY + 2.4) * Math.sin(0.14)),
        ul_kobling: v(cB, RY - 1.5, T_B / 2 + 1),
        ul_roer: v(-L2 + 40, -RY + VÆG / 2, 0.5),
        ul_v: v(-L2 + 50, 0, 6),
        ul_lyd: v(0, -R_IND + 1, 2),
        ul_dt: v(X_V, yTop - 2, 2),
        ul_c: v(-X_V / 2, 0, 2),
      },
      lagObjekter: { tryk: [strøm.gruppe], strom: [med.gruppe, mod.gruppe] },
      kamera: { position: [3.2, 4.4, 7.4], mål: [0, 0.3, -0.2] },
      opdater(t) {
        strøm.opdater(t);
        // skiftevis med og mod strømmen
        const fase = Math.sin(OMEGA * t * 2);
        med.opdater(t, fase > 0 ? 1 : 0.15);
        mod.opdater(t, fase > 0 ? 0.15 : 1);
      },
      enhedPrMm: mm(1),
    };
  },
};

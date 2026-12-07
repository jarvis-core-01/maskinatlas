// Returfilter HYDAC RFM 165 (tankmonteret returfilter med 2-huls flange), tegnet efter HYDAC's datablad
// EN 7.106.17/05.22: de ydre mål fra måltegningen (s. 6), opbygningen fra beskrivelsen (s. 1–2). Databladet har ikke
// en snittegning, så filterelementet, bypassventilen og kanalerne er tegnet, som et returfilter er bygget; det står i
// kilde.antaget.
// Filteret står lodret med flangen på tanklåget (y = 0 er flangens underside): hoved og låg over tanklåget, skålen
// med elementet nede i tanken. Forsiden (z > 0) er skåret væk.
import type * as THREE from 'three';
import { drej, fjeder, materialer, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (RFM 165, s. 6). Mål i mm.
const A = 138.5; // flangens længde over ørerne
const D1 = 84.3; // filterskålens diameter
const F1 = 11; // monteringshullernes diameter
const F2 = 15; // flangens tykkelse
const F3 = 109.5; // afstand mellem monteringshullerne (aflæst som hulkreds)
const F5 = 115.5; // hovedets diameter
const H1 = 245; // flangens underside → skålens bund (udløbet T)
const H2 = 81; // flangens overside → lågets top
const H4 = 34; // flangens underside → tilslutningen R

// Antaget
const DN = 25; // tilslutningen R
const T_R = 20; // udløbet i bunden af skålen
const EL_YD = 33; // elementets yderradius
const EL_IND = 20; // elementets inderradius

export const returfilter: Komponent = {
  id: 'returfilter',
  titel: 'Returfilter',
  beskrivelse: 'Returfilter til montage på tanken, skåret op: filterhoved, låg, skål, filterelement og bypassventil – og hvorfor det er her, olien bliver renset, før den løber tilbage i tanken.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'RFM Return line filter with 2-hole mounting (data sheet)',
    udgiver: 'HYDAC',
    udgave: 'EN 7.106.17/05.22',
    url: 'https://www.hydac.com/shop/media/catalog/crossbase/PRD_DOC_BPR/PRD_DOC_BPR_7106-00001__SEN__AIN__V17.pdf',
    model: 'RFM 165, filterhoved af aluminium, skål og låg af polyamid, med bypassventil',
    maal: [
      'Flangens længde, tykkelse og monteringshuller og hovedets diameter',
      'Skålens diameter og længden ned til udløbet',
      'Højden op til låget og til tilslutningen R',
    ],
    antaget: [
      'Databladet har ikke en snittegning: filterelementets størrelse, bypassventilen med fjeder, kanalerne i hovedet og pakningerne er tegnet, som et returfilter er bygget',
      'Tilslutningens størrelse og udløbets diameter er antaget; tilstopningsindikatoren er vist som en skrue i porten VA',
    ],
    stykliste: 'Beskrivelsen af filterhuset i databladet (filterhoved med flange, skål og låg) og symbolet (filterelement og bypassventil)',
  },
  dele: [
    { navn: 'Filterhoved med flange', label: 'rf_hoved' },
    { navn: 'Låg', label: 'rf_laag' },
    { navn: 'Filterskål', label: 'rf_skaal' },
    { navn: 'Filterelement', label: 'rf_element' },
    { navn: 'Bypassventil', label: 'rf_bypass' },
    { navn: 'Tilstopningsindikator', label: 'rf_indikator' },
  ],
  labels: [
    { id: 'rf_hoved', lag: 'dele', navn: 'Filterhoved', def: 'Hovedet af aluminium er boltet på tanklåget med to bolte. Returolien fra anlægget kommer ind gennem tilslutningen R på siden.' },
    { id: 'rf_laag', lag: 'dele', navn: 'Låg', def: 'Låget skrues af, når filterelementet skal skiftes. Elementet trækkes op gennem hovedet, uden at rørene skal af.' },
    { id: 'rf_skaal', lag: 'dele', navn: 'Filterskål', def: 'Skålen hænger ned i tanken under olieniveauet, så den rensede olie løber stille ud i bunden af tanken uden at skumme og trække luft med.' },
    { id: 'rf_element', lag: 'dele', navn: 'Filterelement', def: 'Et foldet filtermateriale om et støtterør. Olien løber gennem folderne, og partiklerne bliver hængende. Filterets finhed bestemmer, hvor ren olien bliver, og renheden angives som en renhedsklasse for olien.' },
    { id: 'rf_bypass', lag: 'dele', navn: 'Bypassventil', def: 'En fjederbelastet ventil, der åbner, når elementet er så tilstoppet, at trykfaldet bliver for stort, eller når olien er kold og tyk. Så løber olien uden om elementet, og elementet bliver ikke presset sammen, men olien bliver ikke renset.' },
    { id: 'rf_indikator', lag: 'dele', navn: 'Tilstopningsindikator', def: 'Viser, når trykket foran elementet stiger, fordi elementet er ved at være fyldt. Den slår til, før bypassventilen åbner, så elementet kan skiftes i tide.' },
    { id: 'rf_dp', lag: 'tryk', navn: 'Trykfald over filteret', symbol: 'Δp', enhed: 'bar', def: 'Trykforskellen mellem indløbet og udløbet. Med et rent element er den lille. Den stiger, efterhånden som elementet fyldes med snavs, og når den når indikatorens indstilling, skal elementet skiftes.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 230; // 1 enhed = 230 mm
    const gruppe = new T.Group();
    const a = new T.Group();
    a.rotation.x = -Math.PI / 2; // lokal z → verdens y; lokal y = verdens −z, så kilen [π, 2π] fjerner forsiden
    gruppe.add(a);
    const FOR: Kile = [Math.PI, 2 * Math.PI];
    const dr = (pkt: [number, number][], mat: THREE.Material) => drej(T, pkt.map(([r, z]) => [mm(r), mm(z)] as [number, number]), mat, { kile: FOR });
    const top = F2 + H2;

    // Filterhoved (aluminium): flange med to ører og huller, hovedet over flangen med indløbskanalen R
    // Omridset: den runde krop (F5) med et øre i hver ende om monteringshullerne; i hver retning den største radius
    const ørR = A / 2 - F3 / 2;
    const omrids: THREE.Vector2[] = [];
    for (let i = 0; i < 96; i++) {
      const v = (2 * Math.PI * i) / 96;
      const ux = Math.cos(v);
      const uy = Math.sin(v);
      let r = F5 / 2;
      for (const cx of [-F3 / 2, F3 / 2]) {
        const uc = ux * cx;
        const disk = uc * uc - cx * cx + ørR * ørR;
        if (disk >= 0) r = Math.max(r, uc + Math.sqrt(disk));
      }
      omrids.push(new T.Vector2(mm(r * ux), mm(r * uy)));
    }
    const flangeForm = new T.Shape(omrids);
    flangeForm.holes.push(new T.Path().absarc(0, 0, mm(D1 / 2 + 1), 0, 2 * Math.PI, true));
    for (const s of [-1, 1]) flangeForm.holes.push(new T.Path().absarc(mm((s * F3) / 2), 0, mm(F1 / 2), 0, 2 * Math.PI, true));
    const flange = new T.Mesh(new T.ExtrudeGeometry(flangeForm, { depth: mm(F2), bevelEnabled: false, curveSegments: 24 }), m.alu);
    flange.rotation.x = -Math.PI / 2; // formen ligger i xz-planet, tykkelsen opad
    gruppe.add(flange);
    const hoved = dr([[D1 / 2 + 1, F2], [F5 / 2, F2], [F5 / 2, 58], [D1 / 2 - 2, 58], [D1 / 2 - 2, 40], [EL_YD + 4, 40], [EL_YD + 4, F2 + 4], [D1 / 2 + 1, F2 + 4]], m.alu);
    // Indløbskanal R fra siden (mørk boring)
    const mørk = new T.MeshStandardMaterial({ color: 0x1b1f26, roughness: 0.9, clippingPlanes: snit });
    const kanal = new T.Mesh(new T.CylinderGeometry(mm(12.5), mm(12.5), mm(F5 / 2 - 12), 24), mørk);
    kanal.rotation.z = Math.PI / 2;
    kanal.position.set(mm(-(F5 / 2 + 12) / 2), mm(H4), 0);
    // Låg (polyamid) med ribber
    const låg = dr([[0.01, 58], [F5 / 2 - 2, 58], [F5 / 2 - 2, top - 14], [F5 / 2 - 18, top - 4], [20, top], [0.01, top]], m.plast);
    const pakning = dr([[F5 / 2 - 10, 57], [F5 / 2 - 4, 57], [F5 / 2 - 4, 59.5], [F5 / 2 - 10, 59.5]], m.gummi);
    // Filterskål (polyamid) ned i tanken med udløbet T i bunden
    const skål = dr([[D1 / 2 - 3, F2], [D1 / 2, F2], [D1 / 2, -H1 + 32], [T_R + 4, -H1 + 20], [T_R + 4, -H1], [T_R, -H1], [T_R, -H1 + 20], [D1 / 2 - 3, -H1 + 34]], m.plast);
    // Filterelement: foldet filtermateriale om et hullet støtterør, med endekapper; bypassventil i den øverste endekappe
    const element = new T.Group();
    const bund = -H1 + 42;
    element.add(dr([[EL_IND, 22], [EL_YD + 2, 22], [EL_YD + 2, 28], [EL_IND, 28]], m.staalSnit));
    element.add(dr([[0.01, bund - 6], [EL_YD + 2, bund - 6], [EL_YD + 2, bund], [0.01, bund]], m.staalSnit));
    const folder: [number, number][] = [];
    for (let i = 0; i <= 60; i++) {
      const y = 22 - ((22 - bund) * i) / 60;
      folder.push([EL_YD - (i % 2 === 0 ? 0 : 1.5), y]);
    }
    element.add(dr([[EL_IND + 3, bund], ...folder.reverse(), [EL_IND + 3, 22]], m.skive));
    element.add(dr([[EL_IND, bund], [EL_IND + 1.5, bund], [EL_IND + 1.5, 22], [EL_IND, 22]], m.staalSnit));
    const bypass = new T.Group();
    bypass.add(dr([[0.01, 44], [12, 44], [12, 48], [0.01, 48]], m.staalSnit));
    bypass.add(fjeder(T, mm(7), mm(1), mm(48), mm(56), 4, m.fjeder, FOR));
    // Tilstopningsindikator i porten VA på hovedets side
    const indikator = new T.Group();
    const vs = new T.Mesh(new T.CylinderGeometry(mm(9), mm(9), mm(22), 20), m.staal);
    vs.rotation.z = Math.PI / 2;
    vs.position.set(mm(F5 / 2 + 9), mm(H4 + 8), mm(-20));
    indikator.add(vs);
    a.add(hoved, låg, pakning, skål, element, bypass);
    gruppe.add(kanal, indikator);

    // Olien: ind fra siden i R over elementet, ned gennem hullet i topkappen til elementets midte, ud gennem folderne
    // og ned gennem skålen til tanken
    const kurver: [number, number, number][][] = [-1, 1].map((s) =>
      [[-F5 / 2 - 60, H4, 0], [-14, H4, 0], [s * 8, 30, 0], [s * 8, 12, 0], [s * 10, -60, 0], [s * (EL_YD + 4), -100, 0], [s * (D1 / 2 - 6), -160, 0], [s * 8, -H1 + 10, 0], [s * 8, -H1 - 50, 0]].map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]));
    const strøm = strømbånd(T, kurver, { start: TRYKFARVER.midt, slut: TRYKFARVER.lav, midtVed: 0.55, radius: mm(5), fart: 0.25, antal: 24, opacitet: 0.9 });
    gruppe.add(strøm.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        rf_hoved: p(-F5 / 2, 40),
        rf_laag: p(20, top),
        rf_skaal: p(-D1 / 2, -120),
        rf_element: p(EL_YD - 1, -60),
        rf_bypass: p(10, 50),
        rf_indikator: p(F5 / 2 + 18, H4 + 8, -20),
        rf_dp: p(0, -40),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [0.5, 0.05, 2.9], mål: [0, -0.33, 0] },
      opdater(t) {
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        R: { punkt: p(-F5 / 2, H4), retning: new T.Vector3(-1, 0, 0), dn: DN },
        T: { punkt: p(0, -H1), retning: new T.Vector3(0, -1, 0), dn: 40 },
      },
    };
  },
};

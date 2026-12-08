// Viskos torsionssvingningsdæmper Geislinger Vdamp VB 50/7, tegnet efter Geislinger's katalog (Vdamp Catalog
// Version 1.6, August 2020): tabellen over tekniske data (udvendig og indvendig diameter, bredde, inertiringens
// inertimoment og overflade) og snittet i figur et (hus, dæksel, tætning, inertiring, leje og silikoneolie).
// Ringens radier og bredde står ikke i tabellen; de er regnet ud fra ringens inertimoment og overflade med stål som
// materiale. Godstykkelserne, spalterne og boltene er antaget.
// Akslen ligger langs z med dækslet mod +z og krumtapakslen mod −z. Den øverste kile er skåret væk som i figuren.
import type * as THREE from 'three';
import { drej, materialer, sekskant, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra tabellen (VB 50/7). Mål i mm.
const D = 500; // udvendig diameter
const E = 250; // indvendig diameter
const B = 70; // bredde
// Inertiringen regnet ud fra tabellens inertimoment og overflade (stål)
const R_RING_I = 155;
const R_RING_Y = 245;
const B_RING = 55;
// Antaget
const T_BAG = 7.5; // husets bagvæg (så de to aksiale spalter er lige store)
const T_YDER = 4; // husets ydervæg
const R_NAV = 153; // navet går ud til ringrummet
const SPALTE = 1;
const T_PAKNING = 0.5;
const T_DÆKSEL = 5.5;
const R_DÆKSEL_I = 147;
const R_BOLT = 137; // boltene til krumtapakslen
const N_BOLTE = 8;

export const vibrationsdaemper: Komponent = {
  id: 'vibrationsdaemper',
  titel: 'Vibrationsdæmper',
  beskrivelse: 'Viskos torsionssvingningsdæmper til krumtapakslens frie ende, skåret op: huset sidder fast på akslen, og indeni ligger en tung inertiring, som kun hænger sammen med huset gennem en tynd film af silikoneolie. Ringen er så tung, at den næsten drejer jævnt, mens huset følger akslens svingninger; oliefilmen tager forskellen og bliver varm.',
  fag: 'Forbrændingsmotorer',
  kilde: {
    titel: 'Geislinger Vdamp Catalog',
    udgiver: 'Geislinger GmbH',
    udgave: 'Version 1.6, August 2020',
    url: 'https://www.geislinger.com/cms_images/products/Vdamp_1.6.pdf',
    model: 'Vdamp VB 50/7 (boltet hus)',
    maal: [
      'Udvendig og indvendig diameter og bredde for størrelsen VB 50/7 (tabellen over tekniske data)',
      'Inertiringens inertimoment og overflade (tabellen); ringens radier og bredde er regnet ud fra dem',
      'Opbygningen efter snittet i figur et: hus, dæksel, tætning, inertiring, leje og silikoneolie i spalterne',
      'Huset sidder fast på krumtapakslens frie ende',
    ],
    antaget: [
      'Ringens radier og bredde er regnet med stål som materiale og passer med tabellens inertimoment og overflade inden for nogle få procent',
      'Godstykkelserne, spalterne, lejets og tætningernes placering og boltenes og skruernes antal og størrelse er antaget',
      'Krumtapakslens ende er tegnet for at vise monteringen og hører ikke til dæmperen',
    ],
    stykliste: 'Figur et (cover, housing, sealing, inertia ring, bearing, silicone oil)',
  },
  dele: [
    { navn: 'Hus', label: 'vd_hus' },
    { navn: 'Dæksel', label: 'vd_daeksel' },
    { navn: 'Tætning', label: 'vd_taet' },
    { navn: 'Inertiring', label: 'vd_ring' },
    { navn: 'Leje', label: 'vd_leje' },
    { navn: 'Silikoneolie', label: 'vd_olie' },
    { navn: 'Krumtapakslens ende', label: 'vd_aksel' },
    { navn: 'Bolte til akslen', label: 'vd_bolt' },
    { navn: 'Dækselskruer', label: 'vd_skrue' },
  ],
  labels: [
    { id: 'vd_hus', lag: 'dele', gruppe: 'Dæmper', navn: 'Hus', def: 'Huset er boltet fast på krumtapakslen og følger dens svingninger. Ringrummet indeholder inertiringen.' },
    { id: 'vd_daeksel', lag: 'dele', gruppe: 'Dæmper', navn: 'Dæksel', def: 'Dækslet lukker ringrummet og er skruet fast på husets kanter.' },
    { id: 'vd_taet', lag: 'dele', gruppe: 'Dæmper', navn: 'Tætning', def: 'Tætningerne mellem dækslet og huset holder silikoneolien inde.' },
    { id: 'vd_ring', lag: 'dele', gruppe: 'Dæmper', navn: 'Inertiring', def: 'Ringen er en tung stålring, der kun er koblet til huset gennem olien. Den drejer næsten jævnt, mens huset svinger.' },
    { id: 'vd_leje', lag: 'dele', gruppe: 'Dæmper', navn: 'Leje', def: 'Lejet af grafit holder ringen i midten, så spalterne er lige store hele vejen rundt.' },
    { id: 'vd_olie', lag: 'dele', gruppe: 'Dæmper', navn: 'Silikoneolie', def: 'Den seje olie fylder de smalle spalter mellem ring og hus. Hver gang de to dele drejer forskelligt, skal oliens lag glide mod hinanden, og det koster energi, der bliver til varme. Olien prøves jævnligt, fordi den slides.' },
    { id: 'vd_aksel', lag: 'dele', gruppe: 'Montering', navn: 'Krumtapaksel', def: 'Dæmperen sidder på akslens frie ende, hvor torsionssvingningerne er størst.' },
    { id: 'vd_bolt', lag: 'dele', gruppe: 'Montering', navn: 'Bolte', def: 'Boltene spænder husets nav mod akslens flange.' },
    { id: 'vd_skrue', lag: 'dele', gruppe: 'Montering', navn: 'Dækselskruer', def: 'Skruerne holder dækslet mod husets kanter og tætningerne.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 100; // 1 enhed = 100 mm
    const m = materialer(T);
    const KILE: Kile = [Math.PI / 4, (3 * Math.PI) / 4];
    const gruppe = new T.Group();
    const dr = (pkt: [number, number][], mat: THREE.Material) => gruppe.add(drej(T, pkt.map(([r, z]) => [mm(r), mm(z)] as [number, number]), mat, { kile: KILE, segmenter: 96 }));
    const silikone = new T.MeshStandardMaterial({ color: 0xe0b040, transparent: true, opacity: 0.55, roughness: 0.4, side: T.DoubleSide, depthWrite: false });
    const grafit = m.kul;

    const R = D / 2;
    const RE = E / 2;
    const zBag = -B / 2;
    const zFor = B / 2;
    const zRum0 = zBag + T_BAG; // ringrummets bund
    const zKant = zFor - T_DÆKSEL - T_PAKNING; // husets kanter (dækslet ligger på tætningerne)
    const zRum1 = zFor - T_DÆKSEL; // ringrummets top (dækslets underside)
    const zRing0 = zRum0 + SPALTE;
    const zRing1 = zRing0 + B_RING;
    const zc = (zRing0 + zRing1) / 2; // ringens midte; lejet sidder midt på

    // Huset: bagvæg, ydervæg og nav i ét stykke
    dr([[RE, zBag], [R, zBag], [R, zKant], [R - T_YDER, zKant], [R - T_YDER, zRum0], [R_NAV, zRum0], [R_NAV, zKant], [RE, zKant]], m.staal);
    // Tætningerne på husets to kanter og dækslet ovenpå
    dr([[R - T_YDER, zKant], [R, zKant], [R, zRum1], [R - T_YDER, zRum1]], m.pakning);
    dr([[R_DÆKSEL_I, zKant], [R_NAV, zKant], [R_NAV, zRum1], [R_DÆKSEL_I, zRum1]], m.pakning);
    dr([[R_DÆKSEL_I, zRum1], [R, zRum1], [R, zFor], [R_DÆKSEL_I, zFor]], m.staal);
    // Inertiringen, lejet og olien i spalterne
    dr([[R_RING_I, zRing0], [R_RING_Y, zRing0], [R_RING_Y, zRing1], [R_RING_I, zRing1]], m.leje);
    dr([[R_NAV, zc - 15], [R_RING_I, zc - 15], [R_RING_I, zc + 15], [R_NAV, zc + 15]], grafit);
    const rY = R - T_YDER;
    dr([[R_NAV, zRum0], [rY, zRum0], [rY, zRing0], [R_NAV, zRing0]], silikone);
    dr([[R_NAV, zRing1], [rY, zRing1], [rY, zRum1], [R_NAV, zRum1]], silikone);
    dr([[R_RING_Y, zRing0], [rY, zRing0], [rY, zRing1], [R_RING_Y, zRing1]], silikone);
    for (const [z0, z1] of [[zRing0, zc - 15], [zc + 15, zRing1]]) dr([[R_NAV, z0], [R_RING_I, z0], [R_RING_I, z1], [R_NAV, z1]], silikone);
    // Krumtapakslens ende med flange og en tap, der centrerer dæmperen i boringen
    dr([[0, -150], [100, -150], [100, zBag - 27], [160, zBag - 27], [160, zBag], [RE - 1, zBag], [RE - 1, -10], [0, -10]], m.staal);
    // Boltene i navet og skruerne i dækslets to kanter (kun uden for den bortskårne kile)
    const iKilen = (v: number) => v > Math.PI / 4 - 0.12 && v < (3 * Math.PI) / 4 + 0.12;
    for (let k = 0; k < N_BOLTE; k++) {
      const v = (2 * Math.PI * k) / N_BOLTE;
      if (iKilen(v)) continue;
      const møt = sekskant(T, mm(9), mm(zKant), mm(zKant + 6), m.staal);
      møt.position.set(mm(R_BOLT * Math.cos(v)), mm(R_BOLT * Math.sin(v)), 0);
      gruppe.add(møt);
    }
    const skruehoved = new T.CylinderGeometry(mm(2.2), mm(2.2), mm(2), 12);
    for (const [r, n] of [[R - 2.5, 48], [(R_DÆKSEL_I + R_NAV) / 2, 24]] as [number, number][]) {
      for (let k = 0; k < n; k++) {
        const v = (2 * Math.PI * (k + 0.5)) / n;
        if (iKilen(v)) continue;
        const h = new T.Mesh(skruehoved, m.staal);
        h.rotation.x = Math.PI / 2;
        h.position.set(mm(r * Math.cos(v)), mm(r * Math.sin(v)), mm(zFor + 1));
        gruppe.add(h);
      }
    }

    // Ankre på snitfladen ved 45 grader (den side af kilen, der ses fra kameraet) eller på synlige hoveder
    const c = Math.SQRT1_2;
    const p = (r: number, z: number) => new T.Vector3(mm(r * c), mm(r * c), mm(z));
    return {
      gruppe,
      ankre: {
        vd_hus: p(200, (zBag + zRum0) / 2),
        vd_daeksel: p(200, (zRum1 + zFor) / 2),
        vd_taet: p(R - T_YDER / 2, (zKant + zRum1) / 2),
        vd_ring: p((R_RING_I + R_RING_Y) / 2, zc),
        vd_leje: p((R_NAV + R_RING_I) / 2, zc),
        vd_olie: p(200, (zRing1 + zRum1) / 2),
        vd_aksel: p(60, -100),
        vd_bolt: new T.Vector3(mm(R_BOLT), 0, mm(zKant + 6)),
        vd_skrue: new T.Vector3(mm((R - 2.5) * Math.cos(Math.PI / 48)), mm((R - 2.5) * Math.sin(Math.PI / 48)), mm(zFor + 2)),
      },
      kamera: { position: [2.6, 7.4, 5.4], mål: [-0.6, 1.0, -0.7] },
      // Står stille: de skårne dele er runde, og en del med kile må ikke dreje (så drejer snittet med)
      opdater() {},
      enhedPrMm: mm(1),
    };
  },
};

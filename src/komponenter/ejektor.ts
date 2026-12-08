// Ejektor (vandstrålepumpe) Georg Fischer type P20 DN25 i PVC-U, tegnet efter GF's datablad "Type P20 Water Jet Suction
// Pump" (05/2026-A 1271524): målene for DN25 (s. 14), dysen som reservedel (s. 15), opbygningen og
// installationsvejledningen (s. 1, 2 og 13). Dysens form, blanderøret og diffusoren er tegnet efter tegningernes
// forhold; databladet angiver ikke deres mål.
// Akslen er lodret (y): drivvandet kommer ind foroven, sugestudsen vender mod −x, og udløbet er forneden. y = 0 er
// udløbets ende. Forsiden (z > 0) er skåret væk.
import type * as THREE from 'three';
import { drej, materialer, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (DN25). Mål i mm.
const L = 245; // samlet længde med forskruninger
const L1 = 195; // husets længde
const T_SUG = 71; // husets top → sugestudsens akse (t)
const H_SUG = 71; // hovedaksen → sugestudsens ende (h)
const D_RØR = 32; // rørets udvendige diameter (d)
const G_R = 47.8 / 2; // R 1 1/2" gevind, udvendig radius
const DN = 25;

// Antaget (efter tegningerne)
const Y_BUND = (L - L1) / 2; // husets nederste ende
const Y_TOP = Y_BUND + L1;
const Y_SUG = Y_TOP - T_SUG;
const R_YDRE = 19;
const R_KAMMER = 13; // sugekammeret om dysen
const R_HALS = 6.5; // blanderøret
const R_UD = DN / 2;
const D1 = 6; // dysens boring (bores efter flow og tryk)
const R_SUG = 12.5;
const VINDUE = 0.95; // vinklen, hvor sugestudsen går ind i huset

export const ejektor: Komponent = {
  id: 'ejektor',
  titel: 'Ejektor',
  beskrivelse: 'Vandstrålepumpe skåret op: drivvand under tryk sprøjter ud af en dyse med stor fart, trykket falder, og strålen suger væske ind fra siden. I blanderøret og diffusoren omsættes farten igen til tryk. Den har ingen bevægelige dele.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'Type P20 Water Jet Suction Pump (technical datasheet)',
    udgiver: 'Georg Fischer Piping Systems',
    udgave: '05/2026-A 1271524',
    url: 'https://www.gfps.com/content/dam/gfps/com/datasheets/en/gfps-datasheet-p20-water-jet-suction-pump-en.pdf',
    model: 'P20 DN25 i PVC-U med forskruninger',
    maal: [
      'Den samlede længde og husets længde (L og L1)',
      'Sugestudsens højde under husets top og afstand fra hovedaksen (t og h)',
      'Rørets udvendige diameter og gevindet på forskruningerne (d og G)',
      'Dysen som udskiftelig reservedel med en boring, der vælges efter flow og tryk',
    ],
    antaget: [
      'Dysens form og boring, blanderøret, diffusoren og husets godstykkelse er tegnet efter tegningernes forhold',
      'Forskruningerne er vist som enkle omløbere uden indløbsstudse',
      'Sugestudsen går ind i huset gennem et vindue; huset er vist som et stykke rør med studs',
    ],
    stykliste: 'Databladets opbygning (hus, dyse som reservedel, forskruninger med O-ringe)',
  },
  dele: [
    { navn: 'Hus', label: 'ej_hus' },
    { navn: 'Dyse', label: 'ej_dyse' },
    { navn: 'Forskruning med O-ring', label: 'ej_forskruning' },
  ],
  labels: [
    { id: 'ej_hus', lag: 'dele', gruppe: 'Ejektor', navn: 'Hus', def: 'Et T-stykke af plast. Det tåler mange aggressive væsker, afhængigt af materialet, fordi der ikke er metal eller bevægelige dele i kontakt med væsken.' },
    { id: 'ej_dyse', lag: 'dele', gruppe: 'Ejektor', navn: 'Dyse', def: 'Dysen gør drivvandet til en stråle med stor fart. Hullets størrelse vælges efter drivtrykket og den mængde, der skal suges; dysen kan skiftes.' },
    { id: 'ej_sug', lag: 'dele', gruppe: 'Ejektor', navn: 'Sugestuds', def: 'Her suges den væske eller gas ind, der skal flyttes eller blandes. En kontraventil i sugeledningen gør, at den suger hurtigere an.' },
    { id: 'ej_blande', lag: 'dele', gruppe: 'Ejektor', navn: 'Blanderør', def: 'I det smalle rør blandes strålen med den sugede væske. Strålen afgiver noget af sin fart til den.' },
    { id: 'ej_diffusor', lag: 'dele', gruppe: 'Ejektor', navn: 'Diffusor', def: 'Røret udvider sig langsomt, så farten falder og trykket stiger igen, før blandingen løber ud.' },
    { id: 'ej_forskruning', lag: 'dele', gruppe: 'Ejektor', navn: 'Forskruninger', def: 'Ejektoren sættes ind mellem to rør med forskruninger og O-ringe, så den kan tages ud uden at skære i røret. Der bør være lige rør før og efter.' },
    { id: 'ej_drivvand', lag: 'tryk', navn: 'Drivvand', def: 'Vand under tryk er energikilden. Jo højere drivtryk, jo mere kan ejektoren suge, og jo højere modtryk kan den klare.' },
    { id: 'ej_undertryk', lag: 'tryk', navn: 'Undertryk ved dysen', def: 'Når strålen får stor fart, falder det statiske tryk (Bernoullis ligning). Det lave tryk om strålen suger væsken ind gennem sugestudsen.' },
    { id: 'ej_modtryk', lag: 'tryk', navn: 'Tryk efter diffusoren', def: 'Trykket ved udløbet ligger mellem sugetrykket og drivtrykket. Stiger modtrykket for meget, falder sugeevnen.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 150; // 1 enhed = 150 mm
    const FOR: Kile = [Math.PI, 2 * Math.PI]; // lodret akse: fjerner z > 0
    const FOR_X: Kile = [Math.PI / 2, (3 * Math.PI) / 2]; // vandret akse langs x: fjerner z > 0
    const gruppe = new T.Group();
    const lod = new T.Group();
    lod.rotation.x = -Math.PI / 2; // lokal z → verdens y
    gruppe.add(lod);
    const dr = (pkt: [number, number][], mat: THREE.Material, kile: Kile = FOR) => lod.add(drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile }));
    const pvc = m.plast.clone();
    pvc.color.setHex(0x7d8590);
    const hvid = m.plast;

    // Huset: under sugestudsen blanderør og diffusor, over den sugekammeret; ved studsen er der et vindue ind i huset
    const yS0 = Y_SUG - R_SUG - 6.5;
    const yS1 = Y_SUG + R_SUG + 6.5;
    dr([[R_UD, Y_BUND], [R_YDRE, Y_BUND], [R_YDRE, yS0], [R_KAMMER, yS0], [R_KAMMER, Y_SUG - 22], [R_HALS, Y_SUG - 30], [R_HALS, Y_SUG - 62], [R_UD, Y_BUND + 18]], pvc);
    dr([[R_KAMMER, yS0], [R_YDRE, yS0], [R_YDRE, yS1], [R_KAMMER, yS1]], pvc, [Math.PI - VINDUE, 2 * Math.PI]);
    dr([[R_KAMMER, yS1], [R_YDRE, yS1], [R_YDRE, Y_TOP], [15.5, Y_TOP], [15.5, Y_TOP - 12], [R_KAMMER, Y_TOP - 12]], pvc);
    // Sugestudsen mod −x
    const vandret = new T.Group();
    vandret.rotation.y = Math.PI / 2; // lokal z → verdens x
    vandret.position.y = mm(Y_SUG);
    vandret.add(drej(T, ([[R_SUG, -R_KAMMER - 2], [R_YDRE, -R_KAMMER - 2], [R_YDRE, -H_SUG + 25], [R_SUG, -H_SUG + 25]] as [number, number][]).map(([r, x]) => [mm(r), mm(x)] as [number, number]), pvc, { kile: FOR_X }));
    vandret.add(drej(T, ([[R_SUG, -H_SUG + 25], [G_R + 3, -H_SUG + 25], [G_R + 3, -H_SUG], [R_SUG, -H_SUG]] as [number, number][]).map(([r, x]) => [mm(r), mm(x)] as [number, number]), pvc, { kile: FOR_X }));
    gruppe.add(vandret);
    // Forskruningerne i top og bund: en muffe til røret yderst og en rille til O-ringen mod huset
    const r0 = D_RØR / 2 - 3;
    const MUFFE = 18; // muffens dybde (antaget)
    dr([[D_RØR / 2, 0], [G_R + 3, 0], [G_R + 3, Y_BUND], [18, Y_BUND], [18, Y_BUND - 3], [15, Y_BUND - 3], [15, Y_BUND], [r0, Y_BUND], [r0, MUFFE], [D_RØR / 2, MUFFE]], pvc);
    dr([[r0, Y_TOP], [15, Y_TOP], [15, Y_TOP + 3], [18, Y_TOP + 3], [18, Y_TOP], [G_R + 3, Y_TOP], [G_R + 3, L], [D_RØR / 2, L], [D_RØR / 2, L - MUFFE], [r0, L - MUFFE]], pvc);
    dr([[15, Y_BUND - 3], [18, Y_BUND - 3], [18, Y_BUND], [15, Y_BUND]], m.gummi);
    dr([[15, Y_TOP], [18, Y_TOP], [18, Y_TOP + 3], [15, Y_TOP + 3]], m.gummi);

    // Dysen: skruet ned i toppen, kegleformet med en boring
    const yDyse = Y_SUG - 16; // dysens spids lige over blanderøret
    dr([[D1 / 2, yDyse], [5, yDyse], [12, Y_TOP - 30], [12, Y_TOP - 12], [15.4, Y_TOP - 12], [15.4, Y_TOP - 4], [D1 / 2 + 4, Y_TOP - 4], [D1 / 2 + 4, Y_TOP - 20], [D1 / 2, yDyse + 12]], hvid);

    // Strømmene: drivvand ind foroven og ud af dysen, sugevæske ind fra siden, blandingen ned og ud
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const driv = strømbånd(T, [P([[0, L + 60, -1], [0, L, -1], [0, Y_TOP - 10, -1], [0, yDyse, -1], [0, Y_SUG - 46, -1], [0, Y_BUND + 20, -1], [0, -60, -1]])], { start: TRYKFARVER.høj, midt: TRYKFARVER.lav, slut: TRYKFARVER.midt, midtVed: 0.45, radius: mm(1.6), fart: 0.5, antal: 14, opacitet: 0.95 });
    const sug = strømbånd(T, [-1, 1].map((s) => P([[-H_SUG - 60, Y_SUG + s * 4, -2], [-H_SUG, Y_SUG + s * 4, -2], [-R_KAMMER, Y_SUG + s * 3, -2], [-8, Y_SUG - 14, -2], [s * 3, Y_SUG - 36, -1.2], [s * 3.5, Y_BUND + 20, -1.2], [s * 3.5, -60, -1.2]])), { start: TRYKFARVER.lav, slut: TRYKFARVER.midt, radius: mm(1.2), fart: 0.25, antal: 10, opacitet: 0.9 });
    gruppe.add(driv.gruppe, sug.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        ej_hus: p(R_YDRE - 3, Y_SUG - 50),
        ej_dyse: p(-9, Y_TOP - 40),
        ej_sug: p(-H_SUG + 35, Y_SUG + R_SUG + 3),
        ej_blande: p(R_HALS + 3, Y_SUG - 45),
        ej_diffusor: p(-14, Y_BUND + 35),
        ej_forskruning: p(-(G_R + 1), L - 10),
        ej_drivvand: p(0, L + 30, -1),
        ej_undertryk: p(-10, Y_SUG - 4, -2),
        ej_modtryk: p(0, -30, -1),
      },
      lagObjekter: { tryk: [driv.gruppe, sug.gruppe] },
      kamera: { position: [0.85, 1.2, 3.2], mål: [-0.1, 0.82, 0] },
      opdater(t) {
        driv.opdater(t);
        sug.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        drivvand: { punkt: p(0, L), retning: new T.Vector3(0, 1, 0), dn: DN },
        sug: { punkt: p(-H_SUG, Y_SUG), retning: new T.Vector3(-1, 0, 0), dn: DN },
        ud: { punkt: p(0, 0), retning: new T.Vector3(0, -1, 0), dn: DN },
      },
    };
  },
};

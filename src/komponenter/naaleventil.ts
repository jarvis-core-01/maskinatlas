// Nåleventil (doseringsventil) Swagelok 6N-serien med unionsdæksel og reguleringsspindel, tegnet efter Swagelok's
// katalog MS-01-168 Rev Q: måltabellen for 6N med indvendigt gevind (byggelængde A og B, højden D1 til dækslet, højden
// E1 under aksen, håndtagets længde F, panelhullet G og højden H med åben ventil, åbningens diameter og Cv),
// sprængtegningen og materialetabellen (håndtag, stift, stilleskrue, kontramøtrik, panelmøtrik, unionsmøtrik,
// pakningsbolt, pakdåsebøsning, støtteringe, pakning, dæksel, reguleringsspindel, hus) og kurven over Cv ved antal
// omdrejninger. Husets kanaler, spindlens kegle og de indre mål er antaget efter sprængtegningen.
// Rørets akse er x (væsken løber mod +x), spindlen er lodret (y), y = 0 er rørets akse. Forsiden (z > 0) er skåret
// væk på huset og dækslet; håndtaget er vist helt.
import type * as THREE from 'three';
import { drej, materialer, sekskant, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

const TOMME = 25.4;
// Fra måltabellen (SS-6N, indvendigt gevind). Mål i mm.
const A = 57.2;
const D1 = 34.0; // rørets akse → dækslets top under panelmøtrikken
const E1 = 12.7; // rørets akse → husets bund
const F_HÅND = 63.5;
const H_ÅBEN = 94.0; // rørets akse → håndtagets top, åben
const R_ÅBNING = (0.25 * TOMME) / 2;
// Antaget (efter sprængtegningen)
const R_PORT = 6.5;
const R_KANAL = 2.4;
const R_KAMMER = 4.5;
const R_SPINDEL = 3.6;
const Y_SÆDE = 3; // åbningens overkant
const LØFT = 7; // spindlens vandring fra lukket til helt åben

export const naaleventil: Komponent = {
  id: 'naaleventil',
  titel: 'Nåleventil',
  beskrivelse: 'Nåleventil til fin regulering af en lille strøm, skåret op. Når håndtaget drejes, skrues spindlen op, og dens lange, slanke kegle trækkes ud af åbningen i huset, så spalten vokser langsomt. Mange omdrejninger fra lukket til åben gør det let at indstille en bestemt strøm.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'Severe-Service Union-Bonnet Needle Valves, N Series and HN Series',
    udgiver: 'Swagelok',
    udgave: 'MS-01-168, Rev Q, October 2021',
    url: 'https://www.swagelok.com/downloads/webcatalogs/en/ms-01-168.pdf',
    model: '6N-serien med indvendigt gevind og reguleringsspindel',
    maal: [
      'Byggelængden, højden til dækslet, højden under aksen, håndtagets længde, panelhullet og højden med åben ventil (måltabellen)',
      'Åbningens diameter og strømningskoefficienten (måltabellen) og strømningskoefficienten ved antal omdrejninger (kurven)',
      'Delene: håndtag, stift, stilleskrue, kontramøtrik, panelmøtrik, unionsmøtrik, pakningsbolt, pakdåsebøsning, støtteringe, pakning, dæksel, reguleringsspindel og hus (sprængtegningen og materialetabellen)',
    ],
    antaget: [
      'Husets kanaler, bredde og højde over aksen, spindlens kegle og diameter, dækslets, pakdåsens og møtrikkernes mål, håndtagets tykkelse med nav og spindlens løft er antaget efter sprængtegningen',
      'Gevindene, kontramøtrikken og stilleskruen er ikke tegnet',
    ],
    stykliste: 'Sprængtegningen og materialetabellen i kataloget',
  },
  dele: [
    { navn: 'Hus', label: 'nv_hus' },
    { navn: 'Reguleringsspindel', label: 'nv_spindel' },
    { navn: 'Åbning med sæde', label: 'nv_saede' },
    { navn: 'Dæksel med unionsmøtrik', label: 'nv_daeksel' },
    { navn: 'Pakning med støtteringe', label: 'nv_pakning' },
    { navn: 'Pakningsbolt med pakdåsebøsning', label: 'nv_pakbolt' },
    { navn: 'Panelmøtrik', label: 'nv_panel' },
    { navn: 'Håndtag med stift', label: 'nv_haandtag' },
  ],
  labels: [
    { id: 'nv_hus', lag: 'dele', gruppe: 'Nåleventil', navn: 'Hus', def: 'Huset af rustfrit stål har en kanal fra indløbet ind under åbningen og en kanal fra kammeret over åbningen ud til udløbet.' },
    { id: 'nv_spindel', lag: 'dele', gruppe: 'Nåleventil', navn: 'Reguleringsspindel', def: 'Spindlen ender i en lang, slank kegle. Når den skrues op, vokser spalten mellem keglen og åbningen langsomt, så strømmen kan indstilles fint.' },
    { id: 'nv_saede', lag: 'dele', gruppe: 'Nåleventil', navn: 'Åbning', def: 'Den lille boring i huset, som keglen lukker. Dens diameter bestemmer, hvor stor strømmen kan blive.' },
    { id: 'nv_daeksel', lag: 'dele', gruppe: 'Nåleventil', navn: 'Dæksel', def: 'Dækslet holdes på huset af unionsmøtrikken, så det kan tages af uden at dreje mod huset. Spindlen skrues i dækslets gevind.' },
    { id: 'nv_pakning', lag: 'dele', gruppe: 'Nåleventil', navn: 'Pakning', def: 'Pakningen af PTFE mellem to støtteringe tætner om spindlen.' },
    { id: 'nv_pakbolt', lag: 'dele', gruppe: 'Nåleventil', navn: 'Pakningsbolt', def: 'Pakningsbolten trykker pakdåsebøsningen ned på pakningen. Den efterspændes, hvis der siver ved spindlen.' },
    { id: 'nv_panel', lag: 'dele', gruppe: 'Nåleventil', navn: 'Panelmøtrik', def: 'Med panelmøtrikken kan ventilen monteres gennem et hul i en tavle, så håndtaget sidder på tavlens forside.' },
    { id: 'nv_haandtag', lag: 'dele', gruppe: 'Nåleventil', navn: 'Håndtag', def: 'Håndtaget sidder fast på spindlen med en stift. Spindlen stiger, når ventilen åbnes.' },
    { id: 'nv_flow', lag: 'tryk', navn: 'Strømning', def: 'Væsken løber fra indløbet op gennem åbningen, forbi keglen og ud. Jo længere keglen er trukket op, jo større er spalten.' },
    { id: 'nv_cv', lag: 'effekt', navn: 'Strømningskoefficient', symbol: 'C_v', def: 'Hvor meget ventilen lader gå igennem ved et bestemt trykfald. For en reguleringsspindel stiger den næsten jævnt med antallet af omdrejninger.' },
    { id: 'nv_omdr', lag: 'effekt', navn: 'Omdrejninger', symbol: 'n', def: 'Antallet af omdrejninger fra lukket. Mange omdrejninger fra lukket til helt åben giver en fin indstilling.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 16; // 1 enhed = 16 mm
    const FOR: Kile = [Math.PI, 2 * Math.PI]; // med lodret akse: fjerner z > 0
    const gruppe = new T.Group();
    const lod = new T.Group();
    lod.rotation.x = -Math.PI / 2;
    gruppe.add(lod);
    const drL = (pkt: [number, number][], mat: THREE.Material, far: THREE.Object3D = lod, kile: Kile | null = FOR) => {
      const me = drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, kile ? { kile } : {});
      far.add(me);
      return me;
    };
    const form = (pkt: [number, number][]) => {
      const s = new T.Shape();
      pkt.forEach(([a, b], i) => (i ? s.lineTo(mm(a), mm(b)) : s.moveTo(mm(a), mm(b))));
      s.closePath();
      return s;
    };
    const plade = (f: THREE.Shape, z0: number, z1: number, mat: THREE.Material) => {
      const g = new T.ExtrudeGeometry(f, { depth: mm(z1 - z0), bevelEnabled: false });
      g.translate(0, 0, mm(z0));
      const me = new T.Mesh(g, mat);
      gruppe.add(me);
      return me;
    };
    const sort = new T.MeshStandardMaterial({ color: 0x1d1f22, roughness: 0.4, metalness: 0.3 });
    const grå = new T.MeshStandardMaterial({ color: 0xa7afb7, roughness: 0.35, metalness: 0.7 });

    // Huset set forfra: tre stykker gods om kanalen fra indløbet under åbningen, kammeret og kanalen ud; en mørk bagvæg
    // og en bagplade bag kanalerne
    const xa = A / 2;
    const xp = xa - 15; // portenes bund
    const øvreVenstre = form([[-xa, R_PORT], [-xa, E1], [-R_KAMMER, E1], [-R_KAMMER, Y_SÆDE], [-R_ÅBNING, Y_SÆDE], [-R_ÅBNING, 0], [-xp, 0], [-xp, R_PORT]]);
    const øvreHøjre = form([[R_KAMMER, E1], [xa, E1], [xa, R_PORT], [xp, R_PORT], [xp, 8.8], [R_KAMMER, 8.8]]);
    const nedre = form([
      [-xa, -E1], [xa, -E1], [xa, -R_PORT], [xp, -R_PORT], [xp, 4], [R_KAMMER, 4], [R_KAMMER, Y_SÆDE], [R_ÅBNING, Y_SÆDE], [R_ÅBNING, -2 * R_KANAL],
      [-xp, -2 * R_KANAL], [-xp, -R_PORT], [-xa, -R_PORT],
    ]);
    const omrids = form([[-xa, -E1], [xa, -E1], [xa, E1], [-xa, E1]]);
    const mørk = m.hus.clone();
    mørk.color.setHex(0x6d747c);
    for (const f of [øvreVenstre, øvreHøjre, nedre]) plade(f, -R_PORT, E1, m.hus);
    plade(omrids, -R_PORT - 0.6, -R_PORT, mørk);
    plade(omrids, -E1, -R_PORT - 0.6, m.hus);
    // Halsen med gevind til unionsmøtrikken
    drL([[R_KAMMER, E1], [11, E1], [11, 20], [R_KAMMER, 20]], m.hus);

    // Dækslet, unionsmøtrikken, pakningen med støtteringe, pakdåsebøsningen, pakningsbolten og panelmøtrikken
    drL([[R_SPINDEL + 0.1, 20], [11, 20], [11, 23], [8, 23], [8, D1], [5.8, D1], [5.8, 26], [R_SPINDEL + 0.1, 26]], m.staalSnit);
    const union = new T.Group();
    union.rotation.x = -Math.PI / 2;
    union.add(sekskant(T, mm(15), mm(16), mm(26), m.staalSnit, mm(11)));
    gruppe.add(union);
    drL([[8, 23], [11, 23], [11, 26], [8, 26]], m.staalSnit); // unionsmøtrikkens krave over dækslets flange
    drL([[R_SPINDEL + 0.1, 26], [5.8, 26], [5.8, 26.8], [R_SPINDEL + 0.1, 26.8]], m.plast);
    drL([[R_SPINDEL + 0.1, 26.8], [5.8, 26.8], [5.8, 29.2], [R_SPINDEL + 0.1, 29.2]], m.pakning);
    drL([[R_SPINDEL + 0.1, 29.2], [5.8, 29.2], [5.8, 30], [R_SPINDEL + 0.1, 30]], m.plast);
    drL([[R_SPINDEL + 0.1, 30], [5.8, 30], [5.8, D1], [7.5, D1], [7.5, D1 + 6], [R_SPINDEL + 0.1, D1 + 6]], m.staalSnit); // pakningsbolten skruet i dækslet
    const panel = new T.Group();
    panel.rotation.x = -Math.PI / 2;
    panel.add(sekskant(T, mm(13), mm(D1 - 8), mm(D1 - 3), m.staalSnit, mm(8)));
    gruppe.add(panel);

    // Spindlen med den lange kegle og håndtaget med stiften (bevæger sig sammen)
    const bevægelig = new T.Group();
    gruppe.add(bevægelig);
    const lodB = new T.Group();
    lodB.rotation.x = -Math.PI / 2;
    bevægelig.add(lodB);
    const yKegle0 = Y_SÆDE - 7.4; // keglens spids, når ventilen er lukket (over indløbskanalens bund)
    drL([[0.01, yKegle0], [1.1, yKegle0], [R_SPINDEL, yKegle0 + 8.9], [R_SPINDEL, H_ÅBEN - LØFT - 6], [0.01, H_ÅBEN - LØFT - 6]], m.staalSnit, lodB);
    const håndtag = new T.Mesh(new T.CylinderGeometry(mm(4.5), mm(4.5), mm(F_HÅND), 20), sort);
    håndtag.rotation.z = Math.PI / 2;
    håndtag.position.y = mm(H_ÅBEN - LØFT - 4.5);
    const nav = new T.Mesh(new T.CylinderGeometry(mm(6), mm(6), mm(12), 20), sort);
    nav.position.y = mm(H_ÅBEN - LØFT - 10);
    const stift = new T.Mesh(new T.CylinderGeometry(mm(1), mm(1), mm(13), 8), grå);
    stift.rotation.x = Math.PI / 2;
    stift.position.y = mm(H_ÅBEN - LØFT - 12);
    const drej_ = new T.Group();
    drej_.add(håndtag, nav, stift);
    bevægelig.add(drej_);

    // Strømmen (laget "tryk"): ind fra venstre under åbningen, op forbi keglen og ud til højre
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const strøm = strømbånd(T, [P([[-50, 0, 1], [-xp, 0, 1], [-8, -2.4, 1], [-2, -2, 1], [-1.5, 2, 1], [2.5, 6, 1], [8, 6.4, 1], [xp + 2, 2, 1], [50, 0, 1]])], {
      start: TRYKFARVER.høj, slut: TRYKFARVER.lav, radius: mm(0.8), fart: 0.25, antal: 10, opacitet: 0.9,
    });
    const strømLag = new T.Group();
    strømLag.add(strøm.gruppe);
    gruppe.add(strømLag);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    const ankerHåndtag = p(0, H_ÅBEN - LØFT - 10, 6);
    const stil = (t: number) => {
      // Håndtaget drejes langsomt op og ned igen; spindlen stiger med gevindet
      const å = 0.5 - 0.5 * Math.cos(t * 0.35);
      bevægelig.position.y = mm(LØFT * å);
      ankerHåndtag.y = mm(H_ÅBEN - LØFT - 10 + LØFT * å); // navet følger spindlen
      drej_.rotation.y = å * 9 * 2 * Math.PI;
      strøm.gruppe.visible = å > 0.12;
    };
    stil(0);

    return {
      gruppe,
      ankre: {
        nv_hus: p(-xa + 4, -E1 + 3),
        nv_spindel: p(-R_SPINDEL, 15),
        nv_saede: p(R_ÅBNING, 1.5),
        nv_daeksel: p(-9.5, 21.5),
        nv_pakning: p(-4.7, 28),
        nv_pakbolt: p(-6, D1 + 3),
        nv_panel: p(-10, D1 - 5.5),
        nv_haandtag: ankerHåndtag,
        nv_flow: p(-20, 0, 1),
        nv_cv: p(xa + 8, 0, 1),
        nv_omdr: p(F_HÅND / 2, H_ÅBEN - LØFT - 4.5, 0),
      },
      lagObjekter: { tryk: [strømLag] },
      kamera: { position: [3.6, 5.2, 10.2], mål: [0, 2.7, 0] },
      opdater(t) {
        stil(t);
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(-A / 2, 0), retning: new T.Vector3(-1, 0, 0), dn: 8 },
        ud: { punkt: p(A / 2, 0), retning: new T.Vector3(1, 0, 0), dn: 8 },
      },
    };
  },
};

// Kugleventil (fuld boring, svejseender, til fjernvarme og kølevand) Danfoss JIP-WW DN50, tegnet efter Danfoss'
// datablad "Full bore JIP ball valves (PN 16/25/40)" (AI182286465485en-011201, 2024.09): målene for JIP-WW (s. 8) og
// snittegningen med materialelisten for DN50–80 med greb (s. 4). Kuglens diameter, sæderne og pakdåsens indre er ikke
// vist med mål og er antaget; det står i kilde.antaget.
// Rørets akse ligger langs x; spindlen er lodret (y). Forsiden (z > 0) er skåret væk. Ventilen er vist åben.
import type * as THREE from 'three';
import { drej, fjeder, materialer, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (JIP-WW, DN50). Mål i mm.
const A = 114.3; // skallens udvendige diameter
const t = 2.9; // skallens godstykkelse
const B = 60.3; // svejseendernes udvendige diameter
const D = 50; // boringen (fuld boring)
const L = 320; // længde
const H = 232; // aksen → grebets top
const F = 108; // aksen → pakdåsens top
const C = 45; // pakdåsens diameter
const S = 205; // grebets længde fra spindlen

// Antaget
const RA = A / 2;
const RB = B / 2;
const R_KUGLE = 47;
const X_SKAL = 62; // skallens cylindriske del
const X_KEGLE = 100; // overgangen til svejseenderne
const T_RØR = 2.9;

export const kugleventil: Komponent = {
  id: 'kugleventil',
  titel: 'Kugleventil',
  beskrivelse: 'Kugleventil med fuld boring og svejseender skåret op: en kugle med et hul lige så stort som røret, to sæder, der trykkes mod kuglen af fjedre, og spindlen med pakdåse og greb – vist åben.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'Full bore JIP ball valves (PN 16/25/40) (data sheet)',
    udgiver: 'Danfoss',
    udgave: 'AI182286465485en-011201, 2024.09',
    url: 'https://assets.danfoss.com/documents/436715/AI182286465485en-011201.pdf',
    model: 'JIP-WW DN50, fuld boring, svejseender, med greb',
    maal: [
      'Skallens diameter og godstykkelse og svejseendernes diameter',
      'Boringen og den samlede længde',
      'Højden til pakdåsen og grebet, pakdåsens diameter og grebets længde',
    ],
    antaget: [
      'Kuglens diameter, sæderne, fjedrene, rørindsatsen og pakdåsens indre er tegnet efter snittegningen uden mål',
      'Overgangen fra skallen til svejseenderne er tegnet som en kegle',
    ],
    stykliste: 'Snittegningen og materialelisten for DN50–80 med greb i databladet',
  },
  dele: [
    { navn: 'Svejseender', label: 'kv_ender' },
    { navn: 'Skal', label: 'kv_skal' },
    { navn: 'Kugle', label: 'kv_kugle' },
    { navn: 'Kuglesæder med fjedre', label: 'kv_saede' },
    { navn: 'Spindel', label: 'kv_spindel' },
    { navn: 'Pakdåse med grafitpakning', label: 'kv_pak' },
    { navn: 'Greb', label: 'kv_greb' },
  ],
  labels: [
    { id: 'kv_skal', lag: 'dele', gruppe: 'Kugleventil', navn: 'Skal', def: 'Skallen er et stålrør, der er svejset sammen med endestykkerne. Ventilen kan derfor ikke skilles ad; den skal skiftes, hvis den bliver utæt.' },
    { id: 'kv_ender', lag: 'dele', gruppe: 'Kugleventil', navn: 'Svejseender', def: 'Ventilen svejses direkte ind i røret, som er almindeligt i fjernvarme, hvor rørene ligger i jorden.' },
    { id: 'kv_kugle', lag: 'dele', gruppe: 'Kugleventil', navn: 'Kugle', def: 'Kuglen af rustfrit stål har et hul lige så stort som røret. Drejes den en kvart omgang, står hullet på tværs, og ventilen er lukket.' },
    { id: 'kv_saede', lag: 'dele', gruppe: 'Kugleventil', navn: 'Kuglesæder', def: 'Ringe af kulforstærket PTFE tætner mod kuglen. Fjedre trykker dem ind mod kuglen, så de bliver ved med at tætne, når de slides.' },
    { id: 'kv_spindel', lag: 'dele', gruppe: 'Kugleventil', navn: 'Spindel', def: 'Spindlen drejer kuglen. Den sidder i et spor i toppen af kuglen, så kuglen kan flytte sig lidt mod sædet på trykløs side.' },
    { id: 'kv_pak', lag: 'dele', gruppe: 'Kugleventil', navn: 'Pakdåse', def: 'Grafitpakningen tætner om spindlen. Lækker det ved spindlen, kan pakningen efterspændes med møtrikken.' },
    { id: 'kv_greb', lag: 'dele', gruppe: 'Kugleventil', navn: 'Greb', def: 'Grebet står langs røret, når ventilen er åben, og på tværs, når den er lukket. En kugleventil skal være helt åben eller helt lukket; halvåben slider vandet sæderne.' },
    { id: 'tryktab', lag: 'tryk', begreb: 'tryktab' },
    { id: 'kv_fuld', lag: 'tryk', navn: 'Fuld boring', def: 'Hullet i kuglen er lige så stort som rørets. Den åbne ventil giver derfor næsten intet tryktab, og en rensegris kan sendes igennem.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 160; // 1 enhed = 160 mm
    const VANDRET: Kile = [Math.PI / 2, (3 * Math.PI) / 2]; // akse langs x: fjerner z > 0
    const LODRET: Kile = [Math.PI, 2 * Math.PI]; // lodret akse: fjerner z > 0
    const gruppe = new T.Group();
    const vandret = new T.Group();
    vandret.rotation.y = Math.PI / 2; // lokal z → verdens x
    gruppe.add(vandret);
    const lod = new T.Group();
    lod.rotation.x = -Math.PI / 2; // lokal z → verdens y
    gruppe.add(lod);
    const drV = (pkt: [number, number][], mat: THREE.Material) => vandret.add(drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, { kile: VANDRET }));
    const drL = (pkt: [number, number][], mat: THREE.Material) => lod.add(drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: LODRET }));

    // Skal med kegler og svejseender (ét drejet profil), åbning foroven til pakdåsen
    const ri = RA - t;
    drV([
      [RB - T_RØR, -L / 2], [RB, -L / 2], [RB, -X_KEGLE], [RA, -X_SKAL], [RA, X_SKAL], [RB, X_KEGLE], [RB, L / 2], [RB - T_RØR, L / 2],
      [RB - T_RØR, X_KEGLE - 4], [ri, X_SKAL - 2], [ri, -X_SKAL + 2], [RB - T_RØR, -X_KEGLE + 4],
    ], m.hus);
    // Langs aksen fra kuglen og ud: sædet (PTFE) mod kuglen, sæderingholderen, fjederen og rørindsatsen inderst
    const xS = Math.sqrt(R_KUGLE ** 2 - 34 ** 2); // hvor sædet rører kuglen
    const ring = (r0: number, r1: number, xa: number, xb: number, mat: THREE.Material) => {
      for (const s of [-1, 1]) drV([[r0, s * xa], [r1, s * xa], [r1, s * xb], [r0, s * xb]], mat);
    };
    ring(30, 40, xS - 3, xS + 3, m.plast);
    ring(29.5, 45, xS + 3, xS + 9, m.staalSnit);
    ring(D / 2, 29, xS + 3, 90, m.lejeSnit);
    for (const s of [-1, 1]) vandret.add(fjeder(T, mm(40), mm(1.5), mm(s * (xS + 10.5)), mm(s * (X_SKAL - 3)), 3, m.fjeder, VANDRET));
    // Kuglen med boringen (skåret), spindlen og grebet
    const kuglePkt: [number, number][] = [];
    const xK = Math.sqrt(R_KUGLE ** 2 - (D / 2) ** 2);
    for (let i = 0; i <= 32; i++) {
      const v = -Math.asin(xK / R_KUGLE) + (i / 32) * 2 * Math.asin(xK / R_KUGLE);
      kuglePkt.push([R_KUGLE * Math.cos(v), R_KUGLE * Math.sin(v)]);
    }
    drV([[D / 2, -xK], ...kuglePkt, [D / 2, xK]], m.staalSnit);
    // Spindel op gennem pakdåsen; pakdåse med grafitpakning, ring og møtrik
    drL([[0.01, R_KUGLE - 8], [9, R_KUGLE - 8], [9, F + 20], [0.01, F + 20]], m.staal);
    drL([[9.2, RA - 6], [C / 2, RA - 6], [C / 2, F - 22], [13, F - 22], [13, F - 36], [9.2, F - 36]], m.hus);
    drL([[9.2, F - 36], [13, F - 36], [13, F - 22], [9.2, F - 22]], m.kul);
    drL([[9.2, F - 22], [14, F - 22], [14, F - 12], [9.2, F - 12]], m.staalSnit);
    drL([[9.2, F - 12], [C / 2 - 4, F - 12], [C / 2 - 4, F], [9.2, F]], m.staalSnit);
    // Grebet: et lodret stykke og en arm langs røret (åben)
    const greb = new T.Group();
    const lodretDel = new T.Mesh(new T.BoxGeometry(mm(16), mm(H - F - 10), mm(10)), m.staal);
    lodretDel.position.set(mm(8), mm((F + 10 + H) / 2 - 5), 0);
    const arm = new T.Mesh(new T.BoxGeometry(mm(S - 10), mm(12), mm(10)), m.staal);
    arm.position.set(mm(S / 2 + 5), mm(H - 6), 0);
    const grib = new T.Mesh(new T.CylinderGeometry(mm(9), mm(9), mm(70), 16), m.viser);
    grib.rotation.z = Math.PI / 2;
    grib.position.set(mm(S - 35), mm(H - 6), 0);
    greb.add(lodretDel, arm, grib);
    gruppe.add(greb);

    // Vandet gennem den åbne kugle
    const P = (pkt: number[][]) => pkt.map(([x, y]) => [mm(x), mm(y), 0] as [number, number, number]);
    const vand = strømbånd(T, [P([[-L / 2 - 60, 0], [0, 0], [L / 2 + 60, 0]])], { start: TRYKFARVER.midt, radius: mm(12), fart: 0.3, antal: 14, opacitet: 0.85 });
    gruppe.add(vand.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        kv_skal: p(-40, RA - t / 2),
        kv_ender: p(-L / 2 + 20, RB - 1.5),
        kv_kugle: p(-20, -R_KUGLE + 4),
        kv_saede: p(xS, 36),
        kv_spindel: p(0, F + 10),
        kv_pak: p(-C / 2 + 1, F - 30),
        kv_greb: p(S - 35, H),
        tryktab: p(L / 2 + 30, 0),
        kv_fuld: p(0, -D / 2),
      },
      lagObjekter: { tryk: [vand.gruppe] },
      kamera: { position: [0.6, 1.0, 3.4], mål: [0.3, 0.5, 0] },
      opdater(tid) {
        vand.opdater(tid);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(-L / 2, 0), retning: new T.Vector3(-1, 0, 0), dn: D },
        ud: { punkt: p(L / 2, 0), retning: new T.Vector3(1, 0, 0), dn: D },
      },
    };
  },
};

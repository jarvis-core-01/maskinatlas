// Reguleringsventil med aktuator: Danfoss VF 2 DN 40 (tovejs sædeventil med flanger) med gearaktuatoren AMV 435,
// tegnet efter Danfoss' datablade "Seated valves VF 2, VF 3" (2021.08): målene for VF 2 med AMV 435 (s. 10),
// snittegningen og delene (s. 8), materialerne og vandringen (s. 3); og "Gear actuators, AMV 435" (2026.01): målene og
// de tekniske data (s. 6). Husets kanaler, indsatsen, keglen og sædets mål er tegnet efter snittegningens forhold.
// Rørets akse er x (vandet løber fra −x mod +x), spindlen er lodret (y). y = 0 er rørets akse. Forsiden (z > 0) er
// skåret væk; aktuatorens hus er vist helt.
import type * as THREE from 'three';
import { drej, materialer, oring, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladene (VF 2 DN 40 + AMV 435). Mål i mm.
const L = 200; // flange til flange (L)
const H = 75; // rørets akse → flangens underkant (H), altså flangens radius
const H1 = 213; // rørets akse → aktuatorens top (H1)
const K = 110; // flangens hulkreds (k)
const D2 = 19; // flangens huller (d2), fire huller (n)
const DN = 40;
const SLAG = 15; // vandring for DN 32–50
const AKT_L = 147; // aktuatorens længde
const AKT_B = 82.5; // og bredde
const AKT_H = 159.5; // og højde fra koblingsmøtrikken til toppen

// Antaget (efter snittegningens forhold)
const R_PORT = DN / 2;
const FLANGE_T = 16;
const Y_AKT = H1 - AKT_H; // aktuatorens underkant
const Y_ÅBEN = 6.5; // sædets top, når ventilen er helt åben (lukket: + SLAG, mod keglens skrå flade)
const R_SÆDE = 24.4; // sædets yderside, der glider i skillevæggen

export const reguleringsventil: Komponent = {
  id: 'reguleringsventil',
  titel: 'Reguleringsventil med aktuator',
  beskrivelse: 'Motorstyret sædeventil skåret op, som den bruges i en fjernvarmeunit: en aktuator løfter et trykaflastet sæde op mod en fast kegle og regulerer flowet gennem ventilen.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'Seated valves VF 2, VF 3 (data sheet)',
    udgiver: 'Danfoss',
    udgave: '2021-08',
    url: 'https://assets.danfoss.com/documents/latest/187580/AI244286498524en-010203.pdf',
    model: 'VF 2 DN 40 med gearaktuator AMV 435',
    maal: [
      'Afstanden mellem flangerne, flangens radius, hulkreds og huller (L, H, k, d2 og n for DN 40)',
      'Højden fra rørets akse til aktuatorens top med AMV 435 (H1)',
      'Vandringen for DN 32 til DN 50',
      'Aktuatorens længde, bredde og højde (databladet for AMV 435)',
      'Delenes opbygning fra snittegningen og materialerne fra materialetabellen',
    ],
    antaget: [
      'Husets kanaler og skillevæg, indsatsen, keglen, det bevægelige sæde og pakdåsen er tegnet efter snittegningens forhold',
      'Kanalerne i huset er vist med flad bagvæg; i ventilen er de støbte og runde',
      'Indsatsen er vist i samme materiale som huset, og pakdåsen i messing',
      'Aktuatorens hus er vist som en afrundet kasse; koblingsmøtrikken og åget er tegnet efter målskitsen',
      'Sædet bevæger sig kun mellem helt og cirka to tredjedele åben i animationen',
      'Strømmen, der løber bag om keglen, er tegnet inde i godset bag snittet, hvor den ikke kan ses',
    ],
    stykliste: 'Snittegningen og dellisten for VF 2 DN 15 til DN 80 (afsnittet Design)',
    bilag: [
      {
        titel: 'Gear actuators, AMV 435 (data sheet)',
        udgiver: 'Danfoss',
        udgave: '2026-01',
        url: 'https://assets.danfoss.com/documents/latest/566432/AI549352526669en-010101.pdf',
        brugtTil: 'Aktuatorens længde, bredde og højde, trepunktsstyringen og den manuelle betjening',
      },
    ],
  },
  dele: [
    { navn: 'Ventilhus', label: 'rg_hus' },
    { navn: 'Ventilindsats', label: 'rg_indsats' },
    { navn: 'Ventilkegle', label: 'rg_kegle' },
    { navn: 'Spindel', label: 'rg_spindel' },
    { navn: 'Bevægeligt sæde (trykaflastet)', label: 'rg_saede' },
    { navn: 'Pakdåse', label: 'rg_pakdaase' },
  ],
  labels: [
    { id: 'rg_hus', lag: 'dele', gruppe: 'Ventil', navn: 'Ventilhus', def: 'Huset af støbejern har en skillevæg, der deler det i et nedre kammer ved indløbet og et øvre kammer ved udløbet. Vandet skal gennem sædet for at komme fra det ene til det andet.' },
    { id: 'rg_flange', lag: 'dele', gruppe: 'Ventil', navn: 'Flanger', def: 'Flangerne boltes direkte i røret. Huset er mærket med strømretningen, og ventilen skal monteres efter den.' },
    { id: 'rg_indsats', lag: 'dele', gruppe: 'Ventil', navn: 'Ventilindsats', def: 'Indsatsen lukker toppen af huset og bærer keglen og pakdåsen. Aktuatoren spændes fast på den.' },
    { id: 'rg_kegle', lag: 'dele', gruppe: 'Ventil', navn: 'Ventilkegle', def: 'Keglen af messing sidder fast i indsatsen. Det bevægelige sæde løftes op mod den for at lukke. Spalten er formet, så ventilen får en ligeprocentkarakteristik: hver lille vandring ændrer flowet med samme procentdel.' },
    { id: 'rg_saede', lag: 'dele', gruppe: 'Ventil', navn: 'Bevægeligt sæde', def: 'Et rør, der glider op og ned i skillevæggen og lukker mod keglen. Det er trykaflastet: vandet trykker på begge ender af røret, så aktuatoren kun skal flytte det og ikke holde imod trykket.' },
    { id: 'rg_oring', lag: 'dele', gruppe: 'Ventil', navn: 'O-ring', def: 'O-ringen tætner mellem det bevægelige sæde og skillevæggen, så vandet ikke kan løbe uden om sædet.' },
    { id: 'rg_spindel', lag: 'dele', gruppe: 'Ventil', navn: 'Spindel', def: 'Spindlen af rustfrit stål forbinder sædet med aktuatoren. Når spindlen går op, lukker ventilen.' },
    { id: 'rg_pakdaase', lag: 'dele', gruppe: 'Ventil', navn: 'Pakdåse', def: 'Pakdåsen tætner, hvor spindlen går ud af ventilen. Pakningen er af EPDM.' },
    { id: 'rg_kobling', lag: 'dele', gruppe: 'Aktuator', navn: 'Koblingsmøtrik', def: 'Aktuatoren spændes på ventilen med en møtrik. Den kan drejes hele vejen rundt, så den passer ind, hvor der er plads.' },
    { id: 'rg_aag', lag: 'dele', gruppe: 'Aktuator', navn: 'Åg og spindelkobling', def: 'Under aktuatorens hus kobles aktuatorens spindel til ventilens spindel.' },
    { id: 'rg_aktuator', lag: 'dele', gruppe: 'Aktuator', navn: 'Aktuator', def: 'En lille motor driver spindlen op og ned gennem et gear. Den styres med et trepunktssignal: ét signal kører op, et andet kører ned, og uden signal står den stille.' },
    { id: 'rg_haand', lag: 'dele', gruppe: 'Aktuator', navn: 'Manuel betjening', def: 'Når styresignalet er koblet fra, kan ventilen stilles i hånden med knappen på aktuatorens hus, fx ved idriftsætning eller hvis strømmen er væk.' },
    { id: 'flow', lag: 'tryk', begreb: 'flow' },
    { id: 'drovling', lag: 'tryk', begreb: 'drovling' },
    { id: 'rg_kvs', lag: 'tryk', navn: 'kvs-værdi', def: 'Det flow i kubikmeter i timen, der går gennem den helt åbne ventil, når trykfaldet over den er en bar. Den bruges til at vælge ventilens størrelse.' },
    { id: 'rg_autoritet', lag: 'tryk', navn: 'Ventilautoritet', def: 'Trykfaldet over den åbne ventil set i forhold til trykfaldet i hele den kreds, ventilen styrer. Er ventilen for stor, får den lav autoritet og regulerer dårligt, fordi den først begrænser flowet tæt på lukket.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 200; // 1 enhed = 200 mm
    const FOR: Kile = [Math.PI, 2 * Math.PI]; // med lodret akse: fjerner z > 0
    const FOR_X: Kile = [Math.PI / 2, (3 * Math.PI) / 2]; // med vandret akse langs x: fjerner z > 0
    const gruppe = new T.Group();
    const lod = new T.Group();
    lod.rotation.x = -Math.PI / 2; // lokal z → verdens y
    const vandret = new T.Group();
    vandret.rotation.y = Math.PI / 2; // lokal z → verdens x; lokal x → verdens −z
    gruppe.add(lod, vandret);
    const drL = (pkt: [number, number][], mat: THREE.Material, kile: Kile | null = FOR) =>
      drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, kile ? { kile } : {});
    const form = (pkt: [number, number][]) => {
      const s = new T.Shape();
      pkt.forEach(([a, b], i) => (i ? s.lineTo(mm(a), mm(b)) : s.moveTo(mm(a), mm(b))));
      s.closePath();
      return s;
    };
    const hul = (x: number, y: number, r: number) => new T.Path().absarc(mm(x), mm(y), mm(r), 0, 2 * Math.PI, true);
    const sidePlade = (f: THREE.Shape, z0: number, z1: number, mat: THREE.Material) => {
      const g = new T.ExtrudeGeometry(f, { depth: mm(z1 - z0), bevelEnabled: false, curveSegments: 16 });
      g.translate(0, 0, mm(z0));
      return new T.Mesh(g, mat);
    };

    // Ventilhuset: set forfra tre stykker gods. Indløbet går under den venstre del af skillevæggen ned i det nedre
    // kammer; fra sædets boring i skillevæggen går vandet til det øvre kammer og ud over den højre del af
    // skillevæggen. Bag kanalerne en mørk bagvæg, en bagplade og et rundt bagstykke.
    const venstre = form([
      [-62, 20], [-62, 30], [-44, 42], [-36, 48], [-30, 48], [-30, 36], [-46, 36], [-56, 27], [-24.5, 2], [-24.5, -2], [-27.5, -2],
      [-27.5, -5], [-24.5, -5], [-24.5, -6],
    ]);
    const bund = form([
      [-62, -20], [-62, -30], [-40, -52], [40, -52], [62, -30], [62, -20], [24.5, 2], [24.5, -2], [27.5, -2], [27.5, -5], [24.5, -5],
      [24.5, -10], [52, -34], [40, -44], [-40, -44], [-48, -30],
    ]);
    const højre = form([[62, 20], [62, 30], [44, 42], [36, 48], [30, 48], [30, 36], [48, 32]]);
    const omrids = form([[-62, -30], [-40, -52], [40, -52], [62, -30], [62, 30], [44, 42], [36, 48], [-36, 48], [-44, 42], [-62, 30]]);
    const inde = form([[-60, -29], [-39, -50], [39, -50], [60, -29], [60, 29], [43, 40], [35, 46], [-35, 46], [-43, 40], [-60, 29]]);
    const mørk = m.hus.clone();
    mørk.color.setHex(0x7d838c);
    const husBag = m.hus.clone();
    husBag.clippingPlanes = [new T.Plane(new T.Vector3(0, 0, -1), mm(-38))]; // kun bag z = −38
    const hus = new T.Group();
    for (const f of [venstre, bund, højre]) hus.add(sidePlade(f, -22, 6, m.hus));
    hus.add(sidePlade(inde, -24, -22, mørk));
    hus.add(sidePlade(omrids, -40, -24, m.hus));
    lod.add(drL([[0.01, -50], [36, -48], [52, -24], [52, 20], [40, 40], [0.01, 44]], husBag, null));
    gruppe.add(hus);
    // Studse og flanger (drejet om rørets akse)
    for (const s of [-1, 1]) {
      vandret.add(drej(T, ([[R_PORT, s * 58], [30, s * 58], [30, s * (L / 2 - FLANGE_T + 2)], [R_PORT, s * (L / 2 - FLANGE_T + 2)]] as [number, number][]).map(([r, x]) => [mm(r), mm(x)] as [number, number]), m.hus, { kile: FOR_X }));
      const fl = new T.Shape().absarc(0, 0, mm(H), 0, 2 * Math.PI, false);
      fl.holes.push(hul(0, 0, R_PORT));
      for (let i = 0; i < 4; i++) {
        const v = Math.PI / 4 + (i * Math.PI) / 2;
        fl.holes.push(hul((K / 2) * Math.cos(v), (K / 2) * Math.sin(v), D2 / 2));
      }
      const flange = new T.Mesh(new T.ExtrudeGeometry(fl, { depth: mm(FLANGE_T), bevelEnabled: false, curveSegments: 32 }), m.hus);
      flange.rotation.y = Math.PI / 2; // formens x → verdens −z, ekstrudering → verdens +x
      flange.position.x = mm(s < 0 ? -L / 2 : L / 2 - FLANGE_T);
      gruppe.add(flange);
    }

    // Indsatsen i toppen med den faste kegle under og pakdåsen med pakning over
    lod.add(drL([[4.5, 28], [22, 28], [22, 36], [30, 36], [30, 48], [37, 48], [37, Y_AKT], [12, Y_AKT], [12, 60], [4.5, 60]], m.hus));
    lod.add(drL([[4.5, 18], [19, 18], [23.5, 22.5], [23.5, 28], [4.5, 28]], m.bronze));
    lod.add(drL([[4.5, 60], [12, 60], [12, 64], [14, 64], [14, 80], [4.5, 80], [4.5, 76], [8, 76], [8, 66], [4.5, 66]], m.bronze));
    lod.add(drL([[4.1, 66], [8, 66], [8, 76], [4.1, 76]], m.gummi));
    lod.add(oring(T, mm(26), mm(1.4), mm(-3.5), m.gummi, FOR));

    // Det bevægelige sæde med tværstykke, spindlen og spindelkoblingen bevæger sig sammen
    const bevægelig = new T.Group();
    // Tanken på fasediagram-siden (src/lib/fasediagram/tank3d.ts) finder spindel og kegle på navnet og lukker ventilen helt
    bevægelig.name = 'kegle';
    bevægelig.userData = { åben: false, yÅben: mm(Y_ÅBEN), slag: mm(SLAG) };
    const lodB = new T.Group();
    lodB.rotation.x = -Math.PI / 2;
    bevægelig.add(lodB);
    const drB = (pkt: [number, number][], mat: THREE.Material) => drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: FOR });
    lodB.add(drB([[21, -30], [R_SÆDE, -30], [R_SÆDE, 0], [22.5, 0], [21, -2]], m.staalSnit));
    lodB.add(drB([[0.01, -33], [4, -33], [4, Y_AKT + 40 - Y_ÅBEN], [0.01, Y_AKT + 40 - Y_ÅBEN]], m.staalSnit));
    lodB.add(drB([[4, Y_AKT + 30 - Y_ÅBEN], [7, Y_AKT + 30 - Y_ÅBEN], [7, Y_AKT + 42 - Y_ÅBEN], [4, Y_AKT + 42 - Y_ÅBEN]], m.staalSnit));
    lodB.add(drB([[0.01, Y_AKT + 42 - Y_ÅBEN], [4, Y_AKT + 42 - Y_ÅBEN], [4, Y_AKT + 72 - Y_ÅBEN], [0.01, Y_AKT + 72 - Y_ÅBEN]], m.staalSnit));
    const tvær = new T.Mesh(new T.BoxGeometry(mm(2 * 21.5), mm(5), mm(6)), m.staalSnit);
    tvær.position.y = mm(-27.5);
    bevægelig.add(tvær);
    gruppe.add(bevægelig);

    // Aktuatoren: koblingsmøtrik med riller og åg (skåret), huset helt med knappen til manuel betjening
    const mørkPlast = m.plast.clone();
    mørkPlast.color.setHex(0x4a4f57);
    lod.add(drL([
      [15, Y_AKT], [24, Y_AKT], [24, Y_AKT + 4], [25.5, Y_AKT + 4], [25.5, Y_AKT + 7], [24, Y_AKT + 7], [24, Y_AKT + 11], [25.5, Y_AKT + 11],
      [25.5, Y_AKT + 14], [24, Y_AKT + 14], [24, Y_AKT + 22], [15, Y_AKT + 22],
    ], mørkPlast));
    lod.add(drL([[14, Y_AKT + 22], [21, Y_AKT + 22], [21, Y_AKT + 66], [8, Y_AKT + 66], [8, Y_AKT + 60], [14, Y_AKT + 60]], mørkPlast));
    const hvid = new T.MeshStandardMaterial({ color: 0xdedfdb, roughness: 0.6, metalness: 0.05 });
    const sort = new T.MeshStandardMaterial({ color: 0x24272c, roughness: 0.5 });
    const kasseForm = new T.Shape();
    const xv = -(AKT_L - 45);
    const xh = 45;
    const yb = Y_AKT + 65;
    const yt = Y_AKT + AKT_H - 17;
    const rk = 16;
    kasseForm.moveTo(mm(xv + rk), mm(yb));
    kasseForm.lineTo(mm(xh - rk), mm(yb));
    kasseForm.quadraticCurveTo(mm(xh), mm(yb), mm(xh), mm(yb + rk));
    kasseForm.lineTo(mm(xh), mm(yt - rk));
    kasseForm.quadraticCurveTo(mm(xh), mm(yt), mm(xh - rk), mm(yt));
    kasseForm.lineTo(mm(xv + rk + 10), mm(yt));
    kasseForm.quadraticCurveTo(mm(xv), mm(yt), mm(xv), mm(yt - rk - 10));
    kasseForm.lineTo(mm(xv), mm(yb + rk));
    kasseForm.quadraticCurveTo(mm(xv), mm(yb), mm(xv + rk), mm(yb));
    const kasse = new T.Mesh(new T.ExtrudeGeometry(kasseForm, { depth: mm(AKT_B), bevelEnabled: false, curveSegments: 12 }), hvid);
    kasse.position.z = mm(-AKT_B / 2);
    const knap = new T.Mesh(new T.CylinderGeometry(mm(11), mm(11), mm(AKT_H - (yt - Y_AKT)), 6), sort);
    knap.position.y = mm((yt + Y_AKT + AKT_H) / 2);
    gruppe.add(kasse, knap);

    // Vandet: ind fra venstre, ned i det nedre kammer, op gennem sædet, ud over sædets kant ved keglen og ud til højre.
    // Den venstre strøm løber bag om keglen (inde i godset) til udløbet.
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const højreStrøm = P([
      [-220, -4, -7], [-100, -4, -7], [-62, -6, -7], [-45, -22, -7], [-20, -36, -8], [10, -34, -8], [13, -14, -8], [14, 4, -8],
      [20, 15.5, -8], [32, 16, -8], [44, 6, -8], [62, 3, -8], [100, 3, -8], [220, 3, -7],
    ]);
    const venstreStrøm = P([
      [-220, 6, -13], [-100, 6, -13], [-62, 4, -13], [-48, -18, -13], [-30, -36, -13], [-12, -34, -13], [-11, -14, -13], [-12, 4, -13],
      [-18, 15.5, -14], [-26, 20, -20], [0, 24, -28], [26, 20, -20], [40, 10, -14], [62, 6, -14], [100, 7, -14], [220, 7, -13],
    ]);
    const strøm = strømbånd(T, [højreStrøm, venstreStrøm], { start: TRYKFARVER.høj, midt: TRYKFARVER.midt, slut: TRYKFARVER.lav, midtVed: 0.55, radius: mm(2.5), fart: 0.3, antal: 18, opacitet: 0.9 });
    gruppe.add(strøm.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        rg_hus: p(-55, -33),
        rg_flange: p(-L / 2 + FLANGE_T / 2, 55),
        rg_indsats: p(-33.5, 51),
        rg_kegle: p(-21, 25),
        rg_saede: p(22.7, -5),
        rg_oring: p(-26, -3.5),
        rg_spindel: p(0, 40),
        rg_pakdaase: p(-11, 78),
        rg_kobling: p(-21.5, Y_AKT + 18),
        rg_aag: p(-17.5, Y_AKT + 45),
        rg_aktuator: p(-60, Y_AKT + 105, AKT_B / 2),
        rg_haand: p(0, Y_AKT + AKT_H),
        flow: p(-170, -4, -7),
        drovling: p(22, 15.5, -8),
        rg_kvs: p(150, 3, -8),
        rg_autoritet: p(-150, 6, -13),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [0.95, 0.95, 2.5], mål: [-0.05, 0.33, 0] },
      opdater(t) {
        // Spindlen går op for at lukke; her mellem helt åben og cirka to tredjedele åben
        bevægelig.position.y = mm(Y_ÅBEN + 0.35 * SLAG * (0.5 - 0.5 * Math.cos(t * 0.6)));
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(-L / 2, 0), retning: new T.Vector3(-1, 0, 0), dn: DN },
        ud: { punkt: p(L / 2, 0), retning: new T.Vector3(1, 0, 0), dn: DN },
      },
    };
  },
};

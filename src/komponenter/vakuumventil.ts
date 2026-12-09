// Vakuumventil (vakuumbryder) Spirax Sarco VBS21, en halv tomme, tegnet efter Spirax Sarcos tekniske blad TI-P095-01:
// måltegningen og tabellen (højde, sekskantens nøglevidde, diameter, luftindløbet på siden, Kv og vægt), snittegningen og
// styklisten (dæksel, kugle, hus og pakning af rustfrit stål), installationsnoten og kapacitetskurven, og efter
// funktionsbeskrivelsen i vejledningen IM-P019-05 for de tilsvarende VB14 og VB21 (drift, afkøling, vakuum).
// Boringerne, kammeret og sædet er tegnet efter snittegningen med antagne mål.
// y er op fra bunden, luftindløbet peger mod +x. Ventilen er skåret i halve gennem aksen og luftindløbet (z > 0 er
// væk). Husets snitflade er tegnet som flade figurer, fordi kanalerne ikke ligger om aksen; kuglen er hel.
import type * as THREE from 'three';
import { drej, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra måltegningen og tabellen. Mål i mm.
const A = 52; // højde
const NV = 30; // sekskantens nøglevidde (B)
const D = 34; // diameter (C)
const Y_HEX = 11.5; // sekskantens højde, målt på tegningen
const Y_LUFT = 19; // luftindløbets midte, målt på tegningen
// Antaget efter snittegningen
const R_SYSTEM = 10.5; // systemtilslutningens gevind (halv tomme)
const Y_SYSTEM = 12;
const R_KAMMER = 8;
const Y_KAMMER0 = 34;
const Y_HUS1 = 40;
const T_PAKNING = 1;
const Y_KAMMER1 = 44;
const R_KUGLE = 4;
const R_LUFT = 2.2; // boringen op til sædet
const R_LUFTGEVIND = 4.9; // indløbets gevind
const X_LUFTGEVIND = 9;
const X_DAMP = -6; // kanalen fra systemet op til kammeret
const R_DAMP = 2.5;

export const vakuumventil: Komponent = {
  id: 'vakuumventil',
  titel: 'Vakuumventil',
  beskrivelse: 'Vakuumbryder til damp- og kondensatsystemer, skåret i halve. En kugle af rustfrit stål ligger på et sæde over luftindløbet, og systemtrykket i kammeret over den holder den tæt. Når dampen kondenserer, og trykket falder under atmosfærens, løfter luften kuglen og strømmer ind i systemet, så der ikke opstår vakuum, og kondensatet kan løbe fra.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'VBS21 and VBS21 Food+ Vacuum Breaker',
    udgiver: 'Spirax Sarco',
    udgave: 'TI-P095-01 CMGT Issue 2',
    url: 'https://www.spiraxsarco.com/-/media/spiraxsarco/international/documents/en/ti/vbs21-ti-p095-01-en.ashx',
    model: 'VBS21, en halv tomme',
    maal: [
      'Højde, sekskantens nøglevidde, diameter, luftindløbet på siden, Kv-værdi og vægt (måltegningen og tabellen)',
      'Dæksel, kugle, hus og pakning af rustfrit stål (snittegningen og styklisten)',
      'Lodret montage med systemtilslutningen nederst og højt i systemet, åbningstryk og kapacitet (installationsnoten og kurven)',
    ],
    antaget: [
      'Boringerne, kammeret, sædet og gevindene er tegnet efter snittegningen og funktionsbeskrivelsen med antagne mål',
      'Sekskantens højde og luftindløbets højde er målt på måltegningen',
      'Dækslets form og pakningens mål er antaget',
      'Kuglens størrelse og løftet, luftindløbets gevind og systemboringen er antaget',
      'Funktionen er overført fra vejledningen for de tilsvarende VB14 og VB21',
    ],
    stykliste: 'Snittegningen og styklisten',
    bilag: [
      {
        titel: 'VB14, VB21 and VB21 Food+ Vacuum Breakers, installation and maintenance instructions',
        udgiver: 'Spirax Sarco',
        udgave: 'IM-P019-05 CMGT Issue 4',
        url: 'https://www.spiraxsarco.com/-/media/spiraxsarco/international/documents/en/im/vb14_and_vb21-im-p019-05-en.ashx',
        brugtTil: 'Funktionen under drift, afkøling og vakuum og den slebne kugle',
      },
    ],
  },
  dele: [
    { navn: 'Hus', label: 'vk_hus' },
    { navn: 'Dæksel', label: 'vk_daeksel' },
    { navn: 'Kugle', label: 'vk_kugle' },
    { navn: 'Pakning', label: 'vk_pakning' },
  ],
  labels: [
    { id: 'vk_hus', lag: 'dele', gruppe: 'Vakuumventil', navn: 'Hus', def: 'Huset af rustfrit stål skrues på rørsystemet med sekskanten. En kanal fører fra systemtilslutningen op til kammeret over kuglen.' },
    { id: 'vk_daeksel', lag: 'dele', gruppe: 'Vakuumventil', navn: 'Dæksel', def: 'Dækslet lukker kammeret foroven. Når kuglen løftes, standser den mod dækslet.' },
    { id: 'vk_kugle', lag: 'dele', gruppe: 'Vakuumventil', navn: 'Kugle', def: 'Kuglen af hærdet rustfrit stål er selve ventilen. Systemtrykket over den og dens egen vægt holder den tæt på sædet.' },
    { id: 'vk_saede', lag: 'dele', gruppe: 'Vakuumventil', navn: 'Sæde', def: 'Sædet er kanten af luftboringen under kuglen. Kuglen er slebet, så den lukker tæt, så længe trykket i systemet er højere end luftens.' },
    { id: 'vk_pakning', lag: 'dele', gruppe: 'Vakuumventil', navn: 'Pakning', def: 'En pakning af rustfrit stål tætner mellem dæksel og hus, så ventilen tåler damp ved høj temperatur.' },
    { id: 'vk_luft', lag: 'dele', gruppe: 'Vakuumventil', navn: 'Luftindløb', def: 'Luften kommer ind fra siden gennem en gevindtilslutning og op under kuglen.' },
    { id: 'vk_system', lag: 'dele', gruppe: 'Vakuumventil', navn: 'Systemtilslutning', def: 'Ventilen sidder lodret med systemtilslutningen nederst og så højt i systemet, at den ikke bliver fyldt med kondensat.' },
    { id: 'vk_damp', lag: 'tryk', navn: 'Systemtryk', def: 'Under drift fylder dampen kammeret over kuglen, og trykket presser kuglen ned på sædet.' },
    { id: 'vk_luftstroem', lag: 'tryk', navn: 'Luft ind', def: 'Når dampen kondenserer, falder trykket under atmosfærens. Luften løfter kuglen og strømmer gennem kammeret og kanalen ned i systemet, så der ikke opstår vakuum.' },
    { id: 'vk_dp', lag: 'effekt', navn: 'Åbningstryk', symbol: 'Δp', enhed: 'mm Hg', def: 'Den lille trykforskel mellem luften og systemet, der skal til for at løfte kuglen.' },
    { id: 'vk_Kv', lag: 'effekt', navn: 'Kv-værdi', symbol: 'K_v', enhed: 'm³/h', def: 'Ventilens gennemstrømningsværdi, målt med vand. Hvor meget luft den lukker ind ved større undertryk, viser kapacitetskurven i databladet.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 9; // 1 enhed = 9 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}, skåret = true) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.35, metalness: 0.7, side: T.DoubleSide, ...(skåret ? { clippingPlanes: snit } : {}), ...ekstra });
    const hus = mat(0xb9c0c7);
    const husInde = mat(0x6f767d, { metalness: 0.5, roughness: 0.5 });
    const dæksel = mat(0xc9cfd5);
    const pakningMat = mat(0x8e959c);
    const kugleMat = mat(0xe6eaee, { metalness: 0.9, roughness: 0.12 }, false);
    const gruppe = new T.Group();

    const åben = <M extends THREE.Object3D>(o: M) => {
      o.traverse((c) => (c.userData.åben = true));
      return o;
    };
    // Halv cylinderflade bag snittet (z < 0), langs y eller langs x
    const halvRør = (r: number, a: number, b: number, langsX: boolean, fast: number, m: THREE.Material) => {
      const me = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), mm(b - a), 24, 1, true, Math.PI / 2, Math.PI), m);
      if (langsX) {
        me.rotation.z = -Math.PI / 2;
        me.position.set(mm((a + b) / 2), mm(fast), 0);
      } else {
        me.position.set(mm(fast), mm((a + b) / 2), 0);
      }
      gruppe.add(åben(me));
    };
    // Vandret halv ring (bag snittet) i højden y
    const halvRing = (r0: number, r1: number, y: number, m: THREE.Material) => {
      const me = new T.Mesh(new T.RingGeometry(mm(r0), mm(r1), 32, 1, 0, Math.PI), m); // den halvdel, der havner bag snittet
      me.rotation.x = -Math.PI / 2;
      me.position.y = mm(y);
      gruppe.add(åben(me));
    };

    // Husets yderside: sekskant forneden og cylinder foroven, tegnet som flader uden snitflade
    const hexR = NV / 2 / Math.cos(Math.PI / 6);
    const sekskant = new T.Mesh(new T.CylinderGeometry(mm(hexR), mm(hexR), mm(Y_HEX), 6, 1, true), hus);
    sekskant.position.y = mm(Y_HEX / 2);
    gruppe.add(åben(sekskant));
    // Cylinderen i tre bånd; det midterste har en åbning ud for luftindløbets gevind (mod +x)
    const åbning = Math.asin(R_LUFTGEVIND / (D / 2));
    for (const [y0, y1, fra, længde] of [
      [Y_HEX, Y_LUFT - R_LUFTGEVIND, 0, 2 * Math.PI],
      [Y_LUFT - R_LUFTGEVIND, Y_LUFT + R_LUFTGEVIND, Math.PI / 2 + åbning, 2 * Math.PI - 2 * åbning],
      [Y_LUFT + R_LUFTGEVIND, Y_HUS1, 0, 2 * Math.PI],
    ] as const) {
      const bånd = new T.Mesh(new T.CylinderGeometry(mm(D / 2), mm(D / 2), mm(y1 - y0), 64, 1, true, fra, længde), hus);
      bånd.position.y = mm((y0 + y1) / 2);
      gruppe.add(åben(bånd));
    }
    const skulder = new T.Mesh(new T.RingGeometry(mm(NV / 2), mm(D / 2), 64), hus);
    skulder.rotation.x = Math.PI / 2;
    skulder.position.y = mm(Y_HEX);
    gruppe.add(åben(skulder));
    halvRing(R_KAMMER, D / 2, Y_HUS1, hus);
    halvRing(R_SYSTEM, NV / 2, 0, hus);
    // Indvendige flader bag snittet: systemboringen, kammeret, sædet og kanalerne
    // Systemboringens loft og kammerets gulv har hul til kanalen; de skæres af snitplanet som resten
    const skive = (rUd: number, huller: [number, number, number][], y: number) => {
      const s = new T.Shape().absarc(0, 0, mm(rUd), 0, Math.PI * 2, false);
      for (const [x, z, r] of huller) s.holes.push(new T.Path().absarc(mm(x), mm(-z), mm(r), 0, Math.PI * 2, true));
      const me = new T.Mesh(new T.ShapeGeometry(s, 48), husInde);
      me.rotation.x = -Math.PI / 2;
      me.position.y = mm(y);
      gruppe.add(åben(me));
    };
    halvRør(R_SYSTEM, 0, Y_SYSTEM, false, 0, husInde);
    skive(R_SYSTEM, [[X_DAMP, 0, R_DAMP]], Y_SYSTEM);
    halvRør(R_KAMMER, Y_KAMMER0, Y_HUS1, false, 0, husInde);
    skive(R_KAMMER + 0.7, [[0, 0, R_LUFT], [X_DAMP, 0, R_DAMP]], Y_KAMMER0); // gulvet med sædet
    halvRør(R_DAMP, Y_SYSTEM, Y_KAMMER0, false, X_DAMP, husInde);
    halvRør(R_LUFT, Y_LUFT - R_LUFT, Y_KAMMER0, false, 0, husInde);
    halvRør(R_LUFT, 0, X_LUFTGEVIND, true, Y_LUFT, husInde);
    halvRør(R_LUFTGEVIND, X_LUFTGEVIND, D / 2, true, Y_LUFT, husInde);
    // Husets snitflade: tre flade stykker mellem kanalerne
    const yI0 = Y_LUFT - R_LUFT;
    const yI1 = Y_LUFT + R_LUFT;
    const yG0 = Y_LUFT - R_LUFTGEVIND;
    const yG1 = Y_LUFT + R_LUFTGEVIND;
    const xD0 = X_DAMP - R_DAMP;
    const xD1 = X_DAMP + R_DAMP;
    const stykker: [number, number][][] = [
      [[-NV / 2, 0], [-R_SYSTEM, 0], [-R_SYSTEM, Y_SYSTEM], [xD0, Y_SYSTEM], [xD0, Y_KAMMER0], [-R_KAMMER, Y_KAMMER0], [-R_KAMMER, Y_HUS1], [-D / 2, Y_HUS1], [-D / 2, Y_HEX], [-NV / 2, Y_HEX]],
      [[xD1, Y_SYSTEM], [R_SYSTEM, Y_SYSTEM], [R_SYSTEM, 0], [NV / 2, 0], [NV / 2, Y_HEX], [D / 2, Y_HEX], [D / 2, yG0], [X_LUFTGEVIND, yG0], [X_LUFTGEVIND, yI0], [-R_LUFT, yI0], [-R_LUFT, Y_KAMMER0], [xD1, Y_KAMMER0]],
      [[R_LUFT, yI1], [X_LUFTGEVIND, yI1], [X_LUFTGEVIND, yG1], [D / 2, yG1], [D / 2, Y_HUS1], [R_KAMMER, Y_HUS1], [R_KAMMER, Y_KAMMER0], [R_LUFT, Y_KAMMER0]],
    ];
    for (const pkt of stykker) {
      const v = pkt.map(([x, y]) => new T.Vector2(mm(x), mm(y)));
      if (T.ShapeUtils.isClockWise(v)) v.reverse();
      const flade = new T.Mesh(new T.ShapeGeometry(new T.Shape(v)), hus);
      flade.position.z = -0.002;
      gruppe.add(åben(flade));
    }

    // Pakningen og dækslet med kammerets øverste del; de er drejede og får snitflader som normalt
    const drejY = (profil: [number, number][], m: THREE.Material) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.add(drej(T, mmP(profil), m, { segmenter: 64 }));
      gruppe.add(g);
    };
    drejY([[R_KAMMER + 1, Y_HUS1], [D / 2 - 0.5, Y_HUS1], [D / 2 - 0.5, Y_HUS1 + T_PAKNING], [R_KAMMER + 1, Y_HUS1 + T_PAKNING]], pakningMat);
    const y1 = Y_HUS1 + T_PAKNING;
    drejY([[0, Y_KAMMER1], [R_KAMMER, Y_KAMMER1], [R_KAMMER, y1], [D / 2, y1], [D / 2, A - 3], [D / 2 - 3, A], [0, A]], dæksel);

    // Kuglen på sædet; den ligger på boringens kant
    const yKugle0 = Y_KAMMER0 + Math.sqrt(R_KUGLE ** 2 - R_LUFT ** 2);
    const LØFT = Y_KAMMER1 - R_KUGLE - yKugle0; // kuglen løftes, til den ligger an mod dækslet
    const kugle = new T.Mesh(new T.SphereGeometry(mm(R_KUGLE), 32, 24), kugleMat);
    gruppe.add(kugle);

    // Dampen og luften (laget "tryk")
    const P = (pkt: [number, number][]) => pkt.map(([x, y]) => [mm(x), mm(y), 0.02] as [number, number, number]);
    const damp = strømbånd(T, [P([[0, -8], [0, 6], [X_DAMP, Y_SYSTEM + 2], [X_DAMP, Y_KAMMER0 - 2], [X_DAMP + 1, Y_KAMMER0 + 3], [-2, Y_KAMMER1 - 1.5]])], { start: TRYKFARVER.høj, radius: mm(0.6), fart: 0.25, antal: 4, opacitet: 0.9 });
    const luft = strømbånd(T, [P([[D / 2 + 8, Y_LUFT], [1, Y_LUFT], [0, Y_KAMMER0 - 3], [0, Y_KAMMER0 + 0.6], [-4.6, Y_KAMMER0 + 1.2], [X_DAMP, Y_KAMMER0 - 1], [X_DAMP, Y_SYSTEM + 1], [0, 6], [0, -8]])], { start: 0x9fd3ff, slut: TRYKFARVER.lav, radius: mm(0.6), fart: 0.6, antal: 6, opacitet: 0.9 });
    const dampLag = new T.Group();
    dampLag.add(damp.gruppe);
    const luftLag = new T.Group();
    luftLag.add(luft.gruppe);
    const lagTryk = new T.Group();
    lagTryk.add(dampLag, luftLag);
    gruppe.add(lagTryk);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    const ankerKugle = p(R_KUGLE, yKugle0);
    const stil = (t: number) => {
      // Drift, afkøling, vakuum: kuglen løftes, mens trykket er under atmosfærens, og falder på plads igen
      const f = t % 10;
      const åbn = f < 5 ? 0 : f < 5.4 ? (f - 5) / 0.4 : f < 8 ? 1 : f < 8.4 ? 1 - (f - 8) / 0.4 : 0;
      const y = yKugle0 + LØFT * åbn;
      kugle.position.set(0, mm(y), 0);
      ankerKugle.y = mm(y);
      dampLag.visible = åbn === 0;
      luftLag.visible = åbn > 0.5;
    };
    stil(0);
    return {
      gruppe,
      ankre: {
        vk_hus: p(-D / 2, 26),
        vk_daeksel: p(D / 2 - 2, A - 1),
        vk_kugle: ankerKugle,
        vk_saede: p(R_LUFT, Y_KAMMER0),
        vk_pakning: p(D / 2 - 0.5, Y_HUS1 + 0.5),
        vk_luft: p(D / 2, Y_LUFT + R_LUFTGEVIND),
        vk_system: p(R_SYSTEM, 3),
        vk_damp: p(X_DAMP, 24, 0),
        vk_luftstroem: p(D / 2 + 6, Y_LUFT, 0),
        vk_dp: p(-R_KUGLE, yKugle0),
        vk_Kv: p(D / 2 + 4, Y_LUFT - 4),
      },
      lagObjekter: { tryk: [lagTryk] },
      kamera: { position: [3.4, 4.8, 10.6], mål: [0.4, 2.8, -0.3] },
      opdater(t) {
        stil(t);
        damp.opdater(t);
        luft.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

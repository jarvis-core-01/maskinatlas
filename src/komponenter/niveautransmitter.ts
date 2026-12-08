// Niveautransmitter (hydrostatisk niveausonde) Pepperl+Fuchs LGC2 med ydre diameter 22, tegnet efter Pepperl+Fuchs'
// tekniske dokumentation TDOCT-0730A (2017-02): målskitsen (diameter, samlet længde, længden til beskyttelseshætten,
// hættens højde, kablets diameter), materialelisten med positioner (hus af rustfrit stål, keramisk målecelle,
// beskyttelseshætte, tætning, kabelisolering), måleprincippet (tør keramisk målecelle, trykudligningsrør i kablet til
// bagsiden af membranen, kapacitiv måling og elektronik, der giver et signal proportionalt med niveauet) og
// installationstegningen (klemme til ophæng, kabel med bøjningsradius, klemkasse med filter).
// Tanken og væsken er tegnet for at vise sonden i brug. y er op fra tankens bund; sonden hænger i x = 0.
// Tanken og sonden er skåret i halve (z > 0 er væk), så målecellen og trykudligningsrøret ses.
import type * as THREE from 'three';
import { drej } from './dele';
import type { Komponent, Model } from './typer';

// Fra dokumentationen. Mål i mm.
const D_SONDE = 22;
const L_SONDE = 259;
const L_HUS = 249; // fra hættens top til kabelindgangen
const H_HÆTTE = 18;
const D_KABEL = 8;
const R_BØJ = 120; // kablets mindste bøjningsradius
// Antaget
const Y0 = 30; // sondens bund over tankens bund
const TANK = { x: 280, y: 800, z: 280 };
const T_VÆG = 8;
const Y_MEMBRAN = Y0 + H_HÆTTE; // keramikmembranens underside

export const niveautransmitter: Komponent = {
  id: 'niveautransmitter',
  titel: 'Niveautransmitter',
  beskrivelse: 'Hydrostatisk niveausonde, der hænger i sit kabel i bunden af en tank. Væskesøjlen over sonden trykker på en keramisk membran; trykket bag membranen er luftens tryk, der føres ned gennem et rør i kablet. Forskellen er det hydrostatiske tryk, og elektronikken gør det om til et signal, der følger væskestanden.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'Level Probe LGC2, Technical Documentation',
    udgiver: 'Pepperl+Fuchs',
    udgave: 'TDOCT-0730A, 2017-02',
    url: 'https://files.pepperl-fuchs.com/webcat/navi/productInfo/doct/tdoct0730a_eng.pdf',
    model: 'LGC2 med ydre diameter som version A',
    maal: [
      'Sondens diameter og længde, længden til beskyttelseshætten, hættens højde og kablets diameter (målskitsen)',
      'Hus af rustfrit stål, keramisk målecelle, beskyttelseshætte af plast, tætning og kabelisolering (materialelisten)',
      'Tør keramisk målecelle med trykudligningsrør gennem kablet, kapacitiv måling og elektronik (måleprincippet); klemme, kablets bøjningsradius og klemkasse med filter (installationstegningen)',
    ],
    antaget: [
      'Målecellens, elektronikkens og hættens indre er tegnet efter princippet, ikke efter en snittegning',
      'Tanken, væsken, klemmen og klemkassens mål er antaget',
    ],
    stykliste: 'Materialelisten og installationstegningen',
  },
  dele: [
    { navn: 'Sondehus', label: 'nt_hus' },
    { navn: 'Keramisk målecelle', label: 'nt_celle' },
    { navn: 'Beskyttelseshætte', label: 'nt_haette' },
    { navn: 'Tætning', label: 'nt_taet' },
    { navn: 'Elektronik', label: 'nt_elek' },
    { navn: 'Kabel med trykudligningsrør', label: 'nt_kabel' },
    { navn: 'Klemme', label: 'nt_klemme' },
    { navn: 'Klemkasse med filter', label: 'nt_kasse' },
  ],
  labels: [
    { id: 'nt_hus', lag: 'dele', gruppe: 'Niveausonde', navn: 'Sondehus', def: 'Huset af rustfrit stål er tæt og kan ligge under vand hele tiden. Det skal hænge roligt; bevæger det sig, måler det forkert.' },
    { id: 'nt_celle', lag: 'dele', gruppe: 'Niveausonde', navn: 'Keramisk målecelle', def: 'Membranen af keramik bøjer en smule under trykket. Afstanden til elektroderne bag den ændres, og dermed kapaciteten, som elektronikken måler.' },
    { id: 'nt_haette', lag: 'dele', gruppe: 'Niveausonde', navn: 'Beskyttelseshætte', def: 'Hætten af plast beskytter membranen mod stød og slam, men lader væsken komme til.' },
    { id: 'nt_taet', lag: 'dele', gruppe: 'Niveausonde', navn: 'Tætning', def: 'En O-ring tætner mellem målecellen og huset, så væsken ikke kommer ind bag membranen.' },
    { id: 'nt_elek', lag: 'dele', gruppe: 'Niveausonde', navn: 'Elektronik', def: 'Elektronikken gør kapaciteten om til et strømsignal i en totrådsløkke, der følger trykket og dermed væskestanden.' },
    { id: 'nt_kabel', lag: 'dele', gruppe: 'Installation', navn: 'Kabel', def: 'Kablet bærer sonden og har ledere og et tyndt rør, der fører luftens tryk ned bag membranen. Det må ikke knækkes, så røret lukkes.' },
    { id: 'nt_klemme', lag: 'dele', gruppe: 'Installation', navn: 'Klemme', def: 'Klemmen holder kablet, så sonden hænger i den rigtige højde over bunden.' },
    { id: 'nt_kasse', lag: 'dele', gruppe: 'Installation', navn: 'Klemkasse', def: 'Kablet ender i en tør klemkasse. Et filter lader luft komme ind til røret, men holder fugt ude, så røret ikke stopper til.' },
    { id: 'nt_phydr', lag: 'tryk', navn: 'Hydrostatisk tryk', symbol: 'p_hydr', enhed: 'bar', def: 'Væskesøjlen over membranen trykker med massefylde gange tyngdeacceleration gange højde.' },
    { id: 'nt_patm', lag: 'tryk', navn: 'Luftens tryk', symbol: 'p_atm', enhed: 'bar', def: 'Luftens tryk virker både på væskeoverfladen og, gennem røret i kablet, bag membranen. Derfor går det ud, og sonden måler kun væskesøjlen.' },
    { id: 'nt_h', lag: 'effekt', navn: 'Niveau', symbol: 'h', enhed: 'm', def: 'Væskestanden over membranen er trykket delt med massefylde og tyngdeacceleration. Ændres massefylden, skal sonden indstilles igen.' },
    { id: 'nt_I', lag: 'effekt', navn: 'Strømsignal', symbol: 'I', enhed: 'mA', def: 'Sonden styrer strømmen i sløjfen mellem den laveste og højeste værdi, så den følger niveauet lineært.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 125; // 1 enhed = 125 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.45, metalness: 0.4, side: T.DoubleSide, clippingPlanes: snit, ...ekstra });
    const rustfri = mat(0xc4cad1, { metalness: 0.75, roughness: 0.25 });
    const keramik = mat(0xf1efe6, { metalness: 0.05, roughness: 0.4 });
    const pom = mat(0xe8e8e2, { metalness: 0.05, roughness: 0.6 });
    const sort = mat(0x1c1d20, { roughness: 0.8, metalness: 0.05 });
    const kobber = mat(0xc77b43, { metalness: 0.7 });
    const print = mat(0x2f7a46, { metalness: 0.1, roughness: 0.6 });
    const rør = mat(0x7cc4e6, { metalness: 0.1, roughness: 0.4 });
    const tankMat = mat(0x8b939c, { metalness: 0.35, roughness: 0.55 });
    const grå = mat(0x5f666e, { metalness: 0.3 });
    const gruppe = new T.Group();

    const lodret = (profil: [number, number][], m: THREE.Material, x = 0, z = 0, far: THREE.Object3D = gruppe, seg = 40) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.position.set(mm(x), 0, mm(z));
      g.add(drej(T, mmP(profil), m, { segmenter: seg }));
      far.add(g);
      return g;
    };
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), m);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      far.add(me);
      return me;
    };
    const slange = (pkt: [number, number, number][], r: number, m: THREE.Material) => {
      const kurve = new T.CatmullRomCurve3(pkt.map(([x, y, z]) => new T.Vector3(mm(x), mm(y), mm(z))));
      const me = new T.Mesh(new T.TubeGeometry(kurve, 160, mm(r), 12, false), m);
      gruppe.add(me);
      return me;
    };

    // Tanken: bund, to sidevægge, bagvæg og låg med kabelgennemføring
    kasse(-TANK.x - T_VÆG, TANK.x + T_VÆG, -T_VÆG, 0, -TANK.z - T_VÆG, TANK.z, tankMat);
    for (const s of [-1, 1]) kasse(s > 0 ? TANK.x : -TANK.x - T_VÆG, s > 0 ? TANK.x + T_VÆG : -TANK.x, 0, TANK.y, -TANK.z - T_VÆG, TANK.z, tankMat);
    kasse(-TANK.x, TANK.x, 0, TANK.y, -TANK.z - T_VÆG, -TANK.z, tankMat);
    const låg = new T.Shape([new T.Vector2(mm(-TANK.x - T_VÆG), mm(-TANK.z - T_VÆG)), new T.Vector2(mm(TANK.x + T_VÆG), mm(-TANK.z - T_VÆG)), new T.Vector2(mm(TANK.x + T_VÆG), mm(TANK.z)), new T.Vector2(mm(-TANK.x - T_VÆG), mm(TANK.z))]);
    låg.holes.push(new T.Path().absarc(0, 0, mm(12), 0, Math.PI * 2, true));
    const lågMesh = new T.Mesh(new T.ExtrudeGeometry(låg, { depth: mm(T_VÆG), bevelEnabled: false, curveSegments: 24 }), tankMat);
    lågMesh.rotation.x = -Math.PI / 2;
    lågMesh.position.y = mm(TANK.y);
    gruppe.add(lågMesh);

    // Sonden: hætte med åbninger, keramisk målecelle med membran og O-ring, hus, elektronik og kabelindgang
    const yH = Y_MEMBRAN; // hættens top og membranens underside
    lodret([[8, Y0], [D_SONDE / 2, Y0], [D_SONDE / 2, Y0 + 3], [8, Y0 + 3]], pom); // hættens bundring
    lodret([[9.5, yH - 3], [D_SONDE / 2, yH - 3], [D_SONDE / 2, yH], [9.5, yH]], pom); // hættens topring
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const me = new T.Mesh(new T.BoxGeometry(mm(2.5), mm(H_HÆTTE - 6), mm(2.5)), pom);
      me.position.set(mm(10 * Math.cos(a)), mm(Y0 + H_HÆTTE / 2), mm(10 * Math.sin(a)));
      gruppe.add(me);
    }
    lodret([[0, yH], [9, yH], [9, yH + 1.2], [0, yH + 1.2]], keramik); // membranen
    lodret([[0, yH + 1.6], [9, yH + 1.6], [9, yH + 12], [0, yH + 12]], keramik); // cellens bagstykke med elektroder
    lodret([[0, yH + 1.2], [6, yH + 1.2], [6, yH + 1.4], [0, yH + 1.4]], kobber); // elektroderne i spalten
    lodret([[9.3, yH + 1], [10.2, yH + 1], [10.2, yH + 3], [9.3, yH + 3]], sort); // O-ringen
    lodret([[9.5, yH], [D_SONDE / 2, yH], [D_SONDE / 2, Y0 + L_HUS], [9.5, Y0 + L_HUS]], rustfri); // huset
    lodret([[0, Y0 + L_HUS - 12], [9.5, Y0 + L_HUS - 12], [9.5, Y0 + L_HUS], [0, Y0 + L_HUS]], sort); // støbemassen foroven
    lodret([[D_KABEL / 2, Y0 + L_HUS], [D_SONDE / 2, Y0 + L_HUS], [D_KABEL / 2 + 0.5, Y0 + L_SONDE], [D_KABEL / 2, Y0 + L_SONDE]], sort); // trækaflastning
    kasse(-7, 7, yH + 22, Y0 + L_HUS - 20, -1.5, 0, print); // elektronikken
    // Trykudligningsrøret fra kablet ned til hulrummet bag membranen, og lederne til elektronikken
    slange([[1.8, Y0 + L_SONDE, -0.6], [1.8, Y0 + L_HUS - 20, -0.6], [1.5, yH + 30, -2.5], [1.2, yH + 13, -2.5]], 0.8, rør);
    slange([[-2, Y0 + L_SONDE, -0.6], [-2, Y0 + L_HUS - 16, -0.8], [-3, Y0 + L_HUS - 22, -1.2]], 0.5, kobber);

    // Kablet op gennem låget til klemmen og videre i en bue til klemkassen
    const yLåg = TANK.y + T_VÆG;
    slange([[0, Y0 + L_SONDE, 0], [0, 500, 0], [0, yLåg + 40, 0], [0, yLåg + 70, 0], [40, yLåg + 70 + R_BØJ * 0.6, 0], [160, yLåg + 70 + R_BØJ * 0.8, -20], [250, yLåg + 70, -40]], D_KABEL / 2, sort);
    kasse(-16, 16, yLåg, yLåg + 40, -10, 0, grå); // klemmen på låget
    kasse(-30, 30, yLåg, yLåg + 6, -22, 0, grå);
    kasse(210, 330, yLåg, yLåg + 90, -110, -20, mat(0x3a3f45, { metalness: 0.2 })); // klemkassen
    lodret([[0, yLåg + 90], [9, yLåg + 90], [9, yLåg + 102], [0, yLåg + 102]], mat(0xf2f2f2, { metalness: 0 }), 300, -65, gruppe, 24); // filteret

    // Væsken (laget "tryk"), højden h og pile for trykkene
    const væskeMat = new T.MeshStandardMaterial({ color: 0x3f8fd8, transparent: true, opacity: 0.25, depthWrite: false, side: T.DoubleSide, clippingPlanes: snit });
    const væske = new T.Mesh(new T.BoxGeometry(mm(2 * TANK.x - 2), 1, mm(TANK.z * 2)), væskeMat);
    væske.position.z = 0;
    const pilMat = (farve: number) => new T.MeshBasicMaterial({ color: farve });
    const pil = (farve: number, længde: number) => {
      const g = new T.Group();
      const m = pilMat(farve);
      const skaft = new T.Mesh(new T.CylinderGeometry(mm(4), mm(4), mm(længde), 10), m);
      skaft.position.y = mm(længde / 2);
      const spids = new T.Mesh(new T.ConeGeometry(mm(10), mm(26), 14), m);
      spids.position.y = mm(-4);
      spids.rotation.x = Math.PI;
      g.add(skaft, spids);
      return g;
    };
    const pAtm = pil(0x9aa3ad, 90);
    const pAtmRør = pil(0x9aa3ad, 70);
    pAtmRør.position.set(mm(300), mm(yLåg + 112), mm(-65));
    const pHydr = pil(0x2f6fe0, 120);
    pHydr.position.set(mm(-60), mm(Y_MEMBRAN + 40), 0);
    const hLinje = new T.Mesh(new T.BoxGeometry(mm(3), 1, mm(3)), pilMat(0xe0a52b));
    const lagTryk = new T.Group();
    lagTryk.add(væske, pAtm, pAtmRør, pHydr);
    const lagEffekt = new T.Group();
    lagEffekt.add(hLinje);
    gruppe.add(lagTryk, lagEffekt);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    const ankerVand = p(-200, 0, 0);
    const ankerH = p(-30, 0, 0);
    const stil = (t: number) => {
      // Væskestanden stiger og falder; sonden måler højden over membranen
      const niveau = 470 + 220 * Math.sin(0.4 * t);
      væske.scale.y = mm(niveau);
      væske.position.y = mm(niveau / 2);
      pAtm.position.set(mm(-200), mm(niveau + 10), 0);
      const h = niveau - Y_MEMBRAN;
      hLinje.scale.y = mm(h);
      hLinje.position.set(mm(-30), mm(Y_MEMBRAN + h / 2), 0);
      pHydr.scale.setScalar(0.5 + 0.5 * (h / 650));
      ankerVand.y = mm(niveau + 120);
      ankerH.y = mm(Y_MEMBRAN + h / 2);
    };
    stil(0);
    return {
      gruppe,
      ankre: {
        nt_hus: p(D_SONDE / 2, Y0 + 160, 0),
        nt_celle: p(9, yH + 8, 0),
        nt_haette: p(D_SONDE / 2, Y0 + 8, 0),
        nt_taet: p(10.2, yH + 2, 0),
        nt_elek: p(7, Y0 + 120, 0),
        nt_kabel: p(D_KABEL / 2, 420, 0),
        nt_klemme: p(16, yLåg + 30, 0),
        nt_kasse: p(270, yLåg + 90, -20),
        nt_phydr: p(-60, Y_MEMBRAN + 100, 0),
        nt_patm: ankerVand,
        nt_h: ankerH,
        nt_I: p(330, yLåg + 45, -20),
      },
      lagObjekter: { tryk: [lagTryk], effekt: [lagEffekt] },
      kamera: { position: [1.7, 2.7, 4.8], mål: [0, 1.45, -0.1] },
      opdater(t) {
        stil(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

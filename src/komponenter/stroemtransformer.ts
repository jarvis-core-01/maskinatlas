// Strømtransformer (aufsteck- eller skinnestrømtransformer) MBS ASK 31.3, 250/5 A, tegnet efter MBS AG's datablad
// (art. nr. 7053, 2013): målskitsen (s. 2) og de tekniske data (s. 1). Huset er støbt i sort polycarbonat og
// ultralydsvejset, så kernen og viklingen ses ikke; de er tegnet efter den almindelige opbygning. Det står i
// kilde.antaget.
// x går på tværs (bredden), y op fra foden og z gennem vinduet (primærlederen løber langs z). Den højre halvdel
// (x > 0) er skåret væk gennem vinduets midte, så kernen og sekundærviklingen ses over og under lederen.
import type * as THREE from 'three';
import { materialer, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (ASK 31.3). Mål i mm.
const BREDDE = 61;
const HØJDE = 75.5;
const DYBDE = 48; // med sekundærklemmerne
const KROP_D = 35; // husets dybde
const VINDUE_Y = 32; // vinduets midte over foden
const VINDUE_D = 30; // vinduets længde gennem huset
const TRIN = [30.5, 25.5, 20.5, 10.5]; // vinduets bredder i trappeformen (højderne er de samme i omvendt orden)
const RUND = 26; // største rundleder
const SKINNE = [30, 10]; // største skinne
const FOD_B = 60;
const FOD_D = 62;
const FOD_HUL = 47; // hullerne i foden

// Antaget
const VÆG = 1.6;
const KERNE = { ri: 18.5, ry: 24, d: 12 }; // ringkernen om vinduet (halve mål i x/y og z)

export const stroemtransformer: Komponent = {
  id: 'stroemtransformer',
  titel: 'Strømtransformer',
  beskrivelse: 'Strømtransformer skåret op: primærlederen går gennem vinduet, en ringkerne af jern omgiver den, og sekundærviklingen på kernen giver en lille strøm, der svarer til strømmen i lederen, ud til en måler.',
  fag: 'Elektriske installationer',
  kilde: {
    titel: 'ASK 31.3 250/5A 5VA Cl.1 (data sheet)',
    udgiver: 'MBS AG (Sulzbach Messwandler)',
    udgave: 'art. nr. 7053; målene er fra udgaven fra 2013, og MBS’ nuværende datablad angiver bredden til 60 mm i stedet for 61 mm',
    url: 'https://mbs-ag.com/en/produkt/ask-31-3/?print-products=pdf&variation=3553',
    model: 'ASK 31.3, 250/5 A, 5 VA, klasse 1',
    maal: [
      'Bredden, højden og dybden med klemmerne og uden',
      'Vinduets placering, trappeform og længde og de største skinner og rundledere (trinene er sat, så den runde leder passer)',
      'Foden med hullerne',
      'Databladets beskrivelse: hus af sort polycarbonat, ultralydsvejset, nikkelbelagte sekundærklemmer med skruer og indbyggede klemmedæksler',
    ],
    antaget: [
      'Huset er lukket: ringkernen, sekundærviklingen og ledningerne til klemmerne er tegnet efter den almindelige opbygning, og størrelserne er antaget',
      'Primærlederen er vist som en skinne af den største størrelse, der passer i vinduet',
    ],
    stykliste: 'Databladets beskrivelse af huset og klemmerne og målskitsen; kernen og viklingen efter den almindelige opbygning',
  },
  dele: [
    { navn: 'Hus af polycarbonat med vindue', label: 'st_hus' },
    { navn: 'Ringkerne', label: 'st_kerne' },
    { navn: 'Sekundærvikling', label: 'st_vikling' },
    { navn: 'Sekundærklemmer med skruer og dæksler', label: 'st_klemme' },
    { navn: 'Fod med monteringshuller', label: 'st_fod' },
  ],
  labels: [
    { id: 'st_hus', lag: 'dele', gruppe: 'Strømtransformer', navn: 'Hus', def: 'Huset er støbt i sort polycarbonat og svejset sammen med ultralyd. Vinduet har trin, så både skinner og runde ledere kan sidde fast i midten.' },
    { id: 'st_kerne', lag: 'dele', gruppe: 'Strømtransformer', navn: 'Ringkerne', def: 'Kernen af jernblik samler det magnetfelt, som strømmen i primærlederen danner, og fører det gennem sekundærviklingen.' },
    { id: 'st_vikling', lag: 'dele', gruppe: 'Strømtransformer', navn: 'Sekundærvikling', def: 'Mange vindinger af tynd tråd om kernen. Primærlederen gennem vinduet er én vinding, så sekundærstrømmen bliver primærstrømmen divideret med antallet af vindinger.' },
    { id: 'st_klemme', lag: 'dele', gruppe: 'Strømtransformer', navn: 'Sekundærklemmer', def: 'Måleren tilsluttes klemmerne k og l. Klemme k hører til den side af vinduet, der er mærket med P: løber primærstrømmen ind på den side, løber sekundærstrømmen ud ved k. Det har betydning, når der måles effekt.' },
    { id: 'st_fod', lag: 'dele', gruppe: 'Strømtransformer', navn: 'Fod', def: 'Strømtransformeren skrues fast på underlaget med foden.' },
    { id: 'st_primaer', lag: 'dele', gruppe: 'Strømtransformer', navn: 'Primærleder', def: 'Skinnen eller kablet med den strøm, der skal måles, går lige gennem vinduet og er ikke en del af strømtransformeren.' },
    { id: 'st_forhold', lag: 'tryk', navn: 'Omsætningsforhold', def: 'Sekundærstrømmen er primærstrømmen ganget med forholdet mellem mærkestrømmene. Måleren regner tilbage med det samme forhold.' },
    { id: 'st_aaben', lag: 'tryk', navn: 'Sekundærkredsen må ikke afbrydes', def: 'Sekundærkredsen skal altid være sluttet gennem måleren eller kortsluttet. Afbrydes den, mens der løber strøm i primærlederen, kan der opstå en farlig høj spænding over klemmerne.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(-1, 0, 0), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 50; // 1 enhed = 50 mm
    const gruppe = new T.Group();
    const husM = m.plast.clone();
    husM.color.setHex(0x2b2e33); // sort polycarbonat
    const kobber = m.bronze.clone();
    kobber.color.setHex(0xc9874f);
    const tråd = m.bronze.clone();
    tråd.color.setHex(0xb06a3b);
    const nikkel = m.staalSnit.clone();
    nikkel.color.setHex(0xd6d9dd);
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material, mål: THREE.Object3D = gruppe) => {
      const g = new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0));
      g.translate(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      const me = new T.Mesh(g, mat);
      mål.add(me);
      return me;
    };
    // Vinduets trappeform om midten: halve bredder for hvert trin (symmetrisk i x og y)
    const halv = TRIN.map((b) => b / 2); // 15,25 12,75 10,25 5,25
    const trappe = (u: number): [number, number][] => {
      // Punkter rundt om vinduet med en ekstra afstand u (til husets væg om vinduet), mod uret
      const h = halv.map((v) => v + u);
      const p: [number, number][] = [
        // Bånd: bredden h0 for |y| op til h3, h1 op til h2, h2 op til h1 og h3 op til h0 (rummer en rund leder)
        [h[0], -h[3]], [h[0], h[3]], [h[1], h[3]], [h[1], h[2]], [h[2], h[2]], [h[2], h[1]], [h[3], h[1]],
      ]; // næste kvadrant begynder i (h3, h0)
      const alle: [number, number][] = [];
      for (let k = 0; k < 4; k++) {
        const c = Math.cos((k * Math.PI) / 2);
        const s = Math.sin((k * Math.PI) / 2);
        for (const [x, y] of p) alle.push([x * c - y * s, x * s + y * c]);
      }
      return alle;
    };
    const tilVej = (pkt: [number, number][], hul: boolean) => {
      const v = hul ? new T.Path() : new T.Shape();
      pkt.forEach(([x, y], i) => (i ? v.lineTo(mm(x), mm(VINDUE_Y + y)) : v.moveTo(mm(x), mm(VINDUE_Y + y))));
      if (!hul) (v as THREE.Shape).closePath();
      return v;
    };
    const plade = (f: THREE.Shape, z0: number, z1: number, mat: THREE.Material) => {
      const g = new T.ExtrudeGeometry(f, { depth: mm(z1 - z0), bevelEnabled: false });
      g.translate(0, 0, mm(z0));
      const me = new T.Mesh(g, mat);
      gruppe.add(me);
      return me;
    };
    const hB = BREDDE / 2;
    const hD = KROP_D / 2;
    const yBund = 2;

    // Huset: forside og bagside med vindue, foring i vinduet, sider, top og bund; foden under
    const forside = () => {
      const f = new T.Shape();
      f.moveTo(mm(-hB), mm(yBund));
      f.lineTo(mm(hB), mm(yBund));
      f.lineTo(mm(hB), mm(HØJDE));
      f.lineTo(mm(-hB), mm(HØJDE));
      f.closePath();
      f.holes.push(tilVej(trappe(0), true) as THREE.Path);
      return f;
    };
    plade(forside(), hD - VÆG, hD, husM);
    plade(forside(), -hD, -hD + VÆG, husM);
    const foring = tilVej(trappe(VÆG), false) as THREE.Shape;
    foring.holes.push(tilVej(trappe(0), true) as THREE.Path);
    plade(foring, -VINDUE_D / 2, VINDUE_D / 2, husM);
    // Foringen rækker kun gennem vinduet; mellem forsiden og foringens ender lukker to korte stykker hullet
    for (const s of [1, -1]) {
      const krave = tilVej(trappe(VÆG), false) as THREE.Shape;
      krave.holes.push(tilVej(trappe(0), true) as THREE.Path);
      plade(krave, s > 0 ? VINDUE_D / 2 : -hD + VÆG, s > 0 ? hD - VÆG : -VINDUE_D / 2, husM);
    }
    kasse(-hB, -hB + VÆG, yBund, HØJDE, -hD + VÆG, hD - VÆG, husM);
    kasse(hB - VÆG, hB, yBund, HØJDE, -hD + VÆG, hD - VÆG, husM);
    kasse(-hB + VÆG, hB - VÆG, yBund, yBund + VÆG, -hD + VÆG, hD - VÆG, husM);
    // Toppen med åbninger over klemmeskruerne
    for (const [a, b] of [[-hB + VÆG, -26], [-14, 14], [26, hB - VÆG]]) kasse(a, b, HØJDE - VÆG, HØJDE, -hD + VÆG, hD - VÆG, husM);
    kasse(-hB + VÆG, hB - VÆG, 60, 61.5, -hD + VÆG, hD - VÆG, husM); // skillevæggen under klemmerummet
    // Foden med huller (aflange) til skruerne
    const fod = new T.Shape();
    fod.moveTo(mm(-FOD_B / 2), mm(-FOD_D / 2));
    fod.lineTo(mm(FOD_B / 2), mm(-FOD_D / 2));
    fod.lineTo(mm(FOD_B / 2), mm(FOD_D / 2));
    fod.lineTo(mm(-FOD_B / 2), mm(FOD_D / 2));
    fod.closePath();
    for (const s of [1, -1]) fod.holes.push(new T.Path().absarc(0, mm(s * FOD_HUL / 2), mm(3), 0, 2 * Math.PI, true));
    const fodGeo = new T.ExtrudeGeometry(fod, { depth: mm(yBund), bevelEnabled: false });
    const fodMesh = new T.Mesh(fodGeo, husM);
    fodMesh.rotation.x = Math.PI / 2; // formens y → verdens −z, dybden → verdens −y
    fodMesh.position.y = mm(yBund);
    gruppe.add(fodMesh);

    // Ringkernen (kvadratisk ring om vinduet) og sekundærviklingen udenpå den
    const ringForm = (ri: number, ry: number) => {
      const f = new T.Shape();
      f.moveTo(mm(-ry), mm(VINDUE_Y - ry));
      f.lineTo(mm(ry), mm(VINDUE_Y - ry));
      f.lineTo(mm(ry), mm(VINDUE_Y + ry));
      f.lineTo(mm(-ry), mm(VINDUE_Y + ry));
      f.closePath();
      const h = new T.Path();
      h.moveTo(mm(-ri), mm(VINDUE_Y - ri));
      h.lineTo(mm(-ri), mm(VINDUE_Y + ri));
      h.lineTo(mm(ri), mm(VINDUE_Y + ri));
      h.lineTo(mm(ri), mm(VINDUE_Y - ri));
      f.holes.push(h);
      return f;
    };
    const { ri, ry, d } = KERNE;
    plade(ringForm(ri, ry), -d, d, m.lejeSnit);
    const t = 1.2; // viklingens tykkelse
    plade(ringForm(ri - t - 0.1, ri - 0.1), -d - 0.1, d + 0.1, tråd); // inderst
    plade(ringForm(ry + 0.1, ry + t + 0.1), -d - 0.1, d + 0.1, tråd); // yderst
    plade(ringForm(ri - t - 0.1, ry + t + 0.1), d + 0.1, d + t + 0.1, tråd); // forside
    plade(ringForm(ri - t - 0.1, ry + t + 0.1), -d - t - 0.1, -d - 0.1, tråd); // bagside

    // Sekundærklemmerne k og l i klemmerummet foroven med skruer; ledningerne fra viklingen
    for (const s of [-1, 1]) {
      const x = s * 20;
      kasse(x - 5, x + 5, 61.5, 68, -6, 6, nikkel);
      const skrue = new T.Mesh(new T.CylinderGeometry(mm(2.5), mm(2.5), mm(71 - 64), 16), nikkel);
      skrue.position.set(mm(x), mm((71 + 64) / 2), 0);
      gruppe.add(skrue);
      const hoved = new T.Mesh(new T.CylinderGeometry(mm(4.2), mm(4.2), mm(2.5), 20), nikkel);
      hoved.position.set(mm(x), mm(71 + 1.25), 0);
      gruppe.add(hoved);
      for (const z of [-1, 1]) kasse(x - 6, x + 6, 61.5, HØJDE, z > 0 ? hD : -DYBDE / 2, z > 0 ? DYBDE / 2 : -hD, husM); // klemmedækslerne
      const led = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([
        new T.Vector3(mm(s * (ry + t + 0.1)), mm(VINDUE_Y + 18), mm(-3)), new T.Vector3(mm(s * 22), mm(57), mm(-3)), new T.Vector3(mm(x), mm(61.5), mm(-3)),
      ]), 12, mm(0.6), 6, false), tråd);
      led.userData.åben = true;
      gruppe.add(led);
    }

    // Primærlederen: den største skinne, der passer i vinduet
    kasse(-SKINNE[0] / 2, SKINNE[0] / 2, VINDUE_Y - SKINNE[1] / 2, VINDUE_Y + SKINNE[1] / 2, -45, 45, kobber);

    // Strømmene: den store primærstrøm gennem vinduet og den lille sekundærstrøm rundt i viklingen ud til klemmerne
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const primær = strømbånd(T, [P([[0.8, VINDUE_Y, -55], [0.8, VINDUE_Y, 55]])], { start: TRYKFARVER.høj, radius: mm(3), fart: 0.4, antal: 12, opacitet: 0.9 });
    const sekundær = strømbånd(T, [P([
      [0.8, 61.5, 0], [-20, 64, 0], [-22, 57, -3], [-ry - 1, VINDUE_Y + 18, -3], [-ry - 1, VINDUE_Y, -3], [-ry - 1, VINDUE_Y - 18, -3], [-10, VINDUE_Y - ry - 1, -3],
      [0.8, VINDUE_Y - ry - 1, -3],
    ])], { start: TRYKFARVER.midt, radius: mm(0.8), fart: 0.4, antal: 10, opacitet: 0.9 });
    gruppe.add(primær.gruppe, sekundær.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        st_hus: p(0, HØJDE - VÆG / 2, 8),
        st_kerne: p(0, VINDUE_Y + (ri + ry) / 2, 0),
        st_vikling: p(0, VINDUE_Y + ry + t / 2 + 0.1, 0),
        st_klemme: p(-20, 73.5, 0),
        st_fod: p(0, yBund / 2, -FOD_HUL / 2 - 5),
        st_primaer: p(0, VINDUE_Y + SKINNE[1] / 2, 35),
        st_forhold: p(0, VINDUE_Y - (ri + ry) / 2, 0),
        st_aaben: p(-20, 66, 6),
      },
      lagObjekter: { tryk: [primær.gruppe, sekundær.gruppe] },
      kamera: { position: [2.7, 1.6, 2.5], mål: [-0.05, 0.75, 0] },
      opdater(tid) {
        primær.opdater(tid);
        sekundær.opdater(tid);
      },
      enhedPrMm: mm(1),
    };
  },
};

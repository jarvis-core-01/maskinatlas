// Hvirvelstrømsbremse (elektromagnetisk retarder) til en lastbils kardanaksel, Telma AC 61-60, tegnet efter Telmas
// tekniske specifikation (OC442079/a, 10/2002): rotorernes diameter, længden mellem polskoene, den samlede længde,
// statorens ydermål, luftspalten og hullerne til ophænget fra måltegningen, delene fra snittet (rotorer, stator, poler med
// polsko, spoler, aksel, koniske rullelejer, koblingsflanger, nav og luftrør) og spolernes trin og polaritet fra de
// elektriske data. Snittet er ikke målfast; kernernes, spolernes og rotorernes indre mål er antaget efter dets
// proportioner og står i kilde.antaget.
// Akslen ligger langs x, y er op, og forsiden (z > 0) er skåret væk gennem polen foroven og forneden.
import type * as THREE from 'three';
import { drej, elstrøm, feltlinjer, materialer, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra Telmas måltegning
const R_ROTOR = 446 / 2;
const X_POL = 220 / 2; // polskoenes flader
const X_UD = 358 / 2; // samlet længde
const LUFT = 1.2; // luftspalten
const STATOR = 470 / 2; // statorens ydermål
const HUL = { x: 90 / 2, y: 180 / 2 }; // hullerne til ophænget i statorens sider
// Antaget efter snittets proportioner
const POLER = 8;
const R_POL = 165; // polernes midte
const KERNE = { r: 70, t: 64 }; // kernens tværsnit, radialt og på tværs
const SPOLE = { r0: 112, r1: 218, t: 100, x0: 16, x1: 100 };
const SKO = { r0: 125, r1: 205, t: 80, tyk: 8 };
const RING = { r0: 120, x0: X_POL + LUFT, x1: X_POL + LUFT + 25 }; // rotorringen ud for polerne
const RIBBER = 18;
const R_AKSEL = 30;
const OMEGA = 1.4;

export const hvirvelstroemsbremse: Komponent = {
  id: 'hvirvelstroemsbremse',
  titel: 'Hvirvelstrømsbremse',
  beskrivelse: 'Elektromagnetisk retarder til en lastbils kardanaksel, skåret op. Spoler på otte poler i den faste stator laver et magnetfelt, som rotorerne på begge sider drejer igennem. Feltet inducerer hvirvelstrømme i rotorerne, der bremser dem uden slid og laver bremseenergien om til varme.',
  fag: 'Elektriske maskiner',
  kilde: {
    titel: 'Technical specifications, AC 61-60 Retarder',
    udgiver: 'Telma (kopi hos yourdyno.com)',
    udgave: 'OC442079/a, 10/2002',
    url: 'https://yourdyno.com/wp-content/uploads/wpforo/default_attachments/1523112351-OC442079a-technical-specifications-AC61-60.pdf',
    model: 'AC 61-60',
    maal: [
      'Rotorernes diameter, længden mellem polskoene, den samlede længde og statorens ydermål (måltegningen)',
      'Luftspalten mellem polsko og rotor og hullerne til ophænget i statorens sider (måltegningen)',
      'Delene: rotorer, stator, poler med polsko, spoler, aksel, koniske rullelejer, tætninger, koblingsflanger, nav og luftrør (snittet)',
      'At hver pol har en spole i begge ender, at polerne skifter mellem nord og syd, og at spolerne er koblet i fire trin (snittet og de elektriske data)',
    ],
    antaget: [
      'Polernes antal og placering, kernernes og spolernes tværsnit og polskoenes størrelse efter snittets proportioner',
      'Rotorringens tykkelse, køleribbernes antal og form og rotorens nav',
      'Akslens og lejernes mål og koblingsflangerne',
      'Statorens form mellem kernerne',
    ],
    stykliste: 'Snittets deleliste: forreste og bageste rotor, stator, aksel, lejer, tætninger, koblingsflanger, smørenippel, luftrør, spoler, poler, nav, låseringe, polsko og deflektorer',
    bilag: [],
  },
  dele: [
    { navn: 'Rotorer', label: 'hb_rotor' },
    { navn: 'Køleribber', label: 'hb_ribbe' },
    { navn: 'Aksel og lejer', label: 'hb_aksel' },
    { navn: 'Koblingsflanger', label: 'hb_flange' },
    { navn: 'Spoler', label: 'hb_spole' },
    { navn: 'Poler med polsko', label: 'hb_pol' },
    { navn: 'Stator', label: 'hb_stator' },
  ],
  labels: [
    { id: 'hb_rotor', lag: 'dele', gruppe: 'Roterende', navn: 'Rotor', def: 'En skive af jern på hver side af statoren. Den drejer med kardanakslen tæt forbi polskoene, og hvirvelstrømmene i den bremser den.' },
    { id: 'hb_ribbe', lag: 'dele', gruppe: 'Roterende', navn: 'Køleribber', def: 'Krumme ribber på rotorens yderside. De blæser luft forbi rotoren, så varmen fra hvirvelstrømmene føres bort.' },
    { id: 'hb_aksel', lag: 'dele', gruppe: 'Roterende', navn: 'Aksel og lejer', def: 'Akslen bærer begge rotorer og løber i to koniske rullelejer i statorens nav.' },
    { id: 'hb_flange', lag: 'dele', gruppe: 'Roterende', navn: 'Koblingsflanger', def: 'Retarderen sidder i kardanakslen med en flange i hver ende, så hele drivmomentet går gennem dens aksel.' },
    { id: 'hb_spole', lag: 'dele', gruppe: 'Stator', navn: 'Spoler', def: 'Hver pol har en spole i begge ender. Spolerne er koblet i fire trin, så føreren kan vælge fire styrker af bremsen.' },
    { id: 'hb_pol', lag: 'dele', gruppe: 'Stator', navn: 'Poler med polsko', def: 'Jernkerner gennem statoren med polsko i begge ender. Nabopolerne har modsat polaritet, og der er en luftspalte på godt en millimeter ind til rotoren.' },
    { id: 'hb_stator', lag: 'dele', gruppe: 'Stator', navn: 'Stator', def: 'Statoren holder kerner og spoler og er boltet fast til køretøjets ramme med beslag i siderne. Den drejer ikke.' },
    { id: 'hb_m', lag: 'effekt', navn: 'Bremsemoment', symbol: 'M', enhed: 'Nm', def: 'Momentet vokser med spolestrømmen og med omdrejningstallet, til det flader ud. Ved stilstand er der intet moment, så retarderen kan ikke holde køretøjet stille.' },
    { id: 'hb_varme', lag: 'effekt', navn: 'Varme', symbol: 'P', enhed: 'kW', def: 'Hele bremseeffekten bliver til varme i rotorerne, ikke i bremsebelægningerne, som derfor skånes på lange nedkørsler.' },
    { id: 'hb_i', lag: 'strom', navn: 'Spolestrøm', symbol: 'I', enhed: 'A', def: 'Jævnstrøm fra køretøjets batteri gennem spolerne. Hvert trin kobler flere spoler ind, så strømmen og feltet vokser.' },
    { id: 'hb_hvirvel', lag: 'strom', navn: 'Hvirvelstrømme', def: 'Når rotoren drejer gennem polernes felt, induceres der lukkede strømme i den. De laver et felt, der modvirker bevægelsen, og opvarmer rotoren.' },
    { id: 'hb_felt', lag: 'strom', navn: 'Magnetfelt', def: 'Feltet går fra en pol over luftspalten ind i rotoren, rundt til nabopolen med modsat polaritet, gennem dens kerne til den anden rotor og tilbage.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 100; // 1 enhed = 100 mm
    const gruppe = new T.Group();
    const LOD: Kile = [Math.PI / 2, (3 * Math.PI) / 2];
    const omX = (pkt: [number, number][], mat: THREE.Material, far: THREE.Object3D, kile: Kile | null = LOD) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.add(drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, { kile: kile ?? undefined, segmenter: 96 }));
      far.add(g);
      return g;
    };
    // Former i planet (radialt, på tværs) trukket ud langs x: formens a → y, b → z, ekstruderingen → x (ingen spejling)
    const langsX = (form: THREE.Shape, x0: number, længde: number, mat: THREE.Material) => {
      const geo = new T.ExtrudeGeometry(form, { depth: mm(længde), bevelEnabled: false, curveSegments: 12 });
      geo.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0)));
      const me = new T.Mesh(geo, mat);
      me.position.x = mm(x0);
      return me;
    };
    const rundRekt = (a0: number, a1: number, b: number, r: number, hul?: { a0: number; a1: number; b: number; r: number }) => {
      const s = new T.Shape();
      const rr = (form: THREE.Shape | THREE.Path, x0: number, x1: number, h: number, rad: number, med: boolean) => {
        const p = (u: number, v: number) => [mm(u), mm(v)] as const;
        if (med) {
          form.moveTo(...p(x0 + rad, -h));
          form.lineTo(...p(x1 - rad, -h));
          form.absarc(mm(x1 - rad), mm(-h + rad), mm(rad), -Math.PI / 2, 0, false);
          form.lineTo(...p(x1, h - rad));
          form.absarc(mm(x1 - rad), mm(h - rad), mm(rad), 0, Math.PI / 2, false);
          form.lineTo(...p(x0 + rad, h));
          form.absarc(mm(x0 + rad), mm(h - rad), mm(rad), Math.PI / 2, Math.PI, false);
          form.lineTo(...p(x0, -h + rad));
          form.absarc(mm(x0 + rad), mm(-h + rad), mm(rad), Math.PI, 1.5 * Math.PI, false);
        } else {
          form.moveTo(...p(x0 + rad, -h));
          form.absarc(mm(x0 + rad), mm(-h + rad), mm(rad), 1.5 * Math.PI, Math.PI, true);
          form.lineTo(...p(x0, h - rad));
          form.absarc(mm(x0 + rad), mm(h - rad), mm(rad), Math.PI, Math.PI / 2, true);
          form.lineTo(...p(x1 - rad, h));
          form.absarc(mm(x1 - rad), mm(h - rad), mm(rad), Math.PI / 2, 0, true);
          form.lineTo(...p(x1, -h + rad));
          form.absarc(mm(x1 - rad), mm(-h + rad), mm(rad), 0, -Math.PI / 2, true);
        }
      };
      rr(s, a0, a1, b, r, true);
      if (hul) {
        const h = new T.Path();
        rr(h, hul.a0, hul.a1, hul.b, hul.r, false);
        s.holes.push(h);
      }
      return s;
    };

    // ---- Statoren (fast, skåret): kerner med polsko, spoler, statorens ramme og nav ----
    const stator = new T.Group();
    gruppe.add(stator);
    const jern = m.jern;
    const spoleMat = (m.kobber as THREE.MeshStandardMaterial).clone();
    spoleMat.color.set(0xb04a22); // dyb kobberrød, så spolerne skiller sig fra de orange rotorer
    for (let k = 0; k < POLER; k++) {
      const φ = (k * 2 * Math.PI) / POLER;
      const pol = new T.Group();
      pol.rotation.x = φ; // lokal y peger radialt ud mod polen
      stator.add(pol);
      const kerne = new T.Mesh(new T.BoxGeometry(mm(2 * (X_POL - SKO.tyk)), mm(KERNE.r), mm(KERNE.t)), jern);
      kerne.position.y = mm(R_POL);
      pol.add(kerne);
      for (const s of [-1, 1]) {
        const sko = new T.Mesh(new T.BoxGeometry(mm(SKO.tyk), mm(SKO.r1 - SKO.r0), mm(SKO.t)), jern);
        sko.position.set(mm(s * (X_POL - SKO.tyk / 2)), mm((SKO.r0 + SKO.r1) / 2), 0);
        pol.add(sko);
        const spole = langsX(
          rundRekt(SPOLE.r0, SPOLE.r1, SPOLE.t / 2, 12, { a0: R_POL - KERNE.r / 2 - 1, a1: R_POL + KERNE.r / 2 + 1, b: KERNE.t / 2 + 1, r: 3 }),
          s < 0 ? -SPOLE.x1 : SPOLE.x0, SPOLE.x1 - SPOLE.x0, spoleMat,
        );
        pol.add(spole);
      }
    }
    // Rammen: en tynd skive mellem kernerne og en bred ring yderst, begge med statorens firkantede ydermål
    const ramme = (halv: number, hulHalv: number | null, x0: number, længde: number) => {
      const form = rundRekt(-halv, halv, halv, 46, hulHalv ? { a0: -hulHalv, a1: hulHalv, b: hulHalv, r: 40 } : undefined);
      if (!hulHalv) form.holes.push(new T.Path().absarc(0, 0, mm(62), 0, 2 * Math.PI, true));
      const me = langsX(form, x0, længde, m.hus);
      stator.add(me);
    };
    ramme(STATOR, null, -13, 26);
    ramme(STATOR, STATOR - 14, -HUL.x - 14, 2 * HUL.x + 28);
    // Navet med de to lejer
    omX([[62, -80], [70, -80], [70, 80], [62, 80], [62, 70], [58, 70], [58, -70], [62, -70]], m.hus, stator);
    for (const s of [-1, 1]) {
      omX([[46, s * 30], [58, s * 30], [58, s * 70], [46, s * 70]], m.lejeSnit, stator); // ydre ring
    }
    // Luftrøret foroven og klemkassen på hjørnet
    const rør = new T.Mesh(new T.CylinderGeometry(mm(7), mm(7), mm(40), 16), m.staalSnit);
    rør.position.set(0, mm(STATOR + 14), -mm(10));
    stator.add(rør);
    const klemkasse = new T.Mesh(new T.BoxGeometry(mm(50), mm(36), mm(46)), m.alu);
    klemkasse.position.set(-mm(10), mm(STATOR - 30), -mm(STATOR - 40));
    klemkasse.rotation.x = -Math.PI / 4;
    stator.add(klemkasse);
    // Ørerne i statorens sider (13 mm ud, så bredden bliver 496 mm som på måltegningen) med hullerne til ophænget
    for (const sz of [-1, 1]) {
      for (const sy of [-1, 1]) {
        const øre = new T.Mesh(new T.BoxGeometry(mm(2 * HUL.x + 40), mm(56), mm(13)), m.hus);
        øre.position.set(0, mm(sy * HUL.y), mm(sz * (STATOR + 6.5)));
        stator.add(øre);
        for (const sx of [-1, 1]) {
          const hul = new T.Mesh(new T.CylinderGeometry(mm(7), mm(7), mm(2), 16), m.kappe);
          hul.rotation.x = Math.PI / 2;
          hul.position.set(mm(sx * HUL.x), mm(sy * HUL.y), mm(sz * (STATOR + 13.6)));
          stator.add(hul);
        }
      }
    }

    // ---- Det roterende (skåret): aksel, indre lejeringe, koblingsflanger, rotorer med ring, nav og køleribber ----
    const rotor = new T.Group();
    gruppe.add(rotor);
    const rot = m.roterende;
    const stål = m.staalSnit; // aksel og flanger i stål, så de skiller sig fra rotorerne
    omX([[0, -152], [R_AKSEL, -152], [R_AKSEL, 152], [0, 152]], stål, rotor, null);
    for (const s of [-1, 1]) {
      omX([[R_AKSEL, s * 30], [42, s * 30], [42, s * 70], [R_AKSEL, s * 70]], m.lejeSnit, rotor, null); // indre ring
      // Rullerne i lejet: koniske ruller mellem ringene
      for (let k = 0; k < 14; k++) {
        const a = (k / 14) * 2 * Math.PI;
        const rulle = new T.Mesh(new T.CylinderGeometry(mm(4.5), mm(5.5), mm(34), 12), m.lejeSnit);
        rulle.rotation.z = Math.PI / 2 + s * 0.25;
        rulle.position.set(mm(s * 50), mm(44 * Math.cos(a)), mm(44 * Math.sin(a)));
        const holder = new T.Group();
        holder.add(rulle);
        rotor.add(holder);
      }
      // Koblingsflangen yderst og rotorens nav, der går ud i rotorringen
      omX(s < 0 ? [[0, -166], [100, -166], [100, -152], [0, -152]] : [[0, 152], [100, 152], [100, 166], [0, 166]], stål, rotor, null);
      const nav: [number, number][] = [[45, 140], [95, 140], [RING.r0 + 4, RING.x0 + 10], [RING.r0 + 4, RING.x1], [95, 152], [45, 152]];
      omX(nav.map(([r, x]) => [r, s * x] as [number, number]), rot, rotor, null);
      const ring: [number, number][] = [[RING.r0, RING.x0], [R_ROTOR, RING.x0], [R_ROTOR, RING.x1], [RING.r0, RING.x1]];
      omX(ring.map(([r, x]) => [r, s * x] as [number, number]), rot, rotor, null);
      // Krumme køleribber på rotorens yderside
      for (let k = 0; k < RIBBER; k++) {
        const θ0 = (k / RIBBER) * 2 * Math.PI;
        const midt: [number, number][] = [];
        for (let i = 0; i <= 10; i++) {
          const r = 128 + (i / 10) * (R_ROTOR - 2 - 128);
          midt.push([r, θ0 + s * 0.55 * ((r - 128) / (R_ROTOR - 130))]);
        }
        const kant = (d: number) => midt.map(([r, θ]) => new T.Vector2(mm(r * Math.cos(θ + d / r)), mm(r * Math.sin(θ + d / r))));
        const form = new T.Shape([...kant(2.5), ...kant(-2.5).reverse()]);
        rotor.add(langsX(form, s < 0 ? -X_UD : RING.x1, X_UD - RING.x1, rot));
      }
    }

    // ---- Lagene: spolestrøm, magnetfelt og hvirvelstrømme ----
    const P = (x: number, r: number, φ: number, dz = 0) => [mm(x), mm(r * Math.cos(φ)), mm(r * Math.sin(φ) + dz)] as [number, number, number];
    // Strømmen i spolerne på den øverste pol (på spolernes yderside, i den bageste halvdel)
    const spoleStrøm = [-1, 1].map((s) => {
      const x = s * (SPOLE.x0 + SPOLE.x1) / 2;
      return [P(x, SPOLE.r1 + 2.5, 0, 0.6), [mm(x), mm(SPOLE.r1 + 2.5), -mm(SPOLE.t / 2 + 2.5)] as [number, number, number], [mm(x), mm(SPOLE.r0 - 2.5), -mm(SPOLE.t / 2 + 2.5)] as [number, number, number], P(x, SPOLE.r0 - 2.5, 0, 0.6)];
    });
    const strøm = elstrøm(T, spoleStrøm, { radius: mm(2.2), fart: 0.3, afstand: mm(14) });
    gruppe.add(strøm.gruppe);
    // Magnetfeltet: fra den øverste pol gennem rotorringene til nabopolen bagved og tilbage
    const løkker: [number, number, number][][] = [];
    // Den runde vej i rotorringen er tegnet langs ringens yderkant, så den kan ses; i virkeligheden går den inde i ringen
    const xr = X_POL + LUFT + 12;
    const rKant = R_ROTOR + 1.5;
    const nabo = -Math.PI / 4;
    for (const dr of [-14, 14]) {
      const r = R_POL + dr;
      const l: [number, number, number][] = [];
      for (let i = 0; i <= 6; i++) l.push(P(-X_POL + 10 + (i / 6) * (2 * X_POL - 20), r, 0, 0.8)); // gennem kernen
      l.push(P(xr, r, 0, 0.8), P(xr, rKant, 0, 0.8)); // over luftspalten og ud i ringen
      for (let i = 1; i <= 8; i++) l.push(P(xr, rKant, (i / 8) * nabo)); // rundt i ringen til nabopolen
      l.push(P(xr, r, nabo));
      for (let i = 0; i <= 6; i++) l.push(P(X_POL - 10 - (i / 6) * (2 * X_POL - 20), r, nabo)); // tilbage gennem nabopolen
      l.push(P(-xr, r, nabo), P(-xr, rKant, nabo));
      for (let i = 1; i <= 7; i++) l.push(P(-xr, rKant, nabo - (i / 8) * nabo));
      l.push(P(-xr, rKant, 0, 0.8), P(-xr, r, 0, 0.8));
      løkker.push(l);
    }
    const felt = feltlinjer(T, løkker, { radius: mm(1.6), afstand: mm(26) });
    gruppe.add(felt.gruppe);
    // Hvirvelstrømmene: lukkede strømme i rotorringen ud for polerne (vist på ringens yderside mellem ribberne)
    const hvirvler: [number, number, number][][] = [];
    for (const k of [5, 6, 7]) {
      const φ = (k * 2 * Math.PI) / POLER;
      const c = [R_POL * Math.cos(φ), R_POL * Math.sin(φ)];
      const l: [number, number, number][] = [];
      for (let i = 0; i <= 20; i++) {
        const v = ((k % 2 ? 1 : -1) * (i / 20) * 2 * Math.PI);
        l.push([mm(RING.x1 + 1.5), mm(c[0] + 34 * Math.cos(v)), mm(c[1] + 34 * Math.sin(v))]);
      }
      hvirvler.push(l);
    }
    const hvirvel = elstrøm(T, hvirvler, { radius: mm(2.2), fart: 0.35, afstand: mm(16), lukket: true });
    gruppe.add(hvirvel.gruppe);

    const v = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        hb_rotor: v(RING.x1 - 4, R_ROTOR - 30, 0.5),
        hb_ribbe: v(X_UD - 1, 200 * Math.cos(Math.PI + 0.43), 200 * Math.sin(Math.PI + 0.43)),
        hb_aksel: v(-50, 44, 0.5),
        hb_flange: v(-160, 80, 0.5),
        hb_spole: v(SPOLE.x1 - 20, SPOLE.r1, 0.5),
        hb_pol: v(X_POL - SKO.tyk / 2, R_POL + 25, 0.5),
        hb_stator: v(-6, STATOR - 8, 0.5),
        hb_m: v(-159, 98, -12),
        hb_varme: v((RING.x0 + RING.x1) / 2, R_ROTOR * Math.cos(Math.PI + 0.3), R_ROTOR * Math.sin(Math.PI + 0.3)),
        hb_i: v(SPOLE.x0 + 30, SPOLE.r1 + 2.5, -30),
        hb_hvirvel: v(RING.x1 + 1.5, R_POL * Math.cos(1.5 * Math.PI) + 34, R_POL * Math.sin(1.5 * Math.PI)),
        hb_felt: v(40, R_POL + 14, 0.8),
      },
      lagObjekter: { strom: [strøm.gruppe, felt.gruppe, hvirvel.gruppe] },
      kamera: { position: [6.2, 3.4, 7.6], mål: [0, 0, -0.3] },
      opdater(t) {
        rotor.rotation.x = -OMEGA * t;
        strøm.opdater(t);
        felt.opdater(t);
        hvirvel.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

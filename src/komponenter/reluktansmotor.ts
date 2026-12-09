// Reluktansmotor (synkron reluktansmotor) Bonfiglioli BSR 100LB E 15, tegnet efter Bonfigliolis katalog "BSR Series
// IE2-IE3-IE4 Synchronous Reluctance Motors" (BR_CAT_BSR_STD_ENG R02): beskrivelsen og snittet af rotoren (statoren
// som i en asynkronmotor, rotoren med huller i blikket uden magneter og vikling), måltabellerne for fodmotoren og
// akselenden (akselhøjde, husets diameter, længde med og uden akselende, højde til klemkassen, fødder, akselende) og
// tabellen for drift med frekvensomformer (effekt, virkningsgrad og klasse, moment, strøm, største omdrejningstal,
// inertimoment, masse). Pakkernes mål, rillerne, hullernes form og de indre dele er antaget efter katalogets snit.
// x er akslen med akselenden mod −x (x = 0 ved akselspidsen), y er op med y = 0 ved fødderne. Snittet fjerner det
// stykke, der både ligger bag midten af pakken (x > X_SNIT) og mod beskueren (z > 0), så både tværsnittet af statoren
// og rotoren og længdesnittet af den bageste ende ses.
import type * as THREE from 'three';
import { drej, modUret } from './dele';
import type { Komponent, Model } from './typer';

// Fra måltabellerne (BSR 100, IM B3) og akseltabellen. Mål i mm.
const H = 100; // akselhøjde
const AC = 195; // husets diameter
const L = 367; // længde med akselende
const E = 60; // akselendens længde
const D = 28; // akselendens diameter
const AD = 142; // fra aksen til klemkassens top
const A = 160; // mellem fodhullerne på tværs
const B = 140; // mellem fodhullerne på langs
const C = 63; // fra skulderen til første fodhul
const AB = 192; // fødernes bredde
const BB = 175; // fødernes længde
const HA = 10; // fodens tykkelse
const LL = 98; // klemkassens længde og bredde
// Antaget efter katalogets snit
const R_HUS = AC / 2;
const R_STATOR = 75;
const R_BOR = 45;
const R_ROTOR = 44.5;
const R_AKSEL = 15;
const X_PAKKE: [number, number] = [140, 260];
const X_SNIT = 200;
const N_RILLE = 36;
const MIDT = 185;

export const reluktansmotor: Komponent = {
  id: 'reluktansmotor',
  titel: 'Reluktansmotor',
  beskrivelse: 'Synkron reluktansmotor, skåret op tværs gennem pakken og på langs i den bageste ende. Statoren er som i en asynkronmotor, men rotoren er en pakke blikplader med huller og har hverken magneter eller vikling. Hullerne gør det lettere for magnetfeltet at gå den ene vej gennem rotoren end den anden, så rotoren drejer med drejefeltet i samme takt. Motoren drives af en frekvensomformer.',
  fag: 'Elektriske maskiner',
  kilde: {
    titel: 'BSR Series IE2-IE3-IE4 Synchronous Reluctance Motors',
    udgiver: 'Bonfiglioli',
    udgave: 'BR_CAT_BSR_STD_ENG R02',
    url: 'https://www.bonfiglioli.com/international/BR_CAT_BSR_STD_ENG_R02_0.pdf',
    model: 'BSR 100LB E 15, IM B3',
    maal: [
      'Akselhøjden, husets diameter, længden med og uden akselende, højden til klemkassen og fødernes bredde, længde, tykkelse og hulafstande (måltabellen for fodmotoren)',
      'Akselendens diameter og længde (tabellen for akselender)',
      'Effekt, virkningsgrad og effektivitetsklasse, moment, strøm, største omdrejningstal, inertimoment og masse (tabellen for drift med frekvensomformer)',
      'Statoren som i en asynkronmotor og rotoren med huller i blikket uden magneter og vikling (beskrivelsen og snittet af rotoren)',
    ],
    antaget: [
      'Stator- og rotorpakkens mål, antallet af riller og hullernes form og antal er antaget efter katalogets snit',
      'Lejer, endeskjolde, kile, ventilator og klemkassens placering er antaget, og køleribberne er vist som en glat kappe',
      'Feltpilen viser drejefeltets retning forenklet',
    ],
    stykliste: 'Beskrivelsen, snittet af rotoren og måltabellerne i kataloget',
  },
  dele: [
    { navn: 'Hus', label: 'rm_hus' },
    { navn: 'Stator med vikling', label: 'rm_stator' },
    { navn: 'Aksel', label: 'rm_aksel' },
    { navn: 'Lejer', label: 'rm_lejer' },
    { navn: 'Ventilator', label: 'rm_ventilator' },
    { navn: 'Klemkasse', label: 'rm_klemkasse' },
    { navn: 'Fødder', label: 'rm_fod' },
    { navn: 'Rotorblik', label: 'rm_rotor' },
    { navn: 'Huller i blikket', label: 'rm_huller' },
  ],
  labels: [
    { id: 'rm_hus', lag: 'dele', gruppe: 'Motor', navn: 'Hus', def: 'Huset bærer statoren og leder varmen ud til køleluften.' },
    { id: 'rm_stator', lag: 'dele', gruppe: 'Motor', navn: 'Stator', def: 'Statoren er som i en almindelig asynkronmotor: en blikpakke med en trefaset vikling i rillerne, der laver et drejefelt.' },
    { id: 'rm_aksel', lag: 'dele', gruppe: 'Motor', navn: 'Aksel', def: 'Akslen overfører momentet til maskinen gennem akselenden med kile.' },
    { id: 'rm_lejer', lag: 'dele', gruppe: 'Motor', navn: 'Lejer', def: 'Kuglelejer i endeskjoldene bærer rotoren. Da der næsten ikke opstår varme i rotoren, bliver lejerne mindre varme.' },
    { id: 'rm_ventilator', lag: 'dele', gruppe: 'Motor', navn: 'Ventilator', def: 'Ventilatoren på akslen blæser luft hen over huset under skærmen.' },
    { id: 'rm_klemkasse', lag: 'dele', gruppe: 'Motor', navn: 'Klemkasse', def: 'Statorviklingen tilsluttes frekvensomformeren i klemkassen.' },
    { id: 'rm_fod', lag: 'dele', gruppe: 'Motor', navn: 'Fod', def: 'Motoren står på fødder med samme mål som en asynkronmotor, så den kan sættes i stedet for en.' },
    { id: 'rm_rotor', lag: 'dele', gruppe: 'Rotor', navn: 'Rotorblik', def: 'Rotoren er en pakke blikplader uden magneter og uden vikling. Den har mindre inertimoment end rotoren i en asynkronmotor af samme størrelse.' },
    { id: 'rm_huller', lag: 'dele', gruppe: 'Rotor', navn: 'Huller', def: 'Hullerne i blikket er luft, som magnetfeltet har svært ved at gå igennem. De gør rotoren magnetisk forskellig i to retninger.' },
    { id: 'rm_dakse', lag: 'effekt', navn: 'Let retning', symbol: 'd', def: 'Retningen langs blikket mellem hullerne, hvor feltet let kan gå. Rotoren drejer sig, så den retning følger drejefeltet.' },
    { id: 'rm_qakse', lag: 'effekt', navn: 'Svær retning', symbol: 'q', def: 'Retningen på tværs af hullerne, hvor feltet skal gennem luft. Forskellen mellem de to retninger giver momentet.' },
    { id: 'rm_drejefelt', lag: 'effekt', navn: 'Drejefelt', def: 'Statorens drejefelt løber lidt foran rotorens lette retning. Vinklen mellem dem vokser med belastningen.' },
    { id: 'rm_virkningsgrad', lag: 'effekt', navn: 'Virkningsgrad', symbol: 'η', enhed: '%', def: 'Der løber næsten ingen strøm i rotoren, så tabene der er små. Kataloget angiver virkningsgraden og effektivitetsklassen.' },
    { id: 'rm_omformer', lag: 'effekt', navn: 'Frekvensomformer', def: 'Motoren kan ikke starte direkte på nettet. Omformeren holder drejefeltet i takt med rotoren.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 50; // 1 enhed = 50 mm
    const snit = [new T.Plane(new T.Vector3(-1, 0, 0), mm(X_SNIT - MIDT)), new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const std = (farve: number, metal = 0.4, ru = 0.5) =>
      new T.MeshStandardMaterial({ color: farve, metalness: metal, roughness: ru, side: T.DoubleSide, clippingPlanes: snit, clipIntersection: true });
    const hus = std(0xa8b4c0, 0.5, 0.4);
    const blikStator = std(0x50565e, 0.5, 0.45);
    const blikRotor = std(0x8a929b, 0.55, 0.4);
    const kobber = std(0xb8733e, 0.6, 0.4);
    const stål = std(0xc3c9d0, 0.6, 0.3);
    const lejeMat = std(0x7d8792, 0.5, 0.4);
    const kugler = std(0x30343a, 0.5, 0.4);
    const plast = std(0x23272c, 0.1, 0.6);
    const gruppe = new T.Group();
    const g = new T.Group();
    g.position.x = mm(-MIDT);
    gruppe.add(g);
    // Drejede dele om akslen (lukkede profiler [x, r]); snitplanerne skærer dem
    const akse = new T.Group();
    akse.rotation.y = Math.PI / 2;
    akse.position.y = mm(H);
    g.add(akse);
    const dr = (pkt: [number, number][], mat: THREE.Material, far: THREE.Object3D = akse) =>
      far.add(drej(T, pkt.map(([a, r]) => [mm(r), mm(a)] as [number, number]), mat, { segmenter: 64 }));
    const ring = (a0: number, a1: number, r0: number, r1: number, mat: THREE.Material, far: THREE.Object3D = akse) =>
      dr([[a0, r0], [a0, r1], [a1, r1], [a1, r0]], mat, far);
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material, far: THREE.Object3D = g) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), mat);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      far.add(me);
      return me;
    };
    // Plader af blik langs akslen: formen tegnes i tværsnittet (u, v) og trækkes ud fra x0 til x1
    const v2 = (pkt: [number, number][]) => pkt.map(([u, w]) => new T.Vector2(mm(u), mm(w)));
    const medUret = (pkt: [number, number][]) => (T.ShapeUtils.isClockWise(v2(pkt)) ? pkt : [...pkt].reverse());
    const pakke = (shapes: THREE.Shape | THREE.Shape[], x0: number, x1: number, mat: THREE.Material, far: THREE.Object3D = g) => {
      const geo = new T.ExtrudeGeometry(shapes, { depth: mm(x1 - x0), bevelEnabled: false, curveSegments: 48 });
      const me = new T.Mesh(geo, mat);
      me.rotation.y = Math.PI / 2; // (u, v) → (z = −u, y = v), udtrækket langs x
      me.position.x = mm(x0);
      far.add(me);
      return me;
    };
    const cirkel = (r: number, n = 96, cw = false): [number, number][] => {
      const p = Array.from({ length: n }, (_, i) => [r * Math.cos((2 * Math.PI * i) / n), r * Math.sin((2 * Math.PI * i) / n)] as [number, number]);
      return cw ? p.reverse() : p;
    };
    const [xp0, xp1] = X_PAKKE;

    // Huset, endeskjoldene, lejerne, ventilatorskærmen og klemkassen
    ring(95, 320, R_STATOR, R_HUS, hus);
    dr([[E, 31], [E, R_HUS], [95, R_HUS], [95, 31]], hus);
    dr([[320, 26], [320, R_HUS], [350, R_HUS], [350, 26]], hus);
    for (const [a0, a1, d0, d1] of [[75, 91, 30, 62], [330, 345, 25, 52]]) {
      ring(a0, a1, d0 / 2, d0 / 2 + 4, lejeMat);
      ring(a0, a1, d1 / 2 - 4, d1 / 2, lejeMat);
      ring(a0 + 1.5, a1 - 1.5, d0 / 2 + 4, d1 / 2 - 4, kugler);
    }
    ring(350, L - 4, R_HUS - 4, R_HUS, std(0x6c7680, 0.4, 0.5));
    ring(L - 4, L, 20, R_HUS, std(0x6c7680, 0.4, 0.5));
    kasse(xp0 + 20, xp0 + 20 + LL, H + 80, H + AD, -LL / 2, LL / 2, hus);
    // Fødderne
    const yFod = H - Math.sqrt(R_HUS ** 2 - (A / 2 - 16) ** 2) + 6; // op til husets underside
    for (const s of [-1, 1]) kasse(E + C - (BB - B) / 2, E + C + B + (BB - B) / 2, 0, Math.max(yFod, HA), s * A / 2 - (AB - A) / 2, s * A / 2 + (AB - A) / 2, hus); // om fodhullerne

    // Statoren: blikpakke med riller og viklingen i rillerne og i enderne
    const rillePkt: [number, number][] = [];
    const rilleKobber: THREE.Shape[] = [];
    for (let s = 0; s < N_RILLE; s++) {
      const φ = (2 * Math.PI * (s + 0.5)) / N_RILLE;
      const ved = (r: number, b: number) => [r * Math.cos(φ) - b * Math.sin(φ), r * Math.sin(φ) + b * Math.cos(φ)] as [number, number];
      rillePkt.push(ved(R_BOR, -1.5), ved(47, -1.5), ved(47, -3), ved(60, -3), ved(60, 3), ved(47, 3), ved(47, 1.5), ved(R_BOR, 1.5));
      const φn = (2 * Math.PI * (s + 1)) / N_RILLE;
      rillePkt.push([R_BOR * Math.cos(φn), R_BOR * Math.sin(φn)]);
      rilleKobber.push(new T.Shape(v2([ved(48, -2.5), ved(59.5, -2.5), ved(59.5, 2.5), ved(48, 2.5)])));
    }
    const stator = new T.Shape(v2(cirkel(R_STATOR)));
    stator.holes.push(new T.Path(v2(medUret(rillePkt))));
    const statorG = new T.Group();
    statorG.position.y = mm(H);
    g.add(statorG);
    pakke(stator, xp0, xp1, blikStator, statorG);
    pakke(rilleKobber, xp0, xp1, kobber, statorG);
    ring(xp0 - 25, xp0, 47, 68, kobber);
    ring(xp1, xp1 + 25, 47, 68, kobber);

    // Rotoren (drejer): blikpakken med tre huller pr. pol, akslen med kile og ventilatoren
    const rotor = new T.Group();
    rotor.position.y = mm(H);
    g.add(rotor);
    const rotorForm = new T.Shape(v2(cirkel(R_ROTOR)));
    rotorForm.holes.push(new T.Path(v2(cirkel(R_AKSEL, 48, true))));
    const barrierer: [number, number, number][] = [[19, 26, 3.5], [26, 19, 3], [34, 11, 2.5]]; // bund, halv bredde, tykkelse
    const BRO = 1.5;
    for (let k = 0; k < 4; k++) {
      const θq = Math.PI / 4 + (k * Math.PI) / 2;
      const til = ([u, w]: [number, number]) => [u * Math.cos(θq) - w * Math.sin(θq), u * Math.sin(θq) + w * Math.cos(θq)] as [number, number];
      for (const [rb, w, t] of barrierer) {
        const ende = (vv: number) => Math.sqrt((R_ROTOR - BRO) ** 2 - vv * vv);
        const h = t / 2;
        const pkt: [number, number][] = [
          [ende(w + h), -w - h], [rb - h, -w - h], [rb - h, w + h], [ende(w + h), w + h],
          [ende(w - h), w - h], [rb + h, w - h], [rb + h, -w + h], [ende(w - h), -w + h],
        ];
        rotorForm.holes.push(new T.Path(v2(medUret(pkt.map(til)))));
      }
    }
    const rotorDrej = new T.Group();
    rotor.add(rotorDrej);
    const rotorMesh = pakke(modUret(T, rotorForm, 48), xp0, xp1, blikRotor, rotorDrej);
    rotorMesh.position.y = 0;
    const akselG = new T.Group();
    akselG.rotation.y = Math.PI / 2;
    rotorDrej.add(akselG);
    dr([[0, 0], [0, D / 2], [E, D / 2], [E, R_AKSEL], [330, R_AKSEL], [330, 12.5], [360, 12.5], [360, 0]], stål, akselG);
    const kilestykke = new T.Mesh(new T.BoxGeometry(mm(45), mm(7), mm(8)), stål);
    kilestykke.position.set(mm(E / 2), mm(D / 2 + 2), 0);
    rotorDrej.add(kilestykke);
    for (let i = 0; i < 8; i++) {
      const blad = new T.Mesh(new T.BoxGeometry(mm(12), mm(62), mm(3)), plast);
      blad.position.set(mm(355), mm(14 + 31), 0);
      const hld = new T.Group();
      hld.rotation.x = (2 * Math.PI * i) / 8;
      hld.add(blad);
      rotorDrej.add(hld);
    }

    // Feltpilen (laget "effekt"): drejefeltets retning foran tværsnittet, lidt foran rotorens lette retning
    const pil = new T.Group();
    pil.position.set(mm(X_SNIT + 4), mm(H), 0);
    const pilMat = new T.MeshBasicMaterial({ color: 0x47a3ff });
    const skaft = new T.Mesh(new T.CylinderGeometry(mm(1.6), mm(1.6), mm(58), 10), pilMat);
    skaft.position.y = mm(29);
    const spids = new T.Mesh(new T.ConeGeometry(mm(4.5), mm(10), 14), pilMat);
    spids.position.y = mm(63);
    pil.add(skaft, spids);
    g.add(pil);

    // Ankre på rotoren følger dens drejning
    const X̂ = new T.Vector3(1, 0, 0);
    const drejende: [THREE.Vector3, THREE.Vector3][] = [];
    const pRot = (x: number, r: number, θ: number) => {
      // θ måles i tværsnittet som formen: (u, v) = (r cos θ, r sin θ) → (z = −u, y = v)
      const a = new T.Vector3(mm(x - MIDT), mm(r * Math.sin(θ)), mm(-r * Math.cos(θ)));
      const b = a.clone();
      drejende.push([a, b]);
      return b;
    };
    const θd = Math.PI; // en let retning (midt mellem to q-akser) på den synlige side af tværsnittet
    const stil = (t: number) => {
      const ψ = t * 0.9;
      rotorDrej.rotation.x = ψ;
      // pilens retning: let retning plus lastvinklen
      const δ = 0.35;
      pil.rotation.x = ψ - Math.PI / 2 + δ + θd; // pilen (+y) drejet ind på den lette retning og lastvinklen foran
      for (const [a, b] of drejende) b.copy(a).applyAxisAngle(X̂, ψ).add(new T.Vector3(0, mm(H), 0));
    };

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x - MIDT), mm(y), mm(z));
    const ankre = {
      rm_hus: p(120, H + R_HUS - 2),
      rm_stator: p(X_SNIT, H + 68, 0.5),
      rm_aksel: p(E / 2, H + D / 2),
      rm_lejer: p(83, H + 27),
      rm_ventilator: p(358, H + 60, -10),
      rm_klemkasse: p(xp0 + 20 + LL / 2, H + AD),
      rm_fod: p(E + C, 20, -(AB / 2 - 30)),
      rm_rotor: pRot(X_SNIT, 41, θd),
      rm_huller: pRot(X_SNIT, 26, (3 * Math.PI) / 4),
      rm_dakse: pRot(X_SNIT, 22, θd),
      rm_qakse: pRot(X_SNIT, 22, (5 * Math.PI) / 4),
      rm_drejefelt: pRot(X_SNIT + 4, 64, θd + 0.35),
      rm_virkningsgrad: p(320, H + R_HUS - 2, -20),
      rm_omformer: p(xp0 + 20 + LL, H + AD - 20, -LL / 2),
    };
    stil(0);

    return {
      gruppe,
      ankre,
      lagObjekter: { effekt: [pil] },
      kamera: { position: [8.2, 3.6, 5.2], mål: [0.2, 2.0, 0] },
      opdater(t) {
        stil(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

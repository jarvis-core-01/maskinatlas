// Trykleje (Michell-leje med vippende klodser), dobbeltvirkende med en Michell Bearings Omega-ring med elleve klodser
// på hver side af kraven, tegnet efter Michell Bearings' datablad "11 Pad Ring": tabellen for ring 11048 (største
// akseldiameter, klodsernes yder- og middeldiameter, bæreflade, ringens ydre diameter, boring og bredde, kravens
// diameter og tykkelse, samlet aksialt spillerum og største tryk) og tegningerne af ringen, kraven, stoppet med stift og
// mellemlæggene. Huset, olietilførslen og klodsernes tykkelse er antaget.
// Akslen ligger langs x; fremadringen sidder på +x-siden af kraven. Den øverste kvart mod beskueren (y > 0 og z > 0)
// af huset og ringene er skåret væk, så klodserne og kraven ses.
import type * as THREE from 'three';
import { drej, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra tabellen (ring 11048). Mål i mm.
const D_AKSEL = 160; // største akseldiameter
const D_KLODS_YDER = 271; // A
const MPD = 227.7; // middeldiameter for klodserne
const D_RING = 301.63; // C, ringens ydre diameter
const D_BORING = 174; // B, ringens boring
const F_RING = 34.93; // ringens bredde med klodser
const D_KRAVE = 275; // N
const T_KRAVE = 32; // Q
const SPIL = 0.4; // samlet aksialt spillerum
const N_KLODS = 11;
// Antaget
const R_KLODS_IND = MPD - D_KLODS_YDER / 2; // så middeldiameteren passer
const T_KLODS = 17;
const T_STØTTE = 3;
const DÆK = 0.82; // klodsernes andel af omkredsen
const FORSKUDT = 0.1; // understøtningen bag klodsens midte (andel af buen)
const VIS_SPIL = 3; // spillerummet, tegnet større end i virkeligheden
const VIS_VIP = 0.05; // klodsernes vipning, tegnet større end i virkeligheden
const T_MELLEM = 2.5; // mellemlægget bag hver bærering
const R_STIFT = (D_KLODS_YDER / 2 + 3 + D_RING / 2) / 2; // stoppet sidder i bærringens kant
const FLADE = T_KRAVE / 2 + VIS_SPIL / 2; // klodsernes flade mod kraven
const R_HUS = 205;
const X_KAMMER = FLADE + F_RING + T_MELLEM; // husets indvendige endevæg
const X_HUS = X_KAMMER + 22;

export const trykleje: Komponent = {
  id: 'trykleje',
  titel: 'Trykleje',
  beskrivelse: 'Dobbeltvirkende trykleje med vippende klodser (Michell-leje), skåret op: akslens krave trykker gennem en tynd oliefilm på elleve klodser i en ring på hver side. Hver klods vipper på sin understøtning, så olien danner en kile, der bærer propellens tryk.',
  fag: 'Forbrændingsmotorer',
  kilde: {
    titel: '11 Pad Ring (Omega thrust rings), datasheet',
    udgiver: 'Michell Bearings',
    udgave: 'Datablad for Omega-ringe med elleve klodser',
    url: 'https://www.michellbearings.com/wp-content/uploads/2016/06/Omega-11-Pad-Ring-Datasheet-2.pdf',
    model: 'Omega-ring 11048',
    maal: [
      'Største akseldiameter, klodsernes ydre diameter og middeldiameter, ringens ydre diameter, boring og bredde (tabellen for ring 11048)',
      'Kravens diameter og tykkelse og det samlede aksiale spillerum (tabellen)',
      'Elleve klodser i en hel ring, forskudt eller central understøtning, stop med stift og mellemlæg til aksial indstilling (databladet)',
    ],
    antaget: [
      'Huset, foden, flangerne, olietilførslen, oliefyldningen og akslens længde er antaget; databladet viser ringen, kraven, stoppet og mellemlæggene',
      'Klodsernes tykkelse, bue og indre diameter og understøtningens form er antaget efter billedet',
      'Klodsernes vipning og spillerummet er tegnet større end i virkeligheden, så de kan ses',
      'Akslen drejer samme vej frem og bak, som ved en CP-propel; med en fast propel skifter omløbsretningen, når der bakkes',
    ],
    stykliste: 'Databladets tegninger og tabel; huset er antaget',
  },
  dele: [
    { navn: 'Aksel med trykkrave', label: 'tl_krave' },
    { navn: 'Trykklodser med hvidmetal', label: 'tl_klods' },
    { navn: 'Understøtning', label: 'tl_stoette' },
    { navn: 'Bærering', label: 'tl_ring' },
    { navn: 'Fremad- og bakring', label: 'tl_ringe' },
    { navn: 'Stop', label: 'tl_stop' },
    { navn: 'Mellemlæg', label: 'tl_mellem' },
    { navn: 'Hus', label: 'tl_hus' },
  ],
  labels: [
    { id: 'tl_krave', lag: 'dele', gruppe: 'Trykleje', navn: 'Trykkrave', def: 'Kraven er en del af akslen. Propellens tryk går fra kraven gennem oliefilmen til klodserne og videre til skibet.' },
    { id: 'tl_klods', lag: 'dele', gruppe: 'Trykleje', navn: 'Trykklods', def: 'Klodserne er foret med hvidmetal mod kraven. Hver klods vipper lidt, så der dannes en kileformet oliefilm, som bærer trykket, uden at metal normalt rører metal.' },
    { id: 'tl_stoette', lag: 'dele', gruppe: 'Trykleje', navn: 'Understøtning', def: 'Klodsen vipper på en kant bag på. Når akslen altid drejer samme vej, sidder kanten forskudt bag midten; det giver tykkere oliefilm og lavere temperatur.' },
    { id: 'tl_ring', lag: 'dele', gruppe: 'Trykleje', navn: 'Bærering', def: 'Bæreringen holder de elleve klodser. Mellemlæg bag ringen indstiller det aksiale spillerum.' },
    { id: 'tl_ringe', lag: 'dele', gruppe: 'Trykleje', navn: 'Fremad- og bakring', def: 'Der er en ring på hver side af kraven: den ene tager trykket, når propellen trækker skibet frem, den anden, når den bakker.' },
    { id: 'tl_stop', lag: 'dele', gruppe: 'Trykleje', navn: 'Stop', def: 'En stift holder bæreringen, så den ikke drejer med kraven.' },
    { id: 'tl_mellem', lag: 'dele', gruppe: 'Trykleje', navn: 'Mellemlæg', def: 'Mellemlæggene bag bæreringene tilpasses, så kravens aksiale spillerum bliver det rigtige.' },
    { id: 'tl_hus', lag: 'dele', gruppe: 'Trykleje', navn: 'Hus', def: 'Huset er delt vandret, så ringene kan tages op, og er fyldt med olie.' },
    { id: 'tl_olie', lag: 'tryk', navn: 'Olie', def: 'Kraven slæber olien ind mellem sig og klodserne. Den varme olie løber ud foroven og køles.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 85; // 1 enhed = 85 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(0, -1, 0), 0), new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.45, metalness: 0.4, side: T.DoubleSide, ...ekstra });
    const kryds = { clippingPlanes: snit, clipIntersection: true };
    const husMat = mat(0x5d6f7e, { metalness: 0.2, roughness: 0.6, ...kryds });
    const ringMat = mat(0x9aa3ad, kryds);
    const stål = mat(0xa7afb8, { metalness: 0.6, roughness: 0.3 });
    const klodsMat = mat(0x7d858e, { metalness: 0.5, ...kryds });
    const hvid = mat(0xe4e2d8, { metalness: 0.6, roughness: 0.25, ...kryds });
    const messing = mat(0xc9a24a, { metalness: 0.6, roughness: 0.35, ...kryds });
    const mørk = mat(0x2a2d32);
    const gruppe = new T.Group();

    // Drejet del om x-aksen: profil [r, x]
    const omX = (profil: [number, number][], m: THREE.Material, far: THREE.Object3D = gruppe, seg = 72) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.add(drej(T, mmP(profil), m, { segmenter: seg }));
      far.add(g);
      return g;
    };

    // Akslen med kraven; den drejer og flytter sig aksialt inden for spillerummet
    const aksel = new T.Group();
    gruppe.add(aksel);
    omX([[0, -X_HUS - 70], [D_AKSEL / 2, -X_HUS - 70], [D_AKSEL / 2, -T_KRAVE / 2 - 6], [D_AKSEL / 2 + 6, -T_KRAVE / 2], [D_KRAVE / 2, -T_KRAVE / 2], [D_KRAVE / 2, T_KRAVE / 2], [D_AKSEL / 2 + 6, T_KRAVE / 2], [D_AKSEL / 2, T_KRAVE / 2 + 6], [D_AKSEL / 2, X_HUS + 70], [0, X_HUS + 70]], stål, aksel, 96);
    const mærke = new T.Mesh(new T.BoxGeometry(mm(T_KRAVE + 0.4), mm(6), mm(14)), mørk); // så drejningen ses
    mærke.position.set(0, mm(D_KRAVE / 2 - 2), 0);
    aksel.add(mærke);

    // Klodsringene: bærering med klodser på understøtninger; fremadringen (s = 1) og bakringen (s = −1)
    const klodsGrupper: THREE.Group[][] = [[], []];
    const flade = FLADE;
    void SPIL; // det rigtige spillerum står i kilden; her er det tegnet større
    const rMid = MPD / 2;
    const bredde = D_KLODS_YDER / 2 - R_KLODS_IND;
    const bue = ((2 * Math.PI) / N_KLODS) * DÆK;
    for (const [k, s] of [[0, 1], [1, -1]] as const) {
      const xRing0 = s * (flade + T_KLODS + T_STØTTE);
      const xRing1 = s * (flade + F_RING);
      // Bæreringen med en kant uden om klodserne
      omX(s > 0 ? [[D_BORING / 2, xRing0], [D_RING / 2, xRing0], [D_RING / 2, xRing1], [D_BORING / 2, xRing1]] : [[D_BORING / 2, xRing1], [D_RING / 2, xRing1], [D_RING / 2, xRing0], [D_BORING / 2, xRing0]], ringMat);
      const xKant = s * (flade + 8);
      omX(s > 0 ? [[D_KLODS_YDER / 2 + 3, xKant], [D_RING / 2, xKant], [D_RING / 2, xRing0], [D_KLODS_YDER / 2 + 3, xRing0]] : [[D_KLODS_YDER / 2 + 3, xRing0], [D_RING / 2, xRing0], [D_RING / 2, xKant], [D_KLODS_YDER / 2 + 3, xKant]], ringMat);
      // Mellemlægget mellem bæreringen og husets endevæg
      const xM = s * X_KAMMER;
      omX(s > 0 ? [[D_BORING / 2, xRing1], [D_RING / 2, xRing1], [D_RING / 2, xM], [D_BORING / 2, xM]] : [[D_BORING / 2, xM], [D_RING / 2, xM], [D_RING / 2, xRing1], [D_BORING / 2, xRing1]], messing);
      // Klodserne: et ringstykke med hvidmetal mod kraven og en understøtningskant bag på
      for (let i = 0; i < N_KLODS; i++) {
        const v = (i * 2 * Math.PI) / N_KLODS + Math.PI / N_KLODS;
        const holder = new T.Group();
        holder.rotation.x = v; // klodsens midte drejet rundt om akslen
        gruppe.add(holder);
        // Understøtningens kant ligger radialt, lidt bag klodsens midte; klodsen vipper om den (vip.y er kantens linje)
        const vStøtte = -FORSKUDT * bue; // kraven drejer samme vej for begge ringe, så kanten sidder på samme side
        const vip = new T.Group();
        vip.position.set(mm(s * (flade + T_KLODS + T_STØTTE)), 0, 0);
        vip.rotation.x = vStøtte;
        holder.add(vip);
        const tilt = new T.Group();
        vip.add(tilt);
        const klods = new T.Group();
        klods.rotation.x = -vStøtte;
        tilt.add(klods);
        // Ringstykket i klodsens egne koordinater: (r, vinkel) i yz-planet, tykkelse langs x
        const ringstykke = (x0: number, x1: number, m: THREE.Material) => {
          const form = new T.Shape();
          form.absarc(0, 0, mm(D_KLODS_YDER / 2), -bue / 2, bue / 2, false);
          form.absarc(0, 0, mm(R_KLODS_IND), bue / 2, -bue / 2, true);
          const geo = new T.ExtrudeGeometry(form, { depth: mm(Math.abs(x1 - x0)), bevelEnabled: false, curveSegments: 12 });
          const me = new T.Mesh(geo, m);
          // formens (u, v) = (y, z) efter drejningen; dybden langs x
          me.rotation.y = Math.PI / 2;
          me.rotation.z = Math.PI / 2;
          me.position.x = mm(Math.min(x0, x1) - s * (flade + T_KLODS + T_STØTTE));
          klods.add(me);
        };
        ringstykke(s * flade, s * (flade + 1.5), hvid);
        ringstykke(s * (flade + 1.5), s * (flade + T_KLODS), klodsMat);
        // Understøtningskanten (radial) bag på klodsen, forskudt bag midten
        const kant = new T.Mesh(new T.BoxGeometry(mm(T_STØTTE), mm(bredde - 6), mm(5)), klodsMat);
        kant.position.set(mm(-s * T_STØTTE / 2), mm(rMid), 0);
        vip.add(kant);
        klodsGrupper[k].push(tilt);
      }
      // Stoppet: en stift i bærringens kant mellem to klodser
      const stift = new T.Mesh(new T.CylinderGeometry(mm(4), mm(4), mm(T_KLODS), 12), stål);
      stift.rotation.z = Math.PI / 2;
      stift.position.set(mm(s * (flade + T_KLODS / 2 + 2)), mm(R_STIFT), 0);
      gruppe.add(stift);
    }

    // Huset: delt vandret, med kammer om kraven og boringer for akslen; foden forneden
    omX([[D_AKSEL / 2 + 4, -X_HUS], [R_HUS, -X_HUS], [R_HUS, X_HUS], [D_AKSEL / 2 + 4, X_HUS], [D_AKSEL / 2 + 4, X_KAMMER], [D_RING / 2 + 0.2, X_KAMMER], [D_RING / 2 + 0.2, -X_KAMMER], [D_AKSEL / 2 + 4, -X_KAMMER]], husMat);
    // Foden: en sadel, der går op om husets bund, på en bundplade
    const fodMat = mat(0x4b5a66, { metalness: 0.2, roughness: 0.6 });
    const sadel = new T.Mesh(new T.BoxGeometry(mm(2 * X_HUS), mm(45), mm(220)), fodMat);
    sadel.position.set(0, mm(-R_HUS - 10 + 22.5), 0);
    gruppe.add(sadel);
    const fod = new T.Mesh(new T.BoxGeometry(mm(2 * X_HUS + 40), mm(20), mm(2 * R_HUS + 40)), fodMat);
    fod.position.set(0, mm(-R_HUS - 20), 0);
    gruppe.add(fod);
    for (const z of [-1, 1]) {
      const flange = new T.Mesh(new T.BoxGeometry(mm(2 * X_HUS), mm(16), mm(30)), mat(0x4b5a66, { metalness: 0.2, roughness: 0.6, ...kryds }));
      flange.position.set(0, 0, mm(z * (R_HUS + 15)));
      gruppe.add(flange);
    }

    // Olien: ind forneden, op mellem kraven og klodserne på fremadsiden og ud foroven
    const P = (pkt: [number, number, number][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const rSpalte = (D_KLODS_YDER / 2 + D_KLODS_YDER / 2 + 3) / 2; // mellem klodsernes yderkant og bærringens kant
    const ved = (a: number): [number, number, number] => [flade + 4, rSpalte * Math.cos(a), rSpalte * Math.sin(a)];
    const olie = strømbånd(T, [P([[30, -R_HUS - 40, 60], [30, -R_HUS + 10, 60], ved(2.6), ved(2.0), ved(1.4), ved(0.8), ved(0.25), [40, R_HUS - 30, 30], [40, R_HUS + 40, 30]])], {
      start: TRYKFARVER.lav, slut: TRYKFARVER.høj, radius: mm(3), fart: 0.3, antal: 8, opacitet: 0.9,
    });
    gruppe.add(olie.gruppe);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    const ankerKrave = p(0, D_KRAVE / 2 * 0.7, D_KRAVE / 2 * 0.7);
    return {
      gruppe,
      ankre: {
        tl_krave: ankerKrave,
        tl_klods: p(flade + 8, (D_KLODS_YDER / 2) * Math.cos(-Math.PI / N_KLODS), (D_KLODS_YDER / 2) * Math.sin(-Math.PI / N_KLODS)),
        tl_stoette: p(flade + T_KLODS + T_STØTTE / 2, rMid * Math.cos(-Math.PI / N_KLODS - FORSKUDT * bue), rMid * Math.sin(-Math.PI / N_KLODS - FORSKUDT * bue)),
        tl_ring: p(flade + F_RING - 6, 120, 0),
        tl_ringe: p(-(flade + 27), 120, 0),
        tl_stop: p(flade + T_KLODS / 2 + 2, R_STIFT + 4, 0),
        tl_mellem: p(X_KAMMER - T_MELLEM / 2, 110, 0),
        tl_hus: p(X_HUS, -R_HUS * 0.5, R_HUS * 0.85),
        tl_olie: p(...ved(0.8)),
      },
      lagObjekter: { tryk: [olie.gruppe] },
      kamera: { position: [4.4, 6.4, 8.4], mål: [0, -0.2, 0] },
      opdater(t) {
        // Seks sekunder fremad, seks bak: kraven trykker på den ene ring, og dens klodser vipper
        // s går blødt fra bak (−1) til frem (1) og tilbage
        const u = t % 12;
        const s = u < 0.5 ? -1 + 4 * u : u < 6 ? 1 : u < 6.5 ? 1 - 4 * (u - 6) : -1;
        aksel.rotation.x = -t * 2;
        aksel.position.x = mm((s * VIS_SPIL) / 2);
        for (const [k, gr] of klodsGrupper.entries()) {
          const last = k === 0 ? Math.max(0, s) : Math.max(0, -s);
          for (const tilt of gr) tilt.rotation.y = (k === 0 ? 1 : -1) * VIS_VIP * last;
        }
        ankerKrave.x = mm((s * VIS_SPIL) / 2);
        olie.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

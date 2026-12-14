// PEM-elektrolysestak til brint, tegnet efter DLR's undersøgelse af en kommerciel kort stak (Kimmel m.fl., ACS
// Sustainable Chemistry & Engineering 2025): seks celler med et rundt cellefelt på 250 cm², bipolære plader af glat
// titanium, titaniumnet som strømningsfelt, porøse transportlag af ubelagt titanium på begge sider og en membran med
// katalysator (CCM) på cirka 300 µm. Lagenes tykkelse, rammerne, strømsamlerne, isolationspladerne, endepladerne, trækstængerne og
// portene står ikke i artiklen; de er antaget og står i kilde.antaget.
// Stakkens akse ligger langs x (pluspolen og anodesiden til venstre), y er op, og forsiden (z > 0) er skåret væk.
import type * as THREE from 'three';
import { drej, elstrøm, materialer, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra artiklen
const A_CELLE = 25000; // mm²: rundt cellefelt på 250 cm²
const R_AKT = Math.sqrt(A_CELLE / Math.PI); // cellefeltets radius (ca. 89 mm)
const CELLER = 6; // den korte stak
const T_CCM = 0.3; // membranen med katalysator (cirka 300 µm)
// Antaget
const T_BPP = 1.0; // bipolær plade af titanium
const T_NET = 1.0; // titaniumnet (strømningsfelt) på hver side
const T_PTL = 1.0; // sintret titanium på hver side af membranen
const R_RAMME = 120; // rammernes og pladernes yderradius
const R_PORT = 104; // portenes (manifoldernes) radius
const D_PORT = 14;
const T_STROM = 5; // strømsamlere af kobber
const T_ISO = 6; // isolationsplader
const T_ENDE = 30; // endeplader
const R_ENDE = 150;
const STAENGER = 12; // trækstænger
const R_STANG = 6;
const R_STANGKREDS = 136;
const CELLE = T_BPP + T_NET + T_PTL + T_CCM + T_PTL + T_NET; // en celles deling

export const elektrolysestak: Komponent = {
  id: 'elektrolysestak',
  titel: 'Elektrolysestak',
  beskrivelse: 'Stak til PEM-elektrolyse af vand, skåret op. Strømmen går gennem cellerne efter hinanden. I hver celle spaltes vand ved anoden til ilt og brintioner; ionerne går gennem membranen, og ved katoden bliver de til brint. Endepladerne og trækstængerne holder cellerne presset sammen.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'Investigation of the Degradation Phenomena of a Proton Exchange Membrane Electrolyzer Stack by Successive Replacement of Aged Components in Single Cells',
    udgiver: 'Kimmel m.fl., DLR (ACS Sustainable Chemistry & Engineering), åben kopi i DLR\'s bibliotek',
    udgave: '2025, bind 13, s. 4330–4340, doi 10.1021/acssuschemeng.4c07358',
    url: 'https://elib.dlr.de/217750/2/Investigation%20of%20the%20degradation%20phenomena%20of%20a%20proton%20exchange%20membrane%20electrolyzer%20stack%20by.pdf',
    model: 'Kommerciel kort PEM-stak med seks celler og rundt cellefelt (undersøgt af DLR)',
    maal: [
      'Cellefeltets areal og runde form og antallet af celler i den korte stak',
      'Materialerne: bipolære plader af glat titanium, titaniumnet som strømningsfelt, porøse transportlag af ubelagt titanium på begge sider og membranens tykkelse',
      'Lagenes rækkefølge i en celle (artiklens beskrivelse og skitse af en enkelt celle)',
    ],
    antaget: [
      'Pladernes, nettenes og transportlagenes tykkelse',
      'Rammerne, portenes plads og størrelse, strømsamlerne af kobber, isolationspladerne, endepladerne og trækstængerne med tallerkenfjedre',
      'Vandet føres ind forneden og ud med ilten foroven på anodesiden; brinten ud foroven på katodesiden',
      'Farverne viser trykket: brinten på katodesiden er antaget at stå under tryk, mens anodesiden er tæt på omgivelsernes tryk',
    ],
    stykliste: 'Artiklens beskrivelse af stakken og skitsen af en enkelt celle: bipolær plade, net, porøse transportlag og membran med katalysator, mellem endeplader',
    bilag: [],
  },
  dele: [
    { navn: 'Bipolære plader', label: 'es_bpp' },
    { navn: 'Titaniumnet (strømningsfelt)', label: 'es_net' },
    { navn: 'Porøse transportlag', label: 'es_ptl' },
    { navn: 'Membran med katalysator', label: 'es_ccm' },
    { navn: 'Rammer og tætninger', label: 'es_ramme' },
    { navn: 'Strømsamlere', label: 'es_strom' },
    { navn: 'Isolationsplader', label: 'es_iso' },
    { navn: 'Endeplader', label: 'es_ende' },
    { navn: 'Trækstænger med fjedre', label: 'es_staenger' },
    { navn: 'Porte til vand, ilt og brint', label: 'es_porte' },
  ],
  labels: [
    { id: 'es_bpp', lag: 'dele', gruppe: 'Celle', navn: 'Bipolær plade', def: 'En plade af titanium mellem to celler. Den leder strømmen fra den ene celles katode til den næstes anode og holder ilten og brinten adskilt.' },
    { id: 'es_net', lag: 'dele', gruppe: 'Celle', navn: 'Titaniumnet', def: 'Nettet er strømningsfelt: vandet løber gennem det hen over cellen, og gasboblerne føres med ud. Det leder også strømmen.' },
    { id: 'es_ptl', lag: 'dele', gruppe: 'Celle', navn: 'Transportlag', def: 'Porøse lag af ubelagt titanium på begge sider af membranen. Vandet trænger ind til katalysatoren, gassen bobler ud, og strømmen går igennem. Titanium tåler det stærkt oxiderende miljø ved anoden.' },
    { id: 'es_ccm', lag: 'dele', gruppe: 'Celle', navn: 'Membran', def: 'En tynd polymermembran, der kun lader brintioner gå igennem, med katalysator på begge sider: iridium på anodesiden og platin på katodesiden. Her sker reaktionerne.' },
    { id: 'es_ramme', lag: 'dele', gruppe: 'Celle', navn: 'Ramme', def: 'En ramme af plast om hvert cellefelt med tætninger og huller til portene, så vand, ilt og brint kun kommer, hvor de skal.' },
    { id: 'es_strom', lag: 'dele', gruppe: 'Stak', navn: 'Strømsamlere', def: 'Plader i hver ende, typisk af kobber, fører strømmen fra ensretteren ind og ud af stakken.' },
    { id: 'es_iso', lag: 'dele', gruppe: 'Stak', navn: 'Isolationsplader', def: 'Isolerende plader, typisk af plast, adskiller strømsamlerne fra endepladerne, så endepladerne og trækstængerne ikke er spændingsførende.' },
    { id: 'es_ende', lag: 'dele', gruppe: 'Stak', navn: 'Endeplader', def: 'Tykke plader, typisk af stål, i hver ende fordeler trykket fra trækstængerne jævnt over cellerne og bærer portene.' },
    { id: 'es_staenger', lag: 'dele', gruppe: 'Stak', navn: 'Trækstænger', def: 'Stængerne spænder stakken sammen. Fjedre under møtrikkerne holder trykket, når lagene sætter sig eller udvider sig med varmen; for lidt tryk giver høj overgangsmodstand og utætheder.' },
    { id: 'es_porte', lag: 'dele', gruppe: 'Stak', navn: 'Porte', def: 'Kanaler gennem rammerne fordeler vandet til alle celler og samler ilten og brinten. Portene på endepladerne forbinder stakken med anlægget.' },
    { id: 'es_vand', lag: 'tryk', navn: 'Vand ind', def: 'Rent, afsaltet vand ledes ind forneden på anodesiden. Urent vand forgifter membranen og katalysatoren.' },
    { id: 'es_ilt', lag: 'tryk', navn: 'Ilt og vand', def: 'Ilten fra anoden føres ud foroven sammen med det vand, der ikke er spaltet; vandet køler også stakken.' },
    { id: 'es_brint', lag: 'tryk', navn: 'Brint', def: 'Brinten fra katoden samles og føres ud foroven. Den kan produceres under tryk, så den kræver mindre kompression bagefter.' },
    { id: 'es_i', lag: 'strom', navn: 'Stakstrøm', symbol: 'I', enhed: 'A', def: 'Den samme jævnstrøm går gennem alle cellerne efter hinanden. Mængden af brint er proportional med strømmen og antallet af celler.' },
    { id: 'es_u', lag: 'strom', navn: 'Cellespænding', symbol: 'U', enhed: 'V', def: 'Hver celle kræver en spænding over den teoretiske for at spalte vand. Over den termoneutrale spænding bliver overskuddet til varme. Stakkens spænding er summen af cellernes.' },
    { id: 'es_j', lag: 'effekt', navn: 'Strømtæthed', symbol: 'j', enhed: 'A/cm²', def: 'Strømmen pr. areal af cellefeltet. Højere strømtæthed giver mere brint fra samme stak, men højere cellespænding og dermed lavere virkningsgrad.' },
    { id: 'es_eta', lag: 'effekt', navn: 'Virkningsgrad', symbol: 'η', def: 'Brintens energi i forhold til den elektriske energi. Tabene bliver til varme, som skal køles bort med vandet.' },
  ],
  byg(T): Model {
    const m = materialer(T);
    const mm = (x: number) => x / 70; // 1 enhed = 70 mm
    const gruppe = new T.Group();
    const LOD: Kile = [Math.PI / 2, (3 * Math.PI) / 2]; // fjerner forsiden
    const omX = (pkt: [number, number][], mat: THREE.Material, kile: Kile | null = LOD, far: THREE.Object3D = gruppe) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.add(drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, { kile: kile ?? undefined, segmenter: 96 }));
      far.add(g);
      return g;
    };
    const skive = (r0: number, r1: number, x0: number, x1: number, mat: THREE.Material) => omX([[r0, x0], [r1, x0], [r1, x1], [r0, x1]], mat);

    // Lagene fra venstre: endeplade, isolation, strømsamler (+), cellerne, sidste bipolære plade, strømsamler (−), isolation, endeplade
    const L_CELLER = CELLER * CELLE + T_BPP;
    const x0 = -L_CELLER / 2;
    const x1 = L_CELLER / 2;
    const mesh = m.leje;
    const celler: { a: number; b: number }[] = []; // anodens og katodens rum i hver celle (x-intervaller)
    let x = x0;
    for (let i = 0; i < CELLER; i++) {
      skive(0, R_RAMME, x, x + T_BPP, m.staal); // bipolær plade (titanium)
      const xa = x + T_BPP;
      skive(0, R_AKT, xa, xa + T_NET, mesh); // anodens net
      skive(0, R_AKT, xa + T_NET, xa + T_NET + T_PTL, m.keramik); // sintret titanium
      const xm = xa + T_NET + T_PTL;
      skive(0, R_AKT + 6, xm, xm + T_CCM, m.kul); // membranen med katalysator, lidt ind i rammen
      skive(0, R_AKT, xm + T_CCM, xm + T_CCM + T_PTL, m.keramik); // katodens titanium
      skive(0, R_AKT, xm + T_CCM + T_PTL, xm + T_CCM + T_PTL + T_NET, mesh); // katodens net
      skive(R_AKT, R_RAMME, xa, xm, m.plast); // rammen på anodesiden
      skive(R_AKT + 6, R_RAMME, xm, x + CELLE, m.plast); // rammen på katodesiden
      celler.push({ a: xa + T_NET / 2, b: xm + T_CCM + T_PTL + T_NET / 2 });
      x += CELLE;
    }
    skive(0, R_RAMME, x, x + T_BPP, m.staal); // den sidste bipolære plade
    // Strømsamlere med tap, isolationsplader og endeplader
    const xs = [x0 - T_STROM, x1];
    for (const xa of xs) skive(0, R_RAMME, xa, xa + T_STROM, m.kobber);
    for (const s of [-1, 1]) {
      const xa = s < 0 ? x0 - T_STROM : x1 + T_STROM - 0; // ved samlerens yderside
      const tap = new T.Mesh(new T.BoxGeometry(mm(T_STROM), mm(70), mm(40)), m.kobber);
      tap.position.set(mm(xa + (s < 0 ? T_STROM / 2 : -T_STROM / 2)), mm(R_RAMME + 30), -mm(5));
      gruppe.add(tap);
      const hul = new T.Mesh(new T.CylinderGeometry(mm(6), mm(6), mm(T_STROM + 0.4), 16), m.ramme);
      hul.rotation.z = Math.PI / 2;
      hul.position.set(tap.position.x, mm(R_RAMME + 50), -mm(5));
      gruppe.add(hul);
    }
    const xIsoV = x0 - T_STROM - T_ISO;
    const xIsoH = x1 + T_STROM;
    skive(0, R_ENDE - 8, xIsoV, xIsoV + T_ISO, m.pakning);
    skive(0, R_ENDE - 8, xIsoH, xIsoH + T_ISO, m.pakning);
    const xEndeV = xIsoV - T_ENDE;
    const xEndeH = xIsoH + T_ISO;
    skive(0, R_ENDE, xEndeV, xEndeV + T_ENDE, m.hus);
    skive(0, R_ENDE, xEndeH, xEndeH + T_ENDE, m.hus);

    // Trækstængerne med møtrikker og tallerkenfjedre (hele, som på en snittegning); kun dem i den bageste halvdel ses helt
    for (let k = 0; k < STAENGER; k++) {
      const a = ((k + 0.5) * 2 * Math.PI) / STAENGER;
      const y = R_STANGKREDS * Math.cos(a);
      const z = R_STANGKREDS * Math.sin(a);
      if (z > 0) continue; // forsiden er skåret væk
      const g = new T.Group();
      g.position.set(0, mm(y), mm(z));
      gruppe.add(g);
      const l = xEndeH + T_ENDE + 30 - (xEndeV - 30);
      const stang = new T.Mesh(new T.CylinderGeometry(mm(R_STANG), mm(R_STANG), mm(l), 16), m.staal);
      stang.rotation.z = Math.PI / 2;
      stang.position.x = mm((xEndeV - 30 + xEndeH + T_ENDE + 30) / 2);
      g.add(stang);
      for (const [xa, xb] of [[xEndeV - 16, xEndeV], [xEndeH + T_ENDE, xEndeH + T_ENDE + 16]]) {
        const møtrik = new T.Mesh(new T.CylinderGeometry(mm(11), mm(11), mm(xb - xa), 6), m.staal);
        møtrik.rotation.z = Math.PI / 2;
        møtrik.position.x = mm((xa + xb) / 2);
        g.add(møtrik);
      }
      for (let f = 0; f < 3; f++) {
        const fj = new T.Mesh(new T.CylinderGeometry(mm(12), mm(15), mm(2.5), 24), m.fjeder);
        fj.rotation.z = f % 2 === 0 ? Math.PI / 2 : -Math.PI / 2;
        fj.position.x = mm(xEndeV - 16 - 2 - f * 2.6);
        g.add(fj);
      }
    }

    // Portene: kanaler gennem rammer, plader og endeplader (vand ind forneden, ilt og vand ud foroven, brint ud foroven bagved)
    const kanal = (yk: number, zk: number, xa: number, xb: number) => {
      const me = new T.Mesh(new T.CylinderGeometry(mm(D_PORT / 2), mm(D_PORT / 2), mm(xb - xa), 20), m.kappe);
      me.rotation.z = Math.PI / 2;
      me.position.set(mm((xa + xb) / 2), mm(yk), mm(zk));
      gruppe.add(me);
    };
    const PORTE = { vand: [-R_PORT, 0], ilt: [R_PORT, 0], brint: [R_PORT * Math.cos(Math.PI / 4), -R_PORT * Math.sin(Math.PI / 4)] } as const;
    kanal(PORTE.vand[0], PORTE.vand[1] - D_PORT / 2 - 0.1, xEndeV - 40, x1); // vand: fra venstre endeplade gennem cellerne
    kanal(PORTE.ilt[0], PORTE.ilt[1] - D_PORT / 2 - 0.1, xEndeV - 40, x1);
    kanal(PORTE.brint[0], PORTE.brint[1], x0, xEndeH + T_ENDE + 40);
    // Studse på endepladerne
    const studs = (yk: number, zk: number, xa: number, xb: number) => {
      const me = new T.Mesh(new T.CylinderGeometry(mm(12), mm(12), mm(xb - xa), 24), m.bronze); // studse af messing
      me.rotation.z = Math.PI / 2;
      me.position.set(mm((xa + xb) / 2), mm(yk), mm(zk));
      gruppe.add(me);
    };
    studs(PORTE.vand[0], PORTE.vand[1] - D_PORT / 2 - 0.1, xEndeV - 40, xEndeV);
    studs(PORTE.ilt[0], PORTE.ilt[1] - D_PORT / 2 - 0.1, xEndeV - 40, xEndeV);
    studs(PORTE.brint[0], PORTE.brint[1], xEndeH + T_ENDE, xEndeH + T_ENDE + 40);
    // Fødder under endepladerne
    for (const xa of [xEndeV, xEndeH]) {
      const fod = new T.Mesh(new T.BoxGeometry(mm(T_ENDE), mm(40), mm(160)), m.fod);
      fod.position.set(mm(xa + T_ENDE / 2), mm(-R_ENDE - 20 + 25), -mm(40));
      gruppe.add(fod);
    }

    // ---- Strømmen af vand, ilt og brint (laget tryk) ----
    const P = (xa: number, y: number, z: number) => [mm(xa), mm(y), mm(z)] as [number, number, number];
    const zV = 3; // lige foran snittet, så strømmen ses foran lagene
    const vand: [number, number, number][][] = [];
    for (const [i, c] of celler.entries()) {
      if (i % 2 === 1) continue; // vandet i hver anden celle, brinten i de andre, så båndene ikke ligger oven i hinanden
      vand.push([P(xEndeV - 60, PORTE.vand[0], zV), P(xEndeV, PORTE.vand[0], zV), P(c.a, PORTE.vand[0], zV), P(c.a, -R_AKT + 10, zV), P(c.a, 0, zV), P(c.a, R_AKT - 10, zV), P(c.a, PORTE.ilt[0], zV), P(xEndeV, PORTE.ilt[0], zV), P(xEndeV - 60, PORTE.ilt[0], zV)]);
    }
    const strømV = strømbånd(T, vand, { start: TRYKFARVER.lav, slut: TRYKFARVER.lav, radius: mm(2.2), fart: 0.25, antal: 24, opacitet: 0.9 });
    const zB = PORTE.brint[1];
    // Brinten stiger op gennem katodens net foran snittet og samles bagved i brintporten
    const brint: [number, number, number][][] = celler.filter((_, i) => i % 2 === 1).map((c) => [P(c.b, -60, 3), P(c.b, 0, 3), P(c.b, R_AKT - 12, 3), P(c.b, PORTE.brint[0], zB), P(x1, PORTE.brint[0], zB), P(xEndeH + T_ENDE + 70, PORTE.brint[0], zB)]);
    const strømB = strømbånd(T, brint, { start: TRYKFARVER.høj, slut: TRYKFARVER.høj, radius: mm(2.2), fart: 0.25, antal: 18, opacitet: 0.95 });
    gruppe.add(strømV.gruppe, strømB.gruppe);

    // ---- Strømmen gennem stakken (laget strom): fra pluspolens tap ind i stakken og gennem cellerne til minuspolen ----
    const zS = 3;
    // Én sammenhængende vej: ned gennem plustappen og strømsamleren, gennem alle cellerne efter hinanden og op gennem minussiden;
    // to parallelle veje viser, at strømmen fordeler sig over hele cellefeltet
    const ledere: [number, number, number][][] = [[P(x0 - T_STROM / 2, R_RAMME + 60, zS), P(x0 - T_STROM / 2, 40, zS), P(x0, 0, zS), P(x1, 0, zS), P(x1 + T_STROM / 2, 40, zS), P(x1 + T_STROM / 2, R_RAMME + 60, zS)]];
    for (const y of [-60, 60]) ledere.push([P(x0 - T_STROM, y, zS), P(x1 + T_STROM, y, zS)]);
    const strom = elstrøm(T, ledere, { radius: mm(1.6), fart: 0.25, afstand: mm(10) });
    gruppe.add(strom.gruppe);

    const v = (xa: number, y: number, z = 0) => new T.Vector3(mm(xa), mm(y), mm(z)).add(gruppe.position);
    const c2 = celler[2];
    const aS = ((STAENGER - 0.5) * 2 * Math.PI) / STAENGER; // en stang bagved foroven
    return {
      gruppe,
      ankre: {
        es_bpp: v(c2.a - T_NET / 2 - T_BPP / 2, R_RAMME - 10, 0),
        es_net: v(c2.a, 40, 0),
        es_ptl: v(c2.a + T_NET, -30, 0),
        es_ccm: v(c2.b - T_NET / 2 - T_PTL - T_CCM / 2, -70, 0),
        es_ramme: v(celler[3].a, R_AKT + 15, 0),
        es_strom: v(x0 - T_STROM / 2, R_RAMME + 40, 15),
        es_iso: v(xIsoH + T_ISO / 2, -60, 0),
        es_ende: v(xEndeV + T_ENDE / 2, 80, 0),
        es_staenger: v(xEndeH + T_ENDE + 8, R_STANGKREDS * Math.cos(aS), R_STANGKREDS * Math.sin(aS) + 11),
        es_porte: v(xEndeV - 30, PORTE.vand[0] + 12, PORTE.vand[1] - D_PORT / 2),
        es_vand: v(xEndeV - 50, PORTE.vand[0], zV),
        es_ilt: v(xEndeV - 50, PORTE.ilt[0], zV),
        es_brint: v(celler[3].b, -60, 3),
        es_i: v(x0 - T_STROM / 2, 120, zS),
        es_u: v(c2.b, 50, zS),
        es_j: v(celler[1].b - T_NET / 2 - T_PTL - T_CCM / 2, 70, 0),
        es_eta: v(celler[3].a, -R_AKT - 15, 0),
      },
      lagObjekter: { tryk: [strømV.gruppe, strømB.gruppe], strom: [strom.gruppe] },
      kamera: { position: [2.2, 1.8, 10.6], mål: [0, 0.1, -0.2] },
      opdater(t) {
        strømV.opdater(t);
        strømB.opdater(t);
        strom.opdater(t, 1);
      },
      enhedPrMm: mm(1),
    };
  },
};

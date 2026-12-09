// Servoventil (elektrohydraulisk servoventil med to trin) Moog G761, størrelse 04, tegnet efter Moogs katalog
// "G761/761 Series Flow Control Servo Valves" (CDL6642, rev. H, januar 2014): installationstegningen (længden over
// dækslerne, bredden med og uden stik, højden, husets højde og stikkets højde), hulmønstret for monteringsfladen (portene
// P, A, B, T og X, styrestiften og de fire skruer efter ISO 10372), snittegningen med de navngivne dele (viklinger, anker,
// øverste og nederste polsko, bøjerør, prelplade, dyser, tilbageføringsfjeder, spole, bøsning, indløbsdyse og
// forstyringsfilter) og funktionsbeskrivelsen. Boringen, rillerne, kanalerne og momentmotorens indre mål er antaget
// efter snittegningen; huset er vist med flade snitflader, så boringen og kanalerne står som spor i snittet.
// x er spolens akse med x = 0 midt i hulmønstret, y er op med y = 0 ved monteringsfladen, og forsiden (z > 0) er skåret
// væk gennem spolens akse. Portene A og B ligger i snittet, P bag det og T foran det.
import type * as THREE from 'three';
import { drej, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra installationstegningen. Mål i mm.
const L_ALT = 93; // over dækslerne langs spolen
const B_HUS = 81; // bredden uden stik
const B_STIK = 94; // bredden med stik
const H_ALT = 74;
const H_HUS = 37; // husets højde
const Y_STIK = 53.7; // stikkets akse over monteringsfladen
// Fra hulmønstret, regnet fra mønstrets midte: x langs spolen, z på tværs
const D_PORT = 8.15;
const X_A = -11.12;
const X_B = 11.11;
const Z_P = -11.12;
const Z_T = 11.1;
const STIFT: [number, number] = [-9.91, -12.7];
const D_STIFT = 2.57;
const L_STIFT = 2.34;
const SKRUE: [number, number] = [44.45 / 2, 65.07 / 2];
const D_SÆNK = 13.49;
// Antaget efter snittegningen
const L_HUS = 70; // husets længde uden dækslerne
const Y_SP = 18; // spolens akse
const R_BØS = 7; // boringen og bøsningens yderside
const R_SP = 3.5; // spolens kolber og bøsningens inderside
const R_HALS = 2; // spolens halse
const Y_RILLE = 9; // rillernes dybde under og over boringen
const W = 2.5; // halv bredde af riller, vinduer og kolber
const X_PV = -19; // forsyningen fra P til venstre og højre for de styrende kolber
const X_PH = 19;
const L_BØS = 30.5;
const L_SP = 27;
const SLAG = 1; // spolens udsving til hver side, vist større end i virkeligheden
const D_MAX = 0.45; // prelpladens største udsving ved dyserne
const Y_DYSE = 41;
const X_DYSE = 1.2; // dysespidsen fra midten
const Y_SPIDS = 38; // prelpladens nederste ende
const Y_DREJ = 54; // ankeret og prelpladen drejer om bøjerøret her
const Y_BLOK = 52.5; // dyseblokkens top og den nederste polskos underside
const X_ORIFICE = 21; // indløbsdysen i kanalen til hver side

export const servoventil: Komponent = {
  id: 'servoventil',
  titel: 'Servoventil',
  beskrivelse: 'Elektrohydraulisk servoventil med to trin, skåret op gennem spolen og momentmotoren. En lille strøm i viklingerne drejer ankeret og prelpladen en smule, så prelpladen kommer tættere på den ene dyse. Trykforskellen bag dyserne skubber ventilspolen, og tilbageføringsfjederen trækker prelpladen tilbage mod midten, når spolen står i en stilling, der svarer til strømmen. Spolen åbner fra P til den ene port og fra den anden port til tanken.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'G761/761 Series Flow Control Servo Valves, Pilot Operated Flow Control Valve with Analog Interface, Size 04',
    udgiver: 'Moog Inc. (kopi hos en forhandler på cdn.shopify.com; Moogs egne adresser for kataloget giver fejl)',
    udgave: 'CDL6642, Rev. H, January 2014',
    url: 'https://cdn.shopify.com/s/files/1/1469/1506/files/Hydraulic_Valve_Moog_G761_761.pdf',
    model: 'G761, størrelse 04 (ISO 10372-04-04-0-92)',
    maal: [
      'Længden over dækslerne, bredden med og uden stik, højden, husets højde og stikkets højde (installationstegningen)',
      'Portene P, A, B, T og X, styrestiften og de fire skruer med placering og diameter (hulmønstret for monteringsfladen)',
      'Momentmotor med viklinger, anker, polsko og bøjerør, prelplade mellem to dyser, tilbageføringsfjeder, spole i bøsning, indløbsdyser og forstyringsfilter (snittegningen og funktionsbeskrivelsen)',
      'Lukket midterstilling med fire veje, tør momentmotor, intern eller ekstern forstyring og viklinger i serie eller parallelt (tekniske data)',
    ],
    antaget: [
      'Boringen, rillerne, kanalerne, spolens kolber, dyserne, momentmotorens indre mål og filterdækslets placering er antaget efter tegningerne, og forstyringskanalerne er lagt ind i snittet',
      'Porten X og de forreste skruer ligger uden for snittet og er ikke tegnet',
      'Portene P og T ligger uden for snittet: forsyningen fra P går bag snittet og returen til T foran det',
      'Magneten er ikke tegnet, som på producentens snittegning, og spolens og prelpladens udsving er vist større end i virkeligheden',
      'Dækslets og stikkets form er forenklet',
    ],
    stykliste: 'Snittegningen og installationstegningen i kataloget',
  },
  dele: [
    { navn: 'Ventilhus', label: 'sv_hus' },
    { navn: 'Ventilspole', label: 'sv_ventilspole' },
    { navn: 'Bøsning', label: 'sv_boesning' },
    { navn: 'Tilbageføringsfjeder', label: 'sv_tilbagefoering' },
    { navn: 'Endekamre', label: 'sv_endekamre' },
    { navn: 'Porte', label: 'sv_porte' },
    { navn: 'Indløbsdyser', label: 'sv_indloebsdyser' },
    { navn: 'Viklinger', label: 'sv_viklinger' },
    { navn: 'Anker', label: 'sv_anker' },
    { navn: 'Polsko', label: 'sv_polsko' },
    { navn: 'Bøjerør', label: 'sv_boejeroer' },
    { navn: 'Prelplade', label: 'sv_prelplade' },
    { navn: 'Dyser', label: 'sv_dyser' },
  ],
  labels: [
    { id: 'sv_hus', lag: 'dele', gruppe: 'Hovedtrin', navn: 'Ventilhus', def: 'Huset har boringen til bøsningen med en rille for hver port, kanalerne til forstyringen og et filter for forstyringsolien.' },
    { id: 'sv_ventilspole', lag: 'dele', gruppe: 'Hovedtrin', navn: 'Ventilspole', def: 'Spolens kolber dækker åbningerne til A og B i midterstillingen. Flyttes spolen, åbner den fra P til den ene port og fra den anden port til tanken i midten.' },
    { id: 'sv_boesning', lag: 'dele', gruppe: 'Hovedtrin', navn: 'Bøsning', def: 'Spolen løber i en tætpasset bøsning med åbninger ud for rillerne i huset. Åbningernes kanter og kolbernes kanter styrer strømmen.' },
    { id: 'sv_tilbagefoering', lag: 'dele', gruppe: 'Hovedtrin', navn: 'Tilbageføringsfjeder', def: 'En tynd fjeder fra prelpladen ned i et hul midt i spolen. Når spolen flytter sig, bøjer fjederen og trækker prelpladen tilbage mod midten, så spolens stilling svarer til strømmen.' },
    { id: 'sv_endekamre', lag: 'dele', gruppe: 'Hovedtrin', navn: 'Endekamre', def: 'Kamrene ved spolens ender får trykket bag hver sin dyse. Forskellen mellem de to tryk skubber spolen.' },
    { id: 'sv_porte', lag: 'dele', gruppe: 'Hovedtrin', navn: 'Porte', def: 'P er tryk fra pumpen, A og B går til cylinderen eller motoren, og T går til tanken. X bruges, når forstyringen skal have olie udefra. Hulmønstret følger en ISO-standard.' },
    { id: 'sv_indloebsdyser', lag: 'dele', gruppe: 'Hovedtrin', navn: 'Indløbsdyser', def: 'Forstyringsolien kommer fra P gennem et filter og en fast dyse til hver side. Trykket bag den faste dyse afhænger af, hvor tæt prelpladen er på dysen ved den.' },
    { id: 'sv_viklinger', lag: 'dele', gruppe: 'Momentmotor', navn: 'Viklinger', def: 'To viklinger om ankeret, en på hver side af bøjerøret. Strømmen i dem magnetiserer ankeret, så det drejer en smule mellem polskoene. De får strøm gennem et stik på siden af dækslet og kan kobles i serie, parallelt eller hver for sig.' },
    { id: 'sv_anker', lag: 'dele', gruppe: 'Momentmotor', navn: 'Anker', def: 'Ankeret sidder i luftspalterne mellem polskoene og bæres af bøjerøret. Det drejer sammen med prelpladen.' },
    { id: 'sv_polsko', lag: 'dele', gruppe: 'Momentmotor', navn: 'Polsko', def: 'Den øverste og den nederste polsko fører magnetens felt gennem luftspalterne ved ankerets ender. Magneten selv er ikke tegnet.' },
    { id: 'sv_boejeroer', lag: 'dele', gruppe: 'Momentmotor', navn: 'Bøjerør', def: 'Et tyndt rør, som ankeret og prelpladen drejer om. Det adskiller den tørre momentmotor fra olien.' },
    { id: 'sv_prelplade', lag: 'dele', gruppe: 'Momentmotor', navn: 'Prelplade', def: 'Prelpladen går ned mellem de to dyser. Drejer den mod den ene dyse, stiger trykket bag den dyse og falder bag den anden.' },
    { id: 'sv_dyser', lag: 'dele', gruppe: 'Momentmotor', navn: 'Dyser', def: 'To dyser står over for hinanden med prelpladen imellem. Jo tættere prelpladen er på en dyse, jo mere struper den, og olien fra dyserne løber til tanken.' },
    { id: 'sv_trykolie', lag: 'tryk', navn: 'Trykolie', def: 'Olien fra pumpen kommer ind i P og går gennem åbningen ved spolens kolbe ud i A eller B.' },
    { id: 'sv_returolie', lag: 'tryk', navn: 'Returolie', def: 'Olien fra den anden side af cylinderen kommer tilbage i B eller A og går gennem spolens midte til tanken.' },
    { id: 'sv_styreolie', lag: 'tryk', navn: 'Styreolie', def: 'En lille strøm fra P gennem indløbsdyserne og ud af dyserne. Trykket mellem indløbsdysen og dysen på hver side virker på spolens ende.' },
    { id: 'sv_signal', lag: 'effekt', navn: 'Styrestrøm', symbol: 'I', enhed: 'mA', def: 'Strømmen i viklingerne bestemmer, hvor langt spolen flytter sig, og dermed åbningen.' },
    { id: 'sv_flow', lag: 'effekt', navn: 'Volumenstrøm', symbol: 'q_V', enhed: 'l/min', def: 'Ved fast trykfald over kanterne vokser strømmen med spolens udsving. Ved et andet trykfald følger den kvadratroden af trykfaldet.' },
    { id: 'sv_respons', lag: 'effekt', navn: 'Responstid', symbol: 't', enhed: 'ms', def: 'Tiden, ventilen bruger på at flytte spolen fra midten til fuldt udsving. Databladet giver den for hver størrelse, og de største ventiler er langsomst.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 15; // 1 enhed = 15 mm
    const std = (farve: number, metal = 0.5, ru = 0.45) => new T.MeshStandardMaterial({ color: farve, metalness: metal, roughness: ru, side: T.DoubleSide });
    const hus = std(0x9aa5b0, 0.4, 0.5);
    const husMørk = std(0x6c757f, 0.4, 0.55);
    const stål = std(0xc9cfd6, 0.6, 0.3);
    const bøsMat = std(0xb3bcc6, 0.6, 0.35);
    const jern = std(0x5b6168, 0.5, 0.45);
    const kobber = std(0xb8733e, 0.6, 0.4);
    const messing = std(0xc9a84e, 0.7, 0.35);
    const kappe = std(0x2f3338, 0.3, 0.55);
    const mørk = std(0x1e2024, 0.1, 0.7);
    const gruppe = new T.Group();
    const form = (pkt: [number, number][]) => new T.Shape(pkt.map(([x, y]) => new T.Vector2(mm(x), mm(y))));
    const plade = (pkt: [number, number][], z0: number, z1: number, mat: THREE.Material) => {
      for (const s of [1, -1]) {
        const p2 = pkt.map(([x, y]) => [s * x, y] as [number, number]);
        const geo = new T.ExtrudeGeometry(form(s > 0 ? p2 : p2.reverse()), { depth: mm(z1 - z0), bevelEnabled: false });
        geo.translate(0, 0, mm(z0));
        gruppe.add(new T.Mesh(geo, mat));
      }
    };
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), mat);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      far.add(me);
      return me;
    };
    const SNIT: Kile = [Math.PI / 2, (3 * Math.PI) / 2];
    const xAkse = (y: number) => {
      const a = new T.Group();
      a.rotation.y = Math.PI / 2;
      a.position.y = mm(y);
      gruppe.add(a);
      return a;
    };
    const dr = (far: THREE.Object3D, pkt: [number, number][], mat: THREE.Material, kile: Kile = SNIT) =>
      far.add(drej(T, pkt.map(([a, r]) => [mm(r), mm(a)] as [number, number]), mat, { kile, segmenter: 48 }));
    const ring = (far: THREE.Object3D, a0: number, a1: number, r0: number, r1: number, mat: THREE.Material, kile: Kile = SNIT) =>
      dr(far, [[a0, r0], [a0, r1], [a1, r1], [a1, r0]], mat, kile);

    // Huset: snitplader foran boringens midte (spejlet om x = 0) og en hel bagdel bag dem
    const yb = Y_SP - R_BØS;
    const yt = Y_SP + R_BØS;
    const yr = Y_SP - Y_RILLE;
    const yr2 = Y_SP + Y_RILLE;
    const hx = L_HUS / 2;
    // Under boringen: kanalerne til A og B går ned til monteringsfladen
    plade([[-hx, 0], [X_A - W, 0], [X_A - W, yb], [X_PV + W, yb], [X_PV + W, yr], [X_PV - W, yr], [X_PV - W, yb], [-hx, yb]], -Y_RILLE, 0, hus);
    plade([[X_A + W, 0], [0, 0], [0, yr], [-W, yr], [-W, yb], [X_A + W, yb]], -Y_RILLE, 0, hus);
    // Over boringen: hullet til fjederen i midten, kanalen fra endekammeret over indløbsdysen til dysen
    plade([[1.5, H_HUS], [1.5, yr2], [W, yr2], [W, yt], [X_B - W, yt], [X_B - W, yr2], [X_B + W, yr2], [X_B + W, yt], [X_PH - W, yt], [X_PH - W, yr2], [X_PH + W, yr2], [X_PH + W, yt], [31.5, yt], [31.5, 32], [X_ORIFICE + 0.5, 32], [X_ORIFICE + 0.5, 29], [X_ORIFICE - 0.5, 29], [X_ORIFICE - 0.5, 32], [8, 32], [8, H_HUS]], -Y_RILLE, 0, hus);
    plade([[33.5, yt], [hx, yt], [hx, H_HUS], [10, H_HUS], [10, 34], [33.5, 34]], -Y_RILLE, 0, hus);
    kasse(-hx, hx, 0, H_HUS, -B_HUS / 2, -Y_RILLE, husMørk);
    // Dækslerne for enderne og forstyringsfilterets dæksel på siden
    const hl = L_ALT / 2;
    for (const s of [1, -1]) kasse(Math.min(s * hx, s * hl), Math.max(s * hx, s * hl), 3, H_HUS - 1, -31.5, 0, hus);
    const filter = new T.Mesh(new T.CylinderGeometry(mm(12), mm(12), mm(3), 32), husMørk);
    filter.rotation.x = Math.PI / 2;
    filter.position.set(0, mm(19.5), mm(-B_HUS / 2 - 1.5));
    gruppe.add(filter);
    // Skruerne i de bageste sænkninger og styrestiften under monteringsfladen
    for (const s of [1, -1]) {
      for (const [r, h, mat] of [[D_SÆNK / 2, 0.02, mørk], [D_SÆNK / 2 - 0.8, 0.04, stål], [2.5, 0.06, mørk]] as [number, number, THREE.Material][]) {
        const c = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), mm(0.1), 24), mat);
        c.position.set(mm(s * SKRUE[0]), mm(H_HUS + h), mm(-SKRUE[1]));
        gruppe.add(c);
      }
    }
    const stift = new T.Mesh(new T.CylinderGeometry(mm(D_STIFT / 2), mm(D_STIFT / 2), mm(L_STIFT), 12), stål);
    stift.position.set(mm(STIFT[0]), mm(-L_STIFT / 2), mm(STIFT[1]));
    gruppe.add(stift);
    // Bøsningen med vinduer ud for rillerne: forneden til P, A og B, foroven og forneden i midten til fjederen og T
    const spAkse = xAkse(Y_SP);
    const v = 0.9;
    const kanter = [-L_BØS, X_PV - W, X_PV + W, X_A - W, X_A + W, -W, W, X_B - W, X_B + W, X_PH - W, X_PH + W, L_BØS];
    for (let i = 0; i < kanter.length - 1; i++) {
      const vindue = i % 2 === 1;
      const midt = i === 5;
      const kile: Kile = !vindue ? SNIT : midt ? [Math.PI / 2 - v, (3 * Math.PI) / 2 + v] : [Math.PI / 2, (3 * Math.PI) / 2 + v];
      ring(spAkse, kanter[i], kanter[i + 1], R_SP, R_BØS, bøsMat, kile);
    }
    // Spolen (flytter sig langs x) og kuglen på fjederens ende, der sidder i hullet midt i spolen
    const spG = new T.Group();
    spAkse.add(spG);
    const rk = R_SP - 0.1; // kolberne lidt mindre end bøsningens boring
    dr(spG, [[-L_SP, 0], [-L_SP, rk], [X_PV - W, rk], [X_PV - W, R_HALS], [X_A - W, R_HALS], [X_A - W, rk], [X_A + W, rk], [X_A + W, R_HALS], [X_B - W, R_HALS], [X_B - W, rk], [X_B + W, rk], [X_B + W, R_HALS], [X_PH + W, R_HALS], [X_PH + W, rk], [L_SP, rk], [L_SP, 0]], stål);
    const kugle = new T.Mesh(new T.SphereGeometry(mm(1), 16, 12), stål);
    gruppe.add(kugle);

    // Dyseblokken oven på huset med rummet til prelpladen, dyseboringerne og kanalerne
    plade([[4, H_HUS], [8, H_HUS], [8, Y_DYSE - 1.6], [4, Y_DYSE - 1.6]], -4, 0, hus);
    plade([[10, H_HUS], [14, H_HUS], [14, Y_BLOK], [2.5, Y_BLOK], [2.5, 44], [4, 44], [4, Y_DYSE + 1.6], [10, Y_DYSE + 1.6]], -4, 0, hus);
    kasse(-14, 14, H_HUS, Y_BLOK, -14, -4, husMørk);
    const dyseAkse = xAkse(Y_DYSE);
    for (const s of [1, -1]) {
      const pkt: [number, number][] = [[X_DYSE, 0.35], [X_DYSE, 0.9], [3, 1.6], [9, 1.6], [9, 0.35]];
      dr(dyseAkse, pkt.map(([a, r]) => [s * a, r] as [number, number]), messing);
    }
    // Bøjerøret fra dyseblokken op til ankeret
    const bøjAkse = new T.Group();
    bøjAkse.rotation.x = -Math.PI / 2;
    gruppe.add(bøjAkse);
    ring(bøjAkse, 44, Y_DREJ + 5, 2.2, 2.5, stål, [Math.PI, 2 * Math.PI]);
    // Ankeret og prelpladen drejer om bøjerøret
    const armG = new T.Group();
    armG.position.y = mm(Y_DREJ);
    gruppe.add(armG);
    kasse(-20, 20, 5, 8, -3, 0, jern, armG);
    kasse(-0.6, 0.6, Y_SPIDS - Y_DREJ, 5, -2, 0, stål, armG);
    // Polskoene med luftspalter ved ankerets ender og viklingerne om ankeret
    kasse(-24, 24, 65.5, 68.5, -10, 0, jern);
    kasse(-24, -2.6, Y_BLOK, 55.5, -10, 0, jern);
    kasse(2.6, 24, Y_BLOK, 55.5, -10, 0, jern);
    for (const s of [1, -1]) {
      kasse(s > 0 ? 16 : -24, s > 0 ? 24 : -16, 63, 65.5, -10, 0, jern);
      kasse(s > 0 ? 16 : -24, s > 0 ? 24 : -16, 55.5, 58, -10, 0, jern);
      const [a, b] = s > 0 ? [5, 14] : [-14, -5];
      kasse(a, b, 62.5, 64.5, -7, 0, kobber);
      kasse(a, b, 56.5, 58.5, -7, 0, kobber);
      kasse(a, b, 58.5, 62.5, -7, -3.5, kobber);
    }
    // Tilbageføringsfjederen fra prelpladens ende ned til kuglen i spolen
    const tråd = new T.Mesh(new T.CylinderGeometry(mm(0.35), mm(0.35), 1, 8), stål);
    gruppe.add(tråd);
    // Dækslet over momentmotoren og stikket på siden
    kasse(-27.5, 27.5, H_ALT - 2.5, H_ALT, -25, 0, kappe);
    for (const s of [1, -1]) kasse(s > 0 ? 25 : -27.5, s > 0 ? 27.5 : -25, H_HUS, H_ALT - 2.5, -25, 0, kappe);
    kasse(-25, 25, H_HUS, H_ALT - 2.5, -25, -22.5, kappe);
    kasse(-12, 12, Y_STIK - 12, Y_STIK + 12, -28, -25, kappe);
    const stik = new T.Mesh(new T.CylinderGeometry(mm(10), mm(10), mm(B_STIK - B_HUS / 2 - 28), 32), mørk);
    stik.rotation.x = Math.PI / 2;
    stik.position.set(0, mm(Y_STIK), mm(-(28 + B_STIK - B_HUS / 2) / 2));
    gruppe.add(stik);

    // Strømmene (laget "tryk"): i snittet foran snitfladen, forsyningen fra P bag huset og returen til T foran
    const zb = 2.5;
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z ?? zb)] as [number, number, number]);
    const bånd = (pkt: number[][], start: number, slut: number, midt?: number, r = 1.4) =>
      strømbånd(T, [P(pkt)], { start, midt, slut, radius: mm(r), fart: 0.25, antal: 6, opacitet: 0.9 });
    const yh = Y_SP - 2.7;
    const fraP = [[0, -22, Z_P], [0, -1, Z_P]];
    const tilT = [[0, yr], [0, 5, 6], [0, -1, Z_T], [0, -22, Z_T]];
    const aV = X_A - W + 0.5; // A-vinduets yderste del, som åbner mod P, når spolen går mod +x
    const aI = X_A + W - 0.5; // og den inderste, som åbner mod midten, når den går mod -x
    const bI = X_B - W + 0.5;
    const bY = X_B + W - 0.5;
    const pA = bånd([...fraP, [X_PV, 4, -7], [X_PV, yr + 0.5], [X_PV, yh], [aV, yh], [aV, yr], [X_A, yr - 2], [X_A, -22]], TRYKFARVER.høj, TRYKFARVER.midt);
    const bT = bånd([[X_B, -22], [X_B, yr - 2], [bI, yr], [bI, yh], [1, yh], ...tilT], TRYKFARVER.midt, TRYKFARVER.lav);
    const pB = bånd([...fraP, [X_PH, 4, -7], [X_PH, yr + 0.5], [X_PH, yh], [bY, yh], [bY, yr], [X_B, yr - 2], [X_B, -22]], TRYKFARVER.høj, TRYKFARVER.midt);
    const aT = bånd([[X_A, -22], [X_A, yr - 2], [aI, yr], [aI, yh], [-1, yh], ...tilT], TRYKFARVER.midt, TRYKFARVER.lav);
    const styre = [1, -1].map((s) =>
      bånd([...fraP, [s * X_ORIFICE, 24, -6], [s * X_ORIFICE, 29.5], [s * X_ORIFICE, 33], [s * 9, 33], [s * 9, Y_DYSE], [s * (X_DYSE + 0.2), Y_DYSE], [s * 1.0, Y_SPIDS + 0.5], [s * 1.0, yr2 + 2], [s * 1.0, Y_SP + 3]], TRYKFARVER.høj, TRYKFARVER.lav, TRYKFARVER.midt, 0.7),
    );
    const ende = [1, -1].map((s) => bånd([[s * X_ORIFICE, 33], [s * 32.5, 33], [s * 32.5, yt + 1], [s * 31, Y_SP]], TRYKFARVER.midt, TRYKFARVER.midt, undefined, 0.9));
    const alle = [pA, bT, pB, aT, ...styre, ...ende];
    const strømLag = new T.Group();
    for (const b of alle) strømLag.add(b.gruppe);
    gruppe.add(strømLag);

    const L_PREL = Y_DREJ - Y_SPIDS;
    const top = new T.Vector3();
    const bund = new T.Vector3();
    const stil = (t: number) => {
      // Signalet drejer prelpladen, trykforskellen flytter spolen, og fjederen fører prelpladen tilbage mod midten
      const u = Math.sin(0.6 * t);
      const s = -SLAG * Math.sin(0.6 * t - 0.4);
      const d = D_MAX * Math.cos(0.6 * t - 0.4); // mod højre dyse, mens spolen skubbes mod venstre
      spG.position.z = mm(s);
      kugle.position.set(mm(s), mm(Y_SP + 1.2), 0);
      const α = Math.asin(d / L_PREL);
      armG.rotation.z = α;
      top.set(mm(L_PREL * Math.sin(α)), mm(Y_DREJ - L_PREL * Math.cos(α)), 0);
      bund.set(mm(s), mm(Y_SP + 1.2), 0);
      tråd.position.copy(top).add(bund).multiplyScalar(0.5);
      tråd.scale.y = top.distanceTo(bund);
      tråd.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), top.clone().sub(bund).normalize());
      kobber.emissive.setHex(0xff7a1a).multiplyScalar(Math.abs(u) * 0.6);
      pA.gruppe.visible = bT.gruppe.visible = s > 0.25 * SLAG;
      pB.gruppe.visible = aT.gruppe.visible = s < -0.25 * SLAG;
      ende[0].gruppe.visible = d > 0.15 * D_MAX;
      ende[1].gruppe.visible = d < -0.15 * D_MAX;
    };
    stil(0);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        sv_hus: p(-27, 29),
        sv_ventilspole: p(X_A, Y_SP + R_SP),
        sv_boesning: p(-26, Y_SP + R_BØS - 1),
        sv_tilbagefoering: p(0, 31),
        sv_endekamre: p(-31, Y_SP),
        sv_porte: p(X_A, 0),
        sv_indloebsdyser: p(-X_ORIFICE, 30.5),
        sv_viklinger: p(-9.5, 64.5),
        sv_anker: p(18, Y_DREJ + 8),
        sv_polsko: p(-20, 68.5),
        sv_boejeroer: p(2.5, 50),
        sv_prelplade: p(0.6, Y_SPIDS + 3),
        sv_dyser: p(6, Y_DYSE + 1.6),
        sv_trykolie: p(X_PH, yh, zb),
        sv_returolie: p(0, -12, Z_T),
        sv_styreolie: p(-20, 33, zb),
        sv_signal: p(12, H_ALT),
        sv_flow: p(X_B, -15, zb),
        sv_respons: p(-12, H_ALT),
      },
      lagObjekter: { tryk: [strømLag] },
      kamera: { position: [2.4, 3.6, 10.8], mål: [0, 1.7, -0.4] },
      opdater(t) {
        stil(t);
        for (const b of alle) b.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        P: { punkt: p(0, 0, Z_P), retning: new T.Vector3(0, -1, 0), dn: D_PORT },
        A: { punkt: p(X_A, 0), retning: new T.Vector3(0, -1, 0), dn: D_PORT },
        B: { punkt: p(X_B, 0), retning: new T.Vector3(0, -1, 0), dn: D_PORT },
        T: { punkt: p(0, 0, Z_T), retning: new T.Vector3(0, -1, 0), dn: D_PORT },
      },
    };
  },
};

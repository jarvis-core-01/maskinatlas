// Jævnstrømsmotor (DC-motor) med fire poler og vendepoler, ABB DMI 180B. De ydre mål er fra ABB's katalog "DC motors
// type DMI" (01-2011): målskitsen for DMI 180B (s. 72: akselhøjde, længder, fodhuller, akselende med kile, den
// firkantede ramme og klemkassen) og beskrivelsen af konstruktionen (s. 14–19: blikpakket ramme med hovedpoler og
// vendepoler, ingen kompensationsvikling i størrelse 180, blikpakket anker med kølekanaler, kommutator i N-enden,
// børstebro på en isoleret ring med fjederbelastede tryktunger, lejeskjolde af støbejern). Kataloget har ikke et snit
// med mål, så polerne, ankeret og kommutatoren er tegnet efter den almindelige opbygning; det står i kilde.antaget.
// x går fra akselenden (drivenden, D) mod N-enden, y op og z på tværs; akslen ligger i akselhøjden. Den øverste
// forreste fjerdedel (z > 0 og over akslen) er skåret væk. Ankeret og kommutatoren drejer.
import type * as THREE from 'three';
import { drej, kugleleje, materialer, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra målskitsen (DMI 180B). Mål i mm.
const Y_A = 180; // akselhøjden
const L_TOT = 905; // fra akselenden til N-enden
const L_TAP = 140; // akselenden
const X_FOD = [L_TAP + 121, L_TAP + 121 + 508]; // fodhullerne
const FOD_B = 279; // fodhullernes afstand på tværs
const B_FOD = 360; // fødderne over alt
const RAMME = 338; // den firkantede ramme
const D_AKSEL = 60;
const L_KILE = 80; // kilens længde på akselenden
const B_KILE = 18;
const Y_KLEMKASSE = 539; // klemkassens top over gulvet
const L_KLEMKASSE = 192;
// Målt på målskitsen
const X_STATOR = [353, 643]; // statorens blikpakke (mellem D-endens luftsprækker og børsterummet)

// Antaget: poler, anker og kommutator
const R_ÅG = 140; // ågets indre radius
const R_ANKER = 110; // ankerets radius
const SPOR = 36; // ankerets riller
const R_KOMM = 85; // kommutatorens radius
const X_KOMM = [690, 790];
const LAMELLER = 40;
const VÆG = 12;

export const dcmotor: Komponent = {
  id: 'dcmotor',
  titel: 'Jævnstrømsmotor',
  beskrivelse: 'Jævnstrømsmotor skåret op: feltviklingerne på hovedpolerne laver magnetfeltet, og strømmen i ankerets vikling går ind og ud gennem kulbørster på kommutatoren, som vender strømmen i hver spole, når den passerer en vendepol. Ankeret og kommutatoren drejer.',
  fag: 'Elektriske maskiner',
  kilde: {
    titel: 'DC motors type DMI (catalogue)',
    udgiver: 'ABB Motors and Generators',
    udgave: '01-2011',
    url: 'https://library.e.abb.com/public/2fab834b53a447caa026c37bf000106c/DC_motors_DMI_catalog_low%20res.pdf',
    model: 'DMI 180B, fire poler med vendepoler, uden kompensationsvikling',
    maal: [
      'Akselhøjden, længden fra akselenden til N-enden, akselendens længde og fodhullernes placering (målskitsen)',
      'Fødderne og fodhullernes afstand på tværs, den firkantede ramme og klemkassens højde og længde',
      'Akselendens diameter og kilens bredde og længde',
      'Konstruktionen: blikpakket ramme med hovedpoler og vendepoler, ingen kompensationsvikling, blikpakket anker, kommutator i N-enden, børstebro på en isoleret ring med fjederbelastede tryktunger og lejeskjolde af støbejern',
    ],
    antaget: [
      'Kataloget har ikke et snit med mål: polernes form, ankerets diameter og riller, viklingerne, kommutatoren og børsteholderne er tegnet efter den almindelige opbygning af en firepolet jævnstrømsmaskine',
      'Hovedpolerne sidder i rammens hjørner og vendepolerne midt imellem; børsterne står ud for hovedpolerne',
      'Den påbyggede blæser og akselgiveren i N-enden er ikke tegnet',
      'Lejerne er tegnet som kuglelejer i begge ender',
    ],
    stykliste: 'Katalogets beskrivelse af konstruktionen; delene efter den almindelige opbygning',
  },
  dele: [
    { navn: 'Ramme (åg) af blik', label: 'dc_aag' },
    { navn: 'Hovedpoler med feltvikling', label: 'dc_hovedpol' },
    { navn: 'Vendepoler med vikling', label: 'dc_vendepol' },
    { navn: 'Anker med vikling', label: 'dc_anker' },
    { navn: 'Kommutator', label: 'dc_kommutator' },
    { navn: 'Børster og børsteholdere', label: 'dc_boerster' },
    { navn: 'Børstebro på isoleret ring', label: 'dc_bro' },
    { navn: 'Aksel med kile', label: 'dc_aksel' },
    { navn: 'Lejer og lejeskjolde', label: 'dc_lejer' },
    { navn: 'Klemkasse', label: 'dc_klemkasse' },
    { navn: 'Luftsprækker', label: 'dc_luft' },
    { navn: 'Fødder', label: 'dc_fod' },
  ],
  labels: [
    { id: 'dc_aag', lag: 'dele', gruppe: 'Stator og anker', navn: 'Åg', def: 'Den firkantede ramme er lavet af blik ligesom polerne, så magnetfeltet kan følge hurtige ændringer i strømmen fra omformeren.' },
    { id: 'dc_hovedpol', lag: 'dele', gruppe: 'Stator og anker', navn: 'Hovedpol', def: 'Feltviklingen om hovedpolen laver motorens magnetfelt. Svækkes feltet, stiger omdrejningstallet; det kaldes feltsvækning.' },
    { id: 'dc_vendepol', lag: 'dele', gruppe: 'Stator og anker', navn: 'Vendepol', def: 'Den smalle pol mellem hovedpolerne har en vikling i serie med ankeret. Den hjælper strømmen med at vende i spolen under børsten, så der ikke gnistres.' },
    { id: 'dc_anker', lag: 'dele', gruppe: 'Stator og anker', navn: 'Anker', def: 'Ankeret er en blikpakke med viklingen lagt i riller. Strømmen i viklingen og feltet fra hovedpolerne giver drejningsmomentet.' },
    { id: 'dc_kommutator', lag: 'dele', gruppe: 'Stator og anker', navn: 'Kommutator', def: 'Lameller af kobber isoleret fra hinanden. Hver lamel er forbundet til ankerviklingen, og kommutatoren vender strømmen i spolerne, så momentet altid virker samme vej.' },
    { id: 'dc_boerster', lag: 'dele', gruppe: 'Stator og anker', navn: 'Børster', def: 'Kulbørsterne fører strømmen til kommutatoren og trykkes ind mod den af fjedrende tunger. De slides og skal efterses og skiftes.' },
    { id: 'dc_bro', lag: 'dele', gruppe: 'Stator og anker', navn: 'Børstebro', def: 'Børsteholderne sidder på en ring af glasfiberforstærket plast, der isolerer dem fra lejeskjoldet. Ringen kan drejes, når børsterne skal skiftes.' },
    { id: 'dc_aksel', lag: 'dele', gruppe: 'Stator og anker', navn: 'Aksel', def: 'Ankerpakken er presset på akslen. Akselenden i drivenden har en kile til koblingen.' },
    { id: 'dc_lejer', lag: 'dele', gruppe: 'Hus og tilslutning', navn: 'Lejer', def: 'Et leje i hvert lejeskjold af støbejern. Skjoldene holder ankeret centreret, så luftspalten er lige stor hele vejen rundt.' },
    { id: 'dc_klemkasse', lag: 'dele', gruppe: 'Hus og tilslutning', navn: 'Klemkasse', def: 'Her tilsluttes ankerkredsen og feltkredsen hver for sig. Ankerstrømmen kommer normalt fra en tyristor- eller transistoromformer.' },
    { id: 'dc_luft', lag: 'dele', gruppe: 'Hus og tilslutning', navn: 'Luftsprækker', def: 'Køleluften blæses ind foroven i N-enden, går gennem motoren og kanalerne i ankeret og ud gennem sprækkerne i D-enden.' },
    { id: 'dc_fod', lag: 'dele', gruppe: 'Hus og tilslutning', navn: 'Fødder', def: 'Motoren boltes til fundamentet gennem hullerne i fødderne og rettes op efter den maskine, den driver.' },
    { id: 'dc_ankerstroem', lag: 'tryk', navn: 'Ankerstrøm', def: 'Strømmen går fra klemkassen til den ene børste, gennem ankerviklingen og ud ved den næste børste. Momentet er proportionalt med ankerstrømmen gange feltet.' },
    { id: 'dc_feltstroem', lag: 'tryk', navn: 'Feltstrøm', def: 'Feltviklingerne får deres egen strøm. Omdrejningstallet styres med ankerspændingen op til mærkeomdrejningstallet og derover med feltsvækning.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 250; // 1 enhed = 250 mm
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0), new T.Plane(new T.Vector3(0, -1, 0), mm(Y_A))];
    const m = materialer(T, { x: snit, z: snit, kryds: true });
    const KILE: Kile = [Math.PI / 2, Math.PI]; // fjerner z > 0 og y over akslen om en akse langs x
    const gruppe = new T.Group();
    const motor = new T.Group(); // akslen i y = 0 inde i gruppen
    motor.position.y = mm(Y_A);
    gruppe.add(motor);
    const a = new T.Group();
    a.rotation.y = Math.PI / 2; // lokal z → verdens x; lokal x → verdens −z
    motor.add(a);
    const dr = (pkt: [number, number][], mat: THREE.Material) => a.add(drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, { kile: KILE }));
    // Form i (−z, y) trukket langs x fra x0 til x1 i gruppen mål (a eller den drejende gruppe)
    const langsX = (f: THREE.Shape, x0: number, x1: number, mat: THREE.Material, mål: THREE.Object3D = a) => {
      const g = new T.ExtrudeGeometry(f, { depth: mm(x1 - x0), bevelEnabled: false, curveSegments: 24 });
      g.translate(0, 0, mm(x0));
      const me = new T.Mesh(g, mat);
      mål.add(me);
      return me;
    };
    const polygon = (pkt: [number, number][]) => {
      const f = new T.Shape();
      pkt.forEach(([u, v], i) => (i ? f.lineTo(mm(u), mm(v)) : f.moveTo(mm(u), mm(v))));
      f.closePath();
      return f;
    };
    // Punkter i polens eget system (radialt r, tangentialt t) drejet til vinklen v (fra +y mod −z i formens plan)
    const drejPkt = (pkt: [number, number][], v: number) => pkt.map(([r, t]) => [r * Math.sin(v) + t * Math.cos(v), r * Math.cos(v) - t * Math.sin(v)] as [number, number]);
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material, mål: THREE.Object3D = gruppe) => {
      const g = new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0));
      g.translate(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      const me = new T.Mesh(g, mat);
      mål.add(me);
      return me;
    };

    const hus = m.hus.clone();
    hus.color.setHex(0x7d8894);
    const blik = m.staalSnit.clone();
    blik.color.setHex(0x5f6672);
    const kobber = m.bronze.clone();
    kobber.color.setHex(0xb87333);
    const kul = m.kul.clone();
    kul.color.setHex(0x2a2c30);
    const glasfiber = m.plast.clone();
    glasfiber.color.setHex(0x8a6a3a);
    const h = RAMME / 2;

    // Rammen: firkantet rør fra D-enden til N-enden; statorens del er af blik, resten af støbejern
    const rør = (y: number, ind: number) => {
      const f = polygon([[-y, -y], [y, -y], [y, y], [-y, y]]);
      f.holes.push(polygon([[-ind, -ind], [-ind, ind], [ind, ind], [ind, -ind]]));
      return f;
    };
    langsX(rør(h, h - VÆG), L_TAP + 35, X_STATOR[0], hus);
    langsX(rør(h, h - VÆG), X_STATOR[1], L_TOT - 19, hus);
    // Statorens blikpakke: firkantet udvendig, rund indvendig
    const åg = polygon([[-h, -h], [h, -h], [h, h], [-h, h]]);
    åg.holes.push(new T.Path().absarc(0, 0, mm(R_ÅG), 0, 2 * Math.PI, true));
    langsX(åg, X_STATOR[0], X_STATOR[1], blik);
    // Hovedpoler i hjørnerne og vendepoler midt imellem, med viklinger
    const pol = (v: number, bKrop: number, rSko: number, vSko: number, viklB: number, viklT: number) => {
      const sko: [number, number][] = [];
      const n = 8;
      for (let i = 0; i <= n; i++) {
        const w = -vSko + (2 * vSko * i) / n;
        sko.push([rSko * Math.cos(w), rSko * Math.sin(w)]);
      }
      // Fra åget ned langs polkroppen, ud til poltoppens spids, langs poltoppen og tilbage op langs kroppen
      const tSko = rSko * Math.sin(vSko);
      const krop: [number, number][] = [[R_ÅG + 4, bKrop / 2], [rSko + 10, bKrop / 2], [rSko + 10, tSko], ...[...sko].reverse(), [rSko + 10, -tSko], [rSko + 10, -bKrop / 2], [R_ÅG + 4, -bKrop / 2]];
      langsX(polygon(drejPkt(krop, v)), X_STATOR[0], X_STATOR[1], blik);
      // Viklingen: to sider langs polkroppen og to ender uden for blikpakken
      for (const s of [1, -1]) {
        // Den ydre kant følger ågets runde boring, så viklingens hjørner ikke går ind i blikket
        const ydre: [number, number][] = [0, 1, 2, 3, 4].map((k) => {
          const t = bKrop / 2 + (viklB * k) / 4;
          return [Math.sqrt(R_ÅG * R_ÅG - t * t) - 0.5, s * t] as [number, number];
        });
        const side: [number, number][] = [...ydre, [R_ÅG - viklT, s * (bKrop / 2 + viklB)], [R_ÅG - viklT, s * (bKrop / 2)]];
        langsX(polygon(drejPkt(s > 0 ? side : [...side].reverse(), v)), X_STATOR[0] - 22, X_STATOR[1] + 22, kobber);
      }
      for (const [x0, x1] of [[X_STATOR[0] - 22, X_STATOR[0]], [X_STATOR[1], X_STATOR[1] + 22]]) {
        langsX(polygon(drejPkt([[R_ÅG, -bKrop / 2], [R_ÅG, bKrop / 2], [R_ÅG - viklT, bKrop / 2], [R_ÅG - viklT, -bKrop / 2]], v)), x0, x1, kobber);
      }
    };
    for (let i = 0; i < 4; i++) pol(Math.PI / 4 + (i * Math.PI) / 2, 70, R_ANKER + 3, 0.5, 16, 16); // hovedpoler
    for (let i = 0; i < 4; i++) pol((i * Math.PI) / 2, 26, R_ANKER + 4, 0.17, 9, 14); // vendepoler

    // Akslen (rund, står stille på tegningen) og lejerne
    dr([[0.01, 0], [D_AKSEL / 2, 0], [D_AKSEL / 2, L_TAP + 20], [37, L_TAP + 30], [37, X_KOMM[1] + 40], [30, X_KOMM[1] + 50], [30, L_TOT - 5], [0.01, L_TOT - 5]], m.staalSnit);
    const lejer = [L_TAP + 50, L_TOT - 35].map((x, i) => {
      const l = kugleleje(T, m, { d: mm(i ? 60 : 74), D: mm(i ? 110 : 130), B: mm(i ? 22 : 25), zMidt: mm(x), kile: KILE });
      a.add(l.gruppe);
      return l;
    });
    // Lejeskjoldene: firkantede plader med lejeboks; D-enden med luftsprækker i siderne
    const skjold = (x0: number, x1: number, rLeje: number) => {
      const f = polygon([[-h, -h], [h, -h], [h, h], [-h, h]]);
      f.holes.push(new T.Path().absarc(0, 0, mm(rLeje), 0, 2 * Math.PI, true));
      langsX(f, x0, x1, hus);
    };
    skjold(L_TAP, L_TAP + 35, 65);
    skjold(L_TOT - 19, L_TOT, 55);
    dr([[65, L_TAP + 35], [80, L_TAP + 35], [80, L_TAP + 70], [65, L_TAP + 70]], hus); // lejeboksen i D-enden
    dr([[55, L_TOT - 50], [70, L_TOT - 50], [70, L_TOT - 19], [55, L_TOT - 19]], hus);
    const sort = m.gummi;
    for (let i = 0; i < 7; i++) {
      const x = L_TAP + 60 + i * 20;
      kasse(x, x + 10, Y_A - 90, Y_A + 90, -h - 1, -h, sort); // luftsprækkerne bagpå (forsiden er skåret væk)
    }

    // Ankeret drejer: blikpakke med riller og vikling, viklingshoveder og kommutatorens lameller
    const rot = new T.Group();
    a.add(rot);
    // Ankerets blikpakke: cirkel med rektangulære riller (halv bredde 4,5 og dybde 24)
    const ankerPkt: [number, number][] = [];
    const rBund = R_ANKER - 24;
    for (let i = 0; i < SPOR; i++) {
      const wc = ((i + 0.5) / SPOR) * 2 * Math.PI;
      const wN = ((i + 1.5) / SPOR) * 2 * Math.PI;
      const dy = Math.asin(4.5 / R_ANKER);
      const di = Math.asin(4.5 / rBund);
      ankerPkt.push([R_ANKER * Math.cos(wc - dy), R_ANKER * Math.sin(wc - dy)], [rBund * Math.cos(wc - di), rBund * Math.sin(wc - di)]);
      ankerPkt.push([rBund * Math.cos(wc + di), rBund * Math.sin(wc + di)], [R_ANKER * Math.cos(wc + dy), R_ANKER * Math.sin(wc + dy)]);
      for (let k = 1; k < 4; k++) {
        const w = wc + dy + ((wN - dy - (wc + dy)) * k) / 4;
        ankerPkt.push([R_ANKER * Math.cos(w), R_ANKER * Math.sin(w)]);
      }
    }
    const anker = polygon(ankerPkt);
    anker.holes.push(new T.Path().absarc(0, 0, mm(37), 0, 2 * Math.PI, true));
    langsX(anker, X_STATOR[0] + 10, X_STATOR[1] - 10, blik, rot);
    for (let i = 0; i < SPOR; i++) {
      const w = ((i + 0.5) / SPOR) * 2 * Math.PI;
      const g = new T.Group();
      g.rotation.z = w;
      const st = polygon([[rBund + 1, -3.5], [R_ANKER - 1, -3.5], [R_ANKER - 1, 3.5], [rBund + 1, 3.5]]);
      langsX(st, X_STATOR[0] - 15, X_STATOR[1] + 15, kobber, g);
      rot.add(g);
    }
    dr([[60, X_STATOR[0] - 40], [R_ANKER - 2, X_STATOR[0] - 15], [R_ANKER - 2, X_STATOR[0] - 10], [60, X_STATOR[0] - 10]], kobber); // viklingshoveder
    dr([[60, X_STATOR[1] + 10], [R_ANKER - 2, X_STATOR[1] + 10], [R_ANKER - 2, X_STATOR[1] + 15], [60, X_KOMM[0] - 6]], kobber);
    dr([[37, X_KOMM[0] - 6], [R_KOMM + 12, X_KOMM[0] - 6], [R_KOMM + 12, X_KOMM[0]], [37, X_KOMM[0]]], kobber); // fanerne til lamellerne
    dr([[37, X_KOMM[0]], [R_KOMM - 12, X_KOMM[0]], [R_KOMM - 12, X_KOMM[1]], [37, X_KOMM[1]]], m.staalSnit); // kommutatorens nav
    for (let i = 0; i < LAMELLER; i++) {
      const w0 = (i / LAMELLER) * 2 * Math.PI + 0.012;
      const w1 = ((i + 1) / LAMELLER) * 2 * Math.PI - 0.012;
      const f = new T.Shape();
      f.moveTo(mm((R_KOMM - 12) * Math.cos(w0)), mm((R_KOMM - 12) * Math.sin(w0)));
      f.lineTo(mm(R_KOMM * Math.cos(w0)), mm(R_KOMM * Math.sin(w0)));
      f.absarc(0, 0, mm(R_KOMM), w0, w1, false);
      f.lineTo(mm((R_KOMM - 12) * Math.cos(w1)), mm((R_KOMM - 12) * Math.sin(w1)));
      f.absarc(0, 0, mm(R_KOMM - 12), w1, w0, true);
      langsX(f, X_KOMM[0], X_KOMM[1], kobber, rot);
    }
    const kile = new T.Group(); // står stille ligesom den runde aksel på tegningen
    kasse(10, 10 + L_KILE, D_AKSEL / 2 - 4, D_AKSEL / 2 + 6, -B_KILE / 2, B_KILE / 2, m.staalSnit, kile);
    motor.add(kile);

    // Børstebroen: ring af glasfiber på N-skjoldet, fire arme med børsteholdere og kulbørster ud for hovedpolerne
    const xB = (X_KOMM[0] + X_KOMM[1]) / 2;
    dr([[140, L_TOT - 50], [152, L_TOT - 50], [152, L_TOT - 19], [140, L_TOT - 19]], glasfiber); // ringen sidder på N-skjoldet
    for (let i = 0; i < 4; i++) {
      const v = Math.PI / 4 + (i * Math.PI) / 2;
      langsX(polygon(drejPkt([[R_KOMM, -7], [R_KOMM, 7], [R_KOMM + 22, 7], [R_KOMM + 22, -7]], v)), xB - 20, xB + 20, kul); // børsten
      langsX(polygon(drejPkt([[R_KOMM + 8, -11], [R_KOMM + 8, -7], [R_KOMM + 34, -7], [R_KOMM + 34, 7], [R_KOMM + 8, 7], [R_KOMM + 8, 11], [R_KOMM + 38, 11], [R_KOMM + 38, -11]], v)), xB - 24, xB + 24, m.staalSnit); // holderen
      langsX(polygon(drejPkt([[R_KOMM + 22, -3], [R_KOMM + 22, 3], [R_KOMM + 34, 3], [R_KOMM + 34, -3]], v)), xB - 14, xB + 14, m.fjeder); // tryktungen
      langsX(polygon(drejPkt([[R_KOMM + 38, -5], [R_KOMM + 38, 5], [140, 5], [140, -5]], v)), xB - 6, L_TOT - 35, glasfiber); // armen ud til ringen
    }

    // Fødder og klemkasse
    for (const xf of X_FOD) {
      for (const s of [1, -1]) {
        kasse(xf - 40, xf + 40, 0, Y_A - h + 10, s > 0 ? FOD_B / 2 - 40 : -B_FOD / 2, s > 0 ? B_FOD / 2 : -FOD_B / 2 + 40, hus);
      }
    }
    const xK = L_TAP + 18;
    kasse(xK, xK + L_KLEMKASSE, Y_A + h, Y_KLEMKASSE - 6, -103, -97, hus);
    kasse(xK, xK + L_KLEMKASSE, Y_A + h, Y_KLEMKASSE - 6, 97, 103, hus);
    kasse(xK, xK + 6, Y_A + h, Y_KLEMKASSE - 6, -97, 97, hus);
    kasse(xK + L_KLEMKASSE - 6, xK + L_KLEMKASSE, Y_A + h, Y_KLEMKASSE - 6, -97, 97, hus);
    kasse(xK, xK + L_KLEMKASSE, Y_KLEMKASSE - 6, Y_KLEMKASSE, -103, 103, hus); // dækslet
    for (let i = 0; i < 4; i++) {
      const xs = xK + 40 + i * 37;
      const st = new T.Mesh(new T.CylinderGeometry(mm(6), mm(6), mm(40), 12), kobber);
      st.position.set(mm(xs), mm(Y_A + h + 20), mm(-40));
      gruppe.add(st);
    }

    // Ankerstrømmen fra klemkassen til en børste og fra den næste børste tilbage; feltstrømmen rundt om en hovedpol
    const vB = Math.PI / 4; // børsten bagest foroven
    const pB = (r: number, x: number, v: number) => [mm(x), mm(Y_A + r * Math.cos(v)), mm(-r * Math.sin(v))] as [number, number, number];
    const ind = strømbånd(T, [[
      [mm(xK + 60), mm(Y_A + h + 40), mm(-60)], [mm(xK + 60), mm(Y_A + h - 30), mm(-60)], pB(130, 400, 0.28),
      pB(130, xB, 0.28), pB(R_KOMM + 30, xB, vB), pB(R_KOMM + 5, xB, vB),
    ]], { start: TRYKFARVER.høj, radius: mm(5), fart: 0.4, antal: 12, opacitet: 0.9 });
    const vF = Math.PI / 4; // hovedpolen bagest foroven
    const felt = strømbånd(T, [[
      pB(R_ÅG - 8, X_STATOR[0] - 11, vF + 0.33), pB(R_ÅG - 8, X_STATOR[1] + 11, vF + 0.33), pB(R_ÅG - 8, X_STATOR[1] + 11, vF - 0.33),
      pB(R_ÅG - 8, X_STATOR[0] - 11, vF - 0.33), pB(R_ÅG - 8, X_STATOR[0] - 11, vF + 0.31),
    ]], { start: TRYKFARVER.midt, radius: mm(4), fart: 0.3, antal: 12, opacitet: 0.9 });
    gruppe.add(ind.gruppe, felt.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    const pv = (r: number, x: number, v: number) => new T.Vector3(...pB(r, x, v));
    return {
      gruppe,
      ankre: {
        dc_aag: p(500, Y_A + h - 6, 0),
        dc_hovedpol: pv(R_ANKER + 8, 500, Math.PI / 4),
        dc_vendepol: pv(R_ANKER + 10, 500, Math.PI / 2),
        dc_anker: p(500, Y_A + R_ANKER - 8, 0),
        dc_kommutator: pv(79, xB, 0.08),
        dc_boerster: pv(R_KOMM + 14, xB, vB),
        dc_bro: pv(146, L_TOT - 35, Math.PI / 2),
        dc_aksel: p(50, Y_A + D_AKSEL / 2 + 6, 0),
        dc_lejer: p(L_TAP + 50, Y_A + 58, 0),
        dc_klemkasse: p(xK + 100, Y_KLEMKASSE, -60),
        dc_luft: p(L_TAP + 125, Y_A, -h - 1),
        dc_fod: p(X_FOD[0], 5, -B_FOD / 2 + 10),
        dc_ankerstroem: pv(130, xB, 0.28),
        dc_feltstroem: pv(R_ÅG - 8, 500, vF + 0.33),
      },
      lagObjekter: { tryk: [ind.gruppe, felt.gruppe] },
      kamera: { position: [6.2, 3.4, 4.6], mål: [1.9, 0.75, 0] },
      opdater(t) {
        rot.rotation.z = -t * 2;
        for (const l of lejer) l.drejBur(-t * 2 * 0.4);
        ind.opdater(t);
        felt.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        aksel: { punkt: p(0, Y_A, 0), retning: new T.Vector3(-1, 0, 0), dn: D_AKSEL },
      },
    };
  },
};

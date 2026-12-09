// Elastisk kobling (torsionselastisk klokobling) KTR ROTEX GS 42, tegnet efter KTR's katalogafsnit om ROTEX GS
// (katalogsiderne hos RS Components): måltabellen for standardtyperne (koblingens længde, navenes længde, diametre og
// trin, kløernes indre diameter, stjernens bredde og spalterne), den tekniske beskrivelse (stjernen spændt mellem kløerne
// uden slør, midterringen, spalten og den elektriske isolering), tabellerne over stjernerne, momenterne og
// forskydningerne og navtyperne. Antallet af kløer, vinkelbredderne og midterringens mål er antaget efter billederne.
// x er akslernes akse, y er op, og forsiden (z > 0) er skåret væk; hele koblingen drejer om x.
import type * as THREE from 'three';
import type { Komponent, Model } from './typer';

// Fra måltabellen (størrelse fyrre to, nav af stål). Mål i mm.
const L = 126; // koblingens længde
const L1 = 50; // navets længde fra enden til kløernes fod
const E = 26; // fra det ene navs kløfod til det andet
const B = 20; // stjernens bredde
const S = 3; // spalten mellem stjerne og nav
const D = 85; // navets diameter ved enden
const DH = 95; // navets og kløernes ydre diameter
const DH_I = 46; // kløernes indre diameter
const M = 28; // længden med den mindre diameter
// Antaget: boring inden for navets største, pasfeder efter DIN 6885 og stjernens form efter billederne
const R_BOR = 20;
const KILE_B = 12;
const KILE_T1 = 5; // notdybden i akslen
const KILE_T2 = 3.3; // notdybden i navet
const KILE_H = 8; // pasfederens højde
const N_KLO = 4; // kløer på hvert nav
const β = (12 * Math.PI) / 180; // kløens halve vinkelbredde
const γ = Math.PI / 8 - β; // stjernetandens halve vinkelbredde; de ligger an mod hinanden
const R_RING = 17; // midterringens indre radius
const R_TAND = DH / 2 - 1; // stjernetændernes ydre radius
const L_AKSEL = 35; // akslernes synlige stykke uden for navene
const Δ_MAX = (3 * Math.PI) / 180; // største fortrejning mellem navene, vist større end i virkeligheden

export const elastiskkobling: Komponent = {
  id: 'elastiskkobling',
  titel: 'Elastisk kobling',
  beskrivelse: 'Elastisk klokobling, skåret op på langs. To nav af stål har kløer, der griber ind mellem hinanden, og imellem dem sidder en stjerne af polyuretan. Momentet går fra kløerne på det ene nav gennem stjernens tænder til det andet nav. Stjernen giver lidt efter, så koblingen dæmper stød og svingninger og tåler, at akslerne ikke flugter helt. Her svinger momentet, så navene drejer lidt i forhold til hinanden, og hver anden tand trykkes sammen.',
  fag: 'Vedligeholdsteknik',
  kilde: {
    titel: 'ROTEX GS Backlash-free jaw couplings',
    udgiver: 'KTR Kupplungstechnik GmbH (katalogsiderne hos RS Components)',
    udgave: 'Katalogets afsnit om ROTEX GS, sider 118 til 143',
    url: 'https://docs.rs-online.com/4d73/A700000006970246.pdf',
    model: 'ROTEX GS 42 med stjerne 98 Sh-A-GS og nav type 1.0',
    maal: [
      'Koblingens længde, navenes længde, diametre og trin, kløernes indre diameter, stjernens bredde og spalterne mellem stjerne og nav (måltabellen for standardtyperne)',
      'Stjernen spændt mellem kløerne uden slør, støttet inderst af en midterring, og spalten, der isolerer akslerne elektrisk fra hinanden (den tekniske beskrivelse)',
      'Stjernens materiale og hårdheder, momentet for hver hårdhed og de tilladte forskydninger på langs, på tværs og i vinkel (tabellerne)',
      'Nav med not til pasfeder og pinolskrue og den anbefalede indstiksdybde for akslerne (navtyperne og noterne)',
    ],
    antaget: [
      'Antallet af kløer og tænder, deres vinkelbredde og midterringens mål er antaget efter billederne',
      'Boringen og pasfederen er valgt inden for navets største boring, og pinolskruen, som sidder skjult i navet, er ikke tegnet',
      'Stjernens små fremspring, der holder den fri af navene, er ikke tegnet',
      'Momentet er vist svingende, og fortrejningen mellem navene og tændernes sammentrykning er vist større end i virkeligheden',
    ],
    stykliste: 'Måltabellen og den tekniske beskrivelse i kataloget',
  },
  dele: [
    { navn: 'Nav', label: 'ek_nav' },
    { navn: 'Kløer', label: 'ek_kloer' },
    { navn: 'Elastomerstjerne', label: 'ek_stjerne' },
    { navn: 'Midterring', label: 'ek_midterring' },
    { navn: 'Spalte', label: 'ek_spalte' },
    { navn: 'Aksler', label: 'ek_aksel' },
    { navn: 'Pasfeder', label: 'ek_pasfeder' },
  ],
  labels: [
    { id: 'ek_nav', lag: 'dele', gruppe: 'Kobling', navn: 'Nav', def: 'To nav af stål, et på hver aksel. Kløerne på de to nav griber ind mellem hinanden med stjernen imellem.' },
    { id: 'ek_kloer', lag: 'dele', gruppe: 'Kobling', navn: 'Kløer', def: 'Kløerne fra de to nav sidder skiftevis rundt om. Momentet går fra kløerne på det ene nav gennem stjernens tænder til kløerne på det andet.' },
    { id: 'ek_stjerne', lag: 'dele', gruppe: 'Kobling', navn: 'Elastomerstjerne', def: 'Stjernen af polyuretan sidder i spænd mellem kløerne, så koblingen er uden slør. Den giver lidt efter, når momentet ændrer sig, og dæmper stød og svingninger.' },
    { id: 'ek_midterring', lag: 'dele', gruppe: 'Kobling', navn: 'Midterring', def: 'Tænderne holdes inderst af en ring, så de ikke bøjes ind eller ud ved store hastigheder og accelerationer.' },
    { id: 'ek_spalte', lag: 'dele', gruppe: 'Kobling', navn: 'Spalte', def: 'Mellem stjernen og navene er der en lille spalte. Overholdes spalten, er akslerne elektrisk isoleret fra hinanden, og overholdes afstanden mellem navene, kan koblingen optage forskydninger.' },
    { id: 'ek_aksel', lag: 'dele', gruppe: 'Kobling', navn: 'Aksler', def: 'Akslerne stikkes ind i navene til den anbefalede dybde, så de ikke når ind til stjernen.' },
    { id: 'ek_pasfeder', lag: 'dele', gruppe: 'Kobling', navn: 'Pasfeder', def: 'En pasfeder i noten i aksel og nav overfører momentet. En pinolskrue over den holder navet fast på akslen.' },
    { id: 'ek_moment', lag: 'effekt', navn: 'Drejningsmoment', symbol: 'T_KN', enhed: 'Nm', def: 'Det moment, koblingen kan overføre hele tiden. Det afhænger af størrelsen og stjernens hårdhed.' },
    { id: 'ek_forskydning', lag: 'effekt', navn: 'Forskydning', symbol: 'ΔK', enhed: 'mm', def: 'Koblingen tåler, at akslerne er lidt forskudt på langs, på tværs og i vinkel. Jo hårdere stjerne, jo mindre forskydning på tværs tåles.' },
    { id: 'ek_daempning', lag: 'effekt', navn: 'Dæmpning', def: 'Stjernen er torsionselastisk: den giver lidt efter under moment og tager toppen af stød og drejningssvingninger. Kataloget angiver dens stivhed og dæmpning.' },
    { id: 'ek_haardhed', lag: 'effekt', navn: 'Hårdhed', enhed: 'Shore', def: 'Stjernen fås i flere hårdheder. En blødere stjerne dæmper mere, en hårdere er stivere og kan overføre større moment.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 24; // 1 enhed = 24 mm
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const std = (farve: number, metal = 0.6, ru = 0.35) =>
      new T.MeshStandardMaterial({ color: farve, metalness: metal, roughness: ru, side: T.DoubleSide, clippingPlanes: snit });
    const navMat = std(0xc6ced7, 0.6, 0.3);
    const navMat2 = std(0xa9b2bc, 0.6, 0.32);
    const akselMat = std(0x6f7882, 0.6, 0.35);
    const kileMat = std(0xd9a441, 0.5, 0.4);
    const stjerneMat = std(0xd8343a, 0.05, 0.6);
    const gruppe = new T.Group();
    // Former i tværsnittet (u, v), trukket ud langs x: (u, v) → (z = −u, y = v)
    const pol = (r: number, φ: number) => new T.Vector2(mm(r * Math.cos(φ)), mm(r * Math.sin(φ)));
    const bue = (r: number, φ0: number, φ1: number, n: number) => Array.from({ length: n + 1 }, (_, i) => pol(r, φ0 + ((φ1 - φ0) * i) / n));
    const ud = (form: THREE.Shape, x0: number, x1: number, mat: THREE.Material, far: THREE.Object3D) => {
      const me = new T.Mesh(new T.ExtrudeGeometry(form, { depth: mm(x1 - x0), bevelEnabled: false, curveSegments: 48 }), mat);
      me.rotation.y = Math.PI / 2;
      me.position.x = mm(x0);
      far.add(me);
      return me;
    };
    // Boringen med not foroven (mod uret) og akslen med not
    const φn = Math.asin(KILE_B / 2 / R_BOR); // notens halve vinkel set fra midten
    const boring = () => [...bue(R_BOR, Math.PI / 2 + φn, Math.PI / 2 - φn + 2 * Math.PI, 72), pol(Math.hypot(KILE_B / 2, R_BOR + KILE_T2), Math.atan2(R_BOR + KILE_T2, KILE_B / 2)), pol(Math.hypot(KILE_B / 2, R_BOR + KILE_T2), Math.atan2(R_BOR + KILE_T2, -KILE_B / 2))];
    const navForm = (r: number) => {
      const f = new T.Shape(bue(r, 0, 2 * Math.PI, 96));
      f.holes.push(new T.Path(boring().reverse()));
      return f;
    };
    const yt = R_BOR - KILE_T1;
    const akselForm = new T.Shape([...bue(R_BOR, Math.PI / 2 + φn, Math.PI / 2 - φn + 2 * Math.PI, 72), new T.Vector2(mm(KILE_B / 2), mm(yt)), new T.Vector2(mm(-KILE_B / 2), mm(yt))]);
    const kileForm = new T.Shape([new T.Vector2(mm(-KILE_B / 2), mm(yt)), new T.Vector2(mm(KILE_B / 2), mm(yt)), new T.Vector2(mm(KILE_B / 2), mm(yt + KILE_H)), new T.Vector2(mm(-KILE_B / 2), mm(yt + KILE_H))]);
    const kloForm = (φ: number) => new T.Shape([...bue(DH_I / 2, φ - β, φ + β, 8), ...bue(DH / 2, φ + β, φ - β, 12)]);

    // De to halvdele: nav med kløer, aksel og pasfeder. Under moment drejer de en smule i forhold til hinanden.
    const xk = E / 2; // kløernes fod
    const halvdele: THREE.Group[] = [];
    for (const s of [-1, 1]) {
      const h = new T.Group();
      gruppe.add(h);
      halvdele.push(h);
      // Navet: den mindre diameter ved enden, den store mod kløerne; kløerne rækker hen over stjernen til spalten
      const [a0, a1] = [s * (L / 2), s * (L / 2 - M)];
      const [b0, b1] = [s * (L / 2 - M), s * xk];
      const mat = s < 0 ? navMat : navMat2;
      ud(navForm(D / 2), Math.min(a0, a1), Math.max(a0, a1), mat, h);
      ud(navForm(DH / 2), Math.min(b0, b1), Math.max(b0, b1), mat, h);
      const vinkel0 = s < 0 ? Math.PI / 8 : (3 * Math.PI) / 8;
      for (let k = 0; k < N_KLO; k++) {
        const φ = vinkel0 + (k * Math.PI) / 2;
        ud(kloForm(φ), Math.min(s * xk, -s * (xk - S)), Math.max(s * xk, -s * (xk - S)), mat, h);
      }
      // Akslen ind til den anbefalede dybde og pasfederen i noten
      const [c0, c1] = [s * (L / 2 + L_AKSEL), s * (L / 2 - L1)];
      ud(akselForm, Math.min(c0, c1), Math.max(c0, c1), akselMat, h);
      const [k0, k1] = [s * (L / 2 - 3), s * (L / 2 - L1 + 3)];
      ud(kileForm, Math.min(k0, k1), Math.max(k0, k1), kileMat, h);
    }
    // Stjernen: midterringen og otte tænder. Tænderne bygges ved vinkel nul og drejes på plads, så de kan trykkes sammen.
    const ringForm = new T.Shape(bue(DH_I / 2, 0, 2 * Math.PI, 96));
    ringForm.holes.push(new T.Path(bue(R_RING, 2 * Math.PI, 0, 72)));
    ud(ringForm, -B / 2, B / 2, stjerneMat, gruppe);
    const tandForm = new T.Shape([...bue(DH_I / 2 - 0.5, -γ, γ, 4), ...bue(R_TAND, γ, -γ, 8)]);
    const tænder: { me: THREE.Mesh; belastet: boolean }[] = [];
    for (let j = 0; j < 2 * N_KLO; j++) {
      const tg = new T.Group();
      tg.rotation.x = (j * Math.PI) / N_KLO;
      gruppe.add(tg);
      tænder.push({ me: ud(tandForm, -B / 2, B / 2, stjerneMat, tg), belastet: j % 2 === 0 });
    }

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    const stil = (t: number) => {
      // Momentet svinger: drivsiden (til venstre) drejer en smule mod lastsiden, og fire tænder trykkes sammen
      const Δ = Δ_MAX * (0.55 + 0.45 * Math.sin(1.3 * t));
      halvdele[0].rotation.x = -Δ / 2;
      halvdele[1].rotation.x = Δ / 2;
      for (const { me, belastet } of tænder) me.scale.y = Math.sin(γ + (belastet ? -Δ / 2 : Δ / 2)) / Math.sin(γ);
    };
    stil(0);

    return {
      gruppe,
      ankre: {
        ek_nav: p(-(L / 2 - M / 2), D / 2),
        ek_kloer: p(2, (DH / 2) * Math.sin((3 * Math.PI) / 8), -(DH / 2) * Math.cos((3 * Math.PI) / 8)),
        ek_stjerne: p(0, 38),
        ek_midterring: p(0, (R_RING + DH_I / 2) / 2),
        ek_spalte: p(-(xk - S / 2), 42),
        ek_aksel: p(-(L / 2 + L_AKSEL / 2), R_BOR),
        ek_pasfeder: p(-(L / 2 - L1 / 2), R_BOR + 1),
        ek_moment: p(L / 2 + L_AKSEL / 2, R_BOR),
        ek_forskydning: p(xk, DH / 2),
        ek_daempning: p(4, 30),
        ek_haardhed: p(0, -38),
      },
      kamera: { position: [3.0, 6.2, 9.4], mål: [0, 0, -0.6] },
      opdater(t) {
        stil(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

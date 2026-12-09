// Tachogenerator (jævnstrøm, permanent magnet) Baumer Hübner TDP 0,2 LT-7 med EURO-flange B10, tegnet efter Baumers
// datablad (udgave 2013, kopi hos forhandleren RGB Automatyka): måltegningen for flangeudgaven (akslens diameter og
// længde, centreringskanten, flangen og hulkredsen med hullerne, husets diameter, den samlede længde og klemkassens
// placering), de tekniske data (aluminiumshus, aksel af rustfrit stål, egne lejer, klemkasse) og de elektriske data
// (tomgangsspænding pr. omdrejning, mindste lastmodstand, rippel, polaritet efter omdrejningsretning). Kulbørsterne er
// nævnt under tilbehøret. Det indre (magneter, anker, kommutator, børster og lejer) er antaget, da databladet ikke viser det.
// x er akslens akse med x = 0 ved akselenden, y er op, og forsiden (z > 0) er skåret væk. Generatoren er vist drejet,
// så klemkassen, der på måltegningen sidder på siden, vender opad og også er skåret over.
import type * as THREE from 'three';
import { drej, fjeder } from './dele';
import type { Komponent, Model } from './typer';

// Fra måltegningen (flangeudgaven, aksel ø11). Mål i mm.
const D_AKSEL = 11;
const L_AKSEL = 30; // akslen uden for centreringskanten
const D_KANT = 85; // centreringskanten
const H_KANT = 3;
const D_FLANGE = 115;
const T_FLANGE = 7;
const D_HULKREDS = 100;
const D_HUL = 6.5;
const N_HUL = 6;
const D_HUS = 105;
const L_ALT = 178;
const X_KLEM = 108.5; // klemkassens midte fra akselenden
const A_KLEM = 84; // klemkassens yderside fra aksen
const B_FEDER = 4; // pasfederens bredde
const H_FEDER = 12.6; // akslen målt over pasfederen
// Antaget: halsen, lejerne, magneterne, ankeret, kommutatoren og børsterne
const R_HALS = 36;
const R_LEJE: [number, number] = [6, 16]; // lejernes boring og yderdiameter som radier
const B_LEJE = 10;
const X_LEJE: [number, number] = [34, 162];
const R_AKSEL_I = 6; // akslen inde i maskinen
const X_ANKER: [number, number] = [66, 120];
const R_ANKER = 36;
const R_MAGNET: [number, number] = [38, 47];
const N_NOT = 12;
const X_KOMM: [number, number] = [128, 150];
const R_KOMM: [number, number] = [10, 15];
const N_LAMEL = 16;
const X_KUL: [number, number] = [134, 144];
const L_KUL = 10;
const MIDT = L_ALT / 2;

export const tachogenerator: Komponent = {
  id: 'tachogenerator',
  titel: 'Tachogenerator',
  beskrivelse: 'Jævnstrømstachogenerator, skåret op på langs. Faste magneter i huset giver et felt, og når akslen drejer ankeret, induceres en spænding i viklingen. Kommutatoren og kulbørsterne leder den ud til klemkassen som en jævnspænding, der er proportional med omdrejningstallet. Fortegnet skifter med omdrejningsretningen, så generatoren bruges til at måle hastighed og retning i en regulering.',
  fag: 'Elektriske maskiner',
  kilde: {
    titel: 'Tachogenerators TDP 0,2, TDPZ 0,2, solid shaft with EURO flange B10, with own bearings',
    udgiver: 'Baumer Hübner (kopi hos forhandleren RGB Automatyka; Baumers egne filer er spærret for automatisk hentning)',
    udgave: 'Datablad 2013 (tysk og engelsk udgave)',
    url: 'https://www.rgbautomatyka.pl/fr/p/file/57007f1f4e808966d21f7a56dc99db89/TDP0%2C2LT-7+HUBNER+BERLIN+MANUAL+DATASHEET.pdf',
    model: 'TDP 0.2 LT-7 (hos Baumer skrevet TDP 0,2 LT-7) med EURO-flange B10 og aksel ø11',
    maal: [
      'Akslens diameter og længde, pasfederen, centreringskanten, flangen og hulkredsen med hullerne, husets diameter, den samlede længde og klemkassens placering (måltegningen for flangeudgaven)',
      'Hus af trykstøbt aluminium, aksel af rustfrit stål, egne lejer og klemkasse med forskruning (tekniske data)',
      'Tomgangsspænding pr. omdrejning, mindste lastmodstand for hvert hastighedsområde, rippel og polaritet efter omdrejningsretningen (elektriske data)',
      'Kulbørster som reservedel (tilbehøret)',
    ],
    antaget: [
      'Det indre er antaget, da databladet ikke viser det: to faste magneter, et anker med noter og vikling, kommutator, to kulbørster med fjedre og to kuglelejer',
      'Halsen bag flangen og bagdækslets form er forenklet efter måltegningen',
      'Generatoren er vist drejet, så klemkassen vender opad; klemrækken i kassen er antaget',
    ],
    stykliste: 'Måltegningen og de tekniske data i databladet',
  },
  dele: [
    { navn: 'Aksel', label: 'tg_aksel' },
    { navn: 'Lejer', label: 'tg_lejer' },
    { navn: 'Magneter', label: 'tg_magneter' },
    { navn: 'Anker med vikling', label: 'tg_anker' },
    { navn: 'Kommutator', label: 'tg_kommutator' },
    { navn: 'Kulbørster', label: 'tg_kul' },
    { navn: 'Klemkasse', label: 'tg_klemkasse' },
    { navn: 'Flange', label: 'tg_flange' },
  ],
  labels: [
    { id: 'tg_aksel', lag: 'dele', gruppe: 'Tachogenerator', navn: 'Aksel', def: 'Akslen af rustfrit stål kobles til den aksel, hvis hastighed skal måles, gerne med en fleksibel kobling.' },
    { id: 'tg_lejer', lag: 'dele', gruppe: 'Tachogenerator', navn: 'Lejer', def: 'Generatoren har sine egne lejer, så ankeret holder sin plads i forhold til magneterne.' },
    { id: 'tg_magneter', lag: 'dele', gruppe: 'Tachogenerator', navn: 'Magneter', def: 'Faste magneter i huset giver et konstant felt. Derfor er spændingen proportional med omdrejningstallet.' },
    { id: 'tg_anker', lag: 'dele', gruppe: 'Tachogenerator', navn: 'Anker', def: 'Ankeret er en pakke blik med noter, hvor viklingen ligger. Når det drejer i feltet, induceres en spænding i lederne.' },
    { id: 'tg_kommutator', lag: 'dele', gruppe: 'Tachogenerator', navn: 'Kommutator', def: 'Lameller af kobber, der hver er forbundet til viklingen. Den vender forbindelsen, så spændingen ud bliver en jævnspænding.' },
    { id: 'tg_kul', lag: 'dele', gruppe: 'Tachogenerator', navn: 'Kulbørster', def: 'Fjedre presser kulbørsterne mod kommutatoren. Børsterne slides og kan skiftes som reservedele.' },
    { id: 'tg_klemkasse', lag: 'dele', gruppe: 'Tachogenerator', navn: 'Klemkasse', def: 'Spændingen tages ud på to klemmer i klemkassen. Kablet føres ind gennem en forskruning.' },
    { id: 'tg_flange', lag: 'dele', gruppe: 'Tachogenerator', navn: 'Flange', def: 'Generatoren spændes fast med flangen, og centreringskanten sætter den midt for akslen, den skal måle på.' },
    { id: 'tg_spaending', lag: 'effekt', navn: 'Udgangsspænding', symbol: 'U', enhed: 'V', def: 'Spændingen er proportional med omdrejningstallet. Databladet angiver tomgangsspændingen pr. omdrejning pr. minut for hver type.' },
    { id: 'tg_polaritet', lag: 'effekt', navn: 'Polaritet', def: 'Spændingens fortegn skifter med omdrejningsretningen, så styringen kan se, hvilken vej akslen drejer.' },
    { id: 'tg_last', lag: 'effekt', navn: 'Lastmodstand', symbol: 'R_L', enhed: 'kΩ', def: 'Generatoren skal belastes med mindst den modstand, databladet angiver for typen og hastighedsområdet. Ellers falder spændingen under strømmen i ankeret.' },
    { id: 'tg_rippel', lag: 'effekt', navn: 'Rippel', enhed: '%', def: 'Kommutatoren giver en lille svingning oven på jævnspændingen. Databladet angiver den største værdi, når der er et filter på udgangen.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 27; // 1 enhed = 27 mm
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const std = (farve: number, metal = 0.5, ru = 0.45, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, metalness: metal, roughness: ru, side: T.DoubleSide, clippingPlanes: snit, ...ekstra });
    const alu = std(0xa9b3bd, 0.5, 0.45);
    const aluMørk = std(0x7f8993, 0.5, 0.5);
    const stål = std(0xd2d8de, 0.7, 0.25);
    const lejeMat = std(0xb4bcc5, 0.7, 0.3);
    const kugleMat = std(0xe3e7eb, 0.8, 0.2);
    const blik = std(0x5d6670, 0.5, 0.45);
    const kobber = std(0xb8733e, 0.6, 0.4);
    const isolering = std(0x3b2f2a, 0.1, 0.7);
    const kul = std(0x26282b, 0.1, 0.8);
    const messing = std(0xc9a84e, 0.7, 0.35);
    const magnetN = std(0xb8473f, 0.3, 0.5);
    const magnetS = std(0x3f6fae, 0.3, 0.5);
    const gummi = std(0x222428, 0.05, 0.8);
    const kasseMat = std(0x8d969f, 0.4, 0.5);
    const tråd = new T.MeshStandardMaterial({ color: 0xc0392b, metalness: 0.2, roughness: 0.6 });
    const gruppe = new T.Group();
    const g = new T.Group();
    g.position.x = mm(-MIDT);
    gruppe.add(g);
    const rotor = new T.Group();
    g.add(rotor);
    // Drejede dele om x: profilet gives som (x, r)
    const xAkse = (far: THREE.Object3D) => {
      const a = new T.Group();
      a.rotation.y = Math.PI / 2;
      far.add(a);
      return a;
    };
    const statAkse = xAkse(g);
    const rotAkse = xAkse(rotor);
    const dr = (far: THREE.Object3D, pkt: [number, number][], mat: THREE.Material) =>
      far.add(drej(T, pkt.map(([a, r]) => [mm(r), mm(a)] as [number, number]), mat, { segmenter: 64 }));
    const ring = (far: THREE.Object3D, a0: number, a1: number, r0: number, r1: number, mat: THREE.Material) =>
      dr(far, [[a0, r0], [a0, r1], [a1, r1], [a1, r0]], mat);
    // Former i tværsnittet (u, v) trukket ud langs x: (u, v) → (z = −u, y = v), vinklen φ peger mod (y = sin φ, z = −cos φ)
    const pol = (r: number, φ: number) => new T.Vector2(mm(r * Math.cos(φ)), mm(r * Math.sin(φ)));
    const bue = (r: number, φ0: number, φ1: number, n: number) => Array.from({ length: n + 1 }, (_, i) => pol(r, φ0 + ((φ1 - φ0) * i) / n));
    const ud = (form: THREE.Shape, x0: number, x1: number, mat: THREE.Material, far: THREE.Object3D) => {
      const me = new T.Mesh(new T.ExtrudeGeometry(form, { depth: mm(x1 - x0), bevelEnabled: false, curveSegments: 48 }), mat);
      me.rotation.y = Math.PI / 2;
      me.position.x = mm(x0);
      far.add(me);
      return me;
    };
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material, far: THREE.Object3D = g) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), mat);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      far.add(me);
      return me;
    };

    // Huset: centreringskant, hals og forvæg i ét stykke, flangen med hullerne, kappen og bagdækslet med det bageste leje
    const xk = L_AKSEL;
    const xf = xk + H_KANT;
    ring(statAkse, xk, xk + 3, R_AKSEL_I, R_LEJE[1], gummi); // tætningen foran lejet
    dr(statAkse, [[xk, R_LEJE[1]], [xk, D_KANT / 2], [xf, D_KANT / 2], [xf, R_HALS], [56, R_HALS], [56, D_HUS / 2], [60, D_HUS / 2], [60, 20], [46, 20], [46, R_LEJE[1]]], alu);
    const flange = new T.Shape(bue(D_FLANGE / 2, 0, 2 * Math.PI, 96));
    flange.holes.push(new T.Path(bue(R_HALS, 2 * Math.PI, 0, 72)));
    for (let k = 0; k < N_HUL; k++) flange.holes.push(new T.Path(bue(D_HUL / 2, 2 * Math.PI, 0, 20).map((v) => v.add(pol(D_HULKREDS / 2, Math.PI / 2 + (k * 2 * Math.PI) / N_HUL)))));
    ud(flange, xf, xf + T_FLANGE, alu, g);
    ring(statAkse, 60, 165, D_HUS / 2 - 4, D_HUS / 2, alu);
    dr(statAkse, [[X_LEJE[1], R_LEJE[1]], [X_LEJE[1], 20], [165, 20], [165, D_HUS / 2], [171, D_HUS / 2], [L_ALT, D_HUS / 2 - 7], [L_ALT, 0], [X_LEJE[1] + B_LEJE, 0], [X_LEJE[1] + B_LEJE, R_LEJE[1]]], aluMørk);
    // Lejerne: ringe og kugler; kuglerne løber rundt med lidt under halvdelen af akslens fart
    const kugleGrupper: THREE.Group[] = [];
    for (const x0 of X_LEJE) {
      ring(statAkse, x0, x0 + B_LEJE, R_LEJE[1] - 3, R_LEJE[1], lejeMat);
      ring(rotAkse, x0, x0 + B_LEJE, R_LEJE[0], R_LEJE[0] + 3, lejeMat);
      const kg = new T.Group();
      g.add(kg);
      kugleGrupper.push(kg);
      for (let i = 0; i < 8; i++) {
        const φ = (i * Math.PI) / 4;
        const k = new T.Mesh(new T.SphereGeometry(mm(2.2), 14, 10), kugleMat);
        k.position.set(mm(x0 + B_LEJE / 2), mm(11 * Math.sin(φ)), mm(-11 * Math.cos(φ)));
        kg.add(k);
      }
    }
    // Magneterne: nordpol foroven og sydpol forneden
    for (const [φ0, mat] of [[Math.PI / 2, magnetN], [(3 * Math.PI) / 2, magnetS]] as [number, THREE.Material][]) {
      const f = new T.Shape([...bue(R_MAGNET[0], φ0 - 1.2, φ0 + 1.2, 24), ...bue(R_MAGNET[1], φ0 + 1.2, φ0 - 1.2, 24)]);
      ud(f, X_ANKER[0], X_ANKER[1], mat, g);
    }

    // Det drejende: akslen med pasfeder, ankeret med noter og vikling, viklingshovederne og kommutatoren
    dr(rotAkse, [[0, 0], [0, D_AKSEL / 2], [xk, D_AKSEL / 2], [xk, R_AKSEL_I], [X_LEJE[1] + B_LEJE, R_AKSEL_I], [X_LEJE[1] + B_LEJE, 0]], stål);
    const feder = new T.Shape([new T.Vector2(mm(-B_FEDER / 2), mm(D_AKSEL / 2 - 2.5)), new T.Vector2(mm(B_FEDER / 2), mm(D_AKSEL / 2 - 2.5)), new T.Vector2(mm(B_FEDER / 2), mm(H_FEDER - D_AKSEL / 2)), new T.Vector2(mm(-B_FEDER / 2), mm(H_FEDER - D_AKSEL / 2))]);
    ud(feder, 4, 24, stål, rotor);
    const not = (φ: number) => [pol(27, φ - 0.06), pol(34, φ - 0.06), pol(34, φ + 0.06), pol(27, φ + 0.06)]; // smal not
    const anker = new T.Shape(bue(R_ANKER, 0, 2 * Math.PI, 96));
    anker.holes.push(new T.Path(bue(R_AKSEL_I, 2 * Math.PI, 0, 48)));
    for (let k = 0; k < N_NOT; k++) anker.holes.push(new T.Path(not((k * 2 * Math.PI) / N_NOT).reverse()));
    ud(anker, X_ANKER[0], X_ANKER[1], blik, rotor);
    for (let k = 0; k < N_NOT; k++) ud(new T.Shape(not((k * 2 * Math.PI) / N_NOT)), X_ANKER[0], X_ANKER[1], kobber, rotor);
    ring(rotAkse, X_ANKER[0] - 6, X_ANKER[0], 22, 35, kobber);
    ring(rotAkse, X_ANKER[1], X_ANKER[1] + 6, 22, 35, kobber);
    ring(rotAkse, X_KOMM[0], X_KOMM[1], R_AKSEL_I, R_KOMM[0], isolering);
    const dφ = (2 * Math.PI) / N_LAMEL;
    for (let k = 0; k < N_LAMEL; k++) {
      const φ = k * dφ;
      ud(new T.Shape([...bue(R_KOMM[0], φ, φ + dφ * 0.88, 4), ...bue(R_KOMM[1], φ + dφ * 0.88, φ, 4)]), X_KOMM[0], X_KOMM[1], kobber, rotor);
    }

    // Kulbørsterne foroven og forneden i holdere med fjedre, holderpladen og ledningerne til klemkassen
    const [k0, k1] = X_KUL;
    for (const s of [1, -1]) {
      const y = (a: number, b: number): [number, number] => (s > 0 ? [a, b] : [-b, -a]);
      kasse(k0, k1, ...y(R_KOMM[1], R_KOMM[1] + L_KUL), -3, 3, kul);
      kasse(k0 - 2, k0, ...y(R_KOMM[1] + 1, 29), -5, 5, messing);
      kasse(k1, k1 + 2, ...y(R_KOMM[1] + 1, 29), -5, 5, messing);
      kasse(k0, k1, ...y(R_KOMM[1] + 1, 29), -5, -3, messing);
      kasse(k0 - 2, k1 + 2, ...y(29, 30.5), -5, 5, messing);
      const fg = new T.Group();
      fg.rotation.x = s > 0 ? -Math.PI / 2 : Math.PI / 2;
      fg.position.x = mm((k0 + k1) / 2);
      g.add(fg);
      const f = fjeder(T, mm(1.8), mm(0.45), mm(R_KOMM[1] + L_KUL), mm(29), 4, stål);
      f.traverse((o) => (o.userData.åben = true));
      fg.add(f);
      const vej = (s > 0 ? [[(k0 + k1) / 2, 30.5, -2], [132, 42, -3], [118, 56, -3], [X_KLEM - 9, 62, -2]] : [[(k0 + k1) / 2, -30.5, -2], [150, -40, -30], [152, 0, -46], [140, 50, -20], [X_KLEM + 9, 62, -2]]).map(([a, b, c]) => new T.Vector3(mm(a), mm(b), mm(c)));
      g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(vej), 24, mm(0.9), 6, false), tråd));
    }
    ring(statAkse, k1 + 2, k1 + 4, R_KOMM[1] + 3, D_HUS / 2 - 4, isolering);
    // Klemkassen ovenpå (skåret over) med klemrækken og forskruningen i enden
    const [kx0, kx1] = [X_KLEM - 30, X_KLEM + 30];
    kasse(kx0, kx1, A_KLEM - 3, A_KLEM, -25, 25, kasseMat);
    kasse(kx0, kx0 + 3, D_HUS / 2 - 3, A_KLEM - 3, -25, 25, kasseMat);
    kasse(kx1 - 3, kx1, D_HUS / 2 - 3, A_KLEM - 3, -25, 25, kasseMat);
    kasse(kx0 + 3, kx1 - 3, D_HUS / 2 - 3, A_KLEM - 3, -25, -22, kasseMat);
    kasse(X_KLEM - 14, X_KLEM + 14, 56, 62, -12, 12, isolering);
    for (const dx of [-9, 9]) {
      const klemme = new T.Mesh(new T.CylinderGeometry(mm(2.5), mm(2.5), mm(6), 16), messing);
      klemme.position.set(mm(X_KLEM + dx), mm(65), 0);
      g.add(klemme);
    }
    const forskruning = new T.Mesh(new T.CylinderGeometry(mm(8), mm(8), mm(14), 6), aluMørk);
    forskruning.rotation.z = Math.PI / 2;
    forskruning.position.set(mm(kx1 + 7), mm(70), 0);
    g.add(forskruning);

    const stil = (t: number) => {
      const ψ = 2.4 * t;
      rotor.rotation.x = ψ;
      for (const kg of kugleGrupper) kg.rotation.x = 0.4 * ψ;
    };
    stil(0);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x - MIDT), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        tg_aksel: p(15, D_AKSEL / 2),
        tg_lejer: p(X_LEJE[0] + B_LEJE / 2, R_LEJE[1] - 1.5),
        tg_magneter: p((X_ANKER[0] + X_ANKER[1]) / 2, (R_MAGNET[0] + R_MAGNET[1]) / 2),
        tg_anker: p((X_ANKER[0] + X_ANKER[1]) / 2, 24),
        tg_kommutator: p((X_KOMM[0] + X_KOMM[1]) / 2, (R_KOMM[0] + R_KOMM[1]) / 2),
        tg_kul: p((k0 + k1) / 2, R_KOMM[1] + L_KUL / 2),
        tg_klemkasse: p(X_KLEM - 20, A_KLEM, -12),
        tg_flange: p(xf + T_FLANGE / 2, D_FLANGE / 2 - 2),
        tg_spaending: p(X_KLEM + 9, 68),
        tg_polaritet: p(0, D_AKSEL / 2),
        tg_last: p(X_KLEM + 30 + 14, 70),
        tg_rippel: p((X_KOMM[0] + X_KOMM[1]) / 2, -(R_KOMM[0] + R_KOMM[1]) / 2),
      },
      kamera: { position: [3.2, 4.6, 10.6], mål: [0, 0.4, -0.6] },
      opdater(t) {
        stil(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

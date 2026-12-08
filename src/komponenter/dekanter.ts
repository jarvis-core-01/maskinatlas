// Dekanter (dekantercentrifuge til slamafvanding) Alfa Laval Aldec 20, tegnet efter Alfa Laval's produktblad "Alfa
// Laval Aldec Decanter Centrifuges" (200010628-10-EN-GB): længde, bredde og højde og den nummererede snittegning af
// den roterende del, og det tekniske ark for en Aldec 20 til slamafvanding (tromlens diameter, konusvinklen,
// sneglens stigning, omdrejningstallet og gearet). Tromlens længde, huset, rammen og drevet er antaget; det står i
// kilde.antaget.
// Aksen ligger langs x. x = 0 er tromlens endevæg ved væskeudløbet; konussen og faststofudløbet er mod +x, og
// gearet sidder mod −x. Forsiden (z > 0) er skåret væk. Sneglen drejer; tromlen er rund og står stille på tegningen.
import type * as THREE from 'three';
import { drej, materialer, modUret, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra produktbladet og det tekniske ark (Aldec 20). Mål i mm.
const L_TOT = 2150; // længde (L)
const B_TOT = 580; // bredde (W)
const H_TOT = 762; // højde (H)
const D_TROMLE = 280; // tromlens diameter
const KONUS = (10 * Math.PI) / 180; // konusvinkel
const STIGNING = 125; // sneglens stigning (ét gænge)

// Antaget
const R = D_TROMLE / 2; // tromlens indre radius
const VÆG = 10;
const L_CYL = 765; // den cylindriske del
const R_UD = 87; // faststofudløbets radius i konussens ende
const L_KON = (R - R_UD) / Math.tan(KONUS); // konussens længde
const X_KON1 = L_CYL + L_KON;
const R_DAM = 100; // væskespejlet (dammene i endevæggen)
const R_NAV = 70; // sneglens nav i den cylindriske del
const X0 = -560; // bagdrevsmotorens ende
const R_DÆK = B_TOT / 2 - 50; // dækslets radius og husets halve bredde
const Y_A = H_TOT - R_DÆK; // aksens højde: dækslet når toppen H

export const dekanter: Komponent = {
  id: 'dekanter',
  titel: 'Dekanter',
  beskrivelse: 'Dekantercentrifuge til afvanding af slam, skåret op: en vandret tromle, der drejer meget hurtigt, så slammet slynges ud mod væggen, og en snegl, der drejer lidt langsommere og skubber det afvandede slam op ad konussen og ud, mens det rensede vand løber ud over dammene i den anden ende.',
  fag: 'Miljøteknik og renseanlæg',
  kilde: {
    titel: 'Alfa Laval Aldec Decanter Centrifuges (product leaflet)',
    udgiver: 'Alfa Laval',
    udgave: '200010628-10-EN-GB',
    url: 'https://assets.alfalaval.com/documents/pb3517209/alfa-laval-aldec-decanter-centrifuge-product-leaflet-en-gb.pdf',
    model: 'Aldec 20 til afvanding af biologisk slam',
    maal: [
      'Dekanterens længde, bredde og højde',
      'Tromlens diameter og konussens vinkel (teknisk ark)',
      'Sneglens stigning (teknisk ark)',
    ],
    antaget: [
      'Tromlens cylindriske længde er sat efter forholdet på snittegningen i produktbladet; konussens længde er regnet ud fra konusvinklen og en antaget radius ved faststofudløbet',
      'Damhøjden, slamlaget, fordeleren og sneglens nav er tegnet efter snittegningen uden mål',
      'Huset, rammen, lejehusene, gearet, motorerne og remtrækket er tegnet uden mål og placeret, så de passer i længden, bredden og højden',
      'Ribberne, der holder damskiven og navet i tromlens ender, og fødeørets tilslutning er antaget eller ikke tegnet',
    ],
    stykliste: 'Den nummererede snittegning af den roterende del i produktbladet',
    bilag: [
      {
        titel: 'Technical specification, Decanter Aldec 20',
        udgiver: 'Alfa Laval',
        udgave: '2019',
        url: 'https://assets.alfalaval.com/documents/p42b1333b/alfa-laval-aldec-20-technical-sheet.pdf',
        brugtTil: 'Tromlens diameter, konusvinklen, sneglens stigning, omdrejningstallet, gearets type og faststofudløbet',
      },
    ],
  },
  dele: [
    { navn: 'Gear', label: 'de_gear' },
    { navn: 'Væskeudløb', label: 'de_vaeske' },
    { navn: 'Snegl', label: 'de_snegl' },
    { navn: 'Tromlens væg', label: 'de_tromle' },
    { navn: 'Fordeler', label: 'de_fordeler' },
    { navn: 'Konus', label: 'de_konus' },
    { navn: 'Faststofudløb', label: 'de_fast' },
    { navn: 'Fødeør', label: 'de_foed' },
  ],
  labels: [
    { id: 'de_tromle', lag: 'dele', gruppe: 'Tromle og snegl', navn: 'Tromle', def: 'Den vandrette tromle af rustfrit stål drejer meget hurtigt. Slammet slynges ud mod væggen og lægger sig som et lag, mens vandet står som en ring inden for det.' },
    { id: 'de_snegl', lag: 'dele', gruppe: 'Tromle og snegl', navn: 'Snegl', def: 'Sneglen inde i tromlen drejer samme vej, men lidt langsommere. Forskellen skubber slammet langs væggen hen mod konussen. Sneglens kanter er beskyttet mod slid med hårde fliser.' },
    { id: 'de_konus', lag: 'dele', gruppe: 'Tromle og snegl', navn: 'Konus', def: 'I konussen skubbes slammet op over væskespejlet. Her løber det sidste vand fra, før slammet kastes ud. Jo længere stykke slammet skubbes over væskespejlet, jo tørrere bliver det.' },
    { id: 'de_fordeler', lag: 'dele', gruppe: 'Tromle og snegl', navn: 'Fordeler', def: 'Slammet kommer ind gennem fødeøret i midten og bliver sat i rotation i fordeleren, før det løber ud i tromlen. En blid acceleration giver mindre slid og mindre turbulens.' },
    { id: 'de_gear', lag: 'dele', gruppe: 'Tromle og snegl', navn: 'Gear', def: 'Et planetgear mellem tromlen og sneglen giver forskellen i omdrejningstal. Bagdrevsmotoren på gearets aksel styrer forskellen og dermed, hvor hurtigt slammet skubbes ud.' },
    { id: 'de_leje', lag: 'dele', gruppe: 'Tromle og snegl', navn: 'Hovedlejer', def: 'Tromlen bæres af et leje i hver ende i et lejehus på rammen. Lejerne smøres med fedt efter et fast skema, og vibrationerne følges, fordi ubalance i tromlen slider hurtigt.' },
    { id: 'de_foed', lag: 'dele', gruppe: 'Hus og udløb', navn: 'Fødeør', def: 'Et fast rør langs aksen fører slammet ind i midten af den drejende tromle. Før slammet kommer ind, tilsættes normalt polymer, så de fine partikler klumper sammen og kan skilles fra.' },
    { id: 'de_vaeske', lag: 'dele', gruppe: 'Hus og udløb', navn: 'Væskeudløb', def: 'Det rensede vand løber ud over dammene i tromlens endevæg. Dammenes højde bestemmer, hvor dyb væskeringen er: dybere giver renere vand, lavere giver tørrere slam.' },
    { id: 'de_fast', lag: 'dele', gruppe: 'Hus og udløb', navn: 'Faststofudløb', def: 'Det afvandede slam kastes ud gennem åbninger rundt om enden af konussen og falder ned i skakten under huset. Åbningerne er foret med hårdmetal, fordi slammet slider.' },
    { id: 'de_hus', lag: 'dele', gruppe: 'Hus og udløb', navn: 'Hus', def: 'Huset med et hængslet dæksel af rustfrit stål omslutter tromlen. Bunden er delt i et rum til vandet og et til slammet, hver med sit udløb.' },
    { id: 'de_motor', lag: 'dele', gruppe: 'Hus og udløb', navn: 'Hovedmotor og kilerem', def: 'Tromlen trækkes af en elmotor med kileremme. Remmene skal have den rigtige stramning; glider de, falder omdrejningstallet, og slammet bliver vådere.' },
    { id: 'de_ramme', lag: 'dele', gruppe: 'Hus og udløb', navn: 'Ramme', def: 'Hele dekanteren står på en stiv ramme med vibrationsdæmpere under benene, så rystelserne ikke går ud i bygningen.' },
    { id: 'de_g', lag: 'tryk', navn: 'Centrifugalkraft', def: 'Tromlen drejer så hurtigt, at slammet påvirkes af flere tusinde gange tyngdekraften. Derfor bundfælder partiklerne sig på sekunder, hvor det i en tank tager timer. Kraften vokser med radius og med omdrejningstallet i anden.' },
    { id: 'de_diff', lag: 'tryk', navn: 'Differenshastighed', def: 'Forskellen i omdrejningstal mellem tromlen og sneglen. Lille forskel holder slammet længere i tromlen, så det bliver tørrere; stor forskel giver plads til mere slam, men vådere kage og mere slam i vandet.' },
    { id: 'de_dam', lag: 'tryk', navn: 'Væskedybde', def: 'Afstanden fra tromlens væg til væskespejlet, sat af dammene. Den bestemmer, hvor længe vandet bliver i tromlen, og hvor langt op ad konussen slammet skal skubbes, før det er tørt.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 700; // 1 enhed = 700 mm
    const FOR: Kile = [Math.PI / 2, (3 * Math.PI) / 2];
    const gruppe = new T.Group();
    // Drejede dele om en akse langs x gennem (y, z)
    const akse = (y: number, z = 0) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.position.set(0, mm(y), mm(z));
      gruppe.add(g);
      return (pkt: [number, number][], mat: THREE.Material, kile: Kile | null = FOR) => {
        g.add(drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, kile ? { kile } : {}));
      };
    };
    const rK = (x: number) => (x <= L_CYL ? R : R - (x - L_CYL) * Math.tan(KONUS)); // tromlens indre radius
    const brun = (farve: number, gennemsigtig = false) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.9, side: T.DoubleSide, clippingPlanes: snit, ...(gennemsigtig ? { transparent: true, opacity: 0.45, depthWrite: false } : {}) });

    // Tromlen: endevæg med dammene, cylinder, konus, faststofudløbet (en åben ring) og navet i den anden ende
    const tromle = akse(Y_A);
    tromle([[40, -40], [R_DAM, -40], [R_DAM, -VÆG], [40, -VÆG]], m.hus);
    tromle([[R_DAM + 12, -40], [R + VÆG, -40], [R + VÆG, L_CYL], [rK(X_KON1) + VÆG, X_KON1], [rK(X_KON1), X_KON1], [R, L_CYL], [R, -VÆG], [R_DAM + 12, -VÆG]], m.hus);
    tromle([[25, X_KON1 + 26], [rK(X_KON1) + VÆG, X_KON1 + 26], [rK(X_KON1) + VÆG, X_KON1 + 46], [55, X_KON1 + 46], [55, X_KON1 + 165], [25, X_KON1 + 165]], m.hus);
    tromle([[25, -150], [50, -150], [50, -40], [25, -40]], m.hus);
    // Slamlaget på væggen (bliver tykkere mod konussen og følger konussen) og væskeringen inden for det
    const kage = (x: number) => 3 + 17 * Math.min(1, x / L_CYL);
    const nK = 24;
    const kagePkt: [number, number][] = [];
    for (let i = 0; i <= nK; i++) {
      const x = (X_KON1 * i) / nK;
      kagePkt.push([rK(x), x]);
    }
    for (let i = nK; i >= 0; i--) {
      const x = (X_KON1 * i) / nK;
      kagePkt.push([rK(x) - kage(x), x]);
    }
    tromle(kagePkt, brun(0x5b3f24));
    const xStrand = L_CYL + (R - R_DAM - kage(L_CYL)) / Math.tan(KONUS); // hvor væskespejlet møder slamlaget i konussen
    const vandPkt: [number, number][] = [[R_DAM, 0], [R - kage(0), 0], [R - kage(L_CYL), L_CYL], [R_DAM, xStrand]];
    tromle(vandPkt, brun(0x6f8a96, true));

    // Sneglen: navet med fordeleren og et gænge med stigningen fra databladet (drejer)
    const snegl = new T.Group();
    snegl.position.y = mm(Y_A);
    gruppe.add(snegl);
    const navG = new T.Group();
    navG.rotation.y = Math.PI / 2;
    snegl.add(navG);
    const xF = L_CYL - 70; // fordeleren
    navG.add(drej(T, ([[30, -15], [R_NAV, -15], [R_NAV, xF - 30], [R_NAV - 8, xF - 30], [R_NAV - 8, xF + 30], [R_NAV, xF + 30], [R_NAV, L_CYL], [55, X_KON1 - 5], [30, X_KON1 - 5]] as [number, number][]).map(([r, x]) => [mm(r), mm(x)] as [number, number]), m.roterende));
    const rNav = (x: number) => (x <= L_CYL ? R_NAV : R_NAV - ((x - L_CYL) / L_KON) * (R_NAV - 55));
    const tyk = 6;
    const trin = Math.round((X_KON1 / STIGNING) * 64);
    const pos: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= trin; i++) {
      const x = (X_KON1 * i) / trin;
      const φ = (2 * Math.PI * x) / STIGNING;
      const c = Math.cos(φ);
      const s = Math.sin(φ);
      const ri = rNav(x) - 1;
      const ry = rK(Math.min(X_KON1, x + tyk)) - 3;
      for (const [r, dx] of [[ri, 0], [ry, 0], [ry, tyk], [ri, tyk]] as const) pos.push(mm(x + dx), mm(r * c), mm(r * s));
    }
    for (let i = 0; i < trin; i++) {
      for (let k = 0; k < 4; k++) {
        const a = i * 4 + k;
        const b = i * 4 + ((k + 1) % 4);
        idx.push(a, a + 4, b, b, a + 4, b + 4);
      }
    }
    idx.push(0, 1, 2, 0, 2, 3);
    const e = trin * 4;
    idx.push(e, e + 2, e + 1, e, e + 3, e + 2);
    const gGeo = new T.BufferGeometry();
    gGeo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    gGeo.setIndex(idx);
    gGeo.computeVertexNormals();
    snegl.add(new T.Mesh(gGeo, m.roterende));

    // Fødeøret (står stille) langs aksen fra højre ind til fordeleren, med indløbsflange
    const fød = akse(Y_A);
    fød([[16, xF], [22, xF], [22, X0 + L_TOT - 18], [60, X0 + L_TOT - 18], [60, X0 + L_TOT], [16, X0 + L_TOT]], m.staalSnit);

    // Gear, kobling og bagdrevsmotor til venstre, hovedlejer i hver ende
    const drev = akse(Y_A);
    drev([[0.01, -300], [115, -300], [115, -160], [0.01, -160]], m.roterende);
    drev([[0.01, -330], [45, -330], [45, -300], [0.01, -300]], m.staalSnit);
    drev([[0.01, X0], [85, X0], [85, -335], [0.01, -335]], m.hus);
    for (const [x, ri] of [[-135, 50], [X_KON1 + 95, 55]]) drev([[ri, x - 25], [ri + 35, x - 25], [ri + 35, x + 25], [ri, x + 25]], m.lejeSnit);

    // Huset: dæksel og bund med et rum til væsken og et til slammet; skakte under udløbene
    const X_H0 = -80;
    const X_H1 = X_KON1 + 50;
    const Y_B = 140; // husets bund
    const halv = R_DÆK;
    const bue = (ind: number) =>
      Array.from({ length: 33 }, (_, i) => {
        const v = Math.PI - (i / 32) * Math.PI;
        return [(R_DÆK - ind) * Math.cos(v), Y_A + (R_DÆK - ind) * Math.sin(v)] as [number, number];
      });
    const ydre = (ind: number) => {
      const p: [number, number][] = [];
      for (let i = 0; i <= 32; i++) {
        const v = Math.PI - (i / 32) * Math.PI;
        p.push([(R_DÆK - ind) * Math.cos(v), Y_A + (R_DÆK - ind) * Math.sin(v)]);
      }
      p.push([halv - ind, Y_B + ind], [-(halv - ind), Y_B + ind]);
      return p;
    };
    // Formens x er verdens −z (skiven drejes, så den går langs x)
    const skive = (pkt: [number, number][], huller: [number, number][][], x0: number, x1: number, mat: THREE.Material) => {
      const f = new T.Shape(pkt.map(([z, y]) => new T.Vector2(mm(z), mm(y))));
      for (const h of huller) f.holes.push(new T.Path(h.map(([z, y]) => new T.Vector2(mm(z), mm(y)))));
      const s = new T.Mesh(new T.ExtrudeGeometry(modUret(T, f, 24), { depth: mm(x1 - x0), bevelEnabled: false, curveSegments: 24 }), mat);
      s.rotation.y = Math.PI / 2;
      s.position.x = mm(x0);
      return s;
    };
    const hus = new T.Group();
    // Dækslet og siderne uden bund (over udløbene)
    const åben = (ind: number): [number, number][] => [[-halv, Y_B], ...bue(0), [halv, Y_B], [halv - ind, Y_B], ...bue(ind).reverse(), [-(halv - ind), Y_B]];
    const ring = (x0: number, x1: number) => skive(ydre(0), [ydre(6).reverse()], x0, x1, m.hus);
    const cirkelHul = (r: number) => Array.from({ length: 32 }, (_, i) => [r * Math.cos((-i / 32) * 2 * Math.PI), Y_A + r * Math.sin((-i / 32) * 2 * Math.PI)] as [number, number]);
    hus.add(skive(åben(6), [], X_H0, 60, m.hus), ring(60, X_KON1 - 20), skive(åben(6), [], X_KON1 - 20, X_H1, m.hus));
    for (const [x0, x1, r] of [[X_H0 - 6, X_H0, 60], [X_H1, X_H1 + 6, 60], [54, 60, R + VÆG + 15], [X_KON1 - 26, X_KON1 - 20, rK(X_KON1 - 26) + VÆG + 15]] as const) {
      hus.add(skive(ydre(0), [cirkelHul(r)], x0, x1, m.hus));
    }
    // Skakte: fire plader under hvert udløb
    for (const [x0, x1] of [[X_H0, 54], [X_KON1 - 20, X_H1]] as const) {
      for (const s of [-1, 1]) {
        const side = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(Y_B), mm(6)), m.hus);
        side.position.set(mm((x0 + x1) / 2), mm(Y_B / 2), mm(s * (halv - 40)));
        const ende = new T.Mesh(new T.BoxGeometry(mm(6), mm(Y_B), mm(2 * (halv - 40))), m.hus);
        ende.position.set(mm(s < 0 ? x0 : x1), mm(Y_B / 2), 0);
        hus.add(side, ende);
      }
    }
    gruppe.add(hus);

    // Rammen: bjælker langs siderne, ben med dæmpere og søjler under lejehusene
    const ramme = new T.Group();
    for (const s of [-1, 1]) {
      const bjælke = new T.Mesh(new T.BoxGeometry(mm(L_TOT - 40), mm(60), mm(60)), m.fod);
      bjælke.position.set(mm(X0 + L_TOT / 2), mm(90), mm(s * (B_TOT / 2 - 30)));
      ramme.add(bjælke);
      for (const x of [X0 + 60, X0 + L_TOT - 60]) {
        const ben = new T.Mesh(new T.BoxGeometry(mm(60), mm(60), mm(60)), m.gummi);
        ben.position.set(mm(x), mm(30), mm(s * (B_TOT / 2 - 30)));
        ramme.add(ben);
      }
    }
    for (const x of [-135, X_KON1 + 95]) {
      const søjle = new T.Mesh(new T.BoxGeometry(mm(70), mm(Y_A - 85 - 120), mm(B_TOT - 120)), m.fod);
      søjle.position.set(mm(x), mm(120 + (Y_A - 85 - 120) / 2), 0);
      ramme.add(søjle);
    }
    const tværX = [X0 + 80, -380, -135, X_KON1 + 95, X0 + L_TOT - 80];
    for (const x of tværX) {
      const tvær = new T.Mesh(new T.BoxGeometry(mm(60), mm(60), mm(B_TOT - 60)), m.fod);
      tvær.position.set(mm(x), mm(90), 0);
      ramme.add(tvær);
    }
    // Søjle under bagdrevsmotoren
    const motorFod = new T.Mesh(new T.BoxGeometry(mm(180), mm(Y_A - 85 - 120), mm(200)), m.fod);
    motorFod.position.set(mm(X0 + 115), mm(120 + (Y_A - 85 - 120) / 2), 0);
    ramme.add(motorFod);
    gruppe.add(ramme);

    // Hovedmotoren bag tromlen ved højre ende og kileremmen til remskiven på tromlens nav
    const Y_M = 270;
    const Z_M = -150;
    const X_SKIVE = X_KON1 + 145;
    const motor = akse(Y_M, Z_M);
    motor([[0.01, X_SKIVE + 40], [110, X_SKIVE + 40], [110, X_SKIVE + 340], [0.01, X_SKIVE + 340]], m.hus);
    const motorBen = new T.Mesh(new T.BoxGeometry(mm(260), mm(Y_M - 110 - 120), mm(160)), m.fod);
    motorBen.position.set(mm(X_SKIVE + 190), mm(120 + (Y_M - 110 - 120) / 2), mm(Z_M));
    const motorTvær = new T.Mesh(new T.BoxGeometry(mm(60), mm(60), mm(B_TOT - 60)), m.fod);
    motorTvær.position.set(mm(X_SKIVE + 190), mm(90), 0);
    gruppe.add(motorBen, motorTvær);
    motor([[0.01, X_SKIVE - 15], [55, X_SKIVE - 15], [55, X_SKIVE + 15], [0.01, X_SKIVE + 15]], m.staalSnit);
    drev([[55, X_SKIVE - 15], [110, X_SKIVE - 15], [110, X_SKIVE + 15], [55, X_SKIVE + 15]], m.staalSnit);
    const remPkt: THREE.Vector3[] = [];
    const yA = Y_A;
    const omkreds = (cy: number, cz: number, r: number, fra: number, til: number) => {
      for (let i = 0; i <= 12; i++) {
        const v = fra + ((til - fra) * i) / 12;
        remPkt.push(new T.Vector3(mm(X_SKIVE), mm(cy + r * Math.sin(v)), mm(cz + r * Math.cos(v))));
      }
    };
    const retning = Math.atan2(Y_M - yA, Z_M);
    omkreds(yA, 0, 113, retning + Math.PI / 2, retning + (3 * Math.PI) / 2);
    omkreds(Y_M, Z_M, 58, retning - Math.PI / 2, retning + Math.PI / 2);
    const rem = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(remPkt, true), 64, mm(7), 8, true), m.gummi);
    gruppe.add(rem);

    // Strømme: slam ind gennem fødeøret, vand ud over dammene, afvandet slam op ad konussen og ud
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(Y_A + y), mm(z)] as [number, number, number]);
    const ind = strømbånd(T, [P([[X0 + L_TOT + 80, 0, 0], [X_KON1 + 100, 0, 0], [xF + 20, 0, 0], [xF, -40, -20], [xF - 20, -R_DAM - 15, -30]])], { start: 0x9c7b4f, radius: mm(10), fart: 0.3, antal: 14, opacitet: 0.9 });
    const vandVej = [
      [[xF - 40, 112, -20], [L_CYL / 2, 110, -30], [40, 108, -30], [-25, 106, -25], [-55, 160, -60], [-60, 60, -175], [-60, -200, -120], [-60, -Y_A + 40, -60]],
      [[xF - 40, -112, 20], [L_CYL / 2, -110, -30], [40, -108, -30], [-25, -106, -25], [-55, -170, -40], [-60, -Y_A + 40, -60]],
    ];
    const vand = strømbånd(T, vandVej.map(P), { start: TRYKFARVER.lav, radius: mm(9), fart: 0.3, antal: 14, opacitet: 0.9 });
    const fast = strømbånd(T, [P([[xF - 30, -R + 8, -12], [L_CYL, -R + 10, -14], [(L_CYL + X_KON1) / 2, -(R + rK(X_KON1)) / 2 + 10, -14], [X_KON1 + 30, -rK(X_KON1) - 30, -12], [X_KON1 + 40, -Y_A + 40, -10]])], { start: 0x6b4a2b, radius: mm(11), fart: 0.15, antal: 10, opacitet: 0.95 });
    gruppe.add(ind.gruppe, vand.gruppe, fast.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        de_tromle: p(L_CYL / 2, Y_A - R - VÆG / 2),
        de_snegl: p(L_CYL * 0.35, Y_A + R_NAV),
        de_konus: p((L_CYL + X_KON1) / 2, Y_A - (R + rK(X_KON1)) / 2 - VÆG),
        de_fordeler: p(xF, Y_A + R_NAV - 4),
        de_gear: p(-230, Y_A + 115),
        de_leje: p(X_KON1 + 95, Y_A + 88),
        de_foed: p(X0 + L_TOT - 60, Y_A + 22),
        de_vaeske: p(-25, Y_A + R_DAM - 6),
        de_fast: p(X_KON1 + 13, Y_A - rK(X_KON1) - 4),
        de_hus: p(500, Y_A + R_DÆK - 3, -60),
        de_motor: p(X_SKIVE + 190, Y_M + 110, Z_M),
        de_ramme: p(X0 + L_TOT / 2, 120, -(B_TOT / 2 - 30)),
        de_g: p(L_CYL * 0.6, Y_A - R + 10),
        de_diff: p(L_CYL * 0.15, Y_A - R_NAV),
        de_dam: p(10, Y_A + R_DAM),
      },
      lagObjekter: { tryk: [ind.gruppe, vand.gruppe, fast.gruppe] },
      kamera: { position: [0.85, 1.55, 3.7], mål: [0.72, 0.55, 0] },
      opdater(t) {
        snegl.rotation.x = -t * 1.5;
        ind.opdater(t);
        vand.opdater(t);
        fast.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        foed: { punkt: p(X0 + L_TOT, Y_A), retning: new T.Vector3(1, 0, 0), dn: 32 },
      },
    };
  },
};

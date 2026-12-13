// Kardanaksel (gelenkwelle med to krydsled og længdeudligning) Spicer GWB 687/688.20, udførelse 0.02, tegnet efter
// Spicer Gelenkwellenbaus katalog over industrikardanaksler (J3314-15, januar 2015): databladet for serie 687/688 (s. 12–13:
// flange, boltehullernes delekreds, centrering, svingdiameter, rør, notaksel, afstanden fra flange til leddets midte, længde og
// længdeudligning), krydssættets mål (s. 30: lejekoppernes diameter og krydsets spændvidde), hoveddelene (s. 34) og
// kinematikken for krydsled (s. 36–38: ujævn gang i ét led og Z-placering med to led).
// Akslen ligger i xy-planet: den indgående flange vender mod −x, akslen drejer om x, og mellemakslen hælder nedad med
// bøjningsvinklen. Den udgående flange er parallel med den indgående (Z-placering). Gaflernes og krydsenes stilling regnes
// hvert frame ud fra krydsleddets kinematik, så mellemakslen drejer ujævnt, og den udgående aksel drejer jævnt.
// Dækrøret og glidemuffen er skåret over i planet z = 0 gennem aksen (forsiden fjernet), så notakslen ses inde i muffen.
import type * as THREE from 'three';
import { cylZ, drej, materialer, modUret } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet for 687/688.20 (s. 12–13) og krydssættet (s. 30). Mål i mm.
const A = 120; // flangens diameter
const K = 98; // svingdiameter: det største, der drejer ved leddene
const B_HUL = 101.5; // boltehullernes delekreds
const C_CENT = 75; // centreringens diameter (H7: en forsænkning i flangen)
const F_CENT = 2.5; // centreringens dybde
const G = 8; // flangens tykkelse
const H_HUL = 10.25; // boltehullernes diameter
const I_HUL = 8; // antal boltehuller
const M = 54; // fra flangens anlægsflade til leddets midte
const S = { d: 76.2, t: 2.4 }; // røret
const W = { d: 40, m: 1.5 }; // notakslen efter DIN 5480
const LZ_MIN = 379; // korteste længde mellem flangerne
const LA = 70; // længdeudligning
const BETA_MAX = 25; // største bøjningsvinkel pr. led
const KOP = { d: 30.2, spænd: 81.8 }; // lejekoppernes diameter og krydsets spændvidde over kopbundene
// Antaget: længden er sat midt i udligningen, bøjningsvinklen til tolv grader; gaflernes arme, øjnenes vægtykkelse, krydsets
// krop og tappe, muffens og dækrørets diameter og længder er tegnet efter billederne i kataloget (s. 12 og 34)
const LZ = LZ_MIN + LA / 2;
const BETA = 12;
const ØJE = { r: 20, ind: 26, ud: 44 }; // gaffeløjets radius og dets radiale udstrækning (hjørnet når ud til K/2)
const ARM = { base: 46, halv: 14 }; // armens rod fra leddets midte og halve bredde (smallere end øjet, så øjet står frem)
const ROR_GAFFEL = { base: 46 };

export const kardanaksel: Komponent = {
  id: 'kardanaksel',
  titel: 'Kardanaksel',
  beskrivelse: 'Aksel med et krydsled i hver ende og en notaksel, der kan glide i en muffe, så længden kan ændre sig. Den fører drejningsmomentet mellem to aksler, der ikke flugter. Hvert led drejer ujævnt, når det er bøjet; med to lige store vinkler, parallelle aksler i begge ender og gaflerne på mellemakslen i samme plan går ujævnheden ud, så den udgående aksel drejer jævnt.',
  fag: 'Vedligeholdsteknik',
  kilde: {
    titel: 'Driveshafts for Industrial Applications',
    udgiver: 'Spicer Gelenkwellenbau (kopi hos CARiD)',
    udgave: 'J3314-15, januar 2015',
    url: 'https://www.carid.com/images/spicer/pdf/j3314-15-catalog.pdf',
    model: 'GWB 687/688.20 i udførelse 0.02 med længdeudligning og rør',
    maal: [
      'Flangens diameter og tykkelse, antal, diameter og delekreds for boltehullerne og centreringens diameter og dybde',
      'Svingdiameteren, afstanden fra flangen til leddets midte, rørets diameter og godstykkelse og notakslens diameter og modul',
      'Den korteste længde, længdeudligningen og den største bøjningsvinkel',
      'Krydssættet: lejekoppernes diameter og krydsets spændvidde',
      'Hoveddelene: flangegaffel, krydssæt, rørgaffel, rør, glidemuffe, gaffelaksel og dækrør',
      'Kinematikken: ét bøjet led drejer ujævnt; to led med lige store vinkler, parallelle ind- og udgående aksler og gaflerne på mellemakslen i samme plan drejer jævnt',
    ],
    antaget: [
      'Længden er sat midt i længdeudligningen og bøjningsvinklen til knap halvdelen af den største',
      'Gaflernes arme og øjne, krydsets krop og tappe, glidemuffens og dækrørets diameter og længder er tegnet efter billederne i kataloget',
      'Notakslens tænder er tegnet med rette flanker, nålelejerne i lejekopperne er ikke tegnet, og låseringene i øjnene og boltehullernes stilling i forhold til gaflen er antaget',
    ],
    stykliste: 'Hoveddelene af kardanaksler i serie seks hundrede syvogfirs og otteogfirs i katalogets afsnit om konstruktionen',
  },
  dele: [
    { navn: 'Flangegafler', label: 'kd_flange' },
    { navn: 'Krydssæt med lejekopper', label: 'kd_kryds' },
    { navn: 'Rørgaffel', label: 'kd_rorgaffel' },
    { navn: 'Rør', label: 'kd_ror' },
    { navn: 'Glidemuffe', label: 'kd_muffe' },
    { navn: 'Gaffelaksel med notaksel', label: 'kd_not' },
    { navn: 'Dækrør', label: 'kd_daekror' },
  ],
  labels: [
    { id: 'kd_flange', lag: 'dele', gruppe: 'Led', navn: 'Flangegaffel', def: 'Gaflen med flangen, der boltes til den drivende eller den drevne maskines flange. En forsænkning i flangen passer på modflangens krave, så akslen sidder centreret.' },
    { id: 'kd_kryds', lag: 'dele', gruppe: 'Led', navn: 'Krydssæt', def: 'Et kryds med fire tappe og en lejekop på hver tap. Kopperne sidder i gaflernes lukkede øjne. Krydset lader de to gafler dreje sammen, selv om akslerne står i en vinkel.' },
    { id: 'kd_rorgaffel', lag: 'dele', gruppe: 'Led', navn: 'Rørgaffel', def: 'Gaflen, der sidder fast på røret og bærer det andet kryds.' },
    { id: 'kd_ror', lag: 'dele', gruppe: 'Mellemaksel', navn: 'Rør', def: 'Det hule rør er let og stift mod vridning. Dets længde bestemmer, hvor langt der er mellem leddene.' },
    { id: 'kd_muffe', lag: 'dele', gruppe: 'Mellemaksel', navn: 'Glidemuffe', def: 'Muffen sidder fast på røret og har indvendige noter. Notakslen kan glide i den, så akslen bliver længere eller kortere, når maskinerne bevæger sig i forhold til hinanden.' },
    { id: 'kd_not', lag: 'dele', gruppe: 'Mellemaksel', navn: 'Gaffelaksel med notaksel', def: 'Gaflen ved det første kryds sidder på en aksel med udvendige noter, der griber i muffens noter. Noterne fører momentet og lader akslen glide på langs. De er belagt med plast, så de glider let og kræver lidt vedligehold.' },
    { id: 'kd_daekror', lag: 'dele', gruppe: 'Mellemaksel', navn: 'Dækrør', def: 'Røret sidder på gaffelakslen og dækker noterne, så snavs og vand ikke kommer ind til dem.' },
    { id: 'kd_vinkel', lag: 'effekt', navn: 'Bøjningsvinkel og jævn gang', def: 'I et bøjet krydsled drejer den udgående side skiftevis lidt foran og lidt bagefter den indgående, to gange pr. omdrejning, og jo større vinklen er, jo mere. Her drejer mellemakslen derfor ujævnt. Med lige store vinkler i begge led, parallelle ind- og udgående aksler (Z-placering som her) og gaflerne på mellemakslen i samme plan ophæver de to led hinanden, og den udgående flange drejer jævnt med den indgående.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 60; // 1 enhed = 60 mm
    const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
    const gruppe = new T.Group();

    // Akserne og leddenes midter (mm): den indgående flanges anlægsflade i x = 0
    const β = (BETA * Math.PI) / 180;
    const a1 = v(1, 0, 0);
    const a2 = v(Math.cos(β), -Math.sin(β), 0);
    const a3 = v(1, 0, 0);
    const L12 = LZ - 2 * M;
    const J1 = v(M, 0, 0);
    const J2 = J1.clone().addScaledVector(a2, L12);
    gruppe.position.set(-mm((J2.x + M) / 2), -mm(J2.y / 2), 0);

    // Et stykke, der placeres med en ortonormal basis: lokal x langs X, lokal y langs Y, lokal z = X × Y
    const placer = (obj: THREE.Object3D, X: THREE.Vector3, Y: THREE.Vector3, P: THREE.Vector3) => {
      const Z = X.clone().cross(Y);
      obj.matrixAutoUpdate = false;
      obj.matrix.makeBasis(X, Y, Z).setPosition(mm(P.x), mm(P.y), mm(P.z));
      obj.matrixWorldNeedsUpdate = true;
    };
    // Drejet del om lokal x (profil [r, x] i mm)
    const omX = (pkt: [number, number][], mat: THREE.Material, far: THREE.Object3D) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2; // drej-aksen z → x
      g.add(drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, { segmenter: 64 }));
      far.add(g);
      return g;
    };
    // Flad form i (y, z) trukket langs lokal x fra x0 til x1
    const langsX = (form: THREE.Shape, x0: number, x1: number, mat: THREE.Material, far: THREE.Object3D) => {
      const geo = new T.ExtrudeGeometry(modUret(T, form, 48), { depth: mm(x1 - x0), bevelEnabled: false, curveSegments: 48 });
      geo.rotateY(Math.PI / 2); // (u, v, w) → (w, v, −u): formens u bliver −z
      geo.translate(mm(x0), 0, 0);
      const me = new T.Mesh(geo, mat);
      far.add(me);
      return me;
    };
    const cirkel = (y: number, z: number, r: number) => new T.Path().absarc(mm(-z), mm(y), mm(r), 0, 2 * Math.PI, true);

    // Gaflen: lokal x fra roden mod leddets midte (x = 0), armene langs ±y. Roden er en flange eller et nav.
    const gaffel = (rod: 'flange' | 'nav', mat: THREE.Material) => {
      const g = new T.Group();
      for (const s of [1, -1]) {
        const arm = new T.Group();
        arm.scale.y = s;
        // Armen set fra siden (x, r), trukket ud i tykkelsen ±ARM.halv
        const f = new T.Shape([
          new T.Vector2(mm(-ARM.base), mm(21)), new T.Vector2(mm(-ARM.base), mm(ØJE.ud)), new T.Vector2(0, mm(ØJE.ud)),
          new T.Vector2(0, mm(ØJE.ind)), new T.Vector2(mm(-22), mm(ØJE.ind)), new T.Vector2(mm(-32), mm(21)),
        ]);
        // Afrundede kanter: affasningen ligger inden for omridset og tykkelsen (bevelOffset = −bevelSize)
        const b = 3;
        const geo = new T.ExtrudeGeometry(f, {
          depth: mm(2 * ARM.halv - 2 * b), bevelEnabled: true, bevelThickness: mm(b), bevelSize: mm(b), bevelOffset: -mm(b), bevelSegments: 3,
        });
        geo.translate(0, 0, -mm(ARM.halv - b));
        arm.add(new T.Mesh(geo, mat));
        // Øjet: et rør om den radiale akse med boringen til lejekoppen
        const øje = cylZ(T, mm(ØJE.r), mm(ØJE.ind), mm(ØJE.ud), mat, mm(KOP.d / 2), 40);
        øje.rotation.x = -Math.PI / 2; // z → y
        arm.add(øje);
        g.add(arm);
      }
      if (rod === 'flange') {
        // Flangen med forsænkningen til centreringen og otte boltehuller (forskudt en halv deling fra armene)
        const ring = new T.Shape().absarc(0, 0, mm(A / 2), 0, 2 * Math.PI, false);
        ring.holes.push(new T.Path().absarc(0, 0, mm(C_CENT / 2), 0, 2 * Math.PI, true));
        for (let k = 0; k < I_HUL; k++) {
          const w = ((k + 0.5) * 2 * Math.PI) / I_HUL;
          ring.holes.push(cirkel((B_HUL / 2) * Math.cos(w), (B_HUL / 2) * Math.sin(w), H_HUL / 2));
        }
        langsX(ring, -M, -ARM.base, mat, g);
        const bund = new T.Shape().absarc(0, 0, mm(C_CENT / 2), 0, 2 * Math.PI, false);
        langsX(bund, -M + F_CENT, -ARM.base, mat, g);
        omX([[0, -ARM.base], [30, -ARM.base], [26, -ARM.base + 8], [0, -ARM.base + 8]], mat, g);
      } else {
        // Navet: en kegleformet bund, der bærer armene helt ud til deres yderkant
        omX([[0, -ARM.base - 12], [30, -ARM.base - 12], [ØJE.ud, -ARM.base - 4], [ØJE.ud, -ARM.base], [26, -ARM.base + 8], [0, -ARM.base + 8]], mat, g);
      }
      gruppe.add(g);
      return g;
    };
    // Krydset: krop, fire tappe og fire lejekopper; armene langs lokal y og z
    const kryds = () => {
      const g = new T.Group();
      g.add(new T.Mesh(new T.BoxGeometry(mm(26), mm(26), mm(26)), m.staal));
      for (const [ax, s] of [[0, 1], [0, -1], [1, 1], [1, -1]] as const) {
        const arm = new T.Group();
        if (ax === 1) arm.rotation.x = Math.PI / 2;
        arm.scale.y = s;
        const tap = new T.Mesh(new T.CylinderGeometry(mm(9), mm(9), mm(16), 24), m.staal);
        tap.position.y = mm(13 + 8);
        arm.add(tap);
        const kop = new T.Mesh(new T.CylinderGeometry(mm(KOP.d / 2 - 0.1), mm(KOP.d / 2 - 0.1), mm(KOP.spænd / 2 - 26.5), 32), m.leje);
        kop.position.y = mm((KOP.spænd / 2 + 26.5) / 2);
        arm.add(kop);
        // Låseringen i øjets boring uden for kopbunden
        const lås = new T.Mesh(new T.TorusGeometry(mm(KOP.d / 2 - 1.2), mm(0.9), 8, 32), m.ramme);
        lås.rotation.x = Math.PI / 2;
        lås.position.y = mm(KOP.spænd / 2 + 1.2);
        arm.add(lås);
        g.add(arm);
      }
      gruppe.add(g);
      return g;
    };

    const gaffel1 = gaffel('flange', m.roterendeHel);
    const gaffel2 = gaffel('nav', m.roterendeHel);
    const gaffel3 = gaffel('nav', m.roterendeHel);
    const gaffel4 = gaffel('flange', m.roterendeHel);
    const kryds1 = kryds();
    const kryds2 = kryds();

    // Mellemakslen langs lokal x fra J1: notakslen (hel), dækrøret og glidemuffen (skåret), rør og overgange
    const mellem = new T.Group();
    gruppe.add(mellem);
    const S_NOT = [ARM.base + 12, 150];
    const S_DÆK = [ARM.base + 12, 118];
    const S_MUF = [100, 160];
    const S_RØR = [168, L12 - ROR_GAFFEL.base - 16];
    const notForm = (rTop: number, rBund: number, indvendig: boolean) => {
      const z = Math.round(W.d / W.m) - 1;
      const pkt: THREE.Vector2[] = [];
      const p = (2 * Math.PI) / z;
      for (let k = 0; k < z; k++) {
        const w = k * p;
        const [ra, rf] = indvendig ? [rBund, rTop] : [rTop, rBund];
        for (const [dw, r] of [[-0.5 * p, rf], [-0.3 * p, rf], [-0.18 * p, ra], [0.18 * p, ra], [0.3 * p, rf]] as const) {
          pkt.push(new T.Vector2(mm(r * Math.cos(w + dw)), mm(r * Math.sin(w + dw))));
        }
      }
      return pkt;
    };
    langsX(new T.Shape(notForm(W.d / 2, W.d / 2 - 1.25 * W.m, false)), S_NOT[0], S_NOT[1], m.staal, mellem);
    // Dækrøret: rør med en bund mod gaffelakslen
    {
      const f = new T.Shape().absarc(0, 0, mm(33), 0, 2 * Math.PI, false);
      f.holes.push(new T.Path().absarc(0, 0, mm(30.6), 0, 2 * Math.PI, true));
      langsX(f, S_DÆK[0] + 2, S_DÆK[1], m.staalSnit, mellem);
      const bund = new T.Shape().absarc(0, 0, mm(33), 0, 2 * Math.PI, false);
      bund.holes.push(new T.Path().absarc(0, 0, mm(W.d / 2 - 1.25 * W.m), 0, 2 * Math.PI, true));
      langsX(bund, S_DÆK[0], S_DÆK[0] + 2, m.staalSnit, mellem);
    }
    // Glidemuffen med indvendige noter, der passer om notakslen
    {
      const f = new T.Shape().absarc(0, 0, mm(30), 0, 2 * Math.PI, false);
      f.holes.push(new T.Path(notForm(W.d / 2 + 0.3, W.d / 2 - 1.25 * W.m + 0.3, true).reverse()));
      langsX(f, S_MUF[0], S_MUF[1], m.roterende, mellem);
    }
    omX([[0, S_MUF[1]], [30, S_MUF[1]], [S.d / 2, S_RØR[0]], [0, S_RØR[0]]], m.roterendeHel, mellem); // overgang til røret
    {
      const f = new T.Shape().absarc(0, 0, mm(S.d / 2), 0, 2 * Math.PI, false);
      f.holes.push(new T.Path().absarc(0, 0, mm(S.d / 2 - S.t), 0, 2 * Math.PI, true));
      langsX(f, S_RØR[0], S_RØR[1], m.roterendeHel, mellem);
      // Svejsesømmene mellem muffe og rør og mellem rør og rørgaffel
      for (const sx of S_RØR) {
        const søm = new T.Mesh(new T.TorusGeometry(mm(S.d / 2), mm(1.3), 8, 64), m.ramme);
        søm.rotation.y = Math.PI / 2;
        søm.position.x = mm(sx);
        mellem.add(søm);
      }
    }
    omX([[0, S_RØR[1]], [S.d / 2, S_RØR[1]], [30, L12 - ROR_GAFFEL.base - 12], [0, L12 - ROR_GAFFEL.base - 12]], m.roterendeHel, mellem);

    // Krydsleddets kinematik: gaflen på den indgående side drejer med θ; krydsets anden arm står vinkelret på både den
    // første arm og mellemakslens akse. Gaflerne på mellemakslen er i samme plan, og den udgående gaffel findes på samme måde.
    const sæt = (θ: number) => {
      const u1 = v(0, Math.cos(θ), Math.sin(θ));
      const u2 = a2.clone().cross(u1).normalize();
      const u4 = a3.clone().cross(u2).normalize();
      placer(gaffel1, a1, u1, J1);
      placer(gaffel2, a2.clone().negate(), u2, J1);
      placer(gaffel3, a2, u2, J2);
      placer(gaffel4, a3.clone().negate(), u4, J2);
      placer(kryds1, u1.clone().cross(u2), u1, J1);
      placer(kryds2, u2.clone().cross(u4), u2, J2);
      placer(mellem, a2, u2, J1);
      return { u1, u2, u4 };
    };

    // Ankre: på runde dele står de stille; på gafler og kryds flyttes de med
    const n2 = v(0, 1, 0).addScaledVector(a2, -a2.y).normalize(); // op, vinkelret på mellemakslen
    const p = (P: THREE.Vector3) => new T.Vector3(mm(P.x), mm(P.y), mm(P.z)).add(gruppe.position); // verdenskoordinater
    const ved = (s: number, r: number, retning: THREE.Vector3) => J1.clone().addScaledVector(a2, s).addScaledVector(retning, r);
    const ankre: Record<string, THREE.Vector3> = {
      kd_flange: p(v(4, A / 2, 0)),
      kd_kryds: p(J1),
      kd_rorgaffel: p(J2),
      kd_ror: p(ved((S_RØR[0] + S_RØR[1]) / 2, S.d / 2, n2)),
      kd_muffe: p(ved(140, 30, n2)),
      kd_not: p(ved(128, W.d / 2 + 0.2, v(0, 0, 1))),
      kd_daekror: p(ved(90, 33, n2)),
      kd_vinkel: p(ved(L12 / 2 + 40, S.d / 2, v(0, 0, 1))),
    };
    const opdaterAnkre = (u: { u1: THREE.Vector3; u2: THREE.Vector3 }) => {
      ankre.kd_kryds.copy(p(J1.clone().addScaledVector(u.u1, KOP.spænd / 2))); // kopbunden i den indgående gaffels øje
      ankre.kd_rorgaffel.copy(p(J2.clone().addScaledVector(a2, -25).addScaledVector(u.u2, ØJE.ud)));
      ankre.kd_flange.copy(p(v(-M + 4, 0, 0).add(J1).addScaledVector(v(0, 1, 0), A / 2)));
    };
    opdaterAnkre(sæt(0.35));

    return {
      gruppe,
      ankre,
      kamera: { position: [2.6, 3.8, 9.1], mål: [0, -0.15, 0] },
      enhedPrMm: mm(1),
      opdater(t) {
        opdaterAnkre(sæt(0.35 + 0.6 * t));
      },
    };
  },
};

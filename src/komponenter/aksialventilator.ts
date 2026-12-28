// Aksialventilator i rør (rørventilator), Systemair AXC 630, tegnet efter Systemairs produktkort (C630AXC, 2024): rørets
// indvendige diameter og længde, flangernes diameter, hulkreds og huller, pladetykkelsen, foden og akshøjden og den
// udvendige klemkasse. Løbehjulet følger van der Spuys afhandling (Stellenbosch 1997) for en ventilatorserie lavet med
// Howden: størrelsen 630/250/7 (nav på 250 mm og syv vinger) og den fælles vinge for hele serien (tabel 4.3: korde og
// strømningsvinkler langs vingen; tykkelse fra teksten), afskåret til rørets diameter, sådan som afhandlingen gør for
// alle størrelser ("blade cropping"). Vingevinklen er sat til middelvinklen mellem ind- og udløb, og krumningen til
// forskellen plus en afvigelse; motoren og ophænget er antaget. Det antagne står i kilde.antaget.
// Rørets akse er x (luften strømmer mod +x), y er op, og forsiden (z > 0) af røret og foden er skåret væk.
import type * as THREE from 'three';
import { drej, materialer, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra Systemairs produktkort (AXC 630, luftretning S, motor 80–112)
const DI = 630; // rørets indvendige diameter
const DA = 720; // flangernes ydre diameter
const TK = 690; // hulkredsen
const HULLER = 12;
const D_HUL = 12;
const S = 3; // pladetykkelsen
const L = 670; // rørets længde
const K = 424; // fodens længde
const M = 570; // fodens bredde
const HF = 425; // fra aksen ned til foden
// Fra van der Spuy (1997): navet og vingerne (tabel 4.3: vingelængde i m, korde i m, β1 og β2 i grader)
const R_NAV = 250 / 2;
const VINGER = 7;
const TABEL: [number, number, number, number][] = [
  [0, 0.0867, 56.29, 30.46],
  [0.0395, 0.085, 61.66, 46.23],
  [0.0789, 0.0834, 65.73, 56.59],
  [0.1184, 0.0817, 68.97, 63.31],
  [0.1579, 0.0801, 71.5, 67.72],
  [0.1776, 0.0794, 72.57, 69.42],
  [0.1974, 0.0784, 73.51, 70.83],
];
const SPALTE = 2; // spidsspalten (antaget)
// Antaget: placering af løbehjul og motor
const X_HJUL = L / 2 - 130; // vingernes midte
const MOTOR = { r: 105, l: 330 };
const OMEGA = 2.2;

export const aksialventilator: Komponent = {
  id: 'aksialventilator',
  titel: 'Aksialventilator',
  beskrivelse: 'Rørventilator med syv vridede vinger på et nav, drevet af en motor, der sidder inde i røret, skåret op. Vingerne giver luften et trykløft i aksens retning. Vinklen mellem vingen og aksen vokser ud mod spidsen, fordi vingen bevæger sig hurtigere længere ude, og efter løbehjulet roterer luften.',
  fag: 'Klimateknik',
  kilde: {
    titel: 'AXC 630, produktkort',
    udgiver: 'Systemair (kopi hos ventilatory.net)',
    udgave: 'C630AXC, Systemair Online katalog, 2024',
    url: 'https://www.ventilatory.net/media/catalog/product/data/ds-axc-630-cz.pdf',
    model: 'AXC 630, luftretning S, motorstørrelse 80–112',
    maal: [
      'Rørets indvendige diameter og længde, pladetykkelsen og flangernes ydre diameter, hulkreds, antal huller og huldiameter (måltabellen)',
      'Fodens længde og bredde og højden fra aksen ned til foden (måltabellen)',
      'Huset af varmforzinket stålplade, nav og vinger af aluminium og den udvendige klemkasse (beskrivelsen)',
      'Navets diameter, vingernes antal og den fælles vinge for serien med korde, strømningsvinkler og tykkelse langs vingen, afskåret til rørets diameter som i afhandlingen (bilaget, tabel 4.3 og teksten)',
    ],
    antaget: [
      'Løbehjulet fra Stellenbosch-serien sat ind i Systemairs hus; Systemairs egne vinger er ikke målsat',
      'Vingevinklen sat til middelvinklen mellem ind- og udløb, og krumningen til forskellen plus fem grader',
      'Vingeprofilet som en NACA-tykkelsesfordeling med cirkelbuekrumning i stedet for afhandlingens F-profil',
      'Spidsspalten på to millimeter; afhandlingen nævner godt en halv millimeter som det bedste',
      'Løbehjulets plads i røret, navets længde og bolte, vingerødderne, motoren med køleribber, motorpladen og stagene',
      'Klemkassens størrelse og plads, flangernes form og fodens plader',
    ],
    stykliste: 'Produktkortets tegning: rør med flanger, løbehjul med nav, motor på ophæng, fod og klemkasse',
    bilag: [
      {
        titel: 'The design of a low-noise rotor-only axial flow fan series (MEng thesis)',
        udgiver: 'S. J. van der Spuy, University of Stellenbosch',
        udgave: 'December 1997',
        url: 'https://scholar.sun.ac.za/server/api/core/bitstreams/ede17b4d-6838-4532-be59-03b2b53ea887/content',
        brugtTil: 'Navets diameter og vingeantallet for størrelsen 630/250/7 og den fælles vinge for serien (korde, strømningsvinkler og tykkelse), afskåret til størrelsen',
      },
    ],
  },
  dele: [
    { navn: 'Vinger', label: 'av_vinge' },
    { navn: 'Nav', label: 'av_nav' },
    { navn: 'Rør med flanger', label: 'av_hus' },
    { navn: 'Motor', label: 'av_motor' },
    { navn: 'Motorophæng', label: 'av_stag' },
    { navn: 'Fod', label: 'av_fod' },
    { navn: 'Klemkasse', label: 'av_klem' },
  ],
  labels: [
    { id: 'av_vinge', lag: 'dele', gruppe: 'Løbehjul', navn: 'Vinger', def: 'Vridede vinger med vingeprofil. Ved navet ligger korden tættest på aksens retning, og vingen krummer mest; ude ved spidsen står den næsten på tværs af aksen, fordi spidsen bevæger sig hurtigere.' },
    { id: 'av_nav', lag: 'dele', gruppe: 'Løbehjul', navn: 'Nav', def: 'Vingerne sidder i et nav af aluminium på motorakslen. Vingevinklen indstilles på fabrikken, og løbehjulet afbalanceres bagefter.' },
    { id: 'av_spalte', lag: 'dele', gruppe: 'Løbehjul', navn: 'Spidsspalte', def: 'Spalten mellem vingespidserne og røret skal være lille, fordi luft, der lækker rundt om spidserne, giver tab og støj.' },
    { id: 'av_hus', lag: 'dele', gruppe: 'Hus og motor', navn: 'Rør', def: 'Røret er af varmforzinket stålplade med en flange i hver ende, så ventilatoren kan boltes ind i kanalen.' },
    { id: 'av_motor', lag: 'dele', gruppe: 'Hus og motor', navn: 'Motor', def: 'En standardmotor inde i røret. Luften strømmer forbi den og køler den.' },
    { id: 'av_stag', lag: 'dele', gruppe: 'Hus og motor', navn: 'Motorophæng', def: 'Motoren er boltet til en plade, som stag holder midt i røret.' },
    { id: 'av_fod', lag: 'dele', gruppe: 'Hus og motor', navn: 'Fod', def: 'Ventilatoren står vandret på en fod. Til lodret montage har den en anden, større fod.' },
    { id: 'av_klem', lag: 'dele', gruppe: 'Hus og motor', navn: 'Klemkasse', def: 'Motorens kabel føres ud til en klemkasse uden på røret, så den kan tilsluttes uden at åbne røret.' },
    { id: 'av_q', lag: 'tryk', navn: 'Volumenstrøm', symbol: 'q_v', enhed: 'm³/s', def: 'Luften strømmer gennem ringen mellem navet og røret.' },
    { id: 'av_dp', lag: 'tryk', navn: 'Trykstigning', symbol: 'Δp', enhed: 'Pa', def: 'Vingerne løfter luftens tryk fra indløbet til udløbet.' },
    { id: 'av_hvirvel', lag: 'tryk', navn: 'Hvirvel efter løbehjulet', def: 'Uden ledeskovle efter løbehjulet roterer luften, når den forlader vingerne. Rotationen er tabt energi; ledeskovle kan rette den ud og hente noget af trykket tilbage.' },
    { id: 'av_n', lag: 'effekt', navn: 'Omdrejningstal', symbol: 'n', enhed: 'o/min', def: 'Volumenstrømmen er proportional med omdrejningstallet, trykket med dets kvadrat og effekten med dets tredje potens.' },
    { id: 'av_u', lag: 'effekt', navn: 'Spidshastighed', symbol: 'u', enhed: 'm/s', def: 'Vingespidsernes hastighed. Den sætter grænsen for, hvor stort tryk ventilatoren kan give, og hvor meget den støjer.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const hel = materialer(T);
    const mm = (x: number) => x / 145; // 1 enhed = 145 mm
    const gruppe = new T.Group();
    gruppe.position.y = mm((HF - DA / 2) / 2 - 20);
    const LOD: Kile = [Math.PI / 2, (3 * Math.PI) / 2];
    const omX = (pkt: [number, number][], mat: THREE.Material, far: THREE.Object3D = gruppe, kile: Kile | null = LOD) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.add(drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, { kile: kile ?? undefined, segmenter: 96 }));
      far.add(g);
      return g;
    };
    const L2 = L / 2;
    const RI = DI / 2;

    // ---- Røret med flanger (skåret) ----
    const FL_T = 6;
    omX([[RI, -L2], [DA / 2, -L2], [DA / 2, -L2 + FL_T], [RI + S, -L2 + FL_T], [RI + S, L2 - FL_T], [DA / 2, L2 - FL_T], [DA / 2, L2], [RI, L2]], m.hus);
    for (const s of [-1, 1]) {
      for (let k = 0; k < HULLER; k++) {
        const a = ((k + 0.5) * 2 * Math.PI) / HULLER;
        if (Math.sin(a) > 0) continue;
        const hul = new T.Mesh(new T.CylinderGeometry(mm(D_HUL / 2), mm(D_HUL / 2), mm(FL_T + 0.4), 16), m.kappe);
        hul.rotation.z = Math.PI / 2;
        hul.position.set(mm(s * (L2 - FL_T / 2)), mm((TK / 2) * Math.cos(a)), mm((TK / 2) * Math.sin(a)));
        gruppe.add(hul);
      }
    }
    // Foden: to plader under røret ned til to vinkelskinner (hel; den skjuler intet)
    for (const s of [-1, 1]) {
      const form = new T.Shape();
      form.moveTo(-mm(M / 2), -mm(HF));
      form.lineTo(mm(M / 2), -mm(HF));
      form.lineTo(mm(M / 2 - 60), -mm(RI + 80));
      for (let i = 0; i <= 24; i++) {
        const v = -Math.PI / 2 + 0.75 - (i / 24) * 1.5;
        form.lineTo(mm((RI + S) * Math.cos(v)), mm((RI + S) * Math.sin(v))); // langs rørets underside
      }
      form.lineTo(-mm(M / 2 - 60), -mm(RI + 80));
      const geo = new T.ExtrudeGeometry(form, { depth: mm(6), bevelEnabled: false });
      // formens x → verdens z, formens y → y, ekstruderingen → −x (ingen spejling)
      geo.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(0, 1, 0), new T.Vector3(-1, 0, 0)));
      const plade = new T.Mesh(geo, hel.hus);
      plade.position.x = mm(s * (K / 2 - 20) + 3);
      gruppe.add(plade);
    }
    for (const sz of [-1, 1]) {
      const skinne = new T.Mesh(new T.BoxGeometry(mm(K), mm(6), mm(50)), hel.hus);
      skinne.position.set(0, -mm(HF - 3), mm(sz * (M / 2 - 25)));
      gruppe.add(skinne);
    }
    // Klemkassen uden på røret
    const klem = new T.Mesh(new T.BoxGeometry(mm(120), mm(60), mm(110)), hel.alu);
    klem.position.set(-mm(L2 - 160), mm(RI + S + 30), -mm(30));
    gruppe.add(klem);

    // ---- Motoren (hel) på en plade med fire stag til røret ----
    const xMotorBag = X_HJUL - 90 - MOTOR.l;
    const motor = new T.Group();
    gruppe.add(motor);
    const motorProfil: [number, number][] = [[0, xMotorBag], [MOTOR.r - 20, xMotorBag], [MOTOR.r - 6, xMotorBag + 14], [MOTOR.r - 6, xMotorBag + MOTOR.l - 30], [MOTOR.r - 25, xMotorBag + MOTOR.l], [0, xMotorBag + MOTOR.l]];
    omX(motorProfil, hel.alu, motor, null);
    // Køleribber på motoren
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * 2 * Math.PI;
      const rib = new T.Mesh(new T.BoxGeometry(mm(MOTOR.l - 60), mm(12), mm(3)), hel.alu);
      rib.position.set(mm(xMotorBag + MOTOR.l / 2), mm((MOTOR.r + 2) * Math.cos(a)), mm((MOTOR.r + 2) * Math.sin(a)));
      rib.rotation.x = a;
      motor.add(rib);
    }
    // Motorplade og stag
    const xPlade = xMotorBag + MOTOR.l - 20;
    const ophængMat = (m.staalSnit as THREE.MeshStandardMaterial).clone();
    ophængMat.color.set(0x6f7a88);
    omX([[0, xPlade], [MOTOR.r + 25, xPlade], [MOTOR.r + 25, xPlade + 14], [0, xPlade + 14]], ophængMat);
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + (k * Math.PI) / 2;
      // stagene er vinkelprofiler: en flig langs aksen og en på tværs
      const stag = new T.Group();
      const flig1 = new T.Mesh(new T.BoxGeometry(mm(40), mm(RI - MOTOR.r - 25), mm(6)), ophængMat);
      const flig2 = new T.Mesh(new T.BoxGeometry(mm(6), mm(RI - MOTOR.r - 25), mm(40)), ophængMat);
      flig1.position.x = mm(17);
      stag.add(flig1, flig2);
      const rm = (RI + MOTOR.r + 25) / 2;
      stag.position.set(mm(xPlade + 3), mm(rm * Math.cos(a)), mm(rm * Math.sin(a)));
      stag.rotation.x = a;
      gruppe.add(stag);
    }

    // ---- Løbehjulet (helt): nav, vingerødder og syv vridede vinger med profil ----
    const hjul = new T.Group();
    hjul.position.x = mm(X_HJUL);
    gruppe.add(hjul);
    omX([[18, -60], [R_NAV, -60], [R_NAV, 55], [R_NAV - 8, 63], [18, 63]], hel.roterendeHel, hjul, null);
    omX([[0, -90], [18, -90], [18, 70], [0, 70]], hel.staal, hjul, null); // motorakslen
    // Boltene i navets forside
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * 2 * Math.PI;
      const bolt = new T.Mesh(new T.CylinderGeometry(mm(7), mm(7), mm(6), 6), hel.staal);
      bolt.rotation.z = Math.PI / 2;
      bolt.position.set(mm(65), mm(70 * Math.cos(a)), mm(70 * Math.sin(a)));
      hjul.add(bolt);
    }
    const vingeGeo = (() => {
      const N = 14;
      const stationer = TABEL.filter(([l]) => R_NAV + l * 1000 <= RI - SPALTE + 0.5);
      stationer.push([(RI - SPALTE - R_NAV) / 1000, 0.0789, 73.0, 70.2]);
      const pos: number[] = [];
      const idx: number[] = [];
      const lMax = (RI - SPALTE - R_NAV) / 1000;
      for (const [l, c, b1, b2] of stationer) {
        const r = R_NAV - 4 + (l / lMax) * (RI - SPALTE - R_NAV + 4); // fra lidt inde i navet ud til spidsspalten
        const korde = c * 1000;
        const t1 = (b1 * Math.PI) / 180;
        const t2 = (b2 * Math.PI) / 180;
        const ξ = Math.atan((Math.tan(t1) + Math.tan(t2)) / 2); // vingevinkel mod aksen
        const θ = t1 - t2 + (5 * Math.PI) / 180; // krumning
        const h = θ / 8; // krumningens højde i forhold til korden (cirkelbue)
        const tyk = 0.07 + 0.04 * (l / 0.375);
        const ring: [number, number][] = [];
        for (let j = 0; j <= N; j++) {
          const x = 0.5 - 0.5 * Math.cos((j / N) * Math.PI);
          const yt = 5 * tyk * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1015 * x ** 4);
          ring.push([x, -4 * h * x * (1 - x) + yt]);
        }
        for (let j = N - 1; j >= 1; j--) {
          const x = 0.5 - 0.5 * Math.cos((j / N) * Math.PI);
          const yt = 5 * tyk * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1015 * x ** 4);
          ring.push([x, -4 * h * x * (1 - x) - yt]);
        }
        for (const [u, v] of ring) {
          // korden fra forkant (opstrøms, foran i omløbsretningen) til bagkant; v vinkelret, positiv mod tryksiden
          const du = (u - 0.4) * korde;
          const dv = v * korde;
          const a = du * Math.cos(ξ) + dv * Math.sin(ξ); // aksialt
          const sTan = -du * Math.sin(ξ) + dv * Math.cos(ξ); // i omløbsretningen
          const φ = sTan / r;
          pos.push(mm(a), mm(r * Math.cos(φ)), mm(r * Math.sin(φ)));
        }
      }
      const P = 2 * N;
      for (let i = 0; i < stationer.length - 1; i++) {
        for (let j = 0; j < P; j++) {
          const a = i * P + j;
          const b = i * P + ((j + 1) % P);
          const c = (i + 1) * P + j;
          const d = (i + 1) * P + ((j + 1) % P);
          idx.push(a, c, b, b, c, d);
        }
      }
      // Lukning ved roden og spidsen
      for (const i of [0, stationer.length - 1]) {
        for (let j = 1; j < P - 1; j++) idx.push(i * P, i * P + j, i * P + j + 1);
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      return geo;
    })();
    for (let k = 0; k < VINGER; k++) {
      const holder = new T.Group();
      holder.rotation.x = (k / VINGER) * 2 * Math.PI;
      hjul.add(holder);
      holder.add(new T.Mesh(vingeGeo, hel.roterendeHel));
      const rod = new T.Mesh(new T.CylinderGeometry(mm(14), mm(14), mm(26), 20), hel.roterendeHel);
      rod.position.y = mm(R_NAV - 6);
      holder.add(rod);
    }

    // ---- Strømmen (laget tryk): ind gennem røret, forbi motoren og gennem vingerne; efter hjulet roterer den ----
    const P = (x: number, r: number, φ: number) => [mm(x), mm(r * Math.cos(φ)), mm(r * Math.sin(φ))] as [number, number, number];
    const baner: [number, number, number][][] = [];
    const bane = (k: number) => ({ φ0: ((k + 0.5) / 10) * 2 * Math.PI, r: k % 2 ? 230 : 280 });
    const vrid = (x: number) => (x > X_HJUL ? 0.0022 * (x - X_HJUL) : 0); // luftens rotation efter hjulet
    for (let k = 0; k < 10; k++) {
      const { φ0, r } = bane(k);
      const b: [number, number, number][] = [P(-L2 - 200, r, φ0), P(-L2, r, φ0), P(xMotorBag, r, φ0), P(X_HJUL - 60, r, φ0)];
      for (let i = 0; i <= 10; i++) {
        const x = X_HJUL + 30 + i * 30;
        b.push(P(x, r, φ0 + vrid(x)));
      }
      baner.push(b);
    }
    const iBane = (k: number, x: number) => {
      const { φ0, r } = bane(k);
      return [x, r * Math.cos(φ0 + vrid(x)), r * Math.sin(φ0 + vrid(x))] as const;
    };
    const strøm = strømbånd(T, baner, { start: TRYKFARVER.lav, midt: TRYKFARVER.midt, slut: TRYKFARVER.høj, midtVed: 0.55, radius: mm(5), fart: 0.25, antal: 30, opacitet: 0.9 });
    gruppe.add(strøm.gruppe);

    const v = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z)).add(gruppe.position);
    return {
      gruppe,
      ankre: {
        av_vinge: v(X_HJUL, 220, 3), // på vingen, der står øverst ved start
        av_nav: v(X_HJUL + 63, 40, 60),
        av_spalte: v(X_HJUL, -(RI - 1), -8),
        av_hus: v(-L2 + 60, RI + S, -2),
        av_motor: v(xMotorBag + 120, MOTOR.r * Math.cos(Math.PI / 3), MOTOR.r * Math.sin(Math.PI / 3)),
        av_stag: v(xPlade + 6, MOTOR.r + 24, -15),
        av_fod: v(60, -(HF - 6), M / 2 - 25),
        av_klem: v(-L2 + 160, RI + S + 60, -30),
        av_q: v(...iBane(2, -L2 + 40)),
        av_dp: v(...iBane(3, L2 + 80)),
        av_hvirvel: v(...iBane(2, X_HJUL + 170)),
        av_n: v(X_HJUL + 63, 0, 0),
        av_u: v(X_HJUL, RI - SPALTE - 2, 3),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [7.4, 3.3, 9.7], mål: [0, -0.45, -0.2] },
      opdater(t) {
        hjul.rotation.x = OMEGA * t;
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

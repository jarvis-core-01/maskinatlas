// Sandfilter (liggende trykfilter) Pentair THS3461, tegnet efter Pentairs "THS Series High Rate Sand Filter, Installation
// and User's Guide" (P/N 155696 Rev. L): tegningen og tabellen for THS3461 (yderdiameter, samlet længde, højde til
// tilslutningerne, placeringen af tilslutninger, udluftning og sadler, sadlernes bredde, filterareal, strøm ved tre
// filterhastigheder, mængden af sand og grus, sandlagets og gruslagets tykkelse og frihøjden), styklisten med
// sprængtegningen (sadler, mandehul med dæksel og åg, drænrør, medieaftapning, afløbs- og indløbsrør, bruserhoveder,
// riflede koblinger, automatisk og manuel udluftning) og afsnittene om returskylning og trykfald. Tankens materiale og
// tryk og drænrørenes form er fra databladet "THS Series High Performance Horizontal Sand Filters" (bilaget). Bundenes
// form og rørenes placering inde i tanken er antaget efter tegningen.
// x er tankens akse med mandehullet mod +x, y er op med y = 0 ved gulvet, og forsiden (z > 0) er skåret væk.
import type * as THREE from 'three';
import { drej, strømbånd, type Kile } from './dele';
import type { Komponent, Model } from './typer';

const TOMME = 25.4;
// Fra tabellen og tegningen (THS3461). Mål i mm.
const OD = 34.625 * TOMME;
const E = 61.875 * TOMME; // samlet længde
const A = 39.5 * TOMME; // højde til tilslutningernes top
const B_TILSL = 21 * TOMME; // fra bagenden til den første tilslutning
const C_SADEL = 16 * TOMME; // fra bagenden til den første sadel
const D_SADEL = 30 * TOMME; // mellem sadlerne
const TILSL_AFST = 20 * TOMME; // mellem tilslutningerne
const SADEL_B = 26 * TOMME; // sadlernes bredde
const GRUS = 8.3125 * TOMME;
const SAND = 9 * TOMME;
const FRIHØJDE = 7.5 * TOMME;
// Antaget
const R = OD / 2;
const T_GODS = 10;
const RI = R - T_GODS;
const Y_TOP = A - 64; // tankens top under koblingerne
const YC = Y_TOP - R; // tankens akse
const BUND_DYBDE = 175;
const X_CYL = E / 2 - BUND_DYBDE;
const X_IND = -E / 2 + B_TILSL;
const X_UD = X_IND + TILSL_AFST;
const Y_GRUS = YC - RI + GRUS;
const Y_SAND = Y_GRUS + SAND;
const Y_DIFF = Y_SAND + FRIHØJDE;
const Y_IND = Y_DIFF + 60; // indløbsrørets akse
const Y_UDR = YC - RI + 90; // afløbsrørets akse
const SYKLUS = 20;

export const sandfilter: Komponent = {
  id: 'sandfilter',
  titel: 'Sandfilter',
  beskrivelse: 'Liggende trykfilter med sand, skåret op på langs. Vandet kommer ind foroven og fordeles over sandet af bruserhoveder. Det siver ned gennem sandet, der holder snavset tilbage, og samles i drænrør med smalle slidser i gruset i bunden. Når sandet er fyldt med snavs, returskylles filteret: strømmen vendes, sandlaget løftes, og snavset skylles ud.',
  fag: 'Miljøteknik og renseanlæg',
  kilde: {
    titel: "THS Series High Rate Sand Filter, Installation and User's Guide",
    udgiver: 'Pentair',
    udgave: 'P/N 155696 Rev. L',
    url: 'https://www.pentair.com/content/dam/extranet/nam/pentair-pool/commercial/filters/ths-series/ths-series-high-rate-sand-filter-guide.pdf',
    model: 'THS3461',
    maal: [
      'Tankens yderdiameter og længde, højden til tilslutningerne og placeringen af tilslutninger, udluftning og sadler og sadlernes bredde (tegningen og tabellen for tanken)',
      'Filterarealet, strømmen ved tre filterhastigheder, mængden af sand og grus, sandlagets og gruslagets tykkelse og frihøjden over sandet (tabellen)',
      'Sadler, mandehul med dæksel og åg, lange og korte drænrør, medieaftapning, afløbs- og indløbsrør, bruserhoveder, riflede koblinger og automatisk og manuel udluftning (styklisten og sprængtegningen)',
      'Returskylning, når trykfaldet er steget et bestemt stykke over værdien for et rent filter (vejledningen), og tankens materiale og tryk og drænrørenes slidser (bilaget)',
    ],
    antaget: [
      'Bundenes form, rørenes placering inde i tanken og bruserhovedernes form er antaget efter tegningen',
      'Sand og grus er tegnet gennemsigtige og kun i den cylindriske del, og mandehullet er tegnet rundt',
      'Returskylningen er vist hurtigere og oftere end i drift',
    ],
    stykliste: 'Styklisten og sprængtegningen i vejledningen',
    bilag: [
      {
        titel: 'THS Series High Performance Horizontal Sand Filters',
        udgiver: 'Pentair',
        udgave: 'P1-156 10/19',
        url: 'https://www.pentair.com/content/dam/extranet/nam/pentair-pool/commercial/filters/ths-series/ths-series-commercial-filter-data-sheet-english.pdf',
        brugtTil: 'Tankens materiale og tryk, belægningen indvendigt og drænrørenes form med slidser',
      },
    ],
  },
  dele: [
    { navn: 'Tank af glasfiber', label: 'sf_tank' },
    { navn: 'Mandehul med dæksel og åg', label: 'sf_mandehul' },
    { navn: 'Sadler', label: 'sf_sadel' },
    { navn: 'Tilslutninger med riflet kobling', label: 'sf_tilslutning' },
    { navn: 'Automatisk og manuel udluftning', label: 'sf_udluftning' },
    { navn: 'Medieaftapning', label: 'sf_aftapning' },
    { navn: 'Indløbsrør med bruserhoveder', label: 'sf_indloeb' },
    { navn: 'Afløbsrør med drænrør', label: 'sf_draen' },
    { navn: 'Sand', label: 'sf_sand' },
    { navn: 'Grus', label: 'sf_grus' },
  ],
  labels: [
    { id: 'sf_tank', lag: 'dele', gruppe: 'Tank', navn: 'Tank', def: 'Den liggende tank er af glasfiberarmeret polyester og tåler trykket fra pumpen. Indersiden er belagt, så den tåler vandet.' },
    { id: 'sf_mandehul', lag: 'dele', gruppe: 'Tank', navn: 'Mandehul', def: 'Gennem mandehullet i enden kan man komme ind i tanken og fylde sand i. Dækslet sidder inde i tanken og trykkes mod pakningen af trykket; to åg holder det på plads.' },
    { id: 'sf_sadel', lag: 'dele', gruppe: 'Tank', navn: 'Sadel', def: 'Tanken står på to sadler, som kan drejes, så tanken kan stilles i vater.' },
    { id: 'sf_tilslutning', lag: 'dele', gruppe: 'Tank', navn: 'Tilslutning', def: 'Vandet kommer ind og går ud gennem to tilslutninger på toppen med rille til en riflet kobling.' },
    { id: 'sf_udluftning', lag: 'dele', gruppe: 'Tank', navn: 'Udluftning', def: 'En automatisk udluftning lukker luft ud fra toppen af tanken, og en manuel udluftning bruges ved påfyldning og tømning.' },
    { id: 'sf_aftapning', lag: 'dele', gruppe: 'Tank', navn: 'Aftapning', def: 'Forneden i enden sidder en aftapning, så tanken kan tømmes for vand og medie.' },
    { id: 'sf_indloeb', lag: 'dele', gruppe: 'Indmad og medie', navn: 'Indløbsrør', def: 'Indløbsrøret fordeler vandet jævnt over sandets overflade gennem bruserhoveder.' },
    { id: 'sf_draen', lag: 'dele', gruppe: 'Indmad og medie', navn: 'Drænrør', def: 'Under sandet ligger drænrør med slidser, der samler det filtrerede vand. Slidserne er så smalle, at sandet bliver i tanken.' },
    { id: 'sf_sand', lag: 'dele', gruppe: 'Indmad og medie', navn: 'Sand', def: 'Sandet holder snavset tilbage, mens vandet siver igennem. Det meste snavs sætter sig i det øverste lag.' },
    { id: 'sf_grus', lag: 'dele', gruppe: 'Indmad og medie', navn: 'Grus', def: 'Gruset under sandet støtter sandet og fordeler strømmen hen over drænrørene.' },
    { id: 'sf_raavand', lag: 'tryk', navn: 'Urent vand', def: 'Vandet fra bassinet med snavs kommer ind gennem indløbsrøret.' },
    { id: 'sf_rentvand', lag: 'tryk', navn: 'Filtreret vand', def: 'Vandet er filtreret, når det har passeret sandet, og går tilbage til bassinet.' },
    { id: 'sf_returskyl', lag: 'tryk', navn: 'Returskylning', def: 'Strømmen vendes: vandet presses op gennem drænrørene og sandet, så laget løftes, og snavset skylles ud gennem indløbsrøret til afløb.' },
    { id: 'sf_areal', lag: 'effekt', navn: 'Filterareal', symbol: 'A', enhed: 'm²', def: 'Sandets overflade. Den bestemmer, hvor meget vand filteret kan tage ved en bestemt filterhastighed.' },
    { id: 'sf_hastighed', lag: 'effekt', navn: 'Filterhastighed', symbol: 'v', enhed: 'm/h', def: 'Vandstrømmen delt med filterarealet. Tabellen giver strømmen ved tre hastigheder.' },
    { id: 'sf_dp', lag: 'effekt', navn: 'Trykfald', symbol: 'Δp', enhed: 'bar', def: 'Trykfaldet over filteret vokser, når sandet fyldes med snavs. Vejledningen anbefaler returskylning, når det er steget et bestemt stykke over værdien for et rent filter.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 240; // 1 enhed = 240 mm
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const std = (farve: number, metal = 0.2, ru = 0.6, klip = true, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, metalness: metal, roughness: ru, side: T.DoubleSide, clippingPlanes: klip ? snit : [], ...ekstra });
    const glasfiber = std(0x6f8fa8, 0.1, 0.45);
    const abs = std(0x3c4148, 0.1, 0.6, false);
    const absSnit = std(0x3c4148, 0.1, 0.6);
    const rørMat = std(0xd8dde2, 0.1, 0.5);
    const sort = std(0x24272b, 0.1, 0.6, false);
    const stål = std(0x9aa3ad, 0.6, 0.35, false);
    const stålSnit = std(0x9aa3ad, 0.6, 0.35);
    const grusMat = std(0x7b746a, 0, 0.9, true, { transparent: true, opacity: 0.7, depthWrite: false });
    const sandMat = std(0xd9c49a, 0, 0.9, true, { transparent: true, opacity: 0.6, depthWrite: false });
    const vandMat = std(0x7fb6e6, 0, 0.3, true, { transparent: true, opacity: 0.16, depthWrite: false });
    const gruppe = new T.Group();
    const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
    const AKSE_X: Kile = [Math.PI / 2, (3 * Math.PI) / 2];
    const AKSE_Y: Kile = [Math.PI, 2 * Math.PI];
    const xAkse = (y: number) => {
      const a = new T.Group();
      a.rotation.y = Math.PI / 2;
      a.position.y = mm(y);
      gruppe.add(a);
      return a;
    };
    const yAkse = (x: number) => {
      const a = new T.Group();
      a.rotation.x = -Math.PI / 2;
      a.position.x = mm(x);
      gruppe.add(a);
      return a;
    };
    const dr = (far: THREE.Object3D, pkt: [number, number][], mat: THREE.Material, kile: Kile) =>
      far.add(drej(T, pkt.map(([a, r]) => [mm(r), mm(a)] as [number, number]), mat, { kile, segmenter: 64 }));
    const rør = (far: THREE.Object3D, a0: number, a1: number, r: number, kile: Kile, mat: THREE.Material = rørMat, t = 6) =>
      dr(far, [[a0, r - t], [a0, r], [a1, r], [a1, r - t]], mat, kile);
    const cyl = (r: number, a: THREE.Vector3, b: THREE.Vector3, mat: THREE.Material, seg = 16) => {
      const me = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), mm(a.distanceTo(b)), seg), mat);
      me.position.copy(a.clone().add(b).multiplyScalar(mm(0.5)));
      me.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      gruppe.add(me);
      return me;
    };

    // Tanken: cylinder med elliptiske bunde; mandehullet i den forreste bund
    const tank = xAkse(YC);
    const R_MANDEHUL = 180;
    const bund = (fortegn: number, rMin: number): [number, number][] =>
      Array.from({ length: 17 }, (_, i) => {
        const r = R - ((R - rMin) * i) / 16;
        return [fortegn * (X_CYL + BUND_DYBDE * Math.sqrt(Math.max(0, 1 - (r / R) ** 2))), r] as [number, number];
      });
    const ydre = [...bund(-1, 0).reverse(), ...bund(1, R_MANDEHUL)];
    const indre = ydre.map(([a, r]) => [a - Math.sign(a) * T_GODS, Math.max(0, r - T_GODS)] as [number, number]).reverse();
    dr(tank, [...ydre, ...indre], glasfiber, AKSE_X);
    const xMh = X_CYL + BUND_DYBDE * Math.sqrt(1 - (R_MANDEHUL / R) ** 2);
    dr(tank, [[xMh - 10, R_MANDEHUL - T_GODS], [xMh - 10, R_MANDEHUL + 12], [E / 2, R_MANDEHUL + 12], [E / 2, R_MANDEHUL - T_GODS]], glasfiber, AKSE_X);
    dr(tank, [[E / 2 - 24, 0], [E / 2 - 24, R_MANDEHUL + 6], [E / 2 - 10, R_MANDEHUL + 6], [E / 2 - 10, 0]], absSnit, AKSE_X); // dækslet indefra
    for (const s of [-1, 1]) {
      const åg = new T.Mesh(new T.BoxGeometry(mm(16), mm(50), mm(2 * R_MANDEHUL + 80)), stålSnit);
      åg.position.set(mm(E / 2 + 8), mm(YC + s * 70), 0);
      gruppe.add(åg);
      cyl(10, v(E / 2 - 24, YC + s * 70, -60), v(E / 2 + 30, YC + s * 70, -60), stål, 8);
    }
    // Sadlerne: tankens bue foroven, skåret som tanken
    const sadel = new T.Shape();
    const halv = SADEL_B / 2;
    sadel.moveTo(mm(-halv), 0);
    sadel.lineTo(mm(halv), 0);
    for (let i = 0; i <= 24; i++) {
      const u = halv - (2 * halv * i) / 24;
      sadel.lineTo(mm(u), mm(YC - Math.sqrt(Math.max(0, R * R - u * u))));
    }
    sadel.closePath();
    const sadelGeo = new T.ExtrudeGeometry(sadel, { depth: mm(120), bevelEnabled: false });
    sadelGeo.translate(0, 0, mm(-60));
    for (const x of [-E / 2 + C_SADEL, -E / 2 + C_SADEL + D_SADEL]) {
      const me = new T.Mesh(sadelGeo, absSnit);
      me.rotation.y = Math.PI / 2;
      me.position.x = mm(x);
      gruppe.add(me);
    }

    // Grus, sand og vand som vandrette lag i den cylindriske del (gennemsigtige)
    const lag = (v0: number, v1: number, mat: THREE.Material, yBund: number) => {
      const f = new T.Shape();
      const a0 = Math.asin(Math.max(-1, v0 / RI));
      const a1 = Math.asin(Math.min(1, v1 / RI));
      const pkt: [number, number][] = [];
      for (let i = 0; i <= 16; i++) pkt.push([RI * Math.cos(a0 + ((a1 - a0) * i) / 16), RI * Math.sin(a0 + ((a1 - a0) * i) / 16)]);
      for (let i = 0; i <= 16; i++) {
        const α = Math.PI - a1 + ((a1 - a0) * i) / 16;
        pkt.push([RI * Math.cos(α), RI * Math.sin(α)]);
      }
      pkt.forEach(([u, w], i) => (i ? f.lineTo(mm(u), mm(w - (yBund - YC))) : f.moveTo(mm(u), mm(w - (yBund - YC)))));
      f.closePath();
      const geo = new T.ExtrudeGeometry(f, { depth: mm(2 * X_CYL), bevelEnabled: false });
      geo.translate(0, 0, mm(-X_CYL));
      const me = new T.Mesh(geo, mat);
      me.rotation.y = Math.PI / 2;
      const g = new T.Group();
      g.position.y = mm(yBund);
      g.add(me);
      gruppe.add(g);
      return g;
    };
    lag(-RI, Y_GRUS - YC, grusMat, YC);
    const sandLag = lag(Y_GRUS - YC, Y_SAND - YC, sandMat, Y_GRUS);
    lag(Y_SAND - YC, RI, vandMat, YC);

    // Afløbsrøret i bunden med drænrør, stigrøret til den bageste tilslutning og den automatiske udluftning
    const udAkse = xAkse(Y_UDR);
    rør(udAkse, -560, 560, 57, AKSE_X);
    for (const s of [-1, 1]) rør(udAkse, Math.min(s * 560, s * 650), Math.max(s * 560, s * 650), 30, AKSE_X, absSnit, 30); // korte drænrør
    const xDræn = [-450, -300, -150, 0, 150, 300, 450];
    for (const x of xDræn) cyl(30, v(x, Y_UDR, -57), v(x, Y_UDR, -57 - 254), abs, 12);
    const udRør = yAkse(X_UD);
    rør(udRør, Y_UDR + 57, A, 57, AKSE_Y);
    cyl(16, v(X_UD + 57, Y_TOP - 70, -20), v(X_UD + 100, Y_TOP - 70, -20), sort, 12); // automatisk udluftning på afløbsrøret
    cyl(24, v(X_UD + 100, Y_TOP - 90, -20), v(X_UD + 100, Y_TOP - 40, -20), sort, 12); // med sien opad
    // Indløbsrøret foroven med bruserhoveder og stigrøret til den forreste tilslutning
    const indAkse = xAkse(Y_IND);
    rør(indAkse, -560, 560, 45, AKSE_X);
    const indRør = yAkse(X_IND);
    rør(indRør, Y_IND + 45, A, 57, AKSE_Y);
    for (const x of [-450, -150, 150, 450]) {
      const bruser = new T.Mesh(new T.CylinderGeometry(mm(22), mm(55), mm(60), 20), abs);
      bruser.position.set(mm(x), mm(Y_IND - 34 - 30), mm(-30)); // hænger under røret
      gruppe.add(bruser);
    }
    // De riflede koblinger, den manuelle udluftning og medieaftapningen
    for (const x of [X_IND, X_UD]) {
      const k = yAkse(x);
      dr(k, [[A - 50, 57], [A - 50, 68], [A, 68], [A, 57]], sort, AKSE_Y);
    }
    cyl(14, v(0, Y_TOP - 10, -30), v(0, Y_TOP + 30, -30), stål, 12);
    cyl(18, v(0, Y_TOP + 30, -30), v(0, Y_TOP + 46, -30), sort, 12);
    cyl(22, v(X_CYL + 60, YC - RI + 70, -60), v(E / 2 + 60, YC - RI + 70, -60), stål, 12);
    cyl(28, v(E / 2 + 60, YC - RI + 70, -60), v(E / 2 + 80, YC - RI + 70, -60), sort, 12);

    // Strømmene (laget "tryk"): filtrering ned gennem sandet og returskylning op gennem det
    const P = (pkt: number[][]) => pkt.map(([x, y]) => [mm(x), mm(y), mm(8)] as [number, number, number]);
    const ind = [[X_IND, A + 140], [X_IND, A], [X_IND, Y_IND]];
    const ud = [[X_UD, Y_UDR], [X_UD, Y_SAND], [X_UD, A], [X_UD, A + 140]];
    const veje = [
      [[-450, Y_IND], [-470, Y_DIFF], [-460, Y_SAND - 20], [-420, Y_GRUS], [-300, Y_UDR + 30], [-150, Y_UDR]],
      [[-80, Y_IND], [-40, Y_DIFF], [0, Y_SAND - 20], [30, Y_GRUS], [80, Y_UDR + 30], [180, Y_UDR]],
      [[380, Y_IND], [430, Y_DIFF], [440, Y_SAND - 20], [420, Y_GRUS], [360, Y_UDR + 30], [X_UD + 40, Y_UDR]],
    ];
    const filtrering = strømbånd(T, veje.map((vej) => P([...ind, ...vej, ...ud])), {
      start: 0x9a8a5e, midt: 0x9a8a5e, midtVed: 0.45, slut: 0x3f86d1, radius: mm(14), fart: 0.25, antal: 8, opacitet: 0.85,
    });
    const returskyl = strømbånd(T, veje.map((vej) => P([...[...ud].reverse(), ...[...vej].reverse(), ...[...ind].reverse()])), {
      start: 0x3f86d1, midt: 0x3f86d1, midtVed: 0.5, slut: 0x8a6a3e, radius: mm(14), fart: 0.35, antal: 8, opacitet: 0.85,
    });
    const strømLag = new T.Group();
    strømLag.add(filtrering.gruppe, returskyl.gruppe);
    gruppe.add(strømLag);

    const stil = (t: number) => {
      const τ = ((t % SYKLUS) + SYKLUS) % SYKLUS;
      const b = τ < 14 ? 0 : Math.min(1, (τ - 14) / 0.8, (SYKLUS - τ) / 0.8);
      sandLag.scale.y = 1 + 0.2 * b;
      filtrering.gruppe.visible = b < 0.05;
      returskyl.gruppe.visible = b >= 0.05;
    };
    stil(0);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        sf_tank: p(-200, Y_TOP - T_GODS / 2),
        sf_mandehul: p(E / 2 - 17, YC + 120),
        sf_sadel: p(-E / 2 + C_SADEL, 40),
        sf_tilslutning: p(X_IND, A - 25, -68),
        sf_udluftning: p(X_UD + 100, Y_TOP - 40, -20),
        sf_aftapning: p(E / 2 + 70, YC - RI + 70, -60),
        sf_indloeb: p(-300, Y_IND + 45),
        sf_draen: p(-300, Y_UDR, -200),
        sf_sand: p(-250, (Y_GRUS + Y_SAND) / 2),
        sf_grus: p(-250, (YC - RI + Y_GRUS) / 2 + 40),
        sf_raavand: p(X_IND, A + 120, 8),
        sf_rentvand: p(X_UD, A + 120, 8),
        sf_returskyl: p(30, Y_GRUS, 8),
        sf_areal: p(200, Y_SAND),
        sf_hastighed: p(-460, Y_DIFF, 8),
        sf_dp: p(X_UD, A - 25, -68),
      },
      lagObjekter: { tryk: [strømLag] },
      kamera: { position: [3.2, 4.2, 10.4], mål: [0.5, 2.3, 0] },
      opdater(t) {
        stil(t);
        filtrering.opdater(t);
        returskyl.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(X_IND, A), retning: new T.Vector3(0, 1, 0), dn: 100 },
        ud: { punkt: p(X_UD, A), retning: new T.Vector3(0, 1, 0), dn: 100 },
      },
    };
  },
};

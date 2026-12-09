// Snekkegear Bonfiglioli VF 49 N med udveksling atten og motorflange P63 B5, tegnet efter Bonfigliolis katalog
// "VF-W Series Wormgears" (ATEX, BR_CAT_VF-W_ATX_ENG R01): måltegningen for VF 49 i fodversionen (akseafstand, bredde,
// længde og hulafstande for fødderne, højden til hjulets akse og den samlede højde, afstanden fra flangen til hjulets
// akse og til husets ende), den hule udgangsaksels boring og kilenot, motorflangens mål og motorakslens boring,
// ydelsestabellen (omdrejningstal, virkningsgrad ved start og i drift, moment og effekt) og afsnittene om opbygning og
// smøring (syntetisk olie, propper, tætninger af fluorgummi). Snekkens og hjulets diametre, modul og tandform og husets
// indre er antaget, så de passer med akseafstanden og udvekslingen.
// x er snekkens akse med motorflangen mod −x, y er op med y = 0 under fødderne, z er hjulets akse. Halvdelen mod +z er
// skåret væk, så snittet går gennem snekkens akse og hjulets midte.
import type * as THREE from 'three';
import { drej, modUret } from './dele';
import type { Komponent, Model } from './typer';

// Fra måltegningen (VF 49, fodversion N, flange P63 B5). Mål i mm.
const A_AKSE = 49.5; // akseafstand
const Y_HJUL = 82; // hjulets akse over fødderne
const H_ALT = 138; // samlet højde
const X_FLANGE = -70; // flangens anlægsflade fra hjulets akse
const X_ENDE = 63; // husets ende fra hjulets akse
const L_FOD = 110;
const B_FOD = 124;
const L_HUL = 82; // den hule akses længde
const R_BORING = 25 / 2; // udgangsakslens boring
const KILE = 8;
const NOT = 28.3; // over kilen
const R_FLANGE = 140 / 2;
const R_MOTOR = 11 / 2; // motorakslens boring i snekken
// Antaget: fortanding med to gænger og seksogtredive tænder, så udvekslingen bliver atten
const Z1 = 2;
const Z2 = 36;
const M = 2.2;
const D2 = M * Z2;
const D1 = 2 * A_AKSE - D2;
const Y_SNEKKE = Y_HJUL - A_AKSE;

export const snekkegear: Komponent = {
  id: 'snekkegear',
  titel: 'Snekkegear',
  beskrivelse: 'Snekkegear med motorflange og hul udgangsaksel, skåret op gennem snekkens akse. Motoren driver snekken, en skrue med to gænger, og gængerne skubber snekkehjulets tænder frem. Hjulet drejer en tand frem for hver halve omdrejning af snekken, så omdrejningstallet sættes meget ned i ét trin, og momentet stiger tilsvarende.',
  fag: 'Elektriske maskiner',
  kilde: {
    titel: 'VF-W Series Wormgears (ATEX)',
    udgiver: 'Bonfiglioli',
    udgave: 'BR_CAT_VF-W_ATX_ENG R01',
    url: 'https://bonfiglioli.com/_default_upload_bucket/BR_CAT_VF-W_ATX_ENG_R01_1.pdf',
    model: 'VF 49 N, i = 18, P63 B5',
    maal: [
      'Akseafstanden og fodversionens mål: bredde, længde og hulafstande for fødderne, højden til hjulets akse, den samlede højde og afstanden fra flangen til hjulets akse og til husets ende (måltegningen)',
      'Den hule udgangsaksels boring og kilenot, motorflangens diameter og motorakslens boring (måltegningen)',
      'Udvekslingerne og for den valgte udveksling omdrejningstallet, virkningsgraden ved start og i drift, momentet og effekten (ydelsestabellen)',
      'Oliemængden, den syntetiske olie, propperne og tætningerne af fluorgummi (afsnittene om smøring og opbygning)',
    ],
    antaget: [
      'Snekkens og hjulets diametre, modul, tandform og antal gænger er valgt, så de passer med akseafstanden og udvekslingen',
      'Husets indre, lejerne, tætningernes placering, navet og hjulets krans af bronze er antaget',
      'Huset er tegnet som et prisme med rundt hjulhus; fødderne er uden huller, og propperne er forenklede',
    ],
    stykliste: 'Måltegningen og afsnittene om opbygning og smøring i kataloget',
  },
  dele: [
    { navn: 'Hus med fødder', label: 'sg_hus' },
    { navn: 'Snekke', label: 'sg_snekke' },
    { navn: 'Snekkehjul', label: 'sg_hjul' },
    { navn: 'Hul udgangsaksel med kilenot', label: 'sg_hulaksel' },
    { navn: 'Kuglelejer', label: 'sg_lejer' },
    { navn: 'Tætninger', label: 'sg_taetning' },
    { navn: 'Motorflange', label: 'sg_flange' },
    { navn: 'Propper', label: 'sg_prop' },
  ],
  labels: [
    { id: 'sg_hus', lag: 'dele', gruppe: 'Snekkegear', navn: 'Hus', def: 'Huset holder snekken og hjulet i den rigtige akseafstand og olien inde. Fødderne og flangen bruges til at montere gearet.' },
    { id: 'sg_snekke', lag: 'dele', gruppe: 'Snekkegear', navn: 'Snekke', def: 'Snekken er en skrue med to gænger. For hver omdrejning skubber gængerne hjulet to tænder frem.' },
    { id: 'sg_hjul', lag: 'dele', gruppe: 'Snekkegear', navn: 'Snekkehjul', def: 'Hjulets tænder griber ind i snekkens gænger. Udvekslingen er antallet af tænder på hjulet delt med antallet af gænger på snekken.' },
    { id: 'sg_hulaksel', lag: 'dele', gruppe: 'Snekkegear', navn: 'Hul aksel', def: 'Den hule udgangsaksel med kilenot skubbes direkte ind over maskinens aksel, så der ikke skal en kobling til.' },
    { id: 'sg_lejer', lag: 'dele', gruppe: 'Snekkegear', navn: 'Lejer', def: 'Kuglelejer bærer snekken og hjulets nav. Snekkens lejer optager også den aksiale kraft fra indgrebet.' },
    { id: 'sg_taetning', lag: 'dele', gruppe: 'Snekkegear', navn: 'Tætning', def: 'Tætningsringene af fluorgummi holder olien inde, hvor akslerne går ud af huset.' },
    { id: 'sg_flange', lag: 'dele', gruppe: 'Snekkegear', navn: 'Motorflange', def: 'Motoren boltes direkte på flangen, og motorakslen går ind i en boring i snekken.' },
    { id: 'sg_prop', lag: 'dele', gruppe: 'Snekkegear', navn: 'Propper', def: 'Gearet leveres fyldt med syntetisk olie. Påfyldningsproppen skiftes til en udluftningsprop før brug, og huset har også en niveauprop og en aftapningsprop.' },
    { id: 'sg_glid', lag: 'tryk', navn: 'Glidning', def: 'Snekkens gænger glider langs hjulets tænder i stedet for at rulle. Glidningen giver varme og tab, mest ved stor udveksling.' },
    { id: 'sg_smoering', lag: 'tryk', navn: 'Smøring', def: 'Olien smører indgrebet og fører varmen ud til huset.' },
    { id: 'sg_udveksling', lag: 'effekt', navn: 'Udveksling', symbol: 'i', def: 'Forholdet mellem snekkens og hjulets omdrejningstal. Et snekkegear giver stor udveksling i ét trin.' },
    { id: 'sg_virkningsgrad', lag: 'effekt', navn: 'Virkningsgrad', symbol: 'η', enhed: '%', def: 'Databladet giver virkningsgraden ved start og i drift. Den er lavest ved start og falder, når udvekslingen stiger.' },
    { id: 'sg_moment', lag: 'effekt', navn: 'Udgangsmoment', symbol: 'M₂', enhed: 'Nm', def: 'Det moment, gearet må afgive på udgangsakslen.' },
    { id: 'sg_akseafstand', lag: 'effekt', navn: 'Akseafstand', symbol: 'a', enhed: 'mm', def: 'Afstanden mellem snekkens og hjulets akse. Den bestemmer gearets størrelse og navn.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 27; // 1 enhed = 27 mm
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const std = (farve: number, metal = 0.4, ru = 0.45) =>
      new T.MeshStandardMaterial({ color: farve, metalness: metal, roughness: ru, side: T.DoubleSide, clippingPlanes: snit });
    const hus = std(0xa9b4bf, 0.35, 0.5);
    const blå = std(0x4f6f8f, 0.3, 0.5);
    const stål = std(0xc3c9d0, 0.6, 0.3);
    const bronze = std(0xc08a3e, 0.55, 0.4);
    const lejeMat = std(0x7d8792, 0.5, 0.4);
    const kugler = std(0x3a3f45, 0.5, 0.4);
    const gummi = std(0x5a2f2a, 0.1, 0.8);
    const gul = std(0xe8c33a, 0.1, 0.6);
    const gruppe = new T.Group();
    const v2 = (pkt: [number, number][]) => pkt.map(([x, y]) => new T.Vector2(mm(x), mm(y)));
    const prisme = (f: THREE.Shape, z0: number, z1: number, mat: THREE.Material, far: THREE.Object3D = gruppe) => {
      const g = new T.ExtrudeGeometry(f, { depth: mm(z1 - z0), bevelEnabled: false, curveSegments: 48 });
      g.translate(0, 0, mm(z0));
      const me = new T.Mesh(g, mat);
      far.add(me);
      return me;
    };
    const bue = (cx: number, cy: number, r: number, a0: number, a1: number, n: number): [number, number][] =>
      Array.from({ length: n + 1 }, (_, i) => {
        const a = a0 + ((a1 - a0) * i) / n;
        return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as [number, number];
      });
    // Drejede dele om x (snekkens akse) i højden y
    const xAkse = (y: number, far: THREE.Object3D = gruppe) => {
      const a = new T.Group();
      a.rotation.y = Math.PI / 2;
      a.position.y = mm(y);
      far.add(a);
      return a;
    };
    const dr = (far: THREE.Object3D, pkt: [number, number][], mat: THREE.Material) => {
      const me = drej(T, pkt.map(([a, r]) => [mm(r), mm(a)] as [number, number]), mat, { segmenter: 48 });
      far.add(me);
      return me;
    };

    // Huset: et prisme med hjulhuset og snekkens tunnel som hulrum; sidevæggene med hul til navets lejer
    const R_HJULHUS = H_ALT - Y_HJUL;
    const R_RUM = R_HJULHUS - 6;
    const yT0 = Y_SNEKKE - 21;
    const yT1 = Y_SNEKKE + 21;
    const yS0 = Y_SNEKKE - 13;
    const yS1 = Y_SNEKKE + 13;
    const yK0 = Y_SNEKKE - 27;
    const yK1 = Y_SNEKKE + 27;
    const xV = X_FLANGE + 10.5; // husets venstre side (bag flangen)
    const xF = X_ENDE - L_FOD; // fødernes venstre ende
    const xo = Math.sqrt(R_HJULHUS ** 2 - (Y_HJUL - yK1) ** 2);
    const xi = Math.sqrt(R_RUM ** 2 - (Y_HJUL - yT1) ** 2);
    const aO = Math.atan2(yK1 - Y_HJUL, xo);
    const aI = Math.atan2(yT1 - Y_HJUL, xi);
    const snitForm: [number, number][] = [
      [xV, yS0], [xV, yK0], [xF, yK0], [xF, 0], [X_ENDE, 0], [X_ENDE, yK1], [xo, yK1],
      ...bue(0, Y_HJUL, R_HJULHUS, aO, Math.PI - aO, 40),
      [xV, yK1], [xV, yS1], [-52, yS1], [-52, yT1], [-xi, yT1],
      ...bue(0, Y_HJUL, R_RUM, Math.PI - aI, aI, 40),
      [X_ENDE - 6, yT1], [X_ENDE - 6, yT0], [-52, yT0], [-52, yS0],
    ];
    prisme(new T.Shape(v2(snitForm)), -24, 24, hus);
    const ydre: [number, number][] = [[xV, yK0], [xF, yK0], [xF, 0], [X_ENDE, 0], [X_ENDE, yK1], [xo, yK1], ...bue(0, Y_HJUL, R_HJULHUS, aO, Math.PI - aO, 40), [xV, yK1]];
    for (const [z0, z1] of [[-30, -24], [24, 30]]) {
      const side = new T.Shape(v2(ydre));
      side.holes.push(new T.Path(v2(bue(0, Y_HJUL, 26, 0, -2 * Math.PI, 48))));
      prisme(modUret(T, side, 48), z0, z1, hus);
    }
    for (const [z0, z1] of [[-B_FOD / 2, -30], [30, B_FOD / 2]]) prisme(new T.Shape(v2([[xF, 0], [X_ENDE, 0], [X_ENDE, 12], [xF, 12]])), z0, z1, hus); // fødderne uden for sidevæggene
    // Lejeøjerne om navet, lejerne og tætningerne på hjulets side
    for (const s of [-1, 1]) {
      const [z0, z1] = s < 0 ? [-38, -30] : [30, 38];
      const øje = drej(T, [[mm(26), mm(z0)], [mm(34), mm(z0)], [mm(34), mm(z1)], [mm(26), mm(z1)]], hus, { segmenter: 48 });
      øje.position.y = mm(Y_HJUL);
      gruppe.add(øje);
      for (const [r0, r1, za, zb, mat] of [
        [20, 22.5, -31, -24, lejeMat], [23.5, 26, -31, -24, lejeMat], [22.5, 23.5, -30, -25, kugler], [20, 26, -38, -34, gummi],
      ] as [number, number, number, number, THREE.Material][]) {
        const ring = drej(T, [[mm(r0), mm(s * za)], [mm(r1), mm(s * za)], [mm(r1), mm(s * zb)], [mm(r0), mm(s * zb)]], mat, { segmenter: 40 });
        ring.position.y = mm(Y_HJUL);
        gruppe.add(ring);
      }
    }
    // Motorflangen og snekkens lejer og tætning
    const fA = xAkse(Y_SNEKKE);
    dr(fA, [[X_FLANGE, 13], [X_FLANGE, R_FLANGE], [xV, R_FLANGE], [xV, 13]], blå);
    for (const [a0, a1] of [[-52, -40], [45, 57]]) {
      dr(fA, [[a0, 17], [a0, 20], [a1, 20], [a1, 17]], lejeMat);
      dr(fA, [[a0, 8.5], [a0, 11], [a1, 11], [a1, 8.5]], lejeMat);
      dr(fA, [[a0 + 1, 11], [a0 + 1, 17], [a1 - 1, 17], [a1 - 1, 11]], kugler);
    }
    dr(fA, [[xV, 8.5], [xV, 13], [xV + 5, 13], [xV + 5, 8.5]], gummi);
    // Propperne: påfyldning foroven (gul) og niveau i enden
    const prop = (x: number, y: number, z: number, rot: number, mat: THREE.Material) => {
      const me = new T.Mesh(new T.CylinderGeometry(mm(6), mm(6), mm(8), 6), mat);
      me.position.set(mm(x), mm(y), mm(z));
      me.rotation.z = rot;
      gruppe.add(me);
    };
    prop(-20, Y_HJUL + Math.sqrt(R_HJULHUS ** 2 - 400) + 1, -12, 0, gul);
    prop(X_ENDE + 3, Y_SNEKKE, -12, Math.PI / 2, hus);

    // Snekken (drejer om x): gængerne som en skrueflade, akselstykkerne og boringen til motorakslen
    const snekke = xAkse(Y_SNEKKE);
    const L_STIG = Z1 * Math.PI * M; // stigning
    const P_AKS = Math.PI * M; // aksial deling
    const r1 = D1 / 2;
    const rTop = r1 + M;
    const rBund = r1 - 1.2 * M;
    const halvTop = P_AKS / 4 - M * Math.tan((20 * Math.PI) / 180);
    const halvBund = P_AKS / 4 + 1.2 * M * Math.tan((20 * Math.PI) / 180);
    const radius = (u: number) => {
      const w = Math.abs((((u % P_AKS) + P_AKS) % P_AKS) - P_AKS / 2); // afstand fra tandens midte
      if (w <= halvTop) return rTop;
      if (w >= halvBund) return rBund;
      return rTop - ((rTop - rBund) * (w - halvTop)) / (halvBund - halvTop);
    };
    const X_G = 30;
    const NX = 160;
    const NB = 48;
    const gængeGeo = (() => {
      const pos: number[] = [];
      const idx: number[] = [];
      for (let i = 0; i <= NX; i++) {
        const x = -X_G + (2 * X_G * i) / NX;
        for (let j = 0; j < NB; j++) {
          const β = (2 * Math.PI * j) / NB;
          const r = radius(x - (L_STIG / (2 * Math.PI)) * (β - Math.PI / 2)); // β = π/2 vender op: hul ud for hjulets tand
          pos.push(mm(r * Math.cos(β)), mm(r * Math.sin(β)), mm(x));
        }
      }
      const c0 = pos.length / 3;
      pos.push(0, 0, mm(-X_G), 0, 0, mm(X_G));
      const v = (i: number, j: number) => i * NB + (j % NB);
      for (let i = 0; i < NX; i++) {
        for (let j = 0; j < NB; j++) {
          // Udadrettede normaler: vinklen først, så aksen
          idx.push(v(i, j), v(i + 1, j), v(i + 1, j + 1), v(i, j), v(i + 1, j + 1), v(i, j + 1));
        }
      }
      for (let j = 0; j < NB; j++) {
        idx.push(c0, v(0, j + 1), v(0, j));
        idx.push(c0 + 1, v(NX, j), v(NX, j + 1));
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    })();
    snekke.add(new T.Mesh(gængeGeo, stål));
    dr(snekke, [[-66, R_MOTOR], [-66, 8.5], [-X_G, 8.5], [-X_G, 0], [-34, 0], [-34, R_MOTOR]], stål);
    dr(snekke, [[X_G, 0], [X_G, 8.5], [60, 8.5], [60, 0]], stål);

    // Snekkehjulet (drejer om z): krans af bronze med tænder, en skive og det hule nav med kilenot
    const hjul = new T.Group();
    hjul.position.y = mm(Y_HJUL);
    gruppe.add(hjul);
    const r2 = D2 / 2;
    const ra = r2 + M;
    const rf = r2 - 1.2 * M;
    const vT = (halvTop - 0.1) / ra; // lidt smallere end snekkens huller, så der er flankespil
    const vR = (halvBund - 0.25) / rf;
    const tænder: [number, number][] = [];
    for (let k = 0; k < Z2; k++) {
      const φ = -Math.PI / 2 + (2 * Math.PI * k) / Z2;
      tænder.push([rf * Math.cos(φ - vR), rf * Math.sin(φ - vR)], [ra * Math.cos(φ - vT), ra * Math.sin(φ - vT)], [ra * Math.cos(φ + vT), ra * Math.sin(φ + vT)], [rf * Math.cos(φ + vR), rf * Math.sin(φ + vR)]);
    }
    const krans = new T.Shape(v2(tænder));
    krans.holes.push(new T.Path(v2(bue(0, 0, 28, 0, -2 * Math.PI, 48))));
    prisme(modUret(T, krans, 48), -9, 9, bronze, hjul);
    const skive = new T.Shape(v2(bue(0, 0, 28, 0, 2 * Math.PI, 48)));
    skive.holes.push(new T.Path(v2(bue(0, 0, 20, 0, -2 * Math.PI, 48))));
    prisme(modUret(T, skive, 48), -6, 6, std(0x8a929b, 0.4, 0.5), hjul);
    const nNot = Math.asin(KILE / 2 / R_BORING);
    const boring: [number, number][] = [
      [KILE / 2, NOT - R_BORING], [-KILE / 2, NOT - R_BORING],
      ...bue(0, 0, R_BORING, Math.PI / 2 + nNot, 2.5 * Math.PI - nNot, 40),
    ].reverse() as [number, number][];
    const nav = new T.Shape(v2(bue(0, 0, 20, 0, 2 * Math.PI, 48)));
    nav.holes.push(new T.Path(v2(boring)));
    prisme(modUret(T, nav, 48), -L_HUL / 2, L_HUL / 2, stål, hjul);

    const stil = (t: number) => {
      const ψ = 3 * t;
      snekke.children.forEach((c) => (c.rotation.z = ψ));
      hjul.rotation.z = (-ψ * Z1) / Z2; // gængerne foroven går mod −x, og hjulets underside følger med
    };
    stil(0);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        sg_hus: p(-30, Y_HJUL + 47),
        sg_snekke: p(-15, Y_SNEKKE + rTop),
        sg_hjul: p(-30, Y_HJUL + 15),
        sg_hulaksel: p(-14, Y_HJUL + 4),
        sg_lejer: p(-46, Y_SNEKKE + 18),
        sg_taetning: p(xV + 2, Y_SNEKKE + 11),
        sg_flange: p(X_FLANGE + 5, Y_SNEKKE + 55),
        sg_prop: p(-20, H_ALT - 1, -12),
        sg_glid: p(0, Y_HJUL - r2),
        sg_smoering: p(30, yT0 + 3),
        sg_udveksling: p(-r2, Y_HJUL),
        sg_virkningsgrad: p(X_ENDE, Y_SNEKKE + 20),
        sg_moment: p(-16, Y_HJUL),
        sg_akseafstand: p(18, (Y_HJUL + Y_SNEKKE) / 2),
      },
      kamera: { position: [3.8, 5.2, 10.0], mål: [-0.1, 2.4, 0] },
      opdater(t) {
        stil(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

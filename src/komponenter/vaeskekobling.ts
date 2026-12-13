// Væskekobling (hydrodynamisk kobling med to kamre), tegnet efter Cui m.fl.: "Numerical simulation of transient cavitation
// characteristics of valve-controlled liquid-filled hydrodynamic coupling" (Frontiers in Energy Research, 2023):
// arbejdskredsløbets ydre og indre diameter, skærmens diameter og tykkelse, antal skovle på pumpe- og turbinehjul, mindste
// skovltykkelse, materialet og pumpens omdrejningstal (tabel 1) og opbygningen med to kamre og fyldningen (figur 1).
// Akslen ligger langs x med den indgående side til venstre. Profilet i hvert kammer er tegnet som en cirkel mellem
// kredsløbets ydre og indre diameter, delt i pumpe- og turbinehalvdelen. Alt er halvsnit (forsiden z > 0 skåret væk);
// af skovlene vises kun dem i den bageste halvdel.
import type * as THREE from 'three';
import { drej, materialer, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra artiklen (tabel 1). Mål i mm.
const D_KREDS = 575; // arbejdskredsløbets ydre diameter
const D_INDRE = 276; // arbejdskredsløbets indre diameter
const D_SKAERM = 320; // skærmens diameter
const T_SKAERM = 5; // skærmens tykkelse
const SKOVLE_P = 46; // skovle på pumpehjulet
const SKOVLE_T = 45; // skovle på turbinehjulet
const T_SKOVL = 3; // mindste skovltykkelse
// Antaget: profilet som en cirkel, godstykkelser, spalten mellem hjulene, aksler, nav og kappe og fyldningsgraden
const RO = D_KREDS / 2;
const RI = D_INDRE / 2;
const RC = (RO + RI) / 2; // profilets midte
const A = (RO - RI) / 2; // profilets radius
const T_VAEG = 8;
const SPALTE = 3;
const RYG = 10; // turbinehjulenes ryg mod hinanden
const R_VAND = 175; // vandets inderste radius, når koblingen kører (fyldningen)

export const vaeskekobling: Komponent = {
  id: 'vaeskekobling',
  titel: 'Væskekobling',
  beskrivelse: 'Hydrodynamisk kobling med to kamre, hvor drejningsmomentet føres gennem vand uden mekanisk forbindelse. Pumpehjulene på den indgående aksel slynger vandet udad og over i turbinehjulene på den udgående aksel, der drives rundt. Ved at ændre fyldningen kan man ændre det moment, koblingen kan overføre, og lade motoren starte uden last.',
  fag: 'Vedligeholdsteknik',
  kilde: {
    titel: 'Numerical simulation of transient cavitation characteristics of valve-controlled liquid-filled hydrodynamic coupling',
    udgiver: 'Cui m.fl., Frontiers in Energy Research',
    udgave: 'Frontiers in Energy Research 11, 2023, doi 10.3389/fenrg.2023.1235277',
    url: 'https://www.frontiersin.org/journals/energy-research/articles/10.3389/fenrg.2023.1235277/pdf',
    model: 'Ventilstyret vandfyldt kobling med to kamre og kredsløb D 575 mm',
    maal: [
      'Arbejdskredsløbets ydre og indre diameter',
      'Skærmens diameter og tykkelse',
      'Antallet af skovle på pumpe- og turbinehjulet og den mindste skovltykkelse; hjulene er af aluminium',
      'Opbygningen med to pumpehjul yderst og to turbinehjul ryg mod ryg på den udgående aksel, og hvordan fyldningen ændrer strømningen',
    ],
    antaget: [
      'Profilet er tegnet som en cirkel mellem kredsløbets diametre, og skovlene som flade plader, der står radialt; skovlene nærmest snittet er udeladt, så man kan se ind i hjulene',
      'Godstykkelser, spalten mellem hjulene, akslerne, navene og kappen, der forbinder pumpehjulene, og skærmens plads på turbinehjulet; huset med fyldeventilerne er ikke tegnet',
      'Vandets mængde i laget med strømningen er et eksempel på en delvis fyldning som på artiklens figur; artiklens beregninger er med fuld fyldning',
      'Farverne viser, hvilken aksel delene hører til: orange på den indgående side og grå på den udgående; alle hjul er af aluminium',
    ],
    stykliste: 'Delene i artiklens figur af koblingens opbygning (indgående aksel, venstre og højre pumpehjul, turbinehjulene og udgående aksel) og i tabellen (skovle og skærm); kappen er antaget',
  },
  dele: [
    { navn: 'Pumpehjul', label: 'vk_pumpe' },
    { navn: 'Turbinehjul', label: 'vk_turbine' },
    { navn: 'Skovle', label: 'vk_skovle' },
    { navn: 'Skærme', label: 'vk_skaerm' },
    { navn: 'Kappe', label: 'vk_kappe' },
    { navn: 'Indgående og udgående aksel', label: 'vk_aksel' },
  ],
  labels: [
    { id: 'vk_pumpe', lag: 'dele', gruppe: 'Kobling', navn: 'Pumpehjul', def: 'De to yderste hjul drejer med motoren: det venstre sidder på den indgående aksel, og det højre drives med via kappen. Skovlene slynger vandet udad, så det får fart og energi.' },
    { id: 'vk_turbine', lag: 'dele', gruppe: 'Kobling', navn: 'Turbinehjul', def: 'De to midterste hjul sidder ryg mod ryg på den udgående aksel. Vandet fra pumpehjulene rammer deres skovle og trækker dem rundt.' },
    { id: 'vk_skovle', lag: 'dele', gruppe: 'Kobling', navn: 'Skovle', def: 'Skovlene står radialt i hjulene og deler kredsløbet i kamre. Pumpehjulet har én skovl mere end turbinehjulet; forskelligt antal bruges typisk, så skovlene ikke står over for hinanden alle på én gang.' },
    { id: 'vk_skaerm', lag: 'dele', gruppe: 'Kobling', navn: 'Skærm', def: 'En flad ring inderst i kredsløbet. En sådan skærm bremser typisk strømningen ved stort slip, så momentet ved start ikke bliver for stort.' },
    { id: 'vk_kappe', lag: 'dele', gruppe: 'Kobling', navn: 'Kappe', def: 'Kappen forbinder de to pumpehjul uden om turbinehjulene og holder vandet inde.' },
    { id: 'vk_aksel', lag: 'dele', gruppe: 'Kobling', navn: 'Aksler', def: 'Den indgående aksel fra motoren driver pumpehjulene; den udgående aksel går fra turbinehjulene gennem det højre pumpehjul ud til maskinen.' },
    { id: 'vk_kreds', lag: 'tryk', navn: 'Arbejdskredsløb', def: 'Vandet løber i en ring: udad i pumpehjulet, over i turbinehjulet ved den ydre diameter, indad i turbinehjulet og tilbage til pumpehjulet ved den indre.' },
    { id: 'vk_fyld', lag: 'tryk', navn: 'Fyldning', def: 'Når koblingen drejer med delvis fyldning, samler vandet sig yderst, og der er luft inderst. Jo mere vand der er, jo større moment kan koblingen overføre, og ventilerne ændrer fyldningen under drift. Ved stort slip kan vandet kavitere, og dampen samler sig inderst i kredsløbet.' },
    { id: 'vk_slip', lag: 'effekt', navn: 'Slip', def: 'Turbinehjulene drejer langsommere end pumpehjulene; forskellen er størst ved start, hvor turbinen står stille. Uden forskel i omdrejningstal løber vandet ikke rundt, og der overføres intet moment. Tabet ved slippet bliver til varme i vandet.' },
  ],
  byg(T): Model {
    const m = materialer(T);
    const mm = (x: number) => x / 120; // 1 enhed = 120 mm
    const gruppe = new T.Group();
    // Drejede dele om x: drej-aksen z → x. Profilet er [r, x] i mm; kilen fjerner forsiden (z > 0).
    const LOD: Kile = [Math.PI / 2, (3 * Math.PI) / 2];
    const omX = (pkt: [number, number][], mat: THREE.Material, far: THREE.Object3D = gruppe, kile: Kile | null = LOD) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.add(drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, { kile: kile ?? undefined, segmenter: 96 }));
      far.add(g);
      return g;
    };
    // Halvtorus-skal: profilet er en halvcirkel med radius A om (RC, xDel) mod siden s (−1 = mod −x), med væggen udenpå
    const skal = (xDel: number, s: number, mat: THREE.Material) => {
      const pkt: [number, number][] = [];
      for (let i = 0; i <= 32; i++) {
        const b = (i / 32) * Math.PI;
        pkt.push([RC + (A + T_VAEG) * Math.cos(b), xDel + s * (A + T_VAEG) * Math.sin(b)]);
      }
      for (let i = 32; i >= 0; i--) {
        const b = (i / 32) * Math.PI;
        pkt.push([RC + A * Math.cos(b), xDel + s * A * Math.sin(b)]);
      }
      return omX(pkt, mat);
    };
    const pumpeMat = m.roterendeHel;
    const turbineMat = m.alu;
    // Kamrenes delingsplaner: turbinehjulene ryg mod ryg om x = 0
    const xL = -(RYG / 2 + T_VAEG + A); // venstre kammers deling
    const xR = -xL;
    for (const [xDel, s] of [[xL, 1], [xR, -1]] as const) {
      skal(xDel + s * (SPALTE / 2), s, turbineMat); // turbinehjul mod midten
      skal(xDel - s * (SPALTE / 2), -s, pumpeMat); // pumpehjul yderst
      // Skærmen: en flad ring på turbinehjulet inderst i kredsløbet
      omX([[RI, xDel + s * (SPALTE / 2)], [D_SKAERM / 2, xDel + s * (SPALTE / 2)], [D_SKAERM / 2, xDel + s * (SPALTE / 2 + T_SKAERM)], [RI, xDel + s * (SPALTE / 2 + T_SKAERM)]], m.staal);
    }
    // Turbinehjulenes fælles nav og ryg på den udgående aksel
    omX([[45, -RYG / 2 - T_VAEG], [RC, -RYG / 2 - T_VAEG], [RC, RYG / 2 + T_VAEG], [45, RYG / 2 + T_VAEG]], turbineMat);
    omX([[45, -40], [80, -40], [80, 40], [45, 40]], turbineMat);
    // Pumpehjulenes ryg og nav, og kappen uden om turbinerne
    const xPL = xL - SPALTE / 2 - A - T_VAEG; // venstre pumpehjuls yderste punkt
    const xPR = -xPL;
    omX([[0, xPL - 22], [RC, xPL - 22], [RC, xPL + 4], [0, xPL + 4]], pumpeMat);
    omX([[55, xPR - 4], [RC, xPR - 4], [RC, xPR + 22], [55, xPR + 22]], pumpeMat);
    omX([[RO + T_VAEG + 2, xL - SPALTE / 2 - 40], [RO + T_VAEG + 18, xL - SPALTE / 2 - 40], [RO + T_VAEG + 18, xR + SPALTE / 2 + 40], [RO + T_VAEG + 2, xR + SPALTE / 2 + 40]], pumpeMat); // kappen: en tyk ring mellem pumpehjulenes rande
    // Akslerne
    omX([[0, xPL - 200], [50, xPL - 200], [50, xPL - 22], [0, xPL - 22]], pumpeMat, gruppe, null); // akslerne er hele og har samme farve som deres hjul
    omX([[0, -RYG / 2 - T_VAEG], [45, -RYG / 2 - T_VAEG], [45, xPR + 220], [0, xPR + 220]], turbineMat, gruppe, null);

    // Skovlene: flade plader i halvtorus-profilet, kun i den bageste halvdel
    const skovlForm = (xDel: number, s: number) => {
      const f = new T.Shape();
      f.moveTo(mm(xDel), mm(RO));
      for (let i = 0; i <= 24; i++) {
        const b = (i / 24) * Math.PI;
        f.lineTo(mm(xDel + s * A * Math.sin(b)), mm(RC + A * Math.cos(b)));
      }
      f.lineTo(mm(xDel), mm(RO));
      return f;
    };
    const skovle = (xDel: number, s: number, antal: number, mat: THREE.Material) => {
      const geo = new T.ExtrudeGeometry(skovlForm(xDel, s), { depth: mm(T_SKOVL), bevelEnabled: false });
      geo.translate(0, 0, -mm(T_SKOVL / 2));
      for (let k = 0; k < antal; k++) {
        const v = ((k + 0.5) * 2 * Math.PI) / antal;
        if (Math.sin(v) > -0.34) continue; // den forreste halvdel er skåret væk, og skovlene nærmest snittet udelades, så man kan se ind i hjulet
        const me = new T.Mesh(geo, mat);
        me.rotation.x = v; // formens y (radius) peger i retningen (cos v, sin v) i (y, z)
        gruppe.add(me);
      }
    };
    // Skovlene i en lysere tone end hjulene, så de skiller sig ud
    const pumpeSkovl = pumpeMat.clone() as THREE.MeshStandardMaterial;
    pumpeSkovl.color.setHex(0xf2b48f);
    const turbineSkovl = turbineMat.clone() as THREE.MeshStandardMaterial;
    turbineSkovl.color.setHex(0xdde5ee);
    turbineSkovl.clippingPlanes = [];
    for (const [xDel, s] of [[xL, 1], [xR, -1]] as const) {
      skovle(xDel + s * (SPALTE / 2), s, SKOVLE_T, turbineSkovl);
      skovle(xDel - s * (SPALTE / 2), -s, SKOVLE_P, pumpeSkovl);
    }

    // Vandet (laget tryk): yderst i hvert kredsløb, når koblingen drejer, og strømmen rundt i kredsløbet
    const vand = new T.Group();
    const vandMat = m.olie.clone() as THREE.MeshStandardMaterial;
    vandMat.opacity = 0.35;
    vandMat.depthWrite = false; // så strømmen i vandet kan ses
    for (const xDel of [xL, xR]) {
      const pkt: [number, number][] = [];
      const b0 = Math.acos((R_VAND - RC) / A);
      for (let i = 0; i <= 40; i++) {
        const b = -b0 + (i / 40) * 2 * b0;
        pkt.push([RC + A * Math.cos(b), xDel + A * Math.sin(b)]);
      }
      omX(pkt, vandMat, vand);
    }
    gruppe.add(vand);
    const kreds = (xDel: number, s: number, op: number) => {
      // s = +1: pumpen ligger mod −x (venstre kammer); op = +1 foroven, −1 forneden i snittet
      const pk: [number, number][] = [[195, xDel - s * 30], [255, xDel - s * 32], [268, xDel - s * 8], [266, xDel + s * 14], [232, xDel + s * 34], [192, xDel + s * 26], [186, xDel + s * 4], [190, xDel - s * 22], [195, xDel - s * 30]];
      return pk.map(([r, x]) => [mm(x), op * mm(r), -mm(6)] as [number, number, number]);
    };
    const strøm = strømbånd(T, [kreds(xL, 1, 1), kreds(xR, -1, 1), kreds(xL, 1, -1), kreds(xR, -1, -1)], { start: TRYKFARVER.lav, midt: TRYKFARVER.høj, slut: TRYKFARVER.lav, midtVed: 0.35, radius: mm(7), fart: 0.35, antal: 12, opacitet: 0.95 });
    gruppe.add(strøm.gruppe);

    // Den første synlige pumpeskovl oppe ad (til ankeret)
    let skovlV = 0;
    for (let k = SKOVLE_P - 1; k >= 0; k--) {
      const v = ((k + 0.5) * 2 * Math.PI) / SKOVLE_P;
      if (Math.sin(v) <= -0.34) { skovlV = v; break; }
    }
    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z)).add(gruppe.position);
    return {
      gruppe,
      ankre: {
        vk_pumpe: p(xL - SPALTE / 2 - A - T_VAEG, RC),
        vk_turbine: p(xR - SPALTE / 2 - (A + T_VAEG) * Math.SQRT1_2, RC + (A + T_VAEG) * Math.SQRT1_2),
        vk_skovle: p(xL - 30, (RC + 20) * Math.cos(skovlV), (RC + 20) * Math.sin(skovlV)),
        vk_skaerm: p(xR - SPALTE / 2 - T_SKAERM / 2, (RI + D_SKAERM / 2) / 2),
        vk_kappe: p(0, RO + T_VAEG + 16),
        vk_aksel: p(xPR + 160, 45 * Math.SQRT1_2, 45 * Math.SQRT1_2),
        vk_kreds: p(xL + 20, 260, -6),
        vk_fyld: p(xR + 10, 200, -6),
        vk_slip: p(0, RC),
      },
      lagObjekter: { tryk: [strøm.gruppe, vand] },
      kamera: { position: [6.2, 3.4, 7.4], mål: [0, -0.1, -0.3] },
      opdater(t) {
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

// Svejsetransformer: Lincoln Electric 235 A AC-svejser (model 84240) med magnetisk shunt, tegnet efter Lincoln Electrics
// reservedelsliste 110-131: sprængtegningen og styklisten (områdevælger, håndsving, dæksel, kontakt, shuntåg,
// justerskrue, shunt, håndtag, ventilator, transformer, frontpanel, fod, hjul og aksel, bøsninger, kabler) og tabellen
// (samlede mål med hjul og håndtag, vægt, indgangsspænding, svejsestrøm og indkoblingstider).
// Kabinettets proportioner, kernen, spolerne og shunten er målt på sprængtegningen eller antaget: kernen ligger fladt
// med to ben, der hver har en spole, og shunten skrues lodret ned i vinduet mellem spolerne.
// y er op fra gulvet, z er fremad mod frontpanelet. Kabinettets højre side (x > 0) er ikke tegnet, så transformeren ses.
import type * as THREE from 'three';
import { fjeder, strømbånd } from './dele';
import type { Komponent, Model } from './typer';

const TOMME = 25.4;
// Fra tabellen. Mål i mm.
const H_ALT = 32 * TOMME; // med håndtag
// Målt på sprængtegningen
const KAB = { b: 14 * TOMME, d: 12.5 * TOMME, y0: 2.9 * TOMME, y1: 23.3 * TOMME }; // kabinettets krop
const R_HJUL = 3.5 * TOMME;
// Antaget
const T_PLADE = 1.5;
const KERNE = { x: 140, zBen0: 60, zBen1: 110, xVindue: 80, y0: 300, h: 120 };
const T_SPOLE = 40;
const L_SPOLE = 150;
const SHUNT = { x: 70, z: 18, h: 100 };
const VANDRING = 110; // shuntens vej fra helt ude til helt inde
const STIGNING = 2.75; // justerskruens gevind

export const svejsetransformer: Komponent = {
  id: 'svejsetransformer',
  titel: 'Svejsetransformer',
  beskrivelse: 'Svejsetransformer til vekselstrøm med magnetisk shunt, med kabinettets højre side fjernet. Kernen ligger fladt med en primærspole og en sekundærspole på hver sit ben. Med håndsvinget på toppen skrues en blikpakke, shunten, ned i vinduet mellem spolerne: jo længere den er nede, jo mere flux går uden om sekundærspolen, og jo mindre bliver svejsestrømmen.',
  fag: 'Elektriske maskiner',
  kilde: {
    titel: 'Replacement parts list, 235 Amp AC Arc Welder, model 84240',
    udgiver: 'Lincoln Electric',
    udgave: '110-131, 84240, M10153',
    url: 'https://ch-delivery.lincolnelectric.com/api/public/content/3a298dc7fd4745de8f4869f23321071e',
    model: '235 Amp AC Arc Welder, model 84240',
    maal: [
      'Samlede mål med hjul og håndtag og vægt (tabellen)',
      'Områdevælger, håndsving, kontakt, shuntåg, justerskrue, shunt, håndtag, ventilator, transformer, frontpanel, fod, hjul og aksel, bøsninger og svejsekabler (styklisten og sprængtegningen)',
      'Indgangsspænding, svejsestrøm og indkoblingstider (tabellen og diagrammet)',
    ],
    antaget: [
      'Kabinettets proportioner, hjulene og shuntens placering er målt på sprængtegningen',
      'Kernen, spolerne og shunten er tegnet med antagne mål; opbygningen med to ben og en shunt, der skrues ned mellem spolerne, er tolket ud fra sprængtegningen',
      'Kabinettets højre side er ikke tegnet, så transformeren ses; svejsekablerne, netkablet, kabelklemmen, sikringsholderen med sikring og dækslet er ikke tegnet',
      'Typeskiltet på fronten, ventilatormotorens beslag og shuntågets ophæng er antaget',
    ],
    stykliste: 'Styklisten og sprængtegningen',
  },
  dele: [
    { navn: 'Jernkerne', label: 'st_kerne' },
    { navn: 'Primærspole', label: 'st_primaer' },
    { navn: 'Sekundærspole', label: 'st_sekundaer' },
    { navn: 'Shunt', label: 'st_shunt' },
    { navn: 'Justerskrue, shuntåg og håndsving', label: 'st_skrue' },
    { navn: 'Ventilator', label: 'st_ventilator' },
    { navn: 'Områdevælger og kontakt', label: 'st_vaelger' },
    { navn: 'Kabinet med hjul, fod og håndtag', label: 'st_kabinet' },
  ],
  labels: [
    { id: 'st_kerne', lag: 'dele', gruppe: 'Svejsetransformer', navn: 'Jernkerne', def: 'Kernen er stablet af tynde blikplader og ligger fladt. Den har to ben med en spole på hvert, og vinduet imellem dem er åbent opad.' },
    { id: 'st_primaer', lag: 'dele', gruppe: 'Svejsetransformer', navn: 'Primærspole', def: 'Primærspolen sluttes til nettet. Den har mange vindinger af tynd tråd.' },
    { id: 'st_sekundaer', lag: 'dele', gruppe: 'Svejsetransformer', navn: 'Sekundærspole', def: 'Sekundærspolen har få vindinger af tykt kobber. Den giver en lav spænding og en stor strøm til lysbuen.' },
    { id: 'st_shunt', lag: 'dele', gruppe: 'Svejsetransformer', navn: 'Shunt', def: 'Shunten er en blikpakke, der kan skrues ned mellem spolerne. Skruet ned leder den en del af fluxen fra primærspolen uden om sekundærspolen (spredningsflux), og svejsestrømmen bliver mindre; skruet op giver den fuld strøm.' },
    { id: 'st_skrue', lag: 'dele', gruppe: 'Svejsetransformer', navn: 'Justerskrue og håndsving', def: 'Håndsvinget på toppen drejer justerskruen, der går gennem shuntåget og flytter shunten op og ned. Strømmen kan stilles jævnt inden for det område, vælgeren står på.' },
    { id: 'st_ventilator', lag: 'dele', gruppe: 'Svejsetransformer', navn: 'Ventilator', def: 'Ventilatoren i bunden blæser luft gennem kabinettet, så spolerne og kernen ikke bliver for varme.' },
    { id: 'st_vaelger', lag: 'dele', gruppe: 'Svejsetransformer', navn: 'Områdevælger', def: 'Vælgeren på fronten skifter strømområde, og kontakten på siden tænder og slukker. Svejsekablerne sættes i bøsningerne forneden.' },
    { id: 'st_kabinet', lag: 'dele', gruppe: 'Svejsetransformer', navn: 'Kabinet', def: 'Kabinettet har hjul, fod og håndtag, så svejseren kan trækkes rundt på værkstedet.' },
    { id: 'st_I', lag: 'effekt', navn: 'Svejsestrøm', symbol: 'I', enhed: 'A', def: 'Strømmen i lysbuen. Den stilles med shunten inden for det område, vælgeren står på.' },
    { id: 'st_U0', lag: 'effekt', navn: 'Tomgangsspænding', symbol: 'U_0', enhed: 'V', def: 'Spændingen uden strøm, før lysbuen tænder. Under svejsning falder spændingen kraftigt med strømmen (faldende karakteristik), så strømmen næsten ikke ændrer sig, når buens længde ændrer sig.' },
    { id: 'st_ED', lag: 'effekt', navn: 'Indkoblingstid', symbol: 'ED', enhed: '%', def: 'Hvor stor en del af ti minutter maskinen må svejse med en given strøm uden at blive for varm. Jo større strøm, jo kortere tid.' },
    { id: 'st_flux', lag: 'effekt', navn: 'Magnetisk flux', def: 'Hovedfluxen løber rundt i kernen gennem begge spoler. Når shunten er nede, går en del af fluxen fra primærspolen gennem shunten uden om sekundærspolen. Den spredningsflux øger reaktansen, og svejsestrømmen falder.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 120; // 1 enhed = 120 mm
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.5, metalness: 0.3, side: T.DoubleSide, ...ekstra });
    const rød = mat(0xb3202a, { metalness: 0.25, roughness: 0.45 });
    const grå = mat(0x8e959c, { metalness: 0.5 });
    const blik = mat(0x5f6672, { metalness: 0.35, roughness: 0.6 });
    const blikMørk = mat(0x3a3f45, { metalness: 0.3, roughness: 0.6 });
    const kobber = mat(0xb87333, { metalness: 0.55, roughness: 0.4 });
    const kobberLys = mat(0xd08a45, { metalness: 0.55, roughness: 0.4 });
    const sort = mat(0x1d1e20, { metalness: 0.05, roughness: 0.8 });
    const stål = mat(0xb9c0c7, { metalness: 0.7, roughness: 0.3 });
    const gruppe = new T.Group();
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), m);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      far.add(me);
      return me;
    };
    const cyl = (r: number, l: number, m: THREE.Material, x: number, y: number, z: number, akse: 'x' | 'y' | 'z', far: THREE.Object3D = gruppe, seg = 24) => {
      const me = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), mm(l), seg), m);
      if (akse === 'x') me.rotation.z = Math.PI / 2;
      if (akse === 'z') me.rotation.x = Math.PI / 2;
      me.position.set(mm(x), mm(y), mm(z));
      far.add(me);
      return me;
    };

    // Kabinettet: bund, top, venstre side, bagside og frontpanel med ventilationshuller (højre side er væk)
    const bx = KAB.b / 2;
    const bz = KAB.d / 2;
    kasse(-bx, bx, KAB.y0, KAB.y0 + T_PLADE, -bz, bz, rød);
    kasse(-bx, bx, KAB.y1 - T_PLADE, KAB.y1, -bz, bz, rød);
    kasse(-bx, -bx + T_PLADE, KAB.y0, KAB.y1, -bz, bz, rød);
    kasse(-bx, bx, KAB.y0, KAB.y1, -bz, -bz + T_PLADE, rød);
    kasse(-bx, bx, KAB.y0, KAB.y1, bz - T_PLADE, bz, rød);
    for (let i = 0; i < 14; i++) cyl(3, T_PLADE + 0.4, sort, -bx + 40 + i * 20, KAB.y1 - 25, bz, 'z', gruppe, 12); // ventilationshuller
    // Frontpanelet: områdevælger, lampe og to bøsninger
    cyl(22, 10, sort, -bx + 80, KAB.y1 - 90, bz + 5, 'z');
    kasse(-bx + 76, -bx + 84, KAB.y1 - 112, KAB.y1 - 68, bz + 10, bz + 16, sort);
    cyl(5, 6, mat(0x2fbf5a, { emissive: 0x1d7a3a }), -bx + 80, KAB.y1 - 140, bz + 3, 'z', gruppe, 12);
    kasse(40, 160, KAB.y1 - 230, KAB.y1 - 170, bz, bz + 1, grå); // typeskiltet
    for (const s of [-1, 1]) {
      cyl(14, 12, sort, s * (bx - 60), KAB.y0 + 70, bz + 6, 'z');
      cyl(6, 14, stål, s * (bx - 60), KAB.y0 + 70, bz + 7, 'z', gruppe, 12);
    }
    // Kontakten på venstre side foroven
    kasse(-bx - 20, -bx, KAB.y1 - 110, KAB.y1 - 60, bz - 120, bz - 60, sort);
    // Håndtaget, hjulene bagtil og foden fortil
    const zH = -bz + 20;
    const håndtag = new T.CatmullRomCurve3([
      new T.Vector3(mm(-bx + 30), mm(KAB.y1), mm(zH)),
      new T.Vector3(mm(-bx + 30), mm(H_ALT - 40), mm(zH)),
      new T.Vector3(mm(-bx + 50), mm(H_ALT - 12), mm(zH)),
      new T.Vector3(mm(bx - 50), mm(H_ALT - 12), mm(zH)),
      new T.Vector3(mm(bx - 30), mm(H_ALT - 40), mm(zH)),
      new T.Vector3(mm(bx - 30), mm(KAB.y1), mm(zH)),
    ], false, 'catmullrom', 0.2);
    gruppe.add(new T.Mesh(new T.TubeGeometry(håndtag, 64, mm(12), 12, false), grå));
    const zHjul = -bz + 16;
    cyl(8, KAB.b + 100, stål, 0, R_HJUL, zHjul, 'x', gruppe, 12); // akslen
    for (const s of [-1, 1]) {
      cyl(R_HJUL, 45, sort, s * (bx + 28), R_HJUL, zHjul, 'x', gruppe, 32);
      cyl(R_HJUL * 0.55, 47, grå, s * (bx + 28), R_HJUL, zHjul, 'x', gruppe, 24);
    }
    kasse(-bx + 30, bx - 30, 0, KAB.y0, bz - 60, bz - 50, rød);
    kasse(-bx + 30, -bx + 60, 0, 8, bz - 60, bz - 10, rød);
    kasse(bx - 60, bx - 30, 0, 8, bz - 60, bz - 10, rød);

    // Kernen: blikpakke, der ligger fladt; to ben langs x foran og bagved og to åg i enderne
    const k = KERNE;
    const kerne = new T.Group();
    gruppe.add(kerne);
    const lag = 8;
    const tLag = k.h / lag;
    for (let i = 0; i < lag; i++) {
      const y0 = k.y0 + i * tLag;
      const y1 = y0 + tLag - 1;
      const m = i % 2 === 0 ? blik : blikMørk;
      for (const s of [-1, 1]) {
        kasse(-k.x, k.x, y0, y1, s > 0 ? k.zBen0 : -k.zBen1, s > 0 ? k.zBen1 : -k.zBen0, m, kerne); // benene
        kasse(s > 0 ? k.xVindue : -k.x, s > 0 ? k.x : -k.xVindue, y0, y1, -k.zBen0, k.zBen0, m, kerne); // ågene
      }
    }
    // Spolerne om benene: primær bagved, sekundær fortil
    const spole = (zMidt: number, m: THREE.Material) => {
      const hz = (k.zBen1 - k.zBen0) / 2 + T_SPOLE;
      const hy = k.h / 2 + T_SPOLE;
      const r = 18;
      const ydre = new T.Shape();
      ydre.absarc(mm(hz - r), mm(hy - r), mm(r), 0, Math.PI / 2, false);
      ydre.absarc(mm(-hz + r), mm(hy - r), mm(r), Math.PI / 2, Math.PI, false);
      ydre.absarc(mm(-hz + r), mm(-hy + r), mm(r), Math.PI, 1.5 * Math.PI, false);
      ydre.absarc(mm(hz - r), mm(-hy + r), mm(r), 1.5 * Math.PI, 2 * Math.PI, false);
      const hiz = hz - T_SPOLE + 2;
      const hiy = hy - T_SPOLE + 2;
      ydre.holes.push(new T.Path([new T.Vector2(mm(-hiz), mm(-hiy)), new T.Vector2(mm(-hiz), mm(hiy)), new T.Vector2(mm(hiz), mm(hiy)), new T.Vector2(mm(hiz), mm(-hiy))]));
      const me = new T.Mesh(new T.ExtrudeGeometry(ydre, { depth: mm(L_SPOLE), bevelEnabled: false, curveSegments: 8 }), m);
      // Formen i (z, y) trækkes langs x
      me.rotation.y = -Math.PI / 2;
      me.position.set(mm(L_SPOLE / 2), mm(k.y0 + k.h / 2), mm(zMidt));
      gruppe.add(me);
      return me;
    };
    const zBen = (k.zBen0 + k.zBen1) / 2;
    spole(-zBen, kobber);
    spole(zBen, kobberLys);

    // Shunten med justerskruen, shuntåget og håndsvinget; den skrues op og ned i vinduet
    const shunt = new T.Group();
    gruppe.add(shunt);
    for (let i = 0; i < 6; i++) {
      const x0 = -SHUNT.x + (i * 2 * SHUNT.x) / 6;
      kasse(x0, x0 + (2 * SHUNT.x) / 6 - 1, 0, SHUNT.h, -SHUNT.z, SHUNT.z, i % 2 === 0 ? blik : blikMørk, shunt);
    }
    kasse(-20, 20, SHUNT.h, SHUNT.h + 12, -12, 12, stål, shunt); // møtrikken i shunten
    const yÅg = KAB.y1 - 22; // over shunten, også når den er trukket helt op
    kasse(-60, 60, yÅg, yÅg + 14, -25, 25, stål); // shuntåget
    for (const s of [-1, 1]) kasse(s > 0 ? 50 : -60, s > 0 ? 60 : -50, yÅg + 14, KAB.y1 - T_PLADE, -25, 25, stål); // ophænget i toppen
    cyl(14, 10, stål, 0, KAB.y1 + 3, 0, 'y'); // bøsningen i toppen
    const skrue = new T.Group();
    gruppe.add(skrue);
    cyl(8, KAB.y1 + 40 - (k.y0 + k.h), stål, 0, (KAB.y1 + 40 + k.y0 + k.h) / 2, 0, 'y', skrue, 16);
    const gevind = new T.Group();
    gevind.rotation.x = -Math.PI / 2;
    gevind.add(fjeder(T, mm(8.4), mm(0.9), mm(k.y0 + k.h + 5), mm(yÅg - 10), Math.round((yÅg - 15 - k.y0 - k.h) / STIGNING), stål));
    skrue.add(gevind);
    // Håndsvinget: arm og greb over toppen
    kasse(-8, 90, KAB.y1 + 30, KAB.y1 + 42, -10, 10, grå, skrue);
    cyl(10, 50, sort, 80, KAB.y1 + 66, 0, 'y', skrue, 16);

    // Ventilatoren i bunden (drejer)
    cyl(35, 60, grå, 0, KAB.y0 + 110, -60, 'z');
    kasse(-25, 25, KAB.y0 + T_PLADE, KAB.y0 + 80, -80, -40, grå); // motorens beslag på bunden
    const vinge = new T.Group();
    vinge.position.set(0, mm(KAB.y0 + 110), mm(-20));
    gruppe.add(vinge);
    for (let i = 0; i < 4; i++) {
      const g = new T.Group();
      g.rotation.z = (i * Math.PI) / 2;
      g.add(kasse(8, 75, -14, 14, -2, 2, sort, g));
      vinge.add(g);
    }
    cyl(10, 12, grå, 0, 0, -4, 'z', vinge, 16); // navet på motorens aksel

    // Fluxen (laget "effekt"): hovedfluxen rundt i kernen og genvejen gennem shunten
    const yF = k.y0 + k.h / 2;
    const P = (pkt: [number, number, number][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const hoved = strømbånd(T, [P([[-110, yF, -zBen], [110, yF, -zBen], [110, yF, zBen], [-110, yF, zBen], [-110, yF, -zBen]])], {
      start: 0x8e6cf0, radius: mm(5), fart: 0.4, antal: 10, opacitet: 0.9,
    });
    const genvej = strømbånd(T, [P([[0, yF, -zBen], [0, yF + 30, -SHUNT.z - 4], [0, yF + 30, SHUNT.z + 4], [0, yF, zBen]])], {
      start: 0xe0a52b, radius: mm(4), fart: 0.4, antal: 4, opacitet: 0.9,
    });
    for (const f of [hoved, genvej]) f.gruppe.traverse((o) => {
      const me = o as THREE.Mesh;
      if (!me.isMesh) return;
      (me.material as THREE.Material).depthTest = false;
      me.renderOrder = 20;
    });
    const genvejLag = new T.Group();
    genvejLag.add(genvej.gruppe);
    const fluxLag = new T.Group();
    fluxLag.add(hoved.gruppe, genvejLag);
    gruppe.add(fluxLag);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    const ankerShunt = p(SHUNT.x, 0, SHUNT.z);
    const stil = (t: number) => {
      // Shunten skrues ned og op igen; skruen drejer en omgang pr. stigning
      const inde = 0.5 - 0.5 * Math.cos(0.35 * t);
      const y = k.y0 + k.h + 15 - VANDRING * inde;
      shunt.position.y = mm(y);
      skrue.rotation.y = (-2 * Math.PI * VANDRING * inde) / STIGNING;
      genvejLag.visible = inde > 0.4;
      vinge.rotation.z = t * 10;
      ankerShunt.y = mm(y + SHUNT.h / 2);
    };
    stil(0);
    return {
      gruppe,
      ankre: {
        st_kerne: p(k.x, k.y0 + k.h / 2, -zBen),
        st_primaer: p(0, k.y0 + k.h + T_SPOLE, -zBen - 20),
        st_sekundaer: p(L_SPOLE / 2, k.y0 + k.h / 2, zBen + T_SPOLE),
        st_shunt: ankerShunt,
        st_skrue: p(0, yÅg + 14, 25),
        st_ventilator: p(75, KAB.y0 + 110, -20),
        st_vaelger: p(-bx + 102, KAB.y1 - 90, bz + 10),
        st_kabinet: p(-bx, (KAB.y0 + KAB.y1) / 2, bz - 40),
        st_I: p(bx - 60, KAB.y0 + 70, bz + 12),
        st_U0: p(-bx + 60, KAB.y0 + 70, bz + 12),
        st_ED: p(100, KAB.y1 - 170, bz + 1),
        st_flux: p(-110, k.y0 + k.h / 2, 0),
      },
      lagObjekter: { effekt: [fluxLag] },
      kamera: { position: [10.2, 6.6, 5.0], mål: [0, 3.1, 0] },
      opdater(t) {
        stil(t);
        hoved.opdater(t);
        genvej.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

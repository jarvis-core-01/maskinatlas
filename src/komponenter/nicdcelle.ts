// Nikkel-cadmium-celle med lommeplader i plastbeholder, GAZ KL 100 P (EnerSys), tegnet efter GAZ-kataloget for
// industrielle Ni-Cd-batterier (publikation GER-GAZ-standard/KL/KM/KH-RS-001, oktober 2012): beholderens længde, bredde og
// højde, højden til polernes top og polernes gevind (M16 med møtrik) fra måltabellen for KL … P, og delene fra
// snittegningen af en enkeltcelle (flammehæmmende prop, sikkerhedspol, elektrodefane og ramme, bølget perforeret separator,
// vandrette lommer og distanceplade). Saft's tekniske håndbog for Sunica (et andet fabrikat med samme lommepladeteknik,
// bilag) giver de aktive masser, elektrolytten og gasudviklingen.
// Antallet af plader, deres tykkelse og lommernes højde er antaget og står i kilde.antaget.
// x er langs beholderens bredde (polerne), z langs dens tykkelse (pladerne står i rækkefølge langs z), y er op.
// Beholderen er skåret væk foran (z > 0), og pladeblokken er skåret i hjørnet foran til højre (x > 0 og z > 0).
import type * as THREE from 'three';
import { elstrøm, materialer, strømbånd } from './dele';
import type { Komponent, Model } from './typer';

// Fra GAZ' måltabel (KL 100 P)
const L = 69; // beholderens tykkelse
const W = 134; // beholderens bredde
const H = 364; // beholderens højde
const H1 = 394; // til polernes top
// Antaget
const VÆG = 3.5;
const LÅG = 12;
const POL_X = 40; // polernes afstand fra midten (positiv til venstre, negativ til højre)
const PLADER = 17; // otte positive og ni negative
const PAKKE = 57; // pladeblokkens tykkelse
const PITCH = PAKKE / PLADER;
const T_PLADE = 2.4;
const Y0 = 30; // pladernes underkant
const Y1 = 285; // lommernes overkant
const LOMMER = 18;
const B_PLADE = 112; // lommernes bredde
const NIVEAU = 325; // elektrolyttens niveau mellem MIN og MAX
const MIN = 310;
const MAX = 335;

export const nicdcelle: Komponent = {
  id: 'nicdcelle',
  titel: 'Nikkel-cadmium-celle',
  beskrivelse: 'Industriel nikkel-cadmium-celle med lommeplader i en plastbeholder, skåret op. Positive plader med nikkelhydroxid og negative plader med cadmium står skiftevis med en separator imellem i kalilud. Cellen giver en nominel spænding på en komma to volt.',
  fag: 'Elektriske installationer',
  kilde: {
    titel: 'Industrial Ni-Cd Batteries, Standard Ranges KL … P, KM … P, KH … P',
    udgiver: 'GAZ (EnerSys)',
    udgave: 'GER-GAZ-standard/KL/KM/KH-RS-001, October 2012',
    url: 'https://www.enersys.com/493c0d/globalassets/documents/product-documentation/gaz/emea/en-de-gaz-industrial_ni-cd_batteries_001_1012.pdf',
    model: 'KL 100 P, celle i plastbeholder, 100 Ah ved fem timers afladning',
    maal: [
      'Beholderens tykkelse, bredde og højde og højden til polernes top (måltabellen for KL … P)',
      'Polernes antal og deres gevind med møtrik (måltabellen)',
      'Delene: flammehæmmende prop, sikkerhedspol, elektrodefane skruet til polbolten, elektroderamme, bølget perforeret separator, vandrette lommer af perforeret stålbånd, distanceplade og mærkerne MIN og MAX på beholderen (snittegningen af enkeltcellen)',
    ],
    antaget: [
      'Antallet af plader (otte positive og ni negative), deres tykkelse, bredde og højde og lommernes højde',
      'Polernes plads, polbroerne, beholderens godstykkelse og låget',
      'Distancepladerne som lodrette plastlister på pladeblokkens yderside',
      'Elektrolyttens niveau og højden af mærkerne for MIN og MAX',
      'De aktive masser, elektrolyttens sammensætning og gasudviklingen efter Saft-håndbogen, som gælder et andet fabrikat med samme lommepladeteknik',
    ],
    stykliste: 'Snittegningen af enkeltcellen: flammehæmmende prop, sikkerhedspoler, elektrodefaner, elektroderammer, bølget perforeret separator, lommeplader og distanceplade i en plastbeholder',
    bilag: [
      {
        titel: 'Sunica Ni-Cd battery, Technical manual',
        udgiver: 'Saft (kopi i et offentligt udbud fra Masaryk-universitetet)',
        udgave: 'Technical manual',
        url: 'https://zakazky.muni.cz/document_78788/9b966c23cd2d3e9ee5826a34e01a94c3-priloha-c-2-b-battery-bloka-pdf',
        brugtTil: 'De aktive masser, elektrolytten af kaliumhydroxid med lithiumhydroxid og gasudviklingen ved overopladning; Sunica er et andet fabrikat med samme lommepladeteknik',
      },
    ],
  },
  dele: [
    { navn: 'Positive plader', label: 'nc_pos' },
    { navn: 'Negative plader', label: 'nc_neg' },
    { navn: 'Separatorer', label: 'nc_sep' },
    { navn: 'Elektroderammer', label: 'nc_ramme' },
    { navn: 'Polbroer', label: 'nc_bro' },
    { navn: 'Distanceplader', label: 'nc_distance' },
    { navn: 'Elektrolyt', label: 'nc_elyt' },
    { navn: 'Poler', label: 'nc_pol' },
    { navn: 'Flammehæmmende prop', label: 'nc_prop' },
    { navn: 'Beholder', label: 'nc_beholder' },
  ],
  labels: [
    { id: 'nc_pos', lag: 'dele', gruppe: 'Pladeblok', navn: 'Positive plader', def: 'Lommeplader med nikkelhydroxid som aktiv masse. Massen sidder i vandrette lommer af perforeret stålbånd, så den ikke kan falde af.' },
    { id: 'nc_neg', lag: 'dele', gruppe: 'Pladeblok', navn: 'Negative plader', def: 'Lommeplader med cadmium som aktiv masse, i lommer af samme perforerede stålbånd som de positive.' },
    { id: 'nc_sep', lag: 'dele', gruppe: 'Pladeblok', navn: 'Separator', def: 'En bølget, perforeret plastplade mellem pladerne. Den isolerer pladerne fra hinanden og lader elektrolytten løbe frit.' },
    { id: 'nc_ramme', lag: 'dele', gruppe: 'Pladeblok', navn: 'Elektroderamme', def: 'Stål foroven og i siderne af pladen, som holder lommerne lukket. Fanen foroven er skruet på polen, og gennem den løber strømmen ud af pladen.' },
    { id: 'nc_bro', lag: 'dele', gruppe: 'Pladeblok', navn: 'Polbro', def: 'Fanerne fra plader med samme polaritet er skruet eller svejset til polbolten, så pladerne er parallelforbundne.' },
    { id: 'nc_distance', lag: 'dele', gruppe: 'Pladeblok', navn: 'Distanceplade', def: 'Fastholder pladeblokken i beholderen, så den ikke kan flytte sig ved stød og rystelser.' },
    { id: 'nc_elyt', lag: 'dele', gruppe: 'Beholder og poler', navn: 'Elektrolyt', def: 'Kalilud: kaliumhydroxid i vand med lithiumhydroxid. Kaliumhydroxiden forbruges ikke ved opladning og afladning, så elektrolytten ændrer sig næsten ikke med ladetilstanden.' },
    { id: 'nc_pol', lag: 'dele', gruppe: 'Beholder og poler', navn: 'Sikkerhedspol', def: 'Polbolt med møtrik og dobbelt tætning gennem låget. Tætningen mindsker, at der dannes karbonat på polen.' },
    { id: 'nc_prop', lag: 'dele', gruppe: 'Beholder og poler', navn: 'Flammehæmmende prop', def: 'Gassen fra cellen slipper ud gennem proppen, som stopper en flamme udefra. Proppen findes også som gastørrer.' },
    { id: 'nc_beholder', lag: 'dele', gruppe: 'Beholder og poler', navn: 'Beholder', def: 'Beholderen er af plast med mærker for MIN og MAX, som elektrolyttens niveau skal ligge imellem.' },
    { id: 'nc_gas', lag: 'tryk', navn: 'Gasudvikling', def: 'Ved overopladning spaltes vand til ilt ved de positive og brint ved de negative plader. Gassen stiger op og slipper ud gennem proppen, og det tabte vand skal efterfyldes.' },
    { id: 'nc_u', lag: 'effekt', navn: 'Cellespænding', symbol: 'U', enhed: 'V', def: 'Den nominelle spænding er en komma to volt pr. celle. Et batteri bygges af mange celler i serie.' },
    { id: 'nc_c', lag: 'effekt', navn: 'Kapacitet', symbol: 'C', enhed: 'Ah', def: 'Den mærkede kapacitet ved fem timers afladning ned til en volt pr. celle. Ved kortere afladning er den mindre.' },
    { id: 'nc_i', lag: 'strom', navn: 'Strøm ved afladning', symbol: 'I', enhed: 'A', def: 'Inde i cellen løber strømmen fra de negative til de positive plader, båret af ioner i elektrolytten; hydroxidionerne vandrer den modsatte vej. Uden for cellen løber den ud af den positive pol, gennem forbrugeren og ind i den negative.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 60; // 1 enhed = 60 mm
    const gruppe = new T.Group();
    gruppe.position.y = -mm(H1 / 2);
    // Beholderen er skåret ved z = 0; pladeblokken i hjørnet x > 0 og z > 0
    const halv = materialer(T, { x: [new T.Plane(new T.Vector3(0, 0, -1), 0)], z: [new T.Plane(new T.Vector3(0, 0, -1), 0)] });
    // snittet går lige foran den midterste plade, så den ses hel med sine lommer, og separatoren foran den er skåret væk
    const Z_SNIT = T_PLADE / 2 + 0.02;
    const hjørne = [new T.Plane(new T.Vector3(-1, 0, 0), 0), new T.Plane(new T.Vector3(0, 0, -1), mm(Z_SNIT))];
    const kv = materialer(T, { x: hjørne, z: hjørne, kryds: true });
    const hel = materialer(T);
    const farve = (mat: THREE.Material, f: number) => {
      const k = (mat as THREE.MeshStandardMaterial).clone();
      k.color.set(f);
      return k;
    };
    const kasse = (b: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(b), mm(h), mm(d)), mat);
      me.position.set(mm(x), mm(y), mm(z));
      gruppe.add(me);
      return me;
    };

    // ---- Beholderen og låget (skåret foran) ----
    const pp = halv.plast;
    kasse(W, 4, L, 0, 2, 0, pp);
    for (const s of [-1, 1]) {
      kasse(VÆG, H - LÅG - 4, L, s * (W / 2 - VÆG / 2), 4 + (H - LÅG - 4) / 2, 0, pp);
      kasse(W - 2 * VÆG, H - LÅG - 4, VÆG, 0, 4 + (H - LÅG - 4) / 2, s * (L / 2 - VÆG / 2), pp);
    }
    kasse(W, LÅG, L, 0, H - LÅG / 2, 0, pp);
    // Mærkerne for MIN og MAX på højre side
    const mærke = farve(hel.kul, 0x3a4048);
    for (const y of [MIN, MAX]) {
      const me = new T.Mesh(new T.BoxGeometry(mm(0.6), mm(1.6), mm(16)), mærke);
      me.position.set(mm(W / 2 + 0.3), mm(y), -mm(14));
      gruppe.add(me);
    }

    // ---- Pladeblokken: lommeplader skiftevis negative og positive, separatorer, rammer, faner og distanceplader ----
    const zPlade = (i: number) => -PAKKE / 2 + PITCH * (i + 0.5);
    const pladeForm = () => {
      const højre: [number, number][] = [];
      const h = (Y1 - Y0) / LOMMER;
      for (let i = 0; i < LOMMER; i++) {
        for (let j = 0; j < 6; j++) {
          const f = j / 6;
          højre.push([(T_PLADE / 2) * (0.55 + 0.45 * Math.sin(Math.PI * f)), Y0 + h * (i + f)]);
        }
      }
      højre.push([(T_PLADE / 2) * 0.55, Y1]);
      const pkt = [...højre, ...højre.map(([u, y]) => [-u, y] as [number, number]).reverse()];
      const geo = new T.ExtrudeGeometry(new T.Shape(pkt.map(([u, y]) => new T.Vector2(mm(u), mm(y)))), { depth: mm(B_PLADE), bevelEnabled: false });
      // formens u → verdens −z (formen er symmetrisk), v → y, ekstruderingen → x; ingen spejling
      geo.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0, 0, -1), new T.Vector3(0, 1, 0), new T.Vector3(1, 0, 0)));
      geo.translate(-mm(B_PLADE / 2), 0, 0);
      return geo;
    };
    const geoPlade = pladeForm();
    // Separatoren: en bølget plastplade (lodrette bølger), tynd nok til at ligge i spalten mellem to plader
    const sepForm = () => {
      const top: [number, number][] = [];
      for (let x = -(B_PLADE + 4) / 2; x <= (B_PLADE + 4) / 2 + 0.01; x += 1) top.push([x, 0.25 * Math.sin((2 * Math.PI * x) / 6) + 0.2]);
      const pkt = [...top, ...top.map(([x, v]) => [x, v - 0.4] as [number, number]).reverse()];
      const geo = new T.ExtrudeGeometry(new T.Shape(pkt.map(([x, v]) => new T.Vector2(mm(x), mm(v)))), { depth: mm(Y1 - Y0 + 6), bevelEnabled: false });
      // formens x → x, formens v → −z, ekstruderingen → y; ingen spejling
      geo.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(1, 0, 0), new T.Vector3(0, 0, -1), new T.Vector3(0, 1, 0)));
      geo.translate(0, mm(Y0 - 3), 0);
      return geo;
    };
    const geoSep = sepForm();
    const matPos = farve(kv.kul, 0x46602f); // nikkelhydroxid: mørk olivengrøn
    const matNeg = farve(kv.kul, 0xa3aab3); // cadmium: grå
    const matRamme = farve(kv.staalSnit, 0xb9c1ca); // fornikleret stål
    const matSep = farve(kv.plast, 0xd8c99a);
    const matDist = farve(kv.plast, 0xe6e2d2);
    for (let i = 0; i < PLADER; i++) {
      const z = zPlade(i);
      const positiv = i % 2 === 1;
      const plade = new T.Mesh(geoPlade, positiv ? matPos : matNeg);
      plade.position.z = mm(z);
      gruppe.add(plade);
      // Rammen: sidestænger, fanen foroven og en fane op til polbroen
      for (const s of [-1, 1]) kasse(3, Y1 - Y0 + 4, T_PLADE + 0.4, s * (B_PLADE / 2 + 1.5), (Y0 + Y1) / 2, z, matRamme);
      kasse(B_PLADE + 6, 8, T_PLADE + 0.4, 0, Y1 + 4, z, matRamme);
      kasse(14, 20, T_PLADE + 0.4, positiv ? -POL_X : POL_X, Y1 + 8 + 10, z, matRamme);
      if (i < PLADER - 1) {
        const sep = new T.Mesh(geoSep, matSep);
        sep.position.z = mm(z + PITCH / 2);
        gruppe.add(sep);
      }
    }
    for (const s of [-1, 1]) for (const x of [-42, 0, 42]) kasse(10, Y1 - Y0, 2, x, (Y0 + Y1) / 2, s * (PAKKE / 2 + 1.4), matDist);
    // Polbroerne langs pladeblokken med polbolten op gennem låget
    const BRO_Y = Y1 + 8 + 22;
    for (const s of [-1, 1]) kasse(18, 12, PAKKE + 2, s * POL_X, BRO_Y, 0, matRamme);

    // ---- Poler (hele): polbolt M16, farvet tætningsring, møtrik; den flammehæmmende prop i midten ----
    const rød = farve(hel.gummi, 0xc0392b);
    const blå = farve(hel.gummi, 0x2f6db5);
    const stål = farve(hel.staal, 0xc3cad2);
    const cyl = (r: number, y0: number, y1: number, x: number, mat: THREE.Material, seg = 32) => {
      const me = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), mm(y1 - y0), seg), mat);
      me.position.set(mm(x), mm((y0 + y1) / 2), 0);
      gruppe.add(me);
      return me;
    };
    for (const s of [-1, 1]) {
      const x = s * POL_X;
      cyl(8, BRO_Y, H1, x, stål);
      cyl(17, H, H + 4, x, s < 0 ? rød : blå);
      cyl(13.9, H + 6, H + 19, x, stål, 6);
      cyl(15, H + 4, H + 6, x, stål);
    }
    const gul = farve(hel.plast, 0xf2c230);
    cyl(15, H, H + 18, 0, gul, 40);
    cyl(12, H + 18, H + 22, 0, gul, 40);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * 2 * Math.PI;
      const rib = new T.Mesh(new T.BoxGeometry(mm(2), mm(16), mm(2)), gul);
      rib.position.set(mm(15.4 * Math.cos(a)), mm(H + 9), mm(15.4 * Math.sin(a)));
      rib.rotation.y = -a;
      gruppe.add(rib);
    }

    // ---- Elektrolytten: gennemsigtig, overalt undtagen i hjørnet, hvor pladerne er skåret væk ----
    const ax = W / 2 - VÆG;
    const az = L / 2 - VÆG;
    const lForm = new T.Shape([
      new T.Vector2(mm(-ax), mm(az)), new T.Vector2(mm(ax), mm(az)), new T.Vector2(mm(ax), -mm(Z_SNIT)), new T.Vector2(0, -mm(Z_SNIT)), new T.Vector2(0, mm(-az)), new T.Vector2(mm(-ax), mm(-az)),
    ]);
    const elytGeo = new T.ExtrudeGeometry(lForm, { depth: mm(NIVEAU - 4), bevelEnabled: false });
    // formens x → x, formens y → −z, ekstruderingen → y; ingen spejling
    elytGeo.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(1, 0, 0), new T.Vector3(0, 0, -1), new T.Vector3(0, 1, 0)));
    const elytMat = new T.MeshStandardMaterial({ color: 0x9fd3ea, transparent: true, opacity: 0.2, depthWrite: false, roughness: 0.1, side: T.DoubleSide });
    const elyt = new T.Mesh(elytGeo, elytMat);
    elyt.position.y = mm(4);
    elyt.userData.åben = true;
    gruppe.add(elyt);

    // ---- Gassen (laget tryk): bobler fra pladerne op gennem elektrolytten og ud gennem proppen ----
    const P = (x: number, y: number, z: number) => [mm(x), mm(y), mm(z)] as [number, number, number];
    const gasBaner: [number, number, number][][] = [];
    for (const i of [9, 11, 13, 15]) {
      const zg = zPlade(i) + PITCH / 2; // i spalten mellem to plader, set i snittet
      gasBaner.push([P(0.8, 110, zg), P(0.8, Y1, zg), P(0.8, NIVEAU - 4, zg), P(0, H - LÅG - 6, zg * 0.5), P(0, H - LÅG, 0), P(0, H + 22, 0), P(0, H + 60, 0)]);
    }
    const gas = strømbånd(T, gasBaner, { start: 0xe8f1f6, midt: 0xcfe0ea, slut: 0xb7c8d4, radius: mm(1.6), fart: 0.25, antal: 18, opacitet: 0.85 });
    gruppe.add(gas.gruppe);

    // ---- Strømmen ved afladning (laget strom): fra den negative pol gennem pladerne og elektrolytten til den positive ----
    const zN = zPlade(8); // den midterste, negative plade (hel; snittet går i spalten foran den)
    const zP = zPlade(9); // den positive plade foran den
    const kurver: [number, number, number][][] = [
      [P(POL_X, H1, 0), P(POL_X, BRO_Y, 0), P(POL_X, BRO_Y, zN - 4), P(POL_X, Y1 + 8, zN - 4), P(22, Y1, zN + T_PLADE / 2 + 0.5), P(22, 170, zN + T_PLADE / 2 + 0.5), P(0.8, 170, zN + T_PLADE / 2 + 0.5),
        P(0.8, 170, zP), P(0.8, Y1, zP), P(0.8, Y1 + 8, zP + 1.6), P(-POL_X, Y1 + 8, zP + 1.6), P(-POL_X, BRO_Y, zP + 1.6), P(-POL_X, BRO_Y, 0), P(-POL_X, H1, 0)],
      [P(0.8, 90, zN + T_PLADE / 2 + 0.5), P(0.8, 90, zP)],
      [P(0.8, 240, zN + T_PLADE / 2 + 0.5), P(0.8, 240, zP)],
      [P(0.8, 130, zPlade(10)), P(0.8, 130, zP)],
      [P(0.8, 210, zPlade(10)), P(0.8, 210, zP)],
    ];
    const strøm = elstrøm(T, kurver, { radius: mm(0.9), fart: 0.25, afstand: mm(9) });
    gruppe.add(strøm.gruppe);

    const v = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z)).add(gruppe.position);
    return {
      gruppe,
      ankre: {
        nc_pos: v(0.3, 215, zP),
        nc_neg: v(30, 200, zN + T_PLADE / 2 + 0.3),
        nc_sep: v(0.3, 250, zP + PITCH / 2),
        nc_ramme: v(-20, Y1 + 8, zPlade(16)),
        nc_bro: v(POL_X + 9, BRO_Y, -12),
        nc_distance: v(-42, 150, PAKKE / 2 + 2.4),
        nc_elyt: v(32, NIVEAU, -16),
        nc_pol: v(-POL_X + 12, H + 12, 6),
        nc_prop: v(0, H + 12, 15),
        nc_beholder: v(W / 2, 120, -20),
        nc_gas: v(0.8, 200, zPlade(11) + PITCH / 2),
        nc_u: v(-POL_X, H1, 0),
        nc_c: v(POL_X, H1, 0),
        nc_i: v(22, 170, zN + T_PLADE / 2 + 0.5),
      },
      lagObjekter: { tryk: [gas.gruppe], strom: [strøm.gruppe] },
      kamera: { position: [8.8, 4.6, 7.6], mål: [0, 0, 0] },
      opdater(t) {
        gas.opdater(t);
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

// UV-anlæg (lukket UV-reaktor i rør) berson InLine 4250, tegnet efter NSF/EPA's verifikationsrapport "UV Disinfection
// For Reuse Applications: Aquionics, Inc. bersonInLine 4250 UV System" (ETV, september 2003): reaktorens beskrivelse
// (afsnit 3.1: rørets indre diameter og længde, krydsrøret med endeplader, seks mellemtrykslamper i en forskudt række
// med 75 mm deling, lysbuens længde, kvartsrørenes diameter og godstykkelse, viskere med motor og ledeskrue, UV-føler,
// lem, aftapning og udluftning), berson-tegningen af lampernes placering (fig. 3-2, tegning 040-032-01) og
// layouttegningen (fig. 3-1, tegning 040-046-01: flanger, delekreds, huller, længder).
// Vandet løber langs x gennem hovedrøret. Krydsrøret ligger langs z, og lamperne ligger i det, vinkelret på strømmen.
// Kvarten foroven og forrest (y > 0 og z > 0) af huset er skåret væk; lamper, kvartsrør og viskere er hele.
import type * as THREE from 'three';
import { cylZ, materialer, modUret, sekskant, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra rapporten og berson-tegningerne. Mål i mm.
const D_IND = 350; // hovedrørets og krydsrørets indre diameter
const L_HOVED = 755; // hovedrøret mellem flangefladerne
const L_KRYDS = 765; // krydsrøret over endepladerne (HXLS)
const FLANGE = { D: 533, delekreds: 476, huller: 12, d: 30 }; // flangerne (ANSI fjorten tommer)
const LAMPER = 6;
const DELING = 75; // afstanden mellem nabolampernes centre
const LYSBUE = 350; // lampens effektive lysbue
const KVARTS = { D: 33, t: 1.5 }; // kvartsrørene
// Antaget: godstykkelser, flangetykkelse, endeplader, rækkens hældning (aflæst på fig. 3-2), lampernes ydre mål,
// viskerpladen, ledeskruens og motorens placering og føleren på toppen
const T_VAEG = 4;
const T_FLANGE = 25;
const ENDEPLADE = { D: 400, t: 20 };
const HAELD = (28 * Math.PI) / 180; // rækkernes hældning fra lodret (aflæst på fig. 3-2)
const SKRUE = { x: 120, y: -100 };

export const uvanlaeg: Komponent = {
  id: 'uvanlaeg',
  titel: 'UV-anlæg',
  beskrivelse: 'Lukket UV-reaktor, hvor vandet løber forbi seks UV-lamper i kvartsrør. Ultraviolet lys omkring to hundrede og fireoghalvtreds nanometer beskadiger arvematerialet i bakterier og virus, så de ikke kan formere sig. Der tilsættes ingen kemikalier.',
  fag: 'Miljøteknik og renseanlæg',
  kilde: {
    titel: 'Environmental Technology Verification Report: UV Disinfection For Reuse Applications, Aquionics bersonInLine 4250 UV System',
    udgiver: 'NSF International og U.S. EPA (ETV)',
    udgave: '03/11/WQPC-SWP, september 2003',
    url: 'https://archive.epa.gov/nrmrl/archive-etv/web/pdf/09_vr_4250uv.pdf',
    model: 'bersonInLine 4250 med seks mellemtrykslamper',
    maal: [
      'Hovedrørets indre diameter og længde og krydsrøret med endeplader og samme diameter',
      'Seks lamper i to forskudte rækker vinkelret på strømmen med deling mellem nabolamperne, lysbuens længde og kvartsrørenes diameter og godstykkelse',
      'Flangerne: diameter, delekreds og huller',
      'Viskere af teflon, der køres langs kvartsrørene af en motor med ledeskrue, UV-føleren ved den øverste lampe og temperaturføleren',
      'Lampernes ydelse falder med tiden, og effekten skrues op, når den er faldet til halvfjerds procent',
    ],
    antaget: [
      'Godstykkelser, flangernes og endepladernes tykkelse og endepladernes diameter',
      'Rækkens hældning er aflæst på tegningen af lampernes placering; lampernes ydre mål, viskerpladen og placeringen af ledeskruen, motoren og føleren',
      'Lemmen, aftapningerne og udluftningerne og indsatsen, der fordeler vandet ved indløbet, er ikke tegnet',
    ],
    stykliste: 'Reaktorens dele i rapportens beskrivelse og på berson-tegningerne af reaktoren og lampernes placering',
  },
  dele: [
    { navn: 'Reaktorhus med krydsrør og endeplader', label: 'uv_hus' },
    { navn: 'Flanger', label: 'uv_hus' },
    { navn: 'UV-lamper', label: 'uv_lampe' },
    { navn: 'Kvartsrør', label: 'uv_kvarts' },
    { navn: 'Viskere med ledeskrue og motor', label: 'uv_visker' },
    { navn: 'UV-føler og temperaturføler', label: 'uv_foeler' },
  ],
  labels: [
    { id: 'uv_hus', lag: 'dele', gruppe: 'Reaktor', navn: 'Reaktorhus', def: 'Et rør af rustfrit stål med flanger, som vandet løber lige igennem. Et krydsrør med samme diameter bærer lamperne, der går gennem endepladerne og er tætnet der.' },
    { id: 'uv_lampe', lag: 'dele', gruppe: 'Reaktor', navn: 'UV-lamper', def: 'Mellemtrykslamper med kviksølvdamp. De står på tværs af strømmen i to forskudte rækker, så alt vandet kommer tæt forbi en lampe. Tilslutningerne sidder uden for endepladerne, så en lampe kan skiftes uden at tømme reaktoren.' },
    { id: 'uv_kvarts', lag: 'dele', gruppe: 'Reaktor', navn: 'Kvartsrør', def: 'Hver lampe sidder i et rør af kvartsglas, der lukker det meste af UV-lyset igennem og holder vandet væk fra den varme lampe.' },
    { id: 'uv_visker', lag: 'dele', gruppe: 'Reaktor', navn: 'Viskere', def: 'Ringe af teflon kører frem og tilbage langs kvartsrørene og tørrer belægninger af, så lyset ikke dæmpes. En motor driver dem med en ledeskrue.' },
    { id: 'uv_foeler', lag: 'dele', gruppe: 'Reaktor', navn: 'UV-føler', def: 'Føleren måler lysstyrken fra den øverste lampe, så tavlen kan vise, når lamperne ældes, kvartsrørene bliver beskidte, eller vandet er uklart. En temperaturføler ved siden af melder, hvis huset bliver for varmt.' },
    { id: 'uv_strom', lag: 'tryk', navn: 'Strømning', def: 'Vandet løber på tværs af lamperne. Jo længere tid det er tæt på en lampe, jo større UV-dosis får det.' },
    { id: 'uv_dosis', lag: 'effekt', navn: 'UV-dosis', def: 'Dosis er lysstyrken gange tiden, vandet er i lyset. Den falder, når vandet er uklart, kvartsrørene er beskidte, eller lamperne ældes; derfor skrues lampeeffekten op, når lysstyrken er faldet til halvfjerds procent.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, -1, 0), 0), new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit, kryds: true });
    const mm = (x: number) => x / 150; // 1 enhed = 150 mm
    const gruppe = new T.Group();
    const hel = (mat: THREE.Material) => {
      const k = mat.clone();
      k.clippingPlanes = [];
      return k;
    };
    const R = D_IND / 2;

    // Rørvæggene: en flade af radius r om x (hovedrøret) eller om z (krydsrøret), uden det stykke, der ligger inde i det
    // andet rør. Hovedrørets væg ligger inde i krydsrøret, hvor |x| < r·|sin φ|; krydsrørets, hvor |z| < r·|cos ψ|.
    const rørflade = (akse: 'x' | 'z', r: number, halvL: number) => {
      const pos: number[] = [];
      const idx: number[] = [];
      const NV = 96;
      const NU = 10;
      for (const side of [-1, 1]) {
        const start = pos.length / 3;
        for (let i = 0; i <= NV; i++) {
          const v = (i / NV) * 2 * Math.PI;
          const kant = akse === 'x' ? r * Math.abs(Math.sin(v)) : r * Math.abs(Math.cos(v));
          for (let j = 0; j <= NU; j++) {
            const u = side * (kant + ((halvL - kant) * j) / NU);
            if (akse === 'x') pos.push(mm(u), mm(r * Math.cos(v)), mm(r * Math.sin(v)));
            else pos.push(mm(r * Math.cos(v)), mm(r * Math.sin(v)), mm(u));
          }
        }
        for (let i = 0; i < NV; i++) {
          for (let j = 0; j < NU; j++) {
            const a = start + i * (NU + 1) + j;
            const b = a + NU + 1;
            idx.push(a, b, a + 1, b, b + 1, a + 1);
          }
        }
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      const me = new T.Mesh(g, m.hus);
      me.userData.åben = true; // en tynd flade: ingen snitflade
      gruppe.add(me);
    };
    for (const r of [R, R + T_VAEG]) {
      rørflade('x', r, L_HOVED / 2 - T_FLANGE);
      rørflade('z', r, L_KRYDS / 2 - ENDEPLADE.t);
    }
    // Flangerne på hovedrøret (trukket langs x) med huller på delekredsen
    for (const sx of [-1, 1]) {
      const f = new T.Shape().absarc(0, 0, mm(FLANGE.D / 2), 0, 2 * Math.PI, false);
      f.holes.push(new T.Path().absarc(0, 0, mm(R), 0, 2 * Math.PI, true));
      for (let k = 0; k < FLANGE.huller; k++) {
        const w = ((k + 0.5) * 2 * Math.PI) / FLANGE.huller;
        f.holes.push(new T.Path().absarc(mm((FLANGE.delekreds / 2) * Math.cos(w)), mm((FLANGE.delekreds / 2) * Math.sin(w)), mm(FLANGE.d / 2), 0, 2 * Math.PI, true));
      }
      const geo = new T.ExtrudeGeometry(modUret(T, f, 48), { depth: mm(T_FLANGE), bevelEnabled: false, curveSegments: 48 });
      geo.rotateY(Math.PI / 2);
      const me = new T.Mesh(geo, m.hus);
      me.position.x = mm(sx > 0 ? L_HOVED / 2 - T_FLANGE : -L_HOVED / 2);
      gruppe.add(me);
    }
    // Endepladerne på krydsrøret med boltehoveder og en flangering
    for (const sz of [-1, 1]) {
      const z0 = sz > 0 ? L_KRYDS / 2 - ENDEPLADE.t : -L_KRYDS / 2;
      gruppe.add(cylZ(T, mm(ENDEPLADE.D / 2), mm(z0), mm(z0 + ENDEPLADE.t), m.hus, 0, 64));
      gruppe.add(cylZ(T, mm(ENDEPLADE.D / 2), mm(sz > 0 ? z0 - 18 : z0 + ENDEPLADE.t), mm(sz > 0 ? z0 : z0 + ENDEPLADE.t + 18), m.hus, mm(R + T_VAEG - 1), 64));
      for (let k = 0; k < 12; k++) {
        const w = (k * 2 * Math.PI) / 12;
        const x = 187 * Math.cos(w);
        const y = 187 * Math.sin(w);
        if (sz > 0 && y > 0) continue; // i det bortskårne hjørne
        const b = sekskant(T, mm(9), mm(sz > 0 ? z0 + ENDEPLADE.t : z0 - 8), mm(sz > 0 ? z0 + ENDEPLADE.t + 8 : z0), m.staal);
        b.position.set(mm(x), mm(y), 0);
        gruppe.add(b);
      }
    }

    // Lamperne: to parallelle rækker med tre lamper, rækkerne og lamperne i hver række med delingen imellem, og den ene
    // række forskudt en deling (et gitter på to gange fire med to modsatte hjørner tomme), drejet som på fig. 3-2.
    // Lampe et er den øverste ved UV-føleren.
    const akse = [Math.sin(HAELD), Math.cos(HAELD)];
    const tvaers = [Math.cos(HAELD), -Math.sin(HAELD)];
    const D = DELING;
    const gitter: [number, number][] = [[1.5 * D, -D / 2], [0.5 * D, -D / 2], [0.5 * D, D / 2], [-0.5 * D, -D / 2], [-0.5 * D, D / 2], [-1.5 * D, D / 2]];
    const lamper: [number, number][] = gitter.slice(0, LAMPER).map(([s, w]) => [s * akse[0] + w * tvaers[0], s * akse[1] + w * tvaers[1]]);
    const glas = hel(m.glas);
    glas.side = T.FrontSide;
    const lampeMat = hel(m.keramik) as THREE.MeshStandardMaterial;
    lampeMat.color.setHex(0xdfe6ff); // blåhvid lampe
    const plast = hel(m.plast);
    const halvKryds = L_KRYDS / 2;
    for (const [x, y] of lamper) {
      const g = new T.Group();
      g.position.set(mm(x), mm(y), 0);
      g.add(cylZ(T, mm(KVARTS.D / 2), mm(-halvKryds - 12), mm(halvKryds + 12), glas, mm(KVARTS.D / 2 - KVARTS.t), 32));
      g.add(cylZ(T, mm(10), mm(-LYSBUE / 2 - 60), mm(LYSBUE / 2 + 60), lampeMat, 0, 24));
      for (const sz of [-1, 1]) {
        g.add(cylZ(T, mm(22), mm(sz > 0 ? halvKryds : -halvKryds - 30), mm(sz > 0 ? halvKryds + 30 : -halvKryds), hel(m.ramme), 0, 24)); // lampetilslutning
      }
      gruppe.add(g);
    }
    // Viskerne: en plade med en teflonring om hvert kvartsrør, ført af ledeskruen
    const visker = new T.Group();
    gruppe.add(visker);
    {
      // Pladen: et afrundet rektangel langs lamperækken med huller til kvartsrørene og en arm ud til ledeskruens møtrik
      const halvU = 1.5 * DELING + 30;
      const halvV = DELING / 2 + 30;
      const rh = 25;
      const lok: [number, number][] = [];
      for (const [cu, cv, v0] of [[halvU - rh, halvV - rh, 0], [-halvU + rh, halvV - rh, Math.PI / 2], [-halvU + rh, -halvV + rh, Math.PI], [halvU - rh, -halvV + rh, 1.5 * Math.PI]] as const) {
        for (let i = 0; i <= 6; i++) {
          const w = v0 + (i / 6) * (Math.PI / 2);
          lok.push([cu + rh * Math.cos(w), cv + rh * Math.sin(w)]);
        }
      }
      const tilXY = ([u, v]: [number, number]) => new T.Vector2(mm(u * akse[0] + v * tvaers[0]), mm(u * akse[1] + v * tvaers[1]));
      const f = new T.Shape(lok.map(tilXY));
      for (const [x, y] of lamper) f.holes.push(new T.Path().absarc(mm(x), mm(y), mm(KVARTS.D / 2 + 1), 0, 2 * Math.PI, true));
      const geo = new T.ExtrudeGeometry(modUret(T, f, 24), { depth: mm(10), bevelEnabled: false, curveSegments: 24 });
      geo.translate(0, 0, -mm(5));
      const stål = hel(m.staal);
      visker.add(new T.Mesh(geo, stål));
      for (const [x, y] of lamper) {
        const ring = new T.Mesh(new T.TorusGeometry(mm(KVARTS.D / 2 + 2), mm(3), 10, 32), plast);
        ring.position.set(mm(x), mm(y), 0);
        visker.add(ring);
      }
      // Armen og møtrikken på ledeskruen
      const møtrik = cylZ(T, mm(20), -mm(15), mm(15), stål, mm(10.5), 24);
      møtrik.position.set(mm(SKRUE.x), mm(SKRUE.y), 0);
      visker.add(møtrik);
      const fra = new T.Vector2(SKRUE.x, SKRUE.y);
      // Armen ender ved pladens kant ud for den femte lampe, så den ikke rammer kvartsrørene
      const uKant = -0.55 * DELING;
      const vKant = halvV - 5;
      const til = new T.Vector2(uKant * akse[0] + vKant * tvaers[0], uKant * akse[1] + vKant * tvaers[1]);
      const arm = new T.Mesh(new T.BoxGeometry(mm(fra.distanceTo(til)), mm(16), mm(10)), stål);
      arm.position.set(mm((fra.x + til.x) / 2), mm((fra.y + til.y) / 2), 0);
      arm.rotation.z = Math.atan2(til.y - fra.y, til.x - fra.x);
      visker.add(arm);
    }
    gruppe.add(cylZ(T, mm(10), mm(-halvKryds), mm(halvKryds + 30), hel(m.staal), 0, 20).translateX(mm(SKRUE.x)).translateY(mm(SKRUE.y)));
    // Motoren til viskerne uden for den forreste endeplade
    {
      const motor = cylZ(T, mm(45), mm(halvKryds + 30), mm(halvKryds + 150), hel(m.fod), 0, 32);
      motor.position.set(mm(SKRUE.x), mm(SKRUE.y), 0);
      gruppe.add(motor);
    }
    // UV-føleren og temperaturføleren på krydsrørets top ved den bageste ende
    {
      const sokkel = new T.Mesh(new T.CylinderGeometry(mm(22), mm(22), mm(30), 24), hel(m.staal));
      sokkel.position.set(mm(25), mm(R + T_VAEG + 12), mm(-halvKryds + 90));
      gruppe.add(sokkel);
      const føler = new T.Mesh(new T.BoxGeometry(mm(60), mm(75), mm(80)), hel(m.ramme));
      føler.position.set(mm(25), mm(R + T_VAEG + 64), mm(-halvKryds + 90));
      gruppe.add(føler);
      const ptSokkel = sekskant(T, mm(14), 0, mm(14), hel(m.staal));
      ptSokkel.rotation.x = -Math.PI / 2;
      ptSokkel.position.set(mm(85), mm(R + T_VAEG - 2), mm(-halvKryds + 90));
      gruppe.add(ptSokkel);
      const pt = new T.Mesh(new T.CylinderGeometry(mm(7), mm(7), mm(50), 16), hel(m.staal));
      pt.position.set(mm(85), mm(R + T_VAEG + 35), mm(-halvKryds + 90));
      gruppe.add(pt);
    }

    // Lyset (laget effekt): en violet zone om hver lampes lysbue
    const lys = new T.Group();
    {
      const lysMat = hel(m.glas) as THREE.MeshStandardMaterial;
      lysMat.color.setHex(0x9b6cff);
      lysMat.emissive.setHex(0x6a3cff);
      lysMat.opacity = 0.12;
      for (const [x, y] of lamper) {
        const c = cylZ(T, mm(38), mm(-LYSBUE / 2), mm(LYSBUE / 2), lysMat, 0, 32);
        c.position.set(mm(x), mm(y), 0);
        lys.add(c);
      }
    }
    gruppe.add(lys);

    // Vandet (laget tryk): langs x gennem reaktoren mellem lamperne; farven viser den UV-dosis, vandet har fået
    const P = (pk: [number, number, number][]) => pk.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const vej = (y: number, z: number, dy: number) =>
      P([[-L_HOVED / 2, y, z], [-200, y, z], [-80, y + dy, z], [0, y + dy * 1.4, z], [80, y + dy, z], [200, y, z], [L_HOVED / 2, y, z]]);
    const strøm = strømbånd(T, [vej(140, 40, 0), vej(85, 110, -12), vej(10, 60, 14), vej(-70, 90, -14), vej(-140, 40, 0)], {
      start: TRYKFARVER.lav, midt: TRYKFARVER.midt, slut: TRYKFARVER.høj, midtVed: 0.5, radius: mm(7), fart: 0.25, antal: 18, opacitet: 0.9,
    });
    gruppe.add(strøm.gruppe);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z)).add(gruppe.position);
    const [l1x, l1y] = lamper[0];
    return {
      gruppe,
      ankre: {
        uv_hus: p(-250, Math.sqrt((R + T_VAEG) ** 2 - 60 * 60), -60),
        uv_lampe: p(lamper[2][0], lamper[2][1] + 10, 120),
        uv_kvarts: p(l1x, l1y + KVARTS.D / 2, 150),
        uv_visker: p(125 * akse[0] + 40 * tvaers[0], 125 * akse[1] + 40 * tvaers[1], 6), // pladens forside ved det øverste hjørne
        uv_foeler: p(25, R + T_VAEG + 102, -halvKryds + 90),
        uv_strom: p(-250, 140, 40),
        uv_dosis: p(lamper[0][0], lamper[0][1] + 38, 100),
      },
      lagObjekter: { tryk: [strøm.gruppe], effekt: [lys] },
      kamera: { position: [5.6, 4.2, 7.6], mål: [0, -0.1, 0] },
      opdater(t) {
        visker.position.z = mm(300 * Math.sin(0.25 * t));
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

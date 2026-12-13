// Stiv akselkobling: flangekobling (skivekobling) DIN 116 form A, størrelse 50, tegnet efter REEL-Antriebstechniks katalog
// "Drehstarre Kupplungen DIN 115 / DIN 116" (s. 6–7): boring, navets og flangens diameter, boltehullerne, længderne, fasen
// og pasboltene efter DIN 609 (gevind, længde og antal). Tegningen på s. 6 er målfast for størrelse 50 (forholdet mellem
// flange, nav, boring og længde passer med tabellen), så boltenes hulkreds og spalten mellem halvdelene er målt op på den.
// Koblingens akse er x; halvdelene mødes ved x = 0. Snittet går gennem aksen (planet z = 0), og forsiden er skåret væk med
// snitplaner (stencil-snitflader), så boltehuller og noter kan skæres rigtigt.
import type * as THREE from 'three';
import { drej, materialer, modUret, sekskant, strømbånd } from './dele';
import type { Komponent, Model } from './typer';

// Fra kataloget (størrelse 50, form A). Mål i mm.
const D1 = 50; // boring
const D2 = 95; // navets diameter
const D3 = 160; // flangens diameter
const D5 = 11; // boltehullerne (til pasboltenes skaft)
const L1 = 141; // samlet længde
const L3 = 70; // en halvdels længde
const L4 = 18; // flangens tykkelse
const F = 1.6; // fasen
const BOLTE = { antal: 3, l: 50 }; // pasbolte M10 × 50 efter DIN 609
// Fra normerne: pasbolten (DIN 609, M10) og noten til pasfederen (DIN 6885, aksel over fireogfyrre til halvtreds mm)
const BOLT = { skaft: 11, gevind: 5, sw: 16, k: 7, møtrik: 8 };
const FEDER = { b: 14, t2: 3.8 };
// Målt op på tegningen
const LK = 127; // boltenes hulkreds
const SPALTE = L1 - 2 * L3; // spalten mellem halvdelene (tegningens mål "1")

export const akselkobling: Komponent = {
  id: 'akselkobling',
  titel: 'Akselkobling (flangekobling)',
  beskrivelse: 'Stiv flangekobling skåret op: to halvdele med nav og flange sættes på hver sin aksel med en pasfeder og boltes sammen med pasbolte. Koblingen overfører momentet uden slør, men tåler ingen forskydning mellem akslerne.',
  fag: 'Vedligeholdsteknik',
  kilde: {
    titel: 'Drehstarre Kupplungen DIN 115 / DIN 116 (katalog)',
    udgiver: 'REEL-Antriebstechnik (kopi hos University of Patras)',
    udgave: 'Scheibenkupplungen DIN 116, Normalausführung, s. 6–7',
    url: 'https://eclass.upatras.gr/modules/document/file.php/MECH1178/12.%20%CE%86%CE%BE%CE%BF%CE%BD%CE%B5%CF%82/%CE%A3%CF%8D%CE%BD%CE%B4%CE%B5%CF%83%CE%BC%CE%BF%CE%B9.pdf',
    model: 'Scheibenkupplung DIN 116 form A størrelse 50',
    maal: [
      'Boringen og dens tolerance (fast pasning), navets og flangens diameter og boltehullerne',
      'Den samlede længde, halvdelenes længde, flangens tykkelse og fasen',
      'Pasboltene: gevind, længde og antal',
      'Materialet: gråt støbejern eller stål',
    ],
    antaget: [
      'Boltenes hulkreds og spalten mellem halvdelene er målt op på tegningen, som er målfast for denne størrelse',
      'Pasboltenes skaft, hoved og møtrik er tegnet efter normen for pasbolte, og notens bredde og dybde efter normen for pasfedre',
      'Centreringen mellem halvdelene er ikke vist; halvdelene er centreret af pasboltene',
      'Møtrikkerne er almindelige sekskantmøtrikker; kataloget nævner kun pasboltene',
    ],
    stykliste: 'Tabellen i kataloget: koblingshalvdele og sekskantpasbolte',
  },
  dele: [
    { navn: 'Koblingshalvdele', label: 'ak_halvdel' },
    { navn: 'Sekskantpasbolte', label: 'ak_bolt' },
    { navn: 'Møtrikker', label: 'ak_bolt' },
  ],
  labels: [
    { id: 'ak_halvdel', lag: 'dele', gruppe: 'Kobling', navn: 'Koblingshalvdel', def: 'Hver halvdel har et nav, der sidder på akslen, og en flange, der boltes til den anden halvdel. Navet har en not til pasfederen; boringen er lavet med fast pasning.' },
    { id: 'ak_bolt', lag: 'dele', gruppe: 'Kobling', navn: 'Pasbolte', def: 'Pasboltene har et slebet skaft, der passer præcist i hullerne, og spændes med møtrikker. De holder halvdelene centreret og overfører momentet som forskydning i skaftet, ud over friktionen mellem flangerne.' },
    { id: 'ak_not', lag: 'dele', gruppe: 'Kobling', navn: 'Not til pasfeder', def: 'Pasfederen sidder i en not i både aksel og nav og overfører momentet mellem dem. Akslerne skal flugte nøjagtigt, for koblingen kan ikke optage skævhed eller forskydning.' },
    { id: 'kraftmoment', lag: 'effekt', begreb: 'kraftmoment', def: 'Momentet går fra den ene aksel gennem pasfederen i noten til navet, ud i flangen, gennem boltene til den anden flange og tilbage gennem nav og pasfeder til den anden aksel.' },
    { id: 'spaending', lag: 'effekt', begreb: 'spaending', def: 'Pasboltene belastes på forskydning i spalten mellem flangerne, og pasfederen på forskydning og fladetryk. Koblingens største moment er sat, så ingen af delene bliver overbelastet.' },
    { id: 'massetraeghed', lag: 'effekt', begreb: 'massetraeghed', def: 'Kataloget giver koblingens massetræghedsmoment. Det lægges til motorens og maskinens, når man regner på opstart og svingninger.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 60; // 1 enhed = 60 mm
    const gruppe = new T.Group();
    const drejer = new T.Group(); // koblingen og akslerne
    gruppe.add(drejer);

    // Flad form (u, v) trukket langs x fra a til b: u → −z, v → y
    const langsX = (form: THREE.Shape, a: number, b: number, mat: THREE.Material) => {
      const me = new T.Mesh(new T.ExtrudeGeometry(modUret(T, form, 64), { depth: mm(b - a), bevelEnabled: false, curveSegments: 64 }), mat);
      me.rotation.y = Math.PI / 2;
      me.position.x = mm(a);
      drejer.add(me);
      return me;
    };
    // Boringen med noten til pasfederen foroven (som hul, med uret)
    const boringMedNot = () => {
      const r = D1 / 2;
      const a = Math.asin(FEDER.b / 2 / r);
      const p = new T.Path();
      p.moveTo(mm(FEDER.b / 2), mm(r * Math.cos(a)));
      p.absarc(0, 0, mm(r), Math.PI / 2 - a, Math.PI / 2 + a - 2 * Math.PI, true);
      p.lineTo(mm(-FEDER.b / 2), mm(r + FEDER.t2));
      p.lineTo(mm(FEDER.b / 2), mm(r + FEDER.t2));
      p.closePath();
      return p;
    };
    const vBolt = (i: number) => Math.PI / 2 + (i * 2 * Math.PI) / BOLTE.antal; // en bolt foroven ligger i snittet
    const cirkel = (r: number) => new T.Shape().absarc(0, 0, mm(r), 0, 2 * Math.PI, false);

    // De to koblingshalvdele: nav med fase og flange med boltehuller
    for (const s of [-1, 1]) {
      const x0 = (s * SPALTE) / 2; // flangens anlægsflade
      const flange = cirkel(D3 / 2);
      flange.holes.push(boringMedNot());
      for (let i = 0; i < BOLTE.antal; i++) {
        const v = vBolt(i);
        flange.holes.push(new T.Path().absarc(mm((-LK / 2) * Math.cos(v)), mm((LK / 2) * Math.sin(v)), mm(D5 / 2), 0, 2 * Math.PI, true));
      }
      const a = s < 0 ? x0 - L4 : x0;
      langsX(flange, a, a + L4, m.roterende);
      const nav = cirkel(D2 / 2);
      nav.holes.push(boringMedNot());
      const b0 = s < 0 ? -L1 / 2 + F : x0 + s * L4;
      const b1 = s < 0 ? x0 - L4 : L1 / 2 - F;
      langsX(nav, b0, b1, m.roterende);
      // Navets ende inden for fasen og selve fasen (en drejet ring med trekantet profil)
      const ende = cirkel(D2 / 2 - F);
      ende.holes.push(boringMedNot());
      langsX(ende, s < 0 ? -L1 / 2 : L1 / 2 - F, s < 0 ? -L1 / 2 + F : L1 / 2, m.roterende);
      const xf = s < 0 ? -L1 / 2 + F : L1 / 2 - F;
      const ring = drej(T, [[D2 / 2 - F, xf], [D2 / 2, xf], [D2 / 2 - F, xf - s * F]].map(([r, x]) => [mm(r), mm(x)] as [number, number]), m.roterende, { segmenter: 96 });
      ring.rotation.y = Math.PI / 2; // drejeaksen z → x
      drejer.add(ring);
    }

    // Pasboltene med hovedet til højre og møtrikken til venstre
    const xHoved = SPALTE / 2 + L4;
    for (let i = 0; i < BOLTE.antal; i++) {
      const v = vBolt(i);
      const y = (LK / 2) * Math.sin(v);
      const z = (LK / 2) * Math.cos(v);
      const skaft = new T.Mesh(new T.CylinderGeometry(mm(BOLT.skaft / 2), mm(BOLT.skaft / 2), mm(2 * L4 + SPALTE), 24), m.staalSnit);
      skaft.rotation.z = Math.PI / 2;
      skaft.position.set(0, mm(y), mm(z));
      const gevindL = BOLTE.l - (2 * L4 + SPALTE);
      const gevind = new T.Mesh(new T.CylinderGeometry(mm(BOLT.gevind), mm(BOLT.gevind), mm(gevindL), 20), m.staalSnit);
      gevind.rotation.z = Math.PI / 2;
      gevind.position.set(mm(-xHoved - gevindL / 2), mm(y), mm(z));
      const hoved = sekskant(T, mm(BOLT.sw / Math.sqrt(3)), 0, mm(BOLT.k), m.staalSnit);
      hoved.rotation.y = Math.PI / 2;
      hoved.position.set(mm(xHoved), mm(y), mm(z));
      const møtrik = sekskant(T, mm(BOLT.sw / Math.sqrt(3)), 0, mm(BOLT.møtrik), m.staalSnit, mm(BOLT.gevind));
      møtrik.rotation.y = -Math.PI / 2;
      møtrik.position.set(mm(-xHoved), mm(y), mm(z));
      drejer.add(skaft, gevind, hoved, møtrik);
    }

    // Momentets vej (laget "effekt"): noten (pasfederen) → nav → flange → bolt → flange → nav → noten
    const P = (pk: [number, number][]) => pk.map(([x, y]) => [mm(x), mm(y), mm(1)] as [number, number, number]);
    const yNot = D1 / 2 + FEDER.t2 / 2;
    const moment = strømbånd(T, [P([
      [-60, yNot], [-44, yNot + 2], [-32, 36], [-16, 48], [-8, 58], [-2, LK / 2], [2, LK / 2], [8, 58], [16, 48], [32, 36], [44, yNot + 2], [60, yNot],
    ])], { start: 0xf2c14e, slut: 0xd2453b, radius: mm(2.2), fart: 0.2, antal: 14, opacitet: 0.9 });
    gruppe.add(moment.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        ak_halvdel: p(-L1 / 2 + 20, D2 / 2 - 6),
        ak_bolt: p(xHoved + BOLT.k, LK / 2),
        ak_not: p(40, D1 / 2 + FEDER.t2 / 2, -FEDER.b / 2),
        kraftmoment: p(-60, yNot, 1),
        spaending: p(0, LK / 2, 1),
        massetraeghed: p(30, -(D2 / 2 + D1 / 2) / 2),
      },
      lagObjekter: { effekt: [moment.gruppe] },
      kamera: { position: [1.5, 2.0, 4.4], mål: [0, 0.05, -0.1] },
      // Koblingen står stille, så labels bliver på boltene; momentets vej er animeret i laget "effekt"
      opdater(t) {
        moment.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

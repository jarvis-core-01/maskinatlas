// Smeltesikring: NH-knivsikring størrelse 00, driftsklasse gG (Siemens 3NA38..), i en keramisk sikringsunderdel
// (Siemens 3NH3030), tegnet efter Siemens' "Fuse Systems" (konfigurationsmanual 10/2015): målene for sikringen (s. 66),
// målene for underdelen (s. 71) og beskrivelsen af opbygningen (smelteleder med indsnævringer, kvartssand, keramisk
// legeme, frontindikator, grebsører; s. 4–6 og 68).
// Underdelen er skruet på en lodret plade (x = 0); x peger ud fra pladen mod sikringens forside med grebsørerne, y op
// langs sikringens akse og z på tværs. Den ene side (z > 0) er skåret væk.
import type * as THREE from 'three';
import { materialer, sekskant, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra manualen (sikring størrelse 00 og underdel 3NH3030). Mål i mm.
const B = 30; // sikringens bredde (b)
const H1 = 54; // mellem endepladerne (h1)
const H2 = 80; // over knivene (h2)
const T1 = 45; // knivens bagkant → grebsørernes spids (t1)
const T2 = 14; // knivens bagkant → legemets bagside (t2)
const U_T1 = 24; // underdelens højde (t1)
const U_T2 = 40; // tilslutningsskruens top over pladen (t2)
const U_T3 = 60; // kontaktfjedrenes ende (t3)
const U_B = 34; // underdelens bredde (b2)
const U_B1 = 23; // fladtilslutningens bredde (b1)
const U_FLAD = 61; // midten → fladtilslutningens ende (h1 og h2)
const U_SKRUE = 102 / 2; // midten → tilslutningsskruerne (h4)
const U_KROP = 95; // underdelens keramiske krop (målt på tegningen; h6 er afskærmningens højde)

// Antaget (målt på tegningerne eller almindelig opbygning)
const KNIV_T = 6; // knivens tykkelse
const KNIV_L = 15.5; // knivens længde i dybden
const PLADE = 2; // endepladernes tykkelse
const VÆG = 3; // legemets væg
const X_KNIV = 40; // knivens bagkant over pladen: kniven sidder midt i kontaktfjedrene
const X_BAG = X_KNIV - T2; // legemets bagside
const X_FOR = X_KNIV + 31; // legemets forside (målt på tegningen)
const X_ØRE = X_KNIV + T1; // grebsørernes spids

export const smeltesikring: Komponent = {
  id: 'smeltesikring',
  titel: 'Smeltesikring (NH-sikring)',
  beskrivelse: 'Knivsikring i en sikringsunderdel skåret op: strømmen går gennem tynde smeltestrimler med indsnævringer, der ligger i kvartssand i et keramisk legeme. Ved overbelastning eller kortslutning smelter indsnævringerne, og sandet slukker lysbuerne, så strømmen afbrydes og begrænses.',
  fag: 'Elektriske installationer',
  kilde: {
    titel: 'Fuse Systems (configuration manual)',
    udgiver: 'Siemens',
    udgave: '10/2015',
    url: 'https://assets.new.siemens.com/siemens/assets/api/uuid:3b51307e-e74a-4426-945e-3363e98d8d46/manual-de-operacao-fusiveis-2015-10-en.pdf',
    model: 'NH-sikring størrelse 00, gG, 3NA38.., i sikringsunderdel af keramik 3NH3030 med fladtilslutning og skrue',
    maal: [
      'Sikringens bredde, længden over knivene og mellem endepladerne og dybderne fra knivens bagkant til grebsørerne og til legemets bagside (b, h1, h2, t1, t2)',
      'Underdelens bredde og højde, fladtilslutningernes bredde og længde fra midten, skruernes afstand og højde og kontaktfjedrenes højde',
      'Opbygningen fra beskrivelserne: smelteleder med indsnævringer, kvartssand, keramisk legeme, frontindikator og grebsører',
    ],
    antaget: [
      'Smeltestrimlernes antal, bredde, indsnævringer og loddepunkt er tegnet efter den almindelige opbygning; manualen beskriver dem kun i ord',
      'Knivenes tykkelse og placering, endepladernes og legemets væg er målt på tegningen',
      'Underdelens kontakter, fjedre og klemmer er forenklet; dens keramiske krop er målt på tegningen, og afskærmningen mellem polerne er ikke tegnet',
      'Strømmen er vist gennem den ene strimmel',
    ],
    stykliste: 'Målskitserne for NH-sikringer og sikringsunderdele og beskrivelsen af sikringssystemerne',
  },
  dele: [
    { navn: 'Keramisk legeme', label: 'ns_legeme' },
    { navn: 'Smeltestrimler med indsnævringer og loddepunkt', label: 'ns_smelte' },
    { navn: 'Kvartssand', label: 'ns_sand' },
    { navn: 'Knivkontakter', label: 'ns_kniv' },
    { navn: 'Endeplader med grebsører', label: 'ns_greb' },
    { navn: 'Indikator med indikatortråd', label: 'ns_indikator' },
    { navn: 'Sikringsunderdel af keramik', label: 'ns_underdel' },
    { navn: 'Kontakter med fjedre og fladtilslutninger', label: 'ns_klemme' },
  ],
  labels: [
    { id: 'ns_legeme', lag: 'dele', gruppe: 'Smeltesikring', navn: 'Keramisk legeme', def: 'Et rør af keramik, der skal tåle trykket og varmen, når sikringen bryder en stor kortslutningsstrøm.' },
    { id: 'ns_smelte', lag: 'dele', gruppe: 'Smeltesikring', navn: 'Smeltestrimler', def: 'Tynde strimler af kobber eller sølv med stansede indsnævringer. Ved kortslutning smelter indsnævringerne næsten samtidig og giver mange små lysbuer i serie. Ved langvarig overbelastning opløser et loddepunkt af tin kobberet, så strimlen brister dér først.' },
    { id: 'ns_sand', lag: 'dele', gruppe: 'Smeltesikring', navn: 'Kvartssand', def: 'Sandet fylder legemet. Det køler lysbuerne og smelter sammen med metaldampen, så lysbuerne slukker hurtigt.' },
    { id: 'ns_kniv', lag: 'dele', gruppe: 'Smeltesikring', navn: 'Knivkontakter', def: 'Kniven i hver ende sættes ned i underdelens fjedrende kontakter og fører strømmen ind og ud af sikringen.' },
    { id: 'ns_greb', lag: 'dele', gruppe: 'Smeltesikring', navn: 'Grebsører', def: 'Endepladerne har ører foran, hvor sikringstrækkeren tager fat, når sikringen trækkes ud eller sættes i. Det må kun instrueret eller faguddannet personale gøre.' },
    { id: 'ns_indikator', lag: 'dele', gruppe: 'Smeltesikring', navn: 'Indikator', def: 'En tynd tråd ved siden af strimlerne holder indikatoren inde. Når sikringen er sprunget, brænder tråden over, og indikatoren springer frem.' },
    { id: 'ns_underdel', lag: 'dele', gruppe: 'Smeltesikring', navn: 'Sikringsunderdel', def: 'Underdelen skrues fast på en plade og bærer kontakterne og tilslutningerne til kablerne.' },
    { id: 'ns_klemme', lag: 'dele', gruppe: 'Smeltesikring', navn: 'Kontakter og tilslutninger', def: 'Fjedrende kæber trykker mod kniven, så modstanden bliver lille. Kablernes kabelsko skrues fast på fladtilslutningerne.' },
    { id: 'gG', lag: 'tryk', begreb: 'gG' },
    { id: 'lysbuetid', lag: 'tryk', begreb: 'lysbuetid', def: 'Tiden, fra indsnævringerne er smeltet, til lysbuerne i sandet er slukket. Ved små overstrømme er den uden betydning; ved store kortslutningsstrømme er den en stor del af brydetiden.' },
    { id: 'selektivitet', lag: 'tryk', begreb: 'selektivitet', def: 'Kun sikringen nærmest fejlen skal springe, så resten af anlægget kører videre. For to sikringer i serie skal den foranliggende sikrings smelteintegral være større end den efterfølgende sikrings samlede brydeintegral; gG-sikringer er selektive, når mærkestrømmene ligger et trin eller to fra hinanden.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 100; // 1 enhed = 100 mm
    const gruppe = new T.Group();
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material) => {
      const g = new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0));
      g.translate(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      const mesh = new T.Mesh(g, mat);
      gruppe.add(mesh);
      return mesh;
    };
    // Vandret form i (x, −z), trukket langs y fra y0 til y1
    const langsY = (f: THREE.Shape, y0: number, y1: number, mat: THREE.Material) => {
      const g = new T.ExtrudeGeometry(f, { depth: mm(y1 - y0), bevelEnabled: false, curveSegments: 24 });
      g.translate(0, 0, mm(y0));
      const gr = new T.Group();
      gr.rotation.x = -Math.PI / 2; // lokal y → verdens −z, lokal z → verdens y
      gr.add(new T.Mesh(g, mat));
      gruppe.add(gr);
    };
    const rekt = (x0: number, x1: number, z0: number, z1: number) => {
      const s = new T.Shape();
      s.moveTo(mm(x0), mm(-z1));
      s.lineTo(mm(x1), mm(-z1));
      s.lineTo(mm(x1), mm(-z0));
      s.lineTo(mm(x0), mm(-z0));
      s.closePath();
      return s;
    };
    const kobber = m.bronze.clone();
    kobber.color.setHex(0xc9874f);
    const fortinnet = m.staalSnit.clone();
    fortinnet.color.setHex(0xc8ccd2);
    const forsølvet = m.staalSnit.clone();
    forsølvet.color.setHex(0xdfe2e6);
    const strimmelMat = m.bronze.clone();
    strimmelMat.color.setHex(0xd08a5a); // kobber
    const steatit = m.keramik.clone();
    steatit.color.setHex(0xe9e3d3);

    // Underdelen af keramik med to kontakter og fladtilslutninger
    kasse(0, U_T1, -U_KROP / 2, U_KROP / 2, -U_B / 2, U_B / 2, m.keramik);
    const yKniv = H2 / 2; // knivens spids
    for (const s of [1, -1]) {
      const ys = (a: number, b: number): [number, number] => (s > 0 ? [a, b] : [-b, -a]);
      // Kæberne på hver side af kniven og bøjlen bag knivens spids (den forreste kæbe er skåret væk)
      kasse(U_T1, U_T3, ...ys(H1 / 2 + 2, yKniv + 4), -KNIV_T / 2 - 1.5, -KNIV_T / 2, forsølvet);
      kasse(U_T1, U_T3, ...ys(H1 / 2 + 2, yKniv + 4), KNIV_T / 2, KNIV_T / 2 + 1.5, forsølvet);
      kasse(U_T1, U_T3, ...ys(yKniv + 2, yKniv + 4), -KNIV_T / 2, KNIV_T / 2, forsølvet);
      // Fjederen udenpå kæberne
      kasse(X_KNIV, X_KNIV + 12, ...ys(H1 / 2 + 4, yKniv - 1), -KNIV_T / 2 - 2.5, -KNIV_T / 2 - 1.5, m.staalSnit);
      kasse(X_KNIV, X_KNIV + 12, ...ys(H1 / 2 + 4, yKniv - 1), KNIV_T / 2 + 1.5, KNIV_T / 2 + 2.5, m.staalSnit);
      // Fladtilslutningen ud over kroppen med skrue M8, skive og møtrik; skruens top i underdelens t2
      kasse(U_T1, U_T1 + 4, ...ys(yKniv + 2, U_FLAD), -U_B1 / 2, U_B1 / 2, kobber);
      const sg = new T.Group();
      sg.rotation.y = Math.PI / 2; // lokal z → verdens x
      sg.position.y = mm(s * U_SKRUE);
      sg.add(sekskant(T, mm(13 / Math.sqrt(3)), mm(U_T1 + 5.5), mm(U_T1 + 12), m.staalSnit)); // møtrik
      const skaft = new T.Mesh(new T.CylinderGeometry(mm(4), mm(4), mm(U_T2 - U_T1 - 4), 16), m.staalSnit); // over fladen
      skaft.rotation.x = Math.PI / 2;
      skaft.position.z = mm((U_T1 + 4 + U_T2) / 2);
      sg.add(skaft, new T.Mesh(new T.CylinderGeometry(mm(8), mm(8), mm(1.5), 24).rotateX(Math.PI / 2).translate(0, 0, mm(U_T1 + 4.75)), m.staalSnit));
      gruppe.add(sg);
    }

    // Sikringen: legemet, endeplader med grebsører og knive, smeltestrimler, sand og indikator
    const yP = H1 / 2 - PLADE; // endepladernes inderside
    const legeme = rekt(X_BAG, X_FOR, -B / 2, B / 2);
    legeme.holes.push(new T.Path().moveTo(mm(X_BAG + VÆG), mm(-(B / 2 - VÆG))).lineTo(mm(X_FOR - VÆG), mm(-(B / 2 - VÆG))).lineTo(mm(X_FOR - VÆG), mm(B / 2 - VÆG)).lineTo(mm(X_BAG + VÆG), mm(B / 2 - VÆG)).closePath() as THREE.Path);
    langsY(legeme, -yP, yP, steatit);
    for (const s of [1, -1]) {
      // Endepladen og grebsøret (med hul til grebet) i ét stykke
      const plade = new T.Shape();
      plade.moveTo(mm(X_BAG), mm(-B / 2));
      plade.lineTo(mm(X_FOR), mm(-B / 2));
      plade.lineTo(mm(X_FOR), mm(-6));
      plade.lineTo(mm(X_ØRE), mm(-6));
      plade.lineTo(mm(X_ØRE), mm(6));
      plade.lineTo(mm(X_FOR), mm(6));
      plade.lineTo(mm(X_FOR), mm(B / 2));
      plade.lineTo(mm(X_BAG), mm(B / 2));
      plade.closePath();
      plade.holes.push(new T.Path().absarc(mm(X_ØRE - 6), 0, mm(3), 0, 2 * Math.PI, true));
      langsY(plade, s > 0 ? yP : -yP - PLADE, s > 0 ? yP + PLADE : -yP, fortinnet);
      // Kniven ud af endepladen
      kasse(X_KNIV, X_KNIV + KNIV_L, ...(s > 0 ? [yP + PLADE, yKniv] : [-yKniv, -yP - PLADE]) as [number, number], -KNIV_T / 2, KNIV_T / 2, forsølvet);
      // Skruer i endepladen (de bageste)
      for (const [x, z] of [[X_BAG + 5, -6.3], [X_FOR - 8.7, -6.3]]) {
        const nitte = new T.Mesh(new T.CylinderGeometry(mm(2.85), mm(2.85), mm(1.2), 16), fortinnet);
        nitte.position.set(mm(x), mm(s * (yP + PLADE + 0.6)), mm(z));
        gruppe.add(nitte);
      }
    }
    // Smeltestrimlerne (den bageste halvdel; de forreste er skåret væk) med rækker af stansede huller og et loddepunkt
    const xS = (X_BAG + X_FOR) / 2;
    const yRækker = [-14, 0, 14];
    for (const zS of [-4, -9]) {
      const strimmel = new T.Shape();
      strimmel.moveTo(mm(xS - 5), mm(-yP));
      strimmel.lineTo(mm(xS + 5), mm(-yP));
      strimmel.lineTo(mm(xS + 5), mm(yP));
      strimmel.lineTo(mm(xS - 5), mm(yP));
      strimmel.closePath();
      for (const yR of yRækker) for (const dx of [-3.4, 0, 3.4]) strimmel.holes.push(new T.Path().absarc(mm(xS + dx), mm(yR), mm(1.25), 0, 2 * Math.PI, true));
      const g = new T.ExtrudeGeometry(strimmel, { depth: mm(0.4), bevelEnabled: false, curveSegments: 16 });
      g.translate(0, 0, mm(zS - 0.2));
      gruppe.add(new T.Mesh(g, strimmelMat));
      const lod = new T.Mesh(new T.SphereGeometry(mm(1.6), 16, 12), m.staalSnit);
      lod.scale.set(1, 0.6, 0.6);
      lod.position.set(mm(xS), mm(7), mm(zS + 0.3));
      gruppe.add(lod);
    }
    // Indikatoren på forsiden med tråden op til endepladen
    const rødt = m.gummi.clone();
    rødt.color.setHex(0xc23a2e);
    const ind = new T.Mesh(new T.CylinderGeometry(mm(4), mm(4), mm(2), 24), rødt);
    ind.rotation.z = Math.PI / 2;
    ind.position.set(mm(X_FOR + 1), 0, 0);
    gruppe.add(ind);
    const tråd = new T.Mesh(new T.CylinderGeometry(mm(0.3), mm(0.3), mm(2 * yP), 8), m.staalSnit); // mellem endepladerne
    tråd.position.set(mm(X_FOR - VÆG - 1.5), 0, mm(-1.2));
    const stift = new T.Mesh(new T.CylinderGeometry(mm(0.8), mm(0.8), mm(VÆG + 2.5), 12), m.staalSnit); // fra tråden gennem væggen
    stift.rotation.z = Math.PI / 2;
    stift.position.set(mm(X_FOR - VÆG / 2 - 0.75), 0, mm(-1.2));
    gruppe.add(tråd, stift);
    // Kvartssandet (gennemsigtigt, kun i den bageste halvdel)
    const sandMat = new T.MeshStandardMaterial({ color: 0xe2d3b0, transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide });
    const sand = new T.Mesh(new T.BoxGeometry(mm(X_FOR - X_BAG - 2 * VÆG - 1), mm(2 * yP - 1), mm(B / 2 - VÆG - 1)), sandMat);
    sand.position.set(mm(xS), 0, mm(-(B / 2 - VÆG) / 2 - 0.2));
    gruppe.add(sand);

    // Strømmen: ind ad den øverste tilslutning, gennem kontakten, kniven og strimlen og ud forneden
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const strøm = strømbånd(T, [P([
      [U_T1 + 2, U_FLAD + 10, 0.8], [U_T1 + 2, yKniv + 3, 0.8], [X_KNIV + 5, yKniv - 2, 0.8], [X_KNIV + 8, yP + 1, 0.8], [xS, yP - 2, -3.2],
      [xS + 1.7, 0, -3.2], [xS, -yP + 2, -3.2], [X_KNIV + 8, -yP - 1, 0.8], [X_KNIV + 5, -yKniv + 2, 0.8], [U_T1 + 2, -yKniv - 3, 0.8], [U_T1 + 2, -U_FLAD - 10, 0.8],
    ])], { start: TRYKFARVER.midt, radius: mm(0.8), fart: 0.4, antal: 12, opacitet: 0.9 });
    gruppe.add(strøm.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        ns_legeme: p(X_FOR - VÆG / 2, 15),
        ns_smelte: p(xS + 1.7, 7 + 3.5, -3.8),
        ns_sand: p(X_FOR - VÆG - 4, -18, -8),
        ns_kniv: p(X_KNIV + KNIV_L / 2, yP + PLADE + 6),
        ns_greb: p(X_ØRE - 1.5, yP + PLADE / 2),
        ns_indikator: p(X_FOR + 1, 2),
        ns_underdel: p(U_T1 / 2, -50),
        ns_klemme: p(U_T1 + 8, yKniv - 4, -KNIV_T / 2),
        gG: p(X_FOR + 1, -3),
        lysbuetid: p(xS - 1.7, 0, -3.8),
        selektivitet: p(U_T2, -U_SKRUE),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [2.05, 0.6, 2.25], mål: [0.4, 0, 0] },
      opdater(t) {
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(U_T1 + 2, U_FLAD), retning: new T.Vector3(0, 1, 0), dn: 25 },
        ud: { punkt: p(U_T1 + 2, -U_FLAD), retning: new T.Vector3(0, -1, 0), dn: 25 },
      },
    };
  },
};

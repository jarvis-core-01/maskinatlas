// Måleblænde (differenstryksflowmåler) med ringbærer efter DIN 19205, konstruktion B (enkelt hjørneudtag, enkelt
// ringbærer med fast blændeplade), til væske, DN 100 PN 16, tegnet efter ABB's datablad "Metering runs / Orifice plate
// carrier assemblies" (10/14-5.11 EN, 01.2011): beskrivelsen og målene for konstruktion B til væske (s. 6 og 7).
// Ringbæreren sidder mellem to svejseflanger på røret. Rørets akse er x (strømmen mod +x).
// Snittet går skråt gennem rørets akse og det forreste trykudtag (udtagene sidder til væske forneden, en kvart omgang fra
// hinanden): det, der ligger over og foran snittet, er skåret væk, så udtagets boring ind til blænden ses.
import type * as THREE from 'three';
import { drej, materialer, sekskant, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (konstruktion B, væske, DN 100, PN 16). Mål i mm.
const L_RING = 40; // ringbærerens samlede længde
const D4 = 162; // ringbærerens ydre diameter for DN 100 i en PN 16-flange
const BETA_UDTAG = Math.PI / 2; // vinklen mellem de to trykudtag (væske: forneden)
const A_RØR = 100; // trykudtagsrørenes længde
const RØR_D = 12; // trykudtagsrør 12 × 2
const RØR_S = 2;

// Rør og flanger efter EN 1092-1 og EN 10220 (leveres af kunden; standardmål)
const D_YDRE = 114.3; // rørets ydre diameter
const D_INDRE = 114.3 - 2 * 3.6; // og indre (vægtykkelse 3,6)
const FL_D = 220; // flangens ydre diameter
const FL_K = 180; // hulkredsen, otte bolte M16
const FL_C = 20; // flangens tykkelse
const FL_H = 52; // flangens samlede højde med hals
const FL_N = 130; // halsens diameter ved flangen
const FL_LISTE = 158; // tætningslistens diameter
const LISTE_H = 2; // og højde
const BOLT = 16;

// Antaget
const BETA = 0.6; // diameterforholdet d/D
const D_BLÆNDE = BETA * D_INDRE;
const E_PLADE = 4; // pladens tykkelse (databladets plader til denne størrelse)
const E_KANT = 1.5; // den skarpe kants tykkelse før affasningen
const PAKNING = 2;
const B_HUL = 3; // hjørneudtagets boring (inden for standardens grænse for denne rørdiameter)

export const maaleblaende: Komponent = {
  id: 'maaleblaende',
  titel: 'Måleblænde',
  beskrivelse: 'Måleblænde med ringbærer skåret op: en tynd plade med et skarpkantet hul i røret får strømmen til at trække sig sammen og øge farten, så trykket falder. Trykforskellen før og efter blænden måles i hjørnerne ved pladen og er et mål for flowet.',
  fag: 'Centrifugalpumper',
  kilde: {
    titel: 'Metering runs, orifice plate carrier assemblies, orifice plates (data sheet)',
    udgiver: 'ABB Automation Products',
    udgave: '10/14-5.11 EN, 01.2011',
    url: 'https://library.e.abb.com/public/f96286654e474bf7c1257b0c00551230/10_14-511-EN-01_2011.pdf',
    model: 'Blænde efter DIN 19205, konstruktion B, enkelt ringbærer, til væske, DN 100 til flange PN 16',
    maal: [
      'Ringbærerens samlede længde og ydre diameter for nominel størrelse og trykklasse',
      'Vinklen mellem trykudtagene og at de sidder forneden ved væske',
      'Trykudtagsrørenes størrelse og længde',
      'Opbygningen: ringbærer med fast blændeplade og enkelt hjørneudtag på hver side af pladen',
    ],
    antaget: [
      'Diameterforholdet, pladens tykkelse og affasning og udtagenes boring er valgt inden for de grænser, standarden for blænder giver',
      'Rør, svejseflanger, pakninger og bolte er tegnet efter standardmålene for rør og flanger, da de leveres af kunden',
      'Trykudtagsrørenes forskruninger er tegnet forenklet',
    ],
    stykliste: 'Beskrivelsen og målskitserne for ringbærere, konstruktion B (Orifice plate carrier assemblies)',
  },
  dele: [
    { navn: 'Blændeplade', label: 'mb_plade' },
    { navn: 'Ringbærer', label: 'mb_ring' },
    { navn: 'Trykudtag med rør (plus og minus)', label: 'mb_udtag' },
    { navn: 'Svejseflanger', label: 'mb_flange' },
    { navn: 'Pakninger', label: 'mb_pakning' },
    { navn: 'Bolte og møtrikker', label: 'mb_flange' },
    { navn: 'Rør', label: 'mb_roer' },
  ],
  labels: [
    { id: 'mb_plade', lag: 'dele', gruppe: 'Måleblænde', navn: 'Blændeplade', def: 'En tynd plade af stål, ofte rustfrit, med et centralt hul. Kanten mod strømmen skal være skarp og vinkelret; på bagsiden er den affaset. Hullets størrelse vælges efter det flow, der skal måles.' },
    { id: 'mb_ring', lag: 'dele', gruppe: 'Måleblænde', navn: 'Ringbærer', def: 'Ringen holder pladen centreret mellem flangerne, og hjørneudtagene er boret i den. Dens ydre diameter passer ind mellem flangeboltene.' },
    { id: 'mb_udtag', lag: 'dele', gruppe: 'Måleblænde', navn: 'Hjørneudtag', def: 'En boring lige foran pladen og en lige efter fører trykket ud til hver sit rør. Ved væske sidder udtagene forneden, så luftbobler ikke kommer ind i trykudtagsrørene.' },
    { id: 'mb_flange', lag: 'dele', gruppe: 'Måleblænde', navn: 'Svejseflanger', def: 'Ringbæreren spændes ind mellem to flanger på røret med bolte, der samtidig holder den centreret, så blænden kan tages ud og efterses.' },
    { id: 'mb_pakning', lag: 'dele', gruppe: 'Måleblænde', navn: 'Pakninger', def: 'En pakning på hver side af ringbæreren tætner mod flangernes tætningslister.' },
    { id: 'mb_roer', lag: 'dele', gruppe: 'Måleblænde', navn: 'Lige rør', def: 'Blænden skal have et lige rør uden bøjninger og ventiler før og efter sig, især foran blænden, ellers bliver hastighedsprofilet skævt, og målingen forkert.' },
    { id: 'flow', lag: 'tryk', begreb: 'flow' },
    { id: 'mb_dp', lag: 'tryk', navn: 'Differenstryk', def: 'Trykforskellen mellem udtaget før og efter pladen. Flowet er proportionalt med kvadratroden af trykforskellen: dobbelt flow giver fire gange så stor trykforskel.' },
    { id: 'mb_vena', lag: 'tryk', navn: 'Indsnævring efter blænden', def: 'Strålen trækker sig sammen lidt efter hullet, hvor farten er størst og trykket lavest, og breder sig så ud igen.' },
    { id: 'mb_tab', lag: 'tryk', navn: 'Blivende tryktab', def: 'En del af trykfaldet vindes ikke tilbage, fordi hvirvlerne efter pladen omsætter energien til varme. Tabet koster pumpeenergi.' },
  ],
  byg(T): Model {
    // Snitplanet indeholder rørets akse og det forreste udtags retning; alt på siden mod n er skåret væk
    const t1 = new T.Vector3(0, -Math.SQRT1_2, Math.SQRT1_2); // det forreste udtag (forneden, foran)
    const n = new T.Vector3(0, Math.SQRT1_2, Math.SQRT1_2); // snittets normal (op og frem)
    const snit = [new T.Plane(n.clone().negate(), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 180; // 1 enhed = 180 mm
    // I aksegruppen (lokal z → verdens x, lokal x → verdens −z) svarer den bortskårne halvdel til vinklerne π/4 … 5π/4
    const SNIT: Kile = [Math.PI / 4, (5 * Math.PI) / 4];
    const gruppe = new T.Group();
    const akse = new T.Group();
    akse.rotation.y = Math.PI / 2;
    gruppe.add(akse);
    const drX = (pkt: [number, number][], mat: THREE.Material, kile: Kile = SNIT) => akse.add(drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, { kile }));
    const stålHel = m.staal.clone(); // som snitfladerne på de drejede dele
    stålHel.metalness = 0.2;
    const R = D_INDRE / 2;

    // Rør og svejseflanger med hals, flange og tætningsliste
    const xRing = L_RING / 2;
    const xFl = xRing + PAKNING; // tætningslistens flade
    for (const s of [-1, 1]) {
      const pkt: [number, number][] = [
        [R, s * xFl], [FL_LISTE / 2, s * xFl], [FL_LISTE / 2, s * (xFl + LISTE_H)], [FL_D / 2, s * (xFl + LISTE_H)], [FL_D / 2, s * (xFl + LISTE_H + FL_C)],
        [FL_N / 2, s * (xFl + LISTE_H + FL_C)], [D_YDRE / 2, s * (xFl + FL_H)], [R, s * (xFl + FL_H)],
      ];
      drX(s > 0 ? pkt : pkt.reverse(), m.hus);
      const rør: [number, number][] = [[R, s * (xFl + FL_H)], [D_YDRE / 2, s * (xFl + FL_H)], [D_YDRE / 2, s * 170], [R, s * 170]];
      drX(s > 0 ? rør : rør.reverse(), m.hus);
      const pak: [number, number][] = [[R + 0.5, s * xRing], [FL_LISTE / 2, s * xRing], [FL_LISTE / 2, s * xFl], [R + 0.5, s * xFl]];
      drX(s > 0 ? pak : pak.reverse(), m.kul);
    }

    // Ringbæreren: drejet del med en ekstra kile ud for det forreste udtag, som fyldes af et stykke i snitplanet med
    // udtagets boring; blændepladen for sig
    const ekstra = (6 * Math.PI) / 180;
    drX([[R, -xRing], [D4 / 2, -xRing], [D4 / 2, xRing], [R, xRing]], m.staalSnit, [Math.PI / 4, (5 * Math.PI) / 4 + ekstra]);
    drX([[D_BLÆNDE / 2, -E_PLADE / 2], [R + 0.3, -E_PLADE / 2], [R + 0.3, E_PLADE / 2], [D_BLÆNDE / 2 + (E_PLADE - E_KANT), E_PLADE / 2], [D_BLÆNDE / 2, -E_PLADE / 2 + E_KANT]], m.staalSnit);
    const xUd0 = -E_PLADE / 2 - B_HUL; // plus-udtagets boring lige foran pladen
    const xUd1 = -E_PLADE / 2;
    // Stykket i snitplanet: (x, ρ) hvor ρ er afstanden fra aksen langs t1, trukket ind bag snittet (mod −n)
    const snitPlan = new T.Group();
    snitPlan.rotation.x = (3 * Math.PI) / 4; // lokal y → t1, lokal z → −n
    gruppe.add(snitPlan);
    const form = (pkt: [number, number][]) => {
      const f = new T.Shape();
      pkt.forEach(([a, b], i) => (i ? f.lineTo(mm(a), mm(b)) : f.moveTo(mm(a), mm(b))));
      f.closePath();
      return f;
    };
    const dybde = (D4 / 2) * Math.sin(ekstra) + 0.6;
    for (const f of [form([[-xRing, R], [xUd0, R], [xUd0, D4 / 2], [-xRing, D4 / 2]]), form([[xUd1, R], [xRing, R], [xRing, D4 / 2], [xUd1, D4 / 2]])]) {
      snitPlan.add(new T.Mesh(new T.ExtrudeGeometry(f, { depth: mm(dybde), bevelEnabled: false }), stålHel));
    }
    // Bag boringens halve dybde er der gods igen, så boringen ses som en rende i snittet
    const bund = new T.ExtrudeGeometry(form([[xUd0, R], [xUd1, R], [xUd1, D4 / 2], [xUd0, D4 / 2]]), { depth: mm(dybde - B_HUL / 2), bevelEnabled: false });
    bund.translate(0, 0, mm(B_HUL / 2));
    snitPlan.add(new T.Mesh(bund, stålHel));

    // Trykudtagsrørene med forskruning: plus foran (skåret) og minus bagtil (hel)
    const xPlus = (xUd0 + xUd1) / 2;
    const udtag = (x: number, vinkel: number, kile: Kile | null) => {
      const g = new T.Group();
      g.position.x = mm(x);
      g.rotation.x = vinkel; // lokal z → udtagets retning
      const pkt = (p: [number, number][]) => p.map(([r, z]) => [mm(r), mm(z)] as [number, number]);
      const mat = kile ? m.staalSnit : stålHel;
      const o = kile ? { kile } : {};
      g.add(drej(T, pkt([[RØR_D / 2 - RØR_S, D4 / 2 - 0.5], [RØR_D / 2, D4 / 2 - 0.5], [RØR_D / 2, D4 / 2 + A_RØR - 14], [RØR_D / 2 - RØR_S, D4 / 2 + A_RØR - 14]]), mat, o));
      g.add(drej(T, pkt([[RØR_D / 2 - RØR_S, D4 / 2 + A_RØR - 14], [11, D4 / 2 + A_RØR - 14], [11, D4 / 2 + A_RØR], [RØR_D / 2 - RØR_S, D4 / 2 + A_RØR]]), mat, o)); // forskruningen
      gruppe.add(g);
    };
    udtag(xPlus, Math.PI / 4, [0, Math.PI]); // lokal y → n: kilen fjerner siden mod n
    udtag(-xPlus, Math.PI / 4 + BETA_UDTAG, null);

    // Boltene på den side, der ikke er skåret væk (vinklen fra +z mod +y)
    for (let i = 0; i < 8; i++) {
      const ψ = Math.PI / 8 + (i * Math.PI) / 4;
      const y = (FL_K / 2) * Math.sin(ψ);
      const z = (FL_K / 2) * Math.cos(ψ);
      if (y + z > -2 * BOLT) continue; // skåret væk (eller for tæt på snittet med møtrikken)
      const xEnde = xFl + LISTE_H + FL_C;
      const skaft = new T.Mesh(new T.CylinderGeometry(mm(BOLT / 2), mm(BOLT / 2), mm(2 * xEnde + 2 * 16), 16), m.staal);
      skaft.rotation.z = Math.PI / 2;
      skaft.position.set(0, mm(y), mm(z));
      gruppe.add(skaft);
      for (const s of [-1, 1]) {
        const møtrik = sekskant(T, mm(24 / Math.sqrt(3)), mm(xEnde), mm(xEnde + 13), m.staal, mm(BOLT / 2));
        const mg = new T.Group();
        mg.rotation.y = (s * Math.PI) / 2; // lokal z → ±x
        mg.position.set(0, mm(y), mm(z));
        mg.add(møtrik);
        gruppe.add(mg);
      }
    }

    // Strømmen: trækker sig sammen gennem hullet, er smallest lidt efter pladen og breder sig ud igen. Linjerne ligger
    // i snitplanet lige bag snittet
    const iPlan = (x: number, ρ: number): [number, number, number] => {
      const p = t1.clone().multiplyScalar(ρ).addScaledVector(n, -2);
      return [mm(x), mm(p.y), mm(p.z)];
    };
    const linjer = [-1, 0, 1].map((k) => [
      iPlan(-170, k * 36), iPlan(-60, k * 34), iPlan(-15, k * 30), iPlan(0, k * 27), iPlan(20, k * 25.5), iPlan(43, k * 25), iPlan(80, k * 28), iPlan(120, k * 33), iPlan(170, k * 36),
    ]);
    const væske = strømbånd(T, linjer, { start: TRYKFARVER.høj, midt: TRYKFARVER.lav, slut: TRYKFARVER.midt, midtVed: 0.55, radius: mm(1.8), fart: 0.3, antal: 12, opacitet: 0.9 });
    gruppe.add(væske.gruppe);

    const p = (x: number, ρ: number) => {
      const v = t1.clone().multiplyScalar(ρ);
      return new T.Vector3(mm(x), mm(v.y), mm(v.z));
    };
    return {
      gruppe,
      ankre: {
        mb_plade: p(0, -45),
        mb_ring: p(12, -70),
        mb_udtag: p(xPlus - RØR_D / 2 + RØR_S / 2, D4 / 2 + 50),
        mb_flange: p(-(xFl + LISTE_H + FL_C / 2), -100),
        mb_pakning: p(-xRing - PAKNING / 2, -68),
        mb_roer: p(-120, -(R + D_YDRE / 2) / 2),
        flow: new T.Vector3(...iPlan(-130, 0)),
        mb_dp: p(xUd0 - 1, R + 12),
        mb_vena: new T.Vector3(...iPlan(43, 25)),
        mb_tab: new T.Vector3(...iPlan(130, 33)),
      },
      lagObjekter: { tryk: [væske.gruppe] },
      kamera: { position: [1.15, 1.7, 2.05], mål: [0, -0.28, 0] },
      opdater(t) {
        væske.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: new T.Vector3(mm(-170), 0, 0), retning: new T.Vector3(-1, 0, 0), dn: 100 },
        ud: { punkt: new T.Vector3(mm(170), 0, 0), retning: new T.Vector3(1, 0, 0), dn: 100 },
      },
    };
  },
};

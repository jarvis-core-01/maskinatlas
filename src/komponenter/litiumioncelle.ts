// Litium-ion-celle (cylindrisk, 21700) LG INR21700 50T/M50, tegnet efter LG's produktspecifikation for INR21700 50T
// (diameter, højde og vægt) og efter Chen m.fl. 2020, "Development of Experimental Techniques for Parameterization of
// Multi-scale Lithium-ion Battery Models" (J. Electrochem. Soc. 167 080534), tabel II: elektrodernes længde og bredde,
// strømsamlernes og belægningernes tykkelse og separatorens tykkelse, målt på en adskilt LG M50. Med de lag giver
// elektroderne knap femogtyve vindinger fra en lille kerne ud til dåsen; elektroderne bliver så knap en tiendedel længere
// end de målte.
// Cellen står lodret (aksen er y). Et trinvist kvartsnit fjerner det, der ligger foran (z > 0), til højre (x > 0) og over
// midten (y > Y_TRIN), så man ser lagene på langs og spiralen i trinfladen.
import type * as THREE from 'three';
import { elstrøm, materialer, modUret } from './dele';
import type { Komponent, Model } from './typer';

// Fra LG's specifikation. Mål i mm.
const D_CELLE = 21.1;
const H_CELLE = 70.15;
// Fra Chen m.fl. (tabel II), µm omregnet til mm
const BREDDE = 65; // elektrodernes bredde
const CU = 0.0117; // kobberfolien (negativ elektrode)
const AL = 0.0163; // aluminiumsfolien (positiv elektrode)
const NEG = 0.0852; // grafit og silicium på hver side af kobberfolien
const POS = 0.0756; // NMC på hver side af aluminiumsfolien
const SEP = 0.012; // separatoren
// Afledt
const T_NEG = CU + 2 * NEG; // den negative elektrode
const T_POS = AL + 2 * POS; // den positive elektrode
const T_VINDING = T_NEG + T_POS + 2 * SEP; // en vinding: negativ, separator, positiv, separator
// Antaget
const T_DÅSE = 0.2; // dåsens godstykkelse
const T_BUND = 0.3;
const T_KAPPE = 0.08; // isoleringskappen uden på dåsen
const R_KERNE = 1.0; // hullet i midten af viklingen
const Y_VIKLING = [0.9, 0.9 + BREDDE]; // viklingens bund og top
const R_DÅSE_UD = D_CELLE / 2 - T_KAPPE;
const R_VIKLING = R_DÅSE_UD - T_DÅSE - 0.15; // viklingens yderste radius
const VINDINGER = (R_VIKLING - R_KERNE) / T_VINDING;
const RILLE = [66.9, 68.0]; // rillen i dåsen, som toppen hviler på
const R_LÅG = R_DÅSE_UD - T_DÅSE - 0.9; // membranens og toplågets radius (inden for pakningen)
const TOP = { r: 6.5, t: 0.4, hul: 0.9 }; // toplåget (positiv pol) med udluftningshuller
const Y_TRIN = 36; // kvartsnittet går ned hertil

export const litiumioncelle: Komponent = {
  id: 'litiumioncelle',
  titel: 'Litium-ion-celle',
  beskrivelse: 'Cylindrisk litium-ion-celle skåret op: en negativ og en positiv elektrode med separatorer imellem er rullet sammen til en spiral og ligger i en stålåse. Toppen er den positive pol med en sikkerhedsventil, og dåsen er den negative.',
  fag: 'Elektriske installationer',
  kilde: {
    titel: 'Product specification, Lithium Ion INR21700 M50 18.2Wh',
    udgiver: 'LG Chem (kopi hos Conrad)',
    udgave: 'LRB-PS-CY18.2Wh-M50, rev. 0, 2017-09-22 (Conrads datablad 2114679)',
    url: 'https://asset.conrad.com/media10/add/160267/c1/-/en/002114679DS01/datenblatt-2114679-lg-chem-inr21700-50t-spezial-akku-21700-flat-top-li-ion-36-v-5000-mah.pdf',
    model: 'LG INR21700 50T / M50',
    maal: [
      'Cellens diameter og højde',
      'Elektrodernes længde og bredde, strømsamlernes og belægningernes tykkelse og separatorens tykkelse (målt på en adskilt celle)',
      'Elektrodernes materialer: NMC på aluminium og grafit med siliciumoxid på kobber',
    ],
    antaget: [
      'Antallet af vindinger er regnet ud af lagenes tykkelse og pladsen i dåsen; så bliver elektroderne knap en tiendedel længere end de målte, så lagene ligger nok tættere i den rigtige celle',
      'Hullet i midten af viklingen og viklingens plads i højden',
      'Toppen med toplåg, pakning, sikkerhedsventil og isolerskive, strømfanerne og dåsens godstykkelse er tegnet efter den almindelige opbygning af cylindriske celler',
      'Separatorerne er for tynde til at kunne ses; de er kun tegnet, hvor de stikker ud over elektroderne foroven og forneden',
    ],
    stykliste: 'Opbygningen fra adskillelsen: positiv og negativ elektrode med strømsamlere, separator og dåse med top',
    bilag: [
      {
        titel: 'Development of Experimental Techniques for Parameterization of Multi-scale Lithium-ion Battery Models',
        udgiver: 'Chen m.fl., Journal of The Electrochemical Society (åben udgave hos University of Warwick)',
        udgave: '2020, 167 080534',
        url: 'https://wrap.warwick.ac.uk/id/eprint/136795/2/WRAP-development-experimental-techniques-parameterization-multi-scale-lithium-ion-battery-models-Chen-2020.pdf',
        brugtTil: 'Tabel II: elektrodernes længde og bredde og tykkelsen af strømsamlere, belægninger og separator i en adskilt LG M50, og elektrodernes kemi',
      },
    ],
  },
  dele: [
    { navn: 'Positiv elektrode', label: 'lc_positiv' },
    { navn: 'Negativ elektrode', label: 'lc_negativ' },
    { navn: 'Strømfaner', label: 'lc_fane' },
    { navn: 'Separator', label: 'lc_separator' },
    { navn: 'Dåse med top', label: 'lc_daase' },
  ],
  labels: [
    { id: 'lc_positiv', lag: 'dele', gruppe: 'Elektroder', navn: 'Positiv elektrode', def: 'En aluminiumsfolie belagt på begge sider med et litiumoxid af nikkel, mangan og kobolt (NMC) med meget nikkel. Når cellen aflades, optager den litiumioner.' },
    { id: 'lc_negativ', lag: 'dele', gruppe: 'Elektroder', navn: 'Negativ elektrode', def: 'En kobberfolie belagt på begge sider med grafit og siliciumoxid. Når cellen oplades, gemmes litiumioner i grafitten og siliciumoxidet.' },
    { id: 'lc_separator', lag: 'dele', gruppe: 'Elektroder', navn: 'Separator', def: 'En meget tynd, porøs plastfilm mellem elektroderne. Ionerne kan gå igennem den i elektrolytten, men den holder elektroderne fra hinanden, så de ikke kortslutter.' },
    { id: 'lc_fane', lag: 'dele', gruppe: 'Elektroder', navn: 'Strømfaner', def: 'Smalle strimler svejst på folierne fører strømmen ud: fra den positive elektrode til toppen og fra den negative til dåsens bund.' },
    { id: 'lc_daase', lag: 'dele', gruppe: 'Dåse og top', navn: 'Dåse', def: 'Dåsen af forniklet stål er cellens negative pol og holder viklingen sammen. Uden på sidder en tynd isoleringskappe.' },
    { id: 'lc_top', lag: 'dele', gruppe: 'Dåse og top', navn: 'Top med sikkerhedsventil', def: 'Toppen er den positive pol. Under den sidder en strømafbryder, der bryder strømmen, hvis trykket i cellen stiger, og en sikkerhedsventil, der åbner og lukker gassen ud, så cellen ikke sprænges.' },
    { id: 'lc_pakning', lag: 'dele', gruppe: 'Dåse og top', navn: 'Pakning', def: 'En plastpakning isolerer toppen fra dåsen og tætner cellen, når dåsens kant er presset ind over den.' },
    { id: 'batteri', lag: 'effekt', begreb: 'batteri', def: 'Kapaciteten er den ladning, cellen kan levere, målt i ampere-timer. Den afhænger af, hvor meget elektrode der er plads til, og falder ved store strømme og lav temperatur.' },
    { id: 'lc_ioner', lag: 'strom', navn: 'Strøm og ioner', symbol: 'I', enhed: 'A', def: 'Når cellen aflades, går litiumioner gennem separatoren fra den negative til den positive elektrode, og elektronerne går samme vej uden om, gennem belastningen. Strømmen regnes ud af toppen, pluspolen.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 10; // 1 enhed = 10 mm
    // Trinvist kvartsnit: fjerner det, der ligger foran (z > 0), til højre (x > 0) og over trinnet (gruppen er flyttet,
    // så cellens midte er i y = 0)
    const snit = [new T.Plane(new T.Vector3(-1, 0, 0), 0), new T.Plane(new T.Vector3(0, 0, -1), 0), new T.Plane(new T.Vector3(0, -1, 0), mm(Y_TRIN - H_CELLE / 2))];
    const m = materialer(T, { x: snit, z: snit, kryds: true });
    const gruppe = new T.Group();
    gruppe.position.y = -mm(H_CELLE / 2);

    // Flad form (u, v) trukket langs y fra a til b: u → x, v → −z
    const langsY = (form: THREE.Shape, a: number, b: number, mat: THREE.Material, segmenter = 64) => {
      const me = new T.Mesh(new T.ExtrudeGeometry(modUret(T, form, segmenter), { depth: mm(b - a), bevelEnabled: false, curveSegments: segmenter }), mat);
      me.rotation.x = -Math.PI / 2;
      me.position.y = mm(a);
      gruppe.add(me);
      return me;
    };
    const ring = (rInd: number, rUd: number) => {
      const f = new T.Shape().absarc(0, 0, mm(rUd), 0, 2 * Math.PI, false);
      if (rInd > 0) f.holes.push(new T.Path().absarc(0, 0, mm(rInd), 0, 2 * Math.PI, true));
      return f;
    };
    // En spiralstrimmel: indersiden følger r = r0 + T_VINDING · θ / 2π, og strimlen er t tyk
    const spiral = (r0: number, t: number) => {
      const n = 32; // punkter pr. vinding
      const N = Math.floor(VINDINGER * n);
      const ind: THREE.Vector2[] = [];
      const ud: THREE.Vector2[] = [];
      for (let i = 0; i <= N; i++) {
        const θ = (2 * Math.PI * i) / n;
        const r = r0 + (T_VINDING * θ) / (2 * Math.PI);
        ind.push(new T.Vector2(mm(r * Math.cos(θ)), mm(r * Math.sin(θ))));
        ud.push(new T.Vector2(mm((r + t) * Math.cos(θ)), mm((r + t) * Math.sin(θ))));
      }
      return new T.Shape([...ud, ...ind.reverse()]);
    };

    // Viklingen: negativ elektrode, separator, positiv elektrode, separator
    langsY(spiral(R_KERNE, T_NEG), Y_VIKLING[0], Y_VIKLING[1], m.kul, 4);
    langsY(spiral(R_KERNE + T_NEG + SEP, T_POS), Y_VIKLING[0], Y_VIKLING[1], m.alu, 4);
    // Separatorerne stikker lidt ud over elektroderne foroven og forneden; kun de kanter er tegnet, for i hele længden ville
    // de tolv mikrometer tynde hinder blive til flimmer
    for (const s of [0, 1]) {
      const [a, b] = s ? [Y_VIKLING[1], Y_VIKLING[1] + 0.5] : [Y_VIKLING[0] - 0.5, Y_VIKLING[0]];
      langsY(spiral(R_KERNE + T_NEG, SEP), a, b, m.plast, 4);
      langsY(spiral(R_KERNE + T_NEG + SEP + T_POS, SEP), a, b, m.plast, 4);
    }

    // Dåsen med bund, rillen og den indbukkede kant, og isoleringskappen
    const yKant = H_CELLE - 0.8; // dåsens kant er presset ind over pakningen
    langsY(ring(0, R_DÅSE_UD), 0, T_BUND, m.staalSnit);
    langsY(ring(R_DÅSE_UD - T_DÅSE, R_DÅSE_UD), T_BUND, RILLE[0], m.staalSnit);
    langsY(ring(R_DÅSE_UD - T_DÅSE - 0.8, R_DÅSE_UD - 0.8), RILLE[0], RILLE[1], m.staalSnit); // rillen
    langsY(ring(R_DÅSE_UD - T_DÅSE, R_DÅSE_UD), RILLE[1], yKant - 0.4, m.staalSnit);
    langsY(ring(TOP.r + 1.2, R_DÅSE_UD), yKant - 0.4, yKant, m.staalSnit);
    langsY(ring(R_DÅSE_UD, D_CELLE / 2), 0.2, H_CELLE - 0.5, m.plast);
    // Toppen: pakning, sikkerhedsventilens membran, toplåget med udluftningshuller, den flade positive pol og
    // isolerskiven over viklingen
    langsY(ring(R_LÅG, R_DÅSE_UD - T_DÅSE), RILLE[1], yKant - 0.4, m.gummi);
    langsY(ring(0, R_LÅG), RILLE[1] + 0.1, RILLE[1] + 0.4, m.alu); // membranen
    const låg = ring(0, R_LÅG);
    for (let i = 0; i < 3; i++) {
      const v = Math.PI / 2 + (i * 2 * Math.PI) / 3;
      låg.holes.push(new T.Path().absarc(mm(3.6 * Math.cos(v)), mm(3.6 * Math.sin(v)), mm(TOP.hul), 0, 2 * Math.PI, true));
    }
    langsY(låg, RILLE[1] + 0.6, RILLE[1] + 0.6 + TOP.t, m.staalSnit);
    langsY(ring(0, TOP.r), RILLE[1] + 0.6 + TOP.t, H_CELLE, m.staalSnit); // den flade positive pol
    langsY(ring(R_KERNE + 0.5, R_VIKLING), Y_VIKLING[1] + 0.6, Y_VIKLING[1] + 0.9, m.plast); // isolerskiven

    // Strømfanerne lige bag snitfladen: aluminium fra den positive elektrode op til membranen, nikkel fra den negative
    // ned til bunden
    const fane = (x0: number, x1: number, y0: number, y1: number, mat: THREE.Material) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(0.1)), mat);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), -mm(0.1));
      gruppe.add(me);
    };
    fane(0.6, 4.1, Y_VIKLING[1] - 3, RILLE[1] + 0.1, m.alu);
    fane(4.5, 8, T_BUND, Y_VIKLING[0] + 3, m.staalSnit);

    // Strømmen ved afladning (laget "strom"): fra dåsens bund op ad den negative fane, gennem viklingen og ud ad toppen
    const P = (pk: [number, number, number][]) => pk.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const strøm = elstrøm(T, [P([[6.25, T_BUND + 0.4, 0.3], [6.25, Y_VIKLING[0] + 3, 0.3], [5.5, 20, 0.3], [4, 40, 0.3], [2.35, Y_VIKLING[1] - 2, 0.3], [2.35, RILLE[1] + 0.2, 0.3], [1, RILLE[1] + 1.2, 0.3], [0.5, H_CELLE + 0.4, 0.3]])], { radius: mm(0.25), fart: 0.15, afstand: mm(4) });
    gruppe.add(strøm.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y - H_CELLE / 2), mm(z));
    // Elektrodernes plads i snitfladen x = 0 (z > 0): spiralen krydser den ved θ = 3π/2 + 2πk
    const rNeg = (k: number) => R_KERNE + T_VINDING * (0.75 + k) + T_NEG / 2;
    const rPos = (k: number) => R_KERNE + T_VINDING * (0.75 + k) + T_NEG + SEP + T_POS / 2;
    return {
      gruppe,
      ankre: {
        lc_positiv: p(0.05, 52, rPos(12)),
        lc_negativ: p(0.05, 44, rNeg(16)),
        lc_separator: p(0.05, Y_VIKLING[1] + 0.3, R_KERNE + T_VINDING * 14.75 + T_NEG),
        lc_fane: p(2.35, RILLE[0] - 0.5, -0.05),
        lc_daase: p(0.05, 56, R_DÅSE_UD - 0.1),
        lc_top: p(-2, H_CELLE, 2),
        lc_pakning: p(0.05, RILLE[1] + 0.6, (R_LÅG + R_DÅSE_UD - T_DÅSE) / 2),
        batteri: p(R_VIKLING * 0.55, Y_TRIN, R_VIKLING * 0.55),
        lc_ioner: p(4, 40, 0.3),
      },
      lagObjekter: { strom: [strøm.gruppe] },
      kamera: { position: [6.0, 4.4, 10.6], mål: [0, 0.05, 0] },
      opdater(t) {
        strøm.opdater(t, 1);
      },
      enhedPrMm: mm(1),
    };
  },
};

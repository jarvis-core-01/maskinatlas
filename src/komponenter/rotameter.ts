// Rotameter (svævelegememåler) med glasrør, tegnet efter ABB's håndbog for svævelegememålere (03/VA-FLOW-EN): målskitsen
// for FAG1190-98 (P) med flanger i størrelsen en tomme (DN 25, PN 40), og grundopbygningen i ABB D184B003U46 (svævelegeme,
// målerør, skala, endestop, tilslutninger, hus og O-ringe; standarden i denne størrelse er et målerør med tre
// føringsribber og et svævelegeme med halestyr). ABB oplyser ikke målerørets boring eller svævelegemets mål. De er taget
// fra en forskningsartikel om et rotameter til vand op til tusind liter i timen (Bahrudin og Alam, Widyariset 2017),
// som svarer til det mindste strømområde for størrelsen; resten er antaget og står i kilde.antaget.
// Røret står lodret langs y, vandet løber opad, og forsiden (z > 0) er skåret væk. y = 0 er den nederste flanges
// tætningsflade.
import type * as THREE from 'three';
import { drej, materialer, oring, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra ABB's målskitse for FAG1190-98 (P), størrelse en tomme (håndbogen s. 38)
const A = 415; // A = 415 mm: længden mellem flangerne
const D_FL = 115; // C = 115 mm: flangens diameter (DN 25, PN 40 efter DIN 2501)
const K_FL = 85; // k = 85 mm: hulkredsen
const D_HUL = 14; // d2 = 14 mm, fire huller
const D_HUS = 58.5; // ØB = 58,5 mm: husets diameter
// Aflæst på målskitsen, der for denne størrelse er tegnet i målestok (A og C giver begge cirka 1,39 pixel pr. mm ved
// 400 dpi): huset går lige fra flange til flange, og vinduet er cirka 40 mm bredt og begynder cirka 40 mm over flangens
// overside.
const B_VINDUE = 40; // vinduets bredde (for og bag)
const Y_VINDUE = 60; // vinduets nederste kant over tætningsfladen; det øverste er spejlet
// Fra artiklen (Widyariset 2017, s. 12): rotameter til vand op til tusind liter i timen
const D_IND = 18.75; // artiklens indløbsdiameter, brugt som målerørets boring forneden
const D_UD = 25.2; // artiklens udløbsdiameter, brugt som målerørets boring foroven
const D_SV = 18; // svævelegemets største diameter (aflæsekanten)
// Svævelegemets rumfang er 2,8685 cm³ i artiklen; formen SV og halestyret nedenfor giver 2,864 cm³

// Antaget (ikke i dokumenterne)
const T_FL = 18; // flangens tykkelse efter EN 1092-1 for DN 25, PN 40; passer med målskitsen (cirka 25 pixel ved 1,39 pixel pr. mm)
const D_RF = 68; // den hævede tætningsflade
const R_BOR = 12.5; // boringen i tilslutningen (DN 25)
const D_GLAS = 36; // glasrørets ydre diameter
const Y_GLAS = 57.5; // glasrørets nederste ende; den øverste er spejlet om midten
const Y_HOVED = 66; // tilslutningens øverste flade inde i huset
const T_HUS = 1.75; // husets godstykkelse
const Y_STOP = 50; // det nederste endestops ring har overkanten her; det øverste er spejlet
const R_RIB = 9.15; // føringsribbernes inderkant: lige uden for aflæsekanten, parallel med aksen
const T_RIB = 1.6; // ribbernes tykkelse
const RIB_V = [-Math.PI / 6, (-5 * Math.PI) / 6, Math.PI / 2]; // ribbernes retning (verdens xz); den forreste er skåret væk
// Svævelegemet med halestyr som på ABB's tegning: profil [r, z] fra bunden. Halestyrets stilk forneden, en kegle op til
// kroppen, kraven med aflæsekanten (r = D_SV / 2) og den koniske top. Kroppens længde er valgt, så rumfanget med
// halestyrets tre arme passer med artiklen.
const SV: [number, number][] = [[0, 0], [2, 0], [2, 8], [6.5, 12], [6.5, 21.8], [D_SV / 2, 21.8], [D_SV / 2, 23.3], [3, 29.3], [0, 29.3]];
const Z_KANT = 23.3; // aflæsekanten over legemets bund
const Y_BUND0 = 66; // legemets bund ved den mindste strøm på skalaen
const SLAG = 250; // legemets vej fra den mindste til den største strøm

export const rotameter: Komponent = {
  id: 'rotameter',
  titel: 'Rotameter',
  beskrivelse: 'Svævelegememåler med glasrør, skåret op. Vandet strømmer nedefra op gennem et konisk målerør og løfter et svævelegeme, indtil spalten rundt om det er stor nok til strømmen. Legemets højde aflæses direkte på skalaen.',
  fag: 'Centrifugalpumper',
  kilde: {
    titel: 'Handbook for Variable Area Flowmeters',
    udgiver: 'ABB Automation Products',
    udgave: '03/VA-FLOW-EN 05.2006',
    url: 'https://library.e.abb.com/public/149eeaf584d09f52c1257b0c00548f4e/03_VA-FLOW-EN.pdf',
    model: 'FAG1190-98 (P) glasrørsmåler med flanger, størrelse en tomme (DN 25, PN 40)',
    maal: [
      'Længden mellem flangerne, flangernes diameter, hulkreds og bolthuller og husets diameter (målskitsen for FAG1190)',
      'Husets form fra flange til flange og vinduets bredde, længde og runde ender (aflæst på målskitsen, der for denne størrelse er tegnet i målestok)',
      'Strømområdet, tryktabet og det tilladte tryk for størrelsen (bestillingsoplysningerne)',
      'Materialerne: målerør af borosilikatglas, tilslutninger og svævelegeme af rustfrit stål og O-ringe af fluorgummi (specifikationerne)',
      'Delene og deres rækkefølge, målerøret med tre føringsribber og svævelegemet med halestyr (grundopbygningen, målerørene og svævelegemerne i ABB D184B003U46)',
      'Indløbs- og udløbsdiameteren, brugt som målerørets boring forneden og foroven, og svævelegemets største diameter og rumfang (forskningsartiklen)',
    ],
    antaget: [
      'Målerørets boring og svævelegemets diameter og rumfang er fra et andet rotameter til vand op til tusind liter i timen, som svarer til det mindste strømområde for størrelsen; ABB oplyser dem ikke',
      'Glasrørets ydre diameter og længde, ribbernes form, fatningerne, O-ringenes størrelse og endestoppene',
      'Svævelegemets afsnit og halestyret med tre arme; kroppens længde er valgt, så rumfanget passer med artiklen',
      'Husets godstykkelse, og at vinduet også findes bagpå',
      'Flangens tykkelse og den hævede tætningsflade efter EN 1092-1; tykkelsen passer med målskitsen',
      'Strømmen varierer langsomt i afspilningen, og svævelegemet følger den jævnt op og ned',
    ],
    stykliste: 'Grundopbygningen af en glasrørsmåler i ABB D184B003U46 med svævelegeme, målerør, skala, endestop, tilslutninger, hus og O-ringe',
    bilag: [
      {
        titel: 'Variable Area Flowmeter, Basic Fundamentals and Descriptions',
        udgiver: 'ABB',
        udgave: 'D184B003U46 Rev. 01',
        url: 'https://library.e.abb.com/public/c125698f006840e9c1256a7f003f7ae1/D184B003U46.pdf',
        brugtTil: 'Delene i en glasrørsmåler, målerøret med tre føringsribber, som er standard fra en halv til to tommer, og svævelegemet med halestyr',
      },
      {
        titel: 'Reynolds Number Estimation of Rotameter Based on K-Epsilon Model',
        udgiver: 'Bahrudin og Alam, Widyariset (BRIN)',
        udgave: 'Widyariset 3 (1), 2017',
        url: 'https://ejournal.brin.go.id/widyariset/article/download/16915/12866/51262',
        brugtTil: 'Indløbs- og udløbsdiameteren og svævelegemets største diameter og rumfang for et rotameter til vand op til tusind liter i timen',
      },
    ],
  },
  dele: [
    { navn: 'Svævelegeme', label: 'rm_svaeve' },
    { navn: 'Målerør', label: 'rm_roer' },
    { navn: 'Skala', label: 'rm_skala' },
    { navn: 'Endestop ved ind- og udløb', label: 'rm_stop' },
    { navn: 'Ind- og udløbstilslutning', label: 'rm_tilslut' },
    { navn: 'Hus', label: 'rm_hus' },
    { navn: 'O-ringe', label: 'rm_oring' },
  ],
  labels: [
    { id: 'rm_svaeve', lag: 'dele', navn: 'Svævelegeme', def: 'Et legeme af rustfrit stål, som strømmen holder svævende. Den øverste kant af kraven er aflæsekanten, der aflæses mod skalaen. Kraven og halestyret forneden glider langs ribberne i røret. Belægninger eller snavs på legemet ændrer dets vægt og form og giver forkert visning.' },
    { id: 'rm_roer', lag: 'dele', navn: 'Målerør', def: 'Et rør af borosilikatglas, hvis boring vokser jævnt nedefra og op. Den koniske boring gør, at legemets højde svarer til strømmen. Tre ribber langs røret fører legemet, så det står midt i røret og ikke slår mod glasset. Til gas har måleren et brudværn, fordi et knust glasrør under tryk er farligt.' },
    { id: 'rm_skala', lag: 'dele', navn: 'Skala', def: 'Skalaen sidder direkte på glasset og gælder for et bestemt medie ved et bestemt tryk og en bestemt temperatur. Måles et andet medie, skal visningen regnes om med densiteten.' },
    { id: 'rm_stop', lag: 'dele', navn: 'Endestop', def: 'Et stop i hver ende standser svævelegemet, så det ikke falder ned i indløbet, når strømmen står stille, eller slår op i udløbet ved for stor strøm.' },
    { id: 'rm_tilslut', lag: 'dele', navn: 'Tilslutninger', def: 'Ind- og udløbsstykkerne af rustfrit stål med flanger. Målerøret sidder i en fatning i hvert stykke. Måleren skal stå lodret med strømmen nedefra.' },
    { id: 'rm_hus', lag: 'dele', navn: 'Hus', def: 'Huset sidder uden om glasrøret og beskytter det mod stød. Et vindue gør, at skalaen og svævelegemet kan ses.' },
    { id: 'rm_oring', lag: 'dele', navn: 'O-ringe', def: 'O-ringe af fluorgummi tætner mellem glasrørets ender og tilslutningerne. Er de hærdede eller angrebet af mediet, siver væsken ud ved rørets ender.' },
    { id: 'rm_flow', lag: 'tryk', navn: 'Volumenstrøm', symbol: 'q_V', enhed: 'l/h', def: 'Væsken strømmer nedefra og op gennem røret. Farven viser trykket: højere under svævelegemet og lavere over det.' },
    { id: 'rm_spalte', lag: 'tryk', navn: 'Ringspalte', symbol: 'A', enhed: 'mm²', def: 'Spalten mellem aflæsekanten og glasset. Fordi røret er konisk, bliver spalten større, jo højere legemet står. En større strøm løfter legemet, til spalten er stor nok, så højden viser strømmen.' },
    { id: 'rm_kraft', lag: 'effekt', navn: 'Kraftbalance', symbol: 'F', enhed: 'N', def: 'Legemet står stille, når trykfaldet hen over det gange dets tværsnit er lige så stort som dets vægt minus opdriften. Vægten og opdriften ændrer sig ikke med strømmen, og derfor gør trykfaldet det heller ikke.' },
    { id: 'rm_dp', lag: 'effekt', navn: 'Tryktab', symbol: 'Δp', enhed: 'mbar', def: 'Trykfaldet over måleren er lille og næsten det samme, uanset hvor meget der løber igennem. Det skal kun lige kunne bære svævelegemet.' },
    { id: 'rm_omraade', lag: 'effekt', navn: 'Måleområde', def: 'En svævelegememåler måler typisk fra cirka en tolvtedel af den største strøm op til den største. Et legeme af et andet materiale eller en anden vægt flytter området.' },
  ],
  byg(T): Model {
    const m = materialer(T);
    const mm = (x: number) => x / 100; // 1 enhed = 100 mm
    const gruppe = new T.Group();
    gruppe.position.y = -mm(A / 2);
    // Drejede dele om y: drejeaksen z → y og lokal y → verdens −z. Kilen [π, 2π] fjerner lokal y < 0, altså forsiden.
    const SNIT: Kile = [Math.PI, 2 * Math.PI];
    const lokal = (obj: THREE.Object3D, far: THREE.Object3D = gruppe) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.add(obj);
      far.add(g);
      return g;
    };
    const omY = (pkt: [number, number][], mat: THREE.Material, kile: Kile | null = SNIT, far: THREE.Object3D = gruppe) =>
      lokal(drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: kile ?? undefined, segmenter: 96 }), far);
    const spejl = (pkt: [number, number][]) => pkt.map(([r, y]) => [r, A - y] as [number, number]);
    const rInd = (y: number) => D_IND / 2 + ((D_UD - D_IND) / 2) * ((y - Y_GLAS) / (A - 2 * Y_GLAS));

    // Tilslutningerne inde i huset: hævet tætningsflade, krop med fatning til glasrøret og not til O-ringen, og et trin
    // til endestoppet
    const R_H = D_HUS / 2;
    const tilslut: [number, number][] = [
      [R_BOR, 0], [D_RF / 2, 0], [D_RF / 2, 2], [R_H - T_HUS, 2], [R_H - T_HUS, Y_HOVED],
      [D_GLAS / 2 + 0.5, Y_HOVED], [D_GLAS / 2 + 0.5, 57], [16.2, 57], [16.2, 55.2], [11.8, 55.2], [11.8, 57], [9.6, 57],
      [9.6, Y_STOP], [R_BOR, Y_STOP],
    ];
    omY(tilslut, m.hus);
    omY(spejl(tilslut), m.hus);
    // Flangerne (den bageste halvdel) med bolthuller
    const flange = (yTop: number) => {
      const f = new T.Shape();
      f.absarc(0, 0, mm(D_FL / 2), Math.PI, 2 * Math.PI, false);
      f.lineTo(mm(R_H - T_HUS), 0);
      f.absarc(0, 0, mm(R_H - T_HUS), 2 * Math.PI, Math.PI, true);
      f.lineTo(-mm(D_FL / 2), 0);
      for (const v of [1.25 * Math.PI, 1.75 * Math.PI]) {
        const h = new T.Path();
        h.absarc(mm(K_FL / 2) * Math.cos(v), mm(K_FL / 2) * Math.sin(v), mm(D_HUL / 2), 0, 2 * Math.PI, true);
        f.holes.push(h);
      }
      const me = new T.Mesh(new T.ExtrudeGeometry(f, { depth: mm(T_FL), bevelEnabled: false, curveSegments: 48 }), m.hus);
      me.rotation.x = Math.PI / 2; // formens y → verdens z, ekstruderingen → verdens −y
      me.position.y = mm(yTop);
      gruppe.add(me);
    };
    flange(2 + T_FL);
    flange(A - 2);

    // Målerøret: konisk boring, cylindrisk yderside
    omY([[D_IND / 2, Y_GLAS], [D_GLAS / 2, Y_GLAS], [D_GLAS / 2, A - Y_GLAS], [D_UD / 2, A - Y_GLAS]], m.glas);
    // Glassets snit tegnes med streger som på en snittegning, så den koniske boring kan ses
    const kant: number[] = [];
    for (const s of [-1, 1]) {
      const omrids: [number, number][] = [[D_IND / 2, Y_GLAS], [D_GLAS / 2, Y_GLAS], [D_GLAS / 2, A - Y_GLAS], [D_UD / 2, A - Y_GLAS]];
      for (let i = 0; i < 4; i++) {
        const [r0, y0] = omrids[i];
        const [r1, y1] = omrids[(i + 1) % 4];
        kant.push(mm(s * r0), mm(y0), mm(0.05), mm(s * r1), mm(y1), mm(0.05));
      }
    }
    const kantGeo = new T.BufferGeometry();
    kantGeo.setAttribute('position', new T.Float32BufferAttribute(kant, 3));
    gruppe.add(new T.LineSegments(kantGeo, new T.LineBasicMaterial({ color: 0xbfe6f2, transparent: true, opacity: 0.85 })));
    // O-ringene i noten under hver ende af glasrøret
    for (const y of [55.2 + 1.31, A - 55.2 - 1.31]) lokal(oring(T, mm(14), mm(1.31), mm(y), m.gummi, SNIT));

    // Huset fra flange til flange: ringe for enderne og to strimler med et vindue imellem (for og bag; det forreste er
    // skåret væk)
    const Y_HUS = 2 + T_FL;
    omY([[R_H - T_HUS, Y_HUS], [R_H, Y_HUS], [R_H, Y_VINDUE], [R_H - T_HUS, Y_VINDUE]], m.staal);
    omY([[R_H - T_HUS, A - Y_VINDUE], [R_H, A - Y_VINDUE], [R_H, A - Y_HUS], [R_H - T_HUS, A - Y_HUS]], m.staal);
    // Vinduet har runde ender som på målskitsen: den lige del er to strimler, og i enderne bliver strimlerne bredere i
    // tynde skiver, så vinduets halve bredde følger en halvcirkel
    const strimler = (y0: number, y1: number, halv: number) => {
      const a = Math.asin(halv / R_H);
      const pr: [number, number][] = [[R_H - T_HUS, y0], [R_H, y0], [R_H, y1], [R_H - T_HUS, y1]];
      omY(pr, m.staal, [Math.PI / 2 - a, 2 * Math.PI]); // fra snittet til højre hen til vinduet bagpå
      omY(pr, m.staal, [Math.PI, 2.5 * Math.PI + a]); // fra vinduet bagpå hen til snittet til venstre
    };
    const RV = B_VINDUE / 2;
    strimler(Y_VINDUE + RV, A - Y_VINDUE - RV, RV);
    const SKIVER = 8;
    for (let i = 0; i < SKIVER; i++) {
      const h = RV / SKIVER;
      const d = RV - (i + 0.5) * h; // skivens afstand fra halvcirklens centrum
      const halv = Math.sqrt(RV * RV - d * d);
      strimler(Y_VINDUE + i * h, Y_VINDUE + (i + 1) * h, halv);
      strimler(A - Y_VINDUE - (i + 1) * h, A - Y_VINDUE - i * h, halv);
    }

    // Endestoppene: ring i boringen, tre arme (de to forreste ligger i det bortskårne) og en spids, som svævelegemets
    // halestyr hviler på, når strømmen står stille
    const snitZ = materialer(T, { z: [new T.Plane(new T.Vector3(0, 0, -1), 0)] });
    for (const [y0, y1, s] of [[Y_STOP - 4, Y_STOP, 1], [A - Y_STOP, A - Y_STOP + 4, -1]]) {
      omY([[10.5, y0], [R_BOR, y0], [R_BOR, y1], [10.5, y1]], m.staal);
      const yB = s > 0 ? y0 : y1;
      omY([[0, yB], [3, yB], [3, yB + s * 3], [0, yB + s * 7]], m.staal);
      for (let k = 0; k < 3; k++) {
        const v = -Math.PI / 2 + (k * 2 * Math.PI) / 3; // den første arm peger bagud (−z)
        const arm = new T.Mesh(new T.BoxGeometry(mm(6.8), mm(2.5), mm(2.5)), snitZ.staalSnit);
        arm.position.set(mm(7.25) * Math.cos(v), mm((y0 + y1) / 2), mm(7.25) * Math.sin(v));
        arm.rotation.y = -v;
        gruppe.add(arm);
      }
    }
    // Føringsribberne: tre ribber af glas langs røret, med inderkanten parallel med aksen, så de vokser opad i takt med
    // boringen. Den forreste ligger i det bortskårne.
    const ribForm = new T.Shape();
    ribForm.moveTo(mm(R_RIB), mm(Y_GLAS));
    ribForm.lineTo(mm(rInd(Y_GLAS) + 0.6), mm(Y_GLAS));
    ribForm.lineTo(mm(rInd(A - Y_GLAS) + 0.6), mm(A - Y_GLAS));
    ribForm.lineTo(mm(R_RIB), mm(A - Y_GLAS));
    const ribGeo = new T.ExtrudeGeometry(ribForm, { depth: mm(T_RIB), bevelEnabled: false });
    ribGeo.translate(0, 0, -mm(T_RIB / 2));
    const ribKant = new T.EdgesGeometry(ribGeo);
    const ribLinje = new T.LineBasicMaterial({ color: 0xbfe6f2, transparent: true, opacity: 0.6, clippingPlanes: [new T.Plane(new T.Vector3(0, 0, -1), 0)] });
    for (const v of RIB_V) {
      const rib = new T.Group();
      rib.add(new T.Mesh(ribGeo, snitZ.glas), new T.LineSegments(ribKant, ribLinje));
      rib.rotation.y = -v; // formens x peger i retningen (cos v, sin v) i verdens xz
      gruppe.add(rib);
    }

    // Skalaen: streger på glassets bagside, så de ses gennem røret og vinduet bagpå
    const Y_E0 = Y_BUND0 + Z_KANT;
    const Y_E1 = Y_BUND0 + SLAG + Z_KANT;
    const skala = new T.Group();
    for (let k = 0; k <= 10; k++) {
      const lang = k % 5 === 0;
      const w = lang ? 0.32 : 0.18;
      const geo = new T.CylinderGeometry(mm(D_GLAS / 2 + 0.15), mm(D_GLAS / 2 + 0.15), mm(lang ? 1.2 : 0.8), 24, 1, true, Math.PI - w, 2 * w);
      const me = new T.Mesh(geo, m.skive);
      me.userData.åben = true;
      me.position.y = mm(Y_E0 + (k * (Y_E1 - Y_E0)) / 10);
      skala.add(me);
    }
    gruppe.add(skala);

    // Svævelegemet (helt, som på en snittegning)
    const svaeve = new T.Group();
    lokal(drej(T, SV.map(([r, z]) => [mm(r), mm(z)] as [number, number]), m.roterendeHel, { segmenter: 64 }), svaeve); // den bevægelige del er orange som i de andre modeller
    // Halestyret: tre arme ud mod ribberne
    for (const v of RIB_V) {
      const arm = new T.Mesh(new T.BoxGeometry(mm(6.8), mm(4), mm(1.2)), m.roterendeHel);
      arm.position.set(mm(5.4) * Math.cos(v), mm(2), mm(5.4) * Math.sin(v));
      arm.rotation.y = -v;
      svaeve.add(arm);
    }
    gruppe.add(svaeve);

    // Strømmen nedefra og op, tæt ved snittet i begge sider og bagved, så den ses ved siden af legemet. Farven er
    // trykket: højt under legemet og lavt over det (sætMidtVed følger legemet).
    const Y_FRA = -20;
    const Y_TIL = A + 20;
    const bane = (phi: number) => {
      const ys = [Y_FRA, 0, 20, 40, 47, 52, 56];
      for (let y = 62; y < A - 62; y += 20) ys.push(y);
      ys.push(...[A - 56, A - 52, A - 47, A - 40, A - 20, A, Y_TIL]);
      return ys.map((y) => {
        let r = 8.6;
        if (y > 44 && y < A - 44) r = 7.5;
        if (y > Y_GLAS + 2 && y < A - Y_GLAS - 2) r = rInd(y) - 1.4;
        return [mm(r * Math.cos(phi)), mm(y), mm(r * Math.sin(phi))] as [number, number, number];
      });
    };
    const strøm = strømbånd(T, [bane(Math.PI + 0.15), bane(-0.15), bane(-Math.PI / 2)], { start: TRYKFARVER.høj, midt: TRYKFARVER.høj, slut: TRYKFARVER.lav, radius: mm(4), fart: 0.3, antal: 24, opacitet: 0.9 });
    gruppe.add(strøm.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z)).add(gruppe.position);
    const aSvaeve = p(0, 0);
    const aSpalte = p(0, 0);
    const aKraft = p(0, 0);
    const stil = (t: number) => {
      const q = 0.55 + 0.35 * Math.sin(0.3 * t); // strømmen som brøkdel af skalaen
      const yB = Y_BUND0 + q * SLAG;
      const yK = yB + Z_KANT;
      svaeve.position.y = mm(yB);
      strøm.sætMidtVed((yK - Y_FRA) / (Y_TIL - Y_FRA));
      aSvaeve.copy(p(0, yB + 19, 6.5));
      aSpalte.copy(p(-(D_SV / 2 + rInd(yK)) / 2, yK - 1));
      aKraft.copy(p(5.8, yB + 13, 2.9));
    };
    stil(0);

    const Y_SKALA = Y_E0 + (9 * (Y_E1 - Y_E0)) / 10;
    return {
      gruppe,
      ankre: {
        rm_svaeve: aSvaeve,
        rm_roer: p(-(rInd(330) + D_GLAS / 2) / 2, 330),
        rm_skala: p(0, Y_SKALA, -(D_GLAS / 2 + 0.2)),
        rm_stop: p(11.5, Y_STOP - 2),
        rm_tilslut: p(-22, 40),
        rm_hus: p(R_H - T_HUS / 2, 180),
        rm_oring: p(-14, A - 56.5),
        rm_flow: p(-(rInd(100) - 1.4) * Math.cos(0.15), 100, -(rInd(100) - 1.4) * Math.sin(0.15)),
        rm_spalte: aSpalte,
        rm_kraft: aKraft,
        rm_dp: p(8.5, A - 25, -1.3),
        rm_omraade: p(0, Y_E1, -(D_GLAS / 2 + 0.2)),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [3.4, 2.2, 7.0], mål: [0, 0, 0] },
      opdater(t) {
        stil(t);
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(0, 0), retning: new T.Vector3(0, -1, 0), dn: 25 },
        ud: { punkt: p(0, A), retning: new T.Vector3(0, 1, 0), dn: 25 },
      },
    };
  },
};

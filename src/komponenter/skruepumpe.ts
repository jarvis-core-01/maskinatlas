// Skruepumpe (trespindlet) Leistritz L3NG 038 med flanger, tegnet efter Leistritz' katalog "L3NG" (Leistritz Pumpen
// GmbH, hentet fra forhandleren AxFlow): målebladet for størrelse 20–70 (s. 11) og snittegningerne med delelisten (s. 10).
// Som på snittegningen ligger de tre spindler side om side i et vandret plan, og sug- og trykflangen sidder på samme
// akse vinkelret på det: sugeflangen opad og trykflangen nedad. Snittet går lodret gennem drivspindlen og flangerne
// (som tegningen "Ausführung mit Ventil", her uden overstrømsventil); spindlerne er vist hele.
// Spindlernes proportioner følger den klassiske trespindelpumpe (drivspindlens yderdiameter er fem tredjedele af
// løbespindlernes); løbespindlernes profil regnes ud som indhyllingskurven af drivspindlen, så de griber i hinanden.
// Husets indre kanaler, dæksler og stigningen er tegnet efter snittegningernes forhold og er antaget.
// Akslen ligger langs x med endedækslet ved x = 0 og akselenden til højre. Forsiden (z > 0) er skåret væk.
import type * as THREE from 'three';
import { drej, kugleleje, materialer, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (L3NG 038). Mål i mm.
const L = 343; // endedækslet → akselenden
const L1 = 194; // flangernes akse → akselenden
const B1 = 110; // akslen → sug- og trykflangens tætningsflade
const L5 = 30; // pasfederens længde
const L6 = 41; // monteringsflangens anlægsflade → akselenden
const L7 = 14; // monteringsflangens tykkelse
const L8 = 9; // centreringens længde
const D2 = 100; // centreringen
const D3 = 125; // monteringsflangens hulkreds
const D4 = 160; // monteringsflangens ydre diameter
const D5 = 11; // monteringsflangens huller, fire stk.
const DK = 19; // akselenden
const T_KILE = 21.5; // akselens underside → pasfederens overside (t)
const U_KILE = 6; // pasfederens bredde (u)
const DN = 50;
const S = 165; // sug- og trykflangens ydre diameter (PN 16)
const S1 = 125; // hulkreds
const S2 = 18; // huller (S3 er antallet: fire)
const S4 = 20; // flangens tykkelse
const S5 = 3; // tætningslisten
const S6 = 102; // tætningslistens diameter
const STØRRELSE = 38; // drivspindlens yderdiameter (størrelsesbetegnelsen)
const STIGNING = 76; // den største af de to stigninger for størrelsen

// Antaget
const d = (STØRRELSE * 3) / 5; // løbespindlernes yderdiameter = akseafstanden
const R_DRIV = STØRRELSE / 2;
const R_DRIV_BUND = d / 2;
const R_LØB = d / 2;
const R_LØB_BUND = d / 6;
const A = d; // akseafstand
const H_FEDER = 6; // pasfederens højde efter standarden for pasfedre
const X_FL = L - L1; // flangernes akse
const X_FLADE = L - L6; // monteringsflangens anlægsflade
const X_SPIND0 = 40; // spindlernes gevind
const X_SPIND1 = 172;
const H_HUS = 62; // husets halve højde (y) og halve bredde (z)
const B_HUS = 50;
const R_FL = 80; // husets og dækslernes flanger
const Z_BAG = 37; // kanalernes dybde bag snittet

export const skruepumpe: Komponent = {
  id: 'skruepumpe',
  titel: 'Skruepumpe',
  beskrivelse: 'Trespindlet skruepumpe skåret op: drivspindlen og to løbespindler griber i hinanden og danner lukkede kamre, der flytter olien jævnt fra sugesiden til tryksiden næsten uden pulsationer. Den bruges til smøreolie, brændselsolie og hydraulikolie.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'L3NG – Schraubenspindelpumpen / Screw pumps (katalog)',
    udgiver: 'Leistritz Pumpen GmbH (hentet fra forhandleren AxFlow; Leistritz’ egen side har kun en brochure på to sider om L3NG)',
    udgave: 'katalog L3NG, størrelse 20–225',
    url: 'https://www.axflow.com/globalassets/catalog/sb/leistritz-l3ng-pump-en-de.pdf',
    model: 'L3NG 038, flangemonteret, uden overstrømsventil',
    maal: [
      'Længden fra endedækslet til akselenden og flangernes placering (L, l1 og b1)',
      'Monteringsflangens centrering, hulkreds, huller, ydre diameter og tykkelse og akselendens længde fra flangen',
      'Akselendens diameter, pasfederens bredde og længde og målet over pasfederen',
      'Drivspindlens yderdiameter og stigningen fra tabellen over størrelser og stigninger',
      'Sug- og trykflangernes størrelse, ydre diameter, hulkreds, huller, tykkelse og tætningsliste',
      'Delene, deres rækkefølge langs akslen og spindlernes placering fra snittegningerne og delelisten',
    ],
    antaget: [
      'Af de to stigninger for størrelsen er den største valgt; løbespindlerne følger de klassiske proportioner, og gevindprofilet er antaget',
      'Pasfederens højde følger standarden for pasfedre',
      'Husets ydre form og kanalerne fra sugeflangen over spindlerne til kammeret ved endedækslet og fra trykkammeret ned til trykflangen er tegnet efter snittegningens forhold, med flad bagvæg',
      'Dækslerne, glideringstætningen, lejet og læbetætningen er tegnet efter snittegningens forhold; lejet er sat til et rillekugleleje, der passer til akslen',
      'Kammeret ved tætningen er vist uden aflastningsboringen til sugesiden',
      'Spindlerne er vist hele, også den løbespindel, der ligger i den afskårne forside',
    ],
    stykliste: 'Snittegningerne og delelisten for L3NG 20–70 (Schnittzeichnung / Sectional drawing)',
  },
  dele: [
    { navn: 'Pumpehus', label: 'sp_hus' },
    { navn: 'Endedæksel med pakning', label: 'sp_endedaeksel' },
    { navn: 'Sug- og trykflanger', label: 'sp_flanger' },
    { navn: 'Drivspindel', label: 'sp_driv' },
    { navn: 'Løbespindler', label: 'sp_loeb' },
    { navn: 'Dæksel på drivsiden med monteringsflange og cylinderskruer', label: 'sp_drivdaeksel' },
    { navn: 'Glideringstætning', label: 'sp_taet' },
    { navn: 'Rillekugleleje', label: 'sp_leje' },
    { navn: 'Læbetætning', label: 'sp_laebe' },
    { navn: 'Pasfeder', label: 'sp_driv' },
  ],
  labels: [
    { id: 'sp_hus', lag: 'dele', gruppe: 'Pumpe', navn: 'Pumpehus', def: 'Huset har boringerne til de tre spindler. Fra sugeflangen løber olien i en kanal over spindlerne til kammeret ved endedækslet, og fra trykkammeret ved drivsiden går en kanal ned til trykflangen.' },
    { id: 'sp_driv', lag: 'dele', gruppe: 'Pumpe', navn: 'Drivspindel', def: 'Motoren driver den midterste spindel. Den har to gevindgange og driver løbespindlerne gennem olien, ikke gennem tandhjul. Bag gevindet sidder et aflastningsstempel, der tager en del af aksialkraften fra trykket.' },
    { id: 'sp_loeb', lag: 'dele', gruppe: 'Pumpe', navn: 'Løbespindler', def: 'De to løbespindler ligger på hver side af drivspindlen, har modsat gevind og drejer den modsatte vej. Trykket i kamrene drejer dem med, og de tætner kamrene mod drivspindlen og husets boringer.' },
    { id: 'sp_endedaeksel', lag: 'dele', gruppe: 'Pumpe', navn: 'Endedæksel', def: 'Dækslet lukker sugekammeret for enden af spindlerne og er tætnet med en flad pakning. På udgaven med overstrømsventil sidder ventilen her.' },
    { id: 'sp_flanger', lag: 'dele', gruppe: 'Pumpe', navn: 'Sug- og trykflanger', def: 'Sugeflangen og trykflangen sidder over for hinanden på samme akse. Strømningsretningen afhænger af omdrejningsretningen, og pumpen kan monteres i alle stillinger.' },
    { id: 'sp_drivdaeksel', lag: 'dele', gruppe: 'Drivside', navn: 'Dæksel og monteringsflange', def: 'Dækslet på drivsiden er skruet på huset og rummer tætningen og lejet. Med flangen og centreringen boltes pumpen på motorlanternen, så akslerne flugter.' },
    { id: 'sp_taet', lag: 'dele', gruppe: 'Drivside', navn: 'Glideringstætning', def: 'En roterende ring af kul løber mod en fast ring af keramik og holder olien inde, hvor akslen går ud. Den smøres af olien, så pumpen må ikke køre tør.' },
    { id: 'sp_leje', lag: 'dele', gruppe: 'Drivside', navn: 'Rillekugleleje', def: 'Et rillekugleleje uden for pumperummet bærer drivspindlen. Spindlerne selv glider i husets boringer på en oliefilm.' },
    { id: 'sp_laebe', lag: 'dele', gruppe: 'Drivside', navn: 'Læbetætning', def: 'En læbetætning yderst i dækslet holder snavs og vand ude fra lejet.' },
    { id: 'flow', lag: 'tryk', begreb: 'flow' },
    { id: 'viskositet', lag: 'tryk', begreb: 'viskositet', def: 'Oliens indre friktion. Skruepumpen klarer både tynd og meget tyktflydende olie, men jo højere viskositeten er, jo lavere omdrejningstal skal den køre med, så olien kan nå at fylde kamrene på sugesiden.' },
    { id: 'sp_kamre', lag: 'tryk', navn: 'Lukkede kamre', def: 'Gevindene danner lukkede kamre, der vandrer fra sugesiden til tryksiden, når spindlerne drejer. Pumpen er en fortrængningspumpe: flowet følger omdrejningstallet og falder kun lidt, når trykket stiger.' },
    { id: 'sp_selvsug', lag: 'tryk', navn: 'Selvansugende', def: 'Pumpen kan suge olie op i sugeledningen, men skal være fyldt med olie ved start, så spindlerne og tætningen ikke kører tørre.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 220; // 1 enhed = 220 mm
    const FOR_X: Kile = [Math.PI / 2, (3 * Math.PI) / 2]; // akse langs x: fjerner z > 0
    const FOR: Kile = [Math.PI, 2 * Math.PI]; // lodret akse: fjerner z > 0
    const gruppe = new T.Group();
    const akse = new T.Group();
    akse.rotation.y = Math.PI / 2; // lokal z → verdens x, lokal x → verdens −z
    gruppe.add(akse);
    const drX = (pkt: [number, number][], mat: THREE.Material, kile: Kile | null = FOR_X) =>
      drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, kile ? { kile } : {});
    const form = (pkt: [number, number][]) => {
      const s = new T.Shape();
      pkt.forEach(([a, b], i) => (i ? s.lineTo(mm(a), mm(b)) : s.moveTo(mm(a), mm(b))));
      s.closePath();
      return s;
    };
    // Stykke af huset i snitplanet (x, y), trukket ud i z fra z0 til z1
    const side = (f: THREE.Shape, z0: number, z1: number, mat: THREE.Material) => {
      const g = new T.ExtrudeGeometry(f, { depth: mm(z1 - z0), bevelEnabled: false });
      g.translate(0, 0, mm(z0));
      return new T.Mesh(g, mat);
    };
    const hul = (a: number, b: number, r: number) => new T.Path().absarc(mm(a), mm(b), mm(r), 0, 2 * Math.PI, true);
    // Ring med fire huller vinkelret på x fra x0 til x1 (monteringsflangen); lægges i aksegruppen
    const flangeX = (rInd: number, rUd: number, rHul: number, kreds: number, x0: number, x1: number, mat: THREE.Material) => {
      const f = new T.Shape().absarc(0, 0, mm(rUd), 0, 2 * Math.PI, false);
      f.holes.push(hul(0, 0, rInd));
      for (let i = 0; i < 4; i++) {
        const v = Math.PI / 4 + (i * Math.PI) / 2;
        f.holes.push(hul((kreds / 2) * Math.cos(v), (kreds / 2) * Math.sin(v), rHul));
      }
      const g = new T.ExtrudeGeometry(f, { depth: mm(x1 - x0), bevelEnabled: false, curveSegments: 32 });
      g.translate(0, 0, mm(x0));
      return new T.Mesh(g, mat);
    };

    // Huset: set forfra stykker af gods om sugekammeret, kanalen over spindlerne, spindelboringen, trykkammeret og
    // kanalerne til flangerne; bag dem en mørk bagvæg og bagest husets afrundede bagside
    const xH0 = 14.5; // husets venstre flade (efter endedækslet og pakningen)
    const xK = 34; // husets venstre flange slutter
    const xH1 = 232; // husets højre flange begynder
    const xH2 = 250; // husets højre flade
    const yB = 19.5; // drivspindlens boring
    const yK0 = 27; // kanalen over og under spindlerne
    const yK1 = 41;
    const yKam = 44; // sugekammeret ved endedækslet
    const xT0 = 178; // trykkammeret
    const xT1 = 200;
    const yStempel = 16.5; // boringen til stemplet bag gevindet
    const xN0 = X_FL - DN / 2;
    const xN1 = X_FL + DN / 2;
    const stykker = [
      form([[X_SPIND0, yB], [xT0, yB], [xT0, yK0], [X_SPIND0, yK0]]),
      form([[xK, yKam], [X_SPIND0, yKam], [X_SPIND0, yK1], [xN0, yK1], [xN0, H_HUS], [xK, H_HUS]]),
      form([[xN1, yK0], [xT0, yK0], [xT0, 26], [xT1, 26], [xT1, yStempel], [xH1, yStempel], [xH1, H_HUS], [xN1, H_HUS]]),
      form([[xK, -H_HUS], [xN0, -H_HUS], [xN0, -yK0], [xT0, -yK0], [xT0, -yB], [X_SPIND0, -yB], [X_SPIND0, -yKam], [xK, -yKam]]),
      form([[xN1, -H_HUS], [xH1, -H_HUS], [xH1, -yStempel], [xT1, -yStempel], [xT1, -yK1], [xN1, -yK1]]),
    ];
    const mørk = m.hus.clone();
    mørk.color.setHex(0x7d838c);
    const husBag = m.hus.clone();
    husBag.clippingPlanes = [new T.Plane(new T.Vector3(0, 0, -1), mm(-Z_BAG))]; // kun bag kanalerne
    const hus = new T.Group();
    for (const f of stykker) hus.add(side(f, -Z_BAG, 6, m.hus));
    hus.add(side(form([[xH0, -61], [xH1, -61], [xH1, 61], [xH0, 61]]), -Z_BAG, -Z_BAG + 1, mørk));
    // Husets tværsnit: rektangel med runde hjørner, trukket ud langs x
    const rH = 14;
    const tværsnit = new T.Shape();
    tværsnit.moveTo(mm(-B_HUS + rH), mm(-H_HUS));
    tværsnit.lineTo(mm(B_HUS - rH), mm(-H_HUS));
    tværsnit.absarc(mm(B_HUS - rH), mm(-H_HUS + rH), mm(rH), -Math.PI / 2, 0, false);
    tværsnit.lineTo(mm(B_HUS), mm(H_HUS - rH));
    tværsnit.absarc(mm(B_HUS - rH), mm(H_HUS - rH), mm(rH), 0, Math.PI / 2, false);
    tværsnit.lineTo(mm(-B_HUS + rH), mm(H_HUS));
    tværsnit.absarc(mm(-B_HUS + rH), mm(H_HUS - rH), mm(rH), Math.PI / 2, Math.PI, false);
    tværsnit.lineTo(mm(-B_HUS), mm(-H_HUS + rH));
    tværsnit.absarc(mm(-B_HUS + rH), mm(-H_HUS + rH), mm(rH), Math.PI, (3 * Math.PI) / 2, false);
    const krop = new T.ExtrudeGeometry(tværsnit, { depth: mm(xH1 - xK), bevelEnabled: false, curveSegments: 12 });
    krop.translate(0, 0, mm(xK));
    akse.add(new T.Mesh(krop, husBag));
    // Husets flanger mod endedækslet og dækslet på drivsiden
    akse.add(drX([[yKam, xH0], [R_FL, xH0], [R_FL, xK], [yKam, xK]], m.hus));
    akse.add(drX([[yStempel, xH1], [R_FL, xH1], [R_FL, xH2], [yStempel, xH2]], m.hus));
    gruppe.add(hus);

    // Bosser, studse, flanger og tætningslister op (sug) og ned (tryk), drejet om en lodret akse i flangernes akse
    const lodS = new T.Group();
    lodS.position.x = mm(X_FL);
    const lod = new T.Group();
    lod.rotation.x = -Math.PI / 2; // lokal z → verdens y
    lodS.add(lod);
    gruppe.add(lodS);
    const yFl = B1 - S5 - S4; // flangens bagside
    for (const s of [1, -1]) {
      const studs: [number, number][] = [[DN / 2, H_HUS - 6], [47, H_HUS - 6], [47, H_HUS + 2], [33, H_HUS + 8], [33, yFl + 1], [DN / 2, yFl + 1]];
      const liste: [number, number][] = [[DN / 2, B1 - S5 - 0.5], [S6 / 2, B1 - S5 - 0.5], [S6 / 2, B1], [DN / 2, B1]];
      for (const pkt of [studs, liste]) {
        const spejl = pkt.map(([r, y]) => [mm(r), mm(s * y)] as [number, number]);
        lod.add(drej(T, s > 0 ? spejl : spejl.reverse(), m.hus, { kile: FOR }));
      }
      const fl = new T.Shape().absarc(0, 0, mm(S / 2), 0, 2 * Math.PI, false);
      fl.holes.push(hul(0, 0, DN / 2));
      for (let i = 0; i < 4; i++) {
        const v = Math.PI / 4 + (i * Math.PI) / 2;
        fl.holes.push(hul((S1 / 2) * Math.cos(v), (S1 / 2) * Math.sin(v), S2 / 2));
      }
      const flange = new T.Mesh(new T.ExtrudeGeometry(fl, { depth: mm(S4), bevelEnabled: false, curveSegments: 32 }), m.hus);
      flange.rotation.x = Math.PI / 2; // formens y → verdens z; udtrækningen → verdens −y
      flange.position.set(mm(X_FL), mm(s > 0 ? yFl + S4 : -yFl), 0);
      gruppe.add(flange);
    }

    // Endedækslet med flad pakning
    akse.add(drX([[0.01, 0], [R_FL, 0], [R_FL, xH0 - 1.5], [0.01, xH0 - 1.5]], m.hus));
    akse.add(drX([[yKam, xH0 - 1.5], [R_FL, xH0 - 1.5], [R_FL, xH0], [yKam, xH0]], m.pakning));
    // Dækslet på drivsiden: flange mod huset med pakning, tætningskammer, lejehus, monteringsflange og centrering
    const xD0 = xH2 + 1.5;
    const xM0 = X_FLADE - L7; // monteringsflangen
    const xC1 = X_FLADE + L8; // centreringens ende
    const xLeje0 = 284;
    const xLeje1 = 298;
    akse.add(drX([[23, xH2], [R_FL, xH2], [R_FL, xD0], [23, xD0]], m.pakning));
    akse.add(drX([[23, xD0], [R_FL, xD0], [R_FL, xD0 + 12.5], [42, xD0 + 12.5], [42, X_FLADE], [D2 / 2, X_FLADE], [D2 / 2, xC1], [14.5, xC1], [14.5, xLeje1], [23.5, xLeje1], [23.5, xLeje0], [12.6, xLeje0], [12.6, 272], [23, 272]], m.hus));
    akse.add(flangeX(41, D4 / 2, D5 / 2, D3, xM0, X_FLADE, m.hus));
    // To af cylinderskruerne, der holder dækslet (de to andre ligger i den afskårne forside)
    for (const s of [1, -1]) {
      const hoved = new T.Mesh(new T.CylinderGeometry(mm(8), mm(8), mm(7), 6), m.staal);
      hoved.rotation.z = Math.PI / 2;
      hoved.position.set(mm(xD0 + 12.5 + 3.5), mm(s * 48), mm(-48));
      gruppe.add(hoved);
    }
    // Glideringstætningen: medbringerring på akslen, fjeder, roterende kulring og fast keramikring; læbetætningen
    // yderst; kuglelejet
    akse.add(drX([[12, 251], [17, 251], [17, 253], [12, 253]], m.staalSnit));
    akse.add(drX([[12, 253], [18, 253], [18, 260], [12, 260]], m.fjeder));
    akse.add(drX([[12, 260], [19, 260], [19, 266], [12, 266]], m.kul));
    akse.add(drX([[12.8, 266], [21, 266], [21, 272], [12.8, 272]], m.keramik));
    akse.add(drX([[DK / 2 + 0.1, 303], [14.5, 303], [14.5, 309], [DK / 2 + 0.1, 309]], m.gummi));
    akse.add(kugleleje(T, m, { d: mm(20), D: mm(47), B: mm(14), zMidt: mm((xLeje0 + xLeje1) / 2), kile: FOR_X }).gruppe);

    // Spindlerne: drivspindlens profil har to lapper; løbespindlernes profil er det område, drivspindlen ikke fejer
    // over, når de drejer lige hurtigt hver sin vej. Profilets (u, v) er verdens (−z, y).
    const nP = 240;
    const rDriv = (θ: number) => R_DRIV_BUND + (R_DRIV - R_DRIV_BUND) * Math.pow(Math.max(0, Math.cos(2 * θ)), 0.45);
    const drivProfil: [number, number][] = Array.from({ length: nP }, (_, i) => {
      const θ = (i / nP) * 2 * Math.PI;
      const r = rDriv(θ);
      return [r * Math.cos(θ), r * Math.sin(θ)];
    });
    const løbProfil = (β: number): [number, number][] => {
      // Løbespindlens centrum i (A cos β, A sin β); drivspindlens punkter omregnes til løbespindlens system
      const cx = A * Math.cos(β);
      const cy = A * Math.sin(β);
      const ρ = new Array(nP).fill(R_LØB);
      for (let k = 0; k < 360; k++) {
        const φ = (k / 360) * Math.PI;
        for (let i = 0; i < nP; i += 2) {
          const [px, py] = drivProfil[i];
          const wx = px * Math.cos(φ) - py * Math.sin(φ) - cx;
          const wy = px * Math.sin(φ) + py * Math.cos(φ) - cy;
          const qx = wx * Math.cos(φ) - wy * Math.sin(φ); // løbespindlen er drejet −φ: tilbage med +φ
          const qy = wx * Math.sin(φ) + wy * Math.cos(φ);
          const r = Math.hypot(qx, qy);
          if (r >= R_LØB) continue;
          let α = Math.atan2(qy, qx);
          if (α < 0) α += 2 * Math.PI;
          const j = Math.round((α / (2 * Math.PI)) * nP) % nP;
          for (const jj of [j - 1, j, j + 1]) ρ[(jj + nP) % nP] = Math.min(ρ[(jj + nP) % nP], r);
        }
      }
      for (let i = 0; i < nP / 2; i++) ρ[i] = ρ[i + nP / 2] = Math.min(ρ[i], ρ[i + nP / 2]); // den anden halve omgang
      return ρ.map((r, i) => {
        const α = (i / nP) * 2 * Math.PI;
        const rr = Math.max(R_LØB_BUND, r - 0.25);
        return [rr * Math.cos(α), rr * Math.sin(α)] as [number, number];
      });
    };
    // Snoet legeme langs x: profilet drejes med vinklen 2π·x/stigning (fortegnet er gevindets retning)
    const skrue = (profil: [number, number][], x0: number, x1: number, retning: number) => {
      const n = 120;
      const P = profil.length;
      const pos: number[] = [];
      const idx: number[] = [];
      for (let i = 0; i <= n; i++) {
        const x = x0 + ((x1 - x0) * i) / n;
        const w = (retning * 2 * Math.PI * (x - x0)) / STIGNING;
        const c = Math.cos(w);
        const s = Math.sin(w);
        for (const [u, v] of profil) pos.push(mm(x), mm(u * s + v * c), -mm(u * c - v * s));
      }
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < P; j++) {
          const a = i * P + j;
          const b = i * P + ((j + 1) % P);
          idx.push(a, a + P, b, b, a + P, b + P);
        }
      }
      for (const i of [0, n]) {
        const midt = pos.length / 3;
        pos.push(mm(x0 + ((x1 - x0) * i) / n), 0, 0);
        const start = pos.length / 3;
        for (let j = 0; j < P; j++) pos.push(pos[(i * P + j) * 3], pos[(i * P + j) * 3 + 1], pos[(i * P + j) * 3 + 2]);
        for (let j = 0; j < P; j++) idx.push(midt, start + j, start + ((j + 1) % P));
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      return new T.Mesh(geo, m.roterendeHel);
    };
    const driv = new T.Group();
    driv.add(skrue(drivProfil, X_SPIND0, X_SPIND1, 1));
    const drivAksel = new T.Group();
    drivAksel.rotation.y = Math.PI / 2;
    drivAksel.add(drej(T, ([
      [0.01, X_SPIND0 - 4], [9, X_SPIND0 - 4], [9, X_SPIND0], [R_DRIV_BUND, X_SPIND0], [R_DRIV_BUND, X_SPIND1], [14, X_SPIND1], [14, xT1],
      [16, xT1], [16, xH1], [12, xH1], [12, xLeje0], [10, xLeje0], [10, xLeje1], [DK / 2, xLeje1], [DK / 2, L], [0.01, L],
    ] as [number, number][]).map(([r, x]) => [mm(r), mm(x)] as [number, number]), m.roterendeHel));
    driv.add(drivAksel);
    const feder = new T.Mesh(new T.BoxGeometry(mm(L5), mm(H_FEDER), mm(U_KILE)), m.roterendeHel);
    feder.position.set(mm(L - 2 - L5 / 2), mm(T_KILE - DK / 2 - H_FEDER / 2), 0);
    driv.add(feder);
    gruppe.add(driv);
    // Løbespindlerne bag og foran drivspindlen (β = 0 og π, hvor u er verdens −z)
    const løbere: THREE.Group[] = [];
    for (const β of [0, Math.PI]) {
      const g = new T.Group();
      g.add(skrue(løbProfil(β), X_SPIND0, X_SPIND1, -1));
      g.position.z = -mm(A * Math.cos(β));
      gruppe.add(g);
      løbere.push(g);
    }

    // Olien: ned fra sugeflangen, gennem kanalen over spindlerne til sugekammeret, langs spindlerne til trykkammeret
    // og ned gennem trykkanalen til trykflangen
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const yKm = (yK0 + yK1) / 2;
    const olie = strømbånd(T, [P([
      [X_FL, B1 + 80, -4], [X_FL, B1, -4], [X_FL, H_HUS - 2, -4], [X_FL - 12, yKm + 2, -4], [90, yKm, -4], [X_SPIND0 + 5, yKm, -4],
      [26, 26, -4], [26, 8, -4], [X_SPIND0 + 2, 15, -8], [110, 15, -8], [X_SPIND1 - 2, 15, -8], [186, 17, -18], [189, -20, -20],
      [186, -34, -8], [168, -yKm, -4], [X_FL + 8, -yK1 - 3, -4], [X_FL, -H_HUS + 2, -4], [X_FL, -B1, -4], [X_FL, -B1 - 80, -4],
    ])], { start: TRYKFARVER.lav, midt: TRYKFARVER.midt, slut: TRYKFARVER.høj, midtVed: 0.5, radius: mm(3), fart: 0.25, antal: 16, opacitet: 0.9 });
    gruppe.add(olie.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        sp_hus: p(85, 52),
        sp_driv: p((X_SPIND1 + xT1) / 2, 0, 14),
        sp_loeb: p(X_SPIND1, 0, A),
        sp_endedaeksel: p(6.5, 55),
        sp_flanger: p(X_FL + 60, yFl + S4 / 2),
        sp_drivdaeksel: p(276, 35),
        sp_taet: p(263, 15.5),
        sp_leje: p((xLeje0 + xLeje1) / 2, 22.5),
        sp_laebe: p(306, 12),
        flow: p(X_FL, B1 + 40, -4),
        viskositet: p(90, yKm, -4),
        sp_kamre: p(110, yB + 0.1),
        sp_selvsug: p(26, 18, -4),
      },
      lagObjekter: { tryk: [olie.gruppe] },
      kamera: { position: [1.22, 1.22, 2.05], mål: [0.78, -0.02, 0] },
      opdater(t) {
        const φ = t * 2;
        driv.rotation.x = -φ; // højregevind: kamrene vandrer mod +x, fra sugekammeret til trykkammeret
        for (const g of løbere) g.rotation.x = φ;
        olie.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        sug: { punkt: p(X_FL, B1), retning: new T.Vector3(0, 1, 0), dn: DN },
        tryk: { punkt: p(X_FL, -B1), retning: new T.Vector3(0, -1, 0), dn: DN },
      },
    };
  },
};

// Røgrørskedel (dampkedel med tre træk) Viessmann Vitomax 200-HS, Typ M73A, størrelse 1, tegnet efter Viessmann's
// datablad 5811 534 (8/2011): måltabellen og måltegningen (s. 3), flammerørets og vendekammerets mål (s. 6) og
// studsene og rumfangene (s. 2). Kappens indvendige diameter og længde og vandstanden står ikke i bladet: de er regnet
// ud fra vandindholdet, damprummets rumfang og dampspejlets areal, som så passer sammen inden for en promille.
// Bladet har ikke et snit, så røgrørenes antal og placering, vendekammerets form og dørens vendekammer er antaget.
// x går langs kedlen fra beklædningens forkant (døren og brænderen ved −x), y er højden over gulvet, og kedlens akse
// ligger i y = Y_AKSE, z = 0. Flammerøret ligger til højre set forfra (z > 0). Snittet går lodret gennem flammerørets
// akse (z > Z_FLAMME er skåret væk). Rørene, døren og røggaskassen er skåret gennem den nærmeste rørsøjle (z > Z_RØR),
// og topstudsene gennem deres akse (z > 0), så alle tre træk og studsenes boring kan ses.
import type * as THREE from 'three';
import { drej, materialer, modUret, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (størrelse 1, tilladt driftstryk 10 bar). Mål i mm.
const B_TOP = 1700; // gulv → beklædningens top (b)
const D_BEKL = 1520; // beklædningens bredde (y)
const Y_AKSE = B_TOP - D_BEKL / 2; // kedlens akse over gulvet
const Z_FLAMME = 222; // flammerørets akse til siden for kedlens akse (d)
const Y_FLAMME = 859 - Y_AKSE; // flammerørets akse (e), målt fra kedlens akse
const L_FLAMME = 1350; // flammerørets længde
const R_FLAMME_I = (468 + 486) / 4; // glat flammerør, indvendig (mellem mindste og største)
const L_VENDE = 250; // vendekammerets dybde
const P_SAMLET = 2551; // samlet længde (p)
// Topstudsene fra beklædningens forkant: 225, g, h, k, l, m; n fra den sidste til bagkanten
const X_EL = 225;
const X_WR = X_EL + 235;
const X_WB = X_WR + 300;
const X_D = X_WB + 765;
const X_SIV1 = X_D + 225;
const X_SIV2 = X_SIV1 + 200;
const L_BEKL = X_SIV2 + 165; // beklædningens længde (kæden langs toppen)
const ISO_BAG = 105; // isoleringen bagpå
const Z_AGA = -350; // røggasafgangen til venstre set forfra (v)
const Y_AGA = 1070 - Y_AKSE; // (w)
const R_AGA_I = 152 / 2; // (o)
const Z_SW = 227; // fødevandsstudsen bagpå til højre set forfra (u)
const Y_SW = 1280 - Y_AKSE; // (s)
const KL_RX = 320 / 2; // hovedhullet på toppen, på langs
const KL_RZ = 220 / 2; // og på tværs
const X_RAMME = 581; // fodrammen fra dørens forkant (q)
const L_RAMME = 1320; // (r)
const B_RAMME = 1022; // (f)
const FOD = 120; // fodens bredde og rammens højde
// Studsene ved tilladt driftstryk 10 bar (DN fra bladet; rørets ydre og indre radius og flangens radius efter EN 1092-1 PN 40)
const EL = { ro: 10.7, ri: 8, rf: 47.5 }; // DN 15
const NIV = { ro: 57.2, ri: 51.2, rf: 117.5 }; // DN 100, vandstandsregulator og -begrænser
const DAMP = { ro: 24.2, ri: 20.5, rf: 75 }; // DN 40
const SIV = { ro: 13.5, ri: 10.5, rf: 52.5 }; // DN 20
const DN25 = { ro: 16.9, ri: 13.5, rf: 57.5 }; // fødevand og bundblæsning

// Regnet ud fra rumfangene (vandside i alt, damprum og dampspejl ved midterste vandstand)
const R_I = 620; // kappens radius indvendig
const L_VAND = 1880; // mellem rørpladerne
const Y_VAND = 448; // midterste vandstand over kedlens akse

// Antaget
const VÆG = 10; // kappen
const R_Y = R_I + VÆG;
const R_BEKL = D_BEKL / 2;
const T_PLADE = 20; // rørpladerne
const ISO_FOR = L_BEKL - L_VAND - 2 * T_PLADE - ISO_BAG; // isoleringen foran, så kæden går op
const X_FP = ISO_FOR; // forreste rørplade x_fp … x_fp + T_PLADE
const X_BP = X_FP + T_PLADE + L_VAND; // bageste rørplade
const X_FL0 = X_FP + T_PLADE; // flammerøret begynder ved forreste rørplade
const X_FL1 = X_FL0 + L_FLAMME; // og ender i vendekammeret
const T_VK = 15; // vendekammerets plader
const R_FLAMME_Y = R_FLAMME_I + 12;
const DØR = 190; // døren uden for beklædningen
const X_AGA_ENDE = P_SAMLET - DØR; // røggasafgangens flange (samlet længde går op)
const X_KASSE = X_AGA_ENDE - 71; // røggaskassens bagvæg
const R_RØR = 25.5; // røgrør 51 × 3
const R_RØR_I = 22.5;
const DELING = 76;
const Z_RØR = -110; // den nærmeste rørsøjle (snittet for rør, dør og røggaskasse)
const Y_2 = [-20, 56, 132]; // andet træk
const Y_3 = [228, 304]; // tredje træk
const R_R2 = 130; // kighullet bag vendekammeret (R2)
const R_BNA = 260; // brænderpladen (BNA)
const R_BNA_I = 120; // brænderåbningen (største flammehoved efter bladet passer igennem)
const X_KL = 1170;
const X_ASS = 1900;
const Y_BAKKE = 800; // oversiden af afdækningen (KAB)

export const roegroerskedel: Komponent = {
  id: 'roegroerskedel',
  titel: 'Røgrørskedel',
  beskrivelse: 'Dampkedel med tre træk, skåret op gennem flammerøret: flammen brænder i flammerøret, røggassen vender i vendekammeret bagest, løber frem gennem andet træks røgrør, vender i døren og løber tilbage gennem tredje træks røgrør til røggaskassen. Vandet står uden om flammerøret og rørene, og dampen samles over vandspejlet.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'Vitomax 200-HS, Typ M73A (Datenblatt)',
    udgiver: 'Viessmann (hentet fra den slovakiske forhandler Atria; databladet er ikke fundet på Viessmanns egne sider)',
    udgave: '5811 534, 8/2011',
    url: 'https://atria.sk/user/documents/navody-cenniky/Viesmann/prospekty/vitomax%20200-hs.pdf',
    model: 'Vitomax 200-HS størrelse 1 (den mindste), tilladt driftstryk 10 bar',
    maal: [
      'Samlet længde, kappens bredde og højde og fodrammen (måltabellen)',
      'Flammerørets længde og diameter og vendekammerets dybde (tabellen til brændervalg)',
      'Brænderens, røggasafgangens og fødevandsstudsens placering og røggasafgangens diameter',
      'Topstudsenes placering langs kedlen og studsenes størrelse ved det valgte tryk',
      'Hovedhullets størrelse; den mindste størrelse har ikke mandehul',
      'Kappens indvendige diameter og længde og den midterste vandstand er regnet ud fra bladets vandindhold, damprum og dampspejl',
    ],
    antaget: [
      'Bladet har ikke et snit: røgrørenes antal, størrelse og placering, vendekammerets form og dørens vendekammer er tegnet efter den almindelige opbygning af en trækskedel og passer med dørens og røggaskassens placering på måltegningen',
      'Pladetykkelserne, isoleringen, brænderpladen og dørens dybde er antaget; dørens og røggaskassens dybde er valgt, så den samlede længde passer',
      'Armaturstokken, vandstandsglassene og de små studse på siden er ikke vist, og der er ingen ventiler på studsene',
      'Snittet går gennem flammerørets akse; rørene, døren og røggaskassen er skåret gennem den nærmeste rørsøjle og topstudsene gennem deres akse',
    ],
    stykliste: 'Måltegningens forklaring (studse og åbninger) og leveringsomfanget',
  },
  dele: [
    { navn: 'Kappe med rørplader', label: 'rk_kappe' },
    { navn: 'Flammerør (første træk)', label: 'rk_flamme' },
    { navn: 'Vendekammer med kighul', label: 'rk_vende' },
    { navn: 'Røgrør (andet og tredje træk)', label: 'rk_roer' },
    { navn: 'Kedeldør med forreste vendekammer', label: 'rk_doer' },
    { navn: 'Brænderplade', label: 'rk_braender' },
    { navn: 'Røggaskasse med afgang', label: 'rk_aga' },
    { navn: 'Isolering med beklædning og afdækning', label: 'rk_iso' },
    { navn: 'Dampstuds', label: 'rk_dampstuds' },
    { navn: 'Sikkerhedsventilstudse', label: 'rk_siv' },
    { navn: 'Studse til vandstandsregulator og begrænser', label: 'rk_niveau' },
    { navn: 'Hovedhul', label: 'rk_hovedhul' },
    { navn: 'Fødevandsstuds', label: 'rk_foede' },
    { navn: 'Bundblæsning', label: 'rk_bund' },
    { navn: 'Udluftningsstuds', label: 'rk_luft' },
    { navn: 'Fodramme med sadler', label: 'rk_fod' },
  ],
  labels: [
    { id: 'rk_kappe', lag: 'dele', gruppe: 'Kedel', navn: 'Kappe', def: 'Kappen og de to rørplader er kedlens trykbeholder. Den er fyldt med vand op til vandstanden, og over vandet er damprummet.' },
    { id: 'rk_flamme', lag: 'dele', gruppe: 'Kedel', navn: 'Flammerør', def: 'Brænderen fyrer ind i flammerøret, som er første træk. Det ligger lavt og til siden i kappen og er helt omgivet af vand, så det køles.' },
    { id: 'rk_vende', lag: 'dele', gruppe: 'Kedel', navn: 'Vendekammer', def: 'Bagest vender røggassen i et kammer, der er omgivet af vand, og går ind i andet træks rør. Gennem kighullet bagpå kan flammen ses.' },
    { id: 'rk_roer', lag: 'dele', gruppe: 'Kedel', navn: 'Røgrør', def: 'Andet træk går frem mod døren og tredje træk tilbage mod røggaskassen. Vandet står uden om rørene.' },
    { id: 'rk_doer', lag: 'dele', gruppe: 'Kedel', navn: 'Kedeldør', def: 'Døren er det forreste vendekammer: her vender røggassen fra andet til tredje træk. Når døren åbnes, kan rørene renses.' },
    { id: 'rk_braender', lag: 'dele', gruppe: 'Kedel', navn: 'Brænderplade', def: 'Brænderen spændes på pladen. Åbningen ind til flammerøret er foret med ildfast materiale.' },
    { id: 'rk_aga', lag: 'dele', gruppe: 'Kedel', navn: 'Røggaskasse', def: 'Kassen bagpå samler røggassen fra tredje træk og sender den videre til skorstenen.' },
    { id: 'rk_iso', lag: 'dele', gruppe: 'Kedel', navn: 'Isolering', def: 'Isoleringen og pladebeklædningen holder varmen inde og beskytter mod forbrænding. Studsene samles under afdækningen på toppen.' },
    { id: 'rk_dampstuds', lag: 'dele', gruppe: 'Studse og fodramme', navn: 'Dampstuds', def: 'Dampen tages ud foroven, langt over vandspejlet, så der følger så lidt vand med som muligt.' },
    { id: 'rk_siv', lag: 'dele', gruppe: 'Studse og fodramme', navn: 'Sikkerhedsventilstudse', def: 'Sikkerhedsventilerne åbner, hvis trykket bliver højere end kedlens tilladte driftstryk.' },
    { id: 'rk_niveau', lag: 'dele', gruppe: 'Studse og fodramme', navn: 'Niveaustudse', def: 'Vandstandsregulatoren starter og stopper fødevandspumpen. Vandstandsbegrænseren slukker brænderen, hvis vandet bliver for lavt.' },
    { id: 'rk_hovedhul', lag: 'dele', gruppe: 'Studse og fodramme', navn: 'Hovedhul', def: 'Gennem hovedhullet kan vandsiden efterses for kedelsten og tæring.' },
    { id: 'rk_foede', lag: 'dele', gruppe: 'Studse og fodramme', navn: 'Fødevandsstuds', def: 'Fødevandspumpen sender vand ind bagpå under vandstanden.' },
    { id: 'rk_bund', lag: 'dele', gruppe: 'Studse og fodramme', navn: 'Bundblæsning', def: 'Slam, der samler sig forneden, blæses ud gennem bundventilen.' },
    { id: 'rk_luft', lag: 'dele', gruppe: 'Studse og fodramme', navn: 'Udluftning', def: 'Gennem udluftningen slipper luften ud, når kedlen fyldes og startes.' },
    { id: 'rk_fod', lag: 'dele', gruppe: 'Studse og fodramme', navn: 'Fodramme', def: 'Kedlen ligger i to sadler på en ramme, der står på fundamentet.' },
    { id: 'rk_gas', lag: 'tryk', navn: 'Røggas', def: 'Røggassen går tre gange gennem kedlen: bagud i flammerøret, frem gennem andet træk og bagud igen gennem tredje træk. For hvert træk har den afgivet mere varme til vandet.' },
    { id: 'rk_vand', lag: 'tryk', navn: 'Vand og damp', def: 'Fødevandspumpen holder vandstanden mellem to niveauer. Vandet koger på flammerøret og rørene, og dampen samles over vandspejlet og går ud gennem dampstudsen.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 1000; // 1 enhed = 1 m
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snitA = [new T.Plane(new T.Vector3(0, 0, -1), mm(Z_FLAMME))];
    const snitB = [new T.Plane(new T.Vector3(0, 0, -1), mm(Z_RØR))];
    const snitC = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snitA, z: snitA });
    const mB = materialer(T, { x: snitB, z: snitB });
    const mC = materialer(T, { x: snitC, z: snitC });
    const stål = m.staalSnit;
    const isolering = m.plast.clone();
    isolering.color.setHex(0xd8cfa8);
    const bekl = m.alu;
    const mørk = m.plast.clone();
    mørk.color.setHex(0x2b2f34); // afdækningen er mørk som på fotoet

    const gruppe = new T.Group();
    const G = new T.Group(); // alt herunder er målt fra kedlens akse
    G.position.y = mm(Y_AKSE);
    gruppe.add(G);

    // Drejet del om en akse langs x gennem (y, z): profilet er [radius, x]
    const langsX = (profil: [number, number][], mat: THREE.Material, y = 0, z = 0, segmenter = 64) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2; // lokal z → x
      g.position.set(0, mm(y), mm(z));
      g.add(drej(T, mmP(profil), mat, { segmenter }));
      G.add(g);
    };
    // Lodret drejet del på toppen (eller i bunden) ved x: profilet er [radius, højde over (under) aksen]
    const lodret = (x: number, profil: [number, number][], mat: THREE.Material, ned = false, skalaX = 1) => {
      const g = new T.Group();
      g.rotation.x = ned ? Math.PI / 2 : -Math.PI / 2; // lokal z → op (ned)
      g.position.x = mm(x);
      g.scale.x = skalaX;
      g.add(drej(T, mmP(profil), mat, { segmenter: 40 }));
      G.add(g);
    };
    // Former i et snit på tværs (z, y), trukket langs x fra x0 til x1
    const V = (z: number, y: number) => new T.Vector2(mm(-z), mm(y));
    const polyForm = (pkt: [number, number][]) => new T.Shape(pkt.map(([z, y]) => V(z, y)));
    const polyHul = (pkt: [number, number][]) => new T.Path(pkt.map(([z, y]) => V(z, y)));
    const hul = (z: number, y: number, r: number) => new T.Path().absarc(mm(-z), mm(y), mm(r), 0, 2 * Math.PI, false);
    const skive = (r: number) => new T.Shape().absarc(0, 0, mm(r), 0, 2 * Math.PI, false);
    const opX = (f: THREE.Shape, x0: number, x1: number, mat: THREE.Material) => {
      const geo = new T.ExtrudeGeometry(modUret(T, f, 48), { depth: mm(x1 - x0), bevelEnabled: false, curveSegments: 48 });
      const me = new T.Mesh(geo, mat);
      me.rotation.y = Math.PI / 2; // formens (u, v) → (−z, y), dybden → x
      me.position.x = mm(x0);
      G.add(me);
    };
    const bue = (zc: number, yc: number, r: number, a0: number, a1: number, n = 24) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const a = a0 + ((a1 - a0) * i) / n;
        return [zc + r * Math.cos(a), yc + r * Math.sin(a)] as [number, number];
      });
    const grad = Math.PI / 180;

    // Røgrørenes placering: søjler fra den nærmeste rørsøjle og bagud, inden for kappen
    const søjle = (k: number) => Z_RØR - k * DELING;
    const inden = (z: number, y: number) => Math.hypot(z, y) <= R_I - R_RØR - 45;
    const træk2: [number, number][] = Y_2.flatMap((y) => [0, 1, 2, 3, 4].map((k) => [søjle(k), y] as [number, number]));
    const træk3: [number, number][] = Y_3.flatMap((y) => [0, 1, 2, 3, 4, 5].map((k) => [søjle(k), y] as [number, number]).filter(([z]) => inden(z, y)));

    // Kappen, isoleringen og beklædningen: ringe langs x med en åbning under hver top- og bundstuds, på den halvdel
    // af studsen, der står tilbage (z < 0), og en millimeter forbi snittet, så studsens snitflade ikke flimrer mod
    // ringens. Åbningerne er firkantede (studsens bredde på langs og på tværs); hjørnerne ved siden af den runde studs
    // ligger skjult under afdækningen på toppen.
    const vinduer = [
      { x: X_EL, rx: EL.ro, rz: EL.ro, op: true },
      { x: X_WR, rx: NIV.ro, rz: NIV.ro, op: true },
      { x: X_WB, rx: NIV.ro, rz: NIV.ro, op: true },
      { x: X_KL, rx: (KL_RX * 125) / KL_RZ, rz: 125, op: true },
      { x: X_D, rx: DAMP.ro, rz: DAMP.ro, op: true },
      { x: X_SIV1, rx: SIV.ro, rz: SIV.ro, op: true },
      { x: X_SIV2, rx: SIV.ro, rz: SIV.ro, op: true },
      { x: X_ASS, rx: DN25.ro, rz: DN25.ro, op: false },
    ];
    // Ring fra r0 til r1; uden for vinklerne fra..til (i formens plan, hvor (u, v) = (−z, y))
    const ringForm = (r0: number, r1: number, fra?: number, til?: number) => {
      if (fra === undefined || til === undefined) {
        const f = skive(r1);
        f.holes.push(new T.Path().absarc(0, 0, mm(r0), 0, 2 * Math.PI, true));
        return f;
      }
      const n = 120;
      const l = 2 * Math.PI - (til - fra);
      const yd = Array.from({ length: n + 1 }, (_, i) => til + (l * i) / n);
      return new T.Shape([...yd.map((a) => new T.Vector2(mm(r1 * Math.cos(a)), mm(r1 * Math.sin(a)))), ...yd.reverse().map((a) => new T.Vector2(mm(r0 * Math.cos(a)), mm(r0 * Math.sin(a))))]);
    };
    const ringMedÅbninger = (r0: number, r1: number, x0: number, x1: number, mat: THREE.Material) => {
      const xs = [x0, x1, ...vinduer.flatMap((v) => [v.x - v.rx, v.x + v.rx])].sort((a, b) => a - b);
      for (let i = 0; i < xs.length - 1; i++) {
        const [a, b] = [xs[i], xs[i + 1]];
        const v = vinduer.find((w) => w.x - w.rx <= a && b <= w.x + w.rx);
        // Formens u = −z: åbningen fra z = −rz til z = +1 er u fra −1 til rz, dvs. vinklerne omkring lodret
        const d = v ? Math.asin(v.rz / r0) : 0;
        const e = Math.asin(1 / r0);
        const f = !v ? ringForm(r0, r1) : v.op ? ringForm(r0, r1, Math.PI / 2 - d, Math.PI / 2 + e) : ringForm(r0, r1, -Math.PI / 2 - e, -Math.PI / 2 + d);
        opX(f, a, b, mat);
      }
    };
    ringMedÅbninger(R_I, R_Y, X_FP, X_BP + T_PLADE, stål);
    // Rørpladerne
    const forPlade = skive(R_I);
    forPlade.holes.push(hul(Z_FLAMME, Y_FLAMME, R_FLAMME_I), ...[...træk2, ...træk3].map(([z, y]) => hul(z, y, R_RØR)));
    opX(forPlade, X_FP, X_FP + T_PLADE, stål);
    const bagPlade = skive(R_I);
    bagPlade.holes.push(hul(Z_FLAMME, Y_FLAMME, R_R2), hul(Z_SW, Y_SW, DN25.ro), ...træk3.map(([z, y]) => hul(z, y, R_RØR)));
    opX(bagPlade, X_BP, X_BP + T_PLADE, stål);

    // Flammerøret og vendekammeret
    langsX([[R_FLAMME_I, X_FL0], [R_FLAMME_Y, X_FL0], [R_FLAMME_Y, X_FL1], [R_FLAMME_I, X_FL1]], stål, Y_FLAMME, Z_FLAMME);
    // Kammerets omrids på tværs: en bue om flammerøret og et hjørne om andet træks rør, forbundet forneden
    // (hjørnernes midtpunkt ligger fast, så væggen er lige tyk hele vejen rundt)
    const kammer = (r: number, top: number, bund: number, hj: number): [number, number][] => {
      const aTop = Math.PI - Math.asin((top - Y_FLAMME) / r); // hvor buen når toppens højde, ovre på venstre side
      return [
        ...bue(Z_FLAMME, Y_FLAMME, r, -100 * grad, aTop),
        ...bue(-430, top - hj, hj, Math.PI / 2, Math.PI, 8),
        ...bue(-430, bund + hj, hj, Math.PI, 1.5 * Math.PI, 8),
      ];
    };
    const R_VK = R_FLAMME_Y + 20; // kammerets hulrum går tyve uden om flammerøret
    const top2 = Y_2[2] + R_RØR + 15;
    const bund2 = Y_2[0] - R_RØR - 30;
    const kHul = kammer(R_VK, top2, bund2, 40);
    const kYder = kammer(R_VK + T_VK, top2 + T_VK, bund2 - T_VK, 40 + T_VK);
    const x0VK = X_FL1 - T_VK;
    const x1VK = X_FL1 + L_VENDE + T_VK;
    const kVæg = polyForm(kYder);
    kVæg.holes.push(polyHul(kHul));
    opX(kVæg, x0VK, x1VK, stål);
    const kFor = polyForm(kHul);
    kFor.holes.push(hul(Z_FLAMME, Y_FLAMME, R_FLAMME_Y), ...træk2.map(([z, y]) => hul(z, y, R_RØR)));
    opX(kFor, x0VK, X_FL1, stål);
    const kBag = polyForm(kHul);
    kBag.holes.push(hul(Z_FLAMME, Y_FLAMME, R_R2));
    opX(kBag, X_FL1 + L_VENDE, x1VK, stål);
    // Kighullet (R2) gennem vandet bag kammeret og dækslet med skueglas bagpå
    langsX([[R_R2 - 10, X_FL1 + L_VENDE], [R_R2, X_FL1 + L_VENDE], [R_R2, L_BEKL], [R_R2 - 10, L_BEKL]], stål, Y_FLAMME, Z_FLAMME);
    langsX([[0, L_BEKL], [R_R2 + 40, L_BEKL], [R_R2 + 40, L_BEKL + 20], [30, L_BEKL + 20], [30, L_BEKL + 45], [0, L_BEKL + 45]], stål, Y_FLAMME, Z_FLAMME);

    // Røgrørene: andet træk fra vendekammeret frem til forreste rørplade, tredje træk hele vejen
    const rør = (z: number, y: number, x0: number, x1: number) => langsX([[R_RØR_I, x0], [R_RØR, x0], [R_RØR, x1], [R_RØR_I, x1]], mB.staalSnit, y, z, 24);
    for (const [z, y] of træk2) rør(z, y, X_FP, X_FL1);
    for (const [z, y] of træk3) rør(z, y, X_FP, X_BP + T_PLADE);

    // Brænderpladen og den ildfaste åbning ind til flammerøret
    langsX([[R_BNA_I, -50], [R_BNA, -50], [R_BNA, -25], [R_BNA_I, -25]], stål, Y_FLAMME, Z_FLAMME);
    langsX([[R_BNA_I, -25], [R_BNA, -25], [R_BNA, X_FP], [R_FLAMME_I, X_FP]], m.keramik, Y_FLAMME, Z_FLAMME);

    // Døren: et rektangel om rørenderne med en bue uden om brænderpladen, foret med ildfast materiale
    const dørForm = (zV: number, zH: number, yU: number, yO: number, r: number): [number, number][] => {
      const yBueTop = Y_FLAMME + Math.sqrt(r * r - (Z_FLAMME - zH) ** 2);
      const zBueBund = Z_FLAMME - Math.sqrt(r * r - (yU - Y_FLAMME) ** 2);
      const a0 = Math.atan2(yU - Y_FLAMME, zBueBund - Z_FLAMME) + 2 * Math.PI;
      const a1 = Math.atan2(yBueTop - Y_FLAMME, zH - Z_FLAMME);
      return [[zV, yU], ...bue(Z_FLAMME, Y_FLAMME, r, a0, a1, 16), [zH, yO], [zV, yO]];
    };
    const dYder = dørForm(-575, -20, -105, 390, R_BNA + 10);
    const dHul = dørForm(-550, -45, -80, 365, R_BNA + 35);
    const dVæg = polyForm(dYder);
    dVæg.holes.push(polyHul(dHul));
    opX(dVæg, -DØR + 25, X_FP, mB.staalSnit);
    opX(polyForm(dYder), -DØR, -DØR + 25, mB.staalSnit);
    opX(polyForm(dHul), -DØR + 25, -DØR + 65, mB.keramik);

    // Røggaskassen bagpå over tredje træks rør, med afgangen bagud
    const aYder: [number, number][] = [[-550, 18], [-60, 18], [-60, 362], [-550, 362]];
    const aHul: [number, number][] = [[-538, 30], [-72, 30], [-72, 350], [-538, 350]];
    const aVæg = polyForm(aYder);
    aVæg.holes.push(polyHul(aHul));
    opX(aVæg, X_BP + T_PLADE, X_KASSE - 12, mB.staalSnit);
    const aBag = polyForm(aYder);
    aBag.holes.push(hul(Z_AGA, Y_AGA, R_AGA_I));
    opX(aBag, X_KASSE - 12, X_KASSE, mB.staalSnit);
    langsX([[R_AGA_I, X_KASSE], [R_AGA_I + 8, X_KASSE], [R_AGA_I + 8, X_AGA_ENDE - 15], [R_AGA_I + 64, X_AGA_ENDE - 15], [R_AGA_I + 64, X_AGA_ENDE], [R_AGA_I, X_AGA_ENDE]], mB.staalSnit, Y_AGA, Z_AGA);

    // Isoleringen og beklædningen: rundt om kappen og som skiver foran og bagpå
    ringMedÅbninger(R_Y, R_BEKL - 3, X_FP, X_BP + T_PLADE, isolering);
    ringMedÅbninger(R_BEKL - 3, R_BEKL, 0, L_BEKL, bekl);
    const forSkive = () => {
      const f = skive(R_BEKL - 3);
      f.holes.push(polyHul(dYder), hul(Z_FLAMME, Y_FLAMME, R_BNA));
      return f;
    };
    opX(forSkive(), 0, 3, bekl);
    opX(forSkive(), 3, X_FP, isolering);
    const bagSkive = () => {
      const f = skive(R_BEKL - 3);
      f.holes.push(polyHul(aYder), hul(Z_FLAMME, Y_FLAMME, R_R2), hul(Z_SW, Y_SW, DN25.ro));
      return f;
    };
    opX(bagSkive(), X_BP + T_PLADE, L_BEKL - 3, isolering);
    opX(bagSkive(), L_BEKL - 3, L_BEKL, bekl);
    // Afdækningen på toppen (KAB): en hul kasse af plade over studsene. Topladen har et hul til den halvdel af hver
    // studs, der står tilbage efter snittet (z < 0); resten af pladen er ikke skåret og dækker den bortskårne halvdel.
    const T_KAB = 3;
    const B_KAB = 250; // halv bredde
    const yBakke = Math.sqrt((R_BEKL + 1) ** 2 - B_KAB ** 2);
    const aBakke = Math.atan2(yBakke, B_KAB);
    const X_KAB0 = 140;
    const X_KAB1 = X_BP;
    const endePlade = () => polyForm([[-B_KAB, Y_BAKKE - T_KAB], [B_KAB, Y_BAKKE - T_KAB], ...bue(0, 0, R_BEKL + 1, aBakke, Math.PI - aBakke, 16)]);
    opX(endePlade(), X_KAB0, X_KAB0 + T_KAB, mørk);
    opX(endePlade(), X_KAB1 - T_KAB, X_KAB1, mørk);
    opX(polyForm([[-B_KAB, yBakke], [-B_KAB + T_KAB, Math.sqrt((R_BEKL + 1) ** 2 - (B_KAB - T_KAB) ** 2)], [-B_KAB + T_KAB, Y_BAKKE - T_KAB], [-B_KAB, Y_BAKKE - T_KAB]]), X_KAB0 + T_KAB, X_KAB1 - T_KAB, mørk);
    // Topladen ligger vandret og er trukket op langs y: formens (s, t) = (x, −z)
    const top = new T.Shape([new T.Vector2(mm(X_KAB0), mm(-B_KAB)), new T.Vector2(mm(X_KAB1), mm(-B_KAB)), new T.Vector2(mm(X_KAB1), mm(B_KAB)), new T.Vector2(mm(X_KAB0), mm(B_KAB))]);
    for (const v of vinduer.filter((w) => w.op)) {
      const pkt = [new T.Vector2(mm(v.x + v.rx), mm(-1)), ...Array.from({ length: 25 }, (_, i) => {
        const a = (Math.PI * i) / 24;
        return new T.Vector2(mm(v.x + v.rx * Math.cos(a)), mm(v.rz * Math.sin(a)));
      }), new T.Vector2(mm(v.x - v.rx), mm(-1))];
      top.holes.push(new T.Path(pkt));
    }
    const topGeo = new T.ExtrudeGeometry(modUret(T, top, 24), { depth: mm(T_KAB), bevelEnabled: false });
    const topPlade = new T.Mesh(topGeo, mørk);
    topPlade.rotation.x = -Math.PI / 2; // dybden → y, formens t → −z
    topPlade.position.y = mm(Y_BAKKE - T_KAB);
    G.add(topPlade);

    // Fodrammen: to sadler og den bageste skinne (den forreste er i den bortskårne halvdel)
    const xRamme = X_RAMME - DØR;
    const yGulv = -Y_AKSE;
    const ySadel = -Math.sqrt((R_BEKL + 1) ** 2 - (B_RAMME / 2) ** 2);
    const aSadel = Math.atan2(ySadel, B_RAMME / 2);
    const sadel: [number, number][] = [[-B_RAMME / 2, yGulv + FOD], [B_RAMME / 2, yGulv + FOD], ...bue(0, 0, R_BEKL + 1, aSadel, -Math.PI - aSadel, 16)];
    for (const x of [xRamme, xRamme + L_RAMME - FOD]) opX(polyForm(sadel), x, x + FOD, stål);
    opX(polyForm([[-B_RAMME / 2, yGulv], [-B_RAMME / 2 + FOD, yGulv], [-B_RAMME / 2 + FOD, yGulv + FOD], [-B_RAMME / 2, yGulv + FOD]]), xRamme, xRamme + L_RAMME, stål);

    // Studsene på toppen og i bunden (skåret gennem aksen) og fødevandsstudsen bagpå
    const studsProfil = (s: { ro: number; ri: number; rf: number }, top: number): [number, number][] => {
      const h0 = Math.sqrt(R_I * R_I - s.ro * s.ro) - 8;
      return [[s.ri, h0], [s.ro, h0], [s.ro, top - 18], [s.rf, top - 18], [s.rf, top], [s.ri, top]];
    };
    lodret(X_EL, studsProfil(EL, 860), mC.staalSnit);
    lodret(X_WR, studsProfil(NIV, 860), mC.staalSnit);
    lodret(X_WB, studsProfil(NIV, 860), mC.staalSnit);
    lodret(X_D, studsProfil(DAMP, 860), mC.staalSnit);
    lodret(X_SIV1, studsProfil(SIV, 860), mC.staalSnit);
    lodret(X_SIV2, studsProfil(SIV, 860), mC.staalSnit);
    lodret(X_ASS, studsProfil(DN25, 880), mC.staalSnit, true);
    // Hovedhullet: ovalt (drejet rundt og strakt på langs) med dæksel
    const hk = Math.sqrt(R_I * R_I - 125 * 125) - 8;
    lodret(X_KL, [[KL_RZ, hk], [125, hk], [125, 822], [KL_RZ, 822]], mC.staalSnit, false, KL_RX / KL_RZ);
    lodret(X_KL, [[0, 822], [150, 822], [150, 842], [0, 842]], mC.staalSnit, false, KL_RX / KL_RZ);
    langsX([[DN25.ri, X_BP - 30], [DN25.ro, X_BP - 30], [DN25.ro, L_BEKL + 57], [DN25.rf, L_BEKL + 57], [DN25.rf, L_BEKL + 75], [DN25.ri, L_BEKL + 75]], stål, Y_SW, Z_SW);

    // Vandspejlet (midterste vandstand)
    const vandMat = new T.MeshStandardMaterial({ color: TRYKFARVER.lav, transparent: true, opacity: 0.28, depthWrite: false, side: T.DoubleSide, clippingPlanes: snitA });
    const bVand = 2 * Math.sqrt(R_I * R_I - Y_VAND * Y_VAND);
    const vandflade = new T.Mesh(new T.PlaneGeometry(mm(L_VAND), mm(bVand)), vandMat);
    vandflade.rotation.x = -Math.PI / 2;
    vandflade.position.set(mm(X_FP + T_PLADE + L_VAND / 2), mm(Y_VAND), 0);
    G.add(vandflade);

    // Røggassen: ind gennem brænderpladen, bagud i flammerøret, vender i vendekammeret, frem i andet træk, vender i
    // døren, bagud i tredje træk og ud gennem røggaskassen. Båndet ligger lige foran snittet i hvert træk.
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const zF = Z_FLAMME + 6;
    const zR = Z_RØR + 6;
    const xV = X_FL1 + L_VENDE / 2;
    const gas = strømbånd(T, [P([
      [-450, Y_FLAMME, zF], [-60, Y_FLAMME, zF], [600, Y_FLAMME, zF], [X_FL1 - 100, Y_FLAMME, zF],
      [xV, Y_FLAMME + 60, 160], [xV + 20, 40, 0], [xV - 30, Y_2[1], zR], [X_FL1 - 150, Y_2[1], zR],
      [600, Y_2[1], zR], [X_FP + 20, Y_2[1], zR], [-60, Y_2[1] + 24, zR], [-100, (Y_2[1] + Y_3[0]) / 2, zR],
      [-60, Y_3[0] - 18, zR], [X_FP + 20, Y_3[0], zR], [1000, Y_3[0], zR], [X_BP, Y_3[0], zR],
      [X_BP + 110, Y_3[0], zR], [X_BP + 160, 200, -200], [X_BP + 210, Y_AGA + 10, Z_AGA + 30], [X_KASSE - 30, Y_AGA, Z_AGA + 6],
      [X_AGA_ENDE, Y_AGA, Z_AGA + 6], [X_AGA_ENDE + 350, Y_AGA, Z_AGA + 6],
    ])], { start: TRYKFARVER.høj, midt: 0xd08c40, slut: 0x8a6f5a, radius: mm(13), fart: 0.3, antal: 26, opacitet: 0.9 });
    // Vand og damp: fødevandet ind bagpå under vandstanden, dampen op over vandspejlet og ud gennem dampstudsen
    const vand = strømbånd(T, [P([
      [L_BEKL + 400, Y_SW, Z_SW + 6], [L_BEKL + 75, Y_SW, Z_SW + 6], [X_BP - 30, Y_SW, Z_SW + 6], [X_BP - 200, Y_SW - 20, 205],
      [X_D + 120, Y_VAND - 60, 200], [X_D + 60, Y_VAND + 40, 195], [X_D + 20, 560, 120], [X_D, 605, 12], [X_D, 700, 6], [X_D, 1100, 6],
    ])], { start: TRYKFARVER.lav, slut: 0xe8eef4, midtVed: 0.6, radius: mm(10), fart: 0.3, antal: 14, opacitet: 0.9 });
    G.add(gas.gruppe, vand.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y + Y_AKSE), mm(z));
    const yKappe = (r: number) => Math.sqrt(r * r - Z_FLAMME * Z_FLAMME);
    return {
      gruppe,
      ankre: {
        rk_kappe: p(700, yKappe(R_I + VÆG / 2), Z_FLAMME),
        rk_flamme: p(800, Y_FLAMME + R_FLAMME_I + 6, Z_FLAMME),
        rk_vende: p(xV, Y_FLAMME + R_VK + T_VK / 2, Z_FLAMME),
        rk_roer: p(1000, Y_3[0] + (R_RØR + R_RØR_I) / 2, Z_RØR),
        rk_doer: p(-DØR + 12, 150, Z_RØR),
        rk_braender: p(-37, Y_FLAMME + (R_BNA + R_BNA_I) / 2, Z_FLAMME),
        rk_aga: p(X_KASSE - 6, 250, Z_RØR),
        rk_iso: p(450, yKappe((R_Y + R_BEKL) / 2), Z_FLAMME),
        rk_dampstuds: p(X_D + (DAMP.ro + DAMP.rf) / 2, 851, 0),
        rk_siv: p(X_SIV1 + (SIV.ro + SIV.rf) / 2, 851, 0),
        rk_niveau: p(X_WR + (NIV.ro + NIV.rf) / 2, 851, 0),
        rk_hovedhul: p(X_KL + 100, 832, 0),
        rk_foede: p(L_BEKL + 66, Y_SW + (DN25.ro + DN25.rf) / 2, Z_FLAMME),
        rk_bund: p(X_ASS + (DN25.ro + DN25.rf) / 2, -871, 0),
        rk_luft: p(X_EL + (EL.ro + EL.rf) / 2, 851, 0),
        rk_fod: p(xRamme + FOD / 2, (yGulv + FOD - yKappe(R_BEKL + 1)) / 2, Z_FLAMME),
        rk_gas: p(800, Y_FLAMME, zF),
        rk_vand: p(X_D + 120, Y_VAND, 100),
      },
      lagObjekter: { tryk: [gas.gruppe, vand.gruppe, vandflade] },
      kamera: { position: [-0.9, 3.3, 3.9], mål: [1.1, 0.8, -0.1] },
      opdater(t) {
        gas.opdater(t);
        vand.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(L_BEKL + 75, Y_SW, Z_SW), retning: new T.Vector3(1, 0, 0), dn: 25 },
        ud: { punkt: p(X_D, 860, 0), retning: new T.Vector3(0, 1, 0), dn: 40 },
        roeggas: { punkt: p(X_AGA_ENDE, Y_AGA, Z_AGA), retning: new T.Vector3(1, 0, 0), dn: 150 },
      },
    };
  },
};

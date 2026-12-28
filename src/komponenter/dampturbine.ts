// Dampturbine med ét Curtis-trin (to rækker løbeskovle og vendeskovle imellem), tegnet efter Elliotts snittegning af en
// typisk et-trins YR-turbine (figur 1 i Cerce og Patel, "Selecting Steam Turbines for Pump Drives", Pump Users Symposium
// 2003) og Elliotts brochure om YR-turbinerne (tabellen over rammerne). Snittegningen har ingen målestok. Den er skaleret,
// så skovlenes delediameter bliver DYR-rammens 460 mm (brochuren); alle andre mål er aflæst på snittegningen i pixel
// (gengivet ved 330 dpi) og ganget med samme faktor K. Det, snittegningen ikke viser, er antaget og står i kilde.antaget.
// Akslen ligger langs x (koblingsenden til venstre, regulatoren til højre), y er op, og forsiden (z > 0) er skåret væk.
import type * as THREE from 'three';
import { drej, kugleleje, materialer, modUret, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra Elliotts brochure (tabellen "General Specifications", DYR)
const D_DELE = 460; // hjulets delediameter, 18 tommer
// Omdrejningstal 6675 o/min, indløb tre eller fire tommer, afgang otte tommer, op til 1044 kW (står kun i teksterne)
// Aflæst på snittegningen: skovlenes delediameter er 466 pixel (række et 472, række to 464), akslens midte ved y = 413
const K = D_DELE / 466; // mm pr. pixel
const X0 = 485; // pixel: midt mellem de to løbehjul (x = 0)
const Y0 = 413; // pixel: akslens midte
const X = (px: number) => (px - X0) * K;
const R = (py: number) => Math.abs(Y0 - py) * K;
const Yv = (py: number) => (Y0 - py) * K;

// Flanger efter ASME B16.5 (antaget klasse ud fra trykket i brochuren)
const UDSTOD = { rør: 219.1 / 2, ind: 202.7 / 2, D: 343, k: 298.5, huller: 8, d: 22.2, t: 28.4 }; // otte tommer, klasse 150
const INDLOB = { rør: 88.9 / 2, ind: 73.7 / 2, D: 209.6, k: 168.3, huller: 8, d: 22.2, t: 31.8 }; // tre tommer, klasse 600
// Antaget
const ANTAL_1 = 150; // løbeskovle i række et
const ANTAL_2 = 144; // løbeskovle i række to
const TILGANG = (40 * Math.PI) / 180; // dyseringens og vendeskovlenes bue (partiel tilgang), set fra bunden og bagud
const T_VAEG = 12; // husets godstykkelse (pixel)
const OMEGA = 1.6; // rad/s i afspilningen

export const dampturbine: Komponent = {
  id: 'dampturbine',
  titel: 'Dampturbine',
  beskrivelse: 'Et-trins dampturbine til at trække en pumpe eller en blæser, skåret op. Dampen kommer gennem reguleringsventilen til dysekammeret, får stor fart i dyserne og afgiver sin energi til to rækker løbeskovle med vendeskovle imellem (et Curtis-trin). Regulatoren holder omdrejningstallet, og overhastighedsudløseren lukker dampen, hvis turbinen løber løbsk.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'YR Steam Turbines, Single-Stage Steam Turbines',
    udgiver: 'Elliott Group',
    udgave: 'Brochure, tabellen over rammerne',
    url: 'https://www.elliott-turbo.com/Files/Admin/company-literature-steam-turbines/yr-steam-turbines.pdf',
    model: 'Elliott YR, ramme DYR (et Curtis-trin, skovlenes delediameter atten tommer)',
    maal: [
      'Skovlenes delediameter, omdrejningstal, damptryk og -temperatur, indløbets og afgangens størrelse og effektområdet for rammen (brochurens tabel)',
      'Alle øvrige mål er aflæst på snittegningen og skaleret efter delediameteren: akslen, løbehjulene og skovlenes højde, dyseringen, vendeskovlene, huset, kulringspakningerne, lejerne og lejehusene, lejebukken, støttepladen, dampkassen og regulatoren',
      'Delene og deres plads: snittegningens positioner (figur et i symposieartiklen)',
      'Flangerne efter ASME B16.5',
    ],
    antaget: [
      'Snittegningen er en typisk YR-turbine uden målestok; at den viser en DYR, og at alle mål kan skaleres efter delediameteren, er antaget',
      'Husets form uden for snittet: dækslet er tegnet rundt om akslen, og den nederste del af huset, dampkassen og lejebukken er tegnet som deres snit trukket ud bagud',
      'Indløbet og afgangen er lagt på bagsiden, fordi snittet ikke viser dem; flangeklasserne er valgt ud fra trykket',
      'Antallet af skovle, skovlenes profil, dyseringens og vendeskovlenes bue og antallet af dyser',
      'Kulringenes antal følger snittegningen; fjedrene om ringene og lejehusenes kølevandskanaler er ikke tegnet',
      'Rørenes godstykkelse, styrelejets størrelse og lejeforingernes opbygning',
      'Regulatorens hus, stængerne og overhastighedsudløserens form',
    ],
    stykliste: 'Positionerne på Elliotts snittegning af en typisk et-trins turbine (figur et i symposieartiklen)',
    bilag: [
      {
        titel: 'Selecting Steam Turbines for Pump Drives',
        udgiver: 'Cerce (Elliott Company) og Patel, Proceedings of the Twentieth International Pump Users Symposium (kopi hos 911metallurgist)',
        udgave: '2003, s. 107–115',
        url: 'https://911metallurgist.com/wp-content/uploads/2016/01/Selecting-Steam-Turbines-for-Pump-Drives.pdf',
        brugtTil: 'Snittegningen af en typisk et-trins YR-turbine med alle positioner, dampkassen med regulerings- og hurtiglukkeventil og beskrivelsen af Curtis-trinnet',
      },
    ],
  },
  dele: [
    { navn: 'Rotoraksel', label: 'dt_aksel' },
    { navn: 'Løbehjul med skovle', label: 'dt_hjul' },
    { navn: 'Vendeskovle', label: 'dt_vende' },
    { navn: 'Dysering', label: 'dt_dyse' },
    { navn: 'Husdæksel', label: 'dt_daeksel' },
    { navn: 'Udstødshus', label: 'dt_udstod' },
    { navn: 'Damphus med dysekammer', label: 'dt_damphus' },
    { navn: 'Kulringspakninger', label: 'dt_kul' },
    { navn: 'Tætningsringe', label: 'dt_gland' },
    { navn: 'Sentinelventil', label: 'dt_sentinel' },
    { navn: 'Radiallejer', label: 'dt_leje' },
    { navn: 'Lejehuse', label: 'dt_lejehus' },
    { navn: 'Olieringe', label: 'dt_oliering' },
    { navn: 'Styreleje', label: 'dt_styreleje' },
    { navn: 'Lejebuk', label: 'dt_buk' },
    { navn: 'Vippefod', label: 'dt_stotte' },
    { navn: 'Akseltætninger ved lejehusene', label: 'dt_muffe' },
    { navn: 'Dampkasse', label: 'dt_kasse' },
    { navn: 'Reguleringsventil', label: 'dt_ventil' },
    { navn: 'Regulator', label: 'dt_regulator' },
    { navn: 'Regulatorkobling', label: 'dt_kobling' },
    { navn: 'Overhastighedsudløser', label: 'dt_trip' },
    { navn: 'Reguleringsstang', label: 'dt_stang' },
  ],
  labels: [
    { id: 'dt_aksel', lag: 'dele', gruppe: 'Rotor og skovle', navn: 'Rotoraksel', def: 'Akslen bærer løbehjulene og trækker pumpen eller blæseren i koblingsenden. I den anden ende driver den regulatoren og bærer overhastighedsudløseren.' },
    { id: 'dt_hjul', lag: 'dele', gruppe: 'Rotor og skovle', navn: 'Løbehjul', def: 'To skiver, krympet og kilet på akslen, med en krans af skovle yderst. Skovlene sidder i spor i skiven og er bundet sammen af et dækbånd. Dampen fra dyserne skubber på skovlene i første række, vendes i vendeskovlene og skubber igen på skovlene i anden række. Skovlene i anden række er længere, fordi dampen er langsommere der.' },
    { id: 'dt_vende', lag: 'dele', gruppe: 'Rotor og skovle', navn: 'Vendeskovle', def: 'Faste skovle mellem de to rækker løbeskovle. De vender dampen, så den rammer anden række i den rigtige retning. De sidder kun ud for dyserne.' },
    { id: 'dt_dyse', lag: 'dele', gruppe: 'Rotor og skovle', navn: 'Dysering', def: 'Dyserne omsætter dampens tryk til fart: hele trykfaldet sker her. De sidder kun på en del af omkredsen (partiel tilgang), og flere dyser kan åbnes med håndventiler ved større last.' },
    { id: 'dt_daeksel', lag: 'dele', gruppe: 'Hus og tætninger', navn: 'Husdæksel', def: 'Den øverste halvdel af huset. Huset er delt vandret ved akslen, så dækslet kan løftes af, og rotoren tages op uden at flytte lejerne.' },
    { id: 'dt_udstod', lag: 'dele', gruppe: 'Hus og tætninger', navn: 'Udstødshus', def: 'Den nederste del af huset på udstødssiden. Dampen fra skovlene samles her og går ud gennem afgangsstudsen.' },
    { id: 'dt_damphus', lag: 'dele', gruppe: 'Hus og tætninger', navn: 'Damphus', def: 'Den nederste del af huset på dampsiden med dysekammeret, hvor dampen fra dampkassen står foran dyserne.' },
    { id: 'dt_kul', lag: 'dele', gruppe: 'Hus og tætninger', navn: 'Kulringspakning', def: 'Fire kulringe om akslen i hver side, holdt sammen af fjedre. De tætner, hvor akslen går ud af huset. Slidte ringe giver damp ud langs akslen og vand i lejeolien.' },
    { id: 'dt_gland', lag: 'dele', gruppe: 'Hus og tætninger', navn: 'Tætningsring', def: 'Ringen holder kulringspakningen mod husets væg og tætner mellem dem.' },
    { id: 'dt_sentinel', lag: 'dele', gruppe: 'Hus og tætninger', navn: 'Sentinelventil', def: 'En lille fjederbelastet ventil på huset, som åbner og giver et hørbart varsel, hvis trykket i huset bliver for højt. Den er et varsel og kan ikke aflaste hele dampmængden.' },
    { id: 'dt_leje', lag: 'dele', gruppe: 'Lejer og støtter', navn: 'Radialleje', def: 'Glidelejer med foringer i hver ende bærer rotoren på en oliefilm.' },
    { id: 'dt_lejehus', lag: 'dele', gruppe: 'Lejer og støtter', navn: 'Lejehus', def: 'Et lukket hus om lejet med et oliebad i bunden. Lejet varmer olien op, og derfor løber der kølevand gennem kanaler i huset. Det sidder uden for dampens hus; damp, der siver ud langs akslen, kan ellers komme i olien.' },
    { id: 'dt_oliering', lag: 'dele', gruppe: 'Lejer og støtter', navn: 'Olieringe', def: 'Løse ringe hænger på akslen og dypper ned i olien. Når akslen drejer, drejer ringene med og løfter olie op på lejet. Holder en ring op med at dreje, får lejet ikke olie. Drejer akslen meget hurtigt, kan ringene ikke følge med, og så skal en pumpe trykke olien frem til lejerne.' },
    { id: 'dt_styreleje', lag: 'dele', gruppe: 'Lejer og støtter', navn: 'Styreleje', def: 'Et kugleleje i dampsiden holder rotoren på plads i længderetningen. Et Curtis-trin giver kun lille aksialkraft, fordi hele trykfaldet sker i dyserne.' },
    { id: 'dt_buk', lag: 'dele', gruppe: 'Lejer og støtter', navn: 'Lejebuk', def: 'Den faste fod under lejet i udstødsenden. Huset er låst her ved den drevne maskine, så akslen bliver liggende ud for koblingen.' },
    { id: 'dt_stotte', lag: 'dele', gruppe: 'Lejer og støtter', navn: 'Vippefod', def: 'En lodret fod under dampsiden, der kan vippe. Huset er låst ved lejebukken, så det kan vokse væk fra den drevne maskine i længden, når det bliver varmt, uden at akslen flytter sig ved koblingen.' },
    { id: 'dt_muffe', lag: 'dele', gruppe: 'Lejer og støtter', navn: 'Akseltætning', def: 'En tætning i lejehusets endevæg holder olien inde og damp og snavs ude, hvor akslen går gennem væggen.' },
    { id: 'dt_kasse', lag: 'dele', gruppe: 'Regulering og sikkerhed', navn: 'Dampkasse', def: 'Her kommer dampen ind og møder to ventiler. Reguleringsventilen skruer op og ned for dampen under drift. Hurtiglukkeventilen er kun til at lukke helt, når noget er galt, og den skal virke, selv om reguleringsventilen hænger.' },
    { id: 'dt_ventil', lag: 'dele', gruppe: 'Regulering og sikkerhed', navn: 'Reguleringsventil', def: 'Ventilen styrer, hvor meget damp der går til dyserne, og dermed omdrejningstallet. Den flyttes af regulatoren gennem stængerne.' },
    { id: 'dt_regulator', lag: 'dele', gruppe: 'Regulering og sikkerhed', navn: 'Regulator', def: 'Regulatoren mærker omdrejningstallet og åbner eller lukker reguleringsventilen, så omdrejningstallet holdes, selv om lasten ændrer sig.' },
    { id: 'dt_kobling', lag: 'dele', gruppe: 'Regulering og sikkerhed', navn: 'Regulatorkobling', def: 'Koblingen forbinder akslens ende med regulatorens drev.' },
    { id: 'dt_trip', lag: 'dele', gruppe: 'Regulering og sikkerhed', navn: 'Overhastighedsudløser', def: 'En fjederbelastet tap i akslen slår ud, når omdrejningstallet bliver for højt, og udløser hurtiglukkeventilen. Den prøves ved at lade turbinen løbe op i fart under opsyn.' },
    { id: 'dt_stang', lag: 'dele', gruppe: 'Regulering og sikkerhed', navn: 'Reguleringsstang', def: 'Stængerne overfører regulatorens bevægelse til reguleringsventilens spindel. Slør eller en stang, der sidder fast, giver svingende omdrejningstal.' },
    { id: 'dt_p1', lag: 'tryk', navn: 'Damptilgang', symbol: 'p_1', enhed: 'bar', def: 'Damp med højt tryk og høj temperatur kommer ind i dampkassen. Farven viser trykket: guld før dyserne og blå efter.' },
    { id: 'dt_dysestrom', lag: 'tryk', navn: 'Dysestrøm', symbol: 'c_1', enhed: 'm/s', def: 'I dyserne falder trykket til afgangstrykket, og dampen får stor fart. Trykket er det samme på begge sider af løbeskovlene; det er dampens fart, der giver kraften.' },
    { id: 'dt_p2', lag: 'tryk', navn: 'Afgangsdamp', symbol: 'p_2', enhed: 'bar', def: 'Dampen forlader turbinen med lavt tryk: enten til en kondensator under vakuum eller med modtryk til opvarmning eller en proces.' },
    { id: 'dt_curtis', lag: 'effekt', navn: 'Curtis-trin', def: 'Et hastighedstrin: dampens store fart fra dyserne udnyttes i to rækker løbeskovle i stedet for én, så skovlene kan løbe langsommere i forhold til dampen, og hele trykfaldet klares i ét trin. Det giver en enkel, robust turbine, men en lavere virkningsgrad end flere tryktrin.' },
    { id: 'dt_n', lag: 'effekt', navn: 'Omdrejningstal', symbol: 'n', enhed: 'o/min', def: 'Regulatoren holder omdrejningstallet. Passer det til maskinen, trækkes pumpen eller blæseren direkte; ellers sættes et gear imellem.' },
    { id: 'dt_P', lag: 'effekt', navn: 'Akseleffekt', symbol: 'P', enhed: 'kW', def: 'Effekten afhænger af dampmængden og forskellen i dampens entalpi fra tilgang til afgang. Flere åbne dyser giver mere effekt ved samme tryk.' },
  ],
  byg(T): Model {
    const m = materialer(T);
    const planZ = new T.Plane(new T.Vector3(0, 0, -1), 0);
    const mr = materialer(T, { x: [planZ], z: [planZ] }); // til rotoren: skåret af verdensplanet, så snittet står stille, mens den drejer
    const mm = (x: number) => x / 250; // 1 enhed = 250 mm
    const gruppe = new T.Group();
    gruppe.position.x = -mm(X(590));

    // Drejede dele om x: drejeaksen z → x; lokal x → verdens −z, lokal y → verdens y
    const LOD: Kile = [Math.PI / 2, (3 * Math.PI) / 2]; // fjerner forsiden
    const OP_BAG: Kile = [Math.PI / 2, 2 * Math.PI]; // beholder kun den øverste bageste fjerdedel
    const NED_BAG = (bue: number): Kile => [-Math.PI / 2 + bue, (3 * Math.PI) / 2]; // fra bunden og bagud
    const omX = (pkt: [number, number][], mat: THREE.Material, kile: Kile | null = LOD, far: THREE.Object3D = gruppe) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.add(drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, { kile: kile ?? undefined, segmenter: 96 }));
      far.add(g);
      return g;
    };
    // Profil i pixel [px, py] over akslen → [r, x] i mm
    const P = (pkt: [number, number][]) => pkt.map(([px, py]) => [R(py), X(px)] as [number, number]);
    // Et bånd langs en polylinje (pixel), tykkelse t pixel → lukket kontur i mm [x, y]
    const bånd = (pkt: [number, number][], t: number): [number, number][] => {
      const v: [number, number][] = [];
      const h: [number, number][] = [];
      for (let i = 0; i < pkt.length; i++) {
        const a = pkt[Math.max(0, i - 1)];
        const b = pkt[Math.min(pkt.length - 1, i + 1)];
        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        const l = Math.hypot(dx, dy) || 1;
        const n = [-dy / l, dx / l];
        v.push([pkt[i][0] + (n[0] * t) / 2, pkt[i][1] + (n[1] * t) / 2]);
        h.push([pkt[i][0] - (n[0] * t) / 2, pkt[i][1] - (n[1] * t) / 2]);
      }
      return [...v, ...h.reverse()].map(([px, py]) => [X(px), Yv(py)] as [number, number]);
    };
    // Ekstruderet del: kontur i mm [x, y], fra z0 til z1 (mm)
    const ud = (kontur: [number, number][], z0: number, z1: number, mat: THREE.Material, huller: { x: number; y: number; r: number }[] = []) => {
      const f = new T.Shape(kontur.map(([x, y]) => new T.Vector2(mm(x), mm(y))));
      for (const h of huller) f.holes.push(new T.Path().absarc(mm(h.x), mm(h.y), mm(h.r), 0, 2 * Math.PI, true));
      const geo = new T.ExtrudeGeometry(modUret(T, f, 32), { depth: mm(z1 - z0), bevelEnabled: false, curveSegments: 32 });
      const me = new T.Mesh(geo, mat);
      me.position.z = mm(z0);
      gruppe.add(me);
      return me;
    };
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material) =>
      ud([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, mat);
    // Flange med rør langs −z: rørets akse ved (x, y) mm fra z0 og bagud
    const studs = (x: number, y: number, z0: number, l: number, f: typeof UDSTOD) => {
      const g = new T.Group();
      const rør = new T.Mesh(new T.CylinderGeometry(mm(f.rør), mm(f.rør), mm(l), 48, 1, true), m.hus);
      rør.userData.åben = true;
      const indv = new T.Mesh(new T.CylinderGeometry(mm(f.ind), mm(f.ind), mm(l), 48, 1, true), m.hus);
      indv.userData.åben = true;
      for (const me of [rør, indv]) {
        me.rotation.x = Math.PI / 2;
        me.position.set(mm(x), mm(y), mm(z0 - l / 2));
        g.add(me);
      }
      const fl = new T.Shape().absarc(0, 0, mm(f.D / 2), 0, 2 * Math.PI, false);
      fl.holes.push(new T.Path().absarc(0, 0, mm(f.ind), 0, 2 * Math.PI, true));
      for (let k = 0; k < f.huller; k++) {
        const v = ((k + 0.5) * 2 * Math.PI) / f.huller;
        fl.holes.push(new T.Path().absarc(mm((f.k / 2) * Math.cos(v)), mm((f.k / 2) * Math.sin(v)), mm(f.d / 2), 0, 2 * Math.PI, true));
      }
      const flange = new T.Mesh(new T.ExtrudeGeometry(modUret(T, fl, 48), { depth: mm(f.t), bevelEnabled: false, curveSegments: 48 }), m.hus);
      flange.position.set(mm(x), mm(y), mm(z0 - l - f.t));
      g.add(flange);
      gruppe.add(g);
      return g;
    };

    // ---- Rotoren: aksel, nav, to løbehjul med skovle og dækbånd. Den drejer om x. ----
    const rotor = new T.Group();
    gruppe.add(rotor);
    const aksel: [number, number][] = [
      [0, X(75)], [27, X(75)], [27, X(155)], [29, X(155)], [29, X(200)], [31.3, X(200)], [31.3, X(290)], [28, X(290)], [28, X(415)],
      [31.3, X(415)], [31.3, X(527)], [28, X(527)], [28, X(650)], [31.3, X(650)], [31.3, X(740)], [25, X(740)], [25, X(775)],
      [15, X(775)], [15, X(870)], [0, X(870)],
    ];
    omX(aksel, m.roterendeHel, null, rotor); // akslen hel, som på en snittegning
    omX([[31.3, X(448)], [40, X(448)], [40, X(522)], [31.3, X(522)]], mr.roterende, null, rotor); // navet under skiverne
    // Løbehjulene (pixel): række to (venstre, udstødssiden) og række et (højre, ud for dyserne)
    const hjul = [
      { x0: 461, x1: 474, rRod: R(197), rTop: R(165), antal: ANTAL_2 }, // række to: længere skovle
      { x0: 500, x1: 514, rRod: R(187), rTop: R(167), antal: ANTAL_1 }, // række et
    ];
    const skovlMat = mr.roterende.clone() as THREE.MeshStandardMaterial;
    skovlMat.color.setHex(0xf2b48f); // skovlene lysere end skiverne
    for (const h of hjul) {
      const rr = h.rRod - 10;
      omX([[40, X(h.x0)], [rr, X(h.x0)], [rr + 4, X(h.x0 - 2)], [h.rRod, X(h.x0 - 2)], [h.rRod, X(h.x1 + 2)], [rr + 4, X(h.x1 + 2)], [rr, X(h.x1)], [40, X(h.x1)]], mr.roterende, null, rotor);
      omX([[h.rTop, X(h.x0)], [h.rTop + 3, X(h.x0)], [h.rTop + 3, X(h.x1)], [h.rTop, X(h.x1)]], mr.roterende, null, rotor); // dækbåndet
      // Skovlene: et symmetrisk aktionsprofil (halvmåne) i planet akse–omkreds, trukket radialt fra roden til dækbåndet
      const b = (h.x1 - h.x0) * K;
      const f = new T.Shape();
      for (let i = 0; i <= 12; i++) {
        const s = -1 + (i / 12) * 2;
        const y = mm(3.6 * (1 - s * s) + 0.6 + 1.6 * (1 - s * s));
        if (i === 0) f.moveTo(mm((s * b) / 2), y);
        else f.lineTo(mm((s * b) / 2), y);
      }
      for (let i = 12; i >= 0; i--) {
        const s = -1 + (i / 12) * 2;
        f.lineTo(mm((s * b) / 2), mm(3.6 * (1 - s * s) - 0.6 - 1.6 * (1 - s * s)));
      }
      const geo = new T.ExtrudeGeometry(modUret(T, f, 12), { depth: mm(h.rTop - h.rRod + 1), bevelEnabled: false });
      geo.translate(0, 0, mm(h.rRod - 0.5));
      // Alle skovle i én geometri
      const pos: number[] = [];
      const nor: number[] = [];
      const base = geo.toNonIndexed();
      const bp = base.attributes.position;
      const bn = base.attributes.normal;
      const M = new T.Matrix4();
      const N = new T.Matrix3();
      const p = new T.Vector3();
      const n = new T.Vector3();
      for (let k = 0; k < h.antal; k++) {
        const a = (k * 2 * Math.PI) / h.antal;
        const er = new T.Vector3(0, Math.cos(a), Math.sin(a));
        const et = new T.Vector3(0, -Math.sin(a), Math.cos(a));
        M.makeBasis(new T.Vector3(1, 0, 0), et, er).setPosition(mm(X((h.x0 + h.x1) / 2)), 0, 0);
        N.getNormalMatrix(M);
        for (let i = 0; i < bp.count; i++) {
          p.fromBufferAttribute(bp, i).applyMatrix4(M);
          n.fromBufferAttribute(bn, i).applyMatrix3(N).normalize();
          pos.push(p.x, p.y, p.z);
          nor.push(n.x, n.y, n.z);
        }
      }
      const samlet = new T.BufferGeometry();
      samlet.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      samlet.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
      rotor.add(new T.Mesh(samlet, skovlMat));
    }

    // ---- Dysering og vendeskovle: buer forneden og bagud (partiel tilgang), med skrå ledeskovle ----
    const bue = NED_BAG(TILGANG);
    const ledeskovle = (x0: number, x1: number, r0: number, r1: number, vinkel: number, antal: number) => {
      const geo = new T.BoxGeometry(mm(((x1 - x0) * K) / Math.cos(vinkel)), mm(1.4), mm(r1 - r0));
      for (let k = 0; k <= antal; k++) {
        const a = Math.PI + (k / antal) * TILGANG; // verdensvinkel om x fra +y: π er bunden, større er bagud
        const me = new T.Mesh(geo, m.staal);
        const rm = (r0 + r1) / 2;
        me.position.set(mm(X((x0 + x1) / 2)), mm(rm * Math.cos(a)), mm(rm * Math.sin(a)));
        me.rotation.set(a - Math.PI / 2, 0, 0); // boksens z peger radialt
        me.rotateOnAxis(new T.Vector3(0, 0, 1), vinkel);
        gruppe.add(me);
      }
    };
    // Dyseringen (x 518–536): indre og ydre land med dyserne imellem; ydre land bolted til damphuset
    omX(P([[518, 413 + 206 / K], [536, 413 + 206 / K], [536, 413 + 226 / K], [518, 413 + 226 / K]]).map(([r, x]) => [r, x] as [number, number]), m.staal, bue);
    omX(P([[518, 413 + 246 / K], [536, 413 + 246 / K], [536, 413 + 272 / K], [518, 413 + 272 / K]]), m.staal, bue);
    ledeskovle(518, 536, 226, 246, 1.2, 14);
    // Vendeskovlene (x 481–496) i en holder, der hænger fra dyseringen
    omX(P([[481, 413 + 212 / K], [496, 413 + 212 / K], [496, 413 + 222 / K], [481, 413 + 222 / K]]), m.staal, bue);
    omX(P([[481, 413 + 250 / K], [496, 413 + 250 / K], [496, 413 + 262 / K], [518, 413 + 262 / K], [518, 413 + 272 / K], [481, 413 + 272 / K]]), m.staal, bue);
    ledeskovle(481, 496, 222, 250, -1.0, 14);

    // ---- Huset ----
    // Dækslet: drejet om akslen, kun den øverste bageste fjerdedel (aflæst på snittegningen, pixel)
    const daeksel: [number, number][] = [
      [400, 379], [400, 143], [408, 131], [418, 125], [450, 125], [452, 116], [484, 116], [486, 125], [528, 125], [536, 131], [540, 143], [540, 379],
      [523, 379], [523, 157], [518, 150], [513, 147], [428, 147], [423, 150], [418, 157], [418, 379],
    ];
    omX(P(daeksel), m.hus, OP_BAG);
    // Den nederste del: udstødshusets væg og bund og damphusets væg, trukket ud bagud til dækslets radius
    const W = R(125); // husets dybde bag snittet
    const v1: [number, number][] = [[409, 447], [409, 470], [403, 500], [390, 535], [370, 572], [350, 608], [334, 645], [327, 680], [330, 712], [342, 733], [365, 739], [554, 739]];
    ud(bånd(v1, T_VAEG), -W, 0, m.hus);
    const v2: [number, number][] = [[531, 447], [531, 480], [538, 520], [551, 562], [554, 598], [554, 612]];
    ud(bånd(v2, T_VAEG), -W, 0, m.hus);
    ud(bånd([[554, 708], [554, 739]], T_VAEG), -W, 0, m.hus);
    // Væggene lukkes bag akslen (|z| > akslens radius), og åbningen til dysekammeret lukkes bag dysebuen
    kasse(X(403), X(415), 0, Yv(447), -W, -R(447) * 1.05, m.hus);
    kasse(X(525), X(537), 0, Yv(447), -W, -R(447) * 1.05, m.hus);
    kasse(X(548), X(560), Yv(708), Yv(612), -W, -R(612) * Math.sin(TILGANG) - 4, m.hus);
    // Bagpladen med afgangen (afgangens plads er antaget)
    const bag: [number, number][] = [[397, 413], [397, 470], [391, 500], [378, 535], [358, 572], [338, 608], [322, 645], [315, 680], [318, 715], [333, 742], [365, 745], [560, 745], [560, 598], [558, 562], [544, 520], [537, 480], [537, 413]];
    const afgang = { x: X(434), y: Yv(630) };
    ud(bag.map(([px, py]) => [X(px), Yv(py)] as [number, number]), -W - 15, -W, m.hus, [{ x: afgang.x, y: afgang.y, r: UDSTOD.ind }]);
    studs(afgang.x, afgang.y, -W - 15, 110, UDSTOD);
    // Dysekammeret i damphuset: en bue forneden og bagud, åben mod dyseringen, med endeplade og et hul til forbindelsesrøret
    const kOp: [number, number][] = [[556, 608], [615, 608], [650, 614], [664, 624], [667, 632]];
    const kNed: [number, number][] = [[667, 655], [664, 690], [645, 708], [605, 713], [570, 713], [556, 713]];
    const tilRX = (k: [number, number][]) => k.map(([x, y]) => [Math.abs(y), x] as [number, number]); // [x, y] mm → [r, x]
    omX(tilRX(bånd(kOp, 10)), m.hus, bue);
    omX(tilRX(bånd(kNed, 10)), m.hus, bue);
    omX(P([[662, 655], [672, 655], [672, 632], [662, 632]]), m.hus, [-Math.PI / 2 + TILGANG, (3 * Math.PI) / 2 + 0.06]); // lukker åbningen bag røret
    omX(P([[556, 608], [662, 608], [662, 713], [556, 713]]), m.hus, [-Math.PI / 2 + TILGANG + 0.02, (3 * Math.PI) / 2 + TILGANG]); // endepladen

    // ---- Tætninger: kulringspakninger og tætningsringe i begge sider ----
    for (const dx of [0, 220]) {
      const x0 = 328 + dx;
      omX(P([[x0, 413 - 50 / K], [x0 + 65, 413 - 50 / K], [x0 + 65, 413 - 61 / K], [x0, 413 - 61 / K]]), m.staal); // pakningshuset
      omX(P([[x0, 413 - 30 / K], [x0 + 4, 413 - 30 / K], [x0 + 4, 413 - 50 / K], [x0, 413 - 50 / K]]), m.staal);
      omX(P([[x0 + 61, 413 - 30 / K], [x0 + 65, 413 - 30 / K], [x0 + 65, 413 - 50 / K], [x0 + 61, 413 - 50 / K]]), m.staal);
      for (const s of [18, 32, 46]) omX(P([[x0 + s, 413 - 44 / K], [x0 + s + 2, 413 - 44 / K], [x0 + s + 2, 413 - 50 / K], [x0 + s, 413 - 50 / K]]), m.staal);
      for (const s of [5, 20, 34, 48]) omX(P([[x0 + s, 413 - 28.4 / K], [x0 + s + 12, 413 - 28.4 / K], [x0 + s + 12, 413 - 44 / K], [x0 + s, 413 - 44 / K]]), m.kul);
    }
    omX(P([[380, 413 - 62 / K], [400, 413 - 62 / K], [400, 413 - 84 / K], [380, 413 - 84 / K]]), m.staal); // tætningsringen, udstødssiden
    omX(P([[540, 413 - 62 / K], [560, 413 - 62 / K], [560, 413 - 84 / K], [540, 413 - 84 / K]]), m.staal); // dampsiden

    // ---- Lejer, lejehuse, olieringe, styreleje, lejebuk og støtteplade ----
    // Lejehusene: endevægge og en skal med oliekammeret imellem
    const rp = (r: number) => 413 - r / K; // radius i mm → pixel over akslen
    const lejehus = (x0: number, x1: number) => {
      omX(P([[x0, rp(31.6)], [x0 + 8, rp(31.6)], [x0 + 8, rp(66)], [x1 - 8, rp(66)], [x1 - 8, rp(31.6)], [x1, rp(31.6)], [x1, rp(74)], [x0, rp(74)]]), m.fod);
    };
    lejehus(158, 302);
    lejehus(640, 782);
    // Lejeforingerne med hvidmetal i en bærer; mellemrummene er til olieringene
    for (const [a, b] of [[205, 216], [228, 256], [268, 285], [655, 666], [678, 706], [718, 735]]) {
      omX(P([[a, rp(31.4)], [b, rp(31.4)], [b, rp(45.8)], [a, rp(45.8)]]), m.bronze);
      omX(P([[a, rp(45.8)], [b, rp(45.8)], [b, rp(50)], [a, rp(50)]]), m.staal);
    }
    omX(P([[746, rp(45)], [770, rp(45)], [770, rp(50)], [746, rp(50)]]), m.staal); // sædet til styrelejet
    // Akseltætningerne i lejehusenes endevægge (ringe om akslen)
    for (const [a, r] of [[158, 29], [294, 28], [640, 28], [774, 15]] as [number, number][]) {
      omX(P([[a, rp(r + 0.4)], [a + 8, rp(r + 0.4)], [a + 8, rp(r + 6)], [a, rp(r + 6)]]), m.gummi);
    }
    // Olieringene hænger på akslen og dypper i oliekammeret
    for (const xo of [222, 262, 672, 712]) {
      const ring = new T.Mesh(new T.TorusGeometry(mm(44), mm(3), 10, 64), mr.bronze); // skåret som lejehuset
      ring.rotation.y = Math.PI / 2;
      ring.position.set(mm(X(xo)), mm(31.3 + 3 - 44), 0);
      gruppe.add(ring);
    }
    const styre = kugleleje(T, m, { d: mm(50), D: mm(90), B: mm(20), zMidt: mm(X(758)), ring: m.staal, kile: LOD });
    const sg = new T.Group();
    sg.rotation.y = Math.PI / 2;
    sg.add(styre.gruppe);
    gruppe.add(sg);
    // Lejebukken under udstødsenden (hul støbning) og støttepladen under dampsiden
    // Lejebukken: en hul støbning med vægge, fod og bagplade
    const buk: [number, number][] = [[176, 476], [276, 476], [284, 735], [170, 735], [176, 476]];
    ud(bånd(buk, 12), -110, 0, m.fod);
    ud([[X(155), Yv(748)], [X(300), Yv(748)], [X(300), Yv(735)], [X(155), Yv(735)]], -110, 0, m.fod); // foden
    ud(buk.slice(0, 4).map(([px, py]) => [X(px), Yv(py)] as [number, number]), -122, -110, m.fod); // bagpladen
    ud(bånd([[700, 487], [700, 735]], 12), -150, 0, m.fod);
    kasse(X(694), X(760), Yv(765), Yv(740), -150, 0, m.fod);

    // ---- Dampkasse, reguleringsventil, forbindelsesrør og indløb ----
    const kYd: [number, number][] = [[815, 515], [1025, 515], [1042, 530], [1042, 652], [1025, 668], [815, 668], [800, 652], [800, 530]];
    // Kassens væg som én kontur med en åbning i venstre side, hvor forbindelsesrøret kommer ind
    const kVaeg: [number, number][] = [
      [800, 635], [800, 530], [815, 515], [1025, 515], [1042, 530], [1042, 652], [1025, 668], [815, 668], [800, 660], [800, 652],
      [815, 652], [1000, 652], [1000, 530], [815, 530], [815, 635],
    ];
    ud(kVaeg.map(([px, py]) => [X(px), Yv(py)] as [number, number]), -80, 0, m.staal);
    kasse(X(800), X(815), Yv(652), Yv(635), -80, -13, m.staal); // åbningen lukket bag røret
    const indlob = { x: X(950), y: Yv(600) };
    ud(kYd.map(([px, py]) => [X(px), Yv(py)] as [number, number]), -95, -80, m.staal, [{ x: indlob.x, y: indlob.y, r: INDLOB.ind }]);
    studs(indlob.x, indlob.y, -95, 110, INDLOB);
    // Skillevæggen med sædet (et hul om ventilens akse) mellem indløbs- og udløbskammeret
    const sæde = Yv(585);
    const skille = new T.Shape();
    skille.moveTo(0, mm(Yv(530)));
    skille.lineTo(-mm(80), mm(Yv(530)));
    skille.lineTo(-mm(80), mm(Yv(652)));
    skille.lineTo(0, mm(Yv(652)));
    skille.lineTo(0, mm(sæde - 30));
    skille.absarc(0, mm(sæde), mm(30), -Math.PI / 2, -Math.PI * 1.5, true);
    skille.lineTo(0, mm(Yv(530)));
    const sGeo = new T.ExtrudeGeometry(modUret(T, skille, 24), { depth: mm(10 * K), bevelEnabled: false });
    const sMesh = new T.Mesh(sGeo, m.hus);
    sMesh.rotation.y = -Math.PI / 2; // formens x → verdens z, ekstruderingen → verdens x
    sMesh.position.x = mm(X(848));
    gruppe.add(sMesh);
    // Ventilkeglen på spindlen (hel), spindlen ud gennem kassens ende
    const ventil = new T.Group();
    ventil.position.y = mm(sæde);
    gruppe.add(ventil);
    omX([[0, X(866)], [26, X(866)], [36, X(876)], [36, X(890)], [8, X(898)], [0, X(898)]], m.staal, null, ventil); // lidt åben
    omX([[0, X(880)], [7, X(880)], [7, X(1075)], [0, X(1075)]], m.staal, null, ventil);
    // Forbindelsesrøret fra dampkassen til dysekammeret
    const rørY = Yv(643.5);
    const forb = new T.Group();
    forb.position.y = mm(rørY);
    gruppe.add(forb);
    omX([[8, X(664)], [12, X(664)], [12, X(812)], [8, X(812)]], m.hus, LOD, forb);

    // ---- Regulatorens hus, koblingshuset, overhastighedsudløser, kobling og stænger ----
    omX(P([[778, 413 - 46 / K], [880, 413 - 46 / K], [880, 413 - 60 / K], [778, 413 - 60 / K]]), m.hus); // koblingshuset
    omX([[0, X(880)], [62, X(880)], [78, X(892)], [80, X(910)], [80, X(1015)], [72, X(1030)], [0, X(1030)]], m.alu, null); // regulatoren
    const trip = new T.Group();
    rotor.add(trip);
    omX([[15, X(795)], [32, X(795)], [32, X(825)], [15, X(825)]], m.roterendeHel, null, trip); // udløserens krave på akslen
    const tap = new T.Mesh(new T.CylinderGeometry(mm(4), mm(4), mm(22), 12), m.staal);
    tap.position.set(mm(X(810)), mm(30), 0);
    trip.add(tap);
    omX([[15, X(838)], [26, X(838)], [26, X(872)], [15, X(872)]], m.roterendeHel, null, rotor); // regulatorkoblingen
    const stang = (x0: number, y0: number, x1: number, y1: number) => {
      const a = new T.Vector3(mm(x0), mm(y0), 0);
      const b = new T.Vector3(mm(x1), mm(y1), 0);
      const me = new T.Mesh(new T.BoxGeometry(a.distanceTo(b), mm(12), mm(8)), m.staal);
      me.position.copy(a).add(b).multiplyScalar(0.5);
      me.rotation.z = Math.atan2(b.y - a.y, b.x - a.x);
      gruppe.add(me);
    };
    stang(X(1030), Yv(400), X(1090), Yv(400)); // regulatorens udgangsarm
    stang(X(1090), Yv(395), X(1090), Yv(590)); // vægtstangen
    stang(X(1075), Yv(585), X(1094), Yv(585)); // til ventilspindlen

    // ---- Sentinelventilen på dækslet ----
    const sv = new T.Group();
    sv.position.set(mm(X(467)), 0, -mm(8));
    gruppe.add(sv);
    const lodret = (pkt: [number, number][], mat: THREE.Material) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2; // drejeaksen z → y
      g.add(drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { segmenter: 32 }));
      sv.add(g);
    };
    lodret([[0, R(116)], [14, R(116)], [14, R(100)], [11, R(96)], [11, R(70)], [17, R(66)], [17, R(58)], [6, R(52)], [6, R(44)], [0, R(44)]], m.bronze);

    // ---- Strømmen (laget tryk): ind i dampkassen bagfra, gennem ventilsædet, forbindelsesrøret og dysekammeret, gennem
    // dyserne og de to rækker skovle forneden, ud i udstødshuset og bagud gennem afgangen ----
    const pkt = (px: number, py: number, z: number) => [mm(X(px)), mm(Yv(py)), mm(z)] as [number, number, number];
    const ved = (px: number, r: number, a: number) => [mm(X(px)), mm(r * Math.cos(a)), mm(r * Math.sin(a))] as [number, number, number];
    const bane = (dz: number, a: number): [number, number, number][] => [
      pkt(950, 600, -260), pkt(950, 600, -140), pkt(952, 598, -60), pkt(930, 590, -25 + dz), pkt(890, 588, -18 + dz), pkt(852, 585, -12 + dz),
      pkt(830, 600, -12 + dz), pkt(820, 638, -6), pkt(795, 643.5, -4), pkt(720, 643.5, -4), pkt(672, 643.5, -8),
      ved(630, 250, Math.PI + a), ved(575, 240, Math.PI + a), ved(538, 236, Math.PI + a), ved(526, 236, Math.PI + a + 0.01), ved(507, 236, Math.PI + a + 0.02),
      ved(488, 236, Math.PI + a + 0.03), ved(467, 233, Math.PI + a + 0.04), ved(448, 245, Math.PI + a + 0.05),
      // efter skovlene ned i udstødshuset tæt ved snittet, så strømmen ses foran skiverne, og så bagud til afgangen
      pkt(425, 700, -14 + dz), pkt(380, 690, -30 + dz), pkt(365, 650, -110), pkt(420, 632, -230), [mm(afgang.x), mm(afgang.y), mm(-W - 20)], [mm(afgang.x), mm(afgang.y), mm(-W - 200)],
    ];
    const baner = [bane(0, 0.05), bane(-10, 0.12)];
    // Farveskiftet ved dyserne: brøkdelen af banens længde frem til dyseringen
    const længde = (b: [number, number, number][], til = b.length - 1) => {
      let l = 0;
      for (let i = 1; i <= til; i++) l += Math.hypot(b[i][0] - b[i - 1][0], b[i][1] - b[i - 1][1], b[i][2] - b[i - 1][2]);
      return l;
    };
    const strøm = strømbånd(T, baner, { start: TRYKFARVER.høj, midt: TRYKFARVER.høj, slut: TRYKFARVER.lav, midtVed: længde(baner[0], 14) / længde(baner[0]), radius: mm(11), fart: 0.25, antal: 30, opacitet: 0.9 });
    gruppe.add(strøm.gruppe);

    const v = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z)).add(gruppe.position);
    const vPx = (px: number, py: number, z = 0) => v(X(px), Yv(py), z);
    return {
      gruppe,
      ankre: {
        dt_aksel: vPx(110, 400, 27),
        dt_hjul: vPx(467, 300, 0),
        dt_vende: v(X(488), -236, -6),
        dt_dyse: v(X(536), -260 * Math.cos(0.35), -260 * Math.sin(0.35)),
        dt_daeksel: vPx(470, 136, 0),
        dt_udstod: vPx(335, 690, 0),
        dt_damphus: vPx(640, 711, 0),
        dt_kul: vPx(345, 372, 0),
        dt_gland: vPx(550, 336, 0),
        dt_sentinel: vPx(467, 70, 6),
        dt_leje: vPx(240, 372, 0),
        dt_lejehus: vPx(700, 345, 0),
        dt_oliering: vPx(262, 375, 0),
        dt_styreleje: vPx(758, 380, 0),
        dt_buk: vPx(230, 600, 0),
        dt_stotte: vPx(706, 640, 0),
        dt_muffe: vPx(162, 380, 0),
        dt_kasse: vPx(1020, 600, 0),
        dt_ventil: vPx(875, 572, 0),
        dt_regulator: vPx(960, 335, 0),
        dt_kobling: vPx(855, 390, 26),
        dt_trip: vPx(810, 380, 32),
        dt_stang: v(X(1090), Yv(500), 4),
        dt_p1: vPx(950, 598, -60),
        dt_dysestrom: v(X(527), -236 * Math.cos(0.05), -236 * Math.sin(0.05)),
        dt_p2: vPx(400, 695, -22),
        dt_curtis: v(X(467), 232 * Math.cos(0.12), -232 * Math.sin(0.12)),
        dt_n: vPx(310, 385, 0),
        dt_P: vPx(90, 390, 27),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [2.9, 2.2, 5.8], mål: [0, -0.15, -0.3] },
      opdater(t) {
        rotor.rotation.x = (OMEGA * t) % (2 * Math.PI);
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

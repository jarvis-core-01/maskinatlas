// Svømmerventil Danfoss SV 3 med lavtryksfunktion (væskestandsregulator til køleanlæg), tegnet efter Danfoss' datablad
// "Float valve, type SV 1 and SV 3" (AI221686430747en-001101, 2021.11): de ydre mål fra målskitsen (fig. 10, s. 10)
// og delene fra snittet og styklisten for lavtryksfunktionen (fig. 8 og tabel 3, s. 7–8). Snittet har samme målestok
// som målskitsen, så det indre er målt op på det.
// Svømmerhusets akse ligger langs x og udligningsstudsene D (foroven) og E (forneden) i x = 0; huset går mod +x, dækslet
// med ventilhuset, drøvleventilen og niplen sidder mod −x. Snittet går gennem husets akse og studsene (planet z = 0), og
// forsiden er skåret væk. Hus og dæksel er bygget med halvblok med rund bagside, så kanalerne på tværs kan ses.
import type * as THREE from 'three';
import { drej, halvblok, materialer, sekskant, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra målskitsen (fig. 10, SV 3). Mål i mm, vandret målt fra udligningsstudsenes akse.
const HUS_D = 128; // svømmerhusets diameter
const HUS_L = 172.5; // studsenes akse → husets ende
const DÆKSEL_D = 155; // dækslets diameter
const H_STUDS = 92; // husets akse → studsenes ender
const STUDS_ID = 28; // studsenes indvendige diameter
const H_DROSSEL = 141.5; // husets akse → drøvleventilens top
const X_BLOK = -74.5; // ventilblokkens side på dækslet
const X_NIPPEL = -106; // niplens omløber
const X_PILOT = -132; // pilottilslutningens ende
const PILOT = { id: 6.8, od: 9.8 };

// Antaget: målt op på snittet (fig. 8), som har samme målestok
const HUS_T = 5.5; // husets godstykkelse
const ENDE_R = 8; // hjørneradius ved husets ende
const FLANGE = { x0: -23, x1: -14 }; // husets flange, som dækslet er boltet på
const DÆKSEL = { x0: -40, x1: -25 }; // dækslet
const BLOK = { y0: 16, y1: 78.5, z: 20 }; // ventilblokken på dækslet (halv bredde i z)
const Y_DYSE = 30.6; // ventilhusets og svømmerdysens akse
const Y_NIPPEL = 61; // niplens akse
const X_DROSSEL = -49; // drøvleventilens akse
const STUDS_R = 17; // studsenes yderradius
const BOLT_R = 70; // boltene i dækslet
const SVØMMER = { x: 90.4, y: -19.4, rx: 43, ry: 34.5 }; // svømmerens midte og halvakser
const DREJ = { x: 10, y: 21 }; // svømmerarmens omdrejningspunkt
const NIVEAU = -14; // væskestanden i huset

export const svoemmerventil: Komponent = {
  id: 'svoemmerventil',
  titel: 'Svømmerventil',
  beskrivelse: 'Svømmerventil til et køleanlæg skåret op: svømmerhus, svømmer med arm, svømmerdyse og drøvleventil – og hvordan svømmeren holder væskestanden i fordamperen ved at lukke mere eller mindre kølemiddel ind.',
  fag: 'Køleteknik',
  kilde: {
    titel: 'Float valve, type SV 1 and SV 3 (data sheet)',
    udgiver: 'Danfoss',
    udgave: 'AI221686430747en-001101, 2021.11',
    url: 'https://assets.danfoss.com/documents/latest/211927/AI221686430747en-001101.pdf',
    model: 'SV 3 med lavtryksfunktion',
    maal: [
      'Svømmerhusets diameter og længde fra udligningsstudsene',
      'Udligningsstudsenes højde over og under aksen og deres indvendige diameter',
      'Dækslets diameter og drøvleventilens højde over aksen',
      'Afstanden fra studsene til ventilblokkens side, niplen og pilottilslutningen og pilottilslutningens diametre',
    ],
    antaget: [
      'Det indre er målt op på snittet for lavtryksfunktionen, som har samme målestok som målskitsen: ventilhuset, svømmerdysen, dysenålen, svømmerarmen, svømmeren, drøvleventilen og boringerne i dækslet',
      'Husets og dækslets godstykkelse, flangen og hjørneradierne er antaget; boltene er vist som hoveder i dækslet',
      'Leddet mellem svømmerarmen og dysenålen er forenklet til en kort stang',
      'Væskestanden er vist lidt over svømmerens midte, så dysen står lidt åben',
    ],
    stykliste: 'Snittet og styklisten for lavtryksfunktionen i databladet',
  },
  dele: [
    { navn: 'Svømmerhus', label: 'svv_hus' },
    { navn: 'Svømmer', label: 'svv_svoemmer' },
    { navn: 'Splitpind', label: 'svv_arm' },
    { navn: 'Svømmerarm', label: 'svv_arm' },
    { navn: 'Led', label: 'svv_arm' },
    { navn: 'Stift i armens leje', label: 'svv_arm' },
    { navn: 'Ventilhus', label: 'svv_ventilhus' },
    { navn: 'O-ringe', label: 'svv_ventilhus' },
    { navn: 'Svømmerdyse', label: 'svv_dyse' },
    { navn: 'Drøvleventil', label: 'svv_drossel' },
    { navn: 'Pakninger', label: 'svv_daeksel' },
    { navn: 'Prop', label: 'svv_daeksel' },
    { navn: 'Pilottilslutning', label: 'svv_nippel' },
    { navn: 'Dysenål', label: 'svv_dyse' },
    { navn: 'Skruer', label: 'svv_daeksel' },
    { navn: 'Stift i dækslet', label: 'svv_daeksel' },
    { navn: 'Dæksel', label: 'svv_daeksel' },
    { navn: 'Fjederskive', label: 'svv_daeksel' },
    { navn: 'Mærkat og skilt', label: 'svv_hus' },
  ],
  labels: [
    { id: 'svv_hus', lag: 'dele', gruppe: 'Hus og tilslutninger', navn: 'Svømmerhus', def: 'Huset er forbundet med fordamperen eller væskeudskilleren gennem udligningsrørene, så væsken står lige så højt i huset som i anlægget. Det er af stål, der tåler lave temperaturer.' },
    { id: 'svv_studse', lag: 'dele', gruppe: 'Hus og tilslutninger', navn: 'Udligningsstudse', def: 'Studsen foroven forbindes med gasrummet og studsen forneden med væskerummet i fordamperen eller udskilleren. Gennem den nederste løber den væske, der er lukket ind, videre ud i anlægget.' },
    { id: 'svv_daeksel', lag: 'dele', gruppe: 'Hus og tilslutninger', navn: 'Dæksel', def: 'Dækslet af støbejern er boltet på husets flange med en pakning. Ventilhuset, drøvleventilen og niplen til den væske, der skal lukkes ind, sidder i dækslet.' },
    { id: 'svv_nippel', lag: 'dele', gruppe: 'Hus og tilslutninger', navn: 'Nippel og pilottilslutning', def: 'Her kommer kølemiddelvæsken ind fra højtrykssiden, fx fra receiveren. Oftest bruges ventilen som pilotventil for en større hovedventil, og så sidder styreledningen her.' },
    { id: 'svv_drossel', lag: 'dele', gruppe: 'Hus og tilslutninger', navn: 'Drøvleventil', def: 'En manuel drøvleventil, der kan kobles parallelt eller i serie med svømmerdysen. Så kan kapaciteten justeres, eller ventilen kan betjenes i hånden.' },
    { id: 'svv_svoemmer', lag: 'dele', gruppe: 'Svømmer og ventil', navn: 'Svømmer', def: 'En hul kugle af rustfrit stål, der flyder på kølemiddelvæsken. Falder væskestanden, synker svømmeren og åbner dysen, så der løber mere væske ind. Stiger den, lukker dysen.' },
    { id: 'svv_arm', lag: 'dele', gruppe: 'Svømmer og ventil', navn: 'Svømmerarm og led', def: 'Armen drejer om en stift ved ventilhuset og overfører svømmerens bevægelse til dysenålen gennem et led.' },
    { id: 'svv_ventilhus', lag: 'dele', gruppe: 'Svømmer og ventil', navn: 'Ventilhus', def: 'Ventilhuset stikker ind i svømmerhuset fra dækslet. Det holder svømmerdysen og dysenålen og er tætnet med O-ringe.' },
    { id: 'svv_dyse', lag: 'dele', gruppe: 'Svømmer og ventil', navn: 'Svømmerdyse og dysenål', def: 'Dysenålen lukker mere eller mindre for den lille svømmerdyse. Gennem dysen falder trykket fra højtrykssiden til fordampningstrykket, og en del af væsken koger straks til damp.' },
    { id: 'koelemiddel', lag: 'tryk', begreb: 'koelemiddel', def: 'Kølemidlet fordamper i fordamperen og kondenserer i kondensatoren. Svømmerventilen lukker væske ind fra højtrykssiden, så fordamperen hele tiden har tilpas meget væske.' },
    { id: 'fordamptryk', lag: 'tryk', begreb: 'fordamptryk' },
    { id: 'svv_niveau', lag: 'tryk', navn: 'Væskestand', def: 'Ventilen holder væskestanden i fordamperen eller udskilleren nogenlunde konstant. Det bånd, standen bevæger sig inden for, fra helt lukket til helt åben, er ventilens P-bånd; det er kun godt tre centimeter.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 200; // 1 enhed = 200 mm
    const gruppe = new T.Group();
    // Drejede dele om husets akse (x): lokal z → verdens x, lokal x → verdens −z, så kilen [π/2, 3π/2] er forsiden
    const kile: Kile = [Math.PI / 2, (3 * Math.PI) / 2];
    const omX = (y: number, pkt: [number, number][], mat: THREE.Material) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.position.y = mm(y);
      g.add(drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, { kile, segmenter: 48 }));
      return g;
    };
    // Drejede dele om en lodret akse: lokal z → verdens y, lokal y → verdens −z, så kilen [π, 2π] er forsiden
    const LOD: Kile = [Math.PI, 2 * Math.PI];
    const omY = (x: number, pkt: [number, number][], mat: THREE.Material) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.position.x = mm(x);
      g.add(drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: LOD, segmenter: 48 }));
      return g;
    };
    const blok = (x: [number, number], y: [number, number], tyk: number, dybde: (x: number, y: number) => number, bag: (x: number, y: number) => number, trin: number, mat: THREE.Material) =>
      halvblok(T, {
        x: [mm(x[0]), mm(x[1])], y: [mm(y[0]), mm(y[1])], tykkelse: mm(tyk), trin: mm(trin),
        dybde: (u, v) => mm(dybde(u / mm(1), v / mm(1))),
        bag: (u, v) => mm(bag(u / mm(1), v / mm(1))),
      }, mat);
    // Halvblokkene bygges kun bag snitplanet, så deres materialer skal ikke skæres. Huset er stål, dækslet støbejern.
    const materiale = m.hus.clone();
    materiale.clippingPlanes = [];
    const støbejern = m.fod.clone();
    støbejern.clippingPlanes = [];
    const rund = (r: number, a: number) => (Math.abs(a) < r ? Math.sqrt(r * r - a * a) : 0);
    const R = HUS_D / 2;
    const RI = R - HUS_T;

    // Svømmerhus (1) med flange og udligningsstudse D og E: halv skal med rund bagside
    const rUd = (x: number) => (x < FLANGE.x1 ? DÆKSEL_D / 2 : x <= HUS_L - ENDE_R ? R : R - ENDE_R + rund(ENDE_R, x - (HUS_L - ENDE_R)));
    gruppe.add(blok([FLANGE.x0, HUS_L], [-H_STUDS, H_STUDS], DÆKSEL_D / 2 + 1, (x, y) => {
      let d = x < HUS_L - HUS_T ? rund(RI, y) : 0;
      if (Math.abs(x) < STUDS_ID / 2 && Math.abs(y) > RI - 4) d = Math.max(d, rund(STUDS_ID / 2, x));
      return d;
    }, (x, y) => Math.max(rund(rUd(x), y), Math.abs(y) <= H_STUDS ? rund(STUDS_R, x) : 0), 1.2, materiale));
    // Pakning mellem dæksel og flange
    gruppe.add(omX(0, [[RI, DÆKSEL.x1], [DÆKSEL_D / 2 - 2, DÆKSEL.x1], [DÆKSEL_D / 2 - 2, FLANGE.x0], [RI, FLANGE.x0]], m.pakning));

    // Dæksel (20) med ventilblokken: vandret boring til ventilhuset, lodret boring til drøvleventilen og boring fra niplen
    gruppe.add(blok([X_BLOK, DÆKSEL.x1], [-DÆKSEL_D / 2, BLOK.y1], DÆKSEL_D / 2, (x, y) => {
      let d = rund(4.5, y - Y_DYSE);
      if (x < DÆKSEL.x0 + 4) {
        d = Math.max(d, rund(3.5, y - Y_NIPPEL) * (x < X_DROSSEL ? 1 : 0));
        if (y > 44) d = Math.max(d, rund(6, x - X_DROSSEL));
        if (y > Y_DYSE) d = Math.max(d, rund(2.5, x - X_DROSSEL));
      }
      return d;
    }, (x, y) => (x >= DÆKSEL.x0 ? rund(DÆKSEL_D / 2, y) : y >= BLOK.y0 ? BLOK.z : 0), 0.8, støbejern));
    // Bolte i dækslet (hoveder på dækslets side)
    for (let i = 0; i < 8; i++) {
      const v = Math.PI / 8 + (i * Math.PI) / 4;
      const h = sekskant(T, mm(8), 0, mm(8), m.staalSnit);
      h.rotation.y = -Math.PI / 2; // sekskantens akse (z) → −x
      h.position.set(mm(DÆKSEL.x0), mm(BOLT_R * Math.sin(v)), mm(BOLT_R * Math.cos(v)));
      gruppe.add(h);
    }
    // Prop (12) i enden af den vandrette boring
    const prop = sekskant(T, mm(11), 0, mm(10), m.staalSnit);
    prop.rotation.y = -Math.PI / 2;
    prop.position.set(mm(X_BLOK), mm(Y_DYSE), 0);
    gruppe.add(prop);
    // Nippel C med omløber og pilottilslutning (14)
    gruppe.add(omX(Y_NIPPEL, [[3.5, X_NIPPEL + 6], [6.5, X_NIPPEL + 6], [6.5, X_BLOK], [3.5, X_BLOK]], m.staalSnit));
    gruppe.add(omX(Y_NIPPEL, [[PILOT.id / 2, X_PILOT], [PILOT.od / 2, X_PILOT], [PILOT.od / 2, X_NIPPEL - 6], [PILOT.id / 2, X_NIPPEL - 6]], m.staalSnit));
    const omløber = sekskant(T, mm(11), 0, mm(12), m.staalSnit, mm(PILOT.od / 2 + 0.3));
    omløber.rotation.y = -Math.PI / 2;
    omløber.position.set(mm(X_NIPPEL + 6), mm(Y_NIPPEL), 0);
    gruppe.add(omløber);

    // Drøvleventil (10): pakdåsemøtrik, hus og hætte oven på blokken, spindel med nål ned til sædet
    const pakdåse = sekskant(T, mm(13.9), 0, mm(20), m.staalSnit, mm(6));
    pakdåse.rotation.x = -Math.PI / 2; // akse → y
    pakdåse.position.set(mm(X_DROSSEL), mm(BLOK.y1), 0);
    gruppe.add(pakdåse);
    gruppe.add(omY(X_DROSSEL, [[3.2, BLOK.y1 + 20], [10.5, BLOK.y1 + 20], [10.5, 120], [9, 122], [9, H_DROSSEL - 2], [7.5, H_DROSSEL], [3.2, H_DROSSEL]], m.staalSnit));
    const spindel = new T.Mesh(new T.CylinderGeometry(mm(3), mm(3), mm(H_DROSSEL - 6 - 46), 16), m.staal);
    spindel.position.set(mm(X_DROSSEL), mm((H_DROSSEL - 6 + 46) / 2), 0);
    const nål = new T.Mesh(new T.ConeGeometry(mm(3), mm(5), 16), m.staal);
    nål.rotation.x = Math.PI;
    nål.position.set(mm(X_DROSSEL), mm(43.5), 0);
    gruppe.add(spindel, nål);

    // Ventilhus (7) fra dækslet ind i svømmerhuset med svømmerdysen (9) og dysenålen (15) og O-ringe (8)
    gruppe.add(omX(Y_DYSE, [[7, DÆKSEL.x1], [12.5, DÆKSEL.x1], [12.5, 4], [7, 4]], m.staalSnit));
    gruppe.add(omX(Y_DYSE, [[1.2, -22], [7, -22], [7, -10], [2.5, -10], [1.2, -12]], m.plast));
    const nålPos = -7.5; // dysenålen står lidt tilbage: dysen er lidt åben
    const nålGruppe = new T.Group(); // flyttes i opdater, når svømmeren går op og ned
    nålGruppe.add(omX(Y_DYSE, [[0.01, nålPos - 3.4], [2.3, nålPos - 1], [5, nålPos + 1.5], [5, nålPos + 9], [0.01, nålPos + 9]], m.plast));
    gruppe.add(nålGruppe);
    // O-ring (8) der, hvor ventilhuset sidder mod dækslet
    gruppe.add(omX(Y_DYSE, [[12.6, DÆKSEL.x1 + 0.2], [14.2, DÆKSEL.x1 + 0.2], [14.2, DÆKSEL.x1 + 1.8], [12.6, DÆKSEL.x1 + 1.8]], m.gummi));
    // Gaflen for enden af ventilhuset med stiften (6), armen drejer om
    const gaffel = new T.Mesh(new T.BoxGeometry(mm(10), mm(14), mm(10)), m.staalSnit);
    gaffel.position.set(mm(DREJ.x - 1), mm(DREJ.y + 3), 0);
    const stift = new T.Mesh(new T.CylinderGeometry(mm(1.6), mm(1.6), mm(14), 12), m.staal);
    stift.rotation.x = Math.PI / 2;
    stift.position.set(mm(DREJ.x), mm(DREJ.y), 0);
    gruppe.add(gaffel, stift);

    // Svømmerarm (4) med svømmeren og beslaget vipper om stiften; leddet (5) fra armen til dysenålen (vist hele).
    // Alt i vipperen er målt fra stiften.
    const vipper = new T.Group();
    vipper.position.set(mm(DREJ.x), mm(DREJ.y), 0);
    gruppe.add(vipper);
    const top = { x: SVØMMER.x - DREJ.x, y: SVØMMER.y + SVØMMER.ry - DREJ.y };
    const armL = Math.hypot(top.x, top.y);
    const arm = new T.Mesh(new T.BoxGeometry(mm(armL), mm(6), mm(3)), m.staal);
    arm.position.set(mm(top.x / 2), mm(top.y / 2), 0);
    arm.rotation.z = Math.atan2(top.y, top.x);
    // Beslaget, der holder svømmeren på armen (med splitpinden)
    const beslag = new T.Mesh(new T.BoxGeometry(mm(14), mm(9), mm(6)), m.staal);
    beslag.position.set(mm(top.x), mm(top.y + 1), 0);
    vipper.add(arm, beslag);
    const led = new T.Mesh(new T.BoxGeometry(mm(4), mm(12), mm(2.5)), m.staal);
    led.position.set(mm(nålPos + 10), mm((Y_DYSE + DREJ.y) / 2 + 1), 0);
    led.rotation.z = -0.35;
    gruppe.add(led);
    // Svømmer (2): hul, oval kugle af rustfrit stål, drejet om sin lodrette akse
    const skal: [number, number][] = [];
    for (let i = 0; i <= 24; i++) {
      const t = (Math.PI * i) / 24;
      skal.push([SVØMMER.rx * Math.sin(t) + 0.01, SVØMMER.y - DREJ.y + SVØMMER.ry * Math.cos(t)]);
    }
    for (let i = 24; i >= 0; i--) {
      const t = (Math.PI * i) / 24;
      skal.push([(SVØMMER.rx - 1.5) * Math.sin(t) + 0.01, SVØMMER.y - DREJ.y + (SVØMMER.ry - 1.5) * Math.cos(t)]);
    }
    vipper.add(omY(SVØMMER.x - DREJ.x, skal, m.staalSnit));

    // Kølemiddelvæsken i huset op til væskestanden og i den nederste studs (gennemsigtig)
    const væskeMat = m.olie.clone();
    væskeMat.clippingPlanes = snit;
    væskeMat.opacity = 0.4;
    const a0 = Math.asin(NIVEAU / (RI - 0.5));
    const væskeForm = new T.Shape();
    for (let i = 0; i <= 40; i++) {
      const a = Math.PI - a0 + ((Math.PI + 2 * a0) * i) / 40;
      const r = mm(RI - 0.5);
      if (i === 0) væskeForm.moveTo(r * Math.cos(a), r * Math.sin(a));
      else væskeForm.lineTo(r * Math.cos(a), r * Math.sin(a));
    }
    væskeForm.closePath();
    const væskeGeo = new T.ExtrudeGeometry(væskeForm, { depth: mm(HUS_L - HUS_T - FLANGE.x1), bevelEnabled: false, curveSegments: 40 });
    væskeGeo.rotateY(Math.PI / 2); // ekstrudering → x; formens x → −z
    const væske = new T.Mesh(væskeGeo, væskeMat);
    væske.position.x = mm(FLANGE.x1);
    const studsVæske = new T.Mesh(new T.CylinderGeometry(mm(STUDS_ID / 2 - 0.3), mm(STUDS_ID / 2 - 0.3), mm(H_STUDS - RI), 24), væskeMat);
    studsVæske.position.y = -mm((H_STUDS + RI) / 2);
    gruppe.add(væske, studsVæske);

    // Strømmen: væske ind fra niplen, ned forbi drøvleventilens sæde til den vandrette boring, gennem svømmerdysen ind
    // i huset, ned i væsken og ud gennem den nederste studs til fordamperen
    const vej: [number, number][] = [[X_PILOT - 14, Y_NIPPEL], [X_BLOK, Y_NIPPEL], [X_DROSSEL - 4, Y_NIPPEL], [X_DROSSEL, Y_NIPPEL - 6], [X_DROSSEL, 40], [X_DROSSEL + 2, Y_DYSE + 1], [-36, Y_DYSE], [-24, Y_DYSE], [-15, Y_DYSE], [-6, Y_DYSE + 0.5], [6, Y_DYSE - 6], [18, 8], [22, -6], [14, -30], [4, -52], [0, -H_STUDS], [0, -H_STUDS - 18]];
    const strøm = strømbånd(T, [vej.map(([x, y]) => [mm(x), mm(y), -mm(1.2)] as [number, number, number])], { start: TRYKFARVER.høj, midt: TRYKFARVER.midt, slut: TRYKFARVER.lav, midtVed: 0.5, radius: mm(2.2), fart: 0.22, antal: 30, opacitet: 0.9 });
    gruppe.add(strøm.gruppe);

    gruppe.updateMatrixWorld(true);
    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        svv_hus: p(120, R - HUS_T / 2),
        svv_studse: p(STUDS_ID / 2 + 1.5, 80),
        svv_daeksel: p((DÆKSEL.x0 + DÆKSEL.x1) / 2, -50),
        svv_nippel: p(X_NIPPEL + 2, Y_NIPPEL + 8),
        svv_drossel: p(X_DROSSEL + 11, BLOK.y1 + 10),
        svv_svoemmer: p(SVØMMER.x - SVØMMER.rx + 0.8, SVØMMER.y),
        svv_arm: p(50, DREJ.y + (top.y * (50 - DREJ.x)) / top.x, 1.5),
        svv_ventilhus: p(-5, Y_DYSE + 10),
        svv_dyse: p(-16, Y_DYSE + 4.5),
        koelemiddel: p(115, -38, -2),
        fordamptryk: p(130, 30, -2),
        svv_niveau: p(150, NIVEAU, -2),
      },
      lagObjekter: { tryk: [strøm.gruppe, væske, studsVæske] },
      kamera: { position: [0.55, 0.65, 2.7], mål: [0.1, 0.12, -0.1] },
      // Væskestanden svinger lidt: stiger den, løfter svømmeren armen, og dysenålen skubbes ind og lukker; falder den,
      // åbner dysen. Svømmeren følger standen, så armen drejer om stiften.
      opdater(t) {
        const φ = 0.035 * Math.sin(0.9 * t);
        vipper.rotation.z = φ;
        nålGruppe.position.x = -mm(35 * φ);
        væske.position.y = mm(φ * (SVØMMER.x - DREJ.x));
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        C: { punkt: p(X_PILOT, Y_NIPPEL), retning: new T.Vector3(-1, 0, 0), dn: 6 },
        D: { punkt: p(0, H_STUDS), retning: new T.Vector3(0, 1, 0), dn: 25 },
        E: { punkt: p(0, -H_STUDS), retning: new T.Vector3(0, -1, 0), dn: 25 },
      },
    };
  },
};

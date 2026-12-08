// Hydraulisk regulator (governor) Woodward UG-8 Dial, tegnet efter Woodward's manual 03040 rev. G: måltegningen
// (husets kvadrat, højden til husets top og til dækslet, bundflangen med hullerne, drivakslen, udgangsakslens højde,
// afstand bag midten og længde til hver side) og det skematiske diagram med manualens beskrivelse af virkemåden.
// Delenes placering og størrelse inde i huset er antaget; diagrammet viser dem kun skematisk. Rækkefølgen fra for til
// bag følger diagrammet fra venstre til højre: nåleventil og kompensationsstempler forrest, så fjederdrevet,
// pilotventilen og kuglehovedet, og bagest arbejdsstemplet, akkumulatorerne og udgangsakslen.
// Gulvet (bundflangens underside) er y = 0, drivakslen er lodret i x = z = 0, forsiden med skiverne vender mod +z,
// udgangsakslen ligger langs x. Huset er skåret væk i højre side (x > 0) bag forsiden, så skiverne er hele.
// Cylindrene inde i huset er skåret gennem deres akse, så stemplerne kan ses.
import type * as THREE from 'three';
import { drej, fjeder, materialer, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra måltegningen. Mål i mm.
const HUS = 123.8; // husets kvadrat
const Y_HUS = 288.1; // husets top
const Y_DÆKSEL = 318.3; // dækslets top
const FL_X = 146.1; // bundflangen
const FL_Z = 133.4;
const T_FL = 22.2;
const HUL_X = 125.4; // flangehullerne
const HUL_Z = 112.7;
const D_HUL = 11.1;
const D_STYR = 73.0; // styretappen under flangen
const D_DREVFL = 82.5;
const Y_DREV_NED = -61.8; // drivakslens ende under flangen
const D_DREV = 15.9;
const Y_UD = 238.1; // udgangsakslen over flangens underside
const Z_UD = -38.1; // og bag midten
const X_UD = 95.3; // udgangsakslens ende fra midten
const D_UD = 12.7;
const VANDRING = (42 * Math.PI) / 180; // udgangsakslen fra ingen til fuld brændstof
// Antaget
const VÆG = 6;
const Z_FRONT = 50; // forsiden er hel herfra ...
const Y_FRONT = 140; // ... over skiverne; under dem er højre halvdel skåret væk, så kompensationen ses
const P = { x: 0, z: 0 }; // drivakslen, bøsningen og pilotventilen
const R_BØS_GEAR = 18;
const L = { x: -20, z: 26 }; // fjederdrevet
const R_L_GEAR = 14.8;
const R_L_PINION = 10.4;
const B = { x: 0, z: -8 }; // kuglehovedet
const R_B_GEAR = 29;
const ARB = { x: 38, z: -8 }; // arbejdsstemplet
const AKK = [{ x: 11, z: -42 }, { x: 38, z: -42 }];
const KS = { x: 0, z: 44 }; // det lille kompensationsstempel
const KL = { x: 36, z: 40 }; // det store kompensationsstempel
const Y_SV = 150; // den svømmende arm
const ARM = 30; // udgangsakslens arm til arbejdsstemplet
const STATIKARM = 14;
const Y_STATIK = 276;
const OMEGA = 0.5;

export const regulator: Komponent = {
  id: 'regulator',
  titel: 'Hydraulisk regulator',
  beskrivelse: 'Hydraulisk-mekanisk hastighedsregulator til en dieselmotor, skåret op i højre side: centrifugalvægte på et kuglehoved måler omdrejningstallet mod en fjeder og flytter en pilotventil. Den sender olie under et arbejdsstempel, som drejer udgangsakslen og dermed brændstofstangen. To kompensationsstempler og en nåleventil gør reguleringen stabil.',
  fag: 'Forbrændingsmotorer',
  kilde: {
    titel: 'UG Dial Governor, Product Manual 03040',
    udgiver: 'Woodward',
    udgave: 'Revision G',
    url: 'https://www.woodward.com/products/wp-content/uploads/sites/3/2024/08/03040_G.pdf',
    model: 'UG-8 Dial',
    maal: [
      'Husets kvadrat, højden til husets top og til dækslet, bundflangen med hullerne og drivakslen (måltegningen)',
      'Udgangsakslens højde, afstand bag midten, længde til hver side og vandring fra ingen til fuld brændstof (måltegningen)',
      'Delene og deres forbindelser efter det skematiske diagram og manualens beskrivelse af virkemåden',
      'De fire skiver på forsiden, nåleventilen forneden og oliestandsglasset (måltegningen)',
    ],
    antaget: [
      'Delenes placering og størrelse inde i huset er antaget; manualen viser dem kun skematisk',
      'Lastbegrænsningens og statikindstillingens forbindelser inde i huset, kontraventilerne og oliekanalerne er ikke tegnet',
      'Bevægelsen viser en lastændring kvalitativt: farten falder, vægtene går ind, stemplet drejer udgangsakslen mod mere brændstof, og kompensationen lukker pilotventilen igen',
    ],
    stykliste: 'Det skematiske diagrams positionsliste',
  },
  dele: [
    { navn: 'Kuglehoved med centrifugalvægte', label: 'ug_kuglehoved' },
    { navn: 'Hastighedsfjeder', label: 'ug_fjeder' },
    { navn: 'Pilotventil', label: 'ug_pilot' },
    { navn: 'Roterende bøsning', label: 'ug_boesning' },
    { navn: 'Arbejdsstempel', label: 'ug_stempel' },
    { navn: 'Udgangsaksel', label: 'ug_aksel' },
    { navn: 'Statikarm', label: 'ug_statik' },
    { navn: 'Hastighedsindstilling', label: 'ug_hastighed' },
    { navn: 'Oliepumpe', label: 'ug_pumpe' },
    { navn: 'Akkumulatorer', label: 'ug_akku' },
    { navn: 'Stort kompensationsstempel', label: 'ug_kstor' },
    { navn: 'Lille kompensationsstempel', label: 'ug_klille' },
    { navn: 'Nåleventil', label: 'ug_naale' },
    { navn: 'Svømmende arm', label: 'ug_svoem' },
    { navn: 'Lastbegrænsning', label: 'ug_last' },
    { navn: 'Fjederdrev', label: 'ug_drev' },
  ],
  labels: [
    { id: 'ug_kuglehoved', lag: 'dele', gruppe: 'Regulering', navn: 'Kuglehoved', def: 'Regulatorens føler, som drejer i takt med motoren. Jo hurtigere den drejer, jo længere svinger vægtene ud og skubber trykklejet opad; går motoren langsommere, trækker fjederen dem ind igen.' },
    { id: 'ug_fjeder', lag: 'dele', gruppe: 'Regulering', navn: 'Hastighedsfjeder', def: 'Modvægten til vægtenes centrifugalkraft. Ligevægten mellem fjeder og vægte bestemmer det omdrejningstal, regulatoren holder; en strammere fjeder flytter ligevægten op til en højere fart.' },
    { id: 'ug_pilot', lag: 'dele', gruppe: 'Regulering', navn: 'Pilotventil', def: 'Ventilen, der styrer arbejdsstemplet. I midterstillingen dækker dens kant styreporten, og intet bevæger sig. Ændrer farten sig, flytter kuglehovedet ventilen ud af midten, og arbejdsstemplet får olie tilført eller tømt af, indtil ventilen er tilbage i midten.' },
    { id: 'ug_boesning', lag: 'dele', gruppe: 'Regulering', navn: 'Roterende bøsning', def: 'Bøsningen om pilotventilen er hele tiden i bevægelse, trukket af drivakslen. Fordi den aldrig står stille, kan selv en lille kraft fra kuglehovedet flytte ventilen. Bøsningen bærer også et af oliepumpens tandhjul.' },
    { id: 'ug_stempel', lag: 'dele', gruppe: 'Regulering', navn: 'Arbejdsstempel', def: 'Stemplet, der giver kraften til at flytte brændstofstangen. Undersiden er større end oversiden: med trykolie på begge sider løftes det, og med undersiden åben til sumpen presser olien på oversiden det ned. Op giver mere brændstof.' },
    { id: 'ug_aksel', lag: 'dele', gruppe: 'Regulering', navn: 'Udgangsaksel', def: 'Regulatorens udgang. Akslen stikker ud i begge sider af huset, så brændstofstangen kan kobles på, hvor det passer, og dens vinkel går fra stop til fuld brændstof.' },
    { id: 'ug_statik', lag: 'dele', gruppe: 'Regulering', navn: 'Statikarm', def: 'Statik betyder, at omdrejningstallet falder lidt, når lasten stiger. Armen giver den ved at slække fjederen en smule, når udgangsakslen går mod mere brændstof. Det gør, at generatorer i parallel fordeler lasten mellem sig.' },
    { id: 'ug_hastighed', lag: 'dele', gruppe: 'Regulering', navn: 'Hastighedsindstilling', def: 'Knappen skruer fjederens øverste ende op eller ned og ændrer det omdrejningstal, regulatoren holder. Med flere generatorer i parallel ændrer den i stedet lasten.' },
    { id: 'ug_pumpe', lag: 'dele', gruppe: 'Olie og kompensation', navn: 'Oliepumpe', def: 'Regulatoren har sit eget oliesystem og behøver ikke olie fra motoren. Pumpen er en tandhjulspumpe, og kontraventilerne sender trykket samme vej ud, også når motoren kører baglæns.' },
    { id: 'ug_akku', lag: 'dele', gruppe: 'Olie og kompensation', navn: 'Akkumulatorer', def: 'Et lille olielager under fjedertryk, der holder trykket jævnt, når arbejdsstemplet pludselig skal bruge meget olie. Bliver trykket for højt, skubbes stemplerne så langt, at de åbner til sumpen, så de også er overtryksventil.' },
    { id: 'ug_kstor', lag: 'dele', gruppe: 'Olie og kompensation', navn: 'Stort kompensationsstempel', def: 'Her begynder kompensationen: kompensationsarmen giver det store stempel en bevægelse, hver gang udgangsakslen drejer, og den olie, stemplet fortrænger, går direkte over til det lille stempel.' },
    { id: 'ug_klille', lag: 'dele', gruppe: 'Olie og kompensation', navn: 'Lille kompensationsstempel', def: 'Stemplet skubber pilotventilen tilbage mod midten, allerede inden motoren har nået den nye fart. Så giver regulatoren ikke for meget brændstof og pendler ikke; virkningen er en midlertidig statik.' },
    { id: 'ug_naale', lag: 'dele', gruppe: 'Olie og kompensation', navn: 'Nåleventil', def: 'Bestemmer, hvor hurtigt kompensationen slipper igen. Olien siver langsomt forbi nålen, det lille stempel finder tilbage til sin hvilestilling, og omdrejningstallet ender på det indstillede.' },
    { id: 'ug_svoem', lag: 'dele', gruppe: 'Olie og kompensation', navn: 'Svømmende arm', def: 'Armen forbinder stangen fra kuglehovedet, pilotventilens stempel og det lille kompensationsstempel, så begge kan flytte pilotventilen.' },
    { id: 'ug_last', lag: 'dele', gruppe: 'Olie og kompensation', navn: 'Lastbegrænsning', def: 'Et mekanisk stop, så regulatoren ikke kan give mere brændstof end indstillet. I den laveste stilling holder knappen pilotventilen oppe, og motoren stopper.' },
    { id: 'ug_drev', lag: 'dele', gruppe: 'Olie og kompensation', navn: 'Fjederdrev', def: 'Drevet med lamelfjedre trækkes af bøsningens tandhjul og driver kuglehovedet. Det andet hjul i oliepumpen sidder på det.' },
    { id: 'ug_trykolie', lag: 'tryk', navn: 'Trykolie', def: 'Pumpen fylder akkumulatorerne. Trykolien står altid over arbejdsstemplet og ved pilotventilen.' },
    { id: 'ug_styreolie', lag: 'tryk', navn: 'Styreolie', def: 'Gennem styreporten løber olie under arbejdsstemplet eller ud af det igen, alt efter hvor pilotventilen står.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 52; // 1 enhed = 52 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const husSnit = [new T.Plane(new T.Vector3(-1, 0, 0), 0), new T.Plane(new T.Vector3(0, 0, 1), -mm(Z_FRONT))];
    const m = materialer(T, { x: husSnit, z: husSnit, kryds: true });
    const hel = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.5, metalness: 0.3, side: T.DoubleSide, ...ekstra });
    // Skåret gennem sin egen akse: alt med x > x0 er væk
    const snitX = (farve: number, x0: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      hel(farve, { clippingPlanes: [new T.Plane(new T.Vector3(-1, 0, 0), mm(x0))], ...ekstra });
    const lak = m.hus.clone();
    lak.color.setHex(0x3e4652);
    const lakHel = hel(0x3e4652, { metalness: 0.1, roughness: 0.6 }); // bundflangen og bosserne er hele
    const lakFront = hel(0x3e4652, {
      metalness: 0.1, roughness: 0.6, clipIntersection: true,
      clippingPlanes: [new T.Plane(new T.Vector3(-1, 0, 0), 0), new T.Plane(new T.Vector3(0, 1, 0), -mm(Y_FRONT))],
    });
    const stål = hel(0x9aa3ad, { metalness: 0.6, roughness: 0.35 });
    const messing = hel(0xc9a24a, { metalness: 0.6, roughness: 0.35 });
    const skive = hel(0xf2f2ee, { metalness: 0, roughness: 0.8 });
    const mørk = hel(0x23262b, { metalness: 0.1, roughness: 0.7 });
    const gruppe = new T.Group();

    const V = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    type P3 = [number, number, number];
    // Drejet del om en lodret akse gennem (x, z): profil [r, y]
    const lodret = (profil: [number, number][], mat: THREE.Material, x = 0, z = 0, far: THREE.Object3D = gruppe, seg = 40) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.position.set(mm(x), 0, mm(z));
      g.add(drej(T, mmP(profil), mat, { segmenter: seg }));
      far.add(g);
      return g;
    };
    // Drejet del om en akse langs x gennem (y, z): profil [r, x]
    const langsX = (profil: [number, number][], mat: THREE.Material, y: number, z: number, far: THREE.Object3D = gruppe) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.position.set(0, mm(y), mm(z));
      g.add(drej(T, mmP(profil), mat, { segmenter: 32 }));
      far.add(g);
      return g;
    };
    // Drejet del om en akse langs z gennem (x, y): profil [r, z]
    const langsZ = (profil: [number, number][], mat: THREE.Material, x: number, y: number, far: THREE.Object3D = gruppe) => {
      const g = new T.Group();
      g.position.set(mm(x), mm(y), 0);
      g.add(drej(T, mmP(profil), mat, { segmenter: 32 }));
      far.add(g);
      return g;
    };
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), mat);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      far.add(me);
      return me;
    };
    // En bjælke mellem to punkter (til arme og led, der flytter sig)
    const bjælke = (b: number, h: number, mat: THREE.Material) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(b), mm(h), 1), mat);
      gruppe.add(me);
      return (a: P3, c: P3) => {
        const pa = V(...a);
        const pc = V(...c);
        me.position.copy(pa).add(pc).multiplyScalar(0.5);
        me.scale.z = pa.distanceTo(pc);
        me.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), pc.clone().sub(pa).normalize());
      };
    };
    // Tandhjul: en skive med tænder langs kanten
    const tandhjul = (r: number, y0: number, y1: number, tænder: number, mat: THREE.Material, far: THREE.Object3D, hul = 0) => {
      lodret([[hul, y0], [r - 2, y0], [r - 2, y1], [hul, y1]], mat, 0, 0, far, 32);
      for (let i = 0; i < tænder; i++) {
        const v = (i * 2 * Math.PI) / tænder;
        const t = new T.Mesh(new T.BoxGeometry(mm(4), mm(y1 - y0), mm(2.6)), mat);
        t.position.set(mm((r - 1) * Math.cos(v)), mm((y0 + y1) / 2), mm((r - 1) * Math.sin(v)));
        t.rotation.y = -v;
        far.add(t);
      }
    };

    // Huset: bundflange, kappe med vægge, dæksel og hætte; styretap, flange og drivaksel under flangen
    kasse(-FL_X / 2, FL_X / 2, 0, T_FL, -FL_Z / 2, FL_Z / 2, lakHel);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) lodret([[0, -0.5], [D_HUL / 2, -0.5], [D_HUL / 2, T_FL + 0.5], [0, T_FL + 0.5]], mørk, (sx * HUL_X) / 2, (sz * HUL_Z) / 2, gruppe, 16);
    const h = HUS / 2;
    for (const [x0, x1, z0, z1] of [[-h, -h + VÆG, -h, h], [-h + VÆG, h - VÆG, -h, -h + VÆG]]) kasse(x0, x1, T_FL, Y_HUS, z0, z1, lak);
    kasse(h - VÆG, h, Y_FRONT, Y_HUS, -h, h, lak); // højre væg: kun den forreste kant over skiverne er tilbage
    kasse(-h + VÆG, h - VÆG, T_FL, Y_HUS, h - VÆG, h, lakFront);
    kasse(-h, h, Y_HUS, Y_HUS + 10, -h, h, lak);
    lodret([[0, Y_HUS + 10], [20, Y_HUS + 10], [20, Y_DÆKSEL - 4], [16, Y_DÆKSEL], [0, Y_DÆKSEL]], mørk, 0, 0, gruppe, 32);
    lodret([[0, -14], [D_STYR / 2, -14], [D_STYR / 2, 0.5], [0, 0.5]], lakHel, 0, 0, gruppe, 48);
    lodret([[0, -24], [D_DREVFL / 2, -24], [D_DREVFL / 2, -14], [0, -14]], lakHel, 0, 0, gruppe, 48);
    // Bosserne til udgangsakslen i siderne, og pumpehuset forneden (skåret med huset)
    for (const s of [-1, 1]) langsX([[0, s > 0 ? h - 2 : -h - 8], [16, s > 0 ? h - 2 : -h - 8], [16, s > 0 ? h + 8 : -h + 2], [0, s > 0 ? h + 8 : -h + 2]], lakHel, Y_UD, Z_UD);
    kasse(-40, 22, T_FL, 58, -22, 46, lak);
    // Forsiden: navneplade, fire skiver med knapper (statik, hastighed, lastbegrænsning, hastighedsviser),
    // nåleventilen og kompensationsviseren forneden og oliestandsglasset i højre side
    kasse(-46, 46, 140, 268, h, h + 1.5, skive);
    const knapper = [[-28, 217], [28, 217], [-28, 160], [28, 160]];
    for (const [x, y] of knapper) {
      langsZ([[0, h + 1.5], [17, h + 1.5], [17, h + 3], [0, h + 3]], skive, x, y);
      langsZ([[0, h + 3], [8, h + 3], [8, h + 13], [6, h + 15], [0, h + 15]], mørk, x, y);
      kasse(x - 1, x + 1, y + 6, y + 16, h + 3, h + 4, hel(0xd2453b));
    }
    kasse(6, 26, 64, 86, h - VÆG, h, stål); // nåleventilens blok med kanalerne til kompensationscylindrene
    langsZ([[0, h], [7, h], [7, h + 6], [0, h + 6]], stål, 16, 75);
    langsZ([[0, h + 6], [4, h + 6], [4, h + 16], [0, h + 16]], messing, 16, 75);
    langsZ([[0, h], [6, h], [6, h + 4], [0, h + 4]], mørk, -28, 75);
    langsX([[0, h], [7, h], [7, h + 10], [0, h + 10]], hel(0x9cc8e6, { transparent: true, opacity: 0.6, depthWrite: false }), 255, 54);

    // Drivakslen, den roterende bøsning med pumpehjulet og pilotventilen
    const bøsning = new T.Group();
    gruppe.add(bøsning);
    lodret([[0, Y_DREV_NED], [D_DREV / 2, Y_DREV_NED], [D_DREV / 2, -24], [11, -24], [11, 42], [0, 42]], stål, 0, 0, bøsning);
    const bøsMat = snitX(0xb7bcc4, 0);
    lodret([[6.5, 56], [12, 56], [12, 142], [6.5, 142]], bøsMat, 0, 0, bøsning);
    tandhjul(R_BØS_GEAR, 42, 56, 16, bøsMat, bøsning);
    const pilot = new T.Group();
    gruppe.add(pilot);
    lodret([[0, 60], [6.3, 60], [6.3, 70], [3, 70], [3, 90], [6.3, 90], [6.3, 98], [3, 98], [3, Y_SV - 2], [0, Y_SV - 2]], stål, P.x, P.z, pilot);

    // Fjederdrevet: hjul i pumpen, lamelfjederhuset og drevet til kuglehovedet
    const drev = new T.Group();
    drev.position.set(mm(L.x), 0, mm(L.z));
    gruppe.add(drev);
    tandhjul(R_L_GEAR, 42, 56, 13, stål, drev);
    lodret([[0, 56], [5, 56], [5, 168], [0, 168]], stål, 0, 0, drev);
    lodret([[0, 86], [9, 86], [9, 124], [0, 124]], hel(0x6f7987), 0, 0, drev);
    tandhjul(R_L_PINION, 166, 178, 9, stål, drev);

    // Kuglehovedet med hjul, to centrifugalvægte, trykleje og hastighedsstang; fjederen og fjederproppen ovenover
    const kugle = new T.Group();
    kugle.position.set(mm(B.x), 0, mm(B.z));
    gruppe.add(kugle);
    tandhjul(R_B_GEAR, 172, 178, 25, messing, kugle, 3.5);
    lodret([[3, 178], [16, 178], [16, 194], [3, 194]], messing, 0, 0, kugle);
    const vægte: THREE.Group[] = [];
    for (const s of [-1, 1]) {
      const v = new T.Group();
      v.position.set(mm(s * 14), mm(196), 0);
      kugle.add(v);
      kasse(s * 2 - 3, s * 2 + 3, -2, 24, -5, 5, stål, v);
      kasse(s > 0 ? -12 : -2, s > 0 ? 2 : 12, 14, 19, -4, 4, stål, v); // tåen ind under trykklejet
      vægte.push(v);
    }
    const stang = new T.Group();
    gruppe.add(stang);
    lodret([[0, Y_SV], [2.5, Y_SV], [2.5, 214], [9, 214], [9, 218], [0, 218]], stål, B.x, B.z, stang);
    const fjederG = new T.Group();
    fjederG.position.set(mm(B.x), mm(246), mm(B.z));
    fjederG.rotation.x = Math.PI / 2; // z → −y
    fjederG.add(fjeder(T, mm(8), mm(1.2), 0, mm(28), 6, hel(0x8c96a3, { metalness: 0.7 })));
    gruppe.add(fjederG);
    // Fjederproppen sættes af hastighedsindstillingen; skruen gennem den med fjedersædet flyttes af statikarmen
    kasse(B.x - 11, B.x + 11, 252, 266, B.z - 11, B.z + 11, messing);
    const skrue = new T.Group();
    gruppe.add(skrue);
    lodret([[0, 246], [9, 246], [9, 249], [3, 249], [3, Y_STATIK - 3], [0, Y_STATIK - 3]], stål, B.x, B.z, skrue, 24);
    // Hastighedsindstillingen: akslen fra knappen med et drev, der går i en tandstang på fjederproppen
    const [xKnap, yKnap] = [28, 217];
    langsZ([[0, 0], [3, 0], [3, h + 3], [0, h + 3]], stål, xKnap, yKnap);
    langsZ([[0, 0], [6, 0], [6, 6], [0, 6]], messing, xKnap, yKnap);
    kasse(19, 22, 205, 266, 0, 6, messing);
    kasse(B.x + 11, 22, 255, 265, -2, 3, messing);

    // Statikarmen øverst: fra leddet til udgangsakslen over et omdrejningspunkt til skruen; den vipper med akslen
    const statikArm = bjælke(4, 6, stål);
    kasse(-4, 4, Y_STATIK + 3, Y_HUS, -24, -16, stål);

    // Udgangsakslen med arm til arbejdsstemplet og arm til statikken; den drejer om sin akse
    const udgang = new T.Group();
    udgang.position.set(0, mm(Y_UD), mm(Z_UD));
    gruppe.add(udgang);
    langsX([[0, -X_UD], [D_UD / 2, -X_UD], [D_UD / 2, X_UD], [0, X_UD]], stål, 0, 0, udgang);
    kasse(ARB.x - 6, ARB.x + 6, -5, 5, -6, ARM + 5, stål, udgang);
    kasse(-4, 4, -4, 4, -STATIKARM - 4, 6, stål, udgang);
    langsX([[0, 22], [3.5, 22], [3.5, 48], [0, 48]], stål, 0, ARM, udgang); // tappen til stemplet og kompensationsarmen
    const statikLed = bjælke(4, 4, stål);

    // Arbejdsstemplet (differensstempel): cylinderen skåret gennem aksen; stemplet og stangen flytter sig
    lodret([[0, T_FL], [15, T_FL], [15, 165], [6.2, 165], [6.2, 160], [13.2, 160], [13.2, T_FL + 4], [0, T_FL + 4]], snitX(0x6f7987, ARB.x), ARB.x, ARB.z);
    const arb = new T.Group();
    gruppe.add(arb);
    lodret([[0, 112], [13, 112], [13, 124], [6, 124], [6, 236], [0, 236]], stål, ARB.x, ARB.z, arb);

    // Akkumulatorerne: to cylindre med fjeder og stempel, skåret gennem aksen
    for (const a of AKK) {
      lodret([[0, T_FL], [13, T_FL], [13, 140], [0, 140], [0, 136], [11.2, 136], [11.2, T_FL + 4], [0, T_FL + 4]], snitX(0x6f7987, a.x), a.x, a.z);
      lodret([[0, 62], [11, 62], [11, 70], [0, 70]], stål, a.x, a.z);
      const f = new T.Group();
      f.position.set(mm(a.x), mm(70), mm(a.z));
      f.rotation.x = -Math.PI / 2;
      f.add(fjeder(T, mm(8), mm(1.3), 0, mm(66), 8, hel(0x8c96a3, { metalness: 0.7 })));
      gruppe.add(f);
    }

    // Kompensationen: stort og lille stempel i hver sin cylinder, kompensationsarmen over et omdrejningspunkt og
    // den svømmende arm til pilotventilen og hastighedsstangen
    lodret([[0, 58], [15, 58], [15, 152], [3.4, 152], [3.4, 149], [12.2, 149], [12.2, 62], [0, 62]], snitX(0x6f7987, KL.x), KL.x, KL.z);
    lodret([[0, 58], [10, 58], [10, 142], [2.9, 142], [2.9, 139], [8.2, 139], [8.2, 62], [0, 62]], snitX(0x6f7987, KS.x), KS.x, KS.z);
    const kStor = new T.Group();
    gruppe.add(kStor);
    lodret([[0, 104], [12, 104], [12, 114], [3, 114], [3, 162], [0, 162]], stål, KL.x, KL.z, kStor);
    const kLille = new T.Group();
    gruppe.add(kLille);
    lodret([[0, 112], [8, 112], [8, 120], [2.5, 120], [2.5, Y_SV], [0, Y_SV]], stål, KS.x, KS.z, kLille);
    kasse(KL.x - 4, KL.x + 4, 196, 204, 16, h, stål); // omdrejningspunktet bæres fra forsiden
    const kompArm = bjælke(4, 5, stål);
    const svømArm = bjælke(4, 5, stål);

    // Strømmene: trykolie fra pumpen til akkumulatorerne og over arbejdsstemplet; styreolie fra pilotventilens port
    // under arbejdsstemplet. De ligger lige foran snitfladerne.
    const Pb = (pkt: P3[]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as P3);
    const tryk = strømbånd(T, [Pb([[3, 49, 14], [3, 49, -26], [AKK[0].x + 3, 46, AKK[0].z], [AKK[1].x + 3, 46, AKK[1].z], [ARB.x + 3, 46, -30], [ARB.x + 16, 100, -24], [ARB.x + 3, 150, -16], [ARB.x + 3, 156, ARB.z]])], {
      start: TRYKFARVER.høj, radius: mm(2.5), fart: 0.3, antal: 10, opacitet: 0.9,
    });
    const styr = strømbånd(T, [Pb([[3, 94, 9], [3, 80, 9], [16, 58, 0], [ARB.x + 3, 58, -2], [ARB.x + 3, 80, ARB.z]])], {
      start: TRYKFARVER.midt, radius: mm(2.5), fart: 0.3, antal: 6, opacitet: 0.9,
    });
    gruppe.add(tryk.gruppe, styr.gruppe);

    // Ankre (nogle følger med bevægelsen)
    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    const ankerPilot = p(0, 94, 0);
    const ankerStempel = p(ARB.x, 118, ARB.z);
    const ankerKStor = p(KL.x, 109, KL.z);
    const ankerKLille = p(KS.x, 116, KS.z);
    const ankerSvøm = p(0, Y_SV, 4);

    // Bevægelsen: lasten stiger og falder; farten falder lidt, når lasten stiger, og stemplet følger efter
    const opdaterLed = (t: number) => {
      const last = Math.sin(OMEGA * t);
      const fart = -last; // afvigelse fra den indstillede fart
      const s = 8 * Math.sin(OMEGA * t - 0.8); // arbejdsstemplet
      // Det lille kompensationsstempel: arealforholdet giver et større slag end det store stempels, og nåleventilen
      // lader det glide tilbage, så det fører foran arbejdsstemplet
      const lille = 11 * Math.sin(OMEGA * t + 0.1);
      const yB = Y_SV + 3 * fart;
      const yS = Y_SV + lille;
      const yP = yB + (yS - yB) * ((P.z - B.z) / (KS.z - B.z));
      const vinkel = Math.max(-VANDRING / 2, Math.min(VANDRING / 2, Math.asin(s / ARM)));
      const drej = OMEGA * t * 8;
      bøsning.rotation.y = drej;
      drev.rotation.y = (-drej * R_BØS_GEAR) / R_L_GEAR;
      kugle.rotation.y = (drej * R_BØS_GEAR * R_L_PINION) / (R_L_GEAR * R_B_GEAR);
      vægte[0].rotation.z = -0.12 * fart;
      vægte[1].rotation.z = 0.12 * fart;
      stang.position.y = mm(yB - Y_SV);
      pilot.position.y = mm(yP - Y_SV);
      arb.position.y = mm(s);
      udgang.rotation.x = -vinkel;
      kLille.position.y = mm(lille);
      // Statikken: leddet fra armen bag udgangsakslen vipper statikarmen om sit omdrejningspunkt (z = −20), og skruen
      // med fjedersædet går den modsatte vej. Mere brændstof giver mindre forspænding og lidt lavere fart.
      const zBag = Z_UD - STATIKARM;
      const Δ = -STATIKARM * Math.sin(vinkel);
      const k = Δ / (zBag - -20);
      const yArm = (z: number) => Y_STATIK + k * (z + 20);
      statikLed([0, Y_UD + Δ, Z_UD - STATIKARM * Math.cos(vinkel)], [0, Y_STATIK + Δ, zBag]);
      statikArm([0, yArm(zBag - 3), zBag - 3], [0, yArm(B.z + 4), B.z + 4]);
      const sæde = 246 + yArm(B.z) - Y_STATIK;
      skrue.position.y = mm(sæde - 246);
      fjederG.position.y = mm(sæde);
      fjederG.scale.z = (sæde - (218 + yB - Y_SV)) / 28;
      // Kompensationsarmen fra tappen på udgangsakslens arm gennem omdrejningspunktet til det store stempels stang
      const yTap = Y_UD + ARM * Math.sin(vinkel);
      const zTap = Z_UD + ARM * Math.cos(vinkel);
      const yStor = 200 + ((200 - yTap) * (KL.z - 16)) / (16 - zTap);
      kStor.position.y = mm(yStor - 162);
      kompArm([KL.x, yTap, zTap], [KL.x, yStor, KL.z]);
      // Den svømmende arm: en ret linje fra hastighedsstangen over pilotventilen til det lille stempels stang
      const ud = 4 / (KS.z - B.z);
      svømArm([0, yB - (yS - yB) * ud, B.z - 4], [0, yS + (yS - yB) * ud, KS.z + 4]);
      ankerPilot.y = mm(94 + yP - Y_SV);
      ankerStempel.y = mm(118 + s);
      ankerKStor.y = mm(109 + yStor - 162);
      ankerKLille.y = mm(116 + lille);
      ankerSvøm.y = mm(yB + (yS - yB) * ((4 - B.z) / (KS.z - B.z)));
    };
    opdaterLed(0);

    return {
      gruppe,
      ankre: {
        ug_kuglehoved: p(B.x + 16, 186, B.z),
        ug_fjeder: p(B.x + 8, 236, B.z),
        ug_pilot: ankerPilot,
        ug_boesning: p(0, 125, 9),
        ug_stempel: ankerStempel,
        ug_aksel: p(X_UD - 10, Y_UD + D_UD / 2, Z_UD),
        ug_statik: p(0, Y_STATIK + 3, -34),
        ug_hastighed: p(28, 217, h + 15),
        ug_pumpe: p(0, 49, 14),
        ug_akku: p(AKK[1].x, 100, AKK[1].z),
        ug_kstor: ankerKStor,
        ug_klille: ankerKLille,
        ug_naale: p(16, 75, h + 16),
        ug_svoem: ankerSvøm,
        ug_last: p(-28, 160, h + 15),
        ug_drev: p(L.x + 10, 172, L.z),
        ug_trykolie: p(AKK[0].x + 3, 46, AKK[0].z),
        ug_styreolie: p(16, 58, 0),
      },
      lagObjekter: { tryk: [tryk.gruppe, styr.gruppe] },
      kamera: { position: [9.3, 7.1, 6.6], mål: [0.1, 2.4, 0] },
      opdater(t) {
        opdaterLed(t);
        tryk.opdater(t);
        styr.opdater(t);
      },
    };
  },
};

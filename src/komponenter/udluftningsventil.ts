// Udluftningsventil (automatisk udlufter med svømmer) Caleffi MINICAL 5021 med automatisk afspærring, tegnet efter Caleffis
// tekniske ark 01054/19: måltabellen (gevind, højde, dækslets diameter og gevindlængde for 50213), materialelisten og
// snittegningen (hus og dæksel med O-ring, svømmer, vippearm på et beslag, ventilspindel med kegle mod en O-ring og fjeder
// i et tårn med hætte, afspærring med kontraventil og fjeder, der lukker, når udlufteren skrues af). Delene er skaleret
// fra snittegningen med dækslets diameter; snittegningen viser hætten med hygroskopisk patron, her er tegnet den
// almindelige hætte, så højden passer med måltabellen. Svømmerens skrå top er tegnet som en kegle.
// y er op langs husets akse, y = 0 er gevindets underkant. Ventilen sidder forskudt mod −x som på snittegningen.
// Ventilen er skåret i halve gennem husets og ventilens akser (z > 0 er væk).
import type * as THREE from 'three';
import { drej, fjeder, sekskant, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet. Mål i mm.
const D_DÆKSEL = 48;
const HØJDE = 96;
const L_GEVIND = 11;
// Skaleret fra snittegningen
const X_V = -11.15; // ventilens akse
const R_HUS = 20.9;
const R_HUS_I = 19.2;
const Y_BUND = 26.8; // husets underside
const Y_TOP = 69.0; // husets kant under dækslet
const Y_PLADE0 = 69.7; // dækslets underside
const Y_PLADE1 = 73.2;
const Y_SÆDE = 70.0; // O-ringen, ventilen lukker imod
const Y_SVØM0 = 39.0; // svømmerens bund i øverste stilling
const H_SVØM = 23.2;
const R_SVØM = 16.7;
const X_LEJE = -16.3; // vippearmens drejepunkt
const Y_LEJE = 64.3;
const X_ØRE = 14.3; // hvor vippearmen hænger i svømmeren
const Y_ØRE = 65.9;
const Y_VAND = 59.8; // vandstanden, når ventilen lukker
// Antaget
const SPIL = 0.27; // fra vippearmen ned til spindlens krave, når ventilen er lukket

export const udluftningsventil: Komponent = {
  id: 'udluftningsventil',
  titel: 'Udluftningsventil',
  beskrivelse: 'Automatisk udluftningsventil med svømmer, skåret i halve. Luft fra anlægget samler sig foroven i huset og trykker vandet ned, så svømmeren synker. Via en vippearm trykker den ventilspindlen ned, så ventilen åbner og luften slipper ud; når vandet stiger igen, løfter svømmeren armen, og fjederen skubber ventilen op mod sædet.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'Automatic air vents MINICAL – VALCAL, series 5020, 5021, 5022',
    udgiver: 'Caleffi',
    udgave: '01054/19 GB',
    url: 'https://www.caleffi.com/sites/default/files/media/external-file/01054_EN.pdf',
    model: '5021 MINICAL, kode 50213',
    maal: [
      'Gevind, samlet højde, dækslets diameter og gevindlængde (måltabellen for udlufteren med afspærring)',
      'Hus og dæksel af messing, svømmer af PP, ventilspindel af messing, fjeder af rustfrit stål, tætninger af EPDM og afspærringens tætning af PTFE (materialelisten)',
      'Svømmer, vippearm, ventilspindel med kegle og fjeder, dæksel med O-ring og afspærring med kontraventil (snittegningen), største arbejdstryk og udblæsningstryk (specifikationerne)',
    ],
    antaget: [
      'Delene er skaleret fra snittegningen; vippearmens spil og ventilens åbning er antaget, og hætten er tegnet løsnet, som den skal stå under drift',
      'Hætten er den almindelige, ikke den hygroskopiske på snittegningen, og svømmerens skrå top er tegnet som en kegle',
    ],
    stykliste: 'Materialelisten og snittegningen',
  },
  dele: [
    { navn: 'Hus', label: 'uv_hus' },
    { navn: 'Dæksel med O-ring', label: 'uv_daeksel' },
    { navn: 'Svømmer', label: 'uv_svoemmer' },
    { navn: 'Vippearm på beslag', label: 'uv_arm' },
    { navn: 'Ventilspindel med kegle', label: 'uv_spindel' },
    { navn: 'Fjeder', label: 'uv_fjeder' },
    { navn: 'Hætte', label: 'uv_haette' },
    { navn: 'Automatisk afspærring', label: 'uv_afsp' },
    { navn: 'Kontraventil med fjeder', label: 'uv_kontra' },
    { navn: 'Tætninger', label: 'uv_taet' },
  ],
  labels: [
    { id: 'uv_hus', lag: 'dele', gruppe: 'Udlufter', navn: 'Hus', def: 'Huset af messing samler luften foroven. Udlufteren skal stå lodret på et højt punkt i anlægget, hvor luften samler sig.' },
    { id: 'uv_daeksel', lag: 'dele', gruppe: 'Udlufter', navn: 'Dæksel', def: 'Dækslet er skruet på huset og tætner med en O-ring. Ventilen, vippearmen og beslaget sidder i dækslet.' },
    { id: 'uv_svoemmer', lag: 'dele', gruppe: 'Udlufter', navn: 'Svømmer', def: 'Svømmeren af plast flyder i vandet. Når luft trykker vandet ned, synker den, og dens vægt trækker i vippearmen.' },
    { id: 'uv_arm', lag: 'dele', gruppe: 'Udlufter', navn: 'Vippearm', def: 'Armen drejer om et beslag tæt ved ventilen. Den lange arm til svømmeren giver en stor kraft på spindlen, så ventilen kan åbne mod trykket i anlægget.' },
    { id: 'uv_spindel', lag: 'dele', gruppe: 'Udlufter', navn: 'Ventilspindel', def: 'Spindlen har en skive, der lukker mod en O-ring, og en kegle, der styrer den i hullet. Når vippearmen trykker kraven ned, åbner skiven, og luften slipper ud.' },
    { id: 'uv_fjeder', lag: 'dele', gruppe: 'Udlufter', navn: 'Fjeder', def: 'Fjederen skubber spindlen op, så ventilen lukker, når svømmeren igen bærer vippearmen.' },
    { id: 'uv_haette', lag: 'dele', gruppe: 'Udlufter', navn: 'Hætte', def: 'Hætten skal løsnes under drift, så luften kan komme ud gennem gevindet. Lukker man den, virker udlufteren ikke.' },
    { id: 'uv_afsp', lag: 'dele', gruppe: 'Afspærring', navn: 'Afspærring', def: 'Afspærringen sidder mellem anlægget og udlufteren. Når udlufteren er skruet i, trykker den kontraventilen ned, så vandet kan komme op.' },
    { id: 'uv_kontra', lag: 'dele', gruppe: 'Afspærring', navn: 'Kontraventil', def: 'Skrues udlufteren af, skubber fjederen skiven op og trækker ventilen op mod sædet, og afspærringen lukker, så man kan skifte udlufteren uden at tømme anlægget.' },
    { id: 'uv_taet', lag: 'dele', gruppe: 'Afspærring', navn: 'Tætninger', def: 'O-ringe af EPDM tætner dæksel, ventil og afspærring, og afspærringens tætning af PTFE på gevindet tætner mod fittingen.' },
    { id: 'uv_luft', lag: 'tryk', navn: 'Luftlomme', def: 'Luftbobler fra vandet stiger op og samler sig under dækslet. Jo mere luft, jo længere ned står vandet.' },
    { id: 'uv_vand', lag: 'tryk', navn: 'Vand', def: 'Vandet fra anlægget står i huset og bærer svømmeren.' },
    { id: 'uv_ud', lag: 'tryk', navn: 'Udluftning', def: 'Luften står under anlæggets tryk, så når ventilen åbner, strømmer den ud forbi skiven og op gennem tårnet til hætten.' },
    { id: 'uv_pmax', lag: 'effekt', navn: 'Højeste udblæsningstryk', symbol: 'p', enhed: 'bar', def: 'Over dette tryk kan svømmerens vægt ikke åbne ventilen mod trykket på skiven. Udlufteren tåler et højere arbejdstryk, men lukker så ikke luften ud.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 13; // 1 enhed = 13 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.45, metalness: 0.45, side: T.DoubleSide, clippingPlanes: snit, ...ekstra });
    const messing = mat(0xd6b04e, { metalness: 0.6, roughness: 0.35 });
    const pp = mat(0xd9dadc, { metalness: 0.05, roughness: 0.6 });
    const stål = mat(0xb8c0c8, { metalness: 0.7, roughness: 0.3 });
    const sort = mat(0x1e2023, { roughness: 0.8, metalness: 0.05 });
    const hvid = mat(0xf2f2ee, { metalness: 0.05, roughness: 0.6 });
    const gruppe = new T.Group();

    const lodret = (profil: [number, number][], m: THREE.Material, x = 0, far: THREE.Object3D = gruppe, seg = 48) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.position.x = mm(x);
      g.add(drej(T, mmP(profil), m, { segmenter: seg }));
      far.add(g);
      return g;
    };
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), m);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      far.add(me);
      return me;
    };
    const oRing = (r: number, rTvær: number, y: number, x = 0, m: THREE.Material = sort, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.TorusGeometry(mm(r), mm(rTvær), 12, 40), m);
      me.rotation.x = Math.PI / 2;
      me.position.set(mm(x), mm(y), 0);
      far.add(me);
      return me;
    };

    // Huset med bundtap, gevind til afspærringen og gevind foroven til dækslet
    lodret([[R_HUS_I, Y_TOP], [R_HUS_I, 28.3], [6.5, 28.3], [4.1, 22.0], [4.1, 13.1], [8.6, 13.1], [8.6, 22.3], [7.0, 22.3], [7.0, 24.4], [12.6, 24.4], [12.6, Y_BUND], [18.3, Y_BUND], [20.2, 27.5], [R_HUS, 29.4], [R_HUS, 63.4], [21.7, 63.4], [21.7, Y_TOP]], messing);
    // Dækslet: en plade med hul til ventilen, en kant med gevind, og tårnet til ventilen; hætten foroven
    const plade = new T.Shape(new T.Path().absarc(0, 0, mm(D_DÆKSEL / 2), 0, Math.PI * 2, false).getPoints(64));
    plade.holes.push(new T.Path().absarc(mm(X_V), 0, mm(2.5), 0, Math.PI * 2, true));
    const pladeMesh = new T.Mesh(new T.ExtrudeGeometry(plade, { depth: mm(Y_PLADE1 - Y_PLADE0), bevelEnabled: false, curveSegments: 32 }), messing);
    pladeMesh.rotation.x = -Math.PI / 2;
    pladeMesh.position.y = mm(Y_PLADE0);
    gruppe.add(pladeMesh);
    lodret([[21.8, 63.4], [D_DÆKSEL / 2, 63.4], [D_DÆKSEL / 2, Y_PLADE0], [21.8, Y_PLADE0]], messing);
    oRing(20.3, 0.6, (Y_TOP + Y_PLADE0) / 2);
    lodret([[2.9, Y_PLADE1], [7.0, Y_PLADE1], [7.0, 76.0], [5.6, 76.0], [5.6, 86.0], [2.9, 86.0]], messing, X_V, gruppe, 32); // tårnet
    lodret([[2.6, 67.7], [3.8, 67.7], [3.8, Y_PLADE0], [2.6, Y_PLADE0]], messing, X_V, gruppe, 32); // buret under dækslet
    oRing(1.95, 0.5, Y_SÆDE, X_V);
    lodret([[0, HØJDE - 1.5], [6.0, HØJDE - 1.5], [6.0, 85.5], [6.8, 85.5], [6.8, HØJDE + 1.5], [0, HØJDE + 1.5]], sort, X_V, gruppe, 32); // hætten, løsnet en omgang
    // Beslaget med vippearmens drejetap
    kasse(-17.5, -15.2, 62.5, Y_PLADE0, -1.5, 1.5, stål);
    const tap = new T.Mesh(new T.CylinderGeometry(mm(0.6), mm(0.6), mm(4), 12), stål);
    tap.rotation.x = Math.PI / 2;
    tap.position.set(mm(X_LEJE), mm(Y_LEJE), 0);
    gruppe.add(tap);

    // Ventilen: spindel med fjedersæde foroven, kegle med skive mod O-ringen og krave forneden; den bevæger sig
    const ventil = new T.Group();
    gruppe.add(ventil);
    lodret([[0, 63.7], [0.6, 63.7], [0.6, 82.6], [0, 82.6]], messing, X_V, ventil, 16);
    lodret([[0.6, 80.6], [2.4, 80.6], [2.4, 81.4], [0.6, 81.4]], messing, X_V, ventil, 24);
    lodret([[0.6, 68.75], [2.3, 68.75], [2.3, 69.45], [1.3, 69.45], [0.7, 70.8], [0.6, 70.8]], messing, X_V, ventil, 24);
    lodret([[0, 61.0], [1.0, 61.0], [1.65, 61.6], [1.65, 63.7], [0, 63.7]], messing, X_V, ventil, 24);
    const fjG = new T.Group();
    fjG.position.set(mm(X_V), mm(Y_PLADE1), 0);
    fjG.rotation.x = -Math.PI / 2;
    fjG.add(fjeder(T, mm(2.2), mm(0.35), 0, mm(80.6 - Y_PLADE1), 6, stål));
    gruppe.add(fjG);

    // Vippearmen og svømmeren med øret, armen hænger i
    const armL = Math.hypot(X_ØRE - X_LEJE, Y_ØRE - Y_LEJE);
    const arm = new T.Group();
    arm.position.set(mm(X_LEJE), mm(Y_LEJE), 0);
    gruppe.add(arm);
    const armHæld = new T.Group();
    armHæld.rotation.z = Math.atan2(Y_ØRE - Y_LEJE, X_ØRE - X_LEJE);
    for (const z of [-1.2, 1.2]) {
      const ben = new T.Mesh(new T.BoxGeometry(mm(armL + 2), mm(1.2), mm(0.7)), stål); // en gaffel, spindlen går imellem
      ben.position.set(mm(armL / 2), 0, mm(z));
      armHæld.add(ben);
    }
    arm.add(armHæld);
    const svømmer = new T.Group();
    gruppe.add(svømmer);
    lodret([[0, Y_SVØM0], [13.7, Y_SVØM0], [15.9, Y_SVØM0 + 0.8], [R_SVØM, Y_SVØM0 + 3], [R_SVØM, 56.0], [6.0, Y_SVØM0 + H_SVØM], [0, Y_SVØM0 + H_SVØM]], pp, 0, svømmer);
    kasse(12.0, 16.5, 57.4, 68.3, -1.5, 1.5, pp, svømmer); // øret

    // Afspærringen: sekskantet hus med gevindstuds forneden, kontraventil med fjeder og O-ringe
    const seks = new T.Group();
    seks.rotation.x = -Math.PI / 2;
    seks.add(sekskant(T, mm(11.6), mm(13.1), mm(24.4), messing, mm(8.6)));
    gruppe.add(seks);
    lodret([[3.8, 0], [8.3, 0], [8.3, 5.0], [7.4, 5.0], [7.4, 9.1], [8.3, 9.1], [8.3, 13.1], [5.1, 13.1], [5.1, 2.7], [3.8, 2.7]], messing);
    oRing(8.3, 0.9, 7.05, 0, hvid); // tætningen mod fittingen
    oRing(7.8, 0.8, 23.4); // O-ringen mellem husets tap og afspærringen
    lodret([[0.95, 11.0], [4.4, 11.0], [4.4, 13.1], [0.95, 13.1]], hvid); // ventilskiven, som tappen trykker ned
    lodret([[0, -4.0], [0.95, -2.1], [0.95, 11.0], [0, 11.0]], messing, 0, gruppe, 16);
    lodret([[0, -4.9], [4.1, -4.9], [4.1, -4.0], [0, -4.0]], hvid, 0, gruppe, 32);
    oRing(4.4, 0.9, -5.6);
    lodret([[0, -8.5], [4.5, -8.5], [4.5, -6.7], [0, -6.7]], hvid, 0, gruppe, 32);
    const fjK = new T.Group();
    fjK.position.set(0, mm(2.7), 0);
    fjK.rotation.x = -Math.PI / 2;
    fjK.add(fjeder(T, mm(4.1), mm(0.45), 0, mm(11.0 - 2.7), 5, stål));
    gruppe.add(fjK);

    // Vandet i huset (laget "tryk") og luften, der slipper ud
    const vandMat = new T.MeshStandardMaterial({ color: 0x5aa8e6, transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide, clippingPlanes: snit });
    const vand = new T.Mesh(new T.CylinderGeometry(mm(R_HUS_I - 0.1), mm(R_HUS_I - 0.1), 1, 48), vandMat);
    const vandBund = lodret([[0, 2.8], [4.0, 2.8], [4.0, 22.0], [6.4, 28.3], [0, 28.3]], vandMat, 0, gruppe, 32);
    gruppe.add(vand);
    const P = (pkt: [number, number, number][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const ud = strømbånd(T, [P([[-4, 66, -3], [-8, 67.5, -2.5], [X_V, 68.2, -2.2], [X_V, Y_SÆDE + 0.8, -1.7], [X_V, 76, -2.72], [X_V, 85, -2.72], [X_V, 88, -4.2], [X_V, 87, -5.8], [X_V, 85, -6.4], [X_V, 83.5, -9]])], {
      start: 0xe8eef2, slut: 0xffffff, radius: mm(0.15), fart: 0.35, antal: 5, opacitet: 0.95,
    });
    const ind = strømbånd(T, [P([[0, -14, -2], [0, -7, -5.6], [0, -1, -5.2], [0, 3.5, -4.8], [0, 12.6, -4.8], [0, 14.5, -2.6], [0, 22, -2.6], [0, 30, -4]])], {
      start: TRYKFARVER.lav, slut: TRYKFARVER.lav, radius: mm(0.25), fart: 0.3, antal: 5, opacitet: 0.9,
    });
    const udLag = new T.Group();
    udLag.add(ud.gruppe, ind.gruppe);
    gruppe.add(udLag);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    const ankerSvømmer = p(R_SVØM, 0, 0);
    const ankerVand = p(-R_HUS_I + 2, 0, 0);
    const ankerLuft = p(6, 0, 0);
    const ankerSpindel = p(X_V + 1.65, 62.6, 0);
    const ankerArm = p(4, Y_LEJE, 0);
    const stil = (t: number) => {
      // Luften samler sig, og vandet synker; svømmeren følger med, til vippearmen åbner ventilen, og vandet stiger igen
      const niveau = Y_VAND - 3.6 + 3.6 * Math.cos(0.7 * t);
      const fald = Math.max(0, Y_VAND - niveau);
      svømmer.position.y = mm(-fald);
      const vinkel = Math.asin(Math.min(1, fald / armL));
      arm.rotation.z = -vinkel;
      const vedSpindel = (X_V - X_LEJE) * Math.sin(vinkel);
      const åbning = Math.max(0, vedSpindel - SPIL);
      ventil.position.y = mm(-åbning);
      fjG.scale.z = (80.6 - Y_PLADE1 - åbning) / (80.6 - Y_PLADE1);
      vand.scale.y = mm(niveau - 28.3);
      vand.position.y = mm((niveau + 28.3) / 2);
      udLag.visible = åbning > 0.02;
      ankerArm.y = mm(Y_LEJE + 0.9 + (4 - X_LEJE) * Math.tan(Math.atan2(Y_ØRE - Y_LEJE, X_ØRE - X_LEJE) - vinkel));
      ankerSvømmer.y = mm(Y_SVØM0 + 10 - fald);
      ankerVand.y = mm(niveau - 6);
      ankerLuft.y = mm((niveau + Y_PLADE0) / 2);
      ankerSpindel.y = mm(62.6 - åbning);
    };
    stil(0);
    return {
      gruppe,
      ankre: {
        uv_hus: p(-R_HUS, 45, 0),
        uv_daeksel: p(D_DÆKSEL / 2, 66, 0),
        uv_svoemmer: ankerSvømmer,
        uv_arm: ankerArm,
        uv_spindel: ankerSpindel,
        uv_fjeder: p(X_V - 2.2, 77, 0),
        uv_haette: p(X_V - 6.6, 92, 0),
        uv_afsp: p(-10, 18, 0),
        uv_kontra: p(-5, 12, 0),
        uv_taet: p(-9.2, 7, 0),
        uv_luft: ankerLuft,
        uv_vand: ankerVand,
        uv_ud: p(X_V + 2, 80, 0),
        uv_pmax: p(X_V + 2.3, 69, 0),
      },
      lagObjekter: { tryk: [vand, vandBund, udLag] },
      kamera: { position: [3.4, 4.3, 13.2], mål: [0, 3.3, 0] },
      opdater(t) {
        stil(t);
        ud.opdater(t);
        ind.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        anlæg: { punkt: p(0, 0, 0), retning: new T.Vector3(0, -1, 0), dn: 10 },
      },
    };
  },
};

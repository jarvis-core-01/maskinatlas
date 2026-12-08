// Niveauafbryder med svømmer Gems LS-1700TFE, tegnet efter Gems' katalogside A-12 (Large Size – Engineered Plastics):
// måltegningen (gevind, sekskant, stangens og svømmerens diameter, længden fra sekskanten og den samlede længde,
// aktiveringsniveauet, svømmer og holdeclips med varenumre, ledninger) og tabellen (PTFE, mindste massefylde, N.O. eller
// N.C. ved at vende svømmeren). Princippet (magnet i svømmeren, lukket reedkontakt i stangen) er fra Gems' katalogafsnit
// om svømmerafbrydere. Tegningens referencemål går ikke helt op (sekskant og gevind plus længden under sekskanten er
// lidt mere end den samlede længde); delene er derfor skaleret fra tegningen med den samlede længde.
// Afbryderen hænger lodret ned fra tanktoppen; y er op, stangen er y-aksen, og y = 0 er stangens nederste ende.
// Den er skåret i halve (x > 0 er væk), så reedkontakten i stangen og magneten i svømmeren ses.
import type * as THREE from 'three';
import { drej, sekskant } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet. Mål i mm.
const L_TOTAL = 63.5;
const D_SVØMMER = 28.5;
const D_STANG = 7.9;
const NV_SEKSKANT = 12.7; // nøglevidde
const D_GEVIND = 10.3; // rørgevindets udvendige diameter
const L1 = 33; // aktiveringsniveauet over stangens ende, aflæst på tegningen (kataloget måler det fra monteringen)
// Skaleret fra tegningen med den samlede længde (referencemålet under sekskanten bliver lidt kortere)
const Y_SEKS0 = 48; // sekskantens underside
const Y_SEKS1 = 53.5;
const H_SVØMMER = 31.2;
const Y_CLIPS1 = 6.7; // clipsens overside; svømmeren hviler her
// Antaget
const DYBGANG = 22; // svømmerens dybgang i vand; dens middelmassefylde er under væskens mindste
const Y_MAGNET = 10.6; // magnetens midte over svømmerens underside
const Y_REED = 25.1; // reedkontaktens midte
const ZONE = 3.5; // kontakten er sluttet, når magneten er så tæt på
const T_TANK = 6;

export const niveauafbryder: Komponent = {
  id: 'niveauafbryder',
  titel: 'Niveauafbryder',
  beskrivelse: 'Niveauafbryder med svømmer, skåret i halve: svømmeren følger væskestanden op og ned ad en stang og har en ringmagnet indeni. Når svømmeren er løftet højt nok, slutter magnetfeltet en reedkontakt inde i stangen.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'Level Switches – Single Point, Large Size – Engineered Plastics',
    udgiver: 'Gems Sensors & Controls (katalogside hos Farnell)',
    udgave: 'Katalog side A-12',
    url: 'https://www.farnell.com/datasheets/1830537.pdf',
    model: 'LS-1700TFE',
    maal: [
      'Rørgevind og sekskant, stangens og svømmerens diameter, længden under sekskanten og den samlede længde (måltegningen)',
      'Aktiveringsniveauet, svømmeren og holdeclipsen med varenumre og ledningerne med teflonkappe (måltegningen)',
      'Stang, skruestykke, svømmer og de andre våde dele af PTFE, mindste massefylde for væsken, og at kontakten skifter fra sluttende til brydende, når svømmeren vendes (tabellen)',
    ],
    antaget: [
      'Svømmerens indre, magnetens størrelse og plads og reedkontaktens plads er antaget, så kontakten skifter ved aktiveringsniveauet',
      'Svømmerens vandring og højde, sekskanten og clipsen er skaleret fra tegningen',
      'Tanktoppen og væsken er tegnet for at vise, hvor afbryderen sidder; væsken er vand, og i en lettere væske ligger svømmeren dybere',
    ],
    stykliste: 'Måltegningens varenumre og katalogets princip',
    bilag: [
      {
        titel: 'Level Switches – Float Type',
        udgiver: 'Gems Sensors & Controls (katalogafsnit hos RS)',
        udgave: 'Katalog side D-1 til D-5',
        url: 'https://docs.rs-online.com/f9f1/0900766b801121c9.pdf',
        brugtTil: 'Princippet: svømmer med permanent magnet om en fast stang med en hermetisk lukket reedkontakt i et glasrør, og montering i en muffe i tankens top, bund eller side',
      },
    ],
  },
  dele: [
    { navn: 'Skruestykke med sekskant og rørgevind', label: 'nv_skrue' },
    { navn: 'Stang', label: 'nv_stang' },
    { navn: 'Reedkontakt', label: 'nv_reed' },
    { navn: 'Svømmer', label: 'nv_svoemmer' },
    { navn: 'Permanent magnet', label: 'nv_magnet' },
    { navn: 'Holdeclips', label: 'nv_clips' },
    { navn: 'Ledninger', label: 'nv_ledning' },
  ],
  labels: [
    { id: 'nv_skrue', lag: 'dele', gruppe: 'Niveauafbryder', navn: 'Skruestykke', def: 'Skruestykket med sekskant og rørgevind skrues indefra op i et gevindhul i tanktoppen, så stangen hænger ned i tanken.' },
    { id: 'nv_stang', lag: 'dele', gruppe: 'Niveauafbryder', navn: 'Stang', def: 'Den hule stang står stille. Inde i den sidder reedkontakten, og ledningerne går op gennem den.' },
    { id: 'nv_reed', lag: 'dele', gruppe: 'Niveauafbryder', navn: 'Reedkontakt', def: 'To fjedrende tunger af magnetisk materiale i et lukket glasrør. Når magnetfeltet fra svømmeren ligger langs dem, trækker de mod hinanden og slutter kredsløbet.' },
    { id: 'nv_svoemmer', lag: 'dele', gruppe: 'Niveauafbryder', navn: 'Svømmer', def: 'Den hule svømmer er lettere end væsken, så den følger væskestanden op og ned ad stangen.' },
    { id: 'nv_magnet', lag: 'dele', gruppe: 'Niveauafbryder', navn: 'Permanent magnet', def: 'En ringmagnet inde i svømmeren. Vendes svømmeren om på stangen, skifter kontakten ved samme væskestand fra sluttende til brydende.' },
    { id: 'nv_clips', lag: 'dele', gruppe: 'Niveauafbryder', navn: 'Holdeclips', def: 'Clipsen nederst på stangen holder svømmeren på stangen. Den kan tages af, så svømmeren kan vendes.' },
    { id: 'nv_ledning', lag: 'dele', gruppe: 'Niveauafbryder', navn: 'Ledninger', def: 'To ledninger med teflonkappe fører kontakten ud til styringen, fx en alarm eller en pumpe.' },
    { id: 'nv_tank', lag: 'dele', gruppe: 'Niveauafbryder', navn: 'Tanktop', def: 'Afbryderen sidder i et gevindhul i toppen af tanken og hænger lodret ned i væsken.' },
    { id: 'nv_vaeske', lag: 'tryk', navn: 'Væskestand', def: 'Når væsken står så højt, at den løfter svømmeren fra clipsen, følger svømmeren væskestanden. Svømmeren flyder kun, hvis væskens massefylde er høj nok.' },
    { id: 'nv_L1', lag: 'effekt', navn: 'Aktiveringsniveau', symbol: 'L_1', enhed: 'mm', def: 'Væskestanden, hvor kontakten skifter, målt fra monteringen. Producenten oplyser den for vand; i en lettere væske synker svømmeren dybere, og kontakten skifter højere oppe.' },
    { id: 'nv_felt', lag: 'effekt', navn: 'Magnetfelt', def: 'Feltet fra ringmagneten går gennem stangen. Når svømmeren er løftet så højt, at feltet ligger langs reedkontakten, slutter den.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 12; // 1 enhed = 12 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(-1, 0, 0), 0)];
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.5, metalness: 0.1, side: T.DoubleSide, clippingPlanes: snit, ...ekstra });
    const ptfe = mat(0xf1f0ea, { roughness: 0.65 });
    const magnetMat = mat(0x4b5260, { metalness: 0.6, roughness: 0.35 });
    const glas = mat(0x9fd4ec, { transparent: true, opacity: 0.5, roughness: 0.1, depthWrite: false });
    const tunge = mat(0x3d4650, { metalness: 0.7, roughness: 0.35 });
    const sort = mat(0x24262a, { roughness: 0.8 });
    const tankMat = mat(0x7d8792, { metalness: 0.4, roughness: 0.5 });
    const kobber = mat(0xc77b43, { metalness: 0.7, roughness: 0.35 });
    const gruppe = new T.Group();

    // Drejet del om stangens akse (y): profil [r, y]
    const lodret = (profil: [number, number][], m: THREE.Material, far: THREE.Object3D = gruppe, seg = 40) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.add(drej(T, mmP(profil), m, { segmenter: seg }));
      far.add(g);
      return g;
    };

    // Stangen: et hult rør med en endeprop forneden og et spor til clipsen; skruestykket med sekskant og rørgevind
    const rS = D_STANG / 2;
    lodret([[3.2, 2.7], [rS - 0.4, 2.7], [rS - 0.4, Y_CLIPS1], [rS, Y_CLIPS1], [rS, Y_SEKS0], [3.2, Y_SEKS0]], ptfe); // røret med sporet til clipsen
    lodret([[0, 0], [5.2, 0], [5.2, 2.7], [0, 2.7]], ptfe); // endeproppen
    const seks = new T.Group();
    seks.rotation.x = -Math.PI / 2;
    seks.add(sekskant(T, mm(NV_SEKSKANT / 2 / Math.cos(Math.PI / 6)), mm(Y_SEKS0), mm(Y_SEKS1), ptfe, mm(3.2)));
    gruppe.add(seks);
    const gevind: [number, number][] = [[3.2, Y_SEKS1], [D_GEVIND / 2 - 0.5, Y_SEKS1]];
    for (let y = Y_SEKS1 + 0.47; y < L_TOTAL - 0.5; y += 0.94) gevind.push([D_GEVIND / 2, y], [D_GEVIND / 2 - 0.5, y + 0.47]);
    gevind.push([D_GEVIND / 2 - 0.5, L_TOTAL], [3.2, L_TOTAL]);
    lodret(gevind, ptfe);
    lodret([[0, L_TOTAL - 6], [3.2, L_TOTAL - 6], [3.2, L_TOTAL], [0, L_TOTAL]], sort); // støbemassen om ledningerne
    // Holdeclipsen i sporet over endeproppen
    lodret([[rS - 0.4, 2.7], [10.3, 2.7], [10.3, Y_CLIPS1], [rS - 0.4, Y_CLIPS1]], ptfe);

    // Reedkontakten: glasrøret og to tunger, der overlapper på midten; ledningerne går op gennem stangen
    const xR = -0.7; // lidt bag snittet, så tungerne ses hele
    const glasrør = new T.Mesh(new T.CylinderGeometry(mm(1.3), mm(1.3), mm(14), 20), glas);
    glasrør.position.set(mm(xR), mm(Y_REED), 0);
    gruppe.add(glasrør);
    const tunger: THREE.Mesh[] = [];
    for (const s of [-1, 1]) {
      const me = new T.Mesh(new T.BoxGeometry(mm(1.2), mm(8), mm(0.4)), tunge);
      me.position.set(mm(xR), mm(Y_REED + s * 3.5), 0);
      gruppe.add(me);
      tunger.push(me);
    }
    const leder = (pkt: [number, number, number][], r: number, m: THREE.Material) => {
      const kurve = new T.CatmullRomCurve3(pkt.map(([x, y, z]) => new T.Vector3(mm(x), mm(y), mm(z))));
      const me = new T.Mesh(new T.TubeGeometry(kurve, 48, mm(r), 8, false), m);
      gruppe.add(me);
      return me;
    };
    leder([[xR, Y_REED + 7, 0.3], [xR, L_TOTAL - 6, 0.6]], 0.25, kobber);
    leder([[xR, Y_REED - 7, -0.3], [xR, Y_REED - 8.5, -1.6], [xR, Y_REED, -2.4], [xR, L_TOTAL - 6, -0.6]], 0.25, kobber);
    // Ledningerne med teflonkappe ud af toppen
    for (const s of [-1, 1]) leder([[-0.8, L_TOTAL - 4, s * 0.9], [-0.8, L_TOTAL + 8, s * 0.9], [-2, L_TOTAL + 11, s * 1.6], [-9, L_TOTAL + 14, s * 2.5]], 0.7, sort);

    // Svømmeren: hul, med indre rør om stangen, og ringmagneten i hulrummet; den glider op og ned
    const svømmer = new T.Group();
    gruppe.add(svømmer);
    const rU = D_SVØMMER / 2;
    lodret([[rU - 1.5, 0], [rU, 0], [rU, H_SVØMMER], [rU - 1.5, H_SVØMMER]], ptfe, svømmer); // yderskallen
    lodret([[rS + 0.6, 0], [rS + 1.2, 0], [rS + 1.2, H_SVØMMER], [rS + 0.6, H_SVØMMER]], ptfe, svømmer); // det indre rør
    for (const y0 of [0, H_SVØMMER - 1.5]) lodret([[rS + 1.2, y0], [rU - 1.5, y0], [rU - 1.5, y0 + 1.5], [rS + 1.2, y0 + 1.5]], ptfe, svømmer);
    lodret([[rS + 1.2, Y_MAGNET - 2.5], [8.8, Y_MAGNET - 2.5], [8.8, Y_MAGNET + 2.5], [rS + 1.2, Y_MAGNET + 2.5]], magnetMat, svømmer);
    // Magnetfeltet: løkker fra polerne gennem stangen og rundt om magneten (laget "effekt")
    const felt = new T.Group();
    svømmer.add(felt);
    const feltMat = new T.MeshBasicMaterial({ color: 0xb06cf0, transparent: true, opacity: 0.7, clippingPlanes: snit });
    for (const s of [-1, 1]) {
      for (const [a, b] of [[4, 3], [7, 5.5], [10, 6.8]] as const) {
        const kurve = new T.EllipseCurve(Y_MAGNET, s * 6.6, a, b, 0, Math.PI * 2, false, 0);
        const pkt = kurve.getPoints(48).map((q) => new T.Vector3(mm(-0.5), mm(q.x), mm(q.y)));
        felt.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pkt, true), 64, mm(0.25), 6, true), feltMat));
      }
    }

    // Tanktoppen med gevindhullet, og væsken i tanken
    const top = new T.Shape([new T.Vector2(mm(-30), mm(-30)), new T.Vector2(mm(30), mm(-30)), new T.Vector2(mm(30), mm(30)), new T.Vector2(mm(-30), mm(30))]);
    top.holes.push(new T.Path().absarc(0, 0, mm(D_GEVIND / 2 + 0.15), 0, Math.PI * 2, true));
    const tank = new T.Mesh(new T.ExtrudeGeometry(top, { depth: mm(T_TANK), bevelEnabled: false, curveSegments: 32 }), tankMat);
    tank.rotation.x = -Math.PI / 2; // formens (a, b) = (x, −z); dybden op langs y
    tank.position.y = mm(Y_SEKS1);
    gruppe.add(tank);
    const væskeMat = new T.MeshStandardMaterial({ color: 0x3f8fd8, transparent: true, opacity: 0.28, depthWrite: false, side: T.DoubleSide, clippingPlanes: snit });
    const væske = new T.Mesh(new T.BoxGeometry(mm(59), 1, mm(59)), væskeMat);
    gruppe.add(væske);
    const Y_BUND = -6;
    // Aktiveringsniveauet: en streg ved siden af svømmeren (laget "effekt")
    const l1 = new T.Mesh(new T.BoxGeometry(mm(1), mm(0.6), mm(16)), new T.MeshBasicMaterial({ color: 0xe0a52b, clippingPlanes: snit }));
    l1.position.set(mm(-0.5), mm(L1), mm(-rU - 10));
    gruppe.add(l1);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    const ankerSvømmer = p(0, 0, rU);
    const ankerMagnet = p(0, 0, 8.8);
    const ankerVæske = p(0, 0, -27);
    const ankerFelt = p(-0.5, 0, -6.6 - 6.8);
    const stil = (t: number) => {
      // Væskestanden stiger og falder; svømmeren hviler på clipsen, indtil væsken løfter den, og stopper ved sekskanten
      const niveau = L1 - 11 * Math.cos(0.45 * t);
      const bund = Math.min(Math.max(niveau - DYBGANG, Y_CLIPS1), Y_SEKS0 - H_SVØMMER);
      svømmer.position.y = mm(bund);
      const sluttet = Math.abs(bund + Y_MAGNET - Y_REED) <= ZONE;
      const gab = sluttet ? 0 : 0.5;
      tunger[0].position.z = mm(-(gab / 2 + 0.2));
      tunger[1].position.z = mm(gab / 2 + 0.2);
      væske.scale.y = mm(niveau - Y_BUND);
      væske.position.y = mm((niveau + Y_BUND) / 2);
      ankerSvømmer.y = mm(bund + H_SVØMMER * 0.7);
      ankerMagnet.y = mm(bund + Y_MAGNET);
      ankerVæske.y = mm(niveau);
      ankerFelt.y = mm(bund + Y_MAGNET);
    };
    stil(0);
    return {
      gruppe,
      ankre: {
        nv_skrue: p(0, (Y_SEKS0 + Y_SEKS1) / 2, NV_SEKSKANT / 2 / Math.cos(Math.PI / 6)), // et hjørne i snittet
        nv_stang: p(0, Y_SEKS0 - 4, rS),
        nv_reed: p(xR, Y_REED + 5, 0),
        nv_svoemmer: ankerSvømmer,
        nv_magnet: ankerMagnet,
        nv_clips: p(0, Y_CLIPS1 - 2, 10.3),
        nv_ledning: p(-5, L_TOTAL + 13, 2),
        nv_tank: p(0, Y_SEKS1 + T_TANK, 22),
        nv_vaeske: ankerVæske,
        nv_L1: p(-0.5, L1, -rU - 18),
        nv_felt: ankerFelt,
      },
      lagObjekter: { tryk: [væske], effekt: [felt, l1] },
      kamera: { position: [12.2, 4.6, 5.6], mål: [0, 3.0, -0.5] },
      opdater(t) {
        stil(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

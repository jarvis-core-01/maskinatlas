// Fejlstrømsafbryder (RCCB), to poler, ABB F202. De ydre mål er fra ABB's brochure "RCD Type F" (2CSC423012B0201):
// målskitsen for F202 (s. 24) og de tekniske data (s. 16). Virkemåden (fase og nul gennem en ringkerne, og et
// polariseret relæ, der udløser uden hjælpespænding) er fra ABB's tekniske guide "Protection against earth faults with
// RCDs" (2CSC420004B0202). Ingen af dokumenterne har et snit, så det indre er tegnet efter den almindelige opbygning;
// det står i kilde.antaget.
// x er dybden fra DIN-skinnens flade mod fronten, y op og z på tværs (polerne ved z = ±POL/2). Et hjørne er skåret
// væk: den forreste pol (z > 0) bag fronten, så ringkernen, relæet og den bageste pol ses, mens fronten med grebet og
// testknappen står hel. Animationen viser skiftevis en fejlstrøm til jord og et tryk på testknappen; relæet slipper,
// kontakterne åbner, og grebet går ned.
import type * as THREE from 'three';
import { drej, materialer, fjeder, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra brochuren (F202). Mål i mm, regnet fra skinnens flade.
const HØJDE = 85;
const BREDDE = 35; // to moduler
const POL = 17.5; // afstanden mellem klemmerne
const X_SKULDER = 44;
const X_GREB = 69; // grebets spids
const FRONT = 45; // frontens højde
const X_KROG = 6.8; // krogen bag skinnens flade
// Målt på målskitsen
const X_FRONT = 58.3; // frontens flade
const Y_KLEMME = 36; // klemmeskruerne
const TEST = { z: 8.9, y: 15 }; // testknappen (foran den forreste pol)
const GREB_Z = -7.8; // grebet sidder ud for den bageste pol

// Antaget
const VÆG = 1.2;
const X_SNIT = 47; // hjørnesnittet går ind til lige bag fronten
const KERNE = { x: 20, y0: -23, y1: -17, ri: 10, ry: 14 }; // ringkernen om begge ledere
const SKINNE_B = 35;
const SKINNE_H = 7.5;
const SKINNE_INDRE = 27;

export const fejlstroemsafbryder: Komponent = {
  id: 'fejlstroemsafbryder',
  titel: 'Fejlstrømsafbryder (RCD)',
  beskrivelse: 'Fejlstrømsafbryder skåret op: fase og nul går begge gennem en ringkerne. Løber noget af strømmen til jord, er de to strømme ikke længere lige store, ringkernen giver et signal, og relæet får afbryderen til at slå fra.',
  fag: 'Elektriske installationer',
  kilde: {
    titel: 'RCD Type F – Residual current protection for single phase inverters applications (brochure)',
    udgiver: 'ABB',
    udgave: '2CSC423012B0201, 02/2014',
    url: 'https://library.e.abb.com/public/25f7108d2ff2713ec1257dd300603c50/2CSC423012B0201.pdf',
    model: 'F202, to poler (samme hus som F202 Type A og AC)',
    maal: [
      'Højden, polafstanden og den samlede bredde',
      'Dybden til skulderen og til grebets spids, frontens højde og krogen bag skinnen',
      'Testknappen, grebet og klemmerne på fronten',
    ],
    antaget: [
      'Dokumenterne har ikke et snit: ringkernen med viklingen, relæet, kontakterne, testmodstanden og mekanismen er tegnet efter den almindelige opbygning af en fejlstrømsafbryder',
      'Mekanismen er forenklet til grebet, en lås og et led til kontaktarmene',
      'Huset er tegnet som en skal med vægge, og skinnen er en standard DIN-skinne',
    ],
    stykliste: 'Målskitsen og den tekniske guides beskrivelse af ringkernen, relæet og testknappen; delene efter den almindelige opbygning',
    bilag: [
      {
        titel: 'Protection against earth faults with residual current devices (technical guide)',
        udgiver: 'ABB',
        udgave: '2CSC420004B0202, 2015',
        url: 'https://library.e.abb.com/public/9f0e99de3bc740288bc41ab95667f72f/RCD%20Technical%20Guide%20EN.pdf',
        brugtTil: 'Virkemåden: fase og nul gennem en ringkerne og et polariseret relæ, der udløser uden hjælpespænding, og testknappen',
      },
    ],
  },
  dele: [
    { navn: 'Hus med krog og lås til skinnen', label: 'rc_hus' },
    { navn: 'Burklemmer med skruer', label: 'rc_klemme' },
    { navn: 'Ringkerne (summationstransformer) med vikling', label: 'rc_kerne' },
    { navn: 'Polariseret udløserelæ', label: 'rc_relae' },
    { navn: 'Faste og bevægelige kontakter', label: 'rc_kontakt' },
    { navn: 'Greb og mekanisme', label: 'rc_greb' },
    { navn: 'Testknap og testmodstand', label: 'rc_test' },
    { navn: 'DIN-skinne', label: 'rc_skinne' },
  ],
  labels: [
    { id: 'rc_hus', lag: 'dele', gruppe: 'Fejlstrømsafbryder', navn: 'Hus', def: 'Huset af isolerende kunststof er to moduler bredt og har en pol i hver halvdel. Fronten stikker ud gennem afdækningen i tavlen.' },
    { id: 'rc_klemme', lag: 'dele', gruppe: 'Fejlstrømsafbryder', navn: 'Klemmer', def: 'Fasen og nullen tilsluttes i hver sin klemme foroven og forneden. Nullen skal også gå gennem afbryderen, ellers kan den ikke måle forskellen.' },
    { id: 'rc_kerne', lag: 'dele', gruppe: 'Fejlstrømsafbryder', navn: 'Ringkerne', def: 'Fase og nul går begge gennem ringkernen. Er strømmene lige store, ophæver deres magnetfelter hinanden. Løber noget af strømmen til jord, bliver der et magnetfelt i kernen, og viklingen giver en spænding.' },
    { id: 'rc_relae', lag: 'dele', gruppe: 'Fejlstrømsafbryder', navn: 'Udløserelæ', def: 'En permanent magnet holder ankeret. Strømmen fra viklingen svækker magnetens felt, så en fjeder trækker ankeret op og slår låsen fri. Relæet bruger kun energien fra fejlstrømmen og virker derfor uden hjælpespænding, også hvis nullen er afbrudt.' },
    { id: 'rc_kontakt', lag: 'dele', gruppe: 'Fejlstrømsafbryder', navn: 'Kontakter', def: 'Hver pol har en fast og en bevægelig kontakt. Begge poler åbner samtidig, så både fase og nul bliver afbrudt.' },
    { id: 'rc_greb', lag: 'dele', gruppe: 'Fejlstrømsafbryder', navn: 'Greb og mekanisme', def: 'Med grebet slås afbryderen til. Når relæet slår låsen fri, åbner fjedrene kontakterne, og grebet går ned, også hvis det holdes oppe.' },
    { id: 'rc_test', lag: 'dele', gruppe: 'Fejlstrømsafbryder', navn: 'Testknap', def: 'Knappen sender en lille strøm gennem en modstand uden om ringkernen. Det ligner en fejlstrøm, og afbryderen skal slå fra. Den bør prøves jævnligt.' },
    { id: 'rc_skinne', lag: 'dele', gruppe: 'Fejlstrømsafbryder', navn: 'DIN-skinne', def: 'Afbryderen hægtes på skinnen med krogen foroven og holdes af en fjedrende lås forneden.' },
    { id: 'RCD', lag: 'tryk', begreb: 'RCD', def: 'Afbryder, der måler forskellen mellem strømmen ud og ind og kobler ud, når fejlstrømmen til jord når mærkeudløsestrømmen. Den beskytter mod elektrisk stød og brand, men ikke mod overbelastning eller kortslutning.' },
    { id: 'rc_sum', lag: 'tryk', navn: 'Summen af strømmene', def: 'Det, der løber ud i fasen, skal komme tilbage i nullen. Er summen ikke nul, løber resten et andet sted hen, typisk til jord gennem en fejl eller et menneske.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 60; // 1 enhed = 60 mm
    // Planernes afstand fra origo skal være i modellens enheder, ikke i mm
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0), new T.Plane(new T.Vector3(1, 0, 0), -mm(X_SNIT))];
    const m = materialer(T, { x: snit, z: snit, kryds: true });
    const gruppe = new T.Group();
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material, mål: THREE.Object3D = gruppe) => {
      const g = new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0));
      g.translate(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      const me = new T.Mesh(g, mat);
      mål.add(me);
      return me;
    };
    const form = (pkt: [number, number][]) => {
      const f = new T.Shape();
      pkt.forEach(([a, b], i) => (i ? f.lineTo(mm(a), mm(b)) : f.moveTo(mm(a), mm(b))));
      f.closePath();
      return f;
    };
    const side = (f: THREE.Shape, z0: number, z1: number, mat: THREE.Material) => {
      const g = new T.ExtrudeGeometry(f, { depth: mm(z1 - z0), bevelEnabled: false });
      g.translate(0, 0, mm(z0));
      gruppe.add(new T.Mesh(g, mat));
    };
    const hvid = m.plast.clone();
    hvid.color.setHex(0xe6e8ea);
    const kobber = m.bronze.clone();
    kobber.color.setHex(0xc9874f);
    const sølv = m.staalSnit.clone();
    sølv.color.setHex(0xe2e4e8);
    const magnet = m.staalSnit.clone();
    magnet.color.setHex(0xb8433a);
    const sort = m.gummi;
    const zB = BREDDE / 2;
    const hY = HØJDE / 2;
    const fY = FRONT / 2;

    // Huset: sidevæg bagtil og vægge rundt om, med åbninger til lederne, skruerne, grebet og testknappen
    side(form([[0, -hY], [X_SKULDER, -hY], [X_SKULDER, -fY], [X_FRONT, -fY], [X_FRONT, fY], [X_SKULDER, fY], [X_SKULDER, hY], [0, hY]]), -zB, -zB + 1, hvid);
    side(form([[0, -hY], [X_SKULDER, -hY], [X_SKULDER, -fY], [X_FRONT, -fY], [X_FRONT, fY], [X_SKULDER, fY], [X_SKULDER, hY], [0, hY]]), zB - 1, zB, hvid);
    const zV0 = -zB + 1;
    const zV1 = zB - 1;
    for (const s of [1, -1]) {
      const ys = (a: number, b: number): [number, number] => (s > 0 ? [a, b] : [-b, -a]);
      kasse(0, 24, ...ys(hY - VÆG, hY), zV0, zV1, hvid); // top og bund (åbning til lederne)
      kasse(36, X_SKULDER, ...ys(hY - VÆG, hY), zV0, zV1, hvid);
      kasse(X_SKULDER - VÆG, X_SKULDER, ...ys(fY - VÆG, 31), zV0, zV1, hvid); // skulderen (huller til skruerne)
      kasse(X_SKULDER - VÆG, X_SKULDER, ...ys(39, hY), zV0, zV1, hvid);
      kasse(X_SKULDER, X_FRONT, ...ys(fY - VÆG, fY), zV0, zV1, hvid); // trinnet til fronten
    }
    // Fronten med åbning til grebet (ud for den bageste pol) og hul til testknappen
    kasse(X_FRONT - VÆG, X_FRONT, -fY + VÆG, -6, zV0, zV1, hvid);
    kasse(X_FRONT - VÆG, X_FRONT, -6, 6, -2.5, zV1, hvid);
    kasse(X_FRONT - VÆG, X_FRONT, 6, TEST.y - 3, zV0, zV1, hvid);
    kasse(X_FRONT - VÆG, X_FRONT, TEST.y - 3, TEST.y + 3, zV0, TEST.z - 3, hvid);
    kasse(X_FRONT - VÆG, X_FRONT, TEST.y - 3, TEST.y + 3, TEST.z + 3, zV1, hvid);
    kasse(X_FRONT - VÆG, X_FRONT, TEST.y + 3, fY - VÆG, zV0, zV1, hvid);
    kasse(0, VÆG, -hY, hY, zV0, zV1, hvid); // bagvæg
    // Krogen foroven og den fjedrende lås forneden
    kasse(-X_KROG, 0, SKINNE_B / 2 + 0.1, SKINNE_B / 2 + 4.5, -zB, zB, hvid);
    kasse(-2.6, -1.05, SKINNE_INDRE / 2 + 1.5, SKINNE_B / 2 + 0.1, -zB, zB, hvid);
    kasse(-X_KROG, 0, -SKINNE_B / 2 - 4.5, -SKINNE_B / 2 - 0.1, -zB, zB, sort);
    kasse(-2.6, -1.05, -SKINNE_B / 2 - 0.1, -SKINNE_INDRE / 2 - 1.5, -zB, zB, sort);
    // DIN-skinnen (hatprofil) langs z
    const fi = SKINNE_INDRE / 2;
    side(form([
      [-SKINNE_H, -fi], [-SKINNE_H, fi], [-1, fi], [-1, SKINNE_B / 2], [0, SKINNE_B / 2], [0, fi - 1],
      [-SKINNE_H + 1, fi - 1], [-SKINNE_H + 1, -fi + 1], [0, -fi + 1], [0, -SKINNE_B / 2], [-1, -SKINNE_B / 2], [-1, -fi],
    ]), -30, 30, m.staalSnit);

    // Polerne: klemmer, kontakter og strømvejen ned gennem ringkernen. Lederne trækkes ind mod midten ved kernen.
    const pol = (s: number) => {
      const zp = (s * POL) / 2;
      const zk = s * 5; // lederens plads i kernens hul
      const z = (a: number, b: number): [number, number] => [a, b];
      const om = (c: number, h: number) => z(c - h, c + h);
      for (const t of [1, -1]) {
        const ys = (a: number, b: number): [number, number] => (t > 0 ? [a, b] : [-b, -a]);
        kasse(24, 26, ...ys(29, 41), ...om(zp, 4), m.staalSnit); // burets bagside
        kasse(34, 36, ...ys(29, 41), ...om(zp, 4), m.staalSnit); // burets forside
        kasse(26, 30, ...ys(29, 31), ...om(zp, 4), m.staalSnit);
        kasse(31.5, 34, ...ys(29, 31), ...om(zp, 4), m.staalSnit);
        const skrue = new T.Mesh(new T.CylinderGeometry(mm(3.2), mm(3.2), mm(X_SKULDER - 36), 16), m.staalSnit);
        skrue.rotation.z = Math.PI / 2;
        skrue.position.set(mm((36 + X_SKULDER) / 2), mm(t * Y_KLEMME), mm(zp));
        gruppe.add(skrue);
      }
      kasse(30, 31.5, 19.5, 39, ...om(zp, 3.5), kobber); // klempladen foroven → den faste kontakt
      kasse(20, 31.5, 18, 19.5, ...om(zp, 3.5), kobber);
      kasse(20, 23, 16.5, 18, ...om(zp, 2), sølv); // fast kontakt
      // Fra kontaktarmens tap ned til ringkernen, gennem kernen og ud til klempladen forneden
      kasse(28.5, 30, -8, 6, ...om(zp, 2), kobber);
      kasse(19, 30, -10, -8, Math.min(zk, zp) - 2, Math.max(zk, zp) + 2, kobber);
      kasse(19, 21, -32, -10, ...om(zk, 1.5), kobber);
      kasse(19, 31.5, -34, -32, Math.min(zk, zp) - 2, Math.max(zk, zp) + 2, kobber);
      kasse(30, 31.5, -39, -34, ...om(zp, 3.5), kobber);
      const leder = new T.Mesh(new T.CylinderGeometry(mm(1.95), mm(1.95), mm(20), 16), kobber);
      leder.position.set(mm(28), mm(Y_KLEMME + 10), mm(zp));
      gruppe.add(leder);
    };
    pol(1);
    pol(-1);

    // Ringkernen med viklingen om (drejet om en lodret akse gennem kernens midte)
    const kerneG = new T.Group();
    kerneG.position.set(mm(KERNE.x), 0, 0);
    const lodret = new T.Group();
    lodret.rotation.x = -Math.PI / 2; // lokal z → verdens y
    kerneG.add(lodret);
    gruppe.add(kerneG);
    const dr = (pkt: [number, number][], mat: THREE.Material) => lodret.add(drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { segmenter: 64 }));
    const { y0, y1, ri, ry } = KERNE;
    dr([[ri, y0], [ry, y0], [ry, y1], [ri, y1]], m.lejeSnit);
    dr([[ri - 0.6, y0 - 0.6], [ri - 0.1, y0 - 0.6], [ri - 0.1, y1 + 0.6], [ri - 0.6, y1 + 0.6]], kobber);
    dr([[ry + 0.1, y0 - 0.6], [ry + 0.6, y0 - 0.6], [ry + 0.6, y1 + 0.6], [ry + 0.1, y1 + 0.6]], kobber);
    dr([[ri - 0.1, y0 - 0.6], [ry + 0.1, y0 - 0.6], [ry + 0.1, y0 - 0.1], [ri - 0.1, y0 - 0.1]], kobber);
    dr([[ri - 0.1, y1 + 0.1], [ry + 0.1, y1 + 0.1], [ry + 0.1, y1 + 0.6], [ri - 0.1, y1 + 0.6]], kobber);
    // Ledningerne fra viklingen op til relæet
    for (const dz of [-1.2, 1.2]) {
      const tråd = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([
        new T.Vector3(mm(KERNE.x + ry + 0.6), mm(-19), mm(-2 + dz)), new T.Vector3(mm(39), mm(-14), mm(-2 + dz)), new T.Vector3(mm(42.2), mm(-4.5), mm(-2 + dz)),
      ]), 16, mm(0.35), 6, false), kobber);
      tråd.userData.åben = true;
      gruppe.add(tråd);
    }

    // Det polariserede relæ: jernkerne med spole, permanent magnet og et anker, som en fjeder vil trække op
    const åg = form([[35, -8], [41.5, -8], [41.5, 1.5], [40, 1.5], [40, -6.5], [36.5, -6.5], [36.5, 1.5], [35, 1.5]]);
    const ågGeo = new T.ExtrudeGeometry(åg, { depth: mm(8), bevelEnabled: false });
    ågGeo.translate(0, 0, mm(-4));
    gruppe.add(new T.Mesh(ågGeo, m.lejeSnit));
    kasse(36.5, 40, -6.5, -4, -4, 4, magnet);
    kasse(41.5, 42.8, -4, 1, -4, 4, kobber); // spolen om det højre ben
    kasse(38.7, 40, -4, 1, -4, 4, kobber);
    const anker = new T.Group();
    gruppe.add(anker);
    kasse(35, 44.8, 1.6, 2.6, -4, 4, m.lejeSnit, anker);
    kasse(41, 42, 2.6, 8, -1, 1, m.staalSnit, anker); // stødstiften op mod låsen
    const relæFjeder = new T.Group();
    relæFjeder.position.set(mm(44.2), mm(-6), 0);
    relæFjeder.rotation.x = -Math.PI / 2;
    relæFjeder.add(fjeder(T, mm(0.9), mm(0.2), 0, mm(7.6), 5, m.fjeder));
    gruppe.add(relæFjeder);

    // Kontaktarmene (en pr. pol) på en fælles tap; låsen og grebet
    const arme = new T.Group();
    arme.position.set(mm(34), mm(6), 0);
    gruppe.add(arme);
    const tip = { x: 21.5 - 34, y: 15 - 6 };
    const armL = Math.hypot(tip.x, tip.y);
    for (const s of [1, -1]) {
      const zp = (s * POL) / 2;
      const bjælke = new T.Mesh(new T.BoxGeometry(mm(armL - 1), mm(2), mm(4)), kobber);
      bjælke.position.set(mm((tip.x / armL) * (armL - 1) / 2), mm((tip.y / armL) * (armL - 1) / 2), mm(zp));
      bjælke.rotation.z = Math.atan2(tip.y, tip.x);
      arme.add(bjælke);
      kasse(tip.x - 1.5, tip.x + 1.5, tip.y + 0.2, tip.y + 1.5, zp - 2, zp + 2, sølv, arme); // bevægelig kontakt
    }
    const tap = new T.Mesh(new T.CylinderGeometry(mm(1.5), mm(1.5), mm(2 * zB - 2), 16), m.staalSnit);
    tap.rotation.x = Math.PI / 2;
    tap.position.set(mm(34), mm(6), 0);
    gruppe.add(tap);
    const lås = new T.Group();
    lås.position.set(mm(40), mm(10), 0);
    gruppe.add(lås);
    kasse(-1, 6, -1, 1, -3, 3, sort, lås);
    const greb = new T.Group();
    greb.position.set(mm(50), 0, mm(GREB_Z));
    gruppe.add(greb);
    kasse(-3, X_GREB - 50, -2.5, 2.5, -4.5, 4.5, sort, greb);
    const led = new T.Mesh(new T.BoxGeometry(1, mm(1.4), mm(2)), m.staalSnit);
    gruppe.add(led);

    // Testknappen med testmodstanden: knappen trykker en fjederkontakt, så strømmen går uden om kernen
    const knap = new T.Group();
    gruppe.add(knap);
    kasse(48, X_FRONT + 1.5, TEST.y - 2.5, TEST.y + 2.5, TEST.z - 2.5, TEST.z + 2.5, m.plast, knap);
    kasse(46, 48, TEST.y - 0.5, TEST.y + 0.5, -3.5, TEST.z - 2.5, m.staalSnit); // kontaktfjederen ind mod midten
    kasse(44.5, 48, TEST.y - 0.5, TEST.y + 0.5, -5.5, -3.5, m.staalSnit); // og hen til modstandens ende
    const modstand = new T.Mesh(new T.CylinderGeometry(mm(1.4), mm(1.4), mm(7), 12), m.keramik);
    modstand.rotation.z = Math.PI / 2;
    modstand.position.set(mm(41), mm(TEST.y), mm(-5));
    gruppe.add(modstand);
    const testTråd = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([
      new T.Vector3(mm(37.5), mm(TEST.y), mm(-5)), new T.Vector3(mm(36), mm(0), mm(-6)), new T.Vector3(mm(36), mm(-20), mm(-6)), new T.Vector3(mm(31), mm(-30), mm(-6.5)),
    ]), 20, mm(0.3), 6, false), kobber);
    testTråd.userData.åben = true;
    gruppe.add(testTråd);

    // Strømmene: fasen ned gennem den bageste pol, nullen op gennem den forreste; ved fejl løber en del til jord
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const zf = -POL / 2;
    const fase = strømbånd(T, [P([
      [28, 56, zf], [28, 34, zf], [30.75, 30, zf], [30.75, 20.5, zf], [26, 18.7, zf], [21.5, 17, zf], [21.5, 15.5, zf + 2.4], [30, 7, zf + 2.4], [29.25, -2, zf],
      [24, -9, -5], [20, -14, -5], [20, -30, -5], [26, -33, zf], [30.75, -36, zf], [28, -56, zf],
    ])], { start: TRYKFARVER.høj, radius: mm(0.7), fart: 0.45, antal: 16, opacitet: 0.9 });
    const zn = POL / 2;
    const nul = strømbånd(T, [P([
      [28, -56, zn], [30.75, -36, zn], [26, -33, 5], [20, -30, 5], [20, -14, 5], [24, -9, 5], [29.25, -2, zn], [30, 7, zn - 2.4], [21.5, 15.5, zn - 2.4],
      [21.5, 17, zn], [26, 18.7, zn], [30.75, 20.5, zn], [30.75, 30, zn], [28, 34, zn], [28, 56, zn],
    ])], { start: TRYKFARVER.lav, radius: mm(0.7), fart: 0.45, antal: 16, opacitet: 0.9 });
    const fejl = strømbånd(T, [P([[28, -50, zf], [22, -60, zf - 3], [10, -68, zf - 6]])], { start: 0xd2453b, radius: mm(0.7), fart: 0.45, antal: 8, opacitet: 0.9 });
    gruppe.add(fase.gruppe, nul.gruppe, fejl.gruppe);

    // Stillingen: s = 0 slået til, s = 1 udløst; slip = ankeret slipper; tryk = testknappen trykket ind
    const PIVOT = { x: 34, y: 6 };
    const GP = { x: 50, y: 0 };
    const stil = (s: number, slip: number, tryk: number, fejlstrøm: boolean) => {
      const θ = 0.3 * s; // armene drejer ned fra de faste kontakter
      arme.rotation.z = θ;
      greb.rotation.z = 0.35 * (1 - 2 * s); // oppe = til, nede = fra
      anker.position.y = mm(2.2 * slip);
      lås.rotation.z = 0.25 * slip;
      knap.position.x = mm(-1.8 * tryk);
      const v = 0.35 * (1 - 2 * s);
      const a = new T.Vector2(GP.x - 3 * Math.cos(v), GP.y - 3 * Math.sin(v));
      const r = { x: (tip.x / armL) * 6, y: (tip.y / armL) * 6 };
      const b = new T.Vector2(PIVOT.x + r.x * Math.cos(θ) - r.y * Math.sin(θ), PIVOT.y + r.x * Math.sin(θ) + r.y * Math.cos(θ));
      const d = b.clone().sub(a);
      led.scale.x = mm(d.length());
      led.position.set(mm((a.x + b.x) / 2), mm((a.y + b.y) / 2), mm(-3.2));
      led.rotation.z = Math.atan2(d.y, d.x);
      const til = s < 0.02;
      fase.gruppe.scale.setScalar(til ? 1 : 1e-4);
      nul.gruppe.scale.setScalar(til ? 1 : 1e-4);
      fejl.gruppe.scale.setScalar(til && fejlstrøm ? 1 : 1e-4);
      // Labelene følger grebets spids og testknappen
      ankre.rc_greb.set(mm(GP.x + 14 * Math.cos(v)), mm(GP.y + 14 * Math.sin(v)), mm(GREB_Z));
      ankre.rc_test.set(mm(X_FRONT + 1.5 - 1.8 * tryk), mm(TEST.y), mm(TEST.z));
    };
    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    const glid = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
    const ankre: Record<string, THREE.Vector3> = {
        rc_hus: p(X_FRONT - VÆG / 2, -15, -8),
        rc_klemme: p(25, 35, -POL / 2),
        rc_kerne: p(KERNE.x - KERNE.ry + 2, (KERNE.y0 + KERNE.y1) / 2),
        rc_relae: p(38, -5.2),
        rc_kontakt: p(21.5, 17.2, -POL / 2),
        rc_greb: p(0, 0, 0),
        rc_test: p(0, 0, 0),
        rc_skinne: p(-SKINNE_H + 0.5, 0, 20),
        RCD: p(X_FRONT, 0, 0),
        rc_sum: p(KERNE.x, (KERNE.y0 + KERNE.y1) / 2, 0),
    };
    stil(0, 0, 0, false);
    return {
      gruppe,
      ankre,
      lagObjekter: { tryk: [fase.gruppe, nul.gruppe, fejl.gruppe] },
      kamera: { position: [1.45, 0.55, 2.3], mål: [0.42, 0, 0] },
      opdater(t) {
        // Hver anden gang en fejlstrøm til jord, hver anden gang et tryk på testknappen
        const n = Math.floor(t / 8);
        const f = (t % 8) / 8;
        const test = n % 2 === 1;
        const tryk = test ? (f < 0.35 ? 0 : f < 0.42 ? (f - 0.35) / 0.07 : f < 0.62 ? 1 : f < 0.68 ? 1 - (f - 0.62) / 0.06 : 0) : 0;
        const slip = glid(f, 0.5, 0.53) * (1 - glid(f, 0.88, 0.94));
        const s = f < 0.53 ? 0 : f < 0.57 ? (f - 0.53) / 0.04 : f < 0.9 ? 1 : f < 0.96 ? 1 - (f - 0.9) / 0.06 : 0;
        stil(s, slip, tryk, !test && f > 0.2 && f < 0.54);
        fase.opdater(t);
        nul.opdater(t);
        fejl.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(28, hY, -POL / 2), retning: new T.Vector3(0, 1, 0), dn: 4 },
        ud: { punkt: p(28, -hY, -POL / 2), retning: new T.Vector3(0, -1, 0), dn: 4 },
      },
    };
  },
};

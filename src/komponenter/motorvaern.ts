// Motorværn (manuel motorstarter), tre poler, ABB MS132 (op til ti ampere). De ydre mål er fra ABB's datablad
// "Manual motor starter MS132" (2CDC131021D0201): målskitsen (s. 3) og de tekniske data. Fronten (drejegreb med
// udløst stilling, indstillingshjul, indikering af kortslutning) er fra databladet og ABB's oversigt over manuelle
// motorstartere (2CDC131045B0203). Ingen af dokumenterne har et snit, så det indre er tegnet efter den almindelige
// opbygning; det står i kilde.antaget.
// x er dybden fra DIN-skinnens flade mod fronten, y op og z på tværs (polerne ved z = 14, 1,5 og −14 som på
// målskitsen). Et hjørne er skåret væk gennem midterpolen bag fronten, så fronten med drejegrebet står hel.
// Animationen viser skiftevis en kortslutning (spolens slagstift slår kontaktbroen op) og en overbelastning
// (bimetallet bøjer og udløser låsen); grebet går i udløst stilling og slås til igen.
import type * as THREE from 'three';
import { fjeder, materialer, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra målskitsen (MS132 til og med ti ampere). Mål i mm, regnet fra skinnens flade.
const HØJDE = 90;
const BREDDE = 45;
const POLER = [14, 1.5, -14]; // klemmernes placering på tværs
const Y_KLEMME = 75 / 2; // klemmeskruerne
const X_SKULDER = 43.5;
const X_FRONT = 72.4;
const X_GREB = 81.25; // drejegrebets top
const FRONT = 45;
const X_KROG = 5.5;
const GREB_Y = 1.7; // drejegrebets midte over aksen
// Målt på målskitsen
const GREB_R = 12.5;
const HJUL = { z: 13.6, y: -14.4, r: 4 }; // indstillingshjulet
const VINDUE = { z0: -22, z1: -7, y0: -21, y1: -14 }; // indikering ved kortslutning

// Antaget
const VÆG = 1.2;
const X_SNIT = 43; // hjørnesnittet går ind til lige bag fronten
const SKINNE_B = 35;
const SKINNE_H = 7.5;
const SKINNE_INDRE = 27;
const D = 4; // de indre deles halve tykkelse

export const motorvaern: Komponent = {
  id: 'motorvaern',
  titel: 'Motorværn',
  beskrivelse: 'Motorværn (manuel motorstarter) skåret op gennem midterpolen: strømmen går gennem en magnetisk udløser, en kontaktbro, der bryder to steder, og et bimetal. Ved kortslutning slår spolens stift broen op med det samme; ved overbelastning bøjer bimetallet og udløser låsen.',
  fag: 'Elektriske installationer',
  kilde: {
    titel: 'Manual motor starter MS132 (data sheet)',
    udgiver: 'ABB STOTZ-KONTAKT',
    udgave: '2CDC131021D0201',
    url: 'https://library.e.abb.com/public/c76fa09b26aa4afbc1257766004e05c7/2CDC131021D0201.pdf',
    model: 'MS132, tre poler, til og med ti ampere',
    maal: [
      'Højden, bredden og klemmernes placering',
      'Dybden til skulderen, til frontens flade og til drejegrebet, frontens højde og krogen bag skinnen',
      'Drejegrebets og indstillingshjulets placering på fronten',
      'Databladets beskrivelse: termisk og magnetisk udløsning, indstilling af strømmen og indikering af kortslutning',
    ],
    antaget: [
      'Dokumenterne har ikke et snit: klemmerne, spolen med slagstift, kontaktbroen med de faste kontakter, slukkekamrene, bimetallet og mekanismen er tegnet efter den almindelige opbygning af et motorværn',
      'Mekanismen er forenklet til drejegrebet, en lås og en kontaktbærer, som åbner alle tre broer',
      'Huset er tegnet som en skal med vægge, og skinnen er en standard DIN-skinne',
    ],
    stykliste: 'Databladets beskrivelse og fronten i ABB’s oversigt; delene efter den almindelige opbygning',
    bilag: [
      {
        titel: 'Manual motor starters (overview)',
        udgiver: 'ABB',
        udgave: '2CDC131045B0203',
        url: 'https://library.e.abb.com/public/463544f317704c96c1257bf100321571/2CDC131045B0203.pdf',
        brugtTil: 'Fronten: drejegreb med udløst stilling, indikering ved kortslutning, låsbart greb og testfunktion',
      },
    ],
  },
  dele: [
    { navn: 'Hus med krog og lås til skinnen', label: 'mv_hus' },
    { navn: 'Burklemmer med skruer', label: 'mv_klemme' },
    { navn: 'Magnetisk udløser (spole med slagstift)', label: 'mv_spole' },
    { navn: 'Kontaktbro med faste kontakter', label: 'mv_kontakt' },
    { navn: 'Slukkekamre', label: 'mv_kammer' },
    { navn: 'Termisk udløser (bimetal)', label: 'mv_bimetal' },
    { navn: 'Drejegreb og mekanisme', label: 'mv_greb' },
    { navn: 'Indstillingshjul', label: 'mv_hjul' },
    { navn: 'DIN-skinne', label: 'mv_skinne' },
  ],
  labels: [
    { id: 'mv_klemme', lag: 'dele', gruppe: 'Motorværn', navn: 'Klemmer', def: 'Forsyningen tilsluttes foroven og motoren forneden, en klemme pr. fase. Skruerne sidder i skulderen på forsiden.' },
    { id: 'mv_spole', lag: 'dele', gruppe: 'Motorværn', navn: 'Magnetisk udløser', def: 'En spole i strømvejen. Ved kortslutning trækker den ankeret ned, og slagstiften slår kontaktbroen op med det samme, før mekanismen når at reagere.' },
    { id: 'mv_kontakt', lag: 'dele', gruppe: 'Motorværn', navn: 'Kontaktbro', def: 'Broen bryder strømmen to steder på én gang. Det giver to lysbuer i serie, som begrænser kortslutningsstrømmen.' },
    { id: 'mv_kammer', lag: 'dele', gruppe: 'Motorværn', navn: 'Slukkekamre', def: 'Ved hvert brydested sidder plader, som deler og køler lysbuen, så den slukker.' },
    { id: 'mv_bimetal', lag: 'dele', gruppe: 'Motorværn', navn: 'Bimetal', def: 'Motorstrømmen varmer bimetallet. Er motoren overbelastet, bøjer det efter en tid, der afhænger af strømmen, og skubber udløserstangen, så låsen slipper.' },
    { id: 'mv_greb', lag: 'dele', gruppe: 'Motorværn', navn: 'Drejegreb', def: 'Med grebet startes og stoppes motoren. Efter en udløsning står grebet i udløst stilling og skal drejes til fra, før motorværnet kan slås til igen.' },
    { id: 'mv_hjul', lag: 'dele', gruppe: 'Motorværn', navn: 'Indstillingshjul', def: 'Hjulet stilles på motorens mærkestrøm fra typeskiltet. Det ændrer, hvor meget bimetallet skal bøje, før det udløser.' },
    { id: 'mv_hus', lag: 'dele', gruppe: 'Hus og montage', navn: 'Hus', def: 'Huset af isolerende kunststof har en skillevæg mellem faserne. Fronten med grebet stikker ud gennem afdækningen.' },
    { id: 'mv_skinne', lag: 'dele', gruppe: 'Hus og montage', navn: 'DIN-skinne', def: 'Motorværnet hægtes på skinnen med krogen og holdes af en fjedrende lås.' },
    { id: 'motorvaern', lag: 'tryk', begreb: 'motorvaern', def: 'Motorværnet beskytter motoren mod overbelastning med et bimetal og mod kortslutning med en magnetisk udløser, og det bruges også til at starte og stoppe motoren.' },
    { id: 'strombegr', lag: 'tryk', begreb: 'strombegr', def: 'Ved en stor kortslutning slår slagstiften broen op meget hurtigt, og de to lysbuer bremser strømmen, så spidsstrømmen bliver langt mindre end uden motorværnet.' },
  ],
  byg(T): Model {
    const Z_SNIT = POLER[1]; // gennem midterpolens midte
    const mm = (x: number) => x / 60; // 1 enhed = 60 mm
    // Planernes afstand fra origo skal være i modellens enheder, ikke i mm
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), mm(Z_SNIT)), new T.Plane(new T.Vector3(1, 0, 0), -mm(X_SNIT))];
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
    const cylY = (r: number, x: number, y0: number, y1: number, z: number, mat: THREE.Material, mål: THREE.Object3D = gruppe, indre = 0) => {
      // Lodret cylinder (eller rør) om aksen (x, z)
      const f = new T.Shape().absarc(0, 0, mm(r), 0, 2 * Math.PI, false);
      if (indre > 0) f.holes.push(new T.Path().absarc(0, 0, mm(indre), 0, 2 * Math.PI, true));
      const g = new T.ExtrudeGeometry(f, { depth: mm(y1 - y0), bevelEnabled: false, curveSegments: 24 });
      const me = new T.Mesh(g, mat);
      me.rotation.x = -Math.PI / 2; // lokal z → verdens y
      me.position.set(mm(x), mm(y0), mm(z));
      mål.add(me);
      return me;
    };
    const hvid = m.plast.clone();
    hvid.color.setHex(0x3f444c); // motorværnet er mørkegråt
    const front = m.plast.clone();
    front.color.setHex(0x5b616b);
    const kobber = m.bronze.clone();
    kobber.color.setHex(0xc9874f);
    const sølv = m.staalSnit.clone();
    sølv.color.setHex(0xe2e4e8);
    const sort = m.gummi;
    const rød = m.plast.clone();
    rød.color.setHex(0xc8372d);
    const zB = BREDDE / 2;
    const hY = HØJDE / 2;
    const fY = FRONT / 2;

    // Huset: sidevægge (profil), top og bund med åbninger, skulder, front og bagvæg; skillevægge mellem polerne
    const profil = form([[0, -hY], [X_SKULDER, -hY], [X_SKULDER, -fY], [X_FRONT, -fY], [X_FRONT, fY], [X_SKULDER, fY], [X_SKULDER, hY], [0, hY]]);
    side(profil, -zB, -zB + 1, hvid);
    side(profil, zB - 1, zB, hvid);
    const zV0 = -zB + 1;
    const zV1 = zB - 1;
    for (const s of [1, -1]) {
      const ys = (a: number, b: number): [number, number] => (s > 0 ? [a, b] : [-b, -a]);
      kasse(0, 24, ...ys(hY - VÆG, hY), zV0, zV1, hvid);
      kasse(36, X_SKULDER, ...ys(hY - VÆG, hY), zV0, zV1, hvid);
      kasse(X_SKULDER - VÆG, X_SKULDER, ...ys(fY, Y_KLEMME - 3.5), zV0, zV1, hvid);
      kasse(X_SKULDER - VÆG, X_SKULDER, ...ys(Y_KLEMME + 3.5, hY), zV0, zV1, hvid);
      kasse(X_SKULDER, X_FRONT, ...ys(fY - VÆG, fY), zV0, zV1, front);
    }
    kasse(X_FRONT - VÆG, X_FRONT, -fY + VÆG, fY - VÆG, zV0, zV1, front);
    kasse(0, VÆG, -hY, hY, zV0, zV1, hvid);
    for (const zs of [(POLER[0] + POLER[1]) / 2, (POLER[1] + POLER[2]) / 2]) kasse(VÆG, X_SKULDER - VÆG, -hY + VÆG, hY - VÆG, zs - 0.5, zs + 0.5, hvid);
    // Krogen foroven og låsen forneden griber om skinnens flanger
    kasse(-X_KROG, 0, SKINNE_B / 2 + 0.1, SKINNE_B / 2 + 4.5, -zB, zB, hvid);
    kasse(-2.6, -1.05, SKINNE_INDRE / 2 + 1.5, SKINNE_B / 2 + 0.1, -zB, zB, hvid);
    kasse(-X_KROG, 0, -SKINNE_B / 2 - 4.5, -SKINNE_B / 2 - 0.1, -zB, zB, sort);
    kasse(-2.6, -1.05, -SKINNE_B / 2 - 0.1, -SKINNE_INDRE / 2 - 1.5, -zB, zB, sort);
    const fi = SKINNE_INDRE / 2;
    side(form([
      [-SKINNE_H, -fi], [-SKINNE_H, fi], [-1, fi], [-1, SKINNE_B / 2], [0, SKINNE_B / 2], [0, fi - 1],
      [-SKINNE_H + 1, fi - 1], [-SKINNE_H + 1, -fi + 1], [0, -fi + 1], [0, -SKINNE_B / 2], [-1, -SKINNE_B / 2], [-1, -fi],
    ]), -32, 32, m.staalSnit);

    // Polerne: klemmer, spole, faste kontakter og kontaktbro, slukkekamre og bimetal
    const broer: THREE.Group[] = [];
    const brofjedre: THREE.Group[] = [];
    const ankre: THREE.Group[] = [];
    const bimetaller: THREE.Group[] = [];
    for (const zp of POLER) {
      const om = (h: number): [number, number] => [zp - h, zp + h];
      for (const t of [1, -1]) {
        const ys = (a: number, b: number): [number, number] => (t > 0 ? [a, b] : [-b, -a]);
        kasse(24, 26, ...ys(31.5, 43.5), ...om(D), m.staalSnit); // burets bagside
        kasse(34, 36, ...ys(31.5, 43.5), ...om(D), m.staalSnit); // burets forside
        kasse(26, 30, ...ys(31.5, 33.5), ...om(D), m.staalSnit);
        kasse(31.5, 34, ...ys(31.5, 33.5), ...om(D), m.staalSnit);
        const skrue = new T.Mesh(new T.CylinderGeometry(mm(3.2), mm(3.2), mm(X_SKULDER - 36), 16), m.staalSnit);
        skrue.rotation.z = Math.PI / 2;
        skrue.position.set(mm((36 + X_SKULDER) / 2), mm(t * Y_KLEMME), mm(zp));
        gruppe.add(skrue);
      }
      // Klempladen foroven → spolen (om en lodret akse ved x = 20) → den venstre faste kontakt
      kasse(30, 31.5, 20, 42, ...om(3.5), kobber);
      kasse(20, 31.5, 20, 21.5, ...om(3.5), kobber);
      cylY(6, 20, 8, 20, zp, kobber, gruppe, 3.6); // viklingen
      kasse(14, 18.5, 6.5, 8, ...om(3), kobber); // spolens bund → den faste kontakts holder (fri af slagstiften)
      kasse(14, 15.5, 2.5, 6.5, ...om(3), kobber);
      kasse(13, 18, 1, 2.5, ...om(2), sølv); // venstre fast kontakt
      const anker = new T.Group();
      gruppe.add(anker);
      ankre.push(anker);
      cylY(2.6, 20, 9, 18, zp, m.staalSnit, anker); // ankeret i spolen
      cylY(1, 20, 0.5, 9, zp, m.staalSnit, anker); // slagstiften ned mod broen
      // Højre fast kontakt med holder ned til bimetallet
      kasse(32, 36.5, 1, 2.5, ...om(2), sølv);
      kasse(32, 38.5, 2.5, 4, ...om(3), kobber);
      kasse(37, 38.5, -30, 2.5, ...om(3), kobber);
      // Kontaktbroen med sølvpuder; fjederen under trykker den op mod de faste kontakter
      const bro = new T.Group();
      gruppe.add(bro);
      broer.push(bro);
      kasse(12, 36.5, -2, 0, ...om(2.5), kobber, bro);
      kasse(13, 18, 0, 1, ...om(2), sølv, bro);
      kasse(32, 36.5, 0, 1, ...om(2), sølv, bro);
      const brofjeder = new T.Group();
      brofjeder.position.set(mm(25), mm(-12), mm(zp));
      brofjeder.rotation.x = -Math.PI / 2;
      brofjeder.add(fjeder(T, mm(1.8), mm(0.35), 0, mm(10), 5, m.fjeder));
      gruppe.add(brofjeder);
      brofjedre.push(brofjeder);
      kasse(22, 28, -13, -12, ...om(3), hvid); // fjederens fod
      // Slukkekamrene ved de to brydesteder
      for (let i = 0; i < 5; i++) {
        const y = -5 + i * 2.6;
        kasse(3, 11, y, y + 0.8, ...om(D), m.staalSnit);
        kasse(39.5, 42, y, y + 0.8, ...om(D), m.staalSnit);
      }
      // Bimetallet: fod ved klempladen forneden, fri top mod udløserstangen
      const bimetal = new T.Group();
      bimetal.position.set(mm(33), mm(-30), 0);
      gruppe.add(bimetal);
      bimetaller.push(bimetal);
      kasse(-0.8, 0, 0, 20, ...om(3), kobber, bimetal);
      kasse(0, 0.8, 0, 20, ...om(3), m.staalSnit, bimetal);
      kasse(33, 38.5, -31.5, -30, ...om(3), kobber); // varmetråden fra holderen til bimetallets fod
      kasse(30, 31.5, -42, -31.5, ...om(3.5), kobber); // klempladen forneden
      kasse(31.5, 33, -31.5, -30, ...om(3), kobber);
    }

    // Mekanismen: kontaktbæreren over alle poler, låsen, udløserstangen, drejegrebet og indstillingshjulet
    const bærer = new T.Group();
    gruppe.add(bærer);
    kasse(28, 31, 0.5, 2.5, POLER[2] - 4, POLER[0] + 4, m.plast, bærer); // ligger over broerne og trykker dem ned, når motorværnet er fra
    const stang = new T.Group(); // den termiske udløserstang ud for bimetallernes top
    gruppe.add(stang);
    kasse(34.5, 36, -12, -10, POLER[2] - 4, POLER[0] + 4, m.plast, stang);
    const lås = new T.Group();
    lås.position.set(mm(46), mm(-4), 0);
    gruppe.add(lås);
    kasse(-8, 2, -1, 1, -3, 3, sort, lås);
    const greb = new T.Group();
    greb.position.set(0, mm(GREB_Y), 0);
    gruppe.add(greb);
    const knap = new T.Mesh(new T.CylinderGeometry(mm(GREB_R), mm(GREB_R), mm(X_GREB - X_FRONT), 40), sort);
    knap.rotation.z = Math.PI / 2;
    knap.position.x = mm((X_FRONT + X_GREB) / 2);
    greb.add(knap);
    kasse(X_FRONT + 2, X_GREB + 1.5, -2, 2, -GREB_R, GREB_R, sort, greb); // grebets ryg
    kasse(X_GREB, X_GREB + 0.3, 5, 9, -1, 1, m.plast, greb); // markeringen
    const aksel = new T.Mesh(new T.CylinderGeometry(mm(2), mm(2), mm(X_FRONT - 46), 16), m.staalSnit);
    aksel.rotation.z = Math.PI / 2;
    aksel.position.set(mm((X_FRONT + 46) / 2), 0, 0);
    greb.add(aksel);
    const hjul = new T.Mesh(new T.CylinderGeometry(mm(HJUL.r), mm(HJUL.r), mm(1.5), 24), m.plast);
    hjul.rotation.z = Math.PI / 2;
    hjul.position.set(mm(X_FRONT + 0.75), mm(HJUL.y), mm(HJUL.z));
    gruppe.add(hjul);
    kasse(X_FRONT + 1.4, X_FRONT + 1.7, HJUL.y - 0.5, HJUL.y + 0.5, HJUL.z - 3, HJUL.z + 3, sort);
    kasse(X_FRONT, X_FRONT + 0.5, VINDUE.y0, VINDUE.y1, VINDUE.z0, VINDUE.z1, sort); // vinduet
    const flag = kasse(X_FRONT + 0.5, X_FRONT + 0.8, VINDUE.y0 + 1, VINDUE.y1 - 1, VINDUE.z0 + 1, VINDUE.z1 - 1, rød);

    // Strømmen i midterpolen lige foran snittet
    const zf = POLER[1] + 0.8;
    const P = (pkt: number[][]) => pkt.map(([x, y]) => [mm(x), mm(y), mm(zf)] as [number, number, number]);
    const strøm = strømbånd(T, [P([
      [28, 60], [28, 40], [30.75, 33], [30.75, 22], [24, 20.75], [20, 18], [20, 9], [16, 7.25], [14.75, 4], [15.5, 1.75], [20, -1], [30, -1],
      [34.5, 1.75], [37.75, 1], [37.75, -20], [37.75, -30.75], [33, -30.75], [30.75, -34], [28, -40], [28, -60],
    ])], { start: TRYKFARVER.midt, radius: mm(0.7), fart: 0.45, antal: 16, opacitet: 0.9 });
    gruppe.add(strøm.gruppe);

    // Stillingen: s = 0 slået til, s = 1 udløst; slag = ankerets eller bimetallets bevægelse; kort = kortslutning
    const stil = (s: number, slag: number, bøjning: number, kort: boolean) => {
      // Broen trykkes ned af bæreren, når motorværnet er udløst, og af slagstiften allerede før, ved kortslutning
      const ned = Math.max(2.5 * s, kort ? Math.min(2.5, 1.2 * slag - 0.5) : 0);
      for (const b of broer) b.position.y = mm(-ned);
      for (const f of brofjedre) f.scale.z = (10 - ned) / 10;
      for (const a of ankre) a.position.y = mm(-1.2 * slag);
      for (const b of bimetaller) b.rotation.z = -0.06 * bøjning;
      bærer.position.y = mm(-2.5 * s);
      stang.position.x = mm(Math.max(0, 1.2 * bøjning - 0.7)); // bimetallets top skubber stangen
      lås.rotation.z = 0.3 * s;
      greb.rotation.x = -Math.PI / 4 * s; // til → udløst
      flag.scale.setScalar(kort && s > 0.5 ? 1 : 1e-4);
      strøm.gruppe.scale.setScalar(s < 0.02 ? 1 : 1e-4);
    };
    stil(0, 0, 0, false);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        mv_hus: p(X_FRONT - VÆG / 2, 12, -15),
        mv_klemme: p(25, 37, POLER[1]),
        mv_spole: p(20 - 4.8, 14, POLER[1]),
        mv_kontakt: p(15.5, 1.75, POLER[1]),
        mv_kammer: p(7, -5 + 2 * 2.6 + 0.4, POLER[1]),
        mv_bimetal: p(33, -22, POLER[1]),
        mv_greb: p(X_GREB, GREB_Y, 0),
        mv_hjul: p(X_FRONT + 1.5, HJUL.y, HJUL.z),
        mv_skinne: p(-SKINNE_H + 0.5, 0, -25),
        motorvaern: p(X_FRONT, 12, 8),
        strombegr: p(40.5, -2.4 + 0.4, POLER[1]),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [1.75, 0.7, 2.65], mål: [0.55, 0, 0] },
      opdater(t) {
        // Hver anden udløsning er en kortslutning (ankeret slår), hver anden en overbelastning (bimetallet bøjer)
        const n = Math.floor(t / 8);
        const f = (t % 8) / 8;
        const kort = n % 2 === 0;
        const forløb = kort ? (f < 0.55 ? 0 : f < 0.6 ? (f - 0.55) / 0.05 : 1) : f < 0.2 ? 0 : f < 0.6 ? (f - 0.2) / 0.4 : 1;
        const s = f < 0.6 ? 0 : f < 0.64 ? (f - 0.6) / 0.04 : f < 0.9 ? 1 : f < 0.96 ? 1 - (f - 0.9) / 0.06 : 0;
        const tilbage = f < 0.9 ? 1 : f < 0.96 ? 1 - (f - 0.9) / 0.06 : 0;
        stil(s, kort ? forløb * tilbage : 0, kort ? 0 : forløb * tilbage, kort);
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(28, hY, POLER[1]), retning: new T.Vector3(0, 1, 0), dn: 4 },
        ud: { punkt: p(28, -hY, POLER[1]), retning: new T.Vector3(0, -1, 0), dn: 4 },
      },
    };
  },
};

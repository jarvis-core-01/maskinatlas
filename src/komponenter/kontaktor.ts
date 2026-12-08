// Kontaktor, tre hovedpoler og en indbygget brydekontakt, ABB AF09-30-01. De ydre mål er fra ABB's tekniske datablad
// (1SBC101402D0201): målskitsen (s. 8) med for- og sidebillede, klemmernes mærkning og placering (s. 8), fotoet af
// fronten (s. 1) og de tekniske data (spolens elektroniske styring, spejlkontakten, klemmerne). Databladet har ikke
// et snit, så det indre er tegnet efter den almindelige opbygning af en lille kontaktor; det står i kilde.antaget.
// x er dybden fra DIN-skinnens flade mod fronten, y op og z på tværs. Set forfra sidder klemmerne fra venstre
// 1L1, 3L2, 5L3 og 21/22 (hjælpekontakten); venstre er +z. Et hjørne er skåret væk gennem polen 3L2 bag fronten,
// så fronten står hel. Animationen trækker kontaktoren og slipper den igen.
import type * as THREE from 'three';
import { fjeder, materialer, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra målskitsen. Mål i mm, regnet fra skinnens flade.
const BREDDE = 45;
const HØJDE = 80;
const X_FOD = -5.5; // fødderne går bag skinnens flade
const X_FRONT = 71 - 5.5; // frontens flade (dybden fra fødderne er 71)
const X_TAP = 77 - 5.5; // kontaktbærerens tapper i fronten, når kontaktoren er sluppet (dybden fra fødderne er 77)
const SPOLE_TOP = HØJDE / 2 + 6; // spoleklemmernes blok rager op over huset
// Målt på sidebilledet (skala fra de målsatte dybder)
const X_SOKKEL = 38; // soklens front; den mørke front sidder foran
const FRONT_Y: [number, number] = [-36, 35.5]; // frontens bund og top
const BLOK = { x0: 24, x1: 45 }; // spoleklemmernes blok
// Målt på forsiden
const POLER = [16.2, 5.4, -5.4, -16.2]; // 1L1, 3L2, 5L3 og hjælpekontakten 21/22
const Y_KL = [27, -25]; // klemmerækkerne foroven og forneden
const Z_SPOLE = 12; // spoleklemmernes skruer (A1 og A2)
const Y_SPOLE = 41;
const TAP_Y: [number, number] = [-12, 3]; // bærerens tapper
const SKILT = { z0: -19, z1: 3, y0: -19.5, y1: -13 };

// Antaget
const VÆG = 1.2;
const SLAG = 3.5; // ankerets vandring
const ÅBNING = 2.3; // afstanden mellem kontakterne, når kontaktoren er sluppet (resten af slaget er overvandring)
const NC_ÅBNER = 1.2; // hjælpekontakten åbner efter så meget af slaget, før hovedkontakterne slutter
const Z_SNIT = POLER[1];
const X_SNIT = 59.5; // hjørnesnittet går ind til lige bag fronten
const SKINNE_B = 35;
const SKINNE_H = 7.5;
const SKINNE_INDRE = 27;
// Hovedkontakterne (kontaktoren sluppet): fast skinne, sølvpude, bro og bærerens tværstykke
const X_FAST = 43; // den faste skinnes bagside
const B0 = 48.8; // broens bagside
const X_TVÆR = 55; // tværstykket, kontaktfjederen trykker imod
// Hjælpekontakten (sluppet = sluttet): den faste pude vender bagud, broen ligger bag den
const N0 = 47.5;
const X_NC_FAST = 51;

export const kontaktor: Komponent = {
  id: 'kontaktor',
  titel: 'Kontaktor',
  beskrivelse: 'Kontaktor skåret op gennem en hovedpol: når spolen får strøm, trækker kernen ankeret til sig, og kontaktbæreren lukker de tre hovedkontakter. Den fjerde pol er en brydekontakt, som åbner først. Mister spolen strømmen, skubber returfjedrene ankeret frem, og kontakterne åbner.',
  fag: 'Elektriske installationer',
  kilde: {
    titel: 'AF09-30-01 / AF09Z-30-01 3-pole Contactors (technical datasheet)',
    udgiver: 'ABB',
    udgave: '1SBC101402D0201',
    url: 'https://library.e.abb.com/public/084359a07eda807bc12578610035133d/1SBC101402D0201.pdf',
    model: 'AF09-30-01, tre hovedpoler og en indbygget brydekontakt, skrueklemmer',
    maal: [
      'Bredden, højden og spoleklemmernes blok over huset (forsiden på målskitsen)',
      'Dybden fra fødderne til fronten og til bærerens tapper, og fødderne bag skinnens flade (sidebilledet)',
      'Soklens og frontens omrids, klemmerækkerne, tappernes og skiltets placering (målt på målskitsen)',
      'Klemmernes mærkning og rækkefølge: tre hovedpoler og en brydekontakt',
      'Databladets beskrivelse: elektronisk spolestyring til vekselspænding og jævnspænding, spejlkontakt, skrueklemmer med bur',
    ],
    antaget: [
      'Databladet har ikke et snit: kernen, spolen med print, ankeret, returfjedrene, kontaktbæreren, broerne med kontaktfjedre og de faste kontakter er tegnet efter den almindelige opbygning af en lille kontaktor',
      'Magnetsystemet sidder i den lyse sokkel og kontaktsystemet i den mørke front',
      'De hvide tapper i fronten er tolket som bærerens forende ud fra fotoet og sidebilledet',
      'Ankerets slag, kontaktåbningen og overvandringen er typiske værdier',
      'Huset er tegnet som en skal med vægge, og skinnen er en standard DIN-skinne',
    ],
    stykliste: 'Databladets beskrivelse, klemmemærkningen og fotoet af fronten; delene efter den almindelige opbygning',
  },
  dele: [
    { navn: 'Spole med elektronisk styring (print)', label: 'ko_spole' },
    { navn: 'Jernkerne', label: 'ko_kerne' },
    { navn: 'Anker med returfjedre', label: 'ko_anker' },
    { navn: 'Kontaktbærer', label: 'ko_baerer' },
    { navn: 'Kontaktbroer med kontaktfjedre', label: 'ko_bro' },
    { navn: 'Faste kontakter på kobberskinner', label: 'ko_fast' },
    { navn: 'Hjælpekontakt (bryde)', label: 'ko_hjaelp' },
    { navn: 'Klemmer med bur og skrue', label: 'ko_klemme' },
    { navn: 'Hus: sokkel, front og skillevægge', label: 'ko_hus' },
    { navn: 'Spoleklemmer', label: 'ko_spoleklemme' },
    { navn: 'DIN-skinne', label: 'ko_skinne' },
  ],
  labels: [
    { id: 'ko_spole', lag: 'dele', gruppe: 'Kontaktor', navn: 'Spole', def: 'Spolen sidder om kernens midterben. Et lille print ensretter styrespændingen og giver en kraftig strøm, mens ankeret trækkes til, og derefter kun en lille holdestrøm.' },
    { id: 'ko_kerne', lag: 'dele', gruppe: 'Kontaktor', navn: 'Jernkerne', def: 'Den faste, E-formede kerne leder spolens magnetfelt. Når spolen får strøm, trækker kernen ankeret til sig.' },
    { id: 'ko_anker', lag: 'dele', gruppe: 'Kontaktor', navn: 'Anker og returfjedre', def: 'Ankeret sidder på kontaktbæreren. Returfjedrene skubber det frem igen, når spolen mister strømmen, så kontakterne åbner.' },
    { id: 'ko_baerer', lag: 'dele', gruppe: 'Kontaktor', navn: 'Kontaktbærer', def: 'Bæreren af plast flytter alle broerne på én gang, når ankeret trækkes ind. Dens forende kan ses i fronten.' },
    { id: 'ko_bro', lag: 'dele', gruppe: 'Kontaktor', navn: 'Kontaktbro', def: 'Hver hovedpol har en bro, der slutter to steder på én gang. Kontaktfjederen presser broen mod de faste kontakter, så kontakttrykket holdes, selv når sølvet slides.' },
    { id: 'ko_fast', lag: 'dele', gruppe: 'Kontaktor', navn: 'Faste kontakter', def: 'Sølvpuderne sidder på kobberskinner fra klemmerne. Strømmen går fra den øverste klemme gennem broen til den nederste.' },
    { id: 'ko_hjaelp', lag: 'dele', gruppe: 'Kontaktor', navn: 'Hjælpekontakt', def: 'Den fjerde pol er en brydekontakt til styringen. Den er en spejlkontakt: den åbner, før hovedkontakterne slutter, så den aldrig er sluttet samtidig med dem.' },
    { id: 'ko_klemme', lag: 'dele', gruppe: 'Kontaktor', navn: 'Klemmer', def: 'Forsyningen tilsluttes foroven og belastningen forneden. Lederen føres ind ovenfra eller nedefra, og skruen i fronten spænder buret om lederen.' },
    { id: 'ko_hus', lag: 'dele', gruppe: 'Hus og montage', navn: 'Hus', def: 'En lys sokkel med magnetsystemet og en mørk front med kontaktsystemet. Skillevægge holder faserne adskilt.' },
    { id: 'ko_spoleklemme', lag: 'dele', gruppe: 'Hus og montage', navn: 'Spoleklemmer', def: 'Styrespændingen til spolen tilsluttes de to klemmer øverst. Den samme spole kan bruges ved både vekselspænding og jævnspænding inden for et bredt område.' },
    { id: 'ko_skinne', lag: 'dele', gruppe: 'Hus og montage', navn: 'DIN-skinne', def: 'Kontaktoren hægtes på skinnen foroven og holdes af en fjedrende lås forneden.' },
    { id: 'kontaktor', lag: 'tryk', begreb: 'kontaktor', def: 'Kontaktoren er en fjernstyret afbryder: en lille strøm i spolen tænder og slukker en stor belastningsstrøm. Den kan ikke bryde en kortslutning og skal beskyttes af en sikring eller et motorværn.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 60; // 1 enhed = 60 mm
    // Planernes afstand fra origo skal være i modellens enheder, ikke i mm
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), mm(Z_SNIT)), new T.Plane(new T.Vector3(1, 0, 0), -mm(X_SNIT))];
    const m = materialer(T, { x: snit, z: snit, kryds: true });
    const gruppe = new T.Group();
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material, mål: THREE.Object3D = gruppe) => {
      // Rækkefølgen af grænserne er ligegyldig; en negativ størrelse ville vende fladerne
      const g = new T.BoxGeometry(mm(Math.abs(x1 - x0)), mm(Math.abs(y1 - y0)), mm(Math.abs(z1 - z0)));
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
    const rekt = (a0: number, a1: number, b0: number, b1: number, hul = false) => {
      const pkt: [number, number][] = [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
      const f = hul ? new T.Path() : new T.Shape();
      pkt.forEach(([a, b], i) => (i ? f.lineTo(mm(a), mm(b)) : f.moveTo(mm(a), mm(b))));
      f.closePath();
      return f;
    };
    // Profil i (x, y) trukket langs z
    const side = (f: THREE.Shape, z0: number, z1: number, mat: THREE.Material) => {
      const g = new T.ExtrudeGeometry(f, { depth: mm(z1 - z0), bevelEnabled: false });
      g.translate(0, 0, mm(z0));
      gruppe.add(new T.Mesh(g, mat));
    };
    // Profil i (a, y) med a = −z trukket langs x
    const langsX = (f: THREE.Shape, x0: number, x1: number, mat: THREE.Material, mål: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.ExtrudeGeometry(f, { depth: mm(x1 - x0), bevelEnabled: false, curveSegments: 24 }), mat);
      me.rotation.y = Math.PI / 2; // lokal z → verdens x, lokal x → verdens −z
      me.position.x = mm(x0);
      mål.add(me);
      return me;
    };
    const ringX = (zi: number, yi: number, zo: number, yo: number, x0: number, x1: number, mat: THREE.Material) => {
      const f = rekt(-zo, zo, -yo, yo) as THREE.Shape;
      f.holes.push(rekt(-zi, zi, -yi, yi, true));
      langsX(f, x0, x1, mat);
    };
    const cylX = (r: number, x0: number, x1: number, y: number, z: number, mat: THREE.Material, mål: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), mm(x1 - x0), 20), mat);
      me.rotation.z = Math.PI / 2;
      me.position.set(mm((x0 + x1) / 2), mm(y), mm(z));
      mål.add(me);
      return me;
    };
    const skrue = (x0: number, x1: number, y: number, z: number, r: number) => {
      cylX(r, x0, x1, y, z, m.staalSnit);
      kasse(x1 - 0.3, x1 + 0.05, y - 0.35, y + 0.35, z - r * 0.7, z + r * 0.7, sort); // krydskærven
      kasse(x1 - 0.3, x1 + 0.05, y - r * 0.7, y + r * 0.7, z - 0.35, z + 0.35, sort);
    };
    // Faste fjedre langs x: bygget fra x = 0 til længden l0 og strakt med scale.z
    const fjederX = (x: number, y: number, z: number, l0: number, r: number, tråd: number, vindinger: number) => {
      const g = new T.Group();
      g.position.set(mm(x), mm(y), mm(z));
      g.rotation.y = Math.PI / 2;
      g.add(fjeder(T, mm(r), mm(tråd), 0, mm(l0), vindinger, m.fjeder));
      gruppe.add(g);
      return g;
    };

    const lys = m.plast.clone();
    lys.color.setHex(0xd6d9dd); // soklen er lysegrå
    const mørk = m.plast.clone();
    mørk.color.setHex(0x5d636b); // fronten er mørkegrå
    const kobber = m.bronze.clone();
    kobber.color.setHex(0xc9874f);
    const vikling = kobber.clone() as THREE.MeshStandardMaterial;
    const sølv = m.staalSnit.clone();
    sølv.color.setHex(0xe2e4e8);
    const jern = m.staalSnit.clone();
    jern.color.setHex(0x7b838e);
    const print = m.plast.clone();
    print.color.setHex(0x2e7d4f);
    const sort = m.gummi;
    const rød = m.plast.clone();
    rød.color.setHex(0xc8372d);
    const hvid = m.plast; // kontaktbæreren
    const zB = BREDDE / 2;
    const hY = HØJDE / 2;
    const [fY0, fY1] = FRONT_Y;
    const zF = zB - 0.5; // fronten er en anelse smallere end soklen

    // Soklen: sidevægge, top, bund, bagvæg og en skillevæg mod fronten (åben i midten, hvor bæreren går igennem)
    kasse(0, X_SOKKEL, -hY, hY, -zB, -zB + VÆG, lys);
    kasse(0, X_SOKKEL, -hY, hY, zB - VÆG, zB, lys);
    kasse(0, X_SOKKEL, hY - VÆG, hY, -zB + VÆG, zB - VÆG, lys);
    kasse(0, X_SOKKEL, -hY, -hY + VÆG, -zB + VÆG, zB - VÆG, lys);
    kasse(0, VÆG, -hY + VÆG, hY - VÆG, -zB + VÆG, zB - VÆG, lys);
    kasse(X_SOKKEL - VÆG, X_SOKKEL, 15, hY - VÆG, -zB + VÆG, zB - VÆG, lys);
    kasse(X_SOKKEL - VÆG, X_SOKKEL, -hY + VÆG, -15, -zB + VÆG, zB - VÆG, lys);
    // Fødderne bag skinnens flade: krogen foroven og den fjedrende lås forneden griber om skinnens flanger
    kasse(X_FOD, 0, SKINNE_B / 2 + 0.1, hY, -zB, zB, lys);
    kasse(-2.6, -1.05, SKINNE_INDRE / 2 + 1.5, SKINNE_B / 2 + 0.1, -zB, zB, lys);
    const lås = m.plast.clone();
    lås.color.setHex(0xbfc3c8);
    kasse(X_FOD, 0, -hY, -SKINNE_B / 2 - 0.1, -zB, zB, lås);
    kasse(-2.6, -1.05, -SKINNE_B / 2 - 0.1, -SKINNE_INDRE / 2 - 1.5, -zB, zB, lås);
    const fi = SKINNE_INDRE / 2;
    side(form([
      [-SKINNE_H, -fi], [-SKINNE_H, fi], [-1, fi], [-1, SKINNE_B / 2], [0, SKINNE_B / 2], [0, fi - 1],
      [-SKINNE_H + 1, fi - 1], [-SKINNE_H + 1, -fi + 1], [0, -fi + 1], [0, -SKINNE_B / 2], [-1, -SKINNE_B / 2], [-1, -fi],
    ]), -32, 32, m.staalSnit);

    // Fronten: sidevægge, top og bund med åbninger til lederne, frontplade med huller til skruer og tapper,
    // skillevægge mellem polerne over og under bæreren
    kasse(X_SOKKEL, X_FRONT, fY0, fY1, -zF, -zF + VÆG, mørk);
    kasse(X_SOKKEL, X_FRONT, fY0, fY1, zF - VÆG, zF, mørk);
    const mellem = (a: number, b: number, huller: [number, number][]) => {
      // Stykkerne af [a, b] uden for hullerne
      const ud: [number, number][] = [];
      let x = a;
      for (const [h0, h1] of [...huller].sort((p, q) => p[0] - q[0])) {
        if (h0 > x) ud.push([x, h0]);
        x = Math.max(x, h1);
      }
      if (x < b) ud.push([x, b]);
      return ud;
    };
    const ledere = POLER.map((zp): [number, number] => [zp - 3.2, zp + 3.2]);
    for (const [y0, y1] of [[fY1 - VÆG, fY1], [fY0, fY0 + VÆG]]) {
      kasse(X_SOKKEL, 54, y0, y1, -zF + VÆG, zF - VÆG, mørk);
      kasse(61, X_FRONT - VÆG, y0, y1, -zF + VÆG, zF - VÆG, mørk);
      for (const [z0, z1] of mellem(-zF + VÆG, zF - VÆG, ledere)) kasse(54, 61, y0, y1, z0, z1, mørk);
    }
    const plade = rekt(-zF, zF, fY0, fY1) as THREE.Shape;
    for (const zp of POLER) {
      for (const yk of Y_KL) plade.holes.push(new T.Path().absarc(mm(-zp), mm(yk), mm(3.6), 0, 2 * Math.PI, true));
      plade.holes.push(rekt(-zp - 4, -zp + 4, TAP_Y[0] - 0.5, TAP_Y[1] + 0.5, true));
    }
    langsX(plade, X_FRONT - VÆG, X_FRONT, mørk);
    kasse(X_FRONT, X_FRONT + 0.2, 31.5, fY1, -zF, zF, rød); // den røde stribe foroven
    const skilt = m.plast.clone();
    skilt.color.setHex(0xfafafa);
    kasse(X_FRONT, X_FRONT + 0.3, SKILT.y0, SKILT.y1, SKILT.z0, SKILT.z1, skilt);
    for (const zs of [0, 10.8, -10.8]) {
      kasse(X_SOKKEL, X_FRONT - VÆG, 15, fY1 - VÆG, zs - 0.5, zs + 0.5, mørk);
      kasse(X_SOKKEL, X_FRONT - VÆG, fY0 + VÆG, -15, zs - 0.5, zs + 0.5, mørk);
    }

    // Spoleklemmernes blok oven på huset med skruerne A1 og A2, og forbindelsen ned til printet
    side(form([[BLOK.x0, hY], [X_SOKKEL, hY], [X_SOKKEL, fY1], [BLOK.x1, fY1], [BLOK.x1, SPOLE_TOP], [BLOK.x0, SPOLE_TOP]]), -19.5, 19.5, mørk);
    for (const zs of [Z_SPOLE, -Z_SPOLE]) {
      skrue(BLOK.x1, BLOK.x1 + 1.2, Y_SPOLE, zs, 2.6);
      kasse(29.5, 30.5, 26.2, hY, zs - 1, zs + 1, kobber);
    }

    // Magnetsystemet: E-kerne, spole om midterbenet, printet med den elektroniske styring og afsatser til returfjedrene
    side(form([[2, -16], [18, -16], [18, -11], [7, -11], [7, -5], [18, -5], [18, 5], [7, 5], [7, 11], [18, 11], [18, 16], [2, 16]]), -10, 10, jern);
    ringX(10.5, 5.5, 15.5, 10.5, 7.5, 17.5, vikling);
    ringX(10.5, 5.5, 16, 10.8, 7, 7.5, m.plast); // spolekroppens flanger
    ringX(10.5, 5.5, 16, 10.8, 17.5, 18, m.plast);
    kasse(4, 34, 25, 26.2, -18, 18, print);
    const kondensator = new T.Mesh(new T.CylinderGeometry(mm(3), mm(3), mm(7), 20), m.alu);
    kondensator.position.set(mm(10), mm(26.2 + 3.5), mm(-8));
    gruppe.add(kondensator);
    kasse(18, 26, 26.2, 27.5, -4, 4, sort); // styrekredsen
    kasse(28, 31, 26.2, 28, 6, 10, sort);
    for (const zs of [13, -13]) kasse(11.5, 12.5, 10.5, 25, zs - 0.5, zs + 0.5, kobber); // spolens tilledninger
    for (const t of [1, -1]) {
      const ys = (a: number, b: number): [number, number] => (t > 0 ? [a, b] : [-b, -a]);
      kasse(VÆG, 10, ...ys(16.5, 21.5), -4, 4, lys); // afsatsen, returfjederen står på
    }

    // Anker og kontaktbærer flytter sig sammen. Tegnet sluppet; bæreren flyttes −s langs x.
    const bærer = new T.Group();
    gruppe.add(bærer);
    const xA = 18 + SLAG; // ankerets bagside, når kontaktoren er sluppet
    kasse(xA, xA + 5, -16, 16, -10, 10, jern, bærer);
    kasse(xA, xA + 5, 16, 22, -4, 4, jern, bærer); // ører til returfjedrene
    kasse(xA, xA + 5, -22, -16, -4, 4, jern, bærer);
    kasse(xA + 5, xA + 7, -14, 14, -20.6, 20.6, hvid, bærer); // bagstykket på ankeret
    kasse(X_TVÆR, X_TVÆR + 2, -5, 5, -20.6, 20.6, hvid, bærer); // tværstykket foran broerne
    for (const zp of POLER) {
      for (const t of [1, -1]) kasse(xA + 5, X_TVÆR + 2, -14, 14, zp + t * 3.4, zp + t * 4.4, hvid, bærer); // vangerne
      kasse(X_TVÆR + 2, X_TAP, TAP_Y[0], TAP_Y[1], zp - 3.5, zp + 3.5, hvid, bærer); // tappen ud gennem fronten (foran skinnerne)
    }
    // Knaster på vangerne, der løfter broerne af: bag hovedbroerne, foran hjælpekontaktens bro
    for (const zp of POLER) {
      const nc = zp === POLER[3];
      const [x0, x1] = nc ? [N0 + 1.5 + NC_ÅBNER, N0 + 3 + NC_ÅBNER] : [B0 - 1.5, B0];
      for (const t of [1, -1]) for (const u of [1, -1]) {
        const ys = (a: number, b: number): [number, number] => (u > 0 ? [a, b] : [-b, -a]);
        kasse(x0, x1, ...ys(10.5, 12.5), zp + t * 2.6, zp + t * 3.4, hvid, bærer);
      }
    }
    kasse(42, 43.5, -4, 4, POLER[3] - 4.4, POLER[3] + 4.4, hvid, bærer); // sæde for hjælpekontaktens fjeder
    const returfjedre = [1, -1].map((t) => fjederX(10, t * 19, 0, xA - 10, 2, 0.4, 5));

    // Polerne: bur med skrue foroven og forneden, kobberskinner med faste kontakter, bro med kontaktfjeder
    const PUDER: [number, number][] = [[6.5, 10], [-10, -6.5]]; // sølvpudernes højde på broerne
    const broer: THREE.Group[] = [];
    const kontaktfjedre: THREE.Group[] = [];
    let ncBro = new T.Group();
    let ncFjeder = new T.Group();
    for (const zp of POLER) {
      const nc = zp === POLER[3];
      const om = (h: number): [number, number] => [zp - h, zp + h];
      for (const yk of Y_KL) {
        const op = yk > 0 ? 1 : -1;
        // Buret: en ramme om lederen, trukket frem af skruen, så lederen presses mod skinnen
        kasse(54, 55.2, yk - 3.5, yk + 3.5, ...om(3.2), m.staalSnit);
        kasse(59.8, 61, yk - 3.5, yk + 3.5, ...om(3.2), m.staalSnit);
        for (const t of [1, -1]) kasse(55.2, 59.8, yk - 3.5, yk + 3.5, zp + t * 2.4, zp + t * 3.2, m.staalSnit);
        cylX(1.75, 59, X_FRONT - 2.5, yk, zp, m.staalSnit);
        skrue(X_FRONT - 2.5, X_FRONT - 0.5, yk, zp, 2.8);
        // Skinnen fra buret ind til den faste kontakt
        const xV = nc ? X_NC_FAST : X_FAST; // den lodrette dels bagside
        kasse(57.5, 59, yk - 3.5, yk + 3.5, ...om(2.4), kobber);
        if (op > 0) kasse(57.5, 59, 20, yk - 3.5, ...om(2.4), kobber);
        const yh: [number, number] = op > 0 ? [20, 21.5] : [-21.5, -20];
        kasse(xV, 59, ...yh, ...om(2.4), kobber);
        const yv: [number, number] = op > 0 ? [6.5, 21.5] : [-21.5, -6.5];
        kasse(xV, xV + 1.5, ...yv, ...om(2.4), kobber);
        const yp: [number, number] = op > 0 ? [6.5, 10] : [-10, -6.5];
        if (nc) kasse(xV - 1, xV, ...yp, ...om(2.4), sølv); // puden vender bagud
        else kasse(xV + 1.5, xV + 2.5, ...yp, ...om(2.4), sølv);
      }
      const bro = new T.Group();
      gruppe.add(bro);
      if (nc) {
        kasse(N0, N0 + 1.5, -12.5, 12.5, ...om(3.2), kobber, bro);
        for (const yp of PUDER) kasse(N0 + 1.5, N0 + 2.5, ...yp, ...om(2.4), sølv, bro);
        ncBro = bro;
        ncFjeder = fjederX(43.5, 0, zp, N0 - 43.5, 1.8, 0.35, 4);
      } else {
        kasse(B0, B0 + 1.5, -12.5, 12.5, ...om(3.2), kobber, bro);
        for (const yp of PUDER) kasse(B0 - 1, B0, ...yp, ...om(2.4), sølv, bro);
        broer.push(bro);
        kontaktfjedre.push(fjederX(B0 + 1.5, 0, zp, X_TVÆR - B0 - 1.5, 1.8, 0.35, 4));
      }
    }

    // Strømmen gennem polen 3L2 lige foran snittet, når hovedkontakterne er sluttede
    const zf = Z_SNIT + 0.8;
    const P = (pkt: number[][]) => pkt.map(([x, y]) => [mm(x), mm(y), mm(zf)] as [number, number, number]);
    const strøm = strømbånd(T, [P([
      [56.3, 52], [56.3, 34], [56.3, 27], [58.25, 22.5], [58.25, 20.75], [52, 20.75], [43.75, 20.75], [43.75, 12],
      [45, 8.25], [47.25, 8.25], [47.25, 0], [47.25, -8.25], [45, -8.25], [43.75, -12], [43.75, -20.75], [52, -20.75],
      [58.25, -20.75], [58.25, -22.5], [56.3, -25], [56.3, -34], [56.3, -52],
    ])], { start: TRYKFARVER.midt, radius: mm(0.7), fart: 0.45, antal: 16, opacitet: 0.9 });
    gruppe.add(strøm.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    const ankre: Record<string, THREE.Vector3> = {
      ko_spole: p(12.5, 8, Z_SNIT),
      ko_kerne: p(4.5, -8, Z_SNIT),
      ko_anker: p(xA + 2.5, 0, Z_SNIT),
      ko_baerer: p(X_TVÆR + 1, 3, Z_SNIT),
      ko_bro: p(B0 + 0.75, -4, Z_SNIT),
      ko_fast: p(X_FAST + 2, 8.25, Z_SNIT),
      ko_hjaelp: p(X_FRONT, Y_KL[0], POLER[3]), // hjælpekontaktens klemme; selve kontakten ligger skjult bag de andre poler
      ko_klemme: p(X_FRONT, Y_KL[0], POLER[1]),
      ko_hus: p(X_FRONT, -29, -12),
      ko_spoleklemme: p(BLOK.x1 + 1.2, Y_SPOLE, -Z_SPOLE),
      ko_skinne: p(-SKINNE_H + 0.5, 0, -25),
      kontaktor: p(X_FRONT, 16, 10),
    };

    // s = ankerets vandring fra sluppet (nul) til trukket (SLAG); på = spolen har strøm
    const stil = (s: number, på: boolean) => {
      bærer.position.x = mm(-s);
      const b = Math.min(s, ÅBNING); // hovedbroerne følger med, til de rammer de faste kontakter
      for (const br of broer) br.position.x = mm(-b);
      for (const f of kontaktfjedre) {
        f.position.x = mm(B0 + 1.5 - b);
        f.scale.z = (X_TVÆR - s - (B0 + 1.5 - b)) / (X_TVÆR - B0 - 1.5);
      }
      const n = Math.max(0, s - NC_ÅBNER); // hjælpekontaktens bro trækkes med, når knasterne når den
      ncBro.position.x = mm(-n);
      ncFjeder.position.x = mm(43.5 - s);
      ncFjeder.scale.z = (N0 - n - (43.5 - s)) / (N0 - 43.5);
      for (const f of returfjedre) f.scale.z = (xA - s - 10) / (xA - 10);
      vikling.emissive.setHex(på ? 0x7a3500 : 0x000000);
      strøm.gruppe.scale.setScalar(s >= ÅBNING - 1e-6 ? 1 : 1e-4);
      ankre.ko_anker.x = mm(xA + 2.5 - s);
      ankre.ko_baerer.x = mm(X_TVÆR + 1 - s);
      ankre.ko_bro.x = mm(B0 + 0.75 - b);
    };
    stil(0, false);

    return {
      gruppe,
      ankre,
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [1.5, 0.55, 2.3], mål: [0.48, 0.05, 0] },
      opdater(t) {
        // Spolen får strøm, ankeret trækkes ind og holdes, spolen slipper, og returfjedrene skubber det frem igen
        const f = (t % 6) / 6;
        const glat = (u: number) => u * u * (3 - 2 * u);
        const på = f >= 0.12 && f < 0.6;
        const s = f < 0.15 ? 0 : f < 0.2 ? SLAG * glat((f - 0.15) / 0.05) : f < 0.6 ? SLAG : f < 0.66 ? SLAG * (1 - glat((f - 0.6) / 0.06)) : 0;
        stil(s, på);
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(56.3, fY1, POLER[1]), retning: new T.Vector3(0, 1, 0), dn: 4 },
        ud: { punkt: p(56.3, fY0, POLER[1]), retning: new T.Vector3(0, -1, 0), dn: 4 },
      },
    };
  },
};

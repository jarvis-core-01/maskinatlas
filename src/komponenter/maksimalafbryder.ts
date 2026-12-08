// Maksimalafbryder (MCCB, effektafbryder i støbt hus), tre poler, Schneider Electric ComPacT NSX250 med
// termomagnetisk udløseenhed. De ydre mål er fra Schneider's katalog "ComPacT NSX & NSXm" (LVPED221001EN): målskitsen
// for NSX100–630 i fast udførelse (s. E-36) og måltabellen (s. E-37), og princippet (dobbeltbrydende drejekontakt og
// reflexudløsning med et stempel, der drives af trykket i brydeenheden) fra katalogets tekniske afsnit (s. H-19 og
// H-20). Kataloget har ikke et snit; brydeenheden er tegnet efter snittet i Merlin Gerin's patent US 4 910 485
// (fig. 1), og mekanismen og udløseenheden efter den almindelige opbygning. Det står i kilde.antaget.
// x går på tværs (polerne ved x = −35, 0 og 35), y op (forsyningen kommer foroven) og z fra monteringspladen mod
// fronten. Den højre halvdel (x > 0) er skåret væk gennem midterpolen. Animationen viser en kortslutning: kontakterne
// åbner med to lysbuer, stemplet slår udløserstangen, og grebet går i udløst stilling; så slås afbryderen til igen.
import type * as THREE from 'three';
import { materialer, sekskant, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra kataloget (NSX100–250, tre poler, fast udførelse). Mål i mm.
const BREDDE = 105; // B1
const POL = 35; // polafstanden (F1)
const HØJDE = 161; // A1 (A = det halve, fra grebets akse)
const Z_HUS = 81; // C1: monteringspladen → husets front
const Z_FRONT = 86; // C2: → frontpladen
const Z_GREB = 126; // C3: → grebets spids
// Målt på målskitsen: frontpladen omkring grebet og testknappen
const FRONT_Y0 = -38;
const FRONT_Y1 = 50;
const FRONT_X = 47;
const KNAP_X = -12;
const KNAP_Y = -31;

// Antaget (patentets fig. 1 og den almindelige opbygning)
const V = 2.5; // husets vægge
const Y_R = 12; // drejelegemets akse
const Z_R = 30;
const R_D = 12; // drejelegemets radius
const R_B = 21; // kontaktbroens halve længde
const ÅBEN = -0.7; // broens vinkel, når kontakterne er åbne
const Z_GP = 66; // grebets drejetap
const GREB_V = 0.35; // grebets vinkel i til- og frastilling
const Y_U = -32; // udløserstangen
const Z_U = 62;

export const maksimalafbryder: Komponent = {
  id: 'maksimalafbryder',
  titel: 'Maksimalafbryder (MCCB)',
  beskrivelse: 'Maksimalafbryder i støbt hus skåret op gennem midterpolen: en drejekontakt bryder strømmen to steder på én gang, slukkekamre slukker lysbuerne, og en udløseenhed med bimetal og magnet får mekanismen til at slå fra.',
  fag: 'Elektriske installationer',
  kilde: {
    titel: 'ComPacT NSX & NSXm – Circuit breakers and switch-disconnectors (catalogue)',
    udgiver: 'Schneider Electric',
    udgave: 'LVPED221001EN',
    url: 'https://www1.lk.dk/flipbooks/PacT_Series_-_ComPacT_NSX_&_NSXm_/content/LVPED221001EN_AC%20serie.pdf',
    model: 'ComPacT NSX250, tre poler, fast udførelse med frontklemmer, termomagnetisk udløseenhed TM-D',
    maal: [
      'Bredden, højden og polafstanden',
      'Dybden til husets front, til frontpladen og til grebets spids',
      'Frontpladen, grebet og testknappen på fronten',
      'Katalogets beskrivelse: brydeenhed med dobbeltbrydende drejekontakt, reflexudløsning med et stempel, der drives af trykket i brydeenheden, og udløseenheden forneden',
    ],
    antaget: [
      'Kataloget har ikke et snit. Brydeenheden er tegnet efter patentets snittegning: drejekontakten midt i polen, de faste kontakter på hver sin side af aksen og et slukkekammer ved hvert brydested; størrelserne er antaget',
      'Mekanismen er forenklet til grebet og et led til drejelegemet; fjedrene og låsen er ikke tegnet',
      'Udløseenhedens indre (strømvejen, bimetallet, åget og ankeret) og udløserstangen er tegnet efter den almindelige opbygning af en termomagnetisk udløser',
      'Husets vægge, klemmernes skruer og brydeenhedernes kassetter er tegnet uden mål',
    ],
    stykliste: 'Katalogets beskrivelse af afbryderen og udløseenheden og patentets snittegning af brydeenheden',
    bilag: [
      {
        titel: 'Multiple circuit breaker with double break rotary contact (patent)',
        udgiver: 'Merlin Gerin (nu Schneider Electric)',
        udgave: 'US 4 910 485, 1990',
        url: 'https://patents.google.com/patent/US4910485',
        brugtTil: 'Brydeenhedens opbygning: drejekontakten med to brydesteder, de faste kontakter og slukkekamrene (fig. 1)',
      },
    ],
  },
  dele: [
    { navn: 'Hus med front', label: 'mc_hus' },
    { navn: 'Betjeningsgreb', label: 'mc_greb' },
    { navn: 'Testknap', label: 'mc_testknap' },
    { navn: 'Tilslutningsklemmer', label: 'mc_klemme' },
    { navn: 'Betjeningsmekanisme', label: 'mc_mekanisme' },
    { navn: 'Brydeenhed (en pr. pol)', label: 'mc_brydeenhed' },
    { navn: 'Drejekontakt (kontaktbro)', label: 'mc_bro' },
    { navn: 'Drejelegeme med koblingsaksel', label: 'mc_drejelegeme' },
    { navn: 'Faste kontakter med strømskinner', label: 'mc_kontakt' },
    { navn: 'Slukkekamre (to pr. pol)', label: 'mc_slukkekammer' },
    { navn: 'Reflexstempel', label: 'mc_reflex' },
    { navn: 'Udløseenhed med indstillingshjul', label: 'mc_udloeser' },
    { navn: 'Udløserstang', label: 'mc_udloeserstang' },
    { navn: 'Termisk udløser (bimetal)', label: 'mc_bimetal' },
    { navn: 'Magnetisk udløser (åg og anker)', label: 'mc_magnet' },
  ],
  labels: [
    { id: 'mc_hus', lag: 'dele', gruppe: 'Hus og betjening', navn: 'Hus', def: 'Huset er støbt i isolerende kunststof. Polerne ligger side om side med skillevægge imellem, så en lysbue ikke kan springe fra pol til pol.' },
    { id: 'mc_greb', lag: 'dele', gruppe: 'Hus og betjening', navn: 'Greb', def: 'Grebet viser stillingen: oppe er til, nede er fra, og i midten er udløst. Efter en udløsning skal grebet først trykkes helt ned, før afbryderen kan slås til igen.' },
    { id: 'mc_testknap', lag: 'dele', gruppe: 'Hus og betjening', navn: 'Testknap', def: 'Knappen udløser afbryderen mekanisk. Med den kan man prøve, at mekanismen virker.' },
    { id: 'mc_klemme', lag: 'dele', gruppe: 'Hus og betjening', navn: 'Klemmer', def: 'Skinner eller kabelsko skrues fast på klemmerne foroven (forsyningen) og forneden (afgangen). Løse klemmer bliver varme; de spændes med det moment, producenten angiver.' },
    { id: 'mc_mekanisme', lag: 'dele', gruppe: 'Hus og betjening', navn: 'Mekanisme', def: 'Fjedre i mekanismen åbner og lukker kontakterne lige hurtigt, uanset hvor hurtigt grebet bevæges. Alle poler kobler samtidig, fordi mekanismen drejer en fælles aksel.' },
    { id: 'mc_brydeenhed', lag: 'dele', gruppe: 'Brydeenhed', navn: 'Brydeenhed', def: 'Hver pol har sin egen lukkede brydeenhed med kontakterne og slukkekamrene. Den holder lysbuen og de varme gasser inde.' },
    { id: 'mc_bro', lag: 'dele', gruppe: 'Brydeenhed', navn: 'Drejekontakt', def: 'En kontaktbro, der drejer om sin midte. Den rører en fast kontakt i hver ende, så strømmen brydes to steder på én gang, når broen drejer.' },
    { id: 'mc_drejelegeme', lag: 'dele', gruppe: 'Brydeenhed', navn: 'Drejelegeme', def: 'Legemet af kunststof holder kontaktbroen og drejes af mekanismen gennem en aksel, der går gennem alle polerne.' },
    { id: 'mc_kontakt', lag: 'dele', gruppe: 'Brydeenhed', navn: 'Faste kontakter', def: 'Kontakterne sidder på strømskinnerne fra klemmerne, en på hver side af broen. Ved en kortslutning skubber strømmens magnetfelt broen væk fra kontakterne, så de åbner, før mekanismen når at reagere.' },
    { id: 'mc_slukkekammer', lag: 'dele', gruppe: 'Brydeenhed', navn: 'Slukkekamre', def: 'Et kammer med stålplader ved hvert brydested. Lysbuen trækkes ind mellem pladerne, deles i mange små buer og slukkes.' },
    { id: 'mc_reflex', lag: 'dele', gruppe: 'Brydeenhed', navn: 'Reflexstempel', def: 'Ved en stor kortslutning stiger trykket i brydeenheden, og et stempel slår direkte på udløserstangen. Afbryderen udløses så meget hurtigt, uden om udløseenheden.' },
    { id: 'mc_udloeser', lag: 'dele', gruppe: 'Udløseenhed', navn: 'Udløseenhed', def: 'Udløseenheden sidder forneden ved afgangen og kan skiftes. På hjulene indstilles strømmen for overbelastning og for kortslutning.' },
    { id: 'mc_udloeserstang', lag: 'dele', gruppe: 'Udløseenhed', navn: 'Udløserstang', def: 'En stang på tværs af alle poler. Når bimetallet, ankeret, stemplet eller testknappen drejer den, frigøres låsen i mekanismen.' },
    { id: 'mc_bimetal', lag: 'dele', gruppe: 'Udløseenhed', navn: 'Bimetal', def: 'Strømmen varmer bimetallet op. Ved overbelastning bøjer det efter en tid, der afhænger af strømmen, og drejer udløserstangen.' },
    { id: 'mc_magnet', lag: 'dele', gruppe: 'Udløseenhed', navn: 'Magnetisk udløser', def: 'Et åg af jern om strømskinnen. Ved kortslutning trækker magnetfeltet ankeret til med det samme, og ankeret drejer udløserstangen.' },
    { id: 'MCCB', lag: 'tryk', begreb: 'MCCB', def: 'Afbryder i støbt hus til større strømme end en automatsikring, typisk til forsyninger og store afgange. Udløseenheden har indstillelige værdier, og den kan bryde store kortslutningsstrømme.' },
    { id: 'mc_dobbeltbrud', lag: 'tryk', navn: 'To brydesteder i serie', def: 'Drejekontakten åbner to steder på én gang. De to lysbuespændinger lægges sammen og bremser strømmen hurtigere end én lysbue.' },
    { id: 'strombegr', lag: 'tryk', begreb: 'strombegr', def: 'Ved en stor kortslutning skubber strømmens egne kræfter kontakterne fra hinanden, før mekanismen når at reagere. Spidsstrømmen bliver langt mindre, end kortslutningen ellers ville give, og kabler og skinner efter afbryderen skånes.' },
    { id: 'brydeevne', lag: 'tryk', begreb: 'brydeevne', def: 'Den største kortslutningsstrøm, afbryderen kan bryde sikkert. Den skal mindst være lige så stor som den største kortslutningsstrøm på stedet.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(-1, 0, 0), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 120; // 1 enhed = 120 mm
    const gruppe = new T.Group();
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.7, metalness: 0.05, side: T.DoubleSide, clippingPlanes: snit, ...ekstra });
    const husM = mat(0x5f6670);
    const frontM = mat(0xa3aab4);
    const kassetteM = mat(0x3e4757);
    const sortM = mat(0x1c1f24, { roughness: 0.5 });
    const rødM = mat(0xc8372d, { roughness: 0.5 });
    const kobber = mat(0xc9874f, { roughness: 0.45, metalness: 0.2 });
    const sølv = mat(0xe2e4e8, { roughness: 0.35, metalness: 0.2 });
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mt: THREE.Material, mål: THREE.Object3D = gruppe) => {
      const g = new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0));
      g.translate(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      const me = new T.Mesh(g, mt);
      mål.add(me);
      return me;
    };
    // Form i (y, z) trukket langs x: formens x er verdens −z, formens y er verdens y
    const langsX = (former: THREE.Shape[], x0: number, x1: number, mt: THREE.Material, mål: THREE.Object3D) => {
      const g = new T.ExtrudeGeometry(former, { depth: mm(x1 - x0), bevelEnabled: false, curveSegments: 32 });
      const me = new T.Mesh(g, mt);
      me.rotation.y = Math.PI / 2;
      me.position.x = mm(x0);
      mål.add(me);
      return me;
    };
    const cylX = (r: number, x0: number, x1: number, y: number, z: number, mt: THREE.Material, mål: THREE.Object3D = gruppe) => {
      const c = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), mm(x1 - x0), 24), mt);
      c.rotation.z = Math.PI / 2;
      c.position.set(mm((x0 + x1) / 2), mm(y), mm(z));
      mål.add(c);
      return c;
    };
    const cylZ = (r: number, x: number, y: number, z0: number, z1: number, mt: THREE.Material, mål: THREE.Object3D = gruppe) => {
      const c = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), mm(z1 - z0), 24), mt);
      c.rotation.x = Math.PI / 2;
      c.position.set(mm(x), mm(y), mm((z0 + z1) / 2));
      mål.add(c);
      return c;
    };
    const hX = BREDDE / 2;
    const hY = HØJDE / 2;

    // Huset: bagvæg, sider, skillevægge mellem polerne, lommerne til klemmerne og fronten omkring frontpladen
    kasse(-hX, hX, -hY, hY, 0, V, husM);
    kasse(-hX, -hX + V, -hY, hY, V, Z_HUS, husM);
    kasse(hX - V, hX, -hY, hY, V, Z_HUS, husM);
    for (const xs of [-POL / 2, POL / 2]) kasse(xs - 1, xs + 1, -hY, hY, V, Z_HUS - V, husM);
    for (const s of [1, -1]) {
      const ys = (a: number, b: number): [number, number] => (s > 0 ? [a, b] : [-b, -a]);
      kasse(-hX + V, hX - V, ...ys(60, hY), V, 35, husM); // bunden i klemmelommen
      kasse(-hX + V, hX - V, ...ys(60, 62), 41, Z_HUS, husM); // væggen ind mod brydeenheden
    }
    kasse(-hX + V, hX - V, FRONT_Y1, 60, Z_HUS - V, Z_HUS, husM); // fronten over frontpladen
    for (const s of [1, -1]) kasse(s > 0 ? FRONT_X : -hX + V, s > 0 ? hX - V : -FRONT_X, FRONT_Y0, FRONT_Y1, Z_HUS - V, Z_HUS, husM);
    // Frontpladen med vindue til grebet og hul til testknappen
    const fp = new T.Shape();
    fp.moveTo(mm(-FRONT_X), mm(FRONT_Y0));
    fp.lineTo(mm(FRONT_X), mm(FRONT_Y0));
    fp.lineTo(mm(FRONT_X), mm(FRONT_Y1));
    fp.lineTo(mm(-FRONT_X), mm(FRONT_Y1));
    const firkant = (x0: number, x1: number, y0: number, y1: number) => {
      const h = new T.Path();
      h.moveTo(mm(x0), mm(y0));
      h.lineTo(mm(x0), mm(y1));
      h.lineTo(mm(x1), mm(y1));
      h.lineTo(mm(x1), mm(y0));
      return h;
    };
    fp.holes.push(firkant(-8, 8, -24, 24), firkant(KNAP_X - 3, KNAP_X + 3, KNAP_Y - 3, KNAP_Y + 3));
    const fpGeo = new T.ExtrudeGeometry(fp, { depth: mm(Z_FRONT - (Z_HUS - V)), bevelEnabled: false });
    fpGeo.translate(0, 0, mm(Z_HUS - V));
    gruppe.add(new T.Mesh(fpGeo, frontM));
    kasse(KNAP_X - 2.8, KNAP_X + 2.8, KNAP_Y - 2.8, KNAP_Y + 2.8, Z_HUS - 1, Z_FRONT + 1.5, rødM); // testknappen
    cylZ(1.5, KNAP_X, KNAP_Y, Z_U + 3, Z_HUS - 1, m.plast); // stiften fra knappen ned til udløserstangen

    // Klemmerne: strømskinnerne ender i klemmelommerne, hvor skinner eller kabelsko skrues fast
    const skruer = new T.Group();
    for (const xp of [-POL, 0, POL]) {
      for (const s of [1, -1]) {
        const h = sekskant(T, mm(7), mm(40), mm(46), m.staalSnit);
        h.position.set(mm(xp), mm(s * 72), 0);
        skruer.add(h);
      }
    }
    gruppe.add(skruer);

    // Brydeenhederne: en lukket kassette pr. pol med de faste kontakter, slukkekamrene og drejelegemet
    for (const xp of [-POL, 0, POL]) {
      kasse(xp - 14.5, xp - 12.5, -34, 58, V, 56, kassetteM);
      kasse(xp + 12.5, xp + 14.5, -34, 58, V, 56, kassetteM);
      const x0 = xp - 12.5;
      const x1 = xp + 12.5;
      kasse(x0, x1, -34, 58, V, V + 2, kassetteM); // bagvæg
      kasse(x0, x1, 56, 58, V + 2, 34, kassetteM); // top med slids til den øverste skinne
      kasse(x0, x1, 56, 58, 41, 56, kassetteM);
      kasse(x0, x1, -34, -32, V + 2, 19, kassetteM); // bund med slids til den nederste skinne
      kasse(x0, x1, -34, -32, 26, 56, kassetteM);
      kasse(x0, x1, -34, -32.5, 54, 56, kassetteM); // front med hul til stemplet og åbning til leddet
      kasse(x0, x1, -27.5, -2, 54, 56, kassetteM);
      kasse(x0, x1, 30, 56, 54, 56, kassetteM);
      // Strømskinner og faste kontakter: den øverste foran broen, den nederste bag den (patentets fig. 1)
      kasse(xp - 7, xp + 7, 25, 80, 35, 40, kobber);
      kasse(xp - 4, xp + 4, Y_R + R_B - 6, Y_R + R_B, 33.5, 35, sølv);
      kasse(xp - 7, xp + 7, -38, -2, 20, 25, kobber);
      kasse(xp - 4, xp + 4, Y_R - R_B, Y_R - R_B + 6, 25, 26.5, sølv);
      // Slukkekamrene: plader på tværs af lysbuens vej ved hver kontakt; pladerne går ind til broens bane, så buen
      // løber ind mellem dem (som de V-formede plader i et rigtigt kammer)
      for (let i = 0; i < 6; i++) {
        const z = 15.5 + i * 2.6;
        const y0 = Math.max(28, Y_R + Math.sqrt(22.5 * 22.5 - (z + 0.5 - Z_R) ** 2));
        kasse(xp - 10, xp + 10, y0, 54, z, z + 1, m.staalSnit);
        kasse(xp - 10, xp + 10, 2 * Y_R - 54, 2 * Y_R - y0, 2 * Z_R - z - 1, 2 * Z_R - z, m.staalSnit);
      }
      // Strømvejen videre ned gennem udløseenheden til klemmen forneden
      kasse(xp - 7, xp + 7, -43, -38, 20, 52, kobber);
      kasse(xp - 7, xp + 7, -58, -43, 47, 52, kobber); // varmelegemet bag bimetallet
      kasse(xp - 7, xp + 7, -58, -53, 35, 47, kobber);
      kasse(xp - 7, xp + 7, -80, -53, 35, 40, kobber);
    }

    // Drejelegemet: en fælles aksel og for hver pol et legeme af kunststof med kontaktbroen igennem
    const rotor = new T.Group();
    rotor.position.set(0, mm(Y_R), mm(Z_R));
    gruppe.add(rotor);
    const halv = (op: boolean) => {
      // Formens x er −v (vinkelret på broen), formens y er u (langs broen)
      const c = 2.05;
      const k = Math.sqrt(R_D * R_D - c * c);
      const f = new T.Shape();
      if (op) {
        f.moveTo(mm(-c), mm(-k));
        f.lineTo(mm(-c), mm(k));
        f.absarc(0, 0, mm(R_D), Math.atan2(k, -c), Math.atan2(-k, -c) + 2 * Math.PI, false);
        f.holes.push(new T.Path().absarc(mm(-7), 0, mm(2.6), 0, 2 * Math.PI, true));
      } else {
        f.moveTo(mm(c), mm(k));
        f.lineTo(mm(c), mm(-k));
        f.absarc(0, 0, mm(R_D), Math.atan2(-k, c), Math.atan2(k, c), false);
      }
      f.closePath();
      return f;
    };
    for (const xp of [-POL, 0, POL]) {
      langsX([halv(true), halv(false)], xp - 11, xp + 11, m.plast, rotor);
      kasse(xp - 4, xp + 4, -R_B, R_B, -2, 2, kobber, rotor); // kontaktbroen
      kasse(xp - 4, xp + 4, R_B - 6, R_B, 2, 3.5, sølv, rotor);
      kasse(xp - 4, xp + 4, -R_B, -R_B + 6, -3.5, -2, sølv, rotor);
    }
    cylX(2.5, -hX + V, hX - V, 0, 7, m.staalSnit, rotor); // koblingsakslen

    // Mekanismen i midterpolen: ramme, grebet om sin tap og et led ned til koblingsakslen
    kasse(-14.5, -13, -22, 50, 57, Z_HUS - V, m.staalSnit);
    cylX(2.5, -13, 0, 0, Z_GP, m.staalSnit);
    const greb = new T.Group();
    greb.position.set(0, 0, mm(Z_GP));
    gruppe.add(greb);
    kasse(-5, 5, -4, 4, -6, 20, m.staalSnit, greb);
    kasse(-6, 6, -8, 8, 20, Z_GREB - Z_GP, sortM, greb);
    const led = new T.Mesh(new T.BoxGeometry(mm(1.1), 1, mm(4)), m.staal); // længden langs lokal y
    gruppe.add(led);

    // Udløserstangen på tværs af polerne med en arm ned mod bimetallet; stemplet bag den
    const stang = new T.Group();
    stang.position.set(0, mm(Y_U), mm(Z_U));
    gruppe.add(stang);
    cylX(3, -hX + V, hX - V, 0, 0, m.plast, stang);
    kasse(-4, 4, -7, -2, -4, -2, m.plast, stang);
    const stempel = cylZ(2.4, 0, -30, 48, 57, m.staalSnit); // spidsen når netop stangen, når den slår

    // Udløseenheden: front med indstillingshjul, bimetal foran varmelegemet og et åg med anker om skinnen
    kasse(-hX + V, hX - V, -60, FRONT_Y0, Z_HUS - V, Z_HUS, frontM);
    for (const x of [-14, -34]) {
      cylZ(5.5, x, -49, Z_HUS, Z_HUS + 2.5, m.plast);
      kasse(x - 0.6, x + 0.6, -53.5, -46, Z_HUS + 2.5, Z_HUS + 2.8, sortM);
    }
    const bimetal = new T.Group();
    bimetal.position.set(0, mm(-57), mm(53));
    gruppe.add(bimetal);
    kasse(-5, 5, 0, 19, 0, 1, kobber, bimetal);
    kasse(-5, 5, 0, 19, 1, 2, m.staalSnit, bimetal);
    kasse(-5, 5, -58, -56, 52, 53, kobber); // bimetallets fod
    kasse(-9.5, 9.5, -45.5, -43.5, 26, 36, m.lejeSnit); // åget
    for (const s of [1, -1]) kasse(s > 0 ? 7.5 : -9.5, s > 0 ? 9.5 : -7.5, -45.5, -37.6, 26, 36, m.lejeSnit);
    const anker = kasse(-9.5, 9.5, -37.5, -36, 26, 36, m.lejeSnit);
    kasse(-1.5, 1.5, -37.2, -36.2, 36, 57.8, m.plast); // stødstangen fra ankeret til udløserstangens arm

    // Lysbuerne ved de to brydesteder (vises, mens kontakterne åbner)
    const lysM = new T.MeshBasicMaterial({ color: 0xfff1c4, transparent: true, opacity: 0.95, depthWrite: false });
    const glødM = new T.MeshBasicMaterial({ color: 0xff9b3d, transparent: true, opacity: 0.35, depthWrite: false });
    const buer = [0, 1].map(() => {
      const g = new T.Group();
      g.add(new T.Mesh(new T.CylinderGeometry(mm(0.9), mm(0.9), 1, 10), lysM), new T.Mesh(new T.CylinderGeometry(mm(2.6), mm(2.6), 1, 12), glødM));
      gruppe.add(g);
      return g;
    });
    const sæt = (o: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, synlig: boolean) => {
      const d = b.clone().sub(a);
      if (!synlig || d.length() < 1e-6) {
        o.scale.setScalar(1e-4);
        return;
      }
      o.position.copy(a).add(b).multiplyScalar(0.5);
      o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize());
      o.scale.set(1, d.length(), 1);
    };

    // Strømmen i midterpolen lige foran snittet
    const P = (pkt: number[][]) => pkt.map(([y, z]) => [mm(0.8), mm(y), mm(z)] as [number, number, number]);
    const strøm = strømbånd(T, [P([
      [95, 37.5], [62, 37.5], [36, 37.5], [30, 34.5], [26, 31], [12, 30], [-2, 29], [-6, 25.8], [-10, 22.5], [-36, 22.5], [-40.5, 26], [-40.5, 46],
      [-43, 49.5], [-55.5, 49.5], [-55.5, 41], [-58, 37.5], [-95, 37.5],
    ])], { start: TRYKFARVER.midt, radius: mm(1.4), fart: 0.45, antal: 18, opacitet: 0.9 });
    gruppe.add(strøm.gruppe);

    // Stillingen: s = 0 slået til, s = 1 åben; grebets vinkel θ (til = −GREB_V, udløst = 0, fra = +GREB_V)
    const stil = (s: number, θ: number, slag: number, bue: number) => {
      const φ = ÅBEN * s;
      rotor.rotation.x = φ;
      greb.rotation.x = θ;
      stang.rotation.x = 0.18 * slag;
      stempel.position.z = mm((48 + 57) / 2 + 2 * slag);
      anker.position.y = mm(-0.4 * slag);
      // Leddet fra grebets nederste punkt til koblingsakslen
      const a = new T.Vector2(4 * Math.sin(θ), Z_GP - 4 * Math.cos(θ));
      const b = new T.Vector2(Y_R - 7 * Math.sin(φ), Z_R + 7 * Math.cos(φ));
      const d = b.clone().sub(a);
      led.scale.y = mm(d.length());
      led.position.set(mm(-11.75), mm((a.x + b.x) / 2), mm((a.y + b.y) / 2));
      led.rotation.x = Math.atan2(d.y, d.x); // lokal y → retningen (dy, dz) i planet (y, z)
      // Lysbuerne fra de faste kontakter til broens ender
      const ende = (u: number, v: number) => new T.Vector3(mm(1), mm(Y_R + u * Math.cos(φ) - v * Math.sin(φ)), mm(Z_R + u * Math.sin(φ) + v * Math.cos(φ)));
      sæt(buer[0], new T.Vector3(mm(1), mm(Y_R + R_B - 3), mm(33.5)), ende(R_B - 3, 3.5), bue > 0.01);
      sæt(buer[1], new T.Vector3(mm(1), mm(Y_R - R_B + 3), mm(26.5)), ende(-R_B + 3, -3.5), bue > 0.01);
      lysM.opacity = 0.95 * bue;
      glødM.opacity = 0.35 * bue;
      strøm.gruppe.scale.setScalar(s < 0.02 || bue > 0.01 ? 1 : 1e-4);
    };
    stil(0, -GREB_V, 0, 0);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    const glid = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
    return {
      gruppe,
      ankre: {
        mc_hus: p(0, 55, Z_HUS - V / 2),
        mc_greb: p(0, 0, 87),
        mc_testknap: p(KNAP_X, KNAP_Y, Z_FRONT + 1.5),
        mc_klemme: p(0, 63, 40),
        mc_mekanisme: p(0, 0, Z_GP),
        mc_brydeenhed: p(0, 57, 20),
        mc_bro: p(0, Y_R, Z_R),
        mc_drejelegeme: p(0, Y_R, Z_R - 9),
        mc_kontakt: p(0, Y_R + R_B - 3, 34.2),
        mc_slukkekammer: p(0, 45, 15.5 + 3 * 2.6 + 0.5),
        mc_reflex: p(0, -30, 52),
        mc_udloeser: p(0, -50, Z_HUS - V / 2),
        mc_udloeserstang: p(0, Y_U, Z_U),
        mc_bimetal: p(0, -47, 54.5),
        mc_magnet: p(0, -44.5, 31),
        MCCB: p(0, 30, Z_HUS - V / 2 + 4),
        mc_dobbeltbrud: p(0, Y_R - R_B + 3, 26),
        strombegr: p(0, 45, 29),
        brydeevne: p(0, -21, 36.2),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [1.75, 0.45, 1.95], mål: [-0.05, 0, 0.42] },
      opdater(t) {
        // Kortslutning efter tre sekunder: kontakterne åbner med to lysbuer, stemplet og ankeret slår udløserstangen,
        // og grebet går i midten; efter seks sekunder trykkes grebet ned og slås til igen
        const f = t % 10;
        const åbn = glid(f, 3, 3.15);
        const luk = glid(f, 7.2, 7.4);
        const s = f < 7.2 ? åbn : 1 - luk;
        const slag = f < 6 ? glid(f, 3, 3.1) : 1 - glid(f, 6, 6.3);
        const bue = f >= 3 && f < 3.4 ? Math.sin(Math.PI * glid(f, 3, 3.4)) : 0;
        let θ = -GREB_V;
        if (f >= 3.1 && f < 6) θ = -GREB_V * (1 - glid(f, 3.1, 3.4));
        else if (f >= 6 && f < 6.6) θ = GREB_V * glid(f, 6, 6.6);
        else if (f >= 6.6 && f < 7.4) θ = GREB_V - 2 * GREB_V * glid(f, 6.6, 7.4);
        stil(s, θ, slag, bue);
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        forsyning: { punkt: p(0, hY, 37.5), retning: new T.Vector3(0, 1, 0), dn: 14 },
        afgang: { punkt: p(0, -hY, 37.5), retning: new T.Vector3(0, -1, 0), dn: 14 },
      },
    };
  },
};

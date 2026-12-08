// Effektafbryder (ACB, luftafbryder), tre poler, ABB SACE Emax E1 B-N i fast udførelse med vandrette bagklemmer.
// Tegnet efter ABB's tekniske katalog "SACE Emax" (1SDC200006D0209): målskitsen for den faste afbryder (s. 7/2) og
// snittet gennem en pol med delenes numre (s. 1/8). Snittet har ingen mål; delenes placering er målt på det og sat i
// forhold til målskitsen. Mekanismen er forenklet; det står i kilde.antaget.
// x går på tværs (polerne ved x = −90, 0 og 90), y op fra bunden og z fra bagpladen (klemmerne stikker ud bagtil mod
// −z) mod fronten. Den højre halvdel (x > 0) er skåret væk gennem midterpolen. Animationen viser en udkobling ved
// kortslutning: hovedkontakten slipper først, lysbuen opstår på lysbuekontakten og løber op i kammeret; fjedrene
// spændes igen, og afbryderen lukkes med knappen.
import type * as THREE from 'three';
import { fjeder, materialer, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra målskitsen (E1, tre poler, fast). Mål i mm.
const BREDDE = 296; // B
const HØJDE = 418; // med klemkassen foroven
const H_KROP = 379; // afbryderens krop
const POL = 90; // polafstand (set ovenfra)
const KLEMME_B = 60; // klemmernes bredde
const KLEMME_T = 10; // E
const KLEMME_UD = 33; // klemmerne stikker ud bag bagpladen
const Y_KLEMME_N = 117.5; // G: bunden → den nederste klemme
const Y_KLEMME_Ø = 117.5 + 130; // + F: den øverste klemme
const Z_STEL = 242; // bagpladen → stellets front
const FRONT_B = 240; // frontpladen
// Målt på snittet (s. 1/8) og sat i forhold til målskitsen
const KAMMER = { z0: 31, z1: 139, y0: 282, y1: 376 };
const UDLØSER = { z0: 148, z1: 232, y0: 282, y1: 366 };
const KLEMKASSE = { z0: 148, z1: 209, y0: H_KROP, y1: HØJDE };
const PIVOT = { z: 75, y: 133 }; // den bevægelige kontakts drejepunkt
const AKSEL = { z: 136, y: 198 }; // hovedakslen fra mekanismen til alle poler
const FJEDER = { z0: 109, z1: 181, y: 47 };
const TRAFO = { z0: 5, z1: 53, y0: 104, y1: 146 };
const Y_HK0 = 219; // de faste hovedkontakters underkant

// Antaget
const Z_FRONT = Z_STEL + 20; // frontpladen
const VÆG = 3;
const ÅBEN = 0.28; // den bevægelige kontakts vinkel, når afbryderen er åben

export const effektafbryder: Komponent = {
  id: 'effektafbryder',
  titel: 'Effektafbryder (ACB)',
  beskrivelse: 'Luftafbryder skåret op gennem midterpolen: strømmen går fra den øverste klemme gennem de faste og den bevægelige kontakt til den nederste klemme. Ved udkobling løber lysbuen op i lysbuekammeret; lukkefjedrene spændes igen, så afbryderen kan lukkes på et øjeblik med et tryk på knappen.',
  fag: 'Elektriske installationer',
  kilde: {
    titel: 'SACE Emax – Low voltage air circuit-breakers (technical catalogue)',
    udgiver: 'ABB SACE',
    udgave: '1SDC200006D0209',
    url: 'https://library.e.abb.com/public/53b6b91b30694e35c1257d7900380633/1SDC200006D0209_EMAX%20EN.pdf',
    model: 'Emax E1 B-N, tre poler, fast udførelse med vandrette bagklemmer',
    maal: [
      'Bredden, højden og dybden til stellets front',
      'Klemmernes højde over bunden, tykkelse og bredde, og hvor langt de stikker ud bagtil',
      'Polafstanden og frontpladens bredde',
    ],
    antaget: [
      'Snittet i kataloget har ingen mål: delenes placering og størrelse er målt på det og sat i forhold til målskitsen',
      'Mekanismen er forenklet til hovedakslen med et led til hver bevægelig kontakt, kurveskiven og lukkefjedrene',
      'Frontpladen er tegnet enkelt med knapperne og spændegrebet, og strømtransformeren er tegnet som en ring om den nederste klemme',
    ],
    stykliste: 'Delene i snittet i kataloget (s. 1/8): stel, strømtransformer, polhus, klemmer, faste og bevægelige hoved- og lysbuekontakter, lysbuekammer, klemkasse, beskyttelsesenhed, betjening og lukkefjedre',
  },
  dele: [
    { navn: 'Bærestel af stålplade', label: 'ac_stel' },
    { navn: 'Strømtransformer til beskyttelsesenheden', label: 'ac_trafo' },
    { navn: 'Polhus af isolerende materiale', label: 'ac_polhus' },
    { navn: 'Vandrette bagklemmer', label: 'ac_klemme' },
    { navn: 'Faste hoved- og lysbuekontakter', label: 'ac_fast' },
    { navn: 'Bevægelige hoved- og lysbuekontakter', label: 'ac_bevaeg' },
    { navn: 'Lysbuekammer', label: 'ac_kammer' },
    { navn: 'Klemkasse (fast udførelse)', label: 'ac_klemkasse' },
    { navn: 'Beskyttelsesenhed', label: 'ac_udloeser' },
    { navn: 'Mekanisme til lukning og åbning', label: 'ac_mekanisme' },
    { navn: 'Lukkefjedre', label: 'ac_fjeder' },
  ],
  labels: [
    { id: 'ac_klemme', lag: 'dele', gruppe: 'Strømvej og brydning', navn: 'Bagklemmer', def: 'Skinnerne fra tavlen skrues på klemmerne bag på afbryderen: forsyningen på den øverste og afgangen på den nederste.' },
    { id: 'ac_fast', lag: 'dele', gruppe: 'Strømvej og brydning', navn: 'Faste kontakter', def: 'Hovedkontakten fører strømmen, når afbryderen er lukket. Lysbuekontakten over den åbner sidst, så lysbuen opstår dér og ikke brænder hovedkontakten.' },
    { id: 'ac_bevaeg', lag: 'dele', gruppe: 'Strømvej og brydning', navn: 'Bevægelig kontakt', def: 'Kontakten drejer om sin fod ved den nederste klemme og trykkes mod de faste kontakter af mekanismen. Fleksible bånd fører strømmen fra den til klemmen.' },
    { id: 'ac_kammer', lag: 'dele', gruppe: 'Strømvej og brydning', navn: 'Lysbuekammer', def: 'Lysbuen løber op langs lysbuekontakterne ind mellem stålpladerne, hvor den deles, køles og slukkes. Gasserne slipper ud gennem toppen.' },
    { id: 'ac_polhus', lag: 'dele', gruppe: 'Strømvej og brydning', navn: 'Polhus', def: 'Hver pol sidder i sit eget rum af isolerende materiale, så en lysbue ikke kan springe til nabopolen.' },
    { id: 'ac_trafo', lag: 'dele', gruppe: 'Strømvej og brydning', navn: 'Strømtransformer', def: 'En strømtransformer om hver klemme måler strømmen til beskyttelsesenheden og giver den også strøm at arbejde med.' },
    { id: 'ac_stel', lag: 'dele', gruppe: 'Betjening og beskyttelse', navn: 'Bærestel', def: 'Et stel af stålplade bærer polerne og mekanismen. Afbryderen skrues fast med bolte i stellets fødder.' },
    { id: 'ac_udloeser', lag: 'dele', gruppe: 'Betjening og beskyttelse', navn: 'Beskyttelsesenhed', def: 'Den elektroniske beskyttelsesenhed får strømmene fra transformerne og udløser afbryderen efter de indstillede værdier for overbelastning, kortslutning og jordfejl.' },
    { id: 'ac_mekanisme', lag: 'dele', gruppe: 'Betjening og beskyttelse', navn: 'Mekanisme', def: 'Mekanismen drejer hovedakslen, som åbner og lukker alle poler samtidig. Den åbner, når beskyttelsesenheden eller stopknappen udløser den.' },
    { id: 'ac_fjeder', lag: 'dele', gruppe: 'Betjening og beskyttelse', navn: 'Lukkefjedre', def: 'Fjedrene spændes med grebet på fronten eller en motor. Når afbryderen lukkes, slipper fjedrene og lukker kontakterne hurtigt, uanset hvor hurtigt man trykker.' },
    { id: 'ac_klemkasse', lag: 'dele', gruppe: 'Betjening og beskyttelse', navn: 'Klemkasse', def: 'Klemkassen foroven samler ledningerne til hjælpekontakter, spoler og beskyttelsesenheden.' },
    { id: 'ac_dobbelt', lag: 'tryk', navn: 'Hovedkontakt og lysbuekontakt', def: 'Når afbryderen åbner, slipper hovedkontakten først, og strømmen går et øjeblik gennem lysbuekontakten. Så opstår lysbuen kun på lysbuekontakten, og hovedkontakten holder sig ren.' },
    { id: 'selektivitet', lag: 'tryk', begreb: 'selektivitet', def: 'Luftafbrydere sidder i hovedtavlen. De kan indstilles til at vente et øjeblik ved kortslutning, så kun den afbryder, der er nærmest fejlen, kobler ud.' },
    { id: 'brydeevne', lag: 'tryk', begreb: 'brydeevne', def: 'Den største kortslutningsstrøm, afbryderen kan bryde sikkert. Den skal mindst være lige så stor som den største kortslutningsstrøm i tavlen.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(-1, 0, 0), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 250; // 1 enhed = 250 mm
    const gruppe = new T.Group();
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.6, metalness: 0.1, side: T.DoubleSide, clippingPlanes: snit, ...ekstra });
    const stelM = mat(0x8e969f, { metalness: 0.3 });
    const isoM = mat(0x5a5f68);
    const frontM = mat(0x3a3f47);
    const kobber = mat(0xc9874f, { roughness: 0.45, metalness: 0.2 });
    const sølv = mat(0xe2e4e8, { roughness: 0.35, metalness: 0.2 });
    const enhedM = mat(0x2c3037);
    const grøn = mat(0x2f9e55);
    const rød = mat(0xc8372d);
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mt: THREE.Material, mål: THREE.Object3D = gruppe) => {
      const g = new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0));
      g.translate(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      const me = new T.Mesh(g, mt);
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
    const hX = BREDDE / 2;

    // Bærestellet: bundplade, sideplader og fødder
    kasse(-hX, hX, 0, VÆG, 0, Z_STEL, stelM);
    for (const s of [1, -1]) {
      kasse(s > 0 ? hX - VÆG : -hX, s > 0 ? hX : -hX + VÆG, 0, H_KROP, 0, Z_STEL, stelM);
      kasse(s > 0 ? hX : -hX - 28, s > 0 ? hX + 28 : -hX, 0, VÆG, 30, Z_STEL - 30, stelM);
    }

    // Polhusene: bagvæg med huller til klemmerne, skillevægge mellem polerne, bund, top under kammeret og en front mod
    // mekanismen med åbning til leddet
    const z0 = 0;
    for (const xp of [-POL, 0, POL]) {
      const x0 = xp - 43;
      const x1 = xp + 43;
      kasse(x0, x1, VÆG, Y_KLEMME_N, z0, z0 + 4, isoM);
      kasse(x0, x1, Y_KLEMME_N + KLEMME_T, Y_KLEMME_Ø, z0, z0 + 4, isoM);
      kasse(x0, x1, Y_KLEMME_Ø + KLEMME_T, KAMMER.y1, z0, z0 + 4, isoM);
      kasse(x0, x1, VÆG, VÆG + 4, z0 + 4, 160, isoM);
      kasse(x0, x1, VÆG + 4, AKSEL.y - 14, 156, 160, isoM);
      kasse(x0, x1, AKSEL.y + 14, KAMMER.y0, 156, 160, isoM);
    }
    for (const xs of [-POL * 1.5, -POL / 2, POL / 2, POL * 1.5]) kasse(xs - 2, xs + 2, VÆG, KAMMER.y1, 0, 160, isoM);

    // Klemmerne med de faste kontakter, strømtransformeren og lysbuekamrene
    for (const xp of [-POL, 0, POL]) {
      const kx0 = xp - KLEMME_B / 2;
      const kx1 = xp + KLEMME_B / 2;
      kasse(kx0, kx1, Y_KLEMME_Ø, Y_KLEMME_Ø + KLEMME_T, -KLEMME_UD, 56, kobber); // øverste klemme
      kasse(xp - 20, xp + 20, Y_HK0, Y_KLEMME_Ø, 48, 64, kobber); // hovedkontaktens holder under klemmen
      kasse(xp - 20, xp + 20, Y_HK0, Y_HK0 + 14, 64, 67, sølv); // fast hovedkontakt (vender frem)
      kasse(xp - 12, xp + 12, Y_KLEMME_Ø + KLEMME_T, Y_KLEMME_Ø + 34, 50, 56, kobber); // fast lysbuekontakt (horn)
      kasse(xp - 12, xp + 12, Y_KLEMME_Ø + 34, KAMMER.y0 + 4, 44, 50, m.staalSnit); // lysbueskinnen op i kammeret
      kasse(kx0, kx1, Y_KLEMME_N, Y_KLEMME_N + KLEMME_T, -KLEMME_UD, PIVOT.z + 6, kobber); // nederste klemme
      // Strømtransformeren: en ring om den nederste klemme
      const tr = (a: number, b: number, c: number, d: number) => kasse(a, b, c, d, TRAFO.z0, TRAFO.z1, m.lejeSnit);
      tr(kx0 - 8, kx1 + 8, TRAFO.y0, Y_KLEMME_N - 2);
      tr(kx0 - 8, kx1 + 8, Y_KLEMME_N + KLEMME_T + 2, TRAFO.y1);
      tr(kx0 - 8, kx0 - 2, Y_KLEMME_N - 2, Y_KLEMME_N + KLEMME_T + 2);
      tr(kx1 + 2, kx1 + 8, Y_KLEMME_N - 2, Y_KLEMME_N + KLEMME_T + 2);
      // Lysbuekammeret: sidevægge og en stak stålplader på tværs af lysbuens vej
      kasse(xp - 40, xp - 36, KAMMER.y0, KAMMER.y1, KAMMER.z0, KAMMER.z1, isoM);
      kasse(xp + 36, xp + 40, KAMMER.y0, KAMMER.y1, KAMMER.z0, KAMMER.z1, isoM);
      for (let i = 0; i < 12; i++) {
        const z = KAMMER.z0 + 6 + i * 8.6;
        kasse(xp - 36, xp + 36, KAMMER.y0 + 8, KAMMER.y1 - 6, z, z + 1.5, m.staalSnit);
      }
    }

    // De bevægelige kontakter: en arm pr. pol, der drejer om sin fod ved den nederste klemme
    const arme: THREE.Group[] = [];
    const spidser: THREE.Group[] = [];
    for (const xp of [-POL, 0, POL]) {
      const arm = new T.Group();
      arm.position.set(0, mm(PIVOT.y), mm(PIVOT.z));
      gruppe.add(arm);
      arme.push(arm);
      const top = Y_KLEMME_Ø - PIVOT.y; // armens krop op til klemmens underside
      kasse(xp - 20, xp + 20, -4, top, -6, 6, kobber, arm); // armen
      kasse(xp - 20, xp + 20, Y_HK0 - PIVOT.y, Y_HK0 + 14 - PIVOT.y, -8, -6, sølv, arm); // bevægelig hovedkontakt
      // Den bevægelige lysbuekontakt sidder på et fjedrende led og følger hornet lidt endnu, når armen begynder at åbne
      const spids = new T.Group();
      spids.position.set(0, mm(top), 0);
      arm.add(spids);
      spidser.push(spids);
      kasse(xp - 12, xp + 12, 0, 16, -19, 5, kobber, spids);
      cylX(6, xp - 22, xp + 22, 0, 0, m.staalSnit, arm); // drejetappen
    }
    // Fleksible bånd fra armens fod til den nederste klemme
    for (const xp of [-POL, 0, POL]) {
      const bånd = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([
        new T.Vector3(mm(xp - 10), mm(Y_KLEMME_N + KLEMME_T), mm(PIVOT.z - 16)), new T.Vector3(mm(xp - 10), mm(PIVOT.y - 2), mm(PIVOT.z - 14)), new T.Vector3(mm(xp - 10), mm(PIVOT.y + 2), mm(PIVOT.z - 7)),
      ]), 12, mm(2.5), 8, false), kobber);
      bånd.userData.åben = true;
      gruppe.add(bånd);
    }

    // Mekanismen: sideplader, hovedakslen med en krumtap pr. pol og led til armene, kurveskiven og lukkefjedrene
    for (const xs of [-40, 40]) kasse(xs - 1.5, xs + 1.5, VÆG, 240, 162, Z_STEL - 4, stelM);
    const aksel = new T.Group();
    aksel.position.set(0, mm(AKSEL.y), mm(AKSEL.z));
    gruppe.add(aksel);
    cylX(8, -hX + VÆG, hX - VÆG, 0, 0, m.staalSnit, aksel);
    const krumtappe: THREE.Mesh[] = [];
    for (const xp of [-POL, 0, POL]) {
      kasse(xp - 4, xp + 4, -4, 4, -24, 0, m.staalSnit, aksel); // krumtappen
      const led = new T.Mesh(new T.BoxGeometry(mm(8), mm(10), 1), isoM); // isolerende led til armen
      led.position.x = mm(xp);
      gruppe.add(led);
      krumtappe.push(led);
    }
    const skive = new T.Group(); // kurveskiven på sin egen aksel mellem sidepladerne
    skive.position.set(0, mm(150), mm(195));
    gruppe.add(skive);
    const skiveForm = new T.Shape();
    skiveForm.absarc(0, 0, mm(32), 0.4, 2 * Math.PI - 0.4, false);
    skiveForm.lineTo(mm(42), 0);
    skiveForm.closePath();
    const skiveGeo = new T.ExtrudeGeometry(skiveForm, { depth: mm(8), bevelEnabled: false });
    const skiveMesh = new T.Mesh(skiveGeo, m.staalSnit);
    skiveMesh.rotation.y = Math.PI / 2;
    skiveMesh.position.x = mm(-14);
    skive.add(skiveMesh);
    cylX(6, -38.5, 38.5, 0, 0, m.staalSnit, skive);
    const fjedre = new T.Group();
    fjedre.position.set(0, mm(FJEDER.y), mm(FJEDER.z0));
    gruppe.add(fjedre);
    for (const xs of [-15, 15]) {
      const f = fjeder(T, mm(10), mm(2.2), 0, mm(FJEDER.z1 - FJEDER.z0), 9, m.fjeder);
      f.position.x = mm(xs);
      fjedre.add(f);
    }
    kasse(-30, 30, VÆG, FJEDER.y + 14, FJEDER.z0 - 6, FJEDER.z0, m.staalSnit); // fjedrenes faste ende på bundpladen

    // Beskyttelsesenheden og klemkassen foroven, frontpladen med knapper og spændegreb
    kasse(-70, 70, UDLØSER.y0, UDLØSER.y1, UDLØSER.z0, UDLØSER.z1, enhedM);
    kasse(-hX, hX, KAMMER.y1, H_KROP, 140, Z_STEL, stelM); // toppladen foran lysbuekammeret
    kasse(-55, 55, KLEMKASSE.y0, KLEMKASSE.y1, KLEMKASSE.z0, KLEMKASSE.z1, frontM);
    for (const s of [1, -1]) kasse(s > 0 ? FRONT_B / 2 : -hX + VÆG, s > 0 ? hX - VÆG : -FRONT_B / 2, VÆG, H_KROP, Z_STEL - 4, Z_STEL, stelM); // stellets forkant
    kasse(-FRONT_B / 2, FRONT_B / 2, 10, UDLØSER.y0, Z_STEL, Z_FRONT, frontM);
    kasse(-FRONT_B / 2, FRONT_B / 2, UDLØSER.y0, UDLØSER.y1 + 4, UDLØSER.z1, Z_FRONT, frontM);
    const knap = (x: number, y: number, mt: THREE.Material) => {
      const k = new T.Mesh(new T.CylinderGeometry(mm(9), mm(9), mm(6), 24), mt);
      k.rotation.x = Math.PI / 2;
      k.position.set(mm(x), mm(y), mm(Z_FRONT + 3));
      gruppe.add(k);
    };
    knap(-40, 240, grøn);
    knap(-40, 210, rød);
    kasse(-95, -70, 60, 200, Z_FRONT, Z_FRONT + 12, frontM); // spændegrebet

    // Lysbuen ved lysbuekontakterne (vises, mens afbryderen åbner)
    const lysM = new T.MeshBasicMaterial({ color: 0xfff1c4, transparent: true, opacity: 0.95, depthWrite: false });
    const glødM = new T.MeshBasicMaterial({ color: 0xff9b3d, transparent: true, opacity: 0.35, depthWrite: false });
    const bue = new T.Group();
    bue.add(new T.Mesh(new T.CylinderGeometry(mm(2), mm(2), 1, 10), lysM), new T.Mesh(new T.CylinderGeometry(mm(6), mm(6), 1, 12), glødM));
    gruppe.add(bue);

    // Strømmen i midterpolen lige foran snittet
    const P = (pkt: number[][]) => pkt.map(([y, z]) => [mm(1.5), mm(y), mm(z)] as [number, number, number]);
    const yØ = Y_KLEMME_Ø + KLEMME_T / 2;
    const yN = Y_KLEMME_N + KLEMME_T / 2;
    const strøm = strømbånd(T, [P([
      [yØ, -KLEMME_UD - 40], [yØ, 20], [yØ - 6, 52], [Y_HK0 + 20, 58], [Y_HK0 + 7, 66], [Y_HK0 + 5, PIVOT.z], [190, PIVOT.z], [PIVOT.y + 4, PIVOT.z - 2],
      [PIVOT.y - 4, PIVOT.z - 12], [yN, PIVOT.z - 20], [yN, 20], [yN, -KLEMME_UD - 40],
    ])], { start: TRYKFARVER.midt, radius: mm(4), fart: 0.45, antal: 18, opacitet: 0.9 });
    gruppe.add(strøm.gruppe);

    // Stillingen: s = 0 lukket, s = 1 åben; spænd = fjedrene spændt; b = lysbuens styrke
    const LED_L = Math.hypot(PIVOT.z + 0 - (AKSEL.z - 24), PIVOT.y + 60 - AKSEL.y); // leddets længde (lukket)
    const stil = (s: number, spænd: number, b: number) => {
      const φ = ÅBEN * s; // armene drejer toppen frem mod mekanismen
      for (const a of arme) a.rotation.x = φ;
      for (const sp of spidser) sp.rotation.x = -Math.min(φ, 0.05);
      // Leddene: krumtappens vinkel findes, så leddet har samme længde i alle stillinger
      const az = PIVOT.z + 60 * Math.sin(φ);
      const ay = PIVOT.y + 60 * Math.cos(φ);
      const krum = (v: number) => [AKSEL.z - 24 * Math.cos(v), AKSEL.y + 24 * Math.sin(v)];
      let v = 0;
      let bedst = Infinity;
      for (let i = 0; i <= 200; i++) {
        const w = -0.6 + (1.6 * i) / 200;
        const [qz, qy] = krum(w);
        const fejl = Math.abs(Math.hypot(az - qz, ay - qy) - LED_L);
        if (fejl < bedst) {
          bedst = fejl;
          v = w;
        }
      }
      aksel.rotation.x = v;
      skive.rotation.x = 1.2 * s;
      const [kz, ky] = krum(v);
      const dz = az - kz;
      const dy = ay - ky;
      for (const l of krumtappe) {
        l.position.y = mm((ky + ay) / 2);
        l.position.z = mm((kz + az) / 2);
        l.scale.z = mm(Math.hypot(dz, dy));
        l.rotation.x = -Math.atan2(dy, dz);
      }
      fjedre.scale.z = 1 + 0.18 * spænd;
      // Lysbuen fra den faste lysbuekontakt til den bevægelige, trukket op mod kammeret
      const top = Y_KLEMME_Ø - PIVOT.y + 16;
      const spids = new T.Vector3(mm(1.5), mm(PIVOT.y + top * Math.cos(φ)), mm(PIVOT.z + top * Math.sin(φ)));
      const fast = new T.Vector3(mm(1.5), mm(Y_KLEMME_Ø + 34 + 40 * b), mm(50));
      const d = spids.clone().sub(fast);
      if (b < 0.01 || d.length() < 1e-6) bue.scale.setScalar(1e-4);
      else {
        bue.position.copy(fast).add(spids).multiplyScalar(0.5);
        bue.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize());
        bue.scale.set(1, d.length(), 1);
      }
      lysM.opacity = 0.95 * Math.min(1, b * 3);
      glødM.opacity = 0.35 * Math.min(1, b * 3);
      strøm.gruppe.scale.setScalar(s < 0.02 ? 1 : 1e-4);
    };
    stil(0, 0, 0);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    const glid = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
    return {
      gruppe,
      ankre: {
        ac_klemme: p(0, Y_KLEMME_Ø + KLEMME_T, -KLEMME_UD / 2),
        ac_fast: p(0, Y_HK0 + 7, 65.5),
        ac_bevaeg: p(0, PIVOT.y, PIVOT.z),
        ac_kammer: p(0, (KAMMER.y0 + KAMMER.y1) / 2, KAMMER.z0 + 6 + 5 * 8.6 + 0.75),
        ac_polhus: p(0, 60, 2),
        ac_trafo: p(0, TRAFO.y1 - 4, (TRAFO.z0 + TRAFO.z1) / 2),
        ac_stel: p(-hX + VÆG / 2, 200, 120),
        ac_udloeser: p(0, (UDLØSER.y0 + UDLØSER.y1) / 2, UDLØSER.z1),
        ac_mekanisme: p(0, AKSEL.y, AKSEL.z),
        ac_fjeder: p(-15, FJEDER.y + 10, (FJEDER.z0 + FJEDER.z1) / 2),
        ac_klemkasse: p(0, KLEMKASSE.y1, (KLEMKASSE.z0 + KLEMKASSE.z1) / 2),
        ac_dobbelt: p(0, Y_KLEMME_Ø + 20, 53),
        selektivitet: p(0, UDLØSER.y0 + 10, Z_FRONT),
        brydeevne: p(0, KAMMER.y1 - 10, KAMMER.z0 + 6 + 5 * 8.6 + 0.75),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [3.0, 1.45, 1.75], mål: [-0.1, 0.8, 0.45] },
      opdater(t) {
        // Kortslutning efter tre sekunder: kontakterne åbner, lysbuen løber op i kammeret; fjedrene spændes igen, og
        // afbryderen lukker efter otte sekunder
        const f = t % 10;
        const s = f < 8 ? glid(f, 3, 3.08) : 1 - glid(f, 8, 8.08);
        const spænd = f < 8 ? glid(f, 5, 7) : 1 - glid(f, 8, 8.08);
        const b = f >= 3 && f < 3.4 ? glid(f, 3, 3.4) : 0;
        stil(s, spænd, b);
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        forsyning: { punkt: p(0, Y_KLEMME_Ø + KLEMME_T / 2, -KLEMME_UD), retning: new T.Vector3(0, 0, -1), dn: KLEMME_B },
        afgang: { punkt: p(0, Y_KLEMME_N + KLEMME_T / 2, -KLEMME_UD), retning: new T.Vector3(0, 0, -1), dn: KLEMME_B },
      },
    };
  },
};

// Automatsikring (MCB), en pol, termomagnetisk, ABB S 250-serien (System pro M), på en DIN-skinne. De ydre mål er fra
// ABB's tekniske katalog "System pro M – Miniature circuit-breakers" (2CSC400001D0201): målskitsen for S 240 … M 280
// (s. 3/2) og de tekniske data (s. 1/22). Kataloget har ikke et snit, så det indre (klemmer, magnetisk udløser,
// kontakter, lysbuekammer, bimetal og mekanisme) er tegnet efter den almindelige opbygning af en automatsikring.
// x er dybden fra DIN-skinnens flade mod forsiden med grebet, y op og z på tværs af modulet. Den forreste halvdel af
// bredden (z > 0) er skåret væk. Animationen viser skiftevis en magnetisk udkobling (ankeret slår kontaktarmen op) og
// en termisk (bimetallet bøjer mod låsen); grebet går i midterstilling, og sikringen slås til igen.
import type * as THREE from 'three';
import { drej, fjeder, materialer, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra kataloget (S 2.., en pol). Mål i mm, regnet fra skinnens flade.
const BREDDE = 17.5; // et modul
const HØJDE = 90;
const FRONT = 45; // frontens højde
const X_SKULDER = 43.5; // skulderen, hvor fronten begynder
const X_FRONT = 58; // frontens flade
const X_GREB = 68; // grebets spids
const X_KROG = 74 - 68; // den samlede dybde rækker så langt bag skinnens flade (låsen og krogen)

// Antaget (almindelig opbygning og standardskinne TS 35 × 7,5)
const VÆG = 1.2;
const Z_DEL = 5; // de indre deles halve tykkelse
const SKINNE_B = 35;
const SKINNE_H = 7.5;
const SKINNE_INDRE = 27; // hattens bredde

export const automatsikring: Komponent = {
  id: 'automatsikring',
  titel: 'Automatsikring (MCB)',
  beskrivelse: 'Automatsikring skåret op: strømmen går fra klemmen gennem en spole, kontakterne og et bimetal til den anden klemme. Ved kortslutning slår spolens anker kontaktarmen op med det samme, ved overbelastning bøjer bimetallet og udløser låsen, og lysbuen drives ind i slukkepladerne.',
  fag: 'Elektriske installationer',
  kilde: {
    titel: 'System pro M – Miniature circuit-breakers (technical catalogue)',
    udgiver: 'ABB SACE',
    udgave: '2CSC400001D0201',
    url: 'https://library.e.abb.com/public/50ee702e65c293a7c1256f6b0040619b/2CSC400001D0201.pdf',
    model: 'S 250, en pol, karakteristik C',
    maal: [
      'Modulets bredde, højden, frontens højde og dybderne til skulderen, frontens flade, grebets spids og den samlede dybde med krogen',
      'Den tekniske beskrivelse: termisk udløser for overbelastning og magnetisk udløser for kortslutning, karakteristikkerne og brydeevnen',
    ],
    antaget: [
      'Kataloget har ikke et snit: hele det indre (burklemmer, spole med anker, kontakter, lysbueskinne og slukkeplader, bimetal, fletning og mekanisme) er tegnet efter den almindelige opbygning af en termomagnetisk automatsikring',
      'Mekanismen er forenklet til et led mellem grebet og kontaktarmen og en lås ved bimetallet',
      'Huset er tegnet som en skal med vægge, og skinnen er en standard DIN-skinne',
    ],
    stykliste: 'Målskitsen og de tekniske data for S 2..-serien; delene efter den almindelige opbygning',
  },
  dele: [
    { navn: 'Hus med krog og lås til skinnen', label: 'ms_hus' },
    { navn: 'Burklemmer med skruer og klemplader', label: 'ms_klemme' },
    { navn: 'Magnetisk udløser (spole med anker og stift)', label: 'ms_spole' },
    { navn: 'Termisk udløser (bimetal) med fletning', label: 'ms_bimetal' },
    { navn: 'Fast og bevægelig kontakt med kontaktarm', label: 'ms_kontakt' },
    { navn: 'Lysbueskinne og slukkeplader', label: 'ms_lysbue' },
    { navn: 'Greb med led og lås', label: 'ms_greb' },
    { navn: 'DIN-skinne', label: 'ms_skinne' },
  ],
  labels: [
    { id: 'ms_hus', lag: 'dele', gruppe: 'Automatsikring', navn: 'Hus', def: 'Huset af isolerende kunststof er et modul bredt og passer i standardtavler, hvor fronten stikker ud gennem afdækningen.' },
    { id: 'ms_klemme', lag: 'dele', gruppe: 'Automatsikring', navn: 'Klemmer', def: 'Lederne spændes fast i burklemmer foroven og forneden. Skruerne sidder i skulderen på forsiden og trækker buret, så lederen klemmes mod klempladen.' },
    { id: 'ms_spole', lag: 'dele', gruppe: 'Automatsikring', navn: 'Magnetisk udløser', def: 'En spole i strømvejen. Ved kortslutning trækker magnetfeltet ankeret ind med det samme, og ankerets stift slår kontaktarmen op og udløser låsen.' },
    { id: 'ms_bimetal', lag: 'dele', gruppe: 'Automatsikring', navn: 'Bimetal', def: 'To sammenvalsede metaller, der udvider sig forskelligt. Ved langvarig overbelastning bliver bimetallet varmt, bøjer og udløser låsen efter en tid, der afhænger af strømmen.' },
    { id: 'ms_kontakt', lag: 'dele', gruppe: 'Automatsikring', navn: 'Kontakter', def: 'En fast og en bevægelig kontakt af sølvlegering. Den bevægelige sidder på en arm, som mekanismen trykker op mod den faste.' },
    { id: 'ms_lysbue', lag: 'dele', gruppe: 'Automatsikring', navn: 'Lysbuekammer', def: 'Når kontakterne åbner under strøm, opstår der en lysbue. Den løber ad skinnen ind mellem slukkepladerne, deles i mange små buer og slukkes hurtigt.' },
    { id: 'ms_greb', lag: 'dele', gruppe: 'Automatsikring', navn: 'Greb og mekanisme', def: 'Med grebet slås sikringen til og fra. Mekanismen har en lås, så sikringen også udløser, når grebet holdes oppe; efter en udkobling står grebet i midterstilling.' },
    { id: 'ms_skinne', lag: 'dele', gruppe: 'Automatsikring', navn: 'DIN-skinne', def: 'Sikringen hægtes på skinnen med krogen foroven og holdes af en fjedrende lås forneden, som trækkes ned med en skruetrækker.' },
    { id: 'MCB', lag: 'tryk', begreb: 'MCB', def: 'Automatsikring med termisk udløser for overbelastning og magnetisk udløser for kortslutning. Karakteristikken (B, C eller D) angiver, ved hvor mange gange mærkestrømmen den magnetiske del slår til med det samme.' },
    { id: 'Ik', lag: 'tryk', begreb: 'Ik', def: 'Strømmen ved en kortslutning, bestemt af spændingen og impedansen fra kilden til fejlstedet. Sikringen skal kunne bryde den største kortslutningsstrøm, og den mindste skal være stor nok til, at den magnetiske udløser slår til.' },
    { id: 'ms_overbelastning', lag: 'tryk', navn: 'Overbelastning', def: 'En strøm lidt over mærkestrømmen i længere tid. Bimetallet udløser, før kablet bliver for varmt.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 60; // 1 enhed = 60 mm
    const FOR_X: Kile = [Math.PI / 2, (3 * Math.PI) / 2];
    const FOR: Kile = [Math.PI, 2 * Math.PI];
    const gruppe = new T.Group();
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material, mål: THREE.Object3D = gruppe) => {
      const g = new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0));
      g.translate(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      const mesh = new T.Mesh(g, mat);
      mål.add(mesh);
      return mesh;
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
    // Drejet del om en akse langs x eller y gennem (x, y)
    const drejX = (x: number, y: number, pkt: [number, number][], mat: THREE.Material, mål: THREE.Object3D = gruppe) => {
      const g = new T.Group();
      g.position.set(mm(x), mm(y), 0);
      const a = new T.Group();
      a.rotation.y = Math.PI / 2;
      g.add(a);
      a.add(drej(T, pkt.map(([r, s]) => [mm(r), mm(s)] as [number, number]), mat, { kile: FOR_X }));
      mål.add(g);
      return g;
    };
    const drejY = (x: number, pkt: [number, number][], mat: THREE.Material, mål: THREE.Object3D = gruppe) => {
      const g = new T.Group();
      g.position.x = mm(x);
      const a = new T.Group();
      a.rotation.x = -Math.PI / 2;
      g.add(a);
      a.add(drej(T, pkt.map(([r, s]) => [mm(r), mm(s)] as [number, number]), mat, { kile: FOR }));
      mål.add(g);
      return g;
    };
    const hvid = m.plast.clone();
    hvid.color.setHex(0xe6e8ea);
    const kobber = m.bronze.clone();
    kobber.color.setHex(0xc9874f);
    const sølv = m.staalSnit.clone();
    sølv.color.setHex(0xe2e4e8);
    const sort = m.gummi;
    const zB = BREDDE / 2;
    const hY = HØJDE / 2;
    const fY = FRONT / 2;

    // Huset: sidevæg bagtil og vægge rundt om, med åbninger til lederne, skruerne og grebet
    side(form([[0, -hY], [X_SKULDER, -hY], [X_SKULDER, -fY], [X_FRONT, -fY], [X_FRONT, fY], [X_SKULDER, fY], [X_SKULDER, hY], [0, hY]]), -zB, -zB + 1, hvid);
    const zV0 = -zB + 1;
    for (const s of [1, -1]) {
      const ys = (a: number, b: number): [number, number] => (s > 0 ? [a, b] : [-b, -a]);
      kasse(0, 24, ...ys(hY - VÆG, hY), zV0, zB, hvid); // top og bund (åbning til lederen)
      kasse(36, X_SKULDER, ...ys(hY - VÆG, hY), zV0, zB, hvid);
      kasse(X_SKULDER - VÆG, X_SKULDER, ...ys(fY - VÆG, 31), zV0, zB, hvid); // skulderen (hul til skruen)
      kasse(X_SKULDER - VÆG, X_SKULDER, ...ys(38, hY), zV0, zB, hvid);
      kasse(X_SKULDER, X_FRONT, ...ys(fY - VÆG, fY), zV0, zB, hvid); // trinnet til fronten
      kasse(X_FRONT - VÆG, X_FRONT, ...ys(6, fY), zV0, zB, hvid); // fronten (åbning til grebet)
    }
    kasse(0, VÆG, -hY, hY, zV0, zB, hvid); // bagvæg
    // Krogen foroven og den fjedrende lås forneden griber om skinnens flanger
    kasse(-X_KROG, 0, SKINNE_B / 2 + 0.1, SKINNE_B / 2 + 4.5, zV0, zB, hvid);
    kasse(-2.6, -1.05, SKINNE_INDRE / 2 + 1.5, SKINNE_B / 2 + 0.1, zV0, zB, hvid); // krogens læbe bag flangen
    kasse(-X_KROG, 0, -SKINNE_B / 2 - 4.5, -SKINNE_B / 2 - 0.1, zV0, zB, sort); // låsen
    kasse(-2.6, -1.05, -SKINNE_B / 2 - 0.1, -SKINNE_INDRE / 2 - 1.5, zV0, zB, sort); // låsens læbe
    const låsFjeder = new T.Group();
    låsFjeder.position.set(mm(-X_KROG / 2), mm(-SKINNE_B / 2 - 4.5), 0);
    låsFjeder.rotation.x = Math.PI / 2; // lokal z → verdens −y, lokal y → verdens z
    låsFjeder.add(fjeder(T, mm(1.6), mm(0.35), 0, mm(5), 4, m.fjeder, [0, Math.PI]));
    gruppe.add(låsFjeder);

    // DIN-skinnen (hatprofil), langs z: flangerne foran, hattens bund mod pladen
    const fi = SKINNE_INDRE / 2;
    const skinne = form([
      [-SKINNE_H, -fi], [-SKINNE_H, fi], [-1, fi], [-1, SKINNE_B / 2], [0, SKINNE_B / 2], [0, fi - 1],
      [-SKINNE_H + 1, fi - 1], [-SKINNE_H + 1, -fi + 1], [0, -fi + 1], [0, -SKINNE_B / 2], [-1, -SKINNE_B / 2], [-1, -fi],
    ]);
    side(skinne, -24, 24, m.staalSnit);

    // Burklemmerne: et bur af stål om lederen og en lodret klemplade af kobber; skruen i skulderen trækker buret
    for (const s of [1, -1]) {
      const ys = (a: number, b: number): [number, number] => (s > 0 ? [a, b] : [-b, -a]);
      kasse(24, 26, ...ys(29, 41), -Z_DEL, Z_DEL, m.staalSnit); // burets bagside
      kasse(34, 36, ...ys(29, 41), -Z_DEL, Z_DEL, m.staalSnit); // burets forside
      kasse(26, 30, ...ys(29, 31), -Z_DEL, Z_DEL, m.staalSnit); // bunden på hver side af klempladen
      kasse(31.5, 34, ...ys(29, 31), -Z_DEL, Z_DEL, m.staalSnit);
      kasse(30, 31.5, ...(s > 0 ? ys(19.5, 39) : ys(27, 39)), -Z_DEL, Z_DEL, kobber); // klempladen gennem bunden til spolen eller bimetallets fod
      drejX(36, s * 34.5, [[0.01, 0], [2, 0], [2, 4], [3.4, 4], [3.4, X_SKULDER - 36 - 0.5], [0.01, X_SKULDER - 36 - 0.5]], m.staalSnit); // skruen
      const leder = new T.Mesh(new T.CylinderGeometry(mm(1.95), mm(1.95), mm(24), 16), kobber);
      leder.position.set(mm(28), mm(s * (31 + 12)), 0);
      gruppe.add(leder);
    }

    // Den magnetiske udløser: lodret spole over kontaktarmen; ankerets stift slår ned på armen
    const X_SP = 29;
    drejY(X_SP, [[3.5, 6], [6.5, 6], [6.5, 18], [3.5, 18]], kobber); // viklingen
    kasse(30, 36, 18, 19.5, -Z_DEL, Z_DEL, kobber); // klempladen → spolens top
    kasse(19.5, 25.5, 4.5, 6, -Z_DEL, Z_DEL, kobber); // spolens bund → den faste kontakt
    kasse(20, 21.5, 3.95, 4.5, -Z_DEL, Z_DEL, kobber);
    const anker = new T.Group();
    gruppe.add(anker);
    drejY(X_SP, [[0.01, 6], [2.4, 6], [2.4, 16], [0.01, 16]], m.staalSnit, anker); // ankeret i spolen
    drejY(X_SP, [[0.01, -3.5], [1, -3.5], [1, 6], [0.01, 6]], m.staalSnit, anker); // stiften ned mod armen
    kasse(20, 23, 2.45, 3.95, -2, 2, sølv); // fast kontakt

    // Lysbueskinnen fra den faste kontakt ud til siden og ned i stakken af slukkeplader
    kasse(10, 19.5, 3.95, 4.95, -3, 3, m.staalSnit);
    kasse(10, 11, -5, 3.95, -3, 3, m.staalSnit);
    const yPlader = Array.from({ length: 8 }, (_, i) => -7 - i * 2.4);
    for (const yP of yPlader) kasse(3, 16, yP - 0.8, yP, -Z_DEL, Z_DEL, m.staalSnit);
    kasse(VÆG, 3, -26, -4, -Z_DEL, Z_DEL, sort); // kammerets væg

    // Kontaktarmen drejer om en tap bag kontakterne; kontaktpuden sidder oven på armens spids
    const PIVOT = { x: 34, y: -10 };
    const tip = { x: 21.5 - PIVOT.x, y: 0.75 - PIVOT.y };
    const armL = Math.hypot(tip.x, tip.y);
    const retn = { x: tip.x / armL, y: tip.y / armL };
    const arm = new T.Group();
    arm.position.set(mm(PIVOT.x), mm(PIVOT.y), 0);
    gruppe.add(arm);
    const bjælke = new T.Mesh(new T.BoxGeometry(mm(armL - 1), mm(2), mm(4)), kobber);
    bjælke.position.set(mm(retn.x * (armL - 1) / 2), mm(retn.y * (armL - 1) / 2), 0);
    bjælke.rotation.z = Math.atan2(tip.y, tip.x);
    arm.add(bjælke);
    kasse(tip.x - 1.5, tip.x + 1.5, tip.y + 0.2, tip.y + 1.7, -2, 2, sølv, arm); // bevægelig kontakt
    const tap = new T.Mesh(new T.CylinderGeometry(mm(1.5), mm(1.5), mm(zB - 1 - 2.1), 16), m.staalSnit); // fra sidevæggen til armen
    tap.rotation.x = Math.PI / 2;
    tap.position.set(mm(PIVOT.x), mm(PIVOT.y), mm(-(zB - 1 + 2.1) / 2));
    gruppe.add(tap);

    // Bimetallet (to lag) står på sin fod over den nederste klemme og bøjer mod låsen; fletningen fra armen
    const bimetal = new T.Group();
    bimetal.position.set(mm(38.8), mm(-27), 0);
    gruppe.add(bimetal);
    kasse(-0.8, 0, 0, 13, -3, 3, kobber, bimetal);
    kasse(0, 0.8, 0, 13, -3, 3, m.staalSnit, bimetal);
    kasse(30, 38, -29, -27, -3, 3, kobber); // foden til klempladen
    const fletning = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(mm(33), mm(-11), mm(-2.6)), new T.Vector3(mm(36.5), mm(-12.5), mm(-2.6)), new T.Vector3(mm(38.4), mm(-14.5), mm(-2.6))]), 16, mm(0.8), 8, false), kobber);
    fletning.userData.åben = true;
    gruppe.add(fletning);
    kasse(40, 44, -16, -10, -3, 3, sort); // låsen, som bimetallet og ankeret udløser

    // Grebet drejer om en tap bag fronten; leddet fører bevægelsen ned til kontaktarmen
    const GREB = { x: 50, y: 0 };
    const greb = new T.Group();
    greb.position.set(mm(GREB.x), mm(GREB.y), 0);
    gruppe.add(greb);
    kasse(-3, X_GREB - GREB.x, -2.5, 2.5, -4.5, 4.5, sort, greb);
    const grebTap = new T.Mesh(new T.CylinderGeometry(mm(1.6), mm(1.6), mm(zB - 1 - 4.6), 16), m.staalSnit);
    grebTap.rotation.x = Math.PI / 2;
    grebTap.position.set(mm(GREB.x), mm(GREB.y), mm(-(zB - 1 + 4.6) / 2));
    gruppe.add(grebTap);
    const led = new T.Mesh(new T.BoxGeometry(1, mm(1.4), mm(2)), m.staalSnit);
    gruppe.add(led);

    // Strømmen lige foran snittet: leder, klemplade, spole, fast og bevægelig kontakt, arm, fletning, bimetal, klemplade
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const strøm = strømbånd(T, [P([
      [28, 56, 0.8], [28, 34, 0.8], [30.75, 31, 0.8], [30.75, 20.5, 0.8], [34, 18.7, 0.8], [34, 12, 0.8], [34, 7, 0.8], [27, 5.2, 0.8], [21, 5.2, 0.8],
      [21.5, 3.2, 0.8], [21.5, 1.6, 0.8], [27.5, -4.5, 0.8], [34, -10, 0.8], [37, -12.5, 0.8], [38.4, -15, 0.8], [38.4, -26, 0.8], [33, -28, 0.8], [30.75, -31, 0.8],
      [28, -34, 0.8], [28, -56, 0.8],
    ])], { start: TRYKFARVER.midt, radius: mm(0.7), fart: 0.45, antal: 14, opacitet: 0.9 });
    gruppe.add(strøm.gruppe);

    // Stillingen: s = 0 slået til, s = 1 udløst; slag = ankerets eller bimetallets bevægelse før udkoblingen
    const stil = (s: number, ankerMm: number, bøjning: number) => {
      const θ = 0.35 * s; // armen drejer ned mod lysbuekammeret
      arm.rotation.z = θ;
      greb.rotation.z = 0.35 * (1 - s); // op = til, midterstilling = udløst
      anker.position.y = mm(-ankerMm);
      bimetal.rotation.z = -0.03 * bøjning; // toppen når netop låsen
      // Leddet fra grebets nederste punkt til et punkt på armen
      const v = 0.35 * (1 - s);
      const a = new T.Vector2(GREB.x - 3 * Math.cos(v), GREB.y - 3 * Math.sin(v));
      const r = { x: retn.x * 6, y: retn.y * 6 };
      const b = new T.Vector2(PIVOT.x + r.x * Math.cos(θ) - r.y * Math.sin(θ), PIVOT.y + r.x * Math.sin(θ) + r.y * Math.cos(θ));
      const d = b.clone().sub(a);
      led.scale.x = mm(d.length());
      led.position.set(mm((a.x + b.x) / 2), mm((a.y + b.y) / 2), mm(-3.2));
      led.rotation.z = Math.atan2(d.y, d.x);
      strøm.gruppe.scale.setScalar(s < 0.02 ? 1 : 1e-4); // ingen strøm, når kontakten er åben
    };
    stil(0, 0, 0);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        ms_hus: p(X_FRONT - VÆG / 2, 15),
        ms_klemme: p(25, 35),
        ms_spole: p(X_SP + 5, 12),
        ms_bimetal: p(38.8, -21),
        ms_kontakt: p(21.5, 3.2),
        ms_lysbue: p(9, yPlader[3] - 0.4),
        ms_greb: p(GREB.x + 1, 0),
        ms_skinne: p(-SKINNE_H + 0.5, 0),
        MCB: p(X_FRONT - VÆG / 2, -15),
        Ik: p(9, yPlader[6] - 0.4),
        ms_overbelastning: p(38.4, -20, 0.8),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [1.3, 0.75, 2.45], mål: [0.42, 0, 0] },
      opdater(t) {
        // Hver anden udkobling er magnetisk (ankeret slår ned), hver anden termisk (bimetallet bøjer langsomt)
        const n = Math.floor(t / 8);
        const f = (t % 8) / 8;
        const magnetisk = n % 2 === 0;
        const forløb = magnetisk ? (f < 0.55 ? 0 : f < 0.6 ? (f - 0.55) / 0.05 : 1) : f < 0.2 ? 0 : f < 0.6 ? (f - 0.2) / 0.4 : 1;
        const s = f < 0.6 ? 0 : f < 0.64 ? (f - 0.6) / 0.04 : f < 0.9 ? 1 : f < 0.96 ? 1 - (f - 0.9) / 0.06 : 0;
        const tilbage = f < 0.9 ? 1 : f < 0.96 ? 1 - (f - 0.9) / 0.06 : 0;
        // Stiften går først ned til armen og følger den så, mens den åbner
        const ankerMm = magnetisk ? 0.9 * forløb * tilbage + 2 * s : 0;
        stil(s, ankerMm, magnetisk ? 0 : forløb * tilbage);
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(28, hY), retning: new T.Vector3(0, 1, 0), dn: 4 },
        ud: { punkt: p(28, -hY), retning: new T.Vector3(0, -1, 0), dn: 4 },
      },
    };
  },
};

// Automatsikring (MCB), en pol, termomagnetisk, ABB S 250-serien (System pro M), på en DIN-skinne. De ydre mål er fra
// ABB's tekniske katalog "System pro M – Miniature circuit-breakers" (2CSC400001D0201): målskitsen for S 240 … M 280
// (s. 3/2) og de tekniske data (s. 1/22). Kataloget har ikke et snit, så det indre (klemmer, magnetisk udløser,
// kontakter, lysbuekammer, bimetal og mekanisme) er tegnet efter den almindelige opbygning af en automatsikring.
// x er dybden fra DIN-skinnens flade mod forsiden med grebet, y op og z på tværs af modulet. Den forreste halvdel af
// bredden (z > 0) er skåret væk. Animationen viser en udkobling: kontakten åbner, og grebet falder ned.
import type * as THREE from 'three';
import { drej, materialer, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra kataloget (S 2.., en pol). Mål i mm.
const BREDDE = 17.5; // et modul
const HØJDE = 90;
const FRONT = 45; // frontens højde
const X_SKULDER = 43.5; // skinnen → skulderen, hvor fronten begynder
const X_FRONT = 68; // skinnen → frontens flade
const X_GREB = 74; // skinnen → grebets spids

// Antaget (almindelig opbygning og standardskinne 35 × 7,5)
const VÆG = 1.2;
const Z_DEL = 5; // de indre deles halve tykkelse
const SKINNE_B = 35;
const SKINNE_H = 7.5;

export const automatsikring: Komponent = {
  id: 'automatsikring',
  titel: 'Automatsikring (MCB)',
  beskrivelse: 'Automatsikring skåret op: strømmen går fra klemmen gennem en spole, kontakterne og et bimetal til den anden klemme. Ved kortslutning trækker spolen kontakten op med det samme, ved overbelastning bøjer bimetallet og udløser låsen, og lysbuen drives ind i slukkepladerne.',
  fag: 'Elektriske installationer',
  kilde: {
    titel: 'System pro M – Miniature circuit-breakers (technical catalogue)',
    udgiver: 'ABB SACE',
    udgave: '2CSC400001D0201',
    url: 'https://library.e.abb.com/public/50ee702e65c293a7c1256f6b0040619b/2CSC400001D0201.pdf',
    model: 'S 250, en pol, karakteristik C',
    maal: [
      'Modulets bredde, højden, frontens højde og dybderne til skulderen, fronten og grebets spids',
      'Den tekniske beskrivelse: termisk udløser for overbelastning og magnetisk udløser for kortslutning, karakteristikkerne og brydeevnen',
    ],
    antaget: [
      'Kataloget har ikke et snit: hele det indre (klemmer, spole, kontakter, lysbuekammer, bimetal, fletning og mekanisme) er tegnet efter den almindelige opbygning af en termomagnetisk automatsikring',
      'Huset er tegnet som en skal med vægge, og skinnen er en standard DIN-skinne',
      'Mekanismen er forenklet til et led mellem grebet og kontaktarmen',
    ],
    stykliste: 'Målskitsen og de tekniske data for S 2..-serien; delene efter den almindelige opbygning',
  },
  dele: [
    { navn: 'Hus', label: 'ms_hus' },
    { navn: 'Klemmer med skruer', label: 'ms_klemme' },
    { navn: 'Magnetisk udløser (spole med anker)', label: 'ms_spole' },
    { navn: 'Termisk udløser (bimetal) med fletning', label: 'ms_bimetal' },
    { navn: 'Fast og bevægelig kontakt', label: 'ms_kontakt' },
    { navn: 'Lysbuekammer med slukkeplader', label: 'ms_lysbue' },
    { navn: 'Greb med mekanisme', label: 'ms_greb' },
    { navn: 'DIN-skinne', label: 'ms_skinne' },
  ],
  labels: [
    { id: 'ms_hus', lag: 'dele', gruppe: 'Automatsikring', navn: 'Hus', def: 'Huset af isolerende kunststof er et modul bredt og passer i standardtavler, hvor fronten stikker ud gennem afdækningen.' },
    { id: 'ms_klemme', lag: 'dele', gruppe: 'Automatsikring', navn: 'Klemmer', def: 'Lederne spændes fast i bur-klemmer foroven og forneden; skruerne nås fra skuldrene foran.' },
    { id: 'ms_spole', lag: 'dele', gruppe: 'Automatsikring', navn: 'Magnetisk udløser', def: 'En spole i strømvejen. Ved kortslutning trækker magnetfeltet ankeret ind med det samme, og ankeret slår kontakten op og udløser låsen.' },
    { id: 'ms_bimetal', lag: 'dele', gruppe: 'Automatsikring', navn: 'Bimetal', def: 'To sammenvalsede metaller, der udvider sig forskelligt. Ved langvarig overbelastning bliver bimetallet varmt, bøjer og udløser låsen efter en tid, der afhænger af strømmen.' },
    { id: 'ms_kontakt', lag: 'dele', gruppe: 'Automatsikring', navn: 'Kontakter', def: 'En fast og en bevægelig kontakt af sølvlegering. Den bevægelige sidder på en arm, som mekanismen trykker mod den faste.' },
    { id: 'ms_lysbue', lag: 'dele', gruppe: 'Automatsikring', navn: 'Lysbuekammer', def: 'Når kontakterne åbner under strøm, opstår der en lysbue. Den løber ad skinnerne ind mellem stålpladerne, deles i mange små buer og slukkes hurtigt.' },
    { id: 'ms_greb', lag: 'dele', gruppe: 'Automatsikring', navn: 'Greb og mekanisme', def: 'Med grebet slås sikringen til og fra. Mekanismen har en lås, så sikringen også udløser, når grebet holdes oppe.' },
    { id: 'ms_skinne', lag: 'dele', gruppe: 'Automatsikring', navn: 'DIN-skinne', def: 'Sikringen klikkes på en standardskinne og holdes af en fjedrende lås forneden.' },
    { id: 'MCB', lag: 'tryk', begreb: 'MCB', def: 'Automatsikring med termisk udløser for overbelastning og magnetisk udløser for kortslutning. Karakteristikken (B, C eller D) angiver, ved hvor mange gange mærkestrømmen den magnetiske del slår til med det samme.' },
    { id: 'Ik', lag: 'tryk', begreb: 'Ik', def: 'Strømmen ved en kortslutning, bestemt af spændingen og impedansen fra kilden til fejlstedet. Sikringen skal kunne bryde den største kortslutningsstrøm, og den mindste skal være stor nok til, at den magnetiske udløser slår til.' },
    { id: 'ms_overbelastning', lag: 'tryk', navn: 'Overbelastning', def: 'En strøm lidt over mærkestrømmen i længere tid. Bimetallet udløser, før kablet bliver for varmt.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 60; // 1 enhed = 60 mm
    const FOR_X: Kile = [Math.PI / 2, (3 * Math.PI) / 2];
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
    const side = (f: THREE.Shape, z0: number, z1: number, mat: THREE.Material, mål: THREE.Object3D = gruppe) => {
      const g = new T.ExtrudeGeometry(f, { depth: mm(z1 - z0), bevelEnabled: false });
      g.translate(0, 0, mm(z0));
      const mesh = new T.Mesh(g, mat);
      mål.add(mesh);
      return mesh;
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
      kasse(X_SKULDER - VÆG, X_SKULDER, ...ys(fY, 31), zV0, zB, hvid); // skulderen (hul til skruen)
      kasse(X_SKULDER - VÆG, X_SKULDER, ...ys(38, hY), zV0, zB, hvid);
      kasse(X_SKULDER, X_FRONT, ...ys(fY - VÆG, fY), zV0, zB, hvid); // trinnet til fronten
      kasse(X_FRONT - VÆG, X_FRONT, ...ys(6, fY), zV0, zB, hvid); // fronten (åbning til grebet)
    }
    kasse(0, VÆG, -hY, hY, zV0, zB, hvid); // bagvæg
    // Holdere for skinnen: krog foroven og fjedrende lås forneden
    kasse(-2.5, 0, SKINNE_B / 2 + 0.1, SKINNE_B / 2 + 4.5, zV0, zB, hvid);
    kasse(-2.5, 0, -SKINNE_B / 2 - 4.5, -SKINNE_B / 2 - 0.1, zV0, zB, hvid);

    // DIN-skinnen (hatprofil), langs z
    const skinne = form([
      [-SKINNE_H, -SKINNE_B / 2 + 5.5], [-SKINNE_H, SKINNE_B / 2 - 5.5], [-1, SKINNE_B / 2 - 5.5], [-1, SKINNE_B / 2], [0, SKINNE_B / 2], [0, SKINNE_B / 2 - 6.5],
      [-SKINNE_H + 1, SKINNE_B / 2 - 6.5], [-SKINNE_H + 1, -SKINNE_B / 2 + 6.5], [0, -SKINNE_B / 2 + 6.5], [0, -SKINNE_B / 2], [-1, -SKINNE_B / 2], [-1, -SKINNE_B / 2 + 5.5],
    ]);
    side(skinne, -24, 24, m.staalSnit);

    // Klemmerne: bur af stål med klemplade af kobber, skrue fra skulderen og en leder ind fra top og bund
    for (const s of [1, -1]) {
      const y = (v: number) => s * v;
      const bur = form([[24, y(29)], [36, y(29)], [36, y(41)], [24, y(41)]]);
      bur.holes.push(new T.Path().moveTo(mm(26), mm(y(31))).lineTo(mm(34), mm(y(31))).lineTo(mm(34), mm(y(39))).lineTo(mm(26), mm(y(39))).closePath() as THREE.Path);
      side(bur, -Z_DEL, Z_DEL, m.staalSnit);
      kasse(26, 34, ...(s > 0 ? [31, 32.5] : [-32.5, -31]) as [number, number], -Z_DEL, Z_DEL, kobber); // klemplade
      const skrue = new T.Group();
      skrue.position.y = mm(y(34.5));
      const sAkse = new T.Group();
      sAkse.rotation.y = Math.PI / 2;
      skrue.add(sAkse);
      sAkse.add(drej(T, ([[0.01, 36], [2, 36], [2, 40], [3.4, 40], [3.4, X_SKULDER - 0.5], [0.01, X_SKULDER - 0.5]] as [number, number][]).map(([r, x]) => [mm(r), mm(x)] as [number, number]), m.staalSnit, { kile: FOR_X }));
      gruppe.add(skrue);
      const leder = new T.Mesh(new T.CylinderGeometry(mm(2.4), mm(2.4), mm(22), 16), kobber);
      leder.position.set(mm(30), mm(y(32.5 + 11)), 0);
      gruppe.add(leder);
    }

    // Den magnetiske udløser: spole om et anker langs x, med forbindelse fra klemmen og ned til den faste kontakt
    const Y_SPOLE = 15;
    const spoleGr = new T.Group();
    spoleGr.position.y = mm(Y_SPOLE);
    const spAkse = new T.Group();
    spAkse.rotation.y = Math.PI / 2;
    spoleGr.add(spAkse);
    spAkse.add(drej(T, ([[4, 21], [7, 21], [7, 35], [4, 35]] as [number, number][]).map(([r, x]) => [mm(r), mm(x)] as [number, number]), kobber, { kile: FOR_X })); // viklingen
    const anker = new T.Group();
    spAkse.add(anker);
    anker.add(drej(T, ([[0.01, 18], [2.2, 18], [2.2, 33], [0.01, 33]] as [number, number][]).map(([r, x]) => [mm(r), mm(x)] as [number, number]), m.staalSnit, { kile: FOR_X })); // ankeret
    gruppe.add(spoleGr);
    kasse(29, 31, Y_SPOLE + 7, 29, -2, 2, kobber); // klemmen → spolen
    kasse(19, 21, 8, 10, -2, 2, kobber); // spolens bageste ende (under ankeret)
    kasse(17, 19, 0, 10, -2, 2, kobber); // ned til den faste kontakt
    kasse(19, 20.5, 0, 3, -2, 2, sølv); // fast kontakt

    // Lysbuekammeret: skinner fra kontakterne ned til en stak stålplader
    kasse(10, 19, -1.2, 0, -3, 3, m.staalSnit); // skinne fra den faste kontakt
    const yPlader = Array.from({ length: 8 }, (_, i) => -6 - i * 2.4);
    for (const yP of yPlader) kasse(3, 16, yP - 0.8, yP, -Z_DEL, Z_DEL, m.staalSnit);
    kasse(2, 3, -24, -4, -Z_DEL, Z_DEL, sort); // kammerets væg

    // Den bevægelige kontaktarm drejer om et punkt bag kontakterne; fletning til bimetallet
    const PIVOT = { x: 34, y: -10 };
    const arm = new T.Group();
    arm.position.set(mm(PIVOT.x), mm(PIVOT.y), 0);
    gruppe.add(arm);
    const tip = { x: 21.5 - PIVOT.x, y: 1.5 - PIVOT.y };
    const armL = Math.hypot(tip.x, tip.y);
    const armBjælke = new T.Mesh(new T.BoxGeometry(mm(armL), mm(2), mm(4)), kobber);
    armBjælke.position.set(mm(tip.x / 2), mm(tip.y / 2), 0);
    armBjælke.rotation.z = Math.atan2(tip.y, tip.x);
    arm.add(armBjælke);
    kasse(tip.x - 1, tip.x + 0.5, tip.y - 1.5, tip.y + 1.5, -2, 2, sølv, arm); // bevægelig kontakt
    const tap = new T.Mesh(new T.CylinderGeometry(mm(1.5), mm(1.5), mm(2.9), 16), m.staalSnit); // bag armen
    tap.rotation.x = Math.PI / 2;
    tap.position.set(mm(PIVOT.x), mm(PIVOT.y), mm(-3.55));
    gruppe.add(tap);
    // Bimetallet (to lag) fra den nederste klemme op mod låsen, og fletningen fra armen
    kasse(38, 38.8, -28, -14, -3, 3, kobber);
    kasse(38.8, 39.6, -28, -14, -3, 3, m.staalSnit);
    kasse(29, 38, -28.9, -27, -3, 3, kobber); // bimetallets fod ned til klemmen
    const fletning = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(mm(34), mm(-11.5), mm(-1)), new T.Vector3(mm(37), mm(-12), mm(-1)), new T.Vector3(mm(38.4), mm(-14), mm(-1))]), 16, mm(0.8), 8, false), kobber);
    fletning.userData.åben = true;
    gruppe.add(fletning);

    // Grebet drejer om en tap bag fronten; et led fører bevægelsen ned til kontaktarmen
    const GREB = { x: 58, y: 0 };
    const greb = new T.Group();
    greb.position.set(mm(GREB.x), mm(GREB.y), 0);
    gruppe.add(greb);
    kasse(-3, X_GREB - GREB.x, -2.5, 2.5, -4.5, 4.5, sort, greb);
    const grebTap = new T.Mesh(new T.CylinderGeometry(mm(1.6), mm(1.6), mm(1.6), 16), m.staalSnit); // bag grebet
    grebTap.rotation.x = Math.PI / 2;
    grebTap.position.set(mm(GREB.x), mm(GREB.y), mm(-5.4));
    gruppe.add(grebTap);
    const led = new T.Mesh(new T.BoxGeometry(1, mm(1.4), mm(2)), m.staalSnit);
    gruppe.add(led);
    kasse(40, 44, -16, -10, -3, 3, sort); // lås og udløserbøjle

    // Strømmen lige foran snittet: leder, klemme, spole, fast og bevægelig kontakt, fletning, bimetal, klemme, leder
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const strøm = strømbånd(T, [P([
      [30, 56, 0.8], [30, 34, 0.8], [30, 24, 0.8], [33, Y_SPOLE + 5.5, 0.8], [24, Y_SPOLE + 5.5, 0.8], [20, 9, 0.8], [18, 4, 0.8], [20.5, 1.5, 0.8],
      [28, -4, 0.8], [34, -10, 0.8], [38.4, -14, 0.8], [38.4, -26, 0.8], [33, -28, 0.8], [30, -34, 0.8], [30, -56, 0.8],
    ])], { start: TRYKFARVER.midt, radius: mm(0.7), fart: 0.45, antal: 14, opacitet: 0.9 });
    gruppe.add(strøm.gruppe);

    // Stillingen: s = 0 slået til, s = 1 udløst
    const stil = (s: number) => {
      arm.rotation.z = -0.35 * s; // kontakten åbner væk fra den faste kontakt
      greb.rotation.z = 0.35 - 0.7 * s; // op = til, ned = fra
      anker.position.z = mm(-2.5 * s); // ankeret slår ud mod armen
      // Leddet fra grebets nederste punkt til armen
      const v = 0.35 - 0.7 * s;
      const a = new T.Vector2(GREB.x - 3 * Math.cos(v), GREB.y - 3 * Math.sin(v));
      const b = new T.Vector2(PIVOT.x + 6 * Math.cos(Math.PI / 2 - 0.35 * s), PIVOT.y + 6 * Math.sin(Math.PI / 2 - 0.35 * s));
      const d = b.clone().sub(a);
      led.scale.x = mm(d.length());
      led.position.set(mm((a.x + b.x) / 2), mm((a.y + b.y) / 2), mm(-2.5));
      led.rotation.z = Math.atan2(d.y, d.x);
    };
    stil(0);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        ms_hus: p(X_FRONT - VÆG / 2, 15),
        ms_klemme: p(25, 35),
        ms_spole: p(28, Y_SPOLE + 5.5),
        ms_bimetal: p(38.8, -22),
        ms_kontakt: p(18, 6),
        ms_lysbue: p(9, yPlader[3] - 0.4),
        ms_greb: p(GREB.x + 1, 0),
        ms_skinne: p(-SKINNE_H + 0.5, 0),
        MCB: p(X_FRONT - VÆG / 2, -15),
        Ik: p(9, yPlader[6] - 0.4),
        ms_overbelastning: p(38.4, -20, 0.8),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [1.5, 0.75, 2.55], mål: [0.5, 0, 0] },
      opdater(t) {
        // Slået til det meste af tiden; udløser, står udløst og slås til igen
        const f = (t % 8) / 8;
        const s = f < 0.6 ? 0 : f < 0.64 ? (f - 0.6) / 0.04 : f < 0.9 ? 1 : f < 0.96 ? 1 - (f - 0.9) / 0.06 : 0;
        stil(s);
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(30, hY), retning: new T.Vector3(0, 1, 0), dn: 4 },
        ud: { punkt: p(30, -hY), retning: new T.Vector3(0, -1, 0), dn: 4 },
      },
    };
  },
};

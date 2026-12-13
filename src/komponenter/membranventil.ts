// Membranventil med sadel (Saunders-typen) og håndhjul Comeval DIAVAL Series W DN 50, flanger PN 10 og byggelængde efter
// EN 558 række sju (BS 5156), tegnet efter Comevals datablad DS09-W (Ed. 20/12): byggelængden, højden åben og lukket,
// håndhjulets diameter, flangernes mål og styklisten (s. 8), overdelens højde over husflangen og hullerne til tappene
// (s. 18) og reservemembranens mål (s. 19).
// Det øvrige indre er målt op på Comevals snit, som ikke er målfast: det er skaleret, så højden fra aksen til spindlens
// top passer med tabellen. Husflangens højde og membranens tykkelse passer så med tabellerne.
// Strømmen går langs x; ventilens akse er y. Snittet går gennem aksen (planet z = 0), og forsiden er skåret væk. Huset er
// bygget med halvblok: bagerste halvdel med rund bagside og sadlen på tværs af løbet.
import type * as THREE from 'three';
import { drej, halvblok, materialer, modUret, sekskant, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (DN 50). Mål i mm, højder fra løbets akse.
const DN = 50;
const L = 190; // byggelængde EN 558 række sju
const H_ÅBEN = 190; // aksen → spindlens top, åben
const H_LUKKET = 166; // aksen → spindlens top, lukket
const A_OVERDEL = 127; // overdelens og husflangens side
const W = 164; // håndhjulets diameter
const FL = { D: 165, C: 20, R: 102, f: 3, K: 125, n: 4, d: 18 }; // flange PN 10
const H_OVERDEL = 155; // husflangens top → spindlens top, åben (overdelens h); lukket h1 = 131
const HUL_TAP = 11; // hullerne til tappene i overdelen
// Reservemembranen (s. 19): hulafstand, huller, tykkelse og centertappens bund
const MEMBRAN = { a: 78, b: 83, hul: 11.5, t: 7.5, E: 25.6 };
// Antaget: målt op på Comevals snit, skaleret efter højden
const R_LØB = 26.5; // løbets radius
const R_RØR = 33; // husets ydre radius om løbet
const Y_HUSFLANGE = [23, H_ÅBEN - H_OVERDEL]; // husflangen; membranen ligger på dens overside
const R_KAMMER = 32; // åbningen under membranen
const Y_SADEL = 22.5; // sadlens top
const SADEL = { r: 9, hæld: 0.35 }; // sadlens runde top (radius) og hvor meget den bliver tykkere nedad
const T_OVERDEL = 10.4; // overdelens flange
const Y_HALS = 150; // overdelens hals slutter (håndhjulets bøsning går ned over den)
const R_SPINDEL = 6;
const R_TRYK = 24; // trykstykkets radius
const SLAG = H_ÅBEN - H_LUKKET; // håndhjulet stiger lige så meget, som trykstykket løfter membranen
const STIGNING = 3; // spindlens gevind
const X_FLANGE = L / 2 - FL.f - FL.C; // flangernes bagside
// Afledt
const Y_MEMBRAN = Y_HUSFLANGE[1]; // membranens underside ved randen
const Y_OVERDEL = Y_MEMBRAN + MEMBRAN.t; // overdelens underside
const K_TRYK = 6 / (R_TRYK * R_TRYK); // trykstykkets bund hvælver: kanten ligger seks mm højere end midten
const yTrykLukket = Y_SADEL + MEMBRAN.t; // trykstykkets bund (membranens overside) i midten, lukket

export const membranventil: Komponent = {
  id: 'membranventil',
  titel: 'Membranventil',
  beskrivelse: 'Membranventil med sadel skåret op: en gummimembran presses ned mod en sadel i husets løb og lukker. Mediet rører kun huset og membranen, så spindel, trykstykke og overdel er skilt fra væsken.',
  fag: 'Miljøteknik og renseanlæg',
  kilde: {
    titel: 'Weir Type Diaphragm Valves DIAVAL Series W (data sheet)',
    udgiver: 'Comeval',
    udgave: 'DS09-W, Ed. 20/12',
    url: 'https://production.axflow.com/globalassets/catalog/ca/comeval-diaphragm-valves-weir-type-w-diaval-data-sheet-en-ds09-w.pdf',
    model: 'DIAVAL W DN 50 flanger PN 10',
    maal: [
      'Byggelængden efter EN-normens række sju',
      'Højden fra løbets akse til toppen, åben og lukket, og dermed slaget',
      'Overdelens side og højde over husflangen, åben og lukket, og hullerne til tappene',
      'Håndhjulets diameter',
      'Reservemembranen: hulafstand, huller, tykkelse og centertappen',
      'Flangernes diameter, tykkelse, tætningsflade, boltekreds og boltehuller',
      'Styklisten: hus, membran, trykstykke, overdel, spindel, håndhjul, stift, tappe, møtrikker, trykskive og stift i trykstykket',
    ],
    antaget: [
      'Det øvrige indre er målt op på snittet, som ikke er målfast, skaleret så højden fra aksen til toppen passer: løbet, sadlen, husflangens tykkelse, overdelens form, trykstykket og spindlen',
      'Spindlen er holdt i trykstykket af stiften i et spor, så den kan dreje, mens trykstykket står stille',
      'Membranen er tegnet som en rund skål, der følger trykstykket; den rigtige membran ligger an mod hele sadlen',
      'Håndhjulet er tegnet med fire eger; spindlens gevind er ikke vist',
      'Tappene i den bortskårne forside er ikke vist',
    ],
    stykliste: 'Styklisten i databladet',
  },
  dele: [
    { navn: 'Hus', label: 'mv_hus' },
    { navn: 'Membran', label: 'mv_membran' },
    { navn: 'Trykstykke', label: 'mv_tryk' },
    { navn: 'Overdel', label: 'mv_overdel' },
    { navn: 'Spindel', label: 'mv_spindel' },
    { navn: 'Håndhjul', label: 'mv_haandhjul' },
    { navn: 'Stift i håndhjulet', label: 'mv_haandhjul' },
    { navn: 'Tappe', label: 'mv_tappe' },
    { navn: 'Møtrikker', label: 'mv_tappe' },
    { navn: 'Trykskive', label: 'mv_tryk' },
    { navn: 'Stift i trykstykket', label: 'mv_tryk' },
  ],
  labels: [
    { id: 'mv_hus', lag: 'dele', gruppe: 'Hus', navn: 'Hus med flanger', def: 'Huset af støbejern eller segjern har flanger i begge ender. Det kan fores med gummi eller plast, så det tåler syrer, lud og slam.' },
    { id: 'mv_sadel', lag: 'dele', gruppe: 'Hus', navn: 'Sadel', def: 'En tværgående kant i bunden af løbet. Mediet løber op over sadlen og ned på den anden side; ventilen lukker, når membranen presses ned på den.' },
    { id: 'mv_overdel', lag: 'dele', gruppe: 'Hus', navn: 'Overdel', def: 'Overdelen er boltet på huset og spænder membranens kant fast. Den fører spindlen og trykstykket og er skilt fra mediet af membranen.' },
    { id: 'mv_tappe', lag: 'dele', gruppe: 'Hus', navn: 'Tappe og møtrikker', def: 'Fire tappe går gennem husflangen, membranen og overdelen. Møtrikkerne spændes jævnt, så membranen tætner mod huset hele vejen rundt.' },
    { id: 'mv_membran', lag: 'dele', gruppe: 'Lukkeelement', navn: 'Membran', def: 'En gummimembran, evt. med en PTFE-flade mod mediet. Den tætner både mod sadlen og ud mod omgivelserne, så ventilen har ingen pakdåse. Den er en sliddel.' },
    { id: 'mv_tryk', lag: 'dele', gruppe: 'Lukkeelement', navn: 'Trykstykke', def: 'Trykstykket presser membranen ned mod sadlen og løfter den igen, fordi membranens centertap er skruet fast i det. Spindlen drejer mod en trykskive af nylon og holdes af en stift, så trykstykket ikke drejer med.' },
    { id: 'mv_spindel', lag: 'dele', gruppe: 'Lukkeelement', navn: 'Spindel', def: 'Spindlen har gevind og går op gennem overdelen. Den er fast i håndhjulet, så håndhjulet stiger, når ventilen åbner; det viser, hvor åben den er.' },
    { id: 'mv_haandhjul', lag: 'dele', gruppe: 'Lukkeelement', navn: 'Håndhjul', def: 'Håndhjulet er fastgjort til spindlen med en stift. Ventilen lukker, når hjulet drejes med uret.' },
    { id: 'kv', lag: 'tryk', begreb: 'kv', def: 'Det flow af vand, der løber gennem den fuldt åbne ventil ved et trykfald på én bar. Databladet giver Kv for hver størrelse; ventilen kan også regulere, fordi flowet falder jævnt, når membranen sænkes.' },
    { id: 'mv_slam', lag: 'tryk', navn: 'Glat løb uden sæde', def: 'Løbet har ingen lommer eller spalter, hvor slam og faste stoffer kan sætte sig, og membranen tætner direkte mod sadlen uden et egentligt ventilsæde. Derfor bruges ventilen til slam og kemikalier i renseanlæg.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 120; // 1 enhed = 120 mm
    const gruppe = new T.Group();
    const helt = m.hus.clone();
    helt.clippingPlanes = [];
    // Drejede dele om en lodret akse: lokal z → verdens y, lokal y → verdens −z, så kilen [π, 2π] er forsiden
    const LOD: Kile = [Math.PI, 2 * Math.PI];
    const omY = (pkt: [number, number][], mat: THREE.Material, kile: Kile | undefined = LOD) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.add(drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile, segmenter: 48 }));
      return g;
    };
    // En flad form (u, v) trukket langs x (u → −z, v → y) eller langs y (u → x, v → −z), fra a til b
    const trukket = (form: THREE.Shape, langs: 'x' | 'y', a: number, b: number, mat: THREE.Material) => {
      const geo = new T.ExtrudeGeometry(modUret(T, form, 48), { depth: mm(b - a), bevelEnabled: false, curveSegments: 48 });
      const me = new T.Mesh(geo, mat);
      if (langs === 'x') {
        me.rotation.y = Math.PI / 2;
        me.position.x = mm(a);
      } else {
        me.rotation.x = -Math.PI / 2;
        me.position.y = mm(a);
      }
      gruppe.add(me);
      return me;
    };
    const cirkel = (r: number, x = 0, y = 0, hul = false) =>
      hul ? new T.Path().absarc(mm(x), mm(y), mm(r), 0, 2 * Math.PI, true) : new T.Shape().absarc(mm(x), mm(y), mm(r), 0, 2 * Math.PI, false);
    const firkant = (s: number, r: number) => {
      const h = s / 2;
      const f = new T.Shape();
      f.moveTo(mm(-h + r), mm(-h));
      f.lineTo(mm(h - r), mm(-h));
      f.quadraticCurveTo(mm(h), mm(-h), mm(h), mm(-h + r));
      f.lineTo(mm(h), mm(h - r));
      f.quadraticCurveTo(mm(h), mm(h), mm(h - r), mm(h));
      f.lineTo(mm(-h + r), mm(h));
      f.quadraticCurveTo(mm(-h), mm(h), mm(-h), mm(h - r));
      f.lineTo(mm(-h), mm(-h + r));
      f.quadraticCurveTo(mm(-h), mm(-h), mm(-h + r), mm(-h));
      return f;
    };
    // Tappene: hulafstanden a langs strømmen (x) og b på tværs (z)
    const tapPkt: [number, number][] = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, k]) => [(i * MEMBRAN.a) / 2, (k * MEMBRAN.b) / 2]);

    // Huset (1): bageste halvdel med rund bagside; løbet, kammeret under membranen og sadlen på tværs
    // Sadlens halve tykkelse i højden y: rund top og skrå sider. Kanten blødes op over en millimeter, så højdefladens
    // gitter ikke giver trappetrin på de skrå sider.
    const yMidt = Y_SADEL - SADEL.r;
    const sadelHalv = (y: number) => (y >= Y_SADEL ? -1 : y >= yMidt ? Math.sqrt(SADEL.r * SADEL.r - (y - yMidt) * (y - yMidt)) : SADEL.r + (yMidt - y) * SADEL.hæld);
    const sadel = (x: number, y: number) => Math.max(0, Math.min(1, (Math.abs(x) - sadelHalv(y)) / 1.2));
    const rund = (r: number, a: number) => (Math.abs(a) < r ? Math.sqrt(r * r - a * a) : 0);
    gruppe.add(halvblok(T, {
      x: [mm(-X_FLANGE), mm(X_FLANGE)], y: [mm(-R_RØR), mm(Y_HUSFLANGE[1])], tykkelse: mm(A_OVERDEL / 2), trin: mm(0.8),
      dybde: (u, v) => {
        const x = u / mm(1);
        const y = v / mm(1);
        let d = rund(R_LØB, y);
        if (y > -6 && Math.abs(x) < R_KAMMER) d = Math.max(d, rund(R_KAMMER, x) * Math.min(1, (y + 6) / 18));
        return mm(d * sadel(x, y));
      },
      bag: (u, v) => {
        const x = u / mm(1);
        const y = v / mm(1);
        let b = rund(R_RØR, y);
        const e = 1 - (x * x) / (46 * 46) - ((y - 8) * (y - 8)) / (40 * 40);
        if (e > 0) b = Math.max(b, 46 * Math.sqrt(e));
        if (y >= Y_HUSFLANGE[0] && Math.abs(x) <= A_OVERDEL / 2) b = A_OVERDEL / 2;
        return mm(b);
      },
    }, helt));
    // Flangerne med tætningsflade og boltehuller
    for (const s of [-1, 1]) {
      const fl = cirkel(FL.D / 2);
      fl.holes.push(cirkel(R_LØB, 0, 0, true));
      for (let i = 0; i < FL.n; i++) {
        const v = Math.PI / 4 + (i * Math.PI) / 2;
        fl.holes.push(cirkel(FL.d / 2, (FL.K / 2) * Math.cos(v), (FL.K / 2) * Math.sin(v), true));
      }
      const x0 = s < 0 ? -L / 2 + FL.f : X_FLANGE;
      trukket(fl, 'x', x0, x0 + FL.C, m.hus);
      const tf = cirkel(FL.R / 2);
      tf.holes.push(cirkel(R_LØB, 0, 0, true));
      const xr = s < 0 ? -L / 2 : L / 2 - FL.f;
      trukket(tf, 'x', xr, xr + FL.f, m.hus);
    }

    // Membranens kant (2), spændt mellem husflangen og overdelen, med hullerne til tappene
    const kant = firkant(105, 8);
    kant.holes.push(cirkel(R_KAMMER, 0, 0, true));
    for (const [x, z] of tapPkt) kant.holes.push(cirkel(MEMBRAN.hul / 2, x, -z, true));
    trukket(kant, 'y', Y_MEMBRAN, Y_OVERDEL, m.gummi);
    // Overdelens flange (4) og kuppel med hals
    const ofl = firkant(A_OVERDEL, 6);
    ofl.holes.push(cirkel(R_KAMMER + 2, 0, 0, true));
    for (const [x, z] of tapPkt) ofl.holes.push(cirkel(HUL_TAP / 2, x, -z, true));
    trukket(ofl, 'y', Y_OVERDEL, Y_OVERDEL + T_OVERDEL, m.hus);
    const yo = Y_OVERDEL + T_OVERDEL;
    gruppe.add(omY([[R_KAMMER + 2, yo], [50, yo], [49, yo + 11], [44, yo + 27], [34, yo + 43], [22, yo + 53], [18.5, yo + 58], [18.5, Y_HALS], [R_SPINDEL + 1, Y_HALS], [R_SPINDEL + 1, yo + 53], [14, yo + 45], [30, yo + 33], [R_KAMMER + 2, yo + 23]], helt));
    // Tappe og møtrikker (8, 9) i bagsiden
    for (const [x, z] of tapPkt.filter(([, z]) => z < 0)) {
      const tap = new T.Mesh(new T.CylinderGeometry(mm(5), mm(5), mm(yo + 14 - Y_HUSFLANGE[0] + 4), 16), m.staal);
      tap.position.set(mm(x), mm((yo + 14 + Y_HUSFLANGE[0] - 4) / 2), mm(z));
      const møtrik = sekskant(T, mm(9.8), 0, mm(8), m.staal, mm(5.2));
      møtrik.rotation.x = -Math.PI / 2;
      møtrik.position.set(mm(x), mm(yo), mm(z));
      gruppe.add(tap, møtrik);
    }

    // Det, der bevæger sig: trykstykket (3) med trykskive og stift (10, 11), spindlen (5) og håndhjulet (6, 7).
    // Membranens midte følger trykstykket og bygges om, når det flytter sig.
    const løft = new T.Group();
    gruppe.add(løft);
    const trykProfil: [number, number][] = [];
    for (let r = 0; r <= R_TRYK; r += 3) trykProfil.push([r === 0 ? 0.01 : r, K_TRYK * r * r]);
    trykProfil.push([R_TRYK, 16], [12, 18], [10, 24], [0.01, 24]);
    løft.add(omY(trykProfil, m.fod));
    // Trykskiven af nylon og stiften, der holder spindlen i trykstykket
    løft.add(omY([[R_SPINDEL + 0.5, 21], [11, 21], [11, 23], [R_SPINDEL + 0.5, 23]], m.plast));
    // Stiften går på tværs gennem trykstykkets nav og ligger i et spor i spindlens ende (bag aksen)
    const stift = new T.Mesh(new T.CylinderGeometry(mm(1.8), mm(1.8), mm(20), 10), m.staal);
    stift.rotation.z = Math.PI / 2;
    stift.position.set(0, mm(19), -mm(R_SPINDEL - 1.2));
    løft.add(stift);
    // Membranens centertap (tommegevind) skruet op i trykstykket
    const centertap = new T.Mesh(new T.CylinderGeometry(mm(3.2), mm(3.2), mm(12), 12), m.staal);
    centertap.position.y = mm(4);
    løft.add(centertap);
    // Spindlen og håndhjulet drejer sammen
    const drejer = new T.Group();
    løft.add(drejer);
    const top = H_ÅBEN - (yTrykLukket + SLAG); // trykstykkets bund → spindlens top
    const spindel = new T.Mesh(new T.CylinderGeometry(mm(R_SPINDEL), mm(R_SPINDEL), mm(top - 14), 24), m.roterendeHel);
    spindel.position.y = mm((top + 14) / 2);
    drejer.add(spindel);
    // Håndhjulet: et helt nav, som egerne sidder i, og en bøsning ned over overdelens hals (skåret, så den drejer ikke med i
    // modellen; den er rund), fire eger og ring
    const nav = drej(T, [[0.01, top], [16, top], [16, top - 12], [24, top - 16], [24, top - 20], [0.01, top - 20]].map(([r, y]) => [mm(r), mm(y)] as [number, number]), m.roterendeHel, { segmenter: 48 });
    nav.rotation.x = -Math.PI / 2;
    drejer.add(nav);
    løft.add(omY([[19, top - 20], [24, top - 20], [24, top - 60], [19, top - 60]], m.roterende));
    const ring = new T.Mesh(new T.TorusGeometry(mm(W / 2 - 9), mm(9), 16, 64), m.roterendeHel);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = mm(top - 20);
    drejer.add(ring);
    for (let i = 0; i < 4; i++) {
      const v = (i * Math.PI) / 2 + Math.PI / 4;
      const ege = new T.Mesh(new T.CylinderGeometry(mm(5), mm(5), mm(W / 2 - 9 - 20), 12), m.roterendeHel);
      ege.rotation.z = Math.PI / 2;
      ege.position.set(mm(((W / 2 - 9 + 20) / 2) * Math.cos(v)), mm(top - 17), mm(-((W / 2 - 9 + 20) / 2) * Math.sin(v)));
      ege.rotation.y = v;
      drejer.add(ege);
    }

    // Membranens midte: oversiden følger trykstykkets bund ud til dets kant og går så over i kanten, der er spændt fast
    let midte: THREE.Object3D | null = null;
    const bygMembran = (yt: number) => {
      if (midte) {
        gruppe.remove(midte);
        midte.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
      }
      const over = (r: number) => (r <= R_TRYK ? yt + K_TRYK * r * r : yt + K_TRYK * R_TRYK * R_TRYK + ((Y_OVERDEL - (yt + K_TRYK * R_TRYK * R_TRYK)) * (r - R_TRYK)) / (R_KAMMER - R_TRYK));
      const pkt: [number, number][] = [];
      for (let r = 0; r <= R_KAMMER; r += 2) pkt.push([r === 0 ? 0.01 : r, over(r)]);
      for (let r = R_KAMMER; r >= 0; r -= 2) pkt.push([r === 0 ? 0.01 : r, over(r) - MEMBRAN.t]);
      midte = omY(pkt, m.gummi);
      gruppe.add(midte);
    };

    // Mediet: ind fra venstre, op over sadlen under membranen og ud til højre (skjult, når ventilen er lukket)
    const P = (pk: [number, number][]) => pk.map(([x, y]) => [mm(x), mm(y), mm(1.5)] as [number, number, number]);
    const strøm = strømbånd(T, [-14, 0, 14].map((dy) => P([
      [-L / 2 - 20, dy * 0.8], [-60, dy * 0.8], [-34, 4 + dy * 0.6], [-18, 20 + dy * 0.25], [-8, Y_SADEL + 6 + dy * 0.12], [8, Y_SADEL + 6 + dy * 0.12], [18, 20 + dy * 0.25], [34, 4 + dy * 0.6], [60, dy * 0.8], [L / 2 + 20, dy * 0.8],
    ])), { start: TRYKFARVER.høj, midt: TRYKFARVER.midt, slut: TRYKFARVER.lav, midtVed: 0.5, radius: mm(2.4), fart: 0.25, antal: 20, opacitet: 0.85 });
    gruppe.add(strøm.gruppe);

    const sæt = (s: number) => {
      const yt = yTrykLukket + s;
      løft.position.y = mm(yt);
      drejer.rotation.y = (-2 * Math.PI * s) / STIGNING;
      bygMembran(yt);
      strøm.gruppe.visible = s > 3;
    };
    sæt(SLAG * 0.6);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        mv_hus: p(-50, -R_LØB - 3),
        mv_sadel: p(0, Y_SADEL - 4),
        mv_overdel: p(28, yo + 40),
        mv_tappe: p(tapPkt[1][0], yo + 10, tapPkt[1][1]),
        mv_membran: p(-R_KAMMER - 2, Y_MEMBRAN + 3),
        mv_tryk: p(R_TRYK - 4, yTrykLukket + SLAG * 0.6 + 10),
        mv_spindel: p(R_SPINDEL, yo + 30),
        mv_haandhjul: p(W / 2 - 9, H_LUKKET + SLAG * 0.6 - 20 + 9, -2),
        kv: p(-60, 2, 1.5),
        mv_slam: p(40, 6, 1.5),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [1.2, 1.9, 4.2], mål: [0, 0.55, -0.1] },
      // Ventilen lukker og åbner langsomt: håndhjulet drejer, spindlen og trykstykket går ned, og membranen presses mod sadlen
      opdater(t) {
        sæt(SLAG * (0.55 + 0.45 * Math.cos(0.3 * t)));
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(-L / 2, 0), retning: new T.Vector3(-1, 0, 0), dn: DN },
        ud: { punkt: p(L / 2, 0), retning: new T.Vector3(1, 0, 0), dn: DN },
      },
    };
  },
};

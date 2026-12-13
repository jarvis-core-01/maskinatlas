// Trykbegrænsningsventil Bosch Rexroth DBDS 10 G1X (direkte styret sædeventil med kegle, gevindtilslutning G 1/2),
// tegnet efter Rexroth's datablad RE 25402 (udgave 2026-10): huset efter målskitsen for gevindtilslutning (s. 9),
// boringen til patronen efter indbygningsboringen (s. 13), stilleanordningen og hætten efter målskitsen af patronen
// (s. 10–11) og patronens indre efter snittet (s. 4). Snittet er ikke målfast; det står i kilde.antaget.
// Patronens akse ligger langs x: husets endeflade i x = 0, patronen skrues ind mod +x, og stilleanordningen med
// hætten stikker ud mod −x. T-porten sidder på forsiden (z > 0) og P-porten på bagsiden; begge kanaler ligger i
// samme vandrette plan som patronens akse. Snittet er dette plan: den øverste halvdel er skåret væk, så patronen,
// P-kanalen, T-kanalen og den ekstra P-port i enden ses i én snitflade.
import type * as THREE from 'three';
import { drej, fjeder, materialer, oring, sekskant, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Huset (målskitse s. 9, NG 10). Mål i mm.
const L1 = 100; // husets længde langs patronen
const H2 = 60; // husets højde
const B2 = 80; // husets dybde (fra T-porten til P-porten)
const B1 = 60; // afstand mellem befæstelseshullerne på tværs
const L3 = 20; // endefladen → første befæstelseshul
const L4 = 70; // mellem befæstelseshullerne på langs
const L5 = 48; // første befæstelseshul → P-porten
const L6 = 21; // første befæstelseshul → T-porten
const D1 = 34; // plan flade om portene
const D3 = 9; // befæstelseshullerne
const T2 = 14; // portenes gevinddybde
const L2 = 4; // proppen i den ekstra P-port stikker ud af enden
const DN = 15; // portene G 1/2
const R_PORT = 18.6 / 2; // portens boring: kernediameteren i gevind G 1/2 (ISO 228-1)
// Indbygningsboringen til patronen (s. 13, NG 10)
const R_GEVIND = 35 / 2; // D14 = M35 × 1,5
const L27 = 23; // gevind og frigang
const R_TÆT = 32 / 2; // D15 = 32H9
const L29 = 41.5; // T-kanalens midte
const R_T = 15 / 2; // D19
const L30 = 52; // hvor Ø32 slutter
const R_NÆSE = 18.5 / 2; // D17
const L31 = 67.5; // hvor Ø18,5 slutter
const R_P = 10 / 2; // D16. I indbygningsboringen ender den i L32; i huset fortsætter den ud til den ekstra P-port
// Stilleanordning S og hætte (s. 10–11, NG 10)
const D11 = 38; // hættens diameter
const L17 = 68; // endefladen → hættens top
const SW1 = 36; // bøsningens sekskant
const SW2 = 19; // låsemøtrikken

// Antaget: patronens indre efter snittet (s. 4), passet ind i boringens mål. z langs patronens akse fra endefladen.
const LØFT = 1.5; // keglen er vist åben, så spalten ved sædet kan ses: ventilen begrænser trykket
const R_KAMMER = 11.1; // fjederkammeret i bøsningen
const BØSNING_SLUT = 36; // bøsningens ende; mellem den og sædeindsatsen løber olien ud til T
const INDSATS = 42; // sædeindsatsens begyndelse; sædet er dens inderkant
const FJ_R = 8.8;
const FJ_TRÅD = 1.8;
const X_T = L3 + L6; // T-portens midte fra endefladen (målskitsen); kanalen ind til boringen ligger i L29
const X_P = L3 + L5; // P-portens midte

/** Husets boring langs aksen (radius i mm ved x). */
function boring(x: number) {
  if (x < 0) return 0;
  if (x < L27) return R_GEVIND;
  if (x < L30) return R_TÆT;
  if (x < L31) return R_NÆSE;
  if (x < L1 - T2) return R_P; // den aksiale P-boring fortsætter ud til den ekstra P-port i enden
  return R_PORT;
}
const BEFÆSTELSE: [number, number][] = [[L3, B1 / 2], [L3, -B1 / 2], [L3 + L4, B1 / 2], [L3 + L4, -B1 / 2]];
/** Hvor dybt der er boret ned fra snitfladen (y = 0) ved (x, z): boringen, T- og P-kanalen og befæstelseshullerne. */
function dybde(x: number, z: number) {
  let d = 0;
  const ned = (r: number, a: number) => (Math.abs(a) < r ? Math.sqrt(r * r - a * a) : 0);
  d = Math.max(d, ned(boring(x), z));
  if (z > 0) d = Math.max(d, ned(z > B2 / 2 - T2 ? R_PORT : R_T, x - (z > B2 / 2 - T2 ? X_T : L29)));
  if (z < 0) d = Math.max(d, ned(z < -B2 / 2 + T2 ? R_PORT : R_P, x - X_P));
  for (const [bx, bz] of BEFÆSTELSE) if ((x - bx) ** 2 + (z - bz) ** 2 < (D3 / 2) ** 2) d = H2 / 2;
  return Math.min(d, H2 / 2);
}

/**
 * Den nederste halvdel af huset som én flade: snitfladen (y = 0) med boringerne skåret ned i som en højdeflade, siderne
 * og bunden. Den øverste halvdel er skåret væk, så der er ikke brug for at bore i en hel blok.
 */
function husHalvdel(T: typeof THREE, mm: (x: number) => number, mat: THREE.Material) {
  const gruppe = new T.Group();
  const trin = 0.4; // fint nok til, at kanalernes kanter ikke bliver takkede
  const nx = Math.round(L1 / trin) + 1;
  const nz = Math.round(B2 / trin) + 1;
  const pos: number[] = [];
  const gennem: boolean[] = [];
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < nz; j++) {
      const x = i * trin;
      const z = -B2 / 2 + j * trin;
      const d = dybde(x, z);
      pos.push(mm(x), -mm(d), mm(z));
      gennem.push(d >= H2 / 2);
    }
  }
  const idx: number[] = [];
  for (let i = 0; i < nx - 1; i++) {
    for (let j = 0; j < nz - 1; j++) {
      const a = i * nz + j;
      const b = (i + 1) * nz + j;
      // Midt i et befæstelseshul er der intet: man kan se igennem
      if (gennem[a] && gennem[b] && gennem[a + 1] && gennem[b + 1]) continue;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const top = new T.BufferGeometry();
  top.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  top.setIndex(idx);
  top.computeVertexNormals();
  gruppe.add(new T.Mesh(top, mat));
  // Siderne: fra bunden op til snitfladen, med portenes huller
  const side = (n: number, punkt: (t: number) => [number, number]) => {
    const p: number[] = [];
    const ix: number[] = [];
    for (let k = 0; k < n; k++) {
      const [x, z] = punkt(k * trin);
      p.push(mm(x), -mm(H2 / 2), mm(z), mm(x), -mm(dybde(x, z)), mm(z));
      if (k) ix.push(2 * k - 2, 2 * k - 1, 2 * k, 2 * k, 2 * k - 1, 2 * k + 1);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    gruppe.add(new T.Mesh(g, mat));
  };
  side(nx, (t) => [t, B2 / 2 - 0.01]);
  side(nx, (t) => [t, -B2 / 2 + 0.01]);
  side(nz, (t) => [0.01, -B2 / 2 + t]);
  side(nz, (t) => [L1 - 0.01, -B2 / 2 + t]);
  // Bunden med befæstelseshullerne
  const form = new T.Shape().moveTo(0, -mm(B2 / 2)).lineTo(mm(L1), -mm(B2 / 2)).lineTo(mm(L1), mm(B2 / 2)).lineTo(0, mm(B2 / 2)).closePath();
  for (const [bx, bz] of BEFÆSTELSE) form.holes.push(new T.Path().absarc(mm(bx), mm(bz), mm(D3 / 2), 0, 2 * Math.PI, true));
  const bund = new T.Mesh(new T.ShapeGeometry(form, 32), mat);
  bund.rotation.x = Math.PI / 2;
  bund.position.y = -mm(H2 / 2);
  gruppe.add(bund);
  return gruppe;
}

export const trykbegraensningsventil: Komponent = {
  id: 'trykbegraensningsventil',
  titel: 'Trykbegrænsningsventil',
  beskrivelse: 'Direkte styret trykbegrænsningsventil skåret op: kegle, sæde, fjeder og stilleskrue i en patron, der er skruet ind i et hus med P- og T-port – og hvordan den holder trykket i anlægget nede.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'Pressure relief valve, direct operated, Type DBD (data sheet)',
    udgiver: 'Bosch Rexroth',
    udgave: 'RE 25402, 2026-10',
    url: 'https://www.boschrexroth.com/media/01a0f08c-5de8-7bfb-89af-287fd7fdc68f',
    model: 'DBDS 10 G1X med gevindtilslutning og stilleanordning S',
    maal: [
      'Husets længde, højde og dybde, portenes placering, størrelse og plane flader, gevinddybden og befæstelseshullerne (målskitsen for gevindtilslutning)',
      'Boringen til patronen: gevind, tætningsdiameter, trin, dybder og T- og P-kanalens diameter (indbygningsboringen)',
      'Hættens diameter og højde over huset og nøglevidderne (målskitsen af patronen)',
    ],
    antaget: [
      'Snittet i databladet er ikke målfast: bøsningens indre, fjederen, keglen med dæmpestempel, sædeindsatsen og stilleanordningen er tegnet efter det og passet ind i boringens mål',
      'Kanalerne fra portene ind til boringen er tegnet som lige boringer midt i portene; gevindhullerne i endefladen er ikke tegnet, og typeskiltet sidder på bagsiden, fordi forsiden, hvor målskitsen viser det, er skåret væk',
      'Indløbene i sædeindsatsen er vist som en skrå spalte hele vejen rundt, som de ser ud i snittet',
      'Keglen er vist lidt åben, så man kan se, hvor olien løber, når ventilen begrænser trykket',
    ],
    stykliste: 'Snittet af patronen i databladet (bøsning, fjeder, kegle med dæmpestempel, stilleanordning og prægning) og målskitserne af huset og patronen',
  },
  dele: [
    { navn: 'Hus til gevindtilslutning', label: 'dbd_hus' },
    { navn: 'Typeskilt', label: 'dbd_hus' },
    { navn: 'Bøsning', label: 'dbd_boesning' },
    { navn: 'O-ringe', label: 'dbd_boesning' },
    { navn: 'Fjeder', label: 'dbd_fjeder' },
    { navn: 'Kegle med dæmpestempel', label: 'dbd_kegle' },
    { navn: 'Sædeindsats', label: 'dbd_saede' },
    { navn: 'Næse med prægning (slagbegrænsning)', label: 'dbd_saede' },
    { navn: 'Stilleanordning (stilleskrue, låsemøtrik og beskyttelseshætte)', label: 'dbd_stil' },
    { navn: 'Prop i den ekstra P-port', label: 'dbd_prop' },
  ],
  labels: [
    { id: 'dbd_hus', lag: 'dele', navn: 'Ventilhus', def: 'Huset med P-port og T-port, som rørene skrues i. Patronen med alle de bevægelige dele er skruet ind fra enden, så den kan skiftes uden at tage rørene af. Huset boltes fast gennem de fire gennemgående huller.' },
    { id: 'dbd_boesning', lag: 'dele', navn: 'Bøsning', def: 'Patronens hus. Den holder sædet, keglen og fjederen og tætner mod ventilhuset med O-ringe. Gennem huller i den løber olien ud til T-porten, når ventilen åbner.' },
    { id: 'dbd_saede', lag: 'dele', navn: 'Sæde', def: 'Keglen lukker mod sædet. Trykket i P virker på keglens areal i sædet og skubber den mod fjederen. En prægning begrænser, hvor langt keglen kan løfte sig.' },
    { id: 'dbd_kegle', lag: 'dele', navn: 'Kegle med dæmpestempel', def: 'Keglen åbner, når trykket i P gange arealet i sædet bliver større end fjederkraften. Dæmpestemplet glider i en snæver boring og dæmper bevægelsen, så ventilen ikke klaprer og giver trykstød.' },
    { id: 'dbd_fjeder', lag: 'dele', navn: 'Fjeder', def: 'Fjederen trykker keglen mod sædet. Hvor hårdt den er spændt, bestemmer det tryk, ventilen åbner ved. Der findes en fjeder til hvert trykområde.' },
    { id: 'dbd_stil', lag: 'dele', navn: 'Stilleskrue og hætte', def: 'Med stilleskruen spændes fjederen, og dermed stilles åbningstrykket. Låsemøtrikken holder indstillingen, og hætten beskytter mod, at nogen ændrer den ved et uheld.' },
    { id: 'dbd_prop', lag: 'dele', navn: 'Ekstra P-port', def: 'En ekstra port til P i husets ende, fx til et manometer, så man kan måle det tryk, ventilen holder. Den er lukket med en prop, når den ikke bruges, og findes ikke til den højeste trykklasse.' },
    { id: 'trykbegr', lag: 'tryk', begreb: 'trykbegr' },
    { id: 'dbd_varme', lag: 'tryk', navn: 'Tryktab bliver til varme', def: 'Når ventilen åbner, løber olien fra det høje tryk i P til tank gennem den smalle spalte ved keglen. Hele trykfaldet bliver til varme i olien. Står ventilen og blæser af i lang tid, bliver olien varm, og det er spildt energi.' },
  ],
  byg(T): Model {
    // Modellen bygges med patronen langs x, T-porten mod +z og snittet i planet y = 0 (den øverste halvdel er væk).
    // Bagefter drejes det hele om x, så snitfladen vender frem mod beskueren som på en snittegning: P-porten øverst,
    // T-porten nederst. Snitplanet står derfor i verden som z = 0 med forsiden skåret væk.
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 110; // 1 enhed = 110 mm
    const rod = new T.Group();
    const gruppe = new T.Group();
    rod.add(gruppe);
    gruppe.rotation.x = Math.PI / 2; // (x, y, z) → (x, −z, y)

    // Huset: kun den nederste halvdel er bygget, så det skal ikke skæres
    const husMat = m.hus.clone();
    husMat.clippingPlanes = [];
    gruppe.add(husHalvdel(T, mm, husMat));
    // Plane flader om portene (ØD1) og typeskiltet på undersiden
    const plan = m.alu; // de plandrejede flader er blanke
    for (const [x, s] of [[X_T, 1], [X_P, -1]] as const) {
      const f = new T.Mesh(new T.RingGeometry(mm(R_PORT), mm(D1 / 2), 48, 1, Math.PI, Math.PI), plan);
      f.position.set(mm(x), 0, mm(s * (B2 / 2 + 0.05)));
      if (s < 0) f.rotation.y = Math.PI;
      gruppe.add(f);
    }
    const skilt = new T.Mesh(new T.BoxGeometry(mm(37), mm(0.6), mm(62)), m.alu);
    skilt.position.set(mm(52.5), -mm(H2 / 2 + 0.3), 0);
    gruppe.add(skilt);

    // Patronen: a har patronens akse langs lokal z (verdens x); lokal x = verdens −z, lokal y = verdens y, så snittet
    // (y > 0 væk) er kilen [0, π] i det lokale xy-plan
    const a = new T.Group();
    a.rotation.y = Math.PI / 2;
    gruppe.add(a);
    const FOR: Kile = [0, Math.PI];
    const dr = (pkt: [number, number][], mat: THREE.Material) => drej(T, pkt.map(([r, z]) => [mm(r), mm(z)] as [number, number]), mat, { segmenter: 72 });

    // Bøsning (1): sekskant SW1 mod husets endeflade, gevind M35, Ø32 med O-ring og fjederkammeret indeni
    const bøsning = new T.Group();
    // Patronens faste dele er mørkere stål (lejeSnit), keglen lyst stål, så den bevægelige del kan ses i snittet
    bøsning.add(sekskant(T, mm(SW1 / Math.sqrt(3)), mm(-21), mm(-1), m.lejeSnit, mm(13.5)));
    bøsning.add(dr([
      [R_KAMMER, -1], [R_KAMMER, BØSNING_SLUT], [15.9, BØSNING_SLUT], [15.9, 33.6], [14.6, 33.6], [14.6, 31.4],
      [15.9, 31.4], [15.9, L27], [16.6, L27], [16.6, 18], [17.4, 18], [17.4, 0], [19, 0], [19, -1],
    ], m.lejeSnit));
    // Sædeindsats med sædet: indløbene fra P er vist som en skrå spalte mellem indsatsen og næsen
    const indsats = dr([
      [3.0, INDSATS], [15.9, INDSATS], [15.9, 48.8], [15.0, 48.8], [15.0, 50.6], [15.9, 50.6], [15.9, 51.5],
      [10.8, 51.5], [4.6, 43.9], [3.0, 43.4],
    ], m.lejeSnit);
    // Næsen med dæmpeboringen og prægningen (6), der begrænser keglens slag
    const næse = dr([
      [3.3, 45.2], [9.1, 52.3], [6.7, 53.6], [6.7, 65.4], [6.0, 66], [2.7, 66], [2.7, 60.8], [3.3, 60.2],
    ], m.lejeSnit);
    // Kegle med dæmpestempel (3): fjedertallerken, kuglehoved mod sædet, stang og dæmpestempel i næsen
    const kegle = dr([
      [0.01, 29], [6.5, 29], [6.5, 34], [4.0, 35], [3.0, 36.6], [3.6, 38.2], [3.7, 39.8], [3.5, 41.0], [3.0, 42.0],
      [2.4, 43.0], [2.4, 54], [3.2, 54], [3.2, 58], [2.4, 58], [2.4, 60.5], [0.01, 60.5],
    ].map(([r, z]) => [r, z - LØFT] as [number, number]), m.staalSnit);
    // Fjeder (2) fra stilleskruens tallerken til keglens tallerken
    const fjBund = 0.8 + FJ_TRÅD;
    const fjTop = 29 - LØFT - FJ_TRÅD;
    const fj = fjeder(T, mm(FJ_R), mm(FJ_TRÅD), mm(fjBund), mm(fjTop), 5, m.fjeder, FOR);
    // Stilleanordning S (5): bøsning med O-ring, stilleskrue med sekskanthul og tallerken, låsemøtrik og hætte
    const stil = new T.Group();
    stil.add(dr([[6.2, -35.7], [15.8, -35.7], [15.8, -21.2], [13.4, -21.2], [13.4, -2.7], [6.2, -2.7]], m.lejeSnit));
    stil.add(dr([
      [3, -61.8], [6.2, -61.8], [6.2, -2.7], [10, -2.7], [10, 0.8], [6, 0.8], [6, 8.7], [0.01, 8.7], [0.01, -56], [3, -56],
    ], m.staalSnit));
    stil.add(sekskant(T, mm(SW2 / Math.sqrt(3)), mm(-42), mm(-35.7), m.staalSnit, mm(6.2)));
    stil.add(dr([
      [0.01, -L17], [8, -L17 + 0.6], [14, -L17 + 3.5], [17.5, -L17 + 9], [D11 / 2, -L17 + 16], [D11 / 2, -21.5],
      [15.9, -21.5], [15.9, -24], [16.5, -24], [16.5, -L17 + 16], [15.2, -L17 + 10.5], [12, -L17 + 6.5], [7, -L17 + 4],
      [0.01, -L17 + 3.5],
    ], m.foring));
    // O-ringe: bøsningen og sædeindsatsen mod husets boring, stilleanordningen mod bøsningen
    const ringe = new T.Group();
    ringe.add(oring(T, mm(15.2), mm(1.1), mm(32.5), m.gummi, FOR), oring(T, mm(15.4), mm(0.85), mm(49.7), m.gummi, FOR), oring(T, mm(13.2), mm(0.9), mm(-12), m.gummi, FOR));
    // Proppen i den ekstra P-port i husets ende, med sekskanthul
    const prop = dr([[4.2, L1 + L2], [13, L1 + L2], [13, L1], [R_PORT, L1], [R_PORT, L1 - T2 + 1], [0.01, L1 - T2 + 1], [0.01, L1 + 1], [4.2, L1 + 1]], m.staalSnit);
    a.add(bøsning, indsats, næse, kegle, fj, stil, ringe, prop);

    // Olien: fra P-porten på bagsiden ind i den aksiale boring, frem om næsen, ind gennem indløbene til sædet og forbi
    // keglen ind i fjederkammeret; derfra ud gennem bøsningen til T-kanalen og T-porten på forsiden. Båndene ligger
    // lige under snitfladen, inde i kanalerne.
    const ind: [number, number][] = [[X_P, -54], [X_P, -B2 / 2], [X_P, -12], [66, -8], [58, -8], [53, -8.4], [48.2, -6.8], [44.8, -4.2], [42.6, -2.7], [41, -3.9], [39.5, -5.5], [38.6, -7]];
    const ud: [number, number][] = [[38.4, 6.8], [39, 12.5], [40.5, 15.5], [L29, 20], [X_T, B2 / 2 - T2], [X_T, B2 / 2], [X_T, 54]];
    const vej = (pkt: [number, number][], y: number) => pkt.map(([x, z]) => [mm(x), -mm(y), mm(z)] as [number, number, number]);
    const tryk = strømbånd(T, [vej(ind, 1.2), vej(ind, 3.2)], { start: TRYKFARVER.høj, slut: TRYKFARVER.lav, midtVed: 0.82, radius: mm(1.4), fart: 0.22, antal: 26, opacitet: 0.85 });
    const tank = strømbånd(T, [vej(ud, 1.2), vej(ud, 3.6)], { start: TRYKFARVER.lav, radius: mm(1.6), fart: 0.22, antal: 22, opacitet: 0.85 });
    gruppe.add(tryk.gruppe, tank.gruppe);

    rod.updateMatrixWorld(true);
    /** Punkt i byggekoordinaterne (mm), regnet om til verden. */
    const p = (x: number, y: number, z: number) => gruppe.localToWorld(new T.Vector3(mm(x), mm(y), mm(z)));
    const retning = (x: number, y: number, z: number) => new T.Vector3(x, y, z).applyQuaternion(gruppe.quaternion);
    const fjMidt = fjBund + (fjTop - fjBund) * 0.5; // her krydser tråden snitfladen (kilens kant ved lokal x > 0)
    return {
      gruppe: rod,
      ankre: {
        dbd_hus: p(84, 0, -24),
        dbd_boesning: p(12, 0, 14.5),
        dbd_saede: p(46.5, 0, 12),
        dbd_kegle: p(40, 0, -1.5),
        dbd_fjeder: p(fjMidt, 0, -FJ_R),
        dbd_stil: p(-45, 0, 17.8),
        dbd_prop: p(L1 + 2, 0, 9),
        trykbegr: p(43.5, 0, -3.4),
        dbd_varme: p(X_T, -2, 30),
      },
      lagObjekter: { tryk: [tryk.gruppe, tank.gruppe] },
      kamera: { position: [-0.15, 0.55, 2.35], mål: [0.17, 0, -0.12] },
      opdater(t) {
        tryk.opdater(t);
        tank.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        P: { punkt: p(X_P, 0, -B2 / 2), retning: retning(0, 0, -1), dn: DN },
        T: { punkt: p(X_T, 0, B2 / 2), retning: retning(0, 0, 1), dn: DN },
      },
    };
  },
};

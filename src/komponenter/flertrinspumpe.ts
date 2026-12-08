// Lodret flertrinspumpe Grundfos CR 10-3 med DIN-flanger, tegnet efter Grundfos' datablad "CR, CRI, CRN, 50 Hz IEC"
// (05.2026): målskitsen og måltabellen for CR 10 (s. 45) og snittegningen med materialelisten for CR 1s til CR 20
// (s. 11). Trinhøjden er regnet ud af måltabellen. Kamrenes, kappens og løbehjulenes mål står ikke i databladet og er
// tegnet efter snittegningens forhold; det står i kilde.antaget.
// Pumpens akse er lodret (y). y = 0 er fodens underside; indløbet vender mod −x og udløbet mod +x. Forsiden (z > 0)
// er skåret væk; motoren er vist hel.
import type * as THREE from 'three';
import { drej, fjeder, materialer, oring, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (CR 10-3, DIN-flange). Mål i mm.
const B1 = 377; // fodens underside → motorflangen (B1)
const B2 = 658 - B1; // motorens højde over flangen (B1 + B2 = 658)
const D1 = 178; // motorens diameter (D1)
const D2 = 110; // aksen → klemkassens yderside (D2)
const PORT_Y = 80; // indløbets og udløbets akse over fodens underside
const FLANGE_X = 280 / 2; // flangefladerne (280 mellem flangerne)
const FLANGE_R = 150 / 2; // flangens ydre diameter (DN 40, PN 16-25)
const HULKREDS = 110; // flangens hulkreds
const FLANGEHUL = 18; // flangens huller (18 × 20,2 langhuller, tegnet runde)
const DN = 40;
const FOD_L = 178; // foden langs strømmen
const FOD_B = 256; // foden på tværs
const FODHUL_L = 130; // hullerne langs strømmen
const FODHUL_B = 215; // og på tværs
const FODHUL = 13.5;
const FOD_H = 20; // fodens tykkelse ved hullerne
const TRIN = 483 - 453; // trinhøjden: B1 for CR 10-6 minus CR 10-5, der har samme motor
const ANTAL_TRIN = 3; // CR 10-3

// Antaget (efter målskitsens og snittegningens forhold)
const R_PORT = DN / 2;
const Y_TOP = 125; // fodens overside, hvor kappen står
const Y_LOMME = 113; // bunden af lommen i foden, som det nederste kammer står i
const R_KAM = 66; // kamrenes yderside
const R_KAPPE = 76; // kappens yderside
const R_KAPPE_I = 74.5; // og inderside
const R_HJUL = 47; // løbehjulets yderradius (anslået ud fra løftehøjden pr. trin)
const R_ØJE = 20;
const R_AKSEL = 8;
const R_NAV = 12;
const STAG = 84; // stagboltene står i (±STAG, ±STAG)
const HOVED = 106; // pumpehovedets halve bredde
const Y_STAK = Y_LOMME; // det første trins bund
const Y_STAK_TOP = Y_STAK + ANTAL_TRIN * TRIN;
const Y_H0 = Y_STAK_TOP + 8; // pumpehovedets underside (spalte over kamrene)
const Y_H1 = Y_H0 + 28; // pumpehovedets flange, top
const Y_KOBLING = 326; // pumpeakslens top og motorakslens bund

export const flertrinspumpe: Komponent = {
  id: 'flertrinspumpe',
  titel: 'Flertrinspumpe',
  beskrivelse: 'Lodret flertrinspumpe skåret op: løbehjulene sidder over hinanden på én aksel, hvert i sit kammer. Vandet går op gennem trinene og ned gennem spalten ved kappen til udløbet, der sidder på linje med indløbet.',
  fag: 'Centrifugalpumper',
  kilde: {
    titel: 'CR, CRI, CRN – Vertical multistage centrifugal pumps, 50 Hz IEC (data booklet)',
    udgiver: 'Grundfos',
    udgave: '2026-05',
    url: 'https://api.grundfos.com/literature/Grundfosliterature-6014742.pdf',
    model: 'CR 10-3 med DIN-flanger og standardmotor',
    maal: [
      'Højden fra fodens underside til motorflangen og motorens højde over flangen (B1 og B2 for CR 10-3)',
      'Motorens diameter og klemkassens afstand fra aksen (D1 og D2)',
      'Afstanden mellem flangerne og flangernes ydre diameter, hulkreds og huller (DIN-flange DN 40)',
      'Indløbets og udløbets højde over fodens underside',
      'Fodens længde og bredde, hullernes afstande og størrelse og fodens tykkelse',
      'Trinhøjden, regnet som forskellen i B1 mellem CR 10-5 og CR 10-6, der har samme motor',
      'Delenes opbygning og materialer fra snittegningen og materialelisten',
    ],
    antaget: [
      'Fodens overside, pumpehovedets og motorstolens højder og form er tegnet efter målskitsens forhold og tilpasset en pumpe med tre trin',
      'Kamrenes, kappens og akslens diametre og løbehjulets form er tegnet efter snittegningens forhold; løbehjulets ydre diameter er anslået ud fra løftehøjden pr. trin',
      'Ledeskovlene i kamrene er vist som seks krumme skovle og løbehjulet med syv skovle',
      'Kanalerne i foden er vist med flad bagvæg; i pumpen er kanalerne runde og støbte',
      'Bundlejet er vist i en holder med to eger i indløbet, og mellemvæggene i kamrene bæres af ledeskovlene, der ligger uden for snittet',
      'Klemkassens højde og placering er tegnet efter målskitsen; motoren er vist udefra',
    ],
    stykliste: 'Snittegningen og materialelisten for CR 1s til CR 20 (afsnittet Construction)',
  },
  dele: [
    { navn: 'Pumpehoved', label: 'fr_hoved' },
    { navn: 'Aksel', label: 'fr_aksel' },
    { navn: 'Løbehjul', label: 'fr_hjul' },
    { navn: 'Kammer', label: 'fr_kammer' },
    { navn: 'Kappe', label: 'fr_kappe' },
    { navn: 'O-ring for kappen', label: 'fr_oring' },
    { navn: 'Fod', label: 'fr_fod' },
    { navn: 'Halsring', label: 'fr_halsring' },
    { navn: 'Akseltætning', label: 'fr_taet' },
    { navn: 'Bundleje', label: 'fr_leje' },
    { navn: 'Stagbolte', label: 'fr_stag' },
  ],
  labels: [
    { id: 'fr_fod', lag: 'dele', gruppe: 'Hus', navn: 'Fod', def: 'Foden er støbt i jern og rummer både indløbet og udløbet. Indløbet fører vandet ind under kamrene og op i det første løbehjul; udløbet tager vandet fra spalten ved kappen. Foden boltes fast til fundamentet.' },
    { id: 'fr_flange', lag: 'dele', gruppe: 'Hus', navn: 'Flanger på linje', def: 'Indløb og udløb sidder over for hinanden i samme højde (in-line). Pumpen kan derfor sættes direkte ind i et lige rør ligesom en ventil, og der skal ikke bruges rørbøjninger.' },
    { id: 'fr_kappe', lag: 'dele', gruppe: 'Hus', navn: 'Kappe', def: 'Et tyndt rør af rustfrit stål uden om kamrene. Det holder trykket, og spalten mellem kappen og kamrene er vejen ned til udløbet.' },
    { id: 'fr_stag', lag: 'dele', gruppe: 'Hus', navn: 'Stagbolte', def: 'Fire lange bolte spænder pumpehovedet, kappen og kammerstakken fast mod foden. Når møtrikkerne løsnes, kan pumpehovedet med motoren løftes af, og derefter kappen og kammerstakken med løbehjulene.' },
    { id: 'fr_oring', lag: 'dele', gruppe: 'Hus', navn: 'O-ringe', def: 'En O-ring i hver ende af kappen tætner mod foden og pumpehovedet. De er af EPDM eller FKM, valgt efter væsken og temperaturen.' },
    { id: 'fr_hoved', lag: 'dele', gruppe: 'Hus', navn: 'Pumpehoved', def: 'Pumpehovedet af støbejern lukker toppen, holder akseltætningen og bærer motoren gennem motorstolen. Under det vender vandet og løber ud i spalten ved kappen.' },
    { id: 'fr_spaed', lag: 'dele', gruppe: 'Hus', navn: 'Spædeskrue', def: 'Pumpen er ikke selvansugende. Før start fyldes den med væske gennem skruen i pumpehovedet, og luften lukkes ud samme sted. Kører pumpen tør, ødelægges akseltætningen og bundlejet.' },
    { id: 'fr_hjul', lag: 'dele', gruppe: 'Trin', navn: 'Løbehjul', def: 'Løbehjulene er af rustfrit stål og sidder over hinanden på akslen. Hvert hjul suger i øjet ved akslen og slynger vandet ud mod kammerets væg, så det får tryk og fart.' },
    { id: 'fr_kammer', lag: 'dele', gruppe: 'Trin', navn: 'Kammer', def: 'Hvert kammer har ledeskovle, der tager vandet fra løbehjulets yderkant og fører det ind mod midten igen, til øjet på det næste løbehjul. Undervejs omsættes farten til tryk.' },
    { id: 'fr_halsring', lag: 'dele', gruppe: 'Trin', navn: 'Halsring', def: 'En ring af PTFE i kammeret om løbehjulets øje. Spalten skal være lille, så vandet ikke løber tilbage fra hjulets trykside til øjet. Er ringene slidte, falder løftehøjden.' },
    { id: 'fr_aksel', lag: 'dele', gruppe: 'Trin', navn: 'Aksel', def: 'Akslen af rustfrit stål går fra bundlejet op gennem alle løbehjulene og akseltætningen til koblingen.' },
    { id: 'fr_leje', lag: 'dele', gruppe: 'Trin', navn: 'Bundleje', def: 'En lejering af siliciumkarbid i bunden styrer akslen sideværts. Den smøres af den væske, der pumpes, og må derfor ikke køre tør.' },
    { id: 'fr_taet', lag: 'dele', gruppe: 'Trin', navn: 'Akseltætning', def: 'En patrontætning, hvor glideringene af siliciumkarbid, fjederen og pakningerne sidder samlet og skiftes som én enhed. Den tætter, hvor akslen går ud gennem pumpehovedet.' },
    { id: 'fr_stol', lag: 'dele', gruppe: 'Motor', navn: 'Motorstol', def: 'Motorstolen bærer motoren over pumpehovedet. Gennem åbningerne kan man se og komme til koblingen.' },
    { id: 'fr_kobling', lag: 'dele', gruppe: 'Motor', navn: 'Kobling', def: 'En delt kobling forbinder pumpens aksel med motorens. Pumpen har ingen egne kuglelejer: motorens lejer bærer den aksiale kraft fra løbehjulene.' },
    { id: 'fr_motor', lag: 'dele', gruppe: 'Motor', navn: 'Motor', def: 'En standardmotor med flange sidder lodret over pumpen. Jo flere trin, jo større løftehøjde, og jo større motor skal der til ved samme flow.' },
    { id: 'fr_klemkasse', lag: 'dele', gruppe: 'Motor', navn: 'Klemkasse', def: 'Her tilsluttes forsyningskablet. Omdrejningsretningen tjekkes ved første start: kører pumpen baglæns, giver den kun en lille del af løftehøjden.' },
    { id: 'flow', lag: 'tryk', begreb: 'flow' },
    { id: 'loftehojde', lag: 'tryk', begreb: 'loftehojde' },
    { id: 'seriepar', lag: 'tryk', begreb: 'seriepar' },
    { id: 'fr_trin', lag: 'tryk', navn: 'Trin i serie', def: 'Et løbehjul med sit kammer er et trin. Vandet går gennem trinene efter hinanden, så flowet er det samme i dem alle, og løftehøjderne lægges sammen. Antallet af trin står efter bindestregen i typebetegnelsen.' },
    { id: 'fr_retur', lag: 'tryk', navn: 'Vejen ned gennem kappen', def: 'Efter det sidste trin løber vandet ud over kamrenes top og ned i spalten mellem kamrene og kappen til udløbet i foden. Derfor kan indløb og udløb sidde på linje.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 300; // 1 enhed = 300 mm
    const FOR: Kile = [Math.PI, 2 * Math.PI]; // med lodret akse: fjerner z > 0
    const FOR_X: Kile = [Math.PI / 2, (3 * Math.PI) / 2]; // med vandret akse langs x: fjerner z > 0
    const gruppe = new T.Group();
    const lod = new T.Group();
    lod.rotation.x = -Math.PI / 2; // lokal z → verdens y; lokal y → verdens −z
    gruppe.add(lod);
    const dr = (pkt: [number, number][], mat: THREE.Material, kile: Kile | null = FOR) =>
      drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, kile ? { kile } : {});
    const form = (pkt: [number, number][]) => {
      const s = new T.Shape();
      pkt.forEach(([a, b], i) => (i ? s.lineTo(mm(a), mm(b)) : s.moveTo(mm(a), mm(b))));
      s.closePath();
      return s;
    };
    const rundRek = (a: number, b: number, rk: number) => {
      const s = new T.Shape();
      s.moveTo(mm(-a + rk), mm(-b));
      s.lineTo(mm(a - rk), mm(-b));
      s.absarc(mm(a - rk), mm(-b + rk), mm(rk), -Math.PI / 2, 0, false);
      s.lineTo(mm(a), mm(b - rk));
      s.absarc(mm(a - rk), mm(b - rk), mm(rk), 0, Math.PI / 2, false);
      s.lineTo(mm(-a + rk), mm(b));
      s.absarc(mm(-a + rk), mm(b - rk), mm(rk), Math.PI / 2, Math.PI, false);
      s.lineTo(mm(-a), mm(-b + rk));
      s.absarc(mm(-a + rk), mm(-b + rk), mm(rk), Math.PI, 1.5 * Math.PI, false);
      return s;
    };
    const hul = (x: number, y: number, r: number) => new T.Path().absarc(mm(x), mm(y), mm(r), 0, 2 * Math.PI, true);
    // Plade i xy-planet (set forfra), ekstruderet langs z fra z0 til z1
    const sidePlade = (f: THREE.Shape, z0: number, z1: number, mat: THREE.Material = m.hus) => {
      const g = new T.ExtrudeGeometry(f, { depth: mm(z1 - z0), bevelEnabled: false, curveSegments: 16 });
      g.translate(0, 0, mm(z0));
      return new T.Mesh(g, mat);
    };
    // Plade i xz-planet (set fra oven), ekstruderet nedad fra yTop til yBund; formens anden akse er verdens z
    const planPlade = (f: THREE.Shape, yBund: number, yTop: number, mat: THREE.Material) => {
      const mesh = new T.Mesh(new T.ExtrudeGeometry(f, { depth: mm(yTop - yBund), bevelEnabled: false, curveSegments: 24 }), mat);
      mesh.rotation.x = Math.PI / 2; // formens y → verdens z; ekstrudering → verdens −y
      mesh.position.y = mm(yTop);
      return mesh;
    };
    // Krum skovl set fra oven mellem radius r1 og r2: vinklen går fra v1 til v2 (mod uret set fra oven), tykkelse t
    const skovl = (r1: number, r2: number, v: (s: number) => number, t: number, y0: number, y1: number, mat: THREE.Material) => {
      const n = 16;
      const f = new T.Shape();
      const pkt = (i: number, side: number): [number, number] => {
        const s = i / n;
        const r = r1 + (r2 - r1) * s;
        const φ = v(s) + (side * t) / 2 / r;
        return [mm(r * Math.cos(φ)), mm(r * Math.sin(φ))];
      };
      for (let i = 0; i <= n; i++) {
        const [a, b] = pkt(i, 1);
        if (i === 0) f.moveTo(a, b);
        else f.lineTo(a, b);
      }
      for (let i = n; i >= 0; i--) f.lineTo(...pkt(i, -1));
      const mesh = new T.Mesh(new T.ExtrudeGeometry(f, { depth: mm(y1 - y0), bevelEnabled: false }), mat);
      mesh.rotation.x = -Math.PI / 2; // formens (a, b) → verdens (a, ·, −b), så vinklen regnes mod uret set fra oven
      mesh.position.y = mm(y0);
      return mesh;
    };

    // Foden: set forfra består snittet af tre stykker gods mellem kanalerne. Indløbet går ind fra venstre, bunden
    // stiger op under akslen, og vandet går op gennem stigeren til lommen, som det nederste kammer står i. Udløbet
    // tager vandet fra spalten ved kappen (højre side) ned til kanalen mod højre. Bag kanalerne lukker en plade.
    const rampe: [number, number][] = [];
    for (let i = 1; i <= 10; i++) {
      const x = 22 - (62 * i) / 10;
      const u = (x + 40) / 62;
      rampe.push([x, 60 + (40 * (1 - Math.cos(Math.PI * u))) / 2]);
    }
    const venstre = form([[-89, 100], [-22, 100], [-22, Y_LOMME], [-67, Y_LOMME], [-67, Y_TOP], [-96, Y_TOP], [-96, 115], [-89, 108]]);
    const midt = form([[-89, 20], [89, 20], [89, 60], [32, 60], [32, 100], [66, 100], [66, Y_LOMME], [22, Y_LOMME], [22, 100], ...rampe, [-89, 60]]);
    const højre = form([[R_KAPPE_I, 100], [89, 100], [89, 108], [96, 115], [96, Y_TOP], [R_KAPPE_I, Y_TOP]]);
    const omrids = form([[-89, 20], [89, 20], [89, 108], [96, 115], [96, Y_TOP], [-96, Y_TOP], [-96, 115], [-89, 108]]);
    // Kanalerne samlet (alt det, der ikke er gods i snittet): deres bagvæg er mørkere, ellers lyser den op præcis som
    // snitfladen, og kanalerne kan ikke ses
    const kanaler = form([
      [-89, 60], [-40, 60], ...[...rampe].reverse().slice(1), [22, 100], [22, Y_LOMME], [66, Y_LOMME], [66, 100], [32, 100], [32, 60],
      [89, 60], [89, 100], [R_KAPPE_I, 100], [R_KAPPE_I, Y_TOP], [-67, Y_TOP], [-67, Y_LOMME], [-22, Y_LOMME], [-22, 100], [-89, 100],
    ]);
    const inde = m.hus.clone();
    inde.color.setHex(0x7d838c);
    const fod = new T.Group();
    for (const f of [venstre, midt, højre]) fod.add(sidePlade(f, -22, 6));
    fod.add(sidePlade(kanaler, -22, -20, inde));
    fod.add(sidePlade(omrids, -80, -22));
    // Fodpladen med de fire huller
    const fodplade = rundRek(FOD_L / 2, FOD_B / 2, 14);
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) fodplade.holes.push(hul((a * FODHUL_L) / 2, (b * FODHUL_B) / 2, FODHUL / 2));
    fod.add(planPlade(fodplade, 0, FOD_H, m.hus));
    // Klodser til stagboltene
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const klods = new T.Mesh(new T.CylinderGeometry(mm(12), mm(12), mm(Y_TOP - 95), 32), m.hus);
      klods.position.set(mm(a * STAG), mm((Y_TOP + 95) / 2), mm(b * STAG));
      fod.add(klods);
    }
    // Studsene ud til flangerne (drejet om x) og flangerne med fire huller
    const vandret = new T.Group();
    vandret.rotation.y = Math.PI / 2; // lokal z → verdens x; lokal x → verdens −z
    vandret.position.y = mm(PORT_Y);
    for (const s of [-1, 1]) {
      vandret.add(drej(T, ([[R_PORT, s * 86], [33, s * 86], [33, s * (FLANGE_X - 16)], [R_PORT, s * (FLANGE_X - 16)]] as [number, number][]).map(([r, x]) => [mm(r), mm(x)] as [number, number]), m.hus, { kile: FOR_X }));
      const fl = new T.Shape().absarc(0, 0, mm(FLANGE_R), 0, 2 * Math.PI, false);
      fl.holes.push(hul(0, 0, R_PORT));
      for (let i = 0; i < 4; i++) {
        const v = Math.PI / 4 + (i * Math.PI) / 2;
        fl.holes.push(hul((HULKREDS / 2) * Math.cos(v), (HULKREDS / 2) * Math.sin(v), FLANGEHUL / 2));
      }
      const flange = new T.Mesh(new T.ExtrudeGeometry(fl, { depth: mm(18), bevelEnabled: false, curveSegments: 32 }), m.hus);
      flange.rotation.y = Math.PI / 2; // formens x → verdens −z, ekstrudering → verdens +x
      flange.position.set(mm(s < 0 ? -FLANGE_X : FLANGE_X - 18), mm(PORT_Y), 0);
      fod.add(flange);
    }
    gruppe.add(fod, vandret);

    // Bundlejet: en holder med to eger i stigeren og en lejering om akslens ende
    lod.add(dr([[10.2, 100], [14, 100], [14, 110], [10.2, 110]], m.staalSnit));
    lod.add(dr([[R_AKSEL + 0.2, 101], [10.2, 101], [10.2, 109], [R_AKSEL + 0.2, 109]], m.kul));
    for (const v of [(5 * Math.PI) / 4, (7 * Math.PI) / 4]) {
      const ege = new T.Mesh(new T.BoxGeometry(mm(17), mm(6), mm(4)), m.staalSnit);
      ege.position.set(mm(22 * Math.cos(v)), mm(105), mm(22 * Math.sin(v)));
      ege.rotation.y = -v;
      gruppe.add(ege);
    }

    // Kammerstakken: hvert trin har en skillevæg med halsring, et løbehjul og (undtagen det øverste) en mellemvæg med
    // ledeskovle, der fører vandet ind til det næste øje. Skovlene drejer; skiverne er runde og står stille.
    const skovle = new T.Group();
    const ledeskovle = new T.Group();
    for (let k = 0; k < ANTAL_TRIN; k++) {
      const y0 = Y_STAK + k * TRIN;
      lod.add(dr([[26, y0], [R_KAM, y0], [R_KAM, y0 + TRIN], [R_KAM - 2, y0 + TRIN], [R_KAM - 2, y0 + 2], [26, y0 + 2]], m.staalSnit));
      lod.add(dr([[22.4, y0], [26, y0], [26, y0 + 3.5], [22.4, y0 + 3.5]], m.plast));
      lod.add(dr([[R_ØJE, y0 + 0.5], [22, y0 + 0.5], [22, y0 + 5], [R_HJUL, y0 + 5], [R_HJUL, y0 + 6.5], [R_ØJE, y0 + 6.5]], m.roterende));
      lod.add(dr([[R_AKSEL + 0.2, y0 + 5], [R_NAV, y0 + 5], [R_NAV, y0 + 12.5], [R_HJUL, y0 + 12.5], [R_HJUL, y0 + 14], [R_NAV, y0 + 14], [R_NAV, y0 + 16.5], [R_AKSEL + 0.2, y0 + 16.5]], m.roterende));
      for (let i = 0; i < 7; i++) {
        const v0 = (i * 2 * Math.PI) / 7;
        skovle.add(skovl(23, R_HJUL - 1, (s) => v0 - 1.1 * s, 2, y0 + 6.5, y0 + 12.5, m.roterende)); // bagudkrummede
      }
      if (k < ANTAL_TRIN - 1) {
        lod.add(dr([[14, y0 + 17], [57, y0 + 17], [57, y0 + 19], [14, y0 + 19]], m.staalSnit));
        lod.add(dr([[R_AKSEL + 0.2, y0 + 16.5], [11, y0 + 16.5], [11, y0 + TRIN + 5], [R_AKSEL + 0.2, y0 + TRIN + 5]], m.staalSnit));
        // Seks ledeskovle; snittet går mellem dem. Vinklen set fra oven er minus verdens vinkel fra +x mod +z.
        for (let i = 0; i < 6; i++) {
          const midtV = -((3 * Math.PI) / 2 + (i * Math.PI) / 3);
          const spænd = (24 * Math.PI) / 180;
          ledeskovle.add(skovl(28, 55, (s) => midtV - spænd / 2 + spænd * (1 - s * s), 2, y0 + 19, y0 + TRIN, m.staalSnit));
        }
      } else {
        lod.add(dr([[R_AKSEL + 0.2, y0 + 16.5], [R_NAV, y0 + 16.5], [R_NAV, y0 + 22], [R_AKSEL + 0.2, y0 + 22]], m.staalSnit)); // møtrik
      }
    }
    gruppe.add(skovle, ledeskovle);
    // Akslen med en møtrik i bunden under lejet
    lod.add(dr([[0.01, 94], [R_AKSEL, 94], [R_AKSEL, Y_KOBLING], [0.01, Y_KOBLING]], m.staalSnit));
    lod.add(dr([[0.01, 93], [11, 93], [11, 99.5], [0.01, 99.5]], m.staalSnit));

    // Kappen med en O-ring i hver ende, og de fire stagbolte med møtrikker
    lod.add(dr([[R_KAPPE_I, Y_TOP], [R_KAPPE, Y_TOP], [R_KAPPE, Y_H0], [R_KAPPE_I, Y_H0]], m.staalSnit));
    lod.add(oring(T, mm(77.8), mm(1.8), mm(Y_TOP + 1.8), m.gummi, FOR));
    lod.add(oring(T, mm(77.8), mm(1.8), mm(Y_H0 - 1.8), m.gummi, FOR));
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const bolt = new T.Mesh(new T.CylinderGeometry(mm(5), mm(5), mm(Y_H1 + 10 - 100), 24), m.staalSnit);
      bolt.position.set(mm(a * STAG), mm((Y_H1 + 10 + 100) / 2), mm(b * STAG));
      const møtrik = new T.Mesh(new T.CylinderGeometry(mm(9), mm(9), mm(8), 6), m.staalSnit);
      møtrik.position.set(mm(a * STAG), mm(Y_H1 + 4), mm(b * STAG));
      gruppe.add(bolt, møtrik);
    }

    // Pumpehovedet: en firkantet flange over kappen og en kuppel, hvor akseltætningen sidder i toppen
    const hovedForm = rundRek(HOVED, HOVED, 24);
    hovedForm.holes.push(hul(0, 0, 70));
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) hovedForm.holes.push(hul(a * STAG, b * STAG, 6));
    gruppe.add(planPlade(hovedForm, Y_H0, Y_H1, m.hus));
    lod.add(dr([
      [70, Y_H1 - 4], [96, Y_H1 - 4], [96, Y_H1 + 4], [80, Y_H1 + 16], [52, Y_H1 + 28], [38, Y_H1 + 34], [38, Y_H1 + 46],
      [17, Y_H1 + 46], [17, Y_H1 + 26], [34, Y_H1 + 18], [58, Y_H1 + 8], [70, Y_H1],
    ], m.hus));
    // To skruer på skrå i kuplen: spædeskruen og en til manometer
    const skruer: THREE.Vector3[] = [];
    for (const s of [-1, 1]) {
      const g = new T.Group();
      g.position.set(mm(s * 66), mm(Y_H1 + 22), 0);
      g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(s, 1, 0).normalize());
      const boss = new T.Mesh(new T.CylinderGeometry(mm(10), mm(10), mm(16), 32), m.hus);
      boss.position.y = mm(4);
      const prop = new T.Mesh(new T.CylinderGeometry(mm(8), mm(8), mm(7), 6), m.staalSnit);
      prop.position.y = mm(15.5);
      g.add(boss, prop);
      gruppe.add(g);
      skruer.push(new T.Vector3(mm(s * (66 + 11)), mm(Y_H1 + 22 + 11), 0));
    }

    // Akseltætningen (patron): bøsning på akslen, stillestående og roterende glidering, fjeder, medbringer og dæksel
    lod.add(dr([[R_AKSEL + 0.2, Y_H1 + 22], [10, Y_H1 + 22], [10, Y_H1 + 56], [R_AKSEL + 0.2, Y_H1 + 56]], m.staalSnit));
    lod.add(dr([[10.5, Y_H1 + 28], [16.8, Y_H1 + 28], [16.8, Y_H1 + 33], [10.5, Y_H1 + 33]], m.kul));
    lod.add(dr([[10.3, Y_H1 + 33], [15.5, Y_H1 + 33], [15.5, Y_H1 + 38], [10.3, Y_H1 + 38]], m.kul));
    lod.add(fjeder(T, mm(13), mm(0.9), mm(Y_H1 + 39), mm(Y_H1 + 47), 4, m.fjeder, FOR));
    lod.add(dr([[10, Y_H1 + 47], [16, Y_H1 + 47], [16, Y_H1 + 50], [10, Y_H1 + 50]], m.staalSnit));
    lod.add(dr([[16.5, Y_H1 + 46], [30, Y_H1 + 46], [30, Y_H1 + 52], [16.5, Y_H1 + 52]], m.staalSnit));

    // Motorstolen: to ben fra kuplen op til ringen under motorflangen, og koblingen mellem akslerne
    for (const s of [-1, 1]) {
      const ben = new T.Mesh(new T.BoxGeometry(mm(12), mm(B1 - 12 - (Y_H1 + 22)), mm(32)), m.hus);
      ben.position.set(mm(s * 46), mm((B1 - 12 + Y_H1 + 22) / 2), 0);
      gruppe.add(ben);
    }
    lod.add(dr([[52, B1 - 12], [80, B1 - 12], [80, B1], [52, B1]], m.hus));
    lod.add(dr([[R_AKSEL + 0.2, Y_KOBLING - 20], [24, Y_KOBLING - 20], [24, Y_KOBLING + 20], [12.2, Y_KOBLING + 20], [12.2, Y_KOBLING], [R_AKSEL + 0.2, Y_KOBLING]], m.lejeSnit));
    lod.add(dr([[0.01, Y_KOBLING], [12, Y_KOBLING], [12, B1 + 5], [0.01, B1 + 5]], m.staalSnit));

    // Motoren, vist hel: flange, hus med ribber, ventilatorkappe og klemkassen på siden
    const motorMat = new T.MeshStandardMaterial({ color: 0x48505b, roughness: 0.55, metalness: 0.2 });
    const kappeMat = new T.MeshStandardMaterial({ color: 0x5f6773, roughness: 0.6, metalness: 0.15 });
    lod.add(dr([[0.01, B1], [82, B1], [82, B1 + 10], [0.01, B1 + 10]], motorMat, null));
    lod.add(dr([[0.01, B1 + 10], [78, B1 + 10], [78, B1 + 198], [0.01, B1 + 198]], motorMat, null));
    lod.add(dr([[0.01, B1 + 198], [86, B1 + 198], [86, B1 + B2 - 10], [78, B1 + B2 - 2], [64, B1 + B2], [0.01, B1 + B2]], kappeMat, null));
    for (let i = 0; i < 24; i++) {
      const v = (i * Math.PI) / 12;
      const ribbe = new T.Mesh(new T.BoxGeometry(mm(D1 / 2 - 77), mm(176), mm(3)), motorMat);
      ribbe.position.set(mm(((D1 / 2 + 77) / 2) * Math.cos(v)), mm(B1 + 102), mm(((D1 / 2 + 77) / 2) * Math.sin(v)));
      ribbe.rotation.y = -v;
      gruppe.add(ribbe);
    }
    const klemkasse = new T.Mesh(new T.BoxGeometry(mm(D2 - 72), mm(120), mm(90)), motorMat);
    klemkasse.position.set(mm(-(D2 + 72) / 2), mm(B1 + 103), 0);
    gruppe.add(klemkasse);
    for (const y of [B1 + 78, B1 + 118]) {
      const forskruning = new T.Mesh(new T.CylinderGeometry(mm(8), mm(8), mm(10), 6), kappeMat);
      forskruning.rotation.x = Math.PI / 2;
      forskruning.position.set(mm(-(D2 + 72) / 2), mm(y), mm(50));
      gruppe.add(forskruning);
    }

    // Vandet: ind fra venstre, op gennem stigeren, ud og ind gennem hvert trin, ud over kamrenes top, ned i spalten
    // ved kappen og ud til højre. To strømme, en i hver side af snittet; den venstre krydser over bag akslen.
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const gennemTrin = (s: number, z: number) => {
      const pk: number[][] = [];
      for (let k = 0; k < ANTAL_TRIN; k++) {
        const y0 = Y_STAK + k * TRIN;
        pk.push([s * 16, y0 + 3, z], [s * 19, y0 + 9, z], [s * 34, y0 + 9.5, z], [s * 47, y0 + 9.5, z], [s * 56, y0 + 11, z]);
        if (k < ANTAL_TRIN - 1) pk.push([s * 60.5, y0 + 16, z], [s * 60.5, y0 + 20, z], [s * 52, y0 + 24.5, z], [s * 36, y0 + 24.5, z], [s * 21, y0 + 26, z]);
      }
      return pk;
    };
    const højreStrøm = P([
      [-240, 74, -4], [-130, 74, -4], [-50, 73, -4], [-8, 88, -4], [10, 101, -4], [17.5, 108, -4],
      ...gennemTrin(1, -4),
      [60, Y_STAK_TOP - 13, -4], [60, Y_STAK_TOP - 4, -4], [66, Y_STAK_TOP + 4, -4], [70.2, Y_STAK_TOP - 6, -4],
      [70.2, 150, -4], [70.2, 118, -4], [71, 98, -4], [82, 88, -4], [115, 80, -4], [240, 80, -4],
    ]);
    const venstreStrøm = P([
      [-240, 88, -10], [-130, 88, -10], [-50, 89, -10], [-26, 92, -7], [-17.5, 106, -4],
      ...gennemTrin(-1, -4),
      [-60, Y_STAK_TOP - 13, -4], [-60, Y_STAK_TOP - 4, -4], [-50, Y_H0 + 4, -18], [0, Y_H0 + 10, -26], [48, Y_H0 + 5, -20],
      [64, Y_STAK_TOP + 4.5, -12], [69.2, Y_STAK_TOP - 7, -12], [69.2, 150, -12], [69.2, 118, -12], [70, 98, -12], [82, 90, -12],
      [115, 86, -12], [240, 86, -12],
    ]);
    const strøm = strømbånd(T, [højreStrøm, venstreStrøm], { start: TRYKFARVER.lav, midt: TRYKFARVER.midt, slut: TRYKFARVER.høj, radius: mm(3), fart: 0.25, antal: 26, opacitet: 0.9 });
    gruppe.add(strøm.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        fr_fod: p(-55, 40),
        fr_flange: p(-FLANGE_X + 9, PORT_Y + 60),
        fr_kappe: p((R_KAPPE + R_KAPPE_I) / 2, Y_TOP + 45),
        fr_stag: p(STAG, Y_TOP + 50, -STAG + 5),
        fr_oring: p(77.8, Y_TOP + 1.8),
        fr_hoved: p(-90, Y_H0 + 14),
        fr_spaed: skruer[0],
        fr_hjul: p(30, Y_STAK + TRIN + 13.2),
        fr_kammer: p(-(R_KAM - 1), Y_STAK + TRIN + 15),
        fr_halsring: p(-24.2, Y_STAK + TRIN + 1.75),
        fr_aksel: p(0, Y_STAK_TOP - 3),
        fr_leje: p(-9.2, 105),
        fr_taet: p(-13.6, Y_H1 + 30.5),
        fr_stol: p(-46, B1 - 50),
        fr_kobling: p(-20, Y_KOBLING),
        fr_motor: p(0, B1 + 95, D1 / 2),
        fr_klemkasse: p(-(D2 + 72) / 2, B1 + 103, 45),
        flow: p(-200, 74, -4),
        loftehojde: p(200, 80, -4),
        seriepar: p(-47, Y_STAK + TRIN + 9.5, -4),
        fr_trin: p(47, Y_STAK + 9.5, -4),
        fr_retur: p(70.2, Y_TOP + 40, -4),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [1.15, 1.6, 3.7], mål: [0, 1.08, 0] },
      opdater(t) {
        skovle.rotation.y = t * 3; // mod uret set fra oven; skovlene er krummet bagud
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(-FLANGE_X, PORT_Y), retning: new T.Vector3(-1, 0, 0), dn: DN },
        ud: { punkt: p(FLANGE_X, PORT_Y), retning: new T.Vector3(1, 0, 0), dn: DN },
      },
    };
  },
};

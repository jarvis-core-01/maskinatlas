// Aksialstempelpumpe med svingplade (variabel, åbent kredsløb) Bosch Rexroth A10VSO 28 DR/31R, tegnet efter Rexroth's
// datablad RE 92711 (udgave 2019-08-09): de ydre mål fra målskitsen for størrelse 28 (s. 18–19). Databladet har ikke
// et snit, så det indre er tegnet efter snittet af den samme slags pumpe (A10VO/A10VSO serie 52/53) i Rexroth's
// betjeningsvejledning RE 92703-01-B (fig. 2): drivaksel i kegleruller, vugge med svingplade, holdeplade, cylinderblok
// med ni stempler og glidesko, cylinderfjeder, styreplade, tilslutningsplade, stillestempel og modfjeder. Snittet er
// ikke målfast og er passet ind i databladets mål; det står i kilde.antaget.
// Akslen ligger langs x: flangens anlægsflade i x = 0, akselenden stikker ud mod −x, tilslutningspladen med B (tryk,
// opad) og S (sug, nedad) sidder bagest. Snittet går gennem akslen i planet z = 0, og forsiden (z > 0) er skåret væk.
// Svingpladen vipper i snitplanet, så dens vinkel ses. Cylinderblokken drejer med uret set fra akselenden (R), og
// stemplerne går frem og tilbage, fordi svingpladen står skråt: de skubbes ind på forsiden (tryk, mod B) og trækkes ud
// på bagsiden (sug, fra S). Styrepladens nyreåbninger sidder derfor foran og bagved.
import type * as THREE from 'three';
import { drej, fjeder, halvblok, materialer, oring, sekskant, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (RE 92711, størrelse 28, s. 18–19). Mål i mm.
const L_I_ALT = 206; // flangens anlægsflade → pumpens bagende
const X_PORT = 164; // flangens anlægsflade → portene B og S
const H_PORT = 80; // aksen → portfladerne (B op, S ned)
const PILOT = 100; // flangens pasdiameter (ISO 3019-2)
const B_BORING = 20; // port B
const S_BORING = 32; // port S
const AKSEL_D = 22; // cylindrisk aksel med pasfeder
const AKSEL_L = 46; // akselendens længde
const X_REG = 118; // flangens anlægsflade → regulatorens akse
const REG_TOP = 121.5; // aksen → stilleskruens top (højst)
const REG_SIDE = 136; // aksen → regulatorens yderside (regulatoren sidder på siden af pumpen)

// Antaget: efter snittet i betjeningsvejledningen (fig. 2), passet ind i målene ovenfor
const HUS_INDE = 56; // husets indre
const HUS_TYK = 64; // husets halve bredde
const PLADE_X = 145; // tilslutningspladen begynder; styrepladen ligger lige foran
const PLADE_TYK = 55;
const LEJE_FOR = { x0: 10, B: 22, D: 66 }; // keglerulleleje ved flangen
const LEJE_BAG = { x0: 147, B: 16, D: 44 }; // keglerulleleje i tilslutningspladen
const VUGGE = { x: 88, r: 55 }; // vuggens leje: en cirkelbue om (x, 0), som vuggen vipper om
const FLADE = -16; // svingpladens flade, målt fra vuggens omdrejningspunkt
const VINKEL = (15 * Math.PI) / 180; // svingpladens vinkel (fuldt udsving)
const BLOK = { x0: 95, x1: 138, r: 46, nav: 18 }; // cylinderblokken
const N = 9; // stempler
const DELE_R = 33; // stemplernes delekreds
const STEMPEL_R = 8.5;
const STEMPEL_L = 42;
const KUGLE_R = 6;
const SKO = { r: 9.5, t: 4 }; // glideskoene
// Stillestemplet: midten af endefladen og retningen; det ligger an mod vuggens overside med sin nederste kant
const STILLE = { x: 75.7, y: 59.5, vinkel: (24 * Math.PI) / 180, r: 8, l: 36 };
const FJEDER_Y = 46; // modfjederens akse
const FJEDER_ENDE = 54; // modfjederens tallerken ligger an mod vuggens bue

/** Keglerulleleje langs lokal z fra z0: inderring med konisk løbebane, ydre ring og ruller. Rullerne i kilen er væk. */
function keglerulleleje(T: typeof THREE, mm: (x: number) => number, m: ReturnType<typeof materialer>, o: { d: number; D: number; B: number; z0: number; kile: Kile }) {
  const g = new T.Group();
  const tan = Math.tan((15 * Math.PI) / 180);
  const ri0 = o.d / 2 + 0.22 * (o.D - o.d) / 2;
  const ri1 = ri0 + o.B * tan * 0.8;
  const rr = 0.17 * (o.D - o.d) / 2; // rullens radius
  const ry0 = ri0 + 2 * rr;
  const ry1 = ri1 + 2 * rr;
  const dr = (pkt: [number, number][], mat: THREE.Material) => drej(T, pkt.map(([r, z]) => [mm(r), mm(z)] as [number, number]), mat, { kile: o.kile, segmenter: 64 });
  g.add(dr([[o.d / 2, o.z0], [ri0, o.z0], [ri1, o.z0 + o.B * 0.8], [ri1 + 1.5, o.z0 + o.B * 0.8], [ri1 + 1.5, o.z0 + o.B], [o.d / 2, o.z0 + o.B]], m.lejeSnit));
  g.add(dr([[ry0, o.z0 + o.B * 0.1], [o.D / 2, o.z0 + o.B * 0.1], [o.D / 2, o.z0 + o.B], [ry1, o.z0 + o.B * 0.9]], m.lejeSnit));
  const n = 16;
  const l = o.B * 0.7;
  const rulle = new T.CylinderGeometry(mm(rr * 0.92), mm(rr * 1.08), mm(l), 14);
  rulle.rotateX(Math.PI / 2); // langs z
  for (let i = 0; i < n; i++) {
    const v = (2 * Math.PI * i) / n + Math.PI / n;
    const [a, b] = o.kile;
    const iKilen = ((v - a + 2 * Math.PI) % (2 * Math.PI)) < ((b - a + 2 * Math.PI) % (2 * Math.PI));
    if (iKilen) continue;
    const r = (ri0 + ri1) / 2 + rr;
    const s = new T.Mesh(rulle, m.leje);
    s.position.set(mm(r * Math.cos(v)), mm(r * Math.sin(v)), mm(o.z0 + o.B * 0.45));
    s.rotateOnAxis(new T.Vector3(-Math.sin(v), Math.cos(v), 0), -Math.atan(tan * 0.8));
    g.add(s);
  }
  return g;
}

export const aksialstempelpumpe: Komponent = {
  id: 'aksialstempelpumpe',
  titel: 'Aksialstempelpumpe',
  beskrivelse: 'Variabel aksialstempelpumpe med svingplade skåret op: cylinderblok med stempler og glidesko, svingplade i vugge, styreplade, stillestempel og regulator – og hvordan svingpladens vinkel bestemmer, hvor meget den pumper.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'Axial piston variable pump A10VSO Series 31 (data sheet)',
    udgiver: 'Bosch Rexroth',
    udgave: 'RE 92711-01-x-B2/2019.08.09',
    url: 'https://www.boschrexroth.com/media/57e7b0f4-fd27-41f6-8d13-469a539f590c',
    model: 'A10VSO 28 DR/31R med trykregulator og cylindrisk aksel med pasfeder',
    maal: [
      'Længden fra flangen til bagenden og portenes placering',
      'Portenes størrelse og højde over og under aksen',
      'Flangens pasdiameter og akselendens diameter og længde',
      'Regulatorens placering og højde',
    ],
    antaget: [
      'Databladet har ikke et snit: det indre er tegnet efter snittet af samme slags pumpe i betjeningsvejledningen (serie 52 og 53), som ikke er målfast, og passet ind i databladets mål',
      'Svingpladen vipper i snitplanet, og styrepladens nyreåbninger sidder derfor foran og bagved; vejledningens snit viser tryk- og sugesiden foroven og forneden for overskuelighedens skyld',
      'Husets form er forenklet til en kasse med et rundt indre, og flangens to boltehuller er ikke tegnet; kanalen fra den forreste nyreåbning til B ligger i den del, der er skåret væk',
      'Svingpladen er vist på fuldt udsving; regulatoren sidder på bagsiden som ved venstreløb (ved højreløb sidder den på forsiden, der er skåret væk), og dens indre og styrekanalen til stillestemplet er ikke tegnet',
      'Portenes boringer er sat efter portenes nominelle størrelser',
    ],
    stykliste: 'Beskrivelsen og målskitsen i databladet og snittet med stykliste i betjeningsvejledningen (drivaksel, fjeder, holdeplade, stillestempel, regulator, styreplade, tilslutningsplade, cylinder, stempler, glidesko og vugge)',
    bilag: [
      {
        titel: 'Axial piston variable pump A10VO, A10VSO, A10VNO, A10VSNO Series 52 and 53, Instruction manual',
        udgiver: 'Bosch Rexroth (vejledningen hos forhandleren Ahlsell)',
        udgave: 'RE 92703-01-B/04.2018',
        url: 'https://ahlsell.fi/external-assets/Documents/92/68/AssetDocument76559268.pdf',
        brugtTil: 'Snittet af pumpens opbygning med stykliste (fig. 2) og beskrivelsen af, hvordan cylinderen, stemplerne og vuggen arbejder',
      },
    ],
  },
  dele: [
    { navn: 'Hus med flange', label: 'pp_hus' },
    { navn: 'Drivaksel med kegleruller og akseltætning', label: 'pp_aksel' },
    { navn: 'Vugge med svingplade', label: 'pp_svingplade' },
    { navn: 'Holdeplade, kugleled og cylinderfjeder', label: 'pp_holde' },
    { navn: 'Cylinderblok', label: 'pp_blok' },
    { navn: 'Stempler med glidesko', label: 'pp_stempel' },
    { navn: 'Styreplade', label: 'pp_ventilplade' },
    { navn: 'Stillestempel og modfjeder', label: 'pp_stille' },
    { navn: 'Regulator', label: 'pp_regulator' },
    { navn: 'Tilslutningsplade med porte', label: 'pp_portplade' },
  ],
  labels: [
    { id: 'pp_hus', lag: 'dele', gruppe: 'Hus og porte', navn: 'Hus med flange', def: 'Huset boltes på motorens flange med to bolte. Olie, der siver forbi stemplerne, samles i huset og ledes tilbage til tanken gennem drænporten.' },
    { id: 'pp_aksel', lag: 'dele', gruppe: 'Hus og porte', navn: 'Drivaksel', def: 'Akslen fra motoren drejer cylinderblokken. Den er lejret i kegleruller i begge ender, og en akseltætning ved flangen holder olien i huset inde.' },
    { id: 'pp_portplade', lag: 'dele', gruppe: 'Hus og porte', navn: 'Tilslutningsplade', def: 'Bagenden af pumpen med sugeporten S forneden og trykporten B foroven. Kanaler fører fra portene til styrepladens to nyreåbninger. Sugeporten er størst, så olien kan løbe let ind uden at kavitere.' },
    { id: 'pp_regulator', lag: 'dele', gruppe: 'Hus og porte', navn: 'Trykregulator', def: 'Regulatoren føler trykket i B. Når det når den indstillede værdi, sender den olie til stillestemplet, så svingpladen drejes tilbage. Pumpen leverer så kun den olie, der skal til for at holde trykket.' },
    { id: 'pp_blok', lag: 'dele', gruppe: 'Pumpens indre', navn: 'Cylinderblok', def: 'Blokken drejer med akslen og har boringer til stemplerne i en kreds. Den ligger an mod styrepladen, så hver boring skiftevis får forbindelse til sugesiden og tryksiden.' },
    { id: 'pp_stempel', lag: 'dele', gruppe: 'Pumpens indre', navn: 'Stempler med glidesko', def: 'Stemplerne glider på svingpladen på glidesko. Fordi pladen står skråt, bliver hvert stempel trukket ud på den halve omgang, hvor boringen er forbundet med sugesiden, og skubbet ind på den anden halve, hvor olien presses ud i trykporten.' },
    { id: 'pp_svingplade', lag: 'dele', gruppe: 'Pumpens indre', navn: 'Svingplade', def: 'Den skrå plade, stemplerne glider på. Den sidder i en vugge, der kan vippe i et buet leje i huset. Jo mere den står på skrå, jo længere slag får stemplerne, og jo mere olie pumper pumpen pr. omgang. Står den lige, pumper den ingenting.' },
    { id: 'pp_holde', lag: 'dele', gruppe: 'Pumpens indre', navn: 'Holdeplade', def: 'Pladen holder glideskoene ind mod svingpladen, så stemplerne også bliver trukket ud på sugesiden. Fjederen inde i cylinderblokken trykker den på plads gennem et kugleled og trykker samtidig blokken mod styrepladen.' },
    { id: 'pp_ventilplade', lag: 'dele', gruppe: 'Pumpens indre', navn: 'Styreplade', def: 'En slebet plade med to nyreformede åbninger, én til sug og én til tryk. Cylinderblokken glider på den, og den tynde oliefilm imellem tætner og smører.' },
    { id: 'pp_stille', lag: 'dele', gruppe: 'Pumpens indre', navn: 'Stillestempel', def: 'Et stempel, der trykker på vuggen og drejer svingpladen mod mindre udsving, når regulatoren giver det tryk. På den anden side holder en fjeder vuggen på fuldt udsving.' },
    { id: 'hydpumpe', lag: 'tryk', begreb: 'hydpumpe' },
    { id: 'pp_slag', lag: 'tryk', navn: 'Slagvolumen', symbol: 'V_g', enhed: 'cm³ pr. omdrejning', def: 'Den oliemængde, pumpen fortrænger på en omgang. Den afhænger af stemplernes areal, delekredsen og svingpladens vinkel. Flowet er slagvolumen gange omdrejningstal, og det ændres ved at dreje svingpladen.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 170; // 1 enhed = 170 mm
    const gruppe = new T.Group();
    // a: drejede dele med akslen langs lokal z (verdens x); lokal x = verdens −z, så kilen [π/2, 3π/2] er forsiden
    const a = new T.Group();
    a.rotation.y = Math.PI / 2;
    gruppe.add(a);
    const FOR: Kile = [Math.PI / 2, (3 * Math.PI) / 2];
    const dr = (pkt: [number, number][], mat: THREE.Material) => drej(T, pkt.map(([r, z]) => [mm(r), mm(z)] as [number, number]), mat, { kile: FOR });
    /** Halvblok med mål i mm (se halvblok i dele.ts); kun den bageste halvdel bygges, så den skal ikke skæres. */
    const blok = (x: [number, number], y: [number, number], tyk: number, dybde: (x: number, y: number) => number, mat: THREE.Material, omrids?: (x: number) => [number, number]) =>
      halvblok(T, {
        x: [mm(x[0]), mm(x[1])], y: [mm(y[0]), mm(y[1])], tykkelse: mm(tyk), trin: mm(0.6),
        dybde: (u, v) => mm(dybde(u / mm(1), v / mm(1))),
        omrids: omrids && ((u) => omrids(u / mm(1)).map(mm) as [number, number]),
      }, mat);
    const uskåret = (mat: THREE.MeshStandardMaterial) => {
      const k = mat.clone();
      k.clippingPlanes = [];
      k.metalness = Math.min(k.metalness, 0.2);
      return k;
    };
    const husMat = uskåret(m.hus);
    const rund = (r: number, a2: number) => (Math.abs(a2) < r ? Math.sqrt(r * r - a2 * a2) : 0);
    const sd = [Math.cos(STILLE.vinkel), Math.sin(STILLE.vinkel)];

    // Hus: kasse med rundt indre, lejeboring og akseltætning foran, modfjederens og stillestemplets boringer foroven
    const TOP_MAKS = 90; // stillestemplets udbygning foroven
    const top = (x: number) => (x < 10 ? 60 + 1.2 * x : x < 58 ? 72 : Math.min(TOP_MAKS, 72 + (x - 58) * 0.45));
    const bund = (x: number) => (x < 6 ? -62 - x : -68);
    gruppe.add(blok([0, PLADE_X], [-68, 90], HUS_TYK, (x, y) => {
      let d = 0;
      if (x < 10) d = rund(15, y);
      else if (x < 34) d = rund(LEJE_FOR.D / 2, y);
      else d = rund(HUS_INDE, y);
      if (x > 16 && x < 62) d = Math.max(d, rund(10, y - FJEDER_Y));
      const s = (x - STILLE.x) * sd[0] + (y - STILLE.y) * sd[1];
      const af = -(x - STILLE.x) * sd[1] + (y - STILLE.y) * sd[0];
      if (s > -6 && s < 44) d = Math.max(d, rund(STILLE.r + 0.6, af));
      return d;
    }, husMat, (x) => [bund(x), top(x)]));
    // Pasdiameteren foran flangen og O-ringen i den
    a.add(dr([[16, -6], [PILOT / 2, -6], [PILOT / 2, 0], [16, 0]], m.hus));
    a.add(oring(T, mm(PILOT / 2 - 5), mm(1.5), mm(-3), m.gummi, FOR));

    // Tilslutningsplade: lejeboring, port S med lomme ind til den bageste nyreåbning (sug) og port B
    gruppe.add(blok([PLADE_X, L_I_ALT], [-H_PORT, H_PORT], PLADE_TYK, (x, y) => {
      let d = 0;
      if (x < PLADE_X + 21) d = rund(LEJE_BAG.D / 2, y);
      else if (x < PLADE_X + 26) d = rund(12, y);
      if (y < -24) d = Math.max(d, rund(S_BORING / 2, x - X_PORT));
      if (y > 26) d = Math.max(d, rund(B_BORING / 2, x - X_PORT));
      // Lommen fra S ind til den bageste nyreåbning (ca. en tredjedel af pladens bredde inde)
      const kant = Math.min(x - (PLADE_X + 1), X_PORT + 9 - x, y + 46, 6 - y);
      if (kant > 0) d = Math.max(d, 40 * Math.min(1, kant / 3));
      return d;
    }, husMat));

    // Regulator (DR) på siden af huset (målskitsen viser den på denne side ved venstreløb) med en mellemplade ind til
    // huset og stilleskruen med låsemøtrik lodret foroven
    const REG_Z = [-(REG_SIDE - 54), -REG_SIDE]; // regulatorblokken fra husets side og ud
    const reg = new T.Mesh(new T.BoxGeometry(mm(40), mm(70), mm(REG_Z[0] - REG_Z[1])), m.hus);
    reg.position.set(mm(X_REG), mm(27), mm((REG_Z[0] + REG_Z[1]) / 2));
    const regPlade = new T.Mesh(new T.BoxGeometry(mm(30), mm(46), mm(-HUS_TYK - REG_Z[0])), m.hus);
    regPlade.position.set(mm(X_REG), mm(22), mm((REG_Z[0] - HUS_TYK) / 2));
    const skrueZ = (REG_Z[0] + REG_Z[1]) / 2;
    const regMøtrik = sekskant(T, mm(8), mm(62), mm(68), m.staal);
    regMøtrik.rotation.x = -Math.PI / 2; // sekskantens akse (z) → y
    const regSkrue = new T.Mesh(new T.CylinderGeometry(mm(4), mm(4), mm(REG_TOP - 62), 16), m.staal);
    regSkrue.position.y = mm((REG_TOP + 62) / 2);
    const regIndstil = new T.Group();
    regIndstil.add(regMøtrik, regSkrue);
    regIndstil.position.set(mm(X_REG), 0, mm(skrueZ));
    gruppe.add(reg, regPlade, regIndstil);

    // Drivaksel med akseltætning og kegleruller i begge ender (rund og skåret, så den står stille i modellen)
    // Akslen vises hel som på en snittegning: notprofil i blokkens nav og pasfeder i akselenden
    a.add(drej(T, [[0.01, -AKSEL_L], [AKSEL_D / 2, -AKSEL_L], [AKSEL_D / 2, LEJE_BAG.x0 + LEJE_BAG.B], [0.01, LEJE_BAG.x0 + LEJE_BAG.B]].map(([r, z]) => [mm(r), mm(z)] as [number, number]), m.staal));
    const not = new T.Shape();
    for (let i = 0; i <= 32; i++) {
      const v = (2 * Math.PI * i) / 32;
      const r = mm(i % 2 ? 12.4 : 11.2);
      if (i === 0) not.moveTo(r * Math.cos(v), r * Math.sin(v));
      else not.lineTo(r * Math.cos(v), r * Math.sin(v));
    }
    const notGeo = new T.ExtrudeGeometry(not, { depth: mm(BLOK.x1 - 112), bevelEnabled: false });
    notGeo.translate(0, 0, mm(112));
    a.add(new T.Mesh(notGeo, m.staal));
    const feder = new T.Mesh(new T.BoxGeometry(mm(6), mm(4), mm(32)), m.staal);
    feder.position.set(0, mm(AKSEL_D / 2), mm(-AKSEL_L + 22)); // lokal y = verdens y: federen ligger foroven
    a.add(feder);
    a.add(dr([[AKSEL_D / 2, 2], [15, 2], [15, 8], [AKSEL_D / 2, 8]], m.gummi));
    a.add(keglerulleleje(T, mm, m, { d: AKSEL_D, D: LEJE_FOR.D, B: LEJE_FOR.B, z0: LEJE_FOR.x0, kile: FOR }));
    a.add(keglerulleleje(T, mm, m, { d: AKSEL_D, D: LEJE_BAG.D, B: LEJE_BAG.B, z0: LEJE_BAG.x0, kile: FOR }));

    // Vugge med svingplade: vipper om (VUGGE.x, 0) i et buet leje; skåret i snitplanet som huset
    const vugge = new T.Group();
    vugge.position.x = mm(VUGGE.x);
    vugge.rotation.z = -VINKEL; // toppen af svingpladen vipper mod cylinderblokken
    vugge.add(blok([-VUGGE.r, FLADE - 3], [-50, 50], 40, (x, y) => {
      if (Math.abs(y) > 48 || x < -Math.sqrt(Math.max(0, VUGGE.r * VUGGE.r - y * y))) return 40;
      return rund(17, y); // hullet til akslen er lidt større end akslen, så vuggen kan vippe
    }, uskåret(m.leje)));
    const indsatsForm = new T.Shape().moveTo(-mm(40), -mm(47)).lineTo(mm(40), -mm(47)).lineTo(mm(40), mm(47)).lineTo(-mm(40), mm(47)).closePath();
    indsatsForm.holes.push(new T.Path().absarc(0, 0, mm(15), 0, 2 * Math.PI, true));
    const indsats = new T.Mesh(new T.ExtrudeGeometry(indsatsForm, { depth: mm(3), bevelEnabled: false, curveSegments: 32 }), m.staalSnit);
    indsats.rotation.y = Math.PI / 2; // formens z → x (tykkelsen), formens x → −z
    indsats.position.x = mm(FLADE - 3);
    vugge.add(indsats);
    gruppe.add(vugge);
    // Vuggens leje: en buet lejeskål i en knast i huset på hver side af akslen; kun den bageste er tilbage
    const bue = (r0: number, r1: number) => {
      const f = new T.Shape();
      const v0 = (145 * Math.PI) / 180;
      const v1 = (215 * Math.PI) / 180;
      f.absarc(0, 0, mm(r1), v0, v1, false);
      f.absarc(0, 0, mm(r0), v1, v0, true);
      return f;
    };
    for (const [r0, r1, z0, z1, mat] of [[VUGGE.r, VUGGE.r + 3, -40, -26, m.bronze], [VUGGE.r + 3, VUGGE.r + 14, -42, -24, husMat]] as const) {
      const skål = new T.Mesh(new T.ExtrudeGeometry(bue(r0, r1), { depth: mm(z1 - z0), bevelEnabled: false, curveSegments: 32 }), mat);
      skål.position.set(mm(VUGGE.x), 0, mm(z0));
      gruppe.add(skål);
    }
    vugge.updateMatrix();
    // Svingpladens flade i verden: et punkt og normalen
    const F0 = new T.Vector3(mm(FLADE), 0, 0).applyMatrix4(vugge.matrix);
    const n = new T.Vector3(Math.cos(VINKEL), -Math.sin(VINKEL), 0);
    const tanV = Math.tan(VINKEL);
    const F0mm = F0.clone().divideScalar(mm(1));
    const fladeX = (y: number) => F0mm.x + tanV * (y - F0mm.y); // mm

    // Stillestempel i sin boring foroven og modfjeder med tallerken på den anden side af vuggen
    const stille = new T.Group();
    stille.position.set(mm(STILLE.x), mm(STILLE.y), 0);
    stille.rotation.z = STILLE.vinkel;
    const sp = drej(T, [[0.01, 0], [mm(STILLE.r), 0], [mm(STILLE.r), mm(STILLE.l)], [0.01, mm(STILLE.l)]], m.staalSnit, { kile: FOR });
    sp.rotation.y = Math.PI / 2; // lokal z → stillestemplets akse (x i gruppen)
    stille.add(sp);
    gruppe.add(stille);
    const modfjeder = fjeder(T, mm(7), mm(1.6), mm(18), mm(FJEDER_ENDE), 7, m.fjeder, FOR);
    const fjGruppe = new T.Group();
    fjGruppe.rotation.y = Math.PI / 2;
    fjGruppe.position.y = mm(FJEDER_Y);
    fjGruppe.add(modfjeder, drej(T, [[0.01, mm(FJEDER_ENDE)], [mm(9), mm(FJEDER_ENDE)], [mm(9), mm(FJEDER_ENDE + 3)], [0.01, mm(FJEDER_ENDE + 3)]], m.staalSnit, { kile: FOR }));
    gruppe.add(fjGruppe);

    // Cylinderblok med stempelboringer, porte mod styrepladen og nav på akslens notprofil (drejer om x)
    const ring = (ri: number, ry: number, hul: number) => {
      const f = new T.Shape().absarc(0, 0, mm(ry), 0, 2 * Math.PI, false);
      f.holes.push(new T.Path().absarc(0, 0, mm(ri), 0, 2 * Math.PI, true));
      for (let i = 0; i < N; i++) {
        const v = (2 * Math.PI * i) / N;
        if (hul) f.holes.push(new T.Path().absarc(mm(DELE_R * Math.cos(v)), mm(DELE_R * Math.sin(v)), mm(hul), 0, 2 * Math.PI, true));
      }
      return f;
    };
    const blokGruppe = new T.Group();
    const blokDel = (form: THREE.Shape, x0: number, x1: number, mat: THREE.Material) => {
      const g = new T.ExtrudeGeometry(form, { depth: mm(x1 - x0), bevelEnabled: false, curveSegments: 40 });
      g.rotateY(Math.PI / 2); // ekstrudering → x; formens x → −z, y → y
      const mesh = new T.Mesh(g, mat);
      mesh.position.x = mm(x0);
      blokGruppe.add(mesh);
    };
    // Cylinderblokken drejer: orange som sitets andre roterende dele
    blokDel(ring(BLOK.nav, BLOK.r, STEMPEL_R + 0.2), BLOK.x0, BLOK.x1 - 5, m.roterende);
    blokDel(ring(BLOK.nav, BLOK.r, 4.5), BLOK.x1 - 5, BLOK.x1, m.roterende);
    blokDel(ring(12.5, BLOK.nav, 0), 112, BLOK.x1 - 5, m.roterende);
    gruppe.add(blokGruppe);
    // Cylinderfjeder og kugleled på akslen (runde, så de står stille i modellen)
    a.add(fjeder(T, mm(15.5), mm(1.4), mm(95), mm(111), 5, m.fjeder, FOR));
    a.add(dr([[AKSEL_D / 2, 80], [14, 80], [17, 83.5], [17.5, 87.5], [16.2, 93], [AKSEL_D / 2, 93]], m.staalSnit));
    // Styreplade med nyreåbningerne foran (tryk) og bagved (sug)
    const styre = new T.Shape().absarc(0, 0, mm(BLOK.r + 2), 0, 2 * Math.PI, false);
    styre.holes.push(new T.Path().absarc(0, 0, mm(14), 0, 2 * Math.PI, true));
    for (const c of [0, Math.PI]) {
      const nyre = new T.Path();
      const v0 = c - 1.08;
      const v1 = c + 1.08;
      nyre.absarc(0, 0, mm(DELE_R + 5), v0, v1, false);
      nyre.absarc(0, 0, mm(DELE_R - 5), v1, v0, true);
      styre.holes.push(nyre);
    }
    const styreGeo = new T.ExtrudeGeometry(styre, { depth: mm(PLADE_X - BLOK.x1), bevelEnabled: false, curveSegments: 48 });
    styreGeo.rotateY(Math.PI / 2);
    const styreplade = new T.Mesh(styreGeo, m.bronze);
    styreplade.position.x = mm(BLOK.x1);
    gruppe.add(styreplade);

    // Stempler med kuglehoved og glidesko og holdepladen, der følger svingpladen
    const stempler: { s: THREE.Group; sko: THREE.Mesh; v: number }[] = [];
    const stempelGeo = new T.CylinderGeometry(mm(STEMPEL_R), mm(STEMPEL_R), mm(STEMPEL_L), 24);
    stempelGeo.rotateZ(Math.PI / 2);
    stempelGeo.translate(mm(STEMPEL_L / 2), 0, 0);
    const kugleGeo = new T.SphereGeometry(mm(KUGLE_R), 20, 14);
    const skoGeo = new T.CylinderGeometry(mm(SKO.r), mm(SKO.r), mm(SKO.t), 28);
    const halsGeo = new T.CylinderGeometry(mm(4.5), mm(4.5), mm(4), 16);
    // Stemplerne vises hele som på en snittegning; dem, der ligger i den bortskårne halvdel, skjules i stil()
    const bronzeHel = uskåret(m.bronze);
    for (let i = 0; i < N; i++) {
      const s = new T.Group();
      s.add(new T.Mesh(stempelGeo, m.staal), new T.Mesh(kugleGeo, m.staal));
      const sko = new T.Mesh(skoGeo, bronzeHel);
      const hals = new T.Mesh(halsGeo, bronzeHel);
      hals.position.y = mm(SKO.t / 2 + 2);
      sko.add(hals);
      gruppe.add(s, sko);
      stempler.push({ s, sko, v: (2 * Math.PI * i) / N });
    }
    const holde = new T.Mesh(new T.ExtrudeGeometry(ring(20, 44, 6), { depth: mm(3), bevelEnabled: false, curveSegments: 32 }), m.staalSnit);
    const holdeGruppe = new T.Group();
    holdeGruppe.add(holde);
    holde.rotation.y = Math.PI / 2; // tykkelsen langs normalen
    holdeGruppe.position.copy(F0).addScaledVector(n, mm(7.5));
    holdeGruppe.rotation.z = -VINKEL;
    gruppe.add(holdeGruppe);
    const op = new T.Vector3(0, 1, 0);
    // Formenes vinkel 0 ligger efter drejningen om y i retningen −z; π/2 mere lægger boringerne ud for stemplerne
    const stil = (vinkel: number) => {
      blokGruppe.rotation.x = vinkel + Math.PI / 2;
      holde.rotation.x = vinkel + Math.PI / 2;
      for (const { s, sko, v } of stempler) {
        const φ = vinkel + v;
        const y = DELE_R * Math.cos(φ);
        const z = DELE_R * Math.sin(φ);
        const xf = fladeX(y);
        s.position.set(mm(xf + (SKO.t + 2.5) / Math.cos(VINKEL)), mm(y), mm(z));
        sko.position.set(mm(xf), mm(y), mm(z)).addScaledVector(n, mm(SKO.t / 2));
        sko.quaternion.setFromUnitVectors(op, n);
        s.visible = sko.visible = z < STEMPEL_R * 0.6;
      }
    };
    const OMEGA = -1.6; // med uret set fra akselenden
    stil(0);

    // Olien: ind gennem S forneden og lommen til den bageste nyreåbning; ud gennem B foroven fra den forreste
    const vej = (pkt: [number, number, number][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const sug = strømbånd(T, [vej([[X_PORT, -112, -3], [X_PORT, -H_PORT, -3], [X_PORT, -46, -6], [158, -24, -22], [150, -8, -32], [PLADE_X - 2, 0, -DELE_R], [BLOK.x1 - 8, 4, -DELE_R]])], { start: TRYKFARVER.lav, radius: mm(4), fart: 0.25, antal: 20, opacitet: 0.85 });
    const tryk = strømbånd(T, [vej([[BLOK.x1 - 8, 4, DELE_R], [PLADE_X - 2, 6, DELE_R], [152, 16, 22], [X_PORT, 32, 3], [X_PORT, H_PORT, -2], [X_PORT, 112, -2]])], { start: TRYKFARVER.høj, radius: mm(3.5), fart: 0.25, antal: 20, opacitet: 0.85 });
    gruppe.add(sug.gruppe, tryk.gruppe);

    gruppe.updateMatrixWorld(true);
    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    const iVugge = (x: number, y: number) => new T.Vector3(mm(x), mm(y), 0).applyMatrix4(vugge.matrix);
    const stilleMidt = [STILLE.x + 15 * sd[0], STILLE.y + 15 * sd[1]];
    const holdeAnker = new T.Vector3().copy(F0).addScaledVector(n, mm(9)).addScaledVector(new T.Vector3(Math.sin(VINKEL), Math.cos(VINKEL), 0), -mm(42));
    return {
      gruppe,
      ankre: {
        pp_hus: p(40, -62),
        pp_aksel: p(-30, 5),
        pp_portplade: p(195, -50),
        pp_regulator: p(X_REG, 105, skrueZ + 4),
        pp_blok: p(112, -44),
        pp_stempel: p(100, -DELE_R, -2),
        pp_svingplade: iVugge(FLADE - 1.5, -35),
        pp_holde: holdeAnker,
        pp_ventilplade: p(BLOK.x1 + 3.5, -44),
        pp_stille: p(stilleMidt[0], stilleMidt[1]),
        hydpumpe: p(X_PORT, 60, -2),
        pp_slag: iVugge(FLADE - 1.5, 20),
      },
      lagObjekter: { tryk: [sug.gruppe, tryk.gruppe] },
      kamera: { position: [0.25, 0.5, 2.15], mål: [0.47, 0.1, -0.1] },
      opdater(t) {
        stil((OMEGA * t) % (2 * Math.PI));
        sug.opdater(t);
        tryk.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        S: { punkt: p(X_PORT, -H_PORT), retning: new T.Vector3(0, -1, 0), dn: 32 },
        B: { punkt: p(X_PORT, H_PORT), retning: new T.Vector3(0, 1, 0), dn: 20 },
      },
    };
  },
};

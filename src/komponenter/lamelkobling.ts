// Lamelkobling: Stromag KMS størrelse 1600, hydraulisk betjent våd lamelkobling til skibsdrift, tegnet efter Stromags
// flyer MCF-10890-SG-EN-A4: måltabellen (største diameter, boltkreds, centrering, boring, oliehul og længder) og
// snittegningen, der passer til størrelsen og derfor er brugt til de indre mål (ydre lamelbærer med bolthuller og
// kølehuller, nav med oliespor i boringen, lamelpakke, stempel med tætningsringe, ring af fjedre, cylinder og nødskruer),
// og egenskaberne (indvendig oliekøling, slidkompensering ved stemplets vandring, jævn trykstigning, mekanisk
// nødbetjening, bølgefjedre mod slæbemoment).
// Aksen er langs x, venstre endeflade ved x = −L/2. Koblingen er skåret i halve gennem aksen (z > 0 er væk).
import type * as THREE from 'three';
import { drej, fjeder, oring, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra måltabellen for størrelse 1600. Mål i mm.
const DA = 330; // største diameter (a)
const DB = 310; // boltkreds (b)
const DC = 290; // centrering (c)
const DD = 110; // boring (d)
const L = 180; // længde (l)
const M_NAV = 170; // navets længde (m)
const N_HUL = 23; // oliehullet fra højre endeflade (n)
// Målt på snittegningen (afrundet)
const R_RING = 152.8; // den ydre lamelbærers yderside
const R_TAND_Y = 137.5; // den ydre lamelbærers fortanding
const R_FLANGE = 130.6; // navets flange og cylinderen
const R_TAND_I = 104; // navets fortanding
const R_FJEDER = 88;
const R_NAV = 76;
const R_STEMPEL = 125;
const X_PAKKE = 24; // lamelpakken fra venstre endeflade
// Antaget
const N_PAR = 13;
const T_I = 3.6; // indre lamel med belægning
const T_Y = 3.4; // ydre lamel af stål
const SPIL = 0.2; // mellem lamellerne, når koblingen er ude
const N_FJEDRE = 12;
const N_BOLTE = 12;
const N_KØL = 8;

export const lamelkobling: Komponent = {
  id: 'lamelkobling',
  titel: 'Lamelkobling',
  beskrivelse: 'Hydraulisk betjent lamelkobling, der kører i olie, skåret i halve gennem aksen. Den ydre lamelbærer drejer altid med motoren. Når olietryk skubber stemplet mod lamelpakken, presses de ydre og indre lameller sammen, og navet med den drevne aksel tager fat og drejer med. Når trykket fjernes, skubber fjedrene stemplet tilbage, og lamellerne slipper.',
  fag: 'Forbrændingsmotorer',
  kilde: {
    titel: 'KMS multi-disc clutch, hydraulic',
    udgiver: 'Stromag (Regal Rexnord)',
    udgave: 'MCF-10890-SG-EN-A4',
    url: 'https://www.stromag.com/-/media/Project/Altramotion/shared/files/Literature/brand/stromag/related/flyers/mcf-10890-sg-en-a4-web.pdf',
    model: 'KMS størrelse 1600',
    maal: [
      'Største diameter, boltkreds, centrering, boring, oliehullets diameter og placering og længderne (måltabellen)',
      'Dynamisk moment, tryk, største omdrejningstal, køleoliemængde og vægt (måltabellen)',
      'Ydre lamelbærer med bolthuller og kølehuller, nav med oliespor, lamelpakke, stempel med tætningsringe, ring af fjedre, cylinder og nødskruer (snittegningen)',
      'Våd kobling med indvendig oliekøling, slidkompensering ved stemplets vandring, jævn trykstigning, mekanisk nødbetjening og bølgefjedre mod slæbemoment (egenskaberne)',
    ],
    antaget: [
      'De indre mål er målt på snittegningen, som passer med målene for denne størrelse',
      'Stemplets virkeretning er tolket ud fra snittegningen: olietrykket kobler ind, og fjedrene kobler ud; flyeret kalder koblingen fjederpåvirket',
      'Antallet af lameller, fjedre, bolte, nødskruer og kølehuller og lamellernes tykkelse og spillerum er antaget',
      'Bølgefjedrene mellem lamellerne og fortandingerne er ikke tegnet',
      'Akslen og boringerne for tryk- og køleolie i navet er ikke tegnet; olien er vist med strømlinjer foran snittet',
    ],
    stykliste: 'Snittegningen og egenskaberne',
  },
  dele: [
    { navn: 'Ydre lamelbærer', label: 'lk_ydre' },
    { navn: 'Nav med indre lamelbærer', label: 'lk_nav' },
    { navn: 'Lameller', label: 'lk_lameller' },
    { navn: 'Stempel', label: 'lk_stempel' },
    { navn: 'Tætningsringe', label: 'lk_taetning' },
    { navn: 'Cylinder', label: 'lk_cylinder' },
    { navn: 'Fjedre', label: 'lk_fjedre' },
    { navn: 'Nødskruer', label: 'lk_noed' },
  ],
  labels: [
    { id: 'lk_ydre', lag: 'dele', gruppe: 'Lamelkobling', navn: 'Ydre lamelbærer', def: 'Den ydre lamelbærer boltes til den drivende del, fx motorens svinghjul, og drejer altid med. De ydre lameller sidder i dens fortanding.' },
    { id: 'lk_nav', lag: 'dele', gruppe: 'Lamelkobling', navn: 'Nav', def: 'Navet sidder på den drevne aksel, fx gearets indgangsaksel. De indre lameller sidder på dets fortanding, og flangen til venstre tager imod lamelpakken.' },
    { id: 'lk_lameller', lag: 'dele', gruppe: 'Lamelkobling', navn: 'Lameller', def: 'Ydre lameller af stål og indre lameller med friktionsbelægning sidder skiftevis. Presset sammen overfører de momentet ved friktion. Bølgefjedre mellem dem skiller dem ad, når koblingen er ude, så slæbemomentet bliver lille.' },
    { id: 'lk_stempel', lag: 'dele', gruppe: 'Lamelkobling', navn: 'Stempel', def: 'Olietryk bag stemplet skubber det mod lamelpakken. Når lamellerne slides, går stemplet bare lidt længere frem, så koblingen skal ikke efterstilles.' },
    { id: 'lk_taetning', lag: 'dele', gruppe: 'Lamelkobling', navn: 'Tætningsringe', def: 'O-ringe på stemplets yder- og inderside holder trykolien i kammeret bag stemplet.' },
    { id: 'lk_cylinder', lag: 'dele', gruppe: 'Lamelkobling', navn: 'Cylinder', def: 'Cylinderen sidder fast på navet og danner trykkammeret sammen med stemplet. Olien kommer ind gennem en boring fra akslen.' },
    { id: 'lk_fjedre', lag: 'dele', gruppe: 'Lamelkobling', navn: 'Fjedre', def: 'En ring af skruefjedre skubber stemplet tilbage, når olietrykket fjernes, så lamellerne kan slippe hinanden.' },
    { id: 'lk_noed', lag: 'dele', gruppe: 'Lamelkobling', navn: 'Nødskruer', def: 'Svigter olietrykket, kan stemplet skrues frem mod lamellerne, så koblingen holdes inde. Skruerne er ekstraudstyr og stikker ud over koblingens længde.' },
    { id: 'lk_trykolie', lag: 'tryk', navn: 'Trykolie', def: 'Trykolien føres gennem akslen og en boring i navet ind i kammeret bag stemplet. Trykket øges jævnt, så koblingen tager fat uden stød.' },
    { id: 'lk_koeleolie', lag: 'tryk', navn: 'Køleolie', def: 'Køleolien kommer ind gennem sporene i navets boring, strømmer ud mellem lamellerne og fører varmen væk ud gennem hullerne i den ydre lamelbærer.' },
    { id: 'lk_M', lag: 'effekt', navn: 'Dynamisk moment', symbol: 'M', enhed: 'Nm', def: 'Det moment, koblingen kan overføre, mens lamellerne glider mod hinanden. Det vokser med olietrykket, antallet af lameller og friktionen.' },
    { id: 'lk_Q', lag: 'effekt', navn: 'Køleoliemængde', symbol: 'Q', enhed: 'l/min', def: 'Den oliemængde, der skal gennem koblingen for at fjerne varmen, der opstår, når lamellerne glider under ind- og udkobling.' },
    { id: 'lk_n', lag: 'effekt', navn: 'Største omdrejningstal', symbol: 'n', enhed: 'omdr./min', def: 'Store koblinger må dreje langsommere, fordi centrifugalkraften i den ydre lamelbærer vokser med diameteren.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 46; // 1 enhed = 46 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.45, metalness: 0.4, side: T.DoubleSide, clippingPlanes: snit, ...ekstra });
    const ringMat = mat(0x7d8792, { metalness: 0.55 });
    const navMat = mat(0x5f6b78, { metalness: 0.5 });
    const stempelMat = mat(0x9aa3ad, { metalness: 0.55, roughness: 0.35 });
    const stål = mat(0xc4cad1, { metalness: 0.7, roughness: 0.25 });
    const belægning = mat(0xa9824a, { metalness: 0.25, roughness: 0.7 });
    const fjederMat = mat(0x3a3f46, { metalness: 0.6, roughness: 0.4 });
    const gummi = mat(0x1c1d20, { metalness: 0.02, roughness: 0.85 });
    const skrueMat = mat(0x2d3136, { metalness: 0.5, roughness: 0.4 });
    const gruppe = new T.Group();
    const x0 = -L / 2; // venstre endeflade

    // Profiler i (r, x fra venstre endeflade) drejes om x-aksen
    const omX = (profil: [number, number][], m: THREE.Material, far: THREE.Object3D, seg = 96) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.add(drej(T, mmP(profil.map(([r, x]) => [r, x + x0] as [number, number])), m, { segmenter: seg }));
      far.add(g);
      return g;
    };
    // Skive i yz-planet (formen i (−z, y)) fra x1 til x2, med huller
    const skive = (rUd: number, rInd: number, huller: [number, number, number][], x1: number, x2: number, m: THREE.Material, far: THREE.Object3D) => {
      const s = new T.Shape().absarc(0, 0, mm(rUd), 0, Math.PI * 2, false);
      s.holes.push(new T.Path().absarc(0, 0, mm(rInd), 0, Math.PI * 2, true));
      for (const [r, a, rh] of huller) s.holes.push(new T.Path().absarc(mm(r * Math.sin(a)) * -1, mm(r * Math.cos(a)), mm(rh), 0, Math.PI * 2, true));
      const me = new T.Mesh(new T.ExtrudeGeometry(s, { depth: mm(x2 - x1), bevelEnabled: false, curveSegments: 48 }), m);
      me.rotation.y = Math.PI / 2;
      me.position.x = mm(x1 + x0);
      far.add(me);
      return me;
    };
    // Et stykke af en ring mellem to vinkler (kølehullerne skærer ringen op), fra x1 til x2
    const ringstykke = (rUd: number, rInd: number, a0: number, a1: number, x1: number, x2: number, m: THREE.Material, far: THREE.Object3D) => {
      const pkt: THREE.Vector2[] = [];
      for (let i = 0; i <= 12; i++) {
        const a = a0 + ((a1 - a0) * i) / 12;
        pkt.push(new T.Vector2(-mm(rUd * Math.sin(a)), mm(rUd * Math.cos(a))));
      }
      for (let i = 12; i >= 0; i--) {
        const a = a0 + ((a1 - a0) * i) / 12;
        pkt.push(new T.Vector2(-mm(rInd * Math.sin(a)), mm(rInd * Math.cos(a))));
      }
      if (T.ShapeUtils.isClockWise(pkt)) pkt.reverse();
      const me = new T.Mesh(new T.ExtrudeGeometry(new T.Shape(pkt), { depth: mm(x2 - x1), bevelEnabled: false }), m);
      me.rotation.y = Math.PI / 2;
      me.position.x = mm(x1 + x0);
      far.add(me);
    };

    // Den ydre lamelbærer: flange med bolthuller, ring med to rækker kølehuller; den drejer altid
    const ydre = new T.Group();
    gruppe.add(ydre);
    const bolte: [number, number, number][] = Array.from({ length: N_BOLTE }, (_, i) => [DB / 2, (i * 2 * Math.PI) / N_BOLTE, 6.25]);
    skive(DA / 2, DC / 2, bolte, 0, 30, ringMat, ydre);
    omX([[R_TAND_Y, X_PAKKE], [DC / 2, X_PAKKE], [DC / 2, 30], [DA / 2, 30], [R_RING, 37], [R_RING, 53], [R_TAND_Y, 53]], ringMat, ydre);
    omX([[R_TAND_Y, 78], [R_RING, 78], [R_RING, 96], [R_TAND_Y, 96]], ringMat, ydre);
    omX([[R_TAND_Y, 120], [R_RING, 120], [R_RING, 132], [R_RING - 3, 135], [R_TAND_Y, 135]], ringMat, ydre);
    const bredKøl = (2 * Math.PI) / N_KØL;
    for (const [xa, xb] of [[53, 78], [96, 120]] as const)
      for (let i = 0; i < N_KØL; i++) ringstykke(R_RING, R_TAND_Y, i * bredKøl + 0.22, (i + 1) * bredKøl - 0.22, xa, xb, ringMat, ydre);

    // Navet med flangen, den indre lamelbærer og oliesporene i boringen; cylinderen er boltet på
    const nav = new T.Group();
    gruppe.add(nav);
    const xNav0 = L - M_NAV; // navet begynder inde fra venstre endeflade
    omX([
      [DD / 2, xNav0], [124, xNav0], [R_FLANGE, xNav0 + 6], [R_FLANGE, X_PAKKE], [R_TAND_I, X_PAKKE], [R_TAND_I, 128], [97, 128], [97, X_PAKKE + 1], [R_NAV, X_PAKKE + 1], [R_NAV, L],
      [DD / 2, L], [DD / 2, 94], [DD / 2 + 4, 94], [DD / 2 + 4, 81], [DD / 2, 81], [DD / 2, 51], [DD / 2 + 4, 51], [DD / 2 + 4, 39], [DD / 2, 39],
    ], navMat, nav);
    omX([[R_STEMPEL, 137], [R_FLANGE, 137], [R_FLANGE, 161], [R_STEMPEL, 161]], navMat, nav); // cylinderens ydervæg
    const xHul = L - N_HUL;
    const nødHuller: [number, number, number][] = [0, Math.PI].map((a) => [98, a, 5]);
    skive(R_FLANGE, R_NAV, [...nødHuller, ...[Math.PI / 2, (3 * Math.PI) / 2].map((a) => [98, a, 5] as [number, number, number])], 161, L, navMat, nav); // cylinderens endevæg
    // Nødskruerne i endevæggen; de rører ikke stemplet, mens koblingen kører på olien
    for (const a of [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2]) {
      const g = omX([[0, 159.5], [5, 159.5], [5, L], [8, L], [8, L + 8], [0, L + 8]], skrueMat, nav, 24);
      g.position.set(0, mm(98 * Math.cos(a)), mm(98 * Math.sin(a)));
    }

    // De indre lameller drejer med navet, de ydre med den ydre lamelbærer; de skydes sammen af stemplet
    const indre: THREE.Object3D[] = [];
    const ydreL: THREE.Object3D[] = [];
    for (let i = 0; i < N_PAR; i++) {
      indre.push(omX([[R_TAND_I + 0.3, 0], [132, 0], [132, T_I], [R_TAND_I + 0.3, T_I]], belægning, nav, 96));
      ydreL.push(omX([[107, 0], [R_TAND_Y - 0.2, 0], [R_TAND_Y - 0.2, T_Y], [107, T_Y]], stål, ydre, 96));
    }
    // Stemplet med tætningsringene
    const stempel = new T.Group();
    nav.add(stempel);
    const xS = X_PAKKE + N_PAR * (T_I + T_Y) + 2 * N_PAR * SPIL + 0.8; // stemplets forside, når koblingen er ude
    const SLAG = xS - (X_PAKKE + N_PAR * (T_I + T_Y));
    // Rillerne til tætningsringene på yder- og indersiden
    omX([[R_TAND_I + 0.5, xS], [R_STEMPEL - 0.2, xS], [R_STEMPEL - 0.2, 148.5], [R_STEMPEL - 3, 148.5], [R_STEMPEL - 3, 151.5], [R_STEMPEL - 0.2, 151.5], [R_STEMPEL - 0.2, 158], [R_NAV + 0.2, 158], [R_NAV + 0.2, 151.5], [R_NAV + 3, 151.5], [R_NAV + 3, 148.5], [R_NAV + 0.2, 148.5], [R_NAV + 0.2, 138], [R_TAND_I + 0.5, 138]], stempelMat, stempel);
    for (const [r, x] of [[R_STEMPEL - 1.6, 150], [R_NAV + 1.6, 150]] as const) { // i rillerne
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.add(oring(T, mm(r), mm(1.4), mm(x + x0), gummi));
      stempel.add(g);
    }
    // Fjedrene mellem flangen og stemplet; trådens midterlinje holder sig en trådradius fra dem
    const R_TRÅD = 1.7;
    const F0 = X_PAKKE + 1 + R_TRÅD;
    const F1 = 138 - R_TRÅD;
    const fjedre: THREE.Object3D[] = [];
    for (let i = 0; i < N_FJEDRE; i++) {
      const a = (i * 2 * Math.PI) / N_FJEDRE;
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.position.set(mm(x0 + F0), mm(R_FJEDER * Math.cos(a)), mm(R_FJEDER * Math.sin(a)));
      g.add(fjeder(T, mm(7.2), mm(R_TRÅD), 0, mm(F1 - F0), 24, fjederMat));
      nav.add(g);
      fjedre.push(g);
    }

    // Olien (laget "tryk"): trykolie ind bag stemplet og køleolie ud gennem lamelpakken; tegnet lige foran snittet
    const P = (pkt: [number, number][]) => pkt.map(([x, r]) => [mm(x + x0), mm(r), mm(0.5)] as [number, number, number]);
    const trykolie = strømbånd(T, [P([[xHul, 30], [xHul, R_NAV - 2], [159.5, R_NAV + 4], [159.5, 118]])], { start: TRYKFARVER.høj, radius: mm(2.2), fart: 0.6, antal: 6, opacitet: 0.9 });
    const køleolie = strømbånd(T, [45, 87].map((x) => P([[x, 30], [x, 97], [x + 6, R_TAND_I + 3], [x + 6, 132], [x + 20, R_TAND_Y], [x + 20, 168]])), {
      start: TRYKFARVER.lav, slut: TRYKFARVER.midt, radius: mm(2.2), fart: 0.6, antal: 6, opacitet: 0.9,
    });
    const lagTryk = new T.Group();
    lagTryk.add(trykolie.gruppe, køleolie.gruppe);
    gruppe.add(lagTryk);

    const p = (x: number, r: number, z = 0) => new T.Vector3(mm(x + x0), mm(r), mm(z));
    let vYdre = 0;
    let vNav = 0;
    let fart = 0;
    let sidst = 0;
    const ankerStempel = p(xS + 10, R_STEMPEL, 0);
    const stil = (t: number) => {
      // Ude i tre sekunder, ind på et sekund, inde i fire, ud på et; navet tager fat og slipper igen
      const f = t % 10;
      const ind = f < 3 ? 0 : f < 4 ? f - 3 : f < 8 ? 1 : f < 9 ? 9 - f : 0;
      const glat = ind * ind * (3 - 2 * ind);
      const dt = Math.max(0, Math.min(0.1, t - sidst));
      sidst = t;
      vYdre += dt * 1.2;
      // Navet tager først fat, når spillerummet er næsten væk
      const greb = Math.min(1, Math.max(0, (glat - 0.9) / 0.1));
      fart += (greb * greb * (3 - 2 * greb) * 1.2 - fart) * Math.min(1, dt * 1.6);
      vNav += dt * fart;
      ydre.rotation.x = vYdre;
      nav.rotation.x = vNav;
      // Lamellerne skydes sammen fra stemplets side; spillerummet forsvinder, når koblingen er inde
      const spil = SPIL * (1 - glat);
      let x = X_PAKKE;
      for (let i = 0; i < N_PAR; i++) {
        ydreL[i].position.x = mm(x); // pakken begynder med en ydre lamel mod navets flange
        x += T_Y + spil;
        indre[i].position.x = mm(x);
        x += T_I + spil;
      }
      const dx = -SLAG * glat;
      stempel.position.x = mm(dx);
      for (const g of fjedre) g.scale.z = (F1 + dx - F0) / (F1 - F0);
      ankerStempel.x = mm(xS + 10 + dx + x0);
    };
    stil(0);
    return {
      gruppe,
      ankre: {
        lk_ydre: p(45, R_RING),
        lk_nav: p(15, 100),
        lk_lameller: p(70, 120),
        lk_stempel: ankerStempel,
        lk_taetning: p(150, R_STEMPEL - 1.6),
        lk_cylinder: p(170, R_FLANGE),
        lk_fjedre: p(80, R_FJEDER),
        lk_noed: p(L + 8, 98),
        lk_trykolie: p(xHul, 66, 0.5),
        lk_koeleolie: p(45, 40, 0.5),
        lk_M: p(0, DA / 2),
        lk_Q: p(108, R_RING + 10),
        lk_n: p(-4, -DA / 2 + 20),
      },
      lagObjekter: { tryk: [lagTryk] },
      kamera: { position: [3.4, 2.5, 11.6], mål: [0.2, 0.3, -0.5] },
      opdater(t) {
        stil(t);
        trykolie.opdater(t);
        køleolie.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

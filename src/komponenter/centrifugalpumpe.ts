// Centrifugalpumpe med aksialt indløb, spiralhus og lejebuk (end-suction, EN 733), tegnet efter Grundfos' datablad
// for NK 125-400 (se kilde nedenfor). Alle mål er i mm fra databladet og skaleres med mm(); det, databladet ikke
// viser, er antaget og står i kilde.antaget.
// Modellen bygges med akslen langs lokal z (sugeflangen mod +z); hele pumpen drejes, så akslen ligger langs verdens x.
// Spiralhus og pumpehjul er skåret over på midten (verdens x > 0 er fjernet), lejebukken og sugestudsen på langs.
import type * as THREE from 'three';
import type { Komponent } from './typer';
import { cylZ, manometer, materialer, strømbånd, TRYKFARVER } from './dele';

const mm = (x: number) => x / 438; // 1 enhed = pumpehjulets diameter Ø438 (største hjul i kurvebladet)

// Fra databladet (NK 125-400, s. 19 og kurvebladene)
const R_HJUL = mm(438 / 2);
const R_SUG = mm(150 / 2); // DN_s 150
const R_TRYK = mm(125 / 2); // DN_t 125
const A_SUG = mm(140); // a: sugeflangens plan → udløbets centerlinje
const H2 = mm(400); // h_2: akslens centerlinje → trykflangens plan
const H1 = mm(315); // h_1: akslens centerlinje → fodens underside
const F = mm(530); // f: udløbets centerlinje → akselende
const L_ENDE = mm(110); // l: frit akselende
const R_AKSEL = mm(42 / 2); // d_5
const KILE_B = mm(12); // n: kilens bredde
const KILE_TOP = mm(45 - 42 / 2); // t: fra akslens underside til kilens top
const FOD_X = mm(400 / 2); // n_2: boltafstand på tværs
const FOD_B = mm(100); // b: fodens bredde
const FOD_L = mm(200); // m_1: fodens længde langs akslen
const FOD_C = mm(38); // c: fodens tykkelse
const BAGFOD_Z = mm(370); // w: udløbets centerlinje → bagerste fod
const BAGFOD_B = mm(110); // n_3
// Flangernes ydre diameter efter EN 1092-1 (databladet: DIN-flanger, PN 10 eller PN 16 – ens ydre diameter i disse størrelser)
const R_FL_SUG = mm(285 / 2);
const R_FL_TRYK = mm(250 / 2);

// Antaget (ikke i databladet)
const VAEG = 0.04;
const B = 0.16; // halv bredde af spiralhuset
const FL_T = mm(22); // flangetykkelse
const RØR_V = mm(10); // rørvæg
const R0 = 0.56; // spiralhusets inderside ved tungen
const K = 0.2; // så meget spiralen vokser hele vejen rundt
const Y_RØR = 0.8; // hvor den runde trykstuds begynder
// Spiralen starter ved tungen under udløbets venstre væg og slutter under den højre, efter en hel omgang mod uret
const TH0 = Math.PI / 2 + Math.asin(R_TRYK / R0);
const TH1 = 2.5 * Math.PI - Math.asin(R_TRYK / (R0 + K));
const rUd = (th: number) => R0 + (K * (th - TH0)) / (TH1 - TH0);

export const centrifugalpumpe: Komponent = {
  id: 'centrifugalpumpe',
  titel: 'Centrifugalpumpe',
  beskrivelse: 'Enkelttrins centrifugalpumpe med aksialt indløb og lejebuk: pumpehjul, spiralhus, aksel, lejer og tætning – og hvor tryk, flow og effekt hører til.',
  fag: 'Centrifugalpumper',
  formler: '/formler/pumpe/',
  kilde: {
    titel: 'Data booklet NB, NBG, NK, NKG – according to EN 733 or ISO 2858, 60 Hz',
    udgiver: 'Grundfos',
    udgave: '98255748 0812',
    url: 'https://api.grundfos.com/literature/Grundfosliterature-4112587.pdf',
    model: 'NK 125-400 (pumpe med frit akselende, udløb på centerlinjen)',
    maal: [
      'Suge- og trykstudsens nominelle størrelse (DN)',
      'Afstand fra sugeflangen til udløbets centerlinje og fra udløbets centerlinje til akselenden',
      'Akselhøjde over foden og afstand fra akslen til trykflangen',
      'Akselendens diameter og længde og kilens størrelse',
      'Føddernes placering, bredde, længde og tykkelse',
      'Pumpehjulets diameter (største hjul i kurvebladet)',
    ],
    antaget: [
      'Flangernes ydre diameter er taget fra EN 1092-1; databladet angiver kun DIN-flanger i PN 10 eller PN 16',
      'Spiralhusets form og bredde, tungens placering og vægtykkelser',
      'Antal og form af skovle',
      'Lejebukkens form, lejernes placering og tætningshuset',
      'Omløbsretningen (med uret set fra akselenden)',
    ],
  },
  labels: [
    { id: 'hjul', lag: 'dele', navn: 'Pumpehjul', def: 'Den roterende del med skovle. Væsken kommer ind i midten (øjet) og slynges ud mod kanten, så den får fart og tryk. Skovlene er bagudbøjede i forhold til omløbsretningen.' },
    { id: 'spiralhus', lag: 'dele', navn: 'Spiralhus', def: 'Huset omkring pumpehjulet. Kanalen bliver bredere hele vejen rundt mod udløbet, så væskens fart bliver omsat til tryk.' },
    { id: 'sugestuds', lag: 'dele', navn: 'Sugestuds', def: 'Indløbet. Væsken løber ind langs akslen og rammer pumpehjulets øje.' },
    { id: 'trykstuds', lag: 'dele', navn: 'Trykstuds', def: 'Udløbet. Her forlader væsken spiralhuset med højere tryk. På denne pumpe sidder udløbet lodret over akslens centerlinje.' },
    { id: 'aksel', lag: 'dele', navn: 'Aksel', def: 'Overfører drejningsmomentet fra motoren til pumpehjulet.' },
    { id: 'taetning', lag: 'dele', begreb: 'taetning', navn: 'Akseltætning' },
    { id: 'leje', lag: 'dele', navn: 'Lejer', def: 'Bærer akslen og optager de radiale og aksiale kræfter fra pumpehjulet. Kræfterne er mindst, når pumpen kører tæt på bedste virkningsgrad.' },
    { id: 'akselende', lag: 'dele', navn: 'Akselende med kile', def: 'Her sidder koblingen til motoren. Kilen overfører drejningsmomentet. Pumpen og motoren skal være oprettet, så koblingen ikke giver vibrationer og lejeslid.' },
    { id: 'lejebuk', lag: 'dele', navn: 'Lejebuk', def: 'Huset med lejerne bag spiralhuset. Den kan trækkes bagud sammen med aksel og pumpehjul, uden at spiralhuset skal af rørene – så kan pumpehjul og tætning efterses.' },
    { id: 'fod', lag: 'dele', navn: 'Fødder', def: 'Pumpen står på fødder under spiralhuset og under lejebukken og boltes fast til et fundament eller en bundramme sammen med motoren.' },
    {
      id: 'p1', lag: 'tryk', navn: 'Sugetryk', symbol: 'p_1', enhed: 'bar (Pa)',
      def: 'Trykket ved pumpens indløb, målt med et manometer eller vakuummeter på sugestudsen. Falder det for langt, kommer man ned mod damptrykket, og pumpen kan kavitere.',
    },
    {
      id: 'p2', lag: 'tryk', navn: 'Afgangstryk', symbol: 'p_2', enhed: 'bar (Pa)',
      def: 'Trykket ved pumpens udløb, målt på trykstudsen. Sammen med sugetrykket giver det løftehøjden. Ser man bort fra forskellen i hastighed mellem sugestuds og trykstuds, er H ≈ (p₂ − p₁)/(ρ·g) + Δz, hvor Δz er højdeforskellen mellem målepunkterne.',
    },
    { id: 'flow', lag: 'tryk', begreb: 'flow' },
    { id: 'H', lag: 'tryk', begreb: 'loftehojde' },
    { id: 'npsh', lag: 'tryk', begreb: 'NPSHa' },
    { id: 'kavitation', lag: 'tryk', begreb: 'kavitation', def: 'Lavest tryk er der i pumpehjulets øje, lige hvor væsken løber ind på skovlene. Falder trykket her under væskens damptryk, koger væsken og danner dampbobler, som imploderer længere ude, hvor trykket er højere, og slår materiale løs fra skovlene.' },
    {
      id: 'n', lag: 'effekt', begreb: 'affinitet', navn: 'Omdrejningstal', symbol: 'n', enhed: 'o/min (min⁻¹)',
      def: 'Hvor mange omdrejninger akslen drejer pr. minut. Ændres n, følger flow, løftehøjde og effekt affinitetslovene: q ~ n, H ~ n², P ~ n³.',
    },
    {
      id: 'Paksel', lag: 'effekt', begreb: 'pumpeeffekt', navn: 'Akseleffekt', symbol: 'P', enhed: 'W (kW)',
      def: 'Den effekt, motoren leverer til pumpens aksel. Den er større end den hydrauliske effekt, fordi en del går tabt i pumpen som friktion, lækage og hvirvler: P = P_h / η.',
    },
    { id: 'Ph', lag: 'effekt', begreb: 'pumpeeffekt', navn: 'Hydraulisk effekt', symbol: 'P_h', enhed: 'W (kW)' },
    { id: 'eta', lag: 'effekt', begreb: 'virkningsgrad', enhed: 'ingen (ofte i %)' },
  ],

  byg(T) {
    const snitX = new T.Plane(new T.Vector3(-1, 0, 0), 0); // fjerner verdens x > 0
    const snitZ = new T.Plane(new T.Vector3(0, 0, -1), 0); // fjerner verdens z > 0
    const m = materialer(T, { x: [snitX], z: [snitZ] });
    const gruppe = new T.Group();
    const lokal = new T.Group();
    lokal.rotation.y = Math.PI / 2; // lokal z → verdens x
    gruppe.add(lokal);
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material) => {
      const g = new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
      g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
      return new T.Mesh(g, mat);
    };

    // Spiralhusets ydervæg: et bånd langs spiralen
    const N = 120;
    const indre: THREE.Vector2[] = [];
    const ydre: THREE.Vector2[] = [];
    for (let i = 0; i <= N; i++) {
      const th = TH0 + ((TH1 - TH0) * i) / N;
      indre.push(new T.Vector2(rUd(th) * Math.cos(th), rUd(th) * Math.sin(th)));
      ydre.push(new T.Vector2((rUd(th) + VAEG) * Math.cos(th), (rUd(th) + VAEG) * Math.sin(th)));
    }
    const vaeg = new T.ExtrudeGeometry(new T.Shape([...indre, ...[...ydre].reverse()]), { depth: 2 * B, bevelEnabled: false });
    vaeg.translate(0, 0, -B);
    lokal.add(new T.Mesh(vaeg, m.hus));

    // Halsen op til trykstudsen: lodrette vægge over tungen og over spiralens ende
    const yTunge = Math.sqrt(R0 ** 2 - R_TRYK ** 2);
    const yEnde = Math.sqrt((R0 + K) ** 2 - R_TRYK ** 2);
    lokal.add(kasse(-R_TRYK - VAEG, -R_TRYK, yTunge, Y_RØR, -B, B, m.hus), kasse(R_TRYK, R_TRYK + VAEG, yEnde, Y_RØR, -B, B, m.hus));

    // Bagvæg: spiralhusets omrids med hul til akslen
    const omrids = new T.Shape();
    omrids.moveTo(-R_TRYK - VAEG, Y_RØR);
    omrids.lineTo(-R_TRYK - VAEG, yTunge);
    for (const p of ydre) omrids.lineTo(p.x, p.y);
    omrids.lineTo(R_TRYK + VAEG, Y_RØR);
    omrids.holes.push(new T.Path().absarc(0, 0, 0.06, 0, Math.PI * 2, true));
    const bagvaeg = new T.ExtrudeGeometry(omrids, { depth: 0.03, bevelEnabled: false });
    bagvaeg.translate(0, 0, -B - 0.03);
    lokal.add(new T.Mesh(bagvaeg, m.hus));

    // Trykstuds og -flange, lodret over akslen
    const trykrør = cylZ(T, R_TRYK + RØR_V, 0, H2 - FL_T - Y_RØR, m.hus, R_TRYK);
    trykrør.rotation.x = -Math.PI / 2;
    trykrør.position.y = Y_RØR;
    const trykflange = cylZ(T, R_FL_TRYK, 0, FL_T, m.hus, R_TRYK);
    trykflange.rotation.x = -Math.PI / 2;
    trykflange.position.y = H2 - FL_T;
    lokal.add(trykrør, trykflange);

    // Sugestuds og -flange langs akslen
    lokal.add(cylZ(T, R_SUG + RØR_V, B, A_SUG - FL_T, m.husSnitZ, R_SUG), cylZ(T, R_FL_SUG, A_SUG - FL_T, A_SUG, m.husSnitZ, R_SUG));

    // Fødder under spiralhuset (to puder med ben op til huset)
    for (const s of [-1, 1]) {
      lokal.add(kasse(s * FOD_X - FOD_B / 2, s * FOD_X + FOD_B / 2, -H1, -H1 + FOD_C, -FOD_L / 2, FOD_L / 2, m.fod));
      lokal.add(kasse(s * FOD_X - FOD_B / 4, s * FOD_X + FOD_B / 4, -H1 + FOD_C, -0.45, -B, B, m.fod));
    }

    // Pumpehjul: bagskive, nav, seks bagudbøjede skovle og forskive med øje (forskiven er skåret over)
    const hjul = new T.Group();
    hjul.add(cylZ(T, R_HJUL, -0.13, -0.1, m.roterende));
    hjul.add(cylZ(T, 0.08, -0.13, 0.03, m.roterende));
    const forskive = new T.Shape().absarc(0, 0, R_HJUL, 0, Math.PI * 2, false);
    forskive.holes.push(new T.Path().absarc(0, 0, R_SUG + 0.01, 0, Math.PI * 2, true));
    const forGeo = new T.ExtrudeGeometry(forskive, { depth: 0.03, bevelEnabled: false, curveSegments: 48 });
    forGeo.translate(0, 0, 0.1);
    hjul.add(new T.Mesh(forGeo, m.roterende));
    for (let k = 0; k < 6; k++) {
      const pkt: THREE.Vector2[] = [];
      const tilbage: THREE.Vector2[] = [];
      for (let i = 0; i <= 16; i++) {
        const r = 0.16 + ((R_HJUL - 0.16) * i) / 16;
        const v = (k * Math.PI) / 3 - (1.3 * (r - 0.16)) / (R_HJUL - 0.16); // bagudbøjet: drejer modsat omløbet
        const t = 0.014;
        pkt.push(new T.Vector2(r * Math.cos(v) - t * Math.sin(v), r * Math.sin(v) + t * Math.cos(v)));
        tilbage.push(new T.Vector2(r * Math.cos(v) + t * Math.sin(v), r * Math.sin(v) - t * Math.cos(v)));
      }
      const skovl = new T.ExtrudeGeometry(new T.Shape([...pkt, ...tilbage.reverse()]), { depth: 0.2, bevelEnabled: false });
      skovl.translate(0, 0, -0.1);
      hjul.add(new T.Mesh(skovl, m.roterende));
    }
    lokal.add(hjul);

    // Aksel med frit akselende og kile, tætningshus, lejebuk med to kuglelejer, bagerste fod
    const aksel = new T.Group();
    aksel.add(cylZ(T, R_AKSEL, -F, 0, m.staal));
    aksel.add(kasse(-KILE_B / 2, KILE_B / 2, 0, KILE_TOP, -F + mm(10), -F + mm(100), m.staal));
    lokal.add(aksel);
    lokal.add(cylZ(T, 0.1, -0.3, -B - 0.03, m.leje, R_AKSEL + 0.005)); // tætningshus
    const bukSlut = -F + L_ENDE;
    lokal.add(cylZ(T, 0.2, bukSlut, -B - 0.03, m.husSnitZ, 0.17));
    lokal.add(cylZ(T, 0.2, bukSlut, bukSlut + 0.03, m.husSnitZ, R_AKSEL + 0.005));
    lokal.add(kasse(-BAGFOD_B / 2, BAGFOD_B / 2, -H1, -0.19, -BAGFOD_Z - 0.07, -BAGFOD_Z + 0.07, m.fod));
    const kugleBure: THREE.Group[] = [];
    for (const z of [-0.38, -0.85]) {
      lokal.add(cylZ(T, 0.17, z - 0.035, z + 0.035, m.leje, 0.14));
      lokal.add(cylZ(T, 0.08, z - 0.035, z + 0.035, m.leje, R_AKSEL));
      const bur = new T.Group();
      for (let i = 0; i < 9; i++) {
        const kugle = new T.Mesh(new T.SphereGeometry(0.03, 16, 12), m.staal);
        kugle.position.set(0.11 * Math.cos((i * 2 * Math.PI) / 9), 0.11 * Math.sin((i * 2 * Math.PI) / 9), z);
        bur.add(kugle);
      }
      lokal.add(bur);
      kugleBure.push(bur);
    }

    // Manometre på suge- og trykstuds
    const p1 = manometer(T, m, new T.Vector3(0, R_SUG + RØR_V, (B + A_SUG - FL_T) / 2), new T.Vector3(0, 1, 0), new T.Vector3(-1, 0, 0));
    const p2 = manometer(T, m, new T.Vector3(-R_TRYK - RØR_V, (Y_RØR + H2 - FL_T) / 2, 0), new T.Vector3(-1, 0, 0), new T.Vector3(0, 0, 1));
    lokal.add(p1.gruppe, p2.gruppe);

    // Væsken som strømbånd: ind langs akslen og ud gennem pumpehjulet, derefter rundt i spiralhuset og op i
    // trykstudsen. Farven viser trykket: blå ved indløbet, turkis efter pumpehjulet, guld i trykstudsen.
    const sugeKurver: [number, number, number][][] = [];
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      const rr = 0.09;
      const p = (r: number, v: number, z: number): [number, number, number] => [r * Math.cos(v), r * Math.sin(v), z];
      sugeKurver.push([p(rr, a, A_SUG + 0.12), p(rr, a, 0.12), p(0.2, a + 0.35, 0), p(0.42, a + 0.9, 0), p(R_HJUL + 0.02, a + 1.3, 0)]);
    }
    const sug = strømbånd(T, sugeKurver, { start: TRYKFARVER.lav, slut: TRYKFARVER.midt, midtVed: 0.7, radius: 0.035, fart: 0.5, antal: 50, opacitet: 0.85 });
    const spiralKurver: [number, number, number][][] = [0.35, 0.6, 0.85].map((andel, nr) => {
      const z = (nr - 1) * 0.06;
      const pk: [number, number, number][] = [];
      for (let i = 0; i <= 24; i++) {
        const th = TH0 + 0.3 + ((TH1 - TH0 - 0.3) * i) / 24;
        const r = R_HJUL + 0.03 + andel * (rUd(th) - R_HJUL - 0.03);
        pk.push([r * Math.cos(th), r * Math.sin(th), z]);
      }
      const x = (andel - 0.6) * 0.15;
      pk.push([x, Y_RØR, z], [x, H2 + 0.12, z]);
      return pk;
    });
    const spiral = strømbånd(T, spiralKurver, { start: TRYKFARVER.midt, slut: TRYKFARVER.høj, midtVed: 0.5, radius: 0.04, fart: 0.25, antal: 70, opacitet: 0.9 });
    lokal.add(sug.gruppe, spiral.gruppe);

    const OMEGA = 2.2; // rad/s – langsomt, så man kan følge med
    lokal.updateMatrixWorld(true);
    const v = (x: number, y: number, z: number) => lokal.localToWorld(new T.Vector3(x, y, z));
    const ankre = {
      hjul: v(0.3, -0.3, -0.05),
      spiralhus: v(-rUd(Math.PI) - VAEG, -0.05, -0.08),
      sugestuds: v(0, R_SUG + RØR_V, A_SUG - 0.03),
      trykstuds: v(0, H2, 0.05),
      aksel: v(0, R_AKSEL, -0.6),
      taetning: v(0, 0.1, -0.25),
      leje: v(0, 0.17, -0.38),
      lejebuk: v(-0.2, 0.05, -0.62),
      akselende: v(0, KILE_TOP, -F + mm(55)),
      fod: v(-FOD_X, -H1 + FOD_C, 0),
      p1: lokal.localToWorld(p1.midt.clone()),
      p2: lokal.localToWorld(p2.midt.clone()),
      flow: v(0, Y_RØR - 0.05, 0),
      H: v(-0.5, -0.45, 0),
      npsh: v(0, -R_SUG, A_SUG - 0.05),
      kavitation: v(0, 0.12, 0.08),
      n: v(0, -R_AKSEL, -F + mm(30)),
      Paksel: v(0, -R_AKSEL, -F + mm(90)),
      Ph: v(0.05, H2, 0),
      eta: v(-0.45, 0.4, -0.1),
    };

    return {
      gruppe,
      ankre,
      lagObjekter: { tryk: [sug.gruppe, spiral.gruppe] },
      kamera: { position: [1.7, 1.2, 3.0], mål: [-0.35, 0.05, 0] },
      opdater(t) {
        const vinkel = OMEGA * t;
        hjul.rotation.z = vinkel;
        aksel.rotation.z = vinkel;
        for (const bur of kugleBure) bur.rotation.z = 0.4 * vinkel; // kuglerne løber med ca. 40 % af akslens fart
        sug.opdater(t);
        spiral.opdater(t);
      },
    };
  },
};

// Magnetisk-induktiv flowmåler Siemens SITRANS F M MAG 5100 W (7ME6520), DN 125, PN 16, med EPDM-foring og
// fjernmonteret transmitter (kun klemkassen på måleren), tegnet efter Siemens' katalog FI 01 · 2023: måltabellen og
// måltegningen for 7ME6520 DN 50 til 300 (s. 14: indbygningslængde, husets diameter, højden til klemkassens top og
// klemkassens bredde; tegningen viser løfteøjer på flangerne, en hals under klemkassen og forskruningen på siden),
// beskrivelsen (konisk sensor for DN 50 til 300, flanger efter EN 1092-1, elektroder og jordelektrode af Hastelloy) og
// materialelisten. Tegningen er ikke målfast (den gælder alle størrelser), så kun tabellens mål er brugt.
// Siemens viser ikke det indre. Spolerne, polskoene, åget og elektrodernes opbygning er tegnet efter måleprincippet og
// står i kilde.antaget. Husets diameter er lig rørets nominelle ydre diameter, så målerøret må være smallere på midten
// for at give plads til spolerne; det passer med "coned sensor".
// x er rørets akse (strømning mod +x), y er op, og forsiden (z > 0) er skåret væk. Magnetfeltet går lodret (y) mellem
// spolerne, og elektroderne sidder vandret (z), så den bageste elektrode ses gennem boringen.
import type * as THREE from 'three';
import { elstrøm, feltlinjer, materialer, modUret, sekskant, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra måltabellen (7ME6520 NBR- eller EPDM-foring, DN 125). Mål i mm.
const L = 250; // indbygningslængde mellem flangerne
const A = 217; // rørets akse → toppen af klemkassen
const D1 = 140; // husets diameter mellem flangerne
const KASSE_B = 155; // klemkassens bredde over låg og skruer
const DN = 125;
// Flanger efter EN 1092-1, PN 16, DN 125, som kataloget henviser til
const FL_D = 250; // ydre diameter
const FL_K = 210; // boltcirkel
const FL_HUL = 18; // bolthuller
const FL_N = 8;
const FL_T = 22; // tykkelse
// Antaget
const T_HUS = 4; // husets godstykkelse
const R_ENDE = D1 / 2 - T_HUS; // målerørets yderside ved enderne, lige inden for huset
const T_RØR = 2; // målerørets godstykkelse
const FORING = 3; // foringens tykkelse
const R_SMAL = 47; // målerørets inderside i den smalle midte
const X_KEGLE: [number, number] = [32, 75]; // hvor røret går fra smalt til fuld boring
const X_FLANGE = L / 2 - 3; // flangens anlægsflade; foringen lægger sig de sidste tre mm ud over den
const R_SPOLE = 56; // spolevindingernes midte
const X_SPOLE = 26; // spolens halve længde
const V_SPOLE = (55 * Math.PI) / 180; // spolens halve vinkel om røret
const R_BUNDT = 5.5; // vindingsbundtets radius
const R_ÅG: [number, number] = [62, 65.5];
const X_ÅG = 34;
const KASSE = { b: 137, d: 120, y0: 141, h: 52 };

export const flowmaaler: Komponent = {
  id: 'flowmaaler',
  titel: 'Magnetisk-induktiv flowmåler',
  beskrivelse: 'Magnetisk-induktiv flowmåler skåret op på langs. Spolerne over og under røret laver et magnetfelt på tværs af væsken, og når den ledende væske strømmer gennem feltet, opstår en spænding mellem de to elektroder i rørets sider. Spændingen er proportional med hastigheden og dermed med flowet. Røret er smallere på midten, så væsken løber hurtigere forbi elektroderne.',
  fag: 'Centrifugalpumper',
  kilde: {
    titel: 'SITRANS F M MAG 5100 W – Catalog FI 01 · 2023, flow sensors',
    udgiver: 'Siemens',
    udgave: 'FI 01 · 2023',
    url: 'https://cache.industry.siemens.com/dl/files/956/109764956/att_1159125/v1/sitransf_fmmag5100w_fi01_en.pdf',
    model: 'MAG 5100 W, 7ME6520, DN 125, PN 16, EPDM-foring, fjernmonteret transmitter',
    maal: [
      'Indbygningslængden mellem flangerne, husets diameter, højden fra rørets akse til klemkassens top og klemkassens bredde (måltabellen)',
      'Løfteøjer på flangerne, halsen under klemkassen og forskruningen på siden (måltegningen)',
      'Konisk sensor i denne størrelse, flanger efter EN 1092-1, elektroder og jordelektrode af Hastelloy, målerør af rustfrit stål, hus og flanger af kulstofstål og klemkasse af glasfiberforstærket polyamid (beskrivelsen og materialelisten)',
    ],
    antaget: [
      'Siemens viser ikke det indre: målerørets kegle, foringen, sadelspolerne, polskoene, åget, elektrodernes isolering og møtrikker og ledningerne er tegnet efter måleprincippet, og deres mål er antaget',
      'Måltegningen er fælles for flere størrelser og ikke målfast; klemkassens højde og dybde, halsen, løfteøjerne og husets godstykkelse er skaleret efter den',
      'Flangernes mål er taget fra EN 1092-1, PN 16, som kataloget henviser til; boltene er ikke tegnet',
      'Spolestrømmen vendes her langsomt, så den kan følges; den rigtige takt står i kataloget',
      'Transmitteren sidder et andet sted (fjernmonteret) og er ikke tegnet',
    ],
    stykliste: 'Materialelisten og måltegningen i kataloget (hus og flanger, målerør, foring, måle- og jordelektroder, klemkasse og løfteøjer)',
  },
  dele: [
    { navn: 'Hus og flanger', label: 'f_hus' },
    { navn: 'Løfteøjer', label: 'f_loefte' },
    { navn: 'Målerør', label: 'f_maaleroer' },
    { navn: 'Foring', label: 'f_foring' },
    { navn: 'Klemkasse', label: 'f_klemkasse' },
    { navn: 'Hals og fod', label: 'f_hals' },
    { navn: 'Forskruning', label: 'f_forskruning' },
    { navn: 'Magnetspoler', label: 'f_spoler' },
    { navn: 'Polsko og åg', label: 'f_aag' },
    { navn: 'Måleelektroder', label: 'f_elektroder' },
    { navn: 'Jordelektrode', label: 'f_jord' },
  ],
  labels: [
    { id: 'f_hus', lag: 'dele', gruppe: 'Rør og hus', navn: 'Hus og flanger', def: 'Huset af kulstofstål lukker spolerne inde og holder fugt ude. Flangerne boltes ind i rørledningen som et almindeligt rørstykke.' },
    { id: 'f_loefte', lag: 'dele', gruppe: 'Rør og hus', navn: 'Løfteøjer', def: 'Øjerne på flangerne bruges, når måleren løftes på plads, så halsen og klemkassen ikke belastes.' },
    { id: 'f_maaleroer', lag: 'dele', gruppe: 'Rør og hus', navn: 'Målerør', def: 'Røret af rustfrit stål, som væsken løber igennem. Det er umagnetisk, så feltet fra spolerne går igennem det, og det er smallere på midten, så der er plads til spolerne inden for huset.' },
    { id: 'f_foring', lag: 'dele', gruppe: 'Rør og hus', navn: 'Foring', def: 'Et lag gummi på indersiden af målerøret og ud over flangerne. Det isolerer elektroderne fra metallet, så spændingen ikke kortsluttes gennem røret, og det beskytter røret mod væsken.' },
    { id: 'f_klemkasse', lag: 'dele', gruppe: 'Rør og hus', navn: 'Klemkasse', def: 'Her tilsluttes kablerne til spolerne og elektroderne. Transmitteren, der regner spændingen om til flow, sidder et andet sted og er forbundet med kabler gennem forskruningen.' },
    { id: 'f_hals', lag: 'dele', gruppe: 'Rør og hus', navn: 'Hals og fod', def: 'Et rør fra huset op til klemkassen. Ledningerne fra spolerne og elektroderne går op gennem det, og foden bærer klemkassen.' },
    { id: 'f_forskruning', lag: 'dele', gruppe: 'Rør og hus', navn: 'Forskruning', def: 'Kablet til transmitteren føres ind gennem forskruningen, der tætner om kablet og holder det fast.' },
    { id: 'f_spoler', lag: 'dele', gruppe: 'Spoler og elektroder', navn: 'Magnetspoler', def: 'To spoler, der ligger som sadler over og under røret, laver et magnetfelt på tværs af væsken.' },
    { id: 'f_aag', lag: 'dele', gruppe: 'Spoler og elektroder', navn: 'Polsko og åg', def: 'Plader af blødt jern under spolerne og et bånd af jern rundt om dem fører feltet, så det går jævnt gennem væsken og lukker sig uden om.' },
    { id: 'f_elektroder', lag: 'dele', gruppe: 'Spoler og elektroder', navn: 'Måleelektroder', def: 'To elektroder af Hastelloy sidder i rørets sider, vinkelret på feltet. De har kontakt med væsken, er isoleret fra røret og måler spændingen på tværs af røret.' },
    { id: 'f_jord', lag: 'dele', gruppe: 'Spoler og elektroder', navn: 'Jordelektrode', def: 'En ekstra elektrode i bunden, der forbinder væsken med jord, så målingen har et fast referencepunkt.' },
    { id: 'flow', lag: 'tryk', begreb: 'flow' },
    { id: 'f_kegle', lag: 'tryk', navn: 'Hastighed i keglen', def: 'Røret er smallere på midten. Så løber væsken hurtigere forbi elektroderne, og små flow kan måles mere nøjagtigt.' },
    { id: 'f_spolestroem', lag: 'strom', navn: 'Spolestrøm', symbol: 'I', enhed: 'A', def: 'Transmitteren sender strøm gennem spolerne og vender den med fast takt. Feltet vender med, så forstyrrende spændinger ved elektroderne kan trækkes fra. Her vendes strømmen langsomt.' },
    { id: 'f_felt', lag: 'strom', navn: 'Magnetfelt', symbol: 'B', enhed: 'T', def: 'Feltet går lodret gennem væsken mellem de to spoler og lukker sig gennem jernet uden om røret.' },
    { id: 'f_spaending', lag: 'strom', navn: 'Målespænding', symbol: 'U', enhed: 'V', def: 'Spændingen mellem elektroderne vokser med væskens hastighed og skifter fortegn, hver gang feltet vender. Den føres i et skærmet kabel til transmitteren.' },
    { id: 'f_princip', lag: 'strom', navn: 'Måleprincippet', def: 'Væsken er en elektrisk leder, der bevæger sig gennem magnetfeltet. Så opstår der en spænding på tværs af røret, der er proportional med væskens middelhastighed: U = k · B · v · d, hvor d er afstanden mellem elektroderne og k en konstant, der findes ved kalibreringen.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 90; // 1 enhed = 90 mm
    const gruppe = new T.Group();
    // Drejet del om x ud fra et profil [r, x] i mm
    const omX = (profil: [number, number][], mat: THREE.Material) => {
      const pkt = profil.map(([r, x]) => new T.Vector2(mm(r), mm(x)));
      pkt.push(pkt[0].clone());
      const g = new T.LatheGeometry(pkt, 72);
      g.rotateZ(-Math.PI / 2); // drejeaksen y → x
      const me = new T.Mesh(g, mat);
      gruppe.add(me);
      return me;
    };
    const pol = (r: number, φ: number) => new T.Vector2(mm(r * Math.cos(φ)), mm(r * Math.sin(φ)));
    const bue = (r: number, φ0: number, φ1: number, n: number) => Array.from({ length: n + 1 }, (_, i) => pol(r, φ0 + ((φ1 - φ0) * i) / n));
    // Form i rørets tværsnit (u, v) trukket ud langs x: (u, v) → (z = −u, y = v)
    const langsX = (form: THREE.Shape, x0: number, x1: number, mat: THREE.Material) => {
      const me = new T.Mesh(new T.ExtrudeGeometry(modUret(T, form, 96), { depth: mm(x1 - x0), bevelEnabled: false, curveSegments: 96 }), mat);
      me.rotation.y = Math.PI / 2;
      me.position.x = mm(x0);
      gruppe.add(me);
      return me;
    };
    // Rørets inderside (rustfrit) som funktion af x: fuld ved enderne, smal på midten, glat overgang
    const rInd = (x: number) => {
      const a = Math.abs(x);
      if (a <= X_KEGLE[0]) return R_SMAL;
      if (a >= X_KEGLE[1]) return R_ENDE - T_RØR;
      const f = (a - X_KEGLE[0]) / (X_KEGLE[1] - X_KEGLE[0]);
      return R_SMAL + (R_ENDE - T_RØR - R_SMAL) * (0.5 - 0.5 * Math.cos(Math.PI * f));
    };
    const xs = [-X_FLANGE, -X_KEGLE[1], ...Array.from({ length: 9 }, (_, i) => -X_KEGLE[1] + ((X_KEGLE[1] - X_KEGLE[0]) * (i + 1)) / 10), -X_KEGLE[0]];
    const langs = [...xs, ...xs.slice().reverse().map((x) => -x)];

    // Huset mellem flangerne og flangerne med bolthuller og løfteøjer
    const xh = X_FLANGE - FL_T; // husets ende ved flangens inderside
    omX([[D1 / 2 - T_HUS, -xh], [D1 / 2, -xh], [D1 / 2, xh], [D1 / 2 - T_HUS, xh]], m.hus);
    for (const s of [-1, 1]) {
      const fl = new T.Shape(bue(FL_D / 2, 0, 2 * Math.PI, 96));
      fl.holes.push(new T.Path(bue(R_ENDE, 2 * Math.PI, 0, 72)));
      for (let k = 0; k < FL_N; k++) fl.holes.push(new T.Path(bue(FL_HUL / 2, 2 * Math.PI, 0, 20).map((v) => v.add(pol(FL_K / 2, (Math.PI / FL_N) * (2 * k + 1))))));
      langsX(fl, s > 0 ? xh : -X_FLANGE, s > 0 ? X_FLANGE : -xh, m.hus);
      // Løfteøjet: omridset spejles for venstre side og vendes, så det stadig går mod uret, og hullet går med uret
      const omrids = [[102, 68], [102, 121], [80, 121], [74, 113], [74, 86], [84, 68]].map(([x, y]) => new T.Vector2(mm((s * x * xh) / 102), mm(y)));
      const øje = new T.Shape(s > 0 ? omrids : omrids.reverse());
      øje.holes.push(new T.Path(bue(7, 2 * Math.PI, 0, 24).map((v) => v.add(new T.Vector2(mm((s * 88 * xh) / 102), mm(104))))));
      const g = new T.ExtrudeGeometry(øje, { depth: mm(12), bevelEnabled: false });
      g.translate(0, 0, mm(-6));
      gruppe.add(new T.Mesh(g, m.husSnitZ));
    }
    // Målerøret (rustfrit) og foringen (gummi), der også lægger sig ud over flangernes anlægsflader
    omX([...langs.map((x) => [rInd(x), x] as [number, number]), ...langs.slice().reverse().map((x) => [rInd(x) + T_RØR, x] as [number, number])], m.staalSnit);
    omX([
      [R_ENDE - T_RØR - FORING, -L / 2], [90, -L / 2], [90, -X_FLANGE], [R_ENDE - T_RØR, -X_FLANGE],
      ...langs.slice(1, -1).map((x) => [rInd(x), x] as [number, number]),
      [R_ENDE - T_RØR, X_FLANGE], [90, X_FLANGE], [90, L / 2], [R_ENDE - T_RØR - FORING, L / 2],
      ...langs.slice().reverse().map((x) => [rInd(x) - FORING, x] as [number, number]),
    ], m.foring);

    // Spolerne: to sadler af kobber, der ligger på røret over og under den smalle midte, med polsko indeni
    const sadel = (midt: number): [number, number, number][] => {
      const p: [number, number, number][] = [];
      const pkt = (x: number, φ: number): [number, number, number] => [mm(x), mm(R_SPOLE * Math.sin(φ)), mm(-R_SPOLE * Math.cos(φ))];
      for (let i = 0; i <= 12; i++) p.push(pkt(X_SPOLE, midt - V_SPOLE + (2 * V_SPOLE * i) / 12));
      for (let i = 1; i < 6; i++) p.push(pkt(X_SPOLE - (2 * X_SPOLE * i) / 6, midt + V_SPOLE));
      for (let i = 0; i <= 12; i++) p.push(pkt(-X_SPOLE, midt + V_SPOLE - (2 * V_SPOLE * i) / 12));
      for (let i = 1; i < 6; i++) p.push(pkt(-X_SPOLE + (2 * X_SPOLE * i) / 6, midt - V_SPOLE));
      return p;
    };
    // Den nederste spole vikles modsat, så begge spoler giver feltet samme retning (nedad) gennem væsken
    const sadler = [sadel(Math.PI / 2), sadel((3 * Math.PI) / 2).reverse()];
    for (const p of sadler) {
      const kurve = new T.CatmullRomCurve3(p.map(([x, y, z]) => new T.Vector3(x, y, z)), true, 'catmullrom', 0.2);
      gruppe.add(new T.Mesh(new T.TubeGeometry(kurve, 160, mm(R_BUNDT), 12, true), m.kobber));
    }
    for (const midt of [Math.PI / 2, (3 * Math.PI) / 2]) {
      const sko = new T.Shape([...bue(R_SMAL + T_RØR + 0.5, midt - 0.75, midt + 0.75, 24), ...bue(R_SMAL + T_RØR + 2.5, midt + 0.75, midt - 0.75, 24)]);
      langsX(sko, -X_SPOLE + 6, X_SPOLE - 6, m.jern);
    }
    // Åget: et bånd af jern rundt om spolerne, som feltet lukker sig igennem
    omX([[R_ÅG[0], -X_ÅG], [R_ÅG[1], -X_ÅG], [R_ÅG[1], X_ÅG], [R_ÅG[0], X_ÅG]], m.jern);

    // Elektroderne (Hastelloy) i rørets sider ved x = 0, isoleret fra røret, og jordelektroden i bunden
    const rM = rInd(0);
    for (const s of [1, -1]) {
      const lokal = new T.Group();
      lokal.rotation.x = s > 0 ? Math.PI / 2 : -Math.PI / 2; // lokal y peger ud mod ±z
      gruppe.add(lokal);
      const cyl = (r: number, a0: number, a1: number, mat: THREE.Material) => {
        const c = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), mm(a1 - a0), 20), mat);
        c.position.y = mm((a0 + a1) / 2);
        lokal.add(c);
      };
      cyl(6.5, rM - FORING - 1, rM - FORING + 0.4, m.staalSnit); // hovedet stikker lidt ud af foringen, ind i væsken
      cyl(2.5, rM - FORING + 0.4, rM + T_RØR + 9, m.staalSnit);
      cyl(5.5, rM + T_RØR, rM + T_RØR + 4, m.plast); // isolerende bøsning
      const møtrik = sekskant(T, mm(5), mm(rM + T_RØR + 4), mm(rM + T_RØR + 8), m.staalSnit);
      møtrik.rotation.x = -Math.PI / 2;
      lokal.add(møtrik);
    }
    const xJ = 42;
    const rJ = rInd(xJ);
    const jord = new T.Mesh(new T.CylinderGeometry(mm(2.5), mm(2.5), mm(T_RØR + FORING + 8), 16), m.staalSnit);
    jord.position.set(mm(xJ), -mm(rJ - FORING + (T_RØR + FORING + 8) / 2), 0);
    gruppe.add(jord);

    // Halsen, foden under klemkassen og klemkassen af polyamid med låg, klemrække og forskruning
    const yHals = KASSE.y0 - 12;
    // Halsen er et rør, så ledningerne inden i kan ses i snittet
    const halsProfil = [[18, D1 / 2 - 3], [21, D1 / 2 - 3], [21, yHals], [18, yHals], [18, D1 / 2 - 3]].map(([r, y]) => new T.Vector2(mm(r), mm(y)));
    gruppe.add(new T.Mesh(new T.LatheGeometry(halsProfil, 48), m.husSnitZ));
    const fod = new T.Mesh(new T.CylinderGeometry(mm(47), mm(47), mm(12), 48), m.plast);
    fod.position.y = mm(KASSE.y0 - 6);
    gruppe.add(fod);
    const afrundet = (b: number, d: number, r: number) => {
      const s = new T.Shape();
      const [hb, hd, rr] = [mm(b / 2), mm(d / 2), mm(r)];
      s.moveTo(-hb + rr, -hd);
      s.lineTo(hb - rr, -hd);
      s.quadraticCurveTo(hb, -hd, hb, -hd + rr);
      s.lineTo(hb, hd - rr);
      s.quadraticCurveTo(hb, hd, hb - rr, hd);
      s.lineTo(-hb + rr, hd);
      s.quadraticCurveTo(-hb, hd, -hb, hd - rr);
      s.lineTo(-hb, -hd + rr);
      s.quadraticCurveTo(-hb, -hd, -hb + rr, -hd);
      return s;
    };
    const lodret = (form: THREE.Shape, y0: number, y1: number, mat: THREE.Material) => {
      const g = new T.ExtrudeGeometry(modUret(T, form, 12), { depth: mm(y1 - y0), bevelEnabled: false, curveSegments: 12 });
      const me = new T.Mesh(g, mat);
      me.rotation.x = -Math.PI / 2; // (u, v, udtræk) → (x, udtræk, −v): trækkes op langs y
      me.position.y = mm(y0);
      gruppe.add(me);
      return me;
    };
    const væg = afrundet(KASSE.b, KASSE.d, 14);
    væg.holes.push(new T.Path(afrundet(KASSE.b - 8, KASSE.d - 8, 10).getPoints(12).reverse()));
    lodret(væg, KASSE.y0 + 4, KASSE.y0 + KASSE.h, m.plast);
    const bund = afrundet(KASSE.b, KASSE.d, 14);
    bund.holes.push(new T.Path(bue(18, 2 * Math.PI, 0, 32)));
    lodret(bund, KASSE.y0, KASSE.y0 + 4, m.plast);
    lodret(afrundet(KASSE_B, KASSE.d + 6, 16), KASSE.y0 + KASSE.h, A, m.plast); // låget er klemkassens bredeste del
    for (const [sx, sz] of [[1, -1], [-1, -1]]) {
      const skrue = new T.Mesh(new T.CylinderGeometry(mm(5), mm(5), mm(3), 16), m.staal);
      skrue.position.set(mm(sx * (KASSE_B / 2 - 10)), mm(A + 1.5), mm(sz * ((KASSE.d + 6) / 2 - 9)));
      gruppe.add(skrue);
    }
    const klemrække = new T.Mesh(new T.BoxGeometry(mm(70), mm(14), mm(30)), m.ramme);
    klemrække.position.set(0, mm(KASSE.y0 + 4 + 7), 0);
    gruppe.add(klemrække);
    for (let i = 0; i < 6; i++) {
      const s = new T.Mesh(new T.CylinderGeometry(mm(3), mm(3), mm(4), 12), m.bronze);
      s.position.set(mm(-28 + i * 11.2), mm(KASSE.y0 + 4 + 16), 0);
      gruppe.add(s);
    }
    const fk = new T.Group();
    fk.rotation.z = -Math.PI / 2; // lokal y peger mod +x
    fk.position.set(mm(KASSE.b / 2), mm(KASSE.y0 + KASSE.h / 2), 0);
    gruppe.add(fk);
    const møt = sekskant(T, mm(12), 0, mm(8), m.ramme);
    møt.rotation.x = -Math.PI / 2;
    fk.add(møt);
    const hætte = new T.Mesh(new T.CylinderGeometry(mm(9), mm(10), mm(12), 24), m.ramme);
    hætte.position.y = mm(14);
    fk.add(hætte);

    // Ledningerne fra elektroden og spolen op gennem halsen til klemrækken
    const ledning = (pkt: number[][], farve: number) => {
      const kurve = new T.CatmullRomCurve3(pkt.map(([x, y, z]) => new T.Vector3(mm(x), mm(y), mm(z))));
      const me = new T.Mesh(new T.TubeGeometry(kurve, 48, mm(1.2), 6, false), new T.MeshStandardMaterial({ color: farve, roughness: 0.6 }));
      me.userData.åben = true;
      gruppe.add(me);
    };
    const elVej = [[2, 0, -(rM + T_RØR + 9)], [4, 30, -(R_ÅG[0] - 3)], [6, 58, -22], [6, 72, -8], [6, 110, -8], [-6, KASSE.y0 + 4 + 16, -6]];
    ledning(elVej, 0x2f6fb0);
    ledning([[-X_SPOLE, R_SPOLE + R_BUNDT, -2], [-18, 64, -10], [-8, 74, -12], [-8, 110, -12], [-17, KASSE.y0 + 4 + 16, -6]], 0x8b2a2a);
    // Den nederste spole er forbundet med den øverste (i serie): ledningen går bag om røret mellem spolerne og åget
    ledning([[-28, -60, -3], [-33, -52, -30], [-33, 0, -59.5], [-33, 52, -30], [-28, 60, -3]], 0x8b2a2a);

    // Væsken (laget "tryk"): gennem røret, hurtigere i den smalle midte
    const vej = (f: number): [number, number, number][] =>
      [-170, -L / 2, -95, -X_KEGLE[1], -55, -X_KEGLE[0], 0, X_KEGLE[0], 55, X_KEGLE[1], 95, L / 2, 170].map((x) => [mm(x), mm(f * (rInd(Math.min(Math.abs(x), X_FLANGE)) - FORING - 6)), mm(3)]);
    const væske = strømbånd(T, [-0.75, -0.38, 0, 0.38, 0.75].map(vej), { start: TRYKFARVER.midt, radius: mm(5), fart: 0.22, antal: 40, opacitet: 0.8 });
    gruppe.add(væske.gruppe);
    // Strøm og felt (laget "strom"): spolestrømmen, feltet gennem væsken og jernet, og målespændingen til klemkassen
    const spolestrøm = elstrøm(T, sadler, { radius: mm(2.4), lukket: true, fart: 0.12, afstand: mm(30) });
    const rRetur = (R_ÅG[0] + R_ÅG[1]) / 2;
    const felt = feltlinjer(T, [-12, 0, 12].map((x) => {
      const p: [number, number, number][] = [[mm(x), mm(R_SMAL + T_RØR + 3), mm(2)], [mm(x), mm(R_SMAL / 2), mm(2)], [mm(x), 0, mm(2)], [mm(x), -mm(R_SMAL / 2), mm(2)], [mm(x), -mm(R_SMAL + T_RØR + 3), mm(2)]];
      for (let i = 0; i <= 8; i++) {
        const φ = (3 * Math.PI) / 2 + (Math.PI * i) / 8; // ned under røret, rundt om bagsiden i åget og op over
        p.push([mm(x), mm(rRetur * Math.sin(φ)), -mm(rRetur * Math.cos(φ))]);
      }
      return p;
    }), { radius: mm(2.2), afstand: mm(36) });
    const spænding = elstrøm(T, [elVej.map(([x, y, z]) => [mm(x), mm(y), mm(z + 2)] as [number, number, number])], { radius: mm(2), fart: 0.18, afstand: mm(22) });
    const strømLag = new T.Group();
    strømLag.add(spolestrøm.gruppe, felt.gruppe, spænding.gruppe);
    gruppe.add(strømLag);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        f_hus: p(-55, -D1 / 2),
        f_loefte: p((-88 * xh) / 102, 118),
        f_maaleroer: p(-90, R_ENDE - 1),
        f_foring: p(L / 2 - 1.5, 76),
        f_klemkasse: p(-40, A),
        f_hals: p(-20, 100),
        f_forskruning: p(KASSE.b / 2 + 22, KASSE.y0 + KASSE.h / 2),
        f_spoler: p(-X_SPOLE, R_SPOLE),
        f_aag: p(0, R_ÅG[1]),
        f_elektroder: p(0, 0, -(rM - FORING)),
        f_jord: p(xJ, -(rJ - FORING)),
        flow: p(-110, 25, 3),
        f_kegle: p(-45, -22, 3),
        f_spolestroem: p(X_SPOLE, R_SPOLE),
        f_felt: p(-12, -22, 2),
        f_spaending: p(6, 100, -6),
        f_princip: p(68, -34, 2),
      },
      lagObjekter: { tryk: [væske.gruppe], strom: [strømLag] },
      kamera: { position: [2.6, 2.3, 7.6], mål: [0, 0.6, 0] },
      opdater(t) {
        // Spolestrømmen vendes med fast takt (her langsomt); feltet og målespændingen følger med
        const s = Math.tanh(5 * Math.sin((Math.PI * t) / 3));
        væske.opdater(t);
        spolestrøm.opdater(t, s);
        felt.opdater(t, s);
        spænding.opdater(t, s);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(-L / 2, 0), retning: new T.Vector3(-1, 0, 0), dn: DN },
        ud: { punkt: p(L / 2, 0), retning: new T.Vector3(1, 0, 0), dn: DN },
      },
    };
  },
};

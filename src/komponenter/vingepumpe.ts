// Vingepumpe (balanceret, fast slagvolumen) Vickers V20 med ring otte, tegnet efter Danfoss' tekniske information
// "Vickers Vane Pumps V10, V20, V2010, V2020" (BC443078226453en-000101): målene for V20 (s. 14) og slagvolumenet for
// ringen (specifikationerne, s. 7), og reservedelslisten "Vane Type Single Pump V20" (M-2004-S) med sprængtegningen af delene.
// Akslen ligger langs x: dækslet til venstre, ringen i midten, indløbshuset med monteringsflangen til højre, og
// akselenden peger mod højre (x = 0 er monteringsflangens anlægsflade). Begge porte vender op.
// To snit: forsiden (z > 0) er skåret væk på dækslets side af ringens midte, så dækslet, trykpladen og ringen ses på
// langs, og ringen, rotoren og vingerne ses på tværs i ringens midte. Indløbshuset er ikke skåret op.
import type * as THREE from 'three';
import { drej, fjeder, materialer, sekskant, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (V20, ring otte). Mål i mm.
const A = 131.6; // monteringsflangen → dækslets ende
const B = 108.4; // monteringsflangen → udløbets akse
const X_IND = 31; // monteringsflangen → indløbets akse
const FL_T = 12.7; // monteringsflangens tykkelse
const PILOT_D = 82.55; // centreringen (SAE A)
const PILOT_L = 4;
const AKSEL_L = 67.6; // monteringsflangen → akselenden
const AKSEL_D = 19.05;
const FEDER = 4.76; // pasfederen er kvadratisk
const FEDER_L = 41.1;
const T_FEDER = 21.1; // akselens underside → pasfederens overside
const HUL_D = 11.1; // monteringsflangens to huller
const HUL_AFST = 106.3; // afstanden mellem hullerne
const FL_YDRE = 130; // monteringsflangens længde over ørerne
const HUS_D = 95.2; // indløbshuset
const DÆK_B = 55.6; // akslen → dækslets og ringens underkant
const DÆK_TOP = 66; // akslen → dækslets top ved udløbet
const V_SLAG = 26.5e3; // slagvolumen for ring otte, mm³ pr. omdrejning (databladet: kubikcentimeter pr. omdrejning)

// Antaget og målt på tegningen
const L_DÆK = 43.7; // fra dækslets ende (udløbsbossen) til ringen
const L_KROP = 28.6; // dækslets krop under bossen (målt på tegningen)
const DÆK_HALV = 49; // dækslets halve bredde (målt på tegningen)
const Y_KAM = 48; // udløbsbossens underkant
const L_RING = 28.6; // ringens bredde (målt på tegningen)
const X_DÆK = -A;
const X_RING0 = X_DÆK + L_DÆK; // dækslet → ringen
const X_RING1 = X_RING0 + L_RING; // ringen → indløbshuset
const X_MIDT = (X_RING0 + X_RING1) / 2; // tværsnittet
const R_ROTOR = 27.8;
const R_MIN = 28; // ringens lille radius
const BREDDE = L_RING - 0.6; // rotorens og vingernes bredde
const N_VINGER = 12;
const VINGE_T = 2.4;
// Slagvolumen V = 2b (π (R² − r²) − N t (R − r)) for en balanceret pumpe med to sug og to tryk pr. omdrejning, hvor
// vingernes tykkelse t er trukket fra; løst for den store radius R
const NT = N_VINGER * VINGE_T;
const R_MAX = (NT + Math.sqrt(NT ** 2 + 4 * Math.PI * (Math.PI * R_MIN ** 2 - NT * R_MIN + V_SLAG / (2 * BREDDE)))) / (2 * Math.PI);
const R_SLIDS = 15; // slidsernes bund
const Z_BAG = 35; // kanalernes dybde bag snittet i dækslet

export const vingepumpe: Komponent = {
  id: 'vingepumpe',
  titel: 'Vingepumpe',
  beskrivelse: 'Balanceret vingepumpe skåret op: vingerne i rotoren glider ud mod ringens indre kurve, og kamrene mellem dem bliver større ved suget og mindre ved trykket. To sugeområder og to trykområder sidder over for hinanden, så kræfterne på akslen udligner hinanden.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'Vickers Vane Pumps – Single and Double Vane Pumps V10, V20, V2010, V2020 (technical information)',
    udgiver: 'Danfoss (Vickers)',
    udgave: 'BC443078226453en-000101',
    url: 'https://assets.danfoss.com/documents/latest/238666/BC443078226453en-000101.pdf',
    model: 'V20 med ring otte, SAE A-flange, lige aksel med pasfeder, højredrejende',
    maal: [
      'Længden fra monteringsflangen til dækslet og afstanden til udløbet og indløbet (A, B og indløbets afstand)',
      'Monteringsflangens tykkelse, centreringen, hullerne, afstanden mellem dem og længden over ørerne',
      'Akslens diameter og længde, pasfederens størrelse og længde og målet over pasfederen',
      'Indløbshusets diameter og dækslets bredde og højde over og under akslen',
      'Ringens slagvolumen, som ringens radier er regnet ud fra',
    ],
    antaget: [
      'Ringens radier er regnet ud fra slagvolumenet med en rotorbredde som ringens bredde og vingernes tykkelse trukket fra; ringens kurve er tegnet med hvilestykker og bløde overgange',
      'Dækslets krop, bredde og bossen om udløbet og ringens og indløbshusets længder er målt på tegningen',
      'Rotoren, vingerne, trykpladen med bøsning og fjeder og kanalerne i dækslet er tegnet efter sprængtegningens forhold, med flad bagvæg i dækslet',
      'Indløbshuset er ikke skåret op; kanalen fra indløbet til ringen ligger skjult',
    ],
    stykliste: 'Sprængtegningen og tabellerne i reservedelslisten (indløbshus, aksel, leje, akseltætning, ring, rotor, vinger, trykplade, fjeder, dæksel og skruer)',
    bilag: [
      {
        titel: 'Vane Type Single Pump (F3)-V20 Series, Parts Manual (M-2004-S)',
        udgiver: 'Vickers by Danfoss',
        udgave: 'AX449065516535en-000101',
        url: 'https://assets.danfoss.com/documents/latest/249486/AX449065516535en-000101.pdf',
        brugtTil: 'Delene og deres rækkefølge: indløbshus, ring, rotor med vinger, trykplade med bøsning og fjeder, dæksel og skruer',
      },
    ],
  },
  dele: [
    { navn: 'Indløbshus med leje og akseltætning', label: 'vp_hus' },
    { navn: 'Ring', label: 'vp_ring' },
    { navn: 'Rotor', label: 'vp_rotor' },
    { navn: 'Vinger', label: 'vp_rotor' },
    { navn: 'Trykplade med bøsning', label: 'vp_plade' },
    { navn: 'Fjeder', label: 'vp_fjeder' },
    { navn: 'Dæksel med skruer', label: 'vp_daeksel' },
    { navn: 'Aksel med pasfeder', label: 'vp_aksel' },
    { navn: 'Monteringsflange', label: 'vp_flange' },
  ],
  labels: [
    { id: 'vp_hus', lag: 'dele', gruppe: 'Vingepumpe', navn: 'Indløbshus', def: 'Huset har indløbet, lejet og akseltætningen. Olien løber fra indløbet gennem huset til de to sugeområder ved ringen.' },
    { id: 'vp_ring', lag: 'dele', gruppe: 'Vingepumpe', navn: 'Ring', def: 'Ringens indre kurve er ikke rund: den har to lange og to korte radier. Hvor radien vokser, glider vingerne ud, og kamrene suger; hvor den bliver mindre, trykkes olien ud.' },
    { id: 'vp_rotor', lag: 'dele', gruppe: 'Vingepumpe', navn: 'Rotor med vinger', def: 'Rotoren sidder på en tandprofil på akslen og har vinger i slidser. Centrifugalkraften og trykket bag vingerne holder dem ude mod ringen, så kamrene er tætte.' },
    { id: 'vp_plade', lag: 'dele', gruppe: 'Vingepumpe', navn: 'Trykplade', def: 'Pladen ligger an mod ringen og rotoren og har trykportene. Trykket bag den presser den mod rotoren, så den tætter bedre, jo højere trykket er. Bøsningen i pladen bærer akslens ende.' },
    { id: 'vp_fjeder', lag: 'dele', gruppe: 'Vingepumpe', navn: 'Fjeder', def: 'Fjederen holder trykpladen mod ringen ved start, før der er tryk i pumpen.' },
    { id: 'vp_daeksel', lag: 'dele', gruppe: 'Vingepumpe', navn: 'Dæksel', def: 'Dækslet har udløbet og rummet bag trykpladen. Fire skruer holder dæksel, ring og hus sammen, og ved at vende ringen ændres omdrejningsretningen.' },
    { id: 'vp_aksel', lag: 'dele', gruppe: 'Vingepumpe', navn: 'Aksel', def: 'Akslen driver rotoren. Fordi de to trykområder ligger over for hinanden, udligner trykkræfterne hinanden, og lejet skal kun bære den ydre belastning.' },
    { id: 'vp_flange', lag: 'dele', gruppe: 'Vingepumpe', navn: 'Monteringsflange', def: 'Pumpen boltes på motoren eller en lanterne med en standardflange med to huller og en centrering.' },
    { id: 'hydpumpe', lag: 'tryk', begreb: 'hydpumpe' },
    { id: 'hyd-tryk', lag: 'tryk', begreb: 'hyd-tryk' },
    { id: 'lakage', lag: 'tryk', begreb: 'lakage', def: 'Lidt olie siver fra trykkamrene forbi vingerne og siderne af rotoren til sugesiden. Lækagen vokser med trykket og falder med viskositeten, så ydelsen falder lidt ved højt tryk og varm olie.' },
    { id: 'vp_balance', lag: 'tryk', navn: 'Balanceret pumpe', def: 'Med to sugeområder og to trykområder over for hinanden går trykkræfterne på rotoren ud med hinanden. Det giver lang levetid for lejet og tillader højere tryk end i en ubalanceret vingepumpe.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 150; // 1 enhed = 150 mm
    // Hjørnesnit: kun det, der både ligger foran (z > 0) og på dækslets side af ringens midte, er skåret væk
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0), new T.Plane(new T.Vector3(1, 0, 0), -mm(X_MIDT))];
    const m = materialer(T, { x: snit, z: snit, kryds: true });
    const FOR_X: Kile = [Math.PI / 2, (3 * Math.PI) / 2]; // akse langs x: fjerner z > 0 (kun for dele på dækslets side)
    const gruppe = new T.Group();
    const akse = new T.Group();
    akse.rotation.y = Math.PI / 2; // lokal z → verdens x, lokal x → verdens −z
    gruppe.add(akse);
    const drX = (pkt: [number, number][], mat: THREE.Material, kile?: Kile) =>
      drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, kile ? { kile } : {});
    const lodret = (x: number, pkt: [number, number][], mat: THREE.Material) => {
      const g = new T.Group();
      g.position.x = mm(x);
      const l = new T.Group();
      l.rotation.x = -Math.PI / 2; // lokal z → verdens y
      l.add(drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat));
      g.add(l);
      return g;
    };
    const form = (pkt: [number, number][]) => {
      const s = new T.Shape();
      pkt.forEach(([a, b], i) => (i ? s.lineTo(mm(a), mm(b)) : s.moveTo(mm(a), mm(b))));
      s.closePath();
      return s;
    };
    const sti = (pkt: [number, number][]) => {
      const s = new T.Path();
      pkt.forEach(([a, b], i) => (i ? s.lineTo(mm(a), mm(b)) : s.moveTo(mm(a), mm(b))));
      s.closePath();
      return s;
    };
    // Stykke af dækslet i snitplanet (x, y), trukket ud i z fra z0 til z1
    const side = (f: THREE.Shape, z0: number, z1: number, mat: THREE.Material) => {
      const g = new T.ExtrudeGeometry(f, { depth: mm(z1 - z0), bevelEnabled: false });
      g.translate(0, 0, mm(z0));
      return new T.Mesh(g, mat);
    };
    // Tværsnit vinkelret på akslen, trukket ud langs x fra x0 til x1. Formens punkter er (−z, y) i verden, fordi lokal
    // x i aksegruppen er verdens −z; de symmetriske former er ens, og ringens kurve bygges med −z
    const tværs = (f: THREE.Shape, x0: number, x1: number, mat: THREE.Material, gr: THREE.Object3D = akse) => {
      const g = new T.ExtrudeGeometry(f, { depth: mm(x1 - x0), bevelEnabled: false, curveSegments: 32 });
      g.translate(0, 0, mm(x0));
      const mesh = new T.Mesh(g, mat);
      gr.add(mesh);
      return mesh;
    };
    const cirkel = (z: number, y: number, r: number, n = 48) => sti(Array.from({ length: n }, (_, i) => [z + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI)] as [number, number]));
    // Afrundet rektangel i (z, y)
    const rektangel = (z0: number, z1: number, y0: number, y1: number, r: number) => {
      const s = new T.Shape();
      s.moveTo(mm(z0 + r), mm(y0));
      s.lineTo(mm(z1 - r), mm(y0));
      s.absarc(mm(z1 - r), mm(y0 + r), mm(r), -Math.PI / 2, 0, false);
      s.lineTo(mm(z1), mm(y1 - r));
      s.absarc(mm(z1 - r), mm(y1 - r), mm(r), 0, Math.PI / 2, false);
      s.lineTo(mm(z0 + r), mm(y1));
      s.absarc(mm(z0 + r), mm(y1 - r), mm(r), Math.PI / 2, Math.PI, false);
      s.lineTo(mm(z0), mm(y0 + r));
      s.absarc(mm(z0 + r), mm(y0 + r), mm(r), Math.PI, (3 * Math.PI) / 2, false);
      return s;
    };

    // Ringens kurve: radius som funktion af vinklen α i (z, y) fra +z mod +y. Lille radius ved −45° og 135°, stor
    // ved 45° og −135°: med α voksende (højredrejende set fra akselenden) suger kamrene foran og bagved og trykker
    // oppe og nede. Hvilestykker på ti grader, bløde overgange imellem.
    const kurve = (α: number) => {
      const g = (((α + Math.PI / 4) % Math.PI) + Math.PI) % Math.PI; // 0 ved lille radius
      const hv = (10 * Math.PI) / 180;
      const op = Math.PI / 2 - 2 * hv;
      const blød = (u: number) => (1 - Math.cos(Math.PI * u)) / 2;
      if (g < hv) return R_MIN;
      if (g < hv + op) return R_MIN + (R_MAX - R_MIN) * blød((g - hv) / op);
      if (g < Math.PI / 2 + hv) return R_MAX;
      if (g < Math.PI / 2 + hv + op) return R_MAX - (R_MAX - R_MIN) * blød((g - Math.PI / 2 - hv) / op);
      return R_MIN;
    };

    // Indløbshuset (helt), monteringsflangen og centreringen
    akse.add(drX([[0.01, X_RING1], [HUS_D / 2, X_RING1], [HUS_D / 2, -FL_T], [0.01, -FL_T]], m.hus));
    gruppe.add(lodret(-X_IND, [[16, 30], [24, 30], [24, HUS_D / 2 + 9.4], [16, HUS_D / 2 + 9.4]], m.hus)); // indløbets boss
    // Flangen: rundt om huset og to ører med huller; tangenterne mellem cirklerne beregnes
    const R0 = HUS_D / 2;
    const zØre = HUL_AFST / 2;
    const R1 = FL_YDRE / 2 - zØre;
    const φT = Math.acos((R0 - R1) / zØre);
    const flange = new T.Shape();
    flange.absarc(0, 0, mm(R0), φT, Math.PI - φT, false);
    flange.absarc(mm(-zØre), 0, mm(R1), Math.PI - φT, Math.PI + φT, false);
    flange.absarc(0, 0, mm(R0), Math.PI + φT, 2 * Math.PI - φT, false);
    flange.absarc(mm(zØre), 0, mm(R1), -φT, φT, false);
    flange.holes.push(cirkel(0, 0, AKSEL_D / 2 + 0.2), cirkel(-zØre, 0, HUL_D / 2, 24), cirkel(zØre, 0, HUL_D / 2, 24));
    tværs(flange, -FL_T, 0, m.hus);
    akse.add(drX([[AKSEL_D / 2 + 0.2, 0], [PILOT_D / 2, 0], [PILOT_D / 2, PILOT_L], [AKSEL_D / 2 + 0.2, PILOT_L]], m.hus));

    // Ringen med den indre kurve og huller til skruerne
    const nK = 240;
    const kurvePkt = Array.from({ length: nK }, (_, i) => {
      const α = (i / nK) * 2 * Math.PI;
      const r = kurve(α);
      return [-r * Math.cos(α), r * Math.sin(α)] as [number, number];
    });
    const ringForm = rektangel(-51.5, 51.5, -51.5, 51.5, 12);
    ringForm.holes.push(sti(kurvePkt));
    const SKRUE = 41;
    for (const [zs, ys] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) ringForm.holes.push(cirkel(zs * SKRUE, ys * SKRUE, 5.6, 24));
    tværs(ringForm, X_RING0, X_RING1, m.staalSnit);

    // Rotoren med slidser og vingerne; drejer om x
    const rotor = new T.Group();
    const rotorAkse = new T.Group();
    rotorAkse.rotation.y = Math.PI / 2;
    rotor.add(rotorAkse);
    gruppe.add(rotor);
    const rotorPkt: [number, number][] = [];
    const yS = VINGE_T / 2 + 0.05; // slidsens halve bredde
    for (let i = 0; i < N_VINGER; i++) {
      const a = (i / N_VINGER) * 2 * Math.PI;
      const u = [-Math.cos(a), Math.sin(a)]; // formens punkter er (−z, y): slidsen står ved vinklen a i verden
      const v = [Math.sin(a), Math.cos(a)];
      const rU = Math.sqrt(R_ROTOR ** 2 - yS ** 2);
      const p = (r: number, s: number) => [r * u[0] + s * v[0], r * u[1] + s * v[1]] as [number, number];
      rotorPkt.push(p(rU, -yS), p(R_SLIDS, -yS), p(R_SLIDS, yS), p(rU, yS));
      const næste = ((i + 1) / N_VINGER) * 2 * Math.PI;
      const δ = Math.asin(yS / R_ROTOR);
      for (let k = 1; k < 6; k++) {
        const b = a + δ + ((næste - a - 2 * δ) * k) / 6;
        rotorPkt.push([-R_ROTOR * Math.cos(b), R_ROTOR * Math.sin(b)]);
      }
    }
    const rotorForm = form(rotorPkt);
    rotorForm.holes.push(cirkel(0, 0, AKSEL_D / 2 + 0.1));
    tværs(rotorForm, X_RING0 + 0.3, X_RING1 - 0.3, m.roterende, rotorAkse);
    const vinger: { mesh: THREE.Mesh; a: number }[] = [];
    for (let i = 0; i < N_VINGER; i++) {
      const a = (i / N_VINGER) * 2 * Math.PI;
      const vinge = new T.Mesh(new T.BoxGeometry(mm(BREDDE), mm(12), mm(VINGE_T)), m.staalSnit);
      vinge.rotation.x = Math.PI / 2 - a; // lokal y langs radien (z = cos a, y = sin a)
      vinge.position.x = mm(X_MIDT);
      rotor.add(vinge);
      vinger.push({ mesh: vinge, a });
    }

    // Trykpladen med bøsning og trykporte (oppe og nede), fjederen bag den og dækslet med rummet bag pladen
    const X_PLADE0 = X_RING0 - 8;
    const X_BUND = X_RING0 - 22; // bunden af boringen i dækslet
    const pladeForm = new T.Shape().absarc(0, 0, mm(32), 0, 2 * Math.PI, false);
    pladeForm.holes.push(cirkel(0, 0, 11));
    for (const s of [1, -1]) {
      const b0 = s * (Math.PI / 2) - (25 * Math.PI) / 180;
      const b1 = s * (Math.PI / 2) + (25 * Math.PI) / 180;
      const port: [number, number][] = [];
      for (let k = 0; k <= 12; k++) port.push([31 * Math.cos(b0 + ((b1 - b0) * k) / 12), 31 * Math.sin(b0 + ((b1 - b0) * k) / 12)]);
      for (let k = 12; k >= 0; k--) port.push([28 * Math.cos(b0 + ((b1 - b0) * k) / 12), 28 * Math.sin(b0 + ((b1 - b0) * k) / 12)]);
      pladeForm.holes.push(sti(port));
    }
    tværs(pladeForm, X_PLADE0, X_RING0, m.lejeSnit);
    akse.add(drX([[11, X_BUND + 6], [13, X_BUND + 6], [13, X_PLADE0], [11, X_PLADE0]], m.lejeSnit, FOR_X)); // navet
    akse.add(drX([[AKSEL_D / 2 + 0.05, X_BUND + 6], [11, X_BUND + 6], [11, X_RING0], [AKSEL_D / 2 + 0.05, X_RING0]], m.bronze, FOR_X)); // bøsningen
    const fj = new T.Group();
    fj.add(fjeder(T, mm(17), mm(1.4), mm(X_BUND + 1.4), mm(X_PLADE0 - 1.4), 4, m.fjeder, FOR_X));
    akse.add(fj);
    // Dækslet i snitplanet: krop og bossen om udløbet foroven i stykker af gods om rummet bag pladen og udløbskanalen;
    // bag dem en mørk bagvæg og dækslets bagside
    const X_KROP = X_RING0 - L_KROP; // dækslets bagside under bossen
    const xP0 = -B - 7;
    const xP1 = -B + 7;
    const Y_PLADE = DÆK_TOP - 10; // toppladen med udløbets runde boring
    const rum = 32.5;
    const dæk = [
      form([[X_KROP, -DÆK_B], [X_RING0, -DÆK_B], [X_RING0, -rum], [X_BUND, -rum], [X_BUND, rum], [xP0, rum], [xP0, Y_PLADE], [X_DÆK, Y_PLADE], [X_DÆK, Y_KAM], [X_KROP, Y_KAM]]),
      form([[xP1, rum], [X_RING0, rum], [X_RING0, Y_PLADE], [xP1, Y_PLADE]]),
    ];
    for (const f of dæk) gruppe.add(side(f, -Z_BAG, 6, m.hus));
    // Toppladen: vandret plade i (x, −z) med hul til udløbet, trukket op langs y
    const top = new T.Shape();
    top.moveTo(mm(X_DÆK), mm(-6));
    top.lineTo(mm(X_RING0), mm(-6));
    top.lineTo(mm(X_RING0), mm(Z_BAG));
    top.lineTo(mm(X_DÆK), mm(Z_BAG));
    top.closePath();
    top.holes.push(cirkel(-B, 0, 9.5));
    const topGeo = new T.ExtrudeGeometry(top, { depth: mm(DÆK_TOP - Y_PLADE), bevelEnabled: false, curveSegments: 32 });
    topGeo.translate(0, 0, mm(Y_PLADE));
    const topGr = new T.Group();
    topGr.rotation.x = -Math.PI / 2; // lokal y → verdens −z, lokal z → verdens y
    topGr.add(new T.Mesh(topGeo, m.hus));
    gruppe.add(topGr);
    const mørk = m.hus.clone();
    mørk.color.setHex(0x7d838c);
    gruppe.add(side(form([[xP0 - 0.5, -rum - 0.5], [X_RING0 - 0.3, -rum - 0.5], [X_RING0 - 0.3, Y_PLADE], [xP0 - 0.5, Y_PLADE]]), -Z_BAG, -Z_BAG + 1, mørk));
    // Dækslets krop bag snittet; bossen (lige så bred som stykkerne) har sin bagside i stykkerne
    const dækBag = m.hus.clone();
    dækBag.clipIntersection = false;
    dækBag.clippingPlanes = [new T.Plane(new T.Vector3(0, 0, -1), mm(-Z_BAG))];
    tværs(rektangel(-DÆK_HALV, DÆK_HALV, -DÆK_B, Y_KAM, 8), X_KROP, X_RING0, dækBag);
    // Skruerne gennem dæksel og ring ind i huset, med hovederne bag på dækslet
    for (const [zs, ys] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) {
      const skaft = new T.Mesh(new T.CylinderGeometry(mm(5.4), mm(5.4), mm(X_RING1 + 14 - X_KROP), 16), m.staalSnit);
      skaft.rotation.z = Math.PI / 2;
      skaft.position.set(mm((X_KROP + X_RING1 + 14) / 2), mm(ys * SKRUE), mm(zs * SKRUE));
      const hoved = sekskant(T, mm(7), mm(X_KROP - 8), mm(X_KROP), m.staalSnit);
      const hovedGr = new T.Group();
      hovedGr.rotation.y = Math.PI / 2;
      hovedGr.add(hoved);
      hoved.position.set(mm(-zs * SKRUE), mm(ys * SKRUE), 0);
      gruppe.add(skaft, hovedGr);
    }

    // Akslen fra bøsningen til akselenden med pasfeder; skåret som rotoren, så den ikke dækker tværsnittet
    const aksel = new T.Group();
    const akselAkse = new T.Group();
    akselAkse.rotation.y = Math.PI / 2;
    akselAkse.add(drej(T, ([[0.01, X_BUND + 6], [AKSEL_D / 2, X_BUND + 6], [AKSEL_D / 2, AKSEL_L], [0.01, AKSEL_L]] as [number, number][]).map(([r, x]) => [mm(r), mm(x)] as [number, number]), m.roterende));
    aksel.add(akselAkse);
    const feder = new T.Mesh(new T.BoxGeometry(mm(FEDER_L), mm(FEDER), mm(FEDER)), m.roterendeHel);
    feder.position.set(mm(AKSEL_L - 3 - FEDER_L / 2), mm(T_FEDER - AKSEL_D / 2 - FEDER / 2), 0); // toppen i målet over pasfederen
    aksel.add(feder);
    gruppe.add(aksel);

    // Olien: ned i indløbet og gennem huset (skjult) til sugeområdet foran, med kamrene rundt til trykområdet foroven,
    // gennem trykporten i pladen til rummet bag den og op i udløbet
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const xT = X_MIDT - 0.8; // lige foran tværsnittet
    const rK = (α: number) => (kurve(α) + R_ROTOR) / 2;
    const bue = Array.from({ length: 9 }, (_, i) => {
      const α = (-10 + (i * 95) / 8) * (Math.PI / 180);
      return [xT, rK(α) * Math.sin(α), rK(α) * Math.cos(α)];
    });
    const olie = strømbånd(T, [P([
      [-X_IND, 120, 0], [-X_IND, HUS_D / 2 + 9, 0], [-X_IND, 36, 8], [X_RING1 - 2, 8, 28.9], [X_RING1 - 10, -3, rK(-0.2)],
      ...bue, [X_MIDT - 6, rK(Math.PI / 2), -0.8], [X_RING0 + 1, rK(Math.PI / 2), -0.8], [X_PLADE0 + 2, 29.5, -0.8],
      [X_PLADE0 - 4, 26, -2], [-B + 2, 28, -2], [-B, 36, -0.8], [-B, DÆK_TOP, -0.8], [-B, DÆK_TOP + 50, -0.8],
    ])], { start: TRYKFARVER.lav, midt: TRYKFARVER.midt, slut: TRYKFARVER.høj, midtVed: 0.45, radius: mm(1.1), fart: 0.25, antal: 16, opacitet: 0.9 });
    gruppe.add(olie.gruppe);

    // Stillingen: rotoren drejer, og hver vinge går ud til ringens kurve ved sin vinkel
    const stil = (φ: number) => {
      rotor.rotation.x = -φ; // α vokser (højredrejende set fra akselenden)
      for (const { mesh, a } of vinger) {
        const rSpids = kurve(a + φ) - 0.05;
        const rc = rSpids - 6;
        mesh.position.y = mm(rc * Math.sin(a));
        mesh.position.z = mm(rc * Math.cos(a));
      }
      aksel.rotation.x = -φ;
    };
    stil(0);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        vp_hus: p(-38, 20, Math.sqrt((HUS_D / 2) ** 2 - 20 ** 2)),
        vp_ring: p(X_MIDT, 42, 24),
        vp_rotor: p(X_MIDT, 0, 12),
        vp_plade: p(X_PLADE0 + 4, 20),
        vp_fjeder: p(X_BUND + 7.7, 17),
        vp_daeksel: p(X_RING0 - L_KROP + 3, 0),
        vp_aksel: p(AKSEL_L, 0, 0),
        vp_flange: p(-FL_T, 8, 56),
        hydpumpe: p(xT, rK(0.6) * Math.sin(0.6), rK(0.6) * Math.cos(0.6)),
        'hyd-tryk': p(-B, DÆK_TOP + 25, -0.8),
        lakage: p(X_RING0 + 6, rK(Math.PI / 2), -0.8),
        vp_balance: p(X_MIDT, -kurve(-Math.PI / 2) - 3, 2),
      },
      lagObjekter: { tryk: [olie.gruppe] },
      kamera: { position: [-1.55, 0.7, 1.3], mål: [-0.35, 0, 0.05] },
      opdater(t) {
        stil(t * 1.6);
        olie.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(-X_IND, HUS_D / 2 + 9.4), retning: new T.Vector3(0, 1, 0), dn: 32 },
        ud: { punkt: p(-B, DÆK_TOP), retning: new T.Vector3(0, 1, 0), dn: 20 },
      },
    };
  },
};

// Drejevinge-styremaskine (rotary vane) med to vinger, Damen BRV100-2. De ydre mål og data er fra Damen Marine
// Components' brochure "Seagoing steering gear" (rotary vane data sheet): rorstammens største diameter, rorvinklen,
// momentet, husets diameter og højde og forbindelsen med klemring. Brochuren har ikke et snit, så vingerne, navet,
// tætningerne og rorbæreren er tegnet efter den almindelige opbygning; det står i kilde.antaget.
// y er højden fra fundamentet, og rorstammens akse er y-aksen. Vinklen φ regnes fra +x mod +z. Den øverste forreste
// fjerdedel (z > 0 og over snittet) er skåret væk, så kamrene ses ovenfra som på en vandret snittegning.
import type * as THREE from 'three';
import { drej, materialer, sekskant, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (BRV100-2). Mål i mm.
const D = 760; // husets diameter
const H = 474; // husets højde
const D_STAMME = 240; // rorstammens største diameter
const MAX_VINKEL = 65; // grader til hver side

// Antaget: kamre, vinger og nav
const R_HUS = D / 2;
const R_STATOR = 310; // husets indervæg (kammerets ydre radius)
const R_NAV = 175; // rotornavets radius
const Y_KAMMER: [number, number] = [70, 390]; // kammerets bund og loft
const Y_DÆKSEL = 450; // dækslets top; klemringen ligger over den op til H
const V_ROTOR = 22; // rotorvingens bredde i grader
const V_STATOR = 26; // statorvingens bredde i grader
const Y_SNIT = 230; // det vandrette snit
const VINKEL = Math.min(35, MAX_VINKEL); // rorudslaget i animationen (grader til hver side)
// Rotorvingen kan dreje fra 0° til statorvingen ved 90°: 90 − 13 − 11 = 66°, så den største rorvinkel er plads

export const styremaskine: Komponent = {
  id: 'styremaskine',
  titel: 'Styremaskine (drejevinge)',
  beskrivelse: 'Drejevinge-styremaskine skåret op: rotoren sidder på rorstammen og har to vinger, som drejer i kamre mellem husets to faste vinger. Olie under tryk i det ene par kamre drejer rotoren, mens olien fra det andet par løber tilbage.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'Seagoing steering gear (brochure, rotary vane data sheet)',
    udgiver: 'Damen Marine Components',
    udgave: '2024',
    url: 'https://damenmc.com/wp-content/uploads/2024/07/Seagoing-steering-gear-EN.pdf',
    model: 'BRV100-2: to vinger, forbindelse til rorstammen med klemring',
    maal: [
      'Husets diameter og højde',
      'Rorstammens største diameter',
      'Rorvinklen til hver side og momentet',
      'Forbindelsen til rorstammen med klemring og den indbyggede rorbærer',
    ],
    antaget: [
      'Brochuren har ikke et snit: kamrene, rotorvingerne, statorvingerne, navet, tætningerne, rorbæreren og dækslets bolte er tegnet efter den almindelige opbygning af en drejevinge-styremaskine med to vinger',
      'Vingernes bredde er valgt, så rotoren kan dreje den fulde rorvinkel til hver side',
      'Olietilslutningerne er placeret ud for kamrene; kanalerne, der forbinder de to kamre i hvert par, er ikke tegnet',
      'Animationen bruger et mindre rorudslag end det største',
    ],
    stykliste: 'Databladet og fotoet i brochuren; delene efter den almindelige opbygning',
  },
  dele: [
    { navn: 'Hus (stator) med bund', label: 'sm_hus' },
    { navn: 'Rotor med nav', label: 'sm_rotor' },
    { navn: 'Rotorvinger', label: 'sm_rotorvinge' },
    { navn: 'Statorvinger (faste vinger)', label: 'sm_statorvinge' },
    { navn: 'Tætninger på vingerne', label: 'sm_taetning' },
    { navn: 'Rorstamme', label: 'sm_stamme' },
    { navn: 'Klemring', label: 'sm_klemring' },
    { navn: 'Rorbærer', label: 'sm_baerer' },
    { navn: 'Dæksel med bolte', label: 'sm_daeksel' },
    { navn: 'Olietilslutninger', label: 'sm_port' },
    { navn: 'Rorvinkelviser', label: 'sm_viser' },
  ],
  labels: [
    { id: 'sm_hus', lag: 'dele', gruppe: 'Styremaskine', navn: 'Hus', def: 'Huset er boltet til fundamentet og optager momentet. Indvendig danner det kamrene sammen med navet, bunden og dækslet.' },
    { id: 'sm_rotor', lag: 'dele', gruppe: 'Styremaskine', navn: 'Rotor', def: 'Rotoren sidder fast på rorstammen og drejer med roret. Navet er lejret i bunden og i dækslet.' },
    { id: 'sm_rotorvinge', lag: 'dele', gruppe: 'Styremaskine', navn: 'Rotorvinge', def: 'Olien trykker på vingens ene side. Trykket gange vingens areal gange armen ud til vingens midte giver momentet på rorstammen.' },
    { id: 'sm_statorvinge', lag: 'dele', gruppe: 'Styremaskine', navn: 'Statorvinge', def: 'De faste vinger deler rummet i kamre og virker som stop, så roret ikke kan dreje længere end den største rorvinkel.' },
    { id: 'sm_taetning', lag: 'dele', gruppe: 'Styremaskine', navn: 'Tætninger', def: 'Tætninger på vingernes spidser og kanter holder trykket i kamrene. Slidte tætninger giver indre lækage, så roret driver.' },
    { id: 'sm_stamme', lag: 'dele', gruppe: 'Styremaskine', navn: 'Rorstamme', def: 'Stammen går fra roret op gennem rorstammens leje og styremaskinen. Den overfører momentet til roret.' },
    { id: 'sm_klemring', lag: 'dele', gruppe: 'Styremaskine', navn: 'Klemring', def: 'Klemringen spænder navet fast på den cylindriske rorstamme ved friktion, så der ikke skal bruges kiler.' },
    { id: 'sm_baerer', lag: 'dele', gruppe: 'Styremaskine', navn: 'Rorbærer', def: 'Rorbæreren i bunden bærer rorets og stammens vægt og optager de lodrette og vandrette kræfter fra roret.' },
    { id: 'sm_daeksel', lag: 'dele', gruppe: 'Hus og tilslutning', navn: 'Dæksel', def: 'Dækslet er boltet på huset og lukker kamrene foroven. Navet går op gennem dækslet med en tætning.' },
    { id: 'sm_port', lag: 'dele', gruppe: 'Hus og tilslutning', navn: 'Olietilslutninger', def: 'Hydraulikpumpen sender olie til det ene par kamre og tager den fra det andet. Retningen styres af en retningsventil fra styrepulten eller autopiloten.' },
    { id: 'sm_viser', lag: 'dele', gruppe: 'Hus og tilslutning', navn: 'Rorvinkelviser', def: 'Viseren på stammens top viser rorets vinkel og driver rorvinkelgiveren, der melder vinklen til broen.' },
    { id: 'sm_moment', lag: 'tryk', navn: 'Moment', def: 'Momentet er proportionalt med olietrykket. Med to vinger arbejder to kamre ad gangen, og de modsatte kamre tømmes.' },
    { id: 'sm_kammer', lag: 'tryk', navn: 'Kamre', def: 'Der er fire kamre. To diagonale kamre er forbundet og får tryk sammen, så kræfterne på rotoren går ud mod hinanden og ikke belaster lejerne.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 250; // 1 enhed = 250 mm
    // Planernes afstand fra origo i modellens enheder
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0), new T.Plane(new T.Vector3(0, -1, 0), mm(Y_SNIT))];
    const m = materialer(T, { x: snit, z: snit, kryds: true });
    const gruppe = new T.Group();
    // Drejede dele om den lodrette akse (hele, skåret af materialets planer)
    const lodGruppe = (mål: THREE.Object3D) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2; // lokal z → verdens y
      mål.add(g);
      return g;
    };
    const lod = lodGruppe(gruppe);
    const dr = (pkt: [number, number][], mat: THREE.Material, g: THREE.Object3D = lod) => g.add(drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat));
    // Ringsektor fra r0 til r1 og vinkel φ0 til φ1 (grader), trukket op fra y0 til y1
    const sektor = (r0: number, r1: number, φ0: number, φ1: number, y0: number, y1: number, mat: THREE.Material, mål: THREE.Object3D) => {
      const f = new T.Shape();
      const n = 12;
      const p = (r: number, φ: number) => [mm(r * Math.cos((φ * Math.PI) / 180)), -mm(r * Math.sin((φ * Math.PI) / 180))] as [number, number];
      for (let i = 0; i <= n; i++) {
        const [a, b] = p(r1, φ0 + ((φ1 - φ0) * i) / n);
        if (i) f.lineTo(a, b);
        else f.moveTo(a, b);
      }
      for (let i = n; i >= 0; i--) f.lineTo(...p(r0, φ0 + ((φ1 - φ0) * i) / n));
      f.closePath();
      const g = new T.ExtrudeGeometry(f, { depth: mm(y1 - y0), bevelEnabled: false });
      g.translate(0, 0, mm(y0));
      const me = new T.Mesh(g, mat);
      me.rotation.x = -Math.PI / 2; // formens (a, b) → verdens (x, −z), ekstrudering → y
      mål.add(me);
      return me;
    };

    const hus = m.hus.clone();
    hus.color.setHex(0xe7e9ec); // huset er hvidt som på fotoet
    const rotorMat = m.roterende;
    const stammeMat = m.staalSnit;
    const [yB, yL] = Y_KAMMER;
    const rBor = D_STAMME / 2;

    // Huset: bund med rorbærer, ring (stator) og dæksel med boring til navet
    dr([[rBor + 5, 0], [R_HUS, 0], [R_HUS, yB], [R_NAV + 2, yB], [R_NAV + 2, yB - 20], [rBor + 5, yB - 20]], hus);
    // Husets ring; ud for olietilslutningerne er der et hul i væggen
    const yPort: [number, number] = [Y_SNIT - 22, Y_SNIT + 22];
    dr([[R_STATOR, yB], [R_HUS, yB], [R_HUS, yPort[0]], [R_STATOR, yPort[0]]], hus);
    dr([[R_STATOR, yPort[1]], [R_HUS, yPort[1]], [R_HUS, yL], [R_STATOR, yL]], hus);
    const hul = (22 / ((R_STATOR + R_HUS) / 2)) * (180 / Math.PI);
    for (const [a, b] of [[60 + hul, 120 - hul], [120 + hul, 360 + 60 - hul]]) sektor(R_STATOR, R_HUS, a, b, yPort[0], yPort[1], hus, gruppe);
    dr([[R_NAV + 2, yL], [R_HUS, yL], [R_HUS, Y_DÆKSEL], [R_NAV + 2, Y_DÆKSEL]], hus);
    // Statorvingerne ved ±90° (fast i huset), med tætningen ind mod navet
    for (const φ of [90, 270]) sektor(R_NAV + 4, R_STATOR, φ - V_STATOR / 2, φ + V_STATOR / 2, yB, yL, hus, gruppe);
    // Rorbæreren: en bronzering på bundens afsats under navet
    const bronze = m.bronze;
    dr([[rBor + 5, yB - 20], [R_NAV + 2, yB - 20], [R_NAV + 2, yB - 8], [rBor + 5, yB - 8]], bronze);
    // Dækslets bolte og to løfteøjer
    for (let i = 0; i < 24; i++) {
      const v = (i * Math.PI) / 12 + Math.PI / 24;
      const b = new T.Group();
      b.position.set(mm(350 * Math.cos(v)), 0, mm(350 * Math.sin(v)));
      b.rotation.x = -Math.PI / 2;
      b.add(sekskant(T, mm(14), mm(Y_DÆKSEL), mm(Y_DÆKSEL + 14), m.staalSnit));
      gruppe.add(b);
    }
    for (const s of [1, -1]) {
      const øje = new T.Mesh(new T.TorusGeometry(mm(22), mm(7), 12, 32), m.staalSnit);
      øje.position.set(mm(s * 200), mm(Y_DÆKSEL + 31), mm(-150));
      gruppe.add(øje);
      const fod = new T.Mesh(new T.CylinderGeometry(mm(9), mm(9), mm(4), 16), m.staalSnit); // øjebolten skruet i dækslet
      fod.position.set(mm(s * 200), mm(Y_DÆKSEL + 2), mm(-150));
      gruppe.add(fod);
    }
    // Olietilslutningerne ud for kamrene ved 60° og 120° (flanger på husets side)
    for (const φ of [60, 120]) {
      const g = new T.Group();
      g.rotation.y = -(φ * Math.PI) / 180 + Math.PI / 2; // lokal z → radialt ud
      g.position.y = mm(Y_SNIT);
      const r = drej(T, ([[22, R_HUS], [40, R_HUS], [40, R_HUS + 45], [60, R_HUS + 45], [60, R_HUS + 60], [22, R_HUS + 60]] as [number, number][]).map(([a, b]) => [mm(a), mm(b)] as [number, number]), m.staalSnit);
      g.add(r);
      gruppe.add(g);
    }

    // Rotoren drejer med roret: nav, to vinger med tætninger, klemring, rorstamme og viser
    const rotor = new T.Group();
    gruppe.add(rotor);
    const lodR = lodGruppe(rotor);
    dr([[rBor, yB - 8], [R_NAV, yB - 8], [R_NAV, Y_DÆKSEL], [rBor, Y_DÆKSEL]], rotorMat, lodR);
    dr([[rBor, Y_DÆKSEL], [200, Y_DÆKSEL], [200, H], [rBor, H]], rotorMat, lodR); // klemringen
    dr([[0.01, -300], [rBor, -300], [rBor, H + 60], [0.01, H + 60]], stammeMat, lodR);
    const tæt = m.gummi;
    for (const φ of [0, 180]) {
      sektor(R_NAV, R_STATOR - 6, φ - V_ROTOR / 2, φ + V_ROTOR / 2, yB + 2, yL - 2, rotorMat, rotor);
      sektor(R_STATOR - 6, R_STATOR - 1, φ - V_ROTOR / 2 + 3, φ + V_ROTOR / 2 - 3, yB + 2, yL - 2, tæt, rotor);
    }
    for (const φ of [90, 270]) sektor(R_NAV, R_NAV + 4, φ - V_STATOR / 2 + 3, φ + V_STATOR / 2 - 3, yB, yL, tæt, gruppe); // ligger an mod navet
    const rød = m.plast.clone();
    rød.color.setHex(0xd2453b);
    const viser = new T.Mesh(new T.BoxGeometry(mm(180), mm(12), mm(16)), rød);
    viser.position.set(mm(rBor + 90), mm(H + 40), 0);
    rotor.add(viser);

    // Olien: ind i det ene par kamre og ud af det andet, tegnet lige over det vandrette snit
    const yf = Y_SNIT + 4;
    const P = (pkt: [number, number][]) => pkt.map(([r, φ]) => [mm(r * Math.cos((φ * Math.PI) / 180)), mm(yf), mm(r * Math.sin((φ * Math.PI) / 180))] as [number, number, number]);
    const ind = (φ: number) => P([[R_HUS + 70, φ], [R_HUS + 20, φ], [R_HUS - 30, φ], [R_STATOR - 20, φ], [250, φ], [215, φ]]);
    const ud = (φ: number) => [...ind(φ)].reverse();
    const høj = { start: TRYKFARVER.høj, radius: mm(9), fart: 0.35, antal: 10, opacitet: 0.9 };
    const lav = { start: TRYKFARVER.lav, radius: mm(9), fart: 0.35, antal: 10, opacitet: 0.9 };
    // Drejer rotoren mod større φ, får kamrene mellem φ = 90° og 180° (og det modsatte) tryk
    const plus = [strømbånd(T, [ind(120)], høj), strømbånd(T, [ud(60)], lav)];
    const minus = [strømbånd(T, [ind(60)], høj), strømbånd(T, [ud(120)], lav)];
    for (const s of [...plus, ...minus]) gruppe.add(s.gruppe);

    const p = (r: number, φ: number, y: number) => new T.Vector3(mm(r * Math.cos((φ * Math.PI) / 180)), mm(y), mm(r * Math.sin((φ * Math.PI) / 180)));
    const ankre = {
      sm_hus: p(R_HUS, -20, 300),
      sm_rotor: p(R_NAV, 200, Y_SNIT),
      sm_rotorvinge: p(260, 0, Y_SNIT),
      sm_statorvinge: p(260, 90, Y_SNIT),
      sm_taetning: p(R_STATOR - 3, 180, Y_SNIT),
      sm_stamme: p(rBor, -30, -200),
      sm_klemring: p(200, -40, H - 10),
      sm_baerer: p(R_NAV, 200, yB - 14),
      sm_daeksel: p(R_HUS - 10, -60, Y_DÆKSEL),
      sm_port: p(R_HUS + 52, 60, Y_SNIT),
      sm_viser: p(250, 0, H + 40),
      sm_moment: p(230, 20, yf),
      sm_kammer: p(250, 118, yf),
    };
    const drejer = ['sm_rotorvinge', 'sm_taetning', 'sm_viser', 'sm_moment', 'sm_rotor', 'sm_stamme', 'sm_klemring'] as const;
    const start = Object.fromEntries(drejer.map((n) => [n, ankre[n].clone()]));
    const stil = (θ: number, retning: number) => {
      rotor.rotation.y = -(θ * Math.PI) / 180; // +θ = mod større φ
      for (const n of drejer) ankre[n].copy(start[n]).applyAxisAngle(new T.Vector3(0, 1, 0), -(θ * Math.PI) / 180);
      for (const s of plus) s.gruppe.scale.setScalar(retning > 0 ? 1 : 1e-4);
      for (const s of minus) s.gruppe.scale.setScalar(retning < 0 ? 1 : 1e-4);
    };
    stil(0, 1);

    return {
      gruppe,
      ankre,
      lagObjekter: { tryk: [...plus, ...minus].map((s) => s.gruppe) },
      kamera: { position: [3.6, 6, 6.4], mål: [0, 0.9, 0] },
      opdater(t) {
        const θ = VINKEL * Math.sin(0.5 * t);
        stil(θ, Math.cos(0.5 * t));
        for (const s of [...plus, ...minus]) s.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        a: { punkt: p(R_HUS + 60, 120, Y_SNIT), retning: new T.Vector3(Math.cos((2 * Math.PI) / 3), 0, Math.sin((2 * Math.PI) / 3)), dn: 50 },
        b: { punkt: p(R_HUS + 60, 60, Y_SNIT), retning: new T.Vector3(Math.cos(Math.PI / 3), 0, Math.sin(Math.PI / 3)), dn: 50 },
      },
    };
  },
};

// Udvendig tandhjulspumpe tegnet efter Bosch Rexroths datablad for AZPF, størrelse 11, med cylindrisk aksel og
// rektangulær flange (se kilde nedenfor). Mål i mm fra databladet skaleres med mm(); det, databladet ikke viser –
// især tandhjulene – er antaget og står i kilde.antaget.
// Tandhjulene ligger i xy-planet med drivhjulet til venstre; akslen peger mod +z. Sugeside forneden, trykside foroven.
// Et hjørne af huset og dækslet (x > drivakslen og z > 0) er skåret væk, så man ser tandhjulene og tandlommerne.
import type * as THREE from 'three';
import type { Komponent } from './typer';
import { cylZ, manometer, materialer, strømbånd, TRYKFARVER } from './dele';

const mm = (x: number) => x / 31; // 1 enhed = halvdelen af akselafstanden (antaget 31 mm, se nedenfor)

// Fra databladet (AZPF-11-…AB01MB, s. 9 og 34)
const HUS_X = mm(100 / 2); // husets højde 100 mm (langs linjen gennem akslerne)
const HUS_Y = mm(84 / 2); // husets bredde 84 mm
const FL_X = mm(120 / 2); // flange 120 × 90 mm, hjørneradius 9 mm
const FL_Y = mm(90 / 2);
const FL_R = mm(9);
const FL_T = mm(12.5); // flangens tykkelse
const KRAVE_R = mm(80 / 2); // centreringskrave Ø80
const KRAVE_T = mm(7.2);
const AKSEL_R = mm(18 / 2); // cylindrisk aksel Ø18
const AKSEL_UD = mm(36); // akslens længde foran flangen
const KILE_B = mm(6);
const KILE_L = mm(22);
const KILE_ENDE = mm(3); // fra akselenden til kilen
const DRIV_FRA_KANT = mm(44.5); // flangens kant → drivakslen
const MÅL_A = mm(45.6); // A: flangens anlægsflade → portenes midte
const MÅL_B = mm(94.3); // B: flangens anlægsflade → husets bagende
const PORT_R = mm(26.441 / 2); // G 3/4 (ISO 228-1), 16 mm dyb
const PORT_DYBDE = mm(16);
const BOLT_X = mm(100 / 2); // boltafstand 100 × 72 mm
const BOLT_Y = mm(72 / 2);

// Antaget (ikke i databladet). Huset antages at sidde midt på flangen; så ligger drivakslen 15,5 mm fra midten,
// og akselafstanden bliver 31 mm. Ti tænder med modul 3,1 mm og en tandbredde, der giver slagvolumenet 11 cm³ efter
// tilnærmelsen V_g ≈ 2π · m² · z · b.
const A = FL_X - DRIV_FRA_KANT; // = 0,5: fra midten til hvert tandhjuls centrum
const Z = 10;
const P = (2 * Math.PI) / Z;
const MODUL = mm(3.1);
const RA = A + MODUL; // tandspids
const RF = A - 1.25 * MODUL; // tandfod
const B = mm(11000 / (2 * Math.PI * 3.1 ** 2 * 10) / 2); // halv tandbredde
const R_HUL = RA + 0.01; // husets boring
const Z_FRONT = MÅL_A; // flangens anlægsflade (tandhjulenes midtplan er z = 0)
const OMEGA = 1.3; // rad/s

/** Polarpunkt omkring (cx, 0). */
const pol = (T: typeof THREE, cx: number, r: number, v: number) => new T.Vector2(cx + r * Math.cos(v), r * Math.sin(v));

function tandhjulForm(T: typeof THREE) {
  const pkt: THREE.Vector2[] = [];
  for (let k = 0; k < Z; k++) {
    const c = k * P;
    // Rette flanker (ikke evolvent): tanden er så smal, at hjulene ikke går ind i hinanden i indgrebet
    for (let i = 0; i <= 4; i++) pkt.push(pol(T, 0, RF, c - 0.5 * P + (0.22 * P * i) / 4));
    pkt.push(pol(T, 0, RA, c - 0.11 * P), pol(T, 0, RA, c), pol(T, 0, RA, c + 0.11 * P));
    for (let i = 0; i < 4; i++) pkt.push(pol(T, 0, RF, c + 0.28 * P + (0.22 * P * i) / 4));
  }
  const form = new T.Shape(pkt);
  form.holes.push(new T.Path().absarc(0, 0, AKSEL_R, 0, Math.PI * 2, true));
  return form;
}

function lommeForm(T: typeof THREE) {
  const pkt: THREE.Vector2[] = [];
  for (let i = 0; i <= 6; i++) pkt.push(pol(T, 0, RF + 0.005, -0.21 * P + (0.42 * P * i) / 6));
  for (let i = 0; i <= 8; i++) pkt.push(pol(T, 0, R_HUL - 0.008, 0.38 * P - (0.76 * P * i) / 8));
  return new T.Shape(pkt);
}

/** Vinkel i [0, 2π). */
const mod2pi = (v: number) => ((v % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
/** Vinkel i [-π, π). */
const norm = (v: number) => mod2pi(v + Math.PI) - Math.PI;
// Vinklen (om højre hjuls centrum), hvor boringen møder porten; lommen er lukket af husets væg for |v| < V_MØDE
const V_MØDE = Math.PI - Math.acos((A - PORT_R) / R_HUL);

export const tandhjulspumpe: Komponent = {
  id: 'tandhjulspumpe',
  titel: 'Tandhjulspumpe',
  beskrivelse: 'Udvendig tandhjulspumpe til hydraulik: hvordan olien bæres rundt i tandlommerne, og hvor tryk, flow og tab hører til.',
  fag: 'Hydraulik og pneumatik',
  formler: '/formler/hyd/',
  kilde: {
    titel: 'External gear pump High Performance AZPF, data sheet RE 10089',
    udgiver: 'Bosch Rexroth',
    udgave: 'RE 10089/2021-11-24',
    url: 'https://cdn.dzwigi.net.pl/b/v2/0510225006/Document/AZPF.pdf',
    model: 'AZPF størrelse 11, højreløbende, cylindrisk aksel med kile og rektangulær flange',
    maal: [
      'Husets højde og bredde',
      'Flangens størrelse, tykkelse og hjørneradius, boltafstand og centreringskrave',
      'Akslens diameter og længde og kilens bredde og længde',
      'Akselafstanden fra flangens kant og afstanden fra flangen til portene og til husets bagende',
      'Portenes gevind og dybde (fra målskitsen for netop denne variant)',
      'Slagvolumen og omløbsretning set mod drivakslen',
    ],
    antaget: [
      'Huset sidder midt på flangen; deraf akselafstanden',
      'Antal tænder, modul, tandform og tandbredde (valgt så slagvolumenet passer)',
      'Lejebøsninger, dæksler og husets indvendige form',
      'Rørene på portene (databladet viser kun gevindhullerne)',
      'Kilens højde og bolthullernes diameter',
    ],
  },
  labels: [
    { id: 'drivhjul', lag: 'dele', navn: 'Drivhjul', def: 'Det tandhjul, motoren driver via akslen. Det trækker medløberhjulet gennem tænderne.' },
    { id: 'medlober', lag: 'dele', navn: 'Medløberhjul', def: 'Drives af drivhjulet gennem indgrebet og drejer den modsatte vej.' },
    { id: 'hus', lag: 'dele', navn: 'Pumpehus', def: 'Slutter tæt om tandspidserne, så olien kun kan komme fra sugeside til trykside inde i tandlommerne. Tandhjulenes sider holdes tæt af lejebøsningerne. I modellen er et hjørne skåret væk, så man ser tandhjulene.' },
    { id: 'daeksel', lag: 'dele', navn: 'Forreste dæksel med flange', def: 'Dækslet, pumpen spændes fast med. Den runde centreringskrave sikrer, at drivakslen flugter med motorens eller gearets aksel. Her sidder også akseltætningen.' },
    { id: 'sugeside', lag: 'dele', navn: 'Sugeside', def: 'Indløbet. Her går tænderne ud af indgreb, rummet mellem dem bliver større, og olien strømmer ind og fylder tandlommerne. Drejer pumpen den anden vej, bytter suge- og trykside plads – derfor findes pumpen i en højre- og en venstreløbende udgave.' },
    { id: 'trykside', lag: 'dele', navn: 'Trykside', def: 'Udløbet. Her går tænderne i indgreb igen og fylder tandlommerne ud, så olien bliver presset ud i trykledningen.' },
    { id: 'aksel', lag: 'dele', navn: 'Drivaksel', def: 'Akslen fra motoren. Kun drivhjulets aksel går ud gennem huset; her sidder en akseltætning.' },
    {
      id: 'p1', lag: 'tryk', navn: 'Sugetryk', symbol: 'p_1', enhed: 'bar (Pa)',
      def: 'Trykket i sugeledningen lige før pumpen. Bliver det for lavt – fx ved et tilstoppet sugefilter eller for tyk, kold olie – når olien ikke at fylde tandlommerne, og pumpen kaviterer og støjer.',
    },
    {
      id: 'p2', lag: 'tryk', begreb: 'hyd-tryk', navn: 'Afgangstryk', symbol: 'p_2', enhed: 'bar (Pa)',
      def: 'Trykket i trykledningen. Pumpen laver ikke selv trykket: den leverer flow, og trykket opstår, fordi belastningen gør modstand. Trykbegrænsningsventilen sætter grænsen for, hvor højt det kan blive.',
    },
    {
      id: 'qV', lag: 'tryk', begreb: 'hydpumpe', navn: 'Volumenstrøm', symbol: 'q_V', enhed: 'l/min (m³/s)',
      def: 'Den oliemængde, pumpen leverer pr. tidsenhed. For en fortrængningspumpe er den givet af slagvolumen og omdrejningstal, minus den interne lækage: q_V = V_g · n · η_v.',
    },
    { id: 'lommer', lag: 'tryk', navn: 'Tandlommer', def: 'Rummet mellem to tænder og husets væg. Hver lomme tager olie med fra sugesiden rundt langs ydersiden til tryksiden. Olien går udenom – ikke gennem midten.' },
    { id: 'indgreb', lag: 'tryk', navn: 'Indgreb', def: 'Hvor tænderne griber ind i hinanden. Her er der ikke plads til olien, så den kan ikke løbe tilbage fra tryksiden til sugesiden gennem midten.' },
    {
      id: 'lakage', lag: 'tryk', begreb: 'lakage',
      def: 'I tandhjulspumpen smutter lidt olie tilbage fra tryksiden til sugesiden gennem spalterne mellem tandspidserne og huset og mellem tandhjulenes sider og dækslerne. Lækagen vokser med trykket og med slid og sænker den volumetriske virkningsgrad.',
    },
    {
      id: 'n', lag: 'effekt', navn: 'Omdrejningstal', symbol: 'n', enhed: 'o/min (min⁻¹)',
      def: 'Hvor mange omdrejninger drivakslen drejer pr. minut. Flowet følger omdrejningstallet næsten proportionalt; trykket afhænger af belastningen, ikke af omdrejningstallet.',
    },
    {
      id: 'Vg', lag: 'effekt', begreb: 'hydpumpe', navn: 'Slagvolumen', symbol: 'V_g', enhed: 'cm³/omdr.',
      def: 'Den oliemængde, pumpen fortrænger pr. omdrejning. Den er bestemt af tandhjulenes størrelse og bredde, så en tandhjulspumpe har et fast slagvolumen. Størrelsesbetegnelsen på pumpen er netop slagvolumenet.',
    },
    { id: 'eta', lag: 'effekt', begreb: 'hydvirk', enhed: 'ingen (ofte i %)' },
  ],

  byg(T) {
    // Snittet fjerner hjørnet x > drivakslen og z > 0 (kun hvor begge dele gælder)
    const snit = [new T.Plane(new T.Vector3(-1, 0, 0), -A), new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit });
    m.hus.clipIntersection = true;
    m.olie.opacity = 0.35; // så strømbåndene kan ses gennem olien i lommerne
    const gruppe = new T.Group();
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => {
      const g = new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
      g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
      return new T.Mesh(g, m.hus);
    };

    // Tandhjul med aksler; drivakslen går ud gennem dækslet, med kile
    const hjulGeo = new T.ExtrudeGeometry(tandhjulForm(T), { depth: 2 * B, bevelEnabled: false });
    hjulGeo.translate(0, 0, -B);
    const lavHjul = (x: number, akselTil: number) => {
      const g = new T.Group();
      g.position.x = x;
      g.add(new T.Mesh(hjulGeo, m.roterendeHel));
      g.add(cylZ(T, AKSEL_R, -B - mm(10), akselTil, m.staal));
      gruppe.add(g);
      return g;
    };
    const akselEnde = Z_FRONT + AKSEL_UD;
    const driv = lavHjul(-A, akselEnde);
    const med = lavHjul(A, B + mm(10));
    const kile = new T.BoxGeometry(KILE_B, mm(2.5), KILE_L);
    kile.translate(0, AKSEL_R + mm(1), akselEnde - KILE_ENDE - KILE_L / 2);
    driv.add(new T.Mesh(kile, m.staal));

    // Hus. Kernen: to C-formede halvdele om den ottetalsformede boring, med portkanal mod suge- og tryksiden
    const yKerne = HUS_Y - PORT_DYBDE;
    const halvdel = (s: 1 | -1) => {
      const pkt: THREE.Vector2[] = [new T.Vector2(s * PORT_R, yKerne), new T.Vector2(s * HUS_X, yKerne), new T.Vector2(s * HUS_X, -yKerne), new T.Vector2(s * PORT_R, -yKerne)];
      const N = 60;
      for (let i = 0; i <= N; i++) {
        const v = -V_MØDE + (2 * V_MØDE * i) / N; // fra porten forneden, udenom og op til porten foroven
        pkt.push(new T.Vector2(s * (A + R_HUL * Math.cos(v)), R_HUL * Math.sin(v)));
      }
      const g = new T.ExtrudeGeometry(new T.Shape(pkt), { depth: 2 * B, bevelEnabled: false });
      g.translate(0, 0, -B);
      return new T.Mesh(g, m.hus);
    };
    gruppe.add(halvdel(1), halvdel(-1));
    // Kernen foran og bag tandhjulene (lejebøsninger og dæksler, her som massivt materiale)
    const zBag = Z_FRONT - MÅL_B;
    gruppe.add(kasse(-HUS_X, HUS_X, -yKerne, yKerne, B, Z_FRONT - FL_T), kasse(-HUS_X, HUS_X, -yKerne, yKerne, zBag, -B));
    // Sidevæggene med gevindhullerne til portene
    for (const s of [-1, 1]) {
      const form = new T.Shape([new T.Vector2(-HUS_X, zBag), new T.Vector2(HUS_X, zBag), new T.Vector2(HUS_X, Z_FRONT - FL_T), new T.Vector2(-HUS_X, Z_FRONT - FL_T)]);
      form.holes.push(new T.Path().absarc(0, 0, PORT_R, 0, Math.PI * 2, true));
      const g = new T.ExtrudeGeometry(form, { depth: PORT_DYBDE, bevelEnabled: false, curveSegments: 40 });
      g.rotateX(Math.PI / 2); // formens y → verdens z; udtrækningen går mod -y
      g.translate(0, s === 1 ? HUS_Y : -yKerne, 0);
      gruppe.add(new T.Mesh(g, m.hus));
    }
    // Forreste dæksel: rektangulær flange med afrundede hjørner, fire bolthuller og centreringskrave
    const fl = new T.Shape();
    fl.moveTo(-FL_X + FL_R, -FL_Y);
    fl.lineTo(FL_X - FL_R, -FL_Y);
    fl.absarc(FL_X - FL_R, -FL_Y + FL_R, FL_R, -Math.PI / 2, 0, false);
    fl.lineTo(FL_X, FL_Y - FL_R);
    fl.absarc(FL_X - FL_R, FL_Y - FL_R, FL_R, 0, Math.PI / 2, false);
    fl.lineTo(-FL_X + FL_R, FL_Y);
    fl.absarc(-FL_X + FL_R, FL_Y - FL_R, FL_R, Math.PI / 2, Math.PI, false);
    fl.lineTo(-FL_X, -FL_Y + FL_R);
    fl.absarc(-FL_X + FL_R, -FL_Y + FL_R, FL_R, Math.PI, 1.5 * Math.PI, false);
    for (const bx of [-BOLT_X, BOLT_X]) for (const by of [-BOLT_Y, BOLT_Y]) fl.holes.push(new T.Path().absarc(bx, by, mm(4.5), 0, Math.PI * 2, true));
    fl.holes.push(new T.Path().absarc(-A, 0, AKSEL_R + 0.02, 0, Math.PI * 2, true));
    const flGeo = new T.ExtrudeGeometry(fl, { depth: FL_T, bevelEnabled: false, curveSegments: 16 });
    flGeo.translate(0, 0, Z_FRONT - FL_T);
    gruppe.add(new T.Mesh(flGeo, m.hus));
    const krave = cylZ(T, KRAVE_R, Z_FRONT, Z_FRONT + KRAVE_T, m.hus, AKSEL_R + 0.02);
    krave.position.x = -A; // kraven sidder om drivakslen
    gruppe.add(krave);

    // Rør på portene (ikke i databladet)
    const rør = (op: boolean) => {
      const r = cylZ(T, PORT_R, HUS_Y, HUS_Y + 1.1, m.hus, PORT_R - mm(2.5));
      r.rotation.x = op ? -Math.PI / 2 : Math.PI / 2;
      gruppe.add(r);
    };
    rør(false);
    rør(true);

    const p1 = manometer(T, m, new T.Vector3(-PORT_R, -HUS_Y - 0.7, 0), new T.Vector3(-1, 0, 0), new T.Vector3(0, 0, 1), 3);
    const p2 = manometer(T, m, new T.Vector3(-PORT_R, HUS_Y + 0.7, 0), new T.Vector3(-1, 0, 0), new T.Vector3(0, 0, 1), 3);
    gruppe.add(p1.gruppe, p2.gruppe);

    // Olie i tandlommerne: én skive pr. tandmellemrum, vist kun mens lommen er lukket af husets væg
    const olie = new T.Group();
    const lommeGeo = new T.ExtrudeGeometry(lommeForm(T), { depth: 2 * B - 0.04, bevelEnabled: false });
    lommeGeo.translate(0, 0, -B + 0.02);
    const lommer: { mesh: THREE.Mesh; venstre: boolean; v0: number }[] = [];
    for (const venstre of [true, false]) {
      for (let k = 0; k < Z; k++) {
        const mesh = new T.Mesh(lommeGeo, m.olie);
        mesh.position.x = venstre ? -A : A;
        olie.add(mesh);
        // Lommeformen ligger midt i et tandmellemrum i hjulets eget koordinatsystem (tænder ved k·P)
        lommer.push({ mesh, venstre, v0: (k + 0.5) * P });
      }
    }
    gruppe.add(olie);

    // Olien som strømbånd: ind forneden, rundt langs ydersiden af hvert tandhjul og ud foroven. Blå, så længe
    // olien er på sugesiden og i lommerne; guld, når lommen åbner mod tryksiden.
    const Y_RØR = HUS_Y + 1.1;
    const kurver: [number, number, number][][] = [];
    for (const venstre of [true, false]) {
      for (const [r, z] of [[RF + 0.07, -B * 0.4], [RA - 0.06, B * 0.4]] as const) {
        const cx = venstre ? -A : A;
        const x0 = (venstre ? -1 : 1) * PORT_R * 0.45;
        const pk: [number, number, number][] = [[x0, -Y_RØR, z], [x0, -HUS_Y, z]];
        for (let i = 0; i <= 20; i++) {
          const s = i / 20;
          const v = venstre ? -(Math.PI - V_MØDE) - s * 2 * V_MØDE : -V_MØDE + s * 2 * V_MØDE;
          pk.push([cx + r * Math.cos(v), r * Math.sin(v), z]);
        }
        pk.push([x0, HUS_Y, z], [x0, Y_RØR, z]);
        kurver.push(pk);
      }
    }
    const strøm = strømbånd(T, kurver, { start: TRYKFARVER.lav, midt: TRYKFARVER.lav, slut: TRYKFARVER.høj, midtVed: 0.78, radius: 0.11, fart: 0.11, antal: 80, opacitet: 1 });
    gruppe.add(strøm.gruppe);

    const ankre = {
      drivhjul: new T.Vector3(-A + 0.25, -0.3, B),
      medlober: new T.Vector3(A + 0.3, -0.3, B),
      hus: new T.Vector3(HUS_X, -0.6, -0.5),
      daeksel: new T.Vector3(-FL_X + 0.2, FL_Y, Z_FRONT - FL_T / 2),
      sugeside: new T.Vector3(0, -HUS_Y - 0.25, 0),
      trykside: new T.Vector3(0, HUS_Y + 0.25, 0),
      aksel: new T.Vector3(-A, AKSEL_R, akselEnde - 0.3),
      p1: p1.midt,
      p2: p2.midt,
      qV: new T.Vector3(0, HUS_Y + 0.9, 0),
      lommer: new T.Vector3(A + 0.49, 0, B),
      indgreb: new T.Vector3(0, 0, B),
      lakage: new T.Vector3(A + R_HUL * Math.cos(1), R_HUL * Math.sin(1), B),
      n: new T.Vector3(-A, -AKSEL_R, akselEnde - 0.1),
      Vg: new T.Vector3(A, 0.25, B),
      eta: new T.Vector3(HUS_X, 0.5, -0.5),
    };

    return {
      gruppe,
      ankre,
      lagObjekter: { tryk: [strøm.gruppe, olie] },
      kamera: { position: [5.0, 3.1, 8.8], mål: [0, 0.1, 0.3] },
      opdater(t) {
        const th = OMEGA * t;
        driv.rotation.z = -th; // drivhjulet drejer med uret set mod akslen
        med.rotation.z = th + P / 2; // medløberen mod uret, forskudt en halv deling
        for (const l of lommer) {
          const v = l.venstre ? -th + l.v0 : th + P / 2 + l.v0;
          l.mesh.rotation.z = v;
          const fraYderside = l.venstre ? norm(v - Math.PI) : norm(v);
          l.mesh.visible = Math.abs(fraYderside) < V_MØDE - 0.05;
        }
        strøm.opdater(t);
      },
    };
  },
};

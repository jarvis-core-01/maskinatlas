// Udstødskedel (economiser) til en hjælpemotor, Alfa Laval Aalborg XS-TC7A i den mindste størrelse. Tegnet efter
// Alfa Laval's produktblad (100018894-1-EN): diameteren og højden med isolering (den mindste ende af intervallerne),
// opbygningen (lodret, helsvejset, røgrør formet som en skrue, tvangscirkulation, bruges sammen med en fyret kedel som
// damprum, selvrensende røgrør) og fotoet (gasindløb forneden, kegle med luge og udløb foroven, isoleringen udvendig
// og tilslutningerne på siden). Bladet har ikke et snit, så rørbundterne, rørpladerne og tilslutningerne er tegnet
// efter den almindelige opbygning; det står i kilde.antaget.
// y er højden fra gasindløbets flange, og kedlens akse er y-aksen. Forsiden (z > 0) er skåret væk.
import type * as THREE from 'three';
import { drej, materialer, modUret, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra produktbladet (den mindste størrelse). Mål i mm.
const D_ISO = 1090; // diameter med isolering
const H_ISO = 2800; // højde med isolering

// Antaget: kappe, rør og kamre
const ISO = 100; // isoleringens tykkelse
const R_KAPPE = D_ISO / 2 - ISO; // kappens radius udvendig
const VÆG = 12;
const Y_BUND = 450; // nederste rørplade (over gaskammeret)
const Y_TOP = 2300; // øverste rørplade
const T_PLADE = 25;
const R_RØR = 25.5; // røgrørenes radius udvendig
const T_RØR = 3;
const DELING = 75; // rørenes deling (trekantdeling)
const R_BUNDT = R_KAPPE - VÆG - 45; // rørene ligger inden for denne radius
const R_FLANGE = 260; // gasflangerne
const Y_UD = H_ISO - 40; // udløbsflangens underside

export const udstoedskedel: Komponent = {
  id: 'udstoedskedel',
  titel: 'Udstødskedel',
  beskrivelse: 'Udstødskedel (economiser) til en hjælpemotor, skåret op: den varme røggas stiger op gennem et bundt røgrør, og vandet, som en cirkulationspumpe sender igennem fra den fyrede kedel, koger uden på rørene. Damp og vand løber tilbage til den fyrede kedel.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'Alfa Laval Aalborg XS-TC7A (product leaflet)',
    udgiver: 'Alfa Laval',
    udgave: '100018894-1-EN 2411',
    url: 'https://assets.alfalaval.com/documents/pca2abc93/alfa-laval-aalborg-xs-tc7a-product-leaflet-en.pdf',
    model: 'XS-TC7A i den mindste størrelse i bladets intervaller',
    maal: [
      'Diameteren og højden med isolering (den mindste ende af intervallerne)',
      'Opbygningen: lodret og helsvejset med røgrør formet som en skrue, tvangscirkulation og en fyret kedel som damprum',
      'Gasindløb forneden, kegle med luge og gasudløb foroven, isoleret kappe og tilslutninger på siden (fotoet)',
      'Flangetilslutninger, højeste gastemperatur og højeste tryk står i bladet som grænser',
    ],
    antaget: [
      'Bladet har ikke et snit: rørpladerne, røgrørenes antal og deling, kappens vægtykkelse, gaskammeret og tilslutningerne er tegnet efter den almindelige opbygning af en røgrørskedel',
      'Røgrørene er tegnet lige; skrueformen, der giver hvirvel i røggassen, er ikke vist',
      'Isoleringens tykkelse og flangernes størrelse er antaget',
    ],
    stykliste: 'Bladets beskrivelse og fotoet; delene efter den almindelige opbygning',
  },
  dele: [
    { navn: 'Kappe (vandrum)', label: 'uk_kappe' },
    { navn: 'Røgrør', label: 'uk_roer' },
    { navn: 'Rørplader', label: 'uk_plade' },
    { navn: 'Gaskammer og gasindløb', label: 'uk_kammer' },
    { navn: 'Kegle med luge og gasudløb', label: 'uk_kegle' },
    { navn: 'Isolering med beklædning', label: 'uk_iso' },
    { navn: 'Vandindløb og udløb til den fyrede kedel', label: 'uk_vand' },
    { navn: 'Mandehul', label: 'uk_mandehul' },
  ],
  labels: [
    { id: 'uk_kappe', lag: 'dele', gruppe: 'Udstødskedel', navn: 'Kappe', def: 'Kappen og rørpladerne danner vandrummet uden om røgrørene. Kedlen har ikke sit eget damprum; dampen skilles fra i den fyrede kedel.' },
    { id: 'uk_roer', lag: 'dele', gruppe: 'Udstødskedel', navn: 'Røgrør', def: 'Røggassen går gennem rørene, og vandet er uden om. Rørenes skrueform giver hvirvel, så varmen overføres bedre, og soden ikke sætter sig så let.' },
    { id: 'uk_plade', lag: 'dele', gruppe: 'Udstødskedel', navn: 'Rørplader', def: 'Rørene er svejst ind i en plade i hver ende. Et utæt rør kan lukkes eller skiftes enkeltvis.' },
    { id: 'uk_kammer', lag: 'dele', gruppe: 'Udstødskedel', navn: 'Gaskammer', def: 'Røggassen fra hjælpemotoren kommer ind forneden og fordeles over alle rørene.' },
    { id: 'uk_kegle', lag: 'dele', gruppe: 'Udstødskedel', navn: 'Kegle med luge', def: 'Keglen samler røggassen til skorstenen. Gennem lugen kan rørpladen og rørene efterses og renses.' },
    { id: 'uk_iso', lag: 'dele', gruppe: 'Udstødskedel', navn: 'Isolering', def: 'Isoleringen holder varmen inde og beskytter mod forbrænding. Den er dækket af plader holdt af bånd.' },
    { id: 'uk_vand', lag: 'dele', gruppe: 'Udstødskedel', navn: 'Vandtilslutninger', def: 'En cirkulationspumpe sender kedelvand fra den fyrede kedel ind forneden, og blandingen af vand og damp går tilbage foroven.' },
    { id: 'uk_mandehul', lag: 'dele', gruppe: 'Udstødskedel', navn: 'Mandehul', def: 'Gennem hullet i kappen kan vandsiden efterses for kedelsten og tæring.' },
    { id: 'uk_gas', lag: 'tryk', navn: 'Røggas', def: 'Røggassen køles fra motorens afgangstemperatur ned mod skorstenen. Køles den for meget, kan der dannes syre, der tærer rørene.' },
    { id: 'uk_cirk', lag: 'tryk', navn: 'Tvangscirkulation', def: 'Vandet pumpes igennem, så der altid er vand nok om rørene. Stopper pumpen, mens motoren kører, kan rørene blive overophedet.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 1000; // 1 enhed = 1 m
    const FOR: Kile = [Math.PI, 2 * Math.PI]; // med lodret akse: fjerner z > 0
    const gruppe = new T.Group();
    const lod = new T.Group();
    lod.rotation.x = -Math.PI / 2; // lokal z → verdens y
    gruppe.add(lod);
    const dr = (pkt: [number, number][], mat: THREE.Material) => lod.add(drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: FOR }));
    // Form i (x, −z) trukket op langs y
    const opY = (f: THREE.Shape, y0: number, y1: number, mat: THREE.Material) => {
      const g = new T.ExtrudeGeometry(modUret(T, f, 24), { depth: mm(y1 - y0), bevelEnabled: false, curveSegments: 24 });
      g.translate(0, 0, mm(y0));
      const me = new T.Mesh(g, mat);
      me.rotation.x = -Math.PI / 2;
      gruppe.add(me);
    };

    const stål = m.staalSnit.clone();
    stål.color.setHex(0x8a929c);
    const blå = m.plast.clone();
    blå.color.setHex(0x2d4fa0); // beklædningen er blå som på fotoet
    const isolering = m.plast.clone();
    isolering.color.setHex(0xd8cfa8);

    // Røgrørenes placering: trekantdeling inden for bundtets radius
    const rør: [number, number][] = [];
    for (let j = -20; j <= 20; j++) {
      for (let i = -20; i <= 20; i++) {
        const x = (i + (j % 2 ? 0.5 : 0)) * DELING;
        const z = j * DELING * 0.866;
        if (Math.hypot(x, z) <= R_BUNDT) rør.push([x, z]);
      }
    }

    // Kappen, rørpladerne med huller og røgrørene
    dr([[R_KAPPE - VÆG, Y_BUND], [R_KAPPE, Y_BUND], [R_KAPPE, Y_TOP + T_PLADE], [R_KAPPE - VÆG, Y_TOP + T_PLADE]], stål);
    for (const y of [Y_BUND, Y_TOP]) {
      const f = new T.Shape().absarc(0, 0, mm(R_KAPPE - VÆG), 0, 2 * Math.PI, false);
      for (const [x, z] of rør) f.holes.push(new T.Path().absarc(mm(x), mm(-z), mm(R_RØR), 0, 2 * Math.PI, true));
      opY(f, y, y + T_PLADE, stål);
    }
    const rørGeo = (() => {
      const f = new T.Shape().absarc(0, 0, mm(R_RØR), 0, 2 * Math.PI, false);
      f.holes.push(new T.Path().absarc(0, 0, mm(R_RØR - T_RØR), 0, 2 * Math.PI, true));
      return new T.ExtrudeGeometry(modUret(T, f, 20), { depth: mm(Y_TOP + T_PLADE - Y_BUND + 20), bevelEnabled: false, curveSegments: 20 });
    })();
    for (const [x, z] of rør) {
      const me = new T.Mesh(rørGeo, stål);
      me.rotation.x = -Math.PI / 2;
      me.position.set(mm(x), mm(Y_BUND - 10), mm(z));
      gruppe.add(me);
    }
    // Gaskammeret forneden med indløbsflange og keglen foroven med luge og udløbsflange
    dr([[R_FLANGE - VÆG, 0], [R_FLANGE + 60, 0], [R_FLANGE + 60, 25], [R_FLANGE, 25], [R_FLANGE, 120], [R_KAPPE, Y_BUND - 120], [R_KAPPE, Y_BUND], [R_KAPPE - VÆG, Y_BUND], [R_KAPPE - VÆG, Y_BUND - 120 + 4], [R_FLANGE - VÆG, 124]], stål);
    const yK = Y_TOP + T_PLADE;
    dr([[R_KAPPE - VÆG, yK], [R_KAPPE, yK], [R_KAPPE, yK + 80], [R_FLANGE, Y_UD - 60], [R_FLANGE, Y_UD], [R_FLANGE + 60, Y_UD], [R_FLANGE + 60, H_ISO], [R_FLANGE - VÆG, H_ISO], [R_FLANGE - VÆG, Y_UD - 64], [R_KAPPE - VÆG, yK + 84]], stål);
    // Lugen i keglen (bagest til venstre, så den ses gennem snittet)
    const luge = new T.Group();
    const vL = (5 * Math.PI) / 4;
    // Keglens radius i lugens højde, og lugen lagt på keglens skrå flade
    const yLuge = yK + 230;
    const rKegle = R_KAPPE - ((yLuge - (yK + 80)) / (Y_UD - 60 - (yK + 80))) * (R_KAPPE - R_FLANGE);
    const hæld = Math.atan((R_KAPPE - R_FLANGE) / (Y_UD - 60 - (yK + 80)));
    const rL = rKegle + 7 * Math.cos(hæld);
    luge.position.set(mm(rL * Math.cos(vL)), mm(yLuge), mm(rL * Math.sin(vL)));
    luge.lookAt(new T.Vector3(0, mm(yLuge), 0));
    const lp = new T.Mesh(new T.BoxGeometry(mm(240), mm(200), mm(14)), stål);
    lp.rotation.x = hæld;
    luge.add(lp);
    gruppe.add(luge);
    // Isoleringen med blå beklædning og bånd uden om kappen
    dr([[R_KAPPE, Y_BUND - 120], [R_KAPPE + ISO - 2, Y_BUND - 120], [R_KAPPE + ISO - 2, yK + 80], [R_KAPPE, yK + 80]], isolering);
    dr([[R_KAPPE + ISO - 2, Y_BUND - 120], [R_KAPPE + ISO, Y_BUND - 120], [R_KAPPE + ISO, yK + 80], [R_KAPPE + ISO - 2, yK + 80]], blå);
    for (const y of [Y_BUND + 200, (Y_BUND + Y_TOP) / 2, Y_TOP - 200]) dr([[R_KAPPE + ISO, y], [R_KAPPE + ISO + 6, y], [R_KAPPE + ISO + 6, y + 30], [R_KAPPE + ISO, y + 30]], m.alu);
    // Vandtilslutningerne: indløb forneden og udløb foroven på venstre side, og mandehullet bagpå
    // Studse langs x på venstre side: fra flangen udenfor isoleringen ind gennem kappen (snit fjerner z > 0)
    const studs = (y: number, r: number) => {
      const x0 = -(R_KAPPE + ISO + 80);
      const l = R_KAPPE + ISO + 80 - (R_KAPPE - VÆG);
      const g = new T.Group();
      g.rotation.y = Math.PI / 2; // lokal z → verdens x
      g.position.set(mm(x0), mm(y), 0);
      g.add(drej(T, ([[r - 8, 0], [r + 40, 0], [r + 40, 20], [r, 20], [r, l], [r - 8, l]] as [number, number][]).map(([u, v]) => [mm(u), mm(v)] as [number, number]), stål, { kile: [Math.PI / 2, (3 * Math.PI) / 2] }));
      gruppe.add(g);
    };
    studs(Y_BUND + 150, 40); // indløb
    studs(Y_TOP - 150, 50); // udløb
    const mh = new T.Group();
    mh.position.set(0, mm((Y_BUND + Y_TOP) / 2), mm(-R_KAPPE - ISO - 20));
    mh.add(new T.Mesh(new T.CylinderGeometry(mm(160), mm(160), mm(40), 32), stål).rotateX(Math.PI / 2));
    gruppe.add(mh);

    // Røggassen nedefra op gennem et rør og vandet fra indløbet op uden om rørene til udløbet
    const P = (pkt: number[][]) => pkt.map(([x, y]) => [mm(x), mm(y), mm(6)] as [number, number, number]);
    const rørIX = rør.filter(([, z]) => Math.abs(z) < 1).map(([x]) => x);
    const xa = rørIX.reduce((a, b) => (Math.abs(b - 150) < Math.abs(a - 150) ? b : a), rørIX[0]);
    const gas = strømbånd(T, [P([[0, -400], [0, 100], [xa * 0.5, 300], [xa, Y_BUND - 40], [xa, (Y_BUND + Y_TOP) / 2], [xa, Y_TOP + 60], [xa * 0.5, Y_UD - 300], [0, H_ISO + 400]])], {
      start: TRYKFARVER.høj, midt: 0xd08c40, slut: 0x9aa3ad, radius: mm(14), fart: 0.35, antal: 14, opacitet: 0.9,
    });
    const xv = -(R_BUNDT + (R_KAPPE - VÆG - R_BUNDT) / 2);
    const vand = strømbånd(T, [P([[-R_KAPPE - ISO - 80, Y_BUND + 150], [xv, Y_BUND + 150], [xv, Y_BUND + 600], [xv + 10, Y_TOP - 600], [xv, Y_TOP - 150], [-R_KAPPE - ISO - 80, Y_TOP - 150]])], {
      start: TRYKFARVER.lav, slut: 0xe8eef4, radius: mm(12), fart: 0.3, antal: 12, opacitet: 0.9,
    });
    gruppe.add(gas.gruppe, vand.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        uk_kappe: p(R_KAPPE - VÆG / 2, 1300, 0),
        uk_roer: p(xa + R_RØR - 1.5, 1700, 0),
        uk_plade: p(-200, Y_TOP + T_PLADE / 2, 0),
        uk_kammer: p(R_FLANGE + 60, 200, 0),
        uk_kegle: p(-(R_KAPPE + R_FLANGE) / 2, yK + 230, 0),
        uk_iso: p(R_KAPPE + ISO / 2, 1000, 0),
        uk_vand: p(-R_KAPPE - ISO - 70, Y_BUND + 150, 0),
        uk_mandehul: p(0, (Y_BUND + Y_TOP) / 2, -R_KAPPE - ISO - 40),
        uk_gas: p(xa, 1500, 6),
        uk_cirk: p(xv, 1200, 6),
      },
      lagObjekter: { tryk: [gas.gruppe, vand.gruppe] },
      kamera: { position: [2.8, 2.6, 4.2], mål: [0, 1.4, 0] },
      opdater(t) {
        gas.opdater(t);
        vand.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(0, 0, 0), retning: new T.Vector3(0, -1, 0), dn: 2 * R_FLANGE },
        ud: { punkt: p(0, H_ISO, 0), retning: new T.Vector3(0, 1, 0), dn: 2 * R_FLANGE },
      },
    };
  },
};

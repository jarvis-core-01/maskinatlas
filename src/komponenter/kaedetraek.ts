// Kædetræk med en rullekæde Renold Synergy 08B-1 og to kædehjul fra Renold, tegnet efter Renold's katalog
// »Transmission Chain Product Catalogue« (REN1/ENG/01.26): kædetabellen for Synergy (deling, indvendig bredde,
// rullediameter, laskernes højde og tykkelse, boltens diameter, samlet bredde, brudstyrke), tegningerne af kædeleddene
// (indvendigt og udvendigt led, samleled med fjederlås) og tabellerne over kædehjul til delingen en halv tomme
// (08B1/17T med forboret nav og T08B1/38T til taperbøsning: delediameter, topdiameter, nav, navlængde, tandbredde)
// og taperbøsninger (boringer).
// Akslerne ligger langs z, hjulene drejer i xy-planet. Akselafstanden er valgt, så kæden får et lige antal led, og
// rullerne ligger på en cirkel, hvor buelængden mellem tandgabene er én deling. Kæden er skåret op i den nederste
// halvdel (z > 0, y < 0), så man ser rullen, bøsningen og bolten i hinanden.
import type * as THREE from 'three';
import { drej } from './dele';
import type { Komponent, Model } from './typer';

// Fra kataloget. Mål i mm.
const P = 12.7; // deling (A)
const B_IND = 7.75; // mellem de indvendige lasker (B)
const D_RULLE = 8.51; // (C)
const H_LASK = 11.7; // (D)
const T_IND = 1.55; // indvendig lask (E)
const T_UD = 1.55; // udvendig lask (F)
const D_BOLT = 4.45; // (G)
const B_SAMLET = 16.5; // boltens længde (H1)
const Z1 = 17;
const PCD1 = 69.11;
const TOP1 = 74.0;
const NAV1 = { d: 52, l: 28, boring: 25 }; // forboret nav, boret op til akslen
const Z2 = 38;
const PCD2 = 153.79;
const TOP2 = 158.6;
const NAV2 = { d: 90, l: 32 }; // nav til taperbøsning TB2012
const TAND = 7.2; // tandbredde, simplex
// Antaget
const R_BØSNING = 3.0; // bøsningens ydre radius; rullen drejer på den
const AKSEL2 = 30; // boring i taperbøsningen
const TAPER_R = 35; // taperbøsningens ydre radius
const C_ØNSKET = 380;

// Rullernes cirkler: buelængden mellem tandgabene er én deling
const R1 = (P * Z1) / (2 * Math.PI);
const R2 = (P * Z2) / (2 * Math.PI);
const længde = (c: number) => {
  const β = Math.asin((R2 - R1) / c);
  return 2 * c * Math.cos(β) + R1 * (Math.PI - 2 * β) + R2 * (Math.PI + 2 * β);
};
const N = 2 * Math.round(længde(C_ØNSKET) / (2 * P)); // lige antal led
const C = (() => {
  let [a, b] = [R2 - R1 + 10, 2000];
  for (let i = 0; i < 60; i++) {
    const m = (a + b) / 2;
    if (længde(m) < N * P) a = m;
    else b = m;
  }
  return (a + b) / 2;
})();

export const kaedetraek: Komponent = {
  id: 'kaedetraek',
  titel: 'Kædetræk',
  beskrivelse: 'Kædetræk med en rullekæde og to kædehjul: det lille hjul på motorens aksel trækker kæden, og det store hjul drejer langsommere med større moment. Kæden er skiftevis indvendige og udvendige led og er skåret op forneden, så man kan se rullerne, bøsningerne og boltene.',
  fag: 'Styrke- og materialelære',
  kilde: {
    titel: 'Transmission Chain Product Catalogue',
    udgiver: 'Renold',
    udgave: 'REN1/ENG/01.26',
    url: 'https://www.renold.com/media/4198956/transmission-chain-catalogue-renold-uk.pdf',
    model: 'Synergy 08B-1 (GY08B1) med kædehjul 08B1/17T og T08B1/38T',
    maal: [
      'Kædens deling, indvendige bredde, rullediameter, laskernes højde og tykkelse, boltens diameter og samlede bredde og brudstyrken (tabellen for Synergy, målene A til H)',
      'Kædeleddene: indvendigt og udvendigt led og samleled med fjederlås (tegningerne af kædeleddene)',
      'Kædehjulenes delediameter, topdiameter, nav, navlængde og tandbredde (tabellerne over kædehjul med forboret nav og med taperbøsning)',
      'Taperbøsningens størrelse og boringer (tabellen over taperbøsninger)',
    ],
    antaget: [
      'Akselafstanden er valgt, så kæden får et lige antal led; rullerne ligger på en cirkel en anelse inden for delekredsen, hvor buelængden mellem tandgabene er én deling, mens tandgabene sidder på delekredsen',
      'Tandformen er tegnet med en tandgabsradius efter standarden for rullekæder; laskernes form, bøsningens diameter, fjederlåsens form, akslerne, taperbøsningens ydre mål og dens skruer er antaget',
      'Kæden er skåret op forneden uden snitflader, så rullen, bøsningen og bolten ses som rør i hinanden',
    ],
    stykliste: 'Kataloget: kædetabellen, tegningerne af kædeleddene og tabellerne over kædehjul og taperbøsninger',
  },
  dele: [
    { navn: 'Ruller', label: 'kd_rulle' },
    { navn: 'Bøsninger', label: 'kd_boesning' },
    { navn: 'Bolte', label: 'kd_bolt' },
    { navn: 'Indvendige lasker', label: 'kd_indlask' },
    { navn: 'Udvendige lasker', label: 'kd_udlask' },
    { navn: 'Samleled med fjederlås', label: 'kd_samleled' },
    { navn: 'Drivende kædehjul med forboret nav', label: 'kd_lille' },
    { navn: 'Drevet kædehjul', label: 'kd_stor' },
    { navn: 'Taperbøsning', label: 'kd_taper' },
    { navn: 'Aksler', label: 'kd_aksel' },
  ],
  labels: [
    { id: 'kd_rulle', lag: 'dele', gruppe: 'Kæde', navn: 'Rulle', def: 'Rullen drejer frit på bøsningen og ruller ind i tandgabet, når kæden løber ind på hjulet.' },
    { id: 'kd_boesning', lag: 'dele', gruppe: 'Kæde', navn: 'Bøsning', def: 'Bøsningen sidder fast i de indvendige lasker. Bolten drejer i den, hver gang leddet bøjer om et hjul. Slid mellem bolt og bøsning gør kæden længere, og det måles med en slidmåler.' },
    { id: 'kd_bolt', lag: 'dele', gruppe: 'Kæde', navn: 'Bolt', def: 'Bolten sidder fast i de udvendige lasker og forbinder et udvendigt led med det næste indvendige.' },
    { id: 'kd_indlask', lag: 'dele', gruppe: 'Kæde', navn: 'Indvendig lask', def: 'To indvendige lasker holder bøsningerne med rullerne og danner et indvendigt led.' },
    { id: 'kd_udlask', lag: 'dele', gruppe: 'Kæde', navn: 'Udvendig lask', def: 'To udvendige lasker holder boltene og danner et udvendigt led. Kæden er skiftevis indvendige og udvendige led, så den skal have et lige antal led.' },
    { id: 'kd_samleled', lag: 'dele', gruppe: 'Kæde', navn: 'Samleled', def: 'Kæden lukkes med et samleled, hvor den udvendige lask holdes af en fjederlås. Ved hurtige eller hårdt belastede træk bruges i stedet et nittet led.' },
    { id: 'kd_lille', lag: 'dele', gruppe: 'Kædehjul', navn: 'Drivende kædehjul', def: 'Det lille hjul sidder på motorens aksel og trækker kæden. Navet er forboret og bores op til akslen.' },
    { id: 'kd_stor', lag: 'dele', gruppe: 'Kædehjul', navn: 'Drevet kædehjul', def: 'Det store hjul drejer langsommere end det lille og med større moment.' },
    { id: 'kd_tand', lag: 'dele', gruppe: 'Kædehjul', navn: 'Tand og tandgab', def: 'Rullen ligger i bunden af tandgabet. Tanden er lidt smallere end afstanden mellem de indvendige lasker, så den kan gå ind mellem dem.' },
    { id: 'kd_taper', lag: 'dele', gruppe: 'Kædehjul', navn: 'Taperbøsning', def: 'Den koniske bøsning trækkes ind i navet med skruer og klemmer hjulet fast på akslen.' },
    { id: 'kd_aksel', lag: 'dele', gruppe: 'Kædehjul', navn: 'Aksler', def: 'Motorens aksel driver det lille hjul, og det store hjul sidder på den drevne aksel.' },
    { id: 'kd_traek', lag: 'tryk', navn: 'Trækkende part', symbol: 'F_1', enhed: 'N', def: 'Den part, der løber ind på det drivende hjul, er stram og overfører kraften.' },
    { id: 'kd_slap', lag: 'tryk', navn: 'Slap part', symbol: 'F_2', enhed: 'N', def: 'Den part, der løber fra det drivende hjul, har næsten ingen kraft og må gerne hænge lidt.' },
    { id: 'kd_i', lag: 'effekt', navn: 'Udveksling', symbol: 'i', def: 'Det store hjuls tandtal delt med det lilles. Omdrejningstallet deles med udvekslingen, og momentet ganges med den, når man ser bort fra tab.' },
    { id: 'kd_v', lag: 'effekt', navn: 'Kædehastighed', symbol: 'v', enhed: 'm/s', def: 'Kæden flytter én deling for hver tand, der passerer: deling gange tandtal gange omdrejningstal.' },
    { id: 'kd_poly', lag: 'effekt', navn: 'Polygoneffekt', def: 'Kæden ligger som en mangekant på hjulet, så kædens hastighed svinger lidt for hver tand. Jo flere tænder på det lille hjul, jo mindre svingning.' },
    { id: 'kd_brud', lag: 'effekt', navn: 'Brudstyrke', symbol: 'F_B', enhed: 'N', def: 'Den mindste kraft, kæden brister ved. Kraften i den trækkende part skal holdes langt under den.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 62; // 1 enhed = 62 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    // Kæden skæres op, hvor z > 0 og y < 0
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0), new T.Plane(new T.Vector3(0, 1, 0), 0)];
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}, klip = false) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.45, metalness: 0.5, side: T.DoubleSide, clippingPlanes: klip ? snit : [], clipIntersection: true, ...ekstra });
    const stål = mat(0x9aa3ad, { metalness: 0.7, roughness: 0.35 });
    const hjulStål = mat(0x6f7a86, { metalness: 0.6, roughness: 0.4 });
    const støbejern = mat(0x4f5862, { metalness: 0.55, roughness: 0.45 });
    const bøsningMat = mat(0x8c939b, { metalness: 0.7, roughness: 0.3 });
    const mørk = mat(0x1d1f22, { metalness: 0.2, roughness: 0.7 });
    const laskMat = mat(0x3a4049, { metalness: 0.6, roughness: 0.35 }, true);
    const rulleMat = mat(0xb9c0c7, { metalness: 0.7, roughness: 0.3 }, true);
    const kædeBøsMat = mat(0xc9a227, { metalness: 0.6, roughness: 0.35 }, true);
    const boltMat = mat(0x8a929c, { metalness: 0.75, roughness: 0.25 }, true);
    const låsMat = mat(0x6f9fd0, { metalness: 0.6, roughness: 0.3 }, true);
    const gruppe = new T.Group();

    const omZ = (profil: [number, number][], m: THREE.Material, far: THREE.Object3D, seg = 64) => {
      const me = drej(T, mmP(profil), m, { segmenter: seg });
      far.add(me);
      return me;
    };

    // Kædehjulets tandform i xy: tandgab med radius efter standarden om rullens plads på delekredsen, flanker op til
    // topdiameteren; tandgab k er centreret om vinklen 2πk/z
    const r_gab = 0.505 * D_RULLE + 0.069 * Math.cbrt(D_RULLE);
    const tandform = (z: number, pcd: number, top: number, hul: number) => {
      const rp = pcd / 2;
      const rt = top / 2;
      const halv = Math.PI / z;
      const w = 0.3 * halv;
      const α = 1.25;
      const pkt: THREE.Vector2[] = [];
      const V = (r: number, a: number) => new T.Vector2(mm(r * Math.cos(a)), mm(r * Math.sin(a)));
      for (let k = 0; k < z; k++) {
        const θ = (2 * Math.PI * k) / z;
        pkt.push(V(rt, θ - halv + w));
        for (let j = 0; j <= 8; j++) {
          const β = θ + Math.PI + α - (2 * α * j) / 8;
          const x = rp * Math.cos(θ) + r_gab * Math.cos(β);
          const y = rp * Math.sin(θ) + r_gab * Math.sin(β);
          pkt.push(new T.Vector2(mm(x), mm(y)));
        }
        pkt.push(V(rt, θ + halv - w));
      }
      const f = new T.Shape(pkt);
      f.holes.push(new T.Path().absarc(0, 0, mm(hul), 0, 2 * Math.PI, true));
      const geo = new T.ExtrudeGeometry(f, { depth: mm(TAND), bevelEnabled: false, curveSegments: 48 });
      geo.translate(0, 0, -mm(TAND) / 2);
      return geo;
    };

    // Det lille hjul: tandskive, forboret nav bagud og motorens aksel
    const lille = new T.Group();
    gruppe.add(lille);
    lille.add(new T.Mesh(tandform(Z1, PCD1, TOP1, NAV1.d / 2), hjulStål));
    omZ([[NAV1.boring / 2, TAND / 2 - NAV1.l], [NAV1.d / 2, TAND / 2 - NAV1.l], [NAV1.d / 2, TAND / 2], [NAV1.boring / 2, TAND / 2]], hjulStål, lille);
    omZ([[0, -110], [NAV1.boring / 2, -110], [NAV1.boring / 2, TAND / 2 + 2], [0, TAND / 2 + 2]], stål, lille, 32);
    // Det store hjul: tandskive, nav med taperbøsning og den drevne aksel
    const stor = new T.Group();
    stor.position.x = mm(C);
    gruppe.add(stor);
    stor.add(new T.Mesh(tandform(Z2, PCD2, TOP2, NAV2.d / 2), støbejern));
    omZ([[TAPER_R, TAND / 2 - NAV2.l], [NAV2.d / 2, TAND / 2 - NAV2.l], [NAV2.d / 2, TAND / 2], [TAPER_R, TAND / 2]], støbejern, stor);
    omZ([[AKSEL2 / 2, TAND / 2 - NAV2.l], [TAPER_R, TAND / 2 - NAV2.l], [TAPER_R, TAND / 2], [AKSEL2 / 2, TAND / 2]], bøsningMat, stor);
    omZ([[0, -120], [AKSEL2 / 2, -120], [AKSEL2 / 2, TAND / 2 + 2], [0, TAND / 2 + 2]], stål, stor, 32);
    for (const a of [Math.PI / 2, -Math.PI / 2]) {
      const skrue = new T.Mesh(new T.CylinderGeometry(mm(3), mm(3), mm(0.6), 16), mørk);
      skrue.rotation.x = Math.PI / 2;
      skrue.position.set(mm(25 * Math.cos(a)), mm(25 * Math.sin(a)), mm(TAND / 2 + 0.3));
      stor.add(skrue);
    }

    // Kædens bane: rundt om det lille hjul, nederste part, rundt om det store hjul og øverste part (mod uret set forfra)
    const β = Math.asin((R2 - R1) / C);
    const ret = C * Math.cos(β);
    const bue1 = R1 * (Math.PI - 2 * β);
    const bue2 = R2 * (Math.PI + 2 * β);
    const L = N * P;
    const langs = (s: number) => {
      s = ((s % L) + L) % L;
      const a0 = Math.PI / 2 + β;
      if (s < bue1) {
        const a = a0 + s / R1;
        return { p: [R1 * Math.cos(a), R1 * Math.sin(a)], n: [Math.cos(a), Math.sin(a)] };
      }
      s -= bue1;
      const nl = [-Math.sin(β), -Math.cos(β)];
      if (s < ret) {
        const d = [C - (R2 - R1) * Math.sin(β), -(R2 - R1) * Math.cos(β)].map((v) => v / ret);
        return { p: [R1 * nl[0] + d[0] * s, R1 * nl[1] + d[1] * s], n: nl };
      }
      s -= ret;
      if (s < bue2) {
        const a = -Math.PI / 2 - β + s / R2;
        return { p: [C + R2 * Math.cos(a), R2 * Math.sin(a)], n: [Math.cos(a), Math.sin(a)] };
      }
      s -= bue2;
      const nu = [-Math.sin(β), Math.cos(β)];
      const d = [-(C - (R2 - R1) * Math.sin(β)), -(R2 - R1) * Math.cos(β)].map((v) => v / ret);
      return { p: [C + R2 * nu[0] + d[0] * s, R2 * nu[1] + d[1] * s], n: nu };
    };

    // Kædens dele som instanser: rulle, bøsning og bolt ved hver rulle; to lasker pr. led
    const rør = (ri: number, ro: number, z0: number, z1: number) => drej(T, mmP([[ri, z0], [ro, z0], [ro, z1], [ri, z1]]), stål, { segmenter: 20 }).geometry;
    const zInd = B_IND / 2 + T_IND / 2;
    const zUd = B_IND / 2 + T_IND + T_UD / 2;
    const lask = (hul: number, t: number) => {
      const a = (50 * Math.PI) / 180;
      const r = H_LASK / 2;
      const f = new T.Shape();
      f.absarc(mm(-P / 2), 0, mm(r), a, 2 * Math.PI - a, false);
      f.absarc(mm(P / 2), 0, mm(r), Math.PI + a, 3 * Math.PI - a, false);
      for (const x of [-P / 2, P / 2]) f.holes.push(new T.Path().absarc(mm(x), 0, mm(hul), 0, 2 * Math.PI, true));
      const geo = new T.ExtrudeGeometry(f, { depth: mm(t), bevelEnabled: false, curveSegments: 16 });
      geo.translate(0, 0, -mm(t) / 2);
      return geo;
    };
    const instanser = (geo: THREE.BufferGeometry, m: THREE.Material, antal: number) => {
      const me = new T.InstancedMesh(geo, m, antal);
      me.instanceMatrix.setUsage(T.DynamicDrawUsage);
      me.frustumCulled = false;
      gruppe.add(me);
      return me;
    };
    const ruller = instanser(rør(R_BØSNING + 0.05, D_RULLE / 2, -B_IND / 2, B_IND / 2), rulleMat, N);
    const bøsninger = instanser(rør(D_BOLT / 2 + 0.05, R_BØSNING, -B_IND / 2 - T_IND, B_IND / 2 + T_IND), kædeBøsMat, N);
    const bolte = instanser(rør(0, D_BOLT / 2, -B_SAMLET / 2, B_SAMLET / 2), boltMat, N);
    const indLasker = instanser(lask(R_BØSNING, T_IND), laskMat, N);
    const udLasker = instanser(lask(D_BOLT / 2, T_UD), laskMat, N);
    // Fjederlåsen på samleleddets forreste udvendige lask
    const lås = new T.Mesh((() => {
      const f = new T.Shape();
      f.absarc(mm(-P / 2), 0, mm(3.2), Math.PI / 2, (3 * Math.PI) / 2, false);
      f.absarc(mm(P / 2), 0, mm(3.2), -Math.PI / 2, Math.PI / 2, false);
      f.holes.push(new T.Path().absarc(mm(-P / 2), 0, mm(D_BOLT / 2), 0, 2 * Math.PI, true));
      f.holes.push(new T.Path().absarc(mm(P / 2), 0, mm(D_BOLT / 2), 0, 2 * Math.PI, true));
      const geo = new T.ExtrudeGeometry(f, { depth: mm(0.6), bevelEnabled: false, curveSegments: 16 });
      return geo;
    })(), låsMat);
    lås.position.z = mm(zUd + T_UD / 2);
    gruppe.add(lås);

    const dummy = new T.Object3D();
    const pos = (s: number) => langs(s).p;
    const sæt = (me: THREE.InstancedMesh, i: number, x: number, y: number, z: number, a: number) => {
      dummy.position.set(mm(x), mm(y), mm(z));
      dummy.rotation.set(0, 0, a);
      dummy.updateMatrix();
      me.setMatrixAt(i, dummy.matrix);
    };

    // Kræfterne i parterne (laget "tryk"): rød pil på den trækkende part, blå på den slappe
    const pil = (farve: number, s: number, ud: number, retning: number) => {
      const { p, n } = langs(s);
      const g = new T.Group();
      const m = new T.MeshBasicMaterial({ color: farve });
      const skaft = new T.Mesh(new T.CylinderGeometry(mm(2.5), mm(2.5), mm(90), 12), m);
      skaft.rotation.z = -Math.PI / 2;
      const spids = new T.Mesh(new T.ConeGeometry(mm(6), mm(18), 16), m);
      spids.rotation.z = -Math.PI / 2;
      spids.position.x = mm(54);
      g.add(skaft, spids);
      g.position.set(mm(p[0] + n[0] * ud), mm(p[1] + n[1] * ud), mm(B_SAMLET));
      g.rotation.z = retning;
      gruppe.add(g);
      return g;
    };
    const sTræk = bue1 + ret + bue2 + ret / 2;
    const sSlap = bue1 + ret / 2;
    const trækPil = pil(0xe0453a, sTræk, 24, Math.PI + β); // mod det lille hjul
    const slapPil = pil(0x2f6fe0, sSlap, 24, -β); // væk fra det lille hjul
    slapPil.scale.setScalar(0.6);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    const ankre = {
      kd_rulle: p(0, 0, 0),
      kd_boesning: p(0, 0, 0),
      kd_bolt: p(0, 0, 0),
      kd_indlask: p(0, 0, 0),
      kd_udlask: p(0, 0, 0),
      kd_samleled: p(0, 0, 0),
      kd_lille: p(28 * Math.cos(-0.6), 28 * Math.sin(-0.6), TAND / 2),
      kd_stor: p(C + 60 * Math.cos(-0.8), 60 * Math.sin(-0.8), TAND / 2),
      kd_tand: p(TOP1 / 2, 0, TAND / 2),
      kd_taper: p(C + (AKSEL2 / 2 + TAPER_R) / 2 * Math.cos(2.4), (AKSEL2 / 2 + TAPER_R) / 2 * Math.sin(2.4), TAND / 2),
      kd_aksel: p(0, 0, TAND / 2 + 2),
      kd_traek: p(0, 0, B_SAMLET),
      kd_slap: p(0, 0, B_SAMLET),
      kd_i: p(C, R2 + 14, 0),
      kd_v: p(0, 0, 0),
      kd_poly: p(-R1 - 8, 0, 0),
      kd_brud: p(0, 0, 0),
    };
    {
      const t = langs(sTræk).p;
      const n = langs(sTræk).n;
      ankre.kd_traek.set(mm(t[0] + n[0] * 24), mm(t[1] + n[1] * 24), mm(B_SAMLET));
      const sl = langs(sSlap);
      ankre.kd_slap.set(mm(sl.p[0] + sl.n[0] * 24), mm(sl.p[1] + sl.n[1] * 24), mm(B_SAMLET));
      const v = langs(bue1 + ret + bue2 + ret * 0.25);
      ankre.kd_v.set(mm(v.p[0] + v.n[0] * 8), mm(v.p[1] + v.n[1] * 8), 0);
      const b = langs(bue1 + ret + bue2 + ret * 0.8);
      ankre.kd_brud.set(mm(b.p[0] + b.n[0] * 8), mm(b.p[1] + b.n[1] * 8), 0);
    }
    // Kædens labels følger det led, der er nærmest et fast sted på banen
    const nærmest = (sRef: number, sk: number, lige: boolean | null) => {
      let i = Math.round((sRef - sk) / P);
      if (lige !== null && ((i % 2) + 2) % 2 !== (lige ? 0 : 1)) i += 1;
      return ((i % N) + N) % N;
    };
    const fart = 25; // mm/s langs kæden
    const stil = (t: number) => {
      const sk = fart * t;
      lille.rotation.z = Math.PI / 2 + β + sk / R1;
      stor.rotation.z = -Math.PI / 2 - β + (sk - bue1 - ret) / R2;
      const pkt: number[][] = [];
      for (let i = 0; i < N; i++) pkt.push(pos(i * P + sk));
      for (let i = 0; i < N; i++) {
        const [x, y] = pkt[i];
        sæt(ruller, i, x, y, 0, 0);
        sæt(bøsninger, i, x, y, 0, 0);
        sæt(bolte, i, x, y, 0, 0);
        const [x2, y2] = pkt[(i + 1) % N];
        const a = Math.atan2(y2 - y, x2 - x);
        const [mx, my] = [(x + x2) / 2, (y + y2) / 2];
        const indvendigt = i % 2 === 0;
        const me = indvendigt ? indLasker : udLasker;
        const z = indvendigt ? zInd : zUd;
        sæt(me, i - (indvendigt ? 0 : 1), mx, my, z, a);
        sæt(me, i + (indvendigt ? 1 : 0), mx, my, -z, a);
        if (i === 1) {
          lås.position.x = mm(mx);
          lås.position.y = mm(my);
          lås.rotation.z = a;
          ankre.kd_samleled.set(mm(mx), mm(my), mm(zUd + T_UD / 2 + 0.6));
        }
      }
      for (const me of [ruller, bøsninger, bolte, indLasker, udLasker]) me.instanceMatrix.needsUpdate = true;
      // Tandens label følger den tand på det lille hjul, der står nærmest højre side, hvor kæden ikke ligger
      const tand0 = lille.rotation.z + Math.PI / Z1;
      const aTand = tand0 + Math.round(-tand0 / ((2 * Math.PI) / Z1)) * ((2 * Math.PI) / Z1);
      ankre.kd_tand.set(mm((TOP1 / 2) * Math.cos(aTand)), mm((TOP1 / 2) * Math.sin(aTand)), mm(TAND / 2));
      // Ankre i den opskårne nederste part og på den hele øverste part
      const iR = nærmest(bue1 + ret * 0.3, sk, null);
      const iB = nærmest(bue1 + ret * 0.5, sk, null);
      const iBo = nærmest(bue1 + ret * 0.7, sk, null);
      for (const [id, i, ud] of [['kd_rulle', iR, (D_RULLE / 2 + R_BØSNING) / 2], ['kd_boesning', iB, (R_BØSNING + D_BOLT / 2) / 2], ['kd_bolt', iBo, 0]] as const) {
        const { p: pp, n } = langs(i * P + sk);
        ankre[id].set(mm(pp[0] + n[0] * ud), mm(pp[1] + n[1] * ud), 0);
      }
      const sØvre = bue1 + ret + bue2;
      for (const [id, lige, z] of [['kd_indlask', true, zInd + T_IND / 2], ['kd_udlask', false, zUd + T_UD / 2]] as const) {
        const i = nærmest(sØvre + ret * (lige ? 0.45 : 0.6), sk, lige);
        const [x, y] = pkt[i];
        const [x2, y2] = pkt[(i + 1) % N];
        const n = langs(i * P + sk).n;
        ankre[id].set(mm((x + x2) / 2 + n[0] * 3.5), mm((y + y2) / 2 + n[1] * 3.5), mm(z));
      }
    };
    stil(0);
    return {
      gruppe,
      ankre,
      lagObjekter: { tryk: [trækPil, slapPil] },
      kamera: { position: [4.4, 3.2, 12.2], mål: [3.2, -0.1, -0.4] },
      opdater(t) {
        stil(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

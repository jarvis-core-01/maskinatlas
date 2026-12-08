// Remtræk med smalle kileremme (SPA) og to remskiver til spændebøsninger fra BIRN, tegnet efter SIT's katalog
// »V-belt pulleys for Taper Bushes«: tabellerne for SPA-skiverne 62.0125.02 (datumdiameter 125, to spor, massiv skive,
// bøsning 1610) og 52.0250.02 (datumdiameter 250, to spor, skive med skrå arme, bøsning 2517) med yderdiameter, bredde,
// navlængde, fælgens indre diameter, navets diameter og udstik, og specifikationerne for sporet (vinkel, datumbredde,
// dybde, højde over datumlinjen, afstand mellem sporene og til kanten).
// Akselafstanden er valgt, så remmen får en standardlængde; remmens tværsnit er tegnet efter standarden for SPA-remme.
// Akslerne ligger langs z, skiverne drejer i xy-planet. Den lille skive og remmene er skåret op i øverste venstre
// kvadrant, så snittet ovenfra viser remmene i sporene.
import type * as THREE from 'three';
import { drej } from './dele';
import type { Komponent, Model } from './typer';

// Fra kataloget. Mål i mm.
const DM1 = 125; // datumdiameter, lille skive
const DU1 = 130.5;
const DI1 = 93;
const L1 = 25; // navlængde
const N1 = 10; // navet sidder så meget inde fra den ene side
const DM2 = 250;
const DU2 = 255.5;
const DI2 = 218;
const D_NAV2 = 102;
const L2 = 45;
const B = 35; // skivebredde med to spor
const E = 15; // fra spor til spor
const LP = 11; // datumbredde
const H_SPOR = 11; // sporets dybde under datumlinjen
const VINKEL = (38 * Math.PI) / 180; // sporets vinkel over den mindste diameter i tabellen
// Antaget
const L_REM = 1600; // standardlængde
const RT = 2.47; // remmens top over datumlinjen
const RB = 7.53; // remmens bund under datumlinjen
const TOP = 12.6; // remmens topbredde, en anelse smallere end sporet, så fladerne ikke falder sammen
const BØSNING1 = { r: 28.6, l: 25.4, aksel: 14 };
const BØSNING2 = { r: 42.9, l: 44.5, aksel: 17.5 };

// Akselafstanden, der giver standardlængden: L = 2C + π(D + d)/2 + (D − d)²/(4C)
const C = (() => {
  let c = 500;
  for (let i = 0; i < 20; i++) c = (L_REM - (Math.PI * (DM1 + DM2)) / 2 - (DM2 - DM1) ** 2 / (4 * c)) / 2;
  return c;
})();

export const remtraek: Komponent = {
  id: 'remtraek',
  titel: 'Remtræk',
  beskrivelse: 'Remtræk med to smalle kileremme: en lille remskive på motoren trækker en dobbelt så stor skive, der derfor drejer halvt så hurtigt med dobbelt så stort moment. Kileremmene kiler sig fast i sporene, så friktionen bliver stor. Den lille skive er skåret op, så man kan se remmene i sporene.',
  fag: 'Elektriske maskiner',
  kilde: {
    titel: 'V-belt pulleys for Taper Bushes',
    udgiver: 'SIT (BIRN-remskiver, katalog hos Sumitomo Drive Technologies)',
    udgave: '2007',
    url: 'https://emeia.sumitomodrive.com/sites/default/files/2024-07/poleas_trapeciales_vtp_sit.pdf',
    model: 'SPA 62.0125.02 og 52.0250.02',
    maal: [
      'Datumdiameter, yderdiameter, bredde, navlængde, fælgens indre diameter, navets diameter og udstik og bøsningernes størrelse for de to skiver (tabellerne)',
      'Sporets vinkel, datumbredde, dybde, højde over datumlinjen, afstand mellem sporene og til kanten (specifikationerne)',
      'Massiv skive og skive med skrå arme (tegningerne af skivetyperne og beskrivelsen)',
    ],
    antaget: [
      'Akselafstanden er valgt, så remmen får en standardlængde; remmens tværsnit er tegnet efter standarden for smalle kileremme',
      'Remmens flanker er tegnet i sporets vinkel',
      'Spændebøsningernes ydre mål, den lille skives nav og skive, armenes tværsnit, akslerne, motoren, lejebukken og skinnerne er antaget',
    ],
    stykliste: 'Katalogets tabeller og tegninger',
  },
  dele: [
    { navn: 'Lille remskive', label: 're_lille' },
    { navn: 'Stor remskive med skrå arme', label: 're_stor' },
    { navn: 'Kileremme', label: 're_rem' },
    { navn: 'Spændebøsninger', label: 're_boesning' },
    { navn: 'Motor', label: 're_motor' },
    { navn: 'Lejebuk med aksel', label: 're_leje' },
    { navn: 'Spændeskinner', label: 're_skinne' },
  ],
  labels: [
    { id: 're_lille', lag: 'dele', gruppe: 'Remtræk', navn: 'Lille remskive', def: 'Skiven på motoren driver remmene. Jo mindre den er i forhold til den store skive, jo mere sættes omdrejningstallet ned.' },
    { id: 're_stor', lag: 'dele', gruppe: 'Remtræk', navn: 'Stor remskive', def: 'Den drevne skive drejer langsommere, men med større moment. De skrå arme gør skiven let og mindsker spændingerne i støbegodset.' },
    { id: 're_spor', lag: 'dele', gruppe: 'Remtræk', navn: 'Kilerille', def: 'Remmen bærer på siderne af sporet og ikke i bunden. Kilevirkningen trykker siderne hårdt mod remmen, så friktionen bliver flere gange større end på en flad rem.' },
    { id: 're_rem', lag: 'dele', gruppe: 'Remtræk', navn: 'Kilerem', def: 'Smalle kileremme har trækstrenge, der tager trækket, i en gummikrop med kileformet tværsnit. Flere remme side om side deler kraften.' },
    { id: 're_boesning', lag: 'dele', gruppe: 'Remtræk', navn: 'Spændebøsning', def: 'En konisk bøsning spændes ind i skivens nav med skruer, så skiven sidder fast og centreret på akslen uden pasning.' },
    { id: 're_motor', lag: 'dele', gruppe: 'Remtræk', navn: 'Motor', def: 'Motoren driver den lille skive.' },
    { id: 're_leje', lag: 'dele', gruppe: 'Remtræk', navn: 'Lejebuk', def: 'Lejet optager remtrækket, der trækker akslen mod motoren.' },
    { id: 're_skinne', lag: 'dele', gruppe: 'Remtræk', navn: 'Spændeskinner', def: 'Motoren står på skinner, så man kan skubbe den væk fra den anden skive og stramme remmene.' },
    { id: 're_traek', lag: 'tryk', navn: 'Trækkende part', symbol: 'F_1', enhed: 'N', def: 'Den part, der løber ind på den drivende skive, er strammest. Forskellen mellem de to parters kræfter er den kraft, der overføres.' },
    { id: 're_slap', lag: 'tryk', navn: 'Slap part', symbol: 'F_2', enhed: 'N', def: 'Den part, der løber fra den drivende skive, er slappest. Den må ikke blive helt slap, ellers glider remmen.' },
    { id: 're_i', lag: 'effekt', navn: 'Udveksling', symbol: 'i', def: 'Den store skives diameter delt med den lilles. Omdrejningstallet deles med udvekslingen, og momentet ganges med den, når man ser bort fra tab.' },
    { id: 're_v', lag: 'effekt', navn: 'Remhastighed', symbol: 'v', enhed: 'm/s', def: 'Remmens hastighed er den samme over begge skiver: datumdiameteren gange π gange omdrejningstallet.' },
    { id: 're_beta', lag: 'effekt', navn: 'Omslutningsvinkel', symbol: 'β', def: 'Den vinkel af den lille skive, som remmen ligger an på. Jo større vinkel, jo større forhold mellem kræfterne i de to parter kan remmen holde uden at glide.' },
    { id: 're_P', lag: 'effekt', navn: 'Effekt', symbol: 'P', enhed: 'kW', def: 'Forskellen mellem kræfterne i den trækkende og den slappe part gange remhastigheden.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 92; // 1 enhed = 92 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    // Den lille skive og remmene skæres op i kvadranten x < 0, y > 0; remmen ligger i sporene i snittet y = 0
    const kvart = [new T.Plane(new T.Vector3(1, 0, 0), 0), new T.Plane(new T.Vector3(0, -1, 0), 0)];
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}, klip = false) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.5, metalness: 0.4, side: T.DoubleSide, clippingPlanes: klip ? kvart : [], clipIntersection: true, ...ekstra });
    const støbejern = mat(0x4f5862, { metalness: 0.55, roughness: 0.45 });
    const støbejernSnit = mat(0x4f5862, { metalness: 0.55, roughness: 0.45 }, true);
    const bøsningMat = mat(0x8c939b, { metalness: 0.7, roughness: 0.3 });
    const bøsningSnit = mat(0x8c939b, { metalness: 0.7, roughness: 0.3 }, true);
    const stål = mat(0xa7aeb6, { metalness: 0.7, roughness: 0.3 });
    const gummi = mat(0x232427, { roughness: 0.85, metalness: 0.05 }, true);
    const motorMat = mat(0x2f5b8a, { metalness: 0.3, roughness: 0.55 });
    const grå = mat(0x6b7178, { metalness: 0.4 });
    const gruppe = new T.Group();

    // Drejet om en akse langs z gennem (x, y): profil [r, z]
    const omZ = (profil: [number, number][], m: THREE.Material, far: THREE.Object3D, seg = 72) => {
      const me = drej(T, mmP(profil), m, { segmenter: seg });
      far.add(me);
      return me;
    };
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), m);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      far.add(me);
      return me;
    };

    // Fælgen med to kilespor: profil [r, z]
    const tanH = Math.tan(VINKEL / 2);
    const fælg = (dm: number, du: number, ri: number): [number, number][] => {
      const rd = dm / 2;
      const ro = du / 2;
      const rb = rd - H_SPOR;
      const wo = LP / 2 + (ro - rd) * tanH;
      const wb = LP / 2 - H_SPOR * tanH;
      const pkt: [number, number][] = [[ri, -B / 2], [ro, -B / 2]];
      for (const zc of [-E / 2, E / 2]) pkt.push([ro, zc - wo], [rb, zc - wb], [rb, zc + wb], [ro, zc + wo]);
      pkt.push([ro, B / 2], [ri, B / 2]);
      return pkt;
    };

    // Den lille skive: fælg, massiv skive og nav, der sidder inde fra den ene side; spændebøsning og motorens aksel
    const lille = new T.Group();
    gruppe.add(lille);
    omZ(fælg(DM1, DU1, DI1 / 2), støbejernSnit, lille);
    omZ([[37.5, -6], [DI1 / 2 + 0.5, -6], [DI1 / 2 + 0.5, 6], [37.5, 6]], støbejernSnit, lille);
    const zNav = B / 2 - N1; // navet sidder inde fra forsiden
    omZ([[BØSNING1.r, zNav - L1], [37.5, zNav - L1], [37.5, zNav], [BØSNING1.r, zNav]], støbejernSnit, lille);
    omZ([[BØSNING1.aksel, zNav - L1], [BØSNING1.r, zNav - L1], [BØSNING1.r, zNav - L1 + BØSNING1.l], [BØSNING1.aksel, zNav - L1 + BØSNING1.l]], bøsningSnit, lille);
    omZ([[0, -90], [BØSNING1.aksel, -90], [BØSNING1.aksel, zNav], [0, zNav]], stål, lille, 32);

    // Den store skive: fælg, nav med udstik og fem skrå arme; spændebøsning og aksel
    const stor = new T.Group();
    stor.position.x = mm(C);
    gruppe.add(stor);
    omZ(fælg(DM2, DU2, DI2 / 2), støbejern, stor);
    omZ([[BØSNING2.r, -L2 / 2], [D_NAV2 / 2, -L2 / 2], [D_NAV2 / 2, L2 / 2], [BØSNING2.r, L2 / 2]], støbejern, stor);
    omZ([[BØSNING2.aksel, -L2 / 2], [BØSNING2.r, -L2 / 2], [BØSNING2.r, -L2 / 2 + BØSNING2.l], [BØSNING2.aksel, -L2 / 2 + BØSNING2.l]], bøsningMat, stor);
    omZ([[0, -150], [BØSNING2.aksel, -150], [BØSNING2.aksel, L2 / 2 + 5], [0, L2 / 2 + 5]], stål, stor, 32);
    const rArm0 = D_NAV2 / 2 - 2;
    const rArm1 = DI2 / 2 + 2;
    for (let i = 0; i < 5; i++) {
      const a = (i * 2 * Math.PI) / 5;
      const g = new T.Group();
      g.rotation.z = a;
      const arm = new T.Mesh(new T.BoxGeometry(mm(rArm1 - rArm0), mm(22), mm(14)), støbejern);
      arm.position.x = mm((rArm0 + rArm1) / 2);
      arm.rotation.y = (12 * Math.PI) / 180; // armene er skrå
      g.add(arm);
      stor.add(g);
    }

    // Remmene: et kileformet tværsnit ført rundt om de to skiver i datumlinjen
    const β = Math.asin((DM2 - DM1) / 2 / C);
    const r1 = DM1 / 2;
    const r2 = DM2 / 2;
    const ret = C * Math.cos(β);
    const bue1 = r1 * (Math.PI - 2 * β);
    const bue2 = r2 * (Math.PI + 2 * β);
    const Ldatum = 2 * ret + bue1 + bue2;
    // Punkt, retning og udadvendt normal i afstanden s langs remmen (mod uret set forfra)
    const langs = (s: number) => {
      s = ((s % Ldatum) + Ldatum) % Ldatum;
      const a0 = Math.PI / 2 + β;
      if (s < bue1) {
        const a = a0 + s / r1;
        return { p: [r1 * Math.cos(a), r1 * Math.sin(a)], t: [-Math.sin(a), Math.cos(a)], n: [Math.cos(a), Math.sin(a)] };
      }
      s -= bue1;
      const nl = [-Math.sin(β), -Math.cos(β)];
      if (s < ret) {
        const p0 = [r1 * nl[0], r1 * nl[1]];
        const d = [C - (r2 - r1) * Math.sin(β), -(r2 - r1) * Math.cos(β)].map((v) => v / ret);
        return { p: [p0[0] + d[0] * s, p0[1] + d[1] * s], t: d, n: nl };
      }
      s -= ret;
      if (s < bue2) {
        const a = -Math.PI / 2 - β + s / r2;
        return { p: [C + r2 * Math.cos(a), r2 * Math.sin(a)], t: [-Math.sin(a), Math.cos(a)], n: [Math.cos(a), Math.sin(a)] };
      }
      s -= bue2;
      const nu = [-Math.sin(β), Math.cos(β)];
      const p0 = [C + r2 * nu[0], r2 * nu[1]];
      const d = [-(C - (r2 - r1) * Math.sin(β)), -(r2 - r1) * Math.cos(β)].map((v) => v / ret);
      return { p: [p0[0] + d[0] * s, p0[1] + d[1] * s], t: d, n: nu };
    };
    const tværsnit: [number, number][] = [[RT, -TOP / 2], [RT, TOP / 2], [-RB, TOP / 2 - (RT + RB) * tanH], [-RB, -TOP / 2 + (RT + RB) * tanH]];
    const remGeo = (zc: number) => {
      const n = 360;
      const pos: number[] = [];
      for (let i = 0; i < n; i++) {
        const { p, n: nn } = langs((i * Ldatum) / n);
        for (const [rr, zz] of tværsnit) pos.push(mm(p[0] + nn[0] * rr), mm(p[1] + nn[1] * rr), mm(zc + zz));
      }
      const idx: number[] = [];
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        for (let k = 0; k < 4; k++) {
          const k2 = (k + 1) % 4;
          const a = i * 4 + k;
          const b = i * 4 + k2;
          const c = j * 4 + k;
          const d = j * 4 + k2;
          idx.push(a, c, b, b, c, d);
        }
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      return geo;
    };
    const remme = new T.Group();
    gruppe.add(remme);
    for (const zc of [-E / 2, E / 2]) remme.add(new T.Mesh(remGeo(zc), gummi));
    // Mærker på remmenes ryg, så man kan se dem løbe
    const mærkeMat = mat(0xd8d2c0, { roughness: 0.7, metalness: 0 }, true);
    const mærker: { me: THREE.Mesh; s0: number }[] = [];
    for (const zc of [-E / 2, E / 2]) {
      for (let i = 0; i < 10; i++) {
        const me = new T.Mesh(new T.BoxGeometry(mm(14), mm(0.6), mm(TOP - 3)), mærkeMat);
        me.position.z = mm(zc);
        remme.add(me);
        mærker.push({ me, s0: (i * Ldatum) / 10 + (zc > 0 ? Ldatum / 20 : 0) });
      }
    }

    // Motoren på spændeskinner, lejebukken under den store skives aksel og en ramme
    const motor = new T.Group();
    gruppe.add(motor);
    omZ([[0, -380], [95, -380], [95, -100], [0, -100]], motorMat, motor, 48);
    for (let z = -360; z <= -130; z += 22) omZ([[95, z], [104, z], [104, z + 6], [95, z + 6]], motorMat, motor, 48);
    omZ([[0, -100], [70, -100], [70, -88], [0, -88]], motorMat, motor, 48);
    omZ([[0, -460], [88, -460], [88, -380], [0, -380]], grå, motor, 48); // blæserkappen
    kasse(-80, 80, -112, -95, -360, -120, motorMat, motor);
    kasse(-110, 110, -130, -112, -380, -100, grå); // skinnerne
    kasse(-120, -100, -145, -112, -380, -100, grå);
    kasse(100, 120, -145, -112, -380, -100, grå);
    kasse(C - 55, C + 55, -60, 55, -120, -70, grå); // lejebukken
    kasse(C - 70, C + 70, -145, -60, -125, -65, grå);
    kasse(-150, C + 90, -160, -145, -400, -60, grå); // rammen

    // Kræfterne i parterne (laget "tryk"): en rød pil på den trækkende part og en blå på den slappe
    const pil = (farve: number, s: number, ud: number) => {
      const { p, t, n } = langs(s);
      const g = new T.Group();
      const m = new T.MeshBasicMaterial({ color: farve });
      const skaft = new T.Mesh(new T.CylinderGeometry(mm(3), mm(3), mm(120), 12), m);
      skaft.rotation.z = -Math.PI / 2;
      const spids = new T.Mesh(new T.ConeGeometry(mm(8), mm(24), 16), m);
      spids.rotation.z = -Math.PI / 2;
      spids.position.x = mm(72);
      g.add(skaft, spids);
      g.position.set(mm(p[0] + n[0] * ud), mm(p[1] + n[1] * ud), mm(E + 12));
      g.rotation.z = Math.atan2(t[1], t[0]); // i remmens løberetning
      gruppe.add(g);
      return g;
    };
    const sTræk = bue1 + ret + bue2 + ret / 2; // øverste part
    const sSlap = bue1 + ret / 2; // nederste part
    const trækPil = pil(0xe0453a, sTræk, 30);
    const slapPil = pil(0x2f6fe0, sSlap, 30);
    slapPil.scale.setScalar(0.6);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    const ω1 = 2.2;
    return {
      gruppe,
      ankre: {
        re_lille: p(-DU1 / 2 * 0.7, -DU1 / 2 * 0.7, B / 2),
        re_stor: p(C + (DI2 / 2 + 5) * Math.cos(-0.6), (DI2 / 2 + 5) * Math.sin(-0.6), B / 2),
        re_spor: p(-r1 - 1, 0, -E / 2 - 4),
        re_rem: p(C / 2, r1 + (r2 - r1) / 2 + RT + 4, E / 2),
        re_boesning: p(C + BØSNING2.r - 2, 0, L2 / 2),
        re_motor: p(0, 104, -250),
        re_leje: p(C, 55, -95),
        re_skinne: p(110, -112, -150),
        re_traek: p(C / 2, r1 + (r2 - r1) / 2 + 30, E + 12),
        re_slap: p(C / 2, -(r1 + (r2 - r1) / 2) - 30, E + 12),
        re_i: p(C, r2 + 5, 0),
        re_v: p(C * 0.75, -(r1 + (r2 - r1) * 0.75) - 5, E / 2),
        re_beta: p(-r1 - 4, 0, B / 2),
        re_P: p(0, -40, B / 2),
      },
      lagObjekter: { tryk: [trækPil, slapPil] },
      kamera: { position: [3.0, 3.6, 10.4], mål: [2.5, -0.3, -1.3] },
      opdater(t) {
        // Remmen løber mod uret; den store skive drejer halvt så hurtigt som den lille
        lille.rotation.z = ω1 * t;
        stor.rotation.z = (ω1 * t * DM1) / DM2;
        const v = ω1 * r1;
        for (const { me, s0 } of mærker) {
          const { p: pp, t: tt, n } = langs(s0 + v * t);
          me.position.x = mm(pp[0] + n[0] * (RT + 0.3));
          me.position.y = mm(pp[1] + n[1] * (RT + 0.3));
          me.rotation.z = Math.atan2(tt[1], tt[0]);
        }
      },
      enhedPrMm: mm(1),
    };
  },
};

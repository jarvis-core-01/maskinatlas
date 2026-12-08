// Centrifugalblæser (radialblæser med spiralhus) ebm-papst G2E140-AE77-01, tegnet efter ebm-papst's
// driftsvejledning (Item no. 11113-5-9970): produkttegningen (husets højde og bredde, akslens placering, husets dybde,
// udløbsflangen med åbning og huller, indløbets og motorpladens diametre) og de tekniske data (løbehjulets størrelse,
// materialer, omdrejningsretning, motorstørrelse og kuglelejer). Spiralen er tegnet glat gennem de målte kanter;
// skovlene og motorens indre er antaget.
// Akslen ligger langs z med motorsiden mod +z og indløbet mod −z; x og y er som på tegningens sidebillede (set fra
// motorsiden), med udløbet til venstre foroven. Snittet fjerner den øverste kvart på motorsiden (z > 0 og y > 0).
import type * as THREE from 'three';
import { drej, materialer, modUret, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra produkttegningen. Mål i mm, fra akslen.
const X_FLANGE = -103; // udløbsflangens forside
const T_FLANGE = 5;
const B_FLANGE = 130; // på langs af akslen
const H_FLANGE = 120;
const Y_TOP = 247.5 - 107.5; // husets top over akslen
const ÅBNING_B = 94;
const ÅBNING_H = 92;
const Y_ÅBNING = 91; // åbningens midte over akslen (sidebilledet); åbningen går op til kanalens loft
const HUL_B = 115; // hullernes afstand på langs af akslen
const HUL_H = 105;
const R_HUL = 6.3 / 2;
const D_HUS = 100; // husets dybde
const R_INDLØB = 118 / 2;
const R_PLADE = 158 / 2; // motorpladen
const R_HJUL = 140 / 2; // løbehjulets størrelse
// Spiralens yderkant [vinkel fra +x mod uret set fra motorsiden, radius]: bunden og højre side fra tegningen
// (107,5 og 226,8 − 103), toppen fra husets højde, og ved tungen målt på tegningen
const SPIRAL: [number, number][] = [[150, 92], [180, 93], [214, 100], [270, 107.5], [360, 226.8 - 103], [420, 139], [450, Y_TOP]];

// Antaget
const VÆG = 3;
const R_SKOVL_I = 56;
const N_SKOVLE = 36;

export const centrifugalblaeser: Komponent = {
  id: 'centrifugalblaeser',
  titel: 'Centrifugalblæser',
  beskrivelse: 'Radialblæser med spiralhus og fremadbøjede skovle, skåret op: luften suges ind midt i løbehjulet, slynges ud mellem skovlene og samles i spiralhuset, der fører den til udløbet. Motoren har udvendig rotor og sidder inde i løbehjulet.',
  fag: 'Klimateknik',
  kilde: {
    titel: 'Operating instructions G2E140-AE77-01',
    udgiver: 'ebm-papst Mulfingen',
    udgave: 'Item no. 11113-5-9970, Change 260699 (2022-06-23)',
    url: 'https://img.ebmpapst.com/products/manuals/G2E140AE7701-BA-ENU.pdf',
    model: 'G2E140-AE77-01 (fremadbøjede skovle, enkelt indløb, med hus)',
    maal: [
      'Husets højde og bredde, akslens placering og husets dybde (produkttegningen)',
      'Udløbsflangen: størrelse, åbning og hullernes placering og diameter',
      'Indløbets og motorpladens diametre',
      'Løbehjulets størrelse, materialerne, omdrejningsretningen, motorstørrelsen og kuglelejerne (de tekniske data)',
    ],
    antaget: [
      'Spiralens form er tegnet glat gennem husets yderkanter på tegningen; tungens placering er målt på tegningen',
      'Skovlenes antal, form og bredde, motorens indre opbygning, lejerne og godstykkelserne er antaget',
      'Kablet og husets gevindbøsninger er ikke vist',
      'Snittet fjerner den øverste kvart på motorsiden: på tværs ses spiralen og skovlene, på langs motoren',
    ],
    stykliste: 'Produkttegningen og de tekniske data (hus, løbehjul, motor og lejer)',
  },
  dele: [
    { navn: 'Spiralhus', label: 'cb_hus' },
    { navn: 'Tunge', label: 'cb_tunge' },
    { navn: 'Udløb med flange', label: 'cb_udloeb' },
    { navn: 'Indløb', label: 'cb_indloeb' },
    { navn: 'Løbehjul', label: 'cb_hjul' },
    { navn: 'Skovle', label: 'cb_skovl' },
    { navn: 'Udvendig rotor med magneter', label: 'cb_rotor' },
    { navn: 'Stator med vikling', label: 'cb_stator' },
    { navn: 'Kuglelejer', label: 'cb_leje' },
    { navn: 'Motorplade', label: 'cb_plade' },
  ],
  labels: [
    { id: 'cb_hus', lag: 'dele', gruppe: 'Hus og hjul', navn: 'Spiralhus', def: 'Huset bliver bredere hele vejen rundt, så luften kan samles uden at miste fart. Det omsætter en del af luftens hastighed til tryk.' },
    { id: 'cb_tunge', lag: 'dele', gruppe: 'Hus og hjul', navn: 'Tunge', def: 'Tungen skiller den luft, der går ud, fra den, der kører en omgang til. En lille afstand til løbehjulet giver højt tryk, men også mere støj.' },
    { id: 'cb_udloeb', lag: 'dele', gruppe: 'Hus og hjul', navn: 'Udløb', def: 'Udløbet er en firkantet kanal med flange, som kanalen eller apparatet boltes på.' },
    { id: 'cb_indloeb', lag: 'dele', gruppe: 'Hus og hjul', navn: 'Indløb', def: 'Luften suges ind gennem hullet i siden og ind midt i løbehjulet.' },
    { id: 'cb_hjul', lag: 'dele', gruppe: 'Hus og hjul', navn: 'Løbehjul', def: 'Løbehjulet er af galvaniseret stålplade og sidder direkte på motorens rotor.' },
    { id: 'cb_skovl', lag: 'dele', gruppe: 'Hus og hjul', navn: 'Skovle', def: 'Skovlene er bøjet frem i omløbsretningen. Det giver meget luft fra en lille blæser ved lav hastighed, men virkningsgraden er lavere end med bagudbøjede skovle.' },
    { id: 'cb_rotor', lag: 'dele', gruppe: 'Motor', navn: 'Udvendig rotor', def: 'Rotoren er en kop med magneter, der drejer uden om statoren. Løbehjulet er sat fast på den.' },
    { id: 'cb_stator', lag: 'dele', gruppe: 'Motor', navn: 'Stator', def: 'Statoren med viklingerne står stille på motorpladen. Strømmen i viklingerne laver det magnetfelt, der trækker rotoren rundt.' },
    { id: 'cb_leje', lag: 'dele', gruppe: 'Motor', navn: 'Kuglelejer', def: 'Akslen løber i to kuglelejer, der er smurt for hele levetiden.' },
    { id: 'cb_plade', lag: 'dele', gruppe: 'Motor', navn: 'Motorplade', def: 'Motoren er skruet fast på pladen, som lukker huset på motorsiden.' },
    { id: 'cb_luft', lag: 'tryk', navn: 'Luftstrøm', def: 'Luften får fart og tryk i løbehjulet og mere tryk i spiralhuset, hvor farten falder igen. Ved udløbet er trykket højest.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 50; // 1 enhed = 50 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0), new T.Plane(new T.Vector3(0, -1, 0), 0)];
    const m = materialer(T, { x: snit, z: snit, kryds: true });
    const std = (farve: number, metal = 0.3, ru = 0.6) => new T.MeshStandardMaterial({ color: farve, metalness: metal, roughness: ru, side: T.DoubleSide, clippingPlanes: snit, clipIntersection: true });
    const hus = m.alu; // trykstøbt aluminium
    const hjul = m.roterende; // galvaniseret stålplade; roterende dele har samme farve i alle modeller
    const blik = std(0x5f6672);
    const kobber = std(0xb87333, 0.5, 0.45);
    const magnet = std(0x3a3f47, 0.2, 0.7);
    const gruppe = new T.Group();
    const rotor = new T.Group();
    gruppe.add(rotor);

    const V2 = (a: number, b: number) => new T.Vector2(mm(a), mm(b));
    const ekstruder = (f: THREE.Shape, dybde: number, mat: THREE.Material) => new T.Mesh(new T.ExtrudeGeometry(modUret(T, f, 48), { depth: mm(dybde), bevelEnabled: false, curveSegments: 48 }), mat);
    // Form i (x, y) trukket langs z fra z0 til z1
    const opZ = (pkt: [number, number][], z0: number, z1: number, mat: THREE.Material, huller: THREE.Path[] = [], mål: THREE.Object3D = gruppe) => {
      const f = new T.Shape(pkt.map(([x, y]) => V2(x, y)));
      f.holes.push(...huller);
      const me = ekstruder(f, z1 - z0, mat);
      me.position.z = mm(z0);
      mål.add(me);
    };
    // Form i (z, y) trukket langs x: formens (u, v) = (−z, y)
    const opX = (pkt: [number, number][], x0: number, x1: number, mat: THREE.Material, huller: [number, number][][] = []) => {
      const f = new T.Shape(pkt.map(([z, y]) => V2(-z, y)));
      for (const h of huller) f.holes.push(new T.Path(h.map(([z, y]) => V2(-z, y))));
      const me = ekstruder(f, x1 - x0, mat);
      me.rotation.y = Math.PI / 2;
      me.position.x = mm(x0);
      gruppe.add(me);
    };
    // Drejet del om akslen (profil [r, z])
    const drejZ = (profil: [number, number][], mat: THREE.Material, mål: THREE.Object3D = gruppe) => mål.add(drej(T, mmP(profil), mat, { segmenter: 72 }));
    const cirkelHul = (x: number, y: number, r: number) => new T.Path().absarc(mm(x), mm(y), mm(r), 0, 2 * Math.PI, true);
    const firkant = (a0: number, a1: number, b0: number, b1: number): [number, number][] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
    const cirkel = (a: number, b: number, r: number, n = 20): [number, number][] =>
      Array.from({ length: n }, (_, i) => [a + r * Math.cos((2 * Math.PI * i) / n), b + r * Math.sin((2 * Math.PI * i) / n)] as [number, number]);

    // Spiralens yderkant r(vinkel) som en glat kurve gennem punkterne (monoton Hermite)
    const rSpiral = (g: number) => {
      const p = SPIRAL;
      if (g <= p[0][0]) return p[0][1];
      if (g >= p[p.length - 1][0]) return p[p.length - 1][1];
      let i = 0;
      while (g > p[i + 1][0]) i++;
      const hæld = (k: number) => {
        const s0 = k > 0 ? (p[k][1] - p[k - 1][1]) / (p[k][0] - p[k - 1][0]) : (p[1][1] - p[0][1]) / (p[1][0] - p[0][0]);
        const s1 = k < p.length - 1 ? (p[k + 1][1] - p[k][1]) / (p[k + 1][0] - p[k][0]) : s0;
        return (s0 + s1) / 2;
      };
      const h = p[i + 1][0] - p[i][0];
      const t = (g - p[i][0]) / h;
      return (2 * t ** 3 - 3 * t ** 2 + 1) * p[i][1] + (t ** 3 - 2 * t ** 2 + t) * h * hæld(i) + (-2 * t ** 3 + 3 * t ** 2) * p[i + 1][1] + (t ** 3 - t ** 2) * h * hæld(i + 1);
    };
    const pkt = (g: number, r: number): [number, number] => [r * Math.cos((g * Math.PI) / 180), r * Math.sin((g * Math.PI) / 180)];
    // Vinklen, hvor en kurve r(g) når højden y lige ved tungen
    const vedHøjde = (dr: number, y: number) => {
      let [a, b] = [140, 200];
      for (let i = 0; i < 40; i++) {
        const c = (a + b) / 2;
        if ((rSpiral(c) - dr) * Math.sin((c * Math.PI) / 180) > y) a = c;
        else b = c;
      }
      return (a + b) / 2;
    };
    const yBund = Y_ÅBNING - ÅBNING_H / 2; // udløbskanalens bund (åbningens underkant)
    const xKanal = X_FLANGE + T_FLANGE;
    const gYder = vedHøjde(0, yBund - VÆG);
    const gTunge = vedHøjde(VÆG, yBund);
    const yder: [number, number][] = [];
    for (let g = gYder; g < 450; g += 2) yder.push(pkt(g, rSpiral(g)));
    yder.push(pkt(450, rSpiral(450)));
    const inder: [number, number][] = [];
    for (let g = 450; g > gTunge; g -= 2) inder.push(pkt(g, rSpiral(g) - VÆG));
    inder.push(pkt(gTunge, rSpiral(gTunge) - VÆG));

    // Spiralhuset: væggen rundt (med udløbskanalens top og bund) mellem de to sider
    const bi = D_HUS / 2 - VÆG;
    opZ([...yder, [xKanal, Y_TOP], [xKanal, Y_TOP - VÆG], ...inder, [xKanal, yBund], [xKanal, yBund - VÆG]], -bi, bi, hus);
    const omrids: [number, number][] = [...yder, [xKanal, Y_TOP], [xKanal, yBund - VÆG]];
    opZ(omrids, bi, D_HUS / 2, hus, [cirkelHul(0, 0, R_PLADE - 4)]);
    opZ(omrids, -D_HUS / 2, -bi, hus, [cirkelHul(0, 0, R_INDLØB)]);
    // Udløbsflangen med åbning og fire huller
    const yMidt = Y_TOP - H_FLANGE / 2; // flangens midte; hullerne sidder symmetrisk i flangen
    opX(firkant(-B_FLANGE / 2, B_FLANGE / 2, Y_TOP - H_FLANGE, Y_TOP), X_FLANGE, xKanal, hus, [
      firkant(-ÅBNING_B / 2, ÅBNING_B / 2, Y_ÅBNING - ÅBNING_H / 2, Y_ÅBNING + ÅBNING_H / 2),
      ...[-1, 1].flatMap((sz) => [-1, 1].map((sy) => cirkel((sz * HUL_B) / 2, yMidt + (sy * HUL_H) / 2, R_HUL))),
    ]);
    // Indløbskraven og motorpladen
    drejZ([[R_INDLØB, -D_HUS / 2 - 4], [R_INDLØB + 7, -D_HUS / 2 - 4], [R_INDLØB + 7, -D_HUS / 2], [R_INDLØB, -D_HUS / 2]], hus);
    drejZ([[0, D_HUS / 2], [R_PLADE, D_HUS / 2], [R_PLADE, D_HUS / 2 + 3], [0, D_HUS / 2 + 3]], m.staalSnit);

    // Motoren: lejerør, stator med viklingshoveder og to kuglelejer står stille på motorpladen
    drejZ([[9, 1], [12, 1], [12, D_HUS / 2], [9, D_HUS / 2]], m.staalSnit);
    drejZ([[12, 6], [34, 6], [34, 34], [12, 34]], blik);
    for (const [z0, z1] of [[2, 6], [34, 38]]) drejZ([[14, z0], [31, z0], [31, z1], [14, z1]], kobber);
    for (const [z0, z1] of [[2, 8], [40, 46]]) drejZ([[5, z0], [9, z0], [9, z1], [5, z1]], m.lejeSnit);
    // Rotoren: kop med magneter, akslen og løbehjulet (bagskive, skovle og forring)
    drejZ([[0, -4], [40, -4], [40, 42], [36, 42], [36, -1], [0, -1]], hjul, rotor);
    drejZ([[34.8, 4], [36, 4], [36, 36], [34.8, 36]], magnet, rotor);
    drejZ([[0, -1], [5, -1], [5, 46], [0, 46]], m.staalSnit, rotor);
    drejZ([[40, 40], [R_HJUL, 40], [R_HJUL, 42], [40, 42]], hjul, rotor);
    drejZ([[R_SKOVL_I, -44], [R_HJUL, -44], [R_HJUL, -42], [R_SKOVL_I, -42]], hjul, rotor);
    // Skovlene: tynde plader, der går udad og bøjer frem i omløbsretningen (mod uret set fra motorsiden)
    const FREM = (18 * Math.PI) / 180;
    const skovl = (v: number): [number, number][] => {
      const p1 = [R_SKOVL_I * Math.cos(v), R_SKOVL_I * Math.sin(v)];
      const c = [(R_HJUL - 2.6) * Math.cos(v), (R_HJUL - 2.6) * Math.sin(v)];
      const p2 = [(R_HJUL - 0.6) * Math.cos(v + FREM), (R_HJUL - 0.6) * Math.sin(v + FREM)]; // pladetykkelsen holder sig inden for hjulet
      const midt: [number, number][] = [];
      const n: [number, number][] = [];
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        const b = [0, 1].map((k) => (1 - t) ** 2 * p1[k] + 2 * (1 - t) * t * c[k] + t ** 2 * p2[k]);
        const d = [0, 1].map((k) => 2 * (1 - t) * (c[k] - p1[k]) + 2 * t * (p2[k] - c[k]));
        const l = Math.hypot(d[0], d[1]);
        midt.push([b[0], b[1]]);
        n.push([-d[1] / l, d[0] / l]);
      }
      const t2 = 0.5;
      return [...midt.map(([x, y], i) => [x + n[i][0] * t2, y + n[i][1] * t2] as [number, number]), ...midt.map(([x, y], i) => [x - n[i][0] * t2, y - n[i][1] * t2] as [number, number]).reverse()];
    };
    const V0 = Math.PI / 2;
    for (let k = 0; k < N_SKOVLE; k++) opZ(skovl(V0 + (2 * Math.PI * k) / N_SKOVLE), -42, 40, hjul, [], rotor);

    // Luften: ind gennem indløbet bagfra, ud mellem skovlene foroven, rundt i spiralen og ud af udløbet
    const P = (p: number[][]) => p.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const luft = strømbånd(T, [P([[24, 42, -240], [24, 42, -70], [24, 42, -20], [26, 45, 6], [34, 94, 6], [0, 118, 6], [-45, 108, 6], [-85, Y_ÅBNING, 6], [X_FLANGE, Y_ÅBNING, 6], [X_FLANGE - 160, Y_ÅBNING, 6]])], {
      start: TRYKFARVER.lav, slut: TRYKFARVER.høj, radius: mm(5), fart: 0.45, antal: 12, opacitet: 0.9,
    });
    gruppe.add(luft.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    const rHusMidt = rSpiral(420) - VÆG / 2;
    const skovlAnker = p(0, 63, 0);
    // Vinklen fra skovlens rod til dens midterlinje ved radius r (labelet sidder midt på skovlen)
    const midtVinkel = (r: number) => {
      const [rc, r2] = [R_HJUL - 2.6, R_HJUL - 0.6];
      let v = 0;
      for (let i = 0; i <= 200; i++) {
        const t = i / 200;
        const x = (1 - t) ** 2 * R_SKOVL_I + 2 * (1 - t) * t * rc + t ** 2 * r2 * Math.cos(FREM);
        const y = t ** 2 * r2 * Math.sin(FREM);
        if (Math.hypot(x, y) <= r) v = Math.atan2(y, x);
      }
      return v;
    };
    const dV = midtVinkel(63);
    return {
      gruppe,
      ankre: {
        cb_hus: p(...pkt(60, rHusMidt), 0),
        cb_tunge: p(xKanal + 12, yBund - VÆG / 2, 0),
        cb_udloeb: p(X_FLANGE + T_FLANGE / 2, (Y_TOP - H_FLANGE + yBund) / 2, 0), // flangen under åbningen
        cb_indloeb: p(40, 45, -D_HUS / 2 - 2), // på indløbskraven
        cb_hjul: p(55, 0, 41),
        cb_skovl: skovlAnker,
        cb_rotor: p(38, 0, 20),
        cb_stator: p(23, 0, 20),
        cb_leje: p(7, 0, 43),
        cb_plade: p(65, 0, D_HUS / 2 + 1.5),
        cb_luft: p(0, 118, 6),
      },
      lagObjekter: { tryk: [luft.gruppe] },
      kamera: { position: [5.5, 4.5, 7.0], mål: [0, 0.3, 0] },
      opdater(t) {
        const v = t * 1.5; // mod uret set fra motorsiden
        rotor.rotation.z = v;
        luft.opdater(t);
        // Skovlens label følger den skovl, der står nærmest lodret foroven (midt på skovlen)
        const trin = (2 * Math.PI) / N_SKOVLE;
        const k = Math.round((Math.PI / 2 - V0 - v - dV) / trin);
        const a = V0 + v + k * trin + dV;
        skovlAnker.set(mm(63 * Math.cos(a)), mm(63 * Math.sin(a)), 0);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(0, 0, -D_HUS / 2 - 4), retning: new T.Vector3(0, 0, -1), dn: 2 * R_INDLØB },
        ud: { punkt: p(X_FLANGE, Y_ÅBNING), retning: new T.Vector3(-1, 0, 0), dn: ÅBNING_B },
      },
    };
  },
};

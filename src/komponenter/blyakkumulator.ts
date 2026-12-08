// Blyakkumulator: tre stationære enkeltceller EnerSys PowerSafe OPzS af typen med fire positive plader i serie, tegnet
// efter EnerSys' blad "PowerSafe OPzS Battery Range Summary" (US-OPzS-RS-001, oktober 2013): tabellen (cellens længde,
// bredde og højde), tegningen af cellerne i række med mellemrum, og afsnittet om opbygningen (rørformede positive
// plader, pastede negative flade plader, mikroporøse separatorer, gennemsigtig beholder med låg, fortyndet svovlsyre,
// polbolte med messingindsats, isolerede kobberforbindere og ventilpropper med flammefang).
// Pladernes højde og tykkelse, rørenes antal, separatorerne og syrestanden er antaget.
// Cellerne står i række langs x; pladerne står lodret med fladen vinkelret på x. Hver anden celle er drejet en halv
// omgang, så plus på den ene celle står ved siden af minus på den næste. Beholderne er gennemsigtige, så modellen
// er ikke skåret.
import type * as THREE from 'three';
import { drej } from './dele';
import type { Komponent, Model } from './typer';

// Fra bladet (den mindste celle). Mål i mm.
const L = 103; // langs rækken
const B = 206;
const H = 403; // til polernes top
const MELLEM = 10; // mellem cellerne i en række
const N_POS = 4; // typebetegnelsens første tal
// Antaget
const N_CELLER = 3;
const VÆG = 4;
const Y_LÅG = 372;
const T_LÅG = 14;
const Y_PLADE0 = 42; // pladerne står på bundklodser; rummet under er til slam
const Y_PLADE1 = 300;
const B_PLADE = 176;
const D_RØR = 8.5;
const T_NEG = 5.5;
const T_SEP = 1.4;
const Y_MIN = 322; // syrestanden: laveste og højeste streg
const Y_MAKS = 345;
const Z_POL = 60;
const R_POL = 11;

export const blyakkumulator: Komponent = {
  id: 'blyakkumulator',
  titel: 'Blyakkumulator',
  beskrivelse: 'Stationært blybatteri af enkeltceller, set gennem de gennemsigtige beholdere: i hver celle står positive rørplader og negative flade plader på skift med separatorer imellem i fortyndet svovlsyre. Cellerne er serieforbundet med isolerede kobberforbindere, så batteriets spænding er summen af cellernes.',
  fag: 'Elektriske installationer',
  kilde: {
    titel: 'PowerSafe OPzS, Battery Range Summary',
    udgiver: 'EnerSys',
    udgave: 'US-OPzS-RS-001, oktober 2013',
    url: 'https://www.enersys.com/493c0d/globalassets/documents/product-documentation/powersafe/opzs/amer/us-opzs-rs-001_1013.pdf',
    model: 'PowerSafe 4 OPzS 200',
    maal: [
      'Cellens længde, bredde og højde (tabellen) og mellemrummet mellem cellerne i en række (tegningen)',
      'Opbygningen: rørformede positive plader, pastede negative flade plader, mikroporøse separatorer, gennemsigtig beholder med låg, fortyndet svovlsyre, polbolte med messingindsats, isolerede kobberforbindere og ventilpropper med flammefang',
      'Antallet af positive plader (typebetegnelsens første tal)',
    ],
    antaget: [
      'Pladernes højde og tykkelse, rørenes antal, separatorernes tykkelse, bundklodserne og syrestanden er antaget',
      'At der er en negativ plade mere end der er positive, er den typiske opbygning',
      'Polernes placering og tre celler i række er valgt til modellen',
    ],
    stykliste: 'Bladets afsnit om opbygningen',
  },
  dele: [
    { navn: 'Positive rørplader', label: 'ba_pos' },
    { navn: 'Negative plader', label: 'ba_neg' },
    { navn: 'Separatorer', label: 'ba_sep' },
    { navn: 'Elektrolyt', label: 'ba_elek' },
    { navn: 'Beholder og låg', label: 'ba_kar' },
    { navn: 'Polbolte', label: 'ba_pol' },
    { navn: 'Celleforbindere', label: 'ba_forb' },
    { navn: 'Ventilprop', label: 'ba_prop' },
  ],
  labels: [
    { id: 'ba_pos', lag: 'dele', gruppe: 'Celle', navn: 'Positiv rørplade', def: 'Den positive plade er en række rør fyldt med blydioxid omkring støbte blystænger. Rørene holder på massen, så pladen tåler mange op- og afladninger.' },
    { id: 'ba_neg', lag: 'dele', gruppe: 'Celle', navn: 'Negativ plade', def: 'Den negative plade er en pastet, flad plade med svampet bly. Der er en negativ plade mere, end der er positive, så begge yderplader er negative.' },
    { id: 'ba_sep', lag: 'dele', gruppe: 'Celle', navn: 'Separator', def: 'Den mikroporøse separator holder pladerne fra hinanden, men lader syren og ionerne passere.' },
    { id: 'ba_elek', lag: 'dele', gruppe: 'Celle', navn: 'Elektrolyt', def: 'Fortyndet svovlsyre. Ved afladning bindes syren i pladerne som blysulfat, så vægtfylden falder; ved opladning stiger den igen.' },
    { id: 'ba_kar', lag: 'dele', gruppe: 'Celle', navn: 'Beholder', def: 'Beholderen er af gennemsigtig plast, så syrestanden og pladerne kan ses. Stregerne viser laveste og højeste syrestand.' },
    { id: 'ba_pol', lag: 'dele', gruppe: 'Celle', navn: 'Polbolt', def: 'Polerne er af bly med indstøbt messing og tætner gennem låget. De er farvemærket, så plus og minus ikke byttes om.' },
    { id: 'ba_forb', lag: 'dele', gruppe: 'Celle', navn: 'Celleforbinder', def: 'Forbinderne af kobber kobler cellerne i serie. De er isolerede, så værktøj ikke kan kortslutte dem, og hver celle kan stadig måles for sig.' },
    { id: 'ba_prop', lag: 'dele', gruppe: 'Celle', navn: 'Ventilprop', def: 'Gassen fra opladningen slipper ud gennem et flammefang i proppen, så en gnist udenfor ikke kan antænde knaldgassen i cellen.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 62; // 1 enhed = 62 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.6, metalness: 0.1, side: T.DoubleSide, ...ekstra });
    const karMat = mat(0xd6e4ea, { roughness: 0.1, transparent: true, opacity: 0.14, depthWrite: false });
    const syre = mat(0xbfdcf0, { roughness: 0.1, transparent: true, opacity: 0.1, depthWrite: false });
    const lågMat = mat(0x2c2f34, { roughness: 0.7 });
    const posMat = mat(0x5a3a2a, { roughness: 0.85 });
    const negMat = mat(0x7d848c, { roughness: 0.8, metalness: 0.2 });
    const sepMat = mat(0xe8e8e0, { roughness: 0.9 });
    const sepGennem = mat(0xe8e8e0, { roughness: 0.9, transparent: true, opacity: 0.55, depthWrite: false });
    const bly = mat(0x8a9099, { metalness: 0.4, roughness: 0.5 });
    const kobber = mat(0xc87533, { metalness: 0.7, roughness: 0.3 });
    const rød = mat(0xc0392b, { roughness: 0.6 });
    const sort = mat(0x1d1f22, { roughness: 0.6 });
    const isolering = mat(0x3b4048, { roughness: 0.7 }); // celleforbindernes isolering
    const gruppe = new T.Group();

    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material, far: THREE.Object3D) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), m);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      far.add(me);
      return me;
    };
    // Drejet del om en lodret akse gennem (x, z): profil [r, y]
    const lodret = (profil: [number, number][], m: THREE.Material, x: number, z: number, far: THREE.Object3D, seg = 32) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.position.set(mm(x), 0, mm(z));
      g.add(drej(T, mmP(profil), m, { segmenter: seg }));
      far.add(g);
    };

    // Pladestakken langs x: negativ, separator, positiv, separator, ... negativ
    const stak: { type: 'neg' | 'pos' | 'sep'; x: number; t: number }[] = [];
    const indre = L - 2 * VÆG;
    const tykkelser = N_POS * D_RØR + (N_POS + 1) * T_NEG + 2 * N_POS * T_SEP;
    const luft = (indre - 4 - tykkelser) / (4 * N_POS);
    let x = -indre / 2 + 2;
    for (let i = 0; i < 2 * N_POS + 1; i++) {
      const type = i % 2 === 0 ? 'neg' : 'pos';
      const t = type === 'neg' ? T_NEG : D_RØR;
      stak.push({ type, x: x + t / 2, t });
      x += t + luft;
      if (i < 2 * N_POS) {
        stak.push({ type: 'sep', x: x + T_SEP / 2, t: T_SEP });
        x += T_SEP + luft;
      }
    }

    const nRør = Math.floor(B_PLADE / (D_RØR + 1));
    const rørGeo = new T.CylinderGeometry(mm(D_RØR / 2), mm(D_RØR / 2), mm(Y_PLADE1 - Y_PLADE0 - 14), 12);
    const rør = new T.InstancedMesh(rørGeo, posMat, nRør * N_POS * N_CELLER);
    rør.frustumCulled = false; // rørene står i alle tre celler
    gruppe.add(rør);
    let nr = 0;
    const m4 = new T.Matrix4();
    const ankerPunkter: Record<string, THREE.Vector3> = {};

    for (let c = 0; c < N_CELLER; c++) {
      const celle = new T.Group();
      celle.position.x = mm((c - (N_CELLER - 1) / 2) * (L + MELLEM));
      if (c % 2 === 1) celle.rotation.y = Math.PI; // plus og minus skifter side
      gruppe.add(celle);
      const hb = B / 2;
      const hl = L / 2;
      // Beholderen (gennemsigtig) med bund og vægge, låget med kant, stregerne for syrestanden
      kasse(-hl, hl, 0, VÆG, -hb, hb, karMat, celle);
      kasse(-hl, -hl + VÆG, VÆG, Y_LÅG, -hb, hb, karMat, celle);
      kasse(hl - VÆG, hl, VÆG, Y_LÅG, -hb, hb, karMat, celle);
      kasse(-hl + VÆG, hl - VÆG, VÆG, Y_LÅG, -hb, -hb + VÆG, karMat, celle);
      kasse(-hl + VÆG, hl - VÆG, VÆG, Y_LÅG, hb - VÆG, hb, karMat, celle);
      kasse(-hl - 1, hl + 1, Y_LÅG, Y_LÅG + T_LÅG, -hb - 1, hb + 1, lågMat, celle);
      for (const y of [Y_MIN, Y_MAKS]) kasse(-hl + 10, -hl + 40, y - 0.8, y + 0.8, hb, hb + 0.4, sort, celle);
      // Syren op til midt mellem stregerne
      kasse(-hl + VÆG + 0.5, hl - VÆG - 0.5, VÆG + 0.5, (Y_MIN + Y_MAKS) / 2, -hb + VÆG + 0.5, hb - VÆG - 0.5, syre, celle);
      // Bundklodserne, som pladerne står på
      for (const z of [-60, 0, 60]) kasse(-hl + VÆG, hl - VÆG, VÆG, Y_PLADE0, z - 6, z + 6, sepMat, celle);
      // Pladerne og separatorerne
      for (const p of stak) {
        if (p.type === 'sep') {
          // Tegnet lidt smallere end pladerne og halvt gennemsigtig, så pladekanterne kan ses forfra
          kasse(p.x - p.t / 2, p.x + p.t / 2, Y_PLADE0 - 2, Y_PLADE1 + 6, -B_PLADE / 2 + 2, B_PLADE / 2 - 2, sepGennem, celle);
        } else if (p.type === 'neg') {
          kasse(p.x - p.t / 2, p.x + p.t / 2, Y_PLADE0, Y_PLADE1, -B_PLADE / 2, B_PLADE / 2, negMat, celle);
          kasse(p.x - 2, p.x + 2, Y_PLADE1, Y_PLADE1 + 14, -Z_POL - 10, -Z_POL + 10, bly, celle); // fanen til minusskinnen
        } else {
          // Positiv rørplade: rør mellem en bundliste og en topramme af bly med fane til plusskinnen
          kasse(p.x - p.t / 2, p.x + p.t / 2, Y_PLADE0, Y_PLADE0 + 6, -B_PLADE / 2, B_PLADE / 2, sepMat, celle);
          kasse(p.x - p.t / 2, p.x + p.t / 2, Y_PLADE1 - 8, Y_PLADE1, -B_PLADE / 2, B_PLADE / 2, bly, celle);
          kasse(p.x - 2, p.x + 2, Y_PLADE1, Y_PLADE1 + 14, Z_POL - 10, Z_POL + 10, bly, celle);
          for (let i = 0; i < nRør; i++) {
            const z = -B_PLADE / 2 + (D_RØR + 1) * (i + 0.5) + (B_PLADE - nRør * (D_RØR + 1)) / 2;
            const v = new T.Vector3(mm(p.x), mm((Y_PLADE0 + 6 + Y_PLADE1 - 8) / 2), mm(z));
            celle.updateMatrixWorld(true);
            v.applyMatrix4(celle.matrix);
            m4.makeTranslation(v.x, v.y, v.z);
            rør.setMatrixAt(nr++, m4);
          }
        }
      }
      // Skinnerne, der samler fanerne, og polbolte gennem låget med farvede ringe
      const xs = stak.filter((p) => p.type === 'pos').map((p) => p.x);
      const xn = stak.filter((p) => p.type === 'neg').map((p) => p.x);
      kasse(Math.min(...xs) - 3, Math.max(...xs) + 3, Y_PLADE1 + 14, Y_PLADE1 + 26, Z_POL - 12, Z_POL + 12, bly, celle);
      kasse(Math.min(...xn) - 3, Math.max(...xn) + 3, Y_PLADE1 + 14, Y_PLADE1 + 26, -Z_POL - 12, -Z_POL + 12, bly, celle);
      for (const [z, ring] of [[Z_POL, rød], [-Z_POL, sort]] as const) {
        lodret([[0, Y_PLADE1 + 20], [R_POL, Y_PLADE1 + 20], [R_POL, H - 6], [7, H - 6], [7, H], [0, H]], bly, 0, z, celle);
        lodret([[R_POL, Y_LÅG + T_LÅG], [R_POL + 6, Y_LÅG + T_LÅG], [R_POL + 6, Y_LÅG + T_LÅG + 3], [R_POL, Y_LÅG + T_LÅG + 3]], ring, 0, z, celle);
      }
      // Ventilproppen med flammefang midt på låget
      lodret([[0, Y_LÅG + T_LÅG], [15, Y_LÅG + T_LÅG], [15, Y_LÅG + T_LÅG + 6], [12, Y_LÅG + T_LÅG + 6], [12, H - 2], [0, H - 2]], mat(0xcfcfc8, { roughness: 0.8 }), 0, 0, celle);
      if (c === N_CELLER - 1) {
        celle.updateMatrixWorld(true);
        const s = (p: THREE.Vector3) => p.applyMatrix4(celle.matrix);
        const pos = stak.find((p) => p.type === 'pos')!;
        const neg = stak[0];
        const sep = stak[1];
        ankerPunkter.ba_pos = s(new T.Vector3(mm(pos.x), mm(200), mm(B_PLADE / 2 - 3)));
        ankerPunkter.ba_neg = s(new T.Vector3(mm(neg.x), mm(150), mm(B_PLADE / 2)));
        ankerPunkter.ba_sep = s(new T.Vector3(mm(sep.x), mm(250), mm(B_PLADE / 2 - 2)));
        ankerPunkter.ba_elek = s(new T.Vector3(mm(0), mm(Y_MIN + 5), mm(hb - 13)));
        ankerPunkter.ba_kar = s(new T.Vector3(mm(hl), mm(90), mm(hb - 40)));
        ankerPunkter.ba_pol = s(new T.Vector3(mm(0), mm(391), mm(Z_POL + R_POL)));
        ankerPunkter.ba_prop = s(new T.Vector3(mm(0), mm(H - 2), mm(0)));
      }
    }
    rør.instanceMatrix.needsUpdate = true;

    // Celleforbinderne: massive kobberskinner med isolering fra plus på en celle til minus på den næste
    for (let c = 0; c < N_CELLER - 1; c++) {
      const z = c % 2 === 0 ? Z_POL : -Z_POL;
      const x0 = (c - (N_CELLER - 1) / 2) * (L + MELLEM);
      const x1 = x0 + L + MELLEM;
      kasse(x0 - 14, x1 + 14, H - 8, H - 2, z - 15, z + 15, kobber, gruppe);
      kasse(x0 + 8, x1 - 8, H - 10, H + 2, z - 17, z + 17, isolering, gruppe);
    }
    // Kablerne til batteriets plus og minus
    const xEnde = ((N_CELLER - 1) / 2) * (L + MELLEM);
    const zPlus = (N_CELLER - 1) % 2 === 0 ? Z_POL : -Z_POL;
    for (const [xx, z, m] of [[xEnde, zPlus, rød], [-xEnde, -Z_POL, sort]] as const) {
      kasse(xx - 14, xx + 14, H - 8, H - 2, z - 14, z + 14, kobber, gruppe);
      const kabel = new T.Mesh(new T.CylinderGeometry(mm(8), mm(8), mm(80), 16), m);
      kabel.rotation.x = Math.PI / 2;
      kabel.position.set(mm(xx), mm(H - 5), mm(z + Math.sign(z) * 50));
      gruppe.add(kabel);
    }

    const p = (xx: number, y: number, z: number) => new T.Vector3(mm(xx), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        ba_pos: ankerPunkter.ba_pos,
        ba_neg: ankerPunkter.ba_neg,
        ba_sep: ankerPunkter.ba_sep,
        ba_elek: ankerPunkter.ba_elek,
        ba_kar: ankerPunkter.ba_kar,
        ba_pol: ankerPunkter.ba_pol,
        ba_forb: p(-(L + MELLEM) / 2, H + 2, Z_POL),
        ba_prop: ankerPunkter.ba_prop,
      },
      kamera: { position: [7.0, 9.6, 9.8], mål: [0, 2.9, 0] },
      opdater() {
        // Batteriet står stille
      },
    };
  },
};

// Overspændingsafleder (type 2) DEHNguard modular DG M TNS 275, tegnet efter DEHN's produktdatablad (952 400, hentet
// fra forhandleren Europa Components): måltegningen (bredden for fire moduler, højden, dybden, afsatsen og den forreste
// dels højde), kredsløbsdiagrammet (tre faser og nul hver gennem en overvåget varistor til PE) og tabellen (grøn og rød
// visning, rødt hus af termoplast, montering på DIN-skinne). Modulernes indre er antaget; databladet viser kun
// kredsløbsdiagrammet.
// DIN-skinnen ligger langs x bag på (z < 0), fronten vender mod +z, og faserne sidder foroven (+y). Det yderste modul
// til højre (nul) er skåret op gennem midten, så varistoren og den termiske afbryder ses.
import type * as THREE from 'three';
import { drej, fjeder, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra måltegningen. Mål i mm.
const B = 72; // fire moduler
const H = 90;
const DYBDE = 66;
const Z_AFSATS = 43.5;
const H_FRONT = 45;
const N_MODUL = 4;
// Antaget
const B_MODUL = B / N_MODUL;
const Z_SOKKEL = 36; // modulerne sidder i underdelen herfra
const Y_KLEMME = 34;

export const overspaendingsafleder: Komponent = {
  id: 'overspaendingsafleder',
  titel: 'Overspændingsafleder',
  beskrivelse: 'Overspændingsafleder til et trefaset TN-S-anlæg, med det ene modul skåret op: hver fase og nul er forbundet til jord gennem en varistor, der bliver ledende ved en overspænding og sender strømmen til PE. En termisk afbryder kobler modulet fra, hvis varistoren bliver for varm, og visningen skifter fra grøn til rød.',
  fag: 'Elektriske installationer',
  kilde: {
    titel: 'Product Datasheet: DEHNguard modular DG M TNS 275',
    udgiver: 'DEHN (hentet fra forhandleren Europa Components)',
    udgave: 'Part No. 952 400',
    url: 'https://www.europa-plc.com/_uploads/europa/952400.pdf',
    model: 'DG M TNS 275',
    maal: [
      'Bredden for fire moduler, højden, dybden, afsatsen og højden af den forreste del (måltegningen)',
      'Underdel med fire beskyttelsesmoduler, hvor tre faser og nul hver går gennem en overvåget varistor til PE (kredsløbsdiagrammet)',
      'Grøn og rød visning, rødt hus af termoplast, zinkoxidvaristorer og montering på DIN-skinne (tabellen og teksten)',
    ],
    antaget: [
      'Modulernes indre (varistorens størrelse og placering, den termiske afbryder og flaget i vinduet) er antaget; databladet viser kun kredsløbsdiagrammet',
      'Klemmernes placering på afsatserne og stikbenene bag på modulerne er antaget efter billedet',
    ],
    stykliste: 'Kredsløbsdiagrammet og tabellen',
  },
  dele: [
    { navn: 'Underdel med klemmer', label: 'oa_under' },
    { navn: 'Beskyttelsesmoduler', label: 'oa_modul' },
    { navn: 'Varistor', label: 'oa_varistor' },
    { navn: 'Termisk afbryder', label: 'oa_termo' },
    { navn: 'Visning', label: 'oa_vindue' },
    { navn: 'Klemmer', label: 'oa_klemme' },
    { navn: 'DIN-skinne', label: 'oa_skinne' },
  ],
  labels: [
    { id: 'oa_under', lag: 'dele', gruppe: 'Afleder', navn: 'Underdel', def: 'Underdelen sidder på DIN-skinnen og har klemmerne. Modulerne kan skiftes uden at løsne ledningerne.' },
    { id: 'oa_modul', lag: 'dele', gruppe: 'Afleder', navn: 'Beskyttelsesmodul', def: 'Hvert modul beskytter én leder mod jord: de tre faser og nul.' },
    { id: 'oa_varistor', lag: 'dele', gruppe: 'Afleder', navn: 'Varistor', def: 'Zinkoxidvaristoren leder næsten ikke ved normal spænding. Kommer der en overspænding, bliver den på et øjeblik ledende og sender strømmen til jord, så spændingen på anlægget holdes nede.' },
    { id: 'oa_termo', lag: 'dele', gruppe: 'Afleder', navn: 'Termisk afbryder', def: 'Bliver varistoren for varm, fordi den er slidt, smelter en lodning, og fjederen trækker kontakten fra. Så kobles modulet fra, før det kan bryde i brand.' },
    { id: 'oa_vindue', lag: 'dele', gruppe: 'Afleder', navn: 'Visning', def: 'Grønt i vinduet betyder, at modulet er i orden; rødt betyder, at det er koblet fra og skal skiftes.' },
    { id: 'oa_klemme', lag: 'dele', gruppe: 'Afleder', navn: 'Klemmer', def: 'Faserne og nul sluttes til foroven, jord (PE) forneden.' },
    { id: 'oa_skinne', lag: 'dele', gruppe: 'Afleder', navn: 'DIN-skinne', def: 'Afledere, automatsikringer og fejlstrømsafbrydere sættes på samme skinne i tavlen.' },
    { id: 'oa_stroem', lag: 'tryk', navn: 'Afledt strøm', def: 'Kun under en overspænding løber der strøm fra lederen gennem varistoren til PE. Ellers står varistoren som en afbrudt forbindelse.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 18; // 1 enhed = 18 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const xSnit = B / 2 - B_MODUL / 2; // midt i det yderste modul
    const snit = [new T.Plane(new T.Vector3(-1, 0, 0), mm(xSnit))];
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.55, metalness: 0.05, side: T.DoubleSide, ...ekstra });
    const rød = mat(0xd22b2b);
    const rødSnit = mat(0xd22b2b, { clippingPlanes: snit });
    const lys = mat(0xf1f1ee, { roughness: 0.8 });
    const mørk = mat(0x1d1f22);
    const grøn = mat(0x2fae4f, { emissive: 0x0b3a16 });
    const rødFlag = mat(0xe0352b);
    const varMat = mat(0x2d5b86, { roughness: 0.4 });
    const kobber = mat(0xc87533, { metalness: 0.7, roughness: 0.3 });
    const stål = mat(0xb9bec6, { metalness: 0.6, roughness: 0.35 });
    const gruppe = new T.Group();

    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), m);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      far.add(me);
      return me;
    };
    // Drejet del om en akse langs z gennem (x, y): profil [r, z]
    const langsZ = (profil: [number, number][], m: THREE.Material, x: number, y: number) => {
      const me = drej(T, mmP(profil), m, { segmenter: 24 });
      me.position.set(mm(x), mm(y), 0);
      gruppe.add(me);
    };

    // DIN-skinnen (topskinne, flangerne fremad mod apparatet)
    const hx = B / 2 + 24;
    kasse(-hx, hx, -13.5, 13.5, -7.5, -6.5, stål);
    for (const s of [-1, 1]) {
      kasse(-hx, hx, s > 0 ? 12.5 : -13.5, s > 0 ? 13.5 : -12.5, -7.5, 0, stål);
      kasse(-hx, hx, s > 0 ? 12.5 : -17.5, s > 0 ? 17.5 : -12.5, -1, 0, stål);
    }

    // Underdelen: ryg og afsatser med klemmer foroven (faserne og nul) og forneden (PE)
    const h = H / 2;
    const hf = H_FRONT / 2;
    kasse(-B / 2, B / 2, -h, h, 0, Z_SOKKEL, rød);
    for (const s of [-1, 1]) kasse(-B / 2, B / 2, s > 0 ? hf : -h, s > 0 ? h : -hf, Z_SOKKEL, Z_AFSATS, rød);
    const xMod = (i: number) => -B / 2 + B_MODUL * (i + 0.5);
    const klemmer: [number, number][] = [];
    for (let i = 0; i < N_MODUL; i++) klemmer.push([xMod(i), Y_KLEMME]);
    for (const x of [xMod(1), xMod(2)]) klemmer.push([x, -Y_KLEMME]);
    for (const [x, y] of klemmer) {
      langsZ([[0, Z_AFSATS - 4], [3.2, Z_AFSATS - 4], [3.2, Z_AFSATS + 0.6], [0, Z_AFSATS + 0.6]], stål, x, y);
      kasse(x - 2.6, x + 2.6, y - 0.5, y + 0.5, Z_AFSATS + 0.4, Z_AFSATS + 0.9, mørk); // kærven i skruen
      const ind = Math.sign(y) * h;
      const [ya, yb] = [ind - Math.sign(y) * 0.6, ind + Math.sign(y) * 0.2];
      kasse(x - 3.5, x + 3.5, Math.min(ya, yb), Math.max(ya, yb), 16, 26, mørk); // hullet til ledningen
    }

    // Beskyttelsesmodulerne: hus med vindue og greb; stikben bag ind i underdelen. Det yderste er skåret op.
    const flag: THREE.Mesh[] = [];
    for (let i = 0; i < N_MODUL; i++) {
      const sidst = i === N_MODUL - 1;
      const hus = sidst ? rødSnit : rød;
      const x0 = xMod(i) - B_MODUL / 2 + 0.3;
      const x1 = xMod(i) + B_MODUL / 2 - 0.3;
      // Huset som en skal, så det indre kan ses i snittet: front, top, bund og sider
      kasse(x0, x1, -hf, hf, DYBDE - 1.5, DYBDE, hus);
      for (const s of [-1, 1]) kasse(x0, x1, s > 0 ? hf - 1.5 : -hf, s > 0 ? hf : -hf + 1.5, Z_SOKKEL, DYBDE - 1.5, hus);
      kasse(x0, x0 + 1.2, -hf + 1.5, hf - 1.5, Z_SOKKEL, DYBDE - 1.5, hus);
      kasse(x1 - 1.2, x1, -hf + 1.5, hf - 1.5, Z_SOKKEL, DYBDE - 1.5, hus);
      kasse(x0 + 1.2, x1 - 1.2, -hf + 1.5, hf - 1.5, Z_SOKKEL, Z_SOKKEL + 1.5, hus);
      // Vinduet med flaget og et hvidt felt til påskriften
      kasse(xMod(i) - 5, xMod(i) + 5, 9, 17, DYBDE, DYBDE + 0.4, mørk);
      flag.push(kasse(xMod(i) - 4, xMod(i) + 4, 10, 16, DYBDE + 0.3, DYBDE + 0.6, grøn));
      kasse(xMod(i) - 6, xMod(i) + 6, -14, 4, DYBDE, DYBDE + 0.3, lys);
      kasse(xMod(i) - 6, xMod(i) + 6, -19, -17, DYBDE, DYBDE + 0.5, mørk); // greb
      // Stikbenene ind i underdelen
      for (const y of [-8, 8]) kasse(xMod(i) - 0.6, xMod(i) + 0.6, y - 3, y + 3, Z_SOKKEL - 8, Z_SOKKEL + 6, kobber);
    }

    // Det opskårne modul: varistoren, tilledningerne, den termiske afbryder med fjeder og flagets arm
    const xm = xMod(N_MODUL - 1);
    kasse(xm - 3, xm + 3, -15, 9, Z_SOKKEL + 6, DYBDE - 6, varMat);
    kasse(xm - 0.5, xm + 0.5, -15, -8, Z_SOKKEL + 2, Z_SOKKEL + 8, kobber); // fra varistoren til PE-benet
    kasse(xm - 0.5, xm + 0.5, 8, 12, Z_SOKKEL + 2, Z_SOKKEL + 18, kobber); // fra fasebenet til afbryderens kontakt
    kasse(xm - 0.5, xm + 0.5, 9, 13, Z_SOKKEL + 14, Z_SOKKEL + 22, mat(0xc9c9c0, { metalness: 0.5 })); // lodningen
    const glider = new T.Group();
    gruppe.add(glider);
    kasse(xm - 1.2, xm + 1.2, 12, 15, Z_SOKKEL + 16, DYBDE - 8, kobber, glider); // kontakten, der trækkes fremad
    const fj = new T.Group();
    fj.position.set(mm(xm), mm(13.5), mm(DYBDE - 8));
    fj.add(fjeder(T, mm(1.5), mm(0.3), 0, mm(5), 6, stål));
    gruppe.add(fj);
    kasse(xm - 0.8, xm + 0.8, 12, 15, DYBDE - 3, DYBDE - 1.5, rød); // anslaget for fjederen

    // Den afledte strøm i det opskårne modul: fra klemmen foroven gennem varistoren til PE forneden
    const P = (pkt: [number, number, number][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const strøm = strømbånd(T, [P([[xm + 4, h + 10, 21], [xm + 4, Y_KLEMME, 21], [xm + 4, 10, Z_SOKKEL + 10], [xm + 4, 0, Z_SOKKEL + 18], [xm + 4, -12, Z_SOKKEL + 12], [xm + 4, -20, Z_SOKKEL - 4], [xMod(2) + 4, -Y_KLEMME, 21], [xMod(2) + 4, -h - 10, 21]])], {
      start: TRYKFARVER.høj, slut: TRYKFARVER.lav, radius: mm(1.2), fart: 0.6, antal: 8, opacitet: 0.9,
    });
    gruppe.add(strøm.gruppe);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        oa_under: p(-B / 2 + 4, -h + 6, Z_AFSATS),
        oa_modul: p(xMod(1), -5, DYBDE),
        oa_varistor: p(xm, -6, DYBDE - 12),
        oa_termo: p(xm, 13.5, Z_SOKKEL + 18),
        oa_vindue: p(xMod(0), 13, DYBDE + 0.6),
        oa_klemme: p(xMod(0), Y_KLEMME, Z_AFSATS + 0.6),
        oa_skinne: p(hx - 8, 15, 0),
        oa_stroem: p(xm + 4, 0, Z_SOKKEL + 18),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [6.2, 3.4, 10.4], mål: [0.2, 0, 1.8] },
      opdater(t) {
        strøm.opdater(t);
        // Flaget står grønt; i det opskårne modul vises en gang imellem, at afbryderen er gået: kontakten trækkes frem,
        // og flaget skifter til rødt
        const gået = t % 16 > 11;
        glider.position.z = mm(gået ? 4 : 0);
        flag[N_MODUL - 1].material = gået ? rødFlag : grøn;
      },
    };
  },
};

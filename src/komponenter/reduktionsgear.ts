// Reduktionsgear (vende- og reduktionsgear med lamelkoblinger) ZF 3050, tegnet efter ZF's tekniske datablad
// (Technical Data Sheet - ZF 3050, 2026): målene A, B1, B2, H1, H2, L, L1 og L2, klokkehuset (SAE 1) og
// udgangsflangen, og beskrivelsen: tre aksler, en hydraulisk lamelkobling på den indgående aksel og en på bakakslen,
// indgang og udgang i hver sin ende, hus af aluminium, hærdede og slebne tandhjul og et trykleje på den udgående
// aksel. Udvekslingen 2,037 er en af bladets standardudvekslinger; den giver drevet og det udgående hjul
// syvogtyve og femoghalvtreds tænder, så begge drev står præcis A fra den udgående aksel. Husets indre, koblingernes
// opbygning og tilbehøret er antaget.
// x går langs akslerne fra klokkehusets flange (motoren mod −x) til udgangsflangen; y er højden fra husets bund; z på
// tværs med bakakslen mod −z. Forsiden (z > 0) er skåret væk gennem den indgående og den udgående aksel.
import type * as THREE from 'three';
import { drej, materialer, modUret, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet. Mål i mm.
const A = 255; // fra den udgående til den indgående aksel
const H1 = 250; // fra den udgående aksel ned til bunden
const H2 = 593; // fra den udgående aksel op til toppen (her oliefilteret)
const L = 668; // fra husets forkant (klokkehusets bagkant) til udgangsflangens ende
const L1 = 485; // husets længde forneden
const L2 = 132; // fra klokkehusets flange til huset forneden
const L3 = 150; // klokkehusets dybde
const SAE1 = { pilot: 511.2, bolte: 530.2, yder: 554.0 }; // klokkehus SAE 1
const FL = { yder: 225, bolte: 190, tap: 145, t: 25 }; // udgangsflangen
const N_DREV = 27; // udvekslingen 2,037 (55/27)
const N_HJUL = 55;

export const reduktionsgear: Komponent = {
  id: 'reduktionsgear',
  titel: 'Reduktionsgear',
  beskrivelse: 'Vende- og reduktionsgear til en skibsmotor, skåret op: den indgående aksel driver bakakslen gennem to lige store tandhjul, så den drejer den modsatte vej. En hydraulisk lamelkobling på hver aksel bestemmer, hvilket drev der trækker det store hjul på den udgående aksel: fremad den ene vej, bak den anden. Det store hjul giver reduktionen, og et trykleje tager propellens tryk.',
  fag: 'Forbrændingsmotorer',
  kilde: {
    titel: 'Technical Data Sheet - ZF 3050',
    udgiver: 'ZF Friedrichshafen (ZF Marine)',
    udgave: '2026',
    url: 'https://marine.zf.com/Matran_WS/data/file/tds/19',
    model: 'ZF 3050 med klokkehus SAE 1 (udveksling 55 til 27)',
    maal: [
      'Husets højde over og under den udgående aksel, bredden og længderne samt afstanden mellem den indgående og den udgående aksel (målene A, B, H og L)',
      'Klokkehusets flange (SAE 1) og udgangsflangens mål og huller',
      'Opbygningen efter beskrivelsen: tre aksler, en hydraulisk lamelkobling på den indgående aksel og en på bakakslen, indgang og udgang i hver sin ende og et trykleje på den udgående aksel',
      'Udvekslingen er en af bladets standardudvekslinger; tandtallene er valgt, så de giver den',
    ],
    antaget: [
      'Husets indre form, tandhjulenes modul og bredde, vendehjulenes størrelse og bakakslens placering er antaget, så drevene står præcis i akselafstanden fra det udgående hjul',
      'Koblingernes opbygning (tromle, lameller, stempel og nav), lejerne, oliefilteret og skifteventilen er tegnet efter den almindelige opbygning',
      'Klokkehusets dybde er bladets mål for den største klokke; den elastiske kobling til motoren er vist som et nav',
    ],
    stykliste: 'Beskrivelsen og målene i databladet',
  },
  dele: [
    { navn: 'Hus af aluminium', label: 'rg_hus' },
    { navn: 'Klokkehus med kobling', label: 'rg_klokke' },
    { navn: 'Indgående aksel', label: 'rg_ind' },
    { navn: 'Vendehjul', label: 'rg_vende' },
    { navn: 'Fremadkobling', label: 'rg_frem' },
    { navn: 'Bakkobling', label: 'rg_bak' },
    { navn: 'Drev', label: 'rg_drev' },
    { navn: 'Udgående tandhjul', label: 'rg_hjul' },
    { navn: 'Udgående aksel', label: 'rg_ud' },
    { navn: 'Trykleje', label: 'rg_tryk' },
    { navn: 'Udgangsflange', label: 'rg_flange' },
    { navn: 'Lameller', label: 'rg_lamel' },
    { navn: 'Koblingsstempel', label: 'rg_stempel' },
    { navn: 'Oliefilter', label: 'rg_filter' },
    { navn: 'Skifteventil', label: 'rg_ventil' },
  ],
  labels: [
    { id: 'rg_hus', lag: 'dele', gruppe: 'Gear', navn: 'Hus', def: 'Huset af aluminium bærer lejerne og er samtidig oliebeholder. Bunden er sump for smøreolien.' },
    { id: 'rg_klokke', lag: 'dele', gruppe: 'Gear', navn: 'Klokkehus', def: 'Klokkehuset boltes til motorens svinghjulshus. Indeni sidder den elastiske kobling til svinghjulet.' },
    { id: 'rg_ind', lag: 'dele', gruppe: 'Gear', navn: 'Indgående aksel', def: 'Akslen drejer med motoren og bærer fremadkoblingen og det ene vendehjul.' },
    { id: 'rg_vende', lag: 'dele', gruppe: 'Gear', navn: 'Vendehjul', def: 'To lige store tandhjul får bakakslen til at dreje lige så hurtigt som den indgående aksel, men den modsatte vej.' },
    { id: 'rg_frem', lag: 'dele', gruppe: 'Gear', navn: 'Fremadkobling', def: 'Når olietrykket presser lamellerne sammen, trækker den indgående aksel sit drev, og skibet sejler frem.' },
    { id: 'rg_bak', lag: 'dele', gruppe: 'Gear', navn: 'Bakkobling', def: 'Når bakkoblingen er sluttet, trækker bakakslen sit drev, og propellen drejer den modsatte vej. Den kobling, der ikke er sluttet, glider frit.' },
    { id: 'rg_drev', lag: 'dele', gruppe: 'Gear', navn: 'Drev', def: 'Det lille tandhjul på koblingens nav griber i det store hjul. Forholdet mellem tandtallene er gearets udveksling.' },
    { id: 'rg_hjul', lag: 'dele', gruppe: 'Gear', navn: 'Udgående tandhjul', def: 'Det store hjul får begge drev i indgreb og drejer langsommere end motoren med større moment.' },
    { id: 'rg_ud', lag: 'dele', gruppe: 'Udgang og styring', navn: 'Udgående aksel', def: 'Akslen fører momentet til propelakslen gennem udgangsflangen.' },
    { id: 'rg_tryk', lag: 'dele', gruppe: 'Udgang og styring', navn: 'Trykleje', def: 'Lejet tager propellens tryk både frem og bak, så motoren ikke belastes på langs.' },
    { id: 'rg_flange', lag: 'dele', gruppe: 'Udgang og styring', navn: 'Udgangsflange', def: 'Propelakslens flange boltes på her.' },
    { id: 'rg_lamel', lag: 'dele', gruppe: 'Udgang og styring', navn: 'Lameller', def: 'Skiftevis stållameller, der følger tromlen, og belagte lameller, der følger drevets nav. Sammenpresset overfører de momentet ved friktion.' },
    { id: 'rg_stempel', lag: 'dele', gruppe: 'Udgang og styring', navn: 'Stempel', def: 'Olietryk bag stemplet presser lamellerne sammen. Uden tryk skubber fjedre stemplet tilbage, og koblingen glider.' },
    { id: 'rg_filter', lag: 'dele', gruppe: 'Udgang og styring', navn: 'Oliefilter', def: 'Gearets egen pumpe sender olien gennem et fuldstrømsfilter og en køler til koblinger og lejer.' },
    { id: 'rg_ventil', lag: 'dele', gruppe: 'Udgang og styring', navn: 'Skifteventil', def: 'Den elektrisk styrede ventil sender olietrykket til frem- eller bakkoblingen.' },
    { id: 'rg_kraft', lag: 'tryk', navn: 'Kraftvej frem', def: 'Fremad går momentet fra den indgående aksel gennem fremadkoblingen til drevet og videre til det store hjul og den udgående aksel. Bakakslen drejer med, men dens kobling glider.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 100; // 1 enhed = 100 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const std = (farve: number, metal = 0.3, ru = 0.6) => new T.MeshStandardMaterial({ color: farve, metalness: metal, roughness: ru, side: T.DoubleSide, clippingPlanes: snit });
    const hus = m.alu;
    const stål = m.staalSnit;
    const hjul = m.roterende;
    const belægning = m.bronze;
    const gruppe = new T.Group();
    const V2 = (a: number, b: number) => new T.Vector2(mm(a), mm(b));
    const ekstruder = (f: THREE.Shape, dybde: number, mat: THREE.Material) => new T.Mesh(new T.ExtrudeGeometry(modUret(T, f, 48), { depth: mm(dybde), bevelEnabled: false, curveSegments: 48 }), mat);

    // Akslernes placering (y, z) set langs x
    const yUd = H1;
    const AKSEL = {
      ud: [yUd, 0] as [number, number],
      ind: [yUd + A, 0] as [number, number],
      bak: [0, 0] as [number, number],
    };
    const modul = (2 * A) / (N_DREV + N_HJUL);
    const rDrev = (N_DREV * modul) / 2;
    const rHjul = (N_HJUL * modul) / 2;
    const N_VENDE = 38;
    const rVende = (N_VENDE * modul) / 2;
    // Bakakslen står A fra den udgående aksel og to gange vendehjulets radius fra den indgående
    const vBak = 2 * Math.asin(rVende / A);
    AKSEL.bak = [yUd + A * Math.cos(vBak), -A * Math.sin(vBak)];

    // Grupper, der drejer om en aksel langs x gennem (y, z)
    const akselGruppe = (yz: [number, number]) => {
      const g = new T.Group();
      g.position.set(0, mm(yz[0]), mm(yz[1]));
      gruppe.add(g);
      return g;
    };
    // Drejet del om akslen: profil [r, x]
    const drejX = (g: THREE.Object3D, profil: [number, number][], mat: THREE.Material) => {
      const d = new T.Group();
      d.rotation.y = Math.PI / 2;
      d.add(drej(T, mmP(profil), mat, { segmenter: 64 }));
      g.add(d);
    };
    // Tandhjul med n tænder og delecirkelradius r fra x0 til x1 med en boring; fase = en tands vinkel (om x)
    const tandhjul = (g: THREE.Object3D, n: number, r: number, x0: number, x1: number, boring: number, fase: number) => {
      const ra = r + modul;
      const rf = r - 1.25 * modul;
      const pkt: THREE.Vector2[] = [];
      for (let k = 0; k < n; k++) {
        const v = fase + (2 * Math.PI * k) / n;
        const d = Math.PI / n;
        for (const [rr, dv] of [[rf, -d * 0.62], [ra, -d * 0.28], [ra, d * 0.28], [rf, d * 0.62]] as [number, number][]) {
          // vinklen måles om x i (y, z)-planet: y = r cos v, z = r sin v; formens (u, v) = (−z, y)
          pkt.push(V2(-rr * Math.sin(v + dv), rr * Math.cos(v + dv)));
        }
      }
      const f = new T.Shape(pkt);
      f.holes.push(new T.Path().absarc(0, 0, mm(boring), 0, 2 * Math.PI, true));
      const me = ekstruder(f, x1 - x0, hjul);
      me.rotation.y = Math.PI / 2;
      me.position.x = mm(x0);
      g.add(me);
    };
    // Retningen fra aksel a til aksel b (vinkel om x, målt fra +y mod +z)
    const retning = (a: [number, number], b: [number, number]) => Math.atan2(b[1] - a[1], b[0] - a[0]);

    // Akslerne og tandhjulene. Fremadkoblingen er sluttet: indgående aksel og fremaddrev drejer sammen.
    const xFor = L2 + 18; // husets forvæg
    const xBag = L2 + L1; // husets bagkant
    const gInd = akselGruppe(AKSEL.ind);
    const gFremDrev = akselGruppe(AKSEL.ind);
    const gBak = akselGruppe(AKSEL.bak);
    const gBakDrev = akselGruppe(AKSEL.bak);
    const gUd = akselGruppe(AKSEL.ud);
    // Faserne, så tænderne griber i hinanden: hjul A har en tand εA bag centerlinjen mod B; når de ruller uden at
    // glide, svarer det til samme bue på B, så B skal have et mellemrum εA·nA/nB foran sin centerlinje mod A
    const modFase = (fA: number, nA: number, vAB: number, nB: number) => {
      const pA = (2 * Math.PI) / nA;
      const eA = (((vAB - fA) % pA) + pA) % pA;
      return vAB + Math.PI + (eA * nA) / nB + Math.PI / nB;
    };
    const fVende = retning(AKSEL.ind, AKSEL.bak);
    const fVendeBak = modFase(fVende, N_VENDE, fVende, N_VENDE);
    const fDrevInd = retning(AKSEL.ind, AKSEL.ud);
    const fHjul = modFase(fDrevInd, N_DREV, fDrevInd, N_HJUL);
    const fDrevBak = modFase(fHjul, N_HJUL, retning(AKSEL.ud, AKSEL.bak), N_DREV);

    // Indgående aksel: navet til den elastiske kobling i klokkehuset, akslen, vendehjulet og fremadkoblingens tromle
    drejX(gInd, [[0, 40], [150, 40], [150, 62], [42, 62], [42, xBag], [0, xBag]], stål);
    tandhjul(gInd, N_VENDE, rVende, xFor + 30, xFor + 80, 42, fVende);
    const tromle = (g: THREE.Object3D) => drejX(g, [[42, 255], [105, 255], [105, 400], [95, 400], [95, 265], [42, 265]], hjul);
    tromle(gInd);
    // Lamelpakkerne: stållameller følger tromlen, belagte lameller følger drevets nav
    const lameller = (gTromle: THREE.Object3D, gNav: THREE.Object3D) => {
      for (let i = 0; i < 11; i++) {
        const x0 = 300 + i * 8;
        if (i % 2 === 0) drejX(gTromle, [[70, x0], [95, x0], [95, x0 + 4], [70, x0 + 4]], stål);
        else drejX(gNav, [[55, x0], [85, x0], [85, x0 + 4], [55, x0 + 4]], belægning);
      }
    };
    // Stemplet i tromlen (følger tromlen) og navet med drevet (løber frit på akslen)
    const stempel = (g: THREE.Object3D) => drejX(g, [[46, 268], [95, 268], [95, 286], [46, 286]], std(0x8a8f96, 0.5, 0.4));
    const nav = (g: THREE.Object3D) => drejX(g, [[44, 290], [55, 290], [55, 480], [44, 480]], hjul);
    lameller(gInd, gFremDrev);
    stempel(gInd);
    nav(gFremDrev);
    tandhjul(gFremDrev, N_DREV, rDrev, 420, 480, 50, fDrevInd);
    // Bakakslen med vendehjul, bakkobling og bakdrev
    drejX(gBak, [[0, xFor - 15], [42, xFor - 15], [42, xBag], [0, xBag]], stål);
    tandhjul(gBak, N_VENDE, rVende, xFor + 30, xFor + 80, 42, fVendeBak);
    tromle(gBak);
    lameller(gBak, gBakDrev);
    stempel(gBak);
    nav(gBakDrev);
    tandhjul(gBakDrev, N_DREV, rDrev, 420, 480, 50, fDrevBak);
    // Udgående aksel med det store hjul, akslen gennem bagvæggen til udgangsflangen
    const xFlange = L3 + L - FL.t;
    drejX(gUd, [[0, xFor - 15], [60, xFor - 15], [60, xFlange], [0, xFlange]], stål);
    tandhjul(gUd, N_HJUL, rHjul, 420, 480, 60, fHjul);
    drejX(gUd, [[0, xFlange], [FL.yder / 2, xFlange], [FL.yder / 2, xFlange + FL.t], [FL.tap / 2, xFlange + FL.t], [FL.tap / 2, xFlange + FL.t + 4], [0, xFlange + FL.t + 4]], stål);

    // Huset: forvæg, bagvæg og en skal om de tre aksler (konveks omrids om hjulene og sumpen)
    const omrids = (luft: number): [number, number][] => {
      const cirkler: [number, number, number][] = [
        [AKSEL.ud[0], AKSEL.ud[1], rHjul + modul + 13 + luft],
        [AKSEL.ind[0], AKSEL.ind[1], rVende + modul + 15 + luft],
        [AKSEL.bak[0], AKSEL.bak[1], rVende + modul + 15 + luft],
      ];
      const pkt: [number, number][] = [];
      for (const [y, z, r] of cirkler) for (let i = 0; i < 64; i++) pkt.push([z + r * Math.sin((2 * Math.PI * i) / 64), y + r * Math.cos((2 * Math.PI * i) / 64)]);
      const bund = luft > 0 ? 0 : 10;
      for (const z of [-200 + (luft > 0 ? 0 : 10), 200 - (luft > 0 ? 0 : 10)]) pkt.push([z, bund], [z, yUd]);
      // Konveks hylster (gaveindpakning) i (z, y)
      pkt.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const kryds = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
      const ned: [number, number][] = [];
      for (const p of pkt) {
        while (ned.length >= 2 && kryds(ned[ned.length - 2], ned[ned.length - 1], p) <= 0) ned.pop();
        ned.push(p);
      }
      const op: [number, number][] = [];
      for (const p of [...pkt].reverse()) {
        while (op.length >= 2 && kryds(op[op.length - 2], op[op.length - 1], p) <= 0) op.pop();
        op.push(p);
      }
      return [...ned.slice(0, -1), ...op.slice(0, -1)];
    };
    const ydre = omrids(10);
    const indre = omrids(0);
    const form = (pkt: [number, number][]) => new T.Shape(pkt.map(([z, y]) => V2(-z, y)));
    const opX = (f: THREE.Shape, x0: number, x1: number, mat: THREE.Material) => {
      const me = ekstruder(f, x1 - x0, mat);
      me.rotation.y = Math.PI / 2;
      me.position.x = mm(x0);
      gruppe.add(me);
    };
    const hul = (yz: [number, number], r: number) => new T.Path().absarc(mm(-yz[1]), mm(yz[0]), mm(r), 0, 2 * Math.PI, true);
    const skal = form(ydre);
    skal.holes.push(new T.Path(indre.map(([z, y]) => V2(-z, y))));
    opX(skal, xFor, xBag - 15, hus);
    const forvæg = form(ydre);
    forvæg.holes.push(hul(AKSEL.ind, 62), hul(AKSEL.ud, 62), hul(AKSEL.bak, 62));
    opX(forvæg, xFor - 15, xFor, hus);
    const bagvæg = form(ydre);
    bagvæg.holes.push(hul(AKSEL.ud, 61), hul(AKSEL.ind, 62), hul(AKSEL.bak, 62));
    opX(bagvæg, xBag - 15, xBag, hus);
    // Lejerne i væggene (den indgående aksel foran og bagved, bakakslen og den udgående aksel bagved)
    const leje = (yz: [number, number], x0: number, x1: number, ri: number) => drejX(akselGruppe(yz), [[ri, x0], [62, x0], [62, x1], [ri, x1]], m.lejeSnit);
    leje(AKSEL.ind, xFor - 15, xFor, 42);
    leje(AKSEL.bak, xFor - 15, xFor, 42);
    leje(AKSEL.ud, xFor - 15, xFor, 60);
    leje(AKSEL.ind, xBag - 15, xBag, 42);
    leje(AKSEL.bak, xBag - 15, xBag, 42);
    // Udgangshuset med tryklejet bag bagvæggen
    const gUdHus = akselGruppe(AKSEL.ud);
    drejX(gUdHus, [[61, xBag], [120, xBag], [120, xFlange - 2], [100, xFlange - 2], [100, xBag + 15], [61, xBag + 15]], hus);
    drejX(gUdHus, [[60, xBag + 40], [100, xBag + 40], [100, xBag + 110], [60, xBag + 110]], m.lejeSnit);
    // Klokkehuset (SAE 1) fra motorens flange til forvæggen
    const gKlokke = akselGruppe(AKSEL.ind);
    drejX(gKlokke, [[SAE1.pilot / 2, 0], [SAE1.yder / 2, 0], [SAE1.yder / 2, 20], [rVende + modul + 25, xFor - 15], [rVende + modul + 15, xFor - 15], [SAE1.pilot / 2 - 10, 20], [SAE1.pilot / 2, 20]], hus);
    // Tilbehør: oliefilter på toppen og skifteventilen på huset
    const topInd = AKSEL.ind[0] + rVende + modul + 25;
    const filter = new T.Mesh(new T.CylinderGeometry(mm(48), mm(48), mm(H1 + H2 - topInd - 40), 32), std(0xf2f2f0, 0.1, 0.5));
    filter.position.set(mm(480), mm((topInd + 40 + H1 + H2) / 2), mm(-150));
    gruppe.add(filter);
    const fod = new T.Mesh(new T.BoxGeometry(mm(110), mm(topInd + 40 - 560), mm(110)), hus); // fra husets skrå top op til filteret
    fod.position.set(mm(480), mm((560 + topInd + 40) / 2), mm(-150));
    gruppe.add(fod);
    // Skifteventilen står på toppen over den indgående aksel med undersiden i husets væg
    const ventil = new T.Mesh(new T.BoxGeometry(mm(150), mm(65), mm(60)), std(0x5c636b, 0.4, 0.5));
    ventil.position.set(mm(320), mm(topInd - 4 + 32.5), mm(-10));
    gruppe.add(ventil);

    // Kraftvejen frem foran snittet
    const P = (pkt: number[][]) => pkt.map(([x, y]) => [mm(x), mm(y), mm(6)] as [number, number, number]);
    const yI = AKSEL.ind[0];
    const kraft = strømbånd(T, [P([[-120, yI], [60, yI], [250, yI], [330, yI - 30], [450, yI - 40], [450, yI - rDrev], [450, yUd + 70], [600, yUd + 40], [xFlange, yUd + 40], [xFlange + 150, yUd + 40]])], {
      start: TRYKFARVER.høj, slut: TRYKFARVER.midt, radius: mm(6), fart: 0.45, antal: 12, opacitet: 0.9,
    });
    gruppe.add(kraft.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    const ω = 2;
    return {
      gruppe,
      ankre: {
        rg_hus: p(400, 5), // i bunden af huset
        rg_klokke: p(10, yI + SAE1.yder / 2 - 10),
        rg_ind: p(200, yI + 20),
        rg_vende: p(xFor + 55, yI + rVende - 10),
        rg_frem: p(330, yI + 100),
        rg_bak: new T.Vector3(mm(330), mm(AKSEL.bak[0]), mm(AKSEL.bak[1] + 105)), // på tromlens side mod kameraet
        rg_drev: p(450, yI - rDrev + 20),
        rg_hjul: p(450, yUd + rHjul - 20),
        rg_ud: p(700, yUd - 30),
        rg_tryk: p(xBag + 75, yUd - 80),
        rg_flange: p(xFlange + FL.t / 2, yUd - 95),
        rg_lamel: p(334, yI + 80),
        rg_stempel: p(277, yI + 70),
        rg_filter: p(480, H1 + H2 - 75, -150 + 48),
        rg_ventil: p(320, topInd + 30),
        rg_kraft: p(250, yI, 6),
      },
      lagObjekter: { tryk: [kraft.gruppe] },
      kamera: { position: [5.0, 6.0, 12.5], mål: [4.2, 4.2, 0] },
      opdater(t) {
        // Fremad: den indgående aksel og fremaddrevet drejer sammen; bakakslen modsat; bakdrevet drives af hjulet
        const v = ω * t;
        gInd.rotation.x = v;
        gFremDrev.rotation.x = v;
        gBak.rotation.x = -v; // vendehjulene er lige store
        gUd.rotation.x = -v * (N_DREV / N_HJUL);
        gBakDrev.rotation.x = v;
        kraft.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        motor: { punkt: p(0, yI), retning: new T.Vector3(-1, 0, 0), dn: SAE1.pilot },
        propel: { punkt: p(xFlange + FL.t + 4, yUd), retning: new T.Vector3(1, 0, 0), dn: FL.tap },
      },
    };
  },
};


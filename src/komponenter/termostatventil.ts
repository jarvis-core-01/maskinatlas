// Termostatventil (trevejs, med voksdåse) AMOT Model B 2" BM med flanger, tegnet efter AMOT's datablad "Thermostatic
// Control Valve - Model B" (0425rev20): målene for 2" BC/BM/BR (s. 10), anvendelsen med portene A, B og C (s. 4),
// voksprincippet, lækhullerne og den manuelle tvangsstyring (s. 3) og temperaturområderne (s. 7). Databladet har ingen
// snittegning af elementet, så elementets opbygning (voksdåse, glider, bur og fjeder) er tegnet efter det almindelige
// princip og står i kilde.antaget.
// Portene B og C ligger på en vandret akse (x), port A vender nedad. y = 0 er B–C-aksen. Forsiden (z > 0) er skåret
// væk. Ventilen er vist som fordelingsventil: varmt vand ind i A, ud til køleren i C og uden om køleren i B.
import type * as THREE from 'three';
import { drej, fjeder, materialer, strømbånd, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (2" BC/BM/BR, flanger PN 10). Mål i mm.
const F = 225; // flange til flange, B til C
const H = 149.2; // B–C-aksen → port A's flade
const J = 149.2; // B–C-aksen → husets top
const D = 165; // flangens ydre diameter
const W = 139.7; // husets bredde
const T_FL = 20; // flangens tykkelse (t)
const K = 125; // hulkreds (PN 10)
const HUL = 18; // huller, fire stk.
const MANUEL = 40; // den manuelle tvangsstyring over toppen (BM)
const DN = 50;

// Antaget
const R_PORT = DN / 2;
const R_BUR = 34; // elementburets yderside
const R_GLIDER = 31; // gliderens yderside (glider i buret)
const Y_PLADE = -55; // mellempladens overside
const Y_DEL = -62; // samlingen mellem over- og underhus
const B_VINDUE: [number, number] = [-26, -14]; // vinduer i buret til B (under skillevæggen)
const C_VINDUE: [number, number] = [0, 12]; // og til C (over skillevæggen)
const GLIDER_H = 14;
const X_VÆG = 80; // husets indervæg

export const termostatventil: Komponent = {
  id: 'termostatventil',
  titel: 'Termostatventil',
  beskrivelse: 'Trevejs termostatventil skåret op: en voksdåse i det varme vand udvider sig og skubber en glider, så vandet fordeles mellem køleren og et omløb uden om køleren. Den holder temperaturen uden strøm og uden indstilling.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'Thermostatic Control Valve - Model B (data sheet)',
    udgiver: 'AMOT',
    udgave: '0425rev20',
    url: 'https://www.amot.com/media/product_spec_sheets/download/category/Datasheet_B_Thermostatic_Control_Valve_0425_rev20.pdf',
    model: 'Model B, 2" BM med flanger PN 10 og ét element',
    maal: [
      'Afstanden mellem flangerne B og C, højden fra B–C-aksen til port A og til husets top (F, H og J)',
      'Flangens ydre diameter, husets bredde og flangens tykkelse (D, W og t)',
      'Hulkreds, huller og antal huller for flanger PN 10 (K, d og n)',
      'Den manuelle tvangsstyrings højde over toppen (BM)',
      'At ventilen har ét element i størrelse to tommer, og portenes funktion ved fordeling og blanding',
    ],
    antaget: [
      'Elementets opbygning er tegnet efter det almindelige princip: en fast stang, en voksdåse, der flytter sig, en glider i et bur med vinduer og en returfjeder',
      'Skillevæggen mellem B- og C-kammeret, husets form og samlingen mellem over- og underhus er antaget efter produktbilledet',
      'Kanalerne i huset er vist med flad bagvæg',
      'Udgaven med manuel tvangsstyring (BM) er vist med PN-flanger; om netop den kombination findes, står ikke i databladet',
      'Gliderens vandring i animationen er kun en del af den fulde vandring, så begge veje er lidt åbne',
    ],
    stykliste: 'Databladets beskrivelse af ventilen (hus, element med voks, tætninger og manuel tvangsstyring)',
  },
  dele: [
    { navn: 'Hus', label: 'tv_hus' },
    { navn: 'Element (voksdåse)', label: 'tv_element' },
    { navn: 'Manuel tvangsstyring', label: 'tv_manuel' },
  ],
  labels: [
    { id: 'tv_hus', lag: 'dele', gruppe: 'Ventil', navn: 'Hus', def: 'Overhuset har portene B og C på linje, underhuset har port A. De er boltet sammen med en mellemplade imellem, og elementet, tætningerne og pakningen kan skiftes som et sæt.' },
    { id: 'tv_element', lag: 'dele', gruppe: 'Ventil', navn: 'Voksdåse', def: 'En lukket dåse med voks, der smelter og udvider sig kraftigt i et snævert temperaturområde. Dåsen sidder i vandet fra port A og flytter sig, når voksen udvider sig, fordi stangen står fast.' },
    { id: 'tv_stang', lag: 'dele', gruppe: 'Ventil', navn: 'Fast stang', def: 'Stangen står fast i husets top. Når voksen udvider sig, presses dåsen væk fra stangen, og glideren flytter sig med.' },
    { id: 'tv_glider', lag: 'dele', gruppe: 'Ventil', navn: 'Glider', def: 'Et rør, der glider i buret og dækker enten vinduerne til B eller vinduerne til C. I mellemstillinger fordeles vandet mellem B og C, så temperaturen styres trinløst.' },
    { id: 'tv_bur', lag: 'dele', gruppe: 'Ventil', navn: 'Bur med vinduer', def: 'Buret holder elementet. De nederste vinduer fører til omløbet B, de øverste til køleren C. En skillevæg i huset holder de to kamre adskilt.' },
    { id: 'tv_fjeder', lag: 'dele', gruppe: 'Ventil', navn: 'Returfjeder', def: 'Fjederen skubber glideren tilbage, når voksen trækker sig sammen ved lavere temperatur.' },
    { id: 'tv_manuel', lag: 'dele', gruppe: 'Ventil', navn: 'Manuel tvangsstyring', def: 'Med skruen på toppen kan elementet trykkes over i den varme stilling, så port A er forbundet med C; ved fordeling går alt vandet så gennem køleren. Den bruges kun i nødstilfælde, fx hvis elementet svigter.' },
    { id: 'tv_a', lag: 'tryk', navn: 'Port A', def: 'Indløbet ved fordeling. Det er porten, hvor temperaturen føles: voksdåsen sidder i vandet herfra.' },
    { id: 'tv_b', lag: 'tryk', navn: 'Port B', def: 'Omløbet uden om køleren. Når vandet er koldt, går det meste denne vej, så motoren hurtigt bliver varm.' },
    { id: 'tv_c', lag: 'tryk', navn: 'Port C', def: 'Vejen til køleren. Jo varmere vandet er, jo mere sendes gennem køleren. Ved blanding er C den kolde indgang fra køleren, B den varme indgang fra omløbet og A det fælles udløb.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 220; // 1 enhed = 220 mm
    const FOR: Kile = [Math.PI, 2 * Math.PI]; // med lodret akse: fjerner z > 0
    const gruppe = new T.Group();
    const lod = new T.Group();
    lod.rotation.x = -Math.PI / 2; // lokal z → verdens y
    gruppe.add(lod);
    const dr = (pkt: [number, number][], mat: THREE.Material) => drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: FOR });
    const form = (pkt: [number, number][]) => {
      const s = new T.Shape();
      pkt.forEach(([a, b], i) => (i ? s.lineTo(mm(a), mm(b)) : s.moveTo(mm(a), mm(b))));
      s.closePath();
      return s;
    };
    const hul = (x: number, y: number, r: number) => new T.Path().absarc(mm(x), mm(y), mm(r), 0, 2 * Math.PI, true);
    const sidePlade = (f: THREE.Shape, z0: number, z1: number, mat: THREE.Material) => {
      const g = new T.ExtrudeGeometry(f, { depth: mm(z1 - z0), bevelEnabled: false, curveSegments: 16 });
      g.translate(0, 0, mm(z0));
      return new T.Mesh(g, mat);
    };
    const flangeForm = () => {
      const fl = new T.Shape().absarc(0, 0, mm(D / 2), 0, 2 * Math.PI, false);
      fl.holes.push(hul(0, 0, R_PORT));
      for (let i = 0; i < 4; i++) {
        const v = Math.PI / 4 + (i * Math.PI) / 2;
        fl.holes.push(hul((K / 2) * Math.cos(v), (K / 2) * Math.sin(v), HUL / 2));
      }
      return fl;
    };

    // Overhuset: set forfra skillevæggen på skrå (høj ved B, lav ved C), væggene, toppen med nav til stangen og
    // midten med plads til buret. Bag kanalerne en mørk bagvæg og en bagplade.
    const xF = F / 2 - T_FL; // flangernes bagside
    const venstre = form([
      [-xF, R_PORT], [-xF, J - 18], [-60, J], [-4.5, J], [-4.5, 120], [-X_VÆG, 120], [-X_VÆG, 42], [-R_BUR, 0], [-R_BUR, -14],
      [-X_VÆG, 30], [-X_VÆG, R_PORT],
    ]);
    const venstreNed = form([[-xF, -R_PORT], [-X_VÆG, -R_PORT], [-X_VÆG, Y_PLADE], [-xF, Y_PLADE]]);
    const højre = form([[xF, R_PORT], [X_VÆG, R_PORT], [X_VÆG, 120], [4.5, 120], [4.5, J], [60, J], [xF, J - 18]]);
    const højreNed = form([[xF, -R_PORT], [X_VÆG, -R_PORT], [X_VÆG, -32], [R_BUR, 0], [R_BUR, -14], [X_VÆG, -44], [X_VÆG, Y_PLADE], [xF, Y_PLADE]]);
    const omrids = form([[-xF, Y_PLADE], [xF, Y_PLADE], [xF, J - 18], [60, J], [-60, J], [-xF, J - 18]]);
    const inde = form([[-xF + 2, Y_PLADE + 2], [xF - 2, Y_PLADE + 2], [xF - 2, J - 19], [59, J - 2], [-59, J - 2], [-xF + 2, J - 19]]);
    const mørk = m.hus.clone();
    mørk.color.setHex(0x7d838c);
    const hus = new T.Group();
    for (const f of [venstre, venstreNed, højre, højreNed]) hus.add(sidePlade(f, -38, 6, m.hus));
    hus.add(sidePlade(inde, -40, -38, mørk)); // bagvæggen bag buret og fjederen
    hus.add(sidePlade(omrids, -W / 2, -40, m.hus));
    gruppe.add(hus);
    // Flangerne B og C direkte på husets sider
    for (const s of [-1, 1]) {
      const fl = (new T.Mesh(new T.ExtrudeGeometry(flangeForm(), { depth: mm(T_FL), bevelEnabled: false, curveSegments: 32 }), m.hus));
      fl.rotation.y = Math.PI / 2; // formens x → verdens −z, ekstrudering → verdens +x
      fl.position.x = mm(s < 0 ? -F / 2 : F / 2 - T_FL);
      gruppe.add(fl);
    }

    // Underhuset med port A, samleflangen og mellempladen
    lod.add(dr([[R_PORT, -H + T_FL - 2], [R_PORT + 8, -H + T_FL - 2], [R_PORT + 8, -118], [62, -100], [64, Y_DEL - 8], [W / 2 + 8, Y_DEL - 8], [W / 2 + 8, Y_DEL], [58, Y_DEL], [56, -98], [R_PORT, -112]], m.hus));
    const flA = new T.Mesh(new T.ExtrudeGeometry(flangeForm(), { depth: mm(T_FL), bevelEnabled: false, curveSegments: 32 }), m.hus);
    flA.rotation.x = Math.PI / 2; // formens y → verdens z; ekstrudering → verdens −y
    flA.position.y = mm(-H + T_FL);
    gruppe.add(flA);
    lod.add(dr([[24, Y_DEL], [W / 2 + 8, Y_DEL], [W / 2 + 8, Y_PLADE], [24, Y_PLADE]], m.staalSnit));
    // Bolte i samlingen (de bageste ses)
    for (const v of [(5 * Math.PI) / 4, (7 * Math.PI) / 4]) {
      const bolt = new T.Mesh(new T.CylinderGeometry(mm(5), mm(5), mm(26), 16), m.staalSnit);
      bolt.position.set(mm(70 * Math.cos(v)), mm(Y_DEL), mm(70 * Math.sin(v)));
      gruppe.add(bolt);
    }

    // Elementets faste dele: buret (ringe med vinduer imellem og ribber), låget med stangen og tvangsstyringen
    const messing = m.bronze;
    lod.add(dr([[R_GLIDER, Y_PLADE], [R_BUR, Y_PLADE], [R_BUR, B_VINDUE[0]], [R_GLIDER, B_VINDUE[0]]], messing));
    lod.add(dr([[R_GLIDER, B_VINDUE[1]], [R_BUR, B_VINDUE[1]], [R_BUR, C_VINDUE[0]], [R_GLIDER, C_VINDUE[0]]], messing));
    lod.add(dr([[R_GLIDER, C_VINDUE[1]], [R_BUR, C_VINDUE[1]], [R_BUR, 60], [4.5, 60], [4.5, 56], [R_GLIDER, 56]], messing));
    for (const v of [(5 * Math.PI) / 4, (7 * Math.PI) / 4]) {
      const ribbe = new T.Mesh(new T.BoxGeometry(mm(3), mm(C_VINDUE[1] - B_VINDUE[0]), mm(6)), messing);
      ribbe.position.set(mm((R_BUR - 1.5) * Math.cos(v)), mm((C_VINDUE[1] + B_VINDUE[0]) / 2), mm((R_BUR - 1.5) * Math.sin(v)));
      ribbe.rotation.y = -v;
      gruppe.add(ribbe);
    }
    lod.add(dr([[0.01, -12], [4, -12], [4, J + 4], [0.01, J + 4]], m.staalSnit)); // fast stang
    lod.add(dr([[27, Y_PLADE], [R_GLIDER, Y_PLADE], [R_GLIDER, Y_PLADE + 5], [27, Y_PLADE + 5]], messing)); // kant til fjederen
    lod.add(dr([[4.2, J], [16, J], [16, J + 10], [4.2, J + 10]], m.hus)); // nav til tvangsstyringen
    lod.add(dr([[0.01, J + 4], [4, J + 4], [4, J + 12], [7, J + 12], [7, J + MANUEL - 8], [10, J + MANUEL - 8], [10, J + MANUEL], [0.01, J + MANUEL]], m.staalSnit));

    // Elementets bevægelige dele: voksdåse med nav, eger og glider. y = 0 er gliderens top.
    const bevægelig = new T.Group();
    const lodB = new T.Group();
    lodB.rotation.x = -Math.PI / 2;
    bevægelig.add(lodB);
    const drB = (pkt: [number, number][], mat: THREE.Material) => drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: FOR });
    lodB.add(drB([[R_GLIDER - 3, -GLIDER_H], [R_GLIDER - 0.2, -GLIDER_H], [R_GLIDER - 0.2, 0], [R_GLIDER - 3, 0]], messing)); // glider
    lodB.add(drB([[4.3, -5], [14, -5], [14, 0], [4.3, 0]], messing)); // nav
    lodB.add(drB([[0.01, -42], [14, -42], [14, -5], [4.3, -5], [4.3, -18], [11.5, -18], [11.5, -40], [0.01, -40]], m.staalSnit)); // dåsen
    lodB.add(drB([[0.01, -40], [11.5, -40], [11.5, -18], [0.01, -18]], m.olie)); // voks
    // Voksen i boringen under stangen: dens top følger stangens spids (y = −12), så dåsen skubbes væk, når voksen udvider sig
    const søjle = new T.Group();
    søjle.position.y = mm(-18);
    const søjleLod = new T.Group();
    søjleLod.rotation.x = -Math.PI / 2;
    søjleLod.add(drej(T, [[0.01, 0], [mm(4.2), 0], [mm(4.2), mm(1)], [0.01, mm(1)]], m.olie, { kile: FOR }));
    søjle.add(søjleLod);
    bevægelig.add(søjle);
    for (const v of [Math.PI / 6, Math.PI / 2, (5 * Math.PI) / 6]) { // alle tre bag snittet, så de kan ses
      const ege = new T.Mesh(new T.BoxGeometry(mm(R_GLIDER - 14), mm(4), mm(4)), messing);
      ege.position.set(mm(((R_GLIDER + 14) / 2) * Math.cos(v)), mm(-2.5), mm(-((R_GLIDER + 14) / 2) * Math.sin(v)));
      ege.rotation.y = v;
      bevægelig.add(ege);
    }
    gruppe.add(bevægelig);
    // Returfjederen fra kanten i burets bund op til gliderens underkant; den strækkes med gliderens stilling
    const Y_FJEDER = Y_PLADE + 5;
    const L0 = -GLIDER_H - 1.5 - Y_FJEDER; // fjederens længde, når gliderens top er i y = 0 (lidt under gliderens kant)
    const fjederGruppe = new T.Group();
    fjederGruppe.position.y = mm(Y_FJEDER);
    const fjederLod = new T.Group();
    fjederLod.rotation.x = -Math.PI / 2;
    fjederLod.add(fjeder(T, mm(29.4), mm(1.2), 0, mm(L0), 5, m.fjeder, FOR));
    fjederGruppe.add(fjederLod);
    gruppe.add(fjederGruppe);
    const stil = (yTop: number) => {
      bevægelig.position.y = mm(yTop);
      fjederGruppe.scale.y = (yTop - GLIDER_H - 1.5 - Y_FJEDER) / L0;
      søjle.scale.y = -12 - yTop + 18; // fra boringens bund op til stangens spids
    };
    stil(0);

    // Vandet: ind i A, op gennem mellempladen og buret, ud gennem vinduerne til B og C
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const tilB = P([[0, -280, -8], [0, -H, -8], [-6, -100, -8], [-18, -62, -8], [-22, -42, -8], [-24, -23, -8], [-40, -23, -8], [-58, -26, -8], [-72, -8, -8], [-88, 0, -8], [-140, 0, -8], [-260, 0, -8]]);
    const tilC = P([[8, -280, -14], [8, -H, -14], [12, -100, -14], [16, -62, -14], [20, -40, -14], [20, -10, -14], [23, 9, -14], [40, 9, -14], [58, 22, -14], [72, 8, -14], [88, 0, -14], [140, 0, -14], [260, 0, -14]]);
    const strøm = strømbånd(T, [tilB, tilC], { start: 0xd2453b, radius: mm(2.5), fart: 0.25, antal: 16, opacitet: 0.9 });
    gruppe.add(strøm.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        tv_hus: p(-86, 80),
        tv_element: p(-13, -30),
        tv_stang: p(0, 40),
        tv_glider: p(-(R_GLIDER - 1.6), -7),
        tv_bur: p(-(R_BUR - 1.5), 35),
        tv_fjeder: p(-29.4, -46.5),
        tv_manuel: p(0, J + MANUEL - 4),
        tv_a: p(0, -H - 40, -8),
        tv_b: p(-180, 0, -8),
        tv_c: p(180, 0, -14),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [0.8, 0.9, 2.5], mål: [0, 0, 0] },
      opdater(t) {
        stil(6 * Math.sin(t * 0.4)); // varmere: glideren ned, mere til C; koldere: op, mere til B
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        A: { punkt: p(0, -H), retning: new T.Vector3(0, -1, 0), dn: DN },
        B: { punkt: p(-F / 2, 0), retning: new T.Vector3(-1, 0, 0), dn: DN },
        C: { punkt: p(F / 2, 0), retning: new T.Vector3(1, 0, 0), dn: DN },
      },
    };
  },
};

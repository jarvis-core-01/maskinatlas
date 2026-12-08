// Termostatisk ekspansionsventil Danfoss TE 2 (ekstern trykudligning, flare × flare), tegnet efter Danfoss' datablad
// "Thermostatic expansion valve, type T 2 and TE 2" (AI241486443133en-001401): snittet med delene (fig. 1, s. 3) og
// målene for flare × flare (fig. 2 og tabel 7, s. 6).
// Ventilens akse er lodret (y): elementet foroven, dysen og indløbet forneden og udløbet vandret mod højre (x).
// Origo er i ventilens akse i højde med udløbets akse. Forsiden (z > 0) er skåret væk; føleren og kapillarrøret er vist
// hele. Trykudligningen sidder bagpå.
import type * as THREE from 'three';
import { drej, fjeder, materialer, sekskant, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (TE 2, flare × flare). Mål i mm.
const H_TOP = 30; // udløbets akse → elementets top
const H_IND = 35; // udløbets akse → indløbets ende
const X_UD = 44; // ventilens akse → udløbets ende
const X_SPINDEL = 35; // ventilens akse → spindlens hætte
const FØLER_D = 14.5;
const FØLER_L = 50;
// Flare-gevind (SAE): udløb en halv tomme, indløb tre ottendedele, udligning en kvart tomme
const R_UD = 19.05 / 2;
const R_IND = 15.875 / 2;
const R_UDL = 11.1 / 2;

// Antaget (målt på tegningerne)
const R_HUS = 11.5; // husets søjle
const R_ELEMENT = 22; // elementets hus
const Y_HUS1 = 19.4; // husets top under elementet
const Y_HUS0 = -21; // husets bund over indløbets gevind
const Y_MEMBRAN = 20.5;
const Y_SÆDE = -5; // dysens sæde
const VINKEL = (25 * Math.PI) / 180; // spindlens hældning

export const ekspansionsventil: Komponent = {
  id: 'ekspansionsventil',
  titel: 'Ekspansionsventil',
  beskrivelse: 'Termostatisk ekspansionsventil skåret op: føleren på fordamperens udløb styrer trykket over membranen, og membranen åbner for dysen, så der sprøjtes præcis så meget flydende kølemiddel ind i fordamperen, at dampen fra fordamperen er let overhedet.',
  fag: 'Køleteknik',
  kilde: {
    titel: 'Thermostatic expansion valve, type T 2 and TE 2 (data sheet)',
    udgiver: 'Danfoss',
    udgave: 'AI241486443133en-001401',
    url: 'https://assets.danfoss.com/documents/175152/AI241486443133en-001401.pdf',
    model: 'TE 2 med ekstern trykudligning, flare × flare, udskiftelig dyse',
    maal: [
      'Elementets top og indløbets ende målt fra udløbets akse, og udløbets og spindlens afstand fra ventilens akse',
      'Følerens diameter og længde',
      'Tilslutningerne: udløb, indløb og trykudligning med flare',
      'Delene og deres placering fra snittet: element med membran, udskiftelig dyse, ventilhus og overhedningsspindel',
    ],
    antaget: [
      'Husets, elementets, stiftens, fjederens og dysens størrelser er målt på snittet og tegningen med flare × flare',
      'Kanalerne i huset er tegnet efter snittets forhold; trykudligningen er lagt bagpå',
      'Flare-gevindenes diametre er standardmålene for tommemålene i databladet',
      'Kapillarrøret er kortet af og vist med nogle vindinger over ventilen som på tegningen',
      'Stiftens og keglens bevægelse er gjort større i animationen, så den kan ses',
    ],
    stykliste: 'Snittet og delelisten i afsnittet Functions (element, dyse, hus og spindel)',
  },
  dele: [
    { navn: 'Termostatisk element med membran', label: 'ev_element' },
    { navn: 'Føler med kapillarrør', label: 'ev_foeler' },
    { navn: 'Trykstift med trykplade', label: 'ev_stift' },
    { navn: 'Overhedningsfjeder med fjedersæde', label: 'ev_fjeder' },
    { navn: 'Overhedningsspindel med hætte', label: 'ev_spindel' },
    { navn: 'Udskiftelig dyse med kegle og lukkefjeder', label: 'ev_dyse' },
    { navn: 'Filter i indløbet', label: 'ev_dyse' },
    { navn: 'Ventilhus med flare-tilslutninger', label: 'ev_hus' },
    { navn: 'Tilslutning til ekstern trykudligning', label: 'ev_udligning' },
  ],
  labels: [
    { id: 'ev_element', lag: 'dele', gruppe: 'Ekspansionsventil', navn: 'Termostatisk element', def: 'Over membranen er der samme tryk som i føleren; under den er fordampertrykket. Bliver dampen fra fordamperen varmere, stiger trykket over membranen, og den trykker stiften ned.' },
    { id: 'ev_foeler', lag: 'dele', gruppe: 'Ekspansionsventil', navn: 'Føler', def: 'Føleren spændes fast på røret fra fordamperen og er fyldt med et kølemiddel. Dens tryk følger temperaturen på røret og sendes gennem kapillarrøret til elementet.' },
    { id: 'ev_stift', lag: 'dele', gruppe: 'Ekspansionsventil', navn: 'Trykstift', def: 'Stiften fører membranens bevægelse ned gennem huset til keglen i dysen.' },
    { id: 'ev_fjeder', lag: 'dele', gruppe: 'Ekspansionsventil', navn: 'Overhedningsfjeder', def: 'Fjederen presser membranen op og holder ventilen lukket, til trykket fra føleren er større end fordampertrykket plus fjedertrykket. Den forskel, fjederen skaber, afgør overhedningen.' },
    { id: 'ev_spindel', lag: 'dele', gruppe: 'Ekspansionsventil', navn: 'Overhedningsspindel', def: 'Med spindlen under hætten spændes fjederen. En strammere fjeder giver større overhedning og mindre indsprøjtning.' },
    { id: 'ev_dyse', lag: 'dele', gruppe: 'Ekspansionsventil', navn: 'Udskiftelig dyse', def: 'Dysen bestemmer ventilens kapacitet og kan skiftes. Keglen trykkes op i sædet af en lille fjeder og åbnes af stiften ovenfra. Et filter i indløbet holder snavs ude.' },
    { id: 'ev_hus', lag: 'dele', gruppe: 'Ekspansionsventil', navn: 'Ventilhus', def: 'Huset har flare-tilslutninger: flydende kølemiddel ind forneden og en blanding af væske og damp ud til siden.' },
    { id: 'ev_udligning', lag: 'dele', gruppe: 'Ekspansionsventil', navn: 'Ekstern trykudligning', def: 'Et tyndt rør fra fordamperens udløb fører trykket dér ind under membranen. Det bruges, når der er stort tryktab i fordamperen, fx med en fordeler.' },
    { id: 'drovling', lag: 'tryk', begreb: 'drovling' },
    { id: 'ev_overhedning', lag: 'tryk', navn: 'Overhedning', def: 'Forskellen mellem dampens temperatur ud af fordamperen og kogepunktet ved fordampertrykket. Ventilen holder overhedningen lille, så fordamperen udnyttes, uden at der kommer væske med til kompressoren.' },
    { id: 'ev_indsproejt', lag: 'tryk', navn: 'Indsprøjtning', def: 'Flydende kølemiddel ved kondensatortrykket strømmer ind forneden. I dysen falder trykket til fordampertrykket, og en del af væsken koger straks, så der kommer en kold blanding af væske og damp ud.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 80; // 1 enhed = 80 mm
    const FOR: Kile = [Math.PI, 2 * Math.PI]; // lodret akse: fjerner z > 0
    const FOR_X: Kile = [Math.PI / 2, (3 * Math.PI) / 2]; // akse langs x: fjerner z > 0
    const gruppe = new T.Group();
    const messing = m.bronze;
    const rødt = m.gummi.clone();
    rødt.color.setHex(0xd2453b);
    // Lodrette drejede dele om ventilens akse
    const lod = new T.Group();
    lod.rotation.x = -Math.PI / 2; // lokal z → verdens y
    gruppe.add(lod);
    const dr = (pkt: [number, number][], mat: THREE.Material, mål: THREE.Object3D = lod) => {
      const mesh = drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: FOR });
      mål.add(mesh);
      return mesh;
    };
    // Vandrette drejede dele langs udløbet
    const akse = new T.Group();
    akse.rotation.y = Math.PI / 2; // lokal z → verdens x
    gruppe.add(akse);
    const drX = (pkt: [number, number][], mat: THREE.Material) => akse.add(drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, { kile: FOR_X }));

    // Huset: en smedet blok, set forfra i stykker af gods om fjederkammeret, spindlens boring, stiftens føring, rummet
    // ved udløbet, dysens boring og indløbet; bag kanalerne en mørk bagvæg og blokkens bagside
    const form = (pkt: [number, number][]) => {
      const f = new T.Shape();
      pkt.forEach(([a, b], i) => (i ? f.lineTo(mm(a), mm(b)) : f.moveTo(mm(a), mm(b))));
      f.closePath();
      return f;
    };
    const side = (f: THREE.Shape, z0: number, z1: number, mat: THREE.Material) => {
      const g = new T.ExtrudeGeometry(f, { depth: mm(z1 - z0), bevelEnabled: false });
      g.translate(0, 0, mm(z0));
      return new T.Mesh(g, mat);
    };
    // Spindlens akse går fra fjedersædet skråt ned til venstre; boringens kanter rammer kammerets bund og blokkens side
    const SP0: [number, number] = [-6.5, 9.5];
    const dS: [number, number] = [-Math.cos(VINKEL), -Math.sin(VINKEL)];
    const nS: [number, number] = [-dS[1], dS[0]];
    const kant = (fortegn: number, x: number): [number, number] => {
      const p0 = [SP0[0] + fortegn * 3.3 * nS[0], SP0[1] + fortegn * 3.3 * nS[1]];
      const s = (x - p0[0]) / dS[0];
      return [x, p0[1] + s * dS[1]];
    };
    const yNedVæg = kant(1, -R_HUS)[1]; // boringens nederste kant ved blokkens side
    const xNedBund = SP0[0] + 3.3 * nS[0] + ((6 - (SP0[1] + 3.3 * nS[1])) / dS[1]) * dS[0]; // og ved kammerets bund
    const hus = [
      form([[-R_HUS, Y_HUS0], [-4, Y_HUS0], [-4, -18.5], [-5.5, -18.5], [-5.5, 5], [-1.6, 5], [-1.6, 6], [xNedBund, 6], [-R_HUS, yNedVæg]]),
      form([kant(-1, -R_HUS), kant(-1, -7.5), [-7.5, Y_HUS1], [-R_HUS, Y_HUS1]]),
      form([[1.6, 5], [R_HUS, 5], [R_HUS, Y_HUS1], [7.5, Y_HUS1], [7.5, 6], [1.6, 6]]),
      form([[4, Y_HUS0], [R_HUS, Y_HUS0], [R_HUS, -5], [5.5, -5], [5.5, -18.5], [4, -18.5]]),
    ];
    for (const f of hus) gruppe.add(side(f, -9, 2, messing));
    const mørk = messing.clone();
    mørk.color.setHex(0x6e5430);
    gruppe.add(side(form([[-R_HUS + 0.5, Y_HUS0 + 0.5], [R_HUS - 0.5, Y_HUS0 + 0.5], [R_HUS - 0.5, Y_HUS1 - 0.5], [-R_HUS + 0.5, Y_HUS1 - 0.5]]), -9, -8, mørk));
    gruppe.add(side(form([[-R_HUS, Y_HUS0], [R_HUS, Y_HUS0], [R_HUS, Y_HUS1], [-R_HUS, Y_HUS1]]), -R_HUS, -9, messing));
    // Indløbets flare-gevind forneden og udløbets sekskant og flare-gevind til højre
    dr([[4, -H_IND], [R_IND, -H_IND], [R_IND, Y_HUS0], [4, Y_HUS0]], messing);
    drX([[5, R_HUS], [12.7, R_HUS], [12.7, 22], [R_UD, 22], [R_UD, X_UD], [5, X_UD]], messing);
    // Overhedningsspindlen: skrå boss til venstre med spindel og hætte
    const spindelGr = new T.Group();
    spindelGr.position.set(mm(SP0[0]), mm(SP0[1]), 0);
    spindelGr.rotation.z = Math.PI + VINKEL; // lokal +x peger ned til venstre
    const spAkse = new T.Group();
    spAkse.rotation.y = Math.PI / 2;
    spindelGr.add(spAkse);
    const drS = (pkt: [number, number][], mat: THREE.Material, kile: Kile | null = FOR_X) =>
      spAkse.add(drej(T, pkt.map(([r, s]) => [mm(r), mm(s)] as [number, number]), mat, kile ? { kile } : {}));
    // Hættens yderste hjørne ligger i databladets afstand fra ventilens akse
    const S_ENDE = (X_SPINDEL + SP0[0] - 11.5 * Math.sin(VINKEL)) / Math.cos(VINKEL);
    drS([[3.3, 4], [8.5, 4], [8.5, S_ENDE - 7], [3.3, S_ENDE - 7]], messing, null); // bossen (skåret som blokken)
    drS([[0.01, 0.3], [3.2, 0.3], [3.2, S_ENDE - 2], [0.01, S_ENDE - 2]], m.staalSnit); // spindlen: spidsen hviler på fjedersædet
    spAkse.add(sekskant(T, mm(11.5), mm(S_ENDE - 9), mm(S_ENDE - 1.5), messing, mm(8.6))); // hætten
    spAkse.add(sekskant(T, mm(11.5), mm(S_ENDE - 1.5), mm(S_ENDE), messing)); // hættens bund
    gruppe.add(spindelGr);
    // Kilen mellem blokkens side og bossens endeflade over boringen
    const hjørne: [number, number] = [SP0[0] + 4 * dS[0] - 8.5 * nS[0], SP0[1] + 4 * dS[1] - 8.5 * nS[1]];
    const nedeHjørne: [number, number] = [SP0[0] + 4 * dS[0] + 8.5 * nS[0], SP0[1] + 4 * dS[1] + 8.5 * nS[1]];
    const yFlade = hjørne[1] + ((-R_HUS - hjørne[0]) / (nedeHjørne[0] - hjørne[0])) * (nedeHjørne[1] - hjørne[1]);
    const yTop = hjørne[1] + ((-R_HUS - hjørne[0]) / -dS[0]) * -dS[1];
    gruppe.add(side(form([[-R_HUS, yFlade], hjørne, [-R_HUS, yTop]]), -9, 2, messing));
    // Trykudligningen bagpå i højde med fjederkammeret
    const udlGr = new T.Group();
    udlGr.position.y = mm(14);
    const udlLod = new T.Group();
    udlLod.rotation.y = Math.PI; // lokal z → verdens −z
    udlGr.add(udlLod);
    udlLod.add(drej(T, ([[1.6, R_HUS], [R_UDL, R_HUS], [R_UDL, 25], [1.6, 25]] as [number, number][]).map(([r, z]) => [mm(r), mm(z)] as [number, number]), messing));
    gruppe.add(udlGr);

    // Elementet: hus forneden med flange, membranen og låget med kuplen, hvor kapillarrøret går ud
    dr([[9.5, Y_HUS1], [R_ELEMENT, Y_HUS1], [R_ELEMENT, Y_MEMBRAN], [R_ELEMENT - 3, Y_MEMBRAN], [R_ELEMENT - 3, Y_HUS1 + 0.6], [9.5, Y_HUS1 + 0.6]], m.staalSnit);
    // Membranen er spændt fast i kanten og bøjer: midten følger trykpladen
    const mR = [0.01, 4, 7, 10, 13, 16, 19, R_ELEMENT - 0.5];
    const membran = dr([...mR.map((r) => [r, Y_MEMBRAN] as [number, number]), ...[...mR].reverse().map((r) => [r, Y_MEMBRAN + 0.4] as [number, number])], m.alu);
    const mDele = (membran.children as THREE.Mesh[]).map((mesh) => {
      const pos = mesh.geometry.attributes.position as THREE.BufferAttribute;
      return { pos, z0: Float32Array.from({ length: pos.count }, (_, i) => pos.getZ(i)) };
    });
    const bøj = (dy: number) => {
      for (const { pos, z0 } of mDele) {
        for (let i = 0; i < pos.count; i++) {
          const r = Math.hypot(pos.getX(i), pos.getY(i)) / mm(1);
          const t = Math.min(1, Math.max(0, (19 - r) / 12));
          pos.setZ(i, z0[i] + mm(dy) * t * t * (3 - 2 * t));
        }
        pos.needsUpdate = true;
      }
    };
    dr([
      [1, 27], [8, 27], [R_ELEMENT - 3, Y_MEMBRAN + 2.2], [R_ELEMENT, Y_MEMBRAN + 1.5], [R_ELEMENT, Y_MEMBRAN + 0.4], [R_ELEMENT - 1, Y_MEMBRAN + 0.4],
      [R_ELEMENT - 3.5, Y_MEMBRAN + 1.2], [7.5, 26], [1, 26],
    ], m.staalSnit);
    dr([[0.5, 26], [1.5, 26], [1.5, H_TOP], [0.5, H_TOP]], m.staalSnit); // kapillarrørets studs

    // Det, der bevæger sig: trykplade og stift og keglen under sædet
    const bevæg = new T.Group();
    gruppe.add(bevæg);
    const bLod = new T.Group();
    bLod.rotation.x = -Math.PI / 2;
    bevæg.add(bLod);
    dr([[0.01, Y_MEMBRAN - 0.9], [7, Y_MEMBRAN - 0.9], [7, Y_MEMBRAN], [0.01, Y_MEMBRAN]], m.staalSnit, bLod); // trykplade
    dr([[0.01, -1], [1.3, -1], [1.3, Y_MEMBRAN - 0.9], [0.01, Y_MEMBRAN - 0.9]], m.staalSnit, bLod); // stift
    dr([[0.01, Y_SÆDE - 0.6], [0.8, Y_SÆDE - 0.6], [0.8, -1], [0.01, -1]], m.staalSnit, bLod); // stiftens tynde ende
    const kegle = new T.Group();
    gruppe.add(kegle);
    const kLod = new T.Group();
    kLod.rotation.x = -Math.PI / 2;
    kegle.add(kLod);
    dr([[0.01, Y_SÆDE - 0.6], [2.2, Y_SÆDE - 2.8], [2.2, -10], [0.01, -10]], m.keramik, kLod); // keglen: lukket rører den sædets underkant
    // Overhedningsfjederen mellem fjedersædet og trykpladen; sædet hviler på kammerets bund og spindlens spids
    dr([[1.6, 6], [7.2, 6], [7.2, 7], [1.6, 7]], m.staalSnit); // fjedersæde
    const ovFjeder = new T.Group();
    ovFjeder.position.y = mm(7);
    const ofLod = new T.Group();
    ofLod.rotation.x = -Math.PI / 2;
    ovFjeder.add(ofLod);
    const L_OF = Y_MEMBRAN - 0.9 - 7;
    ofLod.add(fjeder(T, mm(5), mm(0.6), mm(0.6), mm(L_OF - 0.6), 5, m.fjeder, FOR));
    gruppe.add(ovFjeder);
    // Dysen: holderen i boringen med sædet foroven og bunden med hul, lukkefjederen under keglen og filteret
    dr([[1.2, Y_SÆDE - 1], [5.4, Y_SÆDE - 1], [5.4, -16], [4.4, -16], [4.4, Y_SÆDE - 1.8], [1.2, Y_SÆDE - 1.8]], m.staalSnit); // holder med sæde
    dr([[2, -16], [5.4, -16], [5.4, -17], [2, -17]], m.staalSnit); // holderens bund
    const lukFjeder = new T.Group();
    lukFjeder.position.y = mm(-16);
    const lfLod = new T.Group();
    lfLod.rotation.x = -Math.PI / 2;
    lukFjeder.add(lfLod);
    lfLod.add(fjeder(T, mm(1.8), mm(0.4), mm(0.4), mm(5.6), 4, m.fjeder, FOR)); // under keglens bund
    gruppe.add(lukFjeder);
    dr([[2.3, -18.5], [3.8, -18.5], [3.8, -27], [0.01, -30], [0.01, -29], [2.8, -26.5], [2.8, -18.5]], rødt); // filter (kegle af net)

    // Føleren og kapillarrøret (hele): vindinger over ventilen og videre til føleren til venstre
    const X_FØLER = -80;
    const føler = new T.Mesh(new T.CylinderGeometry(mm(FØLER_D / 2), mm(FØLER_D / 2), mm(FØLER_L), 32), m.staal);
    føler.position.set(mm(X_FØLER), mm(-12), mm(-10));
    gruppe.add(føler);
    const kap: THREE.Vector3[] = [new T.Vector3(0, mm(H_TOP), 0), new T.Vector3(0, mm(H_TOP + 4), 0)];
    for (let i = 0; i <= 96; i++) {
      const v = Math.PI / 2 + (i / 16) * 2 * Math.PI; // seks vindinger
      kap.push(new T.Vector3(mm(24 * Math.cos(v)), mm(H_TOP + 7 + (i / 96) * 7), mm(-24 * Math.sin(v) - 0)));
    }
    kap.push(new T.Vector3(mm(-30), mm(H_TOP + 20), mm(-10)), new T.Vector3(mm(X_FØLER), mm(H_TOP + 14), mm(-10)), new T.Vector3(mm(X_FØLER), mm(-12 + FØLER_L / 2), mm(-10)));
    const kapRør = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(kap), 400, mm(0.9), 8, false), m.staal);
    gruppe.add(kapRør);

    // Kølemidlet: ind forneden gennem filteret, op om keglen, gennem dysen og ud til højre
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const middel = strømbånd(T, [P([
      [0, -H_IND - 25, -0.8], [0, -H_IND, -0.8], [0, -24, -0.8], [0, -17, -0.8], [0, -13, -0.6], [0, Y_SÆDE - 4.5, -3.3], [0, Y_SÆDE - 1.4, -1],
      [0, Y_SÆDE + 0.5, -1], [3, 1, -2], [12, 0, -2], [X_UD, 0, -2], [X_UD + 25, 0, -2],
    ])], { start: TRYKFARVER.høj, slut: TRYKFARVER.lav, midtVed: 0.5, radius: mm(0.35), fart: 0.2, antal: 12, opacitet: 0.9 });
    gruppe.add(middel.gruppe);

    // Stillingen: overhedningen svinger lidt, og keglen åbner tilsvarende (løftet er gjort større)
    const stil = (løft: number) => {
      bevæg.position.y = mm(-løft);
      bøj(-løft);
      kegle.position.y = mm(-løft);
      ovFjeder.scale.y = (L_OF - løft) / L_OF;
      lukFjeder.scale.y = (5.6 + 0.4 - løft) / (5.6 + 0.4);
    };
    stil(1.4);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        ev_element: p(R_ELEMENT - 6, Y_MEMBRAN + 2.8),
        ev_foeler: p(X_FØLER + FØLER_D / 2, -12, -10),
        ev_stift: p(0, 12),
        ev_fjeder: p(-5, 8.6),
        ev_spindel: p(SP0[0] + 14 * dS[0], SP0[1] + 14 * dS[1]),
        ev_dyse: p(4.9, -11),
        ev_hus: p(-R_HUS + 1, -14),
        ev_udligning: p(0, 14 + R_UDL, -20),
        drovling: p(0, Y_SÆDE, -0.9),
        ev_overhedning: p(X_FØLER, -12 + FØLER_L / 2 + 12, -10),
        ev_indsproejt: p(0, -H_IND - 12, -0.8),
      },
      lagObjekter: { tryk: [middel.gruppe] },
      kamera: { position: [-0.2, 0.5, 2.35], mål: [-0.28, 0.0, 0] },
      opdater(t) {
        stil(1.4 + 1.2 * Math.sin(t * 0.8)); // gjort større end i virkeligheden
        middel.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(0, -H_IND), retning: new T.Vector3(0, -1, 0), dn: 10 },
        ud: { punkt: p(X_UD, 0), retning: new T.Vector3(1, 0, 0), dn: 12 },
      },
    };
  },
};

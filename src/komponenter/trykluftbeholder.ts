// Trykluftbeholder (lodret, 500 l, 11 bar) Cordivari VT 500, tegnet efter Cordivari's tekniske ark "Compressed air
// receivers P.E.D. VT 11-15 bar" (11/2023): diameter, højde, studsenes højder og størrelser. Godstykkelsen, bundenes
// form og benene står ikke i arket og er antaget; det står i kilde.antaget.
// Beholderens akse er lodret (y), gulvet er y = 0. Forsiden (z > 0) er skåret væk.
import type * as THREE from 'three';
import { drej, manometer, materialer, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra arket (model 500, 11 bar). Mål i mm.
const DE = 650; // udvendig diameter
const H = 1850; // samlet højde
const H1 = 170; // afløb (A)
const H2 = 485; // indløb (B)
const H3 = 1285; // instrumentstuds (E')
const H4 = 1485; // udløb (C) og instrumentstuds (E)
const STUDS_D = 60.3; // indløb, udløb, afløb og sikkerhedsventil: 2"
const E_D = 17.2; // instrumentstuds 3/8"
const E2_D = 26.9; // instrumentstuds 3/4"

// Antaget
const R = DE / 2;
const GODS = 4;
const BUND = 150; // bundenes dybde
const Y_B0 = H1; // nederste bunds laveste punkt
const Y_C0 = Y_B0 + BUND; // kappen
const Y_C1 = H - BUND;
const STUDS_L = 45;

export const trykluftbeholder: Komponent = {
  id: 'trykluftbeholder',
  titel: 'Trykluftbeholder',
  beskrivelse: 'Lodret trykluftbeholder skåret op: kappe og hvælvede bunde, indløb og udløb, studs til sikkerhedsventil og manometer og afløbet i bunden, hvor kondensvandet samles.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'Compressed air receivers P.E.D. VT 11-15 bar (technical sheet)',
    udgiver: 'Cordivari',
    udgave: '11/2023',
    url: 'https://www.cordivari.it/wp-content/uploads/2023/10/EN-Cordivari_Technical-Sheet-COMPRESSED-AIR-RECEIVERS-P.E.D.-VT-11-15-BAR_11.2023.pdf',
    model: 'VT 500, 11 bar, lakeret',
    maal: [
      'Beholderens diameter og samlede højde',
      'Højderne for afløb, indløb, udløb og instrumentstudsene',
      'Studsenes størrelser',
    ],
    antaget: [
      'Godstykkelsen, bundenes form og dybde og benene er antaget',
      'Instrumentstudsene sidder fortil på tegningen, men er vist bagpå, så de ikke er skåret væk; manometeret og hanen i afløbet er tegnet som eksempler',
    ],
    stykliste: 'Tegningen og listen over studse i arket (afløb, indløb, udløb, sikkerhedsventil, instrumenter)',
  },
  dele: [
    { navn: 'Kappe', label: 'tb_kappe' },
    { navn: 'Bunde', label: 'tb_bund' },
    { navn: 'Indløb', label: 'tb_ind' },
    { navn: 'Udløb', label: 'tb_ud' },
    { navn: 'Studs til sikkerhedsventil', label: 'tb_sikker' },
    { navn: 'Instrumentstudse', label: 'tb_maaler' },
    { navn: 'Afløb', label: 'tb_afloeb' },
  ],
  labels: [
    { id: 'tb_kappe', lag: 'dele', gruppe: 'Beholder', navn: 'Kappe', def: 'Kappen af stål er svejst sammen og trykprøvet. Beholderen er en trykbeholder og skal efterses; rust indvendig fra kondensvand er den største fare.' },
    { id: 'tb_bund', lag: 'dele', gruppe: 'Beholder', navn: 'Hvælvede bunde', def: 'Bundene er hvælvede, fordi en krum flade tåler trykket med tyndere gods end en plan plade.' },
    { id: 'tb_ind', lag: 'dele', gruppe: 'Beholder', navn: 'Indløb', def: 'Luften fra kompressoren kommer ind forneden. Her falder farten, så vand og olie kan falde ud og samles i bunden.' },
    { id: 'tb_ud', lag: 'dele', gruppe: 'Beholder', navn: 'Udløb', def: 'Luften tages ud foroven, langt fra kondensvandet i bunden, og går videre til tørrer og filtre.' },
    { id: 'tb_sikker', lag: 'dele', gruppe: 'Beholder', navn: 'Sikkerhedsventil', def: 'I toppen sidder studsen til sikkerhedsventilen. Den åbner, hvis trykket når det højeste tilladte, fx hvis kompressorens trykafbryder svigter. Den må aldrig blokeres.' },
    { id: 'tb_maaler', lag: 'dele', gruppe: 'Beholder', navn: 'Manometer og pressostat', def: 'Studsene til instrumenter bruges til manometer og til pressostaten, der starter og stopper kompressoren mellem to tryk.' },
    { id: 'tb_afloeb', lag: 'dele', gruppe: 'Beholder', navn: 'Afløb', def: 'Kondensvandet samles i bunden og skal tømmes jævnligt, med en hane eller en automatisk afleder. Vandet indeholder olie og skal renses, før det ledes bort.' },
    { id: 'tb_ben', lag: 'dele', gruppe: 'Beholder', navn: 'Ben', def: 'Beholderen står på svejste ben, der boltes fast i gulvet.' },
    { id: 'trykluftkval', lag: 'tryk', begreb: 'trykluftkval' },
    { id: 'tb_buffer', lag: 'tryk', navn: 'Buffer', def: 'Beholderen udjævner forskellen mellem det, kompressoren leverer, og det, anlægget bruger. En stor beholder giver færre start og stop af kompressoren og et mere stabilt tryk.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 900; // 1 enhed = 900 mm
    const FOR: Kile = [Math.PI, 2 * Math.PI]; // med lodret akse: fjerner z > 0
    const gruppe = new T.Group();
    const lod = new T.Group();
    lod.rotation.x = -Math.PI / 2; // lokal z → verdens y
    gruppe.add(lod);
    const dr = (pkt: [number, number][], mat: THREE.Material) => lod.add(drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: FOR }));

    // Kappe og bunde i ét profil: bundene som halve ellipser
    const ellipse = (y0: number, op: boolean, ind: number) =>
      Array.from({ length: 17 }, (_, i) => {
        const v = (i / 16) * (Math.PI / 2);
        const r = (R - ind) * Math.cos(v);
        const dy = (BUND - ind) * Math.sin(v);
        return [Math.max(0.01, r), op ? y0 + dy : y0 - dy] as [number, number];
      });
    const ydre = [...ellipse(Y_C0, false, 0).reverse(), ...ellipse(Y_C1, true, 0)];
    const indre = [...ellipse(Y_C0, false, GODS).reverse(), ...ellipse(Y_C1, true, GODS)].reverse();
    dr([...ydre, ...indre], m.hus);
    // Indvendig belægning (mørkere), så man kan se, at beholderen er skåret op
    const belægning = new T.MeshStandardMaterial({ color: 0x7c8794, roughness: 0.8, side: T.DoubleSide, clippingPlanes: snit });
    const yderst = [...ellipse(Y_C0, false, GODS).reverse(), ...ellipse(Y_C1, true, GODS)];
    const inderst = [...ellipse(Y_C0, false, GODS + 1.5).reverse(), ...ellipse(Y_C1, true, GODS + 1.5)].reverse();
    dr([...yderst, ...inderst], belægning);
    // Kondensvand i bunden af den nederste bund
    const yVand = Y_B0 + 60;
    const vandPkt: [number, number][] = [[0.01, yVand]];
    for (let i = 0; i <= 24; i++) {
      const w = (i / 24) * (Math.PI / 2);
      const r = (R - GODS) * Math.cos(w);
      const y = Y_C0 - (BUND - GODS) * Math.sin(w);
      if (y <= yVand) vandPkt.push([Math.max(0.01, r), y]);
    }
    dr(vandPkt, new T.MeshStandardMaterial({ color: 0x6f8a96, transparent: true, opacity: 0.6, depthWrite: false, side: T.DoubleSide }));

    // Studse: korte rør med muffe. Indløb og udløb i begge sider, sikkerhedsventil foroven, afløb forneden.
    const studse = new T.Group();
    const studs = (punkt: THREE.Vector3, retning: THREE.Vector3, d: number, l = STUDS_L) => {
      const g = new T.Group();
      g.position.copy(punkt);
      g.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), retning);
      g.add(drej(T, ([[d / 2 - 3, -10], [d / 2, -10], [d / 2, l - 12], [d / 2 + 6, l - 12], [d / 2 + 6, l], [d / 2 - 3, l]] as [number, number][]).map(([r, z]) => [mm(r), mm(z)] as [number, number]), m.staalSnit));
      studse.add(g);
    };
    const v = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    for (const s of [-1, 1]) {
      studs(v(s * R, H2), new T.Vector3(s, 0, 0), STUDS_D);
      studs(v(s * R, H4), new T.Vector3(s, 0, 0), STUDS_D);
    }
    studs(v(0, H - 5), new T.Vector3(0, 1, 0), STUDS_D);
    studs(v(0, Y_B0 + 5), new T.Vector3(0, -1, 0), STUDS_D, 30);
    studs(v(0, H4, -R), new T.Vector3(0, 0, -1), E_D, 35);
    studs(v(0, H3, -R), new T.Vector3(0, 0, -1), E2_D, 35);
    gruppe.add(studse);
    // Manometer på instrumentstudsen og en hane i afløbet
    const mano = manometer(T, m, v(0, H4, -R - 35), new T.Vector3(0, 0, -1), new T.Vector3(1, 0, 0), 0.6);
    gruppe.add(mano.gruppe);
    const hane = new T.Mesh(new T.BoxGeometry(mm(40), mm(30), mm(30)), m.staal);
    hane.position.copy(v(0, Y_B0 - 40)); // lige under afløbsstudsens ende
    const håndtag = new T.Mesh(new T.BoxGeometry(mm(70), mm(6), mm(12)), m.viser);
    håndtag.position.copy(v(30, Y_B0 - 23));
    gruppe.add(hane, håndtag);

    // Tre ben af vinkelstål under den nederste bund
    for (let i = 0; i < 3; i++) {
      const w = Math.PI / 2 + (i * 2 * Math.PI) / 3;
      const yBen = 255; // benet ender under bunden, der dér ligger cirka i denne højde
      const ben = new T.Mesh(new T.BoxGeometry(mm(50), mm(yBen), mm(50)), m.fod);
      ben.position.set(mm((R - 30) * Math.cos(w)), mm(yBen / 2), mm(-(R - 30) * Math.sin(w)));
      const fod = new T.Mesh(new T.BoxGeometry(mm(110), mm(8), mm(110)), m.fod);
      fod.position.set(ben.position.x, mm(4), ben.position.z);
      gruppe.add(ben, fod);
    }

    // Luften: ind forneden i venstre side, op gennem beholderen og ud foroven i højre side
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const luft = strømbånd(T, [P([[-R - 200, H2, 0], [-R + 40, H2, 0], [-120, H2 + 250, -60], [-60, (H2 + H4) / 2, -120], [120, H4 - 200, -60], [R - 40, H4, 0], [R + 200, H4, 0]])], { start: TRYKFARVER.høj, radius: mm(22), fart: 0.25, antal: 16, opacitet: 0.85 });
    gruppe.add(luft.gruppe);

    return {
      gruppe,
      ankre: {
        tb_kappe: v(-R + GODS / 2, 1000),
        tb_bund: v(-R * 0.6, Y_C1 + BUND * 0.78),
        tb_ind: v(-R - STUDS_L, H2),
        tb_ud: v(R + STUDS_L, H4),
        tb_sikker: v(0, H + STUDS_L - 10),
        tb_maaler: mano.midt.clone(),
        tb_afloeb: v(0, Y_B0 - 30),
        tb_ben: v((R - 30) * Math.cos(Math.PI / 2 + (2 * Math.PI) / 3), 120, -(R - 30) * Math.sin(Math.PI / 2 + (2 * Math.PI) / 3)),
        trykluftkval: v(-R * 0.4, Y_B0 + 70),
        tb_buffer: v(0, 1000, -100),
      },
      lagObjekter: { tryk: [luft.gruppe] },
      kamera: { position: [0.8, 1.6, 4.0], mål: [0, 1.0, 0] },
      opdater(t) {
        luft.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: v(-R - STUDS_L, H2), retning: new T.Vector3(-1, 0, 0), dn: 50 },
        ud: { punkt: v(R + STUDS_L, H4), retning: new T.Vector3(1, 0, 0), dn: 50 },
        sikker: { punkt: v(0, H + STUDS_L - 5), retning: new T.Vector3(0, 1, 0), dn: 50 },
      },
    };
  },
};

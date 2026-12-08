// Skivebremse (failsafe, fjederaktiveret og hydraulisk løst) Svendborg Brakes BSFH 500-S-501 med fjedre i begge
// halvdele, tegnet efter Svendborg Brakes' måltegning 490-3562 rev. G (bredden over skiven og beslagets mål) og
// produktkataloget P-7575-SV (belægningens bredde og areal, stemplets areal pr. halvdel, formlerne for bremsekraft og
// bremsemoment). Fjedrene, stemplet og husets indre er antaget; tegningen viser kun det ydre.
// Skiven står i xy-planet og drejer om z; bremsen sidder lodret under skiven med en halvdel på hver side (±z).
// Halvdelen foran (z > 0) er skåret op gennem midten (x > 0 er væk), så fjedrene, stemplet og oliekammeret ses.
import type * as THREE from 'three';
import { drej, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra tegningen og kataloget. Mål i mm.
const BREDDE_UDEN_SKIVE = 548; // bredden over skiven er dette plus skivens tykkelse
const B_BEL = 220; // belægningens bredde (radialt: det bånd, den dækker på skiven)
const A_BEL = 63000; // belægningens areal (organisk)
const T_BEL = 42; // belægning med bagplade
const IND_FRA_KANT = 110; // belægningens midte fra skivens kant (D0 − 0,22 i momentformlen)
const A_STEMPEL = 14500; // stemplets areal pr. halvdel
const BESLAG_B = 220;
const BESLAG_T = 26;
// Antaget
const R_SKIVE = 400;
const C = 30; // skivens tykkelse
const SPALTE = 5; // luftspalten, tegnet større end i virkeligheden
const R_HUS = 150;
const R_HOVED = 90; // stempelhovedet ...
const R_STANG = Math.sqrt(R_HOVED ** 2 - A_STEMPEL / Math.PI); // ... og stangen, så ringarealet er katalogets stempelareal
const Y_BEL = -(R_SKIVE - IND_FRA_KANT); // belægningens midte under skivens centrum
const R_BEL0 = R_SKIVE - B_BEL; // belægningen er en ringsektor herfra ud til skivens kant ...
const VINKEL_BEL = (2 * A_BEL) / (R_SKIVE ** 2 - R_BEL0 ** 2); // ... med katalogets areal
const Z_FLADE = C / 2;
const Z_HUS0 = Z_FLADE + T_BEL + SPALTE + 4; // husets forvæg
const Z_KAMMER = Z_HUS0 + 20; // oliekammeret foran stempelhovedet
const Z_HOVED0 = Z_KAMMER + 6; // stempelhovedets forside, når der bremses
const Z_HOVED1 = Z_HOVED0 + 30;
const Z_HUS1 = (BREDDE_UDEN_SKIVE + C) / 2 - 20; // lågets yderside er halvdelen af bredden over skiven
const Y_FOD = Y_BEL - 308; // beslagets underside
const Z_PORT = Z_KAMMER + 3;

export const skivebremse: Komponent = {
  id: 'skivebremse',
  titel: 'Skivebremse',
  beskrivelse: 'Failsafe skivebremse med en halvdel på hver side af skiven, den forreste skåret op: tallerkenfjedre presser stemplet og belægningen mod skiven, og olietryk foran stempelhovedet skubber stemplet tilbage og løfter belægningen fri. Forsvinder olietrykket, bremser fjedrene af sig selv.',
  fag: 'Forbrændingsmotorer',
  kilde: {
    titel: 'BSFH 500-S-501, tegning 490-3562, og produktkataloget P-7575-SV',
    udgiver: 'Svendborg Brakes',
    udgave: 'Tegning rev. G; katalog P-7575-SV',
    url: 'https://www.svendborg-brakes.com/media/4kvhozaf/490-3562_g.pdf',
    model: 'BSFH 500-S-501',
    maal: [
      'Bredden over skiven og beslagets bredde og tykkelse (tegningen)',
      'Belægningens bredde og areal, belægningens tykkelse med bagplade og stemplets areal pr. halvdel (kataloget)',
      'Formlerne for bremsekraft og bremsemoment, hvor belægningens midte sidder et fast stykke inde fra skivens kant (kataloget)',
      'Trykport og drænport på hver halvdel (tegningen)',
    ],
    antaget: [
      'Fjedrene, stemplet og husets indre er antaget; tegningen viser kun det ydre. Stempelhovedet og stangen er valgt, så ringarealet mellem dem er katalogets stempelareal',
      'Bremsen er tegnet lodret under skiven; på tegningen hælder den femten grader',
      'Skivens diameter og tykkelse er valgt; luftspalten er tegnet større end i virkeligheden, så den kan ses',
    ],
    stykliste: 'Tegningen og katalogets tekniske data',
  },
  dele: [
    { navn: 'Bremseskive', label: 'br_skive' },
    { navn: 'Bremsebelægning med bagplade', label: 'br_bel' },
    { navn: 'Stempel', label: 'br_stempel' },
    { navn: 'Tallerkenfjedre', label: 'br_fjeder' },
    { navn: 'Bremsehus', label: 'br_hus' },
    { navn: 'Trykport og drænport', label: 'br_port' },
    { navn: 'Beslag', label: 'br_beslag' },
    { navn: 'Indikator', label: 'br_ind' },
  ],
  labels: [
    { id: 'br_skive', lag: 'dele', gruppe: 'Bremse', navn: 'Bremseskive', def: 'Skiven sidder på akslen, der skal bremses. For hver bremse på skiven er momentet bremsekraften gange afstanden fra skivens centrum til belægningens midte.' },
    { id: 'br_bel', lag: 'dele', gruppe: 'Bremse', navn: 'Bremsebelægning', def: 'Belægningen på hver side trykkes mod skiven. Bremsekraften er klemkraften gange to friktionsflader gange friktionstallet.' },
    { id: 'br_stempel', lag: 'dele', gruppe: 'Bremse', navn: 'Stempel', def: 'Stemplet skubber belægningen mod skiven. Olietryk foran stempelhovedet skubber det tilbage mod fjedrene og løsner bremsen.' },
    { id: 'br_fjeder', lag: 'dele', gruppe: 'Bremse', navn: 'Tallerkenfjedre', def: 'Stablen af tallerkenfjedre bag stempelhovedet giver klemkraften. Bremsen er failsafe: uden olietryk bremser den.' },
    { id: 'br_hus', lag: 'dele', gruppe: 'Bremse', navn: 'Bremsehus', def: 'Hver halvdel har sit eget hus med fjedre og stempel, så skiven klemmes fra begge sider.' },
    { id: 'br_port', lag: 'dele', gruppe: 'Bremse', navn: 'Trykport', def: 'Trykolien fra hydraulikanlægget kommer ind her til kammeret foran stempelhovedet. Drænporten fører lækolie væk.' },
    { id: 'br_beslag', lag: 'dele', gruppe: 'Bremse', navn: 'Beslag', def: 'Begge halvdele er boltet på beslaget, som optager bremsekraften.' },
    { id: 'br_ind', lag: 'dele', gruppe: 'Bremse', navn: 'Indikator', def: 'Indikatoren på toppen melder, om bremsen er løst eller aktiveret.' },
    { id: 'br_olie', lag: 'tryk', navn: 'Trykolie', def: 'Når der er tryk, løber olien ind foran stempelhovedet og skubber stemplet tilbage, så bremsen er løst. Tages trykket af, presser fjedrene olien ud igen og bremser.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 130; // 1 enhed = 130 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(-1, 0, 0), 0)];
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.5, metalness: 0.2, side: T.DoubleSide, ...ekstra });
    const orange = mat(0xe8612a);
    const orangeSnit = mat(0xe8612a, { clippingPlanes: snit });
    const sort = mat(0x2a2d32, { roughness: 0.7 });
    const sortSnit = mat(0x2a2d32, { roughness: 0.7, clippingPlanes: snit });
    const stål = mat(0xa3abb4, { metalness: 0.6, roughness: 0.35 });
    const stålSnit = mat(0xa3abb4, { metalness: 0.6, roughness: 0.35, clippingPlanes: snit });
    const fjederMat = mat(0x7d8792, { metalness: 0.7, roughness: 0.3, clippingPlanes: snit });
    const belMat = mat(0x5b4a3c, { roughness: 0.95 });
    const skiveMat = mat(0x8f969e, { metalness: 0.7, roughness: 0.3 });
    const gruppe = new T.Group();

    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), m);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      far.add(me);
      return me;
    };
    // Drejet del om en akse langs z gennem (x, y): profil [r, z]
    const langsZ = (profil: [number, number][], m: THREE.Material, x: number, y: number, far: THREE.Object3D = gruppe, seg = 48) => {
      const me = drej(T, mmP(profil), m, { segmenter: seg });
      me.position.set(mm(x), mm(y), 0);
      far.add(me);
      return me;
    };
    // Det samme spejlet til den bageste halvdel (z < 0)
    const spejl = (profil: [number, number][]) => profil.map(([r, z]) => [r, -z] as [number, number]).reverse();
    // Ringsektor om skivens centrum (belægning og bagplade), tykkelse langs z
    const sektor = (r0: number, r1: number, vinkel: number, z0: number, z1: number, m: THREE.Material, far: THREE.Object3D) => {
      const a0 = -Math.PI / 2 - vinkel / 2;
      const a1 = -Math.PI / 2 + vinkel / 2;
      const form = new T.Shape();
      form.absarc(0, 0, mm(r1), a0, a1, false);
      form.absarc(0, 0, mm(r0), a1, a0, true);
      const me = new T.Mesh(new T.ExtrudeGeometry(form, { depth: mm(z1 - z0), bevelEnabled: false, curveSegments: 32 }), m);
      me.position.z = mm(z0);
      far.add(me);
    };

    // Skiven med nav og boltekreds; den drejer om z
    const skive = new T.Group();
    gruppe.add(skive);
    langsZ([[0, -C / 2], [R_SKIVE, -C / 2], [R_SKIVE, C / 2], [0, C / 2]], skiveMat, 0, 0, skive, 96);
    langsZ([[0, -C / 2 - 40], [110, -C / 2 - 40], [110, C / 2 + 40], [0, C / 2 + 40]], stål, 0, 0, skive);
    for (let i = 0; i < 8; i++) {
      const v = (i * Math.PI) / 4;
      langsZ([[0, C / 2 + 40], [12, C / 2 + 40], [12, C / 2 + 48], [0, C / 2 + 48]], sort, 80 * Math.cos(v), 80 * Math.sin(v), skive, 6);
    }
    kasse(-6, 6, R_SKIVE - 30, R_SKIVE - 10, C / 2, C / 2 + 1, mat(0xf2f2ee), skive); // et mærke, så drejningen ses

    // Beslaget: bundplade og ribbe mellem halvdelene (ribben er så tyk som skiven plus tredive)
    kasse(-180, 180, Y_FOD, Y_FOD + BESLAG_T, -BESLAG_B / 2, BESLAG_B / 2, sort);
    kasse(-180, 180, Y_FOD + BESLAG_T, Y_BEL - R_HUS + 20, -(C + 30) / 2, (C + 30) / 2, sort);

    // De to halvdele: hus med forvæg, oliekammer og låg; nedre del boltet til ribben; stempel med hoved og stang og
    // belægningen; fjederstablen bag hovedet; porte, indikator og løfteøje. Den forreste halvdel (s = 1) er skåret op.
    const stempler: THREE.Group[] = [];
    const fjedre: THREE.Group[] = [];
    const lFjeder = Z_HUS1 - Z_HOVED1;
    for (const s of [1, -1]) {
      const husM = s > 0 ? orangeSnit : orange;
      const stM = s > 0 ? stålSnit : stål;
      const sortM = s > 0 ? sortSnit : sort;
      const prof = (p: [number, number][]) => (s > 0 ? p : spejl(p));
      langsZ(prof([[R_STANG + 2, Z_HUS0], [R_HUS, Z_HUS0], [R_HUS, Z_HUS1], [R_HUS - 10, Z_HUS1 + 20], [0, Z_HUS1 + 20], [0, Z_HUS1], [R_HOVED + 2, Z_HUS1], [R_HOVED + 2, Z_KAMMER], [R_STANG + 2, Z_KAMMER]]), husM, 0, Y_BEL);
      kasse(-R_HUS, R_HUS, Y_FOD + BESLAG_T, Y_BEL - R_HUS + 40, s > 0 ? (C + 30) / 2 : -Z_HUS1, s > 0 ? Z_HUS1 : -(C + 30) / 2, husM);
      // Stemplet: stang fra bagpladen gennem forvæggen og hoved i boringen; belægningen sidder på bagpladen
      const st = new T.Group();
      gruppe.add(st);
      stempler.push(st);
      langsZ(prof([[0, Z_FLADE + T_BEL], [R_STANG, Z_FLADE + T_BEL], [R_STANG, Z_HOVED0], [R_HOVED, Z_HOVED0], [R_HOVED, Z_HOVED1], [0, Z_HOVED1]]), stM, 0, Y_BEL, st);
      sektor(R_BEL0 - 5, R_SKIVE, VINKEL_BEL + 0.03, s > 0 ? Z_FLADE + 20 : -Z_FLADE - T_BEL, s > 0 ? Z_FLADE + T_BEL : -Z_FLADE - 20, stål, st); // bagpladen
      sektor(R_BEL0, R_SKIVE, VINKEL_BEL, s > 0 ? Z_FLADE : -Z_FLADE - 20, s > 0 ? Z_FLADE + 20 : -Z_FLADE, belMat, st); // belægningen
      // Tallerkenfjedrene mellem stempelhovedets bagside og låget; de trykkes sammen, når bremsen løsnes
      const fj = new T.Group();
      fj.position.set(0, mm(Y_BEL), mm(s * Z_HOVED1));
      gruppe.add(fj);
      fjedre.push(fj);
      const nFjedre = 10;
      const tFjeder = lFjeder / nFjedre;
      for (let i = 0; i < nFjedre; i++) {
        const z0 = i * tFjeder;
        const kegle = i % 2 === 0 ? [[40, z0], [84, z0 + tFjeder - 4], [84, z0 + tFjeder], [40, z0 + 4]] : [[84, z0], [40, z0 + tFjeder - 4], [40, z0 + tFjeder], [84, z0 + 4]];
        fj.add(drej(T, mmP((s > 0 ? kegle : kegle.map(([r, z]) => [r, -z])) as [number, number][]), fjederMat, { segmenter: 48 }));
      }
      // Trykporten ved oliekammeret, drænporten bag ved, indikatoren og løfteøjet på toppen
      kasse(R_HUS - 10, R_HUS + 25, Y_BEL - 15, Y_BEL + 15, s * Z_PORT - 15, s * Z_PORT + 15, stM);
      kasse(R_HUS - 30, R_HUS + 18, Y_BEL - 70, Y_BEL - 50, s * (Z_HUS1 - 40) - 10, s * (Z_HUS1 - 40) + 10, sortM);
      kasse(-40, 40, Y_BEL + R_HUS - 10, Y_BEL + R_HUS + 40, s * (Z_HUS0 + 30) - 35, s * (Z_HUS0 + 30) + 35, sortM);
      const zØje = s * (Z_HUS1 - 30);
      kasse(-4, 4, Y_BEL + R_HUS - 6, Y_BEL + R_HUS + 8, zØje - 4, zØje + 4, stM);
      langsZ([[0, -6], [10, -6], [10, 6], [0, 6]], stM, 0, Y_BEL + R_HUS + 16, gruppe, 16).position.z = mm(zØje);
    }

    // Trykolien ind gennem porten på den opskårne halvdel og rundt i kammeret foran stempelhovedet
    const P = (pkt: [number, number, number][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const olie = strømbånd(T, [P([[R_HUS + 80, Y_BEL, Z_PORT], [R_HUS + 10, Y_BEL, Z_PORT], [R_HOVED - 4, Y_BEL, Z_PORT], [(R_HOVED + R_STANG) / 2 * 0.7, Y_BEL + (R_HOVED + R_STANG) / 2 * 0.7, Z_PORT], [4, Y_BEL + (R_HOVED + R_STANG) / 2, Z_PORT]])], {
      start: TRYKFARVER.høj, radius: mm(4), fart: 0.4, antal: 6, opacitet: 0.9,
    });
    gruppe.add(olie.gruppe);

    // Bevægelsen: seks sekunder med tryk (bremsen løst, skiven kører), seks uden (fjedrene bremser, skiven standser)
    const PERIODE = 12;
    const omega = 1.4;
    const vinkel = (t: number) => {
      const n = Math.floor(t / PERIODE);
      const u = t - n * PERIODE;
      const runde = omega * 6 + (omega * 1.5) / 2; // vinklen i en hel periode
      let v = n * runde;
      if (u < 6) v += omega * u;
      else if (u < 7.5) v += omega * 6 + omega * (u - 6) - (omega / 1.5) * ((u - 6) ** 2) / 2;
      else v += runde;
      return v;
    };

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    const ankerStempel = p(0, Y_BEL + R_HOVED - 4, (Z_HOVED0 + Z_HOVED1) / 2);
    return {
      gruppe,
      ankre: {
        br_skive: p(-R_SKIVE * 0.5, R_SKIVE * 0.6, C / 2),
        br_bel: p((R_SKIVE - 2) * Math.sin(0.3), -(R_SKIVE - 2) * Math.cos(0.3), Z_FLADE + 10),
        br_stempel: ankerStempel,
        br_fjeder: p(0, Y_BEL + 80, (Z_HOVED1 + Z_HUS1) / 2),
        br_hus: p(-R_HUS * 0.7, Y_BEL + R_HUS * 0.7, Z_HUS1),
        br_port: p(R_HUS + 25, Y_BEL, Z_PORT),
        br_beslag: p(-172, Y_FOD + BESLAG_T, BESLAG_B / 2 - 10),
        br_ind: p(0, Y_BEL + R_HUS + 40, Z_HUS0 + 30),
        br_olie: p(R_HUS + 70, Y_BEL, Z_PORT),
      },
      lagObjekter: { tryk: [olie.gruppe] },
      kamera: { position: [8.6, 1.4, 9.2], mål: [0, -0.9, 0] },
      opdater(t) {
        const n = Math.floor(t / PERIODE);
        const u = t - n * PERIODE;
        // Stemplet: trækkes tilbage med luftspalten, når trykket kommer; går mod skiven, når fjedrene bremser
        const slag = u < 6 ? SPALTE * Math.min(1, u / 0.3) : SPALTE * Math.max(0, 1 - (u - 6) / 0.3);
        stempler[0].position.z = mm(slag);
        stempler[1].position.z = mm(-slag);
        // Fjederstablerne bliver kortere, når stemplet skubbes tilbage
        for (const [i, fj] of fjedre.entries()) {
          const s = i === 0 ? 1 : -1;
          fj.position.z = mm(s * (Z_HOVED1 + slag));
          fj.scale.z = (lFjeder - slag) / lFjeder;
        }
        ankerStempel.z = mm((Z_HOVED0 + Z_HOVED1) / 2 + slag);
        skive.rotation.z = -vinkel(t);
        olie.opdater(6 * n + Math.min(u, 6)); // olien står stille, når der ikke er tryk
      },
      enhedPrMm: mm(1),
    };
  },
};

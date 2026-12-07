// Aksialstempelpumpe med svingplade (variabel, åbent kredsløb) Bosch Rexroth A10VSO 28 DR/31R, tegnet efter Rexroth's
// datablad RE 92711 (udgave 2019-08-09): de ydre mål fra målskitsen for størrelse 28 (s. 18–19) og opbygningen fra
// beskrivelsen (svingplade i vugge med hydrostatisk aflastede lejer, stillestempel, regulator, porte B, S og L).
// Databladet har ikke et snit af det indre, så cylinderblokken, stemplerne, ventilpladen og lejerne er tegnet, som en
// svingpladepumpe er bygget; det står i kilde.antaget.
// Akslen ligger langs x: flangens anlægsflade i x = 0, akselenden stikker ud mod −x, tilslutningspladen med B (tryk,
// opad) og S (sug, nedad) sidder bagest. Forsiden (z > 0) er skåret væk. Cylinderblokken drejer, og stemplerne går
// frem og tilbage, fordi svingpladen står skråt.
import type * as THREE from 'three';
import { drej, kugleleje, materialer, oring, sekskant, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (RE 92711, størrelse 28, s. 18–19). Mål i mm.
const L_I_ALT = 206; // flangens anlægsflade → pumpens bagende
const X_PORT = 164; // flangens anlægsflade → portene B og S
const H_PORT = 80; // aksen → portfladerne (B op, S ned)
const PILOT = 100; // flangens pasdiameter (ISO 3019-2)
const HUL = 14; // flangens huller
const HUL_A = 74; // akse → flangehullerne (under 45°)
const B_BORING = 20; // port B
const S_BORING = 32; // port S
const AKSEL_D = 22; // cylindrisk aksel med pasfeder
const AKSEL_L = 46; // akselendens længde
const X_REG = 118; // flangens anlægsflade → regulatorens akse
const REG_TOP = 121.5; // aksen → regulatorens top (højst)

// Antaget (svingpladepumpens typiske opbygning, skaleret efter målene)
const FLANGE_T = 14;
const HUS_R = 64; // husets yderradius
const BLOK = { x0: 66, x1: 128, r: 46 }; // cylinderblokken
const N = 9; // stempler
const DELE_R = 30; // stemplernes delekreds
const STEMPEL_R = 7.5;
const VINKEL = (15 * Math.PI) / 180; // svingpladens vinkel (fuldt udsving)
const SVING_X = 46; // svingpladens flade i aksen
const VENTIL_X = 128; // ventilpladen
const PLADE_X = 134; // tilslutningspladen begynder

export const aksialstempelpumpe: Komponent = {
  id: 'aksialstempelpumpe',
  titel: 'Aksialstempelpumpe',
  beskrivelse: 'Variabel aksialstempelpumpe med svingplade skåret op: cylinderblok med stempler og glidesko, svingplade, ventilplade, stillestempel og regulator – og hvordan svingpladens vinkel bestemmer, hvor meget den pumper.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'Axial piston variable pump A10VSO Series 31 (data sheet)',
    udgiver: 'Bosch Rexroth',
    udgave: 'RE 92711-01-x-B2/2019.08.09',
    url: 'https://www.boschrexroth.com/media/57e7b0f4-fd27-41f6-8d13-469a539f590c',
    model: 'A10VSO 28 DR/31R, med trykregulator, cylindrisk aksel med pasfeder',
    maal: [
      'Længden fra flangen til bagenden og portenes placering',
      'Portenes størrelse og højde over og under aksen',
      'Flangens pasdiameter og huller og akselendens diameter og længde',
      'Regulatorens placering og højde',
    ],
    antaget: [
      'Databladet har ikke et snit: cylinderblokken, antallet af stempler, glideskoene, holdepladen, ventilpladen, lejerne, akseltætningen og stillestemplet er tegnet, som en svingpladepumpe er bygget, og skaleret efter de ydre mål',
      'Svingpladen er vist på fuldt udsving; husets form er forenklet til en cylinder og en tilslutningsplade',
      'Regulatoren er vist på bagsiden, som når pumpen drejer mod uret',
    ],
    stykliste: 'Beskrivelsen og målskitsen i databladet (hus med flange, drivaksel, svingplade med vugge og stillestempel, regulator, tilslutningsplade med porte)',
  },
  dele: [
    { navn: 'Hus med flange', label: 'pp_hus' },
    { navn: 'Drivaksel med lejer og akseltætning', label: 'pp_aksel' },
    { navn: 'Svingplade med vugge', label: 'pp_svingplade' },
    { navn: 'Stillestempel og modstempel', label: 'pp_stille' },
    { navn: 'Regulator', label: 'pp_regulator' },
    { navn: 'Tilslutningsplade med porte', label: 'pp_portplade' },
  ],
  labels: [
    { id: 'pp_hus', lag: 'dele', gruppe: 'Hus og porte', navn: 'Hus med flange', def: 'Huset boltes på motorens flange med to bolte. Olie, der siver forbi stemplerne, samles i huset og ledes tilbage til tanken gennem drænporten.' },
    { id: 'pp_aksel', lag: 'dele', gruppe: 'Hus og porte', navn: 'Drivaksel', def: 'Akslen fra motoren drejer cylinderblokken. Den er lejret i begge ender, og en akseltætning ved flangen holder olien i huset inde.' },
    { id: 'pp_portplade', lag: 'dele', gruppe: 'Hus og porte', navn: 'Tilslutningsplade', def: 'Bagenden af pumpen med sugeporten S forneden og trykporten B foroven. Sugeporten er størst, så olien kan løbe let ind uden at kavitere.' },
    { id: 'pp_regulator', lag: 'dele', gruppe: 'Hus og porte', navn: 'Trykregulator', def: 'Regulatoren føler trykket i B. Når det når den indstillede værdi, sender den olie til stillestemplet, så svingpladen drejes tilbage. Pumpen leverer så kun den olie, der skal til for at holde trykket.' },
    { id: 'pp_blok', lag: 'dele', gruppe: 'Pumpens indre', navn: 'Cylinderblok', def: 'Blokken drejer med akslen og har boringer til stemplerne i en kreds. Den ligger an mod ventilpladen, så hver boring skiftevis får forbindelse til sugesiden og tryksiden.' },
    { id: 'pp_stempel', lag: 'dele', gruppe: 'Pumpens indre', navn: 'Stempler med glidesko', def: 'Stemplerne glider på svingpladen på glidesko. Fordi pladen står skråt, bliver hvert stempel trukket ud på den halve omgang, hvor boringen er forbundet med sugesiden, og skubbet ind på den anden halve, hvor olien presses ud i trykporten.' },
    { id: 'pp_svingplade', lag: 'dele', gruppe: 'Pumpens indre', navn: 'Svingplade', def: 'Den skrå plade, stemplerne glider på. Den kan vippe i en vugge. Jo mere den står på skrå, jo længere slag får stemplerne, og jo mere olie pumper pumpen pr. omgang. Står den lige, pumper den ingenting.' },
    { id: 'pp_ventilplade', lag: 'dele', gruppe: 'Pumpens indre', navn: 'Ventilplade', def: 'En slebet plade med to nyreformede åbninger, én til sug og én til tryk. Cylinderblokken glider på den, og det tynde oliefilm imellem tætner og smører.' },
    { id: 'pp_stille', lag: 'dele', gruppe: 'Pumpens indre', navn: 'Stillestempel', def: 'Et stempel, der trykker på svingpladen og drejer den mod mindre udsving, når regulatoren giver det tryk. På den anden side holder et modstempel med fjeder pladen på fuldt udsving.' },
    { id: 'hydpumpe', lag: 'tryk', begreb: 'hydpumpe' },
    { id: 'pp_slag', lag: 'tryk', navn: 'Slagvolumen', symbol: 'V_g', enhed: 'cm³ pr. omdrejning', def: 'Den oliemængde, pumpen fortrænger på en omgang. Den afhænger af stemplernes areal, delekredsen og svingpladens vinkel. Flowet er slagvolumen gange omdrejningstal, og det ændres ved at dreje svingpladen.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 170; // 1 enhed = 170 mm
    const gruppe = new T.Group();
    const a = new T.Group();
    a.rotation.y = Math.PI / 2; // lokal z → verdens x; lokal x = verdens −z
    gruppe.add(a);
    const FOR: Kile = [Math.PI / 2, (3 * Math.PI) / 2];
    const dr = (pkt: [number, number][], mat: THREE.Material) => drej(T, pkt.map(([r, z]) => [mm(r), mm(z)] as [number, number]), mat, { kile: FOR });
    const mørk = new T.MeshStandardMaterial({ color: 0x1b1f26, roughness: 0.9, clippingPlanes: snit });

    // Hus: flange med pasdiameter og to ører, kappe og tilslutningsplade
    const hus = new T.Group();
    hus.add(dr([[AKSEL_D / 2 + 6, -6], [PILOT / 2, -6], [PILOT / 2, 0], [HUS_R, 0], [HUS_R, PLADE_X], [HUS_R - 8, PLADE_X], [HUS_R - 8, FLANGE_T + 6], [AKSEL_D / 2 + 14, FLANGE_T + 6], [AKSEL_D / 2 + 14, 4], [AKSEL_D / 2 + 6, 4]], m.hus));
    const ørForm = new T.Shape();
    const ørPkt: THREE.Vector2[] = [];
    for (let i = 0; i < 96; i++) {
      const v = (2 * Math.PI * i) / 96;
      let r = HUS_R + 4;
      for (const c of [Math.PI / 4, (5 * Math.PI) / 4]) {
        const cx = HUL_A * Math.cos(c);
        const cy = HUL_A * Math.sin(c);
        const uc = Math.cos(v) * cx + Math.sin(v) * cy;
        const disk = uc * uc - HUL_A * HUL_A + 16 * 16;
        if (disk >= 0) r = Math.max(r, uc + Math.sqrt(disk));
      }
      ørPkt.push(new T.Vector2(mm(r * Math.cos(v)), mm(r * Math.sin(v))));
    }
    ørForm.setFromPoints(ørPkt);
    ørForm.holes.push(new T.Path().absarc(0, 0, mm(HUS_R - 1), 0, 2 * Math.PI, true));
    for (const c of [Math.PI / 4, (5 * Math.PI) / 4]) ørForm.holes.push(new T.Path().absarc(mm(HUL_A * Math.cos(c)), mm(HUL_A * Math.sin(c)), mm(HUL / 2), 0, 2 * Math.PI, true));
    const ører = new T.Mesh(new T.ExtrudeGeometry(ørForm, { depth: mm(FLANGE_T), bevelEnabled: false, curveSegments: 24 }), m.hus);
    ører.rotation.y = Math.PI / 2; // formens z (tykkelsen) → verdens x; formens x → verdens −z
    hus.add(ører);
    // Tilslutningsplade: blok med portene B (op) og S (ned) og ventilpladens nyreåbninger
    const plade = new T.Mesh(new T.BoxGeometry(mm(L_I_ALT - PLADE_X), mm(2 * H_PORT), mm(110)), m.hus);
    plade.position.x = mm((PLADE_X + L_I_ALT) / 2);
    hus.add(plade);
    const portB = new T.Mesh(new T.CylinderGeometry(mm(B_BORING / 2), mm(B_BORING / 2), mm(H_PORT - 12), 24), mørk);
    portB.position.set(mm(X_PORT), mm((H_PORT + 12) / 2 + 0.3), 0);
    const portS = new T.Mesh(new T.CylinderGeometry(mm(S_BORING / 2), mm(S_BORING / 2), mm(H_PORT - 12), 24), mørk);
    portS.position.set(mm(X_PORT), mm(-(H_PORT + 12) / 2 - 0.3), 0);
    const kanalB = new T.Mesh(new T.BoxGeometry(mm(X_PORT - PLADE_X + 10), mm(10), mm(16)), mørk);
    kanalB.position.set(mm((PLADE_X + X_PORT) / 2 - 1), mm(DELE_R), 0);
    const kanalS = new T.Mesh(new T.BoxGeometry(mm(X_PORT - PLADE_X + 16), mm(14), mm(22)), mørk);
    kanalS.position.set(mm((PLADE_X + X_PORT) / 2 - 1), mm(-DELE_R), 0);
    hus.add(portB, portS, kanalB, kanalS);
    // Regulator (DR) på bagsiden over aksen
    const reg = new T.Mesh(new T.BoxGeometry(mm(40), mm(REG_TOP - 50), mm(44)), m.hus);
    reg.position.set(mm(X_REG), mm(50 + (REG_TOP - 50) / 2), mm(-40));
    const regSkrue = sekskant(T, mm(10), 0, mm(16), m.staal);
    regSkrue.rotation.x = -Math.PI / 2;
    regSkrue.position.set(mm(X_REG), mm(REG_TOP), mm(-40));
    hus.add(reg, regSkrue);
    gruppe.add(hus);

    // Drivaksel med lejer og akseltætning (akslen er rund og skåret, så den står stille i modellen)
    const aksel = new T.Group();
    aksel.add(dr([[0.01, -AKSEL_L], [AKSEL_D / 2, -AKSEL_L], [AKSEL_D / 2, 20], [14, 20], [14, L_I_ALT - 30], [0.01, L_I_ALT - 30]], m.staal));
    const lejeFor = kugleleje(T, m, { d: mm(28), D: mm(58), B: mm(15), zMidt: mm(FLANGE_T + 14), kile: FOR });
    const lejeBag = kugleleje(T, m, { d: mm(28), D: mm(50), B: mm(12), zMidt: mm(L_I_ALT - 42), kile: FOR });
    const tætning = dr([[AKSEL_D / 2, -4], [AKSEL_D / 2 + 6, -4], [AKSEL_D / 2 + 6, 4], [AKSEL_D / 2, 4]], m.gummi);
    a.add(aksel, lejeFor.gruppe, lejeBag.gruppe, tætning);

    // Svingplade i vugge (vipper om z), stillestempel foroven og modstempel med fjeder forneden
    const sving = new T.Group();
    sving.position.x = mm(SVING_X); // svingpladen vipper om sin flade i aksen
    const pladeGeo = new T.BoxGeometry(mm(12), mm(2 * (BLOK.r + 8)), mm(2 * (BLOK.r + 8)));
    const svingplade = new T.Mesh(pladeGeo, m.lejeSnit);
    svingplade.position.x = mm(-6);
    sving.add(svingplade);
    const vugge = new T.Mesh(new T.CylinderGeometry(mm(BLOK.r + 8), mm(BLOK.r + 8), mm(70), 48, 1, false, Math.PI / 2, Math.PI), m.bronze);
    vugge.rotation.x = Math.PI / 2;
    vugge.scale.set(0.35, 1, 1);
    vugge.position.x = mm(-14);
    vugge.userData.åben = true;
    sving.add(vugge);
    sving.rotation.z = -VINKEL;
    gruppe.add(sving);
    const stille = new T.Group();
    const sp = new T.Mesh(new T.CylinderGeometry(mm(9), mm(9), mm(36), 20), m.staalSnit);
    sp.rotation.z = Math.PI / 2;
    sp.position.set(mm(SVING_X + 22), mm(BLOK.r + 2), 0);
    const mp = new T.Mesh(new T.CylinderGeometry(mm(9), mm(9), mm(30), 20), m.staalSnit);
    mp.rotation.z = Math.PI / 2;
    mp.position.set(mm(SVING_X + 18), mm(-(BLOK.r + 2)), 0);
    stille.add(sp, mp);
    gruppe.add(stille);

    // Cylinderblok med stempelboringer (drejer om x) og ventilplade
    const blokForm = new T.Shape().absarc(0, 0, mm(BLOK.r), 0, 2 * Math.PI, false);
    blokForm.holes.push(new T.Path().absarc(0, 0, mm(14.5), 0, 2 * Math.PI, true));
    for (let i = 0; i < N; i++) {
      const v = (2 * Math.PI * i) / N;
      blokForm.holes.push(new T.Path().absarc(mm(DELE_R * Math.cos(v)), mm(DELE_R * Math.sin(v)), mm(STEMPEL_R + 0.3), 0, 2 * Math.PI, true));
    }
    const blokGeo = new T.ExtrudeGeometry(blokForm, { depth: mm(BLOK.x1 - BLOK.x0), bevelEnabled: false, curveSegments: 32 });
    blokGeo.rotateY(Math.PI / 2); // ekstrudering (z) → x; formens x → −z, y → y
    const blok = new T.Mesh(blokGeo, m.staalSnit);
    blok.position.x = mm(BLOK.x0);
    const blokGruppe = new T.Group();
    blokGruppe.add(blok);
    gruppe.add(blokGruppe);
    const ventilplade = dr([[15, VENTIL_X], [BLOK.r, VENTIL_X], [BLOK.r, PLADE_X], [15, PLADE_X]], m.bronze);
    a.add(ventilplade);
    // Stempler med glidesko og en holdeplade (følger svingpladen)
    const stempler: { s: THREE.Group; v: number }[] = [];
    const stempelGruppe = new T.Group();
    for (let i = 0; i < N; i++) {
      const s = new T.Group();
      const krop = new T.Mesh(new T.CylinderGeometry(mm(STEMPEL_R), mm(STEMPEL_R), mm(58), 20), m.staalSnit);
      krop.rotation.z = Math.PI / 2;
      krop.position.x = mm(29 + 4);
      const sko = new T.Mesh(new T.CylinderGeometry(mm(11), mm(11), mm(5), 20), m.bronze);
      sko.rotation.z = Math.PI / 2;
      sko.position.x = mm(2.5);
      s.add(krop, sko);
      stempelGruppe.add(s);
      stempler.push({ s, v: (2 * Math.PI * i) / N });
    }
    gruppe.add(stempelGruppe);
    const holdeplade = new T.Mesh(new T.TorusGeometry(mm(DELE_R), mm(3), 8, 48), m.staalSnit);
    holdeplade.rotation.y = Math.PI / 2;
    sving.add(holdeplade);
    holdeplade.position.x = mm(8);
    const oRing = oring(T, mm(PILOT / 2 - 6), mm(1.5), mm(-3), m.gummi, FOR);
    a.add(oRing);

    // Stemplernes stilling: glideskoen ligger på svingpladen, der står skråt, så stemplet går frem og tilbage
    const tanV = Math.tan(VINKEL);
    const stil = (vinkel: number) => {
      blokGruppe.rotation.x = vinkel;
      for (const { s, v } of stempler) {
        const φ = vinkel + v;
        const y = DELE_R * Math.cos(φ);
        const z = DELE_R * Math.sin(φ);
        s.position.set(mm(SVING_X + y * tanV + 1), mm(y), mm(z));
      }
    };
    stil(0);

    // Olien: ind gennem S forneden, gennem nyreåbningen ind i boringerne, ud gennem nyreåbningen foroven til B
    const ind: [number, number, number][][] = [[[X_PORT, -H_PORT - 50, 0], [X_PORT, -H_PORT + 10, 0], [X_PORT - 6, -DELE_R - 2, 0], [PLADE_X + 2, -DELE_R, 0], [BLOK.x1 - 10, -DELE_R, 0]]].map((k) => k.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]));
    const ud: [number, number, number][][] = [[[BLOK.x1 - 10, DELE_R, 0], [PLADE_X + 2, DELE_R, 0], [X_PORT - 6, DELE_R + 2, 0], [X_PORT, H_PORT - 10, 0], [X_PORT, H_PORT + 50, 0]]].map((k) => k.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]));
    const sSug = strømbånd(T, ind, { start: TRYKFARVER.lav, radius: mm(6), fart: 0.3, antal: 14, opacitet: 0.9 });
    const sTryk = strømbånd(T, ud, { start: TRYKFARVER.høj, radius: mm(5), fart: 0.3, antal: 14, opacitet: 0.9 });
    gruppe.add(sSug.gruppe, sTryk.gruppe);

    const OMEGA = 1.6;
    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        pp_hus: p(60, HUS_R),
        pp_aksel: p(-AKSEL_L + 8, AKSEL_D / 2),
        pp_portplade: p(L_I_ALT - 8, -H_PORT + 10),
        pp_regulator: p(X_REG, REG_TOP - 10, -40),
        pp_blok: p(BLOK.x0 + 30, -BLOK.r),
        pp_stempel: p(BLOK.x0 + 6, DELE_R + 10),
        pp_svingplade: p(SVING_X - 8, -BLOK.r),
        pp_ventilplade: p(VENTIL_X + 3, -BLOK.r + 4),
        pp_stille: p(SVING_X + 30, BLOK.r + 11),
        hydpumpe: p(X_PORT, H_PORT - 20),
        pp_slag: p(SVING_X + 2, 0),
      },
      lagObjekter: { tryk: [sSug.gruppe, sTryk.gruppe] },
      kamera: { position: [0.55, 0.25, 3.1], mål: [0.5, 0, 0] },
      opdater(t) {
        const v = (OMEGA * t) % (2 * Math.PI);
        lejeFor.drejBur(0.4 * OMEGA * t);
        lejeBag.drejBur(0.4 * OMEGA * t);
        stil(v);
        sSug.opdater(t);
        sTryk.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        S: { punkt: p(X_PORT, -H_PORT), retning: new T.Vector3(0, -1, 0), dn: 32 },
        B: { punkt: p(X_PORT, H_PORT), retning: new T.Vector3(0, 1, 0), dn: 20 },
      },
    };
  },
};

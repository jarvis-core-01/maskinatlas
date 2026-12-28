// Ovalhjulsmåler (fortrængningsmåler med to ovale tandhjul), FLOMEC OM025 i rustfrit stål med flanger, tegnet efter
// FLOMEC's datablad for OM-serien: længden mellem flangerne, dækslets diameter, højden til dækslet og til
// elektronikhuset, og pulserne pr. liter. Kobolds datablad for DON (bilag) giver princippet: to ovale tandhjul i et
// præcist målekammer og magneter i rotorerne, som en Hall-sensor eller en reed-kontakt tæller. Tandhjulenes størrelse,
// kammeret, huset og flangerne er antaget og står i kilde.antaget.
// Røret ligger langs x (strømmen mod +x), y er op; rotorernes aksler er lodrette. Huset og dækslet er skåret væk foran
// (z > 0), så tandhjulene ses; tandhjulene er hele.
import type * as THREE from 'three';
import { drej, elstrøm, materialer, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra FLOMEC's datablad (OM025S, flanger)
const A = 237; // længden mellem flangerne
const D_DÆK = 120; // dækslets diameter
const H_DÆK = 117; // fra bunden til dækslets top
const H_HUS = 165; // fra bunden til elektronikhusets top
// Antaget
const A_OV = 32; // tandhjulenes halve storakse
const B_OV = 18; // og halve lilleakse
const C = A_OV + B_OV; // afstanden mellem akslerne
const TÆNDER = 16;
const BREDDE = 40; // tandhjulenes højde
const Y_KAM = 42; // kammerets bund
const Y_RØR = Y_KAM + BREDDE / 2 + 1; // rørets akse i kammerets midte
const Y_TOP = 92; // husets top under dækslet
const FL = { D: 115, k: 85, huller: 4, d: 14, t: 16 }; // DN 25 PN 16
const R_BOR = 13;
const R_KAM = A_OV + 3.4; // kammerets cirkler
const X_SKÆR = Math.sqrt(R_KAM ** 2 - (C / 2) ** 2); // hvor cirklerne mødes midt i kammeret
const OMEGA = 1.1;

export const ovalhjulsmaaler: Komponent = {
  id: 'ovalhjulsmaaler',
  titel: 'Ovalhjulsmåler',
  beskrivelse: 'Fortrængningsmåler med to ovale tandhjul i et målekammer, skåret op. Væsken skubber tandhjulene rundt og fører ved hver omdrejning en fast mængde med sig i lommerne mellem hjulene og kammerets væg. Magneter i hjulene giver pulser, og antallet af pulser er et mål for volumenet.',
  fag: 'Centrifugalpumper',
  kilde: {
    titel: 'Oval Gear OM Series, medium capacity, data sheet',
    udgiver: 'FLOMEC (GPI), kopi hos Shopify',
    udgave: 'OM Series data sheet',
    url: 'https://cdn.shopify.com/s/files/1/0272/4669/0415/files/FLOMEC_OM_SERIES_MEDIUM_CAPACITY-OVAL_GEAR_METERS_DataSheet.pdf',
    model: 'OM025S med flanger (DN 25), med elektronikhus EB10 (GRN-hus)',
    maal: [
      'Længden mellem flangerne, dækslets diameter og højden til dækslet og til elektronikhuset (måltabellerne)',
      'Det største anbefalede tryktab og at det største flow skal sættes ned ved højere viskositet (specifikationerne)',
      'To ovale tandhjul i et målekammer med magneter, som en Hall-sensor eller reed-kontakt tæller (bilaget)',
    ],
    antaget: [
      'Tandhjulenes akser, antal tænder og højde, kammeret og afstanden mellem akslerne',
      'Husets form, flangerne efter EN 1092-1 for DN 25 PN 16, dækslets tykkelse og boltene',
      'Magneternes og sensorens plads og elektronikhusets form; at højderne i tabellen måles fra husets bund',
      'Tandhjulene drejer med lige stor vinkelhastighed i afspilningen; i virkeligheden svinger den lidt over en omdrejning',
    ],
    stykliste: 'Databladets tegning: hus med flanger, dæksel med bolte og elektronikhus; bilagets beskrivelse: to ovale tandhjul, målekammer, magneter og sensor',
    bilag: [
      {
        titel: 'Positive Displacement Oval Gear Flow Meter DON, data sheet',
        udgiver: 'Kobold Messring',
        udgave: 'DON data sheet',
        url: 'https://www.kobold.com/uploads/files/don-gb-flow.pdf',
        brugtTil: 'Måleprincippet: to ovale tandhjul i et målekammer, et fast volumen pr. omdrejning og magneter i rotorerne til pulsudgangen',
      },
    ],
  },
  dele: [
    { navn: 'Ovale tandhjul', label: 'ov_hjul' },
    { navn: 'Målekammer', label: 'ov_kammer' },
    { navn: 'Hus med flanger', label: 'ov_hus' },
    { navn: 'Dæksel', label: 'ov_daek' },
    { navn: 'Magneter', label: 'ov_magnet' },
    { navn: 'Sensor', label: 'ov_sensor' },
    { navn: 'Elektronikhus', label: 'ov_elektronik' },
  ],
  labels: [
    { id: 'ov_hjul', lag: 'dele', gruppe: 'Målekammer', navn: 'Ovale tandhjul', def: 'To ovale tandhjul griber i hinanden og drejer modsat. Tænderne holder dem i takt, så væsken ikke kan smutte forbi i midten.' },
    { id: 'ov_kammer', lag: 'dele', gruppe: 'Målekammer', navn: 'Målekammer', def: 'Et kammer af to cirkler med meget små tolerancer. Den lille spalte mellem hjulene og væggen bestemmer, hvor meget der lækker forbi.' },
    { id: 'ov_magnet', lag: 'dele', gruppe: 'Målekammer', navn: 'Magneter', def: 'Magneter i det ene hjul passerer sensoren i dækslet og giver en puls ved hver passage.' },
    { id: 'ov_hus', lag: 'dele', gruppe: 'Hus og elektronik', navn: 'Hus med flanger', def: 'Huset af rustfrit stål med flanger i begge ender. Måleren bør have et filter foran, fordi partikler kan blokere hjulene.' },
    { id: 'ov_daek', lag: 'dele', gruppe: 'Hus og elektronik', navn: 'Dæksel', def: 'Dækslet lukker kammeret foroven og bærer sensoren og elektronikhuset.' },
    { id: 'ov_sensor', lag: 'dele', gruppe: 'Hus og elektronik', navn: 'Sensor', def: 'En reed-kontakt eller Hall-sensor i dækslet. Den mærker magneterne gennem dækslet, så kammeret ikke skal gennembrydes.' },
    { id: 'ov_elektronik', lag: 'dele', gruppe: 'Hus og elektronik', navn: 'Elektronikhus', def: 'Huset tæller pulserne og viser volumen og flow eller sender et signal videre.' },
    { id: 'ov_q', lag: 'tryk', navn: 'Volumenstrøm', symbol: 'q_v', enhed: 'l/min', def: 'Den mængde væske, der går gennem måleren pr. tidsenhed. Væsken deler sig og føres rundt i lommerne langs kammerets væg på begge sider og samles ved udløbet.' },
    { id: 'ov_lomme', lag: 'tryk', navn: 'Lomme', symbol: 'V', enhed: 'ml', def: 'Mellem hjulet og væggen er en lukket lomme med et fast volumen, som føres fra indløbet til udløbet.' },
    { id: 'ov_dp', lag: 'tryk', navn: 'Tryktab', symbol: 'Δp', enhed: 'bar', def: 'Trykforskellen over måleren driver hjulene. Den vokser med flowet og viskositeten og bør holdes under cirka en bar.' },
    { id: 'ov_k', lag: 'effekt', navn: 'K-faktor', symbol: 'K', enhed: 'pulser/l', def: 'Antal pulser pr. liter. Den er næsten uafhængig af viskositeten i målerens område, fordi måleren fortrænger et fast volumen; ved meget tynde væsker giver lækagen forbi hjulene en større fejl.' },
    { id: 'ov_visk', lag: 'effekt', navn: 'Viskositet', symbol: 'ν', enhed: 'cSt', def: 'Tykke væsker lækker mindre forbi hjulene og måles derfor nøjagtigere, men det største flow skal sættes ned, fordi tryktabet vokser.' },
    { id: 'ov_puls', lag: 'strom', navn: 'Pulssignal', def: 'Sensoren sender en puls til elektronikken, hver gang en magnet passerer.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const hel = materialer(T);
    const mm = (x: number) => x / 40; // 1 enhed = 40 mm
    const gruppe = new T.Group();
    gruppe.position.y = -mm(H_HUS / 2);
    const A2 = A / 2;
    const LOD: Kile = [Math.PI / 2, (3 * Math.PI) / 2];
    const omX = (pkt: [number, number][], mat: THREE.Material) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.position.y = mm(Y_RØR);
      g.add(drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, { kile: LOD, segmenter: 64 }));
      gruppe.add(g);
    };
    // Lodret ekstrudering af en form i planet (x, z): formens y → −z, ekstruderingen → y (ingen spejling)
    const lodret = (form: THREE.Shape, y0: number, h: number, mat: THREE.Material, far: THREE.Object3D = gruppe) => {
      const geo = new T.ExtrudeGeometry(form, { depth: mm(h), bevelEnabled: false, curveSegments: 48 });
      geo.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(1, 0, 0), new T.Vector3(0, 0, -1), new T.Vector3(0, 1, 0)));
      const me = new T.Mesh(geo, mat);
      me.position.y = mm(y0);
      far.add(me);
      return me;
    };
    const P2 = (x: number, z: number) => new T.Vector2(mm(x), mm(-z));

    // ---- Huset: en blok med afrundede hjørner, kammeret som to cirkler fræset ind fra toppen, og rørstudse ----
    const HB = 64;
    const blok = new T.Shape();
    blok.moveTo(mm(-HB + 14), mm(-HB));
    blok.lineTo(mm(HB - 14), mm(-HB));
    blok.absarc(mm(HB - 14), mm(-HB + 14), mm(14), -Math.PI / 2, 0, false);
    blok.lineTo(mm(HB), mm(HB - 14));
    blok.absarc(mm(HB - 14), mm(HB - 14), mm(14), 0, Math.PI / 2, false);
    blok.lineTo(mm(-HB + 14), mm(HB));
    blok.absarc(mm(-HB + 14), mm(HB - 14), mm(14), Math.PI / 2, Math.PI, false);
    blok.lineTo(mm(-HB), mm(-HB + 14));
    blok.absarc(mm(-HB + 14), mm(-HB + 14), mm(14), Math.PI, 1.5 * Math.PI, false);
    // under kammeret: massiv bund
    lodret(blok, 0, Y_KAM, m.hus);
    // kammerets væg: blokken med to overlappende cirkler som hul (cirklerne er tegnet som én kontur)
    const kammer = (): THREE.Path => {
      const R = R_KAM;
      const p = new T.Path();
      const α = Math.acos(C / 2 / R); // hvor cirklerne skærer hinanden
      // øverste cirkel (z > 0) fra venstre skæring over toppen til højre skæring, så nederste cirkel tilbage
      const pts: THREE.Vector2[] = [];
      for (let i = 0; i <= 40; i++) {
        const v = 1.5 * Math.PI - α - (i / 40) * (2 * Math.PI - 2 * α); // fra venstre skæring hen over z > 0 til højre
        pts.push(P2(R * Math.cos(v), C / 2 + R * Math.sin(v)));
      }
      for (let i = 0; i <= 40; i++) {
        const v = Math.PI / 2 - α - (i / 40) * (2 * Math.PI - 2 * α); // fra højre skæring under z < 0 til venstre
        pts.push(P2(R * Math.cos(v), -C / 2 + R * Math.sin(v)));
      }
      p.setFromPoints(pts);
      return p;
    };
    const væg = blok.clone();
    væg.holes.push(kammer());
    lodret(væg, Y_KAM, Y_TOP - Y_KAM, m.hus);
    // Rørstudse med boring og flanger (skåret)
    for (const s of [-1, 1]) {
      const x0 = s * (HB - 4);
      const x1 = s * A2;
      const [a, b] = x0 < x1 ? [x0, x1] : [x1, x0];
      omX([[R_BOR, a], [24, a], [24, b], [R_BOR, b]], m.hus);
      const fl0 = s < 0 ? -A2 : A2 - FL.t;
      omX([[24, fl0], [FL.D / 2, fl0], [FL.D / 2, fl0 + FL.t], [24, fl0 + FL.t]], m.hus);
      for (let k = 0; k < FL.huller; k++) {
        const v = ((k + 0.5) * 2 * Math.PI) / FL.huller;
        if (Math.sin(v) > 0) continue;
        const hul = new T.Mesh(new T.CylinderGeometry(mm(FL.d / 2), mm(FL.d / 2), mm(FL.t + 0.4), 16), m.kappe);
        hul.rotation.z = Math.PI / 2;
        hul.position.set(mm(fl0 + FL.t / 2), mm(Y_RØR + (FL.k / 2) * Math.cos(v)), mm((FL.k / 2) * Math.sin(v)));
        gruppe.add(hul);
      }
      // kanalen fra studsen ind til kammeret (hul i væggen): en mørk boring
      const kanal = new T.Mesh(new T.CylinderGeometry(mm(R_BOR), mm(R_BOR), mm(HB - X_SKÆR + 2), 24), m.kappe);
      kanal.rotation.z = Math.PI / 2;
      kanal.position.set(mm(s * (X_SKÆR + (HB - X_SKÆR) / 2)), mm(Y_RØR), 0);
      gruppe.add(kanal);
    }
    // Dækslet med bolte og sensor (skåret), og elektronikhuset ovenpå (helt, i den bageste halvdel)
    const dæk = new T.Shape();
    dæk.absarc(0, 0, mm(D_DÆK / 2), 0, 2 * Math.PI, false);
    // dækslet og elektronikhuset er vist halvgennemsigtige, så tandhjulene kan ses ovenfra
    const glasDæk = (hel.hus as THREE.MeshStandardMaterial).clone();
    glasDæk.transparent = true;
    glasDæk.opacity = 0.22;
    glasDæk.depthWrite = false;
    const dækMesh = lodret(dæk, Y_TOP, H_DÆK - Y_TOP, glasDæk);
    dækMesh.userData.åben = true;
    for (const y of [Y_TOP, H_DÆK]) {
      const ring = new T.Mesh(new T.TorusGeometry(mm(D_DÆK / 2), mm(0.6), 6, 96), new T.MeshBasicMaterial({ color: 0xaab6c4, transparent: true, opacity: 0.7 }));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = mm(y);
      gruppe.add(ring);
    }
    for (let k = 0; k < 8; k++) {
      const v = ((k + 0.5) / 8) * 2 * Math.PI;
      if (Math.sin(v) > 0.05) continue;
      const bolt = new T.Mesh(new T.CylinderGeometry(mm(5), mm(5), mm(5), 6), hel.staal);
      bolt.position.set(mm(50 * Math.cos(v)), mm(H_DÆK + 2.5), mm(50 * Math.sin(v)));
      gruppe.add(bolt);
    }
    const Z_ROT2 = -C / 2;
    const sensorX = 18;
    const sensor = new T.Mesh(new T.CylinderGeometry(mm(5), mm(5), mm(H_DÆK - Y_TOP + 2), 16), hel.bronze);
    sensor.position.set(mm(sensorX), mm((Y_TOP + 4 + H_DÆK + 6) / 2), mm(Z_ROT2));
    gruppe.add(sensor);
    const elHus = new T.Group();
    elHus.position.set(0, mm(H_DÆK), -mm(46));
    gruppe.add(elHus);
    const husMat = (hel.plast as THREE.MeshStandardMaterial).clone();
    husMat.color.set(0x3a4552);
    husMat.transparent = true;
    husMat.opacity = 0.35;
    husMat.depthWrite = false;
    const kasse = new T.Mesh(new T.BoxGeometry(mm(96), mm(H_HUS - H_DÆK), mm(58)), husMat);
    // (elektronikhuset er mørkt plast)

    kasse.position.y = mm((H_HUS - H_DÆK) / 2);
    kasse.userData.åben = true;
    elHus.add(kasse);
    const skærm = new T.Mesh(new T.BoxGeometry(mm(56), mm(22), mm(1)), new T.MeshStandardMaterial({ color: 0x9fc7a4, roughness: 0.3 }));
    skærm.position.set(0, mm((H_HUS - H_DÆK) / 2 + 4), mm(29.5));
    elHus.add(skærm);

    // ---- De ovale tandhjul (hele), hvert med 24 tænder; det bageste har to magneter ----
    const hjulForm = () => {
      const N = 480;
      const pkt: [number, number][] = [];
      let s = 0;
      const ell = (t: number) => [A_OV * Math.cos(t), B_OV * Math.sin(t)] as const;
      const længder: number[] = [0];
      for (let i = 1; i <= N; i++) {
        const [x0, z0] = ell(((i - 1) / N) * 2 * Math.PI);
        const [x1, z1] = ell((i / N) * 2 * Math.PI);
        s += Math.hypot(x1 - x0, z1 - z0);
        længder.push(s);
      }
      for (let i = 0; i < N; i++) {
        const t = (i / N) * 2 * Math.PI;
        const [x, z] = ell(t);
        // normal på ellipsen
        const nx = B_OV * Math.cos(t);
        const nz = A_OV * Math.sin(t);
        const nl = Math.hypot(nx, nz);
        const tand = 2.2 * Math.cos((længder[i] / s) * TÆNDER * 2 * Math.PI);
        pkt.push([x + (tand * nx) / nl, z + (tand * nz) / nl]);
      }
      const form = new T.Shape(pkt.map(([x, z]) => P2(x, z)));
      form.holes.push(new T.Path().absarc(0, 0, mm(6), 0, 2 * Math.PI, true));
      return form;
    };
    const form = hjulForm();
    const rotMat = (hel.roterendeHel as THREE.MeshStandardMaterial).clone();
    const forMat = rotMat.clone();
    forMat.color.set(0xd0703f); // det forreste hjul en anelse mørkere end det bageste
    const hjul = [C / 2, -C / 2].map((z, i) => {
      const g = new T.Group();
      g.position.set(0, 0, mm(z));
      gruppe.add(g);
      lodret(form, Y_KAM + 1, BREDDE, i === 0 ? forMat : rotMat, g);
      const aksel = new T.Mesh(new T.CylinderGeometry(mm(6), mm(6), mm(Y_TOP - Y_KAM + 4), 20), hel.staal);
      aksel.position.y = mm((Y_TOP + Y_KAM) / 2);
      g.add(aksel);
      return g;
    });
    
    for (const xm of [-sensorX, sensorX]) {
      const mag = new T.Mesh(new T.CylinderGeometry(mm(4), mm(4), mm(3), 16), hel.magnet);
      mag.position.set(mm(xm), mm(Y_KAM + 1 + BREDDE - 1.4), 0);
      hjul[1].add(mag);

    }

    // ---- Strømmen (laget tryk): ind, delt rundt om begge hjul i lommerne langs væggen, og ud ----
    // i røret i rørets højde, i lommerne lige over hjulenes top langs kammerets væg, så de kan ses
    const P = (x: number, z: number, y = Y_RØR) => [mm(x), mm(y), mm(z)] as [number, number, number];
    const R_L = R_KAM - 1.7;
    const baner: [number, number, number][][] = [];
    for (const s of [1, -1]) {
      const b: [number, number, number][] = [P(-A2 - 60, 0, Y_RØR), P(-HB, 0, Y_RØR), P(-X_SKÆR - 4, s * 3)];
      for (let i = 1; i < 14; i++) {
        const v = Math.PI + (Math.PI / 2 - Math.acos(C / 2 / R_KAM)) - (i / 14) * (Math.PI + 2 * (Math.PI / 2 - Math.acos(C / 2 / R_KAM)));
        b.push(P(R_L * Math.cos(v), s * (C / 2 + R_L * Math.sin(v))));
      }
      b.push(P(X_SKÆR + 4, s * 3), P(HB, 0, Y_RØR), P(A2 + 60, 0, Y_RØR));
      baner.push(b);
    }
    const strøm = strømbånd(T, baner, { start: TRYKFARVER.høj, midt: TRYKFARVER.midt, slut: TRYKFARVER.lav, radius: mm(2.4), fart: 0.25, antal: 24, opacitet: 0.9 });
    gruppe.add(strøm.gruppe);
    // Pulssignalet (laget strom): fra sensoren op i elektronikhuset
    const puls = elstrøm(T, [[[mm(sensorX), mm(H_DÆK - 6), mm(Z_ROT2)], [mm(sensorX), mm(H_DÆK + 20), mm(Z_ROT2)], [mm(0), mm(H_DÆK + 26), mm(-46)]]], { radius: mm(1.2), fart: 0.3, afstand: mm(8) });
    gruppe.add(puls.gruppe);

    const v = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z)).add(gruppe.position);
    let θ = 0;
    let tForrige = 0;
    const sæt = (vinkel: number) => {
      hjul[0].rotation.y = vinkel; // forreste hjul
      hjul[1].rotation.y = -vinkel + Math.PI / 2; // bageste hjul drejer modsat, en kvart omgang forskudt
    };
    sæt(0.3);
    const xb = R_KAM * Math.cos(Math.PI - 0.7);
    const zb = -C / 2 - R_KAM * Math.sin(Math.PI - 0.7);
    return {
      gruppe,
      ankre: {
        ov_hjul: v(A_OV * Math.cos(0.3), Y_KAM + 1 + BREDDE, C / 2 - A_OV * Math.sin(0.3)),
        ov_kammer: v(xb, Y_TOP - 4, zb),
        ov_magnet: v(18 * Math.cos(Math.PI / 2 - 0.3), Y_KAM + 1 + BREDDE + 1.5, -C / 2 - 18 * Math.sin(Math.PI / 2 - 0.3)),
        ov_hus: v(-58, Y_TOP, -50),
        ov_daek: v(-40, H_DÆK, -20),
        ov_sensor: v(sensorX + 5, 105, Z_ROT2),
        ov_elektronik: v(30, H_HUS - 10, -17),
        ov_q: v(-A2 - 30, Y_RØR, 0),
        ov_lomme: v(0, Y_RØR, C / 2 + R_L),
        ov_dp: v(A2 - 40, Y_RØR, 0),
        ov_k: v(-30, H_HUS - 6, -17),
        ov_visk: v(-HB, Y_RØR, 4),
        ov_puls: v(sensorX, H_DÆK + 5, Z_ROT2),
      },
      lagObjekter: { tryk: [strøm.gruppe], strom: [puls.gruppe] },
      kamera: { position: [3.5, 7.2, 7.4], mål: [0, -0.4, 0] },
      opdater(t) {
        θ += OMEGA * Math.max(0, Math.min(0.1, t - tForrige));
        tForrige = t;
        sæt(0.3 + θ);
        strøm.opdater(t);
        puls.opdater(t, Math.cos(2 * (0.3 + θ)));
      },
      enhedPrMm: mm(1),
    };
  },
};

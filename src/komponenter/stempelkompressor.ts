// Stempelkompressor (totrins V-kompressor til startluft) Sperre HL2/77A, tegnet efter Sperre's produktside med de
// tekniske data: to cylindre i et V på halvfems grader, cylinderdiametre for lav- og højtrykstrinnet, slaglængde,
// omdrejningstal, ventiltyper, luftkøling og stænksmøring. Ydermålene, krumtaphuset, plejlstængerne, cylinderhovederne,
// mellemkøleren og svinghjulet står ikke på siden og er antaget; det står i kilde.antaget.
// Krumtapakslen ligger langs z i x = 0, y = 0; lavtrykscylinderen hælder mod venstre og højtrykscylinderen mod højre.
// Forsiden (z > 0) er skåret væk gennem cylindrenes akser. Krumtapakslen, plejlstængerne og stemplerne bevæger sig.
import type * as THREE from 'three';
import { drej, materialer, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra Sperre's tekniske data (HL2/77A). Mål i mm.
const D_LP = 77; // lavtrykscylinderens diameter
const D_HP = 50; // højtrykscylinderens diameter
const SLAG = 80; // slaglængde
const V = Math.PI / 2; // vinklen mellem cylindrene

// Antaget
const R_K = SLAG / 2; // krumtapradius
const L_PL = 140; // plejlstangens længde
const S_PLADE = R_K + L_PL + 26; // afstand fra akslen til ventilpladen
const HUS = { x: 115, y0: -135, y1: 55, z: 95 };

export const stempelkompressor: Komponent = {
  id: 'stempelkompressor',
  titel: 'Stempelkompressor',
  beskrivelse: 'Totrins stempelkompressor med cylindrene i et V, skåret op gennem cylindrene: lavtrykstrinnet suger luften ind og presser den op til et mellemtryk, mellemkøleren køler den, og højtrykstrinnet presser den op til sluttrykket – som startluftkompressorerne om bord.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'Sperre Classic HL2/77A (product page, technical data)',
    udgiver: 'Sperre',
    udgave: 'produktside, set december 2026',
    url: 'https://sperre.com/products/models/hl2-77a',
    model: 'HL2/77A, elektrisk drevet, luftkølet',
    maal: [
      'Lav- og højtrykscylinderens diameter og slaglængden',
      'Antallet af cylindre og trin og vinklen mellem cylindrene',
    ],
    antaget: [
      'Krumtaphuset, plejlstængernes længde, stemplerne, cylinderhovederne, ventilerne, mellemkøleren og svinghjulet med blæseren er tegnet uden mål',
      'Begge cylindre er tegnet i samme plan; i kompressoren sidder de forskudt langs akslen, fordi plejlstængerne sidder ved siden af hinanden på krumtappen',
    ],
    stykliste: 'Produktsidens beskrivelse (to cylindre i V, to trin, lamelventil i lavtrykstrinnet, koncentrisk pladeventil i højtrykstrinnet, luftkølede cylindre og kølere, stænksmøring)',
  },
  dele: [
    { navn: 'Krumtaphus', label: 'st_hus' },
    { navn: 'Krumtapaksel', label: 'st_krumtap' },
    { navn: 'Plejlstænger', label: 'st_plejl' },
    { navn: 'Lavtrykscylinder med stempel', label: 'st_lp' },
    { navn: 'Højtrykscylinder med stempel', label: 'st_hp' },
    { navn: 'Ventiler', label: 'st_ventil' },
    { navn: 'Mellemkøler', label: 'st_koeler' },
    { navn: 'Svinghjul med blæser', label: 'st_svinghjul' },
  ],
  labels: [
    { id: 'st_hus', lag: 'dele', gruppe: 'Kompressor', navn: 'Krumtaphus', def: 'Huset bærer krumtapakslen og cylindrene. I bunden står olien; krumtappen slynger den rundt, så lejer og cylindervægge bliver smurt. Olieniveauet skal tjekkes dagligt.' },
    { id: 'st_krumtap', lag: 'dele', gruppe: 'Kompressor', navn: 'Krumtapaksel', def: 'Akslen drives af elmotoren gennem en kobling. Begge plejlstænger sidder på den samme krumtap, så de to stempler arbejder forskudt med en kvart omgang.' },
    { id: 'st_plejl', lag: 'dele', gruppe: 'Kompressor', navn: 'Plejlstænger', def: 'Plejlstængerne omsætter krumtappens drejning til stemplernes frem- og tilbagegående bevægelse.' },
    { id: 'st_lp', lag: 'dele', gruppe: 'Kompressor', navn: 'Lavtrykstrin', def: 'Den store cylinder suger luften ind ved atmosfæretryk og presser den op til et mellemtryk. Den skal være stor, fordi luften fylder meget, før den er presset sammen.' },
    { id: 'st_hp', lag: 'dele', gruppe: 'Kompressor', navn: 'Højtrykstrin', def: 'Den lille cylinder presser luften fra mellemtrykket op til sluttrykket. Luften fylder mindre nu, så cylinderen kan være mindre.' },
    { id: 'st_ventil', lag: 'dele', gruppe: 'Kompressor', navn: 'Ventiler', def: 'Ventilerne i cylinderhovedet åbner af sig selv: sugeventilen, når trykket i cylinderen er under sugetrykket, og trykventilen, når det er over trykket i ledningen. Utætte ventiler giver varm luft og lav ydelse.' },
    { id: 'st_koeler', lag: 'dele', gruppe: 'Kompressor', navn: 'Mellemkøler', def: 'Luften køles mellem trinene. Kold luft fylder mindre, så højtrykstrinnet skal bruge mindre arbejde, og sluttemperaturen bliver lavere. Vand, der kondenserer i køleren, skal drænes.' },
    { id: 'st_svinghjul', lag: 'dele', gruppe: 'Kompressor', navn: 'Svinghjul med blæser', def: 'Svinghjulet udjævner momentet, og skovlene på det blæser køleluft hen over cylindrenes ribber og kølerne.' },
    { id: 'trykforhold', lag: 'tryk', begreb: 'trykforhold' },
    { id: 'normalliter', lag: 'tryk', begreb: 'normalliter' },
    { id: 'st_skadelig', lag: 'tryk', navn: 'Skadeligt rum', def: 'Den lille luftmængde, der bliver tilbage mellem stemplet og ventilpladen i toppen af slaget. Den udvider sig igen, før sugeventilen kan åbne, og gør ydelsen mindre. Jo højere trykforhold, jo mere betyder det.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 300; // 1 enhed = 300 mm
    const FOR: Kile = [Math.PI, 2 * Math.PI]; // drejede dele med aksen i x–y-planet (lokal z → aksen): fjerner z > 0
    const gruppe = new T.Group();

    // Krumtaphuset: en kasse med et hulrum (skåret forfra) og olie i bunden
    const ydre = new T.Shape();
    const { x: hx, y0, y1, z: hz } = HUS;
    ydre.moveTo(mm(-hx + 20), mm(y0));
    ydre.lineTo(mm(hx - 20), mm(y0));
    ydre.quadraticCurveTo(mm(hx), mm(y0), mm(hx), mm(y0 + 20));
    ydre.lineTo(mm(hx), mm(y1 - 30));
    ydre.lineTo(mm(40), mm(y1 + 40));
    ydre.lineTo(mm(-40), mm(y1 + 40));
    ydre.lineTo(mm(-hx), mm(y1 - 30));
    ydre.lineTo(mm(-hx), mm(y0 + 20));
    ydre.quadraticCurveTo(mm(-hx), mm(y0), mm(-hx + 20), mm(y0));
    const indre = new T.Path();
    indre.moveTo(mm(-hx + 14), mm(y0 + 14));
    indre.lineTo(mm(-hx + 14), mm(y1 - 34));
    indre.lineTo(mm(-34), mm(y1 + 26));
    indre.lineTo(mm(34), mm(y1 + 26));
    indre.lineTo(mm(hx - 14), mm(y1 - 34));
    indre.lineTo(mm(hx - 14), mm(y0 + 14));
    indre.closePath();
    ydre.holes.push(indre);
    const hus = new T.Mesh(new T.ExtrudeGeometry(ydre, { depth: mm(2 * hz), bevelEnabled: false }), m.hus);
    hus.position.z = mm(-hz);
    const endeplade = new T.Mesh(new T.ExtrudeGeometry(new T.Shape(ydre.getPoints(24)), { depth: mm(12), bevelEnabled: false }), m.hus);
    endeplade.position.z = mm(-hz - 12);
    const olie = new T.Mesh(new T.BoxGeometry(mm(2 * hx - 30), mm(40), mm(hz - 14)), new T.MeshStandardMaterial({ color: 0xb5862b, transparent: true, opacity: 0.5, depthWrite: false }));
    olie.position.set(0, mm(y0 + 14 + 20), mm(-(hz - 14) / 2));
    gruppe.add(hus, endeplade, olie);

    // Cylindrene: hver i en gruppe drejet om z, så cylinderens akse er gruppens y
    const cylindre: { g: THREE.Group; α: number; r: number; stempel: THREE.Object3D }[] = [];
    const cylinder = (α: number, d: number, finner: number) => {
      const g = new T.Group();
      g.rotation.z = α;
      const lod = new T.Group();
      lod.rotation.x = -Math.PI / 2; // lokal z → gruppens y (cylinderens akse)
      g.add(lod);
      const dr = (pkt: [number, number][], mat: THREE.Material) => lod.add(drej(T, pkt.map(([r, s]) => [mm(r), mm(s)] as [number, number]), mat, { kile: FOR }));
      const r = d / 2;
      // Foring med ribber
      dr([[r, 80], [r + 6, 80], [r + 6, S_PLADE], [r, S_PLADE]], m.hus);
      for (let s = 110; s < S_PLADE - 8; s += 11) dr([[r + 6, s], [r + finner, s], [r + finner, s + 3], [r + 6, s + 3]], m.hus);
      // Ventilplade og hoved med et suge- og et trykkammer
      dr([[0.01, S_PLADE], [r + 10, S_PLADE], [r + 10, S_PLADE + 8], [0.01, S_PLADE + 8]], m.staalSnit);
      dr([[r * 0.5, S_PLADE + 8], [r + 12, S_PLADE + 8], [r + 12, S_PLADE + 48], [0.01, S_PLADE + 48], [0.01, S_PLADE + 38], [r * 0.5 - 4, S_PLADE + 38], [r * 0.5 - 4, S_PLADE + 18], [r * 0.5, S_PLADE + 18]], m.hus);
      dr([[r * 0.5 - 4, S_PLADE + 8], [r * 0.5, S_PLADE + 8], [r * 0.5, S_PLADE + 18], [r * 0.5 - 4, S_PLADE + 18]], m.hus);
      // Lameller (lavtryk) eller pladeventilens ringe (højtryk) som tynde plader på ventilpladen
      dr([[r * 0.2, S_PLADE + 8], [r * 0.45, S_PLADE + 8], [r * 0.45, S_PLADE + 9.5], [r * 0.2, S_PLADE + 9.5]], m.fjeder);
      dr([[r * 0.6, S_PLADE - 1.5], [r * 0.9, S_PLADE - 1.5], [r * 0.9, S_PLADE], [r * 0.6, S_PLADE]], m.fjeder);
      // Stemplet (bevæger sig, skåret af snitplanet) med ringe
      const stempel = new T.Group();
      stempel.add(drej(T, ([[0.01, -25], [r - 0.3, -25], [r - 0.3, 25], [0.01, 25]] as [number, number][]).map(([rr, s]) => [mm(rr), mm(s)] as [number, number]), m.roterende));
      for (const s of [14, 19]) stempel.add(drej(T, ([[r - 2.5, s - 1], [r, s - 1], [r, s + 1], [r - 2.5, s + 1]] as [number, number][]).map(([rr, ss]) => [mm(rr), mm(ss)] as [number, number]), m.staalSnit));
      const st = new T.Group();
      st.rotation.x = -Math.PI / 2;
      st.add(stempel);
      g.add(st);
      gruppe.add(g);
      cylindre.push({ g, α, r, stempel: st });
      return g;
    };
    cylinder(V / 2, D_LP, 22);
    cylinder(-V / 2, D_HP, 16);

    // Krumtapakslen: hovedtap, to krumtapvanger og krumtappen (drejer)
    const aksel = new T.Group();
    const tap = new T.Mesh(new T.CylinderGeometry(mm(18), mm(18), mm(2 * hz + 80), 32), m.staalSnit);
    tap.rotation.x = Math.PI / 2;
    tap.position.z = mm(-40);
    aksel.add(tap);
    for (const z of [-26, 26]) {
      const vange = new T.Mesh(new T.BoxGeometry(mm(70), mm(110), mm(12)), m.staalSnit);
      vange.position.set(0, mm(5), mm(z));
      aksel.add(vange);
    }
    const krumtap = new T.Mesh(new T.CylinderGeometry(mm(16), mm(16), mm(42), 24), m.staalSnit);
    krumtap.rotation.x = Math.PI / 2;
    krumtap.position.y = mm(R_K);
    aksel.add(krumtap);
    // Svinghjul med blæserskovle bag huset
    const svinghjul = new T.Group();
    svinghjul.position.z = mm(-hz - 60);
    const skive = new T.Mesh(new T.CylinderGeometry(mm(150), mm(150), mm(16), 48), m.staal);
    skive.rotation.x = Math.PI / 2;
    svinghjul.add(skive);
    for (let i = 0; i < 10; i++) {
      const v = (i / 10) * 2 * Math.PI;
      const sk = new T.Mesh(new T.BoxGeometry(mm(6), mm(90), mm(30)), m.plast);
      sk.position.set(mm(100 * Math.cos(v)), mm(100 * Math.sin(v)), mm(20));
      sk.rotation.z = v + Math.PI / 2;
      svinghjul.add(sk);
    }
    aksel.add(svinghjul);
    gruppe.add(aksel);
    // Plejlstænger (bevæger sig)
    const plejl = cylindre.map(() => {
      const p = new T.Mesh(new T.BoxGeometry(mm(22), mm(L_PL), mm(16)), m.staalSnit);
      gruppe.add(p);
      return p;
    });

    // Mellemkøleren: et rør fra lavtrykshovedet bag om til højtrykshovedet, og tryk- og sugestudse
    const u = (α: number, s: number, z = 0) => new T.Vector3(mm(-Math.sin(α) * s), mm(Math.cos(α) * s), mm(z));
    // Et punkt på cylindervæggen: d ud fra aksen, vinkelret på den
    const væg = (α: number, s: number, d: number) => u(α, s).add(new T.Vector3(mm(Math.cos(α) * d), mm(Math.sin(α) * d), 0));
    const sTop = S_PLADE + 48;
    const køler = new T.CatmullRomCurve3([u(V / 2, sTop - 10, -30), u(V / 2, sTop + 40, -60), new T.Vector3(0, mm(sTop + 60), mm(-80)), u(-V / 2, sTop + 40, -60), u(-V / 2, sTop - 10, -30)]);
    gruppe.add(new T.Mesh(new T.TubeGeometry(køler, 64, mm(11), 12, false), m.staal));
    for (let i = 1; i < 12; i++) {
      const pkt = køler.getPointAt(i / 12);
      const tang = køler.getTangentAt(i / 12);
      const ribbe = new T.Mesh(new T.CylinderGeometry(mm(20), mm(20), mm(2), 24), m.hus);
      ribbe.position.copy(pkt);
      ribbe.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), tang);
      gruppe.add(ribbe);
    }

    // Luften: ind i lavtrykshovedet, ned i cylinderen og op igen, gennem køleren og højtrykstrinnet og ud
    const P = (v: THREE.Vector3[]) => v.map((p) => p.toArray() as [number, number, number]);
    const luft = strømbånd(T, [P([
      u(V / 2, sTop + 70, -10), u(V / 2, S_PLADE + 30, -10), u(V / 2, S_PLADE - 20, -12), u(V / 2, S_PLADE + 30, -25), u(V / 2, sTop - 10, -30),
      ...køler.getPoints(10).slice(1, -1),
      u(-V / 2, sTop - 10, -30), u(-V / 2, S_PLADE - 15, -12), u(-V / 2, S_PLADE + 30, -8), new T.Vector3(mm(260), mm(150), mm(-8)),
    ])], { start: TRYKFARVER.lav, midt: TRYKFARVER.midt, slut: TRYKFARVER.høj, radius: mm(7), fart: 0.3, antal: 20, opacitet: 0.9 });
    gruppe.add(luft.gruppe);

    const stil = (θ: number) => {
      aksel.rotation.z = θ;
      const pin = new T.Vector3(-R_K * Math.sin(θ), R_K * Math.cos(θ), 0);
      cylindre.forEach((c, i) => {
        const φ = θ - c.α;
        const s = R_K * Math.cos(φ) + Math.sqrt(L_PL ** 2 - (R_K * Math.sin(φ)) ** 2);
        c.stempel.position.y = mm(s);
        const top = new T.Vector3(-Math.sin(c.α) * s, Math.cos(c.α) * s, 0);
        const midt = pin.clone().add(top).multiplyScalar(0.5);
        const p = plejl[i];
        p.position.set(mm(midt.x), mm(midt.y), 0);
        p.rotation.z = Math.atan2(-(top.x - pin.x), top.y - pin.y);
      });
    };
    stil(0.6);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        st_hus: p(-hx + 7, -60),
        st_krumtap: p(0, -18, -60),
        st_plejl: p(0, 70),
        st_lp: væg(V / 2, 160, -(D_LP / 2 + 3)),
        st_hp: væg(-V / 2, 160, D_HP / 2 + 3),
        st_ventil: u(V / 2, S_PLADE + 4),
        st_koeler: new T.Vector3(0, mm(sTop + 71), mm(-80)),
        st_svinghjul: p(-150, 0, -hz - 60),
        trykforhold: u(-V / 2, sTop + 10, -20),
        normalliter: u(V / 2, sTop + 60, -10),
        st_skadelig: u(-V / 2, S_PLADE - 3),
      },
      lagObjekter: { tryk: [luft.gruppe] },
      kamera: { position: [0.45, 0.75, 2.7], mål: [0, 0.3, 0] },
      opdater(t) {
        stil(0.6 + t * 2.5);
        luft.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: u(V / 2, sTop + 20), retning: new T.Vector3(-Math.SQRT1_2, Math.SQRT1_2, 0), dn: 25 },
        ud: { punkt: væg(-V / 2, S_PLADE + 30, D_HP / 2 + 12), retning: new T.Vector3(1, 0, 0), dn: 15 },
      },
    };
  },
};

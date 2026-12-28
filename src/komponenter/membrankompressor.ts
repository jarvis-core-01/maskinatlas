// Membrankompressor (metalmembran, hydraulisk drevet), tegnet efter Sundynes data for PPI Series 2000 (slaglængde,
// største stempeldiameter, krumtapakslens og krumtappens diameter, lejetyperne og omdrejningstallet) og efter kapitlet
// om metalmembrankompressorer i Bloch, A Practical Guide to Compressor Technology (skrevet af PPI): membrangruppen med tre
// membraner, hulrummene i proces- og hydraulikpladen, støttehovederne, de fjederbelastede kontraventiler,
// injektionspumpen på krumtapakslens forlængelse, trykbegrænseren og lækageboringen. Membranens diameter, hulrummets
// dybde og alle andre mål er antaget; hulrummets dybde er vist tre gange større, så det kan ses.
// y er op, krumtapakslen ligger langs z (mod beskueren), og forsiden (z > 0) er skåret væk.
import type * as THREE from 'three';
import { drej, materialer, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra Sundyne (PPI Series 2000)
const SLAG = 64; // slaglængde
const D_AKSEL = 38; // krumtapakslen
const D_TAP = 25; // krumtappen
// Antaget
const R = 32; // krumtapradius (halvdelen af slaget)
const L_STANG = 150;
const R_STEMPEL = 30;
const R_MEMBRAN = 170; // hulrummets radius
const H_HULRUM = 4.5; // hulrummets dybde
const FORSTØR = 3; // hulrummets dybde vises tre gange større
const R_HOVED = 240;
const Y_DELE = 270; // delefladen mellem hovederne
const Y_HOVED_UND = 205;
const Y_HOVED_OP = 360;
const OMEGA = 1.6;

const profil = (r: number) => (r >= R_MEMBRAN ? 0 : H_HULRUM * FORSTØR * (1 - (r / R_MEMBRAN) ** 2) ** 2);

export const membrankompressor: Komponent = {
  id: 'membrankompressor',
  titel: 'Membrankompressor',
  beskrivelse: 'Stempelkompressor, hvor gassen aldrig rører stemplet, skåret op. Et hydraulikstempel pumper olie op under en gruppe af tre tynde metalmembraner, som bøjer op i et hulrum i hovedet og komprimerer gassen. Gassen forurenes ikke, og lækagen er næsten nul, så kompressoren bruges til rene, giftige og meget højtryks gasser, fx brint til tankstationer.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'The PPI Series 2000 Diaphragm Compressors',
    udgiver: 'Sundyne (PPI Pressure Products Industries)',
    udgave: 'Produktside, 2026',
    url: 'https://www.sundyne.com/products/ppi-products-industries/marelli-vs1-2-2-2-2/',
    model: 'PPI Series 2000 (2L), et trin',
    maal: [
      'Slaglængden, krumtapakslens og krumtappens diameter og omdrejningstallet (Sundynes tabel)',
      'Lejerne: koniske rullelejer i rammen, glideleje ved krumtappen og nåleleje ved stempelbolten (Sundynes tabel)',
      'Membrangruppen med tre membraner og riller til lækageboringen, hulrummene som spejlbilleder, støttehovederne, kontraventilerne, injektionspumpen og trykbegrænseren (bilaget)',
    ],
    antaget: [
      'Membranens og hulrummets diameter, hulrummets dybde og form; dybden er vist tre gange større',
      'Stemplets diameter under Sundynes største, plejlstangens længde, rammen, cylinderen og hovedlejernes huse',
      'Hovedernes størrelse, boltene, olieboringerne under membranen og ventilernes plads og form',
      'Injektionspumpens, trykbegrænserens og lækageboringens plads og form',
    ],
    stykliste: 'Bilagets beskrivelse af hovedet og drivværket: membrangruppe, proces- og hydraulikhulrumsplade, støttehoveder, kontraventiler, hydraulikstempel, injektionspumpe og trykbegrænser',
    bilag: [
      {
        titel: 'A Practical Guide to Compressor Technology, 2nd ed., kapitel 6: Metal Diaphragm Compressors (udarbejdet af PPI)',
        udgiver: 'H. P. Bloch (Wiley)',
        udgave: '2006',
        url: 'https://doi.org/10.1002/0471929786',
        brugtTil: 'Begreberne og opbygningen af hovedet og hydrauliksystemet, gas- og oliecyklussen og lækageovervågningen',
      },
      {
        titel: 'Thermodynamics and dynamic investigation of ultra-high-pressure diaphragm compressor for hydrogen refueling station',
        udgiver: 'Frontiers in Energy Research',
        udgave: 'Data Report, marts 2024, doi 10.3389/fenrg.2024.1365558',
        url: 'https://www.frontiersin.org/journals/energy-research/articles/10.3389/fenrg.2024.1365558/pdf',
        brugtTil: 'Membrankompressoren som kompressor til brinttankstationer',
      },
    ],
  },
  dele: [
    { navn: 'Membrangruppe', label: 'mk_membran' },
    { navn: 'Hulrum', label: 'mk_hulrum' },
    { navn: 'Kontraventiler', label: 'mk_ventil' },
    { navn: 'Proces- og hydraulikhoved', label: 'mk_hoved' },
    { navn: 'Hydraulikstempel', label: 'mk_stempel' },
    { navn: 'Krumtapaksel og plejlstang', label: 'mk_krumtap' },
    { navn: 'Injektionspumpe', label: 'mk_injektion' },
    { navn: 'Trykbegrænser', label: 'mk_begraenser' },
  ],
  labels: [
    { id: 'mk_membran', lag: 'dele', gruppe: 'Hoved', navn: 'Membrangruppe', def: 'Tre tynde metalmembraner ligger oven på hinanden mellem gassen og olien. Revner én af dem, siver trykket ud i rillerne i den midterste og videre til en lækageboring, så fejlen opdages, før gas og olie bliver blandet.' },
    { id: 'mk_hulrum', lag: 'dele', gruppe: 'Hoved', navn: 'Hulrum', def: 'Et lavt, skålformet rum på hver side af membranen, med gas på den ene side og olie på den anden. Formen støtter membranen, når den ligger helt ude, så den ikke bliver bøjet for skarpt, og dybden afgør, hvor meget gas der flyttes pr. slag. Dybden er vist tre gange større.' },
    { id: 'mk_ventil', lag: 'dele', gruppe: 'Hoved', navn: 'Kontraventiler', def: 'Sugeventilen lukker gas ind, når trykket i hulrummet falder under trykket i sugeledningen. Trykventilen lukker den ud, når trykket kommer over trykledningens. En fjeder lukker dem igen.' },
    { id: 'mk_hoved', lag: 'dele', gruppe: 'Hoved', navn: 'Proces- og hydraulikhoved', def: 'Gassen bliver varm, når den trykkes sammen, og derfor er der kanaler til kølevand i procespladen. Boltene klemmer de to hoveder sammen om membranerne. Gassen har kun faste samlinger omkring sig, med O-ringe eller metal mod metal, og ingen stempelringe eller akseltætning, så næsten intet slipper ud.' },
    { id: 'mk_stempel', lag: 'dele', gruppe: 'Drivværk', navn: 'Hydraulikstempel', def: 'Stemplet pumper olie op under membranen og trækker den tilbage. Det rører aldrig gassen.' },
    { id: 'mk_krumtap', lag: 'dele', gruppe: 'Drivværk', navn: 'Krumtapaksel og plejlstang', def: 'Krumtapakslen løber i koniske rullelejer. Plejlstangen har glideleje ved krumtappen og nåleleje ved stempelbolten.' },
    { id: 'mk_injektion', lag: 'dele', gruppe: 'Drivværk', navn: 'Injektionspumpe', def: 'Lidt olie siver altid forbi stemplet. En lille pumpe, der drives af krumtapakslen, fylder efter ved hvert slag, og med vilje lidt for meget, så membranen når helt op i hulrummet.' },
    { id: 'mk_begraenser', lag: 'dele', gruppe: 'Drivværk', navn: 'Trykbegrænser', def: 'En ventil, der lukker den overskydende olie ud igen i slutningen af hvert slag. Den åbner altså hele tiden under normal drift, modsat en sikkerhedsventil, som kun åbner ved en fejl.' },
    { id: 'mk_sug', lag: 'tryk', navn: 'Sugning', symbol: 'p_s', enhed: 'bar', def: 'Gassen strømmer ind gennem sugeventilen, mens membranen trækkes ned mod hydraulikpladen.' },
    { id: 'mk_tryk', lag: 'tryk', navn: 'Trykning', symbol: 'p_d', enhed: 'bar', def: 'Når membranen presses op i proceshulrummet, komprimeres gassen og skubbes ud gennem trykventilen.' },
    { id: 'mk_olie', lag: 'tryk', navn: 'Hydraulikolie', def: 'Olien fører stemplets bevægelse op under membranen og presser den op i proceshulrummet; når stemplet går ned, følger membranen med tilbage.' },
    { id: 'mk_v', lag: 'effekt', navn: 'Slagvolumen', symbol: 'V_s', enhed: 'cm³', def: 'Det volumen, membranerne flytter i ét slag, fra de ligger helt nede mod oliesiden, til de ligger helt oppe mod gassiden. Stemplet flytter lidt mere olie end det, og resten går ud gennem trykbegrænseren.' },
    { id: 'mk_n', lag: 'effekt', navn: 'Omdrejningstal', symbol: 'n', enhed: 'o/min', def: 'Membrankompressorer kører langsomt, typisk nogle hundrede omdrejninger i minuttet.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const hel = materialer(T);
    const mm = (x: number) => x / 80; // 1 enhed = 80 mm
    const gruppe = new T.Group();
    gruppe.position.y = -mm(140);
    const SNIT_Y: Kile = [Math.PI, 2 * Math.PI]; // fjerner z > 0 for dele, der er drejet om y
    const omY = (pkt: [number, number][], mat: THREE.Material, far: THREE.Object3D = gruppe, kile: Kile | null = SNIT_Y, seg = 72) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.add(drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: kile ?? undefined, segmenter: seg }));
      far.add(g);
      return g;
    };
    const kasse = (b: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(b), mm(h), mm(d)), mat);
      me.position.set(mm(x), mm(y), mm(z));
      far.add(me);
      return me;
    };
    const cylZ = (r: number, z0: number, z1: number, x: number, y: number, mat: THREE.Material, far: THREE.Object3D = gruppe, seg = 32) => {
      const me = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), mm(z1 - z0), seg), mat);
      me.rotation.x = Math.PI / 2;
      me.position.set(mm(x), mm(y), mm((z0 + z1) / 2));
      far.add(me);
      return me;
    };

    // ---- Rammen (krumtaphuset) af plader med cylinderblok, skåret foran ----
    kasse(300, 16, 220, 0, -92, 0, m.hus); // bund
    for (const s of [-1, 1]) kasse(16, 166, 220, s * 142, -1, 0, m.hus); // sider
    kasse(300, 190, 14, 0, -5, -117, m.hus); // bagvæg
    // låget med hul for plejlstangen og stemplet
    const låg = new T.Shape();
    låg.moveTo(-mm(150), -mm(110));
    låg.lineTo(mm(150), -mm(110));
    låg.lineTo(mm(150), mm(110));
    låg.lineTo(-mm(150), mm(110));
    låg.holes.push(new T.Path().absarc(0, 0, mm(R_STEMPEL + 2), 0, 2 * Math.PI, true));
    const lågGeo = new T.ExtrudeGeometry(låg, { depth: mm(16), bevelEnabled: false, curveSegments: 32 });
    lågGeo.rotateX(-Math.PI / 2); // formens y → −z, ekstruderingen → y
    const lågMesh = new T.Mesh(lågGeo, m.hus);
    lågMesh.position.y = mm(74);
    gruppe.add(lågMesh);
    // Cylinderblokken op til hydraulikhovedet
    omY([[R_STEMPEL, 74], [62, 74], [62, 180], [80, Y_HOVED_UND], [R_STEMPEL, Y_HOVED_UND]], m.hus);
    // Hovedlejer (koniske rullelejer) i rammens bagvæg og et dæksel foran (fjernet af snittet)
    for (const z of [-117]) {
      cylZ(44, z - 9, z + 9, 0, 0, m.hus);
    }

    // ---- Krumtapakslen (drejer om z), plejlstangen og hydraulikstemplet ----
    const aksel = new T.Group();
    gruppe.add(aksel);
    const stål = m.staalSnit;
    cylZ(D_AKSEL / 2, -175, -30, 0, 0, stål, aksel);
    cylZ(D_AKSEL / 2, 30, 90, 0, 0, stål, aksel);
    for (const s of [-1, 1]) {
      // krumtapvangerne med kontravægt
      const vange = new T.Shape();
      vange.absarc(0, mm(R), mm(22), 0, Math.PI, false);
      vange.absarc(0, -mm(18), mm(58), Math.PI + 0.35, 2 * Math.PI - 0.35, false);
      const vg = new T.Mesh(new T.ExtrudeGeometry(vange, { depth: mm(14), bevelEnabled: false, curveSegments: 20 }), m.roterende);
      vg.position.z = mm(s < 0 ? -30 : 16);
      aksel.add(vg);
    }
    cylZ(D_TAP / 2, -18, 18, 0, R, m.roterende, aksel);
    // Lejerne i bagvæggen: inderring og yderring
    cylZ(32, -126, -108, 0, 0, m.lejeSnit);
    const stang = new T.Group();
    gruppe.add(stang);
    const stempel = new T.Group();
    gruppe.add(stempel);
    // plejlstangen: øjne om krumtappen og stempelbolten og et skaft imellem (tegnet med stangen lodret og drejet hver frame)
    const øjeStor = new T.Mesh(new T.CylinderGeometry(mm(24), mm(24), mm(30), 32), stål);
    øjeStor.rotation.x = Math.PI / 2;
    stang.add(øjeStor);
    const skaft = new T.Mesh(new T.BoxGeometry(mm(22), mm(L_STANG - 40), mm(18)), stål);
    skaft.position.y = mm(L_STANG / 2);
    stang.add(skaft);
    const øjeLille = new T.Mesh(new T.CylinderGeometry(mm(14), mm(14), mm(26), 24), stål);
    øjeLille.rotation.x = Math.PI / 2;
    øjeLille.position.y = mm(L_STANG);
    stang.add(øjeLille);
    // stemplet (hulrum under bolten) og bolten
    omY([[0, -36], [R_STEMPEL - 0.4, -36], [R_STEMPEL - 0.4, 36], [0, 36]], m.alu, stempel, null, 48);
    cylZ(9, -26, 26, 0, 0, m.lejeSnit, stempel);

    // ---- Hovederne: hydraulikhoved med hulrum og olieboringer, membrangruppen og proceshovedet med ventiler ----
    const Rh = R_HOVED;
    const hulrumOp: [number, number][] = [];
    const hulrumNed: [number, number][] = [];
    for (let i = 0; i <= 24; i++) {
      const r = (i / 24) * R_MEMBRAN;
      hulrumOp.push([r, Y_DELE + profil(r)]);
      hulrumNed.push([r, Y_DELE - profil(r)]);
    }
    // de to hoveder i hver sin farve, så delefladen ses
    const hydMat = (m.hus as THREE.MeshStandardMaterial).clone();
    hydMat.color.set(0x9aa6b6);
    const procMat = (m.hus as THREE.MeshStandardMaterial).clone();
    procMat.color.set(0xd2d8e0);
    // hydraulikhovedet: fra cylinderens boring ud, en oliekanal under hulrumspladen og hulrummet foroven
    omY([...hulrumNed, [Rh, Y_DELE], [Rh, Y_HOVED_UND], [R_STEMPEL, Y_HOVED_UND], [R_STEMPEL, 238], [112, 238], [112, 248], [0, 248]], hydMat);
    // olieboringerne fra kanalen op til hulrummet (i den bageste halvdel)
    for (const [r, n] of [[0, 1], [36, 6], [72, 10], [108, 14]] as const) {
      for (let k = 0; k < n; k++) {
        const a = (k / n) * 2 * Math.PI + 0.2;
        const z = r * Math.cos(a);
        if (z > 0) continue;
        const top = Y_DELE - profil(r);
        const bor = new T.Mesh(new T.CylinderGeometry(mm(3), mm(3), mm(top - 248 + 0.4), 10), m.kappe);
        bor.position.set(mm(r * Math.sin(a)), mm((top + 248) / 2), mm(z));
        gruppe.add(bor);
      }
    }
    // proceshovedet med hulrummet forneden
    omY([...hulrumOp, [Rh, Y_DELE], [Rh, Y_HOVED_OP], [0, Y_HOVED_OP]], procMat);
    // gaskanaler fra hulrummets midte op til ventilerne
    for (const x of [-46, 46]) {
      const kanal = new T.Mesh(new T.CylinderGeometry(mm(6), mm(6), mm(Y_HOVED_OP - Y_DELE - profil(Math.abs(x)) + 0.4), 12), m.kappe);
      kanal.position.set(mm(x), mm((Y_HOVED_OP + Y_DELE + profil(Math.abs(x))) / 2), -mm(0.5));
      gruppe.add(kanal);
    }
    // Kontraventiler på toppen: sugeventil til venstre, trykventil til højre (ventilhus, fjeder og tilslutning)
    for (const [x, navn] of [[-46, 'sug'], [46, 'tryk']] as const) {
      omY([[0, Y_HOVED_OP], [22, Y_HOVED_OP], [22, Y_HOVED_OP + 34], [16, Y_HOVED_OP + 40], [0, Y_HOVED_OP + 40]], navn === 'sug' ? m.staalSnit : m.staalSnit, gruppe).position.x = mm(x);
      const tilslut = new T.Mesh(new T.CylinderGeometry(mm(9), mm(9), mm(60), 16), hel.staal);
      tilslut.rotation.z = Math.PI / 2;
      tilslut.position.set(mm(x + (x < 0 ? -40 : 40)), mm(Y_HOVED_OP + 22), -mm(14));
      gruppe.add(tilslut);
    }
    // Boltene, der spænder hovederne sammen
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * 2 * Math.PI; // også bolte i snittet, så de ses gå gennem begge hoveder
      const z = 215 * Math.cos(a);
      if (z > 1) continue;
      const bolt = new T.Mesh(new T.CylinderGeometry(mm(11), mm(11), mm(Y_HOVED_OP - Y_HOVED_UND + 40), 16), m.staalSnit);
      bolt.position.set(mm(215 * Math.sin(a)), mm((Y_HOVED_OP + Y_HOVED_UND) / 2 + 10), mm(z));
      gruppe.add(bolt);
      const møtrik = new T.Mesh(new T.CylinderGeometry(mm(19), mm(19), mm(16), 6), hel.staal);
      møtrik.position.set(mm(215 * Math.sin(a)), mm(Y_HOVED_OP + 8), mm(z));
      gruppe.add(møtrik);
    }
    // Membrangruppen: tre membraner, der bøjer med stemplet (formen er hulrummets kontur, skaleret op og ned)
    const membranGeo = new T.LatheGeometry(
      Array.from({ length: 30 }, (_, i) => {
        const r = (i / 29) * (R_MEMBRAN + 30);
        return new T.Vector2(mm(r), mm(profil(r)));
      }),
      72, Math.PI / 2, Math.PI,
    );
    const membranMat = new T.MeshStandardMaterial({ color: 0xd6dde6, metalness: 0.7, roughness: 0.25, side: T.DoubleSide });
    const midtMat = new T.MeshStandardMaterial({ color: 0x9aa7b8, metalness: 0.6, roughness: 0.35, side: T.DoubleSide });
    const membraner = [-1.2, 0, 1.2].map((dy, i) => {
      const me = new T.Mesh(membranGeo, i === 1 ? midtMat : membranMat);
      me.position.y = mm(Y_DELE + dy);
      me.userData.åben = true;
      gruppe.add(me);
      return me;
    });
    // Lækageboringen ved delefladen
    const læk = new T.Mesh(new T.CylinderGeometry(mm(5), mm(5), mm(26), 12), hel.bronze);
    læk.rotation.z = Math.PI / 2;
    læk.position.set(-mm(Rh + 10), mm(Y_DELE), -mm(40));
    gruppe.add(læk);

    // ---- Injektionspumpen bag på rammen (på krumtapakslens forlængelse) og trykbegrænseren ved hydraulikhovedet ----
    const pumpe = new T.Group();
    pumpe.position.set(0, 0, -mm(170));
    gruppe.add(pumpe);
    const pumpeHus = new T.Mesh(new T.BoxGeometry(mm(70), mm(70), mm(40)), hel.alu);
    pumpe.add(pumpeHus);
    const plunger = new T.Mesh(new T.CylinderGeometry(mm(10), mm(10), mm(60), 16), hel.alu);
    plunger.position.set(mm(70), 0, 0);
    plunger.rotation.z = Math.PI / 2;
    pumpe.add(plunger);
    // røret fra pumpen op til oliekanalen i hydraulikhovedet
    const rørKurve = new T.CatmullRomCurve3([
      new T.Vector3(mm(100), 0, -mm(170)), new T.Vector3(mm(120), mm(20), -mm(140)), new T.Vector3(mm(120), mm(150), -mm(110)), new T.Vector3(mm(110), mm(230), -mm(70)), new T.Vector3(mm(80), mm(240), -mm(40)),
    ]);
    gruppe.add(new T.Mesh(new T.TubeGeometry(rørKurve, 40, mm(5), 10, false), hel.kobber));
    const begrænser = new T.Group();
    begrænser.position.set(mm(246), mm(236), -mm(60));
    gruppe.add(begrænser);
    omY([[0, -30], [18, -30], [18, 24], [12, 30], [0, 30]], hel.staal, begrænser, null, 32).position.y = 0;
    const knap = new T.Mesh(new T.CylinderGeometry(mm(8), mm(8), mm(26), 16), hel.alu);
    knap.position.y = mm(42);
    begrænser.add(knap);
    const retur = new T.CatmullRomCurve3([
      new T.Vector3(mm(246), mm(206), -mm(60)), new T.Vector3(mm(246), mm(130), -mm(60)), new T.Vector3(mm(170), mm(70), -mm(60)), new T.Vector3(mm(150), mm(60), -mm(60)),
    ]);
    gruppe.add(new T.Mesh(new T.TubeGeometry(retur, 30, mm(5), 10, false), hel.kobber));

    // ---- Lagene (tryk): gassen ind og ud og olien under membranen ----
    const P = (x: number, y: number, z: number) => [mm(x), mm(y), mm(z)] as [number, number, number];
    const sug = strømbånd(T, [[P(-130, Y_HOVED_OP + 22, -14), P(-60, Y_HOVED_OP + 22, -14), P(-46, Y_HOVED_OP + 8, -1), P(-46, Y_DELE + profil(46) + 2, -1), P(-10, Y_DELE + profil(10) - 1, -1)]], { start: TRYKFARVER.lav, midt: TRYKFARVER.lav, slut: TRYKFARVER.midt, radius: mm(6.5), fart: 0.25, antal: 12, opacitet: 0.9 });
    const tryk = strømbånd(T, [[P(10, Y_DELE + profil(10) - 1, -1), P(46, Y_DELE + profil(46) + 2, -1), P(46, Y_HOVED_OP + 8, -1), P(60, Y_HOVED_OP + 22, -14), P(130, Y_HOVED_OP + 22, -14)]], { start: TRYKFARVER.midt, midt: TRYKFARVER.høj, slut: TRYKFARVER.høj, radius: mm(6.5), fart: 0.25, antal: 12, opacitet: 0.9 });
    const olieBaner: [number, number, number][][] = [];
    for (const x of [-100, -60, -20, 20, 60, 100]) olieBaner.push([P(0, 120, -1), P(0, 230, -1), P(x * 0.6, 242, -1), P(x, 242, -1), P(x, Y_DELE - profil(Math.abs(x)) - 1, -1)]);
    const olie = strømbånd(T, olieBaner, { start: 0xb8862b, midt: 0xd2a23e, slut: 0xe8c565, radius: mm(5), fart: 0.25, antal: 12, opacitet: 0.9 });
    gruppe.add(sug.gruppe, tryk.gruppe, olie.gruppe);

    const v = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z)).add(gruppe.position);
    let θ = 0;
    let tForrige = 0;
    const sæt = (vinkel: number) => {
      aksel.rotation.z = vinkel;
      const px = -R * Math.sin(vinkel);
      const py = R * Math.cos(vinkel);
      const yBolt = py + Math.sqrt(L_STANG ** 2 - px ** 2);
      stang.position.set(mm(px), mm(py), 0);
      stang.rotation.z = Math.atan2(px, yBolt - py); // stangen peger fra krumtappen op mod bolten
      stempel.position.y = mm(yBolt);
      // membranen følger stemplet: helt nede ved nederste dødpunkt, helt oppe ved øverste
      const yMin = L_STANG - R;
      const s = ((yBolt - yMin) / SLAG) * 2 - 1;
      membraner.forEach((me) => (me.scale.y = Math.abs(s) < 0.02 ? 0.02 : s));
    };
    sæt(0.6);
    return {
      gruppe,
      ankre: {
        mk_membran: v(-120, Y_DELE + 1, -1),
        mk_hulrum: v(60, Y_DELE + profil(60) - 0.5, -0.5),
        mk_ventil: v(46, Y_HOVED_OP + 34, -8),
        mk_hoved: v(-200, Y_HOVED_OP - 30, 0),
        mk_stempel: v(R_STEMPEL - 6, 170, 0),
        mk_krumtap: v(0, D_AKSEL / 2, -60),
        mk_injektion: v(120, 150, -110),
        mk_begraenser: v(246, 266, -60),
        mk_sug: v(-46, 320, -1),
        mk_tryk: v(46, 320, -1),
        mk_olie: v(60, 242, -1),
        mk_v: v(-140, Y_DELE + 4, -1),
        mk_n: v(0, D_AKSEL / 2, -95),
      },
      lagObjekter: { tryk: [sug.gruppe, tryk.gruppe, olie.gruppe] },
      kamera: { position: [7.2, 4.1, 10.3], mål: [0, 0.2, -0.3] },
      opdater(t) {
        θ += OMEGA * Math.max(0, Math.min(0.1, t - tForrige));
        tForrige = t;
        sæt(0.6 + θ);
        sug.opdater(t);
        tryk.opdater(t);
        olie.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

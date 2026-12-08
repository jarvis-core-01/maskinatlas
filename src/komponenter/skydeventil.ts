// Skydeventil (blødtætnende kileskydeventil med flanger) AVK 06/30-0035 DN 100, PN 10/16, tegnet efter AVK's datablad:
// snittegningen og styklisten (spindel, afstryger, O-ringe, leje, dæksel, trykkrave, manchet, dækselbolte, dækselpakning,
// kilemøtrik, kile, hus, kilesko), egenskaberne (kile helt omstøbt med EPDM, fast kilemøtrik, styreskinner i kile og hus,
// spindel af rustfrit stål med anslag, trykkrave hele vejen rundt, tredobbelt spindeltætning, rund dækselpakning i en
// not, forsænkede og forseglede dækselbolte, fuldt løb) og måltabellen for DN 100 (byggelængde, højde over aksen, samlet
// højde, flangens diameter og spindeltoppens mål).
// Husets og kilens indre mål og formen på kammeret er antaget efter snittegningen.
// Røret går langs x, spindlen langs y. Ventilen er skåret i halve gennem røret og spindlen (z > 0 er væk).
import type * as THREE from 'three';
import { drej, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet. Mål i mm.
const DN = 100;
const L = 190;
const H = 305; // fra rørets akse til spindlens top
// H3 = H + W/2 = 415 (samlet højde) passer med de to andre mål
const W = 220; // flangens diameter
const F = 19; // spindeltoppens firkant
const F2 = 34;
// Antaget
const T_FLANGE = 19;
const D_HUL = 180; // boltkreds efter flangestandarden
const N_BOLT = 8;
const KAM = { x: 30, z: 58, t: 9 }; // kammerets indre halve mål og godstykkelse
const Y_KAM0 = -62;
const Y_DELING = 130; // samlingen mellem hus og dæksel
const Y_DÆK1 = 180;
const KILE = { h: 56, z: 55, x: 20 };
const SLAG = 112;
const STIGNING = 6; // spindlens gevind

export const skydeventil: Komponent = {
  id: 'skydeventil',
  titel: 'Skydeventil',
  beskrivelse: 'Kileskydeventil med flanger, skåret i halve gennem røret og spindlen. Når håndhjulet drejer spindlen, kører kilen op og ned på spindlens gevind, fordi kilemøtrikken sidder fast i kilen. Åben står kilen helt oppe i dækslet, så løbet er fuldt; lukket trykker den gummibeklædte kile mod huset hele vejen rundt.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'Gate valve, flanged, PN10/16, 06/30-0035',
    udgiver: 'AVK',
    udgave: '2026',
    url: 'https://files.avkvalves.com/updated-ftp/downloads/06-30-0035_avk002ax_eni_566273.pdf',
    model: '06/30-0035, DN 100',
    maal: [
      'Byggelængde, højde over aksen, samlet højde, flangens diameter og spindeltoppens firkant og længde (måltabellen)',
      'Spindel, afstryger, O-ringe, leje, dæksel, trykkrave, manchet, dækselbolte, dækselpakning, kilemøtrik, kile, hus og kilesko med materialer (styklisten og snittegningen)',
      'Kile helt omstøbt med EPDM, fast kilemøtrik, styreskinner, spindel med anslag, tredobbelt spindeltætning, pakning i en not, forsænkede og forseglede bolte og fuldt løb (egenskaberne)',
    ],
    antaget: [
      'Husets, kammerets og kilens indre mål, flangens tykkelse og boltkreds og spindlens gevind er antaget efter snittegningen',
      'Kammeret er tegnet med plane sider',
    ],
    stykliste: 'Styklisten og snittegningen',
  },
  dele: [
    { navn: 'Hus', label: 'sv_hus' },
    { navn: 'Dæksel', label: 'sv_daeksel' },
    { navn: 'Kile omstøbt med EPDM', label: 'sv_kile' },
    { navn: 'Kilemøtrik', label: 'sv_moetrik' },
    { navn: 'Kilesko og styreskinner', label: 'sv_sko' },
    { navn: 'Spindel', label: 'sv_spindel' },
    { navn: 'Dækselpakning', label: 'sv_pakning' },
    { navn: 'Dækselbolte', label: 'sv_bolte' },
    { navn: 'Trykkrave', label: 'sv_krave' },
    { navn: 'Leje med O-ringe', label: 'sv_leje' },
    { navn: 'Afstryger', label: 'sv_afstryger' },
    { navn: 'Manchet', label: 'sv_manchet' },
  ],
  labels: [
    { id: 'sv_hus', lag: 'dele', gruppe: 'Ventil', navn: 'Hus', def: 'Huset af støbejern har flanger i begge ender og et kammer, som kilen skydes ned i. Det er epoxybelagt indvendig og udvendig.' },
    { id: 'sv_daeksel', lag: 'dele', gruppe: 'Ventil', navn: 'Dæksel', def: 'Dækslet lukker kammeret foroven og bærer spindlens leje og tætninger. Kilen står oppe i dækslet, når ventilen er åben.' },
    { id: 'sv_kile', lag: 'dele', gruppe: 'Ventil', navn: 'Kile', def: 'Kilen er en kerne af støbejern helt omstøbt med EPDM-gummi. Gummiet trykkes mod huset og tætner, og det finder sin form igen, når ventilen åbnes.' },
    { id: 'sv_moetrik', lag: 'dele', gruppe: 'Ventil', navn: 'Kilemøtrik', def: 'Møtrikken af messing sidder fast i kilen. Når spindlen drejer, kører møtrikken og dermed kilen op eller ned ad gevindet.' },
    { id: 'sv_sko', lag: 'dele', gruppe: 'Ventil', navn: 'Kilesko', def: 'Sko af plast på kilen glider i skinner i huset, så kilen ikke vrider sig og gummiet ikke slides af strømmen.' },
    { id: 'sv_spindel', lag: 'dele', gruppe: 'Ventil', navn: 'Spindel', def: 'Spindlen af rustfrit stål drejer, men stiger ikke. Firkanten foroven passer til et håndhjul, en nøgle eller en aktuator.' },
    { id: 'sv_pakning', lag: 'dele', gruppe: 'Ventil', navn: 'Dækselpakning', def: 'En rund pakning af EPDM ligger i en not mellem hus og dæksel og omslutter boltene.' },
    { id: 'sv_bolte', lag: 'dele', gruppe: 'Ventil', navn: 'Dækselbolte', def: 'Boltene af rustfrit stål er forsænkede og forseglet med smeltelim, så de ikke ruster.' },
    { id: 'sv_krave', lag: 'dele', gruppe: 'Spindeltætning', navn: 'Trykkrave', def: 'Kraven på spindlen holder den på plads i højden, så spindlen kan dreje uden at flytte sig op og ned.' },
    { id: 'sv_leje', lag: 'dele', gruppe: 'Spindeltætning', navn: 'Leje', def: 'Et leje af plast med O-ringe tætner mod spindlen. Det er den ene af tre tætninger.' },
    { id: 'sv_afstryger', lag: 'dele', gruppe: 'Spindeltætning', navn: 'Afstryger', def: 'En gummiring foroven holder snavs ude fra tætningerne.' },
    { id: 'sv_manchet', lag: 'dele', gruppe: 'Spindeltætning', navn: 'Manchet', def: 'En manchet af gummi under lejet er den tredje tætning mod vandet i dækslet.' },
    { id: 'sv_vand', lag: 'tryk', navn: 'Vandstrøm', def: 'Åben giver ventilen fuldt løb og næsten intet trykfald. Den bruges til at åbne og lukke, ikke til at regulere.' },
    { id: 'sv_M', lag: 'effekt', navn: 'Driftsmoment', symbol: 'M', enhed: 'Nm', def: 'Momentet, der skal til for at dreje spindlen. Glatte kilesko og en trykkrave hele vejen rundt holder det lavt.' },
    { id: 'sv_p', lag: 'effekt', navn: 'Prøvetryk', symbol: 'p', enhed: 'bar', def: 'Ventilen trykprøves med lidt over det nominelle tryk mod sædet og halvanden gang det nominelle tryk på huset.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 55; // 1 enhed = 55 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.5, metalness: 0.35, side: T.DoubleSide, clippingPlanes: snit, ...ekstra });
    const epoxy = mat(0x1f4f9a, { metalness: 0.15, roughness: 0.55 });
    const støbejern = mat(0x6d7279, { metalness: 0.4 });
    const epdm = mat(0x1c1d20, { roughness: 0.85, metalness: 0.02 });
    const rustfri = mat(0xc4cad1, { metalness: 0.75, roughness: 0.25 });
    const messing = mat(0xc9a64a, { metalness: 0.6 });
    const plast = mat(0xe8e6de, { metalness: 0.05 });
    const gruppe = new T.Group();

    const omX = (profil: [number, number][], m: THREE.Material, far: THREE.Object3D = gruppe, seg = 64) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.add(drej(T, mmP(profil), m, { segmenter: seg }));
      far.add(g);
      return g;
    };
    const lodret = (profil: [number, number][], m: THREE.Material, far: THREE.Object3D = gruppe, seg = 48) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.add(drej(T, mmP(profil), m, { segmenter: seg }));
      far.add(g);
      return g;
    };
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), m);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      far.add(me);
      return me;
    };
    const cirkel = (a: number, b: number, r: number) => new T.Path().absarc(mm(a), mm(b), mm(r), 0, Math.PI * 2, true);
    // Plade langs x med formen i (z, y)
    const pladeX = (pkt: [number, number][], huller: THREE.Path[], x0: number, x1: number, m: THREE.Material) => {
      const v = pkt.map(([a, b]) => new T.Vector2(mm(a), mm(b)));
      if (T.ShapeUtils.isClockWise(v)) v.reverse();
      const s = new T.Shape(v);
      s.holes.push(...huller);
      const me = new T.Mesh(new T.ExtrudeGeometry(s, { depth: mm(x1 - x0), bevelEnabled: false, curveSegments: 40 }), m);
      me.rotation.y = -Math.PI / 2;
      me.position.x = mm(x1);
      gruppe.add(me);
      return me;
    };

    const rB = DN / 2;
    // Flangerne med bolthuller og rørstykkerne ind til kammeret
    for (const s of [-1, 1]) {
      const x0 = s > 0 ? L / 2 - T_FLANGE : -L / 2;
      const huller = Array.from({ length: N_BOLT }, (_, i) => {
        const a = (i + 0.5) * ((2 * Math.PI) / N_BOLT);
        return cirkel((D_HUL / 2) * Math.cos(a), (D_HUL / 2) * Math.sin(a), 9.5);
      });
      const flange = new T.Shape(new T.Path().absarc(0, 0, mm(W / 2), 0, Math.PI * 2, false).getPoints(64));
      flange.holes.push(cirkel(0, 0, rB), ...huller);
      const me = new T.Mesh(new T.ExtrudeGeometry(flange, { depth: mm(T_FLANGE), bevelEnabled: false, curveSegments: 32 }), epoxy);
      me.rotation.y = -Math.PI / 2;
      me.position.x = mm(x0 + T_FLANGE);
      gruppe.add(me);
      omX(s > 0 ? [[rB, KAM.x + KAM.t], [rB + 10, KAM.x + KAM.t], [rB + 10, x0], [rB, x0]] : [[rB, x0 + T_FLANGE], [rB + 10, x0 + T_FLANGE], [rB + 10, -KAM.x - KAM.t], [rB, -KAM.x - KAM.t]], epoxy);
    }
    // Kammeret: endevægge med løbet, sidevægge med styreskinner, bund; dækslet med kammer, top, hals og pakning
    const yz: [number, number][] = [[-KAM.z - KAM.t, Y_KAM0 - KAM.t], [KAM.z + KAM.t, Y_KAM0 - KAM.t], [KAM.z + KAM.t, Y_DELING], [-KAM.z - KAM.t, Y_DELING]];
    for (const s of [-1, 1]) pladeX(yz, [cirkel(0, 0, rB)], s > 0 ? KAM.x : -KAM.x - KAM.t, s > 0 ? KAM.x + KAM.t : -KAM.x, epoxy);
    for (const s of [-1, 1]) kasse(-KAM.x, KAM.x, Y_KAM0 - KAM.t, Y_DELING, s > 0 ? KAM.z : -KAM.z - KAM.t, s > 0 ? KAM.z + KAM.t : -KAM.z, epoxy);
    kasse(-KAM.x, KAM.x, Y_KAM0 - KAM.t, Y_KAM0, -KAM.z, KAM.z, epoxy);
    for (const s of [-1, 1]) kasse(-6, 6, Y_KAM0, Y_DELING, s > 0 ? KAM.z - 4 : -KAM.z, s > 0 ? KAM.z : -KAM.z + 4, epoxy); // styreskinnerne
    // Dækslet
    const dækselLag = (y0: number, y1: number) => {
      for (const s of [-1, 1]) pladeX(yz.map(([z, y]) => [z, y < 0 ? y0 : y1] as [number, number]), [], s > 0 ? KAM.x : -KAM.x - KAM.t, s > 0 ? KAM.x + KAM.t : -KAM.x, epoxy);
      for (const s of [-1, 1]) kasse(-KAM.x, KAM.x, y0, y1, s > 0 ? KAM.z : -KAM.z - KAM.t, s > 0 ? KAM.z + KAM.t : -KAM.z, epoxy);
    };
    dækselLag(Y_DELING + 4, Y_DÆK1);
    // Dækselpakningen hele vejen rundt mellem hus og dæksel
    kasse(-KAM.x - KAM.t, KAM.x + KAM.t, Y_DELING, Y_DELING + 4, -KAM.z - KAM.t, -KAM.z, epdm);
    kasse(-KAM.x - KAM.t, KAM.x + KAM.t, Y_DELING, Y_DELING + 4, KAM.z, KAM.z + KAM.t, epdm);
    for (const s of [-1, 1]) kasse(s > 0 ? KAM.x : -KAM.x - KAM.t, s > 0 ? KAM.x + KAM.t : -KAM.x, Y_DELING, Y_DELING + 4, -KAM.z, KAM.z, epdm);
    const top = new T.Shape([new T.Vector2(mm(-KAM.x - KAM.t), mm(-KAM.z - KAM.t)), new T.Vector2(mm(KAM.x + KAM.t), mm(-KAM.z - KAM.t)), new T.Vector2(mm(KAM.x + KAM.t), mm(KAM.z + KAM.t)), new T.Vector2(mm(-KAM.x - KAM.t), mm(KAM.z + KAM.t))]);
    top.holes.push(cirkel(0, 0, 13));
    const topMesh = new T.Mesh(new T.ExtrudeGeometry(top, { depth: mm(10), bevelEnabled: false, curveSegments: 32 }), epoxy);
    topMesh.rotation.x = -Math.PI / 2;
    topMesh.position.y = mm(Y_DÆK1);
    gruppe.add(topMesh);
    lodret([[13, Y_DÆK1 + 10], [30, Y_DÆK1 + 10], [30, Y_DÆK1 + 70], [24, Y_DÆK1 + 76], [13, Y_DÆK1 + 76]], epoxy); // halsen
    for (const [x, z] of [[-20, -1], [20, -1], [-20, 1], [20, 1]]) {
      const bolt = new T.Mesh(new T.CylinderGeometry(mm(4), mm(4), mm(36), 12), rustfri); // forsænket, i væggen
      bolt.position.set(mm(x), mm(Y_DELING + 2), mm(z * (KAM.z + KAM.t / 2)));
      gruppe.add(bolt);
    }
    // Spindeltætningen i halsen: manchet, leje med O-ringe, trykkrave og afstryger
    const yH = Y_DÆK1 + 10;
    lodret([[12.2, yH], [13, yH], [13, yH + 10], [12.2, yH + 10]], epdm); // manchetten
    lodret([[12.2, yH + 10], [13, yH + 10], [13, yH + 18], [12.2, yH + 18]], messing); // trykkraven (på spindlen)
    lodret([[12.2, yH + 18], [13, yH + 18], [13, yH + 58], [12.2, yH + 58]], plast); // lejet
    for (const y of [yH + 24, yH + 34, yH + 44, yH + 52]) {
      const o = new T.Mesh(new T.TorusGeometry(mm(12.6), mm(0.9), 10, 32), epdm);
      o.rotation.x = Math.PI / 2;
      o.position.y = mm(y);
      gruppe.add(o);
    }
    lodret([[12.2, yH + 62], [18, yH + 62], [18, yH + 66], [12.2, yH + 66]], epdm); // afstrygeren

    // Spindlen (drejer) med gevind, trykkrave og firkant foroven
    const spindel = new T.Group();
    gruppe.add(spindel);
    lodret([[0, -30], [12, -30], [12, H - F2], [0, H - F2]], rustfri, spindel, 24);
    for (let y = 30; y < Y_DÆK1 - 8; y += STIGNING) lodret([[11.2, y], [12.6, y + STIGNING / 2], [11.2, y + STIGNING]], rustfri, spindel, 24);
    lodret([[12, yH + 10], [22, yH + 10], [22, yH + 18], [12, yH + 18]], messing, spindel, 32); // trykkraven
    kasse(-F / 2, F / 2, H - F2, H, -F / 2, F / 2, rustfri, spindel);

    // Kilen: kerne af støbejern omstøbt med EPDM, kilemøtrik og kilesko; den kører op og ned
    const kile = new T.Group();
    gruppe.add(kile);
    // Kilens omrids i (z, y) med det koniske spindelhul som en slids fra toppen; d trækker omridset ind
    const kontur = (d: number): THREE.Vector2[] => {
      const pkt: [number, number][] = [];
      for (let i = 0; i <= 24; i++) {
        const a = Math.PI + (i / 24) * Math.PI;
        pkt.push([(KILE.z - d) * Math.cos(a), -KILE.h + d + (KILE.h - d) * 0.55 * (1 + Math.sin(a))]);
      }
      pkt.push([KILE.z - d, KILE.h - d], [20 + d, KILE.h - d], [13 + d, -KILE.h + 20 + d], [-13 - d, -KILE.h + 20 + d], [-20 - d, KILE.h - d], [-(KILE.z - d), KILE.h - d]);
      const v = pkt.map(([a, b]) => new T.Vector2(mm(a), mm(b)));
      if (T.ShapeUtils.isClockWise(v)) v.reverse();
      return v;
    };
    const kileDel = (s: THREE.Shape, x0: number, x1: number, m: THREE.Material) => {
      const me = new T.Mesh(new T.ExtrudeGeometry(s, { depth: mm(x1 - x0), bevelEnabled: false, curveSegments: 24 }), m);
      me.rotation.y = -Math.PI / 2;
      me.position.x = mm(x1);
      kile.add(me);
    };
    const ring = new T.Shape(kontur(0));
    ring.holes.push(new T.Path(kontur(5).reverse()));
    kileDel(ring, -KILE.x, KILE.x, epdm); // gummiet rundt om kernen
    kileDel(new T.Shape(kontur(5)), -KILE.x + 4, KILE.x - 4, støbejern); // kernen
    for (const s of [-1, 1]) kileDel(new T.Shape(kontur(5)), s > 0 ? KILE.x - 4 : -KILE.x, s > 0 ? KILE.x : -KILE.x + 4, epdm); // gummiet på siderne
    lodret([[12.6, KILE.h - 22], [20, KILE.h - 22], [20, KILE.h - 2], [12.6, KILE.h - 2]], messing, kile, 32); // kilemøtrikken
    // Væggene foran og bag spindelhullet (langs røret), under møtrikken
    for (const s of [-1, 1]) {
      kasse(s > 0 ? 13 : -16, s > 0 ? 16 : -13, -KILE.h + 20, KILE.h - 22, -20, 20, støbejern, kile);
      kasse(s > 0 ? 16 : -KILE.x, s > 0 ? KILE.x : -16, -KILE.h + 20, KILE.h - 22, -20, 20, epdm, kile);
    }
    for (const s of [-1, 1]) kasse(-8, 8, -30, 40, s > 0 ? KILE.z - 1 : -KILE.z - 3, s > 0 ? KILE.z + 3 : -KILE.z + 1, plast, kile); // kileskoene

    // Vandet (laget "tryk")
    const P = (pkt: [number, number, number][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const vand = strømbånd(T, [-25, 0, 25].map((y) => P([[-L / 2 - 40, y, -20], [0, y, -20], [L / 2 + 40, y, -20]])), {
      start: TRYKFARVER.midt, slut: TRYKFARVER.lav, radius: mm(3), fart: 0.6, antal: 6, opacitet: 0.9,
    });
    const vandLag = new T.Group(); // laget tændes og slukkes af siden, vandet selv af stillingen
    vandLag.add(vand.gruppe);
    gruppe.add(vandLag);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    const ankerKile = p(0, 0, 0);
    const ankerMøtrik = p(0, 0, 0);
    const ankerSko = p(0, 0, -KILE.z - 3);
    const stil = (t: number) => {
      // Ventilen åbner og lukker; kilen kører op ad spindlen, der drejer en omgang pr. stigning
      const åben = 0.5 - 0.5 * Math.cos(0.4 * t);
      const y = åben * SLAG;
      kile.position.y = mm(y);
      spindel.rotation.y = -(y / STIGNING) * 2 * Math.PI;
      vand.gruppe.visible = åben > 0.15;
      // Vandet løber under kilen: strømmen klemmes ned mod bunden af løbet
      const s = Math.max(0.15, åben);
      vand.gruppe.scale.y = s;
      vand.gruppe.position.y = mm(-DN / 2) * (1 - s);
      ankerKile.set(mm(KILE.x), mm(y - 20), 0);
      ankerMøtrik.set(mm(20), mm(y + KILE.h - 12), 0);
      ankerSko.y = mm(y + 10);
    };
    stil(0);
    return {
      gruppe,
      ankre: {
        sv_hus: p(L / 2 - T_FLANGE, W / 2 - 10, 0),
        sv_daeksel: p(KAM.x + KAM.t, Y_DÆK1 - 20, 0),
        sv_kile: ankerKile,
        sv_moetrik: ankerMøtrik,
        sv_sko: ankerSko,
        sv_spindel: p(F / 2, H - 10, 0),
        sv_pakning: p(KAM.x + KAM.t, Y_DELING + 2, -KAM.z),
        sv_bolte: p(20, Y_DELING + 12, -KAM.z - KAM.t / 2),
        sv_krave: p(22, yH + 14, 0),
        sv_leje: p(13, yH + 38, 0),
        sv_afstryger: p(18, yH + 64, 0),
        sv_manchet: p(13, yH + 5, 0),
        sv_vand: p(-L / 2 - 20, 0, -20),
        sv_M: p(-F / 2, H, 0),
        sv_p: p(-L / 2, -W / 2 + 10, 0),
      },
      lagObjekter: { tryk: [vandLag] },
      kamera: { position: [3.4, 4.4, 12.4], mål: [0, 1.75, -0.3] },
      opdater(t) {
        stil(t);
        vand.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(-L / 2, 0, 0), retning: new T.Vector3(-1, 0, 0), dn: DN },
        ud: { punkt: p(L / 2, 0, 0), retning: new T.Vector3(1, 0, 0), dn: DN },
      },
    };
  },
};

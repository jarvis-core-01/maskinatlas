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
const KAM = { x: 21, z: 58, t: 9 }; // kammerets indre halve mål og godstykkelse; kilen fylder det i strømretningen
const Y_KAM0 = -57;
const Y_DELING = 130; // samlingen mellem hus og dæksel
const KANT = 12; // flangen ved samlingen, ud over væggene
const Y_DÆK1 = 198;
const KILE = { h: 56, z: 55, x: 20 };
const HALS = { z: 30, top: 84 }; // kilens hals med møtrikken over løbet
const SLAG = 108; // åben er kilens underkant lige over løbet
const STIGNING = 6; // spindlens gevind
const Y_SPIDS = 56; // spindlens nederste ende

export const skydeventil: Komponent = {
  id: 'skydeventil',
  titel: 'Skydeventil',
  beskrivelse: 'Kileskydeventil med flanger, skåret i halve gennem røret og spindlen. Når håndhjulet drejer spindlen, kører kilen op og ned på spindlens gevind, fordi kilemøtrikken sidder fast i kilen. Åben er kilen løftet helt op over løbet, så løbet er fuldt; lukket trykker den gummibeklædte kile mod huset hele vejen rundt.',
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
      'Kile helt omstøbt med EPDM, fast kilemøtrik, stort konisk spindelhul, styreskinner, spindel med anslag, trykkrave hele vejen rundt, tredobbelt spindeltætning, rund pakning i en not, forsænkede og forseglede bolte omsluttet af pakningen, fuldt løb og prøvetryk (egenskaberne)',
    ],
    antaget: [
      'Husets, kammerets og kilens indre mål, flangens tykkelse og boltkreds, slaglængden og spindlens gevind er antaget efter snittegningen',
      'Kammeret og kilen er tegnet med plane sider, så kilen ikke er kileformet',
      'Flangen ved samlingen mellem hus og dæksel og antallet af dækselbolte er antaget',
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
    { id: 'sv_hus', lag: 'dele', gruppe: 'Ventil', navn: 'Hus', def: 'Huset af støbejern har flanger i begge ender og et kammer, som kilen skydes ned i. Det er belagt med pulverepoxy mod tæring.' },
    { id: 'sv_daeksel', lag: 'dele', gruppe: 'Ventil', navn: 'Dæksel', def: 'Dækslet lukker kammeret foroven og bærer spindlens leje og tætninger. Kilen løftes op i dækslet, når ventilen åbnes.' },
    { id: 'sv_kile', lag: 'dele', gruppe: 'Ventil', navn: 'Kile', def: 'Kilen er en kerne af støbejern helt omstøbt med EPDM-gummi. Gummiet trykkes mod huset og tætner, og det finder sin form igen, når ventilen åbnes. Spindelhullet er stort og konisk, så der ikke står stillestående vand i kilen.' },
    { id: 'sv_moetrik', lag: 'dele', gruppe: 'Ventil', navn: 'Kilemøtrik', def: 'Møtrikken af messing sidder fast i kilen. Når spindlen drejer, kører møtrikken og dermed kilen op eller ned ad gevindet.' },
    { id: 'sv_sko', lag: 'dele', gruppe: 'Ventil', navn: 'Kilesko', def: 'Sko af plast på kilen glider i skinner i huset, så kilen kører stabilt og let.' },
    { id: 'sv_spindel', lag: 'dele', gruppe: 'Ventil', navn: 'Spindel', def: 'Spindlen af rustfrit stål drejer, men stiger ikke. Firkanten foroven passer til et håndhjul, en nøgle eller en aktuator.' },
    { id: 'sv_pakning', lag: 'dele', gruppe: 'Ventil', navn: 'Dækselpakning', def: 'En rund pakning af EPDM ligger i en not mellem hus og dæksel og omslutter boltene.' },
    { id: 'sv_bolte', lag: 'dele', gruppe: 'Ventil', navn: 'Dækselbolte', def: 'Boltene af rustfrit stål er forsænkede og forseglet med smeltelim, så de ikke ruster.' },
    { id: 'sv_krave', lag: 'dele', gruppe: 'Spindeltætning', navn: 'Trykkrave', def: 'Kraven på spindlen holder den på plads i højden, så spindlen kan dreje uden at flytte sig op og ned.' },
    { id: 'sv_leje', lag: 'dele', gruppe: 'Spindeltætning', navn: 'Leje', def: 'Et leje af plast med fire O-ringe er den anden af de tre tætninger mod spindlen.' },
    { id: 'sv_afstryger', lag: 'dele', gruppe: 'Spindeltætning', navn: 'Afstryger', def: 'En gummiring foroven er den første af de tre tætninger og holder snavs ude.' },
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
    for (const s of [-1, 1]) kasse(-6, 6, Y_KAM0, Y_DELING + 40, s > 0 ? KAM.z - 2 : -KAM.z, s > 0 ? KAM.z : -KAM.z + 2, epoxy); // styreskinnerne
    // Dækslet
    for (const s of [-1, 1]) pladeX(yz.map(([z, y]) => [z, y < 0 ? Y_DELING : Y_DÆK1] as [number, number]), [], s > 0 ? KAM.x : -KAM.x - KAM.t, s > 0 ? KAM.x + KAM.t : -KAM.x, epoxy);
    for (const s of [-1, 1]) kasse(-KAM.x, KAM.x, Y_DELING, Y_DÆK1, s > 0 ? KAM.z : -KAM.z - KAM.t, s > 0 ? KAM.z + KAM.t : -KAM.z, epoxy);
    const rekt = (hx: number, hz: number) => [new T.Vector2(mm(-hx), mm(-hz)), new T.Vector2(mm(hx), mm(-hz)), new T.Vector2(mm(hx), mm(hz)), new T.Vector2(mm(-hx), mm(hz))];
    const top = new T.Shape(rekt(KAM.x + KAM.t, KAM.z + KAM.t));
    top.holes.push(cirkel(0, 0, 13));
    const topMesh = new T.Mesh(new T.ExtrudeGeometry(top, { depth: mm(10), bevelEnabled: false, curveSegments: 32 }), epoxy);
    topMesh.rotation.x = -Math.PI / 2;
    topMesh.position.y = mm(Y_DÆK1);
    gruppe.add(topMesh);
    // Flangen ved samlingen med de forsænkede bolte; den runde pakning ligger i en not uden om boltene
    const AX = KAM.x + KAM.t + KANT;
    const AZ = KAM.z + KAM.t + KANT;
    const bolte: [number, number][] = [[-(KAM.x + KAM.t + 6), 0], [KAM.x + KAM.t + 6, 0], [0, -(KAM.z + KAM.t + 6)], [0, KAM.z + KAM.t + 6]];
    const ramme = (y0: number, y1: number, rHul: number) => {
      const s = new T.Shape(rekt(AX, AZ));
      s.holes.push(new T.Path(rekt(KAM.x, KAM.z)));
      if (rHul > 0) s.holes.push(...bolte.map(([x, z]) => cirkel(x, -z, rHul)));
      const me = new T.Mesh(new T.ExtrudeGeometry(s, { depth: mm(y1 - y0), bevelEnabled: false, curveSegments: 24 }), epoxy);
      me.rotation.x = -Math.PI / 2;
      me.position.y = mm(y0);
      gruppe.add(me);
    };
    ramme(Y_DELING - 12, Y_DELING, 0); // husets flange
    ramme(Y_DELING, Y_DELING + 8, 0); // dækslets flange
    ramme(Y_DELING + 8, Y_DELING + 14, 6.5); // med forsænkningerne
    for (const [x, z] of bolte) {
      lodret([[0, Y_DELING - 10], [4, Y_DELING - 10], [4, Y_DELING + 8], [6, Y_DELING + 8], [6, Y_DELING + 11], [0, Y_DELING + 11]], rustfri, gruppe, 16).position.set(mm(x), 0, mm(z));
      lodret([[0, Y_DELING + 11], [6.5, Y_DELING + 11], [6.5, Y_DELING + 14.3], [0, Y_DELING + 14.3]], plast, gruppe, 16).position.set(mm(x), 0, mm(z)); // smeltelimen
    }
    const sti = new T.CurvePath<THREE.Vector3>();
    const v3 = (x: number, z: number) => new T.Vector3(mm(x), mm(Y_DELING), mm(z));
    const hx = AX - 3.5;
    const hz = AZ - 3.5;
    const rc = 8;
    sti.add(new T.LineCurve3(v3(hx, -(hz - rc)), v3(hx, hz - rc)));
    sti.add(new T.QuadraticBezierCurve3(v3(hx, hz - rc), v3(hx, hz), v3(hx - rc, hz)));
    sti.add(new T.LineCurve3(v3(hx - rc, hz), v3(-(hx - rc), hz)));
    sti.add(new T.QuadraticBezierCurve3(v3(-(hx - rc), hz), v3(-hx, hz), v3(-hx, hz - rc)));
    sti.add(new T.LineCurve3(v3(-hx, hz - rc), v3(-hx, -(hz - rc))));
    sti.add(new T.QuadraticBezierCurve3(v3(-hx, -(hz - rc)), v3(-hx, -hz), v3(-(hx - rc), -hz)));
    sti.add(new T.LineCurve3(v3(-(hx - rc), -hz), v3(hx - rc, -hz)));
    sti.add(new T.QuadraticBezierCurve3(v3(hx - rc, -hz), v3(hx, -hz), v3(hx, -(hz - rc))));
    gruppe.add(new T.Mesh(new T.TubeGeometry(sti, 200, mm(2.2), 10, true), epdm)); // dækselpakningen

    // Halsen med plads til trykkraven og afstrygeren, og spindeltætningen: manchet, leje med O-ringe og afstryger
    const yH = Y_DÆK1 + 10;
    lodret([[13, yH], [30, yH], [30, yH + 46], [24, yH + 52], [19, yH + 52], [19, yH + 47], [13, yH + 47], [13, yH + 20], [23, yH + 20], [23, yH + 8], [13, yH + 8]], epoxy);
    lodret([[12.2, yH], [13, yH], [13, yH + 8], [12.2, yH + 8]], epdm); // manchetten
    lodret([[12.2, yH + 20], [13, yH + 20], [13, yH + 46], [12.2, yH + 46]], plast); // lejet
    for (const y of [yH + 24, yH + 30, yH + 36, yH + 42]) {
      const o = new T.Mesh(new T.TorusGeometry(mm(12.6), mm(0.9), 10, 32), epdm);
      o.rotation.x = Math.PI / 2;
      o.position.y = mm(y);
      gruppe.add(o);
    }
    lodret([[12.2, yH + 48], [18, yH + 48], [18, yH + 52], [12.2, yH + 52]], epdm); // afstrygeren

    // Spindlen (drejer) med gevind, trykkrave og firkant foroven
    const spindel = new T.Group();
    gruppe.add(spindel);
    lodret([[0, Y_SPIDS], [12, Y_SPIDS], [12, H - F2], [0, H - F2]], rustfri, spindel, 24);
    for (let y = Y_SPIDS; y < Y_DÆK1 - 8; y += STIGNING) lodret([[11.2, y], [12.6, y + STIGNING / 2], [11.2, y + STIGNING]], rustfri, spindel, 24);
    lodret([[12, yH + 10], [22, yH + 10], [22, yH + 18], [12, yH + 18]], messing, spindel, 32); // trykkraven
    kasse(-F / 2, F / 2, H - F2, H, -F / 2, F / 2, rustfri, spindel);

    // Kilen: kerne af støbejern omstøbt med EPDM, kilemøtrik og kilesko; den kører op og ned. Det koniske spindelhul går
    // helt igennem, så kilen tegnes som to vinger i (z, y), der holdes sammen af væggene foran og bag hullet.
    const kile = new T.Group();
    gruppe.add(kile);
    const yEl = (z: number, d: number) => -KILE.h + d + (KILE.h - d) * 0.55 * (1 - Math.sqrt(Math.max(0, 1 - (z / (KILE.z - d)) ** 2)));
    const vinge = (s: number, d: number): THREE.Vector2[] => {
      const z0 = 13 + d;
      const z1 = KILE.z - d;
      const pkt: [number, number][] = [];
      for (let i = 0; i <= 16; i++) {
        const z = z0 + (z1 - z0) * (i / 16);
        pkt.push([z, yEl(z, d)]);
      }
      pkt.push([z1, KILE.h - d], [HALS.z - d, KILE.h - d], [HALS.z - d, HALS.top - d], [20 + d, HALS.top - d]);
      const v = pkt.map(([z, y]) => new T.Vector2(mm(s * z), mm(y)));
      if (T.ShapeUtils.isClockWise(v)) v.reverse();
      return v;
    };
    const kileDel = (s: THREE.Shape, x0: number, x1: number, m: THREE.Material) => {
      const me = new T.Mesh(new T.ExtrudeGeometry(s, { depth: mm(x1 - x0), bevelEnabled: false, curveSegments: 24 }), m);
      me.rotation.y = -Math.PI / 2;
      me.position.x = mm(x1);
      kile.add(me);
    };
    for (const s of [-1, 1]) {
      const ring = new T.Shape(vinge(s, 0));
      ring.holes.push(new T.Path(vinge(s, 5)));
      kileDel(ring, -KILE.x, KILE.x, epdm); // gummiet rundt om kernen
      kileDel(new T.Shape(vinge(s, 5)), -KILE.x + 4, KILE.x - 4, støbejern); // kernen
      for (const k of [-1, 1]) kileDel(new T.Shape(vinge(s, 5)), k > 0 ? KILE.x - 4 : -KILE.x, k > 0 ? KILE.x : -KILE.x + 4, epdm); // gummiet på siderne
    }
    lodret([[12.6, 60], [20, 60], [20, 80], [12.6, 80]], messing, kile, 32); // kilemøtrikken i halsen
    // Væggene foran og bag spindelhullet (langs røret), under møtrikken
    for (const s of [-1, 1]) {
      kasse(s > 0 ? 13 : -16, s > 0 ? 16 : -13, -53, 60, -20, 20, støbejern, kile);
      kasse(s > 0 ? 16 : -KILE.x, s > 0 ? KILE.x : -16, -53, 60, -20, 20, epdm, kile);
    }
    // Kileskoene griber om styreskinnerne
    for (const s of [-1, 1]) {
      const zz = (a: number, b: number): [number, number] => (s > 0 ? [a, b] : [-b, -a]);
      kasse(-8, 8, -20, 50, ...zz(KILE.z - 1, KILE.z + 0.8), plast, kile);
      for (const k of [-1, 1]) kasse(k > 0 ? 6.3 : -8, k > 0 ? 8 : -6.3, -20, 50, ...zz(KILE.z + 0.8, KAM.z - 0.2), plast, kile);
    }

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
    const ankerSko = p(0, 0, -KILE.z - 1);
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
      ankerMøtrik.set(mm(20), mm(y + 70), 0);
      ankerSko.y = mm(y + 15);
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
        sv_pakning: p(AX - 3.5, Y_DELING, 0),
        sv_bolte: p(-(KAM.x + KAM.t + 6), Y_DELING + 14, 0),
        sv_krave: p(22, yH + 14, 0),
        sv_leje: p(13, yH + 33, 0),
        sv_afstryger: p(18, yH + 50, 0),
        sv_manchet: p(13, yH + 4, 0),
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

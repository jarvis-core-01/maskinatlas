// Spjældventil med centreret spjæld og gummiforing KSB ISORIA 16, hus T1 (til montage mellem flanger), DN 150, med
// håndtag S+, tegnet efter KSB's type series booklet 8445.5/07-EN: de ydre mål fra tabel 12 og 13 (s. 15–16), delene
// fra snittegningen og styklisten (fig. 1 og tabel 11, s. 10–12) og husets form med centreringsører fra fig. 4.
// Snittet gælder flere størrelser og er ikke målfast, så foringens, spjældets og akslernes form er tegnet efter det og
// passet ind i målene; det står i kilde.antaget.
// Røret går langs x (strømning mod +x), akslen står lodret (y) med håndtaget foroven. Snittet går gennem rørets og
// akslens akse (planet z = 0) som på snittegningen, og forsiden (z > 0) er skåret væk. Spjældet er vist halvt åbent,
// så man både kan se, at det drejer om akslen, og hvor væsken løber. Akslerne vises hele som på en snittegning.
import type * as THREE from 'three';
import { drej, materialer, oring, sekskant, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra bookletten (tabel 12, DN 150, hus T1; tabel 13, håndtag S+). Mål i mm.
const L1 = 56; // indbygningslængde
const H1 = 194; // rørets akse → topflangens overside
const H2 = 129; // rørets akse → husets bund (T1)
const H4 = 12; // topflangens tykkelse (ISO 5211 F07)
const S = 14; // firkantens nøglevidde
const H3 = 16; // firkantens højde over flangen
const E1 = 144; // spjældets diameter
const E2 = 46; // så langt stikker spjældet ud af husets flangeflade, når det er helt åbent
const HÅNDTAG_L = 260; // l2: håndtagets længde
const HÅNDTAG_H = 268; // h2: rørets akse → håndtagets top
const DN = 150;
// Topflangen F07 (ISO 5211): boltcirkel og fire huller til M8
const F07 = { d: 90, k: 70, hul: 9 };

// Antaget: efter snittegningen og fig. 4, passet ind i målene
const RING_R = 108; // husets yderradius omkring røret (inden for rørflangens bolte)
const HUS_INDE = 82; // husets boring, som foringen sidder i
const FORING_R = E1 / 2; // foringens boring: spjældet tætner mod den
const PERLE_R = 95; // foringens perle mod rørflangerne
const HALS_R = 16; // halsens yderradius
const AKSEL_R = 8; // akslerne
const NAV_R = 15; // spjældets nav om akslerne
const ÅBEN = (45 * Math.PI) / 180; // spjældet er vist halvt åbent
const ØRER = [(140 * Math.PI) / 180, (220 * Math.PI) / 180]; // de to centreringsører bagtil (vinkel i yz fra +z)
const ØRE_A = 120; // akse → ørernes huller (boltcirklen for PN 16)

export const spjaeldventil: Komponent = {
  id: 'spjaeldventil',
  titel: 'Spjældventil',
  beskrivelse: 'Spjældventil med gummiforing til montage mellem flanger, skåret op: hus, foring, spjæld, aksler, lejer og håndtag – og hvorfor den bruges til at lukke af, ikke til at regulere.',
  fag: 'Centrifugalpumper',
  kilde: {
    titel: 'ISORIA 10/16 – Type Series Booklet (centred-disc butterfly valves)',
    udgiver: 'KSB',
    udgave: '8445.5/07-EN',
    url: 'https://live-commerce-proxy-e2e-sales.ksb.com/rest/v2/ksb/users/anonymous/odata/disfile?application=PDF&checksum=113bf4096bf0f8394fe516825dfd51892f52dbd40c70cb3a58dbbc072d076a2c&documentNumber=8445.5&documentPart=EN&documentType=YTO&documentVersion=07&extension=PDF&mimetype=application%2Fpdf&salesOrg=5052',
    model: 'ISORIA 16 hus T1 DN 150 med EPDM-foring og håndtag S+',
    maal: [
      'Indbygningslængden og husets højde over og under rørets akse',
      'Topflangen efter ISO 5211, firkantens størrelse og højde',
      'Spjældets diameter og hvor langt det stikker ud, når det er åbent',
      'Håndtagets længde og højde',
    ],
    antaget: [
      'Snittegningen gælder flere størrelser og er ikke målfast: husets ring og hals, foringens form og tykkelse, spjældets profil, akslernes diametre og lejernes placering er tegnet efter den og passet ind i målene',
      'Centreringsørerne er tegnet efter billedet af ventilen med håndtag og placeret på rørflangens boltcirkel; kun de to bagerste er tilbage efter snittet',
      'Spjældet er vist halvt åbent, så man kan se, hvor væsken løber; i drift er ventilen enten helt åben eller lukket',
    ],
    stykliste: 'Snittegningen og styklisten i bookletten (DN 40–150) og tabellen over håndtaget',
  },
  dele: [
    { navn: 'Hus', label: 'sp_hus' },
    { navn: 'Aksel', label: 'sp_aksler' },
    { navn: 'Drivaksel', label: 'sp_aksler' },
    { navn: 'Glideleje', label: 'sp_leje' },
    { navn: 'O-ring', label: 'sp_leje' },
    { navn: 'Foring', label: 'sp_foring' },
    { navn: 'Spjæld', label: 'sp_spjaeld' },
    { navn: 'Skruer', label: 'sp_hus' },
    { navn: 'Prop', label: 'sp_hus' },
    { navn: 'Typeskilt med kærvstift', label: 'sp_hus' },
    { navn: 'Håndtag', label: 'sp_haandtag' },
  ],
  labels: [
    { id: 'sp_hus', lag: 'dele', navn: 'Hus', def: 'Huset af støbejern spændes ind mellem to rørflanger med lange bolte, og ørerne med huller til boltene holder det i midten. Det er kort, så ventilen fylder lidt i rørledningen.' },
    { id: 'sp_foring', lag: 'dele', navn: 'Gummiforing', def: 'En foring af gummi dækker husets inderside og går ud over flangefladerne, så den både tætner mod spjældet og mod rørflangerne. Væsken rører kun foringen og spjældet.' },
    { id: 'sp_spjaeld', lag: 'dele', navn: 'Spjæld', def: 'En rund skive, der drejes en kvart omgang. Lukket presser kanten mod foringen og tætner. Åben står den på langs i strømmen og giver kun lidt tryktab.' },
    { id: 'sp_aksler', lag: 'dele', navn: 'Aksler', def: 'Drivakslen foroven og akslen forneden holder spjældet. Drivakslen har en firkant, som håndtaget eller en aktuator sættes på.' },
    { id: 'sp_leje', lag: 'dele', navn: 'Lejer og O-ring', def: 'Glidelejer i halsen fører akslerne, og en O-ring tætner ved drivakslen, så væsken ikke siver ud.' },
    { id: 'sp_flange', lag: 'dele', navn: 'Topflange', def: 'Flangen foroven har et standardhulbillede, så et håndtag, et gear eller en motor- eller trykluftaktuator kan monteres direkte.' },
    { id: 'sp_haandtag', lag: 'dele', navn: 'Håndtag', def: 'Med håndtaget drejes spjældet en kvart omgang fra lukket til åben. Det kan låses i yderstillingerne. Ved denne størrelse bliver kraften stor, og KSB anbefaler et gear i stedet.' },
    { id: 'tryktab', lag: 'tryk', begreb: 'tryktab', def: 'Helt åben giver spjældventilen et lille tryktab, men drøvler man med den, stiger tryktabet hurtigt, og kanten og foringen slides. Den bruges derfor til at lukke af, fx før og efter en pumpe, så pumpen kan skilles ad.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 180; // 1 enhed = 180 mm
    const gruppe = new T.Group();
    const FOR: Kile = [Math.PI / 2, (3 * Math.PI) / 2];
    // Drejede dele om rørets akse (x): lokal z → verdens x, lokal x → verdens −z, så kilen [π/2, 3π/2] er forsiden
    const vandret = new T.Group();
    vandret.rotation.y = Math.PI / 2;
    gruppe.add(vandret);
    // Drejede dele om akslen (y): lokal z → verdens y, lokal y → verdens −z, så kilen [π, 2π] er forsiden
    const lodret = new T.Group();
    lodret.rotation.x = -Math.PI / 2;
    gruppe.add(lodret);
    const LOD: Kile = [Math.PI, 2 * Math.PI];
    const omX = (pkt: [number, number][], mat: THREE.Material) => drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, { kile: FOR, segmenter: 96 });
    const omY = (pkt: [number, number][], mat: THREE.Material) => drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: LOD, segmenter: 48 });
    const h = L1 / 2;

    // Hus (100): ring om røret med fordybninger til foringens perler, hals op til topflangen, bundknast og to ører
    vandret.add(omX([[HUS_INDE, -h + 4], [HUS_INDE, h - 4], [PERLE_R, h - 4], [PERLE_R, h], [RING_R - 3, h], [RING_R, h - 3], [RING_R, -h + 3], [RING_R - 3, -h], [PERLE_R, -h], [PERLE_R, -h + 4]], m.hus));
    lodret.add(omY([[AKSEL_R + 2, HUS_INDE + 2], [HALS_R + 4, HUS_INDE + 2], [HALS_R + 4, RING_R + 4], [HALS_R, RING_R + 14], [HALS_R, H1 - H4 - 6], [HALS_R + 6, H1 - H4], [AKSEL_R + 2, H1 - H4]], m.hus));
    lodret.add(omY([[AKSEL_R + 2, -HUS_INDE - 2], [HALS_R + 4, -HUS_INDE - 2], [HALS_R + 4, -RING_R - 4], [HALS_R, -RING_R - 10], [HALS_R, -H2], [AKSEL_R + 3, -H2], [AKSEL_R + 3, -H2 + 10], [AKSEL_R + 1, -H2 + 10]], m.hus));
    const øreForm = new T.Shape();
    øreForm.absarc(0, 0, mm(19), 0, 2 * Math.PI, false);
    øreForm.holes.push(new T.Path().absarc(0, 0, mm(11), 0, 2 * Math.PI, true));
    const øreGeo = new T.ExtrudeGeometry(øreForm, { depth: mm(26), bevelEnabled: false, curveSegments: 32 });
    øreGeo.translate(0, 0, -mm(13));
    for (const a of ØRER) {
      // Øret og en bro ind til ringen i yz-planet ved vinklen a (målt fra +z mod +y)
      const g = new T.Group();
      g.rotation.x = -a; // +z drejes hen til vinklen a
      const øre = new T.Mesh(øreGeo, m.hus);
      øre.rotation.y = Math.PI / 2; // tykkelsen langs x
      øre.position.z = mm(ØRE_A);
      const bro = new T.Mesh(new T.BoxGeometry(mm(26), mm(30), mm(ØRE_A - RING_R + 12)), m.hus);
      bro.position.z = mm((ØRE_A + RING_R) / 2 - 10);
      g.add(øre, bro);
      gruppe.add(g);
    }

    // Foring (413, EPDM): boring, som spjældet tætner mod, og perler ud over flangefladerne
    vandret.add(omX([[FORING_R, -h - 2.5], [PERLE_R, -h - 2.5], [PERLE_R, -h + 4], [HUS_INDE, -h + 4], [HUS_INDE, h - 4], [PERLE_R, h - 4], [PERLE_R, h + 2.5], [FORING_R, h + 2.5]], m.foring));

    // Topflange F07 med fire huller og en O-ring om drivakslen under den
    const flangeForm = new T.Shape().absarc(0, 0, mm(F07.d / 2), 0, 2 * Math.PI, false);
    flangeForm.holes.push(new T.Path().absarc(0, 0, mm(AKSEL_R + 2), 0, 2 * Math.PI, true));
    for (let i = 0; i < 4; i++) {
      const v = Math.PI / 4 + (i * Math.PI) / 2;
      flangeForm.holes.push(new T.Path().absarc(mm((F07.k / 2) * Math.cos(v)), mm((F07.k / 2) * Math.sin(v)), mm(F07.hul / 2), 0, 2 * Math.PI, true));
    }
    const flangeGeo = new T.ExtrudeGeometry(flangeForm, { depth: mm(H4), bevelEnabled: false, curveSegments: 40 });
    const flange = new T.Mesh(flangeGeo, m.hus);
    flange.rotation.x = -Math.PI / 2; // tykkelsen langs y; formens y → verdens −z
    flange.position.y = mm(H1 - H4);
    gruppe.add(flange);
    lodret.add(oring(T, mm(AKSEL_R + 1.5), mm(1.2), mm(H1 - H4 - 4), m.gummi, LOD));

    // Glidelejer i halsen og bundknasten (300, polymer): en lang bøsning i halsen og en i bundknasten
    for (const [y0, y1] of [[RING_R + 10, H1 - H4 - 12], [-RING_R - 20, -RING_R - 4]]) {
      lodret.add(omY([[AKSEL_R, y0], [AKSEL_R + 2, y0], [AKSEL_R + 2, y1], [AKSEL_R, y1]], m.plast));
    }
    // Prop i bunden
    lodret.add(omY([[0.01, -H2 - 2], [AKSEL_R + 3, -H2 - 2], [AKSEL_R + 3, -H2 + 4], [0.01, -H2 + 4]], m.staalSnit));

    // Akslerne vises hele: drivaksel med firkant op gennem halsen, kort aksel forneden; begge ind i spjældets nav
    const aksel = (y0: number, y1: number) => {
      const g = new T.Mesh(new T.CylinderGeometry(mm(AKSEL_R), mm(AKSEL_R), mm(y1 - y0), 24), m.staal);
      g.position.y = mm((y0 + y1) / 2);
      return g;
    };
    gruppe.add(aksel(20, H1 - 1), aksel(-H2 + 4, -20));
    const firkant = new T.Mesh(new T.BoxGeometry(mm(S), mm(H3), mm(S)), m.staal);
    firkant.position.y = mm(H1 + H3 / 2);
    gruppe.add(firkant);

    // Spjæld: linseformet skive, tyk på midten og tynd ved kanten, med et nav langs akslen; drejet om y
    const spjæld = new T.Group();
    spjæld.rotation.y = ÅBEN;
    const linse = drej(T, [[0.01, -mm(12)], [mm(30), -mm(10)], [mm(60), -mm(6.5)], [mm(E1 / 2), -mm(3.5)], [mm(E1 / 2), mm(3.5)], [mm(60), mm(6.5)], [mm(30), mm(10)], [0.01, mm(12)]], m.alu, { segmenter: 96 }); // lyst, så skiven kan skelnes fra den mørke foring
    linse.rotation.y = Math.PI / 2; // skivens akse (lokal z) langs x, når spjældet er lukket
    const nav = new T.Mesh(new T.CylinderGeometry(mm(NAV_R), mm(NAV_R), mm(E1 - 12), 32), m.alu);
    spjæld.add(linse, nav);
    gruppe.add(spjæld);

    // Håndtag S+: tandet låseplade på topflangen, nav på firkanten og en arm, der står på langs af spjældet
    const håndtag = new T.Group();
    håndtag.position.y = mm(H1);
    // Armen peger mod −z, når spjældet er lukket, og mod −x, når det er åbent: låsepladen dækker den kvarte omgang
    // Låsepladen er en kvart skive med hakker i kanten, som armens lås falder i
    const pladeForm = new T.Shape().moveTo(0, 0);
    const N_HAK = 9;
    for (let i = 0; i <= 90; i++) {
      const v = Math.PI / 2 + (i * Math.PI) / 180; // formens vinkel; formens (x, y) → verdens (x, −z)
      const hak = i % (90 / N_HAK) === 0 && i > 0 && i < 90;
      const r = mm(hak ? 56 : 62);
      pladeForm.lineTo(r * Math.cos(v), r * Math.sin(v));
    }
    pladeForm.closePath();
    const pladeGeo = new T.ExtrudeGeometry(pladeForm, { depth: mm(3), bevelEnabled: false });
    const plade = new T.Mesh(pladeGeo, m.alu);
    plade.rotation.x = -Math.PI / 2; // tykkelsen langs y; formens y → verdens −z, så vinklerne π/2…π ligger bagud til venstre
    håndtag.add(plade);
    const arm = new T.Group();
    arm.rotation.y = Math.PI / 2 + ÅBEN; // armen ligger på langs af spjældets plan og peger bagud
    const navH = sekskant(T, mm(17), 0, mm(18), m.alu, mm(S / 2));
    navH.rotation.x = -Math.PI / 2;
    navH.position.y = mm(H3 - 4);
    // Armen stiger fra navet op til grebet
    const armL = HÅNDTAG_L - 10;
    const armY0 = H3 + 10;
    const armY1 = HÅNDTAG_H - H1 - 12;
    const stang = new T.Mesh(new T.BoxGeometry(mm(Math.hypot(armL, armY1 - armY0)), mm(7), mm(26)), m.alu);
    stang.position.set(mm(armL / 2 + 5), mm((armY0 + armY1) / 2), 0);
    stang.rotation.z = Math.atan2(armY1 - armY0, armL);
    const greb = new T.Mesh(new T.BoxGeometry(mm(90), mm(14), mm(30)), m.alu);
    greb.position.set(mm(HÅNDTAG_L - 50), mm(HÅNDTAG_H - H1 - 7), 0);
    arm.add(navH, stang, greb);
    håndtag.add(arm);
    gruppe.add(håndtag);

    // Væsken: langs røret på begge sider af det halvt åbne spjæld (den forreste side er skåret væk, så kun den
    // bagerste strøm er tegnet), lidt bag snitplanet
    const kurver: [number, number, number][][] = [];
    for (const y of [-38, 0, 38]) {
      const r = Math.sqrt(FORING_R * FORING_R - y * y) - 8;
      kurver.push([[-170, y, -0.75 * r], [-70, y, -0.85 * r], [-35, y, -0.95 * r], [10, y, -r], [55, y, -0.8 * r], [170, y, -0.7 * r]].map(([x, yy, z]) => [mm(x), mm(yy), mm(z)] as [number, number, number]));
    }
    const strøm = strømbånd(T, kurver, { start: TRYKFARVER.midt, slut: TRYKFARVER.midt, radius: mm(3), fart: 0.22, antal: 30, opacitet: 0.8 });
    gruppe.add(strøm.gruppe);

    gruppe.updateMatrixWorld(true);
    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    const armPunkt = new T.Vector3(mm(HÅNDTAG_L - 50), mm(HÅNDTAG_H - H1 - 1), 0).applyMatrix4(arm.matrixWorld);
    return {
      gruppe,
      ankre: {
        sp_hus: p(18, -RING_R + 6),
        sp_foring: p(-14, FORING_R + 4),
        sp_spjaeld: p(-NAV_R + 3, -40),
        sp_aksler: p(0, 150, AKSEL_R),
        sp_leje: p(AKSEL_R + 1, RING_R + 16),
        sp_flange: p(F07.d / 2 - 8, H1 - H4 / 2),
        sp_haandtag: armPunkt,
        tryktab: p(90, 0, -40),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      // Skråt forfra fra venstre: ind på snitfladen og på spjældets flade gennem den bortskårne forside
      kamera: { position: [-2.3, 1.9, 2.9], mål: [0, 0.3, -0.2] },
      opdater(t) {
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(-h, 0), retning: new T.Vector3(-1, 0, 0), dn: DN },
        ud: { punkt: p(h, 0), retning: new T.Vector3(1, 0, 0), dn: DN },
      },
    };
  },
};

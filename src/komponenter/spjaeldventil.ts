// Spjældventil med centreret spjæld og gummiforing KSB ISORIA 16, hus T1 (til montage mellem flanger), DN 150, med
// håndtag S+, tegnet efter KSB's type series booklet 8445.5/07-EN: de ydre mål fra tabel 12 og 13 (s. 15–16), delene
// fra snittegningen og styklisten (fig. 1 og tabel 11, s. 10–12). Snittet er ikke målfast, så husets, foringens og
// spjældets indre form er skaleret efter det; det står i kilde.antaget.
// Røret går langs x (strømning mod +x), akslen står lodret (y) med håndtaget foroven. Forsiden (z > 0) er skåret
// væk af snitplanet, så foringen, spjældet og akslerne kan ses. Spjældet er vist delvist åbent.
import type * as THREE from 'three';
import { materialer, sekskant, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra bookletten (tabel 12, DN 150, hus T1; tabel 13, håndtag S+). Mål i mm.
const L1 = 56; // indbygningslængde
const H1 = 194; // rørets akse → topflangens overside
const H2 = 129; // rørets akse → husets bund (T1)
const H4 = 12; // topflangens tykkelse (ISO 5211 F07)
const S = 14; // firkantens nøglevidde
const H3 = 16; // firkantens højde over flangen
const E1 = 144; // spjældets mål (aflæst som spjældets diameter)
const HÅNDTAG_L = 260; // l_2: håndtagets længde
const HÅNDTAG_H = 268; // h_2: rørets akse → håndtagets top
const DN = 150;

// Antaget (skaleret efter snittegningen)
const RING_R = 108; // husets yderradius omkring røret
const FORING_R = 74; // foringens inderradius (spjældet tætner mod den)
const ÅBEN = (40 * Math.PI) / 180; // spjældet er vist delvist åbent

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
    model: 'ISORIA 16, hus T1 (mellem flanger), DN 150, EPDM-foring, med håndtag S+',
    maal: [
      'Indbygningslængden og husets højde over og under rørets akse',
      'Topflangen efter ISO 5211, firkantens størrelse og højde',
      'Spjældets mål',
      'Håndtagets længde og højde',
    ],
    antaget: [
      'Snittegningen er ikke målfast: husets ring, foringens form og tykkelse, spjældets profil, akslernes diametre og lejernes placering er skaleret efter den',
      'Spjældet er vist delvist åbent, så man kan se, hvor væsken løber; i drift er ventilen enten helt åben eller lukket',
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
    { id: 'sp_hus', lag: 'dele', navn: 'Hus', def: 'Huset af støbejern spændes ind mellem to rørflanger med lange bolte. Det er kort, så ventilen fylder lidt i rørledningen.' },
    { id: 'sp_foring', lag: 'dele', navn: 'Gummiforing', def: 'En foring af gummi dækker husets inderside og går ud over flangefladerne, så den både tætner mod spjældet og mod rørflangerne. Væsken rører kun foringen og spjældet.' },
    { id: 'sp_spjaeld', lag: 'dele', navn: 'Spjæld', def: 'En rund skive, der drejes en kvart omgang. Lukket presser kanten mod foringen og tætner. Åben står den på langs i strømmen og giver kun lidt tryktab.' },
    { id: 'sp_aksler', lag: 'dele', navn: 'Aksler', def: 'Drivakslen foroven og akslen forneden holder spjældet. Drivakslen har en firkant, som håndtaget eller en aktuator sættes på.' },
    { id: 'sp_leje', lag: 'dele', navn: 'Lejer og O-ring', def: 'Glidelejer i halsen fører akslerne, og en O-ring tætner ved drivakslen, så væsken ikke siver ud.' },
    { id: 'sp_flange', lag: 'dele', navn: 'Topflange', def: 'Flangen foroven har et standardhulbillede, så et håndtag, et gear eller en motor- eller trykluftaktuator kan monteres direkte.' },
    { id: 'sp_haandtag', lag: 'dele', navn: 'Håndtag', def: 'Med håndtaget drejes spjældet en kvart omgang fra lukket til åben. Det kan låses i yderstillingerne.' },
    { id: 'tryktab', lag: 'tryk', begreb: 'tryktab', def: 'Helt åben giver spjældventilen et lille tryktab, men drøvler man med den, stiger tryktabet hurtigt, og kanten og foringen slides. Den bruges derfor til at lukke af, fx før og efter en pumpe, så pumpen kan skilles ad.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 180; // 1 enhed = 180 mm
    const gruppe = new T.Group();
    /** Lukket drejet del ud fra et profil [r, a] i mm om aksen akse (x eller y). */
    const drejet = (profil: [number, number][], mat: THREE.Material, akse: 'x' | 'y') => {
      const pkt = profil.map(([r, a]) => new T.Vector2(mm(r), mm(a)));
      pkt.push(pkt[0].clone());
      const g = new T.LatheGeometry(pkt, 64);
      if (akse === 'x') g.rotateZ(-Math.PI / 2);
      return new T.Mesh(g, mat);
    };
    const h = L1 / 2;

    // Hus (100): ring om røret, hals op til topflangen og en tap forneden
    const hus = new T.Group();
    hus.add(drejet([[FORING_R + 6, -h + 3], [RING_R, -h + 3], [RING_R, h - 3], [FORING_R + 6, h - 3]], m.hus, 'x'));
    hus.add(drejet([[12.5, RING_R - 8], [24, RING_R - 8], [24, H1 - H4], [12.5, H1 - H4]], m.hus, 'y'));
    hus.add(drejet([[9, -H2], [18, -H2], [18, -RING_R + 8], [9, -RING_R + 8]], m.hus, 'y'));
    const flange = new T.Mesh(new T.BoxGeometry(mm(90), mm(H4), mm(90)), m.hus);
    flange.position.y = mm(H1 - H4 / 2);
    hus.add(flange);
    const prop = drejet([[0.01, -H2 - 4], [9, -H2 - 4], [9, -H2 + 6], [0.01, -H2 + 6]], m.staalSnit, 'y');
    // Foring (413): gummiring i huset, der går ud over flangefladerne
    const foring = drejet([
      [FORING_R, -h], [RING_R - 10, -h], [RING_R - 10, -h + 3], [FORING_R + 6, -h + 3], [FORING_R + 6, h - 3],
      [RING_R - 10, h - 3], [RING_R - 10, h], [FORING_R, h],
    ], m.gummi, 'x');
    // Aksler (210, 213) med glidelejer (300) og O-ring (412); firkant over flangen
    const aksler = new T.Group();
    aksler.add(drejet([[0.01, 20], [11, 20], [11, H1 + 2], [0.01, H1 + 2]], m.staalSnit, 'y'));
    const firkant = new T.Mesh(new T.BoxGeometry(mm(S), mm(H3), mm(S)), m.staalSnit);
    firkant.position.y = mm(H1 + 2 + H3 / 2);
    aksler.add(firkant);
    aksler.add(drejet([[0.01, -H2 + 6], [8.5, -H2 + 6], [8.5, -20], [0.01, -20]], m.staalSnit, 'y'));
    const lejer = new T.Group();
    lejer.add(drejet([[11, H1 - H4 - 40], [12.5, H1 - H4 - 40], [12.5, H1 - H4 - 10], [11, H1 - H4 - 10]], m.plast, 'y'));
    lejer.add(drejet([[8.5, -RING_R + 10], [9, -RING_R + 10], [9, -RING_R + 30], [8.5, -RING_R + 30]], m.plast, 'y'));
    const oRing = new T.Mesh(new T.TorusGeometry(mm(12.5), mm(1.6), 8, 32), m.gummi);
    oRing.rotation.x = Math.PI / 2;
    oRing.position.y = mm(H1 - H4 - 4);
    lejer.add(oRing);
    // Spjæld (550): linseformet skive med nav om akslen, drejet ÅBEN fra lukket stilling
    const spjæld = new T.Group();
    spjæld.add(drejet([[0.01, -11], [30, -10], [E1 / 2, -3], [E1 / 2 + 1.5, 0], [E1 / 2, 3], [30, 10], [0.01, 11]], m.staalSnit, 'x'));
    spjæld.add(drejet([[0.01, -E1 / 2 + 2], [15, -E1 / 2 + 2], [15, E1 / 2 - 2], [0.01, E1 / 2 - 2]], m.staalSnit, 'y'));
    spjæld.rotation.y = ÅBEN;
    // Håndtag S+ på firkanten
    const håndtag = new T.Group();
    const arm = new T.Mesh(new T.BoxGeometry(mm(HÅNDTAG_L), mm(10), mm(28)), m.ramme);
    arm.position.set(mm(HÅNDTAG_L / 2 - 30), mm(HÅNDTAG_H - 20), 0);
    const nav = sekskant(T, mm(20), 0, mm(30), m.ramme);
    nav.rotation.x = -Math.PI / 2;
    nav.position.y = mm(H1 + 4);
    håndtag.add(arm, nav);
    håndtag.rotation.y = -(Math.PI / 2 - ÅBEN); // håndtaget står på tværs af røret, når spjældet er lukket
    gruppe.add(hus, prop, foring, aksler, lejer, spjæld, håndtag);

    // Væsken: deler sig om det delvist åbne spjæld
    const kurver: [number, number, number][][] = [-1, 1].map((s) =>
      [[-h - 90, s * 40, 0], [-h - 10, s * 45, 0], [0, s * 58, 0], [h + 10, s * 45, 0], [h + 90, s * 40, 0]].map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]));
    const strøm = strømbånd(T, kurver, { start: TRYKFARVER.lav, radius: mm(10), fart: 0.3, antal: 24, opacitet: 0.85 });
    gruppe.add(strøm.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        sp_hus: p(h - 3, -RING_R + 20),
        sp_foring: p(-h, FORING_R + 3),
        sp_spjaeld: p(-20, 40),
        sp_aksler: p(0, 150),
        sp_leje: p(0, H1 - H4 - 25),
        sp_flange: p(40, H1),
        sp_haandtag: p(0, HÅNDTAG_H - 12, -120),
        tryktab: p(h + 40, 50),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [2.3, 0.85, 1.9], mål: [0, 0.2, 0] },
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

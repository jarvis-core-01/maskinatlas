// PM-motor (permanentmagnet-synkronmotor til frekvensomformer) VEM IE4-PE1R 132 M4, fodmonteret, tegnet efter VEM's
// hovedkatalog over lavspændingsmaskiner: kapitel 12 om permanentmagnet-synkronmotorer (opbygningen: statoren fra
// grundserien K21R, rotoren er den drejede kortslutningsrotor med magneter af neodym-jern-bor limet uden på og
// bandageret; kun til frekvensomformer, ingen klassisk feltsvækning; data for typen) og kapitel 2 om standardmotorer
// (måltabellen for K21R 132 M, som typen er bygget på: akselhøjde, fødder og huller, rammens diameter, længde,
// akselende med kile og højden til klemkassens top).
// Statorens, rotorens og magneternes indre mål, lejerne og klemkassens dybde er antaget.
// Akslen ligger langs x i y = 0, z = 0. x = 0 er skulderen ved drivendens endeskjold; akselenden stikker ud mod +x, og
// ventilatoren sidder mod −x. Den øverste kvart mod beskueren (z > 0 og y > 0) er skåret væk. Rotoren og ventilatoren
// drejer; magneterne er skåret med snitplaner, så snittet står stille, mens rotoren drejer.
import type * as THREE from 'three';
import { drej, kugleleje, materialer, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra måltabellen for K21R 132 M (kapitel 2). Mål i mm.
const H = 132; // akselhøjde
const A = 216; // fodhullernes afstand på tværs
const AA = 50; // fodens bredde
const AB = 256; // fødderne i alt på tværs
const AC = 258; // rammens diameter over ribberne
const AD = 199; // aksen → klemkassens top
const B = 178; // fodhullernes afstand på langs
const BB = 218; // fødderne i alt på langs
const C = 89; // skulderen → første fodhul
const HA = 16; // fodens tykkelse
const K = 12; // fodhullerne
const L = 481; // samlet længde med akselende
const D = 38; // akselendens diameter
const E = 80; // akselendens længde
const F = 10; // kilens bredde
const GA = 41; // akslens underkant → kilens top
const LL = 145; // klemkassens længde
const AG = 156; // klemkassens bredde
// Antaget
const GD = 8; // kilens højde
const ES = 70; // kilens længde
const LEJE_D = { d: 40, D: 90, B: 23 }; // drivenden
const LEJE_N = { d: 40, D: 80, B: 18 }; // den anden ende
const R_RAMME = 116; // rammens krop inden for ribberne
const R_STATOR = 104; // statorens yderradius
const R_BORING = 70; // statorens boring
const LUFT = 0.8; // luftspalten
const T_BANDAGE = 1;
const T_MAGNET = 4;
const N_POL = 4; // firpolet: synkron ved tre tusind omdrejninger pr. minut ved hundrede hertz
const X_PAKKE0 = -265; // blikpakken
const X_PAKKE1 = -95;
const X_RAMME0 = -320; // rammens ende ved ventilatoren
const X_HAVE = L - E; // akselskulderen → ventilatorkappens ende

export const pmmotor: Komponent = {
  id: 'pmmotor',
  titel: 'PM-motor',
  beskrivelse: 'Permanentmagnet-synkronmotor til frekvensomformer, skåret op. Udvendig ligner den en asynkronmotor, og statoren er den samme, men rotoren har magneter af neodym-jern-bor limet uden på og holdt fast af en bandage. Rotoren drejer præcis med statorens felt uden slip, og motoren kan ikke startes direkte på nettet.',
  fag: 'Elektriske maskiner',
  kilde: {
    titel: 'Low voltage electrical machines, main catalogue: chapter permanent-magnet synchronous motors and chapter standard motors',
    udgiver: 'VEM',
    udgave: 'VMUK_NS02-112-EN',
    url: 'https://vem-group.com/files/downloads/kataloge/niederspannung/VEM-Hauptkatalog_KAP12_en.pdf',
    model: 'IE4-PE1R 132 M4 (på K21R 132 M)',
    maal: [
      'Opbygningen: statoren fra grundserien, rotoren er den drejede kortslutningsrotor med magneter limet uden på og bandageret (kapitlet om PM-motorer)',
      'Kun til frekvensomformer, ingen klassisk feltsvækning, induceret spænding proportional med omdrejningstallet, stjernekobling, ramme af gråt støbejern og data for typen (kapitlet om PM-motorer)',
      'Akselhøjde, fødder og fodhuller, rammens diameter, samlet længde, akselende med kile og klemkassens top og størrelse (måltabellen i kapitlet om standardmotorer)',
    ],
    antaget: [
      'Statorens, rotorens, magneternes og bandagens mål, luftspalten og viklingshovederne er antaget',
      'Lejerne, kilens længde og højde, klemkassens placering på langs og højde og endeskjoldenes form er antaget',
      'Ribbernes antal, ventilatoren og ventilatorkappen er tegnet som på en almindelig motor i samme serie',
    ],
    stykliste: 'Beskrivelsen og billederne af rotoren i kapitlet om PM-motorer',
  },
  dele: [
    { navn: 'Ramme med ribber og fødder', label: 'pm_ramme' },
    { navn: 'Stator med vikling', label: 'pm_stator' },
    { navn: 'Rotor med magneter', label: 'pm_rotor' },
    { navn: 'Bandage', label: 'pm_bandage' },
    { navn: 'Endeskjolde med lejer', label: 'pm_skjold' },
    { navn: 'Aksel med kile', label: 'pm_aksel' },
    { navn: 'Ventilator og kappe', label: 'pm_ventilator' },
    { navn: 'Klemkasse', label: 'pm_klemkasse' },
  ],
  labels: [
    { id: 'pm_stator', lag: 'dele', gruppe: 'PM-motor', navn: 'Stator', def: 'Statoren er den samme som i en asynkronmotor: en blikpakke med trefasede viklinger. Strømmen fra frekvensomformeren laver et felt, der drejer rundt med en hastighed bestemt af frekvensen.' },
    { id: 'pm_rotor', lag: 'dele', gruppe: 'PM-motor', navn: 'Rotor med magneter', def: 'Magneter af neodym-jern-bor sidder skiftevis med nord- og sydpol udad rundt om rotoren. De følger statorens felt og drejer præcis lige så hurtigt; der er intet slip og derfor næsten ingen tab i rotoren.' },
    { id: 'pm_bandage', lag: 'dele', gruppe: 'PM-motor', navn: 'Bandage', def: 'En bandage rundt om magneterne holder dem på plads mod centrifugalkraften.' },
    { id: 'pm_skjold', lag: 'dele', gruppe: 'PM-motor', navn: 'Endeskjolde og lejer', def: 'Endeskjoldene lukker rammen og bærer et kugleleje i hver ende.' },
    { id: 'pm_aksel', lag: 'dele', gruppe: 'PM-motor', navn: 'Aksel med kile', def: 'Akselenden med kilen overfører momentet til maskinen. Målene er de samme som på standardmotoren i samme ramme.' },
    { id: 'pm_ramme', lag: 'dele', gruppe: 'PM-motor', navn: 'Ramme', def: 'Rammen af gråt støbejern har ribber til køling og støbte fødder. Udvendig kan man ikke se forskel på en PM-motor og en asynkronmotor.' },
    { id: 'pm_ventilator', lag: 'dele', gruppe: 'PM-motor', navn: 'Ventilator', def: 'Ventilatoren på akslen blæser luft langs ribberne. Ved lavt omdrejningstal køler den dårligt.' },
    { id: 'pm_klemkasse', lag: 'dele', gruppe: 'PM-motor', navn: 'Klemkasse', def: 'Klemkassen sidder på toppen. Motoren er viklet til stjernekobling og skal tilsluttes en frekvensomformer, ikke direkte til nettet.' },
    { id: 'pm_n', lag: 'effekt', navn: 'Synkront omdrejningstal', symbol: 'n', enhed: 'omdr./min', def: 'Rotoren drejer med statorfeltet: omdrejningstallet pr. minut er tres gange frekvensen divideret med antallet af polpar. Frekvensomformeren bestemmer derfor hastigheden præcist.' },
    { id: 'pm_U', lag: 'effekt', navn: 'Induceret spænding', symbol: 'U_P', enhed: 'V', def: 'Magneterne inducerer en spænding i statorviklingen, der vokser med omdrejningstallet. Feltet kan ikke svækkes på den klassiske måde, kun lidt via strømmen fra omformeren, så spændingen sætter en grænse for den højeste hastighed.' },
    { id: 'pm_eta', lag: 'effekt', navn: 'Virkningsgrad', symbol: 'η', def: 'Uden strøm i rotoren er tabene små. Virkningsgraden er høj både ved fuld last og dellast, så motoren opfylder de høje effektklasser.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0), new T.Plane(new T.Vector3(0, -1, 0), 0)];
    const m = materialer(T, { x: snit, z: snit, kryds: true });
    const mm = (x: number) => x / 280; // 1 enhed = 280 mm
    const KILE: Kile = [Math.PI / 2, Math.PI]; // fjerner verdens z > 0 og y > 0 om en akse langs x
    const gruppe = new T.Group();
    const a = new T.Group();
    a.rotation.y = Math.PI / 2; // lokal z → verdens x; lokal x = verdens −z
    gruppe.add(a);
    const dr = (pkt: [number, number][], mat: THREE.Material, far: THREE.Object3D = a) => far.add(drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, { kile: KILE }));
    const skåret = { side: T.DoubleSide, clippingPlanes: snit, clipIntersection: true };
    const kobber = new T.MeshStandardMaterial({ color: 0xb87333, metalness: 0.5, roughness: 0.45, ...skåret });
    const blik = new T.MeshStandardMaterial({ color: 0x5f6672, metalness: 0.3, roughness: 0.6, ...skåret });
    const nord = new T.MeshStandardMaterial({ color: 0xc0392b, metalness: 0.4, roughness: 0.4, ...skåret });
    const syd = new T.MeshStandardMaterial({ color: 0x2e6fd8, metalness: 0.4, roughness: 0.4, ...skåret });
    const bandage = new T.MeshStandardMaterial({ color: 0xd9cfa8, metalness: 0.05, roughness: 0.7, ...skåret });
    const blikR = new T.MeshStandardMaterial({ color: 0x6a7280, metalness: 0.3, roughness: 0.6, ...skåret });
    const stålR = new T.MeshStandardMaterial({ color: 0xa7afb7, metalness: 0.7, roughness: 0.3, ...skåret });
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material) => {
      const g = new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0));
      g.translate(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      return new T.Mesh(g, mat);
    };

    // Rammen: krop med boring til statoren, ribber (ikke i bunden mellem fødderne) og fødder
    dr([[R_STATOR, X_RAMME0 + 20], [R_RAMME, X_RAMME0 + 20], [R_RAMME, -35], [R_STATOR, -35]], m.hus);
    const ribber = new T.Group();
    const nR = 24;
    for (let i = 0; i < nR; i++) {
      const v = (i / nR) * 2 * Math.PI;
      if (Math.abs(Math.sin(v) + 1) < 0.35) continue; // ingen ribber i bunden mellem fødderne
      if (Math.abs(Math.sin(v) - 1) < 0.2) continue; // ingen under klemkassen
      const rib = kasse(X_RAMME0 + 30, -45, -2.5, 2.5, 0, AC / 2 - R_RAMME + 2, m.hus);
      const g = new T.Group();
      g.rotation.x = -v;
      rib.position.z = mm(R_RAMME - 2);
      g.add(rib);
      ribber.add(g);
    }
    gruppe.add(ribber);
    const fødder = new T.Group();
    const xF0 = -C + (BB - B) / 2; // forreste fod, ydre kant
    for (const s of [-1, 1]) {
      fødder.add(kasse(-C - B - (BB - B) / 2, xF0, -H, -H + HA, s > 0 ? A / 2 - AA / 2 : -AB / 2, s > 0 ? AB / 2 : -A / 2 + AA / 2, m.hus));
      fødder.add(kasse(-C - B - (BB - B) / 2, xF0, -H + HA, -58, s * (A / 2 - 10) - 16, s * (A / 2 - 10) + 16, m.hus)); // soklen går op i rammen
    }
    const mørk = new T.MeshStandardMaterial({ color: 0x1b1f26, roughness: 0.9 });
    for (const s of [-1, 1]) {
      for (const x of [-C, -C - B]) {
        const hul = new T.Mesh(new T.CylinderGeometry(mm(K / 2), mm(K / 2), mm(HA + 1), 16), mørk);
        hul.position.set(mm(x), mm(-H + HA / 2), mm((s * A) / 2));
        fødder.add(hul);
      }
    }
    gruppe.add(fødder);
    // Løfteøje på toppen ved drivenden
    const øje = new T.Mesh(new T.TorusGeometry(mm(14), mm(5), 12, 32), m.staalSnit);
    øje.position.set(mm(-45), mm(R_RAMME + 22), 0);
    gruppe.add(øje, kasse(-53, -37, R_RAMME - 2, R_RAMME + 8, -6, 6, m.staalSnit));

    // Stator: blikpakke og viklingshoveder
    dr([[R_BORING, X_PAKKE0], [R_STATOR, X_PAKKE0], [R_STATOR, X_PAKKE1], [R_BORING, X_PAKKE1]], blik);
    for (const [x0, x1] of [[X_PAKKE0 - 38, X_PAKKE0], [X_PAKKE1, X_PAKKE1 + 38]]) dr([[R_BORING + 5, x0 + 7], [R_BORING + 12, x0], [R_STATOR - 10, x0], [R_STATOR - 5, x0 + 7], [R_STATOR - 5, x1], [R_BORING + 5, x1]], kobber);

    // Rotoren (drejer): blikpakke, magneter skiftevis nord og syd og en bandage uden om; den er skåret med snitplaner
    const rotor = new T.Group();
    gruppe.add(rotor);
    const rB = R_BORING - LUFT - T_BANDAGE; // magneternes yderside
    const rM = rB - T_MAGNET; // rotorkroppens yderside
    const omX = (profil: [number, number][], mat: THREE.Material) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.add(drej(T, profil.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, { segmenter: 96 }));
      rotor.add(g);
    };
    omX([[28, X_PAKKE0], [rM, X_PAKKE0], [rM, X_PAKKE1], [28, X_PAKKE1]], blikR);
    omX([[rB, X_PAKKE0], [rB + T_BANDAGE, X_PAKKE0], [rB + T_BANDAGE, X_PAKKE1], [rB, X_PAKKE1]], bandage);
    const polVinkel = (2 * Math.PI) / N_POL;
    const mellemrum = 0.08;
    for (let i = 0; i < N_POL; i++) {
      const a0 = i * polVinkel + mellemrum / 2;
      const a1 = (i + 1) * polVinkel - mellemrum / 2;
      const pkt: THREE.Vector2[] = [];
      for (let j = 0; j <= 24; j++) {
        const v = a0 + ((a1 - a0) * j) / 24;
        pkt.push(new T.Vector2(mm(rB * Math.cos(v)), mm(rB * Math.sin(v))));
      }
      for (let j = 24; j >= 0; j--) {
        const v = a0 + ((a1 - a0) * j) / 24;
        pkt.push(new T.Vector2(mm(rM * Math.cos(v)), mm(rM * Math.sin(v))));
      }
      if (T.ShapeUtils.isClockWise(pkt)) pkt.reverse();
      const magnet = new T.Mesh(new T.ExtrudeGeometry(new T.Shape(pkt), { depth: mm(X_PAKKE1 - X_PAKKE0), bevelEnabled: false }), i % 2 === 0 ? nord : syd);
      // Formen i (z, y) lægges om x-aksen: lokal x → verdens −z, lokal z → verdens x
      magnet.rotation.y = Math.PI / 2;
      magnet.position.x = mm(X_PAKKE0);
      rotor.add(magnet);
    }
    // Akslen med akselenden (drejer med rotoren)
    omX([[0.01, -X_HAVE + 4], [18, -X_HAVE + 4], [18, X_RAMME0], [LEJE_N.d / 2, X_RAMME0], [LEJE_N.d / 2, X_PAKKE0 - 18], [28, X_PAKKE0 - 18], [28, X_PAKKE1 + 18], [LEJE_D.d / 2, X_PAKKE1 + 18], [LEJE_D.d / 2, -4], [D / 2, -4], [D / 2, E], [0.01, E]], stålR);
    const G = GA - GD; // akslens underkant → kilesporets bund
    const kile = kasse(E - 5 - ES, E - 5, G - D / 2, G - D / 2 + GD, -F / 2, F / 2, stålR);
    rotor.add(kile);

    // Endeskjolde med lejer og tætning i drivenden
    dr([[LEJE_D.D / 2, -35], [R_RAMME + 4, -35], [R_RAMME + 4, -24], [R_STATOR + 7, -24], [R_STATOR + 7, -7], [52, -7], [52, 0], [LEJE_D.D / 2, 0]], m.hus);
    dr([[D / 2 + 0.5, -5], [LEJE_D.D / 2, -5], [LEJE_D.D / 2, 2], [D / 2 + 0.5, 2]], m.gummi);
    dr([[LEJE_N.D / 2, X_RAMME0], [R_RAMME + 4, X_RAMME0], [R_RAMME + 4, X_RAMME0 + 20], [R_STATOR + 7, X_RAMME0 + 20], [R_STATOR + 7, X_RAMME0 + 8], [LEJE_N.D / 2 + 8, X_RAMME0 + 8], [LEJE_N.D / 2 + 8, X_RAMME0 + 26], [LEJE_N.D / 2, X_RAMME0 + 26]], m.hus);
    a.add(kugleleje(T, m, { d: mm(LEJE_D.d), D: mm(LEJE_D.D), B: mm(LEJE_D.B), zMidt: mm(-4 - LEJE_D.B / 2 - 2), kile: KILE }).gruppe);
    a.add(kugleleje(T, m, { d: mm(LEJE_N.d), D: mm(LEJE_N.D), B: mm(LEJE_N.B), zMidt: mm(X_RAMME0 + 13), kile: KILE }).gruppe);
    // Ventilatorkappe med gitter i enden
    const xK = -X_HAVE;
    dr([[R_RAMME + 4, xK], [R_RAMME + 7, xK], [R_RAMME + 7, X_RAMME0 + 26], [R_RAMME + 4, X_RAMME0 + 26]], m.hus);
    dr([[26, xK], [R_RAMME + 7, xK], [R_RAMME + 7, xK + 3], [26, xK + 3]], m.hus);
    // Ventilatoren (drejer): nav og skovle bag endeskjoldet
    const ventilator = new T.Group();
    ventilator.position.x = mm(xK + 14);
    for (let i = 0; i < 9; i++) {
      const v = (i / 9) * 2 * Math.PI;
      const s = new T.Group();
      s.rotation.x = v;
      s.add(kasse(-7, 7, 22, R_RAMME - 4, -2, 2, m.plast));
      ventilator.add(s);
    }
    const nav = new T.Mesh(new T.CylinderGeometry(mm(22), mm(22), mm(18), 24), m.plast);
    nav.rotation.z = Math.PI / 2;
    ventilator.add(nav);
    gruppe.add(ventilator);

    // Klemkassen på toppen; den forreste halvdel er skåret væk med kvarten
    const xKl = -C - B / 2;
    gruppe.add(kasse(xKl - LL / 2, xKl + LL / 2, R_RAMME - 4, AD, -AG / 2, AG / 2, m.hus));
    gruppe.add(kasse(xKl - LL / 2 + 10, xKl + LL / 2 - 10, R_STATOR + 2, R_RAMME - 3, -45, 45, m.hus)); // soklen ned i rammen, over statoren

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        pm_stator: p(-200, (R_BORING + R_STATOR) / 2),
        pm_rotor: p(-160, (rM + rB) / 2),
        pm_bandage: p(-130, rB + T_BANDAGE),
        pm_skjold: p(-20, R_STATOR),
        pm_aksel: p(E - 20, D / 2),
        pm_ramme: p(-260, Math.sqrt((AC / 2) ** 2 - 90 ** 2), -90),
        pm_ventilator: p(xK + 14, 70),
        pm_klemkasse: p(xKl + LL / 2, AD - 20, -AG / 2),
        pm_n: p(E, 0),
        pm_U: p(-230, R_BORING),
        pm_eta: p(xKl - LL / 2, AD, -AG / 2),
      },
      kamera: { position: [0.62, 0.9, 2.5], mål: [-0.55, 0.05, 0] },
      opdater(t) {
        rotor.rotation.x = t * 1.5;
        ventilator.rotation.x = t * 1.5;
      },
      enhedPrMm: mm(1),
    };
  },
};

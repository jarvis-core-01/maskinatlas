// Asynkronmotor (trefaset kortslutningsmotor, IEC-ramme 160M, fodmonteret) WEG W22, tegnet efter WEG's tekniske
// katalog for W22 (Australien og New Zealand, R1 05/23): måltabellen for rammerne 160 til 200 (s. 28, med akselenden)
// og reservedelstegningen med delelisten for rammerne 132 til 200 (s. 36). Statorens, rotorens og ventilatorens indre
// mål står ikke i kataloget og er antaget; det står i kilde.antaget.
// Akslen ligger langs x i y = 0, z = 0. x = 0 er skulderen ved drivendens endeskjold; akselenden stikker ud mod +x, og
// ventilatoren sidder mod −x. Den øverste kvart mod beskueren (z > 0 og y > 0) er skåret væk. Ventilatoren drejer.
import type * as THREE from 'three';
import { drej, kugleleje, materialer, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra kataloget (W22, ramme 160M). Mål i mm.
const H = 160; // akselhøjde
const A = 254; // fodhullernes afstand på tværs
const AA = 64; // fodens bredde
const AB = 308; // fødderne i alt på tværs
const AC = 329; // rammens diameter over ribberne
const AD = 264; // aksen → klemkassens yderside
const B = 210; // fodhullernes afstand på langs
const BB = 254; // fødderne i alt på langs
const C = 108; // skulderen → første fodhul
const HA = 22; // fodens tykkelse
const HB = 79; // aksen → klemkassens underkant
const HD = 374; // underkanten → løfteøjets top
const HK = 100.5; // klemkassens dybde
const LL = 198; // klemkassens længde
const LM = 188; // klemkassens højde
const K = 14.5; // fodhullerne
const L = 598; // samlet længde med akselende
const D = 42; // akselendens diameter
const E = 110; // akselendens længde
const ES = 80; // kilens længde
const F = 12; // kilens bredde
const G = 37; // akslens underkant → bunden af kilesporet
const GD = 8; // kilens højde
const LEJE_D = { d: 45, D: 100, B: 25 }; // 6309 C3 i drivenden
const LEJE_N = { d: 45, D: 85, B: 19 }; // 6209 Z-C3 i den anden ende

// Antaget (efter reservedelstegningen)
const R_RAMME = 150; // rammens krop inden for ribberne
const R_STATOR = 135; // statorens yderradius (rammens boring)
const R_BORING = 90; // statorens boring
const LUFT = 0.6; // luftspalten
const X_PAKKE0 = -380; // blikpakken
const X_PAKKE1 = -110;
const X_RAMME0 = -440; // rammens ende ved ventilatoren
const X_HAVE = L - E; // akselskulderen → ventilatorkappens ende

export const asynkronmotor: Komponent = {
  id: 'asynkronmotor',
  titel: 'Asynkronmotor',
  beskrivelse: 'Trefaset asynkronmotor med kortsluttet rotor, skåret op: stator med viklinger, rotor med kortslutningsringe, aksel og lejer i endeskjoldene, ventilator og ventilatorkappe og klemkassen på siden.',
  fag: 'Elektriske maskiner',
  kilde: {
    titel: 'W22 Three-Phase Electric Motors, technical catalogue (Australia and New Zealand)',
    udgiver: 'WEG',
    udgave: 'R1 05/23',
    url: 'https://static.weg.net/medias/downloadcenter/h00/h9e/MKT-WMO-W22-Technical-Catalogue-Aus-R1-0523-web.pdf',
    model: 'W22 ramme 160M, fodmonteret (B3) med klemkassen på siden',
    maal: [
      'Akselhøjden, rammens diameter og den samlede længde',
      'Føddernes og fodhullernes placering, størrelse og tykkelse',
      'Akselendens diameter og længde og kilen',
      'Klemkassens placering og størrelse og løfteøjets højde',
      'Lejernes typer i begge ender',
    ],
    antaget: [
      'Statorens og rotorens diametre og længde, luftspalten, viklingshovederne og kortslutningsringene er antaget',
      'Endeskjoldene, ventilatoren, ventilatorkappen, ribbernes antal og klemkassens placering på langs er tegnet efter reservedelstegningen uden mål',
    ],
    stykliste: 'Reservedelstegningen med delelisten for rammerne til og med ramme 200 i kataloget',
  },
  dele: [
    { navn: 'Ramme med stator', label: 'am_ramme' },
    { navn: 'Stator med vikling', label: 'am_stator' },
    { navn: 'Rotor med aksel og kile', label: 'am_rotor' },
    { navn: 'Endeskjolde', label: 'am_skjold' },
    { navn: 'Lejer', label: 'am_leje' },
    { navn: 'Ventilator', label: 'am_ventilator' },
    { navn: 'Ventilatorkappe', label: 'am_kappe' },
    { navn: 'Klemkasse', label: 'am_klemkasse' },
  ],
  labels: [
    { id: 'am_stator', lag: 'dele', gruppe: 'Stator og rotor', navn: 'Stator med vikling', def: 'Statoren er en pakke af tynde, isolerede blikplader med viklinger i rillerne. Strømmen i de tre faser laver et magnetfelt, der drejer rundt med synkron hastighed.' },
    { id: 'am_vikling', lag: 'dele', gruppe: 'Stator og rotor', navn: 'Viklingshoveder', def: 'Kobbertrådene bøjer rundt uden for blikpakken. Viklingernes isolation tåler en bestemt temperatur; overophedning ældrer den hurtigt og giver til sidst kortslutning.' },
    { id: 'am_rotor', lag: 'dele', gruppe: 'Stator og rotor', navn: 'Rotor', def: 'Rotoren er en blikpakke med aluminiumsstænger, der er kortsluttet af en ring i hver ende. Det drejende felt inducerer strøm i stængerne, og strømmen og feltet giver drejningsmomentet.' },
    { id: 'am_luft', lag: 'dele', gruppe: 'Stator og rotor', navn: 'Luftspalte', def: 'Den smalle spalte mellem rotor og stator. Den skal være lige stor hele vejen rundt; er lejerne slidte, kan rotoren ramme statoren.' },
    { id: 'am_aksel', lag: 'dele', gruppe: 'Stator og rotor', navn: 'Aksel med kile', def: 'Akselenden med en kile overfører momentet til koblingen eller remskiven. Motor og maskine skal flugte, ellers slides lejerne og koblingen.' },
    { id: 'am_leje', lag: 'dele', gruppe: 'Stator og rotor', navn: 'Lejer', def: 'Et sporkugleleje i hver ende. Lejet i drivenden er størst, fordi det tager kraften fra koblingen eller remmen. Lejerne smøres med fedt gennem smørenipler efter et fast skema.' },
    { id: 'am_ramme', lag: 'dele', gruppe: 'Hus og køling', navn: 'Ramme med ribber', def: 'Rammen af støbejern holder statoren og har fødderne støbt med. Ribberne giver stor overflade, så varmen kan blæses væk.' },
    { id: 'am_skjold', lag: 'dele', gruppe: 'Hus og køling', navn: 'Endeskjolde', def: 'Endeskjoldene lukker rammen og bærer lejerne. En tætning om akslen holder vand og støv ude.' },
    { id: 'am_ventilator', lag: 'dele', gruppe: 'Hus og køling', navn: 'Ventilator', def: 'Ventilatoren sidder på akslen bag motoren og blæser luft hen over ribberne. Motoren køler derfor dårligere ved lavt omdrejningstal, fx med frekvensomformer.' },
    { id: 'am_kappe', lag: 'dele', gruppe: 'Hus og køling', navn: 'Ventilatorkappe', def: 'Kappen leder luften fra ventilatoren ud langs ribberne og beskytter mod ventilatoren. Er gitteret tilstoppet, bliver motoren varm.' },
    { id: 'am_klemkasse', lag: 'dele', gruppe: 'Hus og køling', navn: 'Klemkasse', def: 'Her sidder klemrækken, hvor forsyningskablet tilsluttes, og hvor viklingerne kobles i stjerne eller trekant. Kablet føres ind gennem forskruninger i bunden.' },
    { id: 'am_fod', lag: 'dele', gruppe: 'Hus og køling', navn: 'Fødder og løfteøje', def: 'Motoren boltes fast gennem hullerne i fødderne og løftes i øjet på toppen. Fødderne skal ligge plant, ellers bliver rammen skæv, når boltene spændes.' },
    { id: 'fuldlast', lag: 'effekt', begreb: 'fuldlast' },
    { id: 'effekt', lag: 'effekt', begreb: 'effekt' },
    { id: 'am_slip', lag: 'effekt', navn: 'Slip', symbol: 's', def: 'Rotoren drejer lidt langsommere end statorens magnetfelt; ellers ville der ikke blive induceret strøm i den. Forskellen i forhold til feltets hastighed er slippet. Det vokser med belastningen.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0), new T.Plane(new T.Vector3(0, -1, 0), 0)];
    const m = materialer(T, { x: snit, z: snit, kryds: true });
    const mm = (x: number) => x / 350; // 1 enhed = 350 mm
    const KILE: Kile = [Math.PI / 2, Math.PI]; // fjerner verdens z > 0 og y > 0 om en akse langs x
    const gruppe = new T.Group();
    const a = new T.Group();
    a.rotation.y = Math.PI / 2; // lokal z → verdens x; lokal x = verdens −z
    gruppe.add(a);
    const dr = (pkt: [number, number][], mat: THREE.Material) => a.add(drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, { kile: KILE }));
    const kobber = new T.MeshStandardMaterial({ color: 0xb87333, metalness: 0.5, roughness: 0.45, side: T.DoubleSide, clippingPlanes: snit, clipIntersection: true });
    const blik = new T.MeshStandardMaterial({ color: 0x5f6672, metalness: 0.3, roughness: 0.6, side: T.DoubleSide, clippingPlanes: snit, clipIntersection: true });
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material) => {
      const g = new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0));
      g.translate(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      return new T.Mesh(g, mat);
    };

    // Rammen: krop med boring til statoren, ribber (ikke i bunden mellem fødderne) og fødder
    dr([[R_STATOR, X_RAMME0 + 20], [R_RAMME, X_RAMME0 + 20], [R_RAMME, -40], [R_STATOR, -40]], m.hus);
    const ribber = new T.Group();
    const nR = 28;
    for (let i = 0; i < nR; i++) {
      const v = (i / nR) * 2 * Math.PI;
      if (Math.abs(Math.sin(v) + 1) < 0.35) continue; // ingen ribber i bunden mellem fødderne
      const rib = kasse(X_RAMME0 + 30, -50, -3, 3, 0, AC / 2 - R_RAMME + 2, m.hus);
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
      // Foden går fra lidt inden for hullet ud til den samlede bredde AB
      fødder.add(kasse(-C - B - (BB - B) / 2, xF0, -H, -H + HA, s > 0 ? A / 2 - (AB - A) / 2 : -AB / 2, s > 0 ? AB / 2 : -A / 2 + (AB - A) / 2, m.hus));
      fødder.add(kasse(-C - B - (BB - B) / 2, xF0, -H + HA, -R_RAMME + 45, s * 105 - 22, s * 105 + 22, m.hus));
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
    // Løfteøje på toppen
    const øje = new T.Mesh(new T.TorusGeometry(mm(18), mm(6), 12, 32), m.staalSnit);
    øje.position.set(mm(-215), mm(HD - H - 24), 0);
    gruppe.add(øje, kasse(-225, -205, R_RAMME - 2, HD - H - 42, -8, 8, m.staalSnit));

    // Stator: blikpakke og viklingshoveder; rotor med kortslutningsringe (står stille: den er rund)
    dr([[R_BORING, X_PAKKE0], [R_STATOR, X_PAKKE0], [R_STATOR, X_PAKKE1], [R_BORING, X_PAKKE1]], blik);
    for (const [x0, x1] of [[X_PAKKE0 - 45, X_PAKKE0], [X_PAKKE1, X_PAKKE1 + 45]]) dr([[R_BORING + 6, x0 + 8], [R_BORING + 14, x0], [R_STATOR - 12, x0], [R_STATOR - 6, x0 + 8], [R_STATOR - 6, x1], [R_BORING + 6, x1]], kobber);
    const rR = R_BORING - LUFT;
    dr([[30, X_PAKKE0], [rR, X_PAKKE0], [rR, X_PAKKE1], [30, X_PAKKE1]], blik);
    for (const [x0, x1] of [[X_PAKKE0 - 16, X_PAKKE0], [X_PAKKE1, X_PAKKE1 + 16]]) dr([[55, x0], [rR - 2, x0], [rR - 2, x1], [55, x1]], m.alu);
    // Akslen med akselenden og kilen
    dr([[0.01, X_RAMME0 - 46], [20, X_RAMME0 - 46], [20, X_RAMME0], [LEJE_N.d / 2, X_RAMME0], [LEJE_N.d / 2, X_PAKKE0 - 20], [30, X_PAKKE0 - 20], [30, X_PAKKE1 + 20], [LEJE_D.d / 2, X_PAKKE1 + 20], [LEJE_D.d / 2, -4], [D / 2, -4], [D / 2, E], [0.01, E]], m.staal);
    const kile = kasse(E - 5 - ES, E - 5, G - D / 2, G - D / 2 + GD, -F / 2, F / 2, m.staalSnit);
    gruppe.add(kile);
    // Endeskjolde med lejer og tætning i drivenden
    dr([[LEJE_D.D / 2, -40], [R_RAMME + 5, -40], [R_RAMME + 5, -28], [R_STATOR + 8, -28], [R_STATOR + 8, -8], [62, -8], [62, 0], [LEJE_D.D / 2, 0]], m.hus);
    dr([[D / 2 + 0.5, -6], [LEJE_D.D / 2, -6], [LEJE_D.D / 2, 2], [D / 2 + 0.5, 2]], m.gummi);
    dr([[LEJE_N.D / 2, X_RAMME0], [R_RAMME + 5, X_RAMME0], [R_RAMME + 5, X_RAMME0 + 20], [R_STATOR + 8, X_RAMME0 + 20], [R_STATOR + 8, X_RAMME0 + 8], [LEJE_N.D / 2 + 10, X_RAMME0 + 8], [LEJE_N.D / 2 + 10, X_RAMME0 + 30], [LEJE_N.D / 2, X_RAMME0 + 30]], m.hus);
    a.add(kugleleje(T, m, { d: mm(LEJE_D.d), D: mm(LEJE_D.D), B: mm(LEJE_D.B), zMidt: mm(-4 - LEJE_D.B / 2 - 2), kile: KILE }).gruppe);
    a.add(kugleleje(T, m, { d: mm(LEJE_N.d), D: mm(LEJE_N.D), B: mm(LEJE_N.B), zMidt: mm(X_RAMME0 + 15), kile: KILE }).gruppe);
    // Ventilatorkappe med gitter i enden
    const xK = -X_HAVE;
    dr([[R_RAMME + 8, xK], [R_RAMME + 12, xK], [R_RAMME + 12, X_RAMME0 + 30], [R_RAMME + 8, X_RAMME0 + 30]], m.hus);
    dr([[30, xK], [R_RAMME + 12, xK], [R_RAMME + 12, xK + 3], [30, xK + 3]], m.hus);
    // Ventilatoren (drejer): nav og skovle bag endeskjoldet
    const ventilator = new T.Group();
    ventilator.position.x = mm(xK + 14);
    for (let i = 0; i < 9; i++) {
      const v = (i / 9) * 2 * Math.PI;
      const s = new T.Group();
      s.rotation.x = v;
      const skovl = kasse(-8, 8, 26, R_RAMME - 4, -2.5, 2.5, m.plast);
      s.add(skovl);
      ventilator.add(s);
    }
    const nav = new T.Mesh(new T.CylinderGeometry(mm(26), mm(26), mm(20), 24), m.plast);
    nav.rotation.z = Math.PI / 2;
    ventilator.add(nav);
    gruppe.add(ventilator);

    // Klemkassen på siden bag aksen (hel), med to forskruninger i bunden
    const klemkasse = new T.Group();
    const zK0 = AD - HK; // klemkassen sidder på forsiden; den øverste halvdel er skåret væk med kvarten
    const zK1 = AD;
    const xKl = -C - B / 2;
    klemkasse.add(kasse(xKl - LL / 2, xKl + LL / 2, -HB, -HB + LM, zK1, zK0, m.hus));
    for (const dx of [-40, 40]) {
      const fs = new T.Mesh(new T.CylinderGeometry(mm(14), mm(14), mm(24), 16), m.staal);
      fs.position.set(mm(xKl + dx), mm(-HB - 12), mm((zK0 + zK1) / 2));
      klemkasse.add(fs);
    }
    gruppe.add(klemkasse);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        am_stator: p(-250, (R_BORING + R_STATOR) / 2),
        am_vikling: p(X_PAKKE1 + 25, R_STATOR - 20),
        am_rotor: p(-250, 60),
        am_luft: p(-200, R_BORING),
        am_aksel: p(E - 20, D / 2),
        am_leje: p(-4 - LEJE_D.B / 2 - 2, (LEJE_D.d + LEJE_D.D) / 4),
        am_ramme: p(-300, Math.sqrt((AC / 2) ** 2 - 40 ** 2), -40),
        am_skjold: p(-20, R_STATOR),
        am_ventilator: p(xK + 14, 80),
        am_kappe: p(xK + 30, Math.sqrt((R_RAMME + 12) ** 2 - 60 ** 2), -60),
        am_klemkasse: p(xKl, -HB / 2, zK1),
        am_fod: p(xF0 - 20, -H + HA, A / 2),
        fuldlast: p(xKl - LL / 2, -HB / 2, (zK0 + zK1) / 2),
        effekt: p(E, 0),
        am_slip: p(-250, R_BORING - 2),
      },
      kamera: { position: [0.7, 1.0, 2.9], mål: [-0.45, 0.05, 0] },
      opdater(t) {
        ventilator.rotation.x = t * 4;
      },
      enhedPrMm: mm(1),
    };
  },
};

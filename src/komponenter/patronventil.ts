// Patronventil (2-vejs indbygningsventil efter ISO 7368) Rexroth LC 16 A med dæmpenæse (arealforholdet 2 : 1) under
// styredækslet LFA 16 D, tegnet efter Rexroths datablad RE 21010 (udgave 2014-09): indbygningsboringen og tilslutningsmålene
// for størrelse 16 (s. 4–5), snittet med delene (s. 3: dæksel, bøsning, ring, ventilkegle med dæmpenæse og lukkefjeder),
// arealerne A1, A2, A3 og slaget (s. 8) og styredækslet LFA 16 D med fjernstyringsport X (s. 14).
// Ventilens akse er y; blokkens overside er y = 0, og boringen går ned i blokken. Port A er i bunden, port B går ud til
// venstre (−x). Snittet går gennem aksen (planet z = 0), og forsiden er skåret væk. Blok og dæksel er halvblokke; de drejede
// dele er tegnet med kile. Profilerne nedenfor er [radius, dybde] i mm.
import type * as THREE from 'three';
import { drej, fjeder, halvblok, materialer, oring, sekskant, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet: indbygningsboringen for størrelse 16 (s. 5). Mål i mm, dybder fra blokkens overside.
const D1 = 32; // boringen for bøsningen og ringen
const D2 = 16; // port A
const D3 = 16; // port B
const D4 = 25; // boringen for bøsningens nederste del
const H1 = 34; // port B's centrum
const H2 = 56; // boringens bund
const H3 = 43; // Ø32-boringen slutter
const H6 = 2; // overgangen fra Ø32 til Ø25
const H8 = 2; // fasen foroven
const L2 = 46; // dækselskruernes deling
// Styredækslet LFA 16 D (s. 14): side, højde, X-portens højde og skruehovedernes højde over dækslet
const DÆKSEL = { L1: 65, H1: 27, H2: 12, H4: 8 };
// Patronen LC 16 A (s. 8): arealerne A1 (sædet) og A3 (keglens top) i cm² og slaget i mm
const A1 = 1.89;
const A3 = 2.84;
const SLAG = 9;
// Afledt: sædets og keglens diameter ud af arealerne (Ø15,5 og Ø19,0)
const R_SÆDE = Math.sqrt((A1 * 100) / Math.PI);
const R_KEGLE = Math.sqrt((A3 * 100) / Math.PI);
// Antaget: målt op på snittet (s. 3), som ikke er målsat, og tilpasset boringen
const BLOK = { b: 96, h: 100 }; // blokken
const RING = { ind: 12, bund: 7 }; // ringen øverst i boringen
const R_FØRING = R_KEGLE + 0.1; // bøsningens føring for keglen (dybde 7 til 23)
const KAMMER = { r: 11.8, top: 23, bund: 43.5 }; // B-kammeret i bøsningen uden om keglen
const RILLE_B = { r: 14.5, top: 25, bund: 42 }; // bøsningens indknibning ud for port B
const VINDUE = [27, 41]; // vinduerne i bøsningen ud for port B
const SÆDE_D = 49; // sædekantens dybde
const KEGLE = { top: 14, kopBund: 38, kopR: 7.6, føringBund: 43, næseR: [7.4, 6.0], næseBund: 57.5 }; // dybder, lukket
const D_FJEDER = { r: 6, tråd: 1.1 };

export const patronventil: Komponent = {
  id: 'patronventil',
  titel: 'Patronventil',
  beskrivelse: 'To-vejs indbygningsventil skåret op: en ventilkegle i en bøsning, sat ned i en standardiseret boring i en blok og lukket med et styredæksel. Trykket i A og B løfter keglen, og trykket i styrekammeret over den lukker den; sådan kan én lille styreventil styre en stor oliestrøm. Olien kan løbe begge veje, fra A til B eller fra B til A.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: '2-way cartridge valve, directional function, type LC; LFA (data sheet)',
    udgiver: 'Bosch Rexroth (kopi hos Pneu-Hyd)',
    udgave: 'RE 21010, 2014-09',
    url: 'https://www.pneu-hyd.co.th/images/Products/rexroth-thailand/industrial-hydraulic/on-off-valves/2way-cartridge-valve/directional-function/cartridge-valve/re21010_2014-09.pdf',
    model: 'LC 16 A med dæmpenæse og arealforholdet 2 : 1 under styredækslet LFA 16 D',
    maal: [
      'Indbygningsboringen efter ISO-normen: boringernes diametre og dybder, port A og port B',
      'Dækselskruernes deling',
      'Styredækslets side og højde, X-portens højde og skruehovedernes højde over dækslet',
      'Arealerne på keglen: sædearealet og styrearealet, så sædets og keglens diameter kan regnes ud; ringarealet er forskellen',
      'Keglens slag',
      'Delene i snittet: dæksel, bøsning, ring, ventilkegle med dæmpenæse og lukkefjeder',
    ],
    antaget: [
      'Bøsningens, ringens og keglens form, vinduerne mod port B, O-ringene og fjederen er tegnet efter snittet, som ikke er målsat',
      'Ringens opgave og O-ringenes placering er læst ud af snittet',
      'Blokkens størrelse og kanalen i dækslet fra X-porten ned til fjederkammeret',
      'Dækslet er tegnet uden typeskilt og dyse; kun de to bageste af de fire skruer ses, fordi forsiden er skåret væk',
    ],
    stykliste: 'Delene i snittet på side tre: dæksel, bøsning, ring, ventilkegle med dæmpenæse og lukkefjeder; keglen fås også uden dæmpenæse',
  },
  dele: [
    { navn: 'Styredæksel', label: 'pv_daeksel' },
    { navn: 'Bøsning', label: 'pv_boesning' },
    { navn: 'Ring', label: 'pv_ring' },
    { navn: 'Ventilkegle', label: 'pv_kegle' },
    { navn: 'Dæmpenæse', label: 'pv_kegle' },
    { navn: 'Lukkefjeder', label: 'pv_fjeder' },
  ],
  labels: [
    { id: 'pv_blok', lag: 'dele', gruppe: 'Blok og dæksel', navn: 'Blok med indbygningsboring', def: 'Boringen er standardiseret, så patroner fra forskellige producenter passer. Mange patroner sidder i én blok og danner tilsammen et kompakt ventilsystem.' },
    { id: 'pv_daeksel', lag: 'dele', gruppe: 'Blok og dæksel', navn: 'Styredæksel', def: 'Dækslet lukker boringen og fører styreolien fra X-porten ned over keglen. Der kan sidde en dyse i kanalen, så ventilen lukker og åbner blødere.' },
    { id: 'pv_bolte', lag: 'dele', gruppe: 'Blok og dæksel', navn: 'Skruer', def: 'Fire skruer holder dækslet nede mod trykket i boringen.' },
    { id: 'pv_boesning', lag: 'dele', gruppe: 'Patron', navn: 'Bøsning', def: 'Bøsningen fører keglen foroven og har sædet forneden. Imellem er et kammer med vinduer ud mod port B.' },
    { id: 'pv_ring', lag: 'dele', gruppe: 'Patron', navn: 'Ring', def: 'Ringen ligger øverst i boringen under dækslet og holder bøsningen nede.' },
    { id: 'pv_kegle', lag: 'dele', gruppe: 'Patron', navn: 'Ventilkegle', def: 'Keglen er hul og har fjederen indeni. Den lukker tæt mod sædet, og dæmpenæsen forneden stikker ned i sædet og dæmper keglens bevægelse, når den åbner og lukker.' },
    { id: 'pv_fjeder', lag: 'dele', gruppe: 'Patron', navn: 'Lukkefjeder', def: 'Fjederen holder keglen lukket, når der ikke er tryk. Dens kraft bestemmer det lille åbningstryk.' },
    { id: 'pv_oring', lag: 'dele', gruppe: 'Patron', navn: 'O-ringe', def: 'O-ringene tætner ringen og bøsningen mod boringen, så A, B og styrekammeret er skilt fra hinanden.' },
    { id: 'pv_areal', lag: 'tryk', navn: 'Arealer på keglen', def: 'Trykket i A virker på sædearealet og trykket i B på ringarealet; begge prøver at løfte keglen. Trykket i styrekammeret virker på hele toppen og lukker sammen med fjederen. Aflastes styrekammeret, åbner ventilen. Er styretrykket mindst lige så højt som trykket i A og i B, lukker keglen tæt.' },
    { id: 'pv_x', lag: 'tryk', navn: 'Fjernstyringsport X', def: 'X fører til styrekammeret over keglen. En styreventil, der sidder for sig, sender tryk til X eller aflaster den; så styrer en lille ventil en stor strøm mellem A og B.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 20; // 1 enhed = 20 mm
    const gruppe = new T.Group();
    gruppe.position.y = mm(30);
    const helt = m.hus.clone();
    helt.clippingPlanes = [];
    const dækselMat = m.fod.clone();
    dækselMat.clippingPlanes = [];
    // Drejede dele om aksen (y): lokal z → y, lokal y → −z, så kilen [π, 2π] er forsiden. Profilet er [r, dybde].
    const LOD: Kile = [Math.PI, 2 * Math.PI];
    const omY = (pkt: [number, number][], mat: THREE.Material, kile: Kile = LOD, far: THREE.Object3D = gruppe) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.add(drej(T, pkt.map(([r, d]) => [mm(r), -mm(d)] as [number, number]), mat, { kile, segmenter: 64 }));
      far.add(g);
      return g;
    };
    const oringY = (rMidt: number, rSnor: number, d: number) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.add(oring(T, mm(rMidt), mm(rSnor), -mm(d), m.gummi, LOD));
      gruppe.add(g);
    };
    const rund = (r: number, a: number) => (Math.abs(a) < r ? Math.sqrt(r * r - a * a) : 0);

    // Boringens radius i dybden d (fasen foroven, Ø32, overgangen, Ø25, port A)
    const rBoring = (d: number) => {
      if (d < 0) return 0;
      if (d < H8) return D1 / 2 + (H8 - d);
      if (d < H3) return D1 / 2;
      if (d < H3 + H6) return D1 / 2 - ((D1 - D4) / 2) * ((d - H3) / H6);
      if (d < H2) return D4 / 2;
      return D2 / 2;
    };
    // Blokken: bageste halvdel med indbygningsboringen, port B ud til venstre og port A ned
    gruppe.add(halvblok(T, {
      x: [-mm(BLOK.b / 2), mm(BLOK.b / 2)], y: [-mm(BLOK.h), 0], tykkelse: mm(BLOK.b / 2), trin: mm(0.6),
      dybde: (u, v) => {
        const x = u / mm(1);
        const d = -v / mm(1);
        let dd = rund(rBoring(d), x);
        if (x < 0) dd = Math.max(dd, rund(D3 / 2, d - H1));
        return mm(dd);
      },
    }, helt));
    // Styredækslet: bageste halvdel med kanalen fra X-porten (højre side) ind til midten og ned til fjederkammeret
    gruppe.add(halvblok(T, {
      x: [-mm(DÆKSEL.L1 / 2), mm(DÆKSEL.L1 / 2)], y: [0, mm(DÆKSEL.H1)], tykkelse: mm(DÆKSEL.L1 / 2), trin: mm(0.5),
      dybde: (u, v) => {
        const x = u / mm(1);
        const y = v / mm(1);
        let dd = x > 0 ? rund(3, y - DÆKSEL.H2) : 0;
        if (y < DÆKSEL.H2) dd = Math.max(dd, rund(2.6, x));
        if (y < 3) dd = Math.max(dd, rund(8, x)); // fordybningen, fjederen hviler i
        return mm(dd);
      },
    }, dækselMat));
    // Skruerne: hovederne oven på dækslet (de to bageste ses)
    for (const sx of [-1, 1]) {
      const skrue = sekskant(T, mm(7.5), 0, mm(DÆKSEL.H4), m.staal);
      skrue.rotation.x = -Math.PI / 2;
      skrue.position.set(mm((sx * L2) / 2), mm(DÆKSEL.H1), -mm(L2 / 2));
      gruppe.add(skrue);
    }

    // Ringen øverst i boringen med O-ring udvendig
    omY([[RING.ind, 0], [D1 / 2, 0], [D1 / 2, 2.5], [13.9, 2.5], [13.9, 4.5], [D1 / 2, 4.5], [D1 / 2, RING.bund], [RING.ind, RING.bund]], m.leje);
    oringY(14.95, 1, 3.5);
    // Bøsningen, øverste del: føringen for keglen, O-ring over port B og indknibningen ud for B
    omY([
      [R_FØRING, RING.bund], [D1 / 2, RING.bund], [D1 / 2, 18.8], [13.6, 18.8], [13.6, 21.2], [D1 / 2, 21.2], [D1 / 2, RILLE_B.top],
      [RILLE_B.r, RILLE_B.top], [RILLE_B.r, VINDUE[0]], [KAMMER.r, VINDUE[0]], [KAMMER.r, KAMMER.top], [R_FØRING, KAMMER.top],
    ], m.staalSnit);
    // Bøsningen, nederste del: under vinduerne, ned i Ø25-boringen med O-ring, kammerets bund og sædet
    omY([
      [KAMMER.r, VINDUE[1]], [RILLE_B.r, VINDUE[1]], [RILLE_B.r, RILLE_B.bund], [D1 / 2, RILLE_B.bund], [D1 / 2, H3], [D4 / 2, H3 + H6],
      [D4 / 2, 50.9], [10.4, 50.9], [10.4, 53.1], [D4 / 2, 53.1], [D4 / 2, H2], [R_SÆDE, H2], [R_SÆDE, SÆDE_D], [10, 46.5], [10, KAMMER.bund], [KAMMER.r, KAMMER.bund],
    ], m.staalSnit);
    oringY(14.75, 1.1, 20);
    oringY(11.4, 1, 52);
    // Stolperne mellem vinduerne (to i den bageste halvdel; kilen er det, der skal væk)
    for (const midt of [Math.PI / 4, (3 * Math.PI) / 4]) {
      omY([[KAMMER.r, VINDUE[0]], [RILLE_B.r, VINDUE[0]], [RILLE_B.r, VINDUE[1]], [KAMMER.r, VINDUE[1]]], m.staalSnit, [midt + 0.42, midt - 0.42 + 2 * Math.PI]);
    }

    // Ventilkeglen (bevæger sig, derfor orange): kop med fjederen indeni, føringsdel, kegle mod sædet og dæmpenæse.
    // Keglefladen går gennem sædekanten (R_SÆDE, SÆDE_D), så keglen ligger an mod sædet, når den er lukket.
    const kegle = new T.Group();
    gruppe.add(kegle);
    const hæld = (SÆDE_D - KEGLE.føringBund) / (R_KEGLE - R_SÆDE);
    omY([
      [KEGLE.kopR, KEGLE.top], [R_KEGLE, KEGLE.top], [R_KEGLE, KEGLE.føringBund], [KEGLE.næseR[0], KEGLE.føringBund + (R_KEGLE - KEGLE.næseR[0]) * hæld],
      [KEGLE.næseR[1], KEGLE.næseBund], [0.01, KEGLE.næseBund], [0.01, KEGLE.kopBund], [KEGLE.kopR, KEGLE.kopBund],
    ], m.roterende, LOD, kegle);
    // Lukkefjederen fra kopbunden op i dækslets fordybning
    const fjederGruppe = new T.Group();
    fjederGruppe.rotation.x = -Math.PI / 2;
    gruppe.add(fjederGruppe);
    let fjederMesh: THREE.Object3D | null = null;
    const bygFjeder = (løft: number) => {
      if (fjederMesh) {
        fjederGruppe.remove(fjederMesh);
        fjederMesh.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
      }
      fjederMesh = fjeder(T, mm(D_FJEDER.r), mm(D_FJEDER.tråd), mm(-KEGLE.kopBund + løft + D_FJEDER.tråd), mm(3 - D_FJEDER.tråd), 6.5, m.fjeder, LOD);
      fjederGruppe.add(fjederMesh);
    };

    // Olien: fra A op forbi dæmpenæsen og sædet, ud i kammeret og gennem vinduerne til B (kun når ventilen er åben).
    // Tre bånd i venstre side, hvor port B er; på højre side løber olien rundt om bøsningen bag snittet.
    const P = (pk: [number, number][]) => pk.map(([x, d]) => [mm(x), -mm(d), mm(0.8)] as [number, number, number]);
    const strøm = strømbånd(T, [0, 1, 2].map((i) => P([
      [-2.2 - i * 1.6, BLOK.h + 10], [-2.2 - i * 1.6, 62], [-6.4 - i * 0.35, 51], [-8.3 - i * 0.4, 46.5], [-10.2 - i * 0.4, 40.5 - i * 1.2],
      [-13.1, 36 - i * 2], [-15.2, 35.5 - i * 2.4], [-24, 36.5 - i * 2.5], [-BLOK.b / 2 - 12, 36.5 - i * 2.5],
    ])), { start: TRYKFARVER.høj, midt: TRYKFARVER.midt, slut: TRYKFARVER.lav, midtVed: 0.5, radius: mm(1.1), fart: 0.25, antal: 14, opacitet: 0.9 });
    gruppe.add(strøm.gruppe);

    const p = (x: number, d: number, z = 0) => new T.Vector3(mm(x), mm(30 - d), mm(z));
    const ankre: Record<string, THREE.Vector3> = {
      pv_blok: p(-BLOK.b / 2 + 10, BLOK.h - 15),
      pv_daeksel: p(-DÆKSEL.L1 / 2 + 8, -DÆKSEL.H1 + 6),
      pv_bolte: p(L2 / 2, -DÆKSEL.H1 - DÆKSEL.H4, -L2 / 2),
      pv_boesning: p(D1 / 2 - 1.5, 12),
      pv_ring: p((D1 / 2 + RING.ind) / 2, 1.5),
      pv_kegle: p(R_KEGLE - 1, 0),
      pv_fjeder: p(-D_FJEDER.r, 0),
      pv_oring: p(-14.75, 20),
      pv_areal: p(-8.4, 0, 0.8),
      pv_x: p(DÆKSEL.L1 / 2 - 6, -DÆKSEL.H2, 0.5),
    };
    const sæt = (løft: number) => {
      kegle.position.y = mm(løft);
      bygFjeder(løft);
      strøm.gruppe.visible = løft > 0.7 * SLAG; // banerne passer til en ventil, der er godt åben
      ankre.pv_kegle.copy(p(R_KEGLE - 1, KEGLE.top + 6 - løft));
      ankre.pv_fjeder.copy(p(-D_FJEDER.r, (KEGLE.kopBund - løft) / 2));
      ankre.pv_areal.copy(p(-(R_KEGLE + R_SÆDE) / 2, KEGLE.føringBund + 2.5 - løft, 0.8));
    };
    sæt(SLAG);

    return {
      gruppe,
      ankre,
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [3.6, 3.8, 12.0], mål: [0, -0.2, -0.3] },
      // Ventilen åbner og lukker langsomt: styrekammeret aflastes, og keglen løfter sig; så lukker trykket i X den igen
      opdater(t) {
        const åben = 0.5 + 0.5 * Math.tanh(3 * Math.sin(0.4 * t));
        sæt(SLAG * åben);
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        A: { punkt: p(0, BLOK.h), retning: new T.Vector3(0, -1, 0), dn: D2 },
        B: { punkt: p(-BLOK.b / 2, H1), retning: new T.Vector3(-1, 0, 0), dn: D3 },
      },
    };
  },
};

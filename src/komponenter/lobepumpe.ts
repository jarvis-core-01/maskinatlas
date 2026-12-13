// Lobepumpe (rotorpumpe med fire lapper på hver rotor) Alfa Laval SX1/005 med vandrette porte og drivakslen øverst,
// tegnet efter Alfa Lavals instruktionsbog for SX-serien (200007900-5-EN-GB, 2026-09): rotorernes diameter og længde og
// spalterne (afsnit 6.6), slagvolumen, portboring og tilslutning (6.5) og styklisten med sprængtegningen (8.1); og
// produktbladet for SX: firelappede rotorer og målskitsen med akseafstand, akselende, porte, højde, længde og fod.
// Akserne: x vandret med indløbet til venstre (−x) og udløbet til højre, y lodret med pumpens midte mellem akslerne i
// y = 0, z langs akslerne med rotorernes midte i z = 0 og dækslet mod +z; gearkassen ligger mod −z.
// Rotorhuset er helt, og dækslet er tegnet gennemsigtigt, så rotorerne ses. Bag rotorhuset er bagvæg, hals og gearkasse
// skåret over i planet x = 0 gennem begge aksler (højre halvdel fjernet), så tætninger, lejer og begge tandhjul i
// indgreb ses; bagvæggens forreste tre mm er hele, så kammeret er lukket bagtil. Aksler, rotorer og tandhjul er hele.
import type * as THREE from 'three';
import { drej, materialer, modUret, sekskant, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra instruktionsbogen (SX1/005 til seks bar): rotorernes mindste diameter og længde og spalterne (afsnit 6.6)
const D_ROTOR = 57.85;
const L_ROTOR = 28.9;
const SPALTE = { for: 0.11, bag: 0.05, radial: 0.16, indgreb: 0.06 };
const PORT_BORING = 22; // portenes boring; tilslutningen er DN25
// Fra produktbladet: målskitsen for vandrette porte (SX1/005) og fire lapper på hver rotor
const LAPPER = 4;
const C = 114 - 67; // akseafstanden: HT − HB = 47 mm (og X = 23,5 i skitsen for lodrette porte)
const PORT_B = 95; // portenes endeflade fra midten
const MIDTE_OVER_FOD = 90.5; // C: pumpens midte over foden
const TOP = 189 - MIDTE_OVER_FOD; // D: højden til toppen af påfyldningsproppen
const FOD = { E: 10, S: 100, T: 80, U: 10, P: 80, M: 29.5, R: 100, Q: 10 }; // fodens tykkelse, bredde, huller og placering
const AKSEL = { F: 16, G: 40, J: 30, K: 5 }; // akselendens diameter og længde, kilens længde og bredde
const L_TOTAL = 283; // fra hættemøtrikkerne til akselenden
const AKSELENDE = -(FOD.M + FOD.P + 124); // M + P + N bag portenes midte
const FORAN = L_TOTAL + AKSELENDE; // hættemøtrikkernes top foran portenes midte (49,5)
// Antaget: omrids, tykkelser og placering af delene inde i gearkassen (målskitsen i produktbladet er ikke målfast)
const HUS = { b: 124, h: 160, r: 40 }; // rotorhusets omrids set forfra
const BAGVÆG = 10; // rotorhusets bagvæg med akseltætningerne
const HALS = { b: 84, h: 130, r: 30, bag: -58.8 }; // halsen mellem rotorhus og gearkasse
const GEAR = { b: 110, y: [-80.5, 79.5], r: 25, væg: 8, bag: AKSELENDE + AKSEL.G }; // gearkassens hus; bagfladen ved akselenden − G
const DÆKSEL_T = FORAN - 13 - (L_ROTOR / 2 + SPALTE.for); // dækslets tykkelse: møtrikkerne er tretten mm høje
// Koniske rullelejer (kegle og skål som i instruktionsbogen; størrelsen som 32004 X er antaget) og deres midte: det
// forreste flugter med lejepartiets forside, og afstandsbøsningen mellem skålene er fyrre mm lang
const LEJE = { d: 20, D: 42, B: 15, for: HALS.bag - 7.5, bag: HALS.bag - 7.5 - 15 - 40 };
const TANDHJUL = { m: 1, z: 47, z0: -160, z1: -148 }; // synkroniseringstandhjul: modul og tandtal giver akseafstanden
const AKSEL_D = 20; // akslen inde i pumpen

export const lobepumpe: Komponent = {
  id: 'lobepumpe',
  titel: 'Lobepumpe',
  beskrivelse: 'Fortrængningspumpe med to rotorer med fire lapper hver, der drejer modsat hinanden uden at røre. Væsken følger med i lommerne mellem lapperne og husets væg, fra sugesiden rundt til tryksiden. Tandhjul i gearkassen holder rotorerne i takt. Pumpen er skånsom mod væsken og kan gøres ren, derfor bruges den til fødevarer, medicin og plejeprodukter.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'Alfa Laval SX Rotary lobe pumps, Instruction Manual',
    udgiver: 'Alfa Laval',
    udgave: '200007900-5-EN-GB, 2026-09',
    url: 'https://assets.alfalaval.com/documents/p7d3b566a/alfa-laval-ese00915-sx-range-rotarylobepumps-manual-en-gb.pdf',
    model: 'SX1/005 med vandrette porte og drivakslen øverst',
    maal: [
      'Rotorernes diameter og længde og spalterne til huset, til dækslet, til bagvæggen og mellem rotorerne',
      'Slagvolumen pr. omdrejning og portenes boring og tilslutning',
      'Fra produktbladet: fire lapper på hver rotor',
      'Fra produktbladets målskitse: akseafstanden, akselendens diameter og længde med kile, portenes afstand fra midten, højden og længden og foden med huller',
      'Delene fra styklisten: gearkasse, rotorhus, dæksel med hættemøtrikker, rotorer, rotormøtrikker, aksler, lejer med afstandsbøsning og lejemøtrik, tandhjul med klemplader, læbetætninger, påfyldningsprop og fod',
      'At lejerne er koniske rullelejer, der spændes med lejemøtrikken, og at den ene rotor sættes en halv lap drejet i forhold til den anden',
    ],
    antaget: [
      'Rotorprofilen: lappernes spidser er cirkelbuer, og bunden mellem dem er regnet ud, så de to rotorer passer i hinanden; med diameteren og akseafstanden fra Alfa Laval giver den et slagvolumen tæt på tabellens',
      'Rotorhusets, halsens og gearkassens omrids, dækslets tykkelse og placeringen af lejer og tandhjul; målskitsen i produktbladet er ikke målfast',
      'Lejernes størrelse, at de sidder ryg mod ryg, og afstandsbøsningens længde; tandhjulene er tegnet med lige tænder og den mekaniske akseltætning som to ringe',
      'Portene ender i clamp-studse; dækslet er tegnet gennemsigtigt, så rotorerne ses',
    ],
    stykliste: 'Styklisten og sprængtegningen for de mindste størrelser i instruktionsbogens afsnit om reservedele',
    bilag: [
      {
        titel: 'Alfa Laval SX Rotary Lobe Pump, product leaflet',
        udgiver: 'Alfa Laval',
        udgave: 'Product leaflet, SX',
        url: 'https://assets.alfalaval.com/documents/pb2569c90/alfa-laval-sx-product-leaflet-en.pdf',
        brugtTil: 'Fire lapper på rotorerne og målskitsen for pumpen uden motor med vandrette porte',
      },
    ],
  },
  dele: [
    { navn: 'Gearkasse', label: 'lp_gearkasse' },
    { navn: 'Gearkassedæksel', label: 'lp_gearkasse' },
    { navn: 'Rotorhus', label: 'lp_rotorhus' },
    { navn: 'Rotorhusdæksel', label: 'lp_daeksel' },
    { navn: 'Hættemøtrikker', label: 'lp_daeksel' },
    { navn: 'Rotorer', label: 'lp_rotor' },
    { navn: 'Rotormøtrikker', label: 'lp_moetrik' },
    { navn: 'Drivaksel', label: 'lp_aksel' },
    { navn: 'Medløberaksel', label: 'lp_aksel' },
    { navn: 'Lejer', label: 'lp_leje' },
    { navn: 'Afstandsbøsninger', label: 'lp_leje' },
    { navn: 'Lejemøtrikker', label: 'lp_leje' },
    { navn: 'Synkroniseringstandhjul', label: 'lp_tandhjul' },
    { navn: 'Klemplader', label: 'lp_tandhjul' },
    { navn: 'Læbetætninger', label: 'lp_laebe' },
    { navn: 'Mekaniske akseltætninger', label: 'lp_rotorhus' },
    { navn: 'Påfyldningsprop', label: 'lp_gearkasse' },
    { navn: 'Fod', label: 'lp_fod' },
  ],
  labels: [
    { id: 'lp_rotorhus', lag: 'dele', gruppe: 'Pumpehoved', navn: 'Rotorhus med akseltætninger', def: 'Huset med det ottetalsformede kammer, rotorerne drejer i, og indløb og udløb ud for midten mellem dem. Væggen følger lappernes spidser med en spalte på en brøkdel af en millimeter. I bagvæggen sidder en mekanisk akseltætning om hver aksel: en ring, der drejer med akslen, glider mod en fast ring. Tætningerne kan skiftes forfra, når dæksel og rotorer er taget af.' },
    { id: 'lp_daeksel', lag: 'dele', gruppe: 'Pumpehoved', navn: 'Dæksel', def: 'Dækslet lukker kammeret foran og holdes af fire hættemøtrikker. Når dækslet og rotormøtrikkerne er taget af, kan rotorerne trækkes af akslerne til rengøring og eftersyn. I modellen er det gennemsigtigt, så rotorerne ses.' },
    { id: 'lp_rotor', lag: 'dele', gruppe: 'Pumpehoved', navn: 'Rotorer', def: 'To rotorer af rustfrit stål med fire lapper hver. De rører hverken hinanden eller huset, så de kan køre med væsker, der ikke smører, og de behandler væsken skånsomt.' },
    { id: 'lp_moetrik', lag: 'dele', gruppe: 'Pumpehoved', navn: 'Rotormøtrik', def: 'Holder rotoren fast på akslens ende. En kopformet tætning under den holder væsken væk fra gevindet, så der ikke sidder rester, som ikke kan gøres rene.' },
    { id: 'lp_gearkasse', lag: 'dele', gruppe: 'Gearkasse', navn: 'Gearkasse', def: 'Huset med lejerne og tandhjulene. Det er fyldt med olie gennem proppen foroven og lukket bagtil med et dæksel.' },
    { id: 'lp_aksel', lag: 'dele', gruppe: 'Gearkasse', navn: 'Aksler', def: 'Motoren driver den øverste aksel, drivakslen, med kilen bagtil. Den nederste aksel drives af tandhjulene. Rotorerne sidder udkraget på akslernes forreste ender og holdes af rotormøtrikkerne.' },
    { id: 'lp_leje', lag: 'dele', gruppe: 'Gearkasse', navn: 'Lejer', def: 'To koniske rullelejer på hver aksel med en afstandsbøsning imellem. Lejemøtrikken spændes, til akslen ikke har slør. Rotorerne sidder uden for lejerne, så lejerne skal holde akslerne så stive, at lapperne ikke rammer huset, når trykket skubber til dem.' },
    { id: 'lp_tandhjul', lag: 'dele', gruppe: 'Gearkasse', navn: 'Synkroniseringstandhjul', def: 'To lige store tandhjul får akslerne til at dreje lige hurtigt og modsat hinanden. Det er dem, der holder rotorerne i takt, så lapperne aldrig rører; rotorerne driver ikke hinanden. Tandhjulene spændes fast på akslerne med klemplader, så rotorernes stilling over for hinanden kan justeres.' },
    { id: 'lp_laebe', lag: 'dele', gruppe: 'Gearkasse', navn: 'Læbetætninger', def: 'Gummiringe med en læbe mod akslen. De holder olien i gearkassen, hvor akslerne går ud foran og bagtil.' },
    { id: 'lp_fod', lag: 'dele', gruppe: 'Gearkasse', navn: 'Fod', def: 'Foden skrues fast på gearkassen. Med en anden fod sat et andet sted på gearkassen sidder portene lodret i stedet for vandret.' },
    { id: 'lp_sug', lag: 'tryk', navn: 'Sugeside', def: 'Her går lapperne ud af indgreb, rummet mellem dem bliver større, og væsken strømmer ind i lommerne.' },
    { id: 'lp_tryk', lag: 'tryk', navn: 'Trykside', def: 'Her går lapperne i indgreb igen. Rummet bliver mindre, og væsken bliver presset ud i udløbet.' },
    { id: 'lp_lommer', lag: 'tryk', navn: 'Lommer', def: 'Væsken følger med i lommerne mellem to lapper og husets væg, uden om rotorerne og ikke gennem midten. Hver omdrejning flytter et fast rumfang, næsten uafhængigt af trykket.' },
    { id: 'lp_spalter', lag: 'tryk', navn: 'Spalter', def: 'Spalterne til huset, til dækslet og mellem rotorerne er en brøkdel af en millimeter. Gennem dem lækker lidt væske tilbage fra tryksiden; jo tyndere væsken er, og jo højere trykket er, jo mere.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(-1, 0, 0), 0)]; // fjerner x > 0: snittet går gennem begge aksler
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 50; // 1 enhed = 50 mm
    const gruppe = new T.Group();
    const v2 = (x: number, y: number) => new T.Vector2(mm(x), mm(y));
    const hel = (mat: THREE.Material) => {
      const k = mat.clone();
      k.clippingPlanes = [];
      return k;
    };
    const rotorhusMat = hel(m.hus);
    const glas = hel(m.glas);
    glas.side = T.FrontSide; // kun ét lag glas, så rotorerne ikke bliver uklare
    const gkDæksel = m.hus.clone();
    (gkDæksel as THREE.MeshStandardMaterial).color.setHex(0xa9b0ba);

    // Flad form trukket langs z fra z0 til z1 (mm)
    const langsZ = (form: THREE.Shape, z0: number, z1: number, mat: THREE.Material, far: THREE.Object3D = gruppe) => {
      const geo = new T.ExtrudeGeometry(modUret(T, form, 48), { depth: mm(z1 - z0), bevelEnabled: false, curveSegments: 48 });
      const me = new T.Mesh(geo, mat);
      me.position.z = mm(z0);
      far.add(me);
      return me;
    };
    // Afrundet rektangel (mm), mod uret
    const rr = (b: number, y0: number, y1: number, r: number, hul?: THREE.Path[]) => {
      const f = new T.Shape();
      const x0 = -b / 2;
      const x1 = b / 2;
      f.moveTo(mm(x0 + r), mm(y0));
      f.lineTo(mm(x1 - r), mm(y0));
      f.absarc(mm(x1 - r), mm(y0 + r), mm(r), -Math.PI / 2, 0, false);
      f.lineTo(mm(x1), mm(y1 - r));
      f.absarc(mm(x1 - r), mm(y1 - r), mm(r), 0, Math.PI / 2, false);
      f.lineTo(mm(x0 + r), mm(y1));
      f.absarc(mm(x0 + r), mm(y1 - r), mm(r), Math.PI / 2, Math.PI, false);
      f.lineTo(mm(x0), mm(y0 + r));
      f.absarc(mm(x0 + r), mm(y0 + r), mm(r), Math.PI, 1.5 * Math.PI, false);
      if (hul) f.holes.push(...hul);
      return f;
    };
    const cirkel = (x: number, y: number, r: number) => new T.Path().absarc(mm(x), mm(y), mm(r), 0, 2 * Math.PI, true);
    const a = C / 2;

    // Kammeret: to cirkler om akslerne med radius = rotorens radius + den radiale spalte; de skærer hinanden i midten
    const R = D_ROTOR / 2;
    const RK = R + SPALTE.radial;
    const xTalje = Math.sqrt(RK * RK - a * a);
    const vT = Math.atan2(-a, xTalje); // vinklen til taljen set fra den øverste cirkels centrum
    const kammer = () => {
      const p = new T.Path();
      p.absarc(0, mm(a), mm(RK), vT, Math.PI - vT, false);
      p.absarc(0, mm(-a), mm(RK), Math.PI + vT, 2 * Math.PI - vT, false);
      return p;
    };
    const kammerForm = () => {
      const f = new T.Shape();
      f.absarc(0, mm(a), mm(RK), vT, Math.PI - vT, false);
      f.absarc(0, mm(-a), mm(RK), Math.PI + vT, 2 * Math.PI - vT, false);
      return f;
    };

    // Rotorhuset: et lag bagest og et forrest med hele kammeret og et lag i midten, hvor portene går ud til siderne.
    // I midterlaget er porten en kanal med kvadratisk tværsnit; hjørnestykker langs x gør den rund ude i væggen.
    const zBag = -(L_ROTOR / 2 + SPALTE.bag);
    const zFor = L_ROTOR / 2 + SPALTE.for;
    const rP = PORT_BORING / 2;
    langsZ(rr(HUS.b, -HUS.h / 2, HUS.h / 2, HUS.r, [kammer()]), zBag, -rP, rotorhusMat);
    langsZ(rr(HUS.b, -HUS.h / 2, HUS.h / 2, HUS.r, [kammer()]), rP, zFor, rotorhusMat);
    const xKant = Math.sqrt(RK * RK - (a - rP) ** 2); // hvor kammeret møder kanalens over- og underkant
    const hjørne = (s: number) => {
      // Det øverste (s = 1) eller nederste (s = −1) stykke af midterlaget: omridset over y = rP minus kammerets cirkel
      const pkt: THREE.Vector2[] = [];
      const bue = (cx: number, cy: number, r: number, v0: number, v1: number, n: number) => {
        for (let i = 0; i <= n; i++) {
          const v = v0 + ((v1 - v0) * i) / n;
          pkt.push(v2(cx + r * Math.cos(v), cy + r * Math.sin(v)));
        }
      };
      const hb = HUS.b / 2;
      const hh = HUS.h / 2;
      pkt.push(v2(hb, rP));
      pkt.push(v2(hb, hh - HUS.r));
      bue(hb - HUS.r, hh - HUS.r, HUS.r, 0, Math.PI / 2, 16);
      bue(-hb + HUS.r, hh - HUS.r, HUS.r, Math.PI / 2, Math.PI, 16);
      pkt.push(v2(-hb, rP));
      const v0 = Math.atan2(rP - a, -xKant);
      const v1 = Math.atan2(rP - a, xKant);
      bue(0, a, RK, v0 < 0 ? v0 + 2 * Math.PI : v0, v1, 64);
      if (s < 0) for (const p of pkt) p.y = -p.y;
      return new T.Shape(s < 0 ? pkt.reverse() : pkt);
    };
    langsZ(hjørne(1), -rP, rP, rotorhusMat);
    langsZ(hjørne(-1), -rP, rP, rotorhusMat);
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        for (const sz of [-1, 1]) {
          // Hjørnet af kanalen uden for den runde boring, trukket langs x fra kammeret ud til siden
          const f = new T.Shape();
          f.moveTo(mm(rP), mm(rP));
          f.lineTo(0, mm(rP));
          f.absarc(0, 0, mm(rP), Math.PI / 2, 0, true);
          f.lineTo(mm(rP), mm(rP));
          const geo = new T.ExtrudeGeometry(f, { depth: mm(HUS.b / 2 - xKant), bevelEnabled: false, curveSegments: 24 });
          const me = new T.Mesh(geo, rotorhusMat);
          // Formens (u, v) → (y, z); ekstruderingen (w) → x
          me.matrixAutoUpdate = false;
          me.matrix.set(0, 0, sx, sx * mm(xKant), sy, 0, 0, 0, 0, sz, 0, 0, 0, 0, 0, 1);
          gruppe.add(me);
        }
      }
    }
    // Portstudsene med clamp-flange
    for (const sx of [-1, 1]) {
      const g = new T.Group();
      g.rotation.y = (sx * Math.PI) / 2;
      g.add(drej(T, [[rP + 0.05, HUS.b / 2 - 1], [12.7, HUS.b / 2 - 1], [12.7, PORT_B - 9], [25.25, PORT_B - 4.5], [25.25, PORT_B], [rP + 0.05, PORT_B]].map(([r, z]) => [mm(r), mm(z)] as [number, number]), hel(m.staal)));
      gruppe.add(g);
    }

    // Bagvæggen med lommerne til akseltætningerne (skåret) og halsen mellem rotorhus og gearkasse
    // Bagvæggens forreste tre mm er hele, så kammeret er lukket bagtil, når man ser gennem dækslet
    langsZ(rr(HUS.b, -HUS.h / 2, HUS.h / 2, HUS.r, [cirkel(0, a, 16), cirkel(0, -a, 16)]), zBag - 3, zBag, rotorhusMat);
    langsZ(rr(HUS.b, -HUS.h / 2, HUS.h / 2, HUS.r, [cirkel(0, a, 16), cirkel(0, -a, 16)]), zBag - BAGVÆG, zBag - 3, m.hus);
    langsZ(rr(HALS.b, -HALS.h / 2, HALS.h / 2, HALS.r, [cirkel(0, a, 12), cirkel(0, -a, 12)]), HALS.bag, zBag - BAGVÆG, m.hus);
    // Gearkassen: lejepartiet med en boring pr. aksel til lejeparret (skål, afstandsbøsning, skål), tandhjulsrummet og dækslet
    const gk = (hul?: THREE.Path[]) => rr(GEAR.b, GEAR.y[0], GEAR.y[1], GEAR.r, hul);
    const indre = () => {
      const p = new T.Path();
      const f = rr(GEAR.b - 2 * GEAR.væg, GEAR.y[0] + GEAR.væg, GEAR.y[1] - GEAR.væg, GEAR.r - GEAR.væg);
      p.setFromPoints(f.getPoints(16).reverse());
      return p;
    };
    const zLejeBag = LEJE.bag - LEJE.B / 2;
    const zDæksel = GEAR.bag + 7.5;
    langsZ(gk([cirkel(0, a, LEJE.D / 2), cirkel(0, -a, LEJE.D / 2)]), zLejeBag, HALS.bag, m.hus);
    langsZ(gk([indre()]), zDæksel, zLejeBag, m.hus);
    langsZ(gk([cirkel(0, a, 12)]), GEAR.bag, zDæksel, gkDæksel);
    // Påfyldningsprop foroven (en udluftningsprop: sekskant forneden og en rund hætte), i den hele venstre side
    const prop = new T.Group();
    prop.add(sekskant(T, mm(9), 0, mm(6), m.staal));
    prop.add(drej(T, [[0, mm(6)], [mm(7.5), mm(6)], [mm(7.5), mm(TOP - GEAR.y[1] - 1.5)], [mm(6), mm(TOP - GEAR.y[1])], [0, mm(TOP - GEAR.y[1])]], m.staal));
    prop.rotation.x = -Math.PI / 2;
    prop.position.set(mm(-28), mm(GEAR.y[1]), mm(-110));
    gruppe.add(prop);
    // Foden: plade under gearkassen med fire huller
    {
      const f = new T.Shape();
      const zf0 = -(FOD.M + FOD.P + FOD.Q);
      const zf1 = zf0 + FOD.R; // R er hele fodens længde: P + to gange Q
      f.moveTo(mm(-FOD.S / 2), mm(zf0));
      f.lineTo(mm(FOD.S / 2), mm(zf0));
      f.lineTo(mm(FOD.S / 2), mm(zf1));
      f.lineTo(mm(-FOD.S / 2), mm(zf1));
      for (const hx of [-FOD.T / 2, FOD.T / 2]) for (const hz of [-FOD.M, -(FOD.M + FOD.P)]) f.holes.push(cirkel(hx, hz, FOD.U / 2));
      const geo = new T.ExtrudeGeometry(modUret(T, f, 24), { depth: mm(FOD.E), bevelEnabled: false, curveSegments: 24 });
      geo.rotateX(Math.PI / 2); // formens y bliver z, og ekstruderingen går nedad (−y)
      const fod = new T.Mesh(geo, m.fod);
      fod.position.y = mm(-MIDTE_OVER_FOD + FOD.E);
      gruppe.add(fod);
    }

    // Akslerne (hele): drivakslen øverst går ud bagtil med en tyndere ende og en kile
    const KILE: Kile = [-Math.PI / 2, Math.PI / 2];
    const omZ = (x: number, y: number, pkt: [number, number][], mat: THREE.Material, kile?: Kile, far: THREE.Object3D = gruppe) => {
      const me = drej(T, pkt.map(([r, z]) => [mm(r), mm(z)] as [number, number]), mat, { kile, segmenter: 48 });
      me.position.set(mm(x), mm(y), 0);
      far.add(me);
      return me;
    };
    const rA = AKSEL_D / 2;
    omZ(0, a, [[0, 12], [rA, 12], [rA, GEAR.bag], [AKSEL.F / 2, GEAR.bag], [AKSEL.F / 2, AKSELENDE + 1], [AKSEL.F / 2 - 1, AKSELENDE], [0, AKSELENDE]], m.staal);
    omZ(0, -a, [[0, 12], [rA, 12], [rA, TANDHJUL.z0 - 4], [0, TANDHJUL.z0 - 4]], m.staal);
    const kile = new T.Mesh(new T.BoxGeometry(mm(AKSEL.K), mm(3), mm(AKSEL.J)), m.staal);
    kile.position.set(0, mm(a + AKSEL.F / 2), mm(AKSELENDE + 3 + AKSEL.J / 2));
    gruppe.add(kile);
    // Lejerne (skåret): et par koniske rullelejer pr. aksel, sat ryg mod ryg med afstandsbøsningen mellem skålene og
    // spændt med lejemøtrikken bagtil. Profilerne er [r, t], hvor t går langs akslen fra −B/2 til B/2; s vender lejet,
    // så kegleringens brede ende peger udad (mod rotoren for det forreste leje, mod tandhjulet for det bageste).
    const B2 = LEJE.B / 2;
    const ri = LEJE.d / 2;
    const ry = LEJE.D / 2;
    const kegleleje = (y: number, zMidt: number, s: number) => {
      const t = (pkt: [number, number][]) => pkt.map(([r, u]) => [r, zMidt + s * u] as [number, number]);
      omZ(0, y, t([[ri, -B2], [13.4, -B2], [13.4, -B2 + 1.5], [13.7, -B2 + 1.5], [15.4, B2 - 3], [16.8, B2 - 3], [16.8, B2], [ri, B2]]), m.lejeSnit, KILE); // keglen
      omZ(0, y, t([[17.15, -B2], [ry, -B2], [ry, B2], [19.5, B2]]), m.lejeSnit, KILE); // skålen
      // Rullerne: korte keglestubbe mellem løbebanerne; kun dem i den hele halvdel og i snittet vises
      const α = Math.atan((17.13 - 15.62) / 9.5);
      const rulleGeo = new T.CylinderGeometry(mm(1.9), mm(1.75), mm(9.5), 14);
      for (let k = 0; k < 22; k++) {
        const φ = Math.PI / 2 + (k * 2 * Math.PI) / 22;
        if (Math.cos(φ) > 0.05) continue;
        const rulle = new T.Mesh(rulleGeo, m.staal);
        const akse = new T.Vector3(Math.sin(α) * Math.cos(φ), Math.sin(α) * Math.sin(φ), s * Math.cos(α));
        rulle.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), akse);
        rulle.position.set(mm(16.37 * Math.cos(φ)), mm(y + 16.37 * Math.sin(φ)), mm(zMidt + s * -0.75));
        gruppe.add(rulle);
      }
    };
    for (const y of [a, -a]) {
      kegleleje(y, LEJE.for, 1);
      kegleleje(y, LEJE.bag, -1);
      omZ(0, y, [[17.6, LEJE.for - B2], [ry, LEJE.for - B2], [ry, LEJE.bag + B2], [17.6, LEJE.bag + B2]], m.staalSnit, KILE); // afstandsbøsningen
      omZ(0, y, [[ri, zLejeBag - 5], [15, zLejeBag - 5], [15, zLejeBag - 0.2], [ri, zLejeBag - 0.2]], m.staalSnit, KILE); // lejemøtrikken
      omZ(0, y, [[rA, HALS.bag + 2], [12, HALS.bag + 2], [12, HALS.bag + 8], [rA, HALS.bag + 8]], m.gummi, KILE); // læbetætning
      // Klempladen, der spænder tandhjulet fast på akslen
      omZ(0, y, [[rA, TANDHJUL.z0 - 3], [15, TANDHJUL.z0 - 3], [15, TANDHJUL.z0], [rA, TANDHJUL.z0]], m.staal);
    }
    omZ(0, a, [[AKSEL.F / 2, GEAR.bag + 0.5], [12, GEAR.bag + 0.5], [12, zDæksel - 0.5], [AKSEL.F / 2, zDæksel - 0.5]], m.gummi, KILE);
    // Mekaniske akseltætninger i bagvæggens lommer: en fast ring af keramik og en ring af kul, der drejer med akslen
    for (const y of [a, -a]) {
      const kileHer = KILE;
      omZ(0, y, [[12.5, zBag - BAGVÆG + 2], [16, zBag - BAGVÆG + 2], [16, zBag - 5], [12.5, zBag - 5]], m.keramik, kileHer);
      omZ(0, y, [[rA + 0.5, zBag - 5], [15, zBag - 5], [15, zBag - 0.3], [rA + 0.5, zBag - 0.3]], m.kul, kileHer);
    }

    // Rotorprofilen: spidserne er cirkelbuer (radius ρ med centrum e ude på lappens akse), der rammer delekredsen (radius
    // a) midt mellem to lapper; bunden er indhyldningskurven for den anden rotors spidser, når de drejer modsat hinanden.
    const hv = Math.PI / (2 * LAPPER);
    const e = (R * R - a * a) / (2 * (R - a * Math.cos(hv)));
    const ρ = R - e;
    const rSpids = (d: number) => {
      const b = e * Math.cos(d);
      return b + Math.sqrt(b * b - (e * e - ρ * ρ));
    };
    const rBund = (θ: number) => {
      let bedst = a;
      for (let i = 0; i < 720; i++) {
        const φ = (i / 720) * 2 * Math.PI;
        for (let k = 0; k < LAPPER; k++) {
          const β = Math.PI + Math.PI / LAPPER + (2 * Math.PI * k) / LAPPER - φ;
          const wx = C + e * Math.cos(β);
          const wy = e * Math.sin(β);
          const cx = Math.cos(φ) * wx + Math.sin(φ) * wy;
          const cy = -Math.sin(φ) * wx + Math.cos(φ) * wy;
          const d = Math.hypot(cx, cy);
          const s = d * Math.sin(θ - Math.atan2(cy, cx));
          if (Math.abs(s) > ρ) continue;
          const t = d * Math.cos(θ - Math.atan2(cy, cx)) - Math.sqrt(ρ * ρ - s * s);
          if (t <= 0 || t >= bedst) continue;
          const r2x = Math.cos(φ) * C;
          const r2y = -Math.sin(φ) * C;
          if (Math.hypot(t * Math.cos(θ) - r2x, t * Math.sin(θ) - r2y) >= a - 1e-9) bedst = t;
        }
      }
      return bedst - SPALTE.indgreb / 2;
    };
    const halvLap: [number, number][] = [];
    for (let i = 0; i <= 12; i++) halvLap.push([(i / 12) * hv, rSpids((i / 12) * hv)]);
    for (let j = 1; j <= 20; j++) halvLap.push([hv + (j / 20) * hv, rBund(hv + (j / 20) * hv)]);
    const profilPkt: THREE.Vector2[] = [];
    for (let k = 0; k < LAPPER; k++) {
      const v0 = (2 * Math.PI * k) / LAPPER;
      for (let i = halvLap.length - 1; i > 0; i--) profilPkt.push(new T.Vector2(mm(halvLap[i][1] * Math.cos(v0 - halvLap[i][0])), mm(halvLap[i][1] * Math.sin(v0 - halvLap[i][0]))));
      for (let i = 0; i < halvLap.length - 1; i++) profilPkt.push(new T.Vector2(mm(halvLap[i][1] * Math.cos(v0 + halvLap[i][0])), mm(halvLap[i][1] * Math.sin(v0 + halvLap[i][0]))));
    }
    const zR0 = -L_ROTOR / 2;
    const zR1 = L_ROTOR / 2;
    const ZFORSÆNK = 6; // rotormøtrikken sidder i en forsænkning i rotorens forside
    const rotorer: THREE.Group[] = [];
    for (const y of [a, -a]) {
      const g = new T.Group();
      g.position.y = mm(y);
      langsZ(new T.Shape(profilPkt), zR0, ZFORSÆNK, m.roterendeHel, g);
      const ring = new T.Shape(profilPkt);
      ring.holes.push(cirkel(0, 0, 12));
      langsZ(ring, ZFORSÆNK, zR1, m.roterendeHel, g);
      // Rotormøtrikken med to slidser til værktøjet
      omZ(0, 0, [[0, ZFORSÆNK], [11, ZFORSÆNK], [11, zR1 - 2.5], [8, zR1 - 0.6], [0, zR1 - 0.6]], m.staal, undefined, g);
      for (const sx of [-1, 1]) {
        const slids = new T.Mesh(new T.BoxGeometry(mm(4), mm(3), mm(2)), m.ramme);
        slids.position.set(mm(sx * 7), 0, mm(zR1 - 1.4));
        g.add(slids);
      }
      gruppe.add(g);
      rotorer.push(g);
    }
    // Synkroniseringstandhjulene (hele) bag de bageste lejer
    const tandhjulForm = () => {
      const rT = (TANDHJUL.m * TANDHJUL.z) / 2;
      const ra = rT + TANDHJUL.m;
      const rf = rT - 1.25 * TANDHJUL.m;
      const pkt: THREE.Vector2[] = [];
      const p = (2 * Math.PI) / TANDHJUL.z;
      for (let k = 0; k < TANDHJUL.z; k++) {
        const v = k * p;
        for (const [dv, r] of [[-0.5 * p, rf], [-0.27 * p, rf], [-0.14 * p, ra], [0.14 * p, ra], [0.27 * p, rf]] as const) {
          pkt.push(new T.Vector2(mm(r * Math.cos(v + dv)), mm(r * Math.sin(v + dv))));
        }
      }
      const f = new T.Shape(pkt);
      f.holes.push(cirkel(0, 0, rA));
      return f;
    };
    const hjul: THREE.Mesh[] = [];
    for (const y of [a, -a]) {
      const me = langsZ(tandhjulForm(), TANDHJUL.z0, TANDHJUL.z1, m.roterendeHel);
      me.position.y = mm(y);
      hjul.push(me);
    }

    // Dækslet (gennemsigtigt) med fire hættemøtrikker
    const DØ = [[50, 45], [-50, 45], [50, -45], [-50, -45]];
    const dæksel = langsZ(rr(HUS.b, -HUS.h / 2, HUS.h / 2, HUS.r), zFor, zFor + DÆKSEL_T, glas);
    // Kanterne trukket op, så glasset kan ses som et dæksel
    dæksel.add(new T.LineSegments(new T.EdgesGeometry(dæksel.geometry, 30), new T.LineBasicMaterial({ color: 0xaab2b9 })));
    for (const [x, y] of DØ) {
      const møtrik = sekskant(T, mm(9.8), mm(zFor + DÆKSEL_T), mm(zFor + DÆKSEL_T + 7.5), m.staal);
      møtrik.position.set(mm(x), mm(y), 0);
      gruppe.add(møtrik);
      const kuppel = new T.Mesh(new T.SphereGeometry(mm(7.8), 20, 10, 0, 2 * Math.PI, 0, Math.PI / 2), m.staal);
      kuppel.rotation.x = Math.PI / 2;
      kuppel.scale.set(1, 0.7, 1);
      kuppel.position.set(mm(x), mm(y), mm(zFor + DÆKSEL_T + 7.5));
      gruppe.add(kuppel);
      // Pinden fra rotorhuset gennem dækslet
      const pind = new T.Mesh(new T.CylinderGeometry(mm(5), mm(5), mm(DÆKSEL_T), 16), m.staal);
      pind.rotation.x = Math.PI / 2;
      pind.position.set(mm(x), mm(y), mm(zFor + DÆKSEL_T / 2));
      gruppe.add(pind);
    }

    // Væsken (laget tryk): kammeret fyldt med væske, farvet fra sugetryk til tryksidens tryk. Rotorerne dækker det,
    // de selv fylder, så kun lommerne ses. Forfladen ligger lidt bag rotorernes forside, så strømbåndene kan ses i lommerne.
    const væskeGeo = new T.ExtrudeGeometry(kammerForm(), { depth: mm(zR1 - 2.5 - zR0 - 0.2), bevelEnabled: false, curveSegments: 64 });
    væskeGeo.translate(0, 0, mm(zR0 + 0.2));
    const farver: number[] = [];
    const pos = væskeGeo.attributes.position;
    const lav = new T.Color(TRYKFARVER.lav);
    const høj = new T.Color(TRYKFARVER.høj);
    for (let i = 0; i < pos.count; i++) {
      const t = Math.min(1, Math.max(0, (pos.getX(i) / mm(1) + 6) / 12));
      const c = lav.clone().lerp(høj, t * t * (3 - 2 * t));
      farver.push(c.r, c.g, c.b);
    }
    væskeGeo.setAttribute('color', new T.Float32BufferAttribute(farver, 3));
    const væskeMat = hel(m.olie) as THREE.MeshStandardMaterial;
    væskeMat.vertexColors = true;
    væskeMat.transparent = false;
    væskeMat.opacity = 1;
    væskeMat.color.setHex(0xffffff);
    const væske = new T.Mesh(væskeGeo, væskeMat);
    gruppe.add(væske);
    const zB = zR1 - 1.8; // strømbåndenes dybde: foran væskens forflade, bag rotorernes forside
    // Fra indløbet op over den øverste rotor (med uret) eller ned under den nederste (mod uret) og ud i udløbet
    const rundt = (cy: number) => {
      const s = Math.sign(cy);
      const pkt: [number, number, number][] = [[-PORT_B - 45, s * 2, zB], [-xTalje - 2, s * 2, zB]];
      for (let i = 0; i <= 14; i++) {
        const v = Math.PI + s * 0.62 - s * (i / 14) * (Math.PI + 1.24);
        pkt.push([25.5 * Math.cos(v), cy + 25.5 * Math.sin(v), zB]);
      }
      pkt.push([xTalje + 2, s * 2, zB], [PORT_B + 45, s * 2, zB]);
      return pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    };
    const strøm = strømbånd(T, [rundt(a), rundt(-a)], { start: TRYKFARVER.lav, midt: TRYKFARVER.midt, slut: TRYKFARVER.høj, midtVed: 0.55, radius: mm(1.6), fart: 0.18, antal: 18, opacitet: 0.95 });
    gruppe.add(strøm.gruppe);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    const sæt = (φ: number) => {
      rotorer[1].rotation.z = φ; // nederste rotor drejer mod uret (set forfra)
      rotorer[0].rotation.z = Math.PI / LAPPER - φ; // øverste med uret, forskudt en halv lap
      hjul[1].rotation.z = Math.PI / 2 + φ;
      hjul[0].rotation.z = -Math.PI / 2 + Math.PI / TANDHJUL.z - φ;
    };
    sæt(0);

    return {
      gruppe,
      ankre: {
        lp_rotorhus: p(HUS.b / 2, -50, 0),
        lp_daeksel: p(-40, 62, zFor + DÆKSEL_T),
        lp_rotor: p(12, a + 9, zR1),
        lp_moetrik: p(0, -a, zR1 - 0.6),
        lp_gearkasse: p(-25, GEAR.y[1], -135),
        lp_aksel: p(0, a + rA, -110),
        lp_leje: p(0, a + LEJE.D / 2 - 3, LEJE.bag),
        lp_tandhjul: p(24.5, a, (TANDHJUL.z0 + TANDHJUL.z1) / 2),
        lp_laebe: p(0, a + 12, GEAR.bag + 3),
        lp_fod: p(FOD.S / 2, -MIDTE_OVER_FOD + FOD.E / 2, -60),
        lp_sug: p(-xTalje - 14, 0, zFor),
        lp_tryk: p(xTalje + 14, 0, zFor),
        lp_lommer: p(0, a + 25.5, zFor),
        lp_spalter: p(-RK * Math.sin(0.5), a + RK * Math.cos(0.5), zR1),
      },
      lagObjekter: { tryk: [strøm.gruppe, væske] },
      kamera: { position: [5.2, 4.4, 6.6], mål: [0.3, -0.3, -1.4] },
      opdater(t) {
        sæt(0.5 * t);
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        indløb: { punkt: p(-PORT_B, 0, 0), retning: new T.Vector3(-1, 0, 0), dn: 25 },
        udløb: { punkt: p(PORT_B, 0, 0), retning: new T.Vector3(1, 0, 0), dn: 25 },
      },
    };
  },
};

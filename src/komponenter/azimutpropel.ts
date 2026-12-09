// Azimutpropel som pod (ABB Azipod CO0980), tegnet efter ABB's "Azipod CO Product Introduction" (3AFV6018457 rev. B,
// 2010): måltabellen (motorens yderdiameter, propeldiameterens område, tilslutningsflangens diameter, fremdriftsmodulets
// længde, højden fra aksellinjen til skibsbunden, drejekransens højde under flangen og styremodulets højde, vægte,
// deplacement, største vandhastighed og drejeradius), oversigtstegningen og målskitsen (styremodul med drejekrans,
// slæbering, elektriske styremotorer, hovedklemkasse og lokalt styrepanel; fremdriftsmodul med stag, motor og propel) og
// beskrivelsen (permanentmagnetmotor med fast propel direkte på akslen, trækkende propel, køling direkte i havvandet,
// overtryk af luft i motoren, akseltætninger, vedligeholdelsesbremse, kabler og skinner gennem staget, drejning hele
// vejen rundt). Motorens indre mål, lejerne, tætningerne, bremsen, stagets profil, propelbladene og styremodulets dele er
// antaget efter tegningerne.
// x er podens akse med propellen forrest (+x), y er op med y = 0 ved flangens underside (skibsbunden), og styreaksen er
// y-aksen. Poden er skåret langs aksen, så den halvdel, der vender mod beskueren, er væk; staget og propellen er hele.
import type * as THREE from 'three';
import { drej, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra måltabellen (CO0980). Mål i mm.
const D1 = 1039; // motorens yderdiameter
const D3 = 2300; // tilslutningsflangens diameter
const L3 = 4800; // fremdriftsmodulets længde
const H1 = 1950; // aksellinjen under skibsbunden
const H2 = 495; // drejekransen under flangen
const H3 = 1980; // styremodulets top over flangen
// Antaget
const D_PROPEL = 2300; // inden for tabellens område
const Z_BLAD = 4;
const STIGNING = 0.9 * D_PROPEL;
const R_AKSEL = 110;

export const azimutpropel: Komponent = {
  id: 'azimutpropel',
  titel: 'Azimutpropel',
  beskrivelse: 'Azimutpropel som pod: en elmotor i en strømlinet kapsel under skibet med propellen direkte på akslen. Hele fremdriftsmodulet kan drejes rundt om en lodret akse, så propellens træk kan rettes i alle retninger, og der er ikke brug for ror. Poden er skåret op langs akslen, så motoren ses indeni.',
  fag: 'Elektriske maskiner',
  kilde: {
    titel: 'Azipod CO Product Introduction',
    udgiver: 'ABB Oy, Marine',
    udgave: '3AFV6018457 rev. B, 24 August 2010',
    url: 'https://library.e.abb.com/public/933fa7cfa4392993c1257b1a005b78e9/Azipod%20CO_Product%20Introduction.pdf',
    model: 'Azipod CO0980',
    maal: [
      'Motorens yderdiameter, propeldiameterens område, tilslutningsflangens diameter, fremdriftsmodulets længde og højderne fra aksellinjen til skibsbunden, for drejekransen og for styremodulet (måltabellen)',
      'Vægten af hele enheden og af de to moduler, deplacementet, den største vandhastighed og drejeradius (måltabellen)',
      'Styremodul med drejekrans, slæbering, elektriske styremotorer, hovedklemkasse og lokalt styrepanel; fremdriftsmodul med stag, trykhus, stator, rotor og aksel, trykleje, propelleje, akseltætninger og vedligeholdelsesbremse og en fast propel direkte på akslen (oversigtstegningen og beskrivelsen)',
      'Trækkende propel, drejning hele vejen rundt, køling direkte i havvandet og overtryk af luft i motoren (beskrivelsen)',
    ],
    antaget: [
      'Propeldiameteren er valgt inden for tabellens område; antallet af blade, stigningen og bladformen er antaget',
      'Stagets profil, styreaksens placering langs poden, motorens indre mål, lejerne, tætningerne, bremsen og styremodulets dele er antaget efter tegningerne',
      'I modellen svinger enheden frem og tilbage; den kan dreje hele vejen rundt',
    ],
    stykliste: 'Oversigtstegningen og beskrivelsen i produktintroduktionen',
  },
  dele: [
    { navn: 'Tilslutningsflange', label: 'az_flange' },
    { navn: 'Drejekrans', label: 'az_drejekrans' },
    { navn: 'Elektriske styremotorer med gear', label: 'az_styremotor' },
    { navn: 'Slæbering', label: 'az_slaebering' },
    { navn: 'Hovedklemkasse', label: 'az_klemkasse' },
    { navn: 'Lokalt styrepanel', label: 'az_panel' },
    { navn: 'Stag', label: 'az_stag' },
    { navn: 'Trykhus', label: 'az_hus' },
    { navn: 'Stator', label: 'az_stator' },
    { navn: 'Rotor og aksel', label: 'az_rotor' },
    { navn: 'Trykleje og propelleje', label: 'az_lejer' },
    { navn: 'Akseltætninger', label: 'az_taetning' },
    { navn: 'Vedligeholdelsesbremse', label: 'az_bremse' },
    { navn: 'Propel', label: 'az_propel' },
  ],
  labels: [
    { id: 'az_flange', lag: 'dele', gruppe: 'Styremodul', navn: 'Tilslutningsflange', def: 'Flangen boltes til skibets bund. Styremodulet sidder over den inde i skibet, og fremdriftsmodulet hænger under den.' },
    { id: 'az_drejekrans', lag: 'dele', gruppe: 'Styremodul', navn: 'Drejekrans', def: 'Det store leje, som hele fremdriftsmodulet hænger i og drejer på. Det bærer både vægten og propellens træk.' },
    { id: 'az_styremotor', lag: 'dele', gruppe: 'Styremodul', navn: 'Styremotor', def: 'To elektriske styremotorer med gear drejer drejekransen. Går den ene i stå, kan den anden styre alene med mindre kraft.' },
    { id: 'az_slaebering', lag: 'dele', gruppe: 'Styremodul', navn: 'Slæbering', def: 'Slæberingen fører strøm og signaler fra skibet til den del, der drejer, så enheden kan dreje rundt uden at vride kablerne.' },
    { id: 'az_klemkasse', lag: 'dele', gruppe: 'Styremodul', navn: 'Hovedklemkasse', def: 'Her tilsluttes strømmen fra frekvensomformeren, der styrer propelmotorens omdrejningstal.' },
    { id: 'az_panel', lag: 'dele', gruppe: 'Styremodul', navn: 'Lokalt styrepanel', def: 'Panelet bruges til at styre enheden fra rummet over den, fx ved prøver og eftersyn.' },
    { id: 'az_stag', lag: 'dele', gruppe: 'Fremdriftsmodul', navn: 'Stag', def: 'Det støbte stag forbinder poden med styremodulet. Det er formet som en vinge, så det hjælper med at styre, og kabler, strømskinner og rør går gennem det.' },
    { id: 'az_hus', lag: 'dele', gruppe: 'Fremdriftsmodul', navn: 'Trykhus', def: 'Huset om motoren er strømlinet og sat under lufttryk, så havvandet ikke kan trænge ind.' },
    { id: 'az_stator', lag: 'dele', gruppe: 'Fremdriftsmodul', navn: 'Stator', def: 'Statoren sidder tæt mod huset, så varmen fra viklingerne ledes direkte ud i havvandet.' },
    { id: 'az_rotor', lag: 'dele', gruppe: 'Fremdriftsmodul', navn: 'Rotor', def: 'Rotoren har permanente magneter og sidder på akslen, der bærer propellen. Der er intet gear mellem motor og propel.' },
    { id: 'az_lejer', lag: 'dele', gruppe: 'Fremdriftsmodul', navn: 'Lejer', def: 'Et trykleje optager propellens træk, og et propelleje bærer akslen ved propellen.' },
    { id: 'az_taetning', lag: 'dele', gruppe: 'Fremdriftsmodul', navn: 'Akseltætning', def: 'En vandsmurt plantætning og to fedtsmurte læbetætninger på en stålbøsning holder vandet ude, hvor akslen går ud til propellen.' },
    { id: 'az_bremse', lag: 'dele', gruppe: 'Fremdriftsmodul', navn: 'Bremse', def: 'Vedligeholdelsesbremsen holder akslen stille, når der arbejdes på propellen.' },
    { id: 'az_propel', lag: 'dele', gruppe: 'Fremdriftsmodul', navn: 'Propel', def: 'Den faste propel sidder forrest og trækker poden frem. Den får vand ind uforstyrret, fordi staget og poden ligger bag den.' },
    { id: 'az_vand', lag: 'tryk', navn: 'Vandstrøm', def: 'Propellen suger vandet ind forfra og kaster det bagud langs poden. Når enheden drejes, drejer strålen og dermed trækket med.' },
    { id: 'az_overtryk', lag: 'tryk', navn: 'Overtryk', def: 'Luften inde i motoren holdes ved et lidt højere tryk end vandet udenfor, så vand ikke siver ind ved tætningerne.' },
    { id: 'az_effekt', lag: 'effekt', navn: 'Effekt', symbol: 'P', enhed: 'kW', def: 'Strømmen går gennem slæberingen og staget ned til motoren, og hele akseleffekten går direkte til propellen.' },
    { id: 'az_vinkel', lag: 'effekt', navn: 'Styrevinkel', symbol: 'δ', enhed: '°', def: 'Vinklen mellem podens akse og skibets længderetning. Enheden kan dreje hele vejen rundt.' },
    { id: 'az_koeling', lag: 'effekt', navn: 'Køling', def: 'Motoren køles af havvandet uden om huset, uden et særskilt kølesystem.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 800; // 1 enhed = 800 mm
    const std = (farve: number, metal = 0.4, ru = 0.5) => new T.MeshStandardMaterial({ color: farve, metalness: metal, roughness: ru, side: T.DoubleSide });
    const hus = std(0x8fa7b8, 0.35, 0.5);
    const blåGrå = std(0x5b8fae, 0.3, 0.5);
    const mørk = std(0x3c4148, 0.4, 0.5);
    const stål = std(0x9aa3ad, 0.55, 0.4);
    const kobber = std(0xb8733e, 0.6, 0.4);
    const magnet = std(0x8a2f2f, 0.3, 0.5);
    const sort = std(0x1f2226, 0.2, 0.7);
    const bronze = std(0xc9a24f, 0.55, 0.38);
    const gruppe = new T.Group();
    const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
    const kasse = (far: THREE.Object3D, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), mat);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      far.add(me);
      return me;
    };
    const cylY = (far: THREE.Object3D, r: number, y0: number, y1: number, x: number, z: number, mat: THREE.Material, seg = 32) => {
      const me = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), mm(y1 - y0), seg), mat);
      me.position.set(mm(x), mm((y0 + y1) / 2), mm(z));
      far.add(me);
      return me;
    };
    // Drejet del om en lodret akse: profil [r, y]
    const lod = (far: THREE.Object3D, pkt: [number, number][], mat: THREE.Material) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.add(drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { segmenter: 72 }));
      far.add(g);
    };

    // Styremodulet (står fast): flangen, drejekransens hus, søjlen med slæberingen, styremotorerne, klemkassen og panelet
    lod(gruppe, [[700, 0], [D3 / 2, 0], [D3 / 2, 80], [700, 80]], stål);
    lod(gruppe, [[0, 80], [1000, 80], [1000, 380], [0, 380]], blåGrå);
    kasse(gruppe, -300, 300, 380, 1380, -300, 300, blåGrå);
    cylY(gruppe, 160, 1380, 1900, 0, 0, blåGrå);
    cylY(gruppe, 110, 1900, H3, 0, 0, mørk);
    for (const s of [-1, 1]) {
      cylY(gruppe, 200, 380, 800, -250, s * 700, blåGrå);
      cylY(gruppe, 170, 800, 1400, -250, s * 700, blåGrå);
      cylY(gruppe, 180, 1400, 1550, -250, s * 700, mørk);
    }
    kasse(gruppe, 300, 1150, 380, 1500, -450, 450, blåGrå);
    kasse(gruppe, -540, -300, 900, 1250, -150, 150, mørk);

    // Fremdriftsmodulet (drejer om y): drejekransens nederste del, staget, poden og propellen
    const azi = new T.Group();
    gruppe.add(azi);
    lod(azi, [[0, -H2], [850, -H2], [850, -2], [0, -2]], blåGrå);
    // Staget: et symmetrisk vingeprofil med forkanten mod +x, der hælder agterud nedad
    const KORDE_STAG = 1400;
    const TYK = 0.24;
    const yTop = -H2;
    const yBund = -H1 + D1 / 2 - 25; // inde i husets skal, over statoren
    const xTop = 150;
    const xBund = -1050;
    const profil: THREE.Vector2[] = [];
    const N_P = 40;
    const halv = (ξ: number) => 5 * TYK * KORDE_STAG * (0.2969 * Math.sqrt(ξ) - 0.126 * ξ - 0.3516 * ξ * ξ + 0.2843 * ξ ** 3 - 0.1036 * ξ ** 4);
    for (let i = 0; i <= N_P; i++) {
      const ξ = (1 - Math.cos((Math.PI * i) / N_P)) / 2;
      profil.push(new T.Vector2(mm(KORDE_STAG / 2 - ξ * KORDE_STAG), mm(halv(ξ))));
    }
    for (let i = N_P - 1; i > 0; i--) {
      const ξ = (1 - Math.cos((Math.PI * i) / N_P)) / 2;
      profil.push(new T.Vector2(mm(KORDE_STAG / 2 - ξ * KORDE_STAG), mm(-halv(ξ))));
    }
    const stagGeo = new T.ExtrudeGeometry(new T.Shape(profil), { depth: mm(yTop - yBund), bevelEnabled: false, steps: 8 });
    stagGeo.rotateX(-Math.PI / 2);
    stagGeo.translate(0, mm(yBund), 0);
    const p = stagGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const f = (p.getY(i) - mm(yBund)) / mm(yTop - yBund);
      p.setX(i, p.getX(i) + mm(xBund + f * (xTop - xBund)));
    }
    stagGeo.computeVertexNormals();
    azi.add(new T.Mesh(stagGeo, hus));

    // Poden: drejede dele om x, skåret langs aksen (halvdelen mod +z er væk)
    const pod = new T.Group();
    pod.rotation.y = Math.PI / 2;
    pod.position.y = mm(-H1);
    azi.add(pod);
    const SNIT: Kile = [Math.PI / 2, (3 * Math.PI) / 2];
    const drP = (pkt: [number, number][], mat: THREE.Material) => pod.add(drej(T, pkt.map(([a, r]) => [mm(r), mm(a)] as [number, number]), mat, { kile: SNIT, segmenter: 72 }));
    const R1 = D1 / 2;
    const xA = -L3 / 2;
    drP([
      [xA, 0], [xA + 20, 150], [xA + 100, 300], [xA + 250, 420], [xA + 500, 500], [-1600, R1], [1200, R1], [1600, 480], [1900, 400], [2000, 330], [2000, 140],
      [1960, 140], [1960, 330], [1880, 372], [1600, 450], [1200, R1 - 30], [-1600, R1 - 30], [xA + 500, 470], [xA + 250, 390], [xA + 110, 270], [xA + 60, 0],
    ], hus);
    drP([[-1000, 360], [-1000, R1 - 30], [900, R1 - 30], [900, 360]], mørk); // statoren
    for (const [a0, a1] of [[-1150, -1000], [900, 1050]]) drP([[a0, 380], [a0, 470], [a1, 470], [a1, 380]], kobber); // viklingernes ender
    drP([[-980, R_AKSEL], [-980, 330], [880, 330], [880, R_AKSEL]], stål); // rotoren
    drP([[-980, 330], [-980, 350], [880, 350], [880, 330]], magnet);
    drP([[-1550, 0], [-1550, R_AKSEL], [2260, R_AKSEL], [2260, 0]], stål); // akslen
    for (const [a0, a1] of [[-1250, -1210], [1150, 1190]]) drP([[a0, 230], [a0, R1 - 30], [a1, R1 - 30], [a1, 230]], stål); // lejeskjold
    for (const a0 of [-1350, 1190]) {
      drP([[a0, 190], [a0, 230], [a0 + 100, 230], [a0 + 100, 190]], stål);
      drP([[a0 + 10, 150], [a0 + 10, 190], [a0 + 90, 190], [a0 + 90, 150]], sort);
      drP([[a0, R_AKSEL], [a0, 150], [a0 + 100, 150], [a0 + 100, R_AKSEL]], stål);
    }
    drP([[1900, R_AKSEL], [1900, R_AKSEL + 10], [2050, R_AKSEL + 10], [2050, R_AKSEL]], stål); // stålbøsningen
    drP([[1930, R_AKSEL + 10], [1930, 140], [1958, 140], [1958, R_AKSEL + 10]], sort); // læbetætningerne
    drP([[2000, R_AKSEL + 10], [2000, 150], [2030, 150], [2030, R_AKSEL + 10]], sort); // plantætningen
    drP([[-1500, R_AKSEL], [-1500, 300], [-1470, 300], [-1470, R_AKSEL]], stål); // bremseskiven
    const kaliber = new T.Mesh(new T.BoxGeometry(mm(90), mm(120), mm(80)), mørk);
    kaliber.position.set(mm(-1485), mm(-H1 - 300), mm(-120));
    azi.add(kaliber);
    const beslag = new T.Mesh(new T.BoxGeometry(mm(60), mm(140), mm(40)), mørk);
    beslag.position.set(mm(-1485), mm(-H1 - 425), mm(-120));
    azi.add(beslag);

    // Propellen: navet og fire blade som skrueflader med stigningen; trykside agterud, sugeside forud
    const propel = new T.Group();
    propel.position.y = mm(-H1);
    azi.add(propel);
    const navG = new T.Group();
    navG.rotation.y = Math.PI / 2;
    navG.add(drej(T, [[0, 2050], [300, 2050], [300, 2200], [230, 2330], [0, 2400]].map(([r, a]) => [mm(r), mm(a)] as [number, number]), bronze, { segmenter: 48 }));
    propel.add(navG);
    const R = D_PROPEL / 2;
    const R_ROD = 280;
    const k = STIGNING / (2 * Math.PI);
    const X_BLAD = 2180;
    const korde = (x: number) => (x < 0.6 ? 0.62 + (0.38 * (x - 0.24)) / 0.36 : 1 - (0.62 * (x - 0.6)) / 0.4);
    const bladPunkt = (r: number, u: number, side: number): [number, number, number] => {
      const x = r / R;
      const c = 820 * Math.max(0.1, korde(x));
      const t = D_PROPEL * (0.045 - 0.04 * (x - R_ROD / R) / (1 - R_ROD / R));
      const ℓ = Math.hypot(r, k);
      const s = (u * c) / 2;
      const θ = s / ℓ;
      const τ = side ? Math.max(1, t * (1 - u * u)) : 0;
      return [X_BLAD - (k * s) / ℓ + (τ * r) / ℓ, r * Math.cos(θ) + (τ * k * Math.sin(θ)) / ℓ, r * Math.sin(θ) - (τ * k * Math.cos(θ)) / ℓ];
    };
    const NR = 20;
    const NS = 18;
    const bladGeo = (() => {
      const pos: number[] = [];
      const idx: number[] = [];
      for (const side of [0, 1]) {
        for (let i = 0; i <= NR; i++) {
          const r = R_ROD + ((R - R_ROD) * i) / NR;
          for (let j = 0; j <= NS; j++) {
            const [px, py, pz] = bladPunkt(r, -Math.cos((Math.PI * j) / NS), side);
            pos.push(mm(px), mm(py), mm(pz));
          }
        }
      }
      const iv = (side: number, i: number, j: number) => side * (NR + 1) * (NS + 1) + i * (NS + 1) + j;
      const firkant = (a: number, b: number, c: number, d: number) => idx.push(a, b, c, a, c, d);
      for (let i = 0; i < NR; i++) {
        for (let j = 0; j < NS; j++) {
          firkant(iv(0, i, j), iv(0, i + 1, j), iv(0, i + 1, j + 1), iv(0, i, j + 1));
          firkant(iv(1, i, j), iv(1, i, j + 1), iv(1, i + 1, j + 1), iv(1, i + 1, j));
        }
        firkant(iv(0, i, 0), iv(1, i, 0), iv(1, i + 1, 0), iv(0, i + 1, 0));
        firkant(iv(0, i, NS), iv(0, i + 1, NS), iv(1, i + 1, NS), iv(1, i, NS));
      }
      for (let j = 0; j < NS; j++) {
        firkant(iv(0, 0, j), iv(0, 0, j + 1), iv(1, 0, j + 1), iv(1, 0, j));
        firkant(iv(0, NR, j), iv(1, NR, j), iv(1, NR, j + 1), iv(0, NR, j + 1));
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    })();
    for (let b = 0; b < Z_BLAD; b++) {
      const blad = new T.Mesh(bladGeo, bronze);
      blad.rotation.x = (2 * Math.PI * b) / Z_BLAD;
      propel.add(blad);
    }

    // Vandstrømmen (laget "tryk") ind forfra gennem propellen og bagud langs poden; strømmen (laget "effekt")
    // gennem slæberingen og staget ned til statoren
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const ring = (vinkel: number) => {
      const [cy, cz] = [Math.cos(vinkel), Math.sin(vinkel)];
      return P([[3700, 1250], [2700, 1180], [2250, 1040], [1800, 950], [600, 900], [-1200, 890], [-3300, 890]].map(([x, r]) => [x, -H1 + r * cy, r * cz]));
    };
    const vand = strømbånd(T, [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4].map(ring), {
      start: TRYKFARVER.lav, slut: 0x22c3e0, radius: mm(30), fart: 0.3, antal: 8, opacitet: 0.85,
    });
    azi.add(vand.gruppe);
    const el = strømbånd(T, [P([[0, H3 - 40, 0], [0, 900, 0], [0, -300, 0], [-450, -1000, 190], [-900, -1420, 190], [-700, -H1 + 430, 160], [0, -H1 + 430, 120]])], {
      start: 0xf2c94c, slut: 0xf29d38, radius: mm(26), fart: 0.35, antal: 7, opacitet: 0.9,
    });
    azi.add(el.gruppe);

    // Ankre: de drejende deles ankre følger styrevinklen
    const lokale: [THREE.Vector3, THREE.Vector3][] = [];
    const drejende = (x: number, y: number, z: number) => {
      const a = v(mm(x), mm(y), mm(z));
      const b = a.clone();
      lokale.push([a, b]);
      return b;
    };
    const op = new T.Vector3(0, 1, 0);
    const stil = (t: number) => {
      const δ = 0.55 * Math.sin(0.25 * t);
      azi.rotation.y = δ;
      propel.rotation.x = -t * 2.4;
      for (const [a, b] of lokale) b.copy(a).applyAxisAngle(op, δ);
    };
    const pf = (x: number, y: number, z: number) => v(mm(x), mm(y), mm(z));
    const ankre = {
      az_flange: pf(D3 / 2, 40, 0),
      az_drejekrans: pf(0, 230, 1000),
      az_styremotor: pf(-250, 1100, 870),
      az_slaebering: pf(0, 1650, 160),
      az_klemkasse: pf(800, 1000, 450),
      az_panel: pf(-825, 1075, 150),
      az_stag: drejende(-459, -1000, 168),
      az_hus: drejende(400, -H1 + R1, 0),
      az_stator: drejende(0, -H1 + 420, 0),
      az_rotor: drejende(-300, -H1 + 250, 0),
      az_lejer: drejende(1240, -H1 + 210, 0),
      az_taetning: drejende(1944, -H1 + 125, 0),
      az_bremse: drejende(-1485, -H1 + 250, 0),
      az_propel: drejende(2150, -H1 + 300, 0),
      az_vand: drejende(3400, -H1 + 860, 860),
      az_overtryk: drejende(-1900, -H1 + 200, 0),
      az_effekt: drejende(-450, -1000, 190),
      az_vinkel: pf(1000, 230, 0),
      az_koeling: drejende(300, -H1 - R1, 0),
    };
    stil(0);

    return {
      gruppe,
      ankre,
      lagObjekter: { tryk: [vand.gruppe], effekt: [el.gruppe] },
      kamera: { position: [6.4, 1.0, 10.6], mål: [1.0, -1.0, 0] },
      opdater(t) {
        stil(t);
        vand.opdater(t);
        el.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

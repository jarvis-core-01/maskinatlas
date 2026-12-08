// Bovpropel (elektrisk tunnelthruster) VETUS BOW PRO BOWB057 i et tunnelrør på 150 mm, tegnet efter VETUS' installations-
// manual 020807.04: hovedmålene (samlet højde over tunnelaksen, motorens bredde og længde fordelt om benets akse,
// propellens afstand fra benet, tunnelens diameter, mindste vanddybde over tunnelen), de tekniske data (EC-motor med
// styring og lader, vinkelgear med skrå fortanding og udveksling en til en i oliebad, propel med seks
// blade med asymmetrisk profil af polyacetal, trækkraft, tunnelrør af stål med ydre diameter og godstykkelse) og montagen (mellemflange med
// pakning og isoleringsbøsninger, fleksibel kobling, zinkanode, frigang mellem propel og tunnelvæg, afrundet overgang
// til skroget, tunnellængde). Motorens, halestykkets og propellens former er tegnet efter tegningen; skroget er et
// forenklet snit gennem forskibet.
// Tunnelen går tværskibs langs x, y er op fra tunnelens akse, z er langskibs. Snittet går gennem tunnelen og benet
// (z > 0 er væk).
import type * as THREE from 'three';
import { drej, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra manualen. Mål i mm.
const D_TUNNEL = 150;
const D_RØR = 159;
const H_TOP = 434; // fra tunnelaksen til motorens top
const B_MOTOR = 168;
const L_VENSTRE = 210; // motor og styring mod −x fra benets akse
const L_HØJRE = 99;
const X_PROPEL = 91;
const DYBDE_MIN = 150;
const FRIGANG = 1.5;
const R_KANT = 15; // tunnelendernes afrunding
// Antaget
const HÆLD = 0.45; // skrogsidens hældning (vandret pr. lodret)
const B0 = 220; // halv bredde af skroget i tunnelens højde
const Y_KØL = -220;
const Y_SKROG1 = 330;
const T_PLADE = 8;
const Z_SKROG = 220;

export const bovpropel: Komponent = {
  id: 'bovpropel',
  titel: 'Bovpropel',
  beskrivelse: 'Elektrisk bovpropel i et tunnelrør tværs gennem forskibet, skåret igennem langs tunnelen. Motoren står tørt over tunnelen og driver via en fleksibel kobling og en lodret aksel et vinkelgear i halestykket, der drejer propellen i tunnelen. Propellen kan dreje begge veje, så vandet skydes til den ene eller den anden side, og stævnen skubbes den modsatte vej.',
  fag: 'Elektriske maskiner',
  kilde: {
    titel: 'Installation manual BOW PRO Series Thruster BOWB057',
    udgiver: 'VETUS',
    udgave: '020807.04',
    url: 'https://vetus.com/asset/installation-manual-bow-pro-thruster-150-mm-bowb057/',
    model: 'BOW PRO BOWB057, tunnel på 150 mm',
    maal: [
      'Samlet højde over tunnelaksen, motorens bredde og længde om benets akse, propellens afstand fra benet, tunnelens diameter og mindste vanddybde over tunnelen (hovedmålene)',
      'EC-motor med styring og lader, vinkelgear med skrå fortanding i oliebad, propel med seks blade med asymmetrisk profil af polyacetal, trækkraft, optaget effekt og driftsform, tunnelrør af stål (de tekniske data)',
      'Mellemflange med pakning og isoleringsbøsninger, fleksibel kobling, zinkanode, frigang mellem propel og tunnelvæg, afrundede tunnelender og tunnellængde (montagen)',
    ],
    antaget: [
      'Motorens, styringens, halestykkets og propellens former er tegnet efter tegningen, ikke efter mål',
      'Skroget er et forenklet snit gennem forskibet med antaget form og pladetykkelse; tunnelens længde følger skroget',
      'Vandlinjen er tegnet i den mindste tilladte dybde over tunnelen',
      'Vinkelgearet er tegnet som to glatte keglehjul uden tænder',
    ],
    stykliste: 'Montagetegningerne og de tekniske data',
  },
  dele: [
    { navn: 'EC-motor med styring', label: 'bp_motor' },
    { navn: 'Fleksibel kobling', label: 'bp_kobling' },
    { navn: 'Mellemflange med isolering', label: 'bp_flange' },
    { navn: 'Halestykke med vinkelgear', label: 'bp_hale' },
    { navn: 'Propel', label: 'bp_propel' },
    { navn: 'Zinkanode', label: 'bp_zink' },
    { navn: 'Tunnelrør', label: 'bp_tunnel' },
    { navn: 'Skrog', label: 'bp_skrog' },
  ],
  labels: [
    { id: 'bp_motor', lag: 'dele', gruppe: 'Bovpropel', navn: 'Motor', def: 'En børsteløs motor med indbygget styring. Den må kun køre i korte perioder ad gangen, fordi den er bygget lille til en stor effekt.' },
    { id: 'bp_kobling', lag: 'dele', gruppe: 'Bovpropel', navn: 'Kobling', def: 'En fleksibel kobling mellem motoren og akslen ned til halestykket tager små skævheder og stød.' },
    { id: 'bp_flange', lag: 'dele', gruppe: 'Bovpropel', navn: 'Mellemflange', def: 'Flangen spændes på tunnelrøret med en pakning og isolerende bøsninger, så der ikke opstår galvanisk tæring mellem halestykket og et tunnelrør af metal.' },
    { id: 'bp_hale', lag: 'dele', gruppe: 'Bovpropel', navn: 'Halestykke', def: 'I halestykket vender et vinkelgear i oliebad bevægelsen fra den lodrette aksel til propelakslen langs tunnelen.' },
    { id: 'bp_propel', lag: 'dele', gruppe: 'Bovpropel', navn: 'Propel', def: 'Propellen af plast har seks blade med asymmetrisk profil og må ikke stikke ud af tunnelen. Der skal være en lille frigang til tunnelvæggen hele vejen rundt.' },
    { id: 'bp_zink', lag: 'dele', gruppe: 'Bovpropel', navn: 'Zinkanode', def: 'Zinkanoden tæres i stedet for halestykket og skal skiftes, før den er brugt op.' },
    { id: 'bp_tunnel', lag: 'dele', gruppe: 'Bovpropel', navn: 'Tunnelrør', def: 'Røret går tværs gennem skroget under vandlinjen. Overgangen til skroget påvirker både trækkraften og skibets modstand under sejlads; afrundede ender er bedre end skarpe.' },
    { id: 'bp_skrog', lag: 'dele', gruppe: 'Bovpropel', navn: 'Skrog', def: 'Forskibet, som tunnelen går tværs igennem. Tunnelen skal ligge så dybt under vandlinjen, at propellen ikke suger luft og mister trækkraft.' },
    { id: 'bp_vand', lag: 'tryk', navn: 'Vandstrøm', def: 'Propellen skyder vandet ud af tunnelen til den ene side, og stævnen skubbes til den anden.' },
    { id: 'bp_F', lag: 'effekt', navn: 'Trækkraft', symbol: 'F', enhed: 'N', def: 'Kraften, propellen skubber stævnen med. Den bliver mindre, hvis tunnelen er for lang, eller enderne er skarpe.' },
    { id: 'bp_P', lag: 'effekt', navn: 'Optaget effekt', symbol: 'P', enhed: 'kW', def: 'Den elektriske effekt fra batteriet. Strømmen er stor, så kablerne skal være tykke og korte.' },
    { id: 'bp_t', lag: 'effekt', navn: 'Driftstid', symbol: 't', enhed: 'min', def: 'Motoren må kun køre et begrænset antal minutter ad gangen eller pr. time ved fuld effekt; ellers bliver den for varm.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 90; // 1 enhed = 90 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.45, metalness: 0.4, side: T.DoubleSide, clippingPlanes: snit, ...ekstra });
    const stål = mat(0x7d858d, { metalness: 0.5, roughness: 0.45 });
    const skrogMat = mat(0x9c3a33, { metalness: 0.2, roughness: 0.6 });
    const alu = mat(0xb7bdc4, { metalness: 0.5 });
    const motorMat = mat(0x2e3237, { metalness: 0.35, roughness: 0.5 });
    const blå = mat(0x1f4e8c, { metalness: 0.3 });
    const propMat = mat(0xe9e7df, { metalness: 0.05, roughness: 0.5 });
    const gummi = mat(0x1d1e20, { roughness: 0.85 });
    const zink = mat(0x9ea4a9, { metalness: 0.4, roughness: 0.7 });
    const messing = mat(0xc9a64a, { metalness: 0.6 });
    const gruppe = new T.Group();

    const omX = (profil: [number, number][], m: THREE.Material, far: THREE.Object3D = gruppe, seg = 48) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.add(drej(T, mmP(profil), m, { segmenter: seg }));
      far.add(g);
      return g;
    };
    const lodret = (profil: [number, number][], m: THREE.Material, x = 0, far: THREE.Object3D = gruppe, seg = 48) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.position.x = mm(x);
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

    const rT = D_TUNNEL / 2;
    const rR = D_RØR / 2;
    const rKant = rT + R_KANT; // hvor afrundingen møder skrogets yderside
    const y0 = rR + 32; // mellemflangens top

    // Skroget: to skrå sider og en bund, med et elliptisk hul, hvor tunnelen går igennem siden
    const hældV = Math.atan(HÆLD);
    const bredde = (y: number) => B0 + HÆLD * y; // sidens inderside
    for (const s of [-1, 1]) {
      const l = (Y_SKROG1 - Y_KØL) / Math.cos(hældV);
      const u0 = -Y_KØL / Math.cos(hældV); // hvor siden krydser tunnelens akse
      const form = new T.Shape([new T.Vector2(0, mm(-Z_SKROG)), new T.Vector2(mm(l), mm(-Z_SKROG)), new T.Vector2(mm(l), mm(Z_SKROG)), new T.Vector2(0, mm(Z_SKROG))]);
      form.holes.push(new T.Path().absellipse(mm(u0), 0, mm(rKant / Math.cos(hældV)), mm(rKant), 0, Math.PI * 2, true, 0));
      const plade = new T.Mesh(new T.ExtrudeGeometry(form, { depth: mm(T_PLADE), bevelEnabled: false, curveSegments: 40 }), skrogMat);
      // Pladens u går op langs siden, v langs z, tykkelsen udad; den drejes ind i xy-planet og spejles for bagbord
      plade.rotation.x = Math.PI / 2;
      const indre = new T.Group();
      indre.add(plade);
      indre.scale.y = s;
      const g = new T.Group();
      g.position.set(mm(s * bredde(Y_KØL)), mm(Y_KØL), 0);
      g.rotation.z = Math.PI / 2 - s * hældV;
      g.add(indre);
      gruppe.add(g);
    }
    kasse(-bredde(Y_KØL), bredde(Y_KØL), Y_KØL - T_PLADE, Y_KØL, -Z_SKROG, Z_SKROG, skrogMat); // bunden

    // Tunnelrøret fra skrogside til skrogside med afrundede ender. Det drejes som et lige rør og forskydes langs aksen,
    // så enderne følger de skrå sider; røret er stadig cylindrisk, fordi kun x flyttes.
    const xYder = B0 + T_PLADE / Math.cos(hældV); // skrogets yderside i tunnelens akse
    const højre: [number, number][] = [];
    for (let i = 0; i <= 8; i++) {
      const a = (i / 8) * (Math.PI / 2);
      højre.push([rKant - R_KANT * Math.cos(a), xYder - R_KANT + R_KANT * Math.sin(a)]);
    }
    højre.push([rKant, B0 - 2], [rR, B0 - 2]); // kraven, der fylder hullet i pladen
    const tunnel = drej(T, mmP([...højre, ...højre.slice().reverse().map(([r, x]) => [r, -x] as [number, number])]), stål) as THREE.Mesh;
    tunnel.geometry.rotateY(Math.PI / 2); // drejeaksen z → x
    const pos = tunnel.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setX(i, pos.getX(i) + Math.sign(pos.getX(i)) * HÆLD * pos.getY(i));
    tunnel.geometry.computeVertexNormals();
    gruppe.add(tunnel);
    // Mellemflangen: en sadel på tunnelens top med pakning
    kasse(-70, 70, rR, rR + 14, -55, 55, alu);
    kasse(-62, 62, rR + 14, rR + 17, -48, 48, gummi);
    kasse(-60, 60, rR + 17, rR + 32, -45, 45, alu);
    // Halestykket: benet ned gennem tunnelvæggen og gearhuset langs tunnelen med zinkanode i den ene ende
    const ben = new T.Shape([new T.Vector2(mm(-22), mm(-9)), new T.Vector2(mm(22), mm(-9)), new T.Vector2(mm(26), 0), new T.Vector2(mm(22), mm(9)), new T.Vector2(mm(-22), mm(9)), new T.Vector2(mm(-26), 0)]);
    const benMesh = new T.Mesh(new T.ExtrudeGeometry(ben, { depth: mm(rR + 20), bevelEnabled: false }), alu);
    benMesh.rotation.x = -Math.PI / 2;
    benMesh.position.y = 0;
    gruppe.add(benMesh);
    omX([[0, -62], [14, -60], [24, -45], [26, -20], [26, 50], [22, 62], [0, 62]], alu); // gearhuset
    omX([[0, -76], [10, -74], [14, -66], [14, -62], [0, -62]], zink); // zinkanoden
    // Vinkelgearet en til en i oliebadet: to ens keglehjul, hvis spidser mødes, hvor akslerne krydser hinanden
    const drev = new T.Group();
    gruppe.add(drev);
    lodret([[0, 4], [3.5, 4], [3.5, y0 + 20], [0, y0 + 20]], messing, 0, drev, 16); // den lodrette aksel op i koblingen
    const tandL = new T.Mesh(new T.ConeGeometry(mm(14), mm(14), 20, 1, true), messing);
    tandL.rotation.x = Math.PI; // spidsen nedad
    tandL.position.y = mm(7);
    drev.add(tandL);
    const propel = new T.Group();
    gruppe.add(propel);
    omX([[0, -14], [3.5, -14], [3.5, X_PROPEL + 30], [0, X_PROPEL + 30]], messing, propel, 16); // propelakslen
    const tandP = new T.Mesh(new T.ConeGeometry(mm(14), mm(14), 20, 1, true), messing);
    tandP.rotation.z = -Math.PI / 2; // spidsen mod propellen, hjulet på zinkanodens side
    tandP.position.x = mm(-7);
    propel.add(tandP);
    omX([[0, X_PROPEL - 18], [16, X_PROPEL - 16], [17, X_PROPEL + 14], [10, X_PROPEL + 22], [0, X_PROPEL + 22]], propMat, propel); // navet
    const stigning = Math.PI / 2 - 0.55;
    // Bladspidsen ligger lidt ud til siden og drejes med stigningen ud af planet; frigangen gælder for det yderste punkt
    const rSpids = Math.sqrt((rT - FRIGANG) ** 2 - (8 * Math.sin(stigning)) ** 2);
    for (let i = 0; i < 6; i++) {
      const blad = new T.Shape([new T.Vector2(mm(-8), mm(14)), new T.Vector2(mm(10), mm(14)), new T.Vector2(mm(18), mm(rSpids - 12)), new T.Vector2(mm(8), mm(rSpids)), new T.Vector2(mm(-6), mm(rSpids - 4)), new T.Vector2(mm(-12), mm(rSpids - 30))]);
      const me = new T.Mesh(new T.ExtrudeGeometry(blad, { depth: mm(3), bevelEnabled: false }), propMat);
      me.rotation.y = stigning;
      me.position.x = mm(X_PROPEL);
      const g = new T.Group();
      g.rotation.x = (i * Math.PI) / 3;
      g.add(me);
      propel.add(g);
    }

    // Motoren: koblingshus, motor med køleribber og topdæksel, styringen med køleflader mod −x og kabelforskruninger
    lodret([[44, y0], [52, y0], [52, y0 + 52], [44, y0 + 52]], alu); // koblingshuset er hult
    lodret([[0, y0 + 52], [52, y0 + 52], [52, y0 + 60], [0, y0 + 60]], alu);
    lodret([[0, y0 + 18], [30, y0 + 18], [30, y0 + 42], [0, y0 + 42]], gummi); // den fleksible kobling mellem de to aksler
    lodret([[0, y0 + 42], [5, y0 + 42], [5, y0 + 52], [0, y0 + 52]], messing); // motorens aksel
    lodret([[0, y0 + 60], [L_HØJRE - 15, y0 + 60], [L_HØJRE - 15, H_TOP - 30], [0, H_TOP - 30]], motorMat);
    for (let y = y0 + 75; y < H_TOP - 40; y += 14) lodret([[L_HØJRE - 15, y], [L_HØJRE, y], [L_HØJRE, y + 5], [L_HØJRE - 15, y + 5]], motorMat);
    lodret([[0, H_TOP - 30], [L_HØJRE - 15, H_TOP - 30], [L_HØJRE - 25, H_TOP], [0, H_TOP]], blå);
    kasse(-L_VENSTRE, -60, y0 + 70, H_TOP - 20, -B_MOTOR / 2, B_MOTOR / 2, motorMat); // styringen
    for (let x = -L_VENSTRE; x < -70; x += 12) kasse(x, x + 5, y0 + 90, H_TOP - 40, -B_MOTOR / 2 - 16, -B_MOTOR / 2, motorMat);
    for (const zc of [-40, 0, 40]) {
      const forskruning = lodret([[0, 0], [9, 0], [9, 18], [0, 18]], gummi, -L_VENSTRE + 50);
      forskruning.position.y = mm(y0 + 70 - 18);
      forskruning.position.z = mm(zc);
    }

    // Vandlinjen (tegnet i den mindste dybde over tunnelen) og vandet (laget "tryk"): strømmen skifter retning med propellen
    const yVand = rR + DYBDE_MIN;
    const vandMat = new T.MeshStandardMaterial({ color: 0x3f8fd8, transparent: true, opacity: 0.18, depthWrite: false, side: T.DoubleSide, clippingPlanes: snit });
    // Vandlinjen uden for skroget på begge sider
    const vandlinje = new T.Group();
    const bV = bredde(yVand);
    for (const s of [-1, 1]) {
      const flade = new T.Mesh(new T.PlaneGeometry(mm(500 - bV), mm(2 * Z_SKROG)), vandMat);
      flade.rotation.x = -Math.PI / 2;
      flade.position.set(mm(s * (bV + 500) / 2), mm(yVand), 0);
      vandlinje.add(flade);
    }
    const P = (pkt: [number, number, number][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const strøm = (retning: number) => strømbånd(T, [-40, 40].map((y) => P([[-retning * 470, y, -30], [-retning * xYder, y * 0.8, -30], [0, y * 0.9, -30], [retning * xYder, y * 0.8, -30], [retning * 490, y * 1.6, -30]])), {
      start: TRYKFARVER.lav, slut: TRYKFARVER.midt, radius: mm(5), fart: 0.8, antal: 6, opacitet: 0.9,
    });
    const tilHøjre = strøm(1);
    const tilVenstre = strøm(-1);
    const lagTryk = new T.Group();
    lagTryk.add(vandlinje, tilHøjre.gruppe, tilVenstre.gruppe);
    gruppe.add(lagTryk);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    let vinkel = 0;
    let sidst = 0;
    const stil = (t: number) => {
      // Skiftevis til styrbord og bagbord, med en pause imellem
      const fase = t % 12;
      const retning = fase < 5 ? 1 : fase >= 6 && fase < 11 ? -1 : 0;
      const dt = Math.max(0, Math.min(0.1, t - sidst));
      sidst = t;
      vinkel += retning * dt * 20;
      propel.rotation.x = vinkel;
      drev.rotation.y = vinkel; // keglehjulene ruller på hinanden
      tilHøjre.gruppe.visible = retning > 0;
      tilVenstre.gruppe.visible = retning < 0;
    };
    stil(0);
    return {
      gruppe,
      ankre: {
        bp_motor: p(L_HØJRE, H_TOP - 80, 0),
        bp_kobling: p(30, y0 + 30, 0),
        bp_flange: p(70, rR + 14, 0),
        bp_hale: p(26, 20, 0),
        bp_propel: p(X_PROPEL, rT - 10, 0),
        bp_zink: p(-74, 8, 0),
        bp_tunnel: p(-150, rR, 0),
        bp_skrog: p(bredde(200), 200, 0),
        bp_vand: p(380, 50, -30),
        bp_F: p(X_PROPEL + 22, 0, 0),
        bp_P: p(-L_VENSTRE, H_TOP - 20, 0),
        bp_t: p(0, H_TOP, 0),
      },
      lagObjekter: { tryk: [lagTryk] },
      kamera: { position: [2.2, 3.9, 12.5], mål: [0, 1.25, -0.6] },
      opdater(t) {
        stil(t);
        tilHøjre.opdater(t);
        tilVenstre.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

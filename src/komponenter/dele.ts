// Små byggeklodser, som flere komponenter bruger: materialer, cylindre og drejede dele langs en akse (også med lukkede
// snitflader), maskinelementer (kugleleje, O-ring, fjeder, sekskant) og et manometer.
import type * as THREE from 'three';

/**
 * Materialerne. snit.x skærer huse og roterende dele, snit.z skærer de øvrige huse og de små indre dele (tætninger,
 * lejer, pakninger). Med kryds: true fjernes kun det, der ligger bag alle planerne – et hjørnesnit.
 * Samme stof har samme farve i alle modeller: gummi er næsten sort, kul mørkegrå, keramik næsten hvid, bronze gylden,
 * aluminium blågrå og plast hvid.
 */
export function materialer(T: typeof THREE, snit: { x?: THREE.Plane[]; z?: THREE.Plane[]; kryds?: boolean } = {}) {
  const std = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
    new T.MeshStandardMaterial({ color: farve, roughness: 0.6, metalness: 0.1, side: T.DoubleSide, clipIntersection: !!snit.kryds, ...ekstra });
  const x = snit.x ?? [];
  const z = snit.z ?? [];
  return {
    hus: std(0xc9ced6, { clippingPlanes: x }),
    husSnitZ: std(0xc9ced6, { clippingPlanes: z }),
    roterende: std(0xe58a5c, { roughness: 0.5, clippingPlanes: x }),
    roterendeHel: std(0xe58a5c, { roughness: 0.5 }),
    staal: std(0x9aa3ad, { metalness: 0.6, roughness: 0.35 }),
    staalSnit: std(0x9aa3ad, { metalness: 0.6, roughness: 0.35, clippingPlanes: z }),
    leje: std(0x6f7987, { metalness: 0.5, roughness: 0.4 }),
    lejeSnit: std(0x6f7987, { metalness: 0.5, roughness: 0.4, clippingPlanes: z }),
    fod: std(0xa9b0ba, { roughness: 0.8 }),
    skive: std(0xf6f6f3, { roughness: 0.9 }),
    ramme: std(0x434955, { roughness: 0.5 }),
    viser: std(0xd2453b),
    olie: std(0x2f6fe0, { roughness: 0.4, transparent: true, opacity: 0.85 }),
    gummi: std(0x32363c, { roughness: 0.9, clippingPlanes: z }), // næsten sort, men lys nok til at kunne ses mod den mørke baggrund
    kul: std(0x5b616c, { roughness: 0.75, clippingPlanes: z }),
    keramik: std(0xeeeeea, { roughness: 0.3, clippingPlanes: z }),
    fjeder: std(0x8c96a3, { metalness: 0.7, roughness: 0.3, clippingPlanes: z }),
    bronze: std(0xb88a4a, { metalness: 0.5, roughness: 0.45, clippingPlanes: z }),
    pakning: std(0x55604f, { roughness: 0.95, clippingPlanes: z }),
    alu: std(0xaebac8, { roughness: 0.5, metalness: 0.15, clippingPlanes: z }),
    plast: std(0xf0eee4, { roughness: 0.8, clippingPlanes: z }),
    foring: std(0x4a5058, { roughness: 0.85, clippingPlanes: z }), // gummiforinger og andre store gummiflader: lysere end gummi, så formen kan ses
    kobber: std(0xc0773f, { metalness: 0.6, roughness: 0.4, clippingPlanes: z }), // viklinger og ledere
    jern: std(0x707985, { metalness: 0.55, roughness: 0.45, clippingPlanes: z }), // elektroblik, polsko og åg
    skum: std(0xd9b44a, { roughness: 0.95, metalness: 0, clippingPlanes: z }), // PUR-skum og anden skumisolering: okkergul og mat
    kappe: std(0x555b63, { roughness: 0.55, metalness: 0.05, clippingPlanes: z }), // kapperør af PE-HD og andre sorte plastkapper: mørkegrå, så formen kan ses mod baggrunden
    uld: std(0xeadf9a, { roughness: 1, metalness: 0, clippingPlanes: z }), // mineraluld og glasuld: lys gul og mat (lysere end PUR-skum)
    glas: std(0xd6eef5, { roughness: 0.08, metalness: 0, transparent: true, opacity: 0.22, depthWrite: false, clippingPlanes: z }), // glas: næsten klart, så det, der ligger bag, kan ses
    absorber: std(0x22407f, { roughness: 0.55, metalness: 0.2, clippingPlanes: z }), // selektiv absorberflade i solfangere: mørkeblå og mat
    magnet: std(0x5f6a80, { roughness: 0.4, metalness: 0.35, clippingPlanes: z }), // permanentmagneter (fx neodym): mørk blågrå, mørkere end stål og jern
  };
}
export type Materialer = ReturnType<typeof materialer>;

/**
 * Form med huller klar til ExtrudeGeometry. ExtrudeGeometry vender kun hullerne, når den ydre kontur går mod uret;
 * går konturen med uret, og hullerne også gør det, vender hullernes sider forkert, og snitfladen fylder hullet ud.
 * Returnerer formen med den ydre kontur mod uret (som punkter med samme antal segmenter, som ExtrudeGeometry bruger).
 */
export function modUret(T: typeof THREE, f: THREE.Shape, segmenter: number): THREE.Shape {
  const { shape, holes } = f.extractPoints(segmenter);
  if (!holes.length || !T.ShapeUtils.isClockWise(shape)) return f;
  const ny = new T.Shape([...shape].reverse());
  ny.holes = holes.map((h) => new T.Path(h));
  return ny;
}

/** Cylinder (eller rør, hvis indre radius er sat) langs z-aksen fra z0 til z1. */
export function cylZ(T: typeof THREE, r: number, z0: number, z1: number, mat: THREE.Material, indre = 0, segmenter = 48) {
  let geo: THREE.BufferGeometry;
  if (indre > 0) {
    const form = new T.Shape().absarc(0, 0, r, 0, Math.PI * 2, false);
    form.holes.push(new T.Path().absarc(0, 0, indre, 0, Math.PI * 2, true));
    geo = new T.ExtrudeGeometry(form, { depth: z1 - z0, bevelEnabled: false, curveSegments: segmenter });
    geo.translate(0, 0, z0);
  } else {
    geo = new T.CylinderGeometry(r, r, z1 - z0, segmenter);
    geo.rotateX(Math.PI / 2);
    geo.translate(0, 0, (z0 + z1) / 2);
  }
  return new T.Mesh(geo, mat);
}

/**
 * Kile: det stykke af en drejet del, der er skåret væk ved et snit, som vinklerne [fra, til] i radianer, mod uret fra
 * +x i xy-planet. Et kvartsnit, der fjerner x < 0 og y > 0, er [π/2, π].
 */
export type Kile = [number, number];

// Samme materiale uden snitplaner: en del med lukkede snitflader skal ikke også skæres af planerne, for så flimrer
// fladerne, der ligger præcis i planet.
const uskåret = new WeakMap<THREE.Material, THREE.Material>();
function udenSnit(mat: THREE.Material) {
  let hel = uskåret.get(mat);
  if (!hel) {
    hel = mat.clone();
    hel.clippingPlanes = null;
    // En plan snitflade spejler intet, så metal bliver næsten sort uden et miljøkort: gør den mat som på en tegning
    if ('metalness' in hel) (hel as THREE.MeshStandardMaterial).metalness = Math.min((hel as THREE.MeshStandardMaterial).metalness, 0.2);
    uskåret.set(mat, hel);
  }
  return hel;
}

/**
 * Drejet del langs z-aksen: profilet er en lukket kontur af punkter [r, z] (radius, aksial position), som drejes
 * rundt om akslen. Bruges til huse, ringe, bælge og andet, der er rundt om akslen.
 * Med kile tegnes delen kun uden for kilen, og snitfladerne lukkes, så profilet står massivt som på en snittegning.
 * En del med kile må ikke drejes om z, for så drejer snittet med: læg den i en gruppe, der står stille (den er rund og
 * ser ens ud, uanset om den drejer), og lad kun det, der ikke er rundt (skovle, kiler, møtrikker), dreje.
 */
export function drej(T: typeof THREE, profil: [number, number][], mat: THREE.Material, o: { kile?: Kile; segmenter?: number } = {}) {
  const pkt = profil.map(([r, z]) => new T.Vector2(r, z));
  if (!pkt[0].equals(pkt[pkt.length - 1])) pkt.push(pkt[0].clone());
  const segmenter = o.segmenter ?? 64;
  if (!o.kile) {
    const geo = new T.LatheGeometry(pkt, segmenter);
    geo.rotateX(Math.PI / 2); // drejeaksen y → z
    return new T.Mesh(geo, mat);
  }
  // LatheGeometry lægger vinklen φ fra +z mod +x; efter drejningen y → z svarer φ til vinklen φ − π/2 i xy-planet.
  const [fra, til] = o.kile;
  const længde = 2 * Math.PI - (til - fra);
  const hel = udenSnit(mat);
  const geo = new T.LatheGeometry(pkt, Math.max(8, Math.round((segmenter * længde) / (2 * Math.PI))), til + Math.PI / 2, længde);
  geo.rotateX(Math.PI / 2);
  const gruppe = new T.Group();
  gruppe.add(new T.Mesh(geo, hel));
  // Snitfladerne: profilet selv, lagt i de to halvplaner, hvor kilen begynder og slutter
  const form = new T.Shape(pkt.slice(0, -1));
  for (const v of [fra, til]) {
    const flade = new T.ShapeGeometry(form);
    const pos = flade.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const r = pos.getX(i);
      const z = pos.getY(i);
      pos.setXYZ(i, r * Math.cos(v), r * Math.sin(v), z);
    }
    flade.computeVertexNormals();
    gruppe.add(new T.Mesh(flade, hel));
  }
  return gruppe;
}

/**
 * Sporkugleleje langs z med centrum i zMidt: inderring, yderring og en krans af kugler i et bur. d, D og B er boring,
 * udvendig diameter og bredde. Ringene bruger materialet ring; med kile skæres ringene og burets ringe med lukkede
 * snitflader, mens kuglerne vises hele som på en snittegning.
 * Returnerer { gruppe, drejBur }: kald drejBur(vinkel) med cirka 40 % af akslens vinkel. Med kile skjules de kugler,
 * der ligger helt inde i det bortskårne stykke, så kun kuglerne i snitfladerne ses, som på en snittegning.
 */
export function kugleleje(T: typeof THREE, m: Materialer, o: { d: number; D: number; B: number; zMidt: number; ring?: THREE.Material; kile?: Kile }) {
  const ring = o.ring ?? m.lejeSnit;
  const ri = o.d / 2;
  const ry = o.D / 2;
  const rK = 0.16 * (o.D - o.d); // kuglens radius: cirka en tredjedel af ringhøjden
  const rP = (ri + ry) / 2; // kuglernes centerkreds
  const z0 = o.zMidt - o.B / 2;
  const z1 = o.zMidt + o.B / 2;
  const f = o.B * 0.06; // fase på ringenes kanter
  const gruppe = new T.Group();
  // Inderring og yderring med en løbebane: en rille, der er en cirkelbue lidt større end kuglen
  const rille = (s: number): [number, number][] => {
    const pkt: [number, number][] = [];
    for (let i = -6; i <= 6; i++) {
      const dz = (i / 6) * 0.78 * rK;
      pkt.push([rP + s * Math.sqrt((1.04 * rK) ** 2 - dz ** 2), o.zMidt + dz]);
    }
    return pkt;
  };
  const skulder = Math.sqrt((1.04 * rK) ** 2 - (0.78 * rK) ** 2); // rillens kant
  const k = { kile: o.kile };
  gruppe.add(drej(T, [[ri, z0 + f], [ri + f, z0], [rP - skulder, z0], ...rille(-1), [rP - skulder, z1], [ri + f, z1], [ri, z1 - f]], ring, k));
  gruppe.add(drej(T, [[ry, z0 + f], [ry - f, z0], [rP + skulder, z0], ...rille(1), [rP + skulder, z1], [ry - f, z1], [ry, z1 - f]], ring, k));
  const bur = new T.Group();
  const antal = Math.max(7, Math.round((2 * Math.PI * rP) / (2 * rK * 1.7)));
  const kugleGeo = new T.SphereGeometry(rK, 18, 12);
  const kugler: THREE.Mesh[] = [];
  for (let i = 0; i < antal; i++) {
    const v = (i * 2 * Math.PI) / antal;
    const kugle = new T.Mesh(kugleGeo, m.staal);
    kugle.position.set(rP * Math.cos(v), rP * Math.sin(v), o.zMidt);
    bur.add(kugle);
    kugler.push(kugle);
  }
  // Buret: to tynde, presset stålringe på hver side af kuglerne. De er runde og står stille, så et snit i dem ikke drejer.
  for (const s of [-1, 1]) {
    const zb = o.zMidt + s * 0.7 * rK;
    const [a, b, c, d] = [rP - 0.32 * rK, rP + 0.32 * rK, zb - 0.06 * rK, zb + 0.06 * rK];
    gruppe.add(drej(T, [[a, c], [b, c], [b, d], [a, d]], m.fjeder, k));
  }
  gruppe.add(bur);
  const halv = rK / rP; // kuglens halve vinkelbredde set fra akslen
  const toPi = 2 * Math.PI;
  function drejBur(vinkel: number) {
    bur.rotation.z = vinkel % toPi;
    if (!o.kile) return;
    const [fra, til] = o.kile;
    kugler.forEach((kugle, i) => {
      const v = ((((i * toPi) / antal + bur.rotation.z - fra) % toPi) + toPi) % toPi; // vinkel målt fra kilens start
      kugle.visible = !(v > halv && v < til - fra - halv);
    });
  }
  drejBur(0);
  return { gruppe, drejBur };
}

/** O-ring (torus) om z-aksen: rMidt er ringens midterradius, rSnor snorens radius. Med kile ses det runde snit. */
export function oring(T: typeof THREE, rMidt: number, rSnor: number, z: number, mat: THREE.Material, kile?: Kile) {
  if (kile) {
    const snor: [number, number][] = [];
    for (let i = 0; i < 20; i++) snor.push([rMidt + rSnor * Math.cos((i * Math.PI) / 10), z + rSnor * Math.sin((i * Math.PI) / 10)]);
    return drej(T, snor, mat, { kile });
  }
  const geo = new T.TorusGeometry(rMidt, rSnor, 12, 64);
  geo.translate(0, 0, z);
  return new T.Mesh(geo, mat);
}

/**
 * Skruefjeder om z-aksen fra z0 til z1: rMidt er vindingernes midterradius, rTraad trådens radius. Med kile lukkes
 * trådens snit med små skiver, hvor vindingerne går gennem snitfladerne; fjederen skal så stå stille.
 */
export function fjeder(T: typeof THREE, rMidt: number, rTraad: number, z0: number, z1: number, vindinger: number, mat: THREE.Material, kile?: Kile) {
  const pkt: THREE.Vector3[] = [];
  const n = Math.ceil(vindinger * 32);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const v = t * vindinger * 2 * Math.PI;
    pkt.push(new T.Vector3(rMidt * Math.cos(v), rMidt * Math.sin(v), z0 + (z1 - z0) * t));
  }
  const tråd = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pkt), n, rTraad, 8, false), mat);
  tråd.userData.åben = true; // røret har ingen ender, så snitflader.ts springer det over
  if (!kile) return tråd;
  const gruppe = new T.Group();
  gruppe.add(tråd);
  const hel = udenSnit(mat);
  const skive = new T.CircleGeometry(rTraad, 16);
  for (const v of kile) {
    for (let k = 0; ; k++) {
      const t = (v + 2 * Math.PI * k) / (2 * Math.PI * vindinger);
      if (t > 1) break;
      const s = new T.Mesh(skive, hel);
      s.position.set(rMidt * Math.cos(v), rMidt * Math.sin(v), z0 + (z1 - z0) * t);
      s.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(-Math.sin(v), Math.cos(v), 0));
      gruppe.add(s);
    }
  }
  return gruppe;
}

/**
 * Den bageste halvdel af et hus eller en plade, der er skåret over i planet z = 0: snitfladen med boringer, kanaler og
 * lommer skåret ned i som en højdeflade, siderne og bagsiden. Til huse med kanaler, der ikke kan drejes (porte på tværs,
 * skrå boringer), når forsiden alligevel er skåret væk; three.js har ingen boolske operationer.
 * dybde(x, y) er, hvor dybt (mod −z) der er boret ved (x, y), i model-enheder. En dybde på hele tykkelsen betyder, at der
 * ikke er noget materiale: et gennemgående hul eller uden for husets omrids. En rund boring med radius r langs en linje i
 * snitplanet har dybden √(r² − a²), hvor a er afstanden til linjen. Delen er ikke skåret af snitplanerne: brug et
 * materiale uden clippingPlanes (fx m.hus.clone() med clippingPlanes = []), så snitflader.ts lader den være.
 */
export function halvblok(
  T: typeof THREE,
  o: {
    x: [number, number];
    y: [number, number];
    tykkelse: number;
    dybde: (x: number, y: number) => number;
    trin: number;
    /** Omridset, hvis det ikke er et rektangel: laveste og højeste y ved x. Gitteret lægges ind på det, så kanten bliver ret. */
    omrids?: (x: number) => [number, number];
    /**
     * Bagsidens dybde ved (x, y), hvis bagsiden ikke er flad: fx √(R² − y²) for et rundt hus om x-aksen, så huset er rundt
     * set udefra. Højst tykkelse; 0 betyder intet materiale.
     */
    bag?: (x: number, y: number) => number;
  },
  mat: THREE.Material,
) {
  const gruppe = new T.Group();
  const [x0, x1] = o.x;
  const [y0, y1] = o.y;
  const nx = Math.round((x1 - x0) / o.trin) + 1;
  const ny = Math.round((y1 - y0) / o.trin) + 1;
  const hx = (x1 - x0) / (nx - 1);
  const hy = (y1 - y0) / (ny - 1);
  const b = (x: number, y: number) => (o.bag ? Math.min(o.tykkelse, Math.max(0, o.bag(x, y))) : o.tykkelse);
  const d = (x: number, y: number) => Math.min(b(x, y), Math.max(0, o.dybde(x, y)));
  const top: number[] = [];
  const bag: number[] = [];
  const væk: boolean[] = [];
  const rand: boolean[] = []; // intet materiale i hele dybden (randen af en buet bagside)
  // Med et omrids strækkes hver søjle i gitteret mellem omridsets bund og top i stedet for y0 og y1
  const yAt = (x: number, j: number) => {
    if (!o.omrids) return y0 + j * hy;
    const [lo, hi] = o.omrids(x);
    return lo + ((hi - lo) * j) / (ny - 1);
  };
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < ny; j++) {
      const x = x0 + i * hx;
      const y = yAt(x, j);
      const dd = d(x, y);
      top.push(x, y, -dd);
      const bb = b(x, y);
      bag.push(x, y, -bb);
      væk.push(dd >= bb);
      rand.push(bb <= 0);
    }
  }
  const iTop: number[] = [];
  const iBag: number[] = [];
  for (let i = 0; i < nx - 1; i++) {
    for (let j = 0; j < ny - 1; j++) {
      const a = i * ny + j;
      const b = (i + 1) * ny + j;
      const hjørner = [a, b, a + 1, b + 1];
      if (!hjørner.every((k) => væk[k])) iTop.push(a, b, a + 1, b, b + 1, a + 1);
      // Bagsiden springes over ved huller, men ikke ved randen af en buet bagside (dybde 0), så randen er lukket
      const hul = hjørner.some((k) => væk[k] && !rand[k]);
      if (!hul && !hjørner.every((k) => rand[k])) iBag.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  for (const [pos, idx] of [[top, iTop], [bag, iBag]] as const) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    gruppe.add(new T.Mesh(g, mat));
  }
  // Siderne langs omridset: fra bagsiden op til snitfladen (eller til bunden af en boring, der går ud gennem siden)
  const side = (n: number, punkt: (k: number) => [number, number]) => {
    const p: number[] = [];
    const ix: number[] = [];
    for (let k = 0; k < n; k++) {
      const [x, y] = punkt(k);
      p.push(x, y, -b(x, y), x, y, -d(x, y));
      if (k) ix.push(2 * k - 2, 2 * k, 2 * k - 1, 2 * k, 2 * k + 1, 2 * k - 1);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    gruppe.add(new T.Mesh(g, mat));
  };
  side(nx, (k) => [x0 + k * hx, yAt(x0 + k * hx, 0)]);
  side(nx, (k) => [x0 + k * hx, yAt(x0 + k * hx, ny - 1)]);
  side(ny, (k) => [x0, yAt(x0, k)]);
  side(ny, (k) => [x1, yAt(x1, k)]);
  return gruppe;
}

/** Sekskant (møtrik eller skruehoved) langs z fra z0 til z1 med hjørneradius r og evt. et rundt hul. */
export function sekskant(T: typeof THREE, r: number, z0: number, z1: number, mat: THREE.Material, hul = 0) {
  const form = new T.Shape();
  for (let i = 0; i < 6; i++) {
    const v = (i * Math.PI) / 3 + Math.PI / 6;
    if (i === 0) form.moveTo(r * Math.cos(v), r * Math.sin(v));
    else form.lineTo(r * Math.cos(v), r * Math.sin(v));
  }
  form.closePath();
  if (hul > 0) form.holes.push(new T.Path().absarc(0, 0, hul, 0, Math.PI * 2, true));
  const geo = new T.ExtrudeGeometry(form, { depth: z1 - z0, bevelEnabled: false, curveSegments: 24 });
  geo.translate(0, 0, z0);
  return new T.Mesh(geo, mat);
}

/**
 * Manometer: et rør (stud) ud fra målepunktet og en skive i enden. stud er retningen ud fra røret, front er den
 * retning, skiven vender; str skalerer hele manometeret. Returnerer gruppen og punktet midt på skiven (til label-ankeret).
 */
export function manometer(T: typeof THREE, m: Materialer, punkt: THREE.Vector3, stud: THREE.Vector3, front: THREE.Vector3, str = 1) {
  const g = new T.Group();
  const studGeo = new T.CylinderGeometry(0.022, 0.022, 0.2, 16);
  studGeo.translate(0, 0.1, 0);
  g.add(new T.Mesh(studGeo, m.staal));
  const ramme = new T.CylinderGeometry(0.1, 0.1, 0.045, 40);
  ramme.rotateX(Math.PI / 2);
  ramme.translate(0, 0.3, 0);
  g.add(new T.Mesh(ramme, m.ramme));
  const skive = new T.CircleGeometry(0.085, 40);
  skive.translate(0, 0.3, 0.024);
  g.add(new T.Mesh(skive, m.skive));
  const viser = new T.BoxGeometry(0.008, 0.07, 0.004);
  viser.translate(0, 0.035, 0);
  const viserMesh = new T.Mesh(viser, m.viser);
  viserMesh.position.set(0, 0.3, 0.028);
  viserMesh.rotation.z = -0.7;
  g.add(viserMesh);
  const y = stud.clone().normalize();
  const z = front.clone().normalize();
  const x = new T.Vector3().crossVectors(y, z);
  g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
  g.position.copy(punkt);
  g.scale.setScalar(str);
  const midt = punkt.clone().addScaledVector(y, 0.3 * str).addScaledVector(z, 0.03 * str);
  return { gruppe: g, midt };
}

/**
 * Strømbånd: væsken som gennemsigtige, bløde bånd langs kurver, med striber der løber i strømretningen og små
 * aflange streger, der hvirvler langs båndet. Farven går fra start over midt til slut langs kurven – brugt til at vise
 * trykket stige (blå → turkis → guld). Kurverne angives i det koordinatsystem, gruppen sættes ind i.
 * opdater(t) tager den samlede tid; står tiden stille, står strømmen stille.
 * sætMidtVed(u) flytter farveskiftet langs kurven, fx når en del, der giver trykfaldet, flytter sig (rotameterets
 * svævelegeme).
 */
export function strømbånd(
  T: typeof THREE,
  kurver: [number, number, number][][],
  o: { start: number; midt?: number; slut?: number; midtVed?: number; radius?: number; fart?: number; antal?: number; opacitet?: number },
) {
  const gruppe = new T.Group();
  const radius = o.radius ?? 0.035;
  const fart = o.fart ?? 0.55;
  const opacitet = Math.min(0.88, (o.opacitet ?? 0.3) * 1.95 + 0.12);
  const begræns = (u: number) => Math.max(0.08, Math.min(0.92, u));
  let midtVed = begræns(o.midtVed ?? 0.5);
  const cStart = new T.Color(o.start);
  const cMidt = new T.Color(o.midt ?? o.start);
  const cSlut = new T.Color(o.slut ?? o.midt ?? o.start);
  const kurveObj = kurver.map((pk) => new T.CatmullRomCurve3(pk.map(([x, y, z]) => new T.Vector3(x, y, z)), false, 'catmullrom', 0.4));

  const materiale = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: {
      uTid: { value: 0 },
      uOpacitet: { value: opacitet },
      uStart: { value: cStart },
      uMidt: { value: cMidt },
      uSlut: { value: cSlut },
      uMidtVed: { value: midtVed },
    },
    vertexShader: `
      attribute float aFase;
      varying vec2 vUv;
      varying float vFase;
      void main() {
        vUv = uv;
        vFase = aFase;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      varying vec2 vUv;
      varying float vFase;
      uniform float uTid, uOpacitet, uMidtVed;
      uniform vec3 uStart, uMidt, uSlut;
      void main() {
        float t = clamp(vUv.x, 0.0, 1.0);
        float tvaers = abs(vUv.y - 0.5) * 2.0;
        float kerne = exp(-tvaers * tvaers * 4.4);            // blødt tværsnit
        float ender = smoothstep(0.0, 0.14, t) * (1.0 - smoothstep(0.84, 1.0, t));
        float s1 = 0.52 + 0.48 * sin(t * 15.0 - uTid * 6.8 + vFase * 6.28318);
        float s2 = 0.62 + 0.38 * sin(t * 27.0 - uTid * 10.6 - vFase * 4.1);
        float stribe = pow(max(0.0, s1 * s2), 0.72);
        vec3 farve = mix(uStart, uMidt, smoothstep(uMidtVed * 0.52, uMidtVed, t));
        farve = mix(farve, uSlut, smoothstep(uMidtVed, min(0.96, uMidtVed + 0.22), t));
        farve = mix(farve, vec3(1.0), pow(kerne, 2.8) * 0.24 * stribe);
        float a = kerne * ender * (0.3 + 0.7 * stribe) * uOpacitet;
        if (a < 0.008) discard;
        gl_FragColor = vec4(farve, clamp(a, 0.0, 0.88));
      }`,
  });

  // Hvert bånd er to bånd på kryds, så det ses fra alle sider
  const SEG = 84;
  const bredde = radius * 2.55;
  kurveObj.forEach((kurve, nr) => {
    const fase = (nr * 0.618034) % 1;
    const pkt: THREE.Vector3[] = [];
    const sideA: THREE.Vector3[] = [];
    const sideB: THREE.Vector3[] = [];
    const op = new T.Vector3(0, 1, 0);
    const x = new T.Vector3(1, 0, 0);
    const n = new T.Vector3();
    for (let i = 0; i <= SEG; i++) {
      const u = i / SEG;
      const p = kurve.getPoint(u);
      const tan = kurve.getTangent(u).normalize();
      if (i === 0) n.crossVectors(tan, Math.abs(tan.dot(op)) > 0.9 ? x : op).normalize();
      else {
        n.addScaledVector(tan, -n.dot(tan));
        if (n.lengthSq() < 1e-8) n.crossVectors(tan, Math.abs(tan.dot(op)) > 0.9 ? x : op);
        n.normalize();
      }
      pkt.push(p);
      sideA.push(n.clone());
      sideB.push(new T.Vector3().crossVectors(tan, n).normalize());
    }
    const pos: number[] = [];
    const uv: number[] = [];
    const faser: number[] = [];
    const idx: number[] = [];
    for (const sider of [sideA, sideB]) {
      const base = pos.length / 3;
      for (let i = 0; i <= SEG; i++) {
        const u = i / SEG;
        const b = bredde * (0.68 + 0.32 * Math.sin(u * Math.PI));
        const p = pkt[i];
        const s = sider[i];
        pos.push(p.x - s.x * b, p.y - s.y * b, p.z - s.z * b, p.x + s.x * b, p.y + s.y * b, p.z + s.z * b);
        uv.push(u, 0, u, 1);
        faser.push(fase, fase);
        if (i < SEG) {
          const a = base + i * 2;
          idx.push(a, a + 1, a + 3, a, a + 3, a + 2);
        }
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.setAttribute('aFase', new T.Float32BufferAttribute(faser, 1));
    geo.setIndex(idx);
    const mesh = new T.Mesh(geo, materiale);
    mesh.renderOrder = 3;
    gruppe.add(mesh);
  });

  // Streger: aflange dråber, der følger kurverne og hvirvler lidt om dem
  const antal = Math.max(kurveObj.length, o.antal ?? kurveObj.length * 8);
  const stregGeo = new T.SphereGeometry(radius * 0.44, 8, 6);
  stregGeo.scale(0.45, 5.2, 0.45);
  const stregMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: Math.min(0.76, (o.opacitet ?? 0.3) * 1.65 + 0.16), depthWrite: false });
  const streger = new T.InstancedMesh(stregGeo, stregMat, antal);
  streger.renderOrder = 4;
  streger.frustumCulled = false;
  gruppe.add(streger);
  const frø = Array.from({ length: antal }, (_, i) => {
    const k = i % kurveObj.length;
    const nr = Math.floor(i / kurveObj.length);
    const pr = Math.ceil((antal - k) / kurveObj.length);
    return { k, fase: ((nr + ((k * 0.37) % 1)) / Math.max(1, pr)) % 1, hvirvel: (i * 2.399963) % (2 * Math.PI), r: 0.45 + 0.55 * ((i * 0.618034) % 1), str: 0.78 + 0.42 * (((i + 3) * 0.381966) % 1) };
  });
  const p = new T.Vector3();
  const tan = new T.Vector3();
  const a = new T.Vector3();
  const b = new T.Vector3();
  const op = new T.Vector3(0, 1, 0);
  const x = new T.Vector3(1, 0, 0);
  const q = new T.Quaternion();
  const skala = new T.Vector3();
  const m4 = new T.Matrix4();
  const farve = new T.Color();
  const glat = (e0: number, e1: number, v: number) => {
    const t = Math.max(0, Math.min(1, (v - e0) / Math.max(1e-6, e1 - e0)));
    return t * t * (3 - 2 * t);
  };
  const hvirvelAmp = radius * 0.75;

  function opdater(tid: number) {
    materiale.uniforms.uTid.value = tid * fart;
    for (let i = 0; i < antal; i++) {
      const f = frø[i];
      const u = (((f.fase + tid * fart) % 1) + 1) % 1;
      const kurve = kurveObj[f.k];
      kurve.getPoint(u, p);
      kurve.getTangent(u, tan).normalize();
      a.crossVectors(tan, Math.abs(tan.dot(op)) > 0.92 ? x : op).normalize();
      b.crossVectors(tan, a).normalize();
      const v = f.hvirvel + u * Math.PI * 6;
      p.addScaledVector(a, Math.cos(v) * hvirvelAmp * f.r).addScaledVector(b, Math.sin(v) * hvirvelAmp * f.r);
      const s = f.str * (0.25 + 0.75 * Math.sin(u * Math.PI));
      q.setFromUnitVectors(op, tan);
      skala.set(s, s * 1.35, s);
      m4.compose(p, q, skala);
      streger.setMatrixAt(i, m4);
      farve.copy(cStart).lerp(cMidt, glat(midtVed * 0.52, midtVed, u)).lerp(cSlut, glat(midtVed, Math.min(0.96, midtVed + 0.22), u));
      streger.setColorAt(i, farve);
    }
    streger.instanceMatrix.needsUpdate = true;
    if (streger.instanceColor) streger.instanceColor.needsUpdate = true;
  }
  opdater(0);
  function sætMidtVed(u: number) {
    midtVed = begræns(u);
    materiale.uniforms.uMidtVed.value = midtVed;
  }
  return { gruppe, opdater, sætMidtVed };
}

/** Farverne til strømbånd: lavt tryk → højt tryk. */
export const TRYKFARVER = { lav: 0x2f6fe0, midt: 0x22a6a0, høj: 0xe0a52b } as const;

/**
 * Farverne i laget "strom" (Strøm og felt). De må ikke forveksles med trykfarverne: strømmen er citrongul, feltet violet.
 */
export const STRØMFARVER = { strøm: 0xffe14d, felt: 0xb07cff } as const;

/**
 * Fælles for elstrøm og feltlinjer: en tynd, lysende linje langs hver kurve og små figurer, der vandrer langs den.
 * styrke i opdater(t, styrke) er mellem −1 og 1: fortegnet er retningen (vekselstrøm skifter), størrelsen lysstyrken.
 */
function linjeMedFigurer(
  T: typeof THREE,
  kurver: [number, number, number][][],
  lukket: boolean,
  farve: number,
  figur: THREE.BufferGeometry,
  figurFarve: number,
  o: { radius?: number; fart?: number; afstand?: number; opacitet?: number },
) {
  const gruppe = new T.Group();
  const radius = o.radius ?? 0.02;
  const fart = o.fart ?? 0.25; // brøkdel af kurven pr. sekund ved fuld styrke
  const linjeMat = new T.MeshBasicMaterial({ color: farve, transparent: true, opacity: o.opacitet ?? 0.6, depthWrite: false });
  const figurMat = new T.MeshBasicMaterial({ color: figurFarve, transparent: true, opacity: 0.95, depthWrite: false });
  const kurveObj = kurver.map((pk) => new T.CatmullRomCurve3(pk.map(([x, y, z]) => new T.Vector3(x, y, z)), lukket, 'catmullrom', 0.3));
  const frø: { k: number; u0: number }[] = [];
  kurveObj.forEach((kurve, k) => {
    const længde = kurve.getLength();
    const rør = new T.Mesh(new T.TubeGeometry(kurve, Math.max(24, Math.round(rørSegmenter(længde, radius))), radius, 8, lukket), linjeMat);
    rør.userData.åben = true;
    rør.renderOrder = 3;
    gruppe.add(rør);
    const n = Math.max(lukket ? 4 : 3, Math.round(længde / (o.afstand ?? radius * 14)));
    for (let i = 0; i < n; i++) frø.push({ k, u0: i / n });
  });
  const figurer = new T.InstancedMesh(figur, figurMat, Math.max(1, frø.length));
  figurer.renderOrder = 4;
  figurer.frustumCulled = false;
  gruppe.add(figurer);
  const p = new T.Vector3();
  const tan = new T.Vector3();
  const op = new T.Vector3(0, 1, 0);
  const q = new T.Quaternion();
  const s = new T.Vector3(1, 1, 1);
  const m4 = new T.Matrix4();
  let sidst = 0;
  let fase = 0;
  function opdater(t: number, styrke = 1) {
    const dt = Math.max(0, Math.min(0.1, t - sidst));
    sidst = t;
    fase = (fase + dt * fart * styrke) % 1;
    const lys = Math.min(1, Math.abs(styrke));
    linjeMat.opacity = (o.opacitet ?? 0.6) * (0.25 + 0.75 * lys);
    figurMat.opacity = 0.95 * lys;
    frø.forEach((f, i) => {
      const u = (((f.u0 + fase) % 1) + 1) % 1;
      const kurve = kurveObj[f.k];
      kurve.getPoint(u, p);
      kurve.getTangent(u, tan).normalize();
      if (styrke < 0) tan.negate();
      q.setFromUnitVectors(op, tan);
      const k = lukket ? 1 : Math.min(1, Math.sin(u * Math.PI) * 4); // åbne ledere: figurerne dukker op og forsvinder i enderne
      s.setScalar(k);
      m4.compose(p, q, s);
      figurer.setMatrixAt(i, m4);
    });
    figurer.instanceMatrix.needsUpdate = true;
  }
  opdater(0);
  return { gruppe, opdater };
}

function rørSegmenter(længde: number, radius: number) {
  return Math.min(400, længde / (radius * 2));
}

/**
 * Strøm i en leder (laget "strom"): en citrongul linje langs lederens midte og lyse ladninger, der vandrer i strømmens
 * retning. kurver er lister af [x, y, z] langs lederne, fra den ende, strømmen går ind (positiv styrke); en vikling eller
 * en anden sluttet kreds tegnes med lukket: true (det første punkt gentages ikke). radius er
 * linjens tykkelse; tegn den lidt foran snittet eller inde i en gennemsigtig leder, så den ses. Læg gruppen i
 * lagObjekter.strom, og kald opdater(t, styrke) med styrke = strømmen i forhold til den største (−1 til 1).
 */
export function elstrøm(T: typeof THREE, kurver: [number, number, number][][], o: { radius?: number; fart?: number; afstand?: number; opacitet?: number; lukket?: boolean } = {}) {
  const r = o.radius ?? 0.02;
  return linjeMedFigurer(T, kurver, o.lukket ?? false, STRØMFARVER.strøm, new T.SphereGeometry(r * 1.9, 10, 8), 0xffffff, o);
}

/**
 * Magnetfelt (laget "strom"): lukkede violette feltlinjer med pile i feltets retning. løkker er lister af [x, y, z]
 * rundt om løkken (det første punkt gentages ikke). Feltlinjer er altid lukkede: de går gennem jernet og tilbage gennem
 * luften eller kernen. Kald opdater(t, styrke) med feltets størrelse og retning (−1 til 1).
 */
export function feltlinjer(T: typeof THREE, løkker: [number, number, number][][], o: { radius?: number; fart?: number; afstand?: number; opacitet?: number } = {}) {
  const r = o.radius ?? 0.015;
  const pil = new T.ConeGeometry(r * 3.2, r * 9, 10);
  return linjeMedFigurer(T, løkker, true, STRØMFARVER.felt, pil, 0xe2ccff, { fart: 0.08, afstand: r * 40, ...o });
}

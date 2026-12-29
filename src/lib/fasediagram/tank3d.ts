// Tanken i 3D: sidens egne modeller af pumpe, reguleringsventiler, gearmotor og temperaturføler sat sammen med rør og en
// tank af glas. Fysikken ligger i anlaeg.ts. Filen bliver først hentet, når man åbner tanken, for den har three.js med.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { bygPumpe } from '../../komponenter/centrifugalpumpe';
import { gearmotor } from '../../komponenter/gearmotor';
import { reguleringsventil } from '../../komponenter/reguleringsventil';
import { lukSnitflader } from '../../komponenter/snitflader';
import { temperaturfoeler } from '../../komponenter/temperaturfoeler';
import type { Model } from '../../komponenter/typer';
import { HOEJ, LAV, type Punkt, type Tank } from './anlaeg.ts';

export interface TankVisning {
  /** Det nye øjebliksbillede. fart er, hvor hurtigt tiden går (0, når den står stille). */
  opdater(t: Tank, til: Record<Punkt, boolean>, fart: number): void;
  /** Navnene ved delene. koblet er falsk, når delen ikke har noget navn i diagrammet. */
  navne(x: Record<Punkt, { navn: string; koblet: boolean }>): void;
}

// Tankens mål i scenens enheder. Gulvet er y = 0, og modellerne er skaleret, så man kan se dem ved siden af tanken.
const R = 1.15, BUND = 1.8, HOEJDE = 2.5, TOP = BUND + HOEJDE + 0.12;
/** Højden, kameraet ser på. */
const MIDT = 2.95;
const vandY = (niveau: number) => BUND + 0.02 + (niveau / 100) * HOEJDE;

/** Samler de dele, der ikke flytter sig, til én pr. materiale. En pumpe går fra flere hundrede dele til få. */
function saml(m: Model) {
  const skjult = new Set<THREE.Object3D>();
  for (const l of Object.values(m.lagObjekter ?? {})) for (const o of l ?? []) o.traverse((x) => skjult.add(x));
  const alle: THREE.Mesh[] = [];
  m.gruppe.traverse((o) => { const x = o as THREE.Mesh; if (x.isMesh && !(x as THREE.InstancedMesh).isInstancedMesh && !skjult.has(x) && !Array.isArray(x.material)) alle.push(x); });
  const steder = () => { m.gruppe.updateMatrixWorld(true); return alle.map((x) => x.matrixWorld.clone()); };
  m.opdater(0);
  const foer = steder();
  const roerer = new Set<number>();
  for (const t of [0.7, 1.9, 3.3]) { m.opdater(t); steder().forEach((q, i) => { if (!q.elements.every((e, j) => Math.abs(e - foer[i].elements[j]) < 1e-6)) roerer.add(i); }); }
  m.opdater(0);
  m.gruppe.updateMatrixWorld(true);
  const ud = new Map<string, { mat: THREE.Material; aaben: boolean; g: THREE.BufferGeometry[]; x: THREE.Mesh[] }>();
  alle.forEach((x, i) => {
    // Kegle og spindel i ventilen styres bagefter, så de skal blive for sig selv
    let o: THREE.Object3D | null = x;
    while (o && o.name !== 'kegle') o = o.parent;
    if (roerer.has(i) || o || x.children.length) return;
    let g = x.geometry.clone();
    for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n);
    if (!g.attributes.normal) g.computeVertexNormals();
    if (g.index) g = g.toNonIndexed();
    g.applyMatrix4(x.matrixWorld);
    const mat = x.material as THREE.Material, noegle = `${mat.uuid}${x.userData.åben ? 'å' : ''}`;
    const k = ud.get(noegle) ?? { mat, aaben: !!x.userData.åben, g: [], x: [] };
    k.g.push(g); k.x.push(x);
    ud.set(noegle, k);
  });
  for (const k of ud.values()) {
    const g = mergeGeometries(k.g, false);
    if (!g) continue;
    k.x.forEach((x) => x.removeFromParent());
    const n = new THREE.Mesh(g, k.mat);
    n.userData.åben = k.aaben;
    m.gruppe.add(n);
  }
}

/** Et rør langs en knækket linje med runde bøjninger. Giver også punkterne til vandet indeni. */
function roerlinje(p: [number, number, number][], runding = 0.22) {
  const v = p.map((q) => new THREE.Vector3(...q));
  const sti = new THREE.CurvePath<THREE.Vector3>();
  let fra = v[0];
  for (let i = 1; i < v.length - 1; i++) {
    const a = v[i].clone().sub(v[i - 1]), b = v[i + 1].clone().sub(v[i]);
    const r = Math.min(runding, a.length() / 2, b.length() / 2);
    const ind = v[i].clone().addScaledVector(a.normalize(), -r), ud = v[i].clone().addScaledVector(b.normalize(), r);
    sti.add(new THREE.LineCurve3(fra, ind));
    sti.add(new THREE.QuadraticBezierCurve3(ind, v[i], ud));
    fra = ud;
  }
  sti.add(new THREE.LineCurve3(fra, v[v.length - 1]));
  return sti;
}

export function startTank(ramme: HTMLElement): TankVisning {
  const laerred = document.createElement('canvas');
  ramme.append(laerred);
  const renderer = new THREE.WebGLRenderer({ canvas: laerred, antialias: true, alpha: true, stencil: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.localClippingEnabled = true;
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f99, 1.7));
  const sol = new THREE.DirectionalLight(0xffffff, 1.7);
  sol.position.set(4, 8, 7);
  const modlys = new THREE.DirectionalLight(0xffffff, 0.6);
  modlys.position.set(-6, 3, -4);
  scene.add(sol, modlys);
  const kamera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
  const styring = new OrbitControls(kamera, laerred);
  styring.enableDamping = true;
  styring.enableZoom = false; // musehjulet skal rulle siden
  styring.enablePan = false;
  styring.minPolarAngle = 0.6;
  styring.maxPolarAngle = 1.55;
  laerred.style.touchAction = 'pan-y';

  const anlaeg = new THREE.Group();
  scene.add(anlaeg);
  const std = (farve: number, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: farve, roughness: 0.5, metalness: 0.2, ...o });
  const staal = std(0x9aa3ad, { metalness: 0.6, roughness: 0.35 }), ramt = std(0x5b6470), glas = std(0xcfe6f2, { transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide, roughness: 0.1, metalness: 0 });
  const net = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); anlaeg.add(q); return q; };
  const kasse = (b: number, h: number, d: number, m: THREE.Material, x: number, y: number, z = 0) => net(new THREE.BoxGeometry(b, h, d), m, x, y, z);

  // ---------------------------------------------------------------- sidens egne modeller
  /** Sætter en model ind i anlægget. Snitplanerne følger med, ellers bliver modellen skåret et forkert sted. */
  function saet(m: Model, prMm: number, sted: [number, number, number], drejZ = 0): Model {
    saml(m);
    const g = new THREE.Group();
    g.add(m.gruppe);
    g.scale.setScalar(prMm / m.enhedPrMm!);
    g.rotation.z = drejZ;
    g.position.set(...sted);
    anlaeg.add(g);
    g.updateMatrixWorld(true);
    const planer = new Set<THREE.Plane>();
    m.gruppe.traverse((o) => { const x = o as THREE.Mesh; if (x.isMesh) for (const p of (x.material as THREE.Material).clippingPlanes ?? []) planer.add(p); });
    for (const p of planer) p.applyMatrix4(g.matrixWorld);
    for (const l of Object.values(m.lagObjekter ?? {})) for (const o of l ?? []) o.visible = false;
    return m;
  }
  const PX = 3.05, PY = 0.6;
  const pumpe = saet(bygPumpe(THREE, { medVentil: false }), 0.0018, [PX, PY, 0]);
  const V1X = -1.75, RY = TOP + 0.6;
  const v1 = saet(reguleringsventil.byg(THREE), 0.0031, [V1X, RY, 0]);
  const V2Y = 1.1;
  const v2 = saet(reguleringsventil.byg(THREE), 0.0031, [0, V2Y, 0], -Math.PI / 2);
  const GM = 0.0021;
  const motor = saet(gearmotor.byg(THREE), GM, [100 * GM, TOP + 0.1 + 270 * GM, 0], Math.PI / 2);
  saet(temperaturfoeler.byg(THREE), 0.0027, [R + 0.02, vandY(28), 0.25]);
  const strøm = (m: Model, paa: boolean) => { for (const o of m.lagObjekter?.tryk ?? []) o.visible = paa; };

  // ---------------------------------------------------------------- tanken og det, der sidder på den
  net(new THREE.CylinderGeometry(R, R, HOEJDE + 0.1, 64, 1, true), glas, 0, BUND + HOEJDE / 2 + 0.05).renderOrder = 5;
  net(new THREE.CylinderGeometry(R + 0.03, R + 0.03, 0.05, 64), staal, 0, BUND - 0.025);
  for (const y of [BUND + 0.02, TOP - 0.02]) { const r = net(new THREE.TorusGeometry(R + 0.01, 0.028, 10, 72), staal, 0, y); r.rotation.x = Math.PI / 2; }
  for (const v of [0.8, 2.35, 3.95, 5.5]) net(new THREE.CylinderGeometry(0.05, 0.05, BUND, 14), ramt, Math.cos(v) * (R - 0.08), BUND / 2, Math.sin(v) * (R - 0.08));
  kasse(2 * R + 0.2, 0.07, 0.34, ramt, 0, TOP + 0.035); // bjælken, omrøreren hænger i
  kasse(7.6, 0.04, 3, std(0x8d95a1, { transparent: true, opacity: 0.18, depthWrite: false }), 0.5, -0.02);
  const akse = new THREE.Group();
  anlaeg.add(akse);
  const stang = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, TOP - BUND - 0.1, 16), staal);
  stang.position.y = (TOP + BUND + 0.5) / 2;
  akse.add(stang);
  for (let i = 0; i < 3; i++) {
    const blad = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.035, 0.17), std(0xe58a5c));
    const g = new THREE.Group();
    blad.position.x = 0.25;
    blad.rotation.x = 0.55;
    g.add(blad);
    g.rotation.y = (i * 2 * Math.PI) / 3;
    g.position.y = BUND + 0.42;
    akse.add(g);
  }
  // Varmeelementet: en spiral i bunden med to ben ud gennem væggen
  const varmeMat = std(0x7a4a3a, { emissive: 0xff3b10, emissiveIntensity: 0 });
  const spiral = Array.from({ length: 121 }, (_, i) => { const a = (i / 120) * 5 * Math.PI; return new THREE.Vector3(Math.cos(a) * 0.74, BUND + 0.1 + (i / 120) * 0.12, Math.sin(a) * 0.74); });
  net(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(R + 0.2, BUND + 0.1, 0), ...spiral]), 260, 0.03, 8), varmeMat);
  kasse(0.22, 0.24, 0.24, ramt, R + 0.28, BUND + 0.12, -0.12);
  // Pumpens motor er kun en enkel klods; den rigtige findes som model for sig
  const mx = PX - 0.98 - 0.34;
  const mot = net(new THREE.CylinderGeometry(0.2, 0.2, 0.6, 32), std(0x3f6fb5, { roughness: 0.6 }), mx, PY);
  mot.rotation.z = Math.PI / 2;
  for (let i = 0; i < 7; i++) { const r = net(new THREE.TorusGeometry(0.21, 0.012, 6, 32), std(0x35619f), mx - 0.21 + i * 0.07, PY); r.rotation.y = Math.PI / 2; }
  kasse(0.5, 0.36, 0.3, ramt, mx, 0.2);
  kasse(0.16, 0.09, 0.16, ramt, mx, PY + 0.23);
  // Niveauvagterne og niveaumåleren
  const lampe = () => std(0x6a7280, { emissive: 0x18c964, emissiveIntensity: 0 });
  const lamper = { ls_lav: lampe(), ls_hoej: lampe() };
  for (const [id, n] of [['ls_lav', LAV], ['ls_hoej', HOEJ]] as const) {
    const y = vandY(n), a = 2.75, x = Math.cos(a), z = Math.sin(a);
    const s = net(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 14), staal, x * (R - 0.02), y, z * (R - 0.02));
    s.rotation.set(0, -a, Math.PI / 2, 'YXZ');
    net(new THREE.SphereGeometry(0.06, 18, 12), std(0xf0eee4), x * (R - 0.26), y, z * (R - 0.26));
    net(new THREE.CylinderGeometry(0.1, 0.1, 0.16, 20), ramt, x * (R + 0.24), y, z * (R + 0.24));
    net(new THREE.SphereGeometry(0.05, 18, 12), lamper[id], x * (R + 0.24), y + 0.11, z * (R + 0.24));
  }
  net(new THREE.CylinderGeometry(0.014, 0.014, HOEJDE, 8), staal, -0.72, BUND + HOEJDE / 2 + 0.06, 0.1);
  net(new THREE.CylinderGeometry(0.1, 0.1, 0.22, 20), std(0x3f6fb5), -0.72, TOP + 0.18, 0.1);

  // ---------------------------------------------------------------- rør. De er af glas, så man kan se vandet løbe
  const RR = 0.085;
  const LINJER = {
    sug: [[PX + 0.95, PY, 0], [PX + 0.25, PY, 0]],
    tryk: [[PX, PY + 0.51, 0], [PX, RY, 0], [0.62, RY, 0], [0.62, TOP - 0.22, 0]],
    ind: [[V1X - 1.1, RY, 0], [V1X - 0.31, RY, 0]],
    ind2: [[V1X + 0.31, RY, 0], [-0.62, RY, 0.0], [-0.62, TOP - 0.22, 0]],
    bund: [[0, BUND - 0.05, 0], [0, V2Y + 0.31, 0]],
    afloeb: [[0, V2Y - 0.31, 0], [0, 0.24, 0], [-2.7, 0.24, 0]],
  } satisfies Record<string, [number, number, number][]>;
  /** Vandet i et rør: en farvet kerne og lyse streger, der følger med strømmen. */
  function roervand(sti: THREE.CurvePath<THREE.Vector3>, farve: number) {
    const gruppe = new THREE.Group(), l = sti.getLength(), antal = Math.max(3, Math.round(l * 4.5));
    gruppe.add(new THREE.Mesh(new THREE.TubeGeometry(sti as unknown as THREE.Curve<THREE.Vector3>, 90, RR * 0.82, 16), new THREE.MeshStandardMaterial({ color: farve, transparent: true, opacity: 0.6, roughness: 0.2, depthWrite: false })));
    const streg = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.012, 0.09, 3, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 }), antal);
    streg.frustumCulled = false;
    gruppe.add(streg);
    gruppe.renderOrder = 4;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), op = new THREE.Vector3(0, 1, 0), en = new THREE.Vector3(1, 1, 1);
    return {
      gruppe,
      opdater(t: number) {
        for (let i = 0; i < antal; i++) {
          const u = ((i + (i % 3) * 0.21) / antal + (t * 0.9) / l) % 1, retning = sti.getTangentAt(u), a = i * 2.4;
          const c = sti.getPointAt(u);
          // Lidt ud fra midten, så stregerne ikke ligger på en række
          const side = Math.abs(retning.y) > 0.9 ? new THREE.Vector3(Math.cos(a), 0, Math.sin(a)) : new THREE.Vector3(0, Math.cos(a), Math.sin(a));
          streg.setMatrixAt(i, m.compose(c.addScaledVector(side, 0.036), q.setFromUnitVectors(op, retning), en));
        }
        streg.instanceMatrix.needsUpdate = true;
      },
    };
  }
  const vand = {} as Record<keyof typeof LINJER, ReturnType<typeof roervand>>;
  for (const [n, p] of Object.entries(LINJER) as [keyof typeof LINJER, [number, number, number][]][]) {
    const sti = roerlinje(p);
    net(new THREE.TubeGeometry(sti as unknown as THREE.Curve<THREE.Vector3>, 90, RR, 18), glas).renderOrder = 6;
    for (const e of [p[0], p[p.length - 1]]) if (n !== 'tryk' || e === p[0]) {
      const q = p.indexOf(e) ? p[p.length - 2] : p[1];
      const f = net(new THREE.CylinderGeometry(RR + 0.05, RR + 0.05, 0.035, 28), staal, ...e);
      f.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(q[0] - e[0], q[1] - e[1], q[2] - e[2]).normalize());
    }
    vand[n] = roervand(sti, n === 'ind' || n === 'ind2' ? 0x22a6a0 : 0x2f6fe0);
    vand[n].gruppe.visible = false;
    anlaeg.add(vand[n].gruppe);
  }

  // ---------------------------------------------------------------- vandet i tanken
  const kold = new THREE.Color(0x2f7de0), varm = new THREE.Color(0xe06a3a);
  const vandMat = new THREE.MeshStandardMaterial({ color: kold, transparent: true, opacity: 0.5, roughness: 0.15, metalness: 0, depthWrite: false });
  const soejle = net(new THREE.CylinderGeometry(R - 0.02, R - 0.02, 1, 64, 1, true), vandMat);
  const fladeG = new THREE.CircleGeometry(R - 0.02, 64, 0, 2 * Math.PI);
  // Ringe i overfladen, så den kan bølge og blive til en hvirvel, når der røres
  const ringe = new THREE.RingGeometry(0.001, R - 0.02, 64, 14);
  ringe.rotateX(-Math.PI / 2);
  fladeG.dispose();
  const flade = net(ringe, new THREE.MeshStandardMaterial({ color: kold, transparent: true, opacity: 0.72, roughness: 0.12, metalness: 0.05, side: THREE.DoubleSide, depthWrite: false }));
  soejle.renderOrder = 2;
  flade.renderOrder = 3;
  const straale = (x: number, farve: number) => net(new THREE.CylinderGeometry(0.055, 0.075, 1, 18, 1, true), new THREE.MeshStandardMaterial({ color: farve, transparent: true, opacity: 0.65, roughness: 0.1, depthWrite: false }), x);
  const s1 = straale(0.62, 0x3f86ea), s2 = straale(-0.62, 0x2ab5ae);
  // Bobler: stiger fra varmen og drejer med omrøreren
  const ANTAL = 46;
  const bobler = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, roughness: 0.2 }), ANTAL);
  bobler.frustumCulled = false;
  bobler.renderOrder = 4;
  anlaeg.add(bobler);
  // Spild: en hinde ned ad ydersiden og en pyt på gulvet
  const hinde = net(new THREE.CylinderGeometry(R + 0.045, R + 0.06, HOEJDE + 0.16, 64, 1, true), new THREE.MeshStandardMaterial({ color: kold, transparent: true, opacity: 0.35, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide }), 0, BUND + HOEJDE / 2 + 0.06);
  const pyt = net(new THREE.CircleGeometry(1, 48), new THREE.MeshStandardMaterial({ color: kold, transparent: true, opacity: 0.5, roughness: 0.1, depthWrite: false }), 0, 0.012);
  pyt.rotation.x = -Math.PI / 2;

  scene.updateMatrixWorld(true);
  scene.add(lukSnitflader(anlaeg));

  // ---------------------------------------------------------------- navne ved delene
  const STEDER: Record<Punkt, [number, number, number]> = {
    pumpe: [PX - 0.1, PY + 0.75, 0.3], v1: [V1X, RY + 0.78, 0], v2: [0.7, V2Y, 0], omroerer: [0.02, TOP + 1.3, 0], varme: [R + 0.45, BUND - 0.08, 0],
    ls_lav: [Math.cos(2.75) * (R + 0.36), vandY(LAV), 0.5], ls_hoej: [Math.cos(2.75) * (R + 0.36), vandY(HOEJ), 0.5], niveau: [-0.72, TOP + 0.42, 0.1], temp: [R + 0.75, vandY(28) + 0.16, 0.25],
  };
  const HVORHEN: Record<Punkt, string> = { pumpe: 'h', v1: 'o', v2: 'h', omroerer: 'o', varme: 'h', ls_lav: 'v', ls_hoej: 'v', niveau: 'o', temp: 'h' };
  const lag = document.createElement('div');
  lag.className = 'tk-navne';
  ramme.append(lag);
  const skilte = Object.fromEntries((Object.keys(STEDER) as Punkt[]).map((p) => {
    const e = document.createElement('span');
    e.dataset.hen = HVORHEN[p];
    lag.append(e);
    return [p, { e, v: new THREE.Vector3(...STEDER[p]) }];
  })) as Record<Punkt, { e: HTMLSpanElement; v: THREE.Vector3 }>;

  // ---------------------------------------------------------------- billedet
  let nu: { t: Tank; til: Record<Punkt, boolean>; fart: number } | null = null;
  let synlig = true, bestilt = false, sidst = 0, tid = 0, tPumpe = 0, tMotor = 0, tVand = 0, vinkel = 0;
  const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Vector3(1, 1, 1);

  function stil(dt: number) {
    if (!nu) return;
    const { t } = nu;
    const f = Math.min(3, nu.fart);
    tid += dt * f;
    tPumpe += dt * f * t.pumpe * 2.2;
    tMotor += dt * f * t.omroerer;
    tVand += dt * f;
    pumpe.opdater(tPumpe);
    strøm(pumpe, t.pumpe > 0.05);
    motor.opdater(Math.floor(tMotor / 8) * 12 + (tMotor % 8));
    vinkel += dt * f * t.omroerer * 5;
    akse.rotation.y = -vinkel;
    for (const [m, aaben, loeber] of [[v1, t.v1, t.ind2 > 0.05], [v2, t.v2, t.ud > 0.05]] as const) {
      m.opdater(tVand);
      const k = m.gruppe.getObjectByName('kegle')!;
      k.position.y = k.userData.yÅben + k.userData.slag * (1 - aaben);
      strøm(m, loeber);
    }
    const loeb: Record<keyof typeof LINJER, boolean> = { sug: t.pumpe > 0.05, tryk: t.pumpe > 0.05, ind: t.ind2 > 0.05, ind2: t.ind2 > 0.05, bund: t.niveau > 0.2, afloeb: t.ud > 0.05 };
    for (const n of Object.keys(loeb) as (keyof typeof LINJER)[]) { vand[n].gruppe.visible = loeb[n]; if (loeb[n]) vand[n].opdater(n === 'bund' && t.ud <= 0.05 ? 0 : tVand); }

    const y = vandY(t.niveau), h = Math.max(0.001, y - BUND);
    soejle.visible = flade.visible = t.niveau > 0.3;
    soejle.scale.y = h;
    soejle.position.y = BUND + h / 2;
    flade.position.y = y;
    const varme = Math.min(1, Math.max(0, (t.temp - 25) / 65));
    vandMat.color.copy(kold).lerp(varm, varme);
    (flade.material as THREE.MeshStandardMaterial).color.copy(vandMat.color);
    // Overfladen: små bølger, når der fyldes, og en hvirvel, når der røres
    const uro = Math.min(1, (t.ind1 + t.ind2) / 6), pos = ringe.attributes.position;
    const dyb = Math.min(0.3, h * 0.6) * t.omroerer;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i), r = Math.hypot(x, z) / R;
      pos.setY(i, -dyb * Math.exp(-r * r * 9) + dyb * 0.12 * r + uro * 0.018 * Math.sin(9 * x + tid * 7) * Math.cos(8 * z - tid * 6));
    }
    pos.needsUpdate = true;
    for (const [s, q] of [[s1, t.ind1], [s2, t.ind2]] as const) {
      const top = TOP - 0.22, l = Math.max(0.001, top - Math.max(y, BUND + 0.02));
      s.visible = q > 0.05 && l > 0.02;
      s.scale.set(0.5 + q / 12, l, 0.5 + q / 12);
      s.position.y = top - l / 2 + 0.01;
    }
    varmeMat.emissiveIntensity += ((t.varme ? 1.6 : 0) - varmeMat.emissiveIntensity) * Math.min(1, dt * 3);
    const koger = t.varme && t.niveau > LAV ? 0.35 + varme : 0, bob = Math.max(koger, 0.55 * t.omroerer);
    bobler.visible = bob > 0.05 && t.niveau > LAV;
    if (bobler.visible) for (let i = 0; i < ANTAL; i++) {
      const u = (i * 0.618034) % 1, w = ((i * 0.381966) % 1 + tid * (koger ? 0.25 : 0.05) * (0.6 + u)) % 1;
      const a = i * 2.399963 + vinkel * 0.35, r = (0.2 + 0.75 * Math.sqrt(u)) * (R - 0.1), str = i / ANTAL < bob ? 0.5 + u : 0;
      M.compose(P.set(Math.cos(a) * r, BUND + 0.15 + w * Math.max(0.05, h - 0.2), Math.sin(a) * r), Q, E.setScalar(str));
      bobler.setMatrixAt(i, M);
    }
    bobler.instanceMatrix.needsUpdate = true;
    hinde.visible = t.niveau >= 100 && t.ind1 + t.ind2 > t.ud;
    pyt.visible = t.spild > 0.05;
    pyt.scale.setScalar(Math.min(2.6, 1.25 + Math.sqrt(t.spild) * 0.16));
    for (const id of ['ls_lav', 'ls_hoej'] as const) lamper[id].emissiveIntensity = nu.til[id] ? 1.6 : 0;
    for (const p of Object.keys(skilte) as Punkt[]) skilte[p].e.classList.toggle('tk-til', nu.til[p]);
  }
  function tegn(ms: number) {
    bestilt = false;
    const dt = Math.min(0.1, (ms - sidst) / 1000 || 0);
    sidst = ms;
    if (!synlig || !laerred.clientWidth) return;
    const bev = styring.update();
    stil(dt);
    renderer.render(scene, kamera);
    const b = laerred.clientWidth, h = laerred.clientHeight;
    for (const s of Object.values(skilte)) {
      const q = P.copy(s.v).project(kamera);
      // Skiltet står til højre for, til venstre for eller midt over sit punkt
      const flyt = s.e.dataset.hen === 'v' ? ' - 100% - 14px' : s.e.dataset.hen === 'o' ? ' - 50%' : ' + 4px';
      s.e.style.transform = `translate(calc(${(((q.x + 1) / 2) * b).toFixed(1)}px${flyt}), ${(((1 - q.y) / 2) * h).toFixed(1)}px)`;
    }
    // Bliv ved, så længe noget bevæger sig; ellers venter den, så telefonen ikke bliver varm
    if (bev || (nu && nu.fart > 0) || Math.abs(varmeMat.emissiveIntensity - (nu?.t.varme ? 1.6 : 0)) > 0.02) bestil();
  }
  const bestil = () => { if (!bestilt) { bestilt = true; requestAnimationFrame(tegn); } };
  styring.addEventListener('change', bestil);
  laerred.addEventListener('pointerdown', bestil);
  function tilpas() {
    const b = laerred.clientWidth, h = laerred.clientHeight;
    if (!b || !h) return;
    renderer.setSize(b, h, false);
    kamera.aspect = b / h;
    // Hele anlægget skal være med, både på en bred og en smal skærm
    const bredde = 7.5, hoejde = 6.3, tan = Math.tan((kamera.fov * Math.PI) / 360);
    const afstand = Math.max(hoejde / 2 / tan, bredde / 2 / tan / kamera.aspect) + 1.2;
    const retning = kamera.position.clone().sub(styring.target);
    if (retning.lengthSq() < 0.01) retning.set(0.06, 0.2, 1);
    styring.target.set(0.45, MIDT, 0);
    kamera.position.copy(styring.target).addScaledVector(retning.normalize(), afstand);
    styring.minDistance = styring.maxDistance = afstand;
    kamera.updateProjectionMatrix();
    bestil();
  }
  kamera.position.set(0.45 + 0.7, MIDT + 1.35, 10);
  styring.target.set(0.45, MIDT, 0);
  new ResizeObserver(tilpas).observe(laerred);
  new IntersectionObserver(([e]) => { synlig = e.isIntersecting; if (synlig) bestil(); }).observe(laerred);
  tilpas();
  (window as unknown as { __tank?: unknown }).__tank = import.meta.env?.DEV ? { renderer, scene, kamera } : undefined;

  return {
    opdater(t, til, fart) { nu = { t: { ...t }, til, fart }; bestil(); },
    navne(x) { for (const p of Object.keys(skilte) as Punkt[]) { skilte[p].e.textContent = x[p].navn; skilte[p].e.classList.toggle('tk-uden', !x[p].koblet); } },
  };
}

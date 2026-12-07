// Små byggeklodser, som flere komponenter bruger: materialer, cylindre langs en akse og et manometer.
import type * as THREE from 'three';

export function materialer(T: typeof THREE, snit: { x?: THREE.Plane[]; z?: THREE.Plane[] } = {}) {
  const std = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
    new T.MeshStandardMaterial({ color: farve, roughness: 0.6, metalness: 0.1, side: T.DoubleSide, ...ekstra });
  return {
    hus: std(0xc9ced6, { clippingPlanes: snit.x ?? [] }),
    husSnitZ: std(0xc9ced6, { clippingPlanes: snit.z ?? [] }),
    roterende: std(0xe58a5c, { roughness: 0.5, clippingPlanes: snit.x ?? [] }),
    roterendeHel: std(0xe58a5c, { roughness: 0.5 }),
    staal: std(0x9aa3ad, { metalness: 0.6, roughness: 0.35 }),
    leje: std(0x6f7987, { metalness: 0.5, roughness: 0.4 }),
    fod: std(0xa9b0ba, { roughness: 0.8 }),
    skive: std(0xf6f6f3, { roughness: 0.9 }),
    ramme: std(0x434955, { roughness: 0.5 }),
    viser: std(0xd2453b),
    olie: std(0x2f6fe0, { roughness: 0.4, transparent: true, opacity: 0.85 }),
  };
}
export type Materialer = ReturnType<typeof materialer>;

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
  const midtVed = Math.max(0.08, Math.min(0.92, o.midtVed ?? 0.5));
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
  return { gruppe, opdater };
}

/** Farverne til strømbånd: lavt tryk → højt tryk. */
export const TRYKFARVER = { lav: 0x2f6fe0, midt: 0x22a6a0, høj: 0xe0a52b } as const;

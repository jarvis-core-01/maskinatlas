// Labels uden for figuren: prikken sidder på delen, teksten står ude ved siden af modellen, og en tynd streg går fra
// teksten ind til prikken, som på en snittegning i en bog. Så ligger ingen tekst inde i figuren.
// På en bred skærm står teksterne i en kolonne på hver side af modellen; på en smal (en telefon på højkant) står de i
// rækker over og under den. Kameraet trækkes tilbage og billedet forskydes, så modellen og teksterne kan være der begge.
// Bruges af viseren på siden og af galleri-værktøjet i komponentmodel-skillet, så galleriets billeder er som siden.
import type * as THREE from 'three';

/** En label, der skal placeres: prikken (x, y) i pixel på lærredet og labelens bredde og højde. */
export interface Anker {
  id: string;
  x: number;
  y: number;
  b: number;
  h: number;
}
/** Et rektangel i pixel: venstre, højre, øverst og nederst. */
export interface Kasse {
  v: number;
  h: number;
  o: number;
  n: number;
}
/** Labelens øverste venstre hjørne (x, y) og punktet (sx, sy), hvor stregen til prikken går ud fra labelen. */
export interface Placering {
  id: string;
  x: number;
  y: number;
  sx: number;
  sy: number;
}

export const LUFT = 22; // px mellem modellen og teksterne
export const KANT = 8; // px fra lærredets kant
export const MELLEM = 5; // px mellem to labels

/** Kolonner, når der er plads til en kolonne på hver side og stadig mindst to femtedele af bredden til modellen. */
export function kolonner(lærredB: number, maxB: number) {
  return lærredB - 2 * (maxB + LUFT + KANT) >= 0.4 * lærredB;
}

/** Hvor teksterne kommer til at stå: i kolonner til venstre (v) og højre (h), i rækker over og under (bredderne). */
export interface Fordeling {
  v?: boolean;
  h?: boolean;
  over?: number[];
  under?: number[];
}

/**
 * Den del af lærredet, modellen skal holde sig inden for, så teksterne kan stå uden om den. bredder er bredden af alle
 * de labels, der kan blive vist, og højde en labels højde. Uden fordeling regnes med tekster på begge sider (rækker:
 * halvdelen over og halvdelen under).
 */
export function modelRamme(lærred: { b: number; h: number }, bredder: number[], højde: number, fordeling: Fordeling = {}): Kasse {
  const maxB = Math.max(0, ...bredder);
  if (kolonner(lærred.b, maxB)) {
    const side = KANT + maxB + LUFT;
    return { v: fordeling.v === false ? KANT : side, h: lærred.b - (fordeling.h === false ? KANT : side), o: KANT, n: lærred.h - KANT };
  }
  const række = lærred.b - 2 * KANT;
  const rækkerTil = (bs: number[]) => (bs.length ? Math.ceil(bs.reduce((s, b) => s + b + MELLEM, 0) / række) : 0);
  const halvt = Math.max(1, Math.ceil(bredder.reduce((s, b) => s + b + MELLEM, 0) / 2 / række));
  const ro = fordeling.over ? rækkerTil(fordeling.over) : halvt;
  const rn = fordeling.under ? rækkerTil(fordeling.under) : halvt;
  const rum = (r: number) => (r ? KANT + r * (højde + MELLEM) + LUFT : KANT);
  let o = rum(ro);
  let n = lærred.h - rum(rn);
  // Modellen får altid mindst en tredjedel af højden; mangler der, tages det ligeligt fra teksternes plads
  const mindst = lærred.h / 3;
  if (n - o < mindst) {
    const mangler = mindst - (n - o);
    const over = o / (o + lærred.h - n);
    o -= mangler * over;
    n += mangler * (1 - over);
  }
  return { v: KANT, h: lærred.b - KANT, o, n };
}

/** Lægger labels i rækkefølge langs én akse uden overlap og inden for [min, max]; ønsket er hver labels start. */
function stabl(ønsket: number[], længde: number[], min: number, max: number) {
  const pos = ønsket.slice();
  for (let i = 0; i < pos.length; i++) pos[i] = Math.max(pos[i], min, i ? pos[i - 1] + længde[i - 1] + MELLEM : min);
  for (let i = pos.length - 1; i >= 0; i--) {
    const loft = i === pos.length - 1 ? max - længde[i] : pos[i + 1] - MELLEM - længde[i];
    pos[i] = Math.min(pos[i], loft);
  }
  for (let i = 0; i < pos.length; i++) pos[i] = Math.max(pos[i], min);
  return pos;
}

/**
 * Placerer labels uden om model (modellens kasse på lærredet, i pixel). maxB er den bredeste af alle de labels, der kan
 * blive vist (som til modelRamme), så kolonner eller rækker vælges ens begge steder.
 */
export function placer(ankre: Anker[], model: Kasse, lærred: { b: number; h: number }, maxB = Math.max(0, ...ankre.map((a) => a.b))): Placering[] {
  if (!ankre.length) return [];
  const ud: Placering[] = [];
  if (kolonner(lærred.b, maxB)) {
    const midt = (model.v + model.h) / 2;
    const venstre = ankre.filter((a) => a.x < midt);
    const højre = ankre.filter((a) => a.x >= midt);
    // Er der flere, end en kolonne kan rumme i højden, flyttes dem nærmest midten over i den anden kolonne
    const fylder = (l: Anker[]) => l.reduce((s, a) => s + a.h + MELLEM, 0);
    const rum = lærred.h - 2 * KANT;
    for (let i = 0; i < ankre.length; i++) {
      const [fra, til] = fylder(venstre) > rum ? [venstre, højre] : fylder(højre) > rum ? [højre, venstre] : [null, null];
      if (!fra || !til || fylder(til) + fra[0].h + MELLEM > rum) break;
      fra.sort((a, c) => Math.abs(a.x - midt) - Math.abs(c.x - midt));
      til.push(fra.shift()!);
    }
    for (const [side, liste] of [['v', venstre], ['h', højre]] as const) {
      liste.sort((a, c) => a.y - c.y);
      const ys = stabl(liste.map((a) => a.y - a.h / 2), liste.map((a) => a.h), KANT, lærred.h - KANT);
      liste.forEach((a, i) => {
        const x = side === 'v' ? Math.max(KANT, model.v - LUFT - a.b) : Math.min(lærred.b - KANT - a.b, model.h + LUFT);
        ud.push({ id: a.id, x, y: ys[i], sx: side === 'v' ? x + a.b : x, sy: ys[i] + a.h / 2 });
      });
    }
    return ud;
  }
  // Rækker over og under modellen; den række, der er nærmest modellen, fyldes først
  const midt = (model.o + model.n) / 2;
  const bredde = lærred.b - 2 * KANT;
  for (const [side, liste] of [['o', ankre.filter((a) => a.y < midt)], ['n', ankre.filter((a) => a.y >= midt)]] as const) {
    liste.sort((a, c) => a.x - c.x);
    const rækker: Anker[][] = [[]];
    for (const a of liste) {
      const r = rækker[rækker.length - 1];
      if (r.length && r.reduce((s, x) => s + x.b + MELLEM, 0) + a.b > bredde) rækker.push([a]);
      else r.push(a);
    }
    rækker.forEach((r, k) => {
      const xs = stabl(r.map((a) => a.x - a.b / 2), r.map((a) => a.b), KANT, lærred.b - KANT);
      r.forEach((a, i) => {
        const y = side === 'o' ? model.o - LUFT - a.h - k * (a.h + MELLEM) : model.n + LUFT + k * (a.h + MELLEM);
        const yy = Math.min(Math.max(y, KANT), lærred.h - KANT - a.h);
        ud.push({ id: a.id, x: xs[i], y: yy, sx: xs[i] + a.b / 2, sy: side === 'o' ? yy + a.h : yy });
      });
    });
  }
  return ud;
}

/**
 * Et udvalg af modellens hjørnepunkter (højst maks), som bruges til at finde, hvor modellen står på lærredet.
 * Lagenes objekter (strømbånd, felt) tæller ikke med: de må gerne stikke lidt ud.
 */
export function modelPunkter(model: { gruppe: THREE.Object3D; lagObjekter?: Partial<Record<string, THREE.Object3D[]>> }, maks = 4000): THREE.Vector3[] {
  const lag = new Set(Object.values(model.lagObjekter ?? {}).flatMap((o) => o ?? []));
  const net: THREE.Mesh[] = [];
  model.gruppe.updateMatrixWorld(true);
  model.gruppe.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !m.geometry?.attributes?.position) return;
    for (let x: THREE.Object3D | null = o; x; x = x.parent) if (lag.has(x) || !x.visible) return;
    net.push(m);
  });
  const antal = net.reduce((s, m) => s + m.geometry.attributes.position.count, 0);
  const stor = Math.max(1, Math.ceil(antal / maks));
  const ud: THREE.Vector3[] = [];
  for (const m of net) {
    const pos = m.geometry.attributes.position;
    // Punkter i det stykke, snittet skærer væk, tæller ikke: de er ikke tegnet
    const mat = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.Material | undefined;
    const planer = mat?.clippingPlanes ?? [];
    const skåret = (p: THREE.Vector3) => {
      if (!planer.length) return false;
      const ude = planer.map((pl) => pl.distanceToPoint(p) < 0);
      return mat!.clipIntersection ? ude.every(Boolean) : ude.some(Boolean);
    };
    // Små dele (få hjørner) tages med hele, så et hjørne ikke springes over
    const hver = pos.count <= 200 ? 1 : stor;
    for (let i = 0; i < pos.count; i += hver) {
      const p = m.position.clone().set(pos.getX(i), pos.getY(i), pos.getZ(i)).applyMatrix4(m.matrixWorld);
      if (!skåret(p)) ud.push(p);
    }
  }
  return ud;
}

/** Modellens kasse på lærredet i pixel, set fra kamera; null, hvis intet af modellen er foran kameraet. */
export function kasseSet(punkter: THREE.Vector3[], kamera: THREE.Camera, lærred: { b: number; h: number }): Kasse | null {
  const k: Kasse = { v: Infinity, h: -Infinity, o: Infinity, n: -Infinity };
  const p = punkter[0]?.clone();
  if (!p) return null;
  for (const q of punkter) {
    p.copy(q).project(kamera);
    if (p.z > 1) continue;
    const x = ((p.x + 1) / 2) * lærred.b;
    const y = ((1 - p.y) / 2) * lærred.h;
    k.v = Math.min(k.v, x);
    k.h = Math.max(k.h, x);
    k.o = Math.min(k.o, y);
    k.n = Math.max(k.n, y);
  }
  return Number.isFinite(k.v) ? k : null;
}

/** En label til tilpasMedLabels: ankerpunktet i 3D og labelens bredde i pixel. */
export interface LabelMål {
  p: THREE.Vector3;
  b: number;
}

/**
 * Sætter kameraet, så modellen og teksterne kan være på lærredet. Først regnes med tekster på begge sider; så ses,
 * hvor alle labels (også dem i lag, der er slået fra) faktisk kommer til at stå, og kameraet sættes igen efter det.
 */
export function tilpasMedLabels(kamera: THREE.PerspectiveCamera, mål: THREE.Vector3, punkter: THREE.Vector3[], lærred: { b: number; h: number }, labels: LabelMål[], højde: number) {
  const bredder = labels.map((l) => l.b);
  const start = kamera.position.clone();
  tilpasKamera(kamera, mål, punkter, lærred, modelRamme(lærred, bredder, højde));
  const k = kasseSet(punkter, kamera, lærred);
  if (!k || !labels.length) return;
  const skærm = labels.map((l) => {
    const p = l.p.clone().project(kamera);
    return { x: ((p.x + 1) / 2) * lærred.b, y: ((1 - p.y) / 2) * lærred.h, b: l.b };
  });
  let fordeling: Fordeling;
  if (kolonner(lærred.b, Math.max(0, ...bredder))) {
    const midt = (k.v + k.h) / 2;
    fordeling = { v: skærm.some((s) => s.x < midt), h: skærm.some((s) => s.x >= midt) };
  } else {
    const midt = (k.o + k.n) / 2;
    fordeling = { over: skærm.filter((s) => s.y < midt).map((s) => s.b), under: skærm.filter((s) => s.y >= midt).map((s) => s.b) };
  }
  kamera.position.copy(start);
  tilpasKamera(kamera, mål, punkter, lærred, modelRamme(lærred, bredder, højde, fordeling));
}

/**
 * Trækker kameraet tilbage, så modellen kan være inden for ramme (fra modelRamme), og forskyder billedet
 * (setViewOffset), så modellen står midt i rammen. Målet flyttes ikke: man drejer stadig modellen om dens midte.
 * Er modellen allerede mindre end rammen, forskydes den kun.
 */
export function tilpasKamera(kamera: THREE.PerspectiveCamera, mål: THREE.Vector3, punkter: THREE.Vector3[], lærred: { b: number; h: number }, ramme: Kasse) {
  kamera.clearViewOffset();
  for (let gang = 0; gang < 4; gang++) {
    kamera.lookAt(mål);
    kamera.updateMatrixWorld(true);
    const k = kasseSet(punkter, kamera, lærred);
    if (!k) return;
    const f = Math.max((k.h - k.v) / Math.max(1, ramme.h - ramme.v), (k.n - k.o) / Math.max(1, ramme.n - ramme.o));
    if (f <= 1.01) break;
    kamera.position.sub(mål).multiplyScalar(f).add(mål);
  }
  kamera.lookAt(mål);
  kamera.updateMatrixWorld(true);
  const k = kasseSet(punkter, kamera, lærred);
  if (!k) return;
  const dx = (ramme.v + ramme.h) / 2 - (k.v + k.h) / 2;
  const dy = (ramme.o + ramme.n) / 2 - (k.o + k.n) / 2;
  kamera.setViewOffset(lærred.b, lærred.h, -dx, -dy, lærred.b, lærred.h);
}

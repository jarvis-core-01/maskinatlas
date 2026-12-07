// Sætter modeller sammen til et anlæg: flytter en hel model (også dens snitplaner, ankre og tilslutninger) og
// forbinder to tilslutninger, så flangerne ligger an mod hinanden. Bruges også, når en komponent har en anden
// komponent monteret, fx drøvleventilen på centrifugalpumpens trykflange.
import type * as THREE from 'three';
import type { Model, Tilslutning } from './typer';

/**
 * Flytter modellen med matricen. Snitplanerne ligger i verdenskoordinater i materialerne, så de flyttes med, ellers
 * skærer de det forkerte sted. Skal kaldes, før snitfladerne lukkes (lukSnitflader), og før modellen vises.
 */
export function flyt(model: Model, matrix: THREE.Matrix4) {
  model.gruppe.applyMatrix4(matrix);
  model.gruppe.updateMatrixWorld(true);
  const planer = new Set<THREE.Plane>();
  model.gruppe.traverse((o) => {
    const mat = (o as THREE.Mesh).material;
    for (const m of Array.isArray(mat) ? mat : mat ? [mat] : []) for (const p of m.clippingPlanes ?? []) planer.add(p);
  });
  for (const p of planer) p.applyMatrix4(matrix);
  // Samme vektor kan stå flere steder; hver flyttes kun én gang
  for (const a of new Set(Object.values(model.ankre))) a.applyMatrix4(matrix);
  for (const t of new Set(Object.values(model.tilslutninger ?? {}))) {
    t.punkt.applyMatrix4(matrix);
    t.retning.transformDirection(matrix);
  }
}

/**
 * Matricen, der flytter modellen `løs` (som byg() lavede den), så dens tilslutning `port` ligger an mod tilslutningen
 * `mod` med modsat retning. rul.lokal er en retning i modellen, som skal pege så tæt mod rul.verden som muligt, så
 * modellen står rigtigt om flangens akse (fx håndhjulet op). skala er antal enheder pr. mm i anlægget; modellen
 * skaleres fra sin egen skala (enhedPrMm) til den.
 * Modellen skal stå, som byg() lavede den (højst skaleret med iSkala): rul.lokal, tilslutningen og spejlingen regnes i
 * modellens egne akser.
 * Med spejlZ spejles modellen først i sit eget snitplan (z = 0). Alle modeller er symmetriske om det plan og skåret på
 * forsiden (z > 0), så det er den samme komponent, bare med snittet på den anden side. Brug det, når komponenten skal
 * vende om (fx strømning mod −x), så snittet stadig vender mod beskueren.
 */
export function forbindMatrix(
  T: typeof THREE, løs: Model, port: string, mod: Tilslutning, rul: { lokal: THREE.Vector3; verden: THREE.Vector3 }, skala: number,
  o: { spejlZ?: boolean } = {},
) {
  const t = løs.tilslutninger?.[port];
  if (!t) throw new Error(`modellen har ingen tilslutning "${port}"`);
  if (!løs.enhedPrMm) throw new Error('modellen har ingen enhedPrMm');
  const k = skala / løs.enhedPrMm;
  const sz = o.spejlZ ? -1 : 1;
  const spejl = (v: THREE.Vector3) => new T.Vector3(v.x, v.y, sz * v.z);
  // Drej tilslutningens retning over i den modsatte af mods retning …
  const ind = mod.retning.clone().negate();
  const q1 = new T.Quaternion().setFromUnitVectors(spejl(t.retning).normalize(), ind);
  // … og derefter om den akse, så rul.lokal peger mest muligt mod rul.verden
  const nu = spejl(rul.lokal).applyQuaternion(q1);
  nu.addScaledVector(ind, -nu.dot(ind));
  const ønsket = rul.verden.clone().addScaledVector(ind, -rul.verden.dot(ind));
  let vinkel = 0;
  if (ønsket.lengthSq() > 1e-9 && nu.lengthSq() > 1e-9) {
    ønsket.normalize();
    nu.normalize();
    vinkel = Math.atan2(new T.Vector3().crossVectors(nu, ønsket).dot(ind), nu.dot(ønsket));
  }
  const q = new T.Quaternion().setFromAxisAngle(ind, vinkel).multiply(q1);
  // Flyt, så tilslutningens punkt (drejet og skaleret) lander på mods punkt
  const p = spejl(t.punkt).multiplyScalar(k).applyQuaternion(q);
  return new T.Matrix4().compose(mod.punkt.clone().sub(p), q, new T.Vector3(k, k, k)).multiply(new T.Matrix4().makeScale(1, 1, sz));
}

/** Forbinder modellen `løs` til tilslutningen `mod` (se forbindMatrix) og flytter den. */
export function forbind(
  T: typeof THREE, løs: Model, port: string, mod: Tilslutning, rul: { lokal: THREE.Vector3; verden: THREE.Vector3 }, skala: number,
  o: { spejlZ?: boolean } = {},
) {
  flyt(løs, forbindMatrix(T, løs, port, mod, rul, skala, o));
  løs.enhedPrMm = skala;
}

/** Skalerer en model (der står, som byg() lavede den) til anlæggets skala (enheder pr. mm). */
export function iSkala(T: typeof THREE, model: Model, skala: number) {
  if (!model.enhedPrMm) throw new Error('modellen har ingen enhedPrMm');
  const k = skala / model.enhedPrMm;
  flyt(model, new T.Matrix4().makeScale(k, k, k));
  model.enhedPrMm = skala;
}

// Stålrør og flanger: rørets udvendige diameter efter EN 10220 og flangens ydre diameter efter EN 1092-1, PN 16.
// Godstykkelsen er antaget (en almindelig godstykkelse for de to størrelser).
const RØR: Record<number, { d: number; s: number; D: number }> = {
  125: { d: 139.7, s: 4, D: 250 },
  150: { d: 168.3, s: 4.5, D: 285 },
};
const FLANGE_T = 22; // flangens tykkelse (antaget, som pumpens flanger)

/**
 * Lige stålrør med en flange i hver ende, fra tilslutningen `fra` og `længde` mm ud langs dens retning. Røret drejes
 * om sin akse og skæres af materialets snitplaner. Returnerer røret og tilslutningen i den anden ende.
 */
export function rør(T: typeof THREE, mat: THREE.Material, fra: Tilslutning, længde: number, skala: number) {
  const r = RØR[fra.dn];
  if (!r) throw new Error(`intet rør til DN ${fra.dn}`);
  const ri = r.d / 2 - r.s;
  const ro = r.d / 2;
  const fl = r.D / 2;
  const profil: [number, number][] = [
    [ri, 0], [fl, 0], [fl, FLANGE_T], [ro, FLANGE_T], [ro, længde - FLANGE_T], [fl, længde - FLANGE_T], [fl, længde], [ri, længde],
  ].map(([a, b]) => [a * skala, b * skala] as [number, number]);
  const pkt = profil.map(([a, b]) => new T.Vector2(a, b));
  pkt.push(pkt[0].clone());
  const geo = new T.LatheGeometry(pkt, 64);
  geo.rotateX(Math.PI / 2); // drejeaksen y → z
  const mesh = new T.Mesh(geo, mat);
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), fra.retning.clone().normalize());
  mesh.position.copy(fra.punkt);
  const ende: Tilslutning = {
    punkt: fra.punkt.clone().addScaledVector(fra.retning, længde * skala),
    retning: fra.retning.clone(),
    dn: fra.dn,
  };
  return { mesh, ende };
}

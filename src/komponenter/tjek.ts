// Tjek, der kører ved build for alle komponenter. De fanger de fejl, der er lette at lave, når en ny model tegnes:
// et label uden ankerpunkt, en del fra producentens stykliste, der ikke er tegnet, tal i teksterne, geometri med
// NaN, en model i forkert skala, og et ankerpunkt, der ligger langt fra modellen. Alle fejl samles og vises på én gang.
import * as THREE from 'three';
import { LAG, type Anlaeg, type Komponent } from './typer';
import { begrebById } from '../lib/studie';

// Tekster på modellen må slet ikke have tal (symboler som p_1 er undtaget: tallet er en del af formeltegnet). Kildeteksterne må godt nævne standarder (EN, ISO) og trykklasser,
// men ikke de mål, der er taget fra databladet: dem skal der stå en beskrivelse af, og tallet står i koden.
const CIFFER = /[0-9]/;
const MAAL = /[0-9]\s*(mm|cm|m|µm|kW|W|bar|kPa|MPa|Pa|°|o\/min|rpm|min|l\/min|m³|cm³|Nm|Hz|%|kg)(?![a-zæøå])/i;
// Samme grænser som kameraets OrbitControls i viser.ts.
const AFSTAND = { min: 1.5, max: 14 };

const endelig = (v: THREE.Vector3) => Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z);

/** Tjekker alle komponenter og stopper bygget med én samlet liste over fejlene. */
export function tjekAlle(komponenter: Komponent[]): void {
  const fejl: string[] = [];
  const set = new Set<string>();
  for (const k of komponenter) {
    if (set.has(k.id)) fejl.push(`Komponenten "${k.id}" findes to gange i index.ts`);
    set.add(k.id);
    const f = tjekKomponent(k);
    if (f.length) fejl.push(`Komponenten "${k.id}" har ${f.length} fejl:\n  - ${f.join('\n  - ')}`);
  }
  if (fejl.length) throw new Error(`\n${fejl.join('\n')}\n`);
}

/** Returnerer fejlene i én komponent (tom liste, hvis den er i orden). */
export function tjekKomponent(k: Komponent): string[] {
  const fejl: string[] = [];
  const tekstUdenTal = (hvor: string, tekst: string | undefined) => {
    if (tekst && CIFFER.test(tekst)) fejl.push(`${hvor} indeholder et tal ("${tekst}"). Modellen skal være uden tal.`);
  };
  const kildeUdenMaal = (hvor: string, tekst: string | undefined) => {
    if (tekst && MAAL.test(tekst)) fejl.push(`${hvor} indeholder et mål ("${tekst}"). Beskriv målet; tallet hører til i koden.`);
  };

  // Tekster på siden
  tekstUdenTal('titel', k.titel);
  tekstUdenTal('beskrivelse', k.beskrivelse);

  // Labels
  const ids = new Set<string>();
  for (const l of k.labels) {
    if (ids.has(l.id)) fejl.push(`label "${l.id}" findes to gange`);
    ids.add(l.id);
    if (!(l.lag in LAG)) fejl.push(`label "${l.id}" har ukendt lag "${l.lag}"`);
    if (l.gruppe !== undefined && l.lag !== 'dele') fejl.push(`label "${l.id}" har en gruppe, men kun labels i laget "dele" kan have det`);
    const b = l.begreb ? begrebById.get(l.begreb) : undefined;
    if (l.begreb && !b) fejl.push(`label "${l.id}" peger på ukendt begreb "${l.begreb}" (se src/data/studie/begreber.json)`);
    const navn = l.navn ?? b?.t;
    const def = l.def ?? b?.d;
    if (!navn || !def) fejl.push(`label "${l.id}" mangler navn eller definition`);
    tekstUdenTal(`label "${l.id}": navn`, navn);
    tekstUdenTal(`label "${l.id}": definition`, def);
    tekstUdenTal(`label "${l.id}": enhed`, l.enhed ?? b?.u);
  }
  // Grupper i laget "dele": enten har alle dele-labels en gruppe, eller ingen har (ellers forsvinder de uden gruppe)
  const deleLabels = k.labels.filter((l) => l.lag === 'dele');
  const udenGruppe = deleLabels.filter((l) => !l.gruppe);
  if (udenGruppe.length && udenGruppe.length < deleLabels.length) {
    fejl.push(`dele-labels uden gruppe, selvom andre dele har en: ${udenGruppe.map((l) => l.id).join(', ')}`);
  }
  const iGruppe = new Map<string, number>();
  for (const l of deleLabels) {
    if (l.gruppe === undefined) continue;
    tekstUdenTal(`label "${l.id}": gruppe`, l.gruppe);
    if (!l.gruppe.trim() || l.gruppe.trim() !== l.gruppe) fejl.push(`label "${l.id}": gruppen "${l.gruppe}" er tom eller har mellemrum før eller efter`);
    iGruppe.set(l.gruppe, (iGruppe.get(l.gruppe) ?? 0) + 1);
  }
  // Mange labels i én gruppe stables op over modellen (viseren løfter overlappende labels)
  for (const [g, n] of iGruppe) if (n > 8) fejl.push(`gruppen "${g}" har mere end otte labels: del den i to`);

  // Kilde
  const kk = k.kilde;
  if (!kk) fejl.push('mangler kilde');
  else {
    if (!/^https:\/\//.test(kk.url)) fejl.push('kilde.url skal være et https-link til databladet');
    for (const felt of ['titel', 'udgiver', 'udgave', 'model', 'stykliste'] as const) {
      if (!kk[felt]?.trim()) fejl.push(`kilde.${felt} mangler`);
    }
    if (!kk.maal?.length) fejl.push('kilde.maal er tom: skriv, hvilke mål der er taget fra databladet');
    if (!Array.isArray(kk.antaget)) fejl.push('kilde.antaget mangler (skriv en tom liste, hvis intet er antaget)');
    kk.maal?.forEach((x) => kildeUdenMaal('kilde.maal', x));
    kk.antaget?.forEach((x) => kildeUdenMaal('kilde.antaget', x));
    kildeUdenMaal('kilde.stykliste', kk.stykliste);
    for (const b of kk.bilag ?? []) {
      if (!/^https:\/\//.test(b.url)) fejl.push(`bilag "${b.titel}": url skal være et https-link`);
      if (!b.titel?.trim() || !b.udgiver?.trim() || !b.udgave?.trim() || !b.brugtTil?.trim()) {
        fejl.push(`bilag "${b.titel ?? b.url}": titel, udgiver, udgave og brugtTil skal udfyldes`);
      }
      kildeUdenMaal(`bilag "${b.titel}": brugtTil`, b.brugtTil);
    }
  }

  // Producentens stykliste: alle dele skal være tegnet og have et label i laget "dele".
  if (!k.dele?.length) fejl.push('dele er tom: skriv producentens stykliste (snittegningen), del for del');
  for (const d of k.dele ?? []) {
    tekstUdenTal(`del "${d.navn}"`, d.navn);
    const l = k.labels.find((x) => x.id === d.label);
    if (!l) fejl.push(`del "${d.navn}" peger på label "${d.label}", som ikke findes`);
    else if (l.lag !== 'dele') fejl.push(`del "${d.navn}" peger på label "${d.label}", som ikke ligger i laget "dele"`);
  }

  // Modellen
  let model;
  try {
    model = k.byg(THREE);
  } catch (e) {
    fejl.push(`byg() fejler: ${(e as Error).message}`);
  }
  if (model) {
    const meldt = new Set<THREE.Object3D>(); // hver ødelagt del meldes kun én gang
    const tjekGeometri = (hvornaar: string) => {
      model.gruppe.updateMatrixWorld(true);
      let antal = 0;
      model.gruppe.traverse((o) => {
        if (!meldt.has(o) && o.matrixWorld.elements.some((x) => !Number.isFinite(x))) {
          fejl.push(`${hvornaar}: "${o.name || o.type}" har en ugyldig placering (NaN)`);
          meldt.add(o);
        }
        const g = (o as THREE.Mesh).geometry as THREE.BufferGeometry | undefined;
        const pos = g?.getAttribute?.('position');
        if (!pos) return;
        antal++;
        if (meldt.has(o)) return;
        const a = pos.array as ArrayLike<number>;
        for (let i = 0; i < a.length; i++) {
          if (!Number.isFinite(a[i])) {
            meldt.add(o);
            fejl.push(`${hvornaar}: geometrien i "${o.name || o.type}" har NaN eller uendelige punkter`);
            break;
          }
        }
      });
      if (antal === 0) fejl.push(`${hvornaar}: modellen har ingen geometri`);
    };

    tjekGeometri('efter byg');
    const ødelagt = meldt.size > 0;
    const kasse = new THREE.Box3().setFromObject(model.gruppe);
    const str = kasse.getSize(new THREE.Vector3());
    const stoerst = Math.max(str.x, str.y, str.z);
    if (!ødelagt && !(stoerst > 1 && stoerst < 12)) {
      fejl.push(`modellen er ${stoerst.toFixed(2)} enheder stor; den skal være mellem en og tolv, så kameraet kan vise den (tjek skalaen i mm())`);
    }
    // Ankerpunkter må ligge lidt uden for modellen (fx på en flangekant), men ikke langt væk.
    const ramme = kasse.clone().expandByScalar(stoerst * 0.15);

    for (const l of k.labels) {
      const p = model.ankre[l.id];
      if (!p) fejl.push(`label "${l.id}" har intet ankerpunkt i modellen`);
      else if (!endelig(p)) fejl.push(`label "${l.id}" har et ugyldigt ankerpunkt (NaN)`);
      else if (!ødelagt && !ramme.containsPoint(p)) fejl.push(`label "${l.id}" har et ankerpunkt langt uden for modellen`);
    }
    for (const id of Object.keys(model.ankre)) {
      if (!ids.has(id)) fejl.push(`ankerpunktet "${id}" har intet label`);
    }
    for (const lag of Object.keys(model.lagObjekter ?? {})) {
      if (!(lag in LAG)) fejl.push(`lagObjekter har ukendt lag "${lag}"`);
    }
    // Tilslutninger: et anlæg forbinder flanger ud fra dem, så de skal ligge på modellen og pege ud af den
    const tilslutninger = Object.entries(model.tilslutninger ?? {});
    if (tilslutninger.length && !(model.enhedPrMm && model.enhedPrMm > 0)) fejl.push('modellen har tilslutninger, men ingen enhedPrMm (skalaen)');
    for (const [navn, t] of tilslutninger) {
      if (!endelig(t.punkt) || !endelig(t.retning)) fejl.push(`tilslutningen "${navn}" har NaN`);
      else {
        if (Math.abs(t.retning.length() - 1) > 1e-6) fejl.push(`tilslutningen "${navn}": retningen skal være en enhedsvektor`);
        if (!ødelagt && !ramme.containsPoint(t.punkt)) fejl.push(`tilslutningen "${navn}" ligger langt uden for modellen`);
      }
      if (!(t.dn > 0)) fejl.push(`tilslutningen "${navn}" mangler DN`);
    }

    const pos = new THREE.Vector3(...model.kamera.position);
    const maal = new THREE.Vector3(...model.kamera.mål);
    const afstand = pos.distanceTo(maal);
    if (!(afstand >= AFSTAND.min && afstand <= AFSTAND.max)) {
      fejl.push(`kameraet står ${afstand.toFixed(2)} fra sit mål; det skal være mellem ${AFSTAND.min} og ${AFSTAND.max}`);
    }
    if (!ødelagt && !kasse.clone().expandByScalar(stoerst * 0.25).containsPoint(maal)) fejl.push('kameraets mål ligger uden for modellen');

    // Bevægelsen må ikke give NaN, heller ikke efter lang tid.
    for (const t of [0, 0.37, 2.5, 600]) {
      try {
        model.opdater(t);
      } catch (e) {
        fejl.push(`opdater(${t}) fejler: ${(e as Error).message}`);
        break;
      }
      tjekGeometri(`efter opdater(${t})`);
    }
  }

  return [...new Set(fejl)];
}

/**
 * Tjekker anlæggene: tekster uden tal, labels med begreb eller komponent, der findes, ankre på modellen, ingen NaN og
 * et kamera inden for zoomgrænserne. Komponenterne selv er tjekket af tjekAlle.
 */
export function tjekAnlaeg(anlaeg: Anlaeg[], komponenter: Komponent[]): void {
  const fejl: string[] = [];
  const kendte = new Set(komponenter.map((k) => k.id));
  for (const a of anlaeg) {
    const f: string[] = [];
    const udenTal = (hvor: string, t: string | undefined) => {
      if (t && CIFFER.test(t)) f.push(`${hvor} indeholder et tal ("${t}")`);
    };
    udenTal('titel', a.titel);
    udenTal('beskrivelse', a.beskrivelse);
    for (const x of a.antaget) if (MAAL.test(x)) f.push(`antaget indeholder et mål ("${x}")`);
    const ids = new Set<string>();
    for (const l of a.labels) {
      if (ids.has(l.id)) f.push(`label "${l.id}" findes to gange`);
      ids.add(l.id);
      if (!(l.lag in LAG)) f.push(`label "${l.id}" har ukendt lag "${l.lag}"`);
      if (l.komponent && !kendte.has(l.komponent)) f.push(`label "${l.id}" peger på komponenten "${l.komponent}", som ikke findes`);
      const b = l.begreb ? begrebById.get(l.begreb) : undefined;
      if (l.begreb && !b) f.push(`label "${l.id}" peger på ukendt begreb "${l.begreb}"`);
      if (!(l.navn ?? b?.t) || !(l.def ?? b?.d)) f.push(`label "${l.id}" mangler navn eller definition`);
      udenTal(`label "${l.id}": navn`, l.navn ?? b?.t);
      udenTal(`label "${l.id}": definition`, l.def ?? b?.d);
    }
    let model;
    try {
      model = a.byg(THREE);
    } catch (e) {
      f.push(`byg() fejler: ${(e as Error).message}`);
    }
    if (model) {
      model.gruppe.updateMatrixWorld(true);
      const kasse = new THREE.Box3().setFromObject(model.gruppe);
      const stoerst = Math.max(...kasse.getSize(new THREE.Vector3()).toArray());
      if (!(stoerst > 1 && stoerst < 12)) f.push(`anlægget er ${stoerst.toFixed(2)} enheder stort; det skal være mellem en og tolv`);
      const ramme = kasse.clone().expandByScalar(stoerst * 0.15);
      for (const l of a.labels) {
        const p = model.ankre[l.id];
        if (!p) f.push(`label "${l.id}" har intet ankerpunkt`);
        else if (!endelig(p)) f.push(`label "${l.id}" har et ugyldigt ankerpunkt (NaN)`);
        else if (!ramme.containsPoint(p)) f.push(`label "${l.id}" har et ankerpunkt langt uden for anlægget`);
      }
      const afstand = new THREE.Vector3(...model.kamera.position).distanceTo(new THREE.Vector3(...model.kamera.mål));
      if (!(afstand >= AFSTAND.min && afstand <= AFSTAND.max)) f.push(`kameraet står ${afstand.toFixed(2)} fra sit mål`);
      for (const t of [0, 2.5, 600]) {
        try {
          model.opdater(t);
        } catch (e) {
          f.push(`opdater(${t}) fejler: ${(e as Error).message}`);
          break;
        }
      }
      model.gruppe.traverse((o) => {
        if (o.matrixWorld.elements.some((x) => !Number.isFinite(x))) f.push(`"${o.name || o.type}" har en ugyldig placering (NaN)`);
      });
    }
    if (f.length) fejl.push(`Anlægget "${a.id}" har ${f.length} fejl:\n  - ${[...new Set(f)].join('\n  - ')}`);
  }
  if (fejl.length) throw new Error(`\n${fejl.join('\n')}\n`);
}

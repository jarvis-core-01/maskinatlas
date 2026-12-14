// Den fælles 3D-viser til komponenterne. Kører i browseren: tegner modellen, sætter en prik på hver del og labelens
// tekst ude ved siden af modellen med en streg ind til prikken (labelplacering.ts), og viser navn, symbol, enhed og
// definition, når man klikker på et label.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { kasseSet, modelPunkter, placer, tilpasMedLabels, type Anker } from './labelplacering';
import { lukSnitflader } from './snitflader';
import type { Komponent, Lag } from './typer';

/** Et label, som siden har slået op i begreber.json på byggetidspunktet. */
export interface VistLabel {
  id: string;
  lag: Lag;
  gruppe: string | null;
  navn: string;
  symbolHtml: string | null;
  enhed: string | null;
  def: string;
  link: string | null;
  /** Teksten på linket til begrebsordbogen. */
  linkTekst: string;
  /** De formler, labelet indgår i (navnet er HTML). */
  formler: { id: string; navn: string }[];
}

/** En formel, der vises på modellen: label-id → formlens symbol(er) for den størrelse, som HTML. */
export interface VistFormel {
  symboler: Record<string, string>;
}

const SVG = 'http://www.w3.org/2000/svg';
// Viserens egne tekster på sidens sprog (<html lang>); labelenes tekster kommer færdige fra siden.
const EN = typeof document !== 'undefined' && document.documentElement.lang === 'en';

export function start(rod: HTMLElement, komponent: Pick<Komponent, 'id' | 'byg'>, labels: VistLabel[], formel: VistFormel | null = null) {
  const lærred = rod.querySelector<HTMLCanvasElement>('.komp-laerred')!;
  const lagDiv = rod.querySelector<HTMLElement>('.komp-labels')!;
  const panel = rod.querySelector<HTMLElement>('.komp-panel')!;
  const bevægKnap = rod.querySelector<HTMLButtonElement>('[data-handling="bevaeg"]')!;
  const nulstilKnap = rod.querySelector<HTMLButtonElement>('[data-handling="nulstil"]')!;
  const lagKnapper = [...rod.querySelectorAll<HTMLButtonElement>('[data-lag]')];
  const gruppeRække = rod.querySelector<HTMLElement>('.komp-grupper');
  const gruppeKnapper = [...rod.querySelectorAll<HTMLButtonElement>('[data-gruppe]')];

  const renderer = new THREE.WebGLRenderer({ canvas: lærred, antialias: true, alpha: true, stencil: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.localClippingEnabled = true;
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f99, 1.6));
  const sol = new THREE.DirectionalLight(0xffffff, 1.8);
  sol.position.set(4, 6, 5);
  scene.add(sol);
  const modlys = new THREE.DirectionalLight(0xffffff, 0.6);
  modlys.position.set(-5, 2, -4);
  scene.add(modlys);

  const model = komponent.byg(THREE);
  scene.add(model.gruppe);
  scene.add(lukSnitflader(model.gruppe)); // massive snitflader, hvor modellen er skåret op

  const kamera = new THREE.PerspectiveCamera(35, 1, 0.05, 100);
  const styring = new OrbitControls(kamera, lærred);
  styring.enableDamping = true;
  styring.minDistance = 1.5;
  styring.maxDistance = 14;

  // Labels: en knap pr. label ude ved siden af modellen og en prik på delen med en streg ind til den
  for (const l of labels) {
    if (!model.ankre[l.id]) throw new Error(`${komponent.id}: label "${l.id}" har intet ankerpunkt i modellen`);
  }
  const svg = document.createElementNS(SVG, 'svg');
  svg.classList.add('komp-streger');
  svg.setAttribute('aria-hidden', 'true');
  lagDiv.appendChild(svg);
  const streger = new Map<string, { g: SVGGElement; linje: SVGLineElement; prik: SVGCircleElement }>();
  const knapper = new Map<string, HTMLButtonElement>();
  for (const l of labels) {
    const g = document.createElementNS(SVG, 'g');
    const linje = document.createElementNS(SVG, 'line');
    const prik = document.createElementNS(SVG, 'circle');
    prik.setAttribute('r', '3.5');
    g.append(linje, prik);
    svg.appendChild(g);
    streger.set(l.id, { g, linje, prik });
    const k = document.createElement('button');
    k.type = 'button';
    k.className = 'komp-label';
    k.dataset.lag = l.lag;
    // Vises en formel, står formlens eget symbol på labelet, så man kan se, hvor hver størrelse sidder.
    const fsym = formel?.symboler[l.id];
    k.innerHTML = fsym ? `<span class="komp-fsym">${fsym}</span> ${l.navn}`
      : l.symbolHtml ? `<span class="komp-sym">${l.symbolHtml}</span> ${l.navn}` : l.navn;
    k.addEventListener('click', () => vælg(l.id));
    lagDiv.appendChild(k);
    knapper.set(l.id, k);
  }

  // Kameraet: modellens eget startkamera, trukket tilbage og flyttet, så der er plads til teksterne ved siden af.
  // Bredden af alle labels (også dem i lag, der er slået fra) huskes, så pladsen ikke skifter, når man slår lag til.
  const punkter = modelPunkter(model);
  const bredder = new Map<string, number>();
  let labelHøjde = 24;
  const mål = () => {
    for (const [id, k] of knapper) if (!k.hidden && k.offsetWidth) bredder.set(id, Math.max(k.offsetWidth, bredder.get(id) ?? 0));
    for (const k of knapper.values()) if (!k.hidden && k.offsetHeight) labelHøjde = k.offsetHeight;
  };
  let rørt = false; // har brugeren drejet eller zoomet, siden kameraet blev sat?
  styring.addEventListener('start', () => (rørt = true));
  const nulstil = () => {
    kamera.position.set(...model.kamera.position);
    styring.target.set(...model.kamera.mål);
    const lærredMål = { b: lærred.clientWidth, h: lærred.clientHeight };
    // Pladsen regnes efter de labels, der er vist nu (lag og gruppe), så modellen bliver så stor som muligt
    const viste = labels.filter((l) => !knapper.get(l.id)!.hidden);
    if (lærredMål.b && lærredMål.h && viste.length) {
      mål();
      tilpasMedLabels(kamera, styring.target, punkter, lærredMål, viste.map((l) => ({ p: model.ankre[l.id], b: bredder.get(l.id) ?? 0 })), labelHøjde);
    } else {
      kamera.clearViewOffset();
    }
    // Kameraet kan være trukket langt tilbage på en lille skærm: lad zoomen nå mindst dertil
    styring.maxDistance = Math.max(14, 1.5 * kamera.position.distanceTo(styring.target));
    styring.update();
    rørt = false;
  };

  let valgt: string | null = null;
  function vælg(id: string | null) {
    valgt = id;
    for (const [lid, k] of knapper) k.classList.toggle('valgt', lid === id);
    for (const [lid, s] of streger) s.g.classList.toggle('valgt', lid === id);
    const l = labels.find((x) => x.id === id);
    if (!l) {
      // I Android-appen (body.app, se Base.astro) trykker man i stedet for at klikke.
      const app = document.body.classList.contains('app');
      panel.innerHTML = EN
        ? `<p class="meta">${app ? 'Tap' : 'Click'} a label to see what it is and which unit it is measured in.</p>`
        : `<p class="meta">${app ? 'Tryk' : 'Klik'} på et label for at se, hvad det er, og hvilken enhed det måles i.</p>`;
      return;
    }
    panel.innerHTML = `
      <h2>${l.navn}${l.symbolHtml ? ` <span class="komp-sym">(${l.symbolHtml})</span>` : ''}</h2>
      ${l.enhed ? `<p class="komp-enhed">${EN ? 'Unit' : 'Enhed'}: ${l.enhed}</p>` : ''}
      <p>${l.def}</p>
      ${l.link ? `<p><a href="${l.link}">${l.linkTekst}</a></p>` : ''}
      ${l.formler.length ? `<p class="meta">${EN ? 'Used in the formulas' : 'Indgår i formlerne'}: ${l.formler.map((f) => `<a href="?formel=${f.id}">${f.navn}</a>`).join(', ')}</p>` : ''}`;
  }
  vælg(null);

  // Lag. Vises en formel, er det kun formlens labels, der står på modellen, og de lag, de ligger i, er slået til.
  const iFormel = formel ? new Set(Object.keys(formel.symboler)) : null;
  const aktive = new Set<Lag>(iFormel ? labels.filter((l) => iFormel.has(l.id)).map((l) => l.lag) : ['dele']);
  // Dele-gruppe: kun én vises ad gangen, og siden starter på den første gruppe; '' er "Alle dele".
  // Uden grupper vises alle dele som før.
  let gruppe = gruppeKnapper.find((k) => k.dataset.gruppe)?.dataset.gruppe ?? '';
  function visLag() {
    for (const k of lagKnapper) k.setAttribute('aria-pressed', String(aktive.has(k.dataset.lag as Lag)));
    for (const k of gruppeKnapper) k.setAttribute('aria-pressed', String(k.dataset.gruppe === gruppe));
    if (gruppeRække) gruppeRække.hidden = iFormel !== null || !aktive.has('dele');
    for (const [lid, k] of knapper) {
      const l = labels.find((x) => x.id === lid)!;
      k.hidden = !aktive.has(l.lag) || (iFormel ? !iFormel.has(lid) : l.lag === 'dele' && gruppe !== '' && l.gruppe !== gruppe);
      if (k.hidden && valgt === lid) vælg(null);
    }
    for (const [lag, objekter] of Object.entries(model.lagObjekter ?? {})) {
      for (const o of objekter ?? []) o.visible = aktive.has(lag as Lag);
    }
    // Andre labels kræver anden plads: sæt kameraet igen, medmindre man selv har drejet eller zoomet
    if (!rørt) nulstil();
  }
  for (const k of lagKnapper) {
    k.addEventListener('click', () => {
      const lag = k.dataset.lag as Lag;
      if (aktive.has(lag)) aktive.delete(lag);
      else aktive.add(lag);
      visLag();
    });
  }
  for (const k of gruppeKnapper) {
    k.addEventListener('click', () => {
      gruppe = k.dataset.gruppe ?? '';
      visLag();
    });
  }
  // Knapperne i formlens boks peger på et label: slå dets lag til, hvis det er slået fra, og vælg det.
  for (const k of rod.querySelectorAll<HTMLButtonElement>('[data-vis-label]')) {
    k.addEventListener('click', () => {
      const l = labels.find((x) => x.id === k.dataset.visLabel);
      if (!l) return;
      aktive.add(l.lag);
      visLag();
      vælg(l.id);
    });
  }
  mål(); // alle labels er synlige endnu: husk deres bredde, før lagene skjuler nogle af dem
  visLag();

  // Bevægelse
  let kører = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let tid = 0;
  const visBevæg = () => {
    bevægKnap.textContent = EN ? (kører ? 'Stop the motion' : 'Start the motion') : kører ? 'Stop bevægelsen' : 'Start bevægelsen';
    bevægKnap.setAttribute('aria-pressed', String(kører));
  };
  bevægKnap.addEventListener('click', () => {
    kører = !kører;
    visBevæg();
  });
  visBevæg();
  nulstilKnap.addEventListener('click', nulstil);

  // Størrelse
  const tilpas = () => {
    const { clientWidth: b, clientHeight: h } = lærred;
    if (!b || !h) return;
    renderer.setSize(b, h, false);
    const v = kamera.view;
    if (v?.enabled) {
      // Forskydningen (fra tilpasKamera) står i pixel: skalér den med lærredet
      kamera.setViewOffset(b, h, (v.offsetX / v.fullWidth) * b, (v.offsetY / v.fullHeight) * h, b, h);
    } else {
      kamera.aspect = b / h;
      kamera.updateProjectionMatrix();
    }
    if (!rørt) nulstil(); // skifter skærmen størrelse, før man har drejet modellen, sættes kameraet igen
  };
  new ResizeObserver(tilpas).observe(lærred);
  tilpas();
  nulstil();

  const ur = new THREE.Clock();
  const p = new THREE.Vector3();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(ur.getDelta(), 0.1);
    if (kører) tid += dt;
    model.opdater(tid);
    styring.update();
    renderer.render(scene, kamera);
    const b = lærred.clientWidth;
    const h = lærred.clientHeight;
    // Prikken på delen, teksten ude ved siden af modellen og en streg imellem (labelplacering.ts)
    const synlige: Anker[] = [];
    for (const [id, k] of knapper) {
      const s = streger.get(id)!;
      if (k.hidden) {
        s.g.style.display = 'none';
        continue;
      }
      p.copy(model.ankre[id]).project(kamera);
      const bag = p.z > 1;
      k.style.visibility = bag ? 'hidden' : '';
      s.g.style.display = bag ? 'none' : '';
      // Bredderne er målt én gang (mål()); at læse offsetWidth her ville tvinge siden til at regne layout pr. label
      if (!bag) synlige.push({ id, x: ((p.x + 1) / 2) * b, y: ((1 - p.y) / 2) * h, b: bredder.get(id) ?? 120, h: labelHøjde });
    }
    const lærredMål = { b, h };
    const kasse = kasseSet(punkter, kamera, lærredMål) ?? { v: b / 2, h: b / 2, o: h / 2, n: h / 2 };
    // Kolonner eller rækker vælges efter de viste labels, som da kameraet blev sat i nulstil
    const maxB = Math.max(0, ...[...knapper].filter(([, k]) => !k.hidden).map(([id]) => bredder.get(id) ?? 0));
    for (const pl of placer(synlige, kasse, lærredMål, maxB)) {
      const a = synlige.find((x) => x.id === pl.id)!;
      const s = streger.get(pl.id)!;
      knapper.get(pl.id)!.style.transform = `translate(${pl.x}px, ${pl.y}px)`;
      s.linje.setAttribute('x1', String(pl.sx));
      s.linje.setAttribute('y1', String(pl.sy));
      s.linje.setAttribute('x2', String(a.x));
      s.linje.setAttribute('y2', String(a.y));
      s.prik.setAttribute('cx', String(a.x));
      s.prik.setAttribute('cy', String(a.y));
    }
  });
}

// Den fælles 3D-viser til komponenterne. Kører i browseren: tegner modellen, placerer labels oven på den,
// og viser navn, symbol, enhed og definition, når man klikker på et label.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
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
  /** Teksten på linket (til begrebsordbogen eller, i et anlæg, til komponentens side). */
  linkTekst: string;
}

const STREG = 12; // px fra ankerpunkt til label (som i site.css)

export function start(rod: HTMLElement, komponent: Pick<Komponent, 'id' | 'byg'>, labels: VistLabel[]) {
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
  const nulstil = () => {
    kamera.position.set(...model.kamera.position);
    styring.target.set(...model.kamera.mål);
    styring.update();
  };
  nulstil();

  // Labels: en knap pr. label, placeret over sit ankerpunkt hvert billede
  for (const l of labels) {
    if (!model.ankre[l.id]) throw new Error(`${komponent.id}: label "${l.id}" har intet ankerpunkt i modellen`);
  }
  const knapper = new Map<string, HTMLButtonElement>();
  for (const l of labels) {
    const k = document.createElement('button');
    k.type = 'button';
    k.className = 'komp-label';
    k.dataset.lag = l.lag;
    k.innerHTML = l.symbolHtml ? `<span class="komp-sym">${l.symbolHtml}</span> ${l.navn}` : l.navn;
    k.addEventListener('click', () => vælg(l.id));
    lagDiv.appendChild(k);
    knapper.set(l.id, k);
  }

  let valgt: string | null = null;
  function vælg(id: string | null) {
    valgt = id;
    for (const [lid, k] of knapper) k.classList.toggle('valgt', lid === id);
    const l = labels.find((x) => x.id === id);
    if (!l) {
      panel.innerHTML = '<p class="meta">Klik på et label for at se, hvad det er, og hvilken enhed det måles i.</p>';
      return;
    }
    panel.innerHTML = `
      <h2>${l.navn}${l.symbolHtml ? ` <span class="komp-sym">(${l.symbolHtml})</span>` : ''}</h2>
      ${l.enhed ? `<p class="komp-enhed">Enhed: ${l.enhed}</p>` : ''}
      <p>${l.def}</p>
      ${l.link ? `<p><a href="${l.link}">${l.linkTekst}</a></p>` : ''}`;
  }
  vælg(null);

  // Lag
  const aktive = new Set<Lag>(['dele']);
  // Dele-gruppe: kun én vises ad gangen, og siden starter på den første gruppe; '' er "Alle dele".
  // Uden grupper vises alle dele som før.
  let gruppe = gruppeKnapper.find((k) => k.dataset.gruppe)?.dataset.gruppe ?? '';
  function visLag() {
    for (const k of lagKnapper) k.setAttribute('aria-pressed', String(aktive.has(k.dataset.lag as Lag)));
    for (const k of gruppeKnapper) k.setAttribute('aria-pressed', String(k.dataset.gruppe === gruppe));
    if (gruppeRække) gruppeRække.hidden = !aktive.has('dele');
    for (const [lid, k] of knapper) {
      const l = labels.find((x) => x.id === lid)!;
      k.hidden = !aktive.has(l.lag) || (l.lag === 'dele' && gruppe !== '' && l.gruppe !== gruppe);
      if (k.hidden && valgt === lid) vælg(null);
    }
    for (const [lag, objekter] of Object.entries(model.lagObjekter ?? {})) {
      for (const o of objekter ?? []) o.visible = aktive.has(lag as Lag);
    }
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
  visLag();

  // Bevægelse
  let kører = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let tid = 0;
  const visBevæg = () => {
    bevægKnap.textContent = kører ? 'Stop bevægelsen' : 'Start bevægelsen';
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
    kamera.aspect = b / h;
    kamera.updateProjectionMatrix();
  };
  new ResizeObserver(tilpas).observe(lærred);
  tilpas();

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
    // Placér labels nedefra og op; overlapper et label et andet, løftes det op over det med en længere streg.
    const synlige: { k: HTMLButtonElement; x: number; y: number }[] = [];
    for (const [id, k] of knapper) {
      if (k.hidden) continue;
      p.copy(model.ankre[id]).project(kamera);
      const bag = p.z > 1;
      k.style.visibility = bag ? 'hidden' : '';
      if (!bag) synlige.push({ k, x: ((p.x + 1) / 2) * b, y: ((1 - p.y) / 2) * h });
    }
    synlige.sort((a, c) => c.y - a.y);
    const placeret: { v: number; h: number; o: number; n: number }[] = [];
    for (const s of synlige) {
      const bredde = s.k.offsetWidth;
      const højde = s.k.offsetHeight;
      const v = s.x - bredde / 2;
      const hø = s.x + bredde / 2;
      let bund = s.y - STREG;
      for (let forsøg = 0; forsøg < 20; forsøg++) {
        const ramt = placeret.find((r) => v < r.h + 4 && hø > r.v - 4 && bund > r.o - 4 && bund - højde < r.n + 4);
        if (!ramt) break;
        bund = ramt.o - 4;
      }
      placeret.push({ v, h: hø, o: bund - højde, n: bund });
      s.k.style.transform = `translate(${s.x}px, ${s.y}px)`;
      s.k.style.setProperty('--loeft', `${s.y - STREG - bund}px`);
    }
  });
}

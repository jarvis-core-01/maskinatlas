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
  /** Teksten på linket til begrebsordbogen. */
  linkTekst: string;
  /** De formler, labelet indgår i (navnet er HTML). */
  formler: { id: string; navn: string }[];
}

/** En formel, der vises på modellen: label-id → formlens symbol(er) for den størrelse, som HTML. */
export interface VistFormel {
  symboler: Record<string, string>;
}

const STREG = 12; // px fra ankerpunkt til label (som i site.css)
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
    // Vises en formel, står formlens eget symbol på labelet, så man kan se, hvor hver størrelse sidder.
    const fsym = formel?.symboler[l.id];
    k.innerHTML = fsym ? `<span class="komp-fsym">${fsym}</span> ${l.navn}`
      : l.symbolHtml ? `<span class="komp-sym">${l.symbolHtml}</span> ${l.navn}` : l.navn;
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

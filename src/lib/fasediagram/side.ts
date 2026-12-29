// Det, der sker på siden Fasediagram: man skriver til venstre, og tegning, simulering, ladder og fil følger med.
// Tekster og eksempler kommer fra src/views/Fasediagram.astro.
import { kopierBillede, svgTilPng } from '../svgbillede.ts';
import { advarsler, DELE, FOELERE, kobl, koerTank, muligheder, nyTank, vagt, type Del, type Kobling, type Punkt } from './anlaeg.ts';
import { fraLink, rens, tilLink } from './gem.ts';
import { iecTekst, tilLadder, tilST, type Program } from './ladder.ts';
import { ident, laesDiagram, type Diagram, type Fase, type Fejl, type Laest, type Overgang } from './model.ts';
import { tilXml } from './plcopen.ts';
import { regn, scan, start as startTilstand, type Tilstand } from './simuler.ts';
import { tegnFasediagram } from './tegn.ts';
import { netBredde, programBredde, stroem, tegnNet } from './tegnladder.ts';
import type { TankVisning } from './tank3d.ts';
import { tjek } from './tjek.ts';

const LAGER = 'fasediagram';
/** Ét gennemløb i ms, som en PLC typisk har det. */
const SCAN = 20;
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function startSide(rod: HTMLElement) {
  const tx: Record<string, string> = JSON.parse(rod.dataset.tekster!);
  const eks: { titel: string; d: Diagram }[] = JSON.parse(rod.dataset.eksempler!);
  const tom: Diagram = JSON.parse(rod.dataset.tomt!);
  const en = rod.dataset.en === '1';
  const loc = en ? 'en-GB' : 'da-DK';
  const q = <T extends Element = HTMLElement>(s: string, i: ParentNode = rod) => i.querySelector<T>(s)!;
  const kort = q('[data-kort]'), alle = q('[data-alle]'), svg = q<SVGSVGElement>('[data-diagram]'), tegning = q<SVGGElement>('[data-tegning]');
  const klon = <T>(x: T): T => JSON.parse(JSON.stringify(x));

  let d: Diagram;
  let l: Laest;
  let fejl: Fejl[] = [];
  let p: Program | null = null;
  let s: Tilstand | null = null;
  // Tanken i 3D: dens tilstand, hvad der sidder på hver del, og selve billedet, når det er hentet
  let tank = nyTank();
  let kobling: Kobling = {};
  let visning: TankVisning | null = null;
  let fane: 'diagram' | 'tank' = 'diagram';

  // ------------------------------------------------------------------ gem, fortryd og link
  const historik: string[] = [];
  let sidst = '';
  let skrevet = 0;
  /** Husk, hvordan det så ud før en ændring. Skrives der hurtigt i det samme felt, er det én ændring. */
  function husk(skriver = false) {
    const nu = Date.now();
    if (!(skriver && nu - skrevet < 1200) && sidst && historik[historik.length - 1] !== sidst) historik.push(sidst);
    if (historik.length > 100) historik.shift();
    skrevet = skriver ? nu : 0;
  }
  function gem() {
    sidst = JSON.stringify(d);
    try { localStorage.setItem(LAGER, sidst); } catch { /* privat vindue: siden virker uden */ }
    q<HTMLButtonElement>('[data-fortryd]').disabled = !historik.length;
  }
  function hent(): Diagram | null {
    const m = location.hash.match(/^#d=([\w-]+)$/);
    if (m) {
      const x = fraLink(m[1]);
      history.replaceState(null, '', location.pathname + location.search);
      if (x) return x;
    }
    try { return rens(JSON.parse(localStorage.getItem(LAGER) ?? 'null')); } catch { return null; }
  }

  // ------------------------------------------------------------------ skrivefelterne
  const nytId = () => { let n = d.faser.length + 1; while (d.faser.some((f) => f.id === `f${n}`)) n++; return `f${n}`; };
  /** naeste er den næste fase i listen, undefined, hvis den ikke kan vælges her. Den står kun én gang. */
  const faseValg = (egen: string, valgt: string, naeste: Fase | undefined) =>
    (valgt === '' ? `<option value="">${tx.vaelg}</option>` : '') +
    (naeste || valgt === '>' ? `<option value=">"${valgt === '>' ? ' selected' : ''}>${tx.naeste}${naeste ? ` (${esc(naeste.navn || '?')})` : ''}</option>` : '') +
    d.faser.filter((f) => f.id !== egen && (f !== naeste || valgt === f.id)).map((f) => `<option value="${f.id}"${valgt === f.id ? ' selected' : ''}>${esc(f.navn || '?')}</option>`).join('');

  function overgangHtml(o: Overgang, nr: number, ejer: string, naeste: Fase | undefined) {
    const til = o.til.length ? o.til : [''];
    return `<div class="fd-vej" data-vej="${nr}">
      <label class="fd-naar"><span>${tx.naar}</span><input data-felt="naar" value="${esc(o.naar)}" placeholder="${esc(tx.naarEks)}" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
      <div class="fd-til"><span>${tx.til}</span>${til.map((t, i) => `<select data-felt="til" data-i="${i}" aria-label="${esc(tx.tilLabel)}">${faseValg(ejer, t, naeste)}${i ? `<option value="-">${tx.fjernSamtidig}</option>` : ''}</select>${i === 0 && ejer !== '*' ? `<button type="button" class="fd-mere" data-goer="flere" aria-expanded="false" aria-label="${esc(tx.flere)}" title="${esc(tx.flere)}">⋯</button>` : ''}`).join(`<span class="fd-og">${tx.ogSamtidig}</span>`)}
        ${(o.med ?? []).map((m, i) => `<span class="fd-og">${tx.naarOgsaa}</span><select data-felt="med" data-i="${i}" aria-label="${esc(tx.medLabel)}">${faseValg(ejer, m, undefined)}<option value="-">${tx.fjernVent}</option></select>`).join('')}</div>
      <div class="fd-flere"${ejer === '*' ? '' : ' hidden'}>${ejer === '*' ? '' : `<button type="button" data-goer="samtidig">${tx.samtidig}</button><button type="button" data-goer="vent">${tx.vent}</button>`}<button type="button" data-goer="fjernVej">${tx.fjernVej}</button></div>
      <p class="fd-besked" data-besked="${ejer} ${nr}"></p>
    </div>`;
  }
  function faseHtml(f: Fase, i: number) {
    return `<li class="fd-kort" data-id="${f.id}">
      <div class="fd-hoved"><span class="fd-nr">${i + 1}</span><input data-felt="navn" value="${esc(f.navn)}" aria-label="${esc(tx.navnLabel)}" placeholder="${esc(tx.navnLabel)}" maxlength="60">
        <button type="button" data-goer="op" aria-label="${esc(tx.op)}" title="${esc(tx.op)}"${i ? '' : ' disabled'}>↑</button><button type="button" data-goer="ned" aria-label="${esc(tx.ned)}" title="${esc(tx.ned)}"${i < d.faser.length - 1 ? '' : ' disabled'}>↓</button><button type="button" data-goer="slet" aria-label="${esc(tx.slet)}" title="${esc(tx.slet)}"${d.faser.length > 1 ? '' : ' disabled'}>×</button></div>
      <label class="fd-udfelt"><span>${tx.taendt}</span><input data-felt="ud" value="${esc(f.ud)}" placeholder="${esc(i ? tx.udEks : tx.udEksInit)}" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
      <p class="fd-besked" data-besked="${f.id}"></p>
      ${f.videre.map((o, nr) => overgangHtml(o, nr, f.id, d.faser[i + 1])).join('')}
      <div class="fd-bund"><button type="button" data-goer="nyVej">${f.videre.length ? tx.nyVej : tx.nyFoersteVej}</button><button type="button" data-goer="nyEfter">${tx.nyEfter}</button></div>
    </li>`;
  }
  /** Bygger felterne forfra. Kun når der er kommet noget til eller fra, ellers mister man sin plads i feltet. */
  function byg(fokus?: string) {
    q<HTMLInputElement>('[data-navn]').value = d.navn;
    kort.innerHTML = d.faser.map(faseHtml).join('');
    alle.innerHTML = d.alle.map((o, nr) => overgangHtml(o, nr, '*', undefined)).join('');
    q<HTMLInputElement>('[data-sikker]').checked = !!d.sikker;
    if (fokus) q<HTMLElement>(fokus)?.focus();
    opdater();
  }
  /** Navnene i listerne, når en fase har fået et nyt navn. */
  function nyeNavne() {
    for (const v of rod.querySelectorAll<HTMLSelectElement>('[data-felt="til"], [data-felt="med"]')) {
      const i = d.faser.findIndex((f) => f.id === v.closest<HTMLElement>('[data-id]')?.dataset.id);
      for (const x of v.options) {
        const f = d.faser.find((y) => y.id === x.value);
        if (f) x.text = f.navn || '?';
        if (x.value === '>') x.text = tx.naeste + (d.faser[i + 1] ? ` (${d.faser[i + 1].navn || '?'})` : '');
      }
    }
  }
  const sted = (el: Element) => {
    const id = el.closest<HTMLElement>('[data-id]')?.dataset.id;
    const f = d.faser.find((x) => x.id === id);
    const vej = el.closest<HTMLElement>('[data-vej]');
    const nr = vej ? Number(vej.dataset.vej) : -1;
    return { f, i: f ? d.faser.indexOf(f) : -1, nr, o: vej ? (f ? f.videre : d.alle)[nr] : undefined, veje: f ? f.videre : d.alle };
  };

  rod.addEventListener('input', (e) => {
    const el = e.target as HTMLInputElement;
    const felt = el.dataset.felt;
    if (el.matches('[data-navn]')) { husk(true); d.navn = el.value; opdater(); return; }
    if (!felt || el instanceof HTMLSelectElement) return;
    const { f, o } = sted(el);
    husk(true);
    if (felt === 'navn' && f) { f.navn = el.value; nyeNavne(); }
    if (felt === 'ud' && f) f.ud = el.value;
    if (felt === 'naar' && o) o.naar = el.value;
    opdater();
  });
  rod.addEventListener('change', (e) => {
    const el = e.target as HTMLSelectElement;
    const { o } = sted(el);
    const i = Number(el.dataset.i);
    if (el.matches('[data-sikker]')) { husk(); d.sikker = (el as unknown as HTMLInputElement).checked || undefined; opdater(); return; }
    if (el.matches('[data-io]')) { ioAendret(el); return; }
    if (el.matches('[data-tank-styrer]')) { husk(); d.tank = (el as unknown as HTMLInputElement).checked || undefined; opdater(); return; }
    if (el.dataset.del) { husk(); (d.anlaeg ??= {})[el.dataset.del] = el.value; el.blur(); opdater(); return; }
    if (!o || !el.dataset.felt || el.tagName !== 'SELECT') return;
    husk();
    if (el.dataset.felt === 'til') { if (el.value === '-') o.til.splice(i, 1); else o.til[i] = el.value; }
    if (el.dataset.felt === 'med') { if (el.value === '-') o.med!.splice(i, 1); else o.med![i] = el.value; if (!o.med!.length) delete o.med; }
    byg();
  });
  rod.addEventListener('click', (e) => {
    const knap = (e.target as Element).closest<HTMLButtonElement>('[data-goer]');
    if (!knap) return;
    const { f, i, nr, o, veje } = sted(knap);
    if (knap.dataset.goer === 'flere') {
      const r = q('.fd-flere', knap.closest('[data-vej]')!);
      r.hidden = !r.hidden;
      knap.setAttribute('aria-expanded', String(!r.hidden));
      return;
    }
    husk();
    let fokus: string | undefined;
    const her = f ? `[data-id="${f.id}"] ` : '[data-alle] ';
    switch (knap.dataset.goer) {
      case 'op': case 'ned': {
        // "Næste fase" følger rækkefølgen, så forløbet skifter plads sammen med kortene. Den sidste fase går i ring.
        const j = i + (knap.dataset.goer === 'op' ? -1 : 1);
        const foerste = d.faser[0].id, sidste = d.faser[d.faser.length - 1];
        [d.faser[i], d.faser[j]] = [d.faser[j], d.faser[i]];
        const ny = d.faser[d.faser.length - 1];
        if (ny !== sidste) {
          for (const x of ny.videre) x.til = x.til.map((t) => (t === '>' ? foerste : t));
          if (sidste.videre[0]?.til.join() === foerste) sidste.videre[0].til = ['>'];
        }
        fokus = `${her}[data-goer="${knap.dataset.goer}"]`;
        break;
      }
      case 'slet': {
        fastlaas();
        const efter = f!.videre[0]?.til.find((t) => t !== f!.id);
        // Vejene ind i fasen fortsætter til den, der kom efter
        for (const x of [...d.faser.flatMap((y) => y.videre), ...d.alle]) {
          if (x.til.includes(f!.id)) x.til = [...new Set(x.til.map((t) => (t === f!.id ? efter ?? '' : t)).filter(Boolean))];
          if (x.med) { x.med = x.med.filter((t) => t !== f!.id); if (!x.med.length) delete x.med; }
        }
        d.faser.splice(i, 1);
        for (const y of d.faser) for (const x of y.videre) x.til = x.til.filter((t) => t !== y.id);
        loesn();
        fokus = `[data-id="${d.faser[Math.min(i, d.faser.length - 1)].id}"] [data-felt="navn"]`;
        break;
      }
      case 'nyEfter': fokus = nyFase(i); break;
      case 'nyFase': fokus = nyFase(d.faser.length - 1); break;
      case 'nyVej': f!.videre.push({ naar: '', til: [f!.videre.length || i === d.faser.length - 1 ? '' : '>'].filter(Boolean) }); fokus = `${her}[data-vej="${f!.videre.length - 1}"] [data-felt="naar"]`; break;
      case 'nyAlle': d.alle.push({ naar: '', til: [d.faser[0].id] }); fokus = `[data-alle] [data-vej="${d.alle.length - 1}"] [data-felt="naar"]`; break;
      case 'fjernVej': veje.splice(nr, 1); break;
      case 'samtidig': {
        // En ny gren ved siden af den, der er der i forvejen. De bliver samlet igen, når den første gren går videre.
        fastlaas();
        const b = d.faser.find((x) => x.id === o!.til[0]);
        const n = nytNavn();
        const ny: Fase = { id: nytId(), navn: n, ud: '', videre: [] };
        d.faser.splice(b ? d.faser.indexOf(b) + 1 : d.faser.length, 0, ny);
        o!.til.push(ny.id);
        const ud = b?.videre[0];
        if (ud) (ud.med ??= []).push(ny.id); else ny.videre.push({ naar: '', til: [d.faser[0].id] });
        loesn();
        fokus = `[data-id="${ny.id}"] [data-felt="navn"]`;
        break;
      }
      case 'vent': {
        const fri = d.faser.find((x) => x !== f && !(o!.med ?? []).includes(x.id) && x !== d.faser[0]);
        if (fri) (o!.med ??= []).push(fri.id);
        break;
      }
      default: return;
    }
    byg(fokus);
  });
  /** Skriver '>' om til id'er, så faserne kan flyttes, og tilbage igen bagefter. */
  function fastlaas() { d.faser.forEach((f, i) => { for (const o of f.videre) o.til = o.til.map((t) => (t === '>' ? d.faser[i + 1]?.id ?? '' : t)).filter(Boolean); }); }
  function loesn() { d.faser.forEach((f, i) => { for (const o of f.videre) o.til = o.til.map((t) => (t === d.faser[i + 1]?.id ? '>' : t)); }); }
  function nytNavn() {
    let n = d.faser.length;
    while (d.faser.some((x) => x.navn === `${tx.fase} ${n}`)) n++;
    return `${tx.fase} ${n}`;
  }
  function nyFase(efter: number): string {
    const f = d.faser[efter];
    const ny: Fase = { id: nytId(), navn: nytNavn(), ud: '', videre: [] };
    fastlaas();
    // Den nye fase kommer ind på den første vej videre, så forløbet stadig hænger sammen
    const vej = f.videre[0];
    ny.videre = [{ naar: '', til: vej ? vej.til : [d.faser[0].id] }];
    if (ny.videre[0].til.includes(ny.id) || !ny.videre[0].til.length) ny.videre[0].til = [d.faser[0].id];
    if (vej) vej.til = [ny.id]; else f.videre.push({ naar: '', til: [ny.id] });
    d.faser.splice(efter + 1, 0, ny);
    loesn();
    return `[data-id="${ny.id}"] [data-felt="navn"]`;
  }

  // ------------------------------------------------------------------ tegning, fejl og program
  let netEl: { svg: SVGSVGElement; e: HTMLElement[] }[] = [];
  function opdater() {
    l = laesDiagram(d);
    fejl = l.fejl.length ? l.fejl : tjek(l, d.sikker);
    const t = tegnFasediagram(l, { en });
    tegning.innerHTML = t.svg;
    svg.setAttribute('viewBox', t.viewBox);
    svg.style.width = `${t.bredde}px`;
    visFejl();
    const gammel = s, gamleVar = p?.variabler ?? [];
    p = l.fejl.length ? null : tilLadder(l, { en, sikker: d.sikker });
    if (p) {
      s = startTilstand(p);
      // Kontakterne står, som man satte dem, selv om programmet er bygget om
      for (const v of p.variabler) {
        const g = gamleVar.find((x) => x.navn === v.navn && x.slags === v.slags);
        if (gammel && g && v.slags === 'ind') s.bit[v.navn] = (gammel.bit[v.navn] !== !!g.nc) !== !!v.nc;
        if (v.slags === 'analog') s.tal[v.navn] = gammel && g ? gammel.tal[v.navn] : graenser(v.navn).start;
      }
    } else { s = null; koerer = false; }
    kobling = d.tank ? kobl(l, d.anlaeg) : {};
    bygSignaler();
    bygTank();
    bygLadder();
    bygIo();
    forfra();
    gem();
  }
  function visFejl() {
    for (const el of rod.querySelectorAll<HTMLElement>('[data-besked]')) {
      const [ejer, nr] = el.dataset.besked!.split(' ');
      const her = fejl.filter((f) => f.fase === ejer && (nr === undefined ? !(f.felt === 'naar' || f.felt === 'til') || f.nr === undefined : f.nr === Number(nr) && (f.felt === 'naar' || f.felt === 'til')));
      el.innerHTML = her.map((f) => `<span class="fd-${f.art}">${esc(en ? f.en : f.da)}</span>`).join('');
      const felt = el.parentElement!;
      for (const x of felt.querySelectorAll<HTMLElement>(':scope > label > [data-felt], :scope > .fd-hoved > [data-felt]')) x.setAttribute('aria-invalid', String(her.some((f) => f.art === 'fejl' && f.felt === x.dataset.felt)));
    }
    const n = (a: string) => fejl.filter((f) => f.art === a).length;
    const st = q('[data-status]');
    st.className = `fd-status ${n('fejl') ? 'fd-daarlig' : n('advarsel') ? 'fd-pas' : 'fd-god'}`;
    st.textContent = n('fejl') ? (n('fejl') === 1 ? tx.enFejl : tx.fejl.replace('#', String(n('fejl')))) : n('advarsel') ? (n('advarsel') === 1 ? tx.enAdvarsel : tx.advarsler.replace('#', String(n('advarsel')))) : tx.ingenFejl;
  }
  // Klik på en fase eller en betingelse i tegningen, og stå i feltet
  tegning.addEventListener('click', (e) => {
    const g = (e.target as Element).closest<SVGGElement>('[data-fase], [data-ejer]');
    if (!g) return;
    const el = g.dataset.fase ? q(`[data-id="${g.dataset.fase}"] [data-felt="navn"]`) : q(`${g.dataset.ejer === '*' ? '[data-alle]' : `[data-id="${g.dataset.ejer}"]`} [data-vej="${g.dataset.nr}"] [data-felt="naar"]`);
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });

  // ------------------------------------------------------------------ simulering
  let koerer = false;
  let tid = 0;
  let rest = 0;
  let sidstBillede = 0;
  const puls = new Map<string, number>();
  const spor = new Map<string, [number, boolean][]>();
  let sprang = '';
  const paavirket = (n: string, nc?: boolean) => s!.bit[n] !== !!nc;
  /** En knap, man trykker på og slipper; andre indgange bliver stående. */
  const erKnap = (n: string) => /^(start|stop|kvit|ack|reset|nulstil|tryk|knap|push|button|luk$|close$|(aa|å)bn$|open$|op$|ned$|up$|down$)/i.test(n) || /(knap|button|tryk)$/i.test(n);
  function graenser(n: string) {
    const t = l.overgange.flatMap((o) => talI(o.naar, n));
    const maks = Math.max(100, ...t.map((x) => x * 1.25)), min = Math.min(0, ...t.map((x) => x * 1.25));
    return { min, maks: Math.ceil(maks / 10) * 10, start: Math.max(min, 0) };
  }
  function talI(u: Laest['overgange'][number]['naar'], n: string): number[] {
    if (u.k === 'ikke') return talI(u.a, n);
    if (u.k === 'og' || u.k === 'eller') return u.led.flatMap((x) => talI(x, n));
    return u.k === 'sml' && !u.mod && ident(u.navn) === n ? [u.tal] : [];
  }
  function forfra() {
    tid = 0; rest = 0; sprang = ''; puls.clear(); spor.clear();
    tank = nyTank();
    vis(true);
  }
  function etScan() {
    if (!p || !s) return;
    if (d.tank) foelere();
    const g = scan(p, s, SCAN);
    if (d.tank) koerTank(tank, taendt(), SCAN / 1000);
    tid += SCAN;
    if (g.sprunget.length) sprang = p.variabler.filter((v) => g.sprunget.includes(v.navn)).map((v) => `"${v.tekst}"`).join(', ');
    for (const v of p.variabler) if (v.type === 'BOOL' && (v.slags === 'ind' || v.slags === 'fase' || v.slags === 'ud')) {
      const nu = v.slags === 'ind' ? paavirket(v.navn, v.nc) : s.bit[v.navn];
      const r = spor.get(v.navn) ?? spor.set(v.navn, []).get(v.navn)!;
      if (!r.length || r[r.length - 1][1] !== nu) r.push([tid, nu]);
      while (r.length > 2 && r[1][0] < tid - 130000) r.shift();
    }
    for (const [n, slut] of puls) if (tid >= slut) { puls.delete(n); const v = p.variabler.find((x) => x.navn === n); if (v) s.bit[n] = !!v.nc; }
  }
  /** Tanken sætter følerne, før programmet kører, som på et rigtigt anlæg. */
  function foelere() {
    const nc = (n: string) => !!p!.variabler.find((v) => v.navn === n)?.nc;
    for (const f of ['ls_lav', 'ls_hoej'] as const) if (kobling[f]) s!.bit[kobling[f]] = vagt(tank, f) !== nc(kobling[f]);
    if (kobling.niveau) s!.tal[kobling.niveau] = Math.round(tank.niveau * 10) / 10;
    if (kobling.temp) s!.tal[kobling.temp] = Math.round(tank.temp * 10) / 10;
  }
  const taendt = () => Object.fromEntries(DELE.map((x) => [x, !!(kobling[x] && s?.bit[kobling[x]])])) as Record<Del, boolean>;
  function loekke(nu: number) {
    if (!koerer) return;
    const dt = Math.min(250, nu - sidstBillede);
    sidstBillede = nu;
    rest += dt * Number(q<HTMLSelectElement>('[data-fart]').value);
    let n = 0;
    while (rest >= SCAN && n++ < 400) { etScan(); rest -= SCAN; }
    if (n >= 400) rest = 0;
    vis();
    requestAnimationFrame(loekke);
  }
  function saetKoerer(x: boolean) {
    koerer = x && !!p;
    const k = q<HTMLButtonElement>('[data-koer]');
    k.textContent = koerer ? tx.pause : tx.koer;
    if (koerer) { sidstBillede = performance.now(); requestAnimationFrame(loekke); }
    vis(true);
  }
  q('[data-koer]').addEventListener('click', () => saetKoerer(!koerer));
  q('[data-trin]').addEventListener('click', () => { saetKoerer(false); etScan(); vis(true); });
  q('[data-forfra]').addEventListener('click', () => { const k = koerer; opdater(); saetKoerer(k); });

  let sidstVist = 0;
  const fmt = (n: number, dec: number) => n.toLocaleString(loc, { minimumFractionDigits: dec, maximumFractionDigits: dec });
  function vis(tving = false) {
    const nu = performance.now();
    if (!tving && nu - sidstVist < 60) return;
    sidstVist = nu;
    for (const k of rod.querySelectorAll<HTMLButtonElement>('[data-koer], [data-trin], [data-forfra], [data-hent], [data-kopier-st]')) k.disabled = !p;
    if (!p) q<HTMLButtonElement>('[data-koer]').textContent = tx.koer;
    q('[data-tid]').textContent = `${fmt(tid / 1000, 1)} s`;
    q('[data-besked-koer]').textContent = !p ? tx.retFoerst : sprang ? tx.sprang.replace('#', sprang) : tid === 0 ? tx.trykKoer : '';
    if (!p || !s) return;
    const st = s;
    let ny: SVGGElement | undefined;
    for (const g of tegning.querySelectorAll<SVGGElement>('[data-fase]')) {
      const paa = st.bit[l.faseIdent.get(g.dataset.fase!)!];
      if (paa && !g.classList.contains('fd-paa')) ny ??= g;
      g.classList.toggle('fd-paa', paa);
    }
    if (ny && tid > SCAN) foelg(ny);
    for (const n of p.netvaerk) if (n.k === 'logik' && n.kilde) tegning.querySelector(`[data-ejer="${n.kilde.ejer}"][data-nr="${n.kilde.nr}"]`)?.classList.toggle('fd-opfyldt', tid > 0 && regn(n.kilde.naar, st));
    for (const el of rod.querySelectorAll<HTMLElement>('[data-ind]')) el.setAttribute('aria-pressed', String(paavirket(el.dataset.ind!, el.dataset.nc === '1')));
    for (const el of rod.querySelectorAll<HTMLInputElement>('[data-analog]')) if (el.disabled) { el.value = String(st.tal[el.dataset.analog!]); el.nextElementSibling!.textContent = fmt(st.tal[el.dataset.analog!], 0); }
    visTank();
    for (const el of rod.querySelectorAll<HTMLElement>('[data-udgang]')) el.classList.toggle('fd-paa', st.bit[el.dataset.udgang!]);
    for (const el of rod.querySelectorAll<HTMLElement>('[data-maaler]')) {
      const n = p.netvaerk.find((x) => (x.k === 'timer' || x.k === 'taeller') && x.navn === el.dataset.maaler)!;
      if (n.k === 'timer') { q('b', el).textContent = `${fmt(st.et[n.navn] / 1000, 1)} / ${fmt(n.ms / 1000, n.ms % 1000 ? 1 : 0)} s`; el.style.setProperty('--fyldt', `${(100 * st.et[n.navn]) / n.ms}%`); }
      if (n.k === 'taeller') { q('b', el).textContent = String(st.tal[`${n.navn}.CV`]); el.style.setProperty('--fyldt', '0%'); }
    }
    p.netvaerk.forEach((n, i) => {
      const e = netEl[i];
      if (!e) return;
      stroem(n, st).forEach((x, j) => e.e[j]?.classList.toggle('ld-paa', x));
      const v = e.svg.querySelector('[data-v]');
      if (v && n.k === 'timer') v.textContent = iecTekst(Math.round(st.et[n.navn] / 100) * 100);
      if (v && n.k === 'taeller') v.textContent = String(st.tal[`${n.navn}.CV`]);
    });
    tidsdiagram();
  }

  /** Ruller tegningen, så den fase, der lige er begyndt, kan ses. Selve siden bliver, hvor den er. */
  function foelg(g: SVGGElement) {
    const rul = svg.parentElement!;
    const a = rul.getBoundingClientRect(), b = g.getBoundingClientRect();
    if (b.top >= a.top + 8 && b.bottom <= a.bottom - 60 && b.left >= a.left + 8 && b.right <= a.right - 8) return;
    rul.scrollTo({ top: rul.scrollTop + b.top - a.top - a.height / 3, left: rul.scrollLeft + b.left - a.left - 40, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  function bygSignaler() {
    const ind = q('[data-indgange]'), ud = q('[data-udgange]');
    ind.innerHTML = ud.innerHTML = '';
    if (!p || !s) return;
    const vist = (n: string) => [...l.symboler.values()].find((x) => x.ident === n)?.navn ?? n;
    ind.innerHTML = p.variabler.filter((v) => v.slags === 'ind' || v.slags === 'analog').map((v) => {
      // En føler, som tanken styrer, kan ses, men ikke trykkes på
      const auto = d.tank && FOELERE.some((x) => kobling[x] === v.navn) ? ` disabled title="${esc(tx.tankStyrer)}"` : '';
      if (v.slags === 'ind') return `<button type="button" class="fd-ind" data-ind="${v.navn}" data-nc="${v.nc ? 1 : 0}" aria-pressed="false"${auto}>${esc(vist(v.navn))}${v.nc ? '<small>NC</small>' : ''}</button>`;
      const g = graenser(v.navn);
      return `<label class="fd-maaling">${esc(vist(v.navn))} <input type="range" data-analog="${v.navn}" min="${g.min}" max="${g.maks}" step="${g.maks - g.min > 200 ? 5 : 1}" value="${s!.tal[v.navn]}"${auto}><output>${fmt(s!.tal[v.navn], 0)}</output></label>`;
    }).join('') || `<span class="meta">${tx.ingenInd}</span>`;
    ud.innerHTML = p.variabler.filter((v) => v.slags === 'ud').map((v) => `<span class="fd-udg" data-udgang="${v.navn}">${esc(vist(v.navn))}</span>`).join('') +
      p.netvaerk.filter((n) => n.k === 'timer' || n.k === 'taeller').map((n) => `<span class="fd-maaler" data-maaler="${(n as { navn: string }).navn}">${esc((n as { navn: string }).navn)} <b></b></span>`).join('') || `<span class="meta">${tx.ingenUd}</span>`;
  }
  q('[data-indgange]').addEventListener('click', (e) => {
    const k = (e.target as Element).closest<HTMLElement>('[data-ind]');
    if (!k || !s) return;
    const n = k.dataset.ind!, nc = k.dataset.nc === '1';
    if (erKnap(n)) {
      s.bit[n] = !nc;
      // Et tryk varer 0,3 s på uret, også når tiden går hurtigere
      puls.set(n, tid + 300 * Math.max(1, Number(q<HTMLSelectElement>('[data-fart]').value)));
    } else s.bit[n] = !s.bit[n];
    if (!koerer && tid === 0) saetKoerer(true);
    vis(true);
  });
  q('[data-indgange]').addEventListener('input', (e) => {
    const el = e.target as HTMLInputElement;
    if (!el.dataset.analog || !s) return;
    s.tal[el.dataset.analog] = Number(el.value);
    el.nextElementSibling!.textContent = fmt(Number(el.value), 0);
    vis(true);
  });

  // ------------------------------------------------------------------ tanken i 3D
  const ramme = q('[data-tank]');
  let henter = false;
  async function vaelgFane(ny: typeof fane) {
    fane = ny;
    for (const k of rod.querySelectorAll<HTMLElement>('[data-fane]')) k.setAttribute('aria-pressed', String(k.dataset.fane === fane));
    svg.parentElement!.hidden = fane !== 'diagram';
    ramme.hidden = q('[data-kobling]').hidden = fane !== 'tank';
    if (fane !== 'tank') return;
    if (!visning && !henter) {
      henter = true;
      q('[data-tank-info]').textContent = tx.henter;
      try {
        const { startTank } = await import('./tank3d.ts');
        visning = startTank(ramme);
        bygTank();
      } catch { q('[data-tank-info]').textContent = tx.ingen3d; }
      henter = false;
    }
    vis(true);
  }
  /** Navnene ved tankens dele og listerne, hvor man selv kan vælge. */
  function bygTank() {
    const punkter = [...DELE, ...FOELERE] as Punkt[];
    const navnFor = (id?: string) => [...l.symboler.values()].find((x) => x.ident === id)?.navn;
    visning?.navne(Object.fromEntries(punkter.map((x) => [x, { navn: navnFor(kobling[x]) ?? tx[`tk_${x}`], koblet: !!kobling[x] }])) as Record<Punkt, { navn: string; koblet: boolean }>);
    const liste = q('[data-kobling-liste]');
    if (!liste.contains(document.activeElement)) liste.innerHTML = punkter.map((x) => `<label><span>${tx[`tk_${x}`]}</span><select data-del="${x}"><option value="">${tx.intet}</option>${muligheder(l, x).map((y) => `<option value="${y.ident}"${kobling[x] === y.ident ? ' selected' : ''}>${esc(y.navn)}</option>`).join('')}</select></label>`).join('');
    q<HTMLInputElement>('[data-tank-styrer]').checked = !!d.tank;
    q('[data-tank-styrer-felt]').hidden = !d.tank && !visning;
  }
  function visTank() {
    if (!visning || !s || fane !== 'tank') return;
    const til = { ...taendt(), ls_lav: vagt(tank, 'ls_lav'), ls_hoej: vagt(tank, 'ls_hoej'), niveau: false, temp: false };
    visning.opdater(tank, til, koerer ? Number(q<HTMLSelectElement>('[data-fart]').value) : 0);
    const aktive = d.faser.filter((x) => s!.bit[l.faseIdent.get(x.id)!]).map((x) => x.navn).join(' + ');
    q('[data-tank-info]').innerHTML = `<b>${esc(aktive || d.faser[0].navn)}</b><span>${tx.tk_niveau} ${fmt(tank.niveau, 0)} %</span><span>${fmt(tank.temp, 0)} °C</span>`;
    const uden = !DELE.some((x) => kobling[x]);
    q('[data-tank-advarsel]').textContent = !d.tank ? tx.tankFra : uden ? tx.tankTom : advarsler(tank).map((x) => (en ? x.en : x.da)).join(' · ');
  }
  rod.addEventListener('click', (e) => {
    const k = (e.target as Element).closest<HTMLElement>('[data-fane]');
    if (!k) return;
    const ny = k.dataset.fane as typeof fane;
    if (ny === 'tank' && !d.tank) { husk(); d.tank = true; opdater(); }
    void vaelgFane(ny);
  });

  // ------------------------------------------------------------------ tidsdiagram
  const tidSvg = q<SVGSVGElement>('[data-tidsdiagram]');
  function tidsdiagram() {
    if (!p) { tidSvg.innerHTML = ''; return; }
    const b = Math.max(300, tidSvg.parentElement!.clientWidth), R = 24, venstre = Math.min(130, b * 0.32);
    const raekker = p.variabler.filter((v) => v.type === 'BOOL' && (v.slags === 'ind' || v.slags === 'fase' || v.slags === 'ud'));
    const grupper: [string, typeof raekker][] = [[tx.indgange, raekker.filter((v) => v.slags === 'ind')], [tx.faser, raekker.filter((v) => v.slags === 'fase')], [tx.udgange, raekker.filter((v) => v.slags === 'ud')]];
    const vindue = tid <= 30000 ? 30000 : tid <= 60000 ? 60000 : 120000;
    const t0 = Math.max(0, tid - vindue);
    const x = (t: number) => venstre + ((Math.max(t, t0) - t0) / vindue) * (b - venstre - 8);
    let y = 8;
    const ud: string[] = [];
    for (const [navn, rs] of grupper) {
      if (!rs.length) continue;
      ud.push(`<text class="fd-t-gruppe" x="0" y="${y + 11}">${navn}</text>`);
      y += 18;
      for (const v of rs) {
        const sp = spor.get(v.navn) ?? [];
        const bund = y + R - 6, top = y + 4;
        const navnet = v.slags === 'fase' ? v.tekst : [...l.symboler.values()].find((q2) => q2.ident === v.navn)?.navn ?? v.navn;
        ud.push(`<text x="${venstre - 8}" y="${bund - 2}" text-anchor="end">${esc(navnet.length > 18 ? `${navnet.slice(0, 17)}…` : navnet)}</text><line class="fd-t-nul" x1="${venstre}" y1="${bund}" x2="${b - 8}" y2="${bund}"/>`);
        let sti = `M${venstre} ${bund}`;
        let nu = false;
        for (const [t, til] of sp) { if (t < t0) { nu = til; sti = `M${venstre} ${til ? top : bund}`; continue; } if (til !== nu) sti += ` H${x(t).toFixed(1)} V${til ? top : bund}`; nu = til; }
        if (sp.length) ud.push(`<path class="fd-t-${v.slags}" d="${sti} H${x(tid).toFixed(1)}"/>`);
        y += R;
      }
      y += 6;
    }
    for (let t = 0; t <= vindue; t += vindue / 6) ud.push(`<text class="fd-t-akse" x="${x(t0 + t)}" y="${y + 10}" text-anchor="${t === 0 ? 'start' : t === vindue ? 'end' : 'middle'}">${fmt((t0 + t) / 1000, 0)} s</text>`);
    tidSvg.setAttribute('viewBox', `0 0 ${b} ${y + 16}`);
    tidSvg.setAttribute('height', String(y + 16));
    tidSvg.innerHTML = ud.join('');
  }
  let bredde = 0;
  new ResizeObserver(() => {
    const b = tidSvg.parentElement!.clientWidth;
    if (b === bredde) return;
    bredde = b;
    bygLadder();
    vis(true);
  }).observe(tidSvg.parentElement!);

  // ------------------------------------------------------------------ ladder, I/O-liste og ST
  function bygLadder() {
    const el = q('[data-ladder]');
    netEl = [];
    q('[data-st]').textContent = '';
    if (!p) { el.innerHTML = `<p class="meta">${tx.retFoerst}</p>`; return; }
    // Samme højre skinne til alle, hvis der er plads; ellers får hvert netværk sin egen bredde, så spolen kan ses
    const plads = el.clientWidth - 34, faelles = programBredde(p);
    el.innerHTML = p.netvaerk.map((n, i) => { const b = plads >= faelles ? faelles : Math.max(plads, netBredde(n)); const t = tegnNet(n, b); return `<div class="ld-net"><p><span>${i + 1}</span> ${esc(n.titel)}</p><svg viewBox="0 0 ${b} ${t.hoejde}" width="${b}" height="${t.hoejde}" role="img" aria-label="${esc(n.titel)}">${t.svg}</svg></div>`; }).join('');
    netEl = [...el.querySelectorAll<SVGSVGElement>('svg')].map((x) => ({ svg: x, e: [...x.querySelectorAll<HTMLElement>('[data-e]')] }));
    const st = tilST(p);
    q('[data-st]').textContent = `${st.erklaering}\n\n${st.program}`;
  }
  function bygIo() {
    const el = q('[data-io-liste]');
    const aktiv = document.activeElement as HTMLElement | null;
    if (aktiv?.closest('[data-io-liste]')) return;
    if (!p) { el.innerHTML = ''; return; }
    const r = p.variabler.filter((v) => v.slags === 'ind' || v.slags === 'analog' || v.slags === 'ud');
    el.innerHTML = `<table><thead><tr><th>${tx.ioNavn}</th><th>${tx.ioType}</th><th>${tx.ioKontakt}</th><th>${tx.ioAdresse}</th><th>${tx.ioTekst}</th></tr></thead><tbody>${r.map((v) => {
      const io = d.io?.[v.navn.toLowerCase()] ?? {};
      return `<tr data-sym="${v.navn}"><td><code>${v.navn}</code></td><td>${v.slags === 'ind' ? 'DI' : v.slags === 'analog' ? 'AI' : 'DO'}</td><td>${v.slags === 'ind' ? `<select data-io="nc" aria-label="${esc(tx.ioKontakt)} ${v.navn}"><option value="">NO</option><option value="1"${io.nc ? ' selected' : ''}>NC</option></select>` : '–'}</td>` +
        `<td><input data-io="adresse" value="${esc(io.adresse ?? '')}" placeholder="${v.slags === 'ind' ? '%IX0.0' : v.slags === 'analog' ? '%IW0' : '%QX0.0'}" aria-label="${esc(tx.ioAdresse)} ${v.navn}"></td><td><input data-io="tekst" value="${esc(io.tekst ?? '')}" aria-label="${esc(tx.ioTekst)} ${v.navn}"></td></tr>`;
    }).join('')}</tbody></table>`;
  }
  function ioAendret(el: HTMLSelectElement | HTMLInputElement) {
    const n = el.closest<HTMLElement>('[data-sym]')!.dataset.sym!.toLowerCase();
    husk();
    const io = ((d.io ??= {})[n] ??= {});
    const felt = el.dataset.io as 'nc' | 'adresse' | 'tekst';
    if (felt === 'nc') io.nc = !!el.value || undefined;
    else io[felt] = el.value.trim() || undefined;
    if (!io.nc && !io.adresse && !io.tekst) delete d.io[n];
    opdater();
  }

  // ------------------------------------------------------------------ hent og kopiér
  const sig = (navn: string, t: string) => { const el = q(`[data-sig="${navn}"]`); el.textContent = t; };
  const filnavn = () => ident(d.navn || 'Fasediagram');
  function hentFil(navn: string, indhold: string, type: string) {
    const url = URL.createObjectURL(new Blob([indhold], { type }));
    const a = Object.assign(document.createElement('a'), { href: url, download: navn });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
  q('[data-hent]').addEventListener('click', () => {
    if (!p) return;
    const nu = new Date();
    const tidspunkt = new Date(nu.getTime() - nu.getTimezoneOffset() * 60000).toISOString().slice(0, 19);
    hentFil(`${filnavn()}.xml`, tilXml(p, { form: q<HTMLSelectElement>('[data-form]').value as 'LD' | 'ST', tid: tidspunkt, projekt: d.navn }), 'application/xml');
    sig('fil', tx.hentet);
  });
  const kopier = async (tekst: string, navn: string, html?: string) => {
    try {
      if (html && typeof ClipboardItem !== 'undefined') await navigator.clipboard.write([new ClipboardItem({ 'text/plain': new Blob([tekst], { type: 'text/plain' }), 'text/html': new Blob([html], { type: 'text/html' }) })]);
      else await navigator.clipboard.writeText(tekst);
      sig(navn, tx.kopieret);
    } catch { sig(navn, tx.ikkeKopieret); }
  };
  q('[data-kopier-st]').addEventListener('click', () => { if (p) { const st = tilST(p); void kopier(`${st.erklaering}\n\n${st.program}`, 'st'); } });
  // Linket går altid til selve sitet, også fra appen og webappen, så man kan åbne det på en computer og hente filen
  q('[data-kopier-link]').addEventListener('click', () => void kopier(`${rod.dataset.adresse!.replace('/webapp/', '/')}#d=${tilLink(d)}`, 'link'));
  q('[data-kopier-io]').addEventListener('click', () => {
    if (!p) return;
    const r = [[tx.ioNavn, tx.ioType, tx.ioKontakt, tx.ioAdresse, tx.ioTekst], ...p.variabler.filter((v) => ['ind', 'analog', 'ud'].includes(v.slags)).map((v) => { const io = d.io?.[v.navn.toLowerCase()] ?? {}; return [v.navn, v.slags === 'ind' ? 'DI' : v.slags === 'analog' ? 'AI' : 'DO', v.slags === 'ind' ? (io.nc ? 'NC' : 'NO') : '', io.adresse ?? '', io.tekst ?? '']; })];
    void kopier(r.map((x) => x.join('\t')).join('\n'), 'io', `<table>${r.map((x, i) => `<tr>${x.map((y) => (i ? `<td>${esc(y)}</td>` : `<th>${esc(y)}</th>`)).join('')}</tr>`).join('')}</table>`);
  });
  q('[data-kopier-billede]').addEventListener('click', async () => {
    // Fremhævningen af den aktive fase hører til skærmen, ikke til rapporten
    const paa = [...tegning.querySelectorAll('.fd-paa, .fd-opfyldt')].map((x) => [x, x.getAttribute('class')!] as const);
    for (const [x] of paa) x.classList.remove('fd-paa', 'fd-opfyldt');
    try {
      const png = svgTilPng(svg, tegning, null, 2400);
      for (const [x, c] of paa) x.setAttribute('class', c);
      sig('billede', (await kopierBillede(png, `${filnavn()}.png`)) === 'kopieret' ? tx.billedeKopieret : tx.billedeHentet);
    } catch { for (const [x, c] of paa) x.setAttribute('class', c); sig('billede', tx.ikkeKopieret); }
  });
  q('[data-fortryd]').addEventListener('click', () => {
    const x = historik.pop();
    if (!x) return;
    d = JSON.parse(x);
    skrevet = 0;
    byg();
  });
  const knapper = [...rod.querySelectorAll<HTMLButtonElement>('[data-eksempel]')];
  knapper.forEach((k, i) => k.addEventListener('click', () => { husk(); d = klon(eks[i].d); s = null; saetKoerer(false); byg(); void vaelgFane(d.tank ? 'tank' : 'diagram'); }));
  q('[data-tomt-knap]').addEventListener('click', () => { husk(); d = klon(tom); s = null; saetKoerer(false); void vaelgFane('diagram'); byg('[data-kort] [data-id="f2"] [data-felt="navn"]'); });

  d = hent() ?? klon(eks[0].d);
  byg();
  void vaelgFane(d.tank ? 'tank' : 'diagram');
}

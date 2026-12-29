// Det, der sker på siden PID-simulator: tre faner om den samme proces og regulator. Teksterne kommer fra
// src/views/PidSimulator.astro, regningen fra motor.ts og regler.ts, og kurverne fra tegn.ts.
import { kopierBillede, svgTilPng } from '../svgbillede.ts';
import { kritisk, lukket, ProcesSim, RegulatorSim, roTid, skridt, trinsvar, type Kurve, type Proces, type Regulator, type Type } from './motor.ts';
import type { Eksempel } from './processer.ts';
import { aflaes, regel, svingning, vurder, type Aflaesning, type Tal } from './regler.ts';
import { tegnKurver, type Felter, type Maerke } from './tegn.ts';

type Fane = 'trin' | 'indstil' | 'koer';
interface Valgt { id: Eksempel['id']; p: Proces; r: Regulator; du: number; dSp: number; d: number; lambda: number; Kk: number | null; Tk: number | null; fane: Fane }
const LAGER = 'pid-simulator';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const mellem = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
/** To betydende cifre, som man ville skrive det ind i en regulator. */
const rund = (x: number, c = 2) => (x === 0 || !Number.isFinite(x) ? x : Number(x.toPrecision(c)));

export function startSide(rod: HTMLElement) {
  const tx: Record<string, string> = JSON.parse(rod.dataset.tekster!);
  const eks: Eksempel[] = JSON.parse(rod.dataset.eksempler!);
  const loc = rod.dataset.locale!;
  const q = <E extends Element = HTMLElement>(s: string, i: ParentNode = rod) => i.querySelector<E>(s)!;
  const alle = <E extends Element = HTMLElement>(s: string) => [...rod.querySelectorAll<E>(s)];
  const fmt = (n: number, dec: number) => (Math.abs(n) < 0.5 * 10 ** -dec ? 0 : n).toLocaleString(loc, { maximumFractionDigits: dec });
  /** Så mange decimaler, at der er tre betydende cifre. */
  const pænt = (n: number) => fmt(n, n === 0 ? 0 : mellem(2 - Math.floor(Math.log10(Math.abs(n))), 0, 5));
  const tal = (s: string) => { const t = s.trim().replace(/\s/g, '').replace('−', '-').replace(',', '.'); return /^-?(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : NaN; };
  const svg = q<SVGSVGElement>('[data-kurve]'), tegning = q<SVGGElement>('[data-tegning]'), ramme = svg.parentElement!;

  let v: Valgt;
  let a: Aflaesning;
  let foer: { k: Kurve } | null = null;
  let vist: { k: Kurve; f: Felter; t0: number; t1: number } | null = null;
  let visAflaest = false;

  const eksempel = () => eks.find((e) => e.id === v.id)!;
  const enhed = (y: number) => { const e = eksempel(); return e.omraade[0] + (y / 100) * (e.omraade[1] - e.omraade[0]); };
  const enhedDec = () => { const e = eksempel(), s = e.omraade[1] - e.omraade[0]; return s >= 50 ? 1 : 2; };
  const medEnhed = (y: number) => `${fmt(enhed(y), enhedDec())} ${eksempel().enhed}`;
  /** En rolig regulator at begynde med, ud fra processens tal. */
  function roligRegulator(p: Proces, type: Type = 'PI'): Regulator {
    const K = Math.abs(p.K);
    return { type, Kp: rund(p.integrerende ? 0.35 / (K * (p.L + p.T2)) : 0.6 / K), Ti: rund(p.integrerende ? 10 * (p.L + p.T2) : p.T + p.T2), Td: rund((p.L + p.T2) / 2), direkte: p.K < 0, antiwindup: true, hysterese: 2 };
  }
  function nyProces(id: Eksempel['id'], fane: Fane): Valgt {
    const p = { ...eks.find((e) => e.id === id)!.p };
    return { id, p, r: roligRegulator(p), du: 10, dSp: 10, d: -10, lambda: rund(p.integrerende ? 5 * p.L : p.T), Kk: null, Tk: null, fane };
  }

  // ------------------------------------------------------------------ gem og link. Et link kan komme fra hvem som helst.
  function rens(x: unknown): Valgt | null {
    if (!x || typeof x !== 'object') return null;
    const y = x as Record<string, Record<string, unknown> & unknown>;
    const id = eks.find((e) => e.id === (y.id as unknown))?.id;
    if (!id) return null;
    const ud = nyProces(id, (['trin', 'indstil', 'koer'] as const).find((f) => f === (y.fane as unknown)) ?? 'trin');
    const t = (o: unknown, n: string, lav: number, hoej: number, ellers: number) => { const z = o && typeof o === 'object' ? (o as Record<string, unknown>)[n] : undefined; return typeof z === 'number' && Number.isFinite(z) ? mellem(z, lav, hoej) : ellers; };
    const P = y.p as Record<string, unknown> | undefined, R = y.r as Record<string, unknown> | undefined;
    if (P) {
      const K = t(P, 'K', -100, 100, ud.p.K);
      ud.p = { ...ud.p, K: K === 0 ? ud.p.K : K, T: t(P, 'T', 0.1, 1e5, ud.p.T), T2: t(P, 'T2', 0, 1e5, ud.p.T2), L: t(P, 'L', 0, 1e5, ud.p.L), stoej: t(P, 'stoej', 0, 10, ud.p.stoej), integrerende: typeof P.integrerende === 'boolean' ? P.integrerende : ud.p.integrerende };
    }
    if (R) ud.r = { type: (['P', 'PI', 'PID', 'onoff'] as const).find((z) => z === R.type) ?? 'PI', Kp: t(R, 'Kp', 1e-4, 1e4, ud.r.Kp), Ti: t(R, 'Ti', 1e-2, 1e6, ud.r.Ti), Td: t(R, 'Td', 0, 1e5, ud.r.Td), direkte: R.direkte === true, antiwindup: R.antiwindup !== false, hysterese: t(R, 'hysterese', 0.1, 50, 2) };
    ud.du = t(y, 'du', -50, 50, 10) || 10;
    ud.dSp = t(y, 'dSp', -50, 50, 10);
    ud.d = t(y, 'd', -50, 50, -10);
    ud.lambda = t(y, 'lambda', 1e-2, 1e6, ud.lambda);
    return ud;
  }
  const gem = () => { try { localStorage.setItem(LAGER, JSON.stringify(v)); } catch { /* privat vindue */ } };
  function hent(): Valgt | null {
    try {
      const m = location.hash.match(/^#d=([\w-]+)$/);
      if (m) {
        history.replaceState(null, '', location.pathname + location.search);
        const x = rens(JSON.parse(atob(m[1].replace(/-/g, '+').replace(/_/g, '/'))));
        if (x) return x;
      }
    } catch { /* et ødelagt link: vis det almindelige */ }
    try { return rens(JSON.parse(localStorage.getItem(LAGER) ?? 'null')); } catch { return null; }
  }

  // ------------------------------------------------------------------ felterne
  /** Skyderne er logaritmiske, så der er lige god plads til små og store tal. */
  function graenser(n: 'Kp' | 'Ti' | 'Td'): [number, number] {
    const kr = kritisk(v.p), K = Math.abs(v.p.K), t = v.p.L + v.p.T2 + (v.p.integrerende ? 0 : v.p.T);
    if (n === 'Kp') { const top = kr ? 2 * kr.Kk : 50 / K; return [top / 200, top]; }
    return n === 'Ti' ? [t / 50, t * 10] : [t / 500, t];
  }
  const tilSkyder = (x: number, [lav, hoej]: [number, number]) => (1000 * Math.log(mellem(x, lav, hoej) / lav)) / Math.log(hoej / lav);
  const fraSkyder = (s: number, [lav, hoej]: [number, number]) => lav * (hoej / lav) ** (s / 1000);
  const skriv = (el: HTMLInputElement, s: string) => { if (document.activeElement !== el) { el.value = s; el.removeAttribute('aria-invalid'); } };
  const kunTal = (x: number | null) => (x === null ? '' : String(rund(x, 4)).replace('.', loc === 'da-DK' ? ',' : '.'));

  function visFelter() {
    for (const k of alle<HTMLButtonElement>('[data-proces]')) k.setAttribute('aria-pressed', String(k.dataset.proces === v.id));
    for (const k of alle<HTMLButtonElement>('[data-fane]')) { const paa = k.dataset.fane === v.fane; k.setAttribute('aria-selected', String(paa)); k.tabIndex = paa ? 0 : -1; if (paa) q('#ps-indhold').setAttribute('aria-labelledby', k.id); }
    for (const el of alle('[data-kun]')) el.hidden = !el.dataset.kun!.split(' ').includes(v.fane);
    for (const k of alle<HTMLButtonElement>('[data-type]')) k.setAttribute('aria-pressed', String(k.dataset.type === v.r.type));
    const vises: Record<string, boolean> = { Kp: v.r.type !== 'onoff', Ti: v.r.type === 'PI' || v.r.type === 'PID', Td: v.r.type === 'PID', hyst: v.r.type === 'onoff' };
    for (const el of alle('[data-par]')) el.hidden = !vises[el.dataset.par!];
    q('[data-aw-felt]').hidden = !vises.Ti;
    for (const el of alle('[data-ikke-int]')) el.hidden = v.p.integrerende;
    for (const el of alle('[data-k-navn], [data-k-enhed]')) el.textContent = v.p.integrerende ? el.dataset.int! : el.dataset.selv!;
    const t: Record<string, number | null> = { du: v.du, dSp: v.dSp, d: v.d, lambda: v.lambda, Kk: v.Kk, Tk: v.Tk, Kp: v.r.Kp, Ti: v.r.Ti, Td: v.r.Td, hyst: v.r.hysterese };
    for (const el of alle<HTMLInputElement>('[data-tal]')) skriv(el, kunTal(t[el.dataset.tal!]));
    for (const el of alle<HTMLInputElement>('[data-skyd]')) { const n = el.dataset.skyd as 'Kp' | 'Ti' | 'Td'; if (document.activeElement !== el) el.value = String(tilSkyder(v.r[n], graenser(n))); }
    q<HTMLSelectElement>('[data-virkning]').value = v.r.direkte ? 'direkte' : 'invers';
    q<HTMLInputElement>('[data-aw]').checked = v.r.antiwindup;
    for (const el of alle<HTMLInputElement>('[data-proces-tal]')) { const n = el.dataset.procesTal as keyof Proces; if (n === 'integrerende') el.checked = v.p.integrerende; else skriv(el, kunTal(v.p[n] as number)); }
  }

  // ------------------------------------------------------------------ regler
  const typeTilRegel = () => (v.r.type === 'onoff' ? 'PI' : v.r.type);
  function regelTal(id: string): Tal | null {
    const t = typeTilRegel();
    if (id === 'sving') return v.Kk && v.Tk ? svingning(t, v.Kk, v.Tk) : null;
    if (id === 'heil') return v.p.integrerende || t === 'P' ? null : { Kp: NaN, Ti: a.thalv, Td: t === 'PID' ? a.thalv / 4 : null };
    return regel(id as 'znTrin', t, a, v.lambda);
  }
  function visRegler() {
    q('[data-grundlag]').innerHTML = `${tx.grundlag} K = ${pænt(a.K)}${v.p.integrerende ? '' : `, T = ${pænt(a.T)} s`}, L = ${pænt(a.L)} s (${typeTilRegel()}).`;
    for (const r of alle('[data-regel]')) {
      const t = regelTal(r.dataset.regel!), c = r.children;
      const s = (x: number | null, e = '') => (x === null ? '–' : Number.isNaN(x) ? tx.selv : `${pænt(x)}${e}`);
      c[1].textContent = t ? s(t.Kp) : '–'; c[2].textContent = t ? s(t.Ti, ' s') : '–'; c[3].textContent = t ? s(t.Td, ' s') : '–';
      q<HTMLButtonElement>('button', r).disabled = !t;
    }
  }
  function visFormer() {
    const { r } = v, e = eksempel(), f = 100 / (e.omraade[1] - e.omraade[0]);
    const raekke = (n: string, s: string) => `<tr><td>${n}</td><td>${s}</td></tr>`;
    const harI = r.type === 'PI' || r.type === 'PID', harD = r.type === 'PID';
    q('.ps-former').hidden = r.type === 'onoff' || v.fane === 'trin';
    q('[data-former]').innerHTML =
      raekke(tx.almindelig, `Kp = ${pænt(r.Kp)}${harI ? ` · Ti (Tn) = ${pænt(r.Ti)} s` : ''}${harD ? ` · Td (Tv) = ${pænt(r.Td)} s` : ''}`) +
      raekke(tx.parallel, `Kp = ${pænt(r.Kp)}${harI ? ` · Ki = Kp/Ti = ${pænt(r.Kp / r.Ti)} 1/s` : ''}${harD ? ` · Kd = Kp·Td = ${pænt(r.Kp * r.Td)} s` : ''}`) +
      raekke(tx.baand, `Xp = 100/Kp = ${pænt(100 / r.Kp)} %`) +
      (e.enhed === '%' ? '' : raekke(`${tx.plc} ${esc(e.enhed)}`, `Kp = ${pænt(r.Kp * f)} %/${esc(e.enhed)}`));
  }

  // ------------------------------------------------------------------ kurver
  const kortHtml = (titel: string, vaerdi: string, under = '') => `<div><p class="vd-under">${titel}</p><p class="vd-tal">${vaerdi}</p>${under ? `<p class="vd-under">${under}</p>` : ''}</div>`;
  /** Et pænt tidsrum til aksen. */
  const paenTid = (t: number) => { const e = 10 ** Math.floor(Math.log10(t)); return ([1, 1.5, 2, 3, 4, 5, 6, 8, 10].map((x) => x * e).find((x) => x >= t) ?? 10 * e); };
  const ro = () => paenTid(Math.max(1, roTid(v.p)));
  function tegn(k: Kurve, t0: number, t1: number, o: { maerker?: Maerke[]; haendelser?: { t: number; tekst: string }[]; linjer?: { y: number; tekst: string }[]; foer?: Kurve } = {}) {
    const e = eksempel();
    const f = tegnKurver(k, { bredde: Math.max(300, ramme.clientWidth), t0, t1, enhed: e.enhed, omraade: e.omraade, loc, bidrag: v.fane !== 'trin' && v.r.type !== 'onoff' && q<HTMLInputElement>('[data-bidrag]').checked, tekst: { pv: e.maaler, sp: tx.sp, u: e.styrer, pid: tx.bidrag, foer: tx.foer }, ...o });
    tegning.innerHTML = f.svg;
    svg.setAttribute('viewBox', `0 0 ${Math.max(300, ramme.clientWidth)} ${f.hoejde}`);
    svg.setAttribute('height', String(f.hoejde));
    vist = { k, f, t0, t1 };
  }
  const trinTid = () => { const H = ro(), t = H * 0.1; return { H, t }; };
  function maalTrin() { const { H, t } = trinTid(); const ren = { ...v.p, stoej: 0 }; a = aflaes(ren, trinsvar(ren, v.du, H, t), v.du, t); }

  function visTrin() {
    const { H, t } = trinTid();
    const k = trinsvar(v.p, v.du, H, t);
    const m: Maerke[] = [], l: { y: number; tekst: string }[] = [];
    if (visAflaest && !v.p.integrerende) {
      m.push({ t: t + a.t28, y: v.p.y0 + 0.283 * a.dy, tekst: `28,3 %: ${pænt(a.t28)} s`.replace('28,3', fmt(28.3, 1)) }, { t: t + a.t63, y: v.p.y0 + 0.632 * a.dy, tekst: `63,2 %: ${pænt(a.t63)} s`.replace('63,2', fmt(63.2, 1)) });
      l.push({ y: v.p.y0 + a.dy, tekst: `${tx.slut} ${medEnhed(v.p.y0 + a.dy)}` });
    }
    if (visAflaest && v.p.integrerende) m.push({ t: t + a.L, y: v.p.y0, tekst: `L = ${pænt(a.L)} s` });
    tegn(k, 0, H, { maerker: m, linjer: l, haendelser: [{ t, tekst: `${v.du > 0 ? '+' : ''}${fmt(v.du, 1)} %` }] });
    q('[data-kort]').innerHTML = '';
    q('[data-dom]').textContent = '';
    const el = q('[data-aflaesning]');
    el.hidden = !visAflaest;
    const r = (n: number) => pænt(n);
    el.innerHTML = v.p.integrerende
      ? `<p>${tx.trinInt}</p><p>K = ${r(a.K * v.du)} %/s / ${r(v.du)} % = <b>${r(a.K)}</b></p><p>L = <b>${r(a.L)} s</b></p>`
      : `<p>${tx.trinLige}</p><p>K = Δy/Δu = ${r(a.dy)} % / ${r(v.du)} % = <b>${r(a.K)}</b></p><p>T = 1,5 · (${r(a.t63)} − ${r(a.t28)}) = <b>${r(a.T)} s</b></p><p>L = ${r(a.t63)} − ${r(a.T)} = <b>${r(a.L)} s</b></p>`.replace('1,5', fmt(1.5, 1));
    const knap = q('[data-vis-aflaesning]');
    knap.textContent = visAflaest ? tx.skjul : knap.dataset.tekst!;
    knap.setAttribute('aria-expanded', String(visAflaest));
  }

  function visIndstil() {
    const H = ro(), f = { varighed: 2.3 * H, tSp: 0.1 * H, dSp: v.dSp, tD: 1.25 * H, d: v.d };
    const k = lukket(v.p, v.r, f);
    // Vurderingen ser på processen uden støj, så tallene ikke hopper
    const w = vurder(v.p.stoej > 0 ? lukket({ ...v.p, stoej: 0 }, v.r, f) : k, f);
    tegn(k, 0, f.varighed, { foer: foer?.k, haendelser: v.d ? [{ t: f.tD, tekst: tx.forst }] : [] });
    const span = (eksempel().omraade[1] - eksempel().omraade[0]) / 100;
    const afv = (x: number) => `${fmt(x * span, enhedDec())} ${eksempel().enhed}`;
    const forkert = v.p.K < 0 !== v.r.direkte, onoff = v.r.type === 'onoff', ustabil = w.art === 'ustabil';
    q('[data-kort]').innerHTML = v.dSp && !onoff
      ? kortHtml(tx.oversving, forkert || ustabil ? '–' : `${fmt(w.oversving, 0)} %`) + kortHtml(tx.ro, w.indsvingning === null || forkert || ustabil ? '–' : `${pænt(w.indsvingning)} s`, w.indsvingning === null || forkert || ustabil ? tx.aldrig : tx.roUnder) +
        kortHtml(tx.blivende, forkert || ustabil || w.blivende === null ? '–' : afv(w.blivende), w.blivende === null && !forkert && !ustabil ? tx.ikkeIRo : '') + (v.d ? kortHtml(tx.stoerst, forkert || ustabil ? '–' : afv(w.stoerst), tx.stoerstUnder) : '')
      : '';
    const dom = q('[data-dom]');
    const art = forkert ? 'forkert' : onoff ? 'onoff' : w.art;
    dom.textContent = !v.dSp && !forkert && !onoff ? '' : art === 'blivende' ? tx.artBlivende : tx[art];
    dom.className = `ps-dom ${art === 'god' ? 'ps-god' : art === 'ustabil' || art === 'forkert' ? 'ps-daarlig' : 'ps-pas'}`;
    q('[data-husk]').textContent = foer ? q('[data-husk]').dataset.tekst2! : q('[data-husk]').dataset.tekst!;
  }

  // ------------------------------------------------------------------ kør selv
  let live: { p: ProcesSim; r: RegulatorSim; dt: number; t: number; k: Kurve; hver: number; n: number; rest: number; sp: number; u: number; auto: boolean; d: number; haendelser: { t: number; tekst: string }[] } | null = null;
  let koerer = false, sidst = 0, tegnet = 0;
  function nyLive() {
    const dt = skridt(v.p, v.r);
    live = { p: new ProcesSim(v.p, dt), r: new RegulatorSim(v.r, dt, v.p.u0), dt, t: 0, k: { t: [], pv: [], maalt: [], sp: [], u: [], P: [], I: [], D: [] }, hver: Math.max(1, Math.round((2 * ro()) / dt / 1000)), n: 0, rest: 0, sp: v.p.y0, u: v.p.u0, auto: true, d: 0, haendelser: [] };
    etSkridt();
    const sp = q<HTMLInputElement>('[data-sp]');
    sp.value = String(live.sp);
    visKoer(true);
  }
  function etSkridt() {
    const s = live!;
    const m = s.p.maal();
    const b = s.r.trin(s.sp, m, s.auto ? null : s.u);
    if (s.auto) s.u = b.u;
    if (s.n++ % s.hver === 0) {
      s.k.t.push(s.t); s.k.pv.push(s.p.y); s.k.maalt.push(m); s.k.sp.push(s.sp); s.k.u.push(b.u); s.k.P.push(b.P); s.k.I.push(b.I); s.k.D.push(b.D);
      if (s.k.t.length > 1600) for (const r of Object.values(s.k) as number[][]) r.splice(0, 200);
    }
    s.p.trin(b.u, s.d);
    s.t += s.dt;
  }
  function loekke(nu: number) {
    if (!koerer || !live) return;
    live.rest += (Math.min(200, nu - sidst) / 1000) * Number(q<HTMLSelectElement>('[data-fart]').value);
    sidst = nu;
    let n = 0;
    while (live.rest >= live.dt && n++ < 20000) { etSkridt(); live.rest -= live.dt; }
    if (n >= 20000) live.rest = 0;
    visKoer();
    requestAnimationFrame(loekke);
  }
  function saetKoerer(x: boolean) {
    koerer = x && v.fane === 'koer';
    q('[data-start]').textContent = koerer ? tx.pause : tx.start;
    if (koerer) { sidst = performance.now(); requestAnimationFrame(loekke); }
  }
  function visKoer(tving = false) {
    if (!live || v.fane !== 'koer') return;
    const nu = performance.now();
    if (!tving && nu - tegnet < 50) return;
    tegnet = nu;
    const W = 2 * ro(), t1 = Math.max(W, live.t);
    tegn(live.k, t1 - W, t1, { haendelser: live.haendelser });
    q('[data-vis-sp]').textContent = medEnhed(live.sp);
    q('[data-vis-u]').textContent = `${fmt(live.u, 1)} %`;
    const u = q<HTMLInputElement>('[data-u]');
    u.disabled = live.auto;
    if (live.auto) u.value = String(live.u);
    for (const k of alle('[data-tilstand]')) k.setAttribute('aria-pressed', String((k.dataset.tilstand === 'auto') === live.auto));
    q('[data-forst-knap]').setAttribute('aria-pressed', String(live.d !== 0));
    const y = live.p.y;
    q('[data-kort]').innerHTML = kortHtml(eksempel().maaler, medEnhed(y)) + kortHtml(tx.sp, medEnhed(live.sp)) + kortHtml(eksempel().styrer, `${fmt(live.u, 0)} %`) + kortHtml('t', `${fmt(live.t, 0)} s`);
    const forkert = v.p.K < 0 !== v.r.direkte && live.auto;
    q('[data-dom]').textContent = forkert ? tx.forkert : '';
    q('[data-dom]').className = 'ps-dom ps-daarlig';
  }

  /** Tegn alt igen. procesNy: processen er ændret, så live begynder forfra. */
  function opdater(procesNy = false) {
    maalTrin();
    visFelter();
    visRegler();
    visFormer();
    if (v.fane !== 'koer') saetKoerer(false);
    if (v.fane === 'trin') visTrin();
    if (v.fane === 'indstil') visIndstil();
    if (v.fane === 'koer') {
      if (!live || procesNy) nyLive();
      else { live.r.r = v.r; visKoer(true); }
    }
    q('[data-aflaes]').textContent = v.fane === 'koer' ? '' : tx.aflaes;
    gem();
  }

  // ------------------------------------------------------------------ hændelser
  const nulstilSvar = () => { q('[data-svar-besked]').innerHTML = ''; for (const el of alle<HTMLInputElement>('[data-svar]')) el.value = ''; visAflaest = false; };
  rod.addEventListener('click', (e) => {
    const k = (e.target as Element).closest<HTMLElement>('button');
    if (!k) return;
    const s = k.dataset;
    if (s.proces) { v = nyProces(s.proces as Eksempel['id'], v.fane); foer = null; live = null; nulstilSvar(); saetKoerer(false); opdater(true); }
    else if (s.fane) { v.fane = s.fane as Fane; opdater(); }
    else if (s.type) { v.r = { ...v.r, type: s.type as Type }; opdater(); }
    else if ('videre' in s) { v.fane = 'indstil'; opdater(); q('[data-fane="indstil"]').focus(); }
    else if (s.brug) {
      const t = regelTal(s.brug);
      if (!t) return;
      const type = typeTilRegel();
      v.r = { ...v.r, type, Kp: Number.isNaN(t.Kp) ? rund(0.3 / (Math.abs(a.K) || 1)) : rund(t.Kp, 3), Ti: t.Ti === null ? v.r.Ti : rund(t.Ti, 3), Td: t.Td === null ? v.r.Td : rund(t.Td, 3), direkte: v.p.K < 0 };
      opdater();
    } else if ('visAflaesning' in s) { visAflaest = !visAflaest; visTrin(); }
    else if ('tjek' in s) tjekSvar();
    else if ('visKk' in s) { const kr = kritisk(v.p); if (kr) { v.Kk = rund(kr.Kk, 3); v.Tk = rund(kr.Tk, 3); opdater(); } }
    else if ('husk' in s) { foer = foer || !vist ? null : { k: vist.k }; visIndstil(); }
    else if ('start' in s) { if (!live) nyLive(); saetKoerer(!koerer); }
    else if ('forfra' in s) { const x = koerer; nyLive(); saetKoerer(x); }
    else if (s.tilstand && live) { live.auto = s.tilstand === 'auto'; live.haendelser.push({ t: live.t, tekst: k.textContent! }); visKoer(true); }
    else if ('forstKnap' in s && live) { live.d = live.d ? 0 : v.d || -10; live.haendelser.push({ t: live.t, tekst: live.d ? tx.forstTil : tx.forstFra }); visKoer(true); }
    else if ('link' in s) void kopier();
    else if ('billede' in s) void billede();
  });
  // Piletaster skifter fane, som i andre faneblade
  q('.ps-faner').addEventListener('keydown', (e) => {
    const f: Fane[] = ['trin', 'indstil', 'koer'], i = f.indexOf(v.fane), d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    v.fane = f[(i + d + 3) % 3];
    opdater();
    q(`[data-fane="${v.fane}"]`).focus();
  });
  function tjekSvar() {
    const facit: Record<string, [string, number, number]> = { K: ['K', a.K, 0.1], T: ['T', a.T, 0.15], L: ['L', a.L, 0.2] };
    q('[data-svar-besked]').innerHTML = alle<HTMLInputElement>('[data-svar]').filter((el) => !el.closest<HTMLElement>('label')!.hidden).map((el) => {
      const [n, ret, tol] = facit[el.dataset.svar!], x = tal(el.value);
      const raad = Math.max(tol * Math.abs(ret), n === 'L' && !v.p.integrerende ? 0.04 * a.T : 0);
      const [art, t] = Number.isNaN(x) ? ['pas', tx.skriv] : Math.abs(x - ret) <= raad ? ['god', tx.passer] : ['daarlig', x > ret ? tx.forStor : tx.forLille];
      return `<span class="ps-${art}">${t.replace('#', n)}</span>`;
    }).join('');
  }
  const LOVLIG: Record<string, [number, number]> = { du: [-40, 40], dSp: [-40, 40], d: [-50, 50], lambda: [0.01, 1e6], Kk: [1e-4, 1e4], Tk: [0.01, 1e6], Kp: [1e-4, 1e4], Ti: [0.01, 1e6], Td: [0, 1e5], hyst: [0.1, 50], K: [-100, 100], T: [0.1, 1e5], T2: [0, 1e5], L: [0, 1e5], stoej: [0, 10] };
  rod.addEventListener('input', (e) => {
    const el = e.target as HTMLInputElement, s = el.dataset;
    if (s.skyd) { const n = s.skyd as 'Kp' | 'Ti' | 'Td'; v.r = { ...v.r, [n]: rund(fraSkyder(Number(el.value), graenser(n)), 3) }; opdater(); return; }
    if ('sp' in s && live) { live.sp = Number(el.value); visKoer(true); return; }
    if ('u' in s && live && !live.auto) { live.u = Number(el.value); visKoer(true); return; }
    const n = s.tal ?? (s.procesTal !== 'integrerende' ? s.procesTal : undefined);
    if (!n) return;
    const x = tal(el.value), [lav, hoej] = LOVLIG[n];
    const ok = x >= lav && x <= hoej && !((n === 'K' || n === 'du') && x === 0);
    el.setAttribute('aria-invalid', String(!ok));
    if (!ok) return;
    if (s.tal) {
      if (n === 'Kp' || n === 'Ti' || n === 'Td') v.r = { ...v.r, [n]: x };
      else if (n === 'hyst') v.r = { ...v.r, hysterese: x };
      else (v as unknown as Record<string, number>)[n] = x;
      opdater();
    } else { egen({ [n]: x }); }
  });
  rod.addEventListener('change', (e) => {
    const el = e.target as HTMLInputElement, s = el.dataset;
    if (s.procesTal === 'integrerende') egen(el.checked ? { integrerende: true, K: Math.sign(v.p.K) * 0.01, L: Math.max(1, Math.min(10, v.p.L)), T2: Math.min(5, v.p.T2) } : { integrerende: false, K: Math.sign(v.p.K) || 1 });
    else if ('virkning' in s) { v.r = { ...v.r, direkte: el.value === 'direkte' }; opdater(); }
    else if ('aw' in s) { v.r = { ...v.r, antiwindup: el.checked }; opdater(); }
    else if ('bidrag' in s) { if (v.fane === 'indstil') visIndstil(); else visKoer(true); }
    // Når man forlader et felt med noget forkert i, vises det tal, der regnes med
    else if (s.tal || (s.procesTal && el.type !== 'checkbox')) { el.blur(); visFelter(); }
  });
  /** Retter man processens tal, er det ikke længere eksemplet. Regulatoren bliver, som den er, så man ser forskellen. */
  function egen(x: Partial<Proces>) {
    const skiftArt = x.integrerende !== undefined;
    v.p = { ...v.p, ...x };
    v.id = 'egen';
    v.Kk = v.Tk = null;
    if (skiftArt) v.r = roligRegulator(v.p, v.r.type);
    foer = null;
    q('[data-svar-besked]').innerHTML = '';
    opdater(true);
  }

  // Aflæs kurven, hvor man peger
  svg.addEventListener('pointermove', (e) => {
    if (!vist || !vist.k.t.length) return;
    const b = svg.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * svg.viewBox.baseVal.width;
    const { f, k, t0, t1 } = vist;
    const t = t0 + ((mellem(x, f.x0, f.x1) - f.x0) / (f.x1 - f.x0)) * (t1 - t0);
    let i = k.t.findIndex((y) => y >= t);
    if (i < 0) i = k.t.length - 1;
    const m = tegning.querySelector('[data-markoer]')!, X = f.x0 + ((k.t[i] - t0) / (t1 - t0)) * (f.x1 - f.x0);
    m.setAttribute('x1', String(X)); m.setAttribute('x2', String(X));
    const fraTrin = v.fane === 'trin' ? k.t[i] - trinTid().t : k.t[i];
    q('[data-aflaes]').textContent = `t = ${pænt(fraTrin)} s · ${eksempel().maaler} ${medEnhed(k.maalt[i])}${Number.isFinite(k.sp[i]) ? ` · ${tx.sp} ${medEnhed(k.sp[i])}` : ` (${fmt(k.maalt[i] - v.p.y0, 1)} %)`} · ${eksempel().styrer} ${fmt(k.u[i], 1)} %`;
  });
  svg.addEventListener('pointerleave', () => { const m = tegning.querySelector('[data-markoer]'); m?.setAttribute('x1', '-10'); m?.setAttribute('x2', '-10'); });

  const sig = (t: string) => { q('[data-sig]').textContent = t; };
  async function kopier() {
    try {
      const s = btoa(JSON.stringify(v)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      await navigator.clipboard.writeText(`${rod.dataset.adresse!.replace('/webapp/', '/')}#d=${s}`);
      sig(tx.kopieret);
    } catch { sig(tx.ikkeKopieret); }
  }
  async function billede() {
    try { sig((await kopierBillede(svgTilPng(svg, tegning, null, 1800), 'pid.png')) === 'kopieret' ? tx.billedeKopieret : tx.billedeHentet); } catch { sig(tx.ikkeKopieret); }
  }

  v = hent() ?? nyProces('varme', 'trin');
  let bredde = 0;
  new ResizeObserver(() => { if (ramme.clientWidth === bredde) return; bredde = ramme.clientWidth; opdater(); }).observe(ramme);
}

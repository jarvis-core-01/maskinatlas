// Tegner ladderprogrammet som SVG, et netværk ad gangen, med samme symboler som i Automation Builder: -| |- og -|/|-
// for kontakter, -( )-, -(S)- og -(R)- for spoler og kasser for timere, tællere og flanker.
import { iecTekst, type Kontakt, type Netvaerk, type Program } from './ladder.ts';
import { regn, type Tilstand } from './simuler.ts';
import { tekstbredde } from './tegn.ts';

const H = 46, Y0 = 30, SPLIT = 14;
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const kb = (n: string) => Math.max(58, tekstbredde(n, 12) + 18);

function maal(k: Kontakt): { b: number; h: number } {
  if (k.k === 'kontakt') return { b: kb(k.navn), h: H };
  const m = k.led.map(maal);
  return k.k === 'og' ? { b: m.reduce((n, x) => n + x.b, 0), h: Math.max(...m.map((x) => x.h)) } : { b: Math.max(...m.map((x) => x.b)) + 2 * SPLIT, h: m.reduce((n, x) => n + x.h, 0) };
}

/** Bredden, netværket skal bruge, så alle kan få samme højre skinne. */
export function netBredde(n: Netvaerk): number {
  const ind = n.k === 'sml' || !n.ind ? 20 : maal(n.ind).b;
  if (n.k === 'logik') return 12 + ind + 30 + Math.max(...n.spoler.map((s) => kb(s.navn))) + 12;
  if (n.k === 'sml') return 12 + 150 + 120 + 40 + kb(n.ud) + 12;
  return 12 + ind + 20 + Math.max(120, tekstbredde(n.navn, 13) + 20) + 40 + (n.k === 'flanke' && n.spoler.length ? kb(n.spoler[0].navn) + 20 : 0);
}

/** SVG til ét netværk. Hver kontakt, spole og kasse får data-e, så siden kan vise, hvad der er til (se strøm()). */
export function tegnNet(n: Netvaerk, bredde: number): { svg: string; hoejde: number } {
  const ud: string[] = [];
  let e = 0;
  const l = (x1: number, y1: number, x2: number, y2: number) => { if (x1 !== x2 || y1 !== y2) ud.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`); };
  const tekst = (x: number, y: number, s: string, a = 'middle', c = '') => ud.push(`<text x="${x}" y="${y}" text-anchor="${a}"${c ? ` class="${c}"` : ''}>${esc(s)}</text>`);
  const tegn = (k: Kontakt, x: number, y: number, b: number) => {
    if (k.k === 'kontakt') {
      const m = x + b / 2;
      ud.push(`<g class="ld-k" data-e="${e++}">`);
      l(x, y, m - 6, y); l(m + 6, y, x + b, y);
      ud.push(`<path d="M${m - 6} ${y - 9} V${y + 9} M${m + 6} ${y - 9} V${y + 9}${k.neg ? ` M${m - 9} ${y + 10} L${m + 9} ${y - 10}` : ''}"/>`);
      tekst(m, y - 14, k.navn);
      ud.push('</g>');
      return;
    }
    if (k.k === 'og') {
      let xx = x;
      k.led.forEach((q, i) => { const w = i === k.led.length - 1 ? x + b - xx : maal(q).b; tegn(q, xx, y, w); xx += w; });
      return;
    }
    let yy = y;
    k.led.forEach((q, i) => {
      l(x, yy, x + SPLIT, yy);
      tegn(q, x + SPLIT, yy, b - 2 * SPLIT);
      l(x + b - SPLIT, yy, x + b, yy);
      if (i < k.led.length - 1) { l(x, yy, x, yy + maal(q).h); l(x + b, yy, x + b, yy + maal(q).h); }
      yy += maal(q).h;
    });
  };
  const venstre = 12, hoejre = bredde - 12;
  let h: number;
  if (n.k === 'logik') {
    const m = maal(n.ind), sb = Math.max(...n.spoler.map((s) => kb(s.navn)));
    h = Math.max(m.h, n.spoler.length * H) - H + 20;
    tegn(n.ind, venstre, Y0, m.b);
    const sx = hoejre - sb, xs = sx - 14;
    l(venstre + m.b, Y0, n.spoler.length > 1 ? xs : sx, Y0);
    n.spoler.forEach((s, i) => {
      const y = Y0 + i * H, cx = sx + sb / 2;
      if (n.spoler.length > 1) l(xs, y, sx, y);
      ud.push(`<g class="ld-k" data-e="${e++}">`);
      l(sx, y, cx - 10, y); l(cx + 10, y, hoejre, y);
      ud.push(`<path d="M${cx - 6} ${y - 10} A13 13 0 0 0 ${cx - 6} ${y + 10} M${cx + 6} ${y - 10} A13 13 0 0 1 ${cx + 6} ${y + 10}"/>`);
      if (s.slags !== 'ud') tekst(cx, y + 4, s.slags, 'middle', 'ld-sr');
      tekst(cx, y - 14, s.navn);
      ud.push('</g>');
    });
    if (n.spoler.length > 1) l(xs, Y0, xs, Y0 + (n.spoler.length - 1) * H);
  } else {
    const navn = n.k === 'sml' ? { '=': 'EQ', '<>': 'NE', '<': 'LT', '>': 'GT', '<=': 'LE', '>=': 'GE' }[n.op] : n.k === 'timer' ? 'TON' : n.k === 'taeller' ? 'CTU' : n.blok;
    const bb = n.k === 'sml' ? 70 : Math.max(120, tekstbredde(n.navn, 13) + 20);
    const ind = n.k === 'sml' ? 150 : n.ind ? Math.max(maal(n.ind).b, n.k === 'taeller' && n.nulstil ? tekstbredde(n.nulstil, 12) + 14 : 0, n.k === 'flanke' ? 0 : 100) + 14 : 40;
    const bx = venstre + ind, h1 = n.k === 'sml' || !n.ind ? 24 : maal(n.ind).h;
    const y2 = n.k === 'taeller' ? Y0 + h1 : Y0 + 24, y3 = n.k === 'taeller' ? y2 + 24 : y2;
    const bund = n.k === 'flanke' ? Y0 + 14 : y3 + 14;
    h = bund - Y0 + 12;
    if (n.k !== 'sml' && !n.ind) l(venstre, Y0, bx, Y0);
    else if (n.k !== 'sml' && n.ind) { const mb = maal(n.ind).b; tegn(n.ind, venstre, Y0, mb); l(venstre + mb, Y0, bx, Y0); }
    ud.push(`<g class="ld-k ld-blok" data-e="${e++}"><rect x="${bx}" y="${Y0 - 14}" width="${bb}" height="${bund - Y0 + 14}"/>`);
    tekst(bx + bb / 2, Y0 + 2, navn, 'middle', 'ld-type');
    if (n.k !== 'sml') tekst(bx + bb / 2, Y0 - 19, n.navn);
    ud.push('</g>');
    const ben = (y: number, s: string, v: string) => { tekst(bx + 6, y + 4, s, 'start', 'ld-ben'); if (v) { tekst(bx - 14, y + 4, v, 'end'); l(bx - 10, y, bx, y); } };
    if (n.k === 'timer') { ben(Y0, 'IN', ''); ben(y2, 'PT', iecTekst(n.ms)); }
    if (n.k === 'taeller') { ben(Y0, 'CU', ''); ben(y2, 'RESET', n.nulstil ?? 'FALSE'); ben(y3, 'PV', String(n.graense)); }
    if (n.k === 'flanke') ben(Y0, 'CLK', '');
    if (n.k === 'sml') { ben(Y0, '', n.a); ben(y2, '', n.b); }
    const spole = n.k === 'sml' ? { navn: n.ud, slags: 'ud' } : n.k === 'flanke' ? n.spoler[0] : undefined;
    if (spole) {
      const sb = kb(spole.navn), sx = hoejre - sb, cx = sx + sb / 2;
      l(bx + bb, Y0, sx, Y0);
      ud.push(`<g class="ld-k" data-e="${e++}">`);
      l(sx, Y0, cx - 10, Y0); l(cx + 10, Y0, hoejre, Y0);
      ud.push(`<path d="M${cx - 6} ${Y0 - 10} A13 13 0 0 0 ${cx - 6} ${Y0 + 10} M${cx + 6} ${Y0 - 10} A13 13 0 0 1 ${cx + 6} ${Y0 + 10}"/>`);
      if (spole.slags !== 'ud') tekst(cx, Y0 + 4, spole.slags, 'middle', 'ld-sr');
      tekst(cx, Y0 - 14, spole.navn);
      ud.push('</g>');
    }
    if (n.k !== 'sml') {
      tekst(bx + bb - 6, Y0 + 4, 'Q', 'end', 'ld-ben');
      if (n.k === 'timer') tekst(bx + bb - 6, y2 + 4, 'ET', 'end', 'ld-ben');
      if (n.k === 'taeller') tekst(bx + bb - 6, y2 + 4, 'CV', 'end', 'ld-ben');
      if (n.k !== 'flanke') ud.push(`<text class="ld-vaerdi" data-v="${esc(n.navn)}" x="${bx + bb + 8}" y="${y2 + 4}" text-anchor="start"></text>`);
    }
  }
  const hoejde = Y0 + h;
  return { svg: `<line class="ld-skinne" x1="${venstre}" y1="6" x2="${venstre}" y2="${hoejde - 6}"/><line class="ld-skinne" x1="${hoejre}" y1="6" x2="${hoejre}" y2="${hoejde - 6}"/>${ud.join('')}`, hoejde };
}

/** Hvad der er til i netværket, i samme rækkefølge som data-e i tegningen. */
export function stroem(n: Netvaerk, s: Tilstand): boolean[] {
  const ud: boolean[] = [];
  const gaa = (k: Kontakt) => { if (k.k === 'kontakt') ud.push(regn(k, s)); else k.led.forEach(gaa); };
  if (n.k !== 'sml' && n.ind) gaa(n.ind);
  // En almindelig spole viser udgangen; S og R virker kun, når der er strøm frem til dem
  if (n.k === 'logik') n.spoler.forEach((x) => ud.push(x.slags === 'ud' ? !!s.bit[x.navn] : regn(n.ind, s)));
  else if (n.k === 'sml') ud.push(!!s.bit[n.ud], !!s.bit[n.ud]);
  else ud.push(!!s.bit[`${n.navn}.Q`], ...(n.k === 'flanke' ? n.spoler.map(() => !!s.bit[`${n.navn}.Q`]) : []));
  return ud;
}
export const programBredde = (p: Program) => Math.max(560, ...p.netvaerk.map(netBredde));

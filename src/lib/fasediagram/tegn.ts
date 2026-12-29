// Tegner fasediagrammet som SVG. Man placerer ikke noget selv: faserne lægges i rækker efter, hvor langt de er fra
// starten, og grene i kolonner. En vej tilbage til hovedrækken tegnes op langs venstre side; andre spring skrives som
// "→ Fase", ligesom man gør i hånden, når stregen ellers ville krydse noget.
import { stykker, laes, type Stykke } from './betingelse.ts';
import type { Laest, LaestOvergang } from './model.ts';

export interface Tegning { svg: string; viewBox: string; bredde: number; hoejde: number }

const BOKS = 128, LAV = 38, LINJE = 18, STREG = 16, GAB = 34;
const KLIP = 30;
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Skøn over tekstens bredde ved 13 px; smalle tegn fylder mindre, så kolonnerne ikke bliver bredere end nødvendigt. */
export const tekstbredde = (s: string, px = 13) => [...s].reduce((n, c) => n + (/[iljtfrI.,:;'|()\[\]!/ ·]/.test(c) ? 0.33 : /[mwMWÆØ@%→]/.test(c) ? 0.86 : /[A-Z0-9_ÅÄÖ]/.test(c) ? 0.64 : 0.55), 0) * px;

/** Deler en lang betingelse på linjer ved · og +. */
function linjer(s: Stykke[]): Stykke[][] {
  const ud: Stykke[][] = [[]];
  let n = 0;
  for (const x of s) {
    if (n && n + x.tekst.length > KLIP && !/^[)\s]/.test(x.tekst)) { ud.push([]); n = 0; }
    ud[ud.length - 1].push(x);
    n += x.tekst.length;
  }
  return ud;
}
const tspans = (l: Stykke[]) => l.map((x) => (x.streg ? `<tspan text-decoration="overline">${esc(x.tekst)}</tspan>` : esc(x.tekst))).join('');

export function tegnFasediagram(l: Laest, valg: { en?: boolean } = {}): Tegning {
  const en = !!valg.en;
  const faser = l.d.faser;
  if (!faser.length) return { svg: '', viewBox: '0 0 300 80', bredde: 300, hoejde: 80 };
  const navn = (id: string) => faser.find((f) => f.id === id)!.navn;

  // En overgang, der ikke kan læses endnu, tegnes alligevel, så man kan se, hvor man er
  type O = { fra: string[]; til: string[]; ejer: string; nr: number; alle: boolean; tekst: Stykke[][]; fejl: boolean };
  const ov: O[] = [];
  const laest = new Map(l.overgange.map((o) => [`${o.ejer} ${o.nr}`, o]));
  const lav = (o: { naar: string; til: string[] }, ejer: string, nr: number, i: number) => {
    const x: LaestOvergang | undefined = laest.get(`${ejer} ${nr}`);
    const til = x?.til ?? [...new Set(o.til.map((t) => (t === '>' ? faser[i + 1]?.id : t)).filter((t) => faser.some((f) => f.id === t)))];
    let tekst: Stykke[][];
    try { tekst = linjer(stykker(laes(o.naar), en)); } catch { tekst = [[{ tekst: o.naar.trim() || '?' }]]; }
    ov.push({ fra: x?.fra ?? (ejer === '*' ? [] : [ejer]), til, ejer, nr, alle: ejer === '*', tekst, fejl: !x });
  };
  faser.forEach((f, i) => f.videre.forEach((o, nr) => lav(o, f.id, nr, i)));
  l.d.alle.forEach((o, nr) => lav(o, '*', nr, -1));
  // En samling, hvor en af faserne også har andre veje ud, tegnes fra sin ejer med den anden fase som betingelse
  for (const o of ov) if (o.fra.length > 1 && o.fra.some((f) => ov.some((x) => x !== o && x.fra.includes(f)))) {
    o.tekst = linjer([...o.fra.filter((f) => f !== o.ejer).flatMap((f) => [{ tekst: navn(f) }, { tekst: ' · ' }]), ...o.tekst.flat()]);
    o.fra = [o.ejer];
  }
  const udaf = (id: string) => ov.filter((o) => (id === '*' ? o.alle : !o.alle && o.fra[0] === id));

  // Frem eller tilbage? En vej til en fase, vi er på vej igennem, går tilbage.
  const tilbage = new Set<string>();
  const k = (o: O, t: string) => `${o.ejer} ${o.nr} ${t}`;
  const farve = new Map<string, 1 | 2>();
  // Det, der hører til hovedforløbet. Et sideforløb (fx efter nødstop) står ved siden af og springer dertil.
  let foerste = new Set<string>();
  const dyk = (id: string) => {
    farve.set(id, 1);
    for (const o of ov) if (id === '*' ? o.alle : o.fra.includes(id)) for (const t of o.til) {
      if (farve.get(t) === 1 || foerste.has(t)) tilbage.add(k(o, t));
      else if (!farve.has(t)) dyk(t);
    }
    farve.set(id, 2);
  };
  dyk(faser[0].id);
  foerste = new Set(farve.keys());
  if (l.d.alle.length) dyk('*');
  for (const f of faser) if (!farve.has(f.id)) { foerste = new Set(farve.keys()); dyk(f.id); }

  // Række: den længste vej frem til fasen
  const raekke = new Map<string, number>([...faser.map((f) => [f.id, 0] as [string, number]), ['*', 0]]);
  for (let igen = true, n = 0; igen && n <= faser.length + 1; n++) {
    igen = false;
    for (const o of ov) for (const t of o.til) {
      if (tilbage.has(k(o, t))) continue;
      const r = Math.max(...(o.alle ? [0] : o.fra.map((f) => raekke.get(f)!))) + 1;
      if (r > raekke.get(t)!) { raekke.set(t, r); igen = true; }
    }
  }
  const oRaekke = (o: O) => (o.alle ? 0 : Math.max(...o.fra.map((f) => raekke.get(f)!)));

  // Kolonner: den første gren bliver i sin kolonne, de næste får en ny til højre for det, der allerede står der
  const kol = new Map<string, number>();
  const oKol = new Map<O, number>();
  const optaget: { c: number; a: number; b: number }[] = [];
  const ledig = (min: number, a: number, b: number) => {
    let c = min;
    for (const s of optaget) if (s.a <= b && s.b >= a) c = Math.max(c, s.c + 1);
    return c;
  };
  /** Den nederste række, grenen når, før den løber sammen med noget, der er tegnet. */
  const bund = (start: string[], set = new Set<string>()): number => {
    let b = 0;
    for (const id of start) {
      b = Math.max(b, raekke.get(id)! - (kol.has(id) ? 1 : 0));
      if (kol.has(id) || set.has(id)) continue;
      set.add(id);
      for (const o of ov) if (o.fra.includes(id)) b = Math.max(b, bund(o.til.filter((t) => !tilbage.has(k(o, t))), set));
    }
    return b;
  };
  const placer = (id: string, c: number) => {
    kol.set(id, c);
    optaget.push({ c, a: raekke.get(id)!, b: raekke.get(id)! });
    gren(id, c);
  };
  const gren = (id: string, c: number) => {
    udaf(id).forEach((o, i) => {
      // En samling venter, til alle dens faser er placeret
      if (o.fra.length > 1 && !o.fra.every((f) => kol.has(f))) return;
      overgang(o, i, c);
    });
    for (const o of ov) if (o.fra.length > 1 && !oKol.has(o) && o.fra.includes(id) && o.fra.every((f) => kol.has(f))) overgang(o, 0, Math.min(...o.fra.map((f) => kol.get(f)!)));
  };
  const overgang = (o: O, i: number, c: number) => {
    if (oKol.has(o)) return;
    const r = oRaekke(o);
    const frem = o.til.filter((t) => !tilbage.has(k(o, t)));
    const c0 = i === 0 ? c : ledig(c + 1, r, Math.max(r, bund(frem)));
    oKol.set(o, c0);
    optaget.push({ c: c0, a: r, b: Math.max(r, ...frem.map((t) => raekke.get(t)! - 1)) });
    frem.forEach((t, j) => {
      if (kol.has(t)) return;
      placer(t, j === 0 ? c0 : ledig(c0 + 1, r + 1, Math.max(raekke.get(t)!, bund([t]))));
    });
  };
  placer(faser[0].id, 0);
  const nyRod = () => Math.max(-1, ...optaget.map((s) => s.c)) + 1;
  const alleKol = l.d.alle.length ? nyRod() : -1;
  if (l.d.alle.length) { optaget.push({ c: alleKol, a: 0, b: 0 }); kol.set('*', alleKol); gren('*', alleKol); }
  for (const f of faser) if (!kol.has(f.id)) placer(f.id, nyRod());
  for (const o of ov) if (!oKol.has(o)) oKol.set(o, kol.get(o.ejer) ?? 0);

  // Hvilke veje kan tegnes som streg, og hvilke skrives som et spring?
  const krydser = (o: O, t: string) => {
    const a = Math.min(oKol.get(o)!, kol.get(t)!), b = Math.max(oKol.get(o)!, kol.get(t)!), r = raekke.get(t)!;
    return optaget.some((s) => s.c > a && s.c < b && s.a < r && s.b >= r) || faser.some((f) => kol.get(f.id)! > a && kol.get(f.id)! < b && raekke.get(f.id) === r && ov.some((x) => x.til.includes(f.id) && !x.til.includes(t)));
  };
  /** En samtidig gren må ikke tegnes ned gennem en anden fase i samme kolonne. */
  const igennem = (o: O, t: string) => o.til.length > 1 && faser.some((f) => kol.get(f.id) === kol.get(t) && raekke.get(f.id)! > oRaekke(o) && raekke.get(f.id)! < raekke.get(t)!);
  const spring = (o: O, t: string) => igennem(o, t) || (tilbage.has(k(o, t)) ? !(oKol.get(o) === 0 && kol.get(t) === 0 && o.til.length === 1) : krydser(o, t));

  // Mål
  const handl = new Map(faser.map((f) => [f.id, f.ud.split(/[;\n]|,(?!\d)/).map((x) => x.trim()).filter(Boolean)]));
  const hoejde = (id: string) => (id === '*' ? 24 : Math.max(LAV, handl.get(id)!.length * LINJE + 12));
  const antalR = Math.max(...raekke.values()) + 1, antalK = Math.max(...kol.values(), ...oKol.values()) + 1;
  const kh = new Array(antalK).fill(BOKS / 2);
  for (const f of faser) kh[kol.get(f.id)!] = Math.max(kh[kol.get(f.id)!], BOKS / 2 + (handl.get(f.id)!.length ? 24 + Math.max(...handl.get(f.id)!.map((s) => tekstbredde(s))) : 0));
  for (const o of ov) {
    const c = oKol.get(o)!;
    kh[c] = Math.max(kh[c], 18 + Math.max(...o.tekst.map((x) => tekstbredde(x.map((y) => y.tekst).join('')))), ...o.til.filter((t) => spring(o, t)).map((t) => 14 + tekstbredde(`→ ${navn(t)}`)));
  }
  const loekker = ov.filter((o) => o.til.some((t) => tilbage.has(k(o, t)) && !spring(o, t)));
  const x: number[] = [];
  for (let c = 0; c < antalK; c++) x[c] = c ? x[c - 1] + kh[c - 1] + GAB + BOKS / 2 : BOKS / 2;
  const top: number[] = [], bot: number[] = [];
  let y = 0;
  for (let r = 0; r < antalR; r++) {
    top[r] = y;
    const h = Math.max(LAV, ...faser.filter((f) => raekke.get(f.id) === r).map((f) => hoejde(f.id)));
    bot[r] = y + h;
    const her = ov.filter((o) => oRaekke(o) === r);
    const tl = Math.max(1, ...her.map((o) => o.tekst.length)), sp = Math.max(0, ...her.map((o) => o.til.filter((t) => spring(o, t)).length));
    const samles = her.some((o) => o.fra.length > 1), deles = her.some((o) => o.til.length > 1);
    y = bot[r] + 34 + (samles ? 14 : 0) + tl * 9 + 26 + (deles ? 14 : 0) + sp * LINJE + 14;
  }

  const ud: string[] = [];
  const linje = (x1: number, y1: number, x2: number, y2: number, c = 'fd-s') => ud.push(`<line class="${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`);
  const pil = (px: number, py: number) => ud.push(`<path class="fd-pil" d="M${px - 5} ${py - 9} L${px} ${py} L${px + 5} ${py - 9} Z"/>`);
  const dobbelt = (a: number, b: number, yy: number) => { linje(a - 10, yy, b + 10, yy); linje(a - 10, yy + 4, b + 10, yy + 4); };

  // Stregerne under faserne først, så kasserne ligger øverst
  const barY = new Map<O, number>();
  for (const o of ov) barY.set(o, bot[oRaekke(o)] + 34 + (ov.some((q) => oRaekke(q) === oRaekke(o) && q.fra.length > 1) ? 14 : 0));
  for (const id of ['*', ...faser.map((f) => f.id)]) {
    const u = udaf(id).filter((o) => o.fra.length < 2);
    if (!u.length) continue;
    const cx = x[kol.get(id)!], b = id === '*' ? top[0] + 24 : top[raekke.get(id)!] + hoejde(id);
    const ys = bot[raekke.get(id)!] + STREG;
    if (u.length > 1) {
      linje(cx, b, cx, ys);
      linje(cx, ys, Math.max(...u.map((o) => x[oKol.get(o)!])), ys);
      for (const o of u) linje(x[oKol.get(o)!], ys, x[oKol.get(o)!], barY.get(o)!);
    } else {
      const ox = x[oKol.get(u[0])!];
      if (ox === cx) linje(cx, b, cx, barY.get(u[0])!);
      else { linje(cx, b, cx, ys); linje(cx, ys, ox, ys); linje(ox, ys, ox, barY.get(u[0])!); }
    }
  }
  for (const o of ov) if (o.fra.length > 1) {
    const xs = o.fra.map((f) => x[kol.get(f)!]);
    const ys = bot[oRaekke(o)] + STREG;
    for (const f of o.fra) linje(x[kol.get(f)!], top[raekke.get(f)!] + hoejde(f), x[kol.get(f)!], ys);
    dobbelt(Math.min(...xs), Math.max(...xs), ys);
    linje(x[oKol.get(o)!], ys + 4, x[oKol.get(o)!], barY.get(o)!);
  }
  let bane = 0;
  let venstre = 0;
  for (const o of ov) {
    const cx = x[oKol.get(o)!], by = barY.get(o)!;
    let yy = by + o.tekst.length * 9 + 12;
    const xs = o.til.map((t) => (spring(o, t) ? null : x[kol.get(t)!]));
    if (o.til.length > 1) {
      // Samtidige faser: en dobbelt streg, og så en streg ned til hver
      const spr = o.til.filter((t) => spring(o, t));
      const alleX = [cx, ...xs.filter((q): q is number => q !== null)];
      linje(cx, by, cx, yy);
      dobbelt(Math.min(...alleX), Math.max(...alleX) + (spr.length ? 24 : 0), yy);
      yy += 4;
      o.til.forEach((t, i) => { if (xs[i] !== null) { linje(xs[i]!, yy, xs[i]!, top[raekke.get(t)!]); } });
      spr.forEach((t, i) => ud.push(`<text class="fd-spring" x="${Math.max(...alleX) + 14}" y="${yy + 18 + i * LINJE}">→ ${esc(navn(t))}</text>`));
      continue;
    }
    const t = o.til[0];
    if (!t) { linje(cx, by, cx, by + 18); continue; }
    if (spring(o, t)) {
      linje(cx, by, cx, yy + 2);
      pil(cx, yy + 6);
      ud.push(`<text class="fd-spring" x="${cx + 10}" y="${yy + 6}">→ ${esc(navn(t))}</text>`);
    } else if (tilbage.has(k(o, t))) {
      const lx = -18 - 16 * bane++;
      venstre = Math.min(venstre, lx);
      const ty = top[raekke.get(t)!] - 14 - 5 * (loekker.filter((q) => q.til[0] === t).indexOf(o));
      ud.push(`<path class="fd-s" d="M${cx} ${by} V${yy + 4} H${lx} V${ty} H${x[kol.get(t)!]}"/>`);
      linje(x[kol.get(t)!], ty, x[kol.get(t)!], top[raekke.get(t)!]);
      pil(x[kol.get(t)!], top[raekke.get(t)!]);
    } else {
      const tx = x[kol.get(t)!], ty = top[raekke.get(t)!];
      if (tx === cx) linje(cx, by, cx, ty);
      else { linje(cx, by, cx, ty - 14); linje(cx, ty - 14, tx, ty - 14); linje(tx, ty - 14, tx, ty); }
    }
  }

  for (const o of ov) {
    const cx = x[oKol.get(o)!], by = barY.get(o)!;
    const w = 18 + Math.max(...o.tekst.map((q) => tekstbredde(q.map((z) => z.tekst).join('')))), h = o.tekst.length * LINJE;
    ud.push(`<g class="fd-overgang${o.fejl ? ' fd-fejl' : ''}" data-ejer="${esc(o.ejer)}" data-nr="${o.nr}"><rect class="fd-traef" x="${cx - 16}" y="${by - Math.max(14, h / 2 + 3)}" width="${w + 22}" height="${Math.max(28, h + 6)}"/>` +
      `<line class="fd-bar" x1="${cx - 11}" y1="${by}" x2="${cx + 11}" y2="${by}"/>` +
      o.tekst.map((s, i) => `<text x="${cx + 18}" y="${by + 4.5 + (i - (o.tekst.length - 1) / 2) * LINJE}">${tspans(s)}</text>`).join('') + '</g>');
  }
  if (l.d.alle.length) ud.push(`<text class="fd-alle" x="${x[alleKol]}" y="${top[0] + 17}" text-anchor="middle">${en ? 'From all phases' : 'Fra alle faser'}</text>`);
  for (const f of faser) {
    const cx = x[kol.get(f.id)!], ty = top[raekke.get(f.id)!], h = hoejde(f.id), hl = handl.get(f.id)!;
    const fejl = l.fejl.some((q) => q.fase === f.id && (q.felt === 'navn' || q.felt === 'ud'));
    const n = f.navn.trim() || '?';
    const px = Math.min(14, (BOKS - 12) / Math.max(1, tekstbredde(n, 1)));
    ud.push(`<g class="fd-fase${fejl ? ' fd-fejl' : ''}" data-fase="${esc(f.id)}"><rect class="fd-boks" x="${cx - BOKS / 2}" y="${ty}" width="${BOKS}" height="${h}" rx="3"/>` +
      `<text class="fd-navn" x="${cx}" y="${ty + h / 2 + 5}" text-anchor="middle"${px < 14 ? ` style="font-size:${px.toFixed(1)}px"` : ''}>${esc(n)}</text>` +
      (hl.length ? `<line class="fd-s" x1="${cx + BOKS / 2}" y1="${ty + h / 2}" x2="${cx + BOKS / 2 + 12}" y2="${ty + h / 2}"/><line class="fd-s" x1="${cx + BOKS / 2 + 12}" y1="${ty + 5}" x2="${cx + BOKS / 2 + 12}" y2="${ty + h - 5}"/>` : '') +
      hl.map((s, i) => `<text class="fd-ud" x="${cx + BOKS / 2 + 20}" y="${ty + h / 2 + 4.5 + (i - (hl.length - 1) / 2) * LINJE}">${esc(s)}</text>`).join('') + '</g>');
  }
  const m = 12;
  const minY = Math.min(0, ...loekker.map((o) => top[raekke.get(o.til[0])!] - 14 - 5 * loekker.filter((q) => q.til[0] === o.til[0]).length)) - m;
  const b = x[antalK - 1] + kh[antalK - 1] + m - (venstre - m), h = y - 20 - minY;
  return { svg: ud.join(''), viewBox: `${venstre - m} ${minY} ${Math.ceil(b)} ${Math.ceil(h)}`, bredde: Math.ceil(b), hoejde: Math.ceil(h) };
}

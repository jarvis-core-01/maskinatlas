// Finder typiske fejl i et fasediagram, før man går til PLC'en: faser, man aldrig kommer til eller fra, betingelser, der
// aldrig eller altid er opfyldt, faser, der bliver sprunget over, og timere og tællere, der ikke bliver nulstillet.
import { atomer, type Udtryk } from './betingelse.ts';
import { ident, slaaOp, type Fejl, type Laest, type LaestOvergang } from './model.ts';

const MAKS = 4096;
/** To målinger, der sammenlignes med hinanden: forskellen er mindre end, lig med eller større end nul. */
const par = (a: string, b: string) => `${ident(a)}|${ident(b)}`.toLowerCase();
const bytVej = (a: string, b: string) => ident(a).toLowerCase() > ident(b).toLowerCase();

/** Alle kombinationer af det, betingelserne afhænger af. null, hvis der er for mange til at prøve dem alle. */
function kombinationer(l: Laest, udtryk: Udtryk[]): Record<string, number>[] | null {
  const v = new Map<string, number[]>();
  for (const a of udtryk.flatMap(atomer)) {
    if (a.k === 'tid') { v.set(`tid${a.ms}`, [0, 1]); continue; }
    const s = slaaOp(l, a.navn);
    const n = s.ident.toLowerCase();
    if (a.k === 'flanke') { v.set(`${a.vej} ${n}`, [0, 1]); continue; }
    if (a.k === 'sml' && a.mod) { v.set(bytVej(a.navn, a.mod) ? par(a.mod, a.navn) : par(a.navn, a.mod), [-1, 0, 1]); continue; }
    if (a.k === 'sml' && (s.slags === 'analog' || s.slags === 'taeller')) {
      const d = s.slags === 'taeller' ? 1 : 0.5;
      v.set(n, [...new Set([...(v.get(n) ?? []), a.tal - d, a.tal, a.tal + d])].filter((x) => s.slags !== 'taeller' || x >= 0));
      continue;
    }
    v.set(n, [0, 1]);
  }
  let ud: Record<string, number>[] = [{}];
  for (const [n, vaerdier] of v) {
    if (ud.length * vaerdier.length > MAKS) return null;
    ud = ud.flatMap((x) => vaerdier.map((y) => ({ ...x, [n]: y })));
  }
  // En stigende flanke kræver, at signalet er til, og en faldende, at det er fra
  return ud.filter((x) => Object.entries(x).every(([n, y]) => !y || !(n.startsWith('op ') || n.startsWith('ned ')) || !(n.replace(/^(op|ned) /, '') in x) || x[n.replace(/^(op|ned) /, '')] === (n.startsWith('op ') ? 1 : 0)));
}
/** efter: lige efter skiftet, hvor en timer ikke er løbet endnu. 'naeste' er gennemløbet efter, hvor en flanke er væk. */
function sand(l: Laest, u: Udtryk, x: Record<string, number>, efter: false | 'samme' | 'naeste' = false): boolean {
  switch (u.k) {
    case 'ikke': return !sand(l, u.a, x, efter);
    case 'og': return u.led.every((a) => sand(l, a, x, efter));
    case 'eller': return u.led.some((a) => sand(l, a, x, efter));
    // Lige efter skiftet er tiden i den nye fase ikke gået endnu
    case 'tid': return !efter && !!x[`tid${u.ms}`];
    case 'flanke': return efter !== 'naeste' && !!x[`${u.vej} ${ident(u.navn).toLowerCase()}`];
    default: {
      const s = slaaOp(l, u.navn);
      const n = s.ident.toLowerCase();
      if (s.slags === 'timer') return !efter && !!x[n];
      if (u.k !== 'sml') return !!x[n];
      const a = u.mod ? (bytVej(u.navn, u.mod) ? -x[par(u.mod, u.navn)] : x[par(u.navn, u.mod)]) : x[n], b = u.mod ? 0 : u.tal;
      return { '=': a === b, '<>': a !== b, '<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b }[u.op];
    }
  }
}

export function tjek(l: Laest, sikker = false): Fejl[] {
  const ud: Fejl[] = [];
  const faser = l.d.faser;
  if (!faser.length) return ud;
  const navn = (id: string) => faser.find((f) => f.id === id)!.navn;
  const sted = (o: LaestOvergang, felt: Fejl['felt'] = 'naar') => ({ fase: o.ejer, felt, nr: o.nr });
  const alm = l.overgange.filter((o) => !o.alle);

  // Hvilke faser kan være aktive på samme tid? Prøv alle veje gennem diagrammet.
  const noegle = (m: Set<string>) => [...m].sort().join(' ');
  const set = new Map<string, Set<string>>();
  const koe: Set<string>[] = [new Set([faser[0].id])];
  const naaet = new Set<string>();
  const brugt = new Set<LaestOvergang>();
  const dobbelt = new Set<string>();
  let forMange = false;
  while (koe.length) {
    const m = koe.shift()!;
    if (set.has(noegle(m))) continue;
    if (set.size > 3000) { forMange = true; break; }
    set.set(noegle(m), m);
    m.forEach((f) => naaet.add(f));
    for (const o of l.overgange) {
      if (!o.fra.every((f) => m.has(f))) continue;
      brugt.add(o);
      const ny = o.alle ? new Set<string>() : new Set([...m].filter((f) => !o.fra.includes(f)));
      for (const t of o.til) { if (ny.has(t)) dobbelt.add(t); ny.add(t); }
      koe.push(ny);
    }
  }
  if (!forMange) {
    for (const f of faser) if (!naaet.has(f.id)) ud.push({ art: 'fejl', da: `Der er ingen vej til "${f.navn}"`, en: `There is no way to "${f.navn}"`, fase: f.id, felt: 'navn' });
    for (const o of alm) if (o.fra.length > 1 && !brugt.has(o) && o.fra.every((f) => naaet.has(f)))
      ud.push({ art: 'fejl', da: `${o.fra.map((f) => `"${navn(f)}"`).join(' og ')} er aldrig aktive samtidig, så den kommer aldrig videre`, en: `${o.fra.map((f) => `"${navn(f)}"`).join(' and ')} are never active together, so it never moves on`, ...sted(o) });
    // Fejlen breder sig, når den først er sket, så kun det sted, hvor flest grene ender, bliver nævnt
    const ind = (f: string) => alm.filter((o) => o.til.includes(f)).length;
    for (const f of [...dobbelt].sort((a, b) => ind(b) - ind(a)).slice(0, 1)) ud.push({ art: 'advarsel', da: `To samtidige grene går hver for sig til "${navn(f)}". Saml dem, så den ene venter på den anden`, en: `Two parallel branches go to "${navn(f)}" separately. Join them, so that one waits for the other`, fase: f, felt: 'navn' });
  }
  for (const f of faser) if (naaet.has(f.id) && !alm.some((o) => o.fra.includes(f.id)) && !l.fejl.some((x) => x.fase === f.id && (x.felt === 'til' || x.felt === 'naar')))
    ud.push({ art: 'advarsel', da: `Styringen kommer ikke videre fra "${f.navn}"`, en: `The sequence never leaves "${f.navn}"`, fase: f.id, felt: 'til' });

  // Betingelserne hver for sig
  for (const o of l.overgange) {
    const k = kombinationer(l, [o.naar]);
    if (!k) continue;
    if (!k.some((x) => sand(l, o.naar, x))) ud.push({ art: 'fejl', da: 'Betingelsen kan aldrig blive opfyldt', en: 'The condition can never be met', ...sted(o) });
    else if (k.every((x) => sand(l, o.naar, x))) ud.push({ art: 'advarsel', da: 'Betingelsen er altid opfyldt, så fasen slutter med det samme', en: 'The condition is always met, so the phase ends at once', ...sted(o) });
  }

  // Er betingelsen for at komme videre allerede opfyldt, når fasen begynder?
  for (const a of l.overgange) for (const b of alm) {
    if (!a.til.includes(b.ejer) || b.fra.length > 1) continue;
    const k = kombinationer(l, [a.naar, b.naar]);
    if (!k) continue;
    const ind = k.filter((x) => sand(l, a.naar, x));
    const slut = sikker ? 'naeste' : 'samme';
    if (!ind.length || !ind.every((x) => sand(l, b.naar, x, slut)) || k.every((x) => sand(l, b.naar, x, slut))) continue;
    const flanke = atomer(b.naar).some((x) => x.k === 'flanke');
    ud.push(sikker ? {
      art: 'advarsel',
      da: `"${navn(b.ejer)}" slutter med det samme: det, der starter den, er også nok til at slutte den. Brug fx ↑ foran signalet`,
      en: `"${navn(b.ejer)}" ends at once: what starts it is also enough to end it. Use e.g. ↑ before the signal`,
      ...sted(b),
    } : {
      art: 'advarsel',
      da: `"${navn(b.ejer)}" bliver sprunget over: det, der starter den, er også nok til at slutte den. ${flanke ? 'Slå "Regn betingelserne ud først" til' : 'Brug fx ↑ foran signalet, og slå "Regn betingelserne ud først" til'}`,
      en: `"${navn(b.ejer)}" is skipped: what starts it is also enough to end it. ${flanke ? 'Turn on "Work out the conditions first"' : 'Use e.g. ↑ before the signal, and turn on "Work out the conditions first"'}`,
      ...sted(b),
    });
  }

  // To veje ud af samme fase, der kan være opfyldt samtidig
  for (const f of faser) {
    const v = alm.filter((o) => o.ejer === f.id);
    for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) {
      const k = kombinationer(l, [v[i].naar, v[j].naar]);
      if (k?.some((x) => sand(l, v[i].naar, x) && sand(l, v[j].naar, x)))
        ud.push({ art: 'tip', da: `Er begge betingelser opfyldt på samme tid, går den til "${v[i].til.map(navn).join(' + ')}", fordi den står øverst`, en: `If both conditions are met at the same time, it goes to "${v[i].til.map(navn).join(' + ')}", because that one is first`, ...sted(v[j]) });
    }
  }

  // Går den i stå, når to tal er præcis ens? Sker let med > i den ene gren og < i den anden.
  for (const f of faser) {
    const v = alm.filter((o) => o.ejer === f.id);
    const k = v.length > 1 ? kombinationer(l, v.map((o) => o.naar)) : null;
    if (!k) continue;
    const nogen = (x: Record<string, number>) => v.some((o) => sand(l, o.naar, x));
    const sml = v.flatMap((o) => atomer(o.naar)).filter((a) => a.k === 'sml' && (a.mod || ['analog', 'taeller'].includes(slaaOp(l, a.navn).slags)));
    for (const a of sml) {
      if (a.k !== 'sml') continue;
      const n = a.mod ? (bytVej(a.navn, a.mod) ? par(a.mod, a.navn) : par(a.navn, a.mod)) : slaaOp(l, a.navn).ident.toLowerCase();
      const g = a.mod ? 0 : a.tal;
      const omkring = (x: Record<string, number>, vej: number) => k.some((y) => (y[n] - g) * vej > 0 && Object.keys(x).every((q) => q === n || y[q] === x[q]) && nogen(y));
      if (!k.some((x) => x[n] === g && !nogen(x) && omkring(x, 1) && omkring(x, -1))) continue;
      ud.push({ art: 'advarsel', da: `Er ${a.navn} præcis ${a.mod ? `lig med ${a.mod}` : String(a.tal).replace('.', ',')}, går "${f.navn}" i stå. Brug ≥ eller ≤ i den ene gren`, en: `If ${a.navn} is exactly ${a.mod ? `equal to ${a.mod}` : a.tal}, "${f.navn}" gets stuck. Use ≥ or ≤ in one of the branches`, ...sted(v[1]) });
      break;
    }
  }
  // En måling rammer sjældent et tal præcist
  for (const o of l.overgange) for (const a of atomer(o.naar)) if (a.k === 'sml' && a.op === '=' && (a.mod || slaaOp(l, a.navn).slags === 'analog') && slaaOp(l, a.navn).slags !== 'taeller')
    ud.push({ art: 'advarsel', da: `En måling rammer sjældent præcis ${a.mod ?? String(a.tal).replace('.', ',')}. Brug ≥ eller ≤ i stedet for =`, en: `A measured value rarely hits exactly ${a.mod ?? a.tal}. Use ≥ or ≤ instead of =`, ...sted(o) });
  // Venter den på en fase, der aldrig er aktiv samtidig?
  if (!forMange) for (const o of alm) {
    const i = atomer(o.naar).filter((a) => a.k !== 'tid' && slaaOp(l, a.navn).slags === 'fase');
    const k = i.length && brugt.has(o) ? kombinationer(l, [o.naar]) : null;
    if (!k || !k.some((x) => sand(l, o.naar, x))) continue;
    const idFor = (n: string) => [...l.faseIdent].find(([, s]) => s === slaaOp(l, n).ident)![0];
    const kan = [...set.values()].some((m) => o.fra.every((f) => m.has(f)) && k.some((x) => i.every((a) => a.k === 'tid' || a.k === 'flanke' || !!x[slaaOp(l, a.navn).ident.toLowerCase()] === m.has(idFor(a.navn))) && sand(l, o.naar, x)));
    if (!kan) ud.push({ art: 'fejl', da: 'Betingelsen venter på en fase, der aldrig er aktiv samtidig med den her', en: 'The condition waits for a phase that is never active together with this one', ...sted(o) });
  }
  // Nødstop hører ikke til i programmet
  for (const s of l.symboler.values()) if (s.slags === 'ind' && /n(oe|ø|o)dstop|emergency|e_?stop/i.test(s.ident)) {
    const o = l.overgange.find((x) => atomer(x.naar).some((y) => y.k !== 'tid' && slaaOp(l, y.navn) === s));
    if (o) ud.push({ art: 'advarsel', da: 'Et nødstop skal afbryde udgangene med et relæ uden om PLC\'en. Programmet må kun bruge signalet til at vide, at det er sket', en: 'An emergency stop must cut the outputs with a relay, not through the PLC. The program may only use the signal to know that it has happened', ...sted(o) });
  }

  // Timere og tællere
  const har = (id: string, k: string[], sym: string) => l.handlinger.get(id)!.some((h) => k.includes(h.k) && slaaOp(l, h.navn).ident === sym);
  for (const s of l.symboler.values()) {
    if (s.slags === 'timer') {
      const i = faser.filter((f) => har(f.id, ['timer', 'ud'], s.ident) || (![...l.handlinger.values()].some((h) => h.some((x) => slaaOp(l, x.navn) === s)) && alm.some((o) => o.ejer === f.id && atomer(o.naar).some((a) => a.k === 'timer' && slaaOp(l, a.navn) === s))));
      for (const a of i) for (const o of alm) if (o.fra.includes(a.id)) for (const t of o.til) if (i.some((f) => f.id === t))
        ud.push({ art: 'advarsel', da: `${s.navn} kører både i "${a.navn}" og "${navn(t)}" lige efter hinanden, så den bliver ikke nulstillet. Brug to timere`, en: `${s.navn} runs in both "${a.navn}" and "${navn(t)}" straight after each other, so it is not reset. Use two timers`, fase: t, felt: 'ud' });
      if (!l.overgange.some((o) => atomer(o.naar).some((a) => a.k !== 'tid' && slaaOp(l, a.navn) === s))) ud.push({ art: 'tip', da: `${s.navn} bliver startet, men ingen betingelse venter på den`, en: `${s.navn} is started, but no condition waits for it`, fase: i[0]?.id, felt: 'ud' });
    }
    if (s.slags === 'taeller') {
      const op = faser.filter((f) => har(f.id, ['taelOp'], s.ident));
      const nul = faser.filter((f) => har(f.id, ['nulstil', 'slukket'], s.ident));
      if (!op.length) ud.push({ art: 'fejl', da: `${s.navn} bliver aldrig talt op. Skriv ${s.navn} + 1 i en fase`, en: `${s.navn} is never counted up. Write ${s.navn} + 1 in a phase`, fase: nul[0]?.id, felt: 'ud' });
      else if (!nul.length) ud.push({ art: 'advarsel', da: `${s.navn} bliver aldrig nulstillet, så den er forkert, når sekvensen kører igen. Skriv ${s.navn} = 0 i fx "${faser[0].navn}"`, en: `${s.navn} is never reset, so it is wrong the next time the sequence runs. Write ${s.navn} = 0 in e.g. "${faser[0].navn}"`, fase: op[0].id, felt: 'ud' });
    }
  }
  for (const f of faser) for (const h of l.handlinger.get(f.id)!) if (h.k === 'slukket' && slaaOp(l, h.navn)?.slags !== 'taeller')
    ud.push({ art: 'tip', da: `Skriv kun det, der er tændt. ${h.navn} er slukket af sig selv i "${f.navn}"`, en: `Only write what is on. ${h.navn} is off by itself in "${f.navn}"`, fase: f.id, felt: 'ud' });

  // Navne, der ligner en slåfejl: ét bogstav til forskel, og det ene er kun brugt én gang
  const antal = new Map<string, number>();
  for (const n of [...l.overgange.flatMap((o) => atomer(o.naar)).filter((a) => a.k !== 'tid').map((a) => (a as { navn: string }).navn), ...[...l.handlinger.values()].flat().map((h) => h.navn)])
    antal.set(ident(n).toLowerCase(), (antal.get(ident(n).toLowerCase()) ?? 0) + 1);
  const n = [...l.symboler.values()].filter((s) => s.slags !== 'fase' && s.ident.length >= 4);
  for (const a of n) for (const b of n) if (a !== b && a.slags === 'ind' && antal.get(a.ident.toLowerCase()) === 1 && (antal.get(b.ident.toLowerCase()) ?? 0) >= 1 && a.ident.replace(/\d/g, '#') !== b.ident.replace(/\d/g, '#') && naesten(a.ident.toLowerCase(), b.ident.toLowerCase()) && (b.slags !== 'ind' || antal.get(b.ident.toLowerCase())! > 1)) {
    const o = l.overgange.find((x) => atomer(x.naar).some((y) => y.k !== 'tid' && slaaOp(l, y.navn) === a))!;
    ud.push({ art: 'tip', da: `Mente du ${b.navn}? ${a.navn} er kun brugt her`, en: `Did you mean ${b.navn}? ${a.navn} is only used here`, ...sted(o) });
  }
  return ud;
}

/** Ét bogstav til forskel (byttet, for meget eller for lidt) eller to nabobogstaver byttet om. */
function naesten(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  let x = a.length - 1, y = b.length - 1;
  while (x >= i && y >= i && a[x] === b[y]) { x--; y--; }
  return x - i <= 0 && y - i <= 0 ? true : x - i === 1 && y - i === 1 && a[i] === b[i + 1] && a[i + 1] === b[i];
}

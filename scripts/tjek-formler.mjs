// Kontrol af formlerne i src/data/studie/formler.json, før de udgives:
//  1. Ligningen kan læses, og alle symboler er forklaret og bruges.
//  2. Den kan regnes med eksempeltallene, og hver variabel kan findes baglæns og giver sit eksempeltal tilbage.
//  3. Enhederne går op. Regneren regner i SI, så en konstant med en skjult enhed (fx /367 for m³/h og kW)
//     ville give forkerte tal. Tjekket skifter enhedssystem (andre "meter", "kilogram", "sekunder" osv.) og ser,
//     om ligningen stadig passer. Det gør den kun, hvis den er dimensionsmæssigt korrekt.
//
//   node scripts/tjek-formler.mjs        (afslutter med kode 1 ved fejl)
import { readFile } from 'node:fs/promises';
import { FM, kompiler, regn, standardMaal, parseNum, toSI, fromSI } from '../src/lib/formel.ts';

const { formler } = JSON.parse(await readFile(new URL('../src/data/studie/formler.json', import.meta.url), 'utf8'));
const KONSTANTER = new Set(['pi', 'e']);
const FUNKTIONER = new Set(['sqrt', 'log', 'log10', 'ln', 'exp', 'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2', 'sinh', 'cosh', 'tanh', 'abs', 'min', 'max', 'pow', 'floor', 'ceil', 'round']);

// Basisdimensionerne for en enhed: [masse, længde, tid, strøm, temperatur, lys, stofmængde, vinkel, bit, kr, pers]
const dimensioner = (u) => (!u || u === '-' || u === '%' ? [] : FM.unit(1, u).dimensions);
// To andre "enhedssystemer". Vinkel og bit skaleres ikke (rad er dimensionsløs).
const SKALAER = [
  [1.7, 2.3, 3.1, 1.3, 1.9, 1.1, 2.9, 1, 1, 1.45, 1.55],
  [0.6, 0.45, 2.2, 0.8, 0.7, 1.4, 0.55, 1, 1, 0.65, 2.05],
];

const fejl = [], enhedsfejl = [], ikkeEntydig = [];
for (const f of formler) {
  const c = kompiler(f.eq);
  const brugt = [...new Set([...c.ls, ...c.rs])].filter((s) => f.v[s] || !(FUNKTIONER.has(s) || KONSTANTER.has(s))); // "e" kan være en variabel
  const mangler = brugt.filter((s) => !f.v[s]);
  if (mangler.length) { fejl.push(`${f.id}: symboler uden forklaring: ${mangler.join(', ')}`); continue; }
  const ubrugte = Object.keys(f.v).filter((s) => !brugt.includes(s));
  if (ubrugte.length) fejl.push(`${f.id}: variabler, der ikke indgår i ligningen: ${ubrugte.join(', ')}`);

  // Regn målet ud fra eksemplerne
  const maal = standardMaal(f);
  const ex = Object.fromEntries(Object.entries(f.v).map(([s, v]) => [s, v[2]]));
  const r = regn(f, maal, ex);
  if (!r.ok) { fejl.push(`${f.id}: kan ikke regnes (${maal})`); continue; }
  const vaerdi = {
    ...Object.fromEntries(Object.entries(ex).filter(([s]) => s !== maal).map(([s, v]) => [s, parseNum(v)])),
    [maal]: fromSI(r.x, f.v[maal][1] ?? ''),
  };

  // Hver anden variabel som ukendt skal give sit eksempeltal tilbage
  for (const s of Object.keys(f.v)) {
    if (s === maal || (f.c ?? []).includes(s)) continue;
    const ind = Object.fromEntries(Object.entries(vaerdi).filter(([k]) => k !== s));
    const rr = regn(f, s, ind);
    const forventet = toSI(vaerdi[s], f.v[s][1] ?? '');
    if (!rr.ok) { fejl.push(`${f.id}: ${s} kan ikke findes baglæns`); continue; }
    if (Math.abs(rr.x - forventet) <= 1e-6 * Math.max(1e-6, Math.abs(forventet))) continue;
    // En anden værdi er kun en fejl, hvis den ikke også opfylder ligningen (fx er rho ligegyldig, når p_o = 0)
    const frem = regn(f, maal, { ...ind, [s]: fromSI(rr.x, f.v[s][1] ?? '') });
    if (frem.ok && Math.abs(frem.x - r.x) <= 1e-6 * Math.max(1e-12, Math.abs(r.x))) {
      ikkeEntydig.push(`${f.id}: ${s} er ikke entydig med eksempeltallene (fandt ${rr.x}, eksemplet er ${forventet})`);
    } else fejl.push(`${f.id}: ${s} baglæns gav ${rr.x}, ventede ${forventet}`);
  }

  // Enhedstjek: passer ligningen også i et andet enhedssystem?
  const si = Object.fromEntries(Object.entries(vaerdi).map(([s, v]) => [s, toSI(v, f.v[s][1] ?? '')]));
  const rest = (scope) => {
    const l = c.l.evaluate(scope), h = c.r.evaluate(scope);
    return Math.abs(l - h) / Math.max(1e-300, Math.abs(l), Math.abs(h));
  };
  const grund = rest(si);
  if (!(grund < 1e-9)) { fejl.push(`${f.id}: ligningen passer ikke med de løste tal (rest ${grund})`); continue; }
  const afvig = SKALAER.map((k) => {
    const scope = {};
    for (const [s, v] of Object.entries(si)) scope[s] = v * dimensioner(f.v[s][1]).reduce((p, e, i) => p * k[i] ** e, 1);
    return rest(scope);
  });
  if (afvig.some((a) => !(a < 1e-9))) enhedsfejl.push(`${f.id}: ${f.eq}   [${Object.entries(f.v).map(([s, v]) => `${s}: ${v[1] || '–'}`).join(', ')}]`);
}

const vis = (titel, l) => { if (l.length) console.log(`\n${titel} (${l.length}):\n  ` + l.join('\n  ')); };
vis('FEJL', fejl);
vis('Enhederne går ikke op i SI – tjek om en konstant har en skjult enhed', enhedsfejl);
vis('Ikke entydige med eksempeltallene (ikke en fejl i formlen)', ikkeEntydig);
console.log(`\n${formler.length} formler: ${fejl.length} fejl, ${enhedsfejl.length} med enheder at tjekke i hånden, ${ikkeEntydig.length} ikke entydige.`);
process.exit(fejl.length ? 1 : 0);

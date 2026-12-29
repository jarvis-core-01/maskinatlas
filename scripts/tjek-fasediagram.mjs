// Kontrol af fasediagrammet (src/lib/fasediagram/), før det udgives: eksemplerne på siden skal være fejlfrie på begge
// sprog og køre som ventet, de typiske fejl skal blive fundet, og et rettet diagram må ikke give falsk alarm.
// Hele motoren er desuden sammenlignet med en uafhængig PLC-motor (Open Industry Project, MIT) på tilfældige
// diagrammer; det ligger ikke her, fordi den fylder for meget.
//
//   node scripts/tjek-fasediagram.mjs        (afslutter med kode 1 ved fejl)
import { advarsler, DELE, FOELERE, kobl, koerTank, nyTank, vagt } from '../src/lib/fasediagram/anlaeg.ts';
import { eksempler } from '../src/lib/fasediagram/eksempler.ts';
import { fraLink, rens, tilLink } from '../src/lib/fasediagram/gem.ts';
import { tilLadder } from '../src/lib/fasediagram/ladder.ts';
import { laesDiagram } from '../src/lib/fasediagram/model.ts';
import { tilXml } from '../src/lib/fasediagram/plcopen.ts';
import { scan, start } from '../src/lib/fasediagram/simuler.ts';
import { tegnFasediagram } from '../src/lib/fasediagram/tegn.ts';
import { tjek } from '../src/lib/fasediagram/tjek.ts';

const fejl = [];
const krav = (ok, tekst) => { if (!ok) fejl.push(tekst); };
const o = (naar, til, med) => ({ naar, til: [].concat(til), ...(med ? { med } : {}) });
const f = (id, navn, ud, ...videre) => ({ id, navn, ud, videre });

/** Kører et diagram. trin er [sekunder, indgange, den fase, der skal være aktiv bagefter]. */
function koer(navn, d, trin, en = false) {
  const l = laesDiagram(d);
  krav(!l.fejl.length, `${navn}: ${l.fejl[0]?.da}`);
  if (l.fejl.length) return;
  for (const sikker of [false, true]) {
    const p = tilLadder(l, { sikker, en });
    const s = start(p);
    for (const [sek, ind, ventet] of trin) {
      for (const [n, v] of Object.entries(ind)) if (typeof v === 'number') s.tal[n] = v; else s.bit[n] = v;
      for (let i = 0; i < sek * 50; i++) scan(p, s, 20);
      const nu = d.faser.filter((x) => s.bit[l.faseIdent.get(x.id)]).map((x) => x.id).join(' ');
      krav(nu === ventet, `${navn}${sikker ? ' (betingelser først)' : ''}: ventede ${ventet}, fik ${nu || 'ingen fase'}`);
    }
    for (const form of ['LD', 'ST']) krav(tilXml(p, { form, tid: '2026-01-01T00:00:00' }).includes('</project>'), `${navn}: filen (${form}) blev ikke lavet`);
  }
}
for (const en of [false, true]) {
  const [sep, doer, tank, bland] = eksempler(en);
  for (const { titel, d } of [sep, doer, tank, bland]) {
    const alvor = tjek(laesDiagram(d)).filter((x) => x.art !== 'tip');
    krav(!alvor.length, `Eksemplet ${titel}: ${alvor[0]?.da}`);
    krav(JSON.stringify(laesDiagram(fraLink(tilLink(d))).overgange) === JSON.stringify(laesDiagram(d).overgange), `Eksemplet ${titel} overlever ikke et link`);
    krav(tegnFasediagram(laesDiagram(d), { en }).svg.includes('data-fase'), `Eksemplet ${titel} bliver ikke tegnet`);
  }
  const kvit = en ? 'Ack' : 'Kvit';
  koer('Separator', sep.d, [
    [1, { Start: false }, 'f1'], [1, { Start: true }, 'f2'], [21, { Start: false }, 'f3'], [1, { Temp: 95 }, 'f4'], [30, {}, 'f5'],
    [5, {}, 'f4'], [35, {}, 'f4'], [35, {}, 'f6'], [0.1, { [kvit]: true }, 'f1'], [1, { Start: true, [kvit]: false }, 'f2'], [0.1, { Stop: false }, 'f1'],
  ], en);
  const [bb, sb] = en ? ['LH_PS', 'LH_SB'] : ['LH_BB', 'LH_SB'];
  koer('To ballasttanke', tank.d, [[0.1, { Start: true }, 'f2 f4'], [1, { Start: false, [sb]: true }, 'f2 f5'], [10, {}, 'f2 f5'], [2, { [bb]: true }, 'f3 f5'], [2, {}, 'f6']], en);
  const [luk, aabn, lukket] = en ? ['Close', 'Open', 'Is_closed'] : ['Luk', 'Aabn', 'Er_lukket'];
  koer('Vandtæt dør', doer.d, [[1, { [luk]: true }, 'f2'], [0.1, { [lukket]: true }, 'f1'], [1, {}, 'f1'], [0.1, { [luk]: false, [aabn]: true }, 'f3']], en);
}

// Tanken i 3D: blandetanken skal køre rundt på følerne alene, uden at noget går galt, på begge sprog
/** Kører et diagram på tanken i sek sekunder og giver de faser, den var igennem, og de advarsler, der kom. */
function paaTank(d, sek, start_ = 'Start', valgt) {
  const l = laesDiagram(d), p = tilLadder(l), s = start(p), t = nyTank(), k = kobl(l, valgt), faser = [], adv = new Set();
  let hoejest = 0, ind = 0, ud = 0;
  for (let i = 0; i < sek * 50; i++) {
    s.bit[start_] = i > 25 && i < 40;
    for (const f of ['ls_lav', 'ls_hoej']) if (k[f]) s.bit[k[f]] = vagt(t, f);
    if (k.niveau) s.tal[k.niveau] = t.niveau;
    if (k.temp) s.tal[k.temp] = t.temp;
    scan(p, s, 20);
    const foer = t.niveau;
    koerTank(t, Object.fromEntries(DELE.map((x) => [x, !!s.bit[k[x]]])), 0.02);
    ind += (t.ind1 + t.ind2) * 0.02; ud += Math.min(foer, t.ud * 0.02);
    krav(t.niveau >= 0 && t.niveau <= 100 && t.temp >= 10 && t.temp <= 100, 'Tanken har et umuligt niveau eller en umulig temperatur');
    hoejest = Math.max(hoejest, t.niveau);
    for (const x of advarsler(t)) adv.add(x.id);
    const nu = d.faser.filter((x) => s.bit[l.faseIdent.get(x.id)]).map((x) => x.id).join(' ');
    if (nu !== faser.at(-1)) faser.push(nu);
  }
  krav(Math.abs(ind - ud - t.spild - t.niveau) < 0.01, `Vandet i tanken går ikke op: ${ind - ud - t.spild} mod ${t.niveau}`);
  return { faser: faser.join(' '), adv, hoejest, k, t };
}
for (const en of [false, true]) {
  const d = eksempler(en)[3].d, r = paaTank(d, 70);
  krav(r.faser === 'f1 f2 f3 f4 f5 f1', `Blandetanken gik ${r.faser}`);
  krav(!r.adv.size && r.hoejest < 95, `Blandetanken gav ${[...r.adv]} og nåede ${r.hoejest} %`);
  krav(['pumpe', 'v1', 'v2', 'omroerer', 'ls_lav', 'ls_hoej', 'niveau'].every((x) => r.k[x]) && !r.k.varme && !r.k.temp, `Blandetankens dele blev koblet forkert: ${JSON.stringify(r.k)}`);
}
{
  const fyld = (naar, ud, mere = []) => ({ navn: 'x', alle: [], faser: [f('a', 'Init', '', o('Start', 'b')), f('b', 'Fyld', ud, o(naar, 'a')), ...mere] });
  krav(paaTank(fyld('Niveau > 130', 'Pumpe'), 40).adv.has('overloeb'), 'Tanken løber ikke over, når pumpen aldrig stopper');
  krav(paaTank(fyld('Temp > 99', 'Varme'), 5).adv.has('toerkog'), 'Varme uden vand bliver ikke meldt');
  krav(paaTank(fyld('LH', 'Omrører'), 5).adv.has('luft'), 'En omrører i luften bliver ikke meldt');
  // Varmen skal virke, når der er vand, og navne som MV1, Udløb og LSH skal finde deres plads
  const varm = paaTank({ navn: 'x', alle: [], faser: [f('a', 'Init', '', o('Start', 'b')), f('b', 'Fyld', 'MV1', o('LSH', 'c')), f('c', 'Varm', 'Elpatron', o('TT1 > 60', 'd')), f('d', 'Tøm', 'Udløbsventil', o('/LSL', 'a'))] }, 110);
  krav(varm.faser === 'a b c d a', `Tank med varme gik ${varm.faser}`);
  krav(kobl(laesDiagram(fyld('Knap', 'Blæser')), { omroerer: 'Blaeser' }).omroerer === 'Blaeser' && !kobl(laesDiagram(fyld('LH', 'Pumpe')), { pumpe: '' }).pumpe, 'Egne valg af signaler bliver ikke fulgt');
  krav(new Set([...DELE, ...FOELERE]).size === 9, 'En del af tanken står to gange');
}

// Hver typisk fejl: diagrammet, og et stykke af den besked, der skal komme
const A = f('a', 'Init', '', o('Start', 'b'));
const FEJL = [
  ['to tal ens', [A, f('b', 'Fyld', 'V1', o('LT1 > LT2', 'c'), o('LT1 < LT2', 'a')), f('c', 'Tøm', 'V2', o('5 s', 'a'))], 'præcis lig med'],
  ['samme navn', [A, f('b', 'Kør', 'M', o('S', 'c')), f('c', 'Kør', 'N', o('T', 'a'))], 'to faser, der hedder'],
  ['ingen vej', [A, f('b', 'Kør', 'M', o('S', 'a')), f('c', 'Glemt', 'N', o('T', 'a'))], 'ingen vej til'],
  ['kommer ikke videre', [A, f('b', 'Kør', 'M')], 'kommer ikke videre'],
  ['bliver sprunget over', [f('a', 'Init', '', o('B1', 'b')), f('b', 'Kør', 'M', o('B1', 'a'))], 'sprunget over'],
  ['tæller uden nulstilling', [A, f('b', 'Kør', 'C1 + 1', o('2 s · C1 < 3', 'c'), o('2 s · C1 >= 3', 'a')), f('c', 'Vent', '', o('1 s', 'b'))], 'aldrig nulstillet'],
  ['samme timer to gange', [A, f('b', 'Kør', 'T1 = 5 s', o('T1', 'c')), f('c', 'Mere', 'T1 = 5 s', o('T1', 'a'))], 'Brug to timere'],
  ['mangler samling', [f('a', 'Init', '', o('Start', ['b', 'c'])), f('b', 'A', 'V1', o('LA', 'a')), f('c', 'B', 'V2', o('LB', 'a'))], 'Saml dem'],
  ['nødstop', [A, f('b', 'Kør', 'M', o('Nødstop', 'a'))], 'relæ uden om'],
  ['aldrig opfyldt', [A, f('b', 'Kør', 'M', o('LA · /LA', 'a'))], 'aldrig blive opfyldt'],
];
for (const [navn, faser, ventet] of FEJL) {
  const l = laesDiagram({ navn, faser, alle: [] });
  const alle = [...l.fejl, ...tjek(l)];
  krav(alle.some((x) => x.da.includes(ventet)), `Fejlen "${navn}" bliver ikke fundet (${alle.map((x) => x.da).join(' | ') || 'ingen beskeder'})`);
  krav(alle.every((x) => x.en && x.en !== x.da), `Fejlen "${navn}" mangler engelsk`);
}
krav(rens({ faser: 'x' }) === null && rens(null) === null && fraLink('%%') === null, 'Et ødelagt link bliver ikke afvist');

console.log(`Fasediagram: ${FEJL.length} typiske fejl, 4 eksempler på to sprog og tanken, ${fejl.length} fejl`);
if (fejl.length) { console.error(fejl.map((x) => `FEJL  ${x}`).join('\n')); process.exit(1); }

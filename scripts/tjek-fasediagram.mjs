// Kontrol af fasediagrammet (src/lib/fasediagram/), før det udgives: eksemplerne på siden skal være fejlfrie på begge
// sprog og køre som ventet, de typiske fejl skal blive fundet, og et rettet diagram må ikke give falsk alarm.
// Hele motoren er desuden sammenlignet med en uafhængig PLC-motor (Open Industry Project, MIT) på tilfældige
// diagrammer; det ligger ikke her, fordi den fylder for meget.
//
//   node scripts/tjek-fasediagram.mjs        (afslutter med kode 1 ved fejl)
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
  const [sep, doer, tank] = eksempler(en);
  for (const { titel, d } of [sep, doer, tank]) {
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

console.log(`Fasediagram: ${FEJL.length} typiske fejl og 3 eksempler på to sprog, ${fejl.length} fejl`);
if (fejl.length) { console.error(fejl.map((x) => `FEJL  ${x}`).join('\n')); process.exit(1); }

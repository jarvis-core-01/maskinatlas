// Kontrol af PID-simulatoren (src/lib/pid/), før den udgives: Reglerne skal give det samme som formelsamlingen, processen
// skal følge den eksakte løsning, og regulatoren skal opføre sig, som teorien siger. Motoren er desuden sammenlignet med
// en uafhængig beregning (Runge-Kutta) på tilfældige sløjfer; det ligger ikke her.
//
//   node scripts/tjek-pid.mjs        (afslutter med kode 1 ved fejl)
import { readFile } from 'node:fs/promises';
import { regn } from '../src/lib/formel.ts';
import { kritisk, lukket, ProcesSim, RegulatorSim, skridt, trinsvar } from '../src/lib/pid/motor.ts';
import { eksempler } from '../src/lib/pid/processer.ts';
import { aflaes, regel, svingning, vurder } from '../src/lib/pid/regler.ts';

const { formler } = JSON.parse(await readFile(new URL('../src/data/studie/formler.json', import.meta.url), 'utf8'));
const fejl = [];
let antal = 0;
const ens = (navn, fik, ventet, tol = 1e-6) => { antal++; if (!(Math.abs(fik - ventet) <= tol * Math.max(1e-9, Math.abs(ventet)))) fejl.push(`${navn}: fik ${fik}, ventede ${ventet}`); };
const krav = (navn, ok) => { antal++; if (!ok) fejl.push(navn); };
const formel = (id, maal, ind) => { const r = regn(formler.find((f) => f.id === id), maal, Object.fromEntries(Object.entries(ind).map(([k, v]) => [k, String(v).replace('.', ',')]))); if (!r.ok) throw new Error(`${id} kan ikke regnes`); return r.x; };

// Reglerne mod formelsamlingen
const a = { K: 1.7, T: 48, L: 9, integrerende: false };
const pi = (n) => regel(n, 'PI', a, 30);
ens('Ziegler-Nichols trinsvar, Kp', pi('znTrin').Kp, formel('rg-zntrin', 'K_c', { tau: 48, K: 1.7, L: 9 }));
ens('Ziegler-Nichols trinsvar, Ti', pi('znTrin').Ti, formel('rg-zntrinTi', 'T_i', { L: 9 }));
ens('SIMC, Kp', pi('simc').Kp, formel('rg-simc', 'K_c', { tau: 48, K: 1.7, tau_c: 9, L: 9 }));
ens('SIMC, Ti', pi('simc').Ti, formel('rg-simcTi', 'T_i', { tau: 48, tau_c: 9, L: 9 }));
ens('Lambda, Kp', pi('lambda').Kp, formel('rg-lambda', 'K_c', { tau: 48, K: 1.7, lambda_c: 30, L: 9 }));
ens('Svingning PI, Kp', svingning('PI', 6.2, 77).Kp, formel('rg-zn', 'K_c', { K_u: 6.2 }));
ens('Svingning PI, Ti', svingning('PI', 6.2, 77).Ti, formel('rg-znTi', 'T_i', { T_u: 77 }));
ens('Svingning PID, Kp', svingning('PID', 6.2, 77).Kp, formel('rg-znPID', 'K_c', { K_u: 6.2 }));

const p = { K: 1.3, T: 50, T2: 0, L: 10, integrerende: false, u0: 40, y0: 50, stoej: 0 };
// Trinsvaret mod den eksakte løsning og mod aflæsningen
const k = trinsvar(p, 10, 300, 20);
krav('Trinsvaret følger den eksakte løsning', k.t.every((t, i) => Math.abs(k.pv[i] - (50 + (t > 30 ? 13 * (1 - Math.exp(-(t - 30) / 50)) : 0))) < 1e-6));
const l = aflaes(p, k, 10, 20);
ens('Aflæst K', l.K, 1.3, 0.01); ens('Aflæst T', l.T, 50, 0.01); ens('Aflæst L', l.L, 10, 0.02);
ens('Aflæst T mod formlen', l.T, formel('rg-smith', 'tau', { t_63: l.t63, t_28: l.t28 }), 1e-9);
const n = { K: 0.01, T: 1, T2: 0, L: 5, integrerende: true, u0: 50, y0: 50, stoej: 0 };
const ln = aflaes(n, trinsvar(n, 10, 150, 15), 10, 15);
ens('Hældning på et niveau', ln.K, 0.01, 0.01); ens('Dødtid på et niveau', ln.L, 5, 0.02);

// Lukket sløjfe
const F = { varighed: 900, tSp: 30, dSp: 10, tD: 850, d: 0 };
const R = (x) => ({ type: 'PI', Kp: 1, Ti: 50, Td: 0, direkte: false, antiwindup: true, hysterese: 2, ...x });
const koer = (r, f = F, q = p) => { const c = lukket(q, r, f); return { c, v: vurder(c, f) }; };
const P2 = koer(R({ type: 'P', Kp: 2 }));
// Formlen regner i brøkdele (enheden er %), så resultatet ganges med 100
ens('Blivende afvigelse med P', P2.v.blivende, 100 * formel('rg-ess', 'e_ss', { Delta_r: 10, K_c: 2, K: 1.3 }), 0.01);
krav('P bliver meldt som blivende', P2.v.art === 'blivende');
const S = regel('simc', 'PI', { K: 1.3, T: 50, L: 10, integrerende: false }, 50);
const PI = koer(R({ Kp: S.Kp, Ti: S.Ti }));
krav('SIMC falder pænt til ro uden afvigelse', PI.v.art === 'god' && PI.v.blivende < 0.02 && PI.v.oversving < 10);
const kr = kritisk(p);
krav('Under Kk dør svingningen ud', koer(R({ type: 'P', Kp: 0.8 * kr.Kk })).v.art !== 'ustabil');
krav('Over Kk bliver den ved', koer(R({ type: 'P', Kp: 1.1 * kr.Kk })).v.art === 'ustabil');
{ const c = lukket(p, R({ type: 'P', Kp: kr.Kk }), { ...F, dSp: 2 }), top = []; for (let i = 1; i < c.t.length - 1; i++) if (c.t[i] > 200 && c.pv[i] > c.pv[i - 1] && c.pv[i] >= c.pv[i + 1]) top.push(c.t[i]); ens('Svingningstiden Tk', (top[top.length - 1] - top[0]) / (top.length - 1), kr.Tk, 0.03); }
krav('Den forkerte virkning løber fra sætpunktet', Math.abs(koer(R({ direkte: true, Kp: 3 })).c.pv.at(-1) - 60) > 5);
{ const m = { K: -1.3, T: 50, T2: 0, L: 10, integrerende: false, u0: 40, y0: 50, stoej: 0 }; const c = koer(R({ direkte: true, Kp: S.Kp, Ti: S.Ti }), F, m); krav('Køling med direkte virkning virker', c.v.art === 'god'); }
{ const f = { ...F, dSp: 45, varighed: 1500, tD: 1450 }; krav('Anti-windup giver mindre oversving', koer(R({ Kp: 2, Ti: 15, antiwindup: false }), f).v.oversving > koer(R({ Kp: 2, Ti: 15 }), f).v.oversving + 5); }
{ const c = koer(R({ type: 'onoff' })); krav('On-off er kun helt til eller helt fra', c.c.u.every((u) => u === 0 || u === 100)); }
{ const f = { ...F, tD: 450, d: -10 }, uden = koer(R({ Kp: S.Kp, Ti: S.Ti }), f), med = lukket(p, R({ Kp: S.Kp, Ti: S.Ti }), f); ens('I-leddet fjerner forstyrrelsen', med.pv.at(-1), 60, 0.002); krav('Forstyrrelsen ses', uden.v.stoerst > 2); }
// Skift fra manuel til automatik må ikke give et stød
{ const r = R({ Kp: 2, Ti: 40 }), dt = skridt(p, r), s = new ProcesSim(p, dt), g = new RegulatorSim(r, dt, p.u0); let u = 55; for (let i = 0; i < 4000; i++) { u = g.trin(60, s.maal(), 55).u; s.trin(u); } ens('Stødfrit skift til automatik', g.trin(60, s.maal()).u, 55, 0.01); }
// Eksemplerne på siden: SIMC skal kunne styre dem alle på begge sprog
for (const en of [false, true]) for (const e of eksempler(en)) {
  const q = { ...e.p, stoej: 0 }, H = q.integrerende ? 60 * q.L : 10 * (q.T + q.L), x = aflaes(q, trinsvar(q, 10, H, H * 0.1), 10, H * 0.1), t = regel('simc', 'PI', x, x.T);
  const v = koer(R({ Kp: t.Kp, Ti: t.Ti, direkte: q.K < 0 }), { varighed: 2 * H, tSp: H * 0.1, dSp: 10, tD: H, d: -10 }, q).v;
  krav(`${e.navn}: SIMC giver en god sløjfe (${v.art})`, v.art === 'god');
}
console.log(`PID-simulator: ${antal} kontroller, ${fejl.length} fejl`);
if (fejl.length) { console.error(fejl.map((x) => `FEJL  ${x}`).join('\n')); process.exit(1); }

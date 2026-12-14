// Et begrebs symbol og formel som KaTeX-HTML, til begrebssiderne på sitet (src/views/BegrebFag.astro) og i appen
// (src/views/AppBegrebFag.astro). Kører kun ved build.
import katex from 'katex';
import { begrebTex } from '../data/begreb-tex';
import texOrd from '../data/en/tex.json';
import type { Begreb } from './studie';
import type { Sprog } from '../i18n/sprog';

const tex = (s: string) => katex.renderToString(s, { throwOnError: true, strict: 'ignore' });

// Formlerne står kun som tekst i øjebliksbilledet; LaTeX'en ligger i data/begreb-tex.ts. Har appen ændret en
// formel siden, stopper bygget her, så den ikke vises forkert. (Formlerne oversættes ikke, så det gælder begge sprog.)
export function tjekBegrebFormler(liste: Begreb[]) {
  for (const b of liste) {
    const t = begrebTex[b.id];
    if (b.f && t?.f !== b.f) throw new Error(`Begrebet ${b.id} har en ny eller ændret formel: ret src/data/begreb-tex.ts (${b.f})`);
    if (!b.f && t) throw new Error(`Begrebet ${b.id} har ikke længere en formel: fjern det fra src/data/begreb-tex.ts`);
  }
}

// Ord i formlerne (\text{…}) står på engelsk efter src/data/en/tex.json; et ord uden oversættelse stopper bygget.
const texEn = texOrd as Record<string, string>;
const paaSproget = (s: string, sprog: Sprog) =>
  sprog !== 'en' ? s : s.replace(/\\text\{([^}]*)\}/g, (_, ord: string) => {
    if (!(ord in texEn)) throw new Error(`Ordet "${ord}" i en begrebsformel mangler sin engelske udgave i src/data/en/tex.json`);
    return `\\text{${texEn[ord]}}`;
  });
/** Begrebets formel(er), hver for sig, så de kan bryde om på en smal skærm. */
export const begrebFormelHtml = (id: string, sprog: Sprog) =>
  paaSproget(begrebTex[id].tex, sprog).split(String.raw` \qquad `).map((x) => `<span class="bf">${tex(String.raw`\displaystyle ` + x)}</span>`).join('');

// Symbolet: forkortelser (BEP, NPSH) og fodtegn efter _ opret, græske bogstaver som LaTeX.
const GR: Record<string, string> = { η: 'eta', λ: 'lambda', ζ: 'zeta', φ: 'varphi', ν: 'nu', β: 'beta', π: 'pi', σ: 'sigma', τ: 'tau', ε: 'varepsilon', γ: 'gamma', θ: 'theta', κ: 'kappa', ρ: 'rho', ω: 'omega' };
// Mellemrum i et symbol ("I_k min", "cos φ") skal ses og ikke forsvinde i \mathrm; ">" i "I>" er en del af
// symbolet og ikke et ulighedstegn med luft omkring. & % # $ er tegn i LaTeX og skal skrives som \& osv. ("P&ID").
const mrum = (x: string) => x.replace(/ /g, '\\ ').replace(/>/g, '{>}').replace(/[&%#$]/g, (c) => '\\' + c);
const symDel = (x: string) => {
  const [b, ...fod] = x.split('_');
  const base = GR[b] ? '\\' + GR[b] : b.length > 1 ? `\\mathrm{${mrum(b)}}` : b;
  return fod.length ? `${base}_{\\mathrm{${mrum(fod.join(','))}}}` : base;
};
/** Symbolet som KaTeX. Flere symboler skilles med ", " eller " / " (fx "I_cu / I_cn"). */
export const begrebSymbolHtml = (s: string) => tex(s.split(', ').map((x) => x.split(' / ').map(symDel).join('\\ /\\ ')).join(',\\ '));
/** Symbolet vises ikke, når det allerede står i navnet ("Nettoydelse (NPSH)", "NPSH-værdi"). */
export const visSymbol = (b: Begreb) => !!b.s && !b.t.includes(`(${b.s})`) && !b.t.startsWith(`${b.s}-`);

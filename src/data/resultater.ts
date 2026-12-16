// Rådata fra testen af en ekstern skill (eksterne/<navn>/resultater.json, skrevet af testværktøjet, ét svar pr. kørsel)
// og de tal, graferne på skillens side viser (src/components/SkillResultater.astro). Alt regnes her ved bygget, så
// graferne er almindelig HTML uden JavaScript.

export type Koersel = {
  opgave: string; model: 'sonnet' | 'opus'; runde: string; med: boolean;
  /** Ét pr. resultat, opgaven spørger efter: lå svaret inden for tolerancen af facit eller en af kilderne? */
  rigtige: boolean[];
  /** Det tal i svaret, der lå nærmest facit, pr. resultat (null, hvis svaret ikke havde noget tal). */
  svar: (number | null)[];
  tokens: number; sek: number; net: boolean;
};
export type Facit = { navn: string; en: string; vaerdi: number; enhed: string; kilder: Record<string, number> };
export type Resultater = {
  dato: string; tolerance: number; modeller: Record<'sonnet' | 'opus', string>;
  opgaver: { id: string; da: string; en: string }[];
  facit: Record<string, Facit[]>;
  koersler: Koersel[];
};

type Sprog = 'da' | 'en';

/** De fire opsætninger i den rækkefølge, graferne viser dem. */
export const OPSAETNINGER = [
  { model: 'sonnet', med: false, da: 'Sonnet alene', en: 'Sonnet alone' },
  { model: 'sonnet', med: true, da: 'Sonnet + skill', en: 'Sonnet + skill' },
  { model: 'opus', med: false, da: 'Opus alene', en: 'Opus alone' },
  { model: 'opus', med: true, da: 'Opus + skill', en: 'Opus + skill' },
] as const;
type Opsaetning = (typeof OPSAETNINGER)[number];

const tal = (sprog: Sprog, v: number) =>
  new Intl.NumberFormat(sprog === 'da' ? 'da-DK' : 'en-GB', { maximumSignificantDigits: 3 }).format(v);
// Én decimal under 10 %, så fx +3,4 % ikke ser ud til at ligge inden for de 3 %.
const pct = (sprog: Sprog, v: number) =>
  `${v > 0 ? '+' : v < 0 ? '−' : ''}${new Intl.NumberFormat(sprog === 'da' ? 'da-DK' : 'en-GB', { maximumFractionDigits: Math.abs(v) < 10 ? 1 : 0 }).format(Math.abs(v))} %`;

/** Afvigelsen i procent fra det godkendte tal (facit eller en kilde), der ligger nærmest svaret. */
function afvigelse(svar: number, f: Facit): { rigtigt: number; procent: number } {
  const rigtigt = [f.vaerdi, ...Object.values(f.kilder)].reduce((a, b) => (Math.abs(svar - b) < Math.abs(svar - a) ? b : a));
  return { rigtigt, procent: ((svar - rigtigt) / rigtigt) * 100 };
}

const hoererTil = (k: Koersel, o: Opsaetning) => k.model === o.model && k.med === o.med;

/** Alt, graferne skal bruge, på sidens sprog. */
export function grafer(r: Resultater, sprog: Sprog) {
  const navn = (f: Facit) => (sprog === 'da' ? f.navn : f.en);
  const enhed = (f: Facit) => (f.enhed ? ` ${f.enhed}` : '');
  // Hårdt mellemrum før °C, så "−5 °C" ikke brydes over to linjer i tabellen.
  const opgaveNavn = (id: string) => r.opgaver.find((x) => x.id === id)![sprog].replace(/ (?=°C)/g, ' ');

  // 1. Hvilke opgaver fik hver opsætning helt rigtige? Én celle pr. kørsel, med de forkerte resultater som forklaring.
  const gitter = r.opgaver.map((opg) => ({
    navn: opgaveNavn(opg.id),
    celler: OPSAETNINGER.map((o) =>
      r.koersler
        .filter((k) => k.opgave === opg.id && hoererTil(k, o))
        .sort((a, b) => a.runde.localeCompare(b.runde))
        .map((k) => {
          const forkert = r.facit[opg.id].flatMap((f, i) => {
            if (k.rigtige[i]) return [];
            const s = k.svar[i];
            return [s === null ? `${navn(f)}: ${sprog === 'da' ? 'intet tal' : 'no number'}`
              : `${navn(f)}: ${tal(sprog, s)}${enhed(f)} (${sprog === 'da' ? 'rigtigt' : 'right'} ${tal(sprog, afvigelse(s, f).rigtigt)}${enhed(f)})`];
          });
          return { ok: forkert.length === 0, forkert };
        }),
    ),
  }));

  // Opsummering pr. opsætning: helt rigtige opgaver, rigtige resultater, gennemsnitlige tokens ud og sekunder, og hvor
  // mange kørsler der gik på nettet.
  const opsummering = OPSAETNINGER.map((o) => {
    const ks = r.koersler.filter((k) => hoererTil(k, o));
    const snit = (f: (k: Koersel) => number) => ks.reduce((a, k) => a + f(k), 0) / ks.length;
    return {
      navn: o[sprog], med: o.med,
      hele: ks.filter((k) => k.rigtige.every(Boolean)).length, koersler: ks.length,
      rigtige: ks.reduce((a, k) => a + k.rigtige.filter(Boolean).length, 0),
      resultater: ks.reduce((a, k) => a + k.rigtige.length, 0),
      tokens: Math.round(snit((k) => k.tokens)), sek: Math.round(snit((k) => k.sek)), net: ks.filter((k) => k.net).length,
    };
  });

  // 2. Hvor langt fra det rigtige tal lå de forkerte resultater? Sorteret efter afvigelsen, størst først.
  const fejl = r.koersler
    .flatMap((k) => r.facit[k.opgave].flatMap((f, i) => {
      const s = k.svar[i];
      if (k.rigtige[i] || s === null) return [];
      const a = afvigelse(s, f);
      const o = OPSAETNINGER.find((x) => hoererTil(k, x))!;
      return [{
        opsaetning: o[sprog], opgave: opgaveNavn(k.opgave), navn: navn(f),
        svar: `${tal(sprog, s)}${enhed(f)}`, rigtigt: `${tal(sprog, a.rigtigt)}${enhed(f)}`, procent: a.procent, tekst: pct(sprog, a.procent),
      }];
    }))
    .sort((a, b) => Math.abs(b.procent) - Math.abs(a.procent));
  const udenSvar = r.koersler.reduce((a, k) => a + k.rigtige.filter((ok, i) => !ok && k.svar[i] === null).length, 0);

  return { gitter, opsummering, fejl, udenSvar, tolerance: Math.round(r.tolerance * 100), koersler: r.koersler.length };
}

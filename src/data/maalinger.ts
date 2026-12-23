// Målingerne (/maalinger/): hvad AI kan og ikke kan i maskinmesterens fag, og hvor den er farlig. Ét fag ad gangen,
// og igen, når der kommer nye modeller. Teksterne står i src/views/Maalinger.astro; tallene her bruges også på forsiden.
// Lærernes opgaver, løsninger, kurver og katalogsider kommer aldrig her eller nogen andre steder på sitet: kun vores
// egne tal og fund. Alle modeller får de samme opgaver og den samme bedømmer.

export type Modelnavn = 'opus' | 'sonnet';

export interface FagMaaling<Rigtige> {
  /** ÅÅÅÅ-MM-DD, den dag målingen blev kørt. */
  dato: string;
  opgaver: number;
  /** Svar, der er talt med i procenterne (produktvalg har flere rigtige svar og er ikke med). */
  svar: number;
  koersler: number;
  /** Kørsler pr. opsætning (model, med eller uden skill). */
  gentagelser: number;
  modeller: Record<Modelnavn, string>;
  /** Andel rigtige svar i procent, som gennemsnit af gentagelserne. */
  rigtige: Record<Modelnavn, Rigtige>;
}

// Elektriske installationer: 10 hjemmeopgaver, slutmålingen 2026-12-18 (frisk løser pr. kørsel, kun opgaven,
// ingen kataloger eller kurver). Tallene er faktatjekket mod testnoterne.
export const elInstallationer: FagMaaling<{ uden: number; med: number }> = {
  dato: '2026-12-18',
  opgaver: 10,
  svar: 158,
  koersler: 120,
  gentagelser: 3,
  modeller: { opus: 'Claude Opus 5.5', sonnet: 'Claude Sonnet 5.5' },
  rigtige: { opus: { uden: 71, med: 77 }, sonnet: { uden: 53, med: 64 } },
};

// Anlæg til energiforsyning: 12 opgaver, målingen 2026-12-23. Uden skill og uden damptabel: løserne fik opgaven og dens
// figurer. `damp` er de 47 svar i de 7 opgaver, der kræver damptabel, og `andre` de 27 svar i de 5 andre.
export const energiforsyning: FagMaaling<{ alle: number; damp: number; andre: number; forkerte: number }> & {
  dampOpgaver: number;
  dampSvar: number;
} = {
  dato: '2026-12-23',
  opgaver: 12,
  dampOpgaver: 7,
  svar: 74,
  dampSvar: 47,
  koersler: 72,
  gentagelser: 3,
  modeller: { opus: 'Claude Opus 5.5', sonnet: 'Claude Sonnet 5.5' },
  // forkerte: af alle svar i de tre gentagelser, 3 × 74 = 222.
  rigtige: { opus: { alle: 98, damp: 99, andre: 98, forkerte: 4 }, sonnet: { alle: 95, damp: 98, andre: 90, forkerte: 11 } },
};

/** Antal målinger på siden: de to fag og stofdata (skill'en thermal-fluids-calc). */
export const antalMaalinger = 3;

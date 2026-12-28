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
// ingen kataloger eller kurver). Rettet på siden 2026-12-28: bedømmeren læste nogle talsvar forkert (fx "1,5 mio." som 1,5), og
// alle kørsler er gennemgået igen. `foerRettelsen` er de tal, der stod på siden før. `opus56` er de samme opgaver og den
// samme bedømmer med Opus 5.6, uden skill. `skoen` er andelen af de forkerte svar, der er mærket som skøn i svarlinjen.
export const elInstallationer: FagMaaling<{ uden: number; med: number }> & {
  rettet: string;
  foerRettelsen: Record<Modelnavn, { uden: number; med: number }>;
  opus56: { navn: string; dato: string; koersler: number; uden: number; skoen: number; skoenOpus55: number };
} = {
  dato: '2026-12-18',
  opgaver: 10,
  svar: 158,
  koersler: 120,
  gentagelser: 3,
  modeller: { opus: 'Claude Opus 5.5', sonnet: 'Claude Sonnet 5.5' },
  rigtige: { opus: { uden: 72, med: 79 }, sonnet: { uden: 54, med: 65 } },
  rettet: '2026-12-28',
  foerRettelsen: { opus: { uden: 71, med: 77 }, sonnet: { uden: 53, med: 64 } },
  opus56: { navn: 'Claude Opus 5.6', dato: '2026-12-23', koersler: 30, uden: 72, skoen: 20, skoenOpus55: 4 },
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

// Elektroteknik på BM4 (fagene Elektriske beregninger og Elektriske maskiner): 31 eksamensopgaver, målingen 2026-12-23.
// Uden skill: løserne fik opgaven og dens figur, klippet ud og forstørret. `trefaset` er de 61 svar i de 8 trefasede
// opgaver, og `andre` de 147 svar i de 23 andre. Tegningerne er ikke bedømt.
export const elektroteknik: FagMaaling<{
  alle: number;
  trefaset: number;
  andre: number;
  forkerte: number;
  /** Svar på de ubedømte spørgsmål (tegninger og begrundelser), og hvor mange af dem der havde en klar fejl. */
  ubedoemte: number;
  ubedoemteFejl: number;
}> & { trefasedeOpgaver: number; trefasedeSvar: number } = {
  dato: '2026-12-23',
  opgaver: 31,
  trefasedeOpgaver: 8,
  svar: 208,
  trefasedeSvar: 61,
  koersler: 186,
  gentagelser: 3,
  modeller: { opus: 'Claude Opus 5.5', sonnet: 'Claude Sonnet 5.5' },
  // forkerte: af alle svar i de tre gentagelser, 3 × 208 = 624. Sonnets 11 er 9 trefasede og 2 i jævnstrøm.
  rigtige: {
    opus: { alle: 100, trefaset: 100, andre: 100, forkerte: 0, ubedoemte: 71, ubedoemteFejl: 3 },
    sonnet: { alle: 98, trefaset: 95, andre: 99.5, forkerte: 11, ubedoemte: 64, ubedoemteFejl: 12 },
  },
};

/** Antal målinger på siden: de tre fag og stofdata (skill'en thermal-fluids-calc). */
export const antalMaalinger = 4;

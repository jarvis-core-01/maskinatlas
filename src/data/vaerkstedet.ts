// Værkstedet (/vaerkstedet/): det, der er planlagt, det, der bliver bygget på, og det, der senest er gået live.
// Opdatér filen i samme commit som arbejdet: flyt et punkt til `vaerksted`, når det går i gang, og til `iDrift`, når
// det er live. Ingen datoer på det, der ikke er færdigt: siden lover ikke, hvornår noget kommer.
// Skriv kun det, der må udgives: intet fra Maskinrummet og ingen tabelværdier fra DS/HD 60364, heller ikke som plan.

export interface Projekt {
  titel: string;
  tekst: string;
  /** Hvilken slags materiale det er, vist som et lille mærke på kortet. */
  slags: string;
}

export interface Leveret {
  /** ÅÅÅÅ-MM-DD, den dag det gik live. */
  dato: string;
  titel: string;
  href?: string;
}

export const tegnebraet: Projekt[] = [
  { titel: 'Flere formler', tekst: 'Matematik, fysik, økonomi, energi og skib.', slags: 'Formler' },
  { titel: 'Flere begreber', tekst: 'Ledelse, lovgivning, økonomi og metode.', slags: 'Begreber' },
  {
    titel: 'Opslagstabeller',
    tekst: 'Materialer, friktion, ruhed, tabskoefficienter (ζ), brændsler og bolte, med kilde.',
    slags: 'Tabeller',
  },
  { titel: 'Anlæg', tekst: 'Komponenterne sat sammen til hele anlæg, fx et pumpe- eller hydraulikanlæg.', slags: 'Modeller' },
];

/** `{antal}` erstattes med antallet af komponentmodeller på sitet. */
export const vaerksted: Projekt[] = [
  {
    titel: 'ELAU-værktøjer',
    tekst:
      'Regnere til el-opgaver trin for trin: kabel og sikring, kortslutning og fejlbeskyttelse. Tabelværdierne fra DS/HD 60364 må ikke ligge her, så dem slår du selv op.',
    slags: 'Regner',
  },
  {
    titel: 'Flere komponentmodeller',
    tekst: 'Tegnet efter producentens datablad. {antal} er færdige indtil nu.',
    slags: 'Modeller',
  },
];

/** Nyeste først. Siden viser de 8 nyeste; resten står i historikken på GitHub. */
export const iDrift: Leveret[] = [
  { dato: '2026-12-08', titel: '23 nye komponentmodeller, bl.a. regulator, CP-propel og ottomotor', href: '/modeller/' },
  { dato: '2026-12-08', titel: 'Stoftabeller: T-s-diagram for kølemidlerne, ikke kun for vand', href: '/stoftabeller/' },
  { dato: '2026-12-08', titel: '11 nye komponentmodeller, bl.a. separator, styremaskine og udstødskedel', href: '/modeller/' },
  { dato: '2026-12-08', titel: 'Forsiden: rækker med modeller, man kan swipe i', href: '/' },
  { dato: '2026-12-07', titel: 'Stoftabeller: slå en tilstand op og se den som en prik i log p-h-diagrammet', href: '/stoftabeller/' },
  { dato: '2026-12-07', titel: 'Formler: knap, der kopierer en formel til Mathcad Prime', href: '/formler/' },
  { dato: '2026-12-07', titel: 'El og automation: formler, begreber og el-fagene', href: '/fag/' },
  { dato: '2026-12-07', titel: 'Søgning uden LaTeX-kode i resultaterne', href: '/soeg/' },
  { dato: '2026-12-07', titel: 'Komponenter i 3D, tegnet efter datablade', href: '/modeller/' },
  { dato: '2026-12-07', titel: 'Repoet er offentligt: alt materialet kan hentes på GitHub' },
];

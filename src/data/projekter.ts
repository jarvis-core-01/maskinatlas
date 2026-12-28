// Projekterne på /projekter/: det, jeg har bygget til mig selv og til faget, som er færdigt, virker og bliver brugt.
// Det, der stadig bliver bygget på, står på Værkstedet (src/data/vaerkstedet.ts).
// Siden er offentlig: skriv, hvad et projekt gør, og aldrig hvordan man kommer ind i det. Ingen adresser, maskinnavne,
// porte eller nøgler, og intet om helbred, økonomi eller beskeder.
// kladde: true holder et projekt væk fra siden, til teksten er skrevet; bygget minder om det i sit output.
// Et skærmbillede kommer på kortet, når det ligger som public/img/projekter/<id>.webp (bredde ca. 1200 px).
// Hvert projekt har også en engelsk tekst (en) til /en/projects/; mangler den, stopper bygget.
import type { Afsnit } from '../i18n/sprog';

interface Tekst { titel: string; slags: string; tekst: string }
export interface MitProjekt extends Tekst {
  id: string;
  gruppe: 'hverdag' | 'faget';
  /** Hvor man kan se det: et afsnit på sitet eller en skills side. Uden link er det kun til mig selv. */
  link?: { afsnit: Afsnit; da: string; en: string } | { skill: string; da: string; en: string };
  kladde?: true;
  en: Tekst;
}

export const PROJEKTER: MitProjekt[] = [
  {
    id: 'atlas-traening', gruppe: 'hverdag', titel: 'Atlas Træning', slags: 'App',
    tekst: 'Min træning, på telefonen og i Atlas. I Atlas er siden bygget op om ét spørgsmål: hvad skal jeg nu? Dagens træning har én stor knap, og derefter ser jeg ét sæt ad gangen, hvor vægt og gentagelser er udfyldt på forhånd.',
    en: { titel: 'Atlas Training', slags: 'App', tekst: 'My training, on the phone and in Atlas. In Atlas the page is built around one question: what do I do now? Today\'s workout has one big button, and then I see one set at a time, with weight and repetitions already filled in.' },
  },
  {
    // Kun det, Claus selv har skrevet om den. Navnet og resten af teksten mangler.
    id: 'kost', gruppe: 'hverdag', titel: 'Kost-appen', slags: 'App',
    tekst: 'Min egen app til at holde øje med, hvad jeg spiser.',
    en: { titel: 'The diet app', slags: 'App', tekst: 'My own app for keeping track of what I eat.' },
  },
  {
    // Claus: skriv, hvad appen gør for dig, og slet så linjen med kladde.
    id: 'hammerslag', gruppe: 'hverdag', titel: 'Hammerslag', slags: 'App', kladde: true,
    tekst: '',
    en: { titel: 'Hammerslag', slags: 'App', tekst: '' },
  },
  {
    id: 'maskinatlas', gruppe: 'faget', titel: 'Maskinatlas', slags: 'Hjemmeside',
    tekst: 'Siden, du er på: målinger af, hvad AI kan i faget, skills, formler med regner, begreber, stoftabeller og 3D-modeller. Alt sammen open source.',
    link: { afsnit: 'maalinger', da: 'Se målingerne', en: 'See the benchmarks' },
    en: { titel: 'Machine Atlas', slags: 'Website', tekst: 'The site you are on: benchmarks of what AI can do in the field, skills, formulas with a calculator, concepts, property tables and 3D models. All of it open source.' },
  },
  {
    id: 'maskinatlas-app', gruppe: 'faget', titel: 'Maskinatlas til Android', slags: 'App',
    tekst: 'Opslagsværket som app på telefonen. Det virker også uden internet, fx hvor der ingen dækning er.',
    link: { afsnit: 'app', da: 'Hent appen', en: 'Get the app' },
    en: { titel: 'Machine Atlas for Android', slags: 'App', tekst: 'The reference section as an app on the phone. It also works without internet, for example where there is no signal.' },
  },
  {
    id: 'regnevagten', gruppe: 'faget', titel: 'Regnevagten', slags: 'Vagt til Claude Code',
    tekst: 'Ser på Claudes svar, når det er færdigt, og sender det tilbage, når et resultat ikke kan regnes efter.',
    link: { skill: 'regnevagt', da: 'Se, hvordan den er testet', en: 'See how it was tested' },
    en: { titel: 'The calculation guard', slags: 'Guard for Claude Code', tekst: "Looks at Claude's answer when it is done, and sends it back when a result cannot be checked." },
  },
  {
    id: 'formelsamlingen', gruppe: 'faget', titel: 'Formelsamlingen', slags: 'Studieapp',
    tekst: 'Min egen studieapp med formler, begreber og stoftabeller. Den kører kun hos mig, men indholdet er grundlaget for opslagsværket her på siden.',
    link: { afsnit: 'formler', da: 'Se formlerne', en: 'See the formulas' },
    en: { titel: 'Formelsamlingen (the formula collection)', slags: 'Study app', tekst: 'My own study app with formulas, concepts and property tables. It only runs at home, but its content is the basis for the reference section on this site.' },
  },
];

// Oplysningerne fra Claus' LinkedIn-profil, vist på forsiden. Ret her, når profilen ændres.
// Det nuværende job står kun som servicetekniker, uden arbejdsgiver (Claus' valg 2026-12-07).

export const linkedin = 'https://www.linkedin.com/in/claus-holgersen-108bb5265/';
export const github = 'https://github.com/jarvis-core-01/maskinjournalen';
/** Sæt til true, når repoet på GitHub er gjort offentligt. Indtil da vises ingen GitHub-links. */
export const githubOffentlig = true;
export const licens = 'https://creativecommons.org/licenses/by-sa/4.0/deed.da';

export interface Punkt {
  titel: string;
  sted: string;
  periode: string;
  detaljer?: string;
}

export const erfaring: Punkt[] = [
  {
    titel: 'Servicetekniker (Field Service Technician)',
    sted: 'Deltid',
    periode: 'apr. 2024 – nu',
    detaljer: 'Mekanisk og elektromekanisk vedligehold og service ude hos kunderne: fejlfinding, forebyggende og akut vedligehold.',
  },
  {
    titel: 'Ambassadør',
    sted: 'Fredericia Maskinmesterskole – Videncenter for Drift og Vedligehold · deltid',
    periode: 'aug. 2025 – nu',
  },
  { titel: 'Brandmand', sted: 'Trekant Brand', periode: 'aug. 2024 – mar. 2025' },
  {
    titel: 'Virksomhedspraktik',
    sted: 'PJ Køleteknik · fuldtid',
    periode: 'okt. 2023 – jun. 2024',
    detaljer: 'Montage, installation og serviceteknik.',
  },
  { titel: 'Butiksleder', sted: 'Fonefix Odense', periode: 'okt. 2021 – dec. 2022' },
  { titel: 'Studiejob', sted: 'Fonefix Odense · deltid', periode: 'okt. 2019 – okt. 2021' },
  { titel: 'Afdelingsleder', sted: 'Avis Budget Group · Fyn', periode: 'jun. 2018 – maj 2019' },
  { titel: 'Rental Sales Agent', sted: 'Avis Budget Group · Odense', periode: 'feb. 2016 – jun. 2018' },
];

export const uddannelse: Punkt[] = [
  {
    titel: 'Maskinmester (Bachelor in Technology Management and Marine Engineering)',
    sted: 'Fredericia Maskinmesterskole',
    periode: 'jan. 2023 – jun. 2027',
  },
  { titel: 'Brandmand', sted: 'Trekantområdets Brandvæsen', periode: 'aug. 2024 – dec. 2024' },
  { titel: 'Gymnasieeksamen (HF)', sted: 'HF & VUC Fyn', periode: 'aug. 2019 – jun. 2021' },
];

export const frivilligt: Punkt[] = [
  { titel: 'Frivillig medarbejder', sted: 'Ungdommens Naturvidenskabelige Forening', periode: 'sep. 2019 – maj 2022' },
  { titel: 'Forperson for kursistrådet', sted: 'HF & VUC Fyn', periode: 'jun. 2020 – jun. 2021' },
];

export const kurser: string[] = ['Service & Co. Guideskole'];

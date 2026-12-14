// Afsnit af sitet, der ikke er med i Android-appen og webappen. I Android-appen åbner de på maskinatlas.dk i browseren
// (MainActivity.java); i webappen sender dens 404-side videre til sitet (src/views/Fejl404.astro). Navnene på begge
// sprog står i AFSNIT i src/i18n/sprog.ts. Almindelig JavaScript, så byggescripts i Node også kan bruge listen.
export const UDENFOR_AFSNIT = [
  'blog', 'skills', 'om', 'kontakt', 'vaerkstedet', 'app',
  'en/blog', 'en/ai', 'en/about', 'en/contact', 'en/workshop', 'en/app',
];

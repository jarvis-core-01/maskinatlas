// Enrækket sporkugleleje SKF 6310 (samme størrelse som lejerne i centrifugalpumpen), tegnet efter SKF's produktside:
// boring, udvendig diameter og bredde og burets type. SKF oplyser ikke kuglernes antal og størrelse eller ringenes
// indre form; de er tegnet med kuglelejet i dele.ts og står i kilde.antaget.
// Lejets akse ligger langs z. Den øverste del mod beskueren er skåret væk (en kile), så ringenes tværsnit, løbebanerne
// og kuglerne kan ses. Buret med kuglerne drejer.
import type * as THREE from 'three';
import { kugleleje as bygKugleleje, materialer, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra SKF's produktside for 6310. Mål i mm.
const D_BORING = 50; // d
const D_YDRE = 110; // D
const BREDDE = 27; // B

export const kugleleje: Komponent = {
  id: 'kugleleje',
  titel: 'Kugleleje',
  beskrivelse: 'Enrækket sporkugleleje skåret op: inderring, yderring, løbebaner, kugler og bur – og hvor lejets fejlfrekvenser og vibrationer kommer fra.',
  fag: 'Vedligeholdsteknik',
  kilde: {
    titel: '6310 – Deep groove ball bearing (product page, technical specification)',
    udgiver: 'SKF',
    udgave: 'produktside, set december 2026',
    url: 'https://www.skf.com/group/products/rolling-bearings/ball-bearings/deep-groove-ball-bearings/productid-6310',
    model: '6310, åbent, bur af stålplade, normal lejeluft (CN)',
    maal: ['Boring, udvendig diameter og bredde'],
    antaget: [
      'SKF oplyser ikke kuglernes antal og størrelse, løbebanernes form eller ringenes skuldre: de er tegnet med maskinjournalens fælles kugleleje, hvor kuglerne fylder cirka en tredjedel af ringhøjden',
      'Buret er tegnet som to tynde ringe på hver side af kuglerne; i virkeligheden er det to pressede plader, der er nittet sammen mellem kuglerne',
    ],
    stykliste: 'Produktsidens beskrivelse (enrækket, bur af stålplade) og lejets standardopbygning',
  },
  dele: [
    { navn: 'Inderring', label: 'kl_inder' },
    { navn: 'Yderring', label: 'kl_yder' },
    { navn: 'Kugler', label: 'kl_kugler' },
    { navn: 'Bur', label: 'kl_bur' },
  ],
  labels: [
    { id: 'kl_inder', lag: 'dele', navn: 'Inderring', def: 'Sidder med presning på akslen og drejer med den. Kuglerne løber i en rille, løbebanen, i ringens yderside.' },
    { id: 'kl_yder', lag: 'dele', navn: 'Yderring', def: 'Sidder i lejehuset og står normalt stille. Løbebanen på indersiden bærer kuglerne. Den belastede zone ligger, hvor kraften fra akslen trykker.' },
    { id: 'kl_kugler', lag: 'dele', navn: 'Kugler', def: 'Kuglerne ruller mellem de to løbebaner og overfører både radiale og aksiale kræfter. De berører banerne i en lille flade, hvor trykket er meget højt, så en tynd smørefilm er nødvendig.' },
    { id: 'kl_bur', lag: 'dele', navn: 'Bur', def: 'Holder kuglerne i lige stor afstand fra hinanden. Buret drejer langsommere end akslen, cirka med to femtedele af akslens omdrejningstal.' },
    { id: 'kl_bane', lag: 'dele', navn: 'Løbebaner', def: 'Rillerne i ringene, som kuglerne løber i. En afskalning eller en revne i en bane giver et stød, hver gang en kugle ruller over den, og det kan måles som vibrationer, før lejet bryder sammen.' },
    { id: 'lejefrekvens', lag: 'effekt', begreb: 'lejefrekvens' },
    { id: 'vibration', lag: 'effekt', begreb: 'vibration' },
    { id: 'kl_levetid', lag: 'effekt', navn: 'Nominel levetid', symbol: 'L_10', enhed: 'millioner omdrejninger', def: 'Det antal omdrejninger, som ni ud af ti ens lejer klarer, før der opstår træthedsskader. For kuglelejer er den forholdet mellem den dynamiske bæreevne C og den ækvivalente belastning P i tredje potens. Halveres belastningen, bliver levetiden otte gange længere.' },
  ],
  byg(T): Model {
    // Kilesnit: fjerner den øverste del mod beskueren (vinklerne π/4 til 3π/4 om z); resten vises helt
    const KILE: Kile = [Math.PI / 4, (3 * Math.PI) / 4];
    const m = materialer(T);
    const mm = (x: number) => x / 90; // 1 enhed = 90 mm, så lejet bliver godt en enhed stort
    const gruppe = new T.Group();
    const leje = bygKugleleje(T, m, { d: mm(D_BORING), D: mm(D_YDRE), B: mm(BREDDE), zMidt: 0, kile: KILE });
    gruppe.add(leje.gruppe);

    const rP = mm((D_BORING + D_YDRE) / 4);
    const p = (r: number, v: number, z = 0) => new T.Vector3(r * Math.cos(v), r * Math.sin(v), z);
    return {
      gruppe,
      ankre: {
        kl_inder: p(mm(D_BORING / 2 + 4), Math.PI / 4, mm(BREDDE / 2)),
        kl_yder: p(mm(D_YDRE / 2), (3 * Math.PI) / 4 + 0.05, mm(BREDDE / 2)),
        kl_kugler: p(rP, -Math.PI / 2, mm(BREDDE / 2)),
        kl_bur: p(rP, -Math.PI / 6, mm(BREDDE / 2)),
        kl_bane: p(rP + mm(10), Math.PI / 4 - 0.02, 0),
        lejefrekvens: p(mm(D_YDRE / 2), Math.PI, 0),
        vibration: p(mm(D_YDRE / 2), 0, 0),
        kl_levetid: p(mm(D_BORING / 2), -(3 * Math.PI) / 4, mm(BREDDE / 2)),
      },
      kamera: { position: [0.45, 0.75, 2.3], mål: [0, 0.05, 0] },
      opdater(t) {
        leje.drejBur(0.4 * 1.5 * t);
      },
    };
  },
};

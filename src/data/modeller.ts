// De interaktive 3D-modeller er færdige, selvstændige HTML-filer i public/3d/<slug>/index.html.
// De er bygget med Visualize-skill'en (Three.js r163, alt indlejret) og kører uden server.
export interface Model {
  slug: string;
  title: string;
  description: string;
  fag: string;
}
/** Skærmbillede til kortene, taget af modellen selv (public/img/modeller/<slug>.webp). */
export const modelBillede = (slug: string) => `/img/modeller/${slug}.webp`;

export const modeller: Model[] = [
  {
    slug: 'centrifugalpumpe',
    title: 'Sådan virker en centrifugalpumpe',
    description: 'Følg vandet gennem løbehjul og spiralhus, find driftspunktet, og se hvorfor en frekvensomformer slår drøvling.',
    fag: 'TM – Anlæg for transport af væsker',
  },
  {
    slug: 'pumpekurver',
    title: 'Pumpekurver: serie og parallel',
    description: 'Kobl to pumper i serie eller parallelt, og se driftspunktet flytte sig, når du skruer på anlæggets modstand.',
    fag: 'TM – Anlæg for transport af væsker',
  },
  {
    slug: 'installation-og-drift',
    title: 'Installation og drift af centrifugalpumper',
    description: 'Anlægskurve, rørdiameter, sugeside, NPSH, frekvensomformer og daglig service – med flow, rør og væskespejl at skrue på.',
    fag: 'TM – Anlæg for transport af væsker',
  },
  {
    slug: 'lejer-og-akseltaetning',
    title: 'Lejer og akseltætning',
    description: 'Lejetyper, L10-levetid, lejefejl i frekvensspektret og mekaniske akseltætninger – med belastning, tryk og spalte at skrue på.',
    fag: 'TM – Anlæg for transport af væsker',
  },
  {
    slug: 'drift-og-fejlfinding',
    title: 'Drift, vedligehold og fejlfinding på pumpeanlæg',
    description: 'Driftspunkt mod BEP på en rigtig NK-pumpekurve, nøgleværdier ud fra målinger, Grundfos’ fejlfindingsskema, kavitation og MTBF.',
    fag: 'TM – Anlæg for transport af væsker',
  },
  {
    slug: 'hydraulik-opbygning',
    title: 'Opbygning, drift og vedligehold af hydraulik',
    description: 'Et hydraulikanlæg fra tank til cylinder: kraft og fart, varme over trykbegrænsningsventilen, akkumulatorens forfyldetryk, filtre og trykluft.',
    fag: 'TM – Hydraulik og pneumatik',
  },
  {
    slug: 'hydraulik-noegleverdier',
    title: 'Nøgleværdier i hydraulik og pneumatik',
    description: 'Tryk, flow, temperatur, olieanalyse og ISO 4406, styremaskinens krav om 28 s og lækagemåling på trykluft – målt på samme anlæg.',
    fag: 'TM – Hydraulik og pneumatik',
  },
];

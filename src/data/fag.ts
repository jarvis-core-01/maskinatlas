// De ni fag i Termiske maskiner og anlæg (TM) med eksamensområderne fra UV-vejl 130 – Termiske maskiner og
// anlæg E2026 (Fredericia Maskinmesterskole). Kun områdernes titler står her; underpunkterne er skolens tekst.
//
// Hvert eksamensområde peger på det indhold på siden, der dækker det. Et område uden indhold vises som
// "under opbygning". Id'erne kontrolleres ved build (src/lib/studie.ts), så et forkert id stopper bygget.
export interface Link { href: string; titel: string; type: string }
export interface Eksamensomraade {
  titel: string;
  formler?: string[]; // formel-id'er fra src/data/studie/formler.json
  begreber?: string[]; // begreb-id'er fra src/data/studie/begreber.json
  stof?: string[]; // stof-slugs fra stoftabellerne, "fugtig-luft" for Mollier-diagrammet
  links?: Link[]; // 3D-modeller, komponenter, interaktive figurer, noter
}
export interface Fag {
  slug: string;
  navn: string;
  semestre: { sem: string; del?: string; ects: number }[];
  formelOmraader: string[];
  omraader: Eksamensomraade[];
}

const model = (slug: string, titel: string): Link => ({ href: `/modeller/${slug}/`, titel, type: '3D-model' });
const note = (slug: string, titel: string): Link => ({ href: `/formler/${slug}/`, titel, type: 'Formelsamling' });
const komponent = (id: string, titel: string): Link => ({ href: `/komponenter/${id}/`, titel, type: '3D-komponent' });

export const fag: Fag[] = [
  {
    slug: 'anlaeg-til-energiforsyning',
    navn: 'Anlæg til energiforsyning',
    semestre: [
      { sem: 'BM4', del: 'Varmeproduktion', ects: 5 },
      { sem: 'BM5', del: 'Kraftvarmeproduktion', ects: 6 },
    ],
    formelOmraader: ['damp', 'varme', 'termo'],
    omraader: [
      { titel: 'Dampdannelse', formler: ['te-damp', 'te-dampv', 'da-kedel', 'da-virkdir', 'da-virkind', 'da-siegert', 'da-forbr', 'da-genfordampning'], stof: ['vand'] },
      { titel: 'Kedeltyper, konstruktion og virkemåde' },
      { titel: 'Lovgivning, armaturer og sikkerhed på dampkedler' },
      { titel: 'Varmetransmission', formler: ['va-ledplan', 'va-ledroer', 'va-konv', 'va-straal', 'va-U', 'va-UA', 'va-Uroer', 'va-lmtd', 'va-lmtd4', 'va-areal', 'va-eff', 'va-ntu', 'va-ntumod', 'va-Re', 'va-alfaNu'] },
      { titel: 'Kedelvandskemi', formler: ['da-afsalt', 'vd-haardhed', 'kem-ph'] },
      { titel: 'Dampturbinens energiomsætning', formler: ['da-turbP', 'da-turbis', 'da-pumpe', 'da-rankine', 'da-kond', 'da-chp', 'te-aabent', 'te-kredsvirkn', 'te-carnot'], stof: ['vand'] },
      { titel: 'Dampturbinens konstruktion og virkemåde' },
      { titel: 'Gasturbiner', formler: ['te-adiabat', 'te-adiabatV', 'te-isenvirkn', 'te-kredsvirkn'] },
      { titel: 'Røggasrensning', formler: ['vd-o2ref', 'vd-co2o2', 'kem-co2udl'] },
    ],
  },
  {
    slug: 'forbraendingsmotorer',
    navn: 'Forbrændingsmotorer',
    semestre: [
      { sem: 'BM4', ects: 5 },
      { sem: 'BM5', ects: 4 },
    ],
    formelOmraader: ['motor', 'kem'],
    omraader: [
      { titel: 'Effekt, tab og virkningsgrader', formler: ['mo-eff4', 'mo-eff2', 'mo-moment', 'mo-be', 'mo-etae', 'mo-indikeret', 'mo-varmebal', 'kem-braendvaerdi'] },
      { titel: 'Alarmsystem, opstart og drift af skibsmotor' },
      { titel: 'Smøreolie: egenskaber, system og rensning', formler: ['vd-visk'] },
      { titel: 'Brændstoffer: opbygning, egenskaber, system og rensning', formler: ['kem-braendvaerdi', 'mo-tank'] },
      { titel: 'Turboladers opbygning og virkemåde', formler: ['mo-turbo', 'te-adiabat'] },
      { titel: 'Totakts- og firetaktsprincipper samt olie- og luftforbrug', formler: ['mo-eff4', 'mo-eff2', 'mo-slag', 'mo-luft', 'kem-luftbehov', 'kem-lambda'] },
      { titel: 'Otto- og dieselprocessen samt motoropbygning', formler: ['te-ottocyk', 'te-dieselcyk', 'mo-komp', 'mo-slag', 'mo-stemp'] },
      { titel: 'Gasmotor og emission', formler: ['kem-lambdaO2', 'kem-co2max', 'kem-co2udl', 'vd-o2ref'] },
      { titel: 'Kølesystemets opbygning og virkemåde', formler: ['te-varmevol'] },
    ],
  },
  {
    slug: 'centrifugalpumper',
    navn: 'Centrifugalpumper',
    semestre: [{ sem: 'BM6', del: 'Anlæg for transport af væsker', ects: 2.5 }],
    formelOmraader: ['pumpe', 'strom'],
    omraader: [
      {
        titel: 'Installation og drift',
        formler: ['pu-hyd', 'pu-aksel', 'pu-tryk', 'pu-H', 'pu-Hanlaeg', 'pu-pumpekurve', 'pu-driftspunkt', 'pu-serie', 'pu-parallel', 'pu-npsha', 'pu-npshcheck', 'st-darcy', 'st-enkelt', 'st-systemkurve'],
        begreber: ['loftehojde', 'pumpekurve', 'anlaegskurve', 'driftspunkt', 'statisk', 'tryktab', 'kavitation', 'damptryk', 'NPSHa', 'NPSHr', 'seriepar'],
        stof: ['vand'],
        links: [komponent('centrifugalpumpe', 'Centrifugalpumpe'), model('centrifugalpumpe', 'Sådan virker en centrifugalpumpe'), model('installation-og-drift', 'Installation og drift af centrifugalpumper'), model('pumpekurver', 'Pumpekurver: serie og parallel'), note('centrifugalpumper', 'Centrifugalpumper')],
      },
      {
        titel: 'Drift, vedligehold og fejlfinding',
        formler: ['pu-aff1', 'pu-aff2', 'pu-aff3', 'pu-hjul', 'pu-nny', 'pu-droevl', 'pu-reguleringsbesp', 'pu-bep', 'pu-etatot', 'pu-energi', 'pu-sek'],
        begreber: ['affinitet', 'drovling', 'frekvens', 'BEP', 'virkningsgrad', 'taetning', 'pumpefejl'],
        links: [model('drift-og-fejlfinding', 'Drift, vedligehold og fejlfinding på pumpeanlæg'), model('lejer-og-akseltaetning', 'Lejer og akseltætning')],
      },
    ],
  },
  {
    slug: 'hydraulik-og-pneumatik',
    navn: 'Hydraulik og pneumatik',
    semestre: [{ sem: 'BM6', ects: 2 }],
    formelOmraader: ['hyd', 'komp'],
    omraader: [
      {
        titel: 'Opbygning, drift og vedligehold',
        formler: ['hy-cylF', 'hy-cylFind', 'hy-cylv', 'hy-cylvind', 'hy-diff', 'hy-arealf', 'hy-pumpQ', 'hy-pumpP', 'hy-motM', 'hy-motn', 'hy-akku', 'hy-akkuforf', 'hy-pneuF', 'hy-pneuluft'],
        begreber: ['hyd-tryk', 'cylinder', 'arealforhold', 'difkobling', 'hydpumpe', 'hydmotor', 'trykbegr', 'retningsventil', 'akkumulator', 'trykluftkval', 'normalliter', 'trykforhold'],
        links: [komponent('tandhjulspumpe', 'Tandhjulspumpe'), model('hydraulik-opbygning', 'Opbygning, drift og vedligehold af hydraulik')],
      },
      {
        titel: 'Drift, vedligehold og nøgleværdier',
        formler: ['hy-etav', 'hy-etat', 'hy-varme', 'hy-tryktab', 'hy-beta', 'hy-betadef', 'hy-oliealdring', 'hy-tank', 'ko-laek', 'ko-dugpunkt'],
        begreber: ['hydvirk', 'viskositet', 'renhed', 'olieanalyse', 'oliealdring', 'lakage', 'styremaskine', 'trykluftlaek'],
        links: [model('hydraulik-noegleverdier', 'Nøgleværdier i hydraulik og pneumatik')],
      },
    ],
  },
  {
    slug: 'miljoeteknik-og-renseanlaeg',
    navn: 'Miljøteknik og renseanlæg',
    semestre: [{ sem: 'BM6', ects: 1.5 }],
    formelOmraader: ['rens'],
    omraader: [
      {
        titel: 'Spildevandsrensning (driftsdata og udledningskrav)',
        formler: ['re-opholdstid', 're-overflade', 're-stokes', 're-belast', 're-pe', 're-rensegrad', 're-slamalder', 're-dosering', 're-pumpedos', 're-ilt', 're-filter'],
        begreber: ['renseproces', 'mekanisk', 'aktivslam', 'nitrifikation', 'fosforfaeld', 'efterklaring', 'slamalder', 'opholdstid', 'bod', 'pe', 'rensegrad', 'naeringssalte', 'pfas', 'h2s'],
      },
      {
        titel: 'Støjbekæmpelse',
        begreber: ['lydstoej', 'decibel', 'vaegtning', 'oktav', 'hoereskade', 'aktionsvaerdi', 'stoejbek', 'efterklang'],
      },
    ],
  },
  {
    slug: 'styrke-og-materialelaere',
    navn: 'Styrke- og materialelære',
    semestre: [{ sem: 'BM6', ects: 2 }],
    formelOmraader: ['styrke', 'mask'],
    omraader: [
      {
        titel: 'Belastningsformer og styrkeberegninger',
        formler: ['sm-normal', 'sm-forskyd', 'sm-hooke', 'sm-sikkerhed', 'sm-reakt', 'sm-boej', 'sm-Wrekt', 'sm-Wcirk', 'sm-Wroer', 'sm-Irekt', 'sm-steiner', 'sm-Ms', 'sm-Mq', 'sm-Mudk', 'sm-nedb1', 'sm-nedb2', 'sm-nedb3', 'sm-vrid', 'sm-vonmises', 'sm-euler', 'sm-ringsp'],
        begreber: ['ligevaegt', 'reaktioner', 'snitkraefter', 'spaending', 'hooke', 'sikkerhed', 'last', 'boejning', 'inerti', 'nedboejning', 'vridning', 'vonmises', 'knaek', 'udmatning', 'termsp', 'profiler'],
      },
      {
        titel: 'Prøvningsmetoder, korrosion og sikkerhed i konstruktioner',
        formler: ['sm-brinell', 'sm-vickers', 'sm-Rmhb', 'sm-A5', 'sm-Z', 'sm-slag', 'sm-cev', 'sm-korrhast', 'sm-restlevetid', 'sm-anode', 'sm-udmatning'],
        begreber: ['traekproeve', 'flyde', 'slagsejhed', 'haardhed', 'brudtyper', 'cev', 'korrosion', 'grubetaering', 'katodisk', 'korrklasse'],
      },
    ],
  },
  {
    slug: 'vedligeholdsteknik',
    navn: 'Vedligeholdsteknik',
    semestre: [{ sem: 'BM6', ects: 2 }],
    formelOmraader: ['vedl', 'dyn'],
    omraader: [
      {
        titel: 'Dynamiske NDE-metoder og vedligeholdsstrategi',
        formler: ['vd-acc', 'vd-vfa', 'vd-crest', 'dy-rms', 'vd-1x', 'vd-bpfo', 'vd-bpfi', 'vd-bsf', 'vd-ftf', 'vd-gmf', 'vd-bpf', 'dy-centri', 'dy-ubalance', 'dy-egen', 'dy-kritisk', 'vd-interval', 'vd-mtbf', 'vd-tilg', 'vd-oee'],
        begreber: ['vibration', 'frekvensanalyse', 'envelope', 'lejefrekvens', 'crest', 'ubalance', 'opretning', 'resonans', 'vedligehold', 'tilstandsbaseret', 'pf', 'mtbf', 'tilgaengelighed', 'oee'],
      },
      {
        titel: 'Statiske NDE-metoder og vedligeholdsstrategi',
        formler: ['vd-termo', 'vd-termolast', 'vd-ultralyd', 'vd-visk', 'vd-R', 'vd-rpn', 'vd-risiko', 'vd-nedetid'],
        begreber: ['nde', 'termografi', 'ultralyd', 'hvirvelstrom', 'penetrant', 'endoskopi', 'korrigerende', 'forebyggende', 'paalidelighed', 'fmea', 'nedetid'],
      },
    ],
  },
  {
    slug: 'koeleteknik',
    navn: 'Køleteknik',
    semestre: [{ sem: 'BM7', ects: 5 }],
    formelOmraader: ['koel', 'termo'],
    omraader: [
      { titel: 'Komponenter i et køleanlæg', formler: ['kl-volydelse', 'kl-slagvol', 'kl-lambda', 'kl-trykforhold', 'kl-mellemtryk'], stof: ['r717', 'r744', 'r134a', 'r290'] },
      { titel: 'Drift og regulering af køleanlæg', formler: ['kl-overhed', 'kl-underk', 'kl-mdot', 'kl-brine', 'kl-driftstid'], stof: ['r717', 'r744', 'r134a', 'r290'] },
      { titel: 'Love, bekendtgørelser og tekniske forskrifter samt kølemidlers miljøpåvirkning', formler: ['kl-tewi', 'kl-co2aekv'] },
      {
        titel: 'Køleanlæggets og varmepumpens effekter og COP',
        formler: ['kl-Q0', 'kl-P', 'kl-Qk', 'kl-balance', 'kl-q0', 'kl-q0v', 'kl-isenP', 'kl-h2', 'kl-cop', 'kl-copvp', 'kl-carnot', 'kl-carnotvp', 'kl-carnotgrad', 'kl-scop'],
        stof: ['r717', 'r744', 'r134a', 'r290', 'r1234yf', 'r32', 'r600a'],
      },
    ],
  },
  {
    slug: 'klimateknik',
    navn: 'Klimateknik',
    semestre: [{ sem: 'BM7', ects: 5 }],
    formelOmraader: ['vent'],
    omraader: [
      { titel: 'Mollier-diagrammet', formler: ['ve-x', 've-h', 've-phi', 've-ps', 've-dugpkt', 've-blandT', 've-blandx', 've-affugt', 've-koel', 've-latent'], stof: ['fugtig-luft'] },
      { titel: 'Termisk og atmosfærisk indeklima', formler: ['ve-person', 've-ppd', 've-co2', 've-sol'] },
      { titel: 'Brandsikring og regulering af ventilationssystemer' },
      { titel: 'Lokaler og bygningers nødvendige volumenstrømme', formler: ['ve-luftskifte', 've-co2', 've-qvarme', 've-qfugt', 've-kanal'] },
      { titel: 'Klimaanlæggets komponenter og opbygning', formler: ['ve-genv', 've-varme', 've-koel', 've-temptab', 'pu-vent', 'pu-sfp'] },
    ],
  },
];

/**
 * Link til et fag ud fra dets navn. Modeller, komponenter og noter skriver faget med samme navn som her,
 * så det står ens overalt; et ukendt navn stopper bygget.
 */
export const fagHref = (navn: string) => {
  const f = fag.find((x) => x.navn === navn);
  if (!f) throw new Error(`Ukendt fag "${navn}": brug et navn fra src/data/fag.ts (${fag.map((x) => x.navn).join(', ')})`);
  return `/fag/${f.slug}/`;
};

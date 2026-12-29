// Fagene fra tre undervisningsvejledninger på Fredericia Maskinmesterskole:
// - Termiske maskiner og anlæg (TM): de ni fag med eksamensområderne fra UV-vejl 130, E2026.
// - Elektroteknik: de syv fag fra UV-vejl 140, E2026. Nogle fag har en liste over eksamensområder. I de andre er emnerne
//   overskrifterne i læringsmålene, og enkelte steder er læringsmålene samlet efter emne.
// - Automation: faget Procesanalyse og automation fra UV-vejl 150, E2026, hvor emnerne er samlet på tværs af forløbet.
// Hvilket semester et fag ligger på, er forskelligt fra skole til skole og står derfor ingen steder på sitet
// (Claus 2026-12-28). ects er fagets samlede omfang i vejledningerne.
// Kun titlerne står her; underpunkterne er skolens tekst.
//
// Hvert område peger på det indhold på siden, der dækker det. Et område uden indhold vises som
// "under opbygning". Id'erne kontrolleres ved build (src/lib/studie.ts), så et forkert id stopper bygget.
export type Modul = 'TM' | 'El' | 'Aut';
export const moduler: Record<Modul, { navn: string; omraadeNavn: string; fodnote: string }> = {
  TM: {
    navn: 'Termiske maskiner og anlæg',
    omraadeNavn: 'Eksamensområder',
    fodnote: 'Eksamensområderne er fra skolens undervisningsvejledning (UV-vejl 130, E2026). Indholdet under dem er mit eget.',
  },
  El: {
    navn: 'Elektroteknik',
    omraadeNavn: 'Emner',
    fodnote:
      'Emnerne følger skolens undervisningsvejledning (UV-vejl 140, E2026). I nogle fag er det eksamensområderne, i andre overskrifterne i læringsmålene, og enkelte steder har jeg samlet læringsmålene efter emne. Indholdet under emnerne er mit eget.',
  },
  Aut: {
    navn: 'Automation',
    omraadeNavn: 'Emner',
    fodnote: 'Emnerne følger skolens undervisningsvejledning (UV-vejl 150, E2026), hvor jeg har samlet det, der hører sammen. Indholdet under emnerne er mit eget.',
  },
};
export interface Link { href: string; titel: string; type: string }
export interface Eksamensomraade {
  titel: string;
  formler?: string[]; // formel-id'er fra src/data/studie/formler.json
  begreber?: string[]; // begreb-id'er fra src/data/studie/begreber.json
  stof?: string[]; // stof-slugs fra stoftabellerne, "fugtig-luft" for Mollier-diagrammet
  links?: Link[]; // komponenter og noter
}
export interface Fag {
  slug: string;
  navn: string;
  /** Hvad faget handler om, når navnet ikke siger det. */
  del?: string;
  /** Fagets samlede omfang. */
  ects: number;
  formelOmraader: string[];
  omraader: Eksamensomraade[];
  modul: Modul;
}
type FagData = Omit<Fag, 'modul'>;

const note = (slug: string, titel: string): Link => ({ href: `/formler/${slug}/`, titel, type: 'Formelsamling' });
const komponent = (id: string, titel: string): Link => ({ href: `/komponenter/${id}/`, titel, type: '3D-komponent' });
// Værktøjer på sitet; den engelske titel står i VAERKTOEJ i src/i18n/data.ts
const VEKTORDIAGRAM: Link = { href: '/vektordiagram/', titel: 'Vektordiagram for 3-faset belastning', type: 'Værktøj' };
const FASEDIAGRAM: Link = { href: '/fasediagram/', titel: 'Fasediagram: tegn det, kør det, og få ladderen', type: 'Værktøj' };
const PIDSIMULATOR: Link = { href: '/pid-simulator/', titel: 'PID-simulator: trinsvar, indstilling og kør selv', type: 'Værktøj' };

const tm: FagData[] = [
  {
    slug: 'anlaeg-til-energiforsyning',
    navn: 'Anlæg til energiforsyning',
    del: 'Varmeproduktion og kraftvarmeproduktion',
    ects: 11,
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
    ects: 9,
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
    del: 'Anlæg for transport af væsker',
    ects: 2.5,
    formelOmraader: ['pumpe', 'strom'],
    omraader: [
      {
        titel: 'Installation og drift',
        formler: ['pu-hyd', 'pu-aksel', 'pu-tryk', 'pu-H', 'pu-Hanlaeg', 'pu-pumpekurve', 'pu-driftspunkt', 'pu-serie', 'pu-parallel', 'pu-npsha', 'pu-npshcheck', 'st-darcy', 'st-enkelt', 'st-systemkurve'],
        begreber: ['loftehojde', 'pumpekurve', 'anlaegskurve', 'driftspunkt', 'statisk', 'tryktab', 'kavitation', 'damptryk', 'NPSHa', 'NPSHr', 'seriepar'],
        stof: ['vand'],
        links: [komponent('centrifugalpumpe', 'Centrifugalpumpe'), note('centrifugalpumper', 'Centrifugalpumper')],
      },
      {
        titel: 'Drift, vedligehold og fejlfinding',
        formler: ['pu-aff1', 'pu-aff2', 'pu-aff3', 'pu-hjul', 'pu-nny', 'pu-droevl', 'pu-reguleringsbesp', 'pu-bep', 'pu-etatot', 'pu-energi', 'pu-sek'],
        begreber: ['affinitet', 'drovling', 'frekvens', 'BEP', 'virkningsgrad', 'taetning', 'pumpefejl'],
      },
    ],
  },
  {
    slug: 'hydraulik-og-pneumatik',
    navn: 'Hydraulik og pneumatik',
    ects: 2,
    formelOmraader: ['hyd', 'komp'],
    omraader: [
      {
        titel: 'Opbygning, drift og vedligehold',
        formler: ['hy-cylF', 'hy-cylFind', 'hy-cylv', 'hy-cylvind', 'hy-diff', 'hy-arealf', 'hy-pumpQ', 'hy-pumpP', 'hy-motM', 'hy-motn', 'hy-akku', 'hy-akkuforf', 'hy-pneuF', 'hy-pneuluft'],
        begreber: ['hyd-tryk', 'cylinder', 'arealforhold', 'difkobling', 'hydpumpe', 'hydmotor', 'trykbegr', 'retningsventil', 'akkumulator', 'trykluftkval', 'normalliter', 'trykforhold'],
        links: [komponent('tandhjulspumpe', 'Tandhjulspumpe')],
      },
      {
        titel: 'Drift, vedligehold og nøgleværdier',
        formler: ['hy-etav', 'hy-etat', 'hy-varme', 'hy-tryktab', 'hy-beta', 'hy-betadef', 'hy-oliealdring', 'hy-tank', 'ko-laek', 'ko-dugpunkt'],
        begreber: ['hydvirk', 'viskositet', 'renhed', 'olieanalyse', 'oliealdring', 'lakage', 'styremaskine', 'trykluftlaek'],
      },
    ],
  },
  {
    slug: 'miljoeteknik-og-renseanlaeg',
    navn: 'Miljøteknik og renseanlæg',
    ects: 1.5,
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
    ects: 2,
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
    ects: 2,
    formelOmraader: ['vedl', 'dyn'],
    omraader: [
      {
        titel: 'Dynamiske NDE-metoder og vedligeholdsstrategi',
        formler: ['vd-acc', 'vd-vfa', 'vd-crest', 'dy-rms', 'vd-1x', 'vd-bpfo', 'vd-bpfi', 'vd-bsf', 'vd-ftf', 'vd-gmf', 'vd-bpf', 'dy-centri', 'dy-ubalance', 'dy-egen', 'dy-kritisk', 'vd-interval', 'vd-mtbf', 'vd-tilg', 'vd-oee'],
        begreber: ['vibration', 'frekvensanalyse', 'envelope', 'lejefrekvens', 'crest', 'ubalance', 'opretning', 'resonans', 'vedligehold', 'tilstandsbaseret', 'pf', 'mtbf', 'mttr', 'tilgaengelighed', 'oee'],
      },
      {
        titel: 'Statiske NDE-metoder og vedligeholdsstrategi',
        formler: ['vd-termo', 'vd-termolast', 'vd-ultralyd', 'vd-visk', 'vd-R', 'vd-rpn', 'vd-risiko', 'vd-nedetid'],
        begreber: ['nde', 'termografi', 'ultralyd', 'hvirvelstrom', 'penetrant', 'magnetpulver', 'endoskopi', 'korrigerende', 'forebyggende', 'paalidelighed', 'fmea', 'nedetid'],
      },
    ],
  },
  {
    slug: 'koeleteknik',
    navn: 'Køleteknik',
    ects: 5,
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
    ects: 5,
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

// Elektroteknik (UV-vejl 140). Rækkefølgen følger vejledningen.
const KORTSLUTNING = ['in-Ik3', 'in-Zkabel', 'in-ZQ', 'in-ZT', 'in-RT', 'in-XT', 'in-Zomregn', 'in-Zsum', 'in-ip', 'in-Sk'];
const TRAFO_MAALING = ['em-trafoIn', 'em-uk', 'em-trafotab', 'in-ur', 'in-ZT', 'in-RT', 'in-XT', 'in-trafofald', 'in-trafoeta', 'in-trafoopt'];
const el: FagData[] = [
  {
    slug: 'elektriske-beregninger',
    navn: 'Elektriske beregninger',
    ects: 9,
    formelOmraader: ['elg', 'ac'],
    omraader: [
      {
        titel: 'Jævnstrømskredsløb',
        formler: ['eg-ohm', 'eg-P', 'eg-PR', 'eg-PU', 'eg-serie', 'eg-parallel', 'eg-deler', 'eg-kirch', 'eg-leder', 'eg-temp', 'eg-energi', 'eg-pris', 'eg-C', 'eg-EC', 'eg-RC', 'eg-afl', 'eg-EL', 'eg-RL', 'eg-batt'],
        begreber: ['resistivitet'],
      },
      { titel: '1-faset vekselspænding og -strøm', formler: ['ac-eff', 'ac-XL', 'ac-XC', 'ac-Z', 'ac-cos', 'ac-res', 'ac-P1', 'ac-trekant', 'ac-Q'], begreber: ['effekt', 'cosphi'] },
      { titel: '3-faset vekselspænding og -strøm', formler: ['ac-stjerne', 'ac-trekantI', 'ac-P3', 'ac-S3', 'ac-nul', 'ac-komp', 'ac-kompC'], begreber: ['effekt', 'cosphi', 'N'], links: [VEKTORDIAGRAM] },
      { titel: 'Målinger i laboratoriet', formler: ['ek-maaleusik', 'ek-relfejl', 'ek-usiksum'] },
    ],
  },
  {
    slug: 'elektriske-maskiner',
    navn: 'Elektriske maskiner',
    ects: 9,
    formelOmraader: ['elmas'],
    omraader: [
      { titel: 'Synkronmaskinen', formler: ['em-sync', 'em-gen'] },
      { titel: '1-faset transformer', formler: ['em-trafo', 'em-trafoI', 'em-trafotab', 'in-ZT', 'in-RT', 'in-XT', 'in-ur', 'in-trafofald', 'in-trafoeta'], begreber: ['uk', 'uR'] },
      { titel: 'Måling på 3-faset transformer', formler: TRAFO_MAALING, begreber: ['uk', 'uR'] },
      { titel: 'Parallelkobling af 3-fasede transformere', formler: ['in-paraS', 'in-paraMax'], begreber: ['uk'] },
      { titel: 'Roterende elektriske maskiner', formler: ['em-sync', 'em-slip', 'em-Pmotor', 'em-M', 'em-dcmotor', 'em-ie'] },
      { titel: 'Synkrongenerator', formler: ['em-gen', 'ac-P3', 'ac-Q'], begreber: ['effekt', 'cosphi'] },
      { titel: 'Kortslutningsmotor', formler: ['em-slip', 'em-Imotor', 'em-M', 'em-Mstart', 'em-motorstartI', 'ac-sd'], begreber: ['startstrom', 'fuldlast', 'ydstart'] },
    ],
  },
  {
    slug: 'relaeteknik',
    navn: 'Relæteknik',
    ects: 1,
    formelOmraader: [],
    omraader: [{ titel: 'Små styringer', formler: ['ac-sd'], begreber: ['kontaktor', 'motorvaern', 'ydstart'] }],
  },
  {
    slug: 'elektroteknik-og-spaendingsfald',
    navn: 'Elektroteknik og spændingsfald i distributionsanlæg',
    ects: 5,
    formelOmraader: ['ac', 'inst'],
    omraader: [
      { titel: 'Spændingstransienter og elektromagnetisk interferens' },
      { titel: 'Solcelleanlæg' },
      { titel: 'Frekvensomformer', formler: ['ek-ensret', 'ek-3fens', 'ek-ripple', 'ac-thd', 'em-vf', 'em-besp'], begreber: ['harmoniske'] },
      {
        titel: '3-fasede belastninger',
        formler: ['ac-P3', 'ac-S3', 'ac-Q', 'ac-nul', 'in-ufald1', 'in-ufald3', 'in-tvaersnit', 'in-maxLufald', 'in-tab'],
        begreber: ['effekt', 'cosphi', 'spfald', 'resistivitet', 'energitab'],
        links: [VEKTORDIAGRAM],
      },
    ],
  },
  {
    slug: 'skibshovedfordelingsanlaeg',
    navn: 'Skibshovedfordelingsanlæg',
    ects: 1,
    formelOmraader: [],
    omraader: [{ titel: 'Skibshovedfordelingsanlæg', formler: ['in-isomodst'], begreber: ['TN', 'TT', 'IT', 'IMD', 'forstefejl', 'andenfejl'] }],
  },
  {
    slug: 'elektriske-installationer',
    navn: 'Elektriske installationer',
    ects: 15,
    formelOmraader: ['inst'],
    omraader: [
      { titel: 'Bekendtgørelser, standarder og autorisationskravet' },
      { titel: 'Valg af materiel: kabler, sikringer og afbrydere', begreber: ['In', 'gG', 'aM', 'MCB', 'MCCB', 'lastadskiller', 'RCD', 'brydeevne', 'strombegr', 'isolering', 'lederm'] },
      {
        titel: 'Kablers strømværdi og belastning',
        formler: ['in-IB', 'in-samtid', 'in-kabeltemp', 'in-3h'],
        begreber: ['IB', 'Iz', 'betingelser', 'I2', 'korrektion', 'forlaegning', 'isolering', 'lederm', 'samtidighed', 'parallel', 'harmoniske'],
      },
      {
        titel: 'Kortslutningsstrømme og kortslutningsbeskyttelse',
        formler: KORTSLUTNING,
        begreber: ['Ip', 'Ik', 'Ik3', 'Ikmin', 'stodstrom', 'kappa', 'DCled', 'cfaktor', 'Sk', 'Znet', 'uk', 'uR', 'RX', 'generatorfjern', 'kS', 'kfaktor', 'adiabatisk', 'I2t'],
      },
      { titel: 'Spændingsfald', formler: ['in-ufald1', 'in-ufald3', 'in-tvaersnit', 'in-maxLufald', 'in-motorstart', 'in-tab'], begreber: ['spfald', 'spaendingsdyk', 'resistivitet', 'energitab'] },
      {
        titel: 'Fejlbeskyttelse i TN, TT og IT',
        formler: ['in-Ia', 'in-maxL', 'in-jord', 'in-RAmax'],
        begreber: ['grundbeskyttelse', 'fejlbeskyttelse', 'automatiskafb', 'Zs', 'Ief', 'U0', 'UB', 'udsat', 'fremmed', 'Ia', 'udkoblingstid', 'RCD', 'TN', 'TT', 'IT', 'forstefejl', 'andenfejl', 'IMD'],
      },
      { titel: 'Jording og potentialudligning', formler: ['in-jordspyd', 'in-jordbaand'], begreber: ['PE', 'PEN', 'N', 'RA', 'hovedjord', 'jordingsleder', 'potentialudligning', 'supplerende', 'udligningsleder'] },
      { titel: 'Fasekompensering', formler: ['ac-komp', 'ac-kompC', 'in-IC', 'in-trin', 'in-resharm'], begreber: ['cosphi', 'effekt'] },
      { titel: 'Installation til motorer og maskiner', formler: ['em-Imotor', 'em-motorstartI', 'ac-sd', 'in-motorstart'], begreber: ['startstrom', 'fuldlast', 'motorvaern', 'kontaktor', 'ydstart'] },
      { titel: 'Tavler', formler: ['in-tyngde'], begreber: ['forsyning'] },
      { titel: 'Selektivitet', formler: ['in-selekt'], begreber: ['selektivitet', 'smeltetid', 'virtueltid', 'lysbuetid', 'brydetid', 'I2ts', 'I2ta', 'I2tL', 'Ic'] },
      { titel: 'Afprøvning og idriftsættelse', formler: ['in-isomodst'], begreber: ['RCD', 'RA', 'Ik'] },
      { titel: 'Maskinsikkerhed: elektrisk udstyr på maskiner' },
    ],
  },
  {
    slug: 'forsyningsanlaeg',
    navn: 'Forsyningsanlæg',
    ects: 5,
    formelOmraader: ['inst'],
    omraader: [
      { titel: 'Produktions-, transmissions- og distributionsanlæg' },
      { titel: 'Bekendtgørelser om sikkerhed ved elektriske anlæg' },
      { titel: 'Valg af distributionstransformer og paralleldrift', formler: ['em-trafovalg', 'em-trafoIn', 'em-uk', 'in-paraS', 'in-paraMax', 'in-trafofald', 'in-trafoeta', 'in-trafoopt'], begreber: ['uk'] },
      { titel: 'Kabler i distributionsnettet', formler: ['in-IB', 'in-ufald3', 'in-tvaersnit', ...KORTSLUTNING], begreber: ['Iz', 'spfald', 'kS', 'kfaktor', 'adiabatisk'] },
      { titel: 'Beskyttelse af distributionstransformere og relæindstilling', formler: ['in-SM', 'in-relae', 'in-IDMT'], begreber: ['HSP', 'relae', 'CT'] },
      { titel: 'Selektivitet i distributionsnettet', formler: ['in-selekt', 'in-IDMT'], begreber: ['selektivitet', 'relae'] },
      { titel: 'Måletransformere', formler: ['in-SM', 'in-SpT'], begreber: ['CT'] },
      { titel: 'Jording i højspændingsanlæg', formler: ['in-IE', 'in-petersen', 'in-UE', 'in-UEkrav'], begreber: ['jordslutning', 'petersen', 'symkomp', 'EPR', 'UB'] },
      { titel: 'Kobling og jording i højspændingsanlæg' },
    ],
  },
];

const aut: FagData[] = [
  {
    slug: 'procesanalyse-og-automation',
    navn: 'Procesanalyse og automation',
    ects: 15,
    formelOmraader: ['reg', 'elek'],
    omraader: [
      { titel: 'Styring og regulering', begreber: ['styring-regulering', 'sloejfe', 'kombinatorisk', 'sekvens'] },
      { titel: 'PLC: opbygning, virkemåde og programmering', formler: ['rg-raw'], begreber: ['plc', 'scantid', 'ladder', 'fbd', 'boolesk', 'sandhedstabel', 'karnaugh', 'setreset', 'flanke', 'timer-taeller', 'watchdog'] },
      { titel: 'Fasediagrammer og sekvensstyring', begreber: ['fasediagram', 'sekvensdiagram', 'sekvens', 'grafcet'], links: [FASEDIAGRAM] },
      { titel: 'Digitale og analoge signaler', formler: ['ek-420', 'ek-420inv', 'ek-010', 'ek-adc', 'rg-raw', 'rg-loop', 'rg-namur'], begreber: ['digitalanalog', 'standardsignal', 'adda', 'skalering'] },
      { titel: 'SRO, dataopsamling og datakommunikation', formler: ['rg-scan'], begreber: ['scada', 'hmi', 'feltbus', 'alarm-trend', 'datalogger'] },
      {
        titel: 'Målinger og følere',
        formler: ['ek-pt100', 'ek-cvd', 'ek-tk', 'ek-flowmag', 'rg-niveau', 'ek-maaleusik', 'ek-relfejl', 'ek-usiksum'],
        begreber: ['foeler', 'maaleomraade', 'noejagtighed', 'pt100', 'trykmaaling', 'flowmaaling', 'niveaumaaling'],
        links: [komponent('temperaturfoeler', 'Temperaturføler'), komponent('tryktransmitter', 'Tryktransmitter'), komponent('niveautransmitter', 'Niveautransmitter')],
      },
      {
        titel: 'Procesanalyse: trinsvar og systemtyper',
        formler: ['rg-K', 'rg-Kpeng', 'rg-1orden', 'rg-1ordendod', 'rg-smith', 'rg-smithL', 'rg-integr', 'rg-tank', 'rg-tautemp', 'rg-opvarm', 'rg-OS2', 'rg-ts'],
        begreber: ['trinsvar', 'doedtid', 'tidskonstant', 'ordenssystem', 'selvregulerende', 'indsvingning', 'forstyrrelse'],
        links: [PIDSIMULATOR],
      },
      { titel: 'Regulatortyper', formler: ['rg-P', 'rg-Xp', 'rg-PI', 'rg-Dled', 'rg-ess'], begreber: ['regsloejfe', 'pv-sp', 'udgangssignal', 'direkte-invers', 'onoff', 'trestilling', 'p-reg', 'xp', 'offset', 'i-led', 'd-led', 'pid', 'windup'], links: [PIDSIMULATOR] },
      { titel: 'Indstilling af regulatorer', formler: ['rg-zn', 'rg-znTi', 'rg-znPID', 'rg-zntrin', 'rg-zntrinTi', 'rg-simc', 'rg-simcTi', 'rg-lambda', 'rg-overshoot', 'rg-dekay'], begreber: ['ziegler', 'heilmann', 'indsvingning'], links: [PIDSIMULATOR] },
      { titel: 'Kaskade, feedforward og andre reguleringsformer', begreber: ['kaskade', 'forholdsreg', 'feedforward', 'dosispause'] },
      {
        titel: 'Ventiler og andre handleorganer',
        formler: ['rg-kvs', 'rg-autoritet', 'rg-ligepct'],
        begreber: ['handleorgan', 'regventil', 'ventilkar', 'kv'],
        links: [komponent('reguleringsventil', 'Reguleringsventil'), komponent('aktuator', 'Aktuator')],
      },
      { titel: 'P&I-diagrammer og blokdiagrammer', begreber: ['pid-diagram', 'instrumentbet', 'blokdiagram'] },
    ],
  },
];

export const fag: Fag[] = [
  ...tm.map((f) => ({ ...f, modul: 'TM' as const })),
  ...el.map((f) => ({ ...f, modul: 'El' as const })),
  ...aut.map((f) => ({ ...f, modul: 'Aut' as const })),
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

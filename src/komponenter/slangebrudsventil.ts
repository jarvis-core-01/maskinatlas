// Slangebrudsventil (ledningsbrudsikring) HAWE LB 3 G: husversionen med indskruningspatronen LB 3 C, tegnet efter HAWE's
// produktdokumentation D 6990 (12-2026, 1.4): patronens gevind, længder, plade, hulkreds og huller og kontramøtrikkernes
// nøglevidde (4.1), husets gevind, længde, gevinddybde og nøglevidde (4.2), monteringshullet for patronen (4.2.1) og
// spalten i eksemplet for indstillingen (5.3.1). Patrontegningen i 4.1 er målfast, så fjederen, pladens og møtrikkernes
// plads på bolten er målt op på den.
// Huset ligger langs x med tilslutning F (slangesiden) ved x = 0 og B (cylindersiden) ved x = L. Patronen er skruet ind
// fra F; pladen sidder på B-siden af den. Snittet går gennem aksen (planet z = 0), og forsiden er skåret væk.
import type * as THREE from 'three';
import { fjeder, halvblok, materialer, modUret, sekskant, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet. Mål i mm.
const G_D = 20.955; // G 1/2: gevindets yderdiameter (patron og hus)
const L = 65; // husets længde
const L_GEVIND = 14; // husets gevinddybde for tilslutningerne
const SW_HUS = 27;
const PATRON = { L: 25, l: 12.1, d: 15, d1: 4.5, LK: 13, SW: 7 }; // patronen LB 3 C
const HUL = { D: 18.7, t: 30, t1: 45 }; // monteringshullet: boring, dybde til gevindets ende og til boringens ende
const S = 1.3; // spalten mellem patron og plade i eksemplet (udløseflow omtrent femoghalvtreds liter i minuttet)
// Antaget og målt op på patrontegningen (4.1), som er målfast
const R_BOLT = 2; // bolten (M4, møtrikkernes nøglevidde er syv)
const T_PLADE = 1.5;
const T_MØTRIK = 2.8;
const R_GENNEM = 6; // boringen mellem kammeret og B-tilslutningen
const MØTRIK_HJØRNE = PATRON.SW / Math.sqrt(3);
// Afledt: patronen sidder med gevindets ende ved t
const X_PATRON = HUL.t - PATRON.l; // patronens forside (mod F)
const X_BAG = HUL.t; // patronens bagside: sædet for pladen

export const slangebrudsventil: Komponent = {
  id: 'slangebrudsventil',
  titel: 'Slangebrudsventil',
  beskrivelse: 'Slangebrudsventil skåret op: en plade holdes fri af en fjeder, så olien kan løbe begge veje. Springer slangen, løber olien ud af cylinderen så hurtigt, at pladen smækker i mod patronens huller, og lasten bliver stående.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'Line rupture protection valve type LB (product documentation)',
    udgiver: 'HAWE Hydraulik',
    udgave: 'D 6990, 12-2026, 1.4',
    url: 'https://productfinder.hawe.com/downloads/D6990-en.pdf',
    model: 'LB 3 G med patronen LB 3 C',
    maal: [
      'Patronens gevind, samlede længde og gevindlængde, pladens diameter, hullernes antal, diameter og hulkreds og kontramøtrikkernes nøglevidde',
      'Husets gevind, længde, gevinddybde og nøglevidde',
      'Monteringshullet for patronen: boringens diameter og dybden til gevindets ende og til boringens ende',
      'Spalten mellem patron og plade i eksemplet for indstillingen',
    ],
    antaget: [
      'Fjederen, pladens tykkelse og møtrikkernes plads på bolten er målt op på patrontegningen, som er målfast',
      'Boringen mellem kammeret og B-tilslutningen og husets sekskant uden affasninger',
      'Gevindene er vist som glatte boringer med gevindets yderdiameter efter ISO-normen for rørgevind',
      'Bolten gennem patronen er antaget til at passe til møtrikkerne (metrisk fire mm) og har et lavt hoved på patronens forside',
      'Pladen er vist uden den lille dyse, som en variant har',
    ],
    stykliste: 'Beskrivelsen af ventilen i databladet: hus, patron, plade, fjeder og kontramøtrikker',
  },
  dele: [
    { navn: 'Hus', label: 'slb_hus' },
    { navn: 'Indskruningspatron', label: 'slb_patron' },
    { navn: 'Plade', label: 'slb_plade' },
    { navn: 'Fjeder', label: 'slb_fjeder' },
    { navn: 'Kontramøtrikker', label: 'slb_moetrik' },
  ],
  labels: [
    { id: 'slb_hus', lag: 'dele', gruppe: 'Ventil', navn: 'Hus', def: 'Huset af stål skrues mellem cylinderen og slangen. B vender mod cylinderen, F mod slangen. Ventilen sidder så tæt på cylinderen som muligt, så den beskytter hele ledningen op til retningsventilen.' },
    { id: 'slb_patron', lag: 'dele', gruppe: 'Ventil', navn: 'Patron med huller', def: 'Patronen er skruet ind i huset. Olien løber gennem en krans af huller, og patronens bagside er sædet, pladen lukker mod.' },
    { id: 'slb_plade', lag: 'dele', gruppe: 'Ventil', navn: 'Plade', def: 'En tynd plade, der kan glide på bolten. Normalt står den med en smal spalte ud for hullerne, så olien kan løbe forbi i begge retninger.' },
    { id: 'slb_fjeder', lag: 'dele', gruppe: 'Ventil', navn: 'Fjeder', def: 'Fjederen holder pladen fri af patronen. Først når olien strømmer så hurtigt, at kraften på pladen bliver større end fjederkraften, lukker den.' },
    { id: 'slb_moetrik', lag: 'dele', gruppe: 'Ventil', navn: 'Kontramøtrikker', def: 'To møtrikker spændt mod hinanden bestemmer spalten. Møtrikkerne løsnes, spalten stilles med to ens søgeblade, møtrikkerne spændes let, bladene tages ud, og møtrikkerne låses mod hinanden. En større spalte giver et større udløseflow.' },
    { id: 'slb_udloes', lag: 'tryk', navn: 'Udløseflow', symbol: 'Q', enhed: 'l/min', def: 'Det flow fra cylinderen, hvor pladen smækker i. Det sættes omkring halvanden gang det største returflow ved håndbetjente retningsventiler og omkring det dobbelte ved magnetventiler. Et trykstød, når retningsventilen skifter, kan ellers lukke den ved en fejl.' },
    { id: 'slb_brud', lag: 'tryk', navn: 'Slangebrud', def: 'Springer slangen, falder trykket på F-siden, og olien fra cylinderen løber ud med et stort flow. Pladen lukker straks, og cylinderen og lasten står stille. Ventilen er ikke lavet til at lukke igen og igen: efter et brud skal den efterses og skiftes, hvis trykstødet kan have skadet den.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 25; // 1 enhed = 25 mm
    const gruppe = new T.Group();
    gruppe.position.x = -mm(L / 2);
    const helt = m.hus.clone();
    helt.clippingPlanes = [];
    const rG = G_D / 2;

    // Huset: sekskant med fladerne op og ned; boringerne langs x
    const hjørne = SW_HUS / Math.sqrt(3);
    const radius = (x: number) => (x < HUL.t ? rG : x < HUL.t1 ? HUL.D / 2 : x < HUL.t1 + 1.5 ? HUL.D / 2 - ((x - HUL.t1) * (HUL.D / 2 - R_GENNEM)) / 1.5 : x < L - L_GEVIND ? R_GENNEM : rG);
    gruppe.add(halvblok(T, {
      x: [0, mm(L)], y: [-mm(SW_HUS / 2), mm(SW_HUS / 2)], tykkelse: mm(hjørne), trin: mm(0.25),
      dybde: (u, v) => {
        const r = radius(u / mm(1));
        const y = v / mm(1);
        return mm(Math.abs(y) < r ? Math.sqrt(r * r - y * y) : 0);
      },
      bag: (u, v) => mm(hjørne - (Math.abs(v / mm(1)) * (hjørne - SW_HUS / (2 * Math.sqrt(3)))) / (SW_HUS / 2)),
    }, helt));

    // Patronen: gevinddel med en krans af seks huller og et hul til bolten, trukket langs x
    const form = new T.Shape().absarc(0, 0, mm(rG), 0, 2 * Math.PI, false);
    form.holes.push(new T.Path().absarc(0, 0, mm(R_BOLT + 0.1), 0, 2 * Math.PI, true));
    for (let i = 0; i < 6; i++) {
      const v = Math.PI / 2 + (i * Math.PI) / 3; // et hul foroven og et forneden ligger i snittet
      form.holes.push(new T.Path().absarc(mm((-PATRON.LK / 2) * Math.cos(v)), mm((PATRON.LK / 2) * Math.sin(v)), mm(PATRON.d1 / 2), 0, 2 * Math.PI, true));
    }
    const patron = new T.Mesh(new T.ExtrudeGeometry(modUret(T, form, 48), { depth: mm(PATRON.l), bevelEnabled: false, curveSegments: 48 }), m.staalSnit);
    patron.rotation.y = Math.PI / 2; // ekstruderingen → x; formens u → −z, v → y
    patron.position.x = mm(X_PATRON);
    gruppe.add(patron);
    // Bolten med hovedet på patronens forside (vist hel)
    const bolt = new T.Mesh(new T.CylinderGeometry(mm(R_BOLT), mm(R_BOLT), mm(PATRON.L), 16), m.staal);
    bolt.rotation.z = Math.PI / 2;
    bolt.position.x = mm(X_PATRON + PATRON.L / 2);
    const hoved = new T.Mesh(new T.CylinderGeometry(mm(3.4), mm(3.4), mm(1.6), 20), m.staal);
    hoved.rotation.z = Math.PI / 2;
    hoved.position.x = mm(X_PATRON - 0.8);
    gruppe.add(bolt, hoved);
    // Kontramøtrikkerne (målt op på tegningen: lige bag pladens åbne plads)
    const xMøtrik = X_BAG + S + T_PLADE + 0.2;
    for (let i = 0; i < 2; i++) {
      const mø = sekskant(T, mm(MØTRIK_HJØRNE), 0, mm(T_MØTRIK), m.staal, mm(R_BOLT));
      mø.rotation.y = Math.PI / 2;
      mø.position.x = mm(xMøtrik + i * (T_MØTRIK + 0.15));
      gruppe.add(mø);
    }
    // Pladen (glider på bolten) og fjederen mellem patronens bagside og pladen
    const plade = new T.Mesh(new T.CylinderGeometry(mm(PATRON.d / 2), mm(PATRON.d / 2), mm(T_PLADE), 48), m.staalSnit);
    plade.rotation.z = Math.PI / 2;
    gruppe.add(plade);
    const fjederGruppe = new T.Group();
    fjederGruppe.position.x = mm(X_BAG);
    const f = fjeder(T, mm(3.6), mm(0.35), 0, mm(S), 2.5, m.fjeder);
    f.rotation.y = Math.PI / 2; // fjederens akse z → x
    fjederGruppe.add(f);
    gruppe.add(fjederGruppe);
    const sætPlade = (åben: number) => {
      const x0 = X_BAG + S * åben;
      plade.position.x = mm(x0 + T_PLADE / 2);
      fjederGruppe.scale.x = Math.max(0.05, åben);
    };

    // Olien: fra cylinderen ind ad B, gennem kammeret, rundt om pladen og gennem hullerne i patronen ud ad F
    const P = (pk: [number, number][]) => pk.map(([x, y]) => [mm(x), mm(y), mm(0.6)] as [number, number, number]);
    const strøm = strømbånd(T, [1, -1].map((s) => P([
      [L + 8, 3 * s], [L - 6, 3 * s], [HUL.t1 + 2, 4 * s], [xMøtrik + 3, 8.4 * s], [X_BAG + 1, 8.4 * s], [X_BAG - 1, 6.5 * s],
      [X_PATRON + 6, 6.5 * s], [X_PATRON + 1, 6.5 * s], [X_PATRON - 6, 5 * s], [-8, 4.5 * s],
    ])), { start: TRYKFARVER.høj, midt: TRYKFARVER.midt, slut: TRYKFARVER.lav, midtVed: 0.5, radius: mm(0.9), fart: 0.3, antal: 18, opacitet: 0.9 });
    gruppe.add(strøm.gruppe);

    // Forløbet: normal drift, så springer slangen (flowet bliver stort), pladen smækker i, og olien står stille; til sidst
    // udlignes trykket, og fjederen åbner pladen igen
    const PERIODE = 9;
    const tilstand = (t: number) => {
      const τ = t % PERIODE;
      if (τ < 5) return { åben: 1, fart: 1 };
      if (τ < 5.5) return { åben: 1 - (τ - 5) / 0.5, fart: 3 };
      if (τ < 8) return { åben: 0, fart: 0 };
      return { åben: Math.min(1, τ - 8), fart: 0 };
    };
    let tStrøm = 0;
    let tSidst = 0;
    sætPlade(1);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x - L / 2), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        slb_hus: p(52, SW_HUS / 2 - 2),
        slb_patron: p(X_PATRON + 4, -(PATRON.LK / 2 + PATRON.d1 / 2 + rG) / 2),
        slb_plade: p(X_BAG + S + T_PLADE / 2, -PATRON.d / 2 + 0.6),
        slb_fjeder: p(X_BAG + S / 2, 3.6),
        slb_moetrik: p(xMøtrik + T_MØTRIK, 0, PATRON.SW / 2),
        slb_udloes: p(HUL.t1 + 4, 4, 0.6),
        slb_brud: p(-4, 4.5, 0.6),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [1.1, 1.25, 3.9], mål: [0, 0, -0.05] },
      opdater(t) {
        const { åben, fart } = tilstand(t);
        tStrøm += (t - tSidst) * fart;
        tSidst = t;
        sætPlade(åben);
        strøm.gruppe.visible = fart > 0;
        strøm.opdater(tStrøm);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        F: { punkt: p(0, 0), retning: new T.Vector3(-1, 0, 0), dn: 15 },
        B: { punkt: p(L, 0), retning: new T.Vector3(1, 0, 0), dn: 15 },
      },
    };
  },
};

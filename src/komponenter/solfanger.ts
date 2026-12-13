// Solfanger (plan solvarmefanger) Green Planet Delta 2.0, tegnet efter prøvningsrapporten fra IGTE/TZS, Universität
// Stuttgart (21COL1590OEM04/1, 31.07.2023), afsnit 1 "Beschreibung des Sonnenkollektors": ydermål, ramme og bagplade af
// aluminium, fire tilslutninger af kobberrør, harpeabsorber af aluminiumsplade på kobberrør (absorberrørenes mål, antal
// og deling og samlerørenes mål), glassets tykkelse, aperturen og isoleringen bag og i siderne. Virkningsgraden og
// varmetabskoefficienten fra afsnit 2.
// Solfangeren ligger med glasset opad og længden langs x; samlerørene ligger langs z ved enderne. Som i producenternes
// udsnit er glasset fjernet i hjørnet x < 0, z > 0 og absorberpladen i et mindre hjørne, så harpen og det nederste
// samlerør med tilløbet ligger frit: de rør,
// der ligger frit, er skåret op på langs, så solvæsken kan ses. Kassen med isolering og ramme er hel.
import type * as THREE from 'three';
import { drej, materialer, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra prøvningsrapporten. Mål i mm.
const L = 2006; // længde
const B = 1007; // bredde
const H = 85; // højde
const APERTUR = { l: 1941, b: 942 }; // aperturen (bestemt af prøvelaboratoriet)
const GLAS_T = 3.2; // glassets tykkelse
const ABS_T = 0.4; // absorberpladens tykkelse
const RØR = { d: 8, s: 0.4, antal: 9, deling: 95 }; // absorberrørene
const SAMLER = { d: 22, s: 0.7 }; // samlerørene
const ISO = { bag: 30, side: 15 }; // isoleringens tykkelse bag og i siderne
// Antaget
const RAMME_T = 1.6; // rammeprofilets godstykkelse
const LÆBE = (B - APERTUR.b) / 2; // rammens læbe over glasset (samme mål i længden: (L − apertur) / 2)
const BAG = { v0: 1.6, t: 0.8 }; // bagpladen ligger på rammens bundflange
const V_ISO = BAG.v0 + BAG.t + ISO.bag; // isoleringens overside
const V_RØR = V_ISO + SAMLER.d / 2 + 0.6; // rørenes akse lige over isoleringen
const V_ABS = V_RØR + RØR.d / 2; // absorberpladens underside: pladen er svejst oven på rørene
const GLAS = { v0: 78.4 }; // glassets underside (ligger på en tætningsliste på rammens hylde)
const X_SAMLER = L / 2 - 45; // samlerørenes akse fra midten
const STUDS = 42; // tilslutningerne stikker så langt ud af rammen
const HX = L / 2;
const HZ = B / 2;
const UD = { x: 300, z: 50 }; // absorberpladen er fjernet, hvor x < −UD.x og z > UD.z
const RØR_Z = Array.from({ length: RØR.antal }, (_, k) => (k - (RØR.antal - 1) / 2) * RØR.deling);

export const solfanger: Komponent = {
  id: 'solfanger',
  titel: 'Solfanger',
  beskrivelse: 'Plan solfanger med et hjørne skåret væk: under glasset sidder en blå, selektiv absorberplade svejst på en harpe af kobberrør. Solvæsken løber ind i det ene samlerør, gennem absorberrørene og ud af det andet, mens isolering og glas holder på varmen.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'Prüfbericht Wärmeleistung eines Sonnenkollektors, Delta 2.0',
    udgiver: 'IGTE/TZS, Universität Stuttgart (for Green Planet)',
    udgave: '21COL1590OEM04/1, 31.07.2023',
    url: 'https://www.igte.uni-stuttgart.de/prueftaetigkeiten/SaSo/pdfs/21COL1590OEM04_1.pdf',
    model: 'Green Planet Delta 2.0',
    maal: [
      'Solfangerens længde, bredde og højde og aperturen',
      'Rammen og bagpladen af aluminium og de fire tilslutninger af kobberrør',
      'Absorberen: aluminiumsplade svejst på kobberrør som en harpe, pladens tykkelse og absorberrørenes mål, antal og deling',
      'Samlerørenes mål',
      'Glassets tykkelse og prismeoverfladen på indersiden',
      'Glasulden bag absorberen og i siderne og dens tykkelse',
      'Virkningsgraden ved nul temperaturforskel og varmetabskoefficienten',
    ],
    antaget: [
      'Rammeprofilets form og godstykkelse: en ydervæg med bundflange, en hylde under glasset og en læbe over glassets kant så bred, at aperturen passer',
      'Tætningslisterne over og under glasset',
      'Udsnittet: glasset er fjernet i det ene hjørne og absorberpladen i et mindre hjørne, så rørene ligger frit',
      'Højden af rørene, absorberen og glasset i rammen: rørene ligger lige over isoleringen, og glasset ligger under rammens læbe',
      'Samlerørenes afstand fra enderne og hvor langt tilslutningerne stikker ud',
      'Sideisoleringens højde',
    ],
    stykliste: 'Beskrivelsen af solfangeren i prøvningsrapporten',
  },
  dele: [
    { navn: 'Ramme', label: 'sf_ramme' },
    { navn: 'Bagplade', label: 'sf_ramme' },
    { navn: 'Tilslutninger', label: 'sf_tilslutning' },
    { navn: 'Absorberplade', label: 'sf_absorber' },
    { navn: 'Absorberrør', label: 'sf_absorberroer' },
    { navn: 'Samlerør', label: 'sf_samleroer' },
    { navn: 'Transparent dækning', label: 'sf_glas' },
    { navn: 'Varmeisolering bag og i siderne', label: 'sf_isolering' },
  ],
  labels: [
    { id: 'sf_ramme', lag: 'dele', gruppe: 'Kasse', navn: 'Ramme og bagplade', def: 'Rammen af aluminiumsprofiler er nittet sammen, og bagpladen af aluminium lukker kassen bagtil. Rammens læbe holder glasset fast og afgrænser aperturen: den del af glasset, solen kan nå absorberen igennem.' },
    { id: 'sf_glas', lag: 'dele', gruppe: 'Kasse', navn: 'Solglas', def: 'Hærdet glas med meget lidt jern, så det lukker næsten alt sollyset igennem. Det holder den varme luft inde over absorberen og stopper det meste af den varmestråling, absorberen sender ud. Indersiden er prismeformet.' },
    { id: 'sf_isolering', lag: 'dele', gruppe: 'Kasse', navn: 'Isolering', def: 'Glasuld bag absorberen og langs siderne holder på varmen. Den skal tåle den høje temperatur, absorberen får, når anlægget står stille i solskin.' },
    { id: 'sf_absorber', lag: 'dele', gruppe: 'Absorber', navn: 'Absorberplade', def: 'En tynd aluminiumsplade med en blå, selektiv belægning. Den optager næsten al sollyset, men udsender kun lidt varmestråling, og leder varmen videre til rørene, som den er lasersvejst fast på.' },
    { id: 'sf_absorberroer', lag: 'dele', gruppe: 'Absorber', navn: 'Absorberrør', def: 'Tynde kobberrør under pladen, der løber parallelt mellem de to samlerør som strengene i en harpe. Solvæsken deler sig mellem dem og henter varmen fra pladen.' },
    { id: 'sf_samleroer', lag: 'dele', gruppe: 'Absorber', navn: 'Samlerør', def: 'Et tykkere kobberrør i hver ende fordeler solvæsken til absorberrørene og samler den igen. De ender i tilslutningerne i rammens sider.' },
    { id: 'sf_tilslutning', lag: 'dele', gruppe: 'Absorber', navn: 'Tilslutninger', def: 'Samlerørene stikker ud gennem rammen i alle fire hjørner. Så kan flere solfangere kobles sammen side om side, og de frie ender lukkes eller sluttes til fremløb og retur.' },
    { id: 'sf_solvaeske', lag: 'tryk', navn: 'Solvæske', def: 'En blanding af vand og frostvæske, så anlægget tåler frost. Den kommer kold ind i det ene samlerør, bliver varmet i absorberrørene og løber varm ud af det andet. Tilløbet sidder forneden, når solfangeren er monteret.' },
    { id: 'sf_stagnation', lag: 'tryk', navn: 'Stilstandstemperatur', symbol: 'ϑ_stg', enhed: '°C', def: 'Står pumpen stille i fuld sol, bliver absorberen så varm, at solvæsken koger. Anlægget skal have en ekspansionsbeholder, der kan tage dampen.' },
    { id: 'solindstraaling', lag: 'effekt', begreb: 'solindstraaling', def: 'Den effekt fra solen, der rammer solfangeren pr. kvadratmeter. Den består af direkte stråling fra solen og diffus stråling fra himlen.' },
    { id: 'sf_virkningsgrad', lag: 'effekt', navn: 'Optisk virkningsgrad', symbol: 'η₀', def: 'Den del af solindstrålingen, solfangeren afleverer til solvæsken, når væsken har samme temperatur som luften. Glasset og absorberen tager hver en lille del.' },
    { id: 'sf_varmetab', lag: 'effekt', navn: 'Varmetabskoefficient', symbol: 'a₁', enhed: 'W/(m²·K)', def: 'Hvor meget varme solfangeren taber pr. kvadratmeter og pr. grad, solvæsken i middel er varmere end luften. Jo varmere solvæsken skal være, jo større bliver tabet, og jo lavere bliver virkningsgraden.' },
  ],
  byg(T): Model {
    const m = materialer(T);
    const mm = (x: number) => x / 500; // 1 enhed = 500 mm
    // Udsnittene: glasset fjernes, hvor x < 0 og z > 0, absorberpladen, hvor x < −UD.x og z > UD.z
    const hjørne = (x: number, z: number) => [new T.Plane(new T.Vector3(1, 0, 0), mm(x)), new T.Plane(new T.Vector3(0, 0, -1), mm(z))];
    const skåret = (mat: THREE.Material, planer: THREE.Plane[]) => {
      const ny = mat.clone();
      ny.clippingPlanes = planer;
      ny.clipIntersection = true;
      return ny;
    };
    const glasMat = skåret(m.glas, hjørne(0, 0));
    glasMat.opacity = 0.12;
    (glasMat as THREE.MeshStandardMaterial).roughness = 0.3;
    const absMat = skåret(m.absorber, hjørne(UD.x, UD.z));
    // Rør, der ligger frit i udsnittet, er skåret op foroven: drejede rør med kilen y > 0 fjernet
    const ÅBEN: Kile = [0, Math.PI];
    const åbentRør = (langs: 'x' | 'z', a: number, b: number, fast: number, rInd: number, rUd: number, mat: THREE.Material) => {
      const g = new T.Group();
      if (langs === 'x') {
        g.rotation.y = Math.PI / 2; // lokal z → x, lokal x → −z, lokal y → y
        g.position.set(0, mm(V_RØR), mm(fast));
      } else {
        g.position.set(mm(fast), mm(V_RØR), 0);
      }
      g.add(drej(T, [[rInd, a], [rUd, a], [rUd, b], [rInd, b]].map(([r, z]) => [mm(r), mm(z)] as [number, number]), mat, { kile: ÅBEN, segmenter: 24 }));
      gruppe.add(g);
      return g;
    };
    const gruppe = new T.Group();

    // Et profil (u ind fra kassens yderside, v op) trukket langs de fire sider af kassen. Siderne overlapper i hjørnerne.
    const langsSiderne = (pkt: [number, number][], mat: THREE.Material) => {
      const form = new T.Shape(pkt.map(([u, v]) => new T.Vector2(u, v)));
      const sider = [
        { langs: 'x', s: 1 }, { langs: 'x', s: -1 }, { langs: 'z', s: 1 }, { langs: 'z', s: -1 },
      ] as const;
      for (const { langs, s } of sider) {
        const længde = langs === 'x' ? L : B;
        const geo = new T.ExtrudeGeometry(form, { depth: mm(længde), bevelEnabled: false, curveSegments: 4 });
        geo.scale(mm(1), mm(1), 1);
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const u = pos.getX(i) / mm(1);
          const v = pos.getY(i) / mm(1);
          const w = pos.getZ(i) / mm(1) - længde / 2;
          if (langs === 'x') pos.setXYZ(i, mm(w), mm(v), mm(s * (HZ - u)));
          else pos.setXYZ(i, mm(s * (HX - u)), mm(v), mm(w));
        }
        // Spejles profilet, vender trekanterne om: byt to hjørner, så fladerne vender rigtigt (det kræver snitfladerne)
        const spejlet = langs === 'x' ? s < 0 : s > 0;
        if (spejlet) {
          for (let i = 0; i < pos.count; i += 3) {
            const a = [pos.getX(i + 1), pos.getY(i + 1), pos.getZ(i + 1)];
            pos.setXYZ(i + 1, pos.getX(i + 2), pos.getY(i + 2), pos.getZ(i + 2));
            pos.setXYZ(i + 2, a[0], a[1], a[2]);
          }
        }
        geo.computeVertexNormals();
        gruppe.add(new T.Mesh(geo, mat));
      }
    };
    // Plade i højden v0..v1 over rektanglet [x0, x1] × [z0, z1]
    const plade = (x0: number, x1: number, z0: number, z1: number, v0: number, v1: number, mat: THREE.Material) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(v1 - v0), mm(z1 - z0)), mat);
      me.position.set(mm((x0 + x1) / 2), mm((v0 + v1) / 2), mm((z0 + z1) / 2));
      gruppe.add(me);
    };
    // Rør (hult) langs x eller z med akse i højden v
    const rør = (langs: 'x' | 'z', a: number, b: number, fast: number, d: number, s: number, mat: THREE.Material) => {
      const form = new T.Shape().absarc(0, 0, mm(d / 2), 0, 2 * Math.PI, false);
      form.holes.push(new T.Path().absarc(0, 0, mm(d / 2 - s), 0, 2 * Math.PI, true));
      const geo = new T.ExtrudeGeometry(form, { depth: mm(b - a), bevelEnabled: false, curveSegments: 32 });
      const me = new T.Mesh(geo, mat);
      if (langs === 'x') {
        me.rotation.y = Math.PI / 2; // ekstruderingen → x
        me.position.set(mm(a), mm(V_RØR), mm(fast));
      } else {
        me.position.set(mm(fast), mm(V_RØR), mm(a));
      }
      gruppe.add(me);
      return me;
    };
    const fyld = (langs: 'x' | 'z', a: number, b: number, fast: number, r: number, mat: THREE.Material) => {
      const geo = new T.CylinderGeometry(mm(r), mm(r), mm(b - a), 24);
      const me = new T.Mesh(geo, mat);
      if (langs === 'x') {
        me.rotation.z = Math.PI / 2;
        me.position.set(mm((a + b) / 2), mm(V_RØR), mm(fast));
      } else {
        me.rotation.x = Math.PI / 2;
        me.position.set(mm(fast), mm(V_RØR), mm((a + b) / 2));
      }
      gruppe.add(me);
      return me;
    };

    // Rammen: ydervæg med bundflange, hylde under glasset og læbe over glassets kant
    const t = RAMME_T;
    const hylde = GLAS.v0 - 1.4 - t; // hyldens underside: tætningslisten er 1,4 mm
    langsSiderne([[0, 0], [20, 0], [20, t], [t, t], [t, hylde], [12, hylde], [12, hylde + t], [t, hylde + t], [t, H - t], [LÆBE, H - t], [LÆBE, H], [0, H]], m.alu);
    // Tætningslister under og over glasset
    langsSiderne([[4, hylde + t], [12, hylde + t], [12, GLAS.v0], [4, GLAS.v0]], m.gummi);
    langsSiderne([[4, GLAS.v0 + GLAS_T], [LÆBE, GLAS.v0 + GLAS_T], [LÆBE, H - t], [4, H - t]], m.gummi);
    // Sideisoleringen langs rammen
    langsSiderne([[t, BAG.v0 + BAG.t], [t + ISO.side, BAG.v0 + BAG.t], [t + ISO.side, 60], [t, 60]], m.uld);
    // Bagpladen på bundflangen og isoleringen bag absorberen
    plade(-HX + t, HX - t, -HZ + t, HZ - t, BAG.v0, BAG.v0 + BAG.t, m.alu);
    plade(-HX + t + ISO.side, HX - t - ISO.side, -HZ + t + ISO.side, HZ - t - ISO.side, BAG.v0 + BAG.t, V_ISO, m.uld);
    // Glasset
    plade(-HX + 3, HX - 3, -HZ + 3, HZ - 3, GLAS.v0, GLAS.v0 + GLAS_T, glasMat);
    // Absorberpladen (dækker aperturen) oven på rørene
    plade(-APERTUR.l / 2, APERTUR.l / 2, -APERTUR.b / 2, APERTUR.b / 2, V_ABS, V_ABS + ABS_T, absMat);

    // Harpen: absorberrørene mellem samlerørene og samlerørene med tilslutninger ud gennem siderne. Hvor absorberpladen er
    // fjernet, er rørene skåret op, og solvæsken i dem er skåret med (den vises kun i laget tryk).
    const væskeMat = m.olie.clone();
    væskeMat.opacity = 0.6;
    const væske: THREE.Object3D[] = [];
    const rIndAbs = RØR.d / 2 - RØR.s;
    const rIndSaml = SAMLER.d / 2 - SAMLER.s;
    for (const z of RØR_Z) {
      if (z > UD.z) {
        rør('x', -UD.x, X_SAMLER, z, RØR.d, RØR.s, m.kobber);
        væske.push(fyld('x', -UD.x, X_SAMLER, z, rIndAbs - 0.05, væskeMat));
        åbentRør('x', -X_SAMLER + SAMLER.d / 2 - 1, -UD.x, z, rIndAbs, RØR.d / 2, m.kobber);
        væske.push(åbentRør('x', -X_SAMLER + SAMLER.d / 2 - 1, -UD.x, z, 0.01, rIndAbs - 0.05, væskeMat));
      } else {
        rør('x', -X_SAMLER, X_SAMLER, z, RØR.d, RØR.s, m.kobber);
        væske.push(fyld('x', -X_SAMLER, X_SAMLER, z, rIndAbs - 0.05, væskeMat));
      }
    }
    rør('z', -HZ - STUDS, HZ + STUDS, X_SAMLER, SAMLER.d, SAMLER.s, m.kobber);
    væske.push(fyld('z', -HZ - STUDS, HZ + STUDS, X_SAMLER, rIndSaml - 0.05, væskeMat));
    rør('z', -HZ - STUDS, UD.z, -X_SAMLER, SAMLER.d, SAMLER.s, m.kobber);
    væske.push(fyld('z', -HZ - STUDS, UD.z, -X_SAMLER, rIndSaml - 0.05, væskeMat));
    åbentRør('z', UD.z, HZ + STUDS, -X_SAMLER, rIndSaml, SAMLER.d / 2, m.kobber);
    væske.push(åbentRør('z', UD.z, HZ + STUDS, -X_SAMLER, 0.01, rIndSaml - 0.05, væskeMat));

    // Strømmen: kold ind i det nederste samlerør forrest, op gennem absorberrørene og varm ud af det øverste samlerør
    // bagerst. Båndene følger de fire absorberrør, der ligger frit, så strømmen ses i de opskårne rør.
    const P = (pk: [number, number, number][]) => pk.map(([x, v, z]) => [mm(x), mm(v), mm(z)] as [number, number, number]);
    const strøm = strømbånd(T, RØR_Z.filter((z) => z > UD.z).map((z) => P([
      [-X_SAMLER, V_RØR, HZ + STUDS], [-X_SAMLER, V_RØR, z + 30], [-X_SAMLER + 15, V_RØR, z], [-400, V_RØR, z], [0, V_RØR, z],
      [UD.x + 100, V_RØR, z], [X_SAMLER - 20, V_RØR, z], [X_SAMLER, V_RØR, z - 25], [X_SAMLER, V_RØR, -200], [X_SAMLER, V_RØR, -HZ - STUDS],
    ])), { start: TRYKFARVER.lav, midt: TRYKFARVER.midt, slut: TRYKFARVER.høj, radius: mm(3), fart: 0.18, antal: 22, opacitet: 0.9 });
    gruppe.add(strøm.gruppe);

    // Solstrålingen ned gennem glasset til absorberen, og varmetabet op gennem glasset og ned gennem isoleringen
    const stråler: [number, number][] = [];
    for (const x of [-700, -200, 300, 800]) for (const z of [-320, 0, 320]) if (!(x < -UD.x && z > UD.z)) stråler.push([x, z]);
    const sol = strømbånd(T, stråler.map(([x, z]) =>
      P([[x - 180, 520, z - 60], [x - 90, 300, z - 30], [x, V_ABS + ABS_T + 1, z]])), { start: 0xfff3b0, slut: 0xffb43a, radius: mm(9), fart: 0.25, antal: 6, opacitet: 0.9 });
    const tab = strømbånd(T, [[550, 330], [-150, -420], [350, -380], [-650, -150], [850, 0]].map(([x, z]) =>
      P([[x + 40, V_ABS + 3, z], [x + 40, GLAS.v0 + GLAS_T + 10, z], [x + 40, 330, z]])), { start: 0xd0342c, slut: 0x5a8fd8, radius: mm(8), fart: 0.15, antal: 6, opacitet: 0.9 });
    gruppe.add(sol.gruppe, tab.gruppe);

    const p = (x: number, v: number, z = 0) => new T.Vector3(mm(x), mm(v), mm(z));
    return {
      gruppe,
      ankre: {
        sf_ramme: p(-600, H, HZ - LÆBE / 2),
        sf_glas: p(-250, GLAS.v0 + GLAS_T, -120),
        sf_isolering: p(-620, V_ISO, (RØR_Z[6] + RØR_Z[7]) / 2),
        sf_absorber: p(-150, V_ABS + ABS_T, 300),
        sf_absorberroer: p(-560, V_RØR, RØR_Z[7] + RØR.d / 2),
        sf_samleroer: p(-X_SAMLER + SAMLER.d / 2, V_RØR, 340),
        sf_tilslutning: p(-X_SAMLER + SAMLER.d / 2, V_RØR, HZ + STUDS - 6),
        sf_solvaeske: p(-500, V_RØR, RØR_Z[6]),
        sf_stagnation: p(700, V_ABS + ABS_T, -250),
        solindstraaling: p(-790, 300, -330),
        sf_virkningsgrad: p(-300, V_ABS + ABS_T, -40),
        sf_varmetab: p(-110, 200, -420),
      },
      lagObjekter: { tryk: [strøm.gruppe, ...væske], effekt: [sol.gruppe, tab.gruppe] },
      kamera: { position: [-3.3, 4.8, 3.5], mål: [-0.2, 0, 0.1] },
      opdater(tid) {
        strøm.opdater(tid);
        sol.opdater(tid);
        tab.opdater(tid);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(-X_SAMLER, V_RØR, HZ + STUDS), retning: new T.Vector3(0, 0, 1), dn: 20 },
        ud: { punkt: p(X_SAMLER, V_RØR, -HZ - STUDS), retning: new T.Vector3(0, 0, -1), dn: 20 },
      },
    };
  },
};

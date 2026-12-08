// Fjernvarmeunit (indirekte tilslutning): fjernvarmesiden med kugleventil og reguleringsventil ind til
// pladevarmeveksleren, og radiatorsiden med cirkulationspumpe og ekspansionsbeholder, sat sammen af komponenternes egne
// modeller. Hver komponent er tegnet efter sit eget datablad på sin egen side; her er det kun opstillingen og
// rørføringen, der er antaget.
// Verdens akser: x mod højre, y op (gulvet i y = 0), beskueren ved +z. Vekslerens rammeplade står i x = 0 med portene
// mod −x: fjernvarmens porte bagerst (z < 0) og radiatorkredsens forrest (z > 0). Fjernvarmerørene føres bagud, så
// radiatorsidens komponenter kan stå foran. Komponenterne er skåret i deres egen midte, og rørene er gennemsigtige.
import type * as THREE from 'three';
import { strømbånd } from '../dele';
import { ekspansionsbeholder } from '../ekspansionsbeholder';
import { kugleventil } from '../kugleventil';
import { flyt, iSkala } from '../placering';
import { pladevarmeveksler } from '../pladevarmeveksler';
import { reguleringsventil } from '../reguleringsventil';
import { vaadloeberpumpe } from '../vaadloeberpumpe';
import type { Anlaeg, Model, Tilslutning } from '../typer';

const SKALA = 1 / 1400; // enheder pr. mm
// Antaget: opstillingen i mm
const Z_FJV = -350; // fjernvarmerørenes dybde (bag radiatorsiden)
const Z_RAD = 70; // radiatorsidens dybde (vekslerens forreste porte)
const Y_FREM = 812.5; // højden af vekslerens øverste porte
const Y_RETUR = 172.5; // og nederste
const KUGLE_X = -1350;
const RV_X = -850;
const PUMPE = { x: -500, y: 560 }; // pumpens rørakse og motorakse
const EKSP_X = -1000;
const X_ENDE = -1650; // rørenes ende mod fjernvarmenettet og radiatorerne
const Y_RAD_FREM = 1300;
const Y_RAD_RETUR = 1150;

// Farver på vandet: varmt og koldt på hver side
const FJV_FREM = 0xd2453b;
const FJV_RETUR = 0x5b8fd6;
const RAD_FREM = 0xe58a5c;
const RAD_RETUR = 0x2f6fe0;

export const fjernvarmeanlaeg: Anlaeg = {
  id: 'fjernvarmeanlaeg',
  titel: 'Fjernvarmeunit',
  beskrivelse: 'En fjernvarmeunit med indirekte tilslutning skåret op: fjernvarmevandet afgiver varme til husets radiatorvand i en pladevarmeveksler, en reguleringsventil styrer, hvor meget fjernvarme der tages, en cirkulationspumpe holder radiatorvandet i gang, og en ekspansionsbeholder holder trykket.',
  fag: 'Anlæg til energiforsyning',
  antaget: [
    'Opstillingen og rørføringen er valgt, så alle komponenter kan ses på én gang; fjernvarmerørene er ført bagud bag radiatorsiden',
    'Reduktioner mellem rørstørrelserne, snavssamlere, kontraventiler, målere, følere og regulatoren er ikke tegnet',
    'Pumpen sidder i et lodret rør med vandet nedad; ekspansionsbeholderen er koblet til returen før pumpen',
  ],
  labels: [
    { id: 'veksler', lag: 'dele', komponent: 'pladevarmeveksler', navn: 'Pladevarmeveksler', def: 'Fjernvarmevandet afgiver varme til radiatorvandet gennem de tynde plader. De to kredse blandes aldrig; derfor kaldes det en indirekte tilslutning.' },
    { id: 'regventil', lag: 'dele', komponent: 'reguleringsventil', navn: 'Reguleringsventil', def: 'Styres af en regulator efter temperaturen på radiatorvandet. Den drøvler fjernvarmevandet, så der kun tages den varme ud, der er brug for.' },
    { id: 'kugle', lag: 'dele', komponent: 'kugleventil', navn: 'Kugleventil', def: 'Spærrer for fjernvarmen, fx ved service på unitten. Den skal stå helt åben eller helt lukket og må ikke bruges til at regulere.' },
    { id: 'pumpe', lag: 'dele', komponent: 'vaadloeberpumpe', navn: 'Cirkulationspumpe', def: 'Pumper radiatorvandet rundt i huset. Den regulerer selv omdrejningstallet efter behovet, fx med proportionaltryk.' },
    { id: 'ekspansion', lag: 'dele', komponent: 'ekspansionsbeholder', navn: 'Ekspansionsbeholder', def: 'Tager imod radiatorvandets udvidelse, når det bliver varmt, så trykket i den lukkede radiatorkreds holdes nogenlunde konstant. Den sidder på returen før pumpen.' },
    { id: 'fjv', lag: 'dele', navn: 'Fjernvarmens fremløb og retur', def: 'Det varme fjernvarmevand kommer ind i fremløbet foroven og går afkølet tilbage i returen forneden. Vekslerens to sider er koblet i modstrøm.' },
    { id: 'radiator', lag: 'dele', navn: 'Radiatorkreds', def: 'Den lukkede kreds på husets side med radiatorer eller gulvvarme. Fremløbet går ud foroven, og returen kommer tilbage til pumpen.' },
    { id: 'afkoeling', lag: 'tryk', navn: 'Afkøling', def: 'Forskellen mellem fremløbs- og returtemperaturen på fjernvarmesiden. Fjernvarmeselskabet ønsker en stor afkøling: så skal der pumpes mindre vand rundt for den samme varme.' },
    { id: 'drovling', lag: 'tryk', begreb: 'drovling' },
    { id: 'frekvens', lag: 'tryk', begreb: 'frekvens' },
  ],
  byg(T): Model {
    const S = SKALA;
    const v = (x: number, y: number, z = 0) => new T.Vector3(x * S, y * S, z * S);
    const fri = (x: number, y: number, z: number, retning: THREE.Vector3): Tilslutning => ({ punkt: v(x, y, z), retning, dn: 50 });
    const gruppe = new T.Group();
    const højre = new T.Vector3(1, 0, 0);
    const flyttet = (md: Model, x: number, y: number, z: number, før = new T.Matrix4()) => {
      iSkala(T, md, S);
      flyt(md, new T.Matrix4().makeTranslation(x * S, y * S, z * S).multiply(før));
      gruppe.add(md.gruppe);
      return md;
    };

    // Veksleren med rammepladen i x = 0
    const pv = pladevarmeveksler.byg(T);
    iSkala(T, pv, S);
    gruppe.add(pv.gruppe);
    // Fjernvarmesiden: kugleventil og reguleringsventil på fremløbet
    const kv = flyttet(kugleventil.byg(T), KUGLE_X, Y_FREM, Z_FJV);
    const rv = flyttet(reguleringsventil.byg(T), RV_X, Y_FREM, Z_FJV);
    // Radiatorsiden: pumpen vendt om (vandet nedad, motoren mod −x), ekspansionsbeholderen på gulvet
    const pumpe = flyttet(vaadloeberpumpe.byg(T), PUMPE.x, PUMPE.y, Z_RAD, new T.Matrix4().makeRotationZ(Math.PI));
    const eksp = flyttet(ekspansionsbeholder.byg(T), EKSP_X, 0, Z_RAD);

    // Rør: gennemsigtige rør langs knækkede linjer med strømbånd indeni
    const glas = new T.MeshStandardMaterial({ color: 0xc9d3de, transparent: true, opacity: 0.28, roughness: 0.3, depthWrite: false, side: T.DoubleSide });
    const båndene: { opdater(t: number): void; gruppe: THREE.Group }[] = [];
    const ledning = (fra: Tilslutning, til: Tilslutning, via: THREE.Vector3[], farve: number, r: number, slut = farve) => {
      const ud = (t: Tilslutning, l: number) => t.punkt.clone().addScaledVector(t.retning, l * S);
      const pkt = [fra.punkt.clone(), ud(fra, 60), ...via, ud(til, 60), til.punkt.clone()];
      const kurve = new T.CatmullRomCurve3(pkt, false, 'catmullrom', 0.08);
      gruppe.add(new T.Mesh(new T.TubeGeometry(kurve, 200, r * S, 12, false), glas));
      const bånd = strømbånd(T, [pkt.map((p) => p.toArray() as [number, number, number])], { start: farve, slut, radius: r * 0.55 * S, fart: 0.3, antal: 18, opacitet: 0.9 });
      gruppe.add(bånd.gruppe);
      båndene.push(bånd);
    };
    const pt = pv.tilslutninger!;
    const kt = kv.tilslutninger!;
    const rt = rv.tilslutninger!;
    const ut = pumpe.tilslutninger!;
    const et = eksp.tilslutninger!;
    // Fjernvarmens fremløb: nettet → kugleventil → reguleringsventil → bagud og ind i vekslerens øverste bageste port
    ledning(fri(X_ENDE, Y_FREM, Z_FJV, højre), kt.ind, [], FJV_FREM, 30);
    ledning(kt.ud, rt.ind, [], FJV_FREM, 30);
    ledning(rt.ud, pt.S1, [v(-300, Y_FREM, Z_FJV), v(-200, Y_FREM, -110)], FJV_FREM, 30);
    // Fjernvarmens retur: vekslerens nederste bageste port → bagud → nettet
    ledning(pt.S2, fri(X_ENDE, Y_RETUR, Z_FJV, højre), [v(-200, Y_RETUR, -110), v(-300, Y_RETUR, Z_FJV)], FJV_RETUR, 30);
    // Radiatorernes fremløb: vekslerens øverste forreste port → op → ud til radiatorerne
    ledning(pt.S4, fri(X_ENDE, Y_RAD_FREM, Z_RAD, højre), [v(-250, Y_FREM, Z_RAD), v(-250, Y_RAD_FREM, Z_RAD)], RAD_FREM, 38);
    // Radiatorernes retur: ind fra radiatorerne → ned gennem pumpen → ind i vekslerens nederste forreste port
    ledning(fri(X_ENDE, Y_RAD_RETUR, Z_RAD, højre), ut.ind, [v(PUMPE.x, Y_RAD_RETUR, Z_RAD)], RAD_RETUR, 38);
    ledning(ut.ud, pt.S3, [v(PUMPE.x, Y_RETUR, Z_RAD)], RAD_RETUR, 38);
    // Ekspansionsbeholderen til returen over pumpen; røret går foran pumpens motor og styreboks
    const tee = fri(PUMPE.x, 900, Z_RAD + 38, new T.Vector3(0, 0, 1));
    ledning(et.vand, tee, [v(-660, 175, 230), v(-660, 900, 230), v(PUMPE.x, 900, 230)], RAD_RETUR, 13);

    const ankre: Record<string, THREE.Vector3> = {
      veksler: pv.ankre.pv_plader.clone(),
      regventil: rv.ankre.rg_aktuator.clone(),
      kugle: kv.ankre.kv_greb.clone(),
      pumpe: pumpe.ankre.vl_statorhus.clone(),
      ekspansion: eksp.ankre.eb_membran.clone(),
      fjv: v(X_ENDE + 150, Y_FREM, Z_FJV),
      radiator: v(X_ENDE + 150, Y_RAD_FREM, Z_RAD),
      afkoeling: v(X_ENDE + 150, Y_RETUR, Z_FJV),
      drovling: rv.ankre.drovling.clone(),
      frekvens: v(PUMPE.x - 272, PUMPE.y, Z_RAD + 73), // styreboksens runde forside (pumpen er vendt om)
    };
    const modeller = [pv, kv, rv, pumpe, eksp];
    return {
      gruppe,
      ankre,
      lagObjekter: { tryk: [...modeller.flatMap((md) => md.lagObjekter?.tryk ?? []), ...båndene.map((b) => b.gruppe)] },
      kamera: { position: [0.35, 1.05, 2.25], mål: [-0.45, 0.45, -0.05] },
      opdater(t) {
        for (const md of modeller) md.opdater(t);
        for (const b of båndene) b.opdater(t);
      },
    };
  },
};

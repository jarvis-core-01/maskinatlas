// Hydraulikanlæg: et aggregat med tank, elmotor og aksialstempelpumpe, trykbegrænsningsventil, akkumulator,
// retningsventil på en underplade, strømventil, cylinder og returfilter, sat sammen af komponenternes egne modeller. Hver
// komponent er tegnet efter sit eget datablad på sin egen side; her er det kun opstillingen, tanken, motoren,
// underpladen og ledningernes føring, der er antaget.
// Verdens akser: x mod højre, y op, beskueren ved +z. Tanken, komponenterne og ledningerne er skåret i z = 0, så man
// kan se olien. Ledningerne er tegnet gennemsigtige, så strømbåndet kan ses indeni.
import type * as THREE from 'three';
import { materialer, strømbånd, TRYKFARVER } from '../dele';
import { aksialstempelpumpe } from '../aksialstempelpumpe';
import { akkumulator } from '../akkumulator';
import { hydraulikcylinder } from '../hydraulikcylinder';
import { retningsventil } from '../retningsventil';
import { stroemventil } from '../stroemventil';
import { returfilter } from '../returfilter';
import { trykbegraensningsventil } from '../trykbegraensningsventil';
import { flyt, forbind, iSkala } from '../placering';
import type { Anlaeg, Model, Tilslutning } from '../typer';

const SKALA = 1 / 500; // enheder pr. mm
// Antaget: opstillingen i mm (tanken fra gulvet, låget i y = TANK_H)
const TANK = { x0: -360, x1: 360, h: 380, z: 220, væg: 6 };
const OLIE_H = 290;
const PUMPE = { x: -150, y: 520 }; // pumpens flange og akse
const UNDERPLADE = { x: 210, y: 380, b: 110, h: 70, d: 90 };
const CYL = { x: 980, y: 470 }; // cylinderens stangskulder (stangen mod +x) og føddernes underside
const SV = { x: 430, y: 600 }; // strømventilens underside (på en lille underplade)

export const hydraulikanlaeg: Anlaeg = {
  id: 'hydraulikanlaeg',
  titel: 'Hydraulikanlæg',
  beskrivelse: 'Et hydraulikaggregat skåret op: pumpen suger fra tanken, trykbegrænsningsventilen holder trykket nede, akkumulatoren gemmer olie, retningsventilen styrer cylinderen, strømventilen bestemmer farten, og returfilteret renser olien, før den løber tilbage i tanken.',
  fag: 'Hydraulik og pneumatik',
  antaget: [
    'Opstillingen, tanken, elmotoren, koblingen, underpladen under retningsventilen, fordeleren på trykledningen og ledningernes føring er valgt, så alle komponenter kan ses på én gang; kanalerne i underpladen og fordeleren er ikke tegnet',
    'Ledningerne er tegnet som gennemsigtige rør; dimensionerne følger portene på komponenterne',
    'Retningsventilen er vist i den stilling, hvor cylinderen kører ud',
    'Strømventilen sidder på en lille underplade i ledningen til cylinderens bund; kontraventilen, der lader olien løbe uden om den, når cylinderen kører ind, er ikke tegnet',
  ],
  labels: [
    { id: 'pumpe', lag: 'dele', komponent: 'aksialstempelpumpe', navn: 'Pumpe', def: 'Aksialstempelpumpen suger olie fra tanken og leverer flow til anlægget. Trykket opstår først, når cylinderen eller en ventil gør modstand.' },
    { id: 'dbd', lag: 'dele', komponent: 'trykbegraensningsventil', navn: 'Trykbegrænsningsventil', def: 'Sidder lige efter pumpen og åbner til tanken, hvis trykket bliver for højt, fx når cylinderen står i bund. Den beskytter pumpe, ledninger og cylinder.' },
    { id: 'akku', lag: 'dele', komponent: 'akkumulator', navn: 'Akkumulator', def: 'Gemmer olie under tryk på trykledningen. Den hjælper pumpen, når cylinderen skal bevæge sig hurtigt, og dæmper trykstød.' },
    { id: 'we', lag: 'dele', komponent: 'retningsventil', navn: 'Retningsventil', def: 'Sender olien fra pumpen til den ene side af cylinderen og lader olien fra den anden side løbe til tanken. Den sidder på en underplade, der fører portene fra ventilens bund ud til siderne.' },
    { id: 'sv', lag: 'dele', komponent: 'stroemventil', navn: 'Strømventil', def: 'Sidder i ledningen til cylinderens bund og bestemmer, hvor hurtigt stangen kører ud. Trykvægten holder flowet fast, selv om lasten på stangen ændrer sig.' },
    { id: 'cyl', lag: 'dele', komponent: 'hydraulikcylinder', navn: 'Cylinder', def: 'Omsætter olietrykket til en kraft langs stangen. Kraften er trykket gange arealet, og farten er flowet delt med arealet.' },
    { id: 'filter', lag: 'dele', komponent: 'returfilter', navn: 'Returfilter', def: 'Al olie, der løber tilbage fra retningsventilen, går gennem filteret, før den kommer i tanken. Så bliver snavs fra cylinderen og ventilerne fanget.' },
    { id: 'tank', lag: 'dele', navn: 'Tank', def: 'Tanken rummer olien. Her bundfældes snavs, luft stiger op, og olien kommer af med varme. Returolien skal løbe ud under olieniveauet, og sugeledningen skal tage olien langt fra returen.' },
    { id: 'motor', lag: 'dele', navn: 'Elmotor', def: 'Motoren driver pumpen gennem en kobling. Effekten, motoren skal levere, er trykket gange flowet delt med virkningsgraden.' },
    { id: 'hyd-tryk', lag: 'tryk', begreb: 'hyd-tryk' },
    { id: 'trykbegr', lag: 'tryk', begreb: 'trykbegr', navn: 'Højeste tryk i anlægget' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const S = SKALA;
    const v = (x: number, y: number, z = 0) => new T.Vector3(x * S, y * S, z * S);
    const gruppe = new T.Group();
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material) => {
      const g = new T.BoxGeometry((x1 - x0) * S, (y1 - y0) * S, (z1 - z0) * S);
      g.translate(((x0 + x1) / 2) * S, ((y0 + y1) / 2) * S, ((z0 + z1) / 2) * S);
      return new T.Mesh(g, mat);
    };

    // Tank med låg og olie
    const { x0, x1, h, z, væg } = TANK;
    gruppe.add(
      kasse(x0, x1, 0, væg, -z, z, m.hus), kasse(x0, x0 + væg, 0, h, -z, z, m.hus), kasse(x1 - væg, x1, 0, h, -z, z, m.hus),
      kasse(x0, x1, 0, h, -z, -z + væg, m.hus), kasse(x0, x1, h - væg, h, -z, z, m.hus),
    );
    const olie = kasse(x0 + væg, x1 - væg, væg, OLIE_H, -z + væg, 0, new T.MeshStandardMaterial({ color: 0x2f6fe0, transparent: true, opacity: 0.18, depthWrite: false }));
    gruppe.add(olie);

    // Pumpe på tanklåget, elmotor og kobling
    const pumpe = aksialstempelpumpe.byg(T);
    iSkala(T, pumpe, S);
    flyt(pumpe, new T.Matrix4().makeTranslation(PUMPE.x * S, PUMPE.y * S, 0));
    gruppe.add(pumpe.gruppe);
    const motorR = 110;
    const motor = new T.Group();
    const krop = new T.Mesh(new T.CylinderGeometry(motorR * S, motorR * S, 300 * S, 48), m.hus);
    krop.rotation.z = Math.PI / 2;
    krop.position.copy(v(PUMPE.x - 46 - 40 - 150, PUMPE.y));
    const kobling = new T.Mesh(new T.CylinderGeometry(40 * S, 40 * S, 40 * S, 32), m.staalSnit);
    kobling.rotation.z = Math.PI / 2;
    kobling.position.copy(v(PUMPE.x - 46 - 20, PUMPE.y));
    motor.add(krop, kobling, kasse(PUMPE.x - 380, PUMPE.x - 100, h, PUMPE.y - motorR + 10, -90, 90, m.hus));
    gruppe.add(motor);

    // Underplade med retningsventilen ovenpå
    const u = UNDERPLADE;
    gruppe.add(kasse(u.x - u.b / 2, u.x + u.b / 2, u.y, u.y + u.h, -u.d / 2, u.d / 2, m.hus));
    const we = retningsventil.byg(T);
    forbind(T, we, 'P', { punkt: v(u.x, u.y + u.h, 10.4), retning: new T.Vector3(0, 1, 0), dn: 6 }, { lokal: new T.Vector3(1, 0, 0), verden: new T.Vector3(1, 0, 0) }, S);
    gruppe.add(we.gruppe);
    // Underpladen fører ventilens porte i bunden ud til siderne (kanalerne i pladen er ikke tegnet): P til venstre,
    // A og B til højre og T fortil
    const port = (x: number, y: number, z: number, retning: THREE.Vector3): Tilslutning => ({ punkt: v(x, y, z), retning, dn: 10 });
    const uP = port(u.x - u.b / 2, u.y + u.h / 2, 0, new T.Vector3(-1, 0, 0));
    const uA = port(u.x + u.b / 2, u.y + u.h * 0.72, 0, new T.Vector3(1, 0, 0));
    const uB = port(u.x + u.b / 2, u.y + u.h * 0.28, 0, new T.Vector3(1, 0, 0));
    const uT = port(u.x, u.y + u.h / 2, u.d / 2, new T.Vector3(0, 0, 1));

    // Trykbegrænsningsventil og akkumulator på trykledningen
    const dbd = trykbegraensningsventil.byg(T);
    iSkala(T, dbd, S);
    flyt(dbd, new T.Matrix4().makeTranslation(60 * S, (h + 60) * S, -110 * S));
    gruppe.add(dbd.gruppe);
    const akku = akkumulator.byg(T);
    iSkala(T, akku, S);
    flyt(akku, new T.Matrix4().makeTranslation(250 * S, (h + 40) * S, -135 * S));
    gruppe.add(akku.gruppe);

    // Returfilter på låget og cylinder på et stativ ved siden af tanken
    const filter = returfilter.byg(T);
    iSkala(T, filter, S);
    flyt(filter, new T.Matrix4().makeTranslation(285 * S, h * S, 125 * S));
    gruppe.add(filter.gruppe);
    const cyl = hydraulikcylinder.byg(T);
    iSkala(T, cyl, S);
    // Spejlet i x, så stangen peger væk fra tanken; snittet bliver på forsiden
    flyt(cyl, new T.Matrix4().makeTranslation(CYL.x * S, (CYL.y + 44) * S, 0).multiply(new T.Matrix4().makeScale(-1, 1, 1)));
    gruppe.add(cyl.gruppe);
    // Stativ: et ben under hver fod (fødderne sidder ved fodhullerne, se hydraulikcylinder.ts)
    for (const fx of [CYL.x - 65, CYL.x - 450]) gruppe.add(kasse(fx - 35, fx + 35, 0, CYL.y, -60, 60, m.fod));

    // Ledninger: gennemsigtige rør langs knækkede linjer, med strømbånd indeni
    const glas = new T.MeshStandardMaterial({ color: 0xc9d3de, transparent: true, opacity: 0.28, roughness: 0.3, depthWrite: false, side: T.DoubleSide });
    const båndene: { opdater(t: number): void; gruppe: THREE.Group }[] = [];
    const ledning = (fra: Tilslutning, til: Tilslutning, via: THREE.Vector3[], farve: number, r = 9) => {
      const ud = (t: Tilslutning, l: number) => t.punkt.clone().addScaledVector(t.retning, l * S);
      const pkt = [fra.punkt.clone(), ud(fra, 35), ...via, ud(til, 35), til.punkt.clone()];
      const kurve = new T.CatmullRomCurve3(pkt, false, 'catmullrom', 0.08);
      const rør = new T.Mesh(new T.TubeGeometry(kurve, 160, r * S, 12, false), glas);
      gruppe.add(rør);
      const bånd = strømbånd(T, [pkt.map((p) => p.toArray() as [number, number, number])], { start: farve, radius: r * 0.55 * S, fart: 0.3, antal: 16, opacitet: 0.9 });
      gruppe.add(bånd.gruppe);
      båndene.push(bånd);
    };
    const pt = pumpe.tilslutninger!;
    // Sugeledning fra pumpens S ned i tanken
    ledning(pt.S, { punkt: v(pt.S.punkt.x / S, 70), retning: new T.Vector3(0, 1, 0), dn: 32 }, [], TRYKFARVER.lav, 18);
    // Trykledning: pumpens B → op til en fordeler over tanken → underpladens P. Trykbegrænsningsventilen og
    // akkumulatoren er koblet til fordeleren.
    const yTryk = 700;
    const db = dbd.tilslutninger!;
    const ak = akku.tilslutninger!;
    const fordeler = v(db.P.punkt.x / S, yTryk, -10);
    const fordelerT: Tilslutning = { punkt: fordeler.clone(), retning: new T.Vector3(0, -1, 0), dn: 15 };
    const fordelerKlods = new T.Mesh(new T.BoxGeometry(60 * S, 40 * S, 40 * S), m.staal);
    fordelerKlods.position.copy(fordeler);
    gruppe.add(fordelerKlods);
    ledning(pt.B, { ...fordelerT, punkt: fordeler.clone().add(v(-30, 0)), retning: new T.Vector3(-1, 0, 0) }, [v(pt.B.punkt.x / S, yTryk)], TRYKFARVER.høj, 10);
    ledning({ ...fordelerT, punkt: fordeler.clone().add(v(30, 0)), retning: new T.Vector3(1, 0, 0) }, uP, [v(u.x - u.b / 2 - 60, yTryk)], TRYKFARVER.høj, 10);
    ledning(fordelerT, db.P, [v(db.P.punkt.x / S, db.P.punkt.y / S, -200)], TRYKFARVER.høj, 8);
    ledning({ ...fordelerT, punkt: fordeler.clone().add(v(0, 0, -20)), retning: new T.Vector3(0, 0, -1) }, ak.olie, [v(ak.olie.punkt.x / S, yTryk, -135), v(ak.olie.punkt.x / S, h + 20, -135)], TRYKFARVER.høj, 10);
    // Returledninger: trykbegrænsningsventilens T ned i tanken, underpladens T til returfilteret
    ledning(db.T, { punkt: v(db.T.punkt.x / S, h), retning: new T.Vector3(0, 1, 0), dn: 15 }, [v(db.T.punkt.x / S, db.T.punkt.y / S, -45), v(db.T.punkt.x / S, h + 25, -45)], TRYKFARVER.lav, 8);
    ledning(uT, filter.tilslutninger!.R, [], TRYKFARVER.lav, 10);
    // Strømventilen på en underplade på et ben; pladen fører ind- og udløbet fra siderne op til ventilens A og B
    const sv = stroemventil.byg(T);
    iSkala(T, sv, S);
    flyt(sv, new T.Matrix4().makeTranslation(SV.x * S, SV.y * S, 0));
    gruppe.add(sv.gruppe);
    gruppe.add(kasse(SV.x - 40, SV.x + 40, SV.y - 40, SV.y, -30, 30, m.hus), kasse(SV.x - 15, SV.x + 15, 0, SV.y - 40, -15, 15, m.fod));
    const svInd: Tilslutning = { punkt: v(SV.x - 40, SV.y - 20), retning: new T.Vector3(-1, 0, 0), dn: 6 };
    const svUd: Tilslutning = { punkt: v(SV.x + 40, SV.y - 20), retning: new T.Vector3(1, 0, 0), dn: 6 };
    // A → strømventilen → bundens port (stangen kører ud), cylinderens topstykke → B (retur) over strømventilen
    const ct = cyl.tilslutninger!;
    ledning(uA, svInd, [v(u.x + u.b / 2 + 65, u.y + u.h * 0.72), v(u.x + u.b / 2 + 65, SV.y - 20)], TRYKFARVER.høj, 9);
    ledning(svUd, ct.B, [], TRYKFARVER.høj, 9);
    ledning(ct.A, uB, [v(ct.A.punkt.x / S, 770), v(u.x + u.b / 2 + 30, 770), v(u.x + u.b / 2 + 30, u.y + u.h * 0.28)], TRYKFARVER.lav, 9);

    const ankre: Record<string, THREE.Vector3> = {
      pumpe: pumpe.ankre.pp_portplade.clone(),
      dbd: dbd.ankre.dbd_hus.clone(),
      akku: akku.ankre.sb_gasventil.clone(),
      we: we.ankre.we_magnet.clone(),
      cyl: cyl.ankre.cyl_roer.clone(),
      sv: sv.ankre.sv_knap.clone(),
      filter: filter.ankre.rf_laag.clone(),
      tank: v(x0 + 80, h),
      motor: v(PUMPE.x - 236, PUMPE.y + motorR),
      'hyd-tryk': v(0, yTryk),
      trykbegr: dbd.ankre.trykbegr.clone(),
    };
    const modeller = [pumpe, we, dbd, akku, filter, cyl, sv];
    return {
      gruppe,
      ankre,
      lagObjekter: { tryk: [...modeller.flatMap((md) => md.lagObjekter?.tryk ?? []), ...båndene.map((b) => b.gruppe)] },
      kamera: { position: [0.7, 1.35, 4.6], mål: [0.6, 0.95, 0] },
      opdater(t) {
        for (const md of modeller) md.opdater(t);
        for (const b of båndene) b.opdater(t);
      },
    };
  },
};

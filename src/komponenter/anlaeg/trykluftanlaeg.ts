// Trykluftanlæg: stempelkompressor, trykluftbeholder med sikkerhedsventil, reduktionsventil, magnetventil og en
// pneumatisk cylinder, sat sammen af komponenternes egne modeller. Hver komponent er tegnet efter sit eget datablad på
// sin egen side; her er det kun opstillingen, kompressorens fundament, cylinderens stativ og rørføringen, der er antaget.
// Verdens akser: x mod højre, y op (gulvet i y = 0), beskueren ved +z. Komponenterne er skåret i z = 0, og rørene er
// tegnet gennemsigtige, så strømbåndet kan ses indeni.
import type * as THREE from 'three';
import { materialer, strømbånd, TRYKFARVER } from '../dele';
import { magnetventil } from '../magnetventil';
import { pneumatikcylinder } from '../pneumatikcylinder';
import { pressostat } from '../pressostat';
import { flyt, forbind, iSkala } from '../placering';
import { reduktionsventil } from '../reduktionsventil';
import { sikkerhedsventil } from '../sikkerhedsventil';
import { stempelkompressor } from '../stempelkompressor';
import { trykluftbeholder } from '../trykluftbeholder';
import type { Anlaeg, Model, Tilslutning } from '../typer';

const SKALA = 1 / 1500; // enheder pr. mm
// Antaget: opstillingen i mm
const KOMP = { x: -1400, y: 450 }; // kompressorens krumtapaksel
const RED = { x: 800, y: 1485 }; // reduktionsventilens akse (i højde med beholderens udløb)
const MV = { x: 1800, y: 950 }; // magnetventilens bund
const CYL = { x: 1350, y: 520 }; // cylinderens stangskulder og akse
const PS_X = 560; // pressostatens studs på røret til reduktionsventilen

export const trykluftanlaeg: Anlaeg = {
  id: 'trykluftanlaeg',
  titel: 'Trykluftanlæg',
  beskrivelse: 'Et lille trykluftanlæg skåret op: kompressoren fylder beholderen, sikkerhedsventilen beskytter den, reduktionsventilen sænker trykket til forbrugeren, og magnetventilen styrer en pneumatisk cylinder.',
  fag: 'Hydraulik og pneumatik',
  antaget: [
    'Opstillingen, kompressorens fundament, cylinderens stativ og rørføringen er valgt, så alle komponenter kan ses på én gang',
    'Lufttørrer, filtre, kondensafleder og kompressorens motor er ikke tegnet; pressostaten sidder på en lille studs på røret til reduktionsventilen',
    'Sikkerhedsventilen sidder på beholderens studs med en reduktion, som ikke er tegnet; magnetventilen er vist i den stilling, hvor cylinderen kører ud',
  ],
  labels: [
    { id: 'komp', lag: 'dele', komponent: 'stempelkompressor', navn: 'Kompressor', def: 'Kompressoren suger luft ind og presser den op i to trin. Den starter og stopper efter trykket i beholderen.' },
    { id: 'beholder', lag: 'dele', komponent: 'trykluftbeholder', navn: 'Trykluftbeholder', def: 'Beholderen udjævner forbruget, så kompressoren ikke starter og stopper hele tiden. Kondensvandet samles i bunden og skal drænes.' },
    { id: 'sikker', lag: 'dele', komponent: 'sikkerhedsventil', navn: 'Sikkerhedsventil', def: 'Åbner, hvis trykket i beholderen når det højeste tilladte, fx hvis kompressoren ikke stopper.' },
    { id: 'pressostat', lag: 'dele', komponent: 'pressostat', navn: 'Pressostat', def: 'Måler trykket på røret fra beholderen. Den starter kompressoren, når trykket er faldet til indkoblingstrykket, og stopper den ved udkoblingstrykket.' },
    { id: 'red', lag: 'dele', komponent: 'reduktionsventil', navn: 'Reduktionsventil', def: 'Sænker trykket fra beholderen til det tryk, cylinderen skal bruge, og holder det konstant.' },
    { id: 'mv', lag: 'dele', komponent: 'magnetventil', navn: 'Magnetventil', def: 'Sender trykluft til den ene side af cylinderen og lader den anden side blæse ud. Styringen skifter den med et elektrisk signal.' },
    { id: 'cyl', lag: 'dele', komponent: 'pneumatikcylinder', navn: 'Cylinder', def: 'Omsætter trykluften til en bevægelse frem og tilbage. Kraften er trykket gange stemplets areal.' },
    { id: 'trykluftkval', lag: 'tryk', begreb: 'trykluftkval' },
    { id: 'trykluftlaek', lag: 'tryk', begreb: 'trykluftlaek' },
    { id: 'normalliter', lag: 'tryk', begreb: 'normalliter' },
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
    const op = new T.Vector3(1, 0, 0);

    // Kompressoren på et fundament
    const komp = stempelkompressor.byg(T);
    iSkala(T, komp, S);
    flyt(komp, new T.Matrix4().makeTranslation(KOMP.x * S, KOMP.y * S, 0));
    gruppe.add(komp.gruppe, kasse(KOMP.x - 160, KOMP.x + 160, 0, KOMP.y - 135, -130, 130, m.fod));
    // Beholderen og sikkerhedsventilen i toppen
    const beh = trykluftbeholder.byg(T);
    iSkala(T, beh, S);
    gruppe.add(beh.gruppe);
    const sv = sikkerhedsventil.byg(T);
    forbind(T, sv, 'ind', beh.tilslutninger!.sikker, { lokal: op, verden: op }, S);
    gruppe.add(sv.gruppe);
    // Pressostaten på en studs oven på røret mellem beholderen og reduktionsventilen
    const ps = pressostat.byg(T);
    forbind(T, ps, 'tryk', { punkt: v(PS_X, RED.y + 18), retning: new T.Vector3(0, 1, 0), dn: 8 }, { lokal: new T.Vector3(0, 0, 1), verden: new T.Vector3(0, 0, 1) }, S);
    gruppe.add(ps.gruppe);
    // Reduktionsventilen i højde med beholderens udløb
    const red = reduktionsventil.byg(T);
    iSkala(T, red, S);
    flyt(red, new T.Matrix4().makeTranslation(RED.x * S, RED.y * S, 0));
    gruppe.add(red.gruppe);
    // Magnetventilen på et beslag ved siden af cylinderen, og cylinderen på et stativ
    const mv = magnetventil.byg(T);
    iSkala(T, mv, S);
    flyt(mv, new T.Matrix4().makeTranslation(MV.x * S, MV.y * S, 0));
    gruppe.add(mv.gruppe, kasse(MV.x - 60, MV.x + 60, MV.y - 30, MV.y, -30, 30, m.fod), kasse(MV.x - 12, MV.x + 12, 0, MV.y - 30, -12, 12, m.fod));
    const cyl = pneumatikcylinder.byg(T);
    iSkala(T, cyl, S);
    flyt(cyl, new T.Matrix4().makeTranslation(CYL.x * S, CYL.y * S, 0));
    gruppe.add(cyl.gruppe);
    for (const x of [CYL.x + 60, CYL.x + 240]) gruppe.add(kasse(x - 25, x + 25, 0, CYL.y - 37, -40, 40, m.fod));

    // Rør: gennemsigtige rør langs knækkede linjer med strømbånd indeni
    const glas = new T.MeshStandardMaterial({ color: 0xc9d3de, transparent: true, opacity: 0.28, roughness: 0.3, depthWrite: false, side: T.DoubleSide });
    const båndene: { opdater(t: number): void; gruppe: THREE.Group }[] = [];
    const ledning = (fra: Tilslutning, til: Tilslutning, via: THREE.Vector3[], farve: number, r = 14) => {
      const ud = (t: Tilslutning, l: number) => t.punkt.clone().addScaledVector(t.retning, l * S);
      const pkt = [fra.punkt.clone(), ud(fra, 60), ...via, ud(til, 60), til.punkt.clone()];
      const kurve = new T.CatmullRomCurve3(pkt, false, 'catmullrom', 0.08);
      gruppe.add(new T.Mesh(new T.TubeGeometry(kurve, 160, r * S, 12, false), glas));
      const bånd = strømbånd(T, [pkt.map((p) => p.toArray() as [number, number, number])], { start: farve, radius: r * 0.55 * S, fart: 0.3, antal: 16, opacitet: 0.9 });
      gruppe.add(bånd.gruppe);
      båndene.push(bånd);
    };
    const kt = komp.tilslutninger!;
    const bt = beh.tilslutninger!;
    const rt = red.tilslutninger!;
    const mt = mv.tilslutninger!;
    const ct = cyl.tilslutninger!;
    // Kompressor → beholderens indløb
    ledning(kt.ud, bt.ind, [v(kt.ud.punkt.x / S + 200, kt.ud.punkt.y / S - 100), v(-700, 485)], TRYKFARVER.høj, 18);
    // Beholderens udløb → reduktionsventilen
    ledning(bt.ud, rt.ind, [], TRYKFARVER.høj, 18);
    // Reduktionsventilen → magnetventilens forsyning (port 1 i bunden)
    ledning(rt.ud, mt['1'], [v(rt.ud.punkt.x / S + 120, RED.y), v(rt.ud.punkt.x / S + 120, MV.y - 120), v(MV.x - 80, MV.y - 120)], TRYKFARVER.midt, 12);
    // Port 4 → cylinderens bund (kører ud), cylinderens front → port 2 (udblæsning)
    ledning(mt['4'], ct.B, [v(mt['4'].punkt.x / S + 60, MV.y + 140), v(ct.B.punkt.x / S + 40, MV.y + 140)], TRYKFARVER.midt, 10);
    ledning(ct.A, mt['2'], [v(ct.A.punkt.x / S - 40, MV.y + 180), v(mt['2'].punkt.x / S - 60, MV.y + 180)], TRYKFARVER.lav, 10);

    const ankre: Record<string, THREE.Vector3> = {
      komp: komp.ankre.st_lp.clone(),
      beholder: beh.ankre.tb_kappe.clone(),
      sikker: sv.ankre.si_fjeder.clone(),
      pressostat: ps.ankre.ps_hus.clone(),
      red: red.ankre.rv_fjeder.clone(),
      mv: mv.ankre.mv_pilot.clone(),
      cyl: cyl.ankre.pn_stempel.clone(),
      trykluftkval: beh.ankre.tb_afloeb.clone(),
      trykluftlaek: v(rt.ud.punkt.x / S + 120, 1200),
      normalliter: komp.ankre.normalliter.clone(),
    };
    const modeller = [komp, beh, sv, ps, red, mv, cyl];
    return {
      gruppe,
      ankre,
      lagObjekter: { tryk: [...modeller.flatMap((md) => md.lagObjekter?.tryk ?? []), ...båndene.map((b) => b.gruppe)] },
      kamera: { position: [0.1, 1.2, 3.3], mål: [0.1, 0.65, 0] },
      opdater(t) {
        for (const md of modeller) md.opdater(t);
        for (const b of båndene) b.opdater(t);
      },
    };
  },
};

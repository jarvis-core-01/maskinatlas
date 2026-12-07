// Pumpeanlæg: centrifugalpumpen (Grundfos NK 125-400) med sugeledning og trykledning, sat sammen af komponenternes
// egne modeller flange mod flange (placering.ts). Hver komponent er tegnet efter sit eget datablad på sin egen side;
// her er det kun rækkefølgen, rørføringen og længderne, der er antaget.
// Verdens akser som på pumpen: akslen langs x (sugeflangen mod +x), op er +y, og beskueren står ved +z. Rør, ventiler,
// smudsfanger og flowmåler er skåret over i planet z = 0 (forsiden er væk); pumpen har sit eget kvartsnit som på dens
// side. Så kan man se væsken løbe gennem det hele.
import type * as THREE from 'three';
import { materialer, strømbånd, TRYKFARVER } from '../dele';
import { bygPumpe } from '../centrifugalpumpe';
import { flowmaaler } from '../flowmaaler';
import { kontraventil } from '../kontraventil';
import { saedeventil } from '../saedeventil';
import { smudsfanger } from '../smudsfanger';
import { spjaeldventil } from '../spjaeldventil';
import { forbind, iSkala, rør } from '../placering';
import type { Anlaeg, Model } from '../typer';

const SKALA = 1 / 600; // enheder pr. mm: 1 enhed = 600 mm
// Antaget: rørlængderne i mm (et kort stykke på hver side, så man kan se, hvad der sidder hvor)
const SUG_L = 600;
const TRYK_L = 350; // fra drøvleventilen til flowmåleren
const TRYK2_L = 500; // efter flowmåleren

export const pumpeanlaeg: Anlaeg = {
  id: 'pumpeanlaeg',
  titel: 'Pumpeanlæg',
  beskrivelse: 'Centrifugalpumpe med sugeledning og trykledning, skåret op langs rørene: hvor væsken løber, hvor trykket stiger og falder, og hvilke komponenter der skal sidde hvor.',
  fag: 'Centrifugalpumper',
  antaget: [
    'Rørenes længde og føring er valgt, så alle komponenter kan ses på én gang',
    'Kontraventilen sidder direkte på pumpens trykflange og drøvleventilen oven på den, med udløbet mod lejebukken',
    'Spjældventilen i sugeledningen er vist delvist åben, som på dens egen side; i drift står den helt åben',
    'Rørene er stålrør med flanger efter EN 10220 og EN 1092-1 i samme størrelse som pumpens studse; godstykkelsen er antaget',
  ],
  labels: [
    { id: 'pumpe', lag: 'dele', komponent: 'centrifugalpumpe', navn: 'Centrifugalpumpe', def: 'Pumpen giver væsken tryk: pumpehjulet slynger den ud i spiralhuset, hvor farten bliver omsat til tryk. Den suger fra sugeledningen og trykker op i trykledningen.' },
    { id: 'spjaeld', lag: 'dele', komponent: 'spjaeldventil', navn: 'Spjældventil', def: 'Afspærringsventilen i sugeledningen. Den er helt åben i drift og lukkes, når pumpen eller smudsfangeren skal skilles ad.' },
    { id: 'smuds', lag: 'dele', komponent: 'smudsfanger', navn: 'Smudsfanger', def: 'Sien fanger snavs, før det når pumpen. Den sidder i sugeledningen lige før pumpen; når den stopper til, falder trykket ved pumpens indløb, så den skal renses i tide.' },
    { id: 'kontra', lag: 'dele', komponent: 'kontraventil', navn: 'Kontraventil', def: 'Lukker, når pumpen stopper, så væsken i trykledningen ikke løber baglæns gennem pumpen og får den til at dreje den forkerte vej. Den sidder lige efter pumpen og før drøvleventilen.' },
    { id: 'ventil', lag: 'dele', komponent: 'saedeventil', navn: 'Drøvleventil', def: 'En sædeventil med V-port-kegle direkte på pumpens trykflange. Med den kan man drøvle flowet, så pumpen kører i det driftspunkt, anlægget skal bruge.' },
    { id: 'flowmaaler', lag: 'dele', komponent: 'flowmaaler', navn: 'Flowmåler', def: 'En magnetisk-induktiv flowmåler i trykledningen. Med den kan man se, hvor stort flowet er, og sammen med trykkene finde pumpens driftspunkt.' },
    { id: 'sugeledning', lag: 'dele', navn: 'Sugeledning', def: 'Røret ind til pumpen. Den skal være kort og lige med lavt tryktab, så trykket ved pumpens indløb ikke falder så meget, at pumpen kaviterer.' },
    { id: 'trykledning', lag: 'dele', navn: 'Trykledning', def: 'Røret fra pumpen ud til anlægget. Her er trykket højest lige efter pumpen og falder hen gennem ventiler og rør.' },
    { id: 'p1', lag: 'tryk', navn: 'Sugetryk', symbol: 'p_1', enhed: 'bar (Pa)', def: 'Trykket ved pumpens indløb. Det må ikke falde så langt, at væsken når sit damptryk.' },
    { id: 'p2', lag: 'tryk', navn: 'Afgangstryk', symbol: 'p_2', enhed: 'bar (Pa)', def: 'Trykket ved pumpens udløb, før drøvleventilen. Forskellen mellem p₂ og p₁ er det, pumpen løfter væsken med.' },
    { id: 'driftspunkt', lag: 'tryk', begreb: 'driftspunkt' },
    { id: 'tryktab', lag: 'tryk', begreb: 'tryktab' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const gruppe = new T.Group();

    // Pumpen uden ventil, i anlæggets skala
    const pumpe = bygPumpe(T, { medVentil: false });
    iSkala(T, pumpe, SKALA);
    gruppe.add(pumpe.gruppe);
    const pt = pumpe.tilslutninger!;

    // Kontraventilen direkte på trykflangen (strømning opad), så væsken ikke løber baglæns gennem pumpen, når den
    // stopper. Snittet (lokal +z) skal vende mod beskueren.
    const kontra = kontraventil.byg(T);
    forbind(T, kontra, 'ind', pt.tryk, { lokal: new T.Vector3(1, 0, 0), verden: new T.Vector3(1, 0, 0) }, SKALA);
    gruppe.add(kontra.gruppe);
    // Drøvleventilen oven på kontraventilen: håndhjulet op og udløbet mod lejebukken (lokal −x)
    const ventil = saedeventil.byg(T);
    forbind(T, ventil, 'ind', kontra.tilslutninger!.ud, { lokal: new T.Vector3(-1, 0, 0), verden: new T.Vector3(-1, 0, 0) }, SKALA);
    gruppe.add(ventil.gruppe);

    // Smudsfangeren direkte på sugeflangen. Strømningen går mod pumpen (−x), så den vendes om og spejles i sit
    // snitplan, så grenen stadig vender ned mod udløbet (pumpen) og snittet mod beskueren.
    const smuds = smudsfanger.byg(T);
    forbind(T, smuds, 'ud', pt.sug, { lokal: new T.Vector3(0, -1, 0), verden: new T.Vector3(0, -1, 0) }, SKALA, { spejlZ: true });
    gruppe.add(smuds.gruppe);

    // Afspærringsventil (spjældventil) før smudsfangeren, så pumpen kan skilles fra sugeledningen
    const spjæld = spjaeldventil.byg(T);
    forbind(T, spjæld, 'ud', smuds.tilslutninger!.ind, { lokal: new T.Vector3(0, 1, 0), verden: new T.Vector3(0, 1, 0) }, SKALA, { spejlZ: true });
    gruppe.add(spjæld.gruppe);

    // Rørene
    const sug = rør(T, m.hus, spjæld.tilslutninger!.ind, SUG_L, SKALA);
    const tryk = rør(T, m.hus, ventil.tilslutninger!.ud, TRYK_L, SKALA);
    // Flowmåleren i trykledningen. Strømningen går mod −x, så den vendes og spejles som smudsfangeren.
    const flow = flowmaaler.byg(T);
    forbind(T, flow, 'ind', tryk.ende, { lokal: new T.Vector3(0, 1, 0), verden: new T.Vector3(0, 1, 0) }, SKALA, { spejlZ: true });
    gruppe.add(flow.gruppe);
    const tryk2 = rør(T, m.hus, flow.tilslutninger!.ud, TRYK2_L, SKALA);
    gruppe.add(sug.mesh, tryk.mesh, tryk2.mesh);

    // Væsken i rørene: blå ind mod pumpen, turkis efter drøvleventilen (trykket er faldet over den)
    const ligeBånd = (fra: THREE.Vector3, til: THREE.Vector3, tvær: THREE.Vector3) =>
      [-1, 0, 1].map((k) => [fra, til].map((p) => p.clone().addScaledVector(tvær, k * 40 * SKALA).toArray() as [number, number, number]));
    const sugStrøm = strømbånd(T, ligeBånd(sug.ende.punkt, spjæld.tilslutninger!.ind.punkt, new T.Vector3(0, 1, 0)), { start: TRYKFARVER.lav, radius: 15 * SKALA, fart: 0.3, antal: 30, opacitet: 0.85 });
    const trykStrøm = strømbånd(T, ligeBånd(ventil.tilslutninger!.ud.punkt, tryk.ende.punkt, new T.Vector3(0, 1, 0)), { start: TRYKFARVER.midt, radius: 15 * SKALA, fart: 0.3, antal: 16, opacitet: 0.9 });
    const tryk2Strøm = strømbånd(T, ligeBånd(flow.tilslutninger!.ud.punkt, tryk2.ende.punkt, new T.Vector3(0, 1, 0)), { start: TRYKFARVER.midt, radius: 15 * SKALA, fart: 0.3, antal: 24, opacitet: 0.9 });
    gruppe.add(sugStrøm.gruppe, trykStrøm.gruppe, tryk2Strøm.gruppe);

    const midt = (a: THREE.Vector3, b: THREE.Vector3) => a.clone().add(b).multiplyScalar(0.5);
    const ankre: Record<string, THREE.Vector3> = {
      pumpe: pumpe.ankre.spiralhus.clone(),
      spjaeld: spjæld.ankre.sp_haandtag.clone(),
      smuds: smuds.ankre.s_daeksel.clone(),
      kontra: kontra.ankre.rvk_hus.clone(),
      ventil: ventil.ankre.ventil_overstykke.clone(),
      flowmaaler: flow.ankre.f_klemkasse.clone(),
      sugeledning: midt(spjæld.tilslutninger!.ind.punkt, sug.ende.punkt).add(new T.Vector3(0, (168.3 / 2) * SKALA, 0)),
      trykledning: midt(flow.tilslutninger!.ud.punkt, tryk2.ende.punkt).add(new T.Vector3(0, (139.7 / 2) * SKALA, 0)),
      p1: pumpe.ankre.p1.clone(),
      p2: pumpe.ankre.p2.clone(),
      driftspunkt: ventil.ankre.droevling.clone(),
      tryktab: midt(flow.tilslutninger!.ud.punkt, tryk2.ende.punkt),
    };
    return {
      gruppe,
      ankre,
      lagObjekter: { tryk: [...(pumpe.lagObjekter?.tryk ?? []), ...(spjæld.lagObjekter?.tryk ?? []), ...(smuds.lagObjekter?.tryk ?? []), ...(kontra.lagObjekter?.tryk ?? []), ...(ventil.lagObjekter?.tryk ?? []), ...(flow.lagObjekter?.tryk ?? []), sugStrøm.gruppe, trykStrøm.gruppe, tryk2Strøm.gruppe] },
      kamera: { position: [0.3, 1.3, 6.8], mål: [0, 0.5, 0] },
      opdater(t) {
        pumpe.opdater(t);
        spjæld.opdater(t);
        smuds.opdater(t);
        kontra.opdater(t);
        ventil.opdater(t);
        sugStrøm.opdater(t);
        flow.opdater(t);
        trykStrøm.opdater(t);
        tryk2Strøm.opdater(t);
      },
    };
  },
};

// Renseanlæg (biologisk rensning med aktiv slam) i miniature: pumpebrønd med dykpumpe, beluftningstank med bundbeluftere
// og kapselblæser, efterklaringstank og dekanter til afvanding af overskudsslammet, sat sammen af komponenternes egne
// modeller. Hver komponent er tegnet efter sit eget datablad på sin egen side; her er tankene, opstillingen og
// rørføringen antaget, og tankene er langt mindre end på et rigtigt anlæg.
// Verdens akser: x mod højre, y op (gulvet i y = 0), beskueren ved +z. Tankene og komponenterne er skåret i z = 0.
// Rørene er tegnet gennemsigtige, så strømbåndet kan ses indeni; returslamledningen ligger under gulvet.
import type * as THREE from 'three';
import { drej, materialer, strømbånd, type Kile } from '../dele';
import { dekanter } from '../dekanter';
import { dykpumpe } from '../dykpumpe';
import { kapselblaeser } from '../kapselblaeser';
import { membranpumpe } from '../membranpumpe';
import { flyt, iSkala } from '../placering';
import type { Anlaeg, Model, Tilslutning } from '../typer';

const SKALA = 1 / 2500; // enheder pr. mm
// Antaget: opstillingen i mm
const BRØND = { x: 0, r: 800, væg: 150, h: 2000, vand: 1300 };
const BLÆSER = { x: 1200, y: 800 };
const TANK = { x0: 1600, x1: 5600, z: 1000, væg: 200, h: 2500, vand: 2200 };
const KLARING = { x: 7600, r: 1750, væg: 150, h: 2500, vand: 2300 };
const KEMI = { x: -1550, r: 280, h: 1000, væske: 700 }; // tank med fældningskemikalie
const DOSER = { x: -1080, y: 620 }; // doseringspumpens ventilakse og monteringsplade
const DEK_X = 11290; // dekanterens nulpunkt (spejlet, så fødeøret vender mod efterklaringstanken)
const Y_UNDER = -300; // returslamledningen under gulvet

const SPILDEVAND = 0x7a6448;
const LUFT = 0xe3ecf2;
const KLARVAND = 0x5aa6c8;
const SLAM = 0x5b3f24;
const KEMIKALIE = 0xa0521d;

export const renseanlaeg: Anlaeg = {
  id: 'renseanlaeg',
  titel: 'Renseanlæg',
  beskrivelse: 'Et lille renseanlæg med aktiv slam skåret op: dykpumpen løfter spildevandet til beluftningstanken, kapselblæseren blæser luft ind gennem beluftere i bunden, slammet bundfælder i efterklaringstanken og pumpes tilbage, og overskudsslammet afvandes i dekanteren.',
  fag: 'Miljøteknik og renseanlæg',
  antaget: [
    'Tankene, pumpebrønden, blæserens stativ og rørføringen er valgt, så alle komponenter kan ses på én gang; tankene er langt mindre end på et rigtigt anlæg',
    'Rist, sandfang, forklaring, slampumper, polymerdosering og styring er ikke tegnet',
    'Fældningskemikaliet doseres i indløbet (forfældning); det kan også doseres i beluftningstanken',
    'Rørene er tegnet som gennemsigtige rør, og returslamledningen er lagt under gulvet, så den kan ses',
  ],
  labels: [
    { id: 'dyk', lag: 'dele', komponent: 'dykpumpe', navn: 'Dykpumpe', def: 'Står i bunden af pumpebrønden og løfter spildevandet op til beluftningstanken. Den starter og stopper efter niveauet i brønden.' },
    { id: 'blaeser', lag: 'dele', komponent: 'kapselblaeser', navn: 'Kapselblæser', def: 'Blæser luft ned til beluftere i bunden af beluftningstanken. Blæserne bruger en stor del af anlæggets strøm, så de styres efter iltindholdet i tanken.' },
    { id: 'dekanter', lag: 'dele', komponent: 'dekanter', navn: 'Dekanter', def: 'Afvander overskudsslammet, så det fylder meget mindre, før det køres bort. Vandet fra dekanteren løber tilbage til indløbet.' },
    { id: 'broend', lag: 'dele', navn: 'Pumpebrønd', def: 'Spildevandet løber til brønden med fald i ledningen. Der kan samles giftig svovlbrinte over vandet, så der skal måles og ventileres, før nogen går ned.' },
    { id: 'beluft', lag: 'dele', navn: 'Beluftningstank med beluftere', def: 'Luften fra blæseren kommer ud gennem membranbeluftere i bunden som fine bobler. Boblerne giver ilt til bakterierne og holder slammet svævende.' },
    { id: 'klaring', lag: 'dele', navn: 'Efterklaringstank', def: 'Vandet står roligt, så slamfnuggene synker til bunden. Det klare vand løber over kanten ud, og slammet trækkes ud i bunden.' },
    { id: 'dosering', lag: 'dele', komponent: 'membranpumpe', navn: 'Doseringspumpe', def: 'Doserer fældningskemikalie, fx jernklorid, i indløbet i takt med spildevandet. Pumpen kan styres efter flowet.' },
    { id: 'kemitank', lag: 'dele', navn: 'Kemikalietank', def: 'Tanken med fældningskemikalie står i en opsamlingsbakke, fordi kemikaliet er ætsende. Pumpen suger gennem en sugelanse, der går ned til lige over tankens bund.' },
    { id: 'fosforfaeld', lag: 'tryk', begreb: 'fosforfaeld' },
    { id: 'renseproces', lag: 'tryk', begreb: 'renseproces' },
    { id: 'aktivslam', lag: 'tryk', begreb: 'aktivslam' },
    { id: 'efterklaring', lag: 'tryk', begreb: 'efterklaring' },
    { id: 'slamalder', lag: 'tryk', begreb: 'slamalder' },
    { id: 'h2s', lag: 'tryk', begreb: 'h2s' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const S = SKALA;
    const v = (x: number, y: number, z = 0) => new T.Vector3(x * S, y * S, z * S);
    const gruppe = new T.Group();
    const beton = new T.MeshStandardMaterial({ color: 0xb9b4aa, roughness: 0.95, side: T.DoubleSide, clippingPlanes: snit });
    const væske = (farve: number, opacitet = 0.32) => new T.MeshStandardMaterial({ color: farve, transparent: true, opacity: opacitet, depthWrite: false, side: T.DoubleSide, clippingPlanes: snit });
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material) => {
      const g = new T.BoxGeometry((x1 - x0) * S, (y1 - y0) * S, (z1 - z0) * S);
      g.translate(((x0 + x1) / 2) * S, ((y0 + y1) / 2) * S, ((z0 + z1) / 2) * S);
      return new T.Mesh(g, mat);
    };
    // Runde tanke om en lodret akse, skåret i z = 0
    const FOR: Kile = [Math.PI, 2 * Math.PI];
    const rund = (x: number, pkt: [number, number][], mat: THREE.Material) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.position.x = x * S;
      g.add(drej(T, pkt.map(([r, y]) => [r * S, y * S] as [number, number]), mat, { kile: FOR }));
      gruppe.add(g);
    };

    // Pumpebrønd med spildevand og dykpumpen på bunden (spejlet, så trykstudsen vender mod tanken)
    const b = BRØND;
    rund(b.x, [[0.01, 0], [b.r, 0], [b.r, b.h], [b.r - b.væg, b.h], [b.r - b.væg, b.væg], [0.01, b.væg]], beton);
    rund(b.x, [[0.01, b.væg], [b.r - b.væg, b.væg], [b.r - b.væg, b.vand], [0.01, b.vand]], væske(SPILDEVAND));
    const dyk = dykpumpe.byg(T);
    iSkala(T, dyk, S);
    flyt(dyk, new T.Matrix4().makeTranslation(b.x * S, b.væg * S, 0).multiply(new T.Matrix4().makeScale(-1, 1, 1)));
    gruppe.add(dyk.gruppe);

    // Kemikalietanken og doseringspumpen på et stativ til venstre for brønden
    // Opsamlingsbakken: bund og kant; tanken står på bunden
    const bx0 = KEMI.x - KEMI.r - 60;
    const bx1 = KEMI.x + KEMI.r + 60;
    const bz = KEMI.r + 60;
    const yB = 15; // bakkens bund
    gruppe.add(
      kasse(bx0, bx1, 0, yB, -bz, bz, m.fod), kasse(bx0, bx0 + 15, yB, 120, -bz, bz, m.fod), kasse(bx1 - 15, bx1, yB, 120, -bz, bz, m.fod),
      kasse(bx0 + 15, bx1 - 15, yB, 120, -bz, -bz + 15, m.fod), kasse(bx0 + 15, bx1 - 15, yB, 120, bz - 15, bz, m.fod),
    );
    rund(KEMI.x, ([[0.01, 0], [KEMI.r, 0], [KEMI.r, KEMI.h], [KEMI.r - 10, KEMI.h], [KEMI.r - 10, 10], [0.01, 10]] as [number, number][]).map(([r, y]) => [r, y + yB] as [number, number]), væske(0xe9eef2, 0.55));
    rund(KEMI.x, ([[0.01, 10], [KEMI.r - 12, 10], [KEMI.r - 12, KEMI.væske], [0.01, KEMI.væske]] as [number, number][]).map(([r, y]) => [r, y + yB] as [number, number]), væske(KEMIKALIE, 0.6));
    const dos = membranpumpe.byg(T);
    iSkala(T, dos, S);
    flyt(dos, new T.Matrix4().makeTranslation(DOSER.x * S, DOSER.y * S, 0));
    gruppe.add(dos.gruppe);
    gruppe.add(kasse(DOSER.x + 30, DOSER.x + 190, 0, DOSER.y, -50, 50, m.fod)); // stativ under pumpen

    // Beluftningstanken: bund, bagvæg og endevægge (forvæggen er skåret væk), vand og beluftere i bunden
    const t = TANK;
    gruppe.add(
      kasse(t.x0, t.x1, 0, t.væg, -t.z, t.z, beton), kasse(t.x0, t.x0 + t.væg, 0, t.h, -t.z, t.z, beton),
      kasse(t.x1 - t.væg, t.x1, 0, t.h, -t.z, t.z, beton), kasse(t.x0, t.x1, 0, t.h, -t.z, -t.z + t.væg, beton),
      kasse(t.x0 + t.væg, t.x1 - t.væg, t.væg, t.vand, -t.z + t.væg, 0, væske(SPILDEVAND)),
    );
    const zBel = -400;
    const yBel = t.væg + 100;
    const fordeler = new T.Mesh(new T.CylinderGeometry(40 * S, 40 * S, (t.x1 - t.x0 - 2 * t.væg - 200) * S, 16), m.staal);
    fordeler.rotation.z = Math.PI / 2;
    fordeler.position.copy(v((t.x0 + t.x1) / 2, yBel, zBel));
    gruppe.add(fordeler);
    const xBel = Array.from({ length: 7 }, (_, i) => t.x0 + 450 + i * 500);
    for (const x of xBel) {
      const skive = new T.Mesh(new T.CylinderGeometry(120 * S, 120 * S, 30 * S, 24), m.gummi);
      skive.position.copy(v(x, yBel + 55, zBel));
      gruppe.add(skive);
    }

    // Kapselblæseren på et stativ mellem brønden og tanken
    const bl = kapselblaeser.byg(T);
    iSkala(T, bl, S);
    flyt(bl, new T.Matrix4().makeTranslation(BLÆSER.x * S, BLÆSER.y * S, 0));
    gruppe.add(bl.gruppe);
    for (const dx of [-100, 100]) {
      gruppe.add(kasse(BLÆSER.x + dx - 15, BLÆSER.x + dx + 15, BLÆSER.y - 20, BLÆSER.y, -260, 260, m.fod));
      for (const dz of [-240, 240]) gruppe.add(kasse(BLÆSER.x + dx - 15, BLÆSER.x + dx + 15, 0, BLÆSER.y - 20, dz - 15, dz + 15, m.fod));
    }

    // Efterklaringstanken med tragtbund, indløbscylinder i midten, klart vand og slamlag i tragten
    const k = KLARING;
    rund(k.x, [[0.01, 0], [k.r, 0], [k.r, k.h], [k.r - k.væg, k.h], [k.r - k.væg, 650], [300, 260], [0.01, 260]], beton);
    rund(k.x, [[380, 1300], [400, 1300], [400, k.h - 100], [380, k.h - 100]], m.hus);
    rund(k.x, [[0.01, 260], [300, 260], [k.r - k.væg, 650], [k.r - k.væg, k.vand], [0.01, k.vand]], væske(KLARVAND, 0.22));
    rund(k.x, [[0.01, 260], [300, 260], [1000, 470], [0.01, 900]], væske(SLAM, 0.75));

    // Dekanteren til højre (spejlet, så fødeøret vender mod efterklaringstanken)
    const dek = dekanter.byg(T);
    iSkala(T, dek, S);
    flyt(dek, new T.Matrix4().makeTranslation(DEK_X * S, 0, 0).multiply(new T.Matrix4().makeScale(-1, 1, 1)));
    gruppe.add(dek.gruppe);

    // Rør: gennemsigtige rør langs knækkede linjer, med strømbånd indeni
    const glas = new T.MeshStandardMaterial({ color: 0xc9d3de, transparent: true, opacity: 0.26, roughness: 0.3, depthWrite: false, side: T.DoubleSide });
    const båndene: { opdater(t: number): void; gruppe: THREE.Group }[] = [];
    const rør = (pkt: THREE.Vector3[], farve: number, r: number, medRør = true) => {
      if (medRør) {
        const kurve = new T.CatmullRomCurve3(pkt, false, 'catmullrom', 0.05);
        gruppe.add(new T.Mesh(new T.TubeGeometry(kurve, 200, r * S, 12, false), glas));
      }
      const bånd = strømbånd(T, [pkt.map((p) => p.toArray() as [number, number, number])], { start: farve, radius: r * 0.55 * S, fart: 0.3, antal: 18, opacitet: 0.9 });
      gruppe.add(bånd.gruppe);
      båndene.push(bånd);
    };
    const ud = (t: Tilslutning, l: number) => t.punkt.clone().addScaledVector(t.retning, l * S);
    // Indløbet til brønden og trykledningen fra dykpumpen op over kanten og ned i beluftningstanken
    rør([v(-2200, 1500), v(-b.r + b.væg, 1500), v(-300, 1350)], SPILDEVAND, 90);
    const dp = dyk.tilslutninger!.ud;
    rør([dp.punkt.clone(), ud(dp, 120), v(450, dp.punkt.y / S + 150), v(450, 2700), v(t.x0 + 500, 2700), v(t.x0 + 500, 2350)], SPILDEVAND, 50);
    // Luften fra blæseren ned under stativet, over tankvæggen og ned til fordelerrøret ved bunden
    const bu = bl.tilslutninger!.ud;
    rør([bu.punkt.clone(), ud(bu, 150), v(BLÆSER.x + 200, 450), v(t.x0 - 150, 450), v(t.x0 - 150, 2900), v(t.x0 + 350, 2900), v(t.x0 + 350, yBel, zBel), v(t.x0 + 400, yBel, zBel)], LUFT, 55);
    rør([v(BLÆSER.x, 1500), ud(bl.tilslutninger!.ind, 120), bl.tilslutninger!.ind.punkt.clone()], LUFT, 50, false);
    // Boblerne fra belufterne op gennem vandet
    const bobler = strømbånd(T, xBel.map((x, i) => [v(x, yBel + 80, zBel), v(x + 40, 900, zBel + 60), v(x - 30, 1600, zBel - 40), v(x + 20, t.vand, zBel + 30)].map((p) => p.toArray() as [number, number, number])), { start: LUFT, radius: 45 * S, fart: 0.5, antal: 10, opacitet: 0.7 });
    gruppe.add(bobler.gruppe);
    båndene.push(bobler);
    // Kemikaliet: fra tankens bund til pumpens sugeventil og fra trykventilen op i indløbsrøret
    const ds = dos.tilslutninger!.sug;
    const dt = dos.tilslutninger!.tryk;
    // Sugelansen går ned gennem tankens top til lige over bunden; ledningen går over bakkens kant til sugeventilen
    const yUd = ud(ds, 60).y / S;
    rør([v(KEMI.x + 120, yB + 40), v(KEMI.x + 120, KEMI.h + yB + 100), v(DOSER.x - 150, KEMI.h + yB + 100), v(DOSER.x - 150, yUd), ud(ds, 60), ds.punkt.clone()], KEMIKALIE, 12);
    rør([dt.punkt.clone(), ud(dt, 60), v(DOSER.x, 1500 - 70)], KEMIKALIE, 12);
    // Fra beluftningstanken over i efterklaringstankens indløbscylinder; klart vand ud over kanten
    rør([v(t.x1 - 300, 2000, -300), v(t.x1 + 300, 2000, -300), v(t.x1 + 300, 2750), v(k.x, 2750), v(k.x, 1900)], SPILDEVAND, 70);
    rør([v(k.x + 900, k.vand - 50, -200), v(k.x + k.r - 60, k.vand - 50, -200), v(k.x + k.r + 300, k.vand - 300), v(k.x + k.r + 300, 0)], KLARVAND, 60, false);
    // Slam fra bunden af tragten: tilbage til beluftningstanken (returslam) og videre til dekanteren (overskudsslam)
    rør([v(k.x, 300), v(k.x, Y_UNDER), v(t.x0 + 400, Y_UNDER), v(t.x0 + 400, t.væg + 300)], SLAM, 55);
    const fø = dek.tilslutninger!.foed;
    rør([v(k.x + 200, Y_UNDER), v(fø.punkt.x / S - 300, Y_UNDER), v(fø.punkt.x / S - 300, fø.punkt.y / S), fø.punkt.clone()], SLAM, 45);

    const ankre: Record<string, THREE.Vector3> = {
      dyk: dyk.ankre.dp_hus.clone(),
      blaeser: bl.ankre.rb_hus.clone(),
      dekanter: dek.ankre.de_tromle.clone(),
      broend: v(b.r - b.væg / 2, b.h - 200),
      beluft: v(xBel[3], yBel + 70, zBel),
      klaring: v(k.x - k.r + k.væg / 2, k.h - 300),
      dosering: dos.ankre.dd_hoved.clone(),
      kemitank: v(KEMI.x - KEMI.r, 850),
      fosforfaeld: v(DOSER.x, 1200),
      renseproces: v(-1900, 1500),
      aktivslam: v(3600, 1600, -300),
      efterklaring: v(k.x - 700, 1500),
      slamalder: v(5000, Y_UNDER),
      h2s: v(-(b.r - b.væg), b.vand + 300),
    };
    const modeller = [dyk, bl, dek, dos];
    return {
      gruppe,
      ankre,
      lagObjekter: { tryk: [...modeller.flatMap((md) => md.lagObjekter?.tryk ?? []), ...båndene.map((bb) => bb.gruppe)] },
      kamera: { position: [1.75, 2.1, 6.2], mål: [1.75, 0.45, 0] },
      opdater(tid) {
        for (const md of modeller) md.opdater(tid);
        for (const bb of båndene) bb.opdater(tid);
      },
    };
  },
};

// Blæreakkumulator HYDAC SB330-4 (standard, reparerbar fra bunden), tegnet efter HYDAC's katalog "Bladder
// accumulators SB" (HYDAC USA, PN 02068195, 4.21): de ydre mål fra måltabellen (s. B5) og delene fra snittet (s. B2).
// Snittet er ikke målfast, så det indre (blæren, tallerkenventilen og ventilernes indre) er skaleret efter det; det
// står i kilde.antaget.
// Akkumulatoren står lodret (y) med oliestudsen nederst, som HYDAC foreskriver. Forsiden (z > 0) er skåret væk.
import type * as THREE from 'three';
import { drej, fjeder, materialer, sekskant, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra kataloget (SB 330, størrelse 4, s. B5). Mål i mm.
const A = 415; // højde i alt
const B = 66; // oliestudsen under beholderen
const C = 58; // gasventilen over beholderen
const D = 168; // beholderens diameter
const E = 53; // oliestudsens diameter
const DN = 32; // tilslutning 1 1/4" (BSPP)

// Antaget (skaleret efter snittet)
const VÆG = 9; // beholderens godstykkelse (smedet stål)
const R = D / 2;
const Y0 = B; // beholderens bund
const Y1 = A - C; // beholderens top
const HOVED = 62; // højden af den runde top og bund

export const akkumulator: Komponent = {
  id: 'akkumulator',
  titel: 'Blæreakkumulator',
  beskrivelse: 'Blæreakkumulator skåret op: stålbeholder, gummiblære med gas, gasventil og oliestuds med tallerkenventil – og hvordan den gemmer olie under tryk.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'Bladder accumulators SB (catalog section)',
    udgiver: 'HYDAC',
    udgave: 'PN 02068195, 4.21',
    url: 'https://www.hydac.com/media/local_resources_usa/downloads/catalog/accumulators/accumulators-pdfs/bladder-accumulators_sb.pdf',
    model: 'SB330-4, standard, reparerbar fra bunden, 1 1/4" BSPP',
    maal: [
      'Højden i alt og beholderens diameter',
      'Gasventilens højde over beholderen og oliestudsens længde og diameter',
      'Tilslutningens størrelse',
    ],
    antaget: [
      'Snittet i kataloget er ikke målfast: beholderens godstykkelse og form, blæren, tallerkenventilen med fjeder og gasventilens indre er skaleret efter det',
      'Blæren er vist delvist trykket sammen, som når akkumulatoren er ladet med olie',
    ],
    stykliste: 'Snittet i kataloget med navnene på delene',
  },
  dele: [
    { navn: 'Beholder', label: 'sb_beholder' },
    { navn: 'Blære', label: 'sb_blaere' },
    { navn: 'Gasventilindsats', label: 'sb_gasventil' },
    { navn: 'Ventilhætte', label: 'sb_gasventil' },
    { navn: 'Beskyttelseshætte', label: 'sb_gasventil' },
    { navn: 'Låsemøtrik ved gasventilen', label: 'sb_gasventil' },
    { navn: 'O-ring ved gasventilen', label: 'sb_gasventil' },
    { navn: 'Typeskilt', label: 'sb_beholder' },
    { navn: 'Tallerkenventil', label: 'sb_tallerken' },
    { navn: 'Støttering mod ekstrudering', label: 'sb_studs' },
    { navn: 'Tætningsringe', label: 'sb_studs' },
    { navn: 'Afstandsring', label: 'sb_studs' },
    { navn: 'Låsemøtrik ved oliestudsen', label: 'sb_studs' },
    { navn: 'Oliestuds', label: 'sb_studs' },
    { navn: 'Tætningsring', label: 'sb_studs' },
    { navn: 'Udluftningsskrue', label: 'sb_udluft' },
  ],
  labels: [
    { id: 'sb_beholder', lag: 'dele', navn: 'Beholder', def: 'Trykbeholderen af smedet stål. Den er godkendt som trykbeholder og har et typeskilt med højeste tryk og fortryk. Den må ikke svejses i eller bearbejdes.' },
    { id: 'sb_blaere', lag: 'dele', navn: 'Blære med gas', def: 'En lukket gummiblære fyldt med kvælstof. Når der pumpes olie ind, trykkes blæren sammen, og gassen bliver presset sammen som en fjeder. Når trykket i anlægget falder, udvider gassen sig og skubber olien ud igen.' },
    { id: 'sb_gasventil', lag: 'dele', navn: 'Gasventil', def: 'Ventilen i toppen, som blæren fyldes med kvælstof igennem. Den har en indsats som en bilventil, en ventilhætte og en beskyttelseshætte. Gasfortrykket måles og efterfyldes her med et særligt fyldeudstyr, aldrig med luft eller ilt.' },
    { id: 'sb_tallerken', lag: 'dele', navn: 'Tallerkenventil', def: 'En fjederbelastet tallerken i oliestudsen. Når akkumulatoren er tømt for olie, trykker blæren tallerkenen ned, så blæren ikke bliver presset ud i studsen og ødelagt.' },
    { id: 'sb_studs', lag: 'dele', navn: 'Oliestuds', def: 'Studsen i bunden, hvor olien kommer ind og ud. Den er holdt fast af en låsemøtrik og tætnet med ringe, så hele den nederste ventil kan tages ud, når blæren skal skiftes.' },
    { id: 'sb_udluft', lag: 'dele', navn: 'Udluftningsskrue', def: 'En lille skrue i oliestudsen, så luft kan lukkes ud, og så man kan se, at olietrykket er væk, før der arbejdes på akkumulatoren.' },
    { id: 'akkumulator', lag: 'tryk', begreb: 'akkumulator', def: 'Akkumulatoren optager olie under tryk og giver den tilbage, når anlægget skal bruge meget flow i kort tid, når pumpen stopper, eller når der kommer trykstød. Gassen i blæren virker som en fjeder: jo mere olie der presses ind, jo højere bliver trykket.' },
    { id: 'sb_fortryk', lag: 'tryk', navn: 'Gasfortryk', symbol: 'p_0', enhed: 'bar', def: 'Trykket i blæren, når akkumulatoren er tom for olie. Det skal være lavere end det laveste driftstryk, ellers kommer der aldrig olie ind. Det tjekkes jævnligt, fordi gassen langsomt siver gennem gummiet.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 280; // 1 enhed = 280 mm, så akkumulatoren bliver cirka halvanden enhed høj
    const gruppe = new T.Group();
    // a: lodret akse langs lokal z (verdens y); lokal y = verdens −z, så kilen [π, 2π] fjerner forsiden
    const a = new T.Group();
    a.rotation.x = -Math.PI / 2;
    gruppe.add(a);
    const FOR: Kile = [Math.PI, 2 * Math.PI];
    const dr = (pkt: [number, number][], mat: THREE.Material) => drej(T, pkt.map(([r, z]) => [mm(r), mm(z)] as [number, number]), mat, { kile: FOR });
    /** Punkter på en kvart ellipse (beholderens runde ender) fra r = rFra til r = rTil. */
    const ende = (cy: number, rr: number, h: number, op: boolean, rTil: number, n = 10): [number, number][] => {
      const pk: [number, number][] = [];
      const t1 = Math.acos(rTil / rr);
      for (let i = 0; i <= n; i++) {
        const t = (t1 * i) / n;
        pk.push([rr * Math.cos(t), cy + (op ? 1 : -1) * h * Math.sin(t)]);
      }
      return pk;
    };

    // Beholder: cylinder med runde ender og åbninger til gasventil (top) og oliestuds (bund)
    const ri = R - VÆG;
    const cyl0 = Y0 + HOVED;
    const cyl1 = Y1 - HOVED;
    const ydre: [number, number][] = [...ende(cyl0, R, HOVED, false, 34).reverse(), ...ende(cyl1, R, HOVED, true, 22)];
    const indre: [number, number][] = [...ende(cyl1, ri, HOVED - VÆG, true, 22).reverse(), ...ende(cyl0, ri, HOVED - VÆG, false, 34)];
    const beholder = dr([...ydre, ...indre], m.hus);
    // Typeskilt: en kegleformet plade på skulderen
    const skilt = dr([[40, Y1 - 6], [60, Y1 - 20], [62, Y1 - 18], [42, Y1 - 4]], m.alu);
    // Blære: lukket gummiblære, trykket lidt sammen af olien (bunden hæver sig fra beholderens bund)
    const bb = 150; // blærens bund
    const blære = dr([
      [20, Y1 - 8], ...ende(cyl1, ri - 3, HOVED - VÆG - 3, true, 20).reverse(),
      [ri - 3, bb + 50], [ri - 20, bb + 8], [40, bb], [0.01, bb - 2], [0.01, bb + 3], [38, bb + 5], [ri - 24, bb + 12], [ri - 7, bb + 52],
      ...ende(cyl1, ri - 7, HOVED - VÆG - 7, true, 20), [20, Y1 - 12],
    ], m.gummi);
    // Gasventil: hus med låsemøtrik, O-ring, indsats, beskyttelseshætte og ventilhætte
    const gas = new T.Group();
    gas.add(dr([[6, Y1 - 14], [17, Y1 - 14], [17, A - 24], [6, A - 24]], m.staalSnit));
    gas.add(sekskant(T, mm(24), mm(Y1), mm(Y1 + 12), m.staal, mm(17)));
    gas.add(dr([[17, Y1 + 12], [19, Y1 + 12], [19, Y1 + 15], [17, Y1 + 15]], m.gummi));
    gas.add(dr([[0.01, A - 30], [4, A - 30], [4, A - 12], [0.01, A - 12]], m.staal));
    gas.add(dr([[18, Y1 + 16], [22, Y1 + 16], [22, A - 2], [9, A], [0.01, A], [0.01, A - 3], [8, A - 3], [18, A - 5]], m.plast));
    gas.add(dr([[0.01, A - 12], [7, A - 12], [7, A - 6], [0.01, A - 6]], m.staalSnit));
    // Oliestuds med gevind, låsemøtrik, støttering, tætnings- og afstandsringe, tallerkenventil og udluftningsskrue
    const studs = new T.Group();
    studs.add(dr([[16, 0], [21, 0], [21, 24], [E / 2, 24], [E / 2, Y0 + 26], [36, Y0 + 26], [36, Y0 + 32], [16, Y0 + 32]], m.staalSnit));
    studs.add(sekskant(T, mm(38), mm(Y0 - 12), mm(Y0), m.staal, mm(E / 2)));
    studs.add(dr([[E / 2, Y0 + 2], [34, Y0 + 2], [34, Y0 + 8], [E / 2, Y0 + 8]], m.bronze));
    studs.add(dr([[E / 2, Y0 + 9], [34, Y0 + 9], [34, Y0 + 13], [E / 2, Y0 + 13]], m.gummi));
    studs.add(dr([[E / 2, Y0 + 14], [34, Y0 + 14], [34, Y0 + 22], [E / 2, Y0 + 22]], m.staalSnit));
    const tallerken = new T.Group();
    tallerken.add(dr([[0.01, Y0 + 38], [36, Y0 + 40], [36, Y0 + 44], [6, Y0 + 46], [0.01, Y0 + 46]], m.staalSnit));
    tallerken.add(dr([[0.01, 30], [5, 30], [5, Y0 + 40], [0.01, Y0 + 40]], m.staal));
    tallerken.add(fjeder(T, mm(11), mm(1.6), mm(34), mm(Y0 + 30), 8, m.fjeder, FOR));
    const udluft = new T.Group();
    const skrue = new T.Mesh(new T.CylinderGeometry(mm(5), mm(5), mm(14), 16), m.staal);
    skrue.rotation.z = Math.PI / 2;
    skrue.position.set(mm(E / 2 + 4), mm(36), 0);
    udluft.add(skrue);
    a.add(beholder, skilt, blære, gas, studs, tallerken);
    gruppe.add(udluft);

    // Olien: ind gennem studsen, forbi tallerkenen og ud omkring blæren
    const kurver: [number, number, number][][] = [-1, 1].map((s) =>
      [[s * 8, -50, 0], [s * 8, 30, 0], [s * 12, Y0 + 30, 0], [s * 45, Y0 + 50, 0], [s * (ri - 10), Y0 + 90, 0], [s * (ri - 2), 210, 0]].map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]));
    const strøm = strømbånd(T, kurver, { start: TRYKFARVER.høj, radius: mm(5), fart: 0.25, antal: 20, opacitet: 0.9 });
    gruppe.add(strøm.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        sb_beholder: p(R, 260),
        sb_blaere: p(-(ri - 5), 260),
        sb_gasventil: p(20, A - 10),
        sb_tallerken: p(30, Y0 + 44),
        sb_studs: p(-E / 2, 40),
        sb_udluft: p(E / 2 + 10, 36),
        akkumulator: p(0, 250),
        sb_fortryk: p(-30, Y1 - 40),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [0.4, 1.0, 2.6], mål: [0, 0.72, 0] },
      opdater(t) {
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        olie: { punkt: p(0, 0), retning: new T.Vector3(0, -1, 0), dn: DN },
      },
    };
  },
};

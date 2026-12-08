// Ekspansionsbeholder (trykekspansion med membran) Reflex N 50, tegnet efter Reflex' datablad "Reflex N 50, expansion
// vessel, white, 6/1.5 bar" (PR1724en 06-17): diameter, højde, vandtilslutningens højde og størrelse, tryk, membranens
// materiale og opbygningen (to skaller, fødder fra 35 liter). Skallernes form, membranens stilling og fødderne er
// tegnet efter produktbilledet; det står i kilde.antaget.
// Beholderens akse er lodret (y). y = 0 er gulvet. Vandtilslutningen vender mod +x. Forsiden (z > 0) er skåret væk.
import type * as THREE from 'three';
import { drej, materialer, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (N 50). Mål i mm.
const D = 441; // diameter
const HØJDE = 487; // højde
const Y_VAND = 175; // vandtilslutningens højde
const R_TILSLUTNING = 26.4 / 2; // R 3/4" (rørgevind, udvendig diameter)

// Antaget (efter produktbilledet)
const R = D / 2 - 5.5; // skallernes radius (kanten stikker lidt ud)
const T_SKAL = 2.5;
const Y_BUND = 38; // bundens laveste punkt
const Y_BUND_KANT = 120; // hvor bunden går over i den cylindriske del
const Y_SØM = 263; // samlingen mellem de to skaller, hvor membranen er spændt fast
const Y_TOP_KANT = 400;
const Y_TOP = HØJDE - 17; // toppens højeste punkt (gasventilen står over)
const NEDBØJNING = 90; // membranens nedbøjning midt på, når der er lidt vand i beholderen

export const ekspansionsbeholder: Komponent = {
  id: 'ekspansionsbeholder',
  titel: 'Ekspansionsbeholder',
  beskrivelse: 'Lukket ekspansionsbeholder skåret op: en membran deler beholderen i en vandside og en gasside. Når vandet i anlægget varmes op og udvider sig, presses det ind i beholderen og trykker gassen sammen, så trykket kun stiger lidt.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'Reflex N 50, expansion vessel, white, 6/1.5 bar (data sheet)',
    udgiver: 'Reflex Winkelmann',
    udgave: 'PR1724en 06-17',
    url: 'https://xom-web.reflex.de/xom-rest/assets/8c433d9a-2304-4375-801c-7bd28642e1a2/content?locale=en',
    model: 'Reflex N 50, artikel 7209400',
    maal: [
      'Beholderens diameter og højde',
      'Vandtilslutningens højde over gulvet og gevindstørrelse',
      'Nominelt volumen og nyttevolumen, største driftstryk og fortrykket fra fabrikken',
      'Membranens materiale (SBR), og at membranen ikke kan skiftes',
      'Største system- og driftstemperatur',
    ],
    antaget: [
      'Skallernes form, samlingens højde og fødderne er tegnet efter produktbilledet',
      'Membranen er vist i en fast stilling med lidt vand i beholderen; den bevæger sig, når vandmængden ændres',
      'Gasventilen i toppen er tegnet som en almindelig dækventil',
      'Tilslutningen er vist som en gevindstuds uden på skallen; skallen er ikke vist med hul',
    ],
    stykliste: 'Databladets beskrivelse (to skaller med epoxybelægning, membran efter DIN EN 13831, gevindtilslutning)',
  },
  dele: [
    { navn: 'Beholder', label: 'eb_beholder' },
    { navn: 'Membran', label: 'eb_membran' },
    { navn: 'Vandtilslutning', label: 'eb_tilslutning' },
  ],
  labels: [
    { id: 'eb_beholder', lag: 'dele', gruppe: 'Beholder', navn: 'Beholder', def: 'To skaller af stål er samlet i kanten om midten. Beholderen er belagt med epoxy og bygget efter den europæiske standard for membranekspansionsbeholdere.' },
    { id: 'eb_membran', lag: 'dele', gruppe: 'Beholder', navn: 'Membran', def: 'Membranen af gummi (SBR) er spændt fast i kanten mellem de to skaller. Den holder vandet og gassen adskilt og bøjer op og ned, når vandmængden i beholderen ændres. Den kan ikke skiftes.' },
    { id: 'eb_gas', lag: 'dele', gruppe: 'Beholder', navn: 'Gasside', def: 'Over membranen er der kvælstof under tryk. Gassen virker som en fjeder: den trykkes sammen, når der kommer vand ind, og skubber vandet ud igen, når anlægget køler af.' },
    { id: 'eb_vand', lag: 'dele', gruppe: 'Beholder', navn: 'Vandside', def: 'Under membranen står anlæggets vand. Mængden vokser, når vandet varmes op, og falder, når det køler af.' },
    { id: 'eb_tilslutning', lag: 'dele', gruppe: 'Beholder', navn: 'Vandtilslutning', def: 'Beholderen tilsluttes anlægget med en gevindstuds, normalt på returen før pumpen. Røret bør have en afspærring med aftapning, så beholderen kan kontrolleres uden at tømme anlægget.' },
    { id: 'eb_ventil', lag: 'dele', gruppe: 'Beholder', navn: 'Gasventil', def: 'Her måles og justeres fortrykket, mens vandsiden er uden tryk. Er trykket faldet, kan beholderen ikke længere tage udvidelsen, og sikkerhedsventilen begynder at åbne.' },
    { id: 'eb_fod', lag: 'dele', gruppe: 'Beholder', navn: 'Fødder', def: 'Beholderne står lodret på tre fødder fra de mellemstore størrelser og op. De mindste hænger på væggen.' },
    { id: 'eb_fortryk', lag: 'tryk', navn: 'Fortryk', def: 'Gassens tryk, når der ikke er vand i beholderen. Det indstilles efter den statiske højde fra beholderen til anlæggets top, så der er lidt vand i beholderen, når anlægget er koldt.' },
    { id: 'eb_udvidelse', lag: 'tryk', navn: 'Udvidelse', def: 'Vand fylder mere, når det bliver varmt. Det ekstra vand presses ind i beholderen, gassen trykkes sammen, og anlæggets tryk stiger kun lidt i stedet for at stige voldsomt.' },
    { id: 'eb_nytte', lag: 'tryk', navn: 'Nyttevolumen', def: 'Den største vandmængde, beholderen kan tage. Den er mindre end beholderens volumen, fordi gassen skal have plads, når den er trykket sammen.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 300; // 1 enhed = 300 mm
    const FOR: Kile = [Math.PI, 2 * Math.PI]; // med lodret akse: fjerner z > 0
    const FOR_X: Kile = [Math.PI / 2, (3 * Math.PI) / 2]; // med vandret akse langs x: fjerner z > 0
    const gruppe = new T.Group();
    const lod = new T.Group();
    lod.rotation.x = -Math.PI / 2; // lokal z → verdens y
    gruppe.add(lod);
    const dr = (pkt: [number, number][], mat: THREE.Material) => drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: FOR });
    const hvid = m.hus.clone();
    hvid.color.setHex(0xe9ebee);

    // Kurver: bund og top som halve ellipser, membranen som en bue fra kanten ned mod midten
    const n = 24;
    const ellipse = (a: number, b: number, yKant: number, op: boolean) => {
      const pk: [number, number][] = [];
      for (let i = 0; i <= n; i++) {
        const v = (i / n) * (Math.PI / 2);
        pk.push([Math.max(0.01, a * Math.sin(v)), yKant + (op ? 1 : -1) * b * Math.cos(v)]);
      }
      return pk; // fra aksen ud til kanten
    };
    const membran = (forskyd: number) => {
      const pk: [number, number][] = [];
      for (let i = 0; i <= n; i++) {
        const r = Math.max(0.01, (R - T_SKAL - 0.1) * (i / n));
        pk.push([r, Y_SØM - NEDBØJNING * (1 - (r / (R - T_SKAL)) ** 2) - forskyd]);
      }
      return pk; // fra aksen ud til kanten
    };
    const rev = (pk: [number, number][]) => [...pk].reverse();

    // Skallerne og kanten
    const bundUd = ellipse(R, Y_BUND_KANT - Y_BUND, Y_BUND_KANT, false);
    const bundInd = ellipse(R - T_SKAL, Y_BUND_KANT - Y_BUND - T_SKAL, Y_BUND_KANT, false);
    lod.add(dr([...bundUd, [R, Y_SØM], [R - T_SKAL, Y_SØM], ...rev(bundInd)], hvid));
    const topUd = ellipse(R, Y_TOP - Y_TOP_KANT, Y_TOP_KANT, true);
    const topInd = ellipse(R - T_SKAL, Y_TOP - Y_TOP_KANT - T_SKAL, Y_TOP_KANT, true);
    lod.add(dr([[R - T_SKAL, Y_SØM], [R, Y_SØM], ...rev(topUd), ...topInd], hvid));
    lod.add(dr([[R, Y_SØM - 8], [D / 2, Y_SØM - 8], [D / 2, Y_SØM + 8], [R, Y_SØM + 8]], hvid));

    // Membranen, vandet under den og gassen over den
    lod.add(dr([...membran(0), ...rev(membran(3))], m.gummi));
    const vandMat = new T.MeshStandardMaterial({ color: 0x3d8fe0, transparent: true, opacity: 0.35, depthWrite: false, side: T.DoubleSide, clippingPlanes: snit });
    const gasMat = new T.MeshStandardMaterial({ color: 0xf3e3a8, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide, clippingPlanes: snit });
    // Vandet og gassen ligger en anelse inden for skallen, så fladerne ikke ligger oven i hinanden og flimrer
    const ind = 0.8;
    const bundVand = ellipse(R - T_SKAL - ind, Y_BUND_KANT - Y_BUND - T_SKAL - ind, Y_BUND_KANT, false);
    const topGas = ellipse(R - T_SKAL - ind, Y_TOP - Y_TOP_KANT - T_SKAL - ind, Y_TOP_KANT, true);
    const kant = (pk: [number, number][]) => pk.map(([r, y]) => [Math.min(r, R - T_SKAL - ind), y] as [number, number]);
    lod.add(dr([...bundVand, [R - T_SKAL - ind, Y_SØM - 3.4], ...rev(kant(membran(3.4)))], vandMat));
    lod.add(dr([...kant(membran(-0.4)), [R - T_SKAL - ind, Y_TOP_KANT], ...rev(topGas).slice(1)], gasMat));

    // Gasventilen i toppen med hætte
    lod.add(dr([[0.01, Y_TOP + 0.1], [8, Y_TOP + 0.1], [8, Y_TOP + 6], [5, Y_TOP + 6], [5, HØJDE - 7], [0.01, HØJDE - 7]], m.staalSnit));
    lod.add(dr([[0.01, HØJDE - 7], [6.5, HØJDE - 7], [6.5, HØJDE], [0.01, HØJDE]], m.gummi));

    // Vandtilslutningen: gevindstuds på skallen
    const vandret = new T.Group();
    vandret.rotation.y = Math.PI / 2; // lokal z → verdens x
    vandret.position.y = mm(Y_VAND);
    vandret.add(drej(T, ([[9, R + 0.1], [R_TILSLUTNING, R + 0.1], [R_TILSLUTNING, R + 32], [9, R + 32]] as [number, number][]).map(([r, x]) => [mm(r), mm(x)] as [number, number]), m.staalSnit, { kile: FOR_X }));
    vandret.add(drej(T, ([[R_TILSLUTNING, R + 0.1], [R_TILSLUTNING + 4, R + 0.1], [R_TILSLUTNING + 4, R + 10], [R_TILSLUTNING, R + 10]] as [number, number][]).map(([r, x]) => [mm(r), mm(x)] as [number, number]), m.staalSnit, { kile: FOR_X }));
    gruppe.add(vandret);

    // Tre fødder (den ene ligger i snittet)
    const fødder: THREE.Vector3[] = [];
    for (const v of [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3]) {
      const ben = new T.Mesh(new T.BoxGeometry(mm(4), mm(70), mm(30)), hvid);
      ben.position.set(mm(160 * Math.cos(v)), mm(35), mm(160 * Math.sin(v)));
      ben.rotation.y = -v;
      const sko = new T.Mesh(new T.BoxGeometry(mm(40), mm(4), mm(30)), hvid);
      sko.position.set(mm(178 * Math.cos(v)), mm(2), mm(178 * Math.sin(v)));
      sko.rotation.y = -v;
      gruppe.add(ben, sko);
      fødder.push(new T.Vector3(mm(160 * Math.cos(v)), mm(30), mm(160 * Math.sin(v))));
    }

    // Vandet, der presses ind gennem tilslutningen, når anlægget varmes op
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const strømme = [-4, -14].map((z, i) => P([[380, Y_VAND + i * 4 - 2, z * 0.4], [R + 40, Y_VAND + i * 4 - 2, z * 0.4], [R - 20, Y_VAND + i * 4, z], [140, 188 + i * 6, z * 1.6], [80, 160 + i * 8, z * 3], [20, 130 + i * 6, z * 4]]));
    const strøm = strømbånd(T, strømme, { start: TRYKFARVER.midt, radius: mm(5), fart: 0.18, antal: 10, opacitet: 0.9 });
    gruppe.add(strøm.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    const yMembran = (r: number) => Y_SØM - NEDBØJNING * (1 - (r / (R - T_SKAL)) ** 2) - 1.5;
    return {
      gruppe,
      ankre: {
        eb_beholder: p(-(R - T_SKAL / 2), 330),
        eb_membran: p(-120, yMembran(120)),
        eb_gas: p(-60, 360, -20),
        eb_vand: p(-90, 110, -20),
        eb_tilslutning: p(R + 20, Y_VAND + (9 + R_TILSLUTNING) / 2),
        eb_ventil: p(0, HØJDE),
        eb_fod: fødder[0],
        eb_fortryk: p(60, 420, -20),
        eb_udvidelse: p(R + 40, Y_VAND - 2, -1.6),
        eb_nytte: p(-40, 200, -30),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [1.2, 1.0, 3.0], mål: [0.05, 0.8, 0] },
      opdater(t) {
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        vand: { punkt: p(R + 32, Y_VAND), retning: new T.Vector3(1, 0, 0), dn: 20 },
      },
    };
  },
};

// SCR-katalysator (DeNOx) til en dieselmotor, Ecospray DeNOx SCR i størrelsen til en motor på et par megawatt med
// marine diesel. Tegnet efter Ecospray's produktkort: tabellen over reaktorens størrelse (antal lag, højden med
// kegler, længde og bredde), opbygningen (urinstoftank, doseringsenhed, injektionskammer med blander og reaktor med
// katalysatorlag) og de tekniske data (substrat, materialer). Kortet har ikke et snit, så lagenes opbygning,
// injektoren og blanderens vinger er tegnet efter den almindelige opbygning; det står i kilde.antaget.
// y er højden fra injektionskammerets bund, og reaktorens akse er y-aksen. Forsiden (z > 0) er skåret væk.
import type * as THREE from 'three';
import { drej, materialer, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra produktkortets tabel (motor på et par megawatt, marine diesel). Mål i mm.
const LAG = 3; // antal katalysatorlag
const H2 = 2200; // reaktorens højde med kegler
const L = 1300; // reaktorens længde og bredde
const W = 1300;

// Antaget: rør, kegler, lagenes højde og injektionskammeret
const D_RØR = 508; // udstødsrøret
const H1 = 2000; // injektionskammeret med blander
const H_KEGLE = 450;
const H_LAG = 300; // hvert lags højde
const MODUL = 100; // katalysatormodulernes deling
const T = 10; // pladetykkelse

export const scr: Komponent = {
  id: 'scr',
  titel: 'SCR-katalysator',
  beskrivelse: 'SCR-anlæg til at fjerne kvælstofilter fra udstødningen, skåret op: urinstof sprøjtes ind i udstødsrøret og blandes med røggassen, og i reaktorens katalysatorlag reagerer ammoniakken med kvælstofilterne og bliver til kvælstof og vand.',
  fag: 'Miljøteknik og renseanlæg',
  kilde: {
    titel: 'DeNOx SCR (product card)',
    udgiver: 'Ecospray',
    udgave: 'Product card DeNOx 2024',
    url: 'https://ecospray.eu/wp-content/uploads/2024/09/Ecospray_Product-Card_DeNOx_2024.pdf',
    model: 'Firkantet reaktor til en motor på et par megawatt med marine diesel, tre lag',
    maal: [
      'Antal katalysatorlag, reaktorens højde med kegler og dens længde og bredde (tabellen)',
      'Opbygningen: urinstoftank, doseringsenhed, injektionskammer med blander og reaktor med katalysatorer (kortets tegning)',
      'Substrat af metal eller keramik med fine kanaler, vanadiumbaseret katalysator, rustfrit stål i reaktor og injektionskammer og en anden stålkvalitet i blanderen',
    ],
    antaget: [
      'Kortet har ikke et snit: lagenes højde og bærebjælker, inspektionslugerne, injektoren, blanderens vinger og doseringsenheden er tegnet efter den almindelige opbygning',
      'Katalysatorerne er tegnet som moduler i et gitter; de fine kanaler i substratet er for små til at vises',
      'Udstødsrørets diameter og injektionskammerets længde er antaget, og keglerne er tegnet firkantede',
    ],
    stykliste: 'Kortets beskrivelse af opbygningen og de tekniske data; delene efter den almindelige opbygning',
  },
  dele: [
    { navn: 'Reaktorhus af rustfrit stål', label: 'scr_reaktor' },
    { navn: 'Katalysatorlag (moduler)', label: 'scr_lag' },
    { navn: 'Indløbs- og udløbskegle', label: 'scr_kegle' },
    { navn: 'Inspektionsluger', label: 'scr_luge' },
    { navn: 'Injektionskammer', label: 'scr_kammer' },
    { navn: 'Urinstofinjektor', label: 'scr_injektor' },
    { navn: 'Blander', label: 'scr_blander' },
    { navn: 'Doseringsenhed', label: 'scr_doser' },
  ],
  labels: [
    { id: 'scr_reaktor', lag: 'dele', gruppe: 'SCR-anlæg', navn: 'Reaktor', def: 'Reaktorhuset holder katalysatorlagene. Røggassen strømmer gennem lagene, og trykfaldet holdes lavt, så motorens modtryk ikke stiger for meget.' },
    { id: 'scr_lag', lag: 'dele', gruppe: 'SCR-anlæg', navn: 'Katalysatorlag', def: 'Hvert lag består af moduler med tusindvis af fine kanaler belagt med katalysator. Lagene udskiftes, når virkningen falder efter mange tusinde driftstimer.' },
    { id: 'scr_kegle', lag: 'dele', gruppe: 'SCR-anlæg', navn: 'Kegler', def: 'Keglerne fordeler røggassen fra røret over hele lagenes tværsnit og samler den igen bagefter. En jævn fordeling giver bedst rensning.' },
    { id: 'scr_luge', lag: 'dele', gruppe: 'SCR-anlæg', navn: 'Inspektionsluger', def: 'Gennem lugerne kan lagene efterses, renses for sod og skiftes.' },
    { id: 'scr_kammer', lag: 'dele', gruppe: 'SCR-anlæg', navn: 'Injektionskammer', def: 'Et lige stykke udstødsrør før reaktoren, hvor urinstoffet fordamper og bliver til ammoniak, inden røggassen når katalysatoren.' },
    { id: 'scr_injektor', lag: 'dele', gruppe: 'SCR-anlæg', navn: 'Urinstofinjektor', def: 'Dysen sprøjter urinstofopløsning fint ud i røggassen. Mængden styres efter motorens belastning, så der ikke kommer for meget ammoniak ud af skorstenen.' },
    { id: 'scr_blander', lag: 'dele', gruppe: 'SCR-anlæg', navn: 'Blander', def: 'Skrå vinger sætter røggassen i hvirvel, så ammoniakken bliver blandet jævnt, før den når reaktoren.' },
    { id: 'scr_doser', lag: 'dele', gruppe: 'SCR-anlæg', navn: 'Doseringsenhed', def: 'Enheden pumper urinstof fra tanken til injektoren og måler mængden.' },
    { id: 'scr_reaktion', lag: 'tryk', navn: 'Reaktion', def: 'I katalysatoren reagerer ammoniakken med kvælstofilterne og bliver til kvælstof og vand.' },
    { id: 'scr_temp', lag: 'tryk', navn: 'Temperatur', def: 'Katalysatoren virker kun, når røggassen er varm nok. Er den for kold, dannes der salte, der sætter sig i kanalerne.' },
  ],
  byg(T3): Model {
    const snit = [new T3.Plane(new T3.Vector3(0, 0, -1), 0)];
    const m = materialer(T3, { x: snit, z: snit });
    const mm = (x: number) => x / 1200; // 1 enhed = 1,2 m
    const FOR: Kile = [Math.PI, 2 * Math.PI]; // med lodret akse: fjerner z > 0
    const gruppe = new T3.Group();
    const lod = new T3.Group();
    lod.rotation.x = -Math.PI / 2; // lokal z → verdens y
    gruppe.add(lod);
    const dr = (pkt: [number, number][], mat: THREE.Material) => lod.add(drej(T3, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: FOR }));
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material, mål: THREE.Object3D = gruppe) => {
      const g = new T3.BoxGeometry(mm(Math.abs(x1 - x0)), mm(Math.abs(y1 - y0)), mm(Math.abs(z1 - z0)));
      g.translate(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      const me = new T3.Mesh(g, mat);
      mål.add(me);
      return me;
    };

    const rustfri = m.staalSnit.clone();
    rustfri.color.setHex(0xb9c0c8);
    const kat = m.keramik.clone();
    kat.color.setHex(0x9b8f6a); // katalysatorens belægning
    const rR = D_RØR / 2;
    const yR = H1; // reaktorens indløbsflange
    const yK0 = yR + H_KEGLE; // husets bund
    const yK1 = yR + H2 - H_KEGLE; // husets top
    const yTop = yR + H2;

    // Injektionskammeret: rør med flanger
    dr([[rR - T, 0], [rR, 0], [rR, yR], [rR - T, yR]], rustfri);
    // Flangerne ved keglerne dækker keglernes firkantede ender helt ud i hjørnerne
    const rKF = (rR + 10) * Math.SQRT2 + 2;
    dr([[rR, 0], [rR + 60, 0], [rR + 60, 20], [rR, 20]], rustfri);
    dr([[rR, yR - 20], [rKF, yR - 20], [rKF, yR], [rR, yR]], rustfri);
    dr([[rR - T, yTop - 20], [rKF, yTop - 20], [rKF, yTop], [rR - T, yTop]], rustfri);
    // Keglerne: firkantede overgange fra røret til huset (tynde plader uden snitflade)
    const kegle = (y0: number, y1: number, nedre: number, øvre: number) => {
      const g = new T3.CylinderGeometry(mm(øvre * Math.SQRT2), mm(nedre * Math.SQRT2), mm(y1 - y0), 4, 1, true);
      const me = new T3.Mesh(g, rustfri);
      me.rotation.y = Math.PI / 4;
      me.position.y = mm((y0 + y1) / 2);
      me.userData.åben = true;
      gruppe.add(me);
    };
    kegle(yR, yK0, rR + 10, L / 2);
    kegle(yK1, yTop - 20, L / 2, rR + 10);
    // Huset: fire vægge, så forsiden kan skæres væk
    const hl = L / 2;
    const hw = W / 2;
    kasse(-hl, hl, yK0, yK1, -hw, -hw + T, rustfri);
    kasse(-hl, hl, yK0, yK1, hw - T, hw, rustfri);
    kasse(-hl, -hl + T, yK0, yK1, -hw + T, hw - T, rustfri);
    kasse(hl - T, hl, yK0, yK1, -hw + T, hw - T, rustfri);
    // Katalysatorlagene: moduler i et gitter på bærebjælker, med en inspektionsluge for hvert lag
    const yLag: number[] = [];
    const mellem = (yK1 - yK0 - LAG * H_LAG) / (LAG + 1);
    for (let i = 0; i < LAG; i++) {
      const y0 = yK0 + mellem * (i + 1) + H_LAG * i;
      yLag.push(y0);
      // Gitteret går jævnt fra væg til væg
      const n = 2 * Math.round((L - 2 * T) / MODUL / 2); // lige antal, så der står en plade i midten
      const deling = (L - 2 * T - 6) / n;
      for (let k = 0; k <= n; k++) {
        const x = -hl + T + 3 + k * deling;
        kasse(x - 3, x + 3, y0, y0 + H_LAG, -hw + T, hw - T, kat); // vægge på tværs
        kasse(-hl + T, hl - T, y0, y0 + H_LAG, x - 3, x + 3, kat); // vægge på langs
      }
      for (const z of [-hw / 2, hw / 2]) kasse(-hl + T, hl - T, y0 - 30, y0, z - 15, z + 15, rustfri); // bærebjælker
      kasse(-hl - 25, -hl, y0 - 20, y0 + H_LAG + 20, -260, 260, rustfri); // lugen på venstre side
      for (const zb of [-234, 234]) for (let b = 0; b < 6; b++) kasse(-hl - 32, -hl - 25, y0 + 10 + b * ((H_LAG - 20) / 5) - 6, y0 + 10 + b * ((H_LAG - 20) / 5) + 6, zb - 6, zb + 6, m.staalSnit);
    }
    // Urinstofinjektoren: lanse ind fra siden med dyse, der sprøjter med strømmen
    const yInj = 700;
    const lanse = new T3.Group();
    lanse.rotation.z = Math.PI / 2;
    lanse.position.set(mm(rR + 140), mm(yInj), 0);
    const lanseRør = new T3.Mesh(new T3.CylinderGeometry(mm(14), mm(14), mm(rR + 140), 16), rustfri);
    lanseRør.position.y = mm((rR + 140) / 2);
    lanse.add(lanseRør);
    gruppe.add(lanse);
    const dyse = new T3.Mesh(new T3.CylinderGeometry(mm(10), mm(20), mm(50), 16), rustfri);
    dyse.position.set(0, mm(yInj + 25), 0);
    gruppe.add(dyse);
    dr([[rR, yInj - 40], [rR + 60, yInj - 40], [rR + 60, yInj + 40], [rR, yInj + 40]], rustfri); // studsen
    // Blanderen: skrå vinger i røret
    for (let i = 0; i < 6; i++) {
      const v = (i * Math.PI) / 3;
      const g = new T3.Group();
      g.rotation.y = v;
      g.position.y = mm(1200);
      const vinge = kasse(0, rR, -90, 90, -3, 3, rustfri, g); // vingen går fra navet ind i rørvæggen
      vinge.rotation.x = 0.6;
      gruppe.add(g);
    }
    dr([[0.01, 1110], [60, 1110], [60, 1290], [0.01, 1290]], rustfri); // blanderens nav
    // Doseringsenheden ved siden af røret og ledningen til injektoren
    kasse(rR + 350, rR + 950, 0, 420, -350, -50, m.hus);
    kasse(rR + 350, rR + 950, 420, 430, -350, -50, m.alu);
    kasse(rR + 300, rR + 350, 300, 316, -208, -192, m.staalSnit);
    kasse(rR + 140, rR + 316, yInj - 8, yInj + 8, -8, 8, m.staalSnit);
    kasse(rR + 300, rR + 316, 316, yInj - 8, -8, 8, m.staalSnit);
    kasse(rR + 300, rR + 316, 300, 316, -192, 8, m.staalSnit);

    // Røggassen nedefra gennem blanderen og lagene, og urinstoffet fra dysen
    const P = (pkt: number[][]) => pkt.map(([x, y]) => [mm(x), mm(y), mm(8)] as [number, number, number]);
    const gas = strømbånd(T3, [
      P([[-120, -300], [-120, 600], [-80, 1000], [-150, 1200], [-120, 1500], [-150, yR], [-400, yK0 - 50], [-450, yLag[0]], [-450, yK1], [-300, yK1 + 200], [-120, yTop], [-120, yTop + 400]]),
      P([[120, -300], [120, 600], [80, 1000], [150, 1200], [120, 1500], [150, yR], [400, yK0 - 50], [450, yLag[0]], [450, yK1], [300, yK1 + 200], [120, yTop], [120, yTop + 400]]),
    ], { start: 0x8a6a3a, midt: 0xa88a5a, slut: 0xc9d2da, radius: mm(18), fart: 0.3, antal: 14, opacitet: 0.85 });
    const urea = strømbånd(T3, [-1, 0, 1].map((s) => P([[0, yInj + 50], [s * 60, yInj + 200], [s * 140, yInj + 380]])), { start: TRYKFARVER.lav, radius: mm(8), fart: 0.5, antal: 6, opacitet: 0.9 });
    gruppe.add(gas.gruppe, urea.gruppe);

    const p = (x: number, y: number, z = 0) => new T3.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        scr_reaktor: p(hl - 5, (yK0 + yK1) / 2, 0),
        scr_lag: p(0, yLag[1] + H_LAG / 2, 0),
        scr_kegle: p((rR + 10 + hl) / 2, (yR + yK0) / 2, 0),
        scr_luge: p(-hl - 25, yLag[2] + H_LAG / 2, -100),
        scr_kammer: p(-rR + 5, 400, 0),
        scr_injektor: p(rR / 2, yInj, 0),
        scr_blander: p(rR / 2, 1200, 0),
        scr_doser: p(rR + 650, 420, -200),
        scr_reaktion: p(-450, yLag[1] + H_LAG / 2, 8),
        scr_temp: p(-150, yR - 200, 8),
      },
      lagObjekter: { tryk: [gas.gruppe, urea.gruppe] },
      kamera: { position: [4.2, 3.0, 5.6], mål: [0.15, 1.75, 0] },
      opdater(t) {
        gas.opdater(t);
        urea.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(0, 0, 0), retning: new T3.Vector3(0, -1, 0), dn: D_RØR },
        ud: { punkt: p(0, yTop, 0), retning: new T3.Vector3(0, 1, 0), dn: D_RØR },
      },
    };
  },
};

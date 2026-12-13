// Lineærmotor (rørformet, med glider) LinMot P01-23x160 med statoren PS01-23x160-R og glideren PL01-12x230/190, tegnet
// efter LinMots datablad "Linear Motors P01-23x160" (0185-1001-E 1V1): statorens diameter og længde, stikhuset og
// stikket, gliderens diameter og ender, magnetperioden, de to faser og sensorerne (sin, cos og temperatur) og kraftens
// og strømmens data; og efter installationsvejledningen "Linear Motors P01" (0185-0001-E 5V12): gliderens rør af rustfrit
// stål med neodymmagneter og glidelejet af plast i statoren.
// Motorens akse er x. Stikhuset sidder bagerst (−x) oven på statoren; glideren stikker ud foran (+x). Snittet går gennem
// aksen (planet z = 0), og forsiden er skåret væk med et snitplan, så glideren kan bevæge sig, uden at snittet flytter.
import type * as THREE from 'three';
import { elstrøm, feltlinjer, materialer } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet. Mål i mm.
const D_STATOR = 23;
const L_STATOR = 242; // stator med stik
const L_RØR = 200.5; // fra stikhusets forside til statorens ende
const HUS = { b: 21.6, top: 31, stik: 20.5, stikTop: 31 + 24.75, m17: 17, m17L: 14 }; // stikhuset (snit A-A)
const D_GLIDER = 12;
const L_GLIDER = 230; // PL01-12x230/190
const L_MAGNETER = 190;
const PERIODE = 20; // magnetperioden
const GLIDER_ENDE = { gevind: 5, dybde: 15 }; // M5 × 15 i begge ender
// Antaget
const T_RØR = 1.5; // statorrørets godstykkelse
const R_SPOLE = { ind: 6.6, ud: 10 }; // spolerne mellem glidelejet og røret
const B_SPOLE = PERIODE / 4 - 0.6; // fire spoler pr. periode: A, B, −A, −B
const N_PERIODER = 6; // spolerne fylder seks perioder
const L_LEJE = 8; // glidelejer af plast i begge ender
const X_FOR = L_STATOR; // statorens forside
const X_HUS = L_STATOR - L_RØR; // stikhusets forside
const X_SPOLER = (X_HUS + X_FOR) / 2 - (N_PERIODER * PERIODE) / 2; // spolerne begynder
const SLAG = 40; // glideren kører frem og tilbage så langt fra midten

export const lineaermotor: Komponent = {
  id: 'lineaermotor',
  titel: 'Lineærmotor',
  beskrivelse: 'Rørformet lineærmotor skåret op: en stator med spoler i to faser og en glider, der er et rustfrit rør fyldt med magneter. Strømmen i spolerne skifter i takt med gliderens plads, så magnetfeltet trækker glideren frem eller tilbage uden gear eller spindel.',
  fag: 'Elektriske maskiner',
  kilde: {
    titel: 'Linear Motors P01-23x160 (data sheet)',
    udgiver: 'LinMot',
    udgave: '0185-1001-E 1V1',
    url: 'https://shop.linmot.com/data/import/Dokumente/0185-1001-E_1V1_DS_Linear_Motors_P01-23x160.pdf',
    model: 'P01-23x160 med statoren PS01-23x160-R og glideren PL01-12x230/190',
    maal: [
      'Statorens diameter og længde og stikhusets bredde og højde med stikket',
      'Gliderens diameter og længde og gevindet i enderne',
      'Magnetperioden',
      'De to faser og sensorerne for sinus, cosinus og temperatur (stikkets tilslutninger)',
      'Kraftkonstanten og den største kraft',
    ],
    antaget: [
      'Spolerne, glidelejerne og statorrørets godstykkelse: fire spoler pr. magnetperiode, skiftevis fase A, fase B og de to faser vendt om',
      'Magneternes samlede længde er udledt af gliderens betegnelse; de er tegnet som skiver med en halv periodes længde, vendt skiftevis mod hinanden',
      'Glideren kører frem og tilbage et stykke inden for standardslaget',
      'Sensorerne er vist som et lille printkort bagerst i statoren',
      'Stikhusets form er forenklet efter målene i snittet',
    ],
    stykliste: 'Databladets stator og glider med stik, og installationsvejledningens beskrivelse af glideren og glidelejet',
    bilag: [
      {
        titel: 'Installation Guide Linear Motors P01',
        udgiver: 'LinMot',
        udgave: '0185-0001-E 5V12',
        url: 'https://shop.linmot.com/data/import/Dokumente/0185-0001-E_5V12_IG_Linear_Motors_P01.pdf',
        brugtTil: 'Gliderens opbygning (rustfrit rør med neodymmagneter), glidelejet af plast, faserne og sensorerne i stikket',
      },
    ],
  },
  dele: [
    { navn: 'Stator', label: 'lm_stator' },
    { navn: 'Spoler i to faser', label: 'lm_spoler' },
    { navn: 'Sensorer for sinus, cosinus og temperatur', label: 'lm_sensor' },
    { navn: 'Stik', label: 'lm_stik' },
    { navn: 'Glider', label: 'lm_glider' },
    { navn: 'Neodymmagneter', label: 'lm_magnet' },
    { navn: 'Glideleje', label: 'lm_leje' },
  ],
  labels: [
    { id: 'lm_stator', lag: 'dele', gruppe: 'Stator', navn: 'Stator', def: 'Et rør med spolerne indeni. Her står det fast, mens glideren bevæger sig igennem det; motoren kan også monteres omvendt, så statoren bevæger sig.' },
    { id: 'lm_spoler', lag: 'dele', gruppe: 'Stator', navn: 'Spoler i to faser', def: 'Ringformede spoler sidder i en lang række rundt om glideren. De er koblet i to faser, så strømmen kan styres efter, hvor magneterne står.' },
    { id: 'lm_sensor', lag: 'dele', gruppe: 'Stator', navn: 'Positionssensorer', def: 'To sensorer måler magneternes felt og giver en sinus og en cosinus. Ud fra dem ved styringen præcist, hvor glideren står, og hvordan strømmen skal ledes.' },
    { id: 'lm_stik', lag: 'dele', gruppe: 'Stator', navn: 'Stik', def: 'Stikket fører de to faser, sensorernes forsyning og signaler og temperaturføleren ud til servoforstærkeren.' },
    { id: 'lm_leje', lag: 'dele', gruppe: 'Stator', navn: 'Glideleje', def: 'Glideren løber i et leje af plast med en tynd film fedt. Der er ingen tænder eller kugler, der slides.' },
    { id: 'lm_glider', lag: 'dele', gruppe: 'Glider', navn: 'Glider', def: 'Et tyndvægget rør af rustfrit stål med magneterne indeni. Lasten skrues fast i gevindet i forenden.' },
    { id: 'lm_magnet', lag: 'dele', gruppe: 'Glider', navn: 'Neodymmagneter', def: 'Stærke magneter, vendt skiftevis mod hinanden, så feltet går ud gennem spolerne og tilbage med en fast periode.' },
    { id: 'lm_fasestroem', lag: 'strom', navn: 'Fasestrøm', symbol: 'I', enhed: 'A', def: 'Servoforstærkeren sender strøm gennem de to faser. Den ene følger en sinus og den anden en cosinus af gliderens plads, så kraften altid trækker den ønskede vej.' },
    { id: 'lm_felt', lag: 'strom', navn: 'Magnetfelt', symbol: 'B', enhed: 'T', def: 'Feltet fra magneterne går ud gennem spolerne og ind igen en halv periode længere fremme. Det flytter sig med glideren.' },
    { id: 'lm_kraft', lag: 'effekt', navn: 'Kraft', symbol: 'F', enhed: 'N', def: 'Kraften på glideren er strømmen gange motorens kraftkonstant. Den største kraft er begrænset af forstærkerens spænding og af, hvor varme spolerne må blive.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 40; // 1 enhed = 40 mm
    const gruppe = new T.Group();
    gruppe.position.x = -mm((X_HUS + X_FOR) / 2);

    // Ring (eller massiv cylinder) langs x fra a til b
    const ring = (rInd: number, rUd: number, a: number, b: number, mat: THREE.Material, far: THREE.Object3D = gruppe) => {
      const f = new T.Shape().absarc(0, 0, mm(rUd), 0, 2 * Math.PI, false);
      if (rInd > 0) f.holes.push(new T.Path().absarc(0, 0, mm(rInd), 0, 2 * Math.PI, true));
      const me = new T.Mesh(new T.ExtrudeGeometry(f, { depth: mm(b - a), bevelEnabled: false, curveSegments: 48 }), mat);
      me.rotation.y = Math.PI / 2;
      me.position.x = mm(a);
      far.add(me);
      return me;
    };
    const kasse = (x0: number, x1: number, y0: number, y1: number, hz: number, mat: THREE.Material) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(2 * hz)), mat);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), 0);
      gruppe.add(me);
      return me;
    };

    // Statoren: rør, glidelejer i begge ender og spolerne
    ring(D_STATOR / 2 - T_RØR, D_STATOR / 2, 0, X_FOR, m.hus);
    ring(D_GLIDER / 2 + 0.05, D_STATOR / 2 - T_RØR, X_HUS, X_HUS + L_LEJE, m.plast);
    ring(D_GLIDER / 2 + 0.05, D_STATOR / 2 - T_RØR, X_FOR - L_LEJE, X_FOR, m.plast);
    // Endeplade bagerst
    ring(0, D_STATOR / 2 - T_RØR, 0, 3, m.hus);
    // Spolerne: fire pr. periode (A, B, −A, −B)
    const spoleX: { x: number; fase: number }[] = [];
    for (let k = 0; k < 4 * N_PERIODER; k++) {
      const x = X_SPOLER + (k * PERIODE) / 4 + 0.3;
      ring(R_SPOLE.ind, R_SPOLE.ud, x, x + B_SPOLE, m.kobber);
      spoleX.push({ x: x + B_SPOLE / 2, fase: k % 4 });
    }
    // Tynd foring af plast mellem spolerne og glideren
    ring(D_GLIDER / 2 + 0.05, R_SPOLE.ind, X_HUS + L_LEJE, X_FOR - L_LEJE, m.plast);
    // Sensorernes printkort bagerst (lige bag spolerne)
    kasse(X_SPOLER - 14, X_SPOLER - 4, R_SPOLE.ind + 0.4, R_SPOLE.ud - 0.6, 3, m.keramik);
    // Stikhuset oven på statoren bagerst, med stikket M17 bagud
    kasse(0, X_HUS, D_STATOR / 2 - 3, HUS.top, HUS.b / 2, m.hus);
    const yStik = HUS.stikTop - HUS.stik / 2;
    kasse(14, X_HUS, HUS.top - 1, yStik, 7, m.hus); // halsen under stikket
    ring(0, HUS.stik / 2, 14, X_HUS, m.hus).position.y = mm(yStik);
    ring(0, HUS.m17 / 2, 0, 14, m.staalSnit).position.y = mm(yStik);

    // Glideren: rør med magneter og ender med gevind (bevæger sig)
    const glider = new T.Group();
    gruppe.add(glider);
    const x0g = (X_HUS + X_FOR) / 2 - L_GLIDER / 2 + 30; // glideren stikker ud foran
    ring(D_GLIDER / 2 - 0.5, D_GLIDER / 2, x0g, x0g + L_GLIDER, m.staalSnit, glider);
    const xm0 = x0g + (L_GLIDER - L_MAGNETER) / 2;
    const magnetX: number[] = [];
    for (let k = 0; k < L_MAGNETER / (PERIODE / 2); k++) {
      const a = xm0 + (k * PERIODE) / 2;
      ring(0, D_GLIDER / 2 - 0.5, a + 0.1, a + PERIODE / 2 - 0.1, m.magnet, glider);
      if (k) magnetX.push(a);
    }
    // Enderne: propper med et gevindhul M5 udefra
    const lProp = (L_GLIDER - L_MAGNETER) / 2;
    for (const s of [-1, 1]) {
      const yder = s < 0 ? x0g : x0g + L_GLIDER; // gliderens ende
      const indre = yder - s * lProp; // proppens inderste ende mod magneterne
      const bund = yder - s * GLIDER_ENDE.dybde; // gevindhullets bund
      ring(GLIDER_ENDE.gevind / 2, D_GLIDER / 2 - 0.5, Math.min(yder, bund), Math.max(yder, bund), m.staalSnit, glider);
      ring(0, D_GLIDER / 2 - 0.5, Math.min(bund, indre), Math.max(bund, indre), m.staalSnit, glider);
    }

    // Strøm og felt (laget "strom"): strømmen i hver spole som en halv ring i den bageste halvdel, og feltlinjerne fra
    // magneterne, der følger glideren
    const halvRing = (x: number, r: number): [number, number, number][] => {
      const pk: [number, number, number][] = [];
      for (let i = 0; i <= 16; i++) {
        const v = (Math.PI * i) / 16; // fra toppen rundt om bagsiden til bunden; ses i snittet under aksen
        pk.push([mm(x), mm(r * Math.cos(v)), -mm(r * Math.sin(v))]);
      }
      return pk;
    };
    const rMidt = (R_SPOLE.ind + R_SPOLE.ud) / 2;
    const faser = [0, 1, 2, 3].map((f) => elstrøm(T, spoleX.filter((s) => s.fase === f).map((s) => halvRing(s.x, rMidt)), { radius: mm(0.6), fart: 0.25, afstand: mm(5) }));
    const strømLag = new T.Group();
    for (const f of faser) strømLag.add(f.gruppe);
    gruppe.add(strømLag);
    // Feltlinjer: ud fra en samling, hvor to nordpoler mødes, gennem spolerne og ind igen ved naboerne; i snittets plan
    // over aksen (under aksen er det spejlbilledet, og der vises strømmen i spolerne)
    const løkker: [number, number, number][][] = [];
    const rM = D_GLIDER / 2 - 1.5;
    magnetX.forEach((x, k) => {
      if (k % 2) return; // hver anden samling er en nordpol
      if (x < X_SPOLER || x > X_SPOLER + N_PERIODER * PERIODE) return; // kun samlinger ud for spolerne
      for (const s of [1]) {
        for (const d of [-1, 1]) {
          løkker.push([[x, s * rM], [x, s * (R_SPOLE.ud - 1)], [x + (d * PERIODE) / 4, s * (R_SPOLE.ud + 0.5)], [x + (d * PERIODE) / 2, s * (R_SPOLE.ud - 1)], [x + (d * PERIODE) / 2, s * rM], [x + (d * PERIODE) / 4, s * (rM - 2)]].map(([a, b]) => [mm(a), mm(b), mm(0.4)] as [number, number, number]));
        }
      }
    });
    const felt = feltlinjer(T, løkker, { radius: mm(0.45), afstand: mm(7) });
    glider.add(felt.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x - (X_HUS + X_FOR) / 2), mm(y), mm(z));
    const xMidt = X_SPOLER + (N_PERIODER * PERIODE) / 2;
    return {
      gruppe,
      ankre: {
        lm_stator: p(X_FOR - 30, D_STATOR / 2 - T_RØR / 2),
        lm_spoler: p(xMidt + 2, rMidt),
        lm_sensor: p(X_SPOLER - 9, rMidt),
        lm_stik: p(7, yStik + HUS.m17 / 2 - 2),
        lm_leje: p(X_FOR - L_LEJE / 2, -(D_GLIDER / 2 + R_SPOLE.ind) / 2 - 1),
        lm_glider: p(X_FOR + 20, D_GLIDER / 2 - 0.25),
        lm_magnet: p(xMidt - 6, -2),
        lm_fasestroem: p(xMidt - 10, -rMidt, -1),
        lm_felt: p(xMidt + 15, R_SPOLE.ud - 1, 0.4),
        lm_kraft: p(X_FOR + 35, 0, D_GLIDER / 2),
      },
      lagObjekter: { strom: [strømLag, felt.gruppe] },
      kamera: { position: [0.9, 2.4, 10.6], mål: [0.45, 0.2, 0] },
      // Glideren kører frem og tilbage. Strømmen i de to faser er en cosinus og en sinus af gliderens plads, så kraften
      // trækker i bevægelsens retning; feltet følger med glideren.
      opdater(t) {
        const ω = 0.5;
        const x = SLAG * Math.sin(ω * t);
        const v = Math.cos(ω * t);
        glider.position.x = mm(x);
        const θ = (2 * Math.PI * x) / PERIODE;
        const iA = Math.cos(θ) * Math.sign(v || 1);
        const iB = Math.sin(θ) * Math.sign(v || 1);
        faser[0].opdater(t, iA);
        faser[1].opdater(t, iB);
        faser[2].opdater(t, -iA);
        faser[3].opdater(t, -iB);
        felt.opdater(t, 1);
      },
      enhedPrMm: mm(1),
    };
  },
};

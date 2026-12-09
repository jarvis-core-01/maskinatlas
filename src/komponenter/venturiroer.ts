// Venturirør (klassisk venturirør til indsvejsning) DN100, tegnet efter ABB's datablad 10/14-5.11 EN for indsvejsede
// måleelementer: konfigurationen af det klassiske venturirør (konvergensvinklen og divergensvinklen, svejseender eller
// flanger), trykudtagsrørene og standarderne for beregning og lige rør; og WIKA's datablad FL 10.04 (diameterforholdet,
// de nominelle størrelser og beskrivelsen). Længderne følger standardens forhold for et klassisk venturirør:
// indløbscylinder og hals så lange som deres diameter og trykudtag midt i dem. Diameterforholdet, godstykkelsen,
// ringkamrene og piezometerrørene, der viser trykket, er antaget.
// Rørets akse er x (vandet løber mod +x), y er op, og forsiden (z > 0) er skåret væk.
import type * as THREE from 'three';
import { drej, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra ABB's datablad. Vinkler i grader, mål i mm.
const KONV = 21;
const DIV = 7.5;
const TAP = { d: 24, s: 7.1 }; // trykudtagsrør
// Antaget (inden for WIKA's område for diameterforholdet)
const D = 100;
const BETA = 0.5;
const d = BETA * D;
const GODS = 6;
const L_SVEJS = 30;
const X_KONV = D; // indløbscylinderen er så lang som sin diameter
const X_HALS = X_KONV + (D - d) / 2 / Math.tan(((KONV / 2) * Math.PI) / 180);
const X_DIV = X_HALS + d; // halsen er så lang som sin diameter
const X_UD = X_DIV + (D - d) / 2 / Math.tan(((DIV / 2) * Math.PI) / 180);
const X_SLUT = X_UD + D;
const X_P1 = D / 2; // trykudtaget i indløbscylinderen
const X_P2 = X_HALS + d / 2; // trykudtaget i halsen
const H_RØR = 140; // trykudtagsrørene op til piezometerrørene
const H_GLAS = 420;

export const venturiroer: Komponent = {
  id: 'venturiroer',
  titel: 'Venturirør',
  beskrivelse: 'Klassisk venturirør til at måle en strøm, skåret op. Vandet accelereres i den konvergente kegle, så det statiske tryk falder i halsen, og i diffusoren bremses det igen, så det meste af trykket kommer tilbage. Forskellen mellem trykket før keglen og i halsen viser strømmen; her ses den som forskellen mellem vandsøjlerne i to rør.',
  fag: 'Centrifugalpumper',
  kilde: {
    titel: 'Integral weld-in flow meters, data sheet',
    udgiver: 'ABB',
    udgave: '10/14-5.11 EN',
    url: 'https://library.e.abb.com/public/f96286654e474bf7c1257b0c00551230/10_14-511-EN-01_2011.pdf',
    model: 'Klassisk venturirør til indsvejsning, DN100',
    maal: [
      'Den konvergente keglens og diffusorens vinkel og udformningen med svejseender eller flanger (konfigurationerne)',
      'Trykudtagsrørenes størrelse og antal (bestillingsoplysningerne)',
      'Standarderne for beregning og udformning og kravene til lige rør før og efter måleelementet (de tekniske data)',
      'Diameterforholdets område, de nominelle størrelser og trykgenvindingen (databladet fra WIKA)',
    ],
    antaget: [
      'Diameterforholdet og godstykkelsen er antaget; indløbscylinderens og halsens længder og trykudtagenes plads følger standardens forhold for et klassisk venturirør',
      'Ringkamrene med huller rundt om røret er antaget',
      'Trykket er vist med to piezometerrør i stedet for en differenstryktransmitter; vandsøjlernes forskel følger strømmen i anden potens i afspilningen',
    ],
    stykliste: 'Konfigurationerne og bestillingsoplysningerne i ABB-databladet',
    bilag: [
      {
        titel: 'Venturi tube, models FLC-VT-BAR and FLC-VT-WS, data sheet FL 10.04',
        udgiver: 'WIKA (databladet hos forhandleren ICS Schneider)',
        udgave: '08/2023',
        url: 'https://www.ics-schneider.de/wp-content/uploads/2023/07/ds_fl1004_en_co.pdf',
        brugtTil: 'Diameterforholdets område og de nominelle størrelser for modellen af stangmateriale og beskrivelsen af keglen, diffusoren og trykgenvindingen',
      },
    ],
  },
  dele: [
    { navn: 'Indløbscylinder', label: 'vr_indloeb' },
    { navn: 'Konvergent kegle', label: 'vr_kegle' },
    { navn: 'Hals', label: 'vr_hals' },
    { navn: 'Diffusor', label: 'vr_diffusor' },
    { navn: 'Ringkamre med huller', label: 'vr_kammer' },
    { navn: 'Trykudtagsrør', label: 'vr_tap' },
    { navn: 'Piezometerrør', label: 'vr_piezo' },
    { navn: 'Svejseender', label: 'vr_svejs' },
  ],
  labels: [
    { id: 'vr_indloeb', lag: 'dele', gruppe: 'Venturirør', navn: 'Indløbscylinder', def: 'Den lige del før keglen har samme diameter som røret. Her måles trykket før indsnævringen.' },
    { id: 'vr_kegle', lag: 'dele', gruppe: 'Venturirør', navn: 'Konvergent kegle', def: 'Keglen indsnævrer strømmen jævnt, så vandet accelereres, uden at strømmen løsriver sig fra væggen.' },
    { id: 'vr_hals', lag: 'dele', gruppe: 'Venturirør', navn: 'Hals', def: 'Den smalleste del. Her er hastigheden størst og det statiske tryk lavest.' },
    { id: 'vr_diffusor', lag: 'dele', gruppe: 'Venturirør', navn: 'Diffusor', def: 'Den lange, svagt udvidende kegle bremser vandet igen, så det meste af trykket genvindes. Derfor er det blivende tryktab lille.' },
    { id: 'vr_kammer', lag: 'dele', gruppe: 'Venturirør', navn: 'Ringkammer', def: 'Flere huller rundt om røret fører til et kammer, så trykket måles som et gennemsnit rundt om omkredsen.' },
    { id: 'vr_tap', lag: 'dele', gruppe: 'Venturirør', navn: 'Trykudtagsrør', def: 'Rørene fører trykket fra kamrene til måleren, her to piezometerrør.' },
    { id: 'vr_piezo', lag: 'dele', gruppe: 'Venturirør', navn: 'Piezometerrør', def: 'Vandet stiger så højt i rørene, som det statiske tryk rækker. Over halsen står søjlen lavere end over indløbet.' },
    { id: 'vr_svejs', lag: 'dele', gruppe: 'Venturirør', navn: 'Svejseender', def: 'Røret svejses ind i rørledningen. Det kan også leveres med flanger.' },
    { id: 'vr_flow', lag: 'tryk', navn: 'Statisk tryk', def: 'Farven viser det statiske tryk: højt før keglen, lavt i halsen og næsten højt igen efter diffusoren.' },
    { id: 'vr_dp', lag: 'effekt', navn: 'Differenstryk', symbol: 'Δp', enhed: 'mbar', def: 'Forskellen mellem trykket før keglen og i halsen. Den vokser med strømmen i anden potens.' },
    { id: 'vr_q', lag: 'effekt', navn: 'Volumenstrøm', symbol: 'q_V', enhed: 'm³/h', def: 'Strømmen findes ud fra kvadratroden af differenstrykket, diameterforholdet og udstrømningskoefficienten.' },
    { id: 'vr_beta', lag: 'effekt', navn: 'Diameterforhold', symbol: 'β', def: 'Halsens diameter delt med rørets. Et lille forhold giver stort differenstryk ved samme strøm.' },
    { id: 'vr_tab', lag: 'effekt', navn: 'Blivende tryktab', symbol: 'Δp_t', enhed: 'mbar', def: 'Det tryk, der ikke genvindes i diffusoren. Det er lille i forhold til en måleblænde, så pumpen bruger mindre energi.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 115; // 1 enhed = 115 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const std = (farve: number, metal = 0.3, ru = 0.6, klip = true, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, metalness: metal, roughness: ru, side: T.DoubleSide, clippingPlanes: klip ? snit : [], ...ekstra });
    const stål = std(0x9aa3ad, 0.6, 0.35);
    const stålMørk = std(0x7a838d, 0.6, 0.4);
    const mørk = std(0x15171a, 0.1, 0.8, false);
    const glas = std(0xdff1ff, 0.0, 0.05, false, { transparent: true, opacity: 0.25, depthWrite: false });
    const vand = std(0x2f7fe0, 0.0, 0.2, false, { transparent: true, opacity: 0.8 });
    const gruppe = new T.Group();
    const x0 = -L_SVEJS; // svejseenden før indløbscylinderen
    const omX = (profil: [number, number][], m: THREE.Material) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.position.x = mm(x0);
      g.add(drej(T, mmP(profil.map(([r, x]) => [r, x - x0] as [number, number])), m, { segmenter: 64 }));
      gruppe.add(g);
      return g;
    };
    const omY = (profil: [number, number][], m: THREE.Material, x: number) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.position.x = mm(x);
      g.add(drej(T, mmP(profil), m, { segmenter: 32 }));
      gruppe.add(g);
      return g;
    };

    // Venturirøret: svejseende, indløbscylinder, konvergent kegle, hals, diffusor og udløb
    const indre: [number, number][] = [[D / 2, x0], [D / 2, X_KONV], [d / 2, X_HALS], [d / 2, X_DIV], [D / 2, X_UD], [D / 2, X_SLUT + L_SVEJS]];
    const ydre = [...indre].reverse().map(([r, x]) => [r + GODS, x] as [number, number]);
    omX([...indre, ...ydre], stål);
    // Ringkamrene ved trykudtagene med fire huller ind til boringen
    const kamre: { x: number; r: number }[] = [{ x: X_P1, r: D / 2 + GODS }, { x: X_P2, r: d / 2 + GODS }];
    for (const { x, r } of kamre) {
      omX([[r, x - 15], [r + 16, x - 15], [r + 16, x + 15], [r, x + 15], [r, x + 11], [r + 12, x + 11], [r + 12, x - 11], [r, x - 11]], stålMørk);
      for (const v of [0, Math.PI, (3 * Math.PI) / 2]) { // hullet mod beskueren er skåret væk
        const hul = new T.Mesh(new T.CylinderGeometry(mm(2), mm(2), mm(GODS + 1), 10), mørk);
        hul.position.set(mm(x), mm((r - GODS / 2) * Math.cos(v)), mm((r - GODS / 2) * Math.sin(v)));
        hul.rotation.x = v;
        gruppe.add(hul);
      }
      // Hullet gennem kammerets skal, trykudtagsrøret op fra kammeret og piezometerrøret af glas
      const gennem = new T.Mesh(new T.CylinderGeometry(mm(TAP.d / 2 - TAP.s), mm(TAP.d / 2 - TAP.s), mm(5), 12), mørk);
      gennem.position.set(mm(x), mm(r + 14), 0);
      gruppe.add(gennem);
      omY([[TAP.d / 2 - TAP.s, r + 16], [TAP.d / 2, r + 16], [TAP.d / 2, H_RØR], [TAP.d / 2 - TAP.s, H_RØR]], stålMørk, x);
      omY([[TAP.d / 2 - TAP.s, H_RØR], [TAP.d / 2 - TAP.s + 2, H_RØR], [TAP.d / 2 - TAP.s + 2, H_RØR + H_GLAS], [TAP.d / 2 - TAP.s, H_RØR + H_GLAS]], glas, x);
    }
    // Vandsøjlerne i piezometerrørene (højden ændres i afspilningen)
    const søjler = kamre.map(({ x }) => {
      const me = new T.Mesh(new T.CylinderGeometry(mm(TAP.d / 2 - TAP.s - 0.2), mm(TAP.d / 2 - TAP.s - 0.2), 1, 16), vand);
      me.position.x = mm(x);
      gruppe.add(me);
      return me;
    });
    const sætSøjle = (me: THREE.Mesh, h: number) => {
      me.scale.y = mm(h);
      me.position.y = mm(H_RØR + h / 2);
    };

    // Strømmen (laget "tryk") med trykkets farve: højt før keglen, lavt i halsen, næsten højt igen efter diffusoren
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const baner = [-0.5, 0.25].map((f) => P([[x0 - 120, f * 60, 3], [X_KONV, f * 60, 3], [X_HALS, f * 30, 3], [X_DIV, f * 30, 3], [X_UD, f * 60, 3], [X_SLUT + L_SVEJS + 120, f * 60, 3]]));
    const strøm = strømbånd(T, baner, { start: TRYKFARVER.høj, midt: TRYKFARVER.lav, slut: TRYKFARVER.høj, midtVed: 0.5, radius: mm(4), fart: 0.35, antal: 16, opacitet: 0.9 });
    gruppe.add(strøm.gruppe);

    const stil = (t: number) => {
      // Strømmen svinger mellem lav og fuld; differenstrykket følger strømmen i anden potens
      const q = 0.55 + 0.45 * Math.sin(t * 0.5);
      const h1 = H_GLAS * 0.85;
      const dh = H_GLAS * 0.7 * q * q;
      sætSøjle(søjler[0], h1);
      sætSøjle(søjler[1], h1 - dh);
    };
    stil(0);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        vr_indloeb: p(X_KONV - 25, -(D / 2 + GODS / 2)),
        vr_kegle: p((X_KONV + X_HALS) / 2, -((D + d) / 4 + GODS / 2)),
        vr_hals: p(X_DIV - 8, -(d / 2 + GODS / 2)),
        vr_diffusor: p((X_DIV + X_UD) / 2, -((D + d) / 4 + GODS / 2)),
        vr_kammer: p(X_P2 + 13, d / 2 + GODS + 14),
        vr_tap: p(X_P1 - (TAP.d / 2 - TAP.s / 2), H_RØR - 30, 0),
        vr_piezo: p(X_P2, H_RØR + H_GLAS - 40, TAP.d / 2 - TAP.s + 1),
        vr_svejs: p(x0 + 10, -(D / 2 + GODS / 2)),
        vr_flow: p(X_HALS + 10, 8, 3),
        vr_dp: p((X_P1 + X_P2) / 2, H_RØR + H_GLAS * 0.6),
        vr_q: p(x0 - 60, -30, 3),
        vr_beta: p(X_HALS + d / 2, d / 2, 0),
        vr_tab: p(X_SLUT, D / 2 + GODS, 0),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [3.9, 3.0, 13.2], mål: [3.4, 1.4, 0] },
      opdater(t) {
        stil(t);
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(x0, 0), retning: new T.Vector3(-1, 0, 0), dn: 100 },
        ud: { punkt: p(X_SLUT + L_SVEJS, 0), retning: new T.Vector3(1, 0, 0), dn: 100 },
      },
    };
  },
};

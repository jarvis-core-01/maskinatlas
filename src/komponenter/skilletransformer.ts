// Skilletransformer (styre- og sikkerhedstransformer) Block STE 320/4/23, tegnet efter Block Transformatoren-Elektroniks
// datablad (hentet fra forhandleren Farnell): måltegningen (bredde, højde, dybde over fodpladen, hulafstande og
// kernestablens tykkelse) og de tekniske data (primær med udtag, sekundær, åben type med fjederklemmer, PE-fane og
// fodplade). Kernepladerne er en standard EI-plade, der passer til bredden og højden; spolens kamre og viklingernes lag
// er antaget efter billedet.
// Kernepladerne står i xy-planet og er stablet langs z; midterbenet er lodret, og spolen sidder om det. Den forreste
// kvart til højre (x > 0 og z > 0) er skåret væk, så viklingerne og pladerne ses.
import type * as THREE from 'three';
import { strømbånd } from './dele';
import type { Komponent, Model } from './typer';

// Fra måltegningen. Mål i mm.
const B = 105; // bredde (kernepladen og fodpladen)
const H = 110; // højde over fodpladen til klemmernes top
const D_FOD = 103; // fodpladens dybde
const HUL_X = 81;
const HUL_Z = 86;
const STAK = 63; // kernestablens tykkelse
// EI-plade med bredden B (standard): midterben, yderben, åg og vindue
const MIDT = B / 3;
const YDER = B / 6;
const VIND_B = B / 6;
const VIND_H = B / 2;
const H_KERNE = VIND_H + 2 * YDER;
// Antaget
const T_FOD = 4;
const N_PLADER = 21;
const Y0 = T_FOD; // kernens underside

export const skilletransformer: Komponent = {
  id: 'skilletransformer',
  titel: 'Skilletransformer',
  beskrivelse: 'Enfaset styre- og skilletransformer, skåret op i det forreste hjørne: en primærvikling og en sekundærvikling i hvert sit kammer på samme spolekrop om midterbenet i en kerne af stablede blikplader. Sekundærsiden er galvanisk adskilt fra nettet.',
  fag: 'Elektriske maskiner',
  kilde: {
    titel: 'Control- and safety isolating- resp. isolating transformer STE 320/4/23',
    udgiver: 'Block Transformatoren-Elektronik (hentet fra forhandleren Farnell)',
    udgave: 'STE 320/4/23',
    url: 'https://www.farnell.com/datasheets/1822315.pdf',
    model: 'STE 320/4/23',
    maal: [
      'Bredden, højden og fodpladens dybde, hulafstandene og kernestablens tykkelse (måltegningen)',
      'Primær med udtag til at justere spændingen, sekundær, åben type med fjederklemmer, fane til beskyttelseslederen og fodplade med aflange huller (databladet)',
    ],
    antaget: [
      'Kernepladerne er en standard EI-plade, der passer til bredden og højden på tegningen',
      'Spolens to kamre, viklingernes lag og klemmernes antal og placering er antaget efter billedet',
      'Kun fluxløkken gennem midterbenet og det højre yderben er tegnet (i snittet); løkken gennem det venstre yderben er magen til',
      'Pladernes antal, klemmernes, fodpladens og fanens mål og hullernes størrelse er antaget',
    ],
    stykliste: 'Databladets tekniske data og billede',
  },
  dele: [
    { navn: 'Jernkerne af blikplader', label: 'tf_kerne' },
    { navn: 'Primærvikling', label: 'tf_primaer' },
    { navn: 'Sekundærvikling', label: 'tf_sekundaer' },
    { navn: 'Spolekrop', label: 'tf_spole' },
    { navn: 'Fjederklemmer', label: 'tf_klemmer' },
    { navn: 'Fane til beskyttelsesleder', label: 'tf_pe' },
    { navn: 'Fodplade', label: 'tf_fod' },
  ],
  labels: [
    { id: 'tf_kerne', lag: 'dele', gruppe: 'Transformer', navn: 'Jernkerne', def: 'Kernen er stablet af tynde, isolerede blikplader formet som E og I, så hvirvelstrømmene bliver små. Den leder fluxen gennem begge viklinger.' },
    { id: 'tf_primaer', lag: 'dele', gruppe: 'Transformer', navn: 'Primærvikling', def: 'Viklingen tilsluttes nettet. Med udtagene kan man udligne en netspænding, der ligger lidt over eller under den nominelle.' },
    { id: 'tf_sekundaer', lag: 'dele', gruppe: 'Transformer', navn: 'Sekundærvikling', def: 'Viklingen giver styrespændingen. Den har ingen elektrisk forbindelse til primærsiden, kun en magnetisk forbindelse gennem kernen.' },
    { id: 'tf_spole', lag: 'dele', gruppe: 'Transformer', navn: 'Spolekrop', def: 'Spolekroppen holder viklingerne i hvert sit kammer med en skillevæg imellem, så isolationen mellem primær og sekundær er sikker.' },
    { id: 'tf_klemmer', lag: 'dele', gruppe: 'Transformer', navn: 'Fjederklemmer', def: 'Ledningerne sættes i fjederklemmer på spolens top: primær på den ene side og sekundær på den anden.' },
    { id: 'tf_pe', lag: 'dele', gruppe: 'Transformer', navn: 'PE-fane', def: 'Fanen forbinder kernen med beskyttelseslederen.' },
    { id: 'tf_fod', lag: 'dele', gruppe: 'Transformer', navn: 'Fodplade', def: 'Fodpladen med aflange huller skrues fast i tavlen.' },
    { id: 'tf_flux', lag: 'effekt', navn: 'Magnetisk flux', def: 'Vekselstrømmen i primærviklingen giver en flux, der skifter retning. Den går gennem midterbenet og tilbage gennem de to yderben og inducerer spændingen i sekundærviklingen.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 20; // 1 enhed = 20 mm
    const snit = [new T.Plane(new T.Vector3(-1, 0, 0), 0), new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const kryds = { clippingPlanes: snit, clipIntersection: true };
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.5, metalness: 0.2, side: T.DoubleSide, ...ekstra });
    const blik = mat(0x6f7680, { metalness: 0.5, roughness: 0.4, ...kryds });
    const kobberP = mat(0xc87533, { metalness: 0.6, roughness: 0.35, ...kryds });
    const kobberS = mat(0xb5652a, { metalness: 0.6, roughness: 0.35, ...kryds });
    const lak = mat(0x2f2a24, { roughness: 0.7, ...kryds });
    const spole = mat(0x8e9196, { roughness: 0.7, ...kryds });
    const orange = mat(0xf08a24, { roughness: 0.6 });
    const grå = mat(0x5a5f66, { roughness: 0.6 });
    const fod = mat(0xb9bec4, { metalness: 0.6, roughness: 0.35 });
    const gruppe = new T.Group();

    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), m);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      gruppe.add(me);
      return me;
    };
    const rekt = (x0: number, x1: number, y0: number, y1: number) => [new T.Vector2(mm(x0), mm(y0)), new T.Vector2(mm(x1), mm(y0)), new T.Vector2(mm(x1), mm(y1)), new T.Vector2(mm(x0), mm(y1))];
    // Rektangulær ring om midterbenet (i xz-planet), trukket lodret fra y0 til y1
    const ring = (bx: number, bz: number, ix: number, iz: number, y0: number, y1: number, m: THREE.Material) => {
      const form = new T.Shape(rekt(-bx / 2, bx / 2, -bz / 2, bz / 2));
      form.holes.push(new T.Path(rekt(-ix / 2, ix / 2, -iz / 2, iz / 2).reverse()));
      const me = new T.Mesh(new T.ExtrudeGeometry(form, { depth: mm(y1 - y0), bevelEnabled: false }), m);
      me.rotation.x = -Math.PI / 2; // formens (u, v) = (x, −z); dybden op ad y
      me.position.y = mm(y0);
      gruppe.add(me);
    };

    // Kernen: EI-plader i lag langs z med vinduer til spolen
    const hb = B / 2;
    const tPlade = STAK / N_PLADER;
    for (let i = 0; i < N_PLADER; i++) {
      const form = new T.Shape(rekt(-hb, hb, Y0, Y0 + H_KERNE));
      for (const s of [-1, 1]) {
        const x0 = s > 0 ? MIDT / 2 : -MIDT / 2 - VIND_B;
        form.holes.push(new T.Path(rekt(x0, x0 + VIND_B, Y0 + YDER, Y0 + YDER + VIND_H).reverse()));
      }
      const me = new T.Mesh(new T.ExtrudeGeometry(form, { depth: mm(tPlade * 0.9), bevelEnabled: false }), blik);
      me.position.z = mm(-STAK / 2 + i * tPlade);
      gruppe.add(me);
    }

    // Spolen om midterbenet: spolekrop med flanger og skillevæg, primær nederst og sekundær øverst, hver i lag
    const sx = MIDT + 2 * VIND_B - 1; // spolens yderside i vinduerne
    const sz = STAK + 2 * YDER - 1; // og foran og bag kernen
    const ix = MIDT + 1.5;
    const iz = STAK + 1.5;
    const yS0 = Y0 + YDER + 0.3;
    const yS1 = Y0 + YDER + VIND_H - 0.3;
    const yMidt = (yS0 + yS1) / 2;
    ring(ix + 3, iz + 3, ix, iz, yS0, yS1, spole); // spolekroppens rør
    for (const y of [yS0, yMidt - 1, yS1 - 2]) ring(sx, sz, ix, iz, y, y + 2, spole); // flanger og skillevæg
    const lag = 4;
    for (const [y0, y1, cu] of [[yS0 + 2, yMidt - 1, kobberP], [yMidt + 1, yS1 - 2, kobberS]] as const) {
      for (let i = 0; i < lag; i++) {
        const f0 = i / lag;
        const f1 = (i + 1) / lag;
        const bx0 = ix + 3 + (sx - 2 - ix - 3) * f0;
        const bz0 = iz + 3 + (sz - 2 - iz - 3) * f0;
        const bx1 = ix + 3 + (sx - 2 - ix - 3) * f1;
        const bz1 = iz + 3 + (sz - 2 - iz - 3) * f1;
        ring(bx1 - 0.6, bz1 - 0.6, bx0, bz0, y0, y1, cu);
        ring(bx1, bz1, bx1 - 0.6, bz1 - 0.6, y0, y1, lak); // isolation mellem lagene
      }
    }
    // Klemmerne: primær foran (fire) og sekundær bag (to) på spolens top; PE-fanen på kernen
    const yTop = Y0 + H_KERNE;
    const klemme = (x: number, z: number) => {
      kasse(x - 3.4, x + 3.4, yS1, H, z - 7, z + 7, orange); // står på spolens flange
      kasse(x - 1.5, x + 1.5, H - 3, H, z - 3, z + 3, grå);
    };
    for (let i = 0; i < 4; i++) klemme(-hb + 22 + i * 7.2, sz / 2 - 7);
    for (let i = 0; i < 2; i++) klemme(-6 + i * 12, -sz / 2 + 7);
    kasse(-hb + 3, -hb + 3.8, yTop, yTop + 12, STAK / 2 - 8, STAK / 2 - 1.7, fod); // fanen 6,3 x 0,8

    // Fodpladen med opbukkede sider om kernen og aflange huller
    kasse(-hb, hb, 0, T_FOD, -D_FOD / 2, D_FOD / 2, fod);
    for (const s of [-1, 1]) kasse(-hb, hb, T_FOD, T_FOD + 14, s > 0 ? STAK / 2 : -STAK / 2 - 1.5, s > 0 ? STAK / 2 + 1.5 : -STAK / 2, fod);
    for (const x of [-HUL_X / 2, HUL_X / 2]) for (const z of [-HUL_Z / 2, HUL_Z / 2]) kasse(x - 4.5, x + 4.5, T_FOD - 0.01, T_FOD + 0.05, z - 2.75, z + 2.75, mat(0x1d1f22));

    // Fluxen: en løkke lige foran snittet, op gennem midterbenet og ned gennem det højre yderben
    const zF = 1.5;
    const P = (pkt: [number, number][]) => pkt.map(([x, y]) => [mm(x), mm(y), mm(zF)] as [number, number, number]);
    const ym = Y0 + YDER / 2;
    const yt = Y0 + H_KERNE - YDER / 2;
    const xo = hb - YDER / 2;
    const xm = MIDT / 4;
    const flux = strømbånd(T, [P([[xm, Y0 + YDER + 6], [xm, yt - 6], [xm + 4, yt], [xo * 0.5, yt], [xo - 4, yt], [xo, yt - 6], [xo, ym + 6], [xo - 4, ym], [xo * 0.5, ym], [xm + 4, ym], [xm, ym + 6], [xm, Y0 + YDER + 6]])], { start: 0x8e6cf0, radius: mm(1.4), fart: 0.5, antal: 8, opacitet: 0.9 });
    gruppe.add(flux.gruppe);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        tf_kerne: p(-hb + YDER / 2, Y0 + H_KERNE * 0.8, STAK / 2),
        tf_primaer: p(sx / 2 - 6, (yS0 + yMidt) / 2, 0),
        tf_sekundaer: p(sx / 2 - 6, (yMidt + yS1) / 2, 0),
        tf_spole: p(0, yMidt, (sz - 2) / 2),
        tf_klemmer: p(-hb + 22, H, sz / 2 - 7),
        tf_pe: p(-hb + 3.4, yTop + 12, STAK / 2 - 5),
        tf_fod: p(hb - 6, T_FOD, D_FOD / 2 - 6),
        tf_flux: p(xm, yt - 20, zF),
      },
      lagObjekter: { effekt: [flux.gruppe] },
      kamera: { position: [6.2, 5.4, 9.2], mål: [0, 2.6, 0] },
      opdater(t) {
        // Fluxen skifter retning med vekselstrømmen
        flux.opdater(Math.sin(t * 0.8) * 3);
      },
      enhedPrMm: mm(1),
    };
  },
};

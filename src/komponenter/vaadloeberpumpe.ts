// Vådløberpumpe (cirkulationspumpe) Grundfos MAGNA3 65-120 F med flanger, tegnet efter Grundfos' datablad "MAGNA3
// From Model D, Circulator pumps 50/60 Hz" (01.2021): målskitsen og måltabellen for MAGNA3 65-120 F (s. 56) og
// snittegningen med materialelisten (s. 38). Løbehjulets, lejernes, rotorens og statorens mål er tegnet efter
// snittegningens forhold, skaleret til målskitsen; det står i kilde.antaget.
// Rørets akse er lodret (y), og vandet løber opad; motorens aksel er vandret langs +x. y = 0 er motorens akse, x = 0
// er rørets akse. Forsiden (z > 0) er skåret væk; styreboksen er vist hel.
import type * as THREE from 'three';
import { drej, materialer, oring, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (MAGNA3 65-120 F). Mål i mm.
const L1 = 340; // flange til flange (L1)
const DN = 65; // ind- og udløb (D1)
const FLANGE_R = 185 / 2; // flangens ydre diameter (D4)
const HULKREDS = 140; // flangens hulkreds (D3: 127/140, kombinationsflange)
const FLANGEHUL = 19; // flangens huller (D5: 16/19)
const H4 = 94; // rørets akse → husets bagside (H4)
const H6 = 59; // rørets akse → husets forside mod motoren (H6)
const H2 = 312; // rørets akse → styreboksens ende (H2)
const L5 = 204; // styreboksens højde (L5)
const B2 = 164; // akse → styreboksens yderkant til siden (B2)
const B4 = 73; // akse → styreboksens runde side (B4)
const B6 = 133; // akse → husets side (B6 = B7)

// Antaget (efter snittegningens og målskitsens forhold)
const R_PORT = DN / 2;
const Y_HUS = 135; // husets top og bund
const FLANGE_T = 18;
const R_HJUL = 34;
const R_ØJE = 18.5;
const R_AKSEL = 5;
const R_KAPPE = 16.5; // rotorkappens yderside
const R_STATORHUS = 64;
const R_RIBBE = 93;
const X_RIBBE = 128; // ribbernes start
const X_BOKS = 232; // statorhusets bagende / styreboksens forside

export const vaadloeberpumpe: Komponent = {
  id: 'vaadloeberpumpe',
  titel: 'Vådløberpumpe',
  beskrivelse: 'Cirkulationspumpe til varmeanlæg skåret op: rotoren kører i vandet inde i en tynd kappe, og statoren sidder tørt udenfor, så der er ingen akseltætning. En frekvensomformer i styreboksen regulerer omdrejningstallet efter behovet.',
  fag: 'Centrifugalpumper',
  kilde: {
    titel: 'MAGNA3 From Model D – Circulator pumps 50/60 Hz (data booklet)',
    udgiver: 'Grundfos',
    udgave: '2021-01',
    url: 'https://www.gogrundfos.com/hubfs/GRUNDFOS%20PRODUCT%20GUIDES/Magna3%20Product%20Guide.pdf',
    model: 'MAGNA3 65-120 F, pumpehus af støbejern, enkeltpumpe',
    maal: [
      'Afstanden mellem flangerne (L1) og flangernes ydre diameter, hulkreds og huller (D3, D4, D5)',
      'Indløbets og udløbets størrelse (D1)',
      'Husets udstrækning bagud og frem fra rørets akse (H4 og H6)',
      'Afstanden fra rørets akse til styreboksens ende (H2)',
      'Styreboksens højde og udstrækning til siderne (L5, B2 og B4)',
      'Husets udstrækning til siderne (B6 og B7)',
      'Delenes opbygning og materialer fra snittegningen og materialelisten',
    ],
    antaget: [
      'Løbehjulet, lejerne, rotorkappen, rotoren, statoren og statorhuset er tegnet efter snittegningens forhold, skaleret til målskitsen',
      'Kanalerne i pumpehuset er vist med flad bagvæg, og spiralhuset er vist som et rundt hus bagved; i pumpen er spiralen en kanal, der vokser hen mod udløbet',
      'Flangernes huller er tegnet runde på den største hulkreds; i pumpen er de aflange, så flangen passer til to hulkredse',
      'Føleren er vist som en lille boks på husets forside med et kabel til styreboksen',
      'Løbehjulet er vist med syv skovle',
      'Strømmen rundt i spiralhuset under løbehjulet er tegnet bag snittet, inde i godset, hvor den ikke kan ses',
    ],
    stykliste: 'Snittegningen og materialelisten for den klemmetilsluttede udgave (afsnittet Construction)',
  },
  dele: [
    { navn: 'Yderste lejering', label: 'vl_leje' },
    { navn: 'Styreboks', label: 'vl_styreboks' },
    { navn: 'Statorhus med O-ringe', label: 'vl_statorhus' },
    { navn: 'Aksialleje', label: 'vl_leje' },
    { navn: 'Lejeplade', label: 'vl_lejeplade' },
    { navn: 'Halsring', label: 'vl_halsring' },
    { navn: 'Løbehjul', label: 'vl_hjul' },
    { navn: 'Pumpehus', label: 'vl_hus' },
    { navn: 'Rotorkappe', label: 'vl_kappe' },
    { navn: 'Aksel', label: 'vl_aksel' },
  ],
  labels: [
    { id: 'vl_hus', lag: 'dele', gruppe: 'Pumpe', navn: 'Pumpehus', def: 'Huset af støbejern fører vandet fra indløbet ind i løbehjulets øje og samler det igen i spiralhuset, der fører det op til udløbet. Det er lakeret mod korrosion.' },
    { id: 'vl_flange', lag: 'dele', gruppe: 'Pumpe', navn: 'Flanger på linje', def: 'Indløb og udløb sidder over for hinanden, så pumpen sættes direkte ind i røret. Huset er mærket med strømretningen.' },
    { id: 'vl_hjul', lag: 'dele', gruppe: 'Pumpe', navn: 'Løbehjul', def: 'Løbehjulet er af plast (PES) og sidder på motorens aksel. Det suger i øjet og slynger vandet ud i spiralhuset.' },
    { id: 'vl_halsring', lag: 'dele', gruppe: 'Pumpe', navn: 'Halsring', def: 'En ring af rustfrit stål om løbehjulets øje. Den lille spalte begrænser, hvor meget vand der løber tilbage fra tryksiden til sugesiden.' },
    { id: 'vl_lejeplade', lag: 'dele', gruppe: 'Pumpe', navn: 'Lejeplade', def: 'En plade af rustfrit stål mellem pumpehuset og motoren. Den lukker rummet om løbehjulet og holder det forreste leje og aksiallejet.' },
    { id: 'vl_foeler', lag: 'dele', gruppe: 'Pumpe', navn: 'Tryk- og temperaturføler', def: 'En føler i en kanal mellem indløb og udløb måler differenstrykket over pumpen og vandets temperatur. Styringen bruger målingen til at regulere pumpen og viser driften på displayet.' },
    { id: 'vl_kappe', lag: 'dele', gruppe: 'Motor', navn: 'Rotorkappe', def: 'Et tyndvægget rør af plast (PPS) mellem rotoren og statoren. Rotoren kører i vandet inde i kappen, statoren sidder tørt udenfor. Derfor er der ingen akseltætning, der kan lække.' },
    { id: 'vl_rotor', lag: 'dele', gruppe: 'Motor', navn: 'Rotor med magneter', def: 'Motoren er en permanentmagnetmotor: rotoren har magneter i stedet for kortslutningsstænger. Den har derfor højere virkningsgrad end en almindelig asynkronmotor.' },
    { id: 'vl_stator', lag: 'dele', gruppe: 'Motor', navn: 'Stator', def: 'Viklingerne laver det roterende magnetfelt gennem kappen. Frekvensomformeren i styreboksen bestemmer, hvor hurtigt feltet drejer, og dermed pumpens omdrejningstal.' },
    { id: 'vl_statorhus', lag: 'dele', gruppe: 'Motor', navn: 'Statorhus', def: 'Huset af aluminium med køleribber sidder på pumpehuset. Pumpen har kun to pakninger mod vandet, O-ringe af EPDM.' },
    { id: 'vl_leje', lag: 'dele', gruppe: 'Motor', navn: 'Lejer', def: 'Akslen kører i lejeringe af keramik, og et aksialleje af kul mod keramik tager kraften fra løbehjulet. Lejerne smøres af det vand, der pumpes, så pumpen må ikke køre tør.' },
    { id: 'vl_aksel', lag: 'dele', gruppe: 'Motor', navn: 'Aksel', def: 'Akslen af rustfrit stål bærer rotoren og løbehjulet. Den går ikke ud gennem kappen, så der er intet at tætne.' },
    { id: 'vl_styreboks', lag: 'dele', gruppe: 'Motor', navn: 'Styreboks', def: 'Styreboksen af plast rummer frekvensomformeren og styringen. På displayet vælges reguleringsformen, og pumpen viser sin drift.' },
    { id: 'flow', lag: 'tryk', begreb: 'flow' },
    { id: 'loftehojde', lag: 'tryk', begreb: 'loftehojde' },
    { id: 'frekvens', lag: 'tryk', begreb: 'frekvens' },
    { id: 'vl_vaad', lag: 'tryk', navn: 'Vådløber', def: 'Rotoren kører i det vand, der pumpes. Vandet smører lejerne og køler motoren. Pumpen skal monteres med vandret aksel, så der ikke samles luft i rotorkappen.' },
    { id: 'vl_prop', lag: 'tryk', navn: 'Proportionaltryk', def: 'Når radiatorventilerne lukker, falder flowet. Ved proportionaltryk sænker pumpen så løftehøjden og følger anlæggets behov; den bruger mindre strøm end ved konstant tryk.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 220; // 1 enhed = 220 mm
    const FOR: Kile = [Math.PI, 2 * Math.PI]; // med lodret akse: fjerner z > 0
    const FOR_X: Kile = [Math.PI / 2, (3 * Math.PI) / 2]; // med vandret akse langs x: fjerner z > 0
    const gruppe = new T.Group();
    const lod = new T.Group();
    lod.rotation.x = -Math.PI / 2; // lokal z → verdens y
    const akse = new T.Group();
    akse.rotation.y = Math.PI / 2; // lokal z → verdens x; lokal x → verdens −z
    gruppe.add(lod, akse);
    const drL = (pkt: [number, number][], mat: THREE.Material) => drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: FOR });
    const drX = (pkt: [number, number][], mat: THREE.Material, kile: Kile | null = FOR_X) =>
      drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, kile ? { kile } : {});
    const form = (pkt: [number, number][]) => {
      const s = new T.Shape();
      pkt.forEach(([a, b], i) => (i ? s.lineTo(mm(a), mm(b)) : s.moveTo(mm(a), mm(b))));
      s.closePath();
      return s;
    };
    const hul = (x: number, y: number, r: number) => new T.Path().absarc(mm(x), mm(y), mm(r), 0, 2 * Math.PI, true);
    const sidePlade = (f: THREE.Shape, z0: number, z1: number, mat: THREE.Material) => {
      const g = new T.ExtrudeGeometry(f, { depth: mm(z1 - z0), bevelEnabled: false, curveSegments: 16 });
      g.translate(0, 0, mm(z0));
      return new T.Mesh(g, mat);
    };
    // Krum skovl om lokal y mellem radius r1 og r2, ekstruderet langs lokal y fra h0 til h1
    const skovl = (r1: number, r2: number, v: (s: number) => number, t: number, h0: number, h1: number, mat: THREE.Material) => {
      const n = 16;
      const f = new T.Shape();
      const pkt = (i: number, side: number): [number, number] => {
        const s = i / n;
        const r = r1 + (r2 - r1) * s;
        const φ = v(s) + (side * t) / 2 / r;
        return [mm(r * Math.cos(φ)), mm(r * Math.sin(φ))];
      };
      for (let i = 0; i <= n; i++) {
        const [a, b] = pkt(i, 1);
        if (i === 0) f.moveTo(a, b);
        else f.lineTo(a, b);
      }
      for (let i = n; i >= 0; i--) f.lineTo(...pkt(i, -1));
      const mesh = new T.Mesh(new T.ExtrudeGeometry(f, { depth: mm(h1 - h0), bevelEnabled: false }), mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = mm(h0);
      return mesh;
    };

    // Pumpehuset: set forfra består snittet af tre stykker gods mellem kanalerne. Indløbet kommer nedefra, går ind
    // bag løbehjulet og ind i øjet; spiralhuset om løbehjulet fører vandet op til udløbet. Bag kanalerne en mørk
    // bagvæg (ellers lyser den op som snitfladen), en bagplade og bagest et rundt spiralhus.
    const bag = form([
      [-R_PORT, -Y_HUS], [-R_PORT, -128], [-56, -118], [-82, -98], [-82, 6], [-10, 22], [-8, 22], [-8, 30], [-80, 22], [-80, 108],
      [-58, 125], [-R_PORT, 128], [-R_PORT, Y_HUS], [-70, Y_HUS], [-H4, 111], [-H4, -111], [-70, -Y_HUS],
    ]);
    const forNed = form([[-14, -22], [-8, -22], [-8, -38], [-6, -84], [40, -80], [40, -62], [H6, -62], [H6, -110], [34, -Y_HUS], [R_PORT, -Y_HUS], [R_PORT, -100], [-14, -92]]);
    const forOp = form([[40, 62], [H6, 62], [H6, 110], [34, Y_HUS], [R_PORT, Y_HUS], [R_PORT, 118], [40, 96]]);
    const omrids = form([[-70, -Y_HUS], [34, -Y_HUS], [H6, -110], [H6, 110], [34, Y_HUS], [-70, Y_HUS], [-H4, 111], [-H4, -111]]);
    const inde = form([[-68, -133], [33, -133], [57, -109], [57, 109], [33, 133], [-68, 133], [-92, 110], [-92, -110]]);
    const mørk = m.hus.clone();
    mørk.color.setHex(0x7d838c);
    const husBag = m.hus.clone();
    husBag.clippingPlanes = [new T.Plane(new T.Vector3(0, 0, -1), mm(-68))]; // kun bag z = −68
    const hus = new T.Group();
    for (const f of [bag, forNed, forOp]) hus.add(sidePlade(f, -24, 6, m.hus));
    hus.add(sidePlade(inde, -24, -22, mørk));
    hus.add(sidePlade(omrids, -70, -24, m.hus));
    hus.add(drX([[0.01, -30], [B6, -30], [B6, 50], [0.01, 50]], husBag, null));
    gruppe.add(hus);
    // Studse og flanger op og ned (drejet om rørets akse)
    for (const s of [-1, 1]) {
      lod.add(drL([[R_PORT, s * 118], [44, s * 118], [44, s * (L1 / 2 - FLANGE_T + 2)], [R_PORT, s * (L1 / 2 - FLANGE_T + 2)]], m.hus));
      const fl = new T.Shape().absarc(0, 0, mm(FLANGE_R), 0, 2 * Math.PI, false);
      fl.holes.push(hul(0, 0, R_PORT));
      for (let i = 0; i < 4; i++) {
        const v = Math.PI / 4 + (i * Math.PI) / 2;
        fl.holes.push(hul((HULKREDS / 2) * Math.cos(v), (HULKREDS / 2) * Math.sin(v), FLANGEHUL / 2));
      }
      const flange = new T.Mesh(new T.ExtrudeGeometry(fl, { depth: mm(FLANGE_T), bevelEnabled: false, curveSegments: 32 }), m.hus);
      flange.rotation.x = Math.PI / 2; // formens y → verdens z; ekstrudering → verdens −y
      flange.position.y = mm(s > 0 ? L1 / 2 : -L1 / 2 + FLANGE_T);
      gruppe.add(flange);
    }
    // Halsringen i husets øje
    akse.add(drX([[20.6, -9], [22, -9], [22, -4], [20.6, -4]], m.staalSnit));

    // Løbehjulet: forreste skive med krave i øjet, bageste skive med nav; skovlene drejer
    akse.add(drX([[R_ØJE, -6], [R_ØJE + 2, -6], [R_ØJE + 2, 4.5], [R_HJUL, 4.5], [R_HJUL, 6], [R_ØJE, 6]], m.roterende));
    akse.add(drX([[R_AKSEL + 0.2, 10], [9, 10], [9, 17], [R_HJUL, 17], [R_HJUL, 18.5], [9, 19], [9, 30], [R_AKSEL + 0.2, 30]], m.roterende));
    const skovlAkse = new T.Group();
    skovlAkse.rotation.z = -Math.PI / 2; // lokal y → verdens x
    const skovle = new T.Group();
    for (let i = 0; i < 7; i++) {
      const v0 = (i * 2 * Math.PI) / 7;
      skovle.add(skovl(R_ØJE + 2.5, R_HJUL - 0.5, (s) => v0 - 1.0 * s, 2, 6, 17, m.roterende));
    }
    skovlAkse.add(skovle);
    gruppe.add(skovlAkse);

    // Lejepladen (rustfri plade som en kegle), lejerne, akslen, rotorkappen og rotoren
    akse.add(drX([[60, 54], [62, 54], [62, 58], [19.5, 68], [16.6, 68], [16.6, 65], [58, 56], [60, 56]], m.staalSnit));
    akse.add(oring(T, mm(60), mm(1.6), mm(51.5), m.gummi, FOR_X));
    akse.add(drX([[9.2, 66], [R_KAPPE - 1.6, 66], [R_KAPPE - 1.6, 86], [9.2, 86]], m.staalSnit)); // forreste lejeholder
    akse.add(drX([[R_AKSEL + 0.2, 68], [9.2, 68], [9.2, 84], [R_AKSEL + 0.2, 84]], m.keramik)); // forreste lejering
    akse.add(drX([[R_AKSEL + 0.2, 86], [12, 86], [12, 89], [R_AKSEL + 0.2, 89]], m.kul)); // aksialleje
    akse.add(drX([[9.2, 208], [R_KAPPE - 1.6, 208], [R_KAPPE - 1.6, 224], [9.2, 224]], m.staalSnit)); // bageste lejeholder
    akse.add(drX([[R_AKSEL + 0.2, 210], [9.2, 210], [9.2, 222], [R_AKSEL + 0.2, 222]], m.keramik)); // yderste lejering
    akse.add(drX([[0.01, 8], [R_AKSEL, 8], [R_AKSEL, 225], [0.01, 225]], m.staalSnit));
    akse.add(drX([[R_KAPPE - 1.5, 62], [R_KAPPE, 62], [R_KAPPE, 230], [0.01, 230], [0.01, 228.5], [R_KAPPE - 1.5, 228.5]], m.plast));
    akse.add(drX([[R_AKSEL + 0.2, 128], [11, 128], [11, 191], [R_AKSEL + 0.2, 191]], m.lejeSnit));
    akse.add(drX([[11, 130], [13.6, 130], [13.6, 189], [11, 189]], m.viser)); // magneter
    // Statoren (tør): blikpakke og viklingshoveder
    akse.add(drX([[17.5, 125], [46, 125], [46, 195], [17.5, 195]], m.kul));
    akse.add(drX([[22, 115], [50, 115], [50, 125], [22, 125]], m.bronze));
    akse.add(drX([[22, 195], [50, 195], [50, 205], [22, 205]], m.bronze));
    // Statorhuset af aluminium med ringformede køleribber
    akse.add(drX([[62.5, H6], [R_STATORHUS + 18, H6], [R_STATORHUS + 18, H6 + 9], [R_STATORHUS, H6 + 9], [R_STATORHUS, X_BOKS], [17.5, X_BOKS], [17.5, 224], [54, 224], [54, H6 + 9], [62.5, H6 + 9]], m.alu));
    for (let x = X_RIBBE; x + 5 <= X_BOKS; x += 13) akse.add(drX([[R_STATORHUS - 1, x], [R_RIBBE, x], [R_RIBBE, x + 5], [R_STATORHUS - 1, x + 5]], m.alu));

    // Styreboksen, vist hel: rund mod den ene side og bred mod den anden, med betjeningspanel på enden
    const boksMat = new T.MeshStandardMaterial({ color: 0x2a2d33, roughness: 0.55, metalness: 0.1 });
    const panelMat = new T.MeshStandardMaterial({ color: 0x15171a, roughness: 0.35, metalness: 0.2 });
    const boksForm = new T.Shape();
    const zy = (z: number, y: number): [number, number] => [mm(z), mm(y)]; // formens a → verdens −z: den brede side vender bagud
    boksForm.moveTo(...zy(0, B4));
    boksForm.lineTo(...zy(B2 - 24, L5 / 2));
    boksForm.quadraticCurveTo(...zy(B2, L5 / 2), ...zy(B2, L5 / 2 - 24));
    boksForm.lineTo(...zy(B2, -L5 / 2 + 24));
    boksForm.quadraticCurveTo(...zy(B2, -L5 / 2), ...zy(B2 - 24, -L5 / 2));
    boksForm.lineTo(...zy(0, -B4));
    boksForm.absarc(0, 0, mm(B4), -Math.PI / 2, -1.5 * Math.PI, true); // den runde side fremad (+z)
    const boksDybde = H2 - X_BOKS;
    const boks = new T.Mesh(new T.ExtrudeGeometry(boksForm, { depth: mm(boksDybde), bevelEnabled: false, curveSegments: 24 }), boksMat);
    boks.rotation.y = Math.PI / 2; // formens a → verdens −z, ekstrudering → verdens +x
    boks.position.x = mm(X_BOKS);
    const panel = new T.Mesh(new T.CylinderGeometry(mm(46), mm(46), mm(3), 48), panelMat);
    panel.rotation.z = Math.PI / 2;
    panel.position.x = mm(H2 + 1.5);
    const display = new T.Mesh(new T.BoxGeometry(mm(1), mm(26), mm(32)), new T.MeshStandardMaterial({ color: 0x3e5368, roughness: 0.3 }));
    display.position.set(mm(H2 + 3.4), mm(14), 0);
    const knap = new T.Mesh(new T.CylinderGeometry(mm(9), mm(9), mm(2), 32), new T.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.4, metalness: 0.4 }));
    knap.rotation.z = Math.PI / 2;
    knap.position.set(mm(H2 + 3.5), mm(-22), 0);
    const forskruning = new T.Mesh(new T.CylinderGeometry(mm(9), mm(9), mm(14), 6), boksMat);
    forskruning.position.set(mm(X_BOKS + 20), mm(-101), mm(-100));
    gruppe.add(boks, panel, display, knap, forskruning);

    // Føleren på husets forside og kablet op til styreboksen
    const følerMat = new T.MeshStandardMaterial({ color: 0x1d1f23, roughness: 0.6 });
    const føler = new T.Mesh(new T.BoxGeometry(mm(14), mm(22), mm(18)), følerMat);
    føler.position.set(mm(H6 + 7), mm(-96), mm(-17));
    const kabelKurve = new T.CatmullRomCurve3([[H6 + 14, -96, -17], [120, -112, -30], [200, -112, -30], [X_BOKS + 20, -110, -100]].map(([x, y, z]) => new T.Vector3(mm(x), mm(y), mm(z))));
    const kabel = new T.Mesh(new T.TubeGeometry(kabelKurve, 32, mm(2.5), 8, false), følerMat);
    gruppe.add(føler, kabel);

    // Vandet: ind nedefra, bag om løbehjulet og ind i øjet, ud gennem løbehjulet og op gennem udløbet. Den nederste
    // strøm går ud i spiralhuset under hjulet og rundt bagom (inde i godset), før den når udløbet.
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const ind = (dz: number, dy: number) => [[0, -300, dz], [0, -150, dz], [-20, -115 + dy, dz], [-50, -90 + dy, dz], [-60, -40 + dy, dz], [-50, -5 + dy, dz]];
    const op = P([...ind(-8, 0), [-25, 7, -8], [-12, 9, -8], [-2, 9, -8], [11, 14, -8], [11, 27, -8], [11, 40, -8], [8, 55, -8], [-12, 78, -8], [-18, 100, -8], [-8, 130, -8], [0, 180, -8], [0, 300, -8]]);
    const rundt: number[][] = [];
    for (let i = 0; i <= 8; i++) {
      const φ = (i / 8) * Math.PI;
      rundt.push([16, -60 * Math.cos(φ), Math.min(-12, -60 * Math.sin(φ))]);
    }
    const ned = P([...ind(-14, -6), [-26, -2, -12], [-12, -8, -12], [-2, -8, -12], [11, -14, -12], [11, -30, -12], ...rundt, [10, 78, -12], [-4, 100, -12], [4, 130, -12], [4, 180, -12], [4, 300, -12]]);
    const strøm = strømbånd(T, [op, ned], { start: TRYKFARVER.lav, midt: TRYKFARVER.midt, slut: TRYKFARVER.høj, midtVed: 0.45, radius: mm(3.5), fart: 0.3, antal: 18, opacitet: 0.9 });
    gruppe.add(strøm.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        vl_hus: p(-88, -40),
        vl_flange: p(-60, L1 / 2 - FLANGE_T / 2),
        vl_hjul: p(17.7, R_HJUL - 8),
        vl_halsring: p(-6.5, 21.8),
        vl_lejeplade: p(56, 61),
        vl_foeler: p(H6 + 14, -96, -17),
        vl_kappe: p(150, R_KAPPE - 0.8),
        vl_rotor: p(160, 12.3),
        vl_stator: p(160, 40),
        vl_statorhus: p(100, R_STATORHUS - 5),
        vl_leje: p(76, 7.2),
        vl_aksel: p(100, 0),
        vl_styreboks: p(H2, -60, -40),
        flow: p(0, -230, -8),
        loftehojde: p(0, 230, -8),
        frekvens: p(H2 + 3, 30, 0),
        vl_vaad: p(110, -(R_KAPPE - 0.8)),
        vl_prop: p(H2, -40, 30),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [1.7, 0.9, 3.0], mål: [0.5, 0, 0] },
      opdater(t) {
        skovle.rotation.y = t * 5;
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(0, -L1 / 2), retning: new T.Vector3(0, -1, 0), dn: DN },
        ud: { punkt: p(0, L1 / 2), retning: new T.Vector3(0, 1, 0), dn: DN },
      },
    };
  },
};

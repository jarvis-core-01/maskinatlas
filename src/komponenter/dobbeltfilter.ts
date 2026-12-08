// Dobbeltfilter (duplex) med omskifterventil, HYDAC RFLD 331 (DN 50). De ydre mål er fra HYDAC's datablad "RFLD Cast
// Series Inline Duplex Filters": måltabellen (bredde, dybde, højde, frirum til elementet, afstanden mellem tilløb og
// afløb og flangernes boltmønster), målskitsen (tilløb foroven og afløb forneden ved omskifterventilen,
// tilstopningsindikator, udluftningsprop og aftapninger) og teksten (omløbsventilen i elementets lukkede endedæksel).
// Databladet har ikke et snit, så omskifterventilens prop og kanaler, elementet og husenes vægge er tegnet efter den
// almindelige opbygning; det står i kilde.antaget.
// x går på tværs (husene ved ±X_HUS), y op og z fremad (flangerne vender frem). Den forreste højre fjerdedel
// (x > 0 og z > 0) er skåret væk, så man ser ind i det højre hus og i omskifterventilen. Det højre filter er i drift.
import type * as THREE from 'three';
import { drej, fjeder, materialer, sekskant, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra måltabellen (RFLD 331). Mål i mm.
const A = 380; // bredden over begge huse
const B = 77.8; // flangens boltmønster på tværs (SAE kode 61, to tommer)
const B1 = 187; // dybden fra flangefladen til husets bagside
const H = 323; // højden
const H1 = 200; // frirum over dækslet til udtagning af elementet
const H2 = 110; // afstanden mellem tilløb og afløb
const H5 = 42.9; // flangens boltmønster på højkant
const H4 = 165; // afstanden mellem monteringshullerne bagpå

// Antaget: husene, omskifterhuset og elementet (afpasset efter måltabellen)
const R_HUS = 63; // husets radius udvendig
const X_HUS = A / 2 - R_HUS; // husenes akse
const R_SKÅL = 55; // husets radius indvendig
const Y_HUS = 15; // husenes bund
const Y_SKÅL = 70; // skålens bund (over afløbskanalen og dens loft)
const Y_DÆK = 275; // dækslets underside
const Y_UD = 45; // afløbets højde
const Y_IND = Y_UD + H2; // tilløbets højde
const K = 18; // kanalernes halve bredde
const R_PROP = 31; // omskifterpropens radius
const X_BLOK = 67; // omskifterhusets halve bredde (går lidt ind i husene)
const Z_BAG = -55;
const Z_FRONT = B1 - R_HUS - 14; // omskifterhusets front; flangefladen ligger foran på pladen
const Z_FLANGE = B1 - R_HUS;
const R_ELEMENT = [27, 45]; // elementets kerne og yderrør
const Y_ELEMENT = [Y_SKÅL + 6, Y_SKÅL + 6 + H1 - 16]; // elementet skal kunne løftes op gennem frirummet
const FOLDER = 40;

export const dobbeltfilter: Komponent = {
  id: 'dobbeltfilter',
  titel: 'Dobbeltfilter',
  beskrivelse: 'Dobbeltfilter med omskifterventil skåret op: olien går gennem det ene af to filtre, mens det andet kan skiftes uden at stoppe anlægget. I huset strømmer olien udefra og ind gennem elementets folder og ned gennem kernen til afløbet.',
  fag: 'Forbrændingsmotorer',
  kilde: {
    titel: 'RFLD Cast Series Inline Duplex Filters (data sheet)',
    udgiver: 'HYDAC',
    udgave: 'PN#02081318 / 04.26',
    url: 'https://www.hydac.com/media/local_resources_usa/downloads/catalog/filters/pdfs/rfld-casted.pdf',
    model: 'RFLD 331 med flangetilslutning DN 50 (SAE kode 61) og returfilterelement',
    maal: [
      'Bredden over begge huse, dybden, højden og frirummet til udtagning af elementet (måltabellen)',
      'Afstanden mellem tilløb og afløb og flangernes boltmønster (måltabellen)',
      'Tilløb foroven og afløb forneden ved omskifterventilen, tilstopningsindikatoren, udluftningsproppen og aftapningerne på snavset og rent side (målskitsen)',
      'Omløbsventilen i elementets lukkede endedæksel og den magnetiske tilstopningsindikator (databladets tekst)',
    ],
    antaget: [
      'Databladet har ikke et snit: omskifterventilens prop og kanaler, husenes vægge, elementets størrelse og folder, omløbsventilen og holdefjederen er tegnet efter den almindelige opbygning',
      'Olien strømmer udefra og ind gennem elementet, så omløbsventilen i det lukkede endedæksel fører fra snavset til rent side',
      'Husenes diameter og omskifterhusets størrelse er afpasset efter bredden og dybden i måltabellen',
      'Omskifteren står fast med det højre filter i drift',
    ],
    stykliste: 'Målskitsen og databladets tekst; delene i husene og omskifterventilen efter den almindelige opbygning',
  },
  dele: [
    { navn: 'Filterhuse', label: 'df_hus' },
    { navn: 'Filterelementer med folder, kerne og yderrør', label: 'df_element' },
    { navn: 'Omløbsventil i elementets endedæksel', label: 'df_omloeb' },
    { navn: 'Omskifterventil med prop', label: 'df_omskifter' },
    { navn: 'Håndtag', label: 'df_haandtag' },
    { navn: 'Dæksler med udluftningsprop', label: 'df_daeksel' },
    { navn: 'Tilstopningsindikator', label: 'df_indikator' },
    { navn: 'Aftapninger', label: 'df_aftap' },
    { navn: 'Tilløb og afløb med flangeflader', label: 'df_flange' },
    { navn: 'Holdefjeder', label: 'df_fjeder' },
  ],
  labels: [
    { id: 'df_hus', lag: 'dele', gruppe: 'Dobbeltfilter', navn: 'Filterhus', def: 'To ens huse af støbejern står på hver sin side af omskifterventilen. Det ene er i drift, det andet står klar med et rent element.' },
    { id: 'df_element', lag: 'dele', gruppe: 'Dobbeltfilter', navn: 'Filterelement', def: 'Filtermaterialet er lagt i folder, så arealet bliver stort. Olien går udefra og ind, og snavset bliver på ydersiden, når elementet tages ud.' },
    { id: 'df_omloeb', lag: 'dele', gruppe: 'Dobbeltfilter', navn: 'Omløbsventil', def: 'Ventilen i elementets lukkede endedæksel åbner, når trykfaldet over et tilstoppet element bliver for stort, så olien kan passere uden om. Så filtreres olien ikke, og elementet skal skiftes.' },
    { id: 'df_omskifter', lag: 'dele', gruppe: 'Dobbeltfilter', navn: 'Omskifterventil', def: 'Propen leder tilløbet til det ene hus og tager afløbet fra det samme hus. Når håndtaget drejes, skifter begge veje på én gang.' },
    { id: 'df_haandtag', lag: 'dele', gruppe: 'Dobbeltfilter', navn: 'Håndtag', def: 'Håndtaget drejer propen og viser, hvilket filter der er i drift. Det rene filter fyldes og udluftes, før der skiftes.' },
    { id: 'df_daeksel', lag: 'dele', gruppe: 'Dobbeltfilter', navn: 'Dæksel', def: 'Dækslet boltes af, når elementet skal skiftes. Proppen i toppen bruges til at lukke luften ud, når huset fyldes igen.' },
    { id: 'df_indikator', lag: 'dele', gruppe: 'Dobbeltfilter', navn: 'Tilstopningsindikator', def: 'Indikatoren måler trykfaldet over elementet med en magnet og melder, når elementet er ved at være tilstoppet, før omløbsventilen åbner.' },
    { id: 'df_aftap', lag: 'dele', gruppe: 'Dobbeltfilter', navn: 'Aftapninger', def: 'Hvert hus har en aftapning på den snavsede side og en på den rene side, så huset kan tømmes, før dækslet tages af.' },
    { id: 'df_flange', lag: 'dele', gruppe: 'Tilslutning', navn: 'Tilløb og afløb', def: 'Tilløbet sidder foroven og afløbet forneden på samme side af omskifterventilen. Rørene spændes på med flanger og fire bolte.' },
    { id: 'df_fjeder', lag: 'dele', gruppe: 'Tilslutning', navn: 'Holdefjeder', def: 'Fjederen under dækslet holder elementet nede mod sædet i bunden, så olien ikke kan løbe uden om.' },
    { id: 'df_dp', lag: 'tryk', navn: 'Trykfald', def: 'Trykfaldet over elementet stiger, efterhånden som det fyldes med snavs. Det følges på indikatoren, og elementet skiftes i tide.' },
    { id: 'df_skift', lag: 'tryk', navn: 'Skift under drift', def: 'Fordi der er to filtre, kan det ene renses eller skiftes, mens olien går gennem det andet. Motoren eller anlægget behøver ikke at stoppe.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 150; // 1 enhed = 150 mm
    const snit = [new T.Plane(new T.Vector3(-1, 0, 0), 0), new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit, kryds: true });
    const gruppe = new T.Group();
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material, mål: THREE.Object3D = gruppe) => {
      const g = new T.BoxGeometry(mm(Math.abs(x1 - x0)), mm(Math.abs(y1 - y0)), mm(Math.abs(z1 - z0)));
      g.translate(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      const me = new T.Mesh(g, mat);
      mål.add(me);
      return me;
    };
    // Lodret akse i (x, z): drejede dele (hele; skåret af materialets planer)
    const lodAkse = (x: number, z: number, mål: THREE.Object3D = gruppe) => {
      const g = new T.Group();
      g.position.set(mm(x), 0, mm(z));
      g.rotation.x = -Math.PI / 2; // lokal z → verdens y
      mål.add(g);
      return (pkt: [number, number][], mat: THREE.Material) => g.add(drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat));
    };
    // Ringsektor om aksen (x, z) fra r0 til r1 og vinkel φ0 til φ1 (grader fra +x mod +z), fra y0 til y1
    const sektor = (cx: number, cz: number, r0: number, r1: number, φ0: number, φ1: number, y0: number, y1: number, mat: THREE.Material, mål: THREE.Object3D = gruppe) => {
      const f = new T.Shape();
      const n = 16;
      const p = (r: number, φ: number) => [mm(cx + r * Math.cos((φ * Math.PI) / 180)), -mm(cz + r * Math.sin((φ * Math.PI) / 180))] as [number, number];
      for (let i = 0; i <= n; i++) {
        const [a, b] = p(r1, φ0 + ((φ1 - φ0) * i) / n);
        if (i) f.lineTo(a, b);
        else f.moveTo(a, b);
      }
      for (let i = n; i >= 0; i--) f.lineTo(...p(r0, φ0 + ((φ1 - φ0) * i) / n));
      f.closePath();
      const g = new T.ExtrudeGeometry(f, { depth: mm(y1 - y0), bevelEnabled: false });
      g.translate(0, 0, mm(y0));
      const me = new T.Mesh(g, mat);
      me.rotation.x = -Math.PI / 2;
      mål.add(me);
      return me;
    };

    const gods = m.hus.clone();
    gods.color.setHex(0x4a5058); // støbejern, mørkegrå lak
    const medie = m.plast.clone();
    medie.color.setHex(0xe6d9a8);
    const rød = m.plast.clone();
    rød.color.setHex(0xd2453b);

    // Husene: bund med kanal til afløbet, skål med åbning ud for tilløbet og dæksel. Åbningerne vender ind mod
    // omskifterventilen (vinkel 180° for det højre hus, 0° for det venstre).
    for (const s of [1, -1]) {
      const cx = s * X_HUS;
      const dr = lodAkse(cx, 0);
      const mod = s > 0 ? 180 : 0; // retningen ind mod midten
      const hul = (r: number) => (K / r) * (180 / Math.PI);
      dr([[4, Y_HUS], [R_HUS, Y_HUS], [R_HUS, Y_UD - K], [4, Y_UD - K]], gods); // bunden med hul til aftapningen
      sektor(cx, 0, 22, R_HUS, mod + hul(40), mod + 360 - hul(40), Y_UD - K, Y_UD + K, gods); // bund med kanal ind mod midten
      dr([[22, Y_UD + K], [R_HUS, Y_UD + K], [R_HUS, Y_SKÅL], [22, Y_SKÅL]], gods); // kanalens loft; kun kernens boring går igennem
      dr([[R_SKÅL, Y_SKÅL], [R_HUS, Y_SKÅL], [R_HUS, Y_IND - K], [R_SKÅL, Y_IND - K]], gods);
      sektor(cx, 0, R_SKÅL, R_HUS, mod + hul(59), mod + 360 - hul(59), Y_IND - K, Y_IND + K, gods); // væg med åbning til tilløbet
      dr([[R_SKÅL, Y_IND + K], [R_HUS, Y_IND + K], [R_HUS, Y_DÆK], [R_SKÅL, Y_DÆK]], gods);
      // Dækslet: kvadratisk med runde hjørner, fire bolte og udluftningsprop
      const f = new T.Shape();
      const hd = R_HUS; // dækslet er lige så bredt som huset
      const rr = 15;
      f.moveTo(mm(cx - hd + rr), mm(-hd));
      f.lineTo(mm(cx + hd - rr), mm(-hd));
      f.absarc(mm(cx + hd - rr), mm(-hd + rr), mm(rr), -Math.PI / 2, 0, false);
      f.lineTo(mm(cx + hd), mm(hd - rr));
      f.absarc(mm(cx + hd - rr), mm(hd - rr), mm(rr), 0, Math.PI / 2, false);
      f.lineTo(mm(cx - hd + rr), mm(hd));
      f.absarc(mm(cx - hd + rr), mm(hd - rr), mm(rr), Math.PI / 2, Math.PI, false);
      f.lineTo(mm(cx - hd), mm(-hd + rr));
      f.absarc(mm(cx - hd + rr), mm(-hd + rr), mm(rr), Math.PI, (3 * Math.PI) / 2, false);
      const dg = new T.ExtrudeGeometry(f, { depth: mm(H - 5 - Y_DÆK), bevelEnabled: false, curveSegments: 8 });
      dg.translate(0, 0, mm(Y_DÆK));
      const dæksel = new T.Mesh(dg, gods);
      dæksel.rotation.x = -Math.PI / 2;
      gruppe.add(dæksel);
      for (const [bx, bz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const b = new T.Group();
        b.position.set(mm(cx + bx * 50), 0, mm(bz * 50));
        b.rotation.x = -Math.PI / 2;
        b.add(sekskant(T, mm(9), mm(H - 5), mm(H), m.staalSnit));
        gruppe.add(b);
      }
      dr([[0.01, H - 5], [12, H - 5], [12, H], [0.01, H]], m.staalSnit); // udluftningsproppen
      // Elementet: endedæksler, kerne, folder og yderrør; omløbsventil i det lukkede dæksel og holdefjeder
      const [rK, rY] = R_ELEMENT;
      const [e0, e1] = Y_ELEMENT;
      dr([[22, Y_SKÅL], [rY, Y_SKÅL], [rY, e0], [22, e0]], m.staalSnit); // det åbne endedæksel forneden
      dr([[10, e1], [rY, e1], [rY, e1 + 8], [10, e1 + 8]], m.staalSnit); // det lukkede endedæksel med hul til omløbsventilen
      // Kernen og yderrøret er perforerede: stænger mellem folderne, så olien kan komme igennem
      for (let i = 0; i < FOLDER; i++) {
        const v = ((i + 0.5) * 360) / FOLDER;
        sektor(cx, 0, rK, rK + 2, v - 1.6, v + 1.6, e0, e1, m.staalSnit);
        sektor(cx, 0, rY - 1, rY, v - 1.6, v + 1.6, e0, e1, m.staalSnit);
      }
      for (let i = 0; i < FOLDER; i++) {
        const v = (i * 360) / FOLDER;
        sektor(cx, 0, rK + 2, rY - 1, v - 2.5, v + 2.5, e0, e1, medie);
      }
      dr([[0.01, e1 - 3], [13, e1 - 3], [13, e1], [0.01, e1]], m.bronze); // ventilkeglen trykkes op mod sædet i dækslet
      const vf = new T.Group();
      vf.position.set(mm(cx), mm(e1 - 30), 0);
      vf.rotation.x = -Math.PI / 2;
      vf.add(fjeder(T, mm(7), mm(1.2), 0, mm(27), 5, m.fjeder));
      gruppe.add(vf);
      kasse(cx - rK, cx + rK, e1 - 33, e1 - 30, -3, 3, m.staalSnit); // fjederens holder tværs i kernen
      const hf = new T.Group();
      hf.position.set(mm(cx), mm(e1 + 8), 0);
      hf.rotation.x = -Math.PI / 2;
      hf.add(fjeder(T, mm(22), mm(2), 0, mm(Y_DÆK - e1 - 8), 3, m.fjeder));
      gruppe.add(hf);
      // Aftapningerne: snavset side (skålen) og ren side (kernens kanal)
      const ap = new T.Group();
      ap.position.set(mm(cx), 0, 0);
      ap.rotation.x = -Math.PI / 2;
      ap.add(sekskant(T, mm(8), mm(Y_HUS - 8), mm(Y_HUS), m.staalSnit));
      gruppe.add(ap);
      const as = new T.Group();
      as.position.set(mm(cx), 0, mm(40));
      as.rotation.x = -Math.PI / 2;
      as.add(sekskant(T, mm(11), mm(Y_HUS - 8), mm(Y_HUS), m.staalSnit));
      gruppe.add(as);
    }

    // Omskifterhuset: kasser om propens boring og kanalerne (tilløb og afløb til front og til begge huse)
    const lag = (ya: number, yb: number, kanaler: boolean) => {
      if (!kanaler) {
        kasse(-X_BLOK, X_BLOK, ya, yb, R_PROP + 1, Z_FRONT, gods);
        kasse(-X_BLOK, X_BLOK, ya, yb, Z_BAG, -R_PROP - 1, gods);
        kasse(-X_BLOK, -R_PROP - 1, ya, yb, -R_PROP - 1, R_PROP + 1, gods);
        kasse(R_PROP + 1, X_BLOK, ya, yb, -R_PROP - 1, R_PROP + 1, gods);
        return;
      }
      const b = R_PROP + 1;
      kasse(-X_BLOK, -K, ya, yb, b, Z_FRONT, gods);
      kasse(K, X_BLOK, ya, yb, b, Z_FRONT, gods);
      kasse(-X_BLOK, -b, ya, yb, K, b, gods);
      kasse(b, X_BLOK, ya, yb, K, b, gods);
      kasse(-X_BLOK, X_BLOK, ya, yb, Z_BAG, -b, gods);
      kasse(-X_BLOK, -b, ya, yb, -b, -K, gods);
      kasse(b, X_BLOK, ya, yb, -b, -K, gods);
    };
    kasse(-X_BLOK, X_BLOK, 0, Y_HUS, Z_BAG, Z_FRONT, gods);
    lag(Y_HUS, Y_UD - K, false);
    lag(Y_UD - K, Y_UD + K, true);
    lag(Y_UD + K, Y_IND - K, false);
    lag(Y_IND - K, Y_IND + K, true);
    lag(Y_IND + K, Y_IND + K + 12, false);
    // Flangefladerne foran tilløb og afløb med fire gevindhuller
    for (const y of [Y_UD, Y_IND]) {
      const fp = new T.Group();
      fp.position.set(0, mm(y), mm(Z_FRONT));
      fp.rotation.y = 0;
      const pl = new T.Shape();
      pl.moveTo(mm(-48), mm(-34));
      pl.lineTo(mm(48), mm(-34));
      pl.lineTo(mm(48), mm(34));
      pl.lineTo(mm(-48), mm(34));
      pl.closePath();
      pl.holes.push(new T.Path().absarc(0, 0, mm(K), 0, 2 * Math.PI, true));
      const pg = new T.ExtrudeGeometry(pl, { depth: mm(Z_FLANGE - Z_FRONT), bevelEnabled: false });
      fp.add(new T.Mesh(pg, gods));
      for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const h = new T.Mesh(new T.CylinderGeometry(mm(5), mm(5), mm(0.6), 16), m.gummi);
        h.rotation.x = Math.PI / 2;
        h.position.set(mm((a * B) / 2), mm((b * H5) / 2), mm(Z_FLANGE - Z_FRONT + 0.2));
        fp.add(h);
      }
      gruppe.add(fp);
    }
    // Monteringshullerne bagpå
    for (const y of [Y_HUS + 2, Y_HUS + 2 + H4]) {
      const h = new T.Mesh(new T.CylinderGeometry(mm(6), mm(6), mm(0.6), 16), m.gummi);
      h.rotation.x = Math.PI / 2;
      h.position.set(0, mm(Math.min(y, Y_IND + K + 10)), mm(Z_BAG - 0.2));
      gruppe.add(h);
    }

    // Propen: en cylinder med en åben kvart ved tilløb og afløb, der forbinder fronten med det højre hus
    const prop = new T.Group();
    gruppe.add(prop);
    const åben = (ya: number, yb: number) => sektor(0, 0, 0.01, R_PROP, 90, 360, ya, yb, m.staalSnit, prop);
    const lukket = (ya: number, yb: number) => lodAkse(0, 0, prop)([[0.01, ya], [R_PROP, ya], [R_PROP, yb], [0.01, yb]], m.staalSnit);
    lukket(Y_HUS, Y_UD - K);
    åben(Y_UD - K, Y_UD + K);
    lukket(Y_UD + K, Y_IND - K);
    åben(Y_IND - K, Y_IND + K);
    lukket(Y_IND + K, Y_IND + K + 12);
    lodAkse(0, 0, prop)([[0.01, Y_IND + K + 12], [12, Y_IND + K + 12], [12, Y_IND + K + 30], [0.01, Y_IND + K + 30]], m.staalSnit);
    // Håndtaget peger mod det filter, der er i drift
    const yH = Y_IND + K + 24;
    const hå = new T.Group();
    hå.position.y = mm(yH);
    hå.rotation.y = -Math.PI / 5;
    // Håndtaget står i den bortskårne fjerdedel, så det tegnes helt (materialer uden snit)
    kasse(0, 183, -4, 4, -6, 6, m.staal, hå);
    const kugle = new T.Mesh(new T.SphereGeometry(mm(14), 20, 14), m.viser);
    kugle.position.x = mm(183);
    hå.add(kugle);
    gruppe.add(hå);
    // Tilstopningsindikatoren på omskifterhusets front til venstre for tilløbet
    const ind = new T.Group();
    ind.position.set(mm(-X_BLOK + 7), mm(Y_IND), mm(Z_FRONT));
    ind.rotation.x = Math.PI / 2; // lokal y → verdens z
    const krop = new T.Mesh(new T.CylinderGeometry(mm(12), mm(12), mm(28), 20), m.alu);
    krop.position.y = mm(14);
    ind.add(krop);
    const knap = new T.Mesh(new T.CylinderGeometry(mm(7), mm(7), mm(6), 20), rød);
    knap.position.y = mm(31);
    ind.add(knap);
    gruppe.add(ind);

    // Olien: ind foran, gennem propen til det højre hus, udefra og ind gennem elementet, ned gennem kernen og ud
    const zf = 1.5;
    const xs = X_HUS;
    const front = (y: number, z: number) => [mm(zf), mm(y), mm(z)] as [number, number, number];
    const side = (x: number, y: number) => [mm(x), mm(y), mm(zf)] as [number, number, number];
    const olie = strømbånd(T, [[
      front(Y_IND, Z_FLANGE + 50), front(Y_IND, Z_FRONT), front(Y_IND, 60), front(Y_IND, 22),
      side(22, Y_IND), side(50, Y_IND), side(xs - R_SKÅL + 3, Y_IND), side(xs - R_ELEMENT[1] - 4, Y_IND - 20),
      side(xs - R_ELEMENT[1] - 4, 120), side(xs - R_ELEMENT[1] + 8, 105), side(xs - R_ELEMENT[0] + 6, 100),
      side(xs - 14, 95), side(xs - 12, Y_SKÅL + 10), side(xs - 12, Y_UD + 5), side(xs - 30, Y_UD), side(50, Y_UD),
      side(22, Y_UD), front(Y_UD, 22), front(Y_UD, 60), front(Y_UD, Z_FRONT), front(Y_UD, Z_FLANGE + 50),
    ]], { start: 0x7a5a30, midt: 0xa07c3e, slut: TRYKFARVER.høj, radius: mm(3.5), fart: 0.3, antal: 18, opacitet: 0.9 });
    gruppe.add(olie.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        df_hus: p(xs + R_HUS - 4, 200, 0),
        df_element: p(xs + 37, 180, 0),
        df_omloeb: p(xs, Y_ELEMENT[1] - 1.5, 0),
        df_omskifter: p(R_PROP - 2, Y_UD + K + 10, 0),
        df_haandtag: p(150 * Math.cos(Math.PI / 5), yH, 150 * Math.sin(Math.PI / 5)),
        df_daeksel: p(-X_HUS, H - 5, 60),
        df_indikator: p(-X_BLOK + 7, Y_IND + 12, Z_FRONT + 28),
        df_aftap: p(-X_HUS, Y_HUS - 4, 40),
        df_flange: p(-30, Y_UD, Z_FLANGE),
        df_fjeder: p(xs + 22, (Y_ELEMENT[1] + 8 + Y_DÆK) / 2, 0),
        df_dp: p(xs - R_ELEMENT[1] + 8, 105, zf),
        df_skift: p(-20, Y_IND + K + 4, 20),
      },
      lagObjekter: { tryk: [olie.gruppe] },
      kamera: { position: [4.0, 3.2, 4.6], mål: [0, 1.0, 0.1] },
      opdater(t) {
        olie.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(0, Y_IND, Z_FLANGE), retning: new T.Vector3(0, 0, 1), dn: 50 },
        ud: { punkt: p(0, Y_UD, Z_FLANGE), retning: new T.Vector3(0, 0, 1), dn: 50 },
      },
    };
  },
};

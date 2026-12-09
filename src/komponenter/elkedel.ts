// Elkedel (elektrisk dampkedel) Bosch ELSB 2, tegnet efter Bosch Industrials datablad DA444 "Main dimensions Electric
// steam boiler ELSB" (version 6, 07/25): måltabellen for størrelse to (samlet længde, længden over kedlen, bredder,
// samlet højde, højden til kedlens top, kedlens yderdiameter, varmebundtets længde, bundrammens længde og højde, vægte,
// største ydelse og effekt) og tegningen med styklisten (klemkasser, inspektionsåbninger, løfteøje, sikkerhedsventiler,
// dampventil, bundblæsning, aftapning, fødevandsventil med kontraventil, trykmåling, niveauglas, niveaumåler og
// niveaubegrænser, afsaltning med ledningsevnemåler og varmebundt). Delenes placering, varmelegemerne, vandstanden og
// bundenes form er antaget efter tegningen.
// x er kedlens akse med varmebundtet mod −x, y er op med y = 0 ved gulvet, og forsiden (z > 0) er skåret væk.
import type * as THREE from 'three';
import { drej, strømbånd, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra måltabellen (ELSB 2). Mål i mm.
const L1 = 3902; // samlet længde
const L2 = 3350; // længden over kedlen
const H1 = 1804; // samlet højde
const H2 = 1341; // højden til kedlens top
const D = 900; // kedlens yderdiameter med isolering
const L10 = 3550; // varmebundtets længde
const L4 = 2600; // bundrammens længde
const H10 = 368; // bundrammens højde
// Antaget
const ISO = 100; // isoleringen, som tabellens mål er vist med
const R = D / 2; // over isoleringen
const R_STÅL = R - ISO;
const Y_C = H2 - R; // kedlens akse
const BUND_STÅL = 175;
const BUND_ISO = BUND_STÅL + ISO;
const X_CYL = L2 / 2 - BUND_ISO; // den cylindriske dels ende
const NIVEAU = 150; // vandspejlet over aksen
const T_GODS = 12;

export const elkedel: Komponent = {
  id: 'elkedel',
  titel: 'Elkedel',
  beskrivelse: 'Elektrisk dampkedel, skåret op på langs. Et bundt af elektriske varmelegemer stikker ind i vandet fra den ene ende og koger vandet, og dampen samles over vandspejlet og går ud gennem dampventilen på toppen. Sikkerhedsventiler, trykvagt og niveaubegrænser beskytter kedlen, og fødevand, bundblæsning og afsaltning holder vandet rent og i den rigtige højde.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'Main dimensions Electric steam boiler ELSB',
    udgiver: 'Bosch Industrial',
    udgave: 'DA444, Version 6 (07/25)',
    url: 'https://www.bosch-industrial.com/global/media/country_pool/service/data_sheets/da444.pdf',
    model: 'ELSB 2',
    maal: [
      'Den samlede længde og højde, længden over kedlen, højden til kedlens top, kedlens yderdiameter og bundrammens længde og højde (måltabellen)',
      'Varmebundtets længde, vægten af kedel, varmebundt og fyldt kedel og den største ydelse og effekt (måltabellen)',
      'Klemkasser, inspektionsåbninger på damp- og vandsiden, løfteøje, sikkerhedsventiler, dampventil, bundblæsning og aftapning, fødevandsventil med kontraventil, manometer, trykvagt og tryktransmitter, niveauglas, niveaumåler og niveaubegrænser, afsaltning med ledningsevnemåler og varmebundt (tegningen og styklisten)',
    ],
    antaget: [
      'Delenes placering på kedlen er forenklet efter tegningen, og ventilerne er vist som simple huse med håndhjul; niveaumåleren og niveaubegrænseren er vist som små hoveder på niveaustanderen',
      'Varmelegemernes antal, længde, form og placering, vandstanden, godstykkelsen og bundenes form er antaget, og rækken i snittet er vist uden bøjninger',
      'Tabellens mål er med den isolering, tegningen er vist med, så stålkedlen er tegnet tilsvarende mindre; varmebundtets flange sidder midt i kedlens endebund',
    ],
    stykliste: 'Styklisten på tegningen i databladet',
  },
  dele: [
    { navn: 'Kedellegeme', label: 'ek_kedel' },
    { navn: 'Varmebundt', label: 'ek_varmebundt' },
    { navn: 'Klemkasse', label: 'ek_klemkasse' },
    { navn: 'Inspektionsåbning', label: 'ek_inspektion' },
    { navn: 'Bundramme', label: 'ek_ramme' },
    { navn: 'Løfteøje', label: 'ek_loefteoje' },
    { navn: 'Dampventil', label: 'ek_dampventil' },
    { navn: 'Sikkerhedsventiler', label: 'ek_sikkerhed' },
    { navn: 'Niveauglas', label: 'ek_niveau' },
    { navn: 'Fødevandsventil med kontraventil', label: 'ek_foedevand' },
    { navn: 'Bundblæsning og aftapning', label: 'ek_bundblaes' },
    { navn: 'Afsaltning', label: 'ek_afsaltning' },
    { navn: 'Trykmåling', label: 'ek_tryk' },
  ],
  labels: [
    { id: 'ek_kedel', lag: 'dele', gruppe: 'Kedel', navn: 'Kedellegeme', def: 'Den liggende kedel er en cylinder med hvælvede bunde, isoleret og beklædt udvendigt. Nederst er der vand, og over vandspejlet samles dampen.' },
    { id: 'ek_varmebundt', lag: 'dele', gruppe: 'Kedel', navn: 'Varmebundt', def: 'Elektriske varmelegemer i bøjede rør stikker ind i vandet fra den ene ende. Bundtet sidder på en flange og kan trækkes ud, så der skal være plads til det ved kedlens ende.' },
    { id: 'ek_klemkasse', lag: 'dele', gruppe: 'Kedel', navn: 'Klemkasse', def: 'Her tilsluttes strømmen til varmelegemerne. Der er farlig spænding.' },
    { id: 'ek_inspektion', lag: 'dele', gruppe: 'Kedel', navn: 'Inspektionsåbning', def: 'Gennem lugerne kan kedlen ses efter indvendigt på damp- og vandsiden.' },
    { id: 'ek_ramme', lag: 'dele', gruppe: 'Kedel', navn: 'Bundramme', def: 'Kedlen står på en bundramme med sadler.' },
    { id: 'ek_loefteoje', lag: 'dele', gruppe: 'Kedel', navn: 'Løfteøje', def: 'Kedlen må kun løftes i løfteøjet.' },
    { id: 'ek_dampventil', lag: 'dele', gruppe: 'Armatur', navn: 'Dampventil', def: 'Afspærringsventilen på toppen lukker for dampen til anlægget.' },
    { id: 'ek_sikkerhed', lag: 'dele', gruppe: 'Armatur', navn: 'Sikkerhedsventil', def: 'Sikkerhedsventilerne åbner og blæser damp af, hvis trykket når den højeste tilladte værdi.' },
    { id: 'ek_niveau', lag: 'dele', gruppe: 'Armatur', navn: 'Niveauglas', def: 'Vandstanden ses i glasset. En niveaumåler styrer fødevandet, og en niveaubegrænser slår varmen fra, hvis vandet bliver for lavt.' },
    { id: 'ek_foedevand', lag: 'dele', gruppe: 'Armatur', navn: 'Fødevandsventil', def: 'Fødevandet pumpes ind gennem en afspærringsventil og en kontraventil, der hindrer kedelvandet i at løbe tilbage.' },
    { id: 'ek_bundblaes', lag: 'dele', gruppe: 'Armatur', navn: 'Bundblæsning', def: 'Hurtiglukkeventilen i bunden åbnes kort for at blæse slam ud. Aftapningen bruges til at tømme kedlen.' },
    { id: 'ek_afsaltning', lag: 'dele', gruppe: 'Armatur', navn: 'Afsaltning', def: 'En reguleringsventil tager kedelvand ud, når ledningsevnen bliver for høj, så saltindholdet holdes nede.' },
    { id: 'ek_tryk', lag: 'dele', gruppe: 'Armatur', navn: 'Trykmåling', def: 'Manometer, trykvagt og tryktransmitter sidder på toppen. Trykvagten slår varmen fra ved for højt tryk.' },
    { id: 'ek_vand', lag: 'tryk', navn: 'Kedelvand', def: 'Vandet dækker varmelegemerne. Ved legemerne koger det, og dampboblerne stiger op.' },
    { id: 'ek_damp', lag: 'tryk', navn: 'Damp', def: 'Dampen samles over vandspejlet og går ud gennem dampventilen.' },
    { id: 'ek_foedestroem', lag: 'tryk', navn: 'Fødevand', def: 'Fødevandet erstatter det vand, der går ud som damp, og holder vandstanden.' },
    { id: 'ek_effekt', lag: 'effekt', navn: 'Elektrisk effekt', symbol: 'P', enhed: 'kW', def: 'Næsten al den elektriske effekt bliver til varme i vandet, fordi varmelegemerne sidder i vandet.' },
    { id: 'ek_ydelse', lag: 'effekt', navn: 'Dampydelse', symbol: 'ṁ', enhed: 'kg/h', def: 'Den største mængde damp, kedlen kan give. Den følger af effekten og den varme, der skal til for at fordampe vandet.' },
    { id: 'ek_ledningsevne', lag: 'effekt', navn: 'Ledningsevne', symbol: 'κ', enhed: 'µS/cm', def: 'Ledningsevnen viser, hvor meget salt der er i kedelvandet, og styrer afsaltningen.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 540; // 1 enhed = 540 mm
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const std = (farve: number, metal = 0.4, ru = 0.5, klip = false, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, metalness: metal, roughness: ru, side: T.DoubleSide, clippingPlanes: klip ? snit : [], ...ekstra });
    const kedelMat = std(0xb9c3cc, 0.45, 0.45);
    const kedelSnit = std(0xb9c3cc, 0.45, 0.45, true);
    const stålSnit = std(0x9aa3ad, 0.55, 0.4, true);
    const uld = std(0xd2bd7c, 0, 0.95);
    const beklædning = std(0xd7dde3, 0.5, 0.4);
    const rød = std(0xb0372f, 0.3, 0.5);
    const mørk = std(0x3a3f45, 0.4, 0.5);
    const stål = std(0x9aa3ad, 0.55, 0.4);
    const stav = std(0x7d858e, 0.6, 0.35, false, { emissive: 0xff5a1a, emissiveIntensity: 0 });
    const glød = std(0xd94a1c, 0.3, 0.4, false, { emissive: 0xff3a0a, emissiveIntensity: 0.8 });
    const mgo = std(0xeeeae0, 0, 0.9);
    const grå = std(0x6c757f, 0.4, 0.5);
    const glas = std(0xcfe6f5, 0.1, 0.1, false, { transparent: true, opacity: 0.35 });
    const vandMat = std(0x3f86d1, 0, 0.3, true, { transparent: true, opacity: 0.45 });
    const gruppe = new T.Group();
    const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
    const SNIT: Kile = [Math.PI / 2, (3 * Math.PI) / 2];
    const xAkse = (y: number, z = 0) => {
      const a = new T.Group();
      a.rotation.y = Math.PI / 2;
      a.position.set(0, mm(y), mm(z));
      gruppe.add(a);
      return a;
    };
    const dr = (far: THREE.Object3D, pkt: [number, number][], mat: THREE.Material, kile: Kile | null = SNIT) => {
      const me = drej(T, pkt.map(([a, r]) => [mm(r), mm(a)] as [number, number]), mat, kile ? { kile, segmenter: 64 } : { segmenter: 24 });
      far.add(me);
      return me;
    };
    const cyl = (r: number, a: THREE.Vector3, b: THREE.Vector3, mat: THREE.Material, seg = 16) => {
      const me = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), mm(a.distanceTo(b)), seg), mat);
      me.position.copy(a.clone().add(b).multiplyScalar(mm(0.5)));
      me.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      gruppe.add(me);
      return me;
    };
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), mat);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      gruppe.add(me);
      return me;
    };
    const håndhjul = (x: number, y: number, z: number, r: number, mat: THREE.Material = rød) => {
      const h = new T.Mesh(new T.TorusGeometry(mm(r), mm(8), 8, 28), mat);
      h.rotation.x = Math.PI / 2;
      h.position.set(mm(x), mm(y), mm(z));
      gruppe.add(h);
    };

    // Kedellegemet: cylinder med elliptiske bunde; venstre bund har studsen til varmebundtets flange
    const akse = xAkse(Y_C);
    const R_STUDS = 220;
    const bund = (fortegn: number, rMin: number, rr: number, dybde: number) => {
      const yd: [number, number][] = [];
      for (let i = 0; i <= 16; i++) {
        const r = rr - ((rr - rMin) * i) / 16;
        yd.push([fortegn * (X_CYL + dybde * Math.sqrt(Math.max(0, 1 - (r / rr) ** 2))), r]);
      }
      return yd;
    };
    const flade = (rr: number, dybde: number) => [...bund(-1, R_STUDS, rr, dybde).reverse(), ...bund(1, 0, rr, dybde)];
    const ydre = flade(R_STÅL, BUND_STÅL);
    const indre = ydre.map(([a, r]) => [a - Math.sign(a) * T_GODS, Math.max(0, r - T_GODS)] as [number, number]).reverse();
    dr(akse, [...ydre, ...indre], kedelMat);
    // Isoleringen med beklædning uden om stålkedlen
    const uldYdre = flade(R - 4, BUND_ISO - 4);
    dr(akse, [...flade(R, BUND_ISO), ...[...uldYdre].reverse()], beklædning);
    dr(akse, [...uldYdre, ...[...ydre].reverse()], uld);
    const xStuds = -(X_CYL + BUND_STÅL * Math.sqrt(1 - (R_STUDS / R_STÅL) ** 2));
    dr(akse, [[xStuds + 20, R_STUDS - 12], [xStuds + 20, R_STUDS], [-1760, R_STUDS], [-1760, R_STUDS - 12]], kedelMat);
    dr(akse, [[-1760, R_STUDS - 12], [-1760, 330], [-1800, 330], [-1800, R_STUDS - 12]], stål);
    dr(akse, [[-1800, 0], [-1800, 330], [-1830, 330], [-1830, 0]], stål); // varmebundtets blindflange
    kasse(-L1 / 2, -1830, Y_C - 300, Y_C + 300, -300, 0, grå); // klemkassen
    kasse(-L1 / 2 - 2, -L1 / 2, Y_C + 120, Y_C + 240, -120, 0, std(0xe8c33a, 0.1, 0.6)); // advarselsskiltet
    // Vandet (gennemsigtigt) op til vandspejlet i den cylindriske del
    const ri = R_STÅL - T_GODS;
    const αL = Math.asin(NIVEAU / ri);
    const segment = new T.Shape();
    for (let i = 0; i <= 48; i++) {
      const α = Math.PI - αL + ((Math.PI + 2 * αL) * i) / 48;
      const [u, w] = [ri * Math.cos(α), ri * Math.sin(α)];
      if (i) segment.lineTo(mm(u), mm(w));
      else segment.moveTo(mm(u), mm(w));
    }
    segment.closePath();
    const vandGeo = new T.ExtrudeGeometry(segment, { depth: mm(2 * X_CYL), bevelEnabled: false });
    vandGeo.translate(0, 0, mm(-X_CYL));
    const vand = new T.Mesh(vandGeo, vandMat);
    vand.rotation.y = Math.PI / 2;
    vand.position.y = mm(Y_C);
    gruppe.add(vand);

    // Varmebundtet: bøjede varmelegemer fra blindflangen; rækken i snittet er skåret, så kappen, isoleringen og tråden ses
    const xStav0 = -1800;
    const xStav1 = X_CYL + 40; // varmelegemerne slutter inden for den højre bund
    const lodPar: [number, number][] = [[-150, -90], [-50, 10]];
    for (const z of [-120, -80, -40, 0]) {
      for (const [y0, y1] of lodPar) {
        for (const y of [y0, y1]) {
          if (z === 0) {
            const a = xAkse(Y_C + y, 0);
            dr(a, [[xStav0, 6], [xStav0, 8], [xStav1, 8], [xStav1, 6]], stav);
            dr(a, [[xStav0, 1.5], [xStav0, 6], [xStav1, 6], [xStav1, 1.5]], mgo);
            dr(a, [[xStav0, 0], [xStav0, 1.5], [xStav1, 1.5], [xStav1, 0]], glød);
          } else {
            cyl(8, v(xStav0, Y_C + y, z), v(xStav1, Y_C + y, z), stav, 10);
          }
        }
        const bøj = new T.Mesh(new T.TorusGeometry(mm((y1 - y0) / 2), mm(8), 8, 16, Math.PI), stav);
        bøj.rotation.z = -Math.PI / 2;
        bøj.position.set(mm(xStav1), mm(Y_C + (y0 + y1) / 2), mm(z));
        if (z !== 0) gruppe.add(bøj);
      }
    }

    // Bundrammen med sadler
    const rammeMat = std(0x4a5560, 0.4, 0.5);
    kasse(-L4 / 2, L4 / 2, 0, H10, -300, -200, rammeMat); // den bageste bjælke; den forreste ligger i den bortskårne halvdel
    const sadel = new T.Shape();
    sadel.moveTo(0, mm(H10));
    sadel.lineTo(mm(300), mm(H10));
    for (let i = 0; i <= 20; i++) {
      const u = 300 - 15 * i;
      sadel.lineTo(mm(u), mm(Y_C - Math.sqrt(R * R - u * u)));
    }
    sadel.closePath();
    const sadelGeo = new T.ExtrudeGeometry(sadel, { depth: mm(120), bevelEnabled: false });
    sadelGeo.translate(0, 0, mm(-60));
    for (const x of [-900, 900]) {
      const me = new T.Mesh(sadelGeo, rammeMat);
      me.rotation.y = Math.PI / 2;
      me.position.x = mm(x);
      gruppe.add(me);
    }

    // Armaturet på toppen: trykmåling, inspektionsluge, løfteøje, afsaltning, sikkerhedsventiler og dampventil
    const top = H2;
    // trykmåling
    cyl(15, v(-1000, top - ISO - 20, -60), v(-1000, 1640, -60), stål);
    const manometer = new T.Mesh(new T.CylinderGeometry(mm(80), mm(80), mm(40), 32), std(0xf3f3ef, 0.1, 0.5));
    manometer.rotation.x = Math.PI / 2;
    manometer.position.set(mm(-1000), mm(1700), mm(-60));
    gruppe.add(manometer);
    kasse(-1090, -1015, 1500, 1580, -100, -20, mørk); // trykvagten på røret
    cyl(18, v(-900, top - ISO - 20, -60), v(-900, 1560, -60), mørk); // tryktransmitteren
    // inspektionsluge på dampsiden og løfteøje
    cyl(150, v(-450, top - ISO - 20, -0.1), v(-450, top + 60, -0.1), kedelSnit, 32);
    cyl(180, v(-450, top + 60, -0.1), v(-450, top + 90, -0.1), stålSnit, 32);
    // inspektionsluge på vandsiden i bunden
    cyl(110, v(700, Y_C - R - 40, -0.1), v(700, Y_C - R_STÅL + 20, -0.1), kedelSnit, 32);
    cyl(140, v(700, Y_C - R - 60, -0.1), v(700, Y_C - R - 40, -0.1), stålSnit, 32);
    const øje = new T.Mesh(new T.TorusGeometry(mm(45), mm(12), 8, 20), stål);
    øje.position.set(mm(-150), mm(top + 50), mm(-40));
    gruppe.add(øje);
    // afsaltning: et dykrør til lige under vandspejlet, ventil med aktuator og ledningsevnemåler
    cyl(15, v(150, Y_C + NIVEAU - 40, -60), v(150, top - ISO - 20, -60), stål);
    cyl(25, v(150, top - ISO - 20, -60), v(150, 1480, -60), stål);
    kasse(100, 200, 1480, 1560, -110, -10, mørk);
    cyl(45, v(150, 1560, -60), v(150, 1700, -60), grå, 20);
    cyl(20, v(250, top - ISO - 20, -60), v(250, 1540, -60), stål);
    // sikkerhedsventilerne
    for (const x of [420, 600]) {
      cyl(40, v(x, top - ISO - 20, -60), v(x, 1440, -60), stål);
      cyl(70, v(x, 1440, -60), v(x, 1620, -60), rød, 24);
      cyl(35, v(x, 1620, -60), v(x, H1, -60), rød, 20);
    }
    // dampventilen med håndhjul og afgangsrør
    cyl(55, v(950, top - ISO - 20, -60), v(950, 1440, -60), stål);
    const ventilhus = new T.Mesh(new T.SphereGeometry(mm(95), 24, 16), rød);
    ventilhus.position.set(mm(950), mm(1520), mm(-60));
    gruppe.add(ventilhus);
    cyl(18, v(950, 1600, -60), v(950, 1720, -60), stål);
    håndhjul(950, 1720, -60, 120);
    cyl(55, v(950, 1520, -60), v(1500, 1520, -60), stål);

    // Niveauglas ved højre ende, fødevand, bundblæsning og aftapning
    const xN = L2 / 2 + 120;
    cyl(22, v(xN, Y_C - 260, -60), v(xN, Y_C + 330, -60), stål);
    cyl(16, v(X_CYL + 60, Y_C + 300, -60), v(xN, Y_C + 300, -60), stål);
    cyl(16, v(X_CYL + 60, Y_C - 230, -60), v(xN, Y_C - 230, -60), stål);
    kasse(xN - 35, xN + 35, Y_C + 330, Y_C + 400, -95, -25, mørk); // niveaumåleren
    cyl(14, v(xN, Y_C + 60, -60), v(xN - 110, Y_C + 60, -60), mørk); // niveaubegrænseren
    const glasRør = new T.Mesh(new T.CylinderGeometry(mm(30), mm(30), mm(380), 16), glas);
    glasRør.position.set(mm(xN + 70), mm(Y_C + 40), mm(-60));
    gruppe.add(glasRør);
    const glasVand = new T.Mesh(new T.CylinderGeometry(mm(26), mm(26), mm(NIVEAU + 150), 16), std(0x3f86d1, 0, 0.3));
    glasVand.position.set(mm(xN + 70), mm(Y_C + (NIVEAU - 150) / 2), mm(-60));
    gruppe.add(glasVand);
    cyl(12, v(xN, Y_C + 210, -60), v(xN + 70, Y_C + 210, -60), stål);
    cyl(12, v(xN, Y_C - 130, -60), v(xN + 70, Y_C - 130, -60), stål);
    // fødevandet ind i højre bund under vandspejlet
    cyl(30, v(X_CYL + 30, Y_C - 260, -60), v(L1 / 2, Y_C - 260, -60), stål);
    cyl(55, v(L1 / 2 - 260, Y_C - 260, -60), v(L1 / 2 - 160, Y_C - 260, -60), rød, 20);
    håndhjul(L1 / 2 - 210, Y_C - 140, -60, 70);
    cyl(18, v(L1 / 2 - 210, Y_C - 260, -60), v(L1 / 2 - 210, Y_C - 140, -60), stål);
    cyl(50, v(L1 / 2 - 110, Y_C - 260, -60), v(L1 / 2 - 40, Y_C - 260, -60), mørk, 20);
    // bundblæsning og aftapning i bunden
    const bundY = Y_C - R_STÅL;
    for (const [x, mat] of [[1050, rød], [-1100, mørk]] as [number, THREE.Material][]) {
      cyl(30, v(x, bundY + 20, -60), v(x, 250, -60), stål);
      cyl(50, v(x, 250, -60), v(x, 160, -60), mat, 20);
      cyl(12, v(x, 205, -60), v(x + 180, 205, -60), stål);
    }

    // Strømmene (laget "tryk"): bobler fra varmelegemerne, dampen ud og fødevandet ind
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const damp = strømbånd(T, [P([[-600, Y_C + NIVEAU + 40, 20], [300, Y_C + NIVEAU + 90, 20], [800, Y_C + NIVEAU + 150, 20], [950, Y_C + R_STÅL - 30, 20], [950, 1440, 0], [950, 1520, 0], [1250, 1520, 0], [1550, 1520, 0]])], {
      start: 0xe9eef4, slut: 0xf2b072, radius: mm(26), fart: 0.25, antal: 7, opacitet: 0.85,
    });
    const føde = strømbånd(T, [P([[L1 / 2 + 150, Y_C - 260, 0], [X_CYL + 100, Y_C - 260, 0], [X_CYL - 100, Y_C - 250, 20], [X_CYL - 450, Y_C - 220, 20]])], {
      start: 0x2f6fe0, slut: 0x3f86d1, radius: mm(22), fart: 0.25, antal: 5, opacitet: 0.85,
    });
    let frø = 5;
    const tilfældig = () => ((frø = (frø * 16807) % 2147483647) - 1) / 2147483646;
    const N_BOBLE = 160;
    const bobler = new T.InstancedMesh(new T.SphereGeometry(mm(14), 8, 6), new T.MeshStandardMaterial({ color: 0xf4f8fb, transparent: true, opacity: 0.8, roughness: 0.2 }), N_BOBLE);
    const kilder = Array.from({ length: N_BOBLE }, () => ({
      x: xStav0 + 300 + tilfældig() * (xStav1 - xStav0 - 400),
      y: Y_C + lodPar[Math.floor(tilfældig() * 2)][Math.floor(tilfældig() * 2)],
      z: -140 + tilfældig() * 150,
      fase: tilfældig(),
      fart: 0.5 + tilfældig() * 0.5,
    }));
    const d = new T.Object3D();
    const strømLag = new T.Group();
    strømLag.add(damp.gruppe, føde.gruppe, bobler);
    gruppe.add(strømLag);

    const stil = (t: number) => {
      (stav as THREE.MeshStandardMaterial).emissiveIntensity = 0.25 + 0.1 * Math.sin(t * 2);
      kilder.forEach((k, i) => {
        const f = (t * 0.35 * k.fart + k.fase) % 1;
        const y = k.y + 15 + f * (Y_C + NIVEAU - 15 - k.y);
        d.position.set(mm(k.x + 20 * Math.sin(t * 3 + i)), mm(y), mm(k.z));
        d.scale.setScalar(0.6 + f * 0.8);
        d.updateMatrix();
        bobler.setMatrixAt(i, d.matrix);
      });
      bobler.instanceMatrix.needsUpdate = true;
    };
    stil(0);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        ek_kedel: p(-300, Y_C + R_STÅL - T_GODS / 2),
        ek_varmebundt: p(-1200, Y_C - 50 + 8),
        ek_klemkasse: p(-L1 / 2, Y_C, -150),
        ek_inspektion: p(-450, top + 90, -100),
        ek_ramme: p(-L4 / 2 + 200, H10, -200),
        ek_loefteoje: p(-150, top + 95, -40),
        ek_dampventil: p(950, 1720, -60),
        ek_sikkerhed: p(600, H1, -60),
        ek_niveau: p(xN + 70, Y_C + 230, -60),
        ek_foedevand: p(L1 / 2 - 210, Y_C - 140, -60),
        ek_bundblaes: p(1050, 160, -60),
        ek_afsaltning: p(150, 1700, -60),
        ek_tryk: p(-1000, 1740, -60),
        ek_vand: p(0, Y_C - 250, 0),
        ek_damp: p(800, Y_C + NIVEAU + 150, 20),
        ek_foedestroem: p(L1 / 2 - 60, Y_C - 260, 0),
        ek_effekt: p(-L1 / 2, Y_C + 300, -150),
        ek_ydelse: p(1550, 1520, 0),
        ek_ledningsevne: p(250, 1540, -60),
      },
      lagObjekter: { tryk: [strømLag] },
      kamera: { position: [1.2, 3.8, 12.0], mål: [0, 1.6, -0.3] },
      opdater(t) {
        stil(t);
        damp.opdater(t);
        føde.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

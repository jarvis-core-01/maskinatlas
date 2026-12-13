// Planetgear (et trin) Assun AM-32GPA med udvekslingen 25/6, tegnet efter Assuns datablad "Planetary gearbox AM-32GP
// Series" (2020 Edition, s. 95): husets diameter og længde, udgangsakslens diameter, længde og flade, centreringsansatsen og
// gevindhullerne i forsiden, materialerne, lejet ved udgangen og indgangshjulets data (modul, indgrebsvinkel og tandtal).
// Ringhjulets tandtal er regnet ud af de absolutte udvekslinger for et trin: 27/8, 25/6 og 23/4 med solhjul på 24, 18 og
// 12 tænder giver alle 1 + 57/Zs, så ringhjulet har 57 tænder.
// Gearets akse er x: motorsiden ved x = 0 og udgangsakslen mod +x. Et kvartsnit fjerner det, der ligger foran (z > 0) og
// bag tandhjulenes midte (x > X_SNIT), så man ser ringhjulet forfra og bærer, leje og aksel i snit. Solhjulet,
// planethjulene, tappene og motorakslen er vist hele, som drejende dele plejer at være på en snittegning.
import type * as THREE from 'three';
import { kugleleje, materialer, modUret } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet. Mål i mm.
const D_HUS = 32;
const L_HUS = 27.4; // gearets længde for et trin
const D_ANSATS = 19; // centreringsansatsen
const H_ANSATS = 1.5;
const D_AKSEL = 8;
const L_AKSEL = 19.5; // fra forsiden til akslens ende
const FLADE = { l: 12, b: 7 }; // fladen på akslen: længde og mål over fladen
const HULLER = { lk: 26, d: 2.5, n: 4 }; // gevindhuller M3 på hulkreds (vist med kernehullets diameter)
const MODUL = 0.45;
const Z_SOL = 18; // indgangshjulet (solhjulet) ved udvekslingen 25/6
const Z_RING = 57; // regnet ud af udvekslingerne
const D_MOTORAKSEL = 4;
// Antaget
const Z_PLANET = 19; // (57 − 18) / 2 er ikke et helt tal, så planethjulene er profilforskudt
const N_PLANET = 3; // (57 + 18) / 3 er et helt tal, så tre planethjul kan sidde lige fordelt
const B_HJUL = 6; // tandbredden
const X_HJUL = 3.5; // tandhjulene begynder her
const T_ADAPTER = 3;
const BÆRER = { x0: 10, x1: 13, r: 11.5 }; // planetbæreren
const R_TAP = 1; // planethjulenes tappe
const LEJE = { d: 8, D: 16, B: 5, x: 20.5 }; // kuglelejet ved udgangen
const T_FORSIDE = 3.4;
// Afledt
const X_SNIT = X_HJUL + B_HJUL / 2;
const A_PLANET = (MODUL * (Z_SOL + Z_PLANET) / 2 + MODUL * (Z_RING - Z_PLANET) / 2) / 2; // akseafstanden
const UDVEKSLING = 1 + Z_RING / Z_SOL;
const X_FORSIDE = L_HUS;

export const planetgear: Komponent = {
  id: 'planetgear',
  titel: 'Planetgear',
  beskrivelse: 'Planetgear med et trin skåret op: motorens solhjul driver tre planethjul, der ruller rundt inde i et fast ringhjul. Planethjulene sidder på en bærer, som er udgangsakslen, så den drejer langsomt rundt med et stort moment.',
  fag: 'Elektriske maskiner',
  kilde: {
    titel: 'Planetary gearbox, precision series, AM-32GP Series',
    udgiver: 'Assun Motor',
    udgave: '2020 Edition, s. 95',
    url: 'https://inelso.ru/upload//specs/AM-32GP.pdf',
    model: 'AM-32GPA med udvekslingen 25/6',
    maal: [
      'Husets diameter og længde for et trin, centreringsansatsen og gevindhullerne i forsiden',
      'Udgangsakslens diameter, længde og flade',
      'Indgangshjulets modul, indgrebsvinkel og tandtal og motorakslens diameter',
      'Ringhjulets tandtal, regnet ud af de absolutte udvekslinger for et trin',
      'Materialerne og kuglelejet ved udgangen',
    ],
    antaget: [
      'Planethjulenes tandtal og antal: tandtallene går ikke op, så hjulene er i virkeligheden profilforskudt; her er akseafstanden lagt midt imellem',
      'Tandbredden, adapterpladens tykkelse, planetbæreren med tappe, lejets størrelse og placeringen af delene i huset',
      'Tænderne er lige (ikke skrå) som i databladet, men tegnet med rette flanker i stedet for evolventer',
      'Ringhjulet er tegnet som fortanding direkte i huset; i databladet er det en del for sig af rustfrit stål',
    ],
    stykliste: 'Gearkarakteristikken i databladet: udgangsaksel, hovedhjul, ringhjul, adapterplade og kugleleje, og indgangshjulet',
  },
  dele: [
    { navn: 'Udgangsaksel', label: 'pg_baerer' },
    { navn: 'Hovedhjul', label: 'pg_planet' },
    { navn: 'Ringhjul', label: 'pg_ring' },
    { navn: 'Adapterplade', label: 'pg_adapter' },
    { navn: 'Kugleleje ved udgangen', label: 'pg_leje' },
    { navn: 'Indgangshjul', label: 'pg_sol' },
  ],
  labels: [
    { id: 'pg_sol', lag: 'dele', gruppe: 'Tandhjul', navn: 'Solhjul', def: 'Det lille tandhjul i midten sidder på motorakslen og driver planethjulene. Med færre tænder på solhjulet bliver udvekslingen større.' },
    { id: 'pg_planet', lag: 'dele', gruppe: 'Tandhjul', navn: 'Planethjul', def: 'Tre planethjul griber både i solhjulet og i ringhjulet. De drejer om deres egne tappe og ruller samtidig rundt inde i ringhjulet. Med tre hjul deles kraften, og akslen belastes ikke skævt.' },
    { id: 'pg_ring', lag: 'dele', gruppe: 'Tandhjul', navn: 'Ringhjul', def: 'Et tandhjul med tænderne indvendig. Det står fast i huset, så planethjulene må rulle rundt i det.' },
    { id: 'pg_baerer', lag: 'dele', gruppe: 'Hus og aksel', navn: 'Planetbærer og udgangsaksel', def: 'Planethjulenes tappe sidder i bæreren, som er en del af udgangsakslen. Bæreren drejer med den hastighed, planethjulene ruller rundt med.' },
    { id: 'pg_adapter', lag: 'dele', gruppe: 'Hus og aksel', navn: 'Adapterplade', def: 'Pladen på motorsiden af rustfrit stål holder gearet på motoren og centrerer det, så motorakslen med solhjulet går lige ind i planethjulene.' },
    { id: 'pg_leje', lag: 'dele', gruppe: 'Hus og aksel', navn: 'Kugleleje', def: 'Kuglelejet ved udgangen tager kræfterne fra det, der sidder på akslen.' },
    { id: 'pg_udveksling', lag: 'effekt', navn: 'Udveksling', symbol: 'i', def: 'Med fast ringhjul er udvekslingen en plus ringhjulets tandtal divideret med solhjulets. Udgangsakslen drejer så mange gange langsommere end motoren, og momentet bliver tilsvarende større, fratrukket tabet i tænderne.' },
    { id: 'pg_virkningsgrad', lag: 'effekt', navn: 'Virkningsgrad', symbol: 'η', def: 'Databladet giver virkningsgraden for hvert antal trin. Hvert trin taber lidt i tændernes indgreb og i lejerne, så et gear med flere trin har lavere virkningsgrad.' },
  ],
  byg(T): Model {
    // Kvartsnit: fjerner det, der ligger foran (z > 0) og samtidig bag tandhjulenes midte (x > X_SNIT)
    const mm = (x: number) => x / 8; // 1 enhed = 8 mm
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0), new T.Plane(new T.Vector3(-1, 0, 0), mm(X_SNIT - 18))]; // gruppen er flyttet 18 mm mod −x
    const m = materialer(T, { x: snit, z: snit, kryds: true });
    const gruppe = new T.Group();
    gruppe.position.x = -mm(18);

    // Flad form (u, v) trukket langs x fra a til b: u → −z, v → y
    const langsX = (form: THREE.Shape, a: number, b: number, mat: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.ExtrudeGeometry(modUret(T, form, 64), { depth: mm(b - a), bevelEnabled: false, curveSegments: 64 }), mat);
      me.rotation.y = Math.PI / 2;
      me.position.x = mm(a);
      far.add(me);
      return me;
    };
    const cirkel = (r: number, x = 0, y = 0) => new T.Shape().absarc(mm(x), mm(y), mm(r), 0, 2 * Math.PI, false);
    const hul = (r: number, x = 0, y = 0) => new T.Path().absarc(mm(x), mm(y), mm(r), 0, 2 * Math.PI, true);
    // Udvendige tænder: punkter rundt om (0, 0) med lige flanker
    const tandPunkter = (z: number, ind: boolean) => {
      const r = (MODUL * z) / 2;
      const ra = ind ? r - MODUL : r + MODUL; // tandspidsen
      const rf = ind ? r + 1.25 * MODUL : r - 1.25 * MODUL; // tandroden
      const pkt: THREE.Vector2[] = [];
      for (let k = 0; k < z; k++) {
        const φ = (2 * Math.PI * k) / z;
        const d = Math.PI / z;
        for (const [rr, dv] of [[rf, -0.62 * d], [ra, -0.28 * d], [ra, 0.28 * d], [rf, 0.62 * d]] as [number, number][]) {
          pkt.push(new T.Vector2(mm(rr * Math.cos(φ + dv)), mm(rr * Math.sin(φ + dv))));
        }
      }
      return pkt;
    };
    const tandhjul = (z: number, rBoring: number) => {
      const f = new T.Shape(tandPunkter(z, false));
      if (rBoring > 0) f.holes.push(hul(rBoring));
      return f;
    };

    // Huset med ringhjulet: rør fra adapterpladen til forsiden, fortandet indvendig ud for tandhjulene
    const rør = cirkel(D_HUS / 2);
    rør.holes.push(hul(D_HUS / 2 - 1.6));
    langsX(rør, T_ADAPTER, X_FORSIDE - T_FORSIDE, m.hus);
    const ring = cirkel(D_HUS / 2 - 1.6);
    ring.holes.push(new T.Path([...tandPunkter(Z_RING, true)].reverse()));
    langsX(ring, X_HJUL, X_HJUL + B_HJUL, m.hus);
    // Forsiden med lejesæde og gevindhuller, og centreringsansatsen
    const forside = cirkel(D_HUS / 2);
    forside.holes.push(hul(LEJE.D / 2));
    for (let i = 0; i < HULLER.n; i++) {
      const v = Math.PI / 4 + (i * Math.PI) / 2;
      forside.holes.push(hul(HULLER.d / 2, (HULLER.lk / 2) * Math.cos(v), (HULLER.lk / 2) * Math.sin(v)));
    }
    langsX(forside, X_FORSIDE - T_FORSIDE, X_FORSIDE, m.hus);
    const ansats = cirkel(D_ANSATS / 2);
    ansats.holes.push(hul(D_AKSEL / 2 + 1));
    langsX(ansats, X_FORSIDE, X_FORSIDE + H_ANSATS, m.hus);
    // Lejesædet inde i huset med skulderen bag lejet
    const skulder = cirkel(D_HUS / 2 - 1.6);
    skulder.holes.push(hul(LEJE.D / 2 - 1.5));
    langsX(skulder, LEJE.x - 1.5, LEJE.x, m.hus);
    const sæde = cirkel(D_HUS / 2 - 1.6);
    sæde.holes.push(hul(LEJE.D / 2));
    langsX(sæde, LEJE.x, X_FORSIDE - T_FORSIDE, m.hus);
    // Adapterpladen på motorsiden
    const adapter = cirkel(D_HUS / 2);
    adapter.holes.push(hul(5.5));
    langsX(adapter, 0, T_ADAPTER, m.hus);

    // Motorakslen med solhjulet (drejer)
    const solGruppe = new T.Group();
    gruppe.add(solGruppe);
    langsX(cirkel(D_MOTORAKSEL / 2), -5, X_HJUL + B_HJUL + 0.5, m.staal, solGruppe);
    langsX(tandhjul(Z_SOL, D_MOTORAKSEL / 2), X_HJUL, X_HJUL + B_HJUL, m.roterendeHel, solGruppe);

    // Bæreren med udgangsakslen og planethjulenes tappe (drejer langsomt)
    const bærer = new T.Group();
    gruppe.add(bærer);
    const plade = cirkel(BÆRER.r);
    langsX(plade, BÆRER.x0, BÆRER.x1, m.roterende, bærer);
    const aksel = cirkel(D_AKSEL / 2);
    langsX(aksel, BÆRER.x1, X_FORSIDE + L_AKSEL - FLADE.l, m.roterende, bærer);
    // Akslens yderste stykke med fladen
    const r = D_AKSEL / 2;
    const yf = FLADE.b - r; // fladen ligger i højden FLADE.b − r over aksen
    const a = Math.acos(yf / r);
    const fladeForm = new T.Shape();
    fladeForm.moveTo(mm(r * Math.sin(a)), mm(yf));
    fladeForm.absarc(0, 0, mm(r), Math.PI / 2 - a, Math.PI / 2 + a - 2 * Math.PI, true);
    fladeForm.closePath();
    langsX(fladeForm, X_FORSIDE + L_AKSEL - FLADE.l, X_FORSIDE + L_AKSEL, m.roterende, bærer);
    const planeter: THREE.Object3D[] = [];
    for (let i = 0; i < N_PLANET; i++) {
      const v = Math.PI / 2 + (i * 2 * Math.PI) / N_PLANET;
      const pos = new T.Group();
      pos.position.set(0, mm(A_PLANET * Math.sin(v)), mm(A_PLANET * Math.cos(v)));
      bærer.add(pos);
      const tap = new T.Mesh(new T.CylinderGeometry(mm(R_TAP), mm(R_TAP), mm(BÆRER.x1 - X_HJUL + 0.5), 16), m.staal);
      tap.rotation.z = Math.PI / 2;
      tap.position.x = mm((BÆRER.x1 + X_HJUL - 0.5) / 2);
      pos.add(tap);
      const spin = new T.Group();
      pos.add(spin);
      langsX(tandhjul(Z_PLANET, R_TAP + 0.05), X_HJUL, X_HJUL + B_HJUL, m.roterendeHel, spin);
      planeter.push(spin);
    }
    // Kuglelejet ved udgangen (står fast i huset; ringene er runde, så det ses ikke, at inderringen drejer)
    // Lejet ligger helt bag tandhjulenes midte, så kvartsnittet er her bare forsiden: kilen [π/2, 3π/2] (lokal x → −z)
    const leje = kugleleje(T, m, { d: mm(LEJE.d), D: mm(LEJE.D), B: mm(LEJE.B), zMidt: 0, kile: [Math.PI / 2, (3 * Math.PI) / 2] });
    const lejeGruppe = new T.Group();
    lejeGruppe.rotation.y = Math.PI / 2;
    lejeGruppe.position.x = mm(LEJE.x + LEJE.B / 2);
    lejeGruppe.add(leje.gruppe);
    gruppe.add(lejeGruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x - 18), mm(y), mm(z));
    const vPlanet = (i: number, t: number) => Math.PI / 2 + (i * 2 * Math.PI) / N_PLANET - (1.6 / UDVEKSLING) * t; // rotation om +x drejer (y, z) = (sin v, cos v) mod mindre v
    const ankre = {
        pg_sol: p(X_HJUL + B_HJUL, 0, (MODUL * Z_SOL) / 2 - 1.2),
        pg_planet: p(X_SNIT, A_PLANET + 2.5, 0.3),
        pg_ring: p(X_SNIT, 13.6 * Math.sin(Math.PI / 6), 13.6 * Math.cos(Math.PI / 6)),
        pg_baerer: p(BÆRER.x1 + 3, D_AKSEL / 2 - 1),
        pg_adapter: p(T_ADAPTER / 2, -D_HUS / 4, (D_HUS / 2) * Math.cos(Math.PI / 6)),
        pg_leje: p(LEJE.x + LEJE.B / 2, -(LEJE.D + LEJE.d) / 4),
        pg_udveksling: p(X_FORSIDE + L_AKSEL - 4, D_AKSEL / 2),
        pg_virkningsgrad: p(X_FORSIDE, D_HUS / 2 - 3, -6),
    };
    return {
      gruppe,
      ankre,
      kamera: { position: [4.6, 3.6, 9.6], mål: [0.2, 0, -0.2] },
      // Solhjulet drejer med motoren; bæreren og udgangsakslen drejer udvekslingen gange langsommere, og planethjulene
      // drejer om deres tappe, mens de ruller rundt i ringhjulet
      opdater(t) {
        const ωs = 1.6;
        const ωc = ωs / UDVEKSLING;
        solGruppe.rotation.x = ωs * t;
        bærer.rotation.x = ωc * t;
        for (const pl of planeter) pl.rotation.x = (-(ωs - ωc) * Z_SOL) / Z_PLANET * t;
        // Planethjulets label følger det hjul, der lige nu ligger i den åbne forside (z > 0)
        let bedst = 0;
        for (let i = 1; i < N_PLANET; i++) if (Math.cos(vPlanet(i, t)) > Math.cos(vPlanet(bedst, t))) bedst = i;
        const v = vPlanet(bedst, t);
        const r = A_PLANET + 2.5;
        ankre.pg_planet.copy(p(X_SNIT, r * Math.sin(v), Math.max(0.3, r * Math.cos(v))));
      },
      enhedPrMm: mm(1),
    };
  },
};

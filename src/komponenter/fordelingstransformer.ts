// Fordelingstransformer 10/0,4 kV, 400 kVA, hermetisk med korrugeret tank, skitseret med ydermål fra et teknisk datablad i
// et offentligt udbud (Moldova, udbud 24/1978): ydermål, hjulafstand, viklingsmateriale, koblingsgruppe, tab,
// kortslutningsspænding, gennemføringer og tilbehør. Databladet giver ikke kernens og viklingernes mål; de er regnet med
// de almindelige konstruktionsformler for en fordelingstransformer (spænding pr. vinding, fluxtæthed, strømtæthed) og
// passet ind i tanken. Det antagne står i kilde.antaget.
// Tankens længde er langs x, højden langs y; forsiden af tanken (z > 0) er skåret væk, men låget og det, der sidder på
// det, er hele. y = 0 er gulvet.
import type * as THREE from 'three';
import { drej, elstrøm, feltlinjer, materialer, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (udbud 24/1978)
const L = 1585; // længde
const B = 1030; // bredde
const H = 1520; // højde
const HJUL = 670; // hjulafstand (sporvidde)
// 400 kVA, 10/0,4 kV, Yyn0, aluminium/aluminium, P0 = 800 W, Pk = 6750 W, uk = 4,5 %, olie 290 kg, aktiv del 870 kg,
// i alt 1410 kg; DIN-porcelænsgennemføringer på låget; omskifter (fem trin), olieniveauviser og overtryksventil.

// Antaget: regnet med konstruktionsformlerne (e = 0,45·√S ≈ 9 V pr. vinding; B ≈ 1,65 T; aluminium ≈ 1,5 A/mm²)
const D_KERNE = 190; // kernens omskrevne diameter (trinvis kerne)
const C_BEN = 418; // afstanden mellem benene
const H_VINDUE = 450; // vinduets højde
const H_AAG = 190; // ågets højde
const Y_KERNE = 230; // kernens underkant over gulvet
const V_HOJDE = 400; // viklingernes højde
const LV = { r0: 103, r1: 137, kanal: [118, 123] as [number, number] }; // lavspændingsviklingen (folie)
const BARRIERE = { r0: 140, r1: 143 };
const HV = { r0: 149, r1: 199, kanal: [170, 176] as [number, number], lag: 8 }; // højspændingsviklingen (lag)
// Tanken
const T_IND = { x: 645, z: 235 }; // halv indvendig længde og bredde
const Y_TANK = [160, 1180] as const; // bund og låg
const RIBBE = { deling: 46, tyk: 12, kant: 40 };

export const fordelingstransformer: Komponent = {
  id: 'fordelingstransformer',
  titel: 'Fordelingstransformer',
  beskrivelse: 'Oliefyldt fordelingstransformer, der transformerer fra højspænding til lavspænding i en netstation, skåret op. Kernen af elektroblik bærer en lavspændings- og en højspændingsvikling på hvert af de tre ben. Den hermetiske tank har korrugerede vægge, der giver plads, når olien udvider sig, og afgiver varmen til luften.',
  fag: 'Elektriske maskiner',
  kilde: {
    titel: 'Transformer Technical Data Sheet, 400 kVA 10/0,4 kV, Yyn0',
    udgiver: 'Producentens datablad i et offentligt udbud (Moldova, MTender)',
    udgave: 'Udbud 24/1978, rev. 0, 2024',
    url: 'https://storage.mtender.gov.md/get/2607ced8-7f71-494a-b3db-e2e566a21f7d-1716792506067',
    model: 'Hermetisk fordelingstransformer med korrugeret tank, 400 kVA, 10/0,4 kV',
    maal: [
      'Længde, bredde, højde og hjulafstand (databladets ydermål)',
      'Mærkeeffekt, spændinger, koblingsgruppe, viklingsmateriale, tab og kortslutningsspænding',
      'Gennemføringer af porcelæn efter DIN på låget og tilbehøret: omskifter med fem trin, olieniveauviser og overtryksventil',
    ],
    antaget: [
      'Kernens diameter, vinduets og ågenes højde, benafstanden og viklingernes radier og højde er regnet med de almindelige konstruktionsformler og passet ind i tanken',
      'Lavspændingsviklingen som folievikling og højspændingsviklingen i lag med en kølekanal i hver',
      'Tankens indvendige mål, ribbernes deling og dybde (ribberne er foldede plader med olie imellem, her tegnet massive), lågets tilbehørs plads, bundrammen, og at hjulafstanden er på tværs af tanken',
      'Kernens plader af kornorienteret elektroblik og spænderammen af stålprofiler',
      'Afledningerne fra viklingerne til gennemføringerne og omskifterens plads',
      'Strømmen i afspilningen er vist som halve vindinger uden på viklingerne, lavspændingsstrømmen kun i den skårne midterste vikling; fluxen er vist foran kernen i de to vinduer',
    ],
    stykliste: 'Databladets opbygning og tilbehør: tank med korrugerede vægge, låg, gennemføringer, omskifter, olieniveauviser, overtryksventil og hjul, og den aktive del med kerne og viklinger',
    bilag: [
      {
        titel: 'Technical specifications, oil-immersed distribution transformers',
        udgiver: 'Ellevio (svensk netselskab)',
        udgave: '3.0, 2022-03-14',
        url: 'https://ellevio.se/globalassets/content/materialspecifikationer/transformatorer/technical-specifications-oil-immersed-distribution-transformers.pdf',
        brugtTil: 'De nordiske krav til en hermetisk netstationstransformer: standarder, omskifter med fem trin over låget, gennemføringer, termometerlomme og største mål for størrelserne omkring',
      },
    ],
  },
  dele: [
    { navn: 'Kerne', label: 'ft_kerne' },
    { navn: 'Lavspændingsvikling', label: 'ft_lsv' },
    { navn: 'Højspændingsvikling', label: 'ft_hsv' },
    { navn: 'Barriere af presspan', label: 'ft_barriere' },
    { navn: 'Kernens spænderamme', label: 'ft_spaend' },
    { navn: 'Afledninger', label: 'ft_afled' },
    { navn: 'Tank med korrugerede vægge', label: 'ft_tank' },
    { navn: 'Låg', label: 'ft_laag' },
    { navn: 'Højspændingsgennemføringer', label: 'ft_hsg' },
    { navn: 'Lavspændingsgennemføringer', label: 'ft_lsg' },
    { navn: 'Omskifter', label: 'ft_omskifter' },
    { navn: 'Olieniveauviser', label: 'ft_niveau' },
    { navn: 'Overtryksventil', label: 'ft_overtryk' },
    { navn: 'Hjul og bundramme', label: 'ft_hjul' },
  ],
  labels: [
    { id: 'ft_kerne', lag: 'dele', gruppe: 'Aktiv del', navn: 'Kerne', def: 'Tre ben og to åg af tynde, isolerede plader af kornorienteret elektroblik. Pladerne er lagt i trin, så benet bliver næsten rundt og fylder viklingen godt. Tynde plader holder hvirvelstrømmene små.' },
    { id: 'ft_lsv', lag: 'dele', gruppe: 'Aktiv del', navn: 'LS-vikling', def: 'Lavspændingsviklingen sidder inderst nær kernen. Den er viklet af aluminiumsfolie i hele viklingens højde, fordi den skal føre en stor strøm med få vindinger.' },
    { id: 'ft_hsv', lag: 'dele', gruppe: 'Aktiv del', navn: 'HS-vikling', def: 'Højspændingsviklingen sidder uden om lavspændingsviklingen og har mange vindinger af aluminiumstråd i lag. En kølekanal mellem lagene lader olien strømme op og tage varmen med.' },
    { id: 'ft_barriere', lag: 'dele', gruppe: 'Aktiv del', navn: 'Barriere', def: 'En cylinder af presspan mellem de to viklinger isolerer højspændingen fra lavspændingen. Olien i spalten er en del af isolationen.' },
    { id: 'ft_spaend', lag: 'dele', gruppe: 'Aktiv del', navn: 'Spænderamme', def: 'Stålprofiler om ågene holder kernens plader og viklingerne sammen, så de ikke rykker sig ved en kortslutning.' },
    { id: 'ft_afled', lag: 'dele', gruppe: 'Aktiv del', navn: 'Afledninger', def: 'Skinner og isolerede ledninger fører viklingernes ender op til gennemføringerne og omskifteren.' },
    { id: 'ft_tank', lag: 'dele', gruppe: 'Tank og tilbehør', navn: 'Tank', def: 'Tanken er helt fyldt med olie og lukket tæt (hermetisk). De korrugerede vægge giver efter, når olien udvider sig ved opvarmning, og de store flader afgiver varmen til luften. Der er ingen ekspansionsbeholder, så olien kommer ikke i kontakt med luft og fugt.' },
    { id: 'ft_laag', lag: 'dele', gruppe: 'Tank og tilbehør', navn: 'Låg', def: 'Låget bærer gennemføringerne og tilbehøret og lukker tanken tæt.' },
    { id: 'ft_hsg', lag: 'dele', gruppe: 'Tank og tilbehør', navn: 'HS-gennemføringer', def: 'Tre porcelænsgennemføringer fører højspændingen ind gennem låget. Revner eller snavs på porcelænet kan give overslag.' },
    { id: 'ft_lsg', lag: 'dele', gruppe: 'Tank og tilbehør', navn: 'LS-gennemføringer', def: 'Fire gennemføringer til lavspændingssiden: de tre faser og nullen. Lederne i dem er tykkere, fordi strømmen er langt større, og porcelænet er kortere, fordi spændingen er lav.' },
    { id: 'ft_omskifter', lag: 'dele', gruppe: 'Tank og tilbehør', navn: 'Omskifter', def: 'Med håndtaget på låget vælges et af fem udtag på højspændingsviklingen, så lavspændingen passer til nettet. Det må kun gøres, når transformeren er spændingsløs.' },
    { id: 'ft_niveau', lag: 'dele', gruppe: 'Tank og tilbehør', navn: 'Olieniveauviser', def: 'Viser, at tanken er fuld. Et fald i niveauet betyder, at olien siver ud et sted.' },
    { id: 'ft_overtryk', lag: 'dele', gruppe: 'Tank og tilbehør', navn: 'Overtryksventil', def: 'Åbner, hvis trykket i tanken stiger hurtigt ved en fejl inde i transformeren, så tanken ikke sprænges.' },
    { id: 'ft_hjul', lag: 'dele', gruppe: 'Tank og tilbehør', navn: 'Hjul', def: 'Transformeren står på hjul på en bundramme, så den kan køres på plads i netstationen.' },
    { id: 'ft_i1', lag: 'strom', navn: 'Primærstrøm', symbol: 'I_1', enhed: 'A', def: 'Strømmen i højspændingsviklingen. Den er lille, fordi spændingen er høj; de tre faser er forskudt en tredjedel periode.' },
    { id: 'ft_i2', lag: 'strom', navn: 'Sekundærstrøm', symbol: 'I_2', enhed: 'A', def: 'Strømmen i lavspændingsviklingen er lige så mange gange større, som spændingen er mindre. Den går modsat primærstrømmen.' },
    { id: 'ft_flux', lag: 'strom', navn: 'Magnetisk flux', symbol: 'Φ', enhed: 'Wb', def: 'Vekselfluxen går rundt i kernen gennem benene og ågene. Den samme flux går gennem begge viklinger på et ben, og spændingen i hver vikling er derfor proportional med dens antal vindinger.' },
    { id: 'ft_p0', lag: 'effekt', navn: 'Tomgangstab', symbol: 'P_0', enhed: 'W', def: 'Tab i kernen fra hysterese og hvirvelstrømme. Det er der hele tiden, når transformeren er tilsluttet, også uden last.' },
    { id: 'ft_pk', lag: 'effekt', navn: 'Belastningstab', symbol: 'P_k', enhed: 'W', def: 'Tab i viklingernes modstand. Det vokser med strømmen i anden potens og er størst ved fuld last.' },
    { id: 'ft_uk', lag: 'effekt', navn: 'Kortslutningsspænding', symbol: 'u_k', enhed: '%', def: 'Den spænding, der skal til for at drive mærkestrømmen gennem en kortsluttet transformer, i procent af mærkespændingen. Den bestemmer kortslutningsstrømmen og spændingsfaldet ved last.' },
    { id: 'ft_koel', lag: 'effekt', navn: 'Naturlig køling', def: 'Olien varmes i viklingerne, stiger op og afkøles i ribberne, hvorefter den synker ned igen. Luften uden om tager varmen ved naturlig konvektion.' },
  ],
  byg(T): Model {
    const m = materialer(T);
    const planZ = new T.Plane(new T.Vector3(0, 0, -1), 0);
    const mz = materialer(T, { z: [planZ] });
    const mm = (x: number) => x / 400; // 1 enhed = 400 mm
    const gruppe = new T.Group();
    gruppe.position.y = -mm(H / 2);
    const SNIT: Kile = [Math.PI, 2 * Math.PI]; // fjerner verdens z > 0 for dele, der er drejet om y
    const omY = (pkt: [number, number][], mat: THREE.Material, x: number, kile: Kile | null = SNIT, z = 0) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2; // drejeaksen z → y, lokal y → verdens −z
      g.position.set(mm(x), 0, mm(z));
      g.add(drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: kile ?? undefined, segmenter: 72 }));
      gruppe.add(g);
      return g;
    };
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(Math.abs(x1 - x0)), mm(Math.abs(y1 - y0)), mm(Math.abs(z1 - z0))), mat);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      gruppe.add(me);
      return me;
    };

    // ---- Tanken: bund, vægge og ribber (skåret), låget helt ----
    const [yb, yl] = Y_TANK;
    const tank = mz.husSnitZ;
    kasse(-T_IND.x - 6, T_IND.x + 6, yb - 8, yb, -T_IND.z - 6, T_IND.z + 6, tank); // bund
    for (const s of [-1, 1]) kasse(s * T_IND.x, s * (T_IND.x + 6), yb, yl, -T_IND.z, T_IND.z, tank); // endevægge
    for (const s of [-1, 1]) kasse(-T_IND.x, T_IND.x, yb, yl, s * T_IND.z, s * (T_IND.z + 6), tank); // sidevægge
    // Ribberne: dobbelte plader med olie imellem, på langsiderne og enderne
    const ribY0 = yb + RIBBE.kant;
    const ribY1 = yl - RIBBE.kant;
    const dybL = (B / 2 - T_IND.z);
    const dybE = (L / 2 - T_IND.x);
    for (let x = -T_IND.x + 23; x <= T_IND.x - 23; x += RIBBE.deling) {
      for (const s of [-1, 1]) kasse(x - RIBBE.tyk / 2, x + RIBBE.tyk / 2, ribY0, ribY1, s > 0 ? T_IND.z : -T_IND.z - dybL, s > 0 ? T_IND.z + dybL : -T_IND.z, tank);
    }
    for (let z = -T_IND.z + 23; z <= T_IND.z - 23; z += RIBBE.deling) {
      for (const s of [-1, 1]) kasse(s > 0 ? T_IND.x : -T_IND.x - dybE, s > 0 ? T_IND.x + dybE : -T_IND.x, ribY0, ribY1, z - RIBBE.tyk / 2, z + RIBBE.tyk / 2, tank);
    }
    // Låget (helt) med løfteøjer
    kasse(-T_IND.x - 20, T_IND.x + 20, yl, yl + 12, -T_IND.z - 20, T_IND.z + 20, m.hus);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const øje = new T.Mesh(new T.TorusGeometry(mm(22), mm(7), 8, 20, Math.PI), m.staal);
      øje.position.set(mm(sx * (T_IND.x - 10)), mm(yl + 12), mm(sz * (T_IND.z - 10)));
      gruppe.add(øje);
    }
    // Bundramme med hjul (sporvidde efter databladet)
    for (const sx of [-1, 1]) {
      kasse(sx * 520 - 40, sx * 520 + 40, yb - 70, yb - 8, -HJUL / 2 - 60, HJUL / 2 + 60, m.fod);
      for (const sz of [-1, 1]) {
        const hjul = new T.Mesh(new T.CylinderGeometry(mm(62), mm(62), mm(40), 32), m.staal);
        hjul.rotation.x = Math.PI / 2;
        hjul.position.set(mm(sx * 520), mm(62), mm((sz * HJUL) / 2));
        gruppe.add(hjul);
        kasse(sx * 520 - 30, sx * 520 + 30, 62, yb - 70, (sz * HJUL) / 2 - 30, (sz * HJUL) / 2 + 30, m.fod); // hjulgaflen
      }
    }

    // ---- Den aktive del: kerne, viklinger, barriere, spænderamme ----
    const yV0 = Y_KERNE + H_AAG; // vinduets bund
    const yV1 = yV0 + H_VINDUE;
    const yTop = yV1 + H_AAG;
    // Kernen: trinvis tværsnit (pladestabler af aftagende bredde), hel som på en snittegning
    const trin: [number, number][] = []; // [halv bredde, halv tykkelse] for trinene
    const R = D_KERNE / 2;
    const N_TRIN = 6;
    for (let i = 0; i < N_TRIN; i++) {
      const v = ((i + 0.5) / N_TRIN) * (Math.PI / 2) * 0.9;
      trin.push([R * Math.cos(v), R * Math.sin(v)]);
    }
    const stabel = (cx: number, cy: number, langs: 'x' | 'y', l: number) => {
      for (const [a, b] of trin) {
        // benene: bredde langs x og tykkelse langs z; ågene: bredde langs y og tykkelse langs z
        if (langs === 'y') kasse(cx - a, cx + a, cy - l / 2, cy + l / 2, -b, b, m.jern);
        else kasse(cx - l / 2, cx + l / 2, cy - a, cy + a, -b, b, m.jern);
      }
    };
    for (const k of [-1, 0, 1]) stabel(k * C_BEN, (yV0 + yV1) / 2, 'y', H_VINDUE);
    for (const yc of [Y_KERNE + H_AAG / 2, yV1 + H_AAG / 2]) stabel(0, yc, 'x', 2 * C_BEN + D_KERNE);
    // Viklingerne om hvert ben (skåret): LS-folie med kølekanal, barriere, HS-lag med kølekanal
    const yv0 = (yV0 + yV1) / 2 - V_HOJDE / 2;
    const yv1 = yv0 + V_HOJDE;
    const ring = (r0: number, r1: number, mat: THREE.Material, x: number, y0 = yv0, y1 = yv1, kile: Kile | null = SNIT) => omY([[r0, y0], [r1, y0], [r1, y1], [r0, y1]], mat, x, kile);
    const hsLag = (HV.r1 - HV.r0 - (HV.kanal[1] - HV.kanal[0])) / HV.lag;
    // De to yderste viklinger er hele: højspændingsviklingen med et lag presspan udenpå og endeisolation
    for (const k of [-1, 1]) {
      const x = k * C_BEN;
      ring(LV.r0, LV.r1, m.alu, x, yv0, yv1, null);
      ring(HV.r0, HV.r1 - 4, m.alu, x, yv0, yv1, null);
      ring(HV.r1 - 4, HV.r1, m.plast, x, yv0, yv1, null);
      ring(LV.r0 - 4, HV.r1 + 4, m.plast, x, yv0 - 22, yv0, null);
      ring(LV.r0 - 4, HV.r1 + 4, m.plast, x, yv1, yv1 + 22, null);
    }
    // Den midterste er skåret, så lagene, kølekanalerne og benet indeni ses
    for (const k of [0]) {
      const x = k * C_BEN;
      ring(LV.r0, LV.kanal[0], mz.alu, x);
      ring(LV.kanal[1], LV.r1, mz.alu, x);
      ring(BARRIERE.r0, BARRIERE.r1, mz.plast, x, yv0 - 15, yv1 + 15);
      let r = HV.r0;
      for (let i = 0; i < HV.lag; i++) {
        if (r >= HV.kanal[0] - 0.1 && r < HV.kanal[1]) r = HV.kanal[1];
        ring(r, r + hsLag - 0.6, mz.alu, x);
        r += hsLag;
      }
      // Endeisolation af presspan over og under viklingerne
      ring(LV.r0 - 4, HV.r1 + 4, mz.plast, x, yv0 - 22, yv0);
      ring(LV.r0 - 4, HV.r1 + 4, mz.plast, x, yv1, yv1 + 22);
    }
    // Spænderammen: profiler langs ågene for og bag (de forreste er skåret væk) og bolte imellem
    for (const yc of [Y_KERNE + H_AAG / 2, yV1 + H_AAG / 2]) {
      kasse(-C_BEN - R - 20, C_BEN + R + 20, yc - H_AAG / 2, yc + H_AAG / 2, -R - 22, -R - 8, m.staal);
    }
    for (const x of [-C_BEN - R - 10, C_BEN + R + 10]) kasse(x - 8, x + 8, Y_KERNE - 10, yTop + 10, -R - 22, 0, m.staal); // stænger op langs enderne
    kasse(-C_BEN - R - 20, C_BEN + R + 20, Y_KERNE - 20, Y_KERNE, -R - 22, 0, m.staal); // bundprofil, som kernen står på
    for (const x of [-C_BEN - 120, C_BEN + 120]) kasse(x - 30, x + 30, yb, Y_KERNE - 20, -R - 22, -R + 20, m.staal); // fødder mod tankbunden

    // ---- Gennemføringer, omskifter og tilbehør på låget ----
    const porcelæn = m.keramik.clone() as THREE.MeshStandardMaterial;
    porcelæn.clippingPlanes = [];
    porcelæn.color.setHex(0x9a5a3a); // brunglaseret porcelæn
    const gennemføring = (x: number, z: number, h: number, rSkaerm: number, skaerme: number, rKerne: number) => {
      const p: [number, number][] = [[0, 0], [rKerne + 14, 0], [rKerne + 14, 18]];
      const dh = (h - 40) / skaerme;
      for (let i = 0; i < skaerme; i++) {
        const y0 = 18 + i * dh;
        p.push([rKerne + 4, y0], [rSkaerm, y0 + dh * 0.25], [rSkaerm, y0 + dh * 0.45], [rKerne + 4, y0 + dh * 0.9]);
      }
      p.push([rKerne + 4, h - 22], [rKerne + 8, h - 22], [rKerne + 8, h - 10], [0, h - 10]);
      const g = omY(p.map(([r, y]) => [r, y + yl + 12] as [number, number]), porcelæn, x, null, z);
      omY([[0, yl + 12 + h - 10], [rKerne * 0.45, yl + 12 + h - 10], [rKerne * 0.45, yl + 12 + h + 30], [0, yl + 12 + h + 30]], m.bronze, x, null, z); // tilslutningsbolten
      return g;
    };
    // Begge rækker gennemføringer sidder i den bageste halvdel af låget, så afledningerne ses i snittet
    const HS_X = [-220, 0, 220];
    const HS_Z = -205;
    const LS_X = [-330, -110, 110, 330];
    const LS_Z = -150;
    for (const x of HS_X) gennemføring(x, HS_Z, 280, 62, 5, 16);
    for (const x of LS_X) gennemføring(x, LS_Z, 150, 46, 2, 22);
    // Omskifterens håndtag på låget og dens aksel ned til omskifteren ved HS-viklingerne
    const OM = { x: 520, z: -190 };
    omY([[0, yl + 12], [45, yl + 12], [45, yl + 40], [0, yl + 40]], m.staal, OM.x, null, OM.z);
    kasse(OM.x - 50, OM.x + 50, yl + 40, yl + 52, OM.z - 8, OM.z + 8, m.ramme);
    omY([[0, yv1 + 100], [12, yv1 + 100], [12, yl], [0, yl]], m.plast, OM.x, null, OM.z);
    omY([[0, yv1 + 30], [40, yv1 + 30], [40, yv1 + 100], [0, yv1 + 100]], m.plast, OM.x, null, OM.z); // selve omskifteren, over viklingerne
    // Olieniveauviser og overtryksventil
    omY([[0, yl + 12], [40, yl + 12], [40, yl + 70], [32, yl + 80], [0, yl + 80]], m.staal, 360, null, 150);
    omY([[0, yl + 82], [28, yl + 82], [28, yl + 86], [0, yl + 86]], m.skive, 360, null, 150); // visertavlen
    omY([[0, yl + 12], [35, yl + 12], [35, yl + 50], [50, yl + 60], [50, yl + 75], [0, yl + 75]], m.viser, -540, null, 0);

    // ---- Afledninger: LS-skinner og HS-ledninger op til gennemføringerne ----
    // LS-skinnerne: faseenden op fra spalten mellem viklingerne til gennemføringen; stjerneenden ned til en skinne under
    // viklingerne (nulpunktet), som i sit eget plan bagved går op til nulgennemføringen
    const skinne = (x0: number, x1: number, y0: number, y1: number, z: number) => kasse(Math.min(x0, x1) - 6, Math.max(x0, x1) + 6, Math.min(y0, y1), Math.max(y0, y1), z - 6, z + 6, m.alu);
    const ZF = -138; // faseskinnernes plan
    const ZN = -162; // nulskinnernes plan
    for (let k = 0; k < 3; k++) {
      const x = (k - 1) * C_BEN;
      const xb = LS_X[k];
      skinne(x, x, yv1 + 22, yl - 40, ZF); // op fra viklingen
      skinne(x, xb, yl - 46, yl - 34, ZF); // vandret hen til gennemføringen
      skinne(xb, xb, yl - 40, yl, ZF);
      skinne(x + 40, x + 40, yv0 - 22, yv0 - 60, ZN); // stjerneenden ned
    }
    skinne(-C_BEN + 40, 620, yv0 - 66, yv0 - 54, ZN); // nulpunktet (stjernepunktet)
    skinne(620, 620, yv0 - 60, yl - 80, ZN);
    skinne(620, LS_X[3], yl - 86, yl - 74, ZN);
    skinne(LS_X[3], LS_X[3], yl - 80, yl, ZN);
    const ledning = (pkt: [number, number, number][]) => {
      const kurve = new T.CatmullRomCurve3(pkt.map(([x, y, z]) => new T.Vector3(mm(x), mm(y), mm(z))));
      const me = new T.Mesh(new T.TubeGeometry(kurve, 32, mm(9), 10, false), m.plast);
      gruppe.add(me);
    };
    for (let k = 0; k < 3; k++) {
      const x = (k - 1) * C_BEN;
      ledning([[x - 60, yv1 + 22, -180], [x - 60, yv1 + 120, -185], [HS_X[k], yl - 80, HS_Z], [HS_X[k], yl + 10, HS_Z]]);
      ledning([[x + 60, yv0 + 200, -192], [x + 110, yv1 + 10, -195], [OM.x - 40, yv1 + 60, -190]]); // udtag til omskifteren
    }

    // ---- Strøm og felt (laget strom) ----
    // Strømmen som halve vindinger på forsiden af viklingerne; de tre faser er forskudt en tredjedel periode
    const halv = (x: number, r: number, y: number) => {
      const pkt: [number, number, number][] = [];
      for (let i = 0; i <= 16; i++) {
        const v = (i / 16) * Math.PI; // halve vindinger på forsiden, hvor viklingen er skåret væk, så de kan ses
        pkt.push([mm(x + r * Math.cos(v)), mm(y), mm(r * Math.sin(v))]);
      }
      return pkt;
    };
    const rHS = HV.r1 + 8; // lige uden på viklingen, så strømmen ses
    const rLS = (LV.r0 + LV.r1) / 2;
    const hs = [-1, 0, 1].map((k) => elstrøm(T, [0, 1, 2, 3, 4].map((i) => halv(k * C_BEN, rHS, yv0 + 50 + i * 75)), { radius: mm(4), fart: 0.25, afstand: mm(40) }));
    // LS-strømmen ses kun i den skårne midterste vikling; de to andre faser er skjult inde i deres viklinger
    const ls = [0].map((k) => elstrøm(T, [0, 1, 2].map((i) => halv(k * C_BEN, rLS, yv0 + 90 + i * 110)), { radius: mm(5), fart: 0.25, afstand: mm(40) }));
    // Fluxen rundt i kernens to vinduer, lige foran kernen
    const ramme = (x0: number, x1: number): [number, number, number][] => {
      const yA = Y_KERNE + H_AAG / 2;
      const yB = yV1 + H_AAG / 2;
      const z = mm(HV.r1 + 30); // foran viklingerne, så løkkerne ses
      return [[mm(x0), mm(yA), z], [mm(x0), mm(yB), z], [mm(x1), mm(yB), z], [mm(x1), mm(yA), z]];
    };
    const felt = feltlinjer(T, [ramme(-C_BEN, 0), ramme(0, C_BEN)], { radius: mm(5), afstand: mm(80) });
    const stromLag = new T.Group();
    for (const e of [...hs, ...ls]) stromLag.add(e.gruppe);
    gruppe.add(stromLag, felt.gruppe);

    const v = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z)).add(gruppe.position);
    return {
      gruppe,
      ankre: {
        ft_tank: v(-T_IND.x - 3, 700, 0),
        ft_laag: v(-300, yl + 6, T_IND.z + 20),
        ft_hsg: v(-220, yl + 200, HS_Z),
        ft_lsg: v(-330, yl + 110, LS_Z),
        ft_omskifter: v(OM.x, yl + 52, OM.z),
        ft_niveau: v(360, yl + 70, 150 + 40),
        ft_overtryk: v(-540, yl + 70, 0),
        ft_hjul: v(-520, 62, HJUL / 2 + 20),
        ft_kerne: v(-C_BEN / 2, yV1 + H_AAG / 2, R * 0.96),
        ft_lsv: v(-(LV.r0 + LV.r1) / 2, (yv0 + yv1) / 2 - 80, 0),
        ft_hsv: v(-C_BEN, (yv0 + yv1) / 2 + 60, HV.r1),
        ft_barriere: v(-(BARRIERE.r0 + BARRIERE.r1) / 2, yv1 + 8, 0),
        ft_spaend: v(C_BEN + R + 10, yTop - 40, 0),
        ft_afled: v(0, yl - 80, HS_Z + 9),
        ft_i1: v(C_BEN, yv0 + 125, rHS),
        ft_i2: v(0, yv0 + 200, rLS),
        ft_flux: v(-C_BEN / 2, yV1 + H_AAG / 2, HV.r1 + 30),
        ft_p0: v(C_BEN / 2, Y_KERNE + H_AAG / 2, R * 0.96),
        ft_pk: v(C_BEN, (yv0 + yv1) / 2 + 80, HV.r1),
        ft_uk: v(-C_BEN + HV.r1 * 0.7, yv1 - 40, HV.r1 * 0.7),
        ft_koel: v(T_IND.x + dybE - 1, 600, -120),
      },
      lagObjekter: { strom: [stromLag, felt.gruppe] },
      kamera: { position: [2.5, 1.6, 7.0], mål: [0, -0.2, -0.3] },
      opdater(t) {
        const w = 1.2 * t;
        for (let k = 0; k < 3; k++) {
          const i = Math.sin(w - (k * 2 * Math.PI) / 3);
          hs[k].opdater(t, i);
          if (k === 1) ls[0].opdater(t, -i); // sekundærstrømmen i den midterste fase, modsat
        }
        felt.opdater(t, Math.cos(w));
      },
      enhedPrMm: mm(1),
    };
  },
};

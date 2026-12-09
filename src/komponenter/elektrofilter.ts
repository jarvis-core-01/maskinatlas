// Elektrofilter (elektrostatisk partikelfilter) Schiedel ePURO på toppen af en muret skorsten, tegnet efter Schiedel's
// vejledning (februar 2023): faktabladet (T-stykkets diametre og godstykkelse, elektrodens største spænding,
// effektforbrug, største røggastemperatur, kedeleffekt), leverancen (forlængerrørets længde) og tegningerne
// (oversigten og detaljetegningen med elektronikboks, fjedre, justermøtrikker, isolator, sekskantet elektrodeholder,
// fleksibel elektrode, temperaturføler, forlængerrør, T-stykke, konsol og hætte) samt princippet.
// Forlængerrørets diameter og isolatorens, kassens og konsollens størrelse er målt i forhold til T-stykket på
// detaljetegningen; det står i kilde.antaget.
// y er op med skorstenens top ved y = 0, skorstenens akse ved x = z = 0; forlængerrøret går mod −x. Skorstenen,
// T-stykket og rørene er skåret op, hvor z > 0, så man ser elektroden midt i kanalen.
import type * as THREE from 'three';
import { drej, fjeder, sekskant, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra vejledningen. Mål i mm.
const D_T = 150; // T-stykkets diameter (et af målene i faktabladet)
const GODS = 1;
const L_FORL = 500; // forlængerrøret
const D_F = 130; // sidegrenen og forlængerrøret (rengøringsafsnittet)
// Antaget (målt i forhold til T-stykket på tegningen)
const R_T = D_T / 2;
const R_F = D_F / 2;
const Y_GREN = 200; // sidegrenens akse
const H_T = 400; // T-stykkets højde over skorstenen
const X_ENDE = -150 - L_FORL; // forlængerrørets ende med dækpladen
const X_STANG = X_ENDE - 30; // den lodrette del af elektrodeholderen
const BOKS = { x0: X_STANG - 40, x1: X_STANG + 40, y0: -260, y1: 40 };
const Y_ISO0 = 60;
const Y_ISO1 = 150;
const Y_ELEK1 = -430; // elektrodens nederste ende
const MUR = { b: 250, y0: -450 };

export const elektrofilter: Komponent = {
  id: 'elektrofilter',
  titel: 'Elektrofilter',
  beskrivelse: 'Elektrofilter på toppen af en skorsten, skåret op. En tynd elektrode hænger midt i kanalen og får høj spænding. Den sender elektroner ud i røggassen, støvet bliver ladet og trækkes ud mod skorstenens væg, hvor det sætter sig. Store elektrofiltre på kraftværker virker efter samme princip.',
  fag: 'Miljøteknik og renseanlæg',
  kilde: {
    titel: 'ePURO Electrostatic Particle Filter for Residential Appliances, Installation, Operation, Maintenance and Servicing Manual',
    udgiver: 'Schiedel',
    udgave: 'February 2023, UK',
    url: 'https://schiedel.com/downloads/en-GB/Installation%20&%20assembly%20instructions/ePURO-installation-and-operating-instructions-UK.pdf',
    model: 'ePURO (fremstillet af OekoSolve) på muret skorsten med T-stykke 150',
    maal: [
      'T-stykkets diameter og godstykkelse, forlængerrørets længde og sidegrenens diameter (faktabladet, leverancen og rengøringsafsnittet)',
      'Elektrodens største spænding og spændingen ved denne kanaldiameter, effektforbruget, den største røggastemperatur, kedeleffekten og tryktabet (faktabladet og indstillingen af spændingen)',
      'Delene: elektronikboks med fjedre, justermøtrikker og isolator, konsol, fleksibel elektrode med sekskantet holder, temperaturføler, T-stykke, forlængerrør, monteringsbeslag og terminal (leverancen, oversigten og detaljetegningen); følerens spids stikker lidt ind i sidegrenen (monteringsvejledningen)',
      'Virkemåden, og at elektroden skal hænge midt i kanalen hele vejen ned (princippet og monteringsvejledningen)',
    ],
    antaget: [
      'Isolatorens, kassens og konsollens størrelse og T-stykkets højde er målt i forhold til T-stykket på detaljetegningen; murstokken er antaget',
      'Dækpladen for enden af forlængerrøret og terminalens form er antaget',
      'Elektrodens længde og de små spidser, der viser, hvor elektronerne sendes ud, er antaget',
      'Skorstenen er vist som en muret stamme med rund kanal; dækslet over kassen er ikke tegnet',
      'Støvet er vist som prikker, der stiger op og trækkes ud mod væggen, og feltet som streger fra elektroden til væggen',
    ],
    stykliste: 'Leverancen, oversigten og detaljetegningen i vejledningen',
  },
  dele: [
    { navn: 'Fleksibel elektrode', label: 'ef_elektrode' },
    { navn: 'Sekskantet elektrodeholder', label: 'ef_holder' },
    { navn: 'Isolator med fjedre og justermøtrikker', label: 'ef_isolator' },
    { navn: 'Elektronikboks med højspændingsmodul', label: 'ef_boks' },
    { navn: 'Temperaturføler', label: 'ef_foeler' },
    { navn: 'T-stykke', label: 'ef_tstykke' },
    { navn: 'Forlængerrør med dækplade', label: 'ef_forl' },
    { navn: 'Konsol med beslag', label: 'ef_konsol' },
    { navn: 'Skorsten med ankerplade', label: 'ef_skorsten' },
    { navn: 'Terminal', label: 'ef_haette' },
  ],
  labels: [
    { id: 'ef_elektrode', lag: 'dele', gruppe: 'Filter', navn: 'Elektrode', def: 'Den fleksible elektrode hænger midt i kanalen og får høj spænding. Den skal hænge helt i midten hele vejen ned, ellers virker filteret ikke ordentligt.' },
    { id: 'ef_holder', lag: 'dele', gruppe: 'Filter', navn: 'Elektrodeholder', def: 'Den sekskantede stang fører spændingen fra isolatoren gennem forlængerrøret ind til elektroden og holder den i midten.' },
    { id: 'ef_isolator', lag: 'dele', gruppe: 'Filter', navn: 'Isolator', def: 'Isolatoren bærer elektrodeholderen og isolerer den høje spænding fra kassen. Med justermøtrikkerne på fjedrene rettes holderen op, så elektroden hænger i midten. Den rengøres sammen med forlængerrøret med nogle års mellemrum.' },
    { id: 'ef_boks', lag: 'dele', gruppe: 'Filter', navn: 'Elektronikboks', def: 'Kassen rummer højspændingsmodulet og styringen. Filteret tænder selv, når røggassen bliver varm, og slukker, når den køler af. En lampe viser med grønt og rødt, om filteret kører, eller om der er en fejl.' },
    { id: 'ef_foeler', lag: 'dele', gruppe: 'Filter', navn: 'Temperaturføler', def: 'Føleren i T-stykket måler røggassens temperatur, så filteret kun kører, når der fyres.' },
    { id: 'ef_tstykke', lag: 'dele', gruppe: 'Montage', navn: 'T-stykke', def: 'T-stykket sidder på en ankerplade på toppen af skorstenen. Røggassen går lige igennem, og sidegrenen fører elektrodeholderen ind.' },
    { id: 'ef_forl', lag: 'dele', gruppe: 'Montage', navn: 'Forlængerrør', def: 'Røret fra T-stykkets sidegren fører elektrodeholderen ud til kassen ved siden af skorstenen.' },
    { id: 'ef_konsol', lag: 'dele', gruppe: 'Montage', navn: 'Konsol', def: 'Konsollen hænger med en løkke på forlængerrøret og er skruet fast på skorstenen. Kassen hænger på den.' },
    { id: 'ef_skorsten', lag: 'dele', gruppe: 'Montage', navn: 'Skorsten', def: 'Støvet sætter sig på skorstenens indervæg og klumper sammen til grove flager, som skorstensfejeren fjerner ved eftersynet.' },
    { id: 'ef_haette', lag: 'dele', gruppe: 'Montage', navn: 'Terminal', def: 'Terminalen afslutter T-stykket foroven, og røggassen går ud under den.' },
    { id: 'ef_roeg', lag: 'tryk', navn: 'Røggas', def: 'Røggassen fra ildstedet stiger op gennem skorstenen forbi elektroden. Filteret giver næsten intet tryktab.' },
    { id: 'ef_U', lag: 'effekt', navn: 'Højspænding', symbol: 'U', enhed: 'kV', def: 'Elektroden får høj spænding i forhold til væggen: ved en kanal som denne omkring fireogtyve tusind volt og højst tredive tusind.' },
    { id: 'ef_felt', lag: 'effekt', navn: 'Elektrisk felt', def: 'Tæt på den tynde elektrode er feltet så stærkt, at den sender elektroner ud. De bevæger sig ud mod væggen, og undervejs bliver støvet ladet og trækkes samme vej.' },
    { id: 'ef_stoev', lag: 'effekt', navn: 'Støv', def: 'Det ladede støv trækkes ud mod væggen og bliver siddende. Filteret fjerner størstedelen af de fine partikler.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 140; // 1 enhed = 140 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const std = (farve: number, metal = 0.3, ru = 0.6, klip = true) =>
      new T.MeshStandardMaterial({ color: farve, metalness: metal, roughness: ru, side: T.DoubleSide, clippingPlanes: klip ? snit : [] });
    const mur = std(0x9c5a43, 0.0, 0.9);
    const rustfri = std(0xc3c9cf, 0.7, 0.3);
    const rustfriHel = std(0xc3c9cf, 0.7, 0.3, false);
    const stål = std(0x8a929c, 0.7, 0.3);
    const stålHel = std(0x8a929c, 0.7, 0.3, false);
    const boksMat = std(0x3d4248, 0.2, 0.6, false);
    const isoMat = std(0xf2f0e8, 0.0, 0.4, false);
    const mørk = std(0x1d1f22, 0.1, 0.8, false);
    const gruppe = new T.Group();

    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), m);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      far.add(me);
      return me;
    };
    // Drejet om en lodret akse gennem (x, z): profil [r, y]
    const drejY = (profil: [number, number][], m: THREE.Material, x = 0, z = 0) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.position.set(mm(x), 0, mm(z));
      g.add(drej(T, mmP(profil), m, { segmenter: 64 }));
      gruppe.add(g);
      return g;
    };
    // Drejet om en akse langs x gennem (y, z): profil [r, x]
    const drejX = (profil: [number, number][], m: THREE.Material, y = Y_GREN, z = 0) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2;
      g.position.set(0, mm(y), mm(z));
      g.add(drej(T, mmP(profil), m, { segmenter: 48 }));
      gruppe.add(g);
      return g;
    };
    // Plade i (x, z) trukket op langs y med et rundt hul om skorstenens akse
    const pladeY = (b: number, y0: number, y1: number, hul: number, m: THREE.Material) => {
      const f = new T.Shape([new T.Vector2(mm(-b), mm(-b)), new T.Vector2(mm(b), mm(-b)), new T.Vector2(mm(b), mm(b)), new T.Vector2(mm(-b), mm(b))]);
      f.holes.push(new T.Path().absarc(0, 0, mm(hul), 0, 2 * Math.PI, true));
      const me = new T.Mesh(new T.ExtrudeGeometry(f, { depth: mm(y1 - y0), bevelEnabled: false, curveSegments: 48 }), m);
      me.rotation.x = -Math.PI / 2;
      me.position.y = mm(y0);
      gruppe.add(me);
    };
    const kabel = (pkt: number[][], r: number, m: THREE.Material) => {
      const kurve = new T.CatmullRomCurve3(pkt.map(([x, y, z]) => new T.Vector3(mm(x), mm(y), mm(z))));
      const me = new T.Mesh(new T.TubeGeometry(kurve, 48, mm(r), 8, false), m);
      me.userData.åben = true;
      gruppe.add(me);
    };

    // Skorstenen med rund kanal, ankerpladen og T-stykket med hætte
    pladeY(MUR.b, MUR.y0, 0, R_T, mur);
    pladeY(150, 0, 4, R_T, rustfri);
    drejY([[R_T - GODS, 4], [R_T, 4], [R_T, H_T], [R_T - GODS, H_T]], rustfri);
    drejY([[0, H_T + 70], [110, H_T + 40], [110, H_T + 37], [0, H_T + 67]], rustfri);
    for (const v of [Math.PI / 2, (7 * Math.PI) / 6, (11 * Math.PI) / 6]) {
      const ben = new T.Mesh(new T.CylinderGeometry(mm(2), mm(2), mm(50), 8), rustfriHel);
      ben.position.set(mm((R_T + 1) * Math.cos(v)), mm(H_T + 23), mm((R_T + 1) * Math.sin(v)));
      gruppe.add(ben);
    }
    // Sidegrenen, båndet, forlængerrøret og dækpladen med hul til holderen
    drejX([[R_F - GODS, -150], [R_F, -150], [R_F, -R_T + 1], [R_F - GODS, -R_T + 1]], rustfri);
    drejX([[R_F, -162], [R_F + 2, -162], [R_F + 2, -138], [R_F, -138]], rustfri);
    drejX([[R_F - GODS, X_ENDE], [R_F, X_ENDE], [R_F, -150], [R_F - GODS, -150]], rustfri);
    drejX([[5, X_ENDE - 3], [R_F, X_ENDE - 3], [R_F, X_ENDE], [5, X_ENDE]], rustfri);

    // Elektrodeholderen: lodret fra isolatoren og vandret gennem forlængerrøret ind til kanalens midte
    const hex = (a: number[], b: number[]) => {
      const [p0, p1] = [new T.Vector3(...a.map(mm)), new T.Vector3(...b.map(mm))];
      const c = new T.Mesh(new T.CylinderGeometry(mm(3.46), mm(3.46), p0.distanceTo(p1), 6), stål);
      c.position.copy(p0).add(p1).multiplyScalar(0.5);
      c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), p1.clone().sub(p0).normalize());
      gruppe.add(c);
    };
    hex([X_STANG, Y_ISO1, 0], [X_STANG, Y_GREN + 3.46, 0]);
    hex([X_STANG - 3.46, Y_GREN, 0], [0, Y_GREN, 0]);
    // Den fleksible elektrode midt i kanalen med små spidser
    drejY([[0, Y_ELEK1], [1.5, Y_ELEK1], [1.5, Y_GREN - 3.46], [0, Y_GREN - 3.46]], stål);
    for (let y = Y_GREN - 100; y > Y_ELEK1 + 20; y -= 100) {
      for (let k = 0; k < 6; k++) {
        const v = (k * Math.PI) / 3;
        const g = new T.Group();
        g.position.y = mm(y);
        g.rotation.y = v;
        kasse(1.5, 9, -0.5, 0.5, -0.5, 0.5, stålHel, g);
        gruppe.add(g);
      }
    }

    // Elektronikboksen på konsollen, fjedre med justermøtrikker og isolatoren med skærme
    kasse(BOKS.x0, BOKS.x1, BOKS.y0, BOKS.y1, -40, 40, boksMat);
    const lampe = new T.Mesh(new T.CylinderGeometry(mm(4), mm(4), mm(2), 16), new T.MeshStandardMaterial({ color: 0x2fbf5a, emissive: 0x1d7a3a }));
    lampe.rotation.x = Math.PI / 2;
    lampe.position.set(mm((BOKS.x0 + BOKS.x1) / 2), mm(BOKS.y0 + 40), mm(41));
    gruppe.add(lampe);
    for (const x of [X_STANG - 25, X_STANG + 25]) {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.position.x = mm(x);
      g.add(fjeder(T, mm(5), mm(0.9), mm(BOKS.y1), mm(Y_ISO0 - 8), 6, stålHel));
      g.add(sekskant(T, mm(7), mm(Y_ISO0 - 8), mm(Y_ISO0), stålHel, mm(3)));
      gruppe.add(g);
      kasse(x - 1.5, x + 1.5, BOKS.y1, Y_ISO0, -1.5, 1.5, stålHel); // gevindstangen gennem fjederen
    }
    kasse(X_STANG - 34, X_STANG + 34, Y_ISO0, Y_ISO0 + 6, -14, 14, stålHel); // isolatorens fod
    const isolator = (profil: [number, number][]) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.position.x = mm(X_STANG);
      g.add(drej(T, mmP(profil), isoMat, { segmenter: 48 }));
      gruppe.add(g);
    };
    isolator([[0, Y_ISO0 + 6], [12, Y_ISO0 + 6], [12, Y_ISO1 - 10], [0, Y_ISO1 - 10]]);
    for (let i = 0; i < 5; i++) {
      const y = Y_ISO0 + 14 + i * 14;
      isolator([[12, y], [24, y + 2], [24, y + 5], [12, y + 7]]);
    }
    kasse(X_STANG - 9, X_STANG + 9, Y_ISO1 - 10, Y_ISO1, -9, 9, stålHel); // klemmen med pinolskruen
    // Konsollen: løkke om forlængerrøret, lodret skinne og beslag ind til skorstenen; kassens beslag
    drejX([[R_F, X_ENDE + 60], [R_F + 4, X_ENDE + 60], [R_F + 4, X_ENDE + 70], [R_F, X_ENDE + 70]], stålHel);
    const xK = X_ENDE + 61;
    kasse(xK, xK + 8, -300, Y_GREN - R_F - 4, -30, 30, stålHel);
    for (const y of [-250, -60]) kasse(xK + 8, -MUR.b, y, y + 10, -15, 15, stålHel);
    kasse(BOKS.x1, xK, -100, 0, -20, 20, stålHel);
    // Temperaturføleren i sidegrenen med kabel til kassen, og netkablet
    kasse(-118, -102, Y_GREN + R_F - 0.5, Y_GREN + R_F + 14, -8, 8, mørk);
    drejY([[0, Y_GREN + R_F - GODS - 3], [3, Y_GREN + R_F - GODS - 3], [3, Y_GREN + R_F - 0.5], [0, Y_GREN + R_F - 0.5]], stål, -110); // spidsen stikker lidt ind i grenen
    kabel([[-110, Y_GREN + R_F + 14, 0], [-200, Y_GREN + R_F + 40, -40], [-500, Y_GREN + 60, -60], [BOKS.x1 - 10, BOKS.y1 - 20, -42]], 2.5, mørk);
    kabel([[(BOKS.x0 + BOKS.x1) / 2, BOKS.y0, 0], [(BOKS.x0 + BOKS.x1) / 2, BOKS.y0 - 60, 10], [(BOKS.x0 + BOKS.x1) / 2 + 30, BOKS.y0 - 150, 40]], 3, mørk);

    // Røggassen (laget "tryk") stiger op gennem kanalen i den bageste halvdel og ud under hætten
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const strømme = [-0.5, -1.57, -2.6].map((v) => {
      const [c, s] = [Math.cos(v), Math.sin(v)];
      return P([[45 * c, MUR.y0 - 60, 45 * s], [45 * c, 0, 45 * s], [45 * c, H_T, 45 * s], [90 * c, H_T + 25, 90 * s], [170 * c, H_T + 20, 170 * s]]);
    });
    const røg = strømbånd(T, strømme, { start: TRYKFARVER.lav, slut: TRYKFARVER.midt, radius: mm(5), fart: 0.35, antal: 8, opacitet: 0.75 });
    gruppe.add(røg.gruppe);
    // Feltet og støvet (laget "effekt"): streger fra elektroden til væggen og prikker, der trækkes ud mod væggen
    const effekt = new T.Group();
    gruppe.add(effekt);
    const feltMat = new T.MeshBasicMaterial({ color: 0xf2c14e, transparent: true, opacity: 0.55, depthWrite: false });
    for (const y of [-330, -180, -30, 120]) {
      for (const v of [-0.6, -1.57, -2.5]) {
        const [c, s] = [Math.cos(v), Math.sin(v)];
        const p0 = new T.Vector3(mm(4 * c), mm(y), mm(4 * s));
        const p1 = new T.Vector3(mm((R_T - 3) * c), mm(y), mm((R_T - 3) * s));
        const streg = new T.Mesh(new T.CylinderGeometry(mm(0.8), mm(0.8), p0.distanceTo(p1), 6), feltMat);
        streg.position.copy(p0).add(p1).multiplyScalar(0.5);
        streg.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), p1.clone().sub(p0).normalize());
        effekt.add(streg);
      }
    }
    const ANTAL = 36;
    const tilfældig = (i: number) => {
      const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
      return x - Math.floor(x);
    };
    const støv = Array.from({ length: ANTAL }, (_, i) => ({
      v: -0.4 - 2.35 * tilfældig(i),
      r0: 8 + 45 * tilfældig(i + 100),
      træf: 0.45 + 0.35 * tilfældig(i + 200),
      fase: i / ANTAL,
    }));
    const støvGeo = new T.SphereGeometry(mm(3), 8, 6);
    const støvMat = new T.MeshBasicMaterial({ color: 0x6b6f75 });
    const ladetMat = new T.MeshBasicMaterial({ color: 0x9b7bff });
    const prikker = støv.map(() => {
      const me = new T.Mesh(støvGeo, støvMat);
      effekt.add(me);
      return me;
    });

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    const stil = (t: number) => {
      støv.forEach((d, i) => {
        const u = (t / 8 + d.fase) % 1;
        const a = Math.min(u, d.træf) / d.træf; // fra bunden til væggen
        const y = MUR.y0 + 40 + 520 * Math.min(u, d.træf);
        const r = d.r0 + (R_T - 4 - d.r0) * a * a;
        const me = prikker[i];
        me.position.set(mm(r * Math.cos(d.v)), mm(y), mm(r * Math.sin(d.v)));
        me.material = a > 0.12 ? ladetMat : støvMat; // ladet, når det er kommet ind i feltet
      });
    };
    stil(0);
    return {
      gruppe,
      ankre: {
        ef_elektrode: p(0, -150, 0),
        ef_holder: p(-400, Y_GREN + 3.46, 0),
        ef_isolator: p(X_STANG, Y_ISO0 + 14 + 2 * 14 + 3.5, 24),
        ef_boks: p((BOKS.x0 + BOKS.x1) / 2, -100, 40),
        ef_foeler: p(-110, Y_GREN + R_F + 14, 0),
        ef_tstykke: p(R_T - 0.5, 320, 0),
        ef_forl: p(-420, Y_GREN + R_F - 0.5, 0),
        ef_konsol: p(xK + 4, -150, 30),
        ef_skorsten: p(-160, -300, 0),
        ef_haette: p(60, H_T + 51, 0),
        ef_roeg: p(0, -250, -45),
        ef_U: p(0, Y_GREN - 40, 0),
        ef_felt: p(40 * Math.cos(-2.5), -180, 40 * Math.sin(-2.5)),
        ef_stoev: p((R_T - 4) * Math.cos(-1.57), 30, (R_T - 4) * Math.sin(-1.57)),
      },
      lagObjekter: { tryk: [røg.gruppe], effekt: [effekt] },
      kamera: { position: [1.4, 2.8, 12.0], mål: [-1.6, 0.1, 0] },
      opdater(t) {
        røg.opdater(t);
        stil(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

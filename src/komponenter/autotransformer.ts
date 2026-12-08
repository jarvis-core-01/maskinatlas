// Autotransformer: variotransformer (regulerbar ringkerne-autotransformer) Noratel RV230/4 i åben udførelse, tegnet efter
// Noratels katalogblad "1-phase Vario-transformer IP00, Type RV & R": måltegning 1 (diameter, højde, klemrækkens afstand
// fra aksen og højde, gevindbøsningens længde, akslens diameter og længde), billedet (kobbervikling med radiale tråde på
// oversiden, sort nav og børstearm, klemrække på siden), diagrammet (tre klemmer: viklingens ender og børsten) og de
// tekniske data (enfaset autotransformer, indgang og udgang, største strøm).
// Kernens, viklingens og navets indre mål, kontaktbanen og børsteholderen er antaget efter den almindelige opbygning.
// Aksen er lodret (y), tavlesiden med bøsningen nedad og børstearmen opad. Modellen er skåret i halve gennem aksen
// (z > 0 er væk); armen, børsten og klemrækken er hele.
import type * as THREE from 'three';
import { drej, fjeder, sekskant, strømbånd } from './dele';
import type { Komponent, Model } from './typer';

// Fra måltegning 1 for RV230/4. Mål i mm.
const D = 106; // diameter
const H = 93; // fra tavlefladen til akselstumpen
const A = 62; // fra aksen til klemmernes yderkant
const G = 55; // fra aksen til klemrækken
const H_KLEM = 39; // klemrækkens højde (ørerne har hullerne med afstanden HUL_KLEM)
const HUL_KLEM = 46;
const L_BØSNING = 7;
const D_AKSEL = 6;
const L_AKSEL = 20;
// Antaget
const KERNE = { ri: 25, ro: 50, y0: 10, y1: 72 };
const D_TRÅD = 1.1;
const VIK = { ri: 22, ro: D / 2 - D_TRÅD, y0: 6, y1: 76, t: 1.2, rund: 4 }; // trådene på ydersiden når ud til diameteren
const N_VIND = 120; // tæt på indersiden, med mellemrum på ydersiden
const BANE = { ri: 34, ro: 44 };
const R_BØRSTE = (BANE.ri + BANE.ro) / 2;
const MAKS = (160 * Math.PI) / 180; // armens udsving til hver side

export const autotransformer: Komponent = {
  id: 'autotransformer',
  titel: 'Autotransformer',
  beskrivelse: 'Variotransformer: en ringformet autotransformer, hvor udgangsspændingen kan stilles trinløst fra nul op til netspændingen. Viklingen er ét lag kobbertråd rundt om en ringkerne. En kulbørste på en arm glider hen over den afisolerede bane på viklingens overside og tager spændingen fra den vinding, den står på. Skåret i halve gennem aksen.',
  fag: 'Elektriske maskiner',
  kilde: {
    titel: '1-phase Vario-transformer IP00, Type RV & R',
    udgiver: 'Noratel',
    udgave: 'Katalogblad 14-2 og 14-3',
    url: 'https://www.noratel.com/fileadmin/content/products/vario-variable/spva00/RV.pdf',
    model: 'RV230/4',
    maal: [
      'Diameter, højde, klemrækkens afstand fra aksen og højde, gevindbøsningens længde og akslens diameter og længde (måltegning et)',
      'Ringformet autotransformer i åben udførelse, indgangs- og udgangsspænding og største udgangsstrøm (de tekniske data)',
      'Tre klemmer: viklingens to ender og børsten (diagrammet); kobbervikling med radiale tråde på oversiden, sort nav og børstearm og klemrække på siden (billedet)',
    ],
    antaget: [
      'Kernens, viklingens, isoleringens og navets indre mål og antallet af vindinger er antaget; kun ydermålene er fra tegningen',
      'Kontaktbanen, børsteholderen og fjederen er tegnet efter den almindelige opbygning af en variotransformer, ikke efter databladet',
      'Armen drejer i en bue med anslag i begge ender',
      'Bundskiven, navet og klemrækkens beslag, ører og klemmer er tegnet efter billedet med antagne mål',
    ],
    stykliste: 'Billedet, måltegningen og diagrammet',
  },
  dele: [
    { navn: 'Ringkerne af transformerblik', label: 'vt_kerne' },
    { navn: 'Vikling af kobbertråd', label: 'vt_vikling' },
    { navn: 'Kontaktbane', label: 'vt_bane' },
    { navn: 'Kulbørste', label: 'vt_boerste' },
    { navn: 'Børstearm med fjeder', label: 'vt_arm' },
    { navn: 'Aksel', label: 'vt_aksel' },
    { navn: 'Gevindbøsning', label: 'vt_boesning' },
    { navn: 'Klemrække', label: 'vt_klemmer' },
  ],
  labels: [
    { id: 'vt_kerne', lag: 'dele', gruppe: 'Variotransformer', navn: 'Ringkerne', def: 'Kernen er viklet op af et langt bånd af transformerblik til en ring. Fluxen løber rundt i ringen uden luftspalte, så der skal kun en lille magnetiseringsstrøm til.' },
    { id: 'vt_vikling', lag: 'dele', gruppe: 'Variotransformer', navn: 'Vikling', def: 'Ét lag lakisoleret kobbertråd er viklet rundt om hele kernen. Den samme vikling er både primær og sekundær; netspændingen ligger over hele viklingen, så hver vinding får den samme lille spænding.' },
    { id: 'vt_bane', lag: 'dele', gruppe: 'Variotransformer', navn: 'Kontaktbane', def: 'På viklingens overside er isoleringen fjernet i en ring, så børsten får kontakt med trådene, mens den glider hen over dem.' },
    { id: 'vt_boerste', lag: 'dele', gruppe: 'Variotransformer', navn: 'Kulbørste', def: 'Børsten af kul tager spændingen fra det sted på viklingen, den står på. Den er bredere end en tråd, så spændingen ikke falder ud mellem to vindinger, og kullets modstand begrænser strømmen i de vindinger, den kortslutter.' },
    { id: 'vt_arm', lag: 'dele', gruppe: 'Variotransformer', navn: 'Børstearm', def: 'Armen sidder fast på akslen, og en fjeder i holderen trykker børsten ned mod banen. Armen kan ikke dreje hele vejen rundt.' },
    { id: 'vt_aksel', lag: 'dele', gruppe: 'Variotransformer', navn: 'Aksel', def: 'Akslen drejes med en knap og går gennem et isolerende nav i kernens hul.' },
    { id: 'vt_boesning', lag: 'dele', gruppe: 'Variotransformer', navn: 'Gevindbøsning', def: 'Med gevindbøsningen, en tandskive og en møtrik spændes variotransformeren fast bag en tavlefront, så kun akslen og knappen er fremme.' },
    { id: 'vt_klemmer', lag: 'dele', gruppe: 'Variotransformer', navn: 'Klemrække', def: 'Tre klemmer: viklingens ene ende, børsten og viklingens anden ende, der er fælles for indgang og udgang.' },
    { id: 'vt_U1', lag: 'effekt', navn: 'Indgangsspænding', symbol: 'U_1', enhed: 'V', def: 'Nettet sluttes til hele viklingen, mellem dens to ender.' },
    { id: 'vt_U2', lag: 'effekt', navn: 'Udgangsspænding', symbol: 'U_2', enhed: 'V', def: 'Spændingen mellem børsten og den fælles ende. Den vokser jævnt med armens vinkel fra nul op til indgangsspændingen. Ud- og indgang er ikke galvanisk adskilt.' },
    { id: 'vt_I2', lag: 'effekt', navn: 'Udgangsstrøm', symbol: 'I_2', enhed: 'A', def: 'Den største strøm, udgangen må belastes med.' },
    { id: 'vt_flux', lag: 'effekt', navn: 'Magnetisk flux', def: 'Vekselspændingen giver en flux, der løber rundt i ringkernen og skifter retning i takt med nettet; her er den tegnet gennem viklingen. Alle vindinger omslutter den samme flux, så spændingen fordeler sig jævnt langs viklingen.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 20; // 1 enhed = 20 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}, skåret = true) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.5, metalness: 0.3, side: T.DoubleSide, ...(skåret ? { clippingPlanes: snit } : {}), ...ekstra });
    const blik = mat(0x737b85, { metalness: 0.55, roughness: 0.4 });
    const blikMørk = mat(0x3c4148, { metalness: 0.4 });
    const kobber = mat(0xc06a2c, { metalness: 0.65, roughness: 0.35 });
    const isolering = mat(0xd9c9a0, { metalness: 0.02, roughness: 0.8 });
    const sølv = mat(0xd6dbe0, { metalness: 0.8, roughness: 0.25 });
    const sort = mat(0x1e2023, { metalness: 0.05, roughness: 0.7 });
    const messing = mat(0xc9a64a, { metalness: 0.6 });
    const stål = mat(0xb9c0c7, { metalness: 0.7, roughness: 0.3 });
    // De hele dele (armen, børsten og klemrækken) skæres ikke
    const sortHel = mat(0x1e2023, { metalness: 0.05, roughness: 0.7 }, false);
    const messingHel = mat(0xc9a64a, { metalness: 0.6 }, false);
    const kul = mat(0x34363a, { metalness: 0.1, roughness: 0.9 }, false);
    const stålHel = mat(0xb9c0c7, { metalness: 0.7, roughness: 0.3 }, false);
    const gruppe = new T.Group();

    const lodret = (profil: [number, number][], m: THREE.Material, far: THREE.Object3D = gruppe, seg = 64) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.add(drej(T, mmP(profil), m, { segmenter: seg }));
      far.add(g);
      return g;
    };
    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), m);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      far.add(me);
      return me;
    };
    // Et afrundet rektangel i (r, y), mod uret
    const rundRekt = (r0: number, r1: number, y0: number, y1: number, rund: number): [number, number][] => {
      const pkt: [number, number][] = [];
      const hjørner: [number, number, number][] = [[r1 - rund, y0 + rund, -Math.PI / 2], [r1 - rund, y1 - rund, 0], [r0 + rund, y1 - rund, Math.PI / 2], [r0 + rund, y0 + rund, Math.PI]];
      for (const [cr, cy, a0] of hjørner) for (let i = 0; i <= 6; i++) {
        const a = a0 + (i / 6) * (Math.PI / 2);
        pkt.push([cr + rund * Math.cos(a), cy + rund * Math.sin(a)]);
      }
      return pkt;
    };
    // En ring i (r, y) mellem to afrundede rektangler, lukket med en slids, så den kan drejes som ét lukket legeme
    const ringProfil = (ydre: [number, number][], indre: [number, number][]): [number, number][] => [...ydre, ydre[0], indre[0], ...indre.slice().reverse(), indre[0]];

    // Ringkernen: viklet af bånd, tegnet som tykke ringe med tynde mørke mellemlag
    const lag = 6;
    const tLag = (KERNE.ro - KERNE.ri) / lag;
    for (let i = 0; i < lag; i++) {
      const r0 = KERNE.ri + i * tLag;
      lodret([[r0, KERNE.y0], [r0 + tLag - 0.5, KERNE.y0], [r0 + tLag - 0.5, KERNE.y1], [r0, KERNE.y1]], blik);
      lodret([[r0 + tLag - 0.5, KERNE.y0], [r0 + tLag, KERNE.y0], [r0 + tLag, KERNE.y1], [r0 + tLag - 0.5, KERNE.y1]], blikMørk);
    }
    // Isoleringen mellem kerne og vikling, og viklingen selv som et tyndt lag kobber
    const vikIndre = rundRekt(VIK.ri + VIK.t, VIK.ro - VIK.t, VIK.y0 + VIK.t, VIK.y1 - VIK.t, VIK.rund - 1);
    lodret(ringProfil(vikIndre, rundRekt(KERNE.ri, KERNE.ro, KERNE.y0, KERNE.y1, 0.5)), isolering);
    lodret(ringProfil(rundRekt(VIK.ri, VIK.ro, VIK.y0, VIK.y1, VIK.rund), vikIndre), kobber, gruppe, 96);
    // Trådene: radiale på oversiden og lodrette på ydersiden; tætte inderst, med mellemrum yderst
    const dTråd = D_TRÅD;
    const trådTop = new T.InstancedMesh(new T.BoxGeometry(mm(VIK.ro - VIK.rund - 31), mm(dTråd), mm(dTråd)), kobber, N_VIND);
    const trådSide = new T.InstancedMesh(new T.BoxGeometry(mm(dTråd), mm(VIK.y1 - VIK.y0 - 2 * VIK.rund), mm(dTråd)), kobber, N_VIND);
    const m4 = new T.Matrix4();
    const q = new T.Quaternion();
    const en = new T.Vector3(1, 1, 1);
    for (let i = 0; i < N_VIND; i++) {
      const a = (i / N_VIND) * 2 * Math.PI;
      q.setFromAxisAngle(new T.Vector3(0, 1, 0), a);
      const rTop = (31 + VIK.ro - VIK.rund) / 2;
      m4.compose(new T.Vector3(mm(rTop * Math.cos(a)), mm(VIK.y1 + dTråd / 2), mm(-rTop * Math.sin(a))), q, en);
      trådTop.setMatrixAt(i, m4);
      m4.compose(new T.Vector3(mm((VIK.ro + dTråd / 2) * Math.cos(a)), mm((VIK.y0 + VIK.y1) / 2), mm(-(VIK.ro + dTråd / 2) * Math.sin(a))), q, en);
      trådSide.setMatrixAt(i, m4);
    }
    for (const t of [trådTop, trådSide]) {
      t.userData.åben = true; // snitfladerne tegnes ikke for de mange små tråde
      gruppe.add(t);
    }
    // Kontaktbanen: trådenes top er slebet blanke i en ring
    lodret([[BANE.ri, VIK.y1 + dTråd - 0.1], [BANE.ro, VIK.y1 + dTråd - 0.1], [BANE.ro, VIK.y1 + dTråd + 0.2], [BANE.ri, VIK.y1 + dTråd + 0.2]], sølv, gruppe, 96);
    const yBane = VIK.y1 + dTråd + 0.2;

    // Bundskiven, navet i kernens hul, gevindbøsningen med tandskive og møtrik
    lodret([[5, 0], [48, 0], [48, VIK.y0], [5, VIK.y0]], sort);
    lodret([[D_AKSEL / 2 + 0.2, VIK.y0], [VIK.ri - 0.5, VIK.y0], [VIK.ri - 0.5, VIK.y1], [30, VIK.y1], [30, VIK.y1 + 4], [D_AKSEL / 2 + 0.2, VIK.y1 + 4]], sort);
    lodret([[D_AKSEL / 2 + 0.2, -L_BØSNING], [5, -L_BØSNING], [5, VIK.y0], [D_AKSEL / 2 + 0.2, VIK.y0]], messing);
    lodret([[5, -0.6], [7.5, -0.6], [7.5, 0], [5, 0]], stål); // tandskiven
    const møtrik = new T.Group();
    møtrik.rotation.x = -Math.PI / 2;
    møtrik.add(sekskant(T, mm(8), mm(-3.6), mm(-0.6), stål, mm(5)));
    gruppe.add(møtrik);

    // Akslen og børstearmen drejer sammen
    const arm = new T.Group();
    gruppe.add(arm);
    lodret([[0, -L_BØSNING - L_AKSEL], [D_AKSEL / 2, -L_BØSNING - L_AKSEL], [D_AKSEL / 2, H], [0, H]], stål, arm, 24);
    const yArm = VIK.y1 + 4;
    lodret([[D_AKSEL / 2, yArm], [10, yArm], [10, yArm + 5], [D_AKSEL / 2, yArm + 5]], sortHel, arm, 32); // armens nav
    const armMøtrik = new T.Group();
    armMøtrik.rotation.x = -Math.PI / 2;
    armMøtrik.add(sekskant(T, mm(5.8), mm(yArm + 5), mm(yArm + 8), stålHel, mm(D_AKSEL / 2)));
    arm.add(armMøtrik);
    kasse(6, R_BØRSTE - 7, yArm, yArm + 4, -6, 6, sortHel, arm); // selve armen, ind til holderen
    // Børsteholderen af messing med kulbørsten og fjederen
    kasse(R_BØRSTE - 7, R_BØRSTE + 7, yBane + 0.5, yArm + 10, -6, -5, messingHel, arm);
    kasse(R_BØRSTE - 7, R_BØRSTE + 7, yBane + 0.5, yArm + 10, 5, 6, messingHel, arm);
    kasse(R_BØRSTE - 7, R_BØRSTE - 6, yBane + 0.5, yArm + 10, -5, 5, messingHel, arm);
    kasse(R_BØRSTE + 6, R_BØRSTE + 7, yBane + 0.5, yArm + 10, -5, 5, messingHel, arm);
    kasse(R_BØRSTE - 7, R_BØRSTE + 7, yArm + 10, yArm + 11, -6, 6, messingHel, arm);
    kasse(R_BØRSTE - 6, R_BØRSTE + 6, yBane, yBane + 9, -5, 5, kul, arm); // kulbørsten
    const fjederG = new T.Group();
    fjederG.rotation.x = -Math.PI / 2;
    fjederG.position.x = mm(R_BØRSTE);
    fjederG.add(fjeder(T, mm(3.2), mm(0.45), mm(yBane + 9), mm(yArm + 10), 3, stålHel));
    arm.add(fjederG);

    // Klemrækken med tre klemmer på siden, hel
    const yK0 = VIK.y1 - 2 - 22;
    const yK1 = VIK.y1 - 2;
    kasse(-G, -D / 2, yK0, yK1, -H_KLEM / 2, H_KLEM / 2, sortHel); // beslaget ind til viklingens tråde
    kasse(-A + 3, -G, yK0, yK1, -H_KLEM / 2, H_KLEM / 2, sortHel);
    for (const s of [-1, 1]) {
      kasse(-G - 3, -G, yK0 + 4, yK1 - 4, s > 0 ? H_KLEM / 2 : -HUL_KLEM / 2 - 3.5, s > 0 ? HUL_KLEM / 2 + 3.5 : -H_KLEM / 2, sortHel); // ørerne
      const skrue = new T.Mesh(new T.CylinderGeometry(mm(1.6), mm(1.6), mm(4), 12), stålHel);
      skrue.rotation.z = Math.PI / 2;
      skrue.position.set(mm(-G - 3.5), mm((yK0 + yK1) / 2), mm((s * HUL_KLEM) / 2));
      gruppe.add(skrue);
    }
    const zKlem = [-13, 0, 13];
    for (const z of zKlem) {
      kasse(-A, -A + 3, yK0 + 4, yK1 - 4, z - 5, z + 5, messingHel); // klemmen
      const skrue = new T.Mesh(new T.CylinderGeometry(mm(2.5), mm(2.5), mm(2), 16), stålHel);
      skrue.rotation.z = Math.PI / 2;
      skrue.position.set(mm(-A - 1), mm((yK0 + yK1) / 2), mm(z));
      gruppe.add(skrue);
    }

    // Fluxen rundt i kernen (laget "effekt"), vist i den halvdel, der er tilbage
    const rF = (KERNE.ri + KERNE.ro) / 2;
    const yF = (KERNE.y0 + KERNE.y1) / 2;
    const bue: [number, number, number][] = [];
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI;
      bue.push([mm(rF * Math.cos(a)), mm(yF), mm(-rF * Math.sin(a))]);
    }
    const flux = strømbånd(T, [bue], { start: 0x8e6cf0, radius: mm(1.6), fart: 0.5, antal: 6, opacitet: 0.9 });
    // Fluxen løber inde i kernen; den tegnes oven på alt andet, så den ses gennem viklingen
    flux.gruppe.traverse((o) => {
      const me = o as THREE.Mesh;
      if (!me.isMesh) return;
      (me.material as THREE.Material).depthTest = false;
      me.renderOrder = 20;
    });
    gruppe.add(flux.gruppe);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    const ankerBørste = p(R_BØRSTE, yArm + 6, 0);
    const ankerArm = p(24, yArm + 4, 0);
    const ankerU2 = p(R_BØRSTE + 7, yArm + 2, 0);
    const stil = (t: number) => {
      // Armen drejes frem og tilbage mellem anslagene; udgangsspændingen følger vinklen
      const v = MAKS * Math.sin(0.35 * t);
      arm.rotation.y = v;
      ankerBørste.set(mm(R_BØRSTE * Math.cos(v)), mm(yArm + 6), mm(-R_BØRSTE * Math.sin(v)));
      ankerArm.set(mm(24 * Math.cos(v)), mm(yArm + 4), mm(-24 * Math.sin(v)));
      ankerU2.set(mm((R_BØRSTE + 7) * Math.cos(v)), mm(yArm + 2), mm(-(R_BØRSTE + 7) * Math.sin(v)));
    };
    stil(0);
    return {
      gruppe,
      ankre: {
        vt_kerne: p(-(KERNE.ri + KERNE.ro) / 2, 26, 0),
        vt_vikling: p(VIK.ro, 56, 0),
        vt_bane: p(-20, yBane, -33.5),
        vt_boerste: ankerBørste,
        vt_arm: ankerArm,
        vt_aksel: p(D_AKSEL / 2, -L_BØSNING - 12, 0),
        vt_boesning: p(5, -4, 0),
        vt_klemmer: p(-A, yK1 - 4, -13),
        vt_U1: p(-A - 2, (yK0 + yK1) / 2, 13),
        vt_U2: ankerU2,
        vt_I2: p(-A - 2, (yK0 + yK1) / 2, 0),
        vt_flux: p(rF * Math.cos(1.7), yF, -rF * Math.sin(1.7)),
      },
      lagObjekter: { effekt: [flux.gruppe] },
      kamera: { position: [3.2, 8.0, 9.4], mål: [-0.4, 1.6, -0.6] },
      opdater(t) {
        stil(t);
        flux.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

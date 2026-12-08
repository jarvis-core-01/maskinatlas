// Spjæld (jalousispjæld med modsatgående blade) TROX JZ-HL, tegnet efter TROX' produktdatablad (PD-06/2026): måltegningen
// og tabellen (flangernes bredde, rammens dybde, bladenes deling og afstanden til det nederste blad, drivakslens placering
// for fire blade) og beskrivelsen (aerofoilblade med modsatgående bevægelse, bladaksler, pladetykkelse, tætningslister
// på bladspidserne, anslag med tætning, udvendigt stangsystem med tværled, spjældmotor). Bredden er valgt; armene og
// stangsystemets mål er antaget efter billedet.
// Luften strømmer langs z; bladene ligger langs x og drejer om hver sin aksel. Betjeningssiden med stangsystemet er −x.
import type * as THREE from 'three';
import { strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet. Mål i mm.
const FLANGE = 38; // B + 76 og H + 76
const DYBDE = 180;
const DELING = 165;
const Y_BLAD0 = 90; // det nederste blads aksel over rammens bund
const N_BLADE = 4;
const H = Y_BLAD0 * 2 + (N_BLADE - 1) * DELING; // 675 for fire blade
const X_SPINDEL = 255; // drivakslen fra rammens top (blad nummer to oppefra)
const D_AKSEL = 12;
const T_PLADE = 1;
// Antaget
const B = 600;
const KORDE = DELING + 6; // bladene overlapper lidt, når spjældet er lukket
const TYK = 16;
const ARM = 45;
const X_ARM = -B / 2 - 22; // armene på betjeningssiden

export const spjaeld: Komponent = {
  id: 'spjaeld',
  titel: 'Spjæld',
  beskrivelse: 'Jalousispjæld til ventilation med modsatgående blade: et udvendigt stangsystem drejer bladene, så de nabo-blade går hver sin vej. Lukket ligger bladene tæt mod hinanden med tætningslister og anslag; åbent står de på langs af luftstrømmen.',
  fag: 'Klimateknik',
  kilde: {
    titel: 'Product data sheet JZ-HL, Multileaf damper',
    udgiver: 'TROX',
    udgave: 'PD-06/2026',
    url: 'https://www.trox.de/downloads/bff5de69adabfae5/JZ-HL_PD_2026_06_19_DE_en.pdf?type=product_info',
    model: 'JZ-HL med fire blade',
    maal: [
      'Flangernes bredde, rammens dybde, bladenes deling, afstanden til det nederste blad og drivakslens placering for fire blade (måltegningen og tabellen)',
      'Modsatgående aerofoilblade, bladakslernes diameter, pladetykkelsen, tætningslister på bladspidserne og anslag med tætning foroven og forneden (beskrivelsen)',
      'Udvendigt stangsystem med tværled og drivarm, og spjældmotor som tilbehør (beskrivelsen og billedet)',
    ],
    antaget: [
      'Bredden er valgt; bladenes profil, armene og stangsystemets mål er antaget efter billedet',
      'Spjældmotoren er tegnet som en kasse på drivakslen',
    ],
    stykliste: 'Databladets billede med positionsnumre',
  },
  dele: [
    { navn: 'Ramme med flanger', label: 'spj_ramme' },
    { navn: 'Modsatgående blade', label: 'spj_blad' },
    { navn: 'Tætningslister', label: 'spj_taet' },
    { navn: 'Anslag med tætning', label: 'spj_stop' },
    { navn: 'Bladaksler', label: 'spj_aksel' },
    { navn: 'Udvendigt stangsystem', label: 'spj_led' },
    { navn: 'Tværled', label: 'spj_tvaer' },
    { navn: 'Spjældmotor', label: 'spj_motor' },
  ],
  labels: [
    { id: 'spj_ramme', lag: 'dele', gruppe: 'Spjæld', navn: 'Ramme', def: 'Rammen af galvaniseret plade har flanger i begge ender, så spjældet kan boltes ind i kanalen.' },
    { id: 'spj_blad', lag: 'dele', gruppe: 'Spjæld', navn: 'Spjældblade', def: 'Bladene har aerofoilprofil og drejer modsat af hinanden. Det giver en jævnere regulering af luftmængden end blade, der drejer samme vej.' },
    { id: 'spj_taet', lag: 'dele', gruppe: 'Spjæld', navn: 'Tætningslister', def: 'Lister på bladspidserne tætner mod nabobladet, når spjældet er lukket, så der slipper mindst muligt luft igennem.' },
    { id: 'spj_stop', lag: 'dele', gruppe: 'Spjæld', navn: 'Anslag', def: 'Vinkelprofiler med tætning foroven og forneden, som det øverste og nederste blad lukker imod.' },
    { id: 'spj_aksel', lag: 'dele', gruppe: 'Spjæld', navn: 'Bladaksel', def: 'Hvert blad sidder på en aksel. Et hak i akslen viser, hvordan bladet står.' },
    { id: 'spj_led', lag: 'dele', gruppe: 'Spjæld', navn: 'Stangsystem', def: 'Udenfor rammen sidder en arm på hver aksel, og stænger forbinder armene, så alle blade drejer samtidig.' },
    { id: 'spj_tvaer', lag: 'dele', gruppe: 'Spjæld', navn: 'Tværled', def: 'Tværleddet forbinder de to stænger, så hvert andet blad drejer den modsatte vej.' },
    { id: 'spj_motor', lag: 'dele', gruppe: 'Spjæld', navn: 'Spjældmotor', def: 'Motoren på drivakslen åbner og lukker spjældet, eller stiller det i en mellemstilling, når luftmængden skal reguleres.' },
    { id: 'spj_luft', lag: 'tryk', navn: 'Luftstrøm', def: 'Luften strømmer mellem bladene. Jo mere spjældet er åbent, jo mindre er trykfaldet, og jo mere luft kommer der igennem.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 130; // 1 enhed = 130 mm
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.45, metalness: 0.45, side: T.DoubleSide, ...ekstra });
    const galv = mat(0xc3c8cd);
    const bladMat = mat(0xd5d9de, { metalness: 0.35 });
    const sort = mat(0x1f2124, { roughness: 0.8 });
    const stål = mat(0x9aa3ad, { metalness: 0.6, roughness: 0.35 });
    const motorMat = mat(0x2b3a67, { metalness: 0.1, roughness: 0.6 });
    const gruppe = new T.Group();

    const kasse = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), m);
      me.position.set(mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2));
      far.add(me);
      return me;
    };
    const cylX = (r: number, x0: number, x1: number, y: number, z: number, m: THREE.Material, far: THREE.Object3D = gruppe) => {
      const me = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), mm(x1 - x0), 20), m);
      me.rotation.z = Math.PI / 2;
      me.position.set(mm((x0 + x1) / 2), mm(y), mm(z));
      far.add(me);
      return me;
    };

    // Rammen: fire sider af plade og flanger i begge ender med huller
    const hb = B / 2;
    const v = 1.5; // pladen tegnet lidt tykkere end en millimeter, så den ses
    const hd = DYBDE / 2;
    kasse(-hb - v, -hb, 0, H, -hd, hd, galv);
    kasse(hb, hb + v, 0, H, -hd, hd, galv);
    kasse(-hb - v, hb + v, -v, 0, -hd, hd, galv);
    kasse(-hb - v, hb + v, H, H + v, -hd, hd, galv);
    for (const z of [-hd, hd - 2]) {
      kasse(-hb - FLANGE, -hb, -FLANGE, H + FLANGE, z, z + 2, galv);
      kasse(hb, hb + FLANGE, -FLANGE, H + FLANGE, z, z + 2, galv);
      kasse(-hb, hb, -FLANGE, 0, z, z + 2, galv);
      kasse(-hb, hb, H, H + FLANGE, z, z + 2, galv);
      for (const [x, y] of [[-hb - FLANGE / 2, -FLANGE / 2], [hb + FLANGE / 2, -FLANGE / 2], [-hb - FLANGE / 2, H + FLANGE / 2], [hb + FLANGE / 2, H + FLANGE / 2]]) {
        const hul = new T.Mesh(new T.CylinderGeometry(mm(4.25), mm(4.25), mm(2.4), 12), sort);
        hul.rotation.x = Math.PI / 2;
        hul.position.set(mm(x), mm(y), mm(z + 1));
        gruppe.add(hul);
      }
    }
    // Anslagene: vinkelprofiler med tætning foroven og forneden
    for (const [y, s] of [[0, 1], [H, -1]] as const) {
      kasse(-hb, hb, y, y + s * 22, -3, 0, galv);
      kasse(-hb, hb, y + s * 8, y + s * 22, 0, 4, sort);
    }

    // Bladene: aerofoilprofil langs x, aksel gennem rammen og arm på betjeningssiden
    const profil = new T.Shape();
    const n = 16;
    for (let i = 0; i <= n; i++) {
      const u = -KORDE / 2 + (KORDE * i) / n;
      const t = (TYK / 2) * Math.sqrt(Math.max(0, 1 - (2 * u / KORDE) ** 2)) * (1 - 0.25 * (u / KORDE));
      if (i === 0) profil.moveTo(mm(t), mm(u));
      else profil.lineTo(mm(t), mm(u));
    }
    for (let i = n; i >= 0; i--) {
      const u = -KORDE / 2 + (KORDE * i) / n;
      const t = (TYK / 2) * Math.sqrt(Math.max(0, 1 - (2 * u / KORDE) ** 2)) * (1 - 0.25 * (u / KORDE));
      profil.lineTo(mm(-t * 0.35), mm(u));
    }
    const blade: THREE.Group[] = [];
    const armEnder: THREE.Object3D[] = [];
    for (let i = 0; i < N_BLADE; i++) {
      const g = new T.Group();
      g.position.set(0, mm(Y_BLAD0 + i * DELING), 0);
      gruppe.add(g);
      blade.push(g);
      const me = new T.Mesh(new T.ExtrudeGeometry(profil, { depth: mm(B - 2), bevelEnabled: false }), bladMat);
      me.rotation.y = Math.PI / 2; // formens (u, v) = (−z, y); dybden langs x
      me.position.x = mm(-hb + 1);
      g.add(me);
      // Tætningslisterne på bladspidserne
      for (const s of [-1, 1]) kasse(-hb + 1, hb - 1, s * (KORDE / 2) - 2, s * (KORDE / 2) + 2, -3, 3, sort, g);
      cylX(D_AKSEL / 2, X_ARM - 6, hb + 12, 0, 0, stål, g);
      kasse(X_ARM - 4, X_ARM + 4, -6, 6, -6, ARM + 6, stål, g); // armen
      const ende = new T.Object3D();
      ende.position.set(mm(X_ARM - 8), 0, mm(ARM));
      g.add(ende);
      armEnder.push(ende);
    }
    // Stængerne (en for de lige og en for de ulige blade) og tværleddet; de tegnes om i opdater
    const stang = (b: number) => {
      const me = new T.Mesh(new T.BoxGeometry(mm(4), mm(b), 1), stål);
      gruppe.add(me);
      return (a: THREE.Vector3, c: THREE.Vector3) => {
        me.position.copy(a).add(c).multiplyScalar(0.5);
        me.scale.z = a.distanceTo(c);
        me.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), c.clone().sub(a).normalize());
      };
    };
    const stangLige = stang(10);
    const stangUlige = stang(10);
    const tvær = stang(8);
    // Drivakslen (blad nummer to oppefra) med spjældmotoren
    const iDrev = N_BLADE - 1 - Math.round((X_SPINDEL - Y_BLAD0) / DELING);
    const yDrev = Y_BLAD0 + iDrev * DELING;
    kasse(X_ARM - 90, X_ARM - 14, yDrev - 60, yDrev + 110, -45, 35, motorMat);
    cylX(D_AKSEL / 2 + 2, X_ARM - 14, X_ARM - 6, yDrev, 0, stål);

    // Luftstrømmen mellem bladene, når spjældet er åbent
    const P = (pkt: [number, number, number][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const luft = strømbånd(T, [0, 1, 2].map((i) => P([[hb * 0.3, Y_BLAD0 + (i + 0.5) * DELING, -hd - 160], [hb * 0.3, Y_BLAD0 + (i + 0.5) * DELING, 0], [hb * 0.3, Y_BLAD0 + (i + 0.5) * DELING, hd + 160]])), {
      start: TRYKFARVER.midt, slut: TRYKFARVER.lav, radius: mm(5), fart: 0.6, antal: 6, opacitet: 0.9,
    });
    const luftLag = new T.Group(); // laget tændes og slukkes af viseren; selve båndet skjules, når spjældet er lukket
    luftLag.add(luft.gruppe);
    gruppe.add(luftLag);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    const ankerBlad = p(0, Y_BLAD0 + DELING, 0);
    return {
      gruppe,
      ankre: {
        spj_ramme: p(-hb - FLANGE / 2, H + FLANGE / 2, hd),
        spj_blad: ankerBlad,
        spj_taet: p(hb * 0.5, Y_BLAD0 + 2 * DELING, 0),
        spj_stop: p(hb * 0.6, 22, 2),
        spj_aksel: p(hb + 12, Y_BLAD0 + 3 * DELING, 0),
        spj_led: p(X_ARM - 8, Y_BLAD0 + DELING * 1.5, ARM),
        spj_tvaer: p(X_ARM - 12, yDrev, ARM),
        spj_motor: p(X_ARM - 52, yDrev + 110, 0),
        spj_luft: p(hb * 0.3, Y_BLAD0 + 0.5 * DELING, hd + 100),
      },
      lagObjekter: { tryk: [luftLag] },
      kamera: { position: [-7.0, 5.6, 9.0], mål: [-0.4, 2.6, 0] },
      opdater(t) {
        // Spjældet åbner og lukker: modsatgående blade drejer hver sin vej
        const åben = 0.5 - 0.5 * Math.cos(0.45 * t);
        const vinkel = (åben * Math.PI) / 2;
        blade.forEach((g, i) => (g.rotation.x = (i % 2 === 0 ? 1 : -1) * vinkel));
        gruppe.updateMatrixWorld(true);
        const lokal = (o: THREE.Object3D) => gruppe.worldToLocal(o.getWorldPosition(new T.Vector3()));
        const ender = armEnder.map(lokal);
        stangLige(ender[0], ender[2]);
        stangUlige(ender[1], ender[3]);
        tvær(ender[iDrev], ender[iDrev % 2 === 0 ? iDrev + 1 : iDrev - 1]);
        luft.gruppe.visible = åben > 0.15;
        luft.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

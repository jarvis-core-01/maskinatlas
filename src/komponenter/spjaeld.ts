// Spjæld (jalousispjæld med modsatgående blade) TROX JZ-HL, tegnet efter TROX' produktdatablad (PD-06/2026): måltegningen
// og tabellen (flangernes bredde, rammens dybde, bladenes deling og afstanden til det nederste blad, drivakslens placering
// for fire blade) og beskrivelsen (aerofoilblade med modsatgående bevægelse, bladaksler med hak, pladetykkelse,
// tætningslister på bladspidserne, anslag af vinkelprofil med tætning, udvendigt stangsystem af koblingsstang og arme
// med et tværled, så bladene lukker med forskellig fart, og spjældmotoren på blad nummer to oppefra). Bredden er valgt;
// armene og stangsystemets mål er antaget efter billedet.
// Luften strømmer langs z; bladene ligger langs x og drejer om hver sin aksel. Betjeningssiden med stangsystemet er −x.
// Stangsystemet: de lige blade og de ulige blade har hver deres koblingsstang. Tværleddet er et krydset led mellem
// drivbladets arm og nabobladets arm; armene står skråt, så de ulige blade når helt åbent og helt lukket samtidig med
// de lige, men drejer med en anden fart undervejs.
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
// Antaget
const B = 600;
const KORDE = DELING - 4; // tætningslisterne på nabobladene mødes, når spjældet er lukket
const TYK = 16;
const ARM = 45;
const X_ARM = -B / 2 - 22; // armene på betjeningssiden
const X_STANG = X_ARM - 12; // koblingsstængerne
const X_TVÆR = X_ARM - 19; // tværleddet
const φ_LIGE = Math.PI / 4; // armenes retning på de lige og de ulige blade, når spjældet er lukket
const φ_ULIGE = -Math.PI / 4;

export const spjaeld: Komponent = {
  id: 'spjaeld',
  titel: 'Spjæld',
  beskrivelse: 'Jalousispjæld til ventilation med modsatgående blade: et udvendigt stangsystem drejer bladene, så nabobladene går hver sin vej. Lukket ligger bladene tæt mod hinanden med tætningslister og anslag; åbent står de på langs af luftstrømmen.',
  fag: 'Klimateknik',
  kilde: {
    titel: 'Product data sheet JZ-HL, Multileaf damper',
    udgiver: 'TROX',
    udgave: 'PD-06/2026',
    url: 'https://www.trox.de/downloads/bff5de69adabfae5/JZ-HL_PD_2026_06_19_DE_en.pdf?type=product_info',
    model: 'JZ-HL med fire blade',
    maal: [
      'Flangernes bredde, rammens dybde, bladenes deling, afstanden til det nederste blad og drivakslens placering for fire blade (måltegningen og tabellen)',
      'Modsatgående aerofoilblade, bladakslernes diameter med hak, der viser bladets stilling, hus og blade af galvaniseret stålplade, tætningslister på bladspidserne og anslag af vinkelprofil med tætning foroven og forneden (beskrivelsen)',
      'Udvendigt stangsystem af koblingsstang og arme med et tværled, så bladene lukker med forskellig fart, og spjældmotoren på blad nummer to oppefra (beskrivelsen og billedet)',
    ],
    antaget: [
      'Bredden er valgt; bladenes profil, armene og stangsystemets mål er antaget efter billedet',
      'Bladene er tegnet som massive profiler, og pladerne lidt tykkere, så de ses',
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
    { id: 'spj_ramme', lag: 'dele', gruppe: 'Spjæld', navn: 'Ramme', def: 'Rammen af galvaniseret stålplade har flanger i begge ender, så spjældet kan boltes ind i kanalen.' },
    { id: 'spj_blad', lag: 'dele', gruppe: 'Spjæld', navn: 'Spjældblade', def: 'Bladene har aerofoilprofil, og nabobladene drejer hver sin vej, så luften ikke bøjes af til den ene side, når spjældet er delvis åbent.' },
    { id: 'spj_taet', lag: 'dele', gruppe: 'Spjæld', navn: 'Tætningslister', def: 'Lister på bladspidserne tætner mod nabobladet, når spjældet er lukket, så der slipper mindst muligt luft igennem.' },
    { id: 'spj_stop', lag: 'dele', gruppe: 'Spjæld', navn: 'Anslag', def: 'Vinkelprofiler med tætning foroven og forneden, som det øverste og nederste blad lukker imod.' },
    { id: 'spj_aksel', lag: 'dele', gruppe: 'Spjæld', navn: 'Bladaksel', def: 'Hvert blad sidder på en aksel. Et hak i akselenden viser, hvordan bladet står.' },
    { id: 'spj_led', lag: 'dele', gruppe: 'Spjæld', navn: 'Stangsystem', def: 'Udenfor rammen sidder en arm på hver aksel. En koblingsstang forbinder armene på de blade, der drejer samme vej.' },
    { id: 'spj_tvaer', lag: 'dele', gruppe: 'Spjæld', navn: 'Tværled', def: 'Tværleddet forbinder drivbladets arm med nabobladets, så de to grupper af blade drejer hver sin vej. Bladene lukker derfor med forskellig fart, og det gør spjældet tættere.' },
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
    // Anslagene: vinkelprofiler med tætning foroven og forneden, på den side, bladspidserne drejer væk fra
    for (const [y, s] of [[0, 1], [H, -1]] as const) {
      const [a0, a1] = s > 0 ? [y, y + 24] : [y - 24, y];
      kasse(-hb, hb, a0, a1, 5, 7, galv); // det lodrette ben
      kasse(-hb, hb, s > 0 ? y : y - 2, s > 0 ? y + 2 : y, 7, 30, galv); // benet mod rammen
      kasse(-hb, hb, s > 0 ? y + 6 : y - 24, s > 0 ? y + 24 : y - 6, 3, 5, sort); // tætningen
    }

    // Bladene: aerofoilprofil langs x, aksel gennem rammen med hak i enden, og en skrå arm på betjeningssiden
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
    const iDrev = N_BLADE - 1 - Math.round((X_SPINDEL - Y_BLAD0) / DELING); // blad nummer to oppefra
    const yDrev = Y_BLAD0 + iDrev * DELING;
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
      kasse(hb + 10, hb + 12.5, -1, 1, -D_AKSEL / 2 - 0.5, D_AKSEL / 2 + 0.5, sort, g); // hakket
      if (i === iDrev) cylX(D_AKSEL / 2, X_ARM - 30, X_ARM - 6, 0, 0, stål, g); // drivakslen ind i motoren
      // Armen står skråt; stiften i armens ende bærer koblingsstangen og, på drivbladet og nabobladet, tværleddet
      const φ = i % 2 === 0 ? φ_LIGE : φ_ULIGE;
      const arm = new T.Mesh(new T.BoxGeometry(mm(8), mm(ARM + 12), mm(10)), stål);
      arm.rotation.x = φ;
      arm.position.set(mm(X_ARM), mm((ARM / 2) * Math.cos(φ)), mm((ARM / 2) * Math.sin(φ)));
      g.add(arm);
      cylX(3, X_TVÆR - 3, X_ARM, ARM * Math.cos(φ), ARM * Math.sin(φ), stål, g);
      const ende = new T.Object3D();
      ende.position.set(mm(X_ARM), mm(ARM * Math.cos(φ)), mm(ARM * Math.sin(φ)));
      g.add(ende);
      armEnder.push(ende);
    }
    // Koblingsstængerne og tværleddet; de tegnes om i opdater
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
    // Spjældmotoren på drivakslen
    kasse(X_ARM - 110, X_ARM - 30, yDrev - 60, yDrev + 110, -45, 35, motorMat);

    // Tværleddet: drivbladets armende og nabobladets armende har fast afstand. Nabobladets vinkel findes som
    // skæringen mellem cirklen om dets aksel og cirklen om drivbladets armende.
    const yNabo = yDrev + DELING;
    const armende = (y0: number, φ: number, a: number) => new T.Vector2(y0 + ARM * Math.cos(φ + a), ARM * Math.sin(φ + a));
    const L_TVÆR = armende(yDrev, φ_LIGE, 0).distanceTo(armende(yNabo, φ_ULIGE, 0));
    const naboVinkel = (vinkel: number) => {
      const e = armende(yDrev, φ_LIGE, vinkel);
      const c = new T.Vector2(yNabo, 0);
      const d = e.distanceTo(c);
      const a = (L_TVÆR ** 2 - ARM ** 2 + d ** 2) / (2 * d);
      const h = Math.sqrt(Math.max(0, L_TVÆR ** 2 - a ** 2));
      const u = c.clone().sub(e).divideScalar(d);
      const p = e.clone().addScaledVector(u, a);
      const p1 = p.clone().add(new T.Vector2(-u.y, u.x).multiplyScalar(h));
      const p2 = p.clone().add(new T.Vector2(u.y, -u.x).multiplyScalar(h));
      const q = p1.y < p2.y ? p1 : p2; // den gren, der starter lukket
      return Math.atan2(q.y, q.x - yNabo) - φ_ULIGE;
    };

    // Luftstrømmen mellem bladene, når spjældet er åbent
    const P = (pkt: [number, number, number][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const luft = strømbånd(T, [0, 1, 2].map((i) => P([[hb * 0.3, Y_BLAD0 + (i + 0.5) * DELING, -hd - 160], [hb * 0.3, Y_BLAD0 + (i + 0.5) * DELING, 0], [hb * 0.3, Y_BLAD0 + (i + 0.5) * DELING, hd + 160]])), {
      start: TRYKFARVER.midt, slut: TRYKFARVER.lav, radius: mm(5), fart: 0.6, antal: 6, opacitet: 0.9,
    });
    const luftLag = new T.Group(); // laget tændes og slukkes af viseren; selve båndet skjules, når spjældet er lukket
    luftLag.add(luft.gruppe);
    gruppe.add(luftLag);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    const ankerLed = p(0, 0, 0);
    const ankerTvær = p(0, 0, 0);
    const ankerTæt = p(hb * 0.5, 0, 0);
    const c = KORDE / 2;
    const stil = (t: number) => {
      // Spjældet åbner og lukker: de lige blade følger motoren, de ulige følger tværleddet og drejer den anden vej
      const åben = 0.5 - 0.5 * Math.cos(0.45 * t);
      const vinkel = (åben * Math.PI) / 2;
      const nabo = naboVinkel(vinkel);
      blade.forEach((g, i) => (g.rotation.x = i % 2 === 0 ? vinkel : nabo));
      gruppe.updateMatrixWorld(true);
      const ender = armEnder.map((o) => gruppe.worldToLocal(o.getWorldPosition(new T.Vector3())));
      const ved = (e: THREE.Vector3, x: number) => e.clone().setX(mm(x));
      stangLige(ved(ender[0], X_STANG), ved(ender[2], X_STANG));
      stangUlige(ved(ender[1], X_STANG), ved(ender[3], X_STANG));
      tvær(ved(ender[iDrev], X_TVÆR), ved(ender[iDrev + 1], X_TVÆR));
      ankerLed.copy(ved(ender[0], X_STANG)).add(ved(ender[2], X_STANG)).multiplyScalar(0.5);
      ankerTvær.copy(ved(ender[iDrev], X_TVÆR)).add(ved(ender[iDrev + 1], X_TVÆR)).multiplyScalar(0.5);
      ankerTæt.y = mm(yDrev + c * Math.cos(vinkel));
      ankerTæt.z = mm(c * Math.sin(vinkel));
      luft.gruppe.visible = åben > 0.15;
    };
    stil(0);
    return {
      gruppe,
      ankre: {
        spj_ramme: p(-hb - FLANGE / 2, H + FLANGE / 2, hd),
        spj_blad: p(0, Y_BLAD0 + DELING, 0),
        spj_taet: ankerTæt,
        spj_stop: p(hb * 0.6, 15, 6),
        spj_aksel: p(hb + 12, Y_BLAD0 + 3 * DELING, 0),
        spj_led: ankerLed,
        spj_tvaer: ankerTvær,
        spj_motor: p(X_ARM - 70, yDrev + 110, 0),
        spj_luft: p(hb * 0.3, Y_BLAD0 + 0.5 * DELING, hd + 100),
      },
      lagObjekter: { tryk: [luftLag] },
      kamera: { position: [-9.4, 5.0, 7.0], mål: [-0.9, 2.6, 0] },
      opdater(t) {
        stil(t);
        luft.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

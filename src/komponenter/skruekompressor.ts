// Skruekompressor (olieindsprøjtet, to rotorer) Howden WRV 163/1.45, tegnet efter Howden's brochure "Screw compressors"
// (måltabellen for WRV: længde, bredde, højde over og under akslen, portene og slagvolumenet) og snittegningen af en
// typisk WRV i produktbladet for WRV 163. Rotorernes diameter og forholdet mellem længde og diameter står i
// typebetegnelsen. Rotorprofilerne, akseafstanden og husets indre er ikke vist med mål og er antaget; det står i
// kilde.antaget.
// Hanrotorens akse ligger langs x i y = 0, z = 0, og hunrotoren ligger bag den (z < 0) i samme vandrette plan.
// x = 0 er rotorernes ende på sugesiden; drivakslen stikker ud mod −x, og cylinderen til reguleringsskyderen sidder
// mod +x. Huset er skåret vandret gennem akserne (y > 0 er væk), så begge rotorer ses. Rotorerne er hele og drejer.
import type * as THREE from 'three';
import { drej, materialer, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra brochuren (WRV 163/1.45). Mål i mm.
const D_ROTOR = 163; // rotordiameter (typebetegnelsen)
const L_D = 1.45; // rotorlængde / rotordiameter (typebetegnelsen)
const A_TOT = 1063; // samlet længde (A)
const B_TOT = 490; // bredde (B)
const C_OP = 248; // akslen → toppen (C)
const D_NED = 250; // akslen → fødderne (D)
const SUG_D = 125; // sugeport
const TRYK_D = 75; // trykport

// Antaget
const L = D_ROTOR * L_D; // rotorlængde
const A_C = 0.8 * D_ROTOR; // akseafstand
const Z_HAN = 4;
const Z_HUN = 6;
const VINDING = (300 * Math.PI) / 180; // hanrotorens vinding over hele længden
const R_T = D_ROTOR / 2; // rotorernes yderradius
const R_R = A_C - R_T; // rodradius (begge rotorer)
const R_BOR = R_T + 0.6; // boringen i rotorhuset
const VÆG = 22;
const R_HUS = R_BOR + VÆG;
const U_M = A_C / 2; // midt mellem akserne
const R_KAPPE = 205;
const R_KAPPE_I = 191;
const SKAFT = -200; // drivakslens ende
const X_K0 = -130; // dæksel på sugesiden
const X_K1 = L + 140; // dæksel på tryksiden
const CYL_Y = -80; // skyderens og cylinderens akse
const X_CYL1 = 700; // cylinderens ende; derefter stillingsmelderen
const SKYD_X0 = 0.3 * L; // skyderen ved fuld last
const SLOT = 30; // skyderens halve bredde

/** Hanrotorens profil: radius som funktion af vinklen, fire lapper med rund top. */
function hanR(ψ: number) {
  const periode = (2 * Math.PI) / Z_HAN;
  let d = ((ψ % periode) + periode) % periode;
  if (d > periode / 2) d = periode - d;
  const β = (27 * Math.PI) / 180;
  return d < β ? R_R + (R_T - R_R) * Math.sqrt(1 - (d / β) ** 2) : R_R;
}

/**
 * Hunrotorens profil: en skive med yderradius R_T, hvor alt, hanrotoren rører, mens de drejer sammen, er fjernet.
 * Hunrotoren drejer den anden vej med Z_HAN / Z_HUN af hanrotorens fart.
 */
function hunProfil(n = 720): number[] {
  const r = new Array(n).fill(R_T);
  const nH = 1440;
  for (let k = 0; k < 180; k++) {
    const θ = ((k / 180) * 2 * Math.PI) / Z_HAN;
    const Φ = (-Z_HAN / Z_HUN) * θ;
    for (let i = 0; i < nH; i++) {
      const ψ = (i / nH) * 2 * Math.PI;
      const rr = hanR(ψ);
      const u = rr * Math.cos(ψ + θ) - A_C;
      const v = rr * Math.sin(ψ + θ);
      const ρ = Math.hypot(u, v);
      if (ρ >= R_T) continue;
      const φ = Math.atan2(v, u) - Φ;
      const b = ((Math.round((φ / (2 * Math.PI)) * n) % n) + n) % n;
      if (ρ < r[b]) r[b] = ρ;
    }
  }
  // Ens i alle seks perioder, og en lille udjævning, så der ikke står spidser tilbage mellem prøverne
  const p = n / Z_HUN;
  const fold = r.map((_, b) => Math.min(...Array.from({ length: Z_HUN }, (_, k) => r[(b + k * p) % n])));
  return fold.map((_, b) => Math.min(fold[(b - 1 + n) % n], fold[b], fold[(b + 1) % n]));
}

export const skruekompressor: Komponent = {
  id: 'skruekompressor',
  titel: 'Skruekompressor',
  beskrivelse: 'Olieindsprøjtet skruekompressor skåret op vandret: hanrotor og hunrotor, der griber ind i hinanden og skubber gassen fra sugesiden til tryksiden, glide- og aksiallejer, akseltætningen og skyderen, der regulerer ydelsen.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'Screw compressors (brochure)',
    udgiver: 'Howden',
    udgave: '2023',
    url: 'https://files.chartindustries.com/Howden_ScrewCompressor_Brochure.pdf',
    model: 'WRV 163/1.45',
    maal: [
      'Rotorernes diameter og forholdet mellem længde og diameter, som de står i typebetegnelsen',
      'Kompressorens samlede længde og bredde og højden over og under akslen',
      'Sugeportens og trykportens størrelse',
    ],
    antaget: [
      'Akseafstanden, rotorprofilerne og vindingen er antaget, med fire lapper på hanrotoren og seks på hunrotoren, som det er almindeligt',
      'Husets vægge, lejerne, akseltætningen og akslerne er tegnet efter snittegningen af en typisk WRV uden mål',
      'Reguleringsskyderen, cylinderen og stillingsmelderen, fødderne og trykportens placering under huset er antaget',
      'Hvor langt drivakslen stikker ud, er antaget, så den samlede længde passer',
      'Huset er skåret vandret gennem rotorernes akser, så sugestudsen oven på huset er skåret væk',
    ],
    stykliste: 'Snittegningen og listen over egenskaber i produktbladet for WRV 163',
    bilag: [
      {
        titel: 'WRV 163 range, oil injected screw compressors (product specifications)',
        udgiver: 'Howden',
        udgave: '2023',
        url: 'https://files.chartindustries.com/Howden_ScrewCompressor_WRV163_Leaflet.pdf',
        brugtTil: 'Snittegningen af en typisk WRV og lejernes og tætningens type',
      },
    ],
  },
  dele: [
    { navn: 'Hanrotor', label: 'sk_han' },
    { navn: 'Hunrotor', label: 'sk_hun' },
    { navn: 'Glidelejer', label: 'sk_glideleje' },
    { navn: 'Aksiallejer', label: 'sk_trykleje' },
    { navn: 'Akseltætning', label: 'sk_taet' },
    { navn: 'Dobbeltvægget hus', label: 'sk_kappe' },
    { navn: 'Reguleringsskyder', label: 'sk_skyder' },
    { navn: 'Stillingsmelder', label: 'sk_melder' },
  ],
  labels: [
    { id: 'sk_han', lag: 'dele', gruppe: 'Rotorer og lejer', navn: 'Hanrotor', def: 'Rotoren med fire lapper. Den sidder på drivakslen og drives af motoren. Lapperne er skruet rundt om akslen, så de griber ind i hunrotorens riller langs hele længden.' },
    { id: 'sk_hun', lag: 'dele', gruppe: 'Rotorer og lejer', navn: 'Hunrotor', def: 'Rotoren med seks riller. Den drives af hanrotoren gennem en tynd oliefilm og drejer langsommere. Gassen fanges i rillerne og bliver presset sammen, når hanrotorens lapper skubber sig ind i dem.' },
    { id: 'sk_aksel', lag: 'dele', gruppe: 'Rotorer og lejer', navn: 'Drivaksel', def: 'Hanrotorens aksel kommer ud af huset på sugesiden og kobles til motoren med en elastisk kobling. Motor og kompressor skal flugte, ellers slides koblingen og lejerne.' },
    { id: 'sk_taet', lag: 'dele', gruppe: 'Rotorer og lejer', navn: 'Akseltætning', def: 'En glideringstætning med en ring, der drejer med akslen, og en, der står stille. Olie imellem ringene tætner og køler. Lækker den, kommer der olie eller kølemiddel ud ved akslen.' },
    { id: 'sk_glideleje', lag: 'dele', gruppe: 'Rotorer og lejer', navn: 'Glidelejer', def: 'Hver rotor bæres af et glideleje i hver ende. Akslen flyder på en oliefilm under tryk, så lejerne næsten ikke slides, så længe olietrykket er der.' },
    { id: 'sk_trykleje', lag: 'dele', gruppe: 'Rotorer og lejer', navn: 'Aksiallejer', def: 'Trykket skubber rotorerne mod sugesiden. Skrå kuglelejer i trykenden tager den kraft og holder rotorerne i den rigtige stilling, så de ikke rører endevæggen.' },
    { id: 'sk_hus', lag: 'dele', gruppe: 'Hus og regulering', navn: 'Rotorhus', def: 'Huset om rotorerne har to boringer, der går ind i hinanden. Spillerummet mellem rotorerne og boringen er lille og tætnes af olien.' },
    { id: 'sk_kappe', lag: 'dele', gruppe: 'Hus og regulering', navn: 'Dobbelt væg', def: 'Uden om rotorhuset er en ydre kappe. Rummet imellem fører gassen fra sugestudsen på toppen til rotorerne og fra trykenden ned til trykstudsen under huset, og det dæmper støjen.' },
    { id: 'sk_skyder', lag: 'dele', gruppe: 'Hus og regulering', navn: 'Reguleringsskyder', def: 'Under rotorerne udgør skyderen en del af boringen. Skubbes den mod trykenden, åbnes en spalte, så en del af gassen løber tilbage til sugesiden uden at blive presset sammen. Så kan ydelsen reguleres trinløst ned fra fuld last. Her ses stangen, der forbinder skyderen med cylinderen.' },
    { id: 'sk_cyl', lag: 'dele', gruppe: 'Hus og regulering', navn: 'Cylinder til skyderen', def: 'Skyderen flyttes af et stempel i en hydraulisk cylinder, der drives af olietrykket fra kompressorens eget oliesystem.' },
    { id: 'sk_melder', lag: 'dele', gruppe: 'Hus og regulering', navn: 'Stillingsmelder', def: 'En stang fra stemplet går ind i melderen, der melder skyderens stilling og dermed kompressorens ydelse til styringen.' },
    { id: 'sk_fod', lag: 'dele', gruppe: 'Hus og regulering', navn: 'Fødder', def: 'Kompressoren boltes fast på rammen med fødderne. Rammen skal være stiv, så kompressor og motor bliver ved med at flugte.' },
    { id: 'trykforhold', lag: 'tryk', begreb: 'trykforhold' },
    { id: 'sk_vi', lag: 'tryk', navn: 'Indbygget volumenforhold', symbol: 'V_i', def: 'Forholdet mellem rumfanget af en rille, når den lukkes på sugesiden, og når den åbner mod trykporten. Det bestemmer, hvor meget gassen er presset sammen. Passer det ikke til trykket i anlægget, bliver gassen presset for meget eller for lidt, og der tabes energi.' },
    { id: 'sk_olie', lag: 'tryk', navn: 'Olieindsprøjtning', def: 'Olie sprøjtes ind i rotorrummet. Den tætner spalterne mellem rotorerne og huset, fjerner varmen fra kompressionen og smører, så hanrotoren kan drive hunrotoren direkte. Olien skilles fra gassen igen i en olieudskiller efter kompressoren.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, -1, 0), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 450; // 1 enhed = 450 mm
    const OP: Kile = [0, Math.PI]; // fjerner den øverste halvdel (lokal y > 0)
    const gruppe = new T.Group();

    // Drejede dele med aksen langs x gennem (y, z), skåret vandret, eller hele, hvis kile mangler
    const akse = (y: number, z: number, kile?: Kile) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2; // lokal z → verdens x; lokal x = verdens −z
      g.position.set(0, mm(y), mm(z));
      const dr = (pkt: [number, number][], mat: THREE.Material) => {
        g.add(drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, kile ? { kile } : {}));
        return g;
      };
      return { g, dr };
    };

    // Plane skiver vinkelret på x: formens (u, v) er (−z, y)
    const skive = (form: THREE.Shape, x0: number, x1: number, mat: THREE.Material) => {
      const geo = new T.ExtrudeGeometry(form, { depth: mm(x1 - x0), bevelEnabled: false, curveSegments: 48 });
      const s = new T.Mesh(geo, mat);
      s.rotation.y = Math.PI / 2;
      s.position.x = mm(x0);
      return s;
    };
    const cirkel = (u: number, v: number, r: number, hul = false) => {
      const p = hul ? new T.Path() : new T.Shape();
      p.absarc(mm(u), mm(v), mm(r), 0, 2 * Math.PI, hul);
      return p;
    };
    const bue = (p: THREE.Path, cu: number, cv: number, r: number, fra: number, til: number) => {
      const n = 48;
      for (let i = 0; i <= n; i++) {
        const w = fra + ((til - fra) * i) / n;
        p.lineTo(mm(cu + r * Math.cos(w)), mm(cv + r * Math.sin(w)));
      }
    };
    const vB = Math.sqrt(R_BOR ** 2 - (U_M - SLOT) ** 2); // hvor skyderens sider møder boringerne
    const hjørneHan = Math.atan2(-vB, U_M - SLOT);
    const hjørneHun = Math.atan2(-vB, U_M + SLOT - A_C);
    const spids = Math.atan2(Math.sqrt(R_BOR ** 2 - U_M ** 2), U_M);
    const BUND = -(R_HUS - 4);

    // Rotorhuset: to boringer, der går ind i hinanden, og en udsparing til skyderen under dem
    const husForm = new T.Shape();
    husForm.moveTo(0, mm(R_HUS));
    bue(husForm, 0, 0, R_HUS, Math.PI / 2, (3 * Math.PI) / 2);
    husForm.lineTo(mm(A_C), mm(-R_HUS));
    bue(husForm, A_C, 0, R_HUS, -Math.PI / 2, Math.PI / 2);
    husForm.closePath();
    const boring = new T.Path();
    boring.moveTo(mm(R_BOR * Math.cos(spids)), mm(R_BOR * Math.sin(spids)));
    bue(boring, 0, 0, R_BOR, spids, 2 * Math.PI + hjørneHan);
    boring.lineTo(mm(U_M - SLOT), mm(BUND));
    boring.lineTo(mm(U_M + SLOT), mm(BUND));
    bue(boring, A_C, 0, R_BOR, hjørneHun, Math.PI - spids);
    husForm.holes.push(boring);
    const rotorhus = skive(husForm, 0, L, m.hus);
    // Skyderen og det faste stop foran den: bunden af boringen mellem rotorerne
    const skyderForm = () => {
      const f = new T.Shape();
      f.moveTo(mm(U_M - SLOT), mm(BUND));
      f.lineTo(mm(U_M - SLOT), mm(-vB));
      bue(f, 0, 0, R_BOR, hjørneHan, -spids);
      bue(f, A_C, 0, R_BOR, Math.PI + spids, 2 * Math.PI + hjørneHun);
      f.lineTo(mm(U_M + SLOT), mm(BUND));
      f.closePath();
      return f;
    };
    const stop = skive(skyderForm(), 0, SKYD_X0, m.hus);
    const skyder = skive(skyderForm(), SKYD_X0, L, m.staalSnit);

    // Ydre kappe, endevægge med lejerne og dæksler
    const kappe = akse(0, -U_M, OP).dr([[R_KAPPE_I, X_K0 + 25], [R_KAPPE, X_K0 + 25], [R_KAPPE, X_K1 - 25], [R_KAPPE_I, X_K1 - 25]], m.hus);
    const væg = (x0: number, x1: number, r: number, huller: THREE.Path[]) => {
      const f = cirkel(U_M, 0, r) as THREE.Shape; // kappens midte ligger i z = −U_M, altså u = U_M
      f.holes.push(...huller);
      return skive(f, x0, x1, m.hus);
    };
    const vægSug = væg(-25, 0, R_KAPPE_I, [cirkel(0, 0, 48, true) as THREE.Path, cirkel(A_C, 0, 43, true) as THREE.Path]);
    const vindue = new T.Path();
    vindue.moveTo(mm(U_M - SLOT), mm(BUND));
    vindue.lineTo(mm(U_M + SLOT), mm(BUND));
    vindue.lineTo(mm(U_M + SLOT), mm(-58));
    vindue.lineTo(mm(U_M - SLOT), mm(-58));
    vindue.closePath();
    const vægTryk = væg(L, L + 25, R_KAPPE_I, [cirkel(0, 0, 48, true) as THREE.Path, cirkel(A_C, 0, 43, true) as THREE.Path, vindue]);
    const dækselSug = væg(X_K0, X_K0 + 25, R_KAPPE, [cirkel(0, 0, 50, true) as THREE.Path]);
    const dækselTryk = væg(X_K1 - 25, X_K1, R_KAPPE, [cirkel(U_M, CYL_Y, 14, true) as THREE.Path]);
    // Fødder (to ved hver ende, på hver side af trykstudsen)
    const fødder = new T.Group();
    for (const [x0, x1] of [[-110, -60], [L + 80, L + 130]]) {
      for (const s of [-1, 1]) {
        const z0 = -U_M + s * 120;
        const z1 = -U_M + s * (B_TOT / 2);
        const f = new T.Mesh(new T.BoxGeometry(mm(x1 - x0), mm(D_NED - 150), mm(Math.abs(z1 - z0))), m.hus);
        f.position.set(mm((x0 + x1) / 2), mm(-(D_NED + 150) / 2), mm((z0 + z1) / 2));
        fødder.add(f);
      }
    }
    // Trykstudsen under huset (lodret akse)
    const studs = new T.Group();
    studs.rotation.x = -Math.PI / 2; // lokal z → verdens y
    studs.position.set(mm(L + 60), 0, mm(-U_M));
    studs.add(drej(T, ([[TRYK_D / 2, -R_KAPPE + 8], [47, -R_KAPPE + 8], [47, -215], [100, -215], [100, -235], [TRYK_D / 2, -235]] as [number, number][]).map(([r, y]) => [mm(r), mm(y)] as [number, number]), m.hus));
    // Sugestudsen oven på huset (skåret væk af snittet, men den er der)
    const sug = new T.Group();
    sug.rotation.x = -Math.PI / 2;
    sug.position.set(mm(120), 0, mm(-U_M));
    sug.add(drej(T, ([[SUG_D / 2, R_KAPPE - 8], [75, R_KAPPE - 8], [75, C_OP - 20], [125, C_OP - 20], [125, C_OP], [SUG_D / 2, C_OP]] as [number, number][]).map(([r, y]) => [mm(r), mm(y)] as [number, number]), m.hus));
    gruppe.add(rotorhus, stop, skyder, kappe, vægSug, vægTryk, dækselSug, dækselTryk, fødder, studs, sug);

    // Lejer og tætning (står stille, skåret vandret)
    const lejeHan = akse(0, 0, OP);
    lejeHan.dr([[40.2, -25], [48, -25], [48, 0], [40.2, 0]], m.bronze);
    lejeHan.dr([[40.2, L], [48, L], [48, L + 25], [40.2, L + 25]], m.bronze);
    const lejeHun = akse(0, -A_C, OP);
    lejeHun.dr([[35.2, -25], [43, -25], [43, 0], [35.2, 0]], m.bronze);
    lejeHun.dr([[35.2, L], [43, L], [43, L + 25], [35.2, L + 25]], m.bronze);
    // Aksiallejer: to skrå kuglelejer på hver rotor i trykenden, i et lejehus på dækslet
    const aksial = (a: ReturnType<typeof akse>, rI: number, rY: number, x0: number, b: number, rHus: number) => {
      const rK = (rI + rY) / 2;
      const k = (rY - rI) / 3.2;
      for (const x of [x0, x0 + b]) {
        a.dr([[rI, x], [rK - k * 0.7, x], [rK - k * 0.7, x + b], [rI, x + b]], m.lejeSnit);
        a.dr([[rK + k * 0.7, x], [rY, x], [rY, x + b], [rK + k * 0.7, x + b]], m.lejeSnit);
        for (let i = 0; i < 12; i++) {
          const w = Math.PI + ((i + 0.5) / 12) * Math.PI; // kun den nederste halvdel; den øverste er skåret væk
          const kugle = new T.Mesh(new T.SphereGeometry(mm(k), 12, 8), m.staal);
          kugle.position.set(mm(rK * Math.cos(w)), mm(rK * Math.sin(w)), mm(x + b / 2));
          a.g.add(kugle);
        }
      }
      a.dr([[rY, x0 - 6], [rHus, x0 - 6], [rHus, X_K1 - 25], [rY, X_K1 - 25]], m.hus);
    };
    const aksialHan = akse(0, 0, OP);
    aksial(aksialHan, 30, 54, L + 60, 16, 62);
    const aksialHun = akse(0, -A_C, OP);
    aksial(aksialHun, 25, 46, L + 60, 14, 54);
    // Akseltætning i dækslet på sugesiden: en fast ring (kul) og en ring, der drejer med akslen
    const tæt = akse(0, 0, OP);
    tæt.dr([[36, X_K0 + 5], [50, X_K0 + 5], [50, X_K0 + 13], [36, X_K0 + 13]], m.kul);
    tæt.dr([[35.2, X_K0 + 13], [50, X_K0 + 13], [50, X_K0 + 20], [35.2, X_K0 + 20]], m.keramik);
    // Cylinder til skyderen og stillingsmelderen (skåret vandret gennem deres egen akse)
    const cyl = akse(CYL_Y, -U_M, OP);
    cyl.dr([[50, X_K1], [60, X_K1], [60, X_CYL1], [50, X_CYL1]], m.hus);
    cyl.dr([[14, X_CYL1], [60, X_CYL1], [60, X_CYL1 + 15], [14, X_CYL1 + 15]], m.hus);
    cyl.dr([[12, 400], [50, 400], [50, 430], [12, 430]], m.alu);
    cyl.dr([[35, X_CYL1 + 15], [45, X_CYL1 + 15], [45, A_TOT + SKAFT], [35, A_TOT + SKAFT]], m.hus);
    cyl.dr([[0.01, A_TOT + SKAFT - 10], [35, A_TOT + SKAFT - 10], [35, A_TOT + SKAFT], [0.01, A_TOT + SKAFT]], m.hus);
    const stænger = akse(CYL_Y, -U_M);
    stænger.dr([[0.01, L], [12, L], [12, 430], [6, 430], [6, A_TOT + SKAFT - 20], [0.01, A_TOT + SKAFT - 20]], m.staal);
    gruppe.add(lejeHan.g, lejeHun.g, aksialHan.g, aksialHun.g, tæt.g, cyl.g, stænger.g);

    // Rotorerne: profilet drejes en smule for hvert snit langs aksen (en skrue). Hele, ikke skåret.
    const skrue = (profil: [number, number][], vinding: number, n = 90) => {
      const P = profil.length;
      const pos: number[] = [];
      const idx: number[] = [];
      for (let i = 0; i <= n; i++) {
        const x = (L * i) / n;
        const w = (vinding * i) / n;
        const c = Math.cos(w);
        const s = Math.sin(w);
        for (const [u, v] of profil) pos.push(mm(x), mm(u * s + v * c), -mm(u * c - v * s));
      }
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < P; j++) {
          const a = i * P + j;
          const b = i * P + ((j + 1) % P);
          idx.push(a, a + P, b, b, a + P, b + P);
        }
      }
      // Endefladerne med egne punkter, så kanten bliver skarp
      for (const i of [0, n]) {
        const midt = pos.length / 3;
        pos.push(mm((L * i) / n), 0, 0);
        const start = pos.length / 3;
        for (let j = 0; j < P; j++) pos.push(pos[(i * P + j) * 3], pos[(i * P + j) * 3 + 1], pos[(i * P + j) * 3 + 2]);
        for (let j = 0; j < P; j++) idx.push(midt, start + j, start + ((j + 1) % P));
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      return new T.Mesh(geo, m.roterendeHel);
    };
    const nHan = 360;
    const hanP = Array.from({ length: nHan }, (_, i) => {
      const ψ = (i / nHan) * 2 * Math.PI;
      const r = hanR(ψ);
      return [r * Math.cos(ψ), r * Math.sin(ψ)] as [number, number];
    });
    const rHun = hunProfil();
    const hunP = rHun.map((r, i) => {
      const φ = (i / rHun.length) * 2 * Math.PI;
      return [r * Math.cos(φ), r * Math.sin(φ)] as [number, number];
    });
    // Hanrotoren skal vinde sig, så rillerne lukkes mod trykenden, når den drejer den positive vej
    const han = new T.Group();
    han.add(skrue(hanP, -VINDING));
    const akselHan = akse(0, 0);
    akselHan.dr([[0.01, SKAFT], [30, SKAFT], [30, X_K0 - 2], [35, X_K0 - 2], [35, -30], [40, -30], [40, L + 50], [30, L + 50], [30, L + 105], [22, L + 105], [22, L + 112], [0.01, L + 112]], m.staal);
    han.add(akselHan.g);
    const hun = new T.Group();
    hun.position.z = mm(-A_C);
    hun.add(skrue(hunP, (Z_HAN / Z_HUN) * VINDING));
    const akselHun = akse(0, 0);
    akselHun.dr([[0.01, -35], [35, -35], [35, L + 50], [25, L + 50], [25, L + 95], [0.01, L + 95]], m.staal);
    hun.add(akselHun.g);
    gruppe.add(han, hun);

    // Gassen: ned fra sugestudsen, ind i rillerne på sugesiden, langs rotorerne (vist lige over kløften mellem dem, så
    // den kan ses) og ud gennem trykporten i endevæggen under rotorerne og videre ned til trykstudsen
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const gas = [-8, 8].map((dz) =>
      P([[120, C_OP + 60, -U_M + dz], [110, R_KAPPE, -U_M + dz], [45, 75, -U_M + dz], [20, 68, -U_M + dz], [L * 0.5, 66, -U_M + dz], [L - 12, 60, -U_M + dz], [L - 4, -50, -U_M + dz], [L + 12, -78, -U_M + dz], [L + 55, -140, -U_M + dz], [L + 60, -D_NED - 60, -U_M + dz]]));
    const strøm = strømbånd(T, gas, { start: TRYKFARVER.lav, midt: TRYKFARVER.midt, slut: TRYKFARVER.høj, radius: mm(14), fart: 0.25, antal: 18, opacitet: 0.9 });
    gruppe.add(strøm.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        sk_han: p(L * 0.3, R_T, 0),
        sk_hun: p(L * 0.7, R_T, -A_C),
        sk_aksel: p(SKAFT + 25, 30),
        sk_taet: p(X_K0 + 12, 0, 43),
        sk_glideleje: p(L + 12, 0, 44),
        sk_trykleje: p(L + 76, 0, 50),
        sk_hus: p(L * 0.5, 0, R_BOR + VÆG / 2),
        sk_kappe: p(L * 0.6, 0, -U_M + (R_KAPPE + R_KAPPE_I) / 2),
        sk_skyder: p(X_K1 + 8, CYL_Y + 12, -U_M),
        sk_cyl: p(415, CYL_Y, -U_M + 40),
        sk_melder: p(800, CYL_Y, -U_M + 40),
        sk_fod: p(-85, -150, -U_M + B_TOT / 2),
        trykforhold: p(L + 40, -120, -U_M),
        sk_vi: p(L - 12, 60, -U_M),
        sk_olie: p(L * 0.45, 66, -U_M),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [0.6, 2.0, 1.75], mål: [0.72, -0.12, -0.15] },
      opdater(t) {
        const θ = t * 1.2;
        han.rotation.x = θ;
        hun.rotation.x = (-Z_HAN / Z_HUN) * θ;
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        sug: { punkt: p(120, C_OP, -U_M), retning: new T.Vector3(0, 1, 0), dn: SUG_D },
        tryk: { punkt: p(L + 60, -235, -U_M), retning: new T.Vector3(0, -1, 0), dn: TRYK_D },
      },
    };
  },
};

// Lamelkompressor (oliesmurt rotationskompressor med glidende lameller), tegnet efter Ye, Zhu, Peng, Bianchi, Rane og
// Dai, "Numerical Analysis of the Structural Parameters on the Performance of Oil-Injected Rotary Vane Compressors",
// Machines 2025, 13(6), 456: antal lameller, statorens og rotorens radius, rotorens længde, lamellernes tykkelse og
// spidsradius, portenes vinkler, olieindsprøjtningens vinkel og driftspunktet (tabel 1 og 4). Huset uden om statoren,
// endedækslerne, akslen og kanalerne er antaget, fordi der ikke findes en producenttegning af et kompressorelement i
// denne størrelse; det står i kilde.antaget.
// Akslen ligger langs z (mod beskueren), y er op. Rotoren sidder excentrisk opad, så den næsten rører statoren øverst.
// Det forreste endedæksel er fjernet (kun dets omrids er vist), så kamrene ses.
import type * as THREE from 'three';
import { materialer, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra artiklens tabel 1
const LAMELLER = 7;
const R_STA = 68;
const R_ROT = 55.5;
const Z_AKS = 40; // rotorens længde
const T_LAM = 4.7; // lamellernes tykkelse
const R_SPIDS = 9.5; // lamelspidsens radius
const IND = { fra: 30, til: 162 }; // indløbsportens vinkler fra tætningslinjen i omløbsretningen
const UD = { fra: 325, til: 355 }; // udløbsportens
const OLIE_V = 236; // olieindsprøjtningens vinkel
// Fra artiklens tabel 4 (referencedrift)
const P_IND = 1.01; // bar
const P_UD = 8.7; // bar
// Antaget
const E = R_STA - R_ROT - 0.05; // excentriciteten: rotoren næsten tangent til statoren
const H_LAM = 30; // lamellernes højde
const R_HUS = 92; // statorens ydre radius
const T_DÆK = 16; // endedækslernes tykkelse
const R_AKSEL = 15;
const N_POLY = 1.1; // polytropeksponent ved oliekøling
const OMEGA = 1.2;

export const lamelkompressor: Komponent = {
  id: 'lamelkompressor',
  titel: 'Lamelkompressor',
  beskrivelse: 'Rotationskompressor, hvor en rotor med syv glidende lameller sidder excentrisk i en cylindrisk stator, skåret op foran. Lamellerne deler rummet i kamre, der vokser forbi indløbet og skrumper igen mod udløbet, så luften suges ind, komprimeres og skubbes ud. Olie sprøjtes ind for at køle og tætne.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'Numerical Analysis of the Structural Parameters on the Performance of Oil-Injected Rotary Vane Compressors',
    udgiver: 'F. Ye, H. Zhu, Y. Peng, G. Bianchi, S. Rane, Y. Dai (Machines, MDPI)',
    udgave: 'Machines 2025, 13(6), 456, doi 10.3390/machines13060456',
    url: 'https://www.mdpi.com/2075-1702/13/6/456',
    model: 'Referencekompressoren i artiklen (oliesmurt, syv lameller)',
    maal: [
      'Antallet af lameller, statorens og rotorens radius, rotorens længde, lamellernes tykkelse og spidsradius (tabel 1)',
      'Indløbs- og udløbsportens åbne- og lukkevinkler (tabel 1) og olieindsprøjtningens vinkel (afsnit 3.1)',
      'Trykket ved indløb og udløb i referencedriften (tabel 4)',
      'At rotorens og statorens akser er excentriske, og at olien sprøjtes ind gennem dyser langs aksen (afsnit 2)',
    ],
    antaget: [
      'Excentriciteten sat, så rotoren næsten rører statoren ved tætningslinjen',
      'Lamellernes højde, slidsernes dybde, akslen og lejerne',
      'Statorens ydre form, endedækslerne, indløbs- og udløbskanalerne og oliefordeleren',
      'At portenes vinkler måles fra tætningslinjen i omløbsretningen',
      'Trykket i de lukkede kamre regnet med en polytropeksponent på en komma en ud fra kammerets volumen; med portvinklerne når det cirka fem komma syv bar, så modellen viser underkompression, hvor trykket springer op, når udløbet åbner',
      'Udløbets lukning og gassen, der ekspanderer igen efter tætningslinjen, er ikke regnet med',
    ],
    stykliste: 'Artiklens skitse af kompressoren med porte: stator, rotor med lameller, indløbsport, udløbsport og olieindsprøjtning',
    bilag: [],
  },
  dele: [
    { navn: 'Rotor', label: 'lk_rotor' },
    { navn: 'Lameller', label: 'lk_lamel' },
    { navn: 'Stator', label: 'lk_stator' },
    { navn: 'Indløbsport', label: 'lk_ind' },
    { navn: 'Udløbsport', label: 'lk_ud' },
    { navn: 'Olieindsprøjtning', label: 'lk_olie' },
    { navn: 'Endedæksler', label: 'lk_daek' },
  ],
  labels: [
    { id: 'lk_rotor', lag: 'dele', gruppe: 'Rotor og lameller', navn: 'Rotor', def: 'Rotoren sidder excentrisk i statoren og når næsten helt ud til den øverst. Den tætte linje dér skiller udløbet fra indløbet.' },
    { id: 'lk_lamel', lag: 'dele', gruppe: 'Rotor og lameller', navn: 'Lameller', def: 'Lamellerne glider ud og ind i slidser i rotoren. Centrifugalkraften og olietrykket bag dem trykker dem ud mod statoren, så de deler rummet i kamre.' },
    { id: 'lk_stator', lag: 'dele', gruppe: 'Stator og porte', navn: 'Stator', def: 'Cylinderen, som lamelspidserne glider langs. Fordi rotoren er excentrisk, vokser kamrene på den ene side og skrumper på den anden.' },
    { id: 'lk_ind', lag: 'dele', gruppe: 'Stator og porte', navn: 'Indløbsport', def: 'Et bredt vindue i statoren, hvor kamrene fyldes, mens de vokser. Det lukker, når kammeret er nær sit største volumen.' },
    { id: 'lk_ud', lag: 'dele', gruppe: 'Stator og porte', navn: 'Udløbsport', def: 'Et smalt vindue lige før tætningslinjen. Dets plads bestemmer, hvor meget luften er komprimeret, når kammeret åbner mod udløbet.' },
    { id: 'lk_olie', lag: 'dele', gruppe: 'Stator og porte', navn: 'Olieindsprøjtning', def: 'En række dyser på langs af statoren sprøjter olie ind til luften. Olien tager varmen fra kompressionen, smører lamellerne og tætner spalterne.' },
    { id: 'lk_daek', lag: 'dele', gruppe: 'Stator og porte', navn: 'Endedæksler', def: 'Endedækslerne lukker kamrene i begge ender og bærer akslens lejer. Det forreste er fjernet her, så kamrene kan ses.' },
    { id: 'lk_p', lag: 'tryk', navn: 'Tryk i kamrene', symbol: 'p', enhed: 'bar', def: 'Kamrene er farvet efter trykket: lavt mens de fyldes, stigende mens de skrumper, og højt når de åbner mod udløbet.' },
    { id: 'lk_v', lag: 'tryk', navn: 'Kammervolumen', symbol: 'V', enhed: 'cm³', def: 'Kammeret er størst forneden, hvor rotoren er længst fra statoren, og mindst ved tætningslinjen.' },
    { id: 'lk_e', lag: 'effekt', navn: 'Excentricitet', symbol: 'e', enhed: 'mm', def: 'Afstanden mellem rotorens og statorens akse. Den bestemmer, hvor langt lamellerne glider, og dermed hvor meget kompressoren leverer pr. omdrejning.' },
    { id: 'lk_pi', lag: 'effekt', navn: 'Indbygget trykforhold', symbol: 'π_i', def: 'Forholdet mellem trykket, når kammeret åbner mod udløbet, og indløbstrykket. Er trykket i kammeret da højere end i nettet, er det overkompression; er det lavere, strømmer luft tilbage i kammeret, og det er underkompression.' },
  ],
  byg(T): Model {
    const m = materialer(T);
    const mm = (x: number) => x / 40; // 1 enhed = 40 mm
    const gruppe = new T.Group();
    const Z2 = Z_AKS / 2;
    const grad = (v: number) => (v * Math.PI) / 180;
    // Vinkler måles fra tætningslinjen øverst og mod uret set forfra (omløbsretningen); retning u(ψ) = (−sin ψ, cos ψ)
    const u = (ψ: number) => [-Math.sin(ψ), Math.cos(ψ)] as const;
    // Afstanden fra rotorens centrum (0, E) ud til statoren i retningen ψ
    const tStator = (ψ: number) => -E * Math.cos(ψ) + Math.sqrt(E * E * Math.cos(ψ) ** 2 - E * E + R_STA * R_STA);
    const extrude = (form: THREE.Shape, z0: number, l: number, mat: THREE.Material) => {
      const me = new T.Mesh(new T.ExtrudeGeometry(form, { depth: mm(l), bevelEnabled: false, curveSegments: 48 }), mat);
      me.position.z = mm(z0);
      return me;
    };
    const cirkel = (r: number, cx = 0, cy = 0, med = true) => {
      const p = new T.Path();
      p.absarc(mm(cx), mm(cy), mm(r), 0, 2 * Math.PI, !med);
      return p;
    };

    // ---- Statoren med porte: en ring om boringen, med vinduer for indløb og udløb ----
    const ring = (fra: number, til: number, r0: number, r1: number) => {
      const s = new T.Shape();
      const a0 = Math.PI / 2 + grad(fra);
      const a1 = Math.PI / 2 + grad(til);
      s.absarc(0, 0, mm(r1), a0, a1, false);
      s.absarc(0, 0, mm(r0), a1, a0, true);
      return s;
    };
    const statorMat = m.hus;
    // ringen uden for portene
    for (const [fra, til] of [[IND.til, UD.fra], [UD.til, 360 + IND.fra]] as const) gruppe.add(extrude(ring(fra, til, R_STA, R_HUS), -Z2, Z_AKS, statorMat));
    // Ved portene er boringen fræset ud til en kanal (vinduet), og en studs med flange fører ud gennem statoren
    const KANAL = 12;
    const studsMat = (m.hus as THREE.MeshStandardMaterial).clone();
    studsMat.color.set(0xb3bcc8);
    for (const [p, r] of [[IND, 24], [UD, 14]] as const) {
      gruppe.add(extrude(ring(p.fra, p.til, R_STA + KANAL, R_HUS), -Z2, Z_AKS, statorMat));
      const a = Math.PI / 2 + grad((p.fra + p.til) / 2);
      const studs = new T.Group();
      studs.position.set(mm(R_HUS * Math.cos(a)), mm(R_HUS * Math.sin(a)), 0);
      studs.rotation.z = a - Math.PI / 2; // lokal y peger radialt ud
      const rør = new T.Mesh(new T.CylinderGeometry(mm(r + 5), mm(r + 5), mm(34), 32, 1, true), studsMat);
      rør.position.y = mm(17 - 6);
      const flange = new T.Mesh(new T.CylinderGeometry(mm(r + 16), mm(r + 16), mm(7), 32), studsMat);
      flange.position.y = mm(28 - 6 + 3.5);
      const hul = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), mm(7.4), 32), m.kappe);
      hul.position.y = flange.position.y;
      studs.add(rør, flange, hul);
      gruppe.add(studs);
    }
    // Endedæksler: det bageste helt, det forreste gennemsigtigt med kanter
    const dæk = new T.Shape();
    dæk.absarc(0, 0, mm(R_HUS), 0, 2 * Math.PI, false);
    dæk.holes.push(cirkel(R_AKSEL + 1, 0, E, false));
    const dækMat = (m.hus as THREE.MeshStandardMaterial).clone();
    dækMat.color.set(0x7d8794); // mørkere end statoren, så boringens kant kan ses
    gruppe.add(extrude(dæk, -Z2 - T_DÆK, T_DÆK, dækMat));
    const leje = new T.Mesh(new T.CylinderGeometry(mm(32), mm(32), mm(24), 40), dækMat);
    leje.rotation.x = Math.PI / 2;
    leje.position.set(0, mm(E), -mm(Z2 + T_DÆK + 12));
    gruppe.add(leje);
    // Det forreste dæksel er fjernet, så kamrene ses; kun dets omrids er vist som tynde ringe
    for (const z of [Z2, Z2 + T_DÆK]) {
      const omrids = new T.Mesh(new T.TorusGeometry(mm(R_HUS), mm(0.5), 6, 96), new T.MeshBasicMaterial({ color: 0xaab6c4, transparent: true, opacity: 0.6 }));
      omrids.position.z = mm(z);
      gruppe.add(omrids);
    }
    // Oliefordeleren med dyser ved olievinklen
    const aO = Math.PI / 2 + grad(OLIE_V);
    const rail = new T.Mesh(new T.CylinderGeometry(mm(7), mm(7), mm(Z_AKS + 2 * T_DÆK + 10), 20), m.bronze);
    rail.rotation.x = Math.PI / 2;
    rail.position.set(mm((R_HUS + 6) * Math.cos(aO)), mm((R_HUS + 6) * Math.sin(aO)), 0);
    gruppe.add(rail);
    for (const z of [-12, 0, 12]) {
      const dyse = new T.Mesh(new T.CylinderGeometry(mm(2.2), mm(2.2), mm(R_HUS - R_STA + 12), 12), m.bronze);
      dyse.position.set(mm((R_STA + R_HUS + 10) / 2 * Math.cos(aO)), mm((R_STA + R_HUS + 10) / 2 * Math.sin(aO)), mm(z));
      dyse.rotation.z = aO - Math.PI / 2;
      gruppe.add(dyse);
    }

    // ---- Rotoren med slidser og akslen; lamellerne glider i slidserne ----
    const rotor = new T.Group();
    rotor.position.y = mm(E);
    gruppe.add(rotor);
    const rotForm = new T.Shape();
    const slids = T_LAM + 0.3;
    const dybde = H_LAM + 2;
    for (let k = 0; k < LAMELLER; k++) {
      const ψ = (k / LAMELLER) * 2 * Math.PI;
      const nxt = ((k + 1) / LAMELLER) * 2 * Math.PI;
      const halv = Math.asin(slids / 2 / R_ROT);
      const [ux, uy] = u(ψ);
      const [vx, vy] = [-uy, ux]; // vinkelret, i omløbsretningen
      const p = (r: number, s: number) => new T.Vector2(mm(r * ux + s * vx), mm(r * uy + s * vy));
      // rundt mod uret: ned ad slidsens side mod uret-bagud, hen over bunden, op ad den anden side og buen til næste slids
      if (k === 0) rotForm.moveTo(p(R_ROT * Math.cos(halv), -slids / 2).x, p(R_ROT * Math.cos(halv), -slids / 2).y);
      rotForm.lineTo(p(R_ROT - dybde, -slids / 2).x, p(R_ROT - dybde, -slids / 2).y);
      rotForm.lineTo(p(R_ROT - dybde, slids / 2).x, p(R_ROT - dybde, slids / 2).y);
      rotForm.lineTo(p(R_ROT * Math.cos(halv), slids / 2).x, p(R_ROT * Math.cos(halv), slids / 2).y);
      // buen hen til næste slids (vinkler i standardform: ψ + π/2)
      rotForm.absarc(0, 0, mm(R_ROT), ψ + Math.PI / 2 + halv, nxt + Math.PI / 2 - halv, false);
    }
    rotForm.holes.push(cirkel(R_AKSEL, 0, 0, false));
    rotor.add(extrude(rotForm, -Z2, Z_AKS, m.roterendeHel));
    const aksel = new T.Mesh(new T.CylinderGeometry(mm(R_AKSEL), mm(R_AKSEL), mm(Z_AKS + 2 * T_DÆK + 70), 32), m.staal);
    aksel.rotation.x = Math.PI / 2;
    aksel.position.z = -mm(30);
    rotor.add(aksel);
    // Lamellerne: rektangel med rund spids (radius R_SPIDS), trukket ud langs aksen
    const lamForm = new T.Shape();
    const hSpids = R_SPIDS - Math.sqrt(R_SPIDS ** 2 - (T_LAM / 2) ** 2);
    lamForm.moveTo(mm(-T_LAM / 2), 0);
    lamForm.lineTo(mm(T_LAM / 2), 0);
    lamForm.lineTo(mm(T_LAM / 2), mm(H_LAM - hSpids));
    lamForm.absarc(0, mm(H_LAM - R_SPIDS), mm(R_SPIDS), Math.PI / 2 - Math.asin(T_LAM / 2 / R_SPIDS), Math.PI / 2 + Math.asin(T_LAM / 2 / R_SPIDS), false);
    lamForm.lineTo(mm(-T_LAM / 2), 0);
    const lamGeo = new T.ExtrudeGeometry(lamForm, { depth: mm(Z_AKS - 0.4), bevelEnabled: false, curveSegments: 12 });
    lamGeo.translate(0, 0, -mm(Z2 - 0.2));
    const lamMat = (m.staal as THREE.MeshStandardMaterial).clone();
    lamMat.color.set(0x5f6b7a);
    const lameller: THREE.Mesh[] = [];
    for (let k = 0; k < LAMELLER; k++) {
      const holder = new T.Group();
      holder.rotation.z = (k / LAMELLER) * 2 * Math.PI; // lokal y peger ud langs slidsen
      rotor.add(holder);
      const lam = new T.Mesh(lamGeo, lamMat);
      holder.add(lam);
      lameller.push(lam);
    }

    // ---- Kamrene (laget tryk): gennemsigtige prismer mellem to lameller, farvet efter trykket ----
    const N_BUE = 12;
    const kammerMat: THREE.MeshStandardMaterial[] = [];
    const kamre: THREE.Mesh[] = [];
    const kamGruppe = new T.Group();
    gruppe.add(kamGruppe);
    const nPkt = 2 * (N_BUE + 1);
    const idx: number[] = [];
    for (let i = 0; i < N_BUE; i++) {
      const a = i;
      const b = i + 1;
      const c = 2 * N_BUE + 1 - i; // indre bue i modsat rækkefølge
      const d = 2 * N_BUE - i;
      // forside og bagside
      idx.push(a, b, c, b, d, c);
      idx.push(nPkt + a, nPkt + c, nPkt + b, nPkt + b, nPkt + c, nPkt + d);
    }
    for (let j = 0; j < nPkt; j++) {
      const j2 = (j + 1) % nPkt;
      idx.push(j, nPkt + j, j2, j2, nPkt + j, nPkt + j2);
    }
    for (let k = 0; k < LAMELLER; k++) {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.BufferAttribute(new Float32Array(2 * nPkt * 3), 3));
      geo.setIndex(idx);
      const mat = new T.MeshStandardMaterial({ color: TRYKFARVER.lav, transparent: true, opacity: 0.55, depthWrite: false, side: T.DoubleSide, roughness: 0.6 });
      const me = new T.Mesh(geo, mat);
      me.userData.åben = true;
      kamGruppe.add(me);
      kamre.push(me);
      kammerMat.push(mat);
    }
    const volumen = (ψa: number, ψb: number) => {
      let v = 0;
      const n = 16;
      for (let i = 0; i < n; i++) {
        const ψ = ψa + ((i + 0.5) / n) * (ψb - ψa);
        v += 0.5 * (tStator(ψ) ** 2 - R_ROT ** 2) * ((ψb - ψa) / n);
      }
      return v * Z_AKS; // mm³
    };
    const δ = (2 * Math.PI) / LAMELLER;
    const vLuk = volumen(grad(IND.til), grad(IND.til) + δ); // når den bageste lamel passerer indløbets lukkekant
    const farveA = new T.Color(TRYKFARVER.lav);
    const farveM = new T.Color(TRYKFARVER.midt);
    const farveB = new T.Color(TRYKFARVER.høj);
    const trykFarve = (p: number) => {
      const f = Math.max(0, Math.min(1, (p - P_IND) / (P_UD - P_IND)));
      return f < 0.5 ? farveA.clone().lerp(farveM, f * 2) : farveM.clone().lerp(farveB, (f - 0.5) * 2);
    };
    const kammerTryk = (ψa: number) => {
      // ψa er den bageste lamel i [0, 2π); den forreste står en deling længere fremme
      const ga = (ψa * 180) / Math.PI;
      const gb = ga + (δ * 180) / Math.PI;
      if (gb > 360) return gb - 360 > IND.fra ? P_IND : P_UD; // hen over tætningslinjen: farvet efter den forreste del
      if (gb > IND.fra && ga < IND.til) return P_IND; // åben mod indløbet
      if (gb >= UD.fra) return P_UD; // åben mod udløbet
      return Math.min(P_IND * (vLuk / Math.max(1, volumen(ψa, ψa + δ))) ** N_POLY, P_UD); // lukket: komprimeres
    };

    // ---- Olien (laget tryk): stråler fra dyserne ind i kammeret ----
    const P3 = (r: number, a: number, z: number) => [mm(r * Math.cos(a)), mm(r * Math.sin(a)), mm(z)] as [number, number, number];
    const olie = strømbånd(T, [-12, 0, 12].map((z) => [P3(R_HUS + 8, aO, z), P3(R_STA + 2, aO, z), P3(R_STA - 8, aO + 0.06, z)]), { start: 0xc79a3a, midt: 0xd8b04a, slut: 0xe6c870, radius: mm(1.6), fart: 0.5, antal: 10, opacitet: 0.9 });
    gruppe.add(olie.gruppe);

    let θ = 0;
    let tForrige = 0;
    const sætVinkel = (vinkel: number) => {
      rotor.rotation.z = vinkel;
      for (let k = 0; k < LAMELLER; k++) {
        const ψ = (((vinkel + (k / LAMELLER) * 2 * Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
        lameller[k].position.y = mm(tStator(ψ) - 0.05 - H_LAM);
      }
      for (let k = 0; k < LAMELLER; k++) {
        const ψa = (((vinkel + (k / LAMELLER) * 2 * Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
        const ψb = ψa + δ;
        const pos = kamre[k].geometry.getAttribute('position') as THREE.BufferAttribute;
        // vinkelafstand på lamellernes halve tykkelse
        const ya = ψa + T_LAM / 2 / R_ROT;
        const yb = ψb - T_LAM / 2 / R_ROT;
        for (let i = 0; i <= N_BUE; i++) {
          const ψ = ya + (i / N_BUE) * (yb - ya);
          const [ux, uy] = u(ψ);
          const ri = R_ROT + 0.3;
          const ro = Math.max(tStator(ψ) - 0.3, ri + 0.05); // ved tætningslinjen må ydre bue ikke krydse den indre
          for (const [j, r] of [[i, ro], [2 * N_BUE + 1 - i, ri]] as const) {
            for (const [off, z] of [[0, Z2 - 0.3], [nPkt, -Z2 + 0.3]] as const) {
              pos.setXYZ(off + j, mm(r * ux), mm(E + r * uy), mm(z));
            }
          }
        }
        pos.needsUpdate = true;
        kamre[k].geometry.computeVertexNormals();
        kamre[k].geometry.computeBoundingSphere();
        kammerMat[k].color.copy(trykFarve(kammerTryk(ψa)));
      }
    };
    sætVinkel(0.2);

    const v = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    const pol = (r: number, vinkelGrad: number, z = 0, cy = 0) => {
      const a = Math.PI / 2 + grad(vinkelGrad);
      return v(r * Math.cos(a), cy + r * Math.sin(a), z);
    };
    return {
      gruppe,
      ankre: {
        lk_rotor: pol(R_ROT - 18, 200, Z2, E),
        lk_lamel: pol(R_ROT + 6, 0.2 * (180 / Math.PI) + (3 / LAMELLER) * 360, Z2, E),
        lk_stator: pol((R_STA + R_HUS) / 2, 250, Z2),
        lk_ind: pol(R_HUS + 30, (IND.fra + IND.til) / 2, Z2 + 7),
        lk_ud: pol(R_HUS + 30, (UD.fra + UD.til) / 2, Z2 + 7),
        lk_olie: pol(R_HUS + 10, OLIE_V, Z2 + T_DÆK + 5),
        lk_daek: pol(R_STA - 3, 205, -Z2 + 0.3),
        lk_p: pol(R_STA - 6, 180, Z2 - 0.3),
        lk_v: pol(R_STA - 4, 140, Z2 - 0.3),
        lk_e: v(0, E / 2, 41.5),
        lk_pi: pol(R_STA + 6, (UD.fra + UD.til) / 2, Z2 - 0.3),
      },
      lagObjekter: { tryk: [kamGruppe, olie.gruppe] },
      kamera: { position: [3.2, 2.7, 9.4], mål: [0, 0, -0.2] },
      opdater(t) {
        θ += OMEGA * Math.max(0, Math.min(0.1, t - tForrige));
        tForrige = t;
        sætVinkel(0.2 + θ);
        olie.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

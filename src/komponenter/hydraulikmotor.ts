// Hydraulikmotor (orbitalmotor med ruller i ringen og skiveventil) Danfoss OMT 315, tegnet efter Danfoss' "Technical
// Information, OMT and OMV Orbital Motors" (BC152886483862en-000901, 2024.10): målene for OMT med standardflange
// (s. 22–23), de tekniske data (s. 10) og akselvarianterne (s. 7); og "Technical Information, General, Orbital Motors"
// (BC152886483554en-000401): opbygningen med udgående aksel, kardanaksel, tandhjulssæt, ventildrev, kontraventil og
// skiveventil (s. 8). Tandhjulssættets ruller, excentricitet og stjernens profil er antaget; stjernens profil er regnet
// ud som indhyllingskurven af rullerne, så den passer til dem.
// Motorens akse er x; akslen peger mod −x, og x = 0 er monteringsfladen. Portene sidder foroven (+y). Forsiden (z > 0)
// er skåret væk.
import type * as THREE from 'three';
import { drej, materialer, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (OMT 315, standardflange, europæisk udgave). Mål i mm.
const L = 213; // monteringsfladen → motorens bagende (L)
const L1 = 37; // tandhjulssættets bredde (L1)
const L2 = 161; // monteringsfladen → endedækslet (L2)
const L3 = 82; // akslens længde fra monteringsfladen (L3)
const PILOT = 125; // flangens centrering
const FLANGE = 143; // flangens side
const HULKREDS = 160.4; // flangens hulkreds
const FLANGEHUL = 14;
const NÆSE = 22.4; // akseltætningens hus foran monteringsfladen
const NÆSE_D = 73;
const R_AKSEL = 40 / 2; // cylindrisk aksel ø40
const BREDDE = 128; // endedækslets bredde ved portene
const PORT_H = 67; // aksen → portfladen

// Antaget
const R_HUS = 60;
const PLADE = 13; // plader før og efter tandhjulssættet
const X_SÆT = L2 - PLADE - L1; // tandhjulssættets forkant, så endedækslet starter i L2
const N = 7; // ruller i ringen; stjernen har en tand mindre
const R_RULLE_KREDS = 50;
const R_RULLE = 9.5;
const E = 5; // excentricitet

export const hydraulikmotor: Komponent = {
  id: 'hydraulikmotor',
  titel: 'Hydraulikmotor',
  beskrivelse: 'Orbitalmotor skåret op: et stjernehjul ruller rundt inde i en ring med ruller, og en kardanaksel fører den langsomme, kraftige drejning ud til akslen. En skiveventil fører olien ind og ud af kamrene i takt med stjernen.',
  fag: 'Hydraulik og pneumatik',
  kilde: {
    titel: 'Technical Information, OMT and OMV Orbital Motors',
    udgiver: 'Danfoss',
    udgave: 'BC152886483862en-000901 (2024-10)',
    url: 'https://assets.danfoss.com/documents/latest/437747/BC152886483862en-000901.pdf',
    model: 'OMT 315 med standardflange og cylindrisk aksel ø40',
    maal: [
      'Motorens længde, tandhjulssættets bredde og afstanden til endedækslet for OMT 315 (L, L1 og L2)',
      'Akslens længde og diameter (L3 og den cylindriske aksel)',
      'Flangens side, centrering, hulkreds og huller og akseltætningens hus foran flangen',
      'Endedækslets bredde og portfladens afstand fra aksen',
      'Opbygningen med udgående aksel, kardanaksel, tandhjulssæt, ventildrev, kontraventil og skiveventil (General Orbital Motors)',
    ],
    antaget: [
      'Tandhjulssættets rullekreds, rullernes størrelse og excentriciteten er antaget; stjernens profil er regnet ud fra rullerne',
      'Lejerne, akseltætningen, pladerne, skiveventilen og endedækslets kanaler er tegnet efter tegningens forhold',
      'Kontraventilerne og kanalerne fra skiveventilen til kamrene er ikke tegnet',
      'Endedækslet er vist med flad bagvæg i kanalerne og et rundt bagstykke',
      'Tandhjulssættet er vist en ekstra gang over motoren, set fra enden, så stjernen og rullerne kan ses',
      'Portene er vist på linje langs aksen; i databladet er de også forskudt på tværs',
      'Drænporten er vist uden boring ind til lejerummet, og strømmen er tegnet gennem skiveventilen, hvor olien i motoren går gennem hullerne'
    ],
    stykliste: 'Tegningen af opbygningen med delene A til F i General Orbital Motors (BC152886483554en-000401)',
    bilag: [
      {
        titel: 'Technical Information, General, Orbital Motors',
        udgiver: 'Danfoss',
        udgave: 'BC152886483554en-000401 (2021-12)',
        url: 'https://assets.danfoss.com/documents/195953/BC152886483554en-000401.pdf',
        brugtTil: 'Opbygningen: udgående aksel, kardanaksel, tandhjulssæt, ventildrev og skiveventil',
      },
    ],
  },
  dele: [
    { navn: 'Udgående aksel', label: 'hm_aksel' },
    { navn: 'Kardanaksel', label: 'hm_kardan' },
    { navn: 'Tandhjulssæt', label: 'hm_stjerne' },
    { navn: 'Ventildrev', label: 'hm_ventildrev' },
    { navn: 'Skiveventil', label: 'hm_ventil' },
  ],
  labels: [
    { id: 'hm_aksel', lag: 'dele', gruppe: 'Motor', navn: 'Udgående aksel', def: 'Akslen med kile driver maskinen, fx et spil eller et transportbånd. Orbitalmotoren giver et stort moment ved lavt omdrejningstal, så der ofte ikke skal bruges gear.' },
    { id: 'hm_leje', lag: 'dele', gruppe: 'Motor', navn: 'Koniske rullelejer', def: 'To koniske rullelejer bærer akslen. De kan tage store kræfter både på tværs og langs akslen, så motoren kan bære et hjul eller et tandhjul direkte.' },
    { id: 'hm_taet', lag: 'dele', gruppe: 'Motor', navn: 'Akseltætning', def: 'Tætningen tåler trykket i returledningen, så motoren kan køre uden drænledning, når returtrykket er lavt nok.' },
    { id: 'hm_kardan', lag: 'dele', gruppe: 'Motor', navn: 'Kardanaksel', def: 'Stjernehjulet bevæger sig i en lille cirkel, mens det drejer. Kardanakslen har buede tænder i begge ender, så den kan stå lidt skævt og alligevel overføre momentet til den udgående aksel.' },
    { id: 'hm_stjerne', lag: 'dele', gruppe: 'Motor', navn: 'Stjernehjul', def: 'Stjernehjulet har en tand mindre end ringen har ruller. Olien trykker i kamrene på den ene side, så stjernen ruller rundt inde i ringen. For hvert kredsløb drejer den kun en sjettedel omgang, så akslen drejer langsomt; det store moment kommer af trykket på stjernens store flanker.' },
    { id: 'hm_detalje', lag: 'dele', gruppe: 'Hus', navn: 'Tandhjulssættet i snit', def: 'I snittet ses stjernehjulet fra siden mellem pladerne. Over motoren er det samme sæt vist set fra enden, så man kan se, hvordan stjernen ruller rundt i ringen.' },
    { id: 'hm_ring', lag: 'dele', gruppe: 'Motor', navn: 'Ring med ruller', def: 'Ringen står fast. Rullerne i ringen danner sammen med stjernens tænder lukkede kamre, der skiftevis bliver større og mindre. Rullerne mindsker friktionen og sliddet.' },
    { id: 'hm_ventildrev', lag: 'dele', gruppe: 'Motor', navn: 'Ventildrev', def: 'En kort kardanaksel fra stjernehjulet driver skiveventilen, så den drejer i takt med stjernen.' },
    { id: 'hm_ventil', lag: 'dele', gruppe: 'Motor', navn: 'Skiveventil', def: 'En drejende skive med huller fører olien fra indløbet til de kamre, der bliver større, og fra de kamre, der bliver mindre, til udløbet. En balanceplade udligner de hydrauliske kræfter på ventilen.' },
    { id: 'hm_flange', lag: 'dele', gruppe: 'Hus', navn: 'Monteringsflange', def: 'Motoren boltes på maskinen med fire bolte i flangen og centreres af den runde krave.' },
    { id: 'hm_hus', lag: 'dele', gruppe: 'Hus', navn: 'Lejehus', def: 'Huset holder lejerne og akseltætningen. Her sidder også drænporten.' },
    { id: 'hm_daeksel', lag: 'dele', gruppe: 'Hus', navn: 'Endedæksel med porte', def: 'Olien kommer ind i den ene port og ud af den anden. Byttes der om på portene, kører motoren den anden vej.' },
    { id: 'hydmotor', lag: 'tryk', begreb: 'hydmotor' },
    { id: 'hyd-tryk', lag: 'tryk', begreb: 'hyd-tryk' },
    { id: 'hm_kamre', lag: 'tryk', navn: 'Kamre', def: 'Mellem stjernen og rullerne er der lukkede kamre. Trykket virker på stjernens flanker i de kamre, der bliver større. Momentet afhænger af trykforskellen og fortrængningen, omdrejningstallet af flowet.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 220; // 1 enhed = 220 mm
    const FOR_X: Kile = [Math.PI / 2, (3 * Math.PI) / 2]; // med vandret akse langs x: fjerner z > 0
    const FOR: Kile = [Math.PI, 2 * Math.PI]; // med lodret akse: fjerner z > 0
    const gruppe = new T.Group();
    const akse = new T.Group();
    akse.rotation.y = Math.PI / 2; // lokal z → verdens x; lokal x → verdens −z
    gruppe.add(akse);
    const drX = (pkt: [number, number][], mat: THREE.Material, kile: Kile | null = FOR_X) =>
      drej(T, pkt.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, kile ? { kile } : {});
    // Flade i (z, y) ekstruderet langs x fra x0 til x1; formens a er verdens −z
    const tværFlade = (f: THREE.Shape, x0: number, x1: number, mat: THREE.Material) => {
      const mesh = new T.Mesh(new T.ExtrudeGeometry(f, { depth: mm(x1 - x0), bevelEnabled: false, curveSegments: 24 }), mat);
      mesh.rotation.y = Math.PI / 2;
      mesh.position.x = mm(x0);
      return mesh;
    };
    const polygon = (pkt: [number, number][]) => {
      const s = new T.Shape();
      pkt.forEach(([a, b], i) => (i ? s.lineTo(mm(a), mm(b)) : s.moveTo(mm(a), mm(b))));
      s.closePath();
      return s;
    };
    const hul = (a: number, b: number, r: number) => new T.Path().absarc(mm(a), mm(b), mm(r), 0, 2 * Math.PI, true);

    // Lejehuset med krave og akseltætningens hus, monteringsflangen
    akse.add(drX([
      [NÆSE_D / 2 - 15.5, -NÆSE], [NÆSE_D / 2, -NÆSE], [NÆSE_D / 2, -9], [PILOT / 2, -9], [PILOT / 2, 0], [R_HUS, 0], [R_HUS, X_SÆT - PLADE],
      [26, X_SÆT - PLADE], [26, 76], [37.5, 76], [37.5, 50], [33, 50], [33, 28], [40, 28], [40, 4], [30, 4], [30, -12], [NÆSE_D / 2 - 15.5, -12],
    ], m.hus));
    const fl = new T.Shape();
    const s = FLANGE / 2;
    const rk = 12;
    fl.moveTo(mm(-s + rk), mm(-s));
    fl.lineTo(mm(s - rk), mm(-s));
    fl.absarc(mm(s - rk), mm(-s + rk), mm(rk), -Math.PI / 2, 0, false);
    fl.lineTo(mm(s), mm(s - rk));
    fl.absarc(mm(s - rk), mm(s - rk), mm(rk), 0, Math.PI / 2, false);
    fl.lineTo(mm(-s + rk), mm(s));
    fl.absarc(mm(-s + rk), mm(s - rk), mm(rk), Math.PI / 2, Math.PI, false);
    fl.lineTo(mm(-s), mm(-s + rk));
    fl.absarc(mm(-s + rk), mm(-s + rk), mm(rk), Math.PI, 1.5 * Math.PI, false);
    fl.holes.push(hul(0, 0, R_HUS));
    const hk = HULKREDS / 2 / Math.SQRT2;
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) fl.holes.push(hul(a * hk, b * hk, FLANGEHUL / 2));
    gruppe.add(tværFlade(fl, 0, 18, m.hus));
    // Drænporten foroven på lejehuset
    const dræn = new T.Group();
    dræn.position.x = mm(60);
    const drænLod = new T.Group();
    drænLod.rotation.x = -Math.PI / 2;
    drænLod.add(drej(T, ([[5.5, 52], [11, 52], [11, 72], [5.5, 72]] as [number, number][]).map(([r, y]) => [mm(r), mm(y)] as [number, number]), m.hus, { kile: FOR }));
    dræn.add(drænLod);
    gruppe.add(dræn);

    // Akseltætning og koniske rullelejer (står stille; de er runde)
    akse.add(drX([[R_AKSEL + 0.2, -12], [30, -12], [30, -3], [R_AKSEL + 0.2, -3]], m.gummi));
    const lejer: [number, number, number, number][] = [[4, 28, 40, 26], [50, 76, 37.5, 26]]; // x0, x1, ydre, indre
    for (const [x0, x1, ro, ri] of lejer) {
      akse.add(drX([[24.2, x0], [ri, x0], [ri + 2, x1], [24.2, x1]], m.lejeSnit)); // inderring (uden om akslen)
      akse.add(drX([[ro - 4, x0], [ro, x0], [ro, x1], [ro - 2, x1]], m.lejeSnit)); // yderring
      akse.add(drX([[ri + 0.5, x0 + 3], [ro - 4.5, x0 + 3], [ro - 3, x1 - 3], [ri + 2.5, x1 - 3]], m.leje)); // ruller
    }

    // Tandhjulssættet: ringen med N ruller, stjernen med N − 1 tænder. Stjernens profil er indhyllingskurven af
    // rullerne set fra stjernen, mens den ruller rundt (vinkel θ om midten, drejning ψ = −θ/(N − 1)).
    const xS0 = X_SÆT;
    const xS1 = X_SÆT + L1;
    const rullePunkter: [number, number][] = [];
    for (let i = 0; i < 360; i++) {
      const θ = (i / 360) * 2 * Math.PI;
      const ψ = -θ / (N - 1);
      const cx = E * Math.cos(θ);
      const cy = E * Math.sin(θ);
      for (let k = 0; k < N; k++) {
        const v = (k * 2 * Math.PI) / N;
        const px = R_RULLE_KREDS * Math.cos(v) - cx;
        const py = R_RULLE_KREDS * Math.sin(v) - cy;
        rullePunkter.push([px * Math.cos(-ψ) - py * Math.sin(-ψ), px * Math.sin(-ψ) + py * Math.cos(-ψ)]);
      }
    }
    const stjerneForm = new T.Shape();
    const nα = 360;
    let rMaks = 0;
    for (let i = 0; i < nα; i++) {
      const α = (i / nα) * 2 * Math.PI;
      const ux = Math.cos(α);
      const uy = Math.sin(α);
      let ρ = R_RULLE_KREDS;
      for (const [qx, qy] of rullePunkter) {
        const b = ux * qx + uy * qy;
        const d = b * b - (qx * qx + qy * qy) + R_RULLE * R_RULLE;
        if (d >= 0 && b - Math.sqrt(d) > 0) ρ = Math.min(ρ, b - Math.sqrt(d));
      }
      ρ -= 0.3; // lille spillerum
      rMaks = Math.max(rMaks, ρ);
      if (i === 0) stjerneForm.moveTo(mm(ρ * ux), mm(ρ * uy));
      else stjerneForm.lineTo(mm(ρ * ux), mm(ρ * uy));
    }
    stjerneForm.closePath();
    stjerneForm.holes.push(hul(0, 0, 13)); // noter til kardanakslen
    // Ringen: hul til stjernens største udsving og lommer til rullerne
    const ringForm = new T.Shape().absarc(0, 0, mm(R_HUS), 0, 2 * Math.PI, false);
    const rHul = rMaks + E + 0.5;
    const hulPkt: [number, number][] = [];
    for (let i = 0; i < 420; i++) {
      const α = (i / 420) * 2 * Math.PI;
      const ux = Math.cos(α);
      const uy = Math.sin(α);
      let ρ = rHul;
      for (let k = 0; k < N; k++) {
        const v = (k * 2 * Math.PI) / N;
        const qx = R_RULLE_KREDS * Math.cos(v);
        const qy = R_RULLE_KREDS * Math.sin(v);
        const b = ux * qx + uy * qy;
        const d = b * b - (qx * qx + qy * qy) + (R_RULLE + 0.2) ** 2;
        if (d >= 0) ρ = Math.max(ρ, b + Math.sqrt(d));
      }
      hulPkt.push([ρ * ux, ρ * uy]);
    }
    const ringHul = new T.Path();
    [...hulPkt].reverse().forEach(([a, b], i) => (i ? ringHul.lineTo(mm(a), mm(b)) : ringHul.moveTo(mm(a), mm(b))));
    ringHul.closePath();
    ringForm.holes.push(ringHul);
    // Tandhjulssættet bygges to gange: i motoren (skåret) og som detalje set fra enden over motoren (helt)
    const sæt = (mStjerne: THREE.Material, mRing: THREE.Material, mRulle: THREE.Material) => {
      const g = new T.Group();
      g.add(tværFlade(ringForm, 0, L1, mRing));
      for (let k = 0; k < N; k++) {
        const v = (k * 2 * Math.PI) / N;
        const rulle = new T.Mesh(new T.CylinderGeometry(mm(R_RULLE), mm(R_RULLE), mm(L1), 32), mRulle);
        rulle.rotation.z = Math.PI / 2;
        rulle.position.set(mm(L1 / 2), mm(R_RULLE_KREDS * Math.sin(v)), mm(-R_RULLE_KREDS * Math.cos(v)));
        g.add(rulle);
      }
      const stjerneGruppe = new T.Group();
      const stjerneDrej = new T.Group();
      stjerneDrej.add(tværFlade(stjerneForm, 0, L1, mStjerne));
      stjerneGruppe.add(stjerneDrej);
      g.add(stjerneGruppe);
      return { g, stjerneGruppe, stjerneDrej };
    };
    const iMotor = sæt(m.roterende, m.staalSnit, m.staalSnit); // de forreste ruller skæres væk af snittet
    iMotor.g.position.x = mm(xS0);
    gruppe.add(iMotor.g);
    const DETALJE = { x: 40, y: 215 }; // detaljens midte over motoren
    const detalje = sæt(m.roterendeHel, m.leje, m.staal);
    detalje.g.rotation.y = -Math.PI / 2; // akslen mod beskueren: tandhjulsplanet (a, b) ses som (x, y)
    detalje.g.position.set(mm(DETALJE.x), mm(DETALJE.y), mm(-L1));
    gruppe.add(detalje.g);
    // Pladerne før og efter sættet
    akse.add(drX([[22, xS0 - PLADE], [R_HUS, xS0 - PLADE], [R_HUS, xS0], [22, xS0]], m.hus));
    akse.add(drX([[12, xS1], [R_HUS, xS1], [R_HUS, xS1 + PLADE], [12, xS1 + PLADE]], m.hus));

    // Endedækslet: set forfra et snit med hulrum til skiveventilen og kanaler op til portene; bagved et rundt bagstykke
    const xD0 = xS1 + PLADE;
    const xA = xD0 + 12;
    const xB = L - 14;
    const mørk = m.hus.clone();
    mørk.color.setHex(0x7d838c);
    const husBag = m.hus.clone();
    husBag.clippingPlanes = [new T.Plane(new T.Vector3(0, 0, -1), mm(-46))];
    const side = (pkt: [number, number][], z0: number, z1: number, mat: THREE.Material) => {
      const g = new T.ExtrudeGeometry(polygon(pkt), { depth: mm(z1 - z0), bevelEnabled: false });
      g.translate(0, 0, mm(z0));
      return new T.Mesh(g, mat);
    };
    const kv = 44; // hulrummets radius
    const dæksel = new T.Group();
    // Gods: under og til højre for hulrummet, mellem kanalerne og en smal kant til venstre for kanalen til A.
    // Kanalen til A går ned i hulrummets top; kanalen til B går ind fra hulrummets side.
    const xK = xD0 + 16; // hulrummets bagkant
    dæksel.add(side([[xD0, -R_HUS], [L - 8, -R_HUS], [L, -R_HUS + 8], [L, R_HUS - 8], [L - 8, R_HUS], [xB + 9, R_HUS], [xB + 9, 10], [xK, 10], [xK, -kv], [xD0, -kv]], -44, 6, m.hus));
    dæksel.add(side([[xK, 30], [xB - 9, 30], [xB - 9, R_HUS], [xA + 9, R_HUS], [xA + 9, kv], [xK, kv]], -44, 6, m.hus));
    dæksel.add(side([[xD0, kv], [xA - 9, kv], [xA - 9, R_HUS], [xD0, R_HUS]], -44, 6, m.hus));
    dæksel.add(side([[xD0 + 1, -R_HUS + 1], [L - 1, -R_HUS + 1], [L - 1, R_HUS - 1], [xD0 + 1, R_HUS - 1]], -46, -44, mørk));
    dæksel.add(side([[xD0, -R_HUS], [L - 8, -R_HUS], [L, -R_HUS + 8], [L, R_HUS - 8], [L - 8, R_HUS], [xD0, R_HUS]], -52, -46, m.hus));
    akse.add(drX([[0.01, xD0], [R_HUS, xD0], [R_HUS, L - 8], [R_HUS - 8, L], [0.01, L]], husBag, null));
    gruppe.add(dæksel);
    // Portbosse foroven (port A og B), skåret midt igennem
    for (const x of [xA, xB]) {
      const port = new T.Group();
      port.position.x = mm(x);
      const portLod = new T.Group();
      portLod.rotation.x = -Math.PI / 2;
      portLod.add(drej(T, ([[8, R_HUS - 6], [12.5, R_HUS - 6], [12.5, PORT_H], [8, PORT_H]] as [number, number][]).map(([r, y]) => [mm(r), mm(y)] as [number, number]), m.hus, { kile: FOR }));
      port.add(portLod);
      gruppe.add(port);
    }

    // Drejende dele: akslen med kile, kardanakslen, ventildrevet og skiveventilen
    const aksel = new T.Group();
    const akselAkse = new T.Group();
    akselAkse.rotation.y = Math.PI / 2;
    aksel.add(akselAkse);
    akselAkse.add(drej(T, ([[0.01, -L3], [R_AKSEL - 1, -L3], [R_AKSEL, -L3 + 1], [R_AKSEL, 2], [24, 4], [24, 80], [14, 80], [14, 60], [0.01, 60]] as [number, number][]).map(([r, x]) => [mm(r), mm(x)] as [number, number]), m.roterende));
    const kile = new T.Mesh(new T.BoxGeometry(mm(60), mm(6), mm(12)), m.roterende);
    kile.position.set(mm(-L3 + 40), mm(R_AKSEL + 2), 0);
    aksel.add(kile);
    gruppe.add(aksel);
    const stang = (r: number, rHoved: number, lHoved: number, mat: THREE.Material) => {
      const g = new T.Group();
      const krop = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), 1, 24), mat);
      const for1 = new T.Mesh(new T.CylinderGeometry(mm(rHoved), mm(rHoved), mm(lHoved), 24), mat);
      const for2 = for1.clone();
      g.add(krop, for1, for2);
      return { g, krop, for1, for2 };
    };
    const kardan = stang(9, 13, 12, m.roterende);
    const ventildrev = stang(5, 9, 8, m.roterende);
    gruppe.add(kardan.g, ventildrev.g);
    const op = new T.Vector3(0, 1, 0);
    const sætMellem = (st: ReturnType<typeof stang>, a: THREE.Vector3, b: THREE.Vector3) => {
      const mid = a.clone().add(b).multiplyScalar(0.5);
      const ret = b.clone().sub(a);
      const l = ret.length();
      st.g.position.copy(mid);
      st.g.quaternion.setFromUnitVectors(op, ret.normalize());
      st.krop.scale.y = l;
      const h = (st.for1.geometry as THREE.CylinderGeometry).parameters.height;
      st.for1.position.y = -l / 2 + h / 2;
      st.for2.position.y = l / 2 - h / 2;
    };
    const skiveForm = new T.Shape().absarc(0, 0, mm(kv - 3), 0, 2 * Math.PI, false);
    for (let i = 0; i < 12; i++) {
      const v = (i * 2 * Math.PI) / 12;
      skiveForm.holes.push(hul(30 * Math.cos(v), 30 * Math.sin(v), 4.5));
    }
    const skive = tværFlade(skiveForm, 0, 12, m.roterende);
    const skiveGruppe = new T.Group();
    skiveGruppe.position.x = mm(xD0 + 2);
    skiveGruppe.add(skive);
    gruppe.add(skiveGruppe);

    const stil = (φ: number) => {
      const θ = -(N - 1) * φ; // stjernens kredsløb; den drejer selv φ
      // Kredsløbet i tandhjulsplanet (a, b) = (E cos θ, E sin θ), hvor a = −z og b = y som i formene
      const cy = E * Math.sin(θ);
      const cz = -E * Math.cos(θ);
      for (const st of [iMotor, detalje]) {
        st.stjerneGruppe.position.set(0, mm(cy), mm(cz));
        st.stjerneDrej.rotation.x = φ;
      }
      aksel.rotation.x = φ;
      skiveGruppe.rotation.x = φ;
      sætMellem(kardan, new T.Vector3(mm(66), 0, 0), new T.Vector3(mm(xS0 + L1 * 0.45), mm(cy), mm(cz)));
      sætMellem(ventildrev, new T.Vector3(mm(xS0 + L1 * 0.55), mm(cy), mm(cz)), new T.Vector3(mm(xD0 + 6), 0, 0));
    };
    stil(0);

    // Olien: ind i port A og ned til skiveventilen, ud fra skiveventilen og op gennem port B
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const ind = P([[xA, 170, -6], [xA, PORT_H, -6], [xA, 50, -6], [xD0 + 8, 36, -6], [xD0 + 8, 20, -6]]);
    const ud = P([[xD0 + 8, -20, -6], [xD0 + 13, 0, -6], [xK + 6, 20, -6], [xB, 22, -6], [xB, 45, -6], [xB, PORT_H, -6], [xB, 170, -6]]);
    const sInd = strømbånd(T, [ind], { start: TRYKFARVER.høj, radius: mm(4), fart: 0.25, antal: 8, opacitet: 0.9 });
    const sUd = strømbånd(T, [ud], { start: TRYKFARVER.lav, radius: mm(4), fart: 0.25, antal: 10, opacitet: 0.9 });
    gruppe.add(sInd.gruppe, sUd.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        hm_aksel: p(-L3 + 20, 15),
        hm_leje: p(16, 32),
        hm_taet: p(-7, 25),
        hm_kardan: p(85, -5),
        hm_stjerne: p(DETALJE.x, DETALJE.y - 25),
        hm_ring: p(DETALJE.x, DETALJE.y + 58),
        hm_detalje: p(xS0 + L1 / 2, -25),
        hm_ventildrev: p(xS1 + 6, -1.5),
        hm_ventil: p(xD0 + 8, -35),
        hm_flange: p(9, -FLANGE / 2 + 6),
        hm_hus: p(40, R_HUS - 5),
        hm_daeksel: p(xB + 10.2, PORT_H - 2),
        hydmotor: p(-L3 + 5, R_AKSEL - 1),
        'hyd-tryk': p(xA, 120, -6),
        hm_kamre: p(DETALJE.x + R_RULLE_KREDS * Math.cos((4 * Math.PI) / N), DETALJE.y + R_RULLE_KREDS * Math.sin((4 * Math.PI) / N)), // på en rulle i detaljen
      },
      lagObjekter: { tryk: [sInd.gruppe, sUd.gruppe] },
      kamera: { position: [0.7, 1.05, 3.0], mål: [0.25, 0.42, 0] },
      opdater(t) {
        stil(t * 0.6);
        sInd.opdater(t);
        sUd.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        A: { punkt: p(xA, PORT_H), retning: new T.Vector3(0, 1, 0), dn: 20 },
        B: { punkt: p(xB, PORT_H), retning: new T.Vector3(0, 1, 0), dn: 20 },
      },
    };
  },
};

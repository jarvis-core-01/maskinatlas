// Varmtvandsbeholder: METRO THERM fjernvarmebeholder model 110 (type 6440, rør ned), tegnet efter METRO THERMs bruger- og
// installatørvejledning 08010-2302: måltegningen og måltabellen (højde, bredde, dybde, tilslutningernes placering og
// længde, ophængsbeslagets huller), snittegningen (beholder med kuplede ender, spiral i den nederste del, dykrør fra
// bundflangen), de tekniske data (volumen, spiralens hedeflade og tilslutninger, tryk, ydelse) og teksten (emaljeret
// stål med magnesiumanode i bundflangen, dykrør med termostatventilens føler i toppen, plastrør i varmtvandstilslutningen,
// nylonbøsning i koldtvandstilslutningen, cirkulationsmuffe i toppen under isoleringen, låge i bunden).
// Beholderens diameter og endernes højde er regnet ud fra volumenet; spiralens rør, diameter og stigning ud fra
// hedefladen og snittegningen.
// y er op fra kappens bund, x er bredden, z er dybden med væggen bagved (z < 0). Den forreste halvdel (z > 0) er
// skåret væk.
import type * as THREE from 'three';
import { drej, strømbånd } from './dele';
import type { Komponent, Model } from './typer';

// Fra måltabellen og de tekniske data for model 110. Mål i mm.
const H = 1030; // kappens højde (a)
const STUDS = 40; // tilslutningernes længde under bunden (a1)
const B = 460; // bredde (c) og dybde (b)
const D_AD = 300; // afstanden mellem spiralens tilslutninger (d)
const E_BC = 100; // afstanden mellem varmt og koldt vand (e)
const F_BC = 70; // varmt og koldt vand fra væggen (f)
const G_AD = 230; // spiralens tilslutninger fra væggen (g)
const H_HUL = 175; // ophængshullerne under toppen (h)
const I_HUL = 255; // afstanden mellem ophængshullerne (i)
// Antaget
const R_B = 190; // beholderens indre radius
const T_B = 3;
const K = 67; // endernes indre højde (halvellipse); giver volumenet sammen med cylinderen
const Y_B0 = 75; // beholderens yderste bund over kappens bund
const D_SPIRAL = 17.2; // rørets yderdiameter, antaget efter spiralens tilslutning på tre ottendedele tomme
const R_SPIRAL = 115; // spiralens middelradius
const STIGNING = 20.5;
const VINDINGER = 25.5; // så begge ender vender mod tilslutningerne
const Y_SPIRAL1 = 700; // spiralens top; spiralen sidder i den nederste del som på snittegningen
const T_KAPPE = 1.5;

export const varmtvandsbeholder: Komponent = {
  id: 'varmtvandsbeholder',
  titel: 'Varmtvandsbeholder',
  beskrivelse: 'Fjernvarmebeholder til væghængning, skåret igennem forfra. Fjernvarmevandet løber gennem en spiral i den nederste del af beholderen og varmer brugsvandet omkring den. Koldt vand kommer ind i bunden, og det varme vand tages øverst gennem et rør, fordi det varmeste vand lægger sig øverst. En termostatventil med føleren i dykrøret styrer fjernvarmevandet.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'Bruger- og installatørvejledning, METRO fjern- og centralvarmebeholdere model 60, 110 og 160',
    udgiver: 'METRO THERM',
    udgave: '08010-2302',
    url: 'https://www.metrotherm.dk/download/18.54368f7f186f220725e381c/1684242239222/Fjernvarmebeholder-Centralvarmebeholder-model-60-110-160-Manual-08010-2302.pdf',
    model: 'Model 110, type 6440 (rør ned)',
    maal: [
      'Højde, bredde og dybde, tilslutningernes placering og længde under bunden og ophængshullernes afstand og placering (måltegningen og måltabellen)',
      'Volumen, spiralens hedeflade og rørforbindelser, prøve- og driftstryk for beholder og spiral, flow og ydelse (de tekniske data)',
      'Emaljeret stål med magnesiumanode i bundflangen, dykrør med føleren i toppen, plastrør i varmtvandstilslutningen, nylonbøsning i koldtvandstilslutningen, cirkulationsmuffe i toppen under isoleringen og låge i bunden (teksten og snittegningen)',
    ],
    antaget: [
      'Beholderens diameter, godstykkelse og endernes form er antaget og afstemt efter volumenet',
      'Spiralens rør, diameter, stigning og antal vindinger er antaget efter hedefladen og snittegningen',
      'Flangens, anodens, dykrørets og rørenes mål, isoleringens tykkelse og beslaget er antaget',
      'Kappens tykkelse, lågen, propperne, muffen, nylonbøsningen og pladen over indløbet er tegnet med antagne mål; tilslutningerne er tegnet som rør gennem bunden',
    ],
    stykliste: 'Måltegningen, snittegningen og teksten',
  },
  dele: [
    { navn: 'Beholder af emaljeret stål', label: 'vv_beholder' },
    { navn: 'Varmespiral', label: 'vv_spiral' },
    { navn: 'Varmtvandsrør af plast', label: 'vv_varmt' },
    { navn: 'Koldtvandstilgang med nylonbøsning', label: 'vv_koldt' },
    { navn: 'Bundflange', label: 'vv_flange' },
    { navn: 'Magnesiumanode', label: 'vv_anode' },
    { navn: 'Dykrør til føleren', label: 'vv_dykroer' },
    { navn: 'Isolering og kappe', label: 'vv_isolering' },
  ],
  labels: [
    { id: 'vv_beholder', lag: 'dele', gruppe: 'Varmtvandsbeholder', navn: 'Beholder', def: 'Beholderen af stål er emaljeret indvendig, så brugsvandet ikke tærer den. Den holder vandværkets tryk. Foroven sidder en muffe, hvor man kan tilslutte en cirkulationsledning.' },
    { id: 'vv_spiral', lag: 'dele', gruppe: 'Varmtvandsbeholder', navn: 'Varmespiral', def: 'Fjernvarmevandet løber ind foroven i spiralen og ud forneden og afgiver varmen til brugsvandet omkring den. Spiralen tåler et højere tryk end beholderen.' },
    { id: 'vv_varmt', lag: 'dele', gruppe: 'Varmtvandsbeholder', navn: 'Varmtvandsrør', def: 'Det varme vand tages øverst i beholderen gennem et plastrør, fordi det varmeste vand lægger sig øverst. Røret beskytter samtidig emaljen ved tilslutningen.' },
    { id: 'vv_koldt', lag: 'dele', gruppe: 'Varmtvandsbeholder', navn: 'Koldtvandstilgang', def: 'Det kolde vand kommer ind i bunden gennem en bøsning af nylon, der beskytter emaljen.' },
    { id: 'vv_flange', lag: 'dele', gruppe: 'Varmtvandsbeholder', navn: 'Bundflange', def: 'Gennem flangen i bunden kan beholderen afkalkes og efterses, når lågen i kappen er taget af. I flangen sidder anoden og dykrøret.' },
    { id: 'vv_anode', lag: 'dele', gruppe: 'Varmtvandsbeholder', navn: 'Magnesiumanode', def: 'Anoden tæres i stedet for stålet, hvor emaljen har små fejl. Man måler anodestrømmen for at se, om der er nok anode tilbage.' },
    { id: 'vv_dykroer', lag: 'dele', gruppe: 'Varmtvandsbeholder', navn: 'Dykrør', def: 'Føleren til termostatventilen sidder øverst i dykrøret. Ventilen åbner for fjernvarmevandet, når brugsvandet er blevet for koldt.' },
    { id: 'vv_isolering', lag: 'dele', gruppe: 'Varmtvandsbeholder', navn: 'Isolering', def: 'Isoleringen hele vejen rundt holder varmetabet nede, og en kappe dækker den. Beholderen hænger på væggen i et beslag, og rørene til spiralen og brugsvandet går ned gennem bunden.' },
    { id: 'vv_fv', lag: 'tryk', navn: 'Fjernvarmevand', def: 'Fjernvarmevandet løber ind foroven i spiralen og afkøles på vej ned, mens brugsvandet varmes. Jo koldere det løber tilbage til værket, jo bedre er varmen udnyttet.' },
    { id: 'vv_bv', lag: 'tryk', navn: 'Brugsvand', def: 'Når der tappes varmt vand, skubber det kolde vand, der kommer ind i bunden, det varme vand ud foroven gennem varmtvandsrøret.' },
    { id: 'vv_V', lag: 'effekt', navn: 'Volumen', symbol: 'V', enhed: 'l', def: 'Den mængde brugsvand, beholderen rummer. Når den er tappet, skal spiralen varme den op igen.' },
    { id: 'vv_P', lag: 'effekt', navn: 'Ydelse', symbol: 'P', enhed: 'kW', def: 'Den varme, spiralen overfører ved det opgivne fjernvarmeflow. Den bestemmer, hvor hurtigt beholderen bliver varm igen.' },
    { id: 'vv_p', lag: 'effekt', navn: 'Driftstryk', symbol: 'p', enhed: 'bar', def: 'Det største tryk, beholderen og spiralen hver især må have i drift. Sikkerhedsventilen på koldtvandssiden åbner, før beholderens tryk bliver for højt.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 140; // 1 enhed = 140 mm
    const mmP = (pkt: [number, number][]) => pkt.map(([a, b]) => [mm(a), mm(b)] as [number, number]);
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const mat = (farve: number, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, roughness: 0.5, metalness: 0.3, side: T.DoubleSide, clippingPlanes: snit, ...ekstra });
    const emalje = mat(0x2c3a52, { metalness: 0.2, roughness: 0.35 });
    const stål = mat(0x6d7279, { metalness: 0.5, roughness: 0.4 });
    const rustfri = mat(0xc4cad1, { metalness: 0.75, roughness: 0.25 });
    const messing = mat(0xc9a64a, { metalness: 0.6 });
    const kappe = mat(0xf0f0ec, { metalness: 0.1, roughness: 0.45 });
    const pur = mat(0xe3c35a, { metalness: 0.02, roughness: 0.9 });
    const plast = mat(0xf4f4f0, { metalness: 0.02, roughness: 0.6 });
    const magnesium = mat(0xa7adb2, { metalness: 0.3, roughness: 0.8 });
    const sort = mat(0x24262a, { metalness: 0.05, roughness: 0.7 });
    const gruppe = new T.Group();

    const lodret = (profil: [number, number][], m: THREE.Material, x = 0, z = 0, seg = 64) => {
      const g = new T.Group();
      g.rotation.x = -Math.PI / 2;
      g.position.set(mm(x), 0, mm(z));
      g.add(drej(T, mmP(profil), m, { segmenter: seg }));
      gruppe.add(g);
      return g;
    };
    // Et rør (åben cylinder) mellem to punkter
    const v = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    const rør = (a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material) => {
      const l = a.distanceTo(b);
      const me = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), l, 20, 1, true), m);
      me.position.copy(a).add(b).multiplyScalar(0.5);
      me.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      me.userData.åben = true;
      gruppe.add(me);
      return me;
    };
    // Kappens plan: flad bagside mod væggen og halvrund forside
    const dPlan = (R: number): [number, number][] => {
      const pkt: [number, number][] = [[-R, -R], [R, -R]];
      for (let i = 0; i <= 32; i++) {
        const a = (i / 32) * Math.PI;
        pkt.push([R * Math.cos(a), R * Math.sin(a)]);
      }
      return pkt;
    };
    // Vandret plade med formen givet i (x, z), tykkelse fra y0 til y1
    const pladeY = (ydre: [number, number][], huller: THREE.Path[], y0: number, y1: number, m: THREE.Material) => {
      const pkt = ydre.map(([x, z]) => new T.Vector2(mm(x), mm(-z)));
      if (T.ShapeUtils.isClockWise(pkt)) pkt.reverse();
      const s = new T.Shape(pkt);
      s.holes.push(...huller);
      const me = new T.Mesh(new T.ExtrudeGeometry(s, { depth: mm(y1 - y0), bevelEnabled: false, curveSegments: 24 }), m);
      me.rotation.x = -Math.PI / 2;
      me.position.y = mm(y0);
      gruppe.add(me);
      return me;
    };
    const hul = (x: number, z: number, r: number) => new T.Path().absarc(mm(x), mm(-z), mm(r), 0, Math.PI * 2, true);
    const hulPlan = (R: number) => {
      const pkt = dPlan(R).map(([x, z]) => new T.Vector2(mm(x), mm(-z)));
      if (!T.ShapeUtils.isClockWise(pkt)) pkt.reverse();
      return new T.Path(pkt);
    };

    // Beholderen: cylinder med halvelliptiske ender, hul i bunden til flangen og i toppen til cirkulationsmuffen
    const R_Y = R_B + T_B;
    const K_Y = K + T_B;
    const yC0 = Y_B0 + K_Y; // cylinderens nederste ende
    const yC1 = H - Y_B0 - K_Y;
    const yTopY = H - Y_B0;
    const bund = (r: number, R: number, k: number) => yC0 - k * Math.sqrt(Math.max(0, 1 - (r / R) ** 2));
    const top = (r: number, R: number, k: number) => yC1 + k * Math.sqrt(Math.max(0, 1 - (r / R) ** 2));
    const R_FLANGE_HUL = 65;
    const R_MUFFE = 14;
    const profil = (R: number, k: number): [number, number][] => {
      const pkt: [number, number][] = [];
      for (let i = 0; i <= 16; i++) {
        const r = R_FLANGE_HUL + (R - R_FLANGE_HUL) * Math.sin((i / 16) * (Math.PI / 2));
        pkt.push([r, bund(r, R, k)]);
      }
      for (let i = 16; i >= 0; i--) {
        const r = R_MUFFE + (R - R_MUFFE) * Math.sin((i / 16) * (Math.PI / 2));
        pkt.push([r, top(r, R, k)]);
      }
      return pkt;
    };
    const ydre = profil(R_Y, K_Y);
    const indre = profil(R_B, K);
    lodret([...ydre, ...indre.slice().reverse()], emalje, 0, 0, 96);
    const yBundY = (r: number) => bund(r, R_Y, K_Y);
    const yInde = (r: number) => bund(r, R_B, K);
    // Bundflangen med anoden og dykrøret
    const yFl1 = yBundY(R_FLANGE_HUL) - 1;
    lodret([[0, yFl1 - 12], [80, yFl1 - 12], [80, yFl1], [R_FLANGE_HUL - 1, yFl1], [R_FLANGE_HUL - 1, yInde(R_FLANGE_HUL) + 2], [0, yInde(R_FLANGE_HUL) + 2]], stål);
    const yFlTop = yInde(R_FLANGE_HUL) + 2;
    lodret([[0, yFlTop], [11, yFlTop], [11, 470], [8, 480], [0, 480]], magnesium, 30, 0, 32); // anoden
    const yDykTop = 870;
    rør(v(-30, yFlTop, 0), v(-30, yDykTop, 0), 8.5, rustfri); // dykrøret
    lodret([[0, yDykTop - 2], [8.5, yDykTop - 2], [8.5, yDykTop], [0, yDykTop]], rustfri, -30, 0, 24);
    // Cirkulationsmuffen foroven med prop
    lodret([[R_MUFFE - 3, top(R_MUFFE, R_B, K) - 4], [R_MUFFE, top(R_MUFFE, R_B, K) - 4], [R_MUFFE, top(R_MUFFE, R_Y, K_Y)], [R_MUFFE + 4, top(R_MUFFE, R_Y, K_Y)], [R_MUFFE + 4, yTopY + 22], [R_MUFFE - 3, yTopY + 22]], messing, 0, 0, 32);
    lodret([[0, yTopY + 14], [R_MUFFE - 3, yTopY + 14], [R_MUFFE - 3, yTopY + 26], [0, yTopY + 26]], messing, 0, 0, 24);

    // Spiralen: rør fra tilslutningen ind, op til toppen af spiralen, ned i vindinger og ud til tilslutningen ud
    const rS = D_SPIRAL / 2;
    const xA = -D_AD / 2;
    const xD = D_AD / 2;
    const zAD = -B / 2 + G_AD; // midt i planen
    const ySpiral0 = Y_SPIRAL1 - VINDINGER * STIGNING;
    rør(v(xA, -STUDS, zAD), v(xA, Y_SPIRAL1, zAD), rS, stål);
    rør(v(xA, Y_SPIRAL1, zAD), v(-R_SPIRAL, Y_SPIRAL1, zAD), rS, stål);
    const spiralPkt: THREE.Vector3[] = [];
    const n = Math.round(VINDINGER * 40);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const a = Math.PI + t * VINDINGER * 2 * Math.PI;
      spiralPkt.push(v(R_SPIRAL * Math.cos(a), Y_SPIRAL1 - t * VINDINGER * STIGNING, zAD - R_SPIRAL * Math.sin(a)));
    }
    const spiral = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(spiralPkt), n * 2, mm(rS), 10, false), stål);
    spiral.userData.åben = true;
    gruppe.add(spiral);
    rør(v(R_SPIRAL, ySpiral0, zAD), v(xD, ySpiral0, zAD), rS, stål);
    rør(v(xD, ySpiral0, zAD), v(xD, -STUDS, zAD), rS, stål);
    // Varmt vand: plastrør fra toppen ned til tilslutningen; koldt vand: kort rør med nylonbøsning ind i bunden
    const zBC = -B / 2 + F_BC;
    const xB = -E_BC / 2;
    const xC = E_BC / 2;
    const rBC = 13.5;
    const yVarmTop = 880;
    rør(v(xB, -STUDS, zBC), v(xB, yBundY(Math.hypot(xB, zBC)) - 2, zBC), rBC, stål);
    rør(v(xB, yBundY(Math.hypot(xB, zBC)) - 2, zBC), v(xB, yVarmTop, zBC), 11, plast);
    rør(v(xC, -STUDS, zBC), v(xC, yInde(Math.hypot(xC, zBC)) + 25, zBC), rBC, stål);
    lodret([[rBC, yBundY(Math.hypot(xC, zBC)) - 4], [rBC + 3, yBundY(Math.hypot(xC, zBC)) - 4], [rBC + 3, yInde(Math.hypot(xC, zBC)) + 6], [rBC, yInde(Math.hypot(xC, zBC)) + 6]], plast, xC, zBC, 32); // nylonbøsningen
    lodret([[0, yInde(Math.hypot(xC, zBC)) + 30], [18, yInde(Math.hypot(xC, zBC)) + 30], [18, yInde(Math.hypot(xC, zBC)) + 33], [0, yInde(Math.hypot(xC, zBC)) + 33]], stål, xC, zBC, 32); // pladen over indløbet

    // Kappen: væg, top med prop over cirkulationsmuffen, bund med huller til rørene og låge under flangen
    pladeY(dPlan(B / 2), [hulPlan(B / 2 - T_KAPPE)], 0, H, kappe);
    pladeY(dPlan(B / 2 - T_KAPPE), [hul(0, 0, 30)], H - T_KAPPE, H, kappe);
    lodret([[0, H - T_KAPPE - 8], [30, H - T_KAPPE - 8], [30, H], [34, H], [34, H + 2], [0, H + 2]], sort, 0, 0, 32); // proppen
    const rørHuller = [hul(xA, zAD, 12), hul(xD, zAD, 12), hul(xB, zBC, 17), hul(xC, zBC, 17), hul(0, 0, 95)];
    pladeY(dPlan(B / 2 - T_KAPPE), rørHuller, 0, T_KAPPE, kappe);
    lodret([[0, -T_KAPPE], [97, -T_KAPPE], [97, 0], [0, 0]], kappe, 0, 0, 48); // lågen
    // Isoleringen fylder rummet mellem kappe og beholder, undtagen rummet over lågen ind til flangen; den tegnes uden
    // snitflade, så rørene ses igennem den
    const R_LÅGE = 97;
    const isoProfil: [number, number][] = [[R_LÅGE, T_KAPPE + 0.5], [B / 2 - T_KAPPE - 0.5, T_KAPPE + 0.5], [B / 2 - T_KAPPE - 0.5, H - T_KAPPE - 0.5], [0, H - T_KAPPE - 0.5]];
    for (let i = 0; i <= 16; i++) {
      const r = (R_Y + 0.5) * Math.sin((i / 16) * (Math.PI / 2));
      isoProfil.push([r, top(r, R_Y + 0.5, K_Y + 0.5)]);
    }
    for (let i = 16; i >= 0; i--) {
      const r = R_LÅGE + (R_Y + 0.5 - R_LÅGE) * Math.sin((i / 16) * (Math.PI / 2));
      isoProfil.push([r, bund(r, R_Y + 0.5, K_Y + 0.5)]);
    }
    const iso = lodret(isoProfil, pur, 0, 0, 96);
    iso.traverse((o) => (o.userData.åben = true));
    const rI = B / 2 - T_KAPPE - 0.5;
    for (const s of [-1, 1]) {
      const hjørne: [number, number][] = [[s * rI, 0], [s * rI, -rI]];
      for (let i = 0; i <= 16; i++) {
        const a = -Math.PI / 2 + (i / 16) * (Math.PI / 2);
        hjørne.push([s * rI * Math.cos(a), rI * Math.sin(a)]);
      }
      pladeY(hjørne, [], T_KAPPE + 0.5, H - T_KAPPE - 0.5, pur).userData.åben = true;
    }
    // Ophængsbeslaget bag på kappen med de to huller
    const yBeslag = H - H_HUL;
    const beslag = new T.Shape([new T.Vector2(mm(-160), mm(yBeslag - 40)), new T.Vector2(mm(160), mm(yBeslag - 40)), new T.Vector2(mm(160), mm(yBeslag + 40)), new T.Vector2(mm(-160), mm(yBeslag + 40))]);
    for (const s of [-1, 1]) beslag.holes.push(new T.Path().absarc(mm((s * I_HUL) / 2), mm(yBeslag), mm(6), 0, Math.PI * 2, true));
    const beslagMesh = new T.Mesh(new T.ExtrudeGeometry(beslag, { depth: mm(3), bevelEnabled: false, curveSegments: 16 }), stål);
    beslagMesh.position.z = mm(-B / 2 - 3);
    gruppe.add(beslagMesh);

    // Vandet (laget "tryk"): fjernvarmevandet gennem spiralen, koldt vand ind og varmt vand ud
    const varm = 0xe0452b;
    const kold = 0x2f6fe0;
    const P = (pkt: THREE.Vector3[]) => pkt.map((p) => [p.x, p.y, p.z] as [number, number, number]);
    const fvPkt = [v(xA, -STUDS - 30, zAD), v(xA, Y_SPIRAL1 - 30, zAD), v(xA + 10, Y_SPIRAL1, zAD), ...spiralPkt.filter((_, i) => i % 4 === 0), v(xD - 10, ySpiral0, zAD), v(xD, ySpiral0 - 30, zAD), v(xD, -STUDS - 30, zAD)];
    const fv = strømbånd(T, [P(fvPkt)], { start: varm, slut: kold, radius: mm(5), fart: 0.25, antal: 30, opacitet: 0.9 });
    const yInd = yInde(Math.hypot(xC, zBC));
    // Koldt vand ind i bunden og ud under pladen; varmt vand ind i røret foroven og ned til tilslutningen
    const kv = strømbånd(T, [P([v(xC, -STUDS - 30, zBC), v(xC, yInd + 22, zBC), v(xC + 25, yInd + 28, zBC + 25), v(xC + 70, yInd + 34, zBC + 60)])], {
      start: kold, radius: mm(5), fart: 0.4, antal: 6, opacitet: 0.9,
    });
    const vv = strømbånd(T, [P([v(xB + 40, yVarmTop - 40, zBC + 50), v(xB + 10, yVarmTop + 6, zBC + 10), v(xB, yVarmTop - 20, zBC), v(xB, -STUDS - 30, zBC)])], {
      start: varm, radius: mm(5), fart: 0.4, antal: 8, opacitet: 0.9,
    });
    const lagTryk = new T.Group();
    lagTryk.add(fv.gruppe, kv.gruppe, vv.gruppe);
    gruppe.add(lagTryk);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    return {
      gruppe,
      ankre: {
        vv_beholder: p(-R_Y, 640, 0),
        vv_spiral: p(R_SPIRAL + rS, 520, 0),
        vv_varmt: p(xB, 720, zBC + 11),
        vv_koldt: p(xC + rBC, 40, zBC),
        vv_flange: p(80, yFl1 - 6, 0),
        vv_anode: p(30 + 11, 360, 0),
        vv_dykroer: p(-30 - 8.5, 820, 0),
        vv_isolering: p(R_Y + 18, 320, 0),
        vv_fv: p(xA, 300, zAD),
        vv_bv: p(xC, -20, zBC),
        vv_V: p(0, 640, -120),
        vv_P: p(-R_SPIRAL - rS, 420, 0),
        vv_p: p(xB, -20, zBC),
      },
      lagObjekter: { tryk: [lagTryk] },
      kamera: { position: [4.4, 5.2, 12.6], mål: [0, 3.4, -0.4] },
      opdater(t) {
        fv.opdater(t);
        kv.opdater(t);
        vv.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

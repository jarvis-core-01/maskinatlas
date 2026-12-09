// Køletårn (åbent modstrømstårn af glasfiberarmeret plast) Cooling Tower Systems T-240, tegnet efter CTS' Engineering
// Brochure for T-2 og T-3-modellerne: måltabellen (højde, diameter, rørtilslutninger for indløb, udløb, overløb,
// bundaftapning og automatisk påfylder, ventilatorens diameter, motoreffekt, luftmængde og nominel vandstrøm),
// fundamentstabellen (fundamentets cirkel, ankerbolte, vægt og pumpens løftehøjde), lydtabellen og beskrivelsen med
// snittegningen (kappe og bassin af glasfiberarmeret plast, luftindtag af PVC-gitter, fyld af prægede PVC-plader,
// sprinklerhoved på aksel af rustfrit stål, ventilator af aluminium med direkte træk, stige). Højderne inde i tårnet og
// kappens form er antaget efter snittegningen.
// Tårnets akse er y, y = 0 er fundamentet. Kvarteret mod beskueren (x > 0 og z > 0) er skåret væk; sprinkleren,
// ventilatoren og motoren er vist hele, så man ser dem dreje.
import type * as THREE from 'three';
import { drej, strømbånd, type Kile } from './dele';
import type { Komponent, Model } from './typer';

const TOMME = 25.4;
// Fra måltabellen (T-240). Mål i mm.
const H = 74.5 * TOMME; // højden
const R = (71.625 * TOMME) / 2; // bassinets radius
const R_VENT = (38.25 * TOMME) / 2; // ventilatorens radius
const R_RØR = (2.875 * TOMME) / 2; // indløb og udløb, to en halv tomme (rørets ydre radius)
const R_FUND = (57.875 * TOMME) / 2; // fundamentets cirkel
// Antaget efter snittegningen
const Y_KANT = 312; // bassinets kant
const Y_VAND = 240; // vandstanden i bassinet
const Y_KAPPE = 540; // kappens underkant over luftindtaget
const Y_FYLD0 = 600;
const Y_FYLD1 = 1080;
const Y_ARM = 1165; // sprinklerrørene
const Y_VENT = 1620; // ventilatoren
const Y_TOP = 1700; // ventilatorhusets top
const R_KAPPE = 888;
const R_HUS = R_VENT + 42; // ventilatorhuset

export const koeletaarn: Komponent = {
  id: 'koeletaarn',
  titel: 'Køletårn',
  beskrivelse: 'Åbent køletårn med modstrøm, skåret op i et kvarter. Det varme vand pumpes op gennem standrøret til et sprinklerhoved, der drejer rundt og fordeler vandet ud over fyldet. Ventilatoren foroven suger luft ind forneden og op gennem fyldet mod det faldende vand. En lille del af vandet fordamper, og resten falder afkølet ned i bassinet.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'Engineering Brochure, T-2 & T-3 Models',
    udgiver: 'Cooling Tower Systems, Inc.',
    udgave: 'Engineering Brochure (udateret)',
    url: 'https://cdn.shopify.com/s/files/1/1501/2204/files/Engineering_Brochure.pdf',
    model: 'T-240',
    maal: [
      'Højden og diameteren, rørtilslutningerne for indløb, udløb, overløb, bundaftapning og automatisk påfylder, ventilatorens diameter, motorens effekt, luftmængden og den nominelle vandstrøm (måltabellen)',
      'Fundamentets cirkel, antallet af ankerbolte, vægten tør og i drift og pumpens løftehøjde (fundamentstabellen)',
      'Kappe og bassin af glasfiberarmeret plast, luftindtag med gitter af PVC, fyld af prægede PVC-plader, sprinklerhoved på aksel af rustfrit stål, ventilator af aluminium med direkte træk og stige (beskrivelsen og snittegningen)',
      'Lydtrykket i tre målepunkter omkring tårnet (lydtabellen)',
    ],
    antaget: [
      'Højderne for bassin, vandstand, luftindtag, fyld, sprinklerrør og ventilator og kappens form er antaget efter snittegningen',
      'Antallet af vinger, sprinklerrør og stolper, motorens størrelse, fødderne og placeringen af indløb, udløb, påfylder, overløb og bundaftapning er antaget',
      'Vandfilmen på fyldet er ikke vist; dråberne er vist i det bortskårne kvarter',
    ],
    stykliste: 'Beskrivelsen og snittegningen i brochuren',
  },
  dele: [
    { navn: 'Kappe', label: 'kt_kappe' },
    { navn: 'Bassin', label: 'kt_bassin' },
    { navn: 'Luftindtag med gitter', label: 'kt_luftindtag' },
    { navn: 'Stige', label: 'kt_stige' },
    { navn: 'Automatisk påfylder', label: 'kt_paafylder' },
    { navn: 'Overløb og bundaftapning', label: 'kt_overloeb' },
    { navn: 'Standrør', label: 'kt_standroer' },
    { navn: 'Sprinklerhoved med rør', label: 'kt_sprinkler' },
    { navn: 'Fyld', label: 'kt_fyld' },
    { navn: 'Ventilator', label: 'kt_ventilator' },
    { navn: 'Motor', label: 'kt_motor' },
  ],
  labels: [
    { id: 'kt_kappe', lag: 'dele', gruppe: 'Tårn og bassin', navn: 'Kappe', def: 'Kappen af glasfiberarmeret plast er rund, så vindretningen ikke betyder noget for luftindtaget. Panelerne er boltet sammen med rustfri bolte og kan tages af ved rengøring.' },
    { id: 'kt_bassin', lag: 'dele', gruppe: 'Tårn og bassin', navn: 'Bassin', def: 'Bassinet af glasfiberarmeret plast samler det afkølede vand. Et stort udløbsrør tager vandet fra bunden ud til anlægget.' },
    { id: 'kt_luftindtag', lag: 'dele', gruppe: 'Tårn og bassin', navn: 'Luftindtag', def: 'Luften kommer ind hele vejen rundt mellem bassinet og kappen. Gitteret af PVC holder blade og andet ude og kan tages af, så man kan komme til bassinet.' },
    { id: 'kt_stige', lag: 'dele', gruppe: 'Tårn og bassin', navn: 'Stige', def: 'Stigen giver adgang til ventilatoren og sprinklerne ved eftersyn.' },
    { id: 'kt_paafylder', lag: 'dele', gruppe: 'Tårn og bassin', navn: 'Automatisk påfylder', def: 'En svømmerventil fylder vand på, når vandstanden i bassinet falder, fordi noget af vandet er fordampet eller revet med af luften.' },
    { id: 'kt_overloeb', lag: 'dele', gruppe: 'Tårn og bassin', navn: 'Overløb', def: 'Overløbet leder vandet væk, hvis bassinet bliver for fuldt. Bundaftapningen bruges, når bassinet skal tømmes og renses.' },
    { id: 'kt_standroer', lag: 'dele', gruppe: 'Fordeling og ventilator', navn: 'Standrør', def: 'Pumpen trykker det varme vand ind forneden og op gennem standrøret i midten til sprinklerhovedet.' },
    { id: 'kt_sprinkler', lag: 'dele', gruppe: 'Fordeling og ventilator', navn: 'Sprinkler', def: 'Sprinklerhovedet drejer på en aksel af rustfrit stål. Rørene har tætsiddende huller, så vandet sprøjtes ud over hele fyldet, mens de drejer rundt.' },
    { id: 'kt_fyld', lag: 'dele', gruppe: 'Fordeling og ventilator', navn: 'Fyld', def: 'Fyldet af prægede PVC-plader i bikubemønster giver en stor overflade. Vandet løber ned over pladerne som en tynd film, mens luften strømmer op imellem dem.' },
    { id: 'kt_ventilator', lag: 'dele', gruppe: 'Fordeling og ventilator', navn: 'Ventilator', def: 'Ventilatoren med justerbare vinger af aluminium sidder foroven og suger luften op gennem tårnet.' },
    { id: 'kt_motor', lag: 'dele', gruppe: 'Fordeling og ventilator', navn: 'Motor', def: 'Den lukkede, vejrbestandige motor driver ventilatoren direkte uden rem.' },
    { id: 'kt_varmt', lag: 'tryk', navn: 'Varmt vand', def: 'Kølevandet kommer varmt tilbage fra anlægget og pumpes op til sprinklerne.' },
    { id: 'kt_koldt', lag: 'tryk', navn: 'Koldt vand', def: 'Det afkølede vand samles i bassinet og løber ud til anlægget igen.' },
    { id: 'kt_luft', lag: 'tryk', navn: 'Luft', def: 'Luften suges ind forneden og strømmer op mod det faldende vand, altså modstrøm. Den blæses varm og fugtig ud foroven.' },
    { id: 'kt_fordamp', lag: 'effekt', navn: 'Fordampning', def: 'En lille del af vandet fordamper, og fordampningsvarmen tages fra resten af vandet. Derfor kan tårnet køle vandet til under luftens temperatur.' },
    { id: 'kt_vaad', lag: 'effekt', navn: 'Vådtemperatur', symbol: 't_v', enhed: '°C', def: 'Luftens vådtemperatur er den laveste temperatur, vandet i teorien kan køles til. Forskellen mellem det kolde vand og vådtemperaturen kaldes tilgangen.' },
    { id: 'kt_lyd', lag: 'effekt', navn: 'Lydtryk', symbol: 'L_p', enhed: 'dB(A)', def: 'Ventilatoren og det faldende vand larmer. Databladet giver lydtrykket i tre målepunkter omkring tårnet.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 360; // 1 enhed = 360 mm
    const snit = [new T.Plane(new T.Vector3(-1, 0, 0), 0), new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const std = (farve: number, metal = 0.1, ru = 0.6, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, metalness: metal, roughness: ru, side: T.DoubleSide, clippingPlanes: snit, clipIntersection: true, ...ekstra });
    const hel = (farve: number, metal = 0.1, ru = 0.6) => new T.MeshStandardMaterial({ color: farve, metalness: metal, roughness: ru, side: T.DoubleSide });
    const frp = std(0xc3c9cf, 0.05, 0.55);
    const pvc = std(0xe3e6e3, 0, 0.8);
    const gitter = std(0x4b5158, 0.1, 0.7);
    const rør = std(0x8d969f, 0.3, 0.5);
    const vand = std(0x4f8fd6, 0, 0.3, { transparent: true, opacity: 0.55 });
    const alu = hel(0x8f99a4, 0.5, 0.5);
    const stål = hel(0x9aa3ad, 0.6, 0.4);
    const motorfarve = hel(0x55708a, 0.3, 0.5);
    const gruppe = new T.Group();
    const KVART: Kile = [1.5 * Math.PI, 2 * Math.PI]; // med lodret akse: fjerner x > 0 og z > 0
    const lod = new T.Group();
    lod.rotation.x = -Math.PI / 2;
    gruppe.add(lod);
    const drL = (pkt: [number, number][], mat: THREE.Material) => {
      const me = drej(T, pkt.map(([r, y]) => [mm(r), mm(y)] as [number, number]), mat, { kile: KVART, segmenter: 72 });
      lod.add(me);
      return me;
    };
    const retning = (grader: number) => new T.Vector3(Math.cos((grader * Math.PI) / 180), 0, -Math.sin((grader * Math.PI) / 180));
    const cyl = (r: number, a: THREE.Vector3, b: THREE.Vector3, mat: THREE.Material, seg = 16) => {
      const l = a.distanceTo(b);
      const me = new T.Mesh(new T.CylinderGeometry(mm(r), mm(r), mm(l), seg), mat);
      me.position.copy(a.clone().add(b).multiplyScalar(0.5).multiplyScalar(mm(1)));
      me.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      gruppe.add(me);
      return me;
    };
    const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z);

    // Bassinet med vandet, fødderne, stolperne og gitteret i luftindtaget
    drL([[0, 90], [620, 90], [760, 120], [860, 200], [R, 300], [R, Y_KANT], [R - 10, Y_KANT], [852, 210], [756, 130], [618, 98], [0, 98]], frp);
    drL([[0, 98], [618, 98], [756, 130], [852, 210], [866, Y_VAND], [0, Y_VAND]], vand);
    for (let k = 0; k < 4; k++) {
      const u = retning(45 + 90 * k);
      const fod = new T.Mesh(new T.BoxGeometry(mm(160), mm(118), mm(160)), frp);
      fod.position.set(mm(u.x * R_FUND), mm(59), mm(u.z * R_FUND));
      gruppe.add(fod);
    }
    for (let k = 0; k < 8; k++) {
      const u = retning(22.5 + 45 * k);
      const stolpe = new T.Mesh(new T.BoxGeometry(mm(30), mm(Y_KAPPE - Y_KANT), mm(30)), frp);
      stolpe.position.set(mm(u.x * 895), mm((Y_KANT + Y_KAPPE) / 2), mm(u.z * 895));
      gruppe.add(stolpe);
    }
    const N_STAV = 120;
    const stave = new T.InstancedMesh(new T.BoxGeometry(mm(4), mm(Y_KAPPE - Y_KANT), mm(4)), gitter, N_STAV);
    const d = new T.Object3D();
    for (let i = 0; i < N_STAV; i++) {
      const u = retning((360 * i) / N_STAV);
      d.position.set(mm(u.x * 906), mm((Y_KANT + Y_KAPPE) / 2), mm(u.z * 906));
      d.updateMatrix();
      stave.setMatrixAt(i, d.matrix);
    }
    stave.userData.åben = true;
    gruppe.add(stave);
    for (const y of [340, 395, 450, 505]) {
      const ring = new T.Mesh(new T.TorusGeometry(mm(906), mm(2.5), 6, 120), gitter);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = mm(y);
      ring.userData.åben = true;
      gruppe.add(ring);
    }

    // Kappen med skulderen og ventilatorhuset
    const bue = (p0: [number, number], c: [number, number], p2: [number, number], n: number) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const s = i / n;
        return [(1 - s) ** 2 * p0[0] + 2 * (1 - s) * s * c[0] + s * s * p2[0], (1 - s) ** 2 * p0[1] + 2 * (1 - s) * s * c[1] + s * s * p2[1]] as [number, number];
      });
    const yd = bue([R_KAPPE, 1260], [R_KAPPE, 1480], [R_HUS + 8, 1545], 10);
    const ind = bue([R_KAPPE - 8, 1260], [R_KAPPE - 8, 1472], [R_HUS, 1537], 10).reverse();
    drL([[R_KAPPE, Y_KAPPE], ...yd, [R_HUS + 8, Y_TOP], [R_HUS, Y_TOP], ...ind, [R_KAPPE - 8, Y_KAPPE]], frp);

    // Fyldet med bikubemønster på snitfladerne
    drL([[70, Y_FYLD0], [872, Y_FYLD0], [872, Y_FYLD1], [70, Y_FYLD1]], pvc);
    const streger: number[] = [];
    const k = Math.tan((40 * Math.PI) / 180);
    for (const fortegn of [1, -1]) {
      for (let c = -1200; c < 1600; c += 45) {
        // linjen y = Y_FYLD0 + c + fortegn·k·(a − 70) i fladen a ∈ [70, 872], y ∈ [Y_FYLD0, Y_FYLD1]
        const pkt: [number, number][] = [];
        const yAf = (a: number) => Y_FYLD0 + c + fortegn * k * (a - 70);
        const aAf = (y: number) => 70 + (y - Y_FYLD0 - c) / (fortegn * k);
        for (const a of [70, 872]) if (yAf(a) >= Y_FYLD0 && yAf(a) <= Y_FYLD1) pkt.push([a, yAf(a)]);
        for (const y of [Y_FYLD0, Y_FYLD1]) if (aAf(y) > 70 && aAf(y) < 872) pkt.push([aAf(y), y]);
        if (pkt.length < 2) continue;
        const [p1, p2] = pkt;
        streger.push(p1[0], p1[1], 2, p2[0], p2[1], 2); // fladen z = 0 (x > 0)
        streger.push(2, p1[1], p1[0], 2, p2[1], p2[0]); // fladen x = 0 (z > 0)
      }
    }
    const stregGeo = new T.BufferGeometry();
    stregGeo.setAttribute('position', new T.Float32BufferAttribute(streger.map(mm), 3));
    gruppe.add(new T.LineSegments(stregGeo, new T.LineBasicMaterial({ color: 0xaab2b9 })));

    // Indløbet langs x ind til en bøjning i midten og standrøret op til sprinklerhovedet; udløbet langs z med si
    const Y_IND = 140;
    const indløb = new T.Group();
    indløb.rotation.y = Math.PI / 2;
    indløb.position.y = mm(Y_IND);
    indløb.add(drej(T, [[R_RØR - 6, 100], [R_RØR, 100], [R_RØR, 1130], [R_RØR + 45, 1130], [R_RØR + 45, 1150], [R_RØR - 6, 1150]].map(([r, z]) => [mm(r), mm(z)] as [number, number]), rør, { kile: [0.5 * Math.PI, 1.5 * Math.PI] }));
    gruppe.add(indløb);
    const bøjGeo = new T.TorusGeometry(mm(100), mm(R_RØR), 12, 16, Math.PI / 2);
    bøjGeo.rotateZ(Math.PI);
    const bøjning = new T.Mesh(bøjGeo, rør);
    bøjning.position.set(mm(100), mm(Y_IND + 100), 0);
    bøjning.userData.åben = true;
    gruppe.add(bøjning);
    drL([[R_RØR - 6, Y_IND + 100], [R_RØR, Y_IND + 100], [R_RØR, Y_ARM - 25], [R_RØR - 6, Y_ARM - 25]], rør);
    const Y_UD = 150;
    const udløb = new T.Group();
    udløb.position.y = mm(Y_UD);
    udløb.add(drej(T, [[R_RØR - 6, 250], [R_RØR, 250], [R_RØR, 1130], [R_RØR + 45, 1130], [R_RØR + 45, 1150], [R_RØR - 6, 1150]].map(([r, z]) => [mm(r), mm(z)] as [number, number]), rør, { kile: [-0.5 * Math.PI, 0.5 * Math.PI] }));
    udløb.add(drej(T, [[0, 140], [50, 140], [50, 250], [0, 250]].map(([r, z]) => [mm(r), mm(z)] as [number, number]), gitter, { kile: [-0.5 * Math.PI, 0.5 * Math.PI] }));
    gruppe.add(udløb);

    // Sprinklerhovedet med de drejende rør
    const sprinkler = new T.Group();
    sprinkler.position.y = mm(Y_ARM);
    const hoved = new T.Mesh(new T.CylinderGeometry(mm(70), mm(70), mm(60), 24), hel(0x3a3f45, 0, 0.6)); // ABS
    sprinkler.add(hoved);
    const N_ARM = 6;
    for (let i = 0; i < N_ARM; i++) {
      const arm = new T.Mesh(new T.CylinderGeometry(mm(16), mm(16), mm(770), 12), hel(0xdfe2e5, 0, 0.6));
      arm.rotation.z = Math.PI / 2;
      arm.position.x = mm(70 + 385);
      const holder = new T.Group();
      holder.rotation.y = (2 * Math.PI * i) / N_ARM;
      holder.add(arm);
      sprinkler.add(holder);
    }
    gruppe.add(sprinkler);

    // Ventilatoren, motoren og bøjlerne, der bærer den
    const vent = new T.Group();
    vent.position.y = mm(Y_VENT);
    vent.add(new T.Mesh(new T.CylinderGeometry(mm(85), mm(85), mm(90), 24), alu));
    for (let i = 0; i < 4; i++) {
      const vinge = new T.Mesh(new T.BoxGeometry(mm(R_VENT - 80), mm(8), mm(150)), alu);
      vinge.position.x = mm(80 + (R_VENT - 80) / 2);
      vinge.rotation.x = 0.45;
      const holder = new T.Group();
      holder.rotation.y = (Math.PI * i) / 2;
      holder.add(vinge);
      vent.add(holder);
    }
    gruppe.add(vent);
    cyl(14, v(0, Y_VENT, 0), v(0, Y_TOP + 12, 0), stål);
    cyl(120, v(0, Y_TOP + 12, 0), v(0, H - 30, 0), motorfarve, 28);
    cyl(95, v(0, H - 30, 0), v(0, H, 0), motorfarve, 28);
    const klemkasse = new T.Mesh(new T.BoxGeometry(mm(70), mm(60), mm(60)), motorfarve);
    klemkasse.position.set(mm(-150), mm(1800), 0);
    gruppe.add(klemkasse);
    for (let i = 0; i < 3; i++) {
      const u = retning(90 + 120 * i);
      cyl(9, v(u.x * 115, Y_TOP + 6, u.z * 115), v(u.x * (R_HUS + 10), Y_TOP + 6, u.z * (R_HUS + 10)), stål, 8);
    }

    // Stigen på ydersiden op over skulderen
    const uS = retning(45);
    const tS = new T.Vector3(-uS.z, 0, uS.x);
    const punkt = (r: number, y: number, side: number) => uS.clone().multiplyScalar(r).add(tS.clone().multiplyScalar(side * 200)).setY(y);
    for (const s of [-1, 1]) {
      cyl(14, punkt(1000, 0, s), punkt(1000, 1300, s), stål, 10);
      cyl(14, punkt(1000, 1300, s), punkt(640, 1700, s), stål, 10);
      for (const y of [600, 1100]) cyl(8, punkt(1000, y, s), punkt(870, y, s), stål, 8);
      cyl(8, punkt(640, 1690, s), punkt(R_HUS + 6, 1690, s), stål, 8); // bøjlen øverst til ventilatorhuset
    }
    for (let y = 250; y < 1300; y += 300) cyl(10, punkt(1000, y, -1), punkt(1000, y, 1), stål, 8);
    for (const f of [0.3, 0.65, 1]) {
      const r = 1000 - 360 * f;
      const y = 1300 + 400 * f;
      cyl(10, punkt(r, y, -1), punkt(r, y, 1), stål, 8);
    }

    // Påfylderen med svømmer, overløbet og bundaftapningen bagest i bassinet
    const messing = hel(0xb08d4a, 0.5, 0.45);
    const uP = retning(135);
    cyl(13, uP.clone().multiplyScalar(960).setY(275), uP.clone().multiplyScalar(770).setY(275), messing, 10);
    const ventil = new T.Mesh(new T.BoxGeometry(mm(50), mm(50), mm(50)), messing);
    ventil.position.copy(uP.clone().multiplyScalar(mm(750)).setY(mm(275)));
    gruppe.add(ventil);
    cyl(5, uP.clone().multiplyScalar(750).setY(265), uP.clone().multiplyScalar(620).setY(Y_VAND + 5), stål, 6);
    const svømmer = new T.Mesh(new T.SphereGeometry(mm(45), 20, 14), hel(0xf0efe8, 0, 0.5));
    svømmer.position.copy(uP.clone().multiplyScalar(mm(600)).setY(mm(Y_VAND + 10)));
    gruppe.add(svømmer);
    const uO = retning(160);
    cyl(17, uO.clone().multiplyScalar(980).setY(Y_VAND + 30), uO.clone().multiplyScalar(800).setY(Y_VAND + 30), rør, 12);
    const uB = retning(110);
    cyl(17, uB.clone().multiplyScalar(400).setY(100), uB.clone().multiplyScalar(400).setY(40), rør, 12);
    cyl(17, uB.clone().multiplyScalar(400).setY(40), uB.clone().multiplyScalar(980).setY(40), rør, 12);

    // Strømmene (laget "tryk"): luften i snitfladerne, det varme vand ind og op, det kolde vand ud, og dråberne
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const luftveje: [number, number][][] = [
      [[1350, 440], [910, 440], [720, 520], [620, 700], [620, Y_FYLD1], [560, 1300], [420, 1560], [330, 1720], [330, 2060]],
      [[1350, 370], [910, 370], [460, 500], [380, 700], [380, Y_FYLD1], [300, 1350], [220, 1560], [180, 1720], [180, 2060]],
    ];
    const luftKurver = [
      ...luftveje.map((vej) => P(vej.map(([a, y]) => [a, y, 25]))),
      ...luftveje.map((vej) => P(vej.map(([a, y]) => [25, y, a]))),
    ];
    const luft = strømbånd(T, luftKurver, { start: 0x9ec9f0, slut: 0xf7c28a, radius: mm(14), fart: 0.3, antal: 8, opacitet: 0.7 });
    const varmt = strømbånd(T, [P([[1350, Y_IND, 8], [400, Y_IND, 8], [100, Y_IND, 8], [30, Y_IND + 60, 8], [8, Y_IND + 140, 8], [8, 700, 8], [8, Y_ARM - 30, 8]])], {
      start: 0xd0342c, slut: 0xe0603a, radius: mm(16), fart: 0.3, antal: 8, opacitet: 0.9,
    });
    const koldt = strømbånd(T, [P([[8, Y_VAND - 20, 620], [8, 190, 360], [8, Y_UD, 200], [8, Y_UD, 600], [8, Y_UD, 1350]])], {
      start: 0x3a7bd5, slut: 0x2f6fe0, radius: mm(16), fart: 0.3, antal: 8, opacitet: 0.9,
    });
    // Dråber i det bortskårne kvarter: regnen under fyldet og sprøjtet fra sprinklerne ned på fyldet
    let frø = 7;
    const tilfældig = () => ((frø = (frø * 16807) % 2147483647) - 1) / 2147483646;
    const dråbeGeo = new T.SphereGeometry(mm(7), 8, 6);
    dråbeGeo.scale(1, 2.4, 1);
    const dråbeMat = new T.MeshStandardMaterial({ color: 0x6fa8e8, roughness: 0.3, metalness: 0 });
    const lavDråber = (n: number, y0: number, y1: number, fart: number) => {
      const mesh = new T.InstancedMesh(dråbeGeo, dråbeMat, n);
      const steder = Array.from({ length: n }, () => {
        let x = 0;
        let z = 0;
        do {
          x = 40 + tilfældig() * 830;
          z = 40 + tilfældig() * 830;
        } while (x * x + z * z > 860 * 860 || x * x + z * z < 70 * 70);
        return { x, z, fase: tilfældig() };
      });
      return {
        mesh,
        opdater(t: number) {
          steder.forEach((s, i) => {
            const f = (t * fart + s.fase) % 1;
            d.position.set(mm(s.x), mm(y0 - f * (y0 - y1)), mm(s.z));
            d.updateMatrix();
            mesh.setMatrixAt(i, d.matrix);
          });
          mesh.instanceMatrix.needsUpdate = true;
        },
      };
    };
    const regn = lavDråber(220, Y_FYLD0 - 10, Y_VAND + 5, 1.1);
    const sprøjt = lavDråber(90, Y_ARM - 20, Y_FYLD1 + 5, 1.6);
    const strømLag = new T.Group();
    strømLag.add(luft.gruppe, varmt.gruppe, koldt.gruppe, regn.mesh, sprøjt.mesh);
    gruppe.add(strømLag);

    const stil = (t: number) => {
      vent.rotation.y = -t * 7;
      sprinkler.rotation.y = t * 0.7;
      regn.opdater(t);
      sprøjt.opdater(t);
    };
    stil(0);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    const på = (grader: number, r: number, y: number) => {
      const u = retning(grader);
      return p(u.x * r, y, u.z * r);
    };
    return {
      gruppe,
      ankre: {
        kt_kappe: på(240, R_KAPPE, 950),
        kt_bassin: på(225, 880, 230),
        kt_luftindtag: på(205, 906, 430),
        kt_stige: punkt(1000, 900, -1).multiplyScalar(mm(1)),
        kt_paafylder: på(135, 600, Y_VAND + 40),
        kt_overloeb: på(160, 800, Y_VAND + 30),
        kt_standroer: p(R_RØR, 450, 0),
        kt_sprinkler: p(70, Y_ARM, 0),
        kt_fyld: p(450, 850, 0),
        kt_ventilator: p(0, Y_VENT, 200),
        kt_motor: p(120, 1790, 0),
        kt_varmt: p(1250, Y_IND, 8),
        kt_koldt: p(8, Y_UD, 1250),
        kt_luft: p(1250, 440, 25),
        kt_fordamp: p(500, 1125, 25),
        kt_vaad: p(25, 370, 1150),
        kt_lyd: p(250, 2000, 250),
      },
      lagObjekter: { tryk: [strømLag] },
      kamera: { position: [8.0, 6.0, 9.4], mål: [0.2, 2.6, 0.2] },
      opdater(t) {
        stil(t);
        luft.opdater(t);
        varmt.opdater(t);
        koldt.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(1150, Y_IND, 0), retning: new T.Vector3(1, 0, 0), dn: 65 },
        ud: { punkt: p(0, Y_UD, 1150), retning: new T.Vector3(0, 0, 1), dn: 65 },
      },
    };
  },
};

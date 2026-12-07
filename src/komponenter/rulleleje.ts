// Enrækket cylinderrulleleje SKF NU 310 ECP (samme boring, udvendige diameter og bredde som kuglelejet 6310), tegnet
// efter SKF's produktside: boring, udvendig diameter, bredde, bæretal, burets materiale og kanterne på ringene (NU:
// to kanter på yderringen, ingen på inderringen). Løbebanernes diameter og rullernes antal og størrelse oplyser SKF
// ikke på siden; de er antaget og står i kilde.antaget.
// Lejets akse ligger langs z. Den øverste del mod beskueren er skåret væk (en kile), så ringenes tværsnit og rullerne
// kan ses. Buret med rullerne drejer.
import type * as THREE from 'three';
import { drej, materialer, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra SKF's produktside for NU 310 ECP. Mål i mm.
const D_BORING = 50; // d
const D_YDRE = 110; // D
const BREDDE = 27; // B

// Antaget
const F = 65; // inderringens løbebane
const D_RULLE = 15;
const L_RULLE = 17;
const ANTAL = 13;
const KANT = 4.5; // yderringens kanter

export const rulleleje: Komponent = {
  id: 'rulleleje',
  titel: 'Rulleleje',
  beskrivelse: 'Enrækket cylinderrulleleje skåret op: en yderring med to kanter, en glat inderring og cylindriske ruller i et bur – et leje, der tager store radiale kræfter og lader akslen glide på langs.',
  fag: 'Vedligeholdsteknik',
  kilde: {
    titel: 'NU 310 ECP – Single row cylindrical roller bearing, NU design (product page, technical specification)',
    udgiver: 'SKF',
    udgave: 'produktside, set december 2026',
    url: 'https://www.skf.com/group/products/rolling-bearings/roller-bearings/cylindrical-roller-bearings/single-row-cylindrical-roller-bearings/productid-NU%20310%20ECP',
    model: 'NU 310 ECP, bur af kunststof, normal lejeluft (CN)',
    maal: ['Boring, udvendig diameter og bredde'],
    antaget: [
      'SKF oplyser ikke løbebanernes diameter, rullernes antal og størrelse eller kanternes højde på produktsiden; de er sat, så rullerne fylder ringhøjden som i et typisk leje af denne størrelse',
      'Buret er tegnet som to ringe med tværstykker mellem rullerne',
    ],
    stykliste: 'Produktsidens beskrivelse (enrækket, NU-udførelse, to kanter på yderringen, ingen på inderringen, bur af kunststof)',
  },
  dele: [
    { navn: 'Inderring', label: 'rl_inder' },
    { navn: 'Yderring med kanter', label: 'rl_yder' },
    { navn: 'Cylinderruller', label: 'rl_ruller' },
    { navn: 'Bur', label: 'rl_bur' },
  ],
  labels: [
    { id: 'rl_inder', lag: 'dele', navn: 'Inderring', def: 'Inderringen har ingen kanter, så rullerne kan glide på den. Akslen kan derfor udvide sig på langs, når den bliver varm, uden at lejet bliver klemt. Lejet er derfor et godt løst leje.' },
    { id: 'rl_yder', lag: 'dele', navn: 'Yderring med kanter', def: 'Yderringen har en kant i hver side, der fører rullerne. Yderringen, rullerne og buret kan tages ud for sig, så ringene kan monteres hver for sig.' },
    { id: 'rl_ruller', lag: 'dele', navn: 'Cylinderruller', def: 'Rullerne berører banerne langs en linje og ikke i et punkt som en kugle. Derfor kan lejet bære en langt større radial kraft end et kugleleje af samme størrelse, men næsten ingen aksial kraft.' },
    { id: 'rl_bur', lag: 'dele', navn: 'Bur', def: 'Buret af glasfiberforstærket kunststof holder rullerne lige langt fra hinanden og parallelle med akslen. Det tåler ikke høje temperaturer i lang tid.' },
    { id: 'rl_bane', lag: 'dele', navn: 'Løbebaner', def: 'Fladerne på ringene, som rullerne løber på. Er lejet skævt monteret, bærer kun den ene ende af rullerne, og banerne skaller af ved kanten.' },
    { id: 'lejefrekvens', lag: 'effekt', begreb: 'lejefrekvens' },
    { id: 'vibration', lag: 'effekt', begreb: 'vibration' },
    { id: 'rl_levetid', lag: 'effekt', navn: 'Nominel levetid', symbol: 'L_10', enhed: 'millioner omdrejninger', def: 'Det antal omdrejninger, som ni ud af ti ens lejer klarer, før der opstår træthedsskader. For rullelejer er eksponenten ti tredjedele i stedet for tre som for kuglelejer, fordi linjekontakten fordeler belastningen bedre.' },
  ],
  byg(T): Model {
    const KILE: Kile = [Math.PI / 4, (3 * Math.PI) / 4];
    const m = materialer(T);
    const mm = (x: number) => x / 90; // 1 enhed = 90 mm, som kuglelejet
    const gruppe = new T.Group();
    const dr = (pkt: [number, number][], mat: THREE.Material) => drej(T, pkt.map(([r, z]) => [mm(r), mm(z)] as [number, number]), mat, { kile: KILE });
    const z0 = -BREDDE / 2;
    const z1 = BREDDE / 2;
    const f = 1.2; // fase på kanterne
    const rI = D_BORING / 2;
    const rY = D_YDRE / 2;
    const rF = F / 2;
    const rE = rF + D_RULLE; // yderringens løbebane
    const rP = rF + D_RULLE / 2; // rullernes centerkreds
    // Inderringen: en glat cylinder uden kanter
    gruppe.add(dr([[rI, z0 + f], [rI + f, z0], [rF, z0], [rF, z1], [rI + f, z1], [rI, z1 - f]], m.lejeSnit));
    // Yderringen med en kant i hver side
    const zK = L_RULLE / 2 + 0.3;
    gruppe.add(dr([
      [rY, z0 + f], [rY - f, z0], [rE - KANT, z0], [rE - KANT, -zK], [rE, -zK], [rE, zK], [rE - KANT, zK], [rE - KANT, z1], [rY - f, z1], [rY, z1 - f],
    ], m.lejeSnit));
    // Buret: to ringe og et tværstykke mellem hver to ruller; rullerne drejer med buret
    const bur = new T.Group();
    const ruller: THREE.Mesh[] = [];
    const rulleGeo = new T.CylinderGeometry(mm(D_RULLE / 2), mm(D_RULLE / 2), mm(L_RULLE), 24);
    rulleGeo.rotateX(Math.PI / 2);
    for (let i = 0; i < ANTAL; i++) {
      const v = (i * 2 * Math.PI) / ANTAL;
      const r = new T.Mesh(rulleGeo, m.staal);
      r.position.set(mm(rP * Math.cos(v)), mm(rP * Math.sin(v)), 0);
      bur.add(r);
      ruller.push(r);
      const vT = v + Math.PI / ANTAL;
      const stk = new T.Mesh(new T.BoxGeometry(mm(4), mm(3), mm(L_RULLE + 3)), m.plast);
      stk.position.set(mm(rP * Math.cos(vT)), mm(rP * Math.sin(vT)), 0);
      stk.rotation.z = vT;
      bur.add(stk);
    }
    const burRinge = new T.Group();
    for (const z of [-(L_RULLE / 2 + 1.5), L_RULLE / 2 + 1.5]) burRinge.add(dr([[rP - 1.5, z - 0.8], [rP + 1.5, z - 0.8], [rP + 1.5, z + 0.8], [rP - 1.5, z + 0.8]], m.plast));
    gruppe.add(bur, burRinge);

    const p = (r: number, v: number, z = 0) => new T.Vector3(mm(r) * Math.cos(v), mm(r) * Math.sin(v), mm(z));
    const iKilen = (v: number) => {
      const a = ((v % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      return a > KILE[0] + 0.12 && a < KILE[1] - 0.12;
    };
    return {
      gruppe,
      ankre: {
        rl_inder: p(rI + 4, Math.PI / 4, z1),
        rl_yder: p(rY, (3 * Math.PI) / 4 + 0.05, z1),
        rl_ruller: p(rP, -Math.PI / 2, L_RULLE / 2),
        rl_bur: p(rP, -Math.PI / 2 + Math.PI / ANTAL, L_RULLE / 2 + 1.5),
        rl_bane: p(rE - 0.5, Math.PI / 4 - 0.02, 0),
        lejefrekvens: p(rY, Math.PI, 0),
        vibration: p(rY, 0, 0),
        rl_levetid: p(rI, -(3 * Math.PI) / 4, z1),
      },
      kamera: { position: [0.45, 0.75, 2.3], mål: [0, 0.05, 0] },
      opdater(t) {
        // Buret drejer med cirka to femtedele af akslens fart; rullerne skjules, når de er inde i det bortskårne stykke
        const v = 0.4 * 1.5 * t;
        bur.rotation.z = v;
        ruller.forEach((r, i) => {
          r.visible = !iKilen(v + (i * 2 * Math.PI) / ANTAL);
        });
        bur.children.forEach((c) => {
          if (!ruller.includes(c as THREE.Mesh)) {
            const a = Math.atan2(c.position.y, c.position.x) + v;
            c.visible = !iKilen(a);
          }
        });
      },
    };
  },
};

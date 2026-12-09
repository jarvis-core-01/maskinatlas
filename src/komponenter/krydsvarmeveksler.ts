// Krydsvarmeveksler (pladevarmeveksler med krydsstrøm) Heatex Model H 600, tegnet efter Heatex' produktdatablad for
// Model H (PDS-H V.9, 2020/02, metrisk): måltabellen (pladens side A, pakkens dybde B og pladeafstandene for størrelse
// 600), de tekniske specifikationer (plader af aluminium, gavle, hjørneprofiler, tætning, største temperatur,
// lækage og trykforskel) og beskrivelsen (virkningsgrad for ét trin). Pladernes form er tegnet glat, og tætningen
// langs de lukkede kanter er vist som lister; dybden og pladeafstanden er valgt inden for tabellens område.
// Pladerne ligger i xy-planet og er stablet langs z. Fraluften løber langs x i hvert andet mellemrum, udeluften langs
// y i de andre. Hjørnet mod beskueren (x > 0, y > 0 og z > 0) er skåret væk, så man ser pladerne og kanalerne.
import type * as THREE from 'three';
import { strømbånd } from './dele';
import type { Komponent, Model } from './typer';

// Fra datablad. Mål i mm.
const A = 600; // pladens side
const B = 600; // pakkens dybde (tabellens område for størrelse 600)
const AFSTAND = 4.5; // pladeafstand (en af tabellens værdier for størrelse 600)
// Antaget
const T_PLADE = 0.6; // vist tykkere end den rigtige plade, så den kan ses
const T_GAVL = 3;
const PROFIL = 30;

export const krydsvarmeveksler: Komponent = {
  id: 'krydsvarmeveksler',
  titel: 'Krydsvarmeveksler',
  beskrivelse: 'Pladevarmeveksler med krydsstrøm til ventilation, skåret op i et hjørne. Tynde aluminiumsplader er stablet med små mellemrum, og hvert andet mellemrum er lukket i to modsatte sider. Fraluften løber den ene vej og udeluften på tværs i mellemrummene imellem, så varmen går gennem pladerne, uden at luften blandes.',
  fag: 'Klimateknik',
  kilde: {
    titel: 'Cross flow heat exchanger Model H, product data sheet',
    udgiver: 'Heatex',
    udgave: 'PDS-H V.9, 2020/02, Metric',
    url: 'https://www.heatex.com/wp-content/uploads/2019/06/H-PDS-Metric-LowRes.pdf',
    model: 'Model H 600',
    maal: [
      'Pladens side, pakkens dybde og pladeafstanden for størrelse seks hundrede (måltabellen)',
      'Plader af aluminium, gavle, hjørneprofiler og tætning (de tekniske specifikationer)',
      'Største temperatur, lækage og største trykforskel mellem luftstrømmene og virkningsgraden for ét trin (de tekniske specifikationer og beskrivelsen)',
    ],
    antaget: [
      'Pakkens dybde og pladeafstanden er valgt inden for tabellens område; pladerne er tegnet glatte og tykkere, end de er',
      'Tætningen langs de lukkede kanter er vist som lister, og hjørneprofilernes størrelse er antaget; gavlene er vist i aluzink som på de større størrelser',
      'Luftens temperatur er vist med farve; tallene for virkningsgraden står i databladet',
    ],
    stykliste: 'De tekniske specifikationer i databladet',
  },
  dele: [
    { navn: 'Aluminiumsplader', label: 'kv_plade' },
    { navn: 'Kanaler for fraluft og udeluft', label: 'kv_kanal' },
    { navn: 'Lukkede kanter med tætning', label: 'kv_lukning' },
    { navn: 'Gavle', label: 'kv_gavl' },
    { navn: 'Hjørneprofiler', label: 'kv_profil' },
  ],
  labels: [
    { id: 'kv_plade', lag: 'dele', gruppe: 'Krydsvarmeveksler', navn: 'Plade', def: 'De tynde aluminiumsplader skiller de to luftstrømme. Varmen ledes gennem pladen fra den varme til den kolde side.' },
    { id: 'kv_kanal', lag: 'dele', gruppe: 'Krydsvarmeveksler', navn: 'Kanal', def: 'Mellemrummet mellem to plader. Hvert andet fører fraluft den ene vej og hvert andet udeluft på tværs, derfor krydsstrøm.' },
    { id: 'kv_lukning', lag: 'dele', gruppe: 'Krydsvarmeveksler', navn: 'Lukket kant', def: 'I hvert mellemrum er to modsatte kanter lukket og tætnet, så luften kun kan løbe den ene vej og ikke slipper over i den anden strøm.' },
    { id: 'kv_gavl', lag: 'dele', gruppe: 'Krydsvarmeveksler', navn: 'Gavl', def: 'Gavlene holder pladepakken sammen i begge ender.' },
    { id: 'kv_profil', lag: 'dele', gruppe: 'Krydsvarmeveksler', navn: 'Hjørneprofil', def: 'Profilerne i hjørnerne binder gavlene sammen og holder pladepakken i form.' },
    { id: 'kv_fraluft', lag: 'tryk', navn: 'Fraluft', def: 'Den varme luft fra rummene afgiver varme til pladerne og går kølet ud.' },
    { id: 'kv_udeluft', lag: 'tryk', navn: 'Udeluft', def: 'Den kolde udeluft optager varmen fra pladerne og blæses opvarmet ind.' },
    { id: 'kv_eta', lag: 'effekt', navn: 'Temperaturvirkningsgrad', symbol: 'η_t', enhed: '%', def: 'Hvor stor en del af temperaturforskellen mellem fraluft og udeluft, udeluften opvarmes. For ét trin er den knap to tredjedele; to veksler i serie giver mere.' },
    { id: 'kv_dp', lag: 'effekt', navn: 'Trykforskel', symbol: 'Δp', enhed: 'Pa', def: 'Trykforskellen mellem de to luftstrømme. Databladet giver en største tilladt værdi.' },
    { id: 'kv_laek', lag: 'effekt', navn: 'Lækage', def: 'Den lille del af luften, der slipper fra den ene strøm til den anden. Den er størst ved den største trykforskel.' },
  ],
  byg(T): Model {
    const mm = (x: number) => x / 125; // 1 enhed = 125 mm
    const snit = [new T.Plane(new T.Vector3(-1, 0, 0), 0), new T.Plane(new T.Vector3(0, -1, 0), 0), new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const std = (farve: number, metal = 0.5, ru = 0.4, ekstra: THREE.MeshStandardMaterialParameters = {}) =>
      new T.MeshStandardMaterial({ color: farve, metalness: metal, roughness: ru, side: T.DoubleSide, clippingPlanes: snit, clipIntersection: true, ...ekstra });
    const alu = std(0xc8ced6, 0.6, 0.35);
    const aluzink = std(0x9aa3ad, 0.6, 0.4);
    const tætning = std(0x3a3f45, 0.1, 0.7);
    const gruppe = new T.Group();
    const h = A / 2;

    // Pladerne og tætningslisterne som instanser; mellemrum nummer i ligger mellem plade i og i + 1
    const antal = Math.floor((B - 2 * T_GAVL) / AFSTAND);
    const z0 = -B / 2 + T_GAVL;
    const zPlade = (i: number) => z0 + i * AFSTAND;
    const plader = new T.InstancedMesh(new T.BoxGeometry(mm(A), mm(A), mm(T_PLADE)), alu, antal + 1);
    const lister = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), tætning, 2 * antal);
    const d = new T.Object3D();
    for (let i = 0; i <= antal; i++) {
      d.position.set(0, 0, mm(zPlade(i)));
      d.rotation.set(0, 0, 0);
      d.scale.set(1, 1, 1);
      d.updateMatrix();
      plader.setMatrixAt(i, d.matrix);
    }
    for (let i = 0; i < antal; i++) {
      const zm = zPlade(i) + AFSTAND / 2;
      const fraluft = i % 2 === 0; // fraluften langs x: lukket langs y = ±h
      for (const s of [-1, 1]) {
        if (fraluft) {
          d.position.set(0, mm(s * (h - 4)), mm(zm));
          d.scale.set(mm(A), mm(8), mm(AFSTAND - T_PLADE));
        } else {
          d.position.set(mm(s * (h - 4)), 0, mm(zm));
          d.scale.set(mm(8), mm(A), mm(AFSTAND - T_PLADE));
        }
        d.updateMatrix();
        lister.setMatrixAt(2 * i + (s > 0 ? 1 : 0), d.matrix);
      }
    }
    plader.userData.åben = true;
    lister.userData.åben = true;
    gruppe.add(plader, lister);
    // Gavlene i begge ender og hjørneprofilerne langs z
    for (const s of [-1, 1]) {
      const gavl = new T.Mesh(new T.BoxGeometry(mm(A + 2 * 4), mm(A + 2 * 4), mm(T_GAVL)), aluzink);
      gavl.position.z = mm(s * (B / 2 - T_GAVL / 2));
      gavl.userData.åben = true; // tynd plade uden snitflade
      gruppe.add(gavl);
    }
    const profilForm = new T.Shape([new T.Vector2(0, 0), new T.Vector2(mm(PROFIL), 0), new T.Vector2(mm(PROFIL), mm(3)), new T.Vector2(mm(3), mm(3)), new T.Vector2(mm(3), mm(PROFIL)), new T.Vector2(0, mm(PROFIL))]);
    for (let k = 0; k < 4; k++) {
      const me = new T.Mesh(new T.ExtrudeGeometry(profilForm, { depth: mm(B), bevelEnabled: false }), alu);
      const g = new T.Group();
      g.rotation.z = (k * Math.PI) / 2;
      me.position.set(mm(-h - 4), mm(-h - 4), mm(-B / 2));
      me.userData.åben = true;
      g.add(me);
      gruppe.add(g);
    }

    // Strømmene (laget "tryk"): fraluften langs x og udeluften langs y i hvert sit mellemrum
    const P = (pkt: number[][]) => pkt.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    const mellemrum = (i: number) => zPlade(i) + AFSTAND / 2;
    const lagFra = [10, 30, 50, 90, 110].map((i) => mellemrum(i));
    const lagUde = [11, 31, 51, 91, 111].map((i) => mellemrum(i));
    const fraluft = strømbånd(T, lagFra.map((z, j) => P([[-h - 250, -230 + j * 55, z], [h + 250, -230 + j * 55, z]])), { start: 0xd0342c, slut: 0x5a8fd8, radius: mm(5), fart: 0.25, antal: 6, opacitet: 0.9 });
    const udeluft = strømbånd(T, lagUde.map((z, j) => P([[-230 + j * 55, -h - 250, z], [-230 + j * 55, h + 250, z]])), { start: 0x3a7bd5, slut: 0xe08a3a, radius: mm(5), fart: 0.25, antal: 6, opacitet: 0.9 });
    gruppe.add(fraluft.gruppe, udeluft.gruppe);

    const p = (x: number, y: number, z: number) => new T.Vector3(mm(x), mm(y), mm(z));
    const zSnit = mellemrum(Math.ceil(antal / 2) + 6);
    return {
      gruppe,
      ankre: {
        kv_plade: p(h * 0.5, 0, zPlade(Math.ceil(antal / 2) + 10)),
        kv_kanal: p(0, h * 0.4, zSnit),
        kv_lukning: p(h - 4, -h * 0.5, mellemrum(Math.ceil(antal / 2) + 3)),
        kv_gavl: p(-h * 0.6, h + 4, B / 2 - T_GAVL / 2),
        kv_profil: p(-h - 4 + PROFIL / 2, -h - 4, 0),
        kv_fraluft: p(-h - 150, -230, lagFra[0]),
        kv_udeluft: p(-230, -h - 150, lagUde[0]),
        kv_eta: p(h + 150, -120, lagFra[2]),
        kv_dp: p(-120, h + 70, lagUde[2]),
        kv_laek: p(h - 4, h * 0.5, mellemrum(41)), // tætningen på en udeluftkanal bag snittet
      },
      lagObjekter: { tryk: [fraluft.gruppe, udeluft.gruppe] },
      kamera: { position: [7.4, 6.2, 9.4], mål: [0, 0, 0] },
      opdater(t) {
        fraluft.opdater(t);
        udeluft.opdater(t);
      },
      enhedPrMm: mm(1),
    };
  },
};

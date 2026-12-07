// Smudsfanger (Y-si) KSB BOA-S, DN 150, PN 16, EN-GJL-250, tegnet efter KSB's type series booklet 7125.1/26-EN:
// de ydre mål fra tabel 6 (s. 7), delene fra snittegningen og styklisten (fig. 1 og tabel 5, s. 6). Tegningerne i
// bookletten gælder for alle størrelser og er ikke målfaste, så husets indre, sien og dækslet er antaget ud fra målene
// og tegningens opbygning; det står i kilde.antaget.
// Røret går langs x (strømning mod +x), og grenen med sien vender skråt ned mod udløbssiden som på KSB's tegning.
// Forsiden (z > 0) er skåret væk af snitplanet, så sien, kurven og skillevæggen kan ses.
import type * as THREE from 'three';
import { materialer, sekskant, strømbånd, TRYKFARVER } from './dele';
import type { Komponent, Model } from './typer';

// Fra bookletten (tabel 6, s. 7, PN 16, EN-GJL-250, DN 150). Mål i mm.
const LÆNGDE = 480; // l: indbygningslængde mellem flangerne
const D = 285; // flangens ydre diameter
const B = 26; // b: flangens tykkelse
const H1 = 330; // h_1: rørets akse → dækslets underkant
// h_4 = 525: rørets akse → underkanten, når sien trækkes ud (pladsen, der skal være under smudsfangeren). k = 240 og
// 8 × 22 (boltcirkel og huller) er ikke tegnet: flangerne vises uden bolte, som pumpens flanger.
const H4 = 525;
const DN = 150;

// Antaget (ikke i bookletten), se maal.md
const VINKEL = (50 * Math.PI) / 180; // grenens hældning under vandret, aflæst på snittegningen
const R_IND = DN / 2; // rørets boring
const VAEG = 10; // husets godstykkelse
const R_BUG = 115; // husets bug omkring skillevæggen (inderside)
const R_GREN = 95; // grenens boring
const SI_R = 80; // siens yderradius
const SI_FRA = 30; // siens åbne ende (i skillevæggens sæde), målt langs grenen fra rørets akse
const SI_TIL = 270; // siens bund mod dækslet
const S_FLANGE = 280; // grenens flange (anlægsflade mod dækslet), målt langs grenen
const DÆKSEL_R = 122; // dækslets boltkreds (antaget; k i tabellen er rørflangernes boltkreds); flangen er 18 mm større
const DÆKSEL_T = 30;
// Kontrol: dækslets underkant ligger (S_FLANGE + 3 + DÆKSEL_T) · sin v + (DÆKSEL_R + 18) · cos v = 239,8 + 90,0 ≈ 330
// under rørets akse, dvs. h_1. Trækkes sien (SI_TIL − SI_FRA = 240 lang) ud, kommer underkanten cirka 240 · sin v = 184
// længere ned, tæt på h_4 − h_1 = 195.

export const smudsfanger: Komponent = {
  id: 'smudsfanger',
  titel: 'Smudsfanger',
  beskrivelse: 'Smudsfanger (Y-si) med flanger, skåret op: huset med den skrå skillevæg, sien af rustfrit trådvæv, kurven, dækslet og aftapningsproppen – og hvorfor tryktabet stiger, når sien stopper til.',
  fag: 'Centrifugalpumper',
  kilde: {
    titel: 'BOA-S – Type Series Booklet (strainers to DIN/EN)',
    udgiver: 'KSB',
    udgave: '7125.1/26-EN',
    url: 'https://live-commerce-proxy-e2e-sales.ksb.com/rest/v2/ksb/users/anonymous/odata/disfile?application=PDF&checksum=3b4c6e91fadf3e58e2af293f02de2521c73fd284e4d801a823b3c60807449adb&documentNumber=7125.1&documentPart=EN&documentType=YTO&documentVersion=26&extension=PDF&mimetype=application%2Fpdf&salesOrg=1023',
    model: 'BOA-S, PN 16, EN-GJL-250, DN 150',
    maal: [
      'Indbygningslængden mellem flangerne',
      'Flangernes ydre diameter og tykkelse',
      'Højden fra rørets akse ned til dækslet og ned til underkanten, når sien trækkes ud',
    ],
    antaget: [
      'Bookletten har ikke en målfast snittegning for hver størrelse, så husets indre form, skillevæggen, grenens hældning og diameter, siens og kurvens størrelse og dækslets form er skaleret efter tegningens opbygning og passet til målene i tabellen',
      'Siens længde er sat ud fra pladsen, der skal til for at trække den ud',
      'Dækslets bolte er tegnet som seks tapskruer med møtrikker; antallet er antaget',
      'Sien er vist som trådvæv med grovere masker end i virkeligheden, så den kan ses',
    ],
    stykliste: 'Snittegningen og styklisten i bookletten (variant PN 16, EN-GJL-250; kurven findes fra DN 150)',
  },
  dele: [
    { navn: 'Hus', label: 's_hus' },
    { navn: 'Dæksel', label: 's_daeksel' },
    { navn: 'Pakningsring mellem hus og dæksel', label: 's_pakning' },
    { navn: 'Pakningsring under aftapningsproppen', label: 's_prop' },
    { navn: 'Si', label: 's_si' },
    { navn: 'Kurv', label: 's_kurv' },
    { navn: 'Tapskruer', label: 's_bolte' },
    { navn: 'Aftapningsprop', label: 's_prop' },
    { navn: 'Sekskantmøtrikker', label: 's_bolte' },
  ],
  labels: [
    { id: 's_hus', lag: 'dele', navn: 'Hus', def: 'Det støbte hus i Y-form. Røret går lige igennem, og grenen med sien går skråt ned. Grenen vender nedad, så snavset samler sig i bunden af sien og kan tømmes ud.' },
    { id: 's_vaeg', lag: 'dele', navn: 'Skillevæg med sæde', def: 'Den skrå væg i huset skiller indløbet fra udløbet. Den åbne ende af sien sidder i et sæde i væggen, så al væsken skal ind i sien og ud gennem trådvævet, før den kan løbe videre.' },
    { id: 's_si', lag: 'dele', navn: 'Si', def: 'En cylinder af rustfrit trådvæv. Væsken løber ind i den åbne ende og ud gennem maskerne, og partikler, der er større end maskerne, bliver inde i sien. Den beskytter pumpen og ventilerne efter den mod snavs, svejseperler og belægninger.' },
    { id: 's_kurv', lag: 'dele', navn: 'Kurv', def: 'En kurv af hullet rustfrit stål uden om sien. Den bærer trådvævet, så det ikke bliver trykket sammen, når sien begynder at stoppe til, og trykket over den stiger.' },
    { id: 's_daeksel', lag: 'dele', navn: 'Dæksel', def: 'Dækslet lukker grenen og holder sien på plads. Det tages af, når sien skal renses, og sien trækkes så ud nedad. Derfor skal der være plads under smudsfangeren.' },
    { id: 's_pakning', lag: 'dele', navn: 'Pakningsring', def: 'Den flade ring mellem hus og dæksel, der tætner samlingen, når møtrikkerne er spændt.' },
    { id: 's_bolte', lag: 'dele', navn: 'Tapskruer og møtrikker', def: 'Tapskruerne sidder i huset og holder dækslet. Når dækslet skal af, skrues møtrikkerne af, og tapskruerne bliver siddende.' },
    { id: 's_prop', lag: 'dele', navn: 'Aftapningsprop', def: 'Proppen i dækslet med en pakningsring. Med den kan smudsfangeren tømmes for væske og bundfald, før dækslet tages af.' },
    { id: 'tryktab', lag: 'tryk', begreb: 'tryktab', def: 'Væsken taber tryk, når den løber gennem sien. Når sien stopper til med snavs, stiger tryktabet. Sidder smudsfangeren i sugeledningen, falder trykket ved pumpens indløb, og pumpen kan begynde at kavitere. Derfor holder man øje med trykforskellen over sien og renser den i tide.' },
  ],
  byg(T): Model {
    const snit = [new T.Plane(new T.Vector3(0, 0, -1), 0)];
    const m = materialer(T, { x: snit, z: snit });
    const mm = (x: number) => x / 300; // 1 enhed = 300 mm, så smudsfangeren bliver cirka halvanden enhed lang
    const gruppe = new T.Group();
    const u = new T.Vector3(Math.cos(VINKEL), -Math.sin(VINKEL), 0); // grenens akse (ned mod udløbet)
    const h = LÆNGDE / 2;

    /** Drejet del om x-aksen ud fra et profil [r, x] i mm. */
    const omX = (profil: [number, number][], mat: THREE.Material) => {
      const pkt = profil.map(([r, x]) => new T.Vector2(mm(r), mm(x)));
      pkt.push(pkt[0].clone());
      const g = new T.LatheGeometry(pkt, 64);
      g.rotateZ(-Math.PI / 2); // drejeaksen y → x
      return new T.Mesh(g, mat);
    };
    /** Drejet del om grenens akse ud fra et profil [r, s] i mm (s langs grenen fra rørets akse). */
    const omGren = (profil: [number, number][], mat: THREE.Material) => {
      const pkt = profil.map(([r, s]) => new T.Vector2(mm(r), mm(s)));
      pkt.push(pkt[0].clone());
      const g = new T.LatheGeometry(pkt, 64);
      const mesh = new T.Mesh(g, mat);
      mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), u);
      return mesh;
    };

    // Hus (100): ind- og udløb med flanger, bugen omkring skillevæggen og grenen med flange til dækslet
    const R_Y = R_IND + VAEG;
    const hus = new T.Group();
    hus.add(omX([[R_IND, -h], [D / 2, -h], [D / 2, -h + B], [R_Y, -h + B], [R_Y, -150], [R_IND, -150]], m.hus));
    hus.add(omX([[R_IND, 150], [R_Y, 150], [R_Y, h - B], [D / 2, h - B], [D / 2, h], [R_IND, h]], m.hus));
    hus.add(omX([[R_IND, -150], [R_Y, -150], [R_BUG + VAEG, -70], [R_BUG + VAEG, 70], [R_Y, 150], [R_IND, 150], [R_BUG, 70], [R_BUG, -70]], m.hus));
    const R_G = R_GREN + VAEG;
    hus.add(omGren([[R_GREN, 120], [R_G, 120], [R_G, S_FLANGE - 24], [DÆKSEL_R + 18, S_FLANGE - 24], [DÆKSEL_R + 18, S_FLANGE], [R_GREN, S_FLANGE]], m.hus));
    // Skillevæggen: en plade vinkelret på grenen ved siens åbne ende, med et hul (sædet) til sien. Pladens kant følger
    // husets inderside: den findes ved at gå ud fra hullets midte, til punktet ikke længere er inde i huset.
    const P0 = u.clone().multiplyScalar(SI_FRA); // hullets midte (mm)
    const v = new T.Vector3(Math.sin(VINKEL), Math.cos(VINKEL), 0); // i pladens plan, opad
    const w = new T.Vector3(0, 0, 1);
    const indeR = (x: number) => (Math.abs(x) < 70 ? R_BUG : Math.abs(x) < 150 ? R_BUG + ((R_IND - R_BUG) * (Math.abs(x) - 70)) / 80 : R_IND);
    const inde = (p: THREE.Vector3) => {
      if (Math.hypot(p.y, p.z) < indeR(p.x)) return true;
      const s = p.dot(u);
      return s > 0 && s < S_FLANGE && p.clone().addScaledVector(u, -s).length() < R_GREN;
    };
    const kant: THREE.Vector2[] = [];
    for (let i = 0; i < 72; i++) {
      const a = (2 * Math.PI * i) / 72;
      const ret = v.clone().multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a));
      let r = SI_R;
      while (r < 400 && inde(P0.clone().addScaledVector(ret, r + 2))) r += 2;
      kant.push(new T.Vector2(mm(r * Math.cos(a)), mm(r * Math.sin(a))));
    }
    const pladeForm = new T.Shape(kant);
    pladeForm.holes.push(new T.Path().absarc(0, 0, mm(SI_R - 6), 0, 2 * Math.PI, true));
    const pladeGeo = new T.ExtrudeGeometry(pladeForm, { depth: mm(12), bevelEnabled: false, curveSegments: 48 });
    const plade = new T.Mesh(pladeGeo, m.hus);
    // Pladens lokale x → v, y → w, z → −u (tykkelsen ind mod indløbet)
    plade.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(v, w, u.clone().negate()));
    plade.position.copy(P0.clone().addScaledVector(u, 6).multiplyScalar(mm(1)));
    hus.add(plade);
    gruppe.add(hus);

    // Si (758): trådvæv som et gitter, med en ring i hver ende
    const siGruppe = new T.Group();
    const væv = new T.MeshBasicMaterial({ color: 0x9aa3ad, wireframe: true, clippingPlanes: snit });
    const siGeo = new T.CylinderGeometry(mm(SI_R), mm(SI_R), mm(SI_TIL - SI_FRA), 64, 26, true);
    siGeo.translate(0, mm((SI_FRA + SI_TIL) / 2), 0);
    const si = new T.Mesh(siGeo, væv);
    si.userData.åben = true;
    si.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), u);
    siGruppe.add(si);
    siGruppe.add(omGren([[SI_R - 6, SI_FRA], [SI_R + 1, SI_FRA], [SI_R + 1, SI_FRA + 10], [SI_R - 6, SI_FRA + 10]], m.staalSnit));
    siGruppe.add(omGren([[0.01, SI_TIL - 3], [SI_R + 1, SI_TIL - 3], [SI_R + 1, SI_TIL], [0.01, SI_TIL]], m.staalSnit));
    // Kurv (191): hullet plade uden om sien (grove masker)
    const kurvMat = new T.MeshBasicMaterial({ color: 0x6f7987, wireframe: true, clippingPlanes: snit });
    const kurvGeo = new T.CylinderGeometry(mm(SI_R + 5), mm(SI_R + 5), mm(SI_TIL - SI_FRA - 10), 24, 8, true);
    kurvGeo.translate(0, mm((SI_FRA + SI_TIL + 10) / 2), 0);
    const kurv = new T.Mesh(kurvGeo, kurvMat);
    kurv.userData.åben = true;
    kurv.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), u);
    gruppe.add(siGruppe, kurv);

    // Pakningsring (411.1), dæksel (160) med en tap, der holder sien, og aftapningsprop (911) med pakningsring (411.2)
    const pakning = omGren([[R_GREN, S_FLANGE], [DÆKSEL_R + 10, S_FLANGE], [DÆKSEL_R + 10, S_FLANGE + 3], [R_GREN, S_FLANGE + 3]], m.pakning);
    const dæksel = omGren([
      [12, SI_TIL], [SI_R + 2, SI_TIL], [SI_R + 2, S_FLANGE + 3], [DÆKSEL_R + 18, S_FLANGE + 3],
      [DÆKSEL_R + 18, S_FLANGE + 3 + DÆKSEL_T], [30, S_FLANGE + 3 + DÆKSEL_T], [30, S_FLANGE + 3 + DÆKSEL_T + 12], [12, S_FLANGE + 3 + DÆKSEL_T + 12],
    ], m.hus);
    const sTop = S_FLANGE + 3 + DÆKSEL_T + 12;
    const prop = new T.Group();
    const propSkaft = omGren([[0.01, sTop - 20], [11, sTop - 20], [11, sTop + 3], [0.01, sTop + 3]], m.staal);
    const propHoved = sekskant(T, mm(14), 0, mm(10), m.staal);
    propHoved.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), u);
    propHoved.position.copy(u.clone().multiplyScalar(mm(sTop + 3)));
    const propRing = omGren([[11, sTop], [18, sTop], [18, sTop + 3], [11, sTop + 3]], m.pakning);
    prop.add(propSkaft, propHoved, propRing);
    // Tapskruer (902) og møtrikker (920) på en kreds i dækslets flange (seks, antaget)
    const bolte = new T.Group();
    const b1 = new T.Vector3(0, 0, 1).cross(u).normalize();
    const b2 = new T.Vector3().crossVectors(u, b1);
    for (let i = 0; i < 6; i++) {
      const a = (2 * Math.PI * i) / 6 + Math.PI / 6;
      const c = b1.clone().multiplyScalar(Math.cos(a)).addScaledVector(b2, Math.sin(a)).multiplyScalar(DÆKSEL_R + 2);
      const stud = new T.Mesh(new T.CylinderGeometry(mm(8), mm(8), mm(DÆKSEL_T + 45), 16), m.staal);
      stud.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), u);
      stud.position.copy(c.clone().addScaledVector(u, S_FLANGE + 3 + DÆKSEL_T / 2).multiplyScalar(mm(1)));
      const nut = sekskant(T, mm(13), 0, mm(14), m.staal);
      nut.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), u);
      nut.position.copy(c.clone().addScaledVector(u, S_FLANGE + 3 + DÆKSEL_T).multiplyScalar(mm(1)));
      bolte.add(stud, nut);
    }
    gruppe.add(pakning, dæksel, prop, bolte);

    // Væsken: ind fra venstre, ned i siens åbne ende, ud gennem trådvævet og op forbi skillevæggen til udløbet. Trykket
    // falder lidt over sien.
    const kurver: [number, number, number][][] = [-1, 0, 1].map((k) => {
      const zz = k * 22;
      const ned = (s: number, r: number) => u.clone().multiplyScalar(s).addScaledVector(v, r);
      const pk = [
        new T.Vector3(-h - 80, k * 18, zz), new T.Vector3(-110, k * 14, zz), ned(SI_FRA + 20, 10 + k * 25),
        ned(150, 30 + k * 20), ned(200, SI_R + 15), ned(120, SI_R + 22), new T.Vector3(120, 20 + k * 15, zz),
        new T.Vector3(h + 80, k * 18, zz),
      ];
      return pk.map((p, i) => [mm(p.x), mm(p.y), i >= 2 && i <= 5 ? mm(zz) : mm(p.z)] as [number, number, number]);
    });
    const strøm = strømbånd(T, kurver, { start: TRYKFARVER.lav, slut: TRYKFARVER.lav, radius: mm(9), fart: 0.3, antal: 40, opacitet: 0.85 });
    gruppe.add(strøm.gruppe);

    const p = (x: number, y: number) => new T.Vector3(mm(x), mm(y), 0);
    const på = (s: number, r: number) => u.clone().multiplyScalar(s).addScaledVector(v, r).multiplyScalar(mm(1));
    return {
      gruppe,
      ankre: {
        s_hus: p(-170, R_Y),
        s_vaeg: på(SI_FRA, SI_R + 25),
        s_si: på(200, -SI_R),
        s_kurv: på(140, -SI_R - 5),
        s_daeksel: på(S_FLANGE + 20, -(DÆKSEL_R - 10)),
        s_pakning: på(S_FLANGE + 1, DÆKSEL_R + 5),
        s_bolte: på(S_FLANGE + DÆKSEL_T + 10, DÆKSEL_R + 2),
        s_prop: på(sTop + 8, 0),
        tryktab: på(120, SI_R + 10),
      },
      lagObjekter: { tryk: [strøm.gruppe] },
      kamera: { position: [0.7, -0.15, 4.3], mål: [0.1, -0.3, 0] },
      opdater(t) {
        strøm.opdater(t);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: new T.Vector3(-mm(h), 0, 0), retning: new T.Vector3(-1, 0, 0), dn: DN },
        ud: { punkt: new T.Vector3(mm(h), 0, 0), retning: new T.Vector3(1, 0, 0), dn: DN },
      },
    };
  },
};

// Præisoleret fjernvarmerør (enkeltrør) Brugg PREMANT UNO DN 100 i isoleringstykkelse 2, tegnet efter Bruggs
// systembeskrivelse "PREMANT district heating pipe" (PRE_GB_BRG_juni26, 15.06.2026): medierørets mål og kapperørets
// yderdiameter fra tabellen for UNO-røret (PRE 6.115), den frie rørende fra målskitsen samme sted, kapperørets mindste
// godstykkelse fra tabellen i PRE 6.106 og overvågningstrådene i det nordiske system fra samme side.
// Røret ligger langs x. Til venstre er den fri rørende med svejsefasen, og alarmtrådene er bøjet ud af skummet som på
// målskitsen; til højre er røret skåret over, så lagene ses i enden. Fra midten og mod højre er en kile på en
// tredjedel af omkredsen skåret væk foroven, så alarmtrådene klokken ti og to ligger i snitfladerne.
import type * as THREE from 'three';
import { drej, elstrøm, materialer, strømbånd, TRYKFARVER, type Kile } from './dele';
import type { Komponent, Model } from './typer';

// Fra databladet (UNO, DN 100, isoleringstykkelse 2). Mål i mm.
const DN = 100;
const D_STÅL = 114.3; // medierørets yderdiameter
const S_STÅL = 3.6; // medierørets godstykkelse
const D_KAPPE = 225; // kapperørets yderdiameter
const S_KAPPE = 3.5; // kapperørets mindste godstykkelse (rør med yderdiameter 225)
const FRI_ENDE = 200; // medierøret uden isolering i hver ende
const A_TRÅD = 1.5; // overvågningstrådenes tværsnit i mm² (nordisk system: en blank og en fortinnet kobbertråd)
// Afledt
const R_STÅL = D_STÅL / 2;
const RI_STÅL = R_STÅL - S_STÅL;
const R_KAPPE = D_KAPPE / 2;
const RI_KAPPE = R_KAPPE - S_KAPPE;
const R_TRÅD_TYK = Math.sqrt(A_TRÅD / Math.PI); // trådens radius
// Antaget
const R_TRÅD = (R_STÅL + RI_KAPPE) / 2; // trådene ligger midt i skummet
const FAS = { rod: 1.6, vinkel: Math.PI / 6 }; // svejsefasen: rodflade og fasvinkel (DIN 2559 nr. 22, som databladet henviser til)
const X_ENDE = -350; // medierørets ende
const X_KAPPE = X_ENDE + FRI_ENDE; // skummet og kapperøret begynder
const X_KILE = 20; // kilen begynder
const X_SNIT = 350; // røret er skåret over her (leveret er det seks, tolv eller seksten meter langt)
// Kilen foroven: drejede dele langs x har lokal x → verdens −z og lokal y → verdens y, så vinklen φ fra lokal +x ligger
// i verdens (y, z) = (sin φ, −cos φ). Kilen [π/6, 5π/6] er den øverste tredjedel; trådene sidder klokken to og ti.
const KILE: Kile = [Math.PI / 6, (5 * Math.PI) / 6];
const TRÅDE = [Math.PI / 6, (5 * Math.PI) / 6];
const yz = (φ: number, r: number): [number, number] => [r * Math.sin(φ), -r * Math.cos(φ)];

export const fjernvarmeroer: Komponent = {
  id: 'fjernvarmeroer',
  titel: 'Præisoleret fjernvarmerør',
  beskrivelse: 'Præisoleret fjernvarmerør med en kile skåret ud, så man kan se ind i det: et medierør af stål, stift PUR-skum og et kapperør af PE-HD, der er bundet sammen til ét rør. To alarmtråde i skummet afslører fugt, og den fri rørende er klar til at blive svejst.',
  fag: 'Anlæg til energiforsyning',
  kilde: {
    titel: 'PREMANT district heating pipe (system description)',
    udgiver: 'BRUGG Pipes',
    udgave: 'PRE_GB_BRG_juni26, 15.06.2026',
    url: 'https://www.bruggpipes.com/fileadmin/user_upload/downloads_en/premant/PRE_GB_BRG_juni26.pdf',
    model: 'PREMANT UNO DN 100 isoleringstykkelse to',
    maal: [
      'Medierørets yderdiameter og godstykkelse og kapperørets yderdiameter for isoleringstykkelse to (tabellen for UNO-røret)',
      'Den fri rørende uden isolering (målskitsen for UNO-røret)',
      'Kapperørets mindste godstykkelse (tabellen over kapperør af PE-HD)',
      'Overvågningstrådene i det nordiske system: en blank og en fortinnet kobbertråd og deres tværsnit',
    ],
    antaget: [
      'Trådenes plads: klokken ti og to og midt i skummet; databladet giver ikke deres plads',
      'Svejsefasen er tegnet efter den norm, databladet henviser til',
      'Røret er vist som et kort stykke; leveret er det seks, tolv eller seksten meter langt',
      'Trådene stikker et stykke ud af skummet ved rørenden, klar til at blive forbundet i samlingen',
    ],
    stykliste: 'Systembeskrivelsen: medierør, varmeisolering, kapperør og overvågningstråde',
  },
  dele: [
    { navn: 'Medierør', label: 'fjv_staal' },
    { navn: 'Varmeisolering', label: 'fjv_pur' },
    { navn: 'Kapperør', label: 'fjv_kappe' },
    { navn: 'Overvågningstråde', label: 'fjv_traad' },
  ],
  labels: [
    { id: 'fjv_staal', lag: 'dele', gruppe: 'Opbygning', navn: 'Medierør', def: 'Et svejst stålrør af kedelstål, der fører fjernvarmevandet. Det tager trykket og de kræfter, der opstår, når røret bliver varmt og vil udvide sig, men holdes fast af jorden gennem skummet og kapperøret.' },
    { id: 'fjv_pur', lag: 'dele', gruppe: 'Opbygning', navn: 'PUR-isolering', def: 'Stift polyurethanskum, opskummet med cyclopentan mellem medierøret og kapperøret. Skummet isolerer og binder de to rør sammen, så de bevæger sig som ét rør i jorden.' },
    { id: 'fjv_kappe', lag: 'dele', gruppe: 'Opbygning', navn: 'Kapperør', def: 'Kapperøret af PE-HD holder vand og jord ude og beskytter skummet. Friktionen mellem kapperøret og jorden holder røret på plads, når medierøret vil udvide sig.' },
    { id: 'fjv_traad', lag: 'dele', gruppe: 'Opbygning', navn: 'Alarmtråde', def: 'To kobbertråde, en blank og en fortinnet, er skummet ind i hele rørets længde. Ved hver samling forbindes de, så de danner en sløjfe gennem hele ledningen.' },
    { id: 'fjv_ende', lag: 'dele', gruppe: 'Opbygning', navn: 'Fri rørende', def: 'For enden er medierøret uden isolering og har en svejsefas, så rørene kan svejses sammen. Bagefter lukkes samlingen med en muffe, der fyldes med PUR-skum på stedet og krympes eller svejses tæt.' },
    { id: 'fjernvarme', lag: 'tryk', begreb: 'fjernvarme', def: 'Varmt vand fra værket løber ud til forbrugerne i fremløbsrøret og tilbage i returrøret. Jo koldere returen er, jo mere varme har hver liter vand afleveret.' },
    { id: 'tryktab', lag: 'tryk', begreb: 'tryktab' },
    { id: 'fjv_varmetab', lag: 'effekt', navn: 'Varmetab', symbol: 'q', enhed: 'W/m', def: 'Varmen løber fra det varme vand ud gennem skummet og kapperøret til jorden. Tabet pr. meter rør er mindre med tykkere isolering, og derfor findes røret med tre isoleringstykkelser.' },
    { id: 'varmeledningsevne', lag: 'effekt', begreb: 'varmeledningsevne', def: 'Hvor godt et materiale leder varme. PUR-skummet leder varme meget dårligt, fordi det mest består af små lukkede celler med gas. Får skummet fugt, leder det meget bedre, og varmetabet stiger.' },
    { id: 'fjv_alarm', lag: 'strom', navn: 'Alarmsløjfe', def: 'Et overvågningsinstrument sender en lille målestrøm ud ad den ene tråd og hjem ad den anden. Så kan det se, om en tråd er brudt, og med en puls kan det finde stedet, hvor skummet er blevet vådt.' },
    { id: 'isolationsmaaling', lag: 'strom', begreb: 'isolationsmaaling', def: 'Instrumentet måler modstanden mellem trådene og medierøret. Tørt skum isolerer godt; kommer der vand ind gennem en utæt samling eller en revne i kapperøret, falder modstanden, og der gives alarm.' },
  ],
  byg(T): Model {
    const m = materialer(T);
    const mm = (x: number) => x / 250; // 1 enhed = 250 mm
    const gruppe = new T.Group();
    // Drejet del langs x: profilet er [r, x]
    const langsX = (profil: [number, number][], mat: THREE.Material, kile?: Kile) => {
      const g = new T.Group();
      g.rotation.y = Math.PI / 2; // lokal z → verdens x, lokal x → verdens −z
      g.add(drej(T, profil.map(([r, x]) => [mm(r), mm(x)] as [number, number]), mat, { kile, segmenter: 128 }));
      gruppe.add(g);
      return g;
    };
    // Et stykke uden kile fra x0 til x1 og et med kile fra x1 til x2
    const lag = (rInd: number, rUd: number, x0: number, x1: number, x2: number, mat: THREE.Material) => {
      langsX([[rInd, x0], [rUd, x0], [rUd, x1], [rInd, x1]], mat);
      langsX([[rInd, x1], [rUd, x1], [rUd, x2], [rInd, x2]], mat, KILE);
    };

    // Medierøret med svejsefasen i den fri ende
    const fasL = (S_STÅL - FAS.rod) * Math.tan(FAS.vinkel);
    langsX([[RI_STÅL, X_ENDE], [RI_STÅL + FAS.rod, X_ENDE], [R_STÅL, X_ENDE + fasL], [R_STÅL, X_KILE], [RI_STÅL, X_KILE]], m.staal);
    langsX([[RI_STÅL, X_KILE], [R_STÅL, X_KILE], [R_STÅL, X_SNIT], [RI_STÅL, X_SNIT]], m.staal, KILE);
    // PUR-skummet og kapperøret
    lag(R_STÅL, RI_KAPPE, X_KAPPE, X_KILE, X_SNIT, m.skum);
    lag(RI_KAPPE, R_KAPPE, X_KAPPE, X_KILE, X_SNIT, m.kappe);

    // Alarmtrådene: lige gennem skummet og et stykke ud ved rørenden. Den fortinnede (sølvgrå) ligger klokken to i den
    // bageste snitflade, hvor den ses bedst mod skummet; den blanke kobbertråd klokken ti.
    const trådVej = (φ: number): [number, number, number][] => {
      const [y, z] = yz(φ, R_TRÅD);
        return [
        [X_SNIT, y, z], [X_KILE, y, z], [X_KAPPE + 40, y, z], [X_KAPPE, y, z],
        [X_KAPPE - 45, y, z],
      ];
    };
    const trådMat = [m.staal, m.kobber];
    TRÅDE.forEach((φ, i) => {
      const kurve = new T.CatmullRomCurve3(trådVej(φ).map(([x, y, z]) => new T.Vector3(mm(x), mm(y), mm(z))), false, 'catmullrom', 0.2);
      gruppe.add(new T.Mesh(new T.TubeGeometry(kurve, 320, mm(R_TRÅD_TYK), 8, false), trådMat[i]));
    });

    // Vandet i medierøret (gennemsigtigt) og strømmen gennem det: fremløb, varmt og med det høje tryk
    const vandMat = m.olie.clone();
    vandMat.opacity = 0.35;
    const vand = langsX([[0, X_ENDE + 1], [RI_STÅL - 0.3, X_ENDE + 1], [RI_STÅL - 0.3, X_SNIT], [0, X_SNIT]], vandMat, KILE);
    const linjer: [number, number][] = [[28, 0], [4, -24], [4, 24], [-22, 0]];
    const strøm = strømbånd(T, linjer.map(([y, z]) => [X_ENDE + 2, -100, 100, X_SNIT].map((x) => [mm(x), mm(y), mm(z)] as [number, number, number])), {
      start: TRYKFARVER.høj, radius: mm(3.2), fart: 0.2, antal: 18, opacitet: 0.85,
    });
    gruppe.add(strøm.gruppe);

    // Varmetabet: fra medierøret ud gennem skummet og kapperøret, vist i rørets endeflade
    const varme = strømbånd(T, [7, 8, 9, 10, 11, 12, 13].map((k) => {
      const φ = (k * Math.PI) / 6 - Math.PI / 12;
      return [R_STÅL + 2, (R_STÅL + RI_KAPPE) / 2, RI_KAPPE, R_KAPPE + 8].map((r) => {
        const [y, z] = yz(φ, r);
        return [mm(X_SNIT + 1.5), mm(y), mm(z)] as [number, number, number];
      });
    }), { start: 0xd0342c, slut: 0x5a8fd8, radius: mm(2.8), fart: 0.12, antal: 6, opacitet: 0.9 });
    gruppe.add(varme.gruppe);

    // Målestrømmen i alarmsløjfen: ud ad den blanke tråd og hjem ad den fortinnede (sløjfen lukkes for enden af ledningen).
    // Linjen ligger lige uden for snitfladen, så den ses i kilen.
    const sløjfe = elstrøm(T, TRÅDE.map((φ, i) => {
      const ud = φ < Math.PI / 2 ? φ + 0.03 : φ - 0.03; // lidt ind i kilen
      const vej = trådVej(φ).map(([x, y, z]) => {
        if (x < X_KILE) return [x, y, z] as [number, number, number];
        const [yy, zz] = yz(ud, R_TRÅD);
        return [x, yy, zz] as [number, number, number];
      });
      const v = i === 1 ? [...vej].reverse() : vej;
      return v.map(([x, y, z]) => [mm(x), mm(y), mm(z)] as [number, number, number]);
    }), { radius: mm(1.8), fart: 0.1, afstand: mm(26) });
    gruppe.add(sløjfe.gruppe);

    const p = (x: number, y: number, z = 0) => new T.Vector3(mm(x), mm(y), mm(z));
    const på = (x: number, φ: number, r: number) => p(x, ...yz(φ, r));
    return {
      gruppe,
      ankre: {
        fjv_staal: på(X_ENDE + 110, (5 * Math.PI) / 6, R_STÅL),
        fjv_pur: på(150, TRÅDE[0], (R_STÅL + R_TRÅD) / 2),
        fjv_kappe: på(-60, (7 * Math.PI) / 6, R_KAPPE),
        fjv_traad: på(230, TRÅDE[0] + 0.03, R_TRÅD),
        fjv_ende: på(X_ENDE + 1, (4 * Math.PI) / 3, R_STÅL - 1.5),
        fjernvarme: p(240, 14, 0),
        tryktab: p(60, 22, -12),
        fjv_varmetab: på(X_SNIT + 1.5, (19 * Math.PI) / 12, (R_STÅL + RI_KAPPE) / 2),
        varmeledningsevne: på(X_SNIT + 1.5, (11 * Math.PI) / 12, (R_STÅL + RI_KAPPE) / 2 + 12),
        fjv_alarm: på(260, TRÅDE[0] + 0.03, R_TRÅD),
        isolationsmaaling: på(90, TRÅDE[0], (R_STÅL + R_TRÅD) / 2),
      },
      lagObjekter: { tryk: [strøm.gruppe, vand], effekt: [varme.gruppe], strom: [sløjfe.gruppe] },
      kamera: { position: [2.4, 2.1, 2.6], mål: [0.1, 0, 0] },
      opdater(t) {
        strøm.opdater(t);
        varme.opdater(t);
        sløjfe.opdater(t, 1);
      },
      enhedPrMm: mm(1),
      tilslutninger: {
        ind: { punkt: p(X_ENDE, 0), retning: new T.Vector3(-1, 0, 0), dn: DN },
        ud: { punkt: p(X_SNIT, 0), retning: new T.Vector3(1, 0, 0), dn: DN },
      },
    };
  },
};

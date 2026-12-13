# Kode: sådan er en komponentfil bygget

Læs de eksisterende komponenter i `src/komponenter/` som eksempler: `centrifugalpumpe.ts` og `tandhjulspumpe.ts`. Typerne står i `typer.ts`, hjælperne i `dele.ts` og tjekket i `tjek.ts`.

## Indhold

1. Filens opbygning
2. Koordinater, skala og snit
3. Hjælpere i dele.ts
4. Labels og ankre
5. Kilde, bilag og dele
6. Kamera og bevægelse

## 1. Filens opbygning

```ts
// <Komponent> tegnet efter <producent>s <dokument> for <størrelse> (se kilde nedenfor). Mål i mm fra databladet,
// skaleret med mm(); det, databladet ikke viser, er antaget og står i kilde.antaget.
// <Kort om koordinater: hvilken akse akslen ligger langs, hvad snittet fjerner.>
import type * as THREE from 'three';
import type { Komponent } from './typer';
import { cylZ, manometer, materialer, strømbånd, TRYKFARVER } from './dele';

const mm = (x: number) => x / 438; // 1 enhed = <karakteristisk mål>

// Fra databladet (<størrelse>, s. <n>)
const R_AKSEL = mm(42 / 2); // d5 = 42 mm, s. 19
// …

// Antaget (ikke i databladet)
const VAEG = 0.04; // godstykkelse
// …

export const minKomponent: Komponent = {
  id: 'min-komponent',            // url: /komponenter/min-komponent/
  titel: 'Min komponent',         // uden tal
  beskrivelse: '…',               // én sætning: hvad man ser, uden tal
  fag: 'Centrifugalpumper',       // vises som linktekst til formlerne
  formler: '/formler/pumpe/',     // valgfri; bygget tjekker, at siden findes
  kilde: { … },                   // se afsnit 5
  dele: [ … ],                    // se afsnit 5
  labels: [ … ],                  // se afsnit 4
  byg(T) {
    // Byg geometrien med T (three.js), ikke med en import: filen skal også kunne køre ved build.
    return { gruppe, ankre, lagObjekter, kamera, opdater };
  },
};
```

Regler for koden:

- **Ingen DOM i `byg()`.** Brug ikke `document`, `window` eller canvas-teksturer. tjek.ts kører `byg()` i Node ved build.
- **Én konstant pr. mål.** Navngiv konstanten, så bogstavet fra tegningen kan genkendes, og skriv målet og siden i kommentaren.
- **Afledte størrelser regnes ud i koden**, ikke i hovedet, fx `const FL_X = HUS_X / 2 + …`.
- **Sammensatte dele** (en akseltætning, et leje) bygges som en `T.Group` med egne meshes pr. deldel, så de kan genkendes.
- **Genbrug:** skal den samme slags del bruges i flere modeller, så læg den i `dele.ts` som hjælper med mål som parametre.

## 2. Koordinater, skala og snit

- **Akser:** y er op. Vælg en lokal ramme, hvor det er naturligt at tegne, fx akslen langs lokal z. Drej så en `lokal`-gruppe på plads i verden: `lokal.rotation.y = Math.PI / 2` lægger lokal z langs verdens x.
- **Skala:** vælg `mm()`, så den største udstrækning bliver cirka tre til seks enheder. tjek.ts kræver mellem en og tolv.
- **Snit:**
  - Snit laves med clipping-planer i **verdenskoordinater**:
    - `new T.Plane(new T.Vector3(-1, 0, 0), 0)` fjerner verdens x > 0.
    - `new T.Plane(new T.Vector3(0, 0, -1), 0)` fjerner verdens z > 0.
  - `materialer(T, { x: [...], z: [...], kryds: true })` giver materialer, der er skåret med x-planerne (`hus`, `roterende`), z-planerne (`husSnitZ`, `staalSnit`, `lejeSnit`, `gummi`, `kul`, `keramik`, `fjeder`, `bronze`, `pakning`, `alu`, `plast`) eller slet ikke (`staal`, `leje`, `roterendeHel` …). Med `kryds: true` fjernes kun det, der ligger bag alle planerne: et kvartsnit som på en snittegning. Til et kvartsnit giver man samme to planer til både x og z.
  - Skær huse, dæksler og de indre dele, så man ser deres tværsnit, som på producentens snittegning. Vis aksler, kiler, møtrikker, skruehoveder uden for snittet og kugler hele.
- **Lukkede snitflader.** En skåret del skal stå massiv i snittet, ikke som en tom skal. Der er to måder:
  1. **Automatisk (`snitflader.ts`).** Viseren (og nærbilledet) kalder `lukSnitflader(model.gruppe)`, som lukker snittet i alle skårne, uigennemsigtige meshes med stencil-bufferen. Snitfladen får materialets farve.
     - Delen skal være et **lukket** mesh: `ExtrudeGeometry`, `LatheGeometry` med lukket profil (`drej` lukker selv), `CylinderGeometry`, en lukket `TubeGeometry`. Et åbent mesh markeres med `mesh.userData.åben = true`, ellers bliver snitfladen tegnet forkert.
     - Et omrids til `ExtrudeGeometry` med huller skal gå mod uret. Spejler du et omrids (x → −x), går det med uret, og så vender hullernes sider forkert: vend punkterne først (`T.ShapeUtils.isClockWise`).
     - Dele i samme materiale får samme farve i snittet. Lad ikke to massive dele af forskelligt materiale overlappe ved snitplanet.
     - Gennemsigtige materialer (olie) lukkes ikke.
  2. **Med kile (`drej(T, profil, mat, { kile: [fra, til] })`)** til runde dele om en akse, der ligger i en drejet `lokal`-gruppe: delen tegnes uden kilen, og profilet lægges som snitflade i de to halvplaner. Kilen er vinklerne i delens eget xy-plan, mod uret fra +x; et kvartsnit, der fjerner lokal x < 0 og y > 0, er `[Math.PI / 2, Math.PI]`. Delen må ikke dreje om akslen. `kugleleje`, `oring` og `fjeder` tager også `kile`.

## 3. Hjælpere i dele.ts

| Hjælper | Hvad den gør |
|---|---|
| `materialer(T, snit)` | Standardmaterialerne: hus, husSnitZ, roterende, roterendeHel, staal, leje, fod, skive, ramme, viser, olie. Ens farver på tværs af modeller: huse er lysegrå, roterende dele orange. |
| `cylZ(T, r, z0, z1, mat, indre = 0, segmenter = 48)` | Cylinder langs z fra z0 til z1. Er `indre` > 0, bliver den et rør. |
| `drej(T, profil, mat, { kile?, segmenter? })` | Drejet del om z: profilet er en kontur af `[r, z]`, som lukkes selv. Uden kile et `Mesh`, med kile en `Group` med lukkede snitflader. Til huse, ringe, bælge, tætninger. |
| `kugleleje(T, m, { d, D, B, zMidt, ring?, kile? })` | Sporkugleleje med ringe, bur og kugler. Returnerer `{ gruppe, drejBur(vinkel) }`; kald `drejBur` med cirka 40 % af akslens vinkel. Med kile skjules kuglerne i det bortskårne stykke. |
| `oring(T, rMidt, rSnor, z, mat, kile?)` | O-ring (torus) om z. Bruges også til ringfjederen (krampefjederen) i en læbetætning. |
| `fjeder(T, rMidt, rTraad, z0, z1, vindinger, mat, kile?)` | Skruefjeder om z. Tråden er et åbent rør (`userData.åben`); med kile lukkes trådens snit med små skiver. |
| `sekskant(T, r, z0, z1, mat, hul = 0)` | Sekskant langs z, fx en møtrik. |
| `manometer(T, m, punkt, stud, front, str = 1)` | Manometer på et målepunkt. Returnerer `{ gruppe, midt }`; `midt` bruges som anker for p₁/p₂. Brug `str` > 1 på små modeller. |
| `strømbånd(T, kurver, { start, midt?, slut?, midtVed?, radius?, fart?, antal?, opacitet? })` | Væsken som bånd langs kurver (lister af `[x, y, z]`). Returnerer `{ gruppe, opdater(t) }`. Læg gruppen i `lagObjekter.tryk`, så den følger laget "Tryk og flow". |
| `TRYKFARVER` | `lav` (blå), `midt` (turkis), `høj` (guld). Sugeside starter `lav`, trykside slutter `høj`. |
| `elstrøm(T, kurver, { radius?, fart?, afstand?, opacitet? })` | Strøm i ledere (laget `strom`): en citrongul linje langs hver leder og hvide ladninger, der vandrer i strømmens retning fra kurvens første punkt. Returnerer `{ gruppe, opdater(t, styrke) }`; `styrke` er −1 til 1 (fortegnet er retningen, vekselstrøm skifter fortegn). Læg gruppen i `lagObjekter.strom`. |
| `feltlinjer(T, løkker, { radius?, fart?, afstand?, opacitet? })` | Magnetfelt (laget `strom`): lukkede violette løkker med pile i feltets retning. En feltlinje er altid lukket: gennem jernet og tilbage. Samme `opdater(t, styrke)`. |
| `STRØMFARVER` | `strøm` (citrongul) og `felt` (violet), så strøm og felt ikke forveksles med trykfarverne. |

Materialerne til de indre dele findes allerede: `gummi` (næsten sort), `kul` (mørkegrå), `keramik` (næsten hvid), `fjeder` (fjederstål), `bronze` (gylden), `pakning` (grågrøn), `alu` (blågrå), `plast` (hvid), `foring` (mørkegrå gummi), `kobber`, `jern` (elektroblik), `skum` (okkergul PUR-isolering), `kappe` (mørkegrå PE-HD-kapperør), `uld` (lys gul mineraluld), `glas` (gennemsigtigt), `absorber` (blå selektiv flade) og `magnet` (mørk blågrå permanentmagnet). Mangler der et stof, så tilføj det i `materialer()` med en kommentar, så alle modeller bruger samme farve til samme stof.

Lav ikke dine egne materialer med `new MeshStandardMaterial` i komponentfilen. Det gjorde knap hver tredje model i december 2026, og resultatet var, at stål, huse og roterende dele havde forskellige farver fra model til model, og at mørkegrå dele forsvandt mod den mørke baggrund. Har du brug for en farve, der ikke findes, så læg den i `materialer()`.

## 4. Labels og ankre

```ts
labels: [
  { id: 'hjul', lag: 'dele', navn: 'Pumpehjul', def: 'Egne ord: hvad delen gør, og hvorfor den ser sådan ud.' },
  { id: 'flow', lag: 'tryk', begreb: 'flow' },                 // alt fra begreber.json
  { id: 'p2', lag: 'tryk', begreb: 'tryk', navn: 'Afgangstryk', symbol: 'p_2', enhed: 'bar (Pa)', def: '…' },
],
```

- **Felter:**
  - `begreb` slår navn, symbol, enhed og definition op i `src/data/studie/begreber.json`. Felterne på labelet overskriver begrebets.
  - `symbol` bruger `_` for sænket skrift (`p_1`).
- **Ingen ASCII-cifre** i navn, definition og enhed. ², ³ og ⁻¹ er tilladt, fx `n²`.
- **Definitionen** forklarer funktionen, ikke bare navnet. Den er kort, på dansk og i egne ord. Den nævner, hvad der går galt, hvis delen svigter, når det er relevant for drift og vedligehold.
- **Ankre:**
  - Ankre er punkter i **verdenskoordinater**, ét pr. label: `ankre: { hjul: v(0.3, -0.3, -0.05), … }`.
  - Er delene bygget i en roteret `lokal`-gruppe, så regn om: kald først `lokal.updateMatrixWorld(true)`, og brug så `lokal.localToWorld(new T.Vector3(x, y, z))`.
  - Sæt ankeret på en flade, der kan ses fra startkameraet, typisk i snitfladen for indre dele.
  - Et anker bag en anden del, inde i et lukket hus eller i tomt rum er en fejl: labelet vises alligevel og peger på det forkerte. Galleriet melder skjulte ankre og ankre uden for billedet.
  - Ankre på dele, der drejer, skal følge med (regn dem om i `opdater`), ellers peger labelet ud i luften, når delen har drejet. Det er ofte nemmere at sætte ankeret på en rund del, der ser ens ud, uanset hvordan den står.
  - Ankeret er kun prikken: teksten står ude ved siden af modellen med en streg ind til prikken (`labelplacering.ts`, fælles for viseren og galleriet). Læg derfor aldrig et anker et sted for at få teksten et bestemt sted hen; læg det på delen.
  - Spred ankrene. Ligger mange tæt, krydser stregerne hinanden, og det er svært at se, hvilken tekst der hører til hvilken prik.

## 5. Kilde, bilag og dele

```ts
kilde: {
  titel: 'Data booklet …',                 // dokumentets titel, som den står
  udgiver: 'Grundfos',
  udgave: '98255748 0812',                 // dokumentnummer/udgave
  url: 'https://…',                        // producentens link, https
  model: 'NK 125-400 …',                   // den konkrete størrelse, målene er taget fra
  maal: ['Akslens diameter og længde', …], // HVILKE mål der er taget, uden tal
  antaget: ['Spiralhusets indvendige form', …],
  stykliste: 'Snittegningen i databladets produktbeskrivelse',
  bilag: [
    { titel: '…', udgiver: 'EagleBurgmann', udgave: '…', url: 'https://…', brugtTil: 'Akseltætningens opbygning og mål' },
  ],
},
dele: [
  { navn: 'Pumpehjul', label: 'hjul' },
  { navn: 'Akseltætning', label: 'taetning' },
  { navn: 'Unbrakoskruer', label: 'skruer' },   // flere ens småting må dele ét label
],
```

- `maal`, `antaget`, `stykliste` og `brugtTil` må nævne standarder (EN 1092-1, PN 16), men ikke mål med enhed. tjek.ts stopper "42 mm".
- `dele` er producentens stykliste, position for position. Hver del peger på et label i laget `dele`.

## 6. Kamera og bevægelse

```ts
kamera: { position: [1.7, 1.2, 3.0], mål: [-0.35, 0.05, 0] },
opdater(t) {                       // t = sekunder, mens bevægelsen kører
  const vinkel = OMEGA * t;        // langsomt (cirka to rad/s), så øjet kan følge med
  hjul.rotation.z = vinkel;        // samme retning som databladets pil
  strøm.opdater(t);
},
```

- **Kameraet**
  - Afstanden mellem position og mål skal være mellem 1,5 og 14 (OrbitControls' grænser).
  - Vælg en vinkel, hvor snittet og de vigtigste indre dele ses fra start.
  - Målet er hovedmekanismen, ikke kassens midte. Hele modellen skal kunne ses, og den skal fylde det meste af billedet (galleriets `fylder` cirka 0,55 til 0,9, `beskaaret` tom). Siden vises både bredt på en computer og smalt på en telefon, så lad der være luft til siderne.
  - Lidt oppefra (cirka 20 til 35 grader) viser både snittet og oversiden. Lige forfra ser snittet fladt ud; langt oppefra forsvinder snittet.
- **Bevægelse**
  - Kuglelejers bur løber med cirka 40 % af akslens fart (`drejBur`).
  - Dele med kile står stille; kun det, der ikke er rundt, drejer. Ligger hele tandhjulet i et snit med de generelle snitflader (uden kile), kan det godt dreje: snitfladen følger med.
  - Tandhjul i indgreb drejer modsat, med forholdet mellem tandtallene.
  - Alt, der bevæger sig, skal kunne tåle store `t` (tjek.ts kører `opdater(600)`). Brug vinkler og modulo, ikke akkumulerede positioner, der vokser.

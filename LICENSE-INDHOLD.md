# Licens for indholdet

Koden bag siden (`src/lib/`, `src/pages/`, `src/layouts/`, `src/components/`, `src/styles/`, `scripts/`, `worker/`,
konfigurationsfiler og i `src/komponenter/` viseren og byggeklodserne: `viser.ts`, `dele.ts`, `snitflader.ts`,
`tjek.ts`, `typer.ts` og `index.ts`) er under MIT-licensen, se [LICENSE](LICENSE). Datafilerne nedenfor er indhold,
også når de er skrevet som `.ts`.

Indholdet er under **Creative Commons Navngivelse-DelPåSammeVilkår 4.0 International (CC BY-SA 4.0)**:
<https://creativecommons.org/licenses/by-sa/4.0/legalcode.da>

Det gælder:

- formler, begreber og stoftabeller i `src/data/studie/` og `src/data/begreb-tex.ts`
- fag og eksamensområder i `src/data/fag.ts`
- blogindlæg, formelsamlinger og tekster i `src/content/`
- komponentmodellerne i `src/komponenter/` (`centrifugalpumpe.ts`, `tandhjulspumpe.ts` og de næste, der kommer
  til)
- AI-skills og deres testopgaver i `skills/` og teksterne om dem i `src/data/skills.ts`

Du må kopiere, ændre og dele det, også kommercielt, når du

1. nævner kilden: "Claus Holgersen, maskinatlas.dk, CC BY-SA 4.0", gerne med et link, og
2. deler dine egne ændrede versioner under samme licens.

## Undtagelser

- **Portrætfotoet** `public/img/claus.webp` og CV-oplysningerne i `src/data/profil.ts` er ikke omfattet.
  Alle rettigheder forbeholdes.
- **Logoet** i `public/favicon.svg`, `public/favicon.ico` og `public/apple-touch-icon.png` er ikke omfattet.
  Alle rettigheder forbeholdes.
- **Atlasværk-logoet** i `src/components/AtlasvaerkLogo.astro` og ikonerne i `public/img/atlasvaerk/` er ikke omfattet.
  Alle rettigheder forbeholdes.
- **Kode fra andre**, der ligger i repoet (CoolProp i `public/coolprop/`), har sin egen licens. Den står i
  [TREDJEPART.md](TREDJEPART.md).

## Om kilderne

Formler, fysiske konstanter og stofdata er fakta og ikke ophavsretligt beskyttet. Stoftabellerne er regnet med
CoolProp (IAPWS-95 for vand). Forklaringer, modeller og tegninger er skrevet og tegnet fra bunden; der er ikke
kopieret tekst eller figurer fra lærebøger, undervisningsmateriale eller standarder. Hvor et tal eller eksempel
stammer fra en lærebog, et datablad (fx Grundfos), en standard (fx ISO 4406-skalaen) eller undervisningen, står
kilden ved siden af som henvisning. Opgaverne er mine egne besvarelser.

## Varemærker

Producent- og produktnavne (fx Grundfos NK eller Danfoss VF 2) er varemærker, der tilhører deres ejere. De er
nævnt for at vise, hvilket datablad en model er tegnet efter. Maskinatlas har ingen forbindelse til
producenterne, og CC BY-SA-licensen giver ingen ret til deres varemærker.

Finder du noget, der ikke burde være her, så opret et issue, så fjerner jeg det.

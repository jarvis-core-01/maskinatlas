# maskinjournalen.dk

Rigtige tal til maskinmestre – for dig og din AI: formler med regner, begreber, stoftabeller, 3D-modeller og AI-skills
fra maskinmesterstudiet, som alle må hente, bruge, rette i og dele videre. Plus en blog om studie, job og små projekter.
Siden er bygget med Astro og hostes på Cloudflare Workers som statiske filer plus et lille API til token-tælleren.

## Hent materialet

Alt ligger som almindelige filer i repoet, så du kan bruge det uden siden:

| Hvad | Fil |
|---|---|
| Formler (ligning, variabler, enheder, eksempeltal, forklaring) | `src/data/studie/formler.json` |
| Begreber med definition og formel | `src/data/studie/begreber.json` (LaTeX i `src/data/begreb-tex.ts`) |
| Stoftabeller (vand, kølemidler, fugtig luft) | `src/data/studie/stof.json` |
| Fag og eksamensområder | `src/data/fag.ts` |
| 3D-modeller (selvstændige HTML-filer, åbn dem direkte i browseren) | `public/3d/<navn>/index.html` |
| Komponentmodeller, tegnet efter producentens datablad | `src/komponenter/<navn>.ts` |
| AI-skills | `skills/<navn>/SKILL.md` |

Download det hele som zip under **Code → Download ZIP**, eller `git clone`.

## Licens

Indholdet er under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.da): brug, ret og del det,
også kommercielt, når du nævner kilden og deler dine ændringer på samme vilkår. Koden er under MIT. Se
[LICENSE-INDHOLD.md](LICENSE-INDHOLD.md) og [LICENSE](LICENSE). Portrætfotoet er ikke omfattet.
Skrifttyper og biblioteker fra andre, som er bygget ind i filerne, står i [TREDJEPART.md](TREDJEPART.md).

Finder du en fejl i en formel eller noget, der ikke burde være her, så opret et issue.

## Kør lokalt

```sh
npm install
npm run dev        # udvikling, http://localhost:4321
npm run build      # bygger til dist/
npm run preview    # viser det byggede site
```

## Indhold

| Hvad | Hvor | URL |
|---|---|---|
| Blogindlæg (markdown, KaTeX med `$…$`) | `src/content/blog/*.md` | `/blog/<fil>/` |
| Formelsamlinger (markdown, KaTeX) | `src/content/formler/*.md` | `/formler/<fil>/` |
| 3D-modeller (færdige HTML-filer fra Visualize) | `public/3d/<navn>/index.html` + en linje i `src/data/modeller.ts` | `/modeller/<navn>/` |
| Komponentmodeller (three.js, tegnet efter datablad med skill'en `komponentmodel`) | `src/komponenter/<navn>.ts` + en linje i `src/komponenter/index.ts` | `/komponenter/<navn>/` |
| Interaktive figurer (Claude-widgets) | fragment i `src/widgets/<navn>.html` + tekst i `src/content/visualiseringer/<navn>.md` (`widget: <navn>`, `fag:` et fagnavn fra `src/data/fag.ts`) + billede i `public/img/modeller/<navn>.webp` | `/modeller/<navn>/` |
| Fag (TM og Elektroteknik) med eksamensområder | `src/data/fag.ts` | `/fag/<fag>/` |
| Formler med regner (fra Formelsamlingen) | `src/data/studie/formler.json` | `/formler/<område>/` |
| Begrebsordbog | `src/data/studie/begreber.json` | `/begreber/` |
| Stoftabeller og diagrammer | `src/data/studie/stof.json` | `/stoftabeller/<stof>/` |

### Studiedata fra Formelsamlingen

Formler, begreber og stoftabeller er et øjebliksbillede fra Formelsamlingen, min egen studieapp, som ikke er
offentlig (kun områderne fra TM, Elektroteknik og automation; ingen formler med DS/HD 60364 som kilde og ingen
tabelværdier fra standarden). Hent det igen fra appen og kontrollér før udgivelse:

```sh
FORMELSAMLINGEN=http://ADRESSE:PORT npm run hent-studiedata  # skriver src/data/studie/*.json
# PowerShell: $env:FORMELSAMLINGEN = 'http://ADRESSE:PORT'; npm run hent-studiedata
npm run tjek              # læsbarhed, regning frem og baglæns, enheder i SI
git diff src/data/studie  # se hvad der er ændret
```

Rettelser til appens data står i `RETTELSER` og `BEGREB_RETTELSER` i `scripts/hent-studiedata.mjs`, til de er
rettet i appen.
`npm run build` kører `tjek` først og stopper ved fejl. Hvert eksamensområde i `src/data/fag.ts` peger på
formel-, begreb- og stof-id'er; et ukendt id stopper bygget. Et område uden indhold vises som "Under opbygning".

### Søgning

`npm run build` bygger søgeindekset med Pagefind efter Astro (`dist/pagefind/`). Alt i `<main>` på sider med
`Base.astro` kommer med; søgesiden selv (`/soeg/`) gør ikke. Søgningen virker derfor kun i det byggede site, ikke i
`npm run dev`.

### Claude-widgets

Kopiér widget-koden fra Claude uændret ind i `src/widgets/<navn>.html`. Den bliver til en selvstændig side
under `/widgets/<navn>/` med `public/widget.css`, som definerer de CSS-variabler og klasser, Claude ellers
leverer (`--text-primary`, `--color-text-primary`, `c-blue`, `.t/.ts/.th` osv.), samt Tabler-ikonerne.
Mørkt tema som standard, lyst når det er valgt med temaknappen i headeren.
`sendPrompt()` gør ingenting uden for Claude.

## Forside og token-tæller

Forsiden er `src/pages/index.astro`. CV-oplysningerne fra LinkedIn står i `src/data/profil.ts`, billedet i
`public/img/claus.webp`.

Token-tælleren (`src/components/TokenTaeller.astro`) henter tal fra `/api/tokens`, som `worker/index.ts`
svarer på ud fra KV-lageret `maskinjournalen-tokens`. Tallene kommer fra Claude Codes lokale transcripts
på de maskiner, der kører `scripts/report-tokens.mjs`. Hver maskine indberetter sine egne totaler, og
workeren lægger dem sammen.

Opsætning (én gang):

```powershell
npx wrangler login
powershell -ExecutionPolicy Bypass -File scripts\setup-token-secret.ps1   # hemmelighed til workeren
powershell -ExecutionPolicy Bypass -File scripts\install-token-task.ps1   # kør hver dag kl. 22
```

På en ekstra maskine: kopiér `%USERPROFILE%\.maskinjournalen\secret.txt` derover, og kør kun
`install-token-task.ps1`. `node scripts/report-tokens.mjs --dry-run` viser tallene uden at sende dem.
Transcripts slettes efter ca. 30 dage, så scriptet gemmer hver besked i `%USERPROFILE%\.maskinjournalen\ledger.json`.

Lokalt med API: `npm run build`, derefter `npx wrangler dev --var TOKENS_SECRET:<testværdi>`.

## Deploy til Cloudflare (Worker med statiske filer)

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy` (læser `wrangler.jsonc`: `dist/`, `worker/index.ts` og KV-bindingen)
- Node-version: fra `.node-version` (24)

KaTeX er låst til 0.16.x, samme version som `rehype-katex` bruger; CSS og HTML skal komme fra samme version.

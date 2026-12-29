# maskinatlas.dk

Hvad kan AI for maskinmestre? Maskinatlas måler, hvad AI kan og ikke kan i maskinmesteruddannelsens fag, og hvor den er
farlig: fag for fag, på opgaver fra faget, med og uden skill, og igen, når der kommer nye modeller. Hertil AI-skills til
maskinmesterens arbejdsopgaver, i drift og i studiet, plus formler med regner, begreber, stoftabeller og skitser af
komponenter i 3D, som alle må hente, bruge, rette i og dele videre. Plus en blog om studie, job og små projekter.
Siden er bygget med Astro og hostes på Cloudflare Workers som statiske filer plus et lille API til token-tælleren.

## Hent materialet

Alt ligger som almindelige filer i repoet, så du kan bruge det uden siden:

| Hvad | Fil |
|---|---|
| Formler (ligning, variabler, enheder, eksempeltal, forklaring) | `src/data/studie/formler.json` |
| Begreber med definition og formel | `src/data/studie/begreber.json` (LaTeX i `src/data/begreb-tex.ts`) |
| Stoftabeller (vand, kølemidler, fugtig luft) | `src/data/studie/stof.json` |
| Fag og eksamensområder | `src/data/fag.ts` |
| Komponentmodeller: skitser i 3D efter datablad, ikke færdige, og der kan være fejl i dem | `src/komponenter/<navn>.ts` |
| AI-skills | `skills/<navn>/SKILL.md` |

Download det hele som zip under **Code → Download ZIP**, eller `git clone`.

## Licens

Indholdet er under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.da): brug, ret og del det,
også kommercielt, når du nævner kilden og deler dine ændringer på samme vilkår. Koden er under MIT. Se
[LICENSE-INDHOLD.md](LICENSE-INDHOLD.md) og [LICENSE](LICENSE). Portrætfotoet og logoerne er ikke omfattet.
Skrifttyper og biblioteker fra andre, som er bygget ind i filerne, står i [TREDJEPART.md](TREDJEPART.md).

Finder du en fejl i en formel eller noget, der ikke burde være her, så opret et issue. Vil du selv rette eller
tilføje noget, så læs [CONTRIBUTING.md](CONTRIBUTING.md) først: den siger, hvad der må komme med, og hvordan.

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
| Målinger: hvad AI kan og ikke kan, fag for fag (kun egne tal og fund, aldrig lærernes opgaver) | `src/data/maalinger.ts` (tal og listen over fag), `src/views/Maalinger.astro` (overblik), `src/views/maalinger/*.astro` (ét fag pr. fil) | `/maalinger/`, `/maalinger/<fag>/` |
| Projekter: det, der er færdigt og i brug (et projekt med `kladde: true` vises ikke) | `src/data/projekter.ts`, billeder i `public/img/projekter/<id>.webp` | `/projekter/` |
| Blogindlæg (markdown, KaTeX med `$…$`) | `src/content/blog/*.md` | `/blog/<fil>/` |
| Værkstedet: det, der er planlagt, i gang og sat i drift | `src/data/vaerkstedet.ts` | `/vaerkstedet/` |
| Formelsamlinger (markdown, KaTeX) | `src/content/formler/*.md` | `/formler/<fil>/` |
| Komponentmodeller (three.js, skitser efter datablad, lavet med skill'en `komponentmodel`) | `src/komponenter/<navn>.ts` + en linje i `src/komponenter/index.ts` + et billede (`node scripts/komponent-billeder.mjs`) | `/modeller/` (oversigt), `/komponenter/<navn>/` |
| Fag (TM og Elektroteknik) med eksamensområder | `src/data/fag.ts` | `/fag/<fag>/` |
| Formler med regner (fra Formelsamlingen) | `src/data/studie/formler.json` | `/formler/<område>/` |
| Begrebsordbog | `src/data/studie/begreber.json` | `/begreber/` |
| Stoftabeller og diagrammer | `src/data/studie/stof.json` | `/stoftabeller/<stof>/` |
| Tilstandsberegner med prikker i log p-h- og T-s-diagrammet (CoolProp i browseren) | `src/components/Stofberegner.astro`, `src/lib/stofberegner.ts`, `public/coolprop/`, `src/data/ts.json` (fra `npm run ts-diagram`) | `/stoftabeller/<stof>/` |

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
`npm run dev`. `pagefind.yml` holder formlernes LaTeX-kode og mærker som "Bruges ofte" ude af indekset.

## På hylden

Vektordiagram, fasediagram (med tanken i 3D) og PID-simulator er taget af sitet 2026-12-29, fordi de ikke var gode nok
endnu. Koden er her stadig: `src/views/Vektordiagram.astro`, `Fasediagram.astro` og `PidSimulator.astro` med hver deres
mappe eller fil i `src/lib/`. Siderne i `src/pages/` begynder med `_`, så Astro ikke bygger dem. De kommer tilbage ved at
fjerne `_`, slette linjerne i `public/_redirects` og sætte links ind igen i menuen, på forsiden, i appen og i
`src/data/fag.ts`.

Den lille prøve i fejlfinding under Målinger er gemt væk samme dag. Tallene står i `src/data/maalinger.ts` (`PROEVER`) og
teksten i `src/views/maalinger/Fejlfinding.astro`. Skillen Fejlfinding er stadig på siden.

## Menu, forside og token-tæller

Menuen står i `src/layouts/Base.astro`. Den er kort med vilje: det, man slår op i og regner med (fag, formler, begreber,
stoftabeller og 3D-modeller), ligger i undermenuen Opslagsværk og i bjælken øverst på de sider. Forsiden
(`src/views/Forside.astro`) har ét kort afsnit pr. punkt i menuen. CV-oplysningerne fra LinkedIn står i `src/data/profil.ts`, billedet i
`public/img/claus.webp`.

Token-tælleren (`src/components/TokenTaeller.astro`) står nederst på forsiden og på `/projekter/` og henter tal fra `/api/tokens`, som `worker/index.ts`
svarer på ud fra KV-lageret `maskinjournalen-tokens`. Tallene kommer fra Claude Codes lokale transcripts
på de maskiner, der kører `scripts/report-tokens.mjs`. Hver maskine indberetter sine egne totaler, og
workeren lægger dem sammen.

Opsætning (én gang):

```powershell
npx wrangler login
powershell -ExecutionPolicy Bypass -File scripts\setup-token-secret.ps1   # hemmelighed til workeren
powershell -ExecutionPolicy Bypass -File scripts\install-token-task.ps1   # kør hver dag kl. 22
```

På en ekstra maskine: kør `setup-token-secret.ps1 -Ekstra`, sæt det aftryk, den viser, ind i `EKSTRA_KODER` i
`worker/index.ts`, og kør `install-token-task.ps1`. Så har hver maskine sin egen kode. `node scripts/report-tokens.mjs --dry-run` viser tallene uden at sende dem.
Transcripts slettes efter ca. 30 dage, så scriptet gemmer hver besked i `%USERPROFILE%\.maskinjournalen\ledger.json`.

Lokalt med API: `npm run build`, derefter `npx wrangler dev --var TOKENS_SECRET:<testværdi>`.

ChatGPT-linjen under tallet er faste tal fra `src/data/chatgpt.json`. Pak dataeksporten fra ChatGPT ud uden for
repoet, og kør `node scripts/chatgpt-tal.mjs <mappen>`. Scriptet skriver kun de samlede tal. Eksporten har ingen
tokental, så tokens anslås ud fra teksten og lægges ikke til totalen. Uden filen vises linjen ikke.

## Deploy til Cloudflare (Worker med statiske filer)

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy` (læser `wrangler.jsonc`: `dist/`, `worker/index.ts` og KV-bindingen)
- Node-version: fra `.node-version` (24)

`npm run build` skriver også `dist/sitemap.xml` (`scripts/sitemap.mjs`, efter Pagefind). En adresse, der ikke findes,
får `src/pages/404.astro` med status 404 (`not_found_handling` i `wrangler.jsonc`). `public/robots.txt` tillader
alle crawlere, også AI'er. Det virker kun, når Cloudflares egne AI-blokeringer er slået fra for domænet
("Block AI bots" og den styrede robots.txt).

KaTeX er låst til 0.16.x, samme version som `rehype-katex` bruger; CSS og HTML skal komme fra samme version.

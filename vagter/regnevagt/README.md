# Regnevagten

En vagt til Claude Code. Den sender Claudes svar tilbage, når et regnet resultat ikke kan regnes efter, og
beder Claude regne det med kode.

En skill er en vejledning, som AI'en kan springe over. En vagt er en kontrol, der kører hver gang.

## Sådan virker den

Vagten er tre hooks, der kører det samme script, `scripts/regnevagt.py`:

- **Når du skriver en prompt**, gemmer vagten tallene i den. De er input og ikke resultater.
- **Når Claude kører en kommando** (Bash eller PowerShell), gemmer vagten tallene i koden og i outputtet.
- **Når Claude er færdig med svaret**, læser vagten de tal, der står efter `=`, `≈` eller `\approx` uden for
  kodeblokke. Et tal er regnet, når regnestykket lige før lighedstegnet giver det (vagten regner selv efter,
  fx `ΔT = 56,2 − 34,8 = 21,4` eller `LMTD = 7,8 / ln(31,3/23,5) ≈ 27,2`), eller når det passer med et tal fra
  en kørsel eller fra prompten, med den præcision svaret viser. Det gælder også efter de almindelige
  omregninger: ×/÷ 1000, 10⁶, 3600, 60 og 100.
  - **Har Claude ikke kørt nogen beregning i turen**, sendes svaret tilbage, hvis der står resultater i det, som
    vagten ikke kan regne efter.
  - **Har Claude kørt kode**, sendes svaret kun tilbage, hvis et regnestykke i svaret giver noget andet end det,
    der står. Beskeden siger, hvad regnestykket giver.

Vagten stopper højst to gange i en tur og nævner hvert tal én gang. Små hele tal (fx "= 2 pumper") tæller
ikke. Hvis scriptet selv fejler, lukker det svaret igennem, og finder det ingen Python 3, gør det ingenting.
Vagten gemmer kun tal og tællere i `<temp>/regnevagt/<session-id>.json`, ikke teksten fra prompt, kørsler eller svar,
og den sender intet over nettet.

Vagten kan ikke se, om en formel er den rigtige. Den kan kun se, om tallene er regnet. Har Claude kørt kode,
fanger den heller ikke et tal, der er skrevet forkert af fra kørslen uden et regnestykke foran. Det er valgt
for at undgå falske alarmer: i testen var de tal, vagten ikke kunne finde efter en kørsel, næsten altid små
mellemregninger, der passede. Et resultat uden `=` eller `≈` foran, fx et svar, der kun lyder "11,7 A", ser
vagten slet ikke.

## Krav

- Claude Code i terminalen, en IDE, desktop-appen eller en cloud-session. Hooks virker ikke i chatten på
  claude.ai.
- Python 3 på PATH (`python3`, `python` eller `py`) og bash. På Windows følger bash med Git for Windows, som
  Claude Code også bruger.

## Installér

```
/plugin marketplace add jarvis-core-01/maskinatlas
/plugin install regnevagt@maskinatlas
```

## Test

- `python -m pytest vagter/regnevagt/tests` kører vagtens egne tests.
- `evals/` har ti beregningsopgaver fra maskinmesterfaget med facit, som er regnet med Python. Fem er lette, og
  fem er svære, så hovedregning kan gå galt: brudne potenser, logaritmer, iteration og nutidsværdi.

## Licens

Koden er under MIT, se [LICENSE](../../LICENSE). Teksterne og testopgaverne er under CC BY-SA 4.0, se
[LICENSE-INDHOLD.md](../../LICENSE-INDHOLD.md).

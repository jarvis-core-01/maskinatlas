# Regnevagten

En vagt til Claude Code. Den stopper et svar, når et regnet resultat ikke kommer fra en beregning, Claude
har kørt, og beder Claude regne det med kode.

En skill er en vejledning, som AI'en kan springe over. En vagt er en kontrol, der kører hver gang.

## Sådan virker den

Vagten er tre hooks, der kører det samme script, `scripts/regnevagt.py`:

- **Når du skriver en prompt**, gemmer vagten tallene i den. De er input og ikke resultater.
- **Når Claude kører en kommando** (Bash eller PowerShell), gemmer vagten tallene i koden og i outputtet.
- **Når Claude er færdig med svaret**, læser vagten de tal, der står efter `=`, `≈` eller `\approx` uden for
  kodeblokke. Hvert tal skal passe med et tal fra en kørsel eller fra prompten, med den præcision svaret viser
  (±1 på sidste ciffer). Det gælder også efter de almindelige omregninger: ×/÷ 1000, 10⁶, 3600, 60 og 100.
  Passer et tal ikke, sender vagten Claude tilbage med en liste over tallene.

Vagten stopper højst to gange i en tur og nævner hvert tal én gang. Små hele tal (fx "= 2 pumper") tæller
ikke. Hvis scriptet selv fejler, lukker det svaret igennem.

Vagten kan ikke se, om en formel er den rigtige. Den kan kun se, om tallene er regnet.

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
- `evals/` har fem beregningsopgaver fra maskinmesterfaget med facit, som er regnet med Python.

## Licens

Koden er under MIT, se [LICENSE](../../LICENSE). Teksterne og testopgaverne er under CC BY-SA 4.0, se
[LICENSE-INDHOLD.md](../../LICENSE-INDHOLD.md).

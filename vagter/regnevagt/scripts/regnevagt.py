#!/usr/bin/env python3
"""Regnevagten: en vagt i Claude Code, der stopper et svar med regnede resultater, som ingen beregning har givet.

Tre hooks kalder scriptet med hver sin hændelse:

    regnevagt.py prompt      UserPromptSubmit: en ny tur. Promptens tal gemmes, for de er input, ikke resultater.
    regnevagt.py vaerktoej   PostToolUse (Bash, PowerShell): tallene i koden og i kørslens output gemmes.
    regnevagt.py stop        Stop: hvert resultat efter =, ≈ eller \\approx i svaret skal være regnet. Det er det, når
                             regnestykket lige før lighedstegnet giver det (vagten regner selv efter), eller når tallet
                             findes i en kørsel eller en prompt, med den viste præcision eller efter en almindelig
                             omregning. Er der kørt kode i turen, stoppes kun regnestykker, der giver noget andet
                             end det, der står. Ellers sendes AI'en tilbage med alle tal, der ikke er regnet. Hvert
                             tal meldes kun én gang, og højst MAKS_STOP gange i en tur.

Tallene fra kørsler og prompter huskes i hele sessionen, så et svar på et opfølgende spørgsmål må gentage et
resultat fra en tidligere tur. Hændelsen kommer som JSON på stdin. Tilstanden ligger i en fil pr. session i
mappen regnevagt under systemets temp-mappe (eller i REGNEVAGT_MAPPE). Scriptet bruger kun Pythons
standardbibliotek, og fejler det selv, slutter det med exit 0 uden at stoppe noget: vagten må aldrig stoppe
arbejdet på grund af sin egen fejl. Regnestykkerne regnes med en lille regnemaskine, der kun kender tal, de fire
regnearter, potenser og nogle få funktioner; teksten køres aldrig som kode.
"""
from __future__ import annotations

import ast
import bisect
import json
import math
import operator
import os
import re
import sys
import tempfile

MAKS_STOP = 2          # så mange gange i en tur sendes AI'en tilbage; derefter går svaret igennem
MAKS_LISTE = 8         # så mange tal nævnes i beskeden
MAKS_TAL = 20000       # så mange tal fra kørsler og prompter huskes
MAKS_TEKST = 200000    # så mange tegn af en kørsel eller prompt læses
MAKS_STYKKE = 300      # længere regnestykker regnes ikke efter
RELATIV = 1e-6         # mindste tolerance, for afrundingsstøj i kommatal; ellers ±1 på sidste viste ciffer
AFRUNDING = 0.002      # et regnestykke i svaret må give op til 0,2 % fra, for mellemresultaterne er ofte afrundede
# Et resultat må også passe efter en af de almindelige omregninger: k, M, timer/sekunder, minutter, procent
OMREGNINGER = (1.0, 1e3, 1e-3, 1e6, 1e-6, 3600.0, 1 / 3600, 60.0, 1 / 60, 100.0, 1e-2)

# Et tal: dansk (1.234,5 eller 1 234,5), engelsk (1,234.5) eller uden tusindtalsskilletegn (1234,5 eller 1234.5),
# eventuelt med en eksponent (·10^5, × 10^{-3}, e5).
_MINUS = "-\u2212\u2013"
_TAL = re.compile(
    r"(?<![\w.,])([" + _MINUS + r"]?)"
    r"(\d{1,3}(?:[.\u00a0\u202f ]\d{3})+(?!\d)(?:,\d+)?"    # dansk med tusinder: 1.234,5 / 1 234,5
    r"|\d{1,3}(?:,\d{3})+(?!\d)(?:\.\d+)?"                    # engelsk med tusinder: 1,234.5
    r"|\d+(?:[.,]\d+)?)"                                 # uden tusinder: 1234,5 / 1234.5 / 12
    r"(?:\s*(?:[\u00b7\u22c5\u00d7x*]|\\cdot|\\times)\s*10\s*(?:\^|\*\*)\s*\{?\s*([" + _MINUS + r"]?\d+)\s*\}?"
    r"|[eE]([" + _MINUS + r"+]?\d+))?"
)
# Et resultat: tallet efter =, ≈ (eller ~=, \approx), eventuelt efter "ca." og markdown- eller LaTeX-tegn.
_RESULTAT = re.compile(
    r"(?P<op>=|\u2248|\u2243|\u2245|~=|\\approx|\\simeq)"
    r"[\s*_$({\[]*(?:(?:ca\.?|cirka|omkring|about|approximately|approx\.?)\s+)?[\s*_$({\[]*"
)
# En enhed: kW, kg/h, kJ/(kg·K), W/(m²·K), kr./kWh, °C, Ω/km. Funktionsnavne er ikke enheder.
_ENHED_DEL = r"(?!(?:ln|log|lg|exp|sqrt|pi)\b)[A-Za-zµΩ°][A-Za-zµΩ°]*\.?(?:[²³⁻¹]+[A-Za-z]*)?"
_ENHED_SAMMENSAT = (_ENHED_DEL + r"(?:\s*[/\u00b7\u22c5*]\s*(?:\(\s*" + _ENHED_DEL + r"(?:\s*[\u00b7\u22c5*]\s*"
                    + _ENHED_DEL + r")*\s*\)|" + _ENHED_DEL + r"))*")
# Står der en regneoperator lige efter tallet, eventuelt efter en enhed, er tallet starten på et regnestykke og ikke
# et resultat: = 391.474 W / (2740 · 27,21) ≈ 5,25
_OPERATOR = (r"(?:[\u00b7\u22c5\u00d7/\u00f7+^]|\*(?!\*)|x(?=\s*\d)|[" + _MINUS + r"](?=\s*[\d(\u221a])"
             r"|\\cdot|\\times|\\div)")
# Efter operatoren skal der komme et tal (eventuelt efter startparenteser): i "18.044.000 kJ/h" er / en del af enheden
_OPERATOR_EFTER = re.compile(r"\s*%?\s*(?:" + _OPERATOR + r"|" + _ENHED_SAMMENSAT + r"\s*" + _OPERATOR + r")"
                             r"(?=\s*(?:\(\s*)*[" + _MINUS + r"\d\u221a])")
# Hvor et regnestykke kan begynde efter tekst: efter et kolon eller et ord på mindst to bogstaver ("er", "dvs.")
_STYKKE_START = re.compile(r"(?:[:;]|(?<![\w.,])[^\W\d_]{2,}\.?)\s+$")
_DANSK = re.compile(r"[æøåÆØÅ]|\b(og|ikke|hvad|hvor|hvordan|skal|regn|beregn|med|til|er)\b", re.I)


def mappe() -> str:
    d = os.environ.get("REGNEVAGT_MAPPE") or os.path.join(tempfile.gettempdir(), "regnevagt")
    os.makedirs(d, exist_ok=True)
    return d


def tilstand_sti(session_id) -> str:
    return os.path.join(mappe(), re.sub(r"[^A-Za-z0-9_-]", "_", str(session_id or "ukendt"))[:120] + ".json")


def laes(sti: str) -> dict:
    try:
        with open(sti, encoding="utf-8") as f:
            d = json.load(f)
        if isinstance(d, dict):
            return d
    except (OSError, ValueError):
        pass
    return {}


def gem(sti: str, d: dict) -> None:
    tmp = sti + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(d, f)
    os.replace(tmp, sti)


# ------------------------------------------------------------------ tal
_HAEVET = str.maketrans("⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺", "0123456789-+")


def _ren(tekst: str) -> str:
    """LaTeX' {,} og \\, (tyndt mellemrum) og 10⁵ som almindelig tekst, så tallene kan læses."""
    tekst = tekst.replace("{,}", ",").replace("{.}", ".")
    tekst = re.sub(r"(?<!\d)10([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)", lambda m: "10^" + m.group(1).translate(_HAEVET), tekst)
    return re.sub(r"(?<=\d)\\[,;: ](?=\d{3})", " ", tekst)


def _eksponent(m: re.Match) -> int:
    e = m.group(3) or m.group(4)
    return int(e.replace("\u2212", "-").replace("\u2013", "-")) if e else 0


def _former(s: str) -> list[tuple[str, str]]:
    """Et tals mulige læsninger som (sprog, tal med . som decimaltegn og uden tusinder). Sproget er "da", "en"
    eller "" (det samme på begge sprog): 1.234 er 1234 på dansk og 1,234 på engelsk."""
    s = s.replace("\u00a0", " ").replace("\u202f", " ")
    if " " in s:                                   # 1 234,5
        return [("", s.replace(" ", "").replace(",", "."))]
    if "." in s and "," in s:
        if s.rfind(",") > s.rfind("."):            # 1.234,5
            return [("", s.replace(".", "").replace(",", "."))]
        return [("", s.replace(",", ""))]          # 1,234.5
    if "," in s:
        if re.fullmatch(r"\d{1,3}(,\d{3})+", s):   # 1,234: 1,234 på dansk, 1234 på engelsk
            return [("da", s.replace(",", ".")), ("en", s.replace(",", ""))]
        return [("", s.replace(",", "."))]         # 12,5
    if "." in s and re.fullmatch(r"\d{1,3}(\.\d{3})+", s):
        return [("da", s.replace(".", "")), ("en", s)]   # 1.234: 1234 på dansk, 1,234 på engelsk
    return [("", s)]


def _vaerdier(m: re.Match, sprog: str | None = None) -> list[tuple[float, int]]:
    """Et tals mulige læsninger som (værdi, viste decimaler efter eksponenten). Med sprog ("da" eller "en") kun den
    læsning, der passer til sproget. 1,2·10^3 har decimaler -2: præcis på hundreder."""
    fortegn = -1.0 if m.group(1) else 1.0
    try:
        eksp = _eksponent(m)
    except ValueError:                             # en eksponent med tusindvis af cifre
        return []
    ud = []
    for sp, f in _former(m.group(2)):
        if sprog and sp and sp != sprog:
            continue
        try:
            v = fortegn * float(f) * 10.0 ** eksp
        except (ValueError, OverflowError):
            continue
        if not math.isfinite(v):
            continue
        # Viste decimaler. Nuller sidst i et heltal er afrunding: 160 er præcis på tiere, 1500 på hundreder.
        dec = len(f) - f.index(".") - 1 if "." in f else -(len(f) - len(f.rstrip("0")) if f.strip("0") else 0)
        ud.append((v, dec - eksp))
    return ud


def tal_i(tekst: str) -> list[float]:
    """Alle tal i en tekst, med begge læsninger, hvor et tal kan læses på to måder."""
    return [v for m in _TAL.finditer(_ren(tekst)) for v, _ in _vaerdier(m)]


def uden_kode(tekst: str) -> str:
    """Svaret uden kodeblokke og kode i linjen: tal i koden er ikke resultater."""
    tekst = re.sub(r"```.*?(?:```|$)", " ", tekst, flags=re.S)
    return re.sub(r"`[^`\n]*`", " ", tekst)


# ------------------------------------------------------------------ regnestykker
_FUNKTIONER = {"sqrt": math.sqrt, "ln": math.log, "log": math.log10, "lg": math.log10, "exp": math.exp}
_KONSTANTER = {"pi": math.pi, "e": math.e}
_REGNEARTER = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul, ast.Div: operator.truediv,
               ast.Pow: operator.pow}
_ENHED = re.compile(r"(?<=[\u27e7)])\s*" + _ENHED_SAMMENSAT)     # en enhed efter et tal eller en slutparentes
_PLADS = re.compile(r"\u27e6(\d+)\u27e7")


def _udregn(node, dybde: int = 0) -> float:
    """Regn et udtryk ud med en hvidliste: tal, + − · / ^, fortegn, få funktioner og π og e. Alt andet er en fejl."""
    if dybde > 60:
        raise ValueError("for dybt")
    if isinstance(node, ast.Expression):
        return _udregn(node.body, dybde + 1)
    if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)) and not isinstance(node.value, bool):
        return float(node.value)
    if isinstance(node, ast.Name) and node.id in _KONSTANTER:
        return _KONSTANTER[node.id]
    if isinstance(node, ast.UnaryOp) and isinstance(node.op, (ast.USub, ast.UAdd)):
        v = _udregn(node.operand, dybde + 1)
        return -v if isinstance(node.op, ast.USub) else v
    if isinstance(node, ast.BinOp) and type(node.op) in _REGNEARTER:
        a, b = _udregn(node.left, dybde + 1), _udregn(node.right, dybde + 1)
        if isinstance(node.op, ast.Pow) and (abs(b) > 100 or abs(a) > 1e100):
            raise ValueError("for stor potens")
        return float(_REGNEARTER[type(node.op)](a, b))
    if (isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id in _FUNKTIONER
            and len(node.args) == 1 and not node.keywords):
        return float(_FUNKTIONER[node.func.id](_udregn(node.args[0], dybde + 1)))
    raise ValueError("ikke et regnestykke")


def regnestykke(tekst: str, sprog: str = "da") -> float | None:
    """Værdien af et regnestykke i svaret, fx "56,2 − 34,8", "√3 · 137 · 0,0431" eller "7,8 / ln(31,3/23,5)".
    Enheder efter tallene ignoreres. Giver None, hvis teksten ikke er et regnestykke med mindst én regneart."""
    s = tekst.strip()
    if not s or len(s) > MAKS_STYKKE:
        return None
    # Markdown og LaTeX
    s = s.replace("**", "").replace("__", "").replace("$", "").replace("\\left", "").replace("\\right", "")
    s = re.sub(r"^\s*[-–−+•*]\s+", "", s)              # et punkt i en liste er ikke et fortegn: "- 56,2 − 34,8"
    if re.search(r"\d\s*[xyz](?![\w(])(?!\s*[\d(√])", s):
        return None                                    # en ligning som 2x + 3 = 11 er ikke et regnestykke
    s = re.sub(r"\b(?:ca|cirka|omkring|about|approximately|approx)\b\.?", " ", s)
    s = re.sub(r"\\(?:text|mathrm|mathit|operatorname)\s*\{([^{}]*)\}", r" \1", s)
    for _ in range(3):
        s = re.sub(r"\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}", r"((\1)/(\2))", s)
    s = re.sub(r"\\sqrt\s*\{", "sqrt(", s)
    s = (s.replace("\\cdot", "\u00b7").replace("\\times", "\u00b7").replace("\\div", "/").replace("\\ln", "ln")
         .replace("\\log", "log").replace("\\exp", "exp").replace("\\pi", "pi").replace("{", "(").replace("}", ")"))
    s = re.sub(r"\\[,;:! ]", " ", s)
    # Tallene som pladsholdere, så enhederne kan fjernes uden at røre dem
    vaerdier, dele, slut, procent = [], [], 0, []
    for m in _TAL.finditer(s):
        vs = _vaerdier(m, sprog)
        if not vs:
            return None
        v = abs(vs[0][0])
        efter = re.match(r"\s*%", s[m.end():])
        if efter:                                      # 73,8 % er 0,738
            v /= 100
        procent.append(bool(efter))
        dele.append(s[slut:m.start()] + ("-" if m.group(1) else "") + f"\u27e6{len(vaerdier)}\u27e7")
        vaerdier.append(v)
        slut = m.end() + (efter.end() if efter else 0)
    dele.append(s[slut:])
    s = "".join(dele)
    if not vaerdier:
        return None
    s = re.sub(r"(?<=[\u27e7)])\s*[x\u00d7]\s*(?=[\u27e6(\u221a])", "*", s)   # 4,37 x 4,186
    s = _ENHED.sub("", s)
    if any(procent) and not all(procent) and re.search(r"[⟧)]\s*[-+−–]", s):
        return None                                    # 200 + 15 % betyder 200 · 1,15 og ikke 200 + 0,15
    s = (s.replace("\u00b7", "*").replace("\u22c5", "*").replace("\u00d7", "*").replace("\u00f7", "/")
         .replace("\u2212", "-").replace("\u2013", "-").replace("^", "**").replace("²", "**2").replace("³", "**3")
         .replace("π", "pi"))
    s = re.sub(r"\u221a\s*(\u27e6\d+\u27e7)", r"sqrt(\1)", s).replace("\u221a", "sqrt")
    s = _PLADS.sub(lambda m: repr(vaerdier[int(m.group(1))]), s)
    try:
        træ = ast.parse(s.strip(), mode="eval")
    except (SyntaxError, ValueError):
        return None
    if not any(isinstance(n, (ast.BinOp, ast.Call)) for n in ast.walk(træ)):
        return None                                    # et enkelt tal er ikke et regnestykke
    try:
        v = _udregn(træ)
    except (ValueError, ArithmeticError, TypeError):
        return None
    return v if math.isfinite(v) else None


def stykke_foer(foer: str, sprog: str = "da") -> tuple[float | None, bool]:
    """Regnestykket i teksten før et lighedstegn: (værdi, om hele teksten er regnestykket). Er den det ikke, prøves
    den længste hale, der begynder efter et kolon eller et ord: "- Olie: 423,07 × 5.200" giver 423,07 × 5.200. En
    hale må ikke begynde midt i et udtryk, for "m · 4,186 · 21,4" er ikke det samme som 4,186 · 21,4."""
    v = regnestykke(foer, sprog)
    if v is not None:
        # Kan et tal læses forskelligt på dansk og engelsk (1.005), siges der ikke, hvad stykket giver
        return v, not any(len(_former(m.group(2))) > 1 for m in _TAL.finditer(foer))
    # Kun haler, der ikke er for lange til at blive regnet efter, og kun et kort stykke tilbage efter et ord, så en
    # lang linje ikke tager lang tid
    fra = max(0, len(foer.rstrip()) - MAKS_STYKKE - 1)
    for m in re.compile(r"\s+").finditer(foer, fra):
        if _STYKKE_START.search(foer, max(0, m.start() - 80), m.end()):
            v = regnestykke(foer[m.end():], sprog)
            if v is not None:
                return v, False
    return None, False


def resultater(svar: str, sprog: str = "da") -> list[tuple[str, list[tuple[float, int]], float | None, bool]]:
    """Resultaterne i svaret: tallene efter =, ≈ og \\approx, der ikke er starten på et regnestykke. For hvert:
    (som det står, mulige læsninger, værdien af regnestykket før lighedstegnet eller None, om det var hele teksten)."""
    ud = []
    for linje in _ren(uden_kode(svar)).splitlines():
        lig = list(_RESULTAT.finditer(linje))
        for i, r in enumerate(lig):
            m = _TAL.match(linje, r.end())
            if not m or _OPERATOR_EFTER.match(linje, m.end()):
                continue
            vs = _vaerdier(m)
            # Små hele tal (= 2 pumper, = 1) er sjældent et regnet resultat
            if not vs or all(v == int(v) and abs(v) <= 10 for v, _ in vs):
                continue
            foer = linje[lig[i - 1].end("op") if i else 0:r.start()]
            ud.append((m.group(0).strip(), vs, *stykke_foer(foer, sprog)))
    return ud


def passer(r: float, decimaler: int, kendte: list[float], relativ: float = RELATIV, ciffer: float = 1.0) -> bool:
    """Om r passer med et af de kendte tal, ±ciffer på sidste viste ciffer eller højst relativ fra, direkte eller
    efter en omregning. kendte er sorterede absolutte værdier, så der kan søges binært."""
    tol = max(ciffer * 10.0 ** -decimaler * (1 + 1e-9), relativ * abs(r))
    a = abs(r)
    for k in OMREGNINGER:
        i = bisect.bisect_left(kendte, (a - tol) / k)
        if i < len(kendte) and kendte[i] <= (a + tol) / k:
            return True
    return False


def _vis(v: float, decimaler: int, dansk: bool) -> str:
    s = f"{round(v, decimaler):.{max(decimaler, 0)}f}"
    return s.replace(".", ",") if dansk else s


def stemmer(r: float, decimaler: int, stykke: float) -> bool:
    """Om r er stykkets værdi, afrundet til de viste decimaler (±½ på sidste ciffer), plus AFRUNDING for afrundede
    mellemresultater, direkte eller efter en omregning (2,42 kW for 2.426,8 W, 68,4 % for 0,684)."""
    tol = 0.5 * 10.0 ** -decimaler + AFRUNDING * abs(r)
    return any(abs(abs(r) - abs(stykke) * k) <= tol for k in OMREGNINGER)


def ikke_regnet(svar: str, d: dict, dansk: bool = True) -> list[tuple[str, str | None]]:
    """Resultaterne i svaret, der ikke er regnet: (som det står, hvad regnestykket før det giver, eller None). Et
    resultat, vagten har regnet efter, tæller som kendt længere nede i svaret, også efter en omregning."""
    kendte = sorted(abs(float(x)) for x in list(d.get("tal") or []) + list(d.get("givet") or [])
                    if isinstance(x, (int, float)) and math.isfinite(x))
    efterregnet = []
    ud, set_ = [], set()
    for som, vs, stykke, hel in resultater(svar, "da" if dansk else "en"):
        try:
            if any(passer(v, dec, kendte) for v, dec in vs):
                continue
            if stykke is not None and any(stemmer(v, dec, stykke) for v, dec in vs):
                for v, _ in vs:
                    bisect.insort(efterregnet, abs(v))
                continue
            if any(passer(v, dec, efterregnet, AFRUNDING, 0.5) for v, dec in vs):
                continue
        except (OverflowError, ValueError):            # et tal med hundredvis af cifre springes over
            continue
        if som not in set_:
            set_.add(som)
            # "giver" kun, når hele teksten før lighedstegnet var regnestykket; en hale kan være læst forkert
            ud.append((som, _vis(stykke, max(vs[0][1], 0) + 1, dansk) if stykke is not None and hel else None))
    return ud


# ------------------------------------------------------------------ hændelser
def besked(tal: list[tuple[str, str | None]], koersler: int, dansk: bool) -> str:
    forkerte = [f"{t} ({'giver' if dansk else 'gives'} {g})" for t, g in tal if g is not None]
    uregnede = [t for t, g in tal if g is None]

    def liste(xs):
        return ", ".join(xs[:MAKS_LISTE]) + (" …" if len(xs) > MAKS_LISTE else "")

    if dansk:
        dele = ["Regnevagten:"]
        if not koersler:
            dele.append("Du har ikke kørt nogen beregning i denne tur.")
        if forkerte:
            dele.append(f"Disse regnestykker i dit svar giver noget andet end det, der står: {liste(forkerte)}.")
        if uregnede:
            dele.append("Disse resultater kommer hverken fra en beregning, du har kørt, eller fra et regnestykke i "
                        f"svaret, der kan regnes efter: {liste(uregnede)}.")
        dele.append("Regn dem med kode, fx et kort Python-script, og ret svaret, hvis tallene ikke passer. Tal fra "
                    "opgaven og rene omregninger tæller ikke. Er et af tallene ikke et regnet resultat, så sig det kort.")
        return " ".join(dele)
    dele = ["Regnevagten (calculation guard):"]
    if not koersler:
        dele.append("You have not run any calculation in this turn.")
    if forkerte:
        dele.append(f"These calculations in your answer give something other than what is written: {liste(forkerte)}.")
    if uregnede:
        dele.append("These results come neither from a calculation you ran nor from a calculation in the answer that "
                    f"can be checked: {liste(uregnede)}.")
    dele.append("Compute them with code, for example a short Python script, and correct the answer if the numbers do "
                "not match. Numbers from the task and plain unit conversions do not count. If one of them is not a "
                "calculated result, say so briefly.")
    return " ".join(dele)


def _tekst(v) -> str:
    """Teksten i et hook-felt: strenge som de er, og værdierne i et objekt eller en liste, én pr. linje."""
    if isinstance(v, str):
        return v[:MAKS_TEKST]
    if isinstance(v, dict):
        return "\n".join(_tekst(x) for x in v.values())[:MAKS_TEKST]
    if isinstance(v, (list, tuple)):
        return "\n".join(_tekst(x) for x in v)[:MAKS_TEKST]
    if isinstance(v, (int, float)) and not isinstance(v, bool):
        return repr(v)
    return ""


def haendelse(navn: str, inp: dict) -> dict | None:
    """Behandl én hændelse. Giver det JSON, hooket skal svare med, eller None."""
    sti = tilstand_sti(inp.get("session_id"))
    d = laes(sti)
    if navn == "prompt":
        prompt = _tekst(inp.get("prompt"))
        # Selve prompten gemmes ikke: kun dens tal og om den er på dansk (sproget i vagtens besked).
        d.pop("prompt", None)
        d.update(dansk=bool(_DANSK.search(prompt)) if prompt.strip() else None, koersler=0, stop=0, meldt=[],
                 givet=(list(d.get("givet") or []) + tal_i(prompt))[-MAKS_TAL:])
        gem(sti, d)
        return None
    if navn == "vaerktoej":
        ny = tal_i(_tekst(inp.get("tool_input"))) + tal_i(_tekst(inp.get("tool_response")))
        d["koersler"] = int(d.get("koersler") or 0) + 1
        d["tal"] = (list(d.get("tal") or []) + ny)[-MAKS_TAL:]
        gem(sti, d)
        return None
    if navn == "stop":
        svar = inp.get("last_assistant_message")
        if not isinstance(svar, str) or not svar.strip():
            return None
        svar = svar[:MAKS_TEKST]
        dansk = d.get("dansk")
        if dansk is None:
            dansk = bool(_DANSK.search(svar))
        meldt = list(d.get("meldt") or [])
        mangler = [(t, g) for t, g in ikke_regnet(svar, d, dansk) if t not in meldt]
        if int(d.get("koersler") or 0):
            # Er der regnet med kode i turen, er de tal, vagten ikke kan finde, næsten altid små mellemregninger, der
            # passer (testet 2026-12-16). Så stoppes kun regnestykker, der beviseligt giver noget andet.
            mangler = [(t, g) for t, g in mangler if g is not None]
        if not mangler or int(d.get("stop") or 0) >= MAKS_STOP:
            return None
        d["stop"] = int(d.get("stop") or 0) + 1
        d["meldt"] = meldt + [t for t, _ in mangler]
        gem(sti, d)
        return {"decision": "block", "reason": besked(mangler, int(d.get("koersler") or 0), dansk)}
    return None


def main(argv: list[str]) -> int:
    try:
        navn = argv[1] if len(argv) > 1 else ""
        inp = json.loads(sys.stdin.buffer.read().decode("utf-8", "replace") or "{}")
        ud = haendelse(navn, inp if isinstance(inp, dict) else {})
        if ud:
            sys.stdout.write(json.dumps(ud, ensure_ascii=True))
    except Exception:   # vagten må aldrig stoppe arbejdet på grund af sin egen fejl
        return 0
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))

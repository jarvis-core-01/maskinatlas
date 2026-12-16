#!/usr/bin/env python3
"""Regnevagten: en vagt i Claude Code, der stopper et svar med regnede resultater, som ingen beregning har givet.

Tre hooks kalder scriptet med hver sin hændelse:

    regnevagt.py prompt      UserPromptSubmit: en ny tur. Promptens tal gemmes, for de er input, ikke resultater.
    regnevagt.py vaerktoej   PostToolUse (Bash, PowerShell): tallene i koden og i kørslens output gemmes.
    regnevagt.py stop        Stop: tallene efter =, ≈ eller \\approx i svaret skal findes i en kørsel eller i en
                             prompt, med den viste præcision eller efter en almindelig omregning. Ellers sendes AI'en
                             tilbage for at regne dem. Hvert tal meldes kun én gang, og højst MAKS_STOP gange i en tur.

Tallene fra kørsler og prompter huskes i hele sessionen, så et svar på et opfølgende spørgsmål må gentage et
resultat fra en tidligere tur. Hændelsen kommer som JSON på stdin. Tilstanden ligger i en fil pr. session i
mappen regnevagt under systemets temp-mappe (eller i REGNEVAGT_MAPPE). Scriptet bruger kun Pythons
standardbibliotek, og fejler det selv, slutter det med exit 0 uden at stoppe noget: vagten må aldrig stoppe
arbejdet på grund af sin egen fejl.
"""
from __future__ import annotations

import json
import os
import re
import sys
import tempfile

MAKS_STOP = 2          # så mange gange i en tur sendes AI'en tilbage; derefter går svaret igennem
MAKS_LISTE = 8         # så mange tal nævnes i beskeden
MAKS_TAL = 20000       # så mange tal fra kørsler og prompter huskes
MAKS_TEKST = 200000    # så mange tegn af en kørsel eller prompt læses
RELATIV = 1e-6         # mindste tolerance, for afrundingsstøj i kommatal; ellers ±1 på sidste viste ciffer
# Et resultat må også passe efter en af de almindelige omregninger: k, M, timer/sekunder, minutter, procent
OMREGNINGER = (1.0, 1e3, 1e-3, 1e6, 1e-6, 3600.0, 1 / 3600, 60.0, 1 / 60, 100.0, 1e-2)

# Et tal: dansk (1.234,5 eller 1 234,5), engelsk (1,234.5) eller uden tusindtalsskilletegn (1234,5 eller 1234.5),
# eventuelt med en eksponent (·10^5, × 10^{-3}, e5).
_MINUS = "-−–"
_TAL = re.compile(
    r"(?<![\w.,])([" + _MINUS + r"]?)"
    r"(\d{1,3}(?:[.   ]\d{3})+(?:,\d+)?"    # dansk med tusinder: 1.234,5 / 1 234,5
    r"|\d{1,3}(?:,\d{3})+(?:\.\d+)?"                    # engelsk med tusinder: 1,234.5
    r"|\d+(?:[.,]\d+)?)"                                 # uden tusinder: 1234,5 / 1234.5 / 12
    r"(?:\s*[·⋅×x*]\s*10\s*\^?\s*\{?\s*([" + _MINUS + r"]?\d+)\s*\}?"
    r"|[eE]([" + _MINUS + r"+]?\d+))?"
)
# Et resultat: tallet efter =, ≈ (eller ~=, \approx), eventuelt efter "ca." og markdown- eller LaTeX-tegn.
_RESULTAT = re.compile(
    r"(?:=|≈|≃|≅|~=|\\approx|\\simeq)"
    r"[\s*_$({\[]*(?:(?:ca\.?|cirka|omkring|about|approximately|approx\.?)\s+)?[\s*_$({\[]*"
)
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
def _ren(tekst: str) -> str:
    """LaTeX' {,} og \\, (tyndt mellemrum) som almindelig tekst, så tallene kan læses."""
    tekst = tekst.replace("{,}", ",").replace("{.}", ".")
    return re.sub(r"(?<=\d)\\[,;: ](?=\d{3})", " ", tekst)


def _eksponent(m: re.Match) -> int:
    e = m.group(3) or m.group(4)
    return int(e.replace("−", "-").replace("–", "-")) if e else 0


def _vaerdier(m: re.Match) -> list[tuple[float, int]]:
    """Et tals mulige læsninger som (værdi, viste decimaler efter eksponenten): 1.234 kan være 1234 (dansk) eller
    1,234 (engelsk), og 1,234 omvendt. 1,2·10^3 har decimaler -2: præcis på hundreder."""
    fortegn = -1.0 if m.group(1) else 1.0
    s = m.group(2).replace(" ", " ").replace(" ", " ")
    eksp = _eksponent(m)
    former = set()                                 # tallet med . som decimaltegn og uden tusinder
    if " " in s:                                   # 1 234,5
        former.add(s.replace(" ", "").replace(",", "."))
    elif "." in s and "," in s:
        if s.rfind(",") > s.rfind("."):            # 1.234,5
            former.add(s.replace(".", "").replace(",", "."))
        else:                                      # 1,234.5
            former.add(s.replace(",", ""))
    elif "," in s:
        former.add(s.replace(",", "."))            # 12,5 (dansk decimal)
        if re.fullmatch(r"\d{1,3}(,\d{3})+", s):
            former.add(s.replace(",", ""))         # 1,234 (engelsk tusinder)
    elif "." in s:
        former.add(s)                              # 12.5
        if re.fullmatch(r"\d{1,3}(\.\d{3})+", s):
            former.add(s.replace(".", ""))         # 1.234 (dansk tusinder)
    else:
        former.add(s)
    ud = []
    for f in former:
        try:
            v = fortegn * float(f) * 10.0 ** eksp
        except (ValueError, OverflowError):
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


def resultater(svar: str) -> list[tuple[str, list[tuple[float, int]]]]:
    """Tallene efter =, ≈ og \\approx i svaret: (som det står, mulige læsninger)."""
    tekst = _ren(uden_kode(svar))
    ud = []
    for r in _RESULTAT.finditer(tekst):
        m = _TAL.match(tekst, r.end())
        if not m:
            continue
        vs = _vaerdier(m)
        # Små hele tal (= 2 pumper, = 1) er sjældent et regnet resultat
        if not vs or all(v == int(v) and abs(v) <= 10 for v, _ in vs):
            continue
        ud.append((m.group(0).strip(), vs))
    return ud


def passer(r: float, decimaler: int, kendte: list[float]) -> bool:
    """Om r passer med et af de kendte tal, ±1 på sidste viste ciffer, direkte eller efter en omregning."""
    tol = max(10.0 ** -decimaler, RELATIV * abs(r))
    a = abs(r)
    for o in kendte:
        o = abs(o)
        for k in OMREGNINGER:
            if abs(a - o * k) <= tol:
                return True
    return False


def ikke_regnet(svar: str, d: dict) -> list[str]:
    """Resultaterne i svaret, som hverken en kørsel eller en prompt har givet."""
    kendte = list(d.get("tal") or []) + list(d.get("givet") or [])
    ud = []
    for som, vs in resultater(svar):
        if any(passer(v, dec, kendte) for v, dec in vs):
            continue
        if som not in ud:
            ud.append(som)
    return ud


# ------------------------------------------------------------------ hændelser
def besked(tal: list[str], koersler: int, dansk: bool) -> str:
    vist = ", ".join(tal[:MAKS_LISTE]) + (" …" if len(tal) > MAKS_LISTE else "")
    if dansk:
        start = "Du har ikke kørt nogen beregning i denne tur. " if not koersler else ""
        return (f"Regnevagten: {start}Disse resultater i dit svar kommer ikke fra en beregning, du har kørt: {vist}. "
                "Regn dem med kode, fx et kort Python-script, og ret svaret, hvis tallene ikke passer. Tal fra opgaven "
                "og rene omregninger tæller ikke. Er et af tallene ikke et regnet resultat, så sig det kort.")
    start = "You have not run any calculation in this turn. " if not koersler else ""
    return (f"Regnevagten (calculation guard): {start}These results in your answer do not come from a calculation "
            f"you ran: {vist}. Compute them with code, for example a short Python script, and correct the answer if "
            "the numbers do not match. Numbers from the task and plain unit conversions do not count. If one of them "
            "is not a calculated result, say so briefly.")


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
        d.update(prompt=prompt, koersler=0, stop=0, meldt=[],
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
        meldt = list(d.get("meldt") or [])
        mangler = [t for t in ikke_regnet(svar, d) if t not in meldt]
        if not mangler or int(d.get("stop") or 0) >= MAKS_STOP:
            return None
        d["stop"] = int(d.get("stop") or 0) + 1
        d["meldt"] = meldt + mangler
        gem(sti, d)
        dansk = bool(_DANSK.search(d.get("prompt") or svar))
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

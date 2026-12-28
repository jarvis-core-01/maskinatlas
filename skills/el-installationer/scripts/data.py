"""Data til el-installationer: formler, der kan stå åbent, og brugerens egne tabeller, hvis de ligger på maskinen.

Standardernes tabeller (DS/HD 60364) og producenternes kurver må ikke deles, så de er ikke med her. Ligger de lokalt i
mappen privat/ (lavet med byg_privat.py), bruges de automatisk. Ellers regnes med formlerne herunder, og alt, der er
tilnærmet, bliver skrevet i NOTER, så det kommer med i svaret.
"""
import json
import math
import os

HER = os.path.dirname(os.path.abspath(__file__))
TVAERSNIT = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300, 400, 500, 630]
SIKRINGER = [2, 4, 6, 10, 13, 16, 20, 25, 32, 35, 40, 50, 63, 80, 100, 125, 160, 200, 224, 250, 315, 355, 400, 425, 500,
             630, 800, 1000, 1250]
MCB = [0.5, 1, 1.6, 2, 3, 4, 6, 8, 10, 13, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125]
MCB_KAR = {"B": (3, 5), "C": (5, 10), "D": (10, 20), "K": (10, 14), "Z": (2, 3)}   # magnetisk udløsning, x In
RCD_MA = [10, 30, 100, 300, 500, 1000]
NOTER = []          # tilnærmelser og antagelser, der er brugt i denne kørsel


class Mangler(Exception):
    """En tabelværdi, der ikke kan regnes. Teksten siger, hvad der skal slås op, og hvor det skrives ind."""


def note(tekst):
    if tekst not in NOTER:
        NOTER.append(tekst)


def _find_privat():
    for m in (os.environ.get("EL_PRIVAT"), os.path.join(HER, "..", "privat"), os.path.expanduser("~/.el-installationer")):
        if m and os.path.exists(os.path.join(m, "tabeller.json")):
            return os.path.abspath(m)
    return None


PRIVAT = _find_privat()
_T = json.load(open(os.path.join(PRIVAT, "tabeller.json"), encoding="utf-8")) if PRIVAT else {}
_K = None


def har(navn):
    return navn in _T


def kurver():
    global _K
    if _K is None:
        p = os.path.join(PRIVAT, "kurver.json") if PRIVAT else ""
        _K = json.load(open(p, encoding="utf-8")) if p and os.path.exists(p) else {}
    return _K


def _n(s):
    """Tværsnit eller mærkestrøm som nøgle i JSON: 2.5 -> '2.5', 16.0 -> '16'."""
    return f"{float(s):g}"


def iso(isolering):
    i = str(isolering).upper()
    if i in ("XLPE", "PEX", "EPR", "90"):
        return "XLPE"
    if i in ("PVC", "70"):
        return "PVC"
    raise ValueError(f'isolering skal være "PVC" (70 °C) eller "XLPE" (PEX, 90 °C), ikke {isolering!r}')


# ---------------------------------------------------------------- ledermodstand og reaktans
def rx(mat, S, flex=False, ledere=4, r=None, x=None):
    """(r, x) i Ω/km ved 20 °C. r og x fra opgaven eller et katalog går altid forud."""
    n = _n(S)
    if r is None:
        tab = (_T.get("r20_flex") if flex and mat == "Cu" else _T.get("r20", {}).get(mat)) or {}
        if n in tab:
            r = tab[n]
        else:
            r = (19.5 if flex else 18.5) / S if mat == "Cu" else 30.8 / S
            note(f"r for {n} mm² {mat} er regnet som {'19,5' if flex and mat == 'Cu' else '18,5' if mat == 'Cu' else '30,8'}/S "
                 "Ω/km (rammer kabeldata inden for ca. 2-5 %). Brug katalogets tal, hvis du har det.")
    if x is None:
        tab = (_T.get("x5", {}).get(mat) if ledere == 5 else None) or {}
        x = tab.get(n, _T.get("x4", {}).get(mat, {}).get(n))
        if x is None:
            x = 0.08
            note("x = 0,08 Ω/km er en typisk værdi for flerlederkabler.")
    return r, x


# ---------------------------------------------------------------- korrektionsfaktorer
def kt(temp, isolering, jord=False):
    """Temperaturfaktor: √((Θmaks − Θ)/(Θmaks − Θref)). Giver standardens to decimaler."""
    maks = 90 if iso(isolering) == "XLPE" else 70
    ref = 20 if jord else 30
    trin = math.ceil(temp / 5 - 1e-9) * 5          # tabellen har trin på 5 °C; rund op til den varme side
    if trin >= maks:
        raise ValueError(f"{temp} °C er for varmt til {isolering}")
    return round(math.sqrt((maks - trin) / (maks - ref)), 2)


def metode(nr):
    m = _T.get("metoder", {}).get(str(nr))
    if not m:
        raise Mangler(f'installationsmetode {nr}: slå op i tabel A.52.3, og skriv i stedet "ref" (fx "C") på strækningen')
    return m          # [ref, beskrivelse, [ks-tabel, række]]


def ks(m, antal, bakker=1):
    """(faktor, kilde) for samlet fremføring. m er en installationsmetode fra tabel A.52.3."""
    if antal <= 1 and not har("metoder"):
        return 1.0, "én kreds"
    ref, _b, (tab, raek) = metode(m)
    if tab == "B.52.21":
        if raek is None:
            return 1.0, "enledere med afstand"
        b = max(1, bakker)
        t = _T["ks21"][raek]
        if str(b) not in t or antal > 3:
            raise Mangler("B.52.21 dækker højst 3 kredse og 3 bakker; vurder ks og skriv den ind")
        return t[str(b)][max(1, antal) - 1], f"B.52.21, {max(1, antal)} kredse, {b} bakke(r)"
    if tab == "B.52.20":
        t, ks_ = _T["ks20"][raek], [1, 2, 3, 4, 6, 9]
        i = next((i for i, n in enumerate(ks_) if n >= max(1, antal)), len(ks_) - 1)
        b = max(int(k) for k in t if int(k) <= bakker)
        return t[str(b)][i], f"B.52.20, {raek}, {ks_[i]} kabler, {b} bakke(r)"
    if tab == "B.52.17":
        t = _T["ks17"][str(raek)]
        if antal <= 9:
            return t[max(1, antal) - 1], f"B.52.17, række {raek}, {max(1, antal)} kredse"
        if raek == 1:
            n = min((int(k) for k in _T["ks17_ekstra"] if int(k) >= antal), default=20)
            return _T["ks17_ekstra"][str(n)], f"B.52.17, række 1, {n} kredse"
        return t[-1], f"B.52.17, række {raek}, over 9 kredse"
    raise Mangler(f'samlet fremføring for metode {m}: brug "ks" direkte')


def ks_jord(ref, antal, afstand="berørende"):
    if antal <= 1:
        return 1.0, "én kreds"
    if not har("ks18"):
        raise Mangler('samlet fremføring i jord: slå op i B.52.18 (direkte) eller B.52.19 (i rør), og skriv "ks"')
    navn, t, afst = ("B.52.18", _T["ks18"], _T["afstande_d2"]) if ref == "D2" else ("B.52.19", _T["ks19"], _T["afstande_d1"])
    if afstand not in afst:
        raise ValueError(f"afstand skal være en af {afst}")
    n = min((int(k) for k in t if int(k) >= antal), default=max(int(k) for k in t))
    return t[str(n)][afst.index(afstand)], f"{navn}, {n} kredse, {afstand}"


def ktm(ref, rho):
    if abs(rho - 2.5) < 1e-9:
        return 1.0
    if not har("ktm"):
        raise Mangler('jordens termiske modstand: slå op i B.52.16, og skriv "ktm"')
    r = _T["ktm_rho"]
    i = next((i for i, v in enumerate(r) if v >= rho - 1e-9), len(r) - 1)
    return _T["ktm"][ref][i]


def harmonisk(pct):
    """(k, grundlag) efter E.52.1: 'fase' = vælg efter fasestrømmen, 'nul' = efter nullederstrømmen."""
    if pct <= 15:
        return 1.0, "fase"
    if pct <= 33:
        return 0.86, "fase"
    return (0.86, "nul") if pct <= 45 else (1.0, "nul")


# ---------------------------------------------------------------- strømværdier
def iz_kolonne(ref, isolering, belastede, mat):
    """(tabel, kolonne). Enledere: F3 = trekant, Ff = flad berørende, Gv/Gl = med afstand."""
    x = iso(isolering) == "XLPE"
    ad = {"A1": 2, "A2": 3, "B1": 4, "B2": 5, "C": 6, "D1": 7, "D2": 8}
    if ref in ad:
        return ("B.52.5" if belastede == 3 else "B.52.3") if x else ("B.52.4" if belastede == 3 else "B.52.2"), ad[ref]
    tab = ("B.52.12" if mat == "Cu" else "B.52.13") if x else ("B.52.10" if mat == "Cu" else "B.52.11")
    if ref == "E":
        return tab, 3 if belastede == 3 else 2
    if ref in ("F3", "Ff", "Gv", "Gl"):
        return tab, {"F3": 5, "Ff": 6, "Gv": 7, "Gl": 8}[ref]
    raise ValueError(f"ukendt referencemetode {ref!r}: A1, A2, B1, B2, C, D1, D2, E, F3, Ff, Gv eller Gl")


def iz_raekke(ref, isolering, belastede, mat, egen=None):
    """{tværsnit: Iz} for en referencemetode. egen er brugerens aflæsning, fx {"16": 80, "25": 101}."""
    tab, kol = iz_kolonne(ref, isolering, belastede, mat)
    if egen:
        return {float(str(k).replace(",", ".")): float(v) for k, v in egen.items()}, "opgavens/din tabel"
    t = _T.get("iz", {}).get(tab, {}).get(mat, {}).get(str(kol))
    if not t:
        raise Mangler(f'strømværdier: slå op i {tab}, kolonne {kol} ({iso(isolering)}, {mat}), og skriv de nærmeste '
                      'rækker som "Iz_tabel": {"16": …, "25": …} på strækningen')
    return {float(k): v for k, v in t.items()}, f"{tab}, kolonne {kol}"


# ---------------------------------------------------------------- k-værdier og PE
def k_vaerdi(mat, isolering, start=None, slut=None):
    """Adiabatisk k fra materialets egenskaber: k = K·√ln(1 + (Θf − Θi)/(β + Θi)). Giver 115, 143, 76 og 94."""
    x = iso(isolering) == "XLPE"
    K, beta = (226, 234.5) if mat == "Cu" else (148, 228)
    i = start if start is not None else (90 if x else 70)
    f = slut if slut is not None else (250 if x else 160)
    return round(K * math.sqrt(math.log(1 + (f - i) / (beta + i))))


def pe_tabel(S):
    """Mindste PE i samme materiale som fasen (tabel 54.2): S op til 16, 16 op til 35, ellers S/2."""
    return S if S <= 16 else 16 if S <= 35 else S / 2


def rund_op(S):
    return next((t for t in TVAERSNIT if t >= S - 1e-9), S)


# ---------------------------------------------------------------- gG-smeltesikringer
def gg_graenser(In):
    """(I5, I01): strømme, der med sikkerhed smelter en gG på højst 5 s og 0,1 s (øvre grænser i IEC 60269-1)."""
    t = _T.get("gg", {})
    if t:
        ks_ = sorted(float(k) for k in t)
        if ks_[0] <= In <= ks_[-1]:
            if _n(In) in t:
                return t[_n(In)][1], t[_n(In)][3]
            lo, hi = max(k for k in ks_ if k < In), min(k for k in ks_ if k > In)
            f = math.log(In / lo) / math.log(hi / lo)
            a, b = t[_n(lo)], t[_n(hi)]
            return a[1] * (b[1] / a[1]) ** f, a[3] * (b[3] / a[3]) ** f
    if not 16 <= In <= 1250:
        raise Mangler(f"smeltetid for {In:g} A gG: aflæs fabrikantens kurve")
    note("gG-grænserne er regnet med 2,28·In^1,2 (5 s) og 4,8·In^1,24 (0,1 s). Det er en tilnærmelse til standardens øvre "
         "grænser (ca. ±5 % op til 630 A). Den rigtige kurve er hurtigere.")
    return 2.28 * In ** 1.2, 4.8 * In ** 1.24


def gg_tid(In, I):
    """Længste smeltetid [s] ved strømmen I. None, hvis den ikke med sikkerhed smelter inden 5 s."""
    i5, i01 = gg_graenser(In)
    if I < i5:
        return None
    if I >= i01:
        return 0.1 * (i01 / I) ** 2
    return 5 * (i5 / I) ** (math.log(50) / math.log(i01 / i5))


def gg_stroem(In, t):
    """Strøm [A], der med sikkerhed smelter sikringen på højst t sekunder."""
    i5, i01 = gg_graenser(In)
    if t >= 5:
        return i5
    if t >= 0.1:
        return i5 * (5 / t) ** (1 / (math.log(50) / math.log(i01 / i5)))
    return i01 * math.sqrt(0.1 / t)


# ---------------------------------------------------------------- afbrydere (kun med egne katalogdata)
def mcb_valg(In, Ik_kA, laegmand):
    for navn, lo, hi, icn, icu in _T.get("mcb", []):
        if lo <= In <= hi and ((icn or 0) if laegmand else icu) >= Ik_kA - 1e-9:
            return navn, icn, icu
    return None


def mccb_valg(I, Ik_kA, ramme=None):
    """(ramme, størrelse, relæ-In, udgave, Icu): mindste, der kan bære strømmen og bryde Ik."""
    for navn, stoer, udg, stik in _T.get("mccb", []):
        for s in stoer:
            if s >= max(ramme or 0, I) - 1e-9:
                for u, icu in udg.items():
                    if icu >= Ik_kA - 1e-9:
                        rel = s if not ramme else next((p for p in stik if I - 1e-9 <= p <= s), s)
                        return navn, s, rel, u, icu
    return None


def mms_valg(I, Ik_kA):
    for navn, lo, hi, ii, ics in _T.get("mms", []):
        if lo - 1e-9 <= I <= hi + 1e-9 and ics >= Ik_kA - 1e-9:
            return dict(navn=navn, lo=lo, hi=hi, Ii=ii, Ics=ics)
    return None


def loglog(kurve, x):
    """Interpolation i en kurve [[x, y], …] med logaritmiske akser. None uden for kurven."""
    for (x0, y0), (x1, y1) in zip(kurve, kurve[1:]):
        if min(x0, x1) <= x <= max(x0, x1) and x0 != x1:
            return y0 * (y1 / y0) ** (math.log(x / x0) / math.log(x1 / x0))
    return None

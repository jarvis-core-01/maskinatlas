#!/usr/bin/env python3
"""Opslag i Maskinatlas' egne data: formler, begreber og mætningstabeller (maskinatlas.dk, CC BY-SA 4.0).

Kør fra skill-mappen (kun Pythons standardbibliotek):

  python scripts/slaa_op.py formel <søgeord ...>      søg formler (navn, symboler, søgeord, forklaring)
  python scripts/slaa_op.py formel --id <id>          én formel
  python scripts/slaa_op.py omraader                  formlernes områder
  python scripts/slaa_op.py begreb <søgeord ...>      søg begreber
  python scripts/slaa_op.py begreb --id <id>          ét begreb
  python scripts/slaa_op.py stof liste                stofferne og tabellernes område
  python scripts/slaa_op.py stof <stof> T=<værdi>     mættet tilstand ved temperatur, fx T=-10C eller T=263.15K
  python scripts/slaa_op.py stof <stof> p=<værdi>     mættet tilstand ved absolut tryk, fx p=10bar, p=250kPa, p=1.2MPa
  python scripts/slaa_op.py stof <stof> p=<..> T=<..> fasen ved et givet tryk og en temperatur (kun fasen, se nedenfor)
  python scripts/slaa_op.py luft T=<værdi>            vanddampens mætningstryk i fugtig luft (-20 til 60 °C)

Tryk er absolut. Et overtryk skrives barg (fx p=9barg); så lægges 1,01325 bar til.
Tal skrives med decimalpunktum her, så de kan bruges direkte i en beregning.
"""
import json
import math
import os
import re
import sys

SITE = "https://maskinatlas.dk"
HER = os.path.dirname(os.path.abspath(__file__))
STEDER = [
    os.path.join(HER, "..", "references", "data"),  # zip-filen fra maskinatlas.dk/skills/
    os.path.join(HER, "..", "..", "..", "src", "data", "studie"),  # en klon af repoet maskinatlas
]
ATM = 101325.0  # Pa

ALIAS = {
    "vand": "vand", "damp": "vand", "vanddamp": "vand", "water": "vand", "h2o": "vand",
    "r717": "r717", "ammoniak": "r717", "nh3": "r717",
    "r744": "r744", "co2": "r744", "kuldioxid": "r744",
    "r134a": "r134a", "r290": "r290", "propan": "r290", "r1234yf": "r1234yf", "r32": "r32",
    "r600a": "r600a", "isobutan": "r600a",
}


def data_mappe():
    env = os.environ.get("MASKINATLAS_DATA")
    for m in ([env] if env else []) + STEDER:
        if m and os.path.exists(os.path.join(m, "formler.json")):
            return m
    sys.exit("Fandt ikke Maskinatlas' data. Scriptet leder i references/data/ ved siden af scripts/ "
             "(zip-filen) og i src/data/studie/ (en klon af repoet). Sæt evt. MASKINATLAS_DATA til mappen.")


def hent(navn):
    with open(os.path.join(data_mappe(), navn), encoding="utf-8") as f:
        return json.load(f)


# ----------------------------------------------------------------------------- søgning

def norm(s):
    s = str(s).lower()
    for a, b in (("æ", "ae"), ("ø", "oe"), ("å", "aa"), ("é", "e"), ("ü", "u"), ("ö", "oe"), ("ä", "ae")):
        s = s.replace(a, b)
    return s


def ord_i(s):
    return [w for w in re.split(r"[^a-z0-9_]+", norm(s)) if w]


def score(ordliste, felter_vigtige, felter_andre):
    """Point for hvert søgeord: 3 i navn/id/søgeord/symboler, 1 i forklaringen. Delord tæller (tryktab ~ tryktabshoejde)."""
    vigtig = " ".join(norm(x) for x in felter_vigtige)
    andet = " ".join(norm(x) for x in felter_andre)
    vigtige_ord = set(ord_i(vigtig))
    total, ramt = 0, 0
    for w in ordliste:
        p = 0
        if w in vigtige_ord:
            p = 4
        elif len(w) >= 3 and w in vigtig:
            p = 3
        elif len(w) >= 3 and w in andet:
            p = 1
        if p:
            ramt += 1
        total += p
    if ramt == len(ordliste):
        total += 5  # alle ord fundet
    return total, ramt


def vis_liste(titel, fundne, vis, maks=8):
    if not fundne:
        print(f"Ingen {titel} fundet. Prøv et andet fagord, et synonym eller symbolet (fx 'tryktab', 'NPSH', 'q_V').")
        return
    print(f"{len(fundne)} {titel} fundet" + (f", viser de {maks} bedste" if len(fundne) > maks else "") + ":\n")
    for x in fundne[:maks]:
        vis(x)
        print()


# ----------------------------------------------------------------------------- formler

def standardmaal(f):
    if f.get("find") and f["find"] in f["v"]:
        return f["find"]
    venstre = f["eq"].split("=")[0].strip()
    return venstre if venstre in f["v"] else None


def vis_formel(f, omr):
    maal = standardmaal(f)
    print(f"[{f['id']}] {f['n']}   (område: {omr.get(f['o'], f['o'])})")
    print(f"  Ligning: {f['eq']}")
    print("  Symboler:")
    for s, v in f["v"].items():
        bet = v[0]
        enh = v[1] if len(v) > 1 and v[1] else "–"
        ex = f", eksempeltal {v[2]}" if len(v) > 2 and v[2] not in (None, "") else ""
        extra = "  <- søges som standard" if s == maal else ""
        print(f"    {s:<12} {bet} [{enh}]{ex}{extra}")
    if f.get("c"):
        print(f"  Konstanter: {', '.join(f['c'])}")
    print(f"  Forklaring: {f['k']}")
    if f.get("kilde"):
        print(f"  Bemærk: {f['kilde']}")
    if f.get("brug"):
        print(f"  Brug: {' / '.join(f['brug'])}")
    print(f"  Link: {SITE}/formler/{f['o']}/#{f['id']}")


def cmd_formel(args):
    d = hent("formler.json")
    omr = {o["id"]: o["navn"] for o in d["omraader"]}
    formler = d["formler"]
    if args[:1] == ["--id"]:
        if len(args) < 2:
            sys.exit("Skriv id'et efter --id, fx: formel --id pu-aksel")
        f = next((x for x in formler if x["id"] == args[1]), None)
        if not f:
            sys.exit(f"Ingen formel med id '{args[1]}'. Søg med ord i stedet.")
        vis_formel(f, omr)
        return
    if not args:
        sys.exit("Skriv et eller flere søgeord, fx: formel tryktab rør")
    q = ord_i(" ".join(args))
    res = []
    for f in formler:
        vigtige = [f["id"], f["n"], " ".join(f.get("t", [])), " ".join(f["v"].keys()), omr.get(f["o"], "")]
        andre = [f["k"], " ".join(f.get("brug", [])), " ".join(v[0] for v in f["v"].values()), f["eq"]]
        s, ramt = score(q, vigtige, andre)
        if ramt:
            res.append((s, f))
    res.sort(key=lambda x: (-x[0], x[1]["id"]))
    vis_liste("formler", [f for _, f in res], lambda f: vis_formel(f, omr))


def cmd_omraader(_args):
    d = hent("formler.json")
    antal = {}
    for f in d["formler"]:
        antal[f["o"]] = antal.get(f["o"], 0) + 1
    for o in sorted(d["omraader"], key=lambda o: o["sort"]):
        print(f"{o['id']:<7} {o['navn']} ({antal.get(o['id'], 0)} formler)  {SITE}/formler/{o['id']}/")


# ----------------------------------------------------------------------------- begreber

def slug(s):
    s = s.lower().replace("æ", "ae").replace("ø", "oe").replace("å", "aa")
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def begreb_link(b, fag):
    """Begreberne står på en side pr. fag: /begreber/<fag>/#<id> (fagets navn uden parentes)."""
    f = next((x for x in fag if b["kat"] in x["kat"]), None)
    side = slug(re.sub(r"\s*\(.*\)$", "", f["navn"])) + "/" if f else ""
    return f"{SITE}/begreber/{side}#{b['id']}"


def vis_begreb(b, titler, fag):
    sym = f" (symbol: {b['s']})" if b.get("s") else ""
    fagnavn = next((x["navn"] for x in fag if b["kat"] in x["kat"]), "?")
    print(f"[{b['id']}] {b['t']}{sym}   fag: {fagnavn}, kategori: {b['kat']}")
    if b.get("kort"):
        print(f"  Kort: {b['kort']}")
    print(f"  Definition: {b['d']}")
    if b.get("f"):
        print(f"  Formel: {b['f']}")
    if b.get("u"):
        print(f"  Enhed: {b['u']}")
    if b.get("se"):
        print(f"  Se også: {', '.join(f'{i} ({titler.get(i, i)})' for i in b['se'])}")
    print(f"  Link: {begreb_link(b, fag)}")


def cmd_begreb(args):
    d = hent("begreber.json")
    begreber, fag = d["begreber"], d["fag"]
    titler = {b["id"]: b["t"] for b in begreber}
    if args[:1] == ["--id"]:
        if len(args) < 2:
            sys.exit("Skriv id'et efter --id, fx: begreb --id kavitation")
        b = next((x for x in begreber if x["id"] == args[1]), None)
        if not b:
            sys.exit(f"Intet begreb med id '{args[1]}'. Søg med ord i stedet.")
        vis_begreb(b, titler, fag)
        return
    if not args:
        sys.exit("Skriv et eller flere søgeord, fx: begreb kavitation")
    q = ord_i(" ".join(args))
    res = []
    for b in begreber:
        vigtige = [b["id"], b["t"], b.get("s", ""), b.get("kort", "")]
        andre = [b["d"], b.get("f", ""), b["kat"]]
        s, ramt = score(q, vigtige, andre)
        if ramt:
            res.append((s, b))
    res.sort(key=lambda x: (-x[0], x[1]["t"]))
    vis_liste("begreber", [b for _, b in res], lambda b: vis_begreb(b, titler, fag))


# ----------------------------------------------------------------------------- stoffer

def tal(s):
    return float(s.replace(",", "."))


def parse_T(v):
    m = re.fullmatch(r"\s*([-+]?[0-9]+(?:[.,][0-9]+)?)\s*(°?c|k|degc)?\s*", v.lower())
    if not m:
        sys.exit(f"Kan ikke læse temperaturen '{v}'. Skriv fx T=-10C eller T=263.15K.")
    x = tal(m.group(1))
    return x if m.group(2) == "k" else x + 273.15


def parse_p(v):
    m = re.fullmatch(r"\s*([-+]?[0-9]+(?:[.,][0-9]+)?)\s*(barg|bar\(o\)|bar\(a\)|bara|bar|kpa|mpa|pa|mbar)?\s*", v.lower())
    if not m:
        sys.exit(f"Kan ikke læse trykket '{v}'. Skriv fx p=10bar, p=250kPa, p=1.2MPa eller p=9barg for overtryk.")
    x, e = tal(m.group(1)), m.group(2) or "bar"
    if e in ("barg", "bar(o)"):
        print(f"Bemærk: {x} bar overtryk regnes som {x + ATM / 1e5:.5g} bar absolut (atmosfæretryk 1,01325 bar).\n")
        return x * 1e5 + ATM
    fak = {"bar": 1e5, "bara": 1e5, "bar(a)": 1e5, "kpa": 1e3, "mpa": 1e6, "pa": 1.0, "mbar": 100.0}[e]
    return x * fak


def find_stof(navn, stoffer):
    slug = ALIAS.get(norm(navn).replace("-", "").replace(" ", ""))
    s = next((x for x in stoffer if x["slug"] == slug), None)
    if not s:
        sys.exit(f"Ukendt stof '{navn}'. Stofferne er: " + ", ".join(x["slug"] for x in stoffer))
    return s


def raekker(s):
    """Alle rækker fra stoffets tabeller samlet og sorteret efter T, uden dubletter."""
    alle = sorted((r for t in s["tabeller"] for r in t["rows"]), key=lambda r: r["T"])
    ud = []
    for r in alle:
        if ud and abs(r["T"] - ud[-1]["T"]) < 1e-6:
            continue
        ud.append(r)
    return ud


def interpoler_T(rk, T):
    """Mættet tilstand ved T. p og v_v interpoleres som ln(.) lineært i 1/T (Clausius-Clapeyron), resten lineært i T."""
    for r in rk:
        if abs(r["T"] - T) < 1e-6:
            return dict(r), None
    if not rk[0]["T"] <= T <= rk[-1]["T"]:
        return None, None
    i = next(k for k in range(1, len(rk)) if rk[k]["T"] >= T)
    a, b = rk[i - 1], rk[i]
    w = (T - a["T"]) / (b["T"] - a["T"])
    wi = (1 / T - 1 / a["T"]) / (1 / b["T"] - 1 / a["T"])
    ud = {"T": T}
    for k in a:
        if k == "T":
            continue
        if k in ("p", "v_v") and a[k] > 0 and b[k] > 0:
            ud[k] = math.exp(math.log(a[k]) + wi * (math.log(b[k]) - math.log(a[k])))
        else:
            ud[k] = a[k] + w * (b[k] - a[k])
    return ud, (a, b)


def T_ved_p(rk, p):
    for r in rk:
        if abs(r["p"] - p) <= 1e-9 * p:
            return r["T"]
    if not rk[0]["p"] <= p <= rk[-1]["p"]:
        return None
    i = next(k for k in range(1, len(rk)) if rk[k]["p"] >= p)
    a, b = rk[i - 1], rk[i]
    w = (math.log(p) - math.log(a["p"])) / (math.log(b["p"]) - math.log(a["p"]))
    return 1 / (1 / a["T"] + w * (1 / b["T"] - 1 / a["T"]))


def g(x, n=6):
    return f"{x:.{n}g}"


def vis_tilstand(s, r, par, rk):
    T = r["T"]
    print(f"Mættet tilstand for {s['navn']}  ({s['reference']})")
    if par:
        a, b = par
        print(f"Interpoleret mellem tabelrækkerne T = {a['T'] - 273.15:.2f} °C og {b['T'] - 273.15:.2f} °C "
              f"(p og v'' som ln-værdier i 1/T, resten lineært).")
        # Målt mod CoolProp midt mellem rækkerne: under 0,5 % fejl op til ca. 97 % af T_krit (i kelvin), derover
        # flere procent på r, v' og v'', fordi de ændrer sig stejlt tæt på det kritiske punkt.
        if s.get("Tcrit") and T > 0.96 * s["Tcrit"]:
            print(f"ADVARSEL: tæt på det kritiske punkt ({s['Tcrit'] - 273.15:.1f} °C). Her kan interpolationen være "
                  f"flere procent forkert på r, v' og v''. Regn med CoolProp, hvis tallet skal være præcist.")
    else:
        print("Står direkte i tabellen (ingen interpolation).")
    print()
    print(f"  Mætningstemperatur  T_s  = {T - 273.15:.2f} °C   ({T:.2f} K)")
    print(f"  Mætningstryk        p_s  = {g(r['p'] / 1e5, 5)} bar abs   ({g(r['p'] / 1e3, 5)} kPa)")
    print(f"  Spec. volumen væske v'   = {g(r['v_l'], 5)} m³/kg   (densitet {g(1 / r['v_l'], 5)} kg/m³)")
    print(f"  Spec. volumen damp  v''  = {g(r['v_v'], 5)} m³/kg   (densitet {g(1 / r['v_v'], 5)} kg/m³)")
    print(f"  Entalpi væske       h'   = {g(r['h_l'] / 1e3, 6)} kJ/kg")
    print(f"  Entalpi damp        h''  = {g(r['h_v'] / 1e3, 6)} kJ/kg")
    print(f"  Fordampningsvarme   r    = {g(r['r'] / 1e3, 6)} kJ/kg")
    print(f"  Entropi væske       s'   = {g(r['s_l'] / 1e3, 5)} kJ/(kg·K)")
    print(f"  Entropi damp        s''  = {g(r['s_v'] / 1e3, 5)} kJ/(kg·K)")
    print()
    print(f"  Tabellen dækker {rk[0]['T'] - 273.15:.2f} til {rk[-1]['T'] - 273.15:.2f} °C. "
          f"Kritisk punkt: {s['Tcrit'] - 273.15:.2f} °C, {s['pcrit'] / 1e5:.2f} bar.")
    print(f"  Kilde: Maskinatlas, stoftabel for {s['navn']} (CoolProp) – {SITE}/stoftabeller/{s['slug']}/")


def udenfor(s, rk, hvad):
    print(f"{hvad} ligger uden for Maskinatlas' mætningstabel for {s['navn']} "
          f"({rk[0]['T'] - 273.15:.2f} til {rk[-1]['T'] - 273.15:.2f} °C, "
          f"{rk[0]['p'] / 1e5:.4g} til {rk[-1]['p'] / 1e5:.4g} bar). Ekstrapolér ikke.")
    print(f"Brug beregneren på {SITE}/stoftabeller/{s['slug']}/ eller CoolProp (se SKILL.md).")


def cmd_stof(args):
    d = hent("stof.json")
    stoffer = d["stoffer"]
    if not args or args[0] == "liste":
        for s in stoffer:
            rk = raekker(s)
            print(f"{s['slug']:<8} {s['navn']}: {rk[0]['T'] - 273.15:.2f} til {rk[-1]['T'] - 273.15:.2f} °C "
                  f"({rk[0]['p'] / 1e5:.4g} til {rk[-1]['p'] / 1e5:.4g} bar), {len(rk)} rækker. {s['reference']}. "
                  f"{SITE}/stoftabeller/{s['slug']}/")
        print(f"luft     Fugtig luft: vanddampens mætningstryk -20 til 60 °C. {SITE}/stoftabeller/fugtig-luft/")
        print("\nKun mættede tilstande. Overhedet damp og underkølet væske står ikke i tabellerne.")
        return
    s = find_stof(args[0], stoffer)
    rk = raekker(s)
    vals = {}
    for a in args[1:]:
        if "=" not in a:
            sys.exit(f"Skriv T=… eller p=…, ikke '{a}'.")
        k, v = a.split("=", 1)
        vals[k.strip().lower()] = v
    if "t" in vals and "p" in vals:
        T, p = parse_T(vals["t"]), parse_p(vals["p"])
        Ts = T_ved_p(rk, p)
        if Ts is None:
            udenfor(s, rk, f"Trykket {g(p / 1e5, 5)} bar")
            return
        print(f"Ved p = {g(p / 1e5, 5)} bar abs er mætningstemperaturen {Ts - 273.15:.2f} °C ({s['navn']}).")
        dT = T - Ts
        if abs(dT) < 0.05:
            print("Den givne temperatur er mætningstemperaturen: mættet tilstand (væske, damp eller en blanding; "
                  "dampindholdet x afgør hvor). Brug p= alene for tabelværdierne.")
        elif dT > 0:
            print(f"Den givne temperatur ligger {dT:.2f} K over: OVERHEDET damp/gas (overhedning {dT:.2f} K).")
        else:
            print(f"Den givne temperatur ligger {-dT:.2f} K under: UNDERKØLET væske (underkøling {-dT:.2f} K).")
        if abs(dT) >= 0.05:
            print("Maskinatlas' tabeller har kun mættede tilstande, så h, s og v for denne tilstand står ikke her.")
            print(f"Brug beregneren på {SITE}/stoftabeller/{s['slug']}/ eller CoolProp (se SKILL.md).")
        if dT <= -0.05:
            print("For underkølet væske er h ≈ h' ved væskens egen temperatur en god tilnærmelse (sig, at det er en "
                  "tilnærmelse): slå op med T= alene.")
        return
    if "t" in vals:
        T = parse_T(vals["t"])
        r, par = interpoler_T(rk, T)
        if r is None:
            udenfor(s, rk, f"Temperaturen {T - 273.15:.2f} °C")
            return
        vis_tilstand(s, r, par, rk)
        return
    if "p" in vals:
        p = parse_p(vals["p"])
        T = T_ved_p(rk, p)
        if T is None:
            udenfor(s, rk, f"Trykket {g(p / 1e5, 5)} bar")
            return
        r, par = interpoler_T(rk, T)
        r["p"] = p  # præcis det spurgte tryk
        vis_tilstand(s, r, par, rk)
        return
    sys.exit("Skriv T=… eller p=…, fx: stof vand p=10bar")


def cmd_luft(args):
    d = hent("stof.json")["luft"]
    tab = d["psat"]  # [[t °C, Pa], ...]
    vals = dict(a.split("=", 1) for a in args if "=" in a)
    if "T" not in vals and "t" not in vals:
        sys.exit("Skriv T=…, fx: luft T=25C")
    T = parse_T(vals.get("T", vals.get("t"))) - 273.15
    if not tab[0][0] <= T <= tab[-1][0]:
        sys.exit(f"{T:.2f} °C er uden for tabellen ({tab[0][0]} til {tab[-1][0]} °C).")
    for t, p in tab:
        if abs(t - T) < 1e-9:
            ps, note = p, "står direkte i tabellen"
            break
    else:
        i = next(k for k in range(1, len(tab)) if tab[k][0] >= T)
        (t1, p1), (t2, p2) = tab[i - 1], tab[i]
        w = (1 / (T + 273.15) - 1 / (t1 + 273.15)) / (1 / (t2 + 273.15) - 1 / (t1 + 273.15))
        ps = math.exp(math.log(p1) + w * (math.log(p2) - math.log(p1)))
        note = f"interpoleret mellem {t1} og {t2} °C (ln p i 1/T)"
    print(f"Vanddampens mætningstryk ved {T:.2f} °C: p_s = {g(ps, 5)} Pa = {g(ps / 100, 5)} mbar ({note}).")
    print(f"Kilde: Maskinatlas, fugtig luft ({d['kilde']}) – {SITE}/stoftabeller/fugtig-luft/")
    print("Vandindhold, relativ fugtighed og entalpi: søg formlerne med 'formel fugtig luft'.")


KOMMANDOER = {"formel": cmd_formel, "omraader": cmd_omraader, "begreb": cmd_begreb, "stof": cmd_stof, "luft": cmd_luft}

if __name__ == "__main__":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    except Exception:
        pass
    if len(sys.argv) < 2 or sys.argv[1] not in KOMMANDOER:
        print(__doc__)
        sys.exit(1)
    KOMMANDOER[sys.argv[1]](sys.argv[2:])

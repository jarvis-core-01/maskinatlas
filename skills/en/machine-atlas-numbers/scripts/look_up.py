#!/usr/bin/env python3
"""Look-up in Machine Atlas' own data: formulas, concepts and saturation tables (maskinatlas.dk/en/, CC BY-SA 4.0).

Run from the skill folder (Python standard library only):

  python scripts/look_up.py formula <search words ...>    search formulas (name, symbols, keywords, explanation)
  python scripts/look_up.py formula --id <id>             one formula
  python scripts/look_up.py areas                         the formula areas
  python scripts/look_up.py concept <search words ...>    search concepts
  python scripts/look_up.py concept --id <id>             one concept
  python scripts/look_up.py substance list                the substances and the range of the tables
  python scripts/look_up.py substance <name> T=<value>    saturated state at a temperature, e.g. T=-10C or T=263.15K
  python scripts/look_up.py substance <name> p=<value>    saturated state at an absolute pressure, e.g. p=10bar, p=250kPa, p=1.2MPa
  python scripts/look_up.py substance <name> p=<..> T=<..>  the phase at a given pressure and temperature (phase only, see below)
  python scripts/look_up.py air T=<value>                 saturation pressure of water vapour in moist air (-20 to 60 °C)

Pressure is absolute. Gauge pressure is written barg (e.g. p=9barg); 1.01325 bar is then added.
Numbers are printed with a decimal point here so they can be used directly in a calculation.
"""
import json
import math
import os
import re
import sys

SITE = "https://maskinatlas.dk/en"
HER = os.path.dirname(os.path.abspath(__file__))
STEDER = [
    os.path.join(HER, "..", "references", "data"),  # the zip file from maskinatlas.dk/en/ai/
]
ATM = 101325.0  # Pa

ALIAS = {
    "water": "water", "steam": "water", "watervapour": "water", "watervapor": "water", "h2o": "water",
    "r717": "r717", "ammonia": "r717", "nh3": "r717",
    "r744": "r744", "co2": "r744", "carbondioxide": "r744",
    "r134a": "r134a", "r290": "r290", "propane": "r290", "r1234yf": "r1234yf", "r32": "r32",
    "r600a": "r600a", "isobutane": "r600a",
}


def data_mappe():
    env = os.environ.get("MASKINATLAS_DATA")
    for m in ([env] if env else []) + STEDER:
        if m and os.path.exists(os.path.join(m, "formler.json")):
            return m
    sys.exit("Could not find Machine Atlas' data. The script looks in references/data/ next to scripts/ "
             "(the zip file). Set MASKINATLAS_DATA to the folder if it is somewhere else.")


def hent(navn):
    with open(os.path.join(data_mappe(), navn), encoding="utf-8") as f:
        return json.load(f)


# ----------------------------------------------------------------------------- search

def norm(s):
    s = str(s).lower()
    for a, b in (("æ", "ae"), ("ø", "oe"), ("å", "aa"), ("é", "e"), ("ü", "u"), ("ö", "oe"), ("ä", "ae")):
        s = s.replace(a, b)
    return s


def ord_i(s):
    return [w for w in re.split(r"[^a-z0-9_]+", norm(s)) if w]


def score(ordliste, felter_vigtige, felter_andre):
    """Points for each search word: 3 in name/id/keywords/symbols, 1 in the explanation. Parts of words count (loss ~ losses)."""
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
        total += 5  # all words found
    return total, ramt


def vis_liste(titel, fundne, vis, maks=8):
    if not fundne:
        print(f"No {titel} found. Try another technical term, a synonym or the symbol (e.g. 'pressure loss', 'NPSH', 'q_V').")
        return
    print(f"{len(fundne)} {titel} found" + (f", showing the best {maks}" if len(fundne) > maks else "") + ":\n")
    for x in fundne[:maks]:
        vis(x)
        print()


# ----------------------------------------------------------------------------- formulas

def standardmaal(f):
    if f.get("find") and f["find"] in f["v"]:
        return f["find"]
    venstre = f["eq"].split("=")[0].strip()
    return venstre if venstre in f["v"] else None


def vis_formel(f, omr, omr_slug):
    maal = standardmaal(f)
    print(f"[{f['id']}] {f['n']}   (area: {omr.get(f['o'], f['o'])})")
    print(f"  Equation: {f['eq']}")
    print("  Symbols:")
    for s, v in f["v"].items():
        bet = v[0]
        enh = v[1] if len(v) > 1 and v[1] else "–"
        ex = f", example value {v[2]}" if len(v) > 2 and v[2] not in (None, "") else ""
        extra = "  <- solved for by default" if s == maal else ""
        print(f"    {s:<12} {bet} [{enh}]{ex}{extra}")
    if f.get("c"):
        print(f"  Constants: {', '.join(f['c'])}")
    print(f"  Explanation: {f['k']}")
    if f.get("kilde"):
        print(f"  Note: {f['kilde']}")
    if f.get("brug"):
        print(f"  Use: {' / '.join(f['brug'])}")
    print(f"  Link: {SITE}/formulas/{omr_slug.get(f['o'], f['o'])}/#{f['id']}")


def cmd_formel(args):
    d = hent("formler.json")
    omr = {o["id"]: o["navn"] for o in d["omraader"]}
    omr_slug = {o["id"]: o["slug"] for o in d["omraader"]}
    formler = d["formler"]
    if args[:1] == ["--id"]:
        if len(args) < 2:
            sys.exit("Write the id after --id, e.g.: formula --id pu-aksel")
        f = next((x for x in formler if x["id"] == args[1]), None)
        if not f:
            sys.exit(f"No formula with id '{args[1]}'. Search with words instead.")
        vis_formel(f, omr, omr_slug)
        return
    if not args:
        sys.exit("Write one or more search words, e.g.: formula pressure loss pipe")
    q = ord_i(" ".join(args))
    res = []
    for f in formler:
        vigtige = [f["id"], f["n"], " ".join(f.get("t", [])), " ".join(f["v"].keys()), omr.get(f["o"], "")]
        andre = [f["k"], " ".join(f.get("brug", [])), " ".join(v[0] for v in f["v"].values()), f["eq"]]
        s, ramt = score(q, vigtige, andre)
        if ramt:
            res.append((s, f))
    res.sort(key=lambda x: (-x[0], x[1]["id"]))
    vis_liste("formulas", [f for _, f in res], lambda f: vis_formel(f, omr, omr_slug))


def cmd_omraader(_args):
    d = hent("formler.json")
    antal = {}
    for f in d["formler"]:
        antal[f["o"]] = antal.get(f["o"], 0) + 1
    for o in sorted(d["omraader"], key=lambda o: o["sort"]):
        print(f"{o['id']:<7} {o['navn']} ({antal.get(o['id'], 0)} formulas)  {SITE}/formulas/{o['slug']}/")


# ----------------------------------------------------------------------------- concepts

def begreb_link(b, fag):
    """The concepts are on one page per subject: /concepts/<subject slug>/#<id>."""
    f = next((x for x in fag if b["kat"] in x["kat"]), None)
    side = f["slug"] + "/" if f else ""
    return f"{SITE}/concepts/{side}#{b['id']}"


def vis_begreb(b, titler, fag):
    sym = f" (symbol: {b['s']})" if b.get("s") else ""
    fagnavn = next((x["navn"] for x in fag if b["kat"] in x["kat"]), "?")
    print(f"[{b['id']}] {b['t']}{sym}   subject: {fagnavn}, category: {b['kat']}")
    if b.get("kort"):
        print(f"  Short: {b['kort']}")
    print(f"  Definition: {b['d']}")
    if b.get("f"):
        print(f"  Formula: {b['f']}")
    if b.get("u"):
        print(f"  Unit: {b['u']}")
    if b.get("se"):
        print(f"  See also: {', '.join(f'{i} ({titler.get(i, i)})' for i in b['se'])}")
    print(f"  Link: {begreb_link(b, fag)}")


def cmd_begreb(args):
    d = hent("begreber.json")
    begreber, fag = d["begreber"], d["fag"]
    titler = {b["id"]: b["t"] for b in begreber}
    if args[:1] == ["--id"]:
        if len(args) < 2:
            sys.exit("Write the id after --id, e.g.: concept --id kavitation")
        b = next((x for x in begreber if x["id"] == args[1]), None)
        if not b:
            sys.exit(f"No concept with id '{args[1]}'. Search with words instead.")
        vis_begreb(b, titler, fag)
        return
    if not args:
        sys.exit("Write one or more search words, e.g.: concept cavitation")
    q = ord_i(" ".join(args))
    res = []
    for b in begreber:
        vigtige = [b["id"], b["t"], b.get("s", ""), b.get("kort", "")]
        andre = [b["d"], b.get("f", ""), b["kat"]]
        s, ramt = score(q, vigtige, andre)
        if ramt:
            res.append((s, b))
    res.sort(key=lambda x: (-x[0], x[1]["t"]))
    vis_liste("concepts", [b for _, b in res], lambda b: vis_begreb(b, titler, fag))


# ----------------------------------------------------------------------------- substances

def tal(s):
    return float(s.replace(",", "."))


def parse_T(v):
    m = re.fullmatch(r"\s*([-+]?[0-9]+(?:[.,][0-9]+)?)\s*(°?c|k|degc)?\s*", v.lower())
    if not m:
        sys.exit(f"Cannot read the temperature '{v}'. Write e.g. T=-10C or T=263.15K.")
    x = tal(m.group(1))
    return x if m.group(2) == "k" else x + 273.15


def parse_p(v):
    m = re.fullmatch(r"\s*([-+]?[0-9]+(?:[.,][0-9]+)?)\s*(barg|bar\(o\)|bar\(a\)|bara|bar|kpa|mpa|pa|mbar)?\s*", v.lower())
    if not m:
        sys.exit(f"Cannot read the pressure '{v}'. Write e.g. p=10bar, p=250kPa, p=1.2MPa or p=9barg for gauge pressure.")
    x, e = tal(m.group(1)), m.group(2) or "bar"
    if e in ("barg", "bar(o)"):
        print(f"Note: {x} bar gauge is taken as {x + ATM / 1e5:.5g} bar absolute (atmospheric pressure 1.01325 bar).\n")
        return x * 1e5 + ATM
    fak = {"bar": 1e5, "bara": 1e5, "bar(a)": 1e5, "kpa": 1e3, "mpa": 1e6, "pa": 1.0, "mbar": 100.0}[e]
    return x * fak


def find_stof(navn, stoffer):
    slug = ALIAS.get(norm(navn).replace("-", "").replace(" ", ""))
    s = next((x for x in stoffer if x["slug"] == slug), None)
    if not s:
        sys.exit(f"Unknown substance '{navn}'. The substances are: " + ", ".join(x["slug"] for x in stoffer))
    return s


def raekker(s):
    """All rows from the substance's tables combined and sorted by T, without duplicates."""
    alle = sorted((r for t in s["tabeller"] for r in t["rows"]), key=lambda r: r["T"])
    ud = []
    for r in alle:
        if ud and abs(r["T"] - ud[-1]["T"]) < 1e-6:
            continue
        ud.append(r)
    return ud


def interpoler_T(rk, T):
    """Saturated state at T. p and v_v are interpolated as ln(.) linear in 1/T (Clausius-Clapeyron), the rest linear in T."""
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
    print(f"Saturated state for {s['navn']}  ({s['reference']})")
    if par:
        a, b = par
        print(f"Interpolated between the table rows T = {a['T'] - 273.15:.2f} °C and {b['T'] - 273.15:.2f} °C "
              f"(p and v'' as ln values in 1/T, the rest linearly).")
        # Checked against CoolProp midway between the rows: below 0.5 % error up to about 97 % of T_crit (in kelvin),
        # above that several per cent on r, v' and v'', because they change steeply close to the critical point.
        if s.get("Tcrit") and T > 0.96 * s["Tcrit"]:
            print(f"WARNING: close to the critical point ({s['Tcrit'] - 273.15:.1f} °C). Here the interpolation can be "
                  f"several per cent wrong on r, v' and v''. Calculate with CoolProp if the number must be accurate.")
    else:
        print("Taken directly from the table (no interpolation).")
    print()
    print(f"  Saturation temperature  T_s  = {T - 273.15:.2f} °C   ({T:.2f} K)")
    print(f"  Saturation pressure     p_s  = {g(r['p'] / 1e5, 5)} bar abs   ({g(r['p'] / 1e3, 5)} kPa)")
    print(f"  Spec. volume liquid     v'   = {g(r['v_l'], 5)} m³/kg   (density {g(1 / r['v_l'], 5)} kg/m³)")
    print(f"  Spec. volume vapour     v''  = {g(r['v_v'], 5)} m³/kg   (density {g(1 / r['v_v'], 5)} kg/m³)")
    print(f"  Enthalpy liquid         h'   = {g(r['h_l'] / 1e3, 6)} kJ/kg")
    print(f"  Enthalpy vapour         h''  = {g(r['h_v'] / 1e3, 6)} kJ/kg")
    print(f"  Latent heat of vap.     r    = {g(r['r'] / 1e3, 6)} kJ/kg")
    print(f"  Entropy liquid          s'   = {g(r['s_l'] / 1e3, 5)} kJ/(kg·K)")
    print(f"  Entropy vapour          s''  = {g(r['s_v'] / 1e3, 5)} kJ/(kg·K)")
    print()
    print(f"  The table covers {rk[0]['T'] - 273.15:.2f} to {rk[-1]['T'] - 273.15:.2f} °C. "
          f"Critical point: {s['Tcrit'] - 273.15:.2f} °C, {s['pcrit'] / 1e5:.2f} bar.")
    print(f"  Source: Machine Atlas, property table for {s['navn']} (CoolProp) – {SITE}/property-tables/{s['slug']}/")


def udenfor(s, rk, hvad):
    print(f"{hvad} is outside Machine Atlas' saturation table for {s['navn']} "
          f"({rk[0]['T'] - 273.15:.2f} to {rk[-1]['T'] - 273.15:.2f} °C, "
          f"{rk[0]['p'] / 1e5:.4g} to {rk[-1]['p'] / 1e5:.4g} bar). Do not extrapolate.")
    print(f"Use the calculator at {SITE}/property-tables/{s['slug']}/ or CoolProp (see SKILL.md).")


def cmd_stof(args):
    d = hent("stof.json")
    stoffer = d["stoffer"]
    if not args or args[0] == "list":
        for s in stoffer:
            rk = raekker(s)
            print(f"{s['slug']:<8} {s['navn']}: {rk[0]['T'] - 273.15:.2f} to {rk[-1]['T'] - 273.15:.2f} °C "
                  f"({rk[0]['p'] / 1e5:.4g} to {rk[-1]['p'] / 1e5:.4g} bar), {len(rk)} rows. {s['reference']}. "
                  f"{SITE}/property-tables/{s['slug']}/")
        print(f"air      Moist air: saturation pressure of water vapour -20 to 60 °C. {SITE}/property-tables/moist-air/")
        print("\nSaturated states only. Superheated vapour and subcooled liquid are not in the tables.")
        return
    s = find_stof(args[0], stoffer)
    rk = raekker(s)
    vals = {}
    for a in args[1:]:
        if "=" not in a:
            sys.exit(f"Write T=… or p=…, not '{a}'.")
        k, v = a.split("=", 1)
        vals[k.strip().lower()] = v
    if "t" in vals and "p" in vals:
        T, p = parse_T(vals["t"]), parse_p(vals["p"])
        Ts = T_ved_p(rk, p)
        if Ts is None:
            udenfor(s, rk, f"The pressure {g(p / 1e5, 5)} bar")
            return
        print(f"At p = {g(p / 1e5, 5)} bar abs the saturation temperature is {Ts - 273.15:.2f} °C ({s['navn']}).")
        dT = T - Ts
        if abs(dT) < 0.05:
            print("The given temperature is the saturation temperature: saturated state (liquid, vapour or a mixture; "
                  "the dryness fraction x decides which). Use p= alone for the table values.")
        elif dT > 0:
            print(f"The given temperature is {dT:.2f} K above: SUPERHEATED vapour/gas (superheat {dT:.2f} K).")
        else:
            print(f"The given temperature is {-dT:.2f} K below: SUBCOOLED liquid (subcooling {-dT:.2f} K).")
        if abs(dT) >= 0.05:
            print("Machine Atlas' tables only have saturated states, so h, s and v for this state are not here.")
            print(f"Use the calculator at {SITE}/property-tables/{s['slug']}/ or CoolProp (see SKILL.md).")
        if dT <= -0.05:
            print("For subcooled liquid, h ≈ h' at the liquid's own temperature is a good approximation (say that it is "
                  "an approximation): look it up with T= alone.")
        return
    if "t" in vals:
        T = parse_T(vals["t"])
        r, par = interpoler_T(rk, T)
        if r is None:
            udenfor(s, rk, f"The temperature {T - 273.15:.2f} °C")
            return
        vis_tilstand(s, r, par, rk)
        return
    if "p" in vals:
        p = parse_p(vals["p"])
        T = T_ved_p(rk, p)
        if T is None:
            udenfor(s, rk, f"The pressure {g(p / 1e5, 5)} bar")
            return
        r, par = interpoler_T(rk, T)
        r["p"] = p  # exactly the pressure asked for
        vis_tilstand(s, r, par, rk)
        return
    sys.exit("Write T=… or p=…, e.g.: substance water p=10bar")


def cmd_luft(args):
    d = hent("stof.json")["luft"]
    tab = d["psat"]  # [[t °C, Pa], ...]
    vals = dict(a.split("=", 1) for a in args if "=" in a)
    if "T" not in vals and "t" not in vals:
        sys.exit("Write T=…, e.g.: air T=25C")
    T = parse_T(vals.get("T", vals.get("t"))) - 273.15
    if not tab[0][0] <= T <= tab[-1][0]:
        sys.exit(f"{T:.2f} °C is outside the table ({tab[0][0]} to {tab[-1][0]} °C).")
    for t, p in tab:
        if abs(t - T) < 1e-9:
            ps, note = p, "taken directly from the table"
            break
    else:
        i = next(k for k in range(1, len(tab)) if tab[k][0] >= T)
        (t1, p1), (t2, p2) = tab[i - 1], tab[i]
        w = (1 / (T + 273.15) - 1 / (t1 + 273.15)) / (1 / (t2 + 273.15) - 1 / (t1 + 273.15))
        ps = math.exp(math.log(p1) + w * (math.log(p2) - math.log(p1)))
        note = f"interpolated between {t1} and {t2} °C (ln p in 1/T)"
    print(f"Saturation pressure of water vapour at {T:.2f} °C: p_s = {g(ps, 5)} Pa = {g(ps / 100, 5)} mbar ({note}).")
    print(f"Source: Machine Atlas, moist air ({d['kilde']}) – {SITE}/property-tables/moist-air/")
    print("Moisture content, relative humidity and enthalpy: search the formulas with 'formula moist air'.")


KOMMANDOER = {"formula": cmd_formel, "areas": cmd_omraader, "concept": cmd_begreb, "substance": cmd_stof, "air": cmd_luft}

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

#!/usr/bin/env python3
"""Lav mappen privat/ med dine egne tabeller og kataloger, så regnemotoren slår op i stedet for at spørge.

  python3 byg_privat.py --kataloger <mappe med PDF'er>      gør dine kataloger, standarder og regler søgbare
  python3 byg_privat.py --skabelon                          lav en tom tabeller.json, du kan udfylde fra din egen standard
  python3 byg_privat.py --elauto <ElAuto/Program>  [--kurver <mappe med json>]  [--ekstra <fil.json>]  [--kataloger <mappe> …]  [--ud <mappe>]

--skabelon   overskriver ikke en tabeller.json, der findes i forvejen
--elauto     tabellerne i regnearksprogrammet ElAuto (strømværdier, korrektionsfaktorer, kabeldata, afbrydere)
--kurver     sikrings- og afbryderkurver som JSON (smeltetid, I²t, gennemsluppen strøm)
--ekstra     tabeller, du selv har skrevet af: {"gummi": {"3": {"4": …}}, "mcb": [["S200", 0.5, 63, Icn, Icu], …]}
--kataloger  PDF-kataloger, standarder og regelsæt; teksten gøres søgbar side for side (kræver pymupdf eller pypdf)
--udelad     ord i filnavne, der ikke skal med (flere kan skrives efter hinanden)

privat/ er kun til dig: standarder, kurver og kataloger er andres arbejde og må ikke lægges på nettet.
"""
import argparse
import glob
import importlib
import json
import os
import sqlite3
import sys

HER = os.path.dirname(os.path.abspath(__file__))


def tabeller(program):
    """Læs tabellerne i ElAuto. Ældre udgaver mangler nogle af dem; de springes over, og navnene bliver skrevet ud."""
    sys.path.insert(0, program)
    T = importlib.import_module("elauto.data.tabeller")
    mangler = []

    def g(navn, ellers=None):
        if not hasattr(T, navn):
            mangler.append(navn)
        return getattr(T, navn, {} if ellers is None else ellers)

    n = lambda k: f"{float(k):g}"
    s = lambda d: {n(k): v for k, v in d.items()}
    ii, mms = g("MMS_II"), []
    for navn, omr, fak, ics in g("MMS_SERIER", []):
        for lo, hi in omr:
            mms.append([f"{navn}-{hi:g}", lo, hi, ii.get((navn, hi), fak * hi), ics(hi)])
    mcb = [[navn, 10, 125, icn, icu] for navn, icn, icu in g("S800_SERIER", [])]
    plugs = g("MCCB_PLUGS")
    r20 = {m: s(v) for m, v in g("R20_KL2").items()}
    t = {
        "iz": g("STROEMVAERDIER"), "metoder": {str(k): [r, b, list(t)] for k, (r, b, t) in g("INSTALLATIONSMETODER").items()},
        "ks17": {str(k): v for k, v in g("KS_17").items()}, "ks17_ekstra": s(g("KS_17_R1_EXTRA")),
        "ks20": {k: s(v) for k, v in g("KS_20").items()}, "ks21": {k: s(v) for k, v in g("KS_21").items()},
        "ks18": s(g("KS_18")), "ks19": s(g("KS_19A")), "afstande_d1": g("AFSTANDE_D1", []), "afstande_d2": g("AFSTANDE_D2", []),
        "ktm_rho": g("KTM_RHO", []), "ktm": g("KTM"), "r20": r20, "r20_flex": s(g("R20_KL5")),
        "x4": {"Cu": s(g("X_4LEDER_CU")), "Al": s(g("X_4LEDER_AL"))}, "x5": {"Cu": s(g("X_5LEDER_CU"))}, "gg": s(g("GG_GATES")),
        "mcb": mcb, "mccb": [[f, st, u, plugs.get(f, list(st))] for f, st, u in g("MCCB_FRAMES", [])], "mms": mms,
    }
    if mangler:
        print("Findes ikke i den udgave af ElAuto og er sprunget over:", ", ".join(mangler))
    i2t = g("MCCB_I2T")
    # en tom tabel må ikke se ud, som om den er slået op
    return {k: v for k, v in t.items() if v}, {"i2t": i2t} if i2t else {}


def sider(pdf):
    try:
        import pymupdf
        with pymupdf.open(pdf) as d:
            yield from ((i + 1, p.get_text()) for i, p in enumerate(d))
    except ImportError:
        from pypdf import PdfReader
        yield from ((i + 1, p.extract_text() or "") for i, p in enumerate(PdfReader(pdf).pages))


def katalog(mapper, udelad, fil):
    if os.path.exists(fil):
        os.remove(fil)
    c = sqlite3.connect(fil)
    c.execute("CREATE VIRTUAL TABLE sider USING fts5(fil UNINDEXED, side UNINDEXED, tekst, tokenize='unicode61 remove_diacritics 0')")
    set_, antal = set(), 0
    for m in mapper:
        for p in sorted(glob.glob(os.path.join(m, "**", "*.pdf"), recursive=True)) if os.path.isdir(m) else [m]:
            navn = os.path.basename(p)
            if navn in set_ or any(u.lower() in navn.lower() for u in udelad):
                continue
            set_.add(navn)
            try:
                r = [(navn, i, t) for i, t in sider(p) if t.strip()]
            except Exception as e:                                  # en låst eller ødelagt PDF må ikke stoppe resten
                print("  sprunget over:", navn, e)
                continue
            c.executemany("INSERT INTO sider VALUES (?,?,?)", r)
            antal += len(r)
            print(f"  {navn}: {len(r)} sider")
    c.commit()
    c.close()
    return len(set_), antal


SKABELON = {
    "_vejledning": "Skriv tal fra din egen udgave af DS/HD 60364-5-52 og kabelkataloget. Tomme felter er i orden; så spørger motoren. iz: tabel, metal, kolonnenummer og så tværsnit: strømværdi. r20 og x4: tværsnit: Ω/km. mcb: [navn, mindste In, største In, Icn, Icu]. mms: [navn, fra A, til A, Ii, Ics].",
    "iz": {t: {m: {k: {} for k in kol} for m in metal} for t, kol, metal in (
        ("B.52.4", ("4", "5", "6", "7", "8"), ("Cu", "Al")), ("B.52.5", ("4", "5", "6", "7", "8"), ("Cu", "Al")),
        ("B.52.10", ("3",), ("Cu",)), ("B.52.11", ("3",), ("Al",)), ("B.52.12", ("3",), ("Cu",)), ("B.52.13", ("3",), ("Al",)))},
    "r20": {"Cu": {}, "Al": {}}, "r20_flex": {}, "x4": {"Cu": {}, "Al": {}}, "gummi": {"3": {}, "2": {}}, "mcb": [], "mccb": [], "mms": [],
}


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("--elauto")
    a.add_argument("--skabelon", action="store_true")
    a.add_argument("--kurver")
    a.add_argument("--ekstra")
    a.add_argument("--kataloger", nargs="*", default=[])
    a.add_argument("--udelad", nargs="*", default=["løsning", "facit", "opgave"])
    a.add_argument("--ud", default=os.path.join(HER, "..", "privat"))
    o = a.parse_args()
    os.makedirs(o.ud, exist_ok=True)
    kurver = {}
    if o.skabelon:
        f = os.path.join(o.ud, "tabeller.json")
        if os.path.exists(f):
            print("tabeller.json findes allerede og er ikke ændret")
        else:
            json.dump(SKABELON, open(f, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
            print("Tom skabelon:", os.path.abspath(f))
    if o.elauto:
        t, kurver = tabeller(o.elauto)
        if o.ekstra:
            e = json.load(open(o.ekstra, encoding="utf-8"))
            t["mcb"] = e.pop("mcb", []) + t["mcb"]
            t.update(e)
        json.dump(t, open(os.path.join(o.ud, "tabeller.json"), "w", encoding="utf-8"), ensure_ascii=False)
        print("tabeller.json: strømværdier, faktorer, kabeldata og afbrydere")
    if o.kurver:
        for f in sorted(glob.glob(os.path.join(o.kurver, "*.json"))):
            kurver[os.path.splitext(os.path.basename(f))[0]] = json.load(open(f, encoding="utf-8"))
    if kurver:
        json.dump(kurver, open(os.path.join(o.ud, "kurver.json"), "w", encoding="utf-8"), ensure_ascii=False)
        print("kurver.json:", ", ".join(kurver))
    if o.kataloger:
        print("katalog.sqlite: %d filer, %d sider" % katalog(o.kataloger, o.udelad, os.path.join(o.ud, "katalog.sqlite")))


if __name__ == "__main__":
    main()

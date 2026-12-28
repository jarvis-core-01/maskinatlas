#!/usr/bin/env python3
"""Regnemotor til el-installationer. Kør:  python3 el.py <kommando> opgave.json     (eller JSON på stdin med -)

  python3 el.py                      liste over kommandoer, og om dine egne tabeller er fundet
  python3 el.py eksempel <kommando>  et eksempel på JSON, du kan rette til
  python3 el.py <kommando> fil.json  regn, med mellemregninger og kontroller
  python3 el.py opslag iz ref=C isolering=PVC mat=Cu belastede=3
  python3 el.py soeg ord ord …       søg i dine egne kataloger og regelsæt (kræver privat/)
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import data as D
import hsp as H
import regn as R

KOMMANDOER = {
    "last": (R.belastning, "læg belastninger sammen som vektorer: I_B, cos φ, P og S",
             {"Un": 400, "laster": [{"navn": "M1", "P_kW": 11, "cos": 0.85, "eta": 0.9}, {"navn": "varme", "S_kVA": 9, "sf": 0.8}]}),
    "net": (R.net, "kortslutningsstrømme i alle tavler: net, transformer, kabler",
            {"Un": 400, "net": {"Sk_maks_MVA": 250, "Sk_min_MVA": 120, "RX": 0.1},
             "dele": [{"trafo": "T1", "S_kVA": 400, "ukr": 4, "Pkr_kW": 4.6}, {"tavle": "A1"},
                      {"kabel": "W1", "S": 95, "mat": "Al", "l": 60, "pe_S": 50, "pe_mat": "Cu"}, {"tavle": "A2"}]}),
    "kabel": (R.kabel, "vælg beskyttelse, kabel og PE-leder, og kontrollér kortslutning, fejlbeskyttelse og spændingsfald",
              {"Un": 400, "IB": 52, "cos": 0.9, "mat": "Cu", "isolering": "PVC", "beskyttelse": {"type": "gG"},
               "straekninger": [{"navn": "væg", "ref": "C", "temp": 35, "ks": 0.79, "Iz_tabel": {"16": 76, "25": 96, "35": 119}}],
               "l": 40, "fra": {"Ik3_maks_kA": 8, "Ik_min_kA": 2.5, "cos": 0.7}, "du_maks": 5}),
    "tn": (R.fejl_tn, "fejlbeskyttelse i TN: I_ef,min mod I_a, og længste kabel",
           {"Ik_min_kA": 1.2, "cos": 0.8, "l": 35, "S": 2.5, "mat": "Cu", "beskyttelse": {"type": "MCB", "kar": "C", "In": 16}, "gruppe": True}),
    "tt": (R.fejl_tt, "fejlbeskyttelse i TT: R_A og RCD", {"RA": 120, "stikkontakt": True, "laek_mA": 4}),
    "it": (R.fejl_it, "fejlbeskyttelse i IT: første og anden fejl",
           {"c0_uF_km": 0.3, "l_fase": 400, "l_nul": 0, "Znet_mohm": 80, "cos": 0.8,
            "kredse": [{"navn": "W2", "l": 45, "S": 4, "mat": "Cu", "nul": False, "beskyttelse": {"type": "gG", "In": 25}}]}),
    "adiabatisk": (R.adiabatisk, "k·S mod I²t: mindste tværsnit eller længste tid", {"S": 16, "mat": "Cu", "isolering": "PVC", "I": 2400, "t": 0.4}),
    "pe": (R.udligning, "PE-ledere og potentialudligning", {"S_fase": 95, "mat": "Al", "pe_mat": "Cu", "isolering": "XLPE", "stoerste_PE": 50, "PE_a": 6, "PE_b": 10}),
    "parallel": (R.parallel, "parallelle kabler: strømfordeling og kortslutning, også baglæns",
                 {"Un": 400, "IB": 400, "grene": [{"kabel": "a", "S": 150, "mat": "Al", "l": 80}, {"kabel": "b", "S": 95, "mat": "Al", "l": 80}],
                  "fra": {"Ik_min_kA": 9, "cos": 0.4}, "kabel": {"S": 150, "mat": "Al", "l": 80, "n": 3}}),
    "udloeser": (R.udloeser_vindue, "indstilling af S- eller I-udløser", {"In_relae": 160, "I_start": 600, "Ik_min": 2900}),
    "fald": (R.spaendingsfald, "spændingsfald, også med laster undervejs", {"S": 10, "mat": "Cu", "l": 60, "I": 32, "cos": 0.9, "maks": 5}),
    "motorstart": (R.motorstart, "spænding i tavle og på motor under start",
                   {"I_start": 420, "cos_start": 0.3, "I_oevrig": 90, "Ik3_kA": 9, "cos": 0.4, "foede": {"S": 95, "mat": "Al", "l": 70}, "motorkabel": {"S": 16, "l": 25}, "maks": 4}),
    "kompensering": (R.kompensering, "fasekompensering", {"P_kW": 90, "cos1": 0.78, "cos2": 0.95}),
    "tab": (R.tab, "effekt- og energitab i et kabel", {"IB": 120, "Iz": 160, "S": 50, "mat": "Cu", "l": 80, "timer": 4000}),
    "stoedstroem": (R.stoedstroem, "stødstrøm i_p mod tavlens I_pk", {"Ik3_kA": 18, "RX": 0.35, "Ipk_kA": 40}),
    "nul": (R.nulleder, "strøm i nullederen", {"I": [40, 32, 25], "cos": [0.95, 0.9, 1], "h3_pct": 20}),
    "selektivitet": (R.selektivitet, "selektivitet mellem to beskyttelser", {"Ik3_maks_kA": 6, "F1": {"type": "gG", "In": 125}, "F2": {"type": "gG", "In": 63}}),
    "hsp": (H.anlaeg, "højspænding: net, kabel/ring, relæer, transformer, jordfejl, jording, koblingsanlæg",
            {"Un_kV": 10, "net": {"Sk_maks_MVA": 200, "Sk_min_MVA": 90, "RX": 0.2}, "t_e": 0.1,
             "kabel": {"r": 0.21, "x": 0.1, "l_km": 2.4, "l_lang_km": 5.1, "Ik1s_leder_kA": 14, "Ik1s_skaerm_kA": 5, "Iz": 270, "k": 0.9},
             "linjerelae": {"I2_foran": 2400, "t2_foran": 0.5}, "trafo": {"S_kVA": 630, "ukr": 6, "Pkr_kW": 6.5, "beskyttelse": "relae", "I2_linje": 1500},
             "jordfejl": {"c0_uF_km": 0.3, "l_km": 20}, "jording": {"t_BJ": 0.4, "t_DJ": 1.0}}),
    "hspfald": (H.hsp_fald, "spændingsfald på højspænding og U_2 efter transformeren", {"r": 0.21, "x": 0.1, "laster": [{"S_kVA": 400, "l_km": 2}, {"S_kVA": 630, "l_km": 4.5}]}),
    "trafo": (H.trafovalg, "transformervalg, årligt tab og parallel drift", {"P_kW": 420, "cos": 0.92, "belastning_maks": 0.9, "P0_kW": 0.65, "Pkr_kW": 6.5, "b": 0.6}),
    "tyngdepunkt": (H.tyngdepunkt, "placering af tavle eller transformer", {"punkter": [{"x": 5, "y": 12, "E": 300}, {"x": 30, "y": 4, "E": 180}]}),
}


def oversigt():
    print(__doc__)
    print("Egne tabeller og kataloger: " + (f"fundet i {D.PRIVAT}" if D.PRIVAT else "ikke fundet. Motoren regner med åbne formler og siger til, når du skal slå noget op."))
    for k, (_f, t, _e) in KOMMANDOER.items():
        print(f"  {k:13s} {t}")


def koer(navn, o):
    ud = R.Ud()
    res = KOMMANDOER[navn][0](o, ud)
    print("\n".join(ud.linjer))
    if D.NOTER:
        print("\nAntaget eller tilnærmet (skal med i svaret):")
        for n in D.NOTER:
            print("  - " + n)
    return res


def opslag(args):
    kv = dict(a.split("=", 1) for a in args[1:])
    t = lambda k, d=None: float(kv[k].replace(",", ".")) if k in kv else d
    if args[0] == "iz":
        r, tab = D.iz_raekke(kv["ref"], kv.get("isolering", "XLPE"), int(t("belastede", 3)), kv.get("mat", "Cu"))
        print(tab + ": " + ", ".join(f"{R.kom(s)} mm²: {R.kom(i)} A" for s, i in sorted(r.items())))
    elif args[0] == "kt":
        print(R.kom(D.kt(t("temp"), kv.get("isolering", "XLPE"), kv.get("jord") in ("1", "ja"))))
    elif args[0] == "ks":
        print(D.ks(kv["metode"], int(t("antal")), int(t("bakker", 1))))
    elif args[0] == "metode":
        print(D.metode(kv["nr"]))
    elif args[0] == "rx":
        r, x = D.rx(kv.get("mat", "Cu"), t("S"), kv.get("flex") in ("1", "ja"), int(t("ledere", 4)))
        print(f"r = {R.kom(r, 4)} Ω/km ved 20 °C, x = {R.kom(x)} Ω/km")
    elif args[0] == "k":
        print(D.k_vaerdi(kv.get("mat", "Cu"), kv.get("isolering", "XLPE")))
    elif args[0] == "sikring":
        i5, i01 = D.gg_graenser(t("In"))
        print(f"{R.kom(t('In'))} A gG: smelter med sikkerhed på højst 5 s ved {R.kom(i5)} A og højst 0,1 s ved {R.kom(i01)} A")
        if "I" in kv:
            ts = D.gg_tid(t("In"), t("I"))
            print(f"  ved {R.kom(t('I'), 4)} A: " + (f"højst {R.kom(ts)} s" if ts else "ikke sikkert inden 5 s"))
    else:
        print("opslag: iz, kt, ks, metode, rx, k eller sikring")
    for n in D.NOTER:
        print("  - " + n)


def main(a):
    if not a or a[0] in ("-h", "--help", "hjaelp"):
        return oversigt()
    if a[0] == "eksempel":
        return print(json.dumps(KOMMANDOER[a[1]][2], ensure_ascii=False, indent=1))
    if a[0] == "opslag":
        return opslag(a[1:])
    if a[0] == "soeg":
        import katalog
        return katalog.soeg(a[1:])
    if a[0] == "kurve":
        import katalog
        return katalog.kurve(a[1:])
    if a[0] not in KOMMANDOER:
        sys.exit(f"ukendt kommando {a[0]!r}. Kør uden argumenter for at se listen.")
    if len(a) < 2:
        sys.exit(f"mangler en fil. Se et eksempel med: python3 el.py eksempel {a[0]}")
    koer(a[0], json.load(sys.stdin if a[1] == "-" else open(a[1], encoding="utf-8")))


if __name__ == "__main__":
    try:
        main(sys.argv[1:])
    except D.Mangler as e:
        sys.exit(f"MANGLER ET OPSLAG: {e}")
    except (ValueError, KeyError) as e:
        sys.exit(f"FEJL I OPGAVEN: {'mangler ' if isinstance(e, KeyError) else ''}{e}")

#!/usr/bin/env python3
"""Regnemotor til el-installationer. Kør:  python3 el.py <kommando> opgave.json     (eller JSON på stdin med -)

  python3 el.py                      liste over kommandoer, og om dine egne tabeller er fundet
  python3 el.py eksempel <kommando>  et eksempel på JSON, du kan rette til
  python3 el.py felter <kommando>    alle felter, kommandoen kender
  python3 el.py <kommando> fil.json  regn, med mellemregninger og kontroller
  python3 el.py opslag               strømværdier, faktorer, metoder, k-værdier, motorværn …
  python3 el.py kurve                smeltetid, I²t, udkoblingstid, afbrydere (kræver privat/)
  python3 el.py soeg ord ord …       søg i dine egne kataloger og regelsæt (kræver privat/)
"""
import json
import os
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import data as D
import felter as F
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
    "beskyttet": (R.beskyttet, "er et givet kabel kortslutnings- og fejlbeskyttet? (uden at vælge kabel)",
                  {"S": 50, "mat": "Al", "isolering": "XLPE", "pe_S": 25, "pe_mat": "Cu", "l": 60, "beskyttelse": {"type": "gG", "In": 125, "str": "00"}, "fra": {"Ik3_maks_kA": 12, "Ik_min_kA": 4, "cos_min": 0.7}}),
    "mcb": (R.mcb, "vælg automatsikring: I_n, karakteristik, brydeevne, varme og krævet I_k,min",
            {"P_kW": 11, "cos": 0.86, "eta": 0.9, "I_inrush": 120, "Ik3_maks_kA": 7, "laegmand": False}),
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
    har = [n for n, f in (("tabeller", "tabeller.json"), ("kurver", "kurver.json"), ("søgbare kataloger og regler", "katalog.sqlite")) if D.PRIVAT and os.path.exists(os.path.join(D.PRIVAT, f))]
    print("Egne opslag: " + (f"{', '.join(har)} i {D.PRIVAT}" if har else "ingen. Motoren regner med åbne formler og siger til, når du skal slå noget op.")
          + ("" if len(har) in (0, 3) else ". Mangler: " + ", ".join(n for n in ("tabeller", "kurver", "søgbare kataloger og regler") if n not in har)))
    for k, (_f, t, _e) in KOMMANDOER.items():
        print(f"  {k:13s} {t}")


def koer(navn, o):
    F.tjek(F.FELTER[navn], o)
    ud = R.Ud()
    try:
        res = KOMMANDOER[navn][0](o, ud)
    finally:                                         # vis det, der er regnet, også når et opslag mangler
        print("\n".join(ud.linjer), flush=True)
    if D.NOTER:
        print("\nAntaget eller tilnærmet (skal med i svaret):")
        for n in D.NOTER:
            print("  - " + n)
    return res


OPSLAG = """opslag iz ref=C isolering=PVC mat=Cu [belastede=3]        strømværdier (ref kan også være metode=stige)
opslag kt temp=35 isolering=XLPE [jord=ja]                 temperaturfaktor
opslag ks metode=stige antal=3 [bakker=1] [afstand="0,25 m"]   samlet fremføring, også i jord
opslag ktm metode=jord rho=1,5                              jordens termiske modstand
opslag metode [nr=34]                                       installationsmetoder
opslag rx mat=Al S=95 [flex=ja] [ledere=5]                  r og x i Ω/km
opslag k mat=Cu isolering=XLPE [start=30]                   k til kortslutning
opslag sikring In=100 [I=900]                               gG's øvre grænser (åben formel)
opslag mms I=26 [Ik_kA=16] [I_start=160]                    motorværn, der passer
opslag trin                                                 standardrækker for tværsnit, sikringer og automater"""


def opslag(args):
    if not args or args[0] in ("hjaelp", "-h"):
        return print(OPSLAG)
    kv = dict(a.split("=", 1) for a in args[1:] if "=" in a)
    t = lambda k, d=None: float(kv[k].replace(",", ".")) if k in kv else d
    ja = lambda k: kv.get(k, "").lower() in ("1", "ja", "true")
    ref = lambda: kv["ref"] if "ref" in kv else D.metode(kv["metode"])[0]
    if args[0] == "iz":
        r, tab = D.iz_raekke(ref() if kv.get("isolering", "").upper() != "GUMMI" else "", kv.get("isolering", "XLPE"), int(t("belastede", 3)), kv.get("mat", "Cu"))
        print(tab + ": " + ", ".join(f"{R.kom(s)} mm²: {R.kom(i)} A" for s, i in sorted(r.items())))
    elif args[0] == "kt":
        print(f"k_t = {R.kom(D.kt(t('temp'), kv.get('isolering', 'XLPE'), ja('jord')))}")
    elif args[0] == "ks":
        m, n = kv["metode"], int(kv["antal"])
        f, kilde = D.ks_jord(D.metode(m)[0], n, kv.get("afstand", "berørende")) if D.metode(m)[0] in ("D1", "D2") else D.ks(m, n, int(t("bakker", 1)))
        print(f"k_s = {R.kom(f)} ({kilde})")
    elif args[0] == "ktm":
        print(f"k_tm = {R.kom(D.ktm(ref(), float(kv['rho'].replace(',', '.'))))}")
    elif args[0] == "metode":
        if "nr" in kv:
            print(D.metode(kv["nr"]))
        else:
            print("Ord, du kan bruge som metode:\n" + "\n".join(f"  {k}: nr. {v[0]}, referencemetode {v[1]}, {v[2]}" for k, v in D.OPLAEGNING.items()))
            for n, m in sorted(D._T.get("metoder", {}).items(), key=lambda q: int(q[0])):
                print(f"  {n:>4s}: {m[0]}, {m[1]}")
    elif args[0] == "rx":
        r, x = D.rx(kv.get("mat", "Cu"), float(kv["S"].replace(",", ".")), ja("flex"), int(t("ledere", 4)))
        print(f"r = {R.kom(r, 4)} Ω/km ved 20 °C, x = {R.kom(x)} Ω/km")
    elif args[0] == "k":
        print(f"k = {D.k_vaerdi(kv.get('mat', 'Cu'), kv.get('isolering', 'XLPE'), t('start'), t('slut'))} A·√s/mm²")
    elif args[0] == "sikring":
        In = float(kv["In"])
        i5, i01 = D.gg_graenser(In)
        print(f"{R.kom(In)} A gG: smelter på højst 5 s ved {R.kom(i5)} A og på højst 0,1 s ved {R.kom(i01)} A (standardens øvre grænse; fabrikantens kurve er hurtigere, se kurve sikring)")
        if "I" in kv:
            ts = D.gg_tid(In, t("I"))
            print(f"  ved {R.kom(t('I'), 4)} A: " + ("under 0,01 s; brug sikringens I²t i stedet for tiden" if ts and ts < 0.01 else f"smelter på højst {R.kom(ts)} s" if ts else "smelter ikke sikkert inden 5 s"))
            h = D.gg_holder(In, t("I"))
            print("  og holder mindst " + ("i timevis" if h == float("inf") else f"{R.kom(h)} s" if h >= 0.01 else "under 0,01 s") + " (tilnærmelse til den nedre grænse; brug den til startstrømme)")
    elif args[0] == "mms":
        r = D.mms_valg(float(kv["I"].replace(",", ".")), t("Ik_kA", 0), t("I_start", 0))
        print("\n".join(f"ABB {q['navn']}: {R.kom(q['lo'])}–{R.kom(q['hi'])} A, I_i = {R.kom(q['Ii'], 4)} A, I_cs = {R.kom(q['Ics'])} kA" for q in r) or "Ingen motorværn i tabellen passer (tabellen kræver privat/)")
    elif args[0] == "trin":
        for n, l in (("tværsnit, mm²", D.TVAERSNIT), ("gG, A", D.SIKRINGER), ("MCB, A", D.MCB), ("RCD, mA", D.RCD_MA)):
            print(f"{n}: " + ", ".join(R.kom(x, 4) for x in l))
    else:
        print(OPSLAG)
    for n in D.NOTER:
        print("  - " + n)


def main(a):
    if not a or a[0] in ("-h", "--help", "hjaelp"):
        return oversigt()
    if a[0] in ("eksempel", "felter"):
        if len(a) < 2 or a[1] not in KOMMANDOER:
            return print(f"Skriv en kommando efter {a[0]}: " + ", ".join(KOMMANDOER))
        if a[0] == "felter":
            print(f"{a[1]}: {KOMMANDOER[a[1]][1]}")
            return F.vis(F.FELTER[a[1]])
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
        sys.exit(f"\nMANGLER ET OPSLAG:\n  {e}")
    except FileNotFoundError as e:
        sys.exit(f"FINDER IKKE FILEN: {e.filename}")
    except json.JSONDecodeError as e:
        sys.exit(f"FEJL I JSON-FILEN: {e}")
    except (ValueError, KeyError) as e:
        if str(e) == "math domain error":
            sys.exit("FEJL I OPGAVEN: tallene passer ikke sammen (fx en sluttemperatur under starttemperaturen, eller et tab, der er større end u_kr tillader)")
        sys.exit(f"FEJL I OPGAVEN: {'mangler ' if isinstance(e, KeyError) else ''}{e}")
    except (TypeError, ZeroDivisionError, OverflowError, AttributeError, IndexError) as e:
        if os.environ.get("EL_DEBUG"):
            raise
        sys.exit(f"FEJL I OPGAVEN: tallene kan ikke regnes ({e}). Mangler et felt, er et tal nul, eller er en liste skrevet som ét tal? Se felterne med: el.py felter <kommando> (EL_DEBUG=1 viser, hvor det går galt)")

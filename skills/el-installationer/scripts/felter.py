"""Felterne til hver kommando. Bruges af "el.py felter <kommando>" og til at fange stavefejl, så intet bliver overset i stilhed."""
import difflib

VINKEL = {"vinkel": "vinklen i grader (impedansens, med plus)", "cos": "eller cos φ for kortslutningen", "RX": "eller forholdet R/X",
          "vinkel_min": "vinklen ved den mindste strøm, hvis den er en anden", "cos_min": "eller cos φ ved den mindste strøm", "RX_min": "eller R/X ved den mindste strøm"}
STROEMME = {"Ik3_maks_kA": "største kortslutningsstrøm i tavlen, kA", "Ik_min_kA": "mindste kortslutningsstrøm i tavlen, kA",
            "Ik1_min_kA": "det samme, når opgaven kalder den I_k1,min", "Ief_min_kA": "det samme, når den hedder I_ef,min eller I_kFPE,min",
            "Ik3_min_kA": "det samme, når den er opgivet som trefaset", **VINKEL}
LAST = {"navn": "navn", "I": "strøm i A", "S_kVA": "eller tilsyneladende effekt", "P_kW": "eller effekt (P2 med eta, P1 uden)", "cos": "cos φ", "eta": "virkningsgrad",
        "sf": "samtidighedsfaktor for denne last", "antal": "antal ens laster", "kapacitiv": "true, når strømmen er foran spændingen",
        "enfaset": "true for fase-nul", "fase": '"L1", "L2" eller "L3" (enfaset; ellers lægges den på L1)', "fordelt": "true: flere enfasede fordeles på faserne",
        "mellem": '"L1-L2" for en last mellem to faser (400 V)', "l": "afstand i m (kun ved spændingsfald)"}
BESK = {"type": '"gG", "MCB", "MCCB", "MMS" (motorværn), "RCD" eller "ingen"', "In": "mærkestrøm; udelades den, vælges den mindste, der passer",
        "fabrikat": '"ABB" eller "Siemens" (gG); uden vises begge', "str": 'sikringens størrelse, fx "00", "1", "D01"', "ts": "smeltetid, du selv har aflæst, s",
        "Ia": "udløsestrøm, du selv har aflæst, A", "mindst": "mindste mærkestrøm, du vil bruge (gG)", "kar": '"B", "C", "D" eller "K" (MCB)',
        "I_start": "startstrøm i A", "t_start": "starttid i s", "I_inrush": "indkoblingsspids i A", "I_termo": "termorelæets indstilling, når sikringen (gG) kun er kortslutningsbeskyttelse for en motor", "brydeevne_kA": "beskyttelsens brydeevne, når den ikke er i tabellerne",
        "In_relae": "relæets mærkestrøm (MCCB)", "ramme": "afbryderens størrelse i A (MCCB)", "ramme_type": 'fx "XT4" til I²t-kurven', "L": "L-indstilling, hvis den er givet",
        "L_trin": "trin på L (0,04)", "L_min": "mindste L (0,4)", "S_trin": "trin på S (0,5)", "I_kort": "indstilling af S- eller I-udløseren i A", "t2": "S-udløserens forsinkelse i s", "I3": 'momentanudløserens indstilling i A eller "OFF"',
        "Ii": "motorværnets faste kortslutningsudløsning i A", "I2t": "gennemsluppet I²t, du selv har aflæst, A²s", "tolerance": "udløserens tolerance (0,2)",
        "IdN_mA": "RCD'ens mærkeudløsestrøm", "pr_kabel": "true: hvert parallelt kabel har sin egen beskyttelse"}
PE = {"pe_S": "PE-lederens tværsnit", "pe_mat": '"Cu" eller "Al"', "pe_separat": "true, når PE ligger ved siden af kablet", "pe_x": "PE-lederens reaktans i Ω/km (0,3; ældre opgaver 0,2)",
      "pe_r": "PE-lederens r ved 20 °C, Ω/km", "pe_faelles": "true: én PE for alle parallelle kabler", "pe_k": "k for PE (176, når en Cu-PEX-leder er kold ved start)", "pe_flex": "true for flertrådet PE", "pe_n": "antal PE-ledere"}
KABEL = {"S": "tværsnit i mm²", "mat": '"Cu" eller "Al"', "l": "længde i m", "n": "antal parallelle kabler", "flex": "true for flertrådet kobber (NOIKX-FLEX, H07RN-F)",
         "r": "r ved 20 °C, Ω/km, fra opgaven eller kataloget", "x": "x i Ω/km", "ledere": "antal ledere i kablet (4 eller 5)", **PE}
STRAEK = {"navn": "navn", "metode": 'nummer fra A.52.3 eller et ord: "stige", "bakke", "væg", "loft", "rør i mur", "jord" …', "ref": 'eller referencemetoden direkte: "C", "E", "B2" …',
          "temp": "omgivelsens temperatur, °C (luft 30, jord 20)", "samlet": "antal kredse, der ligger sammen, inkl. din egen", "andre_S": "de andre kablers tværsnit, fx [10, 16]",
          "under30": "antal af dem, der er højst 30 % belastet", "bakker": "antal bakker over hinanden", "afstand": 'i jord: "berørende", "1 De", "0,125 m", "0,25 m", "0,5 m"',
          "rho": "jordens termiske modstand, K·m/W (2,5)", "jord70": "false: PEX i jord regnes for 90 °C som i ældre løsninger (ellers 70 °C)", "k_iso": "faktor for termisk isolering", "ks": "k_s, du selv har slået op",
          "kt": "k_t, du selv har slået op", "ktm": "k_tm, du selv har slået op", "Iz_tabel": 'aflæste strømværdier, fx {"16": 76, "25": 96}'}
FAELLES = {"Un": "spænding mellem faserne (400)", "c_maks": "1,1", "c_min": "0,9", "r_varm": "faktor på r ved kortslutning (1,5)"}
KRAV = {"gruppe": "true = krav 0,4 s, false = forsyningskreds, 5 s", "stikkontakt": "true: kredsen har stikkontakter", "t_krav": "krævet tid i s, hvis den er givet"}

FELTER = {
    "last": {"Un": "spænding (400)", "sf": "fælles samtidighedsfaktor", "laster": [LAST]},
    "net": {**FAELLES, "system": '"TT" eller "IT", så I_ef ikke regnes gennem PE', "net": {**STROEMME, "Sk_maks_MVA": "største kortslutningseffekt", "Sk_min_MVA": "mindste kortslutningseffekt", "kabelskab": "stikledningssikringens I_n; bruger 16 kA og 5·I_n",
                               "Z_min": "impedans i mΩ ved største strøm", "Z_maks": "impedans i mΩ ved mindste strøm", "stiv": "1 for stift net"},
            "dele": [{"trafo": "transformerens navn", "S_kVA": "mærkeeffekt", "ukr": "u_kr i % (e_k)", "Pkr_kW": "kortslutningstab", "uRr": "eller u_Rr i % (e_r)", "U2": "sekundær mærkespænding, fx 420", "impedans": "navn på en given impedans", "Z_mohm": "den givne impedans i mΩ", **VINKEL,
                      "antal": "antal i parallel", "min_en": "false: alle er inde, også ved den mindste strøm", "kabel": "kablets navn", "tavle": "tavlens navn", **KABEL}]},
    "kabel": {**FAELLES, "IB": "belastningsstrøm", "cos": "belastningens cos φ", "laster": [LAST], "enfaset": "true for enfaset kreds", "belastede": "antal belastede ledere (2 eller 3)",
              "thd3": "3. harmoniske i %", "isolering": '"XLPE", "PVC" eller "GUMMI" (H07RN-F)', "S": "tving et tværsnit", "S_min": "mindste tværsnit for aluminium (16)", "beskyttelse": BESK, "straekninger": [STRAEK],
              "fra": {**STROEMME, "kabelskab": "stikledningssikringens I_n, når kablet starter i et kabelskab"}, "Ik_min_kA": "mindste kortslutningsstrøm for enden, når kun beskyttelsen skal vælges", "Ik3_maks_kA": "største kortslutningsstrøm (kan også stå i fra)", "laegmand": "true: lægmandsbetjent tavle, I_cn", "system": '"TN-S", "TN-C", "TT" eller "IT"',
              "pe": '"ingen", hvis der ikke er PE', "l_du": "længde til spændingsfaldet, hvis den er en anden", "du_maks": "største spændingsfald i %", "du_foer_pct": "fald i % før dette kabel",
              **{k: v for k, v in KABEL.items() if k not in ("S", "ledere", "pe_flex", "pe_n")}, **KRAV},
    "beskyttet": {**FAELLES, "system": '"TT" eller "IT", når det ikke er TN', "IB": "belastning (bruges kun til at foreslå S-udløseren)", "cos": "bruges ikke", "beskyttelse": BESK, "isolering": '"XLPE", "PVC" eller "GUMMI"', "Ik_ende_kA": "mindste kortslutningsstrøm ved kablets ende, når den er givet", "fra": {**STROEMME, "kabelskab": "stikledningssikringens I_n"},
                  "Ik3_maks_kA": "største kortslutningsstrøm ved beskyttelsen", **{k: v for k, v in KABEL.items() if k not in ("ledere", "pe_flex", "pe_n")}, **KRAV},
    "mcb": {**{k: v for k, v in LAST.items() if k in ("S_kVA", "P_kW", "cos", "eta", "sf", "enfaset", "mellem")}, "Un": "spænding (400)", "IB": "belastningsstrøm", "laster": [LAST], "I_inrush": "indkoblingsspids i A",
            "I_start": "startstrøm i A", "t_start": "starttid i s (1)", "Ik3_maks_kA": "største kortslutningsstrøm", "Ik_min_kA": "mindste kortslutningsstrøm, så udløserens virkning bliver kontrolleret", "laegmand": "true: lægmandsbetjent tavle", "In": "tving en mærkestrøm", "kar": "tving en karakteristik",
            "brydeevne_kA": "brydeevne fra kataloget", "temp": "temperatur i tavlen, °C (30)", "antal_ved_siden_af": "antal automater side om side"},
    "tn": {**{k: v for k, v in STROEMME.items() if k != "Ik3_maks_kA"}, "Ik3_maks_kA": "bruges ikke til fejlbeskyttelse", "U0": "spænding til jord (230)", "c_min": "0,9", "r_varm": "1,5", "Zs_mohm": "sløjfeimpedansen, hvis den er målt",
           "beskyttelse": BESK, "isolering": "isolering", "uden_x": "true: se bort fra reaktansen", **KABEL, **KRAV},
    "tt": {"RA": "overgangsmodstand til jord, Ω", "IdN_mA": "RCD'ens mærkeudløsestrøm", "UL": "største berøringsspænding (50)", "stikkontakt": "true: højst 30 mA", "gruppe": "true/false", "laek_mA": "samlet lækstrøm"},
    "it": {"U0": "230", "Un": "400", "UL": "50", "c0_uF_km": "kapacitet til jord pr. leder", "l_fase": "samlet længde af kabler med faser, m", "l_nul": "samlet længde med nul, m", "RA": "jordelektrodens modstand",
           "Znet_mohm": "nettets impedans", **VINKEL, "r_varm": "1,5", "foede": KABEL, "kredse": [{"navn": "navn", "nul": "true, når nullen er ført frem", "beskyttelse": BESK, **KABEL, **KRAV}]},
    "adiabatisk": {"S": "tværsnit", "mat": '"Cu"/"Al"', "isolering": '"XLPE"/"PVC"', "k": "eller k direkte", "start": "ledertemperatur før fejlen", "slut": "højeste sluttemperatur", "I": "strøm i A", "t": "tid i s", "I2t": "eller I²t i A²s"},
    "pe": {"S_fase": "fasens tværsnit", "mat": "fasens metal", "pe_mat": "PE'ens metal", "isolering": "isolering", "stoerste_PE": "største PE i installationen (Cu)", "PE_a": "PE til den ene udsatte del", "PE_b": "PE til den anden udsatte del", "mekanisk": "false: uden mekanisk beskyttelse"},
    "parallel": {**FAELLES, "IB": "samlet belastning", "grene": [KABEL | {"kabel": "navn"}], "r_drift": "faktor på r ved fordelingen (1)", "fra": STROEMME, "kabel": KABEL, "n": "antal kabler", "faelles": "true: én fælles afbryder foran alle"},
    "udloeser": {"In_relae": "relæets mærkestrøm", "I_start": "startstrøm", "I_inrush": "indkoblingsspids", "IB": "belastning (bruges, hvis starten er ukendt)", "Ik_min": "mindste kortslutningsstrøm i A", "trin": "trin (0,5)", "maks": "største trin (10)", "tolerance": "0,2"},
    "fald": {"Un": "400", "enfaset": "true for enfaset", "I": "strøm", "cos": "cos φ", "laster": [LAST], "r_drift": "faktor på r (1,25)", "maks": "grænse i %", "foer_pct": "fald før kablet i %", **{k: v for k, v in KABEL.items() if not k.startswith("pe")}},
    "motorstart": {"Un": "400", "I_start": "startstrøm", "cos_start": "0,3", "I_oevrig": "øvrig last", "cos_oevrig": "0,9", "Ik3_kA": "kortslutningsstrøm i forsyningspunktet", **VINKEL, "c_maks": "1,1", "r_drift": "1,25", "foede": KABEL, "motorkabel": KABEL, "maks": "grænse i %"},
    "kompensering": {"Un": "400", "P_kW": "effekt", "S_kVA": "eller tilsyneladende effekt", "I": "eller strøm", "cos1": "før", "cos2": "efter", "batteri_kvar": "størrelsen på ét batteri; så findes antallet"},
    "tab": {"IB": "strøm", "Iz": "kablets rettede strømværdi", "S": "tværsnit", "mat": "metal", "flex": "true", "l": "m", "n": "parallelle", "r": "Ω/km", "timer": "driftstimer", "t_ref": "30", "t_maks": "90", "rk": "eller fast faktor på r"},
    "stoedstroem": {"Ik3_kA": "kortslutningsstrøm", **VINKEL, "Ipk_kA": "tavlens mærkestødstrøm", "cutoff_kA": "spidsstrøm efter begrænsning", "t": "tid i s for varmevirkningen"},
    "nul": {"I": "[L1, L2, L3] i A", "cos": "[…]", "kapacitiv": "[…]", "h3_pct": "3. harmoniske i %"},
    "selektivitet": {"Ik3_maks_kA": "ved den nederste beskyttelse", "Is_kA": 'grænse fra fabrikantens tabel, eller "T"',
                     **{f: {**BESK, "n": "parallelle sikringer", "I1": "L-indstilling i A", "I2": "S-indstilling i A", "I3": 'I-indstilling i A eller "OFF"', "Icw_kA": "den strøm, afbryderen kan holde til i t2 (I_cw)", "I2t_smelte": "smelteenergi", "I2t_total": "samlet energi", "cutoff_kA": "spidsstrøm"} for f in ("F1", "F2")}},
    "hsp": {"Un_kV": "10", "c_maks": "1,1", "c_min": "1,0", "t_e": "relæets og afbryderens egentid (0,1)", "net": {**STROEMME, "Sk_maks_MVA": "største effekt", "Sk_min_MVA": "mindste effekt"},
            "kabel": {"r": "Ω/km", "x": "Ω/km", "l_km": "vejen til stationen", "l_lang_km": "den lange vej i en ring", "r_lang": "r på den lange vej", "x_lang": "x på den lange vej", "n": "parallelle", "ring_sluttet": "true",
                      "Ik1s_leder_kA": "lederens 1 s-strøm", "Ik1s_skaerm_kA": "skærmens 1 s-strøm", "Iz": "strømværdi", "k": "korrektionsfaktor"},
            "linjerelae": {"IB": "største belastning, relæet skal kunne bære", "t1": "t>", "t1_foran": "relæet foran", "I1": "I>", "I2": "I>>", "t2": "t>>", "I1_foran": "relæet foran", "I2_foran": "relæet foran", "t2_foran": "relæet foran", "faktor": "0,75", "dt": "tid mellem relæer (0,2)"},
            "trafo": {"S_kVA": "mærkeeffekt", "ukr": "%", "Pkr_kW": "tab", "uRr": "%", "U1_kV": "10", "U2_kV": "0,4", "antal": "parallelle", "beskyttelse": '"relae" eller "sikring"', "I2_linje": "I>> på linjen", "sikring_In": "valgt sikring"},
            "jordfejl": {"c0_uF_km": "kapacitet", "l_km": "galvanisk forbundet net", "I_rest_A": "ønsket overkompensering", "I_eks_A": "eksisterende jordfejlstrøm", "I_eks_vinkel": "90", "I_L_A": "slukkespole", "I_L_vinkel": "-90", "I_E_A": "eller jordfejlstrømmen direkte", "F": "1", "UTp": "80"},
            "jording": {"t_BJ": "tid, beskyttelsesjord", "t_DJ": "tid, driftsjord", "Ik1": "A", "Ik2": "A", "start": "35", "slut": "300"},
            "koblingsanlaeg": {"t": "udkoblingstid", "t_k": "1", "Ith_kA": "mærkekorttidsstrøm", "Ip_kA": "mærkestødstrøm"}},
    "hspfald": {"Un_kV": "10", "r": "Ω/km", "x": "Ω/km", "n": "parallelle", "laster": [{"I": "A", "S_kVA": "eller kVA", "cos": "0,9", "l_km": "afstand", "navn": "navn"}], "U_kilde_kV": "spænding ved kilden",
                "trafo": {"S_kVA": "", "ukr": "", "Pkr_kW": "", "uRr": "", "U1_kV": "10", "U2_kV": "0,4", "b": "belastningsgrad", "cos": "0,9"}},
    "trafo": {"P_kW": "last", "I_A": "eller strøm", "cos": "cos φ", "U2": "400", "belastning_maks": "fx 0,9", "P0_kW": "tomgangstab", "Pkr_kW": "kortslutningstab", "b": "belastningsgrad", "timer": "8760",
              "I_total_A": "samlet strøm", "trafoer": [{"S_kVA": "", "ukr": "", "Pkr_kW": "", "uRr": ""}]},
    "tyngdepunkt": {"punkter": [{"x": "m", "y": "m", "E": "energi eller effekt", "navn": "navn"}]},
}
FRI = {"note", "titel", "tekst", "navn"}          # må altid skrives, bruges ikke


VAERDIER = {"mat": ("Cu", "Al"), "pe_mat": ("Cu", "Al"), "type": ("gG", "MCB", "MCCB", "MMS", "RCD", "ingen"), "kar": ("B", "C", "D", "K", "Z"), "fabrikat": ("ABB", "Siemens")}


def tjek(kendt, o, sti=""):
    """Stop ved et ukendt felt eller en ukendt værdi, og foreslå det, der ligner. Store og små bogstaver er ligegyldige."""
    if isinstance(kendt, list):
        for i, x in enumerate(o):
            tjek(kendt[0], x, f"{sti}[{i + 1}]")
        return
    if not isinstance(kendt, dict) or not isinstance(o, dict):
        return
    for k, v in list(o.items()):
        if k not in kendt and k not in FRI:
            t = difflib.get_close_matches(k, kendt, 1, 0.6)
            raise ValueError(f"ukendt felt {k!r}{' i ' + sti if sti else ''}." + (f" Mente du {t[0]!r}?" if t else "") + " Se listen med: el.py felter <kommando>")
        if k in VAERDIER and v is not None:
            r = next((q for q in VAERDIER[k] if q.lower() == str(v).lower()), None)
            if not r:
                raise ValueError(f"{k}{' i ' + sti if sti else ''} skal være en af {', '.join(VAERDIER[k])}, ikke {v!r}")
            o[k] = r
        if isinstance(kendt.get(k), (dict, list)) and v is not None:
            tjek(kendt[k], v, k)


def vis(kendt, ind="  "):
    for k, v in kendt.items():
        if isinstance(v, list):
            print(f"{ind}{k}: liste af")
            vis(v[0], ind + "    ")
        elif isinstance(v, dict):
            print(f"{ind}{k}:")
            vis(v, ind + "    ")
        else:
            print(f"{ind}{k}: {v}")

"""Beregningerne i el-installationer. Hver funktion tager et opslag (dict) med opgavens tal, skriver mellemregningerne i
ud, og giver resultaterne tilbage. Kun Pythons standardbibliotek. Alle impedanser er i Ω, strømme i A, spændinger i V."""
import cmath
import math

import data as D

W3 = math.sqrt(3)


# ---------------------------------------------------------------- hjælpere
def kom(x, d=3):
    """Tal med d betydende cifre og decimalkomma."""
    if x is None:
        return "–"
    if abs(x) < 1e-9:
        return "0"
    if abs(x) >= 1e6:
        return kom(x / 1e6, d) + "·10⁶"
    n = max(0, d - 1 - math.floor(math.log10(abs(x))))
    s = f"{x:.{n}f}"
    return (s.rstrip("0").rstrip(".") if "." in s else s).replace(".", ",")


def pol(z, d=4):
    return f"{kom(abs(z), d)}∠{kom(math.degrees(cmath.phase(z)), 3)}°"


def vinkel(o, post=""):
    """Impedansvinkel i radianer fra 'vinkel' (grader), 'RX' eller 'cos'. None, hvis intet er opgivet."""
    if o.get("vinkel" + post) is not None:
        if o["vinkel" + post] < 0:
            D.note("En negativ vinkel er strømmens vinkel; impedansen har den samme vinkel med plus, og sådan er der regnet.")
        return math.radians(abs(o["vinkel" + post]))
    if o.get("RX" + post) is not None:
        return math.atan2(1, o["RX" + post])
    if o.get("cos" + post) is not None:
        return math.acos(o["cos" + post])
    return None


def tal(o, *navne):
    for n in navne:
        if o.get(n) is not None:
            return o[n]
    return None


def kraev(o, *navne):
    mangler = [n for n in navne if o.get(n) is None]
    if mangler:
        raise ValueError("mangler " + ", ".join(mangler))


def kabelskab(f):
    """Netselskabets sædvanlige værdier i et kabelskab: 16 kA ved cos φ 0,3 og 5·I_n som ren modstand."""
    if not f or not f.get("kabelskab"):
        return f
    D.note("Netselskabets værdier for et kabelskab (16 kA, cos φ 0,3 og 5·I_n) er de sædvanlige danske. Står der andre i opgaven, gælder de.")
    return {"Ik3_maks_kA": 16, "cos": 0.3, "Ik1_min_kA": 5 * f["kabelskab"] / 1e3, "cos_min": 1, **{k: v for k, v in f.items() if k != "kabelskab"}}


def ik_min(f):
    """Den mindste kortslutningsstrøm i tavlen [kA], uanset hvad opgaven kalder den."""
    v = tal(f, "Ik_min_kA", "Ief_min_kA", "Ik1_min_kA", "Ik3_min_kA")
    if v is not None and tal(f, "Ik_min_kA", "Ief_min_kA", "Ik1_min_kA") is None:
        D.note("Den mindste strøm i tavlen er opgivet som trefaset. Den er brugt som netimpedans, så returvejen foran tavlen er "
               "ikke med. Er konklusionen tæt på grænsen, så regn hele vejen fra transformeren med net.")
    return v


def net_vinkel(f, ik, post=""):
    """Vinklen på nettets impedans [rad]. Er den ikke opgivet, bruges en typisk værdi for den strøm."""
    v = vinkel(f, post) if vinkel(f, post) is not None else vinkel(f)
    if v is None:
        c = D.typisk_cos(ik)
        D.note(f"cos φ for kortslutningsstrømmen på {kom(ik)} kA er ikke opgivet; der er regnet med {kom(c, 2)}, som er typisk (cos φ ≈ 1,3/√I_k).")
        v = math.acos(c)
    return v


class Ud:
    def __init__(self):
        self.linjer = []

    def __call__(self, tekst=""):
        self.linjer.append(tekst)

    def tjek(self, tekst, ok):
        self.linjer.append(f"  [{'OK' if ok else 'IKKE OK' if ok is not None else 'UAFGJORT'}] {tekst}")
        return ok


# ---------------------------------------------------------------- belastning
FASER = ("L1", "L2", "L3")


def last_stroem(b, un):
    """Kompleks strøm for én belastning: I, S eller P, med cos φ, virkningsgrad og samtidighedsfaktor."""
    c = b.get("cos", 1.0)
    u = un / W3 if b.get("enfaset") else un if b.get("mellem") else un * W3
    if b.get("I") is not None:
        i = b["I"]
    elif b.get("S_kVA") is not None:
        i = b["S_kVA"] * 1e3 / u
    elif b.get("P_kW") is not None:
        i = b["P_kW"] * 1e3 / (u * c * b.get("eta", 1.0))
    else:
        raise ValueError("en belastning skal have I, S_kVA eller P_kW")
    return cmath.rect(i * b.get("sf", 1.0) * b.get("antal", 1), -math.acos(c) if not b.get("kapacitiv") else math.acos(c))


def belastning(o, ud):
    """Strømmen i hver fase, målt fra fasens egen spænding. Den hårdest belastede fase bestemmer I_B."""
    un = o.get("Un", 400)
    f, sam = dict.fromkeys(FASER, 0j), 0j
    skaev = False
    ud("Belastningsstrøm (lagt sammen som vektorer):")
    for n, b in enumerate(o["laster"], 1):
        i = last_stroem(b, un)
        if b.get("enfaset"):
            skaev = True
            if b.get("fordelt"):                     # flere ens enfasede laster fordelt på faserne
                k = b.get("antal", 1)
                for q, fa in enumerate(FASER):
                    f[fa] += i / k * ((k + 2 - q) // 3)
                hvor = "fordelt på faserne, " + "/".join(str((k + 2 - q) // 3) for q in range(3)) + " stk."
            else:
                hvor = b.get("fase", "L1")
                f[hvor] += i
            sam += i * un / W3
        elif b.get("mellem"):                        # last mellem to faser, fx "L1-L2"
            skaev = True
            x, y = b["mellem"].split("-")
            hvor = "mellem " + b["mellem"]
            if (FASER.index(y) - FASER.index(x)) % 3 == 2:
                x, y = y, x
            f[x] += i * cmath.rect(1, math.radians(30))
            f[y] += i * cmath.rect(1, math.radians(-30))
            sam += i * un
        else:
            hvor = "trefaset"
            for fa in FASER:
                f[fa] += i
            sam += i * W3 * un
        k = b.get("antal", 1) if b.get("enfaset") and b.get("fordelt") else 0
        ud(f"  {b.get('navn', n)}: {pol(i / k * ((k + 2) // 3) if k else i)} A ({hvor}{'; tallet er den mest belastede fase' if k else ''})")
    sf = o.get("sf", 1.0)
    f, sam = {k: v * sf for k, v in f.items()}, sam * sf
    if skaev:
        ud("  Pr. fase: " + ", ".join(f"{k} {pol(v)} A" for k, v in f.items()))
        nul = sum(v * cmath.rect(1, math.radians(w)) for v, w in zip(f.values(), (0, -120, 120)))
        ud(f"  Strøm i nullen (grundtone): {kom(abs(nul))} A")
    s = max(f.values(), key=abs)
    ud(f"  I_B = {pol(s)} A{' i den hårdest belastede fase' if skaev else ''}, cos φ = {kom(math.cos(cmath.phase(s)))}" + (f" (fælles samtidighedsfaktor {kom(sf)})" if o.get("sf") else ""))
    ud(f"  P = {kom(sam.real / 1e3, 4)} kW, S = {kom(abs(sam) / 1e3, 4)} kVA i alt")
    return {"IB": s, "faser": f, "P": sam.real, "S": abs(sam)}


# ---------------------------------------------------------------- kortslutning
def net_impedans(n, un, cmaks, cmin, ud):
    """(Z_min, Z_maks) for nettet. Z_min hører til den største kortslutningsstrøm og Z_maks til den mindste."""
    if n.get("stiv"):
        ud("  Stift net: Z_Q = 0")
        return 0j, 0j
    if n.get("Z_min") is not None or n.get("Z_maks") is not None:
        a = cmath.rect(tal(n, "Z_min", "Z_maks") / 1e3, vinkel(n) or 0)
        vb = vinkel(n, "_min")
        b = cmath.rect(tal(n, "Z_maks", "Z_min") / 1e3, vb if vb is not None else vinkel(n) or 0)
        return a, b
    if n.get("kabelskab"):
        inn = n["kabelskab"]
        ik3, c = n.get("Ik3_maks_kA", 16), n.get("cos", 0.3)
        a = cmath.rect(un * cmaks / (W3 * ik3 * 1e3), math.acos(c))
        b = complex(un * cmin / (W3 * 5 * inn), 0)
        ud(f"  Kabelskab: I_k3,maks = {kom(ik3)} kA ved cos φ = {kom(c)}, og I_k1,min = 5·I_n = 5·{kom(inn)} = {kom(5 * inn)} A (regnet som ren modstand)")
        ud(f"  Z_Q,min = U_n·c_maks/(√3·I_k3,maks) = {pol(a * 1e3)} mΩ;  Z_Q,maks = U_n·c_min/(√3·5·I_n) = {pol(b * 1e3)} mΩ")
        D.note("Netselskabets værdier for et kabelskab (16 kA, cos φ 0,3 og 5·I_n) er de sædvanlige danske. Står der andre i opgaven, gælder de.")
        return a, b
    lille = ik_min(n)
    if n.get("Ik3_maks_kA") or lille:
        imax, imin = n.get("Ik3_maks_kA") or lille, lille or n["Ik3_maks_kA"]
        a = cmath.rect(un * cmaks / (W3 * imax * 1e3), net_vinkel(n, imax))
        b = cmath.rect(un * cmin / (W3 * imin * 1e3), net_vinkel(n, imin, "_min"))
        ud(f"  Z_Q,min = U_n·c_maks/(√3·I_k3,maks) = {kom(un)}·{kom(cmaks)}/(√3·{kom(imax * 1e3, 5)}) = {pol(a * 1e3)} mΩ")
        ud(f"  Z_Q,maks = U_n·c_min/(√3·I_k,min) = {kom(un)}·{kom(cmin)}/(√3·{kom(imin * 1e3, 5)}) = {pol(b * 1e3)} mΩ")
        if lille is None:
            D.note("Kun den største kortslutningsstrøm er opgivet; Z_Q,maks er regnet med den samme strøm og c_min.")
        return a, b
    if n.get("Sk_maks_MVA"):
        v = vinkel(n)
        if v is None:
            v = math.pi / 2
            D.note("Nettets vinkel er ikke opgivet; der er regnet med 90° (ren reaktans).")
        vmin = vinkel(n, "_min")
        vmin = v if vmin is None else vmin
        s1 = n["Sk_maks_MVA"] * 1e6
        if n.get("Sk_min_MVA"):
            a = cmath.rect(cmaks * un ** 2 / s1, v)
            b = cmath.rect(cmin * un ** 2 / (n["Sk_min_MVA"] * 1e6), vmin)
            ud(f"  Z_Q,min = c_maks·U_n²/S_kQ,maks = {pol(a * 1e3)} mΩ;  Z_Q,maks = c_min·U_n²/S_kQ,min = {pol(b * 1e3)} mΩ")
        else:
            a = b = cmath.rect(un ** 2 / s1, v)
            ud(f"  Kun én kortslutningseffekt: Z_Q = U_n²/S_kQ = {pol(a * 1e3)} mΩ (uden c)")
            D.note("Med kun én kortslutningseffekt er c ikke brugt på nettet. Kræver opgaven c, så opgiv både Sk_maks_MVA og Sk_min_MVA.")
        return a, b
    raise ValueError("net: opgiv Ik3_maks_kA/Ik_min_kA, Sk_maks_MVA, kabelskab, Z_min/Z_maks (mΩ) eller stiv")


def trafo_z(t, un):
    u = t.get("U2", un)
    s = t["S_kVA"] * 1e3
    z = u ** 2 * t["ukr"] / 100 / s
    r = z * t["uRr"] / t["ukr"] if t.get("uRr") is not None else t["Pkr_kW"] * 1e3 * u ** 2 / s ** 2 if t.get("Pkr_kW") else 0
    if not r:
        D.note("Transformerens kortslutningstab er ikke opgivet; Z_T er regnet som ren reaktans.")
    return complex(r, math.sqrt(max(0, z ** 2 - r ** 2)))


def kabel_z(k, rk=1.5):
    """(Z_min pr. leder, Z_maks pr. leder, Z_PE,maks): alle for det samlede kabel med n parallelle."""
    mat, S, n, l = k.get("mat", "Cu"), k["S"], k.get("n", 1), k["l"] / 1000
    led = k.get("ledere", 5 if mat == "Cu" and S <= 35 and not k.get("pe_S") else 4)
    r, x = D.rx(mat, S, k.get("flex", False), led, k.get("r"), k.get("x"))
    if k.get("pe_S") or k.get("pe_r") or k.get("pe_separat"):
        xpe = k["pe_x"] if k.get("pe_x") is not None else x if k.get("pe_separat") is False else 0.3
        rp, xp = D.rx(k.get("pe_mat", "Cu"), k.get("pe_S") or S, k.get("pe_flex", False), 4, k.get("pe_r"), xpe)
        npe = k.get("pe_n", 1 if k.get("pe_faelles") else n)
        if k.get("pe_x") is None and k.get("pe_separat") is not False:
            D.note("Separat PE-leder tæt på faserne: x_PE = 0,3 Ω/km (ældre løsninger bruger 0,2).")
    else:
        rp, xp, npe = r, x, n
    return (l * complex(r, x) / n, l * complex(rk * r, x) / n, l * complex(rk * rp, xp) / npe, (r, x, rp, xp))


def net(o, ud):
    """Net → transformer → kabler → tavler. Kortslutningsstrømme i hver tavle."""
    un = o.get("Un", 400)
    cmaks, cmin = o.get("c_maks", 1.1), o.get("c_min", 0.9)
    rk = o.get("r_varm", 1.5)
    ud(f"U_n = {kom(un)} V, c_maks = {kom(cmaks)}, c_min = {kom(cmin)}, varm leder ved kortslutning: {kom(rk)}·r₂₀")
    zmin, zmaks = net_impedans(o["net"], un, cmaks, cmin, ud)
    sloejfe = bool(o["net"].get("kabelskab") or tal(o["net"], "Ief_min_kA", "Ik1_min_kA") and not tal(o["net"], "Ik_min_kA", "Ik3_min_kA"))
    wmin = wmaks = wfpe = 0j
    res = {}
    for e in o["dele"]:
        if "trafo" in e:
            z = trafo_z(e, un)
            n = e.get("antal", 1)
            zmin += z / n
            zmaks += z / (1 if e.get("min_en", True) else n)
            ud(f"Transformer {e['trafo']}: I_rT = S/(√3·U) = {kom(e['S_kVA'] * 1e3 / (W3 * e.get('U2', un)), 4)} A, Z_T = U²·u_kr/S = {pol(z * 1e3)} mΩ" + (f"; {n} parallelle: Z_T/{n} ved største, én i drift ved mindste strøm" if n > 1 else ""))
        elif "kabel" in e:
            a, b, pe, (r, x, rp, xp) = kabel_z(e, rk)
            wmin += a
            wmaks += b
            wfpe += b + pe
            par = f"/{e['n']}" if e.get("n", 1) > 1 else ""
            ud(f"Kabel {e['kabel']}: {kom(e['S'])} mm² {e.get('mat', 'Cu')}, {kom(e['l'], 4)} m, r = {kom(r, 4)}, x = {kom(x)} Ω/km" + (f"; PE {kom(e['pe_S'])} mm² {e.get('pe_mat', 'Cu')}: r = {kom(rp, 4)}, x = {kom(xp)}" if e.get("pe_S") else ""))
            ud(f"  Z_W,min = l·(r + jx){par} = {pol(a * 1e3)} mΩ;  Z_W,maks = l·({kom(rk)}·r + jx){par} = {pol(b * 1e3)} mΩ;  Z_PE,maks = {pol(pe * 1e3)} mΩ")
        elif "Z_mohm" in e:
            z = cmath.rect(e["Z_mohm"] / 1e3, vinkel(e) or 0)
            zmin += z
            zmaks += z
            ud(f"{e.get('impedans', 'Impedans')}: {pol(z * 1e3)} mΩ")
        elif "tavle" in e:
            z3 = zmin + wmin
            if not abs(z3):
                raise ValueError(f"ingen impedans foran {e['tavle']}")
            z2, z1, ze = zmaks + wmaks, zmaks + 2 * wmaks, zmaks + wfpe
            t = dict(Ik3_maks=un * cmaks / (W3 * z3), Ik2_min=un * cmin / (2 * z2), Ik1_min=un * cmin / (W3 * z1), Ief_min=un * cmin / (W3 * ze), Zs=ze)
            t["Ik2_maks"], t["Ik1_maks"] = t["Ik3_maks"] * W3 / 2, un * cmaks / (W3 * (zmin + 2 * wmin))
            rxf = z3.real / z3.imag if z3.imag else 99
            kappa = 1.02 + 0.98 * math.exp(-3 * rxf)
            t["ip"] = kappa * math.sqrt(2) * abs(t["Ik3_maks"])
            res[e["tavle"]] = t
            f = lambda i: f"{kom(abs(i) / 1e3, 4)} kA ∠{kom(math.degrees(cmath.phase(i)), 3)}°"
            ud(f"Tavle {e['tavle']}:")
            ud(f"  I_k3,maks = U_n·c_maks/(√3·|ΣZ_min|) = {f(t['Ik3_maks'])}   (ΣZ_min = {pol(z3 * 1e3)} mΩ)")
            ud(f"  I_k2,maks = √3/2·I_k3,maks = {f(t['Ik2_maks'])}")
            if sloejfe:
                ud("  I_k2,min regnes ikke: nettets mindste strøm er opgivet for en sløjfe (fase-nul eller fase-PE)")
            else:
                ud(f"  I_k2,min = U_n·c_min/(2·|ΣZ_maks|) = {f(t['Ik2_min'])}")
            ud(f"  I_k1,min (fase-nul) = U_n·c_min/(√3·|Z_net + 2·ΣZ_W,maks|) = {f(t['Ik1_min'])}")
            if str(o.get("system", "")).upper() in ("TT", "IT"):
                ud("  I_ef (fase-PE) går gennem jorden i TT og regnes med kommandoen tt (IT: it)")
            else:
                ud(f"  I_ef,min (fase-PE) = U_n·c_min/(√3·|Z_net + ΣZ_W + ΣZ_PE|) = {f(t['Ief_min'])}   (Z_s = {pol(ze * 1e3)} mΩ)")
            ud(f"  I_k1,maks (fase-nul, kolde ledere) = {f(t['Ik1_maks'])}")
            m = ([] if str(o.get("system", "")).upper() in ("TT", "IT") else [("I_ef,min, fase-PE", t["Ief_min"])]) + [("I_k1,min, fase-nul", t["Ik1_min"])] + ([] if sloejfe else [("I_k2,min, tofaset", t["Ik2_min"])])
            n, i = min(m, key=lambda q: round(abs(q[1])))
            t["Ik_mindst"] = i
            ud(f"  Mindste kortslutningsstrøm her: {f(i)} ({n})")
            ud(f"  Stødstrøm i_p = κ·√2·I_k3,maks = {kom(kappa)}·√2·{kom(abs(t['Ik3_maks']) / 1e3)} = {kom(t['ip'] / 1e3)} kA (R/X = {kom(rxf)})")
        else:
            raise ValueError(f"ukendt del: {e}")
    return res


# ---------------------------------------------------------------- udløsestrøm for beskyttelsen
def udloesestroem(b, t_krav):
    """(I_a, forklaring): den strøm, der med sikkerhed kobler ud inden for t_krav sekunder."""
    ty = b["type"]
    if b.get("Ia"):
        return b["Ia"], f"aflæst eller opgivet strøm for {kom(t_krav)} s"
    if ty == "gG":
        k = []
        if D.kurver():
            import katalog
            k = katalog.stroemme(b["In"], t_krav, b)
        try:
            i = D.gg_stroem(b["In"], t_krav)
        except D.Mangler:
            if not k:
                raise
            i = None
        if k and (i is None or b.get("fabrikat")):
            n, x = max(k, key=lambda q: q[1])
            return x, f"{n} smelter på {kom(t_krav)} s efter kurven"
        return i, f"{kom(b['In'])} A gG smelter med sikkerhed på højst {kom(t_krav)} s (standardens øvre grænse{'; efter kurven ' + ', '.join(f'{kom(x)} A for {n}' for n, x in k) if k else ''})"
    if ty == "MCB":
        f = D.MCB_KAR[b.get("kar", "C")][1]
        return f * b["In"], f"øvre grænse for {b.get('kar', 'C')}-karakteristik: {f}·I_n, så den udkobler med det samme"
    if ty in ("MCCB", "MMS"):
        i = tal(b, "I_kort", "Ii")
        if i is None and ty == "MMS" and b.get("In"):
            i = next((q["Ii"] for q in D.mms_valg(b["In"], 0)), None)
        if i is None:
            raise ValueError(f"{ty}: opgiv I_kort, kortslutningsudløserens indstilling i A")
        tol = b.get("tolerance", 0.2)
        return (1 + tol) * i, f"kortslutningsudløseren {kom(i, 4)} A + {kom(100 * tol)} % tolerance"
    if ty == "RCD":
        return 5 * b["IdN_mA"] / 1000, "5·I_ΔN giver udkobling inden for tiderne i tabel 41.1"
    raise ValueError(f"ukendt beskyttelse {ty!r}: gG, MCB, MCCB, MMS eller RCD")


# ---------------------------------------------------------------- valg af beskyttelse
def _brydeevne(ud, navn, ev, ik, hvilken):
    if ik:
        if ev is None:
            ud.tjek(f"brydeevne: {navn} skal have {hvilken} ≥ I_k3,maks = {kom(ik)} kA. Slå den op, og skriv den i \"brydeevne_kA\"", None)
        else:
            ud.tjek(f"brydeevne: {navn} {hvilken} = {kom(ev)} kA ≥ I_k3,maks = {kom(ik)} kA", ev >= ik - 1e-9)


def mcb(o, ud):
    """Valg af automatsikring: mærkestrøm, karakteristik, brydeevne, varme og den I_k,min, der skal til."""
    un, lm = o.get("Un", 400), o.get("laegmand", False)
    if o.get("laster"):
        ib = abs(belastning(o, ud)["IB"])
    elif o.get("In") and not any(o.get(q) for q in ("IB", "S_kVA", "P_kW")):
        ib = 0
        ud("Belastningen er ikke opgivet; kun automatsikringen selv er kontrolleret")
    else:
        ib = o["IB"] if o.get("IB") is not None else abs(last_stroem(dict(o, sf=o.get("sf", 1)), un))
        ud(f"I_B = {kom(ib, 4)} A")
    inr, st, t_st, ik = o.get("I_inrush"), o.get("I_start"), o.get("t_start", 1), o.get("Ik3_maks_kA")
    # varme: strømmen falder ca. 3 % pr. 10 °C over 30 °C, og flere afbrydere side om side varmer hinanden
    temp, antal = o.get("temp", 30), o.get("antal_ved_siden_af", 1)
    fak = (1 - 0.003 * (temp - 30)) * max(0.75, 1 - 0.04 * (antal - 1))
    if fak != 1:
        ud(f"Varme: {kom(temp)} °C giver {kom(1 - 0.003 * (temp - 30))}, og {antal} side om side giver {kom(max(0.75, 1 - 0.04 * (antal - 1)))} → afbryderen må bære {kom(fak)}·I_n")
        D.note("Faktorerne for temperatur (3 % pr. 10 °C fra 30 °C) og for afbrydere side om side (4 % pr. nabo, mindst 0,75) er tilnærmelser for B- og C-automater. Fabrikantens tabel går forud.")
    In = o.get("In") or next((x for x in D.MCB if x * fak >= ib - 1e-9), None)
    if In is None:
        raise ValueError(f"ingen automatsikring er stor nok til {kom(ib)} A; vælg en kredsbryder")
    r = dict(In=In, In_varm=In * fak, muligheder={})
    ud(f"I_n ≥ I_B → {kom(In)} A" + (f", som må bære {kom(In * fak)} A her" if fak != 1 else ""))
    ud.tjek(f"I_B = {kom(ib, 4)} A ≤ {kom(In * fak, 4)} A", ib <= In * fak + 1e-9)
    for kar in ([o["kar"]] if o.get("kar") else ["B", "C", "D"]):
        lav, hoej = D.MCB_KAR[kar]
        i = next((x for x in D.MCB if x >= In and lav * x >= (inr or 0) - 1e-9 and 2.55 * x >= (0 if not st or D.kurver() else st)), None)
        if st and D.kurver() and i:                  # starten må ikke nå den korteste udkoblingstid
            import katalog
            i = next((x for x in D.MCB if x >= i and katalog.mcb_tid(kar, st / x)[0] > t_st), None) if kar in "BCD" else i
        if not i:
            continue
        r["muligheder"][kar] = dict(In=i, Ik_min=hoej * i)
        ud(f"  {kar}{kom(i)}: udløser magnetisk mellem {lav}·I_n = {kom(lav * i)} A og {hoej}·I_n = {kom(hoej * i, 4)} A."
           + (f" Holder til indkoblingen på {kom(inr)} A." if inr else "") + (f" Holder til {kom(st)} A i {kom(t_st)} s." if st else "")
           + f" Kræver I_k,min ≥ {kom(hoej * i, 4)} A for at koble ud med det samme.")
    if inr:
        ud("  (indkoblingsstrømmen skal ligge under den nedre udløsegrænse)")
    if o.get("Ik_min_kA"):
        for kar, m in r["muligheder"].items():
            m["effektiv"] = ud.tjek(f"kortslutningsudløseren på {kar}{kom(m['In'])} er effektiv: I_k,min = {kom(o['Ik_min_kA'] * 1e3, 4)} A ≥ {kom(m['Ik_min'], 4)} A", o["Ik_min_kA"] * 1e3 >= m["Ik_min"])
    if not r["muligheder"]:
        ud.tjek("der findes en karakteristik, som holder til starten; vælg en kredsbryder eller et motorværn", False)
    else:
        v = o.get("kar") or ("B" if r["muligheder"].get("B", {}).get("In") == In else min(r["muligheder"], key=lambda q: (r["muligheder"][q]["In"], q)))
        r["valg"], r["In_valg"] = v, r["muligheder"][v]["In"]
        ud(f"Mindste mulighed: {v}{kom(r['In_valg'])}. C er det almindelige valg i industri og til laster med indkoblingsstød. En B kræver kun halvt så stor I_k,min.")
        k = D.mcb_valg(r["In_valg"], ik or 0, lm)
        _brydeevne(ud, f"ABB {k[0]}" if k else "automatsikringen", o.get("brydeevne_kA") or (k and (k[1] if lm else k[2])), ik,
                   "I_cn (lægmandsbetjent, EN 60898)" if lm else "I_cu (industri, EN 60947-2)")
        r["serie"] = k and k[0]
    ud(f"Kablet efter den skal have I_z ≥ I_n = {kom(r.get('In_valg', In))} A")
    return r


# ---------------------------------------------------------------- kabel med beskyttelse
def _trin(raekke, mindst, navn):
    x = next((x for x in raekke if x >= mindst - 1e-9), None)
    if x is None:
        raise ValueError(f"ingen {navn} er stor nok til {kom(mindst, 4)} A; brug en kredsbryder eller flere parallelle kredse")
    return x


def kabel(o, ud):
    un = o.get("Un", 400)
    o = dict(o, fra=kabelskab(o.get("fra")))
    mat, iso = o.get("mat", "Cu"), D.iso(o.get("isolering", "XLPE"))
    bes = dict(o.get("beskyttelse", {"type": "gG"}))
    ty = bes["type"]
    bel = o.get("belastede", 2 if o.get("enfaset") else 3)
    res = {}
    if o.get("laster"):
        i = belastning(o, ud)["IB"]
    else:
        kraev(o, "IB")
        i = cmath.rect(o["IB"], -math.acos(o.get("cos", 1.0)))
    ib = abs(i)
    # harmoniske
    kh, ib_d, grund = 1.0, ib, "fase"
    if o.get("thd3"):
        kh, grund = D.harmonisk(o["thd3"])
        i_n = 3 * o["thd3"] / 100 * ib
        ud(f"3. harmoniske {kom(o['thd3'])} %: nullederstrøm I_N = 3·{kom(o['thd3'] / 100)}·{kom(ib)} = {kom(i_n)} A, k_h = {kom(kh)} (E.52.1), vælg efter {'nullederstrømmen' if grund == 'nul' else 'fasestrømmen'}")
        ib_d = max(ib, i_n) if grund == "nul" else ib
        if grund == "nul":
            ud("  Beskyttelsen skal kunne måle strømmen i nullen: vælg en 4-polet med overstrømsbeskyttet nul")
    ik3 = o.get("Ik3_maks_kA") or (o.get("fra") or {}).get("Ik3_maks_kA")
    o = dict(o, Ik3_maks_kA=ik3 or 0)
    # beskyttelse
    start, inr = bes.get("I_start"), bes.get("I_inrush")
    if ty == "gG":
        In = bes.get("In") or _trin(D.SIKRINGER, max(ib_d, bes.get("mindst", 0)), "gG-sikring")
        ud(f"Sikring: I_B = {kom(ib_d, 4)} A ≤ I_n → {kom(In)} A gG. gG opfylder betingelse 2 (I_2 ≤ 1,45·I_z).")
        if start:                                    # sikringen må ikke smelte, mens motoren starter
            t = bes.get("t_start", 5)

            def holder(x):
                if D.kurver():
                    import katalog
                    k = katalog.tider(x, start, bes)
                    if k:
                        return min(y for _n, y in k), ", ".join(f"{n}: {kom(y)} s" for n, y in k)
                y = D.gg_holder(x, start)
                return y, f"holder mindst {'i timevis' if y == math.inf else kom(y) + ' s'} efter en tilnærmelse til standardens nedre grænse; tjek kurven"
            h, txt = holder(In)
            if h <= t and not bes.get("In"):
                gl, In = In, next((x for x in D.SIKRINGER if x > In and holder(x)[0] > t), In)
                h, txt = holder(In)
                ud(f"  {kom(gl)} A ville smelte under starten ({kom(start, 4)} A i {kom(t)} s) → {kom(In)} A")
            ud.tjek(f"starten: {kom(start, 4)} A i {kom(t)} s smelter ikke {kom(In)} A ({txt})", h > t)
        i_dim = In
        if bes.get("I_termo"):
            i_dim = bes["I_termo"]
            ud(f"  Et termorelæ indstillet på {kom(i_dim)} A giver overbelastningsbeskyttelsen, så kablet følger det. Sikringen skal kun klare kortslutning og fejlbeskyttelse (tjek kontaktorens største forsikring i kataloget)")
            ud.tjek(f"termorelæ {kom(i_dim)} A ≥ I_B = {kom(ib_d)} A", i_dim >= ib_d - 1e-9)
        if not str(bes.get("str", "")).upper().startswith("D"):
            ud(f"  Størrelse: NH{bes.get('str') or D.nh_stoerrelse(In)} i en sikringslastadskiller til den størrelse med I_e (AC-23) ≥ {kom(In)} A" + (" (kurve os)" if D.kurver() else ""))
        d0 = str(bes.get("str", "")).upper().startswith("D")
        _brydeevne(ud, "D0-sikring" if d0 else "NH-sikring", bes.get("brydeevne_kA", 50 if d0 else 120), ik3, "typisk brydeevne")
    elif ty == "MCB":
        kar = bes.get("kar", "C")
        lav, hoej = D.MCB_KAR[kar]
        krav = max(ib_d, (inr or 0) / lav, (start or 0) / 3)
        In = bes.get("In") or _trin(D.MCB, krav, "automatsikring")
        i_dim = In
        ud(f"MCB: I_n ≥ I_B = {kom(ib_d, 4)} A" + (f", I_inrush/{lav} = {kom(inr / lav)} A" if inr else "") + (f", I_start/3 = {kom(start / 3)} A" if start else "") + f" → {kar}{kom(In)}")
        v = D.mcb_valg(In, ik3, o.get("laegmand", False)) if ik3 else None
        _brydeevne(ud, f"ABB {v[0]}" if v else "automatsikringen", bes.get("brydeevne_kA") or (v and (v[1] if o.get("laegmand") else v[2])), ik3,
                   "I_cn (lægmandsbetjent, EN 60898)" if o.get("laegmand") else "I_cu (industri, EN 60947-2)")
        if inr and In * lav < inr - 1e-9:
            ud.tjek(f"indkoblingsstrøm {kom(inr)} A under nedre udløsegrænse {lav}·I_n = {kom(lav * In)} A", False)
    elif ty == "MCCB":
        In = tal(bes, "In_relae", "In")
        v = None
        if not In:
            v = D.mccb_valg(ib_d, ik3 or 0, bes.get("ramme"))
            if not v:
                raise D.Mangler(f'kredsbryder til {kom(ib_d)} A og {kom(ik3 or 0)} kA: vælg ramme og relæ i kataloget, og skriv "In_relae" og "brydeevne_kA"'
                                + ('. Tabellen slutter ved 1600 A; derover bruges en åben effektafbryder (fx ABB Emax 2)' if ib_d > 1600 else ''))
            In, res["afbryder"] = v[2], v
            ud(f"Kredsbryder: ABB Tmax {v[0]}{v[3]} {kom(v[1])} med relæ I_n = {kom(In)} A" + (f". Et mindre relæ i samme ramme passer også, fx {kom(v[5])} A (skriv \"In_relae\")" if v[5] else ""))
        _brydeevne(ud, f"{v[0]}{v[3]}" if v else "kredsbryderen", bes.get("brydeevne_kA") or (v and v[4]), ik3, "I_cu")
        trin = bes.get("L_trin", 0.04)
        L = bes.get("L") or max(bes.get("L_min", 0.4), math.ceil(ib_d / In / trin - 1e-9) * trin)
        L = round(L, 3)
        i_dim = L * In
        res["L"] = L
        ud(f"L-udløser: L ≥ I_B/I_n,relæ = {kom(ib_d, 4)}/{kom(In)} = {kom(ib_d / In)} → L = {kom(L)}, I_1 = L·I_n = {kom(i_dim, 4)} A (rundet op i trin på {kom(trin)})")
    elif ty == "MMS":
        alle = D.mms_valg(ib, ik3 or 0, start) if not bes.get("Ii") else []
        if alle:
            v = alle[0]
            bes.update(Ii=v["Ii"])
            ud(f"Motorværn: ABB {v['navn']} ({kom(v['lo'])}–{kom(v['hi'])} A), I_i = {kom(v['Ii'], 4)} A" + (f". Kan også være {', '.join(q['navn'] for q in alle[1:5])}" if alle[1:] else ""))
            _brydeevne(ud, v["navn"], v["Ics"], ik3, "I_cs")
        elif not bes.get("Ii"):
            ud.tjek("motorværn: ingen i tabellen dækker strømmen, brydeevnen og starten. Slå op i kataloget, og skriv \"Ii\"", None)
        else:
            _brydeevne(ud, "motorværnet", bes.get("brydeevne_kA"), ik3, "I_cs")
        if start and bes.get("Ii"):
            ud.tjek(f"starten: I_start = {kom(start, 4)} A ≤ 0,8·I_i = {kom(.8 * bes['Ii'], 4)} A", start <= .8 * bes["Ii"] + 1e-9)
        In, i_dim = ib, ib
        ud(f"Motorværnet indstilles på fuldlaststrømmen: I_1 = {kom(ib, 4)} A. Kablet følger indstillingen.")
    elif ty == "ingen":
        In = i_dim = bes.get("In", ib_d)
        ud(f"Ingen overbelastningsbeskyttelse her; kablet dimensioneres efter {kom(i_dim, 4)} A")
    else:
        raise ValueError(f"ukendt beskyttelse {ty!r}")
    res.update(IB=i, In=In, I_dim=i_dim)
    # strækninger
    n = o.get("n", 1)
    S_v = o.get("S")
    valg, mangler = [], []
    for q, s in enumerate(o.get("straekninger", []), 1):
        try:
            valg.append(_straekning(o, ud, s, q, i_dim, iso, mat, bel, kh, n, bes, S_v))
        except D.Mangler as e:                       # regn de andre strækninger færdig, så alle opslag kommer med på én gang
            mangler.append(f"{s.get('navn', f'strækning {q}')}: {e}")
    if mangler:
        raise D.Mangler("\n  ".join(mangler))
    S = S_v or (max(v[0] for v in valg) if valg else None)
    if S is None:                                    # kun beskyttelsen skal vælges
        im = o.get("Ik_min_kA") or ik_min(o.get("fra") or {})
        if ty == "MCCB" and im:
            udloeser_vindue(dict(In_relae=In, I_start=start, I_inrush=inr, IB=ib, Ik_min=im * 1e3, trin=bes.get("S_trin", 0.5)), ud, res)
        ud(f"Kun beskyttelsen er valgt. Kablet efter den skal have I_z ≥ {kom(i_dim, 4)} A; skriv \"straekninger\", så bliver det også valgt.")
        return res
    S = float(S)
    if len(valg) > 1:
        ud(f"Største tværsnit bestemmer: {kom(S)} mm²")
    res["S"] = S
    # PE-leder
    pe_S, pe_mat = o.get("pe_S"), o.get("pe_mat", mat)
    sep = o.get("pe_separat")
    uden = o.get("pe") == "ingen" or str(o.get("system", "")).upper() in ("TN-C", "TT", "IT") and pe_S is None
    if uden:
        if str(o.get("system", "")).upper() == "TN-C":
            ud("TN-C: PEN-lederen er fuldt tværsnit (mindst 10 mm² Cu eller 16 mm² Al); der er ingen særskilt PE")
        pe_S = None
    else:
        krav = D.pe_tabel(S * (n if o.get("pe_faelles") else 1))
        if pe_mat != mat:
            k1, k2, k0 = D.k_vaerdi(mat, iso), D.k_vaerdi(pe_mat, iso), D.k_vaerdi(pe_mat, iso, 30)
            ud(f"PE-leder: tabel 54.2 giver {kom(krav)} mm² {mat}; i {pe_mat}: k1/k2·S = {k1}/{k2}·{kom(krav)} = {kom(k1 / k2 * krav)} mm² (ligger den for sig selv og er kold ved start: {k1}/{k0} → {kom(k1 / k0 * krav)} mm²)")
            krav *= k1 / k2
        else:
            ud(f"PE-leder: mindst {kom(krav)} mm² {mat} (tabel 54.2)")
        if pe_S is None and sep is None:             # små kobberkabler har PE i kablet; ellers ligger den ved siden af
            sep = mat == "Al" or S > 35
            pe_S = D.rund_op(krav) if sep else S
            ud(f"  → {kom(pe_S)} mm² {pe_mat}" + (", lagt tæt på faserne (regnet med det tværsnit)" if sep else ": PE er en leder i kablet med fasens tværsnit"))
        elif pe_S is None:
            pe_S = D.rund_op(krav) if sep else S
            ud(f"  → {kom(pe_S)} mm² {pe_mat}")
        else:
            ud.tjek(f"valgt PE {kom(pe_S)} mm² {pe_mat} ≥ {kom(krav)} mm²", pe_S >= krav - 0.05 or (pe_mat != mat and pe_S >= krav * k2 / k0 - 0.05))
    res["pe_S"] = pe_S
    # kortslutning ved kabelenden
    l = o.get("l")
    k = dict(kabel="W", S=S, mat=mat, l=l, n=n, flex=o.get("flex", False), r=o.get("r"), x=o.get("x"), pe_mat=pe_mat, pe_r=o.get("pe_r"), pe_faelles=o.get("pe_faelles"))
    if pe_S and sep:
        k.update(pe_S=pe_S, pe_x=o.get("pe_x"))
    elif pe_S and (pe_S != S or pe_mat != mat):      # reduceret PE i samme kabel
        k.update(pe_S=pe_S, pe_x=o.get("pe_x", o.get("x") or D.rx(mat, S)[1]))
    if l is None and o.get("fra"):
        ud('Kortslutning og fejlbeskyttelse er ikke regnet, for længden mangler ("l"). Kommandoen tn finder det længste kabel')
    if l is not None and o.get("fra"):
        _ks_kontrol(o, ud, res, k, bes, un, iso)
        if ty in ("MCB", "MMS", "gG") and res.get("fejl_ok") is False and l:
            _udveje(o, ud, res, k, bes, un, iso)
    elif l:
        ud('Kortslutning og fejlbeskyttelse er ikke regnet: skriv "fra" med I_k3,maks og I_k,min i tavlen')
    if o.get("l_du") or (l and o.get("du_maks")):
        res["du"] = spaendingsfald(dict(Un=un, enfaset=o.get("enfaset", False), I=ib, cos=math.cos(cmath.phase(i)), l=o.get("l_du") or l, S=S, mat=mat,
                                        flex=o.get("flex", False), n=n, r=o.get("r"), x=o.get("x"), maks=o.get("du_maks"), foer_pct=o.get("du_foer_pct")), ud)
    return res


def _straekning(o, ud, s, q, i_dim, iso, mat, bel, kh, n, bes, S_v):
    """(tværsnit, I_z i tabellen, samlet faktor) for én strækning på kablets vej."""
    ref = s.get("ref") or D.metode(s["metode"])[0]
    jord = ref in ("D1", "D2")
    temp = s.get("temp", 20 if jord else 30)
    antal = s.get("samlet", 1) + n - 1 - s.get("under30", 0)
    navn = s.get("navn", q)
    try:
        k_m = s.get("ktm") or (D.ktm(ref, s.get("rho", 2.5)) if jord else 1.0)
        if s.get("ks") is not None:
            k_s, kilde = s["ks"], "opgivet"
        elif jord:
            k_s, kilde = D.ks_jord(ref, antal, s.get("afstand", "berørende"))
        elif antal <= 1 and "metode" not in s:
            k_s, kilde = 1.0, "én kreds"
        elif "metode" not in s:
            raise D.Mangler('samlet fremføring: skriv "metode" (nummer fra A.52.3 eller et ord som "stige") eller "ks" på strækningen')
        else:
            k_s, kilde = D.ks(s["metode"], antal, s.get("bakker", 1))
    except D.Mangler:
        ud(f"Strækning {navn}: referencemetode {ref}, k_t({kom(temp)} °C) = {kom(s.get('kt') or D.kt(temp, iso, jord))}. Resten mangler, se nederst.")
        raise
    k_i = s.get("k_iso", 1.0)

    def krav(iso_t):
        k_t = s.get("kt") or D.kt(temp, iso_t, jord)
        fak = k_t * k_s * k_m * k_i * kh
        return k_t, fak, i_dim * (n if bes.get("pr_kabel") else 1) / (fak * n)

    koel = jord and iso == "XLPE"
    iso_t = "PVC" if koel and s.get("jord70", True) else iso
    k_t, fak, iz_min = krav(iso_t)
    try:
        raek, tab = D.iz_raekke(ref, iso_t, bel, mat, s.get("Iz_tabel"))
    except D.Mangler:
        raek, tab = None, "strømværdien mangler"
    ud(f"Strækning {navn}: referencemetode {ref}, {tab}")
    ud(f"  k_t({kom(temp)} °C) = {kom(k_t)}, k_s = {kom(k_s)} ({kilde})" + (f", k_tm = {kom(k_m)}" if jord else "") + (f", k_iso = {kom(k_i)}" if k_i != 1 else "") + (f", k_h = {kom(kh)}" if kh != 1 else "") + (f", {n} parallelle" if n > 1 else ""))
    ud(f"  I_z,min = {kom(i_dim, 4)}/({'·'.join(kom(x) for x in (k_t, k_s, k_m, k_i, kh) if x != 1) or '1'}{f'·{n}' if n > 1 and not bes.get('pr_kabel') else ''}) = {kom(iz_min, 4)} A pr. kabel")
    if raek is None:
        try:
            D.iz_raekke(ref, iso_t, bel, mat)
        except D.Mangler as e:
            raise D.Mangler(f"I_z ≥ {kom(iz_min, 4)} A. {e}")
    mindst = 1.5 if mat == "Cu" else o.get("S_min", 16)
    vaelg = lambda rk, iz: next(((a, b) for a, b in sorted(rk.items()) if a >= mindst and b >= iz - 1e-9), None)
    if S_v and s.get("andre_S") and antal > 1 and not jord:
        nr = [D.TVAERSNIT.index(x) for x in (*s["andre_S"], float(S_v))]
        if max(nr) - min(nr) > 2 and 1 / math.sqrt(antal) < k_s:
            k_s = 1 / math.sqrt(antal)
            k_t, fak, iz_min = krav(iso_t)
            ud(f"  Gruppen spænder over mere end tre nabotværsnit, så der regnes med F = 1/√{antal} = {kom(k_s)} (B.52.5.1): I_z,min = {kom(iz_min, 4)} A pr. kabel")
    if S_v:
        iz = raek.get(float(S_v))
        if iz is None:
            raise D.Mangler(f"I_z for {kom(S_v)} mm² i {tab}")
        ud.tjek(f"valgt {kom(S_v)} mm²: I_z = {kom(iz)}·{kom(fak)} = {kom(iz * fak, 4)} A pr. kabel mod krav {kom(i_dim * (1 if bes.get('pr_kabel') else 1 / n), 4)} A", iz >= iz_min - 1e-9)
        v = (S_v, iz)
    else:
        v = vaelg(raek, iz_min)
        if v and s.get("andre_S") and antal > 1 and not jord:
            t = D.TVAERSNIT                          # faktorerne gælder for kabler inden for tre nabotværsnit (B.52.5.1)
            nr = [t.index(x) for x in (*s["andre_S"], v[0])]
            f = 1 / math.sqrt(antal)
            if max(nr) - min(nr) > 2 and f < k_s:
                ud(f"  Kablerne i gruppen spænder over mere end tre nabotværsnit ({kom(t[min(nr)])}-{kom(t[max(nr)])} mm²). Så gælder k_s ikke, og der regnes med F = 1/√n = 1/√{antal} = {kom(f)} (B.52.5.1)")
                k_s = f
                k_t, fak, iz_min = krav(iso_t)
                ud(f"  I_z,min = {kom(iz_min, 4)} A pr. kabel")
                D.note("1/√n er den sikre værdi og giver store kabler. Ofte er det bedre at lægge det tynde kabel for sig selv med mere end 2 kabeldiametre til de andre; så tæller det ikke med i gruppen.")
                v = vaelg(raek, iz_min)
        if not v:
            raise ValueError(f"intet tværsnit i {tab} klarer {kom(iz_min)} A; prøv n = {n + 1} parallelle kabler")
        ud(f"  → {kom(v[0])} mm² {mat} med I_z = {kom(v[1])} A, i alt {kom(v[1] * fak * n, 4)} A her")
        under = [a for a, b in raek.items() if a < v[0] and a >= mindst and b >= 0.98 * iz_min]
        if under:
            ud(f"    ({kom(max(under))} mm² er mindre end 2 % for lidt: {kom(raek[max(under)])} A)")
    if koel and not s.get("Iz_tabel"):
        k7, f7, i7 = krav("PVC" if iso_t == "XLPE" else "XLPE")
        r7 = D.iz_raekke(ref, "PVC" if iso_t == "XLPE" else "XLPE", bel, mat)[0]
        if S_v:
            ud(f"    Med tabellen for {'70' if iso_t == 'XLPE' else '90'} °C: {kom(r7.get(float(S_v)))}·{kom(f7)}{f'·{n}' if n > 1 else ''} = {kom((r7.get(float(S_v)) or 0) * f7 * n, 4)} A i alt")
        else:
            v7 = vaelg(r7, i7)
            ud(f"    Med tabellen for {'70' if iso_t == 'XLPE' else '90'} °C: {kom(v7[0]) + ' mm²' if v7 else 'intet tværsnit er stort nok'}")
        if iso_t == "XLPE":
            ud("    Nyere løsninger regner PEX i jord for 70 °C, så jorden ikke tørrer ud (note 2 til B.52.6.1 d).")
        else:
            ud("    PEX i jord er her regnet for 70 °C, så jorden ikke tørrer ud (note 2 til B.52.6.1 d). Ældre løsninger bruger 90 °C-tabellen; vælg den med \"jord70\": false.")
    return v[0], v[1], fak


def beskyttet(o, ud):
    """Er et givet kabel med en given beskyttelse kortslutnings- og fejlbeskyttet? Uden dimensionering."""
    un, iso, mat = o.get("Un", 400), D.iso(o.get("isolering", "XLPE")), o.get("mat", "Cu")
    bes = dict(o["beskyttelse"])
    res = dict(In=tal(bes, "In", "In_relae"), IB=o.get("IB", 0))
    if res["In"] is None and bes["type"] in ("gG", "MCB", "MCCB"):
        raise ValueError('"beskyttelse" mangler mærkestrømmen ("In", for en kredsbryder "In_relae")')
    fra, l = kabelskab(o.get("fra")), o.get("l", 0)
    if o.get("Ik_ende_kA"):
        fra, l = dict(fra or {}, Ik_min_kA=o["Ik_ende_kA"], cos_min=1), 0
        fra.setdefault("Ik3_maks_kA", o.get("Ik3_maks_kA"))
    if not fra:
        raise ValueError('opgiv "Ik_ende_kA" (den mindste strøm ved kablets ende) eller "fra" med strømmene i tavlen og "l"')
    k = dict(kabel="W", S=o["S"], mat=mat, l=l, n=o.get("n", 1), flex=o.get("flex", False), r=o.get("r"), x=o.get("x"), pe_mat=o.get("pe_mat", mat), pe_r=o.get("pe_r"))
    if o.get("pe_S"):
        k.update(pe_S=o["pe_S"], pe_x=o.get("pe_x") if o.get("pe_separat", True) else o.get("x") or D.rx(mat, o["S"])[1])
    _ks_kontrol(dict(o, fra=fra), ud, res, k, bes, un, iso)
    return res


def l_ok(k):
    return bool(k.get("l"))


def _udveje(o, ud, res, k, bes, un, iso):
    """Find de mindste kabler, der kobler ud i tide, når det valgte ikke gør."""
    f = o["fra"]
    zm = cmath.rect(un * o.get("c_min", 0.9) / (W3 * ik_min(f) * 1e3), net_vinkel(f, ik_min(f), "_min"))
    t_krav = _t_krav(o, bes, res)
    noter = list(D.NOTER)                            # søgningen prøver mange tværsnit; dens noter hører ikke til svaret
    muligt = []
    for kar in (("B", "C") if bes["type"] == "MCB" else (None,)):
        b = dict(bes, In=res["In"], **({"kar": kar} if kar else {}))
        if kar and (bes.get("I_inrush") or 0) > D.MCB_KAR[kar][0] * res["In"]:
            continue
        ia, _t = udloesestroem(b, t_krav)
        for S in (x for x in D.TVAERSNIT if x >= k["S"]):
            kk = dict(k, S=S, r=None, x=None)
            if k.get("pe_S"):
                kk["pe_S"] = max(k["pe_S"], D.rund_op(D.pe_tabel(S)))
            _a, w, pe, _r = kabel_z(kk, o.get("r_varm", 1.5))
            i = un * o.get("c_min", 0.9) / (W3 * abs(zm + w + pe))
            if i >= ia:
                muligt.append(f"{kar + kom(res['In']) + ' med ' if kar else ''}{kom(S)} mm² ({kom(i, 4)} A ≥ {kom(ia, 4)} A)")
                break
    D.NOTER[:] = noter
    res["udveje"] = muligt
    ud("    Udveje: " + "; ".join(muligt + ["RCD som fejlbeskyttelse (så skal kun kortslutningsbeskyttelsen holde)", "kortere kabel"]))


ANDET_SYSTEM = {
    "TT": "fejlbeskyttelse: i et TT-system går fejlstrømmen gennem jorden og er for lille til denne beskyttelse. Der skal en RCD (eller klasse II) til; regn den med kommandoen tt",
    "IT": "fejlbeskyttelse: i et IT-system regnes første og anden fejl med kommandoen it",
}


def _t_krav(o, bes, res):
    """Krævet udkoblingstid i TN: 0,4 s i grupper op til 32 A (63 A med stikkontakter), ellers 5 s."""
    if o.get("t_krav"):
        return o["t_krav"]
    if o.get("gruppe") is not None:
        return 0.4 if o["gruppe"] else 5
    return 0.4 if (res.get("In") or tal(bes, "In", "In_relae") or 0) <= (63 if o.get("stikkontakt") else 32) else 5


def _krav_tekst(o, t):
    if o.get("t_krav") or o.get("gruppe") is not None:
        return f"{kom(t)} s"
    return f"{kom(t)} s (" + ("gruppe op til 32 A, eller 63 A med stikkontakter; er det en forsyningskreds til en tavle, så skriv \"gruppe\": false, dvs. 5 s"
                             if t < 1 else "forsyningskreds eller fast tilsluttet over 32 A") + ")"


def _ks_kontrol(o, ud, res, k, bes, un, iso):
    """Kortslutning og fejlbeskyttelse for et kabel, der forsynes fra en tavle med kendt I_k3,maks og I_ef,min."""
    f, cmaks, cmin = o.get("fra") or {}, o.get("c_maks", 1.1), o.get("c_min", 0.9)
    ik3 = f.get("Ik3_maks_kA") or o.get("Ik3_maks_kA")
    ende = o.get("Ik_ende_kA")
    if ende:
        i = ende * 1e3
        ud(f"Mindste kortslutningsstrøm ved kablets ende er opgivet: {kom(i, 4)} A")
    else:
        ik = ik_min(f)
        if ik is None:
            raise ValueError('"fra" mangler den mindste kortslutningsstrøm i tavlen ("Ik_min_kA")')
        a, b, pe, _ = kabel_z(k, o.get("r_varm", 1.5))
        zm = cmath.rect(un * cmin / (W3 * ik * 1e3), net_vinkel(f, ik, "_min"))
        ief = un * cmin / (W3 * (zm + b + pe))
        ud("Kortslutning ved kablets ende:")
        ud(f"  Z_net,maks = {pol(zm * 1e3)} mΩ, Z_W,maks = {pol(b * 1e3)} mΩ, Z_PE,maks = {pol(pe * 1e3)} mΩ")
        if str(o.get("system", "")).upper() in ("TT", "IT"):
            ud(f"  I_k1,min (fase-nul) = U_n·c_min/(√3·|Z_net + 2·Z_W|) = {kom(abs(ief), 4)} A ∠{kom(math.degrees(cmath.phase(ief)))}°")
        else:
            ud(f"  I_ef,min = U_n·c_min/(√3·|Z_net + Z_W + Z_PE|) = {kom(abs(ief), 4)} A ∠{kom(math.degrees(cmath.phase(ief)))}°")
        if k.get("pe_S"):
            res["Ik1_min"] = un * cmin / (W3 * (zm + 2 * b))
            ud(f"  I_k1,min (fase-nul) = {kom(abs(res['Ik1_min']), 4)} A")
        i = abs(ief)
        res["Ik2_min"] = un * cmin / (2 * (zm + b))
        if not tal(f, "Ief_min_kA", "Ik1_min_kA") and abs(res["Ik2_min"]) < i:
            ud(f"  I_k2,min (tofaset) = {kom(abs(res['Ik2_min']), 4)} A er mindre her og bruges til at indstille kortslutningsudløseren")
        else:
            res["Ik2_min"] = None
        if ik3 and f.get("Ik3_maks_kA"):
            z3 = cmath.rect(un * cmaks / (W3 * ik3 * 1e3), net_vinkel(f, ik3))
            res["Ik3_ende"] = un * cmaks / (W3 * (z3 + a))
            ud(f"  I_k3,maks ved enden = {kom(abs(res['Ik3_ende']) / 1e3, 4)} kA ∠{kom(math.degrees(cmath.phase(res['Ik3_ende'])))}°")
    if res.get("Ik3_ende") and not ende and l_ok(k):
        v = [math.degrees(-cmath.phase(q)) for q in (res["Ik3_ende"], ief)]
        ud(f"  Til kabler efter den næste tavle: \"fra\": {{\"Ik3_maks_kA\": {abs(res['Ik3_ende']) / 1e3:.4g}, \"vinkel\": {v[0]:.3g}, \"Ief_min_kA\": {abs(ief) / 1e3:.4g}, \"vinkel_min\": {v[1]:.3g}}}")
    res["Ief_min"] = i if ende else ief
    syst = str(o.get("system", "")).upper()
    t_krav = _t_krav(o, bes, res)
    ty, In = bes["type"], res["In"]
    kf, S = D.k_vaerdi(k["mat"], iso), k["S"]
    kp, Sp = o.get("pe_k") or D.k_vaerdi(k["pe_mat"], iso), k.get("pe_S") or S
    if not k.get("pe_S"):
        kp = kf
    ks2 = min((kf * S) ** 2, (kp * Sp) ** 2)
    svag = f"({kf}·{kom(S)})²" if (kf * S) ** 2 <= (kp * Sp) ** 2 else f"({kp}·{kom(Sp)})² for PE-lederen"
    krav_txt = _krav_tekst(o, t_krav)
    if ty == "gG":
        std = None
        try:
            std = D.gg_tid(In, i)
        except D.Mangler:
            pass
        kt = []
        if bes.get("ts") is None and D.kurver():
            import katalog
            kt = katalog.tider(In, i, bes)
        if bes.get("ts") is not None:
            ts = bes["ts"]
            ud(f"  Aflæst smeltetid ved {kom(i, 4)} A: {kom(ts)} s")
        elif kt:
            ts = max(x for _n, x in kt)
            ud("  Smeltetid ved " + kom(i, 4) + " A efter kurverne: " + "; ".join(f"{n}: {kom(x)} s" for n, x in kt) + (f" (standardens øvre grænse: {kom(std)} s)" if std else ""))
        else:
            ts = std
            ud(f"  Smeltetid ved {kom(i, 4)} A: " + (f"højst {kom(ts)} s efter standardens øvre grænse; aflæs kurven, hvis opgaven vil have tiden" if ts else "over 5 s efter standardens øvre grænse; aflæs kurven"))
        tm = ks2 / i ** 2
        res.update(ts=ts, t_maks=tm)
        ud.tjek(f"kortslutningsbeskyttet ved den mindste strøm: t_maks = {svag}/{kom(i, 4)}² = {kom(tm)} s ≥ {kom(ts)} s", None if ts is None else tm >= ts)
        if ik3:
            e = []
            if D.kurver():
                import katalog
                e = katalog.samlet_i2t(In, bes, ik3 * 1e3)
            if e:
                x = max(q for _n, q in e)
                ud.tjek(f"og ved den største: samlet I²t = {kom(x, 4)} A²s ≤ (k·S)² = {kom(ks2, 4)} A²s", x <= ks2)
            else:
                ud(f"  Ved den største strøm begrænser sikringen energien. Dens samlede I²t (kataloget) skal være under (k·S)² = {kom(ks2, 4)} A²s; det er den normalt med god margen, når kablet er overbelastningsbeskyttet")
        if syst in ("TT", "IT"):
            res["fejl_ok"] = ud.tjek(ANDET_SYSTEM[syst], None)
        else:
            res["fejl_ok"] = ud.tjek(f"fejlbeskyttelse: {kom(ts)} s ≤ {krav_txt}", None if ts is None else ts <= t_krav)
    else:
        if ty == "MCCB" and not bes.get("I_kort"):
            udloeser_vindue(dict(In_relae=In, I_start=bes.get("I_start"), I_inrush=bes.get("I_inrush"), IB=abs(res["IB"]), Ik_min=abs(res.get("Ik2_min") or i), trin=bes.get("S_trin", 0.5)), ud, res)
            bes["I_kort"] = res.get("I_kort")
        if ty in ("MCB", "MCCB", "MMS", "RCD") and (ty not in ("MCCB", "MMS") or tal(bes, "I_kort", "Ii")):
            ia, txt = udloesestroem(dict(bes, In=In), t_krav)
            res["Ia"] = ia
            if syst in ("TT", "IT"):
                ud.tjek(f"kortslutningsudløseren er effektiv: I_k,min = {kom(i, 4)} A ≥ {kom(ia, 4)} A ({txt})", i >= ia)
                res["fejl_ok"] = ud.tjek(ANDET_SYSTEM[syst], None)
            else:
                res["fejl_ok"] = ud.tjek(f"fejlbeskyttelse: I_ef,min = {kom(i, 4)} A ≥ I_a = {kom(ia, 4)} A ({txt}). Krav: {krav_txt}", i >= ia)
        i2t = bes.get("I2t")
        if not i2t and D.kurver() and ik3:
            import katalog
            v = katalog.i2t_afbryder(ty, bes, In, ik3, res.get("afbryder"))
            if v:
                i2t = v[0]
                ud(f"  I²t ved {kom(ik3)} kA: {kom(i2t, 4)} A²s ({v[1]})")
        ud(f"  (k·S)² = {svag} = {kom(ks2, 4)} A²s" + (" (ét kabel, for fejlen kan ligge i begyndelsen af et enkelt)" if k.get("n", 1) > 1 else ""))
        if i2t:
            ud.tjek(f"kortslutningsbeskyttet: I²t = {kom(i2t, 4)} ≤ (k·S)² = {kom(ks2, 4)} A²s", i2t <= ks2)
        else:
            ud.tjek("kortslutningsbeskyttet: aflæs I²t for afbryderen ved I_k3,maks i kataloget, og sammenlign med (k·S)². Er kablet overbelastningsbeskyttet, og er brydeevnen i orden, er det normalt opfyldt (435.1)", None)
        if bes.get("t2") and ik3:
            if bes.get("I3") not in (None, "OFF") and bes["I3"] * 1.2 <= ik3 * 1e3:
                ud(f"  Ved I_k3,maks kobler momentanudløseren I_3 = {kom(bes['I3'], 4)} A ud uden forsinkelse, så I²t fra kurven gælder")
            else:
                e = (ik3 * 1e3) ** 2 * bes["t2"]
                res["ks_ok"] = ud.tjek(f"med S-udløserens forsinkelse {kom(bes['t2'])} s (I_3 slået fra): I_k3²·t = {kom(e, 4)} ≤ (k·S)² for fasen = {kom((kf * S) ** 2, 4)} A²s", e <= (kf * S) ** 2)
                if k.get("pe_S"):
                    ud(f"  PE-lederen kan tåle {kom(kp * Sp / math.sqrt(bes['t2']) / 1e3)} kA i {kom(bes['t2'])} s. Den fører kun strømmen ved fejl til PE, som er mindre end I_k3")


def udloeser_vindue(o, ud, res=None):
    """Indstilling af S- eller I-udløser: I_start/0,8 ≤ I_2 ≤ I_k,min/1,2 (tolerance ±20 %)."""
    res = {} if res is None else res
    In, tol = o["In_relae"], o.get("tolerance", 0.2)
    st = o.get("I_inrush") or o.get("I_start")
    if not st:
        st = 2 * o["IB"]
        D.note("Start- og indkoblingsstrøm er ikke opgivet; kortslutningsudløseren er sat til mindst 2·I_B/0,8.")
    lo, hi, trin = st / ((1 - tol) * In), o["Ik_min"] / ((1 + tol) * In), o.get("trin", 0.5)
    ud(f"  Kortslutningsudløser: {kom(st, 4)}/({kom(1 - tol)}·{kom(In)}) = {kom(lo)} ≤ S ≤ {kom(o['Ik_min'], 4)}/({kom(1 + tol)}·{kom(In)}) = {kom(hi)}  (× I_n,relæ)")
    a, b = math.ceil(lo / trin - 1e-9) * trin, math.floor(min(hi, o.get("maks", 10)) / trin + 1e-9) * trin
    res.update(S_lo=lo, S_hi=hi)
    if a > b + 1e-9:
        ud.tjek("der findes en indstilling, der både holder til starten og kobler ud ved I_k,min", False)
        return res
    v = max(a, math.floor((lo + min(hi, 10)) / 2 / trin) * trin)
    res["S_valg"], res["I_kort"] = v, v * In
    ud(f"  Mulige trin (à {kom(trin)}, højst {kom(o.get('maks', 10))}·I_n): {kom(a)}–{kom(b)}. Forslag midt i vinduet: {kom(v)}·I_n = {kom(v * In, 4)} A. Alle trin i vinduet er rigtige.")
    return res


# ---------------------------------------------------------------- fejlbeskyttelse
def fejl_tn(o, ud):
    """Kontrol af Z_s·I_a ≤ U_0 for en kreds i et TN-system."""
    u0, cmin = o.get("U0", 230), o.get("c_min", 0.9)
    iso = D.iso(o.get("isolering", "XLPE"))
    if o.get("Zs_mohm") is not None:
        zs = complex(o["Zs_mohm"] / 1e3)
    else:
        kraev(o, "l", "S")
        ik = ik_min(o)
        if ik is None:
            raise ValueError('mangler "Ik_min_kA", den mindste kortslutningsstrøm i tavlen')
        zn = cmath.rect(u0 * cmin / (ik * 1e3), net_vinkel(o, ik, "_min"))
        _a, b, pe, (r, x, rp, xp) = kabel_z(dict(o, mat=o.get("mat", "Cu")), o.get("r_varm", 1.5))
        if o.get("uden_x"):
            b, pe = complex(b.real), complex(pe.real)
        zs = zn + b + pe
        ud(f"Z_net,maks = U_0·c_min/I_k,min = {pol(zn * 1e3)} mΩ")
        ud(f"Z_W + Z_PE = l·({kom(o.get('r_varm', 1.5))}·({kom(r, 4)} + {kom(rp, 4)}) + j({kom(x)} + {kom(xp)})) = {pol((b + pe) * 1e3)} mΩ")
    ief = u0 * cmin / abs(zs)
    bes = o["beskyttelse"]
    t = _t_krav(o, bes, {})
    ud(f"Z_s = {pol(zs * 1e3)} mΩ, I_ef,min = U_0·c_min/|Z_s| = {kom(ief, 4)} A")
    ud(f"Krav: udkobling på højst {_krav_tekst(o, t)}")
    ts = bes.get("ts")
    if bes["type"] == "gG" and ts is None and D.kurver():
        import katalog
        kt = katalog.tider(bes["In"], ief, bes)
        if kt:
            ts = max(x for _n, x in kt)
            ud(f"Smeltetid ved {kom(ief, 4)} A efter kurverne: " + "; ".join(f"{n}: {kom(x)} s" for n, x in kt))
    ia, txt = udloesestroem(bes, t)
    ud(f"I_a = {kom(ia, 4)} A: {txt}")
    ok = ud.tjek(f"I_ef,min = {kom(ief, 4)} A ≥ I_a = {kom(ia, 4)} A, dvs. |Z_s|·I_a = {kom(abs(zs) * ia)} V ≤ {kom(u0)}·{kom(cmin)} V", ief >= ia)
    if ts is not None:
        ok = ud.tjek(f"smeltetid {kom(ts)} s ≤ {kom(t)} s", ts <= t)
    elif bes["type"] == "gG" and not ok:
        ud("  Standardens grænse er på den sikre side. Aflæs fabrikantens kurve, før du skriver 'ikke ok', og skriv tiden ind som \"ts\".")
    if not ok and bes["type"] in ("MCB", "MMS", "gG") and o.get("l") and o.get("Zs_mohm") is None:
        un = u0 * W3
        k = dict(o, mat=o.get("mat", "Cu"))
        _udveje(dict(o, fra={q: o[q] for q in o if q.split("_")[0] in ("Ik", "Ief", "Ik1", "Ik3", "vinkel", "RX", "cos")}, t_krav=t), ud, dict(In=bes.get("In")), k, bes, un, iso)
    if o.get("stikkontakt"):
        ud("  Stikkontakter op til 32 A skal desuden have en RCD på højst 30 mA (supplerende beskyttelse), og den virker også som fejlbeskyttelse")
    l_maks = None
    if o.get("l") and o.get("Zs_mohm") is None:
        z_pr = (b + pe) / o["l"]
        lo, hi = 0.0, 1e5
        if u0 * cmin / abs(zn) > ia:
            for _ in range(80):
                m = (lo + hi) / 2
                lo, hi = (m, hi) if u0 * cmin / abs(zn + z_pr * m) >= ia else (lo, m)
            l_maks = lo
            ud(f"  Længste kabel, der stadig kobler ud i tide: {kom(l_maks)} m")
    return dict(Zs=zs, Ief_min=ief, Ia=ia, ok=ok, l_maks=l_maks, iso=iso)


def fejl_tt(o, ud):
    ul, idn, ra = o.get("UL", 50), o.get("IdN_mA"), o.get("RA")
    if idn is None and ra:
        ok = [x for x in D.RCD_MA if ra * x / 1000 <= ul + 1e-9]
        if not ok:
            ud.tjek(f"en RCD på 10 mA er nok: {kom(ra)} Ω·0,01 A = {kom(ra * .01)} V ≤ {kom(ul)} V. Jordelektroden skal forbedres", False)
            return {}
        idn = min(max(ok), 30) if o.get("stikkontakt") else max(ok)
        ud(f"Største RCD, der opfylder kravet: {idn} mA" + (" (stikkontakter: højst 30 mA)" if o.get("stikkontakt") else ""))
    idn = idn or 30
    rm = ul / (idn / 1000)
    ud(f"R_A,maks = U_L/I_ΔN = {kom(ul)}/{kom(idn / 1000)} = {kom(rm, 4)} Ω")
    ud(f"Udkoblingstid i TT ved 230 V: {'0,2 s (gruppe)' if o.get('gruppe', True) else '1 s (forsyningskreds)'}")
    r = dict(IdN=idn, RA_maks=rm)
    if ra:
        r["ok"] = ud.tjek(f"R_A·I_ΔN = {kom(ra)}·{kom(idn / 1000)} = {kom(ra * idn / 1000)} V ≤ {kom(ul)} V", ra * idn / 1000 <= ul)
    if o.get("laek_mA"):
        ud.tjek(f"lækstrøm {kom(o['laek_mA'])} mA ≤ 0,3·I_ΔN = {kom(.3 * idn)} mA (ellers kan den koble ud af sig selv)", o["laek_mA"] <= .3 * idn)
    return r


def fejl_it(o, ud):
    u0, un, ul = o.get("U0", 230), o.get("Un", 400), o.get("UL", 50)
    r = {}
    if o.get("c0_uF_km"):
        lf, ln = o["l_fase"] / 1000, o.get("l_nul", 0) / 1000
        y = 2 * math.pi * 50 * o["c0_uF_km"] * 1e-6
        id_ = u0 * y * (3 * lf + ln)
        r.update(Id=id_, RA_maks=ul / id_)
        ud(f"1. fejl: I_d = U_0·ω·c_0·(3·l_fase + l_nul) = {kom(u0)}·2π·50·{kom(o['c0_uF_km'])}·10⁻⁶·(3·{kom(lf, 4)} + {kom(ln, 4)}) = {kom(id_ * 1e3)} mA")
        ud(f"  R_A,maks = {kom(ul)} V/I_d = {kom(r['RA_maks'], 4)} Ω. Første fejl skal meldes af isolationsovervågning.")
        if o.get("RA"):
            ud.tjek(f"R_A = {kom(o['RA'])} Ω ≤ {kom(r['RA_maks'], 4)} Ω", o["RA"] <= r["RA_maks"])
    zn = cmath.rect(o.get("Znet_mohm", 0) / 1e3, vinkel(o) or 0)
    if o.get("Znet_mohm") and vinkel(o) is None:
        D.note("Vinklen på nettets impedans er ikke opgivet; den er regnet som ren modstand.")
    r["kredse"] = {}
    for g in o.get("kredse", []):
        _a, b, pe, _ = kabel_z(g, o.get("r_varm", 1.5))
        foed = kabel_z(o["foede"], o.get("r_varm", 1.5))[1] if o.get("foede") else 0
        zs = zn + foed + b + pe
        ia, txt = udloesestroem(g["beskyttelse"], g.get("t_krav", 0.4 if g.get("gruppe", True) else 5))
        nul = g.get("nul", False)
        zm = (u0 if nul else un) / (2 * ia)
        ud(f"2. fejl, {g.get('navn', 'kreds')} ({'nul fremført: 2·I_a·Z_s ≤ U_0' if nul else 'nul ikke fremført: 2·I_a·Z_s ≤ U'}): I_a = {kom(ia, 4)} A ({txt})")
        ud(f"  Z_s = Z_net {pol(zn * 1e3)}" + (f" + fase i forsyningskablet {pol(foed * 1e3)}" if foed else "") + f" + fase {pol(b * 1e3)} + PE {pol(pe * 1e3)} = {pol(zs * 1e3)} mΩ")
        ok = ud.tjek(f"Z_s = {kom(abs(zs) * 1e3)} mΩ, højst {kom(u0 if nul else un)}/(2·{kom(ia, 4)}) = {kom(zm * 1e3)} mΩ", abs(zs) <= zm)
        ud(f"  Mindste strøm ved to fejl i ens kredse: {kom((u0 if nul else un) / (2 * abs(zs)), 4)} A. (Formlen i 411.6.4 har ikke c med. Med c_min = 0,9 er strømmen {kom(.9 * (u0 if nul else un) / (2 * abs(zs)), 4)} A; nævn det, hvis marginen er under 10 %.)")
        r["kredse"][g.get("navn", len(r["kredse"]))] = dict(Zs=abs(zs), Zs_maks=zm, Ia=ia, ok=ok)
    return r


# ---------------------------------------------------------------- PE, udligning, adiabatisk
def adiabatisk(o, ud):
    """Mindste tværsnit, længste tid eller k²S² for en leder ved kortslutning."""
    k = o.get("k") or D.k_vaerdi(o.get("mat", "Cu"), o.get("isolering", "XLPE"), o.get("start"), o.get("slut"))
    ud(f"k = {kom(k)} A·√s/mm²")
    r = {"k": k}
    if o.get("S"):
        r["kS2"] = (k * o["S"]) ** 2
        ud(f"(k·S)² = ({kom(k)}·{kom(o['S'])})² = {kom(r['kS2'], 4)} A²s")
        if o.get("I"):
            r["t"] = r["kS2"] / o["I"] ** 2
            ud(f"t_maks = (k·S/I)² = {kom(r['t'])} s" + (" (formlen gælder op til 5 s; længere tid er på den sikre side, for kablet når også at køle)" if r["t"] > 5 else ""))
    i2t = o.get("I2t") or (o["I"] ** 2 * o["t"] if o.get("I") and o.get("t") else None)
    if i2t:
        r["S_min"] = math.sqrt(i2t) / k
        ud(f"S_min = √(I²t)/k = √{kom(i2t, 4)}/{kom(k)} = {kom(r['S_min'])} mm² → {kom(D.rund_op(r['S_min']))} mm²")
        if o.get("S"):
            ud.tjek(f"I²t = {kom(i2t, 4)} ≤ (k·S)² = {kom(r['kS2'], 4)} A²s", i2t <= r["kS2"])
    return r


def udligning(o, ud):
    """Beskyttelsesledere og potentialudligning efter DS/HD 60364-5-54."""
    r = {}
    if o.get("S_fase"):
        r["PE"] = D.pe_tabel(o["S_fase"])
        ud(f"PE-leder til {kom(o['S_fase'])} mm² fase: mindst {kom(r['PE'])} mm² i samme materiale (S ≤ 16: S; op til 35: 16; derover: S/2) → {kom(D.rund_op(r['PE']))} mm²")
        if o.get("pe_mat") and o["pe_mat"] != o.get("mat", "Cu"):
            i = o.get("isolering", "XLPE")
            k1, k2 = D.k_vaerdi(o.get("mat", "Cu"), i), D.k_vaerdi(o["pe_mat"], i)
            r["PE"] *= k1 / k2
            ud(f"  I {o['pe_mat']}: k1/k2 = {k1}/{k2} → {kom(r['PE'])} mm² → {kom(D.rund_op(r['PE']))} mm²")
    if o.get("stoerste_PE"):
        h = min(25, max(6, o["stoerste_PE"] / 2))
        r["hoved"] = D.rund_op(h)
        ud(f"Hovedudligning (544.1): halvdelen af den største PE = {kom(o['stoerste_PE'] / 2)} mm², mindst 6 og højst 25 mm² Cu → {kom(r['hoved'])} mm² Cu")
    mek = 2.5 if o.get("mekanisk", True) else 4
    if o.get("PE_a"):
        m = min(o["PE_a"], o.get("PE_b", o["PE_a"]))
        r["udsat_udsat"] = D.rund_op(max(m, mek))
        ud(f"Supplerende udligning mellem to udsatte dele (544.2): mindst den mindste PE = {kom(m)} mm², dog mindst {kom(mek)} mm² → {kom(r['udsat_udsat'])} mm² Cu")
        r["udsat_fremmed"] = D.rund_op(max(o["PE_a"] / 2, mek))
        ud(f"Mellem en udsat og en fremmed ledende del: halvdelen af delens PE = {kom(o['PE_a'] / 2)} mm², dog mindst {kom(mek)} mm² → {kom(r['udsat_fremmed'])} mm² Cu")
    ud(f"Mindste enkeltleder: {kom(mek)} mm² Cu {'med' if mek < 4 else 'uden'} mekanisk beskyttelse")
    return r


# ---------------------------------------------------------------- parallelle kabler
def parallel(o, ud):
    """Strømfordeling og kortslutning for parallelle kabler med hver sin beskyttelse i forsyningsenden."""
    un, cmin = o.get("Un", 400), o.get("c_min", 0.9)
    r = {}
    if o.get("grene"):
        z = [kabel_z(g, o.get("r_drift", 1.0))[1] for g in o["grene"]]
        y = sum(1 / q for q in z)
        ud("Strømfordeling: hvert kabel tager strøm omvendt efter sin impedans")
        r["I"] = [o["IB"] / (q * y) for q in z]
        for g, i in zip(o["grene"], r["I"]):
            ud(f"  {g.get('kabel', kom(g['S']) + ' mm²')}: {pol(i)} A ({kom(100 * abs(i) / o['IB'])} %)")
    if o.get("fra") and o.get("kabel"):
        k, f = dict(o["kabel"]), o["fra"]
        n = k.pop("n", o.get("n", 2))
        ik = ik_min(f)
        if ik is None:
            raise ValueError('"fra" mangler den mindste kortslutningsstrøm i tavlen ("Ik_min_kA")')
        zn = cmath.rect(un * cmin / (W3 * ik * 1e3), net_vinkel(f, ik, "_min"))
        faelles = o.get("faelles", False)
        _a, b, pe, _ = kabel_z(dict(k, n=1), o.get("r_varm", 1.5))
        s1 = b + pe
        e = un * cmin / W3
        i_alle = e / (zn + s1 / n)
        ud(f"Fejl ved enden, alle {n} kabler inde: I_k1,min = {kom(abs(i_alle), 4)} A i alt, {kom(abs(i_alle) / n, 4)} A i {'hvert kabel' if faelles else 'hver sikring'}")
        r.update(Ik1_alle=abs(i_alle), Ik1_pr=abs(i_alle) / n, Ik2_alle=abs(un * cmin / (2 * (zn + b / n))))
        ud(f"  To-faset ved enden: I_k2,min = {kom(r['Ik2_alle'], 4)} A i alt, {kom(r['Ik2_alle'] / n, 4)} A i hver")
        if faelles:                                  # én afbryder foran alle: find den mindste samlede strøm, også midt på et kabel
            def samlet(x):
                z_d, z_b = x * s1, s1 / (n - 1) + (1 - x) * s1
                return abs(e / (zn + z_d * z_b / (z_d + z_b))) if n > 1 else abs(e / (zn + x * s1))
            x = min((q / 200 for q in range(1, 201)), key=samlet)
            r["Ik1_faelles"] = samlet(x)
            ud(f"Fælles afbryder foran alle kabler: den mindste strøm gennem den er {kom(samlet(x), 4)} A (fejl {kom(100 * x)} % inde på ét kabel). Den kobler alle kabler ud samtidig, så der er ingen fødning baglæns.")
            ud("  Kortslutningsbeskyttelse: afbryderens I²t skal være mindre end (k·S)² for ét kabel, for fejlen kan ligge i begyndelsen af et enkelt.")
            return r
        i_en = e / (zn + s1)
        r["Ik1_en"] = abs(i_en)
        ud(f"Når kun ét kabel er tilbage (de andre sikringer er smeltet): I_k1,min = {kom(abs(i_en), 4)} A")
        if n > 1:
            z_om = b / (n - 1) + b                  # gennem de andre kabler og baglæns i det fejlramte
            r["Ik2_bag"] = abs(un * cmin / (2 * (zn + z_om)))
            r["Ik1_bag"] = abs(e / (zn + z_om))      # nul og PE er hele, og fejlen er ved tavlen, så returvejen er kort
            ud("Fejl lige efter sikringen på ét kabel. Dens egen sikring smelter hurtigt, og resten kommer baglæns gennem de andre:")
            ud(f"  tofaset: U_n·c_min/(2·|Z_net + Z_W/(n−1) + Z_W|) = {kom(r['Ik2_bag'], 4)} A ({kom(r['Ik2_bag'] / (n - 1), 4)} A i hver af de andre)")
            ud(f"  enfaset: U_n·c_min/(√3·|Z_net + Z_W/(n−1) + Z_W|) = {kom(r['Ik1_bag'], 4)} A ({kom(r['Ik1_bag'] / (n - 1), 4)} A i hver af de andre); kablets egen nul og PE er hele, så returvejen er kort")
            r["Ik_vaerst"] = min(r["Ik1_pr"], r["Ik2_bag"] / (n - 1), r["Ik1_bag"] / (n - 1))
            ud(f"  Mindste strøm, en sikring skal kunne klare: {kom(r['Ik_vaerst'], 4)} A")
        # fejl et sted på kabel 1: fødes direkte og baglæns gennem de n-1 andre
        def fejl(x):
            z_d, z_b = x * s1, s1 / (n - 1) + (1 - x) * s1
            zp = z_d * z_b / (z_d + z_b) if abs(z_d) else 0j
            i = e / (zn + zp)
            return abs(i * z_b / (z_d + z_b)), abs(i * z_d / (z_d + z_b))
        ud("Fejl et sted på det ene kabel (fødes fra begge ender):")
        for x in (0.01, 0.25, 0.5, 0.75, 1.0):
            d, t = fejl(x)
            ud(f"  {kom(100 * x)} % inde: {kom(d, 4)} A direkte, {kom(t, 4)} A baglæns ({kom(t / (n - 1), 4)} A i hver af de andre)")
        r["fejl"] = fejl
        if n >= 3:
            ud("  Med tre eller flere parallelle kabler skal hvert kabel have sin egen kortslutningsbeskyttelse, også i belastningsenden, "
               "medmindre strømmen baglæns kobler ud i tide (431.5.3).")
    return r


# ---------------------------------------------------------------- spændingsfald
def spaendingsfald(o, ud):
    """ΔU = b·Re(I·Z): b = √3 trefaset og 2 enfaset. Flere laster på samme kabel gives som laster med afstand."""
    un, f1 = o.get("Un", 400), o.get("enfaset", False)
    r, x = D.rx(o.get("mat", "Cu"), o["S"], o.get("flex", False), o.get("ledere", 5 if o.get("mat", "Cu") == "Cu" and o["S"] <= 35 else 4), o.get("r"), o.get("x"))
    rt = o.get("r_drift", 1.25)
    z = complex(rt * r, x) / 1000 / o.get("n", 1)
    laster = o.get("laster") or [dict(I=o["I"], cos=o.get("cos", 1.0), l=o["l"])]
    m = sum(last_stroem(q, un) * q["l"] for q in laster)
    b, u = (2, un / W3) if f1 else (W3, un)
    du = b * (m * z).real
    ud(f"Spændingsfald: r = {kom(rt)}·{kom(r, 4)} Ω/km (driftsvarm), x = {kom(x)} Ω/km")
    ud(f"  ΔU = {'2' if f1 else '√3'}·Re(ΣI·l·(r + jx)) = {kom(du)} V = {kom(100 * du / u)} % af {kom(u)} V")
    g, foer = o.get("maks"), o.get("foer_pct")
    if g:
        if foer:
            ud.tjek(f"i alt fra forsyningspunktet {kom(foer)} + {kom(100 * du / u)} = {kom(foer + 100 * du / u)} % ≤ {kom(g)} %", foer + 100 * du / u <= g)
        else:
            ud.tjek(f"{kom(100 * du / u)} % ≤ {kom(g)} % for dette kabel alene. Grænsen gælder hele vejen fra forsyningspunktet, så læg faldet i stikledning og hovedledning til", 100 * du / u <= g)
    return dict(dU=du, pct=100 * du / u)


def motorstart(o, ud):
    """Spændingen i tavlen og på motoren, mens den starter."""
    un = o.get("Un", 400)
    ist = cmath.rect(o["I_start"], -math.acos(o.get("cos_start", 0.3)))
    ioe = cmath.rect(o.get("I_oevrig", 0), -math.acos(o.get("cos_oevrig", 0.9)))
    zq = cmath.rect(un * o.get("c_maks", 1.1) / (W3 * o["Ik3_kA"] * 1e3), vinkel(o) or 0) if o.get("Ik3_kA") else 0j
    rd = o.get("r_drift", 1.25)
    z1 = kabel_z(o["foede"], rd)[1] if o.get("foede") else 0j
    z2 = kabel_z(o["motorkabel"], rd)[1] if o.get("motorkabel") else 0j
    dn, d1, d2 = (W3 * ((ist + ioe) * zq).real, W3 * ((ist + ioe) * z1).real, W3 * (ist * z2).real)
    ud(f"ΔU = √3·Re(I·Z): net {kom(dn)} V, forsyningskabel {kom(d1)} V, motorkabel {kom(d2)} V")
    ut, um = un - dn - d1, un - dn - d1 - d2
    ud(f"Spænding under start: tavle {kom(ut, 4)} V ({kom(100 * (dn + d1) / un)} % fald), motor {kom(um, 4)} V ({kom(100 * (un - um) / un)} % fald)")
    ud(f"  Fasespænding: tavle {kom(ut / W3, 4)} V, motor {kom(um / W3, 4)} V (kabler regnet med {kom(rd)}·r₂₀)")
    if o.get("maks"):
        ud.tjek(f"spændingsændring i forsyningspunktet {kom(100 * dn / un)} % ≤ {kom(o['maks'])} %", 100 * dn / un <= o["maks"])
    ud(f"Startmomentet falder med spændingen i anden: ({kom(um, 4)}/{kom(un)})² = {kom((um / un) ** 2)}")
    return dict(U_tavle=ut, U_motor=um, dU_net=dn)


# ---------------------------------------------------------------- drift
def kompensering(o, ud):
    un, c1, c2 = o.get("Un", 400), o["cos1"], o["cos2"]
    p = o["P_kW"] if o.get("P_kW") is not None else o["S_kVA"] * c1 if o.get("S_kVA") else W3 * un * o["I"] * c1 / 1e3
    q = p * (math.tan(math.acos(c1)) - math.tan(math.acos(c2)))
    i1, i2 = p * 1e3 / (W3 * un * c1), p * 1e3 / (W3 * un * c2)
    ud(f"Q_C = P·(tan φ1 − tan φ2) = {kom(p, 4)}·({kom(math.tan(math.acos(c1)))} − {kom(math.tan(math.acos(c2)))}) = {kom(q, 4)} kvar")
    ud(f"I_C = Q_C/(√3·U_n) = {kom(q * 1e3 / (W3 * un), 4)} A. Strømmen falder fra {kom(i1, 4)} til {kom(i2, 4)} A")
    if o.get("batteri_kvar"):
        n = math.ceil(q / o["batteri_kvar"] - 1e-9)
        i = cmath.rect(i1, -math.acos(c1)) + 1j * n * o["batteri_kvar"] * 1e3 / (W3 * un)
        ud(f"Batterier à {kom(o['batteri_kvar'])} kvar: {kom(q, 4)}/{kom(o['batteri_kvar'])} → {n} stk. Strømmen efter er {pol(i)} A, cos φ = {kom(math.cos(cmath.phase(i)))}, S = {kom(W3 * un * abs(i) / 1e3, 4)} kVA")
        return dict(Q=q, I1=i1, I2=abs(i), antal=n)
    cd = q * 1e3 / (3 * un ** 2 * 2 * math.pi * 50)
    ud(f"Kondensator pr. gren: {kom(cd * 1e6)} µF i trekant, {kom(3 * cd * 1e6)} µF i stjerne")
    return dict(Q=q, I1=i1, I2=i2, C_delta=cd)


def tab(o, ud):
    if o.get("rk"):
        rk = o["rk"]
    else:
        th = o.get("t_ref", 30) + (o["IB"] / o["Iz"]) ** 2 * (o.get("t_maks", 90) - o.get("t_ref", 30))
        rk = 1 + 0.004 * (th - 20)
        ud(f"Ledertemperatur Θ = Θ_ref + (I_B/I_z)²·(Θ_maks − Θ_ref) = {kom(th)} °C → r-faktor {kom(rk, 4)}")
    r, _x = D.rx(o.get("mat", "Cu"), o["S"], o.get("flex", False), 4, o.get("r"), 0.08)
    p = 3 * o["IB"] ** 2 * r * rk * o["l"] / 1000 / o.get("n", 1)
    ud(f"P_tab = 3·I²·r·l = {kom(p, 4)} W" + (f"; W = {kom(p * o['timer'] / 1000, 4)} kWh på {kom(o['timer'], 5)} timer" if o.get("timer") else ""))
    return dict(P=p, W=p * o["timer"] / 1000 if o.get("timer") else None)


def stoedstroem(o, ud):
    v = vinkel(o)
    rxf = o["RX"] if o.get("RX") is not None else 1 / math.tan(v) if v else 0.1
    ka = 1.02 + 0.98 * math.exp(-3 * rxf)
    ip = ka * math.sqrt(2) * o["Ik3_kA"]
    ud(f"κ = 1,02 + 0,98·e^(−3·R/X) = {kom(ka)} (R/X = {kom(rxf)}), i_p = κ·√2·I_k3 = {kom(ip)} kA")
    if o.get("Ipk_kA"):
        c = o.get("cutoff_kA") or ip
        ud.tjek(f"tavlen kan tåle spidsstrømmen: I_pk = {kom(o['Ipk_kA'])} kA ≥ {kom(c)} kA", o["Ipk_kA"] >= c)
    r = dict(kappa=ka, ip=ip)
    if o.get("t"):
        a = 2 * 50 * o["t"] * math.log(ka - 1)
        m = (math.exp(2 * a) - 1) / a
        r["Ith"] = o["Ik3_kA"] * math.sqrt(m + 1)
        r["I2t"] = (r["Ith"] * 1e3) ** 2 * o["t"]
        ud(f"Varmevirkning over {kom(o['t'])} s: m = {kom(m)}, I_th = I_k·√(m + n) = {kom(r['Ith'])} kA (n = 1 langt fra generatorer), I²t = {kom(r['I2t'], 4)} A²s")
    return r


def nulleder(o, ud):
    o = {k: v if isinstance(v, list) or k == "h3_pct" else [v] * 3 for k, v in o.items()}      # ét tal gælder alle tre faser
    s, h = 0j, 0.0
    for q, (i, w) in enumerate(zip(o["I"], (0, -120, 120))):
        c = (o.get("cos") or [1, 1, 1])[q]
        kap = (o.get("kapacitiv") or [False] * 3)[q]
        s += cmath.rect(i, math.radians(w) + (math.acos(c) if kap else -math.acos(c)))
        h += i * o.get("h3_pct", 0) / 100
    r = math.hypot(abs(s), h)
    ud(f"Grundtone: |I_L1 + I_L2 + I_L3| = {pol(s)} A" + (f"; 3. harmoniske er i fase: {kom(h)} A; I_N = √({kom(abs(s))}² + {kom(h)}²) = {kom(r)} A" if h else ""))
    return dict(IN=r, IN50=abs(s), IN150=h)


# ---------------------------------------------------------------- selektivitet
def selektivitet(o, ud):
    a, b = o["F1"], o["F2"]
    ud(f"F1 (nærmest forsyningen): {a['type']} {kom(a['In'])} A. F2: {b['type']} {kom(b['In'])} A. I_k3,maks ved F2 = {kom(o.get('Ik3_maks_kA'))} kA")
    alle, uklar, graense = [], [], None
    ik = (o.get("Ik3_maks_kA") or 0) * 1e3
    if a["type"] == "gG" and ik and D.kurver():
        import katalog
        n, a, b = a.get("n", 1), dict(a), dict(b)
        fab = a.get("fabrikat", "ABB")
        if not a.get("I2t_smelte"):
            f = min((f for f in katalog.sikringer(a["In"], fab, stoerrelse=a.get("str")) if f.get("i2t")), key=lambda q: q["i2t"]["pre"][0], default=None)
            t = f and katalog.smeltetid(f, ik / n)
            if f:
                a["I2t_smelte"] = max(f["i2t"]["pre"][0], (ik / n) ** 2 * t if t and t > 0.01 else 0)
                ud(f"  Smelteenergi for F1 ({fab} {kom(a['In'])} A) ved {kom(ik / n / 1e3)} kA: {kom(a['I2t_smelte'], 4)} A²s" + (" (I²·t fra kurven)" if t and t > 0.01 else " (bjælkediagram)"))
        if not b.get("I2t_total"):
            if b["type"] == "gG":
                v = next(((x, f"{n}, samlet ved 400 V") for n, x in katalog.samlet_i2t(b["In"], dict(b, fabrikat=b.get("fabrikat", fab)), ik)), None)
            else:
                v = katalog.i2t_afbryder(b["type"], b, b["In"], ik / 1e3)
            if v:
                b["I2t_total"] = v[0]
                ud(f"  Gennemsluppen energi for F2: {kom(v[0], 4)} A²s ({v[1]})")
        if b["type"] == "MCB" and o.get("Is_kA") is None and n == 1:
            for s, rk in D.kurver().get("abb_mcb", {}).get("sel_tabel", {}).items():
                if (s.replace("≤", "") == f"{b['In']:g}" or (s.startswith("≤") and b["In"] <= float(s[1:]))) and f"{a['In']:g}" in rk:
                    graense = rk[format(a["In"], "g")]
                    ud(f"  ABB's tabel for S200 bag gG: selektiv op til {kom(graense)} kA")
    if a["type"] in ("MCB", "MMS"):                  # udløser øjeblikkeligt og kan ikke forsinkes
        g = D.MCB_KAR[a.get("kar", "C")][0] * a["In"] if a["type"] == "MCB" else 0.8 * (a.get("Ii") or udloesestroem(dict(a), 5)[0] / 1.2)
        h = udloesestroem(dict(b, kar=b.get("kar", "C")), 0.1)[0] if b["type"] != "gG" else 0
        alle.append(ud.tjek(f"overbelastning: {kom(a['In'])} A over {kom(b['In'])} A med god afstand (mindst 1,6 gange)", a["In"] >= 1.58 * b["In"]))
        if h:
            alle.append(ud.tjek(f"F2 er sikker på at udløse ved {kom(h, 4)} A, før F1 tidligst udløser ved {kom(g, 4)} A", h <= g))
        graense = g / 1e3 if all(alle) else None
        ud(f"  Over {kom(g, 4)} A kan F1 udløse lige så hurtigt som F2. Fabrikantens tabel kan give en højere grænse; skriv den som \"Is_kA\"")
        if o.get("Is_kA") is None:
            alle.append(ud.tjek(f"I_k3,maks = {kom(ik, 4)} A under {kom(g, 4)} A", ik <= g))
    elif a["type"] == "gG":
        n = a.get("n", 1)
        if b["type"] == "gG":
            f = a["In"] * n / b["In"]
            alle.append(ud.tjek(f"mærkestrømme {kom(a['In'] * n)}:{kom(b['In'])} = {kom(f)}, mindst 1,6:1 (nabotrin som 100/63 regnes med)", f >= 1.58))
        if a.get("I2t_smelte") and b.get("I2t_total"):
            v = a["I2t_smelte"] * 0.8 * n * n
            alle.append(ud.tjek(f"I²t,smelte,F1·0,8·n² = {kom(v, 4)} ≥ I²t,total,F2 = {kom(b['I2t_total'], 4)} A²s", v >= b["I2t_total"]))
        elif b["type"] != "gG":
            ud("  Aflæs F1's smelteenergi og F2's gennemslupne I²t ved I_k3,maks, og kontrollér I²t,smelte·0,8·n² ≥ I²t,F2")
    else:
        i1a, i1b = a.get("I1", a["In"]), b.get("I1", b["In"])
        alle.append(ud.tjek(f"overbelastning: I_1 for F1 = {kom(i1a, 4)} A over I_1 for F2 = {kom(i1b, 4)} A, så kurverne ikke rører hinanden", i1a > 1.05 * i1b))
        kort_b = tal(b, "I3", "I2", "I_kort", "Ii") if tal(b, "I3") != "OFF" else tal(b, "I2", "I_kort")
        if b["type"] == "MCB":
            kort_b = D.MCB_KAR[b.get("kar", "C")][1] * b["In"] / 1.2
        if a.get("I2") and kort_b:
            alle.append(ud.tjek(f"kortslutningsudløsere: 0,8·I_2 for F1 = {kom(.8 * a['I2'], 4)} A over F2's øvre grænse {kom(1.2 * kort_b, 4)} A, så tolerancebåndene ikke rører hinanden", .8 * a["I2"] > 1.2 * kort_b))
        elif not a.get("I2"):
            uklar.append(ud.tjek("kortslutningsudløsere: skriv S-indstillingen for F1 som I2 (i A)", None))
        if a.get("t2") is not None and b.get("t2") is not None:
            alle.append(ud.tjek(f"tid: t_2 for F1 = {kom(a['t2'])} s ≥ {kom(b['t2'])} + 0,1 s", a["t2"] >= b["t2"] + 0.1 - 1e-9))
        elif a.get("t2") is not None:
            alle.append(ud.tjek(f"tid: F2 kobler ud med det samme, og F1 venter {kom(a['t2'])} s (mindst 0,1 s)", a["t2"] >= 0.1 - 1e-9))
        else:
            uklar.append(ud.tjek("tid: opgiv t2 for F1", None))
        if a.get("I3") is None:
            uklar.append(ud.tjek("F1's momentanudløser: skriv I3 i A, eller \"OFF\", hvis den er slået fra", None))
        elif a["I3"] == "OFF":
            alle.append(ud.tjek("F1's momentanudløser I_3 er slået fra", True))
            if ik:
                if a.get("Icw_kA"):
                    alle.append(ud.tjek(f"F1 skal så holde til strømmen, mens den venter: I_cw = {kom(a['Icw_kA'])} kA ≥ I_k3,maks = {kom(ik / 1e3)} kA", a["Icw_kA"] * 1e3 >= ik))
                else:
                    uklar.append(ud.tjek(f"F1 skal så holde til {kom(ik / 1e3)} kA, mens den venter: slå I_cw op, og skriv \"Icw_kA\"", None))
        else:
            graense = a["I3"] / 1.2 / 1e3
            alle.append(ud.tjek(f"F1's momentanudløser {kom(a['I3'], 4)} A ≥ 1,2·I_k3,maks = {kom(1.2 * ik, 4)} A", a["I3"] >= 1.2 * ik))
        if b.get("cutoff_kA"):
            ie = b["cutoff_kA"] * 1e3 / math.sqrt(2)
            gr = a["I3"] if a.get("I3") not in (None, "OFF") else a.get("I2")
            if gr:
                alle.append(ud.tjek(f"sikringens begrænsede strøm {kom(b['cutoff_kA'])}/√2 = {kom(ie / 1e3)} kA er under F1's udløser {kom(gr / 1e3)} kA", ie < gr))
    if o.get("Is_kA") is not None:
        graense = None if o["Is_kA"] == "T" else o["Is_kA"]
        alle.append(ud.tjek(f"fabrikantens tabel: selektiv op til {'fuld strøm (T)' if o['Is_kA'] == 'T' else kom(o['Is_kA']) + ' kA'}", o["Is_kA"] == "T" or o["Is_kA"] * 1e3 >= ik))
    ok = all(alle) if alle else None
    if a["type"] == "gG" and graense and graense * 1e3 >= ik:    # fabrikantens prøvede grænse går forud for overslaget med I²t
        ok = True
    if ok and uklar:                                 # uafgjorte punkter må aldrig ende som et ja
        ok = None
        ud("Konklusion: kun selektivt, hvis de uafgjorte punkter ovenfor er i orden. Skriv ikke \"selektivt\", før de er slået op")
    else:
        ud("Konklusion: " + {True: "selektivt", False: f"højst delvist selektivt, op til ca. {kom(graense)} kA" if graense else "ikke (fuldt) selektivt", None: "kan ikke afgøres uden aflæste værdier"}[ok])
    return {"ok": ok}

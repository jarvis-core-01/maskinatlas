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
    if x == 0:
        return "0"
    n = max(0, d - 1 - math.floor(math.log10(abs(x))))
    s = f"{x:.{n}f}"
    return (s.rstrip("0").rstrip(".") if "." in s else s).replace(".", ",")


def pol(z, d=4):
    return f"{kom(abs(z), d)}∠{kom(math.degrees(cmath.phase(z)), 3)}°"


def vinkel(o, post=""):
    """Impedansvinkel i radianer fra 'vinkel' (grader), 'RX' eller 'cos'. None, hvis intet er opgivet."""
    if o.get("vinkel" + post) is not None:
        return math.radians(o["vinkel" + post])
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


class Ud:
    def __init__(self):
        self.linjer = []

    def __call__(self, tekst=""):
        self.linjer.append(tekst)

    def tjek(self, tekst, ok):
        self.linjer.append(f"  [{'OK' if ok else 'IKKE OK' if ok is not None else 'UAFGJORT'}] {tekst}")
        return ok


# ---------------------------------------------------------------- belastning
def last_stroem(b, un):
    """Kompleks strøm for én belastning: I, S eller P, med cos φ, virkningsgrad og samtidighedsfaktor."""
    c = b.get("cos", 1.0)
    fase1 = b.get("enfaset", False)
    u = un / W3 if fase1 else un * W3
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
    un = o.get("Un", 400)
    s = 0j
    ud("Belastningsstrøm (lagt sammen som vektorer):")
    for n, b in enumerate(o["laster"], 1):
        i = last_stroem(b, un)
        s += i
        ud(f"  {b.get('navn', n)}: {pol(i)} A")
    s *= o.get("sf", 1.0)
    phi = -cmath.phase(s)
    ud(f"  I_B = {pol(s)} A, cos φ = {kom(math.cos(phi))}" + (f" (fælles samtidighedsfaktor {kom(o['sf'])})" if o.get("sf") else ""))
    ud(f"  P = {kom(W3 * un * abs(s) * math.cos(phi) / 1e3, 4)} kW, S = {kom(W3 * un * abs(s) / 1e3, 4)} kVA")
    return {"IB": s}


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
    v = vinkel(n)
    if v is None:
        v = math.pi / 2
        D.note("Nettets vinkel er ikke opgivet; der er regnet med 90° (ren reaktans).")
    vmin = vinkel(n, "_min")
    vmin = v if vmin is None else vmin
    if n.get("Ik3_maks_kA") or n.get("Ik_min_kA"):
        imax, imin = tal(n, "Ik3_maks_kA", "Ik_min_kA"), tal(n, "Ik_min_kA", "Ik3_maks_kA")
        a = cmath.rect(un * cmaks / (W3 * imax * 1e3), v)
        b = cmath.rect(un * cmin / (W3 * imin * 1e3), vmin)
        ud(f"  Z_Q,min = U_n·c_maks/(√3·I_k3,maks) = {kom(un)}·{kom(cmaks)}/(√3·{kom(imax * 1e3, 5)}) = {pol(a * 1e3)} mΩ")
        ud(f"  Z_Q,maks = U_n·c_min/(√3·I_k,min) = {kom(un)}·{kom(cmin)}/(√3·{kom(imin * 1e3, 5)}) = {pol(b * 1e3)} mΩ")
        if n.get("Ik_min_kA") is None:
            D.note("Kun den største kortslutningsstrøm er opgivet; Z_Q,maks er regnet med den samme strøm og c_min.")
        return a, b
    if n.get("Sk_maks_MVA"):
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
    if k.get("pe_S") or k.get("pe_r"):
        rp, xp = D.rx(k.get("pe_mat", "Cu"), k.get("pe_S", S), k.get("pe_flex", False), 4, k.get("pe_r"), k.get("pe_x", 0.3))
        npe = k.get("pe_n", 1 if k.get("pe_faelles") else n)
        if k.get("pe_x") is None:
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
    wmin = wmaks = wfpe = 0j
    res = {}
    for e in o["dele"]:
        if "trafo" in e:
            z = trafo_z(e, un)
            n = e.get("antal", 1)
            zmin += z / n
            zmaks += z / (1 if e.get("min_en", True) else n)
            ud(f"Transformer {e['trafo']}: Z_T = U²·u_kr/S = {pol(z * 1e3)} mΩ" + (f"; {n} parallelle: Z_T/{n} ved største, én i drift ved mindste strøm" if n > 1 else ""))
        elif "kabel" in e:
            a, b, pe, (r, x, rp, xp) = kabel_z(e, rk)
            wmin += a
            wmaks += b
            wfpe += b + pe
            par = f"/{e['n']}" if e.get("n", 1) > 1 else ""
            ud(f"Kabel {e['kabel']}: {kom(e['S'])} mm² {e.get('mat', 'Cu')}, {kom(e['l'], 4)} m, r = {kom(r, 4)}, x = {kom(x)} Ω/km" + (f"; PE {kom(e['pe_S'])} mm² {e.get('pe_mat', 'Cu')}: r = {kom(rp, 4)}, x = {kom(xp)}" if e.get("pe_S") else ""))
            ud(f"  Z_W,min = l·(r + jx){par} = {pol(a * 1e3)} mΩ;  Z_W,maks = l·({kom(rk)}·r + jx){par} = {pol(b * 1e3)} mΩ;  Z_PE,maks = {pol(pe * 1e3)} mΩ")
        elif "tavle" in e:
            z3 = zmin + wmin
            if not abs(z3):
                raise ValueError(f"ingen impedans foran {e['tavle']}")
            z2, z1, ze = zmaks + wmaks, zmaks + 2 * wmaks, zmaks + wfpe
            t = dict(Ik3_maks=un * cmaks / (W3 * z3), Ik2_min=un * cmin / (2 * z2), Ik1_min=un * cmin / (W3 * z1), Ief_min=un * cmin / (W3 * ze), Zs=ze)
            t["Ik2_maks"] = t["Ik3_maks"] * W3 / 2
            rxf = z3.real / z3.imag if z3.imag else 99
            kappa = 1.02 + 0.98 * math.exp(-3 * rxf)
            t["ip"] = kappa * math.sqrt(2) * abs(t["Ik3_maks"])
            res[e["tavle"]] = t
            f = lambda i: f"{kom(abs(i) / 1e3, 4)} kA ∠{kom(math.degrees(cmath.phase(i)), 3)}°"
            ud(f"Tavle {e['tavle']}:")
            ud(f"  I_k3,maks = U_n·c_maks/(√3·|ΣZ_min|) = {f(t['Ik3_maks'])}   (ΣZ_min = {pol(z3 * 1e3)} mΩ)")
            ud(f"  I_k2,maks = √3/2·I_k3,maks = {f(t['Ik2_maks'])}")
            ud(f"  I_k2,min = U_n·c_min/(2·|ΣZ_maks|) = {f(t['Ik2_min'])}")
            ud(f"  I_k1,min (fase-nul) = U_n·c_min/(√3·|Z_net + 2·ΣZ_W,maks|) = {f(t['Ik1_min'])}")
            ud(f"  I_ef,min (fase-PE) = U_n·c_min/(√3·|Z_net + ΣZ_W + ΣZ_PE|) = {f(t['Ief_min'])}   (Z_s = {pol(ze * 1e3)} mΩ)")
            ud(f"  Stødstrøm i_p = κ·√2·I_k3,maks = {kom(kappa)}·√2·{kom(abs(t['Ik3_maks']) / 1e3)} = {kom(t['ip'] / 1e3)} kA (R/X = {kom(rxf)})")
        else:
            raise ValueError(f"ukendt del: {e}")
    return res


# ---------------------------------------------------------------- udløsestrøm for beskyttelsen
def udloesestroem(b, t_krav):
    """(I_a, forklaring): den strøm, der med sikkerhed kobler ud inden for t_krav sekunder."""
    ty = b["type"]
    if ty == "gG":
        return D.gg_stroem(b["In"], t_krav), f"{kom(b['In'])} A gG smelter med sikkerhed på højst {kom(t_krav)} s (standardens øvre grænse)"
    if ty == "MCB":
        f = D.MCB_KAR[b.get("kar", "C")][1]
        return f * b["In"], f"øvre grænse for {b.get('kar', 'C')}-karakteristik: {f}·I_n"
    if ty in ("MCCB", "MMS"):
        i = tal(b, "I_kort", "Ii")
        if i is None:
            raise ValueError(f"{ty}: opgiv I_kort, kortslutningsudløserens indstilling i A")
        tol = b.get("tolerance", 0.2)
        return (1 + tol) * i, f"kortslutningsudløseren {kom(i, 4)} A + {kom(100 * tol)} % tolerance"
    if ty == "RCD":
        return 5 * b["IdN_mA"] / 1000, "5·I_ΔN giver udkobling inden for tiderne i tabel 41.1"
    raise ValueError(f"ukendt beskyttelse {ty!r}: gG, MCB, MCCB, MMS eller RCD")


# ---------------------------------------------------------------- kabel med beskyttelse
def kabel(o, ud):
    un = o.get("Un", 400)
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
    if o.get("fra") and not o.get("Ik3_maks_kA"):
        o = dict(o, Ik3_maks_kA=o["fra"].get("Ik3_maks_kA"))
    if not o.get("Ik3_maks_kA"):
        o = dict(o, Ik3_maks_kA=0)
    # beskyttelse
    start, inr = bes.get("I_start"), bes.get("I_inrush")
    if ty == "gG":
        In = bes.get("In") or next(x for x in D.SIKRINGER if x >= ib_d - 1e-9 and x >= bes.get("mindst", 0))
        i_dim = In
        ud(f"Sikring: I_B = {kom(ib_d, 4)} A ≤ I_n → {kom(In)} A gG. gG opfylder betingelse 2 (I_2 ≤ 1,45·I_z).")
    elif ty == "MCB":
        kar = bes.get("kar", "C")
        lav, hoej = D.MCB_KAR[kar]
        krav = max(ib_d, (inr or 0) / lav, (start or 0) / 3)
        In = bes.get("In") or next(x for x in D.MCB if x >= krav - 1e-9)
        i_dim = In
        v = D.mcb_valg(In, o["Ik3_maks_kA"], o.get("laegmand", False)) if o.get("Ik3_maks_kA") else None
        if v:
            ud(f"Brydeevne: ABB {v[0]} har {'I_cn = ' + kom(v[1]) if o.get('laegmand') else 'I_cu = ' + kom(v[2])} kA ≥ I_k3,maks = {kom(o['Ik3_maks_kA'])} kA ({'lægmandsbetjent: I_cn, EN 60898' if o.get('laegmand') else 'industri: I_cu, EN 60947-2'})")
        ud(f"MCB: I_n ≥ I_B = {kom(ib_d, 4)} A" + (f", I_inrush/{lav} = {kom(inr / lav)} A" if inr else "") + (f", I_start/3 = {kom(start / 3)} A" if start else "") + f" → {kar}{kom(In)}")
        if inr and In * lav < inr - 1e-9:
            ud.tjek(f"indkoblingsstrøm {kom(inr)} A under nedre udløsegrænse {lav}·I_n = {kom(lav * In)} A", False)
    elif ty == "MCCB":
        In = tal(bes, "In_relae", "In")
        if not In:
            v = D.mccb_valg(ib_d, o.get("Ik3_maks_kA", 0), bes.get("ramme"))
            if not v:
                raise D.Mangler('kredsbryder: vælg ramme og relæ i kataloget, og skriv "In_relae"')
            In, res["afbryder"] = v[2], v
            ud(f"Kredsbryder: {v[0]}{v[3]} {kom(v[1])} med relæ I_n = {kom(In)} A, I_cu = {kom(v[4])} kA")
        trin = bes.get("L_trin", 0.04)
        L = bes.get("L") or max(bes.get("L_min", 0.4), math.ceil(ib_d / In / trin - 1e-9) * trin)
        L = round(L, 3)
        i_dim = L * In
        res["L"] = L
        ud(f"L-udløser: L ≥ I_B/I_n,relæ = {kom(ib_d, 4)}/{kom(In)} = {kom(ib_d / In)} → L = {kom(L)}, I_1 = L·I_n = {kom(i_dim, 4)} A (rundet op i trin på {kom(trin)})")
    elif ty == "MMS":
        v = D.mms_valg(ib, o.get("Ik3_maks_kA", 0)) if not bes.get("Ii") else None
        if v:
            bes.update(Ii=v["Ii"])
            ud(f"Motorværn: {v['navn']} ({kom(v['lo'])}–{kom(v['hi'])} A), I_i = {kom(v['Ii'], 4)} A, I_cs = {kom(v['Ics'])} kA")
        In, i_dim = ib, ib
        ud(f"Motorværnet indstilles på fuldlaststrømmen: I_1 = {kom(ib, 4)} A")
    elif ty == "ingen":
        In = i_dim = bes.get("In", ib_d)
        ud(f"Ingen overbelastningsbeskyttelse her; kablet dimensioneres efter {kom(i_dim, 4)} A")
    else:
        raise ValueError(f"ukendt beskyttelse {ty!r}")
    res.update(IB=i, In=In, I_dim=i_dim)
    # strækninger
    n = o.get("n", 1)
    S_v = o.get("S")
    valg = []
    for q, s in enumerate(o.get("straekninger", []), 1):
        ref = s.get("ref") or D.metode(s["metode"])[0]
        jord = ref in ("D1", "D2")
        temp = s.get("temp", 20 if jord else 30)
        k_t = s.get("kt") or D.kt(temp, iso, jord)
        antal = s.get("samlet", 1) + n - 1 - s.get("under30", 0)
        if s.get("ks") is not None:
            k_s, kilde = s["ks"], "opgivet"
        elif jord:
            k_s, kilde = D.ks_jord(ref, antal, s.get("afstand", "berørende"))
        elif antal <= 1 and "metode" not in s:
            k_s, kilde = 1.0, "én kreds"
        elif "metode" not in s:
            raise D.Mangler('samlet fremføring: skriv "metode" (nummer fra A.52.3) eller "ks" på strækningen')
        else:
            k_s, kilde = D.ks(s["metode"], antal, s.get("bakker", 1))
        k_m = s.get("ktm") or (D.ktm(ref, s.get("rho", 2.5)) if jord else 1.0)
        k_i = s.get("k_iso", 1.0)
        iso_t = "PVC" if jord and iso == "XLPE" and s.get("jord70", True) else iso
        fak = k_t * k_s * k_m * k_i * kh
        pr = n * (n if bes.get("pr_kabel") else 1)
        iz_min = i_dim * (n if bes.get("pr_kabel") else 1) / (fak * n)
        raek, tab = D.iz_raekke(ref, iso_t, bel, mat, s.get("Iz_tabel"))
        ud(f"Strækning {s.get('navn', q)}: referencemetode {ref}, {tab}")
        if iso_t != iso:
            ud("  XLPE i jord dimensioneres for 70 °C (PVC-tabellen), så jorden ikke tørrer ud")
            try:
                r90 = D.iz_raekke(ref, iso, bel, mat)[0]
                v90 = next((a for a, b in sorted(r90.items()) if b >= iz_min - 1e-9 and a >= (1.5 if mat == "Cu" else o.get("S_min", 16))), None)
                if v90:
                    ud(f"    (Ældre løsninger regner for 90 °C: det giver {kom(v90)} mm² med I_z = {kom(r90[v90])} A. Vælg det med \"jord70\": false.)")
            except D.Mangler:
                pass
        ud(f"  k_t({kom(temp)} °C) = {kom(k_t)}, k_s = {kom(k_s)} ({kilde})" + (f", k_tm = {kom(k_m)}" if jord else "") + (f", k_iso = {kom(k_i)}" if k_i != 1 else "") + (f", k_h = {kom(kh)}" if kh != 1 else "") + (f", {n} parallelle" if n > 1 else ""))
        ud(f"  I_z,min = {kom(i_dim, 4)}/({'·'.join(kom(x) for x in (k_t, k_s, k_m, k_i, kh) if x != 1) or '1'}{f'·{n}' if n > 1 and not bes.get('pr_kabel') else ''}) = {kom(iz_min, 4)} A pr. kabel")
        if S_v:
            iz = raek.get(float(S_v))
            if iz is None:
                raise D.Mangler(f"I_z for {kom(S_v)} mm² i {tab}")
            ud.tjek(f"valgt {kom(S_v)} mm²: I_z = {kom(iz)}·{kom(fak)} = {kom(iz * fak, 4)} A pr. kabel mod krav {kom(i_dim * (1 if bes.get('pr_kabel') else 1 / n), 4)} A", iz >= iz_min - 1e-9)
            valg.append((S_v, iz, fak))
        else:
            mindst = 1.5 if mat == "Cu" else o.get("S_min", 16)
            v = next(((a, b) for a, b in sorted(raek.items()) if a >= mindst and b >= iz_min - 1e-9), None)
            if not v:
                raise ValueError(f"intet tværsnit i {tab} klarer {kom(iz_min)} A; prøv n = {n + 1} parallelle kabler")
            ud(f"  → {kom(v[0])} mm² {mat} med I_z = {kom(v[1])} A")
            valg.append((v[0], v[1], fak))
    S = S_v or (max(v[0] for v in valg) if valg else None)
    if S is None:
        raise ValueError('opgiv "straekninger" eller "S"')
    S = float(S)
    res["S"] = S
    if len(valg) > 1:
        ud(f"Største tværsnit bestemmer: {kom(S)} mm²")
    # PE-leder
    pe_S, pe_mat = o.get("pe_S"), o.get("pe_mat", mat)
    if o.get("pe", "auto") != "ingen":
        krav = D.pe_tabel(S * (n if o.get("pe_faelles") else 1))
        if pe_mat != mat:
            k1, k2 = D.k_vaerdi(mat, iso), D.k_vaerdi(pe_mat, iso)
            ud(f"PE-leder: tabel 54.2 giver {kom(krav)} mm² {mat}; i {pe_mat}: k1/k2·S = {k1}/{k2}·{kom(krav)} = {kom(k1 / k2 * krav)} mm²")
            krav *= k1 / k2
        else:
            ud(f"PE-leder: mindst {kom(krav)} mm² {mat} (tabel 54.2)")
        if pe_S is None:
            pe_S = D.rund_op(krav)
        res["pe_S"] = pe_S
        ud(f"  → {kom(pe_S)} mm² {pe_mat}" + ("" if o.get("pe_separat") else ". Er PE en leder i kablet, har den fasens tværsnit; sådan er kortslutningen regnet her"))
    # kortslutning ved kabelenden
    l = o.get("l")
    if l and o.get("fra"):
        _ks_kontrol(o, ud, res, dict(kabel="W", S=S, mat=mat, l=l, n=n, flex=o.get("flex", False), r=o.get("r"), x=o.get("x"),
                                     pe_S=pe_S if o.get("pe_separat") else None, pe_mat=pe_mat, pe_x=o.get("pe_x"), pe_r=o.get("pe_r"),
                                     pe_faelles=o.get("pe_faelles")), bes, un, iso)
    if o.get("l_du") or (l and o.get("du_maks")):
        spaendingsfald(dict(Un=un, enfaset=o.get("enfaset", False), I=ib, cos=math.cos(cmath.phase(i)), l=o.get("l_du") or l, S=S, mat=mat,
                            flex=o.get("flex", False), n=n, r=o.get("r"), x=o.get("x"), maks=o.get("du_maks")), ud)
    return res


def _ks_kontrol(o, ud, res, k, bes, un, iso):
    """Kortslutning og fejlbeskyttelse for et kabel, der forsynes fra en tavle med kendt I_k3,maks og I_ef,min."""
    f, cmaks, cmin = o["fra"], o.get("c_maks", 1.1), o.get("c_min", 0.9)
    a, b, pe, _ = kabel_z(k, o.get("r_varm", 1.5))
    z3 = cmath.rect(un * cmaks / (W3 * f["Ik3_maks_kA"] * 1e3), vinkel(f) or 0) if f.get("Ik3_maks_kA") else None
    zm = cmath.rect(un * cmin / (W3 * f["Ik_min_kA"] * 1e3), vinkel(f, "_min") if vinkel(f, "_min") is not None else vinkel(f) or 0)
    if vinkel(f) is None and vinkel(f, "_min") is None:
        D.note("Vinklen på kortslutningsstrømmen i tavlen er ikke opgivet; nettets impedans er lagt til som ren modstand (giver den mindste strøm).")
    ief = un * cmin / (W3 * (zm + b + pe))
    ud("Kortslutning ved kablets ende:")
    ud(f"  Z_net,maks = {pol(zm * 1e3)} mΩ, Z_W,maks = {pol(b * 1e3)} mΩ, Z_PE,maks = {pol(pe * 1e3)} mΩ")
    ud(f"  I_ef,min = U_n·c_min/(√3·|Z_net + Z_W + Z_PE|) = {kom(abs(ief), 4)} A ∠{kom(math.degrees(cmath.phase(ief)))}°")
    res["Ief_min"] = ief
    if z3 is not None:
        res["Ik3_ende"] = un * cmaks / (W3 * (z3 + a))
        ud(f"  I_k3,maks ved enden = {kom(abs(res['Ik3_ende']) / 1e3, 4)} kA ∠{kom(math.degrees(cmath.phase(res['Ik3_ende'])))}°")
    i = abs(ief)
    t_krav = o.get("t_krav", 0.4 if o.get("gruppe") else 5)
    ty, In = bes["type"], res["In"]
    kf, S = D.k_vaerdi(k["mat"], iso), k["S"]
    kp, Sp = D.k_vaerdi(k["pe_mat"], iso), k["pe_S"] or S
    ks2 = min((kf * S) ** 2, (kp * Sp) ** 2)
    svag = f"({kf}·{kom(S)})²" if (kf * S) ** 2 <= (kp * Sp) ** 2 else f"({kp}·{kom(Sp)})² for PE-lederen"
    if ty == "gG":
        ts = bes.get("ts")
        if ts is None and D.kurver():
            import katalog
            t = katalog.tider(In, i, bes)
            if t:
                ud("  Smeltetid ved " + kom(i, 4) + " A: " + "; ".join(f"{n}: {kom(x)} s" for n, x in t))
                ts = max(x for _n, x in t)
        if ts is not None and bes.get("ts") is None:
            pass
        elif ts is None:
            ts = D.gg_tid(In, i)
            ud(f"  Smeltetid ved {kom(i, 4)} A: " + (f"højst {kom(ts)} s efter standardens øvre grænse; aflæs kurven, hvis opgaven vil have tiden" if ts else "over 5 s efter standardens øvre grænse; aflæs kurven"))
        else:
            ud(f"  Aflæst smeltetid ved {kom(i, 4)} A: {kom(ts)} s")
        tm = ks2 / i ** 2
        res.update(ts=ts, t_maks=tm)
        ud.tjek(f"kablet kan tåle strømmen: t_maks = {svag}/{kom(i, 4)}² = {kom(tm)} s ≥ {kom(ts)} s", None if ts is None else tm >= ts)
        res["fejl_ok"] = ud.tjek(f"fejlbeskyttelse: {kom(ts)} s ≤ {kom(t_krav)} s ({'gruppe' if t_krav < 1 else 'forsyningskreds'})", None if ts is None else ts <= t_krav)
    else:
        if ty == "MCCB" and not bes.get("I_kort"):
            udloeser_vindue(dict(In_relae=In, I_start=bes.get("I_start"), I_inrush=bes.get("I_inrush"), IB=abs(res["IB"]), Ik_min=i, trin=bes.get("S_trin", 0.5)), ud, res)
            bes["I_kort"] = res.get("I_kort")
        if ty in ("MCB", "MCCB", "MMS", "RCD") and (ty not in ("MCCB", "MMS") or tal(bes, "I_kort", "Ii")):
            ia, txt = udloesestroem(dict(bes, In=In), t_krav)
            res["Ia"] = ia
            res["fejl_ok"] = ud.tjek(f"fejlbeskyttelse: I_ef,min = {kom(i, 4)} A ≥ I_a = {kom(ia, 4)} A ({txt})", i >= ia)
            if not res["fejl_ok"] and ty == "MCB":
                andre = [q for q in ("B", "C", "K") if D.MCB_KAR[q][1] * In <= i]
                ud(f"    Udveje: {'karakteristik ' + '/'.join(andre) + ', ' if andre else ''}større tværsnit, kortere kabel eller RCD som fejlbeskyttelse")
        i2t = bes.get("I2t")
        if not i2t and D.kurver() and f.get("Ik3_maks_kA"):
            import katalog
            v = katalog.i2t_afbryder(ty, bes, In, f["Ik3_maks_kA"], res.get("afbryder"))
            if v:
                i2t = v[0]
                ud(f"  I²t ved {kom(f['Ik3_maks_kA'])} kA: {kom(i2t, 4)} A²s ({v[1]})")
        ud(f"  (k·S)² = {svag} = {kom(ks2, 4)} A²s")
        if i2t:
            ud.tjek(f"kablet er kortslutningsbeskyttet: I²t = {kom(i2t, 4)} ≤ (k·S)² = {kom(ks2, 4)} A²s", i2t <= ks2)
        else:
            ud("  Aflæs I²t for afbryderen ved I_k3,maks i kataloget, og sammenlign med (k·S)²")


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
    ud(f"  Mulige trin: {kom(a)}–{kom(b)}. Forslag midt i vinduet: {kom(v)}·I_n = {kom(v * In, 4)} A. Alle trin i vinduet er rigtige.")
    return res


# ---------------------------------------------------------------- fejlbeskyttelse
def fejl_tn(o, ud):
    """Kontrol af Z_s·I_a ≤ U_0 for en kreds i et TN-system."""
    u0, cmin = o.get("U0", 230), o.get("c_min", 0.9)
    iso = D.iso(o.get("isolering", "XLPE"))
    if o.get("Zs_mohm") is not None:
        zs = complex(o["Zs_mohm"] / 1e3)
    else:
        kraev(o, "Ik_min_kA", "l", "S")
        zn = cmath.rect(u0 * cmin / (o["Ik_min_kA"] * 1e3), vinkel(o) or 0)
        _a, b, pe, (r, x, rp, xp) = kabel_z(dict(o, mat=o.get("mat", "Cu")), o.get("r_varm", 1.5))
        if o.get("uden_x"):
            b, pe = complex(b.real), complex(pe.real)
        zs = zn + b + pe
        ud(f"Z_net,maks = U_0·c_min/I_k,min = {pol(zn * 1e3)} mΩ")
        ud(f"Z_W + Z_PE = l·({kom(o.get('r_varm', 1.5))}·({kom(r, 4)} + {kom(rp, 4)}) + j({kom(x)} + {kom(xp)})) = {pol((b + pe) * 1e3)} mΩ")
    ief = u0 * cmin / abs(zs)
    t = o.get("t_krav", 0.4 if o.get("gruppe", True) else 5)
    ia, txt = udloesestroem(o["beskyttelse"], t)
    ud(f"Z_s = {pol(zs * 1e3)} mΩ, I_ef,min = U_0·c_min/|Z_s| = {kom(ief, 4)} A")
    ud(f"Krav: udkobling på højst {kom(t)} s. I_a = {kom(ia, 4)} A: {txt}")
    ok = ud.tjek(f"I_ef,min = {kom(ief, 4)} A ≥ I_a = {kom(ia, 4)} A, dvs. |Z_s|·I_a = {kom(abs(zs) * ia)} V ≤ {kom(u0)}·{kom(cmin)} V", ief >= ia)
    if o["beskyttelse"]["type"] == "gG":
        ts = D.gg_tid(o["beskyttelse"]["In"], ief)
        ud("  Smeltetid efter standardens øvre grænse: " + (f"højst {kom(ts)} s" if ts else "over 5 s"))
        if not ok:
            ud("  Standardens grænse er på den sikre side. Aflæs fabrikantens kurve, før du skriver 'ikke ok'.")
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
    r["kredse"] = {}
    for g in o.get("kredse", []):
        _a, b, pe, _ = kabel_z(g, o.get("r_varm", 1.5))
        foed = kabel_z(o["foede"], o.get("r_varm", 1.5))[1] if o.get("foede") else 0
        zs = zn + foed + b + pe
        ia, txt = udloesestroem(g["beskyttelse"], g.get("t_krav", 0.4 if g.get("gruppe", True) else 5))
        nul = g.get("nul", False)
        zm = (u0 if nul else un) / (2 * ia)
        ud(f"2. fejl, {g.get('navn', 'kreds')} ({'nul fremført: 2·I_a·Z_s ≤ U_0' if nul else 'nul ikke fremført: 2·I_a·Z_s ≤ U'}): I_a = {kom(ia, 4)} A ({txt})")
        ok = ud.tjek(f"Z_s = {kom(abs(zs) * 1e3)} mΩ ≤ {kom(zm * 1e3)} mΩ", abs(zs) <= zm)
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
            ud(f"t_maks = (k·S/I)² = {kom(r['t'])} s" + (" (adiabatisk formel gælder op til 5 s)" if r["t"] > 5 else ""))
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
        zn = cmath.rect(un * cmin / (W3 * f["Ik_min_kA"] * 1e3), vinkel(f, "_min") if vinkel(f, "_min") is not None else vinkel(f) or 0)
        _a, b, pe, _ = kabel_z(dict(k, n=1), o.get("r_varm", 1.5))
        s1 = b + pe
        e = un * cmin / W3
        i_alle = e / (zn + s1 / n)
        ud(f"Fejl ved enden, alle {n} kabler inde: I_k1,min = {kom(abs(i_alle), 4)} A i alt, {kom(abs(i_alle) / n, 4)} A i hver sikring")
        r.update(Ik1_alle=abs(i_alle), Ik1_pr=abs(i_alle) / n, Ik2_alle=abs(un * cmin / (2 * (zn + b / n))))
        ud(f"  To-faset ved enden: I_k2,min = {kom(r['Ik2_alle'], 4)} A i alt, {kom(r['Ik2_alle'] / n, 4)} A i hver")
        i_en = e / (zn + s1)
        r["Ik1_en"] = abs(i_en)
        ud(f"Når kun ét kabel er tilbage (de andre sikringer er smeltet): I_k1,min = {kom(abs(i_en), 4)} A")
        if n > 1:
            z_om = b / (n - 1) + b                  # gennem de andre kabler og baglæns i det fejlramte
            r["Ik2_bag"] = abs(un * cmin / (2 * (zn + z_om)))
            r["Ik1_bag"] = abs(e / (zn + z_om + pe / (n - 1)))
            ud("Fejl lige efter sikringen på ét kabel. Dens egen sikring smelter hurtigt, og resten kommer baglæns gennem de andre:")
            ud(f"  tofaset: U_n·c_min/(2·|Z_net + Z_W/(n−1) + Z_W|) = {kom(r['Ik2_bag'], 4)} A ({kom(r['Ik2_bag'] / (n - 1), 4)} A i hver af de andre)")
            ud(f"  fase-PE: {kom(r['Ik1_bag'], 4)} A ({kom(r['Ik1_bag'] / (n - 1), 4)} A i hver af de andre)")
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
    g = o.get("maks")
    if g:
        ud.tjek(f"{kom(100 * du / u)} % ≤ {kom(g)} %", 100 * du / u <= g)
    return dict(dU=du, pct=100 * du / u)


def motorstart(o, ud):
    """Spændingen i tavlen og på motoren, mens den starter."""
    un = o.get("Un", 400)
    ist = cmath.rect(o["I_start"], -math.acos(o.get("cos_start", 0.3)))
    ioe = cmath.rect(o.get("I_oevrig", 0), -math.acos(o.get("cos_oevrig", 0.9)))
    zq = cmath.rect(un * o.get("c_maks", 1.1) / (W3 * o["Ik3_kA"] * 1e3), vinkel(o) or 0) if o.get("Ik3_kA") else 0j
    rd = o.get("r_drift", 1.0)
    z1 = kabel_z(o["foede"], rd)[1] if o.get("foede") else 0j
    z2 = kabel_z(o["motorkabel"], rd)[1] if o.get("motorkabel") else 0j
    dn, d1, d2 = (W3 * ((ist + ioe) * zq).real, W3 * ((ist + ioe) * z1).real, W3 * (ist * z2).real)
    ud(f"ΔU = √3·Re(I·Z): net {kom(dn)} V, forsyningskabel {kom(d1)} V, motorkabel {kom(d2)} V")
    ut, um = un - dn - d1, un - dn - d1 - d2
    ud(f"Spænding under start: tavle {kom(ut, 4)} V ({kom(100 * (dn + d1) / un)} % fald), motor {kom(um, 4)} V ({kom(100 * (un - um) / un)} % fald)")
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
    alle = []
    ik = (o.get("Ik3_maks_kA") or 0) * 1e3
    if a["type"] == "gG":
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
        if a.get("t2") is not None and b.get("t2") is not None:
            alle.append(ud.tjek(f"tid: t_2 for F1 = {kom(a['t2'])} s ≥ {kom(b['t2'])} + 0,1 s", a["t2"] >= b["t2"] + 0.1 - 1e-9))
        if a.get("I3") in (None, "OFF"):
            alle.append(ud.tjek("F1's momentanudløser I_3 er slået fra", True))
        else:
            alle.append(ud.tjek(f"F1's momentanudløser {kom(a['I3'], 4)} A ≥ 1,2·I_k3,maks = {kom(1.2 * ik, 4)} A", a["I3"] >= 1.2 * ik))
        if b.get("cutoff_kA"):
            ie = b["cutoff_kA"] * 1e3 / math.sqrt(2)
            gr = a["I3"] if a.get("I3") not in (None, "OFF") else a.get("I2")
            if gr:
                alle.append(ud.tjek(f"sikringens begrænsede strøm {kom(b['cutoff_kA'])}/√2 = {kom(ie / 1e3)} kA er under F1's udløser {kom(gr / 1e3)} kA", ie < gr))
    if o.get("Is_kA") is not None:
        alle.append(ud.tjek(f"fabrikantens tabel: selektiv op til {'fuld strøm (T)' if o['Is_kA'] == 'T' else kom(o['Is_kA']) + ' kA'}", o["Is_kA"] == "T" or o["Is_kA"] * 1e3 >= ik))
    ok = all(alle) if alle else None
    ud("Konklusion: " + {True: "selektivt", False: "ikke (fuldt) selektivt", None: "kan ikke afgøres uden aflæste værdier"}[ok])
    return {"ok": ok}

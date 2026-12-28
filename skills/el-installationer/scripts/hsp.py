"""Forsyningsanlæg på højspænding (typisk 10 kV): net, kabel, relæer, transformer, jordfejl og jording."""
import cmath
import math

import data as D
from regn import W3, kom, kraev, pol, trafo_z, vinkel

GP = [6.3, 10, 16, 20, 25, 31.5, 40, 50, 63, 80, 100, 125, 160, 200]
CT = [10, 15, 20, 25, 30, 40, 50, 60, 75, 100, 150, 200, 250, 300, 400, 500, 600, 750, 800, 1000, 1200, 1250, 1500, 2000, 2500, 3000]
TRAFO = [100, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150]


def par(a, b):
    return a * b / (a + b)


def foerste(liste, mindst):
    return next((x for x in liste if x >= mindst - 1e-9), None)


def anlaeg(o, ud):
    """Kortslutningsstrømme i stationen og på transformerens lavspændingsside samt relæindstillinger."""
    un = o.get("Un_kV", 10) * 1e3
    n, r = o["net"], {}
    cma, cmi = o.get("c_maks", 1.1), o.get("c_min", 1.0)
    va = vinkel(n)
    va = math.pi / 2 if va is None else va
    vi = vinkel(n, "_min")
    vi = va if vi is None else vi
    ud(f"Højspænding: U_n = {kom(un / 1e3)} kV, c_maks = {kom(cma)}, c_min = {kom(cmi)}")
    if n.get("Sk_maks_MVA"):
        s1 = n["Sk_maks_MVA"] * 1e6
        if n.get("Sk_min_MVA"):
            zq1, zq2 = cmath.rect(cma * un ** 2 / s1, va), cmath.rect(cmi * un ** 2 / (n["Sk_min_MVA"] * 1e6), vi)
        else:
            zq1 = zq2 = cmath.rect(un ** 2 / s1, va)
            D.note("Kun én kortslutningseffekt: c er ikke brugt på nettets impedans.")
        ik_hs = s1 / (W3 * un)
    else:
        kraev(n, "Ik3_maks_kA")
        ik_hs = n["Ik3_maks_kA"] * 1e3
        zq1, zq2 = cmath.rect(un * cma / (W3 * ik_hs), va), cmath.rect(un * cmi / (W3 * (n.get("Ik_min_kA") or n["Ik3_maks_kA"]) * 1e3), vi)
    ud(f"  Z_Q,min = {pol(zq1)} Ω, Z_Q,maks = {pol(zq2)} Ω; på samleskinnen I_k3,maks = {kom(ik_hs / 1e3, 4)} kA, I_k2,maks = {kom(ik_hs * W3 / 2e3, 4)} kA")
    r.update(Ik3_HS=ik_hs, Ik2_HS=ik_hs * W3 / 2)
    # kabel: radial eller ring
    k = o.get("kabel")
    zk = zl = zm = 0j
    ring = False
    if k:
        z = complex(k["r"], k.get("x", 0)) / k.get("n", 1)
        zk = k["l_km"] * z
        ring = bool(k.get("l_lang_km"))
        zl = k["l_lang_km"] * (complex(k["r_lang"], k.get("x_lang", 0)) / k.get("n", 1) if k.get("r_lang") else z) if ring else zk
        if abs(zl) < abs(zk):                        # det er impedansen, ikke længden, der afgør, hvilken vej der er kort
            zk, zl = zl, zk
        zm = par(zk, zl) if ring and k.get("ring_sluttet") else zk
        ud(f"  Kabel: korteste vej {pol(zk)} Ω" + (f", længste vej i ringen {pol(zl)} Ω" if ring else ""))
    r["Ik3_st"] = un * cma / (W3 * abs(zq1 + zm))
    r["Ik2_st"] = r["Ik3_st"] * W3 / 2
    r["Ik2_min_st"] = un * cmi / (2 * abs(zq2 + zl))
    r["Ik2_min_ring"] = un * cmi / (2 * abs(zq2 + zk + zl)) if ring else None
    mind = r["Ik2_min_ring"] or r["Ik2_min_st"]
    ud(f"Station: I_k3,maks = {kom(r['Ik3_st'] / 1e3, 4)} kA, I_k2,maks = {kom(r['Ik2_st'] / 1e3, 4)} kA, I_k2,min = {kom(r['Ik2_min_st'] / 1e3, 4)} kA" + (f", hele ringen: {kom(mind / 1e3, 4)} kA" if ring else ""))
    if k and k.get("Iz"):
        r["Iz"] = k["Iz"] * k.get("k", 1)
        ud(f"  Kablets strømværdi: {kom(k['Iz'])}·{kom(k.get('k', 1))} = {kom(r['Iz'], 4)} A")
    te = o.get("t_e", 0.1)
    # linjerelæ
    L = o.get("linjerelae")
    if L is not None:
        if not k:
            raise ValueError('"linjerelae" kræver "kabel" (r, x og længder), så strømmene for enden kan regnes')
        f = L.get("faktor", 0.75)
        graens = []
        for navn, ik1, ik in (("leder", k.get("Ik1s_leder_kA"), ik_hs), ("skærm", k.get("Ik1s_skaerm_kA"), r["Ik2_HS"])):
            if ik1:
                t = (ik1 * 1e3 / ik) ** 2 - te
                graens.append(t)
                r["t_maks_" + navn] = t
                ud(f"  Kablets {navn}: t_maks = (I_k1s/I_k)²·1 s − t_e = ({kom(ik1)}/{kom(ik / 1e3, 4)})² − {kom(te)} = {kom(t)} s")
        i2 = f * mind
        if L.get("I2_foran"):
            i2 = min(i2, f * L["I2_foran"])
        if L.get("t2_foran") is not None:
            graens.append(L["t2_foran"] - L.get("dt", 0.2))
        r["I2_maks"], r["t2_maks"] = i2, min(graens) if graens else None
        r["I2_maks_tid"] = min(f * mind, L.get("I2_foran") or 1e9)
        ud(f"  I>> ≤ {kom(f)}·I_k2,min = {kom(f * mind, 4)} A" + (f", t>> ≤ {kom(r['t2_maks'])} s" if graens else ""))
        if L.get("I2_foran"):
            ud(f"  Selektivt med relæet foran: helst I>> ≤ {kom(f)}·{kom(L['I2_foran'], 4)} = {kom(f * L['I2_foran'], 4)} A. Er tiden {kom(L.get('dt', .2))} s kortere end foran, er det nok, at I>> er lavere end {kom(L['I2_foran'], 4)} A, dvs. op til {kom(r['I2_maks_tid'], 4)} A")
        i1 = [x for x in (r.get("Iz"), f * L["I1_foran"] if L.get("I1_foran") else None) if x]
        if i1:
            r["I1_maks"] = min(i1)
            ud(f"  I> ≤ {kom(r['I1_maks'], 4)} A (kablets strømværdi" + (f" og {kom(f)}·I> foran" if L.get("I1_foran") else "") + ")")
        if L.get("I1"):
            ud.tjek(f"I> = {kom(L['I1'], 4)} A er højst {kom(r.get('I1_maks'), 4)} A", L["I1"] <= r["I1_maks"] + 1e-6 if r.get("I1_maks") else None)
            ud.tjek(f"I> = {kom(L['I1'], 4)} A er over den største belastning" + (f", {kom(L['IB'], 4)} A" if L.get("IB") else ': skriv den som "IB" (i en ring: hele ringen fra én side)'), L["I1"] >= L["IB"] if L.get("IB") else None)
        if L.get("t1"):
            g = L["t1_foran"] - L.get("dt", 0.2) if L.get("t1_foran") else None
            ud.tjek(f"t> = {kom(L['t1'])} s" + (f" er højst {kom(g)} s (kortere end relæet foran)" if g else ": skriv t1_foran, så bliver selektiviteten kontrolleret"), L["t1"] <= g + 1e-9 if g else None)
            if k.get("Ik1s_skaerm_kA") and L.get("I2"):
                h = (k["Ik1s_skaerm_kA"] * 1e3 / L["I2"]) ** 2 - te
                ud(f"    Skærmen tåler en strøm lige under I>> i mindst {kom(h)} s" + ("" if L["t1"] <= h else ". Formlen er på den sikre side over 5 s, men en kortere t> er bedre"))
        if L.get("I2"):
            tid = L.get("t2") is not None and L.get("t2_foran") is not None and L["t2"] <= L["t2_foran"] - L.get("dt", 0.2) + 1e-9
            ud.tjek(f"I>> = {kom(L['I2'], 4)} A er højst {kom(r['I2_maks_tid'] if tid else i2, 4)} A" + (" (tidsselektiv)" if tid else ""), L["I2"] <= (r["I2_maks_tid"] if tid else i2) + 1e-6)
        if L.get("t2") is not None and graens:
            ud.tjek(f"t>> = {kom(L['t2'])} s", L["t2"] <= r["t2_maks"] + 1e-9)
    # transformer
    t = o.get("trafo")
    if t:
        u1, u2 = t.get("U1_kV", un / 1e3) * 1e3, t.get("U2_kV", 0.4) * 1e3
        zt = trafo_z(dict(t, U2=u1), u1)
        tr, irt = u1 / u2, t["S_kVA"] * 1e3 / (W3 * u1)
        a = un * cma / (W3 * abs(zq1 + zm + zt))
        b = un * cmi / (W3 * abs(zq2 + zl + zt))
        r.update(IrT=irt, tr=tr, Ik3p_maks=a, Ik3p_min=b, Ik1p_min=b / W3, Ik3s_maks=a * tr, Ik3s_min=b * tr, IrT2=irt * tr)
        ud(f"Transformer: I_rT = {kom(irt, 4)} A (sekundær {kom(irt * tr, 4)} A), Z_T set fra højspændingssiden = {pol(zt)} Ω, omsætning {kom(tr, 4)}")
        ud(f"  Kortslutning på lavspændingssiden, set fra højspændingssiden: I'_k3,maks = {kom(a, 4)} A, I'_k3,min = {kom(b, 4)} A, I'_k1,min = I'_k3,min/√3 = {kom(b / W3, 4)} A")
        ud(f"  På lavspændingssiden: I_k3,maks = {kom(a * tr / 1e3, 4)} kA, I_k3,min = {kom(b * tr / 1e3, 4)} kA")
        nt = t.get("antal", 1)
        if nt > 1:
            r["Ik3s_skinne"] = un * cma / (W3 * abs(zq1 + zm + zt / nt)) * tr
            ud(f"  {nt} parallelle transformere: I_k3,maks på skinnen = {kom(r['Ik3s_skinne'] / 1e3, 4)} kA")
        be = t.get("beskyttelse")
        if be == "relae":
            lo = max(15 * irt, a)
            hi = min(x for x in (0.8 * t["I2_linje"] if t.get("I2_linje") else None, r["Ik2_min_st"]) if x)
            r.update(I1_T=1.2 * irt, I2_lo=lo, I2_hi=hi, t1_T=2 - te)
            ud(f"  Relæ: I> = 1,2·I_rT = {kom(1.2 * irt)} A, t> ≤ 2 s − t_e = {kom(2 - te)} s")
            ud(f"  I>> skal ligge mellem max(15·I_rT; I'_k3,maks) = {kom(lo, 4)} A og min(0,8·I>> på linjen; I_k2,min) = {kom(hi, 4)} A")
            ud.tjek("der er plads til en indstilling af I>>", lo < hi)
            ud.tjek(f"I'_k1,min = {kom(b / W3, 4)} A starter I>", b / W3 >= 1.2 * irt)
            ud(f"  Strømtransformer: primærstrøm mindst {kom(irt)} A → {foerste(CT, irt / 1.05)} A")
        elif be == "sikring":
            r.update(In_min=1.2 * irt, I_indkobling=12 * irt)
            forslag = [x for x in GP if 1.2 * irt - 1e-9 <= x <= 2.4 * irt][:3]
            r["sikring"] = t.get("sikring_In") or (forslag[0] if forslag else None)
            ud(f"  Sikring: I_n ≥ 1,2·I_rT = {kom(1.2 * irt)} A → {', '.join(kom(x) for x in forslag)} A. Indkobling: 12·I_rT = {kom(12 * irt)} A i 0,1 s må ikke smelte den")
            ud(f"  Aflæs i kurven, at den smelter på højst 2 s ved I'_k1,min = {kom(b / W3, 4)} A")
    if o.get("jordfejl"):
        r.update(jordfejl(dict(o["jordfejl"], Un_kV=un / 1e3), ud))
    j = o.get("jording")
    if j:
        r.update(jording(dict(j, Ik2=j.get("Ik2") or r["Ik2_st"], Ik1=j.get("Ik1") or r.get("Ik3s_maks")), ud))
    ka = o.get("koblingsanlaeg")
    if ka:
        krav = r["Ik3_st"] * math.sqrt(ka["t"] / ka.get("t_k", 1))
        z = zq1 + zm
        kap = 1.02 + 0.98 * math.exp(-3 * (z.real / z.imag if z.imag else 0.1))
        r.update(Ith_krav=krav, ip=kap * math.sqrt(2) * r["Ik3_st"])
        ud(f"Koblingsanlæg: nødvendig korttidsstrøm = I_k3·√(t/t_k) = {kom(krav / 1e3, 4)} kA i {kom(ka.get('t_k', 1))} s, i_p = {kom(r['ip'] / 1e3)} kA")
        if ka.get("Ith_kA"):
            ud.tjek(f"mærkekorttidsstrøm {kom(ka['Ith_kA'])} kA", ka["Ith_kA"] * 1e3 >= krav)
        if ka.get("Ip_kA"):
            ud.tjek(f"mærkestødstrøm {kom(ka['Ip_kA'])} kA", ka["Ip_kA"] * 1e3 >= r["ip"])
    return r


def jordfejl(o, ud):
    """Kapacitiv jordfejlstrøm, slukkespole og største jordingsmodstand."""
    un, r, ie = o.get("Un_kV", 10) * 1e3, {}, 0j
    if o.get("c0_uF_km"):
        xc = 1 / (2 * math.pi * 50 * o["l_km"] * o["c0_uF_km"] * 1e-6)
        ic = un / (W3 * xc)
        ie += 3j * ic
        r.update(XC0=xc, IC0=ic, I3C0=3 * ic)
        ud(f"Jordfejl: X_C0 = 1/(ω·c_0·l) = {kom(xc, 4)} Ω, I_C0 = U_n/(√3·X_C0) = {kom(ic)} A, 3·I_C0 = {kom(3 * ic, 4)} A (90° foran)")
        if o.get("I_rest_A") is not None:
            il = 3 * ic + o["I_rest_A"]
            xl = un / (W3 * il)
            r.update(IL=il, XL=xl, L=xl / (2 * math.pi * 50))
            ud(f"  Slukkespole med {kom(o['I_rest_A'])} A overkompensering: I_L = {kom(il, 4)} A, X_L = {kom(xl, 4)} Ω, L = {kom(r['L'])} H")
    for navn, std in (("I_eks_A", 90), ("I_L_A", -90)):
        if o.get(navn):
            ie += cmath.rect(o[navn], math.radians(o.get(navn.replace("_A", "_vinkel"), std)))
    if o.get("I_E_A"):
        ie = complex(o["I_E_A"])
    if abs(ie):
        f, u = o.get("F", 1), o.get("UTp", 80)
        r.update(IE=abs(ie), RE_maks=f * u / abs(ie))
        ud(f"  I_E = {pol(ie)} A, R_E,maks = F·U_Tp/I_E = {kom(f)}·{kom(u)}/{kom(abs(ie), 4)} = {kom(r['RE_maks'])} Ω")
    return r


def jording(o, ud):
    """Jordingslederens tværsnit: S = I/K·√(t/ln((Θf + β)/(Θi + β))), mindst 16 mm² Cu."""
    ln = math.log((o.get("slut", 300) + 234.5) / (o.get("start", 35) + 234.5))
    r = {}
    for navn, i, t, hv in (("BJ", o.get("Ik2"), o.get("t_BJ"), "beskyttelsesjord: I_k2 på højspændingssiden"),
                           ("DJ", o.get("Ik1"), o.get("t_DJ"), "driftsjord: I_k på lavspændingssiden")):
        if i and t:
            s = i / 226 * math.sqrt(t / ln)
            r["S_" + navn] = s
            ud(f"Jordingsleder, {hv}: S = {kom(i, 4)}/226·√({kom(t)}/{kom(ln, 4)}) = {kom(s)} mm² → {kom(D.rund_op(max(16, s)))} mm² Cu")
    return r


def trafovalg(o, ud):
    """Valg af størrelse, årligt tab og fordeling mellem to parallelle transformere."""
    r = {}
    if o.get("P_kW") or o.get("I_A"):
        s = o["P_kW"] / o.get("cos", 1) if o.get("P_kW") else W3 * o.get("U2", 400) * o["I_A"] / 1e3
        s /= o.get("belastning_maks", 1)
        r["S_min"], r["valg"] = s, foerste(TRAFO, s)
        ud(f"S_min = {kom(s, 4)} kVA → {r['valg']} kVA")
    if o.get("P0_kW") is not None and o.get("Pkr_kW") is not None and o.get("b") is not None:
        w0, wk = o["P0_kW"] * 8760, o["Pkr_kW"] * o["b"] ** 2 * o.get("timer", 8760)
        r.update(W0=w0, Wk=wk, W=w0 + wk)
        ud(f"Årligt tab: tomgang {kom(w0, 4)} kWh + kobber {kom(o['Pkr_kW'])}·{kom(o['b'])}²·{kom(o.get('timer', 8760), 4)} = {kom(wk, 4)} kWh → {kom(w0 + wk, 5)} kWh")
    if o.get("trafoer"):
        u = o.get("U2", 400)
        z = [trafo_z(t, u) for t in o["trafoer"]]
        y = sum(1 / q for q in z)
        r["fordeling"] = []
        for t, q in zip(o["trafoer"], z):
            i, irt = o["I_total_A"] / (q * y), t["S_kVA"] * 1e3 / (W3 * u)
            r["fordeling"].append((abs(i), abs(i) / irt))
            ud(f"  {kom(t['S_kVA'], 4)} kVA: {kom(abs(i), 4)} A = {kom(100 * abs(i) / irt)} % af mærkestrømmen")
    return r


def hsp_fald(o, ud):
    """Spændingsfald på et højspændingskabel med laster undervejs (redekam) og spændingen efter transformeren."""
    un = o.get("Un_kV", 10) * 1e3
    m = 0j
    if any(q.get("cos") is None for q in o["laster"]):
        D.note("cos φ mangler for mindst én last og er sat til 0,9.")
    for q in o["laster"]:
        i = q["I"] if q.get("I") is not None else q["S_kVA"] * 1e3 / (W3 * un)
        m += cmath.rect(i, -math.acos(q.get("cos", 0.9))) * q["l_km"]
    du = W3 * (m * complex(o["r"], o.get("x", 0)) / o.get("n", 1)).real
    ud(f"ΔU = √3·Re(ΣI·l·(r + jx)) = {kom(du, 4)} V = {kom(100 * du / un)} %")
    r = dict(dU=du)
    t = o.get("trafo")
    if t:
        u1, u2 = t.get("U1_kV", un / 1e3) * 1e3, t.get("U2_kV", 0.4) * 1e3
        i = cmath.rect(t.get("b", 1) * t["S_kVA"] * 1e3 / (W3 * u1), -math.acos(t.get("cos", 0.9)))
        dt = W3 * (i * trafo_z(dict(t, U2=u1), u1)).real
        r["U2"] = (o.get("U_kilde_kV", un / 1e3) * 1e3 - du - dt) * u2 / u1
        ud(f"  Fald i transformeren {kom(dt, 4)} V; U_2 = {kom(r['U2'], 4)} V, fasespænding {kom(r['U2'] / W3, 4)} V ({kom(100 * (r['U2'] / W3 - 230) / 230)} % fra 230 V)")
    return r


def tyngdepunkt(o, ud):
    """Bedste placering af en tavle eller transformer: energivægtet tyngdepunkt."""
    e = sum(p["E"] for p in o["punkter"])
    x, y = (sum(p[a] * p["E"] for p in o["punkter"]) / e for a in ("x", "y"))
    ud(f"X = Σ(x·E)/ΣE = {kom(x, 4)} m, Y = Σ(y·E)/ΣE = {kom(y, 4)} m")
    return dict(X=x, Y=y)

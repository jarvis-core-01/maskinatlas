"""Opslag i dine egne kurver og kataloger (mappen privat/). Kurverne interpoleres logaritmisk mellem aflæste punkter."""
import math
import os
import re
import sqlite3

import data as D
from regn import kom


def _kraev(navn):
    k = D.kurver().get(navn)
    if not k:
        raise D.Mangler(f"kurverne {navn!r} ligger ikke på denne maskine; aflæs fabrikantens kurve, og skriv den aflæste værdi ind i opgaven")
    return k


def _t(kv, k, d=None):
    return float(kv[k].replace(",", ".")) if k in kv else d


def er_d0(stoerrelse):
    return str(stoerrelse or "").upper().startswith("D")


def sikringer(In, fabrikat=None, type_="gG", U=500, stoerrelse=None):
    """Sikringer fra kataloget. stoerrelse er NH-størrelsen (000, 00, 0, 1, 2, 3, 4a) eller D01/D02/D03 (kun Siemens)."""
    fabrikat = fabrikat or ("Siemens" if er_d0(stoerrelse) else "ABB")
    alle = _kraev("abb_hrc" if fabrikat.upper() == "ABB" else "siemens")["sikringer"]
    r = [f for f in alle if f["In"] == In and f["type"] == type_ and (f.get("U") in (None, U)) and (f.get("familie") == "D0") == er_d0(stoerrelse)]
    if stoerrelse:
        s = str(stoerrelse).upper().replace("NH", "").strip()
        r = [f for f in r if s in f["size"].upper().replace(" ", "").split(",") or s == "D0"] or r
    return r


def smeltetid(f, I):
    return D.loglog(f["tI"], I) if f.get("tI") else None


def smeltestroem(f, t):
    return D.loglog([[b, a] for a, b in f["tI"]], t) if f.get("tI") else None


def cutoff(f, Ik):
    """Spidsværdien af den gennemslupne strøm [A] ved den prospektive strøm Ik [A eff]."""
    ub = (f.get("diag") or 2.3) * Ik
    if not f.get("cut"):
        return None
    v = D.loglog(f["cut"], Ik)
    return min(v, ub) if v else ub if Ik < f["cut"][0][0] else None


def _alle(In, bes):
    """(fabrikat, sikringer) for de fabrikater, der er kurver for. Uden fabrikat i opgaven gives både ABB og Siemens."""
    for fab, navn in (("ABB", "abb_hrc"), ("Siemens", "siemens")):
        if D.kurver().get(navn) and (bes.get("fabrikat") or fab).upper() == fab.upper():
            f = sikringer(In, fab, stoerrelse=bes.get("str")) or ([] if bes.get("str") else sikringer(In, fab, stoerrelse="D0"))
            if f:
                yield fab, f


def navn(fab, f):
    return f"{fab} {kom(f['In'])} A gG {'' if f.get('familie') == 'D0' else 'NH'}{f['size']}"


def tider(In, I, bes):
    """[(navn, smeltetid)] ved strømmen I. Er der flere størrelser, gives den langsomste."""
    ud = []
    for fab, fs in _alle(In, bes):
        t = [(x, f) for f in fs for x in [smeltetid(f, I)] if x]
        if t:
            x, f = max(t, key=lambda q: q[0])
            ud.append((navn(fab, f), x))
    return ud


def stroemme(In, t, bes):
    """[(navn, strøm)]: strømmen, der smelter sikringen på t sekunder. Er der flere størrelser, gives den største strøm."""
    ud = []
    for fab, fs in _alle(In, bes):
        i = [(x, f) for f in fs for x in [smeltestroem(f, t)] if x]
        if i:
            x, f = max(i, key=lambda q: q[0])
            ud.append((navn(fab, f), x))
    return ud


def samlet_i2t(In, bes, I=None):
    """[(navn, samlet I²t ved 400 V)]: det mest, sikringen slipper igennem. Er strømmen I for lille til, at den når at
    begrænse (smeltetid over 10 ms), er det I²·t plus lysbueenergien."""
    ud = []
    for fab, fs in _alle(In, bes):
        i = []
        for f in fs:
            if f.get("i2t"):
                x = f["i2t"]["pre"][1] if fab == "ABB" else f["i2t"]["op"][0]
                t = I and smeltetid(f, I)
                i.append((I ** 2 * t + x - f["i2t"]["pre"][0] if t and t > 0.01 else x, f))
        if i:
            x, f = max(i, key=lambda q: q[0])
            ud.append((navn(fab, f), x))
    return ud


def mcb_tid(kar, x):
    """(korteste, længste) udkoblingstid ved x·I_n fra kold tilstand. inf = kobler ikke sikkert ud, 0 = hurtigere end kurven."""
    b = _kraev("abb_mcb")["udlos"].get(kar)
    if not b:
        raise ValueError(f"ingen udløsekurve for {kar!r}")
    ud = []
    for q, vaelg in (("min", min), ("max", max)):
        p = b[q]
        # enkelte fejlaflæste punkter stikker langt op eller ned mellem to naboer; dem springes over
        p = [c for a, c, e in zip([p[0]] + p, p, p[1:] + [p[-1]]) if not (c[1] > 3 * max(a[1], e[1]) or c[1] < min(a[1], e[1]) / 3)]
        if x < p[0][0]:
            ud.append(math.inf)
        elif x > p[-1][0]:
            ud.append(0)
        else:                                        # på den lodrette del har samme strøm flere tider
            t = [y for z, y in p if abs(z / x - 1) < 0.004] + [y for y in [D.loglog(p, x)] if y]
            ud.append(vaelg(t))
    return tuple(ud)


def tidstekst(t):
    return "ikke sikkert" if t == math.inf else "under 0,01 s" if t < 0.01 else kom(t, 2 if t < 1 else 3) + " s"


def i2t_afbryder(ty, bes, In, ik_kA, valg=None):
    """(I²t, kilde) for ABB S200 og Tmax XT, hvis kurverne findes, ellers None."""
    if ty == "MCB" and D.kurver().get("abb_mcb"):
        t = next((v for k, v in D.kurver()["abb_mcb"]["i2t"].items() if bes.get("kar", "C") in k), None)
        n = t and next((q for q in sorted(t, key=float) if float(q) >= In), None)
        v = n and D.loglog(t[n], ik_kA * 1e3)
        return (v, f"ABB S200 {bes.get('kar', 'C')}{kom(In)}") if v else None
    ramme = bes.get("ramme_type") or (valg or [None])[0]
    if ty == "MCCB" and ramme and D.kurver().get("abb_mccb"):
        for n, k in D.kurver()["abb_mccb"]["i2t"]["415"].items():
            if n.split()[0] == ramme and not (ramme == "XT4" and ("V-X" in n) != ((valg or [0, 0, 0, "N"])[3] in ("V", "X"))):
                v = D.loglog(k["pts"], ik_kA)
                return (v * 1e6, f"ABB Tmax {n} ved 415 V") if v else None
    return None


def kurve_sikring(kv):
    if not kv.get("fabrikat") and not er_d0(kv.get("str")):
        for fab in ("ABB", "Siemens"):
            try:
                kurve_sikring(dict(kv, fabrikat=fab))
            except ValueError as e:
                print(e)
        return
    In, fab = _t(kv, "In"), kv.get("fabrikat") or "Siemens"
    fs = sikringer(In, fab, kv.get("type", "gG"), int(_t(kv, "U", 500)), kv.get("str"))
    if not fs:
        raise ValueError(f"ingen {fab}-sikring på {kom(In)} A med de valg")
    set_ = set()
    for f in fs:
        n = f"{fab} {kom(f['In'])} A {f['type']} {('NH' + f['size']) if not f.get('familie') or f['familie'] == 'NH' else f['size']}" + (f", {f['U']} V" if f.get("U") else "")
        l = []
        if "I" in kv:
            t = smeltetid(f, _t(kv, "I"))
            l.append(f"smeltetid ved {kom(_t(kv, 'I'), 4)} A: {kom(t) + ' s' if t else 'uden for kurven'}")
            if t and f.get("i2t"):
                s = _t(kv, "I") ** 2 * t
                lys = f["i2t"]["op"][0] - f["i2t"]["pre"][0]          # samlet energi ved 400 V minus smelteenergi
                l.append(f"smelteenergi dér I²·t = {kom(s)} A²s, med lysbueenergien ved 400 V lagt til ca. {kom(s + lys)} A²s")
        if "t" in kv:
            i = smeltestroem(f, _t(kv, "t"))
            l.append(f"smelter på {kom(_t(kv, 't'))} s ved {kom(i) + ' A' if i else 'uden for kurven'}")
        if "Ik_kA" in kv:
            c = cutoff(f, _t(kv, "Ik_kA") * 1e3)
            l.append(f"gennemsluppen spidsstrøm ved {kom(_t(kv, 'Ik_kA'))} kA: {kom(c / 1e3) + ' kA' if c else 'uden for kurven'}")
        if f.get("i2t"):
            p, o = f["i2t"]["pre"], f["i2t"]["op"]
            if fab.upper() == "ABB":
                l.append(f"smelteenergi {kom(p[0])} A²s; samlet I²t {kom(p[1])} A²s ved 400 V og {kom(o[1])} A²s ved 500 V" if f.get("U") == 500 else f"smelteenergi {kom(p[0])} A²s; samlet I²t {kom(o[1])} A²s ved 690 V")
            else:
                l.append(f"smelteenergi {kom(p[0])} A²s ved 1 ms og {kom(p[1])} A²s ved 4 ms; samlet I²t {kom(o[0])} A²s ved 400 V" + (f" og {kom(o[1])} A²s ved 500 V" if o[1] != o[0] else ""))
        tekst = "; ".join(l)
        if tekst not in set_:                       # samme kurve for flere størrelser skrives kun én gang
            set_.add(tekst)
            print(f"{n}: {tekst}")


def kurve_mcb(kv):
    m, kar, In = _kraev("abb_mcb"), kv.get("kar", "C").upper(), _t(kv, "In")
    if "x" in kv or "I" in kv:
        x = _t(kv, "x") or _t(kv, "I") / In
        a, b = mcb_tid(kar, x)
        print(f"ABB S200/S200M/S200P {kar}-karakteristik ved {kom(x, 4)}·I_n (kold, 30 °C): korteste udkoblingstid {tidstekst(a)}, længste {tidstekst(b)}")
    if "Ik_kA" in kv:
        gr = next((g for g in m["i2t"] if kar in g), None)
        t = m["i2t"][gr]
        n = f"{In:g}" if f"{In:g}" in t else next((q for q in sorted(t, key=float) if float(q) >= In), None)
        v = D.loglog(t[n], _t(kv, "Ik_kA") * 1e3) if n else None
        print(f"ABB S200 {kar}{kom(In)}: I²t ved {kom(_t(kv, 'Ik_kA'))} kA = {kom(v, 4) + ' A²s' if v else 'uden for kurven'}" + (f" (kurven for {n} A)" if n != f"{In:g}" else ""))
    if "sikring" in kv:
        for s, r in m["sel_tabel"].items():
            if s.replace("≤", "") == f"{In:g}" or (s.startswith("≤") and In <= float(s[1:])):
                print(f"ABB S200 B/C {kom(In)} A bag {kv['sikring']} A gG: selektiv op til {kom(r[kv['sikring']]) + ' kA' if kv['sikring'] in r else 'ikke i tabellen'}")


def kurve_mccb(kv):
    m = _kraev("abb_mccb")["i2t"]
    u, r = m[kv.get("U", "415")], kv.get("ramme", "").upper()
    if not any(n.split()[0] == r for n in u) or "Ik_kA" not in kv:
        raise ValueError(f"kurve mccb skal have Ik_kA og ramme, en af: {', '.join(sorted({n.split()[0] for n in u}))}")
    for n, k in u.items():
        if n.split()[0] == r:
            p = k["pts"]
            v = D.loglog(p, _t(kv, "Ik_kA"))
            print(f"ABB Tmax {n} ved {kv.get('U', '415')} V: I²t ved {kom(_t(kv, 'Ik_kA'))} kA = {kom(v * 1e6, 4) + ' A²s' if v else f'uden for kurven ({kom(p[0][0])}–{kom(p[-1][0])} kA). Under kurven begrænser afbryderen ikke; regn I²·t med udkoblingstiden'}")


NH = ["000", "00", "0", "1", "2", "3", "4", "4A"]


def _nh(din):
    """Størrelserne i en tekst som '000, 00', '0-2' eller '4, 4 a'."""
    ud = set()
    for d in din.upper().replace(" ", "").split(","):
        a, _, b = d.partition("-")
        ud |= set(NH[NH.index(a):NH.index(b) + 1]) if b else {d}
    return ud


def kurve_os(kv):
    fundet = False
    for t in _kraev("abb_os")["typer"]:
        din = t["sikringsstørrelse"].get("DIN") or ""
        if t["ac23"].get("415", t["ac23"].get("500", 0)) >= _t(kv, "In", 0) and din and (not kv.get("str") or kv["str"].upper().replace("NH", "") in _nh(din)):
            fundet = True
            k = next((q for q in t["kortslutning"] if q["U"] == 415), t["kortslutning"][0])
            print(f"ABB {t['bestilling'].get('DIN', t['id'])}: AC-23 {kom(t['ac23'].get('415', t['ac23'].get('500')))} A ved 415 V, sikringer NH {din}, "
                  f"største sikring gG/aM {k['maks_sikring_gG_aM']} A ved {k['ip_kA']} kA (spids {kom(k['ic_kA'])} kA), I_cw 1 s {kom(t.get('icw_1s_kA'))} kA")
    if not fundet:
        print("Ingen sikringslastadskiller i tabellen passer til de valg")


def kurve(a):
    """sikring In=100 [fabrikat=ABB|Siemens] [str=00] [U=500|690] [type=gG|aM] [I=1200] [t=5] [Ik_kA=10]
mcb In=16 kar=C [Ik_kA=6] [I=112] [x=7] [sikring=35]
mccb ramme=XT2 Ik_kA=20 [U=415]
os In=200 [str=1]"""
    f = {"sikring": kurve_sikring, "mcb": kurve_mcb, "mccb": kurve_mccb, "os": kurve_os}
    if not a or a[0] not in f:
        return print("Kurver:\n" + kurve.__doc__)
    kv = dict(x.split("=", 1) for x in a[1:] if "=" in x)
    kendt = {"sikring": ("In", "fabrikat", "str", "U", "type", "I", "t", "Ik_kA"), "mcb": ("In", "kar", "Ik_kA", "I", "x", "sikring"), "mccb": ("ramme", "Ik_kA", "U"), "os": ("In", "str")}[a[0]]
    ukendt = [x for x in a[1:] if x.split("=", 1)[0] not in kendt]
    if ukendt or not kv:
        raise ValueError(f"kurve {a[0]} kender kun {', '.join(kendt)}" + (f", ikke {', '.join(ukendt)}" if ukendt else ""))
    if a[0] == "mcb" and not {"I", "x", "Ik_kA", "sikring"} & set(kv):
        raise ValueError("kurve mcb skal have I (strøm i A), x (gange I_n), Ik_kA (så gives I²t) eller sikring (selektivitet)")
    f[a[0]](kv)


def _db():
    p = os.path.join(D.PRIVAT or "", "katalog.sqlite")
    if not D.PRIVAT or not os.path.exists(p):
        raise D.Mangler("kataloger og regelsæt er ikke gjort søgbare på denne maskine (se byg_privat.py)")
    return sqlite3.connect(f"file:{p}?mode=ro", uri=True)


def soeg(a):
    """soeg ord ord … [fil=navn]  finder sider;  soeg side fil=<navn> nr=<side>  skriver hele siden;  soeg filer"""
    if not a:
        return print(soeg.__doc__)
    c, kv = _db(), dict(x.split("=", 1) for x in a if "=" in x)
    ord_ = [x for x in a if "=" not in x]
    if ord_ == ["filer"]:
        for f, n in c.execute("SELECT fil, COUNT(*) FROM sider GROUP BY fil ORDER BY fil"):
            print(f"{n:5d} sider  {f}")
        return
    if ord_ == ["side"]:
        for nr in str(kv["nr"]).split(","):
            for f, t in c.execute("SELECT fil, tekst FROM sider WHERE fil LIKE ? AND side = ?", (f"%{kv['fil']}%", int(nr))):
                print(f"--- {f}, PDF-side {nr}\n{t}")
        return
    led = [re.sub(r'["*]', "", o) for o in ord_]
    q = "SELECT fil, side, snippet(sider, 2, '»', '«', ' … ', 28) FROM sider WHERE sider MATCH ?" + (" AND fil LIKE ?" if "fil" in kv else "") + " ORDER BY rank LIMIT 12"
    for bind in (" AND ", " OR "):
        m = bind.join(f'"{o}"' if re.search(r"[^\wæøåÆØÅ]", o) else f'"{o}"*' for o in led)
        r = c.execute(q, (m, f"%{kv['fil']}%") if "fil" in kv else (m,)).fetchall()
        if r:
            break
    for f, s, t in r:
        print(f"{f}, PDF-side {s}: {' '.join(t.split())}")
    print(f"({len(r)} sider{'; søgt på mindst ét af ordene' if bind == ' OR ' and len(led) > 1 else ''}. Se en hel side med: soeg side fil=… nr=…)" if r else "Ingen sider fundet. Prøv et andet ord eller et engelsk fagord, for katalogerne er mest på engelsk.")

"""Ordtjek før push (trin 10 i SKILL.md): ligger modellernes tekster for tæt på kilderne?

    python -I -X utf8 ordtjek.py hent <mappe> <model> [<model> ...]    henter kilderne, som modellerne linker til
    python -I -X utf8 ordtjek.py tjek <mappe> <model> [<model> ...]    sammenligner de danske og engelske tekster med dem

<mappe> skal ligge uden for repoet: kilderne er andres og må aldrig committes. En kilde, der ikke kan hentes, kan lægges
i <mappe>/kilder/ som <model>-<nr>.bin. Udskriften har to dele:
  FLAG                    7 ord i træk eller 25 % af en teksts 4-ordsfølger står i en kilde. Skal skrives om eller begrundes.
  LIGNER MEST I INDHOLD   de engelske sætninger, der deler flest sjældne ord med et sted i kilden. Fanger en omskrivning
                          eller oversættelse, som ordtjekket ikke ser. Læs dem selv; navne på dele og mål må gerne gå igen.
"""

import collections
import concurrent.futures as cf
import html
import json
import math
import re
import sys
import urllib.request
from pathlib import Path

if len(sys.argv) < 4 or sys.argv[1] not in ("hent", "tjek"):
    sys.exit(__doc__)
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
sys.path.insert(0, str(Path(__file__).resolve().parent / ".pylib"))      # PyMuPDF, se datablad.py
REPO = Path(__file__).resolve().parents[3]
W, M = Path(sys.argv[2]).resolve(), sys.argv[3:]
if REPO in (W, *W.parents):
    sys.exit("Mappen skal ligge uden for repoet: kilderne må ikke committes.")
K = W / "kilder"
K.mkdir(parents=True, exist_ok=True)
kilder = lambda m: sorted(set(re.findall(r"https?://[^'\"`\s]+", DA[m])))
DA = {m: (REPO / "src/komponenter" / f"{m}.ts").read_text("utf-8") for m in M}
EN = {m: json.loads((REPO / "src/komponenter/en" / f"{m}.json").read_text("utf-8")) for m in M}


def hent(job):
    navn, url = job
    try:
        q = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)", "Accept": "*/*"})
        with urllib.request.urlopen(q, timeout=45) as r:
            b = r.read()
        (K / (navn + ".bin")).write_bytes(b)
        return f"{navn} {len(b) // 1024} kB {b[:5]!r}"
    except Exception as e:
        return f"{navn} FEJL {type(e).__name__} {str(e)[:80]} {url}"


if sys.argv[1] == "hent":
    job = [(f"{m}-{i}", u) for m in M for i, u in enumerate(kilder(m))]
    with cf.ThreadPoolExecutor(8) as p:
        for x in p.map(hent, job):
            print(x, flush=True)
    sys.exit()


def tekst(p):
    c = p.with_suffix(".txt")
    if c.exists(): return c.read_text("utf-8")
    b = p.read_bytes()
    if b"%PDF-" in b[:1024]:
        import pymupdf
        t = "\n".join(s.get_text() for s in pymupdf.open(stream=b, filetype="pdf"))
    else:
        t = b.decode("utf-8", "replace"); t = re.sub(r"(?is)<(script|style).*?</\1>", " ", t); t = html.unescape(re.sub(r"<[^>]+>", " ", t))
    c.write_text(t, "utf-8", "replace"); return t
def ord_(t): return re.findall(r"[a-zæøåäöüßéèáó0-9]+", re.sub(r"-\s*\n\s*", "", t.lower().replace("\u00ad", "")))
def strenge_ts(s):
    s = re.sub(r"(?m)^\s*//.*$", "", s); u = []
    for m in re.finditer(r"'((?:[^'\\\n]|\\.)*)'|\"((?:[^\"\\\n]|\\.)*)\"|`((?:[^`\\]|\\.)*)`", s):
        x = m[1] or m[2] or m[3] or ""
        if len(x.split()) >= 4 and "http" not in x: u.append(x)
    return u
def strenge_js(o):
    if isinstance(o, str): return [o] if len(o.split()) >= 4 and "http" not in o else []
    if isinstance(o, dict): return [y for v in o.values() for y in strenge_js(v)]
    if isinstance(o, list): return [y for v in o for y in strenge_js(v)]
    return []
STOP = set("the a an of and to in is it for on with by at as be are or that this from which so when its not can than into has have but if will they their between through one two up down out over only also each other there more no it's used use".split())
def stam(w): return re.sub(r"(ings?|ed|es|s|ly|ion|ions)$", "", w) if len(w) > 4 else w
src = {}
ulaest = [m for m in M if not list(K.glob(f"{m}-*.bin"))]
for m in M:
    for i in range(len(kilder(m))):
        p = K / f"{m}-{i}.bin"
        try:
            src[p.stem] = ord_(tekst(p))
            if len(src[p.stem]) < 100: ulaest.append(f"{p.stem} (kun {len(src[p.stem])} ord, måske et scannet dokument eller en fejlside)")
        except Exception as e: ulaest.append(f"{p.stem} ({type(e).__name__}: {str(e)[:90]})")
print("ord pr. kilde:", {k: len(v) for k, v in src.items()})
idx = {}
for k, v in src.items():
    d = collections.defaultdict(list)
    for i in range(len(v)-3): d[tuple(v[i:i+4])].append(i)
    idx[k] = d
ST = {k: [stam(w) for w in v] for k, v in src.items()}
df = collections.Counter(w for v in ST.values() for w in set(v)); N = len(src)
def laengst(a, k):
    b, bedst, hvor = src[k], 0, 0
    for i in range(len(a)-3):
        for j in idx[k].get(tuple(a[i:i+4]), ()):
            n = 4
            while i+n < len(a) and j+n < len(b) and a[i+n] == b[j+n]: n += 1
            if n > bedst: bedst, hvor = n, i
    return bedst, " ".join(a[hvor:hvor+bedst])
flag = []; sem = []; antal = 0
for m in M:
    egne = [k for k in src if k.rsplit("-", 1)[0] == m]; top = []
    for sp in ("da", "en"):
        for s in (strenge_ts(DA[m]) if sp == "da" else strenge_js(EN[m])):
            a = ord_(s); antal += 1
            for k in src:
                n, x = laengst(a, k); q = [tuple(a[i:i+4]) for i in range(len(a)-3)]
                andel = sum(t in idx[k] for t in q) / len(q) if q else 0
                if n >= 5 and k in egne: top.append((n, sp, k, x))
                if n >= 7 or (andel >= .25 and len(q) >= 4): flag.append((m, sp, k, n, round(100*andel), x, s))
            if sp == "en":
                for sa in re.split(r"(?<=[.!?])\s+", s):
                    c = {stam(w) for w in ord_(sa)} - STOP
                    if len(c) < 6: continue
                    v = {w: math.log((N+1)/(df[w]+.5)) + .3 for w in c}; tot = sum(v.values()); B = int(1.8*len(ord_(sa)))+4
                    for k in egne:
                        st = ST[k]; bedst = (0, 0); cnt = collections.Counter(); sc = 0
                        for i, w in enumerate(st):
                            if w in v:
                                cnt[w] += 1; sc += v[w] if cnt[w] == 1 else 0
                            if i >= B and st[i-B] in v:
                                cnt[st[i-B]] -= 1; sc -= v[st[i-B]] if cnt[st[i-B]] == 0 else 0
                            if sc > bedst[0]: bedst = (sc, i)
                        if tot: sem.append((bedst[0]/tot, m, k, sa, " ".join(src[k][max(0, bedst[1]-B):bedst[1]+4])))
    top.sort(reverse=True); print("==", m, "kilder", len(egne), "| laengste faelles:", [(t[0], t[1], t[3]) for t in top[:3]])
print("tekster:", antal)
print("\nFLAG (7+ ord i traek eller 25 % af 4-ordsfoelger):", len(flag))
for f in flag: print(" *", f[0], f[1], f[2], f"{f[3]} ord, {f[4]} %", "|", f[5], "|", f[6][:260])
sem.sort(reverse=True); print("\nLIGNER MEST I INDHOLD:")
for x in [x for x in sem if x[0] >= .4][:60]: print(f" {x[0]:.2f} {x[2]} | VORES: {x[3][:260]} | KILDE: {x[4][:330]}")
if ulaest:      # et tjek må ikke melde rent, når det ikke har læst kilden
    sys.exit("\nIKKE TJEKKET, fordi kilden mangler eller ikke kan læses:\n - " + "\n - ".join(ulaest)
             + "\nMangler PyMuPDF, så installér det som beskrevet i datablad.py.")
print("\nAlle kilder er læst.")

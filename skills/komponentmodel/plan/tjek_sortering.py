"""Tjekker sortering.txt mod komponentlisten og skriver komponentplan.md.
data.json er komponentlistens data fra artefaktet "Komponenter i undervisningsmaterialet". Den ligger ikke i repoet,
fordi den indeholder stierne til skolefilerne.
Brug: python -I tjek_sortering.py data.json sortering.txt komponentplan.md"""
import collections
import json
import sys

data_path, spec_path, out_path = sys.argv[1:4]
D = json.load(open(data_path, encoding="utf-8"))
E = [e for e in D["entries"] if e.get("note") != "generelt"]
by_name = {e["name"]: e for e in E}

ANLAEG = {
    "PU": "Pumpeanlæg (eksamen: installation og drift)", "KV": "Kølevandssystem", "SO": "Smøreoliesystem", "BR": "Brændstofsystem",
    "SL": "Start- og trykluftsystem", "LU": "Ladeluft og udstødning", "DA": "Kedel- og dampanlæg",
    "KR": "Dampkraftværk", "GT": "Gasturbineanlæg", "KØ": "Køleanlæg og varmepumpe",
    "HY": "Hydraulikanlæg og styremaskine", "FV": "Ferskvandsproduktion", "LB": "Lænse-, ballast- og brandsystem",
    "FJ": "Fjernvarme", "RA": "Renseanlæg", "RG": "Røggasrensning", "EF": "Elforsyning om bord",
    "EI": "Elinstallation", "MS": "Motorstyring og frekvensomformerdrev", "FR": "Fremdrift og styring",
    "VE": "Ventilation",
}
SLAGS = {"model", "samme", "del", "anlaeg", "ikke3d"}
fejl = []
rows = []
seen = set()
cat = None
for nr, line in enumerate(open(spec_path, encoding="utf-8"), 1):
    line = line.rstrip("\n")
    if not line.strip() or line.startswith("# "):
        continue
    if line.startswith("## "):
        cat = line[3:]
        continue
    parts = line.split("|")
    if len(parts) != 5:
        fejl.append(f"linje {nr}: {len(parts)} felter: {line}")
        continue
    navn, slags, maal, anl, prio = parts
    if navn not in by_name:
        fejl.append(f"linje {nr}: ukendt navn {navn!r}")
    if navn in seen:
        fejl.append(f"linje {nr}: {navn!r} står to gange")
    seen.add(navn)
    if slags not in SLAGS:
        fejl.append(f"linje {nr}: ukendt slags {slags!r}")
    for a in filter(None, anl.split(",")):
        if a not in ANLAEG:
            fejl.append(f"linje {nr}: ukendt anlæg {a!r}")
    if slags == "anlaeg" and maal not in ANLAEG:
        fejl.append(f"linje {nr}: anlæg {maal!r} findes ikke")
    if slags == "model" and prio not in {"A", "B", "C", "findes"}:
        fejl.append(f"linje {nr}: model uden prioritet")
    if slags != "model" and (prio or anl):
        fejl.append(f"linje {nr}: kun modeller har anlæg og prioritet")
    rows.append(dict(navn=navn, slags=slags, maal=maal, anl=anl, prio=prio, cat=cat, e=by_name.get(navn)))

for n in by_name:
    if n not in seen:
        fejl.append(f"mangler i sorteringen: {n!r}")

models = {r["maal"]: r for r in rows if r["slags"] == "model"}
for r in rows:
    if r["slags"] in ("samme", "del"):
        for t in (x.strip() for x in r["maal"].split(";")):
            if t.startswith("Anlæg: "):
                if t[7:] not in ANLAEG:
                    fejl.append(f"{r['navn']}: ukendt anlæg {t}")
            elif t.startswith("Byggeklods"):
                pass
            elif t not in models:
                fejl.append(f"{r['navn']}: peger på {t!r}, som ikke er en model")

if fejl:
    print("\n".join(fejl))
    sys.exit(1)

# Saml pr. model
samme = collections.defaultdict(list)
dele = collections.defaultdict(list)
anl_dele = collections.defaultdict(list)
anl_navne = collections.defaultdict(list)
byggeklods = []
for r in rows:
    targets = [x.strip() for x in r["maal"].split(";")]
    if r["slags"] == "samme":
        for t in targets:
            samme[t].append(r["navn"])
    elif r["slags"] == "del":
        for t in targets:
            if t.startswith("Anlæg: "):
                anl_dele[t[7:]].append(r["navn"])
            elif t.startswith("Byggeklods"):
                byggeklods.append(r["navn"])
            else:
                dele[t].append(r["navn"])
    elif r["slags"] == "anlaeg":
        anl_navne[r["maal"]].append(r["navn"])

subj = D["subjects"]


def fag(names):
    c = collections.Counter()
    for n in names:
        for s in by_name[n]["subs"]:
            c[s] += 1
    return ", ".join(subj[s] for s, _ in c.most_common(2) if s not in ("andet", "engelsk", "vejl"))


def filer(names):
    docs = set()
    for n in names:
        docs.update(d[0] for d in by_name[n]["docs"])
    return len(docs)


cnt = collections.Counter(r["slags"] for r in rows)
out = []
w = out.append
w("# Komponentplan for maskinjournalen\n")
w(f"Komponentlisten fra undervisningsmaterialet ({len(rows)} konkrete komponenter) sorteret i fire slags. "
  "Bygget med `tjek_sortering.py` ud fra `sortering.txt`; hvert navn fra listen står præcis ét sted.\n")
w(f"- **Egen 3D-model:** {len(models)} modeller. {cnt['samme']} andre navne er samme model (anvendelse eller variant).")
w(f"- **Del af en model:** {cnt['del']} (label i modellen, et anlæg eller en byggeklods).")
w(f"- **Anlæg:** {len(ANLAEG)} anlæg, hvor modellerne sættes sammen ({cnt['anlaeg']} navne fra listen er anlæg).")
w(f"- **Ikke 3D:** {cnt['ikke3d']} (2D-figur, kredsløb eller begreb).\n")
w("Prioritet: **A** først (komponenter til BM6-portfolien: pumpeanlæg, hydraulik og pneumatik, renseanlæg og vedligehold), **B** derefter, **C** senere. *Findes* er allerede tegnet: "
  "centrifugalpumpen og tandhjulspumpen som egne komponenter, manometeret og den mekaniske tætning inde i "
  "centrifugalpumpen (de skal skilles ud som egne komponenter). Drøvleventilen i pumpen er en sædeventil og står under A.\n")
for p in ("findes", "A", "B", "C"):
    ms = [m for m, r in models.items() if r["prio"] == p]
    w(f"## Modeller, prioritet {p}\n" if p != "findes" else "## Modeller, der findes\n")
    w("| Model | Anlæg | Andre navne | Dele i listen | Fag | Filer |")
    w("|---|---|---|---|---|---|")
    for m in sorted(ms, key=lambda m: -filer([models[m]["navn"]] + samme[m])):
        r = models[m]
        names = [r["navn"]] + samme[m]
        an = ", ".join(ANLAEG[a] for a in r["anl"].split(",") if a)
        w(f"| {m} | {an} | {', '.join(x for x in names if x != m)} | {', '.join(dele[m])} | {fag(names)} | {filer(names)} |")
    w("")
w("## Anlæg\n")
w("| Anlæg | Modeller i anlægget | Navne fra listen | Simple dele, der tegnes i anlægget |")
w("|---|---|---|---|")
for k, v in ANLAEG.items():
    ms = sorted(m for m, r in models.items() if k in r["anl"].split(","))
    w(f"| {v} | {', '.join(ms)} | {', '.join(anl_navne[k])} | {', '.join(anl_dele[k])} |")
w("")
w("## Byggeklodser (tegnes med hjælperne i dele.ts)\n")
w(", ".join(byggeklods) + "\n")
w("## Ikke 3D\n")
w("| Navn | Bedre som |")
w("|---|---|")
for r in rows:
    if r["slags"] == "ikke3d":
        w(f"| {r['navn']} | {r['maal']} |")
open(out_path, "w", encoding="utf-8").write("\n".join(out) + "\n")
print("OK", len(rows), "navne;", dict(cnt), ";", len(models), "modeller;",
      collections.Counter(r["prio"] for r in models.values()))

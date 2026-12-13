"""Læs et datablad (PDF), så målene kan tages direkte fra producentens tegning.

Kør altid med -I, fordi PDF'en er hentet udefra:

    python -I datablad.py info  <pdf>
    python -I datablad.py tekst <pdf> <txt>                 hele teksten, med "===== side N =====" før hver side
    python -I datablad.py find  <pdf> <ord> [<ord> ...]     hvilke sider og linjer ordene står på
    python -I datablad.py side  <pdf> <side> <png> [--dpi N] [--klip x0 y0 x1 y1] [--gitter N]

Sider tælles fra 1, som i PDF-læseren. --klip er brøkdele af siden (0 til 1), fx --klip 0.5 0 1 0.5 for øverste
højre kvart. Billedet kan derefter åbnes med Read-værktøjet, så tegningen kan læses: Read kan ikke selv vise PDF-sider.
--gitter N tegner et tyndt gitter for hver N pixel med pixeltallet i kanten, så man kan aflæse, hvor på billedet
hjælpelinjerne til et mål står. Det giver tegningens målestok (pixel pr. mm) til overlay.py. Gitteret gemmes i
en kopi (<png> med -gitter i navnet); selve <png> er uden gitter og er den, overlay.py skal have.
"""

import sys
from pathlib import Path

# -I slår også PYTHONIOENCODING fra, og Windows-konsollen er ikke UTF-8: datablade har tegn som ▶ og ×.
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
sys.stderr.reconfigure(encoding="utf-8", errors="replace")

# PyMuPDF ligger ved siden af scriptet, så -I (der slår brugerens site-packages fra) ikke er et problem.
sys.path.insert(0, str(Path(__file__).resolve().parent / ".pylib"))
try:
    import pymupdf
except ImportError:
    sys.exit(
        "PyMuPDF mangler. Installér det én gang med:\n"
        f'  python -m pip install --target "{Path(__file__).resolve().parent / ".pylib"}" pymupdf'
    )

# Ord, der typisk står på de sider, man skal bruge: målskitser, snittegninger og styklister (engelsk, tysk, dansk).
SPOR = [
    "dimension", "dimensions", "maße", "abmessungen", "mål", "målskitse",
    "sectional", "sectional drawing", "cross-section", "schnitt", "snittegning",
    "parts list", "spare parts", "stückliste", "ersatzteil", "reservedel", "stykliste",
    "pos.", "item", "construction", "aufbau", "material",
]


def aaben(sti: str):
    p = Path(sti)
    if not p.is_file():
        sys.exit(f"Findes ikke: {p}")
    return pymupdf.open(p)


def info(pdf: str) -> None:
    d = aaben(pdf)
    m = d.metadata or {}
    print(f"Sider: {d.page_count}")
    for k in ("title", "author", "subject", "creator", "producer", "creationDate", "modDate"):
        if m.get(k):
            print(f"{k}: {m[k]}")
    # Hvilke sider ligner målskitser eller snittegninger?
    hits: dict[str, list[int]] = {}
    for i, side in enumerate(d, start=1):
        t = side.get_text().lower()
        for ord_ in SPOR:
            if ord_ in t:
                hits.setdefault(ord_, []).append(i)
    print("\nSider med typiske ord for målskitser, snittegninger og styklister:")
    for ord_, sider in hits.items():
        print(f"  {ord_!r}: {', '.join(map(str, sider[:30]))}{' …' if len(sider) > 30 else ''}")


def tekst(pdf: str, ud: str) -> None:
    d = aaben(pdf)
    dele = []
    for i, side in enumerate(d, start=1):
        dele.append(f"===== side {i} =====\n{side.get_text(sort=True)}")
    Path(ud).write_text("\n".join(dele), encoding="utf-8")
    print(f"{d.page_count} sider skrevet til {ud}")


def find(pdf: str, ord_: list[str]) -> None:
    d = aaben(pdf)
    soeg = [o.lower() for o in ord_]
    for i, side in enumerate(d, start=1):
        for linje in side.get_text(sort=True).splitlines():
            if any(o in linje.lower() for o in soeg):
                print(f"side {i}: {' '.join(linje.split())}")


def side_billede(pdf: str, nr: int, png: str, dpi: int, klip: list[float] | None, gitter: int = 0) -> None:
    d = aaben(pdf)
    if not 1 <= nr <= d.page_count:
        sys.exit(f"Siden findes ikke: {nr} (PDF'en har {d.page_count} sider)")
    side = d[nr - 1]
    r = side.rect
    omraade = None
    if klip:
        x0, y0, x1, y1 = klip
        omraade = pymupdf.Rect(r.x0 + x0 * r.width, r.y0 + y0 * r.height, r.x0 + x1 * r.width, r.y0 + y1 * r.height)
    pix = side.get_pixmap(dpi=dpi, clip=omraade)
    # Read-værktøjet skalerer store billeder ned; over ca. 2000 punkter forsvinder detaljerne. Brug så --klip.
    if max(pix.width, pix.height) > 2400:
        print(f"Advarsel: billedet er {pix.width}×{pix.height}. Brug --klip eller lavere --dpi for at kunne læse målene.")
    pix.save(png)
    print(f"Side {nr} gemt som {png} ({pix.width}×{pix.height})")
    if gitter:
        # Gitteret tegnes på siden i hukommelsen (filen røres ikke), så pixeltallene passer med <png> præcist.
        o = omraade or r
        skala = dpi / 72
        for i, px in enumerate(range(0, pix.width, gitter)):
            x = o.x0 + px / skala
            farve = (1, 0.2, 0.2) if i % 5 == 0 else (0, 0.6, 1)
            side.draw_line((x, o.y0), (x, o.y1), color=farve, width=0.3)
            side.insert_text((x + 1, o.y0 + 6), str(px), fontsize=5, color=(1, 0.2, 0.2))
        for i, py in enumerate(range(0, pix.height, gitter)):
            y = o.y0 + py / skala
            farve = (1, 0.2, 0.2) if i % 5 == 0 else (0, 0.6, 1)
            side.draw_line((o.x0, y), (o.x1, y), color=farve, width=0.3)
            side.insert_text((o.x0 + 1, y + 6), str(py), fontsize=5, color=(1, 0.2, 0.2))
        gsti = str(Path(png).with_name(Path(png).stem + "-gitter" + Path(png).suffix))
        side.get_pixmap(dpi=dpi, clip=omraade).save(gsti)
        print(f"Gitter for hver {gitter} pixel: {gsti}")


def main(a: list[str]) -> None:
    if len(a) < 2 or a[0] not in {"info", "tekst", "find", "side"}:
        sys.exit(__doc__)
    cmd, pdf = a[0], a[1]
    if cmd == "info":
        info(pdf)
    elif cmd == "tekst":
        if len(a) < 3:
            sys.exit("Brug: tekst <pdf> <txt>")
        tekst(pdf, a[2])
    elif cmd == "find":
        if len(a) < 3:
            sys.exit("Brug: find <pdf> <ord> [<ord> ...]")
        find(pdf, a[2:])
    else:
        if len(a) < 4:
            sys.exit("Brug: side <pdf> <side> <png> [--dpi N] [--klip x0 y0 x1 y1] [--gitter N]")
        rest = a[4:]
        dpi, klip, gitter = 110, None, 0
        while rest:
            if rest[0] == "--dpi" and len(rest) >= 2:
                dpi, rest = int(rest[1]), rest[2:]
            elif rest[0] == "--klip" and len(rest) >= 5:
                klip = [float(x) for x in rest[1:5]]
                if not all(0 <= x <= 1 for x in klip) or klip[0] >= klip[2] or klip[1] >= klip[3]:
                    sys.exit("--klip skal være x0 y0 x1 y1 mellem 0 og 1, med x0 < x1 og y0 < y1")
                rest = rest[5:]
            elif rest[0] == "--gitter" and len(rest) >= 2:
                gitter, rest = int(rest[1]), rest[2:]
            else:
                sys.exit(f"Ukendt valg: {rest[0]}")
        side_billede(pdf, int(a[2]), a[3], dpi, klip, gitter)


if __name__ == "__main__":
    main(sys.argv[1:])

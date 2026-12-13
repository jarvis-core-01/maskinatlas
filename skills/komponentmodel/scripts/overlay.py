"""Læg producentens tegning oven på modellen i samme målestok, så proportionerne kan sammenlignes direkte.

    python overlay.py <model.png> <model_px_pr_mm> <tegning.png> <tegning_px_pr_mm> <ud.png>
                      [--model-punkt X Y | --model-mm X Y --midt-mm MX MY] [--tegning-punkt X Y] [--spejl] [--drej GRADER]

model.png er galleriets <id>-forfra.png (ortografisk, lige forfra), og model_px_pr_mm står som pxPrMm i galleri.json.
tegning.png er snittegningen fra datablad.py side ... --gitter 50, og tegning_px_pr_mm måles på den: find et mål, der
står på tegningen (fx den samlede længde), aflæs pixel ved de to hjælpelinjer på gitteret, og del afstanden i pixel
med målet i mm.

Punkterne lægger et kendt sted oven i hinanden, fx akslens midte ved flangen: --model-punkt er pixel i model.png, og
--tegning-punkt er pixel i tegning.png. I stedet for --model-punkt kan punktet gives i modellens mm (verdens
koordinater divideret med enhedPrMm) med --model-mm, sammen med --midt-mm = forfraMidtMm fra galleri.json (kun x og y).
Uden punkter lægges billedernes midter oven i hinanden. --spejl vender tegningen
vandret, og --drej drejer den (mod uret), hvis den er tegnet fra den anden side eller lodret.

Resultatet viser modellen nedtonet med tegningens streger i magenta ovenpå. Åbn det med Read. Hvor stregerne ikke
følger modellens kanter, er der en afvigelse. Den gule streg nederst til venstre er ti mm, så afvigelsen kan
måles på billedet.
"""

import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
try:
    from PIL import Image, ImageDraw, ImageOps
except ImportError:
    sys.exit("Pillow mangler: python -m pip install pillow")


def main(a: list[str]) -> None:
    if len(a) < 5:
        sys.exit(__doc__)
    model_sti, model_skala, tegning_sti, tegning_skala, ud = a[0], float(a[1]), a[2], float(a[3]), a[4]
    rest = a[5:]
    mp = tp = None
    mmp = midt = None
    spejl = False
    drej = 0.0
    while rest:
        if rest[0] == "--model-punkt" and len(rest) >= 3:
            mp, rest = (float(rest[1]), float(rest[2])), rest[3:]
        elif rest[0] == "--model-mm" and len(rest) >= 3:
            mmp, rest = (float(rest[1]), float(rest[2])), rest[3:]
        elif rest[0] == "--midt-mm" and len(rest) >= 3:
            midt, rest = (float(rest[1]), float(rest[2])), rest[3:]
        elif rest[0] == "--tegning-punkt" and len(rest) >= 3:
            tp, rest = (float(rest[1]), float(rest[2])), rest[3:]
        elif rest[0] == "--spejl":
            spejl, rest = True, rest[1:]
        elif rest[0] == "--drej" and len(rest) >= 2:
            drej, rest = float(rest[1]), rest[2:]
        else:
            sys.exit(f"Ukendt valg: {rest[0]}")

    model = Image.open(model_sti).convert("RGB")
    tegning = Image.open(tegning_sti).convert("L")
    if tp is None:
        tp = (tegning.width / 2, tegning.height / 2)
    if mmp is not None:
        if midt is None:
            sys.exit("--model-mm kræver --midt-mm (forfraMidtMm fra galleri.json)")
        mp = (model.width / 2 + (mmp[0] - midt[0]) * model_skala, model.height / 2 - (mmp[1] - midt[1]) * model_skala)
    if mp is None:
        mp = (model.width / 2, model.height / 2)
    if spejl:
        tegning = ImageOps.mirror(tegning)
        tp = (tegning.width - tp[0], tp[1])
    # Tegningens mørke streger bliver en maske; baggrunden forsvinder.
    maske = tegning.point(lambda v: 255 if v < 140 else 0)
    if drej:
        w0, h0 = maske.size
        maske = maske.rotate(drej, expand=True, resample=Image.NEAREST)
        # Punktet flyttes med: drej om midten og forskyd til det nye, større billede.
        import math
        cx, cy = w0 / 2, h0 / 2
        v = math.radians(drej)
        dx, dy = tp[0] - cx, tp[1] - cy
        tp = (cx + dx * math.cos(v) + dy * math.sin(v) + (maske.width - w0) / 2,
              cy - dx * math.sin(v) + dy * math.cos(v) + (maske.height - h0) / 2)
    f = model_skala / tegning_skala
    maske = maske.resize((max(1, round(maske.width * f)), max(1, round(maske.height * f))), Image.LANCZOS)
    tp = (tp[0] * f, tp[1] * f)

    # Modellen nedtonet, så stregerne kan ses
    baggrund = Image.blend(model, Image.new("RGB", model.size, (255, 255, 255)), 0.35)
    lag = Image.new("RGB", maske.size, (230, 30, 200))
    ox, oy = round(mp[0] - tp[0]), round(mp[1] - tp[1])
    baggrund.paste(lag, (ox, oy), maske)

    # Målestok: en streg på ti mm i nederste venstre hjørne
    tegn = ImageDraw.Draw(baggrund)
    l = 10 * model_skala
    tegn.line([(20, baggrund.height - 20), (20 + l, baggrund.height - 20)], fill=(255, 255, 0), width=3)
    tegn.text((20, baggrund.height - 40), "10 mm", fill=(255, 255, 0))
    baggrund.save(ud)
    print(f"Gemt: {ud} ({baggrund.width}×{baggrund.height}); tegningen skaleret ×{f:.3f}")


if __name__ == "__main__":
    main(sys.argv[1:])

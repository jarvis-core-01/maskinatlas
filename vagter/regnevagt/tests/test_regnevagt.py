"""Tests af regnevagten: python -m pytest vagter/regnevagt/tests"""
import importlib.util
import json
import math
import subprocess
import sys
from pathlib import Path

import pytest

SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "regnevagt.py"
_spec = importlib.util.spec_from_file_location("regnevagt", SCRIPT)
rv = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(rv)


@pytest.fixture(autouse=True)
def egen_mappe(tmp_path, monkeypatch):
    monkeypatch.setenv("REGNEVAGT_MAPPE", str(tmp_path))


def kor(navn, **felter):
    return rv.haendelse(navn, {"session_id": "test", **felter})


def tur(prompt, koersler=(), svar=""):
    """En hel tur: prompten, kørslerne (kode, output) og svaret. Giver Stop-hookets svar."""
    kor("prompt", prompt=prompt)
    for kode, output in koersler:
        kor("vaerktoej", tool_name="Bash", tool_input={"command": kode},
            tool_response={"stdout": output, "stderr": "", "interrupted": False})
    return kor("stop", last_assistant_message=svar, stop_hook_active=False)


# ------------------------------------------------------------------ tal
@pytest.mark.parametrize("tekst, ventet", [
    ("12,5", 12.5), ("12.5", 12.5), ("1.234,5", 1234.5), ("1 234,5", 1234.5), ("1,234.5", 1234.5),
    ("1,2·10^5", 1.2e5), ("1,2 × 10^{-3}", 1.2e-3), ("1.2e5", 1.2e5), ("−4,5", -4.5),
    ("12{,}3", 12.3), ("12\\,345", 12345.0),
])
def test_tal_laeses(tekst, ventet):
    assert any(abs(v - ventet) <= 1e-9 * max(1, abs(ventet)) for v in rv.tal_i(tekst))


def test_tvetydigt_tal_har_begge_laesninger():
    assert {1234.0, 1.234} <= set(rv.tal_i("1.234"))
    assert {1234.0, 1.234} <= set(rv.tal_i("1,234"))


@pytest.mark.parametrize("tekst, ventet", [
    ("0,4631", [0.4631]),
    ("0.46305", [0.46305]),
    ("391.4663480000001", [391.4663480000001]),
    ("1.234.5678", []),             # ikke et tal: læses ikke som 1.234.567 og 8
])
def test_mange_decimaler_er_ikke_tusinder(tekst, ventet):
    if ventet:
        assert rv.tal_i(tekst) == ventet
    else:
        assert 1234567.0 not in rv.tal_i(tekst)


def test_tre_gange_hundrede_er_ikke_en_eksponent():
    assert {3.0, 100.0} <= set(rv.tal_i("3 · 100 = 300"))
    assert 1.2e5 in rv.tal_i("1,2 · 10^5") and 1.2e5 in rv.tal_i("1,2·10⁵")


def test_resultater_efter_lighedstegn_og_cirka():
    svar = "Q = m·c·ΔT = 2,5 · 4,18 · 15 = **156,8 kW**, og $\\Delta T_{lm} \\approx 39{,}2$ K, η ≈ ca. 0,87."
    fundet = [(s, None if st is None else round(st, 2)) for s, _, st, _ in rv.resultater(svar)]
    # 2,5 står foran en regneoperator: starten på et regnestykke, ikke et resultat
    assert fundet == [("156,8", 156.75), ("39,2", None), ("0,87", None)]


def test_sma_hele_tal_og_kode_er_ikke_resultater():
    svar = "Der er n = 2 pumper.\n```python\nP = 15234.5\n```\nog `x = 99.9`."
    assert rv.resultater(svar) == []


@pytest.mark.parametrize("tekst, ventet", [
    ("56,2 − 34,8", 21.4),
    ("√3 · 137", math.sqrt(3) * 137),
    (" (31,3 − 23,5) / ln(31,3/23,5) ", 7.8 / math.log(31.3 / 23.5)),
    ("\\frac{7,8}{\\ln(31,3/23,5)}", 7.8 / math.log(31.3 / 23.5)),
    ("6.850 kg/h · (2.778,1 − 441,6) kJ/kg", 6850 * (2778.1 - 441.6)),
    ("4,37 kg/s · 4,186 kJ/(kg·K) · 21,4 K", 4.37 * 4.186 * 21.4),
    ("391 466 W / (2 740 W/(m²·K) · 27,21 K)", 391466 / (2740 * 27.21)),
    ("10,378 / 73,8 %", 10.378 / 0.738),
    ("3 · 137² · 0,0431", 3 * 137 ** 2 * 0.0431),
    ("96.324 kWh · 1,87 kr./kWh", 96324 * 1.87),
    ("293 · (8,5/1,013)^(0,32/1,32)", 293 * (8.5 / 1.013) ** (0.32 / 1.32)),
    ("**152 − 140 · exp(−7200/27178)**", 152 - 140 * math.exp(-7200 / 27178)),
    ("ca. 4,37 x 4,186", 4.37 * 4.186),
])
def test_regnestykke_regnes_efter(tekst, ventet):
    assert rv.regnestykke(tekst) == pytest.approx(ventet, rel=1e-9)


@pytest.mark.parametrize("tekst", ["P_aksel / η_m", "87,4", "ρ·g·Q·H", "12,34 og B", "__import__('os')", "2 ** 999"])
def test_ikke_et_regnestykke(tekst):
    assert rv.regnestykke(tekst) is None


def test_tal_foran_en_operator_er_ikke_et_resultat():
    fundet = rv.resultater("ΔU = √3 · 137 · 0,04 = 237,29 · 0,04 = 9,49 V")
    assert [(s, round(st, 3)) for s, _, st, _ in fundet] == [("9,49", 9.492)]
    # også med en enhed mellem tallet og operatoren
    fundet = rv.resultater("A = Q / (k·LMTD) = 391.474 W / (2740 · 27,21) ≈ 5,25 m²")
    assert [s for s, *_ in fundet] == ["5,25"]


@pytest.mark.parametrize("linje, ventet, hel", [
    ("- Olie: 423,07 × 5.200 ≈ 2.200.000 kg", 423.07 * 5200, False),
    ("Den samlede virkningsgrad er 0,738 · 0,927 ≈ 68,4 %.", 0.738 * 0.927, False),
    ("Det isentropiske COP er 143,5/27,3 = 5,26", 143.5 / 27.3, False),
    ("ΔT = 56,2 − 34,8 = 21,4 K", 56.2 - 34.8, True),
])
def test_regnestykke_bag_tekst(linje, ventet, hel):
    (_, _, st, h), = rv.resultater(linje)
    assert st == pytest.approx(ventet) and h == hel


def test_hale_begynder_ikke_midt_i_et_udtryk():
    (_, _, st, _), = rv.resultater("Q = m · 4,186 · 21,4 = 391,5 kW")
    assert st is None


def test_praecision_og_omregning():
    assert rv.passer(15.2, 1, [15234.567])          # W til kW, 15,2 kW
    assert rv.passer(160.0, -1, [156.8])            # 160 er rundet til tiere
    assert rv.passer(87.6, 1, [0.8763])             # brøk til procent
    assert not rv.passer(156.8, 1, [158.3])         # forkert på første decimal
    assert not rv.passer(157.0, 0, [160.0])


# ------------------------------------------------------------------ hele ture
def test_svar_uden_resultater_gaar_igennem():
    assert tur("Hvad er en LMTD?", svar="Det er den logaritmiske middeltemperaturdifferens.") is None


def test_regnet_i_hovedet_stoppes_paa_dansk():
    ud = tur("Regn effekten: 50 m³/h og 30 m løftehøjde, η = 0,7.", svar="P = ρ·g·Q·H/η ≈ 5,84 kW.")
    assert ud["decision"] == "block"
    assert "5,84" in ud["reason"] and "ikke kørt nogen beregning" in ud["reason"]


def test_regnet_med_kode_gaar_igennem():
    kode = "print(1000*9.81*50/3600*30/0.7)"
    ud = tur("Regn effekten: 50 m³/h og 30 m løftehøjde, η = 0,7.", [(kode, "5839.285714285714\n")],
             "P = ρ·g·Q·H/η ≈ 5,84 kW.")
    assert ud is None


def test_regnestykke_i_svaret_gaar_igennem_uden_kode():
    assert tur("Regn ΔT.", svar="ΔT = 56,2 − 34,8 = 21,4 K, og LMTD = (31,3 − 23,5) / ln(31,3/23,5) = 27,2 K.") is None
    assert tur("Regn LMTD.", svar="$LMTD = \\frac{31{,}3 - 23{,}5}{\\ln(31{,}3/23{,}5)} \\approx 27{,}2$ K") is None


def test_forkert_regnestykke_meldes_med_det_rigtige_tal():
    ud = tur("Regn ΔT.", svar="ΔT = 56,2 − 34,8 = 21,5 K")
    assert ud["decision"] == "block"
    assert "21,5 (giver 21,4" in ud["reason"] and "giver noget andet" in ud["reason"]


def test_regnestykke_bag_tekst_og_omregning_gaar_igennem():
    svar = ("- Olie: 423,07 × 5.200 ≈ 2.200.000 kg, dvs. ca. 2.200 ton/år.\n"
            "- P_tab = 3 · I² · R = 3 · 137² · 0,0431 ≈ 2,42 kW.\n"
            "Den samlede virkningsgrad er 0,738 · 0,927 ≈ 68,4 %.")
    assert tur("Regn.", svar=svar) is None


def test_efterregnet_resultat_er_kendt_senere_i_svaret():
    svar = ("Qk = 0,331 · 181,95 = 60,23 kW (kontrol: Q_e + P = 60,23 kW).\n"
            "Brændsel: 16.005.025 / 0,887 = 18.044.000 kJ/h (≈ 5.012 kW).")
    assert tur("Regn.", svar=svar) is None


def test_hale_med_forkert_tal_meldes_uden_giver():
    ud = tur("Regn.", svar="- Olie: 423,07 × 5.200 ≈ 2.300.000 kg")
    assert "2.300.000" in ud["reason"] and "(giver" not in ud["reason"]


def test_punkt_i_liste_er_ikke_et_fortegn():
    assert rv.ikke_regnet("- 56,2 − 34,8 = 21,4 K", {}) == []
    assert rv.ikke_regnet("* 10,5 + 5,5 = 16,0", {}) == []
    assert rv.ikke_regnet("- 56,2 − 34,8 = 21,5 K", {}) == [("21,5", "21,40")]


@pytest.mark.parametrize("svar", [
    "Pris: 200 + 15 % = 230 kr.",            # procent af et tal, ikke 200 + 0,15
    "2x + 3 = 11",                            # en ligning
    "cp = 1.005 · 196,5 = 197,5 kJ/kg",       # 1.005 kan være 1005 på dansk
])
def test_tvivlsomme_stykker_meldes_ikke_som_forkerte(svar):
    assert all(g is None for _, g in rv.ikke_regnet(svar, {}))


def test_procent_minus_procent_regnes_stadig_efter():
    assert rv.ikke_regnet("η = 100 % − 26,2 % = 73,8 %", {}) == []


@pytest.mark.parametrize("svar", ["x = " + "9" * 400, "x = 1" + "0" * 400, "y = 1,5·10^" + "9" * 5000])
def test_kaempetal_vaelter_ikke_vagten(svar):
    rv.ikke_regnet(svar, {})
    rv.tal_i(svar)


def test_input_og_omregning_af_input_er_ikke_resultater():
    ud = tur("Flowet er 50 m³/h.", svar="Q = 50 m³/h = 0,0139 m³/s.")
    assert ud is None


def test_konstant_i_koden_taeller():
    ud = tur("Vandflow 2,5 kg/s opvarmes 15 K.", [("cp = 4.18\nprint(2.5*cp*15)", "156.75\n")],
             "Med c = 4,18 kJ/(kg·K) giver det Q = 156,8 kW.")
    assert ud is None


def test_med_kode_stoppes_kun_forkerte_regnestykker():
    kode = [("print(2.5*4.18*15)", "156.75\n")]
    ud = tur("Vandflow 2,5 kg/s opvarmes 15 K. Regn effekten.", kode, "Q = 2,5 · 4,18 · 15 = 165,8 kW.")
    assert ud["decision"] == "block" and "165,8 (giver 156,75)" in ud["reason"]
    assert "ikke kørt nogen beregning" not in ud["reason"]
    # Et tal, vagten ikke kan regne efter, går igennem, når der er kørt kode, også et forkert afskrevet tal.
    # Det er prisen for færre falske alarmer (se README).
    assert tur("Vandflow 2,5 kg/s opvarmes 15 K.", kode, "Q = 165,8 kW og ΔT_lm = 21,4 K.") is None


def test_engelsk_prompt_giver_engelsk_besked():
    ud = tur("Pump power for 50 m3/h at 30 m head, efficiency 0.7?", svar="P = 5.84 kW")
    assert "calculation guard" in ud["reason"]


def test_prompten_gemmes_ikke():
    hemmelig = "Kunden hedder Hansen. Pumpen giver 50 m3/h ved 30 m. Regn effekten."
    kor("prompt", prompt=hemmelig)
    d = rv.laes(rv.tilstand_sti("test"))
    assert "Hansen" not in json.dumps(d, ensure_ascii=False)
    assert d["dansk"] is True and 50.0 in d["givet"]
    # Beskeden følger stadig promptens sprog, selv om prompten ikke er gemt
    ud = kor("stop", last_assistant_message="P = 5.84 kW", stop_hook_active=False)
    assert "Regnevagten" in ud["reason"]


def test_hvert_tal_meldes_en_gang_og_hoejst_to_stop():
    ud1 = tur("Regn det.", svar="A = 12,34 og B = 56,78")
    assert ud1 and "12,34" in ud1["reason"]
    # Samme tal igen: meldt én gang, så svaret går igennem
    assert kor("stop", last_assistant_message="A = 12,34 og B = 56,78", stop_hook_active=True) is None
    assert kor("stop", last_assistant_message="C = 91,23", stop_hook_active=True)["decision"] == "block"
    # Tredje stop i samme tur: går igennem
    assert kor("stop", last_assistant_message="D = 45,67", stop_hook_active=True) is None


def test_ny_tur_nulstiller_stop_men_husker_resultater():
    tur("Regn det.", [("print(12.34)", "12.34\n")], "A = 12,34")
    assert tur("Og hvad var A?", svar="A = 12,34, som før.") is None


def test_script_svarer_json_og_fejler_aldrig(tmp_path):
    def proc(navn, data):
        return subprocess.run([sys.executable, str(SCRIPT), navn], input=data, capture_output=True, timeout=30)

    p = proc("prompt", json.dumps({"session_id": "s1", "prompt": "Regn det."}).encode())
    assert p.returncode == 0 and p.stdout == b""
    p = proc("stop", json.dumps({"session_id": "s1", "last_assistant_message": "P = 5,84 kW"}).encode())
    assert p.returncode == 0 and json.loads(p.stdout)["decision"] == "block"
    p = proc("stop", b"dette er ikke json")
    assert p.returncode == 0 and p.stdout == b""

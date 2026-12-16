"""Tests af regnevagten: python -m pytest vagter/regnevagt/tests"""
import importlib.util
import json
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


def test_resultater_efter_lighedstegn_og_cirka():
    svar = "Q = m·c·ΔT = 2,5 · 4,18 · 15 = **156,8 kW**, og $\\Delta T_{lm} \\approx 39{,}2$ K, η ≈ ca. 0,87."
    fundet = [s for s, _ in rv.resultater(svar)]
    assert fundet == ["2,5", "156,8", "39,2", "0,87"]


def test_sma_hele_tal_og_kode_er_ikke_resultater():
    svar = "Der er n = 2 pumper.\n```python\nP = 15234.5\n```\nog `x = 99.9`."
    assert rv.resultater(svar) == []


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


def test_input_og_omregning_af_input_er_ikke_resultater():
    ud = tur("Flowet er 50 m³/h.", svar="Q = 50 m³/h = 0,0139 m³/s.")
    assert ud is None


def test_konstant_i_koden_taeller():
    ud = tur("Vandflow 2,5 kg/s opvarmes 15 K.", [("cp = 4.18\nprint(2.5*cp*15)", "156.75\n")],
             "Med c = 4,18 kJ/(kg·K) giver det Q = 156,8 kW.")
    assert ud is None


def test_forkert_tal_trods_kode_stoppes():
    ud = tur("Vandflow 2,5 kg/s opvarmes 15 K.", [("print(2.5*4.18*15)", "156.75\n")], "Q = 165,8 kW.")
    assert ud["decision"] == "block" and "165,8" in ud["reason"]
    assert "ikke kørt nogen beregning" not in ud["reason"]


def test_engelsk_prompt_giver_engelsk_besked():
    ud = tur("Pump power for 50 m3/h at 30 m head, efficiency 0.7?", svar="P = 5.84 kW")
    assert "calculation guard" in ud["reason"]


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

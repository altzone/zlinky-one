#!/usr/bin/env python3
"""Extract the EDF « Tarif Bleu » (tarif réglementé) price grid into tariffs/fr-edf-tarif-bleu.json.

Source: the public PDF EDF republishes at a stable URL on every tariff change
(1st February / 1st August typically). Requires `pdftotext` (poppler-utils).

Usage:
  scripts/update_tariffs.py                 # fetch + parse + write if changed (exit 0)
  scripts/update_tariffs.py --check         # fetch + parse, print, never write
  scripts/update_tariffs.py --pdf file.pdf  # parse a local PDF instead of downloading

The parser is deliberately strict: any deviation from the expected table shape
(row counts, kVA ladders, price plausibility) aborts with exit 2 and leaves the
JSON untouched — a bad grid must never reach users.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import subprocess
import sys
import tempfile
import urllib.request
from pathlib import Path

SOURCE_URL = "https://particulier.edf.fr/content/dam/2-Actifs/Documents/Offres/Grille_prix_Tarif_Bleu.pdf"
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "tariffs" / "fr-edf-tarif-bleu.json"

MONTHS = {
    "janvier": 1, "fevrier": 2, "février": 2, "mars": 3, "avril": 4, "mai": 5, "juin": 6,
    "juillet": 7, "aout": 8, "août": 8, "septembre": 9, "octobre": 10, "novembre": 11,
    "decembre": 12, "décembre": 12,
}
KVA_BASE = [3, 6, 9, 12, 15, 18, 24, 30, 36]
KVA_HCHP = [3, 6, 9, 12, 15, 18, 24, 30, 36]
KVA_TEMPO = [6, 9, 12, 15, 18, 24, 30, 36]
NUM = re.compile(r"\d+(?:,\d+)?")


def eur(cts: str) -> float:
    """'20,01' cts€/kWh -> 0.2001 €/kWh (4 decimals)."""
    return round(float(cts.replace(",", ".")) / 100, 4)


def money(s: str) -> float:
    return round(float(s.replace(",", ".")), 2)


def fetch_pdf(dest: Path) -> None:
    req = urllib.request.Request(SOURCE_URL, headers={"User-Agent": "Mozilla/5.0 (zlinky-one tariff updater)"})
    with urllib.request.urlopen(req, timeout=60) as r:
        data = r.read()
    if not data.startswith(b"%PDF"):
        sys.exit("downloaded file is not a PDF")
    dest.write_bytes(data)


def pdf_text(pdf: Path) -> str:
    return subprocess.run(["pdftotext", "-layout", str(pdf), "-"], check=True, capture_output=True, text=True).stdout


def parse_date(text: str) -> str:
    m = re.search(r"Applicable au\s+(\d{1,2})(?:er)?\s+([A-Za-zéû]+)\s+(\d{4})", text)
    if not m:
        sys.exit("applicable date not found")
    day, month, year = int(m.group(1)), MONTHS.get(m.group(2).lower()), int(m.group(3))
    if not month:
        sys.exit(f"unknown month {m.group(2)!r}")
    return dt.date(year, month, day).isoformat()


def block(text: str, start: str, end: str) -> list[str]:
    i = text.find(start)
    if i < 0:
        sys.exit(f"section {start!r} not found")
    j = text.find(end, i + len(start))
    if j < 0:
        sys.exit(f"section end {end!r} not found")
    return text[i:j].splitlines()


def parse_base_hchp(text: str):
    """Base and Heures Creuses tables sit side by side in the layout; split the
    line at the visual gutter (column 88) and parse each half independently."""
    lines = block(text, "Option Base (TTC)", "Option Tempo (TTC)")
    base, hchp = {}, {}
    for ln in lines:
        left, right = ln[:88], ln[88:]
        lt, rt = NUM.findall(left), NUM.findall(right)
        if len(lt) >= 3 and lt[0].isdigit() and int(lt[0]) in KVA_BASE:
            base[int(lt[0])] = {"subscription_eur_month": money(lt[1]), "kwh_eur": {"BASE": eur(lt[2])}}
        if len(rt) >= 4 and rt[0].isdigit() and int(rt[0]) in KVA_HCHP:
            hchp[int(rt[0])] = {"subscription_eur_month": money(rt[1]), "kwh_eur": {"HP": eur(rt[2]), "HC": eur(rt[3])}}
    return base, hchp


def parse_tempo(text: str):
    lines = block(text, "Option Tempo (TTC)", "Majoration")
    tempo = {}
    for ln in lines:
        t = NUM.findall(ln)
        if len(t) >= 8 and t[0].isdigit() and int(t[0]) in KVA_TEMPO:
            tempo[int(t[0])] = {
                "subscription_eur_month": money(t[1]),
                "kwh_eur": {
                    "HC_BLEU": eur(t[2]), "HP_BLEU": eur(t[3]),
                    "HC_BLANC": eur(t[4]), "HP_BLANC": eur(t[5]),
                    "HC_ROUGE": eur(t[6]), "HP_ROUGE": eur(t[7]),
                },
            }
    return tempo


def validate(name: str, table: dict, ladder: list[int]) -> None:
    if sorted(table) != ladder:
        sys.exit(f"{name}: kVA ladder mismatch {sorted(table)} != {ladder}")
    prev_sub = 0.0
    for kva in ladder:
        row = table[kva]
        if not (5.0 <= row["subscription_eur_month"] <= 200.0) or row["subscription_eur_month"] <= prev_sub:
            sys.exit(f"{name} {kva} kVA: implausible subscription {row['subscription_eur_month']}")
        prev_sub = row["subscription_eur_month"]
        for k, v in row["kwh_eur"].items():
            if not (0.05 <= v <= 1.50):
                sys.exit(f"{name} {kva} kVA: implausible kWh price {k}={v}")
    if name == "TEMPO":
        r = table[6]["kwh_eur"]
        if not (r["HC_BLEU"] < r["HC_BLANC"] < r["HC_ROUGE"] and r["HP_BLEU"] < r["HP_BLANC"] < r["HP_ROUGE"]):
            sys.exit("TEMPO: color ordering violated")
    if name == "HCHP":
        for kva in ladder:
            r = table[kva]["kwh_eur"]
            if not r["HC"] < r["HP"]:
                sys.exit(f"HCHP {kva} kVA: HC >= HP")


def build(text: str) -> dict:
    applicable = parse_date(text)
    base, hchp = parse_base_hchp(text)
    tempo = parse_tempo(text)
    validate("BASE", base, KVA_BASE)
    validate("HCHP", hchp, KVA_HCHP)
    validate("TEMPO", tempo, KVA_TEMPO)
    return {
        "schema": 1,
        "supplier": "EDF",
        "offer": "Tarif Bleu",
        "regulated": True,
        "currency": "EUR",
        "taxes_included": True,
        "source_url": SOURCE_URL,
        "applicable_from": applicable,
        "options": {
            # key = ZLinky One tariff family; ngtf = supplier calendar names (TIC standard NGTF) mapped to it;
            # index_map = EASFxx -> price key for that family.
            # "HC ET WEEK-END" is a distinct EDF offer with its own kWh prices — NOT covered by this grid (fix round 1).
            "BASE": {"ngtf": ["BASE"], "index_map": {"EASF01": "BASE"}, "by_kva": {str(k): v for k, v in base.items()}},
            "HCHP": {"ngtf": ["H PLEINE/CREUSE"], "index_map": {"EASF01": "HC", "EASF02": "HP"}, "by_kva": {str(k): v for k, v in hchp.items()}},
            "TEMPO": {
                "ngtf": ["TEMPO"],
                "index_map": {"EASF01": "HC_BLEU", "EASF02": "HP_BLEU", "EASF03": "HC_BLANC", "EASF04": "HP_BLANC", "EASF05": "HC_ROUGE", "EASF06": "HP_ROUGE"},
                "by_kva": {str(k): v for k, v in tempo.items()},
            },
        },
    }


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true", help="parse and print, never write")
    ap.add_argument("--pdf", type=Path, help="parse a local PDF instead of downloading")
    args = ap.parse_args()

    with tempfile.TemporaryDirectory() as td:
        pdf = args.pdf or Path(td) / "grille.pdf"
        if not args.pdf:
            fetch_pdf(pdf)
        grid = build(pdf_text(pdf))

    grid["extracted_at"] = dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    if args.check:
        print(json.dumps(grid, ensure_ascii=False, indent=2))
        return 0

    old = json.loads(OUT.read_text()) if OUT.exists() else None
    same = old and {k: v for k, v in old.items() if k != "extracted_at"} == {k: v for k, v in grid.items() if k != "extracted_at"}
    if same:
        print(f"unchanged (applicable_from {grid['applicable_from']})")
        return 0
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(grid, ensure_ascii=False, indent=2) + "\n")
    print(f"updated {OUT.relative_to(ROOT)} -> applicable_from {grid['applicable_from']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

#!/usr/bin/env python3
"""Build tariffs/fr-edf-tarif-bleu.json from the open data of the French energy regulator (CRE).

Source: « Historique des tarifs réglementés de vente d'électricité pour les
consommateurs résidentiels », published by the Commission de régulation de
l'énergie on data.gouv.fr — one CSV per option (Base, Heures Pleines / Heures
Creuses, Tempo), all taxes included. Standard library only.

Why not EDF's own price sheet: its site refuses downloads from GitHub's
servers (HTTP 403), so the weekly job could never run there.

What the figures are:
  * kWh prices: PART_VARIABLE_*_TTC, identical to EDF's price sheet;
  * subscription: PART_FIXE_TTC is a yearly amount, stored here divided by 12.
    It can differ from EDF's sheet by a few cents a month (under 1 %);
  * the CRE publishes Base up to 15 kVA only: larger Base contracts get no row.
  * a new grid appears in the open data a few weeks after it comes into force.

Usage:
  scripts/update_tariffs.py              # fetch + parse + write if changed (exit 0)
  scripts/update_tariffs.py --check      # fetch + parse, print, never write
  scripts/update_tariffs.py --dir DIR    # read Option_Base.csv, Option_HPHC.csv and Option_Tempo.csv from DIR

The parser is deliberately strict: any deviation from the expected shape
(columns, contract powers, price plausibility, options that disagree on the
date) aborts with exit 2 and leaves the JSON untouched — a bad grid must never
reach users. Under GitHub Actions the reason is also emitted as an `::error::`
annotation.
"""
from __future__ import annotations

import argparse
import csv
import datetime as dt
import io
import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

DATASET_URL = "https://www.data.gouv.fr/datasets/historique-des-tarifs-reglementes-de-vente-delectricite-pour-les-consommateurs-residentiels"
# Permanent links of the dataset's resources: they follow the files if the CRE moves them.
RESOURCE_URL = "https://www.data.gouv.fr/api/1/datasets/r/{}"
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "tariffs" / "fr-edf-tarif-bleu.json"

KVA_ALL = [3, 6, 9, 12, 15, 18, 24, 30, 36]
# option -> (resource id, local file name, powers that must be there, {price key: CSV column})
OPTIONS = {
    "BASE": ("c13d05e5-9e55-4d03-bf7e-042a2ade7e49", "Option_Base.csv", [3, 6, 9, 12, 15],
             {"BASE": "PART_VARIABLE_TTC"}),
    "HCHP": ("f7303b3a-93c7-4242-813d-84919034c416", "Option_HPHC.csv", [6, 9, 12, 15, 18, 24, 30, 36],
             {"HP": "PART_VARIABLE_HP_TTC", "HC": "PART_VARIABLE_HC_TTC"}),
    "TEMPO": ("0c3d1d36-c412-4620-8566-e5cbb4fa2b5a", "Option_Tempo.csv", [6, 9, 12, 15, 18, 30, 36],
              {"HC_BLEU": "PART_VARIABLE_HCBleu_TTC", "HP_BLEU": "PART_VARIABLE_HPBleu_TTC",
               "HC_BLANC": "PART_VARIABLE_HCBlanc_TTC", "HP_BLANC": "PART_VARIABLE_HPBlanc_TTC",
               "HC_ROUGE": "PART_VARIABLE_HCRouge_TTC", "HP_ROUGE": "PART_VARIABLE_HPRouge_TTC"}),
}


def fail(msg: str) -> "NoReturn":  # noqa: F821
    """Abort with exit 2; the reason goes to stderr and, on CI, to an annotation."""
    if os.environ.get("GITHUB_ACTIONS"):
        print(f"::error title=update_tariffs::{msg}")
    print(msg, file=sys.stderr)
    raise SystemExit(2)


def fetch(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": "zlinky-one tariff updater (+https://github.com/altzone/zlinky-one)"})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return r.read()
    except urllib.error.HTTPError as err:
        fail(f"download refused: HTTP {err.code} {err.reason} ({url})")
    except (urllib.error.URLError, TimeoutError, OSError) as err:
        fail(f"download failed: {getattr(err, 'reason', err)} ({url})")


def number(text: str, what: str) -> float:
    try:
        return float(text.strip().replace(",", "."))
    except (AttributeError, ValueError):
        fail(f"{what}: not a number: {text!r}")


def day(text: str, what: str) -> dt.date:
    try:
        return dt.datetime.strptime(text.strip(), "%d/%m/%Y").date()
    except (AttributeError, ValueError):
        fail(f"{what}: not a date: {text!r}")


def parse_option(name: str, raw: bytes, today: dt.date):
    """One CSV -> (date the grid in force started, {kVA: row})."""
    _rid, _file, _required, columns = OPTIONS[name]
    try:
        text = raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        text = raw.decode("latin-1")
    rows = list(csv.DictReader(io.StringIO(text), delimiter=";"))
    wanted = ["DATE_DEBUT", "DATE_FIN", "P_SOUSCRITE", "PART_FIXE_TTC", *columns.values()]
    if not rows or any(col not in rows[0] for col in wanted):
        fail(f"{name}: unexpected columns {list(rows[0]) if rows else []}")
    in_force = []
    for r in rows:
        start = day(r["DATE_DEBUT"], f"{name} DATE_DEBUT")
        end = day(r["DATE_FIN"], f"{name} DATE_FIN") if (r["DATE_FIN"] or "").strip() else None
        if start <= today and (end is None or end >= today):
            in_force.append((start, r))
    if not in_force:
        fail(f"{name}: no grid in force on {today.isoformat()}")
    applicable = max(start for start, _ in in_force)
    table = {}
    for start, r in in_force:
        if start != applicable:
            continue
        kva = number(r["P_SOUSCRITE"], f"{name} P_SOUSCRITE")
        if kva != int(kva) or int(kva) in table:
            fail(f"{name}: unexpected contract power {r['P_SOUSCRITE']!r}")
        table[int(kva)] = {
            # the CRE gives a yearly amount, the dashboard shows a monthly one
            "subscription_eur_month": round(number(r["PART_FIXE_TTC"], f"{name} {int(kva)} kVA PART_FIXE_TTC") / 12, 2),
            "kwh_eur": {key: round(number(r[col], f"{name} {int(kva)} kVA {col}"), 4) for key, col in columns.items()},
        }
    return applicable, table


def validate(name: str, table: dict) -> None:
    required = OPTIONS[name][2]
    ladder = sorted(table)
    if any(k not in ladder for k in required) or any(k not in KVA_ALL for k in ladder):
        fail(f"{name}: unexpected contract powers {ladder} (needs {required}, within {KVA_ALL})")
    prev_sub = 0.0
    for kva in ladder:
        row = table[kva]
        if not (5.0 <= row["subscription_eur_month"] <= 200.0) or row["subscription_eur_month"] <= prev_sub:
            fail(f"{name} {kva} kVA: implausible subscription {row['subscription_eur_month']}")
        prev_sub = row["subscription_eur_month"]
        for k, v in row["kwh_eur"].items():
            if not (0.05 <= v <= 1.50):
                fail(f"{name} {kva} kVA: implausible kWh price {k}={v}")
    if name == "TEMPO":
        r = table[6]["kwh_eur"]
        if not (r["HC_BLEU"] < r["HC_BLANC"] < r["HC_ROUGE"] and r["HP_BLEU"] < r["HP_BLANC"] < r["HP_ROUGE"]):
            fail("TEMPO: color ordering violated")
    if name == "HCHP":
        for kva in ladder:
            r = table[kva]["kwh_eur"]
            if not r["HC"] < r["HP"]:
                fail(f"HCHP {kva} kVA: HC >= HP")


def build(raws: dict, today: dt.date) -> dict:
    tables, dates = {}, {}
    for name in OPTIONS:
        dates[name], tables[name] = parse_option(name, raws[name], today)
        validate(name, tables[name])
    if len(set(dates.values())) != 1:
        fail("the options disagree on the date: " + ", ".join(f"{n} {d.isoformat()}" for n, d in dates.items()))
    by_kva = {name: {str(k): tables[name][k] for k in sorted(tables[name])} for name in OPTIONS}
    return {
        "schema": 1,
        "supplier": "EDF",
        "offer": "Tarif Bleu",
        "regulated": True,
        "currency": "EUR",
        "taxes_included": True,
        "publisher": "CRE",
        "source_url": DATASET_URL,
        "applicable_from": dates["BASE"].isoformat(),
        "options": {
            # key = ZLinky One tariff family; ngtf = supplier calendar names (TIC standard NGTF) mapped to it;
            # index_map = EASFxx -> price key for that family.
            # "HC ET WEEK-END" is a distinct EDF offer with its own kWh prices — NOT covered by this grid (fix round 1).
            "BASE": {"ngtf": ["BASE"], "index_map": {"EASF01": "BASE"}, "by_kva": by_kva["BASE"]},
            "HCHP": {"ngtf": ["H PLEINE/CREUSE"], "index_map": {"EASF01": "HC", "EASF02": "HP"}, "by_kva": by_kva["HCHP"]},
            "TEMPO": {
                "ngtf": ["TEMPO"],
                "index_map": {"EASF01": "HC_BLEU", "EASF02": "HP_BLEU", "EASF03": "HC_BLANC", "EASF04": "HP_BLANC", "EASF05": "HC_ROUGE", "EASF06": "HP_ROUGE"},
                "by_kva": by_kva["TEMPO"],
            },
        },
    }


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true", help="parse and print, never write")
    ap.add_argument("--dir", type=Path, help="read the three CSV files from this folder instead of downloading")
    ap.add_argument("--today", type=dt.date.fromisoformat, default=dt.date.today(), help=argparse.SUPPRESS)
    args = ap.parse_args()

    raws = {}
    for name, (rid, filename, _required, _columns) in OPTIONS.items():
        if args.dir:
            try:
                raws[name] = (args.dir / filename).read_bytes()
            except OSError as err:
                fail(f"{name}: cannot read {filename}: {err}")
        else:
            raws[name] = fetch(RESOURCE_URL.format(rid))
    grid = build(raws, args.today)

    grid["extracted_at"] = dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    if args.check:
        print(json.dumps(grid, ensure_ascii=False, indent=2))
        return 0

    old = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else None
    same = old and {k: v for k, v in old.items() if k != "extracted_at"} == {k: v for k, v in grid.items() if k != "extracted_at"}
    if same:
        print(f"unchanged (applicable_from {grid['applicable_from']})")
        return 0
    if old and str(old.get("applicable_from", "")) > grid["applicable_from"]:
        fail(f"the open data ({grid['applicable_from']}) is older than the published grid ({old['applicable_from']}): nothing written")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(grid, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"updated {OUT.relative_to(ROOT)} -> applicable_from {grid['applicable_from']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

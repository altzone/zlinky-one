#!/usr/bin/env python3
"""Extract the EDF « Tarif Bleu » (tarif réglementé) price grid into tariffs/fr-edf-tarif-bleu.json.

Source: the public PDF EDF republishes at a stable URL on every tariff change
(1st February / 1st August typically). Requires `pdfminer.six` (pure Python:
`pip install pdfminer.six`).

The tables are read from the position of each word on the page, not from a
text rendering of the layout: the result is the same on every platform and
does not depend on how a converter aligns the columns.

Usage:
  scripts/update_tariffs.py                 # fetch + parse + write if changed (exit 0)
  scripts/update_tariffs.py --check         # fetch + parse, print, never write
  scripts/update_tariffs.py --pdf file.pdf  # parse a local PDF instead of downloading

The parser is deliberately strict: any deviation from the expected table shape
(row counts, kVA ladders, price plausibility) aborts with exit 2 and leaves the
JSON untouched — a bad grid must never reach users. Under GitHub Actions the
reason is also emitted as an `::error::` annotation.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import sys
import tempfile
import urllib.error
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
INT = re.compile(r"\d+")
DEC = re.compile(r"\d+,\d+")
ROW_TOLERANCE = 4.0  # points; table rows are about 13 pt apart


def fail(msg: str) -> "NoReturn":  # noqa: F821
    """Abort with exit 2; the reason goes to stderr and, on CI, to an annotation."""
    if os.environ.get("GITHUB_ACTIONS"):
        print(f"::error title=update_tariffs::{msg}")
    print(msg, file=sys.stderr)
    raise SystemExit(2)


def eur(cts: str) -> float:
    """'20,01' cts€/kWh -> 0.2001 €/kWh (4 decimals)."""
    return round(float(cts.replace(",", ".")) / 100, 4)


def money(s: str) -> float:
    return round(float(s.replace(",", ".")), 2)


def fetch_pdf(dest: Path) -> None:
    req = urllib.request.Request(SOURCE_URL, headers={
        "User-Agent": "Mozilla/5.0 (zlinky-one tariff updater)",
        "Accept": "application/pdf,*/*;q=0.8",
        "Accept-Language": "fr-FR,fr;q=0.9",
    })
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            data = r.read()
    except urllib.error.HTTPError as err:
        fail(f"download refused: HTTP {err.code} {err.reason}")
    except (urllib.error.URLError, TimeoutError, OSError) as err:
        fail(f"download failed: {getattr(err, 'reason', err)}")
    if not data.startswith(b"%PDF"):
        fail("downloaded file is not a PDF")
    dest.write_bytes(data)


def pdf_words(pdf: Path):
    """Every word of the PDF with its position: (lines, words).

    `lines` is the text of each line, top to bottom; `words` is a list of
    dicts {page, line, x0, x1, y, text} in reading order, `y` measured from
    the top of the page."""
    try:
        from pdfminer.high_level import extract_pages
        from pdfminer.layout import LAParams, LTChar, LTTextLine
    except ImportError:
        fail("pdfminer.six is missing: pip install pdfminer.six")
    lines, words = [], []
    for pno, page in enumerate(extract_pages(str(pdf), laparams=LAParams(char_margin=0.5, word_margin=0.1, boxes_flow=None))):
        found = []

        def walk(obj):
            if isinstance(obj, LTTextLine):
                found.append(obj)
            elif hasattr(obj, "__iter__"):
                for child in obj:
                    walk(child)

        walk(page)
        found.sort(key=lambda ln: (-ln.y1, ln.x0))
        for ln in found:
            lines.append(" ".join(ln.get_text().split()))
            cur = None
            for ch in ln:
                text = ch.get_text() if isinstance(ch, LTChar) else " "
                if not text.strip():
                    cur = None
                    continue
                if cur is None:
                    cur = {"page": pno, "line": len(lines) - 1, "x0": ch.x0, "x1": ch.x1, "y": page.height - ln.y1, "text": ""}
                    words.append(cur)
                cur["text"] += text
                cur["x1"] = ch.x1
    return lines, words


def parse_date(lines) -> str:
    m = re.search(r"Applicable au\s+(\d{1,2})(?:er)?\s+([A-Za-zéû]+)\s+(\d{4})", "\n".join(lines))
    if not m:
        fail("applicable date not found")
    day, month, year = int(m.group(1)), MONTHS.get(m.group(2).lower()), int(m.group(3))
    if not month:
        fail(f"unknown month {m.group(2)!r}")
    return dt.date(year, month, day).isoformat()


def heading(words, *names):
    """The table heading « Option <names…> »: its page, top and horizontal centre."""
    for i, w in enumerate(words):
        nxt = words[i + 1:i + 1 + len(names) + 1]
        if w["text"] != "Option" or [n["text"] for n in nxt[:len(names)]] != list(names) or any(n["line"] != w["line"] for n in nxt[:len(names)]):
            continue
        last = nxt[len(names)] if len(nxt) > len(names) and nxt[len(names)]["line"] == w["line"] and nxt[len(names)]["text"].startswith("(") else nxt[len(names) - 1]
        return {"page": w["page"], "y": w["y"], "x": (w["x0"] + last["x1"]) / 2}
    fail(f"section 'Option {' '.join(names)}' not found")


def table_rows(words, page, top, bottom, ladder):
    """Rows of the tables lying between two heights of a page.

    Words are grouped into visual rows, each row is cut at every bare integer
    that is a contract power, and a group is kept as (kVA, [figures], centre)
    when the power is followed by decimal figures only."""
    nums = sorted((w for w in words if w["page"] == page and top < w["y"] < bottom and (INT.fullmatch(w["text"]) or DEC.fullmatch(w["text"]))), key=lambda w: w["y"])
    rows, cur = [], []
    for w in nums:
        if cur and w["y"] - cur[0]["y"] > ROW_TOLERANCE:
            rows.append(cur)
            cur = []
        cur.append(w)
    if cur:
        rows.append(cur)
    out = []
    for row in rows:
        group = None
        for w in sorted(row, key=lambda w: w["x0"]):
            if INT.fullmatch(w["text"]):
                group = [w] if int(w["text"]) in ladder else None
                if group:
                    out.append(group)
            elif group is not None:
                group.append(w)
    return [(int(g[0]["text"]), [w["text"] for w in g[1:]], (g[0]["x0"] + g[-1]["x1"]) / 2) for g in out if len(g) > 1]


def parse_base_hchp(words):
    """Base and Heures Creuses tables sit side by side: a row belongs to the
    table whose heading is the nearest above it."""
    h_base, h_hchp, h_tempo = heading(words, "Base"), heading(words, "Heures", "Creuses"), heading(words, "Tempo")
    if not (h_base["page"] == h_hchp["page"] == h_tempo["page"]) or not (max(h_base["y"], h_hchp["y"]) < h_tempo["y"]):
        fail("unexpected page layout: Base / Heures Creuses must sit above Tempo on one page")
    base, hchp = {}, {}
    for kva, figs, x in table_rows(words, h_base["page"], min(h_base["y"], h_hchp["y"]), h_tempo["y"], set(KVA_BASE) | set(KVA_HCHP)):
        left = abs(x - h_base["x"]) < abs(x - h_hchp["x"])
        table, want = (base, 2) if left else (hchp, 3)
        if len(figs) != want or kva in table:
            fail(f"{'BASE' if left else 'HCHP'} {kva} kVA: unexpected row {figs}")
        if left:
            table[kva] = {"subscription_eur_month": money(figs[0]), "kwh_eur": {"BASE": eur(figs[1])}}
        else:
            table[kva] = {"subscription_eur_month": money(figs[0]), "kwh_eur": {"HP": eur(figs[1]), "HC": eur(figs[2])}}
    return base, hchp


def parse_tempo(words):
    h = heading(words, "Tempo")
    end = min((w["y"] for w in words if w["page"] == h["page"] and w["y"] > h["y"] and w["text"].startswith("Majoration")), default=None)
    if end is None:
        fail("section end 'Majoration' not found")
    tempo = {}
    for kva, figs, _x in table_rows(words, h["page"], h["y"], end - ROW_TOLERANCE / 2, set(KVA_TEMPO)):
        if len(figs) != 7 or kva in tempo:
            fail(f"TEMPO {kva} kVA: unexpected row {figs}")
        tempo[kva] = {
            "subscription_eur_month": money(figs[0]),
            "kwh_eur": {
                "HC_BLEU": eur(figs[1]), "HP_BLEU": eur(figs[2]),
                "HC_BLANC": eur(figs[3]), "HP_BLANC": eur(figs[4]),
                "HC_ROUGE": eur(figs[5]), "HP_ROUGE": eur(figs[6]),
            },
        }
    return tempo


def validate(name: str, table: dict, ladder: list[int]) -> None:
    if sorted(table) != ladder:
        fail(f"{name}: kVA ladder mismatch {sorted(table)} != {ladder}")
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


def build(lines, words) -> dict:
    applicable = parse_date(lines)
    base, hchp = parse_base_hchp(words)
    tempo = parse_tempo(words)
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
        grid = build(*pdf_words(pdf))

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

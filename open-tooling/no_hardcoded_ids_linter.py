#!/usr/bin/env python3
"""Data-driven simulation hygiene linter: forbid hardcoded entity IDs in engine logic.

Grand-strategy rules should operate on physical, fiscal, and geographic parameters read
from JSON data books—never hardcoded faction or province branches. This standalone linter
loads forbidden entity tokens from a JSON list and scans string literals in target source
files, ignoring comments.

Usage:
    python open-tooling/no_hardcoded_ids_linter.py --ids entities.json --scan src/
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

STRING_LITERAL_RE = re.compile(r"""(?P<q>["'])(?P<body>(?:\\.|(?!(?P=q)).)*)(?P=q)""")


def strip_line_comment(line: str, ext: str) -> str:
    marker = "#" if ext in {".gd", ".py"} else "//"
    in_quote: str | None = None
    escaped = False
    for idx, ch in enumerate(line):
        if escaped:
            escaped = False
            continue
        if ch == "\\":
            escaped = True
            continue
        if in_quote:
            if ch == in_quote:
                in_quote = None
            continue
        if ch in ('"', "'"):
            in_quote = ch
            continue
        if line.startswith(marker, idx):
            return line[:idx]
    return line


def scan_file(path: Path, forbidden: set[str]) -> list[tuple[int, str]]:
    hits: list[tuple[int, str]] = []
    ext = path.suffix.lower()
    for lineno, raw in enumerate(path.read_text(encoding="utf-8", errors="replace").splitlines(), start=1):
        code = strip_line_comment(raw, ext)
        for m in STRING_LITERAL_RE.finditer(code):
            val = m.group("body").strip().lower()
            if val in forbidden:
                hits.append((lineno, val))
    return hits


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Fail CI if simulation logic hardcodes entity IDs.")
    parser.add_argument("--ids", type=Path, help="JSON file containing a list of entity ID strings")
    parser.add_argument("--scan", type=Path, nargs="+", help="Files or directories to scan")
    parser.add_argument("--exts", default=".gd,.js,.py", help="Comma-separated extensions")
    parser.add_argument("--self-test", action="store_true", help="Run built-in unit self-test")
    args = parser.parse_args(argv)

    if args.self_test:
        sample_forbidden = {"france", "england", "venice"}
        clean = strip_line_comment('var tax = rate * hearths # france comment ignored', ".gd")
        assert not [m.group("body") for m in STRING_LITERAL_RE.finditer(clean) if m.group("body") in sample_forbidden]
        dirty = strip_line_comment('if owner == "france": bonus = 2.0', ".gd")
        found = [m.group("body") for m in STRING_LITERAL_RE.finditer(dirty) if m.group("body") in sample_forbidden]
        assert found == ["france"], f"Expected ['france'], got {found}"
        print("[PASS] no_hardcoded_ids_linter self-test OK")
        return 0

    if not args.ids or not args.scan:
        parser.error("Provide --ids and --scan (or --self-test)")

    if not args.ids.is_file():
        print(f"[FAIL] identifier list not found: {args.ids}", file=sys.stderr)
        return 1
    raw_ids = json.loads(args.ids.read_text(encoding="utf-8"))
    if not isinstance(raw_ids, list):
        print("[FAIL] identifier list must be a JSON array", file=sys.stderr)
        return 1
    forbidden = {str(x).strip().lower() for x in raw_ids if str(x).strip()}
    if not forbidden:
        print("[FAIL] identifier list is empty", file=sys.stderr)
        return 1
    exts = {e.strip().lower() for e in args.exts.split(",") if e.strip()}

    files_to_scan: list[Path] = []
    for target in args.scan:
        if not target.exists():
            print(f"[FAIL] scan target not found: {target}", file=sys.stderr)
            return 1
        if target.is_file():
            files_to_scan.append(target)
        else:
            files_to_scan.extend(sorted(p for p in target.rglob("*") if p.is_file() and p.suffix.lower() in exts))
    if not files_to_scan:
        print("[FAIL] no eligible source files were scanned", file=sys.stderr)
        return 1

    total_hits = 0
    for f in files_to_scan:
        for lineno, token in scan_file(f, forbidden):
            total_hits += 1
            print(f"[FAIL] {f}:{lineno} hardcoded entity literal '{token}'", file=sys.stderr)

    if total_hits == 0:
        print(f"[PASS] 0 hardcoded entity literals across {len(files_to_scan)} scanned file(s)")
        return 0
    return 1


if __name__ == "__main__":
    raise SystemExit(main())

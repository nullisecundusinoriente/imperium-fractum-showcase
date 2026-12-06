#!/usr/bin/env python3
"""Reference harness for role-separated Cold Blind Gate verification (`fork: none`).

Core governance invariant used across 500+ multi-agent PRs:
  - Authors never verify their own work.
  - Verifiers run in a clean read-only cold session (`fork: none`), re-executing checks
    and confirming git working-tree cleanliness before and after the audit.
  - Structured JSON telemetry records exact commit SHA, check commands, timing, and verdict.

Usage:
    python open-tooling/cold_blind_gate_harness.py --repo . --check "python open-tooling/gltf_budget_audit.py"
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import shlex
import subprocess
import sys
import time
from pathlib import Path


def git_output(repo: Path, *args: str) -> str:
    proc = subprocess.run(
        ["git", "-C", str(repo), *args],
        capture_output=True,
        text=True,
        check=False,
    )
    return proc.stdout.strip()


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Run read-only cold blind-gate checks with JSON receipt.")
    parser.add_argument("--repo", type=Path, default=Path("."))
    parser.add_argument("--check", action="append", default=[], help="Shell check command to run")
    parser.add_argument("--out-json", type=Path, default=None, help="Optional path to save JSON receipt")
    args = parser.parse_args(argv)

    repo = args.repo.resolve()
    head_before = git_output(repo, "rev-parse", "HEAD")
    status_before = git_output(repo, "status", "--short")

    results: list[dict[str, object]] = []
    blockers: list[str] = []

    for cmd_str in args.check:
        t0 = time.perf_counter()
        proc = subprocess.run(
            shlex.split(cmd_str),
            cwd=str(repo),
            capture_output=True,
            text=True,
            check=False,
        )
        elapsed_s = round(time.perf_counter() - t0, 3)
        ok = proc.returncode == 0
        results.append(
            {
                "command": cmd_str,
                "returncode": proc.returncode,
                "elapsed_s": elapsed_s,
                "passed": ok,
                "stdout_tail": proc.stdout.strip()[-800:],
                "stderr_tail": proc.stderr.strip()[-800:],
            }
        )
        if not ok:
            blockers.append(f"Command failed (rc={proc.returncode}): {cmd_str}")

    head_after = git_output(repo, "rev-parse", "HEAD")
    status_after = git_output(repo, "status", "--short")
    if head_before != head_after or status_before != status_after:
        blockers.append("Read-only invariant violated: repo HEAD or working-tree status changed during audit")

    verdict = "VERDICT: PASS (0 BLOCKERS)" if not blockers else f"VERDICT: FAIL ({len(blockers)} BLOCKERS)"
    receipt = {
        "timestamp_utc": dt.datetime.now(dt.timezone.utc).isoformat(),
        "fork": "none",
        "repo": str(repo),
        "head": head_before,
        "read_only_verified": head_before == head_after and status_before == status_after,
        "checks": results,
        "blockers": blockers,
        "verdict": verdict,
    }

    payload = json.dumps(receipt, indent=2)
    if args.out_json:
        args.out_json.write_text(payload + "\n", encoding="utf-8")
    print(payload)
    return 0 if not blockers else 1


if __name__ == "__main__":
    raise SystemExit(main())

#!/usr/bin/env python3
"""Zero-dependency binary glTF (.glb) & media budget gate for 3D strategy-map pipelines.

Parses the binary glTF 2.0 JSON chunk directly (no Blender/trimesh install needed) to audit:
  1. Per-file triangle counts & vertex counts against configurable LOD caps.
  2. Total GLB bundle footprint in MiB.
  3. Ground/waterline origin sanity (y_min close to 0.0 for plinthless map props).

Usage:
    python open-tooling/gltf_budget_audit.py --models-dir assets/models --max-tris 1200 --max-total-mib 2.0
"""

from __future__ import annotations

import argparse
import json
import struct
import sys
from pathlib import Path

GLB_MAGIC = b"glTF"
JSON_CHUNK_TYPE = 0x4E4F534A


def inspect_glb(path: Path) -> dict[str, object]:
    data = path.read_bytes()
    if len(data) < 20 or data[:4] != GLB_MAGIC:
        raise ValueError(f"{path.name}: not a valid binary glTF 2.0 file")

    version, _total_len = struct.unpack_from("<II", data, 4)
    chunk_len, chunk_type = struct.unpack_from("<II", data, 12)
    if chunk_type != JSON_CHUNK_TYPE:
        raise ValueError(f"{path.name}: first chunk is not JSON")

    gltf = json.loads(data[20 : 20 + chunk_len].decode("utf-8"))
    accessors = gltf.get("accessors", [])

    total_tris = 0
    total_verts = 0
    min_y: float | None = None
    max_y: float | None = None

    for mesh in gltf.get("meshes", []):
        for prim in mesh.get("primitives", []):
            attrs = prim.get("attributes", {})
            pos_idx = attrs.get("POSITION")
            if pos_idx is not None and 0 <= pos_idx < len(accessors):
                acc = accessors[pos_idx]
                vcount = int(acc.get("count", 0))
                total_verts += vcount
                amin = acc.get("min")
                amax = acc.get("max")
                if isinstance(amin, list) and len(amin) >= 2:
                    min_y = float(amin[1]) if min_y is None else min(min_y, float(amin[1]))
                if isinstance(amax, list) and len(amax) >= 2:
                    max_y = float(amax[1]) if max_y is None else max(max_y, float(amax[1]))
                if "indices" in prim:
                    idx_acc = accessors[int(prim["indices"])]
                    total_tris += int(idx_acc.get("count", 0)) // 3
                else:
                    total_tris += vcount // 3

    return {
        "file": path.name,
        "version": version,
        "bytes": len(data),
        "tris": total_tris,
        "verts": total_verts,
        "min_y": None if min_y is None else round(min_y, 4),
        "max_y": None if max_y is None else round(max_y, 4),
        "images": len(gltf.get("images", [])),
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Audit binary .glb polycount, bounds, and byte budgets.")
    parser.add_argument("--models-dir", type=Path, default=Path("assets/models"))
    parser.add_argument("--max-tris", type=int, default=1200)
    parser.add_argument("--max-total-mib", type=float, default=2.0)
    parser.add_argument("--max-abs-base-y", type=float, default=0.05)
    parser.add_argument("--json", action="store_true", help="Emit JSON report")
    args = parser.parse_args(argv)

    glbs = sorted(args.models_dir.glob("*.glb"))
    if not glbs:
        print(f"[FAIL] No .glb files found under {args.models_dir}", file=sys.stderr)
        return 1

    rows: list[dict[str, object]] = []
    failures: list[str] = []
    total_bytes = 0

    for glb in glbs:
        info = inspect_glb(glb)
        rows.append(info)
        total_bytes += int(info["bytes"])
        if int(info["tris"]) > args.max_tris:
            failures.append(f"{info['file']}: tris={info['tris']} > max_tris={args.max_tris}")
        if info["min_y"] is not None and abs(float(info["min_y"])) > args.max_abs_base_y:
            failures.append(f"{info['file']}: min_y={info['min_y']} exceeds ground tolerance ±{args.max_abs_base_y}")

    total_mib = total_bytes / (1024 * 1024)
    if total_mib > args.max_total_mib:
        failures.append(f"total_mib={total_mib:.3f} > max_total_mib={args.max_total_mib}")

    report = {
        "files": len(rows),
        "total_kib": round(total_bytes / 1024, 1),
        "total_mib": round(total_mib, 3),
        "max_tris": args.max_tris,
        "models": rows,
        "failures": failures,
        "passed": len(failures) == 0,
    }

    if args.json:
        print(json.dumps(report, indent=2))
    else:
        for r in rows:
            print(
                f"[OK] {str(r['file']):36s} tris={int(r['tris']):4d}  verts={int(r['verts']):4d}  "
                f"size={int(r['bytes'])/1024:6.1f} KiB  y=[{r['min_y']}, {r['max_y']}]"
            )
        print(f"Summary: {len(rows)} GLBs, {report['total_kib']} KiB ({report['total_mib']} MiB), failures={len(failures)}")
        for f in failures:
            print(f"[FAIL] {f}", file=sys.stderr)

    return 0 if not failures else 1


if __name__ == "__main__":
    raise SystemExit(main())

#!/usr/bin/env python3
"""Zero-dependency binary glTF (.glb) & media budget gate for 3D strategy-map pipelines.

Parses the binary glTF 2.0 JSON chunk directly (no Blender/trimesh install needed) to audit:
  1. Per-file triangle counts & vertex counts against configurable LOD caps.
  2. Total GLB bundle footprint in MiB.
  3. Ground/waterline origin sanity (y_min close to 0.0 for plinthless map props),
     after applying glTF node transforms. Skinned meshes are rejected.

Usage:
    python open-tooling/gltf_budget_audit.py --self-test
    python open-tooling/gltf_budget_audit.py --models-dir path/to/your/glbs --max-tris 1200 --max-total-mib 2.0
"""

from __future__ import annotations

import argparse
import json
import struct
import sys
from pathlib import Path

GLB_MAGIC = b"glTF"
JSON_CHUNK_TYPE = 0x4E4F534A



def _mat_identity():
    return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]


def _mat_mul(a, b):
    out = [0.0] * 16
    for col in range(4):
        for row in range(4):
            out[col * 4 + row] = sum(a[k * 4 + row] * b[col * 4 + k] for k in range(4))
    return out


def _node_matrix(node):
    if "matrix" in node:
        m = [float(x) for x in node["matrix"]]
        if len(m) != 16:
            raise ValueError("node matrix must have 16 numbers")
        return m
    tx, ty, tz = [float(x) for x in node.get("translation", [0, 0, 0])]
    sx, sy, sz = [float(x) for x in node.get("scale", [1, 1, 1])]
    x, y, z, w = [float(v) for v in node.get("rotation", [0, 0, 0, 1])]
    xx, yy, zz = x * x, y * y, z * z
    xy, xz, yz = x * y, x * z, y * z
    wx, wy, wz = w * x, w * y, w * z
    rot = [
        1 - 2 * (yy + zz), 2 * (xy + wz), 2 * (xz - wy), 0,
        2 * (xy - wz), 1 - 2 * (xx + zz), 2 * (yz + wx), 0,
        2 * (xz + wy), 2 * (yz - wx), 1 - 2 * (xx + yy), 0,
        0, 0, 0, 1,
    ]
    scale = [sx, 0, 0, 0, 0, sy, 0, 0, 0, 0, sz, 0, 0, 0, 0, 1]
    trans = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, tx, ty, tz, 1]
    return _mat_mul(trans, _mat_mul(rot, scale))


def _transform_point(m, x, y, z):
    return (
        m[0] * x + m[4] * y + m[8] * z + m[12],
        m[1] * x + m[5] * y + m[9] * z + m[13],
        m[2] * x + m[6] * y + m[10] * z + m[14],
    )


def _mesh_instances(gltf):
    nodes = gltf.get("nodes", [])
    if not nodes:
        return [(i, _mat_identity()) for i in range(len(gltf.get("meshes", [])))]
    instances = []
    seen = set()

    def walk(idx, parent):
        if idx in seen:
            raise ValueError("node graph contains a cycle or repeated child")
        seen.add(idx)
        node = nodes[idx]
        if "skin" in node:
            raise ValueError("skinned node transforms are not supported")
        world = _mat_mul(parent, _node_matrix(node))
        if "mesh" in node:
            instances.append((int(node["mesh"]), world))
        for child in node.get("children", []):
            walk(int(child), world)

    scenes = gltf.get("scenes") or [{"nodes": list(range(len(nodes)))}]
    scene = scenes[int(gltf.get("scene", 0))]
    for root in scene.get("nodes", []):
        walk(int(root), _mat_identity())
    return instances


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

    meshes = gltf.get("meshes", [])
    for mesh_index, world in _mesh_instances(gltf):
        if mesh_index < 0 or mesh_index >= len(meshes):
            raise ValueError(f"node references missing mesh {mesh_index}")
        mesh = meshes[mesh_index]
        for prim in mesh.get("primitives", []):
            mode = int(prim.get("mode", 4))
            if mode != 4:
                raise ValueError(f"unsupported primitive mode {mode}; only triangles are audited")
            attrs = prim.get("attributes", {})
            pos_idx = attrs.get("POSITION")
            if pos_idx is not None and 0 <= pos_idx < len(accessors):
                acc = accessors[pos_idx]
                vcount = int(acc.get("count", 0))
                total_verts += vcount
                amin = acc.get("min")
                amax = acc.get("max")
                if isinstance(amin, list) and isinstance(amax, list) and len(amin) >= 3 and len(amax) >= 3:
                    for x in (float(amin[0]), float(amax[0])):
                        for y in (float(amin[1]), float(amax[1])):
                            for z in (float(amin[2]), float(amax[2])):
                                wy = _transform_point(world, x, y, z)[1]
                                min_y = wy if min_y is None else min(min_y, wy)
                                max_y = wy if max_y is None else max(max_y, wy)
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
    parser.add_argument("--self-test", action="store_true", help="Audit a generated one-triangle GLB")
    args = parser.parse_args(argv)

    if args.self_test:
        import tempfile
        gltf = {
            "asset": {"version": "2.0"},
            "scene": 0,
            "scenes": [{"nodes": [0]}],
            "nodes": [{"mesh": 0}],
            "meshes": [{"primitives": [{"attributes": {"POSITION": 0}}]}],
            "accessors": [{"count": 3, "min": [0.0, 0.0, 0.0], "max": [1.0, 0.0, 1.0]}],
        }
        raw = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
        raw += b" " * ((4 - len(raw) % 4) % 4)
        blob = b"glTF" + struct.pack("<II", 2, 12 + 8 + len(raw)) + struct.pack("<II", len(raw), JSON_CHUNK_TYPE) + raw
        with tempfile.TemporaryDirectory() as tmp:
            fixture = Path(tmp) / "triangle.glb"
            fixture.write_bytes(blob)
            info = inspect_glb(fixture)
        if int(info["tris"]) != 1 or info["min_y"] != 0:
            print(f"[FAIL] self-test unexpected result: {info}", file=sys.stderr)
            return 1
        print("[PASS] gltf_budget_audit self-test OK")
        return 0

    if not args.models_dir.is_dir():
        print(f"[FAIL] models directory not found: {args.models_dir}", file=sys.stderr)
        return 1
    glbs = sorted(args.models_dir.glob("*.glb"))
    if not glbs:
        print(f"[FAIL] No .glb files found under {args.models_dir}", file=sys.stderr)
        return 1

    rows: list[dict[str, object]] = []
    failures: list[str] = []
    total_bytes = 0

    for glb in glbs:
        try:
            info = inspect_glb(glb)
        except (ValueError, KeyError, IndexError, json.JSONDecodeError) as exc:
            failures.append(f"{glb.name}: {exc}")
            continue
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

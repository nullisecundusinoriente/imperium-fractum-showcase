#!/usr/bin/env python3
"""Zero-dependency binary glTF (.glb) & media budget gate for 3D strategy-map pipelines.

Reads binary glTF 2.0 JSON and POSITION vertex data directly (no Blender/trimesh install needed) to audit:
  1. Per-file triangle counts & vertex counts against configurable LOD caps.
  2. Total GLB bundle footprint in MiB.
  3. Ground/waterline origin sanity (y_min close to 0.0 for plinthless map props),
     calculated from referenced vertices (all POSITION vertices for non-indexed primitives)
     after applying glTF node transforms.
     Missing, unreadable, or unsupported POSITION data fails the audit.

Usage:
    python open-tooling/gltf_budget_audit.py --self-test
    python open-tooling/gltf_budget_audit.py --models-dir path/to/your/glbs --max-tris 1200 --max-total-mib 2.0
"""

from __future__ import annotations

import argparse
import json
import math
import struct
import sys
from pathlib import Path

GLB_MAGIC = b"glTF"
JSON_CHUNK_TYPE = 0x4E4F534A
BIN_CHUNK_TYPE = 0x004E4942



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


def _nonnegative_int(value, name: str) -> int:
    if isinstance(value, bool) or not isinstance(value, int) or value < 0:
        raise ValueError(f"{name} must be a non-negative integer")
    return value


def _item(items, index, name: str):
    i = _nonnegative_int(index, name)
    if not isinstance(items, list) or i >= len(items):
        raise ValueError(f"{name} references a missing item: {i}")
    return items[i]


def _finite_vector(value, name: str) -> list[float]:
    if not isinstance(value, list) or len(value) != 3:
        raise ValueError(f"POSITION {name} bounds are missing or invalid")
    out = []
    for v in value:
        if isinstance(v, bool) or not isinstance(v, (int, float)) or not math.isfinite(v):
            raise ValueError(f"POSITION {name} bounds are missing or invalid")
        out.append(float(v))
    return out


def _read_positions(gltf: dict, prim: dict, binary: bytes | None):
    if "extensions" in prim and any(
        ext in prim["extensions"]
        for ext in ("KHR_draco_mesh_compression", "EXT_meshopt_compression")
    ):
        raise ValueError("compressed POSITION data is not supported")
    if prim.get("targets"):
        raise ValueError("morph target POSITION data is not supported")
    attrs = prim.get("attributes", {})
    if "POSITION" not in attrs:
        raise ValueError("primitive is missing POSITION data")
    acc = _item(gltf.get("accessors", []), attrs["POSITION"], "POSITION accessor")
    amin = _finite_vector(acc.get("min"), "min")
    amax = _finite_vector(acc.get("max"), "max")
    if any(lo > hi for lo, hi in zip(amin, amax)):
        raise ValueError("POSITION min bounds exceed max bounds")

    if acc.get("type") != "VEC3" or acc.get("componentType") != 5126 or acc.get("normalized", False):
        raise ValueError("unsupported POSITION format; expected unnormalized FLOAT VEC3")
    if "sparse" in acc:
        raise ValueError("sparse POSITION accessors are not supported")
    count = _nonnegative_int(acc.get("count"), "POSITION count")
    if count == 0:
        raise ValueError("POSITION accessor contains no vertices")
    if "bufferView" not in acc:
        raise ValueError("POSITION accessor has no readable bufferView")
    if binary is None:
        raise ValueError("GLB has no binary chunk for POSITION data")

    view = _item(gltf.get("bufferViews", []), acc["bufferView"], "POSITION bufferView")
    view_ext = view.get("extensions", {})
    if "EXT_meshopt_compression" in view_ext or "KHR_meshopt_compression" in view_ext:
        raise ValueError("compressed POSITION buffer is not supported")
    buf_index = _nonnegative_int(view.get("buffer"), "POSITION buffer")
    if buf_index != 0:
        raise ValueError("POSITION data in an external buffer is not supported")
    buf = _item(gltf.get("buffers", []), buf_index, "POSITION buffer")
    if "uri" in buf:
        raise ValueError("POSITION data in an external buffer is not supported")
    buf_len = _nonnegative_int(buf.get("byteLength"), "buffer byteLength")
    if buf_len > len(binary):
        raise ValueError("GLB binary chunk is shorter than its declared buffer")

    view_off = _nonnegative_int(view.get("byteOffset", 0), "bufferView byteOffset")
    view_len = _nonnegative_int(view.get("byteLength"), "bufferView byteLength")
    if view_off + view_len > buf_len:
        raise ValueError("POSITION bufferView exceeds the binary buffer")
    acc_off = _nonnegative_int(acc.get("byteOffset", 0), "POSITION byteOffset")
    stride = _nonnegative_int(view.get("byteStride", 12), "bufferView byteStride")
    if stride < 12 or ("byteStride" in view and (stride > 252 or stride % 4)):
        raise ValueError("invalid POSITION byteStride")
    needed = acc_off + (count - 1) * stride + 12
    if needed > view_len:
        raise ValueError("POSITION data exceeds its bufferView")

    start = view_off + acc_off
    vertices = []
    for i in range(count):
        v = struct.unpack_from("<3f", binary, start + i * stride)
        for axis, value in enumerate(v):
            if not math.isfinite(value):
                raise ValueError("POSITION data contains a non-finite vertex")
            if value < amin[axis] - 1e-5 * max(1.0, abs(value)) or value > amax[axis] + 1e-5 * max(1.0, abs(value)):
                raise ValueError("POSITION vertex lies outside its declared bounds")
        vertices.append(v)
    return vertices


def _read_indices(gltf: dict, prim: dict, binary: bytes | None, vertex_count: int) -> list[int]:
    acc = _item(gltf.get("accessors", []), prim["indices"], "indices accessor")
    formats = {5121: "<B", 5123: "<H", 5125: "<I"}
    component = acc.get("componentType")
    if (
        isinstance(component, bool)
        or not isinstance(component, int)
        or component not in formats
        or acc.get("type") != "SCALAR"
        or acc.get("normalized", False)
    ):
        raise ValueError("unsupported indices format; expected unnormalized unsigned SCALAR indices")
    if "sparse" in acc:
        raise ValueError("sparse indices accessors are not supported")
    count = _nonnegative_int(acc.get("count"), "indices count")
    if count == 0 or count % 3:
        raise ValueError("indices count must contain complete triangles")
    if "bufferView" not in acc:
        raise ValueError("indices accessor has no readable bufferView")
    if binary is None:
        raise ValueError("GLB has no binary chunk for indices data")

    view = _item(gltf.get("bufferViews", []), acc["bufferView"], "indices bufferView")
    view_ext = view.get("extensions", {})
    if "EXT_meshopt_compression" in view_ext or "KHR_meshopt_compression" in view_ext:
        raise ValueError("compressed indices buffer is not supported")
    buf_index = _nonnegative_int(view.get("buffer"), "indices buffer")
    if buf_index != 0:
        raise ValueError("indices data in an external buffer is not supported")
    buf = _item(gltf.get("buffers", []), buf_index, "indices buffer")
    if "uri" in buf:
        raise ValueError("indices data in an external buffer is not supported")
    buf_len = _nonnegative_int(buf.get("byteLength"), "buffer byteLength")
    if buf_len > len(binary):
        raise ValueError("GLB binary chunk is shorter than its declared buffer")

    fmt = formats[component]
    size = struct.calcsize(fmt)
    view_off = _nonnegative_int(view.get("byteOffset", 0), "indices bufferView byteOffset")
    view_len = _nonnegative_int(view.get("byteLength"), "indices bufferView byteLength")
    if view_off + view_len > buf_len:
        raise ValueError("indices bufferView exceeds the binary buffer")
    acc_off = _nonnegative_int(acc.get("byteOffset", 0), "indices byteOffset")
    stride = _nonnegative_int(view.get("byteStride", size), "indices byteStride")
    if stride < size or ("byteStride" in view and (stride < 4 or stride > 252 or stride % 4 or stride % size)):
        raise ValueError("invalid indices byteStride")
    if view_off % size or acc_off % size:
        raise ValueError("misaligned indices byteOffset")
    if acc_off + (count - 1) * stride + size > view_len:
        raise ValueError("indices data exceeds its bufferView")

    start = view_off + acc_off
    indices = [struct.unpack_from(fmt, binary, start + i * stride)[0] for i in range(count)]
    for index in indices:
        if index >= vertex_count:
            raise ValueError(f"index {index} is outside the POSITION accessor ({vertex_count} vertices)")
    return indices


def inspect_glb(path: Path) -> dict[str, object]:
    data = path.read_bytes()
    if len(data) < 20 or data[:4] != GLB_MAGIC:
        raise ValueError(f"{path.name}: not a valid binary glTF 2.0 file")

    version, total_len = struct.unpack_from("<II", data, 4)
    if version != 2:
        raise ValueError(f"{path.name}: unsupported GLB version {version}")
    if total_len != len(data):
        raise ValueError(f"{path.name}: GLB length does not match its header")

    gltf = None
    binary = None
    offset = 12
    chunk_index = 0
    while offset < len(data):
        if offset + 8 > len(data):
            raise ValueError(f"{path.name}: truncated GLB chunk header")
        chunk_len, chunk_type = struct.unpack_from("<II", data, offset)
        start = offset + 8
        end = start + chunk_len
        if end > len(data):
            raise ValueError(f"{path.name}: truncated GLB chunk")
        if chunk_index == 0:
            if chunk_type != JSON_CHUNK_TYPE:
                raise ValueError(f"{path.name}: first chunk is not JSON")
            gltf = json.loads(data[start:end].decode("utf-8"))
        elif chunk_type == BIN_CHUNK_TYPE:
            if chunk_index != 1 or binary is not None:
                raise ValueError(f"{path.name}: invalid binary chunk position")
            binary = data[start:end]
        offset = end
        chunk_index += 1
    if not isinstance(gltf, dict):
        raise ValueError(f"{path.name}: GLB JSON is not an object")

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
            vertices = _read_positions(gltf, prim, binary)
            vcount = len(vertices)
            total_verts += vcount
            if "indices" in prim:
                indices = _read_indices(gltf, prim, binary, vcount)
                referenced = (vertices[i] for i in sorted(set(indices)))
                total_tris += len(indices) // 3
            else:
                referenced = iter(vertices)
                total_tris += vcount // 3
            for x, y, z in referenced:
                point = _transform_point(world, x, y, z)
                if not all(math.isfinite(c) for c in point):
                    raise ValueError("transformed POSITION contains a non-finite value")
                wy = point[1]
                min_y = wy if min_y is None else min(min_y, wy)
                max_y = wy if max_y is None else max(max_y, wy)

    if min_y is None:
        raise ValueError(f"{path.name}: no readable POSITION vertices in the scene")

    return {
        "file": path.name,
        "version": version,
        "bytes": len(data),
        "tris": total_tris,
        "verts": total_verts,
        "min_y": round(min_y, 4),
        "max_y": round(max_y, 4),
        "images": len(gltf.get("images", [])),
    }


def _fixture_glb(vertices, node=None, mutate=None, indices=None, index_type=5123, strided=False) -> bytes:
    binary = b"".join(struct.pack("<3f", *v) for v in vertices)
    gltf = {
        "asset": {"version": "2.0"},
        "scene": 0,
        "scenes": [{"nodes": [0]}],
        "nodes": [dict({"mesh": 0}, **(node or {}))],
        "meshes": [{"primitives": [{"attributes": {"POSITION": 0}}]}],
        "buffers": [{"byteLength": len(binary)}],
        "bufferViews": [{"buffer": 0, "byteOffset": 0, "byteLength": len(binary)}],
        "accessors": [{
            "bufferView": 0,
            "componentType": 5126,
            "count": len(vertices),
            "type": "VEC3",
            "min": [min(v[i] for v in vertices) for i in range(3)],
            "max": [max(v[i] for v in vertices) for i in range(3)],
        }],
    }
    if indices is not None:
        fmt = {5121: "<B", 5123: "<H", 5125: "<I"}[index_type]
        size = struct.calcsize(fmt)
        stride = 8 if strided else size
        view_off = len(binary)
        index_data = bytearray(4)
        for i, index in enumerate(indices):
            index_data.extend(struct.pack(fmt, index))
            if i < len(indices) - 1:
                index_data.extend(bytes(stride - size))
        binary += index_data
        view = {"buffer": 0, "byteOffset": view_off, "byteLength": len(index_data)}
        if strided:
            view["byteStride"] = stride
        gltf["bufferViews"].append(view)
        gltf["accessors"].append({
            "bufferView": 1,
            "byteOffset": 4,
            "componentType": index_type,
            "count": len(indices),
            "type": "SCALAR",
        })
        gltf["meshes"][0]["primitives"][0]["indices"] = 1
        gltf["buffers"][0]["byteLength"] = len(binary)
    if mutate:
        mutate(gltf)
    raw = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    raw += b" " * ((4 - len(raw) % 4) % 4)
    binary += b"\x00" * ((4 - len(binary) % 4) % 4)
    total = 12 + 8 + len(raw) + 8 + len(binary)
    return (
        b"glTF" + struct.pack("<II", 2, total)
        + struct.pack("<II", len(raw), JSON_CHUNK_TYPE) + raw
        + struct.pack("<II", len(binary), BIN_CHUNK_TYPE) + binary
    )


def _self_test() -> int:
    import contextlib
    import io
    import tempfile

    grounded = [(0.0, 0.0, 0.0), (1.0, 0.0, 0.0), (0.0, 0.0, 1.0)]
    floating = [(0.0, 1.0, 0.0), (0.0, 2.0, 0.0), (-1.0, 2.0, 0.0)]
    angle = math.pi / 4
    rotated = {"rotation": [0.0, 0.0, math.sin(angle / 2), math.cos(angle / 2)]}

    def remove_min(g):
        del g["accessors"][0]["min"]

    def invalid_max(g):
        g["accessors"][0]["max"] = [1.0, "invalid", 1.0]

    def reversed_bounds(g):
        g["accessors"][0]["min"] = [5.0, 5.0, 5.0]

    def missing_positions(g):
        del g["accessors"][0]["bufferView"]

    def unsupported_positions(g):
        g["accessors"][0]["componentType"] = 5123

    cases = [
        ("grounded", _fixture_glb(grounded), 0, 0.0),
        ("rotated floating", _fixture_glb(floating, rotated), 1, round(math.sqrt(0.5), 4)),
        ("missing min bounds", _fixture_glb(grounded, mutate=remove_min), 1, None),
        ("invalid max bounds", _fixture_glb(grounded, mutate=invalid_max), 1, None),
        ("reversed bounds", _fixture_glb(grounded, mutate=reversed_bounds), 1, None),
        ("missing POSITION data", _fixture_glb(grounded, mutate=missing_positions), 1, None),
        ("unsupported POSITION data", _fixture_glb(grounded, mutate=unsupported_positions), 1, None),
        ("indexed floating triangle with unused ground vertex",
         _fixture_glb([(0.0, 0.0, 2.0), (0.0, 1.0, 0.0), (0.0, 1.0, 1.0), (-1.0, 2.0, 0.0)],
                      indices=[1, 2, 3], index_type=5121), 1, 1.0),
        ("indexed grounded triangle with unused sunken vertex",
         _fixture_glb([(0.0, -5.0, 2.0)] + grounded,
                      indices=[1, 2, 3], index_type=5123), 0, 0.0),
    ]

    # The rotated fixture is meaningful only if its bounding-box corner reaches ground.
    world = _node_matrix(rotated)
    corner_ys = [
        _transform_point(world, x, y, z)[1]
        for x in (-1.0, 0.0) for y in (1.0, 2.0) for z in (0.0,)
    ]
    if abs(min(corner_ys)) > 0.05:
        print("[FAIL] self-test rotated fixture does not reproduce the bounding-box case", file=sys.stderr)
        return 1

    failed = False
    for name, blob, expected_code, expected_y in cases:
        with tempfile.TemporaryDirectory() as tmp:
            fixture = Path(tmp) / "triangle.glb"
            fixture.write_bytes(blob)
            output = io.StringIO()
            with contextlib.redirect_stdout(output), contextlib.redirect_stderr(output):
                code = main(["--models-dir", tmp, "--json"])
            report = json.loads(output.getvalue()) if code in (0, 1) and output.getvalue().lstrip().startswith("{") else {}
            ok = code == expected_code
            if expected_y is not None:
                models = report.get("models", [])
                ok = ok and len(models) == 1 and models[0]["tris"] == 1 and abs(models[0]["min_y"] - expected_y) <= 1e-4
            elif expected_code == 1:
                ok = ok and bool(report.get("failures"))
            if not ok:
                failed = True
            print(f"[{'PASS' if ok else 'FAIL'}] self-test {name}: exit={code}, expected={expected_code}"
                  + (f", min_y={report['models'][0]['min_y']}" if report.get("models") else ""))
    if failed:
        print("[FAIL] gltf_budget_audit self-test", file=sys.stderr)
        return 1
    print("[PASS] gltf_budget_audit self-test OK")
    return 0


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
        return _self_test()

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
        except (ValueError, KeyError, IndexError, TypeError, AttributeError, struct.error, OverflowError, RecursionError) as exc:
            failures.append(f"{glb.name}: {exc}")
            continue
        rows.append(info)
        total_bytes += int(info["bytes"])
        if int(info["tris"]) > args.max_tris:
            failures.append(f"{info['file']}: tris={info['tris']} > max_tris={args.max_tris}")
        if info["min_y"] is None:
            failures.append(f"{info['file']}: missing ground-origin bounds")
        elif abs(float(info["min_y"])) > args.max_abs_base_y:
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

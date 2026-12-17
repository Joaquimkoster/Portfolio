"""Smooth the Earth and attach its connection to the markers, keeping textures."""

import json
import math
from pathlib import Path
import struct

from earth_effects import add_earth_effects, build_sunlight


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "src/models/earth.glb"
OUTPUT = ROOT / "src/models/earth-smooth.glb"
SUBDIVISIONS = 2
MARKER_DISTANCE = 1.008


def build():
    source = SOURCE.read_bytes()
    magic, version, length = struct.unpack_from("<4sII", source)
    if magic != b"glTF" or version != 2 or length != len(source):
        raise ValueError("Expected a valid GLB 2.0 file")
    json_length, json_type = struct.unpack_from("<I4s", source, 12)
    if json_type != b"JSON":
        raise ValueError("Missing JSON chunk")
    document = json.loads(source[20:20 + json_length])
    binary_offset = 20 + json_length
    binary_length, binary_type = struct.unpack_from("<I4s", source, binary_offset)
    if binary_type != b"BIN\x00":
        raise ValueError("Missing binary chunk")
    binary = bytearray(source[binary_offset + 8:binary_offset + 8 + binary_length])

    def read_accessor(index):
        accessor = document["accessors"][index]
        view = document["bufferViews"][accessor["bufferView"]]
        components = {"SCALAR": 1, "VEC2": 2, "VEC3": 3}[accessor["type"]]
        code = {5123: "H", 5125: "I", 5126: "f"}[accessor["componentType"]]
        fmt = "<" + code * components
        stride = view.get("byteStride", struct.calcsize(fmt))
        offset = view.get("byteOffset", 0) + accessor.get("byteOffset", 0)
        return [struct.unpack_from(fmt, binary, offset + i * stride)
                for i in range(accessor["count"])]

    planet = next(mesh for mesh in document["meshes"] if mesh["name"] == "Sphere")
    primitive, = planet["primitives"]
    positions = read_accessor(primitive["attributes"]["POSITION"])
    texcoords = read_accessor(primitive["attributes"]["TEXCOORD_0"])
    indices = [value[0] for value in read_accessor(primitive["indices"])]
    original_triangles = len(indices) // 3

    def normalized(point):
        radius = math.sqrt(sum(value * value for value in point))
        return tuple(value / radius for value in point)

    if any(abs(math.sqrt(sum(v * v for v in p)) - 1) > 0.0001 for p in positions):
        raise ValueError("The Earth mesh must be a unit sphere")

    for _ in range(SUBDIVISIONS):
        midpoints = {}

        def midpoint(a, b):
            edge = tuple(sorted((a, b)))
            if edge not in midpoints:
                midpoints[edge] = len(positions)
                # Project new vertices onto the sphere instead of shrinking it.
                positions.append(normalized(tuple((x + y) / 2
                                                  for x, y in zip(positions[a], positions[b]))))
                # Keep UV seams separate by caching vertex indices, not positions.
                texcoords.append(tuple((x + y) / 2 for x, y in zip(texcoords[a], texcoords[b])))
            return midpoints[edge]

        refined = []
        for i in range(0, len(indices), 3):
            a, b, c = indices[i:i + 3]
            ab, bc, ca = midpoint(a, b), midpoint(b, c), midpoint(c, a)
            refined.extend((a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca))
        indices = refined

    def append_accessor(values, kind, code, component_type, target, bounds=False):
        while len(binary) % 4:
            binary.append(0)
        offset = len(binary)
        components = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[kind]
        fmt = "<" + code * components
        for value in values:
            binary.extend(struct.pack(fmt, *value))
        view_index = len(document["bufferViews"])
        view = {
            "buffer": 0, "byteOffset": offset,
            "byteLength": len(binary) - offset,
        }
        if target is not None:
            view["target"] = target
        document["bufferViews"].append(view)
        accessor = {
            "bufferView": view_index, "componentType": component_type,
            "count": len(values), "type": kind,
        }
        if bounds:
            accessor["min"] = [min(value[i] for value in values) for i in range(components)]
            accessor["max"] = [max(value[i] for value in values) for i in range(components)]
        accessor_index = len(document["accessors"])
        document["accessors"].append(accessor)
        return accessor_index

    primitive["attributes"]["POSITION"] = append_accessor(positions, "VEC3", "f", 5126, 34962, True)
    primitive["attributes"]["NORMAL"] = append_accessor(
        [normalized(point) for point in positions], "VEC3", "f", 5126, 34962)
    primitive["attributes"]["TEXCOORD_0"] = append_accessor(texcoords, "VEC2", "f", 5126, 34962)
    index_code, index_type = ("H", 5123) if len(positions) <= 65536 else ("I", 5125)
    primitive["indices"] = append_accessor([(i,) for i in indices], "SCALAR", index_code, index_type, 34963)

    # The original pins sit slightly inside the coarse sphere. Raise them to the
    # smooth surface and move the entire arc continuously to meet their centers.
    globe_node = next(node for node in document["nodes"] if node["name"] == "Sphere")
    globe_center = globe_node["translation"]
    marker_centers = {}
    for name in ("Germany", "Brazil"):
        marker = next(node for node in document["nodes"] if node["name"] == name)
        direction = normalized(tuple(x - y for x, y in zip(marker["translation"], globe_center)))
        marker["translation"] = [center + MARKER_DISTANCE * axis
                                 for center, axis in zip(globe_center, direction)]
        marker_centers[name] = marker["translation"]

    connection = next(mesh for mesh in document["meshes"] if mesh["name"] == "Connection")
    arc, = connection["primitives"]
    arc_positions = read_accessor(arc["attributes"]["POSITION"])
    arc_uvs = read_accessor(arc["attributes"]["TEXCOORD_0"])

    def endpoint_center(u):
        # Exclude the duplicate UV seam so it does not bias the tube's center.
        ring = [point for point, uv in zip(arc_positions, arc_uvs)
                if uv[0] == u and uv[1] < 1]
        return tuple(sum(point[axis] for point in ring) / len(ring) for axis in range(3))

    start, end = endpoint_center(0), endpoint_center(1)
    start_name = min(marker_centers, key=lambda name: math.dist(start, marker_centers[name]))
    end_name = next(name for name in marker_centers if name != start_name)
    start_offset = tuple(x - y for x, y in zip(marker_centers[start_name], start))
    end_offset = tuple(x - y for x, y in zip(marker_centers[end_name], end))
    connected_positions = [tuple(point[axis] + (1 - uv[0]) * start_offset[axis]
                                 + uv[0] * end_offset[axis] for axis in range(3))
                           for point, uv in zip(arc_positions, arc_uvs)]
    arc["attributes"]["POSITION"] = append_accessor(
        connected_positions, "VEC3", "f", 5126, 34962, True)

    add_earth_effects(document, binary, append_accessor, globe_center, marker_centers,
                      connected_positions, arc_uvs, ROOT)
    build_sunlight(ROOT)

    document["buffers"][0]["byteLength"] = len(binary)
    while len(binary) % 4:
        binary.append(0)
    encoded = json.dumps(document, separators=(",", ":"), ensure_ascii=False).encode()
    encoded += b" " * (-len(encoded) % 4)
    total = 12 + 8 + len(encoded) + 8 + len(binary)
    OUTPUT.write_bytes(struct.pack("<4sII", b"glTF", 2, total)
                       + struct.pack("<I4s", len(encoded), b"JSON") + encoded
                       + struct.pack("<I4s", len(binary), b"BIN\x00") + binary)
    print(f"Earth: {original_triangles} → {len(indices) // 3} triangles; {len(positions)} vertices")
    print("Arc endpoints connected to raised Germany and Brazil markers")
    print(f"Saved {OUTPUT.relative_to(ROOT)} ({OUTPUT.stat().st_size:,} bytes)")


if __name__ == "__main__":
    build()

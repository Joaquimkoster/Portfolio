"""Build lightweight glTF layers and native animations for the portfolio Earth."""

import json
import math


def add_earth_effects(document, binary, append_accessor, center, markers, arc_positions, arc_uvs, root):
    scene = document["scenes"][document.get("scene", 0)]
    document.setdefault("extensionsUsed", []).extend(("KHR_materials_unlit", "KHR_materials_specular"))

    def material(name, color, unlit=True):
        entry = {
            "name": name,
            "pbrMetallicRoughness": {"baseColorFactor": color, "metallicFactor": 0, "roughnessFactor": 1},
            "extensions": {"KHR_materials_unlit": {}} if unlit else {"KHR_materials_specular": {"specularFactor": 0}},
        }
        if color[3] < 1:
            entry["alphaMode"] = "BLEND"
        index = len(document["materials"])
        document["materials"].append(entry)
        return index

    def node(name, mesh, **properties):
        index = len(document["nodes"])
        document["nodes"].append({"name": name, "mesh": mesh, **properties})
        scene["nodes"].append(index)
        return index

    def geometry_mesh(name, positions, indices, material_index, mode=4):
        primitive = {
            "attributes": {"POSITION": append_accessor(positions, "VEC3", "f", 5126, 34962, True)},
            "indices": append_accessor([(i,) for i in indices], "SCALAR", "H", 5123, 34963),
            "material": material_index,
            "mode": mode,
        }
        index = len(document["meshes"])
        document["meshes"].append({"name": name, "primitives": [primitive]})
        return index

    def sphere(segments, rings, radius=1):
        positions, indices = [], []
        for row in range(rings + 1):
            latitude = -math.pi / 2 + row * math.pi / rings
            for column in range(segments + 1):
                longitude = column * math.tau / segments
                positions.append((radius * math.cos(latitude) * math.cos(longitude),
                                  radius * math.sin(latitude),
                                  -radius * math.cos(latitude) * math.sin(longitude)))
        for row in range(rings):
            for column in range(segments):
                a = row * (segments + 1) + column
                b = a + segments + 1
                indices.extend((a, a + 1, b, a + 1, b + 1, b))
        return positions, indices

    # Reuse the refined sphere's geometry and UVs for a separate drifting cloud layer.
    cloud_bytes = (root / "src/models/textures/earth-clouds.png").read_bytes()
    binary.extend(b"\0" * (-len(binary) % 4))
    cloud_view = len(document["bufferViews"])
    document["bufferViews"].append({"buffer": 0, "byteOffset": len(binary), "byteLength": len(cloud_bytes)})
    binary.extend(cloud_bytes)
    image_index = len(document["images"])
    document["images"].append({"name": "Clouds", "bufferView": cloud_view, "mimeType": "image/png"})
    texture_index = len(document["textures"])
    document["textures"].append({"source": image_index, "sampler": 0})
    cloud_material = material("Clouds", [1, 1, 1, 0.62], unlit=False)
    document["materials"][cloud_material]["pbrMetallicRoughness"]["baseColorTexture"] = {"index": texture_index}
    earth_mesh = next(mesh for mesh in document["meshes"] if mesh["name"] == "Sphere")
    earth_primitive = earth_mesh["primitives"][0]
    cloud_mesh = len(document["meshes"])
    document["meshes"].append({"name": "Clouds", "primitives": [{
        "attributes": dict(earth_primitive["attributes"]), "indices": earth_primitive["indices"],
        "material": cloud_material,
    }]})
    cloud_node = node("Clouds", cloud_mesh, translation=center, scale=[1.012] * 3)

    animation = {"name": "EarthDetails", "samplers": [], "channels": []}
    duration = 120

    def animate(node_index, path, times, values, kind):
        time_accessor = append_accessor([(time,) for time in times], "SCALAR", "f", 5126, None, True)
        output_accessor = append_accessor(values, kind, "f", 5126, None)
        sampler = len(animation["samplers"])
        animation["samplers"].append({"input": time_accessor, "output": output_accessor, "interpolation": "LINEAR"})
        animation["channels"].append({"sampler": sampler, "target": {"node": node_index, "path": path}})

    animate(cloud_node, "rotation", [0, 30, 60, 90, 120],
            [(0, math.sin(angle / 2), 0, math.cos(angle / 2)) for angle in (0, math.pi / 2, math.pi, 3 * math.pi / 2, math.tau)], "VEC4")

    for name in ("Germany", "Brazil"):
        marker_index = next(i for i, entry in enumerate(document["nodes"]) if entry["name"] == name)
        scale = document["nodes"][marker_index]["scale"][0]
        times = [i * 0.3 for i in range(401)]
        values = [[scale * (1 + 0.18 * math.sin(math.tau * time / 2.4))] * 3 for time in times]
        animate(marker_index, "scale", times, values, "VEC3")

    # Read the exact corrected arc centerline; the particles use the same path.
    rings = {}
    for position, uv in zip(arc_positions, arc_uvs):
        if uv[1] < 1:
            rings.setdefault(uv[0], []).append(position)
    path = [(u, tuple(sum(p[axis] for p in ring) / len(ring) for axis in range(3)))
            for u, ring in sorted(rings.items())]

    def arc_point(progress):
        index = min(int(progress * (len(path) - 1)), len(path) - 2)
        start_u, start = path[index]
        end_u, end = path[index + 1]
        blend = (progress - start_u) / (end_u - start_u)
        return tuple(a + (b - a) * blend for a, b in zip(start, end))

    particle_positions, particle_indices = sphere(12, 8, 0.007)
    particle_mesh = geometry_mesh("Signal", particle_positions, particle_indices,
                                  material("Signal", [0.6, 0.9, 1, 1]))
    glow_mesh = geometry_mesh("SignalGlow", particle_positions, particle_indices,
                              material("SignalGlow", [0.15, 0.6, 1, 0.16]))
    for i in range(3):
        particle = node(f"Signal{i + 1}", particle_mesh, translation=arc_point(i / 3))
        glow_index = len(document["nodes"])
        document["nodes"].append({"name": f"SignalGlow{i + 1}", "mesh": glow_mesh, "scale": [2.8] * 3})
        document["nodes"][particle]["children"] = [glow_index]
        # Duplicate wrap times with a tiny interval so particles reset at the
        # endpoint instead of cutting across the planet between the two countries.
        times, values = [0], [arc_point(i / 3)]
        cycle = 8
        first_wrap = cycle * (1 - i / 3)
        for step in range(1, 751):
            time = step * 0.16
            if any(abs(time - (first_wrap + repeat * cycle)) < 0.00001 for repeat in range(16)):
                continue
            times.append(time)
            values.append(arc_point(((time / cycle) + i / 3) % 1))
        for repeat in range(16):
            wrap = first_wrap + repeat * cycle
            if 0 < wrap <= duration:
                times.extend((wrap - 0.0001, wrap))
                values.extend((arc_point(1), arc_point(0)))
        ordered = sorted(zip(times, values))
        animate(particle, "translation", [t for t, _ in ordered], [p for _, p in ordered], "VEC3")
    document["animations"] = [animation]

    surface_material = document["materials"][earth_primitive["material"]]["name"]
    metadata = {"surfaceMaterial": surface_material, "animation": animation["name"], "markers": []}
    for name, position in markers.items():
        normal = [value - origin for value, origin in zip(position, center)]
        length = math.sqrt(sum(v * v for v in normal))
        metadata["markers"].append({"id": name.lower(), "position": position,
                                     "normal": [v / length for v in normal]})
    (root / "src/models/earth-details.json").write_text(json.dumps(metadata, indent=2) + "\n")


def build_sunlight(root):
    """A small local HDR environment: soft sunlight and dim blue ambient fill."""
    width, height = 256, 128
    sun = (-0.45, 0.65, 0.8)
    length = math.sqrt(sum(value * value for value in sun))
    sun = tuple(value / length for value in sun)
    output = bytearray(f"#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y {height} +X {width}\n".encode())

    def encode_channel(values):
        result = bytearray()
        i = 0
        while i < len(values):
            run = 1
            while i + run < len(values) and values[i + run] == values[i] and run < 127:
                run += 1
            if run >= 4:
                result.extend((128 + run, values[i]))
                i += run
            else:
                start = i
                i += run
                while i < len(values) and i - start < 128:
                    if i + 3 < len(values) and len(set(values[i:i + 4])) == 1:
                        break
                    i += 1
                result.append(i - start)
                result.extend(values[start:i])
        return result

    for y in range(height):
        latitude = (0.5 - (y + 0.5) / height) * math.pi
        pixels = []
        for x in range(width):
            longitude = ((x + 0.5) / width - 0.5) * math.tau
            direction = (math.cos(latitude) * math.cos(longitude), math.sin(latitude),
                         math.cos(latitude) * math.sin(longitude))
            intensity = math.exp((sum(a * b for a, b in zip(direction, sun)) - 1) * 24)
            rgb = [ambient + strength * intensity for ambient, strength in zip((0.2, 0.23, 0.3), (13, 12.4, 11.5))]
            mantissa, exponent = math.frexp(max(rgb))
            scale = mantissa * 256 / max(rgb)
            pixels.append(tuple(min(255, int(value * scale)) for value in rgb) + (exponent + 128,))
        output.extend((2, 2, width >> 8, width & 255))
        for channel in range(4):
            output.extend(encode_channel([pixel[channel] for pixel in pixels]))
    (root / "src/models/earth-sunlight.hdr").write_bytes(output)

"""Rebuild the map with QGIS Natural Earth data and two public GeoNames dumps."""
import argparse
import json
import subprocess
from pathlib import Path
from zipfile import ZipFile

parser = argparse.ArgumentParser()
for name in ("geopackage", "cities", "mexico", "output"):
    parser.add_argument(name, type=Path)
args = parser.parse_args()
args.output.mkdir(parents=True, exist_ok=True)


def save(name, value):
    (args.output / name).write_text(json.dumps(value, ensure_ascii=False, separators=(",", ":")), encoding="utf8")


def paths(layer, tolerance, where=None):
    cmd = ["ogr2ogr", "-f", "GeoJSON", "-simplify", str(tolerance)]
    if where:
        cmd.extend(["-where", where])
    cmd.extend(["/vsistdout/", str(args.geopackage), layer])
    result = []
    for item in json.loads(subprocess.check_output(cmd))["features"]:
        geometry = item["geometry"]
        if not geometry:
            continue
        polygons = geometry["coordinates"]
        if geometry["type"] == "Polygon":
            polygons = [polygons]
        for poly in polygons:
            parts = []
            for ring in poly:
                points = [(round(x * 100), round(-y * 100)) for x, y, *_ in ring]
                if len(set(points)) >= 3:
                    parts.append("M" + " ".join(f"{x},{y}" for x, y in points) + "Z")
            if parts:
                result.append("".join(parts))
    return result


def rows(path, member):
    with ZipFile(path) as archive, archive.open(member) as stream:
        for line in stream:
            yield line.decode("utf8").rstrip("\n").split("\t")


records = {r[0]: r for r in rows(args.cities, "cities15000.txt")}
for r in rows(args.mexico, "MX.txt"):
    if r[6] == "P" and r[10] == "17" and (int(r[14] or 0) >= 100 or r[1] == "Tetelcingo"):
        records[r[0]] = r
ordered = sorted(records.values(), key=lambda r: (-int(r[14] or 0), int(r[0])))


def place(row):
    return [row[1], row[8], round(float(row[5]), 4), round(float(row[4]), 4)]


save("localidades.json", [place(r) for r in ordered])
labels = [place(r) for r in ordered if r[7] == "PPLC" or int(r[14] or 0) >= 1000000 or (r[8] == "MX" and int(r[14] or 0) >= 40000)]
save("mapa.json", {"countries": paths("countries", .12), "states": paths("states_provinces", .035, "iso_a2='MX'"), "labels": labels})

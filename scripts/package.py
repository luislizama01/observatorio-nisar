"""Produce a deterministic ZIP containing the source and its supporting data."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import sys
root = Path(__file__).resolve().parents[1]
out = Path(sys.argv[1]).resolve()
with ZipFile(out, "w") as archive:
    for file in sorted(root.rglob("*")):
        rel = file.relative_to(root)
        if not file.is_file() or file == out or any(p in (".git",".openai","__pycache__","node_modules") for p in rel.parts):
            continue
        if file.suffix in (".zip",".tar",".tgz",".pyc") or file.name.startswith(".env"): continue
        info = ZipInfo("observatorio-nisar/"+rel.as_posix(), (2026,12,5,0,0,0))
        info.external_attr = 0o100644 << 16
        archive.writestr(info,file.read_bytes(),compress_type=ZIP_DEFLATED,compresslevel=9)

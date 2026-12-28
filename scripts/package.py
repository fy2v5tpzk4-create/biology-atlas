"""Build local release files from a reviewed source tree. No network or publishing."""
import hashlib
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
version = json.loads((root / "package.json").read_text())["version"]
name = "Biology-Atlas-" + version
out = root / "release"
out.mkdir(exist_ok=True)
if out.is_symlink():
    raise ValueError("Release directory must be local")


def archive(path, files):
    with ZipFile(path, "w") as z:
        for entry, content in sorted(files.items()):
            if entry.startswith("/") or ".." in entry.split("/") or "\\" in entry:
                raise ValueError(entry)
            meta = ZipInfo(entry, (1980, 1, 1, 0, 0, 0))
            meta.create_system = 3
            meta.external_attr = 0o100644 << 16
            z.writestr(meta, content, compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(path) as z:
        if z.testzip() or z.namelist() != sorted(files):
            raise ValueError("Archive verification failed")
        for entry, data in files.items():
            if z.read(entry) != data:
                raise ValueError(entry)
    print(f"PASS {path.name} ({len(files)} files, CRC and byte comparison)")


def checksum(files):
    return "".join(f"{hashlib.sha256(data).hexdigest()}  {k}\n"
                   for k, data in sorted(files.items())).encode()


def read(path):
    p = root / path
    if p.is_symlink() or not p.resolve().is_relative_to(root) or not p.is_file():
        raise ValueError(path)
    return p.read_bytes()


sources = {p: read(p) for p in read("scripts/source-files.txt").decode().splitlines()}
runtime = {p: read("dist/" + p) for p in ["index.html", "sw.js", "catalog.json"]}
for p in ["LICENSE", "THIRD_PARTY"]:
    runtime[p] = sources[p]
runtime["README.md"] = sources["docs/OFFLINE.md"]
artifacts = {}
for filename, data in [("Public-Source.zip", sources), (name + "-offline.zip", runtime)]:
    dest = out / filename
    archive(dest, data)
    artifacts[filename] = dest.read_bytes()
(out / "SHA256SUMS").write_bytes(checksum(artifacts))

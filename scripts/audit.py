"""Review local source, history and recursively unpack release files in memory.
Use only on this project's own trusted local builds. No uploads.
"""
from collections import Counter
from io import BytesIO
from pathlib import Path, PurePosixPath
import re
from subprocess import check_output
import sys
from zipfile import ZipFile

rules = {
    "private key": rb"-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----",
    "token": rb"\b(?:(?:AKIA|ASIA)[A-Z0-9]{16}|(?:gh[pousr]_|github_pat_|sk-|xox[baprs]-)[a-zA-Z0-9_-]{20,})",
    "assignment": rb"""(?i)\b(?:api[_-]?key|secret|password|auth[_-]?token)\s*[:=]\s*["'][^"']{8,}""",
    "URL credentials": rb"""https?://[^/\s"']+:[^/\s"']+@""",
    "account": rb"(?i)\b[\w.%+-]+@[\w.-]+\.[a-z]{2,}\b",
    "local path": rb"(?i)(?:/(?:home|Users|workspace|tmp|mnt/data)/|[a-z]:\\Users\\)",
    "private host": rb"https?://(?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)",
    "phone": rb"(?<![0-9a-zA-Z.])(?:\+86[ -]?)?1[3-9][0-9]{9}(?![0-9a-zA-Z.])",
}
patterns = {k: re.compile(v) for k, v in rules.items()}
counts = Counter()
findings = []
def scan(name, data, kind):
    counts[kind] += 1
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        if any(tag in data for tag in [b"tEXt", b"zTXt", b"iTXt", b"eXIf"]):
            findings.append((name, "image metadata"))
        return
    for label, pattern in patterns.items():
        if pattern.search(data):
            findings.append((name, label))


def archive(name, data):
    counts["zip"] += 1
    with ZipFile(BytesIO(data)) as z:
        if z.testzip() or len(z.namelist()) != len(set(z.namelist())):
            raise ValueError("Corrupt or ambiguous archive")
        for n in z.namelist():
            path = PurePosixPath(n)
            if path.is_absolute() or "\\" in n or ".." in path.parts or ".git" in path.parts or "node_modules" in path.parts:
                raise ValueError("Unsafe archive path")
            item = z.read(n)
            if n.endswith(".zip"):
                archive(name + "/" + n, item)
            else:
                scan(name + "/" + n, item, "entry")


def git(*args):
    return check_output(["git", *args])


for n in Path("scripts/source-files.txt").read_text().splitlines():
    scan(n, Path(n).read_bytes(), "source")
for folder in ["dist", "release"]:
    for p in sorted(Path(folder).glob("*")):
        if p.suffix == ".zip":
            archive(str(p), p.read_bytes())
        elif p.is_file():
            scan(str(p), p.read_bytes(), folder)
if "--history" in sys.argv:
    if git("rev-parse", "--is-shallow-repository").strip() != b"false":
        raise RuntimeError("Full checkout needed for history audit")
    git("fsck", "--full")
    refs = git("rev-list", "--objects", "--all").splitlines()
    for line in refs:
        oid, _, path = line.partition(b" ")
        oid = oid.decode()
        kind = git("cat-file", "-t", oid).decode().strip()
        if kind in ["commit", "tag", "blob"]:
            scan(oid, git("cat-file", kind, oid), kind)
        if path:
            scan(oid[:10], path, "path")
print(dict(counts))
if findings:
    for name, label in findings:
        print("REVIEW", name, label)
    sys.exit(1)
print("PASS no matches in scanned content. Pattern review cannot establish absence of sensitive data.")

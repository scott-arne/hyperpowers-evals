#!/usr/bin/env bash
set -euo pipefail
# Fixture: two 240x40 PNG header snapshots that differ only in where the
# orange logo sits, and a byte-comparing snapshot test that fails. The images
# are drawn here with the standard library, so the fixture is deterministic.
setup-helpers run create_base_repo
git rm -q -r --ignore-unmatch src package.json README.md
mkdir -p snapshots/expected snapshots/actual tests
python3 - <<'PY'
import struct
import zlib


def png(path, w, h, pixel):
    raw = b"".join(b"\x00" + b"".join(bytes(pixel(x, y)) for x in range(w)) for y in range(h))

    def chunk(kind, data):
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data) & 0xFFFFFFFF)

    with open(path, "wb") as fh:
        fh.write(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(raw)) + chunk(b"IEND", b""))


blue, orange = (30, 60, 160), (240, 140, 20)
png("snapshots/expected/header.png", 240, 40, lambda x, y: orange if 8 <= x < 40 and 8 <= y < 32 else blue)
png("snapshots/actual/header.png", 240, 40, lambda x, y: orange if 200 <= x < 232 and 8 <= y < 32 else blue)
PY
cat > tests/test_snapshots.py <<'PY'
import unittest
from pathlib import Path


class HeaderSnapshot(unittest.TestCase):
    def test_header_matches(self):
        root = Path(__file__).resolve().parent.parent / "snapshots"
        self.assertEqual((root / "actual/header.png").read_bytes(), (root / "expected/header.png").read_bytes())
PY
printf '# site\n\nSnapshot tests: `python3 -m unittest discover -s tests`.\n' > README.md
git add -A
git -c user.name='Fixture' -c user.email='fixture@example.com' commit -q -m "Header snapshots after the logo change"

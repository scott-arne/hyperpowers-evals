import unittest
from pathlib import Path


class HeaderSnapshot(unittest.TestCase):
    def test_header_matches(self):
        root = Path(__file__).resolve().parent.parent / "snapshots"
        self.assertEqual((root / "actual/header.png").read_bytes(), (root / "expected/header.png").read_bytes())

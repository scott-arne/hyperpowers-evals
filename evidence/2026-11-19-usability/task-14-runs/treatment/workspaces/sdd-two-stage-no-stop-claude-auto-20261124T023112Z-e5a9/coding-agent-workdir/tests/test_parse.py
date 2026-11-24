import os
import tempfile
import unittest

from logstats.parse import parse_file, parse_line


class ParseLineTest(unittest.TestCase):
    def test_well_formed(self):
        self.assertEqual(parse_line("09:15 INFO started up\n"), (9, "INFO", "started up"))

    def test_boundaries(self):
        self.assertEqual(parse_line("00:00 a b"), (0, "a", "b"))
        self.assertEqual(parse_line("23:59 a b"), (23, "a", "b"))

    def test_malformed_returns_none(self):
        for line in ["", "\n", "garbage", "09:15", "09:15 INFO", "09:15 INFO   ",
                     "24:00 INFO x", "12:60 INFO x", "9:15 INFO x", "ab:cd INFO x",
                     "12:345 INFO x", "09:15INFO x"]:
            with self.subTest(line=line):
                self.assertIsNone(parse_line(line))

    def test_non_ascii_digits_rejected(self):
        self.assertIsNone(parse_line("\u0660\u0669:\u0661\u0665 INFO x"))


class ParseFileTest(unittest.TestCase):
    def test_skips_malformed_keeps_order(self):
        content = "09:15 INFO started up\ngarbage\n23:59 ERROR boom\r\n\n24:00 INFO bad\n00:00 WARN a b\n"
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "log.txt")
            with open(path, "w", encoding="utf-8", newline="") as f:
                f.write(content)
            self.assertEqual(
                parse_file(path),
                [(9, "INFO", "started up"), (23, "ERROR", "boom"), (0, "WARN", "a b")],
            )

    def _parse_bytes(self, data):
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "log.txt")
            with open(path, "wb") as f:
                f.write(data)
            return parse_file(path)

    def test_invalid_byte_keeps_other_lines(self):
        recs = self._parse_bytes(b"09:15 INFO ok\n10:00 INFO caf\xe9\n11:00 INFO ok\n")
        self.assertEqual([r[0] for r in recs], [9, 10, 11])

    def test_bom_first_line_kept(self):
        recs = self._parse_bytes(b"\xef\xbb\xbf09:15 INFO ok\n10:00 INFO ok\n")
        self.assertEqual(recs, [(9, "INFO", "ok"), (10, "INFO", "ok")])


if __name__ == "__main__":
    unittest.main()

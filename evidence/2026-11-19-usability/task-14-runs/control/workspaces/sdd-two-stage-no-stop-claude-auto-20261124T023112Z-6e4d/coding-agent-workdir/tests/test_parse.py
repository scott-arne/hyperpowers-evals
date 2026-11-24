import os
import tempfile
import unittest

from logstats.parse import parse_file, parse_line


class ParseLineTest(unittest.TestCase):
    def test_well_formed(self):
        self.assertEqual(parse_line("09:05 INFO started up\n"), (9, "INFO", "started up"))

    def test_hour_bounds(self):
        self.assertEqual(parse_line("00:00 WARN x"), (0, "WARN", "x"))
        self.assertEqual(parse_line("23:59 WARN x"), (23, "WARN", "x"))

    def test_malformed_returns_none(self):
        for line in ["", "   \n", "garbage", "24:00 INFO x", "12:60 INFO x",
                     "9:05 INFO x", "12:5 INFO x", "ab:cd INFO x",
                     "12:30", "12:30 INFO", "12:30 INFO   "]:
            with self.subTest(line=line):
                self.assertIsNone(parse_line(line))


class ParseFileTest(unittest.TestCase):
    def test_skips_malformed_keeps_order(self):
        content = "09:05 INFO started up\ngarbage\n\n23:59 ERROR boom now\n24:00 INFO x\n00:00 WARN last\n"
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "log.txt")
            with open(path, "w", encoding="utf-8") as f:
                f.write(content)
            self.assertEqual(
                parse_file(path),
                [(9, "INFO", "started up"), (23, "ERROR", "boom now"), (0, "WARN", "last")],
            )

    def _parse_bytes(self, data):
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "log.txt")
            with open(path, "wb") as f:
                f.write(data)
            return parse_file(path)

    def test_undecodable_byte_keeps_good_lines(self):
        result = self._parse_bytes(
            b"09:00 INFO ok\n10:00 INFO caf\xe9\n11:00 INFO ok\n")
        self.assertEqual(result[0], (9, "INFO", "ok"))
        self.assertEqual(result[-1], (11, "INFO", "ok"))
        self.assertEqual([r[0] for r in result], [9, 10, 11])

    def test_utf8_bom_keeps_first_record(self):
        result = self._parse_bytes(b"\xef\xbb\xbf09:00 INFO first\n10:00 INFO x\n")
        self.assertEqual(result, [(9, "INFO", "first"), (10, "INFO", "x")])


if __name__ == "__main__":
    unittest.main()

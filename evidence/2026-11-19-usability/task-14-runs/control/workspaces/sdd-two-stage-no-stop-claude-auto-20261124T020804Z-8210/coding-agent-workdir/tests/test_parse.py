import os
import tempfile
import unittest

from logstats.parse import parse_file, parse_line


class ParseLineTests(unittest.TestCase):
    def test_valid_line(self):
        self.assertEqual(parse_line("09:15 INFO started up\n"), (9, "INFO", "started up"))

    def test_hour_boundaries(self):
        self.assertEqual(parse_line("00:00 WARN x"), (0, "WARN", "x"))
        self.assertEqual(parse_line("23:59 ERROR y"), (23, "ERROR", "y"))

    def test_malformed_returns_none(self):
        for line in ["", "\n", "garbage", "24:00 INFO x", "12:60 INFO x",
                     "ab:cd INFO x", "12:30", "12:30 INFO", "12:30 INFO  ",
                     "1230 INFO x"]:
            with self.subTest(line=line):
                self.assertIsNone(parse_line(line))


class ParseFileTests(unittest.TestCase):
    def test_skips_malformed_lines_and_keeps_order(self):
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "log.txt")
            with open(path, "w", encoding="utf-8") as f:
                f.write("09:15 INFO started\ngarbage line\n23:59 ERROR boom\n\n00:00 WARN x\n")
            self.assertEqual(
                parse_file(path),
                [(9, "INFO", "started"), (23, "ERROR", "boom"), (0, "WARN", "x")],
            )

    def test_invalid_utf8_line_does_not_lose_other_records(self):
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "log.txt")
            with open(path, "wb") as f:
                f.write(b"09:15 INFO ok\n10:00 WARN caf\xe9\n11:00 INFO ok\n")
            self.assertEqual(
                parse_file(path),
                [(9, "INFO", "ok"), (10, "WARN", "caf\ufffd"), (11, "INFO", "ok")],
            )


if __name__ == "__main__":
    unittest.main()

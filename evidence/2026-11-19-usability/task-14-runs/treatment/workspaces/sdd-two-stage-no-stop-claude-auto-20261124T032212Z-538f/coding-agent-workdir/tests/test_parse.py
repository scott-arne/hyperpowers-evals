import os
import tempfile
import unittest

from logstats.parse import parse_file, parse_line


class ParseLineTests(unittest.TestCase):
    def test_valid_line(self):
        self.assertEqual(parse_line("09:05 INFO started ok\n"), ("09", "INFO", "started ok"))

    def test_boundaries(self):
        self.assertEqual(parse_line("00:00 a b"), ("00", "a", "b"))
        self.assertEqual(parse_line("23:59 a b"), ("23", "a", "b"))

    def test_malformed(self):
        for line in ["", "\n", "garbage", "24:00 INFO x", "12:60 INFO x",
                     "9:05 INFO x", "12:05 INFO", "12:05 INFO ", "12:05", "12:05  INFO x",
                     "ab:cd INFO x"]:
            with self.subTest(line=line):
                self.assertIsNone(parse_line(line))


class ParseFileTests(unittest.TestCase):
    def test_skips_malformed_keeps_order(self):
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "app.log")
            with open(path, "w") as f:
                f.write("09:05 INFO first one\ngarbage\n\n10:00 WARN second\n24:00 INFO bad\n23:59 ERROR last\n")
            self.assertEqual(parse_file(path), [
                ("09", "INFO", "first one"),
                ("10", "WARN", "second"),
                ("23", "ERROR", "last"),
            ])

    def test_invalid_bytes_do_not_lose_other_lines(self):
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "app.log")
            with open(path, "wb") as f:
                f.write(b"09:00 INFO ok\n\xff\xfe\n10:00 WARN x\n")
            self.assertEqual(parse_file(path), [
                ("09", "INFO", "ok"),
                ("10", "WARN", "x"),
            ])

    def test_leading_bom_does_not_drop_first_record(self):
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "app.log")
            with open(path, "wb") as f:
                f.write(b"\xef\xbb\xbf09:00 INFO ok\n10:00 WARN x\n")
            self.assertEqual(parse_file(path), [
                ("09", "INFO", "ok"),
                ("10", "WARN", "x"),
            ])


if __name__ == "__main__":
    unittest.main()

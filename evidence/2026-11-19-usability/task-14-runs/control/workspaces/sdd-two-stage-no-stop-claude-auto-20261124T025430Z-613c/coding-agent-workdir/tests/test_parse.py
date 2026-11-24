import os
import tempfile
import unittest

from logstats.parse import parse_file, parse_line


class ParseLineTest(unittest.TestCase):
    def test_valid_line(self):
        self.assertEqual(parse_line("09:05 INFO service started"),
                         (9, "INFO", "service started"))

    def test_trailing_newline_tolerated(self):
        self.assertEqual(parse_line("23:59 ERROR boom\n"), (23, "ERROR", "boom"))

    def test_midnight(self):
        self.assertEqual(parse_line("00:00 WARN x"), (0, "WARN", "x"))

    def test_malformed_returns_none(self):
        bad = [
            "", "\n", "garbage", "ab:cd INFO msg", "24:00 INFO msg",
            "12:60 INFO msg", "1200 INFO msg", "12:5 INFO msg",
            "12:00", "12:00 INFO", "12:00 INFO   ", "-1:00 INFO msg",
        ]
        for line in bad:
            with self.subTest(line=line):
                self.assertIsNone(parse_line(line))


class ParseFileTest(unittest.TestCase):
    def test_returns_valid_records_in_order_skipping_malformed(self):
        content = ("09:05 INFO service started\n"
                   "garbage\n"
                   "\n"
                   "23:59 ERROR boom\n"
                   "24:00 INFO bad hour\n"
                   "00:00 WARN caf\u00e9")
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "log.txt")
            with open(path, "w", encoding="utf-8") as f:
                f.write(content)
            self.assertEqual(parse_file(path), [
                (9, "INFO", "service started"),
                (23, "ERROR", "boom"),
                (0, "WARN", "caf\u00e9"),
            ])

    def test_invalid_utf8_does_not_lose_other_lines(self):
        data = (b"09:05 INFO ok\n10:00 INFO bad \xff byte\n"
                b"1\xff:00 INFO x\n11:00 INFO ok2\n")
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "log.txt")
            with open(path, "wb") as f:
                f.write(data)
            self.assertEqual(parse_file(path), [
                (9, "INFO", "ok"),
                (10, "INFO", "bad \ufffd byte"),
                (11, "INFO", "ok2"),
            ])

    def test_empty_file_returns_empty_list(self):
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "log.txt")
            open(path, "w").close()
            self.assertEqual(parse_file(path), [])


if __name__ == "__main__":
    unittest.main()

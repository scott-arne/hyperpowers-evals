import os
import tempfile
import unittest

from logstats.parse import parse_file, parse_line


class ParseLineTest(unittest.TestCase):
    def test_valid_line(self):
        self.assertEqual(
            parse_line("09:15 INFO server started ok\n"),
            (9, "INFO", "server started ok"),
        )

    def test_hour_is_int(self):
        self.assertEqual(parse_line("23:59 ERROR boom")[0], 23)

    def test_malformed_returns_none(self):
        for line in ["", "\n", "garbage", "09:15", "09:15 INFO", "ab:15 INFO x",
                     "24:00 INFO x", "10:60 INFO x", "9:5 INFO x", "09-15 INFO x",
                     "١٢:00 INFO x"]:
            with self.subTest(line=line):
                self.assertIsNone(parse_line(line))

    def test_lowest_hour(self):
        self.assertEqual(parse_line("00:00 INFO x"), (0, "INFO", "x"))

    def test_crlf_stripped(self):
        self.assertEqual(parse_line("09:15 INFO ok\r\n"), (9, "INFO", "ok"))


class ParseFileTest(unittest.TestCase):
    def test_skips_malformed_and_keeps_order(self):
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "app.log")
            with open(path, "w", encoding="utf-8") as f:
                f.write("09:15 INFO started\nnot a log line\n\n"
                        "10:00 ERROR boom now\n25:00 INFO bad hour\n"
                        "09:30 WARN late")
            self.assertEqual(
                parse_file(path),
                [(9, "INFO", "started"), (10, "ERROR", "boom now"),
                 (9, "WARN", "late")],
            )

    def test_invalid_utf8_line_skipped(self):
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "bad.log")
            with open(path, "wb") as f:
                f.write(b"09:15 INFO ok\n\xff\xfe bad\n10:00 INFO ok\n")
            self.assertEqual(
                parse_file(path), [(9, "INFO", "ok"), (10, "INFO", "ok")]
            )

    def test_empty_file(self):
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "empty.log")
            open(path, "w").close()
            self.assertEqual(parse_file(path), [])


if __name__ == "__main__":
    unittest.main()

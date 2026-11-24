import os
import tempfile
import unittest

from logstats.parse import parse_file, parse_line


class ParseLineTest(unittest.TestCase):
    def test_valid_line(self):
        self.assertEqual(
            parse_line("09:15 ERROR disk full\n"), (9, "ERROR", "disk full")
        )

    def test_boundaries(self):
        self.assertEqual(parse_line("00:00 INFO a"), (0, "INFO", "a"))
        self.assertEqual(parse_line("23:59 WARN b"), (23, "WARN", "b"))

    def test_bad_time(self):
        self.assertIsNone(parse_line("24:00 INFO x"))
        self.assertIsNone(parse_line("12:60 INFO x"))
        self.assertIsNone(parse_line("ab:cd INFO x"))
        self.assertIsNone(parse_line("9:15 INFO x"))

    def test_non_ascii_digits_rejected(self):
        self.assertIsNone(parse_line("\u0661\u0662:\u0663\u0660 INFO x"))

    def test_missing_level_or_message(self):
        self.assertIsNone(parse_line("10:00"))
        self.assertIsNone(parse_line("10:00 INFO"))
        self.assertIsNone(parse_line("10:00 INFO   \n"))

    def test_empty_and_garbage(self):
        self.assertIsNone(parse_line(""))
        self.assertIsNone(parse_line("garbage"))


class ParseFileTest(unittest.TestCase):
    def test_skips_malformed_lines_in_order(self):
        content = (
            "09:15 ERROR disk full\n"
            "garbage\n"
            "\n"
            "24:00 INFO bad hour\n"
            "10:30 INFO started\r\n"
            "10:00 WARN\n"
            "23:59 WARN last"
        )
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "log.txt")
            with open(path, "w", encoding="utf-8", newline="") as f:
                f.write(content)
            self.assertEqual(
                parse_file(path),
                [
                    (9, "ERROR", "disk full"),
                    (10, "INFO", "started"),
                    (23, "WARN", "last"),
                ],
            )

    def test_invalid_utf8_line_skipped(self):
        data = b"09:15 ERROR a\n\xff\xfe\n15:00 INFO d\n"
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "log.txt")
            with open(path, "wb") as f:
                f.write(data)
            self.assertEqual(
                parse_file(path),
                [(9, "ERROR", "a"), (15, "INFO", "d")],
            )


if __name__ == "__main__":
    unittest.main()

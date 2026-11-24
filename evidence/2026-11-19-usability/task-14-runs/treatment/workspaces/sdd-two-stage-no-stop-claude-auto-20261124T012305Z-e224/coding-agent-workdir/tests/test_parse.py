import os
import tempfile
import unittest

from logstats.parse import parse_file, parse_line


class ParseLineTest(unittest.TestCase):
    def test_valid_line(self):
        self.assertEqual(parse_line("09:15 INFO started"), (9, "INFO", "started"))

    def test_message_with_spaces_and_newline(self):
        self.assertEqual(
            parse_line("23:59 ERROR disk is full\n"),
            (23, "ERROR", "disk is full"),
        )

    def test_midnight(self):
        self.assertEqual(parse_line("00:00 WARN x"), (0, "WARN", "x"))

    def test_malformed_returns_none(self):
        for line in [
            "",
            "\n",
            "   ",
            "garbage",
            "24:00 INFO late",
            "12:60 INFO bad minute",
            "9:15 INFO short hour",
            "ab:cd INFO letters",
            "12:30",
            "12:30 INFO",
            "12:30 INFO ",
            "12:30INFO message",
        ]:
            with self.subTest(line=line):
                self.assertIsNone(parse_line(line))


class ParseFileTest(unittest.TestCase):
    def test_skips_malformed_lines_in_order(self):
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "app.log")
            with open(path, "w", encoding="utf-8", newline="") as f:
                f.write("09:15 INFO started\r\nbad line\n\n23:59 ERROR caf\u00e9 down\n")
            self.assertEqual(
                parse_file(path),
                [(9, "INFO", "started"), (23, "ERROR", "caf\u00e9 down")],
            )

    def test_invalid_utf8_byte_does_not_drop_other_records(self):
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "app.log")
            with open(path, "wb") as f:
                f.write(b"09:15 INFO ok\n10:00 WARN caf\xe9\n11:00 INFO after\n")
            self.assertEqual(
                parse_file(path),
                [
                    (9, "INFO", "ok"),
                    (10, "WARN", "caf\ufffd"),
                    (11, "INFO", "after"),
                ],
            )


if __name__ == "__main__":
    unittest.main()

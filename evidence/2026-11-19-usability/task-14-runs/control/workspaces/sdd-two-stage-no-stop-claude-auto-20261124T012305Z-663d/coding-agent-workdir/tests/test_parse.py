import os
import tempfile
import unittest

from logstats.parse import parse_file, parse_line


class ParseLineTest(unittest.TestCase):
    def test_valid_line(self):
        self.assertEqual(parse_line("09:15 INFO started\n"), (9, "INFO", "started"))

    def test_message_with_spaces(self):
        self.assertEqual(
            parse_line("23:59 ERROR disk is full"), (23, "ERROR", "disk is full")
        )

    def test_midnight(self):
        self.assertEqual(parse_line("00:00 WARN x"), (0, "WARN", "x"))

    def test_malformed_returns_none(self):
        for line in [
            "",
            "garbage",
            "09:15",
            "09:15 INFO",
            "24:00 INFO x",
            "12:60 INFO x",
            "ab:cd INFO x",
            "9:15 INFO x",
            "09-15 INFO x",
        ]:
            with self.subTest(line=line):
                self.assertIsNone(parse_line(line))


class ParseFileTest(unittest.TestCase):
    def test_skips_malformed_lines_in_order(self):
        content = (
            "09:15 INFO started\n"
            "garbage\n"
            "\n"
            "25:00 INFO bad hour\n"
            "09:30 ERROR disk is full\r\n"
            "23:59 WARN last"
        )
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "log.txt")
            with open(path, "w", encoding="utf-8", newline="") as f:
                f.write(content)
            self.assertEqual(
                parse_file(path),
                [(9, "INFO", "started"), (9, "ERROR", "disk is full"), (23, "WARN", "last")],
            )

    def test_non_utf8_byte_does_not_lose_file(self):
        # A bad byte in the message is replaced with U+FFFD; the line still
        # parses. A bad byte that breaks the line format is skipped.
        raw = (
            b"09:00 INFO first\n"
            b"10:00 WARN bad\xffbyte\n"
            b"1\xff:00 WARN broken time\n"
            b"11:00 ERROR last\n"
        )
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "log.txt")
            with open(path, "wb") as f:
                f.write(raw)
            self.assertEqual(
                parse_file(path),
                [
                    (9, "INFO", "first"),
                    (10, "WARN", "bad�byte"),
                    (11, "ERROR", "last"),
                ],
            )


if __name__ == "__main__":
    unittest.main()

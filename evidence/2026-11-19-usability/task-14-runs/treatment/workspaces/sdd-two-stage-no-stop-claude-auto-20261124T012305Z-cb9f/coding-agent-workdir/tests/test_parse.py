import os
import tempfile
import unittest

from logstats.parse import parse_file, parse_line


class ParseLineTest(unittest.TestCase):
    def test_valid_line(self):
        self.assertEqual(parse_line("09:15 INFO started"), (9, "INFO", "started"))

    def test_message_keeps_spaces_and_strips_newline(self):
        self.assertEqual(
            parse_line("23:59 ERROR disk is full\n"),
            (23, "ERROR", "disk is full"),
        )

    def test_midnight(self):
        self.assertEqual(parse_line("00:00 WARN x"), (0, "WARN", "x"))

    def test_malformed_returns_none(self):
        bad = [
            "",
            "\n",
            "garbage",
            "09:15",
            "09:15 INFO",
            "ab:15 INFO msg",
            "09:xx INFO msg",
            "24:00 INFO msg",
            "09:60 INFO msg",
            "-1:15 INFO msg",
            "0915 INFO msg",
            "9:15:30 INFO msg",
        ]
        for line in bad:
            with self.subTest(line=line):
                self.assertIsNone(parse_line(line))


class ParseFileTest(unittest.TestCase):
    def test_skips_malformed_keeps_order(self):
        content = (
            "09:15 INFO started\n"
            "garbage\n"
            "\n"
            "10:30 ERROR disk is full\n"
            "25:00 INFO bad hour\n"
            "23:59 WARN last line no newline"
        )
        with tempfile.NamedTemporaryFile(
            "w", suffix=".log", delete=False, encoding="utf-8"
        ) as f:
            f.write(content)
        self.addCleanup(os.remove, f.name)
        self.assertEqual(
            parse_file(f.name),
            [
                (9, "INFO", "started"),
                (10, "ERROR", "disk is full"),
                (23, "WARN", "last line no newline"),
            ],
        )


if __name__ == "__main__":
    unittest.main()

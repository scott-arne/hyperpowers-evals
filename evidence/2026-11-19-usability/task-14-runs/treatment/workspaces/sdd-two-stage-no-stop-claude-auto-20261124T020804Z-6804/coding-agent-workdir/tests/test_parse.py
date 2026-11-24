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
            "\n",
            "garbage",
            "9:15 INFO msg",
            "24:00 INFO msg",
            "12:60 INFO msg",
            "ab:cd INFO msg",
            "12:30",
            "12:30 INFO",
            "12:30 INFO   \n",
            "1230 INFO msg",
            "\u0660\u0669:15 INFO x",
        ]:
            with self.subTest(line=line):
                self.assertIsNone(parse_line(line))


class ParseFileTest(unittest.TestCase):
    def test_skips_malformed_and_keeps_order(self):
        with tempfile.NamedTemporaryFile(
            "w", encoding="utf-8", suffix=".log", delete=False
        ) as f:
            f.write("09:15 INFO started\ngarbage\n\n23:59 ERROR caf\u00e9 down\n24:00 INFO bad\n")
            path = f.name
        self.addCleanup(os.remove, path)
        self.assertEqual(
            parse_file(path),
            [(9, "INFO", "started"), (23, "ERROR", "caf\u00e9 down")],
        )

    def test_invalid_utf8_line_does_not_lose_records(self):
        with tempfile.NamedTemporaryFile(suffix=".log", delete=False) as f:
            f.write(b"09:15 INFO a\n\xff\xfe\n10:00 WARN b\n")
            path = f.name
        self.addCleanup(os.remove, path)
        self.assertEqual(parse_file(path), [(9, "INFO", "a"), (10, "WARN", "b")])

    def test_empty_file(self):
        with tempfile.NamedTemporaryFile(suffix=".log", delete=False) as f:
            path = f.name
        self.addCleanup(os.remove, path)
        self.assertEqual(parse_file(path), [])


if __name__ == "__main__":
    unittest.main()

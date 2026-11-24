import os
import tempfile
import unittest

from logstats.parse import parse_file, parse_line


class ParseLineTest(unittest.TestCase):
    def test_valid_line(self):
        self.assertEqual(parse_line("09:15 INFO started"), (9, "INFO", "started"))

    def test_message_with_spaces_and_trailing_newline(self):
        self.assertEqual(
            parse_line("23:59 ERROR disk is full\n"), (23, "ERROR", "disk is full")
        )

    def test_boundaries(self):
        self.assertEqual(parse_line("00:00 INFO x"), (0, "INFO", "x"))

    def test_extra_spaces_do_not_leak_into_message(self):
        self.assertEqual(
            parse_line("09:20 INFO  two  spaces"), (9, "INFO", "two  spaces")
        )

    def test_malformed_returns_none(self):
        for line in [
            "",
            "garbage",
            "09:15",
            "09:15 INFO",
            "ab:15 INFO msg",
            "09:xx INFO msg",
            "24:00 INFO msg",
            "09:60 INFO msg",
            "9 INFO msg",
            "09:15:30 INFO msg",
            "-1:15 INFO msg",
        ]:
            with self.subTest(line=line):
                self.assertIsNone(parse_line(line))


class ParseFileTest(unittest.TestCase):
    def test_skips_malformed_lines_in_order(self):
        with tempfile.NamedTemporaryFile(
            "w", encoding="utf-8", suffix=".log", delete=False
        ) as f:
            f.write(
                "09:15 INFO started\n\ngarbage\n23:59 ERROR disk is full\n"
                "25:00 INFO bad\n10:00 WARN last"
            )
        self.addCleanup(os.remove, f.name)
        self.assertEqual(
            parse_file(f.name),
            [(9, "INFO", "started"), (23, "ERROR", "disk is full"), (10, "WARN", "last")],
        )

    def test_undecodable_line_is_skipped(self):
        with tempfile.NamedTemporaryFile("wb", suffix=".log", delete=False) as f:
            f.write(b"09:15 INFO ok\n\xff\xfe bad\n10:00 WARN x\r\n")
        self.addCleanup(os.remove, f.name)
        self.assertEqual(
            parse_file(f.name), [(9, "INFO", "ok"), (10, "WARN", "x")]
        )


if __name__ == "__main__":
    unittest.main()

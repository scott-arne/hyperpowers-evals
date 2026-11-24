import os
import tempfile
import unittest

from logstats.parse import parse_file, parse_line


class ParseLineTest(unittest.TestCase):
    def test_well_formed(self):
        self.assertEqual(parse_line("09:15 INFO started"), (9, "INFO", "started"))

    def test_message_with_spaces(self):
        self.assertEqual(
            parse_line("23:59 ERROR disk is almost full\n"),
            (23, "ERROR", "disk is almost full"),
        )

    def test_midnight(self):
        self.assertEqual(parse_line("00:00 WARN x"), (0, "WARN", "x"))

    def test_malformed(self):
        for line in [
            "",
            "   \n",
            "09:15",
            "09:15 INFO",
            "09:15 INFO   ",
            "9:15 INFO msg",
            "09:5 INFO msg",
            "24:00 INFO msg",
            "12:60 INFO msg",
            "ab:cd INFO msg",
            "hello world",
            "09:15INFO msg",
        ]:
            with self.subTest(line=line):
                self.assertIsNone(parse_line(line))


class ParseFileTest(unittest.TestCase):
    def test_skips_malformed_lines(self):
        content = (
            "09:15 INFO started\n"
            "\n"
            "not a log line\n"
            "24:00 INFO bad hour\n"
            "09:45 ERROR disk is almost full\n"
            "23:59 WARN last"
        )
        with tempfile.NamedTemporaryFile(
            "w", encoding="utf-8", suffix=".log", delete=False
        ) as f:
            f.write(content)
        self.addCleanup(os.remove, f.name)
        self.assertEqual(
            parse_file(f.name),
            [
                (9, "INFO", "started"),
                (9, "ERROR", "disk is almost full"),
                (23, "WARN", "last"),
            ],
        )


if __name__ == "__main__":
    unittest.main()

import os
import tempfile
import unittest

from logstats.parse import parse_file, parse_line


class ParseLineTest(unittest.TestCase):
    def test_valid_line(self):
        self.assertEqual(
            parse_line("09:05 INFO server started ok\n"),
            (9, "INFO", "server started ok"),
        )

    def test_boundaries(self):
        self.assertEqual(parse_line("00:00 WARN x"), (0, "WARN", "x"))
        self.assertEqual(parse_line("23:59 ERROR y"), (23, "ERROR", "y"))

    def test_hour_out_of_range(self):
        self.assertIsNone(parse_line("24:00 INFO x"))

    def test_minute_out_of_range(self):
        self.assertIsNone(parse_line("12:60 INFO x"))

    def test_non_numeric(self):
        self.assertIsNone(parse_line("ab:cd INFO x"))

    def test_missing_parts(self):
        for line in ["", "\n", "12:30", "12:30 INFO", "12:30 INFO ", "INFO x"]:
            with self.subTest(line=line):
                self.assertIsNone(parse_line(line))


class ParseFileTest(unittest.TestCase):
    def test_skips_malformed_lines_in_order(self):
        content = "09:05 INFO a b\nbad line\n24:00 INFO x\n\n23:59 ERROR y\n10:00 WARN last"
        with tempfile.NamedTemporaryFile(
            "w", suffix=".log", delete=False
        ) as f:
            f.write(content)
        self.addCleanup(os.remove, f.name)
        self.assertEqual(
            parse_file(f.name),
            [(9, "INFO", "a b"), (23, "ERROR", "y"), (10, "WARN", "last")],
        )

    def test_undecodable_byte_does_not_lose_file(self):
        data = b"09:05 INFO good one\n10:00 WARN bad \xe9 byte\n11:30 ERROR good two\n"
        with tempfile.NamedTemporaryFile(
            "wb", suffix=".log", delete=False
        ) as f:
            f.write(data)
        self.addCleanup(os.remove, f.name)
        records = parse_file(f.name)
        self.assertIn((9, "INFO", "good one"), records)
        self.assertIn((11, "ERROR", "good two"), records)


if __name__ == "__main__":
    unittest.main()

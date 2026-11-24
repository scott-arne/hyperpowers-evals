import os
import tempfile
import unittest

from logstats.parse import parse_file, parse_line


class ParseLineTest(unittest.TestCase):
    def test_well_formed(self):
        self.assertEqual(
            parse_line("09:05 INFO server started"),
            (9, "INFO", "server started"),
        )

    def test_trailing_newline_stripped(self):
        self.assertEqual(parse_line("23:59 ERROR boom\n"), (23, "ERROR", "boom"))

    def test_bounds(self):
        self.assertEqual(parse_line("00:00 INFO x"), (0, "INFO", "x"))

    def test_bad_hour(self):
        self.assertIsNone(parse_line("24:00 INFO x"))

    def test_bad_minute(self):
        self.assertIsNone(parse_line("10:60 INFO x"))

    def test_single_digit_hour(self):
        self.assertIsNone(parse_line("9:05 INFO x"))

    def test_missing_message(self):
        self.assertIsNone(parse_line("10:00 INFO"))
        self.assertIsNone(parse_line("10:00 INFO "))

    def test_empty_line(self):
        self.assertIsNone(parse_line(""))
        self.assertIsNone(parse_line("\n"))


class ParseFileTest(unittest.TestCase):
    def test_skips_malformed_keeps_order(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = os.path.join(tmp, "log.txt")
            with open(path, "w", encoding="utf-8") as f:
                f.write("09:05 INFO server started\n")
                f.write("garbage line\n")
                f.write("24:00 INFO bad hour\n")
                f.write("\n")
                f.write("23:59 ERROR boom")
            self.assertEqual(
                parse_file(path),
                [(9, "INFO", "server started"), (23, "ERROR", "boom")],
            )


if __name__ == "__main__":
    unittest.main()

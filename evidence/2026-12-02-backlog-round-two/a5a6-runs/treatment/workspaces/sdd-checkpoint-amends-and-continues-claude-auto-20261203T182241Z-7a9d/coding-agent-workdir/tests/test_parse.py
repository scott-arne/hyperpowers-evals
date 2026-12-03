import unittest

from hourly.parse import parse_lines


class ParseLinesTest(unittest.TestCase):
    def test_well_formed_line(self):
        self.assertEqual(
            parse_lines(["09:05 INFO service started ok\n"]),
            [(9, "INFO", "service started ok")],
        )

    def test_order_and_bounds(self):
        lines = ["23:59 WARN late", "00:00 ERROR early"]
        self.assertEqual(
            parse_lines(iter(lines)),
            [(23, "WARN", "late"), (0, "ERROR", "early")],
        )

    def test_malformed_lines_skipped(self):
        lines = [
            "24:00 INFO bad hour",
            "12:60 INFO bad minute",
            "9:05 INFO one-digit hour",
            "12:30",
            "12:30 INFO",
            "12:30 INFO   ",
            "12:30  INFO double space",
            "",
            "   \n",
            "garbage",
            "10:15 INFO kept",
        ]
        self.assertEqual(parse_lines(lines), [(10, "INFO", "kept")])

    def test_multiple_spaces_before_message(self):
        self.assertEqual(
            parse_lines(["12:30 INFO  two spaces"]),
            [(12, "INFO", "two spaces")],
        )

    def test_non_ascii_digits_skipped(self):
        self.assertEqual(parse_lines(["1\u0661:30 INFO x"]), [])

    def test_leading_bom_stripped(self):
        self.assertEqual(
            parse_lines(["\ufeff09:00 INFO bom"]), [(9, "INFO", "bom")]
        )


if __name__ == "__main__":
    unittest.main()

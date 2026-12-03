import unittest

from hourly.parse import parse_lines


class ParseLinesTest(unittest.TestCase):
    def test_well_formed_line(self):
        self.assertEqual(
            parse_lines(["09:05 INFO service started\n"]),
            [(9, "INFO", "service started")],
        )

    def test_boundaries(self):
        self.assertEqual(
            parse_lines(["00:00 A x", "23:59 B y"]),
            [(0, "A", "x"), (23, "B", "y")],
        )

    def test_skips_malformed(self):
        lines = [
            "\n",
            "",
            "25:00 INFO bad hour",
            "12:60 INFO bad minute",
            "9:05 INFO short hour",
            "12:00 INFO",
            "12:00 INFO ",
            "12:00  INFO message",
            "garbage",
            "12:00 WARN ok",
        ]
        self.assertEqual(parse_lines(lines), [(12, "WARN", "ok")])

    def test_skips_non_ascii_digits(self):
        # Unicode digit ٩ (U+06F9) and ٥ (U+06F5) should not match
        self.assertEqual(parse_lines(["0٩:0٥ INFO x"]), [])


if __name__ == "__main__":
    unittest.main()
